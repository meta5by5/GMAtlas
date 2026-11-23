// factionKnowledge.js — tracking who knows what (design/Faction-baseline.md
// B4.10, SRS 13.3; FACTION-ROADMAP F8). A piece of knowledge is a record in
// `campaign.factions.knowledge`:
//   { id, text, claim, aboutIds[], knownBy[], visibility, eventId, turn, createdAt }
// `claim` keeps the five kinds apart (fact, rumor, belief, suspicion,
// deception). `knownBy` names who holds it: faction ids, 'party', or a PC's
// id. Players see a record only when it is public or player-known, or when
// the party or a PC knows it (and it isn't hidden).
//
// Moves spread knowledge without the GM's help: a successful Investigate or
// Observe teaches the actor the oldest thing about its target it didn't
// know; a successful Expose makes the oldest thing it knows about its
// target public. Both happen inside the move's change set, so they are
// previewed and undoable with it.
//
// Pure and DOM-free: every mutator takes a campaign and returns a new one.

import { getEntity } from './entities.js';
import { normalizeFactionsState, factionsState } from './factionState.js';
import { currentFactionTurn } from './factionProfile.js';
import { listPartyMembers } from './party.js';
import { CLAIM_KINDS } from '../data/factionHooks.js';
import { VISIBILITY_STATES, PLAYER_VISIBLE_STATES } from '../data/factionRelations.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const CLAIM_IDS = CLAIM_KINDS.map((k) => k.id);
const VIS_IDS = VISIBILITY_STATES.map((v) => v.id);

function cleanIds(list) {
  return [...new Set((Array.isArray(list) ? list : []).map(String).filter(Boolean))];
}

/** Builds one knowledge record, every field filled. */
export function makeKnowledge(fields = {}, at = new Date().toISOString()) {
  return {
    id: fields.id || `fkn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    text: String(fields.text || '').slice(0, 2000),
    claim: CLAIM_IDS.includes(fields.claim) ? fields.claim : 'fact',
    aboutIds: cleanIds(fields.aboutIds),
    knownBy: cleanIds(fields.knownBy),
    visibility: VIS_IDS.includes(fields.visibility) ? fields.visibility : 'gm',
    eventId: String(fields.eventId || ''),
    turn: Number.isFinite(Number(fields.turn)) ? Number(fields.turn) : 0,
    createdAt: fields.createdAt || at,
  };
}

/** Whether players may see a record (Player View, the wiki). */
export function isPlayerKnown(campaign, k) {
  if (!k || k.visibility === 'hidden') return false;
  if (PLAYER_VISIBLE_STATES.includes(k.visibility)) return true;
  if ((k.knownBy || []).includes('party')) return true;
  const pcs = new Set(listPartyMembers(campaign).map((p) => p.id));
  return (k.knownBy || []).some((id) => pcs.has(id));
}

/** Knowledge records, oldest first. Filters: aboutId (the record is about
 *  it), knownBy (it knows the record), playerView (players may see it). */
export function knowledgeList(campaign, { aboutId = '', knownBy = '', playerView = false } = {}) {
  return factionsState(campaign).knowledge
    .filter((k) => !aboutId || (k.aboutIds || []).includes(aboutId))
    .filter((k) => !knownBy || (k.knownBy || []).includes(knownBy))
    .filter((k) => !playerView || isPlayerKnown(campaign, k));
}

/** Adds a record. Text is required. Returns { campaign, id }. */
export function addKnowledge(campaign, fields = {}, at) {
  const next = normalizeFactionsState(clone(campaign));
  const text = String(fields.text || '').trim();
  if (!text) return { campaign: next, id: '' };
  const k = makeKnowledge({ turn: currentFactionTurn(next), ...fields, text }, at);
  next.factions.knowledge.push(k);
  return { campaign: next, id: k.id };
}

/** Changes one field: text, claim, visibility, aboutIds or knownBy. */
export function updateKnowledge(campaign, id, key, value) {
  const next = normalizeFactionsState(clone(campaign));
  const k = next.factions.knowledge.find((x) => x.id === id);
  if (!k) return next;
  if (key === 'text') { const s = String(value || '').trim(); if (s) k.text = s.slice(0, 2000); }
  else if (key === 'claim') { if (CLAIM_IDS.includes(value)) k.claim = value; }
  else if (key === 'visibility') { if (VIS_IDS.includes(value)) k.visibility = value; }
  else if (key === 'aboutIds' || key === 'knownBy') k[key] = cleanIds(value);
  return next;
}

/** Adds (or with knows=false removes) one knower. */
export function setKnower(campaign, id, knowerId, knows = true) {
  const next = normalizeFactionsState(clone(campaign));
  const k = next.factions.knowledge.find((x) => x.id === id);
  if (!k || !knowerId) return next;
  const set = new Set(k.knownBy || []);
  if (knows) set.add(String(knowerId)); else set.delete(String(knowerId));
  k.knownBy = [...set];
  return next;
}

export function removeKnowledge(campaign, id) {
  const next = normalizeFactionsState(clone(campaign));
  next.factions.knowledge = next.factions.knowledge.filter((k) => k.id !== id);
  return next;
}

/** The names of who knows a record ('the party' for 'party'). */
export function knowerNames(campaign, k) {
  return (k.knownBy || []).map((id) => (id === 'party' ? 'the party' : (getEntity(campaign, id) || {}).name || '')).filter(Boolean);
}

/** In place, inside a move's mutator: `factionId` learns the oldest record
 *  about `aboutId` it didn't know. Returns the learned id, or ''. */
export function learnKnowledgeInPlace(x, factionId, aboutId) {
  const list = x.factions && Array.isArray(x.factions.knowledge) ? x.factions.knowledge : [];
  const k = list.find((r) => (r.aboutIds || []).includes(aboutId) && !(r.knownBy || []).includes(factionId) && r.visibility !== 'public');
  if (!k) return '';
  k.knownBy = [...(k.knownBy || []), factionId];
  if (k.visibility === 'gm') k.visibility = 'faction';
  return k.id;
}

/** In place: `factionId` makes public the oldest record it knows about
 *  `aboutId` that isn't public yet; the party learns it too. Returns the
 *  record's id, or ''. */
export function spreadKnowledgeInPlace(x, factionId, aboutId) {
  const list = x.factions && Array.isArray(x.factions.knowledge) ? x.factions.knowledge : [];
  const k = list.find((r) => (r.aboutIds || []).includes(aboutId) && (r.knownBy || []).includes(factionId) && r.visibility !== 'public' && r.visibility !== 'hidden');
  if (!k) return '';
  k.visibility = 'public';
  if (!(k.knownBy || []).includes('party')) k.knownBy = [...(k.knownBy || []), 'party'];
  return k.id;
}
