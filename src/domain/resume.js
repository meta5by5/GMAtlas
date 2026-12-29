// resume.js — picking up where this browser left off (direct request,
// 2026-12-28; design/adr/resume-session.md). Once a GM is past the startup
// screen, the shell keeps a small record of the open campaign and its open
// panels in this browser only (store.writeResume). A refresh, a wiki tab's
// "Back to campaign" or a wiki link opened in the same browser read it; a
// browser without one shows the startup screen as before. Pure.

/** The record to keep: the campaign and its open panels. */
export function resumeRecord({ campaignId, openDrawers = [], activeDrawer = null } = {}) {
  if (!campaignId) return null;
  const drawers = [...new Set((openDrawers || []).filter((d) => typeof d === 'string' && d))];
  return { campaignId: String(campaignId), openDrawers: drawers, activeDrawer: drawers.includes(activeDrawer) ? activeDrawer : null };
}

/** Whether this browser may skip the startup screen: a record kept for the
 *  campaign that is open now. */
export function canResume(record, activeCampaignId) {
  return !!(record && record.campaignId && activeCampaignId && record.campaignId === activeCampaignId);
}

/** What to reopen: the record's panels the Rules Profile still shows
 *  (`isVisible(id)`), and the one in front if it is among them; null when
 *  this browser can't resume this campaign. */
export function resumePlan(record, activeCampaignId, isVisible = () => true) {
  if (!canResume(record, activeCampaignId)) return null;
  const openDrawers = (Array.isArray(record.openDrawers) ? record.openDrawers : []).filter((d) => typeof d === 'string' && isVisible(d));
  const activeDrawer = openDrawers.includes(record.activeDrawer) ? record.activeDrawer : (openDrawers[openDrawers.length - 1] || null);
  return { openDrawers, activeDrawer };
}

/** Same record, so nothing to write. */
export function sameResume(a, b) {
  return JSON.stringify(a || null) === JSON.stringify(b || null);
}
