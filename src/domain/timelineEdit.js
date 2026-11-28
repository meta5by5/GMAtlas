// timelineEdit.js — the Timeline's edit mode (design/adr/story-structure.md):
// rename, delete and re-file every entry, revising the records the tree is
// drawn from. A scene's place is its storyRef; an Encounter's is its sceneId
// (under a scene) or its own storyRef; a logged turn step's is its journal
// entry's storyRef. Acts and Campaign Turn records are campaign.story.acts /
// campaign.story.turns.
//
// Pure functions only: each takes a campaign and returns a new one (or the
// same one when there is nothing to do).

import { removeEntity } from './entities.js';
import { listTurnRecords } from './storyStructure.js';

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

/** Re-files one Timeline entry. `kind` is 'scene', 'encounter' or
 *  'turn-step'; `target` a resolveStoryTarget value. A scene takes its
 *  Encounters with it; an Encounter dropped on a scene goes under it, and
 *  anywhere else it hangs off the act or step directly; a scene dropped on
 *  a scene becomes its sibling. A turn step moves into the target's turn,
 *  with everything played at it in its old turn. */
export function moveStoryItem(campaign, kind, id, target) {
  const t = resolveStoryTarget(campaign, target);
  if (!t) return campaign;
  const next = clone(campaign);
  if (kind === 'scene') {
    const scene = sceneById(next, id);
    if (!scene || (t.kind === 'scene' && t.sceneId === id)) return campaign;
    const ref = t.kind === 'scene' ? (sceneById(next, t.sceneId).storyRef || null) : t;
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
    let dest = t;
    if (t.kind === 'scene') dest = sceneById(next, t.sceneId).storyRef || null;
    if (!dest) return campaign;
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
    renumberScenes(next);
    return next;
  }
  if (kind === 'turn-step' || kind === 'campaign-turn') {
    if (!journalById(next, id)) return campaign;
    next.journal = next.journal.filter((j) => j.id !== id);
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
