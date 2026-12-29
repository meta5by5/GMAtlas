// wiki.js — the campaign wiki's pure half (design/WIKI-ROADMAP.md W1).
//
// The wiki adds no storage of its own. A page is an entity read through
// pageFor(); what links to it is derived (mentionIndex), never stored, so it
// can't go stale and costs nothing to sync (roadmap decision 3.2). Mentions
// stay name-based: `@Name`, `@[Name]`, `@[shown|Name]`, and the wiki's
// `[[Name]]` / `[[Name|shown]]`, which mean the same thing (decision 3.4). A
// rename rewrites every mention of the old name and keeps it as an alias
// (decision 3.5).

import { PUBLIC_WIKI_LIMITS } from '../data/publicWiki.js';
import {
  getEntity, findByName, listEntities, parseMentions, getContainingLocation, getContainedLocations,
  RELATIONSHIP_TYPES, RELATIONSHIP_TYPE_LABEL, entityTypeLabel, groupLocationLinks, groupLocationList,
} from './entities.js';
import { findDocumentTabByTitle } from './documents.js';
import { findMapByName } from './mapMentions.js';
import { WIKI_COMMON_SECTION, WIKI_RECORD_SECTIONS } from '../data/wikiRecordFields.js';
import { placeTheme, themeLabel } from './placeDetails.js';
import { characterBonusLines } from './characterBonuses.js';
import { HEXCRAWL_THREAT_ICONS, MAP_PLACE_KINDS, basePlaceKind } from '../data/hexcrawlIcons.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const lower = (s) => String(s || '').trim().toLowerCase();

/** What kind of place a Location is (roadmap decision 3.3). Optional: a
 *  location without one is just a location. */
export const PLACE_KINDS = ['realm', 'region', 'hex', 'site', 'building', 'floor', 'dungeon', 'level', 'room', 'other',
  ...MAP_PLACE_KINDS.filter((k) => k !== 'dungeon')];
export const PLACE_KIND_LABEL = {
  realm: 'Realm', region: 'Region', hex: 'Hex', site: 'Site', building: 'Building', floor: 'Floor',
  dungeon: 'Dungeon', level: 'Level', room: 'Room', other: 'Other',
  ...Object.fromEntries(HEXCRAWL_THREAT_ICONS.filter((i) => i.key !== 'dungeon').map((i) => [i.key, i.label])),
};

/** Who can see an entity's page. Everything is GM-only until set otherwise
 *  (roadmap decision 3.6). Players see a page set to Players or Public;
 *  Public pages are also listed, player-safe, for every signed-in user
 *  under the wiki's Active Campaigns (design/adr/public-wiki.md). */
export const VISIBILITY = ['gm', 'players', 'public'];
export function entityVisibility(entity) {
  const v = entity && entity.visibility;
  return v === 'players' || v === 'public' ? v : 'gm';
}

/** Whether players see a page: an entity, or a visibility value. */
export function sharedWithPlayers(x) {
  const v = typeof x === 'string' ? x : entityVisibility(x);
  return v === 'players' || v === 'public';
}

// Whether a page is in the copy made for `audience` ('players' or 'public').
const inAudience = (e, audience) => !!e && (audience === 'public' ? entityVisibility(e) === 'public' : sharedWithPlayers(e));

// --- link syntax --------------------------------------------------------------

const WIKI_LINK_RE = /\[\[([^\[\]\n]+?)\]\]/g;

/** `[[Name]]` and `[[Name|shown text]]`, as `{name, label}` (the target comes
 *  first here, the reverse of `@[shown|Name]`). */
export function parseWikiLinkRefs(text) {
  const out = [];
  const re = new RegExp(WIKI_LINK_RE.source, 'g');
  let m;
  while ((m = re.exec(String(text || '')))) {
    const inner = m[1];
    const i = inner.indexOf('|');
    const name = (i < 0 ? inner : inner.slice(0, i)).trim();
    const label = i < 0 ? null : inner.slice(i + 1).trim() || null;
    if (name) out.push({ name, label });
  }
  return out;
}

export function parseWikiLinks(text) {
  return parseWikiLinkRefs(text).map((r) => r.name);
}

/** Every name a text links to, by either syntax, in order. */
export function linkedNames(text) {
  const s = String(text || '');
  if (!s.includes('@') && !s.includes('[[')) return [];
  return [...parseMentions(s), ...parseWikiLinks(s)];
}

/** What a linked name points at: an entity (by name, then alias), then a
 *  document, then a map — the same order mentions already resolve in.
 *  Null means a red link. */
export function resolveLink(campaign, name) {
  const key = String(name || '').trim();
  if (!key) return null;
  const e = findByName(campaign, key);
  if (e) return { kind: 'entity', id: e.id, name: e.name };
  const d = findDocumentTabByTitle(campaign, key);
  if (d) return { kind: 'document', tabKey: d.tabKey, name: d.title };
  const m = findMapByName(campaign, key);
  if (m) return { kind: 'map', tabKey: m.tabKey, mapType: m.mapType, mapId: m.mapId, name: m.title };
  return null;
}

// --- every text that can hold a link -----------------------------------------
// Each source names where its text lives, so "Linked from" can say where and
// the UI can open it. `visit(source, holder, key)` is called once per string.

const SKIP_KEYS = new Set(['id', 'type', 'createdAt', 'updatedAt', 'tags', 'aliases', 'relationships', 'visibility', 'placeKind', 'kind', 'blobKey', 'mimeType', 'thumbDataUrl', 'originalDataUrl']);

function walkStrings(value, visit, skip) {
  if (!value || typeof value !== 'object') return;
  const keys = Array.isArray(value) ? value.keys() : Object.keys(value);
  for (const k of keys) {
    if (!Array.isArray(value) && (SKIP_KEYS.has(k) || (skip && skip.has(k)) || /Ids?$/.test(k))) continue;
    const v = value[k];
    if (typeof v === 'string') { if (v && !v.startsWith('data:')) visit(value, k); } else if (v && typeof v === 'object') walkStrings(v, visit, null);
  }
}

const NAME_ONLY = new Set(['name']);
const TITLE_ONLY = new Set(['title']);

function eachTextSource(campaign, visit) {
  for (const e of listEntities(campaign)) {
    const src = { kind: 'entity', id: e.id, label: e.name || 'Unnamed' };
    walkStrings(e, (h, k) => visit(src, h, k), NAME_ONLY);
  }
  for (const j of campaign.journal || []) {
    if (typeof j.text === 'string') visit({ kind: 'journal', id: j.id, label: `Journal · ${String(j.createdAt || '').slice(0, 10)}`, createdAt: j.createdAt || '' }, j, 'text');
  }
  for (const s of campaign.scenes || []) {
    const src = { kind: 'scene', id: s.id, label: s.number ? `Scene ${s.number}` : 'Scene' };
    walkStrings(s, (h, k) => visit(src, h, k), null);
  }
  if (campaign.context) {
    const src = { kind: 'composer', id: 'context', label: 'Encounter' };
    walkStrings(campaign.context, (h, k) => visit(src, h, k), null);
  }
  for (const t of campaign.threads || []) {
    const src = { kind: 'thread', id: t.id, label: t.name || 'Thread' };
    walkStrings(t, (h, k) => visit(src, h, k), NAME_ONLY);
  }
  for (const d of (campaign.guide && campaign.guide.docs) || []) {
    if (typeof d.text === 'string') visit({ kind: 'guide', id: d.id, label: d.title || 'Guide' }, d, 'text');
  }
  for (const d of (campaign.documents && campaign.documents.library) || []) {
    if (d.kind !== 'file' && typeof d.content === 'string') visit({ kind: 'document', id: d.id, label: d.title || 'Document' }, d, 'content');
  }
  for (const m of (campaign.hexcrawls && campaign.hexcrawls.maps) || []) {
    for (const [k, hex] of Object.entries(m.hexes || {})) {
      if (hex && typeof hex.notes === 'string') {
        const [q, r] = k.split(',').map(Number);
        visit({ kind: 'hex', id: `${m.id}:${k}`, mapId: m.id, q, r, label: `${m.name || 'Hexcrawl'} · hex ${k}` }, hex, 'notes');
      }
    }
  }
  for (const m of (campaign.dungeonCrawls && campaign.dungeonCrawls.maps) || []) {
    for (const [k, tile] of Object.entries(m.tiles || {})) {
      if (tile && typeof tile.notes === 'string') {
        const [x, y] = k.split(',').map(Number);
        visit({ kind: 'tile', id: `${m.id}:${k}`, mapId: m.id, x, y, label: `${m.name || 'Dungeon'} · tile ${k}` }, tile, 'notes');
      }
    }
  }
  for (const m of (campaign.battlemaps && campaign.battlemaps.maps) || []) {
    for (const icon of m.icons || []) {
      if (typeof icon.note === 'string') visit({ kind: 'battlemap', id: `${m.id}:${icon.id}`, mapId: m.id, label: `${m.name || 'Battlemap'} · ${icon.label || 'marker'}` }, icon, 'note');
    }
  }
}

/** Entity id -> the places that link to it, one entry per source (an entity
 *  never lists itself). Each entry: the source ({kind, id, label, ...}) plus
 *  `fields`, the keys within it that hold the link. */
export function mentionIndex(campaign) {
  const byName = new Map();
  const resolve = (name) => {
    const k = lower(name);
    if (!byName.has(k)) { const e = findByName(campaign, name); byName.set(k, e ? e.id : null); }
    return byName.get(k);
  };
  const out = new Map();
  eachTextSource(campaign, (src, holder, key) => {
    for (const name of linkedNames(holder[key])) {
      const id = resolve(name);
      if (!id || (src.kind === 'entity' && src.id === id)) continue;
      if (!out.has(id)) out.set(id, new Map());
      const bySrc = out.get(id);
      const sk = `${src.kind}:${src.id}`;
      if (!bySrc.has(sk)) bySrc.set(sk, { ...src, fields: [] });
      const rec = bySrc.get(sk);
      if (!rec.fields.includes(key)) rec.fields.push(key);
    }
  });
  return new Map([...out].map(([id, m]) => [id, [...m.values()]]));
}

/** Just one entity's backlinks. */
export function linkedFrom(campaign, id, index) {
  return (index || mentionIndex(campaign)).get(id) || [];
}

/** Every linked name in the campaign that resolves to nothing at all — the
 *  red links, with where each one is. */
export function unresolvedLinks(campaign) {
  const out = new Map();
  eachTextSource(campaign, (src, holder, key) => {
    for (const name of linkedNames(holder[key])) {
      if (resolveLink(campaign, name)) continue;
      const k = lower(name);
      if (!out.has(k)) out.set(k, { name, sources: [] });
      const rec = out.get(k);
      if (!rec.sources.some((s) => s.kind === src.kind && s.id === src.id)) rec.sources.push(src);
    }
  });
  return [...out.values()];
}

// --- rename -------------------------------------------------------------------

const BARE_NAME = /^[A-Za-z0-9_''-]+$/;

/** `text` with every link to `oldName` pointed at `newName` instead, keeping
 *  each link's own shown text and page anchor. Matching ignores case, like
 *  every other mention lookup. */
export function rewriteLinks(text, oldName, newName) {
  const s = String(text || '');
  const from = lower(oldName);
  const to = String(newName || '').trim();
  if (!from || !to || (!s.includes('@') && !s.includes('[['))) return s;
  let out = s.replace(/@\[([^\]]+)\]/g, (whole, inner) => {
    const bar = inner.indexOf('|');
    const label = bar < 0 ? null : inner.slice(0, bar);
    const target = bar < 0 ? inner : inner.slice(bar + 1);
    const m = target.match(/^(.*?)(\s*(?:#|p\.?)\s*\d+)$/i);
    const base = m && m[1].trim() ? m[1] : target;
    const anchor = m && m[1].trim() ? m[2] : '';
    if (lower(base) !== from) return whole;
    return `@[${label !== null ? `${label}|` : ''}${to}${anchor}]`;
  });
  if (BARE_NAME.test(from)) {
    out = out.replace(/(^|[^\w@[\]])@([A-Za-z0-9_''-]+)/g, (whole, pre, name) => (
      lower(name) === from ? `${pre}${BARE_NAME.test(to) ? `@${to}` : `@[${to}]`}` : whole));
  }
  out = out.replace(/\[\[([^\[\]\n]+?)\]\]/g, (whole, inner) => {
    const bar = inner.indexOf('|');
    const target = bar < 0 ? inner : inner.slice(0, bar);
    if (lower(target) !== from) return whole;
    return `[[${to}${bar < 0 ? '' : inner.slice(bar)}]]`;
  });
  return out;
}

/** `text` with every link to `name` turned back into plain words: a link's
 *  shown text if it has one, else the name (a deleted record's links,
 *  entityTrash.js). Matching ignores case. */
export function unlinkText(text, name) {
  const s = String(text || '');
  const from = lower(name);
  if (!from || (!s.includes('@') && !s.includes('[['))) return s;
  let out = s.replace(/@\[([^\]]+)\]/g, (whole, inner) => {
    const bar = inner.indexOf('|');
    const label = bar < 0 ? null : inner.slice(0, bar);
    const target = bar < 0 ? inner : inner.slice(bar + 1);
    const m = target.match(/^(.*?)(\s*(?:#|p\.?)\s*\d+)$/i);
    const base = m && m[1].trim() ? m[1] : target;
    return lower(base) === from ? (label !== null ? label : base) : whole;
  });
  if (BARE_NAME.test(from)) out = out.replace(/(^|[^\w@[\]])@([A-Za-z0-9_''-]+)/g, (whole, pre, n) => (lower(n) === from ? `${pre}${n}` : whole));
  return out.replace(/\[\[([^\[\]\n]+?)\]\]/g, (whole, inner) => {
    const bar = inner.indexOf('|');
    const target = bar < 0 ? inner : inner.slice(0, bar);
    return lower(target) === from ? (bar < 0 ? target : inner.slice(bar + 1)) : whole;
  });
}

/** Calls `visit(holder, key)` for every text that can hold a link (the same
 *  places "Linked from" reads). */
export function eachLinkText(campaign, visit) {
  eachTextSource(campaign, (_src, holder, key) => visit(holder, key));
}

/** Rename an entity and every link to it, in one new campaign. The old name
 *  becomes an alias, so text written with it later still resolves. Links
 *  are only rewritten while the old name actually means this entity (not
 *  when another entity has that name). */
export function renameEntityEverywhere(campaign, id, newName) {
  const current = getEntity(campaign, id);
  const to = String(newName || '').trim();
  if (!current) return campaign;
  const from = String(current.name || '').trim();
  const next = clone(campaign);
  const e = getEntity(next, id);
  e.name = newName;
  if (!from || !to || lower(from) === lower(to)) return next;
  const owner = findByName(campaign, from);
  if (owner && owner.id === id) {
    eachTextSource(next, (_src, holder, key) => {
      const v = holder[key];
      const r = rewriteLinks(v, from, to);
      if (r !== v) holder[key] = r;
    });
  }
  const aliases = (Array.isArray(e.aliases) ? e.aliases : []).filter((a) => lower(a) !== lower(to));
  if (!aliases.some((a) => lower(a) === lower(from))) aliases.push(from);
  e.aliases = aliases;
  return next;
}

// --- page fields ----------------------------------------------------------------

/** Replace an entity's aliases from a comma- or line-separated text. Its own
 *  name and duplicates are dropped. */
export function setEntityAliases(campaign, id, text) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e) return campaign;
  const seen = new Set([lower(e.name)]);
  const list = (Array.isArray(text) ? text : String(text || '').split(/[,\n]/)).map((a) => String(a || '').trim()).filter(Boolean);
  e.aliases = list.filter((a) => (seen.has(lower(a)) ? false : (seen.add(lower(a)), true)));
  return next;
}

export function setEntityVisibility(campaign, id, visibility) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || !VISIBILITY.includes(visibility)) return campaign;
  e.visibility = visibility;
  return next;
}

/** A location's place kind; '' clears it. Other types are left alone. */
export function setPlaceKind(campaign, id, kind) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'location') return campaign;
  if (!kind) delete e.placeKind;
  else if (PLACE_KINDS.includes(kind)) e.placeKind = kind;
  else return campaign;
  return next;
}

// The short facts shown in a page's infobox, by type. Data, so a genre pack
// or later phase can extend it without touching the page code.
const INFOBOX_FIELDS = {
  npc: [['currentGoal', 'Current goal']],
  faction: [['agenda', 'Agenda'], ['leadership', 'Leadership'], ['hq', 'HQ'], ['force', 'Force'], ['cunning', 'Cunning'], ['wealth', 'Wealth']],
  location: [['objectType', 'Location type'], ['biome', 'Biome'], ['developmentLevel', 'Economy'], ['population', 'Population'], ['techLevel', 'Tech level'], ['starport', 'Starport']],
  conflict: [['status', 'Status'], ['statedCause', 'Stated cause']],
  'faction-conflict': [['stage', 'Stage'], ['conflictStatus', 'Status'], ['stakesKind', 'Stakes'], ['stakes', 'At stake']],
};

/** Everything a wiki page shows for one entity, or null. `index` (from
 *  mentionIndex) can be passed in when rendering several pages at once. */
export function pageFor(campaign, id, { index } = {}) {
  const e = getEntity(campaign, id);
  if (!e) return null;
  const genre = campaign.settings && campaign.settings.genrePack;
  const infobox = [];
  if (e.type === 'location' && e.placeKind) infobox.push({ key: 'placeKind', label: 'Place', value: PLACE_KIND_LABEL[e.placeKind] || e.placeKind });
  // Only facts the page's record shows: set, and right for this genre and tags.
  const shown = new Set(recordSections(campaign, id).flatMap((s) => s.fields.map((f) => f.key)));
  for (const [key, label] of INFOBOX_FIELDS[e.type] || []) {
    const v = e[key];
    if (shown.has(key) && v !== undefined && v !== null && String(v).trim() !== '') infobox.push({ key, label, value: String(v) });
  }

  const breadcrumb = [];
  if (e.type === 'location') {
    const seen = new Set([e.id]);
    let p = getContainingLocation(campaign, e.id);
    while (p && !seen.has(p.id)) { breadcrumb.unshift({ id: p.id, name: p.name || 'Unnamed' }); seen.add(p.id); p = getContainingLocation(campaign, p.id); }
  }
  // What a place contains: other places are its children; anyone or
  // anything else located there is listed as "here".
  const contained = e.type === 'location' ? getContainedLocations(campaign, e.id) : [];
  const children = contained.filter((c) => c.type === 'location').map((c) => ({ id: c.id, name: c.name || 'Unnamed', placeKind: c.placeKind || null }));
  const here = contained.filter((c) => c.type !== 'location').map((c) => ({ id: c.id, name: c.name || 'Unnamed', type: c.type }));

  const groups = new Map();
  for (const r of e.relationships || []) {
    const other = getEntity(campaign, r.to);
    if (!other) continue;
    const t = RELATIONSHIP_TYPES.includes(r.type) ? r.type : 'linked';
    if (!groups.has(t)) groups.set(t, { type: t, label: RELATIONSHIP_TYPE_LABEL[t] || t, items: [] });
    groups.get(t).items.push({ id: other.id, name: other.name || 'Unnamed', type: other.type, label: r.label || '' });
  }
  let relations = RELATIONSHIP_TYPES.filter((t) => groups.has(t)).map((t) => groups.get(t));
  // A Location's page groups the places it links to by Zone, System,
  // Planet and the rest linked to the planet (direct request, 2026-11-26);
  // links to anything else stay grouped by relationship type, after them.
  if (e.type === 'location') {
    const { groups: placeGroups } = groupLocationLinks(campaign, e.id);
    const placeIds = new Set(placeGroups.flatMap((g) => g.items.map((i) => i.other.id)));
    const others = relations
      .map((g) => ({ ...g, items: g.items.filter((i) => !placeIds.has(i.id)) }))
      .filter((g) => g.items.length);
    relations = [
      ...placeGroups.map((g) => ({ type: `place:${g.id}`, label: g.label, items: g.items.map(({ rel, other }) => ({ id: other.id, name: other.name || 'Unnamed', type: other.type, label: rel.label || '' })) })),
      ...others,
    ];
  }

  const from = linkedFrom(campaign, id, index);
  const sessions = from.filter((s) => s.kind === 'journal').sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));

  return {
    id: e.id,
    name: e.name || 'Unnamed',
    type: e.type,
    typeLabel: entityTypeLabel(e.type, genre),
    aliases: Array.isArray(e.aliases) ? [...e.aliases] : [],
    visibility: entityVisibility(e),
    placeKind: e.type === 'location' ? (e.placeKind || null) : null,
    infobox,
    breadcrumb,
    children,
    here,
    relations,
    linkedFrom: from,
    sessions,
  };
}

// --- reading: GM blocks, [[ ]] display, the player-safe lens (W2) ---------------

const GM_OPEN = /^\s*:::\s*gm\s*$/i;
const GM_CLOSE = /^\s*:::\s*$/;

/** A text split into runs, each `{gm, text}`. `:::gm` on a line of its own
 *  opens a GM-only block and `:::` closes it; an unclosed block runs to the
 *  end (so a forgotten close hides more, never less). */
export function splitGmBlocks(text) {
  const out = [];
  let gm = false;
  let buf = [];
  const flush = () => { if (buf.length) out.push({ gm, text: buf.join('\n') }); buf = []; };
  for (const line of String(text || '').split('\n')) {
    if (!gm && GM_OPEN.test(line)) { flush(); gm = true; continue; }
    if (gm && GM_CLOSE.test(line)) { flush(); gm = false; continue; }
    buf.push(line);
  }
  flush();
  return out.filter((r) => r.text.trim() !== '' || r.gm);
}

/** `text` without its GM-only blocks. */
export function stripGmBlocks(text) {
  return splitGmBlocks(text).filter((r) => !r.gm).map((r) => r.text).join('\n').trim();
}

/** `[[Name]]` / `[[Name|shown]]` written as the equivalent `@[Name]` /
 *  `@[shown|Name]`, so one renderer draws both kinds of link. */
export function wikiLinksToMentions(text) {
  return String(text || '').replace(/\[\[([^\[\]\n]+?)\]\]/g, (whole, inner) => {
    const bar = inner.indexOf('|');
    const name = (bar < 0 ? inner : inner.slice(0, bar)).trim();
    const shown = bar < 0 ? '' : inner.slice(bar + 1).trim();
    if (!name) return whole;
    return shown && lower(shown) !== lower(name) ? `@[${shown}|${name}]` : `@[${name}]`;
  });
}

function shownText(inner, wiki) {
  const bar = inner.indexOf('|');
  if (bar < 0) return inner.replace(/\s*(?:#|p\.?)\s*\d+$/i, '').trim();
  return (wiki ? inner.slice(bar + 1) : inner.slice(0, bar)).trim();
}

/** `text` with every link to something a player can't open turned into its
 *  plain shown text: GM-only entities, documents, maps and red links. Links
 *  to pages shared with players stay links. */
export function unlinkHidden(campaign, text, audience = 'players') {
  const shared = (name) => inAudience(findByName(campaign, name), audience);
  return String(text || '')
    .replace(/\[\[([^\[\]\n]+?)\]\]/g, (whole, inner) => {
      const bar = inner.indexOf('|');
      return shared((bar < 0 ? inner : inner.slice(0, bar)).trim()) ? whole : shownText(inner, true);
    })
    .replace(/@\[([^\]]+)\]/g, (whole, inner) => (shared(parseMentions(whole)[0] || '') ? whole : shownText(inner, false)))
    .replace(/(^|[^\w@[\]])@([A-Za-z0-9_''-]+)/g, (whole, pre, name) => (shared(name) ? whole : `${pre}${name}`));
}

// Facts a player may see in an infobox. A whitelist: anything not named
// here (agendas, goals, causes, secrets) stays with the GM.
const PLAYER_INFOBOX_KEYS = new Set(['placeKind', 'objectType', 'biome', 'developmentLevel', 'population', 'techLevel', 'starport', 'leadership', 'hq', 'status']);

/** The one way any player-facing copy of a page is made (roadmap decision
 *  3.6): the Player View, and later markdown export, Drive sharing and S5
 *  tables. Null when the page isn't shared with players. Built from a
 *  whitelist, so a GM field added later stays hidden until listed here:
 *  name, type, place kind, the player-known `overview` without its GM
 *  blocks or links to hidden pages, public infobox facts (also as `record`
 *  sections, set ones only), and only those
 *  places, occupants and relations that are themselves shared. Relationship
 *  notes, `revealed`, GM notes, aliases and backlinks are never included. */
export function playerSafe(campaign, id, { audience = 'players' } = {}) {
  const e = getEntity(campaign, id);
  if (!inAudience(e, audience)) return null;
  const page = pageFor(campaign, id, { index: new Map() });
  const shared = (x) => inAudience(getEntity(campaign, x.id), audience);
  const relations = page.relations
    .map((g) => ({ type: g.type, label: g.label, items: g.items.filter(shared).map((i) => ({ id: i.id, name: i.name, type: i.type })) }))
    .filter((g) => g.items.length);
  return {
    id: page.id,
    name: page.name,
    type: page.type,
    typeLabel: page.typeLabel,
    placeKind: page.placeKind,
    overview: unlinkHidden(campaign, stripGmBlocks(e.overview || ''), audience),
    // A Lore record's Summary and Detail are for players too; its Secret
    // (revealed) never is.
    summary: e.type === 'lore' ? unlinkHidden(campaign, stripGmBlocks(e.summary || ''), audience) : '',
    detail: e.type === 'lore' ? unlinkHidden(campaign, stripGmBlocks(e.detail || ''), audience) : '',
    infobox: page.infobox.filter((f) => PLAYER_INFOBOX_KEYS.has(f.key)),
    // The record, cut to the same whitelist; sections left with nothing go.
    record: recordSections(campaign, id)
      .map((s) => ({ id: s.id, title: s.title, fields: s.fields.filter((f) => PLAYER_INFOBOX_KEYS.has(f.key)) }))
      .filter((s) => s.fields.length),
    breadcrumb: page.breadcrumb.filter(shared),
    children: page.children.filter(shared),
    here: page.here.filter(shared),
    relations,
  };
}

// --- the full record (every field, set or not) ---------------------------------

const isBlank = (v) => v === undefined || v === null
  || (typeof v === 'string' && v.trim() === '')
  || (Array.isArray(v) && v.length === 0)
  || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);

/** `homeworldId` -> "Homeworld", `thirdPartyCasualty` -> "Third party casualty". */
export function humanizeKey(key) {
  const s = String(key || '').replace(/Ids?$/, '').replace(/[_-]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim().toLowerCase();
  return s ? s[0].toUpperCase() + s.slice(1) : String(key || '');
}

function refOf(campaign, id) {
  const o = getEntity(campaign, id);
  return o ? { id: o.id, name: o.name || 'Unnamed' } : { id: null, name: String(id) };
}

function scalarText(campaign, key, v) {
  if (typeof v === 'boolean') return v ? 'yes' : 'no';
  if (/Id$/.test(key) && typeof v === 'string' && v) return refOf(campaign, v).name;
  if (/Ids$/.test(key) && Array.isArray(v)) return v.map((id) => refOf(campaign, id).name).join(', ');
  if (Array.isArray(v)) return v.map((x) => (typeof x === 'object' && x ? JSON.stringify(x) : String(x))).join(', ');
  if (typeof v === 'object' && v) return JSON.stringify(v);
  return String(v);
}

// One line per field of a record, entity ids shown as names.
function objectLines(campaign, obj) {
  return Object.entries(obj || {})
    .filter(([k, v]) => k !== 'id' && !isBlank(v))
    .map(([k, v]) => `${humanizeKey(k)}: ${scalarText(campaign, k, v)}`);
}

// One line for an item in a list of records: its text/summary/name first,
// then its other fields.
// Keys a list row keeps for the app's own use, not for reading.
const ITEM_BOOKKEEPING = new Set(['id', 'sourceRef', 'source', 'tableId', 'bookId', 'entityId', 'awardedAt']);

function itemLine(campaign, item) {
  if (item === null || typeof item !== 'object') return String(item);
  // A labelled row (a background detail) reads "Capabilities: Agility increase".
  if (typeof item.label === 'string' && typeof item.text === 'string') return `${item.label}: ${item.text}`;
  const lead = ['text', 'summary', 'name', 'catalogId'].find((k) => typeof item[k] === 'string' && item[k].trim());
  const rest = objectLines(campaign, Object.fromEntries(Object.entries(item).filter(([k]) => k !== lead && !ITEM_BOOKKEEPING.has(k))));
  return [lead ? item[lead] : '', ...rest].filter(Boolean).join(' · ');
}

function guessKind(key, v) {
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return 'number';
  if (Array.isArray(v)) {
    if (/Ids$/.test(key)) return 'refs';
    return v.every((x) => typeof x !== 'object' || x === null) ? 'list' : 'items';
  }
  if (v && typeof v === 'object') return 'object';
  if (/Id$/.test(key)) return 'ref';
  return String(v || '').length > 120 || String(v || '').includes('\n') ? 'long' : 'text';
}

function fieldOf(campaign, e, key, label, kind) {
  const raw = e[key];
  const f = { key, label, kind, empty: isBlank(raw), value: null };
  if (f.empty) return f;
  switch (kind) {
    case 'bool': f.value = raw ? 'Yes' : 'No'; break;
    case 'number': f.value = String(raw); break;
    case 'list': f.value = (Array.isArray(raw) ? raw : [raw]).map((x) => String(x)); break;
    case 'ref': f.value = refOf(campaign, raw); break;
    case 'refs': f.value = (Array.isArray(raw) ? raw : [raw]).map((id) => refOf(campaign, id)); break;
    case 'items': f.value = (Array.isArray(raw) ? raw : [raw]).map((x) => itemLine(campaign, x)); break;
    case 'object': f.value = objectLines(campaign, raw); f.empty = !f.value.length; break;
    default: f.value = String(raw);
  }
  return f;
}

const STATBLOCK_META = new Set(['fields', 'kind', 'ruleset', 'name', 'templateId', 'id', 'archived']);

function statblockTitle(g) {
  const bits = [g.name, g.ruleset, g.kind].filter((x) => typeof x === 'string' && x.trim()).map(humanizeKey);
  return `Statblock${bits.length ? ` · ${bits.join(' ')}` : ''}`;
}

// Does a catalog section or field apply to this entity in this genre? The
// same rules the entity record's cards use (data/wikiRecordFields.js).
function ruleApplies(rule, genre, tags, kind = '') {
  if (!rule) return true;
  if (rule.kinds && !rule.kinds.includes(kind)) return false;
  if (rule.genres && !rule.genres.includes(genre)) return false;
  if (rule.notGenres && rule.notGenres.includes(genre)) return false;
  if (rule.tags && !rule.tags.some((t) => tags.has(t))) return false;
  if (rule.notTags && rule.notTags.some((t) => tags.has(t))) return false;
  return true;
}

/** The fields a wiki page shows for an entity, in the page's sections:
 *  Basics, the type's own sections (data/wikiRecordFields.js), and each
 *  active statblock. Only fields that are set, and only those the entity
 *  record shows for this genre and these tags; a section left with nothing
 *  is dropped (direct request, 2026-12-08). Each section is `{id, title,
 *  fields: [{key, label, kind, empty, value}]}`; values are display-ready
 *  (entity ids resolved to `{id, name}`). Null for an unknown id. */
export function recordSections(campaign, id, { glossary = [] } = {}) {
  const e = getEntity(campaign, id);
  if (!e) return null;
  const genre = (campaign.settings && campaign.settings.genrePack) || 'sci-fi-generic';
  const tags = new Set((Array.isArray(e.tags) ? e.tags : []).map((t) => lower(String(t).trim())));
  const out = [];
  const add = (sid, title, fields) => {
    const set = fields.filter((f) => !f.empty);
    if (set.length) out.push({ id: sid, title, fields: set });
  };

  // Basics opens with every modifier and bonus the character's picks grant
  // (Character Type, Origin, Background, Skills, gear), above the tags.
  const bonuses = e.type === 'npc' || e.type === 'lifeform' ? characterBonusLines(e, glossary) : [];
  add(WIKI_COMMON_SECTION.id, WIKI_COMMON_SECTION.title, [
    { key: 'bonuses', label: 'Modifiers & bonuses', kind: 'items', empty: !bonuses.length, value: bonuses },
    ...WIKI_COMMON_SECTION.fields.map(([k, l, kind]) => fieldOf(campaign, e, k, l, kind)),
  ]);

  // A Location's theme shows by name, and it may come from its map or the
  // place it sits in (domain/placeDetails.js placeTheme).
  const placeKind = e.type === 'location' ? (e.placeKind || '') : '';
  const view = e.type === 'location' ? { ...e, siteTheme: themeLabel(placeTheme(campaign, id).key) } : e;
  for (const s of WIKI_RECORD_SECTIONS[e.type] || []) {
    if (!ruleApplies(s, genre, tags, basePlaceKind(placeKind))) continue;
    add(s.id, s.title, s.fields.filter((f) => ruleApplies(f[3], genre, tags, basePlaceKind(placeKind))).map(([k, l, kind]) => fieldOf(campaign, view, k, l, kind)));
  }

  // Statblocks the record shows as live sheets; an inactive (archived) one
  // is only a "kept" note there, so the page leaves it out.
  (Array.isArray(e.statblocks) ? e.statblocks : []).forEach((g, i) => {
    if (!g || g.archived) return;
    const fields = (Array.isArray(g.fields) ? g.fields : []).map((sf) => {
      const blank = isBlank(sf.value);
      const value = blank ? null : sf.track && sf.max !== undefined && sf.max !== null ? `${sf.value} / ${sf.max}` : String(sf.value);
      return { key: String(sf.key || ''), label: String(sf.key || 'Field'), kind: 'text', empty: blank, value };
    });
    // Whatever else the sheet carries (weapons, items, attacks, gear, skills).
    for (const k of Object.keys(g).filter((x) => !STATBLOCK_META.has(x)).sort()) {
      fields.push(fieldOf(campaign, g, k, humanizeKey(k), guessKind(k, g[k])));
    }
    add(`statblock-${i}`, statblockTitle(g), fields);
  });
  // An NPC's or creature's sheet leads the page: the first statblock card
  // sits left of Basics in the two-column layout.
  if (e.type === 'npc' || e.type === 'lifeform') {
    const sb = out.findIndex((x) => x.id.startsWith('statblock-'));
    if (sb > 0) out.unshift(out.splice(sb, 1)[0]);
  }
  return out;
}

/** The Wiki panel's list: every page matching `search` (name, alias or tag)
 *  and `type`, sorted by name, each with how many places link to it. */
export function wikiIndex(campaign, { search = '', type = '' } = {}) {
  const q = lower(search);
  const index = mentionIndex(campaign);
  return listEntities(campaign)
    .filter((e) => !type || e.type === type)
    .filter((e) => !q || [e.name, ...(e.aliases || []), ...(e.tags || [])].some((s) => lower(s).includes(q)))
    .map((e) => ({
      id: e.id,
      name: e.name || 'Unnamed',
      type: e.type,
      placeKind: e.type === 'location' ? (e.placeKind || null) : null,
      tags: Array.isArray(e.tags) ? [...e.tags] : [],
      visibility: entityVisibility(e),
      linkCount: (index.get(e.id) || []).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The wiki front page's topics (direct request, 2026-12-07): one section
 *  per entity type, and inside it one group per tag, each listing the pages
 *  that carry it (a page with two tags is in both). Pages with no tag go in
 *  "No tag", last. Locations are grouped by Zone, System, Planet and "linked
 *  to the planet" instead (entities.js groupLocationList). `rows` come from
 *  wikiIndex. Returns `[{ type, label, count, topics: [{ id, label, items }] }]`,
 *  sections sorted by label. */
export function wikiTopicGroups(campaign, rows) {
  const genre = campaign.settings && campaign.settings.genrePack;
  const byType = new Map();
  for (const r of rows || []) {
    if (!byType.has(r.type)) byType.set(r.type, []);
    byType.get(r.type).push(r);
  }
  const sections = [];
  for (const [type, list] of byType) {
    let topics;
    if (type === 'location') {
      const rowById = new Map(list.map((r) => [r.id, r]));
      const locs = list.map((r) => getEntity(campaign, r.id)).filter(Boolean);
      topics = groupLocationList(campaign, locs).map((g) => ({ id: `place:${g.id}`, label: g.label, items: g.items.map((e) => rowById.get(e.id)) }));
    } else {
      const tagged = new Map();
      const untagged = [];
      for (const r of list) {
        const tags = [...new Set((r.tags || []).map((t) => String(t).trim()).filter(Boolean))];
        if (!tags.length) { untagged.push(r); continue; }
        for (const t of tags) {
          const key = t.toLowerCase();
          if (!tagged.has(key)) tagged.set(key, { id: `tag:${key}`, label: `#${t}`, items: [] });
          tagged.get(key).items.push(r);
        }
      }
      topics = [...tagged.values()].sort((a, b) => a.label.localeCompare(b.label));
      if (untagged.length) topics.push({ id: 'tag:', label: 'No tag', items: untagged });
    }
    sections.push({ type, label: entityTypeLabel(type, genre), count: list.length, topics });
  }
  return sections.sort((a, b) => a.label.localeCompare(b.label));
}

// --- Public pages: Active Campaigns (design/adr/public-wiki.md) ------------------

/** Page text as plain words for a reader outside the campaign: markup goes,
 *  and every link (wiki, mention or @name) becomes its shown text. */
export function plainPageText(text) {
  return String(text || '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/!\[([^\]\n]*)\]\(gallery:[\w-]+\)/g, (whole, alt) => alt)
    .replace(/(^|[^@])\[([^\]\n]+)\]\((?:https?:|color:)[^)\s]*\)/g, (whole, pre, label) => `${pre}${label}`)
    .replace(/\[\[([^\[\]\n]+?)\]\]/g, (whole, inner) => shownText(inner, true))
    .replace(/@\[([^\]]+)\]/g, (whole, inner) => shownText(inner, false))
    .replace(/(^|[^\w@[\]])@([A-Za-z0-9_''-]+)/g, (whole, pre, name) => `${pre}${name}`)
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export { PUBLIC_WIKI_LIMITS };

/** The campaign's Public pages as everyone signed in may read them: each
 *  page's playerSafe copy for the 'public' audience (so it names and links
 *  only other Public pages), as plain text. { title, genre, pages: [{ id,
 *  name, typeLabel, overview, facts: [{label, value}], related: [{id, name}]
 *  }] }, pages by name. No images, documents or GM text. */
export function publicWiki(campaign) {
  const L = PUBLIC_WIKI_LIMITS;
  const items = ((campaign && campaign.entities && campaign.entities.items) || []).filter((e) => entityVisibility(e) === 'public');
  const pages = items.map((e) => playerSafe(campaign, e.id, { audience: 'public' })).filter(Boolean).map((p) => {
    const seen = new Set([p.id]);
    const related = [...p.breadcrumb, ...p.children, ...p.here, ...p.relations.flatMap((g) => g.items)]
      .filter((x) => x && x.id && !seen.has(x.id) && seen.add(x.id))
      .slice(0, L.related).map((x) => ({ id: x.id, name: String(x.name || 'Unnamed').slice(0, 200) }));
    return {
      id: p.id,
      name: String(p.name || 'Unnamed').slice(0, 200),
      typeLabel: String(p.typeLabel || '').slice(0, 60),
      overview: [p.overview, p.summary, p.detail].map(plainPageText).filter(Boolean).join('\n\n').slice(0, L.textChars),
      facts: p.infobox.slice(0, L.facts).map((f) => ({ label: String(f.label || '').slice(0, 60), value: String(f.value || '').slice(0, 200) })),
      related,
    };
  }).sort((a, b) => a.name.localeCompare(b.name)).slice(0, L.pages);
  const meta = (campaign && campaign.meta) || {};
  return { title: String(meta.title || 'Campaign').slice(0, 120), genre: String((campaign && campaign.settings && campaign.settings.genrePack) || ''), pages };
}
