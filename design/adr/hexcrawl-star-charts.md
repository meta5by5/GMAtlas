# Hexcrawl star charts

**Status:** Accepted (2026-11-27)

## Context

Hexcrawl had one kind of map, a terrain map, the same in every genre. A
sci-fi campaign needs two scales: a sector's star chart (systems, planets,
nebulae, jump routes) and the surface of a world (its cities, bases and
sites). Putting a planet on a surface map, or a city on a star chart, makes
neither readable.

## Decision

- A sci-fi hex map has a kind, `map.mode`: `'surface'` (a planetary
  surface, the terrain map fantasy uses) or `'starchart'`. Fantasy maps,
  and maps from before, have no kind and behave as before
  (`isSciFiPlaces`, data/locationGroups.js, decides which campaigns ask).
- What a map takes is `locationFitsHexMap` (domain/hexcrawls.js): a star
  chart takes Locations tagged as stellar objects (`STELLAR_TAGS`: system,
  star, planet, world, moon, gas-giant, asteroid…), a surface takes any
  other Location. A sector (`#sector`, `#zone`) goes on neither.
  `setHexLocation` refuses a misfit; the Location picker offers only what
  fits; a Location created from a star chart is tagged `#system`.
- The kind can change until a Location is placed (`hexMapHasLocation`);
  then it is fixed, since what is placed depends on it.
- A star chart charts one sector, `map.sectorId`, and a sector has at most
  one star chart (`starChartForSector`). New Map in sci-fi asks the name,
  the kind and, for a star chart, an uncharted sector, or makes a sector
  Location named after the map. Surfaces are unlimited.
- A star chart's palette is its own data (data/hexcrawlIcons.js):
  space instead of terrain, space points of interest, and a Jump route
  overlay (the road's mechanics) instead of rivers, lakes and roads.

- A star chart is drawn on black with no hex fill. Its art is our own:
  transparent WebP in `assets/starchart/`, rendered by
  `scripts/starchart-art.py` (dev-only, numpy and Pillow), plus SVG points
  of interest. `src/data/starchartArt.js` lists the stars, planets and moons
  (Starforged's planet classes and star types). A hex shows the body painted
  on it (`hex.body`, `setHexBody`), else its Location's photo, else one that
  fits the Location's tags, type, biome and overview (`hexBodyArt`).

## Consequences

- `mode` and `sectorId` are additive map fields; old exports import as maps
  with no kind.
- A Location's tags decide where it can be placed, so tagging matters:
  an untagged Location reads as a place on a world.
