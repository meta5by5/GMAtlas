# Prompts and responses, 2026-10-20

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (17:49)

Move the campaign picker to the right of the app title separated by a " | " and ensure that the full picker functionality works on the mobile device instead of just the campaign name.

#### Response

Clean working tree, no stray files. Summary of everything completed this turn:

1. **Oracle → Navigator routing**: a 🔮 link or "Helpful Oracles" chip clicked from the Navigator panel now routes subsequent oracle rolls to append to the Scene Summary instead of the Journal (with a visible banner), resetting back to normal Journal behavior when you switch drawers or close/reopen Oracle directly — verified end-to-end via a headless smoke run.
2. **Party → Navigator restructuring**: Quests/Contracts moved to the Navigator; Cargo Manifest now hides unless a `#vehicle`-tagged entity is in Shared Assets, and moved to sit directly after Shared Assets (above Relationships); the three separate "+Vehicle/+Item/+Asset" buttons are now one "+ Shared Asset" picker that asks which kind first, still auto-tagging `#vehicle` on a newly-created vehicle.
3. **Helpful Oracles**: hand-tagged and supplemental oracle matches are now one flat chip list (no more "Supplemental Oracles" sub-label) inside a real bordered/background box so it stands out as its own panel.
4. **Threat/Mystery/Stress/Resources/Reputation trackers**: already grouped to Starforged specifically and gated to show only when that's the active ruleset — this was completed earlier this session (v0.67.0) and still verified correct, so no further change was needed there.

All 748 tests pass, bundle rebuilt clean, changelog entries logged through v0.71.1.

### 2. Prompt (18:07)

Change the term reference of ruleset to Module. On the Licenses tab in Settings, group all checkboxes for a given module under a section header named for the module. group all modules for a game system under the header of the game system (such as Five Parsecs from Home has the Core Rules, Compendium and Planetfall).

#### Response

**Summary of this turn's work:**

1. **"Ruleset" → "Module"**, and (to avoid a naming collision you confirmed) the existing "modules" feature-visibility concept (Trade/Battlemap/Graph/Faction Events checklist) → **"Plugins"**. Internal field/variable names (`statRuleset`, `GATEABLE_MODULES`, `moduleEnabled`, etc.) are untouched — only user-facing labels and help text changed, across the Settings tab name, "Game System Module" picker, Party Roster help text, Rules Constitution, Sourcebook Inventory, and Licenses help text.
2. **Licenses tab restructuring**: new `GAME_SYSTEM_FAMILIES` data groups every Game System Activation checkbox under the real-world product line it belongs to — e.g. "Five Parsecs from Home" now has one header over its Core Rules, Compendium, and Planetfall checkboxes (Planetfall is its own separate Game System internally but grouped here since it's the same published line). Added a data-integrity test so a future gated system/supplement can't silently go missing from this list.

All 749 tests pass, clean rebuild.

**One thing I noticed but didn't touch**, since it wasn't part of what you asked this turn: `git status` shows `assets/docs/5PFH/5PFH-3e-Compendium-Includes-Bug-Hunt.pdf` has been renamed on disk to `Five Parsecs - Compendium Includes Bug Hunt.pdf` (matching the same rename convention we applied to the Planetfall PDF earlier). If that rename is intentional, I can update the matching source references (`referenceLibraryManifest.js`, `rulesetGuideDefaults.js`, `sourcebookInventory.js`, etc.) the same way — just say the word.

### 3. Prompt (18:18)

Rename all 'Turn Step' filename link references to match the actual filenames in the /docs subdirectories. Such as updating '5PFH 3e Compendium/Bug Hunt' to match the assets\docs\5PFH\Five Parsecs - Compendium Includes Bug Hunt.pdf. The docs in those folders are the default to be used. This reverts back to an earlier design where core docs are mapped to the webserver and served to the local instance across a wifi connection. However, this will be constrained in future design to work this way for users given special permissions when access controls are implemented. If the file doesn't exist for that filename, prompt the user with the filename expected and instruct to upload the appropriate file of that filename.

#### Response

All work for this turn is complete and verified. Summary:

1. **Party Trackers now tear down on module deactivation** — auto-created trackers (Starforged's Momentum/Supply, Five Leagues' Gold Marks/Enemy Threat/Enemy Plans) are tagged with the module that created them and get removed when that module is deactivated; a GM's own hand-added trackers are never touched. Five Leagues' trigger moved from the stat ruleset to its real Game System Activation checkbox. ("Shared fields" beyond trackers weren't implemented — no such per-module concept exists yet to hook into.)
2. **Navigator/Composer duplicate-content bug fixed** — confirmed via your answer it was two identical Workflow cards for the same slot, caused by the Storyboard Positions settings allowing the same content to be assigned to both Composer and Navigator; Composer now falls back to its own default when that collision happens.
3. **Journal compose box fixes** — typed text no longer vanishes when an unrelated re-render happens while you have unsaved text (it had no backing field at all before); the Actions section now auto-expands the moment you focus the compose box, without stealing your cursor focus. Verified both live via a headless smoke run.
4. **Settings reorganized** — Campaign Title/CSS Style Template/Setting (and its header) moved from General to the Campaigns tab; the old static paragraph under Setting is now a hover tooltip on that field instead.

All 751 tests pass, clean rebuild, changelog entries logged through v0.77.0.

### 4. Prompt (20:31)

move this text to a tooltip for the 'Party roster headline fields' row: 'Comma-separated track-field names (matched case-insensitively) shown as small counters on a collapsed Party Roster member row — differs per module, since a Five Parsecs from Home sheet has no field literally named "Momentum."' Also move this text to a tooltip on the 'Statblock Templates (LifeForm)' row: 'Per-system NPC/creature field manifests — game system, field kind (attribute badge vs track/progress-bar), roll method, and sort order. An NPC picks one template from its statblock's "LifeForm template" selector.' Then move the entries for the 'Available Packs' and 'statblock templates (Lifeform)' to their respective game system module such that they are visibel and selectable when the corresponding 'Module for Profile' is selected. If the module is changed, then deselect the entries that were selected and present the new entries as available options for the new profile configuration.

#### Response

You've hit your session limit · resets 10:40pm (America/Chicago)

### 5. Prompt (23:02)

Continue. Then replace all turn step references of '5LFB Five Leagues from the Borderlands 3e' with 'Five Leagues from the Borderlands (3rd Edition)' because the Turn Step options still have the old texts that do not work as links.

#### Response

Found the real root cause: the stale "5LFB Five Leagues from the Borderlands 3e" string doesn't exist in source (confirmed a third time) — the issue is that a GM's Five Leagues Turn Step List gets seeded once into their own persisted campaign data, and unlike 5PFH/Planetfall, there was no "Reload Default Steps" button for Five Leagues to pick up later source-level fixes. Added that missing button (`drawers/index.js` + `shell.js`), so any campaign still showing the old text can refresh it with one click. Build and all 751 tests pass; version bumped to 0.79.0 with a changelog entry.

### 6. Prompt (23:30)

change all references to '5PFH Planetfall 1.2' to 'Five Parsecs - Planetfall 1.2' in turn steps

#### Response

Checked every turn-step source file (`turnStepListPlanetfall.js`, `turnStepsDefault5pfh.js`, `turnStepListFiveLeagues.js`) and a full-repo grep for the literal string `5PFH Planetfall 1.2`.

**No turn step file contains it.** `turnStepListPlanetfall.js`'s own `DOC` constant is already `'Five Parsecs - Planetfall 1.2'` (line 29), and every one of its `@[Core p.NN|${DOC}#NN]` mentions already resolves through that corrected title — same thing I verified for 5PFH/Five Leagues in the last two rounds.

The only places the old string `"5PFH Planetfall 1.2"` still exists in source are two **old flat-path manifest dupe entries** (`referenceLibraryManifest.js:33`, carried into the build-generated `docsManifest.js`) — pointing at `assets/docs/5PFH Planetfall 1.2.pdf`, a file that no longer exists on disk (the real file is at `assets/docs/5PFH/Five Parsecs - Planetfall 1.2.pdf`). These are the same kind of "old flat-path dupe left alongside the new correctly-pathed entry" rows established earlier this session for the 5PFH core rulebook/Compendium — not turn-step references, and not something a turn step would ever resolve against since the titles differ.

This matches the exact root cause just fixed for Five Leagues: **a Turn Step List is seeded once into a campaign's own persisted data**, so if your Planetfall list was created before `DOC` got corrected to `'Five Parsecs - Planetfall 1.2'`, your campaign's stored step text can still show the old title even though current source is clean. Good news here — unlike Five Leagues, Planetfall **already has** a "Reload Planetfall Default Steps" button (Settings → Modules → Turn Step Lists → select "Planetfall"). Click that and it'll overwrite your persisted list with the current, correctly-titled steps.

No code change needed — source is already consistent. Want me to also clean up those two stale flat-path dupe manifest rows, or leave them per the established "old dupe stays, new correct entry added" convention?
