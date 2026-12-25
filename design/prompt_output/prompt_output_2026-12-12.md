# Prompts and responses, 2026-12-12

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (16:50)

Do not assign the same turn step in a campaign step to more than one scene. Allow reassignment if the scene or turn-step is deleted manually. Do not allow reassignment or moving of a turn-step to another campaign turn.

#### Response

I've made the three changes. All 1,094 tests pass, and the earlier browser check still shows two logged steps joining one scene with no page errors. Nothing is committed or deployed yet.

**One scene per turn step**
- Within a Campaign Turn, a turn step can belong to only one scene. If you log a step that a scene already has, it stays with that scene, even when you're playing a later scene.
- If two scenes ever claim the same step, the earlier scene keeps it and the later one drops it. This check runs after every change.
- You can still play more scenes while on a step that already has its scene, for roleplay or downtime. Those extra scenes don't claim the step.
- A scene that has been set aside, when you retell the story from an earlier Encounter, doesn't keep hold of its steps.

**Reassignment only after a manual delete**
- **Deleting the scene** frees its turn steps. The step can then go into another scene of the same turn, either with Move to › that scene on the Timeline or by logging it again.
- **Deleting the logged turn step** means its scene no longer holds that step.
- Otherwise a step can't be moved to a different scene.

**No moving to another Campaign Turn**
- A turn step can't be moved to another Campaign Turn, or out into an Act.
- A scene that plays turn steps can't leave its turn either, since that would carry the steps with it.
- Both can still be moved around within their own turn. Moving a scene within its turn doesn't change which steps it plays.
- The Timeline's Move to list now offers only the moves that are allowed. Dragging something to a place it can't go shows "Can't move that there: a turn step stays in its Campaign Turn and in one scene" instead of "Moved".
- I couldn't check the edit-mode menu in the browser, because the test campaign only had one turn. Unit tests cover these rules.

**Where it is in the code**
- The rules are in [storyStructure.js](src/domain/storyStructure.js), [timelineEdit.js](src/domain/timelineEdit.js) and [nextBeat.js](src/domain/nextBeat.js). The Move to list is in [drawers/index.js](src/ui/drawers/index.js), and the messages are in [shell.js](src/ui/shell.js).
- One old test moved a turn step into another turn. I rewrote it to check that this is now refused, and added tests for the new rules.
- [what-happens-next.md](design/adr/what-happens-next.md) used to say a step could take any number of scenes; it now describes the one-scene rule.

Do you want me to commit and deploy this together with the wiki editing change?

### 2. Prompt (18:03)

commit and deploy

#### Response

Both changes are committed as `1415198`, pushed to `main`, and live on dev: https://dev.gmatlas.online is now serving version 0.172.0.

- **Wiki editing:** clicking Edit on a wiki page now opens the record's form inside the wiki. Your changes save to the record, and you stay in the wiki until you choose to go back to the campaign.
- **Turn steps:** a turn step can belong to only one scene, and it can't move to another Campaign Turn. It can go into a different scene of the same turn only after you delete the scene or the logged step.

All 1,094 tests pass. I updated the version number and changelog in `buildInfo.js`, and left the deleted screenshot out of the commit, as before. Production hasn't been touched.
