// storyStructures.js — the story structures a campaign can be told in
// (design/adr/story-structure.md). Content, not code: the three-act
// template and its guidance live here so a genre pack can grow its own.
// Original wording throughout.

/** Turn-step workflows: which Party/Timeline slot each game system walks,
 *  and the label its turns and steps go by. Order is the order the
 *  Navigator shows them in, and the first one in use is the campaign's
 *  main story structure. */
export const TURN_WORKFLOWS = [
  { slot: 'starship', system: 'fivepfh', label: 'Starship', turnLabel: 'Campaign Turn', stepLabel: 'Turn Step' },
  { slot: 'warband', system: 'fiveleagues', label: 'Warband', turnLabel: 'Campaign Turn', stepLabel: 'Turn Step' },
  { slot: 'colony', system: 'planetfall', label: 'Colony', turnLabel: 'Campaign Turn', stepLabel: 'Turn Step' },
];

/** The choices for settings.storyStructure. */
export const STORY_STRUCTURE_CHOICES = [
  { id: 'auto', label: 'Automatic (from the game system)' },
  { id: 'acts', label: 'Acts and Scenes' },
  { id: 'turns', label: 'Campaign Turns and Turn Steps' },
];

/** Before Act 1: the prologue, played in media res. */
export const STORY_OPENING = {
  title: 'Opening',
  purpose: 'Start in the middle of something. Drop the characters into a moment already under way, a chase, an arrival, a deal going wrong, and let the story explain itself as it goes.',
  questions: [
    'What is already happening when play begins?',
    'What do the characters want right now, before they know the bigger picture?',
    'What one detail here will matter later?',
  ],
};

/** The default template: three acts. A campaign's acts copy a template
 *  act's title and purpose when started; both stay editable. */
export const THREE_ACT_TEMPLATE = [
  {
    key: 'setup',
    title: 'Setup',
    purpose: 'Establish who the characters are, where they are and what they stand to lose. End the act with an event that commits them: after it, they cannot simply walk away.',
    questions: [
      'What is normal life for the characters, and what disturbs it?',
      'Who or what will oppose them, and do they know it yet?',
      'What event pushes them past the point of no return?',
    ],
    beats: ['Introduce the main characters and their goals', 'Show the world and its tensions', 'Present the call to action', 'Commit the characters with a turning point'],
  },
  {
    key: 'confrontation',
    title: 'Confrontation',
    purpose: 'The characters pursue their goal against rising opposition. Raise the stakes, complicate their plans, and turn things around at the middle. End the act at the lowest point, when victory looks out of reach.',
    questions: [
      'What do the characters try, and what pushes back?',
      'What do they learn at the midpoint that changes their understanding?',
      'What do they lose before the final act?',
    ],
    beats: ['Rising obstacles and complications', 'Allies and enemies show their hand', 'Midpoint reversal or revelation', 'The darkest moment'],
  },
  {
    key: 'resolution',
    title: 'Resolution',
    purpose: 'Everything comes to a head. The characters face the main opposition with what they have learned, the central question is answered, and the world shows how it has changed.',
    questions: [
      'Where and how does the final confrontation happen?',
      'What does victory, or failure, cost?',
      'What has changed for the characters and the world, and what thread is left for next time?',
    ],
    beats: ['Regroup and plan', 'The climax', 'The outcome', 'A new normal, and a hook for what comes next'],
  },
];

/** What an added act beyond the template starts as. */
export const EXTRA_ACT = {
  title: 'New act',
  purpose: 'Name what this act is for: the question it asks, and the turn that ends it.',
  questions: ['What does this act set out to answer?', 'What event ends it?'],
};
