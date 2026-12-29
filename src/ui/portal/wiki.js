// portal/wiki.js — the campaign wiki as a portal page (#/wiki, #/wiki/<id>;
// design/WIKI-ROADMAP.md). Shows the wiki of the campaign open on this
// device, and only when that campaign's Rules Profile has the Wiki plugin
// on. A page reuses the in-campaign Read view (ui/drawers/wiki.js wikiPage),
// so the two can't drift; its links are re-routed here: a page link stays in
// the portal, and so does ✎ Edit, which shows the Entity Editor's own form
// in the page (shell.js renderWikiEditor; its events run through the
// campaign's handlers, so an edit here is an edit there). A new page opens
// in that form too. Journal, Guide and map sources go back to the campaign.

import { uiIcon } from '../uiIcon.js';
import { store } from '../../core/store.js';
import { getEntity, createEntity, setActiveEntity, entityTypeLabel, ENTITY_TYPES } from '../../domain/entities.js';
import { wikiIndex, wikiTopicGroups, unresolvedLinks, setEntityAliases, setEntityVisibility, setPlaceKind, PLACE_KIND_LABEL, sharedWithPlayers } from '../../domain/wiki.js';
import { isModuleVisible } from '../../domain/rulesProfiles.js';
import { wikiPageWithOutline, isRedLinkSpan, wikiExportButton, wikiTimelineHtml } from '../drawers/wiki.js';
import { downloadWiki, downloadWikiPage } from '../wikiDownload.js';
import { searchPages } from '../../domain/search.js';
import { noteViewed, recentIds } from '../recentPages.js';
import { openPanelInCampaign, renderWikiEditor, wikiEditorLayer, dispatchWikiEditorEvent, onShellRender } from '../shell.js';
import { restoreFieldDrafts } from '../fieldDrafts.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Portal-only reading state; the campaign's own Read mode keeps its own.
// `editing` is the page whose editor form is showing.
const state = { playerView: false, search: '', redPick: null, settingsOpen: new Set(), jump: '', graphDepth: 1, editing: '' };
let repaint = () => {};

/** `paint(fresh)` from portal/index.js, called when the campaign changes
 *  while a wiki page is showing. */
export function bindWikiPortal(paint) {
  repaint = paint;
  // The editor follows every campaign redraw (a field saved, a section
  // opened), redrawing only the form so the rest of the page stays put.
  onShellRender(refreshEditor);
}

/** True while a page's editor form is showing; the portal then leaves the
 *  redrawing to refreshEditor. */
export function wikiEditing() {
  const host = document.querySelector('#portal:not([hidden]) [data-wiki-editor]');
  return !!(state.editing && host);
}

function refreshEditor() {
  const host = document.querySelector('#portal:not([hidden]) [data-wiki-editor]');
  if (!state.editing || !host) return;
  // Deleted (here or on another device): back to the wiki's pages.
  if (!getEntity(store.get(), state.editing)) { state.editing = ''; location.hash = '#/wiki'; return; }
  const scroller = host.closest('.portal') || host;
  const top = scroller.scrollTop;
  host.innerHTML = renderWikiEditor(state.editing);
  scroller.scrollTop = top;
  const title = document.querySelector('[data-wiki-editor-title]');
  const e = getEntity(store.get(), state.editing);
  if (title && e) title.textContent = e.name || 'Unnamed';
}

/** After the portal draws a wiki page: the editor's popups go back in. */
export function afterWikiPaint(portalRoot) {
  if (state.editing && portalRoot.querySelector('[data-wiki-editor]')) {
    portalRoot.appendChild(wikiEditorLayer());
    queueMicrotask(restoreFieldDrafts); // text a refresh cut off (ui/fieldDrafts.js)
  }
}

function startEditing(id) {
  state.editing = id;
  // The Entity Editor works on the open entity: this one.
  if (store.get().entities.activeId !== id) store.update((d) => setActiveEntity(d, id));
}

export function wikiEnabled() {
  return isModuleVisible(store.getActiveProfile(), 'wiki');
}

function campaignTitle(doc) {
  return (doc.meta && doc.meta.title) || 'Campaign';
}

function playerToggle() {
  const on = state.playerView;
  return `<button type="button" class="portal-btn${on ? ' is-on' : ''}" data-portal-wiki-player aria-pressed="${on}">${uiIcon('eye')} ${on ? 'Player View on' : 'Player View'}</button>`;
}

function offView(doc) {
  return `<div class="portal-article-wrap"><article class="portal-article">
    <h1>Wiki is off for ${esc(campaignTitle(doc))}</h1>
    <p>This campaign's Rules Profile has the Wiki plugin turned off. Turn it on in Settings › Modules › Visible plugins, or in Settings › Campaigns › Plugins.</p>
    <p><a href="#/wiki/active">${uiIcon('users')} Active Campaigns</a>: the Public pages other GMs share.</p>
    <p><a href="#/">${uiIcon('arrow-left')} Back to campaign</a></p>
  </article></div>`;
}

// The left nav's top-level sections: every entity type, then red links.
const RED = 'red-links';
const validSection = (s) => ENTITY_TYPES.includes(s) || s === RED;

function visibleRows(doc, search) {
  return wikiIndex(doc, { search }).filter((r) => !state.playerView || sharedWithPlayers(r.visibility));
}

function navHtml(doc, { section = '', outline = [], timeline = false } = {}) {
  const genre = doc.settings && doc.settings.genrePack;
  const counts = new Map();
  for (const r of visibleRows(doc, '')) counts.set(r.type, (counts.get(r.type) || 0) + 1);
  const cur = (on) => (on ? ' aria-current="page"' : '');
  const item = (href, label, n, on) => `<li><a href="${href}"${cur(on)}><span>${esc(label)}</span><span class="portal-wiki-count">${n}</span></a></li>`;
  const red = state.playerView ? 0 : unresolvedLinks(doc).length;
  const outlineHtml = outline.length ? `<h2>On this page</h2><ul class="portal-toc">${outline.map((o) => `<li><button type="button" data-help-jump="${esc(o.id)}">${esc(o.title)}</button>${o.sub.length ? `<ul>${o.sub.map((s) => `<li><button type="button" data-help-jump="${esc(s.id)}">${esc(s.title)}</button></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>` : '';
  return `<nav class="portal-wiki-nav" aria-label="Wiki sections">
    <div class="portal-wiki-switch">
      <input class="portal-search" type="search" data-portal-wiki-switch value="${esc(state.jump)}" placeholder="Go to a page (Ctrl+K)" aria-label="Go to a page" autocomplete="off">
      <div data-portal-wiki-switch-results>${switchResultsHtml(doc)}</div>
    </div>
    <ul class="portal-wiki-sections">
      ${item('#/wiki', 'All pages', [...counts.values()].reduce((a, b) => a + b, 0), !section && !outline.length && !timeline)}
      <li><a href="#/wiki/timeline"${cur(timeline)}><span>${uiIcon('hourglass')} Timeline</span></a></li>
      <li><a href="#/wiki/active" data-wiki-active-link><span>${uiIcon('users')} Active Campaigns</span></a></li>
    </ul>
    <h2>Sections</h2>
    <ul class="portal-wiki-sections">
      ${ENTITY_TYPES.map((t) => item(`#/wiki/section/${t}`, entityTypeLabel(t, genre), counts.get(t) || 0, section === t)).join('')}
      ${state.playerView ? '' : item(`#/wiki/section/${RED}`, 'Red links', red, section === RED)}
    </ul>
    ${outlineHtml}
  </nav>`;
}

// The quick switcher (W5): with text, the best-matching pages; without,
// the pages viewed recently. Player View lists only shared pages.
function switchRows(doc) {
  const shown = (e) => !state.playerView || (!!e && sharedWithPlayers(e));
  const q = state.jump.trim();
  if (!q) {
    return recentIds(doc.meta && doc.meta.id).filter((id) => id !== state.viewing).map((id) => getEntity(doc, id)).filter((e) => e && shown(e))
      .map((e) => ({ id: e.id, name: e.name || 'Unnamed', why: '' }));
  }
  return searchPages(doc, q, state.playerView ? { visibility: 'players', playerSafe: true } : {}).slice(0, 8)
    .map((r) => ({ id: r.id, name: r.name, why: r.why }));
}

function switchResultsHtml(doc) {
  const rows = switchRows(doc);
  const q = state.jump.trim();
  if (!rows.length) return q ? `<p class="portal-dim small">No page matches “${esc(q)}”.</p>` : '';
  return `${q ? '' : '<h2>Recently viewed</h2>'}<ul class="portal-link-list portal-switch-list">${rows.map((r) => `<li><a href="#/wiki/${esc(r.id)}">${esc(r.name)}</a>${r.why ? ` <span class="portal-dim small">${esc(r.why)}</span>` : ''}</li>`).join('')}</ul>`;
}

function withNav(doc, nav, content) {
  return `<div class="portal-wiki">${navHtml(doc, nav)}<div class="portal-wiki-content">${content}</div></div>`;
}

function listHtml(section = '') {
  const doc = store.get();
  const rows = visibleRows(doc, state.search).filter((r) => !section || r.type === section);
  if (section === RED) rows.length = 0;
  // Each type is a card of topics — its tags, or for Locations its Zones,
  // Systems and Planets — that open to show their pages (wikiTopicGroups).
  // Closed by default; a search opens them all so every match shows.
  const openAll = !!state.search.trim();
  const rowHtml = (r) => `<li><a href="#/wiki/${esc(r.id)}">${esc(r.name)}</a>${r.placeKind ? ` <span class="portal-dim">${esc(PLACE_KIND_LABEL[r.placeKind])}</span>` : ''}${!state.playerView && sharedWithPlayers(r.visibility) ? ` <span class="portal-dim" title="${r.visibility === 'public' ? 'Public' : 'Shared with players'}">${uiIcon(r.visibility === 'public' ? 'users' : 'eye')}</span>` : ''}</li>`;
  const cards = wikiTopicGroups(doc, rows).map((sec) => `<section class="portal-card">
      <h2>${esc(sec.label)} <span class="portal-dim">${sec.count}</span></h2>
      ${sec.topics.map((t) => `<details class="portal-wiki-topic"${openAll ? ' open' : ''}>
        <summary>${esc(t.label)} <span class="portal-dim">${t.items.length}</span></summary>
        <ul class="portal-link-list">${t.items.map(rowHtml).join('')}</ul>
      </details>`).join('')}
    </section>`).join('');
  const red = state.playerView || (section && section !== RED) ? [] : unresolvedLinks(doc);
  const redCard = red.length ? `<section class="portal-card">
      <h2>Red links <span class="portal-dim">${red.length}</span></h2>
      <p class="portal-dim">Linked to, but no page yet. Pick one to create it in the campaign.</p>
      <ul class="portal-link-list">${red.map((r) => `<li><button type="button" class="wiki-link wiki-redlink" data-wiki-redlink="${esc(r.name)}">${esc(r.name)}</button></li>`).join('')}</ul>
    </section>` : '';
  if (!cards && !redCard) {
    const why = state.search.trim() ? `No pages match “${esc(state.search.trim())}”.`
      : section === RED ? 'No red links: every link points at a page.'
        : state.playerView ? 'No pages here are shared with players yet.'
          : section ? 'No pages in this section yet.'
            : 'No pages yet. Every NPC, location, faction and other entity in the campaign is a page.';
    return `<p class="portal-empty">${why}</p>`;
  }
  return `<div class="portal-card-grid">${cards}${redCard}</div>`;
}

function redPickHtml(doc) {
  if (!state.redPick) return '';
  const genre = doc.settings && doc.settings.genrePack;
  return `<div class="wiki-redlink-pick" role="group" aria-label="Create a page">
    <span>Create “${esc(state.redPick)}” as</span>
    ${ENTITY_TYPES.map((t) => `<button type="button" class="chip sm" data-wiki-create-type="${t}">${esc(entityTypeLabel(t, genre))}</button>`).join('')}
    <button type="button" class="icon-btn" data-wiki-create-cancel aria-label="Cancel">${uiIcon('x')}</button>
  </div>`;
}

function sectionLabel(doc, section) {
  if (section === RED) return 'Red links';
  return entityTypeLabel(section, doc.settings && doc.settings.genrePack);
}

function indexView(section) {
  const doc = store.get();
  const s = validSection(section) && !(section === RED && state.playerView) ? section : '';
  currentSection = s;
  state.viewing = '';
  return withNav(doc, { section: s }, `
    <section class="portal-hero portal-wiki-hero">
      <h1>${s ? `${esc(sectionLabel(doc, s))} <span class="portal-dim">· ${esc(campaignTitle(doc))} wiki</span>` : `${esc(campaignTitle(doc))} wiki`}</h1>
      <div class="portal-wiki-bar">
        <input class="portal-search" type="search" data-portal-wiki-search value="${esc(state.search)}" placeholder="Search pages, aliases, tags" aria-label="Search the wiki" autocomplete="off">
        ${playerToggle()}
        ${wikiExportButton(state.playerView, 'portal-btn')}
        <a class="portal-btn" href="#/wiki/active" title="Campaigns with Public pages, by GM">${uiIcon('users')} Active Campaigns</a>
      </div>
    </section>
    ${redPickHtml(doc)}
    <div data-portal-wiki-results>${listHtml(s)}</div>`);
}

function pageView(id) {
  const doc = store.get();
  const e = getEntity(doc, id);
  if (!e) {
    return withNav(doc, {}, `<article class="portal-article"><h1>Page not found</h1><p>No page with that link in ${esc(campaignTitle(doc))}. <a href="#/wiki">Browse the wiki</a>.</p></article>`);
  }
  if (state.viewing !== id) { state.viewing = id; state.jump = ''; noteViewed(id, doc.meta && doc.meta.id); }
  if (state.editing && state.editing !== id) state.editing = '';
  if (state.editing === id && !state.playerView) return editView(doc, e);
  const ui = { wikiPlayerView: state.playerView, wikiRedLinkPick: state.redPick, wikiSettingsOpen: state.settingsOpen, wikiGraphDepth: state.graphDepth };
  const { html, outline } = wikiPageWithOutline(doc, e, ui);
  const hidden = state.playerView && !sharedWithPlayers(e);
  return withNav(doc, { section: hidden ? '' : e.type, outline }, `
    <nav class="portal-breadcrumb" aria-label="Breadcrumb"><a href="#/wiki">Wiki</a> › ${hidden ? '' : `<a href="#/wiki/section/${esc(e.type)}">${esc(sectionLabel(doc, e.type))}</a> › `}<span>${esc(hidden ? 'Hidden page' : e.name || 'Unnamed')}</span></nav>
    <div class="portal-wiki-page">${html}</div>`);
}

// A page being edited: the Entity Editor's form, in the wiki.
function editView(doc, e) {
  return withNav(doc, { section: e.type }, `
    <nav class="portal-breadcrumb" aria-label="Breadcrumb"><a href="#/wiki">Wiki</a> › <a href="#/wiki/section/${esc(e.type)}">${esc(sectionLabel(doc, e.type))}</a> › <a href="#/wiki/${esc(e.id)}">${esc(e.name || 'Unnamed')}</a> › <span>Edit</span></nav>
    <div class="portal-wiki-editbar">
      <h1>${uiIcon('pencil')} <span data-wiki-editor-title>${esc(e.name || 'Unnamed')}</span></h1>
      <button type="button" class="portal-btn" data-portal-wiki-done title="Back to the page">${uiIcon('check')} Done</button>
    </div>
    <div class="portal-wiki-editor" data-wiki-editor>${renderWikiEditor(e.id)}</div>`);
}

// The section the index is showing, so a search keeps to it.
let currentSection = '';

/** The content for a wiki route, inside the portal frame. */
export function wikiPortalView(route) {
  if (!wikiEnabled()) return offView(store.get());
  if (route.view === 'wiki-timeline') return timelineView();
  return route.view === 'wiki-page' ? pageView(route.id) : indexView(route.section || '');
}

// The campaign Timeline as a wiki page: each Encounter and place links to
// its page; Player View shows only what is shared (domain/wikiTimeline.js).
function timelineView() {
  const doc = store.get();
  state.viewing = '';
  return withNav(doc, { timeline: true }, `
    <nav class="portal-breadcrumb" aria-label="Breadcrumb"><a href="#/wiki">Wiki</a> › <span>Timeline</span></nav>
    <section class="portal-hero portal-wiki-hero">
      <h1>Timeline <span class="portal-dim">· ${esc(campaignTitle(doc))} wiki</span></h1>
      <div class="portal-wiki-bar">${playerToggle()}</div>
    </section>
    <article class="portal-article portal-wiki-timeline">${wikiTimelineHtml(doc, { player: state.playerView, link: (id, name) => `<a href="#/wiki/${esc(id)}">${esc(name)}</a>` })}</article>`);
}

function backToCampaign(then) {
  location.hash = '#/';
  then();
}

/** The portal root's click listener hands wiki clicks here; true when it
 *  handled one. */
export function onWikiClick(e) {
  const t = e.target;
  if (t.closest('[data-portal-wiki-done]')) { state.editing = ''; repaint(false); return true; }
  if (inEditor(t)) {
    // Read, an entity's peek or link: that page, here in the wiki.
    if (t.closest('[data-wiki-read], [data-wiki-portal]')) { state.editing = ''; repaint(false); return true; }
    const go = t.closest('[data-entity-peek], [data-open-entity]');
    if (go) { e.preventDefault(); location.hash = `#/wiki/${go.dataset.entityPeek || go.dataset.openEntity}`; return true; }
    dispatchWikiEditorEvent(e);
    return true;
  }
  if (!t.closest('.portal-main')) return false;
  const span = t.closest('.wiki-page .mention-link');
  if (span && isRedLinkSpan(span) && !state.playerView) { state.redPick = span.dataset.mentionName || null; repaint(false); return true; }
  const go = t.closest('[data-open-entity], [data-wiki-open]');
  if (go) { e.preventDefault(); location.hash = `#/wiki/${go.dataset.openEntity || go.dataset.wikiOpen}`; return true; }
  const depth = t.closest('[data-wiki-graph-depth]');
  if (depth) { state.graphDepth = Number(depth.dataset.wikiGraphDepth) === 2 ? 2 : 1; repaint(false); return true; }
  // Markdown export (W6): the whole wiki, or this page, as the view shows it.
  const exp = t.closest('[data-wiki-export]');
  if (exp) { downloadWiki(store.get(), { player: exp.dataset.wikiExport === 'players' }); return true; }
  const expPage = t.closest('[data-wiki-export-page]');
  if (expPage) { downloadWikiPage(store.get(), expPage.dataset.wikiExportPage, { player: expPage.dataset.wikiExportCopy === 'players' }); return true; }
  if (t.closest('[data-portal-wiki-player], [data-wiki-player-view]')) { state.playerView = !state.playerView; state.redPick = null; repaint(false); return true; }
  const red = t.closest('[data-wiki-redlink]');
  if (red) { state.redPick = red.dataset.wikiRedlink; repaint(false); return true; }
  if (t.closest('[data-wiki-create-cancel]')) { state.redPick = null; repaint(false); return true; }
  const create = t.closest('[data-wiki-create-type]');
  if (create && state.redPick) {
    const name = state.redPick;
    state.redPick = null;
    let id = null;
    store.update((d) => { const r = createEntity(d, { type: create.dataset.wikiCreateType, name }); id = r.id; return r.campaign; });
    // The new page opens in its editor, here in the wiki.
    if (id) { startEditing(id); location.hash = `#/wiki/${id}`; }
    return true;
  }
  const vis = t.closest('[data-entity-visibility]');
  if (vis) {
    const [id, value] = vis.dataset.entityVisibility.split('::');
    store.update((d) => setEntityVisibility(d, id, value));
    repaint(false);
    return true;
  }
  const edit = t.closest('[data-wiki-edit]');
  if (edit) { startEditing(edit.dataset.wikiEdit); repaint(false); return true; }
  const settings = t.closest('[data-wiki-settings-toggle]');
  if (settings) {
    const id = settings.dataset.wikiSettingsToggle;
    if (state.settingsOpen.has(id)) state.settingsOpen.delete(id); else state.settingsOpen.add(id);
    repaint(false);
    return true;
  }
  if (t.closest('[data-wiki-source-journal]')) { backToCampaign(() => openPanelInCampaign('journal')); return true; }
  const guide = t.closest('[data-wiki-source-guide]');
  if (guide) { backToCampaign(() => openPanelInCampaign('guide', { guideId: guide.dataset.wikiSourceGuide })); return true; }
  const map = t.closest('[data-map-open]');
  if (map) { e.preventDefault(); backToCampaign(() => openPanelInCampaign(null, { mapKey: map.dataset.mapOpen })); return true; }
  return false;
}

const inEditor = (t) => !!(t && t.closest && t.closest('[data-wiki-editor], [data-wiki-editor-layer]'));

/** The editor's other events (double-click, focus leaving a field, a
 *  press before a click), handed over by the portal root's listeners. */
export function onWikiEditorEvent(e) {
  if (!inEditor(e.target)) return false;
  dispatchWikiEditorEvent(e);
  return true;
}

export function onWikiInput(e, resultsRoot) {
  if (onWikiEditorEvent(e)) return true;
  const jump = e.target.closest('[data-portal-wiki-switch]');
  if (jump) {
    state.jump = jump.value;
    const box = resultsRoot.querySelector('[data-portal-wiki-switch-results]');
    if (box) box.innerHTML = switchResultsHtml(store.get());
    return true;
  }
  const search = e.target.closest('[data-portal-wiki-search]');
  if (!search) return false;
  state.search = search.value;
  const results = resultsRoot.querySelector('[data-portal-wiki-results]');
  if (results) results.innerHTML = listHtml(currentSection);
  return true;
}

/** The portal root's keydown listener hands keys here. In the page
 *  switcher, Enter opens the first page listed and Escape clears it. */
export function onWikiKeydown(e) {
  const jump = e.target.closest && e.target.closest('[data-portal-wiki-switch]');
  if (!jump) return false;
  if (e.key === 'Enter') {
    const first = jump.closest('.portal-wiki-switch').querySelector('[data-portal-wiki-switch-results] a');
    if (first) { e.preventDefault(); location.hash = first.getAttribute('href'); }
    return true;
  }
  if (e.key === 'Escape') { state.jump = ''; jump.value = ''; jump.blur(); repaint(false); return true; }
  return false;
}

export function onWikiChange(e) {
  if (onWikiEditorEvent(e)) return true;
  const t = e.target;
  const aliases = t.closest('[data-wiki-aliases]');
  if (aliases) { store.update((d) => setEntityAliases(d, aliases.dataset.wikiAliases, t.value)); return true; }
  const place = t.closest('[data-wiki-place-kind]');
  if (place) { store.update((d) => setPlaceKind(d, place.dataset.wikiPlaceKind, t.value)); return true; }
  return false;
}
