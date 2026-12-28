// publicWiki.js — Public wiki pages: Active Campaigns (design/adr/public-wiki.md).
// A GM's device publishes the player-safe copy of the pages set to Public
// (src/domain/wiki.js publicWiki); every signed-in user can list and read
// them, grouped by GM. Plain text only, cut to the same limits the app
// uses, so a page is drawn escaped and never as markup.
//
//   PUT    /api/public/campaigns/:id          {title, genre, pages} -> {ok, pageCount}
//   DELETE /api/public/campaigns/:id          -> {ok}
//   GET    /api/public/campaigns              -> {gms: [{gmId, gm, mine, campaigns: [...]}]}
//   GET    /api/public/campaigns/:gmId/:id    -> {campaign: {id, gmId, gm, title, genre, updatedAt, pages}}

import { HttpError, json, readJson } from './http.js';
import { PUBLIC_WIKI_LIMITS as L } from '../../src/data/publicWiki.js';

const iso = (ms) => new Date(ms).toISOString();
const ID = /^[\w-]{1,80}$/;
export const MAX_PUBLISH_BYTES = 2 * 1024 * 1024;

const str = (v, max) => String(v == null ? '' : v).slice(0, max);

/** A published page cut to the shape and limits the app makes: anything
 *  else a client sends is dropped. */
export function cleanPage(p) {
  if (!p || typeof p !== 'object' || !ID.test(String(p.id || ''))) return null;
  const list = (a, n) => (Array.isArray(a) ? a.slice(0, n) : []);
  return {
    id: String(p.id),
    name: str(p.name, 200) || 'Unnamed',
    typeLabel: str(p.typeLabel, 60),
    overview: str(p.overview, L.textChars),
    facts: list(p.facts, L.facts).filter((f) => f && typeof f === 'object').map((f) => ({ label: str(f.label, 60), value: str(f.value, 200) })),
    related: list(p.related, L.related).filter((r) => r && ID.test(String(r.id || ''))).map((r) => ({ id: String(r.id), name: str(r.name, 200) || 'Unnamed' })),
  };
}

const gmName = (u) => (u && u.display_name ? String(u.display_name) : 'GM');

export async function publishCampaign(request, { env, now }, { user }, id) {
  if (!ID.test(id)) throw new HttpError(400, 'bad_id', 'Bad campaign id.');
  const body = await readJson(request, MAX_PUBLISH_BYTES);
  if (!Array.isArray(body.pages)) throw new HttpError(400, 'bad_pages', 'Pages must be a list.');
  if (body.pages.length > L.pages) throw new HttpError(400, 'too_many_pages', `At most ${L.pages} Public pages per campaign.`);
  const pages = body.pages.map(cleanPage).filter(Boolean);
  if (!pages.length) {
    await env.DB.prepare('DELETE FROM public_campaigns WHERE owner_id = ? AND campaign_id = ?').bind(user.id, id).run();
    return json({ ok: true, pageCount: 0 });
  }
  await env.DB.prepare(`INSERT INTO public_campaigns (owner_id, campaign_id, title, genre, page_count, pages, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (owner_id, campaign_id) DO UPDATE SET title = excluded.title, genre = excluded.genre, page_count = excluded.page_count, pages = excluded.pages, updated_at = excluded.updated_at`)
    .bind(user.id, id, str(body.title, 120) || 'Campaign', str(body.genre, 40), pages.length, JSON.stringify(pages), iso(now())).run();
  return json({ ok: true, pageCount: pages.length });
}

export async function unpublishCampaign(request, { env }, { user }, id) {
  if (!ID.test(id)) throw new HttpError(400, 'bad_id', 'Bad campaign id.');
  await env.DB.prepare('DELETE FROM public_campaigns WHERE owner_id = ? AND campaign_id = ?').bind(user.id, id).run();
  return json({ ok: true });
}

/** Every published campaign of an active account, grouped by its GM; the
 *  GMs in name order, each one's campaigns newest first. */
export async function listPublicCampaigns(request, { env }, { user }) {
  const { results } = await env.DB.prepare(`SELECT p.owner_id, p.campaign_id, p.title, p.genre, p.page_count, p.updated_at, u.display_name
    FROM public_campaigns p JOIN users u ON u.id = p.owner_id WHERE u.status = 'active' ORDER BY p.updated_at DESC LIMIT 1000`).all();
  const byGm = new Map();
  for (const r of results) {
    if (!byGm.has(r.owner_id)) byGm.set(r.owner_id, { gmId: r.owner_id, gm: gmName(r), mine: r.owner_id === user.id, campaigns: [] });
    byGm.get(r.owner_id).campaigns.push({ id: r.campaign_id, title: r.title, genre: r.genre, pageCount: r.page_count, updatedAt: r.updated_at });
  }
  const gms = [...byGm.values()].sort((a, b) => a.gm.localeCompare(b.gm) || a.gmId.localeCompare(b.gmId));
  return json({ gms });
}

export async function getPublicCampaign(request, { env }, caller, gmId, id) {
  if (!ID.test(gmId) || !ID.test(id)) throw new HttpError(400, 'bad_id', 'Bad id.');
  const r = await env.DB.prepare(`SELECT p.*, u.display_name FROM public_campaigns p JOIN users u ON u.id = p.owner_id
    WHERE p.owner_id = ? AND p.campaign_id = ? AND u.status = 'active'`).bind(gmId, id).first();
  if (!r) throw new HttpError(404, 'not_found', 'No such public campaign.');
  let pages = [];
  try { pages = JSON.parse(r.pages); } catch { pages = []; }
  return json({ campaign: { id: r.campaign_id, gmId: r.owner_id, gm: gmName(r), title: r.title, genre: r.genre, updatedAt: r.updated_at, pages } });
}
