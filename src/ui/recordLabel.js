// recordLabel.js — what a record is, said the same way everywhere
// (design/GRAPHIC-DESIGN-SPEC.md 5.3): the class label above its title
// ("LOCATION / PLANET"), its status mark, and its picture. Real data only.

import { uiIcon } from './uiIcon.js';
import { imageSrc } from './imageSrc.js';
import { typeArt, entityArt } from './mapArt.js';
import { entityTypeLabel } from '../domain/entities.js';
import { hasCharacterTag } from '../domain/statblocks.js';
import { getGalleryImage } from '../domain/gallery.js';
import { PLACE_KIND_LABEL } from '../domain/wiki.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "PC", "Location / Planet", "Faction / Merchant guild". */
export function recordLabel(doc, e) {
  const kind = e.type === 'npc' && hasCharacterTag(e) ? 'PC' : entityTypeLabel(e.type, doc.settings && doc.settings.genrePack) || 'Entity';
  const sub = e.type === 'location' ? PLACE_KIND_LABEL[e.placeKind] : e.type === 'faction' ? e.factionType : '';
  return sub ? `${kind} / ${sub}` : kind;
}

// Shape first, then color: a filled dot, a check (a wax seal in fantasy), a
// hollow dot. The word is always there too.
const STATUS = {
  active: ['active', ''], complete: ['done', uiIcon('check')], resolved: ['done', uiIcon('check')], inactive: ['off', ''], paused: ['off', ''],
};

/** An Encounter's or Conflict's status, or '' for anything else. */
export function recordStatus(e) {
  const status = e.type === 'conflict' ? e.status : e.type === 'faction-conflict' ? e.conflictStatus : '';
  if (!STATUS[status]) return '';
  const [cls, mark] = STATUS[status];
  return `<span class="record-status record-${cls}"><span class="record-mark" aria-hidden="true">${mark}</span>${status === 'inactive' ? 'Set aside' : status[0].toUpperCase() + status.slice(1)}</span>`;
}

/** Its picture, or its kind's drawing. */
export function recordThumb(doc, e) {
  const src = e.thumbnailId ? imageSrc(getGalleryImage(doc, e.thumbnailId)) : '';
  return `<span class="record-thumb" aria-hidden="true">${src ? `<img src="${esc(src)}" alt="">` : entityArt(doc, e)}</span>`;
}
