// factionTurnEngine.js — the SWN Faction Turn Engine (docs/adr/0031-swn-
// faction-turn-engine.md). Pure, DOM-free, RNG-injectable, clone-and-
// return-new-campaign — same discipline as every other domain module.
// Builds a second, deeper layer on top of domain/factions.js's existing
// small Force/Cunning/Wealth mini-game (kept, untouched): real HP/
// FacCreds/XP, a homeworld + Bases of Influence, structured purchasable
// assets transcribed from data/swnFactionData.js, SWN Faction Tags, and a
// current Goal tracked as a Thread (domain/threads.js, `kind:'faction-
// goal'`, mirroring domain/factions.js's own Pressure Track pattern).
//
// Propose-then-confirm (Article II: the GM always retains creative
// authority): proposeFactionTurn()/advanceFactionTurnRound() compute a
// full DRAFT — goal check, action choice, targets, every die roll — against
// a scratch clone of the campaign and return it for review, never
// mutating the real campaign. A draft carries its own fully-resolved
// `resultCampaign` (the scratch clone with the action already applied) so
// commitFactionTurn() is a trivial, deterministic "what you reviewed is
// exactly what lands" — no separate replay step that could re-roll dice.
// A full round chains each faction's proposal against the previous
// faction's resultCampaign (so faction 2's draft already reflects faction
// 1's proposed changes) — by design this makes a round's drafts an
// all-or-nothing batch for this pass: "Commit All" applies the chain,
// there's no partial per-faction accept once a round has been proposed.
// Re-run advanceFactionTurnRound to get a fresh batch instead.
//
// Faction Events follow-up (docs/adr/0031 addendum, same day): every
// event is now a Faction-LOCATION pair, not just a faction record —
// `locationId` (where it happened), `coLocatedFactions` (every OTHER
// faction present there at the time, tagged ally/rival/neutral via
// `relationshipStanceBetween`, frozen at propose time so a later
// relationship change never rewrites history), and `witnessed` (whether
// that location is where the party currently is, per WHERE's own Focus
// @mentions — `getCurrentWhereLocations`). Attack/Seize Planet targeting
// now respects stance: an allied co-located faction is never picked as a
// target, only rivals (falling back to neutral if no rival is present).
//
// Scope, called out explicitly (see the ADR for the full rationale):
// - Seize Planet is a single-turn HP-pool check against total unstealthed
//   non-allied HP at a location, continued via `seizeProgress` across
//   turns — not the book's full multi-turn siege bookkeeping per asset.
// - Change Homeworld always takes exactly one turn to transit — the
//   book's "+1 turn per hex of distance" isn't modeled, since most
//   Locations in a non-Hostile genre pack carry no hex coordinate at all.
// - Use Asset Ability mechanically resolves the ~5 simple dice-for-
//   FacCreds abilities (data/swnFactionData.js's SWN_AUTOMATIC_ASSET_
//   ABILITIES); every other asset's special text is surfaced for the GM
//   to adjudicate and type an outcome for, matching SWN's own stated
//   philosophy that the system "is not meant to be a standalone game
//   that doesn't require GM involvement."
// - Expand Influence's "any rival may free-Attack the new Base" contest
//   is resolved as a flat 1d6 hit against the new Base (not a specific
//   chosen rival asset) for whichever rivals beat the roll — a
//   deliberately simple stand-in for a full targeted counter-attack.
// - "District" is a single-level contains/located_at check (entities.js's
//   isSameDistrict), not deep ancestor recursion.

import { getEntity, updateEntity, listEntities, getRelationshipBetween, isSameDistrict, ensureFactionTurnFields, getContainingLocation, getContainedLocations, getEntityFaction, setEntityFactionMembership, RELATIONSHIP_TYPE_LABEL } from './entities.js';
import { listThreads, addThread, advanceThread, removeThread } from './threads.js';
// Provider indirection (docs/adr/0032): every asset/tag/goal catalog lookup
// below resolves through factionProviderFor(campaign, faction) instead of
// importing data/swnFactionData.js's SWN_* constants directly, so a
// faction's own `rulesProvider` (or the campaign's `settings.
// rulesProviderChoices.factions` default) decides whether it draws from
// SWN's transcribed content or GMAtlas Core's original-content mirror.
import { factionProviderFor } from '../data/factionRulesProviders.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }

/** Every faction fetch in this module goes through here instead of a raw
 *  getEntity() — backfills factionAssets/basesOfInfluence/etc. on a
 *  possibly-stale entity (one created before these fields existed, or
 *  simply never touched via updateEntity since) before anything in this
 *  module reads/mutates them. Without this, a `for (const a of
 *  f.factionAssets)` on an old entity throws "is not iterable" instead of
 *  treating a missing field as empty — getEntity() itself never lazily
 *  defaults anything (only _create/updateEntity do). No-op/harmless on
 *  an already-current entity. */
function getFaction(campaign, id) {
  const e = getEntity(campaign, id);
  if (e && e.type === 'faction') ensureFactionTurnFields(e);
  return e;
}

// --- dice --------------------------------------------------------------
function rollD10(rng) { return Math.floor(rng() * 10) + 1; }

/** The SWN faction contest the attack above uses, on its own: 1d10 + the
 *  attacker's attribute against 1d10 + the defender's. The Faction Turn's
 *  Campaign ruleset style (factionTurn.js, FACTION-ROADMAP F7) reads its
 *  margin as a band. Pure, RNG-injectable. */
export function swnContest(attackStat, defenseStat, rng = Math.random) {
  const a = rollD10(rng); const d = rollD10(rng);
  const attack = a + (Number(attackStat) || 0); const defense = d + (Number(defenseStat) || 0);
  return { attackDie: a, defenseDie: d, attack, defense, margin: attack - defense };
}

/** Parses a transcribed dice expression ("2d6+4", "1d4-1", "special", null)
 *  into a rolled total. "special"/null/unparseable expressions roll 0 —
 *  the caller surfaces the raw text for the GM instead (see
 *  useAssetAbility). */
function rollDiceExpr(expr, rng) {
  if (!expr || expr === 'special') return { total: 0, rolls: [], expr: expr || '' };
  const m = String(expr).match(/^(\d+)d(\d+)([+-]\d+)?$/);
  if (!m) return { total: 0, rolls: [], expr };
  const count = Number(m[1]); const sides = Number(m[2]); const mod = m[3] ? Number(m[3]) : 0;
  const rolls = Array.from({ length: count }, () => Math.floor(rng() * sides) + 1);
  return { total: Math.max(0, rolls.reduce((a, b) => a + b, 0) + mod), rolls, expr };
}

function assetMaintenanceCost(provider, catalogId) { return provider.maintenance[catalogId] || 0; }

// --- WHO/WHERE tie-in: relationship stance, co-location, "here" -----------

/** 'ally'|'rival'|'neutral' between two factions — an explicit
 *  allied_with/rival_of relationship type wins outright; otherwise the
 *  existing 0-10 strength dial decides (>=7 ally, <=3 rival); no
 *  relationship at all is 'neutral' (strangers, not enemies). Simple
 *  thresholds on purpose — GM-legible over a continuous/opaque formula,
 *  matching this codebase's existing style (e.g. factionsUnderPressure's
 *  0.75 cutoff). */
export function relationshipStanceBetween(campaign, aId, bId) {
  const rel = getRelationshipBetween(campaign, aId, bId);
  if (rel && rel.type === 'allied_with') return 'ally';
  if (rel && rel.type === 'rival_of') return 'rival';
  const strength = rel ? Number(rel.strength) || 0 : 0;
  if (strength >= 7) return 'ally';
  if (rel && strength <= 3) return 'rival';
  return 'neutral';
}

/** Every OTHER faction present at `locationId` — an active, unstealthed
 *  asset there, its homeworld, or a Base of Influence there — each tagged
 *  with `.stance` (relationshipStanceBetween, from `factionId`'s side).
 *  A faction with an asset there gets one entry per asset (so attack
 *  targeting can pick a specific one); a faction present only via
 *  homeworld/Base (no asset) gets a single `asset: null` entry, still
 *  useful for "who else is here" narrative purposes even though it can't
 *  be an attack target. */
export function factionsAtLocation(campaign, factionId, locationId) {
  const out = [];
  for (const f of listEntities(campaign, 'faction')) {
    if (f.id === factionId) continue;
    const stance = relationshipStanceBetween(campaign, factionId, f.id);
    const assets = (f.factionAssets || []).filter((a) => a.locationId === locationId && a.status === 'active' && !a.stealthed);
    if (assets.length) {
      for (const asset of assets) out.push({ faction: f, asset, stance });
    } else if (f.homeworldId === locationId || (f.basesOfInfluence || []).some((b) => b.locationId === locationId)) {
      out.push({ faction: f, asset: null, stance });
    }
  }
  return out;
}

/** Every location structurally related to `locationId` — its full
 *  located_at ancestor chain PLUS every location any of those ancestors
 *  (and locationId itself) `contains`, walked breadth-first. A single
 *  `visited` Set both prevents re-queuing (so a cycle, though today's
 *  data can't produce one, can't infinite-loop) and is itself the only
 *  cycle guard the descend phase needs; `maxDepth` additionally caps how
 *  far up the ancestor chain climbing goes, as a second, independent
 *  backstop. Distinct from isSameDistrict's deliberate single-hop scope —
 *  this is the deep-traversal counterpart for "every location anywhere in
 *  this location's whole region," not "is this the same immediate
 *  district." */
function regionLocationIds(campaign, locationId, maxDepth) {
  const visited = new Set();
  if (!locationId) return visited;
  const queue = [locationId];
  visited.add(locationId);
  let cursor = locationId;
  let depth = 0;
  while (depth < maxDepth) {
    const parent = getContainingLocation(campaign, cursor);
    if (!parent || visited.has(parent.id)) break;
    visited.add(parent.id);
    queue.push(parent.id);
    cursor = parent.id;
    depth++;
  }
  let i = 0;
  while (i < queue.length) {
    const id = queue[i]; i++;
    for (const child of getContainedLocations(campaign, id)) {
      if (!visited.has(child.id)) { visited.add(child.id); queue.push(child.id); }
    }
  }
  return visited;
}

/** Every faction with ANY presence — an asset, homeworld, Base of
 *  Influence, a governed location, a location whose own membership
 *  (entities.js's getEntityFaction) points at them, or a manual
 *  `located_at` relationship (the generic relationship system, same one
 *  the Entity Editor's own Relationships block already exposes — the
 *  GM's own "this faction operates here" note when none of the
 *  mechanical SWN fields apply) — anywhere in `locationId`'s full region
 *  (regionLocationIds above), not just the single co-located location
 *  factionsAtLocation checks. This is the "location is the central
 *  determining factor in which factions are active" query: it's what a
 *  Region view or faction-driven mission/encounter generation (Phase C)
 *  reads from instead of reinventing a named Region entity type. Tags
 *  each with `.stance` relative to `anchorFactionId` when one is given
 *  (same shape as factionsAtLocation's own `.stance`); 'neutral' when no
 *  anchor is given, since there's nothing to compare against. */
export function factionsInRegion(campaign, locationId, { anchorFactionId = null, maxDepth = 6 } = {}) {
  const regionIds = regionLocationIds(campaign, locationId, maxDepth);
  const out = [];
  for (const f of listEntities(campaign, 'faction')) {
    if (f.id === anchorFactionId) continue;
    const viaAsset = (f.factionAssets || []).some((a) => regionIds.has(a.locationId));
    const viaHomeworld = regionIds.has(f.homeworldId);
    const viaBase = (f.basesOfInfluence || []).some((b) => regionIds.has(b.locationId));
    const viaGoverned = (f.governedLocationIds || []).some((id) => regionIds.has(id));
    const viaRelationship = (f.relationships || []).some((r) => r.type === 'located_at' && regionIds.has(r.to));
    const viaMembership = Array.from(regionIds).some((id) => {
      const owner = getEntityFaction(campaign, id);
      return owner && !owner.synthetic && owner.id === f.id;
    });
    if (viaAsset || viaHomeworld || viaBase || viaGoverned || viaRelationship || viaMembership) {
      const stance = anchorFactionId ? relationshipStanceBetween(campaign, anchorFactionId, f.id) : 'neutral';
      out.push({ faction: f, stance });
    }
  }
  return out;
}

/** Every faction actually present AT `locationId` specifically — active
 *  asset, homeworld, Base of Influence, a governed location, a manual
 *  `located_at` relationship, or the location's own faction membership
 *  (entities.js's getEntityFaction) — the single-location, no-exclusions
 *  counterpart to factionsAtLocation (which always excludes one anchor
 *  faction, for targeting) and factionsInRegion (which walks the whole
 *  containment tree, for a wider "active nearby" query). Used to scope
 *  the Faction Events panel and WHO/WHERE's own presence displays to
 *  whoever's narratively active at WHERE's own current location, rather
 *  than listing every faction in the campaign regardless of relevance. */
export function factionsPresentAt(campaign, locationId) {
  if (!locationId) return [];
  const owner = getEntityFaction(campaign, locationId);
  return listEntities(campaign, 'faction').filter((f) => {
    const viaAsset = (f.factionAssets || []).some((a) => a.locationId === locationId && a.status === 'active' && !a.stealthed);
    const viaHomeworld = f.homeworldId === locationId;
    const viaBase = (f.basesOfInfluence || []).some((b) => b.locationId === locationId);
    const viaGoverned = (f.governedLocationIds || []).includes(locationId);
    const viaRelationship = (f.relationships || []).some((r) => r.type === 'located_at' && r.to === locationId);
    const viaMembership = owner && !owner.synthetic && owner.id === f.id;
    return viaAsset || viaHomeworld || viaBase || viaGoverned || viaRelationship || viaMembership;
  });
}

/** Why a faction reads as present at one of `locationIds` — every matching
 *  structural signal (Asset here/Homeworld/Base of Influence/Governs) PLUS
 *  the ACTUAL relationship type linking it to that location, whatever that
 *  type is (direct follow-up request, WHERE's "Factions here": "include
 *  any linked relationship types connecting to a faction" — not just the
 *  'located_at' type factionsPresentAt itself checks for presence, since a
 *  GM may have typed the link as Controls/Allied With/Member Of/etc.
 *  instead; a second direct follow-up corrected the ownership check's own
 *  label from an invented generic "Owns" to the real relationship type
 *  underneath it, RELATIONSHIP_TYPE_LABEL.member_of — getEntityFaction
 *  resolves that ownership via a literal member_of edge, so the label
 *  should say so). A non-empty result IS the membership test for WHERE's
 *  "Factions present here" digest now (locationFactionsBlock,
 *  workspace/index.js — a full replacement for the narrower
 *  factionsPresentAt as that block's own filter, though factionsPresentAt
 *  itself is untouched for its other callers). Small, human-readable
 *  labels for a thumbnail badge row, not a data structure meant for
 *  further logic; a bare 'linked' relationship type is skipped as
 *  uninformative noise (every OTHER typed relationship the location's
 *  side names auto-mirrors back onto the faction's own side as generic
 *  'linked' unless it's located_at/contains — see entities.js's _link —
 *  so showing it here would just echo whichever real label already fired). */
export function factionPresenceReasons(campaign, faction, locationIds) {
  const ids = new Set(Array.isArray(locationIds) ? locationIds : [locationIds]);
  const reasons = [];
  if ((faction.factionAssets || []).some((a) => ids.has(a.locationId) && a.status === 'active' && !a.stealthed)) reasons.push('Asset here');
  if (ids.has(faction.homeworldId)) reasons.push('Homeworld');
  if ((faction.basesOfInfluence || []).some((b) => ids.has(b.locationId))) reasons.push('Base of Influence');
  if ((faction.governedLocationIds || []).some((id) => ids.has(id))) reasons.push('Governs');
  for (const id of ids) {
    const owner = getEntityFaction(campaign, id);
    if (owner && !owner.synthetic && owner.id === faction.id) { reasons.push(RELATIONSHIP_TYPE_LABEL.member_of); break; }
  }
  for (const r of faction.relationships || []) {
    if (r.type !== 'linked' && ids.has(r.to)) {
      const label = RELATIONSHIP_TYPE_LABEL[r.type] || r.label || 'Linked';
      if (!reasons.includes(label)) reasons.push(label);
    }
  }
  return reasons;
}

/** factionsAtLocation entries actually eligible as an Attack/Seize Planet
 *  target — must have a real asset (a Base/homeworld-only presence can't
 *  be attacked directly) and must NOT be an ally. Rivals are preferred;
 *  neutrals are only a fallback when no rival is present (see
 *  pickAttackTarget). */
function attackableTargetsAt(campaign, factionId, locationId) {
  return factionsAtLocation(campaign, factionId, locationId).filter((e) => e.asset && e.stance !== 'ally');
}

function pickAttackTarget(campaign, factionId, locationId, rng) {
  const candidates = attackableTargetsAt(campaign, factionId, locationId);
  if (!candidates.length) return null;
  const rivals = candidates.filter((e) => e.stance === 'rival');
  const pool = rivals.length ? rivals : candidates;
  return pool[Math.floor(rng() * pool.length)];
}

/** Deduplicated {factionId, factionName, stance} for every OTHER faction
 *  co-located at `locationId` — one entry per faction regardless of how
 *  many assets it has there. Frozen onto an event at propose time (see
 *  makeEvent) so a later relationship change never rewrites history. */
function coLocatedSummary(campaign, factionId, locationId) {
  const seen = new Map();
  for (const entry of factionsAtLocation(campaign, factionId, locationId)) {
    if (!seen.has(entry.faction.id)) seen.set(entry.faction.id, { factionId: entry.faction.id, factionName: entry.faction.name || 'Unnamed faction', stance: entry.stance });
  }
  return Array.from(seen.values());
}

/** Every Location entity currently @mentioned in WHERE's own Focus text —
 *  "where the party is right now," derived from the existing @mention
 *  infrastructure rather than a new structured pointer (a past redesign
 *  deliberately removed context.where.entityIds as duplicative of Focus;
 *  reviving that reasoning here rather than refighting it). */
// Direct follow-up request ("remove Focus... under WHERE it happens"):
// this used to scan context.where.summary for @mentions — WHERE no
// longer has a Focus field, so the current scene's own curated
// locationIds (scenes.js, GM-picked via WHERE's "Location details" "+")
// is the one source of truth now, same "no free-text derivation, an
// explicit list instead" shift WHO's Actors went through earlier. The
// first entry is "the" primary current location everywhere that concept
// is used.
export function getCurrentWhereLocations(campaign) {
  const scenes = campaign.scenes || [];
  const scene = scenes[scenes.length - 1];
  if (!scene) return [];
  return (scene.locationIds || []).map((id) => getEntity(campaign, id)).filter(Boolean);
}

/** Whether `locationId` is where the party currently is (or shares an
 *  immediate district with one of those locations) — the "witnessed vs.
 *  news" split for Faction Events. */
function isWitnessedAt(campaign, locationId) {
  if (!locationId) return false;
  return getCurrentWhereLocations(campaign).some((loc) => isSameDistrict(campaign, locationId, loc.id));
}

// Event scope (docs/adr/0032): a plain lookup, not hardcoded branching, so
// a later action type only needs one new entry here. 'self' = internal to
// the acting faction alone; 'faction-vs-faction' = a direct two-faction
// exchange (Attack); 'faction-vs-world' = touches a whole location and
// everyone present there (Expand Influence's contested roll, Seize
// Planet) — the only scope that generates regional faction responses
// (generateFactionResponses below) and nudges the WHAT tab's Threat
// tracker on commit (see the WHAT-tab consequence hook below).
const ACTION_SCOPE = {
  buyAsset: 'self', sellAsset: 'self', repairAssetOrFaction: 'self', refitAsset: 'self',
  useAssetAbility: 'self', changeHomeworld: 'self', none: 'self', busy: 'self',
  attack: 'faction-vs-faction',
  expandInfluence: 'faction-vs-world', seizePlanet: 'faction-vs-world',
};

function makeEvent(campaign, { turnNumber, factionId, factionName, action, locationId, targets = [], rollsSummary = '', outcome = 'info', narrative }) {
  return {
    id: 'fev_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    turnNumber, createdAt: new Date().toISOString(),
    factionId, factionName, action, locationId, targets, rollsSummary, outcome, narrative,
    scope: ACTION_SCOPE[action] || 'self',
    coLocatedFactions: locationId ? coLocatedSummary(campaign, factionId, locationId) : [],
    witnessed: isWitnessedAt(campaign, locationId),
  };
}

// --- regional faction responses (faction-vs-world events only) ---------

/** Templated reaction statements, keyed by stance — deliberately small
 *  (2-3 phrasings each), `rng`-picked like every other faction-turn
 *  randomness. Reads generically off any event shape (locationId/
 *  coLocatedFactions/scope), not the SWN action set specifically, so a
 *  future non-faction-turn "world event" generator (a regional hazard,
 *  the 5PFH-style "the party must flee, and every local faction reacts"
 *  case named when this was scoped) can reuse it too — not built here,
 *  called out explicitly as future work. */
const RESPONSE_TEMPLATES = {
  ally: [
    'reinforces its own position nearby, wary of the disruption.',
    'moves to shield its own assets from the fallout.',
  ],
  rival: [
    'moves to exploit the opening while it lasts.',
    'presses its own advantage in the confusion.',
  ],
  neutral: [
    'holds position, watching to see how this settles.',
    'quietly re-routes its own activity away from the disruption.',
  ],
};

/** For a `'faction-vs-world'` event only: one `{factionId, factionName,
 *  stance, statement}` per faction in `event.coLocatedFactions` — a real
 *  logged reaction for everyone the event affects, not just a co-located
 *  tag. Returns `[]` for any other scope (a self/faction-vs-faction event
 *  doesn't ripple out to the whole region the same way). */
export function generateFactionResponses(campaign, event, rng = Math.random) {
  if (!event || event.scope !== 'faction-vs-world') return [];
  return (event.coLocatedFactions || []).map((entry) => {
    const pool = RESPONSE_TEMPLATES[entry.stance] || RESPONSE_TEMPLATES.neutral;
    const statement = pool[Math.floor(rng() * pool.length)];
    return { factionId: entry.factionId, factionName: entry.factionName, stance: entry.stance, statement };
  });
}

// --- read-aloud narrative expansion -------------------------------------

const ACTION_VERB_PHRASE = {
  attack: 'launches an attack',
  buyAsset: 'moves to acquire new assets',
  sellAsset: 'liquidates assets',
  repairAssetOrFaction: 'moves to repair and recover',
  refitAsset: 'refits its holdings',
  expandInfluence: 'moves to plant a new foothold',
  changeHomeworld: 'relocates its base of operations',
  seizePlanet: 'moves against the planet itself',
  useAssetAbility: 'puts a key asset into motion',
  none: 'stays quiet this turn',
  busy: 'remains in transit',
};

/** Template-composes a 2-4 sentence GM-facing paragraph from fields
 *  already known on a committed event — no RNG, purely recombines already-
 *  rolled/resolved facts (action, outcome, location, witnessed-vs-news
 *  framing, co-located factions' stance, `responses` if present), same
 *  spirit as scenes.js's recomposeSceneText. Meant to be read aloud as-is,
 *  or hand-edited first — the caller stores the result on `event.
 *  readAloud`, separate from the terse `narrative` used in the compact
 *  feed row. */
export function expandEventReadAloud(campaign, event) {
  if (!event) return '';
  const loc = event.locationId ? getEntity(campaign, event.locationId) : null;
  const locName = loc ? loc.name : 'an unnamed world';
  const verb = ACTION_VERB_PHRASE[event.action] || 'takes action';
  const factionName = event.factionName || 'A faction';
  const sentences = [];
  sentences.push(event.witnessed
    ? `Before your eyes, ${factionName} ${verb} at ${locName}.`
    : `Word reaches you: ${factionName} ${verb} at ${locName}.`);
  if (event.narrative) sentences.push(event.narrative);
  if (event.outcome === 'failure') sentences.push('The attempt comes to nothing.');
  else if (event.outcome === 'partial') sentences.push('The outcome is mixed, and unresolved tension remains.');
  const rivals = (event.coLocatedFactions || []).filter((c) => c.stance === 'rival');
  const allies = (event.coLocatedFactions || []).filter((c) => c.stance === 'ally');
  if (rivals.length) sentences.push(`${rivals.map((r) => r.factionName).join(', ')} ${rivals.length === 1 ? 'has' : 'have'} a stake in what happens here, and won't sit idle.`);
  if (allies.length) sentences.push(`${allies.map((a) => a.factionName).join(', ')} ${allies.length === 1 ? 'stands' : 'stand'} ready to back the effort.`);
  if (event.responses && event.responses.length) {
    for (const r of event.responses) sentences.push(`${r.factionName} ${r.statement}`);
  }
  return sentences.join(' ');
}

/** Sets (or hand-edits) a committed event's `readAloud` field — used both
 *  by the initial "Expand to Read-Aloud" generation (expandEventReadAloud
 *  above) and by the GM's own edits typed into the resulting field
 *  afterward, so both paths go through the same clone-and-return mutator
 *  rather than the UI touching `factionEvents` directly. */
export function setEventReadAloud(campaign, eventId, text) {
  const next = clone(campaign);
  const event = (next.factionEvents || []).find((e) => e.id === eventId);
  if (event) event.readAloud = text;
  return next;
}

// WHAT-tab consequence hook (docs/adr/0032): a witnessed, non-failure
// faction-vs-world event nudges Threat up by 1 (clamped at 10) — mirrors
// session.js's continueStory() "consequences gently escalate" heuristic
// exactly, just keyed off the event's own scope/outcome instead of regex-
// sniffed scene text. No new tracker invented; Reputation is deliberately
// left untouched here (no defensible rule yet for which faction outcomes
// should swing it — a scope cut, not an oversight).
function applyWhatTabConsequence(campaign, event) {
  if (!event || event.scope !== 'faction-vs-world' || !event.witnessed || event.outcome === 'failure') return;
  campaign.context = campaign.context || {};
  campaign.context.what = campaign.context.what || {};
  campaign.context.what.threat = Math.min(10, (campaign.context.what.threat || 0) + 1);
}

function pushEvent(campaign, event) {
  if (!Array.isArray(campaign.factionEvents)) campaign.factionEvents = [];
  campaign.factionEvents.push(event);
  applyWhatTabConsequence(campaign, event);
}

// --- goal tracking (reuses Threads, mirrors factions.js's Pressure Track) --

export function getFactionGoalTrack(campaign, factionId) {
  return listThreads(campaign).find((t) => t.kind === 'faction-goal' && t.factionId === factionId) || null;
}

/** Creates (or replaces a stale) goal-progress Thread for a faction's
 *  current goal. No-op if the faction/goal is missing or the track
 *  already tracks this exact goal. Thread `segments` = the goal's
 *  computed difficulty (clamped 2-12 by addThread itself — a difficulty-1
 *  goal reads as a 2-segment clock, the same clamp every other Thread in
 *  this app already accepts). */
export function ensureFactionGoalTrack(campaign, factionId, goalId) {
  const faction = getFaction(campaign, factionId);
  const goal = faction ? factionProviderFor(campaign, faction).findGoal(goalId) : null;
  if (!faction || !goal) return clone(campaign);
  const existing = getFactionGoalTrack(campaign, factionId);
  if (existing && existing.goalId === goalId) return clone(campaign);
  let next = clone(campaign);
  if (existing) next = removeThread(next, existing.id);
  const difficulty = Math.max(1, Math.round(typeof goal.difficulty === 'function' ? goal.difficulty(faction) : goal.difficulty));
  next = addThread(next, `${faction.name || 'Faction'} — ${goal.name}`, difficulty);
  const t = next.threads[next.threads.length - 1];
  t.kind = 'faction-goal';
  t.factionId = factionId;
  t.goalId = goalId;
  return next;
}

/** Applies whichever delta matches the faction's CURRENT goal's countable
 *  criteria (data/swnFactionData.js's `goal.countable`), and — if that
 *  completes the track — awards XP equal to the goal's difficulty and
 *  clears currentGoalId so a new one can be picked next turn. No-op if
 *  the faction has no active goal/track, or the delta doesn't match. */
export function advanceGoalProgress(campaign, factionId, delta = {}) {
  let next = clone(campaign);
  const faction = getFaction(next, factionId);
  if (!faction || !faction.currentGoalId) return next;
  const goal = factionProviderFor(next, faction).findGoal(faction.currentGoalId);
  const track = getFactionGoalTrack(next, factionId);
  if (!goal || !track) return next;
  const c = goal.countable || {};
  let amount = 0;
  if (c.statTypeDestroyed && delta.statTypeDestroyed === c.statTypeDestroyed) amount += delta.count || 1;
  if (c.hpDamageDealt && delta.hpDamageDealt) amount += delta.hpDamageDealt;
  if (c.facCredsSpent && delta.facCredsSpent) amount += delta.facCredsSpent;
  if (c.expandInfluence && delta.expandInfluence) amount += 1;
  if (c.seizePlanet && delta.seizePlanet) amount += 1;
  if (c.destroyRivalFaction && delta.destroyRivalFaction) amount += goal.difficulty();
  if (!amount) return next;
  next = advanceThread(next, track.id, amount);
  const updated = getFactionGoalTrack(next, factionId);
  if (updated && updated.done) {
    const f = getFaction(next, factionId);
    next = updateEntity(next, factionId, { xp: (f.xp || 0) + updated.segments, currentGoalId: '' });
  }
  return next;
}

/** Factions whose current goal is >=75% complete and not yet resolved —
 *  mirrors domain/factions.js's factionsUnderPressure exactly, for
 *  copilot.js's advise(). */
export function factionsWithGoalNearCompletion(campaign) {
  return listThreads(campaign)
    .filter((t) => t.kind === 'faction-goal' && !t.done && t.status !== 'resolved' && t.status !== 'archived' && t.filled / t.segments >= 0.75)
    .map((t) => ({ ...t, faction: getFaction(campaign, t.factionId) }))
    .filter((t) => t.faction);
}

/** A single read-only rollup of everything this faction "is" — its own
 *  record, every entity actually a member of it (real member_of edges,
 *  not the synthetic Unaligned fallback), the locations it governs, its
 *  current goal (definition + progress track), its allies/rivals, and its
 *  slice of the campaign-wide Faction Events log. This is what "the
 *  faction forms track all faction history, NPCs, assets, colonies, and
 *  storyline" cashes out to: one query a faction's inspector card reads,
 *  not a new stored record — everything here is already tracked
 *  elsewhere (entities' relationships, the faction's own fields, the
 *  shared event log); this just assembles the view. Returns null for a
 *  missing/non-faction id. */
export function getFactionDossier(campaign, factionId) {
  const faction = getFaction(campaign, factionId);
  if (!faction || faction.type !== 'faction') return null;
  const memberEntities = listEntities(campaign)
    .filter((e) => e.id !== factionId && (e.relationships || []).some((r) => r.type === 'member_of' && r.to === factionId));
  const governedLocations = (faction.governedLocationIds || []).map((id) => getEntity(campaign, id)).filter(Boolean);
  const provider = factionProviderFor(campaign, faction);
  const goalDefinition = faction.currentGoalId ? provider.findGoal(faction.currentGoalId) : null;
  const goalTrack = getFactionGoalTrack(campaign, factionId);
  const allies = []; const rivals = [];
  for (const other of listEntities(campaign, 'faction')) {
    if (other.id === factionId) continue;
    const stance = relationshipStanceBetween(campaign, factionId, other.id);
    if (stance === 'ally') allies.push(other);
    else if (stance === 'rival') rivals.push(other);
  }
  const events = (campaign.factionEvents || []).filter((e) => e.factionId === factionId);
  return { faction, memberEntities, governedLocations, goal: { definition: goalDefinition, track: goalTrack }, allies, rivals, events };
}

/** Living Faction Engine Phase B — a derived read, not a stored flag
 *  (same "compute on every read" convention as isRelationshipFlagged/
 *  overlookedThreads): true once enough scenes have passed since the
 *  last committed faction round to make one due. `settings.factionPacing`
 *  is additive/lazy — an old campaign without it reads as the schema
 *  default (3 scenes) rather than throwing. */
export function isFactionRoundDue(campaign) {
  const p = (campaign.settings && campaign.settings.factionPacing) || { scenesPerRound: 3, scenesSinceLastRound: 0 };
  const threshold = p.scenesPerRound != null ? p.scenesPerRound : 3;
  if (threshold <= 0) return false; // 0 (or negative) is the "off" setting, not "always due"
  return (p.scenesSinceLastRound || 0) >= threshold;
}

/** Resets the pacing counter — called once a faction turn is actually
 *  committed (Step or Full Round), never on propose/discard, since only a
 *  committed turn represents party activity actually being "spent." */
export function resetFactionPacing(campaign) {
  const next = clone(campaign);
  next.settings = next.settings || {};
  const p = next.settings.factionPacing || { scenesPerRound: 3, scenesSinceLastRound: 0 };
  next.settings.factionPacing = { ...p, scenesSinceLastRound: 0 };
  return next;
}

/** Every committed Faction Event grouped by `turnNumber`, most recent
 *  round first — Round History browsing (Living Faction Engine Phase D).
 *  A pure grouping over the existing log; no new stored state. */
export function factionEventsByRound(campaign, { factionId } = {}) {
  const log = Array.isArray(campaign.factionEvents) ? campaign.factionEvents : [];
  const filtered = factionId ? log.filter((e) => e.factionId === factionId) : log;
  const byRound = new Map();
  for (const e of filtered) {
    const tn = e.turnNumber || 0;
    if (!byRound.has(tn)) byRound.set(tn, []);
    byRound.get(tn).push(e);
  }
  return Array.from(byRound.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([turnNumber, events]) => ({ turnNumber, events }));
}

/** Faction Conflict's escalation clock — a Thread (`kind:
 *  'faction-conflict-escalation', conflictId`), mirroring the faction
 *  goal track's exact shape/UI (the same pip clock, the same advance/
 *  back controls) — deliberately the single most prominent piece of a
 *  conflict's UI, per the design's own validation against GM-community
 *  sentiment on Blades in the Dark-style clocks being the most beloved
 *  "track pressure without homework" pattern in the hobby. */
export function getConflictEscalationTrack(campaign, conflictId) {
  return listThreads(campaign).find((t) => t.kind === 'faction-conflict-escalation' && t.conflictId === conflictId) || null;
}

/** Creates a conflict's escalation Thread the first time it's needed —
 *  no-op if one already exists. Unlike a faction's goal track (replaced
 *  whenever the goal changes), a conflict's escalation clock is
 *  permanent for that conflict's whole lifetime — there's nothing to
 *  swap it for. `segments` defaults to 6 (Cold/Simmering/Skirmish/
 *  Active/Escalated/Open War), but a GM can size a shorter/longer
 *  conflict differently at creation time. */
export function ensureConflictEscalationTrack(campaign, conflictId, segments = 6) {
  const conflict = getEntity(campaign, conflictId);
  if (!conflict || conflict.type !== 'conflict') return clone(campaign);
  if (getConflictEscalationTrack(campaign, conflictId)) return clone(campaign);
  let next = clone(campaign);
  next = addThread(next, conflict.name || 'Conflict', segments);
  const t = next.threads[next.threads.length - 1];
  t.kind = 'faction-conflict-escalation';
  t.conflictId = conflictId;
  return next;
}

/** Faction Conflict × Faction Turn Engine integration (docs/adr/0036
 *  follow-up — closing the "the clock is GM-vibes-only, disconnected
 *  from what the dice actually resolved" gap): given the ids of one or
 *  more just-COMMITTED Faction Events, finds every Conflict whose
 *  `involves` relationships plausibly cover BOTH sides of that event —
 *  the acting faction, plus either the Attack's named defender
 *  (`event.targets[0].factionId`, the only action with one specific
 *  named opponent) or any RIVAL co-located faction for a faction-vs-
 *  world event (Expand Influence/Seize Planet have no single named
 *  opponent — every co-located rival is a plausible match). A
 *  SUGGESTION only — this never advances anything itself; the caller
 *  surfaces each match for the GM to accept (advance the conflict's own
 *  escalation Thread, same `advanceThread` every other clock in this
 *  app already uses) or dismiss (Article II — the dice informed this,
 *  they didn't decide it). */
export function suggestedConflictEscalations(campaign, eventIds) {
  if (!eventIds || !eventIds.length) return [];
  const events = (campaign.factionEvents || []).filter((e) => eventIds.includes(e.id));
  if (!events.length) return [];
  const conflicts = listEntities(campaign, 'conflict');
  if (!conflicts.length) return [];
  const out = [];
  for (const event of events) {
    if (event.scope !== 'faction-vs-faction' && event.scope !== 'faction-vs-world') continue;
    const opposingIds = new Set();
    if (event.scope === 'faction-vs-faction') {
      const defenderId = event.targets && event.targets[0] && event.targets[0].factionId;
      if (defenderId) opposingIds.add(defenderId);
    } else {
      for (const c of event.coLocatedFactions || []) if (c.stance === 'rival') opposingIds.add(c.factionId);
    }
    if (!opposingIds.size) continue;
    for (const conflict of conflicts) {
      const involvedIds = new Set((conflict.relationships || []).filter((r) => r.type === 'involves').map((r) => r.to));
      if (!involvedIds.has(event.factionId)) continue;
      if (![...opposingIds].some((id) => involvedIds.has(id))) continue;
      out.push({ conflictId: conflict.id, conflictName: conflict.name || 'Unnamed conflict', eventId: event.id, factionName: event.factionName, narrative: event.narrative });
    }
  }
  return out;
}

// --- turn bookkeeping ----------------------------------------------------

export function startTurnRound(campaign) {
  const next = clone(campaign);
  next.factionTurnNumber = (next.factionTurnNumber || 0) + 1;
  return next;
}

function initiativeOrder(factionIds, rng) {
  const n = Math.max(1, factionIds.length);
  const die = Math.floor(rng() * n);
  return factionIds.slice(die).concat(factionIds.slice(0, die));
}

/** FacCred income + asset maintenance for one faction's turn — half Wealth
 *  (rounded up) plus a quarter of Force+Cunning (rounded down), per SWN.
 *  Maintenance is the sum of each active asset's per-turn cost
 *  (data/swnFactionData.js's SWN_ASSET_MAINTENANCE) plus a 1-FacCred
 *  surcharge for every asset held past a stat's rating cap. If the
 *  faction can't cover total maintenance, every asset actually costing
 *  upkeep gets `missedMaintenance` bumped; two consecutive misses loses
 *  the asset (checked here, applied by the caller). */
export function payFactionUpkeep(campaign, factionId) {
  let next = clone(campaign);
  const f = getFaction(next, factionId);
  if (!f || f.type !== 'faction') return { campaign: next, income: 0, maintenance: 0, lostAssetIds: [] };
  const provider = factionProviderFor(next, f);
  const income = Math.ceil((f.wealth || 0) / 2) + Math.floor(((f.force || 0) + (f.cunning || 0)) / 4);
  const active = (f.factionAssets || []).filter((a) => a.status === 'active');
  let maintenance = 0;
  for (const a of active) maintenance += assetMaintenanceCost(provider, a.catalogId);
  for (const statType of ['force', 'cunning', 'wealth']) {
    const count = active.filter((a) => a.statType === statType).length;
    const rating = f[statType] || 0;
    if (count > rating) maintenance += (count - rating);
  }
  const balance = (f.facCreds || 0) + income;
  const lostAssetIds = [];
  let facCreds = balance;
  if (balance < maintenance) {
    facCreds = 0; // every FacCred goes to partial upkeep; the shortfall is a missed turn
    for (const a of active) {
      if (assetMaintenanceCost(provider, a.catalogId) > 0) {
        a.missedMaintenance = (a.missedMaintenance || 0) + 1;
        if (a.missedMaintenance >= 2) lostAssetIds.push(a.id);
      }
    }
  } else {
    facCreds = balance - maintenance;
    for (const a of active) a.missedMaintenance = 0;
  }
  if (lostAssetIds.length) f.factionAssets = f.factionAssets.filter((a) => !lostAssetIds.includes(a.id));
  f.facCreds = facCreds;
  // Assets bought last turn (status 'assembling') come online now.
  for (const a of f.factionAssets) if (a.status === 'assembling') a.status = 'active';
  return { campaign: next, income, maintenance, lostAssetIds };
}

export function pickGoalIfNone(campaign, factionId, { rng = Math.random } = {}) {
  let next = clone(campaign);
  const f = getFaction(next, factionId);
  if (!f || f.type !== 'faction' || f.currentGoalId) return next;
  const goals = factionProviderFor(next, f).goals;
  const goal = goals[Math.floor(rng() * goals.length)];
  next = updateEntity(next, factionId, { currentGoalId: goal.id });
  next = ensureFactionGoalTrack(next, factionId, goal.id);
  return next;
}

// --- helpers ---------------------------------------------------------------

function activeAsset(faction, factionAssetId) {
  return (faction.factionAssets || []).find((a) => a.id === factionAssetId) || null;
}

function catalogFor(provider, factionAsset) {
  return factionAsset ? provider.findAssetAnyStat(factionAsset.catalogId) : null;
}

function locationsOf(faction) {
  const set = new Set();
  if (faction.homeworldId) set.add(faction.homeworldId);
  for (const b of faction.basesOfInfluence || []) set.add(b.locationId);
  return set;
}

// --- actions -----------------------------------------------------------

/** Buy one asset from the catalog on the faction's homeworld or a world
 *  with one of its own Bases of Influence. Requires a sufficient stat
 *  rating and (loosely) a sufficient location tech level — this app's
 *  Location.techLevel is free text (docs/adr/0026), so the check is
 *  advisory only when a numeric techLevel is actually present. The new
 *  asset is 'assembling' (usable from next turn's upkeep pass). */
export function buyAsset(campaign, { factionId, statType, catalogId, locationId, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const provider = factionProviderFor(next, f);
  const catalog = (provider.assets[statType] || []).find((a) => a.id === catalogId);
  const validLocation = f && (f.homeworldId === locationId || (f.basesOfInfluence || []).some((b) => b.locationId === locationId));
  if (!f || f.type !== 'faction' || !catalog || !validLocation || (f[statType] || 0) < catalog.rating || (f.facCreds || 0) < catalog.cost) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f && f.name, action: 'buyAsset', locationId, outcome: 'failure', narrative: `Could not buy ${catalog ? catalog.name : catalogId} — insufficient rating, FacCreds, or an invalid location.` }) };
  }
  f.facCreds -= catalog.cost;
  const id = 'fa_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  f.factionAssets.push({ id, catalogId, statType, locationId, hp: catalog.hp, stealthed: false, status: 'assembling', missedMaintenance: 0 });
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'buyAsset', locationId, targets: [{ locationId }], outcome: 'success', narrative: `${f.name} purchases ${catalog.name} (${statType} ${catalog.rating}) for ${catalog.cost} FacCred(s).` });
  return { campaign: next, event, factionAssetId: id };
}

/** Sell an asset for half its catalog cost (rounded down). */
export function sellAsset(campaign, { factionId, factionAssetId, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const provider = factionProviderFor(next, f);
  const asset = f && activeAsset(f, factionAssetId);
  const catalog = catalogFor(provider, asset);
  if (!f || f.type !== 'faction' || !asset || !catalog) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f && f.name, action: 'sellAsset', locationId: asset && asset.locationId, outcome: 'failure', narrative: 'No such asset to sell.' }) };
  }
  const refund = Math.floor(catalog.cost / 2);
  f.facCreds = (f.facCreds || 0) + refund;
  f.factionAssets = f.factionAssets.filter((a) => a.id !== factionAssetId);
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'sellAsset', locationId: asset.locationId, outcome: 'success', narrative: `${f.name} sells ${catalog.name} for ${refund} FacCred(s).` });
  return { campaign: next, event };
}

/** Repair a damaged asset (heal = faction's rating in the asset's own
 *  stat per "increment," cost = 1+2+3+...+increments FacCreds) or, with
 *  no `factionAssetId`, heal the faction itself by the rounded average of
 *  its highest and lowest stat (flat 1 FacCred, per SWN). */
export function repairAssetOrFaction(campaign, { factionId, factionAssetId = null, increments = 1, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  if (!f || f.type !== 'faction') return { campaign: next, event: makeEvent(next, { turnNumber, factionId, action: 'repairAssetOrFaction', outcome: 'failure', narrative: 'No such faction.' }) };
  const provider = factionProviderFor(next, f);
  if (factionAssetId) {
    const asset = activeAsset(f, factionAssetId);
    const catalog = catalogFor(provider, asset);
    if (!asset || !catalog) return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'repairAssetOrFaction', outcome: 'failure', narrative: 'No such asset to repair.' }) };
    const n = Math.max(1, increments | 0);
    const cost = (n * (n + 1)) / 2;
    if ((f.facCreds || 0) < cost) return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'repairAssetOrFaction', locationId: asset.locationId, outcome: 'failure', narrative: `Not enough FacCreds to repair ${catalog.name}.` }) };
    f.facCreds -= cost;
    const healPer = f[asset.statType] || 1;
    asset.hp = Math.min(catalog.hp, asset.hp + healPer * n);
    const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'repairAssetOrFaction', locationId: asset.locationId, outcome: 'success', narrative: `${f.name} repairs ${catalog.name} for ${healPer * n} HP (${cost} FacCred(s)).` });
    return { campaign: next, event };
  }
  if ((f.facCreds || 0) < 1) return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'repairAssetOrFaction', locationId: f.homeworldId, outcome: 'failure', narrative: 'Not enough FacCreds to repair.' }) };
  f.facCreds -= 1;
  const stats = [f.force || 0, f.cunning || 0, f.wealth || 0];
  const heal = Math.round((Math.max(...stats) + Math.min(...stats)) / 2);
  const maxHp = computeMaxHp(f);
  f.hp = Math.min(maxHp, (f.hp || 0) + heal);
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'repairAssetOrFaction', locationId: f.homeworldId, outcome: 'success', narrative: `${f.name} recovers ${heal} HP.` });
  return { campaign: next, event };
}

function computeMaxHp(f) {
  // Mirrors entities.js's computeFactionMaxHp without importing it (that
  // module imports data only, this avoids a domain<->domain cross-import
  // cycle risk) — same SWN_XP_TABLE-backed formula.
  const table = { 1: 1, 2: 2, 3: 4, 4: 6, 5: 9, 6: 12, 7: 16, 8: 20 };
  const hpFor = (v) => table[Math.max(1, Math.min(8, Math.round(Number(v) || 0)))] || 1;
  return 4 + hpFor(f.force) + hpFor(f.cunning) + hpFor(f.wealth);
}

/** Swap one asset for another catalog entry of the same stat track,
 *  paying the difference if the new one costs more. Refitted asset goes
 *  'assembling' again. */
export function refitAsset(campaign, { factionId, factionAssetId, newCatalogId, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const provider = factionProviderFor(next, f);
  const asset = f && activeAsset(f, factionAssetId);
  const oldCatalog = catalogFor(provider, asset);
  const newCatalog = asset && (provider.assets[asset.statType] || []).find((a) => a.id === newCatalogId);
  if (!f || f.type !== 'faction' || !asset || !oldCatalog || !newCatalog) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f && f.name, action: 'refitAsset', locationId: asset && asset.locationId, outcome: 'failure', narrative: 'No such asset/refit target.' }) };
  }
  const diff = Math.max(0, newCatalog.cost - oldCatalog.cost);
  if ((f.facCreds || 0) < diff) return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'refitAsset', locationId: asset.locationId, outcome: 'failure', narrative: `Not enough FacCreds to refit into ${newCatalog.name}.` }) };
  f.facCreds -= diff;
  asset.catalogId = newCatalogId;
  asset.hp = newCatalog.hp;
  asset.status = 'assembling';
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'refitAsset', locationId: asset.locationId, outcome: 'success', narrative: `${f.name} refits ${oldCatalog.name} into ${newCatalog.name}.` });
  return { campaign: next, event };
}

/** Plant a Base of Influence at a location where the faction already has
 *  some other asset. Contested by a Cunning check against every non-
 *  allied faction with assets there; one that beats the roll gets a flat
 *  1d6 hit on the new Base (a simplified stand-in for a chosen targeted
 *  attack — see the module doc comment). */
export function expandInfluence(campaign, { factionId, locationId, hp, rng = Math.random, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const maxHp = f ? computeMaxHp(f) : 0;
  const budget = Math.max(1, Math.min(hp | 0 || 1, maxHp));
  if (!f || f.type !== 'faction' || (f.basesOfInfluence || []).some((b) => b.locationId === locationId) || (f.facCreds || 0) < budget) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f && f.name, action: 'expandInfluence', locationId, outcome: 'failure', narrative: 'Could not expand influence there — already present, or insufficient FacCreds.' }) };
  }
  f.facCreds -= budget;
  const baseId = 'boi_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const base = { id: baseId, locationId, hp: budget, maxHp: budget };
  f.basesOfInfluence.push(base);
  const rolls = [];
  const own = rollD10(rng) + (f.cunning || 0);
  for (const entry of factionsAtLocation(next, factionId, locationId)) {
    if (entry.stance === 'ally') continue;
    const rival = entry.faction;
    const rivalRoll = rollD10(rng) + (rival.cunning || 0);
    rolls.push(`${rival.name || 'rival'} ${rivalRoll} vs ${f.name} ${own}`);
    if (rivalRoll >= own) {
      const dmg = rollDiceExpr('1d6', rng).total;
      base.hp = Math.max(0, base.hp - dmg);
      f.hp = Math.max(0, (f.hp || 0) - dmg);
    }
  }
  if (base.hp <= 0) f.basesOfInfluence = f.basesOfInfluence.filter((b) => b.id !== baseId);
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'expandInfluence', locationId, targets: [{ locationId }], rollsSummary: rolls.join('; '), outcome: base.hp > 0 ? 'success' : 'partial', narrative: `${f.name} expands influence to a new world${base.hp > 0 ? '' : ', but the new Base was thrown down before it could take hold'}.` });
  event.responses = generateFactionResponses(next, event, rng);
  let result = { campaign: next, event };
  result.campaign = advanceGoalProgress(result.campaign, factionId, { expandInfluence: true });
  return result;
}

/** Removes one Base of Influence outright — a GM correction tool (e.g. a
 *  mis-clicked Expand Influence, or a base that's fictionally gone but
 *  wasn't mechanically destroyed), NOT a mechanical action: no FacCred
 *  refund, no dice, no event logged, same "flag/fix, don't simulate"
 *  posture as the other plain entity-field edits in this app. Leaves
 *  `homeworldId` untouched even if it happens to equal `locationId` —
 *  Homeworld is its own separate field, not derived from this array, so
 *  removing a base a faction also calls home doesn't need a second
 *  decision made for it here. No-op on a non-faction entity or an id not
 *  actually in the faction's list. */
export function removeFactionBase(campaign, factionId, locationId) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  if (!f || !Array.isArray(f.basesOfInfluence)) return next;
  f.basesOfInfluence = f.basesOfInfluence.filter((b) => b.locationId !== locationId);
  return next;
}

/** Move to a different homeworld — requires an existing Base of Influence
 *  there. Always a flat one-turn transit (busyUntilTurn), and swaps Base
 *  HP per SWN: the new homeworld's Base is set to the faction's max HP,
 *  the old homeworld's Base takes on whatever HP the new one had. */
export function changeHomeworld(campaign, { factionId, newLocationId, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const newBase = f && (f.basesOfInfluence || []).find((b) => b.locationId === newLocationId);
  if (!f || f.type !== 'faction' || !newBase) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f && f.name, action: 'changeHomeworld', locationId: newLocationId, outcome: 'failure', narrative: 'No Base of Influence at the destination yet — Expand Influence there first.' }) };
  }
  const oldLocationId = f.homeworldId;
  const maxHp = computeMaxHp(f);
  const oldBaseHp = newBase.hp;
  newBase.hp = maxHp;
  if (oldLocationId) {
    let oldBase = f.basesOfInfluence.find((b) => b.locationId === oldLocationId);
    if (!oldBase) { oldBase = { id: 'boi_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), locationId: oldLocationId, hp: 0, maxHp }; f.basesOfInfluence.push(oldBase); }
    oldBase.hp = oldBaseHp;
  }
  f.homeworldId = newLocationId;
  f.busyUntilTurn = (turnNumber || 0) + 1;
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'changeHomeworld', locationId: newLocationId, targets: [{ locationId: newLocationId }], outcome: 'success', narrative: `${f.name} relocates its homeworld — in transit until its next turn.` });
  return { campaign: next, event };
}

/** Single-turn approximation of Seize Planet: tallies total unstealthed,
 *  non-allied HP at the location and reduces it by the attacker's active
 *  assets' expected damage (each asset that beats a flat defense roll of
 *  10 contributes its own attack dice). Continues via `seizeProgress`
 *  next turn if the pool isn't exhausted; on success, adds the location
 *  to `governedLocationIds` (Planetary Government, held per-world). An
 *  allied faction's assets at the target world are never counted as
 *  resistance. */
export function seizePlanet(campaign, { factionId, locationId, rng = Math.random, turnNumber } = {}) {
  let next = clone(campaign);
  const f = getFaction(next, factionId);
  if (!f || f.type !== 'faction') return { campaign: next, event: makeEvent(next, { turnNumber, factionId, action: 'seizePlanet', outcome: 'failure', narrative: 'No such faction.' }) };
  const opposition = attackableTargetsAt(next, factionId, locationId);
  let remaining = f.seizeProgress && f.seizeProgress.locationId === locationId
    ? f.seizeProgress.remainingHp
    : opposition.reduce((sum, r) => sum + r.asset.hp, 0);
  if (remaining <= 0) {
    f.governedLocationIds = Array.from(new Set([...(f.governedLocationIds || []), locationId]));
    f.seizeProgress = null;
    // Conquest also flips the location's own faction membership (Living
    // Faction Engine: "the outpost location becomes a member of that
    // faction"), replacing any prior owner's member_of edge outright —
    // not just appending to the faction-side governedLocationIds array,
    // which is display-only and has no reciprocal linkage on its own.
    next = setEntityFactionMembership(next, locationId, factionId);
    const locName = (getEntity(next, locationId) || {}).name || 'The location';
    const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'seizePlanet', locationId, targets: [{ locationId }], outcome: 'success', narrative: `${f.name} completes its seizure — no organized resistance remained. ${locName} is now under ${f.name}'s control.` });
    event.responses = generateFactionResponses(next, event, rng);
    let result = advanceGoalProgress(next, factionId, { seizePlanet: true });
    return { campaign: result, event };
  }
  const provider = factionProviderFor(next, f);
  const attackerAssets = (f.factionAssets || []).filter((a) => a.locationId === locationId && a.status === 'active');
  let dealt = 0; const rolls = [];
  for (const a of attackerAssets) {
    const catalog = catalogFor(provider, a);
    if (!catalog || !catalog.attack) continue;
    const roll = rollD10(rng) + (f[a.statType] || 0);
    if (roll >= 10) { const dmg = rollDiceExpr(catalog.attack.dice, rng).total; dealt += dmg; rolls.push(`${catalog.name} ${roll} → ${dmg} dmg`); }
    else rolls.push(`${catalog.name} ${roll} → no effect`);
  }
  remaining = Math.max(0, remaining - dealt);
  const done = remaining <= 0;
  let locName = null;
  if (done) {
    f.governedLocationIds = Array.from(new Set([...(f.governedLocationIds || []), locationId]));
    f.seizeProgress = null;
    next = setEntityFactionMembership(next, locationId, factionId);
    locName = (getEntity(next, locationId) || {}).name || 'the location';
  } else {
    f.seizeProgress = { locationId, remainingHp: remaining };
  }
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'seizePlanet', locationId, targets: [{ locationId }], rollsSummary: rolls.join('; '), outcome: done ? 'success' : 'partial', narrative: `${f.name} presses its seizure of the planet — ${dealt} damage dealt, ${remaining} HP of resistance remain.${done ? ` ${locName} is now under ${f.name}'s control.` : ''}` });
  event.responses = generateFactionResponses(next, event, rng);
  let result = { campaign: next, event };
  if (done) result.campaign = advanceGoalProgress(result.campaign, factionId, { seizePlanet: true });
  return result;
}

/** Resolve one Attack between two factions' assets at a shared location.
 *  Attacker rolls 1d10 + its own asset's stat rating; defender rolls
 *  1d10 + the rating the attack's Attack line names. Damage on a win
 *  applies the attacker's Attack dice to the defending asset (redirected
 *  to a Base of Influence there if the hit would otherwise destroy the
 *  asset and a Base exists — SWN's own optional redirect, applied
 *  automatically rather than asked of the GM mid-resolution); a loss
 *  applies the defender's Counter dice back to the attacker, if it has
 *  one; a tie applies both. Callers (autoArgs/pickAttackTarget) already
 *  exclude allied co-located factions — this function itself doesn't
 *  re-check stance, so a GM-driven direct Attack (the inspector's own
 *  button, wired to this same function) can still deliberately strike an
 *  ally if they choose to. */
export function attack(campaign, { attackerId, attackerFactionAssetId, defenderId, defenderFactionAssetId, rng = Math.random, turnNumber } = {}) {
  const next = clone(campaign);
  const attackerFaction = getFaction(next, attackerId);
  const defenderFaction = getFaction(next, defenderId);
  const attackerAsset = attackerFaction && activeAsset(attackerFaction, attackerFactionAssetId);
  const defenderAsset = defenderFaction && activeAsset(defenderFaction, defenderFactionAssetId);
  // Each side resolves its OWN provider independently — a mixed-provider
  // campaign (docs/adr/0032) can have an SWN faction attack a GMAtlas Core
  // one (or vice versa); each faction's catalogId only ever means anything
  // in its own faction's chosen catalog.
  const attackerCatalog = catalogFor(factionProviderFor(next, attackerFaction), attackerAsset);
  const defenderCatalog = catalogFor(factionProviderFor(next, defenderFaction), defenderAsset);
  if (!attackerFaction || !defenderFaction || !attackerAsset || !defenderAsset || !attackerCatalog || !attackerCatalog.attack) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId: attackerId, factionName: attackerFaction && attackerFaction.name, action: 'attack', outcome: 'failure', narrative: 'Invalid attacker/defender/asset pairing.' }) };
  }
  const attackRoll = rollD10(rng) + (attackerFaction[attackerAsset.statType] || 0);
  const defenderStat = attackerCatalog.attack.vs;
  const defenseRoll = rollD10(rng) + (defenderFaction[defenderStat] || 0);
  const targets = [{ factionId: defenderId, factionName: defenderFaction.name, assetId: defenderFactionAssetId, locationId: defenderAsset.locationId }];
  let outcome; let narrative; let destroyedAssetId = null; let damage = 0;

  if (attackRoll > defenseRoll || attackRoll === defenseRoll) {
    const dmg = rollDiceExpr(attackerCatalog.attack.dice, rng);
    damage = dmg.total;
    const base = (defenderFaction.basesOfInfluence || []).find((b) => b.locationId === defenderAsset.locationId);
    if (base && damage >= defenderAsset.hp) {
      base.hp = Math.max(0, base.hp - damage);
      defenderFaction.hp = Math.max(0, (defenderFaction.hp || 0) - damage);
      if (base.hp <= 0) defenderFaction.basesOfInfluence = defenderFaction.basesOfInfluence.filter((b) => b.id !== base.id);
      narrative = `${attackerFaction.name}'s ${attackerCatalog.name} strikes through to ${defenderFaction.name}'s Base of Influence for ${damage} damage.`;
    } else {
      defenderAsset.hp = Math.max(0, defenderAsset.hp - damage);
      if (defenderAsset.hp <= 0) { destroyedAssetId = defenderAsset.id; defenderFaction.factionAssets = defenderFaction.factionAssets.filter((a) => a.id !== destroyedAssetId); }
      narrative = `${attackerFaction.name}'s ${attackerCatalog.name} hits ${defenderFaction.name}'s ${defenderCatalog ? defenderCatalog.name : 'asset'} for ${damage} damage${destroyedAssetId ? ' — destroyed!' : '.'}`;
    }
    outcome = 'success';
  }
  if (attackRoll < defenseRoll || attackRoll === defenseRoll) {
    if (defenderCatalog && defenderCatalog.counter) {
      const cdmg = rollDiceExpr(defenderCatalog.counter.dice, rng);
      attackerAsset.hp = Math.max(0, attackerAsset.hp - cdmg.total);
      if (attackerAsset.hp <= 0) attackerFaction.factionAssets = attackerFaction.factionAssets.filter((a) => a.id !== attackerFactionAssetId);
      narrative = (narrative ? narrative + ' ' : '') + `${defenderFaction.name}'s ${defenderCatalog.name} counterattacks for ${cdmg.total} damage${attackerAsset.hp <= 0 ? ' — destroyed!' : '.'}`;
    } else if (attackRoll < defenseRoll) {
      narrative = `${attackerFaction.name}'s attack fails to penetrate.`;
    }
    if (attackRoll < defenseRoll) outcome = 'failure';
  }

  const event = makeEvent(next, { turnNumber, factionId: attackerId, factionName: attackerFaction.name, action: 'attack', locationId: attackerAsset.locationId, targets, rollsSummary: `Attack ${attackRoll} vs Defense ${defenseRoll}`, outcome, narrative });
  let resultCampaign = next;
  if (destroyedAssetId) resultCampaign = advanceGoalProgress(resultCampaign, attackerId, { statTypeDestroyed: defenderAsset.statType, count: 1 });
  if (damage) resultCampaign = advanceGoalProgress(resultCampaign, attackerId, { hpDamageDealt: damage });
  return { campaign: resultCampaign, event };
}

/** Resolve one asset's special ability. The small set of purely numeric,
 *  self-contained abilities (data/swnFactionData.js's
 *  SWN_AUTOMATIC_ASSET_ABILITIES) are rolled and applied here; every
 *  other asset just surfaces its ability text — `needsGmAdjudication:
 *  true` on the returned event tells the review UI to collect a free-text
 *  outcome from the GM before this draft is committed. */
export function useAssetAbility(campaign, { factionId, factionAssetId, rng = Math.random, turnNumber } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const provider = factionProviderFor(next, f);
  const asset = f && activeAsset(f, factionAssetId);
  const catalog = catalogFor(provider, asset);
  if (!f || f.type !== 'faction' || !asset || !catalog) {
    return { campaign: next, event: makeEvent(next, { turnNumber, factionId, factionName: f && f.name, action: 'useAssetAbility', outcome: 'failure', narrative: 'No such asset.' }) };
  }
  const auto = provider.autoAbilities[asset.catalogId];
  if (auto) {
    const roll = Math.floor(rng() * Number(auto.roll.match(/\d+$/)[0])) + 1;
    const result = auto.effect(roll);
    if (result.destroyed) { f.factionAssets = f.factionAssets.filter((a) => a.id !== factionAssetId); }
    else if (typeof result.facCreds === 'number') f.facCreds = Math.max(0, (f.facCreds || 0) + result.facCreds);
    const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'useAssetAbility', locationId: asset.locationId, rollsSummary: `${auto.roll} → ${roll}`, outcome: result.destroyed ? 'partial' : 'success', narrative: `${f.name} uses ${catalog.name}'s ability: ${result.destroyed ? 'the asset is lost.' : `${result.facCreds >= 0 ? 'gains' : 'loses'} ${Math.abs(result.facCreds || 0)} FacCred(s).`}` });
    return { campaign: next, event };
  }
  const event = makeEvent(next, { turnNumber, factionId, factionName: f.name, action: 'useAssetAbility', locationId: asset.locationId, outcome: 'info', narrative: `${catalog.name}: ${catalog.special || 'No further mechanical text.'}` });
  event.needsGmAdjudication = true;
  return { campaign: next, event };
}

/** Manually flip an asset's Stealthed flag — a directly editable status
 *  (docs/adr/0032's "everything should be editable" ask), not a turn
 *  action: SWN normally sets Stealth via specific assets/tags (Secretive,
 *  Psychic Assassins, Stealth) rather than a GM toggle, so this is a plain
 *  flag flip with no dice/cost/event — same "no event" posture as
 *  toggleStatblockFieldTrack elsewhere in this app for a similar reason. */
export function toggleAssetStealth(campaign, { factionId, factionAssetId } = {}) {
  const next = clone(campaign);
  const f = getFaction(next, factionId);
  const asset = f && activeAsset(f, factionAssetId);
  if (asset) asset.stealthed = !asset.stealthed;
  return { campaign: next };
}

// --- propose / commit -------------------------------------------------

const ACTIONS = { attack, buyAsset, sellAsset, repairAssetOrFaction, refitAsset, expandInfluence, changeHomeworld, seizePlanet, useAssetAbility };

/** Which actions are currently plausible for this faction, given its own
 *  state — feeds the propose heuristic below. Not exhaustive precondition
 *  checking (the action functions themselves still validate/no-op) — just
 *  enough to avoid proposing something obviously impossible. */
function candidateActions(campaign, f) {
  const provider = factionProviderFor(campaign, f);
  const out = [];
  const activeAssets = (f.factionAssets || []).filter((a) => a.status === 'active');
  const damagedAssets = activeAssets.filter((a) => { const c = catalogFor(provider, a); return c && a.hp < c.hp; });
  const cheapestAffordable = ['force', 'cunning', 'wealth'].some((s) => (provider.assets[s] || []).some((a) => a.rating <= (f[s] || 0) && a.cost <= (f.facCreds || 0)));
  if (f.homeworldId && cheapestAffordable) out.push('buyAsset');
  if (activeAssets.length) out.push('sellAsset');
  // Both repair paths (a damaged asset, or the faction's own self-heal)
  // cost at least 1 FacCred (repairAssetOrFaction's own increments=1
  // formula) — this must gate on affordability exactly like buyAsset/
  // expandInfluence already do above, or a 0-FacCred faction whose max HP
  // has risen above its current HP (a stat raised after creation — the
  // "never raises hp automatically, that's Repair's job" design in
  // entities.js's setFactionStat) gets stuck proposing a guaranteed-fail
  // Repair as its ONLY candidate, forever, since nothing else in this list
  // requires anything the faction lacks either — a real reported bug
  // ("Step always proposes Repair, which always fails").
  if ((f.facCreds || 0) >= 1 && (damagedAssets.length || (f.hp || 0) < computeMaxHp(f))) out.push('repairAssetOrFaction');
  if (activeAssets.length) out.push('refitAsset');
  if (f.homeworldId && (f.facCreds || 0) >= 1) out.push('expandInfluence');
  if ((f.basesOfInfluence || []).length) out.push('changeHomeworld');
  const attackable = activeAssets.some((a) => attackableTargetsAt(campaign, f.id, a.locationId).length > 0);
  if (attackable) out.push('attack');
  if (activeAssets.some((a) => { const c = catalogFor(provider, a); return c && c.hasAction; })) out.push('useAssetAbility');
  const seizeTargetable = activeAssets.some((a) => attackableTargetsAt(campaign, f.id, a.locationId).length > 0);
  if (seizeTargetable) out.push('seizePlanet');
  return out.length ? out : ['useAssetAbility'];
}

/** A specific, GM-legible reason a faction's turn produced no viable
 *  action — "no Homeworld set" vs "not enough FacCreds" vs "nothing to
 *  attack," instead of one generic message for every case (direct
 *  request, following the real "stuck for 13 rounds" report this was
 *  diagnosed from). `attemptedAction` is whichever action type
 *  `pickActionHeuristic` actually chose before its `autoArgs` came back
 *  null — with ANY active asset, sellAsset is always a viable fallback
 *  (its own autoArgs never fails), so "no viable action" can only occur
 *  once assets exist if the heuristic specifically landed on a
 *  DIFFERENT, narrower action instead; the message is keyed to that
 *  actual attempt rather than re-guessing independently, so it's always
 *  accurate to what was actually tried. With zero assets, `homeworldId`/
 *  affordability alone fully determine the reason (buyAsset/
 *  expandInfluence's own autoArgs never fails once their candidateActions
 *  gate passes), so `attemptedAction` isn't needed for those two cases. */
export function explainNoViableAction(campaign, f, attemptedAction) {
  const activeAssets = (f.factionAssets || []).filter((a) => a.status === 'active');
  if (!activeAssets.length) {
    if (!f.homeworldId) return "no Homeworld set — it can't buy its first asset or Expand Influence anywhere until one is chosen (Entity Editor → Faction Turn card)";
    return `not enough FacCreds to buy its first asset (has ${f.facCreds || 0})`;
  }
  switch (attemptedAction) {
    case 'attack':
    case 'seizePlanet':
      return 'nothing to attack or seize here — no rival or neutral faction has an asset at the same location';
    case 'useAssetAbility':
      return 'none of its assets have a usable ability';
    case 'refitAsset':
      return 'no alternative asset at its current rating to refit into';
    case 'expandInfluence':
      return 'no known location (Homeworld or a Base of Influence) to expand influence into';
    case 'changeHomeworld':
      return 'no other Base of Influence to relocate to';
    default:
      return 'nothing productive available this turn';
  }
}

/** Weighted pick among plausible actions — favors whatever the faction's
 *  current goal counts toward, then falls back to a flat random choice.
 *  This is a heuristic "AI," not a claim of optimal play — the whole
 *  point of propose-then-confirm is that the GM can reject/regenerate a
 *  batch that doesn't read right. */
function pickActionHeuristic(campaign, f, goalId, rng) {
  const candidates = candidateActions(campaign, f);
  const goal = factionProviderFor(campaign, f).findGoal(goalId);
  const weights = candidates.map((a) => {
    let w = 1;
    if (goal) {
      const c = goal.countable || {};
      if (a === 'attack' && (c.statTypeDestroyed || c.hpDamageDealt)) w += 3;
      if (a === 'expandInfluence' && c.expandInfluence) w += 3;
      if (a === 'seizePlanet' && c.seizePlanet) w += 3;
      if (a === 'repairAssetOrFaction' && !c.statTypeDestroyed) w += 0; // no bonus, still valid
    }
    return [a, w];
  });
  const total = weights.reduce((s, [, w]) => s + w, 0);
  let roll = rng() * total;
  for (const [a, w] of weights) { if ((roll -= w) <= 0) return a; }
  return weights[0][0];
}

/** Fills in reasonable target/argument choices for a chosen action type —
 *  the "auto-pilot" half of propose-then-confirm. Picks the cheapest
 *  affordable asset to buy, the most damaged asset to repair, a rival
 *  (never an ally) co-located asset to attack, etc. Returns args ready to
 *  pass straight to the matching action function. */
function autoArgs(campaign, f, actionType, rng) {
  const provider = factionProviderFor(campaign, f);
  const activeAssets = (f.factionAssets || []).filter((a) => a.status === 'active');
  switch (actionType) {
    case 'buyAsset': {
      for (const statType of ['force', 'cunning', 'wealth'].sort(() => rng() - 0.5)) {
        const options = (provider.assets[statType] || []).filter((a) => a.rating <= (f[statType] || 0) && a.cost <= (f.facCreds || 0));
        if (options.length) { const pick = options[Math.floor(rng() * options.length)]; return { statType, catalogId: pick.id, locationId: f.homeworldId }; }
      }
      return null;
    }
    case 'sellAsset': { const a = activeAssets[Math.floor(rng() * activeAssets.length)]; return a ? { factionAssetId: a.id } : null; }
    case 'repairAssetOrFaction': {
      const damaged = activeAssets.filter((a) => { const c = catalogFor(provider, a); return c && a.hp < c.hp; });
      if (damaged.length) return { factionAssetId: damaged[0].id, increments: 1 };
      return { factionAssetId: null };
    }
    case 'refitAsset': {
      const a = activeAssets[Math.floor(rng() * activeAssets.length)];
      if (!a) return null;
      const options = (provider.assets[a.statType] || []).filter((o) => o.id !== a.catalogId && o.rating <= (f[a.statType] || 0));
      if (!options.length) return null;
      return { factionAssetId: a.id, newCatalogId: options[Math.floor(rng() * options.length)].id };
    }
    case 'expandInfluence': {
      const known = Array.from(locationsOf(f));
      const candidate = known[Math.floor(rng() * known.length)];
      if (!candidate) return null;
      return { locationId: candidate, hp: Math.min(4, f.facCreds || 1) };
    }
    case 'changeHomeworld': {
      const options = (f.basesOfInfluence || []).filter((b) => b.locationId !== f.homeworldId);
      if (!options.length) return null;
      return { newLocationId: options[Math.floor(rng() * options.length)].locationId };
    }
    case 'attack': {
      for (const a of activeAssets) {
        const target = pickAttackTarget(campaign, f.id, a.locationId, rng);
        if (target) return { attackerFactionAssetId: a.id, defenderId: target.faction.id, defenderFactionAssetId: target.asset.id };
      }
      return null;
    }
    case 'seizePlanet': {
      for (const a of activeAssets) {
        if (attackableTargetsAt(campaign, f.id, a.locationId).length) return { locationId: a.locationId };
      }
      return null;
    }
    case 'useAssetAbility': {
      const withAbility = activeAssets.filter((a) => { const c = catalogFor(provider, a); return c && c.hasAction; });
      const a = withAbility[Math.floor(rng() * withAbility.length)];
      return a ? { factionAssetId: a.id } : null;
    }
    default: return null;
  }
}

/** Computes one faction's full turn — upkeep, goal-pick-if-none, action
 *  choice+targets+dice — against a SCRATCH clone of `campaign`, returning
 *  a draft `{factionId, factionName, turnNumber, action, event,
 *  resultCampaign}` for review. Nothing is applied to `campaign` itself.
 *  Returns null for a missing/non-faction id, or a faction still `busy`
 *  from a Change Homeworld transit (busyUntilTurn) or with an unresolved
 *  Seize Planet (which takes priority over picking a fresh action). */
export function proposeFactionTurn(campaign, factionId, { rng = Math.random, turnNumber } = {}) {
  const faction = getFaction(campaign, factionId);
  if (!faction || faction.type !== 'faction') return null;
  const tn = turnNumber || (campaign.factionTurnNumber || 0) + 1;
  if (faction.busyUntilTurn && faction.busyUntilTurn > tn) {
    const event = makeEvent(campaign, { turnNumber: tn, factionId, factionName: faction.name, action: 'busy', locationId: faction.homeworldId, outcome: 'info', narrative: `${faction.name} is still in transit.` });
    event.impact = computeImpact(faction, faction);
    return { factionId, factionName: faction.name, turnNumber: tn, action: 'busy', event, resultCampaign: clone(campaign) };
  }
  let working = clone(campaign);
  working = payFactionUpkeep(working, factionId).campaign;
  working = pickGoalIfNone(working, factionId, { rng });
  const f = getFaction(working, factionId);
  const before = f;

  let result;
  if (f.seizeProgress) {
    const r = seizePlanet(working, { factionId, locationId: f.seizeProgress.locationId, rng, turnNumber: tn });
    result = { action: 'seizePlanet', event: r.event, resultCampaign: r.campaign };
  } else {
    const actionType = pickActionHeuristic(working, f, f.currentGoalId, rng);
    const args = autoArgs(working, f, actionType, rng);
    if (!args) {
      const reason = explainNoViableAction(working, f, actionType);
      const event = makeEvent(working, { turnNumber: tn, factionId, factionName: f.name, action: 'none', locationId: f.homeworldId, outcome: 'info', narrative: `${f.name} has no viable action this turn — ${reason}.` });
      result = { action: 'none', event, resultCampaign: working };
    } else {
      const fn = ACTIONS[actionType];
      const r = fn(working, { factionId, ...args, rng, turnNumber: tn });
      result = { action: actionType, event: r.event, resultCampaign: r.campaign };
    }
  }
  result.event.impact = computeImpact(before, getFaction(result.resultCampaign, factionId));
  return { factionId, factionName: f.name, turnNumber: tn, action: result.action, event: result.event, resultCampaign: result.resultCampaign };
}

/** A plain snapshot of the faction fields "impact" cares about — HP,
 *  FacCreds, and each asset's own hp/status — used only to diff
 *  before-vs-after (below), never stored on its own. */
function snapshotFactionForImpact(faction) {
  if (!faction) return { hp: 0, facCreds: 0, assets: [] };
  return {
    hp: faction.hp || 0,
    facCreds: faction.facCreds || 0,
    assets: (faction.factionAssets || []).map((a) => ({ id: a.id, catalogId: a.catalogId, hp: a.hp, status: a.status })),
  };
}

/** "The impact of this event on the faction" (direct request) — a plain
 *  before/after diff computed ONCE at propose time (when both states are
 *  naturally on hand) and stored permanently on the committed event:
 *  HP/FacCreds deltas plus which of the faction's OWN assets were
 *  added/removed/changed. Deliberately not a replayable command log or a
 *  cross-faction diff (an Attack's defender-side damage is scoped to the
 *  defending faction's own future `impact`, not duplicated here) — kept
 *  simple per direct instruction. */
function computeImpact(before, after) {
  const b = snapshotFactionForImpact(before);
  const a = snapshotFactionForImpact(after);
  const beforeIds = new Set(b.assets.map((x) => x.id));
  const afterIds = new Set(a.assets.map((x) => x.id));
  const assetsAdded = a.assets.filter((x) => !beforeIds.has(x.id)).map((x) => ({ id: x.id, catalogId: x.catalogId }));
  const assetsRemoved = b.assets.filter((x) => !afterIds.has(x.id)).map((x) => ({ id: x.id, catalogId: x.catalogId }));
  const assetsChanged = a.assets
    .filter((x) => { const prior = b.assets.find((y) => y.id === x.id); return prior && (prior.hp !== x.hp || prior.status !== x.status); })
    .map((x) => { const prior = b.assets.find((y) => y.id === x.id); return { id: x.id, catalogId: x.catalogId, hpBefore: prior.hp, hpAfter: x.hp, statusBefore: prior.status, statusAfter: x.status }; });
  return { hpDelta: a.hp - b.hp, facCredsDelta: a.facCreds - b.facCreds, assetsAdded, assetsRemoved, assetsChanged };
}

/** A committed draft's resultCampaign already has the event appended to
 *  factionEvents (see below) and every effect applied — committing is
 *  just handing that snapshot back. Kept as a named function (rather
 *  than inlining `draft.resultCampaign` at every call site) so the
 *  "propose computes, commit applies" boundary stays explicit in the UI
 *  code. */
export function commitFactionTurn(draft) {
  return draft.resultCampaign;
}

// proposeFactionTurn above doesn't push to factionEvents itself (it
// doesn't know yet whether the GM will accept it) — this wraps it so the
// returned resultCampaign is commit-ready (factionEvents already
// appended), matching the "commit = hand back resultCampaign" contract
// above.
function proposeAndLog(campaign, factionId, opts) {
  const draft = proposeFactionTurn(campaign, factionId, opts);
  if (!draft) return null;
  pushEvent(draft.resultCampaign, draft.event);
  return draft;
}

/** Proposes a full round: bumps factionTurnNumber once, rolls initiative,
 *  and proposes every faction in order, CHAINING each proposal against
 *  the previous faction's resultCampaign so later factions' drafts
 *  already reflect earlier ones in the same batch. Returns the array of
 *  drafts for review — nothing is committed. Per the module doc comment,
 *  a round's drafts are an all-or-nothing batch: commit the LAST draft's
 *  resultCampaign (it already carries every prior draft's effects) via
 *  commitFactionTurn(drafts[drafts.length-1]), or discard the whole
 *  batch and call this again for a fresh one. `factionIds` optionally
 *  scopes the round to a specific subset (e.g. the UI passing
 *  `factionsPresentAt(doc, activeLocationId)` so Full Round only ever
 *  processes whoever's active at WHERE's own current location) — every
 *  faction in the campaign, same as before this option existed, when
 *  omitted. */
export function advanceFactionTurnRound(campaign, { rng = Math.random, factionIds } = {}) {
  let working = startTurnRound(campaign);
  const turnNumber = working.factionTurnNumber;
  const ids = factionIds || listEntities(working, 'faction').map((f) => f.id);
  const order = initiativeOrder(ids, rng);
  const drafts = [];
  for (const factionId of order) {
    const draft = proposeAndLog(working, factionId, { rng, turnNumber });
    if (!draft) continue;
    drafts.push(draft);
    working = draft.resultCampaign;
  }
  return drafts;
}

/** Step mode: propose (and log) exactly one faction's turn, without
 *  touching the round-wide factionTurnNumber machinery — a lighter-weight
 *  "just resolve this one faction right now" action. Still bumps the
 *  counter by one on commit, so Faction Events entries stay
 *  chronologically ordered regardless of whether they came from a step or
 *  a full round. */
export function proposeFactionStep(campaign, factionId, { rng = Math.random } = {}) {
  const turnNumber = (campaign.factionTurnNumber || 0) + 1;
  const draft = proposeAndLog(campaign, factionId, { rng, turnNumber });
  if (draft) draft.resultCampaign.factionTurnNumber = turnNumber;
  return draft;
}
