// pdfViewer.js — GMAtlas's own PDF view (direct request, 2026-12-25: "The
// PDF view on all platforms must offer the search capability and hide the
// download or save-as option where possible"). A browser's built-in viewer
// has a download button no page can hide, and a phone often shows no inline
// PDF at all, so documents are drawn with the vendored PDF.js instead:
// pages on canvases (no file link to save), a search box over the whole
// document with every match highlighted, page and zoom controls.
//
// Browser-only, like mechanicsScan.js. Its controls are plain data-pdf-*
// attributes routed by shell.js's delegated handlers (rule 4); the only
// observer here is an IntersectionObserver, which draws pages as they
// scroll into view and frees those far away.

import { uiIcon } from './uiIcon.js';
import { configureWorker } from './mechanicsScan.js';

let state = null;
let workerScript = null;
const MAX_DPR = 2;

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ');

/** PDF.js, ready to open a document: over http(s) with its worker; under
 *  file:// (where a worker cannot load) with the worker script run on the
 *  page instead. Null when PDF.js is not there. */
async function pdfLib() {
  const lib = typeof window !== 'undefined' && window.pdfjsLib;
  if (!lib) return null;
  if (location.protocol === 'file:' && !globalThis.pdfjsWorker) {
    workerScript = workerScript || new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = './assets/vendor/pdfjs/pdf.worker.min.js';
      s.onload = () => resolve(true);
      s.onerror = () => { workerScript = null; resolve(false); };
      document.head.appendChild(s);
    });
    await workerScript;
  }
  configureWorker(lib);
  return lib;
}

/** Whether GMAtlas can draw PDFs itself here. */
export function canViewPdf() {
  return typeof window !== 'undefined' && !!window.pdfjsLib;
}

function toolbarHtml() {
  return `<div class="pdfv-bar" role="toolbar" aria-label="Document">
    <span class="pdfv-group">
      <button type="button" class="icon-btn" data-pdf-act="prev" title="Previous page" aria-label="Previous page">${uiIcon('chevron-up')}</button>
      <input type="number" min="1" class="pdfv-page-input" data-pdf-page-input aria-label="Page" value="1">
      <span class="dim small">/ <span data-pdf-page-count>…</span></span>
      <button type="button" class="icon-btn" data-pdf-act="next" title="Next page" aria-label="Next page">${uiIcon('chevron-down')}</button>
    </span>
    <span class="pdfv-group">
      <button type="button" class="icon-btn" data-pdf-act="zoom-out" title="Zoom out" aria-label="Zoom out">${uiIcon('zoom-out')}</button>
      <button type="button" class="btn ghost sm pdfv-zoom" data-pdf-act="fit" title="Fit to width" data-pdf-zoom>100%</button>
      <button type="button" class="icon-btn" data-pdf-act="zoom-in" title="Zoom in" aria-label="Zoom in">${uiIcon('zoom-in')}</button>
    </span>
    <span class="pdfv-group pdfv-search">
      ${uiIcon('search')}
      <input type="search" class="pdfv-search-input" data-pdf-search placeholder="Search this document" aria-label="Search this document" autocomplete="off">
      <span class="dim small pdfv-search-count" data-pdf-search-count aria-live="polite"></span>
      <button type="button" class="icon-btn" data-pdf-act="find-prev" title="Previous match (Shift+Enter)" aria-label="Previous match">${uiIcon('arrow-up')}</button>
      <button type="button" class="icon-btn" data-pdf-act="find-next" title="Next match (Enter)" aria-label="Next match">${uiIcon('arrow-down')}</button>
    </span>
  </div>
  <div class="pdfv-pages" data-pdf-scroll><p class="dim small pdfv-loading">Opening…</p></div>`;
}

/** Shows a PDF in `host` (an element the shell keeps between renders),
 *  at `page`. The same document again only moves to the page. Resolves to
 *  false when PDF.js cannot open it, so the caller can fall back. */
export async function showPdf(host, src, { page = null } = {}) {
  const url = String(src || '').split('#')[0];
  if (state && state.host === host && state.url === url) {
    if (page && page !== state.requestedPage) { state.requestedPage = page; gotoPdfPage(page); }
    return true;
  }
  closePdf();
  // Recorded before the first await, so a render while PDF.js loads sees
  // this document already opening and does not open it a second time.
  const token = {};
  state = { host, url, token, lib: null, pdf: null, pages: [], zoom: 1, fitScale: 1, current: 1, requestedPage: page, query: '', matches: [], matchIndex: -1, texts: new Map(), ratios: new Map(), observer: null, searchTimer: null, searchRun: null };
  const lib = await pdfLib();
  if (!state || state.token !== token) return false;
  if (!lib) { closePdf(); return false; }
  state.lib = lib;
  host.innerHTML = toolbarHtml();
  let pdf;
  try {
    pdf = await lib.getDocument({ url, isEvalSupported: false }).promise;
  } catch {
    if (state && state.token === token) { closePdf(); }
    return false;
  }
  if (!state || state.token !== token) { pdf.destroy(); return true; }
  state.pdf = pdf;
  host.querySelector('[data-pdf-page-count]').textContent = String(pdf.numPages);
  host.querySelector('[data-pdf-page-input]').max = String(pdf.numPages);
  const first = await pdf.getPage(1);
  if (!state || state.token !== token) return true;
  state.baseSize = first.getViewport({ scale: 1 });
  layoutPages();
  // A page asked for while it loaded wins over the first one.
  if (state.requestedPage) gotoPdfPage(state.requestedPage, { instant: true });
  return true;
}

/** Closes the PDF on show (another document, or the viewer hidden). */
export function closePdf() {
  if (!state) return;
  if (state.observer) state.observer.disconnect();
  clearTimeout(state.searchTimer);
  if (state.pdf) state.pdf.destroy();
  if (state.host) state.host.innerHTML = '';
  state = null;
}

export function isPdfShown(host) { return !!(state && state.host === host); }

function scale() { return state.fitScale * state.zoom; }

function scroller() { return state && state.host.querySelector('[data-pdf-scroll]'); }

// Every page as a box of its size; drawn only when near the view.
function layoutPages() {
  const box = scroller();
  if (!box || !state.pdf) return;
  const width = Math.max(200, (box.clientWidth || state.host.clientWidth || 800) - 24);
  state.fitScale = width / state.baseSize.width;
  const s = scale();
  if (state.observer) state.observer.disconnect();
  box.innerHTML = '';
  state.pages = [];
  for (let n = 1; n <= state.pdf.numPages; n++) {
    const el = document.createElement('div');
    el.className = 'pdfv-page';
    el.dataset.pdfPage = String(n);
    el.style.width = `${Math.round(state.baseSize.width * s)}px`;
    el.style.height = `${Math.round(state.baseSize.height * s)}px`;
    box.appendChild(el);
    state.pages.push({ n, el, drawn: false, drawing: null, viewport: null });
  }
  const zoomBtn = state.host.querySelector('[data-pdf-zoom]');
  if (zoomBtn) zoomBtn.textContent = `${Math.round(state.zoom * 100)}%`;
  state.observer = new IntersectionObserver(onSeen, { root: box, rootMargin: '800px 0px', threshold: [0, 0.01, 0.25, 0.5, 0.75, 1] });
  for (const p of state.pages) state.observer.observe(p.el);
}

function onSeen(entries) {
  if (!state) return;
  for (const e of entries) {
    const p = state.pages[Number(e.target.dataset.pdfPage) - 1];
    if (!p) continue;
    if (e.isIntersecting) drawPage(p); else freePage(p);
    // How much of each page is actually on screen (not the margin).
    const view = e.rootBounds;
    const r = e.boundingClientRect;
    const visible = view ? Math.max(0, Math.min(r.bottom, view.bottom) - Math.max(r.top, view.top)) : 0;
    state.ratios.set(p.n, visible);
  }
  let best = state.current; let most = -1;
  for (const [n, v] of state.ratios) if (v > most) { most = v; best = n; }
  if (most > 0 && best !== state.current) {
    state.current = best;
    const input = state.host.querySelector('[data-pdf-page-input]');
    if (input && document.activeElement !== input) input.value = String(best);
  }
}

async function drawPage(p) {
  if (p.drawn || p.drawing) return;
  const token = state.token;
  p.drawing = (async () => {
    const page = await state.pdf.getPage(p.n);
    if (!state || state.token !== token) return;
    const viewport = page.getViewport({ scale: scale() });
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;
    p.el.style.width = `${Math.floor(viewport.width)}px`;
    p.el.style.height = `${Math.floor(viewport.height)}px`;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
    if (!state || state.token !== token) return;
    p.el.replaceChildren(canvas);
    p.viewport = viewport;
    p.drawn = true;
    highlightPage(p);
  })().catch(() => {}).finally(() => { p.drawing = null; });
}

function freePage(p) {
  if (!p.drawn) return;
  p.el.replaceChildren();
  p.drawn = false;
}

/** Moves to page `n`. */
export function gotoPdfPage(n, { instant = false } = {}) {
  if (!state || !state.pages.length) return;
  const target = Math.min(state.pages.length, Math.max(1, Number(n) || 1));
  const box = scroller();
  const el = state.pages[target - 1].el;
  box.scrollTo({ top: el.offsetTop - box.offsetTop - 8, behavior: instant ? 'auto' : 'smooth' });
  state.current = target;
  const input = state.host.querySelector('[data-pdf-page-input]');
  if (input) input.value = String(target);
}

/** A toolbar button (data-pdf-act). */
export function pdfAction(act) {
  if (!state) return;
  if (act === 'prev') return gotoPdfPage(state.current - 1);
  if (act === 'next') return gotoPdfPage(state.current + 1);
  if (act === 'find-next') return findStep(1);
  if (act === 'find-prev') return findStep(-1);
  if (act === 'zoom-in' || act === 'zoom-out' || act === 'fit') {
    const keep = state.current;
    state.zoom = act === 'fit' ? 1 : Math.min(4, Math.max(0.4, state.zoom * (act === 'zoom-in' ? 1.25 : 0.8)));
    layoutPages();
    gotoPdfPage(keep, { instant: true });
  }
}

/** Focuses the search box (Ctrl/Cmd+F while a PDF is shown). */
export function focusPdfSearch() {
  const input = state && state.host.querySelector('[data-pdf-search]');
  if (!input) return false;
  input.focus();
  input.select();
  return true;
}

// --- Search ------------------------------------------------------------------

async function pageText(n) {
  if (state.texts.has(n)) return state.texts.get(n);
  const page = await state.pdf.getPage(n);
  const content = await page.getTextContent();
  // The page's text, each item followed by a space, and where each starts.
  let text = '';
  const items = content.items.map((it) => {
    const start = text.length;
    text += norm(it.str) + ' ';
    return { start, len: norm(it.str).length, item: it };
  });
  const rec = { text, items };
  state.texts.set(n, rec);
  return rec;
}

/** Searches the whole document for `query` (typed in data-pdf-search). */
export function pdfSearch(query) {
  if (!state) return;
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(() => runSearch(query), 250);
}

async function runSearch(query) {
  if (!state || !state.pdf) return;
  const q = norm(query).trim();
  const run = {};
  state.searchRun = run;
  state.query = q;
  state.matches = [];
  state.matchIndex = -1;
  for (const p of state.pages) highlightPage(p);
  const count = state.host.querySelector('[data-pdf-search-count]');
  if (!q) { if (count) count.textContent = ''; return; }
  const total = state.pdf.numPages;
  for (let n = 1; n <= total; n++) {
    if (!state || state.searchRun !== run) return;
    const { text } = await pageText(n);
    for (let i = text.indexOf(q); i !== -1; i = text.indexOf(q, i + q.length)) state.matches.push({ page: n, start: i, end: i + q.length });
    if (n % 10 === 0 || n === total) {
      if (count) count.textContent = n < total ? `Searching… ${state.matches.length}` : state.matches.length ? `${Math.max(0, state.matchIndex) + 1} of ${state.matches.length}` : 'Not found';
      // The first match, as soon as there is one.
      if (state.matchIndex === -1 && state.matches.length) findStep(1, { fromCurrent: true });
    }
  }
  for (const p of state.pages) highlightPage(p);
}

function findStep(dir, { fromCurrent = false } = {}) {
  if (!state || !state.matches.length) return;
  if (fromCurrent && state.matchIndex === -1) {
    const ahead = state.matches.findIndex((m) => m.page >= state.current);
    state.matchIndex = ahead === -1 ? 0 : ahead;
  } else {
    state.matchIndex = (state.matchIndex + dir + state.matches.length) % state.matches.length;
  }
  const m = state.matches[state.matchIndex];
  const count = state.host.querySelector('[data-pdf-search-count]');
  if (count) count.textContent = `${state.matchIndex + 1} of ${state.matches.length}`;
  for (const p of state.pages) if (p.drawn) highlightPage(p);
  const p = state.pages[m.page - 1];
  const box = scroller();
  const hit = p.drawn && p.el.querySelector('.pdfv-hit.current');
  const offset = hit ? hit.offsetTop - 80 : 0;
  box.scrollTo({ top: p.el.offsetTop - box.offsetTop + offset, behavior: 'smooth' });
  if (!p.drawn) drawPage(p);
}

// The matches on one page, as boxes over its canvas.
async function highlightPage(p) {
  if (!p.el) return;
  p.el.querySelectorAll('.pdfv-hit').forEach((h) => h.remove());
  if (!state || !p.drawn || !state.query || !p.viewport) return;
  const mine = state.matches.map((m, i) => ({ ...m, i })).filter((m) => m.page === p.n);
  if (!mine.length) return;
  const { items } = await pageText(p.n);
  const Util = state.lib.Util;
  for (const m of mine) {
    for (const it of items) {
      const from = Math.max(m.start, it.start);
      const to = Math.min(m.end, it.start + it.len);
      if (to <= from || !it.len) continue;
      const tx = Util.transform(p.viewport.transform, it.item.transform);
      const h = Math.hypot(tx[2], tx[3]) || 10;
      const w = (it.item.width || 0) * p.viewport.scale;
      const box = document.createElement('span');
      box.className = `pdfv-hit${m.i === state.matchIndex ? ' current' : ''}`;
      box.style.left = `${tx[4] + w * ((from - it.start) / it.len)}px`;
      box.style.top = `${tx[5] - h}px`;
      box.style.width = `${Math.max(4, w * ((to - from) / it.len))}px`;
      box.style.height = `${h * 1.15}px`;
      p.el.appendChild(box);
    }
  }
}
