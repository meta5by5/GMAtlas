// rulebookScan.js — the browser-only half of rulebook term descriptions
// (direct request, 2026-12-24; domain/rulebookTerms.js is the pure half).
// Reads the active ruleset's rulebook PDF with the vendored PDF.js, hands
// its page text to matchTermDescriptions, and keeps the result app-wide in
// appConfig.rulebookTerms[rulesetId]: the descriptions found and an error
// log of the terms it could not place (shown in Settings › Licenses, by the
// sourcebooks). Like the other PDF scans it needs http(s), not file://.

import { DOCS_MANIFEST } from '../data/docsManifest.js';
import { rulebookTermSet } from '../data/rulebookTerms.js';
import { matchTermDescriptions, rulebookTermsEntry, rememberRulebookTerms, rulebookScanNeeded } from '../domain/rulebookTerms.js';
import { configureWorker } from './mechanicsScan.js';
import { findRulebook } from '../data/rulebookTables.js';
import { extractRulebookTables, rulebookTablesRecord, rememberRulebookTables } from '../domain/rulebookTables.js';
import { tableCategory } from '../domain/modifiers.js';
import { unreadRulebooks } from '../domain/rulebookLibrary.js';
import { openRulebook } from '../domain/rulebookLock.js';
import { isLicensed } from '../data/rulesConstitution.js';
import { canScanToc } from './tocScan.js';

/** The rulebook PDFs for a ruleset: the Reference Library entries whose
 *  title has its `docHint`. */
export function rulebookDocs(rulesetId) {
  const set = rulebookTermSet(rulesetId);
  if (!set) return [];
  return DOCS_MANIFEST.filter((d) => d.ext === 'pdf' && String(d.title || '').toLowerCase().includes(set.docHint));
}

async function pageTexts(pdf) {
  const out = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();
    out.push({ page: n, text: content.items.map((it) => `${it.str}${it.hasEOL ? '\n' : ' '}`).join('').replace(/[ \t]+/g, ' ') });
  }
  return out;
}

/** Scans one ruleset's rulebook and remembers the result, a failure too
 *  (so it is listed, not retried every time the campaign opens). Returns
 *  the entry. */
export async function scanRulebookTerms(store, rulesetId) {
  const set = rulebookTermSet(rulesetId);
  if (!set) return null;
  const remember = (entry) => { store.updateAppConfig((c) => ({ ...c, rulebookTerms: rememberRulebookTerms(c.rulebookTerms, entry) })); return entry; };
  if (!canScanToc()) throw new Error('Reading the rulebook needs the app served over http(s), with PDF.js loaded');
  const pdfjsLib = window.pdfjsLib;
  configureWorker(pdfjsLib);
  const docs = rulebookDocs(rulesetId);
  if (!docs.length) return remember(rulebookTermsEntry(rulesetId, { failure: `No ${set.label} rulebook PDF in the Reference Library` }));
  const doc = docs[0];
  let url = doc.src || doc.file;
  let revoke = false;
  try {
    const blob = await store.getDocBlob(doc.file);
    if (blob) { url = URL.createObjectURL(blob); revoke = true; }
  } catch { /* the served copy is tried instead */ }
  let pdf;
  try {
    pdf = await pdfjsLib.getDocument({ url, isEvalSupported: false }).promise;
  } catch (err) {
    if (revoke) URL.revokeObjectURL(url);
    return remember(rulebookTermsEntry(rulesetId, { docTitle: doc.title, failure: `Could not open ${doc.title}: load it in Settings › Licenses (${String((err && err.message) || err).slice(0, 120)})` }));
  }
  const pages = await pageTexts(pdf);
  if (revoke) URL.revokeObjectURL(url);
  const { mapped, errors } = matchTermDescriptions(pages, set.terms());
  return remember(rulebookTermsEntry(rulesetId, { docTitle: doc.title, mapped, errors }));
}

let tried = new Set();
/** Scans the campaign's ruleset once per session when it has never been
 *  mapped (direct request: an existing campaign is mapped on opening).
 *  Quiet unless it finishes; `notify(msg)` reports the outcome. */
export function maybeScanRulebookTerms(store, notify = () => {}) {
  const doc = store.get();
  const rulesetId = doc && doc.settings && doc.settings.statRuleset;
  const set = rulebookTermSet(rulesetId);
  if (!set || tried.has(rulesetId) || !canScanToc()) return;
  if (!rulebookScanNeeded(store.getAppConfig().rulebookTerms, rulesetId, set)) return;
  tried.add(rulesetId);
  scanRulebookTerms(store, rulesetId)
    .then((entry) => {
      if (!entry) return;
      if (entry.failure) return notify(`Rulebook descriptions: ${entry.failure}`);
      notify(`Rulebook descriptions mapped: ${Object.keys(entry.mapped).length} found${entry.errors.length ? `, ${entry.errors.length} not found (listed in Settings › Licenses)` : ''}`);
    })
    .catch((err) => notify(`Rulebook descriptions: ${String((err && err.message) || err)}`));
}


// --- Rulebook tables (direct request, 2026-12-25) ---------------------------
// Each book in play (data/rulebookTables.js) is read once: its roll tables
// (domain/rulebookTables.js) filed under the chapters of its PDF outline,
// kept app-wide in appConfig.rulebookTables[bookId]. Never leaves the device.

async function outlineOf(pdf) {
  const out = [];
  let items = [];
  try { items = (await pdf.getOutline()) || []; } catch { return out; }
  const walk = async (list, depth) => {
    for (const it of list || []) {
      let page = null;
      try {
        const dest = typeof it.dest === 'string' ? await pdf.getDestination(it.dest) : it.dest;
        if (dest && dest[0]) page = (await pdf.getPageIndex(dest[0])) + 1;
      } catch { /* an entry with no page is left out */ }
      out.push({ title: it.title, depth, page });
      if (depth < 1) await walk(it.items, depth + 1);
    }
  };
  await walk(items, 0);
  return out;
}

/** The PDFs for a book: every Reference Library entry whose title matches
 *  (a book can be listed more than once, at different paths). */
export function rulebookDocsFor(book) {
  return DOCS_MANIFEST.filter((d) => d.ext === 'pdf' && book.match.test(String(d.title || '')));
}

// The tables GMAtlas ships for a book (assets/rulebook-tables/<id>.js),
// sealed so that only the book's PDF opens them (domain/rulebookLock.js).
// A plain <script>, so it loads under file:// too.
const lockLoads = new Map();
export function loadRulebookLock(bookId) {
  const locks = () => (self.GMATLAS_RULEBOOK_LOCKS || {})[bookId] || null;
  if (locks()) return Promise.resolve(locks());
  if (!lockLoads.has(bookId)) {
    lockLoads.set(bookId, new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `assets/rulebook-tables/${encodeURIComponent(bookId)}.js`;
      s.onload = () => resolve(locks());
      s.onerror = () => { lockLoads.delete(bookId); resolve(null); };
      document.head.appendChild(s);
    }));
  }
  return lockLoads.get(bookId);
}

/** The bytes of one copy of a book: the one stored on this device, else
 *  the served file (on your own machine over http). */
async function pdfBytes(store, d) {
  try {
    const blob = await store.getDocBlob(d.file);
    if (blob) return await blob.arrayBuffer();
  } catch { /* the served copy is tried instead */ }
  if (location.protocol === 'file:') return null;
  try {
    const res = await fetch(d.src || d.file);
    const type = res.headers.get('content-type') || '';
    return res.ok && !/html/i.test(type) ? await res.arrayBuffer() : null;
  } catch { return null; }
}

/** Unlocks, else reads, one book's tables and remembers them, a failure
 *  too. The license must be owned (activeRulebooks); then the shipped
 *  tables open with the GM's PDF, the exact file at once or any copy of
 *  the same edition once read. A copy they do not know is read as before. */
export async function scanRulebookTables(store, bookId) {
  const book = findRulebook(bookId);
  if (!book) return null;
  const save = (record) => {
    store.updateAppConfig((c) => ({ ...c, rulebookTables: rememberRulebookTables(c.rulebookTables, record) }));
    return record;
  };
  const remember = (fields) => save({ ...rulebookTablesRecord({ bookId, ...fields }, { categoryOf: tableCategory }), source: fields.failure ? '' : 'read', lockTried: true });
  if (book.license && !isLicensed((store.get() || {}).settings, book.license)) {
    return remember({ failure: `Own the ${book.label} license (Settings › Licenses) to unlock its tables` });
  }
  const docs = rulebookDocsFor(book);
  if (!docs.length) return remember({ failure: `No ${book.label} PDF in the Reference Library: import your copy in Settings › Licenses` });
  const lock = await loadRulebookLock(bookId);
  let sawBytes = false;
  if (lock) {
    for (const d of docs) {
      const bytes = await pdfBytes(store, d);
      if (!bytes) continue;
      sawBytes = true;
      const opened = await openRulebook(lock, { fileBytes: bytes });
      if (opened) return save({ ...opened, docTitle: d.title, scannedAt: opened.unlockedAt });
    }
  }
  if (!canScanToc()) {
    return remember({ failure: !sawBytes
      ? `Import your copy of ${book.label} in Settings › Licenses to unlock its tables`
      : `Your copy of ${book.label} is a different file: open GMAtlas over http(s) once to read it` });
  }
  const pdfjsLib = window.pdfjsLib;
  configureWorker(pdfjsLib);
  // Each copy in turn, the one stored on this device first, until one opens.
  let pdf = null; let doc = docs[0]; let url = ''; let revoke = false; let lastErr = null;
  for (const d of docs) {
    url = d.src || d.file; revoke = false;
    try {
      const blob = await store.getDocBlob(d.file);
      if (blob) { url = URL.createObjectURL(blob); revoke = true; }
    } catch { /* the served copy is tried instead */ }
    try { pdf = await pdfjsLib.getDocument({ url, isEvalSupported: false }).promise; doc = d; break; } catch (err) {
      lastErr = err;
      if (revoke) URL.revokeObjectURL(url);
      revoke = false;
    }
  }
  if (!pdf) return remember({ docTitle: doc.title, failure: `Could not open ${doc.title}: load it in Settings › Licenses (${String((lastErr && lastErr.message) || lastErr).slice(0, 120)})` });
  const pages = await pageTexts(pdf);
  const outline = await outlineOf(pdf);
  if (revoke) URL.revokeObjectURL(url);
  const tables = extractRulebookTables(pages);
  // Another copy of the same edition: its tables' text opens the shipped ones.
  const opened = lock ? await openRulebook(lock, { tables }) : null;
  if (opened) return save({ ...opened, docTitle: doc.title, scannedAt: opened.unlockedAt });
  return remember({ docTitle: doc.title, tables, outline, numPages: pdf.numPages });
}

let tablesTried = new Set();
/** What reading book `b`'s tables came to, as one line for a toast. */
export function rulebookTablesOutcome(b, rec) {
  if (rec.failure) return `${b.short} tables: ${rec.failure}`;
  return rec.source === 'licensed'
    ? `${b.short}: ${rec.tables.length} tables unlocked from your copy, in the Oracles`
    : `${b.short}: ${rec.tables.length} tables read into the Oracles`;
}

/** Reads, one at a time, each book in play that has not been read yet, once
 *  per session. `notify(msg)` reports each outcome. */
export function maybeScanRulebookTables(store, notify = () => {}) {
  const doc = store.get();
  const todo = unreadRulebooks(doc, store.getAppConfig().rulebookTables).filter((b) => !tablesTried.has(b.id));
  if (!todo.length) return;
  todo.forEach((b) => tablesTried.add(b.id));
  (async () => {
    for (const b of todo) {
      try {
        const before = (store.getAppConfig().rulebookTables || {})[b.id];
        const rec = await scanRulebookTables(store, b.id);
        if (!rec) continue;
        // The same failure as last time is shown in Settings › Licenses, not again here.
        if (rec.failure && before && before.failure === rec.failure) continue;
        notify(rulebookTablesOutcome(b, rec));
      } catch (err) { notify(`${b.short} tables: ${String((err && err.message) || err)}`); }
    }
  })();
}

/** Forgets the session's "already tried" marks for tables. */
export function resetRulebookTableTries() { tablesTried = new Set(); }
