# Prompts and responses, 2026-11-01

## Session 92188c6c-2ee6-4d61-9bed-70530c15c573

### 1. Prompt (22:59)

'creature concept' is not generating a result on the Navigator for a 'five leagues' campaign . The trackers in Navigator must be on the same row if they are just showing a readonly number. The generated quests must have a seeded description,conflict, opportunity populated with details appropriate to the current situation.

#### Response

All three are fixed. `npm test` passes (781), and a headless run of the built bundle under the Five Leagues profile showed all three working with no console errors. That run can't measure layout, so check the tracker row and the quest text boxes in your browser. Nothing is committed.

**Creature Concept**
- **Cause:** the generator only looked for a table group called `Xenobestiary`, which the fantasy pack names `Bestiary`. It rolled nothing, still journaled a bare heading and reported success.
- **Fix:** it now rolls either group ([worldbuilding.js](src/domain/worldbuilding.js)).
- **Packs with no creature tables:** Cyberpunk and D&D 5e have none, so the button now says that instead of adding an empty note.

**Navigator trackers**
- **Cause:** a general label style was stacking each tracker's name above its number.
- **Fix:** read-only trackers now share one row, such as `Gold Marks 0  Enemy Threat 0  Enemy Plans 0`, and wrap only if the panel is too narrow ([cockpit.css](styles/cockpit.css)).

**Generated quests**

Description, conflict and opportunity now draw on the current scene ([trade.js](src/domain/trade.js)). A real example from the test run:

> **Exorcism quest** — 4 gold marks, patron Ash Guild
> **Description:** Ash Guild at Oakhollow hires the party to drive out the spirit that haunts the place.
> **Conflict:** Sir Corvane is already in the way. Red Hand has its own stake in the outcome. A spy reporting the party's every move.
> **Opportunity:** Ash Guild guarantees follow-up work if this goes well. It could also move "Who burned the mill?" forward.

- **Where the details come from:** the scene's location, its factions, bystanders and antagonists, any Conflict at that location, open threads and foreshadowing. High Threat or low Resources and Reputation add a line too.
- **Empty scenes:** a scene with no location or cast gets only the oracle text, so set a location to see the situational details.
- **Description matches type:** I added a job description for every quest type in all four packs, because a "Monster Hunt" could previously roll "broker a truce" ([questOracles.js](src/data/questOracles.js)).
- **Patron is filled in automatically:** if you didn't pick a patron, the generator chooses a present faction or bystander, never an antagonist, and sets it as the quest's patron. You didn't ask for this, but the description needs someone doing the hiring.
- **Text boxes:** the quest fields now grow to fit their text.

**Remaining issues (not changed)**
- **Sci-fi creature text:** the fantasy `Bestiary` tables are still sci-fi wording under a new name, so a Five Leagues creature can read "a lab escapee" or "invisible to thermal and low-light optics". The generator works, but the results don't suit the setting.
- **Other empty generators:** Site Concept and Adventure Seed have no tables of their own in Cyberpunk or D&D 5e. Site Concept journals an empty heading there, and Adventure Seed journals only a complication.

Do you want me to rewrite the `Bestiary` tables for fantasy? For a Five Leagues campaign, that's the fix I'd do next.
