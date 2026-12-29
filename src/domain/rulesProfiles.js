// rulesProfiles.js — pure, DOM-free mutators for Rules Profiles and the
// campaign registry (design/adr/rules-profiles-multi-campaign.md). Every
// function takes a profile/appConfig object and returns a NEW one, same
// convention as every other domain/*.js module. Nothing here touches
// persistence — src/core/store.js is the only caller.

import { defaultCampaign, defaultRulesProfile, GATEABLE_MODULES } from '../core/schema.js';
import { findGenrePack } from '../data/genrePacks.js';

// --- Rules Profiles --------------------------------------------------------

/** Add a new profile to appConfig.profiles, optionally cloning an existing
 *  one's ruleset/moduleEnabled/storyboardPositions as a starting point. */
export function createRulesProfile(appConfig, { name, cloneFromId } = {}, now = new Date().toISOString()) {
  const source = cloneFromId ? appConfig.profiles.find((p) => p.id === cloneFromId) : null;
  const profile = defaultRulesProfile(name || 'New Profile', now);
  if (source) {
    profile.storyboardPositions = { ...source.storyboardPositions };
    profile.moduleEnabled = { ...source.moduleEnabled };
    profile.ruleset = { ...source.ruleset, rulesProviderChoices: { ...source.ruleset.rulesProviderChoices }, gameSystemActivations: { ...source.ruleset.gameSystemActivations }, partyHeadlineFields: [...source.ruleset.partyHeadlineFields] };
  }
  return { ...appConfig, profiles: [...appConfig.profiles, profile] };
}

export function renameProfile(appConfig, profileId, name) {
  return updateProfileIn(appConfig, profileId, (p) => ({ ...p, name }));
}

export function updateProfileRuleset(profile, patch) {
  return { ...profile, ruleset: { ...profile.ruleset, ...patch }, updatedAt: new Date().toISOString() };
}

export function setModuleEnabled(profile, moduleId, enabled) {
  if (!GATEABLE_MODULES.includes(moduleId)) return profile;
  return { ...profile, moduleEnabled: { ...profile.moduleEnabled, [moduleId]: !!enabled }, updatedAt: new Date().toISOString() };
}

/** Direct bug report: assigning a gateable module (e.g. Hexcrawl) to a
 *  Storyboard position rendered blank whenever that module's own "enabled"
 *  checkbox was still off, since renderPositionContent's isModuleVisible
 *  gate checks moduleEnabled regardless of storyboardPositions — a GM could
 *  pick it from the position dropdown without the UI ever prompting them to
 *  also flip its checkbox. Assigning a module to a position now also force-
 *  enables it, same as ticking the checkbox by hand; a built-in content id
 *  (dashboard/narrative/copilot) isn't in GATEABLE_MODULES so this is a
 *  no-op for the default slot contents. */
export function setStoryboardPosition(profile, slot, contentId) {
  if (!['composer', 'navigator', 'advisor'].includes(slot)) return profile;
  const next = { ...profile, storyboardPositions: { ...profile.storyboardPositions, [slot]: contentId }, updatedAt: new Date().toISOString() };
  if (GATEABLE_MODULES.includes(contentId)) next.moduleEnabled = { ...next.moduleEnabled, [contentId]: true };
  return next;
}

// The three Storyboard SLOT names (composer/navigator/advisor — fixed,
// always exactly these three) and the CONTENT id each slot points at when
// nothing else has been assigned there — a deliberately different
// namespace from the slot names themselves (see schema.js's
// defaultRulesProfile comment): 'dashboard' is the former WHO/WHERE/WHAT/
// WHY/HOW Dashboard, 'narrative' the narrative draft + pressure trackers,
// 'copilot' the Advisor/Co-Pilot. Keeping these distinct from the slot
// names is what lets a freed built-in (opened directly from the top nav
// once something else occupies its slot) render itself, instead of a
// bare 'composer'/'navigator'/'advisor' id being ambiguous between "the
// SLOT, resolve via the mapping" and "the built-in CONTENT, render as is."
export const BUILTIN_SLOT_CONTENT = { composer: 'dashboard', navigator: 'narrative', advisor: 'copilot' };

/** Resolve a Storyboard slot ('composer'/'navigator'/'advisor') to whatever
 *  content id currently fills it. A stored value equal to the slot's OWN
 *  name is legacy/malformed data (schema versions before content ids were
 *  a separate namespace, or manual tampering) — treated as "unset,"
 *  normalized to that slot's own built-in content, same as no value at
 *  all. Every other stored value (a real DRAWERS id, or a built-in content
 *  id assigned to a DIFFERENT slot than its own) passes through unchanged. */
export function resolvePositionContentId(profile, slot) {
  const raw = (profile && profile.storyboardPositions && profile.storyboardPositions[slot]) || BUILTIN_SLOT_CONTENT[slot];
  return raw === slot ? BUILTIN_SLOT_CONTENT[slot] : raw;
}

// Where the Wiki opens: this browser tab, a new tab or a new window. A
// profile without the setting (made before it existed) opens a new tab,
// the same as a new profile.
export const WIKI_OPEN_TARGETS = [
  { id: 'same', label: 'This tab' },
  { id: 'tab', label: 'A new tab' },
  { id: 'window', label: 'A new window' },
];
export function wikiOpenTarget(profile) {
  const v = profile && profile.wikiOpenIn;
  return WIKI_OPEN_TARGETS.some((t) => t.id === v) ? v : 'tab';
}
export function setWikiOpenTarget(profile, value) {
  if (!WIKI_OPEN_TARGETS.some((t) => t.id === value)) return profile;
  return { ...profile, wikiOpenIn: value, updatedAt: new Date().toISOString() };
}

/** A profile's name as a filename segment — "Five Leagues (Storyboard)"
 *  becomes "five-leagues-storyboard" — for Settings' export filenames. */
export function profileFileSlug(profile) {
  const slug = String((profile && profile.name) || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || 'profile';
}

/** GATEABLE_MODULES ids can be hidden per-profile; everything else (Party,
 *  Guide, Cast, ...) is always visible regardless of profile. */
export function isModuleVisible(profile, moduleId) {
  if (!profile) return true;
  if (!GATEABLE_MODULES.includes(moduleId)) return true;
  return profile.moduleEnabled[moduleId] !== false;
}

/** Settings restructuring (Rulesets tab): a shared "does this belong to the
 *  profile's current ruleset" check for Available Packs / Statblock
 *  Templates / Turn Step Lists — every one of them tags its entries with
 *  either a Game System id (rulesConstitution.js's RULES_PROVIDERS ids,
 *  e.g. 'fivepfh'/'fiveleagues'/'dnd5e'/'planetfall') or a Genre Pack id
 *  directly (for an entry that isn't tied to one specific licensed system,
 *  e.g. Statblock Templates' 'generic'/'vehicle', tagged 'sci-fi-generic').
 *  `rulesetTag` null/undefined means "unaligned — always shown" (every
 *  GM-created custom entry defaults to this, so nothing a GM adds ever
 *  vanishes). Reuses the same "active profile's Genre Pack's own Game
 *  Systems" scoping rulesConstitutionSection's own inActivePack logic
 *  already established, rather than a second ad-hoc scheme. */
export function matchesProfileRuleset(rulesetTag, profile) {
  if (rulesetTag == null) return true;
  if (!profile) return true;
  const genrePackId = profile.ruleset && profile.ruleset.genrePack;
  if (rulesetTag === genrePackId) return true;
  const pack = findGenrePack(genrePackId);
  return pack.gameSystemIds.includes(rulesetTag);
}

/** The six ruleset fields store.get() splices onto a campaign doc's
 *  `settings` — the profile's overlay view. */
export function resolveOverlaySettings(profile) {
  return { ...profile.ruleset };
}

function updateProfileIn(appConfig, profileId, mutator) {
  return { ...appConfig, profiles: appConfig.profiles.map((p) => (p.id === profileId ? mutator(p) : p)) };
}

// --- Campaign registry -----------------------------------------------------

/** Register a new campaign entry + return its fresh document alongside the
 *  updated appConfig. Does NOT make it active — caller decides. */
export function createCampaign(appConfig, { title, profileId }, now = new Date().toISOString()) {
  const doc = defaultCampaign(now);
  if (title) doc.meta.title = title;
  const entry = { id: doc.meta.id, title: doc.meta.title, profileId, createdAt: now, updatedAt: now };
  return { appConfig: { ...appConfig, campaigns: [...appConfig.campaigns, entry] }, doc };
}

/** A copy of a campaign (direct request, 2026-12-28): everything in
 *  `sourceDoc` under a new id and title, registered under the same Rules
 *  Profile so it has the same settings. Synced copies start unsynced (sync
 *  is on the list entry, not the document). The source is untouched. */
export function duplicateCampaignDoc(appConfig, sourceDoc, { title, profileId }, now = new Date().toISOString()) {
  const doc = JSON.parse(JSON.stringify(sourceDoc));
  const id = defaultCampaign(now).meta.id;
  const name = String(title || '').trim() || `${(sourceDoc.meta && sourceDoc.meta.title) || 'Campaign'} (copy)`;
  doc.meta = { ...(doc.meta || {}), id, title: name, createdAt: now, updatedAt: now };
  const entry = { id, title: name, profileId, createdAt: now, updatedAt: now, edited: true };
  return { appConfig: { ...appConfig, campaigns: [...appConfig.campaigns, entry] }, doc };
}

export function renameCampaignEntry(appConfig, campaignId, title) {
  const now = new Date().toISOString();
  return {
    ...appConfig,
    campaigns: appConfig.campaigns.map((c) => (c.id === campaignId ? { ...c, title, updatedAt: now } : c)),
  };
}

export function setActiveCampaign(appConfig, campaignId) {
  if (!appConfig.campaigns.some((c) => c.id === campaignId)) return appConfig;
  return { ...appConfig, activeCampaignId: campaignId };
}

/** Reassign an existing campaign to a different (already-registered) Rules
 *  Profile — an appConfig-only change, never touches the campaign's own
 *  document, so nothing about the campaign's data is at risk. */
export function reassignCampaignProfile(appConfig, campaignId, profileId) {
  if (!appConfig.profiles.some((p) => p.id === profileId)) return appConfig;
  const now = new Date().toISOString();
  return {
    ...appConfig,
    campaigns: appConfig.campaigns.map((c) => (c.id === campaignId ? { ...c, profileId, updatedAt: now } : c)),
  };
}

/** Commit a draft's edited slices (storyboardPositions/moduleEnabled/
 *  ruleset/crewTasks — the Ruleset Profile Editor's and Crew Tasks tab's
 *  shared "Save" action) onto whatever is currently stored for that
 *  profile id, preserving id/name/createdAt and stamping a fresh
 *  updatedAt. Never touches any campaign document. Turn Step Lists are no
 *  longer part of this draft (direct follow-up request — they're a
 *  standalone appConfig.turnStepLists inventory now, edited directly via
 *  store.updateAppConfig, not through the profile draft/Save/Discard
 *  flow — see domain/turnStepLists.js). */
export function applyProfileDraft(profile, draft) {
  return {
    ...profile,
    storyboardPositions: draft.storyboardPositions,
    moduleEnabled: draft.moduleEnabled,
    ruleset: draft.ruleset,
    crewTasks: draft.crewTasks,
    wikiOpenIn: wikiOpenTarget(draft),
    updatedAt: new Date().toISOString(),
  };
}

// --- The seeded Five Parsecs profile ----------------------------------------
export const FIVE_PARSECS_PROFILE_NAME = 'Five Parsecs';
export const FIVE_PARSECS_HEADLINE_FIELDS = ['Speed', 'Combat', 'Tough'];

/** One-time upgrade of the seeded profile once called "5PFH": it is renamed
 *  Five Parsecs, and gets Five Parsecs from Home as its Module for Profile and
 *  Speed/Combat/Tough as its Party Roster headline. Each part only replaces
 *  the value the old seed was created with (Starforged; Health, Momentum), so
 *  a GM's own choice is kept. Skipped when a profile called Five Parsecs
 *  already exists. Idempotent: nothing is called 5PFH afterwards. */
export function upgradeFivePfhProfile(appConfig) {
  const profiles = appConfig.profiles || [];
  if (!profiles.some((p) => p.name === '5PFH') || profiles.some((p) => p.name === FIVE_PARSECS_PROFILE_NAME)) return appConfig;
  const isOldHeadline = (list) => Array.isArray(list) && list.length === 2 && list[0] === 'Health' && list[1] === 'Momentum';
  let done = false;
  return {
    ...appConfig,
    profiles: profiles.map((p) => {
      if (done || p.name !== '5PFH') return p;
      done = true;
      const ruleset = { ...(p.ruleset || {}) };
      if (!ruleset.statRuleset || ruleset.statRuleset === 'starforged') ruleset.statRuleset = '5pfh';
      if (!ruleset.partyHeadlineFields || isOldHeadline(ruleset.partyHeadlineFields)) ruleset.partyHeadlineFields = [...FIVE_PARSECS_HEADLINE_FIELDS];
      return { ...p, name: FIVE_PARSECS_PROFILE_NAME, ruleset };
    }),
  };
}

// --- Crew Tasks default backfill (design/adr/rules-profiles-multi-
// campaign.md, direct follow-up request) -----------------------------------
// NOTE: the equivalent Turn Step backfill used to live here
// (backfillDefaultTurnSteps) but Turn Step content is now a standalone,
// shared appConfig.turnStepLists inventory, not profile content — see
// domain/turnStepLists.js's backfillTurnStepListInventory instead (direct
// follow-up request: "create an inventory of Turn Step List profiles
// managed in Settings").

/** One-time, narrowly-scoped upgrade for an install that already has an
 *  appConfig (so wrapLegacyCampaignIntoAppConfig, migrate.js's first-boot
 *  path, won't run again): fills in the 5PFH Crew Tasks seed content ONLY
 *  for a profile named exactly "5PFH" whose crewTasks.tasks is still
 *  empty. Never touches a profile with ANY tasks already on it, even a
 *  single manually-added one, and never touches a profile with a
 *  different name — additive-default-only, same "never overwrites
 *  something already there" posture as every other lazily-defaulted field
 *  in this app (see schema.js's toolbarCollapsedByDefault comment). Called
 *  once from store.js's load(). */
export function backfillDefaultCrewTasks(appConfig, seedTasks) {
  const isFivePfh = (p) => p.name === '5PFH' || p.name === FIVE_PARSECS_PROFILE_NAME;
  const needsBackfill = appConfig.profiles.some((p) => isFivePfh(p) && (!p.crewTasks || !p.crewTasks.tasks || p.crewTasks.tasks.length === 0));
  if (!needsBackfill) return appConfig;
  return {
    ...appConfig,
    profiles: appConfig.profiles.map((p) => {
      if (!isFivePfh(p) || (p.crewTasks && p.crewTasks.tasks && p.crewTasks.tasks.length)) return p;
      return { ...p, crewTasks: { tasks: JSON.parse(JSON.stringify(seedTasks)) } };
    }),
  };
}

/** Grandfather step for the Campaign panel's Colony/Starship tab gating
 *  (direct follow-up request): fivepfh/planetfall Game System Activation
 *  now defaults to true for a BRAND NEW profile (schema.js's
 *  defaultRulesProfile), but an EXISTING profile predating this feature
 *  has no explicit fivepfh/planetfall key in its gameSystemActivations at
 *  all — left alone, both tabs would silently vanish for every campaign
 *  already using Colony. Any profile that currently has Colony visible
 *  (moduleEnabled.colony !== false) and no explicit value for either key
 *  gets both grandfathered to true, same "check the ORIGINAL value, only
 *  fires once" posture as migrate.js's own SWN grandfather step. Called
 *  once from store.js's load(), alongside the Turn Step List/Crew Tasks
 *  backfills. */
/** One-time move from per-profile Game System Activation to install-wide
 *  Licenses + per-profile Rules Constitution picks (design/adr/licenses-
 *  and-rules-constitution.md). Runs only while `appConfig.licenses` is
 *  still absent. Every book any profile had activated becomes owned, and
 *  each profile gets the area picks that keep what it showed before:
 *  Planetfall -> Colony management; a non-module 5PFH/Five Leagues ->
 *  Campaign turn (5PFH wins if a profile had both); a Compendium -> its
 *  areas; SWN -> Factions; a sci-fi profile -> Frontier setting = Hostile
 *  (it always resolved to Hostile before). Only fills UNSET picks. The old
 *  gameSystemActivations stay on each profile untouched (now inert). */
export function migrateLicensesFromActivations(appConfig) {
  if (appConfig.licenses !== undefined) return appConfig;
  const licenses = {};
  for (const p of appConfig.profiles) {
    for (const [id, on] of Object.entries((p.ruleset && p.ruleset.gameSystemActivations) || {})) if (on) licenses[id] = true;
  }
  const profiles = appConfig.profiles.map((p) => {
    const ruleset = p.ruleset || {};
    const act = ruleset.gameSystemActivations || {};
    const module = ruleset.statRuleset === '5pfh' ? 'fivepfh' : ruleset.statRuleset;
    const choices = { ...(ruleset.rulesProviderChoices || {}) };
    const fill = (area, id) => { if (!choices[area]) choices[area] = id; };
    if (act.planetfall) fill('colony-management', 'planetfall');
    if (act.fivepfh && module !== 'fivepfh') fill('campaign-turn', 'fivepfh');
    if (act.fiveleagues && module !== 'fiveleagues') fill('campaign-turn', 'fiveleagues');
    if (act['fiveleagues-compendium'] && act.fiveleagues) { fill('character-creation', 'fiveleagues-compendium'); fill('bestiary', 'fiveleagues-compendium'); }
    if (act['fivepfh-compendium'] && act.fivepfh) fill('bestiary', 'fivepfh-compendium');
    if (act.swn) fill('factions', 'swn');
    if ((ruleset.genrePack || 'sci-fi-generic') === 'sci-fi-generic') fill('frontier-setting', 'hostile');
    return { ...p, ruleset: { ...ruleset, rulesProviderChoices: choices } };
  });
  return { ...appConfig, licenses, profiles };
}

/** Second license step (data/licenses.js registry, v0.83.0): Hostile and
 *  Traveller used to be free/ungated, so an install whose profiles already
 *  relied on them is granted those licenses — Hostile when any profile
 *  picks it for Frontier setting, Traveller when any profile's Module for
 *  Profile is Traveller. Runs once (appConfig.licensesVersion), after
 *  migrateLicensesFromActivations. */
export function migrateLicensesV2(appConfig) {
  if ((appConfig.licensesVersion || 1) >= 2) return appConfig;
  const licenses = { ...(appConfig.licenses || {}) };
  const profiles = appConfig.profiles || [];
  if (profiles.some((p) => ((p.ruleset && p.ruleset.rulesProviderChoices) || {})['frontier-setting'] === 'hostile')) licenses.hostile = true;
  if (profiles.some((p) => p.ruleset && p.ruleset.statRuleset === 'traveller')) licenses.traveller = true;
  return { ...appConfig, licenses, licensesVersion: 2 };
}

export function grandfatherCampaignPanelActivation(appConfig) {
  const needsGrandfathering = appConfig.profiles.some((p) => (
    p.moduleEnabled.colony !== false
    && (p.ruleset.gameSystemActivations.fivepfh === undefined || p.ruleset.gameSystemActivations.planetfall === undefined)
  ));
  if (!needsGrandfathering) return appConfig;
  return {
    ...appConfig,
    profiles: appConfig.profiles.map((p) => {
      if (p.moduleEnabled.colony === false) return p;
      const activations = p.ruleset.gameSystemActivations || {};
      if (activations.fivepfh !== undefined && activations.planetfall !== undefined) return p;
      return {
        ...p,
        ruleset: {
          ...p.ruleset,
          gameSystemActivations: {
            ...activations,
            fivepfh: activations.fivepfh === undefined ? true : activations.fivepfh,
            planetfall: activations.planetfall === undefined ? true : activations.planetfall,
          },
        },
      };
    }),
  };
}

/** Seeds the "D&D 5e (Storyboard)" campaign template (direct request,
 *  phase 2 of the D&D 5e work) for an install that already has an
 *  appConfig — a brand-new install gets it directly from
 *  migrate.js's wrapLegacyCampaignIntoAppConfig instead, same split every
 *  other seeded profile/list here already uses. Checked by exact NAME,
 *  same fragile-but-consistent convention backfillDefaultCrewTasks/
 *  backfillTurnStepListInventory already use for their own seeded
 *  content — a no-op once a profile with this name exists, so a GM who's
 *  since renamed or customized it never gets a duplicate. Called once
 *  from store.js's load(). */
export function backfillDnd5eStoryboardProfile(appConfig, now = new Date().toISOString()) {
  if (appConfig.profiles.some((p) => p.name === 'D&D 5e (Storyboard)')) return appConfig;
  return { ...appConfig, profiles: [...appConfig.profiles, dnd5eStoryboardProfile(now)] };
}

/** The actual "D&D 5e (Storyboard)" profile shape — every other module
 *  (Colony, World Tracker, Trade, Battlemap, Graph, Faction Events) off,
 *  Composer/Navigator/Advisor left at their untouched Storyboard defaults
 *  (dashboard/narrative/copilot) — shared between the backfill above and
 *  migrate.js's own first-install seeding so the two paths can never
 *  drift apart into two different-shaped profiles with the same name. */
export function dnd5eStoryboardProfile(now = new Date().toISOString()) {
  const profile = defaultRulesProfile('D&D 5e (Storyboard)', now);
  profile.moduleEnabled = GATEABLE_MODULES.reduce((acc, id) => { acc[id] = false; return acc; }, {});
  profile.ruleset = {
    ...profile.ruleset,
    // Direct request: "associating all of this to the 'Fantasy (D&D-style)'
    // genre pack... everything including the oracles must be independent
    // or a copy allocated to this version" — 'dnd5e' is its own genre pack
    // (data/genrePacks.js), forked from 'fantasy' at data/tables-dnd5e.js,
    // not a shared reference to the original.
    genrePack: 'dnd5e',
    statRuleset: 'dnd5e',
    gameSystemActivations: { swn: false, fivepfh: false, planetfall: false },
    partyHeadlineFields: ['Hit Points'],
  };
  return profile;
}

export const FIVE_LEAGUES_PROFILE_NAME = 'Five Leagues from the Borderlands';

/** The seeded "Five Leagues (Storyboard)" profile is now called Five Leagues
 *  from the Borderlands. Renames it once (nothing else changes); skipped
 *  when a profile of the new name already exists. Idempotent. */
export function renameFiveLeaguesProfile(appConfig) {
  const profiles = appConfig.profiles || [];
  if (!profiles.some((p) => p.name === 'Five Leagues (Storyboard)') || profiles.some((p) => p.name === FIVE_LEAGUES_PROFILE_NAME)) return appConfig;
  let done = false;
  return {
    ...appConfig,
    profiles: profiles.map((p) => {
      if (done || p.name !== 'Five Leagues (Storyboard)') return p;
      done = true;
      return { ...p, name: FIVE_LEAGUES_PROFILE_NAME };
    }),
  };
}

/** Seeds the "Five Leagues from the Borderlands" (formerly "Five Leagues (Storyboard)") campaign template for an install
 *  that already has an appConfig — same split/idempotency posture as
 *  backfillDnd5eStoryboardProfile above (a brand-new install gets it
 *  directly from migrate.js's wrapLegacyCampaignIntoAppConfig instead).
 *  Called once from store.js's load(). */
export function backfillFiveLeaguesStoryboardProfile(appConfig, now = new Date().toISOString()) {
  if (appConfig.profiles.some((p) => p.name === FIVE_LEAGUES_PROFILE_NAME || p.name === 'Five Leagues (Storyboard)')) return appConfig;
  return { ...appConfig, profiles: [...appConfig.profiles, fiveLeaguesStoryboardProfile(now)] };
}

/** The actual "Five Leagues from the Borderlands" profile shape — same all-off
 *  GATEABLE_MODULES sweep as dnd5eStoryboardProfile above, EXCEPT `colony`
 *  is re-enabled: unlike D&D 5e (fully Storyboard-only), Five Leagues has
 *  real campaign-turn tracking (Preparation/Adventuring/Encounters/
 *  Resolution) that lives in the Campaign panel's Warband tab, which is
 *  gated by the `colony` module the same as Colony/Starship are.
 *  `gameSystemActivations.fiveleagues` stays explicitly false — a GM must
 *  still tick the ownership-confirmation checkbox themselves even on this
 *  seeded profile, same as every other requiresActivation system
 *  regardless of which profile is active (see rulesConstitution.js's
 *  isGameSystemActivated). Shared between the backfill above and
 *  migrate.js's own first-install seeding so the two paths can't drift
 *  apart into two different-shaped profiles with the same name. */
export function fiveLeaguesStoryboardProfile(now = new Date().toISOString()) {
  const profile = defaultRulesProfile(FIVE_LEAGUES_PROFILE_NAME, now);
  profile.moduleEnabled = GATEABLE_MODULES.reduce((acc, id) => { acc[id] = false; return acc; }, {});
  profile.moduleEnabled.colony = true;
  profile.ruleset = {
    ...profile.ruleset,
    // The relabeled "Fantasy (generic)" pack (data/genrePacks.js) —
    // Five Leagues is a Game System living inside it, not its own pack.
    genrePack: 'fantasy',
    statRuleset: 'fiveleagues',
    gameSystemActivations: { swn: false, fivepfh: false, planetfall: false, fiveleagues: false },
    partyHeadlineFields: ['Toughness'],
  };
  return profile;
}

/** Phase A audit (A4): "hostile" stopped being a Genre Pack id — it's now
 *  a Game System inside the "sci-fi-generic" pack (data/genrePacks.js).
 *  migrate.js's own migrateDocument backfill rewrites a raw campaign
 *  document's (mostly inert, post-Rules-Profiles) settings.genrePack
 *  field; this is the matching backfill for the field that actually
 *  matters day to day — every EXISTING Rules Profile's own
 *  ruleset.genrePack, which store.get() overlays onto every campaign
 *  using that profile. Same idempotent, additive-only shape as this
 *  file's other backfills; genrePacks.js's own findGenrePack() alias is
 *  the belt-and-suspenders safety net if this somehow doesn't run before
 *  something reads a profile's genrePack. Called once from store.js's
 *  load(). */
export function backfillGenrePackRename(appConfig) {
  const needsBackfill = appConfig.profiles.some((p) => p.ruleset && p.ruleset.genrePack === 'hostile');
  if (!needsBackfill) return appConfig;
  return {
    ...appConfig,
    profiles: appConfig.profiles.map((p) => (
      p.ruleset && p.ruleset.genrePack === 'hostile'
        ? { ...p, ruleset: { ...p.ruleset, genrePack: 'sci-fi-generic' } }
        : p
    )),
  };
}
