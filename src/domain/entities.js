// entities.js — the cast and the map, as pure functions. NPCs, locations,
// factions, assets, and lore, each an editable record with tags and
// bidirectional relationships. Includes @mention auto-linking so scenes and
// notes weave the world together instead of being cross-referenced by hand.
//
// The data shape (campaign.entities.items) has existed since Phase 0 and the
// v0.53 migration already fills it; this module gives it behavior.

import {
  ensureAutoStatblock, addStatblockGroup, removeStatblockGroup, moveStatblockGroup, setStatblockField, addStatblockField, removeStatblockField,
  toggleStatblockFieldTrack, setStatblockTrackValue, toggleStatblockFieldAttribute, setStatblockAttributeValue,
  addStatblockWeapon, updateStatblockWeapon, removeStatblockWeapon, setStatblockGear,
  addStatblockItem, updateStatblockItem, removeStatblockItem,
  addStatblockAttack, updateStatblockAttack, removeStatblockAttack,
  makeStatblock, defaultNpcTemplateId, hasCharacterTag,
} from './statblocks.js';
import { economyTypesForModel } from '../data/economyTypes.js';
import { LOCATION_GROUP_SCHEMES, locationGroupScheme } from '../data/locationGroups.js';
import { SWN_XP_TABLE } from '../data/swnFactionData.js';
import { isFantasyGenre } from '../data/genrePacks.js';
import { entityTagSeedsFor, locationTagSeedsFor } from '../data/entityTagSeeds.js';
import { CONFLICT_MAX_STAGE, CONFLICT_STATUSES, CONFLICT_SIDE_ROLES, CONFLICT_PRESSURES, CONFLICT_PRESSURE_MAX } from '../data/conflictLadder.js';
import {
  STANCE_MIN, STANCE_MAX, TRUST_MIN, TRUST_MAX, INTENSITY_MIN, INTENSITY_MAX, STORY_IMPORTANCE_MAX,
  FACTION_TIES, VISIBILITY_STATES, TERRITORY_HOLDS,
} from '../data/factionRelations.js';

// `item` (ADR 0012): gear/weapons/armor as first-class entities — tags,
// @mentions, relationships (`owns` now has a concrete use: "NPC X owns Item
// Y"), Cast listing, Graph nodes, and Universal Search all apply for free,
// the same way every other entity type already gets them without special
// casing. Stats live in `gear`-kind statblock groups (domain/statblocks.js),
// one per ruleset system, the same "carry several simultaneously" pattern
// `character` groups already established — see data/gearTemplates.js.
//
// `conflict` (Faction Conflict, docs/adr/0036): an inter-faction conflict
// as a first-class entity, same reasoning as `item` above — it gets
// @mentions/Graph/Universal Search/Cast listing for free, and "which
// factions are involved" becomes the existing relationship system (a new
// `involves` type, below) instead of a bespoke id-pointer array.
// `lifeform` (direct follow-up request — see design/lifeform-and-conflict-
// entity-types.md) is a peer entity type, not a Bestiary-tagged NPC (the
// prior convention, Colony's own listLifeformEncounters still ALSO
// recognizes a #lifeform tag for backward compatibility with campaigns
// that used it) — a first-class type gets @mentions/Graph/Universal
// Search/Cast listing/its own filter chip for free, same reasoning `item`
// and `conflict` above were added for. No bespoke fields of its own
// (unlike conflict's rich session-hooks/postures/asymmetry model) — it's
// structurally identical to an NPC (statblockAddChoices grants it the
// same Character Sheet/Bestiary options), just a different label so a
// creature/beast doesn't read as a "Non-Player Character" in Cast/Graph/
// Search.
export const ENTITY_TYPES = ['npc', 'location', 'faction', 'asset', 'lore', 'item', 'conflict', 'lifeform', 'faction-conflict'];
// Direct follow-up request: "revise all references to conflict entity type
// to Encounter" — display-only, same posture as lifeform's own genre-aware
// relabel just below (the stored `type: 'conflict'` value, every internal
// identifier that reads it, and the unrelated Faction Conflict oracle
// table group/"Conflict"/"Conflict Architecture" narrative-oracle
// categories are untouched here — see entityTypeLabel's own callers for
// the literal "Conflict" UI strings that needed their own individual edits
// since they don't route through this map).
export const TYPE_LABEL = { npc: 'NPC', location: 'Location', faction: 'Faction', asset: 'Asset', lore: 'Lore', item: 'Item', conflict: 'Encounter', lifeform: 'Lifeform', 'faction-conflict': 'Conflict' };

/** Direct follow-up request: "For all Fantasy (generic) genres, change any
 *  reference to 'Lifeform' as an entity type to 'Monster'" (later renamed
 *  again, direct follow-up request, to "Bestiary" — matching
 *  data/genrePacks.js's own bestiaryTerm(), which already calls this same
 *  fantasy-genre concept "Bestiary" everywhere else in the app) —
 *  genre-aware, same "data label swap keyed by genrePack" posture as
 *  bestiaryTerm(), not a second parallel entity type (the stored
 *  `type: 'lifeform'` value itself never changes, only its display label).
 *  Every UI call site that renders TYPE_LABEL for on-screen text should use
 *  this instead; TYPE_LABEL itself stays the plain, non-genre-aware map for
 *  any internal (non-display) lookup. */
export function entityTypeLabel(type, genrePackId) {
  if (type === 'lifeform' && genrePackId === 'fantasy') return 'Bestiary';
  // A fantasy campaign's Conflict is a Quest, granted by a faction (direct
  // request, 2026-12-24).
  if (type === 'faction-conflict' && isFantasyGenre(genrePackId)) return 'Quest';
  return TYPE_LABEL[type] || type;
}

// Relationship edge taxonomy (Phase 7, Constitution pack 66's Context Graph
// depth item): a relationship now carries a semantic `type` alongside its
// free-text `label` note, plus a 0-10 `strength` weight. `linked` is the
// fallback/default — it's what every relationship made before this shipped
// normalizes to (see ensure() below), and what a GM can leave a relationship
// as when none of the named types fit; the free-text label still carries
// the meaning in that case, same as before this existed. `strength` is a
// single general-purpose weight rather than a second new mechanic — a
// Starforged Bond (Make a Connection -> Forge a Bond, rulebook pp.163-166/
// 233) is just a `bond`-typed relationship whose `strength` a GM raises as
// the connection deepens, not a separate progress-track data shape.
// `connects_to` (doors, passages, stairs between places) and `appears_in`
// (an entity's part in an Encounter) are the wiki's additions
// (design/WIKI-ROADMAP.md W1).
// The Factions additions (design/Faction-baseline.md B4.4, B4.11;
// FACTION-ROADMAP F0) follow: people and factions (`leads` .. `encountered`)
// and territory, a faction to a Location (`occupies` .. `blockades`; `owns`,
// `controls` and `protects` serve territory too).
export const RELATIONSHIP_TYPES = [
  'linked', 'member_of', 'owns', 'controls', 'located_at', 'contains', 'allied_with', 'rival_of', 'bond', 'involves', 'connects_to', 'appears_in',
  'leads', 'assigned_to', 'opposed_to', 'dependent_on', 'in_debt_to', 'investigating', 'protects', 'attacked', 'encountered',
  'occupies', 'claims', 'contests', 'influences', 'blockades', 'splinter_of', 'merged_into',
];
export const RELATIONSHIP_TYPE_LABEL = {
  linked: 'Linked', member_of: 'Member Of', owns: 'Owns', controls: 'Controls',
  located_at: 'Located At', contains: 'Contains', allied_with: 'Allied With', rival_of: 'Rival Of', bond: 'Bond',
  involves: 'Involves', connects_to: 'Connects To', appears_in: 'Appears In',
  leads: 'Leads', assigned_to: 'Assigned To', opposed_to: 'Opposed To', dependent_on: 'Dependent On',
  in_debt_to: 'In Debt To', investigating: 'Investigating', protects: 'Protects', attacked: 'Attacked',
  encountered: 'Encountered', occupies: 'Occupies', claims: 'Claims', contests: 'Contests',
  influences: 'Influences', blockades: 'Blockades', splinter_of: 'Splinter Of', merged_into: 'Merged Into',
};
// Which entity types a typed relationship's target is expected to be, for
// "flag, don't delete" (pack 9, below) — null means no constraint (allied_with/
// rival_of/bond/linked can point at anything). Deliberately a small, named
// set rather than every type implying a constraint: these four are the ones
// the Constitution's own edge taxonomy names as structurally directional
// (pack 66's Member Of/Owns/Controls/Located At examples). `involves` (Faction
// Conflict) joins them the same way — a Conflict's edge to a Faction.
// `owns` widened for Factions: a faction owns an Asset, an Item or a place
// (B4.11). The territory types point at a Location; `leads` and
// `in_debt_to` at whoever is led or owed.
const RELATIONSHIP_TYPE_TARGETS = {
  member_of: ['faction'], owns: ['asset', 'item', 'location'], controls: ['faction', 'location', 'asset'], located_at: ['location'],
  involves: ['faction'], appears_in: ['conflict'],
  leads: ['faction'], in_debt_to: ['npc', 'faction'],
  occupies: ['location'], claims: ['location'], contests: ['location'], influences: ['location', 'faction'], blockades: ['location'],
  splinter_of: ['faction'], merged_into: ['faction'],
};
// Rival Of/Allied With/Bond aren't directional (no single fixed target type
// the way Member Of always points at a faction), but they're still social
// relationships — a Starforged Bond, a rivalry between NPCs/factions (an
// asset or a location can't have a rivalry) — so BOTH sides are expected to
// be one of these types, not just the target. Same "flag, don't delete"
// treatment as RELATIONSHIP_TYPE_TARGETS above: this never blocks the
// dropdown choice or auto-corrects anything, it only marks the chip ⚠ for
// review.
const RELATIONSHIP_TYPE_MUTUAL = {
  allied_with: ['npc', 'faction'], rival_of: ['npc', 'faction'], bond: ['npc', 'faction'],
  connects_to: ['location'], opposed_to: ['npc', 'faction'],
};

function clampStrength(n) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(0, Math.min(10, v)) : 0;
}

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

function ensure(campaign) {
  if (!campaign.entities || typeof campaign.entities !== 'object') campaign.entities = { items: [], activeId: null, history: [] };
  if (!Array.isArray(campaign.entities.items)) campaign.entities.items = [];
  if (!Array.isArray(campaign.entities.history)) campaign.entities.history = [];
  campaign.entities.items.forEach((e) => {
    if (!Array.isArray(e.relationships)) e.relationships = [];
    e.relationships.forEach(normalizeRel);
    if (!Array.isArray(e.tags)) e.tags = [];
  });
  return campaign.entities;
}

export function listEntities(campaign, types) {
  const items = (campaign.entities && campaign.entities.items) || [];
  return types ? items.filter((e) => types.includes(e.type)) : items;
}

// --- The Party faction (direct request, 2026-12-04) --------------------------
// Every campaign has one faction for the players. Its id is 'party', the
// same id every faction's standing toward the players has always used, so
// a faction's stance toward it is simply its stance toward 'party', and it
// never has a standing toward itself. The players move it: it never takes a
// Faction Turn, joins internal politics, or is counted by the health check.
export const PARTY_FACTION_ID = 'party';
/** Its name until the GM renames it, and again whenever the name is cleared. */
export const PARTY_FACTION_NAME = 'The Party';
export function isPartyFaction(e) { return !!e && e.id === PARTY_FACTION_ID; }

/** Factions that act on their own: every faction except the party. */
export function listMovingFactions(campaign) {
  return listEntities(campaign, ['faction']).filter((f) => f.id !== PARTY_FACTION_ID);
}

/** Makes sure the campaign has the party faction, in place. A faction a GM
 *  already made by hand named "The Party" becomes it: its id is changed to
 *  'party' everywhere it appears, so its notes, links and history stay. */
export function ensurePartyFaction(campaign) {
  const ents = ensure(campaign);
  const have = ents.items.find((e) => e && e.id === PARTY_FACTION_ID);
  if (have) {
    if (have.type !== 'faction') { have.type = 'faction'; ensureFactionFields(have); }
    return campaign;
  }
  const own = ents.items.find((e) => e && e.type === 'faction' && /^the party$/i.test(String(e.name || '').trim()));
  if (own) {
    const oldId = own.id;
    const esc = oldId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const moved = JSON.parse(JSON.stringify(campaign).replace(new RegExp(`(?<![\\w-])${esc}(?![\\w-])`, 'g'), PARTY_FACTION_ID));
    Object.keys(campaign).forEach((k) => { delete campaign[k]; });
    Object.assign(campaign, moved);
    return campaign;
  }
  const activeId = ents.activeId;
  const rec = _create(campaign, { type: 'faction', name: PARTY_FACTION_NAME });
  rec.id = PARTY_FACTION_ID;
  rec.overview = 'The players. Every faction’s standing toward the party is its standing toward this faction.';
  // First in the list, and the panel the GM was on stays on.
  ents.items = [rec, ...ents.items.filter((e) => e !== rec)];
  ents.activeId = activeId;
  return campaign;
}

/** The exact type/tag/search narrowing the Cast drawer's own filter row
 *  applies (`ui/drawers/index.js`'s `entities()`) — pulled out to a real,
 *  pure function so anything ELSE that needs to know "what does Cast
 *  currently show" (e.g. picking which entity becomes active after
 *  deleting the current one, so it lands on something still visible in a
 *  filtered view instead of jumping to the first entity in the whole
 *  campaign) can ask the same question without duplicating the filter
 *  logic or reaching into ephemeral UI state itself. `tags` are matched
 *  case-insensitively, ALL required (not any); `search` matches the type
 *  label, raw type id, or any text in the record (entitySearchText). */
export function filterEntities(campaign, { types, search = '', tags = [] } = {}) {
  const q = String(search || '').trim().toLowerCase();
  const requiredTags = tags.map((t) => String(t || '').trim().toLowerCase()).filter(Boolean);
  return listEntities(campaign, types && types.length ? types : null).filter((e) => {
    if (requiredTags.length && !requiredTags.every((t) => (e.tags || []).some((et) => et.toLowerCase() === t))) return false;
    if (!q) return true;
    return `${entityTypeLabel(e.type, campaign.settings.genrePack)} ${e.type} ${entitySearchText(e)}`.toLowerCase().includes(q);
  });
}

// Keys that hold ids, dates or picture data rather than words.
const NOT_TEXT_KEY = /^(id|type|kind|ruleset|templateId|blobKey|mimeType|dataUrl|thumbDataUrl|originalDataUrl|createdAt|updatedAt)$|(Id|Ids|At)$/;

/** Every piece of text in an entity record, for the Entities panel's search
 *  (direct request, 2026-12-28): its name, aliases, tags, Overview, Secret,
 *  every text field, statblock fields and weapons, and anything nested,
 *  joined by new lines. Ids, dates and picture data are left out. */
export function entitySearchText(entity) {
  const out = [];
  const walk = (v, depth) => {
    if (v == null || depth > 6) return;
    if (typeof v === 'string') { if (v.trim() && !/^data:/.test(v)) out.push(v); return; }
    if (typeof v === 'number') { out.push(String(v)); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, depth + 1); return; }
    if (typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!NOT_TEXT_KEY.test(k)) walk(x, depth + 1);
  };
  walk(entity, 0);
  return out.join('\n');
}

export function getEntity(campaign, id) {
  return ((campaign.entities && campaign.entities.items) || []).find((e) => e.id === id) || null;
}

// A name matches an entity's own name first, then any of its aliases
// (design/WIKI-ROADMAP.md W1: a rename keeps the old name as an alias, so
// text written with it elsewhere still finds the entity).
export function findByName(campaign, name) {
  const n = String(name || '').trim().toLowerCase();
  if (!n) return null;
  const items = (campaign.entities && campaign.entities.items) || [];
  return items.find((e) => (e.name || '').trim().toLowerCase() === n)
    || items.find((e) => Array.isArray(e.aliases) && e.aliases.some((a) => String(a || '').trim().toLowerCase() === n))
    || null;
}

// Faction card template (2026-07-03 ruleset review, Hostile's "Agencies &
// Corporations" pattern, Setting pp.79-111): HQ, leadership, and a one-
// paragraph scenario-seed hook — structured-lore fields for the existing
// `faction` entity type, not a new entity subtype or mechanism. `agenda`
// (Phase 10's Faction Pressure Track item) is the free-text "what is this
// faction actively pursuing right now" companion to its pressure clock
// (domain/factions.js) — a plain field here, same as the other three, not
// a new mechanism either. Applied at creation and whenever an entity's
// type changes to 'faction' (e.g. via the inspector's Type select) so the
// fields are always present once relevant; harmless no-op otherwise.
//
// force/cunning/wealth/assets (2026-07-06, docs/adr/0011-swn-cwn-content.md):
// a faction's three-stat capability profile — original re-implementation of
// the "a faction is Force/Cunning/Wealth plus a growing list of Assets"
// concept widely discussed by Stars Without Number's own community and
// reviewers as its standout subsystem, not a transcription of SWN's actual
// Asset catalog or faction-action list (which stay proprietary). 0-10 scale
// (clampFactionStat below), matching every other GM-set dial in this app
// (Resources/Reputation/Stress/relationship strength); default 3 so a new
// faction starts capable but unremarkable, not maxed or blank. `assets` is a
// plain string list the GM curates directly or seeds via the new "Faction
// Asset" oracle table (the pack's factionPowersGroup) — not a bonus-calculating
// sub-mechanism, matching this app's existing "reuse a plain field/list,
// don't invent a second state machine" discipline.
function ensureFactionFields(e) {
  if (e.type !== 'faction') return;
  if (e.hq === undefined) e.hq = '';
  if (e.leadership === undefined) e.leadership = '';
  if (e.scenarioSeed === undefined) e.scenarioSeed = '';
  if (e.agenda === undefined) e.agenda = '';
  if (e.force === undefined) e.force = 3;
  if (e.cunning === undefined) e.cunning = 3;
  if (e.wealth === undefined) e.wealth = 3;
  if (!Array.isArray(e.assets)) e.assets = [];
  // Diplomacy Engine fields (docs/adr/0009-situation-engine-revisited.md,
  // Decision item 2) — free text, same shape/creation-time application as
  // hq/leadership/scenarioSeed above: what this faction fears, what it
  // needs, and a secret about it a GM can reveal later.
  if (e.fear === undefined) e.fear = '';
  if (e.need === undefined) e.need = '';
  if (e.secret === undefined) e.secret = '';
  ensureFactionTurnFields(e);
}

// SWN Faction Turn Engine fields (docs/adr/0031-swn-faction-turn-engine.md)
// — a second, deeper layer on top of the existing force/cunning/wealth/
// assets mini-game above (kept, unchanged): real HP/FacCreds/XP, a
// homeworld + Bases of Influence (real Location entity references, same
// dropdown-of-existing-entities pattern the HOSTILE World Profile's
// #star/#base fields already established), structured purchasable assets
// (`factionAssets`, deliberately a NEW field — the existing free-text
// `assets` list and its 🎲 roll button are untouched, zero collision),
// SWN Faction Tags, and a current Goal. All blank/zero/empty by default,
// same lazy-set-on-touch shape as every other field group here. `hp`'s
// companion max is never stored — see computeFactionMaxHp below, always
// derived from force/cunning/wealth via SWN_XP_TABLE so it can never drift
// out of sync with the three base stats.
// Exported (unlike ensureFactionFields/ensureLocationFields, which stay
// private) so factionTurnEngine.js's mutators can call it defensively on
// a freshly-fetched faction before touching factionAssets/basesOfInfluence/
// etc. — the same "ensure fields before mutating a possibly-stale entity"
// discipline addFactionAsset/addLocationTradeCode/addLocationBase already
// follow, needed here because getEntity() itself never lazily defaults
// anything (only _create/updateEntity do); a faction entity created before
// this field existed (or simply never touched via updateEntity since)
// would otherwise have factionAssets === undefined, and e.g.
// payFactionUpkeep's `for (const a of f.factionAssets)` would throw
// "is not iterable" instead of treating it as empty.
export function ensureFactionTurnFields(e) {
  if (e.type !== 'faction') return;
  if (e.hp === undefined) e.hp = computeFactionMaxHp(e);
  if (e.facCreds === undefined) e.facCreds = 0;
  if (e.xp === undefined) e.xp = 0;
  if (e.homeworldId === undefined) e.homeworldId = '';
  if (!Array.isArray(e.basesOfInfluence)) e.basesOfInfluence = [];
  if (!Array.isArray(e.factionAssets)) e.factionAssets = [];
  if (!Array.isArray(e.factionTags)) e.factionTags = [];
  if (!Array.isArray(e.governedLocationIds)) e.governedLocationIds = [];
  if (e.currentGoalId === undefined) e.currentGoalId = '';
  if (e.seizeProgress === undefined) e.seizeProgress = null;
  if (e.busyUntilTurn === undefined) e.busyUntilTurn = null;
  // Rules Constitution per-faction override (docs/adr/0032) — '' means
  // "use the campaign default" (settings.rulesProviderChoices.factions,
  // via data/factionRulesProviders.js's factionProviderFor), a specific
  // provider id ('swn'/'gmatlascore') pins this one faction regardless of
  // the campaign default, matching settings.statRuleset's own default-
  // plus-per-entity-override shape.
  if (e.rulesProvider === undefined) e.rulesProvider = '';
}

/** A faction's maximum HP, always derived from its three base stats —
 *  never stored, so it can't drift out of sync with force/cunning/wealth.
 *  SWN: "4 plus the experience point cost of the highest attributes in
 *  Force, Cunning, and Wealth" — the XP-cost table's own values equal its
 *  HP-value column, so this sums hpValue(force)+hpValue(cunning)+
 *  hpValue(wealth), each falling back to rating 1's value (1) for 0. */
export function computeFactionMaxHp(e) {
  const hpFor = (stat) => {
    const rating = Math.max(1, Math.min(8, Math.round(Number(e && e[stat]) || 0)));
    const row = SWN_XP_TABLE[rating];
    return row ? row.hpValue : 1;
  };
  return 4 + hpFor('force') + hpFor('cunning') + hpFor('wealth');
}

// Location card fields (docs/adr/0025-location-biome-trade.md): both are
// optional ids into data/economyTypes.js's ECONOMY_TYPES and
// data/biomes.js's BIOMES respectively — blank means "unset," which
// domain/trade.js's developmentLevelBiasAt/biomeBiasAt both treat as "no
// bias, price exactly as before this feature existed" (developmentLevel
// blank additionally falls back to the pre-existing tag-scan, so an
// already-tagged Location keeps pricing the way it always has). Same
// lazy-set-on-touch shape as ensureFactionFields above.
// World Profile fields (docs/adr/0026-hostile-canon-locations.md): a
// Universal World Profile (UWP), the Cepheus Engine/Traveller-style
// per-world stat line HOSTILE's own sourcebook uses for every named
// world/station (data/hostileUwpTables.js has the decode tables). All
// optional/blank by default — a Location that never touches these renders
// no World Profile card at all (ui/drawers/index.js's worldProfileSection),
// same additive posture as developmentLevel/biome above. Independent of
// both: a Location can carry a UWP alongside or instead of an ADR-0013/
// ADR-0025 developmentLevel/biome — the UWP fields are reference/
// descriptive, not another Trade price bias.
// Sector + Object Type (docs/adr/0041 Phase 13a): the two extra pieces the
// Location Details title needs — `[immediate location] at/on the
// [objectType] in the [starSystem] [sector]` — alongside the already-
// existing `starSystem`/`zone`/`bases`. `objectType` classifies what kind
// of body/structure the location itself IS (planet, station, derelict,
// ...) — a Location is never the star itself, only a system object or
// something finer inside one (a facility/building/street), per direct
// design constraint. Both blank by default, same lazy-set-on-touch shape
// as every other World Profile field here.
export const LOCATION_OBJECT_TYPES = ['Planet', 'Moon', 'Station', 'Derelict', 'Comet', 'Asteroid', 'Ship', 'Colony', 'Facility', 'Other'];
function ensureWorldProfileFields(e) {
  if (e.type !== 'location') return;
  if (e.hex === undefined) e.hex = '';
  if (e.zone === undefined) e.zone = '';
  if (e.starport === undefined) e.starport = '';
  if (e.worldSize === undefined) e.worldSize = '';
  if (e.atmosphere === undefined) e.atmosphere = '';
  if (e.hydrographics === undefined) e.hydrographics = '';
  if (e.population === undefined) e.population = '';
  if (e.government === undefined) e.government = '';
  if (e.lawLevel === undefined) e.lawLevel = '';
  if (e.techLevel === undefined) e.techLevel = '';
  if (!Array.isArray(e.bases)) e.bases = [];
  if (!Array.isArray(e.tradeCodes)) e.tradeCodes = [];
  if (e.gasGiant === undefined) e.gasGiant = false;
  if (e.starSystem === undefined) e.starSystem = '';
  if (e.sector === undefined) e.sector = '';
  if (e.objectType === undefined) e.objectType = '';
}

// Sights/Smells/Sounds (docs/adr/0041 Phase 13a) — oracle-populated scene
// flavor text (Location Themes > Sight/Smell/Sound, session.js's
// rollLocationSensoryField), distinct from `locationStory` below (a GM's
// own free-text narrative about faction dynamics, not sensory detail).
// `sensorySource` is a side-channel (mirrors oracles.overrides' own
// "layer on top of the base data" posture) recording which oracle
// table+index each field's CURRENT value came from, if any — so an edit
// (session.js's editLocationSensoryField) can write back through
// oracles.overrides ("remembered" per docs/adr/0041's scoped-down
// learning decision) instead of only ever overwriting this one field.
// null per-field until a roll actually sources it; typing a value
// directly (never rolled) leaves it null, so a hand-typed sight/smell/
// sound is never mistaken for something a table roll should "remember."
// Colony-Base/District as real entity references (WHERE redesign) — WHERE's
// Current Location banner used to show these as free text (`bases[]`,
// hand-typed) or a live graph walk (District, via getContainingLocation)
// with no way to override it; both are now explicit id references, each
// set via its own tag-filtered "+" picker (#colony/#district, workspace/
// index.js's whereLocationHierarchyBlock). System/Star used to be a THIRD id-
// reference pair here (starSystemId/starId) with their own picker, but per
// direct follow-up request ("just use the Relationships for setting the
// choice") those are retired in favor of a pure relationship-graph read —
// getSystemForLocation/getStarForLocation/getHexZoneForLocation, below —
// so System/Star never drift out of sync with what the GM actually linked
// in Cast. starSystemId/starId stay declared here, untouched and inert
// (migration rule 5, same posture as the older zone/starSystem/bases
// fields) — nothing reads them anymore.
function ensureLocationFields(e) {
  if (e.type !== 'location') return;
  if (e.starSystemId === undefined) e.starSystemId = null;
  if (e.starId === undefined) e.starId = null;
  if (e.colonyBaseId === undefined) e.colonyBaseId = null;
  if (e.districtId === undefined) e.districtId = null;
  if (e.developmentLevel === undefined) e.developmentLevel = '';
  if (e.biome === undefined) e.biome = '';
  // Location Story (docs/adr/0038): a GM's own free-text narrative note
  // about faction dynamics here — mirrors Faction's scenarioSeed, edited
  // from the WHERE workspace tab (workspace/index.js's locationStoryBlock)
  // rather than the Entity Editor, since it's meant to be read/written in
  // the flow of "what's happening at the current location," not while
  // browsing Cast.
  if (e.locationStory === undefined) e.locationStory = '';
  if (e.sights === undefined) e.sights = '';
  if (e.smells === undefined) e.smells = '';
  if (e.sounds === undefined) e.sounds = '';
  if (!e.sensorySource || typeof e.sensorySource !== 'object') e.sensorySource = { sights: null, smells: null, sounds: null };
  ensureFantasyLocationFields(e);
  ensureWorldProfileFields(e);
}

/** Oracle table path for each of Location's sensory fields — session.js's
 *  rollLocationSensoryField/editLocationSensoryField read this to know
 *  which table a field rolls from / writes an edit back to. */
export const LOCATION_SENSORY_ORACLE_PATH = {
  sights: ['Location Themes', 'Sight'],
  smells: ['Location Themes', 'Smell'],
  sounds: ['Location Themes', 'Sound'],
};

// Direct follow-up request: "For all fantasy Location entity types, create
// a robust list of location-defining fields that map to oracles so they
// can be autopopulated. Include fields considered popular, helpful and
// story-building across most internet TTRPG sources." A deliberately
// separate map/field set from LOCATION_SENSORY_ORACLE_PATH above (same
// shape, same roll/edit mechanism — session.js's rollLocationFantasyField/
// editLocationFantasyField mirror rollLocationSensoryField/
// editLocationSensoryField line for line) rather than folding these into
// it: sights/smells/sounds are genre-agnostic scene flavor available to
// EVERY Location regardless of genre pack; these 9 are specifically the
// fantasy-genre settlement/site descriptors drawers/index.js's
// fantasyLocationFieldsSection only ever renders when
// doc.settings.genrePack === 'fantasy' — keeping two maps keeps that
// scoping obvious at the data level too, not just the render gate.
// Every path resolves against a REAL table already in data/tables-
// fantasy-full.js (verified directly, not guessed) — the classic set of
// location-generator fields recurring across Dungeon World fronts, Sly
// Flourish's Lazy DM prep, Perilous Wilds, and most random-town
// generators: what kind of place this is, the GM's first read of it, who
// actually runs it, what's currently wrong here, what it's trying to fix,
// a flavor/color detail, what it trades in, the wider region's own
// character, and what makes the area dangerous.
export const LOCATION_FANTASY_FIELD_ORACLE_PATH = {
  settlementType: ['Settlements', 'Settlement Type'],
  notableFeature: ['Settlements', 'First Look'],
  authority: ['Settlements', 'Authority'],
  currentTrouble: ['Settlements', 'Settlement Trouble'],
  currentProject: ['Settlements', 'Settlement Project'],
  localColor: ['Kingdoms & Settlements', 'Local Color'],
  tradeResource: ['Trade & Cargo', 'Trade Opportunity'],
  realmType: ['Realms', 'Realm Type'],
  danger: ['Realms', 'Wilderness Peril'],
};

function ensureFantasyLocationFields(e) {
  if (e.type !== 'location') return;
  for (const key of Object.keys(LOCATION_FANTASY_FIELD_ORACLE_PATH)) {
    if (e[key] === undefined) e[key] = '';
  }
  if (!e.fantasyFieldSource || typeof e.fantasyFieldSource !== 'object') {
    e.fantasyFieldSource = Object.fromEntries(Object.keys(LOCATION_FANTASY_FIELD_ORACLE_PATH).map((k) => [k, null]));
  }
}

// NPC "current goal" (docs/design/scene-story-integration-plan.md,
// scoped down from the Scene/Story spec's `npc_scene_goals`): what this
// NPC wants RIGHT NOW, distinct from `overview` (their general
// description) — mirrors `faction.agenda`'s exact shape/reasoning
// (a plain opt-in field, not a new mechanism). Plain NPCs had no
// type-specific ensure-fields function before this; every other entity
// type already had one.
function ensureNpcFields(e) {
  if (e.type !== 'npc') return;
  if (e.currentGoal === undefined) e.currentGoal = '';
}

// Faction Conflict (docs/adr/0036, docs/design/faction-conflict-
// integration-plan.md): validated against GM-community sentiment on
// faction-tooling complexity before being scoped this way — a "hero
// path" (status, the escalation clock — a Thread, see
// factionTurnEngine.js's ensureConflictEscalationTrack — statedCause/
// rootCause/causeGapHook/thirdPartyCasualty as short plain fields,
// sessionHooks) that alone is a usable conflict, plus an "Add depth"
// group (deepRootSummary/precipitatingIncident/lastDeescalationAttempt/
// gmNotes as longer narrative fields, irreversibleFacts, factionPostures,
// informationAsymmetry, partyLeverage) a GM opens only if a conflict
// earns it. Nothing here is required — every field is blank by default,
// same lazy-set-on-touch shape as every other entity type's fields.
// The Conflict entity (type 'faction-conflict', design/Faction-baseline.md
// B4.8): a persistent struggle between factions. Not the Encounter (type
// 'conflict', above, which kept that internal id when it was relabeled).
// Its sides are records here AND `involves` edges to each side's faction,
// so the Graph, wiki and search see who is in it. Everything blank or at
// its lowest by default; vocabulary lives in data/conflictLadder.js.
function ensureFactionConflictFields(e) {
  if (e.type !== 'faction-conflict') return;
  if (!Number.isInteger(e.stage)) e.stage = 1;
  if (e.conflictStatus === undefined) e.conflictStatus = 'active';
  if (e.stakesKind === undefined) e.stakesKind = '';
  if (e.stakes === undefined) e.stakes = '';
  if (e.origin === undefined) e.origin = '';
  if (e.resolutionPath === undefined) e.resolutionPath = '';
  if (e.parentConflictId === undefined) e.parentConflictId = '';
  if (!Array.isArray(e.sides)) e.sides = []; // [{id, factionId, role, desiredOutcome, redLines, leverage, vulnerabilities, compromise}]
  for (const { key } of CONFLICT_PRESSURES) if (!Number.isFinite(e[key])) e[key] = 0;
}

function ensureConflictFields(e) {
  if (e.type !== 'conflict') return;
  if (e.status === undefined) e.status = 'cold'; // cold|simmering|active|escalated|open_war|resolved
  if (e.statedCause === undefined) e.statedCause = '';
  if (e.rootCause === undefined) e.rootCause = '';
  if (e.causeGapHook === undefined) e.causeGapHook = '';
  if (e.thirdPartyCasualty === undefined) e.thirdPartyCasualty = '';
  if (e.locationId === undefined) e.locationId = '';
  if (!Array.isArray(e.sessionHooks)) e.sessionHooks = []; // [{id, text, used}]
  // Add-depth fields — longer narrative text, rendered with the rich
  // mention-editor toolbar (same as Faction's Agenda/Scenario Seed).
  if (e.deepRootSummary === undefined) e.deepRootSummary = '';
  if (e.precipitatingIncident === undefined) e.precipitatingIncident = '';
  if (e.lastDeescalationAttempt === undefined) e.lastDeescalationAttempt = '';
  if (e.partyLeverage === undefined) e.partyLeverage = '';
  if (e.gmNotes === undefined) e.gmNotes = '';
  if (!Array.isArray(e.irreversibleFacts)) e.irreversibleFacts = []; // [{id, summary, consequence}] — append-only
  if (!Array.isArray(e.factionPostures)) e.factionPostures = []; // [{factionId, cohesion, notes}]
  if (e.informationAsymmetry === undefined) e.informationAsymmetry = null; // {holderFactionId, whatTheyKnow, impactIfRevealed, revealed}
  // What the Composer (the Encounter builder, domain/encounters.js) saves:
  // the cast, assets, places and factions in play, and WHERE/WHAT/WHY/HOW.
  for (const k of ['protagonistIds', 'antagonistIds', 'bystanderIds', 'assetIds', 'locationIds', 'factionIds']) if (!Array.isArray(e[k])) e[k] = [];
  for (const k of ['siteDescription', 'surroundings', 'situation', 'intent', 'objective', 'encounterMode', 'encounterActivity']) if (e[k] === undefined) e[k] = '';
}

/** Append one free-text Session Hook — {id, text, used:false} — to a
 *  conflict. No-op on a non-conflict entity or an empty hook. */
export function addConflictSessionHook(campaign, id, text) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const clean = String(text || '').trim();
  if (!e || e.type !== 'conflict' || !clean) return next;
  ensureConflictFields(e);
  e.sessionHooks.push({ id: 'hook_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: clean, used: false });
  return next;
}

/** Flip a Session Hook's used flag — "this has been delivered to the
 *  party." No-op on a missing hook. */
export function toggleConflictSessionHookUsed(campaign, id, hookId) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'conflict') return next;
  const hook = (e.sessionHooks || []).find((h) => h.id === hookId);
  if (hook) hook.used = !hook.used;
  return next;
}

export function removeConflictSessionHook(campaign, id, hookId) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'conflict' || !Array.isArray(e.sessionHooks)) return next;
  e.sessionHooks = e.sessionHooks.filter((h) => h.id !== hookId);
  return next;
}

/** Append one Irreversible Fact — {summary, consequence} — never removed
 *  once added (Article VIII: campaign data is sacred), same "flag/append,
 *  don't delete" posture as every other permanent-history field in this
 *  app (the Faction Events log, relationship flagging). */
export function addConflictIrreversibleFact(campaign, id, summary, consequence) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const clean = String(summary || '').trim();
  if (!e || e.type !== 'conflict' || !clean) return next;
  ensureConflictFields(e);
  e.irreversibleFacts.push({ id: 'fact_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), summary: clean, consequence: String(consequence || '').trim() });
  return next;
}

/** Add or update ONE faction's posture within THIS conflict —
 *  deliberately stored on the conflict record, not the shared faction
 *  entity, so the same faction can hold a different posture in two
 *  simultaneous conflicts (direct instruction: this module extends
 *  factions, it doesn't overwrite them). Deliberately just two fields —
 *  `cohesion` (0-10, the neutral midpoint 5 on first touch, same
 *  convention as this app's other 0-10 dials) and a single free-text
 *  `notes` a GM can use for dependency/doctrine/public-vs-private-goal
 *  or anything else, in their own words, rather than five separate
 *  structured sub-fields most GMs won't fill in individually (validated
 *  simplification — see docs/design/faction-conflict-integration-plan.md). */
export function setConflictFactionPosture(campaign, id, factionId, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const faction = getEntity(next, factionId);
  if (!e || e.type !== 'conflict' || !faction || faction.type !== 'faction') return next;
  ensureConflictFields(e);
  let posture = e.factionPostures.find((p) => p.factionId === factionId);
  if (!posture) {
    posture = { factionId, cohesion: 5, notes: '' };
    e.factionPostures.push(posture);
  }
  Object.assign(posture, patch);
  if (posture.cohesion !== undefined) posture.cohesion = clampFactionStat(posture.cohesion);
  return next;
}

export function removeConflictFactionPosture(campaign, id, factionId) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'conflict' || !Array.isArray(e.factionPostures)) return next;
  e.factionPostures = e.factionPostures.filter((p) => p.factionId !== factionId);
  return next;
}

/** Creates the conflict's one information asymmetry on first touch
 *  (defaults blank, `revealed:false`), or patches whichever fields are
 *  given on an existing one — one function for both, same as
 *  setConflictFactionPosture's create-or-patch shape. */
export function updateConflictInformationAsymmetry(campaign, id, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'conflict') return next;
  ensureConflictFields(e);
  e.informationAsymmetry = { holderFactionId: '', whatTheyKnow: '', impactIfRevealed: '', revealed: false, ...(e.informationAsymmetry || {}), ...patch };
  return next;
}

/** Clears the asymmetry entirely — a GM starting fresh after this one's
 *  been spent (revealConflictInformationAsymmetry below keeps the spent
 *  one visible instead; this is the deliberate "actually remove it" op). */
export function clearConflictInformationAsymmetry(campaign, id) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'conflict') return next;
  e.informationAsymmetry = null;
  return next;
}

/** Marks the asymmetry revealed IN PLACE — kept, not deleted, same
 *  posture as irreversibleFacts; use clearConflictInformationAsymmetry
 *  instead if the GM wants to start a fresh one. */
export function revealConflictInformationAsymmetry(campaign, id) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'conflict' || !e.informationAsymmetry) return next;
  e.informationAsymmetry.revealed = true;
  return next;
}

function clampFactionStat(n) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(0, Math.min(10, v)) : 0;
}

/** Set one of a faction's three stats (force/cunning/wealth), clamped 0-10.
 *  No-op on a non-faction entity or an unrecognized stat name. */
export function setFactionStat(campaign, id, stat, value) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'faction' || !['force', 'cunning', 'wealth'].includes(stat)) return next;
  e[stat] = clampFactionStat(value);
  // A lowered stat can drop the derived max HP (computeFactionMaxHp) below
  // current hp — clamp down to match, same "never above max" invariant
  // every other track in this app holds. Never raises hp; that's Repair
  // Asset/Faction's job (domain/factionTurnEngine.js), not a side effect
  // of a stat edit.
  if (typeof e.hp === 'number') e.hp = Math.min(e.hp, computeFactionMaxHp(e));
  return next;
}

/** Append a free-text Asset to a faction's list. No-op on a non-faction
 *  entity or an empty/whitespace-only asset. */
export function addFactionAsset(campaign, id, asset) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const clean = String(asset || '').trim();
  if (!e || e.type !== 'faction' || !clean) return next;
  ensureFactionFields(e);
  e.assets.push(clean);
  return next;
}

/** Remove one Asset by index. No-op on a non-faction entity or an
 *  out-of-range index. */
export function removeFactionAsset(campaign, id, index) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'faction' || !Array.isArray(e.assets)) return next;
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= e.assets.length) return next;
  e.assets.splice(i, 1);
  return next;
}

/** Add one Trade Code (a data/hostileUwpTables.js TRADE_CODES `code`) to a
 *  Location's tradeCodes list, deduped. No-op on a non-Location entity or
 *  an empty/already-present code. Mirrors addFactionAsset's shape — the
 *  UI drives this from a dropdown of TRADE_CODES rather than free text. */
export function addLocationTradeCode(campaign, id, code) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const clean = String(code || '').trim();
  if (!e || e.type !== 'location' || !clean) return next;
  ensureLocationFields(e);
  if (!e.tradeCodes.includes(clean)) e.tradeCodes.push(clean);
  return next;
}

/** Remove one Trade Code by exact value. No-op on a non-Location entity. */
export function removeLocationTradeCode(campaign, id, code) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'location' || !Array.isArray(e.tradeCodes)) return next;
  e.tradeCodes = e.tradeCodes.filter((c) => c !== code);
  return next;
}

/** Add one Base — a Location entity's NAME, not a static code — to a
 *  Location's bases list, deduped. No-op on a non-Location entity or an
 *  empty/already-present name. Mirrors addLocationTradeCode's shape, but
 *  Bases references real #base-tagged Location entities (docs/adr/0026
 *  follow-up) rather than a static reference table, so the UI drives
 *  this from a dropdown of existing Locations, not a fixed code list. */
export function addLocationBase(campaign, id, name) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const clean = String(name || '').trim();
  if (!e || e.type !== 'location' || !clean) return next;
  ensureLocationFields(e);
  if (!e.bases.includes(clean)) e.bases.push(clean);
  return next;
}

/** Remove one Base by exact value. No-op on a non-Location entity. */
export function removeLocationBase(campaign, id, name) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'location' || !Array.isArray(e.bases)) return next;
  e.bases = e.bases.filter((b) => b !== name);
  return next;
}

// --- internal mutators (operate on an already-cloned campaign) ------------
function _create(campaign, { type = 'npc', name = '' } = {}) {
  const ents = ensure(campaign);
  const rec = {
    id: 'ent_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type: ENTITY_TYPES.includes(type) ? type : 'npc',
    name: name || '',
    tags: [],
    overview: '',
    revealed: '',
    relationships: [],
    createdAt: new Date().toISOString(),
  };
  ents.items.push(rec);
  ents.activeId = rec.id;
  ensureAutoStatblock(rec, campaign.settings);
  ensureFactionFields(rec);
  ensureLocationFields(rec);
  ensureConflictFields(rec);
  ensureFactionConflictFields(rec);
  ensureNpcFields(rec);
  return rec;
}

// located_at/contains is the one pair of RELATIONSHIP_TYPES that's a true
// structural inverse of itself (A located_at B means, by definition, B
// contains A) — direct follow-up request: auto-mirror it in both
// directions instead of leaving the reverse edge generic 'linked', so the
// location-hierarchy walks (getContainingLocation/getContainedLocations,
// and WHERE's System/Star/Colony-Base cross-referencing below) work no
// matter which side the GM set the relationship from. No other type gets
// this treatment (Member Of -> Faction, Owns -> Asset, etc. aren't
// self-inverse the same way).
// connects_to is symmetric: a passage from A to B is one from B to A.
const INVERSE_REL_TYPE = { located_at: 'contains', contains: 'located_at', connects_to: 'connects_to' };

function _link(campaign, aId, bId, label = 'linked', type = 'linked') {
  if (aId === bId) return;
  const a = getEntity(campaign, aId); const b = getEntity(campaign, bId);
  if (!a || !b) return;
  const t = RELATIONSHIP_TYPES.includes(type) ? type : 'linked';
  // The requested type describes A's edge to B (e.g. "A is Member Of B") —
  // it does NOT mirror onto B's edge back to A, since a directional type's
  // target-type constraint (Member Of -> Faction) would otherwise almost
  // always mis-flag the reverse edge immediately at creation (B looking
  // back at A rarely satisfies the same constraint A->B does). B's mirrored
  // edge starts 'linked' (unconstrained) until the GM deliberately retypes
  // it from that side — EXCEPT located_at/contains, whose reverse edge is
  // its own well-defined inverse (see INVERSE_REL_TYPE above), so that one
  // pair mirrors correctly from the very first creation too.
  const reverseType = INVERSE_REL_TYPE[t] || 'linked';
  if (!a.relationships.some((r) => r.to === bId)) a.relationships.push({ to: bId, label, type: t, strength: 0 });
  if (!b.relationships.some((r) => r.to === aId)) b.relationships.push({ to: aId, label, type: reverseType, strength: 0 });
  if (t === 'bond') ensureBondTrack(a, b);
}

// A Starforged Bond (Make a Connection -> Forge a Bond, rulebook pp.163-166/
// 233) is a 10-segment progress track a GM fills in as the relationship
// deepens — represented as a real track field on the entity's OWN
// Starforged character sheet rather than a second progress-track mechanic
// living on the relationship object itself (the relationship is just a
// pointer to who the bond is with; "no reference to the bond is needed in
// this link" — the strength/weight field stays general-purpose, not
// Bond-specific). Auto-created the moment a relationship becomes 'bond'
// typed (via _link above, on creation, or updateRelationshipType, on
// retyping) IF the entity has a Starforged character sheet to attach it to
// AND both sides are NPC/Faction (mirrors RELATIONSHIP_TYPE_MUTUAL's bond
// entry — an Asset/Location/Lore can't forge a Bond); does nothing
// otherwise, and never duplicates an existing track for the same target.
function ensureBondTrack(entity, other) {
  if (!entity || !other || !['npc', 'faction'].includes(entity.type) || !['npc', 'faction'].includes(other.type)) return;
  if (!Array.isArray(entity.statblocks)) return;
  const group = entity.statblocks.find((g) => g.kind === 'character' && g.ruleset === 'starforged');
  if (!group) return;
  const key = `Bond: ${other.name || 'Unnamed'}`;
  if (group.fields.some((f) => f.key === key)) return;
  group.fields.push({ key, value: 0, max: 10, track: true, rollMethod: 'none' });
}

// --- public API (clone once, return new campaign) -------------------------
export function createEntity(campaign, opts) {
  const next = clone(campaign);
  const rec = _create(next, opts);
  return { campaign: next, id: rec.id };
}

/** Gives a JUST-CREATED NPC the default statblock for the scene role it was
 *  created into: a Protagonist gets the module's character sheet (and the
 *  #character tag that keeps it — ensureAutoStatblock otherwise swaps an
 *  untagged NPC back to Bestiary on its next edit; it also makes it a Party
 *  member and a valid Protagonist-picker candidate), anyone else gets the
 *  module's own Bestiary statblock. Replaces the entity's statblocks
 *  outright, so only call it on a brand-new, untouched NPC. `settings` is
 *  passed explicitly because a store.update() mutator sees the raw doc, not
 *  the active Rules Profile's overlaid statRuleset. */
export function applyNewNpcRoleStatblock(campaign, id, role, settings) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || e.type !== 'npc') return next;
  const s = settings || next.settings;
  if (role === 'protagonist' || role === 'character') {
    if (!hasCharacterTag(e)) e.tags = [...(e.tags || []), 'character'];
    e.statblocks = [makeStatblock('character', s && s.statRuleset)];
  } else {
    if (hasCharacterTag(e)) return next;
    e.statblocks = [makeStatblock('npc', null, defaultNpcTemplateId(s), s)];
  }
  return next;
}

/** Create an Item entity from a gear/weapon/armor catalog entry (ADR 0012,
 *  data/gearCatalog.js): sets name/tags from the entry, then adds one
 *  `gear` statblock group PER SYSTEM the entry has stats for, pre-filled by
 *  matching each field's `key` against that system's stats object — additive
 *  only (never replaces), same posture as every other statblock-group
 *  creation in this app. No-op (returns the campaign unchanged) if the
 *  catalog id isn't found. */
export function createItemFromCatalog(campaign, catalogEntry) {
  if (!catalogEntry) return { campaign, id: null };
  let next = clone(campaign);
  const rec = _create(next, { type: 'item', name: catalogEntry.name });
  rec.tags = [...(catalogEntry.tags || [])];
  for (const systemId of Object.keys(catalogEntry.stats || {})) {
    const values = catalogEntry.stats[systemId];
    addStatblockGroup(rec, 'gear', systemId, next.settings);
    const group = rec.statblocks[rec.statblocks.length - 1];
    for (const field of group.fields) {
      if (Object.prototype.hasOwnProperty.call(values, field.key)) field.value = values[field.key];
    }
  }
  return { campaign: next, id: rec.id };
}

export function updateEntity(campaign, id, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) { Object.assign(e, patch); if (e.id === PARTY_FACTION_ID && 'name' in patch && !String(e.name || '').trim()) e.name = PARTY_FACTION_NAME; ensureAutoStatblock(e, next.settings); ensureFactionFields(e); ensureLocationFields(e); ensureConflictFields(e); ensureFactionConflictFields(e); ensureNpcFields(e); }
  return next;
}

export function setEntityTags(campaign, id, tagsText) {
  const tags = String(tagsText || '').split(',').map((t) => t.trim()).filter(Boolean);
  return updateEntity(campaign, id, { tags });
}

/** Add one tag to an entity, case-insensitively deduped against its existing
 *  tags (adding "Character" when "character" is already present is a no-op).
 *  Powers the tag dropdown selector's "add existing/new tag" actions. */
export function addEntityTag(campaign, id, tag) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  const clean = String(tag || '').trim();
  if (!e || !clean) return next;
  if (!e.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) e.tags.push(clean);
  ensureAutoStatblock(e, next.settings);
  return next;
}

/** Adds (`add` true) or removes tag `tag` on every record in `ids` (the
 *  Entities panel's Select mode, direct request 2026-12-28). A leading '#'
 *  is not part of the tag. */
export function tagEntities(campaign, ids, tag, add) {
  const clean = String(tag || '').trim().replace(/^#+/, '').trim();
  if (!clean) return campaign;
  return [...new Set(ids || [])].reduce((c, id) => (add ? addEntityTag(c, id, clean) : removeEntityTag(c, id, clean)), campaign);
}

/** The tags the records in `ids` carry, each with how many carry it,
 *  sorted by name: `[{ tag, count }]`. First-seen casing wins. */
export function tagsOfEntities(campaign, ids) {
  const seen = new Map();
  for (const id of new Set(ids || [])) {
    const e = getEntity(campaign, id);
    for (const t of (e && e.tags) || []) {
      const k = String(t).toLowerCase();
      if (!seen.has(k)) seen.set(k, { tag: t, count: 0 });
      seen.get(k).count += 1;
    }
  }
  return [...seen.values()].sort((a, b) => a.tag.localeCompare(b.tag));
}

export function removeEntityTag(campaign, id, tag) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e) return next;
  e.tags = e.tags.filter((t) => t.toLowerCase() !== String(tag || '').toLowerCase());
  // Symmetric with addEntityTag's own call just above (direct follow-up
  // request: swap Bestiary/Character on #character add AND remove, not
  // just add) — removing #character means ensureAutoStatblock now sees
  // wantsCharacter:false and swaps back to the Bestiary side.
  ensureAutoStatblock(e, next.settings);
  return next;
}

/** Every tag already used by other entities of `entityType`, excluding ones
 *  `excludeEntityId` already carries — the per-entity-type vocabulary a tag
 *  dropdown offers so a GM reuses "veteran"/"hostile" consistently instead of
 *  retyping near-duplicates. Sorted case-insensitively; first-seen casing
 *  wins (so "Character" and "character" don't both appear separately). */
export function listTagVocabulary(campaign, entityType, excludeEntityId) {
  const own = new Set((getEntity(campaign, excludeEntityId)?.tags || []).map((t) => t.toLowerCase()));
  const seen = new Map(); // lowercase -> first-seen original casing
  for (const e of listEntities(campaign, [entityType])) {
    for (const t of e.tags || []) {
      const low = t.toLowerCase();
      if (!own.has(low) && !seen.has(low)) seen.set(low, t);
    }
  }
  // Location tag suggestions also always offer the active Trade Economy
  // Model's economy types (docs/adr/0013) — not both models at once, since
  // only one operates at a time, and switching models changes which labels
  // are SUGGESTED going forward without touching any Location's tags
  // already set (economyBiasAt in domain/trade.js checks both models
  // regardless, so an old tag keeps working).
  if (entityType === 'location') {
    const model = (campaign.settings && campaign.settings.tradeEconomyModel) || 'hostile';
    for (const t of economyTypesForModel(model)) {
      const low = t.label.toLowerCase();
      if (!own.has(low) && !seen.has(low)) seen.set(low, t.label);
    }
  }
  // Genre-flavored suggestions (data/entityTagSeeds.js) — direct follow-up
  // request: "make the scifi tags tied to the SciFi (generic) genre and
  // create similar but appropriate fantasy tags for Fantasy (generic)
  // genre." A Location's own seeds are swapped out entirely for Five
  // Leagues from the Borderlands' canonical location categories (Delve,
  // Monster Lair, ...) whenever it's the active ruleset — see
  // locationTagSeedsFor's own doc comment for why that's an override, not
  // an addition, to the generic fantasy list.
  const genrePack = (campaign.settings && campaign.settings.genrePack) || 'sci-fi-generic';
  const seeds = entityType === 'location'
    ? locationTagSeedsFor(genrePack, campaign.settings && campaign.settings.statRuleset)
    : entityTagSeedsFor(genrePack, entityType);
  for (const label of seeds) {
    const low = label.toLowerCase();
    if (!own.has(low) && !seen.has(low)) seen.set(low, label);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

/** The tag vocabulary for the Cast drawer's tag sub-filter (ADR 0012) —
 *  cumulative and live off whichever entities the type filter/search box
 *  already narrowed to, not a static global list: filtering by `item` shows
 *  only tags Item entities actually carry (handgun/rifle/armor/...);
 *  filtering by `npc` shows NPC tags instead; no type filter (`types` empty/
 *  omitted) shows the union across every entity. `search` (optional) applies
 *  the same name/tag substring match the entity list itself uses, so the
 *  chip row never offers a tag that couldn't possibly narrow the current
 *  result set any further. Sorted case-insensitively, first-seen casing wins
 *  — same convention as listTagVocabulary above. */
export function listEntityTagVocabulary(campaign, { types, search } = {}) {
  const q = String(search || '').trim().toLowerCase();
  const pool = listEntities(campaign, types && types.length ? types : undefined);
  const seen = new Map();
  for (const e of pool) {
    if (q && !([e.name, ...(e.tags || [])].join(' ').toLowerCase().includes(q))) continue;
    for (const t of e.tags || []) {
      const low = t.toLowerCase();
      if (!seen.has(low)) seen.set(low, t);
    }
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

export function removeEntity(campaign, id) {
  if (id === PARTY_FACTION_ID) return clone(campaign); // the party faction stays
  const next = clone(campaign);
  const ents = ensure(next);
  ents.items = ents.items.filter((e) => e.id !== id);
  ents.items.forEach((e) => { e.relationships = e.relationships.filter((r) => r.to !== id); });
  if (ents.activeId === id) ents.activeId = ents.items[0] ? ents.items[0].id : null;
  unlinkFromHexMaps(next, id);
  return next;
}

// A deleted record takes its icon off every Hexcrawl map with it (direct
// request, 2026-12-25: "if the location record is cancelled or deleted,
// then remove the location icon on the hexmap to avoid an orphan"): a hex
// centre's Location, and a corner whose Location or Encounter it was.
// Written against the stored shape here, since hexcrawls.js imports this
// module.
function unlinkFromHexMaps(campaign, id) {
  const maps = (campaign.hexcrawls && Array.isArray(campaign.hexcrawls.maps)) ? campaign.hexcrawls.maps : [];
  for (const m of maps) {
    for (const hex of Object.values(m.hexes || {})) {
      if (!hex) continue;
      if (hex.locationEntityId === id) { hex.locationEntityId = null; delete hex.locationKind; }
      for (let i = 0; i < 6; i++) {
        const place = Array.isArray(hex.vertexPlaces) && hex.vertexPlaces[i] === id;
        const conflict = Array.isArray(hex.vertexConflicts) && hex.vertexConflicts[i] === id;
        if (!place && !conflict) continue;
        if (Array.isArray(hex.threats)) hex.threats[i] = null;
        if (Array.isArray(hex.vertexPlaces)) hex.vertexPlaces[i] = null;
        if (Array.isArray(hex.vertexConflicts)) hex.vertexConflicts[i] = null;
      }
    }
  }
}

export function setActiveEntity(campaign, id) {
  const next = clone(campaign);
  const ents = ensure(next);
  ents.activeId = id;
  ents.history = [id, ...ents.history.filter((h) => h !== id)].slice(0, 12);
  return next;
}

export function addRelationship(campaign, aId, bId, label = 'linked', type = 'linked') {
  const next = clone(campaign);
  _link(next, aId, bId, label, type);
  return next;
}

export function removeRelationship(campaign, aId, bId) {
  const next = clone(campaign);
  const a = getEntity(next, aId); const b = getEntity(next, bId);
  if (a) a.relationships = a.relationships.filter((r) => r.to !== bId);
  if (b) b.relationships = b.relationships.filter((r) => r.to !== aId);
  return next;
}

// --- Conflict (type 'faction-conflict') mutators ---------------------------
function conflictEntity(campaign, id) {
  const e = getEntity(campaign, id);
  if (!e || e.type !== 'faction-conflict') return null;
  ensureFactionConflictFields(e);
  return e;
}
const SIDE_TEXT_FIELDS = ['desiredOutcome', 'redLines', 'leverage', 'vulnerabilities', 'compromise'];
const SIDE_ROLE_IDS = CONFLICT_SIDE_ROLES.map((r) => r.id);

/** Adds a faction as a side, with an `involves` edge to it. A faction
 *  already on a side isn't added twice. */
export function addConflictSide(campaign, conflictId, factionId, role = 'primary') {
  const next = clone(campaign);
  const e = conflictEntity(next, conflictId);
  const f = getEntity(next, factionId);
  if (!e || !f || f.type !== 'faction' || e.sides.some((s) => s.factionId === factionId)) return campaign;
  e.sides.push({
    id: 'side_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    factionId,
    role: SIDE_ROLE_IDS.includes(role) ? role : 'primary',
    desiredOutcome: '', redLines: '', leverage: '', vulnerabilities: '', compromise: '',
  });
  _link(next, conflictId, factionId, 'involves', 'involves');
  return next;
}

/** Edits one side's role or one of its text fields. */
export function updateConflictSide(campaign, conflictId, sideId, field, value) {
  const next = clone(campaign);
  const e = conflictEntity(next, conflictId);
  const side = e && e.sides.find((s) => s.id === sideId);
  if (!side) return campaign;
  if (field === 'role') {
    if (!SIDE_ROLE_IDS.includes(value)) return campaign;
    side.role = value;
  } else if (SIDE_TEXT_FIELDS.includes(field)) {
    side[field] = String(value == null ? '' : value);
  } else {
    return campaign;
  }
  return next;
}

/** Removes a side and the `involves` edge it added. Any other relationship
 *  the GM set between the two entities is left alone. */
export function removeConflictSide(campaign, conflictId, sideId) {
  const next = clone(campaign);
  const e = conflictEntity(next, conflictId);
  const side = e && e.sides.find((s) => s.id === sideId);
  if (!side) return campaign;
  e.sides = e.sides.filter((s) => s.id !== sideId);
  if (e.relationships.some((r) => r.to === side.factionId && r.type === 'involves')) {
    e.relationships = e.relationships.filter((r) => !(r.to === side.factionId && r.type === 'involves'));
    const f = getEntity(next, side.factionId);
    if (f) f.relationships = f.relationships.filter((r) => !(r.to === conflictId && r.type === 'linked'));
  }
  return next;
}

/** Moves the Conflict to a stage, 1–7. Reaching the last stage resolves
 *  it; moving back down from a resolved Conflict reignites it (active). */
export function setConflictStage(campaign, conflictId, stage) {
  const next = clone(campaign);
  const e = conflictEntity(next, conflictId);
  const n = Math.round(Number(stage));
  if (!e || !Number.isFinite(n)) return campaign;
  e.stage = Math.max(1, Math.min(CONFLICT_MAX_STAGE, n));
  if (e.stage === CONFLICT_MAX_STAGE) e.conflictStatus = 'resolved';
  else if (e.conflictStatus === 'resolved') e.conflictStatus = 'active';
  return next;
}

/** Sets active / paused / resolved. Resolving moves it to the last stage;
 *  reactivating a Conflict at the last stage drops it back one, since it
 *  has reignited and is no longer the new status quo. */
export function setConflictStatus(campaign, conflictId, status) {
  if (!CONFLICT_STATUSES.some((s) => s.id === status)) return campaign;
  const next = clone(campaign);
  const e = conflictEntity(next, conflictId);
  if (!e) return campaign;
  e.conflictStatus = status;
  if (status === 'resolved') e.stage = CONFLICT_MAX_STAGE;
  else if (e.stage === CONFLICT_MAX_STAGE) e.stage = CONFLICT_MAX_STAGE - 1;
  return next;
}

/** Sets one pressure gauge, clamped 0–3. */
export function setConflictPressure(campaign, conflictId, key, value) {
  if (!CONFLICT_PRESSURES.some((p) => p.key === key)) return campaign;
  const next = clone(campaign);
  const e = conflictEntity(next, conflictId);
  const n = Math.round(Number(value));
  if (!e || !Number.isFinite(n)) return campaign;
  e[key] = Math.max(0, Math.min(CONFLICT_PRESSURE_MAX, n));
  return next;
}

// A bracketed mention may carry a custom display label ahead of the actual
// entity name, separated by "|" — @[old friend|Captain Reyes] still links
// entity "Captain Reyes", it just displays as "old friend" (see
// documents.js's splitLabel, which parses this same syntax; the two mention
// kinds share it since @Name/@[Name] is otherwise identical either way) —
// and/or a trailing page anchor ("#12"/"p.12"/"p12", meaningful only for a
// document mention, see documents.js's splitPageAnchor). Both are stripped
// back out so auto-link/auto-create always keys off the real name, never a
// label or a page number — @[Title#12] must resolve/auto-create "Title", not
// literally create a new NPC named "Title#12" (a real reported bug: asking
// a document mention for a page, then having it silently spawn a same-named
// entity instead of linking the document).
function stripLabel(raw) {
  const i = raw.indexOf('|');
  const target = i < 0 ? raw : raw.slice(i + 1).trim();
  const m = target.match(/^(.*?)\s*(?:#|p\.?)\s*(\d+)$/i);
  return (m && m[1].trim()) ? m[1].trim() : target;
}

/** Parse @Name and @[Multi Word] tokens from free text — just the resolved
 *  entity names, with any @[Label|Name] label and/or #Page anchor already
 *  stripped back out. */
export function parseMentions(text) {
  const out = [];
  const re = /@\[([^\]]+)\]|@([A-Za-z0-9_''-]+)/g;
  let m;
  while ((m = re.exec(String(text || '')))) out.push(stripLabel((m[1] || m[2]).trim()));
  return out;
}

// Convenience: parse mentions and return entity objects for each found name
export function findMentions(campaign, text) {
  const names = parseMentions(text);
  return names.map((n) => findByName(campaign, n)).filter(Boolean);
}

/**
 * Ensure every @mention in `text` maps to an entity (creating missing ones),
 * then link co-mentioned entities to each other. Returns a new campaign.
 * `skip` (a Set of lowercased names) excludes mentions the caller already
 * knows resolve to a document, not an entity — session.js's addNote/
 * editContextText pass documents.js's resolvedDocumentMentionNames here so
 * a mention of an existing document (uploaded or Reference Library) never
 * spawns a same-named phantom entity just because linkMentions doesn't know
 * about the document library (a bare @Name/@[Name] is otherwise ambiguous
 * between the two — see documentBadges' history of this exact ambiguity).
 */
export function linkMentions(campaign, text, { createType = 'npc', relate = true, label = 'appears with', skip } = {}) {
  const skipSet = skip || null;
  const names = parseMentions(text).filter((n) => !skipSet || !skipSet.has(n.trim().toLowerCase()));
  if (!names.length) return campaign;
  const next = clone(campaign);
  const ids = [];
  for (const name of names) {
    let e = findByName(next, name);
    if (!e) e = _create(next, { type: createType, name });
    if (!ids.includes(e.id)) ids.push(e.id);
  }
  if (relate) for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) _link(next, ids[i], ids[j], label);
  return next;
}

/** How many relationships an entity has — used for graph/inspector display. */
export function relationshipCount(entity) {
  return entity && Array.isArray(entity.relationships) ? entity.relationships.length : 0;
}

// --- statblocks: an entity can hold several groups at once (a character
// with both a Starforged and a 5PFH sheet, a Bestiary NPC with two active
// templates) — adding one never replaces or "toggles off" another; removing
// one is a separate, explicit action targeting that group's index. Auto-
// attach (on create/type/tag change) happens in ensureAutoStatblock.
// `rulesetOrTemplateId` is a ruleset id for kind === 'character', a Bestiary
// template id for kind === 'npc', and ignored for kind === 'vehicle'.
export function addEntityStatblockGroup(campaign, id, kind, rulesetOrTemplateId) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e) return next;
  if (!Array.isArray(e.statblocks)) e.statblocks = [];
  // 'gear' groups (ADR 0012, Item entities) are discriminated by `ruleset`
  // like 'character' — an item can carry several systems' stats at once —
  // so it shares 'character''s dedup/lookup branch rather than 'npc''s.
  const rulesetId = (kind === 'character' || kind === 'gear') ? (rulesetOrTemplateId || next.settings.statRuleset) : null;
  const templateId = kind === 'npc' ? rulesetOrTemplateId : (kind === 'vehicle' ? 'vehicle' : undefined);
  const alreadyPresent = e.statblocks.some((g) => g.kind === kind
    && (kind !== 'character' && kind !== 'gear' || g.ruleset === rulesetId)
    && (kind !== 'npc' || g.templateId === templateId));
  if (alreadyPresent) return next;
  addStatblockGroup(e, kind, (kind === 'character' || kind === 'gear') ? rulesetId : templateId, next.settings);
  return next;
}

export function removeEntityStatblockGroup(campaign, id, groupIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) removeStatblockGroup(e, groupIndex);
  return next;
}

/** Direct follow-up request: "Add an up & down arrow... so it can be
 *  reordered" — see moveStatblockGroup's own doc comment (statblocks.js)
 *  for how this interacts with sortStatblockGroups' own kind-rank display
 *  order. */
export function moveEntityStatblockGroup(campaign, id, groupIndex, direction) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) moveStatblockGroup(e, groupIndex, direction, next.settings);
  return next;
}

// A relationship from before Phase 7 carries no type/strength — normalize
// it to the fallback type and a neutral 0 weight the moment any setter
// touches it (same posture as ensure()'s bulk normalization, but reliable
// even for a single relationship a bulk pass hasn't reached yet).
function normalizeRel(r) {
  if (!RELATIONSHIP_TYPES.includes(r.type)) r.type = 'linked';
  if (typeof r.strength !== 'number' || !Number.isFinite(r.strength)) r.strength = 0;
  return r;
}

/** Set/replace the free-text note on one side of a relationship (the label
 *  shown on the chip — "ally", "rival", or any longer description). */
export function updateRelationshipLabel(campaign, aId, bId, label) {
  const next = clone(campaign);
  const a = getEntity(next, aId);
  const r = a && a.relationships.find((rel) => rel.to === bId);
  if (r) { normalizeRel(r); r.label = label; }
  return next;
}

/** Set the semantic edge type on one side of a relationship — same
 *  per-side scope as updateRelationshipLabel (a directional type like
 *  Member Of legitimately differs per side: A is Member Of B doesn't mean
 *  B is Member Of A) — EXCEPT located_at/contains (direct follow-up
 *  request), which auto-syncs B's edge back to A to the matching inverse
 *  (INVERSE_REL_TYPE, _link's own comment above) whenever retyped to
 *  either one, same as a fresh link already does. Falls back to 'linked'
 *  for an unrecognized id. */
export function updateRelationshipType(campaign, aId, bId, type) {
  const next = clone(campaign);
  const a = getEntity(next, aId);
  const r = a && a.relationships.find((rel) => rel.to === bId);
  if (r) {
    normalizeRel(r);
    r.type = RELATIONSHIP_TYPES.includes(type) ? type : 'linked';
    if (r.type === 'bond') ensureBondTrack(a, getEntity(next, bId));
    if (INVERSE_REL_TYPE[r.type]) {
      const b = getEntity(next, bId);
      const br = b && b.relationships.find((rel) => rel.to === aId);
      if (br) { normalizeRel(br); br.type = INVERSE_REL_TYPE[r.type]; }
    }
  }
  return next;
}

/** Set the 0-10 weight on one side of a relationship — general-purpose
 *  (graph-driven recommendations, or any other free-form "how strong is
 *  this link" note a GM wants). A `bond`-typed relationship's actual
 *  progress lives on a dedicated statblock track field instead (see
 *  ensureBondTrack above) — this field is never bond-specific. */
export function updateRelationshipStrength(campaign, aId, bId, strength) {
  const next = clone(campaign);
  const a = getEntity(next, aId);
  const r = a && a.relationships.find((rel) => rel.to === bId);
  if (r) { normalizeRel(r); r.strength = clampStrength(strength); }
  return next;
}

// The optional detail a faction edge carries (design/Faction-baseline.md
// B4.4, B4.11). Each key validates its own value; an invalid one is
// ignored, and null or '' removes the key so plain edges stay plain.
const clampInt = (lo, hi) => (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : undefined;
};
const oneOf = (ids) => (v) => (ids.includes(v) ? v : undefined);
const text = (v) => String(v).slice(0, 500);
const TIE_IDS = FACTION_TIES.map((t) => t.id);
const RELATIONSHIP_META = {
  stance: clampInt(STANCE_MIN, STANCE_MAX),
  stancePinned: (v) => !!v,
  ties: (v) => {
    if (!Array.isArray(v)) return undefined;
    const seen = new Set();
    const out = [];
    for (const t of v) {
      const kind = t && typeof t === 'object' ? t.kind : t;
      if (!TIE_IDS.includes(kind) || seen.has(kind)) continue;
      seen.add(kind);
      out.push({ kind, condition: t && typeof t === 'object' && t.condition ? text(t.condition) : '' });
    }
    return out;
  },
  intensity: clampInt(INTENSITY_MIN, INTENSITY_MAX),
  trust: clampInt(TRUST_MIN, TRUST_MAX),
  trustPinned: (v) => !!v,
  visibility: oneOf(VISIBILITY_STATES.map((s) => s.id)),
  hold: oneOf(TERRITORY_HOLDS.map((h) => h.id)),
  since: text,
  lastUsed: text,
  sourceEventId: text,
  confidence: (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : undefined; },
  storyImportance: clampInt(0, STORY_IMPORTANCE_MAX),
};
export const RELATIONSHIP_META_KEYS = Object.keys(RELATIONSHIP_META);

/** Sets optional detail on one side of a relationship (A's edge to B):
 *  stance, ties, intensity, trust, visibility, a territory hold, and the
 *  provenance keys. `patch` is { key: value }; unknown keys and invalid
 *  values are ignored, null or '' removes a key. */
export function updateRelationshipMeta(campaign, aId, bId, patch) {
  const next = clone(campaign);
  const a = getEntity(next, aId);
  const r = a && a.relationships.find((rel) => rel.to === bId);
  if (!r || !patch || typeof patch !== 'object') return next;
  normalizeRel(r);
  for (const [k, v] of Object.entries(patch)) {
    const check = RELATIONSHIP_META[k];
    if (!check) continue;
    if (v === null || v === '' || v === undefined) { delete r[k]; continue; }
    const val = check(v);
    if (val !== undefined) r[k] = val;
  }
  return next;
}

/** General-purpose "which faction is this entity a member of" setter — used
 *  both for a GM directly assigning membership and for a location changing
 *  hands (factionTurnEngine.js's seizePlanet). Always replaces any existing
 *  `member_of` edge outright rather than adding a second one, so an entity
 *  never ends up with two factions at once; passing `factionId: null` just
 *  clears membership (getEntityFaction below then reads that as Unaligned —
 *  no separate "remove and stop" branch needed here). */
export function setEntityFactionMembership(campaign, entityId, factionId) {
  const next = clone(campaign);
  const entity = getEntity(next, entityId);
  if (!entity) return next;
  entity.relationships = (entity.relationships || []).filter((r) => r.type !== 'member_of');
  if (factionId) _link(next, entityId, factionId, 'Member Of', 'member_of');
  return next;
}

/** Looks up the relationship FROM `aId` TO `bId` (a's own edge, not the
 *  mirrored one on b's side — same "each side is independent" convention
 *  every other relationship mutator here already follows). Returns null
 *  if either entity or the edge itself doesn't exist. The one shared
 *  lookup helper this module was missing (docs/adr/0031's Faction Events
 *  follow-up) — every mutator above did this same `.find((r) => r.to ===
 *  bId)` inline; new read-only consumers (e.g. factionTurnEngine.js's
 *  relationship-weighted ally/opponent stance) use this instead of a
 *  fourth copy. */
export function getRelationshipBetween(campaign, aId, bId) {
  const a = getEntity(campaign, aId);
  if (!a) return null;
  return (a.relationships || []).find((rel) => rel.to === bId) || null;
}

/** The Location `locationId` has a `located_at` edge to — i.e. its
 *  immediate containing region/district, per the HOSTILE gazetteer's own
 *  Zone>Star>World>Base `contains`/`located_at` pair (docs/adr/0026,
 *  0031's Faction Events follow-up generalizes it to a plain "district"
 *  concept for any Location, not just HOSTILE's). Returns the first match
 *  only — a Location is expected to have at most one immediate parent in
 *  practice, same assumption `linkContains` already makes. Null if none. */
export function getContainingLocation(campaign, locationId) {
  const loc = getEntity(campaign, locationId);
  if (!loc) return null;
  const rel = (loc.relationships || []).find((r) => r.type === 'located_at');
  return rel ? getEntity(campaign, rel.to) : null;
}

/** Every Location `locationId` has a `contains` edge to (its immediate
 *  children — the reverse of getContainingLocation above). */
export function getContainedLocations(campaign, locationId) {
  const loc = getEntity(campaign, locationId);
  if (!loc) return [];
  return (loc.relationships || [])
    .filter((r) => r.type === 'contains')
    .map((r) => getEntity(campaign, r.to))
    .filter(Boolean);
}

/** Everything located at `locationId` OR reachable through a chain of its
 *  sub-locations (getContainedLocations, walked breadth-first, deduped,
 *  depth-capped the same way getSystemForLocation/isSameDistrict cap their
 *  own walks) — "iterative proximity" (direct follow-up request): clicking
 *  a Location surfaces every NPC whose own `located_at` edge points at it
 *  or any descendant of it, plus every descendant Location itself, so a GM
 *  can pull in "who/what is actually down there" without manually walking
 *  the containment tree themselves. Returns `{ locations, npcs }` —
 *  `locations` excludes `locationId` itself (it's already on-screen, being
 *  clicked). Pure/read-only, same posture as every other location-
 *  hierarchy read in this file. */
export function proximityToLocation(campaign, locationId, { maxDepth = 8 } = {}) {
  const seen = new Set([locationId]);
  const queue = [{ id: locationId, depth: 0 }];
  const locations = [];
  while (queue.length) {
    const { id, depth } = queue.shift();
    if (depth >= maxDepth) continue;
    // getContainedLocations returns everything with a `contains` edge,
    // which also picks up an NPC's own auto-mirrored reverse edge from
    // ITS `located_at` link (INVERSE_REL_TYPE, _link above) — filtered
    // out here since this walk is Location-only; the NPC side is
    // resolved separately below, off `seen` (every real Location found).
    for (const child of getContainedLocations(campaign, id)) {
      if (seen.has(child.id) || child.type !== 'location') continue;
      seen.add(child.id);
      locations.push(child);
      queue.push({ id: child.id, depth: depth + 1 });
    }
  }
  const npcs = (campaign.entities.items || []).filter((e) => e.type === 'npc'
    && (e.relationships || []).some((r) => r.type === 'located_at' && seen.has(r.to)));
  return { locations, npcs };
}

/** A #system Location's own `located_at` edge (getContainingLocation),
 *  read as "this System's Star" — only if that parent is actually tagged
 *  #star (a System could be located_at something else entirely, e.g. a
 *  Sector). Null if unresolvable. */
export function findRelatedStar(campaign, systemId) {
  const star = getContainingLocation(campaign, systemId);
  return star && (star.tags || []).includes('star') ? star : null;
}

/** "What System does this Location belong to?" (WHERE redesign, direct
 *  follow-up request — System is now a pure relationship-graph read, not
 *  a separately picked/stored field: "just use the Relationships for
 *  setting the choice"). A Location IS its own System if tagged #system;
 *  otherwise its own `located_at` parent (one hop, getContainingLocation)
 *  counts only if THAT is tagged #system. No further, unbounded walking —
 *  matches the same one-hop-from-a-direct-edge posture every other
 *  location-hierarchy read in this file already uses (isSameDistrict,
 *  findRelatedStar). Works "for any location," not just the current WHERE
 *  one — callers pass whichever entity they're viewing. Null if neither
 *  applies. */
export function getSystemForLocation(campaign, locationId) {
  const loc = getEntity(campaign, locationId);
  if (!loc) return null;
  if ((loc.tags || []).includes('system')) return loc;
  const parent = getContainingLocation(campaign, locationId);
  return parent && (parent.tags || []).includes('system') ? parent : null;
}

/** The groups a Location's linked Locations are shown in (direct request,
 *  2026-11-26), widest first, then every other Location linked to it. The
 *  names and tags come from the campaign's genre (data/locationGroups.js):
 *  Zone, System (a #star counts), Planet in sci-fi; World, Kingdom or
 *  continent, Region in fantasy. */
const LOCATION_LEVEL_IDS = ['zone', 'system', 'planet'];

/** Which level ('zone', 'system', 'planet') a Location belongs in under
 *  `scheme`, or 'linked'. */
export function locationLinkGroup(entity, scheme = LOCATION_GROUP_SCHEMES.scifi) {
  const tags = ((entity && entity.tags) || []).map((t) => String(t).trim().toLowerCase());
  for (const level of scheme.levels) {
    if (tags.some((t) => level.tags.includes(t))) return level.id;
    if (level.placeKinds && entity && level.placeKinds.includes(entity.placeKind)) return level.id;
  }
  return 'linked';
}

/** A Location's relationships to other Locations, grouped by
 *  level (empty groups left out). Each group is
 *  `{ id, label, items: [{ rel, other }] }`; the last group reads "Linked to
 *  the planet" (fantasy: "the region") when there is one (this Location, or
 *  one it links to), else "Other locations". `scheme` defaults to the
 *  campaign's genre (data/locationGroups.js). `rest` is every relationship to something that isn't
 *  a Location, in its original order. Where no Zone, System or Planet is
 *  involved at all, `groups` is empty and `rest` holds every relationship. */
export function groupLocationLinks(campaign, locationId, { scheme } = {}) {
  const sch = scheme || locationGroupScheme(campaign && campaign.settings);
  const loc = getEntity(campaign, locationId);
  const buckets = new Map([...LOCATION_LEVEL_IDS, 'linked'].map((id) => [id, []]));
  const rest = [];
  for (const rel of (loc && loc.relationships) || []) {
    const other = getEntity(campaign, rel.to);
    if (!other) continue;
    if (other.type === 'location') buckets.get(locationLinkGroup(other, sch)).push({ rel, other });
    else rest.push({ rel, other });
  }
  // Only where one of the three levels is involved (this Location or one it
  // links to): a keep's halls and cellars keep the plain list.
  const ownGroup = loc ? locationLinkGroup(loc, sch) : 'linked';
  if (ownGroup === 'linked' && !LOCATION_LEVEL_IDS.some((id) => buckets.get(id).length)) {
    return { groups: [], rest: ((loc && loc.relationships) || []).map((rel) => ({ rel, other: getEntity(campaign, rel.to) })).filter((x) => x.other) };
  }
  const hasPlace = buckets.get('planet').length > 0 || ownGroup === 'planet';
  const groups = [
    ...sch.levels.filter((l) => buckets.get(l.id).length).map((l) => ({ id: l.id, label: l.label, items: buckets.get(l.id) })),
    ...(buckets.get('linked').length ? [{ id: 'linked', label: hasPlace ? sch.linkedLabel : 'Other locations', items: buckets.get('linked') }] : []),
  ];
  return { groups, rest };
}

/** A list of Locations sorted into groups (direct request, 2026-12-07):
 *  Zone, System, Planet (named per genre, data/locationGroups.js), then the
 *  ones linked to a Planet (either direction, or inside one), then the rest.
 *  Each group is `{ id, label, items }`, empty groups left out, items kept
 *  in their given order. Used by the Entities panel and the wiki index. */
export function groupLocationList(campaign, locations, { scheme } = {}) {
  const sch = scheme || locationGroupScheme(campaign && campaign.settings);
  const all = listEntities(campaign).filter((e) => e.type === 'location');
  const planetIds = new Set(all.filter((e) => locationLinkGroup(e, sch) === 'planet').map((e) => e.id));
  const linkedToPlanet = (loc) => {
    if ((loc.relationships || []).some((r) => planetIds.has(r.to))) return true;
    if (all.some((p) => planetIds.has(p.id) && (p.relationships || []).some((r) => r.to === loc.id))) return true;
    const seen = new Set([loc.id]);
    let p = getContainingLocation(campaign, loc.id);
    while (p && !seen.has(p.id)) { if (planetIds.has(p.id)) return true; seen.add(p.id); p = getContainingLocation(campaign, p.id); }
    return false;
  };
  const buckets = new Map([...LOCATION_LEVEL_IDS, 'linked', 'other'].map((id) => [id, []]));
  for (const loc of locations || []) {
    const level = locationLinkGroup(loc, sch);
    if (level !== 'linked') buckets.get(level).push(loc);
    else buckets.get(linkedToPlanet(loc) ? 'linked' : 'other').push(loc);
  }
  return [
    ...sch.levels.map((l) => ({ id: l.id, label: l.label, items: buckets.get(l.id) })),
    { id: 'linked', label: sch.linkedLabel, items: buckets.get('linked') },
    { id: 'other', label: 'Other locations', items: buckets.get('other') },
  ].filter((g) => g.items.length);
}

/** "What Star does this Location's system orbit?" — same idea as
 *  getSystemForLocation, chained one hop further: a Location IS its own
 *  Star if tagged #star; otherwise resolve its System (above) and read
 *  THAT System's own located_at parent via findRelatedStar. Null if
 *  either hop doesn't resolve. */
export function getStarForLocation(campaign, locationId) {
  const loc = getEntity(campaign, locationId);
  if (!loc) return null;
  if ((loc.tags || []).includes('star')) return loc;
  const system = getSystemForLocation(campaign, locationId);
  return system ? findRelatedStar(campaign, system.id) : null;
}

/** Hex/Zone (HOSTILE gazetteer fields, entities.js's ensureWorldProfileFields)
 *  only mean anything for a #system or #star Location — and direct
 *  follow-up request: "you can define the Hex and Zone in either type...
 *  but only one can be correct and the #star wins out." A #star Location's
 *  own hex/zone is always authoritative. A #system Location's own
 *  hex/zone is used ONLY when its related Star (findRelatedStar) has
 *  neither set — otherwise the Star's values override, reported via
 *  `overriddenBy` so the UI can show a read-only "(from X)" state instead
 *  of a silently-ignored editable field. Any other Location type gets
 *  blanks (Hex/Zone isn't shown as editable there at all — see
 *  worldProfileSection, drawers/index.js). */
export function getHexZoneForLocation(campaign, locationId) {
  const loc = getEntity(campaign, locationId);
  if (!loc) return { hex: '', zone: '', overriddenBy: null };
  if ((loc.tags || []).includes('star')) return { hex: loc.hex || '', zone: loc.zone || '', overriddenBy: null };
  if ((loc.tags || []).includes('system')) {
    const star = findRelatedStar(campaign, locationId);
    if (star && (star.hex || star.zone)) return { hex: star.hex || '', zone: star.zone || '', overriddenBy: star };
    return { hex: loc.hex || '', zone: loc.zone || '', overriddenBy: null };
  }
  return { hex: '', zone: '', overriddenBy: null };
}

/** Every entity conceptually belongs to a faction, even a bystander one —
 *  "even if it is bystander" per the Living Faction Engine ask. Rather than
 *  forcing a real `member_of` edge onto every existing NPC/location/asset
 *  (a migration that would touch the whole cast for no mechanical gain),
 *  this resolves the entity's real membership if one exists and otherwise
 *  returns a synthetic, non-persisted "Unaligned" faction descriptor —
 *  same "derived on every read, nothing stored" posture as
 *  isRelationshipFlagged below. `synthetic: true` lets callers (UI, the
 *  faction dossier, mission generation) tell it apart from a real faction
 *  entity without a null check at every call site. A `member_of` edge
 *  whose target is no longer type `faction` (already flaggable via
 *  isRelationshipFlagged) degrades to Unaligned here too, rather than
 *  returning a non-faction entity. */
export function getEntityFaction(campaign, entityId) {
  const entity = getEntity(campaign, entityId);
  if (!entity) return null;
  const rel = (entity.relationships || []).find((r) => r.type === 'member_of');
  if (rel) {
    const faction = getEntity(campaign, rel.to);
    if (faction && faction.type === 'faction') return faction;
  }
  return { id: null, name: 'Unaligned', type: 'faction', synthetic: true };
}

/** Same location, or one immediate hop apart in the contains/located_at
 *  hierarchy (same parent, or one directly contains the other) — a
 *  single-level "same district" check, not deep ancestor recursion (see
 *  docs/adr/0031's Faction Events follow-up for why one level is enough
 *  for a local-scale "district" concept). */
export function isSameDistrict(campaign, aId, bId) {
  if (!aId || !bId) return false;
  if (aId === bId) return true;
  const parentA = getContainingLocation(campaign, aId);
  const parentB = getContainingLocation(campaign, bId);
  if (parentA && parentB && parentA.id === parentB.id) return true;
  if (parentA && parentA.id === bId) return true;
  if (parentB && parentB.id === aId) return true;
  return false;
}

/** Pack 9's "flag, don't delete": a relationship whose type implies a target
 *  entity type (Member Of -> Faction, Owns -> Asset, Controls -> Faction/
 *  Location/Asset, Located At -> Location) is flagged when the *current*
 *  target entity no longer matches — almost always because the target's own
 *  type was edited after the link was made. Rival Of/Allied With/Bond use
 *  RELATIONSHIP_TYPE_MUTUAL instead, checking BOTH sides (`sourceType` — the
 *  type of the entity this relationship belongs to, since a bare `rel` only
 *  knows its target). Never auto-corrects or removes anything; a dangling
 *  link (target entity deleted) is a separate, pre-existing case and isn't
 *  flagged here. */
export function isRelationshipFlagged(campaign, rel, sourceType) {
  const target = getEntity(campaign, rel.to);
  if (!target) return false;
  const validTargets = RELATIONSHIP_TYPE_TARGETS[rel.type];
  if (validTargets) return !validTargets.includes(target.type);
  const mutual = RELATIONSHIP_TYPE_MUTUAL[rel.type];
  if (mutual) return !mutual.includes(target.type) || (sourceType != null && !mutual.includes(sourceType));
  return false;
}

/** Every flagged relationship across the whole campaign, for the Co-Pilot's
 *  "what did I overlook?"-style review card — one entry per relationship
 *  chip that's flagged (not deduplicated across the mirrored pair, since a
 *  GM reviews and fixes each chip independently, same as the label/type
 *  setters above already treat each side as independent). */
export function listFlaggedRelationships(campaign) {
  const out = [];
  for (const e of listEntities(campaign)) {
    for (const r of e.relationships || []) {
      if (isRelationshipFlagged(campaign, r, e.type)) {
        const target = getEntity(campaign, r.to);
        out.push({
          entityId: e.id, entityName: e.name, to: r.to, toName: target ? target.name : 'Unknown',
          type: r.type, label: r.label, expected: RELATIONSHIP_TYPE_TARGETS[r.type] || RELATIONSHIP_TYPE_MUTUAL[r.type],
        });
      }
    }
  }
  return out;
}

export function setEntityStatblockField(campaign, id, groupIndex, fieldIndex, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) setStatblockField(e, groupIndex, fieldIndex, patch);
  return next;
}

export function addEntityStatblockField(campaign, id, groupIndex, opts) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) addStatblockField(e, groupIndex, opts);
  return next;
}

export function removeEntityStatblockField(campaign, id, groupIndex, fieldIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) removeStatblockField(e, groupIndex, fieldIndex);
  return next;
}

// 5PFH character sheet weapon table + Gear (direct follow-up request) —
// campaign-level wrappers, same clone-then-delegate shape every other
// statblock mutator here already uses.
export function addEntityStatblockWeapon(campaign, id, groupIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) addStatblockWeapon(e, groupIndex);
  return next;
}

// --- weapon rows filled from Item entities ----------------------------------

const WEAPON_TAGS = ['melee', 'ranged'];
const weaponTagOf = (e) => {
  const tags = (e.tags || []).map((t) => String(t).trim().replace(/^#/, '').toLowerCase());
  return WEAPON_TAGS.find((w) => tags.includes(w)) || null;
};

// A statblock field's value by key, case-insensitive, first of `keys` found.
function gearValue(groups, keys) {
  for (const key of keys) {
    for (const g of groups) {
      const f = (g.fields || []).find((x) => String(x.key || '').trim().toLowerCase() === key);
      if (f && f.value !== undefined && f.value !== null && String(f.value).trim() !== '') return String(f.value);
    }
  }
  return '';
}

/** The Item entities a weapon row can be filled from: every Item tagged
 *  #melee or #ranged, sorted by name, each with the weapon stats read from
 *  its statblocks (a 5PFH gear statblock first: Range, Shots, Damage,
 *  Traits; Shots falls back to Magazine/Rounds/Ammo for other rulesets'
 *  gear). `tag` is 'melee' or 'ranged'. */
export function weaponItems(campaign) {
  return listEntities(campaign, ['item'])
    .map((e) => ({ e, tag: weaponTagOf(e) }))
    .filter((x) => x.tag)
    .map(({ e, tag }) => {
      const groups = (e.statblocks || []).slice().sort((a, b) => (b.ruleset === '5pfh') - (a.ruleset === '5pfh'));
      return {
        id: e.id,
        name: e.name || 'Unnamed',
        tag,
        range: gearValue(groups, ['range']),
        shots: gearValue(groups, ['shots', 'magazine', 'rounds', 'ammo']),
        damage: gearValue(groups, ['damage']),
        traits: gearValue(groups, ['traits']),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Fills one weapon row of an entity's statblock from a #melee/#ranged
 *  Item (weaponItems): its name and stats, and `itemId` pointing back at
 *  it. No-op for an unknown entity, row or item, or an item without one of
 *  those tags. */
export function fillEntityWeaponFromItem(campaign, id, groupIndex, weaponIndex, itemId) {
  const item = weaponItems(campaign).find((w) => w.id === itemId);
  if (!item) return campaign;
  const next = clone(campaign);
  const e = getEntity(next, id);
  const g = e && e.statblocks && e.statblocks[groupIndex];
  if (!g || !Array.isArray(g.weapons) || !g.weapons[weaponIndex]) return campaign;
  updateStatblockWeapon(e, groupIndex, weaponIndex, {
    name: item.name, range: item.range, shots: item.shots, damage: item.damage, traits: item.traits, itemId: item.id,
  });
  return next;
}

export function updateEntityStatblockWeapon(campaign, id, groupIndex, weaponIndex, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) updateStatblockWeapon(e, groupIndex, weaponIndex, patch);
  return next;
}

export function removeEntityStatblockWeapon(campaign, id, groupIndex, weaponIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) removeStatblockWeapon(e, groupIndex, weaponIndex);
  return next;
}

export function setEntityStatblockGear(campaign, id, groupIndex, text) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) setStatblockGear(e, groupIndex, text);
  return next;
}

// Five Leagues character sheet Items table (direct follow-up request) —
// campaign-level wrappers mirroring the weapon table's own three above.
export function addEntityStatblockItem(campaign, id, groupIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) addStatblockItem(e, groupIndex);
  return next;
}

export function updateEntityStatblockItem(campaign, id, groupIndex, itemIndex, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) updateStatblockItem(e, groupIndex, itemIndex, patch);
  return next;
}

export function removeEntityStatblockItem(campaign, id, groupIndex, itemIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) removeStatblockItem(e, groupIndex, itemIndex);
  return next;
}

// D&D 5e character sheet Attacks table (direct request) — campaign-level
// wrappers, same clone-then-delegate shape as the 5PFH weapon table's own
// wrappers just above.
export function addEntityStatblockAttack(campaign, id, groupIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) addStatblockAttack(e, groupIndex);
  return next;
}

export function updateEntityStatblockAttack(campaign, id, groupIndex, attackIndex, patch) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) updateStatblockAttack(e, groupIndex, attackIndex, patch);
  return next;
}

export function removeEntityStatblockAttack(campaign, id, groupIndex, attackIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) removeStatblockAttack(e, groupIndex, attackIndex);
  return next;
}

/** D&D 5e PDF character-sheet import (direct request, phase 4 of this
 *  work) — writes a domain/dnd5eImport.js `mapDnd5ePdfFieldsToCharacterSheet`
 *  result onto a real entity: name/overview, then every section's fields
 *  by matching `key` against the group's own field list (generic — the
 *  mapper's section keys are already this app's own dnd5e template field
 *  names, so no per-field special-casing is needed here beyond Hit
 *  Points' own {value, max} shape, a track field rather than a plain
 *  scalar), then the Attacks table wholesale from the PDF's weapon rows.
 *  No-op if the entity, or a dnd5e character group at that index, doesn't
 *  exist — the caller (the review-step UI) only ever calls this after
 *  confirming both are real, but this stays defensive rather than assumed. */
export function applyDnd5ePdfImport(campaign, id, groupIndex, mapped) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (!e || !mapped) return next;
  if (mapped.name) e.name = mapped.name;
  if (mapped.overview) e.overview = mapped.overview;
  const group = e.statblocks && e.statblocks[groupIndex];
  if (group && group.ruleset === 'dnd5e') {
    for (const sectionFields of Object.values(mapped.sections || {})) {
      for (const [key, value] of Object.entries(sectionFields)) {
        const field = group.fields.find((f) => f.key === key);
        if (!field) continue;
        if (field.track && value && typeof value === 'object') {
          field.value = value.value;
          field.max = value.max;
        } else {
          field.value = value;
        }
      }
    }
    if (Array.isArray(mapped.attacks) && mapped.attacks.length) {
      group.attacks = mapped.attacks.map((a) => ({ name: a.name || '', hit: a.hit || '', damage: a.damage || '', notes: a.notes || '' }));
    }
  }
  return next;
}

export function toggleEntityStatblockFieldTrack(campaign, id, groupIndex, fieldIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) toggleStatblockFieldTrack(e, groupIndex, fieldIndex);
  return next;
}

export function setEntityStatblockTrackValue(campaign, id, groupIndex, fieldIndex, n) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) setStatblockTrackValue(e, groupIndex, fieldIndex, n);
  return next;
}

export function setEntityStatblockAttributeValue(campaign, id, groupIndex, fieldIndex, rawValue) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) setStatblockAttributeValue(e, groupIndex, fieldIndex, rawValue);
  return next;
}

export function toggleEntityStatblockFieldAttribute(campaign, id, groupIndex, fieldIndex) {
  const next = clone(campaign);
  const e = getEntity(next, id);
  if (e) toggleStatblockFieldAttribute(e, groupIndex, fieldIndex);
  return next;
}


// --- Entities panel: Group by (direct request, 2026-12-14) -------------------
/** The kinds of record the Entities panel can group by. */
export const ENTITY_GROUP_KINDS = [
  { id: 'faction', label: 'Faction' },
  { id: 'location', label: 'Location' },
  { id: 'conflict', label: 'Encounter' },
];

/** The Entities list grouped under each record of type `kind` (a faction,
 *  location or encounter): every entity linked to it, from either end, as
 *  sub-items grouped by entity type in ENTITY_TYPES order. `items` is the
 *  list as filtered (search, type, tags); only those show. A head shows
 *  when it, or something linked to it, is in `items`. The rest go in
 *  `other`. Returns {groups: [{head, sections: [{type, items}]}], other}. */
export function groupEntitiesByLinks(campaign, items, kind) {
  const all = listEntities(campaign);
  const shown = new Set((items || []).map((e) => e.id));
  const byId = new Map(all.map((e) => [e.id, e]));
  const links = new Map();
  const link = (a, b) => { if (!links.has(a)) links.set(a, new Set()); links.get(a).add(b); };
  for (const e of all) for (const r of e.relationships || []) if (byId.has(r.to) && r.to !== e.id) { link(e.id, r.to); link(r.to, e.id); }
  const placed = new Set();
  const groups = [];
  for (const head of all.filter((e) => e.type === kind)) {
    const linked = [...(links.get(head.id) || [])].map((id) => byId.get(id)).filter((e) => e && shown.has(e.id));
    if (!shown.has(head.id) && !linked.length) continue;
    const sections = ENTITY_TYPES.map((type) => ({ type, items: linked.filter((e) => e.type === type) })).filter((s) => s.items.length);
    if (shown.has(head.id)) placed.add(head.id);
    linked.forEach((e) => placed.add(e.id));
    groups.push({ head, sections });
  }
  return { groups, other: (items || []).filter((e) => !placed.has(e.id)) };
}

// --- Faction memberships (direct request, 2026-12-14) -------------------------
// Being in a faction is a Member Of relationship from the member to the
// faction, so it shows (and is changed) in Relationships everywhere too.

/** The factions `entityId` is a member of: [{faction, rel}], in list order. */
export function factionMemberships(campaign, entityId) {
  const e = getEntity(campaign, entityId);
  if (!e) return [];
  return (e.relationships || [])
    .filter((r) => r.type === 'member_of')
    .map((r) => ({ faction: getEntity(campaign, r.to), rel: r }))
    .filter((x) => x.faction && x.faction.type === 'faction');
}

/** Makes `entityId` a member of faction `factionId`: links them if they
 *  aren't yet, and marks its side Member Of. Unchanged (same object) when it
 *  already is one, or either is missing or the target isn't a faction. */
export function joinFaction(campaign, entityId, factionId) {
  const e = getEntity(campaign, entityId);
  const f = getEntity(campaign, factionId);
  if (!e || !f || f.type !== 'faction' || e.id === f.id) return campaign;
  const rel = (e.relationships || []).find((r) => r.to === factionId);
  if (rel && rel.type === 'member_of') return campaign;
  const next = clone(campaign);
  if (!rel) { _link(next, entityId, factionId, RELATIONSHIP_TYPE_LABEL.member_of, 'member_of'); return next; }
  const r = getEntity(next, entityId).relationships.find((x) => x.to === factionId);
  r.type = 'member_of';
  if (!r.label || r.label === 'linked' || r.label === RELATIONSHIP_TYPE_LABEL.linked) r.label = RELATIONSHIP_TYPE_LABEL.member_of;
  return next;
}

/** Ends `entityId`'s membership of `factionId`: the relationship between
 *  them goes, from both ends. */
export function leaveFaction(campaign, entityId, factionId) {
  const e = getEntity(campaign, entityId);
  if (!e || !(e.relationships || []).some((r) => r.to === factionId)) return campaign;
  return removeRelationship(campaign, entityId, factionId);
}
