// searchPanel.js — renders Universal Search results from the pure
// universalSearch() function. Click handling lives in shell.js's delegated
// click handler, same as every other panel; this module only formats HTML.
//
// It is also the quick switcher (Ctrl/Cmd+K, design/WIKI-ROADMAP.md W5):
// pages match by name, other names, tags and text; filters narrow pages by
// type, tag and who can see them; with nothing typed, it lists the pages
// viewed recently.

import { universalSearch, pageTags } from '../domain/search.js';
import { getEntity, entityTypeLabel, ENTITY_TYPES } from '../domain/entities.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The filter row under the search box. */
export function renderSearchFilters(doc, filters = {}) {
  const genre = doc.settings && doc.settings.genrePack;
  const opt = (value, label, cur) => `<option value="${esc(value)}"${value === (cur || '') ? ' selected' : ''}>${esc(label)}</option>`;
  return `
    <select data-search-filter="type" aria-label="Kind of page">${opt('', 'Every kind', filters.type)}${ENTITY_TYPES.map((t) => opt(t, entityTypeLabel(t, genre), filters.type)).join('')}</select>
    <select data-search-filter="tag" aria-label="Tag">${opt('', 'Any tag', filters.tag)}${pageTags(doc).map((t) => opt(t, `#${t}`, filters.tag)).join('')}</select>
    <select data-search-filter="visibility" aria-label="Who can see it">${opt('', 'GM and players', filters.visibility)}${opt('gm', 'GM only', filters.visibility)}${opt('players', 'Shared with players', filters.visibility)}${opt('public', 'Public', filters.visibility)}</select>`;
}

export function renderSearchPanel(doc, query, loadedDocKeys, { filters = {}, recent = [] } = {}) {
  const q = String(query || '').trim();
  const filtering = !!(filters.type || filters.tag || filters.visibility);
  if (!q && !filtering) {
    const pages = recent.map((id) => getEntity(doc, id)).filter(Boolean);
    const hint = '<p class="ws-placeholder">Type to search pages (names, other names, tags and text), the Journal, oracle tables, documents, Party and Colony. Enter opens the first result.</p>';
    if (!pages.length) return hint;
    return `<h4 class="search-group-head">Recently viewed</h4>${pages.map((e) => `<button class="search-result-row" data-search-recent="${esc(e.id)}">
      <span class="search-result-label">${esc(e.name || 'Unnamed')}</span>
      <span class="search-result-sub dim small">${esc(entityTypeLabel(e.type, doc.settings && doc.settings.genrePack))}</span>
    </button>`).join('')}${hint}`;
  }
  const results = universalSearch(doc, q, { loadedDocKeys, filters });
  if (!results.length) return `<p class="ws-placeholder">${q ? `No matches for "${esc(q)}"` : 'No pages match these filters'}.</p>`;
  let out = '';
  let lastCategory = null;
  results.forEach((item, i) => {
    const head = item.category === 'Entities' ? 'Pages' : item.category;
    if (item.category !== lastCategory) { out += `<h4 class="search-group-head">${esc(head)}</h4>`; lastCategory = item.category; }
    out += `<button class="search-result-row" data-search-result="${i}">
      <span class="search-result-label">${esc(item.label)}</span>
      ${item.sublabel ? `<span class="search-result-sub dim small">${esc(item.sublabel)}</span>` : ''}
    </button>`;
  });
  return out;
}
