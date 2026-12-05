// factionFates.js — a faction's collapse, split or merger (design/Faction-
// baseline.md B4.8.4; FACTION-ROADMAP F5). Each is always critical: it is
// proposed into the Review Queue and only an explicit Accept applies it,
// never Accept all. Each carries its ripple bundle in the same change set,
// so one undo takes the whole thing back:
// - collapse: the faction falls (history kept); allies lose support and a
//   treaty ends; enemies see an opening (a follow-on for the next turn);
//   its turf is left vacant, and its assets and people each get a Hook;
// - split: a splinter faction is created, linked and sharing the history,
//   with some of its grudges; allies and enemies take a stance toward it;
// - merge: one faction absorbs another, whose record stays (merged into);
//   third parties' stances combine; turf, faces and members move over.
//
// Pure and DOM-free: every mutator takes a campaign and returns a new one.

import { getEntity, listEntities, createEntity, addRelationship, listMovingFactions } from './entities.js';
import { normalizeFactionsState } from './factionState.js';
import { factionProfile, stanceOf, changeStanding, setFactionProfile, addFactionMemory } from './factionProfile.js';
import { recordReviewedEvent } from './factionChanges.js';
import { FACTION_FATES } from '../data/factionFates.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const TERRITORY = ['controls', 'owns', 'occupies', 'claims', 'contests', 'influences', 'blockades'];
const nameOf = (c, id) => ((getEntity(c, id) || {}).name || 'a faction');
const others = (c, ids) => listMovingFactions(c).filter((f) => !ids.includes(f.id) && factionProfile(f).lifeStatus === 'active');

function hook(x, eventId, key, fields, at) {
  x.factions.hooks.push({ id: `fhk_${key}_${eventId}`, eventId, type: 'open-thread', summary: '', refs: [], locationId: '', urgency: 'soon', visibility: 'gm', status: 'open', createdAt: at, ...fields });
}

function stateDown(x, id, key) {
  const st = factionProfile(getEntity(x, id)).state;
  return Number.isFinite(st[key]) && st[key] > 1 ? setFactionProfile(x, id, `state.${key}`, st[key] - 1) : x;
}

// ---------------------------------------------------------------------------
// The ripple bundles, as mutators.

function collapseMutator(f, at) {
  return (c, { eventId, turn }) => {
    let x = normalizeFactionsState(c);
    const name = f.name || 'The faction';
    x = setFactionProfile(x, f.id, 'lifeStatus', 'fallen');
    for (const o of others(x, [f.id])) {
      const s = stanceOf(x, o.id, f.id);
      if (s >= 2) {
        x = stateDown(x, o.id, 'stability');
        const edge = (getEntity(x, o.id).relationships || []).find((r) => r.to === f.id);
        if (edge && Array.isArray(edge.ties) && edge.ties.includes('treaty-bound')) edge.ties = edge.ties.filter((t) => t !== 'treaty-bound');
        x = addFactionMemory(x, o.id, { kind: 'defeat', aboutId: f.id, severity: 1, text: `${name} fell; we could not save them`, turn, eventId, id: `mem_${eventId}_${o.id}` });
      }
    }
    x = normalizeFactionsState(x);
    // Turf left vacant, assets up for grabs, people without a faction.
    const me = getEntity(x, f.id);
    const turf = (me.relationships || []).filter((r) => TERRITORY.includes(r.type) && (getEntity(x, r.to) || {}).type === 'location');
    for (const r of turf.slice(0, 4)) {
      hook(x, eventId, `vacant_${r.to}`, { type: 'open-thread', summary: `${nameOf(x, r.to)} is left vacant after ${name}'s fall: who takes it?`, refs: [r.to], locationId: r.to }, at);
    }
    const loc = new Set(turf.map((r) => r.to));
    me.relationships = (me.relationships || []).filter((r) => !loc.has(r.to));
    for (const id of loc) { const l = getEntity(x, id); if (l) l.relationships = (l.relationships || []).filter((r) => r.to !== f.id); }
    const assets = (me.relationships || []).filter((r) => r.type === 'owns').map((r) => getEntity(x, r.to)).filter(Boolean);
    if (assets.length) hook(x, eventId, 'assets', { type: 'complication', summary: `${name}'s holdings (${assets.slice(0, 4).map((a) => a.name || 'something').join(', ')}): captured, transferred or lost?`, refs: assets.map((a) => a.id) }, at);
    const people = listEntities(x, ['npc', 'lifeform']).filter((n) => (n.relationships || []).some((r) => r.to === f.id && r.type === 'member_of') || factionProfile(me).faceIds.includes(n.id));
    for (const n of people.slice(0, 6)) hook(x, eventId, `npc_${n.id}`, { type: 'open-thread', summary: `${n.name || 'Someone'} needs a new affiliation now that ${name} has fallen`, refs: [n.id] }, at);
    return x;
  };
}

function splitMutator(f, splinterName) {
  return (c, { eventId, turn }) => {
    let x = normalizeFactionsState(c);
    const p = factionProfile(f);
    const made = createEntity(x, { type: 'faction', name: splinterName });
    x = made.campaign;
    const s = getEntity(x, made.id);
    Object.assign(s, {
      factionType: p.factionType, motivation: p.motivation, methods: p.methods.slice(), interests: p.interests.slice(),
      behavior: { ...p.behavior, compromise: Math.max(-2, (p.behavior.compromise || 0) - 1) },
      splinterOfId: f.id, lifeStatus: 'active',
      overview: `Broke away from ${f.name || 'its parent faction'}.`,
    });
    x = addRelationship(x, made.id, f.id, 'splinter_of', 'splinter_of');
    // A share of the grudges: the harsher half of its hostile memories.
    const grudges = p.memories.filter((m) => ['grievance', 'betrayal', 'defeat'].includes(m.kind)).sort((a, b) => (b.severity || 1) - (a.severity || 1));
    for (const m of grudges.slice(0, Math.ceil(grudges.length / 2))) x = addFactionMemory(x, made.id, { ...m, id: `mem_${eventId}_${m.id}`, eventId });
    // Bad blood between the two.
    x = changeStanding(x, { fromId: f.id, toId: made.id, delta: -1, reason: 'The schism', source: 'event', eventId, turn, ripple: false });
    x = changeStanding(x, { fromId: made.id, toId: f.id, delta: -1, reason: 'The schism', source: 'event', eventId, turn, ripple: false });
    // Allies choose by ideology; enemies see a weakened target and may court the splinter.
    for (const o of others(x, [f.id, made.id])) {
      const st = stanceOf(x, o.id, f.id);
      if (!st) continue;
      const same = p.ideology && factionProfile(o).ideology === p.ideology;
      const toward = st > 0 ? (same ? -1 : Math.floor(st / 2)) : Math.ceil(st / 2);
      if (toward) x = changeStanding(x, { fromId: o.id, toId: made.id, delta: toward, reason: st > 0 ? `Sides with ${f.name || 'the original'} in the schism` : `Sees a weaker ${f.name || 'rival'}`, source: 'event', eventId, turn, ripple: false });
    }
    x = stateDown(x, f.id, 'cohesion');
    x = stateDown(x, f.id, 'stability');
    x = normalizeFactionsState(x);
    hook(x, eventId, 'divide', { type: 'open-thread', summary: `${f.name || 'The faction'} and ${splinterName}: who keeps which turf and assets?`, refs: [f.id, made.id] }, new Date().toISOString());
    return x;
  };
}

function mergeMutator(a, b) {
  return (c, { eventId, turn }) => {
    let x = normalizeFactionsState(c);
    // Third parties: allies of either average (rounded down), enemies keep the worse.
    for (const o of others(x, [a.id, b.id])) {
      const sa = stanceOf(x, o.id, a.id); const sb = stanceOf(x, o.id, b.id);
      let target = null;
      if (sa >= 1 || sb >= 1) target = Math.floor((sa + sb) / 2);
      else if (sa <= -1 || sb <= -1) target = Math.min(sa, sb);
      if (target !== null && target !== sa) x = changeStanding(x, { fromId: o.id, toId: a.id, delta: target - sa, reason: `${a.name || 'It'} absorbed ${b.name || 'another faction'}`, source: 'event', eventId, turn, ripple: false });
    }
    x = setFactionProfile(x, b.id, 'lifeStatus', 'merged');
    const B = getEntity(x, b.id); const A = getEntity(x, a.id);
    B.mergedIntoId = a.id;
    // Turf, faces and members move over.
    for (const r of (B.relationships || []).filter((y) => TERRITORY.includes(y.type))) {
      if (!(A.relationships || []).some((y) => y.to === r.to)) x = addRelationship(x, a.id, r.to, r.type, r.type);
    }
    const A2 = getEntity(x, a.id); const B2 = getEntity(x, b.id);
    const moved = new Set((B2.relationships || []).filter((y) => TERRITORY.includes(y.type)).map((y) => y.to));
    B2.relationships = (B2.relationships || []).filter((y) => !moved.has(y.to));
    for (const id of moved) { const l = getEntity(x, id); if (l) l.relationships = (l.relationships || []).filter((y) => y.to !== b.id); }
    A2.faceIds = [...new Set([...(factionProfile(A2).faceIds), ...(factionProfile(B2).faceIds)])];
    B2.faceIds = [];
    for (const n of listEntities(x, ['npc', 'lifeform'])) {
      const r = (n.relationships || []).find((y) => y.to === b.id && y.type === 'member_of');
      if (r && !(n.relationships || []).some((y) => y.to === a.id)) { r.to = a.id; }
    }
    x = addRelationship(x, b.id, a.id, 'merged_into', 'merged_into');
    return x;
  };
}

// ---------------------------------------------------------------------------

/** Proposes a fate for a faction. `kind`: collapse, split (optional
 *  `name` for the splinter) or merge (`intoId`: the absorbing faction).
 *  Always critical and always waiting in the Review Queue. Returns
 *  { campaign, eventId }. */
export function proposeFactionFate(campaign, kind, factionId, { name = '', intoId = '', at = new Date().toISOString(), turn, cause = 'gm' } = {}) {
  const f = getEntity(campaign, factionId);
  const def = FACTION_FATES.find((x) => x.id === kind);
  if (!f || f.type !== 'faction' || !def || factionProfile(f).lifeStatus !== 'active') return { campaign: clone(campaign), eventId: '' };
  let mutate; let title; let followOns = []; let refs = [factionId];
  if (kind === 'collapse') {
    title = `${f.name || 'A faction'} collapses`;
    mutate = collapseMutator(f, at);
    followOns = others(campaign, [factionId]).filter((o) => stanceOf(campaign, o.id, factionId) <= -2)
      .map((o) => ({ factionId: o.id, summary: `${o.name || 'A rival'} sees an opening in ${f.name || 'a faction'}'s fall` }));
  } else if (kind === 'split') {
    const splinter = String(name || '').trim() || `${f.name || 'Faction'} Splinter`;
    title = `${f.name || 'A faction'} splits: ${splinter} breaks away`;
    mutate = splitMutator(f, splinter);
  } else {
    const into = getEntity(campaign, intoId);
    if (!into || into.type !== 'faction' || into.id === factionId || factionProfile(into).lifeStatus !== 'active') return { campaign: clone(campaign), eventId: '' };
    title = `${f.name || 'A faction'} merges into ${into.name || 'another faction'}`;
    mutate = mergeMutator(into, f);
    refs = [factionId, intoId];
  }
  const r = recordReviewedEvent(campaign, {
    waits: true, impact: 'critical', at, turn, title, summary: def.help,
    trigger: { kind: cause === 'gm' ? 'gm' : 'faction-turn', summary: title, refs },
    action: { kind: 'fate', verb: `fate-${kind}`, actorId: factionId, targetIds: refs.filter((id) => id !== factionId) },
    actorIds: [factionId], targetRefs: refs, significance: 'major', visibility: 'public',
    explain: { intent: def.help, reasons: [], fingerprint: `fate|${kind}|${factionId}|${intoId}` },
    mutate,
  });
  // Enemies' opportunity waits for the fate to be accepted.
  const ev = r.campaign.factions.events.find((e) => e.id === r.eventId);
  if (ev && followOns.length) ev.followOns = followOns.map((fo) => ({ ...fo, eventId: r.eventId }));
  return { campaign: r.campaign, eventId: r.eventId };
}
