// helpTip.js — help text as a tooltip icon (direct request, 2026-11-27:
// "Move all help text to tooltip icons"). An explanation that used to sit
// on the page as a dim paragraph is now a small ⓘ whose text shows on hover,
// or on tap/keyboard focus (it takes focus, so phones show it too). Pure
// CSS (.help-tip in styles/cockpit.css): no listener, no state.
//
// `text` is the same HTML-safe text the paragraph held (already escaped
// where it carried campaign values); tags are dropped, since a tooltip is
// plain text. Anything a GM must click (a button, a link) stays on the page.

import { uiIcon } from './uiIcon.js';

/** `align: 'end'` opens the tooltip leftward, for an icon near a right edge. */
export function helpTip(text, { align = '' } = {}) {
  const plain = String(text == null ? '' : text).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().replace(/"/g, '&quot;');
  if (!plain) return '';
  return `<span class="help-tip${align === 'end' ? ' help-tip-end' : ''}" tabindex="0" role="note" aria-label="${plain}" data-tip="${plain}">${uiIcon('info')}</span>`;
}
