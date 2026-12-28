// rulebookTables.js — the roll tables of a rulebook PDF, read from its text
// (direct request, 2026-12-25: "track all the Encounter Tables and
// Subtables as Oracles that can be rolled or displayed as lists"). Pure:
// given the text of each page (ui/rulebookScan.js reads the PDF), it finds
// every table — a "D20 Capabilities" / "D100 result Follower" header and
// its "1-3 Agility increase" rows — and tags it with the part of the book
// it sits in (data/rulebookTables.js). The same parser builds the tables
// GMAtlas ships, locked to the book (domain/rulebookLock.js), and reads a
// copy those locks do not know, on the GM's device
// (design/adr/rulebook-tables.md).

const DIE_SIZES = { 3: 3, 6: 6, 10: 10, 12: 12, 20: 20, 66: 66, 100: 100 };
const HEADER_RE = /^(?:roll\s+)?(?:(\d)\s*)?d\s?(3|6|10|12|20|66|100)\b(?:\s*(?:roll|result|results))?\s*(.*)$/i;
const ROW_RE = /^(\d{1,3})(?:\s*[-–—]\s*(\d{1,3})|\+)?\s+(?![-–—]?\d+\s*$)(.+)$/;
const TITLE_HINT_RE = /\btables?\b/i;

function cleanLine(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

function slug(s) { return cleanLine(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }

/** The page's lines, cleaned, blank ones dropped. */
function pageLines(text) {
  return String(text || '').split(/\n/).map(cleanLine).filter(Boolean);
}

/** The closest line above `i` that reads as a table's name ("Townsfolk
 *  Background Tables", "Follower Table"), within a few lines. */
function nearbyTitle(lines, i) {
  let heading = '';
  for (let k = i - 1; k >= Math.max(0, i - 6); k--) {
    const l = lines[k];
    if (ROW_RE.test(l) || HEADER_RE.test(l)) break;
    const titleLike = /^[A-Z]/.test(l) && !/[.,;]$/.test(l) && l.length <= 50;
    if (titleLike && TITLE_HINT_RE.test(l)) return l.replace(/\s*\(.*?\)\s*$/, '');
    if (!heading && titleLike && l.length <= 40 && l.split(' ').length <= 6 && !/^\d/.test(l)) heading = l;
  }
  return heading;
}

// Column names that say nothing about the table.
const NOISE_NAME_RE = /^(result|results|roll|effect|effects|outcome|table|table below:?|:)$/i;

/** Every table on a page. A table is a dice header followed by at least
 *  two numbered rows that run upward; a line that is not a row continues
 *  the row before it (a long result wraps onto the next line). */
export function tablesOnPage(text, page) {
  const lines = pageLines(text);
  const out = [];
  let group = ''; // the table set a run of subtables belongs to ("Townsfolk Background")
  for (let i = 0; i < lines.length; i++) {
    // A table starts at a dice header ("D20 Capabilities"), a column
    // header with no die ("ROLL RESULT EFFECTS", 5PFH), or a "… Table"
    // title whose rows start at 1. Without a die, the last row's range
    // says which one (inferDie).
    let h = HEADER_RE.exec(lines[i]);
    if (!h) {
      const colHead = /^(roll|d\d+\s*roll|result)\b/i.test(lines[i]) && lines[i].length <= 80;
      const titled = /\btable\b/i.test(lines[i]) && lines[i].length <= 60 && !/[.]$/.test(lines[i]);
      const firstRow = [lines[i + 1], lines[i + 2], lines[i + 3]].find((l) => l && ROW_RE.test(l));
      if (!(colHead || titled) || !firstRow || Number(ROW_RE.exec(firstRow)[1]) !== 1) continue;
      h = [lines[i], '', '0', colHead ? '' : lines[i]];
      h.colHead = colHead;
    }
    const declared = DIE_SIZES[Number(h[2])] || 0;
    const die = declared || 100;
    let name = cleanLine(h[3]);
    // "D100 result Follower" puts the column name on the next lines.
    let j = i + 1;
    while (!name && !h.colHead && j < lines.length && j <= i + 3 && !ROW_RE.test(lines[j])) { name = cleanLine(lines[j]); j++; }
    while (j < lines.length && j <= i + 3 && !ROW_RE.test(lines[j]) && lines[j].length < 30) j++;
    const rows = [];
    let last = 0;
    for (; j < lines.length; j++) {
      const l = lines[j];
      // A new table starts (its header, then a row from 1); a dice
      // expression inside a row ("1D6") does not.
      if (rows.length && HEADER_RE.test(l) && lines[j + 1] && ROW_RE.test(lines[j + 1]) && Number(ROW_RE.exec(lines[j + 1])[1]) === 1) break;
      if (/^\d+$/.test(l)) { if (last >= 100 || declared) break; continue; }
      const m = ROW_RE.exec(l);
      const min = m ? Number(m[1]) : NaN;
      if (m && min > last && min === last + 1 || m && min > last && declared && min <= die * (h[1] ? Number(h[1]) : 1)) {
        // "96-00" is 96 to 100.
        const max = m[2] ? (/^0+$/.test(m[2]) ? 100 : Number(m[2])) : min;
        rows.push({ min, max: max >= min ? max : min, text: cleanLine(m[3]) });
        last = Math.max(min, max);
        if ((declared && last >= die) || last >= 100) {
          // The last row may still wrap onto lowercase lines.
          while (lines[j + 1] && /^[a-z(]/.test(lines[j + 1]) && lines[j + 1].length <= 70) { rows[rows.length - 1].text = cleanLine(rows[rows.length - 1].text + ' ' + lines[j + 1]); j++; }
          j++; break;
        }
        continue;
      }
      if (!rows.length) break;
      // A wrapped line continues the row above, unless it starts a new
      // heading (a short Title Case line ending a table).
      if (l.length > 70 || /[.:]$/.test(l) && l.split(' ').length > 8) break;
      rows[rows.length - 1].text = cleanLine(rows[rows.length - 1].text + ' ' + l);
    }
    if (rows.length >= 2) {
      if (NOISE_NAME_RE.test(name) || /^[a-z]/.test(name) || /[.:]$/.test(name) && name.split(' ').length > 3) name = '';
      name = name.replace(/^(result|roll)\s+/i, '');
      const realDie = declared || inferDie(last);
      const title = /\btable\b/i.test(name) && /^[A-Z]/.test(name) ? '' : nearbyTitle(lines, i);
      // A subtable right under another (Mentality after Capabilities) keeps
      // its set's name.
      // A table named "… Table" starts its own set.
      if (/\btables?\b/i.test(name) && /^[A-Z]/.test(name)) group = '';
      const setName = title ? title.replace(/\s*tables?$/i, '') : group;
      if (title && name) group = setName;
      const label = cleanLine([setName && name && !setName.toLowerCase().includes(name.toLowerCase()) ? setName : '', name || title || `Table on p.${page}`].filter(Boolean).join(': ')).replace(/^Table$/, `Table on p.${page}`);
      out.push({ id: `p${page}-${slug(label)}-${out.length}`, title: label, die: realDie, dice: h[1] ? `${h[1]}d${realDie}` : `d${realDie}`, page, rows, covers: last >= realDie });
    }
    i = Math.max(i, j - 1);
  }
  return out;
}

/** The die a table without one uses, from its last row (6, 10, 20, 100). */
function inferDie(last) {
  for (const d of [3, 6, 10, 12, 20, 66, 100]) if (last <= d) return d;
  return last;
}

/** Every table in a book: `pages` is [{page, text}] (1-based PDF pages). */
export function extractRulebookTables(pages) {
  const out = [];
  for (const p of pages || []) out.push(...tablesOnPage(p.text, p.page));
  return out;
}

/** The book's part a page sits in, from its section list (data/
 *  rulebookTables.js): [{key, label, from, to}] by PDF page. */
export function sectionForPage(sections, page) {
  return (sections || []).find((s) => page >= s.from && page <= s.to) || null;
}

/** The tables, each tagged with its section's key and label. */
export function tagTablesBySection(tables, sections) {
  return (tables || []).map((t) => {
    const s = sectionForPage(sections, t.page);
    return { ...t, section: s ? s.key : 'other', sectionLabel: s ? s.label : 'Other tables' };
  });
}

/** Roll a table: the row whose range holds the roll. `rng` for tests. */
/** A table row's die range as written: "3" or "3-5". */
export function rowRange(row) {
  return row.min === row.max ? String(row.min) : row.min + '-' + row.max;
}

export function rollRulebookTable(table, { rng = Math.random } = {}) {
  if (!table || !Array.isArray(table.rows) || !table.rows.length) return null;
  const count = /^(\d)d/.exec(table.dice || '');
  let roll;
  if (table.die === 66) roll = (1 + Math.floor(rng() * 6)) * 10 + (1 + Math.floor(rng() * 6));
  else if (count) { roll = 0; for (let k = 0; k < Number(count[1]); k++) roll += 1 + Math.floor(rng() * table.die); }
  else roll = 1 + Math.floor(rng() * table.die);
  const row = table.rows.find((r) => roll >= r.min && roll <= r.max) || null;
  return { roll, row, text: row ? row.text : '' };
}


/** A book's chapters from its PDF outline ([{title, depth, page}]): each
 *  top- or second-level entry runs to the page before the next one. */
export function sectionsFromOutline(outline, numPages = 9999) {
  const entries = (outline || []).filter((o) => o && o.page && o.depth <= 1)
    .sort((a, b) => a.page - b.page || b.depth - a.depth);
  const out = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (out.length && out[out.length - 1].from === e.page) continue; // the chapter, not its part, at the same page
    out.push({ key: slug(e.title) || `s${i}`, label: cleanLine(e.title).replace(/^(\w)(\w*)$/, (m, a, b) => a + b.toLowerCase()), from: e.page, to: numPages });
  }
  for (let i = 0; i < out.length - 1; i++) out[i].to = Math.max(out[i].from, out[i + 1].from - 1);
  return out.map((s) => ({ ...s, label: s.label === s.label.toUpperCase() ? s.label.charAt(0) + s.label.slice(1).toLowerCase() : s.label }));
}

/** What a scan remembers for one book: its tables tagged by chapter and
 *  part of play, or why it could not be read. */
export function rulebookTablesRecord({ bookId, docTitle = '', tables = [], outline = [], numPages = 0, failure = '' } = {}, { categoryOf } = {}) {
  const sections = sectionsFromOutline(outline, numPages || 9999);
  const tagged = tagTablesBySection(tables, sections).map((t) => ({ ...t, category: categoryOf ? categoryOf(t) : t.category || 'other' }));
  return { bookId, docTitle, scannedAt: new Date().toISOString(), failure: failure || '', sections, tables: failure ? [] : tagged };
}

/** Remembers a book's record in the app-wide store (appConfig.rulebookTables). */
export function rememberRulebookTables(store, record) {
  return { ...(store || {}), [record.bookId]: record };
}
