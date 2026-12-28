// modifiers.js — the modifiers a piece of rules text gives (direct request,
// 2026-12-25: "everything in the rulebooks that act as modifiers for
// attributes, combat modifiers, encounter conditions and outcomes"). Pure.
//
// parseModifiers reads plain text — a rulebook table row, an enemy trait,
// a line of an Encounter's Battle Conditions — and returns each "+1 to Hit",
// "-1 Combat Skill", "+2 Will", "+1D6 credits" it finds as
// {stat, value, dice, text}. `stat` is one of MODIFIER_STATS' keys, so the
// same words in different books land on the same stat. buildGlossary turns
// a book's tables (domain/rulebookTables.js) into glossary entries, and
// sumModifiers adds a list of them up for the dice roller.

import { rowRange } from './rulebookTables.js';

/** The stats a modifier can name, with the words each book uses for it.
 *  `roll` marks the ones the Combat Tracker adds to its dice. */
export const MODIFIER_STATS = [
  { key: 'hit', label: 'To Hit', words: ['to hit', 'to-hit', 'hit rolls?', 'shooting', 'shots?', 'ranged attacks?', 'ranged combat'], roll: true, group: 'combat' },
  { key: 'melee', label: 'Melee', words: ['brawling', 'brawl', 'melee', 'melee combat', 'melee exchanges?'], roll: true, group: 'combat' },
  { key: 'combat', label: 'Combat Skill', words: ['combat skill', 'combat'], roll: true, group: 'combat' },
  { key: 'damage', label: 'Damage', words: ['damage', 'damage rolls?', 'to overcome armor', 'overcome armor'], roll: true, group: 'combat' },
  { key: 'armor', label: 'Armor', words: ['armou?r', 'armou?r saves?', 'saving throws?', 'saves?'], roll: true, group: 'combat' },
  { key: 'toughness', label: 'Toughness', words: ['toughness'], roll: true, group: 'combat' },
  { key: 'initiative', label: 'Initiative', words: ['seize the initiative', 'initiative'], group: 'encounter' },
  { key: 'morale', label: 'Morale', words: ['morale', 'morale checks?', 'panic', 'bail'], group: 'encounter' },
  { key: 'enemies', label: 'Enemy numbers', words: ['enemy numbers', 'enemies', 'enemy figures?', 'number of enemies'], group: 'encounter' },
  { key: 'reactions', label: 'Reactions', words: ['reactions?'], group: 'attribute' },
  { key: 'speed', label: 'Speed', words: ['speed', 'movement', 'move'], group: 'attribute' },
  { key: 'agility', label: 'Agility', words: ['agility'], group: 'attribute' },
  { key: 'savvy', label: 'Savvy', words: ['savvy'], group: 'attribute' },
  { key: 'will', label: 'Will', words: ['will'], group: 'attribute' },
  { key: 'luck', label: 'Luck', words: ['luck'], group: 'attribute' },
  { key: 'xp', label: 'XP', words: ['xp', 'experience points?', 'experience'], group: 'attribute' },
  { key: 'injury', label: 'Injury roll', words: ['injury rolls?', 'injury table', 'post-game injur(?:y|ies)', 'injur(?:y|ies)', 'casualty rolls?'], group: 'outcome' },
  { key: 'loot', label: 'Loot', words: ['loot rolls?', 'loot', 'treasure rolls?', 'treasure'], group: 'outcome' },
  { key: 'credits', label: 'Credits', words: ['credits?'], group: 'outcome' },
  { key: 'gold', label: 'Gold Marks', words: ['gold marks?', 'gold'], group: 'outcome' },
  { key: 'storyPoints', label: 'Story Points', words: ['story points?'], group: 'outcome' },
  { key: 'adventurePoints', label: 'Adventure Points', words: ['adventure points?'], group: 'outcome' },
  { key: 'rations', label: 'Rations', words: ['rations?'], group: 'outcome' },
  { key: 'rumors', label: 'Rumors', words: ['rumou?rs?'], group: 'outcome' },
  { key: 'research', label: 'Research Points', words: ['research points?', 'rp'], group: 'outcome' },
  { key: 'buildPoints', label: 'Build Points', words: ['build points?', 'bp'], group: 'outcome' },
  { key: 'colonyMorale', label: 'Colony Morale', words: ['colony morale'], group: 'outcome' },
  { key: 'integrity', label: 'Colony Integrity', words: ['colony integrity', 'integrity'], group: 'outcome' },
];

export const MODIFIER_STAT_LABEL = Object.fromEntries(MODIFIER_STATS.map((s) => [s.key, s.label]));
export const ROLL_STATS = MODIFIER_STATS.filter((s) => s.roll).map((s) => s.key);

// Longest words first, so "combat skill" wins over "combat" and "colony
// morale" over "morale".
const WORD_INDEX = MODIFIER_STATS
  .flatMap((s) => s.words.map((w) => ({ key: s.key, w, re: new RegExp('^(?:' + w + ')$', 'i') })))
  .sort((a, b) => b.w.replace(/[^a-z ]/g, '').length - a.w.replace(/[^a-z ]/g, '').length);
const WORDS_RE = WORD_INDEX.map((x) => x.w).join('|');
const SIGN = '[+\\-−–]';
const AMOUNT = `(${SIGN})\\s?(\\d+(?:d\\d+)?(?:\\s?[+\\-]\\s?\\d+)?|d\\d+)`;
// "+1 to Hit", "+1 Combat Skill", "-1 to all Brawling rolls", "+1D6 credits"
// Up to five plain words may sit between the amount and the stat ("-5 when
// rolling for post-game injuries"), never a sentence break.
const BEFORE_RE = new RegExp(`${AMOUNT}(?:\\s+[a-z'-]+){0,5}?\\s+(${WORDS_RE})\\b`, 'gi');
const BEFORE_TIGHT_RE = new RegExp(`${AMOUNT}\\s*(${WORDS_RE})\\b`, 'gi');
// "Combat Skill +1", "Toughness -1", "Armor 5+" is not a modifier.
const AFTER_RE = new RegExp(`\\b(${WORDS_RE})\\s*(?:of\\s+|by\\s+|is\\s+|at\\s+)?${AMOUNT}(?![+\\d])`, 'gi');
// "Agility increase", "+1 to Speed" are covered above; "Combat Skill increase"
// (5LFB backgrounds) is a +1.
const INCREASE_RE = new RegExp(`\\b(${WORDS_RE})(?:\\s+and\\s+(${WORDS_RE}))?\\s+(increase|decrease|reduction)\\b`, 'gi');

function statFor(word) {
  const w = String(word || '').toLowerCase();
  const hit = WORD_INDEX.find((x) => x.re.test(w));
  return hit ? hit.key : null;
}

function amountOf(sign, raw) {
  const neg = sign !== '+';
  const s = String(raw || '').replace(/\s+/g, '').toLowerCase();
  if (/d/.test(s)) return { value: 0, dice: (neg ? '-' : '+') + s };
  const n = Number(s);
  return Number.isFinite(n) ? { value: neg ? -n : n, dice: '' } : null;
}

/** Every modifier in a piece of text, in the order they appear. */
export function parseModifiers(text) {
  const src = String(text || '').replace(/[−–]/g, '-');
  const found = [];
  const add = (index, stat, amount, snippet, permanent = false) => {
    if (!stat || !amount) return;
    if (found.some((f) => f.index === index || (f.stat === stat && Math.abs(f.index - index) < 4))) return;
    const m = { index, stat, value: amount.value, dice: amount.dice, text: snippet.trim() };
    // "Combat Skill increase" changes the character sheet for good; it is
    // not added again at roll time.
    if (permanent) m.permanent = true;
    found.push(m);
  };
  for (const m of src.matchAll(BEFORE_TIGHT_RE)) add(m.index, statFor(m[3]), amountOf(m[1], m[2]), m[0]);
  for (const m of src.matchAll(BEFORE_RE)) add(m.index, statFor(m[3]), amountOf(m[1], m[2]), m[0]);
  for (const m of src.matchAll(AFTER_RE)) add(m.index, statFor(m[1]), amountOf(m[2], m[3]), m[0]);
  for (const m of src.matchAll(INCREASE_RE)) {
    const v = /increase/i.test(m[3]) ? 1 : -1;
    add(m.index, statFor(m[1]), { value: v, dice: '' }, m[0], true);
    if (m[2]) add(m.index + 1, statFor(m[2]), { value: v, dice: '' }, m[0], true);
  }
  return found.sort((a, b) => a.index - b.index).map(({ index, ...rest }) => rest);
}

/** A modifier as a short badge: "+1 To Hit", "-1D6 Credits". */
export function formatModifier(m) {
  if (!m) return '';
  const amount = m.dice ? m.dice.toUpperCase() : `${m.value > 0 ? '+' : ''}${m.value}`;
  return `${amount} ${MODIFIER_STAT_LABEL[m.stat] || m.stat}`;
}

/** Adds up a list of modifiers, by stat: {hit: 1, armor: -1, ...}. Dice
 *  amounts are kept apart ({dice: {credits: ['+1d6']}}), not added. */
export function sumModifiers(mods) {
  const out = { dice: {} };
  for (const m of mods || []) {
    if (!m || !m.stat) continue;
    if (m.dice) { (out.dice[m.stat] = out.dice[m.stat] || []).push(m.dice); continue; }
    out[m.stat] = (out[m.stat] || 0) + (Number(m.value) || 0);
  }
  return out;
}

// --- Glossary ---------------------------------------------------------------

const CATEGORY_RULES = [
  { key: 'injury', label: 'Injuries', re: /injur|casualt|wound|sick bay|recovery|death|bot injury/i },
  { key: 'reward', label: 'Rewards & loot', re: /loot|reward|treasure|gold|credits|pay|salvage|trade|market|items?\b|gear|weapon|artifact|find/i },
  { key: 'character', label: 'Characters & backgrounds', re: /background|motivation|class\b|origin|capabilit|mentality|possession|training|prior experience|notable event|career|crew type|follower|avatar|species|skills? table|advancement/i },
  { key: 'encounter', label: 'Encounters & enemies', re: /encounter|enemy|enemies|foe|threat|hostile|deployment|objective|mission|battle|battlefield|terrain|condition|notable sight|rival|reaction|ambush|site|monster|lifeform|aberration|unique|special attack|ploy|ai variation/i },
  { key: 'campaign', label: 'Campaign & events', re: /event|campaign|travel|world|town|camp|settlement|news|trend|patron|quest|rumor|story|colony|morale incident|expedition|upkeep|hunting|connections|gambling/i },
];
export const GLOSSARY_CATEGORIES = [...CATEGORY_RULES.map(({ key, label }) => ({ key, label })), { key: 'other', label: 'Other' }];

/** Which part of play a table belongs to: its title first, then the
 *  book's chapter name. */
export function tableCategory(table) {
  const t = String((table && table.title) || '');
  const s = String((table && table.sectionLabel) || '');
  for (const r of CATEGORY_RULES) if (r.re.test(t)) return r.key;
  if (/encounter|the enemy|battle|mission|scenario|adventure/i.test(s)) return 'encounter';
  if (/resolution|post-battle|aftermath/i.test(s)) return 'injury';
  if (/character/i.test(s)) return 'character';
  if (/rules|combat/i.test(s)) return 'encounter';
  return 'campaign';
}

/** A table row's term: its first words, before the result's own text
 *  ("Gruesome fate Dead, and..." -> "Gruesome fate"). */
export function rowTerm(text) {
  const s = String(text || '').trim();
  const words = s.split(/\s+/);
  // The term ends where the result starts: a number or sign, a bracket, a
  // colon or dash, or a capital word after a lowercase one ("Gruesome fate
  // Dead, ..."), not after a joining word ("Agility and Speed increase").
  let n = words.length;
  for (let i = 1; i < words.length; i++) {
    const w = words[i]; const prev = words[i - 1];
    if (/^[+\-−]?\d|^\(|^[–—-]$/.test(w) || /[:–—]$/.test(prev)) { n = i; break; }
    if (/^[A-Z][a-z]/.test(w) && /^[a-z]/.test(prev) && !/^(and|or|of|the|to|a|an|in|on|vs\.?|with)$/.test(prev)) { n = i; break; }
  }
  // "Army Unity armed forces or a…": a one-word name, then a capitalised
  // description that runs on in lowercase.
  if (n > 4 && words.length > 6 && /^[A-Z]/.test(words[1] || '') && /^[a-z]/.test(words[2] || '') && !/,$/.test(words[0])) n = 1;
  const head = words.slice(0, n).join(' ').replace(/[:.,;–—-]+$/, '');
  return head.split(' ').length <= 6 ? head : head.split(' ').slice(0, 6).join(' ');
}

/** The glossary of a book: every table row that carries a modifier, plus
 *  every row of a table about conditions or traits, as
 *  {id, term, text, mods, tableId, table, page, book, category}. */
export function buildGlossary(tables, { book = '' } = {}) {
  const out = [];
  for (const t of tables || []) {
    const category = t.category || tableCategory(t);
    const conditiony = /condition|trait|feature|ploy|special|unique|ability|weather|environment|hazard/i.test(t.title || '');
    (t.rows || []).forEach((r, i) => {
      const mods = parseModifiers(r.text);
      if (!mods.length && !conditiony) return;
      out.push({
        id: `${t.id}#${i}`, term: rowTerm(r.text), text: r.text, mods,
        tableId: t.id, table: t.title, page: t.page, book, category,
        range: rowRange(r),
      });
    });
  }
  return out;
}

/** The glossary entry a typed term means, if any: an exact term match
 *  first, then a term the text starts with. */
export function glossaryLookup(glossary, text) {
  const s = String(text || '').trim().toLowerCase();
  if (!s) return null;
  const list = glossary || [];
  return list.find((g) => g.term.toLowerCase() === s)
    || list.find((g) => s.startsWith(g.term.toLowerCase() + ' ') || s.startsWith(g.term.toLowerCase() + ':'))
    || null;
}

/** Search the glossary by term, text or table. */
export function searchGlossary(glossary, query, { category = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return (glossary || []).filter((g) => (!category || g.category === category)
    && (!q || g.term.toLowerCase().includes(q) || g.text.toLowerCase().includes(q) || String(g.table || '').toLowerCase().includes(q)));
}
