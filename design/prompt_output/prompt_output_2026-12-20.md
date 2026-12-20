# Prompts and responses, 2026-12-20

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (01:02)

Assure the location pin shown under the scene matches what is in the location related to the first encounter related to the scene. The location pin must link to the map location. Revise timeline so the same scene description can only be used once. Remove descriptions for turnsteps such as 'covers two steps' and just display each turnstep assigned on a separate row. Do not display the turnstep dropdown by default. Show a '+' with tooltip for 'add campaign turn step' which would then show the dropdown. Move character type, origin and background to the right of thumbnail for npc entities. Put them in a box that has an edit pencil button and have the fields be readonly by default and presented as labels giving biography of thumbnail

#### Response

All six changes are in. The 1,116 tests pass, and a browser check showed each one working with no page errors. Nothing is committed or deployed yet.

**Timeline**
- **Location pin:** it now shows the Location of the scene's first Encounter (the oldest one). In the check, a scene saved with a different place showed the Encounter's place instead.
- **Pin links to the map:** clicking the place name opens the map with that hex selected. If the Location isn't on any map yet, the link opens its record instead.
- **Each description once:** if two scenes have the same description, only the first shows it; the later one shows just "Scene 2". A logged turn step now says "in Scene N" rather than repeating the scene's description. Renaming a scene in Edit mode to a description another scene already has is refused, with a message naming that scene. Descriptions set elsewhere, such as the Navigator's Scene Summary, aren't checked.
- **Turn steps on their own rows:** "Covers N steps" is gone. Each step the scene plays gets a row, for example "Pre-Battle Steps 1/6 Recovery", with its ⓘ. That also replaces the step name that used to sit beside the scene's date.
- **The dropdown:** a scene now shows only a ＋ with the tooltip "Add campaign turn step". Pressing it shows the list, with a ✕ to cancel, and the list closes again once you pick a step.

**NPC Biography box**
- A "Biography" box now sits to the right of the thumbnail, and the Overview moves below it. It shows Character Type, Origin and Background as plain labels, each with its "?" to open the full text. A Background "?" is new.
- The pencil turns the labels into the usual pickers; the check mark turns them back. Those three fields no longer also appear in the character sheet.
- The box appears only on NPCs with a Five Leagues character sheet, since that's the only ruleset with these fields. Lifeforms and other kinds of record keep the fields in their sheet as before.

Most changes are in [drawers/index.js](src/ui/drawers/index.js), plus [nextBeat.js](src/domain/nextBeat.js) for the location rule and [timelineEdit.js](src/domain/timelineEdit.js) for the repeated-description check. Say when to commit and deploy, and I'll update the version number then.

### 2. Prompt (01:21)

commit and deploy

#### Response

_(no text reply)_
