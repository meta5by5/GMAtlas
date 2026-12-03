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

G2 is done: the app has its new fonts and text sizes. It's live on dev (v0.150.0). Nothing is pushed.

## What changed

| | New fonts |
|---|---|
| **Sci-fi** | Inter, plus JetBrains Mono for dice, timers and the Encounter guide text |
| **Fantasy** | Cinzel for titles, Alegreya for text, Alegreya Sans for labels and stats |

- **Offline:** the fonts are stored in the app. Together they take 389KB.
- **Sizes:** seven text sizes replace 56. Symbols drawn on maps keep their own sizes.
- **Reading:** Journal, Guide and Wiki text is bigger, with more space between lines.
- **Phones:** text boxes are 16px, so iPhones shouldn't zoom in when you tap one.
- **Fantasy numbers:** these use Alegreya Sans, because Alegreya's "1" looks like "I".
- **Cursor:** the sci-fi guide's cursor no longer blinks.

## Fixed along the way

- Party stat boxes now grow to fit their names. **Long D&D character sheets take more rows.**
- The "add relationship" menus were too narrow to read.
- Overview text had extra space between letters.
- The right-hand strip is slightly wider (60px, was 52), so "Battlemap" fits.

## Checks

- **Tests:** all pass on main and server. New ones fail if an eighth text size or a missing font appears.
- **Pictures:** in all 72, nothing is cut off. I also took 56 of character sheets. One phone menu, "Add from Items catalog", is still cut short.
- **Click-through checks:** 14 ran with no errors.
- **Not checked:** a real phone, and the Combat Tracker's stat boxes.

## One thing to watch

Right after the deploy, dev failed to send a font 5 times in about 70 tries. About a minute later, 420 tries all worked. I didn't find the cause. If it happens again, you'd see a plain backup font until you reload.

## Next: G3, building blocks

G3 makes buttons, text boxes, menus and dialogs match, including the plain gray and white boxes.

Say **"start G3"** when you're ready.

### 3. Prompt (19:40)

start G3

#### Response

G3 is done: buttons, text boxes, menus and dialogs now match everywhere in the app. It's live on dev (v0.151.0). Nothing is pushed.

## What changed

- **Buttons and fields:** each kind has one look, and it changes when you point at it, reach it with the keyboard, press it, or can't use it.
- **Text boxes:** the plain gray and white ones are gone.
- **Keyboard:** a clear ring shows where you are.
- **Labels:** small labels have squarer corners. The ones you can click have a stronger outline.
- **Tabs:** the open tab has an underline and a soft fill.
- **Phones:** buttons and menu rows are 44px tall, so they're easier to tap. **Some pages scroll more as a result.**
- **Motion:** if your device has animations turned off, GMAtlas now turns off its button and panel animations too. 3D dice still roll.

## Fixed along the way

- Messages could hide behind a dialog.
- The keyboard couldn't reach Import buttons.
- Long checkbox labels broke badly on phones.

## Checks

- **Tests:** all pass on main and server. New ones fail if a block loses one of its looks.
- **Pictures:** 72 screens, with no text cut off and no unthemed boxes. In 56 character sheet pictures, one known Five Leagues phone menu is still cut short.
- **Keyboard ring:** it showed on every control tested. The small ＋/− buttons are skipped on purpose.
- **Click-through checks:** all 13 ran without errors. I ran them before the last small style fixes.
- **Not checked:** a real phone, and how dialogs look on a phone.

## Left for later

- **Small on phones:** labels are 36px, and controls inside rows are smaller. Header buttons wait for G5.
- **Tabs covering panel titles:** G5.
- **"Nothing here yet" messages:** restyled panel by panel in G6 and G7.

To see every block in every state, open [design/blocks.html](design/blocks.html).

## Next: G4, icons

G4 replaces the emoji on buttons with one matching icon set. It also gives icon buttons proper names for screen readers.

Say **"start G4"** when you're ready.

### 4. Prompt (20:11)

start G4

#### Response

G4 is done: one matching set of line icons replaces the emoji on buttons. It's live on dev (v0.152.0). Nothing is pushed.

## What changed

- **Icons:** about 115 drawings from Lucide, a free icon set, are stored in the app, so they work offline.
- **Where:** buttons, tabs, the header, the right-hand strip, Oracle headings and the ⓘ help marks.
- **Color:** icons match the text beside them in both genres.
- **Style:** line ends are square in sci-fi and round in fantasy.
- **Graph:** it has its own icon now. Before, it shared one with Link.
- **Instructions:** tips that said "press 💾" now use words, such as "the Save button".

## What still uses emoji or symbols

- **Drop-down lists:** they can't show drawings.
- **Maps and map menus:** these wait for G8.
- **Text you type:** your emoji stay.
- **Small status shapes:** faction standing still uses ones like ○.
- **Public site:** its menu button keeps its own look.

## Checks

- **Tests:** all pass on main and server. New ones fail if an icon is missing, or if an emoji appears on a button.
- **Emoji scan:** I scanned 12 screens, in both genres and 3 sizes. No emoji were left on buttons, apart from the exceptions above.
- **Pictures:** nothing was cut off in 72 screens. In 56 character sheet pictures, the same Five Leagues phone menu is still cut short.
- **Click-through checks:** all 13 ran. Five failed at first because they looked for the old symbols. I updated them, and they pass.
- **Not checked:** a real phone, a screen reader, and every pop-up and hidden section.

## One thing for later

The arrows that open and close sections are now drawings, so some screen readers may not say "open" or "closed". I'll fix that in G9. Buttons on empty hex corners also have no spoken name yet.

## Next: G5, the frame

G5 tidies the header, right-hand strip, panel titles and tabs. It also fixes two known problems: tabs covering panel titles, and, on phones, the dice button covering the last header button.

Say **"start G5"** when you're ready.

### 5. Prompt (22:17)

start G5

#### Response

G5 is done and live on dev (v0.153.0). Nothing is pushed.

## What changed

- **Open panel:** the header, right-hand strip and tabs now mark it with a fill and a line, not just a color.
- **Panel titles:** sci-fi has a short accent line above. Fantasy has a double ink line below.
- **Tabs:** they no longer cover the panel title, and the open tab always stays in sight.
- **Close button:** it's hidden on panels that can't be closed, such as Encounter on a phone.
- **Header:** no button runs under the dice button anymore. If space is tight, the buttons show only icons, and a long campaign name ends in "…".
- **Dice button:** it's centered in its corner.
- **Phone:** header buttons, tabs and the dice button are now 44px tall, so they're easier to tap.

## Trade-offs on small phones

- **Narrow buttons:** five header buttons have to fit, so they are 34 to 44px wide. The goal was 44px.
- **Short name:** even "New Campaign" shows as "New Ca…" on a 360px phone. Tap it to open the campaign list.
- **Less room:** two rows of tabs are about 25px taller than before.

## Checks

- **Tests:** all pass on main (1,019) and server (1,030 and 43).
- **Widths:** I tested 9 widths from 320 to 1440px, in both genres. Six of them were also tested with a very long campaign name, in fantasy only. I found no overlaps and no sideways scrolling.
- **Pictures:** in all 72 screens, only the campaign name on phones is shortened.
- **Click-through checks:** all 13 pass on main. I reran 5 on server, and they pass.
- **New check:** the picture script now reports if the tabs, title or header overlap.
- **Not checked:** a real phone, a screen reader, or the 56 character sheet pictures. G5 didn't change the sheets themselves.

## Next: G6, the daily panels

G6 covers Navigator, Composer, Advisor, Timeline and Journal. I'll change one panel at a time, so each is easy to check.

Say **"start G6"** when you're ready.

### 6. Prompt (23:07)

start G6

#### Response

G6 is done: all five daily panels have their new look. It's live on dev (v0.154.0). Nothing is pushed.

## What changed

- **Navigator:** it now answers three questions, in order: what is happening, what needs you, and what's next. The Threat, Mystery and other trackers moved to the bottom.
- **Advisor:** suggestions have a dashed edge and a light bulb. In fantasy, most of their text is also italic. A story option gets a solid edge once you check it.
- **Composer:** WHO, WHERE, WHAT, WHY and HOW are now five equal tabs. Lines separate the parts inside each tab, and the dice-roll boxes are full width.
- **Timeline:** you can tell status by shape. A filled dot means active, and a check means complete. In fantasy, the check is a red wax seal.
- **Journal:** entries have no boxes, just wide margins and a thin line between them. In fantasy, long entries start with a large first letter.

The same dashed edge and light bulb also mark wizard rolls and likely faction moves.

## Checks

- **Tests:** all pass on main (1,020) and server (1,031 and 43).
- **Pictures:** I took all 72 usual screens, plus 54 close-ups of these panels. In the usual 72, only the campaign name on phones is shortened.
- **Close-ups:** on a 360px phone, the Story menu and the "New session hook…" hint are cut short.
- **Click-through checks:** the usual 13 pass on main. I reran 6 on the server version, and they pass.
- **Older checks:** three fail (composer, builder and summary) because they still look for the old emoji. They failed the same way before G6. I haven't updated them.
- **Not checked:** a real phone or a screen reader.

## Next: G7, the world panels

G7 covers Entities, Factions, Oracle, Guide and Graph, again one panel at a time.

Say **"start G7"** when you're ready.
