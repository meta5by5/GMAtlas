// migrate.js — data-safety layer. Written BEFORE any UI, on purpose.
//
// Two jobs:
//   1. Absorb the ~15 legacy localStorage keys (v0.53 and older "hostile*")
//      into ONE unified campaign document.
//   2. Upgrade any document to the current SCHEMA_VERSION.
//
// Guarantee: nothing is dropped. Anything a rule does not explicitly map is
// preserved under `_legacy`, and the test suite asserts every legacy key is
// reachable in the result.
//
// Pure functions. No DOM, no localStorage. Runnable in the browser and Node.

import {
  SCHEMA_VERSION, APP_NAME, defaultCampaign, defaultAppConfig, defaultRulesProfile, defaultTurnStepList, withDefaults, deepMerge, isObject,
} from './schema.js';
import { TURN_STEPS_5PFH } from '../data/turnStepsDefault5pfh.js';
import { PLANETFALL_TURN_STEPS } from '../data/turnStepListPlanetfall.js';
import { TURN_STEPS_FIVE_LEAGUES } from '../data/turnStepListFiveLeagues.js';
import { CREW_TASKS_5PFH } from '../data/crewTasksDefault5pfh.js';
import { MAX_ENCOUNTERS } from '../domain/colony.js';
import { hasCharacterTag, isPristineStatblockGroup, renameLegacyToughFields } from '../domain/statblocks.js';
import { tagLegacyModuleTrackers, ensurePartyMemberships } from '../domain/party.js';

// In place, as the rest of migration works: the players' Party memberships.
function joinPlayersToParty(d) {
  const joined = ensurePartyMemberships(d);
  if (joined !== d) Object.assign(d, joined);
}
import { ensurePartyFaction } from '../domain/entities.js';
import { normalizeFactionsState, seedMigratedLedger, adoptFactionPacing } from '../domain/factionState.js';
import { dnd5eStoryboardProfile, fiveLeaguesStoryboardProfile, FIVE_PARSECS_PROFILE_NAME, FIVE_PARSECS_HEADLINE_FIELDS } from '../domain/rulesProfiles.js';

// Every legacy key the old app is known to write, plus the very old aliases.
export const LEGACY_KEYS = [
  'sagaAtlasSceneOracleV1',          // main store (mirrors the campaign export)
  'hostileSceneOracleV1',            // pre-rebrand main store
  'sagaAtlasStoryDirectorV2',
  'sagaAtlasStoryDirectorV1',
  'sagaAtlasStoryDirectorContextCascadeV5',
  'sagaAtlasStoryDirectorContextCascadeV4',
  'sagaAtlasStoryDirectorContextCascadeV3',
  'sagaAtlasStoryDirectorContextCascadeV2',
  'sagaAtlasOracleTableOverridesV1',
  'sagaAtlasEntityTemplatesV1',
  'sagaAtlasCieSettingsV1',
  'sagaAtlasPdfOpenTabs',
  'sagaAtlasPdfLastPages',
  'sagaAtlasPdfRestorePrompted',
  'sagaAtlasGithubDocsSyncedOnce',
];

// Fields that live at the top level of a v0.53 `state` export.
const V053_STATE_FIELDS = [
  'campaignName', 'planet', 'biome', 'locationType', 'surroundings', 'intent',
  'pacing', 'phase', 'threatLevel', 'mysteryLevel', 'currentThread', 'missionSeed',
  'worldSeed', 'predictability', 'useContinuity', 'escalateOnComplication',
  'useConflictArchitecture', 'lynxShip',
];

/**
 * Decide what a parsed import is and route it.
 * @param {object} parsed - JSON.parse of an imported file.
 * @returns {object} a current-version campaign document.
 */
export function importCampaign(parsed, now = new Date().toISOString()) {
  if (!isObject(parsed)) return defaultCampaign(now);
  // Already one of our documents → just upgrade it.
  if (typeof parsed.schemaVersion === 'number') return migrateDocument(parsed, now);
  // Otherwise treat it as a legacy v0.53 `state` export.
  return migrateFromLegacyKeys({ sagaAtlasSceneOracleV1: parsed }, now);
}

/**
 * Fold a map of { legacyKey: parsedValue } into one unified document.
 * Pass whatever legacy keys you found (missing keys are fine).
 */
export function migrateFromLegacyKeys(keys = {}, now = new Date().toISOString()) {
  const doc = defaultCampaign(now);

  // --- main state (v0.53 or pre-rebrand) --------------------------------
  const main = keys.sagaAtlasSceneOracleV1 || keys.hostileSceneOracleV1 || {};
  if (isObject(main)) {
    if (main.campaignName) doc.meta.title = main.campaignName;
    if (main.updatedAt) doc.meta.updatedAt = main.updatedAt;

    // WHO/WHERE/WHAT/WHY/HOW context, derived once at migration time and then
    // owned as a first-class model going forward.
    doc.context.what.situation = main.currentThread || '';
    if (main.intent) doc.context.what.intent = main.intent;
    if (typeof main.threatLevel === 'number') doc.context.what.threat = main.threatLevel;
    if (typeof main.mysteryLevel === 'number') doc.context.what.mystery = main.mysteryLevel;
    doc.context.where.summary = [main.locationType, main.surroundings].filter(Boolean).join(' — ');
    if (main.pacing) doc.context.how.summary = main.pacing;

    // Domain collections carry over verbatim.
    if (Array.isArray(main.sceneLog)) doc.scenes = main.sceneLog;
    if (Array.isArray(main.journal)) doc.journal = main.journal;
    if (isObject(main.entities)) {
      doc.entities = deepMerge(doc.entities, main.entities);
      if (!Array.isArray(doc.entities.items)) doc.entities.items = [];
      if (!Array.isArray(doc.entities.history)) doc.entities.history = [];
    }
    if (isObject(main.oracleUsage)) doc.oracles.usage = main.oracleUsage;

    // Legacy Story Director form fields preserved verbatim (lossless).
    for (const f of V053_STATE_FIELDS) {
      if (main[f] !== undefined) doc.settings.form[f] = main[f];
    }

    // UI state, separated from domain data.
    if (main.activeCenterTab) doc.settings.ui.activeCenterTab = main.activeCenterTab;
    if (main.activeLeftTab) doc.settings.ui.activeLeftTab = main.activeLeftTab;
    if (main.oracleFilter) doc.settings.ui.oracleFilter = main.oracleFilter;
    if (main.entityFilter) doc.settings.ui.entityFilter = main.entityFilter;
    if (isObject(main.entityTagCatalog)) doc.settings.entityTagCatalog = main.entityTagCatalog;

    // Anything else on the old state object we did not name explicitly.
    doc._legacy.mainStateExtras = pickUnknown(main, [
      ...V053_STATE_FIELDS, 'campaignName', 'updatedAt', 'currentThread', 'intent',
      'sceneLog', 'journal', 'entities', 'oracleUsage', 'activeCenterTab',
      'activeLeftTab', 'oracleFilter', 'entityFilter', 'entityTagCatalog',
      'lastSceneText', 'sceneSegments',
    ]);
  }

  // --- Story Director (keep newest generation, preserve all) ------------
  const director = keys.sagaAtlasStoryDirectorV2 || keys.sagaAtlasStoryDirectorV1;
  if (isObject(director)) doc.director = deepMerge(doc.director, director);

  const cascade =
    keys.sagaAtlasStoryDirectorContextCascadeV5 ||
    keys.sagaAtlasStoryDirectorContextCascadeV4 ||
    keys.sagaAtlasStoryDirectorContextCascadeV3 ||
    keys.sagaAtlasStoryDirectorContextCascadeV2;
  if (isObject(cascade)) doc.director.cascade = cascade;

  // --- oracle overrides, entity templates, CIE, documents ---------------
  if (isObject(keys.sagaAtlasOracleTableOverridesV1)) {
    doc.oracles.overrides = keys.sagaAtlasOracleTableOverridesV1;
  }
  if (isObject(keys.sagaAtlasEntityTemplatesV1)) {
    doc.settings.entityTemplates = keys.sagaAtlasEntityTemplatesV1;
  }
  if (isObject(keys.sagaAtlasCieSettingsV1)) {
    doc.settings.cie = keys.sagaAtlasCieSettingsV1;
  }
  if (keys.sagaAtlasPdfOpenTabs !== undefined) doc.documents.openTabs = keys.sagaAtlasPdfOpenTabs;
  if (keys.sagaAtlasPdfLastPages !== undefined) doc.documents.lastPages = keys.sagaAtlasPdfLastPages;

  // --- catch-all: any legacy key we did not explicitly handle -----------
  const handled = new Set([
    'sagaAtlasSceneOracleV1', 'hostileSceneOracleV1',
    'sagaAtlasStoryDirectorV2', 'sagaAtlasStoryDirectorV1',
    'sagaAtlasStoryDirectorContextCascadeV5', 'sagaAtlasStoryDirectorContextCascadeV4',
    'sagaAtlasStoryDirectorContextCascadeV3', 'sagaAtlasStoryDirectorContextCascadeV2',
    'sagaAtlasOracleTableOverridesV1', 'sagaAtlasEntityTemplatesV1',
    'sagaAtlasCieSettingsV1', 'sagaAtlasPdfOpenTabs', 'sagaAtlasPdfLastPages',
  ]);
  for (const [k, v] of Object.entries(keys)) {
    if (v === undefined || v === null) continue;
    if (!handled.has(k)) doc._legacy[k] = v;
  }

  ensurePartyFaction(doc);
  joinPlayersToParty(doc);
  return doc;
}

/** Upgrade an existing document to the current schema version. */
export function migrateDocument(doc, now = new Date().toISOString()) {
  let d = withDefaults(doc, now);
  // Future upgrades run here in order:
  // while (d.schemaVersion < SCHEMA_VERSION) { ...step...; d.schemaVersion++; }

  // Game System Activation grandfather step (docs/adr/0032): a fresh
  // campaign starts every `requiresActivation` provider OFF (see
  // schema.js's default), since this app also deploys publicly and "owned
  // the sourcebook, personal use" no longer holds by default. But a
  // campaign that already has real SWN Faction Turn Engine data (built
  // under docs/adr/0031, before this gate existed) must not suddenly read
  // as gated — check the ORIGINAL incoming `doc` (not the defaulted `d`,
  // which already carries the schema default) for any sign SWN was
  // already in real use: a committed factionEvents entry, or a faction
  // entity with real Faction Turn Engine fields set. Only fires once — a
  // doc that already has an explicit `gameSystemActivations` value (this
  // step already ran, or a GM has since toggled it by hand) is left alone.
  const hasExplicitActivations = !!(doc && doc.settings && doc.settings.gameSystemActivations !== undefined);
  if (!hasExplicitActivations) {
    const legacySwnUsage = !!(
      (Array.isArray(doc && doc.factionEvents) && doc.factionEvents.length) ||
      (doc && doc.entities && Array.isArray(doc.entities.items) && doc.entities.items.some((e) => (
        e && e.type === 'faction' && (e.hp !== undefined || e.currentGoalId || (Array.isArray(e.factionAssets) && e.factionAssets.length))
      )))
    );
    if (legacySwnUsage) {
      d.settings = d.settings || {};
      d.settings.gameSystemActivations = { ...(d.settings.gameSystemActivations || {}), swn: true };
    }
  }

  // Colony Encounters backfill (direct follow-up request — "default to 10
  // rows"): schema.js's defaultCampaign() only seeds the full fixed-size
  // grid for a BRAND NEW campaign — withDefaults' deepMerge (schema.js)
  // replaces an existing array wholesale rather than padding it, so a
  // campaign that already has colony.encounters (any length, including
  // none, pre-dating this feature) needs its own explicit top-up here.
  // Additive only — never drops or reorders a row already present.
  if (!d.colony || typeof d.colony !== 'object') d.colony = { fields: {}, crew: [], encounters: [] };
  if (!Array.isArray(d.colony.encounters)) d.colony.encounters = [];
  while (d.colony.encounters.length < MAX_ENCOUNTERS) {
    const n = d.colony.encounters.length;
    d.colony.encounters.push({ id: `enc_${Date.now().toString(36)}_${n}_${Math.random().toString(36).slice(2, 6)}`, note: '', entityId: '' });
  }

  // Combat Initiative Tracker (direct request) — additive backfill for any
  // campaign predating this feature, same posture as Colony Encounters
  // just above. activeEntryId (direct follow-up request — the "active
  // combatant" highlight) backfilled separately since a campaign could
  // already have real entries from before that follow-up landed.
  if (!d.combatTracker || typeof d.combatTracker !== 'object' || !Array.isArray(d.combatTracker.entries)) {
    d.combatTracker = { entries: [], activeEntryId: null };
  }
  if (!('activeEntryId' in d.combatTracker)) d.combatTracker.activeEntryId = null;

  // Turn Step Lists (direct follow-up request: "create an inventory of Turn
  // Step List profiles managed in Settings"): turnStepProgress used to be
  // one flat { groupId, stepIndex, returnStack } — now it's slot-keyed
  // ({ colony: {...}, starship: {...} }, domain/turnSteps.js), since the
  // Campaign panel's two tabs each need an independent play position.
  // withDefaults' deepMerge (schema.js) can't tell "replace" from "merge"
  // for a plain object the way it does for arrays, so an old flat
  // turnStepProgress would otherwise survive alongside the new nested
  // shape as stray top-level groupId/stepIndex/returnStack keys sitting
  // next to colony/starship — detect that exact old shape on the ORIGINAL
  // incoming `doc` and fold it into turnStepProgress.starship (the old
  // content was always the 5PFH sequence, now the Starship tab's own list),
  // leaving colony's fresh nested default alone. Only fires once — a doc
  // already shaped correctly (has `turnStepProgress.colony` or no
  // `turnStepProgress.groupId` at all) is left untouched.
  const legacyProgress = doc && doc.turnStepProgress;
  if (legacyProgress && typeof legacyProgress === 'object' && legacyProgress.groupId !== undefined && !legacyProgress.colony) {
    d.turnStepProgress = {
      colony: { groupId: null, stepIndex: 0, returnStack: [] },
      starship: {
        groupId: legacyProgress.groupId || null,
        stepIndex: legacyProgress.stepIndex || 0,
        returnStack: Array.isArray(legacyProgress.returnStack) ? legacyProgress.returnStack : [],
      },
    };
  }

  // Phase A audit (A4): "hostile" stopped being a Genre Pack id — it's now
  // a Game System inside the "sci-fi-generic" pack (data/genrePacks.js),
  // same underlying oracle content either way. Rewritten here for data
  // cleanliness on the RAW campaign document's own (mostly inert, post-
  // Rules-Profiles) settings.genrePack field — genrePacks.js's own
  // findGenrePack() also permanently aliases the old id as a second,
  // belt-and-suspenders safety net, so a value that somehow reaches
  // runtime unmigrated (an old export re-imported later) still resolves
  // correctly rather than silently losing its oracle flavor.
  if (d.settings && d.settings.genrePack === 'hostile') d.settings.genrePack = 'sci-fi-generic';

  // Direct follow-up request: "add a protected tag for Location types
  // called World that adds those sections and fields to the entity
  // record" — World Profile/World Demographics' own render gate
  // (drawers/index.js) moved from a loose "does this Location have any
  // UWP data at all" heuristic to an explicit #World tag (plus the
  // sci-fi genre pack). A campaign that already entered real UWP/
  // Demographics data (or was #system/#star tagged, which used to
  // auto-show the card on its own) under the OLD heuristic must not go
  // dark the instant this ships — backfill the tag onto every such
  // Location so nothing already-visible becomes invisible. Checked
  // against the ORIGINAL incoming `doc`'s own field values (its schema-
  // defaulted twin `d` would read identically here anyway — every one
  // of these fields defaults to '' /false/[] — but matching doc is this
  // file's own established convention for "was this genuinely in use
  // before"). Idempotent — a tag already present (any case/whitespace)
  // is left alone, never duplicated.
  if (doc && doc.entities && Array.isArray(doc.entities.items)) {
    for (const orig of doc.entities.items) {
      if (!orig || orig.type !== 'location') continue;
      const hadWorldData = !!(orig.hex || orig.zone || orig.worldSize || orig.atmosphere || orig.biome || orig.hydrographics || orig.gasGiant ||
        orig.starport || (Array.isArray(orig.bases) && orig.bases.length) || orig.techLevel || orig.lawLevel ||
        (Array.isArray(orig.tradeCodes) && orig.tradeCodes.length) || orig.developmentLevel || orig.population || orig.government ||
        (Array.isArray(orig.tags) && orig.tags.some((t) => t === 'system' || t === 'star')));
      if (!hadWorldData) continue;
      const e = d.entities.items.find((x) => x.id === orig.id);
      if (!e) continue;
      if (!Array.isArray(e.tags)) e.tags = [];
      if (!e.tags.some((t) => /^world$/i.test(String(t).trim()))) e.tags.push('World');
    }
  }

  // The Five Parsecs and Planetfall Bestiary statblocks call the field Tough,
  // like the 5PFH character sheet does; an existing one's Toughness is
  // renamed in place (values kept). Before the pristine check below, which
  // compares against today's templates. Idempotent.
  d = renameLegacyToughFields(d);

  // A Character has no Bestiary statblock: drop the untouched auto-created
  // one an NPC used to keep (hidden) after being tagged #character. An
  // edited one stays, inactive, for the GM to remove from the Entity Editor.
  // Idempotent.
  if (d.entities && Array.isArray(d.entities.items)) {
    for (const e of d.entities.items) {
      if (!e || (e.type !== 'npc' && e.type !== 'lifeform') || !hasCharacterTag(e) || !Array.isArray(e.statblocks)) continue;
      e.statblocks = e.statblocks.filter((g) => !(g.kind === 'npc' && g.archived && isPristineStatblockGroup(g, d.settings)));
    }
  }

  // Module-seeded Party Trackers from before trackers carried a moduleId get
  // tagged, so a later game-system change can remove them (party.js).
  d = tagLegacyModuleTrackers(d);

  // Version 2 (design/Faction-baseline.md B4.12): the `factions` subtree is
  // filled in (withDefaults already did, normalize guards a malformed one),
  // and a document from before it gets its Ledger seeded once from its
  // allied_with/rival_of faction edges. The seed is idempotent by id.
  normalizeFactionsState(d);
  // F7: the older Faction Events pacing becomes the Faction Turn's "every N
  // Encounters", read once.
  adoptFactionPacing(d, doc);
  const fromVersion = typeof (doc && doc.schemaVersion) === 'number' ? doc.schemaVersion : 0;
  if (fromVersion < 2) d = seedMigratedLedger(d, now);
  // Version 3 (direct request 2026-11-25), once: in a sci-fi campaign, the
  // stars imported from the two Hostile zone packs (tagged hostile-canon and
  // star) also become #system, as a fresh import now tags them, so their
  // worlds resolve a System. Nothing else changes.
  if (fromVersion < 3) tagHostileStarsAsSystems(d);
  if (fromVersion < 4) startCampaignTurnsAtOne(d);
  // Every campaign has the party's own faction (2026-12-04); a hand-made
  // "The Party" faction becomes it, keeping its notes and links.
  ensurePartyFaction(d);
  // …and every player (a #character NPC) is a member of it.
  joinPlayersToParty(d);

  d.schemaVersion = SCHEMA_VERSION;
  d.app = APP_NAME;
  return d;
}

// A sci-fi campaign's Genre Pack ('hostile' is sci-fi-generic's old id; unset
// means the default, sci-fi).
function isScifiDoc(d) {
  const pack = (d && d.settings && d.settings.genrePack) || 'sci-fi-generic';
  return pack === 'sci-fi-generic' || pack === 'hostile';
}
/** Adds #system to every Hostile canon star (tags hostile-canon + star)
 *  without it, in a sci-fi campaign. Mutates `d` (the migration's own
 *  working copy). Idempotent. */
// One-time, schema version 4 (direct request, 2026-11-26): play begins
// with Campaign Turn 1, so a Starship, Warband or Colony turn counter that
// is missing, 0 or negative becomes 1. Any real turn number is kept.
function startCampaignTurnsAtOne(d) {
  const one = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 1 ? v : 1; };
  if (d.party && typeof d.party === 'object') {
    d.party.starshipCampaignTurn = one(d.party.starshipCampaignTurn);
    d.party.warbandCampaignTurn = one(d.party.warbandCampaignTurn);
  }
  if (d.colony && typeof d.colony === 'object') {
    if (!d.colony.fields || typeof d.colony.fields !== 'object') d.colony.fields = {};
    d.colony.fields.campaignTurn = one(d.colony.fields.campaignTurn);
  }
}

function tagHostileStarsAsSystems(d) {
  if (!isScifiDoc(d) || !d.entities || !Array.isArray(d.entities.items)) return;
  for (const e of d.entities.items) {
    if (!e || !Array.isArray(e.tags)) continue;
    const has = (t) => e.tags.some((x) => String(x).trim().toLowerCase() === t);
    if (has('hostile-canon') && has('star') && !has('system')) e.tags.push('system');
  }
}

/** One-time upgrade path (design/adr/rules-profiles-multi-campaign.md):
 *  a pre-Rules-Profile install has exactly one campaign document and no
 *  appConfig at all. Wraps that single already-migrated document into the
 *  new registry — a "Default" profile carrying its current six ruleset
 *  fields, a "5PFH" profile cloned from Default with Battlemap/Graph/Trade/
 *  Faction Events off and Composer/Navigator/Advisor repointed to Colony/
 *  World Tracker/Party, one campaign entry (the legacy doc's own identity)
 *  assigned to Default and made active. Pure — store.js is the only caller,
 *  responsible for actually persisting the result. */
export function wrapLegacyCampaignIntoAppConfig(legacyDoc, now = new Date().toISOString()) {
  const doc = migrateDocument(legacyDoc, now);
  const settings = doc.settings || {};

  const defaultProfile = defaultRulesProfile('Default', now);
  defaultProfile.ruleset = {
    genrePack: settings.genrePack || 'sci-fi-generic',
    tradeEconomyModel: settings.tradeEconomyModel || 'hostile',
    statRuleset: settings.statRuleset || 'starforged',
    rulesProviderChoices: { ...(settings.rulesProviderChoices || {}) },
    // fivepfh/planetfall default true even on a legacy campaign's own
    // carried-over gameSystemActivations (which predates both keys) — same
    // "Campaign panel tabs visible by default" posture as a brand-new
    // profile (schema.js's defaultRulesProfile), just applied explicitly
    // here since this whole ruleset object is hand-built rather than
    // starting from that default.
    gameSystemActivations: { swn: false, fivepfh: true, planetfall: true, ...(settings.gameSystemActivations || {}) },
    partyHeadlineFields: [...(settings.partyHeadlineFields || ['Health', 'Momentum'])],
  };

  // The Five Parsecs profile plays Five Parsecs from Home as its Module for
  // Profile, with the 5PFH sheet's own Speed/Combat/Tough as its Party
  // Roster headline (an install from before this gets the same through
  // rulesProfiles.js's upgradeFivePfhProfile).
  const fivePfhProfile = defaultRulesProfile(FIVE_PARSECS_PROFILE_NAME, now);
  fivePfhProfile.ruleset = {
    ...defaultProfile.ruleset,
    statRuleset: '5pfh',
    rulesProviderChoices: { ...defaultProfile.ruleset.rulesProviderChoices },
    gameSystemActivations: { ...defaultProfile.ruleset.gameSystemActivations },
    partyHeadlineFields: [...FIVE_PARSECS_HEADLINE_FIELDS],
  };
  fivePfhProfile.moduleEnabled = {
    ...defaultProfile.moduleEnabled,
    trade: false, battlemap: false, graph: false, 'faction-events': false,
  };
  fivePfhProfile.storyboardPositions = { composer: 'colony', navigator: 'world-tracker', advisor: 'party' };
  // Crew Tasks (direct follow-up request) — a first-time install gets the
  // 5PFH Crew Tasks out of the box; an already-migrated install (this
  // function won't run again) gets it via store.js's narrow
  // backfillDefaultCrewTasks instead — see that function's comment.
  fivePfhProfile.crewTasks = { tasks: JSON.parse(JSON.stringify(CREW_TASKS_5PFH)) };

  const campaignEntry = {
    id: doc.meta.id, title: doc.meta.title, profileId: defaultProfile.id, createdAt: now, updatedAt: now,
  };

  // Turn Step Lists (direct follow-up request: "create an inventory of Turn
  // Step List profiles managed in Settings") are a standalone, shared
  // appConfig-level inventory now, not profile content — a first-time
  // install gets both the "5PFH" and "Planetfall" lists out of the box;
  // an already-migrated install gets them via store.js's own
  // backfillTurnStepListInventory instead (domain/turnStepLists.js).
  const fivePfhList = { ...defaultTurnStepList('5PFH', now), ruleset: 'fivepfh', groups: JSON.parse(JSON.stringify(TURN_STEPS_5PFH)) };
  const planetfallList = { ...defaultTurnStepList('Planetfall', now), ruleset: 'planetfall', groups: JSON.parse(JSON.stringify(PLANETFALL_TURN_STEPS)) };
  // The Warband tab (Five Leagues from the Borderlands, its own real 3rd
  // Campaign-panel slot) gets its own seeded list the same way — see
  // store.js's backfillTurnStepListInventory for the already-migrated path.
  const fiveLeaguesList = { ...defaultTurnStepList('Five Leagues', now), ruleset: 'fiveleagues', groups: JSON.parse(JSON.stringify(TURN_STEPS_FIVE_LEAGUES)) };
  // The Campaign panel's Colony tab plays Planetfall, Starship plays base
  // 5PFH (direct follow-up request), Warband plays Five Leagues — real
  // per-campaign state, defaulted here for a first-time install the same
  // way store.js's own backfillCampaignTurnStepSlots does for an
  // already-migrated one.
  doc.turnStepSlotAssignments = { colony: planetfallList.id, starship: fivePfhList.id, warband: fiveLeaguesList.id };

  // D&D 5e (Storyboard) campaign template (direct request) — seeded here
  // for a first-time install; an already-migrated install gets the exact
  // same profile shape via store.js's own backfillDnd5eStoryboardProfile
  // instead (dnd5eStoryboardProfile is the one shared builder both paths
  // call, so they can't drift apart into two different-shaped profiles
  // with the same name).
  const dnd5eProfile = dnd5eStoryboardProfile(now);
  // Five Leagues from the Borderlands campaign template — same split as dnd5e above.
  const fiveLeaguesProfile = fiveLeaguesStoryboardProfile(now);

  const appConfig = {
    ...defaultAppConfig(),
    activeCampaignId: doc.meta.id,
    campaigns: [campaignEntry],
    profiles: [defaultProfile, fivePfhProfile, dnd5eProfile, fiveLeaguesProfile],
    turnStepLists: [fivePfhList, planetfallList, fiveLeaguesList],
  };

  return { appConfig, campaignDoc: doc };
}

/** Read every legacy key from a Storage-like object (browser localStorage). */
export function readLegacyKeys(storage) {
  const out = {};
  for (const key of LEGACY_KEYS) {
    try {
      const raw = storage.getItem(key);
      if (raw != null) out[key] = JSON.parse(raw);
    } catch { /* corrupt value — skip, but never throw */ }
  }
  return out;
}

function pickUnknown(obj, knownKeys) {
  const known = new Set(knownKeys);
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (!known.has(k)) out[k] = v;
  return Object.keys(out).length ? out : undefined;
}
