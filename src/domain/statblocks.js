// statblocks.js — structured NPC / vehicle / character statblocks as pure data
// attached to an entity record via entity.statblocks — an ARRAY of groups, so
// an entity can carry more than one simultaneously (e.g. a character with both
// a Starforged and a 5PFH sheet, or an NPC with two Bestiary templates active
// at once) rather than being forced to toggle/replace a single one. Vehicle
// statblocks auto-attach when an asset entity carries the "vehicle" tag
// (singular or plural, case-insensitive).
//
// Pure functions only. Mutators here operate on an already-cloned entity
// object, matching the pattern entities.js uses for its own mutators.

// A field is either a free-text row ({key, value}) or a numeric "track" row
// ({key, value, max, track: true}) — the Crew-Link-style click-to-set scale
// (click a box to set the value; double-click the value badge to roll d6 +
// value vs 2d10, see domain/dice.js). A field's shape (track vs text,
// attribute vs plain) and name are fixed once created — see
// data/statblockTemplates.js for the Bestiary/character templates that
// define them, editable in Settings. The entity view only edits values.
import { findRuleset, RULESETS } from '../data/rulesets.js';
import { DEFAULT_STATBLOCK_TEMPLATES } from '../data/statblockTemplates.js';
import { DEFAULT_GEAR_TEMPLATES, GEAR_TEMPLATE_SYSTEMS } from '../data/gearTemplates.js';

const CHARACTER_DEFAULT_RULESET = 'starforged';
const DEFAULT_BESTIARY_TEMPLATE = 'generic';

const NPC_DEFAULT_FIELDS = [
  { key: 'Role', value: '' },
  { key: 'Disposition', value: '' },
  { key: 'Health', value: 5, max: 5, track: true },
  { key: 'Combat / Danger', value: '' },
  { key: 'Notable Gear', value: '' },
  { key: 'Motivation', value: '' },
];

const VEHICLE_DEFAULT_FIELDS = [
  { key: 'Hull / Integrity', value: 5, max: 5, track: true },
  { key: 'Speed', value: '' },
  { key: 'Armament', value: '' },
  { key: 'Crew Capacity', value: '' },
  { key: 'Condition', value: 'Operational' },
];

const DEFAULT_TRACK_MAX = 5;

function fieldsFrom(defaults) {
  return defaults.map((f) => ({ ...f }));
}

/** True if the entity's tags include "vehicle"/"vehicles" (exact, case-insensitive). */
export function hasVehicleTag(entity) {
  return Array.isArray(entity && entity.tags) && entity.tags.some((t) => /^vehicles?$/i.test(String(t).trim()));
}

/** A "number textfield": a track field drawn as a directly-editable number
 *  box with ＋/− (instead of click-to-set boxes), max still enforced. Set by
 *  `display: 'number'` on the field, or on the same-keyed track in its
 *  ruleset's characterTemplate (data/rulesets.js) — so sheets made before a
 *  ruleset adopted it switch over too. The one test every renderer uses. */
export function isNumberTextfield(field, rulesetId) {
  if (!field || !field.track) return false;
  if (field.display) return field.display === 'number';
  const ruleset = rulesetId ? findRuleset(rulesetId) : null;
  const tracks = (ruleset && ruleset.characterTemplate && ruleset.characterTemplate.tracks) || [];
  const t = tracks.find((x) => String(x.key).toLowerCase() === String(field.key || '').toLowerCase());
  return !!t && t.display === 'number';
}

/** True if the entity's tags include "character" (case-insensitive) — the
 *  flag that marks an NPC as a Party member (see domain/party.js) and makes
 *  it default to a full character sheet instead of a Bestiary statblock. */
export function hasCharacterTag(entity) {
  return Array.isArray(entity && entity.tags) && entity.tags.some((t) => /^characters?$/i.test(String(t).trim()));
}

/**
 * Merge campaign.settings.statblockTemplates (user edits) onto the built-in
 * Bestiary defaults (data/statblockTemplates.js) — a system id present in
 * the override map fully replaces that system's default; systems the user
 * hasn't touched fall through to the shipped default untouched.
 */
export function getStatblockTemplates(settings) {
  const overrides = (settings && settings.statblockTemplates) || {};
  const out = {};
  for (const id of Object.keys(DEFAULT_STATBLOCK_TEMPLATES)) out[id] = overrides[id] || DEFAULT_STATBLOCK_TEMPLATES[id];
  for (const id of Object.keys(overrides)) if (!out[id]) out[id] = overrides[id];
  return out;
}

export function listStatblockTemplateIds(settings) {
  return Object.keys(getStatblockTemplates(settings));
}

function templateFieldToStatblockField(f) {
  if (f.kind === 'track') {
    // Real bug, found while building the Bestiary 'fiveleagues-lifeform'
    // restyle (direct follow-up request): `f.max || DEFAULT_TRACK_MAX`
    // treats an explicitly-authored `max: 0` (data/statblockTemplates.js's
    // own MP field — correctly 0 for every ordinary, non-Aberration Enemy
    // Table creature) as "not specified," silently replacing it with the
    // default track size (5) instead. A freshly-created 'fiveleagues-
    // lifeform' statblock (via Settings' own "+ Add statblock" flow) would
    // get MP max 5 from the moment it's created — wrongly reading as a
    // real Aberration (isFiveLeaguesAberrationEntity, drawers/index.js)
    // before a GM ever touched it. Already-imported content (the ~121-
    // entity Bestiary content packs, built by a separate script that never
    // ran through this function) was never affected. Explicit null/
    // undefined check instead of falsy-coercion fixes it for every other
    // ruleset's own zero-max track fields too, not just this one.
    const max = f.max != null ? f.max : DEFAULT_TRACK_MAX;
    const field = { key: f.key, value: clamp(Number(f.value) || 0, 0, max), max, track: true, rollMethod: f.rollMethod || 'none' };
    if (field.rollMethod === 'flat') field.target = f.target || 6;
    if (field.rollMethod === 'traveller') field.target = f.target || 8;
    return field;
  }
  if (f.kind === 'attribute') {
    // A rollable stat/modifier (Edge, Combat, Speed, ...): a directly-
    // editable signed number, not a 1-5 click-to-set meter (that's `track`,
    // reserved for depleting resources like Health/Hull) — see attrRow in
    // ui/drawers/index.js. `format` picks the display convention (sign/
    // inches/plain — FIELD_FORMATS); `rollMethod` picks the dice model
    // (none/action/flat/traveller — ROLL_METHODS), each system's content, not
    // hardcoded per-system UI logic.
    const field = { key: f.key, value: Number(f.value) || 0, attribute: true, rollMethod: f.rollMethod || 'none', format: f.format || 'sign' };
    if (field.rollMethod === 'flat') field.target = f.target || 6;
    if (field.rollMethod === 'traveller') field.target = f.target || 8;
    return field;
  }
  return { key: f.key, value: '' };
}

/** Build a fresh statblock GROUP for `kind` ('npc' | 'vehicle' | 'character'
 *  | 'gear'). A 'character' group is a full player-character sheet built
 *  from the chosen ruleset's template (see data/rulesets.js): stats and
 *  resource tracks are both rendered as click-to-set/roll tracks by the UI —
 *  the `group` tag only decides which section of the sheet they appear in.
 *  An 'npc' (or 'vehicle') group is built from a Bestiary template —
 *  `templateId` picks which one (defaults to 'generic'/'vehicle'); pass
 *  `settings` (campaign.settings) so user-edited templates are honored.
 *  A 'gear' group (ADR 0012, Item entities) is discriminated by `ruleset`
 *  like 'character' — an item can carry several simultaneously, one per
 *  system — but built from a Bestiary-shaped field template (data/
 *  gearTemplates.js), since gear stats are heterogeneous (mostly descriptive
 *  text) rather than the homogeneous stats/tracks shape a character sheet
 *  has. This builds ONE group — an entity can hold several (see
 *  entity.statblocks and addStatblockGroup below). */
export function makeStatblock(kind, rulesetId, templateId, settings) {
  if (kind === 'gear') {
    const tpl = DEFAULT_GEAR_TEMPLATES[rulesetId] || DEFAULT_GEAR_TEMPLATES.hostile;
    const fields = tpl.fields.map(templateFieldToStatblockField);
    return { kind: 'gear', ruleset: DEFAULT_GEAR_TEMPLATES[rulesetId] ? rulesetId : 'hostile', fields };
  }
  if (kind === 'character') {
    const ruleset = findRuleset(rulesetId || CHARACTER_DEFAULT_RULESET);
    const tpl = ruleset.characterTemplate;
    let fields, group;
    if (Array.isArray(tpl.sections)) {
      // D&D 5e-style (direct request: "captures all the data... formatted
      // into similar groups and sections") — a template-declared list of
      // labeled sections (Ability Scores/Saving Throws/Skills/Combat/...),
      // each a flat field list in the SAME {kind, rollMethod, format, ...}
      // shape Bestiary templates already use, reusing
      // templateFieldToStatblockField verbatim rather than a parallel
      // mapper. Every field is tagged with its own section's id so the
      // renderer (characterSheetGroupBlock) can loop over real labeled
      // sections instead of the old binary stat/resource split below —
      // group.sections carries the label metadata (order + display name)
      // so the renderer doesn't need to re-import rulesets.js itself.
      fields = tpl.sections.flatMap((sec) => sec.fields.map((f) => ({ ...templateFieldToStatblockField(f), section: sec.id })));
      group = { kind: 'character', ruleset: ruleset.id, fields, sections: tpl.sections.map((sec) => ({ id: sec.id, label: sec.label })) };
    } else {
      fields = [
        // Stats (Edge/Heart/... , Reaction/Speed/...) are rollable modifiers,
        // not depleting resources — `attribute: true` routes them to the
        // editable-number row (attrRow) rather than the 1-5 click-to-set track
        // boxes, matching how Starforged/5PFH sheets actually present them.
        // Dice model/format default to the ruleset's own (attributeRollMethod/
        // attributeFormat) but a stat can override either (5PFH's Speed is
        // inches-formatted and not rollable, unlike its other stats).
        ...tpl.stats.map((s) => {
          const rollMethod = s.rollMethod || tpl.attributeRollMethod || 'action';
          const field = {
            key: s.key, value: s.value, attribute: true, group: 'stat',
            rollMethod, format: s.format || tpl.attributeFormat || 'sign',
          };
          if (rollMethod === 'flat') field.target = s.target || tpl.attributeTarget || 6;
          if (rollMethod === 'traveller') field.target = s.target || tpl.attributeTarget || 8;
          return field;
        }),
        ...tpl.tracks.map((t) => ({ key: t.key, value: t.value, max: t.max, track: true, group: 'resource', ...(t.display ? { display: t.display } : {}) })),
      ];
      group = { kind: 'character', ruleset: ruleset.id, fields };
    }
    // Weapon table + Gear (direct follow-up request) — 5PFH-specific: the
    // Core rulebook's own character sheet template has a Weapon/Range/
    // Shots/Damage/Traits table plus a Gear line (assets/docs/5PFH-Five-
    // Parsecs-From-Home-v3.pdf, the character sheet layout). Only a 5PFH
    // character-sheet group carries these fields at all — a Starforged or
    // Traveller sheet has no such concept, so nothing is added for those,
    // matching the app's "sandbox for one ruleset at a time, no hint of
    // unrelated features" philosophy. See addStatblockWeapon/
    // updateStatblockWeapon/removeStatblockWeapon/setStatblockGear below.
    // Five Leagues from the Borderlands (data/rulesets.js) reuses this same
    // weapons-table/gear mechanism verbatim rather than a parallel table —
    // its own Weapon/Gear character-sheet layout fits the same Weapon/
    // Range/Shots/Damage/Traits columns fine; `gear` is plain overflow
    // notes (its own earlier reuse as a free-text Skills list was retired
    // once Skills got a real structured checklist — see
    // data/fiveLeaguesCharacter.js).
    if (['5pfh', 'fiveleagues'].includes(ruleset.id)) { group.weapons = []; group.gear = ''; }
    // Five Leagues' own Items table (direct follow-up request: "track...
    // gear storage in self, backpack or stash") — a second, sibling list to
    // Weapons above for non-weapon gear (potions, tools, assorted items),
    // same plain-array-index addressing. 5PFH has no equivalent concept, so
    // this is fiveleagues-only, unlike the weapons table it sits beside.
    if (ruleset.id === 'fiveleagues') { group.items = []; }
    // D&D 5e's own Attacks table (direct request) — same shape/mechanism as
    // 5PFH's weapons table above, just its own ruleset-gated field
    // (name/hit/damageType/notes instead of name/range/shots/damage/
    // traits) rather than a new generalized "table field kind" every other
    // ruleset would need to opt into.
    if (ruleset.id === 'dnd5e') { group.attacks = []; }
    return group;
  }
  const resolvedKind = kind === 'vehicle' ? 'vehicle' : 'npc';
  const templates = getStatblockTemplates(settings);
  const wantId = templateId || (resolvedKind === 'vehicle' ? 'vehicle' : DEFAULT_BESTIARY_TEMPLATE);
  const tpl = templates[wantId] || templates[DEFAULT_BESTIARY_TEMPLATE];
  const fields = tpl ? tpl.fields.map(templateFieldToStatblockField)
    : fieldsFrom(resolvedKind === 'vehicle' ? VEHICLE_DEFAULT_FIELDS : NPC_DEFAULT_FIELDS);
  return { kind: resolvedKind, templateId: wantId, fields };
}

/** Normalize an entity's statblock storage to the array shape, migrating a
 *  legacy singular `entity.statblock` (pre-multi-group) into a one-element
 *  `entity.statblocks` array. Idempotent — safe to call on every mutator. */
export function ensureStatblocksArray(entity) {
  if (!entity) return entity;
  if (!Array.isArray(entity.statblocks)) entity.statblocks = [];
  if (entity.statblock) {
    entity.statblocks.push(entity.statblock);
    delete entity.statblock;
  }
  return entity;
}

// Direct follow-up request: "When creating an NPC entity, add the default
// statblock for the ruleset... a bestiary sheet if not specifically
// selected as character sheet if the NPC is a Character" — a Character
// sheet already resolves settings.statRuleset directly (findRuleset,
// above); a non-#character NPC's auto-attached Bestiary group never did
// the equivalent lookup, always landing on makeStatblock's own generic
// DEFAULT_BESTIARY_TEMPLATE fallback regardless of the active ruleset.
// Keyed by statRuleset (NOT the RULES_PROVIDERS/template-tag id, which
// sometimes differs, e.g. statRuleset '5pfh' vs template-internal
// ruleset: 'fivepfh') — only the systems with a REAL, non-generic
// Bestiary template of their own (data/statblockTemplates.js) are listed;
// traveller/ironsworn fall through to makeStatblock's own existing
// generic fallback unchanged, since no dedicated template exists for
// either yet.
const DEFAULT_NPC_TEMPLATE_BY_RULESET = {
  starforged: 'starforged',
  '5pfh': '5pfh',
  fiveleagues: 'fiveleagues-lifeform',
  dnd5e: 'dnd5e-lifeform',
  shadowdark: 'shadowdark-lifeform',
};

/** True when a Bestiary (kind 'npc') group still holds exactly what its
 *  template would create today — no GM edits to any field, and nothing
 *  added beyond its fields. Anything that can't be confirmed untouched
 *  (an edited value, a user-edited template, extra data) reads as edited,
 *  so it's never discarded by mistake. */
export function isPristineStatblockGroup(group, settings) {
  if (!group || group.kind !== 'npc') return false;
  const extra = Object.keys(group).filter((k) => !['kind', 'templateId', 'fields', 'archived'].includes(k));
  if (extra.some((k) => { const v = group[k]; return Array.isArray(v) ? v.length : (v != null && v !== ''); })) return false;
  const fresh = makeStatblock('npc', null, group.templateId, settings);
  const fields = group.fields || [];
  if (fresh.templateId !== group.templateId || fresh.fields.length !== fields.length) return false;
  return fields.every((f, i) => {
    const g = fresh.fields[i];
    return f.key === g.key && String(f.value == null ? '' : f.value) === String(g.value == null ? '' : g.value) && (f.max == null ? null : f.max) === (g.max == null ? null : g.max);
  });
}

/** Bestiary templates whose Toughness field is now called Tough (the 5PFH
 *  character sheet's own name for it). */
export const TOUGH_TEMPLATE_IDS = ['5pfh', 'planetfall-lifeform', '5pfh-lifeform'];

/** Renames a `Toughness` field to `Tough` in every statblock group on one of
 *  TOUGH_TEMPLATE_IDS, and in the campaign's own edited copies of those
 *  templates (settings.statblockTemplates). Values, max and every other
 *  property are kept; a group that already has a Tough field is left alone.
 *  Returns a new campaign; idempotent. */
export function renameLegacyToughFields(campaign) {
  const ids = new Set(TOUGH_TEMPLATE_IDS);
  const renameIn = (fields) => {
    if (!Array.isArray(fields) || fields.some((f) => f && f.key === 'Tough')) return fields;
    if (!fields.some((f) => f && f.key === 'Toughness')) return fields;
    return fields.map((f) => (f && f.key === 'Toughness' ? { ...f, key: 'Tough' } : f));
  };
  const items = (campaign.entities && Array.isArray(campaign.entities.items)) ? campaign.entities.items : [];
  let changed = false;
  const nextItems = items.map((e) => {
    if (!e || !Array.isArray(e.statblocks)) return e;
    let touched = false;
    const statblocks = e.statblocks.map((g) => {
      if (!g || !ids.has(g.templateId)) return g;
      const fields = renameIn(g.fields);
      if (fields === g.fields) return g;
      touched = true;
      return { ...g, fields };
    });
    if (!touched) return e;
    changed = true;
    return { ...e, statblocks };
  });
  const tpls = (campaign.settings && campaign.settings.statblockTemplates) || {};
  let nextTpls = tpls;
  for (const id of TOUGH_TEMPLATE_IDS) {
    const t = tpls[id];
    if (!t || !Array.isArray(t.fields)) continue;
    const fields = renameIn(t.fields);
    if (fields === t.fields) continue;
    if (nextTpls === tpls) nextTpls = { ...tpls };
    nextTpls[id] = { ...t, fields };
  }
  if (!changed && nextTpls === tpls) return campaign;
  return {
    ...campaign,
    ...(changed ? { entities: { ...campaign.entities, items: nextItems } } : {}),
    ...(nextTpls !== tpls ? { settings: { ...campaign.settings, statblockTemplates: nextTpls } } : {}),
  };
}

/** The active module's own Bestiary template id, or null for makeStatblock's generic fallback. */
export function defaultNpcTemplateId(settings) {
  return DEFAULT_NPC_TEMPLATE_BY_RULESET[settings && settings.statRuleset] || null;
}

/**
 * Ensure an entity carries the statblock groups its current type/tags call
 * for. Mutates the passed entity in place and returns it (caller supplies an
 * already-cloned entity — see entities.js). Always ADDS a missing group; it
 * never replaces or removes one that's already there, so multiple groups
 * (e.g. two rulesets' character sheets) coexist rather than being toggled.
 *   - npc entities get a Bestiary group if they have none at all — the
 *     active ruleset's own Bestiary template (DEFAULT_NPC_TEMPLATE_BY_RULESET
 *     above) when one exists, else makeStatblock's own generic fallback.
 *   - #character-tagged NPCs additionally get a full character sheet if they
 *     don't already have one (a Party member — see domain/party.js).
 *   - asset entities tagged #vehicle get a 'vehicle' group if they don't
 *     already have one.
 *   - Moving away from a qualifying type/tag never deletes an existing
 *     group — no data loss, it just stops being auto-managed.
 *
 * Direct follow-up request: "Don't allow both a bestiary and a character
 * sheet at the same time. Swap the bestiary sheet with the character
 * sheet or the reverse if the Character tag is added/removed." For an
 * NPC/lifeform specifically, exactly one of Bestiary/Character is ever
 * ACTIVE (non-archived) at a time — toggling #character flips which one
 * is visible, archiving (never deleting) whichever side just lost the
 * swap, same "hide, don't discard" posture setCharacterStatblocksArchived
 * already established for the tag-removal direction alone; this makes it
 * symmetric and routes both directions through this one function instead
 * of two separately-maintained call sites (entities.js's addEntityTag/
 * removeEntityTag both already run every mutation through here).
 */
export function ensureAutoStatblock(entity, settings) {
  if (!entity) return entity;
  ensureStatblocksArray(entity);
  const wantsVehicle = entity.type === 'asset' && hasVehicleTag(entity);
  // lifeform (direct follow-up request adding it as a peer entities.js
  // ENTITY_TYPES entry) is structurally identical to npc here — a creature
  // almost always wants a Bestiary statblock, same convenience an NPC
  // already gets on creation.
  const wantsNpc = entity.type === 'npc' || entity.type === 'lifeform';
  const wantsCharacter = wantsNpc && hasCharacterTag(entity);
  if (wantsVehicle && !entity.statblocks.some((g) => g.kind === 'vehicle')) {
    entity.statblocks.push(makeStatblock('vehicle', null, 'vehicle', settings));
  }
  if (wantsNpc) {
    if (wantsCharacter) {
      if (!entity.statblocks.some((g) => g.kind === 'character')) {
        entity.statblocks.push(makeStatblock('character', settings && settings.statRuleset));
      }
      // A Character has no Bestiary statblock: an untouched auto-created
      // one is dropped outright. One the GM actually edited is kept, but
      // inactive (archived) — the Entity Editor lists it under "Inactive
      // statblocks" so it can be removed deliberately, never silently lost.
      entity.statblocks = entity.statblocks.filter((g) => !(g.kind === 'npc' && isPristineStatblockGroup(g, settings)));
      for (const g of entity.statblocks) {
        if (g.kind === 'character') g.archived = false;
        if (g.kind === 'npc') g.archived = true;
      }
    } else {
      if (!entity.statblocks.some((g) => g.kind === 'npc')) {
        entity.statblocks.push(makeStatblock('npc', null, defaultNpcTemplateId(settings), settings));
      }
      for (const g of entity.statblocks) {
        if (g.kind === 'npc') g.archived = false;
        if (g.kind === 'character') g.archived = true;
      }
    }
  }
  return entity;
}

/** Add a new statblock group (does not replace or remove any existing one —
 *  see the module doc comment). Caller (entities.js) is responsible for
 *  duplicate-prevention (adding the exact same ruleset/template twice). */
export function addStatblockGroup(entity, kind, rulesetOrTemplateId, settings) {
  if (!entity) return entity;
  ensureStatblocksArray(entity);
  const rulesetId = (kind === 'character' || kind === 'gear') ? rulesetOrTemplateId : null;
  const templateId = kind === 'vehicle' ? 'vehicle' : (kind === 'npc' ? rulesetOrTemplateId : undefined);
  entity.statblocks.push(makeStatblock(kind, rulesetId, templateId, settings));
  return entity;
}

export function removeStatblockGroup(entity, groupIndex) {
  if (entity && Array.isArray(entity.statblocks)) entity.statblocks.splice(groupIndex, 1);
  return entity;
}

/** The ▲/▼ on a statblock card: moves a group past its neighbor AS SHOWN
 *  (the display order, skipping archived groups, which aren't shown among
 *  the cards). A bounds-checked no-op past either end. The first move
 *  writes the display order back into the array and marks the entity
 *  `statblocksManualOrder`, after which sortStatblockGroups shows the
 *  array as stored instead of re-ranking it by kind and ruleset — before
 *  this, a move between two differently-ranked groups (a character sheet
 *  and a Bestiary) was silently undone by that ranking. */
export function moveStatblockGroup(entity, groupIndex, direction, settings) {
  if (!entity || !Array.isArray(entity.statblocks)) return entity;
  const group = entity.statblocks[groupIndex];
  if (!group) return entity;
  const shown = sortStatblockGroups(entity.statblocks, settings, entity.statblocksManualOrder).map((x) => x.group);
  const from = shown.indexOf(group);
  const step = direction === 'up' ? -1 : 1;
  let to = from + step;
  while (to >= 0 && to < shown.length && shown[to].archived) to += step;
  if (to < 0 || to >= shown.length) return entity;
  shown[from] = shown[to];
  shown[to] = group;
  entity.statblocks = shown;
  entity.statblocksManualOrder = true;
  return entity;
}

/** Sort order for displaying an entity's statblock groups: character sheets
 *  first (in Settings' ruleset registration order), then Bestiary/NPC groups
 *  (in Settings' template order), then vehicle. Returns `{group, index}`
 *  pairs — `index` is the position in the ORIGINAL (unsorted) array, which
 *  is what every mutator below addresses a group by, so sorting for display
 *  never disturbs the identifiers used to edit a group. With `manual` (the
 *  entity's statblocksManualOrder, set once the GM reorders with ▲/▼) the
 *  stored order is the display order. */
export function sortStatblockGroups(groups, settings, manual = false) {
  const list = groups || [];
  if (manual) return list.map((group, index) => ({ group, index }));
  const rulesetOrder = RULESETS.map((r) => r.id);
  const templateOrder = listStatblockTemplateIds(settings);
  const KIND_RANK = { character: 0, npc: 1, vehicle: 2 };
  const rank = (g) => {
    const kindRank = KIND_RANK[g.kind] ?? 9;
    const subRank = g.kind === 'character' ? Math.max(0, rulesetOrder.indexOf(g.ruleset))
      : g.kind === 'npc' ? Math.max(0, templateOrder.indexOf(g.templateId)) : 0;
    return kindRank * 100 + subRank;
  };
  return list.map((group, index) => ({ group, index })).sort((a, b) => rank(a.group) - rank(b.group));
}

export function setStatblockField(entity, groupIndex, fieldIndex, patch) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const f = g && g.fields[fieldIndex];
  if (f) Object.assign(f, patch);
  return entity;
}

/**
 * Add a field to an existing group. Accepts either the original positional
 * form (entity, groupIndex, key, value) for a text field, or an options
 * object (entity, groupIndex, { key, value, track, max }) for a numeric
 * track field — kept as one function so callers don't need to know which
 * shape in advance. No-ops if the group doesn't exist (groupIndex should
 * always address an already-rendered group).
 */
export function addStatblockField(entity, groupIndex, keyOrOpts = 'New field', value = '') {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (!g) return entity;
  let field;
  if (keyOrOpts && typeof keyOrOpts === 'object') {
    const { key = 'New field', value: v = 0, track = false, max = DEFAULT_TRACK_MAX } = keyOrOpts;
    field = track ? { key, value: clamp(Number(v) || 0, 0, max), max, track: true } : { key, value: v };
  } else {
    field = { key: keyOrOpts, value };
  }
  g.fields.push(field);
  return entity;
}

export function removeStatblockField(entity, groupIndex, fieldIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (g) g.fields.splice(fieldIndex, 1);
  return entity;
}

// --- 5PFH character sheet: weapon table + Gear (direct follow-up request)
// -----------------------------------------------------------------------
// group.weapons is an array of {name, range, shots, damage, traits} rows,
// addressed by plain array index (weaponIndex) — same convention every
// other statblock mutator in this file already uses (fieldIndex above),
// not a generated id; group.gear is one free-text line. Both are lazily
// initialized here (Array.isArray/String fallback) rather than assumed
// present, since an entity's 5PFH character group may have been created
// before this feature existed and never retroactively migrated (this
// app's "migration never drops data" rule doesn't require backfilling a
// brand new optional field either — the first edit just creates it).
// No ruleset check here — the UI only ever renders/wires these controls
// for a 5PFH group in the first place (characterSheetGroupBlock), so
// there's nothing to gate a second time at the mutator level.
export function addStatblockWeapon(entity, groupIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (!g) return entity;
  if (!Array.isArray(g.weapons)) g.weapons = [];
  g.weapons.push({ name: '', range: '', shots: '', damage: '', traits: '' });
  return entity;
}

export function updateStatblockWeapon(entity, groupIndex, weaponIndex, patch) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const w = g && Array.isArray(g.weapons) && g.weapons[weaponIndex];
  if (w) Object.assign(w, patch);
  return entity;
}

export function removeStatblockWeapon(entity, groupIndex, weaponIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (g && Array.isArray(g.weapons)) g.weapons.splice(weaponIndex, 1);
  return entity;
}

export function setStatblockGear(entity, groupIndex, text) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (g) g.gear = String(text || '');
  return entity;
}

// --- Five Leagues character sheet: Items table (direct follow-up request)
// ----------------------------------------------------------------------
// group.items is an array of {name, location, notes} rows, same plain-
// array-index addressing (itemIndex) as group.weapons above — a sibling
// list for non-weapon gear, where `location` is one of the real Equipment
// Storage options (data/fiveLeaguesCharacter.js's FIVE_LEAGUES_GEAR_
// LOCATIONS: self/backpack/stash).
export function addStatblockItem(entity, groupIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (!g) return entity;
  if (!Array.isArray(g.items)) g.items = [];
  g.items.push({ name: '', qty: 1, location: 'self', notes: '' });
  return entity;
}

/** An item row's quantity (direct request, 2026-12-28): a whole number,
 *  0 or more; a row from before quantities existed, or left blank, is 1. */
export function itemQty(value) {
  if (value === undefined || value === null || String(value).trim() === '') return 1;
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.max(0, n) : 1;
}

export function updateStatblockItem(entity, groupIndex, itemIndex, patch) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const it = g && Array.isArray(g.items) && g.items[itemIndex];
  if (it) Object.assign(it, patch);
  return entity;
}

export function removeStatblockItem(entity, groupIndex, itemIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (g && Array.isArray(g.items)) g.items.splice(itemIndex, 1);
  return entity;
}

// --- D&D 5e character sheet: Attacks table (direct request) ---------------
// group.attacks is an array of {name, hit, damage, notes} rows, same
// plain-array-index addressing (attackIndex) and lazy-init posture as
// 5PFH's weapon table above — mirrors that exact mechanism rather than a
// new generalized "table field kind" every ruleset would need to adopt.
export function addStatblockAttack(entity, groupIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (!g) return entity;
  if (!Array.isArray(g.attacks)) g.attacks = [];
  g.attacks.push({ name: '', hit: '', damage: '', notes: '' });
  return entity;
}

export function updateStatblockAttack(entity, groupIndex, attackIndex, patch) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const a = g && Array.isArray(g.attacks) && g.attacks[attackIndex];
  if (a) Object.assign(a, patch);
  return entity;
}

export function removeStatblockAttack(entity, groupIndex, attackIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  if (g && Array.isArray(g.attacks)) g.attacks.splice(attackIndex, 1);
  return entity;
}

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

/** Flip a field between text and numeric-track shape, preserving intent:
 *  text → track parses a leading number out of the current value (else 0);
 *  track → text stringifies the current number. Not currently wired to any
 *  UI control (field shape is now template-driven, set in Settings) but
 *  kept as tested, reusable domain API. */
export function toggleStatblockFieldTrack(entity, groupIndex, fieldIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const f = g && g.fields[fieldIndex];
  if (!f) return entity;
  if (f.track) {
    f.value = String(f.value);
    delete f.track;
    delete f.max;
  } else {
    const parsed = parseInt(String(f.value).replace(/[^0-9-]/g, ''), 10);
    f.max = DEFAULT_TRACK_MAX;
    f.value = clamp(Number.isFinite(parsed) ? parsed : 0, 0, f.max);
    f.track = true;
  }
  return entity;
}

/** Click-to-set a track field's value (clicking the active box again clears
 *  down by one, so a full track can be zeroed out one click at a time). */
export function setStatblockTrackValue(entity, groupIndex, fieldIndex, n) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const f = g && g.fields[fieldIndex];
  if (!f || !f.track) return entity;
  const max = f.max || DEFAULT_TRACK_MAX;
  const target = f.value === n ? n - 1 : n;
  f.value = clamp(target, 0, max);
  return entity;
}

/** Commit a directly-typed value for an attribute field (Edge, Combat, ...):
 *  parses out a leading signed integer and falls back to 0 for anything that
 *  doesn't parse, so the field is always a valid number — no min/max clamp,
 *  since a stat modifier can legitimately be negative or exceed an old 1-5
 *  scale (see attrRow in ui/drawers/index.js, which replaced the +/- spinner
 *  with this editable input). */
export function setStatblockAttributeValue(entity, groupIndex, fieldIndex, rawValue) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const f = g && g.fields[fieldIndex];
  if (!f) return entity;
  const parsed = parseInt(String(rawValue).trim().replace(/[^0-9-]/g, ''), 10);
  f.value = Number.isFinite(parsed) ? parsed : 0;
  return entity;
}

/** Toggle a field's `attribute` flag so it can be rendered as an attribute
 *  badge in the UI (e.g. EDGE +3). Purely visual metadata. Not currently
 *  wired to any UI control (attribute/track classification is now
 *  template-driven, set in Settings) but kept as tested, reusable domain
 *  API. */
export function toggleStatblockFieldAttribute(entity, groupIndex, fieldIndex) {
  const g = entity && entity.statblocks && entity.statblocks[groupIndex];
  const f = g && g.fields[fieldIndex];
  if (!f) return entity;
  f.attribute = !f.attribute;
  return entity;
}

/** Parse a stats string like "reaction: 3, tough: 4, combat: 2, ..." into a map
 *  and return an ordered list suitable for rendering. Recognizes Starforged
 *  stat names (edge, iron, heart, shadow, wits) and 5PFH names
 *  (reaction, speed, combat, savvy, tough). */
export function parseStatsString(str) {
  const s = String(str || '');
  const parts = s.split(/[,;]\s*/).map((p) => p.trim()).filter(Boolean);
  const map = new Map();
  for (const p of parts) {
    const m = p.match(/^([^:\s]+)\s*:\s*(.+)$/);
    if (m) {
      map.set(m[1].trim().toLowerCase(), m[2].trim());
    }
  }

  const starOrder = ['edge','iron','heart','shadow','wits','reaction','speed','combat','savvy','tough'];
  const fiveOrder = ['reaction','speed','combat','savvy','tough'];

  const hasStar = [...map.keys()].some((k) => starOrder.includes(k));
  const hasFive = [...map.keys()].some((k) => fiveOrder.includes(k));

  let order = [];
  if (hasStar) order = starOrder.filter((k) => map.has(k));
  else if (hasFive) order = fiveOrder.filter((k) => map.has(k));
  else order = [...map.keys()];

  const ordered = order.map((k) => ({ key: k, value: map.get(k) }));
  return { map, ordered };
}
