// fieldDrafts.js — the browser edge of domain/fieldDrafts.js
// (design/adr/field-drafts.md). Text typed into a field is noted on every
// keystroke; when the page closes or hides, whatever is still in its field
// unsaved is written to the store's synchronous draft slot. After the next
// load, each draft goes back into its field as soon as that field is drawn,
// and is then saved the way leaving the field saves it.

import { store } from '../core/store.js';
import { fieldDraftAttrs, editsOpenRecord, fieldDraftKey, draftMatchesField, pruneFieldDrafts } from '../domain/fieldDrafts.js';

const NOT_TYPED = new Set(['checkbox', 'radio', 'range', 'color', 'file', 'hidden', 'password', 'button', 'submit', 'reset', 'image']);

const session = new Map(); // key -> draft, this page's typing
let pending = null; // drafts from before the refresh, not yet put back
let restoring = false;

function campaignId() { return (store.getAppConfig() || {}).activeCampaignId || null; }
function openEntityId() { const d = store.get(); return (d && d.entities && d.entities.activeId) || ''; }

/** The text field an input event belongs to, or null. */
function textField(el) {
  if (!el || el.nodeType !== 1) return null;
  if (el.tagName === 'TEXTAREA') return el;
  if (el.tagName === 'INPUT') return NOT_TYPED.has((el.type || 'text').toLowerCase()) ? null : el;
  if (el.isContentEditable) {
    let top = el;
    while (top.parentElement && top.parentElement.isContentEditable) top = top.parentElement;
    return top;
  }
  return null;
}

function attrsOf(el) { return fieldDraftAttrs([...el.attributes].map((a) => [a.name, a.value])); }
function valueOf(el) { return el.isContentEditable ? el.innerHTML : el.value; }

/** Called first thing for every input event on the campaign surface. */
export function noteFieldInput(target) {
  const el = textField(target);
  if (!el) return;
  const attrs = attrsOf(el);
  const cid = campaignId();
  const entityId = attrs && editsOpenRecord(attrs) ? openEntityId() : '';
  const key = fieldDraftKey(cid, attrs, entityId);
  if (!key) return;
  const draft = { campaignId: cid, entityId, attrs, at: Date.now() };
  if (el.isContentEditable) draft.html = el.innerHTML; else draft.value = el.value;
  session.set(key, draft);
}

function fieldsFor(draft) {
  const [first] = draft.attrs;
  if (!first) return [];
  return [...document.querySelectorAll(`[${CSS.escape(first[0])}]`)].filter((el) => textField(el) === el);
}

function findField(draft) {
  return fieldsFor(draft).find((el) => draftMatchesField(draft, campaignId(), attrsOf(el), openEntityId())) || null;
}

function storedDrafts() {
  if (!pending) pending = pruneFieldDrafts(store.readFieldDrafts());
  return pending;
}

/** Writes this page's unsaved typing, plus older drafts not yet put back.
 *  A field no longer drawn, or whose text has changed since (sent, cleared,
 *  replaced), has nothing left to keep. Run while the page closes or hides. */
export function saveFieldDrafts() {
  const out = { ...storedDrafts() };
  for (const [key, draft] of session) {
    const el = findField(draft);
    if (el && valueOf(el) === (el.isContentEditable ? draft.html : draft.value)) out[key] = draft;
    else { delete out[key]; session.delete(key); }
  }
  store.writeFieldDrafts(pruneFieldDrafts(out));
}

/** Puts each waiting draft back into its field once that field is drawn,
 *  then fires the change/focusout that leaving the field would, so it saves
 *  through the same handlers as ever. Run after every redraw. */
export function restoreFieldDrafts() {
  if (restoring) return;
  const drafts = storedDrafts();
  if (!Object.keys(drafts).length) return;
  restoring = true;
  let changed = false;
  try {
    for (const [key, draft] of Object.entries(drafts)) {
      if (draft.campaignId !== campaignId()) continue;
      const el = findField(draft);
      if (!el) continue;
      delete drafts[key];
      changed = true;
      const want = el.isContentEditable ? draft.html : draft.value;
      if (typeof want !== 'string' || valueOf(el) === want) continue;
      if (el.isContentEditable) el.innerHTML = want; else el.value = want;
      session.set(key, { ...draft, at: Date.now() });
      if (!el.isContentEditable) el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    }
  } finally {
    restoring = false;
    if (changed) store.writeFieldDrafts(drafts);
  }
}
