// rulebookTerms.js — the character terms each ruleset's rulebook describes
// (direct request, 2026-12-24): character types, origins and their traits,
// backgrounds, weapon and armor traits. A rulebook scan (ui/rulebookScan.js,
// matched by domain/rulebookTerms.js) finds each one's description in the
// PDF so its tooltip reads the book's own words. Each term carries the
// summary this app already ships (`hint`), which both helps find the right
// passage and stands in until a scan has run.
//
// Content, not code: a new ruleset adds an entry here (its terms and a
// `docHint`, words of its rulebook's title) and is scanned the same way.

import { FIVE_LEAGUES_CHARACTER_TYPES, FIVE_LEAGUES_BACKGROUNDS, FIVE_LEAGUES_WEAPON_TRAITS, FIVE_LEAGUES_ARMOR_TRAITS } from './fiveLeaguesCharacter.js';
import { FIVE_LEAGUES_ORIGINS } from './fiveLeaguesOrigins.js';

const term = (kind, key, label, hint) => ({ kind, key: String(key), label: String(label || key), hint: String(hint || '') });

function fiveLeaguesTerms() {
  return [
    ...FIVE_LEAGUES_CHARACTER_TYPES.map((t) => term('type', t.key, t.label.replace(/^The /, ''), t.text)),
    ...FIVE_LEAGUES_ORIGINS.map((o) => term('origin', o.key, o.label, (o.traits || []).map((t) => `${t.name}: ${t.text}`).join(' '))),
    ...FIVE_LEAGUES_ORIGINS.flatMap((o) => (o.traits || []).map((t) => term('trait', `${o.key}:${t.name}`, t.name, t.text))),
    ...FIVE_LEAGUES_BACKGROUNDS.map((b) => term('background', b.key, b.label, b.text)),
    ...FIVE_LEAGUES_WEAPON_TRAITS.map((t) => term('weapon-trait', t.key, t.label, t.text)),
    ...FIVE_LEAGUES_ARMOR_TRAITS.map((t) => term('armor-trait', t.key, t.label, t.text)),
  ];
}

/** Per ruleset id: `docHint`, lowercase words found in its rulebook's
 *  title, and `terms()`. */
export const RULEBOOK_TERM_SETS = {
  fiveleagues: { label: 'Five Leagues from the Borderlands', docHint: 'five leagues from the borderlands', terms: fiveLeaguesTerms },
};

/** The term set for a ruleset id, or null when it has none yet. */
export function rulebookTermSet(rulesetId) {
  return RULEBOOK_TERM_SETS[rulesetId] || null;
}
