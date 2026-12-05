// factionPolitics.js — internal politics (design/FACTION-ROADMAP.md F8):
// blocs inside a faction, its leader and heir, succession, and coups.
//
// A bloc is { id, name, leaning, strength 1..3, loyalty −2..+2, leaderId }
// on the faction entity (`blocs`), beside `leaderId`, `heirId` and
// `successionRule`. Blocs are the GM's to edit at any Mode. Coup checks run
// only for factions at Advanced Mode, inside the Faction Turn: the run
// carries each check (`run.internal`), seeded like everything else, and the
// commit records any attempt as an event with its own change set, so it is
// previewed, reviewed by impact and undoable like any move.
//
// Pure and DOM-free: every mutator takes a campaign and returns a new one.

import { getEntity, listEntities, listMovingFactions } from './entities.js';
import { factionProfile, effectiveFactionMode, currentFactionTurn, addFactionMemory } from './factionProfile.js';
import { recordEvent } from './factionChanges.js';
import { makeRng } from './oracles.js';
import {
  BLOC_LEANINGS, BLOC_STRENGTH_MIN, BLOC_STRENGTH_MAX, BLOC_LOYALTY_MIN, BLOC_LOYALTY_MAX, BLOC_LOYALTY_LABELS,
  SUCCESSION_RULES, COUP_RISK_LEVELS, COUP_RISK_REAL, COUP_ROLL_OFFSET, COUP_DIE, COUP_LEADERSHIP_WEIGHT,
} from '../data/factionAdvanced.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const LEANING_IDS = BLOC_LEANINGS.map((l) => l.id);
const RULE_IDS = SUCCESSION_RULES.map((r) => r.id);

/** A 32-bit hash, for per-faction seed streams (as factionTurn.js). */
function seedOf(s) {
  let h = 2166136261 >>> 0;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

function normBloc(b, i) {
  return {
    id: String((b && b.id) || `bloc_${i}`),
    name: String((b && b.name) || 'A bloc').slice(0, 80),
    leaning: LEANING_IDS.includes(b && b.leaning) ? b.leaning : 'loyalist',
    strength: clamp(Math.round(Number(b && b.strength)) || 2, BLOC_STRENGTH_MIN, BLOC_STRENGTH_MAX),
    loyalty: clamp(Math.round(Number(b && b.loyalty)) || 0, BLOC_LOYALTY_MIN, BLOC_LOYALTY_MAX),
    leaderId: typeof (b && b.leaderId) === 'string' ? b.leaderId : '',
  };
}

function isPerson(campaign, id) {
  const e = id ? getEntity(campaign, id) : null;
  return !!e && (e.type === 'npc' || e.type === 'lifeform');
}

/** A faction's politics, every field filled. */
export function factionPolitics(f) {
  return {
    blocs: (f && Array.isArray(f.blocs) ? f.blocs : []).map(normBloc),
    leaderId: f && typeof f.leaderId === 'string' ? f.leaderId : '',
    heirId: f && typeof f.heirId === 'string' ? f.heirId : '',
    successionRule: RULE_IDS.includes(f && f.successionRule) ? f.successionRule : 'strongest',
  };
}

/** The label for a loyalty number. */
export function blocLoyaltyLabel(n) {
  return BLOC_LOYALTY_LABELS[String(n)] || BLOC_LOYALTY_LABELS[n] || '';
}

/** Adds a bloc. Fields: name, leaning, strength, loyalty, leaderId. */
export function addFactionBloc(campaign, factionId, fields = {}) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  if (!f || f.type !== 'faction') return next;
  if (!Array.isArray(f.blocs)) f.blocs = [];
  const leaning = LEANING_IDS.includes(fields.leaning) ? fields.leaning : 'loyalist';
  const label = BLOC_LEANINGS.find((l) => l.id === leaning).label;
  const id = fields.id || `bloc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  f.blocs.push(normBloc({ name: fields.name || `The ${label.toLowerCase()}`, loyalty: leaning === 'loyalist' ? 1 : 0, ...fields, leaning, id }, f.blocs.length));
  if (fields.leaderId && !isPerson(next, fields.leaderId)) f.blocs[f.blocs.length - 1].leaderId = '';
  return next;
}

/** Changes one field of a bloc: name, leaning, strength, loyalty, leaderId. */
export function updateFactionBloc(campaign, factionId, blocId, key, value) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  const i = f && Array.isArray(f.blocs) ? f.blocs.findIndex((b) => b.id === blocId) : -1;
  if (i < 0) return next;
  const b = normBloc(f.blocs[i], i);
  if (key === 'name') { const s = String(value || '').trim(); if (s) b.name = s.slice(0, 80); }
  else if (key === 'leaning') { if (LEANING_IDS.includes(value)) b.leaning = value; }
  else if (key === 'strength' || key === 'loyalty') { const n = Math.round(Number(value)); if (Number.isFinite(n)) b[key] = n; }
  else if (key === 'leaderId') b.leaderId = value && isPerson(next, value) ? value : '';
  else return next;
  f.blocs[i] = normBloc(b, i);
  return next;
}

export function removeFactionBloc(campaign, factionId, blocId) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  if (f && Array.isArray(f.blocs)) f.blocs = f.blocs.filter((b) => b.id !== blocId);
  return next;
}

/** Sets leaderId, heirId (a person, or '' to clear) or successionRule. */
export function setFactionPolitics(campaign, factionId, key, value) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  if (!f || f.type !== 'faction') return next;
  if (key === 'leaderId' || key === 'heirId') f[key] = value && isPerson(next, value) ? value : '';
  else if (key === 'successionRule' && RULE_IDS.includes(value)) f.successionRule = value;
  return next;
}

// ---------------------------------------------------------------------------
// Coups.

/** How likely a coup is: { score, level, reasons[], plotter }. Each
 *  disloyal bloc adds strength × how disloyal it is; Stability or Cohesion
 *  at band 1 adds one each. The plotter is the bloc adding the most. */
export function coupRisk(campaign, factionId) {
  const f = getEntity(campaign, factionId);
  if (!f || f.type !== 'faction') return { score: 0, level: 'none', reasons: [], plotter: null };
  const pol = factionPolitics(f);
  const st = factionProfile(f).state;
  let score = 0; const reasons = []; let plotter = null; let best = 0;
  for (const b of pol.blocs) {
    if (b.loyalty >= 0) continue;
    const w = b.strength * -b.loyalty;
    score += w;
    reasons.push(`${b.name}: ${blocLoyaltyLabel(b.loyalty).toLowerCase()}, strength ${b.strength} (+${w})`);
    if (w > best) { best = w; plotter = b; }
  }
  if (st.stability === 1) { score += 1; reasons.push('Stability is low (+1)'); }
  if (st.cohesion === 1) { score += 1; reasons.push('Cohesion is low (+1)'); }
  if (!plotter) score = Math.min(score, COUP_RISK_REAL - 1);
  const level = COUP_RISK_LEVELS.slice().reverse().find((l) => score >= l.min).id;
  return { score, level, reasons, plotter };
}

/** The coup checks for one Faction Turn: for each Advanced, active,
 *  unpaused faction with a real risk, a d6 decides whether a coup is
 *  attempted, then a contest decides it (plotter d6 + strength against
 *  leadership d6 + loyal strength + COUP_LEADERSHIP_WEIGHT; ties hold).
 *  Returns the attempts only. Deterministic for the same seed. */
export function proposeInternalPolitics(campaign, { seed = Date.now() } = {}) {
  const out = [];
  for (const f of listMovingFactions(campaign)) {
    const p = factionProfile(f);
    if (p.lifeStatus !== 'active' || p.paused || effectiveFactionMode(campaign, f) !== 'advanced') continue;
    const risk = coupRisk(campaign, f.id);
    if (risk.score < COUP_RISK_REAL || !risk.plotter) continue;
    const rng = makeRng(seedOf(`${seed}:coup:${f.id}`));
    const roll = 1 + Math.floor(rng() * COUP_DIE);
    const needed = risk.score - COUP_ROLL_OFFSET;
    if (roll > needed) continue;
    const pol = factionPolitics(f);
    const loyal = pol.blocs.filter((b) => b.loyalty > 0 && b.id !== risk.plotter.id).reduce((s, b) => s + b.strength, 0);
    const pd = 1 + Math.floor(rng() * 6); const ld = 1 + Math.floor(rng() * 6);
    const plot = pd + risk.plotter.strength; const hold = ld + loyal + COUP_LEADERSHIP_WEIGHT;
    const success = plot > hold;
    const name = f.name || 'A faction';
    const newLeader = success && risk.plotter.leaderId ? getEntity(campaign, risk.plotter.leaderId) : null;
    out.push({
      id: `coup_${f.id}`, kind: 'coup', factionId: f.id, blocId: risk.plotter.id, success,
      newLeaderId: success ? risk.plotter.leaderId : '', oldLeaderId: pol.leaderId,
      risk: risk.score, roll, needed,
      contest: { plotterDie: pd, plotter: plot, leadershipDie: ld, leadership: hold },
      impact: success ? 'high' : 'moderate',
      title: success ? `${risk.plotter.name} seize control of ${name}` : `${risk.plotter.name} fail to seize ${name}`,
      summary: success
        ? `A coup inside ${name} succeeds${newLeader ? `: ${newLeader.name || 'their leader'} now leads` : ''}. The old loyalists lose ground.`
        : `A coup inside ${name} is put down. ${risk.plotter.name} are weakened and cowed.`,
      factors: [...risk.reasons, `Coup risk ${risk.score}: rolled ${roll} on a d${COUP_DIE}, needed ${needed} or less`,
        `Contest: plotters ${pd} + ${risk.plotter.strength} = ${plot} against the leadership ${ld} + ${loyal} + ${COUP_LEADERSHIP_WEIGHT} = ${hold}`],
    });
  }
  return out;
}

/** The effects of a coup attempt, as a pure mutator for recordEvent. */
export function coupMutator(item) {
  return (c, { eventId, turn }) => {
    const f = getEntity(c, item.factionId);
    if (!f || !Array.isArray(f.blocs)) return c;
    const i = f.blocs.findIndex((b) => b.id === item.blocId);
    if (i < 0) return c;
    const st = factionProfile(f).state;
    if (item.success) {
      f.blocs = f.blocs.map((b, j) => {
        const nb = normBloc(b, j);
        if (j === i) return { ...nb, loyalty: BLOC_LOYALTY_MAX };
        return nb.loyalty > 0 ? { ...nb, loyalty: nb.loyalty - 1 } : nb;
      });
      f.leaderId = item.newLeaderId || '';
      if (f.heirId && f.heirId === item.newLeaderId) f.heirId = '';
    } else {
      const b = normBloc(f.blocs[i], i);
      if (b.strength <= BLOC_STRENGTH_MIN) f.blocs = f.blocs.filter((_, j) => j !== i);
      else f.blocs[i] = { ...b, strength: b.strength - 1, loyalty: -1 };
    }
    if (Number.isFinite(st.stability)) f.state = { ...(f.state || {}), stability: Math.max(1, st.stability - 1) };
    // Remembered without an `aboutId`, so it never becomes a wrong to answer.
    return addFactionMemory(c, item.factionId, { kind: item.success ? 'defeat' : 'grievance', aboutId: '', severity: 2, text: item.title, turn, eventId, id: `mem_${eventId}_coup` });
  };
}

// ---------------------------------------------------------------------------
// Succession.

/** Who could lead next, best first: [{ npcId, blocId, weight, why }]. */
export function successionCandidates(campaign, factionId) {
  const f = getEntity(campaign, factionId);
  if (!f) return [];
  const pol = factionPolitics(f);
  const out = [];
  for (const b of pol.blocs) {
    if (!b.leaderId || b.leaderId === pol.leaderId || !isPerson(campaign, b.leaderId)) continue;
    const weight = pol.successionRule === 'vote' ? b.strength + Math.max(0, b.loyalty) : b.strength * 10 + b.loyalty;
    out.push({ npcId: b.leaderId, blocId: b.id, weight, why: `${b.name} (strength ${b.strength}, ${blocLoyaltyLabel(b.loyalty).toLowerCase()})` });
  }
  out.sort((a, b) => b.weight - a.weight || a.npcId.localeCompare(b.npcId));
  if (pol.successionRule === 'heir' && pol.heirId && pol.heirId !== pol.leaderId && isPerson(campaign, pol.heirId)) {
    const bloc = pol.blocs.find((b) => b.leaderId === pol.heirId);
    return [{ npcId: pol.heirId, blocId: bloc ? bloc.id : '', weight: Infinity, why: 'The named heir' }, ...out.filter((c) => c.npcId !== pol.heirId)];
  }
  return out;
}

/** The leader is gone: picks the successor by the faction's rule and
 *  records it as an event (undoable). Under "the blocs choose", a seeded
 *  roll breaks a tie between the leading candidates. With no candidate the
 *  faction is left leaderless and its Stability drops a band.
 *  Returns recordEvent's result plus { successorId }. */
export function resolveSuccession(campaign, factionId, { seed = Date.now(), at, reason = '' } = {}) {
  const f = getEntity(campaign, factionId);
  if (!f || f.type !== 'faction') return { campaign: clone(campaign), eventId: '', successorId: '' };
  const pol = factionPolitics(f);
  let cands = successionCandidates(campaign, factionId);
  if (pol.successionRule === 'vote' && cands.length > 1 && cands[0].weight === cands[1].weight) {
    const top = cands.filter((c) => c.weight === cands[0].weight);
    const rng = makeRng(seedOf(`${seed}:succession:${factionId}`));
    const win = top[Math.floor(rng() * top.length) % top.length];
    cands = [win, ...cands.filter((c) => c !== win)];
  }
  const pick = cands[0] || null;
  const name = f.name || 'A faction';
  const old = pol.leaderId ? getEntity(campaign, pol.leaderId) : null;
  const heir = pick ? getEntity(campaign, pick.npcId) : null;
  const title = heir ? `${heir.name || 'A new leader'} now leads ${name}` : `${name} is left without a leader`;
  const summary = `${old ? `${old.name || 'The leader'} is gone${reason ? ` (${reason})` : ''}. ` : ''}${pick ? `Chosen by ${(SUCCESSION_RULES.find((r) => r.id === pol.successionRule) || {}).label.toLowerCase()}: ${pick.why}.` : 'No bloc has anyone to put forward.'}`;
  const r = recordEvent(campaign, {
    title, summary,
    trigger: { kind: 'gm', summary: `Succession in ${name}`, refs: [factionId] },
    action: { kind: 'gm', verb: 'succession', actorId: factionId, targetIds: pick ? [pick.npcId] : [] },
    actorIds: [factionId], targetRefs: pick ? [pick.npcId] : [],
    significance: 'significant', at, turn: currentFactionTurn(campaign),
    mutate: (c) => {
      const x = getEntity(c, factionId);
      if (!x) return c;
      x.leaderId = pick ? pick.npcId : '';
      if (pick && x.heirId === pick.npcId) x.heirId = '';
      if (pick && pick.blocId && Array.isArray(x.blocs)) {
        x.blocs = x.blocs.map((b, j) => (b.id === pick.blocId ? { ...normBloc(b, j), loyalty: BLOC_LOYALTY_MAX } : b));
      }
      const st = factionProfile(x).state;
      if (!pick && Number.isFinite(st.stability)) x.state = { ...(x.state || {}), stability: Math.max(1, st.stability - 1) };
      return c;
    },
  });
  return { ...r, successorId: pick ? pick.npcId : '' };
}
