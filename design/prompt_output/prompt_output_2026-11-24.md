# Prompts and responses, 2026-11-24

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (18:23)

On the timeline panel, only add encounters, campaign step changes and turn steps to the timeline.  Everything else goes in journal as usual. Rename Cast to Entities. On the Entities panel, avoid accidental linking and make scrolling primary while making linking possible through a deliberate activation of the linking feature. Activate entity linking by long press or double click of the entity record in Cast list to highlight it before dragging to form a link. Just a touch will allow scrolling.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 2. Prompt (18:28)

Add an export option to package all the thumbnails and images that go with entity records so that nothing is lost when exporting content. Also have an export/import images only to sync manually when images are not part of the sync process. Also, send a sync command to devices to upload the same file from the same location if pulling data from a location other than the local device. Example is uploading a picture from gdrive to a phone and the desktop receives command and performs upload of same file.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (18:36)

Change term 'FacCreds' to 'resource points' (RP).

#### Response

The commit message is ready; waiting for the smoke run to finish before committing.

### 4. Prompt (18:50)

<task-notification>
<task-id>bbfs8v63c</task-id>
<tool-use-id>toolu_0142Rea18N9qt1jJS7wBCe75</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\d6c0c8ab8aa4cf8a\43364e2d-f97c-4906-8f76-fb5b33358c67\tasks\bbfs8v63c.output</output-file>
<status>completed</status>
<summary>Background command "cd "C:/Users/bstep/AppData/Local/Temp/claude/d6c0c8ab8aa4cf8a/43364e2d-f97c-4906-8f76-fb5b33358c67/scratchpad/smoke" &amp;&amp; for f in $(ls *-smoke.mjs smoke.mjs | grep -vE "admin|^conflict-smoke|gate|p2p|recovery|settings|signin|sync"); do r=$(timeout 150 node $f C:/Dev/GMAtlas 2&gt;&amp;1 | grep -cE "^FAIL|^Error|FAILED"); echo "$f $r"; done" completed (exit code 0)</summary>
</task-notification>

#### Response

All four requests are built and committed on `main`, merged into `server`, and live on dev as v0.122.0, which I checked by downloading the deployed bundle. Nothing is pushed.

The part to read closely is the third: a desktop can't silently grab a file a phone picked from Google Drive (details below).

**1. Timeline, Entities and linking** (9aaf0df)
- **Timeline** now shows only Encounters, campaign steps and turn steps. Everything else, including faction events, stays in the Journal; faction events still have their own history in Factions.
  - I read "campaign step changes" as scenes plus Campaign Turn changes.
  - A turn step appears once you press ▶ Start on it.
  - Older entries of these kinds are recognised and still appear.
- **Cast is now Entities** in every label, hint and help page.
- **Linking on the Entities list**:
  - A tap or swipe scrolls and a click opens, so scrolling can no longer create a link by accident.
  - Double-click, or long-press on a phone, highlights a row, and a bar above the list names it with a Cancel button. Then drag it onto another entity to link, or onto the Journal or a field to mention it.
  - After a long-press you can drag without lifting your finger. Each activation is good for one drag.
  - Trade-off: a single click on a row now opens the record about 0.3 seconds later, so a double-click can be told apart from it.

**2. FacCreds is now "resource points (RP)"** (911a0ca) everywhere it's shown. Saved campaigns keep their values.

**3. Images** (4925189)
- **Exporting entities** (Settings › General): a new "with their images" option, on by default, packs every thumbnail and image that goes with them and relinks them on import. Importing the same pack twice doesn't duplicate them.
- **Images Only**: ⬇ Export Images / ⬆ Import Images. Import fills in images that synced without their files, and adds new ones linked to their entity by name.
- **Getting the same file on another device**: every newly added image now remembers where it came from, and your other devices use that. No image goes through the server.
  - **Added from a link** (new 🔗 From link in the Gallery, 🔗 Link under an entity's photo): each device fetches the link itself.
    - Google Drive usually blocks that. Those images still appear on every device, loaded straight from the link, but no copy is kept, so they disappear if the link stops being public.
  - **Picked from a file** (your phone-from-Drive example): the browser never learns where a picked file lives, so the desktop can't fetch it on its own.
    - Instead, the desktop's Gallery lists it under "Images from your other devices", and a one-time notice points you there.
    - "Pick this file…" takes the same file, for example from the same Drive folder, and checks it really is the same file before using it.
    - Fetching straight from your Drive without picking needs a Google sign-in. That's the unbuilt Drive phase (D1–D4) in [WIKI-ROADMAP.md](design/WIKI-ROADMAP.md).
  - **Images added before today** don't know their source. Use Export/Import Images for those.

**Testing**
- All 974 tests pass on `main`, and 985 plus the 43 server tests on `server`.
- New simulated-browser checks for the linking gesture and the image flows pass with no console errors.
- All the older checks pass, except the eight that already failed before these changes.

The design notes are [timeline-scope.md](design/adr/timeline-scope.md), [entity-link-gesture.md](design/adr/entity-link-gesture.md) and [image-transfer.md](design/adr/image-transfer.md), and the help pages are updated. Today's prompt/response log is committed (2ec29b3).

### 5. Prompt (21:14)

add Google Drive sign-in so devices fetch Drive files directly and start the D1 phase for wiki roadmap

#### Response

Nothing else registers help keys, so nothing more is needed there. I'll pick up once the smoke suite reports back.

### 6. Prompt (21:28)

<task-notification>
<task-id>bkbm3ak69</task-id>
<tool-use-id>toolu_019cNg1dw5o9xE4U25A7MqPE</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\d6c0c8ab8aa4cf8a\43364e2d-f97c-4906-8f76-fb5b33358c67\tasks\bkbm3ak69.output</output-file>
<status>completed</status>
<summary>Background command "cd "C:/Users/bstep/AppData/Local/Temp/claude/d6c0c8ab8aa4cf8a/43364e2d-f97c-4906-8f76-fb5b33358c67/scratchpad/smoke" &amp;&amp; for f in *smoke.mjs; do timeout 300 node "$f" C:/Dev/GMAtlas &gt;/dev/null 2&gt;&amp;1; echo "$f $?"; done" completed (exit code 0)</summary>
</task-notification>

#### Response

Google Drive sign-in is built and WIKI-ROADMAP D1 is done. **It won't work until you create a Google Cloud project** (free, about 15 minutes, steps below): sign-in needs an OAuth client ID only you can make.

It's committed on `main`, merged into `server`, and live on dev as v0.123.0, which I confirmed in the deployed bundle. Nothing is pushed.

**What you get**
- **Settings › General › Google Drive** connects a device.
  - Sign-in lasts the session and is never saved. Next time it's one click with no consent screen.
  - GMAtlas can only open files you choose with it, or files it creates itself.
- **The status panel** shows:
  - the account;
  - Drive storage used;
  - pending jobs, meaning Drive images still to fetch on this device;
  - last backup, which reads "none yet" until D2;
  - the last error.
- **Reconnect banner:** if access is removed or expires, a **Reconnect Google Drive** banner appears in Settings and the Gallery, and nothing waiting is lost.
- **Your phone → desktop example now works:**
  - **☁ From Google Drive** in the Gallery and **☁ Drive** under an entity's photo open Google's file picker.
  - Each chosen image remembers its Drive file, and every device connected with the same Google account downloads that file from Drive itself.
  - A desktop that isn't connected yet gets a one-time notice and a **Connect Google Drive** button in the Gallery.
  - A device on a different Google account can't fetch it and falls back to **Pick this file…**.
- No image goes through GMAtlas's server.

**Limits**
- Drive only works when GMAtlas is opened from its web address (GitHub Pages, dev or `npm run serve`). Google doesn't allow sign-in from a file you double-click.
- A Drive share link pasted with 🔗 still has to be public to display. Picking the file through ☁ is the reliable way.
- Google's sign-in and picker scripts are loaded from Google when Drive is used. That's a second exception to zero-dependency after PDF.js, and I've recorded it in `CLAUDE.md`.

**What you need to do**
- Follow [docs/google-setup.md](docs/google-setup.md):
  - create the project and enable the Drive and Picker APIs;
  - set up the consent screen with only `drive.file` access;
  - create a web OAuth client listing your site addresses;
  - create an API key restricted to the Picker.
- Put the three values in [src/data/googleDrive.js](src/data/googleDrive.js) so every device gets them. You can also type them per device in Settings.
- Until you publish the consent screen "In production", only the test accounts you list can sign in. The guide covers publishing.

**Testing**
- All 977 tests pass on `main`. On `server`, all 988 app tests and 43 server tests pass.
- A new simulated-browser check of the whole flow passes with no console errors, with Google stubbed out: set up, connect, pick on one device, auto-fetch on a second, revoke and reconnect, disconnect.
- It can't exercise real Google sign-in, so the first real test is yours once the Cloud project exists.
- All the older checks pass, except the eight that already failed before this change.

D2 (campaign backups to Drive, with snapshots and restore) is next on the roadmap; tell me when you want it. The design note is [google-drive.md](design/adr/google-drive.md).
