# Prompts and responses, 2026-12-15

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (00:15)

When adding a turnstep to timeline, filter out the used turnsteps as options since error message already states it is used. Also, the turnstep must display in the scene entry but now only shows if two turnsteps are selected for the same scene.

#### Response

I fixed both Timeline problems: a turn step another scene already plays no longer appears in a scene's "＋ Add a turn step…" list, and a scene now shows its step even when it plays only one. All 1,114 tests pass, and I checked both fixes in headless Edge with no page errors.

- **Steps already in use:** two parts of the app decided "this step is already used" in different ways. When a scene had been saved with the turn's id and another with only the turn's number, they disagreed about whether the two scenes were in the same turn. So the list offered a step that the clean-up then took back out, and you got the error message instead. Both now use the same check ([storyStructure.js](src/domain/storyStructure.js)). In the browser check, the step Scene 1 already played wasn't offered, and the one I added there dropped out of the list straight after.
- **The step on the scene entry:** the "Covers … step" line used to appear only when a scene played two or more steps. It now appears whenever a scene plays at least one, including a scene that only has the step it was started at ([drawers/index.js](src/ui/drawers/index.js)). The browser check showed "Covers 1 step: Recovery", then "Covers 2 steps" after I added Repairs.

I also added a test for the case where one scene is saved with the turn's id and another with its number. Nothing is committed or deployed yet; say when, and I'll update the version number then too.
