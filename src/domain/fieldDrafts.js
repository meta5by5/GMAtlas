// fieldDrafts.js — text typed into a field that a page refresh would lose
// (design/adr/field-drafts.md). Pure: the browser edge (ui/fieldDrafts.js)
// reads a field's data-* attributes and value; this decides what a draft is
// called, which field it belongs to, and how long it is kept.
//
// A draft is { campaignId, entityId, attrs: [[name, value]...], value, html, at }.
// `attrs` are the field's own data-* attributes, which name it across a
// re-render; `entityId` is set only for a field that edits "the open
// record" (data-entity-*), whose attributes don't say which record that is.

export const FIELD_DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** The data-* attributes that name a field, sorted; null when it has none.
 *  The keyboard/screen-reader marks (data-a11y-*) are left out: they're
 *  added after a render and say nothing about which field this is. */
export function fieldDraftAttrs(attrs) {
  const named = (attrs || [])
    .filter(([name]) => typeof name === 'string' && name.startsWith('data-') && !name.startsWith('data-a11y-'))
    .map(([name, value]) => [name, String(value ?? '')])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return named.length ? named : null;
}

/** Whether a field's attributes edit the open record (so the draft must
 *  also remember which record that was). */
export function editsOpenRecord(attrs) {
  return (attrs || []).some(([name]) => name.startsWith('data-entity-'));
}

/** One string per field, so the latest typing replaces the last. */
export function fieldDraftKey(campaignId, attrs, entityId) {
  const named = fieldDraftAttrs(attrs);
  if (!campaignId || !named) return null;
  return [campaignId, entityId || '', ...named.map(([n, v]) => `${n}=${v}`)].join('|');
}

/** Whether a draft belongs to this field of this campaign. */
export function draftMatchesField(draft, campaignId, attrs, entityId) {
  if (!draft) return false;
  const key = fieldDraftKey(campaignId, attrs, editsOpenRecord(attrs) ? entityId : '');
  return !!key && key === fieldDraftKey(draft.campaignId, draft.attrs, draft.entityId);
}

/** The drafts worth keeping: well-formed and younger than the TTL. */
export function pruneFieldDrafts(drafts, now = Date.now()) {
  const out = {};
  for (const [key, d] of Object.entries(drafts || {})) {
    if (!d || typeof d !== 'object' || !d.campaignId || !Array.isArray(d.attrs)) continue;
    if (typeof d.value !== 'string' && typeof d.html !== 'string') continue;
    if (!(now - (Number(d.at) || 0) < FIELD_DRAFT_TTL_MS)) continue;
    out[key] = d;
  }
  return out;
}
