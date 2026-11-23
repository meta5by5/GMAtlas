# Prompts and responses, 2026-09-13

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (17:08)

<ide_opened_file>The user opened the file c:\Dev\GMAtlas\requirements\PLANETFALL_world_tracker.md in the IDE. This may or may not be related to the current task.</ide_opened_file>

create a new ruleset dedicated to D&D v5, add a campaign template dedicated to only that ruleset using the original Storyboard: Composer, Navigator and Advisor. create a full list of NPC entities assigned the #lifeform tag by default using the SRD, assets\docs\dnd5e\SRD_CC_v5.2.1.pdf. create a charactersheet for D&D formatted into similar groups and sections used in D&D character sheets without violating copyright that captures all the data from a dndbeyond charactersheet that can be uploaded from PDF. example attached assets\docs\dnd5e\ShamusRedmane_charactersheet.pdf

#### Response

Three research agents are running in the background (ruleset/campaign-template architecture, statblock template system, and content-packs/PDF-import). I'll continue once they report back — this will take a bit given the scope, so I'll let you know when I have a plan ready.

### 2. Prompt (17:12)

<task-notification>
<task-id>a1882e4b0b935cd3e</task-id>
<tool-use-id>toolu_01Wn9Nv4NrmhZ2tUbvPwwK2Q</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a1882e4b0b935cd3e.output</output-file>
<status>completed</status>
<summary>Agent "Research ruleset and campaign template architecture" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result># GMAtlas Architecture Research: Rulesets, Rules Profiles, Storyboard, and "Campaign Templates"

## 1. Where rulesets are defined/registered

**File:** `C:\Dev\GMAtlas\src\data\rulesets.js`

`RULESETS` (lines 12–102) is a flat array of **stat-system** entries (this is what "Default ruleset" means in Settings → Ruleset Profile Editor). **3 exist today:** `starforged`, `5pfh`, `traveller`.

Shape of one entry (lines 61–101, full example — `traveller`):
```js
{
  id: 'traveller',
  label: 'Traveller',
  doc: null,   // or a path like 'assets/docs/5PFH-Five-Parsecs-From-Home-v3.pdf'; null = "no sourcebook" note in UI
  characterTemplate: {
    attributeRollMethod: 'traveller',   // 'action' | 'flat' | 'traveller' — picks the dice model (domain/dice.js)
    attributeTarget: 8,                // default target number for rolls (per-stat override possible via `target`)
    attributeFormat: 'sign',           // display format, e.g. "+1"
    stats: [
      { key: 'STR', value: 1 },
      { key: 'DEX', value: 1 },
      // ... rollable attribute fields; a stat can override rollMethod/format/target individually (see 5pfh's Speed/Combat)
    ],
    tracks: [
      { key: 'Stamina', value: 8, max: 8 },  // depleting-resource meters
    ],
  },
}
```
Helpers: `findRuleset(id)` (falls back to `RULESETS[0]`), `rulesetLabel(id)`. Starforged also gets extra exported constants (`STARFORGED_PROGRESS_DIFFICULTIES`, momentum/supply min/max) used only when `statRuleset === 'starforged'`.

**To add a new ruleset** (e.g. "D&amp;D 5e"): push a new object onto `RULESETS` with a unique `id`, `label`, optional `doc`, and a `characterTemplate` (stats/tracks/roll method). This alone makes it selectable in the Ruleset Profile Editor's "Default ruleset" `&lt;select&gt;` (`src/ui/drawers/index.js` ~line 2136-2140, `RULESETS.map(...)`) — no other registration point required for the stat system itself.

Note: `rulesets.js` (stat system) is a **separate axis** from `genrePacks.js` (oracle table content) — see point 5.

## 2. Rules Profile assignment / campaign template concept

**`src/core/schema.js`:**
- `defaultCampaign()` (line 31) — a campaign's `settings` (lines 229–317) still *declares* `genrePack`/`tradeEconomyModel`/`statRuleset`/`rulesProviderChoices`/`gameSystemActivations`/`partyHeadlineFields`, but a comment (lines 231–241) states these are **INERT**: a Rules Profile now owns them, and `store.get()` overlays the active profile's values on top on every read. Never read these six fields directly off a campaign doc.
- `GATEABLE_MODULES` (line 18): `['colony', 'world-tracker', 'trade', 'battlemap', 'graph', 'faction-events']` — the only modules a profile can hide; everything else (Party, Guide, Cast, Journal, Oracle, Documents, Gallery...) is always visible.
- `defaultRulesProfile(name, now)` (lines 336–384) — the actual "Rules Profile" shape:
```js
{
  id: uid('profile'), name, createdAt, updatedAt,
  storyboardPositions: { composer: 'dashboard', navigator: 'narrative', advisor: 'copilot' },
  moduleEnabled: { colony: true, 'world-tracker': true, trade: true, battlemap: true, graph: true, 'faction-events': true },
  ruleset: {
    genrePack: 'hostile', tradeEconomyModel: 'hostile', statRuleset: 'starforged',
    rulesProviderChoices: {},
    gameSystemActivations: { swn: false, fivepfh: true, planetfall: true },
    partyHeadlineFields: ['Health', 'Momentum'],
  },
  crewTasks: { tasks: [] },
}
```
- `defaultAppConfig()` (line 391): `{ activeCampaignId, campaigns: [], profiles: [], turnStepLists: [] }` — the campaign registry. `campaigns[]` entries are lightweight: `{ id, title, profileId, createdAt, updatedAt }` (see `createCampaign`, `src/domain/rulesProfiles.js` line 89).

**Is there an existing "campaign template" distinct from a Rules Profile?** No. I grepped the whole `src` tree for `campaign template`/`campaignTemplate`/`CampaignTemplate` — zero matches. **The Rules Profile IS the closest existing analog to a "campaign template"** — it already bundles exactly the three things a template would need (ruleset, module visibility, Storyboard layout), and `store.newCampaign({ title, profileId })` already works exactly like "pick a template when creating a campaign." Migration (`migrate.js`'s `wrapLegacyCampaignIntoAppConfig`, referenced in the ADR lines 128–135) seeds exactly two profiles today: "Default" (everything on, classic Storyboard) and "5PFH" (Colony/World Tracker/Party in the Storyboard slots, Trade/Battlemap/Graph/Faction Events off).

**`src/core/store.js`** multi-campaign API (all returned from `createStore()`, lines 569–579):
- `listCampaigns()` (line 400) — `appConfig.campaigns` + computed `active` flag
- `switchCampaign(campaignId)` (line 366) — lazy-loads that campaign's doc from IndexedDB if not cached
- `renameCampaign(campaignId, title)` (line 385)
- `setCampaignProfile(campaignId, profileId)` (line 407) — appConfig-only reassignment, never touches the campaign's own document
- `newCampaign({ title, profileId })` (line 351) — registers + switches to a brand-new campaign; defaults to `appConfig.profiles[0].id` if no `profileId` given
- `listProfiles()` (line 414), `getActiveProfile()` (line 415)
- `createProfile({ name, cloneFromId })` (line 419) — this is the actual "make a new template" primitive today: it clones an existing profile's `storyboardPositions`/`moduleEnabled`/`ruleset` as a starting point
- `updateProfile(profileId, mutator)` (line 430), `renameProfile` (line 447)
- `updateAppConfig(mutator)` (line 470) — generic appConfig-level mutator (used for Turn Step Lists)

**Conclusion for point 2:** a new D&amp;D-5e-dedicated "campaign template" = a new seeded/creatable **Rules Profile** (via `createProfile`/`defaultRulesProfile`), not a new mechanism. "Campaign template" as a user-facing name is net-new UX language, but the underlying data structure to build it on already exists 1:1.

## 3. How the top-level UI is decided (Storyboard vs. Colony/Starship)

**Confirmed: the Storyboard is a fixed, always-present three-slot layout; Colony/Starship (and everything else) are ordinary drawer tabs that can additionally be swapped INTO one of the three Storyboard slots — there is no separate "workspace mode" switch that replaces the whole primary view.**

- `src/ui/shell.js` lines 142–148: `EDGE_ORDER` (left icon rail) and `HEADER_ORDER` (`['party', 'colony', 'world-tracker', 'journal']`) are the full candidate nav lists — Colony ("Campaign" tab, containing the Colony/Starship two-tab panel) is just one of these, gated like any other module.
- Lines 170–189: `BUILTIN_POSITION_IDS = ['composer', 'navigator', 'advisor']` (the 3 fixed slots) and `BUILTIN_CONTENT_IDS = ['dashboard', 'narrative', 'copilot']` (the 3 built-in contents). `computeVisibleEdgeOrder`/`computeVisibleHeaderOrder` filter the candidate lists per-profile every render: a `GATEABLE_MODULES` id that's disabled drops out entirely; an id currently occupying a Storyboard position drops out of its normal nav slot (reachable via the position instead); a freed built-in (e.g. Composer, if 5PFH's profile put Colony there instead) surfaces in the header nav so it's still reachable.
- Lines 200–208: `renderPositionContent(contentId, doc, ui)` — the single dispatcher. `'dashboard'` → `composerBodyHtml` (workspace/index.js), ``'narrative'`` → `navigatorBodyHtml` (workspace/index.js), `'copilot'` → `renderCopilot` (copilotPanel.js), `'faction-events'` → its own renderer, anything else → `renderDrawer(contentId, ...)` (drawers/index.js) gated by `isModuleVisible`.
- `src/domain/rulesProfiles.js` `resolvePositionContentId(profile, slot)` (lines 62–65) resolves each of the 3 fixed slots to whatever content id a profile assigned there — content ids are a deliberately separate namespace from slot names (see the ADR's bug writeup, lines 57–85).
- `src/ui/drawerMeta.js` — `DRAWERS` (line 21) is the master id/glyph/label registry (guide, journal, oracle, party, cast, colony ["Campaign"], world-tracker, faction-events, trade, documents, gallery, battlemap, graph, settings). `POSITION_ASSIGNABLE_IDS` (line 88) = the 3 built-ins + every `DRAWERS` id except `entity-detail`/`settings` — i.e., **any module, including Colony, can be assigned into a Storyboard slot**, which is exactly what the 5PFH profile does (Composer→colony, Navigator→world-tracker, Advisor→party per the ADR).
- `isGameSystemActivated(doc, systemId)` — `src/data/rulesConstitution.js` line 53 — used inside `src/ui/drawers/index.js` (e.g. line 3503 `COLONY_PANEL_TABS.filter((t) =&gt; isGameSystemActivated(doc, t.system))`) to gate the **Colony/Starship sub-tabs inside the Campaign drawer** (`colonyPanelTab`, shell.js line 457) — this is a second, finer-grained gate nested inside the `colony` module, independent of `moduleEnabled.colony`.

So: Composer/Navigator/Advisor positions always exist and always render *something* (never blank unless a profile literally points a slot at a disabled/hidden module); what varies per-profile is WHICH content fills each of the 3 positions and which additional modules are reachable via nav at all.

## 4. Existing "New Campaign" flow

**`src/ui/drawers/index.js`**, `campaignsSection(doc, ui)` (lines 2007–2041), rendered under the Settings → **Campaigns** tab (tab registered at line 1837: `{ id: 'campaigns', label: 'Campaigns' }`, alongside `{ id: 'ruleset-profile-editor', label: 'Ruleset Profile Editor' }`, line 1838).

The form (lines 2029–2039) is exactly: a **title text input** (`data-new-campaign-title`) + a **Rules Profile `&lt;select&gt;`** (`data-new-campaign-profile`, listing `ui.profiles`) + a **"+ Create Campaign" button** (`data-campaign-create`). There is no separate genre-pack or stat-ruleset picker at campaign-creation time — those live entirely inside whichever Rules Profile is chosen (edited separately in the Ruleset Profile Editor tab, `rulesetProfileEditorSection`, lines 2071–2156).

Wiring in `src/ui/shell.js`: `newCampaignDraft` buffer (line 369) → `data-campaign-create` handler (line 3726) calls `store.newCampaign({ title, profileId })`. Each existing campaign row also has a live "Profile" `&lt;select&gt;` (`data-campaign-reassign-profile`) that calls `store.setCampaignProfile`.

**So today's "New Campaign" flow already IS "pick a genre pack / ruleset / template combination" — but collapsed into a single "pick a Rules Profile" dropdown**, since a profile already bundles ruleset+modules+Storyboard layout. A GM cannot independently mix-and-match genre pack + ruleset + module-set at creation time without first building/editing a profile that has that combination.

## 5. One full ruleset entry + one full genre pack entry (concrete examples)

**Ruleset** (`src/data/rulesets.js` lines 35–60, `5pfh`):
```js
{
  id: '5pfh',
  label: '5PFH',
  doc: 'assets/docs/5PFH-Five-Parsecs-From-Home-v3.pdf',
  characterTemplate: {
    attributeRollMethod: 'flat',       // d6 + stat vs target
    attributeTarget: 6,
    attributeFormat: 'sign',           // "+3"
    stats: [
      { key: 'Reaction', value: 1 },
      { key: 'Speed', value: 1, format: 'inches', rollMethod: 'none' },
      { key: 'Combat', value: 0, target: 4 },   // per-stat target override
      { key: 'Savvy', value: 1 },
      { key: 'Tough', value: 3 },
    ],
    tracks: [
      { key: 'Luck', value: 1, max: 3 },
      { key: 'XP', value: 0, max: 10 },
    ],
  },
}
```

**Genre pack** (`src/data/genrePacks.js` lines 15–19, `fantasy`):
```js
{ id: 'fantasy', label: 'Fantasy (D&amp;D-style)', tables: FANTASY_TABLES }
```
(`FANTASY_TABLES` is imported from `./tables-fantasy.js` and is SCENE_TABLES-shaped oracle content — genre packs are pure oracle-table-set selection, `domain/oracles.js`'s `tablesWithOverrides()` picks the active one then layers campaign `oracles.overrides` on top. `bestiaryTerm(genrePackId)` (line 35) also maps `fantasy` → the label "Bestiary" instead of "LifeForm".)

**Key distinction for your design:** `rulesets.js` = character stat mechanics (dice model, attributes, tracks); `genrePacks.js` = oracle table content flavor; **Rules Profile** (`schema.js`) = the bundle that ties one `statRuleset` + one `genrePack` + module visibility + Storyboard layout together per campaign. A "D&amp;D 5e" ruleset entry and a "Fantasy" genre pack (already exists) are two independent, already-separable pieces; the new "Storyboard-only campaign template" is a Rules Profile whose `moduleEnabled` disables all of `GATEABLE_MODULES` and whose `storyboardPositions` stays at the untouched default (`{ composer: 'dashboard', navigator: 'narrative', advisor: 'copilot' }`) — i.e., structurally identical to today's seeded "Default" profile, just paired with the new `statRuleset: 'dnd5e'`.</result>
<usage><subagent_tokens>66972</subagent_tokens><tool_uses>26</tool_uses><duration_ms>100378</duration_ms></usage>
</task-notification>

#### Response

First research agent is back — confirmed the "campaign template" concept maps directly onto the existing Rules Profile system (no new mechanism needed). Waiting on the other two (statblock templates, content packs/PDF import) before drafting the plan.

### 3. Prompt (17:12)

<task-notification>
<task-id>a754f2d1d08610129</task-id>
<tool-use-id>toolu_01QDTyqLQYvToezj4xYXU6M4</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a754f2d1d08610129.output</output-file>
<status>completed</status>
<summary>Agent "Research statblock template system" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I now have a complete picture. Here is the report.

## 1. Where templates are defined per-ruleset, and what a full template looks like

There are **two separate, non-unified template systems** — this is the single most important architectural fact for your D&amp;D 5e design:

**A. Bestiary/NPC templates** — `C:\Dev\GMAtlas\src\data\statblockTemplates.js` (full file read above, lines 43-148). Exports `DEFAULT_STATBLOCK_TEMPLATES`, a flat map `{ [systemId]: { label, fields: [...] } }`. Each field: `{ key, kind: 'text'|'attribute'|'track', rollMethod: 'none'|'action'|'flat'|'traveller', max, target, format, value }`, normalized by `withDefaults()` (line 34-41). These are the ones editable at runtime via Settings → "Statblock Templates" (the `statblockTemplateEditor`, see §3). **Flat field list only — no sections.**

**B. Character-sheet templates** — `C:\Dev\GMAtlas\src\data\rulesets.js` (full file read above). Exports `RULESETS`, a hardcoded array of `{ id, label, doc, characterTemplate: { attributeRollMethod, attributeFormat, attributeTarget?, stats: [...], tracks: [...] } }`. `stats` become `attribute`-kind fields (editable modifiers, e.g. Starforged's Edge/Heart/Iron/Shadow/Wits), `tracks` become `track`-kind fields (depleting meters, e.g. Health/Spirit/Supply/Momentum). **This is code, not data-authored via any UI** — there is no Settings editor for character-sheet templates at all (see §3). The only "section" concept is a hardcoded binary split baked into the renderer, not the template: `group: 'stat'` vs everything else (`group: 'resource'`), set in `domain/statblocks.js` lines 138 and 145.

Starforged's full character template (verbatim, `rulesets.js` lines 17-34):
```js
characterTemplate: {
  attributeRollMethod: 'action', attributeFormat: 'sign',
  stats: [
    { key: 'Edge', value: 1 }, { key: 'Heart', value: 1 }, { key: 'Iron', value: 1 },
    { key: 'Shadow', value: 1 }, { key: 'Wits', value: 1 },
  ],
  tracks: [
    { key: 'Health', value: 5, max: 5 }, { key: 'Spirit', value: 5, max: 5 },
    { key: 'Supply', value: 5, max: 5 }, { key: 'Momentum', value: 2, max: 10 },
  ],
},
```
5PFH additionally shows per-stat overrides of `rollMethod`/`format`/`target` (its `Speed` stat: `{ key: 'Speed', value: 1, format: 'inches', rollMethod: 'none' }`), and 5PFH is the **only** ruleset with anything beyond stats/tracks: `domain/statblocks.js` lines 148-157 special-cases `ruleset.id === '5pfh'` to also attach `group.weapons = []` (an array of `{name, range, shots, damage, traits}` rows) and `group.gear = ''` (one free-text string) — a hardcoded one-off extension, not a general "extra table" mechanism any ruleset can opt into via data.

## 2. `domain/statblocks.js` full public API

(File read in full above — `C:\Dev\GMAtlas\src\domain\statblocks.js`.) Exported functions:

- `hasVehicleTag(entity)`, `hasCharacterTag(entity)` — tag predicates (lines 50, 57)
- `getStatblockTemplates(settings)` / `listStatblockTemplateIds(settings)` — merge campaign overrides onto Bestiary defaults (lines 67, 75)
- `makeStatblock(kind, rulesetId, templateId, settings)` — builds ONE fresh group for `'npc'|'vehicle'|'character'|'gear'` (line 118). For `'character'`, pulls `findRuleset(rulesetId).characterTemplate` and maps `stats`→attribute fields (`group: 'stat'`), `tracks`→track fields (`group: 'resource'` implicitly, i.e. anything not `'stat'`).
- `ensureStatblocksArray(entity)` — migrates legacy singular `entity.statblock` into `entity.statblocks[]` (line 172)
- `ensureAutoStatblock(entity, settings)` — auto-attaches groups based on type/tags (line 196)
- **`addStatblockGroup(entity, kind, rulesetOrTemplateId, settings)`** — the group-adding mutator (line 221); wrapped by `entities.js`'s `addEntityStatblockGroup(campaign, id, kind, rulesetOrTemplateId)` (line 901) which additionally clones the campaign and dedups (won't add the same ruleset/template twice).
- `removeStatblockGroup(entity, groupIndex)` (line 230)
- `sortStatblockGroups(groups, settings)` — display order only, doesn't touch identity (line 241)
- `setStatblockField(entity, groupIndex, fieldIndex, patch)` (line 255)
- **`addStatblockField(entity, groupIndex, keyOrOpts, value)`** — dual call-shape as your CLAUDE.md note describes: `(entity, gi, key, value)` for text, or `(entity, gi, {key, value, track, max})` for a track field (line 270). **There is no `addStatblockTrackField` — it's the same function, second shape.** Note also: this function has no `attribute`/`rollMethod`/`format` option — ad-hoc "+Field"/"+Track" additions from the UI can only produce plain text or plain track fields, never an attribute-kind field or a custom rollMethod; those richer shapes only come from a *template*.
- `removeStatblockField(entity, groupIndex, fieldIndex)` (line 284)
- `addStatblockWeapon` / `updateStatblockWeapon` / `removeStatblockWeapon` / `setStatblockGear` — 5PFH-only weapon table + gear line, hardcoded (lines 304-329)
- `toggleStatblockFieldTrack`, `setStatblockTrackValue`, `setStatblockAttributeValue`, `toggleStatblockFieldAttribute` — value/shape editors (lines 338-393)
- `parseStatsString(str)` — legacy string parser (line 399)

**Templates support only a flat field list per group** — no `sections` concept exists anywhere in this file, in `data/statblockTemplates.js`, or in `data/rulesets.js`. `entities.js` (`C:\Dev\GMAtlas\src\domain\entities.js`) wraps nearly every one of these into an `EntityStatblock*`-prefixed campaign-level mutator (lines 901-1296), each taking `groupIndex` before any field index, confirming your CLAUDE.md note.

## 3. Settings → Bestiary template editor (`src/ui/drawers/index.js`)

`statblockTemplateEditor(doc)` (line 2647) + `templateFieldRow(systemId, f, i, count)` (line 2668), backed by `C:\Dev\GMAtlas\src\domain\statblockTemplates.js` (full file read above): `listTemplates`, `addTemplateSystem`, `renameTemplateSystem`, `addTemplateField`, `updateTemplateField`, `removeTemplateField`, `moveTemplateField`. These **do persist into campaign data** — `campaign.settings.statblockTemplates[systemId] = {label, fields}` — a genuine data-authoring-time editor, first-edit-copies-merged-defaults (`ensureOverride`, line 16) so edits are additive/non-lossy.

**Critical limitation for your plan: this editor only edits `kind: 'text'|'attribute'|'track'` fields for Bestiary/NPC/vehicle templates.** It has no UI to create a *new ruleset* (`RULESETS`/`characterTemplate` in `data/rulesets.js`) — that array is hardcoded and only ever read (`RULESETS.map`/`RULESETS.filter`, drawers/index.js lines 1407, 2138), never written. **Adding a "D&amp;D 5e" ruleset as a proper `kind: 'character'` group requires a code change to `src/data/rulesets.js`** (a new `RULESETS` entry with a `characterTemplate`), not something a GM can do from Settings today. (Alternative: model D&amp;D 5e as a Bestiary-style template instead of a `characterTemplate` — see §5 concern below — which *would* be editable via this UI, but loses the "Character Sheet" framing/label and the two-row stat/resource split.)

## 4. Does `statblockGroupBlock`/`characterSheetGroupBlock` support named sub-sections?

**No — confirmed by direct reading of both functions (`drawers/index.js` lines 1336-1450). There is no sub-heading/sub-section concept at all**, only a hardcoded two-bucket visual split with no visible label on either bucket:

- `characterSheetGroupBlock` (line 1432): splits fields into `stats` (`f.group === 'stat'`) rendered in a `&lt;div class="character-sheet-stats"&gt;` and `resources` (everything else) rendered in `&lt;div class="character-sheet-resources"&gt;`. Neither div has a header/title — just CSS-flex-wrapped pill rows. The `group` key (`'stat'`) is a special hardcoded value set only in `makeStatblock`'s character-kind branch; it is not a general "named section" tag — you cannot have a `group: 'saving-throws'` or `group: 'skills'` that renders as its own labeled subsection, because the renderer only ever tests `=== 'stat'` vs not.
- `statblockGroupBlock` (line 1336, used for Bestiary/vehicle/gear groups) does the analogous split on `f.attribute` (compact top row) vs track/text (a second row), **plus one more hardcoded special case**: `HALF_ROW_KEYS = ['Armor / Notes', 'Special']` (lines 1366-1368) render 50/50 side-by-side *only if both those exact field keys are present* — a literal string-matched one-off, not a reusable grouping mechanism.
- 5PFH's weapon table (`characterSheetWeaponsAndGearHtml`, line 1460) is the only thing that renders as a genuinely distinct labeled subsection (`&lt;h4&gt;Weapons&lt;/h4&gt;` + a real `&lt;table&gt;`), but it is gated by `group.ruleset === '5pfh'` literal string check (line 1448) — completely non-generic, not driven by any field/template data.

**Conclusion: every template, however many fields it has, renders as at most two unlabeled flex-wrapped buckets (stats/resources) plus, only for 5PFH by hardcoded ruleset check, one extra literal weapons-table block.** There is no existing way to render "Ability Scores" / "Saving Throws" / "Skills" / "Combat" / "Features &amp; Traits" / "Spellcasting" / "Equipment" as distinct labeled subsections within one card without new rendering code.

## 5. One complete existing template, verbatim (5PFH, as concrete pattern)

Ruleset entry, `src/data/rulesets.js` lines 36-60:
```js
{
  id: '5pfh',
  label: '5PFH',
  doc: 'assets/docs/5PFH-Five-Parsecs-From-Home-v3.pdf',
  characterTemplate: {
    attributeRollMethod: 'flat', attributeTarget: 6, attributeFormat: 'sign',
    stats: [
      { key: 'Reaction', value: 1 },
      { key: 'Speed', value: 1, format: 'inches', rollMethod: 'none' },
      { key: 'Combat', value: 0, target: 4 },
      { key: 'Savvy', value: 1 },
      { key: 'Tough', value: 3 },
    ],
    tracks: [
      { key: 'Luck', value: 1, max: 3 },
      { key: 'XP', value: 0, max: 10 },
    ],
  },
},
```
Plus, only for this ruleset, `makeStatblock` (`domain/statblocks.js` line 157) attaches `group.weapons = []` and `group.gear = ''`, rendered by the hardcoded `characterSheetWeaponsAndGearHtml`.

## Direct answer to your key question

**No — the existing mechanism as-is cannot express a genuinely many-sectioned D&amp;D 5e sheet with visually distinct, labeled subsections (Ability Scores / Saving Throws / Skills / AC-HP-Initiative-Speed / Attacks / Features &amp; Traits / Spellcasting / Equipment).** The *data* model (a flat array of `{key, kind, rollMethod, format, ...}` fields per group) is expressive enough to hold all the raw values — every scalar D&amp;D field (ability scores, saves, skills, AC, HP, initiative, speed, proficiency bonus) fits the existing `attribute`/`track`/`text` field kinds fine, and you could add a fourth `rollMethod` (e.g. `'d20'`, 1d20+value vs DC/AC) in `domain/dice.js` + `ROLL_METHODS` the same way `'traveller'` was added. But the **rendering** only ever buckets a character group's fields into two unlabeled rows (`stat`/`resource`) via a hardcoded string check in `characterSheetGroupBlock`, with one further hardcoded ruleset-specific table (5PFH's weapons) — there is no template-declared "section name" field and no loop over sections in the renderer at all.

To get real visual sub-sectioning (Ability Scores/Saves/Skills/Combat/Attacks/Features/Spells/Equipment as separate labeled blocks in one Character Sheet group) you would need new work in exactly the two places identified above:
1. Extend the `characterTemplate` data shape (`data/rulesets.js`) to carry a `sections` concept (e.g. group fields by an arbitrary `section` string instead of the current binary `group: 'stat'`), and thread that through `makeStatblock`'s character branch (`domain/statblocks.js` lines 124-159).
2. Rewrite `characterSheetGroupBlock` (`ui/drawers/index.js` lines 1432-1450) to loop over those sections and render a labeled `&lt;h4&gt;`/subheader block per section, instead of its current fixed `stats`/`resources` two-bucket split — generalizing the same pattern the 5PFH weapons table already demonstrates ad hoc (a named `&lt;h4&gt;` block), but as data-driven, not ruleset-string-gated.

Additionally, since D&amp;D 5e would need its own `RULESETS` entry with a `characterTemplate`, and that array is hardcoded in `src/data/rulesets.js` with **no Settings-UI equivalent of the Bestiary template editor** for character sheets, defining the new template is itself a code change, not something layered on purely through existing data-authoring UI.</result>
<usage><subagent_tokens>60979</subagent_tokens><tool_uses>16</tool_uses><duration_ms>88824</duration_ms></usage>
</task-notification>

#### Response

Second agent confirmed a key architectural gap: the existing character-sheet renderer only supports two unlabeled buckets (stats/resources), not real named sections — building a proper D&D sheet (Ability Scores, Saves, Skills, Spells, Equipment, etc.) needs new rendering work. Still waiting on the content-packs/PDF-import research before drafting the plan.

### 4. Prompt (17:14)

<task-notification>
<task-id>afb97603f4adf11f8</task-id>
<tool-use-id>toolu_01EYBXLuPHZW6xUfyvks17h8</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\afb97603f4adf11f8.output</output-file>
<status>completed</status>
<summary>Agent "Research content packs and PDF import architecture" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result># Research Report: Content Packs &amp; PDF.js Text Extraction

## Part A — Content Packs

### 1. `domain/contentPack.js` public API

File: `C:\Dev\GMAtlas\src\domain\contentPack.js` (114 lines total, two exports).

**`exportContentPack(campaign, { entities, guide, journal } = {})`** (lines 26-38) — serializes selected sections of a campaign into `{ app: 'GMAtlas', kind: 'content-pack', schemaVersion, entities?, guide?, journal? }`. A section key is entirely absent from the object if its flag is `false` (not an empty array). Entities have `thumbnailId` stripped (Gallery images don't travel).

**`importContentPack(campaign, pack)`** (lines 64-113) — the only import path; takes plain pack data and returns a new campaign document (does not mutate). Key facts:
- A pack is **not** NPC-only — it can carry three independent, orthogonal sections: `entities` (any of the 8 real entity types — see below), `guide` docs, and `journal` entries. Nothing requires all three; the manifest-shipped packs you'll be modeling your work on use `entities` only.
- **Dedup**: entities dedupe by **exact name match, case-insensitive/trimmed** (lines 71-77, same convention as `hostileLocations.js`). A second import of the same pack, or two packs sharing a named entity, is safe — matched entities are skipped (resolved to the *existing* entity's real id via an old→new id map), not duplicated. Guide docs and Journal entries have **no dedup** — always fresh id, always appended (lines 91-110), by explicit design choice ("GM knows what they're doing").
- **Versioning**: none beyond `schemaVersion` being carried along for informational purposes; there's no version-gate/migration logic in the importer itself.
- IDs are always regenerated on import (`freshId('ent_'|'gd_'|'j')`) except for a deduped entity, which resolves to its match's real existing id instead.
- Relationships/parent pointers are remapped through the id map; a relationship target not itself in the pack (and not a dedup match) is dropped; a guide doc whose parent isn't in the pack becomes a root doc instead of dangling.
- Defensive/non-throwing: a null/malformed pack, or a section with the wrong shape, silently no-ops for that section (comment: "a bad file picked at the file-input level is the UI's job to reject... before this ever runs").

Entity types available (from `src/domain/entities.js:42`): `ENTITY_TYPES = ['npc', 'location', 'faction', 'asset', 'lore', 'item', 'conflict', 'lifeform']`. **Important for your plan**: existing content packs set the entity's own `type` field to `'lifeform'` directly (not `type: 'npc'` + a `#lifeform` tag) — see the data example below, where `tags: []` is empty and `"type": "lifeform"` carries the categorization. If your new pack is meant to use the `tags`-based convention you described, that would be a deliberate departure from how every existing pack does it.

### 2. Real content pack data example

Manifest at `C:\Dev\GMAtlas\src\data\contentPacksManifest.js` lists 3 real `kind: 'content-pack'` entries (plus 2 `kind: 'data-pack'` HOSTILE location files, imported through a separate bespoke flow). The largest is `assets/content-packs/5pfh_cbh-lifeforms-content-pack.json` (839 lines, 16 entities). Exact shape (`C:\Dev\GMAtlas\assets\content-packs\5pfh_cbh-lifeforms-content-pack.json:1-57`):

```json
{
  "app": "GMAtlas",
  "kind": "content-pack",
  "schemaVersion": 1,
  "entities": [
    {
      "id": "ent_mtqp2ta20adv",
      "type": "lifeform",
      "name": "Vent-crawlers",
      "tags": [],
      "overview": "",
      "revealed": "",
      "relationships": [],
      "createdAt": "2026-09-07T03:42:20.090Z",
      "statblocks": [
        {
          "kind": "npc",
          "templateId": "5pfh-lifeform",
          "fields": [
            { "key": "Speed", "value": 6, "attribute": true, "rollMethod": "none", "format": "inches" },
            { "key": "Combat", "value": 1, "attribute": true, "rollMethod": "flat", "format": "sign", "target": 6 },
            { "key": "Toughness", "value": 4, "max": 5, "track": true, "rollMethod": "none" },
            { "key": "AI", "value": "" },
            { "key": "Weapon", "value": "Damage +2" },
            { "key": "Special", "value": "Numbers 1D3+2. When firing at Vent-crawlers within or directly behind cover, do not add Combat Skill." }
          ]
        }
      ]
    }
    /* ...15 more entities, same shape... */
  ]
}
```
Each entity's `statblocks[]` entry is `{ kind: 'npc', templateId: '&lt;ruleset-specific-template-id&gt;', fields: [...] }` — `templateId` (e.g. `'5pfh-lifeform'`) is what a ruleset-specific stat template renderer keys off of. For a brand-new ruleset (D&amp;D 5e SRD), you'd need a new `templateId` your statblock-template system recognizes — that's the one piece not "free" from just following this shape (out of scope for this research, just flagging it).

### 3. UI trigger path — Settings, not ruleset-gated

`contentPackSection(ui)` in `C:\Dev\GMAtlas\src\ui\drawers\index.js:2432-2469` renders under Settings → General's "Data" area:
- Manual export/import (any GM-authored file): "Export Content Pack" button + a hidden `&lt;input type="file" accept=".json,application/json" data-import-content-pack&gt;` behind an "Import Content Pack" label button (line 2464).
- "Available Packs" list (line 2441, 2446-2452): every `CONTENT_PACKS_MANIFEST` entry with `kind: 'content-pack'`, each with its own live "Import" button (`data-content-pack-import="&lt;id&gt;"`).

Click-handler wiring in `C:\Dev\GMAtlas\src\ui\shell.js`:
- Manifest-pack import button → lines 3111-3136: looks up the manifest entry, guards against a re-click while in flight (`contentPackImporting` Set), calls `fetchJsonPack(entry.file)` then `store.update((d) =&gt; importContentPack(d, pack))`.
- Manual file-input import → lines 5023-5035: `FileReader.readAsText(file)`, `JSON.parse`, validates `pack.app === 'GMAtlas' &amp;&amp; pack.kind === 'content-pack'`, then `store.update((d) =&gt; importContentPack(d, pack))`.

**Ruleset gating**: import is **globally available regardless of active ruleset** — there is no check against `settings.statRuleset`/Game System Activation anywhere in `contentPackSection`, `importContentPack`, or the click handlers. The manifest's `ruleset` field (e.g. `'planetfall'`, `'fivepfh'`) is purely descriptive metadata used elsewhere for the read-only Licenses tab grouping (`licensesSection`, `drawers/index.js:2504-2526`) — it is never read as a gate before allowing an import. A GM can import a Planetfall pack while running a HOSTILE campaign with no warning. Fetching manifest packs (not the manual file picker) requires `npm run serve` (http(s)) — `contentPacksFetch.js:11-21` throws if `location.protocol === 'file:'`.

### 4. Size/performance concerns documented

No ADR or comment specifically caps "how many entities in one content pack." What exists:
- **`ADR 0015` (`requirements/previous-design-principles/adr/0015-indexeddb-persistence.md`)**: the whole campaign is one IndexedDB document (`gmatlas` DB, `kv` store, key `campaign`), fully synchronous in-memory (`store.get()` always reads an in-memory `doc`), no pagination/lazy load. IndexedDB quota was verified at ~3.2GB in-browser (vs. the old 5-10MB `localStorage` ceiling) — headroom is not a near-term concern for ~330 entities' worth of JSON, but the architecture itself has no lazy-loading: every `store.update()` clones/rewrites the *entire* document (`function clone(c)` in `contentPack.js:12` uses `structuredClone`/JSON round-trip on the whole campaign for every import too).
- **`design-principles-pack-68.md`** (`requirements/previous-design-principles/design-principles-pack-68.md:18-38`) is an aspirational/superseded design doc (lives under `previous-design-principles/`, not current implementation) stating scalability *goals* of "thousands of entities," "virtualize long lists," "lazy-load large datasets" — but I found **no actual virtualization or lazy-loading implemented** anywhere in `src/ui` (grepped for `virtualiz`/`requestIdleCallback` — no hits in list-rendering code). Every entity-list render (e.g. `workspace/index.js`) is a plain full re-render. So importing ~330 entities at once is not blocked by any code-level guard, but there's no evidence it's been performance-tested at that scale either — this is a real, currently-undocumented open question for your feature, not a solved one.

## Part B — Existing PDF.js Handling

### 5. Which file drives PDF.js, and the exact text-extraction call pattern

Of the three module-map files, **`src/ui/mechanicsScan.js`** does real **text** extraction (`getTextContent`); `src/ui/tocScan.js` extracts the **bookmark/outline** tree (`getOutline`), not text; `src/ui/hostileLocationsFetch.js` has **no PDF.js at all** — it's a plain JSON `fetch()` for HOSTILE location data packs (confirmed by reading it in full — it only ever calls `fetch(url)`/`res.json()`).

Exact text-extraction call sequence, `C:\Dev\GMAtlas\src\ui\mechanicsScan.js:65-98`:
```js
export async function scanMechanicsIndex(store) {
  const pdfjsLib = typeof window !== 'undefined' &amp;&amp; window.pdfjsLib;
  if (!pdfjsLib) throw new Error('PDF.js did not load — check assets/vendor/pdfjs/pdf.min.js');
  if (typeof location !== 'undefined' &amp;&amp; location.protocol === 'file:') {
    throw new Error('PDF scanning needs the app served over http(s) — run `npm run serve` and try again ...');
  }
  configureWorker(pdfjsLib);          // one-time: pdfjsLib.GlobalWorkerOptions.workerSrc = './assets/vendor/pdfjs/pdf.worker.min.js'

  const docs = relevantDocs(store.get().settings);
  for (const doc of docs) {
    let pdf;
    try {
      pdf = await pdfjsLib.getDocument(doc.src || doc.file).promise;   // &lt;- getDocument(source).promise
    } catch { continue; }
    for (let pageNum = 1; pageNum &lt;= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);                        // &lt;- getPage(n)
      const content = await page.getTextContent();                    // &lt;- getTextContent()
      const text = content.items.map((it) =&gt; it.str).join(' ');       // &lt;- flat concatenation of text items
      // ...regex search against `text`...
    }
  }
}
```
`configureWorker` (lines 32-36) is shared with `tocScan.js` (imported at `tocScan.js:14`) so the worker is only pointed at `./assets/vendor/pdfjs/pdf.worker.min.js` once, app-wide.

### 6. Does existing code already handle a GM-uploaded local File?

**Yes — the exact local-upload pattern already exists**, just not in `mechanicsScan.js`/`tocScan.js`'s primary path (those default to scanning Reference-Library PDFs by path/URL). The real local-`File`-to-PDF.js pattern is in `C:\Dev\GMAtlas\src\ui\shell.js:5087-5153`, the "Import File(s)" handler:
- Files come from a real `&lt;input type="file"&gt;` (`t.files`), read as an actual `Blob`/`File` — **no `FileReader`/base64 round-trip** for the primary storage path (comment at 5075-5077: "a File IS a Blob, no FileReader/base64 round trip needed"). The file is persisted via `store.putDocBlob(id, file)`.
- Then, for a `.pdf` file specifically, per-upload PDF.js consumption at **line 5127**:
  ```js
  scanAndGenerateToc(store, { onlyDoc: { title, source: URL.createObjectURL(file) } })
  ```
  i.e., `URL.createObjectURL(file)` turns the uploaded `File` into a blob: URL, which is handed straight to `pdfjsLib.getDocument(source)` inside `tocScan.js`'s `scanOutline()` (`tocScan.js:66-68`: `pdf = await pdfjsLib.getDocument(source).promise`).
- Separately, `contentPacksManifest`/`documents.js`'s *legacy* path used `FileReader.readAsDataURL` → base64 `dataUrl` stored inline in the campaign doc (still supported for backward compat — see `documents.js:54-58` and `tocScan.js`'s `combinedScannableDocs()` at lines 81-87, which accepts either a Reference-Library path or an uploaded doc's `dataUrl`) — but that's explicitly called out as the old, no-longer-preferred approach (`shell.js:826` comment: "blob.arrayBuffer() + manual base64 (not FileReader.readAsDataURL)").

So: **`getDocument()` already accepts either a path/URL string, a `data:` URL, or a `blob:` object URL from `URL.createObjectURL(uploadedFile)` interchangeably** — for a brand-new upload-a-PDF-and-extract-text feature, the `URL.createObjectURL(file)` pattern at `shell.js:5127` is the one to mirror, feeding that same `source` value into `mechanicsScan.js`-style `getDocument(source).promise` → `getPage()` → `getTextContent()` calls instead of (or alongside) `tocScan.js`'s `getOutline()` call.

### 7. Documented gotchas/failure modes

From `ADR 0014` (`requirements/previous-design-principles/adr/0014-mechanics-index-pdfjs.md`) and `ADR 0020` (`requirements/previous-design-principles/adr/0020-reference-toc-generation.md`), plus inline comments:
- **file:// is a hard blocker, not just a Worker-construction issue.** The team initially assumed only "Chromium refuses to construct a `Worker` from `file://`" (worked around by leaving `workerSrc` unset so PDF.js falls back to an in-thread "fake worker" — confirmed working). But a **second, more fundamental** restriction was found under real testing: Chromium treats a `file://` page's XHR/fetch to another `file://` resource as cross-origin from a "null" origin and blocks it outright — this blocks reading the PDF's bytes at all, before the Worker question is even reached. Both `scanMechanicsIndex()` and `tocScan.js`'s `assertScannable()` check `location.protocol === 'file:'` up front and throw a clear error rather than failing per-PDF with console CORS noise. **This whole app is `file://`-first by architecture** — this is called out as "a real, narrow gap," the only feature(s) requiring `npm run serve`.
- **Worker path is a fixed vendored asset** (`./assets/vendor/pdfjs/pdf.worker.min.js`), configured exactly once via a shared `configureWorker()` — a new feature reusing PDF.js should call `configureWorker(pdfjsLib)` too rather than re-setting `GlobalWorkerOptions.workerSrc`.
- **A missing/corrupt PDF is swallowed silently per-document**, not surfaced: `mechanicsScan.js:76-81` and `tocScan.js:67-68` both wrap `getDocument(...).promise` in a bare `try { } catch { continue/return empty }` — "an unreadable/missing PDF shouldn't abort the whole scan." Design your new feature's error handling explicitly; there's no existing precedent for surfacing a per-file parse failure to the GM, only for silently skipping it.
- **No garbled-text / multi-column-layout handling exists or is documented.** `mechanicsScan.js`'s only text use is `content.items.map(it =&gt; it.str).join(' ')` — a flat, unordered concatenation used purely for substring/regex term search, which tolerates column-order scrambling because it never depends on positional/reading order. **This is a real gap for your planned feature**: extracting *structured* fields (ability scores, HP, spell lists) from a D&amp;D Beyond PDF export will need to reason about each text item's `x`/`y`/`transform` position (which `getTextContent()`'s `items[]` does provide, just unused today) to reconstruct column/row layout — nothing in this codebase already solves that, so budget for it as new work, not reuse.
- **No dependency on `Worker` construction from `file://` was needed** since the fake-worker fallback handled it — but this was tested and confirmed only under `http://localhost:8080`/proper serving; PDF.js's real worker thread (vs. fake worker) behavior when actually served over http(s) is what's exercised in production, and that's the only path verified.
- One incidental bundler gotcha: `scripts/build.js`'s export-rewriting regex didn't originally recognize `export async function` (only `export function`/`export const`) — fixed, but worth knowing if you add a new async named export in a new module following this same pattern.</result>
<usage><subagent_tokens>69505</subagent_tokens><tool_uses>38</tool_uses><duration_ms>156773</duration_ms></usage>
</task-notification>

#### Response

Good — no code changes made yet, just the new PDF assets. Here's the plan (also saved to the plan file):

## Summary

**Research confirmed** this maps onto existing architecture more than expected, but two pieces are genuinely new engineering, not just data:
- "Campaign template" = a new **Rules Profile** (existing mechanism, no new code needed there).
- The character-sheet renderer currently only supports two unlabeled buckets (stat/resource) — real labeled sections (Ability Scores, Saves, Skills, Combat, Attacks, Features, Spells, Equipment) need new data shape + new rendering.
- Content packs already support bulk NPC import with dedup — the 332-creature pack fits cleanly.
- PDF.js is vendored and already has a proven "upload → extract text" pattern, but nothing today reads text-item *positions*, which the D&D Beyond form layout needs.

**Confirmed with you**: all ~332 SRD creatures, delivered one phase at a time:

1. **D&D 5e ruleset + sectioned character sheet** — new `characterTemplate.sections` schema (backward-compatible, every existing ruleset untouched), two new roll methods (`d20`, `d20-score`), and a rewritten `characterSheetGroupBlock` that renders labeled, collapsible sections. Spells/equipment are free-text fields (not full structured tables) — called out as a deliberate scope trim; Attacks gets a small table mirroring 5PFH's existing pattern.
2. **"D&D 5e (Storyboard)" campaign template** — a seeded Rules Profile with Colony/Trade/World Tracker/etc. all off, Composer/Navigator/Advisor untouched.
3. **SRD lifeform content pack** — `type:'npc', tags:['lifeform']` per your wording (a deliberate departure from how existing packs tag creatures), extracted from the SRD text I already pulled and validated (CC-BY-4.0, attribution included), opt-in via the existing Content Packs UI.
4. **PDF character-sheet importer** — tuned specifically to the D&D Beyond export format (not arbitrary PDFs), with a review/confirm step before anything gets written, since PDF extraction is inherently fuzzy.

I'll build Phase 1 first and check in with you before moving to Phase 2. Starting now unless you want to adjust anything first.

### 5. Prompt (20:06)

start

#### Response

**Phase 1 complete.** Summary:

- **New `dnd5e` ruleset** (`src/data/rulesets.js`) with a real 8-section character sheet: Ability Scores, Saving Throws, Skills, Combat, Spellcasting, Features & Traits, Equipment, Character Info (~40 fields total).
- **Two new roll methods** (`domain/dice.js`): `d20` (plain d20 + stored bonus) and `d20-score` (derives the modifier from a raw 1-30 ability score), both wired into the roll button, dice-roll-card, and journal/copy text.
- **New `characterTemplate.sections` schema** — backward-compatible; Starforged/5PFH/Traveller are provably untouched (test asserts their fields still use the old shape with no `section` key).
- **Rewrote `characterSheetGroupBlock`** to render real, independently-collapsible labeled sections (reusing this session's established `partySectionHeaderHtml` pattern) when a ruleset declares `sections`, falling back to the old two-bucket layout otherwise.
- **Attacks table** for D&D 5e, mirroring 5PFH's existing weapons-table mechanism.
- Spells and Equipment are free-text fields, not full structured tables — a deliberate scope trim called out in the code and changelog.

Verified: 600 tests (8 new), clean build, and a real-bundle headless run confirming all 8 sections render/collapse/roll correctly and the Attacks table works.

Ready to move to **Phase 2** (the "D&D 5e (Storyboard)" campaign template) — let me know if you want to review anything from Phase 1 first, or I'll continue.
