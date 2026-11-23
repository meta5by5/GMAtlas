# Prompts and responses, 2026-10-17

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (14:08)

PDF viewer should fill both left and center sections of storyboard when opened from a link from anywhere (journal, navigator, etc.)

#### Response

Here's where things stand after this batch of work:

**Fixed — PDF viewer regression**: My earlier Navigator workflow cards accidentally reused the Campaign panel's `data-turn-step-text-body` attribute, which signals the doc viewer to shrink and leave Composer visible. That made no sense from inside the Navigator itself. Removed it — doc links from Journal, Navigator, or anywhere else now correctly fill left+center by default.

**Built — generic panel anchoring**: Every ordinary drawer tab (Journal, Oracle, Cast, Guide, Hexcrawl, Dungeon Crawl, Battlemap, Graph, Gallery, Trade, Documents, etc.) now has a ⛶ icon next to its ✕ close button. Clicking it anchors that panel over the Storyboard's Composer/Navigator columns — newest anchor takes Navigator (nearest the tab strip), a second anchor pushes the first to Composer, a third evicts the oldest back to an ordinary tab. Un-anchor from either the tab's icon or a "⇤" control on the Storyboard card itself. Settings' existing per-profile Storyboard Position assignment is untouched — it's still the baseline that reappears once nothing's anchored. Verified with a 15-point test covering the full FIFO sequence, Graph/Gallery included.

**Verified, no change needed**: the doc viewer already auto-narrows correctly when you open a different drawer while it's full-width — confirmed directly against the bundle.

**Couldn't reproduce — Party nav bug**: I tried clicking Party's header button and its tab-strip button, in several orderings (alone, alongside other open tabs, after switching away and back) — all correctly activated it every time. Could you give me the exact steps that trigger it (which button, what else was open, any recent action beforehand)?

**Not started yet**: "display all relevant oracles when a Turn Step is active in the Navigator." Before I build this — should it show the handful of oracle tags I already hand-tagged per step (via the 🔮 button), or something broader, like every oracle table tagged for that step's whole group/genre? And should it be an always-visible list in the card, or something you expand on demand?

### 2. Prompt (14:32)

show the hand-tagged ones first, then 'supplemental oracles' and group them all under a section header 'helpful oracles'

#### Response

Built and verified. Each Navigator workflow card now shows a "Helpful Oracles" section under its step text: hand-tagged tables (from the per-step oracle links) listed first as clickable chips, followed by a "Supplemental Oracles" sub-label and a second tier drawing from a small evergreen tag set (hook/fear/discovery/secret) — so even an untagged step still surfaces something useful, with no duplicates between the two tiers. Clicking any chip opens the Oracle drawer filtered to that exact tag. 737 tests still pass, clean rebuild, nothing left uncommitted besides the intended source changes.

### 3. Prompt (18:24)

If the dawer ever becomes empty, close it and return to the default storyboard panel.  When moving a panel from the drawer to anchor position, remove it from the navbar menu until the anchored window is closed whereas it is returned to the drawer.

#### Response

Done. Anchoring now actually relocates a panel rather than just flagging it: anchoring removes it from the tab strip entirely, and the drawer panel closes automatically if that was its last open tab — matching the existing "close when empty" behavior the ordinary close-tab path already had. Un-anchoring (from the Storyboard card's "⇤" control) puts it back in the strip as the active tab; an automatic 3rd-anchor eviction puts the oldest back without stealing focus. Verified with an 11-point test; 737 domain tests still pass, clean rebuild, nothing uncommitted beyond the intended changes.

### 4. Prompt (22:39)

import the file (overwrite if necessary) when clicking the Import button in rulesets (such as for "Five Leagues from the Borderlands (3rd Edition)") and update all references in Turn Step (i.e. the DOC variable) as necessary to pair the links to the imported file. Currently the import indicates success, but is not actually loading the doc into the Docs library.

#### Response

Found and fixed the actual bug, which turned out to be two separate issues rather than the import mechanism itself:

1. **Wrong title, not a broken import**: `turnStepListFiveLeagues.js`'s `DOC` constant (interpolated into all 22 Turn Step document mentions) read `'5LFB Five Leagues from the Borderlands 3e'` — a title that never matched any real catalog entry. The actual Reference Library title is `'Five Leagues from the Borderlands (3rd Edition)'`. The file path and blob storage were always correct; only the title string embedded in the Turn Step text was wrong, so those links could never resolve regardless of importing. Fixed, verified in isolation (all 22 mentions now match the real catalog entry).

2. **Stale badge cache**: the "⬇ Load" button's success handler never called `refreshRefDocBlobKeys()` — every other import path does. Fixed, so the "☁ Imported" badge updates immediately instead of needing an unrelated refresh to catch up.

Also flagged (not fixed): `turnStepsDefault5pfh.js` has the same class of bug (`'Five Parsecs From Home v3'` vs. the real `'5PFH Five Parsecs From Home v3'`), but I left it alone since that file currently has your own in-progress edit on it.

One limitation to flag: I couldn't run the full `npm test`/real-bundle smoke verification for this fix, since `turnStepsDefault5pfh.js`'s current state (`TURN_STEPS_5PFH` export broken) makes the whole suite fail to load — confirmed that's isolated to your in-progress file and unrelated to this fix, then verified my two changed files directly instead. Once your fix to that file lands, worth a full `npm test` + a real click-through to confirm the Five Leagues mentions open the actual PDF.

### 5. Prompt (23:52)

Revise all references to '5LFB Five Leagues from the Borderlands 3e' to the actual reference library value of 'Five Leagues from the Borderlands (3rd Edition)'. The file doesn't display in the Docs library when imported from the Load button, though it says that it is imported successfully.

#### Response

**All references revised** — confirmed zero occurrences of `'5LFB Five Leagues from the Borderlands 3e'` left anywhere in the source tree except as historical prose in my own changelog entry (describing what the bug *was*, not a live reference). The fix was already applied in `turnStepListFiveLeagues.js`'s `DOC` constant.

On the "doesn't display in the Docs library" symptom: I can't fully re-verify this live right now — `src/data/turnStepsDefault5pfh.js` is still mid-edit on your end (`TURN_STEPS_5PFH`'s export is still broken), and that file is imported unconditionally by `store.js`/`migrate.js`, so any fresh app boot in a test harness still crashes before it gets anywhere near the Documents drawer. I confirmed:

- The Reference Library row itself is unconditional (always rendered from the manifest, not gated behind any collapse/filter) — so the entry for "Five Leagues from the Borderlands (3rd Edition)" should always be *listed*, with or without an imported blob.
- The "☁ Imported" badge fix (`refreshRefDocBlobKeys()` after a successful Load) is logically correct — `render()` does call through to the drawer body, so it should pick up the refresh.

If you're still seeing it not display after rebuilding with these fixes, it'd help to know exactly what "doesn't display" looks like once your `turnStepsDefault5pfh.js` fix lands — row missing entirely, row there but no ☁ badge, or clicking it shows a blank/broken viewer. I'll do a full real-bundle click-through the moment that file is buildable again.

### 6. Prompt (23:55)

When doing a dice roll for an oracle selection, do not actually roll the dice since the user does not expeience selection from a list using the results.

#### Response

Done. Oracle table rolls (both the Oracle drawer's own roll button and the Advisor's Story Option roll) now skip the 3D dice animation entirely and go straight to the `Math.random`-based result — the disconnect between a die face landing and which list entry it picked wasn't adding anything for the GM to actually watch. Every other 3D-dice roll (statblock fields, flat/Traveller rolls, the floating dice panel) is unaffected. Cleaned up the now-unused helper constant and imports. `npm test` is still blocked by your in-progress `turnStepsDefault5pfh.js` fix, but I confirmed no test references the removed code, so there's nothing to reconcile once that lands.
