# Prompts and responses, 2026-12-02

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (00:17)

start G1

#### Response

G1 is done: both genres have their new colors. It's live on dev (v0.149.0). Nothing is pushed.

## What changed

| | Before | Now |
|---|---|---|
| **Sci-fi** | Navy blue | Dark gray, with light blue and amber |
| **Fantasy** | Brown parchment | Cleaner paper, dark ink, deep red |

- **Text is easier to read:** every main text color now passes the standard readability test on every background, in both genres.
- **Text boxes:** most have a clearer edge.
- **Lists:** the row you point at and the row you select each have their own color.
- **Stars:** in sci-fi, they moved from behind your work to the start screen. Star charts stay black.
- **Links:** plain links now match the genre instead of showing browser blue.

Both color bugs from G0 are fixed: the navy hexes and the blue guide link.

Maps, the dice picture and PDF pages keep their own colors on purpose.

## Checks

- **Tests:** all pass on main and server. New ones will fail if a color becomes hard to read, or if someone adds a fixed color where it doesn't belong.
- **Pictures:** I retook all 72. Every screen opened, with no errors and no sideways scrolling. I looked closely at four desktop screens in each genre.
- **Click-through checks:** I ran 12, and 11 pass. The other tests Five Leagues weapons without owning the license, so it can't find the button it needs. It gave no result before G1 either.
- **Not checked:** I haven't seen it on a real phone.

## Still to come

- A few text boxes are still plain gray or white (G3).
- Open tabs can cover a panel's title (G5).
- The last phone header button still sits under the dice (G5).

## Next: G2, fonts

G2 replaces the hard-to-read fantasy fonts with Cinzel and Alegreya, adds new sci-fi fonts, and cuts 56 text sizes down to seven.

Say **"start G2"** when you're ready.

### 2. Prompt (16:00)

start G2

#### Response

Everything fits and reads well. Next: commit, merge to server, and deploy to dev.
