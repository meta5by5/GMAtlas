// factionSessions.js — what the factions bring to the start of a session
// (design/Faction-baseline.md B4.7, B4.9; FACTION-ROADMAP F6).
// - The session-start relationship roll: for each faction whose standing
//   with the party isn't 0, a d6; on a 6 a Hook surfaces, an opportunity if
//   the standing is positive and a complication if it is negative. Once a
//   day (a session is a day of play, as for Defer in the Review Queue).
// - The "While you were away" digest: what is waiting since the GM last
//   dismissed it. It shows; it never runs anything by itself.
// Pure and DOM-free: every mutator takes a campaign and returns a new one.

import { getEntity, listEntities, listMovingFactions } from './entities.js';
import { normalizeFactionsState, factionsState } from './factionState.js';
import { standing, factionProfile, factionObjectives } from './factionProfile.js';
import { recordEvent, factionEventList } from './factionChanges.js';
import { reviewQueue, deferredReviews } from './factionReview.js';
import { livingFactions, conflictPressureTrack } from './conflictEngine.js';
import { hookList } from './factionHooks.js';
import { factionSettings } from './factionTurn.js';
import {
  SESSION_ROLL_DIE, SESSION_ROLL_ON, SESSION_ROLL_OPPORTUNITIES, SESSION_ROLL_COMPLICATIONS,
} from '../data/factionHooks.js';
import { RETELL_INSTRUCTIONS } from '../data/factionAdvanced.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const dayOf = (iso) => String(iso || '').slice(0, 10);

function sessions(campaign) {
  const s = factionsState(campaign).sessions;
  return { lastRollDay: '', digestSeenAt: '', ...(s && typeof s === 'object' ? s : {}) };
}

/** The factions the roll covers: living, not paused or excluded, with a
 *  standing toward the party other than 0. */
export function sessionRollFactions(campaign) {
  return livingFactions(campaign)
    .filter((f) => { const p = factionProfile(f); return !p.paused && !p.excluded; })
    .map((f) => ({ f, value: standing(campaign, f.id, 'party').value }))
    .filter((x) => x.value !== 0)
    .sort((a, b) => String(a.f.name || '').localeCompare(String(b.f.name || '')) || a.f.id.localeCompare(b.f.id));
}

/** Whether the roll is on, not yet made today, and has anyone to roll for. */
export function sessionRollDue(campaign, { at = new Date().toISOString() } = {}) {
  if (factionSettings(campaign).relationshipRoll === false) return false;
  if (sessions(campaign).lastRollDay === dayOf(at)) return false;
  return sessionRollFactions(campaign).length > 0;
}

/** Makes the session-start roll. Any Hooks that surface are recorded as one
 *  undoable event (its `sessionRolls` keep every die). Returns
 *  { campaign, eventId, rolls: [{ factionId, roll, standing, hookId }] }. */
export function sessionStartRoll(campaign, { rng = Math.random, at = new Date().toISOString() } = {}) {
  const day = dayOf(at);
  const rolls = sessionRollFactions(campaign).map(({ f, value }) => {
    const roll = 1 + (Math.floor(rng() * SESSION_ROLL_DIE) % SESSION_ROLL_DIE);
    const out = { factionId: f.id, roll, standing: value, hookId: '' };
    if (roll >= SESSION_ROLL_ON) {
      const table = value > 0 ? SESSION_ROLL_OPPORTUNITIES : SESSION_ROLL_COMPLICATIONS;
      out.text = table[Math.floor(rng() * table.length) % table.length].replace(/\{faction\}/g, f.name || 'A faction');
    }
    return out;
  });
  const surfaced = rolls.filter((r) => r.text);
  let next = normalizeFactionsState(clone(campaign));
  let eventId = '';
  if (surfaced.length) {
    const r = recordEvent(next, {
      title: `Session start: ${surfaced.length === 1 ? `${(getEntity(next, surfaced[0].factionId) || {}).name || 'a faction'} stirs` : `${surfaced.length} factions stir`}`,
      summary: surfaced.map((s) => s.text).join('; '),
      trigger: { kind: 'time', summary: 'The session-start relationship roll', refs: surfaced.map((s) => s.factionId) },
      action: { kind: 'session-roll', verb: 'session-roll', actorId: surfaced[0].factionId, targetIds: ['party'] },
      actorIds: surfaced.map((s) => s.factionId), targetRefs: ['party'], significance: 'minor', journal: false,
      idempotencyKey: `session-roll-${day}`, at,
      hookSpecs: surfaced.map((s) => ({ type: s.standing > 0 ? 'mission' : 'complication', summary: s.text, refs: [s.factionId], urgency: 'soon', visibility: 'gm' })),
    });
    next = r.campaign;
    eventId = r.eventId;
    const ev = next.factions.events.find((e) => e.id === eventId);
    if (ev && !r.duplicate) {
      ev.sessionRolls = rolls.map(({ factionId, roll, standing: st }) => ({ factionId, roll, standing: st }));
      surfaced.forEach((s, i) => { s.hookId = (ev.hookIds || [])[i] || ''; });
    }
  }
  next.factions.sessions = { ...sessions(next), lastRollDay: day };
  return { campaign: next, eventId, rolls };
}

/** Marks today's roll as skipped, so it isn't offered again today. */
export function skipSessionRoll(campaign, { at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  next.factions.sessions = { ...sessions(next), lastRollDay: dayOf(at) };
  return next;
}

/** "While you were away" (B4.7): what has happened and what is waiting
 *  since the GM last dismissed the digest. `show` is true on a new day when
 *  there is anything to say. */
export function awayDigest(campaign, { at = new Date().toISOString() } = {}) {
  const seen = sessions(campaign).digestSeenAt;
  const events = factionEventList(campaign, { includeUndone: false }).filter((e) => !seen || String(e.at) > seen);
  const pending = reviewQueue(campaign, { now: at });
  const deferredDue = pending.filter((i) => i.deferred);
  const stillDeferred = deferredReviews(campaign, { now: at }).length;
  const hooks = hookList(campaign, { status: 'open' });
  const hot = listEntities(campaign, ['faction-conflict']).filter((c) => c.conflictStatus === 'active').map((c) => ({ c, t: conflictPressureTrack(campaign, c.id) }))
    .filter((x) => x.t && x.t.segments - x.t.filled <= 1).map((x) => ({ id: x.c.id, name: x.c.name || 'A Conflict', filled: x.t.filled, segments: x.t.segments }));
  const near = factionsState(campaign).objectives.filter((o) => o.status === 'active')
    .map((o) => factionObjectives(campaign, o.factionId).find((x) => x.id === o.id)).filter((o) => o && o.thread && !o.thread.done && o.thread.segments - o.thread.filled <= 1)
    .map((o) => ({ factionId: o.factionId, title: o.title, filled: o.thread.filled, segments: o.thread.segments }));
  const any = events.length || pending.length || hooks.length || hot.length || near.length;
  const newDay = !seen || dayOf(seen) !== dayOf(at);
  return {
    show: !!(any && newDay && listMovingFactions(campaign).length), since: seen,
    events: events.slice(0, 6), eventCount: events.length,
    pending: pending.length, deferredDue: deferredDue.length, stillDeferred,
    hooks: hooks.slice(0, 4), hookCount: hooks.length, hot, near,
    rollDue: sessionRollDue(campaign, { at }),
  };
}

/** ✨ Retell this digest (F8, answer 7): the digest as a prompt the GM may
 *  copy into an AI tool of their own. GMAtlas sends nothing anywhere and
 *  decides nothing with it; the prompt asks for a retelling that keeps
 *  every fact. Returns '' when there is nothing to retell. */
export function retellDigestPrompt(campaign, { at = new Date().toISOString() } = {}) {
  const d = awayDigest(campaign, { at });
  const seen = sessions(campaign).digestSeenAt;
  const events = factionEventList(campaign, { includeUndone: false }).filter((e) => !seen || String(e.at) > seen).slice(0, 12);
  const name = (id) => (getEntity(campaign, id) || {}).name || 'a faction';
  const lines = [];
  for (const e of events) lines.push(`- ${e.title}${e.summary ? `: ${e.summary}` : ''}${['secret', 'hidden', 'gm'].includes(e.visibility) ? ' (not public)' : ''}`);
  for (const k of d.hot) lines.push(`- The Conflict "${k.name}" is close to escalating (pressure ${k.filled}/${k.segments}).`);
  for (const p of d.near) lines.push(`- ${name(p.factionId)} is one step from "${p.title}" (${p.filled}/${p.segments}).`);
  for (const h of d.hooks) lines.push(`- Open opportunity: ${h.summary}`);
  if (!lines.length) return '';
  const setting = (campaign.meta && campaign.meta.title) ? `Campaign: ${campaign.meta.title}.` : '';
  return [...RETELL_INSTRUCTIONS, setting, '', 'Faction news:', ...lines].filter((l, i) => l || i > 0).join('\n');
}

/** Dismisses the digest until something new happens on a later day. */
export function dismissAwayDigest(campaign, { at = new Date().toISOString() } = {}) {
  const next = normalizeFactionsState(clone(campaign));
  next.factions.sessions = { ...sessions(next), digestSeenAt: at };
  return next;
}
