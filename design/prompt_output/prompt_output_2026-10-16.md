# Prompts and responses, 2026-10-16

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (13:20)

Create a guide ToC for each ruleset against the sourcebooks associated to that ruleset as grouped in folders under assets\docs. Then store that guide as a default for the ruleset and add it automatically if the ruleset is enabled. The document PDF does not get pulled from the website to the local browser unless clicking the load button on the Ruleset tab. Add a Load button before the "Reference: [name of ruleset]" located under the Ruleset for Profile dropdown. When clicked, make sure it is stored in the Docs library and properly linked to the Guide ToC for it. If the Guide entry was removed or missing, prompt the user to create one.

The Load button will only be available to the Admin or those given permission when access controls are implemented. So create any hooks needed in preparation for that future architecture.

#### Response

Both research agents are running in the background — mapping the real `assets/docs/` folder structure against rulesets, and the Guide ToC / Document Library storage mechanics. I'll continue once they report back.

### 2. Prompt (13:23)

<task-notification>
<task-id>a49db41d7bdbfaa4e</task-id>
<tool-use-id>toolu_01NgWN67yqeFREe6nfs6rDGN</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a49db41d7bdbfaa4e.output</output-file>
<status>completed</status>
<summary>Agent "Map assets/docs folders to rulesets" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I've completed the read-only research. Here is the full factual map.

## 1. Real folder/file layout under `assets/docs/`

```
assets/docs/
├── 5LFB/
│   ├── 5LDB Warband Sheet US.pdf
│   ├── Five Leagues - Compendium_Final_Digital.pdf
│   └── five-leagues-from-the-borderlands-3e.pdf
├── 5PFH/
│   ├── 5PFH Planetfall 1.2.pdf
│   ├── 5PFH-3e-Compendium-Includes-Bug-Hunt.pdf
│   └── 5PFH-Five-Parsecs-From-Home-v3.pdf
├── Hostile/
│   ├── HOSTILE-TECH2.pdf
│   ├── HOSTILE_SHORTS-001GhostShip.pdf
│   ├── HOSTILE_SHORTS-002Snakehead.pdf
│   ├── HOSTILE_SHORTS-003Repellant.pdf
│   ├── HOSTILE_SHORTS-005OneOfUs.pdf
│   ├── Hostile setting.pdf
│   ├── Hostile_Alien-Breeds3.pdf
│   ├── Hostile_Crew_Expendable3.pdf
│   ├── Hostile_EXPLORERS-2.pdf
│   ├── Hostile_Introduction_to_HOSTILE3.pdf
│   ├── Hostile_colony-builder4.pdf
│   ├── Hostile_marine-sheet.pdf
│   ├── Hostile_marinecorps8.pdf
│   ├── Hostile_tool-kit9.pdf
│   └── Monster Manual.pdf
├── Starforged/
│   ├── Ironsworn-Starforged-rulebook.pdf
│   ├── Starforged-reference-guide.pdf
│   ├── Starsmith-Assets-Mar-5-23.pdf
│   └── Starsmith-Expanded-Oracles-May-15-23.pdf
├── Traveller/
│   ├── Traveller-2e-Core-Rulebook.pdf
│   ├── Traveller-2e-high-guard-2022-update.pdf
│   └── Traveller-2e-the-great-rift-book-4-deep-space-exploration-handbook.pdf
├── WithoutNumber/
│   ├── CitiesWithoutNumber_Deluxe.pdf
│   └── Stars Without Number Revised - Deluxe Edition.pdf
├── dnd5e/
│   └── SRD_CC_v5.2.1.pdf
├── ironsworn/
│   ├── Ironsworn-Assets-Master-Set.pdf
│   ├── Ironsworn-Rulebook.pdf
│   └── ironsworn-delve-rulebook-spreads.pdf
├── Intergalactic Space Trader (IST) 01_PlanetEconomy.pdf   ← loose, directly in assets/docs/
├── Intergalactic Space Trader (IST) 02 Travel.pdf          ← loose, directly in assets/docs/
└── Intergalactic Space Trader (IST) 03_Trade.pdf           ← loose, directly in assets/docs/
```

37 files total, 8 subfolders + 3 files directly in `assets/docs/` root. Your three known groups are confirmed exactly as described (ironsworn/ = 3 PDFs, 5LFB/ = includes `five-leagues-from-the-borderlands-3e.pdf` plus two more you didn't list, Starforged/ = includes `Ironsworn-Starforged-rulebook.pdf` plus three more). New/previously-unlisted groups found: `5PFH/` (3 PDFs), `Hostile/` (15 PDFs), `Traveller/` (3 PDFs), `WithoutNumber/` (SWN + CWN deluxe PDFs, 2 files), `dnd5e/` (SRD 5.2.1), and 3 loose "Intergalactic Space Trader" PDFs with no subfolder. There is no "GMAtlas Core" or "Saga Atlas" PDF anywhere under `assets/docs/` — those two are pure in-app original-content providers, not sourcebook-backed (confirmed in part 3 below).

## 2. `src/data/rulesets.js` — `RULESETS` array

| id | label | `doc` value | file:line |
|---|---|---|---|
| `starforged` | Starforged | `'assets/docs/Starforged-reference-guide.pdf'` | rulesets.js:14-16 |
| `ironsworn` | Ironsworn | `'assets/docs/ironsworn/Ironsworn-Rulebook.pdf'` | rulesets.js:68-70 |
| `5pfh` | Five Parsecs from Home | `'assets/docs/5PFH-Five-Parsecs-From-Home-v3.pdf'` | rulesets.js:100-102 |
| `traveller` | Traveller | `null` (comment: "No sourcebook exists in this repo's assets/docs/...confirmed by the 2026-07-03 ruleset library review") | rulesets.js:126-144 |
| `dnd5e` | D&amp;D 5e | `null` (comment explains SRD 5.2.1 is CC-BY, referenced via its own attribution note instead) | rulesets.js:166-192 |
| `fiveleagues` | Five Leagues from Borderlands | `'assets/docs/5LFB/five-leagues-from-the-borderlands-3e.pdf'` | rulesets.js:308-310 |

**Path-accuracy note (significant for your TOC feature):** Only `ironsworn`'s and `fiveleagues`'s `doc` paths actually match the real on-disk subfolder location found in part 1. `starforged`'s and `5pfh`'s `doc` values are stale flat paths (`assets/docs/Starforged-reference-guide.pdf`, `assets/docs/5PFH-Five-Parsecs-From-Home-v3.pdf`) that no longer exist — the real files now live at `assets/docs/Starforged/Starforged-reference-guide.pdf` and `assets/docs/5PFH/5PFH-Five-Parsecs-From-Home-v3.pdf` respectively. `traveller`'s "no sourcebook exists" comment is also now stale: `assets/docs/Traveller/` holds 3 real Traveller 2e PDFs (presumably added after that 2026-07-03 review, before the subfolder reorg, or without updating this comment).

## 3. `src/data/rulesConstitution.js` — `RULES_PROVIDERS` / `GAME_SYSTEMS`

All 10 entries (object starts rulesConstitution.js:45, closes :116). `GAME_SYSTEMS` is a straight alias, not a copy (`export const GAME_SYSTEMS = RULES_PROVIDERS;`, line 123).

| key | label | genrePackId | rulesetId / dedicatedRulesetId | requiresActivation | own doc/pdf field? | file:line |
|---|---|---|---|---|---|---|
| `starforged` | Starforged | `sci-fi-generic` | `rulesetId: 'starforged'` (dedicatedRulesetId is a getter aliasing it) | — | No — relies entirely on rulesets.js via `rulesetId` | :46 |
| `fivepfh` | Five Parsecs From Home | `sci-fi-generic` | `rulesetId: '5pfh'` (getter alias) | `true` | No | :48-51 |
| `traveller` | Traveller | `sci-fi-generic` | `rulesetId: 'traveller'` (getter alias) | — | No (its `note` just states "No sourcebook exists in assets/docs" as prose, not a code field) | :52 |
| `hostile` | Hostile | `sci-fi-generic` | `dedicatedRulesetId: null` (no `rulesetId` at all — no RULESETS entry) | — | No — `note` only mentions `data/tables.js` oracle content, no PDF path field | :59 |
| `swn` | Stars Without Number | `sci-fi-generic` | `dedicatedRulesetId: null` | `true` | No — `note` prose mentions the SWN PDF "now lives in assets/docs" but there's no structured path field | :60-65 |
| `gmatlascore` | GMAtlas Core | `sci-fi-generic` | `dedicatedRulesetId: null` | — | No — explicitly original content, no sourcebook at all | :66-69 |
| `planetfall` | Planetfall (Five Parsecs from Home) | `sci-fi-generic` | `dedicatedRulesetId: null` | `true` | No | :70-75 |
| `sagaatlas` | GMAtlas Core | `sci-fi-generic` | `dedicatedRulesetId: null` | — | No — platform-level provider, no sourcebook | :89-92 |
| `dnd5e` | D&amp;D 5e (SRD 5.2.1) | `dnd5e` | `rulesetId: 'dnd5e'` (getter alias) | — | No — `note` prose points to "that pack's own listing under Settings → Content Packs/Licenses," no path field here | :100-104 |
| `fiveleagues` | Five Leagues from the Borderlands | `fantasy` | `rulesetId: 'fiveleagues'` (getter alias) | `true` | No | :109-115 |

**Answer to the "own doc/pdf field" question:** None of the 10 `RULES_PROVIDERS` entries carry a structured `doc`/`pdf`/`file` field of their own. Every entry's connection to a real sourcebook is either (a) indirect, through `rulesetId`/`dedicatedRulesetId` joining to `rulesets.js`'s own `doc` field (only `starforged`, `fivepfh`, `traveller`, `dnd5e`, `fiveleagues` have a `rulesetId` at all), or (b) purely prose inside the free-text `note` field (`hostile`, `swn`, `planetfall`'s notes reference real PDFs/books by name only, with zero machine-readable path). `gmatlascore` and `sagaatlas` reference no sourcebook whatsoever by design (confirmed original-content/platform providers — no PDF exists for either, consistent with part 1's findings).

## 4. `sourcebookInventory.js` and `referenceLibraryManifest.js`

**`src/data/sourcebookInventory.js`** — `SOURCEBOOK_INVENTORY` array, sourcebookInventory.js:11-41, **29 entries**. Each entry has `file` (always) and `status` (always); `note` is present on most entries but absent on several (e.g. lines 27-30, 32-34 — `Hostile_Crew_Expendable3.pdf`, `Hostile_EXPLORERS-2.pdf`, `Hostile_Introduction_to_HOSTILE3.pdf`, `Hostile_marine-sheet.pdf`, `Traveller-2e-high-guard-2022-update.pdf`, `Traveller-2e-the-great-rift-book-4-deep-space-exploration-handbook.pdf`). No `title`/`releaseAsset`/`sizeBytes` fields anywhere in this file. Per its own header comment (lines 1-10), it's the "curated status blurb per real PDF," hand-maintained, keyed by file path.

**`src/data/referenceLibraryManifest.js`** — `REFERENCE_LIBRARY_MANIFEST` array, referenceLibraryManifest.js:30-60, **29 entries**. Each entry has `file`, `title`, `ext`, `sizeBytes`, `releaseAsset` (all five fields present on every entry). No `status`/`note` fields in this file — per its header comment (lines 1-29), it's the committed, build-time-independent catalog used so `docsManifest.js` can be described even without the real PDF bytes on disk (CI/fresh clone), and it explicitly documents that 5 of its 29 `releaseAsset` values deliberately don't match the `file` basename due to GitHub's asset-name sanitization.

**Relationship between the two:** both are hand-maintained, both list the same underlying 29 PDFs, cross-referenced to each other 1:1 by `file`/`file` — `sourcebookInventory.js` layers curatorial status/notes on top of the same path identities `referenceLibraryManifest.js` tracks for build/release purposes. Neither file is auto-generated.

**Critical path-staleness finding (same files as in part 1, same 29):** Both files' `file` paths assume the OLD flat `assets/docs/&lt;name&gt;.pdf` layout. After the repo was reorganized into per-game subfolders (part 1), only the 3 loose "Intergalactic Space Trader" PDFs still match their real on-disk location. Every other entry's path is now wrong relative to disk — e.g. `sourcebookInventory.js:12`'s `'assets/docs/Ironsworn-Starforged-rulebook.pdf'` and `referenceLibraryManifest.js:52`'s identical path actually live at `assets/docs/Starforged/Ironsworn-Starforged-rulebook.pdf`; same mismatch pattern applies to all `5PFH-*`/`5PFH Planetfall*` entries (now under `5PFH/`), all `Hostile*`/`HOSTILE*` entries (now under `Hostile/`), all `Starsmith-*`/`Starforged-reference-guide.pdf` entries (now under `Starforged/`), all `Traveller-2e-*` entries (now under `Traveller/`), and `CitiesWithoutNumber_Deluxe.pdf`/`Stars Without Number Revised - Deluxe Edition.pdf` (now under `WithoutNumber/`).

**Complete absence (not just stale path — never catalogued at all):** none of `ironsworn/`'s 3 PDFs, `5LFB/`'s 3 PDFs, or `dnd5e/SRD_CC_v5.2.1.pdf` appear in either `sourcebookInventory.js` or `referenceLibraryManifest.js`.

**`scripts/build.js` — exactly how `docsManifest.js` is generated** (build.js:10-81):
- Imports `REFERENCE_LIBRARY_MANIFEST` (build.js:14) and, for each entry, builds a `catalogEntries` record checking `isRealFile(join(ROOT, entry.file))` (build.js:54-64) — `isRealFile` (build.js:26-39) treats a Git-LFS pointer file (or a missing file) as "not real," falling back to the manifest's stored `sizeBytes` rather than `statSync`'s.
- Separately scans the physical directory with `readdirSync(DOCS_DIR)` **non-recursively**, filtering to `isFile()` entries not already in `catalogFiles` (build.js:65-75) — this is `extraLocalEntries`, meant to auto-pick-up any new PDF dropped directly in `assets/docs/` that isn't in the committed catalog yet.
- `docsManifest = [...catalogEntries, ...extraLocalEntries]`, sorted by title, written to the gitignored `src/data/docsManifest.js` as `DOCS_MANIFEST` (build.js:76-81).

**Consequence worth flagging for your TOC feature:** because `readdirSync(DOCS_DIR)` at build.js:66 is non-recursive and `.filter(... .isFile())` at build.js:67 rejects directory entries outright, none of the 8 subfolders (`5LFB/`, `5PFH/`, `Hostile/`, `Starforged/`, `Traveller/`, `WithoutNumber/`, `dnd5e/`, `ironsworn/`) are ever descended into by the "catch new local files" fallback either. Combined with the stale/absent catalog paths above, this means `docsManifest.js` (the generated, runtime-facing manifest) currently cannot see almost any real PDF that actually exists on disk — only the 3 loose root-level "Intergalactic Space Trader" files would be picked up correctly by both mechanisms as things stand.</result>
<usage><subagent_tokens>64477</subagent_tokens><tool_uses>9</tool_uses><duration_ms>126665</duration_ms></usage>
</task-notification>

#### Response

Still waiting on the second research agent (Guide ToC and Document Library storage mechanics) — it'll notify me when done, and I'll continue the plan from there.

### 3. Prompt (13:24)

<task-notification>
<task-id>a5151d697e0b51fe7</task-id>
<tool-use-id>toolu_011Fsw4Xacj6cMvGpJKmSs4D</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a5151d697e0b51fe7.output</output-file>
<status>completed</status>
<summary>Agent "Research Guide ToC and Document Library mechanics" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>Research complete. Here is the full factual map, organized by your four items, with exact `file:line` citations (all paths relative to `C:\Dev\GMAtlas`).

## 1. `src/domain/guide.js` — Guide drawer data model

**ADR**: `requirements\previous-design-principles\adr\0017-multi-doc-guide-tree.md` exists and is exactly what `guide.js`'s header comment points at (it references it as `docs/adr/0017-...` but the real path in this repo is under `requirements/previous-design-principles/adr/`). Confirms: `campaign.guide` was `{text: ''}` pre-ADR, became `{docs: [{id, title, text, parentId, order}], activeId}`.

**Default shape** — `src\core\schema.js:266`: `guide: { docs: [], activeId: null }`.

**Doc node shape** (`src\domain\guide.js:43`, `141`): `{id, title, text, parentId, order}` — no `children` field persisted; `children` only appears on the *computed* tree (`buildGuideTree`, below), never in storage.

**`ensureGuide(campaign)`** — `src\domain\guide.js:38-50`: lazy-init, mutates in place (caller must already have cloned):
1. Coerces `campaign.guide` to an object if missing/wrong type.
2. Coerces `.docs` to an array if not already one.
3. If `!docs.length` (empty, not "missing" — this exact check matters, see the big comment at lines 8-14 explaining `withDefaults`' deep-merge already produces an empty array for old `{text}` campaigns), seeds one root doc: `{id: ROOT_BOOTSTRAP_ID ('gd_root'), title: 'Guide', text: legacyText, parentId: null, order: 0}`, absorbing any legacy `campaign.guide.text`.
4. Deletes `campaign.guide.text` unconditionally (fully absorbed either way).
5. Resets `activeId` to the first doc if the current one doesn't resolve.
6. Returns `campaign.guide`.

A parallel **read-only fallback**, `readGuideDocs(campaign)` (`guide.js:58-63`), returns the same synthetic one-doc shape without mutating, using the same fixed `'gd_root'` id so a read before any write agrees with what the real migration later produces (this determinism point is the crux of the ADR).

**Exported functions** (`guide.js`):
- `buildGuideTree(campaign)` (`:90-101`) — nests `readGuideDocs()` output by `parentId`, sorted by `order`, into `{...doc, children: [...]}` recursively. This is the only place `children` exists.
- `getActiveGuideDoc(campaign)` (`:103-106`)
- `setActiveGuideId(campaign, id)` (`:108-113`)
- `setGuideDocText(campaign, id, text)` (`:115-121`)
- `renameGuideDoc(campaign, id, title)` (`:123-129`)
- **`createGuideDoc(campaign, {title='Untitled', parentId=null})`** (`:134-144`) — **this is the function a "new root doc" or "add a child doc" action calls**: resolves `parentId` (falls back to top-level `null` if it doesn't exist), computes the next sibling `order`, pushes `{id: newId(), title, text: '', parentId, order}`, sets it active, and returns `{campaign: next, id}` (not just `campaign` — callers need the new id, e.g. to immediately `setGuideDocText` on it).
- `countGuideDescendants(campaign, id)` (`:148-150`)
- `removeGuideDoc(campaign, id)` (`:156-165`) — cascades to the whole subtree, no-ops if it's the last doc.
- `moveGuideDoc(campaign, id, newParentId)` (`:174-187`) — reparent only, no sibling reordering, no-ops on cycle/self/missing-parent.

**No dedicated "insert doc mention" function exists.** There is no `addDocMention(campaign, guideDocId, docTitle)`-style helper anywhere in `guide.js` or `documents.js`. The `@[Doc]` pointer is **purely textual** — a GM creates a link into a Guide doc by **typing** `@[Title]` (optionally `@[Title#12]` or `@[Title p.12]` for a page anchor, or `@[Label|Title]` for a custom display label) directly into the Guide doc's `contenteditable` rich-text field. This is parsed by `src\domain\documents.js`'s `scanMentions`/`parseDocumentMentionRefs` (`:168-245`), rendered inline by `parseInlineNodes` (`:624-704`) as `{type:'mention', name, page, label}` nodes, and click-resolved by `findDocumentTabByTitle` (`:312-323`). **There is no dedicated "insert doc link" picker/autocomplete UI for the Guide field** in anything I found in `shell.js`/`drawers/index.js` — it's free-text `@[...]` entry (the shell does have an `@`-suggestion popup elsewhere per the comment at `documents.js:332`, "after the @-suggestion popup... inserts `@[Title#12]`", but I did not independently trace that popup's own file in this pass — worth a follow-up read of `mentionEditor.js` if precise autocomplete behavior matters to your design).

**UI — `src\ui\drawers\index.js`**:
- `guide(doc, ui)` (`:4846-4867`) renders the active doc's title input + the `mention-editor guide-editor` `contenteditable` div (`:4857`, built via `buildMentionEditorHTML`), then a `"+ Root doc"` button (`:4862`, `data-guide-add-root`) and the recursive tree (`:4865`).
- `guideTreeRow(node, ui, activeId, depth)` (`:4869-4891`) — per-node row with select/rename/add-child/delete buttons and drag handle.

**UI — `src\ui\shell.js`** (handler wiring):
- `:3267` — `data-guide-add-root` click → `store.update((d) =&gt; createGuideDoc(d, { title: 'Untitled' }).campaign)`.
- `:3270-3272` — `data-guide-node-add-child` → same `createGuideDoc` call with `parentId`.
- `:3279-3285` — rename toggle → `renameGuideDoc`.
- `:3291-3301` — delete, confirms via `countGuideDescendants` message first, then `removeGuideDoc`.
- `:3259-3260` — node select → `setActiveGuideId`.
- `:8387-8388` — the editor's input/blur handler calls `setGuideDocText(d, id, value)`.
- `GUIDE_NODE_DRAG_TYPE` (`:7469`) and `completeGuideNodeDrop` (`:8071-8074`) wire drag-and-drop reparenting to `moveGuideDoc`.

**Real existing precedent for auto-creating Guide entries that link to PDFs** (directly relevant to your feature): `src\domain\toc.js` (full file, 63 lines) — `generateReferenceToc(campaign, scanResults)` (`:40-62`) find-or-creates a top-level `"Table of Contents"` Guide doc via `createGuideDoc`, then find-or-creates one child Guide doc per source PDF (by title match), and writes its body via `setGuideDocText` with `buildTocText()` (`:22-27`), which emits one `- @[Title|DocTitle#Page]` markdown-bullet-wrapped mention per bookmark. **This is the exact mechanism shape you'd reuse/mirror for auto-seeding a "Guide Table of Contents" entry per ruleset**, including the idempotent find-or-create-by-title pattern so re-runs update in place rather than duplicating.

## 2. Document Library / Reference Library storage

**`src\domain\documents.js`** — `ensure(doc)` (`:8-25`) lazy-inits `doc.documents = {library: [], openTabs: [], activeTab: null, refOverrides: {}, tabPages: {}}`.

**One Document Library entry's exact shape** (`addDocument`, `:29-62`):
```js
{
  id,                 // 'doc_'+timestamp36+random, or caller-supplied via patch.id
  title,
  content: '',         // text-note body (kind:'note')
  kind: 'note' | 'file',
  tags: [],            // normalized lowercase, # stripped
  createdAt, updatedAt, // ISO strings
  // only when kind==='file':
  fileName, mimeType,
  blobKey,             // current form — IndexedDB blob-store key (see store.js)
  dataUrl,             // legacy-only inline base64, written only if no blobKey given
}
```
Add via `addDocument(campaign, patch)` (`:29-62`); mutate via `updateDocument` (`:64-71`)/`renameDocument` (`:81-83`)/`addDocumentTag`/`removeDocumentTag` (`:85-104`); remove via `removeDocument` (`:73-79`); list/search via `listDocuments`/`filterDocuments`/`findDocumentByTitle`/`getDocument` (`:109-142`).

**Separate large-binary storage (confirms your CLAUDE.md note)** — `src\core\store.js`:
- `:51-65` — comment explicitly calls out the exception: "A deliberate, documented exception to 'one object store' — doc bytes are a meaningfully different shape of data... kept in this one module, alongside the campaign store." `DOC_BLOB_STORE = 'docBlobs'` (`:65`), added in `DB_VERSION = 2` (`:63`), a second IndexedDB object store in the same `gmatlas` database (`DB_NAME`, `:51`), created in `idbOpen()`'s `onupgradeneeded` (`:82-83`).
- Blob CRUD: `putDocBlob(key, blob)` (`:598-601`), `getDocBlob(key)` (`:602-605`), `deleteDocBlob(key)` (`:606-609`), `listDocBlobKeys()` (`:610-613`) — all exported on the `store` object (`:632-642`). Plain `Blob` in, plain `Blob` out (`:596-597` comment) — the UI layer builds a `blob:` object URL when it needs to display one.
- **Key scheme**: for an uploaded library doc, the key equals that doc's own generated `id` (`entry.blobKey === entry.id`, see shell.js `:6877-6879` below); for a Reference Library doc, the key is the manifest's stable `file` path string (e.g. `"assets/docs/Foo.pdf"`) — same key `refOverrides` is keyed by (`store.js:592-595` comment; `documents.js:376-390`).

**The real "Import File(s)" flow** (`src\ui\shell.js:6845-6923`): for each dropped `File`, if its filename matches a Reference Library catalog entry (by basename, `:6860,6865-6869`), the file's bytes are `store.putDocBlob(catalogKey, file)`'d directly under that entry's manifest `file` key (no new library entry — "receiving half of transfer the docs themselves between browsers," comment `:6848-6856`); otherwise a brand-new id is minted up front (`:6871`), `addDocument(d, {id, kind:'file', title, fileName, mimeType, blobKey: id})` is dispatched (`:6877`), and `store.putDocBlob(id, file)` stores the bytes under that same id (`:6879`). A `File` is a `Blob`, so it's passed straight into `putDocBlob` — no `FileReader`/base64 round-trip.

## 3. Precedent for fetching a LOCAL ASSET PDF into Document Library — **does NOT exist; scans are transient, never persisted**

**`src\ui\mechanicsScan.js`**: `scanMechanicsIndex(store)` (`:65-98`) calls `pdfjsLib.getDocument(doc.src || doc.file)` (`:78`) — `doc.src`/`doc.file` is a plain `"assets/docs/..."` relative path string from `DOCS_MANIFEST`. **PDF.js's own internal fetch reads the bytes**, not an app-level `fetch()` call — there is no `fetch('assets/docs/...')` literal anywhere in this file. The bytes are used purely in-memory to extract text per page (`page.getTextContent()`, `:85`) and matched against `MECHANICS_TERMS`; only the resulting plain `{term, docTitle, docFile, page}` index entries (`:90`) are persisted, via `store.update((d) =&gt; setMechanicsIndex(d, found))` (`:96`) — **the PDF bytes themselves are never written to `putDocBlob` or anywhere persistent.** Every scan re-fetches/re-parses from scratch next time.

**`src\ui\tocScan.js`**: same pattern. `scanOutline(pdfjsLib, source)` (`:66-75`) calls `pdfjsLib.getDocument(source)` where `source` for Reference Library docs is `r.src || r.file` (`combinedScannableDocs`, `:81-87`) — again PDF.js's internal fetch, no app-level `fetch()`. Only `getOutline()`'s bookmark tree is read, turned into `{title, page, depth}` entries, and handed to `domain/toc.js`'s `generateReferenceToc`, which writes **Guide-tree text** (via `setGuideDocText`), never the PDF bytes. **No blob is ever persisted by this scan either.**

**Conclusion on your core question**: there is **no existing code anywhere that fetches an `assets/docs/...` PDF and persists its bytes into the Document Library's blob store.** The only code that ever writes a Reference-Library PDF's bytes into `DOC_BLOB_STORE` is the **manual "Import File(s)" picker** (`shell.js:6857-6923`, §2 above) and the **bulk Reference Library import/zip-restore flow** (`shell.js:6932-6965`, which does use real `fetch()` — `:6957`, `await (await fetch(entry.dataUrl)).blob()` — but only against a `data:`/blob URI already in memory from an imported export file, not against a live `assets/docs/...` path). **There is no existing `fetch('assets/docs/...')`-style call anywhere in `src/ui/`** to literally mirror; the closest things to reuse are (a) the `pdfjsLib.getDocument(path)` pattern for reading an asset path at all, and (b) `hostileLocationsFetch.js`'s real `fetch()` call, which does hit a static `assets/...` path but a JSON data pack, not a PDF (see below) — your new "Load" button would be the **first** code path to actually `fetch()` an `assets/docs/*.pdf` and persist the resulting bytes via `putDocBlob`.

**`src\ui\hostileLocationsFetch.js`** — exact guard pattern to mirror (`:28-42`):
```js
export async function fetchHostileLocationsPack() {
  if (typeof location !== 'undefined' &amp;&amp; location.protocol === 'file:') {
    throw new Error('HOSTILE Canon Locations needs the app served over http(s) — run `npm run serve` and try again (file:// blocks reading a local JSON file for security reasons)');
  }
  ...
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load the HOSTILE Locations data pack at ${url} (HTTP ${res.status})`);
  const pack = await res.json();
  ...
}
```
Identical guard also appears, word-for-word adapted, in `mechanicsScan.js:68-70` and `tocScan.js:19-21` (both: `"...needs the app served over http(s) — run \`npm run serve\` and try again (file:// blocks reading local PDFs for security reasons)"`). This `location.protocol === 'file:'` check-and-throw, with the `npm run serve` remediation text, is the established idiom across all three async/browser-only modules in `src/ui/` that touch local files over HTTP — your new "Load" button's fetch should copy this exact guard verbatim (adjusting only the error string's nouns).

A second, related existing pattern worth citing: `src\ui\contentPacksFetch.js:19` also does a bare `const res = await fetch(url)` for its "Available Packs" feature, though I did not confirm whether it repeats the same `file:` guard — worth a quick follow-up read if you want the full precedent set, but the three files above are the clearest, most load-bearing matches.

## 4. Permission/role/admin/access-control concept

A broad case-insensitive grep across `src/` for `permission|role|admin|canAccess|isAdmin|authz|acl|accessControl` returned 22 files, but almost all are false positives from unrelated prose/code (`d.role` meaning a 5PFH "Crew Role" string in `src\domain\colony.js:170-227`; "role" used descriptively in comments in `schema.js:55`, `dice.js:349`, etc.). **There is exactly one real hit**: `src\domain\entitlements.js` (already read in full) plus its two call sites.

**`entitlements.js` — exact current shape and purpose** (full file, 31 lines):
```js
export function canAccessGameSystem(appConfig, systemId) {
  const entitlements = (appConfig &amp;&amp; appConfig.entitlements) || {};
  if (entitlements[systemId] === undefined) return true;
  return !!entitlements[systemId];
}
export function setEntitlement(appConfig, systemId, allowed) {
  return { ...appConfig, entitlements: { ...appConfig.entitlements, [systemId]: !!allowed } };
}
```
- Backing store: `appConfig.entitlements`, a **flat `systemId -&gt; boolean` map** (`appConfig` is the app-level registry in `store.js`, separate from any one campaign document — see `getAppConfig()`, `store.js:478`).
- **Default-open**: an entry with no explicit key returns `true` — this only ever *restricts* once something positively sets `false`, confirmed by its own header comment (`:18-26`).
- **No "who" concept at all** — the file's own header says so explicitly (`:2-3`: "no concept of 'who' at all"), and (`:10-11`): "Deliberately NOT built here (future registration module's job entirely): any real user account, login, or subscription-tier logic."
- **One current call site**: `src\ui\drawers\index.js:3412` — `gameSystemActivationSection`, which renders a disallowed Game System as visibly 🔒 locked rather than hiding it (`:3404-3415`). It's surfaced into the render-props bag at `shell.js:10420-10426` as `entitlements: store.getAppConfig().entitlements || {}`, explicitly commented there as "Phase B (entitlement layer...)".
- **It gates which Game Systems/rulesets may be *activated at all* on this install** — a coarse, install-level, binary feature flag per ruleset. It is **not** a per-user, per-role, or per-action permission system in any sense (no users, no roles, no "can this person click this button" granularity).

**Confirmation this is a genuinely different concept from what you'd need**, straight from the project's own planning doc: `requirements\previous-design-principles\adr\0028-multiuser-access-and-cloud-sync.md` (full file read) is a **Proposed, not-started, long-horizon** ADR that explicitly names the gap you're asking about. Point 4 of its Decision section (`:82-88`) states plainly: *"this app currently has no concept of 'this feature is unavailable' anywhere; every drawer/feature is unconditionally present. Scoping which features are ever gate-able, and where that check lives (client-only vs. server-enforced), is security-relevant (a client-only gate is trivially bypassable) and needs its own design."* It also notes there is no real user/auth/login concept anywhere yet (point 3, `:72-81`) and that any such model is explicitly out of scope until a dedicated future architecture session.

**Judgment for your purposes**: `entitlements.js` is a reusable *pattern* (the "always call a function, never read the map directly" seam, and the "default fully open, only restrict once configured" posture) but **not a reusable mechanism** for "is this user allowed to click Load" — it has no user/role axis at all, it's a single flat map keyed only by `systemId`, and both its own header comment and ADR 0028 treat per-user access control as unbuilt, future, separate work. Overloading it to gate a UI button by "user permission" would conflate two unrelated concerns (install-wide ruleset availability vs. per-user action permission) that the codebase currently keeps deliberately distinct.</result>
<usage><subagent_tokens>106154</subagent_tokens><tool_uses>38</tool_uses><duration_ms>152257</duration_ms></usage>
</task-notification>

#### Response

All clean — 732 tests passing, bundle builds and syntax-checks, no stray files.

**Summary (v0.46.0):**

Built the Ruleset Guide ToC + "Load" sourcebook button feature. Along the way, found and fixed a real pre-existing bug blocking it: `assets/docs/` had been reorganized into per-game subfolders at some point, but the Reference Library catalog was never updated and the build script's auto-discovery scan was non-recursive — so most real sourcebooks (including all of Ironsworn's, Five Leagues', and D&D 5e's) were invisible to the app. Fixed the scan to be recursive and added catalog entries for the 5 rulesets this feature needs (Starforged/5PFH/Traveller/Ironsworn/Five Leagues — not D&D 5e, whose `doc: null` is a deliberate CC-BY licensing choice, correctly left alone).

- **Auto-seeded Guide ToC**: each eligible ruleset gets a "Game System References → [Ruleset]" Guide entry listing its real sourcebooks as `@[Title]` mentions, created once per campaign when that ruleset becomes active (wired into store.js's existing load/switch/new/import campaign paths) — and never silently resurrected if a GM deletes it.
- **"Load" button**: sits right before "Reference: [ruleset] PDF". Fetches that one PDF and stores it directly in the Doc Library's blob store under its catalog path — turns out no new library entry was even needed, since Reference Library docs are already derived live from the catalog, so the mention just starts resolving the moment the blob exists.
- **Missing-entry recovery**: if the Guide entry was deleted, clicking Load prompts before recreating it.
- **Access-control seam**: new `domain/permissions.js` with `canLoadRulesetReference()` — always `true` today (no user/role system exists anywhere in this app yet), called at both the render gate and the click handler so a future permission layer has one real function to extend.

6 new domain tests, verified end-to-end with a real-bundle smoke run (13 checks) covering the full seed → Load → blob-store → Guide-link → delete → re-prompt flow.

### 4. Prompt (16:07)

Incorporate the campaign workflow functionality of 5LFB and 5PFH currently in Campaign Guide under the Campaign panel into the Navigator as a workflow manager. with each campaign step, incorporate suggestion links to oracles. Add choice to select from a list or create a new map when the campaign step involves a location. Then add a link under the step in Navigator to the maps when they are created. When a Campaign step involving a location is added to the journal, include the map link with the narrative content. 

initially this will operate as a duplicate or redundant functionality to the current campaign workflow presented in the Campaign panel. The Navigator should be the guide for users to step through decisions.

#### Response

All three research agents are running in parallel — mapping the existing Turn Step/Campaign panel workflow, what currently renders in the Navigator plus the oracle-suggestion-link mechanism, and the map systems (Battlemap/Hexcrawl/Dungeon Crawl) available for linking. I'll continue once they report back.

### 5. Prompt (16:10)

<task-notification>
<task-id>a555e046ce74e2d74</task-id>
<tool-use-id>toolu_011FP4gakSFWVkMjFMj2nM2p</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a555e046ce74e2d74.output</output-file>
<status>completed</status>
<summary>Agent "Map Turn Step / Campaign panel mechanics" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>All research complete. Full findings below.

## 1. "Campaign Guide" — exact label check

The literal phrase **"Campaign Guide"** does exist verbatim as a real, currently-shipping UI section header label — it is NOT just the user's paraphrase, though it is one level below what the user called it. Exact hits (case-insensitive grep across `src/`):

- `C:\Dev\GMAtlas\src\ui\drawers\index.js:4509` — `${partySectionHeaderHtml('campaignGuide', 'Campaign Guide', campaignGuideCollapsed)}` (Colony tab)
- `C:\Dev\GMAtlas\src\ui\drawers\index.js:4584` — `${partySectionHeaderHtml('starshipCampaignGuide', 'Campaign Guide', campaignGuideCollapsed)}` (Starship tab)
- `C:\Dev\GMAtlas\src\ui\drawers\index.js:4611` — `${partySectionHeaderHtml('warbandCampaignGuide', 'Campaign Guide', campaignGuideCollapsed)}` (Warband tab)
- Also narrated historically in `C:\Dev\GMAtlas\src\core\buildInfo.js:98` and `:110` (changelog prose, not UI).

So: **"Campaign Guide"** is the collapsible section header (containing the Campaign Turn row + Turn Step widget + Step Text + Crew Tasks box) *inside* each of the three tabs. The **"Campaign panel"** is a separate, higher-level thing: the drawer itself. Its registered label is literally **"Campaign"**, not "Campaign panel" — confirmed at `C:\Dev\GMAtlas\src\ui\drawerMeta.js:32`: `{ id: 'colony', glyph: '🏛', label: 'Campaign' }` (the internal id is still `'colony'`, a deliberate non-cascading rename noted in the comment at lines 27-31). That drawer's content is produced by `colony(doc, ui)` at `C:\Dev\GMAtlas\src\ui\drawers\index.js:4641`, which renders a 3-tab strip (`COLONY_PANEL_TABS`, line 4635: Colony/Starship/Warband) dispatching to `colonyTabHtml`/`starshipTabHtml`/`warbandTabHtml`.

So the precise hierarchy is: **Campaign panel/drawer** (label "Campaign", id `colony`) → tabs **Colony / Starship / Warband** → each tab's **"Campaign Guide"** section → containing the **Turn Step** widget.

Also confirmed for context: `colony`/`'colony'` is one of `POSITION_ASSIGNABLE_IDS` (`drawerMeta.js:90-93`), i.e. it's already assignable to a Storyboard position (Composer/Navigator/Advisor) via `storyboardPositions`/`resolvePositionContentId`, so a "parallel view in the Navigator slot" is an existing, supported mechanism shape, not a new concept.

## 2. `src/domain/turnSteps.js` (read in full, 201 lines)

Exported functions:
- `getCurrentTurnStep(campaign, slot)` (line 50) — read-only resolver; returns `{ group, step, index, total, hasNext, hasPrev }` or `null`.
- `advanceTurnStep(campaign, slot)` (line 76) — "Next Step": handles `branchTo` jump (pushes `{groupId, stepIndex}` onto `returnStack`), in-group advance, and return-stack popping at group end; true end-of-workflow is a no-op.
- `retreatTurnStep(campaign, slot)` (line 120) — mirror "Previous Step".
- `startNextColonyCampaignTurn(campaign)` (line 156) — increments `colony.fields.campaignTurn` via `advanceCampaignTurnWithAccrual` (imported from `./colony.js`, line 18) and resets `turnStepProgress.colony`. Returns `{ campaign, turn, changes }`.
- `startNextStarshipCampaignTurn(campaign)` (line 172) — increments `party.starshipCampaignTurn` (no rulebook accrual), resets `turnStepProgress.starship`. Returns `{ campaign, turn }`.
- `startNextWarbandCampaignTurn(campaign)` (line 189) — same shape for `party.warbandCampaignTurn` / `turnStepProgress.warband`.
- (Internal, not exported: `clone`, `findGroup`, `resolveGroups`, `ensureProgress`.)

Exact per-campaign state shape, confirmed against `C:\Dev\GMAtlas\src\core\schema.js:234-246`:
```js
campaign.turnStepProgress = {
  colony:   { groupId: null, stepIndex: 0, returnStack: [] },
  starship: { groupId: null, stepIndex: 0, returnStack: [] },
  warband:  { groupId: null, stepIndex: 0, returnStack: [] },
};
campaign.turnStepSlotAssignments = { colony: null, starship: null, warband: null };
```
`turnStepProgress[slot]` is the only real, persisted play-state; `turnStepSlotAssignments[slot]` stores which Turn Step List id (from shared `appConfig.turnStepLists`) backs that slot. `campaign.turnStepLists` itself (referenced in `turnSteps.js`'s `resolveGroups`, line 29-33) is **not actually persisted on the campaign document** — it's spliced in by `store.js`'s overlay at read time (per the file's own header comment, lines 4-14).

**Journal hook: absent in this file.** `turnSteps.js` has zero references to `addNote`/`Journal` as executable code — the only hit is a comment at line 151 ("...so the caller can build one Journal entry covering both the turn change and everything the accrual touched"), confirming the domain layer itself never writes to the Journal; that happens one layer up, in `src/ui/shell.js` (see item 4 below), which wraps `startNextColonyCampaignTurn`/`startNextStarshipCampaignTurn`/`startNextWarbandCampaignTurn`'s results in `addNote(...)` calls, and separately has its own "Start" button handler that calls `addNote` directly on the *current step's text* (not on advancing).

## 3. `src/domain/turnStepLists.js` (read in full, 288 lines)

Exact shape of one step object within `list.groups[].steps[]`, assembled from the mutator functions that create/edit them:
- `id` — string, e.g. `uid('step')` (`addTurnStepToGroup`, line 111) or hand-authored ids like `'dl1'`, `'pf6'`, `'fl8'` in seed data.
- `text` — string; plain-text edit via `updateTurnStepText` (line 161-168); rendered through the app's `@[Label|Target]` document-mention syntax (comment, lines 156-160).
- `branchTo` — string (a group id) or `null`; set via `setTurnStepBranchTo` (line 147-154); read by `advanceTurnStep`/`getCurrentTurnStep` in `turnSteps.js`.
- `showCrewTasks` — optional boolean; set via `setTurnStepShowCrewTasks` (line 173-180); toggles whether Colony's Crew Tasks box renders under that step.

A group itself is `{ id, label, steps: [] }` (`addTurnStepGroup`, line 90), and a list is `{ id, name, createdAt, updatedAt, groups: [], ruleset: null }` (`defaultTurnStepList`, `schema.js:474-476`).

**No location/place/category metadata exists on a step today.** Confirmed by: (a) every mutator above only ever reads/writes `id`/`text`/`branchTo`/`showCrewTasks`/group `label` — nothing else; (b) a repo-wide grep for `turnStep.*location`/`location.*turnStep`/`step.locationId`/`step.mapId`/`step.placeId` across all of `src/` returned **zero matches**. A step carries no tag, flag, or field marking it as "about a location" — this would be new ground entirely for the planned feature.

## 4. Campaign panel rendering + click handlers

**Rendering** (`C:\Dev\GMAtlas\src\ui\drawers\index.js`):
- `function colony(doc, ui = {})` — line 4641. Builds the tab strip from `COLONY_PANEL_TABS` (line 4635-4639: `colony`/`starship`/`warband`, each gated by `isGameSystemActivated`) and dispatches via `COLONY_PANEL_TAB_RENDERERS` (line 4640) to one of:
  - `function colonyTabHtml(doc, ui = {})` — line 4403
  - `function starshipTabHtml(doc, ui = {})` — line 4558
  - `function warbandTabHtml(doc, ui = {})` — line 4601
- The shared Turn Step widget markup (the ◂ current ▸ display) is `function colonyTurnStepWidgetHtml(currentStep, slot = 'colony')` — line 4280-4290. It is read-only text plus two nav buttons:
  - prev/next buttons carry `data-turn-step-prev`/`data-turn-step-next` (colony), `data-starship-turn-step-prev`/`-next`, or `data-warband-turn-step-prev`/`-next` (per `TURN_STEP_NAV_ATTRS`, lines 4276-4279).
  - Current position shown as plain text: `${currentStep.group.label} ${currentStep.index+1}/${currentStep.total}` (line 4286) — genuinely just a label, no "complete"/checkbox state.
- Separately, each tab renders a **Step Text** row (`stepTextHtml`, e.g. line 4422-4426 for Colony) showing the current step's full mention-linked text plus a **"▶ Start"** button: `data-turn-step-start` (Colony, line 4425), `data-starship-turn-step-start` (line 4571), `data-warband-turn-step-start` (line 4607). Each button's title attribute is literally `"Runs a ruleset for this step — placeholder, TBD"`.

**Click handlers** (`C:\Dev\GMAtlas\src\ui\shell.js`):
- `function applyTurnStepMutation(slot, mutatorFn)` — line 297-299: `return store.update((d) =&gt; withTurnStepListsOverlay(d, (c) =&gt; mutatorFn(c, slot)));` — this is the plain advance/retreat path, no Journal involvement.
- Prev/Next handlers, lines 5233-5298:
  - `data-turn-step-prev` (5233) / `data-turn-step-next` (5237) → Colony, slot `'colony'`.
  - `data-starship-turn-step-prev` (5267) / `-next` (5268) → Starship, slot `'starship'`.
  - `data-warband-turn-step-prev` (5284) / `-next` (5285) → Warband, slot `'warband'`.
  - Each "Next" handler: if `getCurrentTurnStep(..., slot).hasNext` is false (true end of workflow), it `window.confirm('Do you want to start the next Campaign Turn?')`, and on confirm calls `updateAndOpenJournal(...)` which **does** call `addNote(...)` — e.g. line 5257: `addNote(clean, formatTurnAdvanceNote(turn, changes), 'World Tracker')` for Colony; line 5277: `` addNote(clean, `Starship Campaign Turn advanced to ${turn}.`, 'Starship') ``; line 5294 equivalent for Warband. Otherwise it just calls `applyTurnStepMutation(slot, advanceTurnStep)` with no Journal write.
- **"Start" button handlers — the one existing "add this to the Journal" action tied to a turn step today**, lines 5305-5326:
  - `data-turn-step-start` (5305-5310): `updateAndOpenJournal((d) =&gt; addNote(d, current.step.text, \`Turn Step — ${current.group.label} ${current.index + 1}/${current.total}\`))`, then `toast('Step logged to Journal')`.
  - `data-starship-turn-step-start` (5313-5318) and `data-warband-turn-step-start` (5321-5326) — identical pattern, same `addNote` call shape, for their respective slots.
  - Per the comment at lines 5299-5304, this "Start" ruleset-execution concept is explicitly a **placeholder** — "Start" currently does nothing but log the step's own text to the Journal; it is NOT an advance/complete action (advancing is strictly the separate ▸ Next-step button).
- `function updateAndOpenJournal(mutator)` — line 7165-7168: opens the Journal drawer tab and runs `store.update(mutator)`.
- `addNote(campaign, text, source)` itself is defined in `C:\Dev\GMAtlas\src\domain\session.js:350-358+` (calls `addJournal` plus mention-linking logic) — confirming the Journal-write primitive lives in `domain/session.js`, not `domain/turnSteps.js`.

Summary for item 4: the current step is shown as **read-only label text with no advance/complete button of its own** — advancing happens via the separate ◂/▸ nav widget, which does NOT touch the Journal (except incidentally when it triggers the "start next Campaign Turn" confirm flow). The only button that explicitly writes to the Journal is "▶ Start," and it logs the step's **text**, not a "step completed" marker — it can be clicked repeatedly with no state change recorded on the step/progress itself.

## 5. Step text samples from the three seed data files — location/world relevance

**`src/data/turnStepsDefault5pfh.js`** (`TURN_STEPS_5PFH`, 7 groups, ~43 steps total) — representative sample and location relevance:
- `dl7`: "Resolve Mission Steps or Merchant Mission Steps." — no location text itself (branches to Mission Steps).
- `dc2`: "Determine notable sights (not Salvage)" — location/scene-flavor-adjacent, no explicit "map" language.
- `dc4`: "Set up the battlefield (@[p.108|...]; Terrain Generation, ...)" — battlefield/terrain = a location-setup step.
- `dc5`: "Set up Points of interest and Salvage (Salvage mission only)" — location-adjacent (points of interest).
- `tr3`: "Decide whether to travel (@[Core p.69|...])."
- `tr4`: "Resolve steps, Local Travel / Starship Travel (@[Core p.70|...]), as applicable." — travel/location-adjacent, no explicit map pick.
- `tr5`: "Resolve New World Arrival steps (@[Core p.72|...])" — explicitly about arriving at/determining a new world — the clearest "about a location" candidate in this list.
- `we2`: "Fringe World Strife / Instability" — world-scale, not a specific place to pick.
- `we4`: "Roll for a District Event." — district = location-flavored but it's an event roll, not a location-pick step.
- **Assessment**: a handful of steps (chiefly `tr5` "New World Arrival," plus `dc4`/`dc5`/`dc2` battlefield-setup steps) are location-related, but none are phrased as "pick/create a map" — they're narrative/mechanical resolution steps that happen to concern place.

**`src/data/turnStepListPlanetfall.js`** (`PLANETFALL_TURN_STEPS`, 3 groups, 18 steps) — full content read (short list):
- `pf3`: "Scout Reports — perform one Scout Explore action (roll 2D6 twice...) for a sector's Resource/Hazard levels, and roll once on the Scout Discovery table." — explicitly about a map sector/exploring the campaign map; strongest location candidate here.
- `pf4`: "Enemy Activity — if any Tactical Enemies are on the map, randomly pick one..." — literally references "the map" (as an enemy-tracking board), not a GM-authored location.
- `pf8`: "Play Out Your Mission — set up the table and play the mission..." — battlefield/location setup, like 5PFH's dc4.
- The remaining 15 steps (`pf1`,`pf2`,`pf5`,`pf6`,`pf7`,`pf9`-`pf18`) are all status/bookkeeping/economy steps (repairs, colony events, injuries, XP, morale, research/build points, colony sheet) with no location content.
- **Assessment**: only `pf3` (sector scouting) and `pf8`/`pf4` (battle/enemy-map) carry any location flavor — 2-3 of 18 steps.

**`src/data/turnStepListFiveLeagues.js`** (`TURN_STEPS_FIVE_LEAGUES`, 4 groups, 22 steps) — full content read, and this list has by far the most explicit location language:
- `fl5`: "Research — spend time or resources investigating rumors, quests, or points of interest **on your map**." — explicit "map" reference.
- `fl8`: "**Encounter Locations** — determine which kind of location this adventure heads toward (Enemy Camp/Hideout, Delve, Monster Lair, or an Unexplored Location)." — the single most explicit "determine a location" step across all three lists, both by its group/step name and its text.
- `fl12`: "Travel — resolve travel **to this turn's chosen location**, including any Travel Events along the way." — explicit location destination.
- `fl15`: "Terrain and Set-up — lay out the battlefield and deploy both sides per the chosen Scenario Type." — battlefield/location setup, same flavor as the other two rulesets' equivalents.
- Remaining steps (`fl1`-`fl4`,`fl6`,`fl7`,`fl9`-`fl11`,`fl13`,`fl14`,`fl16`-`fl22`) are settlement-bookkeeping, warband management, battle-resolution, and XP/loot steps with no location content.
- **Assessment**: 3-4 of 22 steps (`fl5`, `fl8`, `fl12`, `fl15`) are explicitly about determining/traveling to/describing a location — proportionally the richest of the three lists for a "pick or create a map" affordance, with `fl8` ("Encounter Locations") being the clearest single candidate across all three files.</result>
<usage><subagent_tokens>79300</subagent_tokens><tool_uses>27</tool_uses><duration_ms>123371</duration_ms></usage>
</task-notification>

#### Response

Still waiting on the other two research agents (Navigator content/oracle-links, and map systems). I'll continue once they land.

### 6. Prompt (16:11)

<task-notification>
<task-id>a5a55e1c824c7823e</task-id>
<tool-use-id>toolu_01SyiVivG2tRViUSwycqutMT</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\a5a55e1c824c7823e.output</output-file>
<status>completed</status>
<summary>Agent "Map Navigator rendering and oracle-suggestion links" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I now have everything needed. Here is the complete factual map.

## 1. What currently renders as the Navigator's built-in `'narrative'` content

Dispatch chain: `src/ui/shell.js:244` — `if (contentId === 'narrative') return navigatorBodyHtml(doc, ui);` inside `renderPositionContent()` (`src/ui/shell.js:242-251`), which is what `renderStoryboardGrid()` (`src/ui/shell.js:252-258`) calls for whichever content id `resolvePositionContentId(profile, 'navigator')` resolves to (built-in default is `'narrative'`).

**Resolved function: `navigatorBodyHtml(doc, ui)`** — `src/ui/workspace/index.js:756-761`:
```js
export function navigatorBodyHtml(doc, ui) {
  return `
    ${narrativeComposerBlock(doc, ui)}
    ${dashboardTrackersBlock(doc)}
  `;
}
```
Imported into shell.js at `src/ui/shell.js:117`.

It is exactly two blocks, confirming/expanding the user's description:

- **`narrativeComposerBlock(doc, ui)`** — `src/ui/workspace/index.js:1033-1050` — the "**Scene Summary**" card (heading literally "Scene Summary", with a help toggle, `helpKey = 'nav:scene-summary'`). This IS "the narrative draft":
  - `liveDraft = composeNarrativeDraft(doc, { selectedOptionIds })` (`src/domain/copilot.js:344-370`) — a pure recompute pulling together WHERE's Site Description/Immediate Surroundings, WHO's (legacy) Focus summary, WHAT's `situation` text, any checked Story Options' `detail` text (from `buildStoryOptions`), and WHY's objective (`"The party's aim right now: …"`), joined into one paragraph of raw markup (`@[Name]` mentions, `**bold**` etc. left intact).
  - `ui.sceneSummaryOverride` (ephemeral, never persisted) holds the GM's own edited/frozen text once set via the field itself or "Reload"; until then the live recompute shows through unedited (lines 1035-1037).
  - Rendered via `buildMentionEditorHTML(doc, draft)` into a `contenteditable` `.mention-editor.narrative-composer-preview` (`data-scene-summary-field`), so it IS a real editable field (a Phase 12f-reversed decision — comment at lines 1020-1032 explains the back-and-forth).
  - Actions row: `📋 Copy` (`data-composer-copy`), `＋ Send to Journal` (`data-composer-journal`), `🗑 Clear` (`data-composer-clear`), `🔄 Reload` (`data-composer-reload`).

- **`dashboardTrackersBlock(doc)`** — `src/ui/workspace/index.js:768-784` — the "pressure trackers": five full-width range-slider dials, each `0..10`, reading `doc.context.what`: **Threat**, **Mystery** (default 0), **Stress** (default 5), **Resources** (default 5), **Reputation** (default 5), each wired via `data-ctx-num="what.&lt;key&gt;"`. Comment at lines 763-767 notes these moved here (under the Scene Summary) from an old shared header per a 2026-07-23 mockup.

No other sections exist in `navigatorBodyHtml` — just these two blocks, nothing else.

## 2. The oracle-suggestion-link mechanism (🔮)

**Data file, read in full: `src/data/entityFieldOracleLinks.js`** (72 lines):
- `ENTITY_FIELD_ORACLE_LINKS` (lines 9-47): a flat object keyed `"&lt;entityType&gt;.&lt;field&gt;"` → array of locked oracle tag strings, e.g. `'npc.overview': ['character']`, `'faction.agenda': ['agenda']`, `'scene.opening': ['setting']` (Latest-Scene's split fields reuse the same `"kind.field"` string-key lookup — no `ENTITY_TYPES` validation), `'where.siteDescription': ['site']`, `'where.surroundings': ['surroundings']`. Every tag listed here must exist on at least one seeded table (enforced by a data-integrity test) and is "locked" against `removeOracleTag()`.
- `oracleLinkTagsFor(entityType, field)` (lines 49-51): `return ENTITY_FIELD_ORACLE_LINKS[\`${entityType}.${field}\`] || null;` — the one lookup function everything below calls.
- `INTENT_ORACLE_TAGS` (lines 60-71): a second map, WHAT's Intent value → tags, reusing the identical tag vocabulary (used by `drawSuggestedOracles`, not the 🔮 field-link mechanism itself — see below).

**The 🔮 render snippet** exists in three near-identical call sites, all gated by `oracleLinkTagsFor` returning non-null (no tag match ⇒ no icon at all):
- Generic entity-field version — `src/ui/drawers/index.js:325-329` (`oracleLinkIcon(entityType, field)`):
  ```js
  function oracleLinkIcon(entityType, field) {
    const tags = oracleLinkTagsFor(entityType, field);
    if (!tags) return '';
    return `&lt;button class="icon-btn icon-mono" data-oracle-field-link="${entityType}.${field}" title="Jump to relevant Oracle table(s): ${tags.map((t) =&gt; esc(t)).join(', ')}" aria-label="Jump to relevant Oracle tables"&gt;🔮&lt;/button&gt;`;
  }
  ```
- Scene-field version — `src/ui/workspace/index.js:1139-1146` (`data-oracle-field-link="scene.${field}"`), same shape.
- WHERE's `siteDescription`/`surroundings` fields use a **different** variant, `data-where-field-roll` (`src/ui/workspace/index.js:343-349`) — this is a direct roll-and-fill into the field (via `rollWhereDetailField`, session.js), NOT a "jump to browse" link; it's a deliberately different UX than `data-oracle-field-link` (comment at lines 326-331 explains the distinction was a direct correction: "clicking the oracle… generates an alert… but the value is not added" was rejected in favor of immediate-replace for this one case only).

**The exact click handler (the "jump" mechanics) — `src/ui/shell.js:3256-3262`**:
```js
const oracleFieldLink = hit('[data-oracle-field-link]');
if (oracleFieldLink) {
  const [entityType, field] = oracleFieldLink.dataset.oracleFieldLink.split('.');
  const tags = oracleLinkTagsFor(entityType, field);
  if (tags) { oracleTagFilter = tags; oracleFilter = ''; openDrawerTab('oracle'); render(); }
  return;
}
```
Mechanics, precisely:
1. Sets module-level ephemeral `oracleTagFilter = tags` (declared `src/ui/shell.js:821`, mutually exclusive with the free-text `oracleFilter`, which is cleared).
2. Calls `openDrawerTab('oracle')` (`src/ui/shell.js:7128-...`), which pins/opens the Oracle drawer as a tab (and resets `oracleFilter=''` on first-open only, line 7136) — it does **not** switch any separate "panel tab"; the Oracle drawer is a single drawer and this is the generic "open/focus this drawer" call every drawer tab uses.
3. Re-renders. The Oracle drawer's own render function, `oracle(doc, ui)` in `src/ui/drawers/index.js:2547-2595`, reads `ui.oracleTagFilter` (line 2549) and — when non-empty — calls `filterOracleTreeByTags(tree, doc, tagFilter)` instead of the normal text `filterOracleTree` (line 2576), forcing every matching category/group open (`forceOpen`, line 2577) and showing a dismissible **"Filtered by: `&lt;tags&gt;` ✕"** badge (`data-oracle-tag-filter-clear`, lines 2583-2585, cleared by `src/ui/shell.js:3241-3242`).

So the exact mechanic is: **not a scroll-to anchor and not a drawer-tab switch in the multi-tab sense** — it's "open the Oracle drawer and switch its internal view from free-text search to a forced-open, tag-filtered tree," entirely driven by the two ephemeral fields `oracleTagFilter`/`oracleFilter` plus `openDrawerTab('oracle')`.

## 3. `src/domain/copilot.js` (read in full, 370 lines)

Exported functions:
- **`advise(doc)`** (lines 14-160) — the single first-match-wins heuristic over `doc.context.what`'s dials/threads/factions; returns `{ observation, consequence, opportunity, suggestedOracle, suggestedOraclePath, quickActions, overlooked, flaggedRelationships, hotFactionId, hotFactionName }`. The oracle-suggestion part, **`suggestedOraclePath`** (lines 129-140):
  ```js
  const suggestedOraclePath = threat &gt;= 6 ? ['Miscellaneous', 'Story Complication']
    : stress &gt;= 6 ? ['Horror Escalation', 'Escalation Beat']
    : resources &lt;= 2 ? ['Trade &amp; Cargo', 'Cargo Problem']
    : mystery &gt;= 5 ? ['Miscellaneous', 'Story Clue']
    : ['Plot Engine', 'Scene Driver'];
  const suggestedOracle = suggestedOraclePath.join(' → ');
  ```
  This is a **fixed dial-based priority chain** (threat→stress→resources→mystery→fallback), not tag-driven, and returns exactly one `[group, table]` path. It's consumed by `src/ui/copilotPanel.js:360` as a one-click roll button: `&lt;button class="copilot-action" data-roll="${esc(a.suggestedOraclePath.join('&gt;'))}"&gt;🎲 ${esc(a.suggestedOracle)}&lt;/button&gt;`.
- **`gatherSceneContext(campaign)`** (lines 186-233) — pure snapshot of WHO's current Actors, WHERE's current location(s)/Site Description/Surroundings, in-scene factions, Conflicts here, open Threads, open Foreshadowing, unresolved World Flags, Activity, and WHAT's dials.
- **`buildStoryOptions(campaign, { limit = 6 })`** (lines 252-304) — cumulative ranked list of `{id, label, detail, source, entityId?, oracleGroup, oracleTable}` from every currently-present signal (faction agenda/fear-need, NPC goal, Conflict gap, Foreshadowing, World Flag, Thread-under-pressure), each item already naming a concrete oracle table (`oracleGroup`/`oracleTable`), weighted and tie-broken by `campaign.oracles.usage`.
- **`composeNarrativeDraft(campaign, { selectedOptionIds = [] })`** (lines 344-370) — the Navigator's Scene Summary draft generator (see item 1).

**There is NO `drawSuggestedOracles`/direct "suggest an oracle roll" function inside `copilot.js` itself** beyond `advise()`'s single fixed `suggestedOraclePath`. The function your earlier comments referenced — **`drawSuggestedOracles`** — actually lives in **`src/domain/session.js:213-224`**, not copilot.js:
```js
export function drawSuggestedOracles(campaign, opts = {}) {
  const tags = new Set(INTENT_ORACLE_TAGS[campaign.context?.what?.intent] || []);
  const scenes = campaign.scenes || [];
  const scene = scenes[scenes.length - 1];
  if (scene) {
    for (const field of SCENE_ORACLE_FIELDS) {
      if (scene[field]) (oracleLinkTagsFor('scene', field) || []).forEach((t) =&gt; tags.add(t));
    }
  }
  const paths = drawOraclesForTags(campaign, [...tags], opts);
  return paths.map((path) =&gt; ({ path, target: targetSceneFieldForPath(campaign, path) }));
}
```
This is the real tag-driven suggestion mechanism, decision logic as follows:
- Starts from `INTENT_ORACLE_TAGS[currentIntent]` (`src/data/entityFieldOracleLinks.js:60-71`).
- Adds, for each of `SCENE_ORACLE_FIELDS = ['opening', 'driver', 'clue', 'complication', 'consequence']` (`src/domain/session.js:176`) that is currently populated on the latest scene, that field's own `oracleLinkTagsFor('scene', field)` tags — i.e. it reuses the **exact same `ENTITY_FIELD_ORACLE_LINKS` tag vocabulary** item 2 documents.
- `drawOraclesForTags(campaign, tags, {rng, count=6})` (`src/domain/session.js:157-168`) does a random-without-replacement draw of up to `count` table paths from `oraclePathsWithAnyTag` over all tables carrying any of those tags.
- Each drawn path is paired with a `target`: `targetSceneFieldForPath(campaign, path)` (`src/domain/session.js:186-194`) — maps a drawn path back to whichever `SCENE_ORACLE_FIELDS` entry shares a tag with it (priority-ordered since clue/complication/consequence all share `#discovery`), or `null` → routes to Journal instead.
- Sibling function **`drawFactionActivityOracles(campaign, opts)`** (`src/domain/session.js:235-238`) is the same core but with a fixed `['faction', 'agenda']` tag set, no Intent/scene dependency.
- Sibling **`drawConsequenceOracles(campaign, opts)`** (`src/domain/session.js:247-249`) keys off `oracleLinkTagsFor('scene', 'consequence')` only.

So: **`advise()`'s `suggestedOraclePath`/`suggestedOracle`** (in copilot.js) is the single dial-based fallback chain feeding the Advisor's "🎲 {suggestedOracle}" quick-roll button; the **actually-reusable, tag-driven, multi-result "suggest oracles for the current situation" mechanism** — the one that mirrors ADR 0016's field-link tags exactly and would generalize cleanly to a new "Turn Step text" context — is **`drawSuggestedOracles`/`drawOraclesForTags`/`targetSceneFieldForPath` in `src/domain/session.js`**, not copilot.js.

(Side note, confirmed to exist already: "Turn Step" is a real domain concept — `src/domain/turnStepLists.js`'s `updateTurnStepText(appConfig, listId, groupId, stepId, text)` at line 161 sets a per-step free-text `step.text` field, which is the literal "Turn Step text" your new context would be adding a 🔮 link to.)

## 4. Entity/Journal "add to journal" mechanics, and map-as-mention feasibility

**Journal-append functions — `src/domain/session.js`:**
- Private helper `addJournal(campaign, text, source)` (lines 23-32) — pushes `{id, createdAt, source, text, isHtml:false}` onto `campaign.journal`. Not exported; every public entry point below calls it.
- **`export function addNote(campaign, text, source = 'Note')`** (lines 350-362) — the actual "free-form journal note" entry point:
  ```js
  export function addNote(campaign, text, source = 'Note') {
    let next = clone(campaign);
    addJournal(next, text, source);
    const docNames = resolvedDocumentMentionNames(next, text);
    if (parseMentions(text).length) next = linkMentions(next, text, { skip: docNames });
    if (parseDocumentMentions(text).length) next = linkDocumentMentions(next, text);
    return next;
  }
  ```
- **`export function editNote(campaign, id, text)`** (lines 368-377) — same re-linking logic, applied in place to an existing entry by id.
- Confirmed signature matches exactly what `composeNarrativeDraft`'s own doc comment (`src/domain/copilot.js:330`) says it's built to feed: a plain string with raw `@[Name]` markup intact, meant for `session.js`'s `addNote`.

**Mention resolution order, confirmed exactly:** `addNote`/`editNote` run **entity auto-linking first** (`linkMentions`, `src/domain/entities.js:982-995`, using `parseMentions`/`findByName` over `campaign.entities.items`, auto-creating a new `npc`-type entity for any unresolved name and cross-linking all co-mentioned entities with a `'appears with'` relationship), **then** document auto-linking (`linkDocumentMentions`, `src/domain/documents.js:271-301`, auto-creating a blank text-note Document for any name that resolves to neither an existing entity nor an existing document). `resolvedDocumentMentionNames` (documents.js:334-340) is computed first specifically to stop a mention that already resolves to a real document from also spawning a duplicate phantom entity.

**Journal rendering of mentions:** `journalEntryRow(doc, e, ui)` (`src/ui/drawers/index.js:2523-2540`) renders read-only entries via `buildMentionEditorHTML(doc, e.text)` (line 2527) unless `e.isHtml` is true; the edit-mode textarea (line 2526) also round-trips through the same `buildMentionEditorHTML`/`serializeMentionEditor` pair.

**The actual mention→badge resolution — `renderMentionNode(doc, node)`, `src/ui/mentionEditor.js:54-65`:**
```js
function renderMentionNode(doc, node) {
  const { name, page, label } = node;
  const ent = findByName(doc, name);
  const foundDoc = ent ? null : findDocumentTabByTitle(doc, name);
  const display = label || (ent ? ent.name : (foundDoc ? foundDoc.title : name)) || name;
  ...
  if (ent) { navAttrs = `data-open-entity="${escAttr(ent.id)}"`; linked = true; }
  else if (foundDoc &amp;&amp; foundDoc.openable) { navAttrs = `data-doc-open="${escAttr(foundDoc.tabKey)}"...`; linked = true; isDoc = true; }
  return `&lt;span class="mention-link${linked ? ' mention-link-active' : ''}" ...&gt;${escText(display)}&lt;/span&gt;`;
}
```
Resolution is **exactly two candidate sources, checked in this order**: (1) `findByName(doc, name)` over `campaign.entities.items` (`ENTITY_TYPES = ['npc', 'location', 'faction', 'asset', 'lore', 'item', 'conflict', 'lifeform']`, `src/domain/entities.js:45`), (2) `findDocumentTabByTitle(doc, name)` over `campaign.documents.library` + Reference Library docs (`src/domain/documents.js:312-323`). Anything matching neither still renders as a plain (unlinked) span.

**Battlemap/Hexcrawl/Dungeon Crawl maps are NOT in either candidate list today.** They live in entirely separate top-level campaign namespaces, not as entities and not as documents:
- `campaign.battlemaps.maps` (array; `src/domain/battlemaps.js:15-18`)
- `campaign.hexcrawls.maps` (array; `src/domain/hexcrawls.js:24-27`)
- `campaign.dungeonCrawls.maps` (array; `src/domain/dungeonCrawls.js:17-20`)

`'map'`/`'battlemap'`/`'hexcrawl'`/`'dungeoncrawl'` is not in `ENTITY_TYPES`, and no document-registry code (`documents.js`) knows about any of these three namespaces. A Dungeon Crawl room can link out to a real `location` **entity** via a `'dungeoncrawl-location'` entityType (comment at `src/domain/dungeonCrawls.js:121`, a "search existing, or Create New" picker) — but that's the room linking to a Location entity, not the dungeon-crawl map itself being an addressable mention target.

**Conclusion for item 4:** "include the map link with the narrative content" cannot reuse the existing `@[EntityName]`-mention mechanism unmodified today — `findByName`/`linkMentions` (entities.js) and `findDocumentTabByTitle`/`linkDocumentMentions` (documents.js) are the only two resolvers `renderMentionNode` and `addNote`/`editNote` consult, and neither one currently has any knowledge of `campaign.battlemaps`/`campaign.hexcrawls`/`campaign.dungeonCrawls`. Reusing the mechanism verbatim would require either (a) registering maps as a third resolvable source alongside entities/documents (new code in `mentionEditor.js`'s `renderMentionNode` + `session.js`'s `addNote`/`editNote` + a `resolvedMapMentionNames`-style helper mirroring `resolvedDocumentMentionNames`), or (b) representing a map as a genuine entity row so `findByName` already picks it up — neither currently exists.</result>
<usage><subagent_tokens>102821</subagent_tokens><tool_uses>35</tool_uses><duration_ms>152112</duration_ms></usage>
</task-notification>

#### Response

Still waiting on the third research agent (map systems — Battlemap/Hexcrawl/Dungeon Crawl creation UI and entity-picker patterns). I'll finalize the design once it lands.

### 7. Prompt (16:11)

<task-notification>
<task-id>ac6f8b4507388941b</task-id>
<tool-use-id>toolu_012og5rfmLJJq87WEk1HzTXV</tool-use-id>
<output-file>C:\Users\bstep\AppData\Local\Temp\claude\c--Dev-GMAtlas\0771fa83-d8c7-4b77-b425-2c589a4e7649\tasks\ac6f8b4507388941b.output</output-file>
<status>completed</status>
<summary>Agent "Map map/location systems for workflow linking" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result># Research Report: Map/Location Systems in GMAtlas

## 1. Every "map" concept — object shape, CRUD functions, Location linkage

### A. Battlemap — `src/domain/battlemaps.js`
Storage root: `campaign.battlemaps = { maps: [], activeId: null }`.

**Map object shape** (`createBattlemap`, battlemaps.js:41-56):
```js
{
  id,                    // 'bm_' + timestamp36 + random
  name,                  // trimmed, defaults to 'New Map'
  createdAt,             // new Date().toISOString()
  backgroundImageId: null,  // Gallery image id
  gridEnabled: false,
  gridSize: 40,
  icons: [],             // [{id, kind:'annotation'|'token', x, y, iconKey, note, entityId, label}]
}
```
- **No `locationEntityId` on the map object at all.** The only entity-link concept is per-*icon*: a `kind:'token'` icon carries a generic `entityId` (comment at battlemaps.js:1-7 says "a linked Party/NPC entity" — the code itself (`addBattlemapIcon`, line 101) does not restrict entity type, it just stores whatever `entityId` the caller passes). There is no map-level Location field and no reverse-lookup section for Battlemap in the entity detail panel (confirmed — see item below, no `battlemapLinksSection` exists anywhere in `src/ui/drawers/index.js`).
- CRUD/functions: `listBattlemaps`, `getBattlemap`, `getActiveBattlemap`, `createBattlemap(campaign, name)`, `renameBattlemap`, `removeBattlemap`, `setActiveBattlemap(campaign, id)`.

### B. Hexcrawl — `src/domain/hexcrawls.js`
Storage root: `campaign.hexcrawls = { maps: [], activeId: null }`.

**Map object shape** (`createHexMap`, hexcrawls.js:92-99):
```js
{ id, name, createdAt, hexes: {} }   // 'hex_' + timestamp36 + random id prefix
```
- The map object itself has **no `locationEntityId`**. Instead, `locationEntityId` lives on each **hex** (sparse, keyed `"q,r"`), as part of `defaultHex()` (hexcrawls.js:34-69):
```js
{
  geography: null, geoVariant: 0,
  locationEntityId: null,   // &lt;-- per-hex Location link, not per-map
  threats: [null×6], notes: '',
  rivers: [], lake: null, roads: [],
  vertexConflicts: [null×6],  // Conflict entity per vertex, analogous pattern
}
```
  Setters: `setHexLocation(campaign, mapId, q, r, entityId)` / `clearHexLocation(...)` (hexcrawls.js:182-196).
- CRUD/functions: `listHexMaps`, `getHexMap`, `getActiveHexMap`, `createHexMap(campaign, name)`, `renameHexMap`, `deleteHexMap`, `setActiveHexMap(campaign, id)`.
- Because the link lives per-hex rather than per-map, there is **no map-level reverse-lookup** ("which maps point at this Location") the way Dungeon Crawl has — confirmed no `hexcrawlLinksSection` or `data-open-hexcrawl*` exists anywhere (grep across `src/ui` returned zero hits besides Dungeon Crawl's).

### C. Dungeon Crawl — `src/domain/dungeonCrawls.js`
Storage root: `campaign.dungeonCrawls = { maps: [], activeId: null }`.

**Map object shape** (`createDungeonMap`, dungeonCrawls.js:55-80):
```js
{
  id,                 // 'dun_' + timestamp36 + random
  name, createdAt,
  pack: pack || 'dungeon',   // Theme Pack id, data/dungeonCrawlTiles.js
  tiles: {},          // sparse, keyed "x,y", 6x6 grid (DUNGEON_GRID_SIZE)
  locationEntityId: null,  // &lt;-- confirmed: lives directly on the MAP object
  floorGroupId: id,   // self-id for a brand new map; shared across floors of one dungeon
  floorIndex: 0,
}
```
- Link/unlink: `setDungeonMapLocation(campaign, mapId, entityId)` / `clearDungeonMapLocation(campaign, mapId)` (dungeonCrawls.js:126-138).
- **Confirmed reverse-lookup**: `dungeonCrawlLinksSection(doc, e)` in `src/ui/drawers/index.js:1216-1227` — only renders when `e.type === 'location'`, filters `doc.dungeonCrawls.maps` by `m.locationEntityId === e.id`, and renders one `data-open-dungeoncrawl-map="{mapId}"` chip per matching map (correctly plural — a multi-floor dungeon's several floors share one `locationEntityId` via `createDungeonFloorBelowStairs`, dungeonCrawls.js:176-199, which copies the parent's `locationEntityId`/`pack`/`floorGroupId` onto each new floor). It's invoked from the entity detail render at drawers/index.js:477. The click handler lives in `src/ui/shell.js:2467` (`data-open-dungeoncrawl-map`).
- CRUD/functions: `listDungeonMaps`, `getDungeonMap`, `getActiveDungeonMap`, `createDungeonMap(campaign, name, pack)`, `renameDungeonMap`, `deleteDungeonMap`, `setActiveDungeonMap(campaign, id)`, plus `setDungeonMapPack`, `listDungeonFloors`, `floorLabel`, `createDungeonFloorBelowStairs`.

**Summary of item 1's core question**: Your recollection is correct for Dungeon Crawl (map-level `locationEntityId` + `dungeonCrawlLinksSection` reverse lookup, confirmed exact). Hexcrawl has an *analogous* `locationEntityId` concept but scoped to the **hex**, not the map, and has no reverse-lookup UI. Battlemap has **neither** a map-level nor hex/icon-level dedicated Location concept — only a generic token-icon `entityId` with no type restriction and no reverse lookup.

## 2. Ruleset/module gating (5PFH vs Five Leagues) for the three map types

`GATEABLE_MODULES` (`src/core/schema.js:18`):
```js
export const GATEABLE_MODULES = ['colony', 'world-tracker', 'trade', 'battlemap', 'hexcrawl', 'dungeoncrawl', 'graph', 'faction-events'];
```

- **Default Rules Profile** (`defaultRulesProfile`, schema.js:396-449): `moduleEnabled` is built via `GATEABLE_MODULES.reduce(...)` setting every module id (including `battlemap`, `hexcrawl`, `dungeoncrawl`) to `true` uniformly. Its `ruleset.genrePack` defaults to `'sci-fi-generic'` with `gameSystemActivations: { swn:false, fivepfh:true, planetfall:true }` — i.e., this is effectively the implicit "5PFH" default profile, and it enables **all three map modules equally**, no selective map gating.
- **"Five Leagues (Storyboard)" seeded profile** (`fiveLeaguesStoryboardProfile`, `src/domain/rulesProfiles.js:306-320`): sweeps `moduleEnabled` to `false` for **every** `GATEABLE_MODULES` id, then re-enables only `colony` (for the Warband/turn-tracking tab). So in this seeded profile, **`battlemap`, `hexcrawl`, and `dungeoncrawl` are all disabled uniformly** — Hexcrawl is not specially kept on for fantasy/Five Leagues; it's turned off along with Battlemap and Dungeon Crawl, same as every other non-core module. `genrePack: 'fantasy'`, `statRuleset: 'fiveleagues'`.
- **"D&amp;D 5e (Storyboard)" seeded profile** (`dnd5eStoryboardProfile`, rulesProfiles.js:265-281): same all-off `moduleEnabled` sweep, *no* re-enable exception (not even `colony`).
- No per-profile code anywhere singles out `battlemap`, `hexcrawl`, or `dungeoncrawl` individually by id for ruleset-specific defaults — they are always toggled as a uniform set (`GATEABLE_MODULES.reduce(...)`), either all-true (Default) or all-false (the two seeded Storyboard profiles, with `colony` as Five Leagues' sole manual exception). `src/data/genrePacks.js` has zero references to `hexcrawl`/`battlemap`/`dungeoncrawl` (grep returned no matches) — Genre Packs only gate oracle/table content, not these map modules.

**Conclusion for item 2**: There is **no existing convention or gating that ties a specific map type to a specific ruleset.** All three are equally available (or equally disabled) per-profile; a GM toggles each module id independently via `profile.moduleEnabled`, and the two seeded ruleset-named profiles both happen to turn off all three uniformly rather than picking favorites.

## 3. Exact "+ New Map" / map-switcher data-attributes per drawer

All three render functions live in `src/ui/drawers/index.js`; all three attribute-driven handlers live in `src/ui/shell.js`.

**Battlemap** — `battlemap(doc, ui)` (drawers/index.js:5242, tabs block at 5249-5251):
- Switch to existing map: `data-battlemap-select="{mapId}"` (chip/tab button per map)
- Create new map: `data-battlemap-add` (chip button) → shell.js:2077-2081 opens `openInlinePrompt('battlemap-add', {label:'Map name', ...})` → on submit, shell.js:8678-8679: `store.update((d) =&gt; createBattlemap(d, value).campaign)` (note: creating auto-sets `activeId` inside `createBattlemap` itself).
- Also: `data-battlemap-remove="{mapId}"` (delete, with `window.confirm`).

**Hexcrawl** — `hexcrawl(doc, ui)` (drawers/index.js:5910, map-switcher at ~5924-5925):
- Switch: `data-hexcrawl-select="{mapId}"` → shell.js:2317-2320: resets camera/selection state, then `store.update((d) =&gt; setActiveHexMap(d, ...))`.
- Create: `data-hexcrawl-add` → shell.js:2334-2337 opens `openInlinePrompt('hexcrawl-add', {label:'Map name', placeholder:'e.g. The Borderlands', ...})` → commit at shell.js:8680-8682: resets hexcrawl UI state, `store.update((d) =&gt; createHexMap(d, value).campaign)`.
- Also: `data-hexcrawl-rename-open="{id}"`, `data-hexcrawl-remove="{id}"`.

**Dungeon Crawl** — `dungeoncrawl(doc, ui)` (drawers/index.js:5981):
- Switch: a real `&lt;select data-dungeoncrawl-select title="Switch map"&gt;` (drawers/index.js:6034, options from `mapOptions` at line 6031) — **not chip buttons** like the other two (explicitly changed per a direct follow-up request noted in the code comment at shell.js:2371-2373: "Replace the chips showing the maps with a dropdown"). The onChange dispatcher handling this select lives at shell.js:5808 (`t.closest('[data-dungeoncrawl-select]')`).
- Create: `data-dungeoncrawl-add` — appears twice: once as the empty-state CTA (drawers/index.js:5994, when `!maps.length`) and once as the toolbar icon button (drawers/index.js:6042, `title="New Map"`, only when maps already exist). Handler at shell.js:2374-2389 opens `openInlinePrompt('dungeoncrawl-add', { fields: [{key:'name',...}, {key:'pack', type:'select', options: DUNGEON_CRAWL_PACKS...}] })` (two fields: map name + Theme Pack, Pack is only choosable at creation time). Commit at shell.js:8685-8704: creates the map via `createDungeonMap(d, values.name, values.pack || 'dungeon')`, captures `newMapId`, and **immediately opens the entityPicker** scoped to `{entityType:'dungeoncrawl-location', mode:'dungeoncrawl-location', scope:{mapId:newMapId}}` so the GM is offered an existing/new Location link right after naming the map.
- Also: `data-dungeoncrawl-rename-open="{id}"`, `data-dungeoncrawl-remove="{id}"`.
- Location link/unlink (map-level, unique to Dungeon Crawl): `data-dungeoncrawl-location-link="{mapId}"` (drawers/index.js:6051, only shown when unlinked) and `data-dungeoncrawl-location-unlink="{mapId}"` (drawers/index.js:6050, shown with the linked-location chip `data-open-entity="{locationId}"`). Handlers at shell.js:2417-2429.

## 4. The reusable "entity picker" overlay

It is **not a function you call with arguments** — it's a module-scoped mutable state object `entityPicker` (declared `let entityPicker = null;` at `src/ui/shell.js:818`) plus a pure re-render function `renderEntityPickerOverlay()` (shell.js:9509-9768) that reads whatever is currently in that state variable. The real "invocation pattern" every caller follows (e.g. for Hexcrawl's hex-center Location pick, shell.js:2128-2136; Dungeon Crawl's map Location pick, shell.js:2417-2424/8702-8703) is three lines:
```js
entityPicker = { entityType: '&lt;pickerKind&gt;', mode: '&lt;pickerKind&gt;', scope: {...}, query: '' };
renderEntityPickerOverlay();
const inp = root.querySelector('[data-entity-picker-query]');
if (inp) { inp.value = ''; inp.focus(); }
```
- `entityType` is the switch key `renderEntityPickerOverlay` branches on (shell.js:9519 onward) to compute `candidates` (e.g. `'hexcrawl-location'` at 9610-9622 excludes Locations already linked elsewhere on *that* hexcrawl map; `'dungeoncrawl-location'` at 9623-9632 does **not** exclude Locations already linked to other Dungeon Crawl maps, deliberately, since multi-floor dungeons share one Location).
- `scope` is whatever free-form payload the commit handler needs later (e.g. `{mapId, q, r}` for hexcrawl-location; `{mapId}` for dungeoncrawl-location).
- Candidate rows render as `&lt;button data-entity-picker-select="{id}"&gt;`; clicking is handled generically at shell.js:4949-4955, which calls `commitEntityPickerPick(picker, id)` (shell.js:9343-9468) — this is the second switch, on `picker.entityType`, that actually performs the domain write (e.g. `'hexcrawl-location'` → `setHexLocation(d, mapId, q, r, id)` at shell.js:9362; `'dungeoncrawl-location'` → `setDungeonMapLocation(d, mapId, id)` at shell.js:9366).
- "Create New X" is either the **generic** path — `data-entity-picker-create` (shell.js:4966-4972ff), which looks up `entityPickerCreateType(picker)` against the `ENTITY_PICKER_CREATE_TYPE` map (shell.js:9476-9490, e.g. `'dungeoncrawl-location': 'location'`), calls `createEntity(d, {type, name:''})`, then funnels the new id through the exact same `commitEntityPickerPick` — or a **bespoke** create row for pickers that need extra behavior (Hexcrawl's Location picker uses its own `data-hexcrawl-location-create` button instead of the generic one, per the comment at drawers/index.js:9694-9701/shell.js, because it also auto-opens the Entity Editor afterward; `entityPickerCreateType` explicitly returns `null` for `'hexcrawl-location'`, shell.js:9493).
- Unlink rows are per-picker, e.g. `data-hexcrawl-location-unlink` / `data-dungeoncrawl-location-unlink` (both paired visually with their create button via `.entity-picker-row-pair`).

**Implication for a new "pick an existing map" UI**: the identical pattern to reuse would be setting `entityPicker = {entityType:'&lt;new-kind&gt;', scope:{...}, query:''}` + `renderEntityPickerOverlay()`, adding a new branch inside `renderEntityPickerOverlay()`'s candidate-list switch (to list maps instead of entities) and a new branch inside `commitEntityPickerPick` (to call whichever map's `setActive*Map`) — though note `renderEntityPickerOverlay`'s candidate branches currently all call `listEntities(doc, [...])` against Cast entities, not against `listBattlemaps`/`listHexMaps`/`listDungeonMaps`, so a map-picker variant would need new candidate-sourcing logic, not just a new `entityType` string, while still reusing the same overlay markup/open/query/select/create plumbing described above.</result>
<usage><subagent_tokens>105933</subagent_tokens><tool_uses>42</tool_uses><duration_ms>163128</duration_ms></usage>
</task-notification>

#### Response

The Navigator workflow manager is complete, verified, and shipped. Summary of this session's work:

**Built**: A new "Campaign Workflow" block in the Navigator (above Scene Summary/pressure dials) that duplicates the Campaign panel's Turn Step walkthrough for whichever of Colony/Starship/Warband are activated, adding per-step 🔮 oracle links (all ~83 steps hand-tagged), a map picker for location-flavored steps (pick existing or create new Battlemap/Hexcrawl/Dungeon Crawl, GM's choice each time), and a "+ Add to Journal" that logs the step text with a real `@[Map Name]` mention attached. Maps are now a genuine third mention-resolution target (alongside entities and documents) everywhere mentions render, not just here.

**Two real bugs caught and fixed** by the end-to-end headless smoke test (not caught by unit tests alone):
1. A render-timing race — `store.update()` notifies/renders synchronously, so ephemeral map-link state set *after* it was invisible until some unrelated later render. Fixed with explicit `render()` calls.
2. `linkDocumentMentions` had no awareness of maps, so mentioning a just-created map spawned a phantom empty library note that permanently shadowed it. Fixed by giving it a `skip` option, wired through all three call sites (Journal add/edit, context fields).

**Verified**: 737 domain tests passing (5 new, 1 strengthened), clean rebuild, `node --check` on the bundle, and an 11-point real-bundle jsdom smoke test covering the full flow — all scratch test files and throwaway deps (`jsdom`, `fake-indexeddb`) removed afterward. Changelog entry added to `buildInfo.js` (v0.47.0).

Remaining `git status` shows only the intended source changes — nothing was committed, per your workflow.

### 8. Prompt (20:24)

include the Campaign Turn field with the Campaign Workflow addition to Navigator. these should be bundled together wherever deployed.

#### Response

Done. Each Navigator workflow card now shows Campaign Turn bundled with the Turn Step nav in one `.colony-turn-row`, matching the Campaign panel's own layout exactly — same underlying field (`data-colony-field="campaignTurn"` / `data-starship-campaign-turn` / `data-warband-campaign-turn`), same shared `+`/`-` stepper (exported `numStepper` from `drawers/index.js`, not reimplemented), so editing it from either surface updates the identical value — confirmed by a targeted smoke test. 737 tests pass, clean rebuild, nothing left uncommitted besides the intended source changes.

### 9. Prompt (22:43)

The navigation on the tab  bar that moves a panel to the left over the center section of the Storyboard needs to be restored. Moving panels around is needed while the underlying storyboard panels remain the baseline.

#### Response

_(no text reply)_
