# Place details by place kind, and site themes

**Status:** Accepted (2026-12-08)

## Context

A Location showed the same details whatever it was. A room in a dungeon
showed fantasy settlement fields (settlement type, authority, trade), and
its oracles rolled from general tables, so a crypt room could smell of a
market. Making a room page also left it with no parent when its floor and
dungeon had no pages yet. The owner asked for:

- parent pages made when room pages are made or linked;
- details, and the oracles behind them, filtered by the kind of place
  (room, floor, site, region and so on);
- rolled details that fit where the place is: a room fits its site, and
  fits its floor's theme;
- sites with a theme that shapes their floors, rooms, senses, encounters,
  treasure, scatter and story hooks.

## Decision

- **One list of place details** (`src/data/placeDetails.js`
  `PLACE_DETAIL_FIELDS`). Each detail names the place kinds it fits (`''`
  means no kind set) and, if needed, the genres. The entity record's Place
  details card and the wiki page both read it, so they always agree.
  - A room: what it's for, feature, scatter, treasure, senses, story hook.
  - A floor or level: what it's for, who rules it, senses, story hook.
  - A site, dungeon or building: theme, senses, story hook (a site also
    gets the fantasy settlement details).
  - No kind, a region or a hex: the fantasy settlement and realm details,
    senses, and regional faction activity.
- **Themes are the Dungeon Crawl themes.** A site stores `siteTheme` (a
  theme key). `SITE_THEME_DETAILS` gives each theme its own sights, smells,
  sounds, room features, scatter, treasure and story hooks.
  `GENERIC_PLACE_DETAILS` covers places with no theme.
- **A place finds its theme by walking up** (`domain/placeDetails.js`
  `placeTheme`). The order is:
  1. a dungeon map bound to the place (as the dungeon, a floor or a room);
  2. the place's own `siteTheme`;
  3. the place it sits inside, and so on up.

  So a room in a crypt rolls crypt details.
- **A floor's plan feeds its details.** A floor's purpose and ruler come
  from its map's floor plan. A room's purpose comes from the plan's room for
  that tile.
- **The theme and the map stay in step.** Setting a site's theme also sets
  it on the dungeon maps bound to it, and they roll new floor plans.
  Linking a themed site to a map with no theme gives the map that theme.
- **Story hooks tie to the story.** When the campaign has active threads, a
  rolled hook names one of them ("Ties to: …").
- **Tile content uses the theme too.** On a themed floor, half of all
  rewards and quest starts come from the theme's treasure and hooks
  (encounters already used the theme).
- **Parents are made on demand.**
  - A room page makes its floor page, and a floor page makes its dungeon
    page, when they are missing.
  - A Battlemap floor page makes its building page.
  - New pages fill in their empty details.
- **Senses keep their old write-back.** A sense rolled from an oracle table
  still writes a hand edit back to that table entry. A sense rolled from a
  theme has no table entry to write back to.

## Consequences

- The fantasy "Location Details" card and the "Story and senses" card are
  replaced by one Place details card with the place kind, the theme and a
  "Fill in empty details" button.
- Stored details that no longer fit a place's kind stay in the record but
  are not shown (migration rule 5). Changing the kind back shows them again.
- Adding a theme's details, or a new detail, is a data edit.
- Themes are fantasy dungeon themes for now. Settlement or sci-fi site
  themes would be new entries in the same two lists.
