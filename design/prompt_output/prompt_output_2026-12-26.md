# Prompts and responses, 2026-12-26

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (00:11)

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

### 2. Prompt (00:14)

move the text starting with 'Roll content rolls' on the Dungeon Crawl panel into a tooltip next to the 'Roll Content' button

#### Response

On the Dungeon Crawl panel, the "Roll content rolls 1d6 for each kind below…" text is now a tooltip icon (ⓘ) right after the **Roll content** button. It shows on hover or tap, with the same wording as before. The change is in [drawers/index.js](src/ui/drawers/index.js#L8447).

All 1142 tests pass and the app builds. I haven't opened the panel in a browser to look at it. This is uncommitted, along with the rest of the batch.

### 3. Prompt (00:17)

Move the 'Notes' field above the 'Make a room page' button

#### Response

In the Dungeon Crawl tile details, the **Notes** field is now directly above the **Make a room page** and **Link a Location** buttons. This applies to a single tile and to a merged room.

Notes moved up from near the bottom of the tile details, below Rotation, so it now sits above the secret-doors toggle and Roll content as well. On a merged room it just swapped places with the room-page buttons. On a tile that already has a room page, Notes now sits above the page's link.

All 1142 tests pass and the app builds. I haven't looked at it in a browser. It's uncommitted, along with the rest of the batch.

### 4. Prompt (00:19)

Group the buttons and content into a collapseable section under the header and above the dungeon tiles on teh Dungeon Crawl panel to savve space.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 5. Prompt (00:20)

Move Battlemap below Hex Crawl icons on the right nav.

#### Response

I've made both changes. All 1142 tests pass and the app builds. Both are uncommitted, along with the rest of the batch.

**Dungeon Crawl panel:** the toolbar, the Location and floor-page links, and the floor theme and plan are now grouped under a **Map tools** header above the tiles. Click the header to fold the section away, and it shows the map's name while folded. The tiles and the hints that only appear while you're doing something (merging, placing dressing, the missing-entrance warning) stay outside it, so they're always visible. The folded state lasts until you reload the page, the same as other foldable sections. A headless browser check showed the controls hidden while folded, the tiles still there and the controls back once reopened, with no errors.

**Right nav:** Battlemap now sits below Hexcrawl, so the order is Hexcrawl, Battlemap, Dungeon Crawl. The change is in [shell.js:295](src/ui/shell.js#L295). I didn't look at the nav in a browser.

### 6. Prompt (00:33)

The center link of a hex on Hexcrawl should link to a location while the corners should link to encounters. This is reversed from current design.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 7. Prompt (00:34)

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

### 8. Prompt (00:41)

This image shows the Timeline can expand, but not the Hexcrawl panel on a browser

#### Response

I found the cause, and the Hexcrawl panel can now widen to 2 or all 3 sections again. In your campaign, Hexcrawl sits in the Advisor position of the Storyboard, and the Hexcrawl tab in your screenshot is really the Advisor tab showing it. The Advisor tab is a fixed tab that can't be closed or anchored, which is why it has no ✕ or expand icon. The panel then looked for its title-row buttons (＋ New Map, Maximize, Widen) under "Advisor" instead of under "Hexcrawl", so none appeared.

**Fix:** a fixed Storyboard tab (Encounter, Navigator or Advisor) now gets the title-row buttons and width of whatever fills it, in [shell.js](src/ui/shell.js). When Hexcrawl is in the Advisor position, its title row shows ＋ New Map, Maximize and Widen, and Widen takes the panel to 2 sections, then 3. The same applies to Battlemap or Dungeon Crawl in any of those positions.

**Checked:** I put Hexcrawl in the Advisor position in a headless browser. The three buttons appeared, and Widen took the panel from 420px to 917px, with no page errors. All 1143 tests pass.

The tab itself still has no ✕ or expand icon, because the fixed tabs never do. The Widen button in the title row is how to make it wider. If you'd rather this tab could also be anchored to the Storyboard like the Timeline, I can add that.

This fix isn't committed or deployed yet. Say the word and I'll commit it and deploy to dev.

### 9. Prompt (00:46)

The Encounter Protagonist and Antagonist options should include Bestiary as well as NPC lists. When displaying the picker, make two columns (NPC, Bestiary) with existing options and 'create new NPC' and 'Create new Bestiary entry'

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 10. Prompt (00:46)

commit and deploy when done

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 11. Prompt (00:53)

When creating wiki pages for NPCs and players, put the statblock box on left of Basic. In the Basic box above the tags, include all the modifiers and bonuses granted for Character Type, origin, background, skills and gear.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 12. Prompt (00:53)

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

### 13. Prompt (17:23)

Show weapon traits even when typed lowercase or abbreviated

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 14. Prompt (17:23)

commit and deploy when done

#### Response

The wiki page now finds a weapon's traits however they're typed. I committed it as `1fcc767` (version 0.185.0), pushed it to `main` and deployed to dev, which now serves 0.185.0. All 1146 tests pass.

Lowercase already worked, because the old check ignored case. What was missing was abbreviations. The Traits text is now read one entry at a time, split on commas, semicolons or slashes. Each entry is matched like this:

| Typed | Finds |
|---|---|
| `parry`, `PARRY` | Parry |
| `Ltd Ammo`, `lim. ammunition`, `LA` | Limited Ammunition |
| `Bal.` | Balanced |
| `qk` | Quick |
| `Fey St`, `fey`, `fs` | Fey Steel |
| `ctr atk`, `CA` | Counter Attack |

Two behaviours to know about:
- **Unclear abbreviations show nothing.** `bl` could be Bulky or Balanced, so it matches neither.
- **Trait names inside other words no longer count.** `quickdraw` used to show Quick; it doesn't now.

The new matcher, `matchFiveLeaguesWeaponTraits`, is in [fiveLeagues.js](src/domain/fiveLeagues.js). The Combat Tracker's automatic Parry and Counter Attack detection still uses its own simpler check, which ignores case but doesn't understand abbreviations. Switching it to the new matcher is a small change if you want abbreviations to count in combat too.

### 15. Prompt (19:11)

commit and deploy when done

#### Response

The weapon-trait change was already committed and deployed last turn: dev serves 0.185.0. The only thing left was the updated prompt log, which I've now committed as `96db584` and pushed to `main`. No code changed in that commit, so I didn't deploy to dev again.
