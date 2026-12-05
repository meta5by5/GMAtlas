// factionAnalytics.js — faction analytics (design/FACTION-ROADMAP.md F8):
// wins, losses and pacing, read from the record the Faction Turn already
// keeps (its events and runs). Nothing is stored; everything is derived, so
// an undone move stops counting the moment it is undone.
// Pure and DOM-free.

import { getEntity, listEntities, listMovingFactions } from './entities.js';
import { factionsState } from './factionState.js';
import { currentFactionTurn } from './factionProfile.js';
import { SUCCESS_BANDS, ACTION_FAMILIES } from '../data/factionActions.js';
import { ANALYTICS_IDLE_TURNS } from '../data/factionAdvanced.js';

const LOSS_BANDS = ['setback', 'failure', 'catastrophic'];
const FAMILY_LABEL = new Map(ACTION_FAMILIES.map((f) => [f.id, f.label]));

/** The day part of an ISO time, for counting sessions. */
const dayOf = (iso) => String(iso || '').slice(0, 10);

/** Every applied Faction Turn move (not coups or income), oldest first. */
function turnMoves(campaign) {
  const f = factionsState(campaign);
  const trig = new Map(f.triggers.map((t) => [t.id, t]));
  return f.events.filter((e) => e.status === 'applied' && e.band && e.action && (trig.get(e.triggerId) || {}).kind === 'faction-turn'
    && !['coup', 'income'].includes(e.action.verb));
}

/** The whole picture:
 *  - turn, runs (committed), sessions (days with a committed run),
 *    turnsPerSession, movesPerTurn;
 *  - perFaction: [{ id, name, moves, wins, losses, stalemates, winRate,
 *    lastTurn, idle, families: [{ id, label, n }], against: [{ id, name,
 *    wins, losses }] }], most moves first;
 *  - pacing: the last 12 turns, [{ turn, moves, loud, events }];
 *  - coups, successions: counts of applied events. */
export function factionAnalytics(campaign) {
  const f = factionsState(campaign);
  const turn = currentFactionTurn(campaign);
  const moves = turnMoves(campaign);
  const committed = f.runs.filter((r) => r.status === 'committed' && !r.reaction);
  const days = new Set(committed.map((r) => dayOf(r.committedAt || r.createdAt)).filter(Boolean));
  const per = new Map();
  for (const fac of listMovingFactions(campaign)) {
    per.set(fac.id, { id: fac.id, name: fac.name || 'Unnamed', moves: 0, wins: 0, losses: 0, stalemates: 0, lastTurn: null, families: new Map(), against: new Map() });
  }
  for (const e of moves) {
    const row = per.get(e.action.actorId);
    if (!row) continue;
    row.moves += 1;
    const win = SUCCESS_BANDS.includes(e.band); const loss = LOSS_BANDS.includes(e.band);
    if (win) row.wins += 1; else if (loss) row.losses += 1; else row.stalemates += 1;
    row.lastTurn = Math.max(row.lastTurn == null ? -Infinity : row.lastTurn, Number(e.turn) || 0);
    row.families.set(e.action.verb, (row.families.get(e.action.verb) || 0) + 1);
    const tid = (e.action.targetIds || [])[0];
    const tgt = tid ? getEntity(campaign, tid) : null;
    if (tgt && tgt.type === 'faction') {
      const a = row.against.get(tid) || { id: tid, name: tgt.name || 'Unnamed', wins: 0, losses: 0 };
      if (win) a.wins += 1; else if (loss) a.losses += 1;
      row.against.set(tid, a);
    }
  }
  const perFaction = [...per.values()].map((r) => ({
    ...r,
    winRate: r.moves ? Math.round((r.wins / r.moves) * 100) : null,
    idle: r.lastTurn == null ? turn >= ANALYTICS_IDLE_TURNS : turn - r.lastTurn >= ANALYTICS_IDLE_TURNS,
    families: [...r.families.entries()].map(([id, n]) => ({ id, label: FAMILY_LABEL.get(id) || id, n })).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label)),
    against: [...r.against.values()].sort((a, b) => (b.wins + b.losses) - (a.wins + a.losses) || a.name.localeCompare(b.name)),
  })).sort((a, b) => b.moves - a.moves || a.name.localeCompare(b.name));
  const loudIds = new Set(ACTION_FAMILIES.filter((x) => x.loud).map((x) => x.id));
  const pacing = [];
  for (let t = Math.max(1, turn - 11); t <= turn; t += 1) {
    const at = moves.filter((e) => Number(e.turn) === t);
    pacing.push({ turn: t, moves: at.length, loud: at.filter((e) => loudIds.has(e.action.verb)).length, events: f.events.filter((e) => e.status === 'applied' && Number(e.turn) === t).length });
  }
  const applied = (verb) => f.events.filter((e) => e.status === 'applied' && e.action && e.action.verb === verb).length;
  return {
    turn, runs: committed.length, sessions: days.size,
    turnsPerSession: days.size ? Math.round((committed.length / days.size) * 10) / 10 : 0,
    movesPerTurn: committed.length ? Math.round((moves.length / committed.length) * 10) / 10 : 0,
    moves: moves.length, perFaction, pacing,
    coups: applied('coup'), successions: applied('succession'),
  };
}
