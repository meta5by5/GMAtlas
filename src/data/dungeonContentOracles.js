// dungeonContentOracles.js — oracle tables for a dungeon tile's rolled
// content (direct request, 2026-12-06: "add oracle options for each of the
// content options with a robust set of options for each"). When Roll content
// puts a kind on a tile, domain/dungeonCrawls.js rolls one line from each of
// that kind's tables below. They also show in the Oracles panel under
// "Dungeon Content" in every genre pack (data/genrePacks.js), so a GM can
// roll them by hand. Encounters pick from the campaign's own NPCs first and
// fall back to the Who table only when there are none. All wording is
// GMAtlas's own.

export const DUNGEON_CONTENT_GROUP = 'Dungeon Content';

export const DUNGEON_CONTENT_ORACLES = {
  Secrets: {
    'What it is': [
      'a hidden room behind a pivoting wall', 'a narrow crawlspace inside the wall', 'a false floor over a dry cistern',
      'a sliding panel hiding a small shrine', 'a spy hole looking into the next room', 'a hollow pillar with a ladder inside',
      'a forgotten storeroom sealed with mortar', 'a secret stair to a lower level', 'a bricked-up doorway with a draft behind it',
      'a hidden alcove holding a skeleton and its last letter', 'a tunnel dug by something with claws', 'a priest-hole big enough for one person',
      'a fake wall painted to look like stone', 'a trapdoor under a rotten rug', 'a hidden lever that opens a gate elsewhere',
      'a map scratched under the plaster', 'a smugglers’ cache in a loose block', 'a sealed tomb niche with a name chiseled off',
      'a hidden door that only opens from the other side', 'a passage behind a waterfall of tree roots',
    ],
    'How to find it': [
      'a cold draft through a crack', 'scratch marks on the floor in an arc', 'one stone sounds hollow when tapped',
      'dust is disturbed in a straight line', 'a candle flame leans toward the wall', 'a carving with one eye that turns',
      'fresh soot on a stone nobody would touch', 'a smell of old smoke or incense', 'water drains away faster than it should',
      'a mismatched block of newer stone', 'faint voices or breathing behind the wall', 'a brass ring painted the color of rock',
    ],
  },
  Obstacles: {
    'What blocks the way': [
      'a door swollen shut with damp', 'a rusted portcullis, half lowered', 'a collapsed ceiling and a slope of rubble',
      'a deep crack in the floor, too wide to step over', 'black water filling the room to chest height', 'a heavy iron door with three keyholes',
      'thick webs from wall to wall', 'a rope bridge with half its planks gone', 'a locked gate with a guard bell on it',
      'a barricade of broken furniture', 'choking smoke from a smoldering fire', 'a sheer drop to a lower floor',
      'roots and fungus grown solid across the passage', 'a puzzle lock of turning stone rings', 'a magical ward that hums and pushes back',
      'a floor slick with oil or slime', 'a stuck stone slab that needs three people to lift', 'a pit of loose sand that swallows weight',
      'a statue that has slumped across the doorway', 'darkness that light will not push back',
    ],
    'Way past it': [
      'brute force, and a lot of noise', 'a careful climb along the wall', 'the right key, held by someone nearby',
      'time: one long turn of work', 'a clever trick with a rope or pole', 'a spell, or a scroll used up',
      'a side passage found by searching', 'help from something that lives here', 'a lever on the far side',
      'leaving gear behind to squeeze through', 'a password written somewhere in this dungeon', 'no way past: turn back or dig',
    ],
  },
  Traps: {
    Trigger: [
      'a pressure plate', 'a tripwire at ankle height', 'opening a door or lid', 'lifting an object off a pedestal',
      'stepping on a loose step', 'touching a glowing rune', 'a counterweight on a chest', 'breaking a beam of light',
      'speaking above a whisper', 'walking past a statue’s gaze', 'pulling the wrong lever', 'a timed release after the first person passes',
    ],
    Effect: [
      'darts fly from holes in the walls', 'the floor tips into a spiked pit', 'a blade swings from the ceiling',
      'a block drops and seals the way back', 'poison gas hisses from the floor', 'a net falls and an alarm rings',
      'flames burst from the wall', 'the room starts filling with water', 'the ceiling lowers slowly',
      'a cloud of spores that brings bad dreams', 'a curse marks whoever set it off', 'the floor turns to sliding sand',
      'spears thrust up through the floor', 'a rolling stone comes down the hall', 'a bolt of lightning arcs between pillars',
      'acid drips from above', 'a glyph that sends the victim somewhere else in the dungeon', 'a cage drops over one person',
      'something wakes up nearby', 'nothing, it is rusted and broken (this time)',
    ],
  },
  Encounters: {
    // Used only when the campaign has no NPCs to draw from.
    Who: [
      'a pack of giant rats', 'goblin scavengers', 'a lone skeleton guard', 'a lost adventurer, wounded', 'cultists at a dark rite',
      'an ooze sliding along the floor', 'a ghost who wants something', 'bandits using this place as a hideout', 'a hungry ghoul',
      'a rival party of treasure hunters', 'kobold miners', 'a giant spider in its web', 'a wandering merchant with odd goods',
      'an animated suit of armor', 'a trapped prisoner begging for help', 'a troll sleeping on its hoard', 'bats that swarm at light',
      'an orc war band on patrol', 'a hermit who knows the halls', 'a monster bigger than this room should hold',
    ],
    Doing: [
      'sleeping', 'eating', 'guarding something', 'arguing among themselves', 'hunting the party', 'lost and nervous',
      'setting up camp', 'digging or searching', 'performing a ritual', 'fleeing something worse', 'trading or bargaining', 'lying in ambush',
    ],
  },
  Rewards: {
    'What is found': [
      'a purse of old coins', 'a gem pried from a statue’s eye', 'a healing potion in a cracked vial', 'a well-made weapon',
      'a suit of armor that fits someone in the party', 'a scroll with one spell on it', 'a map of the next level',
      'a journal that explains this place', 'silver candlesticks and a holy symbol', 'a key that opens something deeper in',
      'a magic ring with a strange side effect', 'a crate of food and lamp oil', 'a noble’s signet ring', 'a wand with a few charges left',
      'a bag of rare herbs', 'an ancient coin worth more to a collector', 'a cloak that blends with stone',
      'a letter that proves someone is a traitor', 'a fine instrument', 'a chest of treasure, but it is heavy',
    ],
    'The catch': [
      'none, it is yours', 'it is cursed or haunted', 'someone else is coming back for it', 'it is stuck and must be pried loose',
      'it is guarded', 'it is too heavy to carry far', 'it belongs to a faction who will want it back', 'it is fake, or half of it is',
      'it is in a dangerous spot', 'taking it sets off a noise', 'it only works in this dungeon', 'it marks the owner to something that hunts',
    ],
  },
  Quests: {
    'What starts or moves a quest': [
      'a dying explorer gives a task', 'a carved message names a lost heir', 'a prisoner offers a reward for rescue',
      'a map shows a vault deeper down', 'a statue speaks a riddle', 'a ghost asks for its bones to be buried',
      'a broken seal shows something escaped', 'a letter proves a town leader is lying', 'a holy relic must be returned',
      'a faction’s banner hangs where it should not', 'an egg that will hatch soon', 'a cursed item that must be destroyed',
      'a missing person’s belongings', 'a warning that the dungeon will flood', 'a debt marker owed to a powerful creature',
      'tracks of a monster the town wants dead', 'a half-finished summoning circle', 'a ledger of stolen goods and buyers',
      'a key with a name tag', 'a trapped spirit offering a bargain',
    ],
    'Who cares': [
      'a local faction', 'the town', 'a temple', 'a rival party', 'a noble family', 'a monster that lives here',
      'the dead', 'a merchant guild', 'a secret society', 'one of the party', 'someone the party wronged', 'nobody yet, but they will',
    ],
  },
  Exits: {
    'What it is': [
      'a stair spiraling down', 'a ladder up to the surface', 'a chute that drops to a lower level', 'an underground river',
      'a crack wide enough to squeeze through', 'a magic doorway framed in runes', 'a collapsed tunnel that can be cleared',
      'a well shaft with old rungs', 'a mine cart track heading into the dark', 'a natural cave leading away',
      'a sewer grate', 'a hidden door to the outside', 'a rope hanging from a hole above', 'a sealed vault door',
      'a lift worked by a rusty winch', 'a pool that connects to another cave', 'a portal that only opens at certain times',
      'a narrow ledge along a chasm', 'a tunnel dug by a giant worm', 'stairs that go up, though the party went down to get here',
    ],
    'Where it leads': [
      'a deeper level', 'back near the entrance', 'outside, somewhere unexpected', 'a monster’s lair', 'a forgotten temple',
      'a rival faction’s camp', 'a flooded section', 'a vault or treasury', 'another dungeon entirely', 'a dead end, for now',
      'a natural cavern system', 'somewhere nobody has been for centuries',
    ],
  },
};

// For each kind (data/dungeonCrawlTiles.js's DUNGEON_CONTENT_CATEGORIES), the
// tables a present result rolls, in order.
export const DUNGEON_CONTENT_ORACLE_PATHS = {
  secrets: [['Secrets', 'What it is'], ['Secrets', 'How to find it']],
  obstacles: [['Obstacles', 'What blocks the way'], ['Obstacles', 'Way past it']],
  traps: [['Traps', 'Trigger'], ['Traps', 'Effect']],
  encounters: [['Encounters', 'Doing']],
  rewards: [['Rewards', 'What is found'], ['Rewards', 'The catch']],
  quests: [['Quests', 'What starts or moves a quest'], ['Quests', 'Who cares']],
  exits: [['Exits', 'What it is'], ['Exits', 'Where it leads']],
};

// How each ruleset sets up an encounter once it happens: the extra rolls the
// encounter gets on top of who it is and what they are doing. Each roll is a
// die (`d`, `2d6` and so on) read against a table of [low, high, text] ranges.
// These are short summaries in our own words of each game's usual approach;
// the rulebook is the final word. `default` is used for any other ruleset.
export const DUNGEON_ENCOUNTER_GUIDANCE = {
  shadowdark: {
    label: 'Shadowdark',
    rolls: [
      { label: 'Reaction (2d6, add the talker’s CHA modifier)', dice: '2d6', table: [[2, 6, 'Hostile'], [7, 8, 'Suspicious'], [9, 9, 'Neutral'], [10, 11, 'Curious'], [12, 12, 'Friendly']] },
      { label: 'Distance (d6)', dice: 'd6', table: [[1, 1, 'Close'], [2, 4, 'Near'], [5, 6, 'Far']] },
    ],
    note: 'Roll for surprise if either side is sneaking. Numbers and danger follow the dungeon’s danger level.',
  },
  dnd5e: {
    label: 'D&D 5e',
    rolls: [
      { label: 'Attitude (d6)', dice: 'd6', table: [[1, 3, 'Hostile'], [4, 5, 'Indifferent'], [6, 6, 'Friendly']] },
      { label: 'Distance (2d6 × 10 ft.)', dice: '2d6', table: [[2, 12, '']], times: 10, unit: ' ft.' },
    ],
    note: 'The rules leave attitude to the GM; this roll is just a nudge. Check surprise with Stealth against passive Perception, and pick a challenge that suits the party’s level.',
  },
  fiveleagues: {
    label: 'Five Leagues from the Borderlands',
    rolls: [],
    note: 'Enemies here fight: play it as a battle, with the rulebook’s enemy tables for how many foes face your party.',
  },
  '5pfh': {
    label: 'Five Parsecs from Home',
    rolls: [],
    note: 'Enemies here fight: play it as a battle, with the rulebook’s enemy tables for how many foes face your crew.',
  },
  traveller: {
    label: 'Traveller',
    rolls: [
      { label: 'Reaction (2d6)', dice: '2d6', table: [[2, 3, 'Attacks'], [4, 5, 'Hostile, may attack'], [6, 8, 'Uninterested'], [9, 10, 'Talks'], [11, 12, 'Friendly, may help']] },
    ],
    note: 'A rough version of the reaction roll. Social skill checks can shift it up or down.',
  },
  starforged: {
    label: 'Starforged',
    rolls: [
      { label: 'Rank (d6)', dice: 'd6', table: [[1, 2, 'Troublesome'], [3, 4, 'Dangerous'], [5, 5, 'Formidable'], [6, 6, 'Extreme']] },
      { label: 'Stance (d6)', dice: 'd6', table: [[1, 3, 'Ready to fight'], [4, 5, 'Watching, unsure'], [6, 6, 'Open to talk']] },
    ],
    note: 'These two rolls are ours, not the book’s. Use the rank for the progress track, and Ask the Oracle if you are unsure what they want.',
  },
  ironsworn: {
    label: 'Ironsworn',
    rolls: [
      { label: 'Rank (d6)', dice: 'd6', table: [[1, 2, 'Troublesome'], [3, 4, 'Dangerous'], [5, 5, 'Formidable'], [6, 6, 'Extreme']] },
      { label: 'Stance (d6)', dice: 'd6', table: [[1, 3, 'Ready to fight'], [4, 5, 'Watching, unsure'], [6, 6, 'Open to talk']] },
    ],
    note: 'These two rolls are ours, not the book’s. Use the rank for the progress track, and Ask the Oracle if you are unsure what they want.',
  },
  default: {
    label: 'Any game',
    rolls: [
      { label: 'Reaction (2d6)', dice: '2d6', table: [[2, 4, 'Hostile'], [5, 7, 'Wary'], [8, 10, 'Neutral'], [11, 12, 'Friendly']] },
      { label: 'Distance (d6)', dice: 'd6', table: [[1, 2, 'Close'], [3, 4, 'Nearby'], [5, 6, 'Far off']] },
    ],
    note: 'Roll for surprise if either side is sneaking.',
  },
};
