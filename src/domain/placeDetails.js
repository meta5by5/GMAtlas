// placeDetails.js — a Location's details, filtered by its place kind and
// rolled from its site's theme (direct request, 2026-12-08;
// design/adr/place-details-and-site-themes.md). Pure: each function takes a
// campaign and returns a new one.
//
// A place's theme is found by walking up: a dungeon map bound to the place
// (as the dungeon, a floor or a room) gives its theme first; then the
// place's own `siteTheme`; then the place it sits inside. So a room inside a
// crypt rolls crypt details, and a floor's purpose comes from its map's
// floor plan.

import { getEntity, updateEntity, getContainingLocation } from './entities.js';
import { listDungeonMaps, setDungeonMapTheme } from './dungeonCrawls.js';
import { listThreads } from './threads.js';
import { rollLocationSensoryField, rollLocationFantasyField, editLocationSensoryField, editLocationFantasyField } from './session.js';
import { DUNGEON_THEMES, findDungeonTheme } from '../data/dungeonThemes.js';
import { PLACE_DETAIL_FIELDS, SITE_THEME_DETAILS, GENERIC_PLACE_DETAILS } from '../data/placeDetails.js';
import { basePlaceKind } from '../data/hexcrawlIcons.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const SENSES = ['sights', 'smells', 'sounds'];

/** The dungeon map (and tile key, for a room) bound to this place, if any:
 *  `{map, role: 'dungeon'|'level'|'room', tileKey}` or null. */
export function placeMapBinding(campaign, id) {
  for (const m of listDungeonMaps(campaign)) {
    if (m.levelEntityId === id) return { map: m, role: 'level', tileKey: '' };
    for (const t of Object.values(m.tiles || {})) {
      if (t && t.locationEntityId === id) return { map: m, role: 'room', tileKey: t.archetypeKey || '' };
    }
  }
  const d = listDungeonMaps(campaign).find((m) => m.locationEntityId === id);
  return d ? { map: d, role: 'dungeon', tileKey: '' } : null;
}

/** This place's theme key and where it comes from: `{key, from}`, `from`
 *  being 'map', 'own' or the id of the place it was inherited from. Key is
 *  null when there's none. */
export function placeTheme(campaign, id) {
  const seen = new Set();
  let cur = getEntity(campaign, id);
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    const b = placeMapBinding(campaign, cur.id);
    if (b && findDungeonTheme(b.map.theme)) return { key: b.map.theme, from: cur.id === id ? 'map' : cur.id };
    if (findDungeonTheme(cur.siteTheme)) return { key: cur.siteTheme, from: cur.id === id ? 'own' : cur.id };
    cur = getContainingLocation(campaign, cur.id);
  }
  return { key: null, from: null };
}

/** The place details that fit this Location, in order: its place kind and
 *  the campaign's genre pick them (data/placeDetails.js). */
export function placeDetailFields(campaign, id) {
  const e = getEntity(campaign, id);
  if (!e || e.type !== 'location') return [];
  const genre = (campaign.settings && campaign.settings.genrePack) || 'sci-fi-generic';
  const kind = basePlaceKind(e.placeKind);
  return PLACE_DETAIL_FIELDS.filter((f) => f.kinds.includes(kind) && (!f.genres || f.genres.includes(genre)));
}

/** A theme's label, or ''. */
export function themeLabel(key) {
  const t = findDungeonTheme(key);
  return t ? t.label : '';
}

/** Every theme a site can have: `[{key, label}]`. */
export function siteThemeChoices() {
  return DUNGEON_THEMES.map((t) => ({ key: t.key, label: t.label }));
}

/** Sets (or, with '', clears) a site's theme. Dungeon maps bound to this
 *  place as the dungeon take the same theme, and their floors roll new
 *  plans to suit it. */
export function setSiteTheme(campaign, id, key, { rng = Math.random } = {}) {
  const e = getEntity(campaign, id);
  if (!e || e.type !== 'location') return campaign;
  const theme = findDungeonTheme(key);
  let next = updateEntity(campaign, id, { siteTheme: theme ? theme.key : '' });
  for (const m of listDungeonMaps(next).filter((x) => x.locationEntityId === id)) {
    if ((m.theme || null) !== (theme ? theme.key : null)) next = setDungeonMapTheme(next, m.id, theme ? theme.key : null, { rng });
  }
  return next;
}

// The text a theme-rolled field gets. Null when there's nothing to roll.
function themedText(campaign, id, field, rng) {
  const theme = findDungeonTheme(placeTheme(campaign, id).key);
  const details = theme ? SITE_THEME_DETAILS[theme.key] : null;
  const b = placeMapBinding(campaign, id);
  const plan = b && b.map.floorPlan;
  const floors = theme ? theme.floors : [];
  switch (field) {
    case 'floorPurpose': {
      if (plan) return `${plan.label}: ${plan.purpose}`;
      if (floors.length) { const f = pick(floors, rng); return `${f.label}: ${f.purpose}`; }
      return pick(GENERIC_PLACE_DETAILS.floorPurpose, rng);
    }
    case 'floorRuler': {
      if (plan && plan.major) return `${plan.major.name}: ${plan.major.role}`;
      if (floors.length) { const [name, role] = pick(pick(floors, rng).major, rng); return `${name}: ${role}`; }
      return pick(GENERIC_PLACE_DETAILS.floorRuler, rng);
    }
    case 'roomPurpose': {
      // The floor plan's own room for this tile first; then any room the
      // theme's floors need.
      const planned = plan && b.tileKey && (plan.rooms || []).find((r) => r.tileKey === b.tileKey);
      if (planned) return `${planned.name}: ${planned.role}`;
      const rooms = floors.flatMap((f) => f.rooms);
      if (rooms.length) { const [, name, what] = pick(rooms, rng); return `${name}: ${what}`; }
      return pick(GENERIC_PLACE_DETAILS.roomPurpose, rng);
    }
    case 'storyHook': {
      const hook = pick((details && details.storyHook) || GENERIC_PLACE_DETAILS.storyHook, rng);
      // Tie it to the story: one of the campaign's open threads, if any.
      const open = listThreads(campaign).filter((t) => t.status === 'active' && t.name);
      return open.length ? `${hook} Ties to: ${pick(open, rng).name}.` : hook;
    }
    default: {
      const list = (details && details[field]) || GENERIC_PLACE_DETAILS[field];
      return list && list.length ? pick(list, rng) : null;
    }
  }
}

/** Rolls one place detail into the Location. Senses roll from the theme
 *  when the place has one, otherwise from the Location Themes tables; the
 *  fantasy settlement fields roll from their own tables; the theme
 *  picks a random theme. No-op for a detail that doesn't fit the place. */
export function rollPlaceDetail(campaign, id, field, { rng = Math.random, genrePack } = {}) {
  const f = placeDetailFields(campaign, id).find((x) => x.key === field);
  if (!f || !f.roll) return campaign;
  if (f.roll === 'fantasy') return rollLocationFantasyField(campaign, id, field, { rng, genrePack });
  if (f.roll === 'theme' && field === 'siteTheme') return setSiteTheme(campaign, id, pick(DUNGEON_THEMES, rng).key, { rng });
  if (f.roll === 'sense') {
    const theme = placeTheme(campaign, id).key;
    const list = theme && SITE_THEME_DETAILS[theme] && SITE_THEME_DETAILS[theme][field];
    if (!list || !list.length) return rollLocationSensoryField(campaign, id, field, { rng, genrePack });
    const next = clone(campaign);
    const e = getEntity(next, id);
    e[field] = pick(list, rng);
    // A themed roll has no oracle table entry to write edits back to.
    if (e.sensorySource && typeof e.sensorySource === 'object') e.sensorySource[field] = null;
    return next;
  }
  const text = themedText(campaign, id, field, rng);
  return text ? updateEntity(campaign, id, { [field]: text }) : campaign;
}

/** Edits one place detail by hand. A sense or fantasy field that was
 *  rolled from an oracle table also updates that table entry, as before. */
export function editPlaceDetail(campaign, id, field, value) {
  if (SENSES.includes(field)) return editLocationSensoryField(campaign, id, field, value);
  const f = PLACE_DETAIL_FIELDS.find((x) => x.key === field);
  if (!f) return campaign;
  if (f.roll === 'fantasy') return editLocationFantasyField(campaign, id, field, value);
  if (field === 'siteTheme') return setSiteTheme(campaign, id, value);
  return updateEntity(campaign, id, { [field]: String(value || '') });
}

/** Rolls every place detail that fits this place and is still empty. The
 *  theme itself is left alone, and so is a detail with no roll. */
export function fillPlaceDetails(campaign, id, { rng = Math.random, genrePack } = {}) {
  let next = campaign;
  for (const f of placeDetailFields(campaign, id)) {
    if (!f.roll || f.key === 'siteTheme') continue;
    const e = getEntity(next, id);
    if (String(e[f.key] || '').trim()) continue;
    next = rollPlaceDetail(next, id, f.key, { rng, genrePack });
  }
  return next;
}

/** A Location's description as one Journal entry (direct request,
 *  2026-12-24): its name, Overview, then each place detail that is filled
 *  in. '' when there is nothing but the name. */
export function placeJournalText(campaign, id) {
  const e = getEntity(campaign, id);
  if (!e || e.type !== 'location') return '';
  const plain = (v) => String(v == null ? '' : v).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();
  const lines = [];
  const overview = plain(e.overview);
  if (overview) lines.push(overview);
  for (const f of placeDetailFields(campaign, id)) {
    if (f.key === 'siteTheme') continue;
    const v = plain(e[f.key]);
    if (v) lines.push(`${f.label}: ${v}`);
  }
  if (!lines.length) return '';
  return [`@[${e.name || 'Unnamed'}]`, ...lines].join('\n');
}
