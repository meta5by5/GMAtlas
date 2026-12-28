// documents.js — pure document-library helpers for the GMAtlas docs drawer.

import { DOCS_MANIFEST } from '../data/docsManifest.js';
import { findByName } from './entities.js';
import { isReferenceDocInUse } from '../data/rulesConstitution.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

function ensure(doc) {
  if (!doc.documents || typeof doc.documents !== 'object') doc.documents = { library: [], openTabs: [] };
  if (!Array.isArray(doc.documents.library)) doc.documents.library = [];
  if (!Array.isArray(doc.documents.openTabs)) doc.documents.openTabs = [];
  if (doc.documents.activeTab === undefined) doc.documents.activeTab = null;
  // Reference Library entries (assets/docs/, auto-scanned into DOCS_MANIFEST
  // at build time) are read-only build artifacts — they carry no id/title/
  // tags of their own to persist. refOverrides is a small overlay, keyed by
  // the manifest's stable `file` path, the same "don't touch the generated
  // data, layer a persisted override on top" pattern oracles.overrides
  // already uses for SCENE_TABLES.
  if (!doc.documents.refOverrides || typeof doc.documents.refOverrides !== 'object') doc.documents.refOverrides = {};
  // Per-tab requested page (PDF viewer jumps to it via a #page=N fragment) —
  // keyed by the same tab key as openTabs, not persisted per-document since
  // the same PDF can be opened at different pages from different mentions.
  if (!doc.documents.tabPages || typeof doc.documents.tabPages !== 'object') doc.documents.tabPages = {};
  return doc.documents;
}

function normalizeTag(t) { return String(t || '').trim().replace(/^#/, '').toLowerCase(); }

export function addDocument(campaign, patch = {}) {
  const next = clone(campaign);
  const docs = ensure(next);
  const entry = {
    // A caller (shell.js's Import File(s) handler) may supply an id up
    // front so it can use that SAME id as the IndexedDB blob-store key in
    // a follow-up store.putDocBlob() call, without needing to read the
    // entry back out after the fact — mirrors how a Reference Library
    // entry's stable `file` path is decided once, never derived after
    // creation.
    id: String(patch.id || ('doc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6))),
    title: String(patch.title || 'Untitled document').trim(),
    content: String(patch.content || ''),
    kind: patch.kind === 'file' ? 'file' : 'note',
    tags: Array.isArray(patch.tags) ? patch.tags.map(normalizeTag).filter(Boolean) : [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  // Uploaded-file documents carry the file's bytes separately from this
  // entry — `blobKey` (the current, and only newly-written, form) points
  // into store.js's IndexedDB blob store (no practical size ceiling, same
  // mechanism a Reference Library import already uses); `dataUrl` (legacy)
  // is inline base64 kept ONLY so an already-imported old campaign's
  // entries keep opening (migration never drops data) — nothing writes a
  // new `dataUrl` any more.
  if (entry.kind === 'file') {
    entry.fileName = String(patch.fileName || entry.title);
    entry.mimeType = String(patch.mimeType || 'application/octet-stream');
    if (patch.blobKey) entry.blobKey = String(patch.blobKey);
    else entry.dataUrl = String(patch.dataUrl || '');
  }
  docs.library.push(entry);
  return next;
}

export function updateDocument(campaign, id, patch) {
  const next = clone(campaign);
  const docs = ensure(next);
  const entry = docs.library.find((d) => d.id === id);
  if (!entry) return next;
  Object.assign(entry, patch, { updatedAt: new Date().toISOString() });
  return next;
}

export function removeDocument(campaign, id) {
  const next = clone(campaign);
  const docs = ensure(next);
  docs.library = docs.library.filter((d) => d.id !== id);
  docs.openTabs = docs.openTabs.filter((tab) => tab !== id);
  return next;
}

export function renameDocument(campaign, id, title) {
  return updateDocument(campaign, id, { title: String(title || 'Untitled document').trim() });
}

export function addDocumentTag(campaign, id, tag) {
  const next = clone(campaign);
  const docs = ensure(next);
  const entry = docs.library.find((d) => d.id === id);
  const t = normalizeTag(tag);
  if (entry && t) {
    if (!Array.isArray(entry.tags)) entry.tags = [];
    if (!entry.tags.includes(t)) entry.tags.push(t);
  }
  return next;
}

export function removeDocumentTag(campaign, id, tag) {
  const next = clone(campaign);
  const docs = ensure(next);
  const entry = docs.library.find((d) => d.id === id);
  const t = normalizeTag(tag);
  if (entry && Array.isArray(entry.tags)) entry.tags = entry.tags.filter((x) => x !== t);
  return next;
}

/** Every distinct tag across the uploaded/note library AND the Reference
 *  Library overlay, sorted — for the tag-filter chip row and the
 *  tag-picker datalist. */
export function allDocumentTags(campaign, loadedKeys = new Set()) {
  const library = (campaign.documents && campaign.documents.library) || [];
  const set = new Set();
  for (const d of library) for (const t of (d.tags || [])) set.add(t);
  for (const r of listCampaignReferenceDocuments(campaign, loadedKeys)) for (const t of (r.tags || [])) set.add(t);
  return [...set].sort();
}

/** Filter the library by a free-text search (title/tags) AND a set of
 *  required tags (all must be present) — used by the Documents drawer. */
export function filterDocuments(campaign, { search = '', tags = [] } = {}) {
  const q = String(search || '').trim().toLowerCase();
  const required = tags.map(normalizeTag).filter(Boolean);
  return listDocuments(campaign).filter((d) => {
    if (required.length && !required.every((t) => (d.tags || []).includes(t))) return false;
    if (!q) return true;
    const haystack = [d.title, ...(d.tags || [])].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

export function listDocuments(campaign) {
  return ((campaign.documents && campaign.documents.library) || []).slice().sort((a, b) => (a.title || '').localeCompare(b.title || ''));
}

export function findDocumentByTitle(campaign, title) {
  if (!title) return null;
  const key = String(title || '').trim().toLowerCase();
  return ((campaign.documents && campaign.documents.library) || []).find((entry) => String(entry.title || '').trim().toLowerCase() === key) || null;
}

export function getDocument(campaign, id) {
  return ((campaign.documents && campaign.documents.library) || []).find((entry) => entry && entry.id === id) || null;
}

// A bracketed mention may end in a page anchor — "#12" or "p.12"/"p12" —
// naming a specific page for the PDF viewer to jump to. Bare @Name mentions
// (no brackets) never carry one; a page only makes sense for a document, and
// bare mentions are ambiguous with entity names, which have no page concept.
function splitPageAnchor(raw) {
  const m = String(raw || '').trim().match(/^(.*?)\s*(?:#|p\.?)\s*(\d+)$/i);
  if (m && m[1].trim()) return { name: m[1].trim(), page: Number(m[2]) };
  return { name: String(raw || '').trim(), page: null };
}

// A bracketed mention may also carry a custom display label ahead of the
// actual name/target, separated by "|" — @[Colony rules|5PFH Planetfall p.12]
// shows "Colony rules" but still resolves/links/opens the actual document
// (or entity — this same bracket syntax is shared by both, see
// documentBadges' comment), or @[old friend|Captain Reyes] for an entity.
// Bare @Name mentions can never carry a label (no delimiter-safe way to fit
// one in a single unbroken word) or a page.
function splitLabel(raw) {
  const s = String(raw || '');
  const i = s.indexOf('|');
  if (i < 0) return { label: null, target: s };
  return { label: s.slice(0, i).trim() || null, target: s.slice(i + 1).trim() };
}

/** Scan every @Name/@[Name]/@[Label|Name] mention in `text`, each as
 *  `{name, page, label, start, end}` — `start`/`end` are the source string
 *  indices of the whole mention (including the leading @), for callers that
 *  need to slice around it (see scanMentionSpans/ui/mentionEditor.js).
 *  Order-preserving, not deduplicated (the same title mentioned twice, or at
 *  two different pages, is two distinct refs). */
function scanMentions(text) {
  const out = [];
  const source = String(text || '');
  const stopWords = new Set(['and', 'or', 'the', 'a', 'an', 'to', 'for', 'with', 'from', 'in', 'on']);
  let i = 0;

  while (i < source.length) {
    const at = source.indexOf('@', i);
    if (at < 0) break;
    if (at + 1 >= source.length) break;

    if (source[at + 1] === '[') {
      const match = source.slice(at).match(/^@\[([^\]]+)\]/);
      if (match) {
        const { label, target } = splitLabel(match[1]);
        const { name, page } = splitPageAnchor(target);
        if (name) out.push({ name, page, label, start: at, end: at + match[0].length });
        i = at + match[0].length;
        continue;
      }
    }

    const words = [];
    let j = at + 1;
    let nameEnd = j;
    while (j < source.length) {
      if (source[j] === '@') break;
      if (/[.,;:!?]/.test(source[j])) break;
      if (/\s/.test(source[j])) {
        j++;
        continue;
      }
      const tokenMatch = source.slice(j).match(/^([A-Za-z0-9_''-]+)/);
      if (!tokenMatch) break;
      const token = tokenMatch[1];
      if (stopWords.has(token.toLowerCase())) break;
      words.push(token);
      j += token.length;
      // Only the position right after the last word actually INCLUDED in
      // the name counts as its end — `j` alone would also swallow the
      // trailing whitespace this loop skips over while probing whether the
      // next word continues the name (a caller slicing text around this
      // range, e.g. the mention-link editor, would otherwise eat a real
      // space from the text).
      nameEnd = j;
    }

    const name = words.join(' ').trim();
    if (name) out.push({ name, page: null, label: null, start: at, end: nameEnd });
    i = at + 1;
  }

  return out;
}

/** Parse @Name and @[Doc Title] mentions, each as `{name, page, label}` —
 *  `page` is the anchor from `@[Doc Title#12]`/`@[Doc Title p.12]`, `label`
 *  is the custom display text from `@[Label|Doc Title]`, either or both
 *  null when the mention doesn't carry one. Order-preserving, not
 *  deduplicated (the same title mentioned at two different pages is two
 *  distinct refs). */
export function parseDocumentMentionRefs(text) {
  return scanMentions(text).map(({ name, page, label }) => ({ name, page, label }));
}

/** Same scan as parseDocumentMentionRefs, but keeps each mention's `start`/
 *  `end` source-string indices — the inline mention-link editor (see
 *  ui/mentionEditor.js) needs these to slice the plain-text segments between
 *  mentions when first building its rich DOM from stored text. */
export function scanMentionSpans(text) {
  return scanMentions(text);
}

/** Just the distinct document titles mentioned in `text` — the form callers
 *  that don't care about page anchors (auto-linking, existence checks) want. */
export function parseDocumentMentions(text) {
  const seen = new Set();
  const out = [];
  for (const { name } of parseDocumentMentionRefs(text)) {
    if (!seen.has(name)) { seen.add(name); out.push(name); }
  }
  return out;
}

// Bare @Name and bracketed @[Name] mentions share the exact same syntax
// (brackets only exist to let a multi-word name survive the parser — see
// parseDocumentMentionRefs/parseMentions in entities.js, which both accept
// either form identically), so a mention can't be told apart as "meant for a
// document" vs "meant for an entity" by its punctuation alone. Journal/
// context-field editing (session.js's addNote/editContextText) runs entity
// auto-linking FIRST, so by the time this runs, `next` already has a real
// entity for every name that didn't already exist. Skipping those here is
// what stops e.g. "@Sakura Combine" (an NPC/faction mention) from ALSO
// spawning a same-named phantom "document" with an empty note body — a real
// reported bug (stray entity-named entries cluttering the Documents drawer).
// A name that resolves to neither an existing document nor an existing
// entity still gets auto-created as a document, same as before.
export function linkDocumentMentions(campaign, text, { skip } = {}) {
  const names = parseDocumentMentions(text);
  if (!names.length) return campaign;
  const next = clone(campaign);
  const docs = ensure(next);
  const library = docs.library || [];
  const byTitle = new Map(library.map((entry) => [String(entry.title || '').trim().toLowerCase(), entry]));
  for (const name of names) {
    const key = name.trim().toLowerCase();
    if (byTitle.has(key)) continue;
    if (findByName(next, name)) continue;
    // Navigator workflow manager (direct follow-up request) — a name that
    // already resolves to a Battlemap/Hexcrawl/Dungeon Crawl map (checked
    // by the caller, which already has this Set handy for linkMentions'
    // own skip option just above) must never spawn a phantom same-titled
    // document either, same reasoning as the entity/Reference-Library
    // skips right below.
    if (skip && skip.has(key)) continue;
    // Also skip a name that already matches a Reference Library doc (a
    // build artifact, never something to "create") — missing this let a
    // phantom same-titled text note get created anyway, which then
    // permanently shadowed the real PDF for every future mention of that
    // title (see findDocumentTabByTitle's openable-preference fix below —
    // this stops a NEW phantom from being created; that fix un-shadows any
    // that already exist in a saved campaign).
    if (findDocumentTabByTitle(next, name)) continue;
    const created = {
      id: 'doc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title: name.trim(),
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    library.push(created);
    byTitle.set(key, created);
  }
  return next;
}

/** Resolve a mentioned title to a document — an OPENABLE match (an uploaded
 *  PDF, or a Reference Library entry — always a real PDF) wins over a
 *  same-titled uploaded TEXT NOTE, not just whichever list happens to be
 *  checked first. Without that preference, a stray phantom note sharing a
 *  Reference Library PDF's exact title (see linkDocumentMentions above —
 *  this used to be possible to create) would permanently shadow the real
 *  PDF: every future @[Same Title] mention would resolve to the note and
 *  show "not a PDF file" instead of ever reaching the actual document
 *  again. `openable` is false only when nothing openable matched at all. */
export function findDocumentTabByTitle(campaign, name) {
  const key = String(name || '').trim().toLowerCase();
  if (!key) return null;
  const library = (campaign.documents && campaign.documents.library) || [];
  const libEntry = library.find((d) => String(d.title || '').trim().toLowerCase() === key);
  if (libEntry && libEntry.kind === 'file') return { tabKey: 'lib:' + libEntry.id, title: libEntry.title, openable: true };
  const refDocs = listReferenceDocuments(campaign);
  const ref = refDocs.find((r) => String(r.title || '').trim().toLowerCase() === key);
  if (ref) return { tabKey: 'ref:' + ref.key, title: ref.title, openable: true };
  if (libEntry) return { tabKey: 'lib:' + libEntry.id, title: libEntry.title, openable: false };
  return null;
}

/** Every distinct name in `text`'s @mentions that already resolves to a real
 *  document (uploaded library OR Reference Library) — lowercased, for
 *  entities.js's linkMentions to exclude via its `skip` option. Without
 *  this, mentioning an existing document (e.g. after the @-suggestion
 *  popup's "which page?" prompt inserts @[Title#12]) would still pass
 *  through linkMentions unfiltered and spawn a same-named phantom NPC,
 *  since linkMentions has no idea the document library exists at all — a
 *  real reported bug ("asking for a page... creates a new NPC entity named
 *  filename#pagenumber" instead of linking the document). */
export function resolvedDocumentMentionNames(campaign, text) {
  const out = new Set();
  for (const name of parseDocumentMentions(text)) {
    if (findDocumentTabByTitle(campaign, name)) out.add(name.trim().toLowerCase());
  }
  return out;
}

/** Library documents that are actually @mentioned somewhere — scanning the
 *  two surfaces linkDocumentMentions itself is wired to (session.js's
 *  addNote/editNote for the Journal, editContextText for the WHO/WHERE/
 *  WHAT/WHY/HOW dashboard fields). Previously this returned every library
 *  entry unconditionally regardless of whether it was ever mentioned
 *  anywhere — a real reported bug (a freshly-uploaded, never-mentioned doc
 *  showed up in the "Mentioned in notes" summary immediately). */
export function listDocumentMentions(campaign) {
  const mentioned = new Set();
  for (const entry of (campaign.journal || [])) {
    for (const name of parseDocumentMentions(entry.text || '')) mentioned.add(name.trim().toLowerCase());
  }
  const context = campaign.context || {};
  for (const fields of Object.values(context)) {
    for (const value of Object.values(fields || {})) {
      if (typeof value !== 'string') continue;
      for (const name of parseDocumentMentions(value)) mentioned.add(name.trim().toLowerCase());
    }
  }
  return (campaign.documents && campaign.documents.library || [])
    .filter((entry) => entry && entry.title && mentioned.has(entry.title.trim().toLowerCase()))
    .map((entry) => ({ documentId: entry.id, name: entry.title }));
}

// --- Reference Library (assets/docs/, DOCS_MANIFEST) ------------------------
// Read-only build artifacts, but a GM still wants to rename/tag them for
// their own organization — refOverrides is a persisted overlay keyed by the
// manifest's stable `file` path, never mutating DOCS_MANIFEST itself.

/** DOCS_MANIFEST entries merged with any persisted title/tag overrides —
 *  what the Documents drawer's "Reference Library" section actually renders.
 *  A hidden entry (see hideRefDocument) is a bundled build artifact still
 *  sitting in assets/docs/, not actually deleted — hiding is the closest a
 *  per-campaign override can get to "delete" without touching the repo. */
export function listReferenceDocuments(campaign) {
  const overrides = (campaign.documents && campaign.documents.refOverrides) || {};
  return DOCS_MANIFEST.map((r) => {
    const o = overrides[r.file] || {};
    return { ...r, key: r.file, title: (o.title || r.title), tags: Array.isArray(o.tags) ? o.tags : [], hidden: !!o.hidden };
  }).filter((r) => !r.hidden)
    // Sorted by (possibly renamed) title — DOCS_MANIFEST's own order is
    // just whatever order the build-time directory scan happened to
    // return, so a newly imported/renamed doc used to land wherever that
    // scan put it rather than its alphabetical position. Matches
    // listDocuments()'s own title sort just above, so the two lists the
    // Documents drawer renders together (uploaded docs + Reference
    // Library) are both consistently name-ordered.
    .sort((a, b) => (a.title || '').localeCompare(b.title || ''));
}

/** The Reference Library as THIS campaign sees it: only sourcebooks already
 *  stored in this browser (`loadedKeys` — the doc-blob-store keys, shell.js's
 *  refDocBlobKeys) whose license is owned and whose game system the
 *  campaign's profile designates (data/rulesConstitution.js's
 *  isReferenceDocInUse). No catalog entry shows just because it exists on
 *  the web server — a Traveller campaign never sees Ironsworn's books (a
 *  license's `genres` adds every campaign of that genre: Starforged's and
 *  Planetfall's books show in any sci-fi campaign), and
 *  nothing is listed until it's been pulled into this browser. This is what
 *  the Docs library, @-mention suggestions, search, and tag chips list.
 *  Mention resolution, import matching, and export keep using the full
 *  listReferenceDocuments, so an existing link never breaks. */
export function listCampaignReferenceDocuments(campaign, loadedKeys = new Set()) {
  return listReferenceDocuments(campaign)
    .filter((r) => loadedKeys.has(r.file) && isReferenceDocInUse(campaign && campaign.settings, r.file));
}


/** Bulk-restore refOverrides from an imported Reference Library export
 *  (direct follow-up request: "transfer the library records and docs
 *  themselves from one browser to another") — a shallow merge, one key
 *  (the manifest's stable `file` path) at a time: an imported doc's title/
 *  tags/hidden REPLACE whatever this campaign already had for that same
 *  key (a bulk restore, not a tag-array union), while every OTHER doc's
 *  overrides this campaign already has are left untouched. */
export function mergeRefOverrides(campaign, overrides) {
  const next = clone(campaign);
  const docs = ensure(next);
  docs.refOverrides = { ...docs.refOverrides, ...(overrides || {}) };
  return next;
}

export function hideRefDocument(campaign, key) {
  const next = clone(campaign);
  const docs = ensure(next);
  if (!docs.refOverrides[key]) docs.refOverrides[key] = {};
  docs.refOverrides[key].hidden = true;
  return next;
}

export function renameRefDocument(campaign, key, title) {
  const next = clone(campaign);
  const docs = ensure(next);
  if (!docs.refOverrides[key]) docs.refOverrides[key] = {};
  docs.refOverrides[key].title = String(title || '').trim();
  return next;
}

export function addRefDocumentTag(campaign, key, tag) {
  const next = clone(campaign);
  const docs = ensure(next);
  const t = normalizeTag(tag);
  if (!t) return next;
  if (!docs.refOverrides[key]) docs.refOverrides[key] = {};
  const o = docs.refOverrides[key];
  if (!Array.isArray(o.tags)) o.tags = [];
  if (!o.tags.includes(t)) o.tags.push(t);
  return next;
}

export function removeRefDocumentTag(campaign, key, tag) {
  const next = clone(campaign);
  const docs = ensure(next);
  const t = normalizeTag(tag);
  const o = docs.refOverrides[key];
  if (o && Array.isArray(o.tags)) o.tags = o.tags.filter((x) => x !== t);
  return next;
}

// --- Document viewer tabs -----------------------------------------------
// A tab key is "ref:<manifest file path>" (a bundled reference PDF — the
// manifest's stable `file` path, not an array index: the Reference Library
// list is searchable/hideable, so a rendered row's position can't be
// trusted as a stable id) or "lib:<document id>" (an uploaded/library
// file) — the same shape the
// existing data-doc-open dataset value already used for a single viewer,
// now persisted as a list so more than one can be open at once (see
// docs/adr — old v0.53 had this via a legacy `sagaAtlasPdfOpenTabs` key,
// which migrate.js already carries into documents.openTabs; this is that
// feature rebuilt on the new architecture, not a new idea).

/** Open (or refocus) a viewer tab, optionally jumping a PDF to `page` — the
 *  click target for a document mention's page anchor. Omitting `page` leaves
 *  any page already recorded for this tab alone, so re-focusing a tab you're
 *  mid-way through reading never resets it back to page 1. */
export function openDocumentTab(campaign, tabKey, page) {
  const next = clone(campaign);
  const docs = ensure(next);
  if (!docs.openTabs.includes(tabKey)) docs.openTabs.push(tabKey);
  docs.activeTab = tabKey;
  if (page) docs.tabPages[tabKey] = Number(page);
  return next;
}

export function closeDocumentTab(campaign, tabKey) {
  const next = clone(campaign);
  const docs = ensure(next);
  const wasActive = docs.activeTab === tabKey;
  docs.openTabs = docs.openTabs.filter((k) => k !== tabKey);
  delete docs.tabPages[tabKey];
  if (wasActive) docs.activeTab = docs.openTabs[docs.openTabs.length - 1] || null;
  return next;
}

export function setActiveDocumentTab(campaign, tabKey) {
  const next = clone(campaign);
  const docs = ensure(next);
  if (docs.openTabs.includes(tabKey)) docs.activeTab = tabKey;
  return next;
}

/** Resolve a tab key to what the viewer needs to render it: a title and an
 *  iframe src. Returns null for a key that no longer resolves to anything
 *  (e.g. a library document that was deleted out from under an open tab).
 *  An empty `src` on a resolved 'lib' entry means the file itself never
 *  actually saved (see store.js's persist() — a quota failure now rolls
 *  back instead of leaving a phantom entry, but old campaigns saved before
 *  that fix could still have one) — callers should show a message, not a
 *  blank iframe, in that case. */
// PDF viewers (browsers' built-in one included) honor a `#page=N` fragment
// on the URL, including on a data: URI — strip any existing fragment first
// so re-anchoring never stacks "#page=3#page=12".
function withPageAnchor(src, page) {
  if (!src || !page) return src;
  return src.split('#')[0] + '#page=' + page;
}

// --- Lightweight rich text (bold/italic/underline/lists), ADR 0018 --------
// Plain text stays the single source of truth — @mentions already prove
// this "richly rendered, plain-text stored" shape works; this extends it to
// a handful of Markdown-flavored markers the toolbar in ui/shell.js inserts.
// Deliberately NOT a full Markdown engine (no headers/quotes/links/tables) —
// only what that toolbar actually produces.

const BULLET_LINE_RE = /^-\s+(.*)$/;
const NUMBER_LINE_RE = /^\d+\.\s+(.*)$/;
// A GFM-style pipe table: a `|`-delimited row, a `|---|---|`-style
// separator row (dashes/colons/spaces only), then more `|`-delimited rows.
// Cell splitting is plain `.split('|')` — no escaped-pipe support, matching
// this app's "lightweight, not a full Markdown engine" scope (ADR 0018).
const TABLE_ROW_RE = /^\|(.+)\|$/;
const TABLE_SEP_RE = /^\|(?:\s*:?-+:?\s*\|)+$/;

function parseTableRow(line) {
  return line.slice(1, -1).split('|').map((c) => c.trim());
}

function isTableStart(lines, i) {
  return TABLE_ROW_RE.test(lines[i]) && lines[i + 1] !== undefined && TABLE_SEP_RE.test(lines[i + 1]);
}

/** Split `text` into block-level nodes: consecutive `- ` lines become one
 *  {type:'ul', items:[...]}, consecutive `1. ` (any digit) lines become one
 *  {type:'ol', items:[...]}, a pipe-table (see above) becomes
 *  {type:'table', headerCells, rows}, everything else accumulates into
 *  {type:'text', text} blocks (original newlines preserved within a block,
 *  so a multi-line paragraph stays one block). Order-preserving. */
export function parseTextBlocks(text) {
  const lines = String(text || '').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    if (isTableStart(lines, i)) {
      const headerCells = parseTableRow(lines[i]);
      i += 2; // skip the header row and the --- separator row
      const rows = [];
      while (i < lines.length && TABLE_ROW_RE.test(lines[i])) { rows.push(parseTableRow(lines[i])); i++; }
      blocks.push({ type: 'table', headerCells, rows });
      continue;
    }
    const bullet = lines[i].match(BULLET_LINE_RE);
    const number = !bullet && lines[i].match(NUMBER_LINE_RE);
    if (bullet || number) {
      const re = bullet ? BULLET_LINE_RE : NUMBER_LINE_RE;
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(re);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      blocks.push({ type: bullet ? 'ul' : 'ol', items });
    } else {
      const start = i;
      while (i < lines.length && !BULLET_LINE_RE.test(lines[i]) && !NUMBER_LINE_RE.test(lines[i]) && !isTableStart(lines, i)) i++;
      blocks.push({ type: 'text', text: lines.slice(start, i).join('\n') });
    }
  }
  return blocks;
}

/** Validates/normalizes a GM-entered external link URL for the rich-text
 *  toolbar's Link button (Phase 11 backlog item, `docs/adr/next-request.md`:
 *  "textboxes [can] have external links that open into a new browser tab.
 *  The link cannot have any additions using the ? and after"). Auto-
 *  prepends `https://` if no scheme was typed (a bare "example.com" is the
 *  common case a GM would actually type); strips a query string entirely
 *  (`?` and everything after) per that explicit security ask — closes off
 *  `?tracking=...`/injection-via-params as a vector. Returns null (not a
 *  link at all, never a broken one) for anything that isn't a real http(s)
 *  URL once normalized — this is also what keeps `javascript:`/`data:`/etc.
 *  from ever reaching a rendered `href`. Pure — no DOM, so a hand-edited
 *  export or an old value round-tripping through parseInlineNodes below
 *  gets the exact same defense as a freshly-typed one. */
export function sanitizeExternalLinkUrl(raw) {
  let input = String(raw || '').trim();
  if (!input) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(input)) input = 'https://' + input;
  const stripped = input.split('?')[0];
  let parsed;
  try { parsed = new URL(stripped); } catch { return null; }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  return parsed.href;
}

/** Validates a GM-entered (or hand-typed, since this is plain-text markup —
 *  see parseInlineNodes' `[label](color:...)` shape below) color value for
 *  the rich-text toolbar's color-picker button. Deliberately hex-only (3/6/
 *  8-digit `#...`) — the exact format a native `<input type="color">`
 *  always produces, so the write path (the toolbar) never needs sanitizing,
 *  and narrow enough on the read path that nothing resembling a CSS
 *  injection (a semicolon, a `url(...)`, a second declaration) can ever
 *  reach a rendered `style` attribute. Returns null (renders as literal
 *  bracket text, never a broken/unsafe span) for anything else. */
export function sanitizeColorValue(raw) {
  const input = String(raw || '').trim();
  return /^#[0-9a-f]{3}$|^#[0-9a-f]{6}$|^#[0-9a-f]{8}$/i.test(input) ? input.toLowerCase() : null;
}

/** Parse @mentions plus `**bold**`/`*italic*`/`_underline_`/`~small~`/
 *  `^large^`/`[label](url)`/`[label](color:#hex)` inline markup in
 *  `text` into a small node tree: {type:'text', text} | {type:'mention',
 *  name, page, label} | {type:'bold'|'italic'|'underline', children} |
 *  {type:'link', url, children} | {type:'color', color, children}.
 *  Mentions are atomic leaves — never split by a formatting boundary — but
 *  bold/italic/underline/link/color content is parsed recursively, so e.g.
 *  a mention can sit inside bold text, or bold text inside a link label. A
 *  delimiter never matches across a line break, matching common
 *  Markdown-lite convention (an unclosed `**` at the end of a paragraph
 *  just renders as a literal `**`, not a bold run swallowing everything
 *  after it) — `[label](url)`/`[label](color:...)` follow the same rule
 *  for both bracket pairs. A `[...](...)` whose parenthetical is neither a
 *  valid `color:` value (sanitizeColorValue) nor a url that survives
 *  sanitizeExternalLinkUrl renders as literal bracket text, never a link
 *  or a broken span — this is the one delimiter type that can fail to
 *  match for a reason other than an unclosed pair. Used by
 *  ui/mentionEditor.js only — the mention-only scan (`scanMentions`/
 *  `parseDocumentMentionRefs` and everything built on them:
 *  linkDocumentMentions, resolvedDocumentMentionNames, ...) is untouched,
 *  since those only ever care about the @mention shape. */
export function parseInlineNodes(text) {
  const source = String(text || '');
  const mentions = scanMentions(source);
  let mi = 0;

  function parseRange(start, end) {
    const nodes = [];
    let i = start;
    let textStart = start;
    const flush = (upto) => { if (upto > textStart) nodes.push({ type: 'text', text: source.slice(textStart, upto) }); };

    while (i < end) {
      while (mi < mentions.length && mentions[mi].start < i) mi++;
      if (mi < mentions.length && mentions[mi].start === i && mentions[mi].end <= end) {
        const m = mentions[mi];
        flush(i);
        nodes.push({ type: 'mention', name: m.name, page: m.page, label: m.label });
        i = m.end; textStart = i; mi++;
        continue;
      }

      // ![alt](gallery:<id>): a Gallery picture shown in the text (a
      // Markdown import's pictures, design/adr/lore-import.md). Only a
      // Gallery id, never a url, so the text can't point an <img> anywhere.
      if (source[i] === '!' && source[i + 1] === '[') {
        const m = /^!\[([^\]\n]*)\]\(gallery:([\w-]{1,80})\)/.exec(source.slice(i, end));
        if (m) {
          flush(i);
          nodes.push({ type: 'image', alt: m[1], id: m[2] });
          i += m[0].length; textStart = i;
          continue;
        }
      }

      // [label](url) external link, or [label](color:#hex) — checked before
      // the symmetric-marker delimiters below since it's a two-part,
      // asymmetric shape they can't express. A stray '[' that isn't part of
      // a well-formed pair (no ']', no '(' immediately after, no closing
      // ')', a line break inside either part, an invalid color, or a url
      // that fails sanitizeExternalLinkUrl) just falls through to i++ and
      // renders as a literal character, same as any other unmatched marker.
      if (source[i] === '[') {
        const closeBracket = source.indexOf(']', i + 1);
        if (closeBracket !== -1 && closeBracket < end && !source.slice(i + 1, closeBracket).includes('\n') && source[closeBracket + 1] === '(') {
          const closeParen = source.indexOf(')', closeBracket + 2);
          if (closeParen !== -1 && closeParen < end && !source.slice(closeBracket + 2, closeParen).includes('\n')) {
            const inner = source.slice(closeBracket + 2, closeParen);
            if (inner.startsWith('color:')) {
              const color = sanitizeColorValue(inner.slice('color:'.length));
              if (color) {
                flush(i);
                nodes.push({ type: 'color', color, children: parseRange(i + 1, closeBracket) });
                i = closeParen + 1; textStart = i;
                continue;
              }
            } else {
              const url = sanitizeExternalLinkUrl(inner);
              if (url) {
                flush(i);
                nodes.push({ type: 'link', url, children: parseRange(i + 1, closeBracket) });
                i = closeParen + 1; textStart = i;
                continue;
              }
            }
          }
        }
      }

      const two = source.slice(i, i + 2);
      let delim = null;
      if (two === '**') delim = { marker: '**', type: 'bold' };
      else if (source[i] === '*') delim = { marker: '*', type: 'italic' };
      else if (source[i] === '_') delim = { marker: '_', type: 'underline' };
      else if (source[i] === '~') delim = { marker: '~', type: 'small' };
      else if (source[i] === '^') delim = { marker: '^', type: 'large' };

      if (delim) {
        const innerStart = i + delim.marker.length;
        const closeIdx = source.indexOf(delim.marker, innerStart);
        if (closeIdx !== -1 && closeIdx < end && closeIdx > innerStart && !source.slice(innerStart, closeIdx).includes('\n')) {
          flush(i);
          nodes.push({ type: delim.type, children: parseRange(innerStart, closeIdx) });
          i = closeIdx + delim.marker.length; textStart = i;
          continue;
        }
      }
      i++;
    }
    flush(end);
    return nodes;
  }

  return parseRange(0, source.length);
}

export function resolveDocumentTab(campaign, tabKey) {
  const [kind, id] = String(tabKey || '').split(':');
  const page = (campaign.documents && campaign.documents.tabPages && campaign.documents.tabPages[tabKey]) || null;
  if (kind === 'ref') {
    const ref = DOCS_MANIFEST.find((m) => m.file === id);
    if (!ref) return null;
    const overrides = (campaign.documents && campaign.documents.refOverrides) || {};
    const title = (overrides[ref.file] && overrides[ref.file].title) || ref.title;
    // ref.src (docs/adr/0039) is the actual fetch target — a local
    // relative path, or a GitHub Release asset URL when the real file
    // isn't present on this machine; ref.file stays the stable identity
    // (refOverrides above is keyed by it) regardless of which one is used.
    return { title, src: withPageAnchor(ref.src || ref.file, page), kind: 'ref', page, isPdf: ref.ext === 'pdf' || /\.pdf$/i.test(ref.file) };
  }
  const entry = getDocument(campaign, id);
  if (!entry) return null;
  // `blobKey` (current uploads) is resolved by the UI layer via
  // store.getDocBlob — this pure function can't touch IndexedDB itself
  // (rule 3) — `src` here only ever carries the legacy inline `dataUrl`
  // fallback for an old entry that predates the blob store.
  const isPdf = /pdf/i.test(entry.mimeType || '') || /\.pdf$/i.test(entry.fileName || '') || /^data:application\/pdf/i.test(entry.dataUrl || '');
  return { title: entry.title || entry.fileName, src: withPageAnchor(entry.dataUrl || '', page), kind: 'lib', page, blobKey: entry.blobKey || null, isPdf };
}

// --- Content-keyed uploads (design/ACCOUNTS-SYNC-ROADMAP.md 6.1, S3) --------
// An uploaded document's bytes are stored under `sha256:<hex>` of their
// contents, so the same file has the same key on every device and a link
// resolves wherever the bytes turn up. Uploads from before S3 were keyed by
// their document id; store.js moves those to content keys and keeps an
// alias, so the old key still finds the bytes.

const isContentKey = (k) => typeof k === 'string' && k.startsWith('sha256:');
const uploadedFiles = (campaign) => ((campaign && campaign.documents && campaign.documents.library) || []).filter((d) => d && d.kind === 'file');

/** Uploaded documents still on an old (non-content) key: [{id, oldKey}]. */
export function documentsToRekey(campaign) {
  return uploadedFiles(campaign).filter((d) => d.blobKey && !isContentKey(d.blobKey)).map((d) => ({ id: d.id, oldKey: d.blobKey }));
}

/** Points every record that used an old blob key at its new one: uploaded
 *  documents' `blobKey`, TOC Guide docs' `tocSourceKey`, and the campaign's
 *  `tocDeclined`. `map` is {oldKey: newKey}. A document whose key changed
 *  meanwhile is left alone. */
export function rekeyDocumentBlobs(campaign, map) {
  const next = clone(campaign);
  const m = map || {};
  for (const d of uploadedFiles(next)) if (m[d.blobKey]) d.blobKey = m[d.blobKey];
  for (const g of ((next.guide && next.guide.docs) || [])) if (g && m[g.tocSourceKey]) g.tocSourceKey = m[g.tocSourceKey];
  if (next.documents && Array.isArray(next.documents.tocDeclined)) {
    next.documents.tocDeclined = [...new Set(next.documents.tocDeclined.map((k) => m[k] || k))];
  }
  return next;
}

/** Uploaded documents whose bytes aren't on this device: a `blobKey` not in
 *  `presentKeys` (a Set of stored keys) and no legacy inline copy. */
export function missingDocuments(campaign, presentKeys) {
  const present = presentKeys || new Set();
  return uploadedFiles(campaign).filter((d) => d.blobKey && !present.has(d.blobKey) && !(typeof d.dataUrl === 'string' && d.dataUrl.startsWith('data:')));
}

/** Uploaded documents stored under `blobKey`. */
export function documentsWithBlobKey(campaign, blobKey) {
  return uploadedFiles(campaign).filter((d) => d.blobKey === blobKey);
}

/** What importing a file with content key `key` (and name `fileName`) should
 *  do in this campaign: 'fill' a document whose bytes are missing here,
 *  'exists' when a document already has those bytes, or 'new'. `docs` lists
 *  the matched documents. */
export function classifyImportedFile(campaign, key, presentKeys) {
  const docs = documentsWithBlobKey(campaign, key);
  if (!docs.length) return { action: 'new', docs: [] };
  const present = presentKeys || new Set();
  return { action: present.has(key) ? 'exists' : 'fill', docs };
}

/** The blob key a lookup should use: an old key's alias, else itself. */
export function resolveBlobAlias(aliases, key) {
  return (aliases && aliases[key]) || key;
}

/** Every IndexedDB blob-store key this campaign actually points at right
 *  now — every uploaded library document's `blobKey`, plus every
 *  Reference Library `file` path this campaign has an override for or
 *  currently has open as a tab. Used by the Export Campaign JSON "include
 *  attached files" option to bundle only reachable blobs, never every
 *  orphaned blob that happens to still be sitting in IndexedDB (e.g. left
 *  over from a "New Campaign" reset). Order-preserving, deduplicated. */
export function referencedBlobKeys(campaign) {
  const keys = new Set();
  for (const entry of ((campaign.documents && campaign.documents.library) || [])) {
    if (entry && entry.kind === 'file' && entry.blobKey) keys.add(entry.blobKey);
  }
  const docs = (campaign.documents) || {};
  for (const file of Object.keys(docs.refOverrides || {})) keys.add(file);
  for (const tabKey of (docs.openTabs || [])) {
    if (String(tabKey).startsWith('ref:')) keys.add(String(tabKey).slice('ref:'.length));
  }
  return [...keys];
}
