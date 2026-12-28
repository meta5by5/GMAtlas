// wikiDownload.js — saving the wiki as Markdown (design/WIKI-ROADMAP.md W6).
// The browser-only edge: the files come from domain/wikiExport.js, this
// zips them with the Reference Library's zip code and starts the download.

import { getEntity } from '../domain/entities.js';
import { wikiMarkdownFiles, pageMarkdown, slugify } from '../domain/wikiExport.js';
import { buildZip } from './zip.js';

function save(bytes, type, fileName) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const today = () => new Date().toISOString().slice(0, 10);
const titleOf = (doc) => (doc.meta && doc.meta.title) || 'Campaign';

/** The whole wiki as a zip; the player copy has shared pages only. Returns
 *  how many pages went in. */
export function downloadWiki(doc, { player = false } = {}) {
  const files = wikiMarkdownFiles(doc, { player, exportedAt: today(), campaignName: titleOf(doc) });
  const enc = new TextEncoder();
  save(buildZip(files.map((f) => ({ name: f.name, data: enc.encode(f.text) }))), 'application/zip',
    `${slugify(titleOf(doc))}-wiki-${player ? 'players' : 'gm'}-${today()}.zip`);
  return files.length - 1;
}

/** One page as a .md file. False when the page isn't in that copy (a
 *  GM-only page asked for as a player copy). */
export function downloadWikiPage(doc, id, { player = false } = {}) {
  const text = pageMarkdown(doc, id, { player, exportedAt: today() });
  if (!text) return false;
  const e = getEntity(doc, id);
  save(new TextEncoder().encode(text), 'text/markdown', `${slugify(e && e.name)}${player ? '-players' : ''}.md`);
  return true;
}
