// rulebookTerms.js — finds each character term's description in a
// rulebook's text, and reads it back for tooltips (direct request,
// 2026-12-24). Pure: the PDF reading is ui/rulebookScan.js; this module gets
// plain page text and returns plain data, kept app-wide per ruleset in
// appConfig.rulebookTerms (so every campaign on that profile has it).
//
// How a description is found: every place the term's name appears is a
// candidate; the passage after it is scored by the words it shares with the
// summary this app ships for the term (data/rulebookTerms.js `hint`), with a
// bonus when the name reads as a heading (followed by a colon, a dash or a
// line break). The best passage over the threshold wins, cut at the end of
// a sentence. A term with no passage over the threshold is logged as an
// error, and its tooltip keeps the shipped summary.

const STOP = new Set('the a an and or of to in on at for is are be it its as by with this that their they them can may if any not no from has have was were will must one each other than then also into more most when which who all'.split(' '));
const words = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const MATCH_THRESHOLD = 0.34;
const PASSAGE_CHARS = 520;
const KEEP_CHARS = 420;

/** Cuts a passage at the last sentence end within `max` characters. */
function trimPassage(s, max = KEEP_CHARS) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.) '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return (end > 60 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, '')}…`).trim();
}

/** The fewest whole sentences of a passage that say what the hint says
 *  (nine tenths of the words it shares with the whole passage), so a
 *  description stops where the book moves on to the next entry. */
function fittedPassage(body, hint) {
  const flat = trimPassage(body, PASSAGE_CHARS);
  // A sentence ends at . ! or ? before a capital (not inside "p.42").
  const sentences = flat.match(/[\s\S]+?(?:[.!?]["”’)]*(?=\s+[A-Z“"(])|$)/g) || [flat];
  const full = overlap(flat, hint);
  let out = '';
  for (const s of sentences) {
    out += s;
    if (overlap(out, hint) >= full * 0.9) break;
  }
  return trimPassage(out);
}

/** How well a passage matches a hint: the share of the hint's words it has. */
function overlap(passage, hint) {
  const want = [...new Set(words(hint))];
  if (!want.length) return 0;
  const have = new Set(words(passage));
  return want.filter((w) => have.has(w)).length / want.length;
}

/** Finds each term in `pages` (`[{page, text}]`, text with line breaks
 *  where the PDF had them). Returns `{ mapped, errors }`: `mapped[kind:key]`
 *  is `{ text, page, score }`; `errors` lists `{ kind, key, label, reason }`. */
export function matchTermDescriptions(pages, terms) {
  const mapped = {};
  const errors = [];
  const list = (pages || []).filter((p) => p && p.text);
  for (const t of terms || []) {
    const id = `${t.kind}:${t.key}`;
    if (!t.label) { errors.push({ kind: t.kind, key: t.key, label: '', reason: 'no name to look for' }); continue; }
    const re = new RegExp(`(^|[^A-Za-z])(${escRe(t.label)})(?![A-Za-z])`, 'g');
    let best = null;
    let seen = 0;
    for (const p of list) {
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(p.text))) {
        seen += 1;
        const start = m.index + m[1].length + m[2].length;
        const after = p.text.slice(start, start + PASSAGE_CHARS);
        const heading = /^\s*(:|–|—|-|\n)/.test(after) ? 0.15 : 0;
        const body = after.replace(/^\s*(:|–|—|-)\s*/, '');
        const score = (t.hint ? overlap(body, t.hint) : 0.5) + heading;
        if (!best || score > best.score) best = { score, page: p.page, body };
      }
    }
    if (!seen) { errors.push({ kind: t.kind, key: t.key, label: t.label, reason: 'name not found in the rulebook' }); continue; }
    if (!best || best.score < MATCH_THRESHOLD) { errors.push({ kind: t.kind, key: t.key, label: t.label, reason: 'found, but no passage matched its description', page: best && best.page }); continue; }
    mapped[id] = { text: t.hint ? fittedPassage(best.body, t.hint) : trimPassage(best.body), page: best.page, score: Math.round(best.score * 100) / 100 };
  }
  return { mapped, errors };
}

/** The library entry a scan writes for one ruleset. */
export function rulebookTermsEntry(rulesetId, { docTitle = '', mapped = {}, errors = [], at = new Date().toISOString(), failure = '' } = {}) {
  return { rulesetId, docTitle, mapped, errors, scannedAt: at, failure };
}

/** Puts a ruleset's entry into the app-wide library (a new object). */
export function rememberRulebookTerms(library, entry) {
  return { ...(library || {}), [entry.rulesetId]: entry };
}

/** Whether a ruleset still needs a scan: it has terms and no entry yet. */
export function rulebookScanNeeded(library, rulesetId, termSet) {
  return !!termSet && !(library && library[rulesetId]);
}

/** A term's description for a tooltip: the rulebook's words with their
 *  page when the scan found them, else `fallback`. */
export function rulebookTermText(library, rulesetId, kind, key, fallback = '') {
  const hit = library && library[rulesetId] && library[rulesetId].mapped && library[rulesetId].mapped[`${kind}:${key}`];
  return hit ? `${hit.text} (rulebook, PDF page ${hit.page})` : String(fallback || "");
}
