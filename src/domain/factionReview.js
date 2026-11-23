// factionReview.js — the Review Queue and the attention system
// (design/Faction-baseline.md B4.6; FACTION-ROADMAP F4, U4, U8, U9).
//
// A Faction Turn commit applies routine and brief change sets at once and
// records the rest (high impact by default, critical always) as proposed:
// those wait here. The GM can Accept, Modify, Reject (optionally "don't
// propose this again"), Defer (next turn, next session, or until a trigger),
// Resolve manually or Convert to hook. Only Accept changes campaign records,
// and it applies through the change set's version check, so a target the GM
// edited meanwhile pauses with both versions shown. Bulk accept never
// includes a critical item (B4.6: the critical rule can't be changed).
//
// Pure and DOM-free: every mutator takes a campaign and returns a new one.

import { getEntity } from './entities.js';
import { normalizeFactionsState, factionsState } from './factionState.js';
import { currentFactionTurn } from './factionProfile.js';
import { applyChangeSet, describeChange, dependentsOf, makeHook } from './factionChanges.js';
import { queueEventFollowOn, factionTurnDue, pendingTriggers } from './factionTurn.js';
import { DEFER_PRESETS, ATTENTION_STATES } from '../data/factionActions.js';
import { IMPACT_LEVELS, TRIGGER_KINDS } from '../data/factionEventKinds.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const IMPACT_ORDER = IMPACT_LEVELS.map((l) => l.id);
const OPEN_SETS = ['proposed', 'conflicted'];
const day = (iso) => String(iso || '').slice(0, 10);

function findEvent(campaign, id) { return factionsState(campaign).events.find((e) => e.id === id) || null; }
function eventSets(campaign, ev) {
  const f = factionsState(campaign);
  return (ev.changeSetIds || []).map((id) => f.changeSets.find((s) => s.id === id)).filter(Boolean);
}

/** Whether an event is waiting for a decision. */
function isPending(campaign, ev) {
  return !!ev && ['proposed', 'conflicted'].includes(ev.status) && !!ev.review && ev.review.state === 'pending'
    && eventSets(campaign, ev).some((s) => OPEN_SETS.includes(s.status));
}

/** Whether a deferral has run its course. A session is a day of play. */
export function deferralDue(campaign, deferred, now = new Date().toISOString()) {
  if (!deferred) return true;
  if (deferred.until === 'next-turn') return currentFactionTurn(campaign) > (Number(deferred.turn) || 0);
  if (deferred.until === 'next-session') return day(now) > day(deferred.at);
  if (deferred.until === 'trigger') {
    return factionsState(campaign).triggers.some((t) => t.kind === deferred.triggerKind && String(t.at || '') > String(deferred.at || ''));
  }
  return true;
}

/** A change the GM can modify: a number, a short text, or a Ledger entry's
 *  delta. Returns { value, kind } or null. */
export function reviewChangeEditable(change) {
  const a = change && change.after;
  if (change && change.target && change.target.kind === 'record' && change.target.collection === 'factions.ledger' && a && Number.isFinite(a.delta) && change.before === undefined) return { value: a.delta, kind: 'number' };
  if (typeof a === 'number') return { value: a, kind: 'number' };
  if (typeof a === 'string' && a.length <= 200 && change.target.kind === 'entity') return { value: a, kind: 'text' };
  return null;
}

function itemFor(campaign, ev, now) {
  const f = factionsState(campaign);
  const sets = eventSets(campaign, ev).filter((s) => OPEN_SETS.includes(s.status));
  const changes = [];
  const conflicts = [];
  for (const s of sets) {
    for (const c of s.changes) {
      const blockedBy = c.dependsOn.length ? c.dependsOn : [];
      changes.push({
        changeSetId: s.id, id: c.id, text: describeChange(campaign, c), impact: c.impact, type: c.type,
        dependsOn: blockedBy, dependents: dependentsOf(s, [c.id]), atomic: !!s.atomic,
        editable: reviewChangeEditable(c), modified: !!c.modified,
      });
    }
    for (const k of s.conflicts || []) {
      const ch = s.changes.find((c) => c.id === k.changeId) || { target: k.target, type: 'update' };
      conflicts.push({
        changeSetId: s.id, changeId: k.changeId,
        text: describeChange(campaign, { ...ch, before: k.proposedBefore, after: k.after }),
        proposed: describeChange(campaign, { ...ch, before: k.proposedBefore, after: k.after }),
        current: describeChange(campaign, { ...ch, before: k.proposedBefore, after: k.current }),
      });
    }
  }
  const deferred = ev.review.deferred || null;
  return {
    eventId: ev.id, title: ev.title, summary: ev.summary, impact: ev.impact || 'low', critical: ev.impact === 'critical',
    conflicted: ev.status === 'conflicted' || sets.some((s) => s.status === 'conflicted'),
    policy: ev.review.policy || 'approve', turn: ev.turn, at: ev.at, queuedAt: ev.review.queuedAt || ev.at,
    actorIds: ev.actorIds || [], targetRefs: ev.targetRefs || [], band: ev.band || '', runId: ev.runId || '',
    explain: ev.explain || null,
    changes, conflicts,
    hooks: f.hooks.filter((h) => (ev.hookIds || []).includes(h.id)),
    deferred, back: !!deferred && deferralDue(campaign, deferred, now),
  };
}

/** The Review Queue's "Needs decision" items (U8): pending events, critical
 *  first, then conflicts, then by impact and age. Deferred items stay out
 *  until their deferral is due. */
export function reviewQueue(campaign, { now = new Date().toISOString(), includeDeferred = false } = {}) {
  const f = factionsState(campaign);
  return f.events
    .filter((ev) => isPending(campaign, ev))
    .filter((ev) => includeDeferred || deferralDue(campaign, ev.review.deferred, now))
    .map((ev) => itemFor(campaign, ev, now))
    .sort((a, b) => Number(b.critical) - Number(a.critical) || Number(b.conflicted) - Number(a.conflicted)
      || IMPACT_ORDER.indexOf(b.impact) - IMPACT_ORDER.indexOf(a.impact) || String(a.queuedAt).localeCompare(String(b.queuedAt)));
}

/** Pending items deferred and not yet due, for the queue's footer. */
export function deferredReviews(campaign, { now = new Date().toISOString() } = {}) {
  return factionsState(campaign).events
    .filter((ev) => isPending(campaign, ev) && ev.review.deferred && !deferralDue(campaign, ev.review.deferred, now))
    .map((ev) => itemFor(campaign, ev, now));
}

/** The Briefs tab (U8): what the latest committed turn applied without
 *  asking, briefs listed one by one and routine moves counted as one line. */
export function reviewBriefs(campaign) {
  const f = factionsState(campaign);
  const run = f.runs.filter((r) => r.status === 'committed').pop();
  if (!run) return { runId: '', turn: 0, briefs: [], routine: [], auto: false };
  const evs = (run.eventIds || []).map((id) => f.events.find((e) => e.id === id)).filter((e) => e && e.review && e.review.state === 'applied');
  return {
    runId: run.id, turn: run.turn, auto: !!run.autoCommitted,
    briefs: evs.filter((e) => e.review.policy !== 'routine'),
    routine: evs.filter((e) => e.review.policy === 'routine'),
  };
}

function decide(next, ev, state, extra = {}) {
  ev.review = { ...(ev.review || {}), state, decidedAt: extra.at || new Date().toISOString(), ...extra };
  delete ev.review.at;
}

/** Accepts a pending item: applies its change sets atomically, each under
 *  its version check. `skip` unticks change ids (their dependents go too);
 *  `forceAll` applies conflicted changes anyway (undo then restores the
 *  GM's edit). On a conflict nothing is applied and the item stays, showing
 *  both versions. Returns { campaign, accepted, conflicts }. */
export function acceptReview(campaign, eventId, { skip = [], forceAll = false, at = new Date().toISOString(), decision = 'accepted' } = {}) {
  let next = normalizeFactionsState(clone(campaign));
  let ev = findEvent(next, eventId);
  if (!isPending(next, ev)) return { campaign: next, accepted: false, conflicts: [] };
  for (const s of eventSets(next, ev).filter((x) => OPEN_SETS.includes(x.status))) {
    const force = forceAll ? s.changes.map((c) => c.id) : [];
    const r = applyChangeSet(next, s.id, { skip: skip.filter((id) => s.changes.some((c) => c.id === id)), force, at });
    if (r.conflicts.length) {
      const e2 = findEvent(r.campaign, eventId);
      if (e2) e2.review = { ...(e2.review || {}), state: 'pending' };
      return { campaign: r.campaign, accepted: false, conflicts: r.conflicts };
    }
    next = r.campaign;
    const applied = next.factions.changeSets.find((x) => x.id === s.id);
    applied.provenance = { ...applied.provenance, decision };
  }
  ev = findEvent(next, eventId);
  decide(next, ev, 'accepted', { at, decision });
  delete ev.review.deferred;
  for (const h of next.factions.hooks) if ((ev.hookIds || []).includes(h.id) && h.status === 'proposed') h.status = 'open';
  next = queueEventFollowOn(next, eventId, at);
  return { campaign: next, accepted: true, conflicts: [] };
}

/** Bulk accept: every visible pending item except critical and conflicted
 *  ones, which always need their own decision. Returns { campaign,
 *  accepted, left }. */
export function acceptAllReviews(campaign, { at = new Date().toISOString(), now = at } = {}) {
  let next = normalizeFactionsState(clone(campaign));
  const accepted = []; const left = [];
  for (const item of reviewQueue(next, { now })) {
    if (item.critical || item.conflicted) { left.push(item.eventId); continue; }
    const r = acceptReview(next, item.eventId, { at, decision: 'accepted-bulk' });
    next = r.campaign;
    (r.accepted ? accepted : left).push(item.eventId);
  }
  return { campaign: next, accepted, left };
}

function closeSets(next, ev, decision) {
  for (const s of eventSets(next, ev)) {
    if (!OPEN_SETS.includes(s.status)) continue;
    s.status = 'rejected';
    s.provenance = { ...s.provenance, decision };
    for (const c of s.changes) if (c.status === 'proposed') c.status = 'rejected';
    delete s.conflicts;
  }
  delete ev.followOn;
}

/** Rejects a pending item: no campaign record changes. With `suppress`,
 *  the equivalent proposal (same faction, move and target) is not proposed
 *  again until the GM lifts it (SRS 5.4). */
export function rejectReview(campaign, eventId, { reason = '', suppress = false, at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  const ev = findEvent(next, eventId);
  if (!isPending(next, ev)) return next;
  closeSets(next, ev, 'rejected');
  ev.status = 'rejected';
  decide(next, ev, 'rejected', { at, reason: String(reason || '').trim(), suppress: !!suppress });
  for (const h of next.factions.hooks) if ((ev.hookIds || []).includes(h.id) && h.status === 'proposed') h.status = 'dismissed';
  const fp = ev.explain && ev.explain.fingerprint;
  if (suppress && fp && !next.factions.suppressed.some((x) => x.fingerprint === fp)) {
    next.factions.suppressed.push({ fingerprint: fp, label: ev.title, factionId: (ev.actorIds || [])[0] || '', reason: String(reason || '').trim(), eventId: ev.id, at });
  }
  return next;
}

/** Lifts a "don't propose this again". */
export function liftSuppression(campaign, fingerprint) {
  const next = normalizeFactionsState(clone(campaign));
  next.factions.suppressed = next.factions.suppressed.filter((x) => x.fingerprint !== fingerprint);
  return next;
}

/** Defers a pending item: it leaves the queue until the preset is due.
 *  `until`: next-turn, next-session or trigger (with `triggerKind`). No
 *  campaign record changes. */
export function deferReview(campaign, eventId, { until = 'next-turn', triggerKind = '', at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  const ev = findEvent(next, eventId);
  if (!isPending(next, ev) || !DEFER_PRESETS.some((p) => p.id === until)) return next;
  if (until === 'trigger' && !TRIGGER_KINDS.some((k) => k.id === triggerKind)) return next;
  ev.review = { ...ev.review, deferred: { until, triggerKind: until === 'trigger' ? triggerKind : '', turn: currentFactionTurn(next), at } };
  return next;
}

/** Modify: changes the proposed value of one change before accepting. A
 *  number stays a number; a Ledger entry's delta is what changes. */
export function modifyReviewChange(campaign, eventId, changeId, value) {
  const next = normalizeFactionsState(clone(campaign));
  const ev = findEvent(next, eventId);
  if (!isPending(next, ev)) return next;
  for (const s of eventSets(next, ev)) {
    if (!OPEN_SETS.includes(s.status)) continue;
    const c = s.changes.find((x) => x.id === changeId);
    const ed = c && reviewChangeEditable(c);
    if (!ed) continue;
    if (ed.kind === 'number') {
      const n = Number(value);
      if (!Number.isFinite(n)) return next;
      if (typeof c.after === 'number') c.after = n; else c.after = { ...c.after, delta: n };
    } else c.after = String(value);
    c.modified = true;
    ev.review = { ...ev.review, modified: true };
  }
  return next;
}

/** Convert to hook: the move doesn't happen, but it stays as a Hook for
 *  the GM to use. No campaign record changes beyond the hook. */
export function convertReviewToHook(campaign, eventId, { at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  const ev = findEvent(next, eventId);
  if (!isPending(next, ev)) return next;
  closeSets(next, ev, 'hook');
  ev.status = 'rejected';
  decide(next, ev, 'hook', { at });
  const mine = next.factions.hooks.filter((h) => (ev.hookIds || []).includes(h.id));
  for (const h of mine) if (h.status === 'proposed') h.status = 'open';
  if (!mine.length) {
    const h = makeHook({ type: 'open-thread', summary: ev.title, refs: [...(ev.actorIds || []), ...(ev.targetRefs || [])].filter((x) => x && x !== 'party'), eventId: ev.id, urgency: 'soon' }, at);
    next.factions.hooks.push(h);
    ev.hookIds = [...(ev.hookIds || []), h.id];
  }
  return next;
}

/** Resolve manually: the GM settles it at the table; nothing is applied. */
export function resolveReviewManually(campaign, eventId, { note = '', at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  const ev = findEvent(next, eventId);
  if (!isPending(next, ev)) return next;
  closeSets(next, ev, 'manual');
  ev.status = 'resolved';
  decide(next, ev, 'manual', { at, note: String(note || '').trim() });
  for (const h of next.factions.hooks) if ((ev.hookIds || []).includes(h.id) && h.status === 'proposed') h.status = 'dismissed';
  return next;
}

/** The attention state (U4) for the Factions nav button and cards:
 *  critical when a critical item waits, review when anything waits, watch
 *  when a Faction Turn is due or events wait for a response, else normal.
 *  Returns { state, label, glyph, count, critical, reason, items }. */
export function factionAttention(campaign, { now = new Date().toISOString() } = {}) {
  const q = reviewQueue(campaign, { now });
  const critical = q.filter((i) => i.critical).length;
  let state = 'normal'; let reason = '';
  if (critical) { state = 'critical'; reason = `${critical} critical decision${critical === 1 ? '' : 's'} waiting`; }
  else if (q.length) { state = 'review'; reason = `${q.length} decision${q.length === 1 ? '' : 's'} waiting`; }
  else {
    const due = factionTurnDue(campaign);
    const pend = pendingTriggers(campaign).length;
    if (due.due) { state = 'watch'; reason = due.reason; }
    else if (pend) { state = 'watch'; reason = `${pend} event${pend === 1 ? '' : 's'} waiting for a response`; }
  }
  const def = ATTENTION_STATES.find((s) => s.id === state);
  return { state, label: def.label, glyph: def.glyph, count: q.length, critical, reason, items: q.slice(0, 3) };
}

/** A faction's name, for item labels. */
export function reviewActorName(campaign, item) {
  const id = (item.actorIds || [])[0];
  if (id === 'party') return 'The party';
  return (getEntity(campaign, id) || {}).name || 'A faction';
}
