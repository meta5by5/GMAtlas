// helpCentre.js — the published site's pure logic (design/adr/published-
// site.md): parse a page's Markdown file (front matter + body), publish a
// set of files into sections and pages (drafts left out), render the
// Markdown subset to HTML, list headings for "On this page", search pages,
// and parse the portal routes. Pure/DOM-free (rule 3), so it's covered by
// node --test. The pages themselves are content: `content/site/**/*.md`,
// compiled by scripts/build.js into the generated `data/siteContent.js`.
//
// The subset: `## `/`### ` headings, paragraphs, `- ` and `1. ` lists,
// `> ` callouts, `---` dividers, pipe tables, **bold**, *italic*, `code`,
// and [text](href) links. Every piece of text is escaped first, and a
// link's href must be an in-app hash route (`#/...`) or https, so a page
// can never inject markup or a script URL.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function slugifyHeading(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
}

function inline(text) {
  let out = esc(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, href) => {
    const raw = href.replace(/&amp;/g, '&');
    if (raw.startsWith('#/')) return `<a href="${href}">${label}</a>`;
    if (/^https:\/\//.test(raw)) return `<a href="${href}" target="_blank" rel="noreferrer">${label} ↗</a>`;
    return label;
  });
  return out;
}

/** `{html, headings: [{id, text, level}]}` for a page body. */
export function renderHelpMarkdown(md) {
  const html = [];
  const headings = [];
  let list = null;
  let para = [];
  let quote = [];
  let table = null;
  const flushPara = () => { if (para.length) { html.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const flushList = () => { if (list) { html.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`); list = null; } };
  const flushQuote = () => { if (quote.length) { html.push(`<blockquote class="md-callout"><p>${inline(quote.join(' '))}</p></blockquote>`); quote = []; } };
  const flushTable = () => {
    if (!table) return;
    const [head, ...rows] = table;
    html.push(`<div class="md-table-wrap"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${head.map((_, i) => `<td>${inline(r[i] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    table = null;
  };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); flushTable(); };
  const cells = (line) => line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  for (const rawLine of String(md || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trimEnd();
    const heading = /^(#{2,3}) (.+)$/.exec(line);
    const bullet = /^- (.+)$/.exec(line);
    const numbered = /^\d+\. (.+)$/.exec(line);
    const callout = /^> ?(.*)$/.exec(line);
    if (/^\|.*\|$/.test(line.trim())) {
      flushPara(); flushList(); flushQuote();
      // The |---|---| line under the header row only marks the header.
      if (/^\|[\s:|-]+\|$/.test(line.trim())) continue;
      if (!table) table = [];
      table.push(cells(line.trim()));
      continue;
    }
    if (table) flushTable();
    if (heading) {
      flushAll();
      const level = heading[1].length;
      let id = slugifyHeading(heading[2]);
      while (headings.some((h) => h.id === id)) id += '-x';
      headings.push({ id, text: heading[2], level });
      html.push(`<h${level} id="${id}">${inline(heading[2])}</h${level}>`);
    } else if (/^-{3,}$/.test(line.trim())) {
      flushAll();
      html.push('<hr>');
    } else if (callout) {
      flushPara(); flushList(); flushTable();
      quote.push(callout[1]);
    } else if (bullet || numbered) {
      flushPara(); flushQuote();
      const tag = bullet ? 'ul' : 'ol';
      if (list && list.tag !== tag) flushList();
      if (!list) list = { tag, items: [] };
      list.items.push((bullet || numbered)[1]);
    } else if (!line.trim()) {
      flushAll();
    } else {
      flushList(); flushQuote();
      para.push(line.trim());
    }
  }
  flushAll();
  return { html: html.join('\n'), headings };
}

// ---------------------------------------------------------------------------
// Publishing: Markdown files with front matter become the site.

/** The page layouts. 'page' is a normal article; 'home' is the landing
 *  page's copy (its `## ` sections become feature cards) and is never
 *  listed among the articles; 'plans' is an article with a membership
 *  call to action. */
export const SITE_LAYOUTS = ['page', 'home', 'plans'];
export const SITE_STATUSES = ['published', 'draft'];

/** Splits a page file into front matter and body: `{meta, body}`. Front
 *  matter is the block between two `---` lines at the very top, one
 *  `key: value` per line (values may be quoted). Without it, `meta` is {}. */
export function parseFrontMatter(text) {
  const src = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(src);
  if (!m) return { meta: {}, body: src.trim() };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line.trim());
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    meta[kv[1]] = v;
  }
  return { meta, body: src.slice(m[0].length).trim() };
}

/** One page from a file: `{page, problems[]}`. `path` is the file's path
 *  under content/site (for messages and the default slug). A page needs a
 *  title and a known section (unless it is the home page). */
export function parseSitePage(text, path = '', sectionIds = []) {
  const { meta, body } = parseFrontMatter(text);
  const problems = [];
  const base = String(path).split('/').pop().replace(/\.md$/i, '');
  const slug = slugifyHeading(meta.slug || base);
  const layout = SITE_LAYOUTS.includes(meta.layout) ? meta.layout : 'page';
  const status = SITE_STATUSES.includes(meta.status) ? meta.status : 'published';
  if (!meta.title) problems.push(`${path}: no title`);
  if (layout !== 'home' && !sectionIds.includes(meta.section)) problems.push(`${path}: unknown section "${meta.section || ''}"`);
  const order = Number(meta.order);
  return {
    page: {
      slug, layout, status,
      section: layout === 'home' ? '' : String(meta.section || ''),
      title: String(meta.title || base),
      summary: String(meta.summary || ''),
      order: meta.order !== undefined && Number.isFinite(order) ? order : 100,
      updated: /^\d{4}-\d{2}-\d{2}$/.test(meta.updated || '') ? meta.updated : '',
      // A call to action: a button label and where it goes. With no href
      // the button shows disabled, with `ctaPending` beside it (checkout
      // before payment is live, for instance).
      ctaLabel: String(meta.cta || ''),
      ctaHref: /^(#\/|https:\/\/)/.test(meta.ctaHref || '') ? meta.ctaHref : '',
      ctaPending: String(meta.ctaPending || ''),
      body,
    },
    problems,
  };
}

/** Publishes a set of files: `{sections, pages, home, problems[]}`.
 *  `files` is [{path, text}]; `sections` is [{id, label, summary}] in
 *  display order. Drafts are left out. Pages are ordered by section, then
 *  `order`, then title. A repeated slug, or a link to a page or section
 *  that isn't published, is a problem (the build stops on problems).
 *  Sections with no published page are dropped. */
export function publishSite(files, sections) {
  const sectionIds = sections.map((s) => s.id);
  const problems = [];
  const all = [];
  for (const f of files) {
    const r = parseSitePage(f.text, f.path, sectionIds);
    problems.push(...r.problems);
    if (r.page.status === 'published') all.push(r.page);
  }
  const homes = all.filter((p) => p.layout === 'home');
  if (homes.length > 1) problems.push('more than one published home page');
  const home = homes[0] || null;
  const secOrder = (id) => sectionIds.indexOf(id);
  const pages = all.filter((p) => p.layout !== 'home')
    .sort((a, b) => secOrder(a.section) - secOrder(b.section) || a.order - b.order || a.title.localeCompare(b.title));
  const seen = new Set();
  for (const p of pages) { if (seen.has(p.slug)) problems.push(`duplicate slug "${p.slug}"`); seen.add(p.slug); }
  const used = new Set(pages.map((p) => p.section));
  for (const p of [...pages, ...(home ? [home] : [])]) {
    for (const [, target] of p.body.matchAll(/\]\(#\/help\/([a-z0-9-]+)\)/g)) if (!seen.has(target)) problems.push(`${p.slug || 'home'}: link to unpublished page "${target}"`);
    for (const [, target] of p.body.matchAll(/\]\(#\/help\/section\/([a-z0-9-]+)\)/g)) if (!used.has(target)) problems.push(`${p.slug || 'home'}: link to empty or unknown section "${target}"`);
  }
  return { sections: sections.filter((s) => used.has(s.id)), pages, home, problems };
}

/** The home page's copy split for the landing layout: the text before the
 *  first `## ` heading is the hero's lede, and each `## ` section is a
 *  card `{title, body}` (its first link becomes the card's link). */
export function homeSections(body) {
  const parts = String(body || '').split(/\n(?=## )/);
  const lede = /^## /.test(parts[0]) ? '' : parts.shift().trim();
  const cards = parts.map((p) => {
    const m = /^## (.+)\n?([\s\S]*)$/.exec(p.trim());
    const text = m ? m[2].trim() : '';
    const link = /\[([^\]]+)\]\(((?:#\/|https:\/\/)[^)\s]+)\)/.exec(text);
    return { title: m ? m[1].trim() : '', body: text, link: link ? { label: link[1], href: link[2] } : null };
  }).filter((c) => c.title);
  return { lede, cards };
}

const occurrences = (text, word) => text.split(word).length - 1;

/** Pages matching every word of `query` (title, summary, body), ranked
 *  by where the words appear: title, then summary, then how often in the
 *  body. Ties keep the articles' own order. An empty query returns them
 *  all. */
export function searchHelp(articles, query) {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [...articles];
  const scored = [];
  articles.forEach((a, index) => {
    const title = a.title.toLowerCase();
    const summary = String(a.summary || '').toLowerCase();
    const body = String(a.body || '').toLowerCase();
    if (!words.every((w) => `${title} ${summary} ${body}`.includes(w))) return;
    const score = words.reduce((sum, w) => sum + (title.includes(w) ? 100 : 0) + (summary.includes(w) ? 20 : 0) + Math.min(occurrences(body, w), 10), 0);
    scored.push({ a, score, index });
  });
  return scored.sort((x, y) => y.score - x.score || x.index - y.index).map((x) => x.a);
}

/** The portal route a location hash names, or null for the campaign. */
export function parsePortalRoute(hash) {
  const text = String(hash || '');
  const signIn = /^#\/account\/sign-in(?:\/error\/([a-z_-]+))?\/?$/.exec(text);
  if (signIn) return signIn[1] ? { view: 'sign-in', error: signIn[1] } : { view: 'sign-in' };
  // From the startup screen (direct request, 2026-11-12): back to the
  // campaign list once signed in.
  if (/^#\/account\/sign-in\/start\/?$/.test(text)) return { view: 'sign-in', returnTo: '#/' };
  // Back from "Continue with Google/Discord" (server/src/oauth.js).
  const oauth = /^#\/account\/oauth\/(new|back)\/?$/.exec(text);
  if (oauth) return { view: 'oauth', outcome: oauth[1] };
  const security = /^#\/account\/security(?:\/(linked|error\/[a-z_-]+))?\/?$/.exec(text);
  if (security) return security[1] ? { view: 'account', section: 'security', outcome: security[1] } : { view: 'account', section: 'security' };
  const account = /^#\/account(?:\/(devices|licenses|sync))?\/?$/.exec(text);
  if (account) return { view: 'account', section: account[1] || 'profile' };
  // The campaign wiki's portal pages (design/WIKI-ROADMAP.md): the index,
  // one section of it (an entity type, or the red links), and one page per
  // entity id.
  // Active Campaigns: every signed-in user's Public pages, by GM, then one
  // campaign, then one of its pages (design/adr/public-wiki.md).
  const active = /^#\/wiki\/active(?:\/([\w-]+)\/([\w-]+)(?:\/([\w-]+))?)?\/?$/.exec(text);
  if (active) return { view: 'wiki-active', gmId: active[1] || '', campaignId: active[2] || '', pageId: active[3] || '' };
  const wikiSection = /^#\/wiki\/section\/([a-z-]+)\/?$/.exec(text);
  if (wikiSection) return { view: 'wiki', section: wikiSection[1] };
  const wiki = /^#\/wiki(?:\/([A-Za-z0-9_-]+))?\/?$/.exec(text);
  if (wiki) return wiki[1] ? { view: 'wiki-page', id: wiki[1] } : { view: 'wiki' };
  // The published site: the landing page, and one section of the docs.
  if (/^#\/home\/?$/.test(text)) return { view: 'home' };
  const section = /^#\/help\/section\/([a-z0-9-]+)\/?$/.exec(text);
  if (section) return { view: 'section', section: section[1] };
  const m = /^#\/help(?:\/([a-z0-9-]+))?\/?$/.exec(text);
  if (!m) return null;
  return m[1] ? { view: 'article', slug: m[1] } : { view: 'help' };
}
