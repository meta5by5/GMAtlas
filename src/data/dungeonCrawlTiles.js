// dungeonCrawlTiles.js — the Dungeon Crawl module's tile catalog: the 12
// Archetypes (edge-connector layouts) of FlexTale's FlexCrawl Toolkit's
// "Dungeon" Environment, Theme Pack 01 "Dungeon Walls" (requirements/
// FlexTale/FlexTale_FlexCrawl_Toolkit.pdf, Table 6 p.40 + Tile Palette #1
// p.43 — both consulted directly, not guessed), plus three
// skins ("packs") that reuse the SAME 12 layouts with different art.
//
// Edge connectors — each Archetype's `edges` records which of its 4 sides
// (N/E/S/W) has a passage opening, at the Tile's own default "North"
// unrotated orientation. The drawn tiles follow these.
//
// Rotation: a placed Tile's STORED rotation (domain/dungeonCrawls.js's
// placeDungeonTile, always one of 0/90/180/270) is applied as a plain CSS
// transform over the WHOLE Tile at render time (an ordinary <img> for the
// `dungeon` pack, an inline <svg> for the two procedural packs) — matching
// the book's own "physically rotate the printed square card" model (p.51)
// exactly, including why it works cleanly: a Tile is square, so a 90°
// multiple rotation always realigns with its neighbors. `rotateEdges`
// (domain/dungeonCrawls.js) computes which compass edges are ACTUALLY open
// after that same rotation, for the one piece of code that cares
// (computeDungeonAppendCells — deciding which neighboring cells can accept
// the next Tile).
//
// `chamber` (a wide room vs. a narrow corridor) and `stairs` (this
// Archetype represents a Stairs Down Tile, p.39 — descends a level; V1
// only renders its distinct art, no actual multi-level map linking) are
// both PURELY cosmetic flags read by the procedural-pack SVG renderer
// (drawers/index.js's dungeonTileArtHtml) — they never affect `edges` or
// any placement/append logic.
export const DUNGEON_CRAWL_ARCHETYPES = [
  { key: 'straight-hall', label: 'Straight Hall', edges: { N: false, E: true, S: false, W: true }, chamber: false, stairs: false },
  { key: 'straight-chamber', label: 'Straight Chamber', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false },
  { key: 'l-bend', label: 'L Bend', edges: { N: true, E: false, S: false, W: true }, chamber: false, stairs: false },
  { key: 'l-bend-chamber', label: 'L Bend Chamber', edges: { N: true, E: false, S: false, W: true }, chamber: true, stairs: false },
  { key: 't-connector', label: 'T Connector', edges: { N: true, E: true, S: false, W: true }, chamber: false, stairs: false },
  { key: 't-connector-chamber', label: 'T Connector Chamber', edges: { N: true, E: true, S: false, W: true }, chamber: true, stairs: false },
  { key: 'four-way', label: 'Four-Way', edges: { N: true, E: true, S: true, W: true }, chamber: false, stairs: false },
  { key: 'four-way-chamber', label: 'Four-Way Chamber', edges: { N: true, E: true, S: true, W: true }, chamber: true, stairs: false },
  { key: 'dead-end', label: 'Dead End', edges: { N: false, E: false, S: false, W: true }, chamber: false, stairs: false },
  { key: 'dead-end-chamber', label: 'Dead End Chamber', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false },
  { key: 'straight-hall-overlap', label: 'Straight Hall w/ Overlap', edges: { N: false, E: true, S: false, W: true }, chamber: false, stairs: false },
  { key: 'stairs-down', label: 'Stairs Down', edges: { N: false, E: false, S: false, W: true }, chamber: false, stairs: true },
];

// Direct follow-up request: "start the first tile with an entrance such as
// a door, cave, or stairs" — a 13th Archetype, kept OUT of
// DUNGEON_CRAWL_ARCHETYPES' own array (never offered by pickRandomDungeon
// Archetype's uniform pick — a second "entrance" appearing mid-dungeon
// would read as a bug, not a feature) since nothing in the real FlexCrawl
// book defines an Entrance Tile at all — this is original, disclosed
// content layered on top of the real system, same posture as the `cave`/
// `forest` packs' own procedural art. shell.js's dcAppend handler forces
// this exact key (never a random one) only for the very first Tile placed
// on an empty map. One open edge (West, like Dead End) since an entrance
// is the dungeon's own outer boundary — nothing connects beyond it.
// Rendered via dungeonEntranceSvg (drawers/index.js) regardless of which
// pack is active, its icon literally reading as the user's own 3 named
// examples, one per pack: a stone doorway for `dungeon`, a jagged cave
// mouth for `cave`, a short flight of steps up to the surface for
// `forest` — so "start with an entrance" always looks right for whichever
// biome the GM picked, without needing a 4th random variant to track.
export const DUNGEON_CRAWL_ENTRANCE_ARCHETYPE = {
  key: 'entrance', label: 'Entrance', edges: { N: false, E: false, S: false, W: true }, chamber: false, stairs: false, entrance: true,
};

// Room tiles (direct request, 2026-12-07): rooms of different sizes and
// styles, adjoining rooms, terraced and balcony halls, and rooms with a clear
// job (a forge, an altar, a tomb). Kept apart from the twelve FlexCrawl
// layouts above so a map with no theme still deals those as before; a themed
// floor (data/dungeonThemes.js) deals the rooms its purpose needs as well.
// `room.kind` is 'shape' (any theme can use it) or 'purpose' (a theme names
// it in a floor's room list). Our own layouts and drawings
// (scripts/fantasy-art.mjs draws each one in both drawn tile sets).
export const DUNGEON_ROOM_ARCHETYPES = [
  // Sizes and styles
  { key: 'small-room', label: 'Small Room', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'A small room, about 20 feet across.' } },
  { key: 'long-gallery', label: 'Long Gallery', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'A long, narrow room with alcoves down both sides.' } },
  { key: 'great-hall', label: 'Great Hall', edges: { N: true, E: true, S: true, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'A huge pillared hall, open on all four sides.' } },
  { key: 'round-chamber', label: 'Round Chamber', edges: { N: true, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'A round room under a domed roof.' } },
  { key: 'adjoining-rooms', label: 'Adjoining Rooms', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'Two rooms side by side, joined by a door.' } },
  { key: 'room-suite', label: 'Suite of Rooms', edges: { N: true, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'Three small rooms that open into each other.' } },
  { key: 'terraced-hall', label: 'Terraced Hall', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'A hall that climbs in two broad terraces, with steps between them.' } },
  { key: 'balcony-hall', label: 'Balcony Hall', edges: { N: true, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'shape', note: 'A sunken hall with a balcony running around it, 10 feet up.' } },
  // Rooms with a job
  { key: 'forge', label: 'Forge and Smelter', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Furnaces, an anvil and a slag pit.' } },
  { key: 'mine-works', label: 'Mine Works', edges: { N: true, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'An ore face, cart rails and a shaft.' } },
  { key: 'altar-room', label: 'Sacrifice Altar', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'An altar on a raised step, with blood channels cut in the floor.' } },
  { key: 'prep-room', label: 'Preparation Room', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Basins, benches and robes, for getting ready for a rite.' } },
  { key: 'tomb-vault', label: 'Tomb Vault', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Stone coffins in wall niches around a central tomb.' } },
  { key: 'ossuary', label: 'Ossuary', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Walls stacked with bones and skulls.' } },
  { key: 'barracks', label: 'Barracks', edges: { N: true, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Rows of bunks and a weapon rack.' } },
  { key: 'storeroom', label: 'Storeroom', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Crates, barrels and sacks.' } },
  { key: 'prison', label: 'Prison Cells', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'A corridor lined with barred cells.' } },
  { key: 'library', label: 'Library', edges: { N: true, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Bookshelves and a reading desk.' } },
  { key: 'laboratory', label: 'Laboratory', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Work benches, bubbling vats and a summoning circle.' } },
  { key: 'cistern', label: 'Cistern', edges: { N: true, E: true, S: true, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'A deep pool with a walkway around it.' } },
  { key: 'throne-room', label: 'Throne Room', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'A throne on a dais at the end of a pillared hall.' } },
  { key: 'kitchen', label: 'Kitchen and Mess', edges: { N: false, E: true, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'A hearth, a cooking pot and long tables.' } },
  { key: 'fungus-farm', label: 'Fungus Farm', edges: { N: false, E: true, S: true, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'Raised beds of mushrooms and mould.' } },
  { key: 'lair', label: 'Lair', edges: { N: false, E: false, S: false, W: true }, chamber: true, stairs: false, room: { kind: 'purpose', note: 'A nest of bones, hide and treasure.' } },
];

// Every real connector-bearing Archetype, Entrance included — for anything
// that needs to resolve a PLACED Tile's own edges (domain/dungeonCrawls.js's
// computeDungeonAppendCells) rather than offer a random pick (which must
// stay DUNGEON_CRAWL_ARCHETYPES alone, excluding Entrance — see that
// constant's own doc comment). Using this one shared list instead of each
// call site re-concatenating its own copy keeps the two lists from ever
// drifting apart.
export const ALL_DUNGEON_CRAWL_ARCHETYPES = [DUNGEON_CRAWL_ENTRANCE_ARCHETYPE, ...DUNGEON_CRAWL_ARCHETYPES, ...DUNGEON_ROOM_ARCHETYPES];

export function findDungeonCrawlArchetype(key) {
  if (key === DUNGEON_CRAWL_ENTRANCE_ARCHETYPE.key) return DUNGEON_CRAWL_ENTRANCE_ARCHETYPE;
  return DUNGEON_CRAWL_ARCHETYPES.find((a) => a.key === key) || DUNGEON_ROOM_ARCHETYPES.find((a) => a.key === key) || null;
}

// Three Theme Pack skins of the identical 12 layouts above — direct
// follow-up request: "Make cave and forest versions of the same tile
// layouts as well."
//
// `dungeon` (kind: 'image') is our own drawn set, one picture per Archetype
// (and the Entrance), made from each one's `edges` by scripts/fantasy-art.mjs:
// `imageDir` for the map, `imageFullDir` with the GM's hidden rooms and
// secret doors for the zoomed view. Re-run the script after changing an Archetype.
// `cave` and `forest` (kind: 'procedural') are ORIGINAL, disclosed art —
// generated at render time (drawers/index.js's dungeonProceduralTileSvg)
// from each Archetype's flags. Both packs reuse
// the exact same generic SVG builder, just with different `palette`
// colors and corner-decoration glyphs, so a GM can re-skin a map between
// `cave`/`forest` (or even `dungeon`) at any time without touching a
// single placed Tile's layout.
export const DUNGEON_CRAWL_PACKS = [
  {
    key: 'dungeon', label: 'Dungeon (Stone Walls)', kind: 'image',
    imageDir: 'assets/dungeoncrawl-tiles/dungeon',
    imageFullDir: 'assets/dungeoncrawl-tiles/dungeon-full',
  },
  // Our drawn cavern set (direct request, 2026-12-07): the same layouts as
  // natural rock, made to the same standard as the stone set, with the
  // same two copies (players' and GM's). `palette` colors a merged Room.
  {
    key: 'cavern', label: 'Cavern (Natural Rock)', kind: 'image',
    imageDir: 'assets/dungeoncrawl-tiles/cavern',
    imageFullDir: 'assets/dungeoncrawl-tiles/cavern-full',
    palette: { floor: '#5a5045', wall: '#1a1612', decor: '#8b7a5c' },
  },
  {
    key: 'cave', label: 'Cave (simple)', kind: 'procedural',
    palette: { floor: '#3a3733', wall: '#15120d', decor: '#a9792e' },
  },
  {
    key: 'forest', label: 'Forest', kind: 'procedural',
    palette: { floor: '#2e3b22', wall: '#17240f', decor: '#4b3620' },
  },
];

export function findDungeonCrawlPack(key) {
  return DUNGEON_CRAWL_PACKS.find((p) => p.key === key) || DUNGEON_CRAWL_PACKS[0];
}

// Direct follow-up request: "Below the enlarged map tile picture needs to
// be a key explaining the color and number coding used in the tiles to
// represent encounter options per FlexTale." The seven kinds follow
// FlexCrawl Toolkit's Table 18 (p.82).
//
// Each kind has up to six numbered squares on a tile where it could be
// (data/dungeonContentSpots.js). The Roll content button rolls 1d6 for each
// kind: at `presentOn` or higher it is there (5-6 for obstacles, traps and
// encounters since 2026-12-06; 6 for the rest), and a second 1d6 picks the
// square, where a dot of its swatch color goes (and the kind's oracle tables
// in data/dungeonContentOracles.js say what it is). Every tile has six squares
// for every kind. Our wording.
export const DUNGEON_CONTENT_CATEGORIES = [
  { key: 'secrets', label: 'Secrets', color: 'Pink/Purple', swatch: '#c084fc', presentOn: 6, description: 'Hidden ways and rooms.' },
  { key: 'obstacles', label: 'Obstacles', color: 'Orange', swatch: '#fb923c', presentOn: 5, description: 'Something in the way: a stuck door, a gate, fallen stone.' },
  { key: 'traps', label: 'Traps', color: 'Yellow', swatch: '#facc15', presentOn: 5, description: 'A trap waiting to be sprung.' },
  { key: 'encounters', label: 'Encounters', color: 'Red', swatch: '#f87171', presentOn: 5, description: 'Someone or something is here.' },
  { key: 'rewards', label: 'Rewards', color: 'Blue/Cyan', swatch: '#38bdf8', presentOn: 6, description: 'Treasure, a clue, or something useful.' },
  { key: 'quests', label: 'Quests', color: 'Green', swatch: '#4ade80', presentOn: 6, description: 'Something that starts a quest or moves one along.' },
  { key: 'exits', label: 'Exits', color: 'White', swatch: '#f8fafc', presentOn: 6, description: 'Another way out, or a way down.' },
];

// Fallback floor/wall/decor colors for the one `kind: 'image'` pack
// (`dungeon`) whenever something needs to render WITHOUT its real photo
// art — the Entrance icon (always procedural, every pack, see above) and
// a merged multi-Tile Room (direct follow-up request: "Allow selection of
// multiple adjacent tiles and replace them with a larger tile that gives
// a bigger room" — domain/dungeonCrawls.js's mergeDungeonTilesIntoRoom;
// there is no drawing for an arbitrarily-sized merged room, so it
// always renders as a plain floor-colored rectangle regardless of pack).
// Neutral stone, close to the `dungeon` pack's own
// tiles so switching packs on a map with a merged Room never looks
// jarringly different from its ordinary Tiles.
export const DUNGEON_ROOM_FALLBACK_PALETTE = { floor: '#4a4a46', wall: '#17140f', decor: '#8a7558' };
