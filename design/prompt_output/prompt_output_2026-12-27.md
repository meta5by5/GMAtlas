# Prompts and responses, 2026-12-27

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (10:52)

Use the new trait matcher in the Combat Tracker too.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 2. Prompt (10:52)

<pasted_content id="ed24">
A campaign turn is a complete story called a Tale stored as a dropdown when there is more than one turn that loads that given campaign turn into the timeline.

Campaign stages serve as acts per the default app Act-Scene workflow and turn steps link to scenes and scenes are encounter records that can have multiple turnsteps. A stage must have at least one scene. A scene can belong to just one stage. Turnsteps cannot exist apart from a scene (encounter) which cannot exist apart from a stage (act).

The handle currently shown on the scene record in edit mode should allow click-drag reordering the scene within the stage or moving the scene to another stage if it doesn't have turnsteps linked to it. A prompt should state the turnsteps must be reassigned to another scene for the selected scene to move to a different stage.

Only encounters (scenes) are stored as entities, and display assigned turnsteps as goals for the scene. Scenes can involve extra and unrelated roleplay for story development, but the turnsteps must be completed to conclude the scene.

When selecting a turnstep from Navigator, it prompts to attach to active scene or create a new scene. The user should be prompted if that should become the active scene since only one can be active. 

From within the encounter record, the turnsteps should be in a section under the overview shown as separate rows for each turnstep (as seen in the timeline). The details, features, objectives, rewards, opportunities and consequences of a turnstep as described in the rulebook should be displayed as modifiers, mechanics or goals in the encounter under Situation.

The timeline should display Stage instead of Act and Scene for the encounter and associated turnsteps. The current design for displaying scenes should move the encounter description and link to the scene position. The scene description should be the default description for the encounter record as both are created at the same time. If there are existing encounter records unassociated to a scene, prompt the user to select from the list of unassociated encounters or create a new encounter.  The listing of turnsteps should remain under the scene description/link per current design. Though the game changing details of the turnstep are should in the encounter only.
</pasted_content id="ed24">

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (10:55)

commit the changes and then run SAST and code cleanup best practices to streamline the many redesign changes.

#### Response

Committing the Combat Tracker change first:
