# Prompts and responses, 2026-12-20

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (00:02)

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

### 2. Prompt (00:21)

commit and deploy

#### Response

The Timeline and NPC Biography changes are committed as `0f59c4d` (version 0.178.0), pushed to `main` and deployed; dev is now serving 0.178.0.

- **Tests:** all 1,116 passed just before the commit.
- **Prompt log:** the 12-14, 12-15 and 12-20 day files are updated and included in the commit.
- **Also in this commit:** the 12-15 fix for the "Add a turn step" list, which hadn't been committed yet.

Production is untouched, and your deleted `assets/Screenshot_20261014_205844_Firefox.jpg` is still left out.

### 3. Prompt (17:36)

on timeline add option under 'Playa scene at this step' to 'create an encounter for these steps' for the current scene and put the turnsteps for that scene under the encounter. If there are multiple turnsteps for the scene, then add ability to reassign the turnstep to another encounter or create a separate encounter for the turnstep.

#### Response

You can now give a scene's turn steps their own Encounter from the Timeline, and move a step between Encounters. 1,117 tests pass and I checked it in headless Edge with no page errors. Nothing is committed or deployed yet.

- **New choice:** under "What happens next…", "Create an Encounter for these steps" now sits right under "Play a scene at this step". It shows only while the scene being played has steps no Encounter holds yet. It makes one Encounter in that scene, named after the steps (for example "Recovery & Repairs"), and opens it to fill in.
- **Steps under the Encounter:** the Timeline now shows each step in its own row under the Encounter that plays it. Steps no Encounter has yet stay under the scene.
- **Reassigning:** when a scene plays more than one step, each step row has a "Move to…" list. It offers the scene's other Encounters and "A new Encounter for this step".

In the check, I put two steps in Scene 1 and used the new choice, and both steps moved under "Recovery & Repairs". I then moved Repairs to the existing "Ambush" Encounter, then gave it a new Encounter of its own.

**Things to know:**
- Making a new Encounter, either way, replaces whatever is unsaved in the Encounter Composer, as "Play a scene" does. It asks first if there's something unsaved.
- I put the new choice in the "What happens next…" list at the bottom of the Timeline, which is where "Play a scene at this step" lives.

The new rules are in [nextBeat.js](src/domain/nextBeat.js); the Timeline rows are in [drawers/index.js](src/ui/drawers/index.js). Say when to commit and deploy.

### 4. Prompt (17:51)

Display the turn steps as the title first (in bold) then the name of the turnstep then the tooltip... such as <b>Local Events</b> - Preparation Stage 1/7 (i)

#### Response

Turn step rows on the Timeline now read as you described: the step's name in bold, a dash, where it sits in its list, then the ⓘ tooltip. For example: **Repairs** - Pre-Battle Steps 2/6 ⓘ. The "Move to…" list still comes after them.

The 1,117 tests pass, and the browser check shows the new order. The change is in [drawers/index.js](src/ui/drawers/index.js). Still not committed or deployed; say when.

### 5. Prompt (17:58)

Add button on Encounter entity with options to 'active', 'inactive' and 'complete' to conclude encounter. This would be tied to the current label shown on timeline for 'active' listed after the encounter title. Only have one encounter on timeline be active. Others are complete or inactive. Replace the box description that appear to be a button that already shows this state on the encounter row in Timeline with icons suitable for each state. However the 'active'/'inactive' is calculated should be manageable from the encounter entity record.

#### Response

The Encounter record now has a Status switch with Active, Inactive and Complete, and only one Encounter can be Active at a time. On the Timeline, the status boxes after each Encounter's name are now icons. The 1,118 tests pass and the browser check had no page errors. Nothing is committed or deployed yet.

- **Status switch on the record:** it sits above the Encounter's form, showing the current state. Making one Encounter Active sets whichever was Active before to Inactive, and the message says so ("Active. Heist set aside as Inactive"). The status picker inside the Composer stays and does the same thing.
- **One Active at a time:** this is checked on every save. If two end up Active, one stays Active and the other becomes Inactive. The one kept is the Encounter open in the Composer, or failing that the newest.
- **Timeline icons:** ▶ for Active (in the accent colour), ⏸ for Inactive, and a circled check for Complete, each with a tooltip.

In the browser check, two Encounters both started as Active, and the older one was set aside straight away. Making it Active from its record set the other aside, and marking it Complete changed its Timeline icon to the check.

**Decisions for you:**
- **What happens to existing campaigns:** the first save after this will set aside every Active Encounter but one. Campaign Turn and act records are left alone.
- **Reopening from the Timeline:** pressing a Complete or Inactive icon still reopens that Encounter to continue the story from it, as the old box did. It's now a plain icon rather than a box. If you'd rather it did nothing, say so.

The rules are in [encounters.js](src/domain/encounters.js); the switch and icons are in [drawers/index.js](src/ui/drawers/index.js). Say when to commit and deploy.

### 6. Prompt (19:13)

commit and deploy

#### Response

I committed version 0.179.0 as `3fddddf`, pushed it to `main` and deployed it to dev; https://dev.gmatlas.online is now serving 0.179.0. All 1,118 tests passed before the commit. Production wasn't touched.

The commit covers the three changes since 0.178.0:
- **Encounters for turn steps:** the "Create an Encounter for these steps" option, the turn steps shown under their Encounter, and the list on each step to move it to another Encounter or a new one.
- **Step row format:** each row reads as the step's title in bold, then the group and its number, then the tooltip.
- **Encounter status:** the Active / Inactive / Complete switch on the Encounter record, only one Encounter Active at a time, and icons in place of the status boxes on the Timeline.

The prompt log for today is included in the commit. The deleted screenshot in `assets/` was left out of it, as before.

### 7. Prompt (21:42)

Leave out and forget the deleted file

#### Response

I won't bring the deleted screenshot up again. It will stay out of every commit without comment, here and in later sessions, since I've saved that to memory. The file itself is left as it is: still deleted on your computer, and not restored.

### 8. Prompt (21:54)

The move dropdown for turnsteps should just show in edit mode.

#### Response

The "Move to…" list on turn steps now only shows in the Timeline's edit mode. Outside edit mode each step is just its row: the title in bold, then its group and number, then the tooltip.

The tests pass. In a browser check, a scene with two steps showed no move lists until I pressed Edit, then one on each step. Moving a step to another Encounter and to a new Encounter both still worked in edit mode, with no page errors.

The change is one line in [drawers/index.js](src/ui/drawers/index.js#L5682). It isn't committed or deployed; say when you want that.

### 9. Prompt (22:00)

In screenshot the location pin pulls from somewhere but as a location it should relate to the location of the encounter. If it is generated elsewhere, then that should prepopulate the location of the encounter which should sync and update the originating location info if edited as it is connected to the encounter. There cannot be a scene location separate from the encounter

#### Response

A scene no longer has a location of its own. The pin under a scene on the Timeline now shows its first Encounter's Locations and site description, nothing else.

I didn't see the screenshot. I'm assuming the stray pin text was the scene's own saved place, which comes from WHERE's site description when the scene was made.

- **Fills in the Encounter once:** when a scene already has a place (WHERE's Locations or its description) and its first Encounter has none, those fill in the Encounter's empty Location and site description. This happens once per Encounter. If you later clear the Encounter's location, it stays cleared.
- **Then the scene follows the Encounter:** on every save the scene copies the Encounter's Locations and place text. Editing the Encounter's location updates the scene and its pin.
- **Exception while you're working in the Composer:** if the Composer holds a different Encounter, or an unsaved one, the scene it's working in is left alone.
- **Scenes with no Encounter:** they still show their own place until an Encounter is made. Then it moves into that Encounter. If you'd rather such scenes show no pin at all, I can change that.

The 1,119 tests pass, including a new one for this, and the browser check had no page errors. A scene with "A smoky dockside bar" at Dockside filled in its empty Encounter: Location Dockside plus a "takes place at" link, and that site description. The pin read "Dockside · A smoky dockside bar". Changing the Encounter to The Spire / "Top of the spire" changed both the scene and the pin to match, and the Encounter record showed the new text.

The rules are in [encounters.js](src/domain/encounters.js) (`sceneLocationsFromEncounters`), and the decision is written up in [composer-encounters-and-panels.md](design/adr/composer-encounters-and-panels.md). This and the edit-mode-only Move list are both uncommitted and not deployed; say when you want that.

### 10. Prompt (23:10)

Commit and push when done

#### Response

I committed version 0.180.0 as `2d20dc5` and pushed it to `main`; all 1,119 tests passed first. It isn't deployed to dev, since you asked only for commit and push.

The commit has both changes since the last deploy:
- **Scene location:** a scene's location now comes from its first Encounter.
- **Move to… list:** a turn step's "Move to…" list shows only in the Timeline's edit mode.

It also includes the updated build notes, the decision record and today's prompt log.
