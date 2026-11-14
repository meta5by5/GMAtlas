// campaignOwnership.js — which campaigns belong to which side of the
// startup choice (direct request, 2026-11-13): a campaign is tied either to
// a user account or to the free version. Pure, DOM-free.
//
// A campaign entry (appConfig.campaigns[i]) carries `owner`, the account's
// user id, once it belongs to an account: created while signed in to it,
// synced to it, or brought down from it. An entry with no owner and no sync
// belongs to the free version. An older synced entry with no owner (before
// owners were recorded) is the signed-in account's, since a browser only
// ever had one account's campaigns synced to it.

/** True when `entry` belongs to the account `userId`. */
export function ownedBy(entry, userId) {
  if (!entry || !userId) return false;
  if (entry.owner) return entry.owner === userId;
  return !!entry.sync;
}

/** True when `entry` belongs to the free version (no account). */
export function isFreeCampaign(entry) {
  return !!entry && !entry.owner && !entry.sync;
}

/** The campaigns to list for a startup choice:
 *  - mode 'account' with a userId: that account's campaigns;
 *  - mode 'free': the free version's campaigns;
 *  - mode 'all' (no accounts available, e.g. opened from a file): every one;
 *  - anything else (no choice made yet): none. */
export function campaignsForMode(entries, { mode, userId } = {}) {
  const list = Array.isArray(entries) ? entries : [];
  if (mode === 'all') return list;
  if (mode === 'account') return userId ? list.filter((c) => ownedBy(c, userId)) : [];
  if (mode === 'free') return list.filter(isFreeCampaign);
  return [];
}

/** True when sync by default may start syncing this not-yet-synced campaign
 *  for `userId`: only the account's own campaigns ever go up by themselves,
 *  never a free-version one. */
export function autoSyncCandidate(entry, userId) {
  return !!entry && !entry.sync && !!userId && entry.owner === userId;
}
