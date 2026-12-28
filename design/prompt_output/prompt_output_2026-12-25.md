# Prompts and responses, 2026-12-25

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (11:24)

commit and deploy

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 2. Prompt (11:25)

<pasted_content id="ed24">
Add a mechanic to the Encounter record called Battle Conditions and another for Battle Results where the traits of enemies are listed in text fields for each list. This is to consolidate all combat modifiers from various mechanics presented in the encounter including enemy traits, environment, or other situational modifiers. This list is for manual calculation, but also build calculations that extract combat modifiers that are incorporated into the dice roller. 

This should Do a detailed analysis of PDFs to examine the 5LFB, 5PFH, 5PFH:Compendium and 5PFH:Planetfall for their respective rulesets and update campaign rules to locate all modifiers for encounters, combat, injuries, rewards. 

The dice roller should also incorporate the NPC modifiers that affect combat and armor for hit and damage calculation.

Revise the Party Trackers in Party panel to be on separate lines to the label isn't compressed and unreadable.

For 5LFB profile, add party trackers for Story Points, Adventure Points, Rations, and a count of Quests that are listed in Quests section on Navigator panel. Also make clicking on that Quests counter take the user to the Quests section of the Navigator panel.

Remove the Warband tab in Party Panel since it is handled on the Navigator panel

Add a section under Party Trackers that tracks a list of Friends awarded as Results of encounters.

Analyze the 5LFB rulebook and track all the Encounter Tables and Subtables as Oracles that can be rolled or displayed as lists for manual selection during an encounter. Do this also for 5PFH, 5PFH:Compendium and 5PFH:Planetfall for their respective rulesets and campaigns.
</pasted_content id="ed24">

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (11:27)

Also examined for modifiers should be all the backgrounds which should be tracked during encounters and fields added to the NPC entity record to list the background details and traits.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 4. Prompt (11:31)

Basically everything in the rulebooks that act as modifiers for attributes, combat modifiers, encounter conditions and outcomes and so on should be extracted from the PDFs and cataloged in Oracle tables and glossary lists that link wherever used in forms so users can look up in the wiki or glossary tooltips or open oracles to roll or pick per app design.

#### Response

Everything in your new batch is built. Nothing is committed yet; say "commit and deploy" when you want it out. The 1134 tests pass and the bundle loads.

**Rulebook tables as Oracles.** The app reads all five books from your PDFs: 5LFB, its Compendium, 5PFH, the 5PFH Compendium and Planetfall.
- In the browser test it read 94, 116, 55, 58 and 50 tables.
- Each table is filed by part of play (injuries, rewards, characters, encounters, campaign) and by the book's chapter.
- The Oracle panel has a new Rulebook section: roll a table with its real ranges, or open it and pick a row. Results go to the Journal, or to the Scene Summary when you came from the Navigator.
- About 80% of tables read completely. Ones split across pages or set in side-by-side columns are marked "part of the table" but can still be picked. A few titles come out clumsy.
- Settings → Licenses shows each book's status, with a "Read again" button.

**Glossary.** Every rule that gives a modifier is read into a searchable Glossary with its stat, book, table and page. That covers stat changes ("+1 Savvy"), combat ("-1 to Hit"), encounter rules ("-1 to Seize the Initiative") and outcomes ("+1D6 credits", "-5 to injury rolls"). It includes every background table and the enemy, weapon and armor trait lists the app already had. Terms typed in Battle Conditions rows, NPC traits and background details get a tooltip from it. The NPC's traits and background and the Encounter's Battle Conditions and Results also show on their wiki pages.

**Encounter Battle Conditions and Battle Results**, in the Composer's HOW tab:
- Each row is editable text with modifier badges. A condition says which side it affects; a result says what kind it is.
- **Gather** pulls in the enemies' traits, the party's background details and the place's hazards.
- You can roll a rulebook table straight into either list, or add a rule from the Glossary.
- Totals per side show at the top.
- A "Friend" result can be sent to the Party's Friends.

**Dice roller.** The Combat Tracker adds each figure's own trait and background modifiers plus its side's Battle Conditions:
- To Hit and Combat Skill go on shots; Melee and Combat Skill on melee rolls.
- Damage goes on overcoming Armor and Toughness, and the target's Armor and Toughness changes go on the target.
- The roll card lists each modifier and its source.
- Two limits: background stat increases like "Combat Skill increase" are shown as changes to make on the character sheet and are not added to the dice again. Rules with no number ("only fails Morale on a 1") appear in the Glossary but don't change a roll.

**NPC record.** A new "Background & traits" section:
- one line per background table, each rollable, with "Roll all" for a 5LFB background;
- a traits list with suggestions from the Glossary.

**Party panel:**
- Trackers sit one per line.
- 5LFB adds Story Points, Adventure Points and Rations, plus a Quests count that opens the Navigator's Quests list.
- A new Friends section lists who was won, and from which Encounter.
- The Warband tab is gone.

**Licensing decision you should know about:** I didn't copy table text into the app, because the deployed site is public. The tables are read from your own PDF on your device and stay there. Reading needs the app served over http, not opened as a file. The reasoning is in [design/adr/rulebook-tables.md](design/adr/rulebook-tables.md).

**Bugs the browser tests caught and I fixed:**
- A bundler limit (no renamed imports) stopped the app from loading at all.
- The 5PFH books failed because the library lists each one twice and the first entry points at a missing file; the reader now tries every copy.

### 5. Prompt (14:07)

Include the text and ensure it is locked behind the licensing activation framework where users can access through activation with their own pdfs

#### Response

The table text for all five books now ships with the app, locked. It only opens when the book's license is owned and the GM's own copy of the PDF is on the device. Nothing is committed yet.

**How the lock works:**
- Each book's tables are encrypted in a file under [assets/rulebook-tables/](assets/rulebook-tables/): 5LFB (94 tables), 5LFB Compendium (116), 5PFH (55), 5PFH Compendium (58) and Planetfall (50).
- The key comes from the book itself, either the exact PDF file or the text of its own tables. So someone with the public site or the repo but not the book can't read them. I checked that no table text is readable in the shipped files.
- **License:** a book's tables only appear while its own license is owned. A Compendium needs its own license, not just the core book's. Books without an owned license show as locked in Settings › Licenses.
- **Your PDF:**
  - The exact file GMAtlas was built from unlocks at once, also when the app is opened as a file with no server.
  - Another copy of the same edition (for example, one with a different store watermark) unlocks after it is read once, which needs the app served over http.
  - A copy neither key opens is read directly, as before.
- Importing or loading a book's PDF in Settings › Licenses unlocks its tables straight away, and each book there shows its status with an Unlock button. Tables read before this change switch over to the shipped text once on their own.

**Checks:**
- All 1136 tests pass, including two new ones for the lock and the license gate.
- As a file with no server: the 5LFB tables stayed locked with a message until the PDF was imported, then all 94 unlocked in under a second and rolled into the Journal. No page errors.
- Over http: an old 5PFH record switched to the shipped tables, and Planetfall unlocked. No page errors.

**Limits:**
- The shipped text is produced by the same reader as before, not cleaned by hand. So still about 80% of tables are complete, and some titles are clumsy.
- Unlocking with another copy of the same edition was only tested in Node, with the same PDF reader and parser the browser uses, not in the browser itself.
- After a change to the table reader, the files have to be rebuilt with `node scripts/build-rulebook-locks.mjs`. The reasoning is recorded in [design/adr/rulebook-tables.md](design/adr/rulebook-tables.md).

Say "commit and deploy" when you want it out.

### 6. Prompt (14:39)

commit and deploy

#### Response

This batch is committed as `ee47627` (version 0.182.0), pushed to `main`, and deployed to dev. Tests passed before the commit.

On https://dev.gmatlas.online the app reports 0.182.0. The locked 5LFB tables file loads there, and none of its table text is readable. Production wasn't touched.

### 7. Prompt (22:24)

Move the quests in the Navigator to a dedicated Quests tab on Party panel and the Quests under Party Tracker should change focus to make the Quests tab active (instead of just a message where it is located.) When opening a document in a browser session, do not open it across other browsers logged into the same account looking at the same campaign. Those other sessions may be reviewing other content for the campaign.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 8. Prompt (22:26)

The PDF view on all platforms must offer the search capability and hide the download or save-as option where possible.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 9. Prompt (22:33)

On DOcs list when it says '# documents aren’t on this device yet.' include the list of docs by name with each on a separate line and the list is in a collapseable group. For 5LFB, remove 'Enemy Threat' and 'Enemy 'Plans' from Navigator and Party panels.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 10. Prompt (22:36)

Upon load, scan and update the breadcrumbs to match the timeline and only display the encounters and not the scenes (since it currently links to the encounter anyway and there is no record for scenes.

#### Response

I've made all the changes from your last messages, built and tested. 1137 tests pass, and nothing is committed yet.

**Quests tab.** Quests now have their own tab on the Party panel, next to Party. Outside fantasy campaigns the tab is called Contracts. They're gone from the Navigator, and the Quests count under Party Trackers now switches the panel to that tab.

**Documents stay in the browser that opened them.** Opening a document in one browser no longer opens it in other browsers signed in to the same campaign. The Guide's selected page is kept per browser too.
- Which documents are open, which tab is active and which page each is at no longer sync.
- A browser still running an older build that sends them anyway is ignored.
- The tradeoff: your open documents don't follow you to another device.

**PDF view.** PDFs now open in GMAtlas's own viewer instead of the browser's.
- It has page and zoom controls, and a search box over the whole document.
- Every match is highlighted. Enter and Shift+Enter, or the arrows, step through them, and Ctrl/Cmd+F jumps to the search box.
- There's no download button, and right-click over the pages is blocked, so there's no "Save image as" either.
- It works on desktop and phone, also when the app is opened as a file.
- A PDF the viewer can't open, or any non-PDF document, still opens in the browser's own viewer.
- Two limits: text on the pages can't be selected or copied, and "hide download" only goes so far, because someone can still save the PDF they imported from their own device.

**Docs list.** "N documents aren't on this device yet" is now a button that opens and closes a list of those documents by name, one per line.

**5LFB trackers.** Enemy Threat and Enemy Plans are no longer created as Party trackers. The ones GMAtlas added earlier are removed when the campaign opens, so they're gone from both the Party panel and the Navigator. A tracker you made yourself with one of those names stays. The two campaign-turn steps of the same names are still in the Navigator's turn workflow, since they're rulebook steps. Say if you want those gone too.

**Breadcrumbs.** The header now lists the Timeline's Encounters, the latest 6, each opening its record. Scenes aren't listed. It's worked out from the Timeline every time the page draws, so it matches from the moment a campaign opens. With no Encounters yet, it shows the campaign title.

**Checks:** in headless Edge, both as a file and over http, with no page errors:
- A 236-page rulebook opened at the requested page, and a search for "Gruesome" found and stepped through 15 matches.
- The Quests counter opened the Quests tab.
- The missing-documents list opened and closed.
- The Enemy trackers were removed.
- The breadcrumb showed only the two Encounters.

I recorded the viewer and sync decisions in [design/adr/pdf-viewer.md](design/adr/pdf-viewer.md) and updated the PDF.js note in CLAUDE.md. Say "commit and deploy" when you want it out.

### 11. Prompt (22:44)

Move the options under 'Quick Apply' on Advisor panel to the Generators section of Navigators panel. Then only show the Advisors panel for the Admin user.  Verify that the encounter icons on Hexcrawl open the encounter entity record upon click instead of asking to delete the link. If orphaned, ask to create a record or remove the link.

#### Response

All three changes are done and checked in the browser. 1137 tests pass, and nothing is committed yet.

**Quick Apply moved.** Everything that was under Quick apply on the Advisor is now at the bottom of the Navigator's Generators section, and gone from the Advisor. That's Continue Story, What Happens Next? with its lens picker, Restart Story, the story shift chips and Scene.

**Advisor for admins only.** This was already in place: someone not signed in with an admin role never sees the Advisor's nav button, panel or pinned tab. I closed one remaining gap: a rules profile could assign the Advisor to the Composer or Navigator position, and it showed there for everyone. It now shows only for an admin. In the check, not signed in, no Advisor appeared anywhere.

**Hexcrawl encounter icons.** You were right that clicks could ask to delete the link. That happened whenever the Encounter icon was still selected for placing, and it stays selected after you place one. In that state, clicking a placed icon asked "Remove this encounter icon and unlink its Encounter entity?". Now:
- **Linked icon:** a click always opens its Encounter record, with the placing tool selected or not. In the check, it opened "Wolves on the road", no delete question came up, and the icon stayed.
- **Orphaned icon** (no record, or linking to a deleted record): a click opens the picker with a line saying so, plus "Create New Encounter", "Remove link" and the existing Encounters to pick from.
- Removing an icon is still done from Hex Detail's pencil, then "Remove link".

Say "commit and deploy" when you want this and the earlier batch out.

### 12. Prompt (22:50)

Hexcrawl road creation between two points must be consistently created.

#### Response

Roads between two points are now laid the same way every time. The click logic was copied from the river tool. It could only join borders of one hex or of hexes that touch, it dropped your first click if the second wasn't next to it, and next to a Location it sometimes drew a short stub on the first click.

**How it works now:**
- **Two clicks always make one road.** Click a border, or anywhere in a hex (including on a Location, which no longer opens its record while the Road tool is on). Then click a second point, near or far. The road is laid through every hex on the straight line between them, and each hex's piece meets the next at the shared border.
- **A border start can't double back.** A border belongs to two hexes, so the road starts on whichever side faces where it's going.
- **It carries on from the last point.** A third click extends the road. Clicking the current point again stops it. A hex-centre start shows a marker.
- **No stacking.** Drawing the same road again doesn't add a second copy.
- **A road to an empty hex draws.** It can end in the middle of a hex that has no Location yet, and it will still meet one linked there later.

The logic is in [hexcrawls.js](src/domain/hexcrawls.js) (`hexLine`, `sharedEdge`, `roadPathSegments`, `addHexRoad`). The clicks go through one function, `placeRoadPoint`, in [shell.js](src/ui/shell.js). The river tool is unchanged.

**Checks:**
- **Tests:** 1140 pass, including 3 new road tests.
- **Headless browser** (no errors):
  - hex centre to a Town 3 hexes away gave 4 joined pieces;
  - border to border gave a single piece in the hex between them;
  - a border to a hex 4 steps away gave 4 joined pieces;
  - clicking the Town while the tool was on didn't open its record.

Still uncommitted, along with the rest of this batch. Say when to commit and deploy.

### 13. Prompt (22:55)

When creating a location and selecting new location, populate the type of location description that was selected in the dropdown on the hexcrawl menu into the location entity record title. Ensure the record is saved to maintain the mapping to the location icon on the nhexmap. if the location record is cancelled or deleted, then remove the location icon on the hexmap to avoid an orphan record.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 14. Prompt (22:56)

Hexcrawl panel must allow expanding the panel to 2 or all 3 sections which it used to and seems to have been disabled on the browser.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 15. Prompt (23:11)

From the 'Locations (6 corners)' allow moving an entry from one coner to another by drag drop of the location entry to another corner position that is empty.

#### Response

I've built three of your four requests; the Hexcrawl panel widening I couldn't reproduce. All 1142 tests pass, and a headless browser ran each step with no page errors. None of this is committed yet.

**Naming a new Location from the menu**
- Placing an icon from the **Locations** menu opens the picker with **Create New Location (Town)**. The new record is a Location named after the type you picked ("Town") and tagged with it, and it opens for editing.
- The record is saved and linked to that corner straight away, so clicking the icon opens it.
- **Cancel** takes the just-placed icon off the map.
- **Deleting a record** takes its icon off every hex map. This covers a Location in a hex centre or corner, and an Encounter in a corner. It also applies when an Encounter is deleted from the Timeline.

**One behaviour change to check:** icons from the Locations menu (Monster Lair, Bandits, Hazard, Patrol and the rest) now always get a Location record. Only the separate **Encounter** button still creates an Encounter. I went this way because the menu is labelled Locations and says "Pick a Location". Corners already linked to an Encounter still open it. If you'd rather Lair, Bandits, Hazard and Patrol stay Encounters, I can split the menu that way.

**Moving a corner entry by drag and drop**
- In Hex Detail's **Locations** list, a filled row has a grip handle. Drag it onto an empty row and the icon moves to that corner, along with its linked record.
- A row that's already taken doesn't accept a drop, and entries only move between corners of the same hex.
- This uses mouse drag and drop. I haven't added a touch version for phones.

**Roads** (from your earlier message) work as described before: click two points and the road is laid through every hex between them.

**Widening the Hexcrawl panel: not reproduced.** I tested the widen button in a 1500px and a 1280px window. It took the panel to 2 sections and then to all 3, both in the side panel (with Timeline also open) and when the panel is anchored over the Storyboard. The button is only hidden when the window is 1023px wide or less, which counts as tablet layout. Browser zoom can push a laptop under that: 1920px at 200% gives 960px. Can you tell me what you see? Is the button missing, or does clicking it do nothing? And roughly how wide is your window or zoom level?

### 16. Prompt (23:14)

move the text starting with 'Roll content rolls' on the Dungeon Crawl panel into a tooltip next to the 'Roll Content' button

#### Response

On the Dungeon Crawl panel, the "Roll content rolls 1d6 for each kind below…" text is now a tooltip icon (ⓘ) right after the **Roll content** button. It shows on hover or tap, with the same wording as before. The change is in [drawers/index.js](src/ui/drawers/index.js#L8447).

All 1142 tests pass and the app builds. I haven't opened the panel in a browser to look at it. This is uncommitted, along with the rest of the batch.

### 17. Prompt (23:17)

Move the 'Notes' field above the 'Make a room page' button

#### Response

In the Dungeon Crawl tile details, the **Notes** field is now directly above the **Make a room page** and **Link a Location** buttons. This applies to a single tile and to a merged room.

Notes moved up from near the bottom of the tile details, below Rotation, so it now sits above the secret-doors toggle and Roll content as well. On a merged room it just swapped places with the room-page buttons. On a tile that already has a room page, Notes now sits above the page's link.

All 1142 tests pass and the app builds. I haven't looked at it in a browser. It's uncommitted, along with the rest of the batch.

### 18. Prompt (23:19)

Group the buttons and content into a collapseable section under the header and above the dungeon tiles on teh Dungeon Crawl panel to savve space.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 19. Prompt (23:20)

Move Battlemap below Hex Crawl icons on the right nav.

#### Response

I've made both changes. All 1142 tests pass and the app builds. Both are uncommitted, along with the rest of the batch.

**Dungeon Crawl panel:** the toolbar, the Location and floor-page links, and the floor theme and plan are now grouped under a **Map tools** header above the tiles. Click the header to fold the section away, and it shows the map's name while folded. The tiles and the hints that only appear while you're doing something (merging, placing dressing, the missing-entrance warning) stay outside it, so they're always visible. The folded state lasts until you reload the page, the same as other foldable sections. A headless browser check showed the controls hidden while folded, the tiles still there and the controls back once reopened, with no errors.

**Right nav:** Battlemap now sits below Hexcrawl, so the order is Hexcrawl, Battlemap, Dungeon Crawl. The change is in [shell.js:295](src/ui/shell.js#L295). I didn't look at the nav in a browser.

### 20. Prompt (23:33)

The center link of a hex on Hexcrawl should link to a location while the corners should link to encounters. This is reversed from current design.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 21. Prompt (23:34)

commit and deploy when complete

#### Response

I've changed the Hexcrawl as you chose, then committed and deployed everything; dev now serves version 0.183.0.

**Hexcrawl centre and corners**
- **Locations go in the centre.** Pick a type from the **Locations** menu (Town, Ruins…), then click a hex. A picker opens with **Create New Location (Town)**. The new Location is named and tagged "Town", and the centre shows the Town icon until the Location has a picture of its own. You can also pick an existing Location instead.
- **Cancel leaves nothing behind.** Nothing goes on the map until a Location is created or picked.
- **A hex that already has a Location** opens it instead of adding a second one.
- **Corners are Encounters only.** They come from the **Encounter** button, and Hex Detail's list is now headed "Encounters (6 corners)". Dragging a row to an empty corner still works.
- **Deleting a Location** clears the hex's centre.

All 1143 tests pass. A headless browser check confirmed each step above with no page errors, including that the Encounter button still fills a corner.

**Commit and deploy**
- Commit `2c59514` on `main`, pushed. It holds this whole batch: the PDF viewer, documents opening per browser, the Quests tab, roads, the Hexcrawl and Dungeon Crawl changes and the nav order. The build info is bumped to 0.183.0 and the prompt log is updated.
- The PDF viewer's files load on dev.

The Hexcrawl panel widening is still open: it worked in every case I tried. When you can, tell me whether the widen button is missing or does nothing when clicked, and roughly how wide your window is or what zoom you use.

### 22. Prompt (23:41)

This image shows the Timeline can expand, but not the Hexcrawl panel on a browser

#### Response

I found the cause, and the Hexcrawl panel can now widen to 2 or all 3 sections again. In your campaign, Hexcrawl sits in the Advisor position of the Storyboard, and the Hexcrawl tab in your screenshot is really the Advisor tab showing it. The Advisor tab is a fixed tab that can't be closed or anchored, which is why it has no ✕ or expand icon. The panel then looked for its title-row buttons (＋ New Map, Maximize, Widen) under "Advisor" instead of under "Hexcrawl", so none appeared.

**Fix:** a fixed Storyboard tab (Encounter, Navigator or Advisor) now gets the title-row buttons and width of whatever fills it, in [shell.js](src/ui/shell.js). When Hexcrawl is in the Advisor position, its title row shows ＋ New Map, Maximize and Widen, and Widen takes the panel to 2 sections, then 3. The same applies to Battlemap or Dungeon Crawl in any of those positions.

**Checked:** I put Hexcrawl in the Advisor position in a headless browser. The three buttons appeared, and Widen took the panel from 420px to 917px, with no page errors. All 1143 tests pass.

The tab itself still has no ✕ or expand icon, because the fixed tabs never do. The Widen button in the title row is how to make it wider. If you'd rather this tab could also be anchored to the Storyboard like the Timeline, I can add that.

This fix isn't committed or deployed yet. Say the word and I'll commit it and deploy to dev.

### 23. Prompt (23:46)

The Encounter Protagonist and Antagonist options should include Bestiary as well as NPC lists. When displaying the picker, make two columns (NPC, Bestiary) with existing options and 'create new NPC' and 'Create new Bestiary entry'

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 24. Prompt (23:46)

commit and deploy when done

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 25. Prompt (23:53)

When creating wiki pages for NPCs and players, put the statblock box on left of Basic. In the Basic box above the tags, include all the modifiers and bonuses granted for Character Type, origin, background, skills and gear.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 26. Prompt (23:53)

commit and deploy when done

#### Response

I've committed all three changes as `c7e87a7` (version 0.184.0), pushed it to `main`, and deployed to dev. `https://dev.gmatlas.online` now serves 0.184.0. All 1145 tests pass, and the browser smoke tests showed no page errors.

- **Hexcrawl can expand again.** Your profile puts Hexcrawl in the Advisor's spot on the Storyboard, and that tab wasn't treated as the Hexcrawl panel, so it lost its controls. The head now shows New Map, Maximize and Widen again, and Widen spreads it over 2 or 3 sections.
- **Protagonist and Antagonist pickers now have two columns.** NPC is on the left and Bestiary on the right; the right column is headed "LifeForm" in sci-fi campaigns. Each column lists the existing records and has a "Create New NPC" or "Create New Bestiary entry" button. Picking or creating one adds it to the scene, and a creature already in the scene isn't offered again.
- **Wiki pages for NPCs and creatures:**
  - **Statblock to the left of Basics.** The statblock card comes first. When the panel is at least 720px wide it sits to the left of Basics; on a narrow panel the cards stack, with the statblock on top.
  - **Modifiers above the tags.** Basics now opens with a "Modifiers & bonuses" list. It covers Character Type, Origin traits, Background, Skills (+2 on Proficiency Tests, with what each is used for), armor, shield, helmet, armor and weapon traits, and items. It also includes any number modifiers named in the character's traits and background details.

Two limits on the modifiers list:
- **5LFB only.** Character Type, Origin, Background, Skills and armor exist only for Five Leagues characters. Characters from other rule systems get just the number modifiers from their traits and background details.
- **Weapon traits only show if typed by their book name.** A weapon's traits are found only when its Traits text uses the rulebook name, such as "Parry".

The new list lives in [characterBonuses.js](src/domain/characterBonuses.js), and the card order is set in [wiki.js](src/domain/wiki.js).
