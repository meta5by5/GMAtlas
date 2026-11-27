// storyStructure.js — how a campaign's story is told
// (design/adr/story-structure.md): Acts and Scenes, or Campaign Turns and
// Turn Steps for games with a turn workflow (5PFH, Five Leagues,
// Planetfall). Stamps play (Encounters, scenes, logged turn steps) with the
// act or step it happened in, and groups the Timeline by that structure.
//
// Pure functions only. No DOM, no storage. Reads that need the game-system
// profile or the turn-step lists (storyMode, storyRefNow, upcomingTurnSteps)
// take the overlaid document store.get() returns, not a raw update() draft.

import { getEntity } from './entities.js';
import { getCurrentTurnStep, advanceTurnStep } from './turnSteps.js';
import { getColonyFields } from './colony.js';
import { campaignHistory } from './factionChanges.js';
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
  };
}

/** Stamps everything new in `after` (compared with `before`) that has no
 *  storyRef yet: scenes, Encounter records and logged turn steps. `before`
 *  is a campaign or storyItemIds() of one. Returns
 *  `after` unchanged when there is nothing to stamp. */
export function stampNewStoryItems(before, after, ref) {
  if (!after || !ref) return after;
  const prior = before && before.sceneIds ? before : storyItemIds(before);
  const oldScenes = prior.sceneIds; const oldEntities = prior.entityIds; const oldJournal = prior.journalIds;
  const newScenes = (after.scenes || []).filter((s) => s && !oldScenes.has(s.id) && !s.storyRef);
  const newEnc = ((after.entities && after.entities.items) || []).filter((e) => e && e.type === 'conflict' && !oldEntities.has(e.id) && !e.storyRef);
  const newSteps = (after.journal || []).filter((j) => j && !oldJournal.has(j.id) && j.timeline === 'turn-step' && !j.storyRef);
  if (!newScenes.length && !newEnc.length && !newSteps.length) return after;
  const next = clone(after);
  const ids = (xs) => new Set(xs.map((x) => x.id));
  const sIds = ids(newScenes); const eIds = ids(newEnc); const jIds = ids(newSteps);
  for (const s of next.scenes || []) if (sIds.has(s.id)) s.storyRef = { ...ref };
  for (const e of next.entities.items || []) if (eIds.has(e.id)) e.storyRef = { ...ref };
  for (const j of next.journal || []) if (jIds.has(j.id)) j.storyRef = { ...ref };
  return next;
}

/** The Encounters stamped with one turn step of one Campaign Turn. */
export function encountersAtStep(campaign, { slot, turn, stepId }) {
  return ((campaign && campaign.entities && campaign.entities.items) || []).filter((e) => e.type === 'conflict' && e.storyRef
    && e.storyRef.kind === 'turn' && e.storyRef.slot === slot && Math.max(1, Number(e.storyRef.turn) || 1) === Math.max(1, Number(turn) || 1) && e.storyRef.stepId === stepId);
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
    out.push({ groupLabel: nc.group.label || '', index: nc.index, total: nc.total, text: firstLine(nc.step.text) });
    c = next; cur = nc;
  }
  return out;
}

export function firstLine(text) {
  const plain = String(text || '').replace(/<[^>]+>/g, ' ').split('\n').map((l) => l.trim()).find(Boolean) || '';
  return plain.replace(/^#+\s*/, '').replace(/\*\*/g, '').slice(0, 90);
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
    if (it.kind === 'campaign-turn' || it.kind === 'turn-step') { byTime(it.at).items.push(it); continue; }
    const ref = refOf(it);
    const g = ref && ref.kind === 'act' ? (ref.actId ? byActId.get(ref.actId) : groups[0]) : null;
    (g || byTime(it.at)).items.push(it);
  }
  return groups.filter((g) => g.kind === 'act' || g.items.length);
}

function turnsTimeline(campaign, items, refOf, slot) {
  // Turn boundaries: the main workflow's "advanced to N" entries.
  const changes = items.filter((it) => it.kind === 'campaign-turn' && (!slot || !TURN_SOURCE_SLOT[it.source] || TURN_SOURCE_SLOT[it.source] === slot))
    .map((it) => ({ it, turn: Number((TURN_NUMBER.exec(it.label) || [])[1]) })).filter((c) => Number.isFinite(c.turn));
  const firstTurn = changes.length ? Math.max(1, changes[0].turn - 1) : campaignTurnFor(campaign, slot);
  const turnAt = (at) => { let t = firstTurn; for (const c of changes) if (String(c.it.at) <= String(at)) t = c.turn; return t; };
  const turns = new Map();
  const turnGroup = (n) => {
    if (!turns.has(n)) turns.set(n, { kind: 'turn', turn: n, title: `Campaign Turn ${n}`, lead: [], steps: [] });
    return turns.get(n);
  };
  const changeIds = new Set(changes.map((c) => c.it.id));
  for (const it of items) {
    // A Campaign Turn change IS its turn's node: it records when it began.
    if (changeIds.has(it.id)) { const g = turnGroup(turnAt(it.at)); if (!g.startedAt) g.startedAt = it.at; continue; }
    const ref = refOf(it);
    const n = Math.max(1, ref && ref.kind === 'turn' && (!slot || ref.slot === slot) ? Number(ref.turn) || 1 : turnAt(it.at));
    const g = turnGroup(n);
    if (it.kind === 'turn-step') { g.steps.push({ item: it, ref, encounters: [] }); continue; }
    // Played at a step: the logged step it was stamped with, else the
    // latest step logged before it in the same turn.
    let step = null;
    if (ref && ref.kind === 'turn' && ref.stepId) {
      step = [...g.steps].reverse().find((s) => s.ref && s.ref.stepId === ref.stepId) || null;
      // Stamped with a step that was never logged: show that step anyway.
      if (!step) {
        step = { item: { kind: 'turn-step', id: `step:${n}:${ref.stepId}`, at: it.at, label: '', source: `Turn Step — ${ref.groupLabel} ${ref.stepIndex + 1}/${ref.total}`, unlogged: true }, ref, encounters: [] };
        g.steps.push(step);
      }
    }
    if (!step) step = [...g.steps].reverse().find((s) => String(s.item.at) <= String(it.at)) || null;
    if (step) step.encounters.push(it); else g.lead.push(it);
  }
  // The turn being played is always a node, even before anything happens
  // in it: changing the Campaign Turn adds a new node to the tree.
  if (slot) turnGroup(campaignTurnFor(campaign, slot)).current = true;
  for (const g of turns.values()) g.steps.sort((a, b) => String(a.item.at).localeCompare(String(b.item.at)));
  return [...turns.values()].sort((a, b) => a.turn - b.turn);
}

/** Sets settings.storyStructure ('auto', 'acts' or 'turns'). */
export function setStoryStructure(campaign, value) {
  if (!['auto', 'acts', 'turns'].includes(value)) return campaign;
  const next = clone(campaign);
  next.settings = { ...(next.settings || {}), storyStructure: value };
  return next;
}
