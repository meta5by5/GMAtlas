// portal/activeCampaigns.js — the wiki's Active Campaigns (#/wiki/active;
// design/adr/public-wiki.md): every campaign with Public pages, grouped by
// its GM, for any signed-in user. A campaign lists its pages; a page shows
// its player-safe copy. Everything here comes from other accounts, so it is
// drawn as escaped plain text, never as markup.

import { uiIcon } from '../uiIcon.js';
import { account, ACCOUNT_SERVICE_URL } from '../../core/account.js';
import { publicWikiPublisher } from '../../core/publicWiki.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const seg = (s) => encodeURIComponent(String(s || ''));

// What was fetched this visit: the list, and each campaign opened.
const cache = { list: null, campaigns: new Map() };
let repaint = () => {};

export function bindActiveCampaigns(paint) { repaint = paint; }

function load(key, path, pick) {
  const have = key === 'list' ? cache.list : cache.campaigns.get(key);
  if (have) return have;
  const entry = { state: 'loading', data: null, error: '' };
  if (key === 'list') cache.list = entry; else cache.campaigns.set(key, entry);
  account.request('GET', path)
    .then((data) => { entry.state = 'ready'; entry.data = pick(data); })
    .catch((err) => { entry.state = 'error'; entry.error = (err && err.message) || 'Could not load Active Campaigns.'; })
    .finally(() => repaint(false));
  return entry;
}

function refresh() {
  cache.list = null;
  cache.campaigns.clear();
  publicWikiPublisher.publishNow().catch(() => {}).finally(() => repaint(false));
}

const crumbs = (parts) => `<nav class="portal-breadcrumb" aria-label="Breadcrumb"><a href="#/wiki">Wiki</a> › ${parts.join(' › ')}</nav>`;
const when = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(); };

function gate() {
  const s = account.getState();
  if (s.status === 'signed-in') return '';
  if (s.status === 'unavailable') {
    return `<p class="portal-empty">Active Campaigns needs a GMAtlas account. Open the hosted GMAtlas at <a href="${esc(ACCOUNT_SERVICE_URL)}" rel="noopener">${esc(ACCOUNT_SERVICE_URL)}</a> and sign in there.</p>`;
  }
  return `<p class="portal-empty">Sign in to see the campaigns other GMs share as Public. <a href="#/account/sign-in">Sign in</a></p>`;
}

function waiting(entry) {
  if (entry.state === 'loading') return '<p class="portal-dim">Loading…</p>';
  if (entry.state === 'error') return `<p class="portal-empty">${esc(entry.error)} <button type="button" class="portal-btn" data-public-refresh>${uiIcon('refresh-cw')} Try again</button></p>`;
  return '';
}

function listView() {
  const head = `<section class="portal-hero portal-wiki-hero">
      <h1>Active Campaigns</h1>
      <p class="portal-dim">Campaigns whose GM shares pages as Public, by GM. Set a page to Public in its wiki page to list your campaign here.</p>
      <div class="portal-wiki-bar"><button type="button" class="portal-btn" data-public-refresh>${uiIcon('refresh-cw')} Refresh</button></div>
    </section>`;
  const blocked = gate();
  if (blocked) return `${crumbs(['<span>Active Campaigns</span>'])}${head}${blocked}`;
  const entry = load('list', '/api/public/campaigns', (d) => d.gms || []);
  if (entry.state !== 'ready') return `${crumbs(['<span>Active Campaigns</span>'])}${head}${waiting(entry)}`;
  const gms = entry.data;
  const body = gms.length ? `<div class="portal-card-grid">${gms.map((g) => `<section class="portal-card">
      <h2>${uiIcon('user')} ${esc(g.gm)}${g.mine ? ' <span class="portal-dim">(you)</span>' : ''}</h2>
      <ul class="portal-link-list">${g.campaigns.map((c) => `<li>
        <a href="#/wiki/active/${seg(g.gmId)}/${seg(c.id)}">${esc(c.title)}</a>
        <span class="portal-dim small">${esc(String(c.pageCount))} page${c.pageCount === 1 ? '' : 's'}${c.updatedAt ? ` · ${esc(when(c.updatedAt))}` : ''}</span>
        ${g.mine ? `<button type="button" class="portal-btn" data-public-unpublish="${esc(c.id)}" title="Stop listing this campaign: its Public pages are taken off the GMAtlas service. Pages stay Public in the campaign and are listed again the next time it changes on a signed-in device.">${uiIcon('x')} Remove</button>` : ''}
      </li>`).join('')}</ul>
    </section>`).join('')}</div>`
    : '<p class="portal-empty">No campaign has Public pages yet.</p>';
  return `${crumbs(['<span>Active Campaigns</span>'])}${head}${body}`;
}

function campaignEntry(r) {
  return load(`${r.gmId}/${r.campaignId}`, `/api/public/campaigns/${seg(r.gmId)}/${seg(r.campaignId)}`, (d) => d.campaign);
}

function campaignView(r) {
  const top = '<a href="#/wiki/active">Active Campaigns</a>';
  const blocked = gate();
  if (blocked) return `${crumbs([top])}${blocked}`;
  const entry = campaignEntry(r);
  if (entry.state !== 'ready') return `${crumbs([top])}${waiting(entry)}`;
  const c = entry.data;
  const byType = new Map();
  for (const p of c.pages || []) { const k = p.typeLabel || 'Pages'; if (!byType.has(k)) byType.set(k, []); byType.get(k).push(p); }
  const cards = [...byType.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([label, pages]) => `<section class="portal-card">
      <h2>${esc(label)} <span class="portal-dim">${pages.length}</span></h2>
      <ul class="portal-link-list">${pages.map((p) => `<li><a href="#/wiki/active/${seg(c.gmId)}/${seg(c.id)}/${seg(p.id)}">${esc(p.name)}</a></li>`).join('')}</ul>
    </section>`).join('');
  return `${crumbs([top, `<span>${esc(c.title)}</span>`])}
    <section class="portal-hero portal-wiki-hero">
      <h1>${esc(c.title)} <span class="portal-dim">· ${esc(c.gm)}</span></h1>
      <p class="portal-dim">Public pages, as players see them${c.updatedAt ? `. Updated ${esc(when(c.updatedAt))}` : ''}.</p>
    </section>
    ${cards ? `<div class="portal-card-grid">${cards}</div>` : '<p class="portal-empty">No Public pages.</p>'}`;
}

function pageView(r) {
  const top = '<a href="#/wiki/active">Active Campaigns</a>';
  const blocked = gate();
  if (blocked) return `${crumbs([top])}${blocked}`;
  const entry = campaignEntry(r);
  if (entry.state !== 'ready') return `${crumbs([top])}${waiting(entry)}`;
  const c = entry.data;
  const home = `<a href="#/wiki/active/${seg(c.gmId)}/${seg(c.id)}">${esc(c.title)}</a>`;
  const pages = c.pages || [];
  const p = pages.find((x) => x.id === r.pageId);
  if (!p) return `${crumbs([top, home])}<article class="portal-article"><h1>Page not found</h1><p>This page isn't Public any more.</p></article>`;
  const ids = new Set(pages.map((x) => x.id));
  const paras = String(p.overview || '').split(/\n{2,}/).filter((t) => t.trim()).map((t) => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('');
  const facts = (p.facts || []).length ? `<dl class="public-wiki-facts">${p.facts.map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd>`).join('')}</dl>` : '';
  const related = (p.related || []).length ? `<h2>Related</h2><ul class="portal-link-list">${p.related.map((x) => `<li>${ids.has(x.id) ? `<a href="#/wiki/active/${seg(c.gmId)}/${seg(c.id)}/${seg(x.id)}">${esc(x.name)}</a>` : esc(x.name)}</li>`).join('')}</ul>` : '';
  return `${crumbs([top, home, `<span>${esc(p.name)}</span>`])}
    <article class="portal-article">
      <h1>${esc(p.name)}${p.typeLabel ? ` <span class="portal-dim">· ${esc(p.typeLabel)}</span>` : ''}</h1>
      ${facts}
      ${paras || '<p class="portal-dim">No description shared.</p>'}
      ${related}
    </article>`;
}

/** The content for an Active Campaigns route. */
export function activeCampaignsView(route) {
  if (route.pageId) return pageView(route);
  if (route.campaignId) return campaignView(route);
  return listView();
}

/** The portal root's click listener hands clicks here first; true when
 *  this view handled one. */
export function onActiveCampaignsClick(e) {
  const t = e.target;
  if (t.closest('[data-public-refresh]')) { refresh(); return true; }
  const rm = t.closest('[data-public-unpublish]');
  if (rm) {
    if (!window.confirm('Take this campaign off Active Campaigns? Its pages stay Public in the campaign.')) return true;
    publicWikiPublisher.unpublish(rm.dataset.publicUnpublish)
      .then(() => { cache.list = null; repaint(false); })
      .catch((err) => { cache.list = { state: 'error', data: null, error: (err && err.message) || 'Could not remove it.' }; repaint(false); });
    return true;
  }
  return false;
}
