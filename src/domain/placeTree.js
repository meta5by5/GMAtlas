// placeTree.js — how Locations nest (direct request, 2026-12-24): a realm
// contains regions, a region contains sites, and a site is a building
// (floors, then rooms) or a dungeon (levels, then rooms). A Location's
// parent is its `located_at` link to another Location (entities.js
// getContainingLocation), the same link the rest of the app already reads.
// Pure and DOM-free.

import { getEntity, addRelationship, removeRelationship, listEntities, createEntity } from './entities.js';
import { basePlaceKind } from '../data/hexcrawlIcons.js';

/** The tags that make a Location a realm without a place kind. */
const REALM_TAGS = ['world', 'realm', 'plane'];

/** Which kinds of place each kind sits inside. A kind not listed (other, or
 *  none) can sit inside any Location. A map type (Town, Ruins...) nests as a
 *  site (basePlaceKind). */
export const PARENT_KINDS = {
  realm: [],
  region: ['realm'],
  hex: ['region'],
  site: ['region', 'hex'],
  building: ['site'],
  dungeon: ['site', 'hex'],
  floor: ['building'],
  level: ['dungeon'],
  room: ['floor', 'level'],
};

/** Widest first: the order a tree's siblings are listed in. */
const RANK = { realm: 0, region: 1, hex: 2, site: 3, building: 4, dungeon: 4, floor: 5, level: 5, room: 6, other: 7 };

const isLocation = (e) => !!e && e.type === 'location';
const tagsOf = (e) => ((e && e.tags) || []).map((t) => String(t).trim().toLowerCase());

/** A Location's kind: its place kind, else 'realm' for a world/realm/plane
 *  tag, else ''. */
export function placeKindOf(e) {
  if (!isLocation(e)) return '';
  if (e.placeKind) return e.placeKind;
  return tagsOf(e).some((t) => REALM_TAGS.includes(t)) ? 'realm' : '';
}

/** Whether a Location is a realm (its kind, or a world/realm/plane tag). */
export function isRealm(e) {
  return isLocation(e) && (e.placeKind === 'realm' || tagsOf(e).some((t) => REALM_TAGS.includes(t)));
}

/** The Location `id` sits inside, or null. */
export function placeParent(campaign, id) {
  const e = getEntity(campaign, id);
  if (!isLocation(e)) return null;
  for (const r of e.relationships || []) {
    if (r.type !== 'located_at') continue;
    const p = getEntity(campaign, r.to);
    if (isLocation(p)) return p;
  }
  return null;
}

// Each Location's parent Location, in one pass: placeParent for them all.
function parentIndex(campaign) {
  const byId = new Map(listEntities(campaign).map((e) => [e.id, e]));
  const out = new Map();
  for (const e of byId.values()) {
    if (!isLocation(e)) continue;
    const rel = (e.relationships || []).find((r) => r.type === 'located_at' && isLocation(byId.get(r.to)));
    if (rel) out.set(e.id, byId.get(rel.to));
  }
  return out;
}

/** Every Location under `id`, at any depth. */
function descendantIds(campaign, id) {
  const children = new Map();
  for (const [child, parent] of parentIndex(campaign)) {
    if (!children.has(parent.id)) children.set(parent.id, []);
    children.get(parent.id).push(child);
  }
  const out = new Set();
  const walk = (pid) => {
    for (const c of children.get(pid) || []) {
      if (out.has(c) || c === id) continue;
      out.add(c);
      walk(c);
    }
  };
  walk(id);
  return out;
}

/** The Locations `id` can be placed inside, by its kind (a site lists
 *  regions, a region lists realms, and so on), never itself or one inside
 *  it. Sorted by name. */
export function parentChoices(campaign, id) {
  const e = getEntity(campaign, id);
  if (!isLocation(e)) return [];
  const kind = basePlaceKind(placeKindOf(e));
  const want = PARENT_KINDS[kind];
  const below = descendantIds(campaign, id);
  return listEntities(campaign)
    .filter((x) => isLocation(x) && x.id !== id && !below.has(x.id))
    .filter((x) => !want || want.includes(basePlaceKind(placeKindOf(x))))
    .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
}

/** Puts Location `id` inside `parentId` (a `located_at` link; the parent
 *  gets the matching `contains`), replacing any Location it was inside.
 *  A falsy `parentId` takes it out. Refuses a parent inside it. */
export function setPlaceParent(campaign, id, parentId) {
  const e = getEntity(campaign, id);
  if (!isLocation(e)) return campaign;
  if (parentId) {
    const p = getEntity(campaign, parentId);
    if (!isLocation(p) || p.id === id || descendantIds(campaign, id).has(p.id)) return campaign;
  }
  const now = placeParent(campaign, id);
  if ((now && now.id) === (parentId || undefined) || (!now && !parentId)) return campaign;
  let next = campaign;
  for (const r of e.relationships || []) {
    if (r.type !== 'located_at') continue;
    if (isLocation(getEntity(next, r.to))) next = removeRelationship(next, id, r.to);
  }
  if (parentId) next = addRelationship(next, id, parentId, 'part of', 'located_at');
  return next;
}

/** `locations` as a tree by parent: `[{ entity, depth, children }]`. A
 *  Location whose parent is not in the list is a root. Siblings are widest
 *  kind first, then by name. */
export function placeTree(campaign, locations) {
  const list = (locations || []).filter(isLocation);
  const ids = new Set(list.map((e) => e.id));
  const kids = new Map();
  const roots = [];
  const parents = parentIndex(campaign);
  for (const e of list) {
    const p = parents.get(e.id);
    if (p && ids.has(p.id)) {
      if (!kids.has(p.id)) kids.set(p.id, []);
      kids.get(p.id).push(e);
    } else roots.push(e);
  }
  const order = (a, b) => (RANK[basePlaceKind(placeKindOf(a))] ?? 8) - (RANK[basePlaceKind(placeKindOf(b))] ?? 8) || String(a.name || '').localeCompare(String(b.name || ''));
  const seen = new Set();
  const build = (e, depth) => {
    seen.add(e.id);
    const children = (kids.get(e.id) || []).filter((c) => !seen.has(c.id)).sort(order).map((c) => build(c, depth + 1));
    return { entity: e, depth, children };
  };
  return roots.sort(order).map((e) => build(e, 0));
}

/** placeTree flattened in reading order. */
export function flatPlaceTree(campaign, locations) {
  const out = [];
  const walk = (n) => { out.push({ entity: n.entity, depth: n.depth, hasChildren: n.children.length > 0 }); n.children.forEach(walk); };
  placeTree(campaign, locations).forEach(walk);
  return out;
}

/** The realm a Location is in (direct request, 2026-12-24): itself or the
 *  nearest place it is inside that is a realm (a world/realm/plane tag, or
 *  the Realm kind). Null when none is; so taking the tag off unlinks it. */
export function realmForLocation(campaign, id) {
  const seen = new Set();
  let e = getEntity(campaign, id);
  while (isLocation(e) && !seen.has(e.id)) {
    if (isRealm(e)) return e;
    seen.add(e.id);
    e = placeParent(campaign, e.id);
  }
  return null;
}

/** Whether any Location in the campaign is a realm. */
export function anyRealm(campaign) {
  return listEntities(campaign).some(isRealm);
}

/** "Create new location" from a Location's Inside list (direct request,
 *  2026-12-28): a new, unnamed Location of the first kind this one can sit
 *  inside (a site's is a region), with this one put inside it. Returns
 *  {campaign, id}; the caller opens it for naming, as the Entities
 *  panel's + does. */
export function createParentPlace(campaign, childId) {
  const child = getEntity(campaign, childId);
  if (!isLocation(child)) return { campaign, id: null };
  const want = PARENT_KINDS[basePlaceKind(placeKindOf(child))] || [];
  const created = createEntity(campaign, { type: 'location' });
  let next = created.campaign;
  if (want[0]) {
    const p = getEntity(next, created.id);
    if (p) p.placeKind = want[0];
  }
  next = setPlaceParent(next, childId, created.id);
  return { campaign: next, id: created.id };
}
