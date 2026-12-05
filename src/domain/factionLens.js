// factionLens.js — the Graph's Factions lens and its health check
// (design/FACTION-ROADMAP.md U6, F7). The lens draws factions with their
// faces and turf; a faction-to-faction edge shows the stance (its style)
// and how strongly it is felt (its weight). The health check lists what a
// faction web is missing, each with a fix-it action the UI wires to an
// existing control. Pure and DOM-free; nothing here changes the campaign.

import { getEntity, listEntities, listMovingFactions } from './entities.js';
import { factionProfile, standing, factionObjectives } from './factionProfile.js';
import { territoryEdges } from './territory.js';

const TURF = ['controls', 'owns', 'occupies', 'claims', 'contests', 'protects', 'influences', 'blockades'];
/** An edge whose last change is this many faction turns old is stale. */
export const LENS_STALE_TURNS = 6;

function stanceKind(v) { return v <= -1 ? 'hostile' : v >= 1 ? 'friendly' : 'neutral'; }

/** { nodes, edges } for the Factions lens. Nodes: living and fallen
 *  factions (fallen ones marked), their faces and their turf. Edges:
 *  faction↔faction with `stance` (the colder of the two directions),
 *  `kind` (hostile/friendly/neutral) and `weight` 1–3 (how strongly it is
 *  felt); faction→face (`face`) and faction→place (`turf`, its type). */
export function factionLensGraph(campaign) {
  const factions = listEntities(campaign, ['faction']);
  const nodes = new Map();
  const add = (e, role) => { if (e && !nodes.has(e.id)) nodes.set(e.id, { id: e.id, name: e.name || 'Unnamed', type: e.type, role, degree: 0 }); };
  for (const f of factions) {
    add(f, 'faction');
    const n = nodes.get(f.id);
    n.lifeStatus = factionProfile(f).lifeStatus;
  }
  const edges = [];
  const bump = (id) => { const n = nodes.get(id); if (n) n.degree += 1; };
  for (let i = 0; i < factions.length; i += 1) {
    for (let j = i + 1; j < factions.length; j += 1) {
      const a = factions[i]; const b = factions[j];
      const ab = standing(campaign, a.id, b.id).value; const ba = standing(campaign, b.id, a.id).value;
      const linked = (a.relationships || []).some((r) => r.to === b.id) || (b.relationships || []).some((r) => r.to === a.id);
      if (!ab && !ba && !linked) continue;
      const cold = Math.min(ab, ba);
      const stance = cold < 0 ? cold : Math.max(ab, ba);
      edges.push({ a: a.id, b: b.id, kind: stanceKind(stance), stance, weight: Math.max(1, Math.min(3, Math.max(Math.abs(ab), Math.abs(ba)))), label: '' });
      bump(a.id); bump(b.id);
    }
  }
  for (const f of factions) {
    for (const id of factionProfile(f).faceIds) {
      const npc = getEntity(campaign, id);
      if (!npc) continue;
      add(npc, 'face');
      edges.push({ a: f.id, b: npc.id, kind: 'face', weight: 1, label: 'face' });
      bump(f.id); bump(npc.id);
    }
    for (const r of f.relationships || []) {
      if (!TURF.includes(r.type)) continue;
      const loc = getEntity(campaign, r.to);
      if (!loc || loc.type !== 'location') continue;
      add(loc, 'turf');
      edges.push({ a: f.id, b: loc.id, kind: 'turf', weight: 1, label: r.type });
      bump(f.id); bump(loc.id);
    }
  }
  return { nodes: [...nodes.values()], edges };
}

/** What the faction web is missing (R16, SRS 10.4), each with a fix:
 *  { kind, factionId, text, fix: { action, id, label } }. `action` is one of
 *  'faces', 'territory', 'web', 'objective', 'open' — the UI maps each to
 *  an existing control. Fallen and merged factions are left out. */
export function factionHealthCheck(campaign) {
  const out = [];
  const living = listMovingFactions(campaign).filter((f) => factionProfile(f).lifeStatus === 'active');
  const turn = Number((campaign.factions && campaign.factions.lastProcessed && campaign.factions.lastProcessed.turn) || 0);
  const ledger = (campaign.factions && Array.isArray(campaign.factions.ledger)) ? campaign.factions.ledger : [];
  for (const f of living) {
    const p = factionProfile(f);
    const name = f.name || 'A faction';
    const others = living.filter((o) => o.id !== f.id);
    const tied = others.some((o) => standing(campaign, f.id, o.id).value || standing(campaign, o.id, f.id).value
      || (f.relationships || []).some((r) => r.to === o.id));
    if (others.length && !tied) out.push({ kind: 'isolated', factionId: f.id, text: `${name} has no tie to any other faction`, fix: { action: 'web', id: f.id, label: 'Set a stance in the Web' } });
    if (!p.faceIds.some((id) => getEntity(campaign, id))) out.push({ kind: 'no-face', factionId: f.id, text: `${name} has no face the party can meet`, fix: { action: 'faces', id: f.id, label: 'Add a face' } });
    if (!territoryEdges(campaign, { factionId: f.id }).length) out.push({ kind: 'no-turf', factionId: f.id, text: `${name} holds and claims no place`, fix: { action: 'territory', id: f.id, label: 'Give it a place' } });
    if (!factionObjectives(campaign, f.id).some((o) => o.status === 'active')) out.push({ kind: 'no-objective', factionId: f.id, text: `${name} has no plan in motion`, fix: { action: 'objective', id: f.id, label: 'Add an objective' } });
    // Stale: a relationship to a faction that has fallen or merged, or a
    // strong stance nobody has touched in LENS_STALE_TURNS turns.
    for (const r of f.relationships || []) {
      const o = getEntity(campaign, r.to);
      if (o && o.type === 'faction' && factionProfile(o).lifeStatus !== 'active') {
        out.push({ kind: 'stale-edge', factionId: f.id, text: `${name} still has a ${String(r.type || 'link').replace('_', ' ')} link to ${o.name || 'a faction'}, which has ${factionProfile(o).lifeStatus === 'merged' ? 'merged away' : 'fallen'}`, fix: { action: 'open', id: f.id, label: 'Open its record' } });
      }
    }
    for (const o of others) {
      const v = standing(campaign, f.id, o.id).value;
      if (Math.abs(v) < 2) continue;
      const last = ledger.filter((l) => l.fromId === f.id && l.toId === o.id).reduce((m, l) => Math.max(m, Number(l.turn) || 0), 0);
      if (turn - last >= LENS_STALE_TURNS) out.push({ kind: 'stale-edge', factionId: f.id, text: `${name}’s stance toward ${o.name || 'a faction'} (${v > 0 ? '+' : ''}${v}) hasn’t moved in ${turn - last} turns`, fix: { action: 'web', id: f.id, label: 'Review it in the Web' } });
    }
  }
  return out;
}
