// storyLoop.js — how each game's turn steps usually get told
// (design/adr/what-happens-next.md). Pure data.
//
// Each step has a style:
//   'scene'   played out as a scene, with an Encounter (the default);
//   'battle'  a fight on the tabletop, played as an Encounter;
//   'summary' bookkeeping, usually told in one line.
// A stretch is a run of steps in one group that often plays as one long
// scene, such as getting ready for a battle or a journey. The GM can always
// pick something else; these only decide what is suggested first.

export const STORY_LOOP = {
  // Five Parsecs from Home: a crew between jobs, then a job, then the fallout.
  starship: {
    styles: {
      dl1: 'summary', dl2: 'scene', dl3: 'scene', dl4: 'summary', dl5: 'scene', dl6: 'scene', dl7: 'summary', dl8: 'scene',
      ms1: 'summary', ms2: 'summary', ms3: 'summary', ms4: 'summary', ms5: 'summary', ms6: 'summary', ms7: 'battle', ms8: 'summary',
      dc1: 'summary', dc2: 'scene', dc3: 'summary', dc4: 'summary', dc5: 'summary',
      'pb-a': 'scene', 'pb-b': 'summary', 'pb-c': 'scene', 'pb-d': 'summary', 'pb-e': 'summary', 'pb-f': 'summary', 'pb-g': 'summary',
      'pb-h': 'summary', 'pb-i': 'summary', 'pb-j': 'summary', 'pb-k': 'summary', 'pb-l': 'summary', 'pb-m': 'summary', 'pb-n': 'summary',
      'pb-o': 'summary', 'pb-p': 'scene', 'pb-q': 'summary',
      tr1: 'scene', tr2: 'summary', tr3: 'summary', tr4: 'scene', tr5: 'scene', tr6: 'summary', tr7: 'summary',
    },
    stretches: [
      { id: 'port', label: 'A few days in port', steps: ['dl2', 'dl3', 'dl4', 'dl5', 'dl6'] },
      { id: 'gear-up', label: 'Gearing up for the job', steps: ['ms1', 'ms2', 'ms3', 'ms4', 'ms5', 'ms6'] },
      { id: 'deploy', label: 'Moving into position', steps: ['dc1', 'dc2', 'dc3', 'dc4', 'dc5'] },
      { id: 'aftermath', label: 'Counting the cost', steps: ['pb-k', 'pb-l', 'pb-m', 'pb-n', 'pb-o'] },
      { id: 'journey', label: 'The journey', steps: ['tr3', 'tr4', 'tr5', 'tr6'] },
    ],
  },
  // Five Leagues from the Borderlands: get ready, set out, fight, recover.
  warband: {
    styles: {
      fl1: 'scene', fl2: 'summary', fl3: 'scene', fl4: 'summary', fl5: 'scene', fl6: 'scene', fl7: 'summary',
      fl8: 'summary', fl9: 'summary', fl10: 'summary', fl11: 'scene', fl12: 'scene',
      fl13: 'scene', fl14: 'summary', fl15: 'summary', fl16: 'battle', fl17: 'summary',
      fl18: 'summary', fl19: 'summary', fl20: 'scene', fl21: 'summary', fl22: 'summary',
    },
    stretches: [
      { id: 'set-out', label: 'Getting ready to set out', steps: ['fl3', 'fl4', 'fl5', 'fl6', 'fl7'] },
      { id: 'road', label: 'On the road', steps: ['fl8', 'fl9', 'fl10', 'fl11', 'fl12'] },
      { id: 'before-battle', label: 'Before the battle', steps: ['fl14', 'fl15'] },
      { id: 'after-battle', label: 'After the battle', steps: ['fl18', 'fl19', 'fl20', 'fl21', 'fl22'] },
    ],
  },
};

// What each step sounds like when it is told as part of a scene: one plain,
// present-tense line about the crew or warband, not the rule. A step with no
// line here gets one made from its name (domain/nextBeat.js narrateSteps).
export const STEP_NARRATION = {
  starship: {
    subject: 'The crew',
    dl1: 'The crew takes stock: who is still hurt, what is in the hold, and who has been asking questions about them.',
    dl2: 'With a few days in port, everyone goes their own way: some look for work, some trade, some just try to keep out of trouble.',
    dl3: 'Word gets around that the crew is available, and offers start to trickle in.',
    dl4: 'Someone the crew has crossed before might be in town, and the crew keeps an eye on the doors.',
    dl5: 'Around the galley table, the crew weighs the offers and settles on a job.',
    dl6: 'Rumours picked up in the bars and on the docks start to add up to something.',
    dl7: 'The job is on, and the crew gets down to the work ahead.',
    dl8: 'Something bigger than this one job stirs, and it pulls the crew a step further into the story.',
    ms1: 'The crew works out what the job really asks of them.',
    ms2: 'The crew picks which of the salvage jobs is worth the risk.',
    ms3: 'There may be others with a stake in this job, and the crew might not find out until it is too late.',
    ms4: 'A contact might know something useful, and the crew calls in a favour.',
    ms5: 'Weapons and gear are handed out, checked and checked again.',
    ms6: 'The crew moves into position.',
    ms7: 'It comes to a fight.',
    ms8: 'The shooting stops, and the crew deals with what is left.',
    dc1: 'The crew reads the ground: the weather, the light, and anything that might go wrong.',
    dc2: 'Something on the site catches the crew\'s eye.',
    dc3: 'The crew gets its first good look at who is waiting for them.',
    dc4: 'The battlefield takes shape around them.',
    dc5: 'Scattered across the site are things worth salvaging, if the crew can get to them.',
    'pb-a': 'The crew\'s rivals learn how the job went, and decide what to do about it.',
    'pb-b': 'Someone may have noticed the crew using powers they should not have.',
    'pb-c': 'The patron hears how the job went.',
    'pb-d': 'The crew\'s quest moves on a little.',
    'pb-e': 'The crew gets paid.',
    'pb-f': 'The salvage is hauled off and sold.',
    'pb-g': 'Picking over the battlefield turns up a few things.',
    'pb-h': 'There may still be something worth finding at the salvage site.',
    'pb-i': 'News from across the world reaches the crew.',
    'pb-j': 'Things change in the settlement while the crew was away.',
    'pb-k': 'The crew gathers up the loot.',
    'pb-l': 'The wounded are patched up, and the crew learns how bad it really is.',
    'pb-m': 'The crew has learned something from the fight, and it shows.',
    'pb-n': 'Some of the crew put time and money into training.',
    'pb-o': 'With money in hand, the crew goes shopping.',
    'pb-p': 'Something happens to one of the crew that has nothing to do with the job.',
    'pb-q': 'The crew finds out how much attention the job has drawn.',
    tr1: 'An invasion is coming, and the crew has to decide whether to run.',
    tr2: 'The factions on this world start to pull out.',
    tr3: 'The crew talks over whether it is time to move on.',
    tr4: 'The crew sets out, and the journey has its own surprises.',
    tr5: 'The crew arrives somewhere new and takes its first look around.',
    tr6: 'Not everything the crew is carrying arrives in one piece.',
    tr7: 'The settlement has its own troubles when the crew arrives.',
    se1: 'There are signs that an invasion is coming.',
    se2: 'The settlement is restless, and it might not hold together.',
    se3: 'The crew tries to talk its way to a better deal.',
    se4: 'The local factions are at each other\'s throats.',
    se5: 'The rules about psionics here may have changed.',
    se6: 'The crew finds out how much heat it has drawn.',
    we1: 'The local factions are at each other\'s throats.',
    we2: 'Trouble spreads across this fringe world.',
    we3: 'Something happens that changes the crew\'s plans.',
    we4: 'Something stirs in the district.',
    we5: 'One of the factions makes its move.',
    we6: 'News comes of the war out among the stars.',
    we7: 'The crew finds out how much heat it has drawn.',
  },
  warband: {
    subject: 'The warband',
    fl1: 'Something is happening in the settlement, and the warband gets caught up in it before they can set out.',
    fl2: 'The coin has run out, and the warband feels it.',
    fl3: 'The warband splits up to see to their own business: training, working, exploring and looking for new blood.',
    fl4: 'At the market, the warband haggles over gear and sells what they can spare.',
    fl5: 'The warband digs into rumours and old stories, looking for where to go next.',
    fl6: 'Over a fire, the warband decides where this adventure will take them.',
    fl7: 'Packs are loaded, blades sharpened and armour buckled on.',
    fl8: 'The warband settles on where they are headed.',
    fl9: 'The warband rests, and the bruises of the last fight begin to fade.',
    fl10: 'The enemy grows bolder.',
    fl11: 'The warband checks on the jobs and quests they have taken on.',
    fl12: 'The warband takes to the road, and the road has its own surprises.',
    fl13: 'On the way, the warband meets someone on the road.',
    fl14: 'The warband sees what they are up against.',
    fl15: 'Both sides take their places.',
    fl16: 'It comes to a fight.',
    fl17: 'The fighting ends, one way or another.',
    fl18: 'The survivors are a little wiser for it.',
    fl19: 'The warband searches the field for anything worth taking.',
    fl20: 'Somewhere, the enemy moves its plans forward.',
    fl21: 'The warband takes stock of whether they are winning.',
    fl22: 'The warband settles its accounts before the next turn.',
  },
  colony: { subject: 'The colony' },
};

export const BEAT_STYLE_LABEL = { scene: 'usually played as a scene', battle: 'a battle on the tabletop', summary: 'usually summed up in a line' };

/** The order things nest in, biggest first, for the "How play is organised" tip. */
export const STORY_LOOP_LEVELS = [
  ['Session', 'one real-world sitting, started in the Journal; it can stop anywhere below'],
  ['Campaign Turn or Act', 'one turn of the game\'s campaign rules, or one part of the story'],
  ['Turn Step', 'one step of the turn\'s rules (games with turns only)'],
  ['Scene', 'one moment of the story; one step can take several scenes, and one scene can cover several steps'],
  ['Encounter', 'what happens in the scene: who is there, where, and what they want'],
];
