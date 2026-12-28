// publicWiki.js — publishes the open campaign's Public wiki pages to the
// GMAtlas service (design/adr/public-wiki.md), so every signed-in user can
// read them under the wiki's Active Campaigns. Networking only, like
// core/sync.js: what is sent is domain/wiki.js publicWiki(), the
// player-safe copy of the pages set to Public, as plain text. No images or
// documents (rule 6). Inert when signed out or under file://.
//
// A change is sent a few seconds after editing stops, and only when the
// copy differs from the last one sent. A campaign with no Public pages
// sends one empty copy per visit, which takes down anything published
// from it before.

import { publicWiki } from '../domain/wiki.js';

const DELAY_MS = 4000;
const ID = /^[\w-]{1,80}$/;

export function createPublicWikiPublisher() {
  let deps = null;
  let timer = null;
  let busy = false;
  let again = false;
  const sent = new Map(); // campaign id -> the JSON last sent
  const listeners = new Set();
  let status = { state: 'idle', error: '', pageCount: 0 };
  const set = (p) => { status = { ...status, ...p }; for (const fn of listeners) fn(status); };

  const signedIn = () => !!deps && deps.account.available() && deps.account.getState().status === 'signed-in';

  async function publishNow() {
    if (!signedIn()) return;
    if (busy) { again = true; return; }
    const doc = deps.store.get();
    const id = doc && doc.meta && doc.meta.id;
    if (!id || !ID.test(id)) return;
    const copy = publicWiki(doc);
    const body = JSON.stringify(copy);
    if (sent.get(id) === body) return;
    busy = true;
    try {
      const out = await deps.account.request('PUT', `/api/public/campaigns/${encodeURIComponent(id)}`, copy);
      sent.set(id, body);
      set({ state: 'published', error: '', pageCount: out.pageCount || 0 });
    } catch (err) {
      // No service on this copy (a static mirror): stop trying this visit.
      if (err && err.code === 'no_service') sent.set(id, body);
      set({ state: 'error', error: (err && err.message) || 'Could not publish Public pages.' });
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => { publishNow().catch(() => {}); }, DELAY_MS);
  }

  return {
    start({ store, account }) {
      deps = { store, account };
      store.subscribe(schedule);
      account.subscribe(schedule);
      schedule();
    },
    /** Takes down campaign `id`'s Public pages (the Active Campaigns list's
     *  Remove, for one deleted or no longer on this device). */
    async unpublish(id) {
      if (!signedIn()) throw new Error('Sign in to manage Public pages.');
      await deps.account.request('DELETE', `/api/public/campaigns/${encodeURIComponent(id)}`);
      sent.delete(id);
    },
    publishNow,
    getStatus: () => status,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}

export const publicWikiPublisher = createPublicWikiPublisher();
