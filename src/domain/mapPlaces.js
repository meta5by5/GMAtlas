// mapPlaces.js — wiki pages for places on the maps (design/WIKI-ROADMAP.md
// W3). Pure, like every domain module: each function takes a campaign and
// returns a new one.
//
// A place on a map is bound to a Location page:
//  - a hex: `hex.locationEntityId` (hexcrawls.js), its page a 'hex' place;
//  - a dungeon: `map.locationEntityId` on every floor, a 'dungeon' place;
//  - a dungeon floor: `map.levelEntityId`, a 'level' place inside the dungeon;
//  - a dungeon room or tile: `tile.locationEntityId`, a 'room' place inside
//    its floor (or the dungeon);
//  - a building on the Battlemap: `map.locationEntityId` on every floor, a
//    'building' place; each floor's own `map.floorEntityId`, a 'floor' place.
// Stairs between two dungeon floors that both have pages become a
// `connects_to` link between those pages.
//
// The map holds the link; the page's "On the map" list is worked out from
// the maps (mapPlacesFor), never stored on the page, so it can't go stale.

import { createEntity, updateEntity, addRelationship, getEntity, getContainingLocation, listEntities } from './entities.js';
import { getHexMap, getHex, setHexLocation, clearHexLocation, setHexThreat, setHexVertexPlace, nextOpenThreatVertex } from './hexcrawls.js';
import { getDungeonMap, listDungeonMaps, dungeonMapName, setDungeonMapLocation, clearDungeonMapLocation, setDungeonMapTheme, setDungeonFloorPage, setDungeonRoomLocation, dungeonRoomLocationId, floorLabel } from './dungeonCrawls.js';
import { getBattlemap, listBattlemaps, listBattlemapFloors, setBattlemapLocation, setBattlemapFloorPage, addBattlemapFloor } from './battlemaps.js';
import { findDungeonCrawlArchetype } from '../data/dungeonCrawlTiles.js';
import { fillPlaceDetails } from './placeDetails.js';
import { findDungeonTheme } from '../data/dungeonThemes.js';

/** Sets a Location's place kind, unless it already has one. */
function markPlace(campaign, id, kind) {
  const e = getEntity(campaign, id);
  if (!e || e.type !== 'location' || e.placeKind) return campaign;
  return updateEntity(campaign, id, { placeKind: kind });
}

/** Puts a Location inside another, unless it is already inside something. */
function placeInside(campaign, id, parentId) {
  if (!parentId || id === parentId || getContainingLocation(campaign, id)) return campaign;
  return addRelationship(campaign, id, parentId, 'located at', 'located_at');
}

function newPlace(campaign, name, kind) {
  const made = createEntity(campaign, { type: 'location', name });
  return { campaign: updateEntity(made.campaign, made.id, { placeKind: kind }), id: made.id };
}

// A new page fills in its own details from its site's theme (direct
// request, 2026-12-08). Only empty details are rolled.
function fillNew(campaign, id, rng) {
  return fillPlaceDetails(campaign, id, { rng, genrePack: campaign.settings && campaign.settings.genrePack });
}

// --- Hexcrawl ---------------------------------------------------------------

/** Makes a page for a hex and binds the hex to it. A hex that already has a
 *  page keeps it. On a star chart the page is tagged #system, so the chart
 *  takes it. Returns {campaign, id}. */
export function makeHexPage(campaign, mapId, q, r) {
  const map = getHexMap(campaign, mapId);
  if (!map) return { campaign, id: null };
  const bound = getHex(campaign, mapId, q, r).locationEntityId;
  if (bound && getEntity(campaign, bound)) return { campaign, id: bound };
  let { campaign: next, id } = newPlace(campaign, `${map.name || 'Map'} ${q},${r}`, 'hex');
  if (map.mode === 'starchart') next = updateEntity(next, id, { tags: ['system'] });
  next = setHexLocation(next, mapId, q, r, id);
  return { campaign: next, id };
}

// --- Dungeon Crawl ------------------------------------------------------------

/** Every floor of the dungeon this map belongs to. */
function dungeonFloors(campaign, mapId) {
  const m = getDungeonMap(campaign, mapId);
  return m ? listDungeonMaps(campaign).filter((x) => x.floorGroupId === m.floorGroupId) : [];
}

/** Links the dungeon's page to every floor of this map's dungeon, and marks
 *  it a 'dungeon' place. Floor pages already made go inside it. A page with
 *  a theme gives it to any floor that has none. */
export function linkDungeonPage(campaign, mapId, entityId, { rng = Math.random } = {}) {
  let next = campaign;
  const page = getEntity(campaign, entityId);
  const theme = page && findDungeonTheme(page.siteTheme);
  for (const f of dungeonFloors(campaign, mapId)) {
    next = setDungeonMapLocation(next, f.id, entityId);
    if (f.levelEntityId) next = placeInside(next, f.levelEntityId, entityId);
    if (theme && !f.theme) next = setDungeonMapTheme(next, f.id, theme.key, { rng });
  }
  return markPlace(next, entityId, 'dungeon');
}

/** Makes a page for one floor of a dungeon (a 'level' place inside the
 *  dungeon's page) and links its stairs. The dungeon gets a page too if it
 *  has none, so the floor always has a place to sit in. A floor that has a
 *  page keeps it. Returns {campaign, id}. */
export function makeDungeonFloorPage(campaign, mapId, { rng = Math.random } = {}) {
  const m = getDungeonMap(campaign, mapId);
  if (!m) return { campaign, id: null };
  if (m.levelEntityId && getEntity(campaign, m.levelEntityId)) return { campaign, id: m.levelEntityId };
  let { campaign: next, id: dungeonId } = ensureDungeonPage(campaign, mapId, { rng });
  let id;
  ({ campaign: next, id } = newPlace(next, m.name || floorLabel(m.floorIndex), 'level'));
  next = setDungeonFloorPage(next, mapId, id);
  next = placeInside(next, id, dungeonId);
  next = linkDungeonStairs(next, mapId);
  return { campaign: fillNew(next, id, rng), id };
}

/** Links a room or tile to a Location page: marks it a 'room' place and puts
 *  it inside the floor's page. The floor and the dungeon get pages too if
 *  they have none (direct request, 2026-12-08). */
export function linkDungeonRoom(campaign, mapId, x, y, entityId, { rng = Math.random } = {}) {
  if (!getDungeonMap(campaign, mapId) || !entityId) return campaign;
  const { campaign: withFloor, id: floorId } = makeDungeonFloorPage(campaign, mapId, { rng });
  let next = setDungeonRoomLocation(withFloor, mapId, x, y, entityId);
  next = markPlace(next, entityId, 'room');
  return placeInside(next, entityId, floorId);
}

/** Makes a page for a room or tile, named after the room the floor plan
 *  gives it, or its tile, and fills in its details. A room that has one
 *  keeps it. Returns {campaign, id}. */
export function makeDungeonRoomPage(campaign, mapId, x, y, { rng = Math.random } = {}) {
  const m = getDungeonMap(campaign, mapId);
  const t = m && m.tiles[`${x},${y}`];
  if (!t) return { campaign, id: null };
  const bound = dungeonRoomLocationId(m, x, y);
  if (bound && getEntity(campaign, bound)) return { campaign, id: bound };
  const arch = findDungeonCrawlArchetype(t.archetypeKey);
  const planned = m.floorPlan && (m.floorPlan.rooms || []).find((r) => r.tileKey === t.archetypeKey);
  const name = planned ? planned.name : t.room ? `Room ${x},${y}` : `${arch ? arch.label : 'Tile'} ${x},${y}`;
  const made = newPlace(campaign, `${name} (${m.name})`, 'room');
  const linked = linkDungeonRoom(made.campaign, mapId, x, y, made.id, { rng });
  return { campaign: fillNew(linked, made.id, rng), id: made.id };
}

/** Every pair of floors joined by stairs, where both floors have a page,
 *  gets a `connects_to` link between those pages. */
export function linkDungeonStairs(campaign, mapId) {
  let next = campaign;
  for (const f of dungeonFloors(campaign, mapId)) {
    if (!f.levelEntityId) continue;
    for (const t of Object.values(f.tiles || {})) {
      const below = t && t.linkedFloorMapId && getDungeonMap(next, t.linkedFloorMapId);
      if (!below || !below.levelEntityId) continue;
      const page = getEntity(next, f.levelEntityId);
      if (page && !(page.relationships || []).some((r) => r.to === below.levelEntityId && r.type === 'connects_to')) {
        next = addRelationship(next, f.levelEntityId, below.levelEntityId, 'stairs down', 'connects_to');
      }
    }
  }
  return next;
}

// --- Dungeons in hexes ----------------------------------------------------------
// A dungeon sits in a hex in one of three ways: its page is the hex's main
// Location (the center), its page is linked to one of the hex's six corners
// (`hex.vertexPlaces`, a 'dungeon' corner), or its page is located inside the
// hex's main Location.

/** The top floor of the dungeon this map belongs to (the one to open). */
function topFloor(campaign, mapId) {
  const floors = dungeonFloors(campaign, mapId);
  return floors.slice().sort((a, b) => (b.floorIndex || 0) - (a.floorIndex || 0))[0] || null;
}

/** Makes sure the dungeon has a page, named after its map. Returns
 *  {campaign, id}. */
export function ensureDungeonPage(campaign, mapId, { rng = Math.random } = {}) {
  const m = getDungeonMap(campaign, mapId);
  if (!m) return { campaign, id: null };
  if (m.locationEntityId && getEntity(campaign, m.locationEntityId)) return { campaign, id: m.locationEntityId };
  const top = topFloor(campaign, mapId) || m;
  const made = newPlace(campaign, top.name || 'Dungeon', 'dungeon');
  const linked = linkDungeonPage(made.campaign, mapId, made.id, { rng });
  return { campaign: fillNew(linked, made.id, rng), id: made.id };
}

/** Puts a dungeon in a hex. It becomes the hex's main Location when the hex
 *  has none; otherwise it takes the next open corner (as a 'dungeon'
 *  corner) and its page goes inside the hex's main Location. The dungeon
 *  gets a page if it has none. Returns {campaign, where, corner}: `where` is
 *  'center', 'corner', 'already' (it was there) or null (every corner was
 *  full, nothing changed). */
export function placeDungeonInHex(campaign, dungeonMapId, hexMapId, q, r) {
  if (!getDungeonMap(campaign, dungeonMapId) || !getHexMap(campaign, hexMapId)) return { campaign, where: null, corner: null };
  const before = getHex(campaign, hexMapId, q, r);
  const page = getDungeonMap(campaign, dungeonMapId).locationEntityId;
  if (page && (before.locationEntityId === page || (before.vertexPlaces || []).includes(page))) return { campaign, where: 'already', corner: null };
  const ensured = ensureDungeonPage(campaign, dungeonMapId);
  let next = ensured.campaign;
  const id = ensured.id;
  if (!before.locationEntityId) {
    const tried = setHexLocation(next, hexMapId, q, r, id);
    if (getHex(tried, hexMapId, q, r).locationEntityId === id) return { campaign: tried, where: 'center', corner: null };
  }
  const corner = nextOpenThreatVertex(before);
  if (corner == null) return { campaign, where: null, corner: null };
  next = setHexThreat(next, hexMapId, q, r, corner, 'dungeon');
  next = setHexVertexPlace(next, hexMapId, q, r, corner, id);
  next = placeInside(next, id, before.locationEntityId);
  return { campaign: next, where: 'corner', corner };
}

/** Every dungeon in a hex: `{mapId, name, pageId, where, corner}`, where
 *  `mapId` is its top floor and `where` is 'center', 'corner' or 'inside'. */
export function hexDungeons(campaign, hexMapId, q, r) {
  const hex = getHex(campaign, hexMapId, q, r);
  const wanted = new Map();
  if (hex.locationEntityId) wanted.set(hex.locationEntityId, { where: 'center', corner: null });
  (hex.vertexPlaces || []).forEach((id, i) => { if (id && hex.threats[i] && !wanted.has(id)) wanted.set(id, { where: 'corner', corner: i }); });
  if (hex.locationEntityId) {
    for (const e of listEntities(campaign, ['location'])) {
      if (!wanted.has(e.id) && (getContainingLocation(campaign, e.id) || {}).id === hex.locationEntityId) wanted.set(e.id, { where: 'inside', corner: null });
    }
  }
  const out = [];
  const seen = new Set();
  for (const m of listDungeonMaps(campaign)) {
    const spot = m.locationEntityId && wanted.get(m.locationEntityId);
    if (!spot || seen.has(m.floorGroupId)) continue;
    seen.add(m.floorGroupId);
    const top = topFloor(campaign, m.id);
    out.push({ mapId: top.id, name: top.name, pageId: m.locationEntityId, ...spot });
  }
  return out;
}

/** Every hex a dungeon is in (see hexDungeons): `{hexMapId, mapName, q, r,
 *  where, corner}`. */
export function dungeonHexes(campaign, dungeonMapId) {
  const m = getDungeonMap(campaign, dungeonMapId);
  if (!m || !m.locationEntityId) return [];
  const page = m.locationEntityId;
  const parent = (getContainingLocation(campaign, page) || {}).id || null;
  const out = [];
  for (const map of (campaign.hexcrawls && campaign.hexcrawls.maps) || []) {
    for (const [k, h] of Object.entries(map.hexes || {})) {
      if (!h) continue;
      const [q, r] = k.split(',').map(Number);
      const corner = Array.isArray(h.vertexPlaces) ? h.vertexPlaces.findIndex((id, n) => id === page && h.threats && h.threats[n]) : -1;
      const where = h.locationEntityId === page ? 'center' : corner >= 0 ? 'corner' : parent && h.locationEntityId === parent ? 'inside' : null;
      if (where) out.push({ hexMapId: map.id, mapName: map.name, q, r, where, corner: where === 'corner' ? corner : null });
    }
  }
  return out;
}

// --- Battlemap buildings ------------------------------------------------------

/** Links a building's page to every floor of this map's building, and marks
 *  it a 'building' place. Floor pages already made go inside it. */
export function linkBattlemapBuilding(campaign, mapId, entityId) {
  let next = setBattlemapLocation(campaign, mapId, entityId);
  for (const f of listBattlemapFloors(next, mapId)) if (f.floorEntityId) next = placeInside(next, f.floorEntityId, entityId);
  return markPlace(next, entityId, 'building');
}

/** Makes sure the building has a page, named after its map. Returns
 *  {campaign, id}. */
export function ensureBuildingPage(campaign, mapId, { rng = Math.random } = {}) {
  const m = getBattlemap(campaign, mapId);
  if (!m) return { campaign, id: null };
  if (m.locationEntityId && getEntity(campaign, m.locationEntityId)) return { campaign, id: m.locationEntityId };
  const made = newPlace(campaign, String(m.name || 'Building').replace(/\s*[-–·]\s*floor.*$/i, '') || 'Building', 'building');
  const linked = linkBattlemapBuilding(made.campaign, mapId, made.id);
  return { campaign: fillNew(linked, made.id, rng), id: made.id };
}

/** Makes a page for one floor of a building (a 'floor' place inside the
 *  building's page). The building gets a page too if it has none. A floor
 *  that has one keeps it. Returns {campaign, id}. */
export function makeBattlemapFloorPage(campaign, mapId, { rng = Math.random } = {}) {
  const m = getBattlemap(campaign, mapId);
  if (!m) return { campaign, id: null };
  if (m.floorEntityId && getEntity(campaign, m.floorEntityId)) return { campaign, id: m.floorEntityId };
  let { campaign: next, id: buildingId } = ensureBuildingPage(campaign, mapId, { rng });
  let id;
  ({ campaign: next, id } = newPlace(next, m.name, 'floor'));
  next = setBattlemapFloorPage(next, mapId, id);
  next = placeInside(next, id, buildingId);
  return { campaign: fillNew(next, id, rng), id };
}

/** Adds a floor to a building; when the building has a page, the new floor
 *  gets its own page inside it. Returns {campaign, id} (the new map). */
export function addBuildingFloor(campaign, mapId) {
  const added = addBattlemapFloor(campaign, mapId);
  if (!added.id) return added;
  const m = getBattlemap(added.campaign, added.id);
  if (!m.locationEntityId) return added;
  return { campaign: makeBattlemapFloorPage(added.campaign, added.id).campaign, id: added.id };
}

// --- Reading -----------------------------------------------------------------

/** Every spot on the maps where this page is, for its "On the map" list:
 *  `{kind, mapType, mapId, mapName, label, focus}`, where `kind` is 'hex',
 *  'dungeon', 'level', 'room', 'building' or 'floor', and `focus` (hexes and
 *  rooms) is the "q,r" or "x,y" to select when the map opens. A hex also
 *  carries `q`, `r` and its `notes`. */
export function mapPlacesFor(campaign, entityId) {
  const out = [];
  for (const map of (campaign.hexcrawls && campaign.hexcrawls.maps) || []) {
    for (const [k, h] of Object.entries(map.hexes || {})) {
      if (!h || h.locationEntityId !== entityId) continue;
      const [q, r] = k.split(',').map(Number);
      out.push({ kind: 'hex', mapType: 'hexcrawl', mapId: map.id, mapName: map.name, label: `Hex ${q},${r}`, focus: `${q},${r}`, q, r, notes: h.notes || '' });
    }
    // A page linked to one of a hex's corners (a dungeon in the hex).
    for (const [k, h] of Object.entries(map.hexes || {})) {
      const i = h && Array.isArray(h.vertexPlaces) ? h.vertexPlaces.findIndex((id, n) => id === entityId && h.threats && h.threats[n]) : -1;
      if (i < 0) continue;
      const [q, r] = k.split(',').map(Number);
      out.push({ kind: 'hex-corner', mapType: 'hexcrawl', mapId: map.id, mapName: map.name, label: `In hex ${q},${r}`, focus: `${q},${r}`, q, r, corner: i });
    }
  }
  const dungeons = listDungeonMaps(campaign);
  const seenGroups = new Set();
  for (const map of dungeons) {
    if (map.locationEntityId === entityId && !seenGroups.has(map.floorGroupId)) {
      seenGroups.add(map.floorGroupId);
      const top = dungeons.filter((x) => x.floorGroupId === map.floorGroupId).sort((a, b) => (b.floorIndex || 0) - (a.floorIndex || 0))[0];
      out.push({ kind: 'dungeon', mapType: 'dungeoncrawl', mapId: top.id, mapName: dungeonMapName(campaign, top), label: 'Dungeon map', focus: '' });
    }
    if (map.levelEntityId === entityId) out.push({ kind: 'level', mapType: 'dungeoncrawl', mapId: map.id, mapName: map.name, label: floorLabel(map.floorIndex), focus: '' });
    for (const [k, t] of Object.entries(map.tiles || {})) {
      if (!t || t.locationEntityId !== entityId) continue;
      const arch = findDungeonCrawlArchetype(t.archetypeKey);
      out.push({ kind: 'room', mapType: 'dungeoncrawl', mapId: map.id, mapName: map.name, label: t.room ? `Room ${k}` : `${arch ? arch.label : 'Tile'} ${k}`, focus: k });
    }
  }
  const seenBuildings = new Set();
  for (const map of listBattlemaps(campaign)) {
    const group = map.floorGroupId || map.id;
    if (map.locationEntityId === entityId && !seenBuildings.has(group)) {
      seenBuildings.add(group);
      out.push({ kind: 'building', mapType: 'battlemap', mapId: map.id, mapName: map.name, label: 'Building map', focus: '' });
    }
    if (map.floorEntityId === entityId) out.push({ kind: 'floor', mapType: 'battlemap', mapId: map.id, mapName: map.name, label: 'Floor map', focus: '' });
  }
  return out;
}

/** Unlinks one of mapPlacesFor's places from `entityId` on its map (direct
 *  request, 2026-12-24: a Location's map links show among its relationships,
 *  and removing one unlinks it on the map). Unchanged when it no longer
 *  points at `entityId`. */
export function unlinkMapPlace(campaign, entityId, place) {
  if (!place || !entityId) return campaign;
  const [a, b] = String(place.focus || '').split(',').map(Number);
  switch (place.kind) {
    case 'hex': {
      const h = getHex(campaign, place.mapId, a, b);
      return h && h.locationEntityId === entityId ? clearHexLocation(campaign, place.mapId, a, b) : campaign;
    }
    case 'hex-corner': {
      const h = getHex(campaign, place.mapId, a, b);
      const i = Number(place.corner);
      return h && Array.isArray(h.vertexPlaces) && h.vertexPlaces[i] === entityId ? setHexVertexPlace(campaign, place.mapId, a, b, i, null) : campaign;
    }
    case 'dungeon': {
      const m = getDungeonMap(campaign, place.mapId);
      if (!m) return campaign;
      let next = campaign;
      for (const x of listDungeonMaps(campaign)) if (x.floorGroupId === m.floorGroupId && x.locationEntityId === entityId) next = clearDungeonMapLocation(next, x.id);
      return next;
    }
    case 'level': {
      const m = getDungeonMap(campaign, place.mapId);
      return m && m.levelEntityId === entityId ? setDungeonFloorPage(campaign, place.mapId, null) : campaign;
    }
    case 'room': {
      const m = getDungeonMap(campaign, place.mapId);
      return m && dungeonRoomLocationId(m, a, b) === entityId ? setDungeonRoomLocation(campaign, place.mapId, a, b, null) : campaign;
    }
    case 'building': {
      const m = getBattlemap(campaign, place.mapId);
      return m && m.locationEntityId === entityId ? setBattlemapLocation(campaign, place.mapId, null) : campaign;
    }
    case 'floor': {
      const m = getBattlemap(campaign, place.mapId);
      return m && m.floorEntityId === entityId ? setBattlemapFloorPage(campaign, place.mapId, null) : campaign;
    }
    default: return campaign;
  }
}

/** Who and what is in a place: every non-Location entity `located_at` it. */
export function entitiesHere(campaign, locationId) {
  if (!locationId) return [];
  return listEntities(campaign).filter((e) => e.type !== 'location' && (e.relationships || []).some((r) => r.type === 'located_at' && r.to === locationId));
}
