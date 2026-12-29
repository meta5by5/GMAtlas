// drawers/wiki.js — the campaign wiki's views (design/WIKI-ROADMAP.md W2):
// the Wiki panel (every page, plus red links) and an entity's page in Read
// mode. Pure render(doc, ui) -> html like every other drawer; clicks go
// through shell.js's delegated handlers via data-wiki-* attributes.

import { uiIcon } from '../uiIcon.js';
import { recordLabel, recordStatus } from '../recordLabel.js';
import { helpTip } from '../helpTip.js';
import { currentGlossary } from '../rulebookText.js';
import { ENTITY_TYPES, entityTypeLabel } from '../../domain/entities.js';
import {
  pageFor, playerSafe, recordSections, wikiIndex, wikiTopicGroups, unresolvedLinks, splitGmBlocks, wikiLinksToMentions,
  PLACE_KINDS, PLACE_KIND_LABEL, entityVisibility, sharedWithPlayers,
} from '../../domain/wiki.js';
import { buildMentionEditorHTML } from '../mentionEditor.js';
import { listEntities, getEntity } from '../../domain/entities.js';
import { getHex } from '../../domain/hexcrawls.js';
import { mapPlacesFor } from '../../domain/mapPlaces.js';
import { neighbourhood, computeLayout, labelsAbove } from '../../domain/graph.js';
import { entitySessions } from '../../domain/journal.js';
import { standing, stanceLabel } from '../../domain/factionProfile.js';
import { factionEventList } from '../../domain/factionChanges.js';
import { territoryEdges } from '../../domain/territory.js';
import { knowledgeList, knowerNames } from '../../domain/factionKnowledge.js';
import { CLAIM_KINDS } from '../../data/factionHooks.js';
import { hookList, hookTypeLabel } from '../../domain/factionHooks.js';
import { TERRITORY_EDGE_TYPES } from '../../data/territory.js';
import { locationStateHtml } from './factions.js';
import { wikiTimeline } from '../../domain/wikiTimeline.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A text as the page shows it: GM blocks shaded (GM view only), both link
// syntaxes drawn as the app's usual mention links, unresolved ones red.
function textHtml(doc, text) {
  const runs = splitGmBlocks(text);
  if (!runs.length) return '';
  return runs.map((r) => `<div class="wiki-text${r.gm ? ' wiki-gm-block' : ''}">${r.gm ? '<span class="wiki-gm-tag">GM only</span>' : ''}${buildMentionEditorHTML(doc, wikiLinksToMentions(r.text))}</div>`).join('');
}

// A page's opening text. A long one starts with a drop capital in fantasy.
function leadHtml(html, text) {
  return html ? `<div class="wiki-lead${plainSnippet(text, 999).length > 140 ? ' is-long' : ''}">${html}</div>` : '';
}

export function plainSnippet(text, max = 160) {
  const s = String(text || '')
    .replace(/\[\[([^\[\]|\n]+)(?:\|([^\[\]\n]+))?\]\]/g, (m, a, b) => b || a)
    .replace(/@\[(?:([^\]|]*)\|)?([^\]]+?)(?:\s*(?:#|p\.?)\s*\d+)?\]/g, (m, label, name) => label || name)
    .replace(/^\s*:::\s*(gm)?\s*$/gim, '')
    .replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/** Who can see this entity's page: a two-button switch, GM only or
 *  Players, used on the entity record and on its wiki page alike. */
export function visibilitySwitch(e) {
  const v = entityVisibility(e);
  const btn = (value, icon, label, title) => `<button type="button" class="vis-switch-btn${v === value ? ' active' : ''}" data-entity-visibility="${esc(e.id)}::${value}" aria-pressed="${v === value}" title="${title}">${uiIcon(icon)} ${label}</button>`;
  return `<span class="vis-switch" role="group" aria-label="Who can see this page">${btn('gm', 'lock', 'GM only', 'Only the GM sees this page')}${btn('players', 'eye', 'Players', 'Players can see this page (GM-only text stays hidden)')}${btn('public', 'users', 'Public', 'Players can see this page, and every signed-in GMAtlas user can read its player-safe copy in the wiki&#39;s Active Campaigns. That copy is kept on the GMAtlas service without the campaign&#39;s encryption.')}</span>`;
}

function playerViewToggle(ui) {
  const on = !!ui.wikiPlayerView;
  return `<button type="button" class="btn ghost sm${on ? ' active' : ''}" data-wiki-player-view aria-pressed="${on}" title="${on ? 'Back to the GM view' : 'See pages as players would: shared pages only, no GM text'}">${uiIcon('eye')} ${on ? 'Player View on' : 'Player View'}</button>`;
}

/** Inline "create a page for this red link" chooser, shown in place of a
 *  popup (CLAUDE.md: never window.prompt). */
function redLinkChooser(doc, name) {
  if (!name) return '';
  const genre = doc.settings && doc.settings.genrePack;
  return `<div class="wiki-redlink-pick" role="group" aria-label="Create a page">
    <span>Create “${esc(name)}” as</span>
    ${ENTITY_TYPES.map((t) => `<button type="button" class="chip sm" data-wiki-create-type="${t}">${esc(entityTypeLabel(t, genre))}</button>`).join('')}
    <button type="button" class="icon-btn" data-wiki-create-cancel title="Cancel" aria-label="Cancel">${uiIcon('x')}</button>
  </div>`;
}

function entityLink(id, name) {
  return `<button type="button" class="wiki-link" data-open-entity="${esc(id)}">${esc(name || 'Unnamed')}</button>`;
}

// Where a backlink's text lives, as something to click when the app can
// open that place, or plain text when it can't.
function sourceHtml(src) {
  switch (src.kind) {
    case 'entity': return entityLink(src.id, src.label);
    case 'journal': return `<button type="button" class="wiki-link" data-wiki-source-journal="${esc(src.id)}">${esc(src.label)}</button>`;
    case 'guide': return `<button type="button" class="wiki-link" data-wiki-source-guide="${esc(src.id)}">${uiIcon('book')} ${esc(src.label)}</button>`;
    case 'hex': return `<button type="button" class="wiki-link" data-map-open="map:hexcrawl:${esc(src.mapId)}">${uiIcon('hexagon')} ${esc(src.label)}</button>`;
    case 'tile': return `<button type="button" class="wiki-link" data-map-open="map:dungeoncrawl:${esc(src.mapId)}">${uiIcon('brick-wall')} ${esc(src.label)}</button>`;
    case 'battlemap': return `<button type="button" class="wiki-link" data-map-open="map:battlemap:${esc(src.mapId)}">${uiIcon('map')} ${esc(src.label)}</button>`;
    default: return `<span>${esc(src.label)}</span>`;
  }
}

const SOURCE_GROUP_LABEL = {
  entity: 'Pages', journal: 'Journal', scene: 'Scenes', composer: 'Encounter', thread: 'Threads',
  guide: 'Guide', document: 'Documents', hex: 'Hexcrawl', tile: 'Dungeon Crawl', battlemap: 'Battlemap',
};

function linkList(items, extra = () => '') {
  if (!items.length) return '';
  return `<ul class="wiki-list">${items.map((i) => `<li>${entityLink(i.id, i.name)}${extra(i)}</li>`).join('')}</ul>`;
}

// The quick facts box. In the GM view, the Place row links to where the
// place is on its map (direct request, 2026-12-08), so a page and its map
// lead to each other.
function infoboxHtml(page, doc = null) {
  if (!page.infobox.length) return '';
  const spot = doc ? mapPlacesFor(doc, page.id)[0] : null;
  const value = (f) => (f.key === 'placeKind' && spot
    ? `<button type="button" class="wiki-link" data-map-open="map:${esc(spot.mapType)}:${esc(spot.mapId)}${spot.focus ? `:${esc(spot.focus)}` : ''}" title="Show on the map">${uiIcon('map-pin')} ${esc(f.value)} on ${esc(spot.mapName || 'the map')}${spot.focus ? ` (${esc(spot.focus)})` : ''}</button>`
    : esc(f.value));
  return `<aside class="wiki-infobox"><dl>${page.infobox.map((f) => `<dt>${esc(f.label)}</dt><dd>${value(f)}</dd>`).join('')}</dl></aside>`;
}

function breadcrumbHtml(page) {
  if (!page.breadcrumb.length) return '';
  return `<nav class="wiki-breadcrumb" aria-label="Where this is">${page.breadcrumb.map((b) => entityLink(b.id, b.name)).join('<span aria-hidden="true">›</span>')}<span aria-hidden="true">›</span><span>${esc(page.name)}</span></nav>`;
}

function relationsHtml(page, withNotes) {
  return page.relations.map((g) => `<div class="wiki-rel-group"><h4>${esc(g.label)}</h4>${linkList(g.items, (i) => (withNotes && i.label ? ` <span class="dim small">— ${esc(i.label)}</span>` : ''))}</div>`).join('');
}

function pageSettingsHtml(doc, e, ui) {
  const open = ui.wikiSettingsOpen && ui.wikiSettingsOpen.has(e.id);
  const placeSelect = e.type === 'location'
    ? `<label class="field-label">Place kind
        <select data-wiki-place-kind="${esc(e.id)}">
          <option value="" ${!e.placeKind ? 'selected' : ''}>—</option>
          ${PLACE_KINDS.map((k) => `<option value="${k}" ${e.placeKind === k ? 'selected' : ''}>${esc(PLACE_KIND_LABEL[k])}</option>`).join('')}
        </select></label>`
    : '';
  return `<div class="wiki-settings">
    <button type="button" class="section-toggle" data-wiki-settings-toggle="${esc(e.id)}" aria-expanded="${!!open}">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')} Page settings</button>
    ${open ? `<div class="wiki-settings-body">
      <label class="field-label">Also known as <span class="field-label-hint">(comma-separated)</span>
        <input data-wiki-aliases="${esc(e.id)}" value="${esc((e.aliases || []).join(', '))}" placeholder="Other names this page answers to"></label>
      ${placeSelect}
      ${helpTip(`Link pages by typing <code>[[Name]]</code>, <code>[[Name|shown text]]</code> or <code>@Name</code>. Put GM-only text between a line <code>:::gm</code> and a line <code>:::</code>.`)}
    </div>` : ''}
  </div>`;
}

/** Save the whole wiki as Markdown: the GM copy, or the players' copy while
 *  Player View is on (W6). */
export function wikiExportButton(player, cls = 'btn ghost sm') {
  return `<button type="button" class="${cls}" data-wiki-export="${player ? 'players' : 'gm'}" title="${player ? 'Save the pages shared with players as Markdown files in a zip: no GM text' : 'Save every page as Markdown files in a zip (the GM copy)'}">${uiIcon('download')} Export</button>`;
}

function pageBar(e, ui, crumbs) {
  const player = !!ui.wikiPlayerView;
  return `<div class="wiki-page-bar">
    ${crumbs || '<span></span>'}
    <span class="wiki-page-actions">${playerViewToggle(ui)}<button type="button" class="icon-btn" data-wiki-export-page="${esc(e.id)}" data-wiki-export-copy="${player ? 'players' : 'gm'}" title="${player ? 'Save this page as players see it, as a Markdown file' : 'Save this page as a Markdown file'}" aria-label="Export this page as Markdown">${uiIcon('download')}</button><button type="button" class="btn ghost sm" data-wiki-edit="${esc(e.id)}" title="Edit this entity">${uiIcon('pencil')} Edit</button></span>
  </div>`;
}


// Engine-derived sections on faction and Conflict pages (design/FACTION-
// ROADMAP.md U12). Player View shows only public and player-known events
// and only the faction's standing toward the party, never the standing
// between two factions (B4.10).
const ENGINE_PAGE_TYPES = ['faction', 'faction-conflict'];
function factionStandingHtml(doc, e, playerView) {
  if (e.type !== 'faction') return '';
  const row = (label, toId) => {
    const s = stanceLabel(standing(doc, e.id, toId).value);
    const back = toId === 'party' ? null : stanceLabel(standing(doc, toId, e.id).value);
    return `<li>${label}: <b>${esc(s.text)}</b>${back ? ` <span class="dim small">· regarded as ${esc(back.text)}</span>` : ''}</li>`;
  };
  const others = playerView ? [] : listEntities(doc, ['faction']).filter((f) => f.id !== e.id);
  return `<ul class="wiki-list">${row('Toward the party', 'party')}${others.map((f) => row(`Toward ${entityLink(f.id, f.name)}`, f.id)).join('')}</ul>`;
}
function engineHistoryHtml(doc, e, playerView) {
  if (!ENGINE_PAGE_TYPES.includes(e.type)) return '';
  const events = factionEventList(doc, { entityId: e.id, playerView, includeUndone: false }).slice(0, 20);
  if (!events.length) return '';
  return `<ol class="wiki-sessions">${events.map((ev) => `<li><span class="dim small">Turn ${ev.turn}</span> ${esc(ev.title)}${ev.summary ? `<div class="wiki-snippet">${esc(ev.summary)}</div>` : ''}</li>`).join('')}</ol>`;
}
// F6: territory on faction and Location pages, and a faction's Hooks. Player
// View leaves out secret holdings, the state bands and every Hook.
function territoryWikiHtml(doc, e, playerView) {
  if (!['faction', 'location'].includes(e.type)) return '';
  const edges = territoryEdges(doc, e.type === 'faction' ? { factionId: e.id } : { locationId: e.id }).filter((x) => !playerView || x.hold !== 'secret');
  const label = (t) => ((TERRITORY_EDGE_TYPES.find((x) => x.id === t) || {}).label || t).toLowerCase();
  const rows = edges.map((x) => {
    const other = e.type === 'faction' ? x.locationId : x.factionId;
    const o = getEntity(doc, other);
    return `<li>${e.type === 'faction' ? `${esc(label(x.type))} ${entityLink(other, o && o.name)}` : `${entityLink(other, o && o.name)} ${esc(label(x.type))} it`}${x.hold && !playerView ? ` <span class="dim small">(${esc(x.hold)})</span>` : ''}</li>`;
  });
  const state = e.type === 'location' && !playerView ? locationStateHtml(doc, e, { editable: false }) : '';
  if (!rows.length && !state) return '';
  return `${rows.length ? `<ul class="wiki-list">${rows.join('')}</ul>` : ''}${state}`;
}
function hooksWikiHtml(doc, e, playerView) {
  if (playerView || e.type !== 'faction') return '';
  const list = hookList(doc, { status: '', factionId: e.id }).filter((h) => ['open', 'promoted'].includes(h.status)).slice(0, 10);
  if (!list.length) return '';
  return `<ul class="wiki-list">${list.map((h) => `<li><span class="dim small">${esc(hookTypeLabel(h.type))}</span> ${esc(h.summary)}${h.status === 'promoted' ? ' <span class="dim small">· promoted</span>' : ''}</li>`).join('')}</ul>`;
}
// F8: what is known about this entity (and, for a faction, what it knows).
// Player View shows only what players may see: public, player-known, or
// known by the party or a character, never anything hidden; and never who
// else knows it.
function knowledgeWikiHtml(doc, e, playerView) {
  const claim = (id) => (CLAIM_KINDS.find((c) => c.id === id) || { label: id }).label;
  const row = (k) => `<li><span class="dim small">${esc(claim(k.claim))}</span> ${esc(k.text)}${playerView ? '' : ` <span class="dim small">· known by ${esc(knowerNames(doc, k).join(', ') || 'nobody yet')}</span>`}</li>`;
  const about = knowledgeList(doc, { aboutId: e.id, playerView });
  const knows = !playerView && e.type === 'faction' ? knowledgeList(doc, { knownBy: e.id }).filter((k) => !about.includes(k)) : [];
  if (!about.length && !knows.length) return '';
  return `${about.length ? `<ul class="wiki-list">${about.map(row).join('')}</ul>` : ''}${knows.length ? `<h4>What it knows</h4><ul class="wiki-list">${knows.map(row).join('')}</ul>` : ''}`;
}
const secId = (id) => `wiki-sec-${id}`;

// "On the map" (design/WIKI-ROADMAP.md W3): every spot on the maps this page
// is bound to, each with Show on map. A hex also gets a small map of it and
// its six neighbours (a neighbour with a page links to it) and its notes.
const MAP_ICON = { hexcrawl: 'hexagon', dungeoncrawl: 'brick-wall', battlemap: 'map' };
function miniHexMapHtml(doc, spot) {
  const size = 14; const w = Math.sqrt(3) * size;
  const cells = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
  const corners = (cx, cy) => Array.from({ length: 6 }, (_, i) => { const t = Math.PI / 180 * (60 * i - 30); return `${(cx + size * Math.cos(t)).toFixed(1)},${(cy + size * Math.sin(t)).toFixed(1)}`; }).join(' ');
  const hexes = cells.map(([dq, dr]) => {
    const q = spot.q + dq; const r = spot.r + dr;
    const cx = 50 + w * (dq + dr / 2); const cy = 50 + size * 1.5 * dr;
    const h = getHex(doc, spot.mapId, q, r);
    const loc = h.locationEntityId ? getEntity(doc, h.locationEntityId) : null;
    const cls = dq === 0 && dr === 0 ? 'wiki-minihex-here' : loc ? 'wiki-minihex-page' : 'wiki-minihex';
    const poly = `<polygon class="${cls}" points="${corners(cx, cy)}"><title>${esc(loc ? loc.name || 'Unnamed' : `Hex ${q},${r}`)}</title></polygon>`;
    return loc && !(dq === 0 && dr === 0) ? `<g class="wiki-minihex-link" data-open-entity="${esc(loc.id)}">${poly}</g>` : poly;
  }).join('');
  return `<svg class="wiki-minihex-map" viewBox="0 0 100 100" role="img" aria-label="Hex ${spot.q},${spot.r} and its neighbours">${hexes}</svg>`;
}
function mapSpotsHtml(doc, e) {
  const spots = mapPlacesFor(doc, e.id);
  if (!spots.length) return '';
  return `<ul class="wiki-map-spots">${spots.map((s) => `<li class="wiki-map-spot">
      ${s.kind === 'hex' || s.kind === 'hex-corner' ? miniHexMapHtml(doc, s) : ''}
      <div>
        <div>${uiIcon(MAP_ICON[s.mapType] || 'map')} <b>${esc(s.mapName || 'Map')}</b> <span class="dim small">${esc(s.label)}</span></div>
        <button type="button" class="btn ghost sm" data-map-open="map:${esc(s.mapType)}:${esc(s.mapId)}${s.focus ? `:${esc(s.focus)}` : ''}">${uiIcon('map-pin')} Show on map</button>
        ${s.notes ? `<div class="wiki-snippet">${esc(plainSnippet(s.notes, 280))}</div>` : ''}
      </div>
    </li>`).join('')}</ul>`;
}

// Connections (W5): a small map of the page and what it links to, one or two
// steps out. Click a circle to go to that page. In Player View only shared
// pages show.
function connectionsHtml(doc, e, ui, player) {
  const depth = ui.wikiGraphDepth === 2 ? 2 : 1;
  const g = neighbourhood(doc, e.id, { depth, keep: player ? (x) => !!x && sharedWithPlayers(x) : () => true });
  if (!g || g.nodes.length < 2) return '';
  const W = 520; const H = g.nodes.length > 10 ? 360 : 280;
  const pos = computeLayout(g, { width: W, height: H, pad: 36 });
  const above = labelsAbove(g.nodes, pos, { height: H, textSize: 14 });
  const clip = (s) => (String(s).length > 22 ? `${String(s).slice(0, 21)}…` : String(s));
  const genre = doc.settings && doc.settings.genrePack;
  const edges = g.edges.map((x) => {
    const a = pos.get(x.a); const b = pos.get(x.b);
    return a && b ? `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="graph-edge"/>` : '';
  }).join('');
  const nodes = g.nodes.map((n) => {
    const p = pos.get(n.id); if (!p) return '';
    const r = n.depth === 0 ? 11 : n.depth === 1 ? 8 : 6;
    const up = above.has(n.id);
    const shape = n.type === 'faction'
      ? `<rect x="${(p.x - r).toFixed(1)}" y="${(p.y - r).toFixed(1)}" width="${2 * r}" height="${2 * r}" class="node-faction"/>`
      : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" class="node-${esc(n.type)}"/>`;
    const label = `<text x="${p.x.toFixed(1)}" y="${(up ? p.y - r : p.y + r).toFixed(1)}" dy="${up ? '-0.35em' : '1.1em'}" class="graph-node-label">${esc(clip(n.name))}</text>`;
    const open = n.depth === 0 ? '' : ` data-wiki-open="${esc(n.id)}" tabindex="0" role="link" aria-label="${esc(n.name)}"`;
    return `<g class="graph-node${n.depth === 0 ? ' sel' : ''}"${open}><title>${esc(n.name)} · ${esc(entityTypeLabel(n.type, genre))}</title>${shape}${label}</g>`;
  }).join('');
  const btn = (d, text) => `<button type="button" class="chip sm${depth === d ? ' active' : ''}" data-wiki-graph-depth="${d}" aria-pressed="${depth === d}">${text}</button>`;
  return `<div class="wiki-connections">
    <div class="wiki-connections-bar">${btn(1, 'Direct links')}${btn(2, 'Two steps out')} ${helpTip('The pages this one links to (and, two steps out, what they link to). Click a circle to go to that page.')}</div>
    <svg class="graph-svg wiki-connections-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Connections of ${esc(e.name || 'this page')}">
      <g class="graph-edges">${edges}</g><g class="graph-nodes">${nodes}</g>
    </svg>
  </div>`;
}

function refHtml(r) {
  return r.id ? entityLink(r.id, r.name) : esc(r.name);
}

function fieldValueHtml(doc, f) {
  switch (f.kind) {
    case 'long': return textHtml(doc, f.value);
    case 'ref': return refHtml(f.value);
    case 'refs': return f.value.map(refHtml).join(', ');
    case 'list': return `<span class="wiki-chips">${f.value.map((v) => `<span class="wiki-chip">${esc(v)}</span>`).join('')}</span>`;
    case 'items':
    case 'object': return `<ul class="wiki-items">${f.value.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`;
    default: return esc(f.value);
  }
}

const WIDE_KINDS = new Set(['long', 'items', 'object']);

/** The record as cards, one per section. recordSections already keeps only
 *  the set fields the entity record shows, so nothing here is empty. */
function recordHtml(doc, sections) {
  const cards = sections.map((s) => ({ s, fields: s.fields.map((f) => ({ f, html: fieldValueHtml(doc, f) })).filter((x) => x.html) })).filter((c) => c.fields.length);
  if (!cards.length) return '';
  return `<div class="wiki-record">${cards.map(({ s, fields }) => `<section class="wiki-record-card" id="${secId(s.id)}">
      <h4>${esc(s.title)}</h4>
      <dl class="wiki-fields">${fields.map(({ f, html }) => `<div class="wiki-field${WIDE_KINDS.has(f.kind) ? ' wide' : ''}"><dt>${esc(f.label)}</dt><dd>${html}</dd></div>`).join('')}</dl>
    </section>`).join('')}</div>`;
}

// A page is a list of parts; the page draws them and the portal's left nav
// lists them, so the two can't disagree.
function part(id, title, body, sub) {
  return body ? { id, title, html: `<section class="wiki-section" id="${secId(id)}"><h3>${esc(title)}</h3>${body}</section>`, sub: sub || [] } : null;
}

function gmParts(doc, e, ui) {
  const page = pageFor(doc, e.id);
  const groups = new Map();
  for (const src of page.linkedFrom) {
    if (!groups.has(src.kind)) groups.set(src.kind, []);
    groups.get(src.kind).push(src);
  }
  const linkedFromHtml = [...groups].map(([kind, list]) => `<div class="wiki-rel-group"><h4>${esc(SOURCE_GROUP_LABEL[kind] || kind)}</h4><ul class="wiki-list">${list.map((s) => `<li>${sourceHtml(s)}</li>`).join('')}</ul></div>`).join('');
  // By session (W4): each session it's mentioned in, or that it came to
  // (a Party member), with that session's in-world date and the entries.
  const bySession = entitySessions(doc, e.id);
  const sessionsHtml = bySession.length
    ? `<ol class="wiki-sessions">${bySession.map((s) => `<li>
        <b>${s.number ? `Session ${s.number}` : 'Before the first session'}</b>${s.inWorldDate ? ` <span class="dim small">· ${esc(s.inWorldDate)}</span>` : ''}${s.attended ? ' <span class="chip sm">Came</span>' : ''}
        ${s.entries.map((j) => `<div><button type="button" class="wiki-link" data-wiki-source-journal="${esc(j.id)}">${esc(j.inWorldDate || String(j.createdAt || '').slice(0, 10))}</button> <span class="dim small">${esc(j.source || '')}</span><div class="wiki-snippet">${esc(plainSnippet(j.text))}</div></div>`).join('')}
      </li>`).join('')}</ol>`
    : '';
  const record = recordSections(doc, e.id, { glossary: currentGlossary() }) || [];
  const parts = [
    part('overview', 'Overview', leadHtml(textHtml(doc, e.overview || ''), e.overview)),
    part('lore-summary', 'Summary', e.type === 'lore' && e.summary ? textHtml(doc, e.summary) : ''),
    part('lore-detail', 'Detail', e.type === 'lore' && e.detail ? textHtml(doc, e.detail) : ''),
    part('gm-notes', 'Secret / hidden (GM)', plainSnippet(e.revealed || '').replace(/<[^>]*>|&nbsp;/g, '').trim()
      ? `<div class="wiki-text wiki-gm-block"><span class="wiki-gm-tag">GM only</span>${buildMentionEditorHTML(doc, wikiLinksToMentions(e.revealed))}</div>`
      : ''),
    part('details', 'Details', recordHtml(doc, record), record.map((s) => ({ id: s.id, title: s.title }))),
    part('contains', 'Contains', linkList(page.children, (c) => (c.placeKind ? ` <span class="dim small">${esc(PLACE_KIND_LABEL[c.placeKind])}</span>` : ''))),
    part('here', 'Here', linkList(page.here)),
    part('on-the-map', 'On the map', mapSpotsHtml(doc, e)),
    part('relationships', 'Relationships', relationsHtml(page, true)),
    part('connections', 'Connections', connectionsHtml(doc, e, ui, false)),
    part('standing', 'Standing', factionStandingHtml(doc, e, false)),
    part('territory', 'Territory', territoryWikiHtml(doc, e, false)),
    part('hooks', 'Hooks', hooksWikiHtml(doc, e, false)),
    part('knowledge', 'What is known', knowledgeWikiHtml(doc, e, false)),
    part('history', 'History', engineHistoryHtml(doc, e, false)),
    part('linked-from', 'Linked from', linkedFromHtml),
    part('sessions', 'Appears in sessions', sessionsHtml),
  ].filter(Boolean);
  const html = `<article class="wiki-page" data-wiki-page="${esc(e.id)}">
    ${pageBar(e, ui, breadcrumbHtml(page))}
    <header class="wiki-title">
      <div class="class-label">${esc(recordLabel(doc, e))}</div>
      <h2>${esc(page.name)}</h2>
      <div class="wiki-sub">${recordStatus(e)} ${visibilitySwitch(e)}</div>
      ${page.aliases.length ? `<div class="wiki-aka dim small">Also known as ${page.aliases.map(esc).join(', ')}</div>` : ''}
    </header>
    ${redLinkChooser(doc, ui.wikiRedLinkPick)}
    <div class="wiki-layout">
      <div class="wiki-main">${parts.map((p) => p.html).join('')}</div>
      ${infoboxHtml(page, doc)}
    </div>
    ${pageSettingsHtml(doc, e, ui)}
  </article>`;
  return { html, parts };
}

function playerParts(doc, e, ui) {
  const safe = playerSafe(doc, e.id);
  if (!safe) {
    return {
      parts: [],
      html: `<article class="wiki-page wiki-player" data-wiki-page="${esc(e.id)}">
      ${pageBar(e, ui, '')}
      <p class="wiki-hidden-note">${uiIcon('lock')} Players can’t see this page. Turn Player View off and set it to Players to share it.</p>
    </article>`,
    };
  }
  const crumbs = safe.breadcrumb.length ? breadcrumbHtml({ ...safe }) : '';
  const parts = [
    part('overview', 'Overview', safe.overview ? leadHtml(`<div class="wiki-text">${buildMentionEditorHTML(doc, wikiLinksToMentions(safe.overview))}</div>`, safe.overview) : ''),
    part('lore-summary', 'Summary', safe.summary ? `<div class="wiki-text">${buildMentionEditorHTML(doc, wikiLinksToMentions(safe.summary))}</div>` : ''),
    part('lore-detail', 'Detail', safe.detail ? `<div class="wiki-text">${buildMentionEditorHTML(doc, wikiLinksToMentions(safe.detail))}</div>` : ''),
    part('details', 'Details', safe.record.length ? recordHtml(doc, safe.record) : '', safe.record.map((s) => ({ id: s.id, title: s.title }))),
    part('contains', 'Contains', linkList(safe.children)),
    part('here', 'Here', linkList(safe.here)),
    part('relationships', 'Relationships', relationsHtml(safe, false)),
    part('connections', 'Connections', connectionsHtml(doc, e, ui, true)),
    part('standing', 'Standing', factionStandingHtml(doc, e, true)),
    part('territory', 'Territory', territoryWikiHtml(doc, e, true)),
    part('knowledge', 'What is known', knowledgeWikiHtml(doc, e, true)),
    part('history', 'History', engineHistoryHtml(doc, e, true)),
  ].filter(Boolean);
  const html = `<article class="wiki-page wiki-player" data-wiki-page="${esc(e.id)}">
    ${pageBar(e, ui, crumbs)}
    <header class="wiki-title">
      <div class="class-label">${esc(safe.typeLabel)}${safe.placeKind ? ` / ${esc(PLACE_KIND_LABEL[safe.placeKind])}` : ''}</div>
      <h2>${esc(safe.name)}</h2>
      <div class="wiki-sub"><span class="wiki-badge wiki-badge-shared">${uiIcon('eye')} Player View</span></div>
    </header>
    <div class="wiki-layout">
      <div class="wiki-main">${parts.map((p) => p.html).join('')}</div>
      ${infoboxHtml(safe)}
    </div>
  </article>`;
  return { html, parts };
}

/** An entity's page in Read mode with its outline: `{html, outline}`, the
 *  outline being `[{id, title, sub: [{id, title}]}]` with ids as the
 *  section element ids (the portal's left nav lists it). */
export function wikiPageWithOutline(doc, e, ui = {}) {
  const { html, parts } = ui.wikiPlayerView ? playerParts(doc, e, ui) : gmParts(doc, e, ui);
  return { html, outline: parts.map((p) => ({ id: secId(p.id), title: p.title, sub: p.sub.map((s) => ({ id: secId(s.id), title: s.title })) })) };
}

/** An entity's page in Read mode — the GM's view, or the player-safe one
 *  while Player View is on. */
export function wikiPage(doc, e, ui = {}) {
  return wikiPageWithOutline(doc, e, ui).html;
}

/** The 📖 button on the Entity Editor's head row that switches to Read. */
export function wikiReadButton(e) {
  return `<button type="button" class="icon-btn" data-wiki-read="${esc(e.id)}" title="Read this as a wiki page" aria-label="Read as a wiki page">${uiIcon('book-open')}</button>`;
}

/** The Wiki panel: every page (or, in Player View, every shared page),
 *  searchable and filterable by type, plus the red links waiting for pages. */
export function wikiPanel(doc, ui = {}) {
  const genre = doc.settings && doc.settings.genrePack;
  const player = !!ui.wikiPlayerView;
  const rows = wikiIndex(doc, { search: ui.wikiSearch || '', type: ui.wikiType || '' }).filter((r) => !player || sharedWithPlayers(r.visibility));
  // Each type lists its topics — tags, or Zone/System/Planet for Locations
  // (wikiTopicGroups) — closed until clicked. ui.wikiTopicsOpen remembers
  // the open ones ("type|topic") across redraws; a search opens them all.
  const openTopics = ui.wikiTopicsOpen || new Set();
  const openAll = !!(ui.wikiSearch || '').trim();
  const rowHtml = (r) => `<li>
        <button type="button" class="wiki-link" data-wiki-open="${esc(r.id)}">${esc(r.name)}</button>
        ${r.placeKind ? `<span class="dim small">${esc(PLACE_KIND_LABEL[r.placeKind])}</span>` : ''}
        ${!player && sharedWithPlayers(r.visibility) ? `<span class="wiki-badge wiki-badge-shared" title="${r.visibility === 'public' ? 'Public: shared with players and listed in Active Campaigns' : 'Shared with players'}">${uiIcon(r.visibility === 'public' ? 'users' : 'eye')}</span>` : ''}
        ${!player && r.linkCount ? `<span class="dim small" title="Places that link here">${uiIcon('undo-2')} ${r.linkCount}</span>` : ''}
      </li>`;
  const groupsHtml = wikiTopicGroups(doc, rows).map((sec) => `
    <div class="wiki-index-group">
      <h4>${esc(sec.label)} <span class="dim small">${sec.count}</span></h4>
      ${sec.topics.map((t) => {
        const key = `${sec.type}|${t.id}`;
        const open = openAll || openTopics.has(key);
        return `<div class="wiki-topic">
          <button type="button" class="wiki-topic-toggle" data-wiki-topic-toggle="${esc(key)}" aria-expanded="${open}">${uiIcon(open ? 'chevron-down' : 'chevron-right')} ${esc(t.label)} <span class="dim small">${t.items.length}</span></button>
          ${open ? `<ul class="wiki-list">${t.items.map(rowHtml).join('')}</ul>` : ''}
        </div>`;
      }).join('')}
    </div>`).join('');
  const red = player ? [] : unresolvedLinks(doc);
  const redHtml = red.length ? `<div class="wiki-index-group wiki-redlinks">
      <h4>Red links <span class="dim small">${red.length}</span></h4>
      <p class="dim small">Linked to, but no page yet.</p>
      <ul class="wiki-list">${red.map((r) => `<li><button type="button" class="wiki-link wiki-redlink" data-wiki-redlink="${esc(r.name)}" title="Create this page">${esc(r.name)}</button> <span class="dim small">${r.sources.map((s) => esc(s.label)).join(', ')}</span></li>`).join('')}</ul>
    </div>` : '';
  const typeOptions = ['', ...ENTITY_TYPES].map((t) => `<option value="${t}" ${(ui.wikiType || '') === t ? 'selected' : ''}>${t ? esc(entityTypeLabel(t, genre)) : 'All types'}</option>`).join('');
  return `<div class="wiki-index">
    <div class="wiki-index-bar">
      <input class="drawer-search" data-wiki-search value="${esc(ui.wikiSearch || '')}" placeholder="Search pages, aliases, tags…">
      <select data-wiki-type aria-label="Type">${typeOptions}</select>
      ${playerViewToggle(ui)}
      ${wikiExportButton(player)}
      <button type="button" class="chip sm${ui.wikiTimeline ? ' active' : ''}" data-wiki-timeline aria-pressed="${!!ui.wikiTimeline}" title="${ui.wikiTimeline ? 'Back to the pages' : 'The campaign Timeline, with links to its pages'}">${uiIcon('hourglass')} Timeline</button>
    </div>
    ${ui.wikiRedLinkPick ? redLinkChooser(doc, ui.wikiRedLinkPick) : ''}
    ${ui.wikiTimeline ? wikiTimelineHtml(doc, { player, link: (id, name) => `<button type="button" class="wiki-link" data-wiki-open="${esc(id)}">${esc(name)}</button>` }) : `${groupsHtml || `<p class="dim small">${player ? 'No pages are shared with players yet.' : 'No pages match.'}</p>`}
    ${redHtml}`}
  </div>`;
}

/** The campaign Timeline as a wiki page (domain/wikiTimeline.js), read only:
 *  acts and scenes, or each Tale's stages and scenes, every Encounter and
 *  place a link made by `link(id, name)` (the panel's buttons, the
 *  portal's anchors). */
export function wikiTimelineHtml(doc, { player = false, link }) {
  const { mode, groups } = wikiTimeline(doc, { player });
  if (!groups.length) {
    return `<p class="dim small wiki-timeline-empty">${player ? 'Nothing on the Timeline is shared with players yet.' : 'Nothing on the Timeline yet. Scenes and Encounters appear here as they are played.'}</p>`;
  }
  const status = (s) => (s ? ` <span class="wiki-timeline-status">${esc(s.charAt(0).toUpperCase() + s.slice(1))}</span>` : '');
  const places = (list) => (list.length ? `<div class="wiki-timeline-places small">${uiIcon('map-pin')} ${list.map((p) => link(p.id, p.name)).join(', ')}</div>` : '');
  const encHtml = (e) => `<div class="wiki-timeline-encounter">${link(e.id, e.name)}${status(e.status)}${places(e.places)}</div>`;
  const item = (it) => {
    if (it.kind === 'scene') {
      return `<li class="wiki-timeline-item">
        <div class="wiki-timeline-head"><b>Scene ${esc(String(it.number || ''))}</b> <span class="dim small">${esc(it.date)}</span></div>
        ${it.encounters.map(encHtml).join('')}
        ${it.text && !it.encounters.some((e) => e.name === it.text) ? `<p class="dim small">${esc(it.text)}</p>` : ''}
        ${it.steps.length ? `<div class="dim small">Turn steps: ${it.steps.map(esc).join(' · ')}</div>` : ''}
      </li>`;
    }
    if (it.kind === 'encounter') return `<li class="wiki-timeline-item">${encHtml(it)}<span class="dim small">${esc(it.date)}</span></li>`;
    return `<li class="wiki-timeline-item dim small">${uiIcon(it.kind === 'campaign-turn' ? 'rotate-ccw' : 'chevron-right')} ${esc(it.text)} <span>${esc(it.date)}</span></li>`;
  };
  return `<div class="wiki-timeline">
    <p class="dim small">${mode === 'turns' ? 'Told in Tales, Stages and Scenes, oldest first.' : 'Told in Acts and Scenes, oldest first.'}</p>
    ${groups.map((g) => `<section class="wiki-timeline-group">
      <h3>${g.entityId ? link(g.entityId, g.title) : esc(g.title)}${g.current ? ' <span class="chip sm">now</span>' : ''}</h3>
      ${g.stages.map((st) => `${st.title ? `<h4>${esc(st.title)}</h4>` : ''}<ol class="wiki-timeline-list">${st.items.map(item).join('')}</ol>`).join('')}
    </section>`).join('')}
  </div>`;
}

// Re-exported for the shell's red-link click: is this mention span a link
// that resolves to nothing at all?
export function isRedLinkSpan(span) {
  return !!span && !span.hasAttribute('data-open-entity') && !span.hasAttribute('data-doc-open') && !span.hasAttribute('data-map-open') && !span.hasAttribute('data-mention-upload-needed');
}
