// wikiExport.js — the campaign wiki as Markdown files (design/WIKI-ROADMAP.md
// W6). Pure and DOM-free: it returns file names and text, and the caller
// zips and downloads them.
//
// One file per page, in a folder per type, each starting with front matter.
// Links between pages become relative Markdown links; a link to anything not
// in the export (a GM-only page in a player copy, a document, a red link)
// becomes its plain text. A player copy is built only from playerSafe(), the
// one player-facing lens (roadmap decision 3.6). Importing this Markdown is
// out of scope: JSON stays the lossless format.

import { getEntity, listEntities, findByName, parseMentions, entityTypeLabel } from './entities.js';
import { pageFor, playerSafe, recordSections, splitGmBlocks, entityVisibility, sharedWithPlayers, PLACE_KIND_LABEL } from './wiki.js';

/** A file-safe name: "Old Bren's Mill" -> "old-brens-mill". */
export function slugify(text) {
  const s = String(text || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 60).replace(/-+$/, '');
  return s || 'page';
}

/** The pages in an export: every page for the GM, shared pages only for
 *  players. */
function exportedEntities(campaign, player) {
  return listEntities(campaign)
    .filter((e) => !player || sharedWithPlayers(e))
    .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
}

/** Entity id -> its file path, "npcs/old-bren.md". Folders are named for the
 *  type as this genre says it; two pages with one name get "-2", "-3". */
export function wikiPagePaths(campaign, { player = false } = {}) {
  const genre = campaign.settings && campaign.settings.genrePack;
  const used = new Set();
  const out = new Map();
  for (const e of exportedEntities(campaign, player)) {
    const folder = slugify(entityTypeLabel(e.type, genre)) || slugify(e.type);
    const base = slugify(e.name || 'Unnamed');
    let path = `${folder}/${base}.md`;
    for (let n = 2; used.has(path); n++) path = `${folder}/${base}-${n}.md`;
    used.add(path);
    out.set(e.id, path);
  }
  return out;
}

/** `to` as seen from the file at `from` (both relative to the export's root). */
export function relativePath(from, to) {
  const a = String(from || '').split('/').slice(0, -1);
  const b = String(to || '').split('/');
  let i = 0;
  while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++;
  return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/');
}

// --- text -----------------------------------------------------------------------

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'" };

/** The rich text the app stores (plain text, or the editor's simple HTML)
 *  as Markdown: paragraphs, line breaks, bold, italics, links and lists. */
export function htmlToMarkdown(text) {
  let s = String(text || '');
  if (!/<[a-z!/][^>]*>/i.test(s)) return s.replace(/&(nbsp|amp|lt|gt|quot|#39|apos);/g, (m) => ENTITIES[m]).trim();
  s = s
    .replace(/\r/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|blockquote)>/gi, '\n\n')
    .replace(/<(p|div|blockquote)(\s[^>]*)?>/gi, '')
    .replace(/<h([1-6])(\s[^>]*)?>/gi, (m, n) => `${'#'.repeat(Math.min(6, Number(n) + 1))} `)
    .replace(/<li(\s[^>]*)?>/gi, '- ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/?(ul|ol)(\s[^>]*)?>/gi, '\n')
    .replace(/<(strong|b)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (m, t, a, inner) => (inner.trim() ? `**${inner.trim()}**` : inner))
    .replace(/<(em|i)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (m, t, a, inner) => (inner.trim() ? `*${inner.trim()}*` : inner))
    .replace(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (m, href, inner) => (/^https?:|^mailto:/i.test(href) ? `[${inner.replace(/<[^>]+>/g, '')}](${href})` : inner))
    .replace(/<[^>]+>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot|#39|apos);/g, (m) => ENTITIES[m]);
  return s.split('\n').map((l) => l.replace(/[ \t]+$/g, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// What a link shows: "[[Name|shown]]" shows "shown", "@[shown|Name]" shows
// "shown", "@[Core p.77]" shows "Core p.77".
function shown(inner, wiki) {
  const bar = inner.indexOf('|');
  if (bar < 0) return inner.trim();
  return (wiki ? inner.slice(bar + 1) : inner.slice(0, bar)).trim();
}

/** `text` with every link to a page in the export as a relative Markdown
 *  link, and every other link as its plain text. `fromPath` is the file the
 *  text is in; `paths` comes from wikiPagePaths. */
export function linksToMarkdown(campaign, text, fromPath, paths) {
  const target = (name) => {
    const e = findByName(campaign, name);
    const p = e && paths.get(e.id);
    return p ? relativePath(fromPath, p) : null;
  };
  const md = (label, href) => (href ? `[${label}](${encodeURI(href)})` : label);
  return String(text || '')
    .replace(/\[\[([^\[\]\n]+?)\]\]/g, (whole, inner) => {
      const bar = inner.indexOf('|');
      const name = (bar < 0 ? inner : inner.slice(0, bar)).trim();
      return md(shown(inner, true), target(name));
    })
    .replace(/@\[([^\]]+)\]/g, (whole, inner) => md(shown(inner, false), target(parseMentions(whole)[0] || '')))
    .replace(/(^|[^\w@[\]])@([A-Za-z0-9_''-]+)/g, (whole, pre, name) => `${pre}${md(name, target(name))}`);
}

// GM blocks (":::gm" … ":::") in the GM copy: kept, as a quote marked GM only.
function gmBlocksToMarkdown(text) {
  return splitGmBlocks(text).map((r) => (r.gm
    ? r.text.split('\n').map((l, i) => `> ${i ? '' : '**GM only:** '}${l}`).join('\n')
    : r.text)).join('\n\n');
}

const yamlString = (v) => JSON.stringify(String(v == null ? '' : v));
const yamlList = (list) => `[${list.map(yamlString).join(', ')}]`;

function frontMatter(fields) {
  const lines = ['---'];
  for (const [k, v] of fields) {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) continue;
    lines.push(`${k}: ${Array.isArray(v) ? yamlList(v) : yamlString(v)}`);
  }
  lines.push('---');
  return lines.join('\n');
}

// A field's value as Markdown: entity references become links.
function fieldMarkdown(campaign, f, fromPath, paths) {
  const ref = (r) => {
    const p = r && r.id ? paths.get(r.id) : null;
    return p ? `[${r.name}](${encodeURI(relativePath(fromPath, p))})` : (r ? r.name : '');
  };
  const text = (s) => linksToMarkdown(campaign, htmlToMarkdown(s), fromPath, paths);
  switch (f.kind) {
    case 'ref': return ref(f.value);
    case 'refs': return f.value.map(ref).join(', ');
    case 'list': return f.value.map(text).join(', ');
    case 'items': case 'object': return `\n${f.value.map((x) => `  - ${text(x)}`).join('\n')}`;
    case 'long': return `\n\n${text(f.value).split('\n').map((l) => `  ${l}`).join('\n')}`;
    default: return text(f.value);
  }
}

function linkListMarkdown(items, fromPath, paths, extra = () => '') {
  return items.map((i) => {
    const p = paths.get(i.id);
    return `- ${p ? `[${i.name}](${encodeURI(relativePath(fromPath, p))})` : i.name}${extra(i)}`;
  }).join('\n');
}

/** One page as Markdown, or '' when it isn't in this export. `paths` from
 *  wikiPagePaths (made here when not given); `exportedAt` an ISO date. */
export function pageMarkdown(campaign, id, { player = false, paths, exportedAt = '' } = {}) {
  const map = paths || wikiPagePaths(campaign, { player });
  const path = map.get(id);
  const e = getEntity(campaign, id);
  if (!path || !e) return '';
  const genre = campaign.settings && campaign.settings.genrePack;
  const page = player ? playerSafe(campaign, id) : pageFor(campaign, id);
  if (!page) return '';
  const text = (s) => linksToMarkdown(campaign, htmlToMarkdown(s), path, map);
  const sections = [];
  const add = (title, body) => { if (body && body.trim()) sections.push(`## ${title}\n\n${body.trim()}`); };

  if (player) add('Overview', text(page.overview));
  else add('Overview', text(gmBlocksToMarkdown(htmlToMarkdown(e.overview || ''))));
  if (e.type === 'lore') {
    add('Summary', text(player ? page.summary : gmBlocksToMarkdown(htmlToMarkdown(e.summary || ''))));
    add('Detail', text(player ? page.detail : gmBlocksToMarkdown(htmlToMarkdown(e.detail || ''))));
  }
  if (!player) add('Secret / hidden (GM)', text(e.revealed || ''));

  const record = player ? page.record : (recordSections(campaign, id) || []);
  const details = record
    // Tags are in the front matter already.
    .map((s) => ({ ...s, fields: s.fields.filter((f) => f.key !== 'tags') }))
    .filter((s) => s.fields.length)
    .map((s) => `### ${s.title}\n\n${s.fields.map((f) => `- **${f.label}:** ${fieldMarkdown(campaign, f, path, map)}`).join('\n')}`)
    .join('\n\n');
  add('Details', details);
  add('Contains', linkListMarkdown(page.children, path, map, (c) => (c.placeKind ? ` (${PLACE_KIND_LABEL[c.placeKind] || c.placeKind})` : '')));
  add('Here', linkListMarkdown(page.here, path, map));
  add('Relationships', page.relations.map((g) => `### ${g.label}\n\n${linkListMarkdown(g.items, path, map, (i) => (!player && i.label ? ` — ${i.label}` : ''))}`).join('\n\n'));
  if (!player) {
    const fromPages = page.linkedFrom.filter((s) => s.kind === 'entity' && map.has(s.id)).map((s) => ({ id: s.id, name: s.label }));
    const others = page.linkedFrom.filter((s) => !(s.kind === 'entity' && map.has(s.id))).map((s) => `- ${s.label}`);
    add('Linked from', [linkListMarkdown(fromPages, path, map), ...others].filter(Boolean).join('\n'));
  }

  const crumbs = page.breadcrumb.length
    ? `${page.breadcrumb.map((c) => { const p = map.get(c.id); return p ? `[${c.name}](${encodeURI(relativePath(path, p))})` : c.name; }).join(' › ')} › ${page.name}\n\n`
    : '';
  const fm = frontMatter([
    ['title', page.name],
    ['type', entityTypeLabel(e.type, genre)],
    ['place', page.placeKind ? PLACE_KIND_LABEL[page.placeKind] : ''],
    ['aliases', player ? [] : page.aliases],
    ['tags', player ? [] : (Array.isArray(e.tags) ? e.tags : [])],
    ['visibility', player ? '' : entityVisibility(e)],
    ['gmatlas_id', e.id],
    ['exported', exportedAt],
  ]);
  return `${fm}\n\n${crumbs}# ${page.name}\n\n${sections.join('\n\n')}\n`.replace(/\n{3,}/g, '\n\n');
}

/** The whole wiki as files: `[{ name, text }]`, one per page plus
 *  `index.md` listing them by type. `campaignName` heads the index. */
export function wikiMarkdownFiles(campaign, { player = false, exportedAt = '', campaignName = '' } = {}) {
  const paths = wikiPagePaths(campaign, { player });
  const genre = campaign.settings && campaign.settings.genrePack;
  const files = [];
  const byType = new Map();
  for (const [id, path] of paths) {
    const e = getEntity(campaign, id);
    files.push({ name: path, text: pageMarkdown(campaign, id, { player, paths, exportedAt }) });
    const label = entityTypeLabel(e.type, genre);
    if (!byType.has(label)) byType.set(label, []);
    byType.get(label).push({ name: e.name || 'Unnamed', path });
  }
  const title = `${String(campaignName || 'Campaign').trim() || 'Campaign'} wiki${player ? ' (players)' : ''}`;
  const index = [
    frontMatter([['title', title], ['copy', player ? 'players' : 'gm'], ['exported', exportedAt]]),
    '',
    `# ${title}`,
    '',
    `${paths.size} page${paths.size === 1 ? '' : 's'}.`,
    '',
    ...[...byType].sort((a, b) => a[0].localeCompare(b[0])).flatMap(([label, list]) => [
      `## ${label}`, '', ...list.map((p) => `- [${p.name}](${encodeURI(p.path)})`), '',
    ]),
  ].join('\n');
  return [{ name: 'index.md', text: `${index.trim()}\n` }, ...files];
}
