// storyStructure.js — how a campaign's story is told
// (design/adr/story-structure.md): Acts and Scenes, or Campaign Turns and
// Turn Steps for games with a turn workflow (5PFH, Five Leagues,
// Planetfall). Stamps play (Encounters, scenes, logged turn steps) with the
// act or step it happened in, and groups the Timeline by that structure.
//
// Pure functions only. No DOM, no storage. Reads that need the game-system
// profile or the turn-step lists (storyMode, storyRefNow, upcomingTurnSteps)
// take the overlaid document store.get() returns, not a raw update() draft.

import { getEntity, createEntity } from './entities.js';
import { getCurrentTurnStep, advanceTurnStep } from './turnSteps.js';
import { getColonyFields } from './colony.js';
import { campaignHistory } from './factionChanges.js';
import { campaignTimeline } from './encounters.js';
import { isTurnStepSystemActive } from '../data/rulesConstitution.js';
import { TURN_WORKFLOWS, THREE_ACT_TEMPLATE, EXTRA_ACT, STORY_OPENING } from '../data/storyStructures.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const newId = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// --- which structure --------------------------------------------------------

/** The turn workflows in use, in TURN_WORKFLOWS order, each with a step. */
export function activeTurnWorkflows(campaign) {
  if (!campaign) return [];
  return TURN_WORKFLOWS.filter((w) => {
    try { return isTurnStepSystemActive(campaign, w.system) && !!getCurrentTurnStep(campaign, w.slot); } catch { return false; }
  });
}

/** 'turns' or 'acts'. settings.storyStructure overrides 'auto'; 'turns'
 *  needs a workflow in use and falls back to 'acts' without one. */
export function storyMode(campaign) {
  const choice = (campaign && campaign.settings && campaign.settings.storyStructure) || 'auto';
  const hasTurns = activeTurnWorkflows(campaign).length > 0;
  if (choice === 'acts') return 'acts';
  return hasTurns ? 'turns' : 'acts';
}

/** The campaign's Campaign Turn number on one workflow slot. */
export function campaignTurnFor(campaign, slot) {
  const n = slot === 'colony' ? getColonyFields(campaign).campaignTurn
    : slot === 'starship' ? campaign && campaign.party && campaign.party.starshipCampaignTurn
      : slot === 'warband' ? campaign && campaign.party && campaign.party.warbandCampaignTurn : 1;
  // Play begins with Campaign Turn 1; there is no turn 0 (direct request).
  return Math.max(1, Math.floor(Number(n) || 1));
}

// --- acts -------------------------------------------------------------------

export function listActs(campaign) {
  return ((campaign && campaign.story && campaign.story.acts) || []).slice();
}

/** The act being played: the last one started, or null in the Opening. */
export function currentAct(campaign) {
  const acts = listActs(campaign);
  return acts.length ? acts[acts.length - 1] : null;
}

/** The template act the next "Start Act" uses. */
export function nextActTemplate(campaign) {
  const n = listActs(campaign).length;
  return THREE_ACT_TEMPLATE[n] || { key: 'extra', ...EXTRA_ACT };
}

/** The guidance (purpose, questions, beats) for an act, or the Opening. */
export function actGuidance(act) {
  if (!act) return STORY_OPENING;
  const t = THREE_ACT_TEMPLATE.find((x) => x.key === act.templateKey);
  return { title: act.title, purpose: act.purpose, questions: (t && t.questions) || EXTRA_ACT.questions, beats: (t && t.beats) || [] };
}

/** Starts the next act from the template (title and purpose copied, both
 *  editable afterwards). `at` is injectable for tests. */
export function startAct(campaign, { title, purpose, at } = {}) {
  const next = clone(campaign);
  if (!next.story || typeof next.story !== 'object') next.story = {};
  if (!Array.isArray(next.story.acts)) next.story.acts = [];
  const t = nextActTemplate(next);
  const number = next.story.acts.length + 1;
  next.story.acts.push({
    id: newId('act'), number, templateKey: t.key,
    title: String(title || t.title), purpose: String(purpose || t.purpose),
    startedAt: at || new Date().toISOString(),
  });
  return next;
}

/** Edits an act's title or purpose. */
export function setActField(campaign, actId, field, value) {
  if (field !== 'title' && field !== 'purpose') return campaign;
  const next = clone(campaign);
  const act = ((next.story && next.story.acts) || []).find((a) => a.id === actId);
  if (!act) return campaign;
  act[field] = String(value == null ? '' : value);
  return next;
}

// --- Campaign Turn records ----------------------------------------------------
// A Campaign Turn is a record, like an Act (direct request, 2026-11-26:
// "changing campaign turn is the same as starting a new Act"): every change
// of a workflow's Campaign Turn starts a new record in campaign.story.turns,
// `{ id, slot, number, startedAt }`, and the turn steps, scenes and
// Encounters played during it are stamped with its id. The Timeline is drawn
// from these records, never from the live turn counter.

/** One workflow's turn records, oldest first. */
export function listTurnRecords(campaign, slot) {
  return (((campaign && campaign.story && campaign.story.turns) || []).filter((t) => t && t.slot === slot))
    .slice().sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
}

/** The turn being played on a workflow: its latest record, or null. */
export function currentTurnRecord(campaign, slot) {
  // A turn set aside by a retelling (reopenEncounter, timelineEdit.js) is
  // never the one being played.
  const list = listTurnRecords(campaign, slot).filter((t) => !t.inactive);
  return list.length ? list[list.length - 1] : null;
}

/** Starts a new Campaign Turn record. Mutates and returns `campaign` (a
 *  draft the caller already cloned); use startTurnRecord for a pure copy. */
function pushTurnRecord(campaign, slot, number, at) {
  if (!campaign.story || typeof campaign.story !== 'object') campaign.story = {};
  if (!Array.isArray(campaign.story.turns)) campaign.story.turns = [];
  const rec = { id: newId('turn'), slot, number: Math.max(1, Math.floor(Number(number) || 1)), startedAt: at || new Date().toISOString() };
  campaign.story.turns.push(rec);
  return rec;
}

/** Pure: a copy of `campaign` with a new Campaign Turn record started. */
export function startTurnRecord(campaign, slot, number, { at } = {}) {
  const next = clone(campaign);
  pushTurnRecord(next, slot, number, at);
  return next;
}

// --- each node's own record ----------------------------------------------------
// Every node of the Timeline is also an Encounter-type ('conflict') entity
// (direct requests, 2026-11-27), in every genre and both structures: each
// Campaign Turn (`campaignTurnId` names its turn record), each Act
// (`storyActId` its act) and the Opening (`storyActId: 'opening'`); the
// node's `entityId` (the Opening's `story.openingEntityId`) names it. The
// Encounters played in it link to it ('part of' / 'includes'), and its
// scenes and logged turn steps carry its id as `storyEntityId`. It is the
// node itself, not an Encounter played in it, so listEncounters, the
// Timeline and the step lists leave it out. The first node is titled
// "Adventure begins" (the Opening, or a workflow's first Campaign Turn);
// its overview says which node it is ("Campaign Turn 1", "Act 2"). Name and
// overview follow the node until the GM rewrites them (`storyAuto` keeps
// what was last written automatically).

/** True for a Timeline node's own entity (a Campaign Turn, Act or the Opening). */
export function isStoryEntity(e) {
  return !!(e && e.type === 'conflict' && (e.campaignTurnId || e.storyActId));
}

// Names and overviews written before `storyAuto` existed (turn records only).
const LEGACY_TURN_NAME = /^(?:(?:Starship |Warband |Colony )?Campaign Turn \d+|Adventure begins(?: \(Colony\))?)$/;
const LEGACY_TURN_OVERVIEW = /^(?:Colony )?Campaign Turn \d+$/;
const turnLabel = (rec) => `${rec.slot === 'colony' ? 'Colony ' : ''}Campaign Turn ${rec.number}`;
const isFirstTurn = (c, rec) => { const recs = listTurnRecords(c, rec.slot); return !!recs.length && recs[0].id === rec.id; };

/** The nodes that get a record: turn records, acts, and the Opening when
 *  anything is filed in Acts and Scenes. */
function storyNodes(c) {
  const out = [];
  for (const t of (c.story && c.story.turns) || []) {
    out.push({
      holder: (d) => d.story.turns.find((x) => x.id === t.id), field: 'entityId',
      name: isFirstTurn(c, t) ? `Adventure begins${t.slot === 'colony' ? ' (Colony)' : ''}` : turnLabel(t),
      overview: turnLabel(t), tag: 'campaign-turn', legacy: true,
      mark: { campaignTurnId: t.id }, ref: { kind: 'turn', slot: t.slot, turnId: t.id, turn: t.number },
      has: (r) => r.kind === 'turn' && r.turnId === t.id,
    });
  }
  const acts = (c.story && c.story.acts) || [];
  const refs = [...(c.scenes || []), ...((c.entities && c.entities.items) || []), ...(c.journal || [])]
    .filter((x) => x && !(x.campaignTurnId || x.storyActId)).map((x) => x.storyRef).filter(Boolean);
  if (acts.length || refs.some((r) => r.kind === 'act')) {
    out.push({
      holder: (d) => d.story, field: 'openingEntityId',
      name: 'Adventure begins', overview: `${STORY_OPENING.title} (in media res)`, tag: 'act',
      mark: { storyActId: 'opening' }, ref: { kind: 'act', actId: null },
      has: (r) => r.kind === 'act' && !r.actId,
    });
  }
  for (const a of acts) {
    out.push({
      holder: (d) => d.story.acts.find((x) => x.id === a.id), field: 'entityId',
      name: a.title || `Act ${a.number}`, overview: `Act ${a.number}`, tag: 'act',
      mark: { storyActId: a.id }, ref: { kind: 'act', actId: a.id },
      has: (r) => r.kind === 'act' && r.actId === a.id,
    });
  }
  return out;
}

/** Whether a name or overview still follows its node: blank, or what was
 *  last written automatically (or, for an old turn record, its old form). */
function followsNode(e, field, legacy) {
  const v = String(e[field] || '').trim();
  if (!v) return true;
  if (e.storyAuto && e.storyAuto[field] !== undefined) return v === e.storyAuto[field];
  return !!legacy && (field === 'name' ? LEGACY_TURN_NAME : LEGACY_TURN_OVERVIEW).test(v);
}

/** Keeps every Timeline node's own record and the links to it current: a
 *  node with no record yet gets one (one deleted from Entities is not made
 *  again); its name and overview follow the node until rewritten by hand;
 *  every other Encounter links to its node's record and no other; scenes
 *  and journal entries carry `storyEntityId`. Returns `campaign` itself
 *  when nothing changes. */
export function linkStoryRecords(campaign) {
  if (!campaign || !campaign.story) return campaign;
  let next = null;
  const draft = () => (next || (next = clone(campaign)));
  const cur = () => next || campaign;
  for (const n of storyNodes(campaign)) {
    const h = n.holder(cur());
    if (!h || h[n.field]) continue;
    const c = draft();
    const keepActive = c.entities && c.entities.activeId;
    const made = createEntity(c, { type: 'conflict', name: n.name });
    next = made.campaign;
    const e = getEntity(next, made.id);
    Object.assign(e, n.mark, { storyRef: { ...n.ref }, overview: n.overview, storyAuto: { name: n.name, overview: n.overview } });
    e.tags = [...new Set([...(e.tags || []), n.tag])];
    next.entities.activeId = keepActive === undefined ? null : keepActive;
    n.holder(next)[n.field] = made.id;
  }
  const live = [];
  for (const n of storyNodes(cur())) {
    const h = n.holder(cur());
    const e = h && h[n.field] ? getEntity(cur(), h[n.field]) : null;
    if (!e) continue;
    live.push({ ...n, id: e.id });
    const followName = followsNode(e, 'name', n.legacy);
    const followOverview = followsNode(e, 'overview', n.legacy);
    const rename = followName && e.name !== n.name;
    const reword = followOverview && String(e.overview || '').trim() !== n.overview;
    const auto = {
      name: followName ? n.name : (e.storyAuto && e.storyAuto.name) || '',
      overview: followOverview ? n.overview : (e.storyAuto && e.storyAuto.overview) || '',
    };
    const marked = Object.entries(n.mark).every(([k, v]) => e[k] === v);
    const autoSame = JSON.stringify(e.storyAuto || null) === JSON.stringify(auto);
    if (!rename && !reword && marked && autoSame && JSON.stringify(e.storyRef) === JSON.stringify(n.ref)) continue;
    const d = getEntity(draft(), e.id);
    Object.assign(d, n.mark);
    d.storyRef = { ...n.ref };
    if (rename) d.name = n.name;
    if (reword) d.overview = n.overview;
    d.storyAuto = auto;
  }
  const nodeIds = new Set(live.map((n) => n.id));
  const wantFor = (r) => { if (!r) return ''; const n = live.find((x) => x.has(r)); return n ? n.id : ''; };
  for (const e0 of (cur().entities && cur().entities.items) || []) {
    if (e0.type !== 'conflict' || nodeIds.has(e0.id) || isStoryEntity(e0)) continue;
    const want = wantFor(e0.storyRef);
    const has = (e0.relationships || []).filter((x) => nodeIds.has(x.to)).map((x) => x.to);
    if (want ? has.length === 1 && has[0] === want : !has.length) continue;
    const c = draft();
    const e = getEntity(c, e0.id);
    for (const old of has) {
      if (old === want) continue;
      e.relationships = e.relationships.filter((x) => x.to !== old);
      const t = getEntity(c, old);
      if (t) t.relationships = (t.relationships || []).filter((x) => x.to !== e.id);
    }
    if (want && !e.relationships.some((x) => x.to === want)) {
      const t = getEntity(c, want);
      e.relationships.push({ to: want, label: 'part of', type: 'linked', strength: 0 });
      if (!(t.relationships || []).some((x) => x.to === e.id)) (t.relationships = t.relationships || []).push({ to: e.id, label: 'includes', type: 'linked', strength: 0 });
    }
  }
  for (const list of ['scenes', 'journal']) {
    for (const x0 of cur()[list] || []) {
      if (!x0) continue;
      const want = wantFor(x0.storyRef);
      if ((x0.storyEntityId || '') === want && !('turnEntityId' in x0)) continue;
      const x = draft()[list].find((y) => y.id === x0.id);
      delete x.turnEntityId; // its earlier name, on dev only (2026-11-27)
      if (want) x.storyEntityId = want; else delete x.storyEntityId;
    }
  }
  return next || campaign;
}

// --- the connection between play and the structure ---------------------------

/** What new play is stamped with right now: the act being played, or the
 *  turn step current on a workflow — `slot` when given and in use (the
 *  step card's own "＋ New Encounter for this step"), else the main one
 *  (Starship for 5PFH with Planetfall). Needs the overlaid document. */
export function storyRefNow(campaign, { slot } = {}) {
  if (storyMode(campaign) === 'turns') {
    const active = activeTurnWorkflows(campaign);
    const w = (slot && active.find((x) => x.slot === slot)) || active[0];
    const cur = w && getCurrentTurnStep(campaign, w.slot);
    if (cur) {
      return {
        kind: 'turn', slot: w.slot, turn: campaignTurnFor(campaign, w.slot),
        groupId: cur.group.id, groupLabel: cur.group.label || '', stepId: cur.step.id, stepIndex: cur.index, total: cur.total,
      };
    }
  }
  const act = currentAct(campaign);
  return { kind: 'act', actId: act ? act.id : null };
}

/** The ids stampNewStoryItems compares against, taken BEFORE an update's
 *  mutator runs (a mutator may change its draft in place). */
export function storyItemIds(campaign) {
  const had = (list) => new Set((list || []).map((x) => x && x.id));
  return {
    sceneIds: had(campaign && campaign.scenes),
    entityIds: had(campaign && campaign.entities && campaign.entities.items),
    journalIds: had(campaign && campaign.journal),
    // Each workflow's Campaign Turn counter, to see an update change it.
    turnNumbers: Object.fromEntries(TURN_WORKFLOWS.map((w) => [w.slot, campaign ? campaignTurnFor(campaign, w.slot) : 1])),
  };
}

/** After an update: starts a new Campaign Turn record for every workflow
 *  whose turn counter changed, then stamps everything new in `after`
 *  (compared with `before`) that has no storyRef yet: scenes, Encounter
 *  records and logged turn steps. A turn stamp carries the turn record's
 *  id; the first play on a workflow with no record yet starts one. `before`
 *  is a campaign or storyItemIds() of one; `at` is injectable for tests.
 *  Returns `after` unchanged when there is nothing to do. */
export function stampNewStoryItems(before, after, ref, { at } = {}) {
  if (!after) return after;
  const prior = before && before.sceneIds ? before : storyItemIds(before);
  const oldScenes = prior.sceneIds; const oldEntities = prior.entityIds; const oldJournal = prior.journalIds;
  const changedTurns = TURN_WORKFLOWS.filter((w) => prior.turnNumbers && prior.turnNumbers[w.slot] !== campaignTurnFor(after, w.slot));
  const newScenes = ref ? (after.scenes || []).filter((s) => s && !oldScenes.has(s.id) && !s.storyRef) : [];
  const newEnc = ref ? ((after.entities && after.entities.items) || []).filter((e) => e && e.type === 'conflict' && !e.campaignTurnId && !e.storyActId && !oldEntities.has(e.id) && !e.storyRef) : [];
  const newSteps = ref ? (after.journal || []).filter((j) => j && !oldJournal.has(j.id) && j.timeline === 'turn-step' && !j.storyRef) : [];
  if (!changedTurns.length && !newScenes.length && !newEnc.length && !newSteps.length) return after;
  const next = clone(after);
  const now = at || new Date().toISOString();
  // A counter moved to the number its latest record already has (the
  // Timeline's edit mode renumbering the turn being played) starts nothing.
  for (const w of changedTurns) {
    const n = campaignTurnFor(next, w.slot);
    const latest = currentTurnRecord(next, w.slot);
    if (!latest || latest.number !== n) pushTurnRecord(next, w.slot, n, now);
  }
  if (!newScenes.length && !newEnc.length && !newSteps.length) return next;
  if (ref.kind === 'turn') {
    const recs = listTurnRecords(next, ref.slot);
    let rec = [...recs].reverse().find((t) => !t.inactive && t.number === Math.max(1, Number(ref.turn) || 1));
    if (!rec) rec = pushTurnRecord(next, ref.slot, ref.turn, now);
    ref = { ...ref, turnId: rec.id, turn: rec.number };
  }
  const ids = (xs) => new Set(xs.map((x) => x.id));
  const sIds = ids(newScenes); const eIds = ids(newEnc); const jIds = ids(newSteps);
  for (const s of next.scenes || []) if (sIds.has(s.id)) s.storyRef = { ...ref };
  for (const e of next.entities.items || []) if (eIds.has(e.id)) e.storyRef = { ...ref };
  for (const j of next.journal || []) if (jIds.has(j.id)) j.storyRef = { ...ref };
  return ref.kind === 'turn' && ref.stepId ? completePastEncounters(next, ref) : next;
}

// --- one scene per turn step -------------------------------------------------
// A turn step is played in one scene of its Campaign Turn (direct request,
// 2026-12-12). A scene's steps are its spansSteps, or the step it was filed
// at. The step is free again only when that scene, or the logged step, is
// deleted.

/** The turn steps scene `s` covers. */
export function sceneSteps(s) {
  if (!s) return [];
  if (Array.isArray(s.spansSteps)) return s.spansSteps;
  const r = s.storyRef;
  return r && r.kind === 'turn' && r.stepId ? [r.stepId] : [];
}

/** A key naming one Campaign Turn of one workflow, from a turn stamp ('' for none). */
export function turnKey(r) {
  if (!r || r.kind !== 'turn') return '';
  return r.turnId ? `id:${r.turnId}` : `${r.slot || ''}:${Math.max(1, Number(r.turn) || 1)}`;
}

// One key per Campaign Turn whichever way it was stamped: a stamp with a
// turnId and an older one with only slot and number name the same turn.
function sameTurnKey(campaign, r) {
  if (!r || r.kind !== 'turn') return '';
  if (r.turnId) {
    const t = (((campaign && campaign.story) || {}).turns || []).find((x) => x && x.id === r.turnId);
    if (t) return `${t.slot || ''}:${Math.max(1, Number(t.number) || 1)}`;
  }
  return `${r.slot || ''}:${Math.max(1, Number(r.turn) || 1)}`;
}

// The Campaign Turn scene `s` plays step `stepId` in: the scene's own turn,
// else (a scene filed in an act) the turn its logged step was filed in.
function stepTurnOf(campaign, s, stepId) {
  const own = sameTurnKey(campaign, s.storyRef);
  if (own) return own;
  const j = (campaign.journal || []).find((x) => x && x.sceneId === s.id && x.storyRef && x.storyRef.stepId === stepId);
  return j ? sameTurnKey(campaign, j.storyRef) : '';
}

/** The scene step `stepId` of Campaign Turn `ref` (a turn stamp, or
 *  {slot, turn}) is played in, or null. A scene set aside doesn't hold it. */
export function stepOwner(campaign, ref, stepId) {
  const wantKey = sameTurnKey(campaign, { kind: 'turn', ...ref });
  for (const s of campaign.scenes || []) {
    if (!s || s.inactive || !sceneSteps(s).includes(stepId)) continue;
    // Same test oneScenePerStep keeps to, so a step offered as free is one
    // the cleanup lets the scene keep.
    if (stepTurnOf(campaign, s, stepId) === wantKey) return s;
  }
  return null;
}

/** Keeps every turn step in one scene of its Campaign Turn: the earliest
 *  scene that claims it keeps it, later ones drop it, and a logged step
 *  names the scene that has it. Returns the campaign unchanged when it
 *  already holds. */
export function oneScenePerStep(campaign) {
  const scenes = (campaign && campaign.scenes) || [];
  const owner = new Map();
  let changed = false;
  const nextScenes = scenes.map((s) => {
    if (!s || s.inactive) return s;
    const mine = sceneSteps(s);
    const seen = new Set();
    const keep = mine.filter((id) => {
      if (seen.has(id)) return false; // listed twice in one scene
      seen.add(id);
      const k = stepTurnOf(campaign, s, id);
      if (!k) return true;
      if (owner.has(`${k}|${id}`)) return false;
      owner.set(`${k}|${id}`, s.id);
      return true;
    });
    if (keep.length === mine.length) return s;
    changed = true;
    return { ...s, spansSteps: keep };
  });
  const nextJournal = (campaign.journal || []).map((j) => {
    if (!j || j.timeline !== 'turn-step' || !j.sceneId || !j.storyRef || !j.storyRef.stepId) return j;
    const has = owner.get(`${sameTurnKey(campaign, j.storyRef)}|${j.storyRef.stepId}`);
    if (!has || has === j.sceneId) return j;
    changed = true;
    return { ...j, sceneId: has };
  });
  return changed ? { ...campaign, scenes: nextScenes, journal: nextJournal } : campaign;
}

/** Play has moved on to the step `ref` (something new was filed there):
 *  every Active Encounter at another step of that workflow is now Complete
 *  (direct request, 2026-11-27). Mutates and returns `campaign`, a draft
 *  stampNewStoryItems already cloned. Reopening one is reopenEncounter
 *  (timelineEdit.js). */
export function completePastEncounters(campaign, ref) {
  for (const e of (campaign.entities && campaign.entities.items) || []) {
    const r = e && e.type === 'conflict' && !e.campaignTurnId && !e.storyActId && e.status === 'active' && e.storyRef;
    if (!r || r.kind !== 'turn' || r.slot !== ref.slot || !r.stepId) continue;
    const sameTurn = r.turnId && ref.turnId ? r.turnId === ref.turnId : Number(r.turn) === Number(ref.turn);
    if (sameTurn && r.stepId === ref.stepId) continue;
    e.status = 'complete';
  }
  return campaign;
}

/** The Encounters stamped with one turn step of one Campaign Turn: the
 *  turn record `turnId` when given (a stamp from before turn records falls
 *  back to the turn number), else the number. */
export function encountersAtStep(campaign, { slot, turn, stepId, turnId }) {
  const n = Math.max(1, Number(turn) || 1);
  return ((campaign && campaign.entities && campaign.entities.items) || []).filter((e) => {
    const r = e.type === 'conflict' && !e.campaignTurnId && !e.storyActId && e.storyRef;
    if (!r || r.kind !== 'turn' || r.slot !== slot || r.stepId !== stepId) return false;
    if (turnId && r.turnId) return r.turnId === turnId;
    return Math.max(1, Number(r.turn) || 1) === n;
  });
}

/** The next `n` steps after the current one on a workflow slot (stopping at
 *  the end of the turn). Needs the overlaid document (turn-step lists). */
export function upcomingTurnSteps(campaign, slot, n = 3) {
  const out = [];
  let c = campaign;
  let cur = getCurrentTurnStep(c, slot);
  for (let i = 0; i < n && cur; i++) {
    const next = advanceTurnStep(c, slot);
    const nc = getCurrentTurnStep(next, slot);
    if (!nc || (nc.group.id === cur.group.id && nc.index === cur.index)) break;
    out.push({ id: nc.step.id, groupLabel: nc.group.label || '', index: nc.index, total: nc.total, text: firstLine(nc.step.text), fullText: String(nc.step.text || '') });
    c = next; cur = nc;
  }
  return out;
}

export function firstLine(text) {
  const plain = String(text || '').replace(/<[^>]+>/g, ' ').split('\n').map((l) => l.trim()).find(Boolean) || '';
  return plain.replace(/^#+\s*/, '').replace(/\*\*/g, '').slice(0, 90);
}

/** A turn step's text split into its title and its details: "Recovery —
 *  every character…" is {title: 'Recovery', details: 'Every character…'}.
 *  A step with no " — " is all title (its first line) and no details. The
 *  details keep their @[…] mentions. */
export function stepTitleAndDetails(text) {
  const plain = String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const m = plain.match(/^(.{1,80}?)\s+[—–]\s+([\s\S]+)$/);
  if (!m) return { title: firstLine(text), details: '' };
  const details = m[2].trim();
  return { title: firstLine(m[1]), details: details.charAt(0).toUpperCase() + details.slice(1) };
}

// --- the Timeline as the story ----------------------------------------------

const TURN_SOURCE_SLOT = { Planetfall: 'colony', Starship: 'starship', Warband: 'warband' };
const TURN_NUMBER = /(?:advanced|changed) to (\d+)/;

/** The Timeline grouped by the story structure. Acts: `[{ kind: 'opening'|'act',
 *  act, title, items }]`, items being campaignHistory items (scenes with their
 *  Encounters, loose Encounters). Turns: a tree, Campaign Turn -> Turn Step ->
 *  scene -> Encounter: `[{ kind: 'turn', turn, title, startedAt, current,
 *  lead, steps: [{ item, encounters }] }]`, a step's `encounters` holding the
 *  scenes (each with its own Encounters) and loose Encounters played at it,
 *  and `lead` what came before the turn's first step. The workflow's current
 *  turn is always present. Records without a storyRef are placed by time.
 *  `mode` and `slots` (the workflows in use, main first) come from
 *  storyMode/activeTurnWorkflows (the overlaid document); `slot` is the
 *  one-workflow shorthand. With two workflows (5PFH with Planetfall) each
 *  turn group carries its `slot`: an item goes to the workflow it was
 *  stamped with, a Campaign Turn change to the one that logged it, and
 *  anything older to the main one. The filters are campaignHistory's. */
export function storyTimeline(campaign, { mode = 'acts', slot = '', slots = [], kinds = [], entityId = '' } = {}) {
  const items = campaignHistory(campaign, { kinds, entityId });
  const refOf = (it) => {
    if (it.kind === 'scene') return ((campaign.scenes || []).find((s) => s.id === it.id) || {}).storyRef || null;
    if (it.kind === 'encounter') return (getEntity(campaign, it.id) || {}).storyRef || null;
    return ((campaign.journal || []).find((j) => j.id === it.id) || {}).storyRef || null;
  };
  if (mode !== 'turns') return actsTimeline(campaign, items, refOf);
  const list = slots.length ? slots : [slot || ''];
  const main = list[0];
  const owner = (it) => {
    const ref = refOf(it);
    if (ref && ref.kind === 'turn' && list.includes(ref.slot)) return ref.slot;
    if (it.kind === 'campaign-turn' && list.includes(TURN_SOURCE_SLOT[it.source])) return TURN_SOURCE_SLOT[it.source];
    return main;
  };
  return list.flatMap((s) => turnsTimeline(campaign, list.length > 1 ? items.filter((it) => owner(it) === s) : items, refOf, s)
    .map((g) => ({ ...g, slot: s })));
}

function actsTimeline(campaign, items, refOf) {
  const acts = listActs(campaign);
  const groups = [{ kind: 'opening', act: null, title: STORY_OPENING.title, items: [] },
    ...acts.map((act) => ({ kind: 'act', act, title: `Act ${act.number}: ${act.title}`, items: [] }))];
  const byActId = new Map(groups.slice(1).map((g) => [g.act.id, g]));
  const byTime = (at) => {
    let g = groups[0];
    for (const x of groups.slice(1)) if (String(x.act.startedAt) <= String(at)) g = x;
    return g;
  };
  for (const it of items) {
    const ref = refOf(it);
    // A turn step or turn change goes by time, unless the GM filed it in an
    // act (the Timeline's edit mode).
    if ((it.kind === 'campaign-turn' || it.kind === 'turn-step') && !(ref && ref.kind === 'act')) { byTime(it.at).items.push(it); continue; }
    const g = ref && ref.kind === 'act' ? (ref.actId ? byActId.get(ref.actId) : groups[0]) : null;
    (g || byTime(it.at)).items.push(it);
  }
  return groups.filter((g) => g.kind === 'act' || g.items.length);
}

function turnsTimeline(campaign, items, refOf, slot) {
  // The nodes are the workflow's Campaign Turn records. A Campaign Turn
  // change logged before records existed (or with no record for it) still
  // makes a node, so older campaigns keep their turns.
  const records = listTurnRecords(campaign, slot);
  const firstRecordAt = records.length ? String(records[0].startedAt) : null;
  const changes = items.filter((it) => it.kind === 'campaign-turn' && (!slot || !TURN_SOURCE_SLOT[it.source] || TURN_SOURCE_SLOT[it.source] === slot))
    .map((it) => ({ it, turn: Number((TURN_NUMBER.exec(it.label) || [])[1]) })).filter((c) => Number.isFinite(c.turn));
  const legacyChanges = changes.filter((c) => firstRecordAt === null || String(c.it.at) < firstRecordAt);
  const nodes = [];
  const makeNode = (id, number, startedAt, record, entityId = '') => {
    const g = { kind: 'turn', id, turn: number, title: `Campaign Turn ${number}`, startedAt: startedAt || '', record: !!record, inactive: !!(record && record.inactive), entityId, lead: [], steps: [] };
    nodes.push(g);
    return g;
  };
  // entityId: the turn's own record (linkStoryRecords), when it still exists.
  for (const r of records) makeNode(r.id, r.number, r.startedAt, r, r.entityId && getEntity(campaign, r.entityId) ? r.entityId : '');
  for (const c of legacyChanges) makeNode(`legacy:${c.it.id}`, Math.max(1, c.turn), c.it.at, false);
  const byStart = () => nodes.slice().sort((x, y) => String(x.startedAt).localeCompare(String(y.startedAt)));
  // The node an item belongs to: its turn record, else the latest node with
  // its turn number started by then, else the node running at that time.
  const nodeAt = (at) => { let g = null; for (const x of byStart()) if (!x.startedAt || String(x.startedAt) <= String(at)) g = x; return g; };
  const nodeFor = (it, ref) => {
    if (ref && ref.kind === 'turn' && ref.turnId) { const g = nodes.find((x) => x.id === ref.turnId); if (g) return g; }
    if (ref && ref.kind === 'turn' && (!slot || ref.slot === slot)) {
      const n = Math.max(1, Number(ref.turn) || 1);
      const same = byStart().filter((x) => x.turn === n);
      const g = [...same].reverse().find((x) => !x.startedAt || String(x.startedAt) <= String(it.at)) || same[0];
      if (g) return g;
      return makeNode(`legacy:turn:${n}`, n, '', false);
    }
    const g = nodeAt(it.at);
    if (g) return g;
    // Before the first recorded turn: the turn before the first change, at
    // least Turn 1.
    const first = byStart()[0];
    const n = first ? Math.max(1, first.turn - 1) : 1;
    return nodes.find((x) => x.id === `legacy:turn:${n}`) || makeNode(`legacy:turn:${n}`, n, '', false);
  };
  const changeIds = new Set(changes.map((c) => c.it.id));
  // Logged steps first, so play filed at a step logged after it (moved
  // there in edit mode) finds it.
  for (const it of items) {
    if (it.kind !== 'turn-step' || changeIds.has(it.id)) continue;
    const ref = refOf(it);
    nodeFor(it, ref).steps.push({ item: it, ref, encounters: [] });
  }
  for (const it of items) {
    if (changeIds.has(it.id) || it.kind === 'turn-step') continue; // a change IS its node
    const ref = refOf(it);
    const g = nodeFor(it, ref);
    // Played at a step: the logged step it was stamped with, else the
    // latest step logged before it in the same turn.
    let step = null;
    // Filed in a turn with no step (the Timeline's edit mode): before the
    // turn's first step.
    if (ref && ref.kind === 'turn' && ref.turnId && !ref.stepId && g.id === ref.turnId) { g.lead.push(it); continue; }
    if (ref && ref.kind === 'turn' && ref.stepId) {
      step = [...g.steps].reverse().find((s) => s.ref && s.ref.stepId === ref.stepId) || null;
      // Stamped with a step that was never logged: show that step anyway.
      if (!step) {
        step = { item: { kind: 'turn-step', id: `step:${g.id}:${ref.stepId}`, at: it.at, label: '', source: `Turn Step — ${ref.groupLabel} ${ref.stepIndex + 1}/${ref.total}`, unlogged: true }, ref, encounters: [] };
        g.steps.push(step);
      }
    }
    if (!step) step = [...g.steps].reverse().find((s) => String(s.item.at) <= String(it.at)) || null;
    if (step) step.encounters.push(it); else g.lead.push(it);
  }
  for (const g of nodes) g.steps.sort((a, b) => String(a.item.at).localeCompare(String(b.item.at)));
  const out = byStart();
  const playing = out.filter((g) => !g.inactive);
  if (playing.length) playing[playing.length - 1].current = true;
  return out;
}

/** Sets settings.storyStructure ('auto', 'acts' or 'turns'). */
export function setStoryStructure(campaign, value) {
  if (!['auto', 'acts', 'turns'].includes(value)) return campaign;
  const next = clone(campaign);
  next.settings = { ...(next.settings || {}), storyStructure: value };
  return next;
}

/** The record (entity id) of the Campaign Turn or act a story ref is filed
 *  under, or ''. */
export function storyRecordFor(campaign, ref) {
  const story = (campaign && campaign.story) || {};
  const ok = (id) => (id && getEntity(campaign, id) ? id : '');
  if (!ref) return '';
  if (ref.kind === 'turn') {
    const t = (story.turns || []).find((x) => (ref.turnId && x.id === ref.turnId) || (!ref.turnId && x.slot === ref.slot && Number(x.number) === Number(ref.turn)));
    return ok(t && t.entityId);
  }
  if (ref.kind === 'act') {
    if (!ref.actId) return ok(story.openingEntityId);
    const a = (story.acts || []).find((x) => x.id === ref.actId);
    return ok(a && a.entityId);
  }
  return '';
}

/** The header breadcrumb (direct request, 2026-12-25): the Timeline's
 *  Encounters, latest last, each opening its record. Scenes have no record
 *  of their own, so they are not listed. Worked out from the Timeline
 *  (encounters.js campaignTimeline) every time, so it always matches it,
 *  from the moment a campaign loads. With no Encounter yet, the campaign
 *  title, opening the current turn or act. Returns [{label, entityId}]. */
export const BREADCRUMB_LENGTH = 6;
export function breadcrumbTrail(campaign) {
  const encounters = [];
  for (const it of campaignTimeline(campaign)) {
    if (it.kind === 'scene') encounters.push(...(it.encounters || []));
    else if (it.kind === 'encounter') encounters.push(it);
  }
  if (!encounters.length) {
    const scenes = (campaign && campaign.scenes) || [];
    const last = scenes[scenes.length - 1];
    return [{ label: (campaign && campaign.meta && campaign.meta.title) || '', entityId: storyRecordFor(campaign, last ? last.storyRef : storyRefNow(campaign)) }];
  }
  return encounters.slice(-BREADCRUMB_LENGTH).map((e) => ({ label: e.label || 'Unnamed encounter', entityId: e.id }));
}

/** Numbers scenes 1..n in play order, except that a Tale's scenes take
 *  those same numbers in the order the GM gave them on the Timeline
 *  (scene.taleSeq, tales.js sequenceTale): a scene dragged earlier gets
 *  the earlier number. Changes `c` in place (pass a clone) and keeps each
 *  Encounter's sceneNumber in step. */
export function numberScenes(c) {
  const scenes = (c && c.scenes) || [];
  const groups = new Map();
  scenes.forEach((s, i) => {
    if (!s) return;
    s.number = i + 1;
    const k = s.storyRef && s.storyRef.kind === 'turn' ? sameTurnKey(c, s.storyRef) : '';
    if (!k) return;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push({ s, i });
  });
  for (const list of groups.values()) {
    if (!list.some((x) => Number.isFinite(x.s.taleSeq))) continue;
    const nums = list.map((x) => x.i + 1);
    const seq = (x) => (Number.isFinite(x.s.taleSeq) ? x.s.taleSeq : Infinity);
    list.slice().sort((a, b) => seq(a) - seq(b) || a.i - b.i).forEach((x, k) => { x.s.number = nums[k]; });
  }
  const num = new Map(scenes.filter(Boolean).map((s) => [s.id, s.number]));
  for (const e of ((c && c.entities && c.entities.items) || [])) {
    if (e && e.type === 'conflict' && e.sceneId && num.has(e.sceneId)) e.sceneNumber = num.get(e.sceneId);
  }
  return c;
}
