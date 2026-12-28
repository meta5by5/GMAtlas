// rulebookLibrary.js — a campaign's rulebook tables and glossary (direct
// request, 2026-12-25). Pure: joins the books whose game system the
// campaign plays (data/rulebookTables.js) with what has been read from
// their PDFs (appConfig.rulebookTables, ui/rulebookScan.js), so the Oracle
// panel can roll and list the tables, and forms can look a term up.

import { RULEBOOKS, findRulebook } from '../data/rulebookTables.js';
import { isGameSystemActivated, isLicensed } from '../data/rulesConstitution.js';
import { buildGlossary, parseModifiers, tableCategory } from './modifiers.js';

/** The books this campaign's game systems use whose own license is owned
 *  (a Compendium has a license of its own): the licensing activation that
 *  unlocks a book's tables, together with the GM's copy of its PDF. */
export function activeRulebooks(campaign) {
  const settings = (campaign && campaign.settings) || {};
  return RULEBOOKS.filter((b) => isGameSystemActivated(campaign, b.system) && (!b.license || isLicensed(settings, b.license)));
}

/** The books whose game system is in play but whose license is not owned:
 *  their tables stay locked. */
export function unlicensedRulebooks(campaign) {
  const settings = (campaign && campaign.settings) || {};
  return RULEBOOKS.filter((b) => isGameSystemActivated(campaign, b.system) && b.license && !isLicensed(settings, b.license));
}

/** The books in play still to unlock or read: nothing remembered, a failed
 *  read (tried again, once a session), or a copy read before the shipped
 *  tables existed, whose lock has not been tried yet. */
export function unreadRulebooks(campaign, tableStore) {
  return activeRulebooks(campaign).filter((b) => {
    const rec = tableStore && tableStore[b.id];
    return !rec || !!rec.failure || (rec.source !== 'licensed' && !rec.lockTried);
  });
}

/** Where one book's tables stand: 'licensed' (the shipped tables, opened
 *  with the GM's PDF), 'read' (read from the GM's PDF, a copy the shipped
 *  tables do not know), 'failed', or 'locked' (not opened yet). */
export function rulebookTableStatus(rec) {
  if (!rec) return 'locked';
  if (rec.failure) return 'failed';
  return rec.source === 'licensed' ? 'licensed' : 'read';
}

/** Every table read from the books in play, each with its book's id and
 *  short name. */
export function campaignRulebookTables(campaign, tableStore) {
  const out = [];
  for (const b of activeRulebooks(campaign)) {
    const rec = tableStore && tableStore[b.id];
    for (const t of (rec && rec.tables) || []) out.push({ ...t, bookId: b.id, book: b.short, category: t.category || tableCategory(t) });
  }
  return out;
}

/** One table, by its book and id. */
export function findRulebookTable(tableStore, bookId, tableId) {
  const rec = tableStore && tableStore[bookId];
  const t = rec && (rec.tables || []).find((x) => x.id === tableId);
  return t ? { ...t, bookId, book: (findRulebook(bookId) || {}).short || bookId } : null;
}

/** The glossary for the books in play: each table row with a modifier or
 *  a condition, then the trait and background lists GMAtlas ships for
 *  those games. Each entry: {id, term, text, mods, category, table, page,
 *  book, bookId, tableId}. */
export function campaignGlossary(campaign, tableStore) {
  const out = [];
  const seen = new Set();
  for (const b of activeRulebooks(campaign)) {
    const rec = tableStore && tableStore[b.id];
    const tables = ((rec && rec.tables) || []).map((t) => ({ ...t, category: t.category || tableCategory(t) }));
    for (const g of buildGlossary(tables, { book: b.short })) out.push({ ...g, bookId: b.id });
    for (const c of (b.catalogs ? b.catalogs() : [])) {
      const key = `${b.id}:${c.table}:${c.term}`.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ id: `cat:${key}`, term: c.term, text: c.text, mods: parseModifiers(c.text), category: c.category, table: c.table, page: null, book: b.short, bookId: b.id, tableId: '' });
    }
  }
  return out;
}

/** The text a glossary entry shows as a tooltip. */
export function glossaryEntryText(g) {
  if (!g) return '';
  const where = [g.book, g.table, g.page ? `p.${g.page}` : ''].filter(Boolean).join(', ');
  return `${g.term}: ${g.text}${where ? ` (${where})` : ''}`;
}
