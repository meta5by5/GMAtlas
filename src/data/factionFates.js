// factionFates.js — what can become of a faction, and the settings for
// Conflicts starting and moving (design/Faction-baseline.md B4.8.2–B4.8.4,
// B4.9; FACTION-ROADMAP F5). Original GMAtlas wording. Content, not code.

/** A faction's life status. Fallen and merged factions keep their record
 *  and history but take no further turns. */
export const FACTION_LIFE_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'fallen', label: 'Fallen' },
  { id: 'merged', label: 'Merged' },
];

/** The three fates. Each is always critical: reviewed one by one, never
 *  bulk-accepted (B4.8.4). */
export const FACTION_FATES = [
  { id: 'collapse', label: 'Collapse', help: 'It falls. Allies lose support, enemies see an opening, its turf and people are left without it.' },
  { id: 'split', label: 'Split', help: 'A splinter breaks away, sharing its history and some of its grudges.' },
  { id: 'merge', label: 'Merge', help: 'It is absorbed into another faction, which takes its turf, faces and relationships.' },
];

/** Tension between two factions, 0–10 (B4.8.3). Each signal adds points;
 *  at TENSION_PROPOSE_AT or more a Faction Turn may propose a Conflict. */
export const TENSION_WEIGHTS = {
  perStancePoint: 1.5, // for each point the colder of the two stances is below 0
  sharedTurf: 2,
  collidingObjectives: 2,
  hostileMemory: 1, // each recent grievance, betrayal or defeat
  hostileMemoryMax: 2,
  rivalNearGoal: 1.5,
  memoryTurns: 3,
};
export const TENSION_MAX = 10;
export const TENSION_PROPOSE_AT = 6;
/** Conflicts a single Faction Turn may propose. */
export const CONFLICTS_PER_RUN = 1;

/** The pressure clock: when it fills, the next stage is proposed. */
export const CONFLICT_PRESSURE_SEGMENTS = 4;
/** The stage a resolved Conflict reignites at: old grievances flare. */
export const CONFLICT_REIGNITE_STAGE = 2;

/** Moves along the ladder (B4.8.2), each recorded as an undoable event. */
export const CONFLICT_MOVES = [
  { id: 'escalate', label: 'Escalate', help: 'Up one stage' },
  { id: 'deescalate', label: 'De-escalate', help: 'Down one stage' },
  { id: 'pause', label: 'Pause', help: 'Nothing moves until it resumes' },
  { id: 'resume', label: 'Resume', help: 'Back in play' },
  { id: 'resolve', label: 'Resolve', help: 'A new status quo' },
  { id: 'reignite', label: 'Reignite', help: 'Old grievances flare up again' },
];

/** Asks (B4.9): when a Conflict starts, each side asks the party for help.
 *  Taking a side holds these standing changes until the Hook settles. */
export const ASK_GAIN = 1;
export const ASK_COST = -1;
export const ASK_STATUSES = ['offered', 'accepted', 'declined', 'settled', 'failed'];
