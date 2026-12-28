// windowLink.js — a second window of the app that stays connected to the
// first (direct request, 2026-12-06: "allow moving the entire dungeoncrawl
// frame to a separate window that is still connected to the main browser
// for accessing images, oracles, etc.").
//
// The pop-out is the whole app, opened with ?popout=dungeoncrawl, so every
// image, oracle and NPC works there as it does in the main window. The two
// windows talk with postMessage (which works under file:// too, unlike a
// BroadcastChannel). When either saves an edit, it sends the saved campaign
// to the other, which takes it in without saving it again
// (store.onDocSaved / store.applyPeerDoc). Opening an NPC from the pop-out
// opens it in the main window.

import { store } from '../core/store.js';

const MARK = 'gmatlasWindow';
const peers = new Set();

/** Which panel this window was popped out for ('dungeoncrawl'), or ''. */
export function popoutKind() {
  try { return new URLSearchParams(location.search).get('popout') || ''; } catch { return ''; }
}

// Under file:// every page's origin is "null", so the target has to be '*'.
function targetOrigin() {
  return location.origin && location.origin !== 'null' ? location.origin : '*';
}

function send(win, data) {
  try {
    if (win && !win.closed) win.postMessage({ [MARK]: true, ...data }, targetOrigin());
  } catch { /* the other window is gone */ }
}

/** Starts listening. `onOpenEntity(id)` runs in the main window when the
 *  pop-out asks it to open an NPC or other entity. */
export function startWindowLink({ onOpenEntity } = {}) {
  store.onDocSaved((id, doc) => {
    for (const w of peers) {
      if (w.closed) peers.delete(w);
      else send(w, { kind: 'doc', id, doc });
    }
  });
  window.addEventListener('message', (ev) => {
    const data = ev.data;
    if (!data || data[MARK] !== true || !ev.source) return;
    if (location.origin !== 'null' && ev.origin !== location.origin) return;
    peers.add(ev.source); // the main window learns about a pop-out this way after a reload
    if (data.kind === 'doc') store.applyPeerDoc(data.id, data.doc);
    else if (data.kind === 'open-entity' && onOpenEntity) onOpenEntity(String(data.id || ''));
  });
  if (popoutKind() && window.opener) {
    peers.add(window.opener);
    send(window.opener, { kind: 'hello' });
  }
}

/** Opens (or brings forward) the pop-out window for a panel. */
export function openPopout(kind) {
  const url = `${location.href.split(/[?#]/)[0]}?popout=${encodeURIComponent(kind)}`;
  const win = window.open(url, `gmatlas-${kind}`, 'popup,width=1280,height=900');
  if (win) { peers.add(win); try { win.focus(); } catch { /* fine */ } }
  return win;
}

/** Opens the app at `hash` (a #/wiki link) in a new tab ('tab') or a new
 *  window ('window'), linked like a pop-out so edits go both ways. Returns
 *  false when the browser blocked it. */
export function openLinkedPage(hash, mode = 'tab') {
  const url = `${location.href.split(/[?#]/)[0]}?popout=page${hash}`;
  const win = mode === 'window'
    ? window.open(url, '_blank', 'popup,width=1100,height=900')
    : window.open(url, '_blank');
  if (!win) return false;
  peers.add(win);
  try { win.focus(); } catch { /* fine */ }
  return true;
}

/** From the pop-out: asks the main window to open an entity. False if the
 *  main window is gone. */
export function openEntityInMainWindow(id) {
  const main = popoutKind() ? window.opener : null;
  if (!main || main.closed) return false;
  send(main, { kind: 'open-entity', id });
  try { main.focus(); } catch { /* the browser may not allow it */ }
  return true;
}
