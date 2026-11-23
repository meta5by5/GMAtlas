// retaliation.js — the tables a faction's retaliation against the party is
// built from (design/Faction-baseline.md B4.8.5; FACTION-ROADMAP F5).
// Original GMAtlas content. A retaliation is a move (with a family and a
// severity) × a target × a channel × a twist, warned by a sign. Each
// combination is fingerprinted so it isn't repeated within a campaign.
// Content, not code: domain/factionTurn.js only combines these.

/** When retaliation against the party is eligible, and when it is warned
 *  first. `recentWindow`: how many past retaliations count as "recent". */
export const RETALIATION_RULES = {
  stanceAtMost: -2,
  attentionAtLeast: 3,
  pressures: ['steady', 'dire'],
  warnOn: ['calm', 'steady'],
  recentWindow: 3,
};

/** Families of retaliation. The same family is never used twice in a row
 *  against the party. `channels`: the ways each family can be carried out. */
export const RETALIATION_FAMILIES = [
  { id: 'legal', label: 'Legal', channels: ['law', 'proxy', 'direct'] },
  { id: 'economic', label: 'Economic', channels: ['direct', 'proxy'] },
  { id: 'social', label: 'Social', channels: ['direct', 'proxy', 'rival'] },
  { id: 'covert', label: 'Covert', channels: ['proxy', 'rival'] },
  { id: 'threat', label: 'Threats', channels: ['direct', 'proxy'] },
  { id: 'violent', label: 'Violence', channels: ['proxy', 'direct', 'rival'] },
  { id: 'uncanny', label: 'Uncanny', channels: ['direct', 'proxy'] },
  { id: 'subversion', label: 'Subversion', channels: ['proxy', 'direct'] },
];

/** The moves. Severity: 1 petty, 2 serious, 3 grave. A retaliation's
 *  severity stays within one of its cause's. `methods`: the faction
 *  methods (data/factionOracles.js METHODS) that make the move in
 *  character. `{target}` is filled from RETALIATION_TARGETS. */
export const RETALIATION_MOVES = [
  { id: 'complaint', family: 'legal', severity: 1, methods: ['legal', 'diplomacy'], text: 'files a formal complaint against {target}', targets: ['party', 'contact', 'place'] },
  { id: 'audit', family: 'legal', severity: 2, methods: ['legal', 'bribery'], text: 'has an audit or a lawsuit opened against {target}', targets: ['party', 'ally', 'property'] },
  { id: 'warrant', family: 'legal', severity: 3, methods: ['legal', 'bribery'], text: 'gets a warrant sworn out against {target}', targets: ['party', 'ally'] },
  { id: 'prices', family: 'economic', severity: 1, methods: ['trade', 'bribery', 'smuggling'], text: 'quietly raises every price for {target}', targets: ['party', 'route'] },
  { id: 'blacklist', family: 'economic', severity: 2, methods: ['trade', 'legal', 'bribery'], text: 'blacklists {target} with its suppliers and partners', targets: ['party', 'ally', 'route'] },
  { id: 'seize', family: 'economic', severity: 3, methods: ['trade', 'force', 'legal'], text: 'seizes goods bound for {target}', targets: ['property', 'route'] },
  { id: 'rumors', family: 'social', severity: 1, methods: ['propaganda', 'espionage'], text: 'spreads unflattering rumors about {target}', targets: ['party', 'reputation', 'ally'] },
  { id: 'denounce', family: 'social', severity: 2, methods: ['propaganda', 'diplomacy'], text: 'publicly denounces {target}', targets: ['party', 'reputation'] },
  { id: 'turn-community', family: 'social', severity: 3, methods: ['propaganda', 'recruitment', 'charity'], text: 'turns a whole community against {target}', targets: ['party', 'place'] },
  { id: 'watchers', family: 'covert', severity: 1, methods: ['espionage', 'infiltration'], text: 'puts watchers on {target}', targets: ['party', 'contact', 'place'] },
  { id: 'informant', family: 'covert', severity: 2, methods: ['infiltration', 'espionage', 'bribery'], text: 'plants an informant close to {target}', targets: ['party', 'ally', 'contact'] },
  { id: 'frame', family: 'covert', severity: 3, methods: ['blackmail', 'espionage', 'infiltration'], text: 'frames {target} for a crime it committed itself', targets: ['party', 'ally'] },
  { id: 'visit', family: 'threat', severity: 1, methods: ['intimidation', 'force'], text: 'pays a menacing visit to {target}', targets: ['contact', 'ally', 'party'] },
  { id: 'extort', family: 'threat', severity: 2, methods: ['intimidation', 'blackmail'], text: 'demands payment from {target}, or else', targets: ['party', 'ally', 'contact'] },
  { id: 'bounty', family: 'threat', severity: 3, methods: ['intimidation', 'raid', 'force'], text: 'puts a price on {target}', targets: ['party', 'ally'] },
  { id: 'rough-up', family: 'violent', severity: 1, methods: ['force', 'raid', 'intimidation'], text: 'roughs up {target}', targets: ['contact', 'ally'] },
  { id: 'raid', family: 'violent', severity: 2, methods: ['raid', 'force', 'sabotage'], text: 'raids {target}', targets: ['property', 'route', 'place'] },
  { id: 'killers', family: 'violent', severity: 3, methods: ['force', 'raid'], text: 'sends killers after {target}', targets: ['party', 'ally'] },
  { id: 'omen', family: 'uncanny', severity: 1, methods: ['ritual', 'research'], text: 'marks {target} with an ominous sign', targets: ['party', 'place', 'property'] },
  { id: 'strange-arts', family: 'uncanny', severity: 2, methods: ['ritual'], text: 'turns its strange arts on {target}', targets: ['party', 'property', 'place'] },
  { id: 'calamity', family: 'uncanny', severity: 3, methods: ['ritual', 'research'], text: 'calls something terrible down on {target}', targets: ['party', 'place'] },
  { id: 'poach', family: 'subversion', severity: 1, methods: ['recruitment', 'bribery', 'charity'], text: 'tries to hire away {target}', targets: ['contact', 'ally'] },
  { id: 'turn-coat', family: 'subversion', severity: 2, methods: ['recruitment', 'blackmail', 'bribery'], text: 'turns {target} against the party', targets: ['contact', 'ally'] },
  { id: 'sabotage', family: 'subversion', severity: 3, methods: ['sabotage', 'infiltration'], text: 'sabotages {target} at the worst moment', targets: ['property', 'route'] },
];

/** What a retaliation hits: not always the party itself. */
export const RETALIATION_TARGETS = [
  { id: 'party', text: 'the party' },
  { id: 'ally', text: "one of the party's allies" },
  { id: 'contact', text: 'a contact the party relies on' },
  { id: 'property', text: "the party's property" },
  { id: 'reputation', text: "the party's good name" },
  { id: 'route', text: "the party's supply route" },
  { id: 'place', text: 'a place the party cares about' },
];

/** How it is carried out: directly, or through someone else. */
export const RETALIATION_CHANNELS = [
  { id: 'direct', text: 'openly, in its own name' },
  { id: 'proxy', text: 'through hired hands it can disown' },
  { id: 'rival', text: "by tipping off one of the party's rivals" },
  { id: 'law', text: 'through the authorities' },
];

/** The twist that keeps it from being a plain penalty. */
export const RETALIATION_TWISTS = [
  'but it leaves a way out: settle the score and it stops',
  'and the evidence points at someone else',
  'and an uninvolved bystander is caught in it',
  'but one of its own disagrees and lets something slip',
  'and it wants something specific to call it off',
  'timed to land just as the party is busiest',
  'but it overreaches and makes a new enemy doing it',
  'and it is done in the name of a cause others share',
];

/** The warning sign that comes a turn earlier on Calm or Steady. */
export const RETALIATION_SIGNS = [
  'a stranger asks around about the party',
  "the party's name comes up in the wrong company",
  "a contact goes quiet and won't say why",
  'someone is seen watching where the party stays',
  'a small, pointed accident: a warning, not a blow',
  'an old acquaintance passes on a nervous word of caution',
  "a message with no words, only the faction's mark",
  'doors and favors that were easy suddenly are not',
];
