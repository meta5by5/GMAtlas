// loreImport.js — Import Lore: a Markdown file becomes a Lore record's
// Detail and one numbered Lore sub-page per section
// (design/adr/lore-import.md, direct request 2026-12-27).
//
// The file's sections are its top heading level (a lone first-level title
// at the top names the import and doesn't count). Text before the first
// section goes to the Lore record's Detail, followed by a numbered list
// linking each sub-page. Each section becomes a Lore record named
// "NN. Heading" (zero-padded, so a sorted list keeps the file's order, and
// also kept as loreIndex), with the section's text as its Summary and the
// links in it listed in its Detail. Markdown is turned into the app's own
// rich-text markup. Pictures are imported to the Gallery first (by the
// view, which can read files), and their links become ![alt](gallery:id).
//
// Pure functions only.

import { createEntity, getEntity, updateEntity, addRelationship } from './entities.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const FENCE = /^\s*(```|~~~)/;

/** The Markdown's sections: { title, intro, sections: [{ index, heading,
 *  body }] }. Headings inside a fenced code block don't count. */
export function parseLoreMarkdown(text) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '').split('\n');
  const heads = [];
  let fenced = false;
  lines.forEach((line, i) => {
    if (FENCE.test(line)) { fenced = !fenced; return; }
    const m = !fenced && HEADING.exec(line);
    if (m) heads.push({ line: i, level: m[1].length, text: m[2].trim() });
  });
  let title = '';
  let from = heads;
  // A lone top-level title at the top (no text of note before it).
  const first = heads[0];
  if (first && first.level === 1 && heads.filter((h) => h.level === 1).length === 1 && heads.length > 1
    && !lines.slice(0, first.line).some((l) => l.trim())) {
    title = first.text;
    from = heads.slice(1);
  }
  const top = from.length ? Math.min(...from.map((h) => h.level)) : 0;
  const cuts = from.filter((h) => h.level === top);
  const introStart = title ? first.line + 1 : 0;
  const introEnd = cuts.length ? cuts[0].line : lines.length;
  const intro = lines.slice(introStart, introEnd).join('\n').trim();
  const sections = cuts.map((h, k) => {
    const end = k + 1 < cuts.length ? cuts[k + 1].line : lines.length;
    return { index: k + 1, heading: h.text, body: lines.slice(h.line + 1, end).join('\n').trim() };
  });
  return { title, intro, sections };
}

const IMAGE = /!\[([^\]\n]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const LINK = /(^|[^!])\[([^\]\n]+)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const WIKI = /\[\[([^\[\]\n]+?)\]\]/g;

/** Every picture a Markdown text shows: [{ alt, src }], each src once. */
export function markdownImages(text) {
  const out = [];
  const seen = new Set();
  for (const m of String(text || '').matchAll(IMAGE)) {
    if (seen.has(m[2])) continue;
    seen.add(m[2]);
    out.push({ alt: m[1].trim(), src: m[2] });
  }
  return out;
}

/** Every link a Markdown text has, in order, each once: web links as
 *  [{ text, url }], wiki links as [{ text, name }]. Pictures aren't links. */
export function markdownLinks(text) {
  const out = [];
  const seen = new Set();
  const src = String(text || '');
  for (const m of src.matchAll(LINK)) {
    const key = `u:${m[3]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ text: m[2].trim(), url: m[3] });
  }
  for (const m of src.matchAll(WIKI)) {
    const inner = m[1];
    const bar = inner.indexOf('|');
    const name = (bar < 0 ? inner : inner.slice(0, bar)).trim();
    const key = `w:${name.toLowerCase()}`;
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push({ text: (bar < 0 ? name : inner.slice(bar + 1).trim()) || name, name });
  }
  return out;
}

// Markup characters the app's rich text reads, inside plain words.
const plainLabel = (s) => String(s || '').replace(/[[\]()*_~^|]/g, ' ').replace(/\s+/g, ' ').trim();

/** Markdown as the app's rich-text markup (documents.js parseInlineNodes):
 *  headings become bold lines, lists stay lists, **bold** and *italic*
 *  stay, __bold__ and _italic_ are rewritten (a lone _ is underline here),
 *  [[links]] become mentions, quotes and rules lose their marks, code keeps
 *  its text. A picture whose src is in `images` ({src: galleryId}) becomes
 *  ![alt](gallery:id); any other picture becomes a link to it, or its alt
 *  text. */
export function markdownToRich(text, images = {}) {
  const out = [];
  let fenced = false;
  for (const raw of String(text || '').replace(/\r\n?/g, '\n').split('\n')) {
    if (FENCE.test(raw)) { fenced = !fenced; continue; }
    if (fenced) { out.push(raw); continue; }
    let line = raw;
    const h = HEADING.exec(line);
    if (h) { out.push(`**${h[2].trim().replace(/\*\*/g, '')}**`); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push(''); continue; }
    line = line.replace(/^\s*>\s?/, '');
    line = line.replace(/^(\s*)[*+]\s+/, '$1- ');
    line = line.replace(/`([^`]+)`/g, '$1');
    line = line.replace(/__([^_\n]+)__/g, '**$1**');
    line = line.replace(/(^|[^\w_])_([^_\n]+)_(?=[^\w_]|$)/g, '$1*$2*');
    line = line.replace(IMAGE, (whole, alt, src) => {
      const id = images[src];
      if (id) return `![${plainLabel(alt)}](gallery:${id})`;
      return /^https?:\/\//i.test(src) ? `[${plainLabel(alt) || 'Picture'}](${src})` : plainLabel(alt);
    });
    line = line.replace(WIKI, (whole, inner) => {
      const bar = inner.indexOf('|');
      const name = (bar < 0 ? inner : inner.slice(0, bar)).trim();
      const shown = bar < 0 ? '' : inner.slice(bar + 1).trim();
      return shown && shown.toLowerCase() !== name.toLowerCase() ? `@[${shown}|${name}]` : `@[${name}]`;
    });
    out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// The section links a sub-page's Detail lists, as rich-text list items.
function linkItems(links) {
  return links.map((l) => (l.name ? `- @[${l.text !== l.name ? `${plainLabel(l.text)}|` : ''}${l.name}]` : `- [${plainLabel(l.text) || l.url}](${l.url})`));
}

const pad = (n, total) => String(n).padStart(String(total).length < 2 ? 2 : String(total).length, '0');

/** Imports `parsed` (parseLoreMarkdown) under Lore record `parentId`:
 *  one Lore sub-page per section, numbered and linked to it (Contains /
 *  Part of, and listed in its Detail after the file's opening text). A
 *  name already taken gets the Lore record's name after it. Sub-pages
 *  share the record's visibility. `images` maps a picture's src to the
 *  Gallery id it was imported as. Returns { campaign, ids }, the campaign
 *  unchanged when `parentId` isn't a Lore record or there's nothing to
 *  import. */
export function applyLoreImport(campaign, parentId, parsed, { images = {} } = {}) {
  const parent = getEntity(campaign, parentId);
  const none = { campaign, ids: [] };
  if (!parent || parent.type !== 'lore' || !parsed) return none;
  const sections = parsed.sections || [];
  if (!sections.length && !String(parsed.intro || '').trim()) return none;
  let next = clone(campaign);
  const taken = new Set(((next.entities && next.entities.items) || []).map((e) => String(e.name || '').toLowerCase()));
  const ids = [];
  const names = [];
  for (const s of sections) {
    let name = `${pad(s.index, sections.length)}. ${plainLabel(s.heading) || `Section ${s.index}`}`;
    if (taken.has(name.toLowerCase())) name = `${name} (${plainLabel(parent.name) || 'Lore'})`;
    taken.add(name.toLowerCase());
    const made = createEntity(next, { type: 'lore', name });
    next = made.campaign;
    const links = markdownLinks(s.body);
    next = updateEntity(next, made.id, {
      summary: markdownToRich(s.body, images),
      detail: linkItems(links).join('\n'),
      loreParentId: parentId,
      loreIndex: s.index,
      ...(parent.visibility ? { visibility: parent.visibility } : {}),
    });
    next = addRelationship(next, parentId, made.id, '', 'contains');
    ids.push(made.id);
    names.push(name);
  }
  const intro = markdownToRich(parsed.intro || '', images);
  const index = names.map((n, k) => `${k + 1}. @[${n}]`).join('\n');
  const detail = [String(getEntity(next, parentId).detail || '').trim(), intro, index].filter(Boolean).join('\n\n');
  next = updateEntity(next, parentId, { detail, ...(!parent.summary && parsed.title ? { summary: parsed.title } : {}) });
  next.entities.activeId = campaign.entities ? campaign.entities.activeId : next.entities.activeId;
  return { campaign: next, ids };
}

/** A Lore record's sub-pages in their imported order. */
export function loreSubPages(campaign, parentId) {
  return (((campaign && campaign.entities) || {}).items || [])
    .filter((e) => e.type === 'lore' && e.loreParentId === parentId)
    .sort((a, b) => (Number(a.loreIndex) || 0) - (Number(b.loreIndex) || 0) || String(a.name || '').localeCompare(String(b.name || '')));
}
