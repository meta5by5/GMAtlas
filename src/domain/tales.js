// tales.js — Tales, Stages and Scenes for turn-step games
// (design/adr/story-structure.md, direct request 2026-12-27).
//
// A Campaign Turn is a Tale: its turn record (campaign.story.turns). The
// rulebook's step groups (5LFB's Preparation, Adventuring, Encounters and
// Resolution) are its Stages, shown where Acts are. A Scene is one Encounter
// record and holds the turn steps played in it (scene.spansSteps); a scene
// is in one stage (scene.stageId, else the group it was filed at) and a
// stage shows at least one scene slot. Every scene, in every structure, has
// exactly one Encounter (oneEncounterPerScene): a scene with several is
// split, the first Encounter staying and each other one becoming its own
// scene right after it; a scene with none gets one, named and described
// from the scene.
//
// Pure functions only. Reads of the stages (taleStages, taleView,
// moveSceneInTale, newSceneInStage) need the overlaid document, which
// carries the turn-step lists.

import { getEntity, createEntity, updateEntity } from './entities.js';
import { replaceLastText } from './oracles.js';
import { isPlayEncounter, composerEncounterFields, saveComposerEncounter, encounterLocationIds, setEncounterStatus, loadEncounterIntoComposer } from './encounters.js';
import { listTurnRecords, currentTurnRecord, startTurnRecord, sceneSteps, firstLine, stepOwner, campaignTurnFor, stepTitleAndDetails, numberScenes } from './storyStructure.js';
import { turnStepSequence, findTurnStep, activeSceneFor, narrateSteps, plainStepTitle } from './nextBeat.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const newId = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const plain = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const byCreated = (a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
const blankScene = () => ({ protagonistIds: [], antagonistIds: [], bystanderIds: [], assetIds: [], locationIds: [], npcStates: {}, dismissedFactionIds: [] });

// --- Tales and Stages -------------------------------------------------------

/** A workflow's Tales (its Campaign Turn records), oldest first, each
 *  { id, number, label, current, inactive, entityId }. */
export function listTales(campaign, slot) {
  const cur = currentTurnRecord(campaign, slot);
  return listTurnRecords(campaign, slot).map((t) => ({
    id: t.id, number: t.number, label: `${slot === 'colony' ? 'Colony ' : ''}Campaign Turn ${t.number}`,
    current: !!cur && cur.id === t.id, inactive: !!t.inactive, entityId: t.entityId || '',
  }));
}

/** The Stages of a workflow: its turn-step list's groups in the order play
 *  reaches them, each { id, label, steps }. Needs the overlaid document. */
export function taleStages(campaign, slot) {
  const seen = new Map();
  for (const e of turnStepSequence(campaign, slot)) {
    if (!seen.has(e.group.id)) seen.set(e.group.id, { id: e.group.id, label: e.group.label || 'Stage', steps: e.group.steps || [] });
  }
  return [...seen.values()];
}

// Whether a turn stamp is filed in turn record `rec`.
function inTale(ref, rec) {
  if (!ref || ref.kind !== 'turn' || !rec || ref.slot !== rec.slot) return false;
  if (ref.turnId) return ref.turnId === rec.id;
  return Math.max(1, Number(ref.turn) || 1) === Number(rec.number);
}

/** The stage scene `scene` is in: its own stageId, else the group it was
 *  filed at, else the group of its first turn step, else ''. */
export function sceneStageId(campaign, scene) {
  if (!scene) return '';
  if (scene.stageId) return scene.stageId;
  const r = scene.storyRef;
  if (r && r.groupId) return r.groupId;
  const slot = r && r.slot;
  for (const id of sceneSteps(scene)) {
    const f = slot ? findTurnStep(campaign, slot, id) : null;
    if (f) return f.group.id;
  }
  return '';
}

/** The one Encounter of a scene (its oldest, before oneEncounterPerScene
 *  has run), or null. */
export function sceneEncounter(campaign, sceneId) {
  const list = (((campaign && campaign.entities) || {}).items || []).filter((e) => isPlayEncounter(e) && e.sceneId === sceneId).sort(byCreated);
  return list[0] || null;
}

/** The Encounter the Navigator's Story card shows (direct request,
 *  2026-12-30): the one the Composer holds, else the Active one (the
 *  newest, if several), else the latest scene's. Null when there is none. */
export function navigatorEncounter(campaign) {
  const items = (campaign && campaign.entities && campaign.entities.items) || [];
  const heldId = campaign && campaign.context && campaign.context.encounter && campaign.context.encounter.id;
  const held = heldId ? items.find((e) => e && e.id === heldId && isPlayEncounter(e)) : null;
  if (held) return held;
  const active = items.filter((e) => isPlayEncounter(e) && e.status === 'active').sort(byCreated);
  if (active.length) return active[active.length - 1];
  const scenes = (campaign && campaign.scenes) || [];
  const sc = scenes[scenes.length - 1];
  return sc ? sceneEncounter(campaign, sc.id) : null;
}

/** Adds `text` to the end of Encounter `encId`'s Encounter Notes (for
 *  Journal), a blank line after what is there: where everything the
 *  Navigator rolls or generates goes (direct request, 2026-12-31).
 *  Unchanged (the same object) when there is nothing to add or no such
 *  Encounter. */
export function appendEncounterNotes(campaign, encId, text) {
  const add = String(text || '').trim();
  const e = getEntity(campaign, encId);
  if (!add || !isPlayEncounter(e)) return campaign;
  const now = String(e.journalNotes || '').replace(/\s+$/, '');
  return updateEntity(campaign, encId, { journalNotes: now ? `${now}\n\n${add}` : add });
}

/** Another row picked for a roll already in the notes: its last copy of
 *  `oldText` becomes `newText`. Unchanged when the notes no longer hold it. */
export function reviseEncounterNotes(campaign, encId, oldText, newText) {
  const e = getEntity(campaign, encId);
  if (!e || !oldText) return campaign;
  const now = String(e.journalNotes || '');
  const value = replaceLastText(now, oldText, newText);
  return value === now ? campaign : updateEntity(campaign, encId, { journalNotes: value });
}

// Scenes in a stage, in the GM's order: a reordered stage gives every scene
// a stageOrder; a scene added since comes after them, by when it was made.
function stageSort(a, b) {
  const x = Number.isFinite(a.stageOrder) ? a.stageOrder : Infinity;
  const y = Number.isFinite(b.stageOrder) ? b.stageOrder : Infinity;
  return x !== y ? x - y : byCreated(a, b);
}

/** One Tale as the Timeline shows it: { tale, stages: [{ stage, scenes:
 *  [{ scene, encounter, stepIds }], loose: [Encounter] }] }. `loose` are the
 *  tale's Encounters in no scene. A scene whose stage isn't in the list goes
 *  in the first stage. `turnId` defaults to the turn being played. Needs
 *  the overlaid document. */
export function taleView(campaign, slot, turnId = '') {
  const recs = listTurnRecords(campaign, slot);
  const tale = recs.find((t) => t.id === turnId) || currentTurnRecord(campaign, slot) || recs[recs.length - 1] || null;
  const stages = taleStages(campaign, slot).map((stage) => ({ stage, scenes: [], loose: [] }));
  if (!tale || !stages.length) return { tale, stages };
  const stageOf = (id) => stages.find((s) => s.stage.id === id) || stages[0];
  const scenes = ((campaign.scenes || []).filter((s) => s && inTale(s.storyRef, tale))).sort(stageSort);
  const sceneIds = new Set((campaign.scenes || []).map((s) => s && s.id));
  for (const s of scenes) stageOf(sceneStageId(campaign, s)).scenes.push({ scene: s, encounter: sceneEncounter(campaign, s.id), stepIds: sceneSteps(s) });
  for (const e of ((campaign.entities && campaign.entities.items) || []).filter((x) => isPlayEncounter(x) && inTale(x.storyRef, tale) && !(x.sceneId && sceneIds.has(x.sceneId))).sort(byCreated)) {
    stageOf(e.storyRef.groupId || '').loose.push(e);
  }
  return { tale, stages };
}

// --- one Encounter per scene ------------------------------------------------

function renumber(c) { numberScenes(c); }

/** Every scene has exactly one Encounter. A scene with several is split:
 *  the oldest stays, each other one becomes its own scene right after it,
 *  in the same stage, taking the turn steps it plays (its turnStepIds) and
 *  their logged entries. A scene with none gets one named from the scene
 *  (its description is the Encounter's), Active for the scene being played
 *  (the Composer then edits it), Complete for an earlier one, Inactive for
 *  one set aside. The scene being played stays the last one. Returns the
 *  campaign itself when every scene already has one. */
export function oneEncounterPerScene(campaign) {
  const scenes = (campaign && campaign.scenes) || [];
  if (!scenes.length) return campaign;
  const encs = ((campaign.entities && campaign.entities.items) || []).filter(isPlayEncounter);
  const bySceneId = new Map();
  for (const e of encs) if (e.sceneId) { if (!bySceneId.has(e.sceneId)) bySceneId.set(e.sceneId, []); bySceneId.get(e.sceneId).push(e); }
  if (scenes.every((s) => !s || (bySceneId.get(s.id) || []).length === 1)) return campaign;

  let next = clone(campaign);
  const heldId = next.context && next.context.encounter && next.context.encounter.id;
  const lastId = scenes[scenes.length - 1] && scenes[scenes.length - 1].id;
  const out = [];
  let liveSceneId = lastId;
  for (const s of next.scenes) {
    if (!s) continue;
    const mine = ((next.entities.items || []).filter((e) => isPlayEncounter(e) && e.sceneId === s.id)).sort(byCreated);
    if (mine.length <= 1) { out.push(s); continue; }
    const group = [s];
    const steps = sceneSteps(s);
    let k = 0;
    for (const e of mine.slice(1)) {
      k += 1;
      const moved = (Array.isArray(e.turnStepIds) ? e.turnStepIds : []).filter((id) => steps.includes(id));
      const ns = {
        id: newId('scn'), number: 0, createdAt: e.createdAt || s.createdAt, ...blankScene(),
        summary: e.name || plain(e.overview) || '',
        protagonistIds: (e.protagonistIds || []).slice(), antagonistIds: (e.antagonistIds || []).slice(),
        bystanderIds: (e.bystanderIds || []).slice(), assetIds: (e.assetIds || []).slice(),
        locationIds: encounterLocationIds(next, e), spansSteps: moved, splitFrom: s.id,
      };
      if (s.storyRef) ns.storyRef = { ...s.storyRef };
      if (s.stageId) ns.stageId = s.stageId;
      if (Number.isFinite(s.stageOrder)) ns.stageOrder = s.stageOrder + k / 1000;
      if (s.inactive) ns.inactive = true;
      if (moved.length) s.spansSteps = sceneSteps(s).filter((id) => !moved.includes(id));
      for (const j of next.journal || []) {
        if (j && j.sceneId === s.id && j.storyRef && moved.includes(j.storyRef.stepId)) j.sceneId = ns.id;
      }
      const rec = getEntity(next, e.id);
      rec.sceneId = ns.id;
      if (heldId === e.id && s.id === lastId) liveSceneId = ns.id;
      group.push(ns);
    }
    // The scene being played stays last, so the Composer keeps its scene.
    if (s.id === lastId) {
      const live = group.find((x) => x.id === liveSceneId) || s;
      out.push(...group.filter((x) => x !== live), live);
    } else out.push(...group);
  }
  next.scenes = out;

  // A scene with no Encounter gets one.
  const keepActive = next.entities && next.entities.activeId;
  const live = next.scenes[next.scenes.length - 1];
  for (const s of next.scenes.slice()) {
    if (!s || (next.entities.items || []).some((e) => isPlayEncounter(e) && e.sceneId === s.id)) continue;
    const isLive = s === live && !s.inactive;
    const made = createEntity(next, { type: 'conflict', name: firstLine(s.summary) || `Scene ${s.number || ''}`.trim() });
    next = made.campaign;
    const rec = getEntity(next, made.id);
    const sc = next.scenes.find((x) => x.id === s.id);
    Object.assign(rec, {
      sceneId: sc.id, sceneNumber: sc.number, createdAt: sc.createdAt || rec.createdAt,
      overview: plain(sc.summary), status: isLive ? 'active' : sc.inactive ? 'inactive' : 'complete',
      turnStepIds: sceneSteps(sc).slice(),
      protagonistIds: (sc.protagonistIds || []).slice(), antagonistIds: (sc.antagonistIds || []).slice(),
      bystanderIds: (sc.bystanderIds || []).slice(), assetIds: (sc.assetIds || []).slice(), locationIds: (sc.locationIds || []).slice(),
      madeForScene: true,
    });
    if ((sc.locationIds || [])[0]) rec.locationId = sc.locationIds[0];
    if (sc.storyRef) rec.storyRef = { ...sc.storyRef };
    // The scene being played: the Composer edits its new Encounter, keeping
    // what the Composer already holds for the scene.
    const held = next.context && next.context.encounter && next.context.encounter.id;
    if (isLive && !(held && getEntity(next, held))) {
      next = { ...next, context: { ...(next.context || {}), encounter: { ...composerEncounterFields(next), id: made.id, name: rec.name, status: 'active' } } };
      next = saveComposerEncounter(next).campaign;
    }
  }
  next.entities.activeId = keepActive === undefined ? null : keepActive;
  renumber(next);
  return next;
}

// --- moving scenes and steps (the Timeline's edit mode) ----------------------

const turnOf = (c, scene) => {
  const r = scene && scene.storyRef;
  if (!r || r.kind !== 'turn') return null;
  return listTurnRecords(c, r.slot).find((t) => inTale(r, t)) || null;
};

/** Why scene `sceneId` can't go to stage `stageId`: 'has-steps' when it
 *  would leave its stage holding turn steps (they must be reassigned to
 *  another scene first), 'no-scene' or 'no-stage', else ''. */
export function sceneMoveBlocked(campaign, sceneId, stageId) {
  const scene = (campaign.scenes || []).find((s) => s && s.id === sceneId);
  if (!scene || !turnOf(campaign, scene)) return 'no-scene';
  const slot = scene.storyRef.slot;
  if (!taleStages(campaign, slot).some((st) => st.id === stageId)) return 'no-stage';
  // Only steps still in the turn-step list count (the Timeline shows no
  // others): a scene that shows no steps can always change stage.
  if (sceneStageId(campaign, scene) !== stageId && sceneSteps(scene).some((id) => findTurnStep(campaign, slot, id))) return 'has-steps';
  return '';
}

/** Moves scene `sceneId` within its Tale: into stage `stageId` (only when it
 *  holds no turn steps, unless that is its own stage), before scene
 *  `beforeId` there, or last. Its Encounter is filed with it. Every scene
 *  of the stage then has a stageOrder. Unchanged when refused. */
export function moveSceneInTale(campaign, sceneId, stageId, beforeId = '') {
  if (sceneMoveBlocked(campaign, sceneId, stageId) || sceneId === beforeId) return campaign;
  const next = clone(campaign);
  const scene = next.scenes.find((s) => s.id === sceneId);
  const tale = turnOf(next, scene);
  const slot = scene.storyRef.slot;
  const stage = taleStages(next, slot).find((st) => st.id === stageId);
  if (sceneStageId(next, scene) !== stageId) {
    scene.stageId = stageId;
    const { stepId, stepIndex, total, ...rest } = scene.storyRef;
    scene.storyRef = { ...rest, groupId: stage.id, groupLabel: stage.label };
    scene.spansSteps = [];
    for (const e of next.entities.items || []) if (isPlayEncounter(e) && e.sceneId === sceneId) e.storyRef = { ...scene.storyRef };
  }
  const list = next.scenes.filter((s) => s && s.id !== sceneId && inTale(s.storyRef, tale) && sceneStageId(next, s) === stageId).sort(stageSort);
  const at = beforeId ? list.findIndex((s) => s.id === beforeId) : -1;
  list.splice(at < 0 ? list.length : at, 0, scene);
  list.forEach((s, i) => { s.stageOrder = i; });
  return sequenceTale(next, slot, tale.id);
}

/** Remembers the order Tale `turnId`'s scenes show in on the Timeline (each
 *  scene's taleSeq: stage by stage, then the GM's order in each) and
 *  renumbers the scenes to match. Changes `c` in place (pass a clone);
 *  needs the overlaid document. */
export function sequenceTale(c, slot, turnId) {
  const view = taleView(c, slot, turnId);
  view.stages.flatMap((st) => st.scenes).forEach((x, i) => { x.scene.taleSeq = i; });
  numberScenes(c);
  return c;
}

/** Where Tale `turnId`'s turn steps are played out of order: a scene,
 *  read in the Timeline's order, playing a step that comes before one an
 *  earlier scene plays. Each { sceneId, number, step, laterSceneId,
 *  laterNumber, laterStep }, step titles as plain text. Needs the overlaid
 *  document. */
export function taleStepOrderIssues(campaign, slot, turnId = '') {
  const seq = turnStepSequence(campaign, slot);
  const pos = new Map(seq.map((x, i) => [x.step.id, i]));
  const title = (id) => { const x = seq[pos.get(id)]; return x ? (plainStepTitle(stepTitleAndDetails(x.step.text).title || firstLine(x.step.text)) || 'Step') : 'Step'; };
  const out = [];
  let max = null;
  for (const { scene } of taleView(campaign, slot, turnId).stages.flatMap((st) => st.scenes)) {
    const mine = sceneSteps(scene).filter((id) => pos.has(id)).sort((a, b) => pos.get(a) - pos.get(b));
    for (const id of mine) {
      if (max && pos.get(id) < pos.get(max.stepId) && max.sceneId !== scene.id) {
        out.push({ sceneId: scene.id, number: scene.number, step: title(id), laterSceneId: max.sceneId, laterNumber: max.number, laterStep: title(max.stepId) });
      }
    }
    for (const id of mine) if (!max || pos.get(id) > pos.get(max.stepId)) max = { stepId: id, sceneId: scene.id, number: scene.number };
  }
  return out;
}

/** The step-order problems moving a scene (moveSceneInTale's arguments)
 *  would add: [] when it adds none. Needs the overlaid document. */
export function sceneMoveOrderIssues(campaign, sceneId, stageId, beforeId = '') {
  const scene = (campaign.scenes || []).find((s) => s && s.id === sceneId);
  const tale = turnOf(campaign, scene);
  if (!tale) return [];
  const slot = scene.storyRef.slot;
  const key = (x) => `${x.sceneId}>${x.step}`;
  const had = new Set(taleStepOrderIssues(campaign, slot, tale.id).map(key));
  return taleStepOrderIssues(moveSceneInTale(campaign, sceneId, stageId, beforeId), slot, tale.id).filter((x) => !had.has(key(x)));
}

/** A step-order warning for the GM: what is out of order, and the way out. */
export function stepOrderWarning(issues) {
  const lines = issues.slice(0, 4).map((x) => `Scene ${x.number} plays "${x.step}", which comes before "${x.laterStep}" in Scene ${x.laterNumber}.`);
  return `Turn steps would be out of order:\n${lines.join('\n')}${issues.length > 4 ? `\n…and ${issues.length - 4} more.` : ''}\n\nReassign the turn steps to other scenes first (each step's Move to… list). Go ahead anyway?`;
}

/** Moves turn step `stepId` from scene `fromId` to scene `toId` of the same
 *  Tale, with its logged entries and its place on the scenes' Encounters.
 *  Unchanged when either scene isn't in that Tale or the step isn't in
 *  `fromId`. */
export function moveStepToScene(campaign, fromId, stepId, toId) {
  const from = (campaign.scenes || []).find((s) => s && s.id === fromId);
  const to = (campaign.scenes || []).find((s) => s && s.id === toId);
  const tale = turnOf(campaign, from);
  if (!from || !to || fromId === toId || !tale || !inTale(to.storyRef, tale) || !sceneSteps(from).includes(stepId)) return campaign;
  const next = clone(campaign);
  const f = next.scenes.find((s) => s.id === fromId);
  const t = next.scenes.find((s) => s.id === toId);
  f.spansSteps = sceneSteps(f).filter((id) => id !== stepId);
  t.spansSteps = [...new Set([...sceneSteps(t), stepId])];
  for (const j of next.journal || []) if (j && j.sceneId === fromId && j.storyRef && j.storyRef.stepId === stepId) j.sceneId = toId;
  const lead = sceneEncounter(next, toId);
  for (const e of next.entities.items || []) {
    if (!isPlayEncounter(e)) continue;
    if (e.sceneId === fromId && Array.isArray(e.turnStepIds)) e.turnStepIds = e.turnStepIds.filter((id) => id !== stepId);
    if (lead && e.id === lead.id) e.turnStepIds = [...new Set([...(e.turnStepIds || []), stepId])];
  }
  return next;
}

/** The Encounters in no scene (none named, or the one named is gone), which
 *  a new scene can take instead of a new Encounter; oldest first. */
export function encountersWithoutScene(campaign) {
  const sceneIds = new Set(((campaign && campaign.scenes) || []).map((s) => s && s.id));
  return (((campaign && campaign.entities) || {}).items || []).filter((e) => isPlayEncounter(e) && !(e.sceneId && sceneIds.has(e.sceneId))).sort(byCreated);
}

/** A new scene in stage `stageId` of Tale `turnId` on `slot`, with its
 *  Encounter: `encounterId`, one in no scene, or a new one named `name`
 *  (both made at once, so the scene's description is the Encounter's). It
 *  holds no turn steps and goes last in the stage. It is not the scene
 *  being played: it goes before that one. Returns { campaign, sceneId,
 *  encounterId }, the campaign unchanged when the tale or stage is unknown.
 *  Needs the overlaid document. */
export function newSceneInStage(campaign, { slot, turnId, stageId, encounterId = '', name = '', at } = {}) {
  const tale = listTurnRecords(campaign, slot).find((t) => t.id === turnId);
  const stage = taleStages(campaign, slot).find((st) => st.id === stageId);
  const none = { campaign, sceneId: null, encounterId: null };
  if (!tale || !stage) return none;
  const orphan = encounterId ? encountersWithoutScene(campaign).find((e) => e.id === encounterId) : null;
  if (encounterId && !orphan) return none;
  let next = clone(campaign);
  if (!Array.isArray(next.scenes)) next.scenes = [];
  const ref = { kind: 'turn', slot, turnId: tale.id, turn: tale.number, groupId: stage.id, groupLabel: stage.label };
  const summary = String(name || (orphan && orphan.name) || '').trim() || `New scene in ${stage.label}`;
  // Numbered after the others, so the scene being played keeps its number.
  const number = next.scenes.reduce((n, s) => Math.max(n, Number(s && s.number) || 0), 0) + 1;
  const scene = { id: newId('scn'), number, createdAt: at || new Date().toISOString(), summary, storyRef: ref, stageId: stage.id, spansSteps: [], ...blankScene() };
  const last = next.scenes[next.scenes.length - 1];
  if (last && !last.inactive) next.scenes.splice(next.scenes.length - 1, 0, scene); else next.scenes.push(scene);
  let encId;
  if (orphan) {
    encId = orphan.id;
    const e = getEntity(next, encId);
    e.sceneId = scene.id; e.storyRef = { ...ref };
    if (e.status === 'active') e.status = 'inactive';
  } else {
    const keepActive = next.entities && next.entities.activeId;
    const made = createEntity(next, { type: 'conflict', name: summary });
    next = made.campaign;
    encId = made.id;
    Object.assign(getEntity(next, encId), { sceneId: scene.id, storyRef: { ...ref }, overview: summary, status: 'inactive', turnStepIds: [], madeForScene: true });
    next.entities.activeId = keepActive === undefined ? null : keepActive;
  }
  getEntity(next, encId).sceneNumber = number;
  // Numbered where it shows: after the scenes before it on the Timeline.
  sequenceTale(next, slot, tale.id);
  return { campaign: next, sceneId: scene.id, encounterId: encId };
}

/** The steps of scene `sceneId`, each { id, title, text, stageLabel, index,
 *  total }, in the order the scene holds them: the Encounter record's turn
 *  step rows. Needs the overlaid document. */
export function sceneStepRows(campaign, sceneId) {
  const scene = ((campaign && campaign.scenes) || []).find((s) => s && s.id === sceneId);
  const slot = scene && scene.storyRef && scene.storyRef.slot;
  if (!slot) return [];
  return sceneSteps(scene).map((id) => {
    const f = findTurnStep(campaign, slot, id);
    return f ? { id, text: String(f.step.text || ''), stageLabel: f.group.label || '', index: f.index, total: f.total } : null;
  }).filter(Boolean);
}

// --- a scene's turn steps are its Encounter's goals -------------------------
// The scene can hold any amount of other play, but its turn steps must all be
// done before its Encounter is Complete. Done steps are the Encounter's
// stepsDone; a step no longer in the scene is ignored, never deleted.

/** The turn steps of Encounter `encId`'s scene not yet done, in order. */
export function unfinishedSceneSteps(campaign, encId) {
  const e = getEntity(campaign, encId);
  if (!isPlayEncounter(e) || !e.sceneId) return [];
  const scene = (campaign.scenes || []).find((s) => s && s.id === e.sceneId);
  const done = new Set(Array.isArray(e.stepsDone) ? e.stepsDone : []);
  return sceneSteps(scene).filter((id) => !done.has(id));
}

/** Marks one of the scene's turn steps done on its Encounter, or not. */
export function setSceneStepDone(campaign, encId, stepId, done = true) {
  const e = getEntity(campaign, encId);
  if (!isPlayEncounter(e)) return campaign;
  const had = Array.isArray(e.stepsDone) ? e.stepsDone : [];
  if (had.includes(stepId) === !!done) return campaign;
  const next = clone(campaign);
  const rec = getEntity(next, encId);
  rec.stepsDone = done ? [...had, stepId] : had.filter((id) => id !== stepId);
  return next;
}

// --- a turn step picked in the Navigator ------------------------------------
// Picking a step (its arrows, or one from Up next) asks where it is played:
// in the active scene, or a new scene, and whether a new one becomes the
// active scene (only one is). A step already in a scene of this Campaign
// Turn just becomes the current step.

/** What the Navigator asks about step `stepId` on `slot`: { held } the
 *  scene of this turn that already plays it (nothing to ask), else
 *  { active } the scene being played (null when there is none), with the
 *  step's `title`. Null when it isn't a step of the workflow. Needs the
 *  overlaid document. */
export function stepSceneQuestion(campaign, slot, stepId) {
  const e = turnStepSequence(campaign, slot).find((x) => x.step.id === stepId);
  if (!e) return null;
  const held = stepOwner(campaign, { slot, turn: campaignTurnFor(campaign, slot) }, stepId);
  const active = held ? null : activeSceneFor(campaign, slot);
  return { held, active: active && !active.inactive ? active : null, title: plainStepTitle(stepTitleAndDetails(e.step.text).title || firstLine(e.step.text)) || 'This step' };
}

/** Makes `stepId` the current step on `slot` and plays it in a scene:
 *  `into` 'active' adds it to the scene being played (its Encounter's goals
 *  too); 'new' (or no scene being played) starts a scene for it in its stage
 *  of the current Tale, with an Encounter named for the step and its details
 *  as the overview. With `makeActive` the new scene is the one being
 *  played: last in campaign.scenes, its Encounter Active and in the
 *  Composer; otherwise it waits behind the active one. A step already in a
 *  scene of this turn only becomes current. Needs the overlaid document. */
export function playStepInScene(campaign, slot, stepId, { into = 'active', makeActive = true, at } = {}) {
  const e = turnStepSequence(campaign, slot).find((x) => x.step.id === stepId);
  if (!e) return campaign;
  let next = { ...campaign, turnStepProgress: { ...(campaign.turnStepProgress || {}), [slot]: clone(e.progress) } };
  const turn = campaignTurnFor(next, slot);
  if (stepOwner(next, { slot, turn }, stepId)) return next;
  const active = activeSceneFor(next, slot);
  if (into === 'active' && active && !active.inactive) {
    next = clone(next);
    const sc = next.scenes.find((s) => s.id === active.id);
    sc.spansSteps = [...new Set([...sceneSteps(sc), stepId])];
    const lead = sceneEncounter(next, sc.id);
    if (lead) { const rec = getEntity(next, lead.id); rec.turnStepIds = [...new Set([...(rec.turnStepIds || []), stepId])]; }
    return next;
  }
  let rec = currentTurnRecord(next, slot);
  if (!rec || rec.number !== turn) { next = startTurnRecord(next, slot, turn, { at }); rec = currentTurnRecord(next, slot); }
  const parts = stepTitleAndDetails(e.step.text);
  const title = plainStepTitle(parts.title || firstLine(e.step.text)) || 'New scene';
  const made = newSceneInStage(next, { slot, turnId: rec.id, stageId: e.group.id, name: title, at });
  if (!made.sceneId) return next;
  next = made.campaign;
  const total = (e.group.steps || []).length;
  const ref = { kind: 'turn', slot, turnId: rec.id, turn: rec.number, groupId: e.group.id, groupLabel: e.group.label || '', stepId, stepIndex: e.index, total };
  const sc = next.scenes.find((s) => s.id === made.sceneId);
  Object.assign(sc, { spansSteps: [stepId], summary: narrateSteps(slot, [e.step]) || title, storyRef: { ...ref } });
  Object.assign(getEntity(next, made.encounterId), {
    name: title, turnStepIds: [stepId], storyRef: { ...ref },
    overview: [`Turn ${rec.number}: ${e.group.label || 'Step'} ${e.index + 1}/${total}`, parts.details].filter(Boolean).join('\n\n'),
  });
  if (!makeActive) return next;
  next.scenes = [...next.scenes.filter((s) => s.id !== sc.id), sc];
  next = setEncounterStatus(next, made.encounterId, 'active');
  return loadEncounterIntoComposer(next, made.encounterId);
}

/** Plays turn step `stepId` (the current one) in Encounter `encId`'s scene:
 *  the Navigator's Add to Scene (direct request, 2026-12-27). The step joins
 *  that scene and the Encounter's goals, leaving any other scene of this
 *  Campaign Turn that had it, with its logged entries. An Encounter in no
 *  scene gets one in the step's stage of the current Tale. Unchanged when
 *  either is unknown, or the Encounter's scene is in another Tale or set
 *  aside. Needs the overlaid document. */
export function addStepToEncounter(campaign, slot, stepId, encId, { at } = {}) {
  const e = turnStepSequence(campaign, slot).find((x) => x.step.id === stepId);
  if (!e || !isPlayEncounter(getEntity(campaign, encId))) return campaign;
  const turn = campaignTurnFor(campaign, slot);
  let next = campaign;
  let rec = currentTurnRecord(next, slot);
  if (!rec || rec.number !== turn) { next = startTurnRecord(next, slot, turn, { at }); rec = currentTurnRecord(next, slot); }
  let sceneId = getEntity(next, encId).sceneId;
  let sc = sceneId && (next.scenes || []).find((s) => s && s.id === sceneId);
  if (!sc) {
    const made = newSceneInStage(next, { slot, turnId: rec.id, stageId: e.group.id, encounterId: encId, at });
    if (!made.sceneId) return campaign;
    next = made.campaign; sceneId = made.sceneId;
  } else if (sc.inactive || !inTale(sc.storyRef, rec)) return campaign;
  const owner = stepOwner(next, { slot, turn }, stepId);
  next = clone(next);
  sc = next.scenes.find((s) => s.id === sceneId);
  if (owner && owner.id !== sceneId) {
    const f = next.scenes.find((s) => s.id === owner.id);
    f.spansSteps = sceneSteps(f).filter((id) => id !== stepId);
    for (const j of next.journal || []) if (j && j.sceneId === owner.id && j.storyRef && j.storyRef.stepId === stepId) j.sceneId = sceneId;
    for (const x of next.entities.items || []) {
      if (!isPlayEncounter(x) || x.sceneId !== owner.id) continue;
      if (Array.isArray(x.turnStepIds)) x.turnStepIds = x.turnStepIds.filter((id) => id !== stepId);
      // No longer at this step: stamped with the scene's next step, or none.
      if (x.storyRef && x.storyRef.stepId === stepId) {
        const rest = sceneSteps(f)[0];
        const r = rest && findTurnStep(next, slot, rest);
        x.storyRef = r ? { ...x.storyRef, stepId: rest, stepIndex: r.index, groupId: r.group.id, groupLabel: r.group.label || '', total: r.total } : (({ stepId: _s, stepIndex: _i, ...k }) => k)(x.storyRef);
      }
    }
  }
  sc.spansSteps = [...new Set([...sceneSteps(sc), stepId])];
  const enc = getEntity(next, encId);
  enc.turnStepIds = [...new Set([...(Array.isArray(enc.turnStepIds) ? enc.turnStepIds : []), stepId])];
  const ref = { kind: 'turn', slot, turnId: rec.id, turn: rec.number, groupId: e.group.id, groupLabel: e.group.label || '', stepId, stepIndex: e.index, total: (e.group.steps || []).length };
  if (!enc.storyRef || !enc.storyRef.stepId || !inTale(enc.storyRef, rec)) enc.storyRef = { ...ref };
  if (!sc.storyRef || !inTale(sc.storyRef, rec)) sc.storyRef = { ...ref };
  return next;
}

/** The Encounters Add to Scene can give step `stepId` to: every one not
 *  already playing it, in a scene of the current Tale or in none. */
export function stepEncounterChoices(campaign, slot, stepId) {
  const rec = currentTurnRecord(campaign, slot);
  const scenes = new Map(((campaign && campaign.scenes) || []).filter(Boolean).map((s) => [s.id, s]));
  return (((campaign && campaign.entities) || {}).items || []).filter((x) => {
    if (!isPlayEncounter(x)) return false;
    const s = x.sceneId && scenes.get(x.sceneId);
    if (!s) return true;
    return !s.inactive && !!rec && inTale(s.storyRef, rec) && !sceneSteps(s).includes(stepId);
  });
}
