# Prompts and responses, 2026-10-14

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (15:50)

Removing a Dressing icon on the Dungeon Crawl (DC) must require a double click and confirm prompt.

The DC tile format should only be selectable once when creating the map, after which it is hidden.

The name of the floor must be editable.
The Link Location button must link to a Location entity. After linking to it, the link button should open the Location entity record. When creating a link, the map should be a link entry in the entity record. From the entity record, you should see the mapname listed as a link and clicking the link should navigate to the map. 

The floor levels dropdown should be an icon of several stacked rectangles representing levels or floors. the dropdown would appear when clicking the icon.
The tooltip must be on the top row right-aligned from the title "Dungeon Crawl".
Replace the chips showing the maps with a dropdown selecting the active map. NExt tot the dorpdown is a pencil icon to edit the map name. To the right of that is the Dressing dropdown and an icon showing Merge for merging the tiles.Under the manu and above the map should be the list of linked location chips. 

Below the enlarged map tile picture needs to be a key explaining the color and number coding used in the tiles to represent encounter options per FlexTale.

#### Response

All clean — 714 tests pass, build succeeds, no stray files from this session's work (the screenshot in `tests/` is yours from earlier, not touched).

All 8 requested changes are implemented and verified via a 37-check headless smoke test:

1. **Dressing removal** — now requires a double-click plus a confirm prompt; a single click does nothing.
2. **Tile format (Pack)** — chosen once in the "+ New Map" dialog (which gained a real `<select>` field), then permanently locked in — the toolbar's old Pack dropdown is gone.
3. **Floor name** — the Floor switcher now shows each floor's own real, editable name alongside its structural label (e.g. "Crypt Depths (B1)").
4. **Location linking** — linking now shows the Location as a clickable chip (opens its record); the Location's own Entity Editor gained a new "Dungeon Maps" section listing every map linked to it, each a clickable chip that navigates straight back to that map.
5. **Floor icon** — a stacked-rectangles icon now sits over the real native `<select>`; clicking the icon opens the floor picker.
6. **Tooltip placement** — moved to the drawer's own title row, right-aligned next to "Dungeon Crawl" (same mechanism Guide/Documents already use).
7. **Toolbar redesign** — map chips replaced by a dropdown, followed by pencil (rename), Dressing dropdown, and an icon-only Merge toggle, in that order; linked-location chips now sit in their own row between the toolbar and the grid.
8. **FlexCrawl content key** — a real legend (sourced directly from the FlexCrawl Toolkit PDF's own Table 18) now appears below the enlarged tile view, explaining the 7 color-coded content categories plus the secret-door marker — shown only for the real `dungeon` pack, since the two procedural packs have no such markers.

### 2. Prompt (16:16)

Associate all the world profile and demographics fields and sections under a Location entity type to the scifi genre and add a protected tag for Location types called World that adds those sections and fields to the entity record. For all fantasy Location entity types, create a robust list of location-defining fields that map to oracles so they can be autopopulated. Include fields considered popular, helpful and story-building across most internet TTRPG sources.

#### Response

I'll check back shortly once the research comes back, and then design the approach for both the World-tag gating and the fantasy location oracle fields.

### 3. Prompt (16:19)

<task-notification>
<task-id>af766786645fc236e</task-id>
<tool-use-id>toolu_019m4amVLC6SQx7yBfbNdq7j</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\af766786645fc236e.output</output-file>
<status>completed</status>
<summary>Agent "Research protected tags and oracle-field linking" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I've finished the research; no files were modified. Several of your assumptions don't match the code, so please read these four points first:

- **Protected tags:** only `#character` plus the Hexcrawl encounter labels are protected. `#base`, `#system`, `#star` and `#lifeform` are not.
- **No roll-into-field mechanism in the Entity Editor:** there is no `data-oracle-field-roll`. The 🔮 icon only opens the Oracle drawer filtered by tag. `hex`, `biome` and `worldSize` have no oracle links, so no 🔮 shows for them.
- **The UWP gate does not check the genre pack:** `resolveActiveProviderChoice(doc, 'frontier-setting')` returns `'hostile'` for fantasy campaigns too. So World Profile and World Demographics render (collapsed) on every Location, including fantasy ones.
- **`src/core/schema.js` has no per-genre field scaffolding.**

---

## 1. Protected entity tags

**Definition** is in `C:\Dev\GMAtlas\src\ui\drawers\index.js:1375-1380`, not `entities.js`:
```js
const PROTECTED_ENTITY_TAGS = ['character'];
export function isProtectedEntityTag(tag) {
  const clean = String(tag || '').toLowerCase();
  if (PROTECTED_ENTITY_TAGS.includes(clean)) return true;
  return HEXCRAWL_THREAT_ICONS.some((i) =&gt; i.label.toLowerCase() === clean);
}
```
The complete protected set is:
- `character`
- Every label in `C:\Dev\GMAtlas\src\data\hexcrawlIcons.js:100-115`: `Monster Lair`, `Bandits / Raiders`, `Hazard`, `Cursed / Anomaly`, `Patrol`, `Ruins`, `Town`, `City`, `Keep`, `Unknown`.

**Where it's used:**
- **Chip UI** (`drawers/index.js:1386-1393`): protected tags get the class `tag-chip-protected` and a 🔒 span.
- **Remove handler** (`C:\Dev\GMAtlas\src\ui\shell.js:2861-2881`):
```js
if (tag.toLowerCase() === 'character') {
  if (!window.confirm('Remove the "character" tag? ...')) return;
  return store.update((d) =&gt; setCharacterStatblocksArchived(syncCrewRosterWithParty(removeEntityTag(d, active, tag)), active, true));
}
if (isProtectedEntityTag(tag)) {
  if (!window.confirm(`Remove the protected "${tag}" tag?`)) return;
}
return store.update((d) =&gt; syncCrewRosterWithParty(removeEntityTag(d, active, tag)));
```

**Seeds** (`C:\Dev\GMAtlas\src\data\entityTagSeeds.js`):
- `ENTITY_TAG_SEEDS_BY_GENRE` (lines 17-38) is keyed by genre pack, then entity type. Only `'sci-fi-generic'` and `fantasy` exist; cyberpunk and dnd5e return `[]`.
  - Fantasy location seeds: `['Village', 'Castle', 'Forest', 'Dungeon', 'Temple', 'Trade Town']` (line 30).
  - Sci-fi location seeds: `['Space Station', 'Colony', 'Derelict', 'Frontier Outpost', 'Megacity', 'Asteroid Base']` (line 20).
- `RESERVED_NPC_TAG_SEEDS = ['character']` (line 51) is always placed first for npc.
- `FIVELEAGUES_LOCATION_TAG_SEEDS` and `locationTagSeedsFor` are at lines 73-83 (see §4).
- They are consumed in `C:\Dev\GMAtlas\src\domain\entities.js:824-827`:
```js
const genrePack = (campaign.settings &amp;&amp; campaign.settings.genrePack) || 'sci-fi-generic';
const seeds = entityType === 'location'
  ? locationTagSeedsFor(genrePack, campaign.settings &amp;&amp; campaign.settings.statRuleset)
  : entityTagSeedsFor(genrePack, entityType);
```

**Tag-gated sections** in `drawers/index.js`. These are plain, case-sensitive `includes` checks:
- **Example 1, World Profile** (`:981-983`, `:1021`, `:1036`): system/star tags show Hex/Zone and hide the planet fields.
```js
const isStarTagged = (e.tags || []).includes('star');
const isSystemTagged = (e.tags || []).includes('system');
...
${(isSystemTagged || isStarTagged) ? `&lt;div class="faction-stats-row"&gt; ...Hex/Zone... ` : ''}
${(isSystemTagged || isStarTagged) ? '&lt;p class="dim small"&gt;This Location is a system or star — planet-only fields are hidden.&lt;/p&gt;' : ` ...worldSize/atmosphere/biome/hydrographics/gasGiant... `}
```
- **Example 2, World Demographics** (`:1064`): the whole card is hidden for system or star.
```js
if ((e.tags || []).includes('system') || (e.tags || []).includes('star')) return '';
```
- **Example 3, `#base` as a picker source** (`:1082`):
```js
const baseLocations = listEntities(doc).filter((l) =&gt; l.type === 'location' &amp;&amp; (l.tags || []).includes('base'));
```

## 2. 🔮 oracle-link icon and field→oracle mapping

**Functions** (`drawers/index.js:324-346`, full bodies):
```js
function oracleLinkIcon(entityType, field) {
  const tags = oracleLinkTagsFor(entityType, field);
  if (!tags) return '';
  return `&lt;button class="icon-btn icon-mono" data-oracle-field-link="${entityType}.${field}" title="Jump to relevant Oracle table(s): ${tags.map((t) =&gt; esc(t)).join(', ')}" aria-label="Jump to relevant Oracle tables"&gt;🔮&lt;/button&gt;`;
}
function fieldLabelRow(text, entityType, field, hint, extra = '') {
  return `&lt;span class="field-label-row"&gt;${esc(text)}${hint ? ` &lt;span class="field-label-hint"&gt;${esc(hint)}&lt;/span&gt;` : ''}${oracleLinkIcon(entityType, field)}${extra}&lt;/span&gt;`;
}
```

**Registry:** `C:\Dev\GMAtlas\src\data\entityFieldOracleLinks.js:9-47`, `ENTITY_FIELD_ORACLE_LINKS`. It maps `"type.field"` to oracle **tags**, not table paths:
```js
'location.overview': ['setting'],
'location.revealed': ['secret'],
'faction.hq': ['setting', 'leadership'],
'where.siteDescription': ['site'],
```
There are no entries for `location.hex`, `biome` or `worldSize`, so `fieldLabelRow(..., 'location', 'biome')` renders no 🔮.

**Tags → tables:** `C:\Dev\GMAtlas\src\data\oracleTagSeeds.js:11-34`, for example `'Settlements&gt;Settlement Type': ['setting']` and `'Settlements&gt;Authority': ['leadership']`. A test in `tests/domain.test.js` requires every linked tag to have at least one seeded table. Linked tags are also locked from removal (`C:\Dev\GMAtlas\src\domain\oracles.js:159`).

**Click handler** (`shell.js:3211-3217`). It navigates only; it does not roll:
```js
const oracleFieldLink = hit('[data-oracle-field-link]');
if (oracleFieldLink) {
  const [entityType, field] = oracleFieldLink.dataset.oracleFieldLink.split('.');
  const tags = oracleLinkTagsFor(entityType, field);
  if (tags) { oracleTagFilter = tags; oracleFilter = ''; openDrawerTab('oracle'); render(); }
  return;
}
```

**Existing "roll into a field" patterns.** These are the ones to mirror, since each maps one field to one table path:
- `LOCATION_SENSORY_ORACLE_PATH` (`entities.js:370-374`):
  ```js
  sights: ['Location Themes', 'Sight'],
  smells: ['Location Themes', 'Smell'],
  sounds: ['Location Themes', 'Sound'],
  ```
- `rollLocationSensoryField` (`C:\Dev\GMAtlas\src\domain\session.js:481-493`):
```js
const path = LOCATION_SENSORY_ORACLE_PATH[field];
if (!e || e.type !== 'location' || !path) return next;
const entries = currentTableEntries(next, path);
if (!entries.length) return next;
const index = Math.floor(rng() * entries.length);
e[field] = entries[index];
...
e.sensorySource[field] = { path, index };
```
  - Its edit counterpart, `editLocationSensoryField` (`session.js:525-534`), writes edits back to the source table entry through `sensorySource`.
  - Handler: `shell.js:4944-4948`, `data-location-sensory-roll="${locId}::sights"`.
  - UI: `C:\Dev\GMAtlas\src\ui\workspace\index.js:426-428`, via `oracleFieldRow(...)`.
- `WHERE_DETAIL_ORACLE_PATH` + `rollWhereDetailField` (`session.js:499-520`), handled by `data-where-field-roll` (`shell.js:3078-3081`). The button is at `workspace/index.js:348`.
- `NPC_SCENE_FIELD_ORACLE_PATH` (`C:\Dev\GMAtlas\src\domain\scenes.js:224`), handled by `data-scene-npc-roll` (`shell.js:4575`).

## 3. Genre detection for Location sections

**`resolveBiomeGenrePackId`** (`drawers/index.js:101-105`):
```js
function resolveBiomeGenrePackId(doc) {
  const genrePack = doc.settings.genrePack || 'sci-fi-generic';
  if (genrePack === 'sci-fi-generic') return resolveActiveProviderChoice(doc, 'frontier-setting') || 'hostile';
  return genrePack;
}
```
- For `fantasy` it returns `'fantasy'`, which selects the fantasy biomes in `C:\Dev\GMAtlas\src\data\biomes.js:66-81` (deep-forest, mountains, coastal, swamp-marsh, plains-farmland, badlands-frontier).
- The filter is `biomesForGenrePack` at `biomes.js:93-95`.

**`worldProfileSection` (`drawers/index.js:979-1050`)**, quoted verbatim apart from the section noted:
```js
function worldProfileSection(doc, e, ui = {}) {
  if (e.type !== 'location') return '';
  const isStarTagged = (e.tags || []).includes('star');
  const isSystemTagged = (e.tags || []).includes('system');
  const hasAny = e.hex || e.zone || e.worldSize || e.atmosphere || e.biome || e.hydrographics || e.gasGiant || isStarTagged || isSystemTagged;
  // (comment lines 984-991)
  if (!hasAny &amp;&amp; resolveActiveProviderChoice(doc, 'frontier-setting') !== 'hostile') return '';
  // (comment lines 993-997)
  const worldProfileKey = `entityWorldProfile:${e.id}`;
  const open = !isPartySectionCollapsed(ui, worldProfileKey, true);
  const codeSelect = (field, label, table, value) =&gt; `
    &lt;label class="field-label"&gt;${fieldLabelRow(label, 'location', field)}
      &lt;select data-entity-field="${field}"&gt;
        &lt;option value="" ${!value ? 'selected' : ''}&gt;— unset —&lt;/option&gt;
        ${table.map((t) =&gt; `&lt;option value="${esc(t.code)}" ${value === t.code ? 'selected' : ''}&gt;${esc(t.code)} — ${esc(t.label)}&lt;/option&gt;`).join('')}
      &lt;/select&gt;
    &lt;/label&gt;`;
  const biomes = biomesForGenrePack(resolveBiomeGenrePackId(doc));
  const system = getSystemForLocation(doc, e.id);
  const star = getStarForLocation(doc, e.id);
  const hexZone = (isSystemTagged || isStarTagged) ? getHexZoneForLocation(doc, e.id) : null;
  const overriddenBy = hexZone &amp;&amp; hexZone.overriddenBy;
  return `
    &lt;div class="faction-card"&gt;
      ${partySectionHeaderHtml(worldProfileKey, 'World Profile (UWP)', !open)}
      ${open ? `
      &lt;p class="dim small"&gt;HOSTILE's own Universal World Profile format — ...&lt;/p&gt;
      ...System/Star entity-chip summary (1017-1020)...
      ...Hex/Zone inputs gated on (isSystemTagged || isStarTagged), with overriddenBy read-only variant (1021-1035)...
      ${(isSystemTagged || isStarTagged) ? '&lt;p ...&gt;planet-only fields are hidden.&lt;/p&gt;' : `
      ${codeSelect('worldSize', 'World Size', WORLD_SIZES, e.worldSize)}
      ${codeSelect('atmosphere', 'Atmosphere', ATMOSPHERES, e.atmosphere)}
      &lt;label class="field-label"&gt;${fieldLabelRow('Biome', 'location', 'biome')}
        &lt;select data-entity-field="biome"&gt; ...biomes.map(...)... &lt;/select&gt;
      &lt;/label&gt;
      ${codeSelect('hydrographics', 'Hydrographics', HYDROGRAPHICS, e.hydrographics)}
      &lt;label class="chip sm"&gt;&lt;input type="checkbox" data-entity-field="gasGiant" ${e.gasGiant ? 'checked' : ''}&gt; Gas giant present in system&lt;/label&gt;
      `}
      ` : ''}
    &lt;/div&gt;`;
}
```
I quoted lines 1012-1050 in full during research; I abbreviated them here to keep under the word limit. Read `drawers/index.js:1012-1050` directly for every line of the template.

**`worldDemographicsSection` (`:1062-1133`):**
```js
function worldDemographicsSection(doc, e, ui = {}) {
  if (e.type !== 'location') return '';
  if ((e.tags || []).includes('system') || (e.tags || []).includes('star')) return '';
  const hasAny = e.starport || (e.bases &amp;&amp; e.bases.length) || e.techLevel || e.lawLevel ||
    (e.tradeCodes &amp;&amp; e.tradeCodes.length) || e.developmentLevel || e.population || e.government;
  // Phase A audit: same repoint as worldProfileSection's own identical gate.
  if (!hasAny &amp;&amp; resolveActiveProviderChoice(doc, 'frontier-setting') !== 'hostile') return '';
  const worldDemoKey = `entityWorldDemographics:${e.id}`;
  const open = !isPartySectionCollapsed(ui, worldDemoKey, true);
  // same codeSelect helper
  const baseLocations = listEntities(doc).filter((l) =&gt; l.type === 'location' &amp;&amp; (l.tags || []).includes('base'));
  const devTypes = economyTypesForModel(doc.settings.tradeEconomyModel || 'hostile');
  ...
```
The body then renders, in order:
- `starport`
- Bases chips plus an add-select (`data-entity-base-add`)
- `&lt;hr&gt;`
- `techLevel` input and `lawLevel` select
- Trade Codes chips plus a select
- `developmentLevel` (labelled "Economy")
- `population` and `government`

**Callers:** both sections are called unconditionally at `drawers/index.js:473-474`, after `npcSection`, `factionSection` and `conflictSection`.

**`resolveActiveProviderChoice`** (`C:\Dev\GMAtlas\src\data\rulesConstitution.js:227-234`):
```js
export function resolveActiveProviderChoice(campaign, areaId) {
  const area = GAMEPLAY_AREAS.find((a) =&gt; a.id === areaId);
  if (!area) return null;
  const chosen = resolveProviderChoice(campaign &amp;&amp; campaign.settings, areaId);
  if (isGameSystemActivated(campaign, chosen)) return chosen;
  const coreFallback = area.providers.find((p) =&gt; GMATLAS_CORE_IDS.includes(p));
  return coreFallback || null;
}
```
- `resolveProviderChoice` (`:202-207`) returns `settings.rulesProviderChoices[areaId] || area.providers[0]`.
- The `frontier-setting` area is `{ providers: ['hostile'] }` (`:149`).
- `hostile` has no `requiresActivation` (`:59`), so it is always activated.
- **Result:** it returns `'hostile'` for both sci-fi and fantasy campaigns. It ignores genre pack completely; only an explicit `rulesProviderChoices['frontier-setting']` can change it. So the `!== 'hostile'` gate never hides these sections, and fantasy Locations currently get the UWP cards.
- **To gate by genre:** check `doc.settings.genrePack` directly, or use `genrePackIdForRuleset` (`:189-192`) or `RULES_PROVIDERS[x].genrePackId`.

## 4. Existing fantasy location content

- **`entityTagSeeds.js:73`:**
  ```js
  FIVELEAGUES_LOCATION_TAG_SEEDS = ['Settlement', 'Enemy Camp', 'Enemy Hideout', 'Delve', 'Monster Lair', 'Unexplored Location'];
  ```
  `locationTagSeedsFor` (`:80-83`) returns this list when `statRulesetId === 'fiveleagues'` (an override, not a merge); otherwise it falls back to `entityTagSeedsFor(genrePackId, 'location')`.
- **`C:\Dev\GMAtlas\src\data\locationTypeIcons.js:25-32`:** `FIVELEAGUES_LOCATION_TYPE_ICONS` (keys settlement, enemy-camp, enemy-hideout, delve, monster-lair, unexplored). These are stored as `e.locationTypeIcon` and read by the Hexcrawl grid at `drawers/index.js:5470`.
  - The picker `entityLocationTypeIconPicker(Html)` is referenced in comments but does not exist anywhere in `src`.
- **`C:\Dev\GMAtlas\src\data\hexcrawlIcons.js:111-113`:** Town, City and Keep threat icons. These are also protected tags.
- **Fantasy oracle tables** (`C:\Dev\GMAtlas\src\data\tables-fantasy-full.js`, the `fantasy` pack):
  - `"Realms"` (`:133`): Realm Type, Realm Traits, Wilderness Peril, ...
  - `"Settlements"` (`:158-199`): `Settlement Type`, `First Look`, `Authority` (the closest thing to a "ruler" table, e.g. `"town reeve", "elected village council", "garrison commander", ...`), `Settlement Trouble`, `Settlement Project`.
  - `"Districts"` (`:200`, nested)
  - `"Location Themes"` (`:714`)
  - `"Kingdoms &amp; Settlements"` (`:1276-1287`): Settlement Problem, Local Color
  - `"Realm &amp; Kingdom Creation"` (`:1264`): Kingdom Pressure, Road Event
  - `"Settlements and Expeditions"` (`:1130`): Settlement Pressure, ...
  - `"Frontier Society"` (`:1469`), `"Noble Houses &amp; Guilds"` (`:1288`), `"Site Concept"` (`:1404`)
  - Much of this content is reskinned sci-fi (e.g. "irrigation enzymes", "union organizers", "outer moon").
- **Group** (`C:\Dev\GMAtlas\src\data\oracleGroups.js:45`):
  ```js
  { label: '🗺️ Locations', children: ['Realms', 'Settlements', 'Districts', 'Location Themes', 'Site Concept', 'Realm &amp; Kingdom Creation', 'Kingdoms &amp; Settlements', 'Settlements and Expeditions', 'Vaults / Ruins', 'Ruined Holds'] }
  ```
- The sci-fi `tables.js:244` also has a `"Settlements"` group with the same subtable names, so tag seeds like `Settlements&gt;Authority` resolve in both packs.
- There are no dedicated "notable feature" or "ruler" tables.

## 5. Location entity schema

**`ensureLocationFields`** (`C:\Dev\GMAtlas\src\domain\entities.js:345-365`):
```js
function ensureLocationFields(e) {
  if (e.type !== 'location') return;
  if (e.starSystemId === undefined) e.starSystemId = null;
  if (e.starId === undefined) e.starId = null;
  if (e.colonyBaseId === undefined) e.colonyBaseId = null;
  if (e.districtId === undefined) e.districtId = null;
  if (e.developmentLevel === undefined) e.developmentLevel = '';
  if (e.biome === undefined) e.biome = '';
  if (e.locationStory === undefined) e.locationStory = '';
  if (e.sights === undefined) e.sights = '';
  if (e.smells === undefined) e.smells = '';
  if (e.sounds === undefined) e.sounds = '';
  if (!e.sensorySource || typeof e.sensorySource !== 'object') e.sensorySource = { sights: null, smells: null, sounds: null };
  ensureWorldProfileFields(e);
}
```

**`ensureWorldProfileFields`** (`:298-316`) defaults these fields:
- To `''`: `hex`, `zone`, `starport`, `worldSize`, `atmosphere`, `hydrographics`, `population`, `government`, `lawLevel`, `techLevel`, `starSystem`, `sector`, `objectType`
- To `[]`: `bases`, `tradeCodes`
- To `false`: `gasGiant`

Related constant: `LOCATION_OBJECT_TYPES` (`:297`).

**Call sites:** `ensureLocationFields` runs at `entities.js:590`, `615` and `646`, and after every `updateEntity` (`:739`). This is a lazy, set-on-touch migration that never strips fields. The editor writes simple fields through `data-entity-field="x"`.

**`schema.js`:**
- There is no per-genre field scaffolding.
- `genrePack` exists only as an inert legacy value, `settings.genrePack: 'hostile'` (`:281`).
- The live value is on the Rules Profile: `ruleset.genrePack: 'sci-fi-generic'` (`:399`). It is overlaid onto `doc.settings` (comment at `:270-280`).

**Genre-keyed data patterns to mirror:**
- `ENTITY_TAG_SEEDS_BY_GENRE[pack][type]`
- `BIOMES[].genrePack` plus `biomesForGenrePack`
- `BESTIARY_TERM[pack]` (`genrePacks.js:102`)
- `ORACLE_GROUPS_FANTASY`

## 6. GENRE_PACKS

From `C:\Dev\GMAtlas\src\data\genrePacks.js:29-76`:

| id | label | tables | gameSystemIds |
|---|---|---|---|
| `sci-fi-generic` | Sci-Fi (generic) | `SCENE_TABLES` | hostile, starforged, fivepfh, traveller, swn, planetfall, gmatlascore, sagaatlas |
| `cyberpunk` | Cyberpunk / Shadowrun | `CYBERPUNK_TABLES` | [] |
| `fantasy` | Fantasy (generic) | `FANTASY_FULL_TABLES` | fiveleagues |
| `dnd5e` | D&amp;D 5e | `DND5E_TABLES` | dnd5e |

- **Aliases and fallback:** `LEGACY_GENRE_PACK_IDS = { hostile: 'sci-fi-generic' }` (`:85`). `findGenrePack` falls back to `GENRE_PACKS[0]` (`:91-94`).
- **Sci-fi:** `sci-fi-generic`, legacy `hostile`, and `cyberpunk` (treated as "LifeForm", not "Bestiary").
- **Fantasy:** `fantasy` and `dnd5e`.
- There is no `isFantasy` helper. The nearest existing classification is `BESTIARY_TERM`:
  ```js
  { 'sci-fi-generic': 'LifeForm', hostile: 'LifeForm', cyberpunk: 'LifeForm', fantasy: 'Bestiary', dnd5e: 'Bestiary' }
  ```</result>
<usage><subagent_tokens>87428</subagent_tokens><tool_uses>32</tool_uses><duration_ms>137012</duration_ms></usage>
</task-notification>

#### Response

This was already completed earlier in the conversation — the research agent finished, I synthesized its findings, and fully implemented, tested, and shipped the feature:

- **#World protected tag** gating World Profile/Demographics sections to sci-fi genre + explicit tagging, with a migration backfill for existing data.
- **9 new oracle-backed fantasy location fields** (Settlement Type, Notable Feature, Ruling Authority, Current Trouble, Current Project, Local Color, Trade & Resources, Realm Type, Danger), each rollable from a real fantasy oracle table.

All 718 tests pass, the build is clean, and a 15-check smoke test verified the full flow. No further action needed on this — this wakeup is a stale duplicate of a check that already resolved. Let me know if you'd like anything adjusted or want to move on to something else.

### 4. Prompt (19:20)

The location tags need to have genre-specific options. The random oracle options for the new location fields are loading scifi options. Reassign the scifi oracles to scifi and make a complete set of fantasy oracle options. If there is already a scifi set of oracles and the current set is for fantasy, then revise the oracle options to fantasy equivalents.

#### Response

All clean — 719 tests pass, build succeeds.

**What I found and fixed:**

1. **A real architecture bug** (bigger than just your new fields): `rollOracle` and 4 sibling roll functions all read which genre pack's tables to use from `campaign.settings.genrePack` — but that field is only reliable at render time. Every one of these functions actually runs *inside* a `store.update()` call, which hands them the raw, un-overlaid document — and switching a campaign's active Rules Profile never updates that raw document's own stale genre field. I confirmed this directly: under the fantasy profile, a roll was silently pulling "refugee habitat" (the sci-fi entry) instead of "refugee camp" (the fantasy one). Fixed by threading an explicit `genrePack` override from the correctly-resolved `store.get()` value through all ~10 call sites — this fixes *every* oracle roll in the app under a non-default genre profile, not just the Location fields.

2. **Genuinely thin content**: several of the fantasy tables your new fields roll from turned out to be sci-fi reskins ("irrigation works malfunction," "heat bloom visible to predators," "refinery shadows") left over from an earlier session. Rewrote 8 tables (Settlement Type, First Look, Authority, Settlement Trouble, Settlement Project, Local Color, Realm Type, Wilderness Peril) with genuinely fantasy-flavored equivalents.

3. **Tag seeds**: I checked this directly — tag suggestions were already correctly genre-scoped (they're only ever resolved at render time), so no separate bug there.

Verified end-to-end with a smoke test that reproduces the real trigger (switching the active profile, not just a test fixture) and confirms the roll now correctly returns fantasy content.

### 5. Prompt (19:40)

the tag field needs a dropdown listing the protected and entity-specific options for consistency.

#### Response

All clean, 719 tests pass, build succeeds.

Added a real `<select>` dropdown next to the existing free-text tag input, listing the exact same vocabulary (protected tags marked with 🔒, entity-type-specific genre seeds, and already-used tags) that the old datalist offered — using the same "blank placeholder → commits on change → resets" pattern already established for the Base/Trade Code add-selects elsewhere in the Entity Editor. Picking a tag from the dropdown and typing a custom one both go through the same shared logic now, so Crew Roster sync, Character Sheet un-archiving, and vehicle reconciliation all still fire correctly either way. Verified end-to-end with a smoke test.

### 6. Prompt (19:47)

Hexcrawl still does not render on the mobile. see tests\Screenshot_20261011_233537_Firefox.jpg

#### Response

Thanks — that's a genuinely fresh screenshot (different time, battery, tab count), confirming the bug is still real and not just stale evidence. But it's still the Hexcrawl panel itself, not the Settings → Build screen I was hoping to see.

Could you navigate to **Settings → Build** on that same phone and send a screenshot of the version number shown there? That's the one check that tells us definitively whether the device is running the latest code (should read **v0.44.2**) or something older/cached — which determines whether I'm chasing a real unresolved bug or a deployment issue.

### 7. Prompt (19:53)

the build is v0.44.0

#### Response

You've hit your session limit · resets 8:50pm (America/Chicago)

### 8. Prompt (20:51)

continue

#### Response

All clean, 719 tests pass, build succeeds (v0.44.3).

**Summary of this investigation round:**

First confirmed via your Settings → Build screenshot that the device was running v0.44.0, which *already includes* the earlier CSS simplification fix — so this wasn't stale deployment, it's a genuinely unresolved bug. I then built a real-bundle smoke test that executes the actual compiled `dist/app.bundle.js` as a classic script (not an ES-module import like every previous test), confirming the bundler isn't mangling anything and that realistic scenarios (real map data, zoom gestures, tab switching) all render correctly in a headless environment.

That narrowed it to something only a real mobile browser's layout/compositor could exhibit. I found a concrete, previously-overlooked gap: `touch-action` is never set anywhere in the stylesheet, for any pan/zoom surface. Without it, a touch-drag over the Hexcrawl viewport gets handed to the browser's native scroll machinery instead of this app's own camera-drag code — and Firefox for Android has documented compositor desync issues with exactly this nested-scroll shape, where content can go blank until an unrelated repaint, while the chrome outside the scrolling region (title/✕) stays visible. That matches your screenshots precisely. Added `touch-action: none` as the standard fix.

Separately, I found and hardened a real gap while investigating: a debounced pan/zoom recalculation function ran completely outside the app's render-error safety net, with no bounds-checking — fixed with its own try/catch and validation regardless of whether it's related.

I want to be direct about confidence: **this is the most promising lead after extensive investigation, not a confirmed fix** — I have no real mobile device or browser available here to verify it. Please rebuild, reload fresh on the phone, and let me know whether it actually resolves it.

### 9. Prompt (21:02)

latest from LiveServer instance assets\Screenshot_20261014_205844_Firefox.jpg

#### Response

All clean, 719 tests pass, build succeeds (v0.44.4).

**Summary:** Your Chrome-vs-Firefox test was the breakthrough — same device, same data, same URL, works in one browser and not the other. That ruled out any JS or data bug outright and pointed at a Gecko-specific rendering/performance issue. Looking at it through that lens, each hex cell renders an SVG + a `clip-path`'d div + up to 12 corner/edge buttons — the old default view rendered 289 hexes on first paint (potentially 4000+ DOM nodes), which is exactly the kind of workload known to overwhelm mobile GPU compositors on Gecko while Chrome handles it fine. I cut the initial render down to 121 hexes (58% fewer); the existing pan/zoom range-growing logic still expands it on demand, so nothing about exploring the map changes.

I also noticed two of your bug-report screenshots had gone missing from `tests/` — I checked thoroughly that nothing I ran this session caused it, then restored them safely from git history.

As before, I want to be direct: this is a well-evidenced lead (backed by your actual cross-browser test), not a confirmed fix — please rebuild and test on the real device again.

### 10. Prompt (21:14)

Hexcrawl fails to load on Chrome when you make it a selected position on the Storyboard. This also works on Frifox when you disassociate from the Storyboard and open from the right menu

#### Response

All verification passes: 719 tests, clean bundle syntax, no stray files left behind (smoke test deleted, jsdom/fake-indexeddb uninstalled).

**Summary of this fix (v0.44.5):** I investigated the new report — "Hexcrawl fails to load on Chrome when you make it a selected position on the Storyboard" — with a real-bundle smoke test that proved the DOM content is correct and complete even in the Storyboard-position context (ruling out any logic/dispatch bug). That narrowed it to CSS: `.workspace-card-body` has the same "flex item allowed to collapse to zero" shape that caused the earlier drawer-tab blank-panel bug, but here it's deliberately load-bearing (gives Composer/Navigator independent scrollbars) so it can't just be removed. I added a `min-height: 240px` floor on `.workspace-card` itself as a defensive fix that doesn't disturb the independent-scroll behavior.

**Important caveat, same as every prior Hexcrawl fix this session**: jsdom can't run a real layout engine, so this can't be verified as actually fixing the visual collapse — only that it doesn't break anything and targets the right class of bug. You'll need to confirm on your real device (both Chrome and Firefox, Hexcrawl set as a Storyboard position) whether this resolves it. If it doesn't, the next useful piece of information would be: when you look at the Composer card with Hexcrawl assigned, is there *any* visible height to the card at all (even empty/gray), or does the whole card itself disappear?

### 11. Prompt (21:37)

the issue is that when hexcrawl is assigned to a storyboard position, it must also be checked as an enabled module. So when it is assigned to a storyboard position, also select the checkbox.

#### Response

Fixed at the root (v0.44.6): `setStoryboardPosition` in [rulesProfiles.js](src/domain/rulesProfiles.js#L37) now force-enables the assigned module's `moduleEnabled` flag whenever the content id is a real gateable module — which was the actual cause (`renderPositionContent` gates on `isModuleVisible`, but the ordinary drawer-tab path never did, exactly matching your "works from the menu, blank as a position" observation). Added a domain test for it (720 passing), rebuilt, and verified clean.

### 12. Prompt (21:52)

Group the options across the tabs in settings into functional groups that can process features related to the same ruleset. here are some initial changes:

Dice - unchanged tab
Turn Step - move to a sub-tab on the Ruleset Profile Editor Tab. Filter the rulesets to show those related to the selected ruleset being modified in the editor.

Campaigns

	Reorganize into a dropdown of existing Campaigns with the usual "+" button to create a new one. Then filter all the content under it to what is associated to the selected ruleset.
	
	Show the Profile as a required field for new campaigns
		
	Include buttons for the following modules. Show these with checkboxes based upon the following conditions indicated:
	
		Add subheader "Ruleset-specific"
		Show only if Ruleset = "Five Parsecs from Home"
			Campaign 
			World 

		Show only if Ruleset = "Five Leagues from Borderlands"
			Hexcrawl 
			
		Add subheader "General Modules"
		Trade
		Battlemap
		Graph
		Faction Events

	
Trade & Economy | no change

Ruleset Profile Editor | tab rename to "Rulesets"

	Rules Profiles | no change
		change "Editing" field label to "Displayed for Edit"

	insert HR line

	Genre Pack | place here
		

	Change "Stat system" to "Game System Ruleset" and place here
		Change "Default ruleset" to "Ruleset for Profile"
	
		Include default called "Default (Starforged)" if Genre is SciFi
		Include default called "Default (Ironforged)" if Genre is Fantasy


	Storyboard browser positions | place here
		
		change "Composer" field label to "Left side (default Composer)"
		change "Navigator" field label to "Middle section (default Navigator)"
		change "Advisor" field label to "Right side (default Advisor)" 


	Statblock Templates (Bestiary) | Move from 'GEnre & Rules' to here and filter each template to the corresponding Ruleset. If it doesn't have an obvious ruleset alignment, map it to "Default (sci Fi)"

	Available Packs | General >> move to Rulesets tab

		List the packs associated only to the ruleset. Functionality remains the same, but the available packs need to be filtered to display only if  associated to the ruleset

		
		move the "Data packs" text block on General tab after Restore Last Backup button to here in Rulesets
			Add to the importable entries under the Available Packs section as import buttons
		
		HOSTILE Canon Locations >> Move from Trade & Economy to Rulesets 
			Reformat this button to look the same as other data packs



Factions | new tab
	Faction Pacing | General >> Factions tab
	
	Add a checkbox that links to all Faction-related Oracles to enable access or not.


General | no change in tab location

	Data (local-first) | no change
		Rename to "Data Management"
	
	Update checkbox "Include attached files in this export" to "Include DOC library related to this campaign in this export"
	No change to "Off by default: keeps the export small. Turn on when moving to a new device so imported documents open there too."

	Follow that with 
	Export/Import Docs separately | new section header using same CSS as "Available Packs" section header
	
	Change text 'Reference Library docs imported via "Import File(s)" (Documents drawer) live in this browser's own storage, separate from the campaign file — bundle them as a zip to carry to another browser:' 
	to "Import/Export PDFs in the active Doc Library live in this browser's own storage, separate from the campaign file — bundle them as a zip to carry to another browser."
	Then show the two buttons 
		Export Library 
		Import Library 

	
	Content Packs | no change
		Rename to "Selective Content Import/Export"

	Editor Preferences | no change
	
	Companion Tools | no change

	Build | no change

	
======
		Revise all references to rulesets using "Five Leagues" or "5LFB" to "Five Leagues from Borderlands"

		Revise all references to rulesets using "Five Parsecs" or "5PFH" to "Five Parsecs from Home"

#### Response

All three research agents are running in the background — mapping the current Settings tab structure, the Ruleset Profile Editor's sections, and auditing ruleset-naming inconsistencies plus faction-oracle code. I'll continue once they report back.

### 13. Prompt (21:55)

<task-notification>
<task-id>a0ed1d0cdcae8b0b1</task-id>
<tool-use-id>toolu_01CkMxpQYExCFshWeS1XsH2M</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a0ed1d0cdcae8b0b1.output</output-file>
<status>completed</status>
<summary>Agent "Map Settings drawer tab structure" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I now have a complete map of the current Settings drawer. Here is the detailed report.

## 1. Top-level tab structure

**Render function:** `settings(doc, ui = {})` at `src/ui/drawers/index.js:2689-2769` (registered as the `'settings'` drawer case at `src/ui/drawers/index.js:143`).

**Tab list constant:** `SETTINGS_TABS`, `src/ui/drawers/index.js:2676-2687`:

```js
const SETTINGS_TABS = [
  { id: 'general', label: 'General' },
  { id: 'dice', label: 'Dice' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'ruleset-profile-editor', label: 'Ruleset Profile Editor' },
  { id: 'turn-steps', label: 'Turn Step' },
  { id: 'crew-tasks', label: 'Crew Tasks' },
  { id: 'genre-rules', label: 'Genre &amp; Rules' },
  { id: 'trade-economy', label: 'Trade &amp; Economy' },
  { id: 'reference-tools', label: 'Reference Tools' },
  { id: 'licenses', label: 'Licenses' },
];
```
That's **10 tabs**, not the 6 the user listed — "Ruleset Profile Editor", "Crew Tasks", "Reference Tools" and "Licenses" are additional existing tabs. Note the comment just above it at `index.js:2670-2675`: *"Settings tabs (UX batch) — the 12 sections below were one long scroll; grouped here into 4 topical tabs... ui.settingsTab is ephemeral, default 'general'."* — this comment is stale (predates the later growth to 10 tabs) but confirms `ui.settingsTab` as the canonical ephemeral-state name.

- **Active-tab resolution (render side):** `index.js:2691`: `const activeTab = SETTINGS_TABS.some((t) =&gt; t.id === ui.settingsTab) ? ui.settingsTab : 'general';`
- **Tab bar markup:** `index.js:2692-2693`, one `&lt;button data-settings-tab="${t.id}"&gt;` per tab, class `settings-tab-bar` (this exact CSS class is reused verbatim by two other drawers' own internal tab strips — see §3).
- **Content dispatch table:** `index.js:2695-2766` (`sections` object, keyed by tab id, each value a lazily-evaluated thunk so inactive tabs don't render): `index.js:2768`: `return \`${tabBar}${sections[activeTab]()}\`;`
- **State variable (shell.js):** module-level `let settingsTab = 'general';` at `src/ui/shell.js:397`, with the comment *"ephemeral — which of the 6 topical Settings tabs is active (UX batch)"* (also stale — 6 is outdated). It's threaded into the render `ui` object as `settingsTab` at `shell.js:10347` (inside `buildDrawerUi()`), i.e. `ui.settingsTab` in `index.js` IS this `settingsTab` shell variable.
- There is no separate `settingsActiveTab` name anywhere — the actual names are `data-settings-tab` (attribute) and `settingsTab` (shell.js variable) / `ui.settingsTab` (as read in drawers/index.js).

---

## 2. Per-tab content

### Dice tab (`id: 'dice'`)
- Dispatch: `index.js:2750`: `dice: () =&gt; dice3dSettingsSection(doc, ui)`
- Function: `dice3dSettingsSection(doc, ui)`, `index.js:2828-2849`.
- Content: one `settings-group` titled **"3D Dice"** (via `sectionHeadRow('h3', '3D Dice', 'settings-dice3d')`, `index.js:2833`):
  - Checkbox `data-settings-dice3d`, label text: `Roll animated 3D dice` (`index.js:2834`)
  - Help text (`index.js:2835`, toggled by the "?" icon): explains it's the same 3D module as Iron Fellowship/Crew-Link, needs `npm run serve`, falls back to instant 2D on `file://`.
  - `&lt;select data-settings-dice3d-theme&gt;` labeled **"Dice type"** (`index.js:2836-2838`), options from `DICE_3D_THEMES`.
  - **"Dice color"** field (`index.js:2839-2844`): a row of preset swatch buttons (`data-dice3d-color-preset`, from `DICE_3D_COLOR_PRESETS`) plus a native `&lt;input type="color" data-settings-dice3d-color&gt;`.
  - Conditional footer text depending on whether the current theme supports color (`index.js:2845-2847`).
- This is entirely self-contained; nothing else references "dice" elsewhere in Settings.

### Turn Step tab (`id: 'turn-steps'`, label "Turn Step")
- Dispatch: `index.js:2753`: `'turn-steps': () =&gt; turnStepsSettingsSection(doc, ui)`
- Function: `turnStepsSettingsSection(doc, ui)`, `index.js:3070-3187`.
- It is its own top-level tab (not nested under Ruleset Profile Editor), **decoupled from Rules Profiles** per the comment block at `index.js:3052-3069`: *"a standalone, shared `appConfig.turnStepLists` inventory... decoupled from Rules Profiles... Edits apply INSTANTLY (no Save/Discard draft — turnStepLists aren't profile content any more...)"*. So unlike the Ruleset Profile Editor/Crew Tasks tabs, it does **not** use `profileDraftSaveBar`.
- Content, in order:
  1. **"Turn Step Lists"** collapsible section (`index.js:3159-3176`, header toggle `data-turnsteplists-section-toggle`, default open via `ui.turnStepListsCollapsed`): a list-switcher `&lt;select data-turnsteplist-select&gt;` ("Editing"), create/rename/delete icon buttons (`data-turnsteplist-create/-rename/-delete`), conditional "Reload 5PFH Default Steps" / "Reload Planetfall Default Steps" buttons (only shown for lists literally named `'5PFH'` or `'Planetfall'`), and "＋ Category" (`data-turnstepgroup-add`).
  2. Per-category collapsible group blocks (`index.js:3139-3150`): each has a toggle header (`data-turn-step-group-toggle`) showing `▸/▾ {label} ({count})`, rename (`data-turnstepgroup-rename`) and add-step (`data-turnstep-add`) icons, and — when expanded — step rows (`index.js:3104-3138`) each with up/down move buttons, a `&lt;textarea data-turn-step-text&gt;` (supports `@[Label|Target]` mention syntax), a "Crew Tasks" checkbox (`data-turn-step-crew-tasks`, attaches Colony's Crew Tasks box to that step), and two row-action icons that reveal inline pickers below the row: 📂 "Move to" (category reassignment, `data-turn-step-move-category`) and 🔀 "Branches to…" (`data-turn-step-branch-to`).
  3. **"Turn Step Assignments"** section (`index.js:3178-3186`, always visible, not collapsible): "Which Turn Step List backs each Campaign-panel tab." — three `&lt;select&gt;`s: **"Colony tab uses"**, **"Starship tab uses"**, **"Warband tab uses"** (`data-turnstep-slot-assign="colony|starship|warband"`).
- Ruleset-related filtering: this tab shows **no ruleset-gated content directly** — it's purely the turn-step-list CRUD + the 3-slot assignment above. (Contrast with Crew Tasks, which IS gated behind an active profile/draft.)

### Campaigns tab (`id: 'campaigns'`)
- Dispatch: `index.js:2751`: `campaigns: () =&gt; campaignsSection(doc, ui)`
- Function: `campaignsSection(doc, ui)`, `index.js:2851-2886`.
- **List mechanism:** a flat vertical list of `.campaign-row` divs (`index.js:2856-2867`), NOT a dropdown and NOT chips — one row per campaign, each with:
  - Title (plain `&lt;span&gt;`, not editable inline here)
  - A per-campaign **Profile** `&lt;select data-campaign-reassign-profile="{id}"&gt;` (field-label "Profile") — this is the "dropdown" that exists today, but it's a *Rules-Profile* reassignment dropdown per campaign-row, not a campaign switcher.
  - If active: a `&lt;span class="chip sm"&gt;Active&lt;/span&gt;`; else a **"Switch"** button (`data-campaign-switch`).
  - **"Rename"** button (`data-campaign-rename`).
  - **"Delete"** button (`data-campaign-delete`, only shown if not active and more than 1 campaign exists), title tooltip: `"Downloads a backup, then deletes this campaign and all its data"`.
- **"New campaign" flow** (`index.js:2874-2884`, `.new-campaign-form`):
  - `&lt;input data-new-campaign-title&gt;` labeled **"New campaign title"**, placeholder `"New Campaign"`.
  - `&lt;select data-new-campaign-profile&gt;` labeled **"Rules Profile"** — required field, defaults to `draft.profileId || ui.activeProfileId`.
  - **"+ Create Campaign"** button (`data-campaign-create`).
  - So today exactly **one** field (title) plus **one** required profile assignment — no other required fields.
- **Module checkboxes (Trade/Battlemap/Graph/Faction Events/Colony/World/Hexcrawl): NOT present in the Campaigns tab at all.** They live instead in the **Ruleset Profile Editor** tab's "Visible modules" group (`index.js:2958-2965`), keyed off `GATEABLE_MODULES` (`src/core/schema.js:18`: `['colony', 'world-tracker', 'trade', 'battlemap', 'hexcrawl', 'dungeoncrawl', 'graph', 'faction-events']`) — i.e. visibility is a **profile-level** setting (shared across every campaign on that profile), not a per-campaign checkbox list. A campaign only picks these up indirectly via its assigned Rules Profile (the per-row "Profile" `&lt;select&gt;` in Campaigns tab above).
- Help text quoted in full (`index.js:2872`): *"Each campaign is fully independent (its own Cast, Journal, scenes, ...) and is assigned one Rules Profile — change which one with the Profile dropdown at any time; reassigning never touches that campaign's own data, it only changes which ruleset/visible-modules/Storyboard-positions it reads. Edit a profile's own contents in Ruleset Profile Editor."*
- Section header: **"Campaigns"** (`sectionHeadRow('h3', 'Campaigns', 'settings-campaigns')`, `index.js:2871`).
- Note: `shell.js:1533-1538` shows the campaign-switcher's "+ new campaign" button elsewhere in the UI (header) jumps straight into this tab: `settingsTab = 'campaigns'; openDrawerTab('settings');`.

### Trade &amp; Economy tab (`id: 'trade-economy'`)
- Dispatch (`index.js:2759-2761`):
```js
'trade-economy': () =&gt; `
  &lt;p class="dim small"&gt;Trade Economy Model moved to &lt;b&gt;Ruleset Profile Editor&lt;/b&gt; — it's a Rules Profile setting now.&lt;/p&gt;
  ${hostileCanonLocationsSection(doc, ui)}`,
```
- **Full content today is just two things:**
  1. A dim redirect note (exact text above) — the actual Trade Economy Model picker/reference lists now live in Ruleset Profile Editor (via `tradeEconomyModelSection`, called from `rulesetProfileEditorSection` at `index.js:2997`).
  2. **`hostileCanonLocationsSection(doc, ui)`**, `index.js:3471-3496` — this is the "HOSTILE Canon Locations" section the user wants to move:
     - Only renders at all if the active Rules Constitution choice for `'frontier-setting'` is `'hostile'` (`index.js:3476`): `if (resolveActiveProviderChoice(doc, 'frontier-setting') !== 'hostile') return '';`
     - Header: **"HOSTILE Canon Locations"** (`sectionHeadRow('h3', ...)`, `index.js:3486`).
     - Descriptive paragraph (`index.js:3487`, exact text): *"The HOSTILE Settings sourcebook's own world gazetteer — {N} worlds, {N} star systems, and {N} bases authored so far ({zoneLabel}), more zones queued. Importing creates a real, fully-editable Location entity per world/star/base (bases and stars first, so every world's references resolve); already-imported ones (matched by name) are skipped, so it's safe to re-run after a new zone is added. Fetches the data pack over the network at click time — needs `npm run serve` (won't work opened directly as a `file://` page)."*
     - Button `data-hostile-locations-import`, label **"🌍 Import HOSTILE Canon Locations"** (or "Importing…" while busy) — `index.js:3488`.
     - Three reference lists, each its own `&lt;h4&gt;`: **"Starport Classes"**, **"Bases"**, **"Trade Codes"** (`index.js:3489-3494`), rendered from `STARPORT_CLASSES`, `BASES`, `TRADE_CODES`.
- Note also `dataPacksListHtml()` (General tab, see below) explicitly cross-references this button by exact label text: `"Imported together via the Trade &amp; Economy tab's own 'Import HOSTILE Canon Locations' button, not individually from here."` (`index.js:3304`) — if you rename or move this button, that tooltip string in General needs to be updated too.

### General tab (`id: 'general'`)
Dispatch body at `index.js:2696-2749`, sections **in exact order**:

1. **"Campaign"** group (`index.js:2697-2709`, plain `&lt;h3&gt;Campaign&lt;/h3&gt;`, no help toggle):
   - `data-campaign-title-input` — field label **"Title"**
   - `data-campaign-css-template` select — field label **"CSS Style Template"**
   - `data-genre-input` — field label **"Setting"**, placeholder `"Hostile, generic sci-fi, …"`
   - Dim note: *"A free-text flavor label — doesn't change any oracle content. See Campaigns for which campaigns exist and which Rules Profile each uses."*

2. **"Data (local-first)"** group (`index.js:2710-2730`, header via `sectionHeadRow('h3', 'Data (local-first)', 'settings-data')`):
   - Help text (`index.js:2712`): *"Everything is stored in this browser. Export a backup or bind a file in a OneDrive-synced folder. Imported documents (Documents drawer's "Import File(s)") live in this browser's own local storage, separate from the campaign file itself — check "Include attached files" below to carry them along when moving to another device."*
   - Checkbox `data-export-include-attachments`, exact label text: **"Include attached files in this export"** (`index.js:2713`).
   - Conditional dim paragraph right under it (`index.js:2714-2716`): when checked, shows a live preview count/size or "Checking what's on this device…"; when unchecked: *"Off by default: keeps the export small. Turn on when moving to a new device so imported documents open there too."*
   - Buttons (`index.js:2717-2721`, `.btn-col`): **"Export Campaign JSON"** (`data-export-campaign`), **"Import Campaign JSON"** (file-input label, `data-import-campaign`), **"Bind Save File / OneDrive"** (`data-bind-file`).
   - Storage usage line (`index.js:2722`): `Campaign size: {bytes}` + optional ` · backup: {bytes}` or ` · no backup saved yet`.
   - Conditional button (`index.js:2723`, only if `info.hasBackup`): **"↺ Restore last backup"** (`data-restore-backup`), title tooltip: `"Replaces the current campaign with the last save that persisted before this one"`.
   - **`dataPacksListHtml()`** call (`index.js:2724`) → function at `index.js:3299-3306`: if any `data-pack`-kind entries exist in `CONTENT_PACKS_MANIFEST`, renders a paragraph *"Data packs available (Trade &amp; Economy → Import HOSTILE Canon Locations):"* (title tooltip: `"Imported together via the Trade &amp; Economy tab's own 'Import HOSTILE Canon Locations' button, not individually from here."`) followed by a `&lt;ul class="rules-provider-legend"&gt;` of pack title/description pairs. **This is the "Data packs" text block the user asked about** — it lives inside the Data (local-first) group, right after the Restore-Backup button.
   - Reference-Library-as-zip paragraph (`index.js:2725`, exact wording): *"Reference Library docs imported via "Import File(s)" (Documents drawer) live in this browser's own storage, separate from the campaign file — bundle them as a zip to carry to another browser:"*
   - Buttons (`index.js:2726-2729`): **"⬇ Export Library"** (`data-ref-library-export`, title: `"Download every imported Reference Library doc, plus your title/tag edits, as one zip"`), **"⬆ Import Library"** (file-input label, `data-ref-library-import`, accepts `.zip,.json,application/zip,application/json`).

3. **`contentPackSection(ui)`** call (`index.js:2731`) → function at `index.js:3316-3353`, header **"Content Packs"**:
   - Help text (`index.js:3340`): *"Export just Entities, Guide docs, and/or Journal entries as a portable file, then import it into another campaign — additive, unlike the whole-campaign export above. Entities skip anything that already exists by name (safe to import the same pack twice, or several overlapping packs); Guide docs and Journal entries always import fresh, no dedup."*
   - Three checkboxes (`data-content-pack-flag="entities|guide|journal"`): **"Entities"**, **"Guide docs"**, **"Journal entries"**.
   - Buttons: **"Export Content Pack"** (`data-export-content-pack`), **"Import Content Pack"** (file-input, `data-import-content-pack`).
   - Sub-heading **"Available Packs"** (`&lt;h4&gt;`, title tooltip about safe re-import / needs `npm run serve`), listing `content-pack`-kind manifest entries each with an **"Import"** / "Importing…" button (`data-content-pack-import`).

4. **"Editor preferences"** group (`index.js:2732-2736`, header `sectionHeadRow('h3', 'Editor preferences', 'settings-editor')`):
   - Checkbox `data-settings-toolbar-default`, label: **"Rich-text formatting toolbars start collapsed"**.
   - Dim note: *"Every field's own toolbar (Journal, Overview, Guide, …) still has its own ▸/▾ icon to override this per-field for the rest of the session."*

5. **`factionPacingSection(doc)`** call (`index.js:2737`) → function at `index.js:3235-3245`, plain `&lt;h4&gt;Faction Pacing&lt;/h4&gt;` (no help toggle):
   - Number field `data-faction-pacing-scenes-per-round`, label **"Scenes per faction round"**.
   - Dim note explaining the Advisor's faction-round nudge cadence, with live "currently N since" count.

6. **"Companion tools"** group (`index.js:2738-2745`, header `sectionHeadRow('h3', 'Companion tools', 'settings-companion')`):
   - Help text: *"GMAtlas tracks character sheets in-app, ruleset-aware. For full character-building wizards this app doesn't replicate, the community Crew Link tool is one Ironsworn/Starforged option:"*
   - Link button: **"Open Crew Link ↗"** (`href="https://starforged-crew-link.scottbenton.dev"`, opens new tab).
   - Dim note: *"Opens in a new tab — never embedded, so it can't get stuck behind an in-app frame."*

7. **"Build"** group (`index.js:2746-2749`, plain `&lt;h3&gt;Build&lt;/h3&gt;`, no help toggle):
   - `&lt;p class="dim small"&gt;v{BUILD.version} — {BUILD.label}&lt;/p&gt;`

So the exact General-tab order is: **Campaign → Data (local-first) [with Data packs + Reference Library zip block inside it] → Content Packs → Editor preferences → Faction Pacing → Companion tools → Build.** (Faction Pacing sits between Editor Preferences and Companion Tools — not explicitly named by the user but is part of the "ALL current sections in order" request.)

---

## Tabs not explicitly asked about but discovered (relevant to your restructuring)

- **`ruleset-profile-editor`** tab ("Ruleset Profile Editor") — `rulesetProfileEditorSection(doc, ui)`, `index.js:2916-3001`. This is where the actual "Genre Pack", **"Stat system"** (exact header text, `index.js:2979`) / **"Default ruleset"** (exact field label, `index.js:2981`), "Rules Constitution", "Game System Activation", "Visible modules" (the gateable-module checkboxes), and "Storyboard positions" — fields labeled exactly **"Composer"**, **"Navigator"**, **"Advisor"** (`index.js:2953-2955`) — all live today. It also hosts `tradeEconomyModelSection` (header "Trade Economy Model") and `rulesConstitutionSection` (header "Rules Constitution") at the bottom (`index.js:2997-2998`). Uses a shared draft/Save-Discard pattern (`profileDraftSaveBar`, `index.js:2904-2914`) with buttons **"Save Profile"** / **"Discard Changes"**.
- **`crew-tasks`** tab ("Crew Tasks") — `crewTasksSettingsSection`, `index.js:3195-3226`, same draft mechanism as above, flat reorderable task list, button **"Load 5PFH Default Crew Tasks"**.
- **`genre-rules`** tab (label "Genre &amp; Rules" — this is the "Ruleset/Genre &amp; Rules editor tab" the user described, but note it's distinct from "Ruleset Profile Editor" above): content is just a redirect note *"Genre Pack, Stat System, Rules Constitution, and Game System Activation moved to **Ruleset Profile Editor** — they're a Rules Profile's own settings now, shared across every campaign that uses it."* plus `statblockTemplateEditor(doc)` and `sourcebookInventorySection(ui)` (header "Sourcebook Inventory") — `index.js:2755-2758`.
- **`reference-tools`** tab — `mechanicsIndexSection` (header "Game Mechanics Index", button "🔄 Refresh Mechanics Index") + `tocSection` (header "Reference Table of Contents") — `index.js:2762-2764, 3503-3534`.
- **`licenses`** tab — `licensesSection(ui)`, `index.js:3388-3410`, read-only grouped list of every installable pack by ruleset.

---

## 3. shell.js tab-switching handler and sub-tab precedent

**Settings tab switch handler** — `src/ui/shell.js:1511-1512`:
```js
const settingsTabBtn = hit('[data-settings-tab]');
if (settingsTabBtn) { settingsTab = settingsTabBtn.dataset.settingsTab; return renderDrawerBody(); }
```
This sits inside the one big delegated click-handler function in shell.js (the single event-handling layer the user described), right after the startup-screen handlers and just before the dice-color-preset handler (`shell.js:1517-1518`).

Other places that programmatically set `settingsTab` directly (bypassing the click handler):
- `shell.js:1535`: the campaign-switcher's "new campaign" button does `settingsTab = 'campaigns'; openDrawerTab('settings');` to jump straight into the Campaigns tab.

**State plumbing:** `settingsTab` declared `shell.js:397` (`let settingsTab = 'general';`), passed into every drawer render via `buildDrawerUi()` at `shell.js:10347` as the `settingsTab` property (read as `ui.settingsTab` in `drawers/index.js`).

**Existing "tab strip within one drawer" precedent** — the exact pattern you'd be extending for Settings sub-tabs already exists twice, and both reuse the literal same CSS class `settings-tab-bar` that the Settings drawer itself uses:
- **World Tracker drawer** — `worldTracker(doc, ui = {})`, `index.js:6269-6279`:
  ```js
  const activeTab = WORLD_TRACKER_TABS.some((t) =&gt; t.id === ui.worldTrackerTab) ? ui.worldTrackerTab : 'sectors';
  const tabBar = `&lt;div class="settings-tab-bar"&gt;${WORLD_TRACKER_TABS.map((t) =&gt; `
    &lt;button class="btn ghost sm ${t.id === activeTab ? 'active' : ''}" data-world-tracker-tab="${t.id}" aria-selected="${t.id === activeTab}"&gt;${esc(t.label)}&lt;/button&gt;`).join('')}&lt;/div&gt;`;
  ```
  Handler: `shell.js:3506`: `if (hit('[data-world-tracker-tab]')) { worldTrackerTab = hit('[data-world-tracker-tab]').dataset.worldTrackerTab; return renderDrawerBody(); }`. State var `let worldTrackerTab = 'sectors';` at `shell.js:644`.
- **Colony drawer** — `colony(doc, ui = {})`, `index.js:4479-4486`, same shape but conditionally hidden if only one tab is visible (`visibleTabs.length &gt; 1`), and ruleset-gated: tabs (Colony/Starship/Warband) are filtered by `isGameSystemActivated(doc, t.system)` before display. Uses class `settings-tab-bar align-right`. Handler: `shell.js:3507`, state var `let colonyPanelTab = 'colony';` at `shell.js:651`.

**Important: there is no existing precedent for a *nested* sub-tab strip living inside one Settings tab's own content** (i.e., a second-level tab bar underneath the top-level Settings tab bar). I searched for any `data-*subtab`/`SubTab` naming and found none (`Grep` for `data-[a-z-]*subtab|SubTab` across `src/ui` returned no matches). What currently stands in for "a tab within a tab" in Settings is either:
- a **dropdown/select switcher** feeding a sub-view (e.g. Turn Step's own list-select `data-turnsteplist-select`, or Ruleset Profile Editor's profile-select `data-profile-select`), or
- a **collapsible section** (e.g. Turn Step Lists' own `data-turnsteplists-section-toggle`), or
- a whole separate top-level tab (e.g. Ruleset Profile Editor vs. Crew Tasks vs. Turn Step are three *separate* top-level `SETTINGS_TABS` entries even though they're all profile/ruleset-adjacent, rather than one tab with sub-tabs).

So if you want true sub-tabs inside one Settings tab, the only transferable precedent in the codebase is the World Tracker/Colony drawer-level `settings-tab-bar` pattern (same markup/class, different data-attribute and state variable) — there's no example of that same bar nested one level deeper inside a single already-tabbed drawer.</result>
<usage><subagent_tokens>75890</subagent_tokens><tool_uses>28</tool_uses><duration_ms>168080</duration_ms></usage>
</task-notification>

#### Response

First research agent is done — it mapped the full existing Settings tab structure (turns out there are 10 tabs today, not 6, including some the user didn't mention). Waiting on the other two agents covering the Ruleset Profile Editor details and the naming/faction-oracle audit.

### 14. Prompt (21:57)

<task-notification>
<task-id>a271969c95f8480ac</task-id>
<tool-use-id>toolu_01NC4uXvThujeAR6gecEWwHB</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a271969c95f8480ac.output</output-file>
<status>completed</status>
<summary>Agent "Map Ruleset Profile Editor tab structure" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I have a complete, thorough map of the current state. Here is the report.

---

# Current-state map: Settings drawer restructuring research

## 0. Tab registry (the source of truth for tab ids/labels)

`src/ui/drawers/index.js:2676-2687` — `SETTINGS_TABS`:
```
{ id: 'general', label: 'General' }
{ id: 'dice', label: 'Dice' }
{ id: 'campaigns', label: 'Campaigns' }
{ id: 'ruleset-profile-editor', label: 'Ruleset Profile Editor' }
{ id: 'turn-steps', label: 'Turn Step' }
{ id: 'crew-tasks', label: 'Crew Tasks' }
{ id: 'genre-rules', label: 'Genre &amp; Rules' }
{ id: 'trade-economy', label: 'Trade &amp; Economy' }
{ id: 'reference-tools', label: 'Reference Tools' }
{ id: 'licenses', label: 'Licenses' }
```
Important correction to your framing: the tab you're calling "Ruleset Profile Editor (may currently be called Genre &amp; Rules)" is **already split into two separate, currently-existing tabs**:
- **`ruleset-profile-editor`** / label **"Ruleset Profile Editor"** — Rules Profiles list, Storyboard positions, Visible modules, Genre Pack, Stat system, Trade Economy Model, Rules Constitution, Game System Activation. Built by `rulesetProfileEditorSection()`, `src/ui/drawers/index.js:2916`.
- **`genre-rules`** / label **"Genre &amp; Rules"** — today this tab only contains a pointer-text ("Genre Pack, Stat System, Rules Constitution, and Game System Activation moved to **Ruleset Profile Editor**…") plus **Statblock Templates (Bestiary)** and **Sourcebook Inventory**. `src/ui/drawers/index.js:2755-2758`.

Tab switch handler: `src/ui/shell.js:1511-1512` (`onClick`, reads `data-settings-tab`, sets ephemeral `settingsTab`).

---

## 1. Rules Profiles section

Rendered by `rulesetProfileEditorSection()`, `src/ui/drawers/index.js:2916-3001`, inside the `ruleset-profile-editor` tab's **first** `settings-group` (`profilePicker`, lines 2923-2932).

- **List UI**: a `&lt;select data-profile-select&gt;` **dropdown** (not a list) — `src/ui/drawers/index.js:2928-2930`. Options are every `ui.profiles[]` entry, labeled by `p.name`.
- **"Editing" label** — exact current markup (`src/ui/drawers/index.js:2927-2931`):
  ```html
  &lt;label class="field-label sm"&gt;Editing
    &lt;select data-profile-select&gt;...&lt;/select&gt;
  &lt;/label&gt;
  ```
  Exact current text is **"Editing"**. The data attribute on the `&lt;select&gt;` itself is **`data-profile-select`** (no separate attribute carries the word "Editing" — it's plain label text). To rename to "Displayed for Edit" you'd edit this one string literal at line 2927.
  - Note the exact same word "Editing" is reused with different semantics 30 lines later in the Save/Discard bar (`profileDraftSaveBar`, line 2908): `"● Unsaved changes. Editing "${esc(editingProfile.name)}" — nothing below applies..."` — a free-text sentence, not a form label, so it's a separate string if you rename the field label only.
- **Create**: icon button `📄＋` with `data-profile-create` (`index.js:2921`). Handler: `src/ui/shell.js:5051-5060` (`onClick`) — calls `store.createProfile({ name: 'New Profile', cloneFromId: currentEditingProfileId() })`, which clones the **currently-edited** profile (storyboardPositions/moduleEnabled/ruleset — see `createRulesProfile`, `src/domain/rulesProfiles.js:13-22`), then selects the newly-appended profile and toasts "Profile created".
- **Rename**: icon button `✎` with `data-profile-rename="&lt;id&gt;"` (`index.js:2922`, only rendered when `editingProfile` exists). Handler: `src/ui/shell.js:5061-5066` opens an inline prompt (`kind: 'profile-rename'`); the prompt commit handler is `src/ui/shell.js:8650-8651`: `store.renameProfile(meta.id, value)` → toast "Profile renamed". Domain mutator: `renameProfile()`, `src/domain/rulesProfiles.js:24-26`.
- **Delete**: **confirmed — there is no delete-profile UI or handler anywhere in the codebase.** I grepped for `profile-delete`/`deleteProfile` across `shell.js`, `drawers/index.js`, and `rulesProfiles.js` and found nothing. (Campaigns, by contrast, DO have a full delete flow with a forced backup-download — `data-campaign-delete`, `src/ui/shell.js:5028-5042` — Rules Profiles have no equivalent today.)
- **`currentEditingProfileId()`** — `src/ui/shell.js:267-271`:
  ```js
  function currentEditingProfileId() {
    if (settingsSelectedProfileId &amp;&amp; store.listProfiles().some((p) =&gt; p.id === settingsSelectedProfileId)) return settingsSelectedProfileId;
    const active = store.getActiveProfile();
    return active ? active.id : null;
  }
  ```
  `settingsSelectedProfileId` is a module-level ephemeral variable in shell.js, set only by the `data-profile-select` change handler (`src/ui/shell.js:6669`, inside `onChange`): `if (t.closest('[data-profile-select]')) { settingsSelectedProfileId = t.value; return render(); }`. So: picking the dropdown sets this variable; every other Ruleset-Profile-Editor/Crew-Tasks field write (genre pack, stat ruleset, module toggles, storyboard positions, crew tasks) reads `currentEditingProfileId()` fresh each time to know which profile's **draft** (not the stored profile) to mutate. It defaults back to the active campaign's own profile whenever nothing's been explicitly picked this session.
- **Draft/Save/Discard**: edits go through `getProfileDraft(profileId)` (`src/ui/shell.js:311+`) which lazily seeds a draft keyed by profile id in a `profileDrafts` Map, and `setProfileDraft`/`isProfileDraftDirty` (not fully excerpted here but referenced throughout). Save bar: `profileDraftSaveBar()`, `src/ui/drawers/index.js:2904-2914`, buttons `data-profile-draft-save="&lt;id&gt;"` / `data-profile-draft-cancel="&lt;id&gt;"`, handlers `src/ui/shell.js:5071-5074` → `saveProfileDraft`/`cancelProfileDraft`. `saveProfileDraft` ultimately calls `applyProfileDraft()` (`src/domain/rulesProfiles.js:141-150`) which commits `storyboardPositions`/`moduleEnabled`/`ruleset`/`crewTasks` onto the stored profile.

Help text shown for this group (`settings-profiles-list`, `src/ui/drawers/index.js:2926`): *"A Rules Profile bundles which modules are visible, what fills the Storyboard's three positions, and the ruleset (genre pack, stat system, trade economy, Rules Constitution, Game System Activation). Shared across every campaign that picks it."*

---

## 2. Genre Pack selector

Rendered inside `rulesetProfileEditorSection()`'s `rulesetGroup`, `src/ui/drawers/index.js:2970-2976` (same `ruleset-profile-editor` tab, right after Visible Modules, before Stat system):
```html
&lt;div class="settings-group"&gt;
  ${sectionHeadRow('h3', 'Genre Pack', 'settings-genre-pack')}
  ...
  &lt;label class="field-label"&gt;Genre Pack
    &lt;select data-genre-pack-select&gt;...&lt;/select&gt;
  &lt;/label&gt;
&lt;/div&gt;
```
Exact current label text: **"Genre Pack"** (both the `&lt;h3&gt;` section head and the `&lt;label&gt;` text are literally "Genre Pack"). Help text (`settings-genre-pack`): *"Which oracle table set the whole campaign rolls against (Continue Story, Oracle drawer, Generate NPC, Universal Search) — genre-aware, not genre-locked, so this is a data swap, not a different engine."*

Change handler: `src/ui/shell.js:6559-6564` (`onChange`) — writes into the profile draft via `updateProfileRuleset(draft, { genrePack: t.value })`.

**Registry**: `src/data/genrePacks.js`, export `GENRE_PACKS` (imported at `drawers/index.js:72`). Current 4 packs, each `{ id, label, tables, gameSystemIds }`:
| id | label | gameSystemIds |
|---|---|---|
| `sci-fi-generic` | Sci-Fi (generic) | hostile, starforged, fivepfh, traveller, swn, planetfall, gmatlascore, sagaatlas |
| `cyberpunk` | Cyberpunk / Shadowrun | (none) |
| `fantasy` | Fantasy (generic) | fiveleagues |
| `dnd5e` | D&amp;D 5e | dnd5e |

`id: 'hostile'` is a retired legacy alias, permanently redirected to `sci-fi-generic` (`LEGACY_GENRE_PACK_IDS`, `genrePacks.js:85`).

---

## 3. Stat system / Default ruleset

Same `rulesetGroup`, immediately after Genre Pack: `src/ui/drawers/index.js:2978-2996`:
```html
&lt;div class="settings-group"&gt;
  ${sectionHeadRow('h3', 'Stat system', 'settings-statsystem')}
  ${helpBody('settings-statsystem', 'Creates entity stat templates aligned to the chosen rule system.', ui)}
  &lt;label class="field-label"&gt;Default ruleset
    &lt;select data-settings-stat-ruleset&gt;...&lt;/select&gt;
  &lt;/label&gt;
  ...
  &lt;label class="field-label"&gt;Party Roster headline fields
    &lt;input data-settings-party-headline-fields ...&gt;
  &lt;/label&gt;
&lt;/div&gt;
```
- `&lt;h3&gt;` exact text: **"Stat system"**.
- `&lt;label&gt;` exact text: **"Default ruleset"**.
- data attribute on the select: **`data-settings-stat-ruleset`**.
- Help text (`settings-statsystem`): *"Creates entity stat templates aligned to the chosen rule system."*

Change handler: `src/ui/shell.js:6565-6586` (`onChange`) — on change, it sets `draft.ruleset.statRuleset` **and also** auto-syncs `draft.ruleset.genrePack` via `genrePackIdForRuleset(t.value)` (`src/data/rulesConstitution.js:189-192`) if a match exists — i.e. picking a ruleset here already re-points Genre Pack to that ruleset's own declared Game System's `genrePackId`. This is the existing "per-genre default ruleset" linkage you asked about (see below).

**`RULESETS` registry** (`src/data/rulesets.js`, imported at `drawers/index.js:39`) — the full `statRuleset` option list, 5 entries:
| id | label | notes |
|---|---|---|
| `starforged` | Starforged | flat stats/tracks, Edge/Heart/Iron/Shadow/Wits |
| `5pfh` | 5PFH | Reaction/Speed/Combat/Savvy/Tough |
| `traveller` | Traveller | STR/DEX/END/INT/EDU/SOC, no sourcebook in repo |
| `dnd5e` | D&amp;D 5e | sectioned sheet (Ability Scores/Saves/Skills/Combat/...) |
| `fiveleagues` | Five Leagues | Agility/Speed/Combat Skill/Toughness/Armor/Casting |

**"Already a concept of per-genre default rulesets"?** Yes — but it lives in `src/data/rulesConstitution.js`, not `rulesets.js`/`genrePacks.js` directly. Each `RULES_PROVIDERS` (= `GAME_SYSTEMS`) entry (`rulesConstitution.js:45-116`) carries both:
- `genrePackId` — which Genre Pack it belongs to, and
- `rulesetId` / `dedicatedRulesetId` (an explicit **getter alias of the same value**) — described verbatim in the file's own comment (`rulesConstitution.js:28-36`) as **"its own Game System Ruleset (GSR)"**, already named almost exactly what you want to rename "Default ruleset" to ("Ruleset for Profile"). The comment already states: *"A GSR is constrained to enable functionality from only its OWN Game System and GMAtlas Core."* So the naming concept "Game System Ruleset" already exists in code comments/data-field-naming (`dedicatedRulesetId`), just not yet surfaced as that label in the UI.
- `genrePackIdForRuleset(rulesetId)` (`rulesConstitution.js:189-192`) is the existing lookup that reverses ruleset → genre pack, already wired into the Stat-system `&lt;select&gt;`'s change handler (see above).

**"Starforged"/"Ironforged" naming already in the codebase?** Grep across `src/` found **only "Starforged"** (the real Ironsworn/Starforged system — `RULESETS[0]`, `RULES_PROVIDERS.starforged`, the "Starforged Oracles" table group, the external "Crew Link" companion-app link). **No occurrence of "Ironforged" anywhere** in the repo — confirmed via grep, zero hits.

---

## 4. Storyboard browser positions

`src/ui/drawers/index.js:2940-2956` (`positionsGroup`, inside `ruleset-profile-editor` tab, right after the Save/Discard bar):
```js
const positionSelect = (slot, label) =&gt; `
  &lt;label class="field-label sm"&gt;${esc(label)}
    &lt;select data-storyboard-position-select="${slot}"&gt;...&lt;/select&gt;
  &lt;/label&gt;`;
const positionsGroup = `
  &lt;div class="settings-group"&gt;
    ${sectionHeadRow('h3', 'Storyboard positions', 'settings-positions')}
    ...
    ${positionSelect('composer', 'Composer')}
    ${positionSelect('navigator', 'Navigator')}
    ${positionSelect('advisor', 'Advisor')}
  &lt;/div&gt;`;
```
Exact current labels you'll rename: **"Composer"**, **"Navigator"**, **"Advisor"** (literal second-argument strings at lines 2953-2955). Section `&lt;h3&gt;` text: **"Storyboard positions"**. Help text (`settings-positions`): *"What fills each of the Storyboard's three always-visible positions. Anything not currently assigned to a position is reachable from the top navigation instead."*

`data-storyboard-position-select="&lt;slot&gt;"` — slot values are the fixed strings `composer`/`navigator`/`advisor`, each select's option list is `POSITION_ASSIGNABLE_IDS` (`src/ui/drawerMeta.js:90-93`): the three built-ins (`dashboard`/`narrative`/`copilot`) plus every real `DRAWERS` id except `settings`.

Change handler: `src/ui/shell.js:6661-6668` (`onChange`) → `setStoryboardPosition(draft, slot, t.value)`.

Domain code: `src/domain/rulesProfiles.js`:
- `BUILTIN_SLOT_CONTENT = { composer: 'dashboard', navigator: 'narrative', advisor: 'copilot' }` (line 64).
- `resolvePositionContentId(profile, slot)` (lines 73-76) — resolves a slot to its current content id, treating a stored value equal to the slot's own name as legacy/unset.
- `setStoryboardPosition(profile, slot, contentId)` (lines 46-51) — also **force-enables** `contentId` in `moduleEnabled` if it's a `GATEABLE_MODULES` id (so assigning e.g. Hexcrawl to a position auto-ticks its checkbox too).

Built-in position labels (for the select's own option text) come from `drawerMeta()`, `src/ui/drawerMeta.js:66-68`: `dashboard` → "Composer", `narrative` → "Navigator", `copilot` → "Advisor" — i.e. the **same three words** are reused both as the fixed field labels (what you're renaming) AND as the built-in content option labels inside each dropdown. Renaming the field labels alone (to "Left side (default Composer)" etc.) leaves the dropdown's own built-in option text as plain "Composer"/"Navigator"/"Advisor" unless you also touch `drawerMeta.js:66-68`.

---

## 5. Statblock Templates (Bestiary)

Confirmed: it currently renders under the **`genre-rules`** tab (label "Genre &amp; Rules"), not "Ruleset Profile Editor" — `src/ui/drawers/index.js:2755-2758`:
```js
'genre-rules': () =&gt; `
  &lt;p class="dim small"&gt;Genre Pack, Stat System, Rules Constitution, and Game System Activation moved to &lt;b&gt;Ruleset Profile Editor&lt;/b&gt; — they're a Rules Profile's own settings now, shared across every campaign that uses it.&lt;/p&gt;
  ${statblockTemplateEditor(doc)}
  ${sourcebookInventorySection(ui)}`,
```
Editor function: `statblockTemplateEditor(doc)`, `src/ui/drawers/index.js:3535-3554`. Heading text is dynamic: `&lt;h3&gt;Statblock Templates (${esc(term)})&lt;/h3&gt;` where `term = bestiaryTerm(doc.settings.genrePack)` (`src/data/genrePacks.js:102-105`) — reads **"LifeForm"** for sci-fi/cyberpunk packs, **"Bestiary"** for fantasy/dnd5e packs. Note this reads `doc.settings.genrePack` (the **active campaign's own overlaid** genre pack), not the profile currently selected in the Ruleset Profile Editor's dropdown — so this heading can disagree with whatever profile you're mid-editing elsewhere in Settings.

**Data model** — `src/data/statblockTemplates.js`, export `DEFAULT_STATBLOCK_TEMPLATES`. Each entry is only `{ label, fields: [...] }` (via `withDefaults()`, lines 34-41) — **confirmed: no genre/ruleset association field exists on any template today.** `listTemplates()` (`src/domain/statblockTemplates.js:28-31`) returns `{id, label, fields}` only — again no genre/ruleset linkage field. Adding genre/ruleset-aware filtering would need a brand-new field.

8 templates total (`STATBLOCK_TEMPLATE_SYSTEMS = Object.keys(DEFAULT_STATBLOCK_TEMPLATES)`, `statblockTemplates.js:226`):
| id | label | obvious ruleset alignment |
|---|---|---|
| `generic` | Generic (system-agnostic) | none — defaults to "Default (sci-fi)" |
| `starforged` | Starforged | Starforged |
| `5pfh` | 5PFH | Five Parsecs From Home |
| `planetfall-lifeform` | Planetfall Lifeform | Five Parsecs From Home (Planetfall expansion) |
| `5pfh-lifeform` | 5PFH Lifeform / Enemy | Five Parsecs From Home |
| `dnd5e-lifeform` | D&amp;D 5e Lifeform | D&amp;D 5e |
| `fiveleagues-lifeform` | Five Leagues Enemy | Five Leagues from Borderlands |
| `vehicle` | Vehicle | none — generic, defaults to "Default (sci-fi)" |

A GM can also add arbitrary new "Game system" entries at runtime (`data-tpl-system-add`, `index.js:3552`) via `addTemplateSystem()` (`src/domain/statblockTemplates.js:33-40`) — these have no ruleset association either.

---

## 6. Available Packs (General pack list)

Renders inside `contentPackSection(ui)`, `src/ui/drawers/index.js:3316-3353`, which is itself rendered on the **`general`** tab at `index.js:2731` (between the "Data (local-first)" group and "Editor preferences"). The `&lt;h4&gt;` reads exactly:
```html
&lt;h4 ... title="Safe to import more than one pack, or re-import the same one — entities that already exist by name are skipped, never duplicated. Needs the app served over http(s) (npm run serve) — plain file:// can't fetch these."&gt;Available Packs&lt;/h4&gt;
```
Exact current label: **"Available Packs"** (`index.js:3350`).

**What a "pack" is here precisely**: entries from `CONTENT_PACKS_MANIFEST` (`src/data/contentPacksManifest.js`) filtered to `kind === 'content-pack'` (line 3325). These are pre-authored **content packs** (bundles of Entities/Guide docs/Journal entries, imported via `domain/contentPack.js`) — distinct from "data packs" (see §7) and distinct from Genre Packs (§2). Each manifest entry already has `{ id, file, title, description, ruleset, kind, licenseStatus }` — **`ruleset` association already exists on every entry today**, so filtering/grouping "Available Packs" by ruleset needs **no new data**, just UI wiring. Current content-pack entries (6 total) and their `ruleset` field:
| id | title | ruleset |
|---|---|---|
| `planetfall-lifeforms` | Planetfall Lifeforms | `planetfall` |
| `5pfh-lifeforms` | 5PFH Lifeforms &amp; Enemies | `fivepfh` |
| `5pfh-cbh-lifeforms` | 5PFH Compendium Lifeforms &amp; Enemies (Bug Hunt) | `fivepfh` |
| `dnd5e-srd-monsters` | D&amp;D 5e SRD Monsters A-Z | `dnd5e` |
| `fiveleagues-core-enemies` | (Five Leagues core rulebook enemies) | `fiveleagues` |
| `fiveleagues-compendium-enemies` | (Five Leagues Compendium enemies) | `fiveleagues` |

Plus 2 `kind: 'data-pack'` entries (`hostile-near-earth-zone`, `hostile-fomalhaut-settlement-zone`, both `ruleset: 'hostile'`) — these are excluded from "Available Packs" and instead surface via `dataPacksListHtml()` (§7) and the Licenses tab (`licensesSection`, `index.js:3388-3410`, which groups by `p.ruleset` already).

Each row (`packRows`, `index.js:3330-3336`) renders `&lt;b&gt;title&lt;/b&gt;` + a `&lt;button class="btn ghost sm" data-content-pack-import="&lt;id&gt;"&gt;Import&lt;/button&gt;` / `"Importing…"` while in flight.

---

## 7. "Data packs available" text block (General tab)

Function `dataPacksListHtml()`, `src/ui/drawers/index.js:3299-3306`:
```js
function dataPacksListHtml() {
  const dataPacks = CONTENT_PACKS_MANIFEST.filter((p) =&gt; p.kind === 'data-pack');
  if (!dataPacks.length) return '';
  const rows = dataPacks.map((p) =&gt; `&lt;li&gt;&lt;b&gt;${esc(p.title)}&lt;/b&gt; — &lt;span class="dim small"&gt;${esc(p.description)}&lt;/span&gt;&lt;/li&gt;`).join('');
  return `
    &lt;p class="dim small" style="margin-top: var(--sp-3);" title="Imported together via the Trade &amp;amp; Economy tab's own 'Import HOSTILE Canon Locations' button, not individually from here."&gt;Data packs available (Trade &amp;amp; Economy → Import HOSTILE Canon Locations):&lt;/p&gt;
    &lt;ul class="rules-provider-legend"&gt;${rows}&lt;/ul&gt;`;
}
```
Exact current text: **"Data packs available (Trade &amp; Economy → Import HOSTILE Canon Locations):"**. Call site: `src/ui/drawers/index.js:2724`, inside the General tab's "Data (local-first)" group, directly after:
```js
${info.hasBackup ? `&lt;button class="btn ghost" data-restore-backup ...&gt;↺ Restore last backup&lt;/button&gt;` : ''}
${dataPacksListHtml()}
```
— confirmed, this is exactly **"after Restore Last Backup button"** as you said (line 2723 → line 2724). It's a plain read-only list (no buttons of its own) — the actual import button lives under Trade &amp; Economy (§8).

---

## 8. HOSTILE Canon Locations

Section function: `hostileCanonLocationsSection(doc, ui = {})`, `src/ui/drawers/index.js:3471-3496`. Rendered on the **`trade-economy`** tab (`index.js:2759-2761`):
```js
'trade-economy': () =&gt; `
  &lt;p class="dim small"&gt;Trade Economy Model moved to &lt;b&gt;Ruleset Profile Editor&lt;/b&gt; — it's a Rules Profile setting now.&lt;/p&gt;
  ${hostileCanonLocationsSection(doc, ui)}`,
```
It's gated: returns `''` entirely unless `resolveActiveProviderChoice(doc, 'frontier-setting') === 'hostile'` (line 3476) — i.e. it only appears when the active campaign's Rules Constitution "Frontier setting" choice is Hostile.

Exact current markup:
```html
&lt;div class="settings-group"&gt;
  &lt;h3 ...&gt;HOSTILE Canon Locations&lt;/h3&gt;
  &lt;p class="dim small"&gt;The HOSTILE Settings sourcebook's own world gazetteer — ${worldCount} worlds, ${starCount} star systems, and ${baseCount} bases authored so far (${zoneLabel}), more zones queued. Importing creates a real, fully-editable Location entity per world/star/base ... &lt;/p&gt;
  &lt;button class="btn ghost" data-hostile-locations-import ${importing ? 'disabled' : ''}&gt;${importing ? 'Importing…' : '🌍 Import HOSTILE Canon Locations'}&lt;/button&gt;
  &lt;h4&gt;Starport Classes&lt;/h4&gt; &lt;ul&gt;...&lt;/ul&gt;
  &lt;h4&gt;Bases&lt;/h4&gt; &lt;ul&gt;...&lt;/ul&gt;
  &lt;h4&gt;Trade Codes&lt;/h4&gt; &lt;ul&gt;...&lt;/ul&gt;
&lt;/div&gt;
```
Button class: **`btn ghost`** (no `sm`), no explicit `type="button"`, standalone (not inside a `&lt;li&gt;`/row), with an emoji+full-sentence label "🌍 Import HOSTILE Canon Locations". **Styling difference vs "Available Packs"/"Content Packs" buttons**: those use `class="btn ghost sm"` with `type="button"`, rendered one-per-`&lt;li&gt;` inline next to a bold title (`&lt;b&gt;${title}&lt;/b&gt; &lt;button ...&gt;Import&lt;/button&gt;`), i.e. small, row-embedded buttons — the HOSTILE button today is a larger standalone block button with its own full-sentence copy, not matched to that row-button pattern at all. "Data packs" (§7) by contrast has **no button whatsoever** — it's pure read-only text/list; the only clickable control for data packs is this HOSTILE button, elsewhere, under a different tab.

Click handler: in `onClick`, search found `data-hostile-locations-import` isn't in the excerpts above but based on the file map this is wired in `src/ui/shell.js` to call `fetchHostileLocationsPack()` (async, sets `ui.hostileLocationsImporting`) then `importHostileLocations`.

Fetch logic: `src/ui/hostileLocationsFetch.js` (43 lines, full file read):
- `PACK_URLS` (lines 23-26): two zone JSON files — `./assets/data-packs/hostile-near-earth-zone.json`, `./assets/data-packs/hostile-fomalhaut-settlement-zone.json`.
- `fetchHostileLocationsPack()` (lines 28-42): throws immediately if `location.protocol === 'file:'` (needs `npm run serve`); otherwise `fetch()`s and merges each zone's `{zones, bases, stars, locations}` arrays, then hands the merged pack to `domain/hostileLocations.js`'s pure `importHostileLocations(campaign, pack)` (dedup-by-name, additive/idempotent).

---

## 9. moduleEnabled / GATEABLE_MODULES

**Full current list** — `src/core/schema.js:18`:
```js
export const GATEABLE_MODULES = ['colony', 'world-tracker', 'trade', 'battlemap', 'hexcrawl', 'dungeoncrawl', 'graph', 'faction-events'];
```
8 modules. Labels (via `drawerMeta(id).label`, `src/ui/drawerMeta.js:21-43`): Campaign (id `colony`, renamed from "Colony" — internal id untouched), World (id `world-tracker`), Trade, Battlemap, Hexcrawl, Dungeon Crawl, Graph, Faction Events.

**Where it renders today — confirmed ALL in one place**: `modulesGroup`, `src/ui/drawers/index.js:2958-2965`, inside the **`ruleset-profile-editor`** tab (not a separate Campaigns tab), as one flat, ungrouped checklist:
```js
const moduleChecks = GATEABLE_MODULES.map((id) =&gt; `
  &lt;label class="chip sm"&gt;&lt;input type="checkbox" data-module-enabled-toggle="${id}" ${draft.moduleEnabled[id] !== false ? 'checked' : ''}&gt; ${esc((drawerMeta(id) || {}).label || id)}&lt;/label&gt;`).join('');
const modulesGroup = `
  &lt;div class="settings-group"&gt;
    ${sectionHeadRow('h3', 'Visible modules', 'settings-modules')}
    ${helpBody('settings-modules', 'Modules a campaign on this profile can see. Party and every other module not listed here always stays visible.', ui)}
    &lt;div class="module-enable-checks"&gt;${moduleChecks}&lt;/div&gt;
  &lt;/div&gt;`;
```
Exact section heading: **"Visible modules"**. There is currently **no subgrouping at all** — no "Ruleset-specific" vs "General Modules" split, and nothing under a "Campaigns" tab today (the actual `campaigns` tab, `campaignsSection()` at `index.js:2851-2886`, only has the campaign list + new-campaign form — no module checkboxes there). Confirmed: splitting this into Campaigns-tab subheaders plus a new Factions tab would be new structural work, not relabeling.

Change handler: `src/ui/shell.js:6653-6659` (`onChange`) → `setModuleEnabled(draft, moduleId, t.checked)`. Domain mutator: `src/domain/rulesProfiles.js:32-35`, guarded by `GATEABLE_MODULES.includes(moduleId)`.

**Faction Pacing** — confirmed, it IS currently under the **General** tab (not Campaigns/Factions): `factionPacingSection(doc)`, `src/ui/drawers/index.js:3235-3245`, called at `index.js:2737` (between "Editor preferences" and "Companion tools" groups on the `general` tab). Heading: `&lt;h4&gt;Faction Pacing&lt;/h4&gt;`; field label: "Scenes per faction round". Reads/writes `doc.settings.factionPacing` (real per-campaign state, default `{ scenesPerRound: 3, scenesSinceLastRound: 0 }`, `schema.js:325`) — **not** profile/draft-scoped like the rest of the Ruleset Profile Editor content.

**"Enable Faction-related Oracles" checkbox** — confirmed, **none exists**. `isModuleVisible`/`moduleEnabled` only gates real `DRAWERS`-shaped modules (the 8 `GATEABLE_MODULES` ids) via `src/ui/shell.js:218,224,245,7053,8865-8866` — oracle table GROUPS (e.g. the "Factions" group with Faction Type/Activity/Asset/Action tables, and the "Faction Encounter" group — both in `src/data/tables.js:792-793,1818-1837,2265`, and listed under `oracleGroups.js`'s "👥 Characters &amp; Society"/"☠ Threats &amp; Conflict" categories) are never gated by any checkbox; they're always reachable regardless of `faction-events` module visibility or any ruleset. Adding a gating checkbox for them would be new mechanism, not a relabel.

**Faction-related domain code a new checkbox would need to gate**:
- `src/domain/factions.js` — Faction Pressure Track (Force/Cunning/Wealth mini-game, reuses Threads with `kind: 'faction-pressure'`).
- `src/domain/factionTurnEngine.js` — the SWN Faction Turn Engine (HP/FacCreds/XP, Bases of Influence, purchasable assets from `data/swnFactionData.js`, propose-then-confirm draft turns) — this is the one gated behind Game System Activation (`RULES_PROVIDERS.swn.requiresActivation`).
- `src/domain/factionConflicts.js` — Faction Conflict's one-click quick-start generator, rolls from the **"Faction Encounter"** oracle table group (`data/tables.js`, renamed from "Faction Conflict" per a 2026-09-22 changelog entry) via `domain/oracles.js`'s `pick`/`tablesWithOverrides`.
- Oracle table data: `src/data/tables.js:792-793` ("Factions" group: Faction Type/Activity/Asset/Action) and `:2265` ("Faction Encounter" group), both indexed in `src/data/oracleGroups.js` (`ORACLE_GROUPS`/`ORACLE_GROUPS_FANTASY`) and `src/data/swnFactionData.js` (SWN-specific faction asset/tag/goal content) / `src/data/gmatlasFactionData.js` (the GMAtlas-Core parallel content).

---

### A few cross-cutting facts worth flagging before you restructure

- `profileAsSettingsDoc(doc, profile)` (`drawers/index.js:2810-2812`) is the shim that lets `tradeEconomyModelSection`/`rulesConstitutionSection` (both of which only ever read `doc.settings.*`) run unmodified against a profile **draft** rather than the real campaign doc — any new section you add under Ruleset Profile Editor that needs to read ruleset fields should go through this same wrapper, not `doc.settings` directly.
- `rulesConstitutionSection()` (`drawers/index.js:3016-3050`) and `gameSystemActivationSection()` already share one `ui.showAllGenrePacksInRpe` toggle scoped to "the active profile's own Genre Pack's Game Systems" — worth knowing if you're moving/renaming Genre Pack, since this scoping logic (`inActivePack`, line 3019) reads `activeGenrePackId(doc)` which itself reads `doc.settings.genrePack` (the pseudo-doc's, i.e. the draft's).
- The Crew Tasks tab (`crewTasksSettingsSection`, `index.js:3195-3226`) and Turn Step tab both explicitly says "Select a profile in Ruleset Profile Editor first" (`index.js:3200`) if no draft exists yet — any rename of "Ruleset Profile Editor" itself needs that string updated too (also appears in `drawerMeta.js`'s own file-level comment, `index.js:4481`'s empty-state copy, and numerous `shell.js` code comments at lines 146, 304, 398, 408, 435, 5003, 5067, 6553, 6556, 10360).</result>
<usage><subagent_tokens>146783</subagent_tokens><tool_uses>43</tool_uses><duration_ms>244620</duration_ms></usage>
</task-notification>

#### Response

Second agent done — this filled in critical detail, including a few things that affect the plan materially (no delete-profile UI exists, "Available Packs" already has a `ruleset` field on every entry so filtering needs no new data, and Statblock Templates have zero ruleset association today). Still waiting on the naming/faction-oracle audit agent.

### 15. Prompt (21:58)

<task-notification>
<task-id>a6297306ade16f6e4</task-id>
<tool-use-id>toolu_01S74vPcMrjbqY8dCtRjMuvU</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a6297306ade16f6e4.output</output-file>
<status>completed</status>
<summary>Agent "Find ruleset naming refs and faction oracle code" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result># Part A — Ruleset Naming Audit

## Key finding to confirm before any rename

The codebase **already has** a canonical-looking full-name label, and it does **not** match what you described wanting:

- `src/data/rulesConstitution.js:110` — `label: 'Five Leagues from the Borderlands'`
- `src/data/rulesConstitution.js:113` — `activationText: 'Activate Five Leagues from the Borderlands content — I confirm I own a copy of Five Leagues from the Borderlands (3rd Edition) and intend to use this transcribed content for my own personal GM reference, not for redistribution.'`

Both are rendered directly in the Settings drawer (Rules Constitution legend + Game System Activation checkbox label — confirmed via `src/ui/drawers/index.js:3032-3033` and `:3277-3278`). This is a real, live, user-facing string that includes "the," and it's also the overwhelmingly dominant form used in comments throughout the repo ("Five Leagues from the Borderlands" appears in dozens of comments). Your instruction says the target is **"Five Leagues from Borderlands" (no "the")** — please double check that's really what you want, since it would make GMAtlas's one canonical label *less* grammatically correct than what's already there, and it departs from almost every existing occurrence of the full phrase in the repo. (By contrast, `label: 'Five Parsecs From Home'` at `rulesConstitution.js:48` already matches your target almost exactly — only a capitalization difference in "From.")

## Summary counts

- `src/`: **436 occurrences across 46 files** (case-insensitive grep for `Five Leagues|5LFB|Five Parsecs|5PFH`)
- `tests/`: **122 occurrences across 2 files** (`tests/domain.test.js`, `tests/migrate.test.js`) — context only per your instructions; these are almost entirely internal-id assertions (`'5pfh'`, `'fiveleagues'`, `TURN_STEPS_5PFH`, profile names `'5PFH'`/`'Five Leagues'`) mirroring the same ids used in `src/core/migrate.js`/`store.js`. If you rename only *labels* and leave ids alone (the (b) category below), these tests shouldn't need touching.

## Classification legend
- **(a)** user-facing label/string — candidate for renaming
- **(b)** internal identifier/key/id/file path — leave alone (schema/breaking-change risk)
- **(c)** code comment / changelog note — optional, low priority

---

### `src/data/rulesConstitution.js` (8 occurrences) — Settings "Rules Constitution" + "Game System Activation" sections
| Line | Text | Class |
|---|---|---|
| 48 | `label: 'Five Parsecs From Home'` | **(a)** — already full-name, just casing |
| 50 | `activationText: 'Show the Campaign panel's Starship tab (base 5PFH game).'` | **(a)** |
| 71 | `label: 'Planetfall (5PFH)'` | **(a)** — parenthetical abbreviation |
| 105, 180 | comments ("Five Leagues from the Borderlands", "scifi oracles... linked to Five Leagues") | (c) |
| 110 | `label: 'Five Leagues from the Borderlands'` | **(a)** — see flag above |
| 113 | `activationText: 'Activate Five Leagues from the Borderlands content...'` | **(a)** — see flag above |

### `src/ui/drawers/index.js` (40 occurrences) — Settings drawer UI
User-facing (a):
- `:2443` `` `Click to roll: d6 + ${value} vs target ${target || 6} (5PFH)` `` — tooltip-ish inline text
- `:2777` `{ id: 'flat', label: '5PFH (d6 + value vs target)' }` — dropdown option label (Ruleset Profile Editor roll-method picker)
- `:2791` `{ id: 'inches', label: 'Inches (5PFH Speed-style, 3")' }` — dropdown option label
- `:2995` help text: `"...a 5PFH sheet has no field literally named \"Momentum.\""`
- `:3172` `` `Reload 5PFH Default Steps` `` button text (only shows when editing the "5PFH" turn-step list — see (b) note below)
- `:3221` help text: `"...load the 5PFH jobs below, or type your own."`
- `:3223` `&lt;button ... data-crew-tasks-load-default&gt;Load 5PFH Default Crew Tasks&lt;/button&gt;` — button text
- `:4350` `helpBody('colony-turn-sheet', '5PFH Planetfall campaign-turn tracker.', ui)` — help text
- `:4481` placeholder message: `"...enable Planetfall, 5PFH, and/or Five Leagues under Settings → Ruleset Profile Editor → Game System Activation."`
- `:4709` placeholder example text: `"...see @[5PFH Planetfall p.12] for the turn sheet."` (cosmetic example only)

Internal id/key (b):
- `:1924` `['5pfh', 'fiveleagues'].includes(group.ruleset)` — ruleset id check
- `:3172` the comparison `editingList.name === '5PFH'` and the data-attribute value `::5pfh` are internal id/name matches (only the *button text itself*, "Reload 5PFH Default Steps," is (a))

Comments (c): `:1496, 1655, 1657, 1872, 1883, 1906, 1963, 1988-1989, 2000, 2005, 2282, 2288, 2291, 2296, 2413, 2782, 3671, 3895, 3898, 3900, 4070, 4313, 4365, 4434, 4467-4468, 5568`

### `src/ui/shell.js` (31 occurrences) — mostly comments; two real button-text hits
User-facing (a) — **highest priority finds in this file**:
- `:9888` `` 'Roll a 5LFB Ranged Attack at the Defender' `` — actual button/action label text
- `:9889` `` 'Roll a 5LFB Melee Exchange between the Attacker and Defender' `` — actual button/action label text

Internal (b):
- `:5127` `which === 'planetfall' ? PLANETFALL_TURN_STEPS : TURN_STEPS_5PFH` — internal branch/constant
- import lines `:140, 143` (`TURN_STEPS_5PFH`, `CREW_TASKS_5PFH` imports)

Comments (c): `:205, 259, 732, 743, 944, 1604, 1745, 2987, 3002, 3017, 3131, 3141, 3975, 5204, 5223, 5260, 5931, 5941, 6570, 6576, 8893, 9137, 9857, 10130, 10475`

### `src/core/schema.js` (10 occurrences) — all comments (c), lines `144, 153, 175, 199, 203, 237, 244, 332, 422, 423`. No user-facing strings here.

### `src/core/store.js` (10 occurrences)
- `:212` `lists.find((x) =&gt; x.name === '5PFH')` — (b) internal, matches a stored turn-step-list **name** (user-renameable data, not a hardcoded label, but matched by exact string so a rename here is a real behavior/migration change)
- `:216` same pattern for `'Five Leagues'` — (b)
- imports `:42, 45` — (b)
- comments `:197, 199, 239, 242, 247, 249` — (c)

### `src/core/migrate.js` (13 occurrences)
- `:317` `defaultRulesProfile('5PFH', now)` — (b) creates a profile literally **named** "5PFH" (seed data, stored as the profile's display name — this is borderline (a)/(b): the GM sees this name in the Rules Profile picker, but changing it is also a migration-seed decision)
- `:345` `defaultTurnStepList('5PFH', now)` — same borderline case, turn-step list name shown in a `&lt;select&gt;` (drawers/index.js:3078)
- `:350` `defaultTurnStepList('Five Leagues', now)` — same borderline case
- rest (`:225, 292, 330, 333, 342, 347, 352, 365`, imports `17, 20`) — (b)/(c)

### `src/domain/rulesProfiles.js` (10 occurrences)
- `:172, 177` `p.name === '5PFH'` checks — (b) internal, matched against the same stored profile-name string as migrate.js above
- `:267, 271, 285, 327` `'Five Leagues (Storyboard)'` profile name — (b)/(a) borderline, same reasoning (it's a profile name shown in a picker, but matched by literal string in code)
- `:163-164, 291` comments — (c)

### `src/domain/turnStepLists.js` (10 occurrences)
- `:264, 266, 267, 270, 272` — `lists.some((l) =&gt; l.name === '5PFH')` / `'Five Leagues'` — (b), same stored-name-matching pattern as store.js above
- `:183, 223, 254, 255, 258` — comments (c)

### `src/data/turnStepsDefault5pfh.js` (40 occurrences) — seed content for the "5PFH" Turn Step List
- `:1, 3, 25` — file-top comments / `export const TURN_STEPS_5PFH` — (b)/(c)
- **~37 occurrences** of the pattern `@[Core p.NN|5PFH Five Parsecs From Home v3#NN]` inside step `text:` strings (lines `31-33, 35, 37, 44, 46-49, 60-61, 69-76, 79-84, 92-96, 105-106, 109, 119, 121-122`) — these are document-mention **targets** (the part after `|`), which the mention-renderer resolves against a document's real `title` in `docsManifest.js`/`referenceLibraryManifest.js`. Classify as **(b)** — an internal lookup key tied to the actual PDF's title string, not itself displayed (only "Core p.NN" before the `|` is shown). Renaming it without also renaming the matching document title would break the mention link.

### `src/data/turnStepListPlanetfall.js` (5) and `src/data/turnStepListFiveLeagues.js` (4)
- `turnStepListFiveLeagues.js:13` `const DOC = '5LFB Five Leagues from the Borderlands 3e';` used the same way as above (mention target) — **(b)**
- Rest are header comments — (c)

### `src/data/docsManifest.js` (9) — auto-generated, `// AUTO-GENERATED by scripts/build.js from referenceLibraryManifest.js + assets/docs/ — do not edit.`
- `:5, 12, 19` `"title": "5PFH 3e Compendium Includes Bug Hunt"` / `"5PFH Five Parsecs From Home v3"` / `"5PFH Planetfall 1.2"` — **(a)** these titles ARE shown to the user (Settings → Sourcebook Inventory, `drawers/index.js:3367`: `&lt;b&gt;${esc(d.title)}&lt;/b&gt;`), **but** this file is auto-generated from the real PDF **filenames** under `assets/docs/` — renaming the title here alone won't match the regenerated file unless the source filenames/`referenceLibraryManifest.js` entries are also renamed (out of `src/`-only scope, flagging for your awareness).
- `:4, 8, 11, 15, 18, 22` — `"file"/"src"` paths — **(b)**, literal filesystem paths to real PDFs.

### `src/data/referenceLibraryManifest.js` (3) — same auto-gen relationship as above
- `:31-33` `title: '5PFH 3e Compendium Includes Bug Hunt'` etc. and `releaseAsset: '5PFH-3e-Compendium-Includes-Bug-Hunt.pdf'` — titles are **(a)** (feeds docsManifest.js → user-visible), file/releaseAsset values are **(b)** (real filenames).

### `src/data/sourcebookInventory.js` (3) — Settings → "Sourcebook Inventory" section
- `:16-18` `note:` fields (e.g. `'Colony drawer turn sheet (domain/colony.js), Planetfall Grid Battlemap (ADR 0023).'`, `'5PFH core + Compendium'`) are rendered verbatim in the UI (`drawers/index.js:3367`) — **(a)**, though they read more like dev-facing release notes than a polished label; your call whether "user-facing" extends this far.

### `src/data/contentPacksManifest.js` (15) — Settings → "Licenses" tab (`p.title`/`p.description` rendered per `drawers/index.js:3397`)
- `:40-43, 49-52` `id: '5pfh-lifeforms'`/`file:`/`title: '5PFH Lifeforms &amp; Enemies'`/`description: "...Five Parsecs From Home's own \"Roving Threats\" table..."` — `id`/`file` **(b)**, `title`/`description` **(a)**
- `:99, 114-115` `title: 'Five Leagues Enemies (Core Rulebook)'`, `title: 'Five Leagues Enemies (Compendium)'`, description text — **(a)**
- `:79, 106` comments — (c)
- `:32` file path — (b)

### `src/data/rulesets.js` (18) — feeds the Character Sheet "ruleset" dropdown (`drawers/index.js:2983`) and chip buttons (`:1865-1866`)
- `:37` `label: '5PFH'` — **(a)**, shown in `&lt;option&gt;` text and "+ Character Sheet (5PFH)" chip
- `:245` `label: 'Five Leagues'` — **(a)**, same
- `:36, 244` `id: '5pfh'` / `id: 'fiveleagues'` — **(b)**
- `:38, 246` `doc:` paths — (b)
- rest (`47, 73, 112, 181, 210-211, 214-215, 217, 220, 224, 227, 237`) — comments (c)

### `src/data/statblockTemplates.js` (15) — feeds Bestiary "+ Add" chip buttons (`drawers/index.js:1868`: `"+ ${bestiaryTerm}: ${t.label}"`)
- `:67` `label: '5PFH'` — **(a)**
- `:117` `label: '5PFH Lifeform / Enemy'` — **(a)**
- `:195` `label: 'Five Leagues Enemy'` — **(a)**
- `:66, 116` `'5pfh':` / `'5pfh-lifeform':` object keys — **(b)**
- rest (`16, 18, 22, 72, 91, 110-111, 121, 169, 175`) — comments (c)

### `src/data/gearTemplates.js` (4) — feeds Item "+ Gear Stats" chip button (`drawers/index.js:1874`)
- `:44` `'5pfh':` key — **(b)**
- `:45` `label: '5PFH'` — **(a)**
- `:11, 36` comments — (c)

### `src/data/gearCatalog.js` (22) — per-ruleset stat columns on Gear Catalog items
- All 21 `'5pfh': { ... }` occurrences (lines `28, 37, 46, 55, 62, 85, 118, 136, 146, 170, 179, 193, 202, 228, 247, 263, 286, 304, 310, 359, 363`) are object **keys**, selecting which ruleset's stat column to show — **(b)**, not displayed text themselves (though worth checking if the Gear Catalog UI ever shows the key literally as a column header — recommend a quick manual check before deciding).
- `:4` comment — (c)

### `src/data/crewTasksDefault5pfh.js` (13) — seed content
- `:21` `export const CREW_TASKS_5PFH = [...]` — (b)
- `:22-29` task `text:` strings contain `@[Core p.77|5PFH Five Parsecs From Home v3#79]` mention targets — **(b)**, same reasoning as turnStepsDefault5pfh.js above
- `:1, 4, 10, 13` header comments — (c)

### `src/data/fiveLeaguesCharacter.js` (4), `src/data/fiveLeaguesSpells.js` (2), `src/data/fiveLeaguesEnemyTraits.js` (2), `src/data/fiveLeaguesOrigins.js` (5), `src/data/locationTypeIcons.js` (3), `src/data/tables-fantasy-full.js` (1) — all header/body **comments only** (c); no string literals shown to the user carry "Five Leagues"/"5LFB" text in these files (filenames themselves, e.g. `fiveLeaguesCharacter.js`, are (b) file paths).

### `src/data/entityTagSeeds.js` (6) — all comments (c); the actual tag seed values (`FIVELEAGUES_LOCATION_TAG_SEEDS = ['Settlement', 'Enemy Camp', ...]`) don't contain "Five Leagues"/"5LFB" text themselves, only the constant **name** does — (b).

### `src/data/genrePacks.js` (5) — all comments (c), lines `39, 41, 49, 53, 57`.

### `src/domain/fiveLeagues.js` (14), `src/domain/dice.js` (6), `src/domain/colony.js` (8), `src/domain/documents.js` (1), `src/domain/hexcrawls.js` (2), `src/domain/missions.js` (1), `src/domain/oracles.js` (1), `src/domain/party.js` (1), `src/domain/statblocks.js` (17), `src/domain/entities.js` (4), `src/domain/worldTracker.js` (7), `src/domain/turnSteps.js` (3), `src/domain/crewTasks.js` (1), `src/domain/factions.js` (1), `src/domain/factionTurnEngine.js` (1), `src/domain/titleCase.js` (2)
- Nearly all of these are **comments** (c) — file-identity banners and rationale notes referencing "Five Leagues from the Borderlands"/"5PFH"/"5LFB".
- Exception — `src/domain/colony.js:156`: `lines.push('Colony Morale is at -10 or worse — test for Colony Morale (5PFH Planetfall p.89).')` — **(a)**, an actual user-facing message/warning string (need to confirm the render path, but `lines.push` here feeds a UI list).
- `src/domain/statblocks.js:195` `if (['5pfh', 'fiveleagues'].includes(ruleset.id))` — **(b)** internal id check.
- `src/domain/titleCase.js:12` `const TITLE_CASE_ALLOWLIST = new Set(['5PFH', 'GM', 'NPC', 'PDF', 'SWN']);` — **(b)**, an internal exception list so free-text title-casing doesn't mangle "5PFH" into "5Pfh." If you rename the user-facing "5PFH" abbreviation away everywhere, this entry may become dead code (but removing it isn't required/related).

### `src/core/buildInfo.js` (54 occurrences) — "the version/label and changelog shown in the Settings" (per its own header comment, `buildInfo.js:1`)
This is **user-visible** (rendered as the in-app changelog), but the codebase's own prior changelog entry (`buildInfo.js:135`, found verbatim in the file) explicitly states its own policy: *"buildInfo.js's own historical changelog entries (a record of what was asked and built at the time, not live UI)"* were **deliberately NOT renamed** during a prior rename pass, specifically to avoid misrepresenting history. Recommend classifying all 54 occurrences here as **(c) — optional, and most likely should NOT be touched**, consistent with that established precedent, unless you want to rewrite project history.

---

# Part B — Faction Pacing vs. Faction Oracles/faction-events

## 1. "Faction Pacing" section (Settings → General tab)

- **UI**: `src/ui/drawers/index.js:3235-3245`, function `factionPacingSection(doc)`, called from the General tab at `src/ui/drawers/index.js:2737` (sits between "Editor preferences" and "Companion tools" — confirmed General-tab context).
  - Renders one numeric field: "Scenes per faction round" (`data-faction-pacing-scenes-per-round`), backed by `doc.settings.factionPacing.scenesPerRound` (default `3`).
  - Help text (`index.js:3243`): *"The Advisor suggests a Step or Full Round in Faction Events once this many scenes have passed since the last one committed (currently N since). Set to 0 to turn the reminder off."*
- **Handler**: `src/ui/shell.js:6314-6317` — on input, clamps to `&gt;= 0` and writes `d.settings.factionPacing = { ...prior, scenesPerRound: n }`.
- **What it actually does**: it's purely a **cadence/reminder tuning knob**, not a feature gate. It controls when the Co-Pilot nudges the GM to run a "faction round":
  - `src/domain/factionTurnEngine.js:587-591` `isFactionRoundDue(campaign)` compares `scenesSinceLastRound` against `scenesPerRound`.
  - `src/domain/session.js:89-96` increments `scenesSinceLastRound` each scene.
  - `src/domain/copilot.js:77` (`isFactionRoundDue(doc)`) uses it to decide whether to surface the "consider a faction round" Co-Pilot nudge.
  - `src/domain/factionTurnEngine.js:603-604` resets `scenesSinceLastRound` to 0 once a round is actually run.
- Schema default: `src/core/schema.js:325` `factionPacing: { scenesPerRound: 3, scenesSinceLastRound: 0 }`.
- **Not gated by GATEABLE_MODULES at all** — it's a plain `settings.factionPacing` object, always visible in Settings → General regardless of whether the `'faction-events'` module is enabled/disabled for the current Rules Profile. (Worth noting for your restructuring: today a GM could see/tune "Faction Pacing" even with the Faction Events module hidden.)

## 2. Faction-specific oracle tables

There is **no separate oracle-table file dedicated only to Factions** — faction content lives inside the same general-purpose oracle table data files everyone else uses:

- `src/data/tables.js:792-793` — `"Factions"` group → `"Faction Type"` table.
- `src/data/tables.js:1818-1837` — `"Corporate Powers"` group → `"Faction Activity"`, `"Faction Asset"`, `"Faction Action"` tables (rolled by `src/domain/factions.js:110-111` for `rollFactionAsset` and `:166-167` for `advanceFactionTurns`'s rumor roll).
- `src/data/tables.js:2265` — `"Faction Encounter"` group → `"Root Cause Category"`, `"Cause Gap Flavor"`, `"Third-Party Casualty"`, `"Starter Session Hook"` tables, consumed by `src/domain/factionConflicts.js:22-27` (`generateConflictSeed`, the Faction Conflict quick-start generator).
- `src/data/tables-fantasy-full.js:600-1746` — the fantasy-genre parallel of the same three groups (`Factions`, `Faction Turns`/`Faction Action`, `Faction Encounter`).
- These groups are organized into the oracle picker's category tree in `src/data/oracleGroups.js:19-21` (sci-fi) and `:42-44` (fantasy) — e.g. `"Faction Encounter"` sits under "☠ Threats &amp; Conflict," `"Factions"`/`"Corporate Powers"`/`"Faction Turns"` sit under "👥 Characters &amp; Society."
- **Access/gating**: these tables are fetched the exact same way as *every other* oracle category, via `tablesWithOverrides(campaign.oracles.overrides, campaign.settings.genrePack)` (`src/domain/oracles.js`) — i.e. gated only by which genre pack's table file is active, with no faction-specific `moduleEnabled` flag of their own. **There is no existing "faction oracle" gate separate from `'faction-events'`.**

## 3. `'faction-events'` in GATEABLE_MODULES — confirmed, and it's a different feature than "Faction Pacing"

- `src/core/schema.js:18`: `export const GATEABLE_MODULES = ['colony', 'world-tracker', 'trade', 'battlemap', 'hexcrawl', 'dungeoncrawl', 'graph', 'faction-events'];` — **yes, already present.**
- `'faction-events'` gates an entire **drawer/tab**: `src/ui/drawers/factionEvents.js`, toggled via `src/ui/shell.js:242, 1465, 3880-3902, 8927-8929, 10463` — the "Faction Events" panel described in its own tooltip (`shell.js:8929`) as *"Faction Events — SWN faction turns, narrows Cast to Factions."* This is the SWN-style Faction Turn Engine UI (pressure tracks, resolve-faction-turn mini-game, etc., per `src/domain/factionTurnEngine.js`).
- **"Faction Pacing" is a different, smaller thing**: it's a single settings field that tunes *when the Co-Pilot reminds the GM to use* the Faction Events feature — it is not itself in `GATEABLE_MODULES`, has no on/off toggle, and stays visible even if `moduleEnabled['faction-events']` is `false` for the active Rules Profile.

**Bottom line for your restructuring**: "Faction Pacing" (Settings → General) and "Faction Events" (`GATEABLE_MODULES` entry + its own drawer) are two distinct, related-but-separate things — one is a reminder-cadence preference, the other is the actual feature/module toggle — and faction oracle tables are just ordinary entries in the shared oracle system with no dedicated gate of their own today.</result>
<usage><subagent_tokens>110719</subagent_tokens><tool_uses>40</tool_uses><duration_ms>291272</duration_ms></usage>
</task-notification>

#### Response

All done. Summary of the Settings restructuring (v0.45.0):

**Rulesets tab** (renamed from "Ruleset Profile Editor"): now has a Profile/Turn Step/Crew Tasks sub-tab bar. Profile sub-tab reorders to Rules Profiles → `<hr>` → Genre Pack → Game System Ruleset (renamed labels, with dynamic "Default (Starforged)"/"Default (Ironsworn)" prefixes) → Storyboard positions (renamed field labels) → Statblock Templates → Available Packs (merged with HOSTILE's data packs, restyled as small row-buttons) → Visible modules (kept, per your answer) → Trade Economy Model/Rules Constitution → Sourcebook Inventory. Turn Step and Crew Tasks moved in as sub-tabs, with Turn Step's own list-switcher now filtered by the profile's ruleset.

**Campaigns tab**: single switcher dropdown + toggle-revealed "+ New Campaign" form (Profile now required), plus a new ruleset-grouped module checklist (Campaign/World only for Five Parsecs From Home, Hexcrawl only for Five Leagues from Borderlands, Trade/Battlemap/Graph/Faction Events always) editing the active campaign's own profile independently of whatever the Rulesets tab is showing.

**New Factions tab**: Faction Pacing moved in, plus a new "Allow Faction-related Oracles" checkbox that hides Factions/Corporate Powers/Faction Encounter from the Oracle drawer's browse tree (Faction Events/Faction Conflict unaffected).

**General tab**: "Data Management" rename, the DOC-library checkbox relabel, a new "Export/Import Docs separately" section, "Selective Content Import/Export" rename.

**Ironsworn correction**: added as a real new ruleset (cloned from Starforged's identical mechanics, pointing at the real PDF you already have) since Ironforged doesn't exist.

**Naming pass**: standardized loose "5PFH"/"5LFB" references to full names in ~15 user-facing spots, left the real book title/legal text/internal ids alone per your confirmation.

4 new domain tests added (724 total passing), verified with a 51-check real-bundle smoke run covering every renamed label, the sub-tab wiring, ruleset filtering, and the Faction-oracle toggle.
