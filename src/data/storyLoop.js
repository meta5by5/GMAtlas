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

export const BEAT_STYLE_LABEL = { scene: 'usually played as a scene', battle: 'a battle on the tabletop', summary: 'usually summed up in a line' };

/** The order things nest in, biggest first, for the "How play is organised" tip. */
export const STORY_LOOP_LEVELS = [
  ['Session', 'one real-world sitting, started in the Journal; it can stop anywhere below'],
  ['Campaign Turn or Act', 'one turn of the game\'s campaign rules, or one part of the story'],
  ['Turn Step', 'one step of the turn\'s rules (games with turns only)'],
  ['Scene', 'one moment of the story; one step can take several scenes, and one scene can cover several steps'],
  ['Encounter', 'what happens in the scene: who is there, where, and what they want'],
];
