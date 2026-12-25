# Prompts and responses, 2026-12-03

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (16:17)

start G7

#### Response

G7 is done: all five world panels have their new look. It's live on dev (v0.155.0). Nothing is pushed.

## What changed

- **Entities:** each row now shows a picture (or first letter), a name, one line, and its status. On a record, the kind sits above the name, so long names fit on phones.
- **Factions:** each faction has an emblem in its house color, the same color it has on the map. In fantasy, the emblem is a shield. Bars show how it feels about the party. Moves waiting for your OK have the dashed edge and light bulb.
- **Oracle:** the result appears in large text under the table you rolled, with the number you rolled.
- **Guide and wiki:** both use a comfortable reading width, and the Guide's boxes are gone. In fantasy, long pages start with a large first letter.
- **Graph:** names are larger, and factions are squares. Each genre has its own colors.

In fantasy, a completed Encounter's record shows the red wax seal.

## Checks

- **Tests:** all pass on main (1,023) and server (1,034 and 43).
- **Pictures:** I took the usual 72, plus 96 close-ups. In the usual 72, only the campaign name on phones is cut short. In the close-ups, a few long tab names and one phone hint are also cut short.
- **Click-through checks:** I ran 33 on main that apply there, and 32 pass. The other is an old Timeline check that also failed before G7. I reran 7 on the server version, and all pass.
- **Not checked:** a real phone or a screen reader.

## Two small things to know

- On a phone, the small labels on the Graph's lines can overlap. Zooming in spreads them out.
- I saved G7 as one commit, not one per panel as the plan says, because the panels share files.

## Next: G8, maps and art

G8 starts with art for places and terrain, then emblems and placeholder pictures.

Say **"start G8"** when you're ready.

### 2. Prompt (17:06)

start G8

#### Response

G8 is done: GMAtlas now has its own map drawings and art. It's live on dev (v0.156.0). Nothing is pushed.

## What changed

- **Sci-fi surface maps:** each terrain now looks like a planet seen from above. Every terrain except ocean varies from hex to hex.
- **Fantasy maps:** water and ice now have ink drawings. The other terrain looks the same.
- **Places and markers:** drawings replace emoji on hex maps, battle maps, dungeon maps, the sector map and map menus. Ruins, towns, cities and keeps look different in sci-fi and fantasy. Drop-down lists still use emoji, because they can't show drawings.
- **Factions:** a faction without a picture gets an emblem. There are 12 designs per genre, so two factions can share one. Each keeps its own emblem.
- **Entities:** anything without a picture gets a drawing of its kind instead of a letter.
- **Dice results:** six-sided dice have cut corners in sci-fi and carved, rounded edges in fantasy.

## Checks

- **Tests:** all pass on main (1,024) and server (1,035 and 43).
- **Pictures:** I took the usual 72, plus 36 of the new art. In the usual 72, only the campaign name on phones is cut short.
- **Click-through checks:** 28 of 31 pass on main. The other 3 failed the same way before G8. I also ran 7 on the server version, and all pass.
- **Not checked:** a real phone, or how the new dice look in a live roll.

## One thing for you to check

The new art is all original, but **the older fantasy terrain isn't**. It was cut from the two picture sheets you gave me (`map-icons2.jpg` and `map-icons3.jpg`). I didn't check where the older dungeon tiles came from.

Before a public release, please make sure you're allowed to use them. If not, I can draw replacements.

## Next: G9, the final check

G9 tests the whole look: keyboard only, phone, tablet, desktop, large text, motion off and offline.

Say **"start G9"** when you're ready.

### 3. Prompt (18:09)

start G9

#### Response

G9 is done, and so is the whole graphic design plan (G0 to G9). It's live on dev (v0.157.0). Nothing is pushed.

## What changed

- **Keyboard:** links, Graph names and map hexes now work without a mouse. Text boxes no longer trap the Tab key.
- **Names:** every control I checked now has a name a screen reader can say.
- **Touch:** most phone buttons are now at least 44px, a comfortable size for a finger.
- **Large text:** the header and tabs no longer break on a phone when text is double size.

| New key | What it does |
|---|---|
| Delete, on a panel's tab | Closes that panel |
| Shift+Enter, on a panel's tab | Puts the panel over the Storyboard |
| Arrow keys, on a hex map | Move between hexes |
| Enter, on a hex | Same as clicking it |
| Escape, then Tab, in a text box | Leaves the box |
| Ctrl+Enter, on a link you're writing | Opens the link |

## Checks

- **Tests:** all pass on main (1,027) and server (1,038 and 43).
- **Keyboard and offline:** all pass in Microsoft Edge with real key presses. With the network off, GMAtlas still opens with your data. Map pictures you've already seen still show.
- **Double-size text:** no sideways scrolling in either genre. I made a few small spacing fixes after that check and didn't repeat it.
- **Motion off:** the app follows the device's setting.
- **Pictures:** in the usual 72, only the campaign name on phones was cut short, plus one search hint that I then shortened.
- **Click-through checks:** 28 of 31 pass on main. The other 3 failed the same way before G9. All 7 I ran on the server version pass.
- **Not checked:** a real phone, a screen reader, or other browsers.

## What's still limited

- Some phone controls are still under 44px: header buttons, icons in crowded rows, checkboxes and map markers.
- Drawing rivers and roads, linking a place to a hex, and dragging still need a mouse or finger.

## Two things for you

1. **Deleted file:** `assets/Screenshot_20261014_205844_Firefox.jpg` is missing from your folder. I didn't delete it, and I left it out of my commits. Should the deletion be saved, or should I bring the file back?
2. **Older fantasy map art:** before a public release, please check that you're allowed to use it. If not, I can draw replacements.

## Next

Try dev on your phone. If it looks right, the next step is pushing the work, which I'll do only when you say so.

### 4. Prompt (19:55)

leave out of save. draw replacements of fantasy art.

#### Response

The fantasy map art is now all our own drawings. It's live on dev (v0.158.0), and nothing is pushed.

## What changed

- **Fantasy hex maps:** 77 new pen-and-ink drawings, 11 for each kind of land: plains, forest, hills, mountains, desert, swamp and volcanic.
- **Dungeon tiles:** 13 new stone tiles, including one for the entrance.
- **Zoomed-in tiles:** new versions still show hidden rooms, secret doors and colored number boxes. I rewrote the text that explains the boxes.
- **Your saved maps:** painted hexes and placed tiles stay where they are, with new pictures.
- **One bug fixed:** the T-shaped tiles used to show an exit on the wrong side.

## What I removed

- **Old pictures:** all the old land and tile pictures are gone from the app and dev. They remain in the project's git history.
- **Your two source sheets:** `map-icons2.jpg` and `map-icons3.jpg` are now in `requirements/source-art/`. That folder is only on your computer.
- **Your deleted screenshot:** I left that out of the save, as you asked.

## Checks

- All tests pass: 1,028 on main, and 1,039 and 43 on server.
- A new test checks that each dungeon tile's exits match the map rules.
- All 109 land and tile pictures load on dev, and the old ones I tried are gone.
- I looked at the new art in the app at desktop size, in the fantasy look.
- I didn't try it on a phone or rerun the 72 usual pictures.

## Before a public release

The pictures are ours, but the 12 tile layouts and the seven kinds of number box still follow FlexTale's book. Please check that you're allowed to use them.

The old art also stays in git history, so anyone who can see the project's history could still find it.

## Next

Look at the Hexcrawl and Dungeon Crawl panels on dev, and tell me if you want any drawing changed.

### 5. Prompt (20:41)

a finger press and drag on mobile does not move the hexcrawl map. pinch does not zoom. Also, the 44px standard is about 20% too tall for most buttons and should be reduced to save space..

#### Response

I fixed three things that could stop the hex map from moving on a phone, and made phone buttons about 20% shorter. Both changes are on dev (v0.159.0).

**I couldn't make the map problem happen here, so I can't promise it's fixed.** Dragging and pinching already worked in Firefox on this computer with simulated touch. Please try it on your phone.

## Hex map

- **Drag and pinch:** the phone's browser could take over a finger that landed on a map marker. Now the map always gets it. My earlier touch work (G9) caused this one.
- **Press, hold, then drag:** holding could make the phone select text or grab a picture instead. Now it moves the map.
- **Quick second swipe:** the map could redraw during a swipe and stop it. Now it waits until you lift your finger.

## Buttons

- Buttons, tabs, menu rows and drop-downs are now **35px tall** on phones, down from 44px.
- Button widths are the same, so they're still easy to hit.
- The dice button and the icon strip on the right didn't change.
- Two-line rows, like the ones in Entities, are still taller so their text fits.

## Checks

- All tests pass.
- Dragging, hold-then-drag and pinching still work in Firefox with simulated touch.
- The keyboard and offline checks pass.
- At phone size, I measured five panels in both genres, and nothing scrolls sideways.
- Not checked: a real phone. My Edge touch check kept freezing, so I didn't use it for the final check.

Nothing is pushed, and your deleted screenshot is still left out.

## Next

1. Close GMAtlas on your phone and open dev again.
2. Check that Settings → Build says **0.159.0**.
3. Try dragging and pinching the map.

If it still doesn't move, tell me:
- which phone and browser you use
- whether the map stays still, moves a little then stops, or the whole page moves instead

### 6. Prompt (23:19)

doesn't move using firefox on android.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 7. Prompt (23:20)

also the +- buttons do not zoom for the hexcrawl

#### Response

I've put a likely fix for the hex map on dev (version 0.160.0), but I can't promise it works on your phone.

**What I found:** I ran Firefox at phone size here on the copy on dev. Dragging, pinching and the +/− buttons all work. Since the buttons fail on your phone too, I think touch isn't the problem. Your phone probably makes the move but doesn't redraw the map. This panel had the same kind of Firefox-on-Android bug before.

**What I changed:**
- Firefox now draws the map on its own layer, so it should redraw right away when you pan or zoom.
- A zoom number, like **100%**, now sits between − and +.

**What I checked:** all tests pass, and in Firefox at phone size the map still drags and pinches. The zoom number changes with the buttons and with a pinch. I haven't checked a real phone.

**Please try this on your phone:**
1. Close the GMAtlas tab and open dev again.
2. Check that Settings → Build says **0.160.0**.
3. Tap **+** a few times, then try dragging and pinching the map.

If it still fails, tell me whether the **%** number changes when you tap **+**:
- **The number changes but the map doesn't:** your phone isn't redrawing the map. I'll focus on that.
- **The number stays at 100%:** your taps aren't reaching the app, which points to something else.

Nothing is pushed, and your deleted screenshot is still left out of the commits.
