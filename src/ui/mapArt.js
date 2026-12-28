// mapArt.js — draws GMAtlas's own small pictures (data/mapArt.js): a map
// marker, an entity's stand-in picture, a faction's emblem.

import { MAP_ART, EMBLEMS } from '../data/mapArt.js';
import { genreStyleFamily } from '../data/genrePacks.js';

/** 'fantasy' or 'scifi', for a campaign. */
export function artFamily(doc) {
  const s = (doc && doc.settings) || {};
  return genreStyleFamily(s.genrePack, s.statRuleset) === 'fantasy' ? 'fantasy' : 'scifi';
}

export function hasMapArt(key) { return Object.hasOwn(MAP_ART, key); }

/** A drawing as HTML, or '' when there is none by that name. */
export function mapArt(key, family = 'scifi') {
  const art = hasMapArt(key) ? MAP_ART[key] : null;
  const body = typeof art === 'string' ? art : art && art[family];
  return body ? `<svg class="map-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false" data-art="${key}">${body}</svg>` : '';
}

/** What stands in for an entity with no picture. */
export function typeArt(doc, type) { return mapArt(`type-${type}`, artFamily(doc)); }

/** An entity's own drawing: a faction's emblem (its badge), or its kind's
 *  drawing for everything else. Used wherever an entity without a picture
 *  shows an icon. */
export function entityArt(doc, e) {
  return e && e.type === 'faction' ? emblemArt(doc, e.id) : typeArt(doc, e && e.type);
}

/** A faction's emblem: picked from its id, so it stays the same. */
export function emblemArt(doc, id) {
  const set = EMBLEMS[artFamily(doc)];
  let h = 0;
  for (const c of String(id || '')) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return `<svg class="map-art emblem" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="k" fill-rule="evenodd" d="${set[((h ^ (h >>> 13)) >>> 0) % set.length]}"/></svg>`;
}
