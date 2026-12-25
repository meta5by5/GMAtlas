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

_(no text reply)_
