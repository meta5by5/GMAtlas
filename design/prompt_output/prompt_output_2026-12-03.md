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

No new failures: 28 checks pass, and the other 3 already failed before G8. Now I'm saving the work, merging it and deploying to dev.
