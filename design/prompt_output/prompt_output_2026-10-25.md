# Prompts and responses, 2026-10-25

## Session 8935e424-fe32-4eec-9428-11b8008b7bea

### 1. Prompt (00:04)

enhance the battlemap to use mp4 files as backgrounds as well.

#### Response

I've made both changes: Battlemap backgrounds can now be MP4s, and on phones the header shows a wireframe-planet icon instead of "GMAtlas |". All 766 tests pass, including two new ones, and a jsdom test against the built bundle passed with no console errors. That test can't actually play a video, so it's still worth checking playback in a real browser.

**MP4 backgrounds**
- The Battlemap's 🖼 Background upload now takes MP4 files as well as images. A video is saved as-is in the Gallery, auto-tagged "battlemap", and shows in the background picker with a 🎞 prefix.
- It plays silently on a loop behind the grid and icons, cropped to fill the map the same way an image is. Panning, zooming, dropping tokens and placing icons work the same over a video.
- The app redraws the drawer after every edit, which would normally restart the video. Instead, the same playing video is kept and swapped back in after each redraw ([shell.js](src/ui/shell.js), `syncBattlemapVideos`). The test confirmed the video survives a redraw unchanged.
- **Large videos slow the app down.** The video is stored inside the campaign file, like every upload, and every save copies the whole file. So an upload over 25 MB shows a warning toast (it's still accepted), and a large video also makes exports bigger.
- The Gallery shows videos as a "Video" preview card. A video can't be set as a character's portrait, since portraits only display still images ([gallery.js](src/domain/gallery.js)).

**Phone header**
- At 480px wide or less, "GMAtlas" and the "|" are hidden and a small wireframe globe in the accent colour takes their place. It's drawn inline in [shell.js](src/ui/shell.js), with styles in [cockpit.css](styles/cockpit.css).
- The icon stays even when a crowded header would normally drop the title. Screen readers still announce "GMAtlas". Wider screens are unchanged.

I haven't updated [buildInfo.js](src/core/buildInfo.js). Its label is meant to match your next commit message, and it already had uncommitted edits.

### 2. Prompt (00:14)

Check if a Guide TOC of the PDF exists in Guide when opening a PDf and prompt if not. Remember the choice for the given campaign if the user says no. Remember the Guide TOC that is generated and add it to any campaign that shows the PDF in the Docs library. A link in the settings | General should offer to create TOC guide for each sourcebook in the local Docs library. Do not generate duplicates or overwrite existing TOC guides if present.

#### Response

Opening a PDF now offers to create a Guide TOC if it doesn't have one, a "no" is remembered for that campaign, and a TOC made once is shared with every other campaign that shows the same PDF. All 770 tests pass, including 4 new ones. A jsdom test of the whole flow also passed with no console errors, but it used a fake PDF.js, so the real bookmark scan still needs a check in a browser over `npm run serve`.

**What it does now**
- **Opening a PDF:** if the PDF has no TOC in this campaign, a yes/no dialog asks whether to generate one from its bookmarks. It only asks when a scan can actually run, so never when the app is opened straight from `file://`.
- **Saying no:** that campaign won't ask about that PDF again. Other campaigns still ask. Uploading a new PDF and saying no to its prompt is remembered the same way.
- **Shared between campaigns:** every scan is saved in this browser, outside any one campaign. Any campaign whose Docs library shows that PDF gets the TOC added automatically, with no prompt and no second scan, unless that campaign said no. The links use each campaign's own name for the doc, so they still work if it's been renamed. A PDF found to have no bookmarks is never offered again.
- **Settings → General:** a new "Create Guide TOCs for sourcebooks" link opens a list of every PDF in the campaign's local Docs library. Each row shows ✓ In Guide, No bookmarks, or a "Create TOC" link (marked if it was declined earlier), and there's a "Create all missing" option.
- **No duplicates or overwrites:** a PDF that already has a TOC is skipped without being rescanned. The test confirmed a hand-edited TOC survives "create" untouched.

**Decisions for you**
- **Old bulk button removed.** The "Generate Reference Table of Contents" button in Settings → Reference Tools used to rewrite every existing TOC on each run, which broke the no-overwrite rule. The new General section replaces it. If you want a button there too, it can point at the same "Create all missing" action.
- **Deleted TOCs come back.** If you delete a TOC, it returns after a reload or campaign switch, because the saved scan is still there. You'd have to tell the campaign "no" to keep it gone, and there's no button for that yet. If deleting should mean "don't add it back", I can record a delete the same way as a "no".
- **Saved scans don't travel with exports.** They stay in this browser. The TOC docs inside a campaign's Guide do export with it.

The main logic is in [toc.js](src/domain/toc.js) and [tocScan.js](src/ui/tocScan.js), with the wiring in [shell.js](src/ui/shell.js). I recorded the design in a new ADR, [reference-toc-library.md](design/adr/reference-toc-library.md).

### 3. Prompt (18:11)

Limit MP4 uploads to 25mb for battlemaps. Remove the 'New Campaign Title' field and the '+' that opens it for the Campaign dorpdown under Campaigns. Remove the field name 'Campaign' which seems redundant under the section title.

#### Response

I've made all three changes. All 770 tests pass, and a new jsdom check of these changes, plus re-runs of the battlemap and TOC checks, ran with no errors.

- **25 MB cap on battlemap MP4s:** a video over 25 MB is now refused with a toast ("Video too large (N MB) — battlemap videos are limited to 25 MB"), and nothing is saved. Before, it was only a warning. Images are unchanged. The test confirmed a 26 MB file is turned away.
- **Settings → Campaigns:** the ＋ button and the form it opened are gone. That form held the "New campaign title" field, a Rules Profile dropdown and a "Create Campaign" button. The "Campaign" label above the dropdown is gone too, so the dropdown sits on one row with ✎ (rename) and ✕ (delete). Screen readers still announce it as "Campaign".

**Decision for you:** that ＋ form was the only thing in the app that actually created a campaign. The header menu's "+ Start New Campaign" only opened Settings → Campaigns, expecting the form to be there. To keep campaigns creatable, that header button now creates the campaign directly:
- The new campaign is called "New Campaign" and uses the current campaign's Rules Profile.
- The app switches to it and opens Settings → Campaigns, so you can rename it with ✎ and change its Profile from the dropdown there.

You no longer choose a name or profile before the campaign exists. If you'd rather name it first, the header button could ask for a title in a small popup at the button.

The changes are in [shell.js](src/ui/shell.js), [drawers/index.js](src/ui/drawers/index.js) and [cockpit.css](styles/cockpit.css). I also updated the Campaigns help text to point to the header menu for new campaigns.

### 4. Prompt (18:14)

Do not change the active campaign when selecting the campaign for configuration under Settings. When committing a change that affects the active Campaign, apply that immediately.

#### Response

Both changes are done. All 770 tests pass, a jsdom test of each change in the built app passed, and the earlier battlemap, TOC and header-campaign tests still pass with no errors.

**Settings → Campaigns no longer switches the active campaign**
- The dropdown now only picks which campaign you're configuring. The active one is marked "(active)", and only the header's campaign menu switches.
- While you're configuring a different campaign, a note says which campaign stays active.
- Rename, Profile, CSS Style Template, Plugins and Source Data imports all apply to the campaign you picked. The test confirmed a change to a non-active campaign is saved to that campaign and leaves the active one untouched.
- Changes to the active campaign take effect right away. Plugins still go through **Save Profile**, which is their commit step, and the active campaign updates as soon as you save.
- **Delete (✕) now works.** It used to appear only on the active campaign, which the app refuses to delete, so it never worked. It now appears only for a non-active campaign you're configuring.
- Reopening Settings, or creating a campaign from the header, resets the dropdown to the active campaign.
- The Modules tab now starts on the configured campaign's profile instead of the active one's.

To support this I added `loadCampaign`, `peekCampaign` and `updateCampaign` to [store.js](src/core/store.js), still the only module that touches storage. For the active campaign, `updateCampaign` uses the normal live update.

**Five Leagues Skills is now a dropdown plus chips**
- The 12 checkboxes are replaced by a "+ Add skill…" dropdown and chips, matching how Tags are added on an entity.
- The dropdown lists only skills the character doesn't have yet.
- Each skill the character has shows as a chip with ✕ to remove it. Removing a skill puts it back in the dropdown.
- Each skill still shows its "Uses" text as a tooltip.

The skills change is in [drawers/index.js](src/ui/drawers/index.js) and [shell.js](src/ui/shell.js).

### 5. Prompt (18:34)

move the actions under Journal to the Navigator, except for Add note and Export. Move Export button to a checkbox option under 'Selective Content Import/Export' under the General tab of Settings. Remove the 'Actions' section header and replace the Add Note with an icon showing an arrow pointing the the Journal book icon. This should jsut resemble a common submit button for the journal text. Also ensure that anything written in the journal textbox is remembered, even if the window is closed and the user reopens to come back to it.

#### Response

The Journal changes and the Skills tooltip are both done. All 772 tests pass, including 2 new ones, and a jsdom test of the Journal changes passed with no errors. That test closed the app mid-draft and reopened it on the same saved data, and the draft text came back. Every earlier smoke test still passes.

**Journal**
- The "Actions" header and its collapsible row are gone. Under the text box there's now a single right-aligned ➜📖 button, labelled "Add to Journal", that works like a send button. It adds the note and clears the box.
- **Drafts are remembered:** whatever is in the text box is now saved with the campaign, so it's still there after closing and reopening the window. Each campaign keeps its own draft.
  - It saves when you click or tab out of the box, switch tabs, minimise, or close the window.
  - The one thing it can't save is text typed in the instant before a browser crash or forced kill.
  - The save doesn't redraw the screen, so clicking ➜📖 (or anything else) straight from the box never gets swallowed. To do this I added a `{ silent: true }` option to `store.update`.

**Navigator**
- Generate Mission, Advance Faction Turns, Creature Concept, Site Concept and Adventure Seed moved into a new "Generators" section, collapsed by default, just above Contracts.
- Each one still adds its result to the Journal.

**Settings → General → Selective Content Import/Export**
- The Journal's Export is now a "Journal as text (.txt)" checkbox next to Entities, Guide docs and Journal entries.
- I renamed the button to **Export Selected**. It downloads the content pack for any of the first three boxes ticked, and the .txt if that box is ticked. With only the .txt ticked, you get just that file.

**Five Leagues Skills**
- The ⓘ tooltip now sits on the header line, right after the word "Skills", with the "+ Add skill…" dropdown on the same row.

The Journal and Generators markup is in [drawers/index.js](src/ui/drawers/index.js), the Navigator wiring is in [workspace/index.js](src/ui/workspace/index.js), and the draft logic is in [session.js](src/domain/session.js), [shell.js](src/ui/shell.js) and [store.js](src/core/store.js).

### 6. Prompt (18:42)

Add a 'clear' button to the right of the 'Add to Journal' button on Jounral tab, and left align both buttons The quests listed under Quests section of Navigator should have a '+' to select a NPC or Faction as patron. Description, conflict, opportunity, and trackers should each be on separate lines.

#### Response

I've made both changes. All 773 tests pass (one new), a new jsdom test of these changes passed, and every earlier smoke test still passes with no errors.

**Journal**
- A **Clear** button now sits to the right of the ➜📖 "Add to Journal" button, and both are left-aligned under the text box.
- Clear empties the text box and its saved draft without adding anything to the Journal. It doesn't ask for confirmation, so an accidental click loses the unsent text. I can add a yes/no prompt if you'd prefer.

**Quests in the Navigator**
- An expanded quest now has a **＋** next to its patron, or next to "No patron set" when there isn't one.
- Clicking ＋ opens the usual entity picker, listing NPCs (👤) and Factions (⚑) by name. It also offers "Create New NPC". Picking one sets it as the patron, and a Faction patron shows as "⚑ Name" on the quest.
- When a quest already has a patron, the picker leaves that one out of the list and adds a "✕ Remove patron" row.
- The layout is fixed. The row is a 5-column grid, which was packing the fields side by side. Description, Conflict and Opportunity are now each on a full-width line of their own, and the tracker controls (progress clock, status, priority, advance / set back / remove) share one line below them.
- The same quest rows also appear as Contracts on the Trade and Party panels, so they get the ＋ and the new layout there too.

The changes are in [drawers/index.js](src/ui/drawers/index.js), [shell.js](src/ui/shell.js) and [cockpit.css](styles/cockpit.css).

### 7. Prompt (22:41)

copy the results of the generators into the scene summary on Navigator. Populate the quest options with random oracle values and set a value that is reasonable for the gamesystem rules when generating a quest in the Navigator. Create useful oracles with 20 items each for an oracle fitting the scenario doesn't exist within the list of options for the game system.

#### Response

All three parts are done. All 777 tests pass (5 new), a new jsdom check of the Navigator passed with no errors, and every earlier smoke test still passes.

**Generators now also fill the Scene Summary**
- All five generators still write to the Journal, and their results are now also added to the end of the Navigator's Scene Summary. Several results stack in order.
- Advance Faction Turns only adds text when a faction actually acted.
- The Scene Summary still isn't saved: it resets on reload, as before. The Journal copy is the permanent one.

**🎲 Generate now fills the whole quest from oracles**
- **Type:** the new Quest Type table, or Contract Type for Sci-Fi.
- **Description:** Mission Type.
- **Conflict:** the new Opposition table.
- **Opportunity:** Patron Benefit, i.e. the upside beyond the pay.
- **Name:** "… quest" in Fantasy and D&D 5e, "… contract" elsewhere. For Starforged and Ironsworn it's "Dangerous Emergency vow" style.
- If a priced trade route is set, the payout still comes from the market price gap, as before.

The reward and clock follow the campaign's game system, and the reward now shows its unit (e.g. "💰 4 gold marks"):

| Game system | Reward | Progress clock |
|---|---|---|
| Five Parsecs From Home | 1d6+1 credits | 4 |
| Five Leagues from the Borderlands | 1d6+1 gold marks | 4 |
| Traveller | 2d6 × 1,000 Cr | 6 |
| D&D 5e | 2d6 × 25 gp | 4 |
| Starforged / Ironsworn | rolled vow rank (Troublesome–Extreme) → 1–4 XP | 10 (the progress track's 10 boxes) |
| Other | 50 (the old default) | 4 |

**These reward amounts are my own estimates of each game's usual scale for a starting party, not figures checked against the rulebooks.** They're all in one data file, [questRewards.js](src/data/questRewards.js), so they're easy to adjust, and each quest's payout can still be edited by hand.

**New oracles (20 entries each)**
Each genre gets a new **Quests** category in the Oracle drawer, under Story Beats. It's labelled "Contracts & Jobs" for Sci-Fi, Cyberpunk and D&D 5e (all three share the Sci-Fi drawer layout) and "Quests" for Fantasy. I only created tables where nothing suitable existed:
- **Opposition** (who or what works against the party) for all four genres. The existing Twist/Complication tables are plot twists, not ongoing opposition.
- **Quest Type** for Cyberpunk, Fantasy and D&D 5e. Cyberpunk and D&D 5e had none, and Fantasy's Contract Type was a copy of the sci-fi list ("Colonization", "Mining"…). Sci-Fi keeps its existing Contract Type.

The new tables are in [questOracles.js](src/data/questOracles.js). The generation logic is in [trade.js](src/domain/trade.js), and the Scene Summary wiring is in [shell.js](src/ui/shell.js).
