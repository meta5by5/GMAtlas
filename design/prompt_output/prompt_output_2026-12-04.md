# Prompts and responses, 2026-12-04

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (00:19)

doesn't move using firefox on android.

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

### 2. Prompt (16:02)

The pinch zoom and touch drag both use a non-standard approach where you pinch or drag but then need to touch the window again to actually execute the move. Also, sci-fi star chart paths need to be direct lines instead of the wavy curves used for rivers in the fantasy hexmap. Same functionality just different appearance.

#### Response

All four changes are on dev as version 0.162.0. I haven't tried any of them on a real phone.

**Hex map on phones:** your clue (the map moves only on the next touch) pointed to how Firefox on Android hands finger movement to the page. The map now listens for fingers the newer, standard way, called pointer events.
- One finger drags and two fingers pinch, and the map should follow as you move.
- A plain tap on a hex still opens it.
- Checked in Firefox at phone size: drag, pinch and tap all work.

**Star chart routes:** jump routes are now straight lines. Fantasy roads still wander, and both work the same way.

**Hex encounters:**
- Tapping a corner that already has an encounter opens that encounter.
- To change or remove which encounter a corner links to, use the new pencil next to it in the hex details.
- Checked in Firefox: a tap opened the encounter, and the pencil opened the picker.

**The Party:**
- Every campaign now has a faction called **The Party** for the players.
- Other factions' feelings about the players are their feelings about this faction, so it has no standing toward itself.
- It never takes a Faction Turn, and it can't be deleted, but you can rename it.
- Your hand-made "The Party" faction will be merged into it the next time that campaign opens. Its notes, links and history carry over.
- Checked in Firefox: the panel shows no errors, the party is listed, and it has no standing toward itself.
- The design notes are in [party-faction.md](design/adr/party-faction.md).

All tests pass. Nothing is pushed, and your deleted screenshot is still left out of the commits.

**Please try on your phone:**
1. Reload dev and check that Settings → Build says **0.162.0**.
2. Drag and pinch the hex map. Does it now move while your finger moves?
3. Open the campaign where you made "The Party", and check that it now shows only once.

### 3. Prompt (20:23)

Hexcrawl and Dungeon Crawl must resize to cover multiple sections in the same way as Battlemap.

#### Response

The Dungeon Crawl grid grows from 387px to 660px when widened. At that size it fills the screen's height. Next I'll save, merge and put it on dev.
