// conflictEngine.js — Conflicts in motion (design/Faction-baseline.md B4.8,
// B4.9; FACTION-ROADMAP F5). The Conflict record itself (type
// 'faction-conflict', its sides, stage and gauges) lives in entities.js
// since F1. This module adds:
// - tension between two factions, 0–10 with its reasons, which lets a
//   Faction Turn propose a Conflict for review at 6 or more;
// - the pressure clock (a Thread), whose filling proposes the next stage;
// - moves along the ladder (escalate, de-escalate, pause, resume, resolve,
//   reignite) and branching, each recorded as an undoable event;
// - asks: each side's request for the party's help, whose standing costs
//   wait until the Hook settles.
//
// Pure and DOM-free: every mutator takes a campaign and returns a new one.

import { getEntity, listEntities, createEntity, addConflictSide, listMovingFactions } from './entities.js';
import { normalizeFactionsState, factionsState } from './factionState.js';
import { factionProfile, stanceOf, currentFactionTurn, factionObjectives, changeStanding } from './factionProfile.js';
import { recordReviewedEvent } from './factionChanges.js';
import { listThreads } from './threads.js';
import { CONFLICT_STAGES, CONFLICT_MAX_STAGE, CONFLICT_RESOLUTION_PATHS, CONFLICT_STAKES } from '../data/conflictLadder.js';
import {
  TENSION_WEIGHTS, TENSION_MAX, TENSION_PROPOSE_AT, CONFLICTS_PER_RUN, CONFLICT_PRESSURE_SEGMENTS,
  CONFLICT_REIGNITE_STAGE, CONFLICT_MOVES, ASK_GAIN, ASK_COST,
} from '../data/factionFates.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const round1 = (n) => Math.round(n * 10) / 10;
const nameOf = (c, id) => (id === 'party' ? 'the party' : ((getEntity(c, id) || {}).name || 'a faction'));
const TERRITORY = ['controls', 'owns', 'occupies', 'claims', 'contests'];
const stageLabel = (n) => (CONFLICT_STAGES.find((s) => s.n === n) || { label: `Stage ${n}` }).label;

/** Factions that are still in play (not fallen or merged). */
export function livingFactions(campaign) {
  return listMovingFactions(campaign).filter((f) => factionProfile(f).lifeStatus === 'active');
}

/** The Conflicts both factions are sides of; by default only unresolved. */
export function conflictsBetween(campaign, aId, bId, { includeResolved = false } = {}) {
  return listEntities(campaign, ['faction-conflict']).filter((c) => (includeResolved || c.conflictStatus !== 'resolved')
    && (c.sides || []).some((s) => s.factionId === aId) && (c.sides || []).some((s) => s.factionId === bId));
}

// ---------------------------------------------------------------------------
// Tension (B4.8.3).

function turfOf(campaign, f) {
  return new Set((f.relationships || []).filter((r) => TERRITORY.includes(r.type) && (getEntity(campaign, r.to) || {}).type === 'location').map((r) => r.to));
}

/** Tension between two factions, 0–10, with its reasons, strongest first:
 *  negative stance, shared turf, colliding objectives, recent hostile
 *  memories, and a rival close to finishing a project. */
export function tensionBetween(campaign, aId, bId) {
  const a = getEntity(campaign, aId); const b = getEntity(campaign, bId);
  if (!a || !b || a.type !== 'faction' || b.type !== 'faction' || aId === bId) return { score: 0, reasons: [] };
  const w = TENSION_WEIGHTS;
  const parts = [];
  const add = (points, text) => { if (points > 0) parts.push({ points: round1(points), text }); };
  const cold = Math.min(stanceOf(campaign, aId, bId), stanceOf(campaign, bId, aId));
  if (cold < 0) add(-cold * w.perStancePoint, `stance ${cold} between them`);
  const ta = turfOf(campaign, a); const shared = [...turfOf(campaign, b)].filter((id) => ta.has(id));
  if (shared.length) add(w.sharedTurf, `both hold or claim ${nameOf(campaign, shared[0])}`);
  const objA = factionObjectives(campaign, aId).filter((o) => o.status === 'active');
  const objB = factionObjectives(campaign, bId).filter((o) => o.status === 'active');
  const collides = objA.some((o) => (o.collidesWith && o.collidesWith.factionId === bId) || (o.targetRefs || []).includes(bId))
    || objB.some((o) => (o.collidesWith && o.collidesWith.factionId === aId) || (o.targetRefs || []).includes(aId))
    || objA.some((o) => o.stake && objB.some((p) => p.stake === o.stake && (o.targetRefs || []).some((t) => (p.targetRefs || []).includes(t))));
  if (collides) add(w.collidingObjectives, 'their plans collide');
  const turn = currentFactionTurn(campaign);
  const hostile = (from, about) => factionProfile(from).memories.filter((m) => m.aboutId === about && ['grievance', 'betrayal', 'defeat'].includes(m.kind) && (Number(m.turn) || 0) >= turn - w.memoryTurns);
  const mem = hostile(a, bId).length + hostile(b, aId).length;
  if (mem) add(Math.min(w.hostileMemoryMax, mem * w.hostileMemory), `${mem} recent grudge${mem === 1 ? '' : 's'}`);
  const near = (fid, other) => factionObjectives(campaign, fid).some((o) => o.status === 'active' && o.thread && o.thread.segments - o.thread.filled <= 1) && stanceOf(campaign, other, fid) <= -1;
  if (near(aId, bId)) add(w.rivalNearGoal, `${a.name || 'one side'} is one step from its goal`);
  else if (near(bId, aId)) add(w.rivalNearGoal, `${b.name || 'one side'} is one step from its goal`);
  const score = Math.min(TENSION_MAX, round1(parts.reduce((s, x) => s + x.points, 0)));
  return { score, reasons: parts.sort((x, y) => y.points - x.points) };
}

const pairPrint = (aId, bId) => `conflict|${[aId, bId].sort().join('|')}`;

/** Every pair of living factions with some tension, highest first, with
 *  whether a Conflict already exists between them or the GM suppressed it. */
export function tensionPairs(campaign, { min = 0.1 } = {}) {
  const facs = livingFactions(campaign);
  const suppressed = new Set(factionsState(campaign).suppressed.map((x) => x.fingerprint));
  const pending = new Set(factionsState(campaign).events.filter((e) => e.review && e.review.state === 'pending' && e.explain && e.explain.fingerprint).map((e) => e.explain.fingerprint));
  const out = [];
  for (let i = 0; i < facs.length; i += 1) {
    for (let j = i + 1; j < facs.length; j += 1) {
      const t = tensionBetween(campaign, facs[i].id, facs[j].id);
      if (t.score < min) continue;
      const fp = pairPrint(facs[i].id, facs[j].id);
      out.push({ aId: facs[i].id, bId: facs[j].id, ...t, fingerprint: fp, hasConflict: conflictsBetween(campaign, facs[i].id, facs[j].id).length > 0, suppressed: suppressed.has(fp), pending: pending.has(fp) });
    }
  }
  return out.sort((x, y) => y.score - x.score || x.fingerprint.localeCompare(y.fingerprint));
}

// ---------------------------------------------------------------------------
// The pressure clock.

/** A Conflict's pressure Thread. The older `faction-conflict-escalation`
 *  Threads read as pressure too (B4.8.2). */
export function conflictPressureTrack(campaign, conflictId) {
  return listThreads(campaign).find((t) => t.conflictId === conflictId && ['faction-conflict-pressure', 'faction-conflict-escalation'].includes(t.kind)) || null;
}

function pressureThreadId(conflictId) { return `thr_press_${conflictId}`; }

/** Adds the pressure Thread in place, if missing. */
function ensurePressure(x, conflict) {
  if (conflictPressureTrack(x, conflict.id)) return;
  if (!Array.isArray(x.threads)) x.threads = [];
  x.threads.push({
    id: pressureThreadId(conflict.id), name: `${conflict.name || 'Conflict'}: pressure`, filled: 0, segments: CONFLICT_PRESSURE_SEGMENTS,
    done: false, status: 'active', priority: 'normal', kind: 'faction-conflict-pressure', conflictId: conflict.id,
  });
}

function setPressure(x, conflictId, filled) {
  const raw = (x.threads || []).find((t) => t.conflictId === conflictId && ['faction-conflict-pressure', 'faction-conflict-escalation'].includes(t.kind));
  if (!raw) return;
  raw.filled = Math.max(0, Math.min(raw.segments, filled));
  raw.done = raw.filled >= raw.segments;
}

/** Advances (or with a negative delta, eases) a Conflict's pressure, in
 *  place on `x`. Used by the Faction Turn's mutators. */
export function bumpConflictPressure(x, conflictId, delta = 1) {
  const c = getEntity(x, conflictId);
  if (!c || c.type !== 'faction-conflict') return x;
  ensurePressure(x, c);
  const t = conflictPressureTrack(x, conflictId);
  setPressure(x, conflictId, t.filled + delta);
  return x;
}

// ---------------------------------------------------------------------------
// Creating Conflicts.

function newConflict(x, { aId, bId, name, stakesKind, stakes, origin, parentId = '', sides }) {
  const r = createEntity(x, { type: 'faction-conflict', name });
  let y = r.campaign;
  const c = getEntity(y, r.id);
  Object.assign(c, { stage: 1, conflictStatus: 'active', stakesKind: stakesKind || '', stakes: stakes || '', origin: origin || '', parentConflictId: parentId });
  for (const s of sides || [{ id: aId, role: 'primary' }, { id: bId, role: 'primary' }]) y = addConflictSide(y, r.id, s.id, s.role || 'primary');
  ensurePressure(y, getEntity(y, r.id));
  return { campaign: y, id: r.id };
}

function stakeFor(campaign, aId, bId) {
  const objs = [...factionObjectives(campaign, aId), ...factionObjectives(campaign, bId)].filter((o) => o.status === 'active' && o.stake);
  const kind = (objs.find((o) => CONFLICT_STAKES.some((s) => s.id === o.stake)) || {}).stake || '';
  return { kind, text: objs[0] ? objs[0].title : '' };
}

/** Starts a Conflict between two factions. From tension (a Faction Turn),
 *  it waits in the Review Queue as a high-impact proposal; from the GM
 *  (`waits: false`) it applies at once. Either way it is one undoable
 *  change set: the Conflict, its sides, its pressure Thread, and each
 *  side's ask of the party (a Hook plus an ask record). */
export function proposeConflict(campaign, aId, bId, { waits = true, cause = 'tension', at = new Date().toISOString(), turn, runId = '' } = {}) {
  const a = getEntity(campaign, aId); const b = getEntity(campaign, bId);
  if (!a || !b || a.type !== 'faction' || b.type !== 'faction' || aId === bId) return { campaign: clone(campaign), eventId: '' };
  const t = tensionBetween(campaign, aId, bId);
  const stake = stakeFor(campaign, aId, bId);
  const name = `${a.name || 'One side'} vs ${b.name || 'the other'}`;
  const r = recordReviewedEvent(campaign, {
    waits, impact: 'high', at, turn,
    title: `A Conflict begins: ${name}`,
    summary: t.reasons.length ? `Tension ${t.score}/10: ${t.reasons.map((x) => x.text).join(', ')}.` : 'The GM opened it.',
    trigger: { kind: cause === 'tension' ? 'faction-turn' : 'gm', summary: `Tension between ${a.name || 'two factions'} and ${b.name || 'a rival'}`, refs: [aId, bId] },
    action: { kind: 'conflict', verb: 'conflict-start', actorId: aId, targetIds: [bId] },
    actorIds: [aId, bId], targetRefs: [aId, bId], significance: 'significant', visibility: 'public',
    explain: { intent: `open a Conflict over ${stake.text ? `"${stake.text}"` : 'what they both want'}`, reasons: t.reasons.map((x) => `${x.text} (+${x.points})`), fingerprint: pairPrint(aId, bId) },
    mutate: (x, { eventId }) => {
      const made = newConflict(x, { aId, bId, name, stakesKind: stake.kind, stakes: stake.text, origin: t.reasons.map((y) => y.text).join('; ') });
      const y = normalizeFactionsState(made.campaign);
      // Each side asks the party for help (B4.9).
      for (const [side, other] of [[a, b], [b, a]]) {
        const hookId = `fhk_ask_${eventId}_${side.id}`;
        y.factions.hooks.push({ id: hookId, eventId, type: 'mission', summary: `${side.name || 'A faction'} asks the party for help against ${other.name || 'its rival'}`, refs: [side.id, other.id], locationId: '', urgency: 'soon', visibility: 'gm', status: 'open', createdAt: at });
        y.factions.asks.push({ id: `ask_${eventId}_${side.id}`, conflictId: made.id, factionId: side.id, againstIds: [other.id], hookId, status: 'offered', createdAt: at, settledAt: '' });
      }
      return y;
    },
  });
  const ev = r.campaign.factions && r.campaign.factions.events.find((e) => e.id === r.eventId);
  if (ev && runId) ev.runId = runId;
  return { campaign: r.campaign, eventId: r.eventId };
}

/** Called at the end of a Faction Turn commit: proposes Conflicts for the
 *  tensest pairs at TENSION_PROPOSE_AT or more that have none yet, aren't
 *  suppressed and aren't already waiting (CONFLICTS_PER_RUN at most). */
export function proposeConflictsForRun(campaign, { at, turn, runId = '' } = {}) {
  let next = campaign;
  const eventIds = [];
  for (const p of tensionPairs(campaign, { min: TENSION_PROPOSE_AT })) {
    if (eventIds.length >= CONFLICTS_PER_RUN) break;
    if (p.hasConflict || p.suppressed || p.pending) continue;
    const r = proposeConflict(next, p.aId, p.bId, { waits: true, cause: 'tension', at, turn, runId });
    next = r.campaign;
    if (r.eventId) eventIds.push(r.eventId);
  }
  return { campaign: next, eventIds };
}

// ---------------------------------------------------------------------------
// Moving along the ladder (B4.8.2).

/** What a move would do to a Conflict: { stage, status, path } or null if
 *  it doesn't apply. `to` lets a minor Conflict skip stages. */
export function conflictMoveResult(conflict, move, { to, path } = {}) {
  if (!conflict || conflict.type !== 'faction-conflict') return null;
  const stage = Number(conflict.stage) || 1;
  const status = conflict.conflictStatus || 'active';
  const resolved = status === 'resolved';
  switch (move) {
    case 'escalate': {
      if (resolved || status === 'paused') return null;
      const n = Math.max(stage + 1, Math.min(CONFLICT_MAX_STAGE, Math.round(Number(to)) || stage + 1));
      if (n > CONFLICT_MAX_STAGE) return null;
      return { stage: n, status: n === CONFLICT_MAX_STAGE ? 'resolved' : 'active', path: n === CONFLICT_MAX_STAGE ? (path || conflict.resolutionPath || '') : conflict.resolutionPath };
    }
    case 'deescalate': return !resolved && stage > 1 ? { stage: stage - 1, status, path: conflict.resolutionPath } : null;
    case 'pause': return status === 'active' ? { stage, status: 'paused', path: conflict.resolutionPath } : null;
    case 'resume': return status === 'paused' ? { stage, status: 'active', path: conflict.resolutionPath } : null;
    case 'resolve': return resolved ? null : { stage: CONFLICT_MAX_STAGE, status: 'resolved', path: CONFLICT_RESOLUTION_PATHS.some((p) => p.id === path) ? path : (conflict.resolutionPath || '') };
    case 'reignite': return resolved ? { stage: CONFLICT_REIGNITE_STAGE, status: 'active', path: conflict.resolutionPath } : null;
    default: return null;
  }
}

/** Moves a Conflict along its ladder as an event (undoable, in History and
 *  the Timeline). A stage change resets the pressure clock. With `waits`,
 *  it is a proposal in the Review Queue (as when a full clock proposes the
 *  next stage). Returns { campaign, eventId }. */
export function moveConflict(campaign, conflictId, move, { to, path, waits = false, cause = 'gm', at = new Date().toISOString(), turn, note = '' } = {}) {
  const c = getEntity(campaign, conflictId);
  const res = conflictMoveResult(c, move, { to, path });
  if (!res) return { campaign: clone(campaign), eventId: '' };
  const def = CONFLICT_MOVES.find((m) => m.id === move) || { label: move };
  const sideIds = (c.sides || []).map((s) => s.factionId);
  const stageChange = res.stage !== (Number(c.stage) || 1);
  const impact = move === 'resolve' || res.stage >= 5 ? 'high' : 'moderate';
  const title = move === 'escalate' || move === 'deescalate' || move === 'reignite'
    ? `${c.name || 'A Conflict'}: ${def.label.toLowerCase()} to ${stageLabel(res.stage)} (${res.stage}/${CONFLICT_MAX_STAGE})`
    : `${c.name || 'A Conflict'}: ${move === 'resolve' ? `resolved${res.path ? ` (${(CONFLICT_RESOLUTION_PATHS.find((p) => p.id === res.path) || {}).label || res.path})` : ''}` : def.label.toLowerCase()}`;
  return recordReviewedEvent(campaign, {
    waits, impact, at, turn, title, summary: note,
    trigger: { kind: cause === 'pressure' ? 'time' : 'gm', summary: cause === 'pressure' ? `${c.name || 'A Conflict'}: the pressure clock filled` : title, refs: sideIds },
    action: { kind: 'conflict', verb: `conflict-${move}`, actorId: sideIds[0] || '', targetIds: [conflictId] },
    actorIds: sideIds, targetRefs: [conflictId], significance: impact === 'high' ? 'significant' : 'minor', visibility: 'public',
    explain: { intent: def.help, reasons: cause === 'pressure' ? ['its pressure clock is full'] : [], fingerprint: `conflict-move|${conflictId}|${move}|${res.stage}` },
    mutate: (x) => {
      const e = getEntity(x, conflictId);
      e.stage = res.stage; e.conflictStatus = res.status; e.resolutionPath = res.path || '';
      if (stageChange) { ensurePressure(x, e); setPressure(x, conflictId, 0); }
      return x;
    },
  });
}

/** Advances a Conflict's pressure clock by hand. When it fills, the next
 *  stage is proposed in the Review Queue (once). Returns { campaign,
 *  proposedEventId }. */
export function advanceConflictPressure(campaign, conflictId, delta = 1, { at = new Date().toISOString() } = {}) {
  const c = getEntity(campaign, conflictId);
  if (!c || c.type !== 'faction-conflict') return { campaign: clone(campaign), proposedEventId: '' };
  const next = bumpConflictPressure(normalizeFactionsState(clone(campaign)), conflictId, delta);
  return proposeFullPressureEscalations(next, { at, onlyId: conflictId });
}

/** Proposes the next stage for every active Conflict whose pressure clock
 *  is full and has no escalation waiting already. */
export function proposeFullPressureEscalations(campaign, { at = new Date().toISOString(), turn, onlyId = '' } = {}) {
  let next = campaign;
  let proposedEventId = '';
  const waiting = new Set(factionsState(campaign).events.filter((e) => e.review && e.review.state === 'pending' && e.action && e.action.verb === 'conflict-escalate').flatMap((e) => e.action.targetIds || []));
  for (const c of listEntities(campaign, ['faction-conflict'])) {
    if (onlyId && c.id !== onlyId) continue;
    if (c.conflictStatus !== 'active' || waiting.has(c.id)) continue;
    const t = conflictPressureTrack(campaign, c.id);
    if (!t || t.filled < t.segments) continue;
    const r = moveConflict(next, c.id, 'escalate', { waits: true, cause: 'pressure', at, turn });
    next = r.campaign;
    if (r.eventId) proposedEventId = r.eventId;
  }
  return { campaign: next, proposedEventId };
}

/** Branches a child Conflict off a parent (B4.8.2): linked by
 *  `parentConflictId`, with the given factions (default the parent's
 *  sides), at stage 1. Recorded as an event. */
export function branchConflict(campaign, parentId, { name = '', factionIds, at = new Date().toISOString(), turn } = {}) {
  const parent = getEntity(campaign, parentId);
  if (!parent || parent.type !== 'faction-conflict') return { campaign: clone(campaign), eventId: '', conflictId: '' };
  const ids = (factionIds && factionIds.length ? factionIds : (parent.sides || []).map((s) => s.factionId)).filter((id) => (getEntity(campaign, id) || {}).type === 'faction');
  if (ids.length < 2) return { campaign: clone(campaign), eventId: '', conflictId: '' };
  const title = String(name || '').trim() || `${parent.name || 'Conflict'}: a new front`;
  let conflictId = '';
  const r = recordReviewedEvent(campaign, {
    waits: false, impact: 'moderate', at, turn, title: `A Conflict branches: ${title}`,
    trigger: { kind: 'gm', summary: `${parent.name || 'A Conflict'} branches`, refs: ids },
    action: { kind: 'conflict', verb: 'conflict-branch', actorId: ids[0], targetIds: [parentId] },
    actorIds: ids, targetRefs: [parentId], significance: 'minor', visibility: 'public',
    mutate: (x) => {
      const made = newConflict(x, { name: title, stakesKind: parent.stakesKind, stakes: parent.stakes, origin: `Branched from ${parent.name || 'a Conflict'}`, parentId, sides: ids.map((id) => ({ id, role: ((parent.sides || []).find((s) => s.factionId === id) || {}).role || 'primary' })) });
      conflictId = made.id;
      return made.campaign;
    },
  });
  return { campaign: r.campaign, eventId: r.eventId, conflictId };
}

// ---------------------------------------------------------------------------
// Asks (B4.9).

/** A Conflict's asks, each with its pending standing changes. */
export function conflictAsks(campaign, conflictId) {
  return factionsState(campaign).asks.filter((a) => !conflictId || a.conflictId === conflictId).map((a) => ({
    ...a,
    pending: a.status === 'accepted' ? [{ fromId: a.factionId, toId: 'party', delta: ASK_GAIN }, ...a.againstIds.map((id) => ({ fromId: id, toId: 'party', delta: ASK_COST }))] : [],
  }));
}

/** The party takes a side (accept) or turns it down (decline). Taking a
 *  side records nothing in the Ledger yet: the standing changes wait until
 *  the ask settles. Only one side's ask can be accepted per Conflict. */
export function answerAsk(campaign, askId, answer, { at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  const a = next.factions.asks.find((x) => x.id === askId);
  if (!a || a.status !== 'offered' || !['accept', 'decline'].includes(answer)) return next;
  if (answer === 'accept') {
    if (next.factions.asks.some((x) => x.conflictId === a.conflictId && x.status === 'accepted')) return next;
    a.status = 'accepted';
  } else a.status = 'declined';
  a.answeredAt = at;
  return next;
}

/** Settles an accepted ask when its Hook resolves: on success, +1 with
 *  the side helped and −1 with the others; on failure only the cost of
 *  having taken a side. One undoable event; the Hook is resolved in it. */
export function settleAsk(campaign, askId, outcome = 'settled', { at = new Date().toISOString(), turn } = {}) {
  const a = factionsState(campaign).asks.find((x) => x.id === askId);
  if (!a || a.status !== 'accepted' || !['settled', 'failed'].includes(outcome)) return { campaign: clone(campaign), eventId: '' };
  const side = nameOf(campaign, a.factionId);
  return recordReviewedEvent(campaign, {
    waits: false, impact: 'moderate', at, turn,
    title: outcome === 'settled' ? `The party came through for ${side}` : `The party's help for ${side} fell short`,
    trigger: { kind: 'player-action', summary: `Ask settled: ${side}`, refs: [a.factionId, ...a.againstIds] },
    action: { kind: 'player-action', verb: `ask-${outcome}`, actorId: 'party', targetIds: [a.factionId] },
    actorIds: ['party'], targetRefs: [a.factionId, ...a.againstIds], significance: 'minor',
    mutate: (x, { eventId, turn: t }) => {
      let y = x;
      const reason = `Took ${side}'s side`;
      // The ask names both sides' reactions itself, so no ripple on top.
      if (outcome === 'settled') y = changeStanding(y, { fromId: a.factionId, toId: 'party', delta: ASK_GAIN, reason, source: 'hook', decay: 'slow', eventId, turn: t, ripple: false });
      for (const id of a.againstIds) y = changeStanding(y, { fromId: id, toId: 'party', delta: ASK_COST, reason, source: 'hook', decay: 'slow', eventId, turn: t, ripple: false });
      y = normalizeFactionsState(y);
      const ask = y.factions.asks.find((z) => z.id === askId);
      ask.status = outcome; ask.settledAt = at;
      const h = y.factions.hooks.find((z) => z.id === a.hookId);
      if (h) h.status = 'resolved';
      return y;
    },
  });
}
