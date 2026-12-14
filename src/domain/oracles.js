// oracles.js — the roll engine, as pure functions. Lifted and cleaned from
// v0.53's app.js. No DOM, no globals. Deterministic when given a seeded RNG,
// which is what makes it testable.

import { SCENE_TABLES } from '../data/tables.js';
import { ORACLE_GROUPS, GROUP_ALIASES } from '../data/oracleGroups.js';
import { findGenrePack } from '../data/genrePacks.js';
import { ORACLE_TAG_SEEDS, ORACLE_TAG_SEEDS_FANTASY } from '../data/oracleTagSeeds.js';
import { ENTITY_FIELD_ORACLE_LINKS } from '../data/entityFieldOracleLinks.js';

export { SCENE_TABLES };

/** Mulberry32 — a tiny deterministic PRNG for reproducible rolls/tests. */
export function makeRng(seed = Date.now()) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

/** Same pick, but also returns which index was chosen — rollTable/rollGroup
 *  use this instead of plain pick() so a 3D dice animation (diceBox3d.js)
 *  has a real array index to show for a table whose length matches a die
 *  it actually models (100/66/20/12/10/8/6/4); `forcedIndex` lets that same
 *  animation's own real result (0-based) stand in for the rng() pick,
 *  mirroring dice.js's own `dice` override — omitted, behaves like pick(). */
function pickIndexed(arr, rng, forcedIndex) {
  const index = forcedIndex != null ? forcedIndex : Math.floor(rng() * arr.length);
  return { result: arr[index], index, size: arr.length };
}

/** Resolve a table by path, e.g. getTable(tables, "Core Oracles", "Action"). */
export function getTable(tables, ...path) {
  return path.reduce((acc, key) => (acc && acc[key] != null ? acc[key] : undefined), tables);
}

/** Flatten a nested table object into leaf arrays with their paths. */
export function flattenKeys(obj, path = []) {
  let rows = [];
  for (const [key, value] of Object.entries(obj)) {
    if (Array.isArray(value)) rows.push({ path: [...path, key], key, values: value });
    else if (value && typeof value === 'object') rows = rows.concat(flattenKeys(value, [...path, key]));
  }
  return rows;
}

/** Roll a single table (array leaf) at a path. Returns a structured result.
 *  `index` optionally forces which entry is picked (0-based) — see
 *  pickIndexed's own comment; omitted, rolls against `rng` as always. */
export function rollTable(tables, path, rng = Math.random, { index } = {}) {
  const values = getTable(tables, ...path);
  if (!Array.isArray(values)) return { path, result: null, error: 'not a table' };
  return { path, ...pickIndexed(values, rng, index) };
}

/** Roll every leaf table within a group, returning one line per leaf.
 *  `indexes` optionally forces each leaf's own pick, keyed by the same
 *  label rollGroup computes for that leaf — omitted (or missing a given
 *  leaf's key), that leaf rolls against `rng` as always. */
export function rollGroup(tables, path, rng = Math.random, { indexes } = {}) {
  const group = getTable(tables, ...path);
  if (!group || typeof group !== 'object') return { path, lines: [] };
  const leaves = flattenKeys(group, path);
  const prefix = commonPathPrefix(leaves.map((l) => l.path));
  const base = prefix.length ? prefix : path;
  const lines = leaves.map((l) => {
    const label = l.path.slice(base.length).join(' > ') || l.key;
    const forced = indexes && Object.prototype.hasOwnProperty.call(indexes, label) ? indexes[label] : null;
    return { label, ...pickIndexed(l.values, rng, forced) };
  });
  return { path: base, lines };
}

export function commonPathPrefix(paths) {
  if (!paths.length) return [];
  const prefix = [];
  for (let i = 0; i < paths[0].length; i++) {
    const v = paths[0][i];
    if (paths.every((p) => p[i] === v)) prefix.push(v);
    else break;
  }
  return prefix;
}

/** A friendly one-line string for a table roll (for journal/oracle output). */
export function formatRoll(roll) {
  if (roll.lines) return `${roll.path.join(' > ')}\n${roll.lines.map((l) => `${l.label}: ${l.result}`).join('\n')}`;
  return `${roll.path.join(' > ')}\n${roll.result}`;
}

/** The list each part of a roll was picked from, with the index picked —
 *  what the Oracle panel's table list draws. `path` is what was rolled: a
 *  table, or a group for a group roll (one list per line, labelled the way
 *  rollGroup labels its lines). A line whose table is gone is left out. */
export function rollChoices(tables, path, roll) {
  if (!roll) return [];
  if (!roll.lines) {
    const values = getTable(tables, ...path);
    return Array.isArray(values) ? [{ label: '', values, index: roll.index }] : [];
  }
  const group = getTable(tables, ...path);
  if (!group || typeof group !== 'object') return [];
  const leaves = flattenKeys(group, path);
  const prefix = commonPathPrefix(leaves.map((l) => l.path));
  const base = prefix.length ? prefix : path;
  return leaves.map((l) => {
    const label = l.path.slice(base.length).join(' > ') || l.key;
    const line = roll.lines.find((x) => x.label === label);
    return line ? { label, values: l.values, index: line.index } : null;
  }).filter(Boolean);
}

/** The same roll with one pick changed to entry `index` of its list —
 *  `label` names the group line (ignored for a single table). An index
 *  outside the list gives the roll back unchanged. */
export function repickRoll(tables, path, roll, index, label = '') {
  if (!roll) return roll;
  const want = roll.lines ? label : '';
  const list = rollChoices(tables, path, roll).find((c) => c.label === want);
  if (!list || !Number.isInteger(index) || index < 0 || index >= list.values.length) return roll;
  const picked = { result: list.values[index], index, size: list.values.length };
  if (!roll.lines) return { ...roll, ...picked };
  return { ...roll, lines: roll.lines.map((l) => (l.label === want ? { ...l, ...picked } : l)) };
}

/** `text` with its last copy of `oldPart` swapped for `newPart` — a revised
 *  oracle pick put back where the roll was written. Unchanged when `oldPart`
 *  isn't there (the GM has since edited it away). */
export function replaceLastText(text, oldPart, newPart) {
  const s = String(text == null ? '' : text);
  if (!oldPart) return s;
  const at = s.lastIndexOf(oldPart);
  return at < 0 ? s : s.slice(0, at) + newPart + s.slice(at + oldPart.length);
}

/**
 * Merge user overrides onto the active genre pack's base tables (Phase 9:
 * `genrePackId` selects which SCENE_TABLES-shaped set — see
 * data/genrePacks.js — defaults to 'hostile' so every pre-Phase-9 call
 * site/campaign keeps working unchanged).
 */
export function tablesWithOverrides(overrides = {}, genrePackId) {
  const base = findGenrePack(genrePackId).tables;
  if (!overrides || !Object.keys(overrides).length) return base;
  const clone = structuredCloneSafe(base);
  for (const [key, values] of Object.entries(overrides)) {
    if (!Array.isArray(values)) continue;
    const path = key.split('>');
    let node = clone;
    for (let i = 0; i < path.length - 1; i++) {
      if (!node[path[i]] || typeof node[path[i]] !== 'object') node[path[i]] = {};
      node = node[path[i]];
    }
    node[path[path.length - 1]] = values;
  }
  return clone;
}

function structuredCloneSafe(o) {
  try { return structuredClone(o); } catch { return JSON.parse(JSON.stringify(o)); }
}

// --- Oracle table editor (Phase 8) -----------------------------------------
// Builds on the override mechanism above rather than adding a second one:
// editing a table just writes a full replacement array to
// campaign.oracles.overrides[path.join('>')], the same shape
// tablesWithOverrides() already reads (and rollOracle() in session.js
// already rolls against). "Reset" is just deleting that key, reverting to
// the shipped SCENE_TABLES entries — nothing is migrated or duplicated.
function ensureOracles(campaign) {
  if (!campaign.oracles || typeof campaign.oracles !== 'object') campaign.oracles = { overrides: {}, usage: {} };
  if (!campaign.oracles.overrides || typeof campaign.oracles.overrides !== 'object') campaign.oracles.overrides = {};
  if (!campaign.oracles.tags || typeof campaign.oracles.tags !== 'object') campaign.oracles.tags = {};
  return campaign.oracles;
}

// --- Oracle tags (docs/adr/0016-oracle-tags-and-field-links.md) -----------
// Same "seed until overridden" shape as overrides above: an untouched
// table reads its tags from data/oracleTagSeeds.js; the moment a GM adds or
// removes one, campaign.oracles.tags[path] becomes the full replacement
// list going forward — not a diff/patch on top of the seed.

/** A table's current tags — the campaign override if one exists, else the
 *  shipped seed (data/oracleTagSeeds.js), else empty. Path is an array,
 *  e.g. ['Crew & NPCs', 'NPC Secret']. */
export function getOracleTags(campaign, path) {
  const key = path.join('>');
  const stored = (campaign.oracles && campaign.oracles.tags) || {};
  if (Object.prototype.hasOwnProperty.call(stored, key)) return stored[key].slice();
  return (ORACLE_TAG_SEEDS[key] || ORACLE_TAG_SEEDS_FANTASY[key] || []).slice();
}

/** True if any entity-field link (data/entityFieldOracleLinks.js) depends
 *  on this tag — such a tag can't be removed from a table via the Oracle
 *  drawer's tag editor, so a GM can't silently break a field's 🔮 link. */
export function isOracleTagLocked(tag) {
  return Object.values(ENTITY_FIELD_ORACLE_LINKS).some((tags) => tags.includes(tag));
}

export function addOracleTag(campaign, path, tag) {
  const next = structuredCloneSafe(campaign);
  const oracles = ensureOracles(next);
  const clean = String(tag || '').trim();
  if (!clean) return next;
  const current = getOracleTags(next, path);
  if (!current.some((t) => t.toLowerCase() === clean.toLowerCase())) current.push(clean);
  oracles.tags[path.join('>')] = current;
  return next;
}

/** No-ops (returns the campaign unchanged) if `tag` is locked — see
 *  isOracleTagLocked. */
export function removeOracleTag(campaign, path, tag) {
  if (isOracleTagLocked(tag)) return structuredCloneSafe(campaign);
  const next = structuredCloneSafe(campaign);
  const oracles = ensureOracles(next);
  const current = getOracleTags(next, path).filter((t) => t.toLowerCase() !== String(tag || '').toLowerCase());
  oracles.tags[path.join('>')] = current;
  return next;
}

/** Every distinct tag currently in use anywhere (seed ∪ campaign
 *  overrides), across every leaf table in `tables` — the datalist a GM
 *  picks from when adding a tag to another table. */
export function listOracleTagVocabulary(campaign, tables) {
  const seen = new Set();
  for (const leaf of flattenKeys(tables)) {
    for (const t of getOracleTags(campaign, leaf.path)) seen.add(t);
  }
  return [...seen].sort((a, b) => a.localeCompare(b));
}

/** Every leaf table path (in `tables`) carrying any of `wantedTags` — what
 *  a field's 🔮 link resolves to before filtering the Oracle tree. */
export function oraclePathsWithAnyTag(campaign, tables, wantedTags) {
  const wanted = new Set((wantedTags || []).map((t) => t.toLowerCase()));
  if (!wanted.size) return [];
  return flattenKeys(tables)
    .filter((leaf) => getOracleTags(campaign, leaf.path).some((t) => wanted.has(t.toLowerCase())))
    .map((leaf) => leaf.path);
}

/** The entries a table path currently rolls against — the override array if
 *  one exists, else the shipped default. Path is an array, e.g. ['Missions',
 *  'Patron'].
 *
 *  `genrePackId`, optional: the active Rules Profile's OWN genrePack
 *  (store.getActiveProfile()/store.get().settings.genrePack — the
 *  profile-overlaid value), passed through by every roll* function in
 *  session.js. Real bug, found while building the fantasy Location
 *  fields: `campaign.settings.genrePack` ITSELF is only reliable at
 *  RENDER time (store.get() overlays the active profile's ruleset.*
 *  fields onto it) — inside a store.update() mutator, `campaign` is the
 *  RAW, un-overlaid document, whose own `settings.genrePack` is "mostly
 *  inert legacy" (core/schema.js's own doc comment) that setCampaignProfile
 *  never touches when a campaign is assigned a different profile. Every
 *  oracle-table roll triggered via store.update() — which is ALL of them —
 *  was therefore silently resolving against whichever genre pack the
 *  campaign document happened to default to (sci-fi-generic, for any
 *  campaign created after Rules Profiles existed), regardless of which
 *  profile/genre was actually active, confirmed directly: rolling a
 *  fantasy-genre field under the Five Leagues profile returned
 *  "refugee habitat" (SCENE_TABLES' own Settlements>Settlement Type
 *  entry) instead of "refugee camp" (FANTASY_FULL_TABLES' own). Omitting
 *  this parameter preserves the exact old (buggy outside a real profile
 *  context, but still the simplest correct choice for a pure unit test
 *  that sets genrePack directly on its own fixture campaign) fallback. */
export function currentTableEntries(campaign, path, genrePackId) {
  const tables = tablesWithOverrides(campaign.oracles && campaign.oracles.overrides, genrePackId || (campaign.settings && campaign.settings.genrePack));
  const values = getTable(tables, ...path);
  return Array.isArray(values) ? values.slice() : [];
}

/** Whether a table path has a saved override (vs. still reading the shipped
 *  default) — powers the editor's "↺ Reset" button, which only makes sense
 *  to show once something has actually been changed. */
export function hasOracleOverride(campaign, path) {
  const overrides = (campaign.oracles && campaign.oracles.overrides) || {};
  return Object.prototype.hasOwnProperty.call(overrides, path.join('>'));
}

export function addOracleEntry(campaign, path, value) {
  const next = structuredCloneSafe(campaign);
  const oracles = ensureOracles(next);
  const v = String(value || '').trim();
  if (!v) return next;
  const entries = currentTableEntries(next, path);
  entries.push(v);
  oracles.overrides[path.join('>')] = entries;
  return next;
}

export function updateOracleEntry(campaign, path, index, value) {
  const next = structuredCloneSafe(campaign);
  const oracles = ensureOracles(next);
  const entries = currentTableEntries(next, path);
  if (index < 0 || index >= entries.length) return next;
  entries[index] = String(value || '');
  oracles.overrides[path.join('>')] = entries;
  return next;
}

export function removeOracleEntry(campaign, path, index) {
  const next = structuredCloneSafe(campaign);
  const oracles = ensureOracles(next);
  const entries = currentTableEntries(next, path);
  if (index < 0 || index >= entries.length) return next;
  entries.splice(index, 1);
  oracles.overrides[path.join('>')] = entries;
  return next;
}

/** Discard a table's override, reverting it to the shipped default entries. */
export function resetOracleTable(campaign, path) {
  const next = structuredCloneSafe(campaign);
  const oracles = ensureOracles(next);
  delete oracles.overrides[path.join('>')];
  return next;
}

// --- grouped/collapsible oracle tree (Oracle drawer) -----------------------
// A node is either a leaf table ({kind:'table', path, values}) or a group
// ({kind:'group'|'category', label, children}). `path` on a table node is
// the breadcrumb used by rollTable/rollGroup (see session.js rollOracle).
function buildOracleNode(node, path) {
  return Object.entries(node).map(([key, value]) => {
    const nodePath = [...path, key];
    return Array.isArray(value)
      ? { kind: 'table', label: key, path: nodePath, values: value }
      : { kind: 'group', label: key, path: nodePath, children: buildOracleNode(value, nodePath) };
  });
}

/** The full tree, top-level keys folded into ORACLE_GROUPS categories (any
 *  key not listed in a category lands under an automatic "Other" bucket).
 *  A `children` entry is normally a plain string (used as both the real
 *  data key AND the displayed label) but may instead be a `{key, label}`
 *  object when a genre pack (data/oracleGroups.js's ORACLE_GROUPS_FANTASY)
 *  wants to rename what's SHOWN without touching the real key anything
 *  else (roll dispatch, search, code that looks a table up by its stable
 *  name) still keys off. */
export function buildGroupedOracleTree(tables, groups = ORACLE_GROUPS) {
  const used = new Set();
  const categories = groups.map((g) => {
    const children = g.children
      .map((c) => (typeof c === 'string' ? { key: c, label: c } : c))
      .filter((c) => tables[c.key] && typeof tables[c.key] === 'object')
      .map((c) => {
        used.add(c.key);
        return { kind: 'group', label: c.label, path: [c.key], children: buildOracleNode(tables[c.key], [c.key]) };
      });
    return { kind: 'category', label: g.label, children };
  }).filter((g) => g.children.length);

  const leftover = Object.keys(tables).filter((k) => !used.has(k) && typeof tables[k] === 'object');
  if (leftover.length) {
    categories.push({
      kind: 'category', label: '📦 Other',
      children: leftover.map((k) => ({ kind: 'group', label: k, path: [k], children: buildOracleNode(tables[k], [k]) })),
    });
  }
  return categories;
}

// Settings -> Factions tab's "Allow Faction-related Oracles" checkbox
// (doc.settings.factionOraclesEnabled). These are the real top-level table
// keys (not display labels) for the Factions-adjacent slots across both
// ORACLE_GROUPS and ORACLE_GROUPS_FANTASY (data/oracleGroups.js) — 'Noble
// Houses & Guilds' and 'Faction Turns' are the fantasy packs' own names for
// the sci-fi pack's 'Corporate Powers' and 'Stars Without Number' slots.
const FACTION_ORACLE_TABLE_KEYS = ['Factions', 'Corporate Powers', 'Noble Houses & Guilds', 'Faction Turns', 'Faction Encounter'];

/** Strips the Faction-related table keys out of a genre pack's `tables`
 *  object before it reaches buildGroupedOracleTree, so they vanish from the
 *  Oracle drawer's browse tree entirely rather than resurfacing under its
 *  own "leftover -> Other" fallback. Faction Events/Faction Conflict roll
 *  from their own tablesWithOverrides() calls directly, never through this
 *  pruned copy — this only ever affects the browse tree, never the actual
 *  domain rolls. Pure/non-mutating (returns a new shallow copy). */
export function excludeFactionOracleTables(tables) {
  const next = { ...tables };
  for (const key of FACTION_ORACLE_TABLE_KEYS) delete next[key];
  return next;
}

/** Filter the tree by a case-insensitive substring match against group/table
 *  names or (for leaf tables) individual entries. A group whose own name
 *  matches keeps its whole subtree; otherwise only matching descendants
 *  survive — the caller (UI) force-opens whatever this returns. */
export function filterOracleTree(nodes, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return nodes;
  const walk = (node) => {
    if (node.label.toLowerCase().includes(q)) return node;
    const aliases = GROUP_ALIASES[node.label];
    if (aliases && aliases.some((a) => a.toLowerCase().includes(q))) return node;
    if (node.kind === 'table') {
      return node.values.some((v) => String(v).toLowerCase().includes(q)) ? node : null;
    }
    const children = node.children.map(walk).filter(Boolean);
    return children.length ? { ...node, children } : null;
  };
  return nodes.map(walk).filter(Boolean);
}

/** Same recursive prune shape as filterOracleTree above, but by tag
 *  membership instead of text — a leaf table survives if any of its own
 *  tags (getOracleTags) intersects `wantedTags`; a group survives if any
 *  descendant does. Powers a field's 🔮 "jump to relevant Oracle(s)" link
 *  (docs/adr/0016-oracle-tags-and-field-links.md). */
export function filterOracleTreeByTags(nodes, campaign, wantedTags) {
  const wanted = new Set((wantedTags || []).map((t) => t.toLowerCase()));
  if (!wanted.size) return nodes;
  const walk = (node) => {
    if (node.kind === 'table') {
      const tags = getOracleTags(campaign, node.path).map((t) => t.toLowerCase());
      return tags.some((t) => wanted.has(t)) ? node : null;
    }
    const children = node.children.map(walk).filter(Boolean);
    return children.length ? { ...node, children } : null;
  };
  return nodes.map(walk).filter(Boolean);
}
