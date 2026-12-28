# Dungeon themes, floor plans and secrets on or off

**Status:** Accepted (2026-12-07)

## Context

A Dungeon Crawl map dealt its tiles at random from twelve layouts. Nothing
tied one tile to the next, so a floor had no purpose and no one who lived
there. The owner asked for floors that follow a theme: a main purpose, rooms
that serve it (smelters in a mine, an altar in a cult temple), and a ruling
creature with others that live off it. They also asked for a cavern tile set
and for every tile to come with and without secret doors and rooms.

## Decision

- **Themes are data.** `src/data/dungeonThemes.js` lists the themes. Each
  theme has one or more floor purposes. Each purpose names its rooms (room
  tile keys), its rules, its possible ruling creatures, and its supporting
  creatures.
- **A map stores its theme and plan.** A map gains `theme` (a key or null)
  and `floorPlan` (null, or the rolled purpose, rooms, rules, one major
  creature and three supporting ones). `rollDungeonFloorPlan` picks a purpose
  not used on the dungeon's other floors when it can. A floor made below the
  stairs keeps the theme and rolls its own plan.
- **The plan steers the deal.** `dungeonTileWeights` gives each tile a
  weight. With no theme, the twelve layouts come up as before and room tiles
  turn up now and then. On a themed floor, its own rooms come up often until
  each one is on the map, and rooms it has no use for never come up.
- **Encounters use the plan.** On a themed floor, an encounter's Who is the
  ruling creature (always in a lair or throne room, otherwise 1 time in 3) or
  one of the supporting ones. Traps and obstacles add one of the floor's rules.
- **Room tiles** (`DUNGEON_ROOM_ARCHETYPES`) sit apart from the twelve
  FlexCrawl layouts, so code that means "the twelve" still gets the twelve.
  `ALL_DUNGEON_CRAWL_ARCHETYPES` and `findDungeonCrawlArchetype` include them.
- **Secrets on or off.** A tile gains `secrets` (true or false). A tile with
  no `secrets` field, placed before this change, counts as true, since its
  GM picture always showed them. With secrets off, the zoomed view shows the
  plain picture, the Secrets kind of content never turns up, and content uses
  `DUNGEON_CONTENT_SPOTS_OPEN` (open floor squares, not hidden rooms). Turning
  secrets on or off clears the tile's rolled content. A newly dealt tile has
  secrets 1 time in 3.
- **The cavern set is drawn by `scripts/fantasy-art.mjs`** from the same
  floor and the same hidden rooms as the stone set. So one set of content
  squares fits both.

## Consequences

- Old maps and tiles load unchanged: `theme` and `floorPlan` read as null, and
  a missing `secrets` reads as on. Nothing is dropped (migration rule 5).
- Adding a theme, purpose, room or creature is a data edit. A new room tile
  also needs a floor shape and furnishings in `scripts/fantasy-art.mjs`, then
  a run of that script.
- The cavern set adds about 74 pictures (roughly 4 MB). Like the other tile
  pictures, they are not precached for offline use one by one.
