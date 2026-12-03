// attentionBadge.js — the one attention badge (design/FACTION-ROADMAP.md
// U4): four states, normal, watch, review and critical, each shown as a
// glyph and a word, with color only as a third cue. Generic on purpose, so
// subsystems other than Factions can feed it later.
//
// Pure render: takes { state, label, glyph, count, reason }.

const escA = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

import { iconText } from './uiIcon.js';

/** The badge. `compact` drops the word for tight spots (the right nav),
 *  keeping the glyph and count; the word stays in the tooltip and for
 *  screen readers. A normal state renders nothing unless `showNormal`. */
export function attentionBadge(att, { compact = false, showNormal = false } = {}) {
  if (!att || (att.state === 'normal' && !showNormal)) return '';
  const count = att.count ? ` ${att.count}` : '';
  const word = compact ? `<span class="sr-only">${escA(att.label)}</span>` : ` ${escA(att.label)}`;
  return `<span class="att-badge att-${escA(att.state)}" title="${escA(att.reason || att.label)}">${iconText(escA(att.glyph))}${word}${count}</span>`;
}
