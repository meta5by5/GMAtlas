// journalTrash.js — undo for deleted Journal entries (direct request,
// 2026-12-24). Deleting an entry keeps it, with where it sat, in
// campaign.journalTrash, the last five only; Undo puts the newest back where
// it was. The trash stays on this device (syncPolicy: local). Pure.

export const JOURNAL_TRASH_SIZE = 5;

/** Deletes Journal entry `id`, keeping it for Undo. Unchanged if missing. */
export function deleteJournalEntry(campaign, id) {
  const list = (campaign && campaign.journal) || [];
  const index = list.findIndex((j) => j && j.id === id);
  if (index < 0) return campaign;
  const trash = [...((campaign.journalTrash) || []), { entry: list[index], index, deletedAt: new Date().toISOString() }].slice(-JOURNAL_TRASH_SIZE);
  return { ...campaign, journal: list.filter((_, i) => i !== index), journalTrash: trash };
}

/** Puts the most recently deleted entry back where it was. Unchanged when
 *  there is nothing to undo; an entry already back (same id) is just dropped
 *  from the trash. */
export function undoJournalDelete(campaign) {
  const trash = (campaign && campaign.journalTrash) || [];
  if (!trash.length) return campaign;
  const last = trash[trash.length - 1];
  const rest = trash.slice(0, -1);
  const list = (campaign.journal || []).slice();
  if (!last || !last.entry || list.some((j) => j && j.id === last.entry.id)) return { ...campaign, journalTrash: rest };
  list.splice(Math.max(0, Math.min(list.length, Number(last.index) || 0)), 0, last.entry);
  return { ...campaign, journal: list, journalTrash: rest };
}
