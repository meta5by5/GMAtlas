# GMAtlas Graphic Design Spec and Roadmap

**Status:** G0 (2026-12-01), G1 to G9 (2026-12-03) and the star chart art
are built.
**Source:** `requirements/css-initial-concept.md` (the "concept"). It covers
sci-fi only. The fantasy half is new, built on the same rules.
**Scope:** how GMAtlas looks. It changes no features, saved data, navigation
or file formats.

## 1. The goal

GMAtlas should feel like **one product with two settings**:

- **Sci-fi: the operations center.** A calm, dark control room. Sharp labels,
  clear status, nothing flashing without a reason.
- **Fantasy: the chronicler's desk.** Good paper, dark ink, a wax seal. It
  reads like a well-made book, not a costume.

Both share the same layout, spacing, buttons and behavior. Only the
"materials" change: color, type, texture and icons. A GM who learns one
setting already knows the other.

**The test for every design choice:** does it help a GM find or understand
something faster? If not, leave it out.

## 2. Where we are today

Measured from the code on 2026-12-01.

| What | Today | Why it matters |
|---|---|---|
| Font sizes in `cockpit.css` | 56 different values | Nothing lines up; levels look alike |
| Stacking levels (z-index) | 18 different values | Popups can land under other things |
| Fixed colors in `cockpit.css` | 84 (48 hex, 36 rgb) | They ignore the genre (fixed in G1) |
| Keyboard focus styles | 5, while 6 rules remove the browser's outline | Keyboard users lose their place |
| Emoji and symbols used as icons | 82 kinds, 611 places | They look different on every device |
| Inline styles in the UI code | 43 (9 are fixed) | The fixed ones can't be themed |
| Sci-fi theme file | 49 lines | Only a starfield and one font |
| Fantasy theme file | 154 lines | A full look, with many one-off fixes |

Problems you can see today:

- **Fantasy warnings are hard to read.** Warning text scores 2.4 to 4.1 for
  contrast. Normal text needs 4.5.
- **Lancelot is hard to read.** The theme already swaps it out for labels,
  numbers and hints.
- **One color was missing** (fixed in G0). `--bg-main` was used but never
  defined, so one Five Leagues info button had the wrong text color.

## 3. What we keep, change and leave out of the concept

| Concept says | Decision | Reason |
|---|---|---|
| Dark graphite, cyan and amber | **Keep** | Calm and distinctive |
| 4px spacing, small corners, thin borders | **Keep** | Fits a dense tool |
| Color only when it means something | **Keep**, in both genres | Stops rainbow screens |
| Muted text `#727E8B` | **Change** to `#98A4B0` | Scores 3.96 on panels; needs 4.5 |
| Danger `#D77878` | **Change** to `#E48A8A` | Too dim on hover and selected rows |
| Border `#303840` around inputs | **Change**: inputs get a lighter border | Scores 1.38; an input's edge needs 3.0 |
| Body text 13px | **Change**: 14px, and 16px inputs on phones | Easier to read; under 16px, iPhones zoom in when you tap a field |
| Inter and JetBrains Mono | **Keep**, stored in the app | It must work offline, so no web fonts |
| Lucide icons | **Keep**, as drawings copied into the app | Free license; no library to install |
| Vue components | **Leave out** | GMAtlas doesn't use Vue |
| About 25 separate CSS files | **Leave out**; split into 6 | Each file must be loaded and saved for offline use |
| "Story Director" | **Use Composer and Advisor** | Those are the real panels |
| Navigation on the left | **Leave out** | Ours is the right-hand strip; moving it changes navigation |
| Grid/list switch, reading mode and similar | **Leave out** | New features, not styling |
| Avoid pure black | **Keep**, except star charts | You asked for black space there |
| A future light theme | **Covered** | Fantasy is already light and proves the system works |
| No animated backgrounds, little glow | **Keep** | Star chart art may glow; the interface may not |

The products the concept names are for ideas only. We copy no one's look.

## 4. Shared rules for both genres

### 4.1 Color comes in roles

Code never names a color. It names a **role**, such as "panel" or "warning",
and each genre fills that role in.

Existing names stay (`--bg`, `--text`, `--accent`…), because hundreds of
rules already use them. We add the missing roles:

| New role | Used for |
|---|---|
| `--bg-side` | The right-hand strip and header |
| `--bg-hover`, `--bg-active` | Pointed-at and selected rows |
| `--border-control` | Edges of inputs and buttons |
| `--text-muted` | Small supporting text |
| `--accent-soft` | Soft fill behind a selected item |
| `--on-accent` | Text on an accent-colored button |
| `--info` | Plain information |
| `--focus` | The keyboard focus ring |

### 4.2 Status always has a word or icon

| Status | Color role | Icon | Examples |
|---|---|---|---|
| Active | accent | filled dot | Active Encounter, "now" |
| Complete | ok | check | Complete Encounter, logged step |
| Waiting | warn | clock | Review Queue, pending choice |
| Warning | warn | triangle | Faction pressure rising |
| Critical | danger | solid triangle | Critical faction event |
| Inactive | muted | hollow dot | Set-aside Encounter |

Color is never the only signal.

### 4.3 Text sizes: seven, not 56

| Name | Size | Weight | Use |
|---|---|---|---|
| `--fs-xs` | 11px | 500 | Tags, codes |
| `--fs-sm` | 12px | 400 | Supporting text |
| `--fs-md` | 14px | 400 | Normal text |
| `--fs-lg` | 15px | 600 | Section headings |
| `--fs-xl` | 18px | 600 | Panel titles |
| `--fs-2xl` | 22px | 650 | Page titles |
| `--fs-read` | 16px | 400 | Journal, wiki and guide |

Line height is 1.45 for normal text and 1.65 for reading. Reading text is no
wider than about 70 characters. Sizes are stored in `rem`, so a person's own
browser text size still works.

### 4.4 Space, corners, layers and motion

- **Spacing:** 4, 8, 12, 16, 24 and 32px. The tighter phone scale stays.
- **Corners:** 4px small controls, 6px inputs and buttons, 8px panels, 10px
  popups. Round only for avatars and dots.
- **Shadows:** only on things that float, such as menus, popups and dialogs.
- **Layers, low to high:** content, sticky bars, drawers, menus, dialogs,
  toasts, tooltips. These seven names replace the 18 numbers.
- **Motion:** 120ms for hover, 180ms for opening. Nothing loops. If a person
  turns motion off on their device, GMAtlas follows.

### 4.5 Building blocks

Each has one look everywhere, and five states: normal, hover, focus, pressed
and disabled.

| Block | Rule |
|---|---|
| Button | Four kinds: primary, secondary, ghost, danger. One primary per panel |
| Icon button | 28px on desktop, 35px tall on touch. Always has a spoken name |
| Input | Solid background, clear edge, 2px focus ring |
| Panel | Title left, actions right, close button last |
| Card | Picture, name, one line, status. Works without a picture |
| Chip | Small label. Only clickable chips look clickable |
| Tabs | Underline plus a soft fill on the active tab |
| Menu | Solid background. Picture, then label. 35px rows on touch |
| Dialog | Title, content, buttons. Never taller than the screen |
| Empty state | Says what's missing and gives one button to add it |
| Help | The ⓘ tooltip. Never hides something a GM must know |

### 4.6 Accessibility

- Normal text scores at least **4.5**. Large text, icons and control edges
  score at least **3.0**. A test checks this (phase 1).
- Every control can be reached and seen with the keyboard.
- Touch targets are at least 35px tall (owner, 2026-12-03; was 44px).
- Screen size down to 360px wide, with no sideways scrolling.

## 5. Sci-fi: the operations center

### 5.1 Colors

| Role | Color | Role | Color |
|---|---|---|---|
| `--bg` | `#14171B` | `--text` | `#E5EAF0` |
| `--bg-side` | `#101317` | `--text-dim` | `#AEB8C3` |
| panel (`--bg-raised`) | `#1B2026` | `--text-muted` | `#98A4B0` |
| `--bg-inset` | `#222931` | `--accent` | `#65B9D5` |
| `--bg-hover` | `#29313A` | `--accent-strong` | `#82CBE1` |
| `--bg-active` | `#303A45` | `--accent-soft` | `#1F3540` |
| `--border` | `#303840` | `--on-accent` | `#14171B` |
| `--border-control` | `#7C8895` | `--warn` | `#D6A45B` |
| `--ok` | `#78B89A` | `--danger` | `#E48A8A` |
| `--info` | `#79A9D4` | `--focus` | `#82CBE1` |

Text on an accent button is **dark**. White on this cyan scores only 2.2.
The concept's soft fill, `#294553`, is darkened here so every text color reads on it.

### 5.2 Type

- **Inter** for everything.
- **JetBrains Mono** for codes, hex numbers, dice results and timers.
- The wizard's amber terminal voice stays. Its blinking cursor stops.

### 5.3 Details that give it character

- **Header tick:** a 2px accent line, 16px long, at a panel's top left.
- **Class label:** a small mono tag above a record's title, such as
  `LOCATION / PLANET`. It shows real data, never made-up codes.
- **Corner cut:** one 8px angled corner on dialogs and dice results only.
- **Background:** flat graphite. The starfield moves to the start screen and
  star charts, where space belongs.

### 5.4 Panels

| Panel | Feel | Main treatment |
|---|---|---|
| Navigator | Mission control | What is happening, what needs you, what's next |
| Composer | Planning table | Clear WHO to HOW sections; calm fields |
| Advisor | Suggestions | Dashed edge and an "idea" icon until accepted |
| Factions | Intelligence file | Identity strip, standing bars, event list |
| Journal, Guide | Reading room | No boxes; wide margins; `--fs-read` |
| Oracle | Console | Result largest on screen; mono roll value |
| Timeline | Flight log | Thin rail, status dots, mono turn numbers |
| Star chart | Window into space | Black, full-color art, plain labels |
| Graph | Relationship map | Names readable first; thin lines; no decoration |

## 6. Fantasy: the chronicler's desk

### 6.1 Colors

Paper, ink and three inks from a scribe's desk: oxblood, forest and indigo.

| Role | Color | Role | Color |
|---|---|---|---|
| `--bg` (desk) | `#E9DDC3` | `--text` (ink) | `#2A1E12` |
| `--bg-side` (leather) | `#DCCBA6` | `--text-dim` | `#55422B` |
| panel (paper) | `#F3EAD6` | `--text-muted` | `#665137` |
| `--bg-inset` (clean page) | `#FAF4E6` | `--accent` (oxblood) | `#7F2A1A` |
| `--bg-hover` | `#EADDC2` | `--accent-strong` | `#6B2213` |
| `--bg-active` | `#E0CFAB` | `--accent-soft` | `#EBD3C6` |
| `--border` | `#C9B48A` | `--on-accent` | `#FBF4E6` |
| `--border-control` | `#85694A` | `--warn` (ochre) | `#75480A` |
| `--ok` (forest) | `#2F5C24` | `--danger` (red seal) | `#9B1F17` |
| `--info` (indigo) | `#24507A` | `--focus` | `#24507A` |

Oxblood and danger red are close. So danger **always** has a triangle icon
and a word.

### 6.2 Type

| Job | Font | Why |
|---|---|---|
| Titles | **Cinzel** | Carved-stone capitals, easy to read |
| Text and Journal | **Alegreya** | Made for books; clear at small sizes |
| Labels, tables, stats | **Alegreya Sans** | Its plain partner; clear numbers |

All three are free to include. This replaces Metamorphous and Lancelot, and
removes most of today's one-off font fixes. Cinzel has no true lowercase, so
it is used for titles only, never for sentences.

### 6.3 Details that give it character

- **Ink rule:** a thin double line under panel titles.
- **Drop capital:** the first letter of a wiki page or session recap.
- **Wax seal:** the mark on a completed Encounter or a locked choice.
- **Corner flourish:** small line art on dialogs and the start screen only.
- **Paper grain:** very faint, on the desk only. Pages people read stay clean.

### 6.4 Panels

| Panel | Feel | Main treatment |
|---|---|---|
| Navigator | Quest board | The same three questions as sci-fi |
| Composer | Adventure notes | Ruled sections; clean page fields |
| Advisor | Notes in the margin | Dashed edge, italic, until accepted |
| Factions | Book of heraldry | Shield, house colors, standing bars |
| Journal, Guide | The book itself | Drop capital; wide margins |
| Oracle | Fortune table | Result on a small card; plain numbers |
| Timeline | Chronicle | Ink line, seals for finished events |
| Hexcrawl | Explorer's map | Today's pen-and-ink art, on cleaner paper |
| Dungeon Crawl | Graph paper | Ink walls, pale stone |
| Graph | Family tree | Names first; ink lines |

## 7. Art and icons

### 7.1 Interface icons

- One set, copied from **Lucide** into one data file. About 80 drawings.
- 24px grid, 1.75px line, takes the color of the text beside it.
- One helper, `uiIcon('name')`, draws them all.
- Sci-fi uses square line ends and fantasy uses round ones. Same drawings.
- Emoji stay in text people type, and in their own content.

### 7.2 Content art

| Set | Sci-fi | Fantasy |
|---|---|---|
| Terrain | Star chart (built); planet surfaces | Pen-and-ink hexes (built; fill the gaps) |
| Places | Station, colony, wreck, base… | Town, keep, ruin, lair… |
| Emblems | Faction insignia from simple shapes | Faction shields from simple shapes |
| Entity placeholders | One per type, line art | One per type, ink art |
| Dice | Flat, cut corners | Carved, rounded |

Rules: all original, see-through background, readable at 24px, 512px master,
under 60KB each. Any artwork made by a script keeps that script in `scripts/`,
as star charts do.

## 8. How the code changes

Six style files. They load in this order, and each has one job:

1. `tokens.css`: shared sizes, spacing and layers.
2. `genre-scifi.css` and `genre-fantasy.css`: colors, fonts and details.
3. `components.css`: the building blocks. New, moved out of `cockpit.css`.
4. `cockpit.css`: layout and each panel.
5. `portal.css` and `site.css`: the public pages. They keep their own look
   and take only shared sizes.

- A new file or font is added in `index.html`, the offline list in `sw.js`,
  and the server's file list.
- A genre file may set roles and add details. It may **not** restyle one
  panel to fix a color. That means a role is missing.
- Existing class and `data-*` names stay. Tests and click handling use them.
- No new libraries. Everything still works offline by double-clicking
  `index.html`.

## 9. Roadmap

Each phase ships on its own and can be undone on its own. Size: S is about
one work session, M is two or three, L is four or more.

| Phase | What you will see | Size | Depends on |
|---|---|---|---|
| G0 Safety net | Nothing. Before-pictures and checks | S | – |
| G1 Colors | New colors in both genres | M | G0 |
| G2 Type | New fonts and seven sizes | M | G1 |
| G3 Building blocks | Matching buttons, inputs, menus, dialogs | L | G2 |
| G4 Icons | One icon set replaces emoji buttons | L | G3 |
| G5 Frame | Header, right strip, panels, phone tabs | M | G3 |
| G6 Daily panels | Navigator, Composer, Advisor, Timeline, Journal | L | G4, G5 |
| G7 World panels | Entities, Factions, Oracle, Guide, Graph | L | G4, G5 |
| G8 Maps and art | Surface art, places, emblems, placeholders | L | G4 |
| G9 Final check | Every panel, both genres, phone and desktop | M | all |

**G0 Safety net**
- Take pictures of 12 key screens, in 2 genres, at 3 widths (72 pictures),
  using the Edge browser already on this PC.
- Add a test that fails if a `var(--x)` has no definition. Fix `--bg-main`.
- Done when: pictures are saved and the test passes.
- **Built.** `scripts/design-shots.mjs` takes the pictures (into
  `design/shots/`, not saved in git) and reports any screen that won't open,
  logs an error or scrolls sideways. `tests/styles.test.js` is the test.
- **Seen in the pictures, to fix later:**
  1. Some text boxes are plain gray or white, not themed, in both genres (G3).
  2. Desktop and tablet: with many tabs open, they cover the top of the
     panel title (G5).
  3. Phone: the last header button sits under the dice button (G5).
  4. Fantasy: unpainted hexes were navy blue on parchment (fixed in G1).
  5. Fantasy: the Navigator's guide link was browser blue (fixed in G1).

**G1 Colors**
- Add the new roles. Set both palettes. Replace the 84 fixed colors, except
  maps and art.
- Add a test that checks contrast for every text and background pair we use.
- Done when: the contrast test passes in both genres.
- **Built.** `tests/styles.test.js` measures every text color on every surface
  in both genres, and fails on a fixed color in `cockpit.css` outside maps,
  pictures and documents.

**G2 Type**
- Add Inter, JetBrains Mono, Cinzel, Alegreya and Alegreya Sans to
  `assets/fonts`, with their licenses. Under 400KB in total.
- Map the 56 sizes to seven. Remove the Lancelot fixes.
- Done when: no other font sizes remain, and nothing is cut off in the
  72 pictures.
- **Built.** Digits in fantasy come from Alegreya Sans, because Alegreya's 1
  looks like I. Marks drawn on a map keep their own sizes. `portal.css` and
  `site.css` are unchanged in size. `tests/styles.test.js` fails on any other
  size, and `scripts/design-shots.mjs` lists cut-off text. The right strip is
  60px wide, up from 52, so "Battlemap" fits.

**G3 Building blocks**
- Make `components.css`. Add a hidden page that shows every block in every
  state, for testing.
- Add visible keyboard focus everywhere.
- Done when: every block has five states in both genres.
- **Built.** `scripts/blocks-page.mjs` writes the hidden page
  (`design/blocks.html`, not saved in git). `tests/styles.test.js` fails on a
  missing state, a hidden focus ring, or a corner, layer or speed that skips
  the shared names. On phones, buttons and menu rows are 35px tall (`--touch-h`). Still smaller:
  chips (36px), small controls inside rows, and the header (G5). Icon buttons
  get their spoken names with the new icons (G4). Empty states are moved over
  panel by panel (G6, G7).

**G4 Icons**
- Add the icon file and helper. Replace icons panel by panel, starting with
  the 10 most used, which cover more than half of all uses.
- Done when: no button uses an emoji as its icon.
- **Built.** About 115 drawings from Lucide 0.469.0, with its license, in
  `src/data/icons.js`. Emoji stay in drop-down lists (which cannot show a
  drawing), on maps and in map menus (G8), and in text people type.
  `tests/styles.test.js` fails on a missing icon or an emoji on a button.

**G5 Frame**
- Header, right strip, panel titles, drawer tabs, phone tabs.
- Done when: no sideways scrolling at 360, 850 and 1440px.
- **Built.** The panel on show is marked in the header, the right strip and
  the tabs with a fill and a line, never color alone. Panel titles carry the
  sci-fi tick or the fantasy double ink line. Tabs no longer cover the title,
  and the open tab is always in sight. On phones, header buttons, tabs and
  the dice button were 44px tall (tabs now 35px); header buttons are 34 to 44px wide, because
  five of them, the menu and the campaign name share 300px. The class label
  (5.3) belongs to records, so it comes with G7. `scripts/design-shots.mjs`
  now checks the header, the tabs and the title at each width.

**G6 and G7 Panels**
- Follow sections 5.4 and 6.4. One panel per change, so each is easy to check.
- Suggestions always look different from accepted facts.
- Done when: each panel matches its line in both tables.
- **G6 built**, one commit per panel. `ideaMark()` with `class="idea"` marks
  a suggestion (Advisor cards, wizard rolls, what a faction will likely do);
  use it for G7's suggestions too. The Navigator's trackers come last, under
  their own heading, so "What needs you" stays high up. The wax seal marks a
  complete Encounter on the Timeline and, since G7, on its record page.
- **G7 built.** `src/ui/recordLabel.js` draws a record's class label, status
  and picture for the Entities list, the title row and the wiki page. A
  faction's crest uses its house color, the one its turf has on the map. The
  Oracle shows the last roll under its row. The Guide and wiki text are 70
  characters wide; in fantasy a long page opens with a drop capital. The
  Graph's colors are tokens, one set per genre, and its names are about 12px
  on screen at any panel width. Proposed faction moves and Review Queue items
  carry the dashed edge and the idea mark.

**G8 Maps and art**
- Start with places and surface terrain, then emblems and placeholders.
- Done when: every picture is original, within size, and clear at 24px.
- **Built.** `src/data/mapArt.js` holds our own small drawings (markers on
  every map, map menus, dungeon dressing, one stand-in per kind of entity,
  and 12 faction emblems per genre), drawn by `src/ui/mapArt.js`.
  `scripts/surface-art.mjs` draws planet terrain for sci-fi surface maps
  (`assets/surface`) and fantasy's missing water and ice. Emoji stay only in
  drop-down lists. `scripts/fantasy-art.mjs` draws fantasy's hex
  terrain (`assets/hexcrawl-icons`) and the dungeon tiles, plain and with the
  GM's numbered markers (`assets/dungeoncrawl-tiles`), replacing the older art
  that was not ours (2026-12-03).

**G9 Final check**
- Keyboard only, phone, tablet, desktop, motion off, large text, offline.
- Done when: section 10 is all checked.
- **Built.** `src/ui/a11y.js` marks up each render (open or closed sections,
  chosen chips, links in text) and answers the keys:

| Key | Does |
|---|---|
| Delete, on a panel's tab | Closes it |
| Shift+Enter, on a panel's tab | Anchors it over the Storyboard |
| Arrows, on a hex | Moves to the next hex; Enter clicks it |
| Escape, then Tab, in a writing field | Leaves it (Tab alone indents) |
| Ctrl+Enter, in a link being written | Opens it |

  Checked in Edge: real key presses, double-size text at 360, 850 and 1440px,
  motion off, and a reload with the network off. At double size the header and
  right strip stop growing on narrow screens; text people read does not.
- **Known limits:** on phones, header buttons are 34 to 44px wide, map
  markers, badges and checkboxes stay small to look at (badges and markers
  take a wider touch), and icon buttons in crowded rows are 32 to 40px wide.
  Linking a Location, drawing rivers and roads, and drag and drop still need
  a pointer or a tap. Map pictures work offline once seen. Not tried on a
  real phone or with a screen reader.

**Suggested first release:** G0, G1 and G2 together. They give the biggest
visible change for the least risk.

## 10. Done means

- [x] Both genres pass the contrast test.
- [x] Seven text sizes, seven layers, one icon set.
- [x] No fixed colors outside genre files, maps and art.
- [x] Every control shows keyboard focus and has a spoken name.
- [x] Status never depends on color alone.
- [x] Works at 360px wide, offline, and from `file://`.
- [x] All existing tests and browser checks still pass.
- [x] No feature removed; no saved data or file format changed.

## 11. Risks

| Risk | What we do |
|---|---|
| A color change hides something | Before and after pictures; contrast test |
| Smaller text sizes cut words off | Check all 72 pictures in G2 |
| Fonts slow the first load | Only needed letters; system font shows first |
| `cockpit.css` is 4,248 lines | Move one block at a time, never all at once |
| `main` and `server` drift apart | Work on `main`, merge each phase across |

## 12. Questions for the owner

Each has a default, so work can start without an answer.

1. **Fantasy fonts:** Cinzel and Alegreya? *Default: yes.*
2. **Body text:** 14px, or the concept's 13px? *Default: 14px.*
3. **Sci-fi blue:** change today's navy to graphite? *Default: yes, as the
   concept asks.*
4. **Public site:** should the landing page match? *Default: no, it keeps its
   own look.*
5. **Cyberpunk and horror:** their own accents later? *Default: later. The
   roles already allow it.*
