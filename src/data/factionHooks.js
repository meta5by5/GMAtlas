// factionHooks.js — turning a faction Hook into play (design/Faction-
// baseline.md B4.9, B4.10; FACTION-ROADMAP F6): what it can be promoted to,
// the oracle questions offered in its context, and the session-start
// relationship roll. Original GMAtlas content. Content, not code:
// domain/factionHooks.js and domain/factionSessions.js only read these.

/** What a Hook can become. */
export const HOOK_PROMOTIONS = [
  { id: 'mission', label: 'Mission', help: 'A job with a patron, a deadline, a reward and a cost of failure' },
  { id: 'encounter', label: 'Encounter', help: 'A new Encounter, opened in the Composer with WHO to HOW filled in' },
  { id: 'rumor', label: 'Rumor note', help: 'A journal note the party may have heard, marked with how true it is' },
  { id: 'discovery', label: 'Discovery', help: 'A Lore entry for something found, with who knows it' },
  { id: 'thread', label: 'Open thread', help: 'A Thread to come back to, linked to the event' },
];

/** The five kinds of claim, kept apart (B4.10). */
export const CLAIM_KINDS = [
  { id: 'fact', label: 'Fact', help: 'It is true' },
  { id: 'rumor', label: 'Rumor', help: 'Going around; may or may not be true' },
  { id: 'belief', label: 'Belief', help: 'Someone sincerely holds it' },
  { id: 'suspicion', label: 'Suspicion', help: 'Suspected, not proven' },
  { id: 'deception', label: 'Deception', help: 'Put about on purpose, and false' },
];

/** Deadline in days for a promoted Mission, by the Hook's urgency. */
export const HOOK_DEADLINE_DAYS = { urgent: 2, soon: 5, low: 10 };

/** Questions the GM can put to the oracle about a Hook, in context. `types`:
 *  the Hook types each suits (empty: any). Accepted answers are kept with
 *  the Hook and carried into whatever it is promoted to. */
export const HOOK_ORACLES = [
  {
    id: 'messenger', question: 'Who brings it to the party?', types: ['mission', 'rumor', 'complication', 'encounter'],
    results: ['a nervous junior member of the faction', 'an old contact who owes the party', 'a stranger who knows too much', 'a rival of the faction, for reasons of their own', 'a child or a servant, paid to carry a message', 'it arrives unsigned', 'one of the faction’s faces, in person', 'a broker who takes a cut'],
  },
  {
    id: 'real-want', question: 'What does the faction really want from this?', types: ['mission', 'encounter', 'open-thread'],
    results: ['to test whether the party can be trusted', 'to keep its own hands clean', 'leverage over a third party', 'to buy time for something bigger', 'exactly what it says, for once', 'to lure a rival into the open', 'to settle an old score', 'to be owed a favor'],
  },
  {
    id: 'snag', question: 'What complicates it?', types: [],
    results: ['someone else wants the same thing', 'the timing is worse than it looks', 'an innocent stands in the way', 'the faction is divided about it', 'the law takes an interest', 'it is not where it was meant to be', 'a past deal of the party’s gets in the way', 'the weather, the road or the season turns'],
  },
  {
    id: 'place', question: 'Where does it come to a head?', types: ['mission', 'encounter', 'complication'],
    results: ['somewhere crowded and public', 'a place the faction controls', 'neutral ground, under a truce', 'somewhere half-ruined', 'on the move, between places', 'a place the party knows well', 'somewhere sacred or forbidden', 'the edge of the faction’s reach'],
  },
  {
    id: 'price', question: 'What will it cost the party?', types: ['mission', 'complication', 'encounter'],
    results: ['time they don’t have', 'a favor owed to someone unpleasant', 'standing with another faction', 'something they own', 'a promise they will regret', 'nothing, at first', 'a secret of their own', 'the goodwill of a friend'],
  },
  {
    id: 'truth', question: 'How true is it?', types: ['rumor', 'discovery'],
    results: ['true in every detail', 'true, but the wrong people are blamed', 'half true', 'true once, and out of date now', 'a misunderstanding', 'a lie someone wants spread', 'true, and worse than it sounds', 'nobody can tell yet'],
  },
  {
    id: 'who-else', question: 'Who else is watching?', types: [],
    results: ['nobody, yet', 'a rival faction', 'the authorities', 'a journalist, a bard or a gossip', 'the party’s own patron', 'someone the party wronged', 'a faction thought to be gone', 'the faction’s own internal rivals'],
  },
];

/** The session-start relationship roll (B4.9): for each faction whose
 *  standing with the party isn't 0, roll a d6; on SESSION_ROLL_ON a Hook
 *  surfaces. `{faction}` is filled with the faction's name. */
export const SESSION_ROLL_DIE = 6;
export const SESSION_ROLL_ON = 6;
export const SESSION_ROLL_OPPORTUNITIES = [
  '{faction} quietly offers the party first refusal on a job',
  '{faction} sends word of a danger before it reaches the party',
  '{faction} has a door it can open for the party, for now',
  '{faction} wants the party at a gathering that matters',
  '{faction} passes on something it learned about the party’s enemies',
  '{faction} offers supplies or shelter, no questions asked',
  'one of {faction}’s people asks the party for a personal favor',
  '{faction} vouches for the party where it counts',
];
export const SESSION_ROLL_COMPLICATIONS = [
  '{faction} turns up where the party is headed',
  '{faction} calls in an old debt, or invents one',
  '{faction} spreads word of the party’s last mistake',
  '{faction} leans on someone the party relies on',
  '{faction} gets to a prize just ahead of the party',
  '{faction} has the party’s description passed around',
  '{faction} offers the party’s friends a better deal',
  '{faction} closes a road, a market or a door the party needs',
];
