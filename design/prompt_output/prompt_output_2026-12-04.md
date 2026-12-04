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

I'll finish and ship the three fixes that are done first. "The Party" touches about 50 places, so it needs a few decisions from you before I build it.
