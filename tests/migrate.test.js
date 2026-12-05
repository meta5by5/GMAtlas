// Migration test suite — run with: node --test
//
// Core promise of Phase 0: no user ever loses data in the transition from
// v0.53's ~15 scattered keys to the single unified document. These tests feed
// a realistic v0.53 export plus every known legacy key and assert that every
// piece of content is reachable in the result.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  importCampaign, migrateFromLegacyKeys, migrateDocument, readLegacyKeys, wrapLegacyCampaignIntoAppConfig, LEGACY_KEYS,
} from '../src/core/migrate.js';
import { SCHEMA_VERSION, defaultCampaign, GATEABLE_MODULES } from '../src/core/schema.js';
import { MAX_ENCOUNTERS } from '../src/domain/colony.js';

const here = dirname(fileURLToPath(import.meta.url));
const v053 = JSON.parse(readFileSync(join(here, 'fixtures', 'v053-export.json'), 'utf8'));

test('importCampaign detects a legacy v0.53 export and produces a current doc', () => {
  const doc = importCampaign(v053);
  assert.equal(doc.schemaVersion, SCHEMA_VERSION);
  assert.equal(doc.app, 'GMAtlas');
});

test('core domain data carries over intact', () => {
  const doc = importCampaign(v053);
  assert.equal(doc.meta.title, 'Hostile Frontier');
  assert.equal(doc.scenes.length, 2);
  assert.equal(doc.journal.length, 2);
  assert.equal(doc.entities.items.filter((e) => e.id !== 'party').length, 2);
  assert.equal(doc.entities.activeId, 'ent_a');
  assert.deepEqual(doc.oracles.usage, { 'Core Oracles': 12, 'Plot Engine': 5 });
});

test('WHO/WHERE/WHAT/WHY/HOW context is derived from v0.53 state', () => {
  const doc = importCampaign(v053);
  assert.equal(doc.context.what.threat, 6);
  assert.equal(doc.context.what.mystery, 4);
  assert.equal(doc.context.what.intent, 'Investigation');
  assert.match(doc.context.what.situation, /medic/);
  assert.equal(doc.context.where.summary, 'Mining facility — Maintenance tunnel');
  assert.equal(doc.context.how.summary, 'Tense');
});

test('legacy Story Director form fields are preserved verbatim', () => {
  const doc = importCampaign(v053);
  const f = doc.settings.form;
  assert.equal(f.planet, 'Rocky world');
  assert.equal(f.missionSeed, v053.missionSeed);
  assert.equal(f.worldSeed, v053.worldSeed);
  assert.equal(f.predictability, 65);
  assert.equal(f.useConflictArchitecture, true);
  assert.deepEqual(f.lynxShip, v053.lynxShip);
});

test('unknown/experimental fields are NOT dropped — captured under _legacy', () => {
  const doc = importCampaign(v053);
  assert.ok(doc._legacy.mainStateExtras, 'unmapped fields should be retained');
  assert.deepEqual(doc._legacy.mainStateExtras.someUnknownExperimentalField, { keepMe: true });
});

test('absorbs the full spread of legacy keys without loss', () => {
  const keys = {
    sagaAtlasSceneOracleV1: v053,
    sagaAtlasStoryDirectorV2: { mode: 'exploration', clock: 3 },
    sagaAtlasStoryDirectorContextCascadeV5: { world: 'Rocky world', site: 'Ore Processing' },
    sagaAtlasOracleTableOverridesV1: { 'Factions>Faction Type': ['Cartel', 'Syndicate'] },
    sagaAtlasEntityTemplatesV1: { npc: { fields: ['role', 'loyalty'] } },
    sagaAtlasCieSettingsV1: { genre: 'Hostile', tone: 'grim', guidance: 'Strong recommendations' },
    sagaAtlasPdfOpenTabs: { activeDocId: 'doc1', tabs: ['doc1', 'doc2'] },
    sagaAtlasPdfLastPages: { doc1: 44 },
    sagaAtlasSomeFutureKey: { mystery: 'value' }, // never-seen key must survive
  };
  const doc = migrateFromLegacyKeys(keys);

  assert.equal(doc.director.mode, 'exploration');
  assert.equal(doc.director.cascade.site, 'Ore Processing');
  assert.deepEqual(doc.oracles.overrides['Factions>Faction Type'], ['Cartel', 'Syndicate']);
  assert.deepEqual(doc.settings.entityTemplates.npc.fields, ['role', 'loyalty']);
  assert.equal(doc.settings.cie.tone, 'grim');
  assert.equal(doc.documents.lastPages.doc1, 44);
  // The unrecognized key is preserved, proving the catch-all works.
  assert.deepEqual(doc._legacy.sagaAtlasSomeFutureKey, { mystery: 'value' });
});

test('pre-rebrand hostileSceneOracleV1 is accepted as the main store', () => {
  const doc = migrateFromLegacyKeys({ hostileSceneOracleV1: { campaignName: 'Old Hostile Save', journal: [] } });
  assert.equal(doc.meta.title, 'Old Hostile Save');
});

test('migrateDocument upgrades and normalizes an existing document', () => {
  const older = { ...defaultCampaign(), schemaVersion: 0, app: 'Whatever' };
  const doc = migrateDocument(older);
  assert.equal(doc.schemaVersion, SCHEMA_VERSION);
  assert.equal(doc.app, 'GMAtlas');
});

// --- docs/adr/0032: Game System Activation grandfather step -----------
test('migrateDocument: a genuinely fresh campaign keeps the schema default — gameSystemActivations.swn stays false (gated)', () => {
  const doc = migrateDocument({ ...defaultCampaign(), schemaVersion: 0 });
  assert.equal(doc.settings.gameSystemActivations.swn, false);
});

test('migrateDocument: a campaign with committed factionEvents and no explicit gameSystemActivations key is grandfathered to swn:true', () => {
  const older = { ...defaultCampaign(), schemaVersion: 0, factionEvents: [{ id: 'fev_x', factionId: 'f1', action: 'buyAsset', outcome: 'success' }] };
  delete older.settings.gameSystemActivations;
  const doc = migrateDocument(older);
  assert.equal(doc.settings.gameSystemActivations.swn, true);
});

test('migrateDocument: a campaign with a faction entity carrying real SWN Faction Turn Engine fields (hp/currentGoalId/factionAssets) and no explicit gameSystemActivations key is also grandfathered to swn:true', () => {
  const older = {
    ...defaultCampaign(), schemaVersion: 0,
    entities: { items: [{ id: 'e1', type: 'faction', name: 'Old Faction', hp: 12, currentGoalId: '', factionAssets: [] }], activeId: null, history: [] },
  };
  delete older.settings.gameSystemActivations;
  const doc = migrateDocument(older);
  assert.equal(doc.settings.gameSystemActivations.swn, true);
});

test('migrateDocument: a campaign that already has an EXPLICIT gameSystemActivations value is left alone, even if it also shows legacy SWN usage', () => {
  const older = {
    ...defaultCampaign(), schemaVersion: 0,
    factionEvents: [{ id: 'fev_x', factionId: 'f1', action: 'buyAsset', outcome: 'success' }],
  };
  older.settings.gameSystemActivations = { swn: false };
  const doc = migrateDocument(older);
  assert.equal(doc.settings.gameSystemActivations.swn, false, 'a GM\'s own explicit choice is never silently overridden');
});

test('round-trip: export → import is stable', () => {
  const doc = importCampaign(v053);
  const roundTripped = importCampaign(JSON.parse(JSON.stringify(doc)));
  assert.equal(roundTripped.meta.title, doc.meta.title);
  assert.equal(roundTripped.scenes.length, doc.scenes.length);
  assert.equal(roundTripped.entities.items.length, doc.entities.items.length);
  assert.deepEqual(roundTripped.settings.form, doc.settings.form);
});

test('readLegacyKeys tolerates corrupt values without throwing', () => {
  const fakeStorage = {
    data: { sagaAtlasSceneOracleV1: '{"campaignName":"Good"}', sagaAtlasCieSettingsV1: '{corrupt' },
    getItem(k) { return this.data[k] ?? null; },
  };
  const keys = readLegacyKeys(fakeStorage);
  assert.equal(keys.sagaAtlasSceneOracleV1.campaignName, 'Good');
  assert.equal(keys.sagaAtlasCieSettingsV1, undefined); // corrupt skipped, not thrown
});

test('LEGACY_KEYS covers the documented v0.53 storage surface', () => {
  for (const k of [
    'sagaAtlasSceneOracleV1', 'sagaAtlasStoryDirectorV2',
    'sagaAtlasStoryDirectorContextCascadeV5', 'sagaAtlasOracleTableOverridesV1',
    'sagaAtlasEntityTemplatesV1', 'sagaAtlasCieSettingsV1',
  ]) {
    assert.ok(LEGACY_KEYS.includes(k), `${k} should be in LEGACY_KEYS`);
  }
});

// --- Rules Profiles + multi-campaign one-time upgrade (design/adr/rules-profiles-multi-campaign.md) ------
test('wrapLegacyCampaignIntoAppConfig: a pre-Rules-Profile single campaign becomes one Default profile carrying its current ruleset, one campaign entry assigned to it, and it is made active', () => {
  const legacy = defaultCampaign();
  legacy.meta.title = 'My Old Campaign';
  legacy.settings.statRuleset = 'traveller';
  legacy.settings.genrePack = 'cyberpunk';
  legacy.settings.partyHeadlineFields = ['Luck', 'XP'];

  const { appConfig, campaignDoc } = wrapLegacyCampaignIntoAppConfig(legacy);

  assert.equal(appConfig.campaigns.length, 1);
  assert.equal(appConfig.campaigns[0].id, campaignDoc.meta.id);
  assert.equal(appConfig.campaigns[0].title, 'My Old Campaign');
  assert.equal(appConfig.activeCampaignId, campaignDoc.meta.id);

  assert.equal(appConfig.profiles.length, 4);
  const [defaultProfile, fivePfhProfile, dnd5eProfile, fiveLeaguesProfile] = appConfig.profiles;
  assert.equal(defaultProfile.name, 'Default');
  assert.equal(appConfig.campaigns[0].profileId, defaultProfile.id);
  assert.equal(defaultProfile.ruleset.statRuleset, 'traveller', 'carries over the legacy doc\'s own ruleset choice');
  assert.equal(defaultProfile.ruleset.genrePack, 'cyberpunk');
  assert.deepEqual(defaultProfile.ruleset.partyHeadlineFields, ['Luck', 'XP']);
  for (const id of GATEABLE_MODULES) assert.equal(defaultProfile.moduleEnabled[id], true, `Default profile: ${id} stays enabled (nothing was hidden before)`);

  assert.equal(fivePfhProfile.name, 'Five Parsecs');
  assert.equal(fivePfhProfile.ruleset.statRuleset, '5pfh', 'Module for Profile: Five Parsecs from Home');
  assert.deepEqual(fivePfhProfile.ruleset.partyHeadlineFields, ['Speed', 'Combat', 'Tough']);
  assert.equal(fivePfhProfile.moduleEnabled.trade, false);
  assert.equal(fivePfhProfile.moduleEnabled.battlemap, false);
  assert.equal(fivePfhProfile.moduleEnabled.graph, false);
  assert.equal(fivePfhProfile.moduleEnabled['faction-events'], false);
  assert.equal(fivePfhProfile.moduleEnabled.colony, true, 'Colony/World Tracker stay enabled in 5PFH');
  assert.equal(fivePfhProfile.moduleEnabled['world-tracker'], true);
  assert.deepEqual(fivePfhProfile.storyboardPositions, { composer: 'colony', navigator: 'world-tracker', advisor: 'party' });

  // Direct request (D&D 5e work, phase 2): a third seeded template, entirely
  // independent of the legacy doc's own ruleset choice — every other
  // module off, Storyboard positions left at their untouched default, its
  // own genre pack (not the legacy doc's 'cyberpunk').
  assert.equal(dnd5eProfile.name, 'D&D 5e (Storyboard)');
  assert.equal(dnd5eProfile.ruleset.statRuleset, 'dnd5e');
  assert.equal(dnd5eProfile.ruleset.genrePack, 'dnd5e');
  for (const id of GATEABLE_MODULES) assert.equal(dnd5eProfile.moduleEnabled[id], false, `D&D 5e profile: ${id} is off`);
  assert.deepEqual(dnd5eProfile.storyboardPositions, { composer: 'dashboard', navigator: 'narrative', advisor: 'copilot' });

  // A fourth seeded template (Five Leagues from the Borderlands) — same
  // independence from the legacy doc's ruleset as D&D 5e above, but with
  // `colony` left ON (unlike D&D 5e's fully Storyboard-only profile),
  // since Warband campaign-turn tracking lives in the Campaign panel.
  assert.equal(fiveLeaguesProfile.name, 'Five Leagues from the Borderlands');
  assert.equal(fiveLeaguesProfile.ruleset.statRuleset, 'fiveleagues');
  assert.equal(fiveLeaguesProfile.ruleset.genrePack, 'fantasy');
  assert.equal(fiveLeaguesProfile.moduleEnabled.colony, true);
  for (const id of GATEABLE_MODULES) {
    if (id !== 'colony') assert.equal(fiveLeaguesProfile.moduleEnabled[id], false, `Five Leagues profile: ${id} is off`);
  }

  // Direct follow-up request ("create an inventory of Turn Step List
  // profiles managed in Settings"): a first-time install seeds all three
  // named lists in the standalone appConfig.turnStepLists inventory, and
  // the Campaign panel's Colony/Starship/Warband tabs are pre-assigned to
  // them.
  assert.equal(appConfig.turnStepLists.length, 3);
  const fivePfhList = appConfig.turnStepLists.find((l) => l.name === '5PFH');
  const planetfallList = appConfig.turnStepLists.find((l) => l.name === 'Planetfall');
  const fiveLeaguesList = appConfig.turnStepLists.find((l) => l.name === 'Five Leagues');
  assert.ok(fivePfhList && fivePfhList.groups.length, '5PFH list seeded with real content');
  assert.ok(planetfallList && planetfallList.groups.length, 'Planetfall list seeded with real content');
  assert.ok(fiveLeaguesList && fiveLeaguesList.groups.length, 'Five Leagues list seeded with real content');
  assert.deepEqual(
    campaignDoc.turnStepSlotAssignments,
    { colony: planetfallList.id, starship: fivePfhList.id, warband: fiveLeaguesList.id },
    'Colony tab -> Planetfall, Starship tab -> 5PFH, Warband tab -> Five Leagues, per direct request',
  );
});

test('wrapLegacyCampaignIntoAppConfig runs the campaign doc through the normal migrateDocument upgrade path (e.g. the SWN grandfather step still fires)', () => {
  const legacy = defaultCampaign();
  legacy.factionEvents = [{ id: 'e1' }]; // legacy SWN usage signal, no explicit gameSystemActivations
  delete legacy.settings.gameSystemActivations;
  const { appConfig, campaignDoc } = wrapLegacyCampaignIntoAppConfig(legacy);
  assert.equal(campaignDoc.schemaVersion, SCHEMA_VERSION);
  assert.equal(appConfig.profiles[0].ruleset.gameSystemActivations.swn, true, 'Default profile inherits the grandfathered activation');
});

test('migrateDocument backfills colony.encounters up to MAX_ENCOUNTERS for a pre-existing campaign, additively and idempotently', () => {
  // A campaign predating the "default to 10 rows" feature — 3 rows already
  // added the old way, one with real GM data on it.
  const legacy = defaultCampaign();
  legacy.colony.encounters = [
    { id: 'enc_a', note: 'Something in the ridge grass.', entityId: '' },
    { id: 'enc_b', note: '', entityId: '' },
    { id: 'enc_c', note: '', entityId: '' },
  ];
  const migrated = migrateDocument(legacy);
  assert.equal(migrated.colony.encounters.length, MAX_ENCOUNTERS);
  // The 3 real rows are preserved untouched, in order, not dropped/reordered.
  assert.equal(migrated.colony.encounters[0].id, 'enc_a');
  assert.equal(migrated.colony.encounters[0].note, 'Something in the ridge grass.');
  assert.equal(migrated.colony.encounters[1].id, 'enc_b');
  assert.equal(migrated.colony.encounters[2].id, 'enc_c');
  // The 7 padding rows all have real, distinct ids.
  const padIds = migrated.colony.encounters.slice(3).map((r) => r.id);
  assert.equal(new Set(padIds).size, 7);

  // A campaign already missing colony entirely (older than colony.js itself)
  // still ends up with the full fixed grid.
  const noColony = defaultCampaign();
  delete noColony.colony;
  const migratedNoColony = migrateDocument(noColony);
  assert.equal(migratedNoColony.colony.encounters.length, MAX_ENCOUNTERS);

  // A campaign already at MAX_ENCOUNTERS is left alone (idempotent).
  const full = migrateDocument(defaultCampaign());
  assert.equal(full.colony.encounters.length, MAX_ENCOUNTERS);
  const reMigrated = migrateDocument(full);
  assert.deepEqual(reMigrated.colony.encounters.map((r) => r.id), full.colony.encounters.map((r) => r.id));
});

test('migrateDocument backfills combatTracker for a campaign predating the Combat Initiative Tracker, additively and idempotently', () => {
  const legacy = defaultCampaign();
  delete legacy.combatTracker;
  const migrated = migrateDocument(legacy);
  assert.deepEqual(migrated.combatTracker, { entries: [], activeEntryId: null });

  // A campaign with real entries already on it is left untouched.
  const withEntries = defaultCampaign();
  withEntries.combatTracker = { entries: [{ id: 'ctr_a', entityId: 'ent_1' }], activeEntryId: null };
  const migratedWithEntries = migrateDocument(withEntries);
  assert.deepEqual(migratedWithEntries.combatTracker, { entries: [{ id: 'ctr_a', entityId: 'ent_1' }], activeEntryId: null });

  // A campaign predating just the "active combatant" follow-up (real
  // entries, no activeEntryId key yet) gets it backfilled without
  // disturbing the entries already there.
  const noActiveKey = defaultCampaign();
  noActiveKey.combatTracker = { entries: [{ id: 'ctr_b', entityId: 'ent_2' }] };
  const migratedNoActiveKey = migrateDocument(noActiveKey);
  assert.deepEqual(migratedNoActiveKey.combatTracker, { entries: [{ id: 'ctr_b', entityId: 'ent_2' }], activeEntryId: null });
});

test('migrateDocument backfills settings.dice3dEnabled (3D dice, diceBox3d.js) to true for a campaign predating it, additively — an existing explicit false is left alone, never flipped back on', () => {
  const legacy = defaultCampaign();
  delete legacy.settings.dice3dEnabled;
  const migrated = migrateDocument(legacy);
  assert.equal(migrated.settings.dice3dEnabled, true);

  const disabled = defaultCampaign();
  disabled.settings.dice3dEnabled = false;
  const migratedDisabled = migrateDocument(disabled);
  assert.equal(migratedDisabled.settings.dice3dEnabled, false);
});

test('migrateDocument backfills settings.dice3dTheme/dice3dColor (Dice settings tab, direct follow-up request) for a campaign predating them, additively — an existing explicit choice is left alone', () => {
  const legacy = defaultCampaign();
  delete legacy.settings.dice3dTheme;
  delete legacy.settings.dice3dColor;
  const migrated = migrateDocument(legacy);
  assert.equal(migrated.settings.dice3dTheme, 'default');
  assert.equal(migrated.settings.dice3dColor, '');

  const customized = defaultCampaign();
  customized.settings.dice3dTheme = 'rust';
  customized.settings.dice3dColor = '#aa4f4a';
  const migratedCustomized = migrateDocument(customized);
  assert.equal(migratedCustomized.settings.dice3dTheme, 'rust');
  assert.equal(migratedCustomized.settings.dice3dColor, '#aa4f4a');
});

test('migrateDocument rewrites settings.genrePack "hostile" to "sci-fi-generic" (Phase A audit, A4 — Hostile stopped being a Genre Pack id and became a Game System instead, same underlying oracle content either way), idempotently, and leaves any other genrePack value alone', () => {
  const legacy = defaultCampaign();
  legacy.settings.genrePack = 'hostile';
  const migrated = migrateDocument(legacy);
  assert.equal(migrated.settings.genrePack, 'sci-fi-generic');

  // Idempotent — running it again on the already-migrated value is a no-op.
  const migratedTwice = migrateDocument(migrated);
  assert.equal(migratedTwice.settings.genrePack, 'sci-fi-generic');

  // A campaign already on a different genre pack is untouched.
  const cyberpunk = defaultCampaign();
  cyberpunk.settings.genrePack = 'cyberpunk';
  assert.equal(migrateDocument(cyberpunk).settings.genrePack, 'cyberpunk');
});

test('migrateDocument converts a pre-existing FLAT turnStepProgress ({groupId,stepIndex,returnStack}) into the new slot-keyed shape, folding it into turnStepProgress.starship (the old content was always the 5PFH sequence), leaving turnStepProgress.colony fresh — a doc already in the new shape (or with no turnStepProgress at all) is untouched', () => {
  const legacy = defaultCampaign();
  legacy.turnStepProgress = { groupId: 'daily-life', stepIndex: 2, returnStack: [{ groupId: 'root', stepIndex: 0 }] };
  const migrated = migrateDocument(legacy);
  assert.deepEqual(migrated.turnStepProgress.starship, { groupId: 'daily-life', stepIndex: 2, returnStack: [{ groupId: 'root', stepIndex: 0 }] });
  assert.deepEqual(migrated.turnStepProgress.colony, { groupId: null, stepIndex: 0, returnStack: [] }, 'colony slot starts fresh, unrelated to the old single-slot progress');

  // Already-current shape is left alone.
  const current = defaultCampaign();
  current.turnStepProgress = {
    colony: { groupId: 'g1', stepIndex: 1, returnStack: [] },
    starship: { groupId: null, stepIndex: 0, returnStack: [] },
    warband: { groupId: null, stepIndex: 0, returnStack: [] },
  };
  const reMigrated = migrateDocument(current);
  assert.deepEqual(reMigrated.turnStepProgress, current.turnStepProgress);

  // A doc with no turnStepProgress at all just gets the schema default.
  const bare = defaultCampaign();
  delete bare.turnStepProgress;
  const migratedBare = migrateDocument(bare);
  assert.deepEqual(migratedBare.turnStepProgress, defaultCampaign().turnStepProgress);
});

test('migrateDocument backfills turnStepProgress.warband and turnStepSlotAssignments.warband (the Warband tab\'s own real 3rd Campaign-panel slot, Five Leagues from the Borderlands) for a pre-existing doc that only has colony/starship — additively, via the generic schema-default deep-merge, never disturbing the existing colony/starship values', () => {
  const legacy = defaultCampaign();
  legacy.turnStepProgress = { colony: { groupId: 'g1', stepIndex: 2, returnStack: [] }, starship: { groupId: 'g2', stepIndex: 0, returnStack: [] } };
  delete legacy.turnStepProgress.warband;
  legacy.turnStepSlotAssignments = { colony: 'list-a', starship: 'list-b' };
  delete legacy.turnStepSlotAssignments.warband;

  const migrated = migrateDocument(legacy);
  assert.deepEqual(migrated.turnStepProgress.warband, { groupId: null, stepIndex: 0, returnStack: [] });
  assert.deepEqual(migrated.turnStepProgress.colony, { groupId: 'g1', stepIndex: 2, returnStack: [] });
  assert.deepEqual(migrated.turnStepProgress.starship, { groupId: 'g2', stepIndex: 0, returnStack: [] });
  assert.equal(migrated.turnStepSlotAssignments.warband, null);
  assert.equal(migrated.turnStepSlotAssignments.colony, 'list-a');
  assert.equal(migrated.turnStepSlotAssignments.starship, 'list-b');
});

test('migrateDocument backfills the #World protected tag (direct follow-up request: "add a protected tag for Location types called World that adds those sections and fields to the entity record") onto any pre-existing Location that already has real World Profile/Demographics data, or was #system/#star tagged (which used to auto-show that card on its own) — additively and idempotently; a Location with no such data gets no tag, and a Location that already has #world (any case) is never duplicated', () => {
  const legacy = defaultCampaign();
  legacy.entities.items = [
    { id: 'loc-populated', type: 'location', name: 'Old Earth', tags: [], hex: '0101', zone: '', worldSize: '', atmosphere: '', hydrographics: '', gasGiant: false, starport: '', bases: [], techLevel: '', lawLevel: '', tradeCodes: [], developmentLevel: '', population: '', government: '' },
    { id: 'loc-star', type: 'location', name: 'Sol', tags: ['star'], hex: '', zone: '', worldSize: '', atmosphere: '', hydrographics: '', gasGiant: false, starport: '', bases: [], techLevel: '', lawLevel: '', tradeCodes: [], developmentLevel: '', population: '', government: '' },
    { id: 'loc-empty', type: 'location', name: 'Unnamed Rock', tags: [], hex: '', zone: '', worldSize: '', atmosphere: '', hydrographics: '', gasGiant: false, starport: '', bases: [], techLevel: '', lawLevel: '', tradeCodes: [], developmentLevel: '', population: '', government: '' },
    { id: 'loc-already-tagged', type: 'location', name: 'Frontier Base', tags: ['world'], hex: '', zone: '', worldSize: '0102', atmosphere: '', hydrographics: '', gasGiant: false, starport: '', bases: [], techLevel: '', lawLevel: '', tradeCodes: [], developmentLevel: '', population: '', government: '' },
    { id: 'npc-ignored', type: 'npc', name: 'Captain Reyes', tags: [], hex: '0101' },
  ];

  const migrated = migrateDocument(legacy);
  const byId = (id) => migrated.entities.items.find((e) => e.id === id);
  assert.deepEqual(byId('loc-populated').tags, ['World'], 'a Location with real UWP data gets #World backfilled');
  assert.deepEqual(byId('loc-star').tags, ['star', 'World'], 'a #star-tagged Location (used to auto-show the card) also gets #World, keeping its own #star tag');
  assert.deepEqual(byId('loc-empty').tags, [], 'a Location with no World data at all gets no tag');
  assert.deepEqual(byId('loc-already-tagged').tags, ['world'], 'already-tagged (any case) is left alone, not duplicated');
  assert.deepEqual(byId('npc-ignored').tags, [], 'a non-location entity is never touched even if it happens to carry a hex-shaped field');

  // Idempotent — migrating an already-migrated doc again changes nothing further.
  const migratedTwice = migrateDocument(migrated);
  assert.deepEqual(migratedTwice.entities.items.map((e) => e.tags), migrated.entities.items.map((e) => e.tags));
});

// A Character has no Bestiary statblock: migrateDocument drops the untouched
// auto-created one an NPC used to keep (archived, hidden) after being tagged
// #character; an edited one stays (inactive, removable in the Entity Editor).
import { makeStatblock } from '../src/domain/statblocks.js';
test('migrateDocument drops an untouched archived Bestiary from #character NPCs, keeps an edited one, and leaves non-Characters alone', () => {
  const doc = defaultCampaign();
  const pristine = { ...makeStatblock('npc', null, null, doc.settings), archived: true };
  const edited = { ...makeStatblock('npc', null, null, doc.settings), archived: true };
  edited.fields = edited.fields.map((f, i) => (i === 0 ? { ...f, value: 4 } : f));
  const sheet = makeStatblock('character', 'starforged');
  doc.entities.items = [
    { id: 'a', type: 'npc', name: 'Hero', tags: ['character'], statblocks: [sheet, pristine] },
    { id: 'b', type: 'npc', name: 'Vet', tags: ['character'], statblocks: [sheet, edited] },
    { id: 'c', type: 'npc', name: 'Guard', tags: [], statblocks: [{ ...pristine, archived: false }] },
  ];
  const out = migrateDocument(doc);
  const kinds = (id) => out.entities.items.find((e) => e.id === id).statblocks.map((g) => g.kind + (g.archived ? '(archived)' : ''));
  assert.deepEqual(kinds('a'), ['character']);
  assert.deepEqual(kinds('b'), ['character', 'npc(archived)']);
  assert.deepEqual(kinds('c'), ['npc']);
  assert.deepEqual(migrateDocument(out).entities.items.filter((e) => e.id !== 'party').map((e) => e.statblocks.length), [1, 2, 1], 'idempotent');
});

test('the wiki fields (aliases, visibility, placeKind) survive migrateDocument and importCampaign (design/WIKI-ROADMAP.md W1)', () => {
  const doc = defaultCampaign();
  doc.entities.items.push(
    { id: 'ent_w1', type: 'npc', name: 'Reyes', tags: [], overview: '', revealed: '', relationships: [], aliases: ['The Captain'], visibility: 'players' },
    { id: 'ent_w2', type: 'location', name: 'Wine Cellar', tags: [], overview: '', revealed: '', relationships: [{ to: 'ent_w1', label: 'door', type: 'connects_to', strength: 0 }], placeKind: 'room' },
  );
  for (const out of [migrateDocument(JSON.parse(JSON.stringify(doc))), importCampaign(JSON.parse(JSON.stringify(doc)))]) {
    const reyes = out.entities.items.find((e) => e.id === 'ent_w1');
    const cellar = out.entities.items.find((e) => e.id === 'ent_w2');
    assert.deepEqual(reyes.aliases, ['The Captain']);
    assert.equal(reyes.visibility, 'players');
    assert.equal(cellar.placeKind, 'room');
    assert.equal(cellar.relationships[0].type, 'connects_to');
  }
});

test('version 3, once: a sci-fi campaign\'s Hostile canon stars gain #system; other entities, other genres and later edits are left alone', () => {
  const make = (genrePack) => {
    const doc = defaultCampaign();
    doc.schemaVersion = 2;
    doc.settings = { ...doc.settings, genrePack };
    doc.entities.items = [
      { id: 's1', type: 'location', name: 'Wolf 359', tags: ['hostile-canon', 'star'], relationships: [] },
      { id: 's2', type: 'location', name: 'Sol', tags: ['hostile-canon', 'star', 'system'], relationships: [] },
      { id: 's3', type: 'location', name: 'My Star', tags: ['star'], relationships: [] },
      { id: 'w1', type: 'location', name: 'Earth', tags: ['hostile-canon', 'Near Earth Zone'], relationships: [] },
    ];
    return doc;
  };
  const tags = (d, id) => d.entities.items.find((e) => e.id === id).tags.filter((x) => x !== 'World');
  const sys = (d, id) => tags(d, id).filter((x) => x === 'system').length;
  const m = migrateDocument(make('sci-fi-generic'));
  assert.equal(m.schemaVersion, SCHEMA_VERSION);
  assert.equal(sys(m, 's1'), 1);
  assert.equal(sys(m, 's2'), 1, 'never duplicated');
  assert.equal(sys(m, 's3'), 0, 'a GM\'s own star is not touched');
  assert.equal(sys(m, 'w1'), 0);
  assert.equal(sys(migrateDocument(make('hostile')), 's1'), 1, 'the old hostile pack id is sci-fi');
  assert.equal(sys(migrateDocument(make('fantasy')), 's1'), 0, 'not a sci-fi campaign');
  // Once only: a GM who later removes the tag keeps it removed.
  const later = JSON.parse(JSON.stringify(m));
  later.entities.items.find((e) => e.id === 's1').tags = ['hostile-canon', 'star'];
  assert.equal(sys(migrateDocument(later), 's1'), 0);
});

test('version 4, once: Starship, Warband and Colony Campaign Turns start at 1 (0, negative or missing become 1); a real turn is kept', () => {
  const doc = defaultCampaign();
  doc.schemaVersion = 3;
  doc.party = { trackers: [], starshipCampaignTurn: 0, warbandCampaignTurn: 6 };
  doc.colony = { ...doc.colony, fields: { campaignTurn: -2, buildPoints: 4 } };
  const m = migrateDocument(doc);
  assert.equal(m.schemaVersion, SCHEMA_VERSION);
  assert.equal(m.party.starshipCampaignTurn, 1);
  assert.equal(m.party.warbandCampaignTurn, 6, 'a real turn is kept');
  assert.equal(m.colony.fields.campaignTurn, 1);
  assert.equal(m.colony.fields.buildPoints, 4, 'nothing else changes');
  const missing = defaultCampaign();
  missing.schemaVersion = 3;
  missing.party = { trackers: [] };
  missing.colony = { ...missing.colony, fields: {} };
  const m2 = migrateDocument(missing);
  assert.equal(m2.party.starshipCampaignTurn, 1);
  assert.equal(m2.colony.fields.campaignTurn, 1);
  assert.equal(defaultCampaign().party.starshipCampaignTurn, 1, 'a new campaign starts on Turn 1');
});
