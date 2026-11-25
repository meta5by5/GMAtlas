// imageTransfer.js — moving gallery images (every portrait, thumbnail,
// token and map background) between campaigns and devices without them
// passing through a server (design/adr/image-transfer.md). Pure/DOM-free:
// the caller supplies `lookup(blobKey)` (the bytes as a data: URL, or
// nothing when they aren't on this device) and does the hashing and storing.
//
// Three things live here:
//   - which images belong to a set of entities, so a content pack can carry
//     them (entityImageIds);
//   - an images-only file, for filling in bytes that sync never carries
//     (exportImagePack / importImagePack);
//   - each image's source (a picked file or a link), recorded when it's
//     added, so another device whose synced record arrived without bytes can
//     get the same file itself (imagesAwaitingSource).

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
function freshId() { return 'img_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

// Sources another device can fetch for itself (a picked file can't be).
const fetchable = (src) => !!src && (src.kind === 'link' || src.kind === 'drive');
const isInline = (v) => typeof v === 'string' && v.startsWith('data:');
const images = (campaign) => (campaign && campaign.gallery && Array.isArray(campaign.gallery.images) ? campaign.gallery.images : []);
const entityItems = (campaign) => (campaign && campaign.entities && Array.isArray(campaign.entities.items) ? campaign.entities.items : []);
const nameKey = (n) => String(n || '').trim().toLowerCase();

export const IMAGE_PACK_KIND = 'image-pack';

// --- sources ----------------------------------------------------------------

/** A pasted image link, cleaned up: https only. A Google Drive share link
 *  (…/file/d/ID/view, …/open?id=ID, …/uc?id=ID) becomes the direct
 *  download form. Returns '' for anything unusable. */
export function normalizeImageLink(raw) {
  const text = String(raw || '').trim();
  let u;
  try { u = new URL(text); } catch { return ''; }
  if (u.protocol !== 'https:') return '';
  if (/(^|\.)drive\.google\.com$/.test(u.hostname)) {
    const m = u.pathname.match(/\/file\/d\/([\w-]+)/);
    const id = (m && m[1]) || u.searchParams.get('id');
    if (id) return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  }
  return u.toString();
}

// `dim`: the size its thumbnail was drawn at, so another device draws it the same.
const dimOf = (src) => (Number(src.dim) > 0 ? { dim: Math.round(Number(src.dim)) } : {});

/** The `source` an image records: a picked file (`{kind: 'file', name,
 *  size, type, key}`, `key` being the file's content key), a link
 *  (`{kind: 'link', url, name}`) or a Google Drive file (`{kind: 'drive',
 *  fileId, name, size, type, key}`, design/adr/google-drive.md). Anything
 *  else is null. */
export function makeImageSource(src) {
  if (!src || typeof src !== 'object') return null;
  if (src.kind === 'link') {
    const url = normalizeImageLink(src.url);
    return url ? { kind: 'link', url, name: String(src.name || '').slice(0, 200), ...dimOf(src) } : null;
  }
  if (src.kind === 'drive') {
    const fileId = String(src.fileId || '').trim();
    if (!/^[\w-]+$/.test(fileId)) return null;
    const out = { kind: 'drive', fileId, name: String(src.name || 'image').slice(0, 200), size: Number(src.size) || 0, type: String(src.type || ''), ...dimOf(src) };
    if (src.key) out.key = String(src.key);
    return out;
  }
  if (src.kind === 'file' && src.key) {
    return { kind: 'file', name: String(src.name || 'image').slice(0, 200), size: Number(src.size) || 0, type: String(src.type || ''), key: String(src.key), ...dimOf(src) };
  }
  return null;
}

/** Whether a gallery record's bytes are on this device. */
export function imageHasBytes(img, has) {
  if (!img) return false;
  if (isInline(img.dataUrl)) return true;
  return !!(img.blobKey && has(img.blobKey));
}

/** Images whose bytes aren't here but whose source is known, grouped by
 *  source (a thumbnail and its original share one):
 *  `[{source, ids: [gallery id], kind: 'link'|'drive'|'file'}]`. Links come
 *  first, then Drive files, then picked files. */
export function imagesAwaitingSource(campaign, has) {
  const groups = new Map();
  for (const img of images(campaign)) {
    if (!img.source || imageHasBytes(img, has)) continue;
    const k = img.source.kind;
    const id = k === 'link' ? `link:${img.source.url}` : k === 'drive' ? `drive:${img.source.fileId}` : `file:${img.source.key}`;
    if (!groups.has(id)) groups.set(id, { id, kind: img.source.kind, source: img.source, ids: [] });
    groups.get(id).ids.push(img.id);
  }
  const order = { link: 0, drive: 1, file: 2 };
  return [...groups.values()].sort((a, b) => (order[a.kind] ?? 3) - (order[b.kind] ?? 3));
}

/** Records still missing their bytes with no known source (nothing this
 *  device can fetch on its own; an image file can fill them). */
export function imagesMissingNoSource(campaign, has) {
  return images(campaign).filter((img) => !img.source && !imageHasBytes(img, has)).map((img) => img.id);
}

// --- which images go with which entities ------------------------------------

/** Gallery ids that belong to `entityIds`: every image linked to one of
 *  them, each one's thumbnail, and the other half of any thumbnail/original
 *  pair among those. */
export function entityImageIds(campaign, entityIds) {
  const want = new Set(entityIds || []);
  const ids = new Set();
  for (const e of entityItems(campaign)) if (want.has(e.id) && e.thumbnailId) ids.add(e.thumbnailId);
  for (const img of images(campaign)) if (img.entityId && want.has(img.entityId)) ids.add(img.id);
  for (const img of images(campaign)) if (ids.has(img.id) && img.pairId) ids.add(img.pairId);
  const present = new Set(images(campaign).map((i) => i.id));
  return new Set([...ids].filter((id) => present.has(id)));
}

// --- the images-only file ---------------------------------------------------

/** One gallery record as a file carries it: bytes inline (when they're on
 *  this device), its content key kept as `contentKey` so the receiving side
 *  can match it, and its entity's name and type so it can be relinked in
 *  another campaign. Null when there's nothing to carry (no bytes, no link). */
function packRecord(campaign, img, lookup) {
  const copy = clone(img);
  const dataUrl = isInline(img.dataUrl) ? img.dataUrl : (img.blobKey ? lookup(img.blobKey) : undefined);
  if (img.blobKey) copy.contentKey = img.blobKey;
  delete copy.blobKey;
  if (isInline(dataUrl)) copy.dataUrl = dataUrl;
  else {
    delete copy.dataUrl;
    if (!fetchable(img.source)) return null;
  }
  const owner = img.entityId ? entityItems(campaign).find((e) => e.id === img.entityId) : null;
  if (owner) {
    copy.entityName = owner.name || '';
    copy.entityType = owner.type || '';
    if (owner.thumbnailId === img.id) copy.isThumbnail = true;
  }
  return copy;
}

/** Every gallery image (or just `ids`) as a portable file. `missing` counts
 *  records left out because their bytes aren't on this device. */
export function exportImagePack(campaign, lookup, { ids = null } = {}) {
  const look = typeof lookup === 'function' ? lookup : () => undefined;
  const want = ids ? new Set(ids) : null;
  const out = [];
  let missing = 0;
  for (const img of images(campaign)) {
    if (want && !want.has(img.id)) continue;
    const rec = packRecord(campaign, img, look);
    if (rec) out.push(rec); else missing++;
  }
  return {
    app: 'GMAtlas', kind: IMAGE_PACK_KIND, schemaVersion: campaign && campaign.schemaVersion,
    campaignId: (campaign && campaign.meta && campaign.meta.id) || '', images: out, missing,
  };
}

/** Whether `obj` looks like an images-only file. */
export function isImagePack(obj) {
  return !!obj && typeof obj === 'object' && obj.kind === IMAGE_PACK_KIND && Array.isArray(obj.images);
}

/** Brings an images-only file into a campaign. For each image:
 *  - the same record (by id or content key) whose bytes aren't here gets
 *    them: returned in `fill` as `{blobKey, dataUrl}` for the store to save
 *    (the document doesn't change), or written inline when the record has
 *    no key yet;
 *  - the same record that already has its bytes is skipped;
 *  - anything else is added, relinked to its entity by id, else by name
 *    and type, else left unlinked, and made that entity's thumbnail if it
 *    was one and the entity has none.
 *  `has(blobKey)` says whether bytes are already on this device.
 *  Returns `{campaign, fill, added, filled, skipped}`. */
export function importImagePack(campaign, pack, { has = () => false } = {}) {
  const next = clone(campaign);
  const result = { campaign: next, fill: [], added: 0, filled: 0, skipped: 0 };
  if (!isImagePack(pack)) return result;
  if (!next.gallery || typeof next.gallery !== 'object') next.gallery = {};
  if (!Array.isArray(next.gallery.images)) next.gallery.images = [];
  const gallery = next.gallery.images;
  const ents = entityItems(next);
  const idMap = new Map();
  const addedRecs = [];
  for (const rec of pack.images) {
    if (!rec || typeof rec !== 'object') continue;
    const bytes = isInline(rec.dataUrl) ? rec.dataUrl : '';
    const existing = gallery.find((g) => g.id === rec.id) || (rec.contentKey ? gallery.find((g) => g.blobKey === rec.contentKey) : null);
    if (existing) {
      idMap.set(rec.id, existing.id);
      if (imageHasBytes(existing, has) || !bytes) { result.skipped++; continue; }
      if (existing.blobKey) result.fill.push({ blobKey: existing.blobKey, dataUrl: bytes });
      else existing.dataUrl = bytes;
      if (!existing.source && rec.source) existing.source = makeImageSource(rec.source) || undefined;
      result.filled++;
      continue;
    }
    if (!bytes && !fetchable(rec.source)) { result.skipped++; continue; }
    const copy = clone(rec);
    copy.id = gallery.some((g) => g.id === rec.id) ? freshId() : (rec.id || freshId());
    idMap.set(rec.id, copy.id);
    let owner = rec.entityId ? ents.find((e) => e.id === rec.entityId) : null;
    if (!owner && rec.entityName) owner = ents.find((e) => nameKey(e.name) === nameKey(rec.entityName) && (!rec.entityType || e.type === rec.entityType)) || null;
    copy.entityId = owner ? owner.id : null;
    if (owner && rec.isThumbnail && !owner.thumbnailId) owner.thumbnailId = copy.id;
    delete copy.contentKey; delete copy.entityName; delete copy.entityType; delete copy.isThumbnail; delete copy.blobKey;
    if (copy.source) copy.source = makeImageSource(copy.source) || undefined;
    if (!copy.source) delete copy.source;
    gallery.push(copy);
    addedRecs.push(copy);
    result.added++;
  }
  for (const r of addedRecs) r.pairId = r.pairId && idMap.has(r.pairId) ? idMap.get(r.pairId) : null;
  return result;
}

/** Content-pack side: images for the pack's entities (see
 *  contentPack.js), placed into `next` for the entities created from it.
 *  `entityIdMap` maps pack entity ids to campaign ids; `created` is the set
 *  of campaign ids newly made (an entity that already existed keeps its own
 *  images, so re-importing a pack never duplicates them). Mutates `next`. */
export function placePackImagesInPlace(next, packImages, entityIdMap, created) {
  if (!next.gallery || typeof next.gallery !== 'object') next.gallery = {};
  if (!Array.isArray(next.gallery.images)) next.gallery.images = [];
  const gallery = next.gallery.images;
  const ents = entityItems(next);
  const idMap = new Map();
  const placed = [];
  for (const rec of Array.isArray(packImages) ? packImages : []) {
    if (!rec || typeof rec !== 'object') continue;
    const entityId = rec.entityId && entityIdMap.get(rec.entityId);
    if (!entityId || !created.has(entityId)) continue;
    if (!isInline(rec.dataUrl) && !fetchable(rec.source)) continue;
    const copy = clone(rec);
    copy.id = freshId();
    idMap.set(rec.id, copy.id);
    copy.entityId = entityId;
    delete copy.contentKey; delete copy.entityName; delete copy.entityType; delete copy.isThumbnail; delete copy.blobKey;
    if (copy.source) copy.source = makeImageSource(copy.source) || undefined;
    if (!copy.source) delete copy.source;
    gallery.push(copy);
    placed.push(copy);
  }
  for (const r of placed) r.pairId = r.pairId && idMap.has(r.pairId) ? idMap.get(r.pairId) : null;
  for (const e of ents) {
    if (!created.has(e.id) || !e.thumbnailId) continue;
    e.thumbnailId = idMap.get(e.thumbnailId) || null;
  }
  return placed.length;
}
