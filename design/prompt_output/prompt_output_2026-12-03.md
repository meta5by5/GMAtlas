# Prompts and responses, 2026-12-03

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (17:17)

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

### 2. Prompt (18:06)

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

### 3. Prompt (19:09)

start G9

#### Response

Nothing new broke. Now I'm saving the work without your deleted screenshot, merging it, and putting it on dev.
