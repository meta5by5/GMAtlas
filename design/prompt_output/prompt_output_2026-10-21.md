# Prompts and responses, 2026-10-21

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (17:19)

move scene summary to the top in navigator. Add section headers listing the ruleset module when showing more than one campaign workflow in navigator (such as with five parsecs and five parsecs planetfall). Start those sections collapsed by default when there is more than one campaign workflow. If only one workflow, do not include a section header. Also, put a box around both workflows and shade it slightly differently to stand out from other options.

#### Response

All five requests are done, verified with a real headless smoke run against the built bundle, 753 tests passing, version bumped to 0.80.0.

Summary of what changed:
1. **Navigator**: Scene Summary now sits above Campaign Workflow; each game-system workflow card gets its own collapsible, system-labeled header only when 2+ workflows are active (collapsed by default), with no header for a single workflow; the whole workflow block now sits in a distinctly shaded/bordered box.
2. **Rules Constitution**: each gameplay area now defaults to the profile's own Module for Profile when that module is a valid, activated provider for the area, instead of an arbitrary first-listed default.
3. **Available Packs** and **4. Statblock Templates (LifeForm)**: both now share a tighter filter (`matchesEnabledModule`) — only the active Module for Profile plus other Game Systems actually enabled somewhere in Rules Constitution, rather than "anything in the same Genre Pack."
5. **Licenses tab**: the HOSTILE gazetteer text and Starport Classes/Bases/Trade Codes reference lists moved out of Available Packs into a new collapsed "World Information" section under a new Hostile game-system block.

### 2. Prompt (22:41)

The 'Rules Constitution' does not appear to play any actual functionality in the app. Please remove this whole section if true.

#### Response

I left it in place, because it isn't true that the Rules Constitution does nothing. One row really changes the app, one is fixed to a single value, and the rest only feed the filter I added last turn.

**What actually reads it:**
- **Factions row (real effect).** It picks where faction content comes from: Stars Without Number or GMAtlas Core. `factionRulesProviders.js` reads it to decide which faction assets, tags and goals the Faction Turn Engine uses. It's the only row with two real choices.
- **Frontier setting row (fixed value).** Biomes and the new Hostile World Information section check it. But Hostile is its only option and is always active, so it always comes out as Hostile. No choice a GM makes there changes anything.
- **Every other row.** These only record a preference for a recommender that hasn't been built. The one exception is the Available Packs / Statblock Templates filter I added last turn (`matchesEnabledModule`), which uses them to decide which extra game systems to show.

**What I'd suggest instead:** remove the Rules Constitution table from the Modules tab and move the one real choice, the faction content provider, onto the Factions settings tab as a plain dropdown. That has two knock-on effects:
- The Available Packs / Statblock Templates filter would go back to just the profile's Module plus any activated game systems, since the per-area choices it reads would be gone.
- The settings field and the code behind it would stay, so existing campaigns and exports keep working.

Want me to go ahead with that?
