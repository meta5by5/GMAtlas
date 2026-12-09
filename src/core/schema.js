// schema.js — the single source of truth for the Saga Atlas campaign document.
//
// One versioned document replaces the ~15 uncoordinated localStorage keys used
// by v0.53. Everything the user creates lives here, so a single serialize path
// is lossless by construction (see store.export / store.import).
//
// Pure data + pure functions only. No DOM, no localStorage. This file is safe
// to import in the browser AND in Node (tests).

export const APP_NAME = 'GMAtlas';

// Bump this whenever the shape changes; add a matching step in migrate.js.
// 2: the `factions` subtree, and its Ledger seeded from allied_with/rival_of.
export const SCHEMA_VERSION = 4;

/** The empty `campaign.factions` subtree (design/Faction-baseline.md B4.12).
 *  Routine faction work needs no confirmation, so autoApplyQuiet is on. */
export function defaultFactionsState() {
  return {
    objectives: [], projects: [], operations: [],
    ledger: [], events: [], changeSets: [],
    triggers: [], hooks: [], runs: [], suppressed: [], asks: [], oracleResults: [],
    // F8: who knows what (domain/factionKnowledge.js).
    knowledge: [],
    lastProcessed: { turn: 0, seq: 0 },
    settings: {
      mode: 'standard', pressure: 'steady', resolution: 'gmatlas', autoApplyQuiet: true,
      trigger: { kind: 'auto', everyEncounters: 3 },
      approval: { low: 'routine', moderate: 'brief', high: 'approve' },
      stageCap: 7, retaliation: true, relationshipRoll: true,
    },
    // F6: the day of the last session-start roll, and when the GM last
    // dismissed the "While you were away" digest.
    sessions: { lastRollDay: '', digestSeenAt: '' },
  };
}

// Modules a Rules Profile can hide entirely (design/adr/rules-profiles-
// multi-campaign.md). Party is deliberately NOT here — it stays always-
// reachable regardless of profile, same as Guide/Oracle/Cast/Journal/etc.
// 'wiki' (design/WIKI-ROADMAP.md) is on for every profile: a profile saved
// before it existed has no moduleEnabled.wiki, and isModuleVisible treats
// anything but an explicit false as visible.
export const GATEABLE_MODULES = ['colony', 'world-tracker', 'trade', 'battlemap', 'hexcrawl', 'dungeoncrawl', 'graph', 'faction-events', 'wiki'];

// The canonical WHO / WHERE / WHAT / WHY / HOW context — a first-class stored
// model, not something re-derived on every render (that was a v0.53 weakness).
export const CONTEXT_QUESTIONS = ['who', 'where', 'what', 'why', 'how'];

let _id = 0;
function uid(prefix = 'id') {
  _id += 1;
  return `${prefix}_${Date.now().toString(36)}_${(_id).toString(36)}`;
}

/** A brand-new, empty campaign document. */
export function defaultCampaign(now = new Date().toISOString()) {
  return {
    schemaVersion: SCHEMA_VERSION,
    app: APP_NAME,

    meta: {
      id: uid('camp'),
      title: 'New Campaign',
      createdAt: now,
      updatedAt: now,
      // Direct follow-up request ("each campaign has its own... assigned
      // CSS style template from a list of templates") — see
      // src/data/cssTemplates.js's own comment for why this is currently
      // just a stored, inert choice (a stub ahead of real design work).
      cssTemplate: 'default',
    },

    // The heart of the cockpit. `active` drives which workspace view renders.
    context: {
      active: 'what',
      who:   { summary: '', entityIds: [] },
      // siteDescription/surroundings (direct follow-up request — reintroduces
      // the legacy Story Director's locationType/surroundings pair as
      // first-class fields, mapped to their own Oracle tables) replace the
      // long-unreachable `summary` ("Focus") field's role in
      // composeNarrativeDraft's WHERE contribution; summary/entityIds stay
      // declared per migration rule 5 even though nothing writes them
      // anymore (getCurrentWhereLocations reads scene.locationIds instead).
      where: { summary: '', entityIds: [], siteDescription: '', surroundings: '' },
      // threat/mystery are scene-immediate pressure; resources/reputation/
      // stress (Phase 6, pack 18's Narrative Trackers) are slower campaign-
      // level dials that persist across scenes the same way — nothing here
      // resets any of the five per scene, they're all just GM-set gauges the
      // Co-Pilot reads. Default to a neutral midpoint (5/10), not 0, since
      // a fresh campaign hasn't already run out of supply, goodwill, or calm.
      what:  { situation: '', intent: 'Discovery', threat: 2, mystery: 2, resources: 5, reputation: 5, stress: 5 },
      why:   { summary: '', entityIds: [] },
      // activity: '' means "not set" — an old campaign predating Phase 9
      // reads the same as a fresh one that hasn't picked an Activity yet,
      // no migration needed (same posture as resources/reputation above).
      how:   { summary: 'Exploration', activity: '' },
      // The Composer as the Encounter builder (domain/encounters.js): which
      // Encounter it is editing (null = a new one) and that Encounter's own
      // fields that have no WHO..HOW home.
      encounter: { id: null, name: '', status: 'active', statedCause: '', rootCause: '', causeGapHook: '', thirdPartyCasualty: '', precipitatingIncident: '', deepRootSummary: '', partyLeverage: '', lastDeescalationAttempt: '', gmNotes: '', sessionHooks: [] },
    },

    entities: { items: [], activeId: null, history: [] },
    scenes: [],          // was sceneLog
    // The story's Acts (domain/storyStructure.js, design/adr/story-
    // structure.md). Additive: a document without it has no acts yet.
    // settings.storyStructure ('auto' when absent) picks Acts and Scenes or
    // Campaign Turns and Turn Steps.
    story: { acts: [], turns: [] },
    journal: [],
    // The Journal compose box's unsent text — kept in the document so it
    // survives a closed window (domain/session.js's setJournalDraft).
    journalDraft: '',
    timeline: [],        // breadcrumbs: campaign > act > scene > beat
    threads: [],         // progress clocks (NEW): [{id,name,filled,segments,done}]

    // Foreshadowing tracking (docs/design/scene-story-integration-plan.md):
    // "I just planted this, remind me to pay it off" — a GM's own
    // lightweight to-do list for setups made live during play, not a
    // pre-authored branching-scene concept (this app deliberately has
    // none). domain/foreshadowing.js. Additive/lazy-init like
    // factionEvents/missions above — no migrate.js step needed.
    foreshadowing: [],

    // World State Flags (docs/design/scene-story-integration-plan.md): a
    // lightweight ledger of individual facts ("does the party know X"),
    // separate from any one entity's own fields — domain/worldFlags.js.
    // Additive/lazy-init, same posture as the section above.
    worldFlags: [],

    // SWN Faction Turn Engine (docs/adr/0031-swn-faction-turn-engine.md,
    // renamed "Faction Events" in its location-pairing follow-up): a
    // campaign-wide, reverse-chronological feed of every committed
    // faction-turn action (attacks, purchases, goal progress, ...), each
    // entry a Faction-Location pair — `locationId` where it happened,
    // `coLocatedFactions` (every other faction present there, tagged
    // ally/rival/neutral), `witnessed` (whether it happened where the
    // party currently is, per WHERE's own Focus @mentions). The Faction
    // Events panel reads this unfiltered (or filtered by faction/
    // location); a Faction's own inspector card filters to just that
    // faction's events. `factionTurnNumber` increments once per full
    // round (domain/factionTurnEngine.js's startTurnRound). Additive/
    // lazy-init like battlemaps/gallery above — no migrate.js step needed
    // for an old campaign missing these keys.
    factionEvents: [],
    factionTurnNumber: 0,

    // Living Faction Engine Phase C (domain/missions.js): a persisted,
    // trackable job — distinct from generateMission()'s older one-shot
    // journal-note path (still there, unchanged, for a GM who just wants
    // flavor text). Optionally sourced from a faction
    // (`sourceFactionId`) so a hot faction's activity can become
    // something the party can actually accept/decline/resolve, not just
    // Co-Pilot narration. Additive/lazy-init like factionEvents above —
    // no migrate.js step needed.
    missions: [],

    // Factions (design/Faction-baseline.md B4.12, FACTION-ROADMAP F0): the
    // one store for the faction engine's own records. Existing faction data
    // stays where it is (factionEvents/factionTurnNumber above, faction-*
    // Threads, SWN fields on faction entities) and is read alongside.
    // `ledger` is append-only: every stance/trust change is an entry
    // (domain/factionState.js). migrate.js's version-2 step seeds it from
    // pre-existing allied_with/rival_of edges.
    factions: defaultFactionsState(),

    director: {},        // unified Story Director cascade state
    oracles: { overrides: {}, usage: {} },
    // tocDeclined: sourceKeys (domain/toc.js) of PDFs this campaign said
    // "no" to a Guide TOC for — design/adr/reference-toc-library.md.
    documents: { library: [], openTabs: [], activeTab: null, refOverrides: {}, tocDeclined: [] },

    // Gallery (Phase 11, docs/adr/0021-gallery.md): a tagged image
    // collection, separate from Documents (rulebooks/notes) — an entity's
    // thumbnail (entity.thumbnailId, set lazily, not part of the entity
    // default shape below) points at one of these images.
    gallery: { images: [] },

    // Planetfall Grid Battlemap (Phase 11, docs/adr/0023-planetfall-grid-
    // battlemap.md): named maps, each an optional background (a Gallery
    // image id — see gallery above) plus freeform-placed icons (kind:
    // 'annotation', from data/battlemapIcons.js, or kind: 'token', linking
    // a real Party/NPC entity). x/y are 0-1 fractions of the rendered
    // canvas, not pixels, so a map reads correctly regardless of the
    // browser window it's opened in. Additive/lazy-init like every other
    // section here — an old campaign missing this key just gets the
    // default `{ maps: [], activeId: null }` filled in by withDefaults(),
    // no migrate.js step needed.
    battlemaps: { maps: [], activeId: null },

    // Strategic sector/world map (requirements/PLANETFALL_world_tracker.md)
    // — a fixed 6x6 grid of sectors (5PFH Planetfall p.52+, sized by the
    // rulebook's own two-d6 mechanic), distinct from battlemaps above
    // (that's the TACTICAL miniatures grid; this is the strategic colony/
    // exploration map). `sectors` is sparse, keyed "x,y" (1-6 each) — a
    // coordinate with no entry yet reads as a synthesized default
    // unexplored sector (domain/worldTracker.js's getSector()), same
    // additive-lazy-init posture as everywhere else in this file. Campaign
    // Turn / Campaign Milestones are deliberately NOT duplicated here —
    // they already exist as colony.fields.campaignTurn/campaignMilestones
    // (same 5PFH Planetfall ruleset); worldTracker.js reads/writes those
    // directly via colony.js's own helpers instead of keeping a second,
    // driftable counter.
    worldTracker: { gridSize: 6, sectors: {}, homeBaseSector: null, notes: '' },

    // Hexcrawl — a genre-agnostic hex-grid overworld map, distinct from
    // both battlemaps above (tactical, gridless, fixed-size fractional
    // canvas) and worldTracker above (strategic, but a fixed 6x6 SQUARE
    // grid, Planetfall-specific). Same named-maps-with-activeId shape as
    // battlemaps; each map's own `hexes` is a SPARSE map keyed "q,r"
    // (axial hex coordinates) — a coordinate with no entry yet reads as a
    // synthesized default (domain/hexcrawls.js's getHex()), same
    // additive-lazy-init posture as everywhere else here, and genuinely
    // unbounded (no gridSize cap the way worldTracker has one).
    hexcrawls: { maps: [], activeId: null },

    // Dungeon Crawl — a bounded 6x6 square-tile grid built one FlexCrawl-
    // style tile at a time (direct follow-up request: "a 6x6 tile grid
    // randomizer with equivalents to all the tile packs, biome variations
    // and theme packs for FlexTale's Flexcrawl," built from the real,
    // owned FlexTale FlexCrawl Toolkit PDF + sample tile images in
    // requirements/FlexTale/ — same "faithful to an owned sourcebook"
    // posture as Five Leagues from the Borderlands/D&D 5e SRD, not an
    // "inspired by" placeholder). Distinct from Hexcrawl above: FIXED-size
    // (no unbounded pan/zoom — see domain/dungeonCrawls.js's
    // DUNGEON_GRID_SIZE) and built by appending one square Tile at a time
    // from an empty board, not painted freely. Same named-maps-with-
    // activeId shape as battlemaps/hexcrawls; each map's own `tiles` is a
    // SPARSE map keyed "x,y" (plain grid column/row, 0-5) — a cell with no
    // entry simply has no Tile placed there yet (unlike a hex's own
    // getHex, there is no synthesized default — see domain/
    // dungeonCrawls.js's getDungeonTile, which returns null rather than a
    // default record). `pack` is the one Theme Pack skin applied to every
    // Tile on this map (data/dungeonCrawlTiles.js's DUNGEON_CRAWL_PACKS;
    // the book's own suggested default Tile-selection approach is "Within
    // Theme," i.e. keep one map visually cohesive) — changeable at any
    // time from the map header, which simply re-skins every already-
    // placed Tile (the archetype layout/connectivity never changes, only
    // its art).
    dungeonCrawls: { maps: [], activeId: null },

    // Party-wide resource trackers not tied to any one entity (credits,
    // custom clocks, timers) — the Party tab's member roster is instead a
    // live filter over entities (NPC + #character tag), not stored here.
    // Campaign Turns start at 1: play begins with the first turn.
    party: { trackers: [], starshipCampaignTurn: 1, warbandCampaignTurn: 1 },

    // A flat key/value turn sheet matching the 5PFH Planetfall campaign
    // turn tracker, plus a crew roster that references character/vehicle
    // entities by id rather than duplicating their stats, plus an
    // Encounters log — a fixed 10 rows (direct follow-up request: "default
    // to 10 rows", matching the 5PFH Planetfall Encounters table exactly),
    // each with a free-text note and an optional reference to a Lifeform
    // entity. An existing campaign predating this gets backfilled up to 10
    // by migrate.js rather than seeded here (this only runs for a
    // brand-new campaign).
    colony: { fields: { campaignTurn: 1 }, crew: [], encounters: Array.from({ length: 10 }, () => ({ id: uid('enc'), note: '', entityId: '' })) },

    // Combat Initiative Tracker (direct request) — an ordered list of
    // {id, entityId} rows, own stable row id distinct from the referenced
    // entity (same shape Colony's Crew Roster/Encounters rows already
    // use). Real per-campaign state, survives reload; the panel's own
    // open/closed visibility is ephemeral UI state (shell.js), not stored
    // here. activeEntryId (direct follow-up request: "click-to-highlight
    // ... 'active combatant'") is which row's own id is the current turn
    // pointer, or null if none is marked — also real, persisted state, so
    // a GM reloading mid-fight doesn't lose track of whose turn it was.
    combatTracker: { entries: [], activeEntryId: null },

    // Turn Step workflow PLAY POSITION (design/adr/rules-profiles-multi-
    // campaign.md) — which step the GM is currently on, real per-campaign
    // state (unlike the step DEFINITIONS themselves, which live in the
    // shared appConfig.turnStepLists inventory and are only ever read here
    // via store.get()'s overlay, never persisted onto the campaign
    // document — see domain/turnStepLists.js). Direct follow-up request
    // (the Campaign panel's Colony and Starship tabs each walk through
    // their OWN turn-step list independently): keyed by SLOT ('colony'/
    // 'starship'), not a single flat position — each slot's groupId/
    // stepIndex is null/0 until the GM clicks Next Step the first time
    // for that tab. returnStack holds { groupId, stepIndex } entries to
    // resume a parent list after a branch reaches its own end — see
    // domain/turnSteps.js's advanceTurnStep/retreatTurnStep.
    turnStepProgress: {
      colony: { groupId: null, stepIndex: 0, returnStack: [] },
      starship: { groupId: null, stepIndex: 0, returnStack: [] },
      // Five Leagues from the Borderlands' own Warband tab (Campaign panel)
      // — a real 3rd slot, same shape as colony/starship above.
      warband: { groupId: null, stepIndex: 0, returnStack: [] },
    },
    // Which Turn Step List (appConfig.turnStepLists, by id) backs each
    // Campaign-panel tab — real per-campaign state (a GM's own choice),
    // distinct from the shared list CONTENT itself. Defaulted by
    // migrate.js to the "Planetfall"/"5PFH"-named lists; null until then
    // (e.g. mid-migration) means that tab has no current step to show.
    turnStepSlotAssignments: { colony: null, starship: null, warband: null },

    // Crew Tasks PLAY state (design/adr/rules-profiles-multi-campaign.md,
    // direct follow-up request) — which party members have already
    // performed a crew task THIS Campaign Turn (Colony's dl2 crew-task box
    // filters them out of the eligible dropdown once logged). Reset to []
    // whenever the Campaign Turn actually advances (colony.js's own
    // advanceCampaignTurnWithAccrual), never by a manual Campaign Turn
    // field edit. The task DEFINITIONS themselves live on the active Rules
    // Profile (crewTasks.tasks, only ever read here via store.get()'s
    // overlay, same as turnSteps above) — see domain/crewTasks.js.
    crewTaskProgress: { doneMemberIds: [], assignments: {} },

    // A tree of freeform reference documents (docs/adr/0017-multi-doc-
    // guide-tree.md) — each a table of contents with @mentions/@[Doc]
    // pointers into the Cast and Document Library. `docs` is populated
    // lazily by domain/guide.js's ensureGuide() (same seed-then-lazy-init
    // posture as ensureOracles/ensureFactionFields elsewhere in this repo)
    // rather than here, so an old campaign's single `{text}` shape
    // migrates losslessly into the first root doc the first time it's read.
    guide: {
      docs: [], activeId: null,
      // Ruleset ids whose default Guide ToC (data/rulesetGuideDefaults.js,
      // domain/rulesetGuide.js's ensureRulesetGuideDefault) has already
      // been auto-seeded at least once for this campaign — a one-time
      // courtesy, not an enforced invariant: a GM who later deletes that
      // entry keeps it deleted (never silently resurrected on the next
      // load/switch), matching the direct instruction "If the Guide entry
      // was removed or missing, prompt the user to create one" rather than
      // just re-adding it.
      seededRulesets: [],
    },

    settings: {
      genre: 'Hostile',  // genre-aware, not genre-locked
      // genrePack/tradeEconomyModel/statRuleset/rulesProviderChoices/
      // gameSystemActivations/partyHeadlineFields below are INERT as of
      // the Rules Profile feature (design/adr/rules-profiles-multi-
      // campaign.md) — a Rules Profile now owns these, and store.get()
      // overlays the active profile's values onto this object on every
      // read, shadowing whatever's persisted here. Kept declared (not
      // removed) only so an old exported campaign JSON stays losslessly
      // importable per migration rule 5 — same "preserved but inert"
      // posture as `director`/`form` below. Never read these fields
      // directly; read them off the active profile (store.getActiveProfile()
      // or the overlaid doc.settings, which is the same thing).
      genrePack: 'hostile',
      tradeEconomyModel: 'hostile',
      tone: '',
      statRuleset: 'starforged',
      cie: {},           // Campaign Intelligence Engine settings
      entityTemplates: {},
      // Bestiary statblock field templates, keyed by game system id —
      // overrides data/statblockTemplates.js defaults once a system is
      // edited (see domain/statblockTemplates.js). Empty = all defaults.
      statblockTemplates: {},
      // Whether a rich-text field's formatting toolbar starts collapsed
      // (UX batch, default flipped true in docs/adr/0032 for a denser
      // mobile-friendly out-of-the-box layout) — a per-GM display
      // preference, not campaign content. A toolbar's actual shown/hidden
      // state also depends on any per-field override the GM has made this
      // session (ui.collapsedToolbars, ephemeral — see mentionEditor.js's
      // toolbarCollapsed()). Additive default only — an existing campaign
      // that already saved an explicit value (including a prior `false`)
      // is untouched; this only changes a brand-new campaign's default.
      toolbarCollapsedByDefault: true,
      // Rules Constitution (docs/adr/0032): the GM's chosen provider per
      // gameplay area (data/rulesConstitution.js's GAMEPLAY_AREAS ids),
      // e.g. { factions: 'gmatlascore' }. An unset area key falls back to
      // that area's own first-listed provider (resolveProviderChoice) —
      // only `factions` actually changes app behavior today
      // (data/factionRulesProviders.js reads this same key); every other
      // area is a recorded preference for the still-future Phase 9 Rules
      // Lens recommender.
      rulesProviderChoices: {},
      // Game System Activation gate (docs/adr/0032): whether a
      // `requiresActivation` provider (RULES_PROVIDERS.swn today — its
      // Faction Turn Engine transcribes real SWN content) is usable. A
      // fresh campaign starts every gated system OFF (GMAtlas Core is the
      // effective default) since this app deploys publicly; migrate.js
      // grandfathers this to `true` for a campaign that already has real
      // SWN faction-turn data, so nothing already built breaks.
      gameSystemActivations: { swn: false },
      // Living Faction Engine Phase B: a scene is the closest proxy this
      // app has for "a unit of party activity has passed" —
      // scenesSinceLastRound increments once per scene generated
      // (domain/session.js's continueStory/suggestNextWithLens);
      // factionTurnEngine.js's isFactionRoundDue() compares it against
      // scenesPerRound to surface a Co-Pilot nudge. Purely a reminder —
      // never auto-advances a faction turn (Article II).
      factionPacing: { scenesPerRound: 3, scenesSinceLastRound: 0 },
      // Settings -> Factions tab: whether the Faction/Corporate Powers
      // (or fantasy's Faction Turns)/Faction Encounter oracle table groups
      // appear in the Oracle drawer's browse tree at all (domain/oracles.js's
      // excludeFactionOracleTables). Campaign-scoped (not profile-scoped,
      // matching factionPacing just above) since it's a per-campaign GM
      // preference about oracle clutter, not a ruleset capability. Default
      // true (visible) — only hides the browse tree; Faction Events/Faction
      // Conflict's own generators roll from these tables directly and are
      // unaffected either way.
      factionOraclesEnabled: true,
      // Which track-field names "headline" on a collapsed Party Roster
      // member row as small right-aligned counters (direct request — "GM
      // picks per-ruleset which fields surface"), matched case-insensitively
      // against a member's own statblock track field keys wherever they're
      // found (Character Sheet or Bestiary groups alike). Defaults to the
      // two named in the request; a GM on a ruleset with differently-named
      // resources (5PFH's Luck/XP) edits this list in Settings.
      partyHeadlineFields: ['Health', 'Momentum'],
      // 3D dice (src/ui/diceBox3d.js, direct request — the same @3d-dice/
      // dice-box module Iron Fellowship/Crew-Link uses): whether a roll
      // plays the animated 3D dice before showing the usual outcome card.
      // Defaults on; a GM toggles it off in Settings if the ~1s animation
      // slows down rapid-fire rolling. Has no effect at all over file://
      // (dice-box's assets can't load there regardless — see diceBox3d.js)
      // or on a device where it fails to load — both fall back to the
      // instant 2D card exactly as if this were false, silently.
      dice3dEnabled: true,
      // Direct follow-up request: "add a settings tab for selecting dice
      // type and color options" — dice3dTheme is one of DICE_3D_THEMES'
      // own ids (data/dice3dThemes.js), each a real vendored dice-box theme
      // (assets/vendor/dice-box/assets/themes/<id>/); dice3dColor is an
      // optional hex override ('' = use the theme's own built-in default
      // color, e.g. Rust's #aa4f4a) — only visibly affects a theme whose
      // own material type is 'color' (Default/Smooth/Gemstone/Rust); Dice
      // of Rolling/Wooden are fixed-texture ('standard') and ignore it,
      // same as the real theme's own printed-dice look would.
      dice3dTheme: 'default',
      dice3dColor: '',
      form: {},          // legacy Story Director form fields, preserved verbatim
      ui: { activeCenterTab: 'journal', activeLeftTab: 'entityList', oracleFilter: '', entityFilter: '', docFilter: '', docTagFilter: [] },
    },

    drawers: {
      widths: { journal: 450, oracle: 350, entities: 520, graph: 600, documents: 400, settings: 360 },
      open: [],
    },

    // Anything a migration could not confidently map lands here so the
    // transformation provably drops nothing. Inspected by tests.
    _legacy: {},
  };
}

// A Rules Profile bundles: which of GATEABLE_MODULES are visible, what
// fills the Storyboard's three positions, and the six ruleset fields that
// used to live directly on a campaign's `settings` (see the comment on
// defaultCampaign().settings.genrePack above). Shared across every campaign
// that picks it — editing a profile changes it everywhere it's used, by
// design (design/adr/rules-profiles-multi-campaign.md).
export function defaultRulesProfile(name = 'Default', now = new Date().toISOString()) {
  return {
    id: uid('profile'),
    name,
    createdAt: now,
    updatedAt: now,
    // Values are CONTENT ids, a deliberately separate namespace from this
    // object's own keys (the three fixed SLOT names) — 'dashboard'/
    // 'narrative'/'copilot' mean "this position's own built-in content"
    // (the former Dashboard/Narrative/Advisor); any other DRAWERS id
    // (colony, world-tracker, party, trade, …) is equally valid here.
    // Content ids must never equal a slot name (domain/rulesProfiles.js's
    // resolvePositionContentId treats that as legacy/unset data) — this is
    // what lets a freed built-in, opened directly from the top nav once
    // something else occupies its slot, render itself instead of being
    // mistaken for a reference back to whatever now fills that slot.
    storyboardPositions: { composer: 'dashboard', navigator: 'narrative', advisor: 'copilot' },
    // Where the Wiki opens: 'same' tab, a new 'tab' (default) or a new 'window'.
    wikiOpenIn: 'tab',
    moduleEnabled: GATEABLE_MODULES.reduce((acc, id) => { acc[id] = true; return acc; }, {}),
    ruleset: {
      // Phase A audit (A4): 'hostile' is no longer a Genre Pack id (it's
      // now a Game System inside the 'sci-fi-generic' pack — see
      // data/genrePacks.js) — a brand-new profile's default Genre Pack is
      // that umbrella pack, unchanged in actual oracle content (same
      // SCENE_TABLES) from what 'hostile' used to point at directly.
      genrePack: 'sci-fi-generic',
      tradeEconomyModel: 'hostile',
      statRuleset: 'starforged',
      rulesProviderChoices: {},
      // Inert since install-wide Licenses + Rules Constitution picks
      // (design/adr/licenses-and-rules-constitution.md). Still read once by
      // rulesProfiles.js's migrateLicensesFromActivations, which is how a
      // brand-new install starts owning 5PFH/Planetfall with the Starship
      // and Colony tabs on, same as before.
      gameSystemActivations: { swn: false, fivepfh: true, planetfall: true },
      partyHeadlineFields: ['Health', 'Momentum'],
    },
    // NOTE: Turn Step content used to live here (profile.turnSteps) but is
    // now a standalone, shared appConfig.turnStepLists inventory (direct
    // follow-up request — "create an inventory of Turn Step List profiles
    // managed in Settings") — see domain/turnStepLists.js and
    // appConfig.turnStepLists below, plus campaign.turnStepSlotAssignments
    // (this file, defaultCampaign) for which list backs which Campaign-
    // panel tab. A profile no longer owns turn-step content directly.
    // Crew Tasks (design/adr/rules-profiles-multi-campaign.md, direct
    // follow-up request): a Rules Profile's own reorderable flat list of
    // crew-job definitions Colony's dl2 crew-task box picks from. Empty by
    // default, same "opt-in via Load Defaults" philosophy as turnSteps
    // above — src/data/crewTasksDefault5pfh.js is the seed content a GM
    // opts into via "Load 5PFH Default Crew Tasks," never auto-applied to
    // an arbitrary profile. Shape: [{ id, label, text }] — see
    // domain/crewTasks.js.
    crewTasks: { tasks: [] },
  };
}

// The app-level registry: which campaigns exist (a lightweight index, not
// full documents — each campaign's actual document lives under its own
// store.js key), which Rules Profiles exist, and which campaign is active.
// Separate from any one campaign document since a profile is shared across
// campaigns and a campaign list obviously can't live inside one campaign.
export function defaultAppConfig() {
  // tocLibrary: {[sourceKey]: {docTitle, entries, scannedAt}} — every PDF
  // outline scan, remembered across campaigns (design/adr/reference-toc-library.md).
  return { activeCampaignId: null, campaigns: [], profiles: [], turnStepLists: [], tocLibrary: {} };
}

// A single named, reorderable Turn Step List — shared across every Rules
// Profile/campaign (direct follow-up request: "create an inventory of Turn
// Step List profiles managed in Settings," instead of one list trapped
// inside a single Rules Profile). Shape: [{ id, label, steps: [{ id, text,
// branchTo }] }] per group, same as the old profile-scoped shape — see
// domain/turnStepLists.js (definition mutators) and domain/turnSteps.js
// (play-position functions, now slot-parameterized).
// `ruleset` (additive, default null) tags a list with a Game System id
// (rulesConstitution.js's RULES_PROVIDERS ids, e.g. 'fivepfh'/'planetfall'/
// 'fiveleagues') or a Genre Pack id for an unaligned/generic list — read by
// domain/rulesProfiles.js's matchesProfileRuleset to filter the Rulesets
// tab's Turn Step sub-tab list-switcher by the profile currently being
// edited. null means "always shown, never hidden" (every GM-created custom
// list defaults to this). migrate.js backfills the 3 seeded lists by name.
export function defaultTurnStepList(name = 'New List', now = new Date().toISOString()) {
  return { id: uid('tsl'), name, createdAt: now, updatedAt: now, groups: [], ruleset: null };
}

/** Deep-merge a partial document onto defaults so old/partial docs stay valid. */
export function withDefaults(partial, now) {
  const base = defaultCampaign(now);
  return deepMerge(base, partial || {});
}

export function deepMerge(target, source) {
  if (!isObject(target) || !isObject(source)) return source === undefined ? target : source;
  const out = Array.isArray(target) ? target.slice() : { ...target };
  for (const key of Object.keys(source)) {
    const sv = source[key];
    if (isObject(sv) && isObject(out[key])) out[key] = deepMerge(out[key], sv);
    else out[key] = sv;
  }
  return out;
}

export function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}
