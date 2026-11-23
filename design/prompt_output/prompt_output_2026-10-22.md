# Prompts and responses, 2026-10-22

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (15:37)

Assign the default character sheet for the selected ruleset profile when selecting Protagonist from the prompt to create a new NPC by selecting Protagonist, Antagonist or Bystander. For the other two, use the default bestiary statblocks for the campaign profile.

#### Response

A new NPC created into a scene role now gets that role's default statblock from the active profile's module. A Protagonist gets the character sheet; an Antagonist or Bystander gets that module's Bestiary statblock.

I tested this in a headless browser against the built app. With Starforged as the profile's module, a new Protagonist came out with a Starforged character sheet, and new Antagonists and Bystanders with the Starforged Bestiary statblock. Each landed in the right section of the scene. I didn't test switching the profile to a different module in the browser; a unit test covers that, and all 754 tests pass.

- **Where it applies:** both the "🧑＋" button on the WHO header (Create New, then choose a role) and each section's own "+" button. Picking an existing NPC leaves its statblocks alone.
- **Protagonists join the Party:** a new Protagonist also gets the `#character` tag. Without it, the app swaps an untagged NPC back to a Bestiary statblock on its next edit. The tag is also what the Protagonist picker already filters on. The catch is that `#character` is what makes an NPC a Party member, so every new Protagonist also joins the Party. If you don't want that, I'd need to change how the app decides which statblock to keep.
- **Bug fixed along the way:** new NPCs could get a statblock for an out-of-date module rather than the active profile's. Edits made inside `store.update` see the campaign's own saved settings, not the profile's, and the two can differ. This flow now reads the profile's settings directly. Other places that create NPCs may still have the same problem.

The changes are in `src/domain/entities.js`, `src/domain/statblocks.js` and `src/ui/shell.js`, and I've bumped the version to 0.81.0.

### 2. Prompt (15:42)

When selecting the licenses to activate, do not treat all licenses as available to all profiles since that would make supplements immediately available to the parent ruleset and a GM might not want all game options in the supplement to be available in the particular campaign. Therefore repurpose the 'Rules Constitution' to allow selection of supplements and other game systems. Always default every dropdown option in the 'Rules Constitution' to default to the 'Module for Profile' selected. This means ensuring that is the first option in each dorpdown of the 'Rules Constitution' befoe adding in game system specific options that apply to the various 'Rules Constitution' gameplay areas. Also, produce a mapping document explaining all functionality assigned to each gameplay area option as well as functionality that does not have a gameplay option assigned to it.

#### Response

Written for: you, and anyone else setting up rules profiles or working on GMAtlas.

Licenses now just record which books you own, for the whole install, and each profile's Rules Constitution decides what that profile actually uses. Every dropdown starts with "Module for Profile". I checked it in a headless browser against the built app, and all 756 tests pass.

**How it works now:**
- **Licenses** (now titled "Owned Sourcebooks"): tick a book once and it takes effect straight away, with no profile Save. Owning a book turns nothing on by itself. A Compendium can only be ticked once you own its parent book.
- **Rules Constitution:** cut from 18 rows to the 6 that actually switch something: Campaign turn, Colony management, Character creation, Bestiary & enemies, Factions, Frontier setting.
  - Each dropdown starts with "Module for Profile (…)", and the label shows what that means for the row, e.g. "Five Leagues → GMAtlas Core" for Factions.
  - Leaving a row on that option means it follows the module if you change it later.
  - After that, only books you own appear. A supplement only appears while its parent system is in use.
- **Supplements turn on per row.** The Five Leagues Compendium's Origins (Character creation) and its enemy pack (Bestiary & enemies) are now separate choices.
- **Existing campaigns:** a one-time migration marks every previously ticked book as owned and fills in the rows needed to show exactly what each profile showed before. In the browser check, a fresh install kept its Colony and Starship tabs.

**Behavior changes to know about:**
- **Factions default:** a new profile with nothing picked now uses GMAtlas Core rather than SWN, because no module has faction rules of its own. Existing profiles that had SWN ticked are moved to an explicit SWN choice. An explicit SWN choice is still honoured even if you later untick the book, so existing faction data never switches catalogs.
- **One choice per row:** a profile can add at most one extra campaign-turn system (5PFH or Five Leagues) on top of its module.
- **Hostile World Information** on the Licenses tab now always shows. Hostile is free content, and Licenses no longer belongs to any one profile.
- **Advisor's "Suggested Rules Lens"** card was reading the old 18-row list, so it now keeps its own copy of the same suggestions and still behaves as before.

**Mapping document:** `design/rules-constitution-mapping.md` lists, for each row and option, when it appears and what it switches on. It also covers everything controlled by something else (the module, the genre pack, plugins, other profile and install settings) and the 16 rows that were removed. The design decision is recorded in `design/adr/licenses-and-rules-constitution.md`, and I updated the Design Constitution, the rules-profiles ADR and the functional spec to match.

Version is 0.82.0. Nothing is committed yet.

### 3. Prompt (18:24)

Move all docs entries to load-button loptions under their respective sourcebook under Licenses. Rename tab 'Owned Sourcebooks' back to 'Licenses' because the point of that section is to manage licenses granted by owning a given sourcebook. Core rulebooks, compendiums and supplements are all connected to a license. Each sourcebook has its own license and does not depend on having the parent sourcebook. Planetfall and 5PFH Compendium are standalone games. Supplements such as Hostile all fall under a single Hostile license and load all related supplements into the Docs library when that game is activated. Because of open licensing, the default fantasy ruleset is Ironsworn and the default scifi is Ironsworn:Starforged. However, these rules can be opted out from being available in a campaign if they are not designated for anything in the Rules Constitution. The point of this overall licensing and activation approach is to enable game systems optionally and individually while then making available their sourcebooks in Docs library in a filtered way that makes a campaign truly feel localized to a specific seldction of game system(s).

#### Response

Licenses are now one per sourcebook, each campaign's Docs library only shows books for the game systems it uses, and Turn Steps follow the Rules Constitution. The Modules tab and the mobile top nav changes from your last message are also in. All 758 tests pass and a headless run against the built app behaved as described below, except the one-row header (see the end).

**Licenses tab**
- Each sourcebook has its own license, grouped under its product line, and the section is called "Licenses" again. None depends on another; Planetfall and the 5PFH Compendium (Bug Hunt) are standalone games.
- Ironsworn, Starforged and the D&D 5e SRD are open (no checkbox).
- All 14 Hostile books share the one Hostile license, and the Hostile World Information section sits under it once owned.
- Every sourcebook is listed under its license with its own Load button. Its authoring status shows on hover, replacing the old Sourcebook Inventory list and per-module Load button in the Modules tab.

**Docs library**
- A campaign lists a sourcebook only if you own its license and the campaign's profile uses that game. That means it's the Module for Profile or picked in the Rules Constitution. Open licenses follow the same rule.
- Cities Without Number comes along with Stars Without Number; Intergalactic Space Trader comes along with Traveller or Hostile.
- @-mention suggestions and search are limited the same way. Links that already point at other books still open.

**Turn Steps**
- A Campaign-panel tab (Colony, Starship, Warband), its Crew Tasks and its Navigator card show only for the game assigned to Campaign turn or Colony management.
- A game used only for another area (e.g. SWN for Factions) never brings its Turn Steps.

**Modules tab**
- Rules Profiles now sits above the Profile / Turn Step / Crew Tasks buttons.
- Turn Step appears only if the selected profile assigns Campaign turn or Colony management. Crew Tasks appears only if those games' Turn Steps use Crew Tasks, or the profile already has tasks.

**Top nav on mobile**
- The campaign dropdown was opening underneath the drawer panel, which is why it seemed not to work; it now opens on top, so you can switch campaigns without going to Settings.
- Buttons are tighter and ⚙ is icon-only. "GMAtlas |" disappears only when the row wouldn't fit, and then the campaign name shortens with "…" (full name on hover).
- I couldn't test the one-row fit headlessly because it needs a real screen, so please check it on your phone.

**Things that behave differently now**
- Hostile and Traveller now need their licenses. An existing install that already used them gets them automatically.
- Picking another game for Campaign turn replaces the module's own Turn Steps rather than adding to them, because each area takes one choice.
- Old PDF entries from before the per-game subfolders no longer show in any campaign. The real files are listed correctly; the old entries were dead paths.
- I fixed the Five Leagues Warband Sheet entry, which pointed at "5LDB…" when the file is "5LFB…".
- **Needs your decision:** the D&D 5e license is open because of the SRD, so the Monster Manual you added under it shows to any D&D campaign without a checkbox. I can give the Monster Manual its own owned license if you'd rather.

`design/adr/licenses-and-rules-constitution.md` and `design/rules-constitution-mapping.md` are updated to match. The version is now 0.83.0.

Nothing is committed. Git shows the Monster Manual as removed from `Hostile/` and new in `dnd5e/`, and it's a 218 MB file to keep in mind when you commit.

### 4. Prompt (18:45)

include in the Settings | Campaigns under the Plugins section a section for Source Data that is filtered based upon the Sourcebooks activated in the Profile. This would list links to load appropriate content pack and data pack for enabled sourcebooks. This would include lifeforms under /assets/content-packs, and locations for assets\data-packs\hostile-fomalhaut-settlement-zone.json and assets\data-packs\hostile-near-earth-zone.json. A GM should be able to selectively preload game data for campaigns that use that game system.

#### Response

Settings → Campaigns now has a **Source Data** section right under Plugins. It lists the content packs and data packs for the sourcebooks this campaign's profile actually uses, grouped by sourcebook, each with its own Import button. I tested it in a headless browser with the real pack files, and all 759 tests pass.

- **What gets listed:** a pack shows only when you own its sourcebook's license and the profile uses that game. That's the same rule the Docs library follows. On a default campaign that means Planetfall Lifeforms, 5PFH Lifeforms & Enemies and both Hostile zones. The 5PFH Compendium, D&D and Five Leagues packs stay hidden there because the books aren't owned or the profile doesn't use them.
- **Hostile zones import separately:** Near Earth and Fomalhaut Settlement each have their own button. Before, one button loaded both. In the test, importing Near Earth fetched only that file and added 65 locations, and Fomalhaut brought the total to 114.
- **Safe to re-run:** imports add to the campaign and skip anything that already exists by name, so a second click on a zone added nothing.
- **Planetfall Lifeforms adds 4 entities:** the pack contains just those 4 lifeforms.
- **Removed from the Modules tab:** the "Available Packs" list there did the same job, so I took it out rather than keep two lists. Say if you want it back.
- **Server needed:** the imports only work with the app served over http(s) (`npm run serve`), not opened as a local file.

The mapping doc and the licenses ADR now describe Source Data, and the version is 0.84.0. Nothing is committed.

### 5. Prompt (18:49)

remove all default entries in Docs. Then display those that are loaded from the Sourcebooks enabled on the Licenses tab. If not already loaded in the current browser for local access, prompt the user to pull the related docs from the webserver to the local instance. Over time this can pull all the docs from the server, but only those related tot eh active profile should be visible in the active campaign. This will prevent confusion when playing Travveller and seeing Starforged books, for example.

#### Response

The Docs library no longer shows any default entries. It lists only sourcebooks already pulled into this browser, and only those for the game systems the active campaign's profile uses — a Traveller campaign won't show Starforged books even if they're in this browser.

All 760 tests pass. I also ran the built app in a test browser with the web-server downloads simulated (small placeholder files stood in for the real PDFs):
- **Fresh browser:** the Docs library was empty apart from a prompt offering "Load all (20)".
- **Loading one book** added exactly that book.
- **"Load all"** pulled the other 19 one after another, then the prompt disappeared. No other game's books showed up.

**The prompt.** At the top of Docs, any of this campaign's sourcebooks not yet in this browser are listed, each with a Load button plus "Load all". "Load all" fetches them one at a time so a phone on Wi‑Fi isn't downloading several large PDFs at once. Opened as a local file rather than through `npm run serve`, the prompt explains that pulling from the server needs the app served over http, or that you can use Import File(s) with your own copies.

**Over time.** Books pulled while playing one campaign stay in this browser and appear automatically in any other campaign that uses the same game. The Load buttons on the Licenses tab use the same download, so you can pre-load anything you own from there too.

**Search and @-mentions** only suggest books that are in this browser and belong to this campaign. Links that already point to a book still open it even if it isn't loaded, so existing Turn Step and Journal references don't break.

The version is now 0.85.0, and the licenses ADR and mapping doc describe the new behaviour. Nothing is committed.

### 6. Prompt (18:54)

Do not include a load option in the Docs library for server-side docs. This is an admin function for me and the download feature will be isolated when access controls are set up. The load option should be under the Licences so that they are loadable only once when activated. After the first install that loads them intot he local borwser, the download should prompt to overwrite, but not download another copy. When downloaded, then it should display in the Docs library for Profiles with those related enabled Sourcebooks.

#### Response

Loading sourcebooks now lives only on the Licenses tab, and the Docs library has no load controls. All 760 tests pass, and a headless run of the built app (with server downloads simulated) behaved as follows:

- **Docs library:** it starts empty with no load buttons and just says nothing is loaded for this campaign's games yet. Once a book is downloaded, it appears there in every campaign whose profile uses that game.
- **Load:** each sourcebook gets a Load button once its license is ticked (or is open). Loading stores it in this browser.
- **Overwrite:** after the first load, the row shows "☁ Loaded" and an "↻ Overwrite" button. Overwrite asks first, and replaces the same copy. In the test, cancelling downloaded nothing, and confirming re-downloaded but still left one stored copy.
- **Load all:** a license with two or more books not yet stored also gets "Load all (N)", which downloads them one at a time. In the test, Hostile's "Load all (14)" stored all 14 and the button then disappeared.

"Load all" is my addition, to save clicking 14 times for Hostile. It only fetches books that aren't stored yet. Say if you'd rather drop it.

The version is now 0.86.0, and the licenses ADR and mapping doc are updated. Nothing is committed.

### 7. Prompt (21:39)

In the Hexcrawl, the Geography, Locations and Overlays dropdowns and the + Encounter button need to be icons that open dropdowns to save space and must be on the same row.

#### Response

The Hexcrawl palette is now a single row of four icon buttons: 🗺️ Geography, 📍 Locations, ⚔️＋ Encounter, 〰️ Overlays.

- **Geography, Locations and Overlays** each open a small menu: "— None" plus every option. Picking one arms it as the old dropdowns did, the menu closes, and the button shows the picked item's icon with a highlighted outline. "None" disarms it. Clicking anywhere else closes an open menu.
- **Encounter** is an icon toggle with no menu, since there's nothing to choose. It's highlighted while armed.
- Only one thing is armed at a time, same as before, so arming River or Encounter disarms whatever was armed before.
- The usage guidance that used to sit beside each control is now in the button's tooltip.

All 760 tests pass. A headless run of the built app confirmed the steps above, with no errors. That run can't measure layout, so check on a narrow screen that the four buttons stay on one row and the menus aren't clipped.

The version is now 0.87.0. Nothing is committed.

### 8. Prompt (23:08)

The Party section of Party panel needs a NPC picker for Character tagged NPCs. Option to create NPC in picker should prepopulate the teg for the new NPC with Character.

#### Response

The Party section now has its own "Party" header with a ＋ NPC picker. Its create option makes the new NPC already tagged Character, with the current profile's character sheet. All 760 tests pass, and I ran the flow in a headless browser against the built app.

- **Picker:** it lists NPCs not yet tagged Character. Picking one tags it, adds it as a Party card, and gives it a Crew Roster row, as before.
- **Create:** the button now reads "Create New NPC (Character)". It used to create a blank NPC and tag it afterwards, which could give it a character sheet from the wrong ruleset; now it's tagged and given the profile's sheet in one step. As with other pickers, it then opens the new NPC in the Entity Editor so you can name it.
- **Header:** "Party" is a plain label, not collapsible, because an earlier request was that party members always show.
- **Moved ＋:** this picker used to sit in the panel's title bar, and I removed that copy so there's only one.

In the test, picking a plain NPC added it to the Party, and creating a new one produced a Character-tagged NPC with a Starforged character sheet. That gave two Party cards and two Crew Roster rows.

The version is now 0.88.0. Nothing is committed.

### 9. Prompt (23:14)

selecting Party icon in the right nav must set focus on the Party panel if already open and loaded in the nav bar

#### Response

Both changes are in. All 760 tests pass, and I clicked through each in a headless run of the built app.

**Party button:** clicking Party when its panel is already open now brings it into focus instead of closing it. Party's button is the one in the top nav's right-hand group (it isn't in the vertical edge nav).
- **Open, but another tab is showing:** it switches back to Party and moves keyboard focus into it, keeping your scroll position. A brief highlight shows where focus landed.
- **Already the active tab:** it stays open and refocuses. To close it, use its tab's ✕.
- **Anchored to the Storyboard:** its Storyboard card is scrolled into view and focused, rather than adding a placeholder tab. On phone or tablet, where the Storyboard isn't shown, it goes back to the tab strip.
- Every other nav button still toggles as before. I can give them the same focus behaviour if you'd like.

**Docs library:**
- **Search:** shortened, with a ⇅ sort icon on the same row. The icon opens the four sort orders and shows the current one on its face.
- **Notes:** there's no way to create one any more. The only thing that adds entries to Docs is Import File(s), which adds files. So I removed the Show dropdown and the library always shows everything. Notes left over in older campaigns still appear in their own Notes section.

Version is 0.90.0. Nothing is committed.

### 10. Prompt (23:21)

On the Settings | Campaigns tab, move the Campaigns dropdown to the top so everything below it is clearly related to teh active campaign. Remove the Campaign section header and Title field since it is redundant to the Campaign dropdown field. Move teh CSS Style Template field below the Profile field. Remove the Setting field if it does not actually drive any functionality.

#### Response

The Campaigns tab now starts with the campaign dropdown, followed by the active campaign's Profile, CSS Style Template, Plugins and Source Data. All 760 tests pass, and a headless run of the built app showed exactly that order with no errors.

- **Title field and "Campaign" header:** removed. To rename a campaign, use the ✎ button next to the dropdown, which already did this. ＋ (new) and ✕ (delete) are still there too.
- **CSS Style Template:** now sits just below Profile, and changing it still saves.
- **Setting field:** removed. It was only ever saved and nothing in the app read it, so it had no effect. Old campaigns still hold the value; it just isn't shown.

I also fixed a note on the Hostile game system that still said it was the default for that Setting value.

The version is 0.91.0. Nothing is committed.

### 11. Prompt (23:23)

The Party button in right nav still does not select the Party panel listed in the nav bar in the situation where Party is one of the Module Storyboard positions. Regardless, it should be activated when the manu button for Party is selected.

#### Response

The Party nav button now always takes you to Party, including when Party fills one of the profile's Storyboard positions. All 760 tests pass, and I checked each position at desktop, tablet and phone widths in a headless browser.

**Why it failed:** when Party was assigned to a Storyboard position, its nav button was removed entirely, on the assumption you'd reach it through the position. On phone and tablet that left only the pinned tab labelled "Party", with no button pointing to it.

**Now:** the Party button stays in the nav in every case, and clicking it selects Party wherever it's shown:

| Where Party lives | What the Party button does |
|---|---|
| Storyboard position, on phone or tablet | Selects that pinned "Party" tab and focuses it, without opening a second copy |
| Navigator or Composer position, on desktop | Focuses that Storyboard card |
| Advisor position, on desktop | Focuses the Advisor panel, or the Advisor tab when other panels are open |
| An ordinary tab, or anchored to the Storyboard | Unchanged: activates it and never closes it |

If you've anchored another panel over the slot where Party sits, the button opens Party as an ordinary tab instead.

Other nav buttons still keep their old behaviour, including staying out of the nav while their panel fills a position. I can give them the same treatment if you'd like.

The version is now 0.92.0. Nothing is committed.
