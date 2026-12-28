// factions.js — the Factions panel (design/FACTION-ROADMAP.md U3, F1) and
// the entity peek popover (U2). The panel takes the right-nav slot and the
// `faction-events` drawer id the Faction Events panel had, so saved layouts
// keep working; that panel's whole body (Classic SWN turn controls, roster,
// missions, encounters, round history and the event log) lives on under the
// History tab. Tabs appear progressively: Overview, Factions and History
// always; Web with two or more factions; Plans once an objective exists;
// Conflicts once a Conflict exists; Review (F4) while anything waits for a
// decision or the last turn left briefs; Hooks (F6) once any exist; Assets &
// Territory (F6) in Advanced mode or once any territory or asset exists.
//
// Pure render: every control is a data-* attribute handled by shell.js.

import { uiIcon, iconText } from '../uiIcon.js';
import { helpTip } from '../helpTip.js';
import { ideaMark } from '../ideaMark.js';
import { imageSrc } from '../imageSrc.js';
import { emblemArt } from '../mapArt.js';
import { recordLabel } from '../recordLabel.js';
import { getGalleryImage } from '../../domain/gallery.js';
import { listEntities, getEntity, entityTypeLabel, listMovingFactions, isPartyFaction, PARTY_FACTION_NAME } from '../../domain/entities.js';
import {
  factionProfile, standing, standingBreakdown, stanceLabel, factionObjectives, currentFactionTurn,
} from '../../domain/factionProfile.js';
import { factionsState } from '../../domain/factionState.js';
import { factionsPresentAt } from '../../domain/factionTurnEngine.js';
import {
  BEHAVIOR_AXES, CAPABILITIES, CAPABILITY_BANDS, STATE_KEYS, STATE_BANDS, METHODS, MEMORY_KINDS,
  FACTION_SIZES, REACH_LEVELS, factionFlavorFor,
} from '../../data/factionOracles.js';
import { STANCE_LEVELS, STANCE_MIN, STANCE_MAX, TRUST_MIN, TRUST_MAX } from '../../data/factionRelations.js';
import { CONFLICT_STAGES, CONFLICT_MAX_STAGE } from '../../data/conflictLadder.js';
import { FACTION_VERBS } from '../../data/factionVerbs.js';
import { renderFactionEvents } from './factionEvents.js';
import { factionEventList, describeChange, entityHistory } from '../../domain/factionChanges.js';
import { QUICK_ACTIONS, TRIGGER_KINDS, EVENT_SIGNIFICANCE, IMPACT_LEVELS } from '../../data/factionEventKinds.js';
import { previewRun, likelyNext, factionTurnDue, familyDef, bandDef, filterFactions, FACTION_FILTERS } from '../../domain/factionTurn.js';
import { OUTCOME_BANDS, FACTION_MODES, FACTION_PRESSURES, RESOLUTION_STYLES, INVOLVEMENT, DEFER_PRESETS, APPROVAL_POLICIES, LARGE_RUN_ACTIONS } from '../../data/factionActions.js';
import { policyFor } from '../../domain/factionChanges.js';
import { reviewQueue, reviewBriefs, deferredReviews, factionAttention, reviewActorName } from '../../domain/factionReview.js';
import { attentionBadge } from '../attentionBadge.js';
import { tensionPairs, conflictPressureTrack, conflictMoveResult, conflictAsks, livingFactions } from '../../domain/conflictEngine.js';
import { CONFLICT_MOVES, FACTION_FATES, TENSION_PROPOSE_AT, TENSION_MAX } from '../../data/factionFates.js';
import { CONFLICT_RESOLUTION_PATHS } from '../../data/conflictLadder.js';
import { hookList, hookContext, hookOracleSuggestions, hookTypeLabel } from '../../domain/factionHooks.js';
import { HOOK_PROMOTIONS, CLAIM_KINDS } from '../../data/factionHooks.js';
import { territoryEdges, placesInPlay, factionHoldings, locationStateText, factionTurfColors } from '../../domain/territory.js';
import { TERRITORY_EDGE_TYPES, LOCATION_STATE_KEYS, LOCATION_STATE_BANDS } from '../../data/territory.js';
import { TERRITORY_HOLDS, VISIBILITY_STATES } from '../../data/factionRelations.js';
import { awayDigest, sessionRollDue } from '../../domain/factionSessions.js';
import { factionSettings } from '../../domain/factionTurn.js';
import { retellDigestPrompt } from '../../domain/factionSessions.js';
import { effectiveFactionMode, pcStandingRows } from '../../domain/factionProfile.js';
import { factionPolitics, coupRisk, blocLoyaltyLabel } from '../../domain/factionPolitics.js';
import { factionPools, poolsAutomated } from '../../domain/factionPools.js';
import { isPlayerKnown, knowledgeList } from '../../domain/factionKnowledge.js';
import { factionAnalytics } from '../../domain/factionAnalytics.js';
import { listPartyMembers } from '../../domain/party.js';
import { BLOC_LEANINGS, SUCCESSION_RULES, COUP_RISK_LEVELS } from '../../data/factionAdvanced.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const TERRITORY = ['controls', 'owns', 'occupies', 'claims', 'contests', 'protects', 'influences', 'blockades'];
const verb = (id) => (FACTION_VERBS.find((v) => v.id === id) || { label: id }).label;

/** The tabs this campaign has earned, in order. */
export function factionsPanelTabs(doc) {
  const factions = listMovingFactions(doc);
  const tabs = [{ id: 'overview', label: 'Overview' }];
  if (previewRun(doc)) tabs.push({ id: 'turn', label: 'Turn preview' });
  const waiting = reviewQueue(doc).length;
  if (waiting || deferredReviews(doc).length || reviewBriefs(doc).runId) tabs.push({ id: 'review', label: waiting ? `Review (${waiting})` : 'Review', attention: factionAttention(doc) });
  tabs.push({ id: 'factions', label: `Factions (${listEntities(doc, ['faction']).length})` }); // the party is listed too
  if (factions.length >= 2) tabs.push({ id: 'web', label: 'Web' });
  if (factionsState(doc).objectives.length) tabs.push({ id: 'plans', label: 'Plans' });
  const nConf = listEntities(doc, ['faction-conflict']).filter((c) => c.conflictStatus !== 'resolved').length;
  if (nConf || livingFactions(doc).length >= 2 || listEntities(doc, ['faction-conflict']).length) tabs.push({ id: 'conflicts', label: nConf ? `Conflicts (${nConf})` : 'Conflicts' });
  const nHooks = hookList(doc).length;
  if (nHooks || factionsState(doc).hooks.length) tabs.push({ id: 'hooks', label: nHooks ? `Hooks (${nHooks})` : 'Hooks' });
  if (factionSettings(doc).mode === 'advanced' || territoryEdges(doc).length || factions.some((f) => factionHoldings(doc, f.id).length)) tabs.push({ id: 'territory', label: 'Assets & Territory' });
  // F8: who knows what, once anything is recorded (or in Advanced), and
  // analytics once a turn has been committed.
  const nKnow = factionsState(doc).knowledge.length;
  if (nKnow || factions.some((f) => effectiveFactionMode(doc, f) === 'advanced')) tabs.push({ id: 'knowledge', label: nKnow ? `Knowledge (${nKnow})` : 'Knowledge' });
  if (factionsState(doc).runs.some((r) => r.status === 'committed')) tabs.push({ id: 'analytics', label: 'Analytics' });
  tabs.push({ id: 'history', label: 'History' });
  return tabs;
}

// --------------------------------------------------------------------------
// F8: advanced and optional.

const LOYALTY_OPTS = [-2, -1, 0, 1, 2];

function personOptions(doc, selected, emptyLabel = '—') {
  const people = listEntities(doc, ['npc', 'lifeform']).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  return `<option value="">${esc(emptyLabel)}</option>${people.map((n) => `<option value="${esc(n.id)}" ${n.id === selected ? 'selected' : ''}>${esc(n.name || 'Unnamed')}</option>`).join('')}`;
}

/** Internal politics: leader, heir, succession rule, blocs and coup risk. */
function politicsHtml(doc, f) {
  const pol = factionPolitics(f);
  const risk = coupRisk(doc, f.id);
  const advanced = effectiveFactionMode(doc, f) === 'advanced';
  const blocs = pol.blocs.map((b) => `<div class="fx-bloc">
      <input type="text" class="fx-bloc-name" data-fx-bloc="${esc(f.id)}::${esc(b.id)}::name" value="${esc(b.name)}" aria-label="Bloc name">
      <select data-fx-bloc="${esc(f.id)}::${esc(b.id)}::leaning" aria-label="Leaning">${BLOC_LEANINGS.map((l) => `<option value="${l.id}" ${b.leaning === l.id ? 'selected' : ''} title="${esc(l.help)}">${esc(l.label)}</option>`).join('')}</select>
      <label class="small">Strength <select data-fx-bloc="${esc(f.id)}::${esc(b.id)}::strength">${[1, 2, 3].map((n) => `<option value="${n}" ${b.strength === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="small">Loyalty <select data-fx-bloc="${esc(f.id)}::${esc(b.id)}::loyalty">${LOYALTY_OPTS.map((n) => `<option value="${n}" ${b.loyalty === n ? 'selected' : ''}>${n > 0 ? '+' : ''}${n} ${esc(blocLoyaltyLabel(n))}</option>`).join('')}</select></label>
      <label class="small">Led by <select data-fx-bloc="${esc(f.id)}::${esc(b.id)}::leaderId">${personOptions(doc, b.leaderId)}</select></label>
      <button type="button" class="icon-btn" data-fx-bloc-remove="${esc(f.id)}::${esc(b.id)}" title="Remove this bloc">${uiIcon('x')}</button>
    </div>`).join('');
  const riskLevel = (COUP_RISK_LEVELS.find((l) => l.id === risk.level) || {}).label || risk.level;
  return `<div class="fx-bands">
      <label class="fx-field fx-field-sm"><span>Leader</span><select data-fx-politics="${esc(f.id)}::leaderId">${personOptions(doc, pol.leaderId, '— none —')}</select></label>
      <label class="fx-field fx-field-sm"><span>Heir</span><select data-fx-politics="${esc(f.id)}::heirId">${personOptions(doc, pol.heirId, '— none —')}</select></label>
      <label class="fx-field fx-field-sm"><span>Succession</span><select data-fx-politics="${esc(f.id)}::successionRule">${SUCCESSION_RULES.map((r) => `<option value="${r.id}" ${pol.successionRule === r.id ? 'selected' : ''} title="${esc(r.help)}">${esc(r.label)}</option>`).join('')}</select></label>
    </div>
    <div class="fx-sub">Blocs</div>
    ${blocs || '<p class="dim small">No blocs. Add the groups inside this faction that want different things.</p>'}
    <div class="action-bar"><button type="button" class="btn ghost sm" data-fx-bloc-add="${esc(f.id)}">${uiIcon('plus')} add a bloc</button>
      <button type="button" class="btn ghost sm" data-fx-succession="${esc(f.id)}" title="The leader is gone: choose the next by the succession rule. Recorded, and undoable from History.">${uiIcon('crown')} Succession…</button></div>
    <div class="small fx-coup-risk fx-coup-${esc(risk.level)}"><b>Coup risk: ${esc(riskLevel)} (${risk.score})</b>${risk.reasons.length ? ` · ${esc(risk.reasons.join(' · '))}` : ''}
      <div class="dim">${advanced ? 'At Real or High, each Faction Turn may bring a coup attempt; you see it in the turn preview first.' : 'Coups are only rolled for factions at Advanced Mode (Turn controls › Its Mode).'}</div></div>`;
}

/** Resource pools. */
function poolsHtml(doc, f) {
  const pools = factionPools(f);
  const auto = poolsAutomated(doc, f);
  const capOpts = (sel) => `<option value="">— none —</option>${CAPABILITIES.map((c) => `<option value="${c.key}" ${sel === c.key ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}`;
  const rows = pools.map((p) => `<div class="fx-pool">
      <input type="text" class="fx-pool-name" data-fx-pool="${esc(f.id)}::${esc(p.id)}::name" value="${esc(p.name)}" aria-label="Pool name">
      <span class="fx-pool-value"><button type="button" class="icon-btn" data-fx-pool-step="${esc(f.id)}::${esc(p.id)}::-1" aria-label="One less">${uiIcon('minus')}</button>
        <input type="number" min="0" max="${p.max}" data-fx-pool="${esc(f.id)}::${esc(p.id)}::value" value="${p.value}" aria-label="${esc(p.name)} now">
        <button type="button" class="icon-btn" data-fx-pool-step="${esc(f.id)}::${esc(p.id)}::1" aria-label="One more">${uiIcon('plus')}</button> / ${p.max}</span>
      <label class="small">Max <input type="number" min="1" max="99" data-fx-pool="${esc(f.id)}::${esc(p.id)}::max" value="${p.max}"></label>
      <label class="small">Per turn <input type="number" min="-5" max="5" data-fx-pool="${esc(f.id)}::${esc(p.id)}::income" value="${p.income}"></label>
      <label class="small">Feeds <select data-fx-pool="${esc(f.id)}::${esc(p.id)}::cap">${capOpts(p.cap)}</select></label>
      <button type="button" class="icon-btn" data-fx-pool-remove="${esc(f.id)}::${esc(p.id)}" title="Remove this pool">${uiIcon('x')}</button>
    </div>`).join('');
  return `${rows || '<p class="dim small">No pools. Track what this faction spends: coin, people, favors, supplies.</p>'}
    <div class="action-bar"><button type="button" class="btn ghost sm" data-fx-pool-add="${esc(f.id)}">${uiIcon('plus')} add a pool</button>
      ${pools.length ? '' : `<button type="button" class="btn ghost sm" data-fx-pool-presets="${esc(f.id)}">Suggested pools</button>`}</div>
    <p class="dim small">${auto ? 'Advanced: each Faction Turn adds the per-turn amount, a move draws 1 from the pool that feeds its capability, and an empty pool costs that move −1.' : 'Kept by hand. They move on their own only at Advanced Mode (Turn controls › Its Mode).'}</p>`;
}

const KNOWER_PARTY = { id: 'party', name: 'The party' };

function knowerOptions(doc, exclude = []) {
  const list = [KNOWER_PARTY, ...listPartyMembers(doc), ...listMovingFactions(doc)].filter((x) => !exclude.includes(x.id));
  return list.map((x) => `<option value="${esc(x.id)}">${esc(x.name || 'Unnamed')}</option>`).join('');
}

function knowledgeRow(doc, k) {
  const claim = (CLAIM_KINDS.find((c) => c.id === k.claim) || {}).label || k.claim;
  const knowers = (k.knownBy || []).map((id) => {
    const nm = id === 'party' ? 'The party' : ((getEntity(doc, id) || {}).name || '');
    return nm ? `<span class="fx-knower">${esc(nm)}<button type="button" class="icon-btn" data-fx-knower-remove="${esc(k.id)}::${esc(id)}" title="Forget: ${esc(nm)} no longer knows this">${uiIcon('x')}</button></span>` : '';
  }).join('');
  const about = (k.aboutIds || []).map((id) => getEntity(doc, id)).filter(Boolean).map((e) => chipFor(doc, e.id)).join(' ');
  return `<div class="fx-know${isPlayerKnown(doc, k) ? ' player' : ''}">
    <div class="small"><span class="chip sm" title="${esc((CLAIM_KINDS.find((c) => c.id === k.claim) || {}).help || '')}">${esc(claim)}</span> ${esc(k.text)} ${isPlayerKnown(doc, k) ? `<span class="chip sm" title="Players can see this">${uiIcon('eye')} players</span>` : ''}</div>
    <div class="small dim">${about ? `About ${about} · ` : ''}Known by: ${knowers || 'nobody yet'}</div>
    <div class="action-bar">
      <select data-fx-know="${esc(k.id)}::claim" aria-label="Kind of claim">${CLAIM_KINDS.map((c) => `<option value="${c.id}" ${k.claim === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>
      <select data-fx-know="${esc(k.id)}::visibility" aria-label="Visibility">${VISIBILITY_STATES.map((v) => `<option value="${v.id}" ${k.visibility === v.id ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
      <select data-fx-knower-add="${esc(k.id)}" aria-label="Someone learns it"><option value="">＋ Who learns it…</option>${knowerOptions(doc, k.knownBy || [])}</select>
      <button type="button" class="icon-btn" data-fx-know-remove="${esc(k.id)}" title="Delete this record">${uiIcon('trash-2')}</button>
    </div>
  </div>`;
}

function knowledgeForm(doc, { aboutId = '', knowerId = '' } = {}) {
  const targets = listEntities(doc, ['faction', 'npc', 'location', 'lifeform', 'asset', 'item']).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  return `<div class="fx-know-form action-bar" data-fx-know-form>
    <input type="text" data-fx-know-new="text" placeholder="What is known, e.g. The governor takes bribes" aria-label="What is known">
    <select data-fx-know-new="claim" aria-label="Kind of claim">${CLAIM_KINDS.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>
    <select data-fx-know-new="about" aria-label="About"><option value="">About…</option>${targets.map((e) => `<option value="${esc(e.id)}" ${e.id === aboutId ? 'selected' : ''}>${esc(e.name || 'Unnamed')}</option>`).join('')}</select>
    <select data-fx-know-new="knower" aria-label="Who knows it"><option value="">Known by…</option>${knowerOptions(doc).replace(`value="${esc(knowerId)}"`, `value="${esc(knowerId)}" selected`)}</select>
    <button type="button" class="btn primary sm" data-fx-know-add>${uiIcon('plus')} Record</button>
  </div>`;
}

function knowledgeTabHtml(doc) {
  const list = factionsState(doc).knowledge;
  return `${helpTip(`Who knows what. Each record is a fact, rumor, belief, suspicion or deception, about someone, known by factions, the party or a character. Players see only what is public or player-known, or what the party or a character knows (never anything hidden). A successful Investigate or Observe teaches the mover the oldest thing about its target it didn’t know; a successful Expose makes what it knows public.`)}
    ${knowledgeForm(doc)}
    <div class="fx-know-list">${list.slice().reverse().map((k) => knowledgeRow(doc, k)).join('') || '<p class="dim small">Nothing recorded yet.</p>'}</div>`;
}

function analyticsHtml(doc) {
  const a = factionAnalytics(doc);
  const maxMoves = Math.max(1, ...a.pacing.map((p) => p.moves));
  const bars = a.pacing.map((p) => `<div class="fx-pace-col" title="Turn ${p.turn}: ${p.moves} move${p.moves === 1 ? '' : 's'}, ${p.loud} loud, ${p.events} events in all">
      <div class="fx-pace-bar" style="height:${Math.round((p.moves / maxMoves) * 100)}%"><span class="fx-pace-loud" style="height:${p.moves ? Math.round((p.loud / p.moves) * 100) : 0}%"></span></div>
      <span class="fx-pace-n">${p.moves}</span><span class="fx-pace-t">T${p.turn}</span></div>`).join('');
  const rows = a.perFaction.map((r) => `<tr>
      <th scope="row">${chipFor(doc, r.id)}${r.idle ? ' <span class="chip sm" title="No move in the last few turns">idle</span>' : ''}</th>
      <td>${r.moves}</td><td>${r.wins}</td><td>${r.losses}</td><td>${r.stalemates}</td><td>${r.winRate == null ? '—' : `${r.winRate}%`}</td>
      <td class="small">${esc(r.families.slice(0, 3).map((x) => `${x.label} ×${x.n}`).join(', ') || '—')}</td>
      <td class="small">${r.against.slice(0, 3).map((x) => `${esc(x.name)} ${x.wins}–${x.losses}`).join(', ') || '—'}</td></tr>`).join('');
  return `<div class="fx-analytics">
    <div class="fx-stat-row">
      <div class="fx-stat"><b>${a.turn}</b><span>faction turns</span></div>
      <div class="fx-stat"><b>${a.sessions}</b><span>session${a.sessions === 1 ? '' : 's'} with a turn</span></div>
      <div class="fx-stat"><b>${a.turnsPerSession}</b><span>turns per session</span></div>
      <div class="fx-stat"><b>${a.movesPerTurn}</b><span>moves per turn</span></div>
      <div class="fx-stat"><b>${a.coups}</b><span>coups</span></div>
      <div class="fx-stat"><b>${a.successions}</b><span>successions</span></div>
    </div>
    <h4>Pacing, last ${a.pacing.length} turns</h4>
    <div class="fx-pace" role="img" aria-label="Moves per faction turn; the darker part of each bar is loud moves">${bars}</div>
    ${helpTip(`Bar: moves that turn. Darker part: loud moves. Undone moves don’t count.`)}
    <h4>Wins and losses</h4>
    <div class="fx-table-wrap"><table class="fx-table"><thead><tr><th scope="col">Faction</th><th scope="col">Moves</th><th scope="col">Wins</th><th scope="col">Losses</th><th scope="col">Stalemates</th><th scope="col">Win rate</th><th scope="col">Favorite moves</th><th scope="col">Head to head (won–lost)</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    ${helpTip(`A win is a success of any kind (decisive, with cost, partial); a loss is a setback, failure or reversal. Head to head counts moves aimed at another faction.`)}
  </div>`;
}

/** Per-PC standing rows (Settings › Factions › Standing toward each character). */
function pcStandingHtml(doc, f) {
  const rows = pcStandingRows(doc, f.id);
  if (!rows.length) return '<p class="dim small">No party members yet: tag an NPC #character to track standing toward them.</p>';
  return rows.map((r) => `<div class="fx-rel-row">
      <span class="fx-rel-name"><button type="button" class="entity-chip" data-entity-peek="${esc(r.pc.id)}">${esc(r.pc.name || 'Unnamed')}</button></span>
      <span class="small">regards: ${stanceBadge(doc, f.id, r.pc.id)}</span>
      <button type="button" class="icon-btn" data-fx-pc-standing="${esc(f.id)}::${esc(r.pc.id)}::-1" title="Worse: record that ${esc(f.name || 'it')} thinks less of ${esc(r.pc.name || 'them')}">${uiIcon('minus')}</button>
      <button type="button" class="icon-btn" data-fx-pc-standing="${esc(f.id)}::${esc(r.pc.id)}::1" title="Better: record that ${esc(f.name || 'it')} thinks more of ${esc(r.pc.name || 'them')}">${uiIcon('plus')}</button>
      <button type="button" class="btn ghost sm" data-fx-web-pair="${esc(f.id)}::${esc(r.pc.id)}">Why</button></div>`).join('');
}

/** A faction chip that opens the peek, with stance toward the party as a
 *  glyph, number and label (never color alone, U1). */
export function factionStanceChip(doc, f, { toId = 'party' } = {}) {
  const s = stanceLabel(standing(doc, f.id, toId).value);
  return `<button type="button" class="entity-chip fx-chip fx-stance-${s.n < 0 ? 'neg' : s.n > 0 ? 'pos' : 'zero'}" data-entity-peek="${esc(f.id)}" title="${esc(f.name || 'Unnamed')}: ${esc(s.label)} toward ${toId === 'party' ? 'the party' : 'them'}">${esc(f.name || 'Unnamed')} <span class="fx-stance-text">${esc(s.text)}</span></button>`;
}

function stanceBadge(doc, fromId, toId) {
  const st = standing(doc, fromId, toId);
  const s = stanceLabel(st.value);
  return `<span class="fx-stance fx-stance-${s.n < 0 ? 'neg' : s.n > 0 ? 'pos' : 'zero'}" title="${esc(s.label)}${st.pinned ? ' (pinned)' : ''}">${iconText(esc(s.text))}${st.pinned ? ` ${uiIcon('pin')}` : ''}</span>`;
}

/** A faction's picture, or an emblem, on its house color: the color its
 *  turf has on the map. */
function factionCrest(doc, f, big = false) {
  const src = f.thumbnailId ? imageSrc(getGalleryImage(doc, f.thumbnailId)) : '';
  return `<span class="fx-crest${big ? ' big' : ''}" style="--house:${esc(factionTurfColors(doc).get(f.id) || '')}" aria-hidden="true"><span>${src ? `<img src="${esc(src)}" alt="">` : emblemArt(doc, f.id)}</span></span>`;
}

/** The faction page's big crest, replaceable with the faction's own
 *  graphic: the pencil uploads a picture, the chain link takes a web link
 *  (the same controls, and handlers, as an entity's photo). The emblem shows
 *  until a picture is set. */
function editableCrest(doc, f) {
  const id = esc(f.id);
  return `<span class="inspector-photo-edit-overlay fx-crest-edit">${factionCrest(doc, f, true)}
    <label class="icon-btn photo-edit-btn file-btn" title="Replace the emblem with a picture" aria-label="Upload a faction graphic">${uiIcon('pencil')}<input type="file" accept="image/*" data-entity-photo-upload="${id}" hidden></label>
    <button type="button" class="icon-btn photo-edit-btn photo-link-badge" data-entity-photo-link="${id}" title="Faction graphic from a link (https, or a Google Drive share link): downloaded to the Gallery" aria-label="Faction graphic from a link">${uiIcon('link')}</button></span>`;
}

/** A number on its scale, filled out from zero. Its words are beside it. */
function standingBar(value, min, max) {
  const n = Math.max(min, Math.min(max, Math.round(Number(value) || 0)));
  const cells = Array.from({ length: max - min + 1 }, (_, i) => {
    const v = min + i;
    return `<i class="${v === 0 ? 'zero' : v < 0 && v >= n ? 'neg' : v > 0 && v <= n ? 'pos' : ''}"></i>`;
  }).join('');
  return `<span class="fx-bar" aria-hidden="true">${cells}</span>`;
}

/** One faction's stance toward the party: crest, name, bar. */
function standingRow(doc, f) {
  return `<div class="fx-standing">${factionCrest(doc, f)}${factionStanceChip(doc, f)}${standingBar(standing(doc, f.id, 'party').value, STANCE_MIN, STANCE_MAX)}</div>`;
}

/** The strip at the top of a faction's page: who it is, at a glance. */
function identityStrip(doc, f) {
  const p = factionProfile(f);
  const trust = standing(doc, f.id, 'party', 'trust').value;
  const about = [p.drive && `Drive: ${p.drive}`, p.motivation, p.emblem && `Emblem: ${p.emblem}`].filter(Boolean).join(' · ');
  return `<div class="fx-identity">
      ${editableCrest(doc, f)}
      <div class="fx-identity-text">
        <div class="class-label">${esc(recordLabel(doc, f))}</div>
        ${isPartyFaction(f)
          ? `<h3><input type="text" class="fx-name-input" data-fx-name="${esc(f.id)}" value="${esc(f.name || PARTY_FACTION_NAME)}" placeholder="${esc(PARTY_FACTION_NAME)}" aria-label="The party's name" title="Rename the party (left empty, it is ${esc(PARTY_FACTION_NAME)})"></h3>`
          : `<h3>${esc(f.name || 'Unnamed faction')}</h3>`}
        ${about ? `<div class="dim small">${esc(about)}</div>` : ''}
        ${isPartyFaction(f) ? '<div class="dim small">The players. Other factions’ stance toward the party is their stance toward this faction.</div>' : `<div class="fx-gauge"><span class="fx-gauge-name">Stance</span>${standingBar(standing(doc, f.id, 'party').value, STANCE_MIN, STANCE_MAX)}${stanceBadge(doc, f.id, 'party')}</div>
        <div class="fx-gauge"><span class="fx-gauge-name">Trust</span>${standingBar(trust, TRUST_MIN, TRUST_MAX)}<span class="fx-stance">${trust > 0 ? '+' : ''}${trust}</span></div>`}
      </div>
    </div>`;
}

function progressText(thread) {
  if (!thread) return '';
  return `${thread.filled}/${thread.segments}`;
}

function currentSign(thread) {
  if (!thread || !Array.isArray(thread.signs) || !thread.filled) return '';
  return thread.signs[Math.min(thread.filled, thread.signs.length) - 1] || '';
}

// --------------------------------------------------------------------------
// The Faction Turn (F3): the button, impact chips and the run preview.

/** An impact chip: glyph and word, never color alone (U15). */
export function impactChip(impact) {
  const l = IMPACT_LEVELS.find((x) => x.id === impact) || IMPACT_LEVELS[0];
  return `<span class="fx-impact fx-impact-${esc(l.id)}" title="Impact: ${esc(l.label)}">${esc(l.glyph)} ${esc(l.label.toUpperCase())}</span>`;
}

/** ▶ Faction Turn, or "Open preview" when one is waiting. */
export function factionTurnButton(doc) {
  if (!listMovingFactions(doc).length) return '';
  if (factionSettings(doc).frozen) return `<button type="button" class="btn ghost sm" disabled title="All factions are frozen (Settings › Factions)">${uiIcon('snowflake')} Frozen</button>`;
  return previewRun(doc)
    ? `<button type="button" class="btn primary sm" data-fx-tab="turn" title="A Faction Turn is waiting for you to review it">${uiIcon('play')} Open turn preview</button>`
    : `<button type="button" class="btn primary sm" data-fx-turn-start title="Propose what the factions do next. Nothing changes until you commit.">${uiIcon('play')} Faction Turn</button>`;
}

function runActionCard(doc, run, a, ui) {
  const fam = familyDef(a.family) || { label: a.family };
  const band = bandDef(a.resolution.band);
  const kept = !(ui.runSkip && ui.runSkip.has(a.id));
  const policy = policyFor(doc, a.impact);
  const policyNote = policy === 'approve'
    ? `<span class="fx-critical-note">${a.impact === 'critical' ? 'Critical: ' : ''}waits in the Review Queue for your decision</span>`
    : `<span class="dim small">${policy === 'routine' ? 'Routine: applies with the turn' : 'Brief: applies with the turn'}</span>`;
  const inv = (INVOLVEMENT.find((i) => i.id === a.involvement) || {}).label || '';
  const bandPicker = `<select data-fx-run-band="${esc(run.id)}::${esc(a.id)}" aria-label="Outcome band">
      ${band ? '' : '<option value="" selected>Pick a band…</option>'}${OUTCOME_BANDS.map((b) => `<option value="${b.id}" ${band && band.id === b.id ? 'selected' : ''}>${esc(b.glyph)} ${esc(b.label)}</option>`).join('')}</select>`;
  return `<div class="fx-run-action idea${kept ? '' : ' off'}">
    <div class="fx-run-head">
      <label class="fx-run-keep"><input type="checkbox" data-fx-run-keep="${esc(a.id)}" ${kept ? 'checked' : ''} ${band ? '' : 'disabled'}> <span class="sr-only">Keep</span></label>
      ${ideaMark()} ${impactChip(a.impact)} <b>${esc(a.title)}</b>
      <span class="dim small">${esc(fam.label)} · ${esc(inv)}</span>
    </div>
    <div class="small fx-run-because">Because: ${esc(a.relevance.reasons.join(' · ') || 'it has a plan')}${a.why.length ? ` · chose ${esc(fam.label.toLowerCase())}: ${esc(a.why.join(', '))}` : ''}</div>
    <div class="small fx-run-outcome">${band ? `<b>${iconText(esc(band.glyph))} ${esc(band.label)}</b>` : '<b>No band yet</b>'} ${bandPicker}
      ${band ? policyNote : ''}</div>
    <details class="fx-run-more"><summary class="small">Why (${esc(String(a.candidates.length))} options weighed) · Changes (${a.changes.length})${a.hooks.length ? ` · Hooks (${a.hooks.length})` : ''}</summary>
      <div class="small"><b>Intent:</b> ${esc(a.intent)} · <b>Method:</b> ${esc(a.method)} · <b>Uses:</b> ${esc(a.resources)} · <b>Risk:</b> ${esc(a.risk)} · <b>Opposition:</b> ${esc(a.opposition)} · <b>Could fail:</b> ${esc(a.failure)}</div>
      <div class="small"><b>Options weighed:</b> ${a.candidates.map((c) => `${c.chosen ? '<b>' : ''}${esc(c.label)} ${c.score > 0 ? '+' : ''}${esc(String(c.score))}${c.chosen ? '</b>' : ''}`).join(' · ')}</div>
      <div class="small"><b>Resolution (${esc((RESOLUTION_STYLES.find((s) => s.id === a.resolution.style) || {}).label || '')}):</b> ${esc((a.resolution.factors || []).join(' · '))}</div>
      ${(a.impactWhy || []).length ? `<div class="small"><b>Impact raised because:</b> ${esc(a.impactWhy.join(' · '))}</div>` : ''}
      ${a.changes.length ? `<ul class="fx-chain">${a.changes.map((t) => `<li class="small">→ ${esc(t)}</li>`).join('')}</ul>` : '<div class="small dim">No record changes: this one is told, not tracked.</div>'}
      ${a.hooks.length ? `<div class="small"><b>Hooks:</b> ${a.hooks.map((h) => `${esc(h.type)}: ${esc(h.summary)}`).join(' · ')}</div>` : ''}
    </details>
  </div>`;
}

/** F8, Advanced factions: coup attempts and the turn's pool income, each
 *  untickable like a move. */
function internalPreviewHtml(doc, run, ui) {
  const skip = ui.runSkip || new Set();
  const coups = (run.internal || []).map((i) => {
    const kept = !skip.has(i.id);
    const policy = policyFor(doc, i.impact);
    return `<div class="fx-run-action idea${kept ? '' : ' off'}">
      <div class="fx-run-head"><label class="fx-run-keep"><input type="checkbox" data-fx-run-keep="${esc(i.id)}" ${kept ? 'checked' : ''}> <span class="sr-only">Keep</span></label>
        ${ideaMark()} ${impactChip(i.impact)} <b>${esc(i.title)}</b> <span class="dim small">Internal politics</span></div>
      <div class="small">${esc(i.summary)} ${policy === 'approve' ? '<span class="fx-critical-note">waits in the Review Queue for your decision</span>' : '<span class="dim small">Brief: applies with the turn</span>'}</div>
      <details class="fx-run-more"><summary class="small">Why</summary><div class="small">${esc(i.factors.join(' · '))}</div></details>
    </div>`;
  }).join('');
  const inc = run.income || [];
  const income = inc.length ? `<div class="fx-run-action idea${skip.has('income') ? ' off' : ''}">
      <div class="fx-run-head"><label class="fx-run-keep"><input type="checkbox" data-fx-run-keep="income" ${skip.has('income') ? '' : 'checked'}> <span class="sr-only">Keep</span></label>
        ${ideaMark()} ${impactChip('low')} <b>Income and upkeep</b> <span class="dim small">Resources · routine</span></div>
      <div class="small">${inc.map((s) => `${esc((getEntity(doc, s.factionId) || {}).name || 'A faction')}: ${esc(s.name)} ${s.delta > 0 ? '+' : '−'}${Math.abs(s.delta)}`).join(' · ')}</div>
    </div>` : '';
  return coups + income;
}

function turnPreviewHtml(doc, ui) {
  const run = previewRun(doc);
  if (!run) return `<p class="dim small">No turn waiting. ${factionTurnButton(doc)}</p>`;
  const lab = (list, id) => (list.find((x) => x.id === id) || {}).label || id;
  const idle = run.considered.filter((x) => !x.acting);
  const keptList = run.actions.filter((a) => a.resolution.band && !(ui.runSkip && ui.runSkip.has(a.id)));
  const kept = keptList.length;
  const waits = keptList.filter((a) => policyFor(doc, a.impact) === 'approve').length;
  return `<div class="fx-run">
    <div class="fx-run-top"><b>${run.reaction ? `A reaction, within Faction Turn ${esc(String(run.turn))}` : `Faction Turn ${esc(String(run.turn))}`}</b>
      <span class="dim small">${esc(lab(FACTION_MODES, run.mode))} · ${esc(lab(FACTION_PRESSURES, run.pressure))} · ${esc(lab(RESOLUTION_STYLES, run.style))} · ${run.actions.length} action${run.actions.length === 1 ? '' : 's'}${run.budget.loud !== null ? ` · loud moves ${run.budget.loudUsed}/${run.budget.loud}` : ''}${run.rerollOf ? ' · rerolled' : ''}</span></div>
    ${helpTip(`Nothing has changed yet. Untick anything you don't want, set or override a band, then commit. Routine and brief moves apply when you commit; high-impact and critical moves wait in the Review Queue for their own decision. Everything applied is recorded in History and can be undone.`)}
    ${run.reaction ? '<p class="dim small">The party just did something that touched these factions, and they respond at once. Committing doesn’t move the faction clock on.</p>' : ''}
    ${run.actions.length > LARGE_RUN_ACTIONS ? `<p class="dim small">A large turn (${run.actions.length} moves) is always shown here first, even when every move is routine.</p>` : ''}
    ${run.actions.map((a) => runActionCard(doc, run, a, ui)).join('') || '<p class="dim small">No faction is moved to act this turn. Committing still moves the faction clock on.</p>'}
    ${internalPreviewHtml(doc, run, ui)}
    ${idle.length ? `<details class="fx-run-idle"><summary class="small">Not acting (${idle.length})</summary>${idle.map((x) => `<div class="small">${esc((getEntity(doc, x.factionId) || {}).name || 'A faction')}: <span class="dim">${esc(x.skip)}</span></div>`).join('')}</details>` : ''}
    <div class="action-bar fx-run-bar">
      <button type="button" class="btn primary sm" data-fx-run-commit="${esc(run.id)}">Commit (${kept})${waits ? ` · ${waits} to review` : ''}</button>
      <button type="button" class="btn ghost sm" data-fx-run-reroll="${esc(run.id)}" title="A new roll; this one is kept in the run history">${uiIcon('dices')} Reroll</button>
      <button type="button" class="btn ghost sm" data-fx-run-discard="${esc(run.id)}">Discard</button>
    </div>
  </div>`;
}

// --------------------------------------------------------------------------
// The Review Queue (F4, U8) and its decision card (U9).

// Every trigger kind except the Faction Turn's own.
const DEFER_TRIGGERS = ['player-action', 'gm', 'encounter', 'time', 'follow-on'];

function deferSelect(eventId) {
  const kinds = TRIGGER_KINDS.filter((k) => DEFER_TRIGGERS.includes(k.id));
  return `<select class="fx-rv-defer" data-fx-rv-defer="${esc(eventId)}" aria-label="Defer" title="Defer (D)">
    <option value="">Defer ▾</option>
    ${DEFER_PRESETS.filter((p) => p.id !== 'trigger').map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}
    ${kinds.map((k) => `<option value="trigger:${esc(k.id)}">Until: ${esc(k.label)}</option>`).join('')}
  </select>`;
}

function deferredText(d) {
  if (!d) return '';
  if (d.until === 'trigger') return `until: ${(TRIGGER_KINDS.find((k) => k.id === d.triggerKind) || { label: d.triggerKind }).label}`;
  return (DEFER_PRESETS.find((p) => p.id === d.until) || { label: d.until }).label.toLowerCase();
}

function decisionCard(doc, item, ui) {
  const id = item.eventId;
  const x = item.explain || {};
  const skip = ui.reviewSkip || new Set();
  const skipped = new Set(item.changes.filter((c) => skip.has(`${id}::${c.id}`)).map((c) => c.id));
  const blocked = new Set(item.changes.filter((c) => skipped.has(c.id)).flatMap((c) => c.dependents));
  const modifying = ui.reviewModifyId === id;
  const rejecting = ui.reviewRejectId === id;
  const name = (cid) => ((item.changes.find((c) => c.id === cid) || {}).text || 'another change');
  const changeRow = (c) => {
    if (c.text === 'Journal entry written') return `<li class="small dim">→ Journal entry</li>`;
    const off = skipped.has(c.id) || blocked.has(c.id);
    const why = blocked.has(c.id) ? `<span class="dim"> · unticked with “${esc(name(c.dependsOn.find((d) => skipped.has(d) || blocked.has(d)) || ''))}”</span>` : (c.dependsOn.length ? `<span class="dim"> · needs “${esc(name(c.dependsOn[0]))}”</span>` : '');
    const edit = modifying && c.editable
      ? ` <input class="fx-rv-value" type="${c.editable.kind === 'number' ? 'number' : 'text'}" value="${esc(String(c.editable.value))}" data-fx-rv-value="${esc(id)}::${esc(c.id)}" aria-label="New value">`
      : '';
    return `<li class="small${off ? ' off' : ''}"><label><input type="checkbox" data-fx-rv-change="${esc(id)}::${esc(c.id)}" ${off ? '' : 'checked'} ${blocked.has(c.id) || c.atomic ? 'disabled' : ''}> ${impactChip(c.impact)} ${esc(c.text)}${c.modified ? ' <span class="chip sm">modified</span>' : ''}</label>${why}${edit}</li>`;
  };
  const conflicts = item.conflicts.length ? `<div class="fx-conflict small"><b>Changed since it was proposed.</b> Both versions:
      ${item.conflicts.map((k) => `<div class="fx-rv-versions"><div><span class="dim">Proposed</span> ${esc(k.proposed)}</div><div><span class="dim">Now</span> ${esc(k.current)}</div></div>`).join('')}
      <div class="action-bar"><button type="button" class="btn ghost sm" data-fx-rv-force="${esc(id)}" title="Apply the proposal over your edit; undo restores your edit">Apply anyway</button>
      <button type="button" class="btn ghost sm" data-fx-rv-reject-open="${esc(id)}" title="Keep your edit and drop the proposal">Keep my edit</button></div></div>` : '';
  const rejectForm = rejecting ? `<div class="fx-rv-reject small">
      <input type="text" class="fx-rv-reason" data-fx-rv-reason="${esc(id)}" placeholder="Reason (optional)" aria-label="Reason">
      <label><input type="checkbox" data-fx-rv-suppress="${esc(id)}"> Don't propose this again</label>
      <button type="button" class="btn sm" data-fx-rv-reject-confirm="${esc(id)}">Reject</button>
      <button type="button" class="btn ghost sm" data-fx-rv-reject-cancel>Cancel</button></div>` : '';
  return `<div class="fx-rv-card idea fx-rv-${esc(item.impact)}${item.critical ? ' critical' : ''}" tabindex="0" data-fx-rv-card="${esc(id)}" aria-label="${esc(item.title)}">
    <div class="fx-rv-head">${ideaMark()} ${impactChip(item.impact)} <b>${esc(item.title)}</b>
      ${item.back ? `<span class="chip sm">back from defer (${esc(deferredText(item.deferred))})</span>` : ''}
      ${item.conflicted ? '<span class="chip sm">changed since proposed</span>' : ''}</div>
    <div class="small fx-run-because">Because: ${esc((x.reasons || []).join(' · ') || item.summary || 'a faction moved')}${x.method ? ` · method: ${esc(x.method)}` : ''}</div>
    ${item.summary ? `<div class="small">${esc(item.summary)}</div>` : ''}
    <div class="action-bar fx-rv-actions">
      <button type="button" class="btn primary sm" data-fx-rv-accept="${esc(id)}" title="Accept (A)">Accept${item.changes.some((c) => skipped.has(c.id)) ? ' selected' : ''}</button>
      <button type="button" class="btn ghost sm${modifying ? ' active' : ''}" data-fx-rv-modify-toggle="${esc(id)}" title="Modify (M): edit the proposed values">Modify</button>
      ${deferSelect(id)}
      <button type="button" class="btn ghost sm" data-fx-rv-reject-open="${esc(id)}" title="Reject (R)">Reject</button>
      <details class="fx-rv-more"><summary class="btn ghost sm" title="More">⋯</summary>
        <button type="button" class="btn ghost sm" data-fx-rv-manual="${esc(id)}" title="Settle it at the table; nothing is applied">Resolve manually</button>
        <button type="button" class="btn ghost sm" data-fx-rv-hook="${esc(id)}" title="Don't apply it, keep it as a Hook">Convert to hook</button>
      </details>
    </div>
    ${item.critical ? '<div class="small fx-critical-note">Critical: always your call, never part of Accept all.</div>' : ''}
    ${rejectForm}
    ${conflicts}
    <details class="fx-run-more"><summary class="small">Why · Changes (${item.changes.filter((c) => c.text !== 'Journal entry written').length})${item.hooks.length ? ` · Hooks (${item.hooks.length})` : ''}</summary>
      ${x.intent ? `<div class="small"><b>Intent:</b> ${esc(x.intent)}${x.risk ? ` · <b>Risk:</b> ${esc(x.risk)}` : ''}${x.failure ? ` · <b>Could fail:</b> ${esc(x.failure)}` : ''}</div>` : ''}
      ${(x.why || []).length ? `<div class="small"><b>Chosen because:</b> ${esc(x.why.join(' · '))}</div>` : ''}
      ${(x.factors || []).length ? `<div class="small"><b>Resolution:</b> ${esc(x.factors.join(' · '))}</div>` : ''}
      ${(x.impactWhy || []).length ? `<div class="small"><b>Impact raised because:</b> ${esc(x.impactWhy.join(' · '))}</div>` : ''}
      <ul class="fx-chain fx-rv-changes">${item.changes.map(changeRow).join('')}</ul>
      ${item.hooks.length ? `<div class="small"><b>Hooks:</b> ${item.hooks.map((h) => `${esc(h.type)}: ${esc(h.summary)}`).join(' · ')}</div>` : ''}
      <div class="small dim">Provenance: Faction Turn ${esc(String(item.turn))}${item.actorIds.length ? ` · ${esc(reviewActorName(doc, item))}` : ''}${item.band ? ` · ${esc((bandDef(item.band) || {}).label || item.band)}` : ''}</div>
    </details>
  </div>`;
}

function reviewHtml(doc, ui) {
  const sub = ui.reviewTab === 'briefs' ? 'briefs' : 'needs';
  const items = reviewQueue(doc);
  const later = deferredReviews(doc);
  const briefs = reviewBriefs(doc);
  const bulk = items.filter((i) => !i.critical && !i.conflicted).length;
  const head = `<div class="fx-rv-tabs" role="tablist">
      <button type="button" role="tab" class="fx-tab${sub === 'needs' ? ' active' : ''}" aria-selected="${sub === 'needs'}" data-fx-rv-tab="needs">Needs decision (${items.length})</button>
      <button type="button" role="tab" class="fx-tab${sub === 'briefs' ? ' active' : ''}" aria-selected="${sub === 'briefs'}" data-fx-rv-tab="briefs">Briefs (${briefs.briefs.length + (briefs.routine.length ? 1 : 0)})</button>
    </div>`;
  if (sub === 'briefs') {
    const routine = briefs.routine.length ? `<div class="fx-row small">· ${briefs.routine.length} routine move${briefs.routine.length === 1 ? '' : 's'} applied${briefs.auto ? ' automatically' : ''}: <span class="dim">${esc(briefs.routine.map((e) => e.title).join(' · '))}</span></div>` : '';
    return `${head}${briefs.runId ? `<p class="dim small">What Faction Turn ${esc(String(briefs.turn))} applied without asking. Undo any of it here or in History.</p>` : ''}
      ${briefs.briefs.map((e) => `<div class="fx-row small">${impactChip(e.impact)} ${esc(e.title)} ${e.status === 'applied' ? `<button type="button" class="btn ghost sm" data-fx-undo-event="${esc(e.id)}">Undo</button>` : `<span class="chip sm">${esc(e.status)}</span>`}</div>`).join('')}
      ${routine || (briefs.briefs.length ? '' : '<p class="dim small">Nothing was applied without asking.</p>')}`;
  }
  return `${head}
    ${helpTip(`Only <b>Accept</b> changes your campaign. Shortcuts with a card focused: A accept, M modify, R reject, D defer.`)}
    ${items.map((i) => decisionCard(doc, i, ui)).join('') || '<p class="dim small">Nothing needs a decision.</p>'}
    ${bulk > 1 ? `<div class="action-bar"><button type="button" class="btn ghost sm" data-fx-rv-accept-all title="Accept every item except critical ones and ones changed since proposed">Accept all ${bulk} (not critical)</button></div>` : ''}
    ${later.length ? `<details class="fx-rv-later"><summary class="small">Deferred (${later.length})</summary>${later.map((i) => `<div class="small">${impactChip(i.impact)} ${esc(i.title)} <span class="dim">· ${esc(deferredText(i.deferred))}</span></div>`).join('')}</details>` : ''}`;
}

// --------------------------------------------------------------------------
// Overview (static sections in F1).

function overviewHtml(doc, ui = {}) {
  const factions = listMovingFactions(doc);
  if (!factions.length) {
    return `<div class="fx-empty">
      <p><b>No factions yet.</b> Factions are the powers that move while the party is busy elsewhere.</p>
      <div class="action-bar">
        <button type="button" class="btn primary sm" data-fx-generate-trio>${uiIcon('dices')} Generate a starting trio</button>
        <button type="button" class="btn ghost sm" data-fx-generate-one>${uiIcon('dices')} Generate one faction</button>
        <button type="button" class="btn ghost sm" data-fx-new>${uiIcon('plus')} New faction</button>
      </div>
      ${helpTip(`A trio is three factions whose goals collide, so the status quo is already under strain. Everything generated is editable.`)}
    </div>`;
  }
  const conflicts = listEntities(doc, ['faction-conflict']).filter((c) => c.conflictStatus !== 'resolved')
    .sort((a, b) => (b.stage || 1) - (a.stage || 1));
  const plans = factionsState(doc).objectives.filter((o) => o.status === 'active').map((o) => {
    const full = factionObjectives(doc, o.factionId).find((x) => x.id === o.id);
    return full;
  }).filter(Boolean).sort((a, b) => ((b.thread && b.thread.filled / b.thread.segments) || 0) - ((a.thread && a.thread.filled / a.thread.segments) || 0));
  const byStance = factions.filter((f) => !isPartyFaction(f)).map((f) => ({ f, v: standing(doc, f.id, 'party').value })).sort((a, b) => a.v - b.v);
  const recent = factionEventList(doc, { includeUndone: false }).slice(0, 4)
    .map((e) => `<div class="fx-row dim small">• T${e.turn} ${esc(e.title)}</div>`);
  const classic = (Array.isArray(doc.factionEvents) ? doc.factionEvents : []).slice(-Math.max(0, 4 - recent.length)).reverse()
    .map((e) => `<div class="fx-row dim small">• ${esc(e.factionName || 'A faction')}: ${esc(strip(e.narrative || e.action || '').slice(0, 90))}</div>`);
  const events = [...recent, ...classic];
  const section = (title, body) => `<section class="fx-ov-section"><h4>${title}</h4>${body}</section>`;
  const due = factionTurnDue(doc);
  const preview = previewRun(doc);
  const likely = preview ? [] : likelyNext(doc, 3);
  const needs = reviewQueue(doc);
  const hooks = hookList(doc);
  return `
    <div class="fx-ov-head"><span class="dim small">Faction turn ${currentFactionTurn(doc)}</span>
      <span class="fx-ov-actions">${factionTurnButton(doc)}<button type="button" class="btn ghost sm" data-fx-generate-one>${uiIcon('dices')} Generate</button><button type="button" class="btn ghost sm" data-fx-new>${uiIcon('plus')} New</button></span></div>
    ${digestHtml(doc, ui)}
    ${due.reason ? `<div class="fx-due small${due.due ? ' due' : ''}">${due.due ? '◆ Faction Turn due' : '○'} · ${esc(due.reason)}</div>` : ''}
    ${hooks.length ? section(`New opportunities (${hooks.length})`, hooks.slice(0, 3).map((h) => `<div class="fx-row small">${uiIcon('star')} <span class="chip sm">${esc(hookTypeLabel(h.type))}</span> ${esc(h.summary)} ${promoteSelect(h.id)}</div>`).join('')
      + (hooks.length > 3 ? `<button type="button" class="btn ghost sm" data-fx-tab="hooks">All Hooks (${hooks.length})</button>` : '')) : ''}
    ${needs.length ? section(`Needs you (${needs.length})`, needs.slice(0, 5).map((i) => `<div class="fx-row small fx-needs">${impactChip(i.impact)} ${esc(i.title)}${i.conflicted ? ' <span class="chip sm">changed since proposed</span>' : ''}
      <button type="button" class="btn ghost sm" data-fx-tab="review">${esc(verb('review'))}</button></div>`).join('')) : ''}
    ${likely.length ? section('Likely next', likely.map((a) => `<div class="fx-row small idea">${ideaMark()} ${impactChip(a.impact)} <button type="button" class="entity-chip" data-entity-peek="${esc(a.factionId)}">${esc((getEntity(doc, a.factionId) || {}).name || 'A faction')}</button> ${esc(a.label)}
      <div class="dim small">because: ${esc(a.reasons.slice(0, 3).join(' · ') || 'it has a plan')}</div></div>`).join('')) : ''}
    ${brewing(doc, 3, 4).length ? section('Brewing', brewing(doc, 3, 4).map((t) => brewingRow(doc, t)).join('')) : ''}
    ${conflicts.length ? section('Escalating', conflicts.slice(0, 4).map((c) => `<div class="fx-row">${uiIcon('swords')} <button type="button" class="entity-chip" data-entity-peek="${esc(c.id)}">${esc(c.name || 'Unnamed conflict')}</button>
      <span class="dim small">${esc((CONFLICT_STAGES[(c.stage || 1) - 1] || {}).label || '')} (${c.stage || 1}/${CONFLICT_MAX_STAGE})</span></div>`).join('')) : ''}
    ${plans.length ? section('Plans in motion', plans.slice(0, 5).map((o) => `<div class="fx-row">
      <button type="button" class="entity-chip" data-entity-peek="${esc(o.factionId)}">${esc((getEntity(doc, o.factionId) || {}).name || 'Unnamed')}</button>
      <span>${esc(o.title)}</span> <span class="dim small">${esc(progressText(o.thread))}</span>
      ${o.thread ? `<button type="button" class="btn ghost sm" data-fx-advance-project="${esc(o.thread.id)}" title="Advance: fill the next segment and reveal its Sign">${esc(verb('advance'))}</button>` : ''}
      ${currentSign(o.thread) ? `<div class="dim small fx-sign">Sign: ${esc(currentSign(o.thread))}</div>` : ''}</div>`).join('')) : ''}
    ${section('Standing with the party', byStance.map(({ f }) => standingRow(doc, f)).join(''))}
    ${events.length ? section('Recent events', events.join('')) : ''}`;
}

// --------------------------------------------------------------------------
// Directory.

function directoryFilters(doc, ui) {
  const filt = ui.factionsFilter || {};
  const all = listEntities(doc, ['faction']);
  const types = [...new Set(all.map((f) => factionProfile(f).factionType).filter(Boolean))].sort();
  const locIds = [...new Set(all.flatMap((f) => (f.relationships || []).map((r) => r.to)))];
  const locs = locIds.map((id) => getEntity(doc, id)).filter((e) => e && e.type === 'location').sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const conflicts = listEntities(doc, ['faction-conflict']);
  const sel = (key, label, opts) => (opts.length ? `<select data-fx-filter="${key}" aria-label="${esc(label)}"><option value="">${esc(label)}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(filt[key] || '') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : '');
  const active = Object.values(filt).some(Boolean);
  return `<div class="fx-filters">
    ${sel('type', 'Any type', types.map((t) => [t, t]))}
    ${sel('stance', 'Any stance', FACTION_FILTERS.stance.map((o) => [o.id, o.label]))}
    ${sel('status', 'Any status', FACTION_FILTERS.status.map((o) => [o.id, o.label]))}
    ${sel('objective', 'Any plan', FACTION_FILTERS.objective.map((o) => [o.id, o.label]))}
    ${sel('locationId', 'Any location', locs.map((l) => [l.id, l.name || 'Unnamed']))}
    ${sel('conflictId', 'Any Conflict', conflicts.map((c) => [c.id, c.name || 'Unnamed']))}
    ${sel('activity', 'Any activity', FACTION_FILTERS.activity.map((o) => [o.id, o.label]))}
    ${active ? '<button type="button" class="btn ghost sm" data-fx-filter-clear>Clear filters</button>' : ''}
  </div>`;
}

function directoryHtml(doc, ui) {
  const factions = filterFactions(doc, { ...(ui.factionsFilter || {}), q: ui.factionsSearch || '' });
  const cards = factions.map((f) => {
    const p = factionProfile(f);
    const obj = factionObjectives(doc, f.id).find((o) => o.status === 'active');
    return `<div class="fx-card">
      <div class="fx-card-head">${factionCrest(doc, f)}<button type="button" class="fx-card-name" data-fx-detail="${esc(f.id)}">${esc(f.name || 'Unnamed faction')}</button>${isPartyFaction(f) ? '<span class="fx-card-standing dim small">The players</span>' : `<span class="fx-card-standing">${stanceBadge(doc, f.id, 'party')}${standingBar(standing(doc, f.id, 'party').value, STANCE_MIN, STANCE_MAX)}</span>`}</div>
      <div class="dim small">${esc([p.factionType, p.drive && `Drive: ${p.drive}`, p.motivation].filter(Boolean).join(' · ') || 'No profile yet')}</div>
      ${obj ? `<div class="small">${esc(obj.title)} <span class="dim">${esc(progressText(obj.thread))}</span></div>` : ''}
      ${p.muted || p.paused || p.excluded || p.modeOverride ? `<div class="dim small">${[p.muted && 'muted', p.paused && 'paused', p.excluded && 'excluded', p.modeOverride && `${(FACTION_MODES.find((m) => m.id === p.modeOverride) || {}).label} mode`].filter(Boolean).join(' · ')}</div>` : ''}
      ${lifeNote(doc, p)}
    </div>`;
  }).join('');
  return `<div class="fx-dir-head"><input type="search" class="fx-search" data-fx-search value="${esc(ui.factionsSearch || '')}" placeholder="Search factions…" aria-label="Search factions">
    <button type="button" class="btn ghost sm" data-fx-new>${uiIcon('plus')} New</button><button type="button" class="btn ghost sm" data-fx-generate-one>${uiIcon('dices')}</button></div>
    ${directoryFilters(doc, ui)}
    <div class="fx-cards">${cards || '<p class="empty-state">No factions match.</p>'}</div>`;
}

// --------------------------------------------------------------------------
// The web: a directional matrix (row regards column), a list on a phone.

function breakdownHtml(doc, fromId, toId) {
  const a = getEntity(doc, fromId);
  const toName = toId === 'party' ? 'the party' : ((getEntity(doc, toId) || {}).name || 'Unnamed');
  const blocks = ['stance', 'trust'].map((field) => {
    const bd = standingBreakdown(doc, fromId, toId, field);
    const shown = field === 'stance' ? stanceLabel(bd.value).text : `${bd.value > 0 ? '+' : ''}${bd.value}`;
    const lines = bd.lines.map((l) => `<li><span class="fx-bd-delta">${l.total > 0 ? '+' : ''}${l.total}</span> ${esc(l.reason)}${l.count > 1 ? ` <span class="dim">×${l.count}</span>` : ''}
      <span class="dim small">${l.decay !== 'none' ? `fades ${esc(l.decay)}` : ''}${Number.isFinite(l.newestAge) && l.newestAge > 0 ? ` · ${l.newestAge} turn${l.newestAge === 1 ? '' : 's'} ago` : ''}</span></li>`).join('');
    const range = field === 'stance' ? STANCE_LEVELS.map((s) => s.n) : Array.from({ length: TRUST_MAX - TRUST_MIN + 1 }, (_, i) => TRUST_MIN + i);
    return `<div class="fx-bd-block">
      <div class="fx-bd-head"><b>${field === 'stance' ? 'Stance' : 'Trust'}</b> ${esc(shown)}${bd.pinned ? ` <span class="dim small">(pinned; the Ledger says ${bd.derived > 0 ? '+' : ''}${bd.derived})</span>` : ''}</div>
      ${lines ? `<ul class="fx-bd-lines">${lines}</ul>` : '<p class="dim small">Nothing recorded yet.</p>'}
      <div class="fx-bd-actions">
        <button type="button" class="btn ghost sm" data-fx-nudge="${esc(fromId)}::${esc(toId)}::${field}::-1" title="Record a −1 change">−1</button>
        <button type="button" class="btn ghost sm" data-fx-nudge="${esc(fromId)}::${esc(toId)}::${field}::1" title="Record a +1 change">+1</button>
        <label class="small">Pin <select data-fx-pin="${esc(fromId)}::${esc(toId)}::${field}">
          <option value="">— not pinned —</option>
          ${range.map((n) => `<option value="${n}" ${bd.pinned && bd.value === n ? 'selected' : ''}>${n > 0 ? '+' : ''}${n}${field === 'stance' ? ` ${esc(stanceLabel(n).label)}` : ''}</option>`).join('')}
        </select></label>
      </div>
    </div>`;
  }).join('');
  return `<div class="fx-breakdown"><div class="fx-bd-title">How <b>${esc((a && a.name) || 'Unnamed')}</b> regards <b>${esc(toName)}</b></div>${blocks}</div>`;
}

function webHtml(doc, ui) {
  const factions = listMovingFactions(doc);
  const partyName = (getEntity(doc, 'party') || {}).name || 'Party';
  const pair = ui.factionsWebPair || '';
  const [pf, pt] = pair.split('::');
  const cell = (a, b) => {
    if (a.id === b.id) return '<td class="fx-web-self" aria-hidden="true">—</td>';
    const st = standing(doc, a.id, b.id);
    const s = stanceLabel(st.value);
    const sel = pf === a.id && pt === b.id;
    return `<td><button type="button" class="fx-web-cell fx-stance-${s.n < 0 ? 'neg' : s.n > 0 ? 'pos' : 'zero'}${sel ? ' selected' : ''}" data-fx-web-pair="${esc(a.id)}::${esc(b.id)}" title="${esc(a.name)} → ${esc(b.name)}: ${esc(s.label)}"><span>${esc(s.glyph)} ${s.n > 0 ? '+' : ''}${s.n}</span>${st.pinned ? uiIcon('pin') : ''}</button></td>`;
  };
  const head = `<tr><th class="dim small">regards →</th>${factions.map((f) => `<th><span class="fx-web-col">${esc(f.name || '?')}</span></th>`).join('')}<th>${esc(partyName)}</th></tr>`;
  const rows = factions.map((a) => `<tr><th><button type="button" class="entity-chip" data-entity-peek="${esc(a.id)}">${esc(a.name || '?')}</button></th>${factions.map((b) => cell(a, b)).join('')}${cell(a, { id: 'party', name: partyName })}</tr>`).join('');
  const list = [];
  for (let i = 0; i < factions.length; i += 1) {
    for (let j = i + 1; j < factions.length; j += 1) {
      const a = factions[i]; const b = factions[j];
      list.push(`<div class="fx-web-pair"><b>${esc(a.name)}</b> ${stanceBadge(doc, a.id, b.id)} → <b>${esc(b.name)}</b>
        <button type="button" class="btn ghost sm" data-fx-web-pair="${esc(a.id)}::${esc(b.id)}">Why</button><br>
        <b>${esc(b.name)}</b> ${stanceBadge(doc, b.id, a.id)} → <b>${esc(a.name)}</b>
        <button type="button" class="btn ghost sm" data-fx-web-pair="${esc(b.id)}::${esc(a.id)}">Why</button></div>`);
    }
  }
  return `${helpTip(`Each row shows how that faction regards each column. Tap a cell for the reasons.`)}
    <div class="fx-web-matrix"><table class="fx-web">${head}${rows}</table></div>
    <div class="fx-web-list">${list.join('')}</div>
    ${pf && pt && getEntity(doc, pf) ? breakdownHtml(doc, pf, pt) : ''}`;
}

// --------------------------------------------------------------------------
// Plans and Conflicts.

function plansHtml(doc) {
  const objs = factionsState(doc).objectives.map((o) => factionObjectives(doc, o.factionId).find((x) => x.id === o.id)).filter(Boolean);
  return objs.map((o) => {
    const f = getEntity(doc, o.factionId);
    const signs = (o.thread && o.thread.signs) || [];
    return `<div class="fx-plan">
      <div class="fx-plan-head"><button type="button" class="entity-chip" data-entity-peek="${esc(o.factionId)}">${esc((f && f.name) || 'Unnamed')}</button> <b>${esc(o.title)}</b>
        <span class="dim small">${esc(o.status)} · ${esc(progressText(o.thread))}</span>
        ${o.thread && !o.thread.done ? `<button type="button" class="btn ghost sm" data-fx-advance-project="${esc(o.thread.id)}">${esc(verb('advance'))}</button>` : ''}</div>
      ${signs.length ? `<ol class="fx-signs">${signs.map((s, i) => `<li class="${i < o.thread.filled ? 'seen' : ''}">${esc(s)}</li>`).join('')}</ol>` : ''}
      ${o.collidesWith ? `<div class="dim small">Collides with ${esc((getEntity(doc, o.collidesWith.factionId) || {}).name || 'another faction')}</div>` : ''}
    </div>`;
  }).join('') || '<p class="dim small">No objectives yet.</p>';
}

// --------------------------------------------------------------------------
// Conflicts (F5): Brewing tension, the ladder, pressure, moves and asks.

function lifeNote(doc, p) {
  if (p.lifeStatus === 'fallen') return `<div class="small fx-life">${uiIcon('skull')} Fallen: takes no turns; its history is kept</div>`;
  if (p.lifeStatus === 'merged') return `<div class="small fx-life">⇥ Merged into ${esc((getEntity(doc, p.mergedIntoId) || {}).name || 'another faction')}</div>`;
  if (p.splinterOfId) return `<div class="dim small">Splinter of ${esc((getEntity(doc, p.splinterOfId) || {}).name || 'another faction')}</div>`;
  return '';
}

function brewing(doc, n, min) {
  return tensionPairs(doc, { min }).filter((t) => !t.hasConflict && !t.suppressed).slice(0, n);
}

function brewingRow(doc, t) {
  const name = (id) => (getEntity(doc, id) || {}).name || 'A faction';
  const hot = t.score >= TENSION_PROPOSE_AT;
  return `<div class="fx-row small fx-brew">
    <b>${esc(name(t.aId))} ⇄ ${esc(name(t.bId))}</b>
    <span class="fx-tension${hot ? ' hot' : ''}" title="Tension ${t.score} of ${TENSION_MAX}">${hot ? '◆' : '◇'} tension ${esc(String(t.score))}/${TENSION_MAX}</span>
    ${t.pending ? '<span class="chip sm">proposed, in Review</span>' : `<button type="button" class="btn ghost sm" data-fx-conflict-open="${esc(t.aId)}::${esc(t.bId)}" title="Open a Conflict between them now">${uiIcon('swords')} Open a Conflict</button>`}
    <div class="dim small">${esc(t.reasons.map((r) => r.text).join(' · '))}</div>
  </div>`;
}

function pressureClock(doc, c) {
  const t = conflictPressureTrack(doc, c.id);
  const filled = t ? t.filled : 0; const segs = t ? t.segments : 4;
  return `<div class="fx-pressure small"><span>Pressure</span>
    <span class="fx-pips" aria-label="Pressure ${filled} of ${segs}">${Array.from({ length: segs }, (_, i) => `<span class="${i < filled ? 'on' : ''}"></span>`).join('')}</span>
    <button type="button" class="btn ghost sm" data-fx-pressure="${esc(c.id)}::-1" ${filled ? '' : 'disabled'} aria-label="Ease pressure">${uiIcon('minus')}</button>
    <button type="button" class="btn ghost sm" data-fx-pressure="${esc(c.id)}::1" ${c.conflictStatus === 'active' ? '' : 'disabled'} aria-label="Raise pressure" title="When the clock fills, the next stage is proposed in Review">${uiIcon('plus')}</button></div>`;
}

function askRows(doc, c) {
  const name = (id) => (getEntity(doc, id) || {}).name || 'A faction';
  const asks = conflictAsks(doc, c.id);
  if (!asks.length) return '';
  const taken = asks.some((a) => a.status === 'accepted' || a.status === 'settled' || a.status === 'failed');
  return `<div class="fx-asks"><div class="dim small">Asks of the party</div>${asks.map((a) => {
    let ctl = `<span class="chip sm">${esc(a.status)}</span>`;
    if (a.status === 'offered' && !taken) ctl = `<button type="button" class="btn ghost sm" data-fx-ask="${esc(a.id)}::accept" title="Take this side: +1 with them, −1 with the other once it settles">Take this side</button><button type="button" class="btn ghost sm" data-fx-ask="${esc(a.id)}::decline">Decline</button>`;
    if (a.status === 'accepted') ctl = `<span class="dim">pending: ${a.pending.map((p) => `${p.delta > 0 ? '+' : ''}${p.delta} ${esc(name(p.fromId))}`).join(', ')}</span>
      <button type="button" class="btn ghost sm" data-fx-ask-settle="${esc(a.id)}::settled">Came through</button><button type="button" class="btn ghost sm" data-fx-ask-settle="${esc(a.id)}::failed">Fell short</button>`;
    return `<div class="fx-row small">${esc(name(a.factionId))} asks for help against ${esc(a.againstIds.map(name).join(', '))} ${ctl}</div>`;
  }).join('')}</div>`;
}

function conflictCard(doc, c) {
  const stage = c.stage || 1;
  const sides = (c.sides || []).map((sd) => getEntity(doc, sd.factionId)).filter(Boolean);
  const parent = c.parentConflictId ? getEntity(doc, c.parentConflictId) : null;
  const moves = CONFLICT_MOVES.filter((m) => m.id !== 'resolve' && conflictMoveResult(c, m.id));
  const canResolve = !!conflictMoveResult(c, 'resolve');
  return `<div class="fx-card fx-conflict-card">
    <div class="fx-card-head"><button type="button" class="fx-card-name" data-entity-peek="${esc(c.id)}">${esc(c.name || 'Unnamed conflict')}</button>
      <span class="dim small">${esc((CONFLICT_STAGES[stage - 1] || {}).label || '')} (${stage}/${CONFLICT_MAX_STAGE}) · ${esc(c.conflictStatus || 'active')}${c.resolutionPath ? ` · ${esc((CONFLICT_RESOLUTION_PATHS.find((p) => p.id === c.resolutionPath) || {}).label || '')}` : ''}</span></div>
    ${parent ? `<div class="dim small">Branch of <button type="button" class="entity-chip" data-entity-peek="${esc(parent.id)}">${esc(parent.name || 'a Conflict')}</button></div>` : ''}
    <div class="fx-ladder-mini" aria-label="Stage ${stage} of ${CONFLICT_MAX_STAGE}">${CONFLICT_STAGES.map((s) => `<span class="${s.n <= stage ? 'on' : ''}" title="${s.n}. ${esc(s.label)}"></span>`).join('')}</div>
    ${c.conflictStatus === 'resolved' ? '' : pressureClock(doc, c)}
    ${c.stakes ? `<div class="small">Stakes: ${esc(c.stakes)}</div>` : ''}
    ${sides.length ? `<div class="entity-chips">${sides.map((f) => factionStanceChip(doc, f)).join('')}</div>` : ''}
    ${askRows(doc, c)}
    <div class="action-bar fx-conflict-moves">
      ${moves.map((m) => `<button type="button" class="btn ghost sm" data-fx-conflict-move="${esc(c.id)}::${m.id}" title="${esc(m.help)}">${esc(m.label)}</button>`).join('')}
      ${canResolve ? `<select data-fx-conflict-resolve="${esc(c.id)}" aria-label="Resolve"><option value="">Resolve ▾</option>${CONFLICT_RESOLUTION_PATHS.map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</select>` : ''}
      ${c.conflictStatus !== 'resolved' && sides.length >= 2 ? `<button type="button" class="btn ghost sm" data-fx-conflict-branch="${esc(c.id)}" title="Open a related Conflict: a new front">Branch</button>` : ''}
    </div>
  </div>`;
}

function conflictsHtml(doc) {
  const all = listEntities(doc, ['faction-conflict']);
  const live = all.filter((c) => c.conflictStatus !== 'resolved').sort((a, b) => (b.stage || 1) - (a.stage || 1));
  const done = all.filter((c) => c.conflictStatus === 'resolved');
  const brew = brewing(doc, 6, 3);
  return `${helpTip(`Every move is recorded in History and can be undone. A full pressure clock proposes the next stage; tension of ${TENSION_PROPOSE_AT} or more lets a Faction Turn propose a new Conflict. Both wait in Review.`)}
    ${live.map((c) => conflictCard(doc, c)).join('') || '<p class="dim small">No active Conflicts.</p>'}
    ${brew.length ? `<section class="fx-ov-section"><h4>Brewing</h4>${brew.map((t) => brewingRow(doc, t)).join('')}</section>` : ''}
    ${done.length ? `<details class="fx-run-idle"><summary class="small">Resolved (${done.length})</summary>${done.map((c) => conflictCard(doc, c)).join('')}</details>` : ''}`;
}

// --------------------------------------------------------------------------
// Playable content (F6): the digest, Hooks and their promotion, territory.

const chipFor = (doc, id) => { const e = getEntity(doc, id); return e ? `<button type="button" class="entity-chip" data-entity-peek="${esc(id)}">${esc(e.name || 'Unnamed')}</button>` : ''; };

/** "While you were away" and the session-start roll, at the top of the
 *  Overview. It only shows; nothing runs until the GM acts. */
function digestHtml(doc, ui = {}) {
  const d = awayDigest(doc);
  const roll = sessionRollDue(doc);
  if (!d.show && !roll) return '';
  // F8: ✨ Retell this digest (off by default): only a prompt to copy.
  const retellOn = d.show && factionSettings(doc).retell;
  const prompt = retellOn && ui.factionsRetellOpen ? retellDigestPrompt(doc) : '';
  const retell = retellOn ? `<button type="button" class="btn ghost sm" data-fx-retell title="Write this news as a prompt you can copy into an AI tool of your own. GMAtlas sends nothing anywhere.">${uiIcon('wand-sparkles')} Retell</button>` : '';
  const retellBox = prompt ? `<div class="fx-retell"><p class="dim small">Copy this into an AI tool of your own for an in-world retelling. GMAtlas sends nothing and changes nothing; the facts above stay as they are.</p>
      <textarea class="fx-retell-text" readonly rows="8" data-fx-retell-text aria-label="Retell prompt">${esc(prompt)}</textarea>
      <div class="action-bar"><button type="button" class="btn primary sm" data-fx-retell-copy>Copy</button><button type="button" class="btn ghost sm" data-fx-retell>Close</button></div></div>` : '';
  const lines = [];
  if (d.eventCount) lines.push(`${d.eventCount} faction event${d.eventCount === 1 ? '' : 's'}${d.since ? ' since you last looked' : ''}: ${d.events.slice(0, 3).map((e) => esc(e.title)).join(' · ')}${d.eventCount > 3 ? ' …' : ''}`);
  if (d.pending) lines.push(`${d.pending} decision${d.pending === 1 ? '' : 's'} waiting in Review${d.deferredDue ? ` (${d.deferredDue} back from Defer)` : ''} <button type="button" class="btn ghost sm" data-fx-tab="review">Review</button>`);
  if (d.hookCount) lines.push(`${d.hookCount} open Hook${d.hookCount === 1 ? '' : 's'} to bring into play <button type="button" class="btn ghost sm" data-fx-tab="hooks">Hooks</button>`);
  for (const k of d.hot) lines.push(`${uiIcon('swords')} ${chipFor(doc, k.id)} is close to escalating (pressure ${k.filled}/${k.segments})`);
  for (const p of d.near) lines.push(`${chipFor(doc, p.factionId)} is one step from “${esc(p.title)}” (${p.filled}/${p.segments})`);
  return `<section class="fx-digest" aria-label="While you were away">
    <div class="fx-digest-head"><b>While you were away</b>${retell}${d.show ? '<button type="button" class="btn ghost sm" data-fx-digest-dismiss title="Hide until something new happens on a later day">Dismiss</button>' : ''}</div>
    ${d.show ? lines.map((l) => `<div class="fx-row small">• ${l}</div>`).join('') : ''}
    ${retellBox}
    ${roll ? `<div class="fx-row small fx-roll-offer">${uiIcon('dices')} Session-start roll: a d6 for each faction whose standing with the party isn’t 0; a 6 surfaces a Hook.
      <button type="button" class="btn primary sm" data-fx-session-roll>Roll</button><button type="button" class="btn ghost sm" data-fx-session-skip>Not today</button></div>` : ''}
  </section>`;
}

/** The Promote ▾ select for an open Hook. */
function promoteSelect(hookId) {
  return `<select class="fx-promote" data-fx-hook-promote="${esc(hookId)}" aria-label="Promote this Hook"><option value="">Promote to…</option>${HOOK_PROMOTIONS.map((p) => `<option value="${p.id}" title="${esc(p.help)}">${esc(p.label)}</option>`).join('')}</select>`;
}

function hookCard(doc, h, ui) {
  const ctx = hookContext(doc, h.id);
  const roll = ui.factionsOracleRoll && ui.factionsOracleRoll.hookId === h.id ? ui.factionsOracleRoll : null;
  const claim = (ui.factionsHookClaim && ui.factionsHookClaim[h.id]) || '';
  const open = h.status === 'open';
  const where = ctx.locationId ? ` · at ${chipFor(doc, ctx.locationId)}` : '';
  const sugg = open ? hookOracleSuggestions(doc, h.id) : [];
  const promoted = h.promotedTo ? (() => {
    const p = HOOK_PROMOTIONS.find((x) => x.id === h.promotedTo.kind);
    const ent = getEntity(doc, h.promotedTo.id);
    return `<div class="small">→ Promoted to ${esc(p ? p.label.toLowerCase() : h.promotedTo.kind)}${ent ? `: ${chipFor(doc, ent.id)}${ent.type === 'conflict' ? ` <button type="button" class="btn ghost sm" data-encounter-to-composer="${esc(ent.id)}">Open in Composer</button>` : ''}` : ''}</div>`;
  })() : '';
  return `<div class="fx-hook fx-hook-${esc(h.urgency)}${open ? '' : ' fx-hook-closed'}">
    <div class="fx-hook-head"><span class="chip sm">${esc(hookTypeLabel(h.type))}</span> <b>${esc(h.summary)}</b>
      <span class="dim small">${esc(h.urgency === 'urgent' ? `${uiIcon('triangle-alert')} urgent` : h.urgency)}${open ? '' : ` · ${esc(h.status)}`}</span></div>
    <div class="dim small">${h.eventTitle ? `From: ${esc(h.eventTitle)}` : 'From the GM'}${where}</div>
    <details class="fx-run-more"><summary class="small">What it passes on</summary>
      ${ctx.patronId ? `<div class="small"><b>Patron:</b> ${chipFor(doc, ctx.patronId)}${ctx.patronNpcId ? ` (face: ${chipFor(doc, ctx.patronNpcId)})` : ''}</div>` : ''}
      ${ctx.opposedId ? `<div class="small"><b>Against:</b> ${chipFor(doc, ctx.opposedId)}${ctx.opposedNpcId ? ` (face: ${chipFor(doc, ctx.opposedNpcId)})` : ''}</div>` : ''}
      ${ctx.why.length ? `<div class="small"><b>Why now:</b> ${esc(ctx.why.join('. '))}</div>` : ''}
      ${ctx.reward ? `<div class="small"><b>Reward:</b> ${esc(ctx.reward)}</div>` : ''}
      <div class="small"><b>If it fails:</b> ${esc(ctx.failure)}</div>
      <div class="small"><b>Deadline:</b> ${ctx.deadlineDays} days</div>
    </details>
    ${ctx.oracles.length ? `<ul class="fx-chain">${ctx.oracles.map((r) => `<li class="small">${uiIcon('sparkle')} ${esc(r.question)} <b>${esc(r.result)}</b> <button type="button" class="icon-btn" data-fx-hook-oracle-forget="${esc(r.id)}" title="Forget this answer">${uiIcon('x')}</button></li>`).join('')}</ul>` : ''}
    ${roll ? `<div class="fx-oracle-roll small">${uiIcon('sparkle')} ${esc(roll.question)} <b>${esc(roll.result)}</b>
      <button type="button" class="btn primary sm" data-fx-hook-oracle-keep="${esc(h.id)}">Keep</button>
      <button type="button" class="btn ghost sm" data-fx-hook-oracle="${esc(h.id)}::${esc(roll.oracleId)}">Roll again</button>
      <button type="button" class="btn ghost sm" data-fx-hook-oracle-drop>Discard</button></div>` : ''}
    ${sugg.length ? `<div class="action-bar fx-oracle-asks"><span class="dim small">Ask the oracle:</span>${sugg.map((s) => `<button type="button" class="chip sm" data-fx-hook-oracle="${esc(h.id)}::${esc(s.id)}">${esc(s.question)}</button>`).join('')}</div>` : ''}
    ${promoted}
    ${open ? `<div class="action-bar">${promoteSelect(h.id)}
      <select data-fx-hook-claim="${esc(h.id)}" aria-label="For a rumor or discovery: how true it is" title="For a rumor or discovery: how true it is"><option value="">Claim: default</option>${CLAIM_KINDS.map((k) => `<option value="${k.id}" ${claim === k.id ? 'selected' : ''} title="${esc(k.help)}">${esc(k.label)}</option>`).join('')}</select>
      <button type="button" class="btn ghost sm" data-fx-hook-status="${esc(h.id)}::resolved" title="It played out at the table">Resolved</button>
      <button type="button" class="btn ghost sm" data-fx-hook-status="${esc(h.id)}::dismissed" title="Not using it">Dismiss</button></div>`
    : (h.status === 'dismissed' || h.status === 'resolved' ? `<button type="button" class="btn ghost sm" data-fx-hook-status="${esc(h.id)}::open">Reopen</button>` : '')}
  </div>`;
}

function hooksHtml(doc, ui) {
  const filt = ui.factionsHookFilter || {};
  const status = filt.status === undefined ? 'open' : filt.status;
  const list = hookList(doc, { status, type: filt.type || '', factionId: filt.factionId || '' });
  const factions = listEntities(doc, ['faction']);
  const sel = (key, opts, val) => `<select data-fx-hook-filter="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(val) === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="fx-filters">
      ${sel('status', [['open', 'Open'], ['promoted', 'Promoted'], ['resolved', 'Resolved'], ['dismissed', 'Dismissed'], ['', 'Any status']], status)}
      ${sel('type', [['', 'Any type'], ...['mission', 'encounter', 'rumor', 'discovery', 'complication', 'open-thread'].map((t) => [t, hookTypeLabel(t)])], filt.type || '')}
      ${sel('factionId', [['', 'Any faction'], ...factions.map((f) => [f.id, f.name || 'Unnamed'])], filt.factionId || '')}
    </div>
    ${helpTip(`A Hook is what a faction event offers the table. Promote it into play: a Mission, an Encounter (opened in the Composer), a rumor or discovery, or an open thread. Each promotion is undoable from History.`)}
    ${list.map((h) => hookCard(doc, h, ui)).join('') || '<p class="dim small">No Hooks here. Faction Turns, Conflicts and the session-start roll surface them.</p>'}`;
}

function holdSelect(attr, value, withEmpty) {
  return `<select ${attr} aria-label="How firmly it holds">${withEmpty ? '<option value="">Hold: —</option>' : ''}${TERRITORY_HOLDS.map((h) => `<option value="${h.id}" ${value === h.id ? 'selected' : ''}>${esc(h.label)}</option>`).join('')}</select>`;
}
function edgeSelect(attr, value) {
  return `<select ${attr} aria-label="Territory edge">${TERRITORY_EDGE_TYPES.map((t) => `<option value="${t.id}" ${value === t.id ? 'selected' : ''} title="${esc(t.help)}">${esc(t.label)}</option>`).join('')}</select>`;
}

/** A Location's state bands, as selects (editable) or as text. */
export function locationStateHtml(doc, loc, { editable = true } = {}) {
  const st = (loc && loc.locationState) || {};
  if (!editable) {
    const set = LOCATION_STATE_KEYS.filter((k) => Number.isFinite(Number(st[k.key])) && st[k.key] !== '' && st[k.key] !== null && st[k.key] !== undefined);
    return set.length ? `<div class="fx-locstate small">${set.map((k) => `<span class="fx-locstate-item"><b>${esc(k.label)}</b> ${esc(locationStateText(k.key, Number(st[k.key])))}</span>`).join('')}</div>` : '';
  }
  return `<div class="fx-bands">${LOCATION_STATE_KEYS.map((k) => `<label class="fx-field fx-field-sm" title="${esc(k.low)} … ${esc(k.high)}"><span>${esc(k.label)}</span><select data-fx-locstate="${esc(loc.id)}::${k.key}">
    <option value="">—</option>${LOCATION_STATE_BANDS.map((b) => `<option value="${b.n}" ${Number(st[k.key]) === b.n ? 'selected' : ''}>${esc(locationStateText(k.key, b.n))}</option>`).join('')}</select></label>`).join('')}</div>`;
}

function territoryHtml(doc) {
  const places = placesInPlay(doc);
  const factions = livingFactions(doc);
  const locations = listEntities(doc, ['location']).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  const label = (id) => (TERRITORY_EDGE_TYPES.find((t) => t.id === id) || { label: id }).label;
  const placeCards = places.map((p) => `<div class="fx-place">
      <div class="fx-card-head">${uiIcon('map-pin')} ${chipFor(doc, p.location.id)}${p.contested ? ` <span class="chip sm fx-contested">${uiIcon('swords')} Contested</span>` : ''}</div>
      ${p.edges.map((e) => `<div class="fx-row small">${chipFor(doc, e.factionId)}
        ${edgeSelect(`data-fx-terr-type="${esc(e.factionId)}::${esc(e.locationId)}"`, e.type)}
        ${holdSelect(`data-fx-terr-hold="${esc(e.factionId)}::${esc(e.locationId)}::${esc(e.type)}"`, e.hold, true)}
        <button type="button" class="icon-btn" data-fx-terr-remove="${esc(e.factionId)}::${esc(e.locationId)}" title="${esc(label(e.type))}: give it up (recorded, undoable)">${uiIcon('x')}</button></div>`).join('')}
      <details class="fx-run-more"${Object.values(p.state).some((v) => v != null) ? ' open' : ''}><summary class="small">State of the place</summary>${locationStateHtml(doc, p.location)}</details>
    </div>`).join('');
  const assets = factions.map((f) => ({ f, list: factionHoldings(doc, f.id) })).filter((x) => x.list.length)
    .map((x) => `<div class="fx-row small">${chipFor(doc, x.f.id)}: ${x.list.map((a) => `${chipFor(doc, a.id)} <span class="dim">(${esc(a.kind)}${a.type === 'controls' ? ', controls' : ''})</span>`).join(' ')}</div>`).join('');
  const swn = listEntities(doc, ['faction']).reduce((n, f) => n + (Array.isArray(f.factionAssets) ? f.factionAssets.length : 0), 0);
  return `<section class="fx-ov-section"><h4>Places in play</h4>
      ${placeCards || '<p class="dim small">No territory yet. Give a faction a place below, or let its moves claim one.</p>'}
      <div class="fx-terr-form action-bar" data-fx-terr-form>
        <select data-fx-terr-new="factionId" aria-label="Faction"><option value="">Faction…</option>${factions.map((f) => `<option value="${esc(f.id)}">${esc(f.name || 'Unnamed')}</option>`).join('')}</select>
        ${edgeSelect('data-fx-terr-new="type"', 'controls')}
        <select data-fx-terr-new="locationId" aria-label="Place"><option value="">Place…</option>${locations.map((l) => `<option value="${esc(l.id)}">${esc(l.name || 'Unnamed')}</option>`).join('')}</select>
        ${holdSelect('data-fx-terr-new="hold"', 'permanent', false)}
        <button type="button" class="btn primary sm" data-fx-terr-add>${uiIcon('plus')} Add</button>
      </div>
      ${helpTip(`Control and ownership are different: many factions can claim or contest one place. Each change is recorded and undoable from History.`)}
    </section>
    <section class="fx-ov-section"><h4>Assets</h4>
      ${assets || '<p class="dim small">No faction owns an Asset or Item yet. Link one with Owns from Entities.</p>'}
      ${swn ? `<p class="dim small">${swn} Classic SWN asset${swn === 1 ? '' : 's'} stay under History › Classic SWN.</p>` : ''}
    </section>`;
}

// --------------------------------------------------------------------------
// Faction detail (SRS 4.5's order; the first two sections start open).

const DETAIL_SECTIONS = [
  ['identity', 'Identity'], ['motivation', 'Motivation & Behavior'], ['faces', 'Leadership & Faces'], ['politics', 'Internal politics'], ['objectives', 'Objectives'],
  ['capabilities', 'Capabilities & State'], ['pools', 'Resources'], ['relationships', 'Relationships'], ['territory', 'Territory & Assets'],
  ['memory', 'Memory'], ['knowledge', 'What it knows'], ['history', 'History'], ['hooks', 'Hooks'], ['controls', 'Turn controls'],
];

const PARTY_DETAIL_SECTIONS = new Set(['identity', 'motivation', 'pools', 'relationships']);

function textRow(id, path, label, value, placeholder = '') {
  return `<label class="fx-field"><span>${esc(label)}</span><input type="text" data-fx-profile="${esc(id)}::${path}" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
}

function bandSelect(id, path, label, value, bands, emptyLabel = '—') {
  return `<label class="fx-field fx-field-sm"><span>${esc(label)}</span><select data-fx-profile="${esc(id)}::${path}">
    <option value="">${esc(emptyLabel)}</option>${bands.map((b) => `<option value="${b.n}" ${value === b.n ? 'selected' : ''}>${b.n} ${esc(b.label)}</option>`).join('')}</select></label>`;
}

function detailSectionBody(doc, f, key) {
  const p = factionProfile(f);
  const id = f.id;
  const flavor = factionFlavorFor(doc.settings && doc.settings.genrePack);
  if (key === 'identity') {
    return `${textRow(id, 'factionType', 'Type', p.factionType, 'e.g. Merchant guild')}
      ${textRow(id, 'publicFace', 'Public face', p.publicFace, 'How the world sees it')}
      ${textRow(id, 'hiddenAgenda', 'Hidden agenda', p.hiddenAgenda, 'What it hides (GM only)')}
      ${textRow(id, 'origin', 'Origin', p.origin)}
      <label class="fx-field fx-field-sm"><span>Size</span><select data-fx-profile="${esc(id)}::size"><option value="">—</option>${FACTION_SIZES.map((s) => `<option value="${s.id}" ${p.size === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select></label>
      <label class="fx-field fx-field-sm"><span>Reach</span><select data-fx-profile="${esc(id)}::reach">${(REACH_LEVELS[flavor] || REACH_LEVELS.generic).map((r, i) => `<option value="${i}" ${p.reach === i ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>`;
  }
  if (key === 'motivation') {
    const axes = BEHAVIOR_AXES.map((a) => `<label class="fx-axis"><span class="dim small">${esc(a.low)}</span>
      <input type="range" min="-2" max="2" step="1" value="${p.behavior[a.key]}" data-fx-profile="${esc(id)}::behavior.${a.key}" aria-label="${esc(a.label)}: ${esc(a.low)} to ${esc(a.high)}">
      <span class="dim small">${esc(a.high)}</span><b>${p.behavior[a.key] > 0 ? '+' : ''}${p.behavior[a.key]}</b></label>`).join('');
    const methods = METHODS.map((m) => `<label class="fx-method"><input type="checkbox" data-fx-method="${esc(id)}::${m.id}" ${p.methods.includes(m.id) ? 'checked' : ''}> ${esc(m.label)}</label>`).join('');
    return `${textRow(id, 'motivation', 'Motivation', p.motivation, 'e.g. Wealth')}
      ${textRow(id, 'drive', 'Drive', p.drive, 'One word: Hoard, Purify, Expand…')}
      ${textRow(id, 'ideology', 'Ideology', p.ideology)}
      ${textRow(id, 'fear', 'Fears', p.fear)}
      ${textRow(id, 'interests', 'Interests', p.interests.join(', '), 'Comma-separated')}
      ${textRow(id, 'taboos', 'Taboos', p.taboos.join('; '), 'Semicolon-separated')}
      <div class="fx-sub">Behavior</div><div class="fx-axes">${axes}</div>
      <div class="fx-sub">Preferred methods</div><div class="fx-methods">${methods}</div>`;
  }
  if (key === 'faces') {
    const faces = p.faceIds.map((nid) => getEntity(doc, nid)).filter(Boolean);
    return `${f.leadership ? `<p class="small">${esc(strip(f.leadership))}</p>` : ''}
      <div class="entity-chips">${faces.map((n) => `<span class="fx-face"><button type="button" class="entity-chip" data-entity-peek="${esc(n.id)}">${esc(n.name || 'Unnamed')}</button><button type="button" class="icon-btn" data-fx-face-remove="${esc(id)}::${esc(n.id)}" title="Remove as a face">${uiIcon('x')}</button></span>`).join('')}</div>
      <button type="button" class="btn ghost sm" data-entity-picker-open="fx-face:${esc(id)}">${uiIcon('plus')} add a face</button>`;
  }
  if (key === 'objectives') {
    const objs = factionObjectives(doc, id);
    return objs.map((o) => `<div class="fx-plan"><b>${esc(o.title)}</b> <span class="dim small">${esc(o.status)} · ${esc(progressText(o.thread))}</span>
      ${o.thread && !o.thread.done ? `<button type="button" class="btn ghost sm" data-fx-advance-project="${esc(o.thread.id)}">${esc(verb('advance'))}</button>` : ''}
      ${currentSign(o.thread) ? `<div class="dim small">Sign: ${esc(currentSign(o.thread))}</div>` : ''}</div>`).join('')
      || '<button type="button" class="btn ghost sm" data-fx-objective-add="' + esc(id) + `">${uiIcon('plus')} add an objective</button>`;
  }
  if (key === 'capabilities') {
    return `<div class="fx-bands">${CAPABILITIES.map((c) => bandSelect(id, `capabilities.${c.key}`, c.label, p.capabilities[c.key], CAPABILITY_BANDS)).join('')}</div>
      <div class="fx-sub">State</div><div class="fx-bands">${STATE_KEYS.map((s) => bandSelect(id, `state.${s.key}`, s.label, p.state[s.key], STATE_BANDS)).join('')}</div>
      <label class="fx-field fx-field-sm"><span>Attention on the party (0–9)</span><input type="number" min="0" max="9" data-fx-profile="${esc(id)}::attention" value="${p.attention}"></label>`;
  }
  if (key === 'relationships') {
    const others = listMovingFactions(doc).filter((o) => o.id !== id);
    // The party's own page lists how each faction regards it; it has no
    // standing of its own toward the others, or toward itself.
    if (isPartyFaction(f)) {
      const rows = others.map((o) => `<div class="fx-rel-row">
      <span class="fx-rel-name"><button type="button" class="entity-chip" data-entity-peek="${esc(o.id)}">${esc(o.name || 'Unnamed')}</button></span>
      <span class="small">regards the party: ${stanceBadge(doc, o.id, id)}</span>
      <button type="button" class="btn ghost sm" data-fx-web-pair="${esc(o.id)}::${esc(id)}">Why</button></div>`).join('');
      return `<div class="fx-rel-wrap"><div class="fx-rel-rows">${rows || '<p class="dim small">No other factions yet.</p>'}</div>${localGraphSvg(doc, id)}</div>`;
    }
    const rows = [{ id: 'party', name: 'The party' }, ...others].map((o) => `<div class="fx-rel-row">
      <span class="fx-rel-name">${o.id === 'party' ? '<b>The party</b>' : `<button type="button" class="entity-chip" data-entity-peek="${esc(o.id)}">${esc(o.name || 'Unnamed')}</button>`}</span>
      <span class="small">regards: ${stanceBadge(doc, id, o.id)}</span>
      ${o.id !== 'party' ? `<span class="small dim">is regarded: ${stanceBadge(doc, o.id, id)}</span>` : ''}
      <button type="button" class="btn ghost sm" data-fx-web-pair="${esc(id)}::${esc(o.id)}">Why</button></div>`).join('');
    const pcs = factionSettings(doc).perPcStanding ? `<div class="fx-sub">Toward each character</div>${pcStandingHtml(doc, f)}` : '';
    return `<div class="fx-rel-wrap"><div class="fx-rel-rows">${rows}${pcs}</div>${localGraphSvg(doc, id)}</div>`;
  }
  if (key === 'politics') return politicsHtml(doc, f);
  if (key === 'pools') return poolsHtml(doc, f);
  if (key === 'knowledge') {
    const knows = knowledgeList(doc, { knownBy: id });
    const about = knowledgeList(doc, { aboutId: id }).filter((k) => !knows.includes(k));
    return `${knows.length ? knows.map((k) => knowledgeRow(doc, k)).join('') : '<p class="dim small">It knows nothing on record yet.</p>'}
      ${about.length ? `<div class="fx-sub">Known about it</div>${about.map((k) => knowledgeRow(doc, k)).join('')}` : ''}
      ${knowledgeForm(doc, { knowerId: id })}`;
  }
  if (key === 'territory') {
    const terr = (f.relationships || []).filter((r) => TERRITORY.includes(r.type)).map((r) => ({ r, e: getEntity(doc, r.to) })).filter((x) => x.e);
    const owned = factionHoldings(doc, id);
    return `${terr.length
      ? terr.map(({ r, e }) => `<div class="fx-row"><span class="small">${esc(r.type.replace('_', ' '))}</span> <button type="button" class="entity-chip" data-entity-peek="${esc(e.id)}">${esc(e.name || 'Unnamed')}</button> <span class="dim small">${esc(entityTypeLabel(e.type))}${r.hold ? ` · ${esc(r.hold)}` : ''}</span>
        ${e.type === 'location' ? locationStateHtml(doc, e, { editable: false }) : ''}</div>`).join('')
      : '<p class="dim small">No territory yet. Add it under Assets & Territory, or link a Location from Entities (Controls, Claims, Occupies…).</p>'}
      ${owned.length ? `<div class="fx-sub">Assets</div><div class="entity-chips">${owned.map((a) => chipFor(doc, a.id)).join('')}</div>` : ''}
      <button type="button" class="btn ghost sm" data-fx-tab="territory">Assets & Territory</button>`;
  }
  if (key === 'hooks') {
    const list = hookList(doc, { status: '', factionId: id }).filter((h) => h.status !== 'proposed').slice(0, 8);
    return list.length
      ? list.map((h) => `<div class="fx-row small"><span class="chip sm">${esc(hookTypeLabel(h.type))}</span> ${esc(h.summary)} <span class="dim">· ${esc(h.status)}</span> ${h.status === 'open' ? promoteSelect(h.id) : ''}</div>`).join('')
      : '<p class="dim small">No Hooks yet. Its moves, Conflicts and the session-start roll surface them.</p>';
  }
  if (key === 'memory') {
    return `${p.memories.map((m) => `<div class="fx-row"><span class="small">${esc((MEMORY_KINDS.find((k) => k.id === m.kind) || {}).label || m.kind)}</span> ${esc(m.text)} <span class="dim small">turn ${m.turn}</span>
      <button type="button" class="icon-btn" data-fx-memory-remove="${esc(id)}::${esc(m.id)}" title="Forget">${uiIcon('x')}</button></div>`).join('')}
      <button type="button" class="btn ghost sm" data-fx-memory-add="${esc(id)}">${uiIcon('plus')} add a memory</button>`;
  }
  if (key === 'history') {
    const changes = entityHistory(doc, id).slice(0, 12);
    const log = (Array.isArray(doc.factionEvents) ? doc.factionEvents : []).filter((e) => e.factionId === id).slice(-8).reverse();
    const rows = changes.map((h) => `<div class="fx-row small${h.undone ? ' fx-undone' : ''}"><span class="dim">T${h.turn}</span> ${esc(h.text)} <span class="dim">· ${esc(h.eventTitle)}${h.undo ? ' (undo)' : ''}${h.undone ? ' (undone)' : ''}</span></div>`).join('')
      + log.map((e) => `<div class="fx-row dim small">• ${esc(strip(e.narrative || e.action || '').slice(0, 120))}</div>`).join('');
    return `${rows || '<p class="dim small">Nothing recorded yet.</p>'}
      <div class="action-bar">${quickActionButtons(id)}</div>`;
  }
  if (key === 'controls') {
    const chk = (k, label, hint) => `<label class="fx-method" title="${esc(hint)}"><input type="checkbox" data-fx-flag="${esc(id)}::${k}" ${p[k] ? 'checked' : ''}> ${esc(label)}</label>`;
    return `<label class="fx-field fx-field-sm"><span>On stage</span><select data-fx-profile="${esc(id)}::stage">
        ${[['auto', 'Automatic'], ['on', 'On stage'], ['off', 'Off stage']].map(([v, l]) => `<option value="${v}" ${p.stage === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="fx-field fx-field-sm" title="Overrides the campaign Mode for this faction alone"><span>Its Mode</span><select data-fx-profile="${esc(id)}::modeOverride">
        <option value="" ${!p.modeOverride ? 'selected' : ''}>As the campaign (${esc((FACTION_MODES.find((m) => m.id === factionSettings(doc).mode) || {}).label || '')})</option>
        ${FACTION_MODES.map((m) => `<option value="${m.id}" ${p.modeOverride === m.id ? 'selected' : ''} title="${esc(m.help)}">${esc(m.label)}</option>`).join('')}</select></label>
      <div class="fx-methods">${chk('paused', 'Paused', 'Takes no turns until unpaused; events that name it wait for it')}${chk('excluded', 'Excluded from automatic turns', 'Acts only when you run it by hand')}${chk('muted', 'Muted', 'Acts, but its routine moves stay out of the digest')}</div>
      ${fateControls(doc, f, p)}`;
  }
  return '';
}

/** Collapse, split or merge (F5): each is proposed as a critical decision
 *  in Review, with its ripple bundle listed there before anything changes. */
function fateControls(doc, f, p) {
  if (p.lifeStatus !== 'active') return lifeNote(doc, p);
  const others = livingFactions(doc).filter((o) => o.id !== f.id);
  const help = (id) => esc((FACTION_FATES.find((x) => x.id === id) || {}).help || '');
  return `<div class="fx-fates"><div class="dim small">Fate (each waits in Review as a critical decision)</div>
    <div class="action-bar">
      <button type="button" class="btn ghost sm" data-fx-fate="collapse::${esc(f.id)}" title="${help('collapse')}">${uiIcon('skull')} Collapse…</button>
      <button type="button" class="btn ghost sm" data-fx-fate="split::${esc(f.id)}" title="${help('split')}">⑂ Split…</button>
      ${others.length ? `<select data-fx-fate-merge="${esc(f.id)}" aria-label="Merge into" title="${help('merge')}"><option value="">⇥ Merge into…</option>${others.map((o) => `<option value="${esc(o.id)}">${esc(o.name || 'Unnamed')}</option>`).join('')}</select>` : ''}
    </div></div>`;
}

function detailHtml(doc, f, ui) {
  const open = ui.factionsOpenSections || new Set(['identity', 'motivation']);
  const pair = ui.factionsWebPair || '';
  const [pf, pt] = pair.split('::');
  // The Party faction is the players: only who they are, what drives them,
  // their resources and how others regard them.
  const list = isPartyFaction(f) ? DETAIL_SECTIONS.filter(([key]) => PARTY_DETAIL_SECTIONS.has(key)) : DETAIL_SECTIONS;
  const sections = list.map(([key, label]) => {
    const isOpen = open.has(key);
    let body = isOpen ? detailSectionBody(doc, f, key) : '';
    if (isOpen && key === 'relationships' && pf === f.id && pt) body += breakdownHtml(doc, pf, pt);
    return `<section class="fx-section${isOpen ? ' open' : ''}">
      <button type="button" class="fx-section-head" data-fx-section-toggle="${key}" aria-expanded="${isOpen}">${isOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(label)}</button>
      ${isOpen ? `<div class="fx-section-body">${body}</div>` : ''}
    </section>`;
  }).join('');
  return `<div class="fx-detail-head">
      <button type="button" class="btn ghost sm" data-fx-detail="" title="Back to the list">${uiIcon('arrow-left')} Factions</button>
      <button type="button" class="btn ghost sm" data-open-entity="${esc(f.id)}" title="Open the full record in Entities">Open record</button>
    </div>
    ${identityStrip(doc, f)}
    ${sections}`;
}

// --------------------------------------------------------------------------
// Quick actions, the event history and Record an event (F2).

function quickActionButtons(factionId) {
  return QUICK_ACTIONS.map((q) => `<button type="button" class="chip sm" data-fx-quick="${esc(factionId)}::${q.id}" title="Record that the party ${esc(q.past)} this faction">${iconText(q.glyph)} ${esc(q.label)}</button>`).join('');
}

function recordFormHtml(doc) {
  const factions = listEntities(doc, ['faction']);
  const opt = (v, l) => `<option value="${esc(v)}">${esc(l)}</option>`;
  const deltas = [-2, -1, 0, 1, 2].map((n) => `<option value="${n}" ${n === 0 ? 'selected' : ''}>${n > 0 ? '+' : ''}${n}</option>`).join('');
  return `<div class="fx-record-form" data-fx-rec-form>
    <label class="fx-field"><span>What happened</span><input type="text" data-fx-rec="title" placeholder="e.g. The Guild seizes the river toll"></label>
    <label class="fx-field"><span>Details</span><input type="text" data-fx-rec="summary" placeholder="Optional"></label>
    <label class="fx-field fx-field-sm"><span>Who acted</span><select data-fx-rec="actorId">${opt('', '—')}${factions.map((f) => opt(f.id, f.name || 'Unnamed')).join('')}</select></label>
    <label class="fx-field fx-field-sm"><span>Toward</span><select data-fx-rec="towardId">${opt('', '—')}${factions.map((f) => opt(f.id, f.name || 'Unnamed')).join('')}</select></label>
    <label class="fx-field fx-field-sm"><span>Stance change</span><select data-fx-rec="stanceDelta">${deltas}</select></label>
    <label class="fx-field fx-field-sm"><span>Trust change</span><select data-fx-rec="trustDelta">${deltas}</select></label>
    <label class="fx-field fx-field-sm"><span>Remembered as</span><select data-fx-rec="memoryKind">${opt('', '— no memory —')}${MEMORY_KINDS.map((k) => opt(k.id, k.label)).join('')}</select></label>
    <label class="fx-field fx-field-sm"><span>Significance</span><select data-fx-rec="significance">${EVENT_SIGNIFICANCE.map((s) => opt(s.id, `${s.label}${s.journal ? ' (journal entry)' : ''}`)).join('')}</select></label>
    <label class="fx-field fx-field-sm"><span>Who knows</span><select data-fx-rec="visibility">${opt('gm', 'GM only')}${opt('public', 'Public')}${opt('player', 'Players know')}${opt('secret', 'Secret')}</select></label>
    <div class="action-bar"><button type="button" class="btn primary sm" data-fx-rec-submit>Record event</button><button type="button" class="btn ghost sm" data-fx-record-open>Cancel</button></div>
  </div>`;
}

function eventCardHtml(doc, e) {
  const kind = (TRIGGER_KINDS.find((k) => k.id === (e.trigger || {}).kind) || {}).label || 'Event';
  const sig = (EVENT_SIGNIFICANCE.find((s) => s.id === e.significance) || {}).label || '';
  const applied = e.changeSets.flatMap((s) => s.changes.filter((c) => c.status === 'applied' || s.status === 'conflicted' || s.status === 'proposed'));
  const shown = applied.filter((c) => !(c.target.kind === 'record' && c.target.collection === 'journal'));
  const journaled = applied.length !== shown.length;
  const conflicted = e.changeSets.filter((s) => s.status === 'conflicted');
  const status = e.status === 'applied' ? '' : `<span class="chip sm">${esc(e.status)}</span>`;
  return `<div class="fx-event fx-event-${esc(e.status)}">
    <div class="fx-event-head"><span class="fx-turn" title="Faction turn">T${e.turn}</span> <b>${esc(e.title)}</b> ${status}
      <span class="dim small">${esc(kind)}${sig ? ` · ${esc(sig)}` : ''}${e.visibility !== 'gm' ? ` · ${esc(e.visibility)}` : ''}</span>
      ${e.status === 'applied' ? `<button type="button" class="btn ghost sm" data-fx-undo-event="${esc(e.id)}" title="Undo: record the inverse change set; nothing is erased">Undo</button>` : ''}</div>
    ${e.summary ? `<div class="small">${esc(e.summary)}</div>` : ''}
    ${shown.length ? `<ul class="fx-chain">${shown.map((c) => `<li class="small">→ ${esc(describeChange(doc, c))}</li>`).join('')}${journaled ? '<li class="small dim">→ Journal entry</li>' : ''}</ul>` : ''}
    ${e.review && e.review.state === 'pending' ? '<div class="small">Waiting in the Review Queue. <button type="button" class="btn ghost sm" data-fx-tab="review">Review</button></div>' : conflicted.map((s) => `<div class="fx-conflict small"><b>Changed since it was proposed.</b>
      ${(s.conflicts || []).map((k) => `<div>${esc(describeChange(doc, { target: k.target, before: k.proposedBefore, after: k.after, type: 'update' }))} <span class="dim">· now: ${esc(typeof k.current === 'object' ? JSON.stringify(k.current).slice(0, 60) : String(k.current))}</span></div>`).join('')}
      <button type="button" class="btn ghost sm" data-fx-apply-force="${esc(s.id)}">Apply anyway</button></div>`).join('')}
  </div>`;
}

function historyHtml(doc, ui) {
  const filt = ui.factionsHistFilter || {};
  const factions = listEntities(doc, ['faction']);
  const events = factionEventList(doc, { factionId: filt.factionId || '', kind: filt.kind || '' });
  const sel = (key, opts) => `<select data-fx-hist-filter="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(filt[key] || '') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="fx-hist-head">
      ${sel('factionId', [['', 'All factions'], ...factions.map((f) => [f.id, f.name || 'Unnamed'])])}
      ${sel('kind', [['', 'Every kind'], ...TRIGGER_KINDS.map((k) => [k.id, k.label])])}
      ${ui.factionsRecordOpen ? '' : `<button type="button" class="btn ghost sm" data-fx-record-open>${uiIcon('plus')} Record event</button>`}
    </div>
    ${ui.factionsRecordOpen ? recordFormHtml(doc) : ''}
    <div class="fx-events">${events.map((e) => eventCardHtml(doc, e)).join('') || '<p class="empty-state">No events yet. Record one, or use a quick action on a faction (Helped, Hurt, Struck a deal, Betrayed, Exposed).</p>'}</div>`;
}

// A one- or two-hop graph around a faction (R16). Factions are squares,
// everything else circles, and faction-to-faction edges carry the stance
// glyph, so nothing relies on color. Every node opens the peek.
function localGraphSvg(doc, id) {
  const center = getEntity(doc, id);
  if (!center) return '';
  const neighbours = (e) => [...new Set((e.relationships || []).map((r) => r.to))].map((x) => getEntity(doc, x)).filter(Boolean);
  const ring1 = neighbours(center).slice(0, 10);
  const seen = new Set([id, ...ring1.map((n) => n.id)]);
  const ring2 = [];
  for (const n of ring1) {
    for (const m of neighbours(n)) {
      if (ring2.length >= 10 || seen.has(m.id)) continue;
      seen.add(m.id); ring2.push({ e: m, via: n.id });
    }
  }
  if (!ring1.length) return '<p class="dim small fx-lg-empty">No links yet, so there is no graph to draw.</p>';
  const W = 320; const H = 240; const cx = W / 2; const cy = H / 2;
  const pos = new Map([[id, [cx, cy]]]);
  ring1.forEach((n, i) => { const a = (2 * Math.PI * i) / ring1.length - Math.PI / 2; pos.set(n.id, [cx + 72 * Math.cos(a), cy + 62 * Math.sin(a)]); });
  ring2.forEach((n, i) => { const a = (2 * Math.PI * i) / ring2.length - Math.PI / 2 + 0.3; pos.set(n.e.id, [cx + 138 * Math.cos(a), cy + 104 * Math.sin(a)]); });
  const edge = (a, b, dim) => {
    const [x1, y1] = pos.get(a); const [x2, y2] = pos.get(b);
    const A = getEntity(doc, a); const B = getEntity(doc, b);
    const glyph = A && B && A.type === 'faction' && B.type === 'faction' ? stanceLabel(standing(doc, a, b).value).glyph : '';
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="fx-lg-edge${dim ? ' dim' : ''}"/>${glyph ? `<text x="${((x1 + x2) / 2).toFixed(1)}" y="${((y1 + y2) / 2).toFixed(1)}" class="fx-lg-glyph">${esc(glyph)}</text>` : ''}`;
  };
  const node = (e, main) => {
    const [x, y] = pos.get(e.id);
    const shape = e.type === 'faction'
      ? `<rect x="${(x - 7).toFixed(1)}" y="${(y - 7).toFixed(1)}" width="14" height="14" class="fx-lg-shape"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" class="fx-lg-shape"/>`;
    const name = String(e.name || '?');
    return `<g class="fx-lg-node${main ? ' main' : ''}" data-entity-peek="${esc(e.id)}" role="button" tabindex="0"><title>${esc(name)} (${esc(entityTypeLabel(e.type))})</title>${shape}<text x="${x.toFixed(1)}" y="${(y + 18).toFixed(1)}" class="fx-lg-label">${esc(name.length > 14 ? `${name.slice(0, 13)}…` : name)}</text></g>`;
  };
  return `<svg class="fx-local-graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Links around ${esc(center.name || 'this faction')}, two steps out">
    ${ring1.map((n) => edge(id, n.id, false)).join('')}${ring2.map((n) => edge(n.via, n.e.id, true)).join('')}
    ${ring2.map((n) => node(n.e, false)).join('')}${ring1.map((n) => node(n, false)).join('')}${node(center, true)}
  </svg>`;
}

// --------------------------------------------------------------------------

/** The Factions panel body. `ui` carries shell.js's ephemeral state and
 *  the Faction Events options (passed straight through to History). */
export function renderFactionsPanel(doc, ui = {}) {
  const tabs = factionsPanelTabs(doc);
  const detail = ui.factionsDetailId ? getEntity(doc, ui.factionsDetailId) : null;
  let tab = tabs.some((t) => t.id === ui.factionsTab) ? ui.factionsTab : 'overview';
  if (detail) tab = 'factions';
  const strip = `<div class="fx-tabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" class="fx-tab${t.id === tab ? ' active' : ''}" aria-selected="${t.id === tab}" data-fx-tab="${t.id}">${t.attention && t.attention.state === 'critical' ? `${attentionBadge(t.attention, { compact: true })} ` : ''}${esc(t.label)}</button>`).join('')}</div>`;
  let body = '';
  if (detail && detail.type === 'faction') body = detailHtml(doc, detail, ui);
  else if (tab === 'factions') body = directoryHtml(doc, ui);
  else if (tab === 'turn') body = turnPreviewHtml(doc, ui);
  else if (tab === 'review') body = reviewHtml(doc, ui);
  else if (tab === 'web') body = webHtml(doc, ui);
  else if (tab === 'plans') body = plansHtml(doc);
  else if (tab === 'conflicts') body = conflictsHtml(doc);
  else if (tab === 'hooks') body = hooksHtml(doc, ui);
  else if (tab === 'territory') body = territoryHtml(doc, ui);
  else if (tab === 'knowledge') body = knowledgeTabHtml(doc);
  else if (tab === 'analytics') body = analyticsHtml(doc);
  else if (tab === 'history') body = `${historyHtml(doc, ui)}<details class="fx-classic" ${ui.factionsClassicOpen ? 'open' : ''}><summary data-fx-classic-toggle>Classic SWN turn, roster and event log</summary>${renderFactionEvents(doc, ui.factionEventsOpts || {})}</details>`;
  else body = overviewHtml(doc, ui);
  return `<div class="fx-panel">${strip}<div class="fx-body">${body}</div></div>`;
}

// --------------------------------------------------------------------------
// The peek popover (U2): one component for every entity chip.

/** How two factions stand toward each other, both ways (a faction record's
 *  relationship row, and the peek opened from it). */
export function factionPairStanceHtml(doc, aId, bId) {
  const a = getEntity(doc, aId); const b = getEntity(doc, bId);
  if (!a || !b) return '';
  return `<span class="fx-pair-stance small">${esc(b.name || 'They')} toward ${esc(a.name || 'this faction')}: ${stanceBadge(doc, bId, aId)} · ${esc(a.name || 'This faction')} toward ${esc(b.name || 'them')}: ${stanceBadge(doc, aId, bId)}</span>`;
}

export function entityPeekHtml(doc, id, { pinned = false, confirm = '', fromId = '' } = {}) {
  const e = getEntity(doc, id);
  if (!e) return '';
  const lines = [];
  const actions = [];
  let summary = strip(e.overview || e.revealed || '');
  if (e.type === 'faction') {
    const p = factionProfile(e);
    summary = summary || p.publicFace || strip(e.agenda);
    lines.push(`<div class="small">${esc([p.factionType, p.drive && `Drive: ${p.drive}`].filter(Boolean).join(' · '))}</div>`);
    // Opened from another faction's record (direct request, 2026-11-26):
    // that record is about faction-to-faction relations, so the peek shows
    // how the two stand toward each other, not toward the party, and leaves
    // out the party's quick actions. Only the party's own view of a faction
    // (anywhere else) shows its standing with the party.
    const from = fromId && fromId !== e.id ? getEntity(doc, fromId) : null;
    const betweenFactions = !!(from && from.type === 'faction');
    if (betweenFactions) lines.push(`<div class="small">${factionPairStanceHtml(doc, from.id, e.id)}</div>`);
    else if (!isPartyFaction(e)) lines.push(`<div class="small">Toward the party: ${stanceBadge(doc, e.id, 'party')}</div>`);
    const obj = factionObjectives(doc, e.id).find((o) => o.status === 'active');
    if (obj) lines.push(`<div class="small">Now: ${esc(obj.title)} <span class="dim">${esc(progressText(obj.thread))}</span></div>`);
    actions.push(`<button type="button" class="btn ghost sm" data-fx-detail-open="${esc(e.id)}">Faction page</button>`);
    if (obj && obj.thread && !obj.thread.done) actions.push(`<button type="button" class="btn ghost sm" data-fx-advance-project="${esc(obj.thread.id)}">${esc(verb('advance'))}</button>`);
    const q = confirm && QUICK_ACTIONS.find((a) => a.id === confirm);
    if (!betweenFactions && !isPartyFaction(e)) lines.push(q
      ? `<div class="fx-quick-confirm small">Record: <b>the party ${esc(q.past)} ${esc(e.name || 'them')}</b>?
          <button type="button" class="btn primary sm" data-fx-quick-confirm="${esc(e.id)}::${q.id}">Record</button>
          <button type="button" class="btn ghost sm" data-fx-quick-cancel>Cancel</button></div>`
      : `<div class="fx-quick small"><span class="dim">The party…</span> ${quickActionButtons(e.id)}</div>`);
  } else if (e.type === 'npc' || e.type === 'lifeform') {
    const of = (e.relationships || []).filter((r) => r.type === 'member_of').map((r) => getEntity(doc, r.to)).filter((x) => x && x.type === 'faction');
    if (of.length) lines.push(`<div class="small">Member of: ${of.map((f) => `<button type="button" class="entity-chip" data-entity-peek="${esc(f.id)}">${esc(f.name)}</button>`).join(' ')}</div>`);
  } else if (e.type === 'location') {
    const here = factionsPresentAt(doc, e.id);
    if (here.length) lines.push(`<div class="small">Factions here: <span class="entity-chips">${here.map((f) => factionStanceChip(doc, f)).join('')}</span></div>`);
    const held = territoryEdges(doc, { locationId: e.id });
    if (held.length) lines.push(`<div class="small">${held.map((x) => `${esc((getEntity(doc, x.factionId) || {}).name || 'A faction')} ${esc(((TERRITORY_EDGE_TYPES.find((t) => t.id === x.type) || {}).label || x.type).toLowerCase())} it${x.hold ? ` (${esc(x.hold)})` : ''}`).join('; ')}</div>`);
    const st = locationStateHtml(doc, e, { editable: false });
    if (st) lines.push(st);
  } else if (e.type === 'faction-conflict') {
    const st = e.stage || 1;
    lines.push(`<div class="small">${esc((CONFLICT_STAGES[st - 1] || {}).label || '')} (${st}/${CONFLICT_MAX_STAGE}) · ${esc(e.conflictStatus || 'active')}</div>`);
    if (e.stakes) lines.push(`<div class="small">Stakes: ${esc(e.stakes)}</div>`);
  }
  return `<div class="entity-peek-card${pinned ? ' pinned' : ''}" role="dialog" aria-label="${esc(e.name || 'Entity')}">
    <div class="entity-peek-head"><span class="dim small">${esc(entityTypeLabel(e.type))}</span><b>${esc(e.name || 'Unnamed')}</b>
      <button type="button" class="icon-btn" data-peek-pin title="${pinned ? 'Unpin' : 'Pin: keep this open'}" aria-pressed="${pinned}">${uiIcon('pin')}</button>
      <button type="button" class="icon-btn" data-peek-close title="Close" aria-label="Close">${uiIcon('x')}</button></div>
    ${summary ? `<p class="entity-peek-summary small">${esc(summary.slice(0, 220))}</p>` : ''}
    ${lines.join('')}
    <div class="entity-peek-actions"><button type="button" class="btn primary sm" data-open-entity="${esc(e.id)}">Open</button>${actions.join('')}</div>
  </div>`;
}
