# Prompts and responses, 2026-12-06

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (14:31)

allow zoom in & out from 25% - 250% for dungeon crawl and make the window fit the size of the DM's map tile. Also make every tile have the various random encounter optiosn since some have them and some appear not to. Also, increase the chance from 6 to 5-6for encounters, obstacles and traps. Also add oracle options for each of the content options with a robust set of options for each. Use the NPCs list for Encounters and follow the rulset guidance for encounter selection.

#### Response

All four changes are done and live on dev as version 0.167.0.

**Zoom**
- The zoomed tile now goes from 25% to 250%, in steps of 25%.
- The window always matches the tile's size. Below 100% it shrinks with the tile, so there's no empty space around it. Above 100% the tile scrolls inside it.

**Every tile has every kind of content**
- Before, small tiles like halls and dead ends had only 2 or 3 squares for each kind. A second roll above that meant "not here", so some kinds seemed to be missing.
- Now every tile has six squares for each of the seven kinds. That includes the Entrance and the cave and forest tile sets, which had no Roll button before.
- Small tiles don't have room for 42 separate squares, so two kinds can share a square. When that happens, their dots sit side by side.

**Better odds**
- Obstacles, traps and encounters now show up on a 5 or 6. The other kinds still need a 6.
- The list shows each kind's odds, for example "Traps (5 or 6)".

**Oracle lines for each kind**
- When a kind shows up, the oracle also rolls what it is. For example:
  - Trap: "Trigger: touching a glowing rune. Effect: poison gas hisses from the floor."
  - Reward: "silver candlesticks and a holy symbol. The catch: it is cursed or haunted."
- Each kind has two tables of 12 to 20 entries, all in our own words.
- You can also roll them by hand under **Oracles → Dungeon Content**, in every genre.

**Encounters use your NPCs**
- An encounter picks one of your NPCs. If the map is linked to a place, NPCs at that place come first. The NPC's name is a link to their page.
- It only falls back to a "Who" table (rats, goblins, a ghost and so on) if the campaign has no NPCs.
- It then adds the rolls for the game you're playing:
  - **Shadowdark:** reaction and distance.
  - **D&D 5e:** attitude and distance in feet.
  - **Traveller:** reaction.
  - **Starforged and Ironsworn:** rank and stance.
  - **Five Leagues and Five Parsecs:** a note to play it as a battle using the rulebook's enemy tables.
  - **Any other game:** a general reaction and distance roll.

**Where the encounter rolls are my own:** Some of these rolls aren't in the books. These are 5e's attitude roll, the Starforged and Ironsworn rank and stance rolls, and a simplified Traveller reaction table. Each one says so on screen. I didn't make up rolls for Five Leagues or Five Parsecs, because I don't know those books' encounter rules well enough. Tell me if you want any of these changed to match the books exactly.

**What I checked**
- All tests pass: 1,041 on main, plus 1,052 and the 43 server tests on the server branch. The new tests cover the six squares, the odds, the oracle lines, picking an NPC and the game-specific rolls.
- In Firefox, zoom went 25% to 250% and back, and the window matched the tile each time. Dots showed on both views, your NPC appeared as a link, and there were no errors.
- My test campaign is set up for Ironsworn, so Firefox only showed the Ironsworn rolls. The Shadowdark rolls are checked by a test, not on screen.

**Not checked:** a real phone.

**Something I noticed but didn't change:** after you name a new dungeon map, the box that offers to link it to a place says "Search NPCs…", even though it lists places. That was already there before this change.

Nothing is pushed, and your deleted screenshot is still left out of the commits.

### 2. Prompt (15:12)

revise to use oracle buttons that roll (or re-roll) and give option to add to journal. Also, update the standard button height to reduce the top and bottom padding so the button is 25% shorter (I think 44px is standard, so go with 32px).

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (15:15)

Revise the GM dungeon tile view to have the frame resize with the image size up to the width of 1080px for every large monitors. Then when zooming, the image frame will resize and not require scrolling up to the 1080px. then when the image is larger than the frame, allow click and drag to reposition the picture.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 4. Prompt (15:16)

If possible, allow moving the entire dungeoncrawl frame to a separate window that is still connected to the main browser for accessing images, oracles, etc.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 5. Prompt (15:19)

wherever rrows have icons for edit, resize, close or whatever, group close instead of spread them evenly across the row. Also, on Party panel, update the 5LFB statblocksto just say "Combat" and "Tough" for 'cobat skill' and 'toughness' accordingly. also narrow the left and right padding so all six fields fit on one row.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 6. Prompt (15:20)

update the combat roll targets to follow the gamesystem rules and present results for usecases where options for cover and distance are a factor.

#### Response

Everything you asked for is built and live on dev as version 0.168.0, except the icon rows, which I couldn't find. More on that at the end.

**Dungeon content oracle buttons**
- Each oracle line under a rolled kind is now a button with a die on it. Press it to roll just that line again. For example, a trap's "Effect" changes but its "Trigger" stays.
- Each kind that's on the tile has an **Add [kind] to Journal** button. The Journal entry looks like "Deep, tile (3,2): Traps" followed by its lines.
- Checked in Firefox: re-rolling one line works, and the Journal entry was added.

**Shorter buttons**
- The standard button is now 32px tall.
- On a phone it was actually 35px, not 44px. The 44px size is only the dice button, which I left alone. So the change is a little smaller than the 25% you expected.
- Small buttons that were 29px on a desktop stay the same.

**GM tile frame**
- The frame now matches the picture's size: 432px at 100%, up to 1080px at 250%, with no scrolling.
- If the panel is narrower than the picture, the frame stops at the panel's width.
- Once the picture is bigger than the frame, click and drag (or drag with a finger) to move it. A drag never drops a dressing icon by accident.
- The frame is also capped at 85% of the screen's height. On a 900px-tall screen, 200% and 250% need a little up-and-down dragging.

**Dungeon Crawl in its own window**
- A new button in the Dungeon Crawl toolbar (a box with an arrow) opens it in a separate window. That window is the whole app, so images, oracles, NPCs and the dice all work there, but it shows only the Dungeon Crawl panel.
- The two windows stay linked: anything saved in one shows up in the other.
- Clicking an NPC in the new window opens it in the main window.
- Checked in Firefox: a roll in the new window showed up in the main one, and a note typed in the main window showed up in the new one.
- If your browser blocks pop-ups, the app tells you to allow them for this page.

**Party panel**
- Five Leagues stats now read **Combat** and **Tough**.
- The boxes have less padding on the sides so all six fit on one row. I didn't check this on screen, because my test campaign has no Five Leagues characters.

**Combat rolls**
- A ranged attack now shows the same roll against all three of the rulebook's range and cover cases: within 6" in the open (3+), in range in the open (5+), and in range behind cover (6+). Each shows Hit or Miss, and the case you picked is marked.
- New **Shooter moved this round** option. The rules only add Combat Skill when the shooter stayed still; before, the app always assumed that.
- A natural 1 still misses in every case.
- Melee already follows the book's exchange rules, so I didn't change it.
- A test covers this, but I didn't check it on screen, because it needs a Five Leagues fight set up.

**Tests:** all pass: 1,044 on main, plus 1,055 and the 43 server tests on the server branch. Nothing is pushed, and your deleted screenshot is still left out of the commits.

**Your icon-row request.** I had Firefox open every panel and measure the gaps between neighboring icon buttons. It found only two rows with a wide gap:
- the Party panel's tab row, where the add button sits at the far right;
- the Battlemap section title, where the help icon sits at the far right.

Neither looks like "spread evenly across the row". Which panel shows it, and is it on your phone or your computer? A screenshot would be easiest.
