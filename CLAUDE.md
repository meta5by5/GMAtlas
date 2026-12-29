# CLAUDE.md — GMAtlas

Context for Claude Code when working in this repo. Read this before making
changes. Keep this file lean — it's read every session; anything that can
live in one authoritative place instead of being duplicated here should.

## Context economy

Prefer reducing context usage over duplicating information across files.
Once something is settled and recorded in `design/adr/GMAtlas-Design-
Constitution.md` or `PROGRESS.md`, don't re-read source material that led to
it unless the task actually needs that history. `requirements/` (the target
functional spec, plus a large legacy corpus under
`requirements/previous-design-principles/`) is reference-only — read it when
a task specifically calls for checking against the target spec or historical
rationale, not by default.

## What this is

GMAtlas is a campaign operating system for solo and GM-run sci-fi tabletop
play — a static, local-first, installable-as-PWA web app, single HTML
document + one bundled JS file, no backend.

Design philosophy in one line: **Frictionless Empowerment** — a GM should be
able to run a four-hour session without thinking about the software. The
full spirit-of-intent statement, the architecture as actually built, and an
explicit list of what does and doesn't exist yet all live in
**`design/adr/GMAtlas-Design-Constitution.md`** — read it before any
non-trivial change; this file only covers day-to-day mechanics.

## Architecture reference

- **`design/adr/GMAtlas-Design-Constitution.md`** — the primary architecture
  document: design philosophy, the five non-negotiable rules, a module-by-
  module map of `src/`, and a clear "what exists / what doesn't" split.
  Start here for "how does X work" or "is Y built."
- **`design/adr/deviations.md`** — a historical record of conflicts found in
  the now-superseded v2 spec (resolved by v3, above) and legacy-only
  concepts with no code equivalent.
- **`requirements/functional-requirements-v3.md`** — the one functional
  spec and forward roadmap, combined: what the app does, what's missing per
  feature, and the design steps to close each gap, in priority order. This
  supersedes both the old `Functional-Requirements-v2.md` (moved to
  `requirements/previous-design-principles/` as superseded reference) and
  the old `DESIGN-NEW-FUNCTIONALITY.md` (retired, fully absorbed into v3).
- **`design/UX-ROADMAP.md`** — a narrower, sequenced build plan for just the
  Storyboard's navigation/layout work (the Composer/Navigator/Advisor panel
  model and making it work on a phone) — the "how to build it in order"
  detail behind v3's Storyboard section, kept separate so UX work can
  proceed without waiting on unrelated mechanics changes.
- **`design/ACCOUNTS-SYNC-ROADMAP.md`** — the proposed (unbuilt) plan for
  sign-in, multi-device sync, account-wide licensing, multiplayer tables,
  the admin panel and the portal surface, phased S0–S6.
- **`design/WIKI-ROADMAP.md`** — the campaign wiki & journal (W0–W6;
  W1–W7 built; W7 is Public pages and Active Campaigns,
  design/adr/public-wiki.md) and Google Drive (D1–D4; D1, connecting Drive, built), mapped
  onto the existing entities, mentions and maps.
- **`design/Faction-baseline.md`** — the governing design for Factions:
  the Living Faction Engine SRS (a local-only PDF under the gitignored
  `requirements/`) summarized and mapped onto GMAtlas, the owner's
  answers, source conflicts and how each was settled, and the research
  behind it. **`design/FACTION-ROADMAP.md`** is the build plan derived
  from it (open questions, UX changes across panels U1–U15, phases
  F0–F8, tests). F0–F8 are built, except F8's multiplayer player view
  (waiting on ACCOUNTS-SYNC S5).
- **`design/GRAPHIC-DESIGN-SPEC.md`** — the look for the
  sci-fi and fantasy genres: color roles, type, building blocks, icons, art,
  and phases G0–G9 (G0–G9 built).
- **`PROGRESS.md`** — the phase-by-phase status ledger. Check it when a
  phase number is ambiguous.
- New architectural decisions (a new engine, a schema shape change, a
  persistence-behavior change) get a short ADR in `design/adr/`: Title,
  Status, Context, Decision, Consequences. Keep ADRs current, not a
  decision journal — when a later change reverses an earlier one, edit the
  earlier ADR in place rather than layering a "superseded" note on top.

## Non-negotiable architectural rules

1. **One versioned campaign document is the single source of truth.**
   `src/core/schema.js`'s `defaultCampaign()` + `schemaVersion`. Everything
   reads/writes through it.
2. **Exactly one module touches persistence: `src/core/store.js`.**
   IndexedDB, one DB: a key/value store (each campaign's live doc + a
   one-slot backup written best-effort before every real write, and
   appConfig) and a `docBlobs` store for bytes (documents, sourcebooks,
   gallery images and uploads under a `sha256:` content key, re-inlined on export). Public surface:
   sync `get()`, sync-call-shape `update(fn)` (persists in background,
   rolls back + reports via `store.onPersistError(fn)` on failure), `sub
   scribe(fn)`, sync `export()`, async `import()`/`newCampaign()`/
   `bindFile()`/`restoreBackup()`. A few legacy `localStorage` keys are read
   once on first boot only, as a lossless fallback — never written again.
   The two keys it writes are `gmatlas.fieldDrafts`, unsaved typing kept
   across a refresh (design/adr/field-drafts.md), and `gmatlas.resume`,
   where this browser left off (design/adr/resume-session.md).
   Nothing else touches `localStorage`/`indexedDB` directly.
3. **The domain layer (`src/domain/*.js`) is pure and DOM-free.** Every
   mutator takes a campaign object and returns a NEW one (clone, never
   mutate the input). No side effects. This is what makes `node --test`
   cover real business logic headlessly and makes `store.update()`'s
   optimistic-then-rollback model safe.
4. **Exactly one delegated event listener per event type per surface
   root.** The portal (`mountPortal()`, `src/ui/portal/index.js`) has its
   own; the campaign shell's are registered once on the root in
   `mountShell()` (`src/ui/shell.js`): `click`, `dblclick`,
   `change`, `input`, drag-and-drop, touch-gesture equivalents, pan/zoom
   mouse events, `focusout`. All routing goes through `data-*` attributes
   read via `target.closest(...)` inside those handlers — never a
   per-element listener, never global function reassignment. Adding a new
   interactive control means adding a `data-*` attribute and a branch in
   the relevant handler.
5. **Migration never drops data.** `src/core/migrate.js` absorbs legacy
   storage keys into the one document and parks anything unmapped under
   `_legacy`. A schema change must keep old exports importable.
6. **No document bytes leave the device through a server.** Only metadata
   may sync (`src/data/syncPolicy.js` classifies every stored path);
   `src/domain/syncOps.js` refuses `data:` URLs in ops.

Every delegated handler is wrapped so a thrown exception (most commonly a
failed persist) surfaces as a visible toast instead of the interaction
silently doing nothing.

## Where things live

```
src/
  core/
    schema.js      defaultCampaign(), schemaVersion
    store.js       the ONLY persistence access (IndexedDB); pubsub via subscribe()
    migrate.js     legacy key absorption, lossless
    buildInfo.js   hand-maintained phase/version/changelog (Settings → Build)
  data/            82 files — every game-content catalog (oracle tables x3 genre
                   packs, genre pack registry, rulesets, statblock/gear templates,
                   gear catalog, Rules Constitution provider registry, two
                   interchangeable faction content catalogs, trade economy/
                   commodities/biomes, UWP tables, suggestion lenses, enhancement
                   types, battlemap icons, Reference Library manifest). All content
                   is data — no ruleset vocabulary belongs in src/domain/.
  domain/          100 files, pure/DOM-free, covered by tests/domain.test.js.
                   session.js/context.js/scenes.js/copilot.js/recap.js orchestrate
                   the WHO/WHERE/WHAT/WHY/HOW model and Co-Pilot; oracles.js is the
                   roll engine; entities.js/statblocks.js/threads.js/graph.js/
                   worldFlags.js/foreshadowing.js cover cast & world state;
                   factions.js/factionTurnEngine.js/factionConflicts.js are three
                   coexisting faction-mechanic layers; factionState.js is the new
                   Factions store (campaign.factions, the Ledger; FACTION-ROADMAP
                   F0), factionProfile.js its profile/standing/generator (F1),
                   factionChanges.js its events/change sets/undo (F2) and
                   factionTurn.js the Faction Turn pipeline and runs (F3),
                   factionReview.js the Review Queue and attention (F4),
                   conflictEngine.js/factionFates.js Conflicts in motion and
                   collapse/split/merge (F5), factionHooks.js/territory.js/
                   factionSessions.js Hooks into play, territory and Location
                   state, the session-start roll and digest (F6), factionLens.js
                   the Graph's Factions lens and health check (F7), and the optional
                   F8 set: factionPolitics.js (blocs, succession, coups),
                   factionKnowledge.js (who knows what), factionPools.js
                   (resource pools), factionAnalytics.js; trade.js/missions.js/
                   enhancements.js/expeditions.js are economy & jobs;
                   storyStructure.js is how the story is told (Acts and Scenes, or
                   Campaign Turns and Turn Steps) and ties play to it, tales.js its Tales,
                   Stages and one-Encounter Scenes for turn games, timelineEdit.js
                   the Timeline's edit mode (design/adr/story-structure.md);
                   documents.js/guide.js/mechanicsIndex.js/toc.js/worldbuilding.js/
                   hostileLocations.js are content & reference; party.js/colony.js/
                   gallery.js/battlemaps.js round out the rest; encounters.js
                   (the Composer IS the Encounter entity form: scoped edits
                   and current-Encounter sync, AI prompt, timeline) and
                   torchTimer.js/shadowdarkImport.js (Shadowdark) are 2026-11-08
                   additions (design/adr/composer-encounters-and-panels.md,
                   shadowdark-ruleset.md); wiki.js is the campaign wiki's
                   links/backlinks/rename/playerSafe and wikiExport.js its Markdown
                   export (design/WIKI-ROADMAP.md); loreImport.js is Import Lore, a
                   Markdown file as a Lore record's sub-pages
                   (design/adr/lore-import.md); search.js/
                   activities.js/contentPack.js/titleCase.js are cross-cutting;
                   inlineBlobs.js/syncOps.js/licensing.js are sync groundwork
                   (design/adr/sync-groundwork.md); placeholders.js the Gallery's placeholder pictures and entityTrash.js deleting
                   records with Undo (design/adr/placeholders-and-entity-trash.md);
                   imageTransfer.js moves images
                   between campaigns and devices (design/adr/image-transfer.md);
                   googleDrive.js is Google Drive's rules (design/adr/google-drive.md);
                   helpCentre.js backs Help.
  ui/
    shell.js           mountShell(), every delegated handler, the render loop
    workspace/index.js the Story Dashboard (WHO/WHERE/WHAT/WHY/HOW as collapsible
                        sections + sticky Narrative Composer + pressure dials)
    copilotPanel.js     the always-visible Co-Pilot ("decision sandbox")
    drawers/index.js    every drawer's render, dispatched through one switch
                        (factionEvents.js is split out only to avoid a circular import;
                        wiki.js holds the Wiki panel and an entity's Read-mode page;
                        factions.js the Factions panel and the entity peek popover)
    portal/index.js     the portal surface: the published site (#/home landing page, #/help
                        docs from content/site/*.md, styles/site.css), #/account, #/wiki
                        the open campaign's wiki via portal/wiki.js (styles/portal.css)
    imageSrc.js         a gallery record's displayable src (inline or blob cache)
    attentionBadge.js   the one attention badge (normal/watch/review/critical, U4)
    mentionEditor.js, searchPanel.js, imageResize.js, mechanicsScan.js, tocScan.js,
    hostileLocationsFetch.js, googleDrive.js — rich-text editor, search render, and the
                        browser-only impure edges kept out of the domain layer
  admin/main.js     the admin page (admin.html), its own bundle (dist/admin.bundle.js),
                    never in app.bundle.js; served only beside the service
                    (design/adr/admin-v1.md)
styles/
  tokens.css       three-tier design tokens (colors, spacing vars)
  components.css   the building blocks: buttons, fields, chips, tabs, menus, dialogs,
                   in five states (scripts/blocks-page.mjs shows them all)
  cockpit.css      layout and each panel (campaign surface)
  portal.css       portal surface layout: account, sign-in, wiki (shares tokens.css only)
  site.css         the GMAtlas brand: landing page and docs (design/adr/published-site.md)
tests/
  domain.test.js   980 tests — domain modules, incl. sync-merge convergence
  migrate.test.js  27 tests — legacy-key absorption + round-trip
scripts/
  build.js         zero-dependency bundler (see below) — re-run after any src/ edit;
                   two entries: src/main.js -> app.bundle.js, src/admin/main.js -> admin.bundle.js
  save-import.js   standalone CLI: stage an exported campaign JSON for manual use
  build-equipment-packs.js  writes the five Five Parsecs/Five Leagues weapon &
                   equipment content packs (assets/content-packs/*-equipment-*)
dist/
  app.bundle.js    build output, gitignored, regenerate with `npm run build`
content/site/      the published site's pages as Markdown (README.md there says how to
                   publish); the build compiles them into the gitignored src/data/siteContent.js
design/adr/        architecture reference (Constitution, deviations, new ADRs)
requirements/      the target functional spec + a legacy reference corpus (rarely needed)
```

The drawer/panel system is a **single visible panel with an internal tab
strip** — not a multi-slot layout. At most one of {drawer panel, document
viewer} is visible at a time. Faction Events is the one exception: it can
dock as a second column inside the WHERE dashboard section instead of the
drawer tab strip, GM-toggleable either direction.

## The bundler — why it exists, and the one gotcha

`file://` blocks `<script type="module">` via CORS, and this app is meant to
run by double-clicking `index.html` with no server. `scripts/build.js` is a
hand-written, zero-dependency, regex-based bundler that inlines every ES
module under `src/` into `dist/app.bundle.js` as a single classic script,
including aggregate re-exports (`export { X, Y }`) — if you add a new export
style it doesn't recognize, that's the first place to look. It also builds
the gitignored `src/data/docsManifest.js` at build time from the committed
Reference Library manifest.

**Run `node scripts/build.js` (or `npm run build`) after every change under
`src/` before testing in a browser.** `dist/` is gitignored — a build
artifact, not source; it's normal for `git status` to show nothing there
after a rebuild.

`npm run serve` runs the bundler and serves over `http://localhost:8080` —
worth testing both `file://` and real HTTP when in doubt, since the two
environments have diverged before (a CORS bug only visible under `file://`;
a stale-service-worker-cache bug only visible under `http://`).

## Branches

- **`main`** — the core app. Core features and fixes always land here
  first. Pushes deploy the static app to GitHub Pages, and it's the only
  branch production releases come from.
- **`server`** — long-lived branch for the server-side work in
  `design/ACCOUNTS-SYNC-ROADMAP.md` (`server/`, account/sync/p2p clients,
  admin). Merge `main` into it regularly (`git merge main`, never rebase).
  A core fix found while on `server` is made on `main` and merged across,
  not committed on `server` alone. `server` merges into `main` only when a
  roadmap phase is complete, via a pull request.

Check `git branch --show-current` before committing, and put the work on
the branch the table in the roadmap's section 2.3 names.

**Deployments** (the accounts/sync service, `server/` on the `server`
branch; details in `server/README.md`):
- **dev**, `https://dev.gmatlas.online`, is where every ordinary deploy
  goes: `npm run deploy` in `server/`, from any branch.
- **production**, `https://gmatlas.online`, only ever gets a deliberate
  release: `npm run release:production -- --confirm gmatlas.online`, from a
  clean `main` at `origin/main` with passing tests, tagged
  `prod-YYYYMMDD-HHMM`.

Never deploy to production unless the user explicitly asks for a
production release.

## Environment constraints

- **npm registry access works.** The zero-dependency shipped-app approach is
  a deliberate choice, not a sandbox limitation — installing a *dev-only*
  tool for a throwaway check is fine; don't leave it in `package.json`
  unless it earns a permanent place.
- **One explicit, version-pinned exception to zero-dependency**:
  `assets/vendor/pdfjs/` (PDF.js legacy UMD build, vendored not
  npm-installed, loaded via a plain `<script>` tag) powers the document
  viewer (`ui/pdfViewer.js`, design/adr/pdf-viewer.md) and the Guide's Game
  Mechanics Index and TOC-scan PDF features. The scans require the app be
  served over `http(s)` (`npm run serve`), because Chromium blocks a
  `file://` page from reading another `file://` resource's bytes at all. The
  viewer also works under `file://` for a copy stored in the browser. Every other feature
  works via plain `file://` double-click; this carve-out doesn't extend to
  anything else.
- **Second runtime exception: Google's own scripts** (Identity Services
  sign-in, the Drive Picker), loaded from Google by `src/ui/googleDrive.js`
  only when Google Drive is set up and used, never bundled or vendored.
  The setup values ship in `src/data/googleDrive.js` (blank until filled
  in; docs/google-setup.md). Sign-in needs http(s), not `file://`.
- **No Playwright/browser automation in this environment** — a
  `jsdom`-based smoke test driving the actual built bundle is the workable
  substitute. For verifying an *external* resource (a deployed URL, a
  GitHub Release asset) rather than the app's own UI, direct `curl`/the
  GitHub REST API works well with no browser needed at all.

## Testing workflow (do this after every change)

```bash
npm test              # node --test tests/domain.test.js tests/migrate.test.js tests/styles.test.js
node scripts/build.js # rebuild dist/app.bundle.js
```

`npm test`'s `test` script names the three test files explicitly rather than a
bare `node --test` — the latter recursively discovers `*.test.*` files from
the current directory down, and `requirements/` can contain files that would
get swept in and fail on unrelated missing dependencies. If `npm test` ever
mysteriously fails on tests you don't recognize, this is the first thing to
check.

`npm test` also runs `pretest` (`node scripts/build.js`) first — not
redundant, because `domain/documents.js` imports the gitignored, build-
generated `data/docsManifest.js`; on a fresh checkout that file doesn't
exist yet and `tests/domain.test.js` fails to load at all without a build
first. Don't remove `pretest` as looking redundant with the manual build
step above.

For anything touching the UI, follow up with a manual or scripted browser
smoke test against `index.html` (`file://` at minimum): check the console
for errors, and confirm state persists across a reload — including a reload
*without* first tabbing away from whatever field you just edited (a
`beforeunload`/`visibilitychange` listener in `shell.js` exists specifically
to force-blur the active field before unload; don't remove it as
unused-looking). When scripting sequential field edits in a test, a
blur-triggered re-render can replace a DOM node out from under a queued
`fill()` — add a small wait or a `Tab` keypress between edits if you hit
what looks like a silently-lost input.

## Current status

Phase 13 (Scene Operating Model) in progress — 13a (Location Details) and
13b (WHO's scene-scoped Protagonist/Antagonist/Bystander NPC groups) are
built; 13c–13k are roadmap only. `PROGRESS.md` has the full ledger;
`design/adr/GMAtlas-Design-Constitution.md` Part IV has the current, explicit
"what doesn't exist yet" list — don't re-derive either from git log.

## Known non-issues (don't rediscover these as bugs)

- An entity's statblocks are an ARRAY (`entity.statblocks`), not a singular
  `entity.statblock`, because an entity can carry several simultaneously
  (e.g. two rulesets' character sheets at once). Every mutator in
  `statblocks.js`/`entities.js` takes a `groupIndex` before the field index
  for this reason — don't "simplify" that back to a single index.
- `addStatblockField()` in `src/domain/statblocks.js` intentionally accepts
  two call shapes after the group index: `(entity, groupIndex, key, value)`
  for a plain text field (legacy positional form, still tested) and
  `(entity, groupIndex, {key, value, track, max})` for a track field. Check
  both call sites before "simplifying" it.
- Per-field rename/format-toggle/remove controls are gone from the entity
  statblock view on purpose — a field's name and kind (text/attribute/
  track) is fixed by its template (Settings' Bestiary template editor), not
  editable per-instance. `toggleStatblockFieldTrack`/
  `toggleStatblockFieldAttribute` still exist as tested domain functions but
  aren't wired to any UI control — don't rewire them without checking why
  they were disconnected.
- Dice rolls use real randomness (`Math.random` by default) via
  RNG-injectable `rollAction(value, {rng})`/`rollFlat(value, {rng})` — only
  tests pass a seeded `rng` (via `makeRng` from `oracles.js`). Don't make
  real gameplay rolls deterministic.
- A statblock field's `rollMethod` is `undefined` on any field created
  before Bestiary templates existed — treated as `'action'` (rollable) for
  backward compatibility. Only an explicit `'none'` opts out of the roll
  button. Don't "fix" old fields to have an explicit `rollMethod`.
- Attribute fields (Edge, Combat, ...) are a directly-editable, validated
  numeric `<input>` with the field's *label* as the roll trigger — not a
  meter, not a spinner. `format` (`sign`/`inches`/`plain`) only changes
  display, never parsed back out. Four dice models exist
  (`none`/`action`/`flat`/`traveller`) and the list is meant to grow, not a
  closed set.
- A **"number textfield"** is the owner's name for one field design: a track
  drawn as a directly-editable number box with ＋/− tight underneath (no
  click-to-set boxes), max still enforced (`numberFieldRow` + `numStepper`
  in `drawers/index.js`). When asked to make a field "a number textfield",
  set `display: 'number'` on it, or on its ruleset's characterTemplate
  track (`data/rulesets.js`); `isNumberTextfield()` in `statblocks.js` is
  the one test every renderer uses. 5PFH Luck/XP and Five Leagues
  Luck/Will/XP use it.
- `context.active: 'what'` in the schema is vestigial — the UI no longer
  branches on it. Don't remove it (migration rule 5) and don't wire new
  behavior to it.
- `director: {}` and `settings.form: {}` in the schema are inert, carried-
  over state from a retired predecessor system, preserved rather than
  deleted per migration rule 5. Nothing reads them meaningfully; don't
  build new behavior on them.

## Style/contribution notes

- Keep new domain logic pure and add `node --test` coverage in
  `tests/domain.test.js` (or a new file for a big enough area) before, or
  alongside, wiring up UI for it.
- Match the existing three-tier CSS variable system in `styles/tokens.css`
  (`--accent`, `--accent-strong`, `--border`, `--text-dim`, `--sp-*`, etc.)
  rather than hardcoding colors/spacing.
- Keep statblocks, oracle tables, and similar content **data, not code** —
  this is load-bearing for future genre packs.
- **Help text is a tooltip icon, not a paragraph** (`helpTip(text)` in
  `src/ui/helpTip.js`: an ⓘ shown on hover or tap). Empty states and
  anything clickable stay on the page.
- **Icons, not emoji, on buttons**: `uiIcon('x')` (`src/ui/uiIcon.js`; the
  drawings are in `src/data/icons.js`). An icon-only button needs a `title` or
  `aria-label`. `iconText()` is for a symbol that comes from data.
- **Never use `window.prompt()` for data entry.** A button that needs one
  more piece of free text before it can act opens `shell.js`'s generic
  inline prompt instead: `openInlinePrompt(kind, opts)` at the trigger, one
  branch in `commitInlinePrompt()`'s switch for what happens with the typed
  value. A genuinely multi-field form (Party Tracker creation, a Trade
  Contract) gets its own bespoke inline form matching the same no-popup
  posture. `window.confirm()` (delete confirmations) is a different
  interaction — a yes/no decision, not a value — and is unaffected.
- Update `src/core/buildInfo.js` (phase/version/changelog) and the relevant
  checkbox in `README.md` when a phase-sized chunk of work lands, so the
  in-app Settings → Build panel stays honest.
- **No two docs get to disagree about current reality.** When a newer
  decision conflicts with an older one, the newer one wins outright and
  replaces the old claim — it doesn't sit alongside it as a second "valid"
  option.

## Prompt/response log (required)

`design/prompt_output/prompt_output_YYYY-MM-DD.md` is a committed copy of
every prompt and its final reply, mid-turn messages included. A Stop hook in
`.claude/settings.json` runs `node scripts/prompt-output.js` after every
turn. Don't remove the hook. Commit the changed day files along with the work.
The script keeps the entries of sessions whose transcripts have been cleaned
up, so re-running it never loses an entry.

## Testing posture

Every new capability lands as a pure domain function with unit tests first,
then a thin view and a browser smoke check. The invariant: risky logic
never lives in the DOM, so "can a GM run a four-hour session without the
software breaking" stays an assertion actually run, not a hope.
