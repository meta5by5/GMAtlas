// recentPages.js — the pages viewed recently in this window
// (design/WIKI-ROADMAP.md W5). Kept in memory only: it isn't part of the
// campaign, and it starts empty when the page loads. Shared by the
// campaign's search box and the wiki's quick switcher.

import { pushRecent } from '../domain/search.js';

let recent = [];
let campaignId = '';

/** Notes that a page was viewed. A different campaign starts a new list. */
export function noteViewed(id, forCampaign = '') {
  if (forCampaign !== campaignId) { recent = []; campaignId = forCampaign; }
  recent = pushRecent(recent, id);
}

/** The recently viewed page ids, newest first, for this campaign. */
export function recentIds(forCampaign = '') {
  return forCampaign === campaignId ? recent.slice() : [];
}
