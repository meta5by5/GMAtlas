# Prompts and responses, 2026-11-11

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (19:04)

Remove the text from the buttons under the Scene Summary on Navigator and change the '+ send to journal' to  use the same arrow and book icon as for the 'add to journal' on the Journal tab.

#### Response

The four buttons under the Navigator's Scene Summary are now icons only, and "＋ Send to Journal" uses the same ➜📖 icon as the Journal tab's add button.

| Was | Now |
|---|---|
| 📋 Copy | 📋 |
| ＋ Send to Journal | ➜📖 |
| 🗑 Clear | 🗑 |
| 🔄 Reload | 🔄 |

Each button keeps its hover tooltip, and screen readers still hear its name. A simulated-browser run shows the four icons, ➜📖 still adds the summary to the Journal, and there are no console errors. All 887 tests pass.

The Advisor's inspiration cards have their own "＋ Send to Journal" button, which I left as it is. I can switch that one to ➜📖 too if you'd like them to match.

This is uncommitted on `main` as v0.102.1.

### 2. Prompt (20:51)

update the encounterwizard text to be different in appearance to distinguish guidance text from app text while still being suitable and appealing for the genre.

#### Response

The Encounter wizard's guidance now looks clearly different from the app's own text.

- **Guidance:** the step's questions, its hint and the "Step 2 of 5: Where" line are in an italic book-style serif (Palatino or Georgia, depending on the device). They sit in a lightly amber-tinted panel with an amber rule down the left, like a note in the margin. Each question gets an amber `›` marker, and the "🪄✨ ENCOUNTER WIZARD" heading is small spaced capitals in amber.
- **App text:** the oracle buttons, rolled results, the Use menu and the 📖/✕ buttons keep the app's normal font and cyan accent. They sit below a dashed amber line, so it's easy to tell advice from controls.
- **Why amber:** amber reads as a ship's console in sci-fi and as a lamplit notebook in fantasy. It also stands well apart from the app's cyan.
- **The "No encounters yet" offer** uses the same amber rule and italic wording, with normal buttons.

The colours and font are new shared settings in [tokens.css](styles/tokens.css), and the styling is in [cockpit.css](styles/cockpit.css). I've only checked this in code: the 887 tests and the wizard's simulated-browser test pass with no console errors, but that test can't show how it looks. Please look at it in a browser before we ship it.

This joins the Scene Summary icon change, still uncommitted on `main` as v0.102.1. Should I commit both, merge into server, deploy to dev and push?

### 3. Prompt (21:30)

update the font for scifi genre wizard text to courier or a better scifi computer monitor style font.

#### Response

In sci-fi campaigns, the wizard's guidance text now looks like a ship's terminal readout. Fantasy campaigns keep the italic serif.

- **Font:** a monospace stack, using the first font your device has: Cascadia Mono (Windows 11), SF Mono or Menlo (Mac), then Consolas, Lucida Console and Courier New. I used fonts already on the device rather than downloading one, because the app is meant to work offline. On your Windows 11 machine it will show Cascadia Mono, which reads more like a monitor than Courier New.
- **Terminal touches:**
  - the text is upright rather than italic, and slightly smaller, since monospace runs wide;
  - it has a faint amber phosphor glow;
  - each question starts with a `>` prompt instead of `›`;
  - a block cursor blinks after the last question, and stays still if the device is set to reduce motion.

The rules are in [genre-scifi.css](styles/genre-scifi.css), which the app already switches on by genre. The changelog note for v0.102.1 mentions it. The build is clean, but I haven't seen it on screen, so please check it in a sci-fi campaign. If the glow or the cursor is too much, either is easy to take out.

This is still uncommitted on `main`, along with the Scene Summary icons and the wizard's amber styling. Should I commit, merge into server, deploy to dev and push?

### 4. Prompt (23:28)

Hexcrawl and Dungeon Crawl and Battlemap should always have a maximize button at the top of the panel that opens to cover both the left and center sections of the storyboard. When maximized in this way, default the right section to Party panel (whether closing all tabs to show the Party tab if it is set as the Right storyboard position, or open it to the active panel in the menu bar. when finished and ready to deploy, go ahead and commit, merge and deploy and push

#### Response

Battlemap, Hexcrawl and Dungeon Crawl now always have a maximize button at the top of the panel. It's committed, merged into `server`, deployed to dev and pushed. Dev runs v0.111.0 (the `server` branch numbering) and is serving the new code.

**How it works:**
- **⤢ Maximize** sits in the panel's top bar. It also appears when the map is anchored to the Storyboard as its own card. It's desktop only, because phones and tablets don't show the Storyboard's three sections.
- **Maximizing** widens the map into one card covering the left and center sections. It's taken out of the tab strip so it isn't shown twice. Any other panel anchored to the Storyboard goes back to the tab strip.
- **The right section shows Party:**
  - If the profile's right position is Party, all open tabs close so that position shows Party.
  - Otherwise, Party opens as the active tab on the right, and your other tabs stay open.
- **⤡ Restore** on the maximized card puts the map back in the panel as the active tab.

The Battlemap's own controls for widening it over 1, 2 or 3 sections still work alongside this.

**Testing:** I added a simulated-browser test that runs all three maps through both right-position cases, and all 34 checks pass. The 887 tests on `main` and 897 on `server` pass. The earlier simulated-browser tests on `main` pass too.

One sync test on `server` has a check that fails ("sync is off, offers to turn it on"), and so does the account-recovery test. Both failed the same way before this merge, so this change didn't cause them, but they're worth fixing separately.

The commit also includes the two earlier changes from this session: the wizard's guidance styling (amber, and a terminal font in sci-fi campaigns) and the icon-only Scene Summary buttons. As with the font, I haven't seen the maximized layout on screen, so please check it on dev.
