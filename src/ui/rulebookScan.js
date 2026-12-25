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
    pdf = await pdfjsLib.getDocument(url).promise;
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

/** Forgets the session's "already tried" marks (after a manual rescan). */
export function resetRulebookScanTries() { tried = new Set(); }
