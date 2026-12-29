// mapArt.js — GMAtlas's own small drawings (design/GRAPHIC-DESIGN-SPEC.md 7.2):
// places and markers on maps, what stands in for a missing entity picture,
// and the emblems on faction crests. All original. Drawn by src/ui/mapArt.js
// on a 48px grid: lines take the text color, shapes marked `f` get a pale
// fill, shapes marked `k` a solid one.

const f = (d) => `<path class="f" d="${d}"/>`;
const k = (d) => `<path class="k" d="${d}"/>`;
const l = (d) => `<path d="${d}"/>`;
const dot = (x, y, r) => `<circle class="k" cx="${x}" cy="${y}" r="${r}"/>`;
const ring = (x, y, r, c = '') => `<circle${c ? ` class="${c}"` : ''} cx="${x}" cy="${y}" r="${r}"/>`;

const HOUSE = (x, y, s = 1) => f(`M${x} ${y}v${12 * s}h${14 * s}v${-12 * s}l${-7 * s} ${-8 * s}z`) + k(`M${x + 5 * s} ${y + 12 * s}v${-6 * s}h${4 * s}v${6 * s}z`);
const CAVE = f('M4 42C4 20 12 8 24 8s20 12 20 34z') + k('M15 42c0-14 3-21 9-21s9 7 9 21z');
const PAW = k('M24 24c7 0 12 6 12 11 0 6-6 6-12 5-6 1-12 1-12-5 0-5 5-11 12-11z') + [[10, 22], [19, 13], [29, 13], [38, 22]].map(([x, y]) => `<ellipse class="k" cx="${x}" cy="${y}" rx="4" ry="5.5"/>`).join('');
const SWORDS = l('M10 8l24 26M38 8L14 34') + l('M28 37l9-8M20 37l-9-8') + l('M33 33l6 7M15 33l-6 7');
const QUESTION = ring(24, 24, 19, 'f') + l('M17 19c0-9 14-9 14-1 0 6-7 6-7 11') + dot(24, 36, 2.2);

/** One drawing for both genres, or {fantasy, scifi}. */
export const MAP_ART = {
  // Places and points of interest on a surface map.
  lair: CAVE + dot(21, 31, 1.6) + dot(27, 31, 1.6),
  raiders: SWORDS,
  hazard: f('M24 5l20 36H4z') + l('M24 17v12') + dot(24, 35, 2.2),
  anomaly: l('M24 24c0-5 8-5 8 2 0 9-15 10-17-1C13 12 27 6 36 13c9 8 6 24-6 28-13 4-24-4-25-16'),
  patrol: l('M12 44V5') + f('M12 7h27l-7 8 7 9H12z'),
  ruins: { fantasy: l('M5 42h38') + f('M9 42V15l7 5v22zM21 42V28h6v14zM32 42V10h7l-2 9 2 4v19z') + l('M6 15h10M30 10h11'), scifi: f('M5 41l7-20 9 5 4-14 10 6 8 23z') + l('M12 21l4 20M25 12l3 29M18 33h20') },
  town: { fantasy: HOUSE(4, 26) + HOUSE(28, 28) + f('M18 22v20h12V22l-6-9z') + l('M24 13V5'), scifi: f('M4 40a10 10 0 0 1 20 0zM24 40a10 10 0 0 1 20 0z') + f('M15 30a9 9 0 0 1 18 0v4H15z') + l('M24 21V8M2 40h44') + dot(24, 7, 2.5) },
  city: { fantasy: f('M3 42V22h9v20zM36 42V20h9v22z') + f('M12 42V28h24v14z') + f('M18 28V12l6-8 6 8v16z') + l('M3 22v-4M12 22v-4M36 20v-4M45 20v-4') + k('M21 42v-7h6v7z'), scifi: f('M4 42a20 24 0 0 1 40 0z') + l('M2 42h44') + k('M13 42V28h5v14zM21 42V17h6v25zM30 42V25h5v17z') },
  // A hamlet: one cottage with smoke from its chimney and a small shed.
  hamlet: HOUSE(8, 29, 1.1) + HOUSE(30, 34, 0.7) + l('M3 43h42') + l('M14 20c-3-3 2-5-1-9'),
  keep: { fantasy: f('M9 43V10h6v5h5v-5h8v5h5v-5h6v33z') + k('M20 43V33c0-6 8-6 8 0v10z') + l('M16 23v4M32 23v4'), scifi: f('M4 42l6-16h28l6 16z') + f('M16 26v-9h16v9z') + l('M24 17V5M18 9h12M12 34h24') },
  // A dungeon: an arched doorway with steps going down into the dark.
  dungeon: f('M6 43V20C6 9 14 4 24 4s18 5 18 16v23z') + l('M13 43V22c0-7 5-11 11-11s11 4 11 11v21') + k('M18 24c0-4 3-6 6-6s6 2 6 6z') + l('M13 43h22M15 37h18M17 31h14') + l('M2 43h44'),
  unknown: QUESTION,
  // Five Leagues' Location kinds.
  settlement: HOUSE(4, 26) + HOUSE(28, 28) + f('M18 22v20h12V22l-6-9z'),
  'enemy-camp': f('M24 8L5 41h38z') + k('M24 20l-8 21h16z') + l('M24 8l4-5M24 8l-4-5'),
  'enemy-hideout': CAVE,
  delve: f('M6 43V15C6 4 42 4 42 15v28z') + l('M13 22h22M13 29h22M13 36h22M13 43h22') + l('M13 15v28M35 15v28'),
  'monster-lair': PAW,
  unexplored: f('M5 10l12-4 14 5 12-5v32l-12 4-14-5-12 5z') + l('M17 6v31M31 11v31') + l('M22 18l4 4M26 18l-4 4'),
  // More kinds of place, for Location placeholders (data/placeholders.js).
  village: HOUSE(4, 28) + HOUSE(28, 30) + l('M2 42h44'),
  temple: f('M4 18L24 5l20 13z') + l('M4 18h40M8 22v16M16 22v16M32 22v16M40 22v16M4 42h40M6 38h36'),
  tower: f('M16 44V14h16v30z') + f('M13 14l11-10 11 10z') + k('M21 44v-7c0-4 6-4 6 0v7z') + l('M22 22h4M22 29h4M8 44h32'),
  port: l('M24 6v30M14 14h20M8 26c0 10 7 14 16 14s16-4 16-14') + ring(24, 6, 3) + l('M2 44q5-4 11 0t11 0 11 0 11 0'),
  station: ring(24, 24, 7, 'f') + f('M3 21h14v6H3zM31 21h14v6H31z') + l('M24 17V5M24 31v12M19 5h10M19 43h10'),
  derelict: f('M6 30L30 8l6 6-8 4 8 6-24 16z') + l('M30 8l12 12M20 36l-4 6M12 20l-6-4'),
  beacon: l('M24 44V22M16 44h16M18 32h12') + dot(24, 18, 3.5) + l('M15 9a13 13 0 0 0 0 18M33 9a13 13 0 0 1 0 18M10 4a20 20 0 0 0 0 28M38 4a20 20 0 0 1 0 28'),
  realm: ring(24, 24, 19, 'f') + l('M5 24h38M24 5c-8 10-8 28 0 38M24 5c8 10 8 28 0 38M9 13h30M9 35h30'),
  hex: f('M24 4l18 10v20L24 44 6 34V14z') + dot(24, 24, 3),
  // Battlemap markers.
  door: f('M12 44V5h24v39z') + l('M7 44h34') + dot(31, 25, 2.2),
  cover: f('M24 4l17 6v13c0 11-7 17-17 21C14 40 7 34 7 23V10z') + l('M24 4v40M7 20h34'),
  terminal: f('M5 8h38v25H5z') + l('M12 15l6 5-6 5M22 26h10M17 42h14M24 33v9'),
  crate: f('M6 14l18-8 18 8v21l-18 8-18-8z') + l('M6 14l18 8 18-8M24 22v21M15 10l18 8'),
  ladder: l('M14 4v40M34 4v40M14 11h20M14 20h20M14 29h20M14 38h20'),
  wreckage: f('M24 3l5 12 12-6-5 12 10 5-12 4 4 13-11-7-6 10-3-12-13 3 7-10-9-8 12-1z'),
  extraction: f('M24 3c8 7 10 16 8 27H16C14 19 16 10 24 3z') + f('M16 22l-8 9 1 8 8-7M32 22l8 9-1 8-8-7') + ring(24, 18, 3.5) + l('M20 36v7M28 36v7M24 36v9'),
  alarm: f('M11 37V24a13 13 0 0 1 26 0v13z') + l('M6 43h36M11 37h26M24 4v3M6 11l3 3M42 11l-3 3') + dot(24, 27, 3.5),
  objective: f('M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z'),
  note: f('M10 4h20l9 9v31H10z') + l('M30 4v9h9M17 22h15M17 29h15M17 36h9'),
  // The World Tracker's sectors.
  home_base: f('M6 24L24 7l18 17v18H6z') + k('M20 42V30h8v12z'),
  resource_node: f('M24 4l16 14-16 26L8 18z') + l('M8 18h32M18 18l6 26M30 18l-6 26M18 18l6-14M30 18l-6-14'),
  alien_site: f('M24 4c12 0 16 9 13 19-2 9-8 20-13 20S13 32 11 23C8 13 12 4 24 4z') + k('M13 20c5 0 8 3 9 7-5 0-8-2-9-7zM35 20c-5 0-8 3-9 7 5 0 8-2 9-7z'),
  enemy_camp: f('M24 8L5 41h38z') + k('M24 20l-8 21h16z'),
  milestone_site: f('M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z'),
  // Dungeon dressing.
  'secret-door': f('M12 44V5h24v39z') + l('M24 12v25M17 18h14M17 30h14'),
  portcullis: f('M8 44V18C8 2 40 2 40 18v26') + l('M16 10v34M24 6v38M32 10v34M8 22h32M8 33h32'),
  'stairs-up': f('M5 42h38V8h-9v8h-9v8h-10v9H5z') + l('M9 23V9M4 14l5-5 5 5'),
  'stairs-down': f('M5 42h38V8h-9v8h-9v8h-10v9H5z') + l('M9 6v14M4 15l5 5 5-5'),
  pillar: ring(24, 24, 19, 'f') + ring(24, 24, 11) + dot(24, 24, 3),
  'tree-trunk': ring(24, 24, 18, 'f') + ring(24, 24, 11) + ring(24, 24, 5) + l('M6 24H2M42 24h4M24 6V2M24 42v4'),
  chest: f('M5 22C5 8 43 8 43 22v19H5z') + l('M5 24h38M13 13v28M35 13v28') + k('M20 20h8v10h-8z'),
  campfire: f('M24 4c3 8 12 12 12 22a12 12 0 0 1-24 0c0-6 4-8 5-13 3 2 4 4 4 7 3-4 4-9 3-16z') + l('M8 44l32-7M40 44L8 37'),
  // Overlays.
  river: l('M8 5c18 7 0 14 14 20s2 12 18 18') + l('M20 4c16 8 2 14 14 19s4 10 12 12'),
  lake: f('M6 26c0-12 12-11 18-14s18 3 18 14-8 14-18 12S6 36 6 26z') + l('M14 25q4-4 8 0t8 0M18 32q4-4 8 0'),
  road: l('M16 44L21 5M32 44L27 5') + l('M24 8v5M24 19v6M24 32v8'),
  // Terrain, small enough for a menu.
  plains: l('M4 36h40M10 36q-1-9-5-12M12 36V21M14 36q1-9 5-13M30 36q-1-9-5-12M32 36V21M34 36q1-9 5-13'),
  forest: f('M14 6L4 24h6L3 36h22l-7-12h6z') + f('M34 12l-9 15h5l-6 11h21l-6-11h5z') + l('M14 36v7M34 38v5'),
  hills: f('M2 38c4-18 18-18 24 0z') + f('M20 38c4-24 20-24 26 0z'),
  mountains: f('M2 42L18 9l16 33z') + f('M25 24l7-11 14 29H34z') + l('M13 20l5 5 5-5'),
  desert: ring(35, 12, 6, 'f') + l('M3 30q10-11 21 0t21 0M3 40q10-11 21 0t21 0'),
  swamp: l('M4 40q5-5 10 0t10 0 10 0 10 0M14 34V16M24 34V10M34 34V18') + k('M12 10h4v8h-4zM22 4h4v8h-4zM32 12h4v8h-4z'),
  water: l('M4 16q5-7 10 0t10 0 10 0 10 0M4 26q5-7 10 0t10 0 10 0 10 0M4 36q5-7 10 0t10 0 10 0 10 0'),
  ice: l('M24 3v42M6 13l36 22M42 13L6 35') + l('M18 7l6 6 6-6M18 41l6-6 6 6M6 21l8-3-1-8M42 27l-8 3 1 8M42 21l-8-3 1-8M6 27l8 3-1 8'),
  volcanic: f('M3 43l15-25h12l15 25z') + l('M18 18q6 6 12 0M22 12q-4-4 0-8M28 12q4-4 0-9') + k('M22 22l-3 10 5 3 3-6-1-8z'),
  ocean: f('M3 34C3 14 22 4 34 14c5 5 3 12-3 12-5 0-6-6-2-7-9-3-13 8-5 13 6 4 14 2 21 2') + l('M3 42q5-5 10 0t10 0 10 0 10 0'),
  // What stands in for an entity with no picture.
  'type-npc': ring(24, 16, 9, 'f') + f('M6 44c0-12 8-17 18-17s18 5 18 17z'),
  'type-location': f('M24 45C13 32 9 25 9 18a15 15 0 0 1 30 0c0 7-4 14-15 27z') + ring(24, 18, 5.5),
  'type-faction': { fantasy: l('M11 45V4') + f('M11 6h28v24l-8-5-6 6-6-6-8 5z') + ring(25, 16, 4), scifi: f('M24 3l18 10v22L24 45 6 35V13z') + f('M24 13l9 5v12l-9 5-9-5V18z') },
  'type-asset': { fantasy: f('M5 14h34v16H5z') + l('M39 24h7M14 14v16M30 14v16') + ring(14, 36, 7, 'f') + ring(34, 36, 7, 'f'), scifi: f('M24 3c7 8 9 17 8 28H16C15 20 17 11 24 3z') + f('M16 22L5 35v6l12-5M32 22l11 13v6l-12-5') + l('M20 37v7M28 37v7') + ring(24, 18, 3.5) },
  'type-lore': { fantasy: f('M24 12C18 7 11 7 4 9v30c7-2 14-2 20 3 6-5 13-5 20-3V9c-7-2-14-2-20 3z') + l('M24 12v30M10 18l8 1M10 26l8 1M30 19l8-1M30 27l8-1'), scifi: f('M8 5h32v38H8z') + l('M15 14h18M15 22h18M15 30h10') + dot(33, 33, 3) },
  'type-item': { fantasy: f('M17 14h14c9 7 13 15 13 21 0 7-5 9-20 9S4 42 4 35c0-6 4-14 13-21z') + l('M15 14h18M18 13L14 4h20l-4 9'), scifi: f('M6 14l18-9 18 9v21l-18 9-18-9z') + l('M6 14l18 9 18-9M24 23v21') },
  'type-conflict': SWORDS,
  'type-lifeform': PAW,
  'type-faction-conflict': f('M4 8l16 4v10c0 8-4 12-9 14C6 33 3 28 3 20z') + f('M44 8l-16 4v10c0 8 4 12 9 14 5-3 8-8 8-16z') + l('M24 8l-3 10 6 6-3 8 2 10'),
};

// Faction emblems, one solid shape each, on a 48px grid.
export const EMBLEMS = {
  fantasy: [
    'M22 4h4v26h8v4h-8v10h-4V34h-8v-4h8z', // sword
    'M11 44V14h5v5h4v-5h8v5h4v-5h5v30z', // tower
    'M6 38V14l10 9 8-15 8 15 10-9v24z', // crown
    'M24 4l5 14h15l-12 9 5 15-13-9-13 9 5-15L4 18h15z', // star
    'M33 6a18 18 0 1 0 9 29A21 21 0 0 1 33 6z', // moon
    'M24 3c4 9 13 14 13 25a13 13 0 0 1-26 0c0-7 5-10 6-16 3 3 4 5 4 9 3-5 4-11 3-18z', // flame
    'M24 4L8 24h8L6 36h15v9h6v-9h15L32 24h8z', // tree
    'M4 42L18 12l8 14 6-8 12 24z', // mountain
    'M12 6h24v14c0 8-4 12-9 13v6h7v5H14v-5h7v-6c-5-1-9-5-9-13z', // chalice
    'M15 4a11 11 0 0 1 9 17l3 3v5h5v5h5v9h-8L17 25A11 11 0 1 1 15 4zm-3 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', // key
    'M8 6h32v14H27v24h-6V20H8z', // hammer
    'M24 44C10 34 4 26 4 17 4 5 19 3 24 14 29 3 44 5 44 17c0 9-6 17-20 27z', // heart
  ],
  scifi: [
    'M24 4l20 18v10L24 14 4 32V22zM24 22l14 13v9L24 31 10 44v-9z', // chevrons
    'M24 3l18 10v22L24 45 6 35V13zm0 10l-9 5v12l9 5 9-5V18z', // hex ring
    'M28 3L9 27h12l-3 18 21-27H27z', // bolt
    'M24 4l5 14h15l-12 9 5 15-13-9-13 9 5-15L4 18h15z', // star
    'M24 3l8 18-8-5-8 5zM4 28l16-4 2 20-7-9zM44 28l-16-4-2 20 7-9z', // three wings
    'M24 4a20 20 0 1 0 0 40 20 20 0 0 0 0-40zm0 8a12 12 0 1 1 0 24 12 12 0 0 1 0-24zm0 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', // target
    'M20 4h8v16h16v8H28v16h-8V28H4v-8h16z', // cross
    'M24 4l20 36H4zm0 15l-7 13h14z', // delta
    'M4 6h12v36H4zM32 6h12v36H32zM20 18h8v12h-8z', // gate
    'M24 4l20 20-20 20L4 24zm0 10L14 24l10 10 10-10z', // diamond
    'M6 38C6 18 18 6 42 6 40 30 28 42 8 42l14-16z', // comet
    'M24 14a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM2 22h9v4H2zM37 22h9v4h-9zM22 2h4v9h-4zM22 37h4v9h-4z', // reticle
  ],
};
