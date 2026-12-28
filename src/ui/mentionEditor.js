// mentionEditor.js — inline @mention rendering for contenteditable text
// surfaces (Journal compose box + entries, the Guide editor, WHO/WHERE/WHAT/
// WHY/HOW context fields). Replaces the earlier "plain textarea + a row of
// clickable badges underneath it" approach: a mention is now inline text —
// a clickable, editable span living exactly where it was typed, the way a
// hyperlink sits inline in a web page or an MS Word document. The stored
// model is unchanged (the same @Name / @[Name] / @[Label|Name#Page] plain
// text documents.js already parses/writes) — this module only builds the
// rich DOM from that text and reads it back.
//
// Editing the label is just editing text: the mention <span> is a normal
// (not contenteditable="false") inline element inside the editable
// container, so the browser lets the cursor move through it and typing
// changes its textContent like any other text. What's fixed is the span's
// data-mention-name/data-mention-page — serializeMentionEditor reads those,
// not the (possibly just-edited) visible label, for what the mention
// actually resolves to, so editing the label can never change the link.
// Navigating a mention is a plain click (shell.js's onClick preventDefaults
// the browser's normal "place the cursor here" default so the click reaches
// the entity/doc-open handler instead); editing the label is arrow-keying
// the cursor into it, same as any other inline text. A document mention's
// PAGE (not its label) has its own edit path: Ctrl/Cmd+Click (shell.js's
// onClick again — a fixed data-mention-page attribute, not part of the
// editable label, so it needs a gesture distinct from both of those). This
// module's job is only to render the tooltip text describing all three
// (mentionTitle, below) and to build/read the DOM — the gestures themselves
// live in shell.js, next to the rest of this app's delegated click routing.

import { uiIcon } from './uiIcon.js';
import { findDocumentTabByTitle, parseTextBlocks, parseInlineNodes } from '../domain/documents.js';
import { getGalleryImage } from '../domain/gallery.js';
import { imageSrc } from './imageSrc.js';
import { findByName } from '../domain/entities.js';
import { findMapByName } from '../domain/mapMentions.js';
import { findExpectedReferenceDoc } from '../data/referenceLibraryManifest.js';

function escText(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escAttr(s) {
  return escText(s).replace(/"/g, '&quot;');
}

/** The tooltip text for a mention span — describes all three real gestures
 *  (see the module comment above): a plain click always opens; arrow-keying
 *  in always edits the label; Ctrl/Cmd+Click only exists for a document
 *  mention, to edit its page. Exported so shell.js's Ctrl/Cmd+Click handler
 *  and insertMentionNode (below) render identical wording — this was wrong
 *  before ADR 0018 (claimed "Ctrl/Cmd+Click to open — click to edit this
 *  label," which was backwards and non-functional, confirmed by direct user
 *  testing) and having one source for the text is what stops it drifting
 *  out of sync with the real behavior again. */
export function mentionTitle(linked, isDoc) {
  if (!linked) return 'Not linked to an entity, document, or map';
  const base = 'Click to open — arrow-key the cursor in to edit this label.';
  return isDoc ? base + ' Ctrl/Cmd+Click to edit the page.' : base;
}

function renderMentionNode(doc, node) {
  const { name, page, label } = node;
  const ent = findByName(doc, name);
  const foundDoc = ent ? null : findDocumentTabByTitle(doc, name);
  // Navigator workflow manager (direct follow-up request): a map is a
  // THIRD, lowest-priority resolution target — checked only once neither
  // an entity nor a document already matched, so a same-named entity/doc
  // always wins, unchanged (domain/mapMentions.js's findMapByName).
  const foundMap = (ent || foundDoc) ? null : findMapByName(doc, name);
  // Direct follow-up request: "If the file doesn't exist for that
  // filename, prompt the user with the filename expected and instruct to
  // upload the appropriate file of that filename" — a FOURTH, lowest-
  // priority check: a name matching no entity/document/map AT ALL might
  // still be a real, known sourcebook (referenceLibraryManifest.js's own
  // committed catalog) that just isn't physically present on this install
  // (e.g. a fresh clone, or a deployment without the PDF bytes) — findDocument
  // TabByTitle only ever sees what's ACTUALLY on disk right now (DOCS_MANIFEST),
  // so this is the one case that tells those two states apart instead of
  // rendering both identically as plain dead text.
  const expectedDoc = (ent || foundDoc || foundMap) ? null : findExpectedReferenceDoc(name);
  const display = label || (ent ? ent.name : (foundDoc ? foundDoc.title : (foundMap ? foundMap.title : name))) || name;
  let navAttrs = '';
  let linked = false;
  let isDoc = false;
  if (ent) { navAttrs = `data-open-entity="${escAttr(ent.id)}"`; linked = true; }
  else if (foundDoc && foundDoc.openable) { navAttrs = `data-doc-open="${escAttr(foundDoc.tabKey)}"${page ? ` data-doc-open-page="${page}"` : ''}`; linked = true; isDoc = true; }
  else if (foundMap) { navAttrs = `data-map-open="${escAttr(foundMap.tabKey)}"`; linked = true; }
  if (expectedDoc) {
    const fileName = expectedDoc.file.split('/').pop();
    return `<span class="mention-link mention-link-missing" data-mention-name="${escAttr(name)}" data-mention-page="${page || ''}" data-mention-upload-needed="${escAttr(fileName)}" title="${escAttr(`Expected file missing: "${fileName}" — click for upload instructions.`)}">📤 ${escText(display)}</span>`;
  }
  return `<span class="mention-link${linked ? ' mention-link-active' : ''}" data-mention-name="${escAttr(name)}" data-mention-page="${page || ''}" ${navAttrs} title="${escAttr(mentionTitle(linked, isDoc))}">${escText(display)}</span>`;
}

function renderInlineNodes(doc, nodes) {
  let html = '';
  for (const node of nodes) {
    if (node.type === 'text') html += escText(node.text);
    else if (node.type === 'mention') html += renderMentionNode(doc, node);
    else if (node.type === 'bold') html += `<b>${renderInlineNodes(doc, node.children)}</b>`;
    else if (node.type === 'italic') html += `<i>${renderInlineNodes(doc, node.children)}</i>`;
    else if (node.type === 'underline') html += `<u>${renderInlineNodes(doc, node.children)}</u>`;
    else if (node.type === 'small') html += `<small>${renderInlineNodes(doc, node.children)}</small>`;
    else if (node.type === 'large') html += `<span class="rt-lg">${renderInlineNodes(doc, node.children)}</span>`;
    // node.url already passed sanitizeExternalLinkUrl (documents.js's
    // parseInlineNodes only ever produces a 'link' node for a url that
    // did) — target=_blank always pairs with rel=noopener/noreferrer here,
    // never left off, since this is the one place this app renders a
    // user-authored href.
    else if (node.type === 'link') html += `<a class="ext-link" data-ext-link="${escAttr(node.url)}" href="${escAttr(node.url)}" target="_blank" rel="noopener noreferrer" title="Opens in a new tab: ${escAttr(node.url)}">${renderInlineNodes(doc, node.children)}</a>`;
    // node.color already passed sanitizeColorValue (documents.js's
    // parseInlineNodes only ever produces a 'color' node for a value that
    // did — hex-only) — data-color, not the style attribute, is what
    // serializeMentionEditor reads back below, since a browser's CSSOM
    // commonly normalizes an inline `style="color:#hex"` to rgb(...) form
    // once parsed into real DOM, which would silently mangle a round-trip.
    else if (node.type === 'image') html += renderImageNode(doc, node);
    else if (node.type === 'color') html += `<span class="rt-color" data-color="${escAttr(node.color)}" style="color:${escAttr(node.color)}">${renderInlineNodes(doc, node.children)}</span>`;
  }
  return html;
}

// A Gallery picture in the text: drawn from the Gallery record, or its alt
// text in a box when the picture isn't on this device (or was deleted).
function renderImageNode(doc, node) {
  const img = getGalleryImage(doc, node.id);
  const src = imageSrc(img);
  const attrs = `data-rt-image="${escAttr(node.id)}" data-alt="${escAttr(node.alt)}" contenteditable="false"`;
  return src
    ? `<img class="rt-image" ${attrs} src="${escAttr(src)}" alt="${escAttr(node.alt)}" title="${escAttr(node.alt || (img && img.title) || 'Picture')}">`
    : `<span class="rt-image rt-image-missing" ${attrs}>${escText(node.alt || 'Picture')}</span>`;
}

function renderTableBlock(doc, block) {
  const cell = (tag, text) => `<${tag}>${renderInlineNodes(doc, parseInlineNodes(text))}</${tag}>`;
  const head = `<tr>${block.headerCells.map((c) => cell('th', c)).join('')}</tr>`;
  const body = block.rows.map((r) => `<tr>${r.map((c) => cell('td', c)).join('')}</tr>`).join('');
  return `<table class="rt-table"><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

/** Build the contenteditable innerHTML for `text` — plain escaped runs,
 *  bold/italic/underline/small/large elements, list/table elements, and
 *  inline <span class="mention-link">s, resolved against entities first
 *  (bare @Name/@[Name] default to entity semantics), then the document
 *  library. An unresolved mention still renders — plain text styling, no
 *  data-open-*, so it's visibly "not linked yet" rather than silently
 *  indistinguishable from plain prose. */
export function buildMentionEditorHTML(doc, text) {
  const source = String(text || '');
  if (!source) return '';
  const blocks = parseTextBlocks(source);
  return blocks.map((block) => {
    if (block.type === 'ul') return `<ul>${block.items.map((item) => `<li>${renderInlineNodes(doc, parseInlineNodes(item))}</li>`).join('')}</ul>`;
    if (block.type === 'ol') return `<ol>${block.items.map((item) => `<li>${renderInlineNodes(doc, parseInlineNodes(item))}</li>`).join('')}</ol>`;
    if (block.type === 'table') return renderTableBlock(doc, block);
    return renderInlineNodes(doc, parseInlineNodes(block.text));
  }).join('\n');
}

/** Read a mention-editor container's current DOM back into the same plain
 *  @Name / @[Label|Name#Page] text buildMentionEditorHTML renders from — the
 *  form addNote/setGuideText/patchContext etc. already store. A mention
 *  span's label is omitted from the output (reverting to a plain @[Name])
 *  if it now matches the name exactly, same as relabelMention's own "clear
 *  by emptying" convention. */
export function serializeMentionEditor(container) {
  let out = '';
  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) { out += node.nodeValue; return; }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === 'BR') { out += '\n'; return; }
    if (node.classList && node.classList.contains('mention-link')) {
      const name = node.dataset.mentionName || '';
      const page = node.dataset.mentionPage ? Number(node.dataset.mentionPage) : null;
      const label = node.textContent.trim();
      const target = name + (page ? '#' + page : '');
      out += (label && label.toLowerCase() !== name.trim().toLowerCase()) ? `@[${label}|${target}]` : `@[${target}]`;
      return;
    }
    // Rich-text elements (ADR 0018) round-trip back to the same lightweight
    // markup buildMentionEditorHTML rendered them from — B/STRONG and
    // I/EM both accepted on read (a browser's own Bold/Italic keyboard
    // shortcuts, if a user's muscle memory reaches for Ctrl+B/Ctrl+I inside
    // one of these fields, insert those tags natively; this app never
    // renders EM/STRONG itself, only B/I/U, but reading them the same way
    // costs nothing and avoids a silently-dropped edit).
    if (node.tagName === 'B' || node.tagName === 'STRONG') { out += '**'; for (const c of node.childNodes) walk(c); out += '**'; return; }
    if (node.tagName === 'I' || node.tagName === 'EM') { out += '*'; for (const c of node.childNodes) walk(c); out += '*'; return; }
    if (node.tagName === 'U') { out += '_'; for (const c of node.childNodes) walk(c); out += '_'; return; }
    if (node.tagName === 'SMALL') { out += '~'; for (const c of node.childNodes) walk(c); out += '~'; return; }
    if (node.classList && node.classList.contains('rt-lg')) { out += '^'; for (const c of node.childNodes) walk(c); out += '^'; return; }
    if (node.dataset && node.dataset.rtImage) { out += `![${(node.dataset.alt || '').replace(/[\]\n]/g, ' ')}](gallery:${node.dataset.rtImage})`; return; }
    if (node.tagName === 'A' && node.classList.contains('ext-link')) {
      out += '[';
      for (const c of node.childNodes) walk(c);
      out += `](${node.getAttribute('href') || ''})`;
      return;
    }
    if (node.classList && node.classList.contains('rt-color')) {
      out += '[';
      for (const c of node.childNodes) walk(c);
      out += `](color:${node.dataset.color || ''})`;
      return;
    }
    if (node.tagName === 'UL' || node.tagName === 'OL') {
      const marker = node.tagName === 'UL' ? '- ' : '1. ';
      const items = [...node.children].filter((c) => c.tagName === 'LI');
      items.forEach((li, i) => {
        if (i > 0) out += '\n';
        out += marker;
        for (const c of li.childNodes) walk(c);
      });
      return;
    }
    if (node.tagName === 'TABLE') { out += serializeTable(node); return; }
    // Some browsers wrap each Enter-key line in a DIV/P instead of a BR —
    // treat entering one (after the first) as a line break.
    if ((node.tagName === 'DIV' || node.tagName === 'P') && out.length && !out.endsWith('\n')) out += '\n';
    for (const child of node.childNodes) walk(child);
  }
  for (const child of container.childNodes) walk(child);
  return out;
}

// A table cell's content is serialized independently of the outer walk()
// above (which appends positionally to one running string) so cells can be
// joined with " | " — a small, deliberately narrower sibling of walk()
// supporting only what can actually appear in a lightweight table cell
// (text, mentions, bold/italic/underline/small/large); no nested
// lists/tables, consistent with this format's one-level-deep scope.
function serializeTableCell(node) {
  let out = '';
  function walk(n) {
    if (n.nodeType === Node.TEXT_NODE) { out += n.nodeValue; return; }
    if (n.nodeType !== Node.ELEMENT_NODE) return;
    if (n.tagName === 'BR') { out += ' '; return; }
    if (n.classList && n.classList.contains('mention-link')) {
      const name = n.dataset.mentionName || '';
      const page = n.dataset.mentionPage ? Number(n.dataset.mentionPage) : null;
      const label = n.textContent.trim();
      const target = name + (page ? '#' + page : '');
      out += (label && label.toLowerCase() !== name.trim().toLowerCase()) ? `@[${label}|${target}]` : `@[${target}]`;
      return;
    }
    if (n.tagName === 'B' || n.tagName === 'STRONG') { out += '**'; for (const c of n.childNodes) walk(c); out += '**'; return; }
    if (n.tagName === 'I' || n.tagName === 'EM') { out += '*'; for (const c of n.childNodes) walk(c); out += '*'; return; }
    if (n.tagName === 'U') { out += '_'; for (const c of n.childNodes) walk(c); out += '_'; return; }
    if (n.tagName === 'SMALL') { out += '~'; for (const c of n.childNodes) walk(c); out += '~'; return; }
    if (n.classList && n.classList.contains('rt-lg')) { out += '^'; for (const c of n.childNodes) walk(c); out += '^'; return; }
    if (n.tagName === 'A' && n.classList.contains('ext-link')) {
      out += '[';
      for (const c of n.childNodes) walk(c);
      out += `](${n.getAttribute('href') || ''})`;
      return;
    }
    if (n.classList && n.classList.contains('rt-color')) {
      out += '[';
      for (const c of n.childNodes) walk(c);
      out += `](color:${n.dataset.color || ''})`;
      return;
    }
    for (const c of n.childNodes) walk(c);
  }
  walk(node);
  return out.trim();
}

function serializeTable(table) {
  const headCells = [...table.querySelectorAll('thead th')].map(serializeTableCell);
  const bodyRows = [...table.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map(serializeTableCell));
  const rowLine = (cells) => `| ${cells.join(' | ')} |`;
  const sepLine = `| ${headCells.map(() => '---').join(' | ')} |`;
  return [rowLine(headCells), sepLine, ...bodyRows.map(rowLine)].join('\n');
}

/** Shared toolbar markup for a rich-text-capable mention-editor field (ADR
 *  0018) — one small row of buttons that insert lightweight markup rather
 *  than live-formatting via execCommand (see the ADR for why). Callers wrap
 *  this and the target `.mention-editor` together in a `.rich-field`
 *  container; shell.js's data-rich-cmd handler (in its existing delegated
 *  mousedown listener — rule 4) finds the sibling editor via
 *  `closest('.rich-field')`, so this markup carries no field-specific
 *  wiring of its own and is safe to call identically from every site. */
/** Resolves whether the toolbar identified by `key` is collapsed right
 *  now: ui.collapsedToolbars tracks which keys are OVERRIDDEN away from
 *  the campaign's persisted default (settings.toolbarCollapsedByDefault),
 *  not the absolute state directly — so toggling a key twice always
 *  returns to the current default, and changing the Settings default
 *  itself immediately re-resolves every non-overridden toolbar without
 *  needing to touch ui.collapsedToolbars at all. */
export function toolbarCollapsed(doc, ui, key) {
  const def = !!(doc.settings && doc.settings.toolbarCollapsedByDefault);
  const overridden = ((ui && ui.collapsedToolbars) || new Set()).has(key);
  return overridden ? !def : def;
}

// `key` (a stable per-field string, e.g. "entity:123:overview") identifies
// this toolbar instance for the collapse toggle below (richToolbarToggleHTML) —
// `data-rich-toolbar-toggle`'s shell.js handler is unchanged either way, just
// which function renders the button. `collapsed` is the RESOLVED boolean the
// caller computes (toolbarCollapsed() above XORs ui.collapsedToolbars' per-key
// override against the persisted campaign.settings.toolbarCollapsedByDefault —
// see Settings' "Formatting toolbars" option) — these functions just render
// whichever state they're told.
/** The collapse toggle alone, right-aligned in a caller's own field-label
 *  row (direct follow-up request: "move the menu arrow to work like a
 *  right-aligned pencil icon on the same row as the... header" —
 *  Composer's Situation/WHY/HOW/Regional faction activity fields, later
 *  joined by WHERE's Site Description/Immediate Surroundings). Callers
 *  render this themselves and pass `includeToggle: false` to
 *  richToolbarHTML below so it isn't rendered twice. Direct follow-up
 *  request ("apply that arrow architecture to all text editors... left
 *  arrow when collapsed, down arrow when displayed"): unified onto the
 *  SAME ◂/▾ glyph pair cornerToggleHTML below now uses too — one
 *  consistent "arrow language" for a text field's collapse state
 *  everywhere in the app, whichever of the two POSITIONS (this header-row
 *  placement vs. cornerToggleHTML's corner overlay) a given caller uses;
 *  the earlier pencil-glyph version of this same function is retired. */
export function richToolbarToggleHTML(key, collapsed) {
  if (!key) return '';
  return `<button type="button" class="icon-btn rich-toolbar-toggle" data-rich-toolbar-toggle="${escAttr(key)}" title="${collapsed ? 'Show formatting buttons' : 'Hide formatting buttons'}" aria-label="${collapsed ? 'Show formatting buttons' : 'Hide formatting buttons'}">${collapsed ? uiIcon('chevron-left') : uiIcon('chevron-down')}</button>`;
}
// Rendered as a SIBLING of .rich-toolbar (not a child of it, .rich-toolbar-
// corner-toggle) so CSS can lay it out independently of the icon row's own
// (collapsible, variable-height) box — .rich-field (the shared wrapper
// every call site puts richToolbarHTML's output and the .mention-editor box
// in together) is a flex-wrap row that puts the icon row on its own full-
// width line when expanded, then this toggle beside the editor on the next
// line either way. Direct report/fix: it used to be a position:absolute
// overlay pinned to the textbox's own top-right corner, which (while
// collapsed, this app's default) sat directly on top of the editor's own
// corner with nothing else in flow above it — silently eating clicks/
// keystrokes meant for the text underneath. Glyphs unified with
// richToolbarToggleHTML above (direct follow-up request: "left arrow when
// collapsed, down arrow when displayed") — was ▾/▴ (down when collapsed, up
// when expanded).
function cornerToggleHTML(key, collapsed) {
  return key
    ? `<button type="button" class="icon-btn rich-toolbar-corner-toggle" data-rich-toolbar-toggle="${escAttr(key)}" title="${collapsed ? 'Show formatting buttons' : 'Hide formatting buttons'}" aria-label="${collapsed ? 'Show formatting buttons' : 'Hide formatting buttons'}">${collapsed ? uiIcon('chevron-left') : uiIcon('chevron-down')}</button>`
    : '';
}
// Both `key`/`collapsed` are optional (default: a key-less, always-expanded
// toolbar) so a caller that hasn't been updated yet still renders correctly,
// just without the collapse behavior. `includeToggle: false` (the 4
// Composer fields with their own header-row pencil) omits the built-in
// corner toggle — the caller renders richToolbarToggleHTML itself instead,
// elsewhere in its own markup.
export function richToolbarHTML(key = '', collapsed = false, { includeToggle = true } = {}) {
  const toggle = includeToggle ? cornerToggleHTML(key, collapsed) : '';
  if (collapsed) return toggle;
  return `${toggle}<div class="rich-toolbar" data-rich-toolbar>
    <button type="button" class="icon-btn" data-rich-cmd="bold" title="Bold (**text**)"><b>B</b></button>
    <button type="button" class="icon-btn" data-rich-cmd="italic" title="Italic (*text*)"><i>I</i></button>
    <button type="button" class="icon-btn" data-rich-cmd="underline" title="Underline (_text_)"><u>U</u></button>
    <button type="button" class="icon-btn" data-rich-cmd="ul" title="Bullet list">${uiIcon('list')}</button>
    <button type="button" class="icon-btn" data-rich-cmd="ol" title="Numbered list">${uiIcon('list-ordered')}</button>
    <button type="button" class="icon-btn" data-rich-cmd="small" title="Small text (~text~)"><small>a</small></button>
    <button type="button" class="icon-btn" data-rich-cmd="large" title="Large text (^text^)"><b>A</b></button>
    <button type="button" class="icon-btn" data-rich-cmd="table" title="Insert a table — add more rows/columns by typing more | cells |">${uiIcon('table')}</button>
    <button type="button" class="icon-btn" data-rich-cmd="link" title="Insert an external link ([label](url)) — opens in a new tab; any ?query string is stripped">${uiIcon('link')}</button>
    <button type="button" class="icon-btn" data-rich-cmd="color" title="Text color ([label](color:#hex))">${uiIcon('palette')}</button>
    <input type="color" class="rich-color-swatch" data-rich-color-input tabindex="-1" aria-hidden="true">
  </div>`;
}

/** Insert an entity/document mention as a real inline <span> (not raw
 *  @[...] text) at the given Range inside a mention-editor container — used
 *  by drag-and-drop and the @-suggestion popup so the result is immediately
 *  a clickable/editable link, not text waiting for a future re-render to
 *  become one. The caller already knows exactly what was dragged/picked
 *  (an existing entity id or a resolved document tab key), so this takes
 *  the nav target directly rather than re-resolving it from `name`. Leaves
 *  the caret positioned right after the inserted mention (plus a trailing
 *  space), matching insertAtCursor's textarea behavior. */
export function insertMentionNode(range, { kind, entityId, tabKey, tabPage, name, page, label }) {
  const span = document.createElement('span');
  span.className = 'mention-link mention-link-active';
  span.dataset.mentionName = name;
  span.dataset.mentionPage = page || '';
  if (kind === 'entity') span.dataset.openEntity = entityId;
  else if (kind === 'doc') {
    span.dataset.docOpen = tabKey;
    if (tabPage) span.dataset.docOpenPage = tabPage;
  }
  span.title = mentionTitle(true, kind === 'doc');
  span.textContent = label || name;
  range.deleteContents();
  range.insertNode(span);
  const space = document.createTextNode(' ');
  span.after(space);
  const after = document.createRange();
  after.setStartAfter(space);
  after.collapse(true);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(after);
  // Returned so a caller can immediately follow up on the live node — e.g.
  // shell.js opening its "which page?" inline prompt anchored to a freshly-
  // inserted doc mention, now that a page is asked for AFTER inserting
  // (pageless) rather than via a blocking window.prompt() beforehand.
  return span;
}
