// territory.js — territory edges and Location state (design/Faction-
// baseline.md B4.11; FACTION-ROADMAP F6). Original GMAtlas wording. Content,
// not code: domain/territory.js only reads these. How firmly an edge holds
// is TERRITORY_HOLDS in data/factionRelations.js.

/** The edges from a faction to a Location. Control and ownership are
 *  distinct, and many factions may contest one place. `holds`: it counts as
 *  holding the place; `presses`: it presses a claim against whoever holds it. */
export const TERRITORY_EDGE_TYPES = [
  { id: 'controls', label: 'Controls', help: 'Runs it day to day', holds: true },
  { id: 'owns', label: 'Owns', help: 'Holds title to it, whoever runs it', holds: true },
  { id: 'occupies', label: 'Occupies', help: 'Is physically there in force', holds: true },
  { id: 'claims', label: 'Claims', help: 'Says it is theirs by right', presses: true },
  { id: 'contests', label: 'Contests', help: 'Is actively fighting for it', presses: true },
  { id: 'protects', label: 'Protects', help: 'Keeps it safe, for a price or a cause' },
  { id: 'influences', label: 'Influences', help: 'Has sway there without running it' },
  { id: 'blockades', label: 'Blockades', help: 'Cuts it off from outside', presses: true },
];

/** Optional state bands a Location can carry, 1–5. Each band reads with
 *  the words for its two ends, so a number is never shown alone. */
export const LOCATION_STATE_KEYS = [
  { key: 'security', label: 'Security', low: 'Lawless', high: 'Locked down' },
  { key: 'law', label: 'Law', low: 'No law', high: 'Iron law' },
  { key: 'danger', label: 'Danger', low: 'Safe', high: 'Deadly' },
  { key: 'access', label: 'Access', low: 'Cut off', high: 'Wide open' },
  { key: 'supply', label: 'Supply', low: 'Starving', high: 'Plentiful' },
  { key: 'unrest', label: 'Unrest', low: 'Calm', high: 'Rioting' },
];
export const LOCATION_STATE_BANDS = [
  { n: 1, label: 'Very low' },
  { n: 2, label: 'Low' },
  { n: 3, label: 'Middling' },
  { n: 4, label: 'High' },
  { n: 5, label: 'Very high' },
];
/** An unset band that an event moves starts from here. */
export const LOCATION_STATE_START = 3;

/** What a successful Faction Turn action does to territory. `at`: which
 *  place it lands on — `rival-turf` (a place the target faction holds),
 *  `own-turf` (one the actor holds) or `target` (the Location it aimed at).
 *  `edge`: the edge the actor gains there (`decisiveEdge` on a decisive
 *  success), with its `hold`. `release`: the actor gives up its pressing
 *  edges there. `state`: band changes at that place. */
export const TERRITORY_EFFECTS = {
  blockade: { at: 'rival-turf', edge: 'blockades', hold: 'temporary', state: { access: -1, supply: -1, unrest: 1 } },
  expand: { at: 'target', edge: 'claims', decisiveEdge: 'occupies', hold: 'disputed', state: { unrest: 1 } },
  attack: { at: 'rival-turf', state: { danger: 1, security: -1 } },
  protect: { at: 'rival-turf', edge: 'protects', hold: 'temporary', state: { security: 1 } },
  defend: { at: 'own-turf', state: { security: 1 } },
  consolidate: { at: 'own-turf', state: { unrest: -1 } },
  retreat: { at: 'rival-turf', release: true, state: { unrest: -1 } },
};
