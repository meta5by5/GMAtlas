// factionPools.js — advanced resource pools (design/FACTION-ROADMAP.md F8).
// A faction may keep a few named pools (Credits, Retainers, Favors…), each
// a number with a maximum, a per-turn income (or upkeep, when negative) and
// optionally the capability it feeds. Pools are always the GM's to edit;
// they move on their own only for factions running at Advanced Mode:
// - each Faction Turn adds its income (recorded as one event, undoable);
// - a move draws POOL_SPEND_PER_MOVE from the pool tied to the capability
//   it uses;
// - an empty tied pool costs the move POOL_EMPTY_MOD on its resolution.
// Pure and DOM-free: every mutator takes a campaign and returns a new one;
// the *InPlace helpers are for event mutators working on a scratch copy.

import { getEntity } from './entities.js';
import { factionProfile, effectiveFactionMode } from './factionProfile.js';
import { CAPABILITIES, factionFlavorFor } from '../data/factionOracles.js';
import {
  RESOURCE_POOL_PRESETS, POOL_MAX_DEFAULT, POOL_MAX_LIMIT, POOL_INCOME_MIN, POOL_INCOME_MAX,
  POOL_SPEND_PER_MOVE, POOL_EMPTY_MOD,
} from '../data/factionAdvanced.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const CAP_KEYS = CAPABILITIES.map((c) => c.key);

function normPool(p, i) {
  const max = clamp(Math.round(Number(p && p.max)) || POOL_MAX_DEFAULT, 1, POOL_MAX_LIMIT);
  return {
    id: String((p && p.id) || `pool_${i}`),
    name: String((p && p.name) || 'Pool').slice(0, 60),
    value: clamp(Math.round(Number(p && p.value)) || 0, 0, max),
    max,
    income: clamp(Math.round(Number(p && p.income)) || 0, POOL_INCOME_MIN, POOL_INCOME_MAX),
    cap: CAP_KEYS.includes(p && p.cap) ? p.cap : '',
  };
}

/** A faction's pools, every field filled. */
export function factionPools(f) {
  return (f && Array.isArray(f.pools) ? f.pools : []).map(normPool);
}

/** Whether a faction's pools move on their own (Advanced Mode). */
export function poolsAutomated(campaign, f) {
  return !!f && effectiveFactionMode(campaign, f) === 'advanced';
}

/** Adds a pool. Fields: name, value, max, income, cap. */
export function addFactionPool(campaign, factionId, fields = {}) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  if (!f || f.type !== 'faction') return next;
  if (!Array.isArray(f.pools)) f.pools = [];
  const id = fields.id || `pool_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  f.pools.push(normPool({ value: 3, ...fields, id }, f.pools.length));
  return next;
}

/** Adds the flavor's suggested pools that the faction doesn't have yet
 *  (matched by name), each starting at 3 with an income of 1. */
export function addPresetPools(campaign, factionId) {
  const flavor = factionFlavorFor(campaign.settings && campaign.settings.genrePack);
  const presets = RESOURCE_POOL_PRESETS[flavor] || RESOURCE_POOL_PRESETS.generic;
  let next = clone(campaign);
  const f = getEntity(next, factionId);
  if (!f || f.type !== 'faction') return next;
  const have = new Set(factionPools(f).map((p) => p.name.toLowerCase()));
  presets.forEach((p, i) => {
    if (have.has(p.name.toLowerCase())) return;
    next = addFactionPool(next, factionId, { id: `pool_${factionId}_${i}`, name: p.name, cap: p.cap, value: 3, income: 1 });
  });
  return next;
}

/** Changes one field of a pool: name, value, max, income or cap. */
export function updateFactionPool(campaign, factionId, poolId, key, value) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  const i = f && Array.isArray(f.pools) ? f.pools.findIndex((p) => p.id === poolId) : -1;
  if (i < 0) return next;
  const cur = normPool(f.pools[i], i);
  if (key === 'name') { const s = String(value || '').trim(); if (s) cur.name = s.slice(0, 60); }
  else if (key === 'cap') cur.cap = CAP_KEYS.includes(value) ? value : '';
  else if (['value', 'max', 'income'].includes(key)) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return next;
    cur[key] = n;
  } else return next;
  f.pools[i] = normPool(cur, i);
  return next;
}

/** Moves a pool's value by `delta`, within 0..max. */
export function stepFactionPool(campaign, factionId, poolId, delta) {
  const f = getEntity(campaign, factionId);
  const p = factionPools(f).find((x) => x.id === poolId);
  if (!p) return clone(campaign);
  return updateFactionPool(campaign, factionId, poolId, 'value', p.value + (Math.round(Number(delta)) || 0));
}

export function removeFactionPool(campaign, factionId, poolId) {
  const next = clone(campaign);
  const f = getEntity(next, factionId);
  if (f && Array.isArray(f.pools)) f.pools = f.pools.filter((p) => p.id !== poolId);
  return next;
}

/** The pool a capability draws on: the first pool tied to it. */
export function poolForCap(f, cap) {
  return factionPools(f).find((p) => p.cap === cap) || null;
}

/** The resolution factor from pools, or null: an Advanced faction whose
 *  tied pool is empty moves at POOL_EMPTY_MOD. */
export function poolResolutionFactor(campaign, f, cap) {
  if (!poolsAutomated(campaign, f)) return null;
  const p = poolForCap(f, cap);
  if (!p || p.value > 0) return null;
  return { mod: POOL_EMPTY_MOD, text: `${p.name} is empty: ${POOL_EMPTY_MOD > 0 ? '+' : '−'}${Math.abs(POOL_EMPTY_MOD)}` };
}

/** In place, inside an event mutator: an Advanced faction's move draws on
 *  the pool tied to `cap`. Returns `x`. */
export function spendPoolInPlace(x, factionId, cap) {
  const f = getEntity(x, factionId);
  if (!f || !Array.isArray(f.pools) || !poolsAutomated(x, f)) return x;
  const i = f.pools.findIndex((p) => normPool(p, 0).cap === cap);
  if (i < 0) return x;
  const p = normPool(f.pools[i], i);
  if (p.value <= 0) return x;
  f.pools[i] = { ...p, value: Math.max(0, p.value - POOL_SPEND_PER_MOVE) };
  return x;
}

/** What one Faction Turn's income does, for the Advanced factions among
 *  `factions` that are active and not paused: [{ factionId, poolId, name,
 *  from, to }], only pools that actually move. */
export function poolIncomePlan(campaign, factions) {
  const out = [];
  for (const f of factions) {
    const p = factionProfile(f);
    if (p.lifeStatus !== 'active' || p.paused || !poolsAutomated(campaign, f)) continue;
    for (const pool of factionPools(f)) {
      if (!pool.income) continue;
      const to = clamp(pool.value + pool.income, 0, pool.max);
      if (to !== pool.value) out.push({ factionId: f.id, poolId: pool.id, name: pool.name, from: pool.value, to, delta: pool.income });
    }
  }
  return out;
}

/** In place: applies a poolIncomePlan as deltas on the pools' values now,
 *  so a move's spending earlier in the same commit is kept. Returns `x`. */
export function applyPoolIncomeInPlace(x, plan) {
  for (const step of plan) {
    const f = getEntity(x, step.factionId);
    const i = f && Array.isArray(f.pools) ? f.pools.findIndex((p) => p.id === step.poolId) : -1;
    if (i < 0) continue;
    const p = normPool(f.pools[i], i);
    const delta = Number.isFinite(step.delta) ? step.delta : step.to - step.from;
    f.pools[i] = { ...p, value: clamp(p.value + delta, 0, p.max) };
  }
  return x;
}
