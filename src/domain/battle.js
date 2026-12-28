// battle.js — an Encounter's Battle Conditions and Battle Results, and the
// combat modifiers they add up to (direct request, 2026-12-25). Pure.
//
// Battle Conditions collects, as plain text rows, everything that changes
// how the fight goes: the enemies' traits, the place, the weather, any
// situational rule. Battle Results collects how it ended: rewards,
// injuries, loot, a Friend won. Each row is free text the GM can edit; the
// modifiers in it (domain/modifiers.js) are read back out, so the list can
// be worked by hand and also feeds the Combat Tracker's dice.
//
// A row: {id, text, side, source, sourceRef}. `side` says whom it helps or
// hinders in a roll: 'party', 'enemy' or 'both'. `source` says where it
// came from ('trait', 'background', 'place', 'glossary', 'manual'), and
// `sourceRef` stops the same thing being gathered twice.
//
// An NPC's own traits (entity.traits, plus a Bestiary "Traits" field) and
// background details (entity.backgroundDetails) also carry modifiers that
// apply to that figure wherever it fights (entityModifiers).

import { getEntity, updateEntity } from './entities.js';
import { parseModifiers, sumModifiers, glossaryLookup } from './modifiers.js';
import { hasCharacterTag } from './statblocks.js';
import { addPartyFriend } from './party.js';
import { findFiveLeaguesBackground } from '../data/fiveLeaguesCharacter.js';

export const BATTLE_LISTS = { conditions: 'battleConditions', results: 'battleResults' };
export const BATTLE_SIDES = [
  { key: 'enemy', label: 'Enemy' },
  { key: 'party', label: 'Party' },
  { key: 'both', label: 'Both' },
];
export const BATTLE_RESULT_KINDS = [
  { key: 'reward', label: 'Reward' },
  { key: 'injury', label: 'Injury' },
  { key: 'loot', label: 'Loot' },
  { key: 'friend', label: 'Friend' },
  { key: 'other', label: 'Other' },
];

const newId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fieldOf = (list) => BATTLE_LISTS[list] || BATTLE_LISTS.conditions;

/** The rows of an Encounter's list ('conditions' or 'results'). */
export function battleRows(campaign, encId, list = 'conditions') {
  const enc = getEntity(campaign, encId);
  return ((enc && enc[fieldOf(list)]) || []).filter((r) => r && r.id);
}

/** Adds a row. A row with a `sourceRef` already on the list is not added
 *  again. */
export function addBattleRow(campaign, encId, list, { text = '', side = 'both', source = 'manual', sourceRef = '', kind = '', entityId = '' } = {}) {
  const enc = getEntity(campaign, encId);
  if (!enc) return campaign;
  const field = fieldOf(list);
  const rows = (enc[field] || []).slice();
  if (sourceRef && rows.some((r) => r.sourceRef === sourceRef)) return campaign;
  const row = { id: newId('bt_'), text: String(text), side: BATTLE_SIDES.some((s) => s.key === side) ? side : 'both', source, sourceRef };
  if (list === 'results') { row.kind = BATTLE_RESULT_KINDS.some((k) => k.key === kind) ? kind : 'other'; if (entityId) row.entityId = entityId; }
  rows.push(row);
  return updateEntity(campaign, encId, { [field]: rows });
}

export function updateBattleRow(campaign, encId, list, rowId, patch = {}) {
  const enc = getEntity(campaign, encId);
  if (!enc) return campaign;
  const field = fieldOf(list);
  const rows = (enc[field] || []).map((r) => {
    if (r.id !== rowId) return r;
    const next = { ...r };
    if (patch.text !== undefined) next.text = String(patch.text);
    if (patch.side !== undefined && BATTLE_SIDES.some((s) => s.key === patch.side)) next.side = patch.side;
    if (patch.kind !== undefined && BATTLE_RESULT_KINDS.some((k) => k.key === patch.kind)) next.kind = patch.kind;
    return next;
  });
  return updateEntity(campaign, encId, { [field]: rows });
}

export function removeBattleRow(campaign, encId, list, rowId) {
  const enc = getEntity(campaign, encId);
  if (!enc) return campaign;
  const field = fieldOf(list);
  return updateEntity(campaign, encId, { [field]: (enc[field] || []).filter((r) => r.id !== rowId) });
}

// --- An NPC's traits and background details ------------------------------

/** An entity's traits: its own list, then a Bestiary statblock's Traits
 *  field ("Undead, Counter Attack"), each named once. */
export function entityTraits(entity) {
  const out = [];
  const add = (t) => { const s = String(t || '').trim(); if (s && !out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s); };
  for (const t of (entity && entity.traits) || []) add(t);
  for (const g of (entity && entity.statblocks) || []) {
    for (const f of (g && g.fields) || []) {
      if (!/^(traits?|special rules?|abilities)$/i.test(String(f.key || ''))) continue;
      String(f.value || '').split(/[,;\n]/).forEach(add);
    }
  }
  return out;
}

export function setEntityTraits(campaign, entityId, traits) {
  const list = (traits || []).map((t) => String(t).trim()).filter(Boolean);
  return updateEntity(campaign, entityId, { traits: [...new Set(list)] });
}

/** An entity's background details: [{id, label, text, tableId, bookId}],
 *  one per background table it rolled on (Capabilities, Mentality, ...). */
export function backgroundDetails(entity) {
  return ((entity && entity.backgroundDetails) || []).filter((d) => d && d.id);
}

/** A character's background, by name: a Five Leagues pick's label, else
 *  the free-text background ('' for none). */
export function backgroundLabel(entity) {
  if (!entity) return '';
  if (entity.fiveLeaguesBackground) return (findFiveLeaguesBackground(entity.fiveLeaguesBackground) || {}).label || '';
  return String(entity.background || '');
}

/** The rulebook character tables for the entity's background: those
 *  titled '<Background> background ...'. */
export function backgroundTablesFor(entity, tables) {
  const label = backgroundLabel(entity).toLowerCase();
  if (!label) return [];
  return (tables || []).filter((t) => t && t.category === 'character' && String(t.title || '').toLowerCase().startsWith(label + ' background'));
}

/** A table's title without its book prefix ('Frontier background: Skills' gives 'Skills'). */
export function tableShortLabel(table) {
  return String((table && table.title) || '').replace(/^.*?:\s*/, '');
}

export function setBackgroundDetail(campaign, entityId, { id = '', label = '', text = '', tableId = '', bookId = '' } = {}) {
  const e = getEntity(campaign, entityId);
  if (!e) return campaign;
  const list = backgroundDetails(e).slice();
  const at = list.findIndex((d) => (id && d.id === id) || (!id && label && d.label === label));
  const row = { ...(at >= 0 ? list[at] : { id: newId('bg_') }), label: String(label || (at >= 0 ? list[at].label : '')), text: String(text), tableId, bookId };
  if (at >= 0) list[at] = row; else list.push(row);
  return updateEntity(campaign, entityId, { backgroundDetails: list });
}

export function removeBackgroundDetail(campaign, entityId, id) {
  const e = getEntity(campaign, entityId);
  if (!e) return campaign;
  return updateEntity(campaign, entityId, { backgroundDetails: backgroundDetails(e).filter((d) => d.id !== id) });
}

/** The modifiers an entity carries into every fight: each trait's (its
 *  glossary text, else the trait as written) and each background detail's,
 *  as [{...modifier, from}]. */
export function entityModifiers(entity, glossary = []) {
  const out = [];
  for (const t of entityTraits(entity)) {
    const g = glossaryLookup(glossary, t);
    for (const m of parseModifiers(g ? g.text : t)) out.push({ ...m, from: `Trait: ${t}` });
  }
  for (const d of backgroundDetails(entity)) {
    for (const m of parseModifiers(d.text)) out.push({ ...m, from: `${d.label || 'Background'}: ${d.text}` });
  }
  return out;
}

// --- Gathering and adding up ----------------------------------------------

/** The rows Battle Conditions would gather for an Encounter: each enemy's
 *  traits, each party member's background details, and the place's notes.
 *  `cast` is {antagonistIds, protagonistIds, locationIds} (the Encounter's
 *  scene), `glossary` fills in each trait's rule text. */
export function suggestedBattleConditions(campaign, cast = {}, glossary = []) {
  const rows = [];
  for (const id of cast.antagonistIds || []) {
    const e = getEntity(campaign, id);
    if (!e) continue;
    for (const t of entityTraits(e)) {
      const g = glossaryLookup(glossary, t);
      rows.push({ text: `${e.name || 'Enemy'}: ${t}${g ? ` (${g.text})` : ''}`, side: 'enemy', source: 'trait', sourceRef: `trait:${e.id}:${t.toLowerCase()}` });
    }
  }
  for (const id of cast.protagonistIds || []) {
    const e = getEntity(campaign, id);
    if (!e) continue;
    for (const t of entityTraits(e)) {
      const g = glossaryLookup(glossary, t);
      rows.push({ text: `${e.name || 'Ally'}: ${t}${g ? ` (${g.text})` : ''}`, side: 'party', source: 'trait', sourceRef: `trait:${e.id}:${t.toLowerCase()}` });
    }
    for (const d of backgroundDetails(e)) {
      if (!parseModifiers(d.text).some((m) => ['hit', 'melee', 'damage', 'armor', 'initiative', 'morale', 'injury'].includes(m.stat))) continue;
      rows.push({ text: `${e.name || 'Ally'}: ${d.label}: ${d.text}`, side: 'party', source: 'background', sourceRef: `bg:${e.id}:${d.id}` });
    }
  }
  for (const id of cast.locationIds || []) {
    const e = getEntity(campaign, id);
    if (!e) continue;
    for (const key of ['battleEnvironment', 'environment', 'hazards', 'terrain', 'weather']) {
      if (e[key]) rows.push({ text: `${e.name || 'Place'}: ${e[key]}`, side: 'both', source: 'place', sourceRef: `place:${e.id}:${key}` });
    }
  }
  return rows;
}

/** Adds the suggested rows not already on the list. */
export function gatherBattleConditions(campaign, encId, cast, glossary) {
  let next = campaign;
  for (const r of suggestedBattleConditions(campaign, cast, glossary)) next = addBattleRow(next, encId, 'conditions', r);
  return next;
}

/** The modifiers on an Encounter's Battle Conditions, by side: {party: [...],
 *  enemy: [...]}, a 'both' row counted on each. Each modifier keeps the row
 *  it came from (`from`). */
export function battleModifiers(campaign, encId) {
  const out = { party: [], enemy: [] };
  for (const r of battleRows(campaign, encId, 'conditions')) {
    for (const m of parseModifiers(r.text)) {
      const mod = { ...m, from: r.text };
      if (r.side === 'party' || r.side === 'both') out.party.push(mod);
      if (r.side === 'enemy' || r.side === 'both') out.enemy.push(mod);
    }
  }
  return out;
}

/** The side a figure fights on: a party member is 'party', anyone else
 *  'enemy'. */
export function figureSide(entity) {
  return entity && hasCharacterTag(entity) ? 'party' : 'enemy';
}

/** The modifiers a figure rolls with in an Encounter: its own (traits,
 *  background) and its side's Battle Conditions, added up by stat, with
 *  `notes` listing each one for the roll card. */
export function figureCombatModifiers(campaign, encId, entity, glossary = []) {
  const own = entityModifiers(entity, glossary);
  const side = figureSide(entity);
  // Rows gathered from one figure's traits or background belong to that
  // figure, already counted in `own`; the rest apply to the whole side.
  const perFigure = new Set(battleRows(campaign, encId, 'conditions').filter((r) => /^(trait|bg):/.test(r.sourceRef || '')).map((r) => r.text));
  const cond = encId ? battleModifiers(campaign, encId)[side].filter((m) => !perFigure.has(m.from)) : [];
  // A permanent stat change (a background's "Combat Skill increase") is
  // already on the character sheet, so it is not added to the dice.
  const all = [...own, ...cond].filter((m) => !m.permanent);
  const sums = sumModifiers(all);
  return { side, sums, notes: all.filter((m) => !m.dice).map((m) => ({ stat: m.stat, value: m.value, from: m.from })) };
}

/** Awards a Battle Results "Friend" row to the Party's Friends. */
export function awardBattleFriend(campaign, encId, rowId) {
  const row = battleRows(campaign, encId, 'results').find((r) => r.id === rowId);
  if (!row) return campaign;
  const name = String(row.text || '').replace(/^friend:\s*/i, '').trim();
  return addPartyFriend(campaign, { name, entityId: row.entityId || '', encounterId: encId, note: '' });
}
