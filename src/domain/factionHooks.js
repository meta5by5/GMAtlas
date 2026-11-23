// factionHooks.js — from a faction event to play (design/Faction-baseline.md
// B4.9, B4.10; FACTION-ROADMAP F6). A Hook is what an event offers the
// table. This module lists open Hooks, works out the context a Hook passes
// on (patron, opposition, place, why now, reward, cost of failure,
// deadline), offers oracle questions about it, and promotes it to:
// - a Mission (campaign.missions, with generateMission's payout and risk);
// - an Encounter (a `conflict` entity the Composer can open, WHO to HOW
//   filled in);
// - a rumor (a journal note) or a discovery (a Lore entity), each marked
//   with its kind of claim and who knows it;
// - an open Thread (`kind: 'faction-hook'`).
// Each promotion is one undoable event that links back to the Hook and its
// event. Pure and DOM-free: every mutator takes a campaign and returns a
// new one.

import { getEntity, createEntity, addRelationship } from './entities.js';
import { normalizeFactionsState, factionsState } from './factionState.js';
import { factionProfile, factionObjectives, currentFactionTurn } from './factionProfile.js';
import { recordEvent } from './factionChanges.js';
import { generateMission } from './missions.js';
import { factionTurf } from './territory.js';
import { HOOK_TYPES } from '../data/factionEventKinds.js';
import { VISIBILITY_STATES } from '../data/factionRelations.js';
import { HOOK_PROMOTIONS, CLAIM_KINDS, HOOK_DEADLINE_DAYS, HOOK_ORACLES } from '../data/factionHooks.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const nameOf = (c, id) => (id === 'party' ? 'the party' : ((getEntity(c, id) || {}).name || 'a faction'));
const URGENCY_ORDER = ['urgent', 'soon', 'low'];
const VIS_IDS = VISIBILITY_STATES.map((v) => v.id);
const CLAIM_IDS = CLAIM_KINDS.map((k) => k.id);
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const short = (s, n = 60) => { const t = String(s || '').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

export function findHook(campaign, hookId) { return factionsState(campaign).hooks.find((h) => h.id === hookId) || null; }

/** Hooks, most urgent then newest first. Filters: status ('open' by
 *  default; '' for all), factionId (any ref), type. */
export function hookList(campaign, { status = 'open', factionId = '', type = '' } = {}) {
  const f = factionsState(campaign);
  const events = new Map(f.events.map((e) => [e.id, e]));
  return f.hooks
    .filter((h) => (!status || h.status === status) && (!factionId || (h.refs || []).includes(factionId)) && (!type || h.type === type))
    .map((h) => ({ ...h, eventTitle: (events.get(h.eventId) || {}).title || '', oracles: f.oracleResults.filter((r) => r.hookId === h.id) }))
    .sort((a, b) => URGENCY_ORDER.indexOf(a.urgency) - URGENCY_ORDER.indexOf(b.urgency) || String(b.createdAt).localeCompare(String(a.createdAt)));
}

/** What a Hook passes on when it is promoted (B4.9, SRS 11.2–11.3). For a
 *  complication the first faction is the opposition; otherwise it is the
 *  patron. */
export function hookContext(campaign, hookId) {
  const f = factionsState(campaign);
  const h = f.hooks.find((x) => x.id === hookId);
  if (!h) return null;
  const ev = f.events.find((e) => e.id === h.eventId) || null;
  const refs = (h.refs || []).map((id) => getEntity(campaign, id)).filter(Boolean);
  const facs = refs.filter((e) => e.type === 'faction');
  const hostile = h.type === 'complication';
  const patron = hostile ? (facs[1] || null) : (facs[0] || null);
  const opposed = hostile ? (facs[0] || null) : (facs[1] || null);
  const face = (fac) => (fac ? (factionProfile(fac).faceIds || []).find((id) => getEntity(campaign, id)) || '' : '');
  const locRef = refs.find((e) => e.type === 'location');
  let locationId = h.locationId || (ev && ev.locationId) || (locRef ? locRef.id : '');
  if (!locationId && (patron || opposed)) locationId = (factionTurf(campaign, (patron || opposed).id)[0] || {}).id || '';
  const objective = patron ? factionObjectives(campaign, patron.id).find((o) => o.status === 'active') : null;
  const why = [ev && ev.title ? `Because ${ev.title.charAt(0).toLowerCase()}${ev.title.slice(1)}` : '', objective ? `${patron.name || 'The patron'} wants "${objective.title}"` : ''].filter(Boolean);
  const reward = patron ? `Standing +1 with ${patron.name || 'the patron'}${opposed ? `, −1 with ${opposed.name || 'its rival'}` : ''}` : '';
  const failure = (ev && ev.explain && ev.explain.failure && !hostile)
    ? cap(ev.explain.failure)
    : opposed ? `${opposed.name || 'The other side'} gets its way` : `${(patron || {}).name || 'The faction'} looks elsewhere, and remembers`;
  return {
    hook: h, event: ev,
    patronId: patron ? patron.id : '', opposedId: opposed ? opposed.id : '',
    patronNpcId: face(patron), opposedNpcId: face(opposed),
    factionIds: facs.map((x) => x.id), locationId,
    objectiveId: objective ? objective.id : '', why, reward, failure,
    deadlineDays: HOOK_DEADLINE_DAYS[h.urgency] || HOOK_DEADLINE_DAYS.soon,
    oracles: f.oracleResults.filter((r) => r.hookId === h.id),
  };
}

// ---------------------------------------------------------------------------
// Oracles in context (SRS 11.4).

/** The oracle questions that suit a Hook, unanswered ones first. */
export function hookOracleSuggestions(campaign, hookId, { limit = 3 } = {}) {
  const h = findHook(campaign, hookId);
  if (!h) return [];
  const answered = new Set(factionsState(campaign).oracleResults.filter((r) => r.hookId === hookId).map((r) => r.oracleId));
  return HOOK_ORACLES.filter((o) => !o.types.length || o.types.includes(h.type))
    .filter((o) => !answered.has(o.id)).slice(0, limit)
    .map((o) => ({ id: o.id, question: o.question }));
}

/** Rolls one oracle question. Read-only. */
export function rollHookOracle(oracleId, { rng = Math.random } = {}) {
  const o = HOOK_ORACLES.find((x) => x.id === oracleId);
  if (!o) return null;
  return { oracleId, question: o.question, result: o.results[Math.floor(rng() * o.results.length) % o.results.length] };
}

/** Keeps an answer with its Hook (and the Hook's event). One answer per
 *  question; a new one replaces it. */
export function acceptHookOracle(campaign, hookId, { oracleId, result, at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  const h = next.factions.hooks.find((x) => x.id === hookId);
  const o = HOOK_ORACLES.find((x) => x.id === oracleId);
  const text = String(result || '').trim();
  if (!h || !o || !text) return next;
  const id = `orc_${hookId}_${oracleId}`;
  next.factions.oracleResults = next.factions.oracleResults.filter((r) => r.id !== id);
  next.factions.oracleResults.push({ id, hookId, eventId: h.eventId, oracleId, question: o.question, result: text, at });
  return next;
}

export function forgetHookOracle(campaign, resultId) {
  const next = normalizeFactionsState(clone(campaign));
  next.factions.oracleResults = next.factions.oracleResults.filter((r) => r.id !== resultId);
  return next;
}

// ---------------------------------------------------------------------------
// Status.

/** Sets a Hook's status by hand: open, resolved or dismissed. */
export function setHookStatus(campaign, hookId, status) {
  const next = normalizeFactionsState(clone(campaign));
  const h = next.factions.hooks.find((x) => x.id === hookId);
  if (h && ['open', 'resolved', 'dismissed'].includes(status) && h.status !== 'proposed') h.status = status;
  return next;
}

// ---------------------------------------------------------------------------
// Promotion.

const oracleLines = (ctx) => ctx.oracles.map((r) => `${r.question} ${cap(r.result)}.`);

function missionRecord(x, ctx, id, rng, at) {
  const h = ctx.hook;
  const m = generateMission(x, { factionId: ctx.patronId || null, rng });
  return {
    id, title: cap(h.summary) || m.title,
    danger: m.danger, payout: m.payout,
    deadlineDays: Math.min(m.deadlineDays, ctx.deadlineDays),
    complication: [m.complication, ...oracleLines(ctx)].filter(Boolean).join(' '),
    penalty: ctx.failure ? `If it fails: ${ctx.failure}.` : m.penalty,
    sourceFactionId: ctx.patronId || null,
    status: 'open', createdAt: at,
    // F6: the context it inherits from the Hook.
    hookId: h.id, factionEventId: h.eventId, patronNpcId: ctx.patronNpcId, targetFactionId: ctx.opposedId,
    locationId: ctx.locationId, why: ctx.why.join('. '), reward: ctx.reward,
  };
}

function encounterFields(x, ctx) {
  const h = ctx.hook;
  const opp = ctx.opposedId ? nameOf(x, ctx.opposedId) : '';
  const pat = ctx.patronId ? nameOf(x, ctx.patronId) : '';
  const why = [...ctx.why, ctx.reward && `The party stands to gain: ${ctx.reward.toLowerCase()}`].filter(Boolean).join('. ');
  const how = [
    `If the party succeeds: ${pat ? `${pat} remembers the help` : 'the pressure eases'}${opp ? ` and ${opp} is set back` : ''}.`,
    `If they fail: ${ctx.failure}.`,
  ].join(' ');
  return {
    factionIds: ctx.factionIds,
    antagonistIds: ctx.opposedNpcId ? [ctx.opposedNpcId] : [],
    bystanderIds: ctx.patronNpcId ? [ctx.patronNpcId] : [],
    protagonistIds: [], assetIds: [],
    locationId: ctx.locationId, locationIds: ctx.locationId ? [ctx.locationId] : [],
    situation: cap(h.summary), objective: why, encounterMode: how,
    statedCause: ctx.event ? ctx.event.title : '',
    gmNotes: oracleLines(ctx).join('\n'),
    status: 'active', fromFactionHookId: h.id, factionEventId: h.eventId,
    overview: [cap(h.summary), why && `Why: ${why}`].filter(Boolean).join('\n\n'),
  };
}

/** Promotes an open Hook (HOOK_PROMOTIONS: mission, encounter, rumor,
 *  discovery, thread). `claim` and `visibility` apply to a rumor or
 *  discovery. Returns { campaign, eventId, createdId, kind }; createdId is
 *  the Mission, Encounter entity, journal entry, Lore entity or Thread. */
export function promoteHook(campaign, hookId, to, { claim, visibility, rng = Math.random, at = new Date().toISOString() } = {}) {
  const ctx = hookContext(campaign, hookId);
  const kind = HOOK_PROMOTIONS.find((p) => p.id === to);
  if (!ctx || !kind || ctx.hook.status !== 'open') return { campaign: clone(campaign), eventId: '', createdId: '', kind: '' };
  const h = ctx.hook;
  const claimId = CLAIM_IDS.includes(claim) ? claim : (to === 'discovery' ? 'fact' : 'rumor');
  const vis = VIS_IDS.includes(visibility) ? visibility : (to === 'rumor' ? 'player' : h.visibility || 'gm');
  let createdId = '';
  const r = recordEvent(campaign, {
    title: `Hook promoted to ${kind.label.toLowerCase()}: ${short(h.summary, 80)}`,
    summary: ctx.why.join('. '), at, turn: currentFactionTurn(campaign),
    trigger: { kind: 'gm', summary: `Promote a Hook (${kind.label})`, refs: ctx.factionIds },
    action: { kind: 'gm', verb: `promote-${to}`, actorId: ctx.patronId || ctx.opposedId || '', targetIds: ctx.factionIds },
    actorIds: ctx.factionIds, targetRefs: ctx.factionIds, locationId: ctx.locationId,
    significance: 'minor', visibility: h.visibility, journal: false,
    mutate: (x, { eventId }) => {
      let y = normalizeFactionsState(x);
      if (to === 'mission') {
        createdId = `msn_${eventId}`;
        if (!Array.isArray(y.missions)) y.missions = [];
        y.missions.push(missionRecord(y, ctx, createdId, rng, at));
      } else if (to === 'encounter') {
        const made = createEntity(y, { type: 'conflict', name: short(cap(h.summary)) || 'Encounter' });
        y = made.campaign; createdId = made.id;
        Object.assign(getEntity(y, createdId), encounterFields(y, ctx));
        for (const fid of ctx.factionIds) y = addRelationship(y, createdId, fid, 'involves', 'involves');
        if (ctx.locationId) y = addRelationship(y, createdId, ctx.locationId, 'takes place at', 'located_at');
        if (ctx.opposedNpcId) y = addRelationship(y, createdId, ctx.opposedNpcId, 'antagonist', 'linked');
        if (ctx.patronNpcId) y = addRelationship(y, createdId, ctx.patronNpcId, 'bystander', 'linked');
      } else if (to === 'rumor') {
        createdId = `j_hook_${eventId}`;
        if (!Array.isArray(y.journal)) y.journal = [];
        const label = (CLAIM_KINDS.find((k) => k.id === claimId) || {}).label || 'Rumor';
        y.journal.push({ id: createdId, createdAt: at, source: 'Factions', text: [`${label}: ${cap(h.summary)}.`, ...oracleLines(ctx)].join(' '), isHtml: false, claim: claimId, visibility: vis, factionHookId: h.id, factionEventId: h.eventId });
      } else if (to === 'discovery') {
        const made = createEntity(y, { type: 'lore', name: short(cap(h.summary)) || 'Discovery' });
        y = made.campaign; createdId = made.id;
        Object.assign(getEntity(y, createdId), { overview: [cap(h.summary), ...oracleLines(ctx)].join('\n\n'), claim: claimId, visibility: vis, fromFactionHookId: h.id, factionEventId: h.eventId });
        for (const fid of ctx.factionIds) y = addRelationship(y, createdId, fid, 'linked', 'linked');
        if (ctx.locationId) y = addRelationship(y, createdId, ctx.locationId, 'found at', 'linked');
      } else {
        createdId = `thr_hook_${eventId}`;
        if (!Array.isArray(y.threads)) y.threads = [];
        y.threads.push({ id: createdId, name: short(cap(h.summary), 80) || 'Faction thread', filled: 0, segments: 4, done: false, status: 'active', priority: h.urgency === 'urgent' ? 'high' : 'normal', createdAt: at, kind: 'faction-hook', hookId: h.id, factionEventId: h.eventId, factionIds: ctx.factionIds });
      }
      const hk = y.factions.hooks.find((z) => z.id === h.id);
      if (hk) { hk.status = 'promoted'; hk.promotedTo = { kind: to, id: createdId, eventId }; }
      return y;
    },
  });
  const ev = r.campaign.factions.events.find((e) => e.id === r.eventId);
  if (ev) ev.promotion = { hookId: h.id, kind: to, createdId, fromEventId: h.eventId };
  return { campaign: r.campaign, eventId: r.eventId, createdId, kind: to };
}

/** A Hook type's label. */
export function hookTypeLabel(type) { return (HOOK_TYPES.find((t) => t.id === type) || { label: type }).label; }
