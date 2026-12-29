// hexcrawlIcons.js — the Hexcrawl map's two built-in icon sets: a
// background Geography "paint" (one per hex, fills the cell) and Threat
// markers (one per hex vertex, up to 6 per hex). Same posture as
// battlemapIcons.js/worldTrackerIcons.js — a small, genre-neutral,
// single-glyph set, data not code, so it can grow later without touching
// any domain or UI logic. A hex's third layer, the center Location icon,
// is NOT here — like Battlemap's own "token" icons, its art comes from a
// linked Cast entity's own Gallery thumbnail, not a picked glyph.

// `color` is the hex's own solid fill (direct follow-up request: "make the
// Geography background solid color") — a real, distinct hue per terrain
// type rather than a shared neutral cell background with just a faint
// glyph watermark, tuned against this app's own dark cockpit palette
// (styles/tokens.css has no light/dark toggle to account for).
// `iconArt` is our own pen-and-ink terrain (scripts/fantasy-art.mjs; water
// and ice, scripts/surface-art.mjs), drawn over the `color`. A hex's
// `geoVariant` (domain/hexcrawls.js) is picked at paint time and indexes it.
// A sci-fi campaign's surface maps show our own planet terrain instead
// (assets/surface, SURFACE_VARIANTS each).
/** Pictures per terrain in assets/surface: <key>-1.svg … */
export const SURFACE_VARIANTS = 3;
export const HEXCRAWL_GEOGRAPHY_ICONS = [
  { key: 'plains', label: 'Plains', glyph: '🌾', color: '#8a8f3a', iconArt: ['plains_1.svg', 'plains_2.svg', 'plains_3.svg', 'plains_4.svg', 'plains_5.svg', 'plains_6.svg', 'plains_7.svg', 'plains_8.svg', 'plains_9.svg', 'plains_10.svg', 'plains_11.svg'] },
  { key: 'forest', label: 'Forest', glyph: '🌲', color: '#2f5233', iconArt: ['forest_1.svg', 'forest_2.svg', 'forest_3.svg', 'forest_4.svg', 'forest_5.svg', 'forest_6.svg', 'forest_7.svg', 'forest_8.svg', 'forest_9.svg', 'forest_10.svg', 'forest_11.svg'] },
  { key: 'hills', label: 'Hills', glyph: '⛰️', color: '#7a6a3f', iconArt: ['hills_1.svg', 'hills_2.svg', 'hills_3.svg', 'hills_4.svg', 'hills_5.svg', 'hills_6.svg', 'hills_7.svg', 'hills_8.svg', 'hills_9.svg', 'hills_10.svg', 'hills_11.svg'] },
  { key: 'mountains', label: 'Mountains', glyph: '🏔️', color: '#5f6066', iconArt: ['mountains_1.svg', 'mountains_2.svg', 'mountains_3.svg', 'mountains_4.svg', 'mountains_5.svg', 'mountains_6.svg', 'mountains_7.svg', 'mountains_8.svg', 'mountains_9.svg', 'mountains_10.svg', 'mountains_11.svg'] },
  { key: 'desert', label: 'Desert', glyph: '🏜️', color: '#b8902f', iconArt: ['desert_1.svg', 'desert_2.svg', 'desert_3.svg', 'desert_4.svg', 'desert_5.svg', 'desert_6.svg', 'desert_7.svg', 'desert_8.svg', 'desert_9.svg', 'desert_10.svg', 'desert_11.svg'] },
  { key: 'swamp', label: 'Swamp / Marsh', glyph: '🥀', color: '#465c3d', iconArt: ['swamp_1.svg', 'swamp_2.svg', 'swamp_3.svg', 'swamp_4.svg', 'swamp_5.svg', 'swamp_6.svg', 'swamp_7.svg', 'swamp_8.svg', 'swamp_9.svg', 'swamp_10.svg', 'swamp_11.svg'] },
  { key: 'water', label: 'Water / Coast', glyph: '🌊', color: '#2d6a8f', iconArt: ['water_1.svg', 'water_2.svg', 'water_3.svg'] },
  { key: 'ice', label: 'Ice / Tundra', glyph: '❄️', color: '#7fa8b8', iconArt: ['ice_1.svg', 'ice_2.svg', 'ice_3.svg'] },
  { key: 'volcanic', label: 'Volcanic', glyph: '🌋', color: '#7c3626', iconArt: ['volcanic_1.svg', 'volcanic_2.svg', 'volcanic_3.svg', 'volcanic_4.svg', 'volcanic_5.svg', 'volcanic_6.svg', 'volcanic_7.svg', 'volcanic_8.svg', 'volcanic_9.svg', 'volcanic_10.svg', 'volcanic_11.svg'] },
  // 'ruins' moved to HEXCRAWL_THREAT_ICONS below (direct follow-up
  // request: "Move Ruins to an Encounter and not a geography") — a ruin
  // is a point of interest a party finds IN a hex, not the hex's own
  // whole-cell terrain, same reasoning every other Encounter already fits.
  // Direct follow-up request: "Add a sea button that will add blue ocean
  // with waves similar to the other geography graphics" — a NEW button
  // distinct from the existing generic 'water' entry above (which stays
  // as its own plain-emoji terrain choice). Uses `svgArt`,
  // an inline wave pattern (hexGeoGlyphHtml, drawers/index.js).
  {
    key: 'ocean', label: 'Ocean', glyph: '🌊', color: '#123a52',
    svgArt: '<path d="M-28,-14 Q-21,-20 -14,-14 T0,-14 T14,-14 T28,-14" stroke="#0a0a0a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      + '<path d="M-28,0 Q-21,-6 -14,0 T0,0 T14,0 T28,0" stroke="#0a0a0a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      + '<path d="M-28,14 Q-21,8 -14,14 T0,14 T14,14 T28,14" stroke="#0a0a0a" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  },
];

// A sci-fi star chart's own terrain (direct request, 2026-11-27): what a
// hex of a sector holds between its systems. Art: assets/starchart (scripts/starchart-art.py).
export const HEXCRAWL_STARCHART_GEOGRAPHY_ICONS = [
  { key: 'deep-space', artDir: 'starchart', iconArt: ['space-deep-space-1.webp', 'space-deep-space-2.webp', 'space-deep-space-3.webp'], label: 'Deep space', glyph: '🌑', color: '#10131c' },
  { key: 'nebula', artDir: 'starchart', iconArt: ['space-nebula-1.webp', 'space-nebula-2.webp', 'space-nebula-3.webp'], label: 'Nebula', glyph: '🌫️', color: '#4b2d5e' },
  { key: 'asteroid-field', artDir: 'starchart', iconArt: ['space-asteroid-field-1.webp', 'space-asteroid-field-2.webp', 'space-asteroid-field-3.webp'], label: 'Asteroid field', glyph: '🪨', color: '#4a4036' },
  { key: 'dust-cloud', artDir: 'starchart', iconArt: ['space-dust-cloud-1.webp', 'space-dust-cloud-2.webp'], label: 'Dust cloud', glyph: '☁️', color: '#5a5048' },
  { key: 'ion-storm', artDir: 'starchart', iconArt: ['space-ion-storm-1.webp', 'space-ion-storm-2.webp'], label: 'Ion storm', glyph: '⚡', color: '#25476b' },
  { key: 'gravity-well', artDir: 'starchart', iconArt: ['space-gravity-well-1.webp'], label: 'Gravity well', glyph: '🕳️', color: '#1c1c2a' },
  { key: 'rift', artDir: 'starchart', iconArt: ['space-rift-1.webp', 'space-rift-2.webp'], label: 'Rift', glyph: '💫', color: '#3a1f4d' },
];

export function findHexcrawlGeography(key) {
  return HEXCRAWL_GEOGRAPHY_ICONS.find((i) => i.key === key) || HEXCRAWL_STARCHART_GEOGRAPHY_ICONS.find((i) => i.key === key) || null;
}

// Displayed to a GM as "Encounters" (direct follow-up request — the
// palette section/Hex Detail panel headers, drawers/index.js), though the
// underlying key/field names ('threat'/hex.threats/setHexThreat/...) stay
// as-is — a display-only rename, same posture as entityTypeLabel's own
// Fantasy-genre "Bestiary" relabel elsewhere in this app.
export const HEXCRAWL_THREAT_ICONS = [
  { key: 'lair', label: 'Monster Lair', glyph: '🐉' },
  { key: 'raiders', label: 'Bandits / Raiders', glyph: '⚔️' },
  { key: 'hazard', label: 'Hazard', glyph: '⚠️' },
  { key: 'anomaly', label: 'Cursed / Anomaly', glyph: '🌀' },
  { key: 'patrol', label: 'Patrol', glyph: '🚩' },
  { key: 'ruins', label: 'Ruins', glyph: '🏛️' },
  // Direct follow-up request: "Add a town, city and keep as options in
  // locations" — settlement-scale points of interest, same posture as
  // Ruins just above (a specific thing a party finds/visits in a hex, not
  // the hex's own whole-cell terrain).
  // A Five Leagues hamlet (direct request, 2026-12-28): offered only when
  // that game is on (`ruleset`, hexLocationIconsFor below); every campaign's
  // Kind of place list has it.
  { key: 'hamlet', label: 'Hamlet', glyph: '🛖', ruleset: 'fiveleagues' },
  // Five Leagues has villages but no cities (direct request, 2026-12-28):
  // `notIn` hides a type while that game is on.
  { key: 'village', label: 'Village', glyph: '🏡', ruleset: 'fiveleagues' },
  { key: 'town', label: 'Town', glyph: '🏘️' },
  { key: 'city', label: 'City', glyph: '🏙️', notIn: 'fiveleagues' },
  { key: 'keep', label: 'Keep', glyph: '🏰' },
  // A dungeon in the hex: Hex Detail's "Put a dungeon here" fills one when
  // the hex's center is taken, linked to the dungeon's page (vertexPlaces).
  { key: 'dungeon', label: 'Dungeon', glyph: '🕳️' },
  { key: 'unknown', label: 'Unknown', glyph: '❓' },
];

// A star chart's corner points of interest. 'unknown' keeps its key, so
// the Encounter button works the same on either kind of map.
export const HEXCRAWL_STARCHART_THREAT_ICONS = [
  // Each has its own picture, assets/starchart/poi-<key>.svg.
  { key: 'pirates', label: 'Pirates / Raiders', glyph: '☠️' },
  { key: 'space-patrol', label: 'Patrol', glyph: '🚩' },
  { key: 'derelict', label: 'Derelict', glyph: '🛸' },
  { key: 'station', label: 'Station', glyph: '🛰️' },
  { key: 'beacon', label: 'Beacon', glyph: '📡' },
  { key: 'space-hazard', label: 'Hazard', glyph: '☢️' },
  { key: 'space-anomaly', label: 'Anomaly', glyph: '🌀' },
  { key: 'unknown', label: 'Unknown', glyph: '❓' },
];

/** A type picked from the Locations menu is a place: it becomes the hex's
 *  centre Location (hex.locationEntityId, with hex.locationKind the type).
 *  'unknown' is the Encounter button's, and goes in a corner as an
 *  Encounter (hex.vertexConflicts). */
export function isHexPlaceKey(key) {
  return !!key && key !== 'unknown';
}

/** The Hexcrawl Locations-menu types are also kinds of place (direct
 *  request, 2026-12-28): a Location's Kind of place can be Town, Ruins,
 *  Monster Lair..., and its hex shows that type's icon. */
export const MAP_PLACE_KINDS = HEXCRAWL_THREAT_ICONS.map((i) => i.key);

/** The kind a place kind follows for nesting, place details and wiki
 *  sections: a map type is a site, except Dungeon, which is a dungeon. */
export function basePlaceKind(kind) {
  return kind && kind !== 'dungeon' && MAP_PLACE_KINDS.includes(kind) ? 'site' : (kind || '');
}

/** The Locations-menu types this campaign offers: a type with a
 *  `ruleset` only when `isActive(ruleset)` says that game is on, and one
 *  with `notIn` only when that game is off. */
export function hexLocationIconsFor(isActive) {
  return HEXCRAWL_THREAT_ICONS.filter((i) => (!i.ruleset || isActive(i.ruleset)) && !(i.notIn && isActive(i.notIn)));
}

/** Map place kinds this campaign doesn't use (City in Five Leagues), left
 *  out of the Kind of place list unless a Location already has one. */
export function placeKindsNotOffered(isActive) {
  return new Set(HEXCRAWL_THREAT_ICONS.filter((i) => i.notIn && isActive(i.notIn)).map((i) => i.key));
}

export function findHexcrawlThreat(key) {
  return HEXCRAWL_THREAT_ICONS.find((i) => i.key === key) || HEXCRAWL_STARCHART_THREAT_ICONS.find((i) => i.key === key) || null;
}
