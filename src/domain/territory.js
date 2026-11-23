// territory.js — who holds which places, and the state of each place
// (design/Faction-baseline.md B4.11; FACTION-ROADMAP F6).
// - Territory edges run from a faction to a Location (controls, owns,
//   occupies, claims, contests, protects, influences, blockades), each with
//   how firmly it holds (temporary, disputed, secret, permanent). They are
//   ordinary relationships, so Cast, the Graph and the wiki show them too.
// - A Location may carry optional state bands, 1–5: security, law, danger,
//   access, supply, unrest (`location.locationState`).
// - A successful Faction Turn action can move both (TERRITORY_EFFECTS), and a
//   GM change to an edge is recorded as an undoable event.
// Pure and DOM-free: every mutator takes a campaign and returns a new one,
// except the `…InPlace` helpers the Faction Turn's mutators call on a copy.

import { getEntity, listEntities, entityTypeLabel } from './entities.js';
import { recordEvent } from './factionChanges.js';
import {
  TERRITORY_EDGE_TYPES, LOCATION_STATE_KEYS, LOCATION_STATE_BANDS, LOCATION_STATE_START, TERRITORY_EFFECTS,
} from '../data/territory.js';
import { TERRITORY_HOLDS } from '../data/factionRelations.js';
import { TURF_COLORS } from '../data/factionAdvanced.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const EDGE = new Map(TERRITORY_EDGE_TYPES.map((t) => [t.id, t]));
const HOLD_IDS = TERRITORY_HOLDS.map((h) => h.id);
const STATE_KEYS = LOCATION_STATE_KEYS.map((k) => k.key);
const SMIN = LOCATION_STATE_BANDS[0].n;
const SMAX = LOCATION_STATE_BANDS[LOCATION_STATE_BANDS.length - 1].n;
const SUCCESS = ['decisive', 'cost', 'partial'];
const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || '')) || String(a.id).localeCompare(String(b.id));

/** Whether a relationship type is a territory edge. */
export function isTerritoryEdge(type) { return EDGE.has(type); }

// ---------------------------------------------------------------------------
// Location state.

/** A Location's state bands: { security: n|null, … }. */
export function locationState(loc) {
  const raw = (loc && loc.locationState) || {};
  const out = {};
  for (const k of STATE_KEYS) {
    const n = Number(raw[k]);
    out[k] = raw[k] !== undefined && raw[k] !== null && raw[k] !== '' && Number.isFinite(n) ? Math.max(SMIN, Math.min(SMAX, Math.round(n))) : null;
  }
  return out;
}

/** The word for a band: "4 High (toward Locked down)". */
export function locationStateText(key, n) {
  const k = LOCATION_STATE_KEYS.find((x) => x.key === key);
  const b = LOCATION_STATE_BANDS.find((x) => x.n === n);
  if (!k || !b) return '';
  const lean = n < LOCATION_STATE_START ? k.low : n > LOCATION_STATE_START ? k.high : '';
  return `${n} ${b.label}${lean ? ` (${lean})` : ''}`;
}

/** Sets (or with '' / null clears) one band: a GM edit. */
export function setLocationState(campaign, locationId, key, value) {
  const next = clone(campaign);
  const loc = getEntity(next, locationId);
  if (!loc || loc.type !== 'location' || !STATE_KEYS.includes(key)) return next;
  const st = { ...(loc.locationState || {}) };
  if (value === '' || value === null || value === undefined) delete st[key];
  else { const n = Number(value); if (!Number.isFinite(n)) return next; st[key] = Math.max(SMIN, Math.min(SMAX, Math.round(n))); }
  loc.locationState = st;
  return next;
}

/** Moves bands by deltas, in place on `x`. An unset band starts from the
 *  middle. Used inside event mutators so the change lands in a change set. */
export function shiftLocationStateInPlace(x, locationId, deltas) {
  const loc = getEntity(x, locationId);
  if (!loc || loc.type !== 'location') return x;
  const cur = locationState(loc);
  const st = { ...(loc.locationState || {}) };
  for (const [k, d] of Object.entries(deltas || {})) {
    if (!STATE_KEYS.includes(k) || !d) continue;
    st[k] = Math.max(SMIN, Math.min(SMAX, (cur[k] == null ? LOCATION_STATE_START : cur[k]) + d));
  }
  loc.locationState = st;
  return x;
}

// ---------------------------------------------------------------------------
// Territory edges.

/** Every territory edge, optionally for one faction or one place:
 *  [{ factionId, locationId, type, hold }]. */
export function territoryEdges(campaign, { factionId = '', locationId = '' } = {}) {
  const out = [];
  for (const f of listEntities(campaign, ['faction'])) {
    if (factionId && f.id !== factionId) continue;
    for (const r of f.relationships || []) {
      if (!EDGE.has(r.type) || (locationId && r.to !== locationId)) continue;
      const loc = getEntity(campaign, r.to);
      if (!loc || loc.type !== 'location') continue;
      out.push({ factionId: f.id, locationId: r.to, type: r.type, hold: HOLD_IDS.includes(r.hold) ? r.hold : '' });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Map turf (F8): Hexcrawl hexes painted with a faction, and Location pins
// showing who holds the place.

/** A color for every faction, assigned in name order from TURF_COLORS, so
 *  the same faction keeps its color across renders. Map of id → color. */
export function factionTurfColors(campaign) {
  const out = new Map();
  listEntities(campaign, ['faction']).slice().sort(byName).forEach((f, i) => out.set(f.id, TURF_COLORS[i % TURF_COLORS.length]));
  return out;
}

/** Who holds a Location (the first faction that controls, owns or occupies
 *  it), or null. */
export function locationHolder(campaign, locationId) {
  const e = territoryEdges(campaign, { locationId }).find((x) => EDGE.get(x.type).holds);
  return e ? getEntity(campaign, e.factionId) : null;
}

/** A hex's turf: { factionId, source: 'painted' | 'location' } or null. A
 *  painted turf wins; otherwise the hex's linked Location's holder. A
 *  painted faction that no longer exists counts as unpainted. */
export function hexTurf(campaign, hex) {
  if (hex && hex.turfFactionId) {
    const f = getEntity(campaign, hex.turfFactionId);
    if (f && f.type === 'faction') return { factionId: f.id, source: 'painted' };
  }
  const holder = hex && hex.locationEntityId ? locationHolder(campaign, hex.locationEntityId) : null;
  return holder ? { factionId: holder.id, source: 'location' } : null;
}

/** How many hexes each faction has painted, across every Hexcrawl map:
 *  Map of faction id → count. */
export function hexTurfCounts(campaign) {
  const out = new Map();
  const maps = (campaign.hexcrawls && Array.isArray(campaign.hexcrawls.maps)) ? campaign.hexcrawls.maps : [];
  for (const m of maps) {
    for (const h of Object.values(m.hexes || {})) {
      if (h && h.turfFactionId) out.set(h.turfFactionId, (out.get(h.turfFactionId) || 0) + 1);
    }
  }
  return out;
}

/** The places a faction holds (controls, owns or occupies), by name. */
export function factionTurf(campaign, factionId) {
  const ids = new Set(territoryEdges(campaign, { factionId }).filter((e) => EDGE.get(e.type).holds).map((e) => e.locationId));
  return [...ids].map((id) => getEntity(campaign, id)).filter(Boolean).sort(byName);
}

/** Every Location any faction has an edge to, with who holds it, who
 *  presses a claim, whether it is contested, and its state. Contested: two
 *  or more factions hold or press it. Sorted contested first, then by name. */
export function placesInPlay(campaign) {
  const byLoc = new Map();
  for (const e of territoryEdges(campaign)) {
    if (!byLoc.has(e.locationId)) byLoc.set(e.locationId, []);
    byLoc.get(e.locationId).push(e);
  }
  const out = [];
  for (const [id, edges] of byLoc) {
    const loc = getEntity(campaign, id);
    const holders = edges.filter((e) => EDGE.get(e.type).holds);
    const pressing = edges.filter((e) => EDGE.get(e.type).presses);
    const parties = new Set([...holders, ...pressing].map((e) => e.factionId));
    out.push({ location: loc, edges, holders, pressing, contested: parties.size >= 2 || edges.some((e) => e.hold === 'disputed'), state: locationState(loc) });
  }
  return out.sort((a, b) => (b.contested - a.contested) || byName(a.location, b.location));
}

/** Writes a territory edge in place (one edge per faction and place, as for
 *  every relationship): sets its type and hold, or with type '' removes it. */
export function setTerritoryEdgeInPlace(x, factionId, locationId, type, hold = '') {
  const f = getEntity(x, factionId); const loc = getEntity(x, locationId);
  if (!f || !loc || f.type !== 'faction' || loc.type !== 'location') return x;
  if (!Array.isArray(f.relationships)) f.relationships = [];
  if (!Array.isArray(loc.relationships)) loc.relationships = [];
  if (!type) {
    f.relationships = f.relationships.filter((r) => r.to !== locationId);
    loc.relationships = loc.relationships.filter((r) => r.to !== factionId);
    return x;
  }
  if (!EDGE.has(type)) return x;
  const label = EDGE.get(type).label;
  const r = f.relationships.find((y) => y.to === locationId);
  if (r) { r.type = type; r.label = label; } else f.relationships.push({ to: locationId, label, type, strength: 0 });
  const rr = f.relationships.find((y) => y.to === locationId);
  if (HOLD_IDS.includes(hold)) rr.hold = hold; else delete rr.hold;
  if (!loc.relationships.some((y) => y.to === factionId)) loc.relationships.push({ to: factionId, label, type: 'linked', strength: 0 });
  return x;
}

/** A GM change to territory, recorded as an undoable event: a faction
 *  gains, changes or (type '') gives up its edge to a place. */
export function recordTerritoryChange(campaign, { factionId, locationId, type = '', hold = '', note = '', at, turn } = {}) {
  const f = getEntity(campaign, factionId); const loc = getEntity(campaign, locationId);
  if (!f || !loc || f.type !== 'faction' || loc.type !== 'location' || (type && !EDGE.has(type))) return { campaign: clone(campaign), eventId: '' };
  const fname = f.name || 'A faction'; const lname = loc.name || 'a place';
  const title = type ? `${fname} ${EDGE.get(type).label.toLowerCase()} ${lname}` : `${fname} gives up its hold on ${lname}`;
  const r = recordEvent(campaign, {
    title, summary: note, at, turn,
    trigger: { kind: 'gm', summary: title, refs: [factionId, locationId] },
    action: { kind: 'gm', verb: 'territory', actorId: factionId, targetIds: [locationId] },
    actorIds: [factionId], targetRefs: [locationId], locationId, significance: 'minor',
    mutate: (x) => setTerritoryEdgeInPlace(x, factionId, locationId, type, hold),
  });
  return { campaign: r.campaign, eventId: r.eventId };
}

// ---------------------------------------------------------------------------
// Territory in the Faction Turn.

/** Where a Faction Turn action's territory effect lands, and what it does,
 *  or null. Read-only; deterministic (places by name). */
export function territoryEffectFor(campaign, action, band) {
  const eff = action && TERRITORY_EFFECTS[action.family];
  if (!eff || !SUCCESS.includes(band)) return null;
  const actorId = action.factionId;
  const tgt = action.target || {};
  let place = null;
  if (eff.at === 'target') place = tgt.kind === 'location' ? getEntity(campaign, tgt.id) : null;
  else if (eff.at === 'own-turf') place = factionTurf(campaign, actorId)[0] || null;
  else if (eff.at === 'rival-turf' && tgt.id) {
    const theirs = factionTurf(campaign, tgt.id);
    // Prefer a place the actor already has a stake in.
    const mine = new Set(territoryEdges(campaign, { factionId: actorId }).map((e) => e.locationId));
    place = theirs.find((l) => mine.has(l.id)) || theirs[0] || null;
  }
  if (!place) return null;
  const edge = band === 'decisive' && eff.decisiveEdge ? eff.decisiveEdge : (eff.edge || '');
  const othersHold = territoryEdges(campaign, { locationId: place.id }).some((e) => e.factionId !== actorId && EDGE.get(e.type).holds);
  const hold = edge ? (eff.hold === 'disputed' && !othersHold ? 'permanent' : eff.hold || '') : '';
  return { locationId: place.id, locationName: place.name || 'a place', edge, hold, release: !!eff.release, state: { ...(eff.state || {}) } };
}

/** Applies territoryEffectFor's result in place, inside an action mutator.
 *  An edge the actor already holds there more firmly is not downgraded. */
export function applyTerritoryEffectInPlace(x, action, band) {
  const eff = territoryEffectFor(x, action, band);
  if (!eff) return x;
  const cur = territoryEdges(x, { factionId: action.factionId, locationId: eff.locationId })[0];
  if (eff.release && cur && EDGE.get(cur.type).presses) setTerritoryEdgeInPlace(x, action.factionId, eff.locationId, '');
  if (eff.edge && !(cur && EDGE.get(cur.type).holds)) setTerritoryEdgeInPlace(x, action.factionId, eff.locationId, eff.edge, eff.hold);
  shiftLocationStateInPlace(x, eff.locationId, eff.state);
  return x;
}

// ---------------------------------------------------------------------------
// Assets (B4.11): what a faction owns besides places.

/** The Asset and Item entities a faction owns or controls. */
export function factionHoldings(campaign, factionId) {
  const f = getEntity(campaign, factionId);
  if (!f) return [];
  return (f.relationships || []).filter((r) => ['owns', 'controls'].includes(r.type))
    .map((r) => ({ rel: r, e: getEntity(campaign, r.to) }))
    .filter((x) => x.e && ['asset', 'item'].includes(x.e.type))
    .map((x) => ({ id: x.e.id, name: x.e.name || 'Unnamed', type: x.rel.type, kind: entityTypeLabel(x.e.type) }))
    .sort(byName);
}
