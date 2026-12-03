// ideaMark.js — the mark on anything GMAtlas suggests and nobody has accepted
// yet (design/GRAPHIC-DESIGN-SPEC.md 5.4). Pair it with class="idea" (a dashed
// edge; italic in fantasy), so a suggestion never reads as a fact.

import { uiIcon } from './uiIcon.js';

export function ideaMark() {
  return `<span class="idea-mark" role="img" aria-label="Suggestion" title="A suggestion: nothing changes until you accept it">${uiIcon('lightbulb')}</span>`;
}
