# Prompts and responses, 2026-11-26

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (21:15)

continue]

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 2. Prompt (21:17)

<pasted_content id="3111">
Faction relationship options are between other factions and not the party. Only the party faction affects the relationship with that faction. When clicking a faction under the faction record being edited, the other factions should not list how they are related to the party

Hexcrawl press drag on phone does not move the hex grid around or reposition to access the menu.

Dungeon crawl map pieces must delete when the X icon is pressed in edit mode on a phone. If the starting tile is deleted, warn user there is no other entrance and ask to place or convert a title as the new entrance.

Group locations by relationship type on wiki location page and the location entities panel by zone, system, planet, and otherwise linked to planet.
</pasted_content id="3111">

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (21:28)

<pasted_content id="3111">
Design a more clear guidance for using Navigator to present the structure for Acts and Scenes (for game systems with no story or encounter workflow), or Campaign Turns and Turn steps (as for 5PFH and 5LFB), or an integration of the two concepts (if such is possible to work smoothly together). The Current Timeline starts with an encounter that is not tied to Act or Scene and is unclear of its purpose in the story (though it can function to provide in media res). The association of turn steps (where campaign turns appear implied but not explicit) to scenes and encounters is unclear. Please help make a programmatic connection between turn steps and encounters where the steps would be performed. The Timeline should be very clear regarding workflow and how the story is being told such that the timeline itself can reveal the story and events. 

If it makes sense, For rulesets with workflows like 5PFH use their steps instead of Acts and Scenes. Substitute the labels for Acts with Campaign Turns and Scenes with Turn Steps.


Also, the navigator needs to guide the user in building the story in a way that aligns with the story structure of the game system. For 5PFH, it should show the campaign turn and steps (current and upcoming). Propose Act & Story basics for users running game systems without a structure. 

Include a detailed guidance on the wiki to explain campaign design, a three act story structure and other popular TTRPG guidance for building a campaign.
</pasted_content id="3111">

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

### 4. Prompt (21:53)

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

### 5. Prompt (22:10)

Starship is the default workflow for 5PFH and Planetfall, but both should be equally available if the campaign activates the optional Planetfall module. Also, correct about Five Leagues needing a license. IF one is not available, then default to Ironsworn for a fantasy genre campaign. Also, default Campaign Turn to 1 since the user begins with the first Campaign turn. There is no gameplay before turn 1.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 6. Prompt (22:17)

Reorganize timeline so that the campaign turn is the top node in the tree with turn steps under it and scenes under the turn step. When changing campaign turns, add a new node instead of just updating the informational mention of 'campaign turn #' above the tree. Also provide an explanation how acts and scenes are defined and generated in the UI as I don't see how the scenes were selected and association made for encounters and scenes

#### Response

The Timeline in turn-based games is now a tree: each Campaign Turn is a top node, with its turn steps under it, the scenes played at each step under the step, and each scene's Encounters under the scene. Changing the Campaign Turn now adds a new node. Everything is committed on `main`, merged into `server`, and live on dev as v0.130.0, with nothing pushed.

All 992 tests pass on `main`, and 1003 plus the 43 server tests pass on `server`. The new simulated-browser checks pass, as does the wider set. Four older checks needed updating:
- Two expected the old flat Timeline.
- One expected an empty-timeline message that now shows the current turn node instead.
- One used the Five Leagues profile without the license, and now ticks it first.

None of this has been tried on a real phone.

**Timeline**
- **The current turn is always a node,** marked *now*, even before anything happens in it.
- **Changing the turn adds a node:** either with ▸ at a turn's last step, or by typing a new number. Typing a Starship or Warband number didn't record anything before; it now logs the change, as Colony's already did.
- **Unmarked older items:** in your existing campaigns, scenes and Encounters that weren't tied to a step (anything before these changes) are placed by time. Anything from before a turn's first step sits under **Before the first step**.
- **Filters:** a filter that matches nothing still says "Nothing matches these filters".

**Five Parsecs with Planetfall:** with the Planetfall module on, both workflows are equally available. Both cards start open, and each has its own **＋ New Encounter for this step**, which ties the Encounter to that card's step. Starship stays the default for Encounters saved any other way. The Timeline shows each workflow's turns separately, for example "Starship · Campaign Turn 2" and "Colony · Campaign Turn 1".

**Campaign Turn starts at 1:** new campaigns start there. Existing campaigns on turn 0 (or with no turn set) move to 1 once, when opened; a real turn number is kept. Turn fields can't go below 1.

**Five Leagues without a license:** a fantasy campaign whose game system isn't owned (Five Leagues, or Shadowdark) now plays Ironsworn until you tick that license. The profile keeps Five Leagues, so it switches back as soon as you do, and Settings › Rulesets shows a note while the fallback is in effect.

**How acts, scenes and Encounters are defined and connected**

You're right that this wasn't visible before: scenes were created behind the scenes. The rules:
- **Acts:** in a game without a campaign turn, you start each act yourself with **▶ Start Act** on the Navigator's Story card. The Story card always shows the act or turn step currently being played.
- **Scenes:** a scene is never selected; the current scene is simply the latest one started. A new scene is started in one of two ways:
  - **▶ New scene** on the Story card, which I just added and which does the same as the Advisor's **▶ Continue Story**. It rolls a new scene from the oracle tables.
  - Picking the first NPC for WHO when no scene exists yet, which starts one automatically.
- **Scene to act or step:** when a scene starts, it's tagged with the act or turn step current at that moment. A scene started while you're on "Daily Life 3/8" in Turn 2 belongs to that step.
- **Encounter to scene, act and step:** saving an Encounter in the Composer records the scene currently being played, plus the act or step current at that moment.

To make this visible, the Story card now shows **Scene being played: Scene N … (at Campaign Turn 2, Daily Life 3/8)**, next to the ▶ New scene button. The Storyboard help page and the design record (`design/adr/story-structure.md`) explain the same rules.

### 7. Prompt (22:51)

CHanging campaign turn is the same as starting a new Act. The reference to campaign turn # in Timeline does not update if it is a distinct record that is built upon by turn steps and encounters and not a reference to current state. Also, each of the nodes in the timeline should be collapseable with no change in the appearance CSS

#### Response

The wider checks are still running; I'll commit once they report.
