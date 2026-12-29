// hexcrawls.js — the Hexcrawl map's pure storage + hex geometry. Named
// maps (same {id,name,createdAt,...}-list-with-activeId shape
// battlemaps.js already uses) each own a SPARSE hex map keyed "q,r"
// (axial coordinates, pointy-top orientation — the classic hexcrawl/
// wilderness-map convention) — a coordinate with no entry yet reads
// (getHex) as a synthesized default, never written until something
// actually touches it, same additive-lazy-init posture worldTracker.js's
// getSector/defaultSector already uses, just generalized from a fixed
// square grid to an unbounded hex one.
//
// A hex carries three independent layers: `geography` (one background
// "paint" key, data/hexcrawlIcons.js's HEXCRAWL_GEOGRAPHY_ICONS), a
// linked `locationEntityId` (a real Cast Location entity — same "store
// the id, resolve art/name at render time" posture as Battlemap's own
// token icons), and `threats` (a fixed 6-element array, one per hex
// VERTEX — see hexVertexPoints below — each a HEXCRAWL_THREAT_ICONS key
// or null, addressed by plain array index like 5PFH's weapon table).

import { findHexcrawlGeography, MAP_PLACE_KINDS } from '../data/hexcrawlIcons.js';
import { getEntity, createEntity } from './entities.js';
import { findStarchartBody, STAR_WORDS, PLANET_WORDS, MOON_WORDS } from '../data/starchartArt.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

function ensure(campaign) {
  if (!campaign.hexcrawls || typeof campaign.hexcrawls !== 'object') campaign.hexcrawls = {};
  if (!Array.isArray(campaign.hexcrawls.maps)) campaign.hexcrawls.maps = [];
  if (campaign.hexcrawls.activeId === undefined) campaign.hexcrawls.activeId = null;
  return campaign.hexcrawls;
}

function newId(prefix) { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function key(q, r) { return `${q},${r}`; }

function defaultHex() {
  return {
    geography: null, geoVariant: 0, locationEntityId: null, threats: [null, null, null, null, null, null], notes: '',
    // Direct follow-up request: a 'river' feature that overlays the
    // terrain (independent of `geography`, which can still be repainted
    // underneath without disturbing these) — `rivers` is an array of
    // segments, each `{ from, to, seed }`: `from`/`to` are edge indices
    // (0-5, see hexEdgeMidpoints below) or the sentinel string 'lake' when
    // that end connects into this hex's own lake instead of exiting
    // through a border; `seed` (0-1, chosen once at creation) drives a
    // stable-across-renders meander so the same river doesn't redraw
    // itself differently every render. `lake` is null, or
    // `{ offsetAngle, offsetDist }` (also chosen once at creation) — see
    // setHexLake's own doc comment for what those mean.
    rivers: [],
    lake: null,
    // Direct follow-up request: "Create a road overlay that duplicates the
    // river functionality using a brown line for a road that connects to
    // locations, not lakes or oceans" — same shape/posture as `rivers`
    // above (an array of `{ from, to, seed }` segments, `from`/`to` each
    // an edge index 0-5 or a sentinel), just with 'location' standing in
    // for 'lake' as the one non-edge endpoint a segment can target — a
    // road connects into THIS hex's own linked Location (hex center)
    // instead of a lake, and has no ocean-mouth-widening equivalent since
    // roads never target Ocean geography the way rivers do.
    roads: [],
    // Direct follow-up request: "Revise the encounter buttons/icons to add
    // a clickable link to each encounter and map it to a Conflict entity
    // record (or option to add a new one) similar to how Location works"
    // — one Conflict entity id per vertex slot (or null), same "fixed
    // 6-element array, plain index addressing" convention `threats`
    // itself already uses; independent of WHICH encounter type occupies
    // that slot, so re-picking a different encounter icon there doesn't
    // disturb an existing Conflict link.
    vertexConflicts: [null, null, null, null, null, null],
    // A place in a corner: one Location id per corner (or null). A dungeon
    // put in a hex whose center is taken sits in a 'dungeon' corner, linked
    // to the dungeon's page (domain/mapPlaces.js placeDungeonInHex).
    vertexPlaces: [null, null, null, null, null, null],
  };
}

// --- Map management (mirrors battlemaps.js's own createBattlemap/etc.) ----

export function listHexMaps(campaign) {
  return ((campaign.hexcrawls && campaign.hexcrawls.maps) || []);
}

export function getHexMap(campaign, id) {
  return listHexMaps(campaign).find((m) => m.id === id) || null;
}

/** The active map, or the first map if none is explicitly active yet, or
 *  null if there are no maps at all — mirrors getActiveBattlemap's own
 *  never-a-dangling-reference fallback shape. */
export function getActiveHexMap(campaign) {
  const maps = listHexMaps(campaign);
  if (!maps.length) return null;
  const active = campaign.hexcrawls && campaign.hexcrawls.activeId;
  return maps.find((m) => m.id === active) || maps[0];
}

export function createHexMap(campaign, name) {
  const next = clone(campaign);
  const hexcrawls = ensure(next);
  const id = newId('hex');
  hexcrawls.maps.push({ id, name: (name || '').trim() || 'New Map', createdAt: new Date().toISOString(), hexes: {} });
  hexcrawls.activeId = id;
  return { campaign: next, id };
}

// --- star charts (direct request, 2026-11-27) --------------------------------
// A sci-fi hex map is either a planetary surface (as a fantasy map is) or a
// star chart of one sector. A surface takes only places on a world; a star
// chart takes only planets, systems and other stellar objects. A map's mode
// is fixed once a Location is placed on it (the filter depends on it), and
// a sector has at most one star chart (`map.sectorId`, a Location tagged
// #sector or #zone). Maps from before have no mode: a surface.

/** Tags that make a Location a stellar object (a star chart's). */
export const STELLAR_TAGS = ['system', 'star', 'planet', 'world', 'moon', 'gas-giant', 'asteroid', 'asteroid-belt', 'nebula', 'black-hole', 'comet', 'stellar'];
/** Tags that make a Location a sector (what a star chart charts). */
export const SECTOR_TAGS = ['sector', 'zone'];

const tagsOf = (e) => ((e && e.tags) || []).map((t) => String(t).trim().toLowerCase());
export function isStellarLocation(e) { return !!e && e.type === 'location' && tagsOf(e).some((t) => STELLAR_TAGS.includes(t)); }
export function isSectorLocation(e) { return !!e && e.type === 'location' && tagsOf(e).some((t) => SECTOR_TAGS.includes(t)); }

/** 'starchart' or 'surface' (a map with no kind reads as a surface). */
export function hexMapMode(map) { return map && map.mode === 'starchart' ? 'starchart' : 'surface'; }

/** Whether any hex on the map has a Location placed (which fixes its mode). */
export function hexMapHasLocation(map) {
  return !!map && Object.values(map.hexes || {}).some((h) => h && h.locationEntityId);
}

/** Whether Location `entity` may be placed on `map`: a stellar object on a
 *  star chart, anything else (a place on a world) on a surface. Sectors go
 *  on neither: a star chart is the sector's map. */
export function locationFitsHexMap(map, entity) {
  // Only a map given a kind (a sci-fi map) filters; a fantasy map, or one
  // from before, takes any Location as it always has.
  if (!map || !map.mode) return !!entity;
  if (!entity || entity.type !== 'location' || isSectorLocation(entity)) return false;
  return hexMapMode(map) === 'starchart' ? isStellarLocation(entity) : !isStellarLocation(entity);
}

/** The star chart charting sector `sectorId`, if any. */
export function starChartForSector(campaign, sectorId) {
  return listHexMaps(campaign).find((m) => hexMapMode(m) === 'starchart' && m.sectorId === sectorId) || null;
}

/** Sector Locations with no star chart yet, by name. */
export function unchartedSectors(campaign) {
  return ((campaign.entities && campaign.entities.items) || []).filter((e) => isSectorLocation(e) && !starChartForSector(campaign, e.id))
    .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
}

/** Makes map `mapId` a star chart of sector `sectorId` (or, with none, of a
 *  sector Location named after the map, made if there is none), or a
 *  surface. Refused (`{campaign, error}`) once a Location is placed, or
 *  when the sector already has a star chart. */
export function setHexMapMode(campaign, mapId, mode, { sectorId = '' } = {}) {
  const map = getHexMap(campaign, mapId);
  if (!map) return { campaign, error: 'No such map.' };
  const want = mode === 'starchart' ? 'starchart' : 'surface';
  if (map.mode && hexMapMode(map) === want && (want === 'surface' || !sectorId || map.sectorId === sectorId)) return { campaign };
  if (hexMapHasLocation(map)) return { campaign, error: 'A Location is placed on this map, so its kind is fixed.' };
  let next = clone(campaign);
  if (want === 'surface') {
    const m = ensure(next).maps.find((x) => x.id === mapId);
    m.mode = 'surface'; delete m.sectorId;
    return { campaign: next };
  }
  let sid = sectorId;
  if (sid) {
    const sector = getEntity(next, sid);
    if (!isSectorLocation(sector)) return { campaign, error: 'That is not a sector.' };
    const other = starChartForSector(next, sid);
    if (other && other.id !== mapId) return { campaign, error: `${sector.name || 'That sector'} already has a star chart (${other.name}).` };
  } else {
    const wanted = String(map.name || '').trim().toLowerCase();
    const named = ((next.entities && next.entities.items) || []).find((e) => isSectorLocation(e) && String(e.name || '').trim().toLowerCase() === wanted);
    if (named) {
      const other = starChartForSector(next, named.id);
      if (other && other.id !== mapId) return { campaign, error: `${named.name} already has a star chart (${other.name}).` };
      sid = named.id;
    } else {
      const keepActive = next.entities && next.entities.activeId;
      const made = createEntity(next, { type: 'location', name: map.name || 'Sector' });
      next = made.campaign;
      const e = getEntity(next, made.id);
      e.tags = [...new Set([...(e.tags || []), 'sector'])];
      next.entities.activeId = keepActive === undefined ? null : keepActive;
      sid = made.id;
    }
  }
  const m = ensure(next).maps.find((x) => x.id === mapId);
  m.mode = 'starchart';
  m.sectorId = sid;
  return { campaign: next };
}

/** A new sci-fi map of either kind ('surface' or 'starchart'): createHexMap,
 *  then setHexMapMode. A refused star chart makes nothing (`{campaign, id:
 *  null, error}`). A fantasy map is plain createHexMap (no kind). */
export function createHexMapOfMode(campaign, name, mode = 'surface', { sectorId = '' } = {}) {
  const made = createHexMap(campaign, name);
  const r = setHexMapMode(made.campaign, made.id, mode === 'starchart' ? 'starchart' : 'surface', { sectorId });
  if (r.error) return { campaign, id: null, error: r.error };
  return { campaign: r.campaign, id: made.id };
}

/** Puts a star or world on a star chart hex (a falsy key clears it). Which
 *  of its pictures is chosen once and kept (`bodyVariant`). Refused on a
 *  surface. */
export function setHexBody(campaign, mapId, q, r, bodyKey, rng = Math.random) {
  const body = bodyKey ? findStarchartBody(bodyKey) : null;
  if (hexMapMode(getHexMap(campaign, mapId)) !== 'starchart' || (bodyKey && !body)) return campaign;
  const next = clone(campaign);
  const hex = touchHex(ensure(next).maps.find((x) => x.id === mapId), q, r);
  if (!body) { delete hex.body; delete hex.bodyVariant; return next; }
  hex.body = body.key;
  hex.bodyVariant = Math.floor(rng() * body.art.length);
  return next;
}

/** The star or world that fits a stellar Location, from its tags, type,
 *  biome and overview: a system or star is a sun (orange unless it says
 *  otherwise), a moon a moon, a planet or world a planet (rocky unless it
 *  says otherwise). Null for anything else (a nebula, an asteroid belt). */
export function guessStarchartBody(entity) {
  if (!isStellarLocation(entity)) return null;
  const tags = tagsOf(entity);
  const words = [tags.join(' '), entity.objectType, entity.biome, String(entity.overview || '').replace(/<[^>]*>/g, ' ')].filter(Boolean).join(' ');
  const pick = (list, fallback) => (list.find(([re]) => re.test(words)) || [null, fallback])[1];
  if (tags.includes('black-hole')) return findStarchartBody('sun-black-hole');
  if (tags.includes('moon') || entity.objectType === 'Moon') return findStarchartBody(`moon-${pick(MOON_WORDS, 'barren')}`);
  if (tags.includes('star') || tags.includes('system')) return findStarchartBody(`sun-${pick(STAR_WORDS, 'orange')}`);
  if (tags.includes('gas-giant')) return findStarchartBody('planet-jovian');
  if (tags.includes('planet') || tags.includes('world')) return findStarchartBody(`planet-${pick(PLANET_WORDS, 'rocky')}`);
  return null;
}

/** The picture a star chart hex shows: the body painted on it, else one that
 *  fits its Location. `{ body, file, painted }`, or null. */
export function hexBodyArt(hex, loc) {
  const painted = hex && hex.body ? findStarchartBody(hex.body) : null;
  if (painted) return { body: painted, file: painted.art[(hex.bodyVariant || 0) % painted.art.length], painted: true };
  const body = loc ? guessStarchartBody(loc) : null;
  if (!body) return null;
  // The same Location always gets the same picture.
  const n = [...String(loc.id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
  return { body, file: body.art[n % body.art.length], painted: false };
}

export function renameHexMap(campaign, id, name) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === id);
  if (m && (name || '').trim()) m.name = name.trim();
  return next;
}

export function deleteHexMap(campaign, id) {
  const next = clone(campaign);
  const hexcrawls = ensure(next);
  hexcrawls.maps = hexcrawls.maps.filter((m) => m.id !== id);
  if (hexcrawls.activeId === id) hexcrawls.activeId = hexcrawls.maps.length ? hexcrawls.maps[0].id : null;
  return next;
}

export function setActiveHexMap(campaign, id) {
  const next = clone(campaign);
  const hexcrawls = ensure(next);
  if (hexcrawls.maps.some((m) => m.id === id)) hexcrawls.activeId = id;
  return next;
}

// --- Per-hex read/write (mirrors worldTracker.js's getSector/setters) -----

/** Read-only — the real hex record, or a synthesized default. Never
 *  mutates the campaign, so a render loop scanning many hexes doesn't
 *  need to clone anything itself. */
export function getHex(campaign, mapId, q, r) {
  const map = getHexMap(campaign, mapId);
  const rec = map && map.hexes[key(q, r)];
  // rivers/lake were added after this map's own earliest touched hexes may
  // have been created — backfilled defensively here (same additive-lazy
  // posture as the rest of this file) so an old hex record reads with
  // both fields present rather than undefined.
  return rec ? { rivers: [], lake: null, vertexConflicts: [null, null, null, null, null, null], vertexPlaces: [null, null, null, null, null, null], roads: [], ...rec, q, r } : { ...defaultHex(), q, r };
}

/** Every hex actually touched (present in the sparse map) so far, each
 *  tagged with its own {q,r} — mirrors listTouchedSectors. */
export function listTouchedHexes(campaign, mapId) {
  const map = getHexMap(campaign, mapId);
  if (!map) return [];
  return Object.entries(map.hexes).map(([k, rec]) => {
    const [q, r] = k.split(',').map(Number);
    return { ...rec, q, r };
  });
}

function touchHex(map, q, r) {
  const k = key(q, r);
  if (!map.hexes[k]) map.hexes[k] = defaultHex();
  // Same defensive backfill getHex's own read path does, for an existing
  // hex record from before rivers/lake existed.
  else {
    if (!Array.isArray(map.hexes[k].rivers)) map.hexes[k].rivers = [];
    if (map.hexes[k].lake === undefined) map.hexes[k].lake = null;
    if (!Array.isArray(map.hexes[k].vertexConflicts)) map.hexes[k].vertexConflicts = [null, null, null, null, null, null];
    if (!Array.isArray(map.hexes[k].roads)) map.hexes[k].roads = [];
    if (!Array.isArray(map.hexes[k].vertexPlaces)) map.hexes[k].vertexPlaces = [null, null, null, null, null, null];
  }
  return map.hexes[k];
}

// Direct follow-up request: "Add 3 variations of each geography biome icon
// that rotate when placed to create variety" — a random variant is picked
// at PAINT time (real randomness, same posture this app already uses for
// gameplay rolls — this is cosmetic, not gameplay-critical, so no rng
// injection needed) and stored on the hex itself, so it stays the same
// variant across re-renders until the hex is repainted.
export function setHexGeography(campaign, mapId, q, r, geographyKey) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  const hex = touchHex(m, q, r);
  hex.geography = geographyKey || null;
  const geo = geographyKey ? findHexcrawlGeography(geographyKey) : null;
  hex.geoVariant = geo && Array.isArray(geo.iconArt) && geo.iconArt.length
    ? Math.floor(Math.random() * geo.iconArt.length)
    : 0;
  return next;
}

/** Paints (or, with a falsy factionId, clears) a hex's faction turf
 *  (FACTION-ROADMAP F8). Stored as `turfFactionId` on the hex; a map
 *  annotation only, separate from the Factions territory edges a linked
 *  Location carries (domain/territory.js reads both). */
export function setHexTurf(campaign, mapId, q, r, factionId) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  const hex = touchHex(m, q, r);
  if (factionId) hex.turfFactionId = String(factionId);
  else delete hex.turfFactionId;
  return next;
}

/** `kind` (optional) is the Locations-menu type it was placed as (a
 *  HEXCRAWL_THREAT_ICONS key, 'town'), shown at the centre when the Location
 *  has no picture of its own. */
export function setHexLocation(campaign, mapId, q, r, entityId, kind) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || !entityId) return next;
  // A star chart takes only stellar objects, a surface only places on a
  // world (locationFitsHexMap); anything else is refused, unchanged.
  const ent = getEntity(next, entityId);
  if (ent && !locationFitsHexMap(m, ent)) return campaign;
  const hex = touchHex(m, q, r);
  if (hex.locationEntityId !== entityId) delete hex.locationKind;
  hex.locationEntityId = entityId;
  if (kind) hex.locationKind = String(kind);
  // Placed as a type (Town, Ruins...): that is its Kind of place too,
  // unless it already has another (a hex page's 'hex' gives way).
  if (ent && kind && MAP_PLACE_KINDS.includes(kind) && (!ent.placeKind || ent.placeKind === 'hex')) ent.placeKind = String(kind);
  return next;
}

export function clearHexLocation(campaign, mapId, q, r) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  const hex = touchHex(m, q, r);
  hex.locationEntityId = null;
  delete hex.locationKind;
  return next;
}

/** Sets (or, given a falsy threatKey, clears) one of a hex's 6 vertex
 *  slots — plain array index (vertexIndex, 0-5), no-op out of range, same
 *  "fixed-shape array, not a generated id" convention as 5PFH's weapon
 *  table / Battlemap's icon list addressing. */
export function setHexThreat(campaign, mapId, q, r, vertexIndex, threatKey) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || vertexIndex < 0 || vertexIndex > 5) return next;
  const hex = touchHex(m, q, r);
  hex.threats[vertexIndex] = threatKey || null;
  // A cleared corner lets go of the place in it (a dungeon), so the dungeon
  // isn't still in the hex with nothing on the map to show it.
  if (!threatKey) hex.vertexPlaces[vertexIndex] = null;
  return next;
}

/** Links (or, given a falsy entityId, unlinks) a Location to one of a hex's
 *  corners, such as a dungeon's page in a 'dungeon' corner. */
export function setHexVertexPlace(campaign, mapId, q, r, vertexIndex, entityId) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || vertexIndex < 0 || vertexIndex > 5) return next;
  touchHex(m, q, r).vertexPlaces[vertexIndex] = entityId || null;
  return next;
}

/** Moves a hex's corner icon, with the Location or Encounter linked to it,
 *  to another corner of the same hex that is empty (direct request,
 *  2026-12-25: drag a row of Hex Detail's Locations list onto an empty
 *  one). No-op when the source is empty, the target is taken, or either is
 *  out of range. */
export function moveHexCorner(campaign, mapId, q, r, from, to) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || from === to || ![from, to].every((i) => Number.isInteger(i) && i >= 0 && i <= 5)) return next;
  const hex = touchHex(m, q, r);
  if (!hex.threats[from] || hex.threats[to]) return next;
  for (const k of ['threats', 'vertexConflicts', 'vertexPlaces']) {
    hex[k][to] = hex[k][from] || null;
    hex[k][from] = null;
  }
  return next;
}

export function clearHexThreat(campaign, mapId, q, r, vertexIndex) {
  return setHexThreat(campaign, mapId, q, r, vertexIndex, null);
}

/** Links (or, given a falsy entityId, unlinks) a Conflict entity to one of
 *  a hex's 6 vertex slots — direct follow-up request: "add a clickable
 *  link to each encounter and map it to a Conflict entity record... similar
 *  to how Location works." Independent of `threats` (which encounter TYPE
 *  occupies that slot) — re-picking a different encounter icon there
 *  never disturbs an existing Conflict link, same "separate concerns"
 *  posture setHexLocation/clearHexLocation already have relative to
 *  Geography. */
export function setHexVertexConflict(campaign, mapId, q, r, vertexIndex, entityId) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || vertexIndex < 0 || vertexIndex > 5) return next;
  touchHex(m, q, r).vertexConflicts[vertexIndex] = entityId || null;
  return next;
}

export function clearHexVertexConflict(campaign, mapId, q, r, vertexIndex) {
  return setHexVertexConflict(campaign, mapId, q, r, vertexIndex, null);
}

// Direct follow-up request: "change the hex corner functionality such that
// they are not selectable... The user adds encounters by clicking the
// encounter icon and then the hex, not the corner it would be placed. The
// encounter icon will populate the first open corner starting with the top
// right and going clockwise. Treat this as the sequence the encounters are
// experienced in the hex." hexVertexPoints' own index order (verified
// against its actual angle formula, 60*i-90°) is TOP(0), TOP-RIGHT(1),
// BOTTOM-RIGHT(2), BOTTOM(3), BOTTOM-LEFT(4), TOP-LEFT(5) — so "top-right,
// clockwise" as a PRIORITY search order is [1,2,3,4,5,0], not the raw
// index order. A fixed narrative sequence, not geometry that changes with
// hex size, so it lives here as a plain constant rather than being
// recomputed from angles every call.
export const ENCOUNTER_VERTEX_ORDER = [1, 2, 3, 4, 5, 0];

/** The first empty vertex slot, in ENCOUNTER_VERTEX_ORDER's own narrative
 *  sequence (top-right, clockwise) — or null once all 6 are full. Pure
 *  read, same "hex already resolved via getHex" posture as every other
 *  hex-shape helper here; callers pass the hex record itself, not
 *  campaign/mapId/q/r. */
export function nextOpenThreatVertex(hex) {
  const threats = (hex && hex.threats) || [];
  for (const i of ENCOUNTER_VERTEX_ORDER) {
    if (!threats[i]) return i;
  }
  return null;
}

export function setHexNotes(campaign, mapId, q, r, notes) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  touchHex(m, q, r).notes = String(notes || '');
  return next;
}

// --- Rivers + lakes (direct follow-up request) -----------------------------
// A river SEGMENT lives on the one hex it crosses, addressed by the two
// edges (or edge + 'lake') it connects — not a separate top-level object,
// same "the hex owns everything about itself" posture as threats/
// geography. Continuing a river across multiple hexes (drawn as separate
// clicks per hex in the UI, shell.js) just means each hex along the way
// gets its own segment whose `from` is the mirrored edge of the PREVIOUS
// hex's `to` — see edgeNeighbor below for the mapping between "this hex's
// edge N" and "the neighboring hex's own edge for that same border."

/** Adds one river segment to a hex — `from`/`to` are each either an edge
 *  index (0-5) or the string 'lake'. No validation beyond that both ends
 *  are present (a UI mistake here is a UI bug, not bad data to defend
 *  against at this layer — same posture as setHexGeography's plain string
 *  write). `seed` (0-1) is chosen once here and stays fixed for this
 *  segment's whole life, so its rendered meander (drawers/index.js) never
 *  changes shape on a later re-render. */
export function addHexRiverSegment(campaign, mapId, q, r, from, to) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || from == null || to == null) return next;
  touchHex(m, q, r).rivers.push({ from, to, seed: Math.random() });
  return next;
}

/** Removes every river segment on this ONE hex (a simple "clear rivers
 *  here" action, Hex Detail panel) — does not touch adjacent hexes' own
 *  segments even if they visually connected to this one; a GM undoing a
 *  river through several hexes clears each hex individually, same as
 *  painting one was several individual clicks. */
export function clearHexRivers(campaign, mapId, q, r) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  touchHex(m, q, r).rivers = [];
  return next;
}

/** Removes just ONE river segment by its plain array index (direct
 *  follow-up request: "when the river icon is selected, any river lines
 *  already placed should be selectable and clicking a line should prompt
 *  to remove it") — bounds-checked no-op out of range, same "fixed-shape/
 *  plain-index addressing" convention as setHexThreat. */
export function removeHexRiverSegment(campaign, mapId, q, r, index) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  const hex = touchHex(m, q, r);
  if (index >= 0 && index < hex.rivers.length) hex.rivers.splice(index, 1);
  return next;
}

// --- Roads (direct follow-up request: "duplicates the river functionality
// using a brown line for a road that connects to locations, not lakes or
// oceans") ----------------------------------------------------------------
// Same per-hex-segment shape/posture as rivers just above; the only real
// difference lives in drawers/index.js's rendering (brown stroke, 'location'
// sentinel resolves to the hex's own center point instead of an offset lake
// blob, no ocean-mouth funnel) and shell.js's placement flow (auto-connects
// on reaching a hex with a linked Location instead of one with a lake).

/** Adds one road segment to a hex — `from`/`to` are each either an edge
 *  index (0-5) or the string 'location'. Mirrors addHexRiverSegment
 *  exactly; see its own doc comment for the general shape. */
export function addHexRoadSegment(campaign, mapId, q, r, from, to) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m || from == null || to == null) return next;
  touchHex(m, q, r).roads.push({ from, to, seed: Math.random() });
  return next;
}

/** Removes every road segment on this ONE hex — mirrors clearHexRivers. */
export function clearHexRoads(campaign, mapId, q, r) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  touchHex(m, q, r).roads = [];
  return next;
}

/** Removes just ONE road segment by its plain array index — mirrors
 *  removeHexRiverSegment. */
export function removeHexRoadSegment(campaign, mapId, q, r, index) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  const hex = touchHex(m, q, r);
  if (index >= 0 && index < hex.roads.length) hex.roads.splice(index, 1);
  return next;
}

/** Steps between two hexes (axial). */
export function hexDistance(q1, r1, q2, r2) {
  return (Math.abs(q1 - q2) + Math.abs(r1 - r2) + Math.abs(q1 + r1 - q2 - r2)) / 2;
}

/** The hexes on a straight line from one hex to another, both ends
 *  included, each next to the one before it (cube-coordinate lerp and
 *  round, nudged so a line along a border always falls the same way). */
export function hexLine(a, b) {
  const n = hexDistance(a.q, a.r, b.q, b.r);
  if (!n) return [{ q: a.q, r: a.r }];
  const ax = a.q + 1e-6; const az = a.r + 1e-6;
  const bx = b.q + 1e-6; const bz = b.r + 1e-6;
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(cubeRoundToAxial(ax + (bx - ax) * t, az + (bz - az) * t));
  }
  return out;
}

/** The edge of hex a that it shares with the hex b next to it, or null. */
export function sharedEdge(a, b) {
  for (let i = 0; i < 6; i++) {
    const nb = edgeNeighbor(a.q, a.r, i);
    if (nb.q === b.q && nb.r === b.r) return i;
  }
  return null;
}

// A road end: a border, which belongs to the two hexes either side of it
// ({ candidates: [{q, r, edge}, {q, r, edge}] }), or a hex's centre
// ({ q, r }, stored as the 'location' end).
function roadEndOptions(end) {
  if (end && Array.isArray(end.candidates)) return end.candidates.map((c) => ({ q: c.q, r: c.r, end: c.edge }));
  return end ? [{ q: end.q, r: end.r, end: 'location' }] : [];
}

/** The road segments that join two points: one per hex along the straight
 *  line between them, each from where the road comes in to where it goes
 *  out. A border end uses whichever of its two hexes gives the shorter
 *  road that never doubles back across it. [] when the two are the same
 *  point. */
export function roadPathSegments(from, to) {
  let best = null;
  for (const a of roadEndOptions(from)) {
    for (const b of roadEndOptions(to)) {
      const line = hexLine(a, b);
      const segs = [];
      let ok = true;
      for (let i = 0; i < line.length; i++) {
        const inEnd = i === 0 ? a.end : edgeNeighbor(line[i - 1].q, line[i - 1].r, sharedEdge(line[i - 1], line[i])).edge;
        const outEnd = i === line.length - 1 ? b.end : sharedEdge(line[i], line[i + 1]);
        if (inEnd === outEnd) {
          // A border end crossed straight back over, or one centre to itself.
          if (line.length > 1) { ok = false; break; }
          continue;
        }
        segs.push({ q: line[i].q, r: line[i].r, from: inEnd, to: outEnd });
      }
      if (!ok) continue;
      if (!best || segs.length < best.length) best = segs;
    }
  }
  return best || [];
}

/** Lays a road between two points (see roadPathSegments): adds each hex's
 *  segment, skipping one that hex already has either way round, so drawing
 *  the same road twice never stacks it. */
export function addHexRoad(campaign, mapId, from, to) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  for (const s of roadPathSegments(from, to)) {
    const hex = touchHex(m, s.q, s.r);
    const has = hex.roads.some((x) => (x.from === s.from && x.to === s.to) || (x.from === s.to && x.to === s.from));
    if (!has) hex.roads.push({ from: s.from, to: s.to, seed: Math.random() });
  }
  return next;
}

/** Places (or removes) this hex's lake — direct follow-up request: "for
 *  each lake, offset it from the center and fill 30% of the hex so that
 *  it is visible when a location icon is placed... The lakes must be
 *  irregular shaped blobs... Each lake should be a different shape.
 *  clicking the hex when the lake button is active should replace the
 *  current lake with a new shape." `offsetAngle`/`offsetDist` (position)
 *  and `seed` (drives the irregular blob outline itself, drawers/
 *  index.js's hexLakeSvgHtml) are rolled fresh EVERY time `present` is
 *  true — including when a lake already exists here, which is what makes
 *  a repeat click "replace with a new shape" rather than a no-op. A river
 *  segment connecting to 'lake' (domain field, not a fixed coordinate)
 *  automatically stays connected to wherever the re-rolled lake now sits
 *  — it's resolved fresh at render time, never a stored position of its
 *  own. Removing (`present: false`) does NOT clear this hex's own river
 *  segments that connect to 'lake' — they simply stop rendering their
 *  lake endpoint until a lake exists here again, same "the data GM
 *  already made stays, only what points at it changes meaning" posture as
 *  removeGalleryImage clearing a dangling thumbnailId rather than
 *  deleting the entity. */
export function setHexLake(campaign, mapId, q, r, present) {
  const next = clone(campaign);
  const m = ensure(next).maps.find((x) => x.id === mapId);
  if (!m) return next;
  const hex = touchHex(m, q, r);
  if (present) {
    hex.lake = { offsetAngle: Math.random() * 360, offsetDist: 0.16 + Math.random() * 0.12, seed: Math.random() };
  } else {
    hex.lake = null;
  }
  return next;
}

/** The 6 edge MIDPOINTS of a hex, as offsets from its own center — edge
 *  index i connects hexVertexPoints' own vertex i and vertex (i+1)%6 (so
 *  edge 0 = the upper-right border, between the top and top-right
 *  vertices; edge 1 = due-right/east; 2 = lower-right; 3 = lower-left; 4 =
 *  due-left/west; 5 = upper-left — verified against axialToPixel's own
 *  neighbor-hex positions, see EDGE_NEIGHBOR_OFFSETS below). */
export function hexEdgeMidpoints(size) {
  const verts = hexVertexPoints(size);
  return verts.map((v, i) => {
    const v2 = verts[(i + 1) % 6];
    return { x: (v.x + v2.x) / 2, y: (v.y + v2.y) / 2 };
  });
}

/** Which neighboring hex (as a {dq,dr} axial offset) sits across each of
 *  the 6 edges — numerically verified against axialToPixel's own pixel
 *  math (edge i's outward direction from center matches exactly one
 *  neighbor's own center direction), not hand-derived. Index-aligned with
 *  hexEdgeMidpoints/hexVertexPoints. */
export const EDGE_NEIGHBOR_OFFSETS = [[1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1]];

/** Given a hex and one of its own edges, returns the NEIGHBORING hex's
 *  coordinate and which of ITS OWN edges is that exact same physical
 *  border (always the opposite edge, `(edge+3)%6` — walking 3 steps
 *  around a hexagon's 6 edges always lands on the far side). This is what
 *  lets a river segment "continue" into the next hex (shell.js's
 *  data-hex-edge handler): hex A's segment ending at edge E continues as
 *  hex B's own segment STARTING at edgeNeighbor(A.q,A.r,E).edge. */
export function edgeNeighbor(q, r, edge) {
  const [dq, dr] = EDGE_NEIGHBOR_OFFSETS[edge];
  return { q: q + dq, r: r + dr, edge: (edge + 3) % 6 };
}

// --- Pure hex geometry (pointy-top, axial q/r) -----------------------------
// Standard axial-hex formulas (redblobgames.com/grids/hexagons) — pure
// coordinate math, no campaign needed, same posture as worldTracker.js's
// adjacentSectors.

const SQRT3 = Math.sqrt(3);

/** Center-to-vertex pixel radius at camera scale 1 — the one shared
 *  constant both drawers/index.js (rendering) and shell.js (click/range
 *  math) import, so the two can never drift apart. Tuned so a typical
 *  drawer-body width shows roughly a 10-hex-wide view by default. */
export const HEX_SIZE = 44;

/** The pixel center of hex (q,r) for a given hex size (center-to-vertex
 *  radius), relative to axial-origin (0,0)'s own pixel origin (0,0). */
export function axialToPixel(q, r, size) {
  return { x: size * (SQRT3 * q + (SQRT3 / 2) * r), y: size * (1.5 * r) };
}

/** The 6 vertex points of a hex, as offsets from its own center — vertex
 *  index 0 points straight up (12 o'clock), proceeding clockwise (index 1
 *  = top-right, 2 = bottom-right, 3 = bottom, 4 = bottom-left, 5 =
 *  top-left — see ENCOUNTER_VERTEX_ORDER above, which starts its own
 *  search at index 1 for exactly this reason), fixed regardless of which
 *  hex it belongs to (only the center moves). */
export function hexVertexPoints(size) {
  const points = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 90);
    points.push({ x: size * Math.cos(angle), y: size * Math.sin(angle) });
  }
  return points;
}

/** Inverts axialToPixel, rounding to the nearest real hex (cube-coordinate
 *  rounding — the standard technique for "which hex contains this pixel,"
 *  since naive q/r rounding alone lands wrong near hex edges). Used for
 *  click hit-testing: a raw click's world-pixel position -> the (q,r) hex
 *  it fell inside. */
export function pixelToAxial(x, y, size) {
  const q = ((SQRT3 / 3) * x - (1 / 3) * y) / size;
  const r = ((2 / 3) * y) / size;
  return cubeRoundToAxial(q, r);
}

function cubeRoundToAxial(q, r) {
  let x = q; let z = r; let y = -x - z;
  let rx = Math.round(x); let ry = Math.round(y); let rz = Math.round(z);
  const xDiff = Math.abs(rx - x); const yDiff = Math.abs(ry - y); const zDiff = Math.abs(rz - z);
  if (xDiff > yDiff && xDiff > zDiff) rx = -ry - rz;
  else if (yDiff > zDiff) ry = -rx - rz;
  else rz = -rx - ry;
  // Normalize away -0 (Math.round can produce it for a coordinate exactly
  // at an axis) — real callers only ever compare/store these as plain
  // integers, where -0 and 0 should read identically.
  return { q: rx || 0, r: rz || 0 };
}

// --- Random placement (direct request, 2026-12-28) ------------------------
// The Hexcrawl's Random button puts whatever tool is armed on a random hex
// in view, one that suits it: a place or encounter on land, a settlement not
// on a volcano, a Location only where the hex has none, an encounter only
// where a corner is open, paint only where the hex isn't that already.

const WET = ['water', 'ocean'];
const SETTLEMENTS = ['hamlet', 'town', 'city'];

/** A random hex from `cells` ([{q, r}], the hexes in view) that suits
 *  `tool` ({layer, key}, the armed Hexcrawl tool), or null when none does
 *  or the tool can't be placed on one hex (a river or road). A hex with
 *  terrain painted is picked before a blank one for a place, an encounter
 *  or a lake; paint goes on blank hexes first. */
export function randomHexFor(campaign, mapId, tool, cells, rng = Math.random) {
  if (!tool || !getHexMap(campaign, mapId) || !Array.isArray(cells)) return null;
  const hexes = cells.map((c) => getHex(campaign, mapId, c.q, c.r));
  const land = (h) => !WET.includes(h.geography);
  const isClear = tool.key === '__clear';
  let fits;
  let prefer = (h) => !!h.geography;
  switch (tool.layer) {
    case 'geography':
      fits = (h) => h.geography !== tool.key;
      prefer = (h) => !h.geography;
      break;
    case 'threat':
      if (tool.key === 'unknown') fits = (h) => land(h) && h.threats.some((t) => !t);
      else fits = (h) => land(h) && !h.locationEntityId && !(SETTLEMENTS.includes(tool.key) && h.geography === 'volcanic');
      break;
    case 'lake': fits = (h) => land(h) && !h.lake; break;
    case 'turf': fits = (h) => (isClear ? !!h.turfFactionId : h.turfFactionId !== tool.key); prefer = () => true; break;
    case 'body': fits = (h) => (isClear ? !!h.body : !h.body); prefer = () => true; break;
    default: return null;
  }
  const ok = hexes.filter(fits);
  const best = ok.filter(prefer);
  const pool = best.length ? best : ok;
  if (!pool.length) return null;
  const h = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  return { q: h.q, r: h.r };
}
