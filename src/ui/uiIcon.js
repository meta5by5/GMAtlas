// uiIcon.js — the one way to draw an interface icon
// (design/GRAPHIC-DESIGN-SPEC.md 7.1): uiIcon('x'). It takes the color and
// size of the text beside it. Hidden from screen readers, so a button that
// shows only an icon needs a title or aria-label.

import { ICONS, SYMBOL_ICONS } from '../data/icons.js';

export function uiIcon(name) {
  const body = ICONS[name];
  if (!body) return '';
  return `<svg class="icon" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-icon="${name}">${body}</svg>`;
}

const SYMBOL = /^(\p{Extended_Pictographic}|[\u2190-\u2bff])[\ufe0e\ufe0f]?/u;

/** HTML-safe text that may start with a symbol ("📚 Story Beats"): the same
 *  text with that symbol drawn as an icon. Unknown symbols stay as text. */
export function iconText(html) {
  const s = String(html == null ? '' : html);
  const m = SYMBOL.exec(s);
  const name = m && SYMBOL_ICONS[m[1]];
  return name ? uiIcon(name) + s.slice(m[0].length) : s;
}
