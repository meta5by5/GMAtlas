# Prompts and responses, 2026-12-13

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (10:12)

Any page refresh must save draft content in textfield (such as journal) so it isnt lost upon refresh

#### Response

Text you've typed now survives a page refresh. It comes back after the reload and is saved to the campaign. Nothing is committed or deployed yet.

**Why it was being lost:** the app already saved the field you were in as the page closed. But that save takes a moment to finish, and a refresh shut the page before it did, so the Journal box came back empty. The Journal's quick event line was worse: it only saves when you press Enter, so its text was always lost on a refresh.

**What changed:**
- Unsaved typing in any text box (plain inputs, larger text areas and the rich-text editors) is now kept on the device the instant the page closes, hides or refreshes. This uses the browser's local storage, which saves in time.
- After the reload, the text goes back into its box as soon as that box is on screen. It is then saved the same way clicking out of the box saves it.
- If the box isn't on screen yet, such as a record that isn't open, the text waits until you open it.
- Text you already sent or cleared, or a box you closed, isn't brought back. Saved drafts are discarded after seven days.

**Tested:** all 1,096 tests pass, including two new ones. In a real browser I typed and then reloaded without clicking away first:
- The Journal box came back and its text was saved to the campaign.
- The half-typed quick event line came back.
- A new NPC's name was kept through the reload and filled in and saved when I opened the NPC. That one had been typed in the campaign's record panel.
- The browser showed no errors.

I haven't run a reload test in the wiki's own editor. It uses the same code, so I expect it to behave the same.

**One rule change:** the project rules said the app writes nothing new to local storage. It now writes this one entry, because the main database can't save in time while the page closes. I updated `CLAUDE.md` and the Design Constitution to say so, and wrote up the decision in `design/adr/field-drafts.md`.

**One thing to know:** a restored draft is saved even if you were only halfway through typing. If another device changed the same box in the meantime, your typed text replaces that change.

The main code is in `src/ui/fieldDrafts.js` and `src/domain/fieldDrafts.js`, plus small changes in `src/core/store.js` and `src/ui/shell.js`. Do you want me to commit and deploy it to dev?

### 2. Prompt (12:28)

Entity thumbnail must have a pencil icon and just the chain-link icon (no 'link' text) so either sources can be used. When using url link, it must download the image to the Gallery and display that image as thumbnail.

Prompt user to use next turnatep if current turnstep exist in a scene of the current campaign turn or act. Increment the turnstep and assign that turnstep to the new scene, or omit a turnstep assignment in the generated scene. Allow unassigned turnsteps to be assigned to a scene where multiple turnsteps are possible to be added. Each assignment will increment the turnstep counter.
Images stored in gallery must be filtered to display just the images assigned to the active campaign

#### Response

I've made all three changes. All 1,099 tests pass and the browser check showed no errors. Nothing is committed or deployed yet, and that includes the earlier change that keeps unsaved typing through a page refresh.

**Entity thumbnail**
- The thumbnail now has two round icon buttons on it: the pencil uploads a file and the chain link takes a web address. The "Link" text is gone.
- Both buttons show whether or not the record has a photo yet. Clicking the empty photo box still uploads a file, and the Google Drive button is now an icon too.
- A web link downloads the picture into the Gallery and uses that copy as the thumbnail.
- A Google Drive link that won't download directly now comes through your connected Google Drive.
- If a site doesn't allow downloading, the picture is shown straight from the link (as you chose) and the message says why. Without Drive connected, a Drive link tells you to connect Drive.

**Turn steps**
- When you make a new scene and the current step already has a scene in this turn, a prompt now asks "'<step>' is already played in Scene N. This new scene:" with two choices:
  - **Use the next step: <name>** moves play on to the next step that no scene has yet, and the new scene gets that step.
  - **No turn step** makes the scene with no step, and it isn't written up from that step.
- This works from both What happens next › Play a scene and the Story card's New scene button. If no free step is left in the turn, only the second choice is offered.
- Each scene on the Timeline now has an **＋ Add a turn step…** list showing the steps of its turn that no scene has yet. Adding one moves play past that step, which is the option you picked. In the browser check, adding step 3 moved play to step 4.
- Adding a step that comes before where play is, or a step from an earlier turn, leaves play where it is.

**Gallery: what I found and changed**
Nothing in the app copies images between campaigns. Two things could still make the Gallery show images that don't belong to the open campaign:
- **Leftover photos.** Deleting a record, or removing a content pack, left its photos in the Gallery. The Gallery now shows only images added on their own and photos of records this campaign still has. The hidden ones aren't deleted.
- **Switching campaigns during a download.** A photo still downloading or resizing when you switched campaigns was saved into the campaign you switched to. Photos now always go into the campaign they were added from.

If you're still seeing another campaign's images after this, tell me where they came from (for example, a campaign you created by importing another one's export), because those would be real copies inside this campaign.

The turn-step rules are written up in `design/adr/what-happens-next.md`. Do you want me to commit and deploy all of this to dev, together with the refresh fix?

### 3. Prompt (13:19)

commit and deploy

#### Response

All three changes, plus the fix that keeps typing through a page refresh, are committed as `cd25510`, pushed to `main`, and live on dev at https://dev.gmatlas.online (version 0.173.0). The first version check right after the deploy was answered from a cache. A fresh request shows the new version.

All 1,099 tests pass. The deleted screenshot is still left out of the commits, and production hasn't been touched.

### 4. Prompt (14:29)

add a switch on the oracle panel that toogles the opening of a separate panel in an adjacent section that shows the available random list and the row highlighted that was selected as the oracle response. The other oracle functionality remains unchanged. The user can scroll through the list and select an alternate row instead of the oracle selection and the official outcome will be revised wherever the oracle value is placed.

#### Response

I added a **Table** switch to the Oracle panel's toolbar, next to the search box. Turning it on widens the Oracle panel over the next Storyboard section and shows the table from the last roll in that space, with the rolled row highlighted. Choosing another row makes it the result:

- **Result box:** the box under the table's row changes to the new pick.
- **Where the roll was written:** the roll's Journal entry is rewritten in place. If the roll went to the Navigator's Scene Summary instead, it's changed there.
- **Edited text:** if you've edited that text since the roll, it's left alone and the message says so.
- **Group rolls:** you get one list per line, and you can re-pick each line separately.

Everything else in the Oracle panel works as before: rolling, groups, the editors, tags, routing to the Navigator, and roll counts. The switch is saved with the campaign. On a phone or tablet, or where the panel is already narrow, the list sits below the oracle tree instead of beside it.

All tests pass (1,101, including two new ones). In a headless browser check:
- The panel widened and the rolled row was highlighted.
- Picking row 1 instead of row 8 changed the result box and rewrote the Journal entry.
- The switch was still on after switching panels.
- There were no page errors.

**Not checked in a browser:** the Scene Summary path, group rolls, and the list scrolling to the rolled row on a long table. The first two are covered by unit tests only, and every table in the check fit without scrolling.

The main work is `pickOracleRow` in [shell.js](src/ui/shell.js), the list in [drawers/index.js](src/ui/drawers/index.js), and new functions in [oracles.js](src/domain/oracles.js) and [session.js](src/domain/session.js). Nothing is committed or deployed yet; say if you want that.

### 5. Prompt (17:57)

If the oracle roll was a group of oracle lists as a batch roll, then display the list results on the seprate panel in tables on different tabs.

#### Response

A group (batch) roll now puts each of its tables on its own tab in the separate panel. The first table's tab is open after the roll, with the rolled row highlighted.

- **Switching tabs** shows that table's whole list and scrolls to its rolled row. Hovering over a tab shows its current result.
- **Picking another row** on a tab changes only that table's line. The result box under the group and the Journal entry (or the Scene Summary, when the roll went there) both change, and you stay on the same tab.
- **A new roll** opens the first tab again. A single-table roll still shows one list with no tabs.

All 1,101 tests pass. I checked it in a headless browser by batch-rolling the "Campaign" group:
- Four tabs appeared: Backstory Prompt, Inciting Incident, Campaign Tone and Sector Trouble.
- On the Inciting Incident tab, picking row 1 instead of row 8 changed that line in the result box and in the Journal.
- There were no page errors.

I haven't checked in a browser that a batch roll sent to the Scene Summary is changed there; the shared text-replacement step is unit-tested.

The changes are in [drawers/index.js](src/ui/drawers/index.js), [shell.js](src/ui/shell.js) and [cockpit.css](styles/cockpit.css). Nothing is committed or deployed yet.

### 6. Prompt (18:00)

commit and deploy

#### Response

The Oracle table list is committed and live on dev at https://dev.gmatlas.online. Dev is serving version 0.174.0, and its bundle includes the new tabs for group rolls.

- **Commit:** `92d59d8`, pushed to `main`. All 1,101 tests passed before committing.
- **Not touched:** production, and the deleted screenshot is still left out of the commit.

### 7. Prompt (18:59)

Add a copy button to the oracle list panel to copy the latest results. Also add a journal book button that copies the results to memory and into a new journal entry and move focus to the journal. Both buttons are in the top right corner of the title row of oracle list panel

#### Response

Two new icon buttons now sit at the top right of the table list's title row, and both use the latest results, including any row you picked instead:

- **Copy:** copies the results, for example "Campaign" followed by one line per table for a batch roll.
- **Journal book:** copies the results, adds them as a new Journal entry marked "Oracle", and switches to the Journal panel so you see the entry.

The buttons only appear once something has been rolled.

If the roll already wrote itself to the Journal, the book button adds a second entry rather than replacing it. In the browser check, the new entry was the second one with the same results.

All 1,101 tests pass, and a headless browser check with a batch roll confirmed:
- Both buttons are in the top-right corner of the title row.
- Copy put the results text on the clipboard.
- The book button copied, added the entry, and opened the Journal with the new entry in view.
- There were no page errors.

The changes are in [drawers/index.js](src/ui/drawers/index.js), [shell.js](src/ui/shell.js) and [cockpit.css](styles/cockpit.css). Nothing is committed or deployed yet.

### 8. Prompt (21:15)

commit and deploy

#### Response

The copy and add-to-Journal buttons are committed and live on dev at https://dev.gmatlas.online. Dev is serving version 0.175.0, and the bundle includes the new buttons.

- **Commit:** `7372290`, pushed to `main`. All 1,101 tests passed before committing.
- **Not touched:** production, and the deleted screenshot is still left out of the commit.
