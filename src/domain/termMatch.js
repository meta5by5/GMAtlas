// termMatch.js — finding catalog names in hand-typed text (direct request,
// 2026-12-26): any case, the full name, initials, or an abbreviation. Pure.
// "parry", "Ltd Ammo", "LA", "Bal." and "Fey St" all find their trait. Each
// comma-, semicolon-, slash- or line-separated entry is matched on its own,
// so a name inside another word ("quickdraw") does not count.

// A page reference or a gloss after the name ('Parry (p.42)', 'Counter
// Attack: inflicts a Hit ...') is not part of the name.
const termWords = (s) => String(s || '').replace(/\([^)]*\)/g, ' ').split(':')[0].toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);

// Are `short`'s letters in `word`, in order, starting with the same letter?
// "ltd" fits "limited", "ammo" fits "ammunition".
function abbreviates(short, word) {
  if (!short || short[0] !== word[0]) return false;
  let i = 0;
  for (const ch of word) if (ch === short[i]) i += 1;
  return i === short.length;
}

// How well an entry names a term: 3 its full name, 2 its initials
// ('la', 'ca'), 1 an abbreviation ('ltd ammo', 'bal', 'fey'), 0 not at all.
function termMatchRank(entry, label) {
  const t = termWords(entry);
  const l = termWords(label);
  if (!t.length) return 0;
  if (t.join(' ') === l.join(' ')) return 3;
  if (t.length === 1 && l.length > 1 && t[0] === l.map((x) => x[0]).join('')) return 2;
  if (t.length === l.length) return t.every((w, i) => (i === 0 ? w.length >= 2 || l.length > 1 : true) && abbreviates(w, l[i])) ? 1 : 0;
  // One word for a multi-word name: the start of its first word ('fey').
  if (t.length === 1 && l.length > 1 && t[0].length >= 3 && l[0].startsWith(t[0])) return 1;
  return 0;
}

/** The catalog entries ({key, label}) `text` names, in catalog order: any
 *  case, full name, initials or abbreviation. An entry that fits two equally
 *  well ("bl": Bulky or Balanced) names neither. */
export function matchTerms(text, terms) {
  const found = new Set();
  for (const entry of String(text || '').split(/[,;/|\n]+/)) {
    // The best kind of match wins; two tied at it name neither.
    const ranked = (terms || []).map((t) => ({ t, r: termMatchRank(entry, t.label) })).filter((x) => x.r);
    const best = Math.max(0, ...ranked.map((x) => x.r));
    const hits = ranked.filter((x) => x.r === best).map((x) => x.t);
    if (hits.length === 1) found.add(hits[0].key);
  }
  return (terms || []).filter((t) => found.has(t.key));
}
