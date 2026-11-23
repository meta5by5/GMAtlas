// factionAdvanced.js — content for the optional advanced faction features
// (design/FACTION-ROADMAP.md F8): internal politics (blocs, succession,
// coups), who knows what, resource pools, the digest retell, map turf and
// analytics. Original GMAtlas wording. Content, not code: the domain modules
// (factionPolitics.js, factionKnowledge.js, factionPools.js,
// factionAnalytics.js) only read these.

// ---------------------------------------------------------------------------
// Internal politics.

/** What an internal bloc leans toward. */
export const BLOC_LEANINGS = [
  { id: 'loyalist', label: 'Loyalists', help: 'Back whoever leads, as long as they lead well' },
  { id: 'hardline', label: 'Hardliners', help: 'Want the faction harder, louder and less forgiving' },
  { id: 'moderate', label: 'Moderates', help: 'Want calm, deals and fewer enemies' },
  { id: 'reform', label: 'Reformers', help: 'Want the faction to change what it is' },
  { id: 'zealot', label: 'Zealots', help: 'Hold to the founding cause above any leader' },
  { id: 'opportunist', label: 'Opportunists', help: 'Follow profit and advantage, wherever they point' },
];

/** A bloc's strength (how much of the faction it carries), 1..3. */
export const BLOC_STRENGTH_MIN = 1;
export const BLOC_STRENGTH_MAX = 3;
/** A bloc's loyalty to the current leadership, −2..+2. */
export const BLOC_LOYALTY_MIN = -2;
export const BLOC_LOYALTY_MAX = 2;
export const BLOC_LOYALTY_LABELS = { '-2': 'Plotting', '-1': 'Restless', 0: 'Watchful', 1: 'Loyal', 2: 'Devoted' };

/** How a new leader is chosen when the old one is gone. */
export const SUCCESSION_RULES = [
  { id: 'strongest', label: 'The strongest bloc decides', help: 'The leader of the strongest bloc takes over; ties go to the more loyal bloc' },
  { id: 'heir', label: 'A named heir', help: 'The heir takes over; with no heir, the strongest bloc decides' },
  { id: 'vote', label: 'The blocs choose', help: 'Each bloc weighs in by strength; a roll among the leading candidates breaks ties' },
];

/** Coup risk (Advanced mode only). Each disloyal bloc adds its strength
 *  times how disloyal it is; low Stability or Cohesion (band 1) adds one
 *  each. At COUP_RISK_REAL or more a d6 is rolled each Faction Turn: a coup
 *  is attempted on a roll of (risk − COUP_ROLL_OFFSET) or less. */
export const COUP_RISK_LEVELS = [
  { id: 'none', label: 'None', min: 0 },
  { id: 'low', label: 'Low', min: 1 },
  { id: 'real', label: 'Real', min: 3 },
  { id: 'high', label: 'High', min: 5 },
];
export const COUP_RISK_REAL = 3;
export const COUP_ROLL_OFFSET = 2;
export const COUP_DIE = 6;
/** The leadership's own weight in a coup contest, on top of loyal blocs. */
export const COUP_LEADERSHIP_WEIGHT = 1;

// ---------------------------------------------------------------------------
// Who knows what (SRS 13.3).

/** Families of move that learn or spread what is known. */
export const KNOWLEDGE_LEARN_FAMILIES = ['investigate', 'observe'];
export const KNOWLEDGE_SPREAD_FAMILIES = ['expose'];

// ---------------------------------------------------------------------------
// Resource pools (Advanced mode automates them).

/** Suggested pools per flavor; `cap` ties a pool to a capability, so a move
 *  that uses that capability draws on it. */
export const RESOURCE_POOL_PRESETS = {
  generic: [
    { name: 'Funds', cap: 'wealth' }, { name: 'People', cap: 'force' }, { name: 'Favors', cap: 'influence' }, { name: 'Supplies', cap: 'logistics' },
  ],
  fantasy: [
    { name: 'Coin', cap: 'wealth' }, { name: 'Retainers', cap: 'force' }, { name: 'Favor at court', cap: 'influence' }, { name: 'Stores', cap: 'logistics' },
  ],
  scifi: [
    { name: 'Credits', cap: 'wealth' }, { name: 'Personnel', cap: 'force' }, { name: 'Leverage', cap: 'influence' }, { name: 'Materiel', cap: 'logistics' },
  ],
  cyberpunk: [
    { name: 'Cred', cap: 'wealth' }, { name: 'Muscle', cap: 'force' }, { name: 'Connections', cap: 'influence' }, { name: 'Hardware', cap: 'arcanaTech' },
  ],
};
export const POOL_MAX_DEFAULT = 10;
export const POOL_MAX_LIMIT = 99;
export const POOL_INCOME_MIN = -5;
export const POOL_INCOME_MAX = 5;
/** What one move draws from the pool tied to its capability. */
export const POOL_SPEND_PER_MOVE = 1;
/** The resolution modifier when that pool is empty. */
export const POOL_EMPTY_MOD = -1;

// ---------------------------------------------------------------------------
// ✨ Retell this digest (answer 7: optional, off, never needed).

export const RETELL_INSTRUCTIONS = [
  'Retell the faction news below as a short in-world briefing a GM could read aloud or skim before play.',
  'Keep every fact exactly as given: do not add events, outcomes, names or numbers, and do not decide anything.',
  'Two short paragraphs at most, in plain language. Mark anything uncertain as rumor.',
];

// ---------------------------------------------------------------------------
// Map turf.

/** Turf colors, assigned to factions in name order. The map always pairs a
 *  color with the faction's initial and name, never color alone. */
export const TURF_COLORS = ['#c0392b', '#2471a3', '#1e8449', '#b9770e', '#7d3c98', '#117a65', '#a04000', '#5d6d7e'];

// ---------------------------------------------------------------------------
// Analytics.

/** A faction with no committed move for this many turns counts as idle. */
export const ANALYTICS_IDLE_TURNS = 3;
