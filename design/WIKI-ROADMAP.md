# Campaign Wiki & Journal — Roadmap

**Status:** In progress. W0 was signed off, and W1 and W2 were built on
2026-11-08. D1 (connect Google Drive) was built on 2026-11-24
(design/adr/google-drive.md). W3 was built on 2026-12-07, W4 on 2026-12-08,
W5 on 2026-12-09 and W6 on 2026-12-10, which completes the wiki phases.
D2–D4 are still a proposal.

**Source:** `design/onetimecmd.md`. That file holds the requested scope and a
Claude chat's recommendations and build prompt.

**What this file does:** it maps that brief onto GMAtlas as the app actually
stands. It keeps the brief's goals and acceptance criteria. Where the brief
assumes architecture GMAtlas doesn't have, this file replaces it:
- Firebase or Firestore;
- a separate storage adapter;
- entity and link collections;
- D1 full-text search;
- MiniSearch;
- a Worker that holds Drive tokens.

Phases are W0–W6 for the wiki and D1–D4 for Google Drive. Each phase ends
with a review stop, as the brief asks.

## 1. The goal

A campaign wiki. Every entity, hex, dungeon, room, building and journal entry
can be read as a page, linked to the others, and reached from its place on a
map. The wiki, the maps and the journal are views of the same data, not three
systems kept in step.

## 2. Recon: what GMAtlas already has (the brief's Phase 0)

| Brief asks for | Already in GMAtlas | Gap |
|---|---|---|
| One graph of entities | `campaign.entities.items`, with types `npc, location, faction, asset, lore, item, conflict (Encounter), lifeform` (`domain/entities.js`) | No dungeon, room, building or floor types (see decision 3.3) |
| Typed links | `entity.relationships[]` `{to, label, type, strength}`, mirrored on both ends. Types: `linked, member_of, owns, controls, located_at, contains, allied_with, rival_of, bond, involves` | No `mentions` or `connects_to` type; no flag for links read from text |
| Nesting (parentId) | `located_at` / `contains` auto-mirror; `getContainingLocation` / `getContainedLocations` walk the location tree | Only locations nest; no breadcrumb or child list in the UI |
| `[[wikilinks]]` | `@Name` / `@[Multi Word]` / `@[label\|Name]` / `@[Title#12]` mentions with autocomplete (`ui/mentionEditor.js`). They resolve to an entity, then a document, then a map (`findByName`, `findDocumentTabByTitle`, `mapMentions.js`) | No `[[ ]]` syntax; no red link for a name that resolves to nothing |
| Backlinks | `linkMentions` links co-mentioned entities to each other ("appears with"), not to the page that mentions them | No "what mentions this" list; nothing records that a journal entry mentions an entity |
| Rename propagation | none | Mentions are by name, so renaming an entity silently breaks every `@[Old Name]` |
| Body / GM notes / player-known | `overview` (GM text), `revealed` (player-known text), per-type fields, statblocks | No GM-only blocks inside a text; no Player View |
| Hex binding | `setHexLocation(map,q,r,entityId)`, hex notes, threats, vertex Encounters (`domain/hexcrawls.js`) | Hex → page → back to hex isn't one loop |
| Dungeons → levels → rooms | Dungeon Crawl maps bound to a location (`setDungeonMapLocation`), floors via stairs (`listDungeonFloors`), merged rooms, tile notes (`domain/dungeonCrawls.js`) | A room or tile can't point to an entity; no page per room |
| Buildings → floors | none as a map; Battlemap icons can carry `entityId` (`domain/battlemaps.js`) | No building or floor structure |
| Journal | `campaign.journal[]` `{id, createdAt, source, text, isHtml}`; Composer scenes have scene numbers; the campaign timeline exists (`encounters.js campaignTimeline`) | No session number, in-world date or attendees on an entry; no per-entity session history |
| Search, quick switcher | `domain/search.js universalSearch` over entities, documents and more (client-side, zero-dep) | No Ctrl/Cmd+K switcher; no "recently viewed" |
| Graph view | `domain/graph.js` (whole campaign, force layout) | No neighbourhood view (depth 1–2) of one entity |
| Import / export JSON | `store.export()` / `import()`, lossless | No markdown export |
| Storage adapter, D1, sync | **store.js is the only persistence module** (rule 2). S2 sync already sends field-level ops to D1, sealed with the campaign key (`syncOps.js`) | **Nothing to build.** The brief's adapter already exists in the shape the rules require |

## 3. Decisions (the brief vs. the Constitution)

### 3.1 No new storage layer
The brief's `StorageAdapter`, separate `entities` / `links` collections and
SQL tables would break rule 1 (one campaign document) and rule 2 (only
`store.js` touches persistence). They aren't needed:
- the wiki reads and writes the existing document through `store.update()`;
- multi-device sync already rides S2's ops.

### 3.2 Links stay on the entity; backlinks are computed
Relationships stay where they are. "What mentions this" is not stored. A new
pure `domain/wiki.js` derives it by scanning the texts that can hold mentions:
- entity fields;
- journal entries;
- Composer scenes;
- hex and tile notes.

A stored "inferred" link would go stale with every edit. A derived index
can't, and it costs nothing to sync. It is built once per render, memoised on
the document's identity.

### 3.3 Dungeons, rooms, buildings and floors are Locations, not new types
Each is a `location` entity with a **place kind**, a new field:
`realm | region | hex | site | building | dungeon | floor | level | room | other`,
plus the Hexcrawl Locations-menu types (`lair | raiders | hazard | anomaly |
patrol | ruins | town | city | keep | unknown`, `MAP_PLACE_KINDS` in
data/hexcrawlIcons.js). A map type nests, and has the details and wiki
sections of, a site (`basePlaceKind`; Dungeon stays a dungeon). A Location
placed on a hex as a type takes that kind (unless it has another; a hex
page's `hex` gives way), and its kind, when a map type, picks its hex icon.
- Nesting uses the existing `located_at` / `contains`.
- The fantasy and sci-fi terms come from the genre pack, as
  `LOCATION_HIERARCHY_TERMS` already does.

This keeps every location feature working for them (WHERE, sensory fields,
proximity, faction presence) and avoids a schema type explosion. `event` and
`journal_entry` stay what they are: Encounters, scenes and journal entries.

### 3.4 Link syntax: `[[ ]]` as another way to type a mention
Typing `[[Name]]` or `[[Name|shown text]]` becomes the same mention node as
`@[Name]` / `@[shown text|Name]`. Both syntaxes are accepted and stored the
same way, so nothing existing changes meaning. (Note: the brief puts the
display text second, `[[Name|display]]`; GMAtlas's `@[...]` puts the label
first. The parser handles each in its own order.)

### 3.5 Mentions keep resolving by name; renames rewrite them
Switching mentions to ids would touch every stored text and every export
(rule 5). Instead, a rename rewrites `@[Old]` / `[[Old]]` to the new name
everywhere, in one `store.update()`. The old name is kept as an **alias**
(`entity.aliases[]`, new), so text written elsewhere or imported later still
resolves. A failed write rolls back like any other.

### 3.6 Player View is a lens, not a second copy
In the Entity Editor, `overview` is "What the party knows" and `revealed` is
"Revealed / hidden (GM)": secrets, twists, true motives. So a toggle in the
wiki shows, for entities set to `'players'`:
- `overview`, minus its `:::gm … :::` blocks;
- links in it only to pages that are themselves shared;
- a short whitelist of public infobox facts.

It hides:
- `revealed`, every other GM field, aliases and relationship notes;
- backlinks and sessions;
- entities marked GM-only (`visibility: 'gm'`, the default, which matches
  today, where nothing is shown to players).

One pure function, `playerSafe(campaign, entityId)`, is the only way any
player-facing output is made. That covers the Player View, markdown export,
Drive sharing (D4) and later S5 tables. It is built from a whitelist, so a
GM field added later stays hidden until it's named there. A test scans its
output for GM text.

(An earlier draft of this decision had `overview` and `revealed` the wrong
way round. W2 follows the Entity Editor's labels.)

**Public (W7, built 2026-12-27).** A third visibility, `'public'`: players
see the page as for `'players'`, and every signed-in user can read its
`playerSafe` copy for the `public` audience under the wiki's **Active
Campaigns**, grouped by GM. That copy names and links only other Public
pages. See design/adr/public-wiki.md.

### 3.7 Search stays client-side and zero-dependency
D1's FTS5 can't help: synced text reaches the server sealed with the campaign
key, so the server can't read it. MiniSearch would be the app's second
runtime dependency. `universalSearch` is extended instead:
- aliases;
- page bodies;
- tags.

A token index is added only if a large campaign measures slow.

## 4. Phases

Every phase does the same three things, in the usual order:
- lands its pure domain logic with tests in `tests/domain.test.js` first;
- then a thin view;
- then a jsdom smoke run of the built bundle.

Each phase ends at a review stop.

### W0 — Recon sign-off
Section 2 and the decisions in section 3. **Stop: confirm 3.3–3.6 before
any schema change.**

### W1 — Model additions (schema, migration) — built 2026-11-08
Built as written below, plus three things:
- `unresolvedLinks` (the red links) and a "here" list on a place's page
  (who and what is located there);
- `rewriteLinks` is exported on its own;
- the Entity Editor's name field already renames through
  `renameEntityEverywhere`.

The text sources scanned are:
- entity fields;
- journal;
- scenes;
- the Composer;
- threads;
- Guide docs;
- text documents;
- hex, tile and battlemap notes.

`setDungeonRoomLocation` came later, with W3.

- `entity.aliases[]`, `entity.visibility` (`'gm'` default),
  `entity.placeKind` (locations only). All are optional; old documents are
  untouched until edited (rule 5).
- New relationship types `connects_to` (doors, passages, stairs) and
  `appears_in`, with labels and the target-type rules.
- `domain/wiki.js`, all pure:
  - `pageFor(campaign, id)` gives the infobox fields by type, breadcrumb,
    children and relations grouped by type;
  - `mentionIndex(campaign)` gives mentions by entity, with the source
    (entity field, journal entry, scene, hex, tile);
  - `resolveLink(campaign, name)` checks names, then aliases, then documents,
    then maps;
  - `renameEntityEverywhere(campaign, id, newName)`.
- `[[ ]]` parsing beside `parseMentions` (entities.js) and
  `parseDocumentMentions` (documents.js).
- Tests: link parsing (both syntaxes, labels, page anchors), alias
  resolution, rename propagation through every text source, mention index,
  and an export → import round trip with the new fields.

### W2 — Wiki pages — built 2026-11-08
Built as written below, with these specifics:
- **The Wiki panel** (📜, in the edge nav like Cast, not gateable) lists
  every page by type. You can search names, aliases and tags and filter by
  type. It shows a 👁 badge on pages shared with players, a count of what
  links to each page, and a Red links list.
- **Entity tabs** gain 📖 Read and ✎ Edit. Following a link from a page or
  the Wiki panel opens the next page in Read mode.
- **"Linked from"** is grouped by where the link lives: pages, journal,
  scenes, Guide, maps and so on. Journal, Guide and map sources open where
  they are.
- **The red-link type picker** is an inline row of type buttons, not the
  text prompt.
- **Page settings** (aliases, visibility, place kind) sit at the foot of the
  page in the GM view.
- **Player View** is one switch, shared by the Wiki panel and every page.
- **Wiki is a plugin** (`GATEABLE_MODULES`), on by default for every
  profile. A profile saved before it existed counts as on.
- **The portal page** (direct request, 2026-11-08). The Wiki nav button opens
  the wiki as a portal page, `#/wiki` and `#/wiki/<entity id>`
  (`ui/portal/wiki.js`). On the hosted app, the Worker redirects `/wiki` to
  `/#/wiki`. It shows the campaign open on this device, or a notice when
  that campaign's profile has the Wiki off.
  - A page there is the same Read view.
  - Page links stay in the portal.
  - ✎ Edit shows the Entity Editor's own form in the page, an Encounter
    record's Encounter form included (direct request, 2026-12-11). Its
    events run through the campaign's own handlers (`shell.js`
    `dispatchWikiEditorEvent`), so an edit there is an edit in the Entity
    Editor. The GM stays in the wiki until Done, Read or Back to campaign. A
    page made from a red link opens in that form too.
  - Journal, Guide and map sources go back to the campaign.
  - The in-campaign Wiki panel still renders wherever a profile puts it in
    a Storyboard position.
- **Left nav and full record** (direct request, 2026-11-09).
  - The portal wiki has a left-hand menu of every top-level section: All
    pages, one per entity type (with counts, `#/wiki/section/<type>`), and
    Red links (GM only). On a page it adds "On this page", listing the
    page's sections and each record card. On a phone the menu becomes a
    scrolling strip of chips.
  - A page shows the entity's record as cards: Basics, the type's own
    sections, and each active statblock (with its weapons, items and
    attacks).
  - Revised 2026-12-08 (direct request): a page shows only what the entity
    record shows. Only fields that are filled in appear, and a section with
    none is left out. A field or section that doesn't fit the genre stays
    hidden even when it holds data. The data is kept, just not shown.
    Fields the record doesn't show never appear: there is no "Other fields"
    section and no `{none}` placeholder.
  - Which fields each type shows is data: `data/wikiRecordFields.js`. Each
    section or field can carry the same rules the record's cards use:
    `genres`, `notGenres`, `tags` (e.g. World) and `notTags` (e.g. system,
    star). `domain/wiki.js recordSections()` builds it; the infobox uses
    the same filter; Player View gets the same cards cut to the player
    whitelist.
  - Who can see a page is a GM only / Players switch, shown both on the
    entity record (beside a Wiki page button) and under the page's title.
  - **VitePress was considered and not adopted.** It builds a static site
    from Markdown files at build time with Vue and Vite. Wiki content lives
    in each browser's campaign document (encrypted when synced), so there
    is nothing for a build to read, and it would add a second toolset to a
    zero-dependency app. Its useful ideas (left sidebar, per-page outline,
    templated record layout) are built here instead.
- **The views** live in `ui/drawers/wiki.js`. The pure parts (GM blocks, `[[ ]]` →
  `@[ ]` display, `unlinkHidden`, `playerSafe`, `wikiIndex`) are in
  `domain/wiki.js`.

The original plan:
- A **Wiki** drawer panel, dispatched through `drawers/index.js` like every
  other panel. Each page is an entity tab: the 2026-11-08 one-tab-per-entity
  work, with a Read/Edit switch.
- The Read view has:
  - long-form typography;
  - an infobox;
  - a breadcrumb (location parent chain);
  - children;
  - "Linked from", grouped by relation and by source;
  - "Appears in sessions".
- Edit is the existing Entity Editor.
- Red links: an unresolved `[[Name]]` or `@[Name]` is shown in red. One
  click creates the page, with its type picked by the existing inline prompt
  (never `window.prompt`).
- `:::gm … :::` blocks are drawn as a shaded GM box. The Player View toggle
  sits in the page header.
- Mobile widths: one column, with the infobox above the body.
- Acceptance:
  - create an NPC, mention it in a journal entry and a room's notes, and both
    appear in its "Linked from";
  - rename it, and every link still resolves and shows the new name.

### W3 — Map binding — built 2026-12-07
Built as written below. The pure logic is in `domain/mapPlaces.js`. Specifics:
- **Pages.** "Make a page" on a hex, a dungeon floor, a room or tile, or a
  Battlemap floor creates a Location with the right place kind and puts it
  inside its parent (the dungeon, the floor, the building). "Link a
  Location" uses an existing one instead.
- **What holds the link.** The map holds it:
  - a hex: `hex.locationEntityId`;
  - a dungeon: `map.locationEntityId` on every floor;
  - a dungeon floor: `map.levelEntityId`;
  - a dungeon room or tile: `tile.locationEntityId` (a merged Room keeps it
    on its top-left tile);
  - a building: `map.locationEntityId` on every floor;
  - a building floor: `map.floorEntityId`.
- **On the map.** A page's "On the map" section is worked out from the maps
  (`mapPlacesFor`), never stored on the page. Each spot has Show on map,
  which opens the map with the hex or tile selected. A hex also shows a
  small map of itself and its six neighbours, and its notes. This section is
  GM only.
- **Here.** The hex, room and Battlemap floor panels list who and what is
  located there (`entitiesHere`).
- **Stairs.** When two dungeon floors joined by stairs both have pages,
  their pages get a `connects_to` link. A floor made below the stairs of a
  floor with a page gets a page too.
- **Buildings.** A Battlemap floor is its own map. "+ Floor" adds one above
  the top floor; a floor switcher appears once there are two.
- **Dungeons in hexes** (added 2026-12-08). Hex Detail's "Put a dungeon
  here" puts an existing or new dungeon in the hex (`placeDungeonInHex`).
  The dungeon becomes the hex's main Location if the hex has none.
  Otherwise it takes the next open corner as a Dungeon corner, linked by
  `hex.vertexPlaces[i]`, and its page goes inside the hex's Location.
  Clearing the corner unlinks it. A dungeon whose page sits inside the hex's
  Location also counts as in the hex. Hex Detail lists the hex's dungeons
  (`hexDungeons`), the Dungeon Crawl panel shows a Hex chip
  (`dungeonHexes`), and clicking a Dungeon corner on the map opens the
  dungeon.
- **Parent pages, place details and site themes** (added 2026-12-08;
  `design/adr/place-details-and-site-themes.md`).
  - Making a room page also makes its floor and dungeon pages if they are
    missing. A Battlemap floor page also makes its building page.
  - A Location's details depend on its kind of place (room, floor, site and
    so on), and they roll from its site's theme.
  - A page's Place fact links to its spot on the map.
- **The acceptance path.** Hex → its page → the dungeon in it → a room →
  "Show on map". Each room's breadcrumb leads back up through its floor and
  dungeon.

The original plan:
- **Hexcrawl.** A bound hex opens its page; an unbound hex offers "Make a
  page", which creates a `placeKind: hex` location and binds it. The page
  shows a mini hex map with that hex highlighted, plus "Show on map". A
  hex's notes stay where they are and show on its page.
- **Dungeons.** The dungeon map's bound location gets `placeKind: dungeon`.
  Each floor is a `level` location (`located_at` the dungeon). A room
  (merged tiles) or tile can bind to a `room` location, like a hex
  (`setDungeonRoomLocation`, new). Stairs between floors become `connects_to`
  between the levels.
- **Buildings and floors.** These are the same shape, on the Battlemap: a
  map bound to a `building` location, with `floor` children. Icons already
  carry `entityId`. A floor-switcher is the one new UI piece.
- **Entities placed in a place.** NPCs and items `located_at` a room or hex
  are listed on the map's side list and on the page.
- Acceptance: hex → its page → the dungeon inside → a room → "Show on map"
  back to the hex.

### W4 — Journal — built 2026-12-08
Built as written below. The pure logic is in `domain/journal.js`. Specifics:
- **Sessions.** "Start session N" in the Journal adds a `Session` entry with
  `sessionMarker: true`, its number and an optional in-world date. An entry
  with no `sessionNumber` of its own belongs to the session whose marker
  comes before it. That is worked out when read (`journalSessionNumbers`),
  not stored, so entries from scenes, oracle rolls, trade and factions all
  get it. The Journal lists entries under a heading per session, newest
  first.
- **Editing an entry** (the pencil) shows its session number and in-world
  date. Blanking the number makes it follow the session before it again. A
  session's first entry keeps its number and also shows "Who came": the
  Party members (NPCs tagged #character), as on/off chips (`attendees`).
- **In-world dates** are free text. `inWorldDateKey` reads "3021-04-05",
  Traveller's "105-1105" (day-year), and labelled numbers like "Year 3,
  Day 40", "Week 2" or "Day 12". Any other text is kept but can't be sorted.
- **Quick events.** One line under the session bar. Enter, or the Event
  button, adds it as an `Event` entry. The in-world date box keeps its date
  for the next event.
- **Appears in sessions** on a wiki page now groups by session
  (`entitySessions`): each session the entity is mentioned in, or came to,
  with its in-world date and the entries.
- **The Timeline** has an "In-world dates" switch. It lists every Journal
  entry with an in-world date, earliest first (`inWorldTimeline`). Dates
  that can't be read come last.

The original plan:
- Optional fields on a journal entry: `sessionNumber`, `inWorldDate` (free
  text, plus a sortable key when it parses), `attendees[]` (Party member
  ids).
- A **Session** marker starts a numbered session; later entries take its
  number by default.
- Quick event capture: a one-line event becomes a journal entry with
  source `Event`.
- Each entity's "Appears in sessions" comes from `mentionIndex`.
- The campaign timeline (the Timeline panel) gains an in-world-date
  ordering beside scene order.

### W5 — Navigation
**Built (2026-12-09).** What was built:
- **The quick switcher is the app's existing search box** (Ctrl/Cmd+K), not
  a second box.
  - Pages come first, best match first: the exact name, names that start
    with the text, names that contain it, other names (aliases), tags, then
    the page's text (`searchPages` in `domain/search.js`).
  - When a page matched on something other than its name, the result says
    why, e.g. "also known as The Grey Lady".
  - Three filters sit under the box: kind of page, tag, and who can see it.
    With a filter set and nothing typed, it lists every page that passes.
  - Enter opens the first result. The Down and Up arrows move through the
    list.
- **The wiki's own view** (`#/wiki`) has a "Go to a page" box at the top of
  its left list.
  - Ctrl/Cmd+K jumps to that box, and Enter opens the first page.
  - In Player View it lists only shared pages. It never matches other names
    or GM notes, so nothing hidden leaks into the results.
- **Recently viewed** (`ui/recentPages.js`) lists the last eight pages
  opened in this window, newest first. It shows when nothing has been typed,
  in both boxes. It lives only in memory and starts again for another
  campaign.
- **Connections** is a new section on every wiki page (`neighbourhood` in
  `domain/graph.js`).
  - A small graph of the page and the pages it links to. "Two steps out"
    adds what those pages link to.
  - Closest pages are kept first, up to 24. Clicking a circle opens that
    page.
  - In Player View, hidden pages are left out, and the graph doesn't pass
    through them to reach pages beyond.

The original plan:
- A **Ctrl/Cmd+K quick switcher** over `universalSearch`, plus aliases and
  bodies (decision 3.7), with type, tag and visibility filters.
- Recently viewed (an ephemeral UI list, not in the document).
- A neighbourhood graph: `domain/graph.js` limited to one entity at depth 1
  or 2, shown on its page.

### W7 — Public pages and Active Campaigns — built 2026-12-27
A page can be GM only, Players or Public. The GM's signed-in device
publishes the Public pages' player-safe plain-text copy (`publicWiki`) to
the service, the one deliberate exception to end-to-end encryption. The
wiki links to Active Campaigns (`#/wiki/active`): every campaign with
Public pages, grouped by its GM, readable by any signed-in user.
Decisions and limits are in design/adr/public-wiki.md.

### W6 — Markdown export — built 2026-12-10
Built as written below. The pure logic is in `domain/wikiExport.js`; the
download is `ui/wikiDownload.js`. Specifics:
- **Where.** An **Export** button beside Player View on the Wiki panel and
  the wiki's front page saves the whole wiki as a zip. A download icon in
  each page's bar saves that page as one `.md` file.
- **Which copy.** The view decides: the GM view saves the GM copy, and
  Player View saves the players' copy.
- **Files.**
  - One file per page, at `<type>/<name>.md`, the folder named for the type
    as the campaign's genre says it. Two pages with one name get `-2`.
  - `index.md` lists every page by type.
- **Front matter.** Title, type and place kind; the GM copy adds aliases,
  tags, visibility and the page's id.
- **Text.**
  - The editor's text becomes Markdown: paragraphs, bold, italics, links
    and lists.
  - A link to a page in the export becomes a relative link. Anything else
    (a hidden page, a document, a red link) becomes its plain text.
- **What each copy holds.**
  - GM copy: the overview (GM blocks kept, marked "GM only"), GM notes,
    details, contains, here, relationships with their notes, and linked
    from.
  - Players' copy: built only from `playerSafe`. A test checks it for GM
    text, aliases, tags and GM-only pages.

The original plan:
- Export one page, or the whole wiki, as markdown:
  - one file per page, with front matter;
  - mentions become relative links;
  - files are zipped with the existing zip code used by library export.
- A GM copy, or a player copy through `playerSafe` (decision 3.6).
- Import of that markdown is **not** in scope; JSON stays the lossless
  format.

## 5. Google Drive backup and sharing (D1–D4)

The brief's Drive section, with two changes forced by the Constitution.

### 5.1 The browser does Drive work, not the Worker
Two of the brief's ideas don't fit GMAtlas:
- **Refresh tokens kept in a Worker, and cron backups with no tab open.**
  The Worker would have to read campaign content. It can't: synced content
  is sealed with the campaign key, and rule 6 keeps document bytes off our
  server.
- **What GMAtlas does instead.** Each device talks to Google directly:
  - it uses Google Identity Services' token client, scope `drive.file`;
  - tokens are short-lived and kept only in memory, so there are no refresh
    tokens to store;
  - backups run while the app is open: on a timer, on "Back up now", and
    at session end.
- **The cost.** Nothing backs up while every device is closed. With S2 sync,
  any open device can do it.

### 5.2 Folder layout, identity and incremental upload: as in the brief
- The folder layout is `GMAtlas/<Campaign>/…`. It holds:
  - `manifest.json`;
  - `entities/<type>/<slug>--<id>.md`;
  - `journal/`;
  - `images/<sha256>`;
  - `snapshots/`;
  - `Shared/`.
- Each file is tagged with `appProperties` (`gmatlasId`, `campaignId`,
  `kind`, `contentHash`). Files are found by that tag before one is created,
  so a retry never duplicates.
- Blobs are already keyed by sha256 (S0, S3a), so each image or document
  uploads once.
- Large files use resumable uploads, and their session URIs are kept in the
  app config so an upload can carry on.
- On 429, rate-limit 403 or 5xx responses, the app backs off with jitter,
  waits as long as `Retry-After` says, and runs at most three requests at a
  time.
- The job queue lives in the device's IndexedDB, through `store.js`, not in
  D1.

### 5.3 Phases
- **D1 — built 2026-11-24** (design/adr/google-drive.md). Connect Drive
  (consent, `drive.file`). A status panel shows the last backup, pending
  jobs, errors and quota (`about.get`). A "reconnect" banner appears when
  access is revoked; the queue keeps its jobs. `docs/google-setup.md`
  covers publishing the app "In production".
  - Built beyond the brief: images chosen with Google's Picker record their
    Drive file, and every device signed in to the same Google account
    fetches that file from Drive itself (design/adr/image-transfer.md).
  - The setup values (client ID, API key, project number) ship in
    `data/googleDrive.js`, blank until the owner fills them in, and can be
    overridden per device in Settings.
- **D2.** The backup queue, the folder layout, and snapshots (keep N).
  Restore from the manifest or a snapshot, into a new or existing campaign,
  with a dry-run preview.
- **D3.** Pull edits made on Drive (`changes.list` with a stored page token).
  The newer `updatedAt` wins. The other copy is kept as a conflict, using
  the existing S2 conflict chips.
- **D4.** Player-safe sharing. Exports go through `playerSafe` only, with a
  test that scans each export for GM content. They go to `Shared/All
  Players` or `Shared/<Player>`, with reader permission for that player's
  email. "Anyone with the link" is opt-in, with a warning. Revoking deletes
  the export, and the shares are recorded on the campaign. EXIF is stripped
  from shared images.

### 5.4 Overlap with S5
D4 and S5 (multiplayer tables, deferred in
`design/adr/deferred-turn-and-realtime-collaboration.md`) both show
players a player-safe view. Both must use the same `playerSafe`. Whichever
is built first builds it.

## 6. Out of scope

- Real-time co-editing of one page. This is deferred with S5's Yjs work.
  Until then, the last write wins, per field, through S2.
- Server-side search.
- Importing markdown edited outside the app, except D3's pull of Drive edits.

## 7. Acceptance (the brief's, mapped)

| Brief | Phase |
|---|---|
| NPC mentioned in a journal entry and a room description appears in both backlinks and session history | W2 + W4 |
| Rename keeps every link resolving and updates display text | W1 + W2 |
| Hex → page → dungeon → room → back to the hex on the map | W3 |
| Player View hides GM notes, `:::gm` blocks and GM-only entities | W2 (`playerSafe` test) |
| Export, clear, re-import with no data loss | W1 (round-trip test) |
| Tests for link parsing, rename propagation, backlink sync | W1 |
| Drive: resume without duplicates, Drive edits detected, revoke → reconnect, player share has no GM content, full restore on a fresh device | D1–D4 |
