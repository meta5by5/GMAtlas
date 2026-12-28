// search.js — Universal Search (Phase 8, pack 23): one query across every
// source a GM currently has to search one drawer at a time — entities,
// journal, oracle tables (names and individual entries), documents (both
// the uploaded/text library and the auto-scanned Reference Library), Party
// trackers, and Colony fields/crew. Pure and DOM-free like every other
// domain module: it returns declarative `target` descriptors (which drawer,
// which entity/filter/tab) rather than functions, so ui/shell.js decides
// how to act on a result without this module knowing anything about the DOM.

import { listEntities } from './entities.js';
import { tablesWithOverrides, flattenKeys } from './oracles.js';
import { listDocuments, listCampaignReferenceDocuments } from './documents.js';
import { listPartyTrackers } from './party.js';
import { COLONY_FIELDS, getColonyFields, listCrewRows } from './colony.js';

function stripHtml(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function snippet(s, n = 90) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function matches(haystack, q) { return String(haystack || '').toLowerCase().includes(q); }

/**
 * One flat, ranked list of cross-campaign matches for a free-text query.
 * Ordered by category (Cast > Journal > Oracle > Documents > Party >
 * Colony — continuity/workflow-adjacent sources first, same spirit as pack
 * 66's own priority order) and by insertion order within a category. Each
 * result carries a `target` — { drawer, entityId?, oracleFilterText?,
 * docTabKey? } — describing where clicking it should navigate; this module
 * never touches the DOM itself.
 */
export function universalSearch(campaign, query, { limit = 40, loadedDocKeys = new Set(), filters = {} } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const filtering = !!(filters.type || filters.tag || filters.visibility);
  // With a filter set, only pages (entities) are listed, and an empty
  // query lists every page that passes the filter.
  if (!q && !filtering) return [];
  const out = searchPages(campaign, q, filters).map((r) => ({
    category: 'Entities', id: r.id, label: r.name,
    sublabel: r.why || r.tags.join(', ') || r.type,
    target: { drawer: 'entity-detail', entityId: r.id },
  }));
  if (filtering || !q) return out.slice(0, limit);

  for (const j of (campaign.journal || [])) {
    const text = stripHtml(j.text);
    if (matches(text, q)) {
      out.push({
        category: 'Journal', id: j.id, label: snippet(text) || '(empty entry)',
        sublabel: j.source || 'Journal',
        target: { drawer: 'journal' },
      });
    }
  }

  const tables = tablesWithOverrides(campaign.oracles && campaign.oracles.overrides, campaign.settings && campaign.settings.genrePack);
  for (const leaf of flattenKeys(tables)) {
    const pathLabel = leaf.path.join(' > ');
    const nameHit = matches(pathLabel, q);
    const entryHit = !nameHit && leaf.values.find((v) => matches(v, q));
    if (nameHit || entryHit) {
      out.push({
        category: 'Oracle', id: leaf.path.join('>'), label: pathLabel,
        sublabel: entryHit ? snippet(entryHit) : `${leaf.values.length} entries`,
        target: { drawer: 'oracle', oracleFilterText: leaf.key },
      });
    }
  }

  for (const d of listDocuments(campaign)) {
    const haystack = [d.title, ...(d.tags || [])].join(' ');
    if (matches(haystack, q)) {
      out.push({
        category: 'Documents', id: d.id, label: d.title || 'Untitled document',
        sublabel: d.kind === 'file' ? 'uploaded file' : 'note',
        target: { drawer: 'documents', docTabKey: d.kind === 'file' ? 'lib:' + d.id : null },
      });
    }
  }
  // Only sourcebooks stored in this browser (see listCampaignReferenceDocuments).
  const refDocs = listCampaignReferenceDocuments(campaign, loadedDocKeys);
  refDocs.forEach((r) => {
    const haystack = [r.title, ...(r.tags || [])].join(' ');
    if (matches(haystack, q)) {
      out.push({
        category: 'Documents', id: r.key, label: r.title, sublabel: 'reference library',
        target: { drawer: 'documents', docTabKey: 'ref:' + r.key },
      });
    }
  });

  for (const t of listPartyTrackers(campaign)) {
    if (matches(t.name, q)) {
      out.push({ category: 'Party', id: t.id, label: t.name, sublabel: `${t.kind} tracker`, target: { drawer: 'party' } });
    }
  }

  const fields = getColonyFields(campaign);
  for (const f of COLONY_FIELDS) {
    const val = fields[f.key];
    if (val != null && val !== '' && matches(String(val), q)) {
      out.push({ category: 'Colony', id: f.key, label: f.label, sublabel: snippet(String(val)), target: { drawer: 'colony' } });
    }
  }
  for (const row of listCrewRows(campaign)) {
    if (matches(row.role, q)) {
      out.push({ category: 'Colony', id: row.id, label: row.role || 'Crew role', sublabel: 'crew', target: { drawer: 'colony' } });
    }
  }

  return out.slice(0, limit);
}

// --- Pages: the quick switcher (design/WIKI-ROADMAP.md W5) -----------------

const lower = (s) => String(s == null ? '' : s).toLowerCase();
const visibilityOf = (e) => (e.visibility === 'players' || e.visibility === 'public' ? e.visibility : 'gm');
// 'players' matches every page players see: Players and Public.
const visibilityMatches = (v, want) => (want === 'players' ? v === 'players' || v === 'public' : v === want);

/** Every page (entity) matching `q`, best match first: the name exactly,
 *  then names that start with it, then names that contain it, then other
 *  names (aliases), then tags, then the page's text. `filters` narrows by
 *  `type`, `tag` (any case, with or without #) and `visibility` ('gm',
 *  'players', which counts Public pages too, or 'public'). `playerSafe` skips other names and GM notes. Each row says
 *  `why` it matched when it wasn't the name. */
export function searchPages(campaign, q, filters = {}) {
  const query = lower(q).trim();
  const tag = lower(filters.tag).replace(/^#/, '').trim();
  const rows = [];
  for (const e of listEntities(campaign)) {
    if (filters.type && e.type !== filters.type) continue;
    if (filters.visibility && !visibilityMatches(visibilityOf(e), filters.visibility)) continue;
    const tags = (e.tags || []).map((t) => String(t));
    if (tag && !tags.some((t) => lower(t).replace(/^#/, '') === tag)) continue;
    const name = lower(e.name);
    let rank = 0; let why = '';
    if (!query) rank = 3;
    else if (name === query) rank = 0;
    else if (name.startsWith(query)) rank = 1;
    else if (name.includes(query)) rank = 2;
    else {
      // Players never see a page's other names or its GM notes.
      const alias = filters.playerSafe ? null : (e.aliases || []).find((a) => lower(a).includes(query));
      const tagHit = tags.find((t) => lower(t).includes(query));
      const body = stripHtml((filters.playerSafe ? [e.overview, e.summary, e.detail] : [e.overview, e.summary, e.detail, e.revealed]).filter(Boolean).join(' '));
      if (alias) { rank = 3; why = `also known as ${alias}`; }
      else if (tagHit) { rank = 4; why = `#${tagHit.replace(/^#/, '')}`; }
      else if (lower(body).includes(query)) { rank = 5; why = snippetAround(body, query); }
      else continue;
    }
    rows.push({ id: e.id, name: e.name || 'Unnamed', type: e.type, tags, visibility: visibilityOf(e), rank, why });
  }
  return rows.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
}

// A few words either side of where the text matched.
function snippetAround(text, q, n = 70) {
  const i = lower(text).indexOf(q);
  if (i < 0) return snippet(text, n);
  const start = Math.max(0, i - 25);
  return `${start ? '…' : ''}${snippet(text.slice(start), n)}`;
}

/** Every tag used on a page, once each (first spelling kept), sorted. */
export function pageTags(campaign) {
  const seen = new Map();
  for (const e of listEntities(campaign)) {
    for (const t of e.tags || []) {
      const clean = String(t).replace(/^#/, '').trim();
      if (clean && !seen.has(lower(clean))) seen.set(lower(clean), clean);
    }
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

/** The recently viewed list with `id` moved to the front, at most `max`
 *  long. Pure; the list itself lives in the page, not the campaign. */
export function pushRecent(list, id, max = 8) {
  if (!id) return list || [];
  return [id, ...(list || []).filter((x) => x !== id)].slice(0, max);
}
