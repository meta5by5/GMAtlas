// portal/index.js — the portal surface: everything that isn't a campaign,
// with its own layout and stylesheets, distinct from the campaign cockpit
// (design/ACCOUNTS-SYNC-ROADMAP.md section 8).
//
// - The published site (design/adr/published-site.md): the landing page
//   (`#/home`) and the docs (`#/help`, `#/help/section/<id>`,
//   `#/help/<slug>`): getting started, feature guides, FAQ, membership,
//   help. Its pages are Markdown files in content/site/, compiled by the
//   build into data/siteContent.js. Branded with styles/site.css, readable
//   without signing in.
// - Sign-in and Account (portal/account.js) and the open campaign's wiki
//   (`#/wiki`, portal/wiki.js), styled by styles/portal.css.
//
// Routing is the location hash, so Back/Forward, deep links and "open in
// new tab" behave as in any web app; anything that isn't a portal route
// shows the campaign. A brand-new install opened with no route shows the
// landing page first. Rule 4 applies per surface root: one delegated
// listener per event type on the portal root, plus the one window
// `hashchange` listener that switches surfaces.

import { SITE_SECTIONS, SITE_PAGES, SITE_HOME } from '../../data/siteContent.js';
import { renderHelpMarkdown, searchHelp, parsePortalRoute, homeSections } from '../../domain/helpCentre.js';
import { account } from '../../core/account.js';
import {
  bindAccountScreens, signInView, signInRedirect, accountView, enterAccountSection, enterSignIn, oauthView, enterOauth,
  onAccountSubmit, onAccountClick, onAccountChange,
} from './account.js';
import { store } from '../../core/store.js';
import { BUILD } from '../../core/buildInfo.js';
import { activeCampaignsView, bindActiveCampaigns, onActiveCampaignsClick } from './activeCampaigns.js';
import { wikiPortalView, bindWikiPortal, onWikiClick, onWikiInput, onWikiChange, onWikiKeydown, wikiEnabled, wikiEditing, afterWikiPaint, onWikiEditorEvent } from './wiki.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let portalRoot = null;
let appRoot = null;
let campaignTitle = 'GMAtlas';
let query = '';

export function mountPortal(portalEl, appEl) {
  portalRoot = portalEl;
  appRoot = appEl;
  portalEl.addEventListener('input', onInput);
  portalEl.addEventListener('click', onClick);
  portalEl.addEventListener('submit', onSubmit);
  portalEl.addEventListener('change', onChange);
  // The wiki's page switcher: Enter opens the first page, Escape clears.
  portalEl.addEventListener('keydown', (e) => { if (onWikiKeydown(e)) e.stopPropagation(); });
  // The wiki's in-place editor runs the campaign's own handlers for these too.
  portalEl.addEventListener('dblclick', onWikiEditorEvent);
  portalEl.addEventListener('focusout', onWikiEditorEvent);
  portalEl.addEventListener('mousedown', onWikiEditorEvent);
  window.addEventListener('hashchange', route);
  // Account events repaint only the account screens (and the site's
  // header), so a background session refresh never wipes a half-typed
  // search.
  bindAccountScreens(() => { if (current && (current.view === 'account' || current.view === 'sign-in' || current.view === 'oauth')) paint(false); });
  // The wiki pages follow the open campaign as it changes (a page shared,
  // an alias added, an edit made on another device).
  bindWikiPortal(paint);
  bindActiveCampaigns(paint);
  // While a page's editor is showing, it follows the campaign's redraws itself.
  store.subscribe(() => { if (current && isWikiView(current) && !portalRoot.hidden && !wikiEditing()) paint(false); });
  // A brand-new install (no campaign edited yet) opened with no route
  // starts on the landing page. Anyone with a campaign in progress goes
  // straight to it, as before.
  if (isFreshVisit()) history.replaceState(null, '', '#/home');
  route();
}

/** No route at all, and every campaign on this install still untouched. */
function isFreshVisit() {
  const h = location.hash;
  if (h && h !== '#') return false;
  const list = typeof store.listCampaigns === 'function' ? store.listCampaigns() : [];
  return list.length > 0 && list.every((c) => c.edited === false);
}

let current = null;
const isWikiView = (r) => r.view === 'wiki' || r.view === 'wiki-page' || r.view === 'wiki-active' || r.view === 'wiki-timeline';
const SITE_VIEWS = new Set(['home', 'help', 'section', 'article']);
const AREA_LABEL = { site: 'Help', account: 'Account', wiki: 'Wiki' };

function areaOf(r) {
  if (r.view === 'sign-in' || r.view === 'account' || r.view === 'oauth') return 'account';
  if (isWikiView(r)) return 'wiki';
  return 'site';
}

function route() {
  const r = parsePortalRoute(location.hash);
  if (!r) {
    if (!portalRoot.hidden) document.title = campaignTitle;
    portalRoot.hidden = true;
    appRoot.hidden = false;
    current = null;
    return;
  }
  // A campaign's wiki opens in a browser that has been in the campaign
  // before (it kept where it left off: design/adr/resume-session.md); any
  // other browser goes to the startup screen first, as a fresh visit does.
  if (isWikiView(r) && r.view !== 'wiki-active' && !store.readResume()) { location.replace('#/'); return; }
  if (r.view === 'sign-in') {
    const to = signInRedirect();
    if (to) { location.replace(to); return; }
  }
  if (portalRoot.hidden) campaignTitle = document.title;
  appRoot.hidden = true;
  portalRoot.hidden = false;
  if (r.view === 'help') query = '';
  if (r.view === 'account') enterAccountSection(r.section, r.outcome);
  if (r.view === 'sign-in') enterSignIn(r.error);
  if (r.view === 'oauth') enterOauth(r.outcome);
  current = r;
  paint(true);
}

/** Draws the current route. `fresh` is a navigation (scroll to the top);
 *  otherwise an in-place repaint after an account call. */
function paint(fresh) {
  const r = current;
  if (!r) return;
  const area = areaOf(r);
  portalRoot.classList.toggle('is-site', area === 'site');
  if (area === 'site') {
    const content = r.view === 'home' ? homeView()
      : r.view === 'section' ? sectionView(r.section)
        : r.view === 'article' ? articleView(r.slug)
          : helpHome();
    portalRoot.innerHTML = siteFrame(content, r);
  } else {
    const content = r.view === 'wiki-active' ? activeCampaignsView(r)
      : isWikiView(r) ? wikiPortalView(r)
      : r.view === 'sign-in' ? signInView()
        : r.view === 'oauth' ? oauthView()
          : accountView(r.section);
    portalRoot.innerHTML = frame(content, area);
    if (isWikiView(r) && r.view !== 'wiki-active') afterWikiPaint(portalRoot);
  }
  if (fresh) portalRoot.scrollTop = 0;
  // innerHTML ignores `autofocus`; honour it so each sign-in step is ready
  // to type into.
  const focus = portalRoot.querySelector('[autofocus]');
  if (focus) focus.focus();
  const h1 = portalRoot.querySelector('h1');
  document.title = area === 'site'
    ? (r.view === 'home' ? 'GMAtlas · Campaign operating system for game masters' : `${h1 ? h1.textContent : 'Help'} · GMAtlas`)
    : `${h1 ? h1.textContent : AREA_LABEL[area]} · GMAtlas ${AREA_LABEL[area]}`;
}

function onSubmit(e) {
  onAccountSubmit(e);
}

function onChange(e) {
  if (onWikiChange(e)) return;
  onAccountChange(e);
}

function onInput(e) {
  if (onWikiInput(e, portalRoot)) return;
  const search = e.target.closest('[data-help-search]');
  if (!search) return;
  query = search.value;
  const results = portalRoot.querySelector('[data-help-results]');
  if (results) results.innerHTML = query.trim() ? searchResults() : sectionGrid();
}

function onClick(e) {
  if (onAccountClick(e)) return;
  if (current && current.view === 'wiki-active' && onActiveCampaignsClick(e)) return;
  if (onWikiClick(e)) return;
  const jump = e.target.closest('[data-help-jump]');
  if (jump) {
    const target = portalRoot.querySelector(`#${CSS.escape(jump.dataset.helpJump)}`);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (e.target.closest('[data-site-menu]')) {
    const header = portalRoot.querySelector('.site-header');
    if (header) header.classList.toggle('is-open');
  }
}

// --------------------------------------------------------------------------
// The account and wiki frame (portal.css).

function whoLink(cls) {
  const s = account.getState();
  if (s.status === 'signed-in') return `<a class="${cls}" href="#/account" title="${esc(s.user.email)}">${esc(s.user.displayName || s.user.email)}</a>`;
  return s.status === 'unavailable' ? '' : `<a class="${cls}" href="#/account/sign-in">Sign in</a>`;
}

function frame(content, area) {
  const here = (a) => (a === area ? 'aria-current="page"' : '');
  return `
    <header class="portal-topbar">
      <a class="portal-brand" href="${area === 'wiki' ? '#/wiki' : '#/home'}">GMAtlas <span>${AREA_LABEL[area]}</span></a>
      <nav class="portal-nav" aria-label="Portal">
        ${wikiEnabled() ? `<a href="#/wiki" ${here('wiki')}>Wiki</a>` : ''}
        <a href="#/help">Help centre</a>
        <a href="#/account" ${here('account')}>Account</a>
      </nav>
      ${whoLink('portal-who')}
      <a class="portal-back" href="#/">← Back to campaign</a>
    </header>
    <main class="portal-main${area === 'wiki' ? ' is-wide' : ''}">${content}</main>`;
}

// --------------------------------------------------------------------------
// The published site (site.css).

const pageBySlug = (slug) => SITE_PAGES.find((p) => p.slug === slug) || null;
const pagesIn = (sectionId) => SITE_PAGES.filter((p) => p.section === sectionId);
const sectionOf = (page) => SITE_SECTIONS.find((s) => s.id === page.section) || { id: '', label: 'Help', summary: '' };
const sectionHref = (id) => `#/help/section/${id}`;

/** The site's main navigation: the first page of FAQ and Membership when
 *  they hold one page, else their section. */
function navItems() {
  const firstOr = (id, label) => {
    const list = pagesIn(id);
    if (!list.length) return null;
    return { label, href: list.length === 1 ? `#/help/${list[0].slug}` : sectionHref(id), section: id };
  };
  return [
    firstOr('features', 'Features'),
    firstOr('faq', 'FAQ'),
    firstOr('membership', 'Membership'),
    { label: 'Help', href: '#/help', section: '' },
  ].filter(Boolean);
}

function siteFrame(content, r) {
  const page = r.view === 'article' ? pageBySlug(r.slug) : null;
  const activeSection = r.view === 'section' ? r.section : page ? page.section : '';
  const items = navItems();
  const ownSection = items.some((n) => n.section && n.section === activeSection);
  // A page in a section without its own nav item (data, account…) counts as Help.
  const isActive = (item) => (item.section ? item.section === activeSection : r.view !== 'home' && !ownSection);
  const nav = items.map((n) => `<a href="${esc(n.href)}" ${isActive(n) ? 'aria-current="page"' : ''}>${esc(n.label)}</a>`).join('');
  const footerCol = (title, links) => `<div class="site-footer-col"><h2>${esc(title)}</h2><ul>${links.filter(Boolean).map(([l, h]) => `<li><a href="${esc(h)}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  const firstIn = (id) => { const p = pagesIn(id)[0]; return p ? `#/help/${p.slug}` : ''; };
  return `
    <div class="site">
      <button type="button" class="site-skip" data-help-jump="site-content">Skip to content</button>
      <header class="site-header">
        <div class="site-header-inner">
          <a class="site-logo" href="#/home" aria-label="GMAtlas home"><img src="./assets/icon-192.png" alt="" width="32" height="32"><span>GMAtlas</span></a>
          <button type="button" class="site-menu-btn" data-site-menu aria-label="Menu">☰</button>
          <nav class="site-nav" aria-label="Site">${nav}</nav>
          <div class="site-actions">
            ${whoLink('site-link')}
            <a class="site-btn site-btn-primary" href="#/">Open GMAtlas</a>
          </div>
        </div>
      </header>
      <main class="site-main" id="site-content">${content}</main>
      <footer class="site-footer">
        <div class="site-footer-inner">
          <div class="site-footer-brand"><a class="site-logo" href="#/home"><img src="./assets/icon-192.png" alt="" width="28" height="28"><span>GMAtlas</span></a>
            <p>A campaign operating system for solo play and game masters.</p></div>
          ${footerCol('Product', [['Home', '#/home'], ['Feature guides', sectionHref('features')], firstIn('membership') && ['Membership', firstIn('membership')], ['Open GMAtlas', '#/']])}
          ${footerCol('Help', [['Help centre', '#/help'], firstIn('faq') && ['FAQ', firstIn('faq')], firstIn('start') && ['Getting started', firstIn('start')], firstIn('trouble') && ['Troubleshooting', sectionHref('trouble')]])}
          ${footerCol('Account', [account.getState().status === 'signed-in' ? ['Your account', '#/account'] : (account.getState().status === 'unavailable' ? null : ['Sign in', '#/account/sign-in']), firstIn('data') && ['Your data', sectionHref('data')]])}
        </div>
        <div class="site-footer-base">© GMAtlas · v${esc(BUILD.version)}</div>
      </footer>
    </div>`;
}

/** A call to action: a live link, or a disabled button with its note. */
function ctaHtml(page, cls = 'site-btn site-btn-primary') {
  if (!page || !page.ctaLabel) return '';
  if (!page.ctaHref) {
    return `<span class="site-cta-pending"><button type="button" class="${cls}" disabled aria-disabled="true">${esc(page.ctaLabel)}</button>${page.ctaPending ? `<span class="site-cta-note">${esc(page.ctaPending)}</span>` : ''}</span>`;
  }
  const ext = /^https:\/\//.test(page.ctaHref);
  return `<a class="${cls}" href="${esc(page.ctaHref)}"${ext ? ' target="_blank" rel="noreferrer"' : ''}>${esc(page.ctaLabel)}</a>`;
}

function homeView() {
  const home = SITE_HOME || { title: 'GMAtlas', summary: '', body: '', ctaLabel: 'Open GMAtlas', ctaHref: '#/' };
  const { lede, cards } = homeSections(home.body);
  const ledeHtml = lede ? renderHelpMarkdown(lede).html : '';
  const membership = pagesIn('membership')[0];
  const featureCards = cards.map((c) => {
    const text = c.body.replace(/\s*\[[^\]]+\]\([^)]+\)\s*$/, '');
    return `<article class="site-feature">
      <h3>${esc(c.title)}</h3>
      ${renderHelpMarkdown(text).html}
      ${c.link ? `<a class="site-more" href="${esc(c.link.href)}">${esc(c.link.label)} →</a>` : ''}
    </article>`;
  }).join('');
  const sectionCards = SITE_SECTIONS.filter((s) => ['start', 'features', 'faq', 'membership'].includes(s.id)).map((s) => `
    <a class="site-card-link" href="${sectionHref(s.id)}"><strong>${esc(s.label)}</strong><span>${esc(s.summary)}</span></a>`).join('');
  return `
    <section class="site-hero">
      <div class="site-hero-inner">
        <p class="site-eyebrow">For game masters and solo players</p>
        <h1>${esc(home.title)}</h1>
        <p class="site-hero-sub">${esc(home.summary)}</p>
        <div class="site-hero-actions">${ctaHtml(home, 'site-btn site-btn-primary site-btn-lg')}<a class="site-btn site-btn-ghost site-btn-lg" href="${sectionHref('features')}">See how it works</a></div>
        ${ledeHtml ? `<div class="site-hero-lede">${ledeHtml}</div>` : ''}
      </div>
    </section>
    ${featureCards ? `<section class="site-band"><div class="site-band-inner"><h2 class="site-band-title">Everything a session needs, in one place</h2><div class="site-feature-grid">${featureCards}</div></div></section>` : ''}
    ${membership ? `<section class="site-band site-band-alt"><div class="site-band-inner site-split">
      <div><h2 class="site-band-title">${esc(membership.title)}</h2><p>${esc(membership.summary)}</p></div>
      <div class="site-split-actions"><a class="site-btn site-btn-primary" href="#/help/${esc(membership.slug)}">See plans</a></div>
    </div></section>` : ''}
    <section class="site-band"><div class="site-band-inner"><h2 class="site-band-title">Learn your way around</h2><div class="site-card-grid">${sectionCards}</div></div></section>`;
}

function helpHome() {
  return `
    <section class="site-page-hero">
      <h1>How can we help?</h1>
      <p>Guides to every part of GMAtlas, answers to common questions, and help when something isn't right.</p>
      <input class="site-search" type="search" data-help-search placeholder="Search the guides and help" aria-label="Search the guides and help" autocomplete="off">
    </section>
    <div class="site-container" data-help-results>${sectionGrid()}</div>`;
}

function sectionGrid() {
  return `<div class="site-section-grid">${SITE_SECTIONS.map((s) => `
    <section class="site-section-card">
      <h2><a href="${sectionHref(s.id)}">${esc(s.label)}</a></h2>
      <p>${esc(s.summary)}</p>
      <ul>${pagesIn(s.id).slice(0, 6).map((p) => `<li><a href="#/help/${esc(p.slug)}">${esc(p.title)}</a></li>`).join('')}</ul>
      ${pagesIn(s.id).length > 6 ? `<a class="site-more" href="${sectionHref(s.id)}">All ${pagesIn(s.id).length} →</a>` : ''}
    </section>`).join('')}</div>`;
}

function searchResults() {
  const hits = searchHelp(SITE_PAGES, query);
  if (!hits.length) return `<p class="site-empty">Nothing matches “${esc(query.trim())}”. Try fewer or different words.</p>`;
  return `<ul class="site-results" aria-label="Search results">${hits.map((p) => `
    <li><a href="#/help/${esc(p.slug)}"><strong>${esc(p.title)}</strong><span>${esc(sectionOf(p).label)} · ${esc(p.summary)}</span></a></li>`).join('')}</ul>`;
}

function sectionView(id) {
  const section = SITE_SECTIONS.find((s) => s.id === id);
  if (!section) return notFound('That section doesn’t exist.');
  return `
    <section class="site-page-hero is-compact">
      <nav class="site-breadcrumb" aria-label="Breadcrumb"><a href="#/help">Help</a> › <span>${esc(section.label)}</span></nav>
      <h1>${esc(section.label)}</h1>
      <p>${esc(section.summary)}</p>
    </section>
    <div class="site-container"><div class="site-card-grid">${pagesIn(id).map((p) => `
      <a class="site-card-link" href="#/help/${esc(p.slug)}"><strong>${esc(p.title)}</strong><span>${esc(p.summary)}</span></a>`).join('')}</div></div>`;
}

function notFound(text) {
  return `<div class="site-container"><article class="site-article"><h1>Page not found</h1><p>${esc(text)} <a href="#/help">Browse all help</a>.</p></article></div>`;
}

function articleView(slug) {
  const page = pageBySlug(slug);
  if (!page) return notFound('That page doesn’t exist.');
  const section = sectionOf(page);
  const { html, headings } = renderHelpMarkdown(page.body);
  const related = pagesIn(section.id).filter((p) => p.slug !== slug);
  const toc = headings.filter((h) => h.level === 2);
  const updated = page.updated ? new Date(`${page.updated}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  return `
    <div class="site-container">
      <nav class="site-breadcrumb" aria-label="Breadcrumb"><a href="#/help">Help</a> › <a href="${sectionHref(section.id)}">${esc(section.label)}</a></nav>
      <div class="site-article-wrap">
        <article class="site-article${page.layout === 'plans' ? ' is-plans' : ''}">
          <h1>${esc(page.title)}</h1>
          ${page.summary ? `<p class="site-lede">${esc(page.summary)}</p>` : ''}
          ${updated ? `<p class="site-updated">Updated ${esc(updated)}</p>` : ''}
          ${page.layout === 'plans' ? `<div class="site-cta-row">${ctaHtml(page)}</div>` : ''}
          ${html}
          ${page.layout === 'plans' ? `<div class="site-cta-row">${ctaHtml(page)}</div>` : ''}
        </article>
        <aside class="site-aside">
          ${toc.length ? `<h2>On this page</h2><ul class="site-toc">${toc.map((h) => `<li><button type="button" data-help-jump="${esc(h.id)}">${esc(h.text)}</button></li>`).join('')}</ul>` : ''}
          ${related.length ? `<h2>More in ${esc(section.label)}</h2><ul class="site-related">${related.map((p) => `<li><a href="#/help/${esc(p.slug)}">${esc(p.title)}</a></li>`).join('')}</ul>` : ''}
        </aside>
      </div>
    </div>`;
}
