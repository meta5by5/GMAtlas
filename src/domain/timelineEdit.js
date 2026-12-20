// timelineEdit.js — the Timeline's edit mode (design/adr/story-structure.md):
// rename, delete and re-file every entry, revising the records the tree is
// drawn from. A scene's place is its storyRef; an Encounter's is its sceneId
// (under a scene) or its own storyRef; a logged turn step's is its journal
// entry's storyRef. Acts and Campaign Turn records are campaign.story.acts /
// campaign.story.turns.
//
// Pure functions only: each takes a campaign and returns a new one (or the
// same one when there is nothing to do).

import { removeEntity, getEntity, addRelationship } from './entities.js';
import { loadEncounterIntoComposer } from './encounters.js';
import { listTurnRecords, sceneSteps, stepOwner } from './storyStructure.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

const STEP_FIELDS = ['groupId', 'groupLabel', 'stepId', 'stepIndex', 'total'];
const encounters = (c) => ((c.entities && c.entities.items) || []).filter((e) => e && e.type === 'conflict' && !e.campaignTurnId && !e.storyActId);
const sceneById = (c, id) => (c.scenes || []).find((s) => s.id === id) || null;
const journalById = (c, id) => (c.journal || []).find((j) => j.id === id) || null;
const turnRecord = (c, id) => ((c.story && c.story.turns) || []).find((t) => t.id === id) || null;

/** Every storyRef-carrying record: scenes, Encounters, journal entries. */
function stamped(c) {
  return [...(c.scenes || []), ...encounters(c), ...(c.journal || [])].filter((x) => x && x.storyRef);
}

function setRef(rec, ref) {
  if (ref) rec.storyRef = { ...ref }; else delete rec.storyRef;
}

/** A move target, as the Timeline's "Move to" list and drop targets encode
 *  it: 'opening', 'act::ID', 'turn::ID' (a Campaign Turn, before its first
 *  step), 'step::TURNID::STEPID' (a turn step of that turn) or 'scene::ID'.
 *  Returns a storyRef ({kind:'act'|'turn', ...}) or {kind:'scene', sceneId},
 *  or null when it names nothing. */
export function resolveStoryTarget(campaign, value) {
  const [kind, a, b] = String(value || '').split('::');
  if (kind === 'opening') return { kind: 'act', actId: null };
  if (kind === 'act') return ((campaign.story && campaign.story.acts) || []).some((x) => x.id === a) ? { kind: 'act', actId: a } : null;
  if (kind === 'scene') return sceneById(campaign, a) ? { kind: 'scene', sceneId: a } : null;
  const rec = turnRecord(campaign, a);
  if (!rec) return null;
  const turn = { kind: 'turn', slot: rec.slot, turnId: rec.id, turn: rec.number };
  if (kind === 'turn') return turn;
  if (kind !== 'step' || !b) return null;
  // The step's group/position come from whatever was already stamped with
  // it: in this turn first, else on the same workflow.
  const refs = stamped(campaign).map((x) => x.storyRef).filter((r) => r.kind === 'turn' && r.stepId === b && r.slot === rec.slot);
  const src = refs.find((r) => r.turnId === rec.id) || refs[0];
  if (!src) return null;
  const step = {};
  for (const f of STEP_FIELDS) if (src[f] !== undefined) step[f] = src[f];
  return { ...turn, ...step };
}

// Two turn stamps name the same Campaign Turn (one may lack turnId).
function sameTurn(a, b) {
  if (!a || !b || a.kind !== 'turn' || b.kind !== 'turn') return false;
  if (a.turnId && b.turnId) return a.turnId === b.turnId;
  return a.slot === b.slot && Math.max(1, Number(a.turn) || 1) === Math.max(1, Number(b.turn) || 1);
}

// The turn stamps of the steps scene `s` covers: its own, or (filed in an
// act) each of its logged steps'.
function coveredStepTurns(c, s) {
  const steps = sceneSteps(s);
  if (!steps.length) return [];
  if (s.storyRef && s.storyRef.kind === 'turn') return [s.storyRef];
  return (c.journal || []).filter((j) => j && j.sceneId === s.id && j.storyRef && j.storyRef.kind === 'turn' && steps.includes(j.storyRef.stepId)).map((j) => j.storyRef);
}

/** Whether moveStoryItem would move this entry to `target` (the Timeline's
 *  Move to list offers only these). A turn step never leaves its Campaign
 *  Turn, and neither does a scene that plays turn steps; a logged step goes
 *  into another scene of its turn only when no scene has it (its scene was
 *  deleted). */
export function canMoveStoryItem(campaign, kind, id, target) {
  const t = resolveStoryTarget(campaign, target);
  if (!t) return false;
  if (kind === 'encounter') return encounters(campaign).some((x) => x.id === id);
  if (kind === 'scene') {
    const scene = sceneById(campaign, id);
    if (!scene || (t.kind === 'scene' && t.sceneId === id)) return false;
    const dest = t.kind === 'scene' ? (sceneById(campaign, t.sceneId).storyRef || null) : t;
    return coveredStepTurns(campaign, scene).every((r) => sameTurn(r, dest));
  }
  if (kind === 'turn-step') {
    const j = journalById(campaign, id);
    if (!j) return false;
    const src = j.storyRef && j.storyRef.kind === 'turn' ? j.storyRef : null;
    if (t.kind === 'scene') {
      if (!src || !src.stepId || j.sceneId === t.sceneId) return false;
      const scene = sceneById(campaign, t.sceneId);
      if (scene.storyRef && scene.storyRef.kind === 'turn' && !sameTurn(scene.storyRef, src)) return false;
      return !stepOwner(campaign, src, src.stepId);
    }
    return src ? sameTurn(src, t) : t.kind !== 'turn';
  }
  return false;
}

/** Re-files one Timeline entry. `kind` is 'scene', 'encounter' or
 *  'turn-step'; `target` a resolveStoryTarget value. A scene takes its
 *  Encounters with it; an Encounter dropped on a scene goes under it, and
 *  anywhere else it hangs off the act or step directly; a scene dropped on
 *  a scene becomes its sibling. A turn step stays in its Campaign Turn: it
 *  moves within it, or (when no scene has it) into one of its scenes.
 *  Anything canMoveStoryItem refuses leaves the campaign as it was. */
export function moveStoryItem(campaign, kind, id, target) {
  if (!canMoveStoryItem(campaign, kind, id, target)) return campaign;
  const t = resolveStoryTarget(campaign, target);
  const next = clone(campaign);
  if (kind === 'scene') {
    const scene = sceneById(next, id);
    if (!scene || (t.kind === 'scene' && t.sceneId === id)) return campaign;
    const ref = t.kind === 'scene' ? (sceneById(next, t.sceneId).storyRef || null) : t;
    // Moving where it sits on the Timeline doesn't change the steps it plays.
    if (sceneSteps(scene).length || (scene.storyRef && scene.storyRef.kind === 'turn')) scene.spansSteps = [...sceneSteps(scene)];
    setRef(scene, ref);
    for (const e of encounters(next)) if (e.sceneId === id) setRef(e, ref);
    return next;
  }
  if (kind === 'encounter') {
    const e = encounters(next).find((x) => x.id === id);
    if (!e) return campaign;
    if (t.kind === 'scene') {
      const scene = sceneById(next, t.sceneId);
      e.sceneId = scene.id; e.sceneNumber = scene.number;
      setRef(e, scene.storyRef || null);
    } else {
      e.sceneId = null; e.sceneNumber = null;
      setRef(e, t);
    }
    return next;
  }
  if (kind === 'turn-step') {
    const j = journalById(next, id);
    if (!j) return campaign;
    // Into a scene: the scene now plays this step.
    if (t.kind === 'scene') {
      const scene = sceneById(next, t.sceneId);
      j.sceneId = scene.id;
      scene.spansSteps = [...new Set([...sceneSteps(scene), j.storyRef.stepId])];
      return next;
    }
    const dest = t;
    if (dest.kind === 'act') { setRef(j, { kind: 'act', actId: dest.actId }); return next; }
    const old = j.storyRef && j.storyRef.kind === 'turn' ? j.storyRef : null;
    const turnPart = { kind: 'turn', slot: dest.slot, turnId: dest.turnId, turn: dest.turn };
    const own = {};
    if (old) for (const f of STEP_FIELDS) if (old[f] !== undefined) own[f] = old[f];
    setRef(j, { ...turnPart, ...own });
    if (old && old.stepId) {
      const playedThere = (r) => r && r.kind === 'turn' && r.slot === old.slot && r.stepId === old.stepId
        && (old.turnId ? r.turnId === old.turnId : Number(r.turn) === Number(old.turn));
      for (const x of [...(next.scenes || []), ...encounters(next)]) {
        if (playedThere(x.storyRef)) x.storyRef = { ...x.storyRef, slot: dest.slot, turnId: dest.turnId, turn: dest.turn };
      }
    }
    return next;
  }
  return campaign;
}

/** Renames one entry: a scene's summary, an Encounter's name, an act's
 *  title, or a logged turn step's (or Campaign Turn change's) journal text,
 *  saved as plain text. */
export function renameStoryItem(campaign, kind, id, text) {
  const value = String(text == null ? '' : text).trim();
  if (!value) return campaign;
  const next = clone(campaign);
  if (kind === 'scene') { const s = sceneById(next, id); if (!s) return campaign; s.summary = value; return next; }
  if (kind === 'encounter') { const e = encounters(next).find((x) => x.id === id); if (!e) return campaign; e.name = value; return next; }
  if (kind === 'act') { const a = ((next.story && next.story.acts) || []).find((x) => x.id === id); if (!a) return campaign; a.title = value; return next; }
  if (kind === 'turn-step' || kind === 'campaign-turn') {
    const j = journalById(next, id);
    if (!j) return campaign;
    j.text = value; j.isHtml = false;
    return next;
  }
  return campaign;
}

/** Renumbers a Campaign Turn record (and every stamp carrying it). The
 *  record being played (a workflow's latest) moves that workflow's turn
 *  counter with it, so the next play stays in this turn. */
export function setTurnRecordNumber(campaign, turnId, number) {
  const n = Math.floor(Number(number));
  if (!Number.isFinite(n) || n < 1) return campaign;
  const next = clone(campaign);
  const rec = turnRecord(next, turnId);
  if (!rec) return campaign;
  rec.number = n;
  for (const x of stamped(next)) if (x.storyRef.kind === 'turn' && x.storyRef.turnId === turnId) x.storyRef = { ...x.storyRef, turn: n };
  const recs = listTurnRecords(next, rec.slot);
  if (recs[recs.length - 1] && recs[recs.length - 1].id === turnId) {
    if (rec.slot === 'colony') {
      if (!next.colony || typeof next.colony !== 'object') next.colony = {};
      next.colony.fields = { ...(next.colony.fields || {}), campaignTurn: n };
    } else if (rec.slot === 'starship' || rec.slot === 'warband') {
      next.party = { ...(next.party || {}), [`${rec.slot}CampaignTurn`]: n };
    }
  }
  return next;
}

/** Renumbers scenes 1..n in play order and keeps each Encounter's
 *  sceneNumber in step. */
function renumberScenes(c) {
  const num = new Map();
  (c.scenes || []).forEach((s, i) => { s.number = i + 1; num.set(s.id, i + 1); });
  for (const e of encounters(c)) if (e.sceneId && num.has(e.sceneId)) e.sceneNumber = num.get(e.sceneId);
}

/** Deletes one entry. A scene's Encounters stay, where the scene was; an
 *  Encounter is removed with its record; a logged turn step or Campaign
 *  Turn change removes its journal entry; an act's play moves to the act
 *  before it (or the Opening); a Campaign Turn's play moves to the turn
 *  before it on its workflow (or after it, for the first). */
export function deleteStoryItem(campaign, kind, id) {
  if (kind === 'encounter') return encounters(campaign).some((e) => e.id === id) ? removeEntity(campaign, id) : campaign;
  const next = clone(campaign);
  if (kind === 'scene') {
    if (!sceneById(next, id)) return campaign;
    next.scenes = next.scenes.filter((s) => s.id !== id);
    for (const e of encounters(next)) if (e.sceneId === id) { e.sceneId = null; e.sceneNumber = null; }
    // Its turn steps are free for another scene.
    for (const j of next.journal || []) if (j.sceneId === id) delete j.sceneId;
    renumberScenes(next);
    return next;
  }
  if (kind === 'turn-step' || kind === 'campaign-turn') {
    const gone = journalById(next, id);
    if (!gone) return campaign;
    next.journal = next.journal.filter((j) => j.id !== id);
    // A deleted turn step is free: its scene no longer plays it, unless the
    // step is logged again in that scene.
    const r = gone.storyRef;
    if (kind === 'turn-step' && r && r.kind === 'turn' && r.stepId) {
      const scene = gone.sceneId ? sceneById(next, gone.sceneId) : stepOwner(next, r, r.stepId);
      const again = scene && next.journal.some((j) => j.sceneId === scene.id && j.storyRef && j.storyRef.stepId === r.stepId);
      if (scene && !again && sceneSteps(scene).includes(r.stepId)) scene.spansSteps = sceneSteps(scene).filter((s) => s !== r.stepId);
    }
    return next;
  }
  if (kind === 'act') {
    const acts = (next.story && next.story.acts) || [];
    const i = acts.findIndex((a) => a.id === id);
    if (i < 0) return campaign;
    const into = i > 0 ? acts[i - 1].id : null;
    for (const x of stamped(next)) if (x.storyRef.kind === 'act' && x.storyRef.actId === id) x.storyRef = { ...x.storyRef, actId: into };
    const gone = acts.splice(i, 1)[0];
    acts.forEach((a, k) => { a.number = k + 1; });
    // The act's own record goes with it (linkStoryRecords).
    return gone.entityId && (next.entities.items || []).some((e) => e.id === gone.entityId) ? removeEntity(next, gone.entityId) : next;
  }
  if (kind === 'turn') {
    const rec = turnRecord(next, id);
    if (!rec) return campaign;
    const recs = listTurnRecords(next, rec.slot);
    const i = recs.findIndex((r) => r.id === id);
    const into = recs[i - 1] || recs[i + 1] || null;
    for (const x of stamped(next)) {
      const r = x.storyRef;
      if (r.kind !== 'turn' || r.turnId !== id) continue;
      if (into) x.storyRef = { ...r, turnId: into.id, turn: into.number };
      else { const { turnId, ...rest } = r; x.storyRef = rest; }
    }
    next.story.turns = next.story.turns.filter((t) => t.id !== id);
    // The turn's own record goes with it; its Encounters' links move with
    // their stamps (linkStoryRecords).
    return rec.entityId && next.entities && (next.entities.items || []).some((e) => e.id === rec.entityId) ? removeEntity(next, rec.entityId) : next;
  }
  return campaign;
}

// --- retelling from an earlier Encounter ------------------------------------
// A Complete (or set-aside) Encounter can be reopened to retell the story
// from it (direct request, 2026-11-27). What was filed after it on the same
// workflow is either set aside (kept, marked inactive and dimmed on the
// Timeline) or deleted, and play continues from its step and turn.

const ts = (x) => String((x && (x.createdAt || x.startedAt)) || '');

/** Whether a storyRef is on the same thread of play as `ref`: the same
 *  workflow for a turn stamp; any act stamp for an act stamp. */
function sameThread(r, ref) {
  if (!r || !ref) return false;
  if (ref.kind === 'turn') return r.kind === 'turn' && r.slot === ref.slot;
  return r.kind === 'act';
}

/** What was filed after Encounter `id` on its thread of play: Encounters,
 *  scenes, logged turn steps and Campaign Turn records, each list oldest
 *  first. Timeline nodes' own records aren't counted (they follow). */
export function laterStoryItems(campaign, id) {
  const enc = encounters(campaign).find((e) => e.id === id);
  const empty = { encounters: [], scenes: [], steps: [], turns: [], total: 0 };
  if (!enc || !enc.storyRef) return empty;
  const t = ts(enc);
  const ref = enc.storyRef;
  const after = (x) => ts(x) > t && sameThread(x.storyRef, ref);
  const out = {
    encounters: encounters(campaign).filter((e) => e.id !== id && after(e)),
    scenes: (campaign.scenes || []).filter((s) => after(s) && s.id !== enc.sceneId),
    steps: (campaign.journal || []).filter((j) => after(j)),
    turns: ref.kind === 'turn' ? listTurnRecords(campaign, ref.slot).filter((r) => ts(r) > t && r.id !== ref.turnId) : [],
  };
  out.total = out.encounters.length + out.scenes.length + out.steps.length + out.turns.length;
  return out;
}

function setTurnCounter(c, slot, n) {
  if (slot === 'colony') {
    if (!c.colony || typeof c.colony !== 'object') c.colony = {};
    c.colony.fields = { ...(c.colony.fields || {}), campaignTurn: n };
  } else if (slot === 'starship' || slot === 'warband') {
    c.party = { ...(c.party || {}), [`${slot}CampaignTurn`]: n };
  }
}

/** Reopens Encounter `id` (Active again) and continues the story from it.
 *  `mode` 'deactivate' keeps what came after it, set aside: Encounters
 *  Inactive, scenes, steps and turns marked `inactive`; 'delete' removes
 *  them (with the turns' own records). Then play goes back to it: its
 *  scene becomes the scene being played, and on a turn workflow the step
 *  and Campaign Turn it was played at become current. */
export function reopenEncounter(campaign, id, mode = 'deactivate') {
  const enc0 = encounters(campaign).find((e) => e.id === id);
  if (!enc0) return campaign;
  const later = laterStoryItems(campaign, id);
  let next = clone(campaign);
  const ids = (xs) => new Set(xs.map((x) => x.id));
  const encIds = ids(later.encounters); const sceneIds = ids(later.scenes); const stepIds = ids(later.steps); const turnIds = ids(later.turns);
  if (mode === 'delete') {
    const gone = [...encIds, ...later.turns.map((r) => r.entityId).filter(Boolean)];
    next.scenes = (next.scenes || []).filter((s) => !sceneIds.has(s.id));
    next.journal = (next.journal || []).filter((j) => !stepIds.has(j.id));
    if (next.story && Array.isArray(next.story.turns)) next.story.turns = next.story.turns.filter((r) => !turnIds.has(r.id));
    for (const eid of gone) if (encounters(next).some((e) => e.id === eid) || ((next.entities && next.entities.items) || []).some((e) => e.id === eid)) next = removeEntity(next, eid);
    for (const e of encounters(next)) if (e.sceneId && sceneIds.has(e.sceneId)) { e.sceneId = null; e.sceneNumber = null; }
    renumberScenes(next);
  } else {
    for (const e of encounters(next)) if (encIds.has(e.id)) e.status = 'inactive';
    for (const s of next.scenes || []) if (sceneIds.has(s.id)) s.inactive = true;
    for (const j of next.journal || []) if (stepIds.has(j.id)) j.inactive = true;
    for (const r of (next.story && next.story.turns) || []) if (turnIds.has(r.id)) r.inactive = true;
  }
  const enc = encounters(next).find((e) => e.id === id);
  enc.status = 'active';
  // Its scene is the one being played (the last in campaign.scenes). With
  // no scene of its own, a scene set aside or none at all can't be played
  // on, so a fresh one starts, filed where the Encounter was played (so it
  // is never filed at the step play just left).
  if (!Array.isArray(next.scenes)) next.scenes = [];
  const own = enc.sceneId ? next.scenes.findIndex((s) => s.id === enc.sceneId) : -1;
  if (own >= 0) {
    const [s] = next.scenes.splice(own, 1); delete s.inactive; next.scenes.push(s);
  } else {
    const last = next.scenes[next.scenes.length - 1];
    if (!last || last.inactive) {
      const number = next.scenes.reduce((n, s) => Math.max(n, Number(s.number) || 0), 0) + 1;
      next.scenes.push({ id: `scn_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, number, createdAt: new Date().toISOString(), summary: enc.name || '', storyRef: enc.storyRef ? { ...enc.storyRef } : undefined, protagonistIds: [], antagonistIds: [], bystanderIds: [], assetIds: [], locationIds: [], npcStates: {}, dismissedFactionIds: [] });
      if (!next.scenes[next.scenes.length - 1].storyRef) delete next.scenes[next.scenes.length - 1].storyRef;
    }
  }
  const r = enc.storyRef;
  if (r && r.kind === 'turn') {
    // Its turn record is live again, and the workflow is back at its step.
    for (const t of (next.story && next.story.turns) || []) if (t.id === r.turnId) delete t.inactive;
    setTurnCounter(next, r.slot, Math.max(1, Number(r.turn) || 1));
    if (r.groupId) {
      if (!next.turnStepProgress || typeof next.turnStepProgress !== 'object') next.turnStepProgress = {};
      next.turnStepProgress = { ...next.turnStepProgress, [r.slot]: { groupId: r.groupId, stepIndex: Math.max(0, Number(r.stepIndex) || 0), returnStack: [] } };
    }
  }
  // And it is the current Encounter: the Composer edits it.
  return loadEncounterIntoComposer(next, id);
}

// --- what a deleted Timeline entry leaves behind (direct request, 2026-12-14)
// Deleting a scene, an act, a Campaign Turn or an Encounter from the Timeline
// asks what to do with its Encounters, Conflicts and Locations: delete them
// (all, or one at a time), assign each to another scene, or leave it
// unassigned.

const RECORD_TYPES = new Set(['conflict', 'faction-conflict', 'location']);

/** The Encounters, Conflicts and Locations a Timeline entry holds, found
 *  BEFORE it is deleted: a scene's Encounters and places; an act's or a
 *  Campaign Turn's Encounters and its scenes' places; an Encounter's places
 *  and the Conflicts it is linked to (not the Encounter itself, which goes).
 *  Timeline nodes' own records are left out. Returns [{id, name, type}]. */
export function storyItemRecords(campaign, kind, id) {
  const scenes = campaign.scenes || [];
  let encs = [];
  let inScenes = [];
  if (kind === 'scene') {
    const sc = sceneById(campaign, id);
    if (!sc) return [];
    inScenes = [sc];
    encs = encounters(campaign).filter((e) => e.sceneId === id);
  } else if (kind === 'act' || kind === 'turn') {
    const match = (r) => !!r && (kind === 'act' ? r.kind === 'act' && r.actId === id : r.kind === 'turn' && r.turnId === id);
    inScenes = scenes.filter((sc) => match(sc.storyRef));
    const sceneIds = new Set(inScenes.map((sc) => sc.id));
    encs = encounters(campaign).filter((e) => match(e.storyRef) || (e.sceneId && sceneIds.has(e.sceneId)));
  } else if (kind === 'encounter') {
    const e = encounters(campaign).find((x) => x.id === id);
    if (!e) return [];
    encs = [e];
  } else return [];
  const out = new Map();
  const add = (rid) => { const e = rid && getEntity(campaign, rid); if (e && RECORD_TYPES.has(e.type) && !e.campaignTurnId && !e.storyActId && e.id !== (kind === 'encounter' ? id : '')) out.set(e.id, e); };
  for (const e of encs) {
    add(e.id);
    [e.locationId, ...(e.locationIds || [])].forEach(add);
    for (const r of e.relationships || []) { const t = getEntity(campaign, r.to); if (t && t.type === 'faction-conflict') add(t.id); }
  }
  for (const sc of inScenes) (sc.locationIds || []).forEach(add);
  return [...out.values()].map((e) => ({ id: e.id, name: e.name || 'Unnamed', type: e.type }));
}

/** One such record settled AFTER the entry is deleted. `choice`: 'delete'
 *  removes it; 'leave' leaves it unassigned (an Encounter loses its scene);
 *  'scene:<id>' assigns it to that scene (an Encounter is filed in it, a
 *  Location becomes one of its places, a Conflict is linked to its
 *  Encounter). An unknown record or scene changes nothing. */
export function settleStoryRecord(campaign, recordId, choice) {
  const rec = getEntity(campaign, recordId);
  if (!rec) return campaign;
  if (choice === 'new-scene') return newSceneForEncounter(campaign, recordId);
  if (choice === 'delete') return removeEntity(campaign, recordId);
  if (choice === 'leave') {
    if (rec.type !== 'conflict' || (rec.sceneId == null && rec.sceneNumber == null)) return campaign;
    const next = clone(campaign);
    const e = getEntity(next, recordId);
    e.sceneId = null; e.sceneNumber = null;
    return next;
  }
  const m = /^scene:(.+)$/.exec(String(choice || ''));
  const target = m ? sceneById(campaign, m[1]) : null;
  if (!target) return campaign;
  if (rec.type === 'conflict') {
    const next = clone(campaign);
    const e = getEntity(next, recordId);
    e.sceneId = target.id; e.sceneNumber = target.number;
    if (target.storyRef) e.storyRef = { ...target.storyRef };
    return next;
  }
  if (rec.type === 'location') {
    if ((target.locationIds || []).includes(recordId)) return campaign;
    const next = clone(campaign);
    const sc = sceneById(next, target.id);
    sc.locationIds = [...(sc.locationIds || []), recordId];
    return next;
  }
  const enc = [...encounters(campaign)].reverse().find((e) => e.sceneId === target.id);
  return enc ? addRelationship(campaign, enc.id, recordId) : campaign;
}

// --- Every Encounter is in a scene (direct request, 2026-12-14) -------------

/** Encounters in no scene: none named, or the one named is gone. Each is
 *  {id, name, type}, oldest first. */
export function orphanEncounters(campaign) {
  const sceneIds = new Set((campaign.scenes || []).map((s) => s && s.id));
  return encounters(campaign)
    .filter((e) => !e.sceneId || !sceneIds.has(e.sceneId))
    .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
    .map((e) => ({ id: e.id, name: e.name || 'Unnamed', type: e.type }));
}

/** A new scene for Encounter `encId`, filed where the Encounter was played
 *  and placed among the scenes by when it happened; the Encounter is in it
 *  and scenes renumber. Unchanged when there's no such Encounter. */
export function newSceneForEncounter(campaign, encId) {
  if (!encounters(campaign).some((e) => e.id === encId)) return campaign;
  const next = clone(campaign);
  if (!Array.isArray(next.scenes)) next.scenes = [];
  const enc = encounters(next).find((e) => e.id === encId);
  const at = enc.createdAt || new Date().toISOString();
  const scene = { id: `scn_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, number: 0, createdAt: at, summary: enc.name || '', protagonistIds: [], antagonistIds: [], bystanderIds: [], assetIds: [], locationIds: [], npcStates: {}, dismissedFactionIds: [] };
  if (enc.storyRef) scene.storyRef = { ...enc.storyRef };
  let pos = next.scenes.length;
  while (pos > 0 && String(next.scenes[pos - 1].createdAt || '') > at) pos -= 1;
  next.scenes.splice(pos, 0, scene);
  enc.sceneId = scene.id;
  renumberScenes(next);
  return next;
}

/** Adds Encounter `encId` to the scene being played (the latest, unless it
 *  was set aside) at story ref `ref`, the step or act being played (direct
 *  request, 2026-12-14: the Navigator's Add to Scene). With no scene to play
 *  in, a new scene starts for it. Unchanged when there's no such Encounter. */
export function addEncounterToScene(campaign, encId, ref) {
  if (!encounters(campaign).some((e) => e.id === encId)) return campaign;
  const next = clone(campaign);
  const enc = encounters(next).find((e) => e.id === encId);
  if (ref && ref.kind) enc.storyRef = { ...ref };
  if (enc.status === 'inactive') enc.status = 'active';
  const scenes = next.scenes || [];
  const sc = scenes[scenes.length - 1];
  if (!sc || sc.inactive) return newSceneForEncounter(next, encId);
  enc.sceneId = sc.id;
  enc.sceneNumber = sc.number;
  return next;
}

/** The scene (other than `sceneId`) that already has description `text`,
 *  or null: a scene description is used once (direct request, 2026-12-20).
 *  Compared without case or extra spaces. */
export function sceneSummaryTakenBy(campaign, sceneId, text) {
  const norm = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const want = norm(text);
  if (!want) return null;
  return ((campaign && campaign.scenes) || []).find((s) => s && s.id !== sceneId && norm(s.summary) === want) || null;
}
