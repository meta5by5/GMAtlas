// session.js — orchestration. These take a whole campaign and return a NEW
// campaign, composing the pure domain pieces (context shifts, scene generation,
// oracle rolls) and keeping the timeline + journal in sync. The UI calls these
// through store.update(); they never touch the store or the DOM themselves.

import { applyShift } from './context.js';
import { generateScene, recomposeSceneText, ensureNpcSceneState, NPC_SCENE_FIELD_ORACLE_PATH } from './scenes.js';
import { tablesWithOverrides, rollTable, rollGroup, formatRoll, replaceLastText, pick, getTable, currentTableEntries, updateOracleEntry, oraclePathsWithAnyTag, getOracleTags } from './oracles.js';
import { linkMentions, parseMentions, createEntity, updateEntity, getEntity, LOCATION_SENSORY_ORACLE_PATH, LOCATION_FANTASY_FIELD_ORACLE_PATH } from './entities.js';
import { linkDocumentMentions, parseDocumentMentions, resolvedDocumentMentionNames } from './documents.js';
import { resolvedMapMentionNames } from './mapMentions.js';
import { SUGGESTION_LENSES, findLens, lensLabel, lensOracleCategories } from '../data/suggestionLenses.js';
import { oracleLinkTagsFor, INTENT_ORACLE_TAGS } from '../data/entityFieldOracleLinks.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

function pushTimeline(campaign, crumb) {
  campaign.timeline = campaign.timeline || [];
  campaign.timeline.push({ ...crumb, at: crumb.at || new Date().toISOString() });
  // Keep the breadcrumb bar readable — cap at the most recent 6.
  if (campaign.timeline.length > 6) campaign.timeline = campaign.timeline.slice(-6);
}

// `timeline` ('turn-step' | 'campaign-turn') marks an entry the Timeline
// panel also shows (design/adr/timeline-scope.md); every other entry is
// Journal-only.
function addJournal(campaign, text, source, timeline) {
  campaign.journal = campaign.journal || [];
  campaign.journal.push({
    id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    createdAt: new Date().toISOString(),
    source: source || 'Session',
    text,
    isHtml: false,
    ...(timeline ? { timeline } : {}),
  });
}

/** Generate the next scene, log it, and let consequences nudge the context. */
export function continueStory(campaign, { toJournal = true, genrePack } = {}) {
  const next = clone(campaign);
  const tables = tablesWithOverrides(next.oracles?.overrides, genrePack || next.settings?.genrePack);
  const scene = generateScene(next, tables);

  next.scenes = next.scenes || [];
  next.scenes.push(scene);

  // Consequences gently escalate, mirroring v0.53's applyConsequence.
  const con = String(scene.consequence || '');
  if (/threat|danger|hostil|attack/i.test(con)) next.context.what.threat = Math.min(10, (next.context.what.threat || 0) + 1);
  if (/myster|unknown|hidden|strange/i.test(con)) next.context.what.mystery = Math.min(10, (next.context.what.mystery || 0) + 1);

  pushTimeline(next, { kind: 'scene', label: `Scene ${scene.number}` });
  if (toJournal) addJournal(next, scene.text, 'Scene');
  bumpFactionPacing(next);
  return next;
}

/** "Restart Story" (Advisor's Quick Apply, direct follow-up request) —
 *  starts the NARRATIVE over (WHO/WHERE/WHAT/WHY/HOW context, the scene
 *  log, the Journal, the timeline breadcrumb bar, open Threads,
 *  Foreshadowing, and World State Flags — everything that's specifically
 *  about THIS run of the story) while leaving every entity (NPCs,
 *  Factions, Locations, Assets, Items, Lore) and the progress made on them
 *  (relationships, faction turn state/Faction Events, Conflicts, the
 *  Party, Documents, Battlemaps, Gallery, settings/oracle overrides)
 *  completely untouched — "does not affect entities and any progress they
 *  made; that should happen under New Campaign" is store.newCampaign()'s
 *  job, a full wipe, not this one. Context defaults mirror
 *  defaultCampaign() (schema.js) exactly; duplicated rather than imported
 *  since the domain layer doesn't depend on core/schema.js anywhere else. */
export function restartStory(campaign) {
  const next = clone(campaign);
  next.context = {
    active: 'what',
    who:   { summary: '', entityIds: [] },
    where: { summary: '', entityIds: [], siteDescription: '', surroundings: '' },
    what:  { situation: '', intent: 'Discovery', threat: 2, mystery: 2, resources: 5, reputation: 5, stress: 5 },
    why:   { summary: '', entityIds: [] },
    how:   { summary: 'Exploration', activity: '' },
    encounter: { id: null, name: '', status: 'active', statedCause: '', rootCause: '', causeGapHook: '', thirdPartyCasualty: '', precipitatingIncident: '', deepRootSummary: '', partyLeverage: '', lastDeescalationAttempt: '', gmNotes: '', sessionHooks: [] },
  };
  next.scenes = [];
  next.journal = [];
  next.timeline = [];
  next.story = { acts: [], turns: [] }; // the story's Acts and Campaign Turn records start over with it
  next.threads = [];
  next.foreshadowing = [];
  next.worldFlags = [];
  return next;
}

/** Faction Turn pacing (Living Faction Engine Phase B): each scene
 *  generated is the closest proxy this app has for "a unit of party
 *  activity has passed" — bump the counter `factionTurnEngine.js`'s
 *  `isFactionRoundDue()` compares against `settings.factionPacing.
 *  scenesPerRound`. Purely a nudge (Co-Pilot surfaces it, the GM still
 *  clicks Step/Full Round themselves) — never auto-advances a faction
 *  turn on its own, matching Article II. */
function bumpFactionPacing(campaign) {
  campaign.settings = campaign.settings || {};
  const p = campaign.settings.factionPacing || { scenesPerRound: 3, scenesSinceLastRound: 0 };
  campaign.settings.factionPacing = { ...p, scenesSinceLastRound: (p.scenesSinceLastRound || 0) + 1 };
}

/** "What Happens Next?"'s lens-picker step (docs/adr/0009-situation-engine-
 *  revisited.md, Decision item 3): a small random draw across both the
 *  Discovery and Approach lens lists, offered as chips instead of
 *  immediately generating — picking one calls suggestNextWithLens below.
 *  Not deterministic-count in a way that matters narratively (3-4, same
 *  "not exhaustive" spirit as this app's other small random draws); the GM
 *  can also just re-open the picker for a different draw if none appeal. */
// Which lens ids read as more relevant to a given scene snapshot
// (copilot.js's gatherSceneContext — passed in by the caller, not computed
// here, so this module doesn't need to depend on copilot.js at all) —
// realizes docs/adr/0009's named-but-never-built idea ("surface the active
// faction's fear/need when Activity is Negotiate"), generalized: any
// in-scene faction boosts trade/politics/economics too, any Conflict here
// boosts violence/politics. A lookup, not a formula, same "data over
// mechanism" posture LENS_ORACLE_CATEGORIES above already established.
function boostedLensIdsFor(sceneContext) {
  const ids = new Set();
  if (sceneContext.activity === 'negotiate') { ids.add('negotiation'); ids.add('social-leverage'); }
  if ((sceneContext.conflictsHere || []).length) { ids.add('violence'); ids.add('politics'); }
  if ((sceneContext.factionsHere || []).length) { ids.add('trade'); ids.add('economics'); ids.add('politics'); }
  return ids;
}

/** `sceneContext` (optional — gatherSceneContext(campaign)'s snapshot) is
 *  purely additive: omitted (the existing WHAT-tab "What Happens Next?"
 *  call site), the draw is exactly as pure-random as it always was. Given,
 *  a boosted lens id (boostedLensIdsFor above) gets extra tickets in the
 *  sampling pool instead of a flat one-each — still drawn without
 *  replacement (a `seen` guard, needed now that a lens can appear more
 *  than once in the pool; harmless/never triggered in the unweighted case,
 *  where duplicates are structurally impossible). */
export function drawSuggestionLenses(campaign, { rng = Math.random, count = 4, sceneContext = null } = {}) {
  const boosted = sceneContext ? boostedLensIdsFor(sceneContext) : null;
  const pool = [];
  for (const lens of SUGGESTION_LENSES) {
    const tickets = boosted && boosted.has(lens.id) ? 3 : 1;
    for (let i = 0; i < tickets; i++) pool.push(lens);
  }
  const drawn = [];
  const seen = new Set();
  const n = Math.min(count, SUGGESTION_LENSES.length);
  while (drawn.length < n && pool.length) {
    const idx = Math.floor(rng() * pool.length);
    const lens = pool.splice(idx, 1)[0];
    if (seen.has(lens.id)) continue;
    seen.add(lens.id);
    drawn.push({ ...lens, label: lensLabel(lens, campaign.settings && campaign.settings.genrePack) });
  }
  return drawn;
}

/** Shared random-without-replacement draw, capped to `count`, of every
 *  Oracle table (tablesWithOverrides) carrying ANY of `tags` — the common
 *  core behind every "suggest oracles for X" trigger in this app (WHAT's
 *  Intent+Latest-Scene draw and WHERE's Regional-faction-activity draw,
 *  below). Returns an array of table paths (e.g. `['Mysteries & Coverups',
 *  'Discovery']`) — the same shape rollOracle/oraclePathsWithAnyTag
 *  already use, so the UI can roll one directly. */
function drawOraclesForTags(campaign, tags, { rng = Math.random, count = 6 } = {}) {
  const tables = tablesWithOverrides(campaign.oracles?.overrides, campaign.settings?.genrePack);
  const pool = oraclePathsWithAnyTag(campaign, tables, tags);
  const copy = pool.slice();
  const drawn = [];
  const n = Math.min(count, copy.length);
  while (drawn.length < n && copy.length) {
    const idx = Math.floor(rng() * copy.length);
    drawn.push(copy.splice(idx, 1)[0]);
  }
  return drawn;
}

// Scene Details' own oracle-tag-linked fields, in a fixed priority order —
// matches shell.js's SUGGEST_ORACLES_SCENE_FIELDS exactly. Some of these
// share a tag (clue/complication/consequence all carry 'discovery'), so a
// drawn table can't always be traced to the ONE field that caused it to be
// drawn; the priority order is the tie-break for targetSceneFieldForPath
// below, not a claim about provenance.
const SCENE_ORACLE_FIELDS = ['opening', 'driver', 'clue', 'complication', 'consequence'];

/** Which Scene Details field (if any) a drawn table path is a good fit
 *  for — every Advisor oracle suggestion must map to a real Composer field
 *  or fall back to the Journal (direct follow-up request), so this is what
 *  the checkmark's eventual destination is decided by. A path fits a field
 *  if it carries any of that field's own oracleLinkTagsFor('scene', field)
 *  tags — the same locked vocabulary the field's own 🔮 icon uses. Returns
 *  null (-> Journal) when no field's tags match at all (e.g. WHERE's
 *  #faction/#agenda draw, which has no Scene Details field to land in). */
function targetSceneFieldForPath(campaign, path) {
  const pathTags = new Set((getOracleTags(campaign, path) || []).map((t) => t.toLowerCase()));
  if (!pathTags.size) return null;
  for (const field of SCENE_ORACLE_FIELDS) {
    const fieldTags = oracleLinkTagsFor('scene', field) || [];
    if (fieldTags.some((t) => pathTags.has(t.toLowerCase()))) return field;
  }
  return null;
}

/** "Suggest oracles" (WHAT, direct follow-up request: "a list of oracles
 *  ... customized from the Intent and the Latest Scene"). Reuses the same
 *  tag-based linking ADR 0016 already established for field 🔮 icons —
 *  INTENT_ORACLE_TAGS maps the current Intent to a few of that same locked
 *  tag vocabulary, and oracleLinkTagsFor('scene', field) contributes more
 *  for every Scene Details field that's actually populated right now
 *  (opening/driver/clue/complication/consequence — the same five fields
 *  that already carry a scene.<field> tag entry) — no separate content or
 *  NLP-guessing needed, just the field links already in place. Pure/
 *  deterministic given `rng`; the UI recomputes this on demand (the
 *  "Suggest oracles" click) and again automatically whenever Intent or a
 *  Scene Details field actually changes, so it's never stale — never on
 *  every unrelated render. Each drawn item now carries its own `target`
 *  (direct follow-up request: "each must map to one of the fields under
 *  Latest: Scene... if a field is not mapped... add as an entry to
 *  Journal") — the Advisor checkmark reads this per-chip instead of one
 *  fixed destination for the whole batch. */
export function drawSuggestedOracles(campaign, opts = {}) {
  const tags = new Set(INTENT_ORACLE_TAGS[campaign.context?.what?.intent] || []);
  const scenes = campaign.scenes || [];
  const scene = scenes[scenes.length - 1];
  if (scene) {
    for (const field of SCENE_ORACLE_FIELDS) {
      if (scene[field]) (oracleLinkTagsFor('scene', field) || []).forEach((t) => tags.add(t));
    }
  }
  const paths = drawOraclesForTags(campaign, [...tags], opts);
  return paths.map((path) => ({ path, target: targetSceneFieldForPath(campaign, path) }));
}

/** WHERE's "Regional faction activity" 💡 (Location details' per-entity
 *  dropdown, direct follow-up request) — a fixed #faction/#agenda draw,
 *  same shared mechanism as drawSuggestedOracles above but with no
 *  Intent/Scene-Details dependency, since this is scoped to "how are
 *  factions operating here" specifically, not the whole current scene.
 *  #faction/#agenda never overlap a Scene Details field's own tags, so
 *  every item's target naturally resolves to null (-> Journal) — same
 *  effective behavior as before, just expressed through the same per-item
 *  target mechanism drawSuggestedOracles uses instead of a special case. */
export function drawFactionActivityOracles(campaign, opts = {}) {
  const paths = drawOraclesForTags(campaign, ['faction', 'agenda'], opts);
  return paths.map((path) => ({ path, target: targetSceneFieldForPath(campaign, path) }));
}

/** The Advisor's "If nothing changes…" card (direct follow-up request:
 *  "there should always be relevant oracle selections... displayed in each
 *  section of the Advisor, such as 'suggested Oracles' and 'if nothing
 *  changes'") — reuses the exact same tag-linked draw mechanism, keyed off
 *  Latest Scene's own "Likely consequence" field tags (oracleLinkTagsFor
 *  ('scene', 'consequence')), the same field a GM would naturally record
 *  what happens if the party doesn't act. */
export function drawConsequenceOracles(campaign, opts = {}) {
  return drawOraclesForTags(campaign, oracleLinkTagsFor('scene', 'consequence') || [], opts);
}

/** "What Happens Next?", lens-filtered — this is Continue Story's own
 *  generateScene(), just handed the chosen lens's mapped Oracle categories
 *  so its Driver line pulls from THAT lens's content instead of the
 *  generic Plot Engine > Scene Driver a lens-less Continue Story always
 *  uses (see scenes.js's generateScene for exactly what changes). Continue
 *  Story itself (the other button) is completely untouched by this —
 *  same no-input, immediate-generation behavior as before this ADR. Falls
 *  back to ordinary (lens-less) behavior for an unrecognized lensId,
 *  rather than erroring. */
export function suggestNextWithLens(campaign, lensId, { toJournal = true, rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const lens = findLens(lensId);
  const activeGenre = genrePack || next.settings?.genrePack;
  const tables = tablesWithOverrides(next.oracles?.overrides, activeGenre);
  const scene = generateScene(next, tables, rng, lens ? lensOracleCategories(lensId, activeGenre) : []);

  next.scenes = next.scenes || [];
  next.scenes.push(scene);

  const con = String(scene.consequence || '');
  if (/threat|danger|hostil|attack/i.test(con)) next.context.what.threat = Math.min(10, (next.context.what.threat || 0) + 1);
  if (/myster|unknown|hidden|strange/i.test(con)) next.context.what.mystery = Math.min(10, (next.context.what.mystery || 0) + 1);

  pushTimeline(next, { kind: 'scene', label: `Scene ${scene.number}` });
  const text = lens ? `${scene.text}\n\nLens: ${lensLabel(lens, activeGenre)}` : scene.text;
  if (toJournal) addJournal(next, text, 'Scene');
  bumpFactionPacing(next);
  return next;
}

/** What Happens Next? as text only (the Navigator, direct request,
 *  2026-12-31): the scene a lens would suggest, with the lens named, without
 *  adding the scene or touching the campaign. */
export function lensSuggestionText(campaign, lensId, { rng = Math.random, genrePack } = {}) {
  const lens = findLens(lensId);
  const activeGenre = genrePack || (campaign.settings && campaign.settings.genrePack);
  const tables = tablesWithOverrides(campaign.oracles && campaign.oracles.overrides, activeGenre);
  const scene = generateScene(clone(campaign), tables, rng, lens ? lensOracleCategories(lensId, activeGenre) : []);
  return lens ? `${scene.text}\n\nLens: ${lensLabel(lens, activeGenre)}` : scene.text;
}

// Reveal Clue/Complicate/Reward's own SHIFTS reducers (context.js) fall
// back to one FIXED sentence whenever called with no payload — that
// fallback exists so `applyShift` still produces a sensible note if
// nothing else supplies one, but it was never meant to be the only
// possible text (real user report: Quick Apply always producing the
// identical line). `context.js` stays a pure, oracle-free module by
// design (it takes a bare `context`, not a whole `campaign`, so it has no
// `campaign.oracles.overrides`/genre-pack to read) — so the variety is
// generated HERE instead, where the full campaign is already in hand, and
// passed down as an explicit `payload`, the exact same mechanism the
// shift-prompt chips (Introduce NPC, Set Objective, ...) already use to
// override the fixed fallback. A genre pack without these tables (only
// 'hostile' has them so far) degrades gracefully to the original fixed
// line, same posture as every other genre-pack-specific gap in this app.
const SHIFT_ORACLE_DEFAULT = {
  'Reveal Clue': { path: ['Miscellaneous', 'Story Clue'], wrap: (v) => `A clue surfaces: ${v}.` },
  'Complicate': { path: ['Miscellaneous', 'Story Complication'], wrap: (v) => `${v.charAt(0).toUpperCase()}${v.slice(1)}.` },
  'Reward': { path: ['Missions', 'Reward'], wrap: (v) => `The party gains ${v}.` },
};

function defaultShiftPayload(campaign, shiftName, rng, genrePack) {
  const cfg = SHIFT_ORACLE_DEFAULT[shiftName];
  if (!cfg) return undefined;
  const tables = tablesWithOverrides(campaign.oracles && campaign.oracles.overrides, genrePack || (campaign.settings && campaign.settings.genrePack));
  const entries = getTable(tables, ...cfg.path);
  return Array.isArray(entries) && entries.length ? cfg.wrap(pick(entries, rng)) : undefined;
}

/** Apply a named "Shift Story" action and record it on the timeline. An
 *  explicit `payload` (from a shift-prompt chip's typed text) always wins;
 *  otherwise Reveal Clue/Complicate/Reward roll a real oracle entry
 *  (see defaultShiftPayload above) instead of always reusing their one
 *  fixed fallback sentence — every other shift is unaffected. */
export function applyStoryShift(campaign, shiftName, payload, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const resolvedPayload = payload || defaultShiftPayload(next, shiftName, rng, genrePack);
  const { context, event } = applyShift(next.context, shiftName, resolvedPayload);
  next.context = context;
  if (event) pushTimeline(next, { kind: 'shift', label: event.label });
  return next;
}

/** A story shift from the Navigator (direct request, 2026-12-31): what it
 *  says (the clue, complication or reward) goes to Encounter `encId`'s
 *  Encounter Notes as well as WHAT's Situation; what it does to the dials
 *  and pacing still happens. A shift with nothing to say adds its label.
 *  Just applyStoryShift when there is no such Encounter. */
export function applyStoryShiftToNotes(campaign, shiftName, encId, opts = {}) {
  const what = (campaign.context && campaign.context.what) || {};
  const before = String(what.situation || '');
  let next = applyStoryShift(campaign, shiftName, undefined, opts);
  const e = getEntity(next, encId);
  if (!e || e.type !== 'conflict') return next;
  const after = String((next.context.what && next.context.what.situation) || '');
  const base = before.trim();
  const added = after !== before && after.startsWith(base) ? after.slice(base.length).replace(/^\s*•\s*/, '').trim() : '';
  const tl = next.timeline || [];
  const label = tl.length > (campaign.timeline || []).length ? String(tl[tl.length - 1].label || '') : '';
  const note = added ? `${shiftName}: ${added}` : label;
  if (!note) return next;
  const now = String(e.journalNotes || '').replace(/\s+$/, '');
  return updateEntity(next, encId, { journalNotes: now ? `${now}\n\n${note}` : note });
}

/** Roll an oracle table (path array) and append the result to the journal.
 *  `index`/`indexes` optionally force the pick (see rollTable/rollGroup's
 *  own comments) — src/ui/shell.js's 3D dice integration resolves a real
 *  die roll BEFORE calling this (rollOracle itself runs synchronously
 *  inside store.update, so it can't await dice-box directly) and passes
 *  the result in here; omitted, rolls against Math.random as always. */
export function rollOracle(campaign, path, { group = false, toJournal = true, index, indexes, genrePack } = {}) {
  const next = clone(campaign);
  // Real bug, found building the fantasy Location fields — see
  // oracles.js's currentTableEntries doc comment for the full story.
  // `genrePack`, when given (shell.js's call sites pass store.get().
  // settings.genrePack — the active-profile-overlaid value), overrides
  // the raw document's own stale settings.genrePack.
  const tables = tablesWithOverrides(next.oracles?.overrides, genrePack || next.settings?.genrePack);
  const roll = group ? rollGroup(tables, path, Math.random, { indexes }) : rollTable(tables, path, Math.random, { index });
  const text = formatRoll(roll);

  // Track usage (drives Co-Pilot suggestions later).
  next.oracles = next.oracles || { overrides: {}, usage: {} };
  next.oracles.usage = next.oracles.usage || {};
  const top = path[0];
  if (top) next.oracles.usage[top] = (next.oracles.usage[top] || 0) + 1;

  let journalId = null;
  if (toJournal) {
    addJournal(next, text, 'Oracle');
    journalId = next.journal[next.journal.length - 1].id;
  }
  return { campaign: next, roll, text, journalId };
}

/** A revised oracle pick put into the Journal entry the roll wrote: the
 *  entry's last copy of `oldText` becomes `newText`. Returns the campaign
 *  unchanged (same object) when the entry is gone or no longer holds the
 *  old text. */
export function reviseOracleJournalEntry(campaign, journalId, oldText, newText) {
  const i = (campaign.journal || []).findIndex((e) => e.id === journalId);
  if (i < 0) return campaign;
  const entry = campaign.journal[i];
  const text = replaceLastText(entry.text, oldText, newText);
  if (text === entry.text) return campaign;
  const next = clone(campaign);
  next.journal[i] = { ...next.journal[i], text };
  return next;
}

/** One line for a roll that filled a field rather than going through
 *  rollOracle — "Sir Corvane — Disposition: wary" — so it still says what
 *  was rolled once it's copied to the Scene Summary away from that field. */
export function formatFieldRoll(path, value, ownerName = '') {
  return `${ownerName ? `${ownerName} — ` : ''}${path[path.length - 1]}: ${value}`;
}

/** Add a free-form journal note. @mentions auto-create/link entities.
 *  `opts.timeline` ('turn-step' | 'campaign-turn') also puts it on the
 *  Timeline. */
export function addNote(campaign, text, source = 'Note', { timeline } = {}) {
  let next = clone(campaign);
  addJournal(next, text, source, timeline);
  // A mention that already resolves to a real document (uploaded or
  // Reference Library — e.g. @[Title#12] from the "which page?" prompt)
  // or a real Battlemap/Hexcrawl/Dungeon Crawl map (Navigator workflow
  // manager's own "include the map link with the narrative content")
  // must never also spawn a same-named phantom entity; linkMentions has no
  // idea the document library or any map namespace exists, so both are
  // computed first and passed in to exclude them explicitly.
  const docNames = resolvedDocumentMentionNames(next, text);
  const mapNames = resolvedMapMentionNames(next, text);
  if (parseMentions(text).length) next = linkMentions(next, text, { skip: new Set([...docNames, ...mapNames]) });
  if (parseDocumentMentions(text).length) next = linkDocumentMentions(next, text, { skip: mapNames });
  return next;
}

/** The Journal compose box's unsent text, kept on the campaign so it
 *  survives a closed window. Unchanged text returns the input as-is, so a
 *  blur that changed nothing never writes. */
export function setJournalDraft(campaign, text) {
  const value = String(text || '');
  if ((campaign.journalDraft || '') === value) return campaign;
  const next = clone(campaign);
  next.journalDraft = value;
  return next;
}

/** Submits the compose box: adds `text` as a journal note (same as
 *  addNote) and clears the saved draft in the same write. Blank text
 *  changes nothing. */
export function submitJournalDraft(campaign, text, source = 'Note') {
  const value = String(text || '').trim();
  if (!value) return campaign;
  const next = addNote(campaign, value, source);
  next.journalDraft = '';
  return next;
}

/** Edit an existing journal entry's text in place (the "USER CHANGES" batch's
 *  Journal edit icon) — same @mention (re)linking addNote already does, so an
 *  edit that adds a brand-new @Name still creates/links it, not just the
 *  original creation. No-ops if the entry no longer exists. */
export function editNote(campaign, id, text) {
  let next = clone(campaign);
  const entry = (next.journal || []).find((j) => j.id === id);
  if (!entry) return next;
  entry.text = text;
  const docNames = resolvedDocumentMentionNames(next, text);
  const mapNames = resolvedMapMentionNames(next, text);
  if (parseMentions(text).length) next = linkMentions(next, text, { skip: new Set([...docNames, ...mapNames]) });
  if (parseDocumentMentions(text).length) next = linkDocumentMentions(next, text, { skip: mapNames });
  return next;
}

/** File a dice-roll result (e.g. a statblock double-click-to-roll) to the journal. */
export function logRoll(campaign, text, source = 'Roll') {
  const next = clone(campaign);
  addJournal(next, text, source);
  return next;
}

/** Is a dice roll's result written to the Journal? The dice roller's Log
 *  checkbox (settings.logDiceRolls); on unless turned off. */
export function isLoggingDiceRolls(campaign) {
  return !(campaign && campaign.settings && campaign.settings.logDiceRolls === false);
}

export function setLogDiceRolls(campaign, on) {
  const next = clone(campaign);
  next.settings = { ...(next.settings || {}), logDiceRolls: !!on };
  return next;
}

/** logRoll for a dice roll: does nothing while Log is off. */
export function logDiceRoll(campaign, text, source = 'Roll') {
  return isLoggingDiceRolls(campaign) ? logRoll(campaign, text, source) : campaign;
}

/** Patch a single context question's fields (from inline editing). */
export function patchContext(campaign, key, patch) {
  const next = clone(campaign);
  next.context[key] = { ...next.context[key], ...patch };
  return next;
}

/** Append entityId to context[key].entityIds (deduped) — the WHERE tab's
 *  tag-filter → pick-a-candidate flow (the "USER CHANGES" batch) is this
 *  mechanism's first real user; written generically (keyed by `key`, same
 *  shape entities.js's addEntityTag already uses) so WHO/WHY could reuse it
 *  later without a second near-identical mutator. */
export function addContextEntity(campaign, key, entityId) {
  const next = clone(campaign);
  const ctx = next.context[key] || (next.context[key] = {});
  if (!Array.isArray(ctx.entityIds)) ctx.entityIds = [];
  if (!ctx.entityIds.includes(entityId)) ctx.entityIds.push(entityId);
  return next;
}

export function removeContextEntity(campaign, key, entityId) {
  const next = clone(campaign);
  const ctx = next.context[key];
  if (ctx && Array.isArray(ctx.entityIds)) ctx.entityIds = ctx.entityIds.filter((id) => id !== entityId);
  return next;
}

/** Edits one of the Latest Scene's split fields (opening/driver/clue/
 *  complication/consequence — the "USER CHANGES" batch's Scene-splitting
 *  ask) and
 *  recomposes `text` from the scene's now-current field values, so the
 *  combined view stays a live, correct derivation instead of a second,
 *  independently-editable copy. No-ops if the scene no longer exists (the
 *  array only ever grows, so this is mostly a defensive guard). */
export function updateSceneField(campaign, sceneId, field, value) {
  const next = clone(campaign);
  const scene = (next.scenes || []).find((s) => s.id === sceneId);
  if (!scene) return next;
  scene[field] = value;
  scene.text = recomposeSceneText(scene);
  return next;
}

// --- Scene NPC fields + Location sensory fields (docs/adr/0041 Phase
// 13b/13a): "oracles that autopopulate details... then remembered and
// applied to subsequent suggestions" — the roll/edit pair below is the
// one mechanism both features share. Rolling picks a real entry from the
// relevant oracle table (scenes.js's NPC_SCENE_FIELD_ORACLE_PATH /
// entities.js's LOCATION_SENSORY_ORACLE_PATH) and remembers exactly which
// table+index it came from; editing afterward writes that SAME index back
// through oracles.js's updateOracleEntry — the already-proven "an edited
// table entry becomes its new default" mechanism (docs/adr/0031) — so the
// same roll produces the GM's own phrasing from then on, campaign-wide,
// not just for this one NPC/location. A hand-typed value that was never
// rolled has no source to write back to, so it's just a plain field edit,
// same as any other. This mirrors generateNpc/deepenNpc's existing
// "roll from oracles.js, then patch via entities.js" shape — the only
// reason it lives here instead of scenes.js/entities.js directly is that,
// like those two, it composes across domain modules. ---

/** Roll one of an NPC's scene-scoped fields (Disposition/Motivation/
 *  Threat Rank/Challenges/Opportunities) from its mapped oracle table.
 *  No-ops (returns campaign unchanged) if the scene doesn't exist, `field`
 *  isn't one of the five, or the mapped table has no entries (e.g. a
 *  non-default genre pack that hasn't authored these tables yet). */
export function rollNpcSceneField(campaign, sceneId, npcId, field, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const scene = (next.scenes || []).find((s) => s.id === sceneId);
  const path = NPC_SCENE_FIELD_ORACLE_PATH[field];
  if (!scene || !path) return next;
  const entries = currentTableEntries(next, path, genrePack);
  if (!entries.length) return next;
  const index = Math.floor(rng() * entries.length);
  const state = ensureNpcSceneState(scene, npcId);
  state[field] = { value: entries[index], sourcePath: path, sourceIndex: index };
  return next;
}

/** Edit an NPC's scene-scoped field directly. If the current value came
 *  from a roll (rollNpcSceneField above), the new text is ALSO written
 *  back to that exact oracle table entry (oracles.js's updateOracleEntry)
 *  — the "remembered, applied to subsequent suggestions" half. A value
 *  that was typed by hand (never rolled) just updates in place. */
export function editNpcSceneField(campaign, sceneId, npcId, field, value) {
  let next = clone(campaign);
  const scene = (next.scenes || []).find((s) => s.id === sceneId);
  if (!scene || !NPC_SCENE_FIELD_ORACLE_PATH[field]) return next;
  const state = ensureNpcSceneState(scene, npcId);
  const clean = String(value || '');
  const prior = state[field];
  state[field] = { value: clean, sourcePath: prior.sourcePath, sourceIndex: prior.sourceIndex };
  if (prior.sourcePath && prior.sourceIndex != null) next = updateOracleEntry(next, prior.sourcePath, prior.sourceIndex, clean);
  return next;
}

/** Roll one of a Location's sensory fields (Sights/Smells/Sounds) from its
 *  mapped oracle table — same shape as rollNpcSceneField above, just
 *  targeting a permanent entity field (entities.js's `sensorySource` side-
 *  channel) instead of scene-scoped state. No-ops on a missing/non-
 *  location entity, an unmapped field, or an empty table. */
export function rollLocationSensoryField(campaign, locationId, field, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const e = getEntity(next, locationId);
  const path = LOCATION_SENSORY_ORACLE_PATH[field];
  if (!e || e.type !== 'location' || !path) return next;
  const entries = currentTableEntries(next, path, genrePack);
  if (!entries.length) return next;
  const index = Math.floor(rng() * entries.length);
  e[field] = entries[index];
  if (!e.sensorySource || typeof e.sensorySource !== 'object') e.sensorySource = { sights: null, smells: null, sounds: null };
  e.sensorySource[field] = { path, index };
  return next;
}

// WHERE's Site Description/Immediate Surroundings each map to exactly ONE
// dedicated table — same "one field, one table" shape
// LOCATION_SENSORY_ORACLE_PATH (entities.js) uses for a Location's Sights/
// Smells/Sounds, just for context.where instead of an entity.
export const WHERE_DETAIL_ORACLE_PATH = {
  siteDescription: ['Location Themes', 'Site Type'],
  surroundings: ['Location Themes', 'Immediate Surroundings'],
};

/** Roll WHERE's Site Description/Immediate Surroundings from its mapped
 *  oracle table and REPLACE the field outright (direct follow-up
 *  correction — the 🔮 icon used to just jump to the Oracle drawer to
 *  browse; "the value is not added to the... text box" — it now rolls and
 *  fills, same immediate-replace convention rollLocationSensoryField above
 *  already uses for a short single-phrase field). No-ops on an unknown
 *  field or an empty table. */
export function rollWhereDetailField(campaign, field, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const path = WHERE_DETAIL_ORACLE_PATH[field];
  if (!path) return next;
  const entries = currentTableEntries(next, path, genrePack);
  if (!entries.length) return next;
  const index = Math.floor(rng() * entries.length);
  next.context.where[field] = entries[index];
  return next;
}

/** Edit a Location's sensory field directly — writes back to the sourcing
 *  oracle table entry if the current value came from a roll, same
 *  "remembered" mechanism as editNpcSceneField above. */
export function editLocationSensoryField(campaign, locationId, field, value) {
  let next = clone(campaign);
  const e = getEntity(next, locationId);
  if (!e || e.type !== 'location' || !LOCATION_SENSORY_ORACLE_PATH[field]) return next;
  const clean = String(value || '');
  e[field] = clean;
  const source = e.sensorySource && e.sensorySource[field];
  if (source && source.path && source.index != null) next = updateOracleEntry(next, source.path, source.index, clean);
  return next;
}

/** Roll one of a fantasy Location's 9 oracle-mapped descriptor fields
 *  (entities.js's LOCATION_FANTASY_FIELD_ORACLE_PATH — Settlement Type,
 *  Notable Feature, Authority, Current Trouble, Current Project, Local
 *  Color, Trade & Resources, Realm Type, Danger) from its own mapped
 *  table — same shape as rollLocationSensoryField above, just a sibling
 *  map/side-channel (fantasyFieldSource) rather than extending that one,
 *  since these are a genre-specific set (drawers/index.js's
 *  fantasyLocationFieldsSection only renders them under the fantasy
 *  genre pack) rather than every Location's own always-on sensory
 *  flavor. No-ops on a missing/non-location entity, an unmapped field,
 *  or an empty table (currentTableEntries already resolves against
 *  whichever genre pack is actually active, so an unrelated pack simply
 *  has nothing to roll rather than this throwing). */
export function rollLocationFantasyField(campaign, locationId, field, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const e = getEntity(next, locationId);
  const path = LOCATION_FANTASY_FIELD_ORACLE_PATH[field];
  if (!e || e.type !== 'location' || !path) return next;
  const entries = currentTableEntries(next, path, genrePack);
  if (!entries.length) return next;
  const index = Math.floor(rng() * entries.length);
  e[field] = entries[index];
  if (!e.fantasyFieldSource || typeof e.fantasyFieldSource !== 'object') {
    e.fantasyFieldSource = Object.fromEntries(Object.keys(LOCATION_FANTASY_FIELD_ORACLE_PATH).map((k) => [k, null]));
  }
  e.fantasyFieldSource[field] = { path, index };
  return next;
}

/** Edit one of a Location's fantasy descriptor fields directly — writes
 *  back to the sourcing oracle table entry if the current value came
 *  from a roll, same "remembered" mechanism as editLocationSensoryField
 *  above. */
export function editLocationFantasyField(campaign, locationId, field, value) {
  let next = clone(campaign);
  const e = getEntity(next, locationId);
  if (!e || e.type !== 'location' || !LOCATION_FANTASY_FIELD_ORACLE_PATH[field]) return next;
  const clean = String(value || '');
  e[field] = clean;
  const source = e.fantasyFieldSource && e.fantasyFieldSource[field];
  if (source && source.path && source.index != null) next = updateOracleEntry(next, source.path, source.index, clean);
  return next;
}

/** Roll the Characters oracle chain (Role → Goal → Revealed Aspect →
 *  Disposition → Name — Starforged's Character oracle pattern, rulebook
 *  pp.170-175) and create an NPC entity from the result in one action, the
 *  "Generate NPC" button (Phase 8). Pure/RNG-injectable like every other
 *  roll here; only tests pass a seeded rng. `overview` (shared) gets the
 *  role/disposition/first-look composite; `revealed` (GM-only) gets the
 *  rolled Revealed Aspect, matching the field's existing purpose. */
export function generateNpc(campaign, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const tables = tablesWithOverrides(next.oracles?.overrides, genrePack || next.settings?.genrePack);
  const chars = (tables && tables.Characters) || {};
  const roll = (key) => (Array.isArray(chars[key]) && chars[key].length ? pick(chars[key], rng) : '');

  const name = roll('Name') || 'Unnamed';
  const role = roll('Role');
  const goal = roll('Goal');
  const aspect = roll('Revealed Aspect');
  const disposition = roll('Disposition');
  const firstLook = roll('First Look');
  const overview = [
    role, disposition && `Disposition: ${disposition}.`,
    firstLook && `First impression: ${firstLook}.`, goal && `Goal: ${goal}.`,
  ].filter(Boolean).join(' ');

  const created = createEntity(next, { type: 'npc', name });
  const withFields = updateEntity(created.campaign, created.id, { overview, revealed: aspect });
  addJournal(withFields, `Generated NPC: ${name}${overview ? ' — ' + overview : ''}`, 'Oracle');
  return { campaign: withFields, id: created.id };
}

/** "Deepening NPCs" (2026-07-06, docs/adr/0011-swn-cwn-content.md): unlike
 *  generateNpc (which builds a brand-new NPC from scratch), this rolls a
 *  Stereotype/Want/Complication for an EXISTING npc entity and appends the
 *  result to its Overview — a quick-prep pass a GM can run on any Cast
 *  member who's outgrown their first-draft description, the same "roll a
 *  few tables, append what they add" shape generateNpc already uses, just
 *  aimed at an entity that already exists instead of a new one. No-op
 *  (added: null) on a missing entity, a non-npc entity, or if none of the
 *  three tables have any entries. */
export function deepenNpc(campaign, entityId, { rng = Math.random, genrePack } = {}) {
  const next = clone(campaign);
  const entity = getEntity(next, entityId);
  if (!entity || entity.type !== 'npc') return { campaign: next, added: null };
  const tables = tablesWithOverrides(next.oracles?.overrides, genrePack || next.settings?.genrePack);
  const chars = (tables && tables.Characters) || {};
  const roll = (key) => (Array.isArray(chars[key]) && chars[key].length ? pick(chars[key], rng) : '');
  const stereotype = roll('Stereotype');
  const want = roll('Want');
  const complication = roll('Complication');
  // Stereotype is a character-concept beat, not a secret, so it stays in the
  // shared Overview as before; Want and Complication are GM-facing hooks
  // (what they're really after, what's in the way) that read more like
  // secrets than public knowledge, so they append to `revealed` instead
  // (docs/adr/next-request.md, 2026-07-06) — the same field generateNpc's
  // "Revealed Aspect" roll already populates.
  const overviewLine = stereotype && `Stereotype: ${stereotype}.`;
  const revealedLines = [
    want && `Right now, wants: ${want}.`,
    complication && `Complication: ${complication}.`,
  ].filter(Boolean);
  const lines = [overviewLine, ...revealedLines].filter(Boolean);
  if (!lines.length) return { campaign: next, added: null };
  const addition = lines.join(' ');
  const patch = {};
  if (overviewLine) patch.overview = [entity.overview, overviewLine].filter(Boolean).join(' ');
  if (revealedLines.length) patch.revealed = [entity.revealed, revealedLines.join(' ')].filter(Boolean).join(' ');
  const withFields = updateEntity(next, entityId, patch);
  addJournal(withFields, `Deepened ${entity.name || 'NPC'}: ${addition}`, 'Oracle');
  return { campaign: withFields, added: addition };
}

/** Edit a free-text context field and auto-link any @mentions it contains.
 *  Mentions default to a type that fits the field: WHERE → location,
 *  WHO → npc, otherwise npc (reclassify in one click in the inspector). */
export function editContextText(campaign, key, field, value) {
  let next = patchContext(campaign, key, { [field]: value });
  const docNames = resolvedDocumentMentionNames(next, value);
  const mapNames = resolvedMapMentionNames(next, value);
  if (parseMentions(value).length) {
    const createType = key === 'where' ? 'location' : 'npc';
    next = linkMentions(next, value, { createType, skip: new Set([...docNames, ...mapNames]) });
  }
  if (parseDocumentMentions(value).length) next = linkDocumentMentions(next, value, { skip: mapNames });
  return next;
}
