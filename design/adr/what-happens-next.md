# What happens next: a clear game loop on the Timeline

**Status:** Accepted (2026-12-08)

## Context

The Timeline showed what had been played but not how to go on. Moving the
story forward meant knowing which of several places to use: ▶ New scene on
the Story card, "＋ New Encounter for this step", the turn-step arrows, or
the Campaign panel. The owner asked for:

- a "What happens next…" button after the Timeline's last entry that starts
  with an Encounter made in the Encounter panel;
- every Encounter to have scene details, a place and NPCs;
- a clear game loop where steps can be skipped:
  - a scene summed up with no turn steps;
  - one turn step that runs over several scenes;
  - one long scene that covers several turn steps, such as getting ready
    for a journey or a battle;
- a loop that can differ between Five Parsecs from Home and Five Leagues
  from the Borderlands, and that feels natural to tell.

## Decision

**How play nests**, biggest first:

1. a **Session**, one real-world sitting (started in the Journal);
2. a **Campaign Turn** (games with turns) or an **Act** (every other game);
3. a **Turn Step** (games with turns only);
4. a **Scene**;
5. an **Encounter**: who is there, where, and what they want.

Any level can be skipped. This order is shown as a tip on the panel.

**The button** (`domain/nextBeat.js`, drawn in the Timeline panel) opens a
panel that shows where the story is now and offers these choices
(`nextBeatOptions`):

- **Play a scene** (or **Play the battle**): rolls a new scene, makes its
  Encounter, and opens the Encounter panel on it. In a game with turns,
  play stays on the same step, so a step can take as many scenes as it
  needs.
- **Sum it up**: asks for one line, adds a scene marked `summarized` with no
  Encounter, and moves on one step.
- **One long scene: <name>**: one scene and Encounter for the rest of a run
  of steps. The scene stores `spansSteps`, and play moves past the last
  step it covers.
- **Move on to the next step**, or **Start Campaign Turn N** at the end of
  a turn.
- **Start Act N** in Acts and Scenes.

**Each game's own loop** is data (`data/storyLoop.js`). For each step it
says whether the step is usually a scene, a battle or a summary; the
suggested choice is marked. It also names runs of steps that read well as
one long scene. For Five Parsecs these are "A few days in port", "Gearing
up for the job", "Moving into position", "Counting the cost" and "The
journey". For Five Leagues they are "Getting ready to set out", "On the
road", "Before the battle" and "After the battle". A game with no entry
(Planetfall) treats every step as a scene. The GM can always pick
something other than the suggestion.

**Scenes carry on naturally.** A new scene keeps the last scene's places
and people until the GM changes them. Its rolled summary becomes the
Encounter's situation. In a game with turns, the Encounter is named after
the step, without the rulebook page references.

**What an Encounter needs** (`encounterReadiness`): scene details (a
situation or site description), a place, and at least one NPC. The
Encounter panel shows this as a checklist under the Encounter's name. A
missing item opens the Composer tab where it is filled in. The Timeline
panel says what the current Encounter still needs before moving on.

**Turn steps happen inside scenes.** A scene played at a step is that step
told as a story: its summary, and so the Encounter's scene details, is
drafted by `narrateSteps` from one written line per step
(`STEP_NARRATION` in `data/storyLoop.js`), one line for each step a long
scene covers. A step with no line, such as one the GM added, gets one made
from its name. Sum up this step starts from the same line. The Timeline
shows each step's own text as a tooltip and lists the steps a long scene
covers.

**Stamping is unchanged.** Everything made here is filed at the act or step
current when the button is pressed, by the store wrapper's
`stampNewStoryItems` (design/adr/story-structure.md).

## Consequences

- The Story card's ▶ New scene and "＋ New Encounter for this step" still
  work; the new button is the guided path through the same records.
- A summed-up scene has no Encounter, so the Timeline shows it as a scene
  only.
- New games get their own loop by adding an entry to `STORY_LOOP`, keyed by
  workflow slot and step id. A test checks that every step id named there
  exists in that game's turn-step list.
