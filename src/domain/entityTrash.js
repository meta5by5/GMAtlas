// entityTrash.js — deleting entity records, with Undo (direct request,
// 2026-12-28), on the Journal's design (journalTrash.js): each delete, one
// record or several picked together, is kept in campaign.entityTrash, the
// last five only, and Undo puts the newest back. The trash stays on this
// device (syncPolicy: local). Pure.
//
// A delete also updates what linked to the records: other records'
// relationships to them and their Hexcrawl icons go (entities.js
// removeEntity), and every wiki link to them (@[Name], [[Name]]) in any
// text, Journal, scene or map note becomes plain words. Each delete keeps
// exactly what it changed, so Undo restores the links too; a text edited
// again since is left as it is now.

import { getEntity, removeEntity, findByName, PARTY_FACTION_ID } from './entities.js';
import { unlinkText, eachLinkText } from './wiki.js';

export const ENTITY_TRASH_SIZE = 5;

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

// Where each object sits in the campaign, so a changed text can be found
// again later, in another copy of it.
function objectPaths(root) {
  const paths = new Map();
  const walk = (v, path) => {
    if (!v || typeof v !== 'object' || paths.has(v)) return;
    paths.set(v, path);
    for (const k of Object.keys(v)) if (k !== 'gallery') walk(v[k], [...path, k]);
  };
  walk(root, []);
  return paths;
}

function at(root, path) {
  let v = root;
  for (const k of path) { if (!v || typeof v !== 'object') return undefined; v = v[k]; }
  return v;
}

const hexSnapshot = (c) => {
  const out = new Map();
  for (const m of (c.hexcrawls && c.hexcrawls.maps) || []) for (const [key, hex] of Object.entries(m.hexes || {})) out.set(`${m.id}\n${key}`, JSON.stringify(hex));
  return out;
};

function deleteOne(campaign, id) {
  const e = getEntity(campaign, id);
  if (!e || id === PARTY_FACTION_ID) return { campaign, record: null };
  const items = campaign.entities.items;
  const index = items.findIndex((x) => x.id === id);
  const inbound = [];
  items.forEach((other) => (other.relationships || []).forEach((rel, i) => { if (rel.to === id && other.id !== id) inbound.push({ from: other.id, index: i, rel: clone(rel) }); }));
  const hexBefore = hexSnapshot(campaign);
  let next = removeEntity(campaign, id);
  const hexes = [];
  for (const [k, after] of hexSnapshot(next)) {
    const before = hexBefore.get(k);
    if (before !== undefined && before !== after) { const [mapId, key] = k.split('\n'); hexes.push({ mapId, key, before: JSON.parse(before), after: JSON.parse(after) }); }
  }
  // Only the names that mean this record (another may share one).
  const names = [e.name, ...(Array.isArray(e.aliases) ? e.aliases : [])].map((n) => String(n || '').trim()).filter((n) => n && (findByName(campaign, n) || {}).id === id);
  const texts = [];
  if (names.length) {
    const paths = objectPaths(next);
    eachLinkText(next, (holder, key) => {
      const before = holder[key];
      const after = names.reduce((s, n) => unlinkText(s, n), before);
      if (after !== before && paths.has(holder)) { holder[key] = after; texts.push({ path: [...paths.get(holder), key], before, after }); }
    });
  }
  return { campaign: next, record: { entity: clone(e), index, inbound, hexes, texts } };
}

/** Deletes the entity records `ids`, keeping them, and what linked to
 *  them, for Undo as one delete. Unchanged when none of them exist. */
export function deleteEntities(campaign, ids) {
  let next = campaign;
  const records = [];
  for (const id of [...new Set(ids || [])]) {
    const r = deleteOne(next, id);
    next = r.campaign;
    if (r.record) records.push(r.record);
  }
  if (!records.length) return campaign;
  next = next === campaign ? clone(campaign) : next;
  next.entityTrash = [...(campaign.entityTrash || []), { records, deletedAt: new Date().toISOString() }].slice(-ENTITY_TRASH_SIZE);
  return next;
}

/** The newest delete's record names, for an Undo button. */
export function lastEntityDelete(campaign) {
  const trash = (campaign && campaign.entityTrash) || [];
  const last = trash[trash.length - 1];
  return last ? last.records.map((r) => r.entity.name || 'Unnamed') : [];
}

/** Puts the newest delete back: its records where they were, the links to
 *  them, their Hexcrawl icons. A record already back (same id) is skipped. */
export function undoEntityDelete(campaign) {
  const trash = (campaign && campaign.entityTrash) || [];
  if (!trash.length) return campaign;
  const next = clone(campaign);
  const last = next.entityTrash.pop();
  const items = next.entities.items;
  for (const r of [...last.records].reverse()) {
    if (items.some((x) => x.id === r.entity.id)) continue;
    // Texts first: their paths are as they were right after this delete.
    for (const t of r.texts) {
      const holder = at(next, t.path.slice(0, -1));
      const key = t.path[t.path.length - 1];
      if (holder && holder[key] === t.after) holder[key] = t.before;
    }
    items.splice(Math.max(0, Math.min(items.length, Number(r.index) || 0)), 0, r.entity);
    for (const link of r.inbound) {
      const from = items.find((x) => x.id === link.from);
      if (!from || (from.relationships || []).some((rel) => rel.to === r.entity.id && rel.type === link.rel.type)) continue;
      from.relationships = Array.isArray(from.relationships) ? from.relationships : [];
      from.relationships.splice(Math.min(from.relationships.length, link.index), 0, link.rel);
    }
    for (const h of r.hexes) {
      const map = ((next.hexcrawls && next.hexcrawls.maps) || []).find((m) => m.id === h.mapId);
      if (map && map.hexes && JSON.stringify(map.hexes[h.key]) === JSON.stringify(h.after)) map.hexes[h.key] = h.before;
    }
  }
  return next;
}
