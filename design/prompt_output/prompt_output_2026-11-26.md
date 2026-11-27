# Prompts and responses, 2026-11-26

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (22:15)

continue]

#### Response

Everything you asked for since the last report is built, committed on `main`, merged into `server`, and live on dev as v0.128.0. Nothing is pushed. All 988 tests pass on `main`, and on `server` all 999 plus the 43 server tests pass. New simulated-browser checks cover each change, and the older related ones still pass; none of this has been tried on a real phone.

**The four fixes**
- **Faction relationships:** inside a faction's record, tapping a related faction now shows how the two stand toward each other, both ways. It no longer shows their standing with the party or the party's quick actions. Opening the relationship row shows the same. Anywhere else, a faction's popup still shows the party.
- **Hexcrawl on a phone:** a finger drag did nothing because touch never reached the map. One finger now moves the map and two fingers pinch-zoom. The map is shorter on a phone so you can scroll past it, and tapping a hex scrolls its menu into view.
- **Dungeon tiles:** while editing a placed tile (long-press on a phone), ✕ now deletes it after a confirm; on a brand-new tile it still cancels. Deleting the only entrance warns you there will be no other way in. The map then offers **Place a new entrance** or **Make a Tile the entrance**.
- **Location groups:** a Location's record and its wiki page group the places it links to under **Zone**, **System** (stars count), **Planet** and **Linked to the planet**, with other links after them. Settings without zones or planets, like a fantasy keep, keep the plain list.

**Story structure**
- **Picked from the game:** games with a campaign turn (5PFH, Five Leagues, Planetfall) tell their story in Campaign Turns and Turn Steps, instead of Acts and Scenes. Every other game uses Acts and Scenes. A picker on the new **Story** card at the top of the Navigator can override this.
- **Turn-based games:** the card shows the current turn and step. The step card adds **Encounters at this step**, **＋ New Encounter for this step** and **Up next** (the next three steps).
- **Other games:** the story starts with an **Opening** played in media res, which answers the loose first encounter you described. **▶ Start Act** then walks a three-act template (Setup, Confrontation, Resolution). Each act has an editable title and purpose, its guiding questions and its beats.
- **Tied to play:** every new scene, Encounter and logged turn step is tied to the act or step being played, however it was created.
- **Timeline:** grouped as Opening → Act → Scene → Encounter, or Campaign Turn → Turn Step → what was played at that step. Your existing records are placed by when they happened; nothing is rewritten.
- **Guide:** a new **Campaign design** guide covers:
  - campaign planning;
  - the three acts;
  - campaign-turn games;
  - table techniques: situations not plots, clocks, the three-clue rule, the five-room adventure, fail forward and pacing.

  I read "the wiki" as the help site, under a new **Running a campaign** section; the Story card links to it.

**Choices you may want to change**
- **Default campaigns use turns:** the default profile runs both the Planetfall Colony and the 5PFH Starship workflows, so a default campaign is in turn mode. Starship is treated as the main workflow, the one Encounters are tied to, and its card now starts open. Tell me if Colony should lead instead.
- **Five Leagues needs its license:** it isn't licensed on a fresh install. Until it's owned, its campaigns fall back to Acts and Scenes.
- **Turn 0:** a campaign still at Campaign Turn 0 shows as "Before the first Campaign Turn".

**The sync check that fails on `server`:** it's out of date, not a bug. Since "Sign in before campaigns" (ea7abc8, Nov 13), a campaign made while signed out belongs to the free version and is never uploaded on its own. The check makes one signed out and expects it to sync. I can rewrite the check to sign in first if you'd like.

### 2. Prompt (22:53)

where locations have zones for scifi, map those to fantasy versions where zone=world (or plane or similar), system=kingdom or continent of the world, and planet=region such as a valley, mountain range or city.

#### Response

Fantasy campaigns now group a Location's linked places as World, then Kingdom or continent, then Region. It's on `main`, merged into `server`, and live on dev as v0.129.0. Nothing is pushed. All 989 tests pass on `main`, and 1000 plus the 43 server tests on `server`. A simulated-browser check of a fantasy Location record passed, and the sci-fi one still does.

Both genres use the same three levels, just named for the setting. A Location's tags decide its group; the last group lists everything else linked to it:

| Level | Sci-fi | Fantasy |
|---|---|---|
| Widest | **Zone** (#zone, #sector) | **World** (#world, #plane, #realm, #cosmos) |
| Middle | **System** (#system, #star) | **Kingdom or continent** (#kingdom, #continent, #empire, #nation, #realm-kingdom) |
| Place | **Planet** (#planet, #world, #moon) | **Region** (#region, #valley, #mountains, #mountain-range, #range, #forest, #wilds, #coast, #island, #city, #town, #village) |
| Everything else | **Linked to the planet** | **Linked to the region** |

- **Which campaigns count as fantasy:** those using the Fantasy, D&D 5e or Shadowdark genre, plus Ironsworn, since it plays with the fantasy tables. Everything else, cyberpunk included, uses the sci-fi names.
- **A wiki page's place kind:** setting it to **Region** puts a Location in the Region group even without a tag.
- **#world depends on the genre:** it's the widest level in fantasy but a Planet in sci-fi, so the same Location can land in a different group if a campaign changes genre.
- **When nothing is tagged:** a setting with none of these tags still shows the plain list.

The tag lists are kept in one data file, `src/data/locationGroups.js`, so tell me if you want to add tags or rename a level.

### 3. Prompt (23:10)

Starship is the default workflow for 5PFH and Planetfall, but both should be equally available if the campaign activates the optional Planetfall module. Also, correct about Five Leagues needing a license. IF one is not available, then default to Ironsworn for a fantasy genre campaign. Also, default Campaign Turn to 1 since the user begins with the first Campaign turn. There is no gameplay before turn 1.

#### Response

The first three edits applied; the licenses page has several headings, so I'll insert the note before the first one only and finish the rest.
