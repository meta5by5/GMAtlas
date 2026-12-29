// placeholders.js — which placeholder pictures a campaign has, and the one
// that fits an entity with no picture of its own (data/placeholders.js;
// direct request, 2026-12-28). Pure: reads the campaign, stores nothing.
// A people's pictures are there only while its license is in use here
// (rulesConstitution.js isLicenseInUse), so removing a ruleset removes them.

import { LOCATION_PLACEHOLDERS, MONSTER_PLACEHOLDER, PEOPLE_PLACEHOLDERS, GENDERS } from '../data/placeholders.js';
import { LICENSES } from '../data/licenses.js';
import { isLicenseInUse } from '../data/rulesConstitution.js';
import { findFiveLeaguesOrigin } from '../data/fiveLeaguesOrigins.js';
import { placeKindOf } from './placeTree.js';

const CORE_LABEL = 'GMAtlas';
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

function sourceLabel(license) {
  if (license === 'core') return CORE_LABEL;
  const lic = LICENSES.find((x) => x.id === license);
  return lic ? (lic.family && lic.family !== lic.label ? `${lic.family}: ${lic.label}` : lic.label) : license;
}

/** The licenses whose peoples are pictured here: GMAtlas's own, then each
 *  one in use. */
function peopleSets(campaign) {
  const settings = (campaign && campaign.settings) || {};
  return PEOPLE_PLACEHOLDERS.filter((s) => s.license === 'core' || isLicenseInUse(settings, s.license));
}

function personEntry(license, p, gender) {
  const g = GENDERS.find((x) => x.key === gender);
  const source = sourceLabel(license);
  return {
    id: `ph:npc:${license}:${p.key}${p.one ? '' : `:${gender}`}`,
    kind: 'npc', key: p.key, people: p.label, gender: p.one ? '' : gender, look: p.look, license, source,
    label: p.one ? p.label : `${p.label} (${g.label})`,
    tags: [source, p.label, 'NPC', ...(p.one ? [] : [g.label])],
  };
}

function placeEntry(p) {
  return { id: `ph:location:${p.key}`, kind: 'location', key: p.key, art: p.art, label: p.label, license: 'core', source: CORE_LABEL, tags: [CORE_LABEL, 'Location', p.label] };
}

const MONSTER = { id: 'ph:monster', kind: 'monster', key: MONSTER_PLACEHOLDER.key, art: MONSTER_PLACEHOLDER.art, label: MONSTER_PLACEHOLDER.label, license: 'core', source: CORE_LABEL, tags: [CORE_LABEL, 'Monster'] };

/** Every placeholder this campaign has: kinds of place, the monster, then
 *  each pictured license's peoples, both genders. */
export function listPlaceholders(campaign) {
  const people = peopleSets(campaign).flatMap((s) => s.peoples.flatMap((p) => (p.one ? [personEntry(s.license, p, '')] : GENDERS.map((g) => personEntry(s.license, p, g.key)))));
  return [...LOCATION_PLACEHOLDERS.map(placeEntry), MONSTER, ...people];
}

/** The placeholders grouped by where they come from, in list order. */
export function groupPlaceholders(list) {
  const groups = [];
  for (const p of list) {
    let g = groups.find((x) => x.source === p.source);
    if (!g) groups.push(g = { source: p.source, items: [] });
    g.items.push(p);
  }
  return groups;
}

// --- The one for an entity ---------------------------------------------

function tagsOf(e) { return ((e && e.tags) || []).map((t) => String(t)); }

function statFieldValues(e, re) {
  const out = [];
  for (const g of (e && Array.isArray(e.statblocks) ? e.statblocks : [])) {
    for (const fld of (g && g.fields) || []) if (re.test(String(fld.key || '').trim())) out.push(String(fld.value || ''));
  }
  return out;
}

const PEOPLE_FIELD = /^(species|ancestry|race|origin|kin|lineage|people)$/i;
const GENDER_FIELD = /^(gender|sex)$/i;
const WOMAN = ['f', 'female', 'woman', 'women', 'girl', 'she', 'her', 'lady'];
const MAN = ['m', 'male', 'man', 'men', 'boy', 'he', 'him', 'lord'];

/** 'm' or 'f': a Gender field or tag if it says, else picked from the id so
 *  it stays the same. */
export function entityGender(e) {
  for (const v of [...statFieldValues(e, GENDER_FIELD), e && e.gender, ...tagsOf(e)]) {
    const w = String(v || '').trim().toLowerCase();
    if (WOMAN.includes(w)) return 'f';
    if (MAN.includes(w)) return 'm';
  }
  let h = 0;
  for (const c of String((e && e.id) || '')) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return h % 2 ? 'f' : 'm';
}

// What an entity says it is: its Five Leagues Origin, a Species / Ancestry
// / Race field, then its tags. A value like 'Dwarf (Mountain)' counts as
// 'Dwarf'.
function peopleCandidates(e) {
  const origin = e && e.fiveLeaguesOrigin ? findFiveLeaguesOrigin(e.fiveLeaguesOrigin) : null;
  const raw = [origin && origin.label, ...statFieldValues(e, PEOPLE_FIELD), ...tagsOf(e)].filter(Boolean);
  return raw.flatMap((v) => [norm(v), norm(String(v).split(/[(,/;]/)[0])]).filter(Boolean);
}

function placeCandidates(e) {
  return [placeKindOf(e), e.locationTypeIcon, ...tagsOf(e)].map((v) => String(v || '').trim().toLowerCase()).filter(Boolean);
}

/** The placeholder that fits an entity with no picture, or null: a kind of
 *  place for a Location, the monster for a Bestiary entry, and for an NPC
 *  its people (from a license in use here) as man or woman, else a human. */
export function entityPlaceholder(campaign, e) {
  if (!e) return null;
  if (e.type === 'lifeform') return MONSTER;
  if (e.type === 'location') {
    const wanted = placeCandidates(e);
    const hit = wanted.map((w) => LOCATION_PLACEHOLDERS.find((p) => p.match.includes(w))).find(Boolean);
    return placeEntry(hit || LOCATION_PLACEHOLDERS.find((p) => p.key === 'site'));
  }
  if (e.type !== 'npc') return null;
  const sets = peopleSets(campaign);
  // A licensed book's people before GMAtlas's own human.
  const ordered = [...sets.filter((s) => s.license !== 'core'), ...sets.filter((s) => s.license === 'core')];
  const wanted = peopleCandidates(e);
  const gender = entityGender(e);
  for (const w of wanted) {
    for (const s of ordered) {
      const p = s.peoples.find((x) => x.key === w || norm(x.label) === w);
      if (p) return personEntry(s.license, p, p.one ? '' : gender);
    }
  }
  const human = ordered.map((s) => [s, s.peoples.find((x) => x.key === 'human')]).find(([, p]) => p);
  return personEntry(human[0].license, human[1], gender);
}
