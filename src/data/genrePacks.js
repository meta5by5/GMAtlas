// genrePacks.js — the registry of selectable oracle table sets (Phase 9,
// "genre-aware, not genre-locked" taken all the way to a real feature: a
// GM can swap the entire SCENE_TABLES set a campaign rolls against,
// instead of Hostile-flavored content being the only option). Each pack
// is just a SCENE_TABLES-shaped object — domain/oracles.js's
// tablesWithOverrides() picks the active one, then layers the campaign's
// own oracles.overrides on top exactly as before. No engine work, no new
// mechanism: this is data selection, the same posture as
// data/rulesets.js/data/statblockTemplates.js.

import { SCENE_TABLES } from './tables.js';
import { CYBERPUNK_TABLES } from './tables-cyberpunk.js';
import { DND5E_TABLES } from './tables-dnd5e.js';
import { FANTASY_FULL_TABLES } from './tables-fantasy-full.js';
import { SHADOWDARK_TABLES } from './tables-shadowdark.js';
import { QUEST_ORACLES } from './questOracles.js';
import { DUNGEON_CONTENT_ORACLES, DUNGEON_CONTENT_GROUP } from './dungeonContentOracles.js';

// Each pack's tables plus its own "Quests" category (data/questOracles.js)
// and the shared Dungeon Content tables (data/dungeonContentOracles.js).
const withQuests = (tables, id) => ({ ...tables, Quests: QUEST_ORACLES[id], [DUNGEON_CONTENT_GROUP]: DUNGEON_CONTENT_ORACLES });

// Phase A audit (A4): "the Hostile (sci-fi, default) Genre Pack becomes
// the Hostile Game System (not renamed as a pack — restructured as a
// child entity). A new Sci-Fi (generic) Genre Pack is created, containing
// Hostile, Starforged, and Traveller 2e as sibling Game Systems" — per the
// audit's own instruction to confirm full membership rather than assuming
// just those three, this pack's gameSystemIds lists every sci-fi-genre
// system currently in data/rulesConstitution.js's RULES_PROVIDERS
// (starforged/fivepfh/traveller/hostile/swn/planetfall/gmatlascore) — the
// dnd5e system stays under its own dedicated 'dnd5e' pack below, not
// folded in here, since it's a different genre entirely. Cyberpunk and the
// generic Fantasy pack have no dedicated Game System of their own yet
// (their gameSystemIds stay empty) — this restructuring only touches what
// A4 actually asked for, not an invented System for every existing pack.
export const GENRE_PACKS = [
  {
    id: 'sci-fi-generic', label: 'Sci-Fi (generic)', tables: withQuests(SCENE_TABLES, 'sci-fi-generic'),
    // sagaatlas included alongside gmatlascore — both are "the platform
    // itself" providers (see rulesConstitution.js's own comment on why
    // they're two records, not one) and A4 says GMAtlas Core specifically
    // "is linked into Sci-Fi (generic) alongside the others".
    gameSystemIds: ['hostile', 'starforged', 'fivepfh', 'traveller', 'swn', 'planetfall', 'fivepfh-compendium', 'gmatlascore', 'sagaatlas'],
  },
  { id: 'cyberpunk', label: 'Cyberpunk / Shadowrun', tables: withQuests(CYBERPUNK_TABLES, 'cyberpunk'), gameSystemIds: [] },
  // Relabeled from "Fantasy (D&D-style)" (direct request: a Five Leagues
  // from the Borderlands Game System "in the 'Fantasy (generic)' genre") —
  // Five Leagues' own umbrella pack the same way 'sci-fi-generic' is
  // Hostile's (Phase A audit) — a real Game System living inside a shared
  // generic pack, not a new pack/oracle-table fork of its own.
  //
  // LATER direct follow-up request: "make a fantasy equivalent duplicate
  // of all oracles that is tied to the fantasy genres." First landed as a
  // brand-new SEPARATE pack (data/tables-fantasy-full.js) per an explicit
  // "new separate file/pack" choice at the time — but that left THIS pack,
  // the one an actual Five Leagues campaign's Rules Profile is tied to,
  // still on its old, much smaller 11-category table set, which is exactly
  // what a direct follow-up report caught: "the fantasy oracles are not
  // connected to the fantasy genre as seen in the test campaign profile
  // connected to the Five Leagues profile that is tied to the Fantasy
  // genre." Fixed by pointing THIS pack's own `tables` at the full set —
  // tables-fantasy-full.js is now the one and only fantasy oracle content,
  // reachable the same way it always was (genrePack: 'fantasy'), so a
  // Five Leagues campaign gets the full set with no re-selection needed.
  // The original, smaller tables-fantasy.js is retired (its best original
  // entries — Core Oracles, Characters, several Missions/Location Themes/
  // Scenario Framing/Environmental Hazards tables — were merged into
  // tables-fantasy-full.js first, since they were genuinely better-
  // written fantasy prose than that same category's first pass there);
  // the standalone 'fantasy-full' pack id is retired too, folded into this
  // one rather than kept as a second, now-redundant, easy-to-pick-wrong
  // option.
  { id: 'fantasy', label: 'Fantasy (generic)', tables: withQuests(FANTASY_FULL_TABLES, 'fantasy'), gameSystemIds: ['fiveleagues'], factionPowersGroup: 'Noble Houses & Guilds', factionActionGroup: 'Faction Turns' },
  // Direct request: "associating all of this to the 'Fantasy (D&D-style)'
  // genre pack... everything including the oracles must be independent or
  // a copy allocated to this version so it can be customized to D&D game
  // system" — forked from the (since-retired) tables-fantasy.js as its
  // starting content (tables-dnd5e.js), its own file/export/id from this
  // point on so customizing it (directly, or per-campaign via
  // oracles.overrides) never touches the 'fantasy' pack above or anything
  // else using it.
  { id: 'dnd5e', label: 'D&D 5e', tables: withQuests(DND5E_TABLES, 'dnd5e'), gameSystemIds: ['dnd5e'], factionPowersGroup: 'Noble Houses & Guilds', factionActionGroup: 'Faction Turns' },
  // Shadowdark RPG (direct request, 2026-11-08): the full fantasy oracle set
  // plus its own original Carousing tables (data/tables-shadowdark.js), as a
  // pack of its own so the carousing tables show only in Shadowdark campaigns.
  { id: 'shadowdark', label: 'Shadowdark', tables: withQuests({ ...FANTASY_FULL_TABLES, ...SHADOWDARK_TABLES }, 'fantasy'), gameSystemIds: ['shadowdark'], factionPowersGroup: 'Noble Houses & Guilds', factionActionGroup: 'Faction Turns' },
];

// The old 'hostile' pack id, aliased forever (not just for one migration
// pass) rather than requiring every already-stored campaign/profile value
// to be rewritten — a real migrate.js backfill DOES rewrite it forward for
// data cleanliness (see migrateDocument's own genrePack backfill), but
// this alias means a value that somehow slips past that backfill (an old
// export re-imported later, a hand-edited file) still resolves correctly
// forever, not just falls through to "unknown, use the default."
const LEGACY_GENRE_PACK_IDS = { hostile: 'sci-fi-generic' };

/** Falls back to the default ('sci-fi-generic') pack for an unset or
 *  unknown id — an old campaign predating genre packs, or a genrePack
 *  value that no longer matches a registered pack, never ends up with no
 *  tables at all. */
export function findGenrePack(id) {
  const resolvedId = LEGACY_GENRE_PACK_IDS[id] || id;
  return GENRE_PACKS.find((p) => p.id === resolvedId) || GENRE_PACKS[0];
}

// The top-level table groups holding a pack's Faction Activity/Asset and its
// Faction Action tables — each genre names them its own way.
export function factionPowersGroup(id) {
  return findGenrePack(id).factionPowersGroup || 'Corporate Powers';
}
export function factionActionGroup(id) {
  return findGenrePack(id).factionActionGroup || 'Stars Without Number';
}

// Whether a pack is one of the fantasy genre's — these share the fantasy
// oracle grouping and lens vocabulary rather than the sci-fi-worded defaults.
export function isFantasyGenre(id) {
  const resolved = findGenrePack(id).id;
  return resolved === 'fantasy' || resolved === 'dnd5e' || resolved === 'shadowdark';
}

// "Bestiary" is a fantasy-genre term (a monster manual); it reads oddly for
// Hostile's or Cyberpunk's own creatures/synthetics, which this repo (and
// most sci-fi/cyberpunk fiction) calls a "LifeForm" instead. The underlying
// mechanism (data/statblockTemplates.js's NPC field manifests) is unchanged
// either way — this only ever swaps the label a GM reads in the UI, driven
// by the same settings.genrePack Phase 9 already introduced.
const BESTIARY_TERM = { 'sci-fi-generic': 'LifeForm', hostile: 'LifeForm', cyberpunk: 'LifeForm', fantasy: 'Bestiary', dnd5e: 'Bestiary', shadowdark: 'Bestiary' };
export function bestiaryTerm(genrePackId) {
  return BESTIARY_TERM[genrePackId] || 'Bestiary';
}

// Direct follow-up request: "all scifi terms should be genre specific...
// reference to 'Star' is only for scifi genre. Make all references
// tailored to genre." WHERE's own System/Star location hierarchy
// (workspace/index.js's whereLocationHierarchyBlock — a Location's own
// #system tag, with a related #star-tagged Location as its Star) is
// sci-fi astronomy vocabulary; a fantasy or D&D 5e GM reads the same
// parent/child relationship as a Realm and its Ruler instead. Same "swap
// the LABEL only, the #system/#star tags and underlying mechanism are
// unchanged" posture as bestiaryTerm just above — confirmed via
// AskUserQuestion (Realm/Ruler, not Region/Kingdom or hiding the row
// outright for a non-sci-fi genre).
const LOCATION_HIERARCHY_TERMS = {
  fantasy: { system: 'Realm', star: 'Ruler' },
  dnd5e: { system: 'Realm', star: 'Ruler' },
  shadowdark: { system: 'Realm', star: 'Ruler' },
};
const DEFAULT_LOCATION_HIERARCHY_TERMS = { system: 'System', star: 'Star' };
export function locationHierarchyTerms(genrePackId) {
  return LOCATION_HIERARCHY_TERMS[genrePackId] || DEFAULT_LOCATION_HIERARCHY_TERMS;
}

// Which genre stylesheet (styles/genre-scifi.css / styles/genre-fantasy.css)
// a campaign wears — shell.js sets it as <html data-genre="..."> every
// render, so changing the profile's Genre Pack (or picking Ironsworn, whose
// oracles already read as fantasy) restyles the app automatically.
const FANTASY_GENRE_PACKS = new Set(['fantasy', 'dnd5e', 'shadowdark']);
export function genreStyleFamily(genrePackId, statRuleset) {
  if (statRuleset === 'ironsworn' || FANTASY_GENRE_PACKS.has(genrePackId)) return 'fantasy';
  return 'sci-fi';
}
