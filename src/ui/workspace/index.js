// workspace/index.js — the Storyboard's Composer and Navigator cards (the
// former WHO/WHERE/WHAT/WHY/HOW tabs were retired in favor of open/
// collapsible sections inside Composer; the suggestion/oracle logic that
// used to live on those tabs moved to copilotPanel.js — the Advisor —
// instead, see that file's own header comment). Editing dispatches through
// the shell's delegated handlers (change + click) so this stays a pure
// render function.

import { uiIcon } from '../uiIcon.js';
import { ideaMark } from '../ideaMark.js';
import { typeArt, entityArt } from '../mapArt.js';
import { helpTip } from '../helpTip.js';
import { contextSummary } from '../../domain/context.js';
import { listThreads, THREAD_STATUSES, THREAD_STATUS_LABELS, THREAD_PRIORITIES } from '../../domain/threads.js';
import { ACTIVITIES } from '../../domain/activities.js';
import { imageSrc } from '../imageSrc.js';
import { realmForLocation, anyRealm } from '../../domain/placeTree.js';
import { isSciFiPlaces } from '../../data/locationGroups.js';
import { isSameDistrict, getEntity, listEntities, LOCATION_OBJECT_TYPES, getSystemForLocation, getStarForLocation, getHexZoneForLocation, getEntityFaction, listMovingFactions } from '../../domain/entities.js';
import { getCurrentWhereLocations, factionsInRegion, factionPresenceReasons } from '../../domain/factionTurnEngine.js';
import { standing, stanceLabel } from '../../domain/factionProfile.js';
import { likelyNext, factionTurnDue, previewRun, factionSettings, isFactionTurnStep, enemyFactionProject } from '../../domain/factionTurn.js';

// Five Leagues' Enemy Threat and Enemy Plans steps (F7): the named enemy
// faction and the plan it is pushing, with its project clock.
const ENEMY_STEPS = ['fl10', 'fl20'];
function enemyProjectHtml(doc) {
  const facs = listMovingFactions(doc);
  if (!facs.length) return '';
  const ep = enemyFactionProject(doc);
  const sel = `<select data-fx-setting="enemyFactionId" aria-label="The named enemy faction"><option value="">Name the enemy faction…</option>${facs.map((f) => `<option value="${esc(f.id)}" ${ep && ep.faction.id === f.id ? 'selected' : ''}>${esc(f.name || 'Unnamed')}</option>`).join('')}</select>`;
  if (!ep) return `<div class="fx-nav-step fx-enemy small">${sel} <span class="dim">Link this step to a faction’s plan.</span></div>`;
  const t = ep.thread;
  const pips = t ? `<span class="fx-pips" aria-label="${t.filled} of ${t.segments}">${Array.from({ length: t.segments }, (_, i) => `<span class="${i < t.filled ? 'on' : ''}"></span>`).join('')}</span> ${t.filled}/${t.segments}` : '';
  return `<div class="fx-nav-step fx-enemy small">${sel}
    ${ep.objective ? `<span>Plan: <b>${esc(ep.objective.title)}</b> ${pips}</span>${t && !t.done ? ` <button type="button" class="btn ghost sm" data-fx-advance-project="${esc(t.id)}" title="Advance: fill the next segment and reveal its Sign">Advance</button>` : ''}`
      : `<span class="dim">${esc(ep.faction.name || 'This faction')} has no plan yet.</span> <button type="button" class="btn ghost sm" data-fx-objective-add="${esc(ep.faction.id)}">${uiIcon('plus')} add an objective</button>`}
  </div>`;
}
import { impactChip, factionTurnButton } from '../drawers/factions.js';
import { factionAttention } from '../../domain/factionReview.js';
import { attentionBadge } from '../attentionBadge.js';
import { oracleLinkTagsFor } from '../../data/entityFieldOracleLinks.js';
import { buildMentionEditorHTML, richToolbarHTML, richToolbarToggleHTML, toolbarCollapsed } from '../mentionEditor.js';
import { renderFactionEvents } from '../drawers/factionEvents.js';
import { CONFLICT_STATUS_OPTIONS, helpToggle, numStepper, generatorButtonsHtml, modBadges, encounterStepGoalsHtml, encounterStatusSwitch } from '../drawers/index.js';
import { storyShiftChipsHtml, whatNextHtml, storyFlowButtonsHtml, navigatorSuggestedOraclesHtml, overlookedHtml } from '../copilotPanel.js';
import { listContracts } from '../../domain/trade.js';
import { getColonyFields } from '../../domain/colony.js';
import { getGalleryImage } from '../../domain/gallery.js';
import { openForeshadowing } from '../../domain/foreshadowing.js';
import { WORLD_FLAG_VALUES, WORLD_FLAG_VALUE_LABEL } from '../../domain/worldFlags.js';
import { composeNarrativeDraft } from '../../domain/copilot.js';
import { getNpcSceneState } from '../../domain/scenes.js';
import { getCurrentTurnStep } from '../../domain/turnSteps.js';
import {
  storyMode, activeTurnWorkflows, currentAct, listActs, actGuidance, nextActTemplate, storyTimeline,
  encountersAtStep, upcomingTurnSteps, campaignTurnFor, firstLine, currentTurnRecord, stepOwner,
} from '../../domain/storyStructure.js';
import { sceneEncounter, stepEncounterChoices, navigatorEncounter, sceneStageId, taleStages, sceneStepRows } from '../../domain/tales.js';
import { isGameSystemActivated, isTurnStepSystemActive, providerLabel } from '../../data/rulesConstitution.js';
import { listPartyTrackersForRuleset } from '../../domain/party.js';
import { TURN_STEP_ORACLE_LINKS, TURN_STEP_LOCATION_STEPS } from '../../data/turnStepWorkflowMeta.js';
import { tablesWithOverrides, oraclePathsWithAnyTag, excludeFactionOracleTables } from '../../domain/oracles.js';
import { locationHierarchyTerms } from '../../data/genrePacks.js';
import { ENCOUNTER_WIZARD_GUIDE } from '../../data/encounterWizardGuide.js';
import { encounterLocationIds, encounterPlaceText, isPlayEncounter, wizardOracleSuggestions, composerEncounterFields, composerFactionIds, ENCOUNTER_DETAIL_FIELDS } from '../../domain/encounters.js';
import { battleRows, battleModifiers, BATTLE_SIDES, BATTLE_RESULT_KINDS } from '../../domain/battle.js';
import { parseModifiers, formatModifier, sumModifiers, ROLL_STATS } from '../../domain/modifiers.js';
import { campaignRulebookTables } from '../../domain/rulebookLibrary.js';
import { glossaryTip, currentRulebookTables } from '../rulebookText.js';
import { encounterReadiness } from '../../domain/nextBeat.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Companion to imported helpToggle (drawers/index.js) — that module keeps
// its own helpBody private, so this is a local equivalent reading the same
// shared, flat `ui.helpOpen` Set. `text` is already-escaped/trusted HTML,
// matching helpBody's own contract.
function wsHelpBody(key, text, ui) {
  return (ui && ui.helpOpen && ui.helpOpen.has(key)) ? `<p class="dim small help-text">${text}</p>` : '';
}

const INTENTS = ['Discovery', 'Travel', 'Social encounter', 'Investigation', 'Resource pressure', 'Combat pressure', 'Moral choice', 'Faction complication', 'Exploration hazard', 'Trade opportunity'];

// The title/lead stay fixed at the top of the card; only .workspace-card-body
// scrolls (styles/cockpit.css) — this is what lets Composer and Navigator
// each be independently scrolled to their own bottom on desktop/tablet,
// instead of one sharing a scrollbar with the other via position:sticky
// (which silently clips whichever content is taller than the viewport,
// a real reported bug — Navigator's bottom was unreachable until Composer
// was scrolled all the way down). `lead` is optional — a falsy value omits
// the paragraph entirely rather than rendering an empty one (Navigator has
// no lead, on direct request). The body's own inner wrapper
// (.workspace-card-body-inner) carries the normal right padding the card
// itself no longer does, so .workspace-card-body's scrollbar can sit right
// at the panel's edge (also direct request) without the actual text
// touching it.
function card(title, lead, body, extraClass) {
  const leadHtml = lead ? `<p class="lead">${lead}</p>` : '';
  return `<article class="workspace-card${extraClass ? ` ${extraClass}` : ''}"><h2>${title}</h2>${leadHtml}<div class="workspace-card-body"><div class="workspace-card-body-inner">${body}</div></div></article>`;
}

// One collapsible Dashboard section per former W-tab (docs/adr/0040 Phase
// 12f) — same toggle-button convention already established by
// `basesOfInfluenceHtml` in drawers/index.js (a `.section-head-row` +
// `▾/▸` toggle button + conditional body), not a new pattern. Collapsed
// state is ephemeral (`ui.expandedDashboardSections`, shell.js), default
// open on first load. The collapsed-state summary reuses `contextSummary`
// (domain/context.js) — the exact function that used to label the old tab
// strip buttons — stripped of HTML/mention-bracket markup and truncated,
// since it's plain header text here, not a rich field.
function dashboardSection(key, title, lead, bodyHtml, doc, ui, headerExtra = '', { tabbed = false } = {}) {
  const expanded = tabbed || ((ui && ui.expandedDashboardSections) || new Set()).has(key);
  const rawSummary = contextSummary(doc.context, key)
    .replace(/<[^>]+>/g, ' ')
    .replace(/@\[([^\]|]+)(?:\|[^\]]*)?\]/g, '$1')
    .replace(/@([A-Za-z0-9_'-]+)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  const summary = rawSummary.length > 70 ? `${rawSummary.slice(0, 70)}…` : rawSummary;
  const helpKey = `dash:${key}`;
  // Direct follow-up request: "Enable drag-drop NPC entities into the
  // Composer with a prompt to be antagonist, protagonist or bystander" —
  // WHO's own 3 sub-groups (Protagonists/Antagonists/Bystanders) already
  // accept a drop directly (data-drop-actor-group, landing in that exact
  // group, no prompt needed since the target IS the role); this instead
  // makes the WHOLE "WHO is here" section a SECOND, broader drop target
  // for when the GM drops onto the section generally rather than one
  // specific group — shell.js's onDrop checks the specific sub-groups
  // FIRST, so a drop that actually lands inside one of those still goes
  // straight there unprompted; only a drop elsewhere in the section
  // (its header, the gaps between groups, a collapsed section) falls
  // through to this one, which opens the same role-choice picker step
  // the header's own "Add NPC" button uses rather than guessing a role.
  const dropAttr = key === 'who' ? ' data-drop-who' : '';
  return `<section class="dashboard-section" data-dashboard-section="${esc(key)}"${dropAttr}>
    <div class="section-head-row">
      ${tabbed
        ? `<span class="dashboard-section-title">${esc(title)}</span>`
        : `<button type="button" class="dashboard-section-toggle" data-dashboard-section-toggle="${esc(key)}">${expanded ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(title)}</button>`}
      <span class="entity-chip-row">
        ${headerExtra}
        ${expanded && lead ? helpToggle(helpKey) : ''}
        ${!expanded && summary ? `<span class="dim small dashboard-section-summary">${esc(summary)}</span>` : ''}
      </span>
    </div>
    ${expanded ? `${wsHelpBody(helpKey, esc(lead), ui)}<div class="dashboard-section-body">${bodyHtml}</div>` : ''}
  </section>`;
}

// WHO's top-level "add" actions, as icons right-aligned on the "WHO is
// here" section header row (direct follow-up request, replacing the old
// text-chip row inside the body) — passed as dashboardSection's
// headerExtra so they're reachable even collapsed. "New Faction"
// (data-entity-add) opens a blank entity straight into the Entity Editor
// (direct follow-up request — "start new Entity Editors with the
// appropriate type") instead of a silent background create-and-toast.
//
// History on the NPC "add" button, two linked direct follow-up requests
// each superseding the last: (1) "Instead of a single NPC area under
// 'Who is here' in Composer, have rows for protagonist, antagonist and
// bystander that each have a '+' NPC entity selector" — those three rows
// and their own per-row "+" pickers already exist (npcSceneGroupsBlock's
// own `group` closure below, data-entity-picker-open="protagonist"|
// "antagonist"|"bystander"), so the generic header-level "Introduce NPC"
// free-text prompt that used to live here (data-who-introduce-npc,
// typing a name to resolve-or-create) was removed as redundant. (2)
// "Replace the 'Introduce NPC' on 'WHO is here'... with a list of NPC
// entities, with the 'create NPC' button like the typical entity picker"
// — on reflection the header still needs SOME NPC-add control not tied to
// one specific role (a GM adding someone before deciding protagonist vs.
// antagonist vs. bystander), so it's back, just as the real entity
// picker overlay (browsable list + "+ Create New NPC", shell.js's
// renderEntityPickerOverlay) instead of free text — data-entity-picker-
// open="who-add-npc" was never actually removed as a MECHANISM (the
// data-drop-who drag-drop fallback still opens it the same way), just its
// one remaining button trigger; this restores that trigger here.
function whoHeaderExtra() {
  return `
    <button type="button" class="icon-btn" data-entity-picker-open="who-add-npc" title="Add NPC — pick from Entities or create new, then choose a scene role" aria-label="Add NPC">${uiIcon('user-plus')}</button>
    <button type="button" class="icon-btn" data-entity-add="faction" title="New Faction — opens a blank Entity Editor" aria-label="New Faction">${uiIcon('landmark')}</button>`;
}

function whoSectionBody(doc, ui) {
  return `
    ${npcSceneGroupsBlock(doc, ui)}
    ${factionsActiveNearbyBlock(doc, ui)}
    ${assetsPresentBlock(doc, ui)}
    ${encounterFieldsBlock(doc, ['thirdPartyCasualty'])}`;
}

// The Encounter-only fields (domain/encounters.js ENCOUNTER_DETAIL_FIELDS) the
// Composer edits for the Encounter it's building, each in the tab it belongs
// to. A field commits on change (data-composer-encounter-field, shell.js); 🎲
// rolls an oracle table suited to it and adds the result
// (data-composer-field-roll). Status is a select; session hooks a list.
const ENCOUNTER_FIELD_PLACEHOLDERS = {
  statedCause: 'The public story', rootCause: 'The real reason', causeGapHook: 'What happens if the party notices',
  thirdPartyCasualty: 'Who, and how', precipitatingIncident: 'The recent, smaller thing that lit the fuse',
  deepRootSummary: 'What started this, long before the party got involved', partyLeverage: 'Information, an asset, or an NPC nobody else controls',
  lastDeescalationAttempt: 'Who tried to fix this, why it failed, who got blamed', gmNotes: 'Anything else worth remembering',
};
const ENCOUNTER_FIELD_LABEL = Object.fromEntries(ENCOUNTER_DETAIL_FIELDS);
function encounterFieldsBlock(doc, keys) {
  const enc = composerEncounterFields(doc);
  const rows = keys.map((k) => {
    if (k === 'status') {
      return `<label class="field-label sm">Encounter status
        <select data-composer-encounter-field="status">${CONFLICT_STATUS_OPTIONS.map(([v, l]) => `<option value="${esc(v)}" ${enc.status === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      </label>`;
    }
    if (k === 'sessionHooks') {
      const hooks = enc.sessionHooks.map((h) => `<div class="thread-row">
          <span class="thread-name">${esc(h.text)}</span>
          <span class="thread-actions"><button type="button" class="icon-btn" data-composer-hook-remove="${esc(h.id)}" title="Remove">${uiIcon('x')}</button></span>
        </div>`).join('');
      return `<div class="composer-encounter-field">
        <span class="field-label-static">Session hooks <button type="button" class="icon-btn" data-composer-field-roll="encounter.sessionHooks" title="Roll a hook">${uiIcon('dices')}</button></span>
        ${hooks || '<p class="dim small">None yet.</p>'}
        <div class="rel-add">
          <input data-composer-hook-input placeholder="New session hook…">
          <button type="button" class="btn ghost sm" data-composer-hook-add>+ Add</button>
        </div>
      </div>`;
    }
    return `<div class="oracle-field-row composer-encounter-field">
      <span class="field-label-static">${esc(ENCOUNTER_FIELD_LABEL[k] || k)}</span>
      <button type="button" class="icon-btn" data-composer-field-roll="encounter.${esc(k)}" title="Roll an oracle for ${esc(ENCOUNTER_FIELD_LABEL[k] || k)}">${uiIcon('dices')}</button>
      <textarea class="thread-name-input oracle-field-textarea" rows="1" data-composer-encounter-field="${esc(k)}" placeholder="${esc(ENCOUNTER_FIELD_PLACEHOLDERS[k] || '')}">${esc(enc[k])}</textarea>
    </div>`;
  }).join('');
  return `<div class="workspace-mini-section composer-encounter-fields">${rows}</div>`;
}

// Shared label + 🎲-roll + editable-text row (docs/adr/0041 Phase 13a/13b)
// — used for both an NPC's 5 scene-scoped fields below and WHERE's
// Location Details sensory fields further down. `value` is whatever's
// currently rolled/typed; the roll button re-rolls from the field's
// mapped oracle table (session.js), the input commits an edit on blur/
// change, which — if the current value came from a roll — ALSO writes
// back through oracles.overrides (the "remembered" half). `clearAttr`
// (direct follow-up request — "add x to clear text in the oracle fields
// for the popup window from the thumbnail arrow, e.g., Disposition") is a
// click handler that blanks the field the same way typing it empty and
// blurring would; only rendered once there's actually text to clear.
// A <textarea> (direct follow-up request: "make the textboxes expandable
// ... if the text is too long to fit, then expand the textbox at least
// 2-3 rows") instead of a single-line <input> — starts at rows="1" like
// the Scene Summary's own expandable field, and shares that same
// scrollHeight-based auto-grow (see shell.js's autoGrowSceneField, wired
// here via the .oracle-field-textarea class rather than data-scene-field,
// since these commit through a different domain function per caller).
function oracleFieldRow(label, value, rollAttr, fieldAttr, clearAttr) {
  return `<div class="oracle-field-row">
    <span class="field-label-static">${esc(label)}</span>
    <button type="button" class="icon-btn" ${rollAttr} title="Roll ${esc(label)}">${uiIcon('dices')}</button>
    <textarea class="thread-name-input oracle-field-textarea" rows="1" ${fieldAttr} placeholder="—">${esc(value)}</textarea>
    ${value ? `<button type="button" class="icon-btn" ${clearAttr} title="Clear ${esc(label)}">${uiIcon('x')}</button>` : ''}
  </div>`;
}

// Read-only, mention-style thumbnail for an NPC "Actor" (Protagonists/
// Antagonists/Bystanders — WHO redesign, replacing the old always-visible
// name-chip rows AND the free-text Focus mention-editor). The photo
// itself only opens the entity (data-open-entity, same as any other
// mention click); the expand-scene-details and remove controls are
// separate sibling buttons overlaid on the photo's upper-left/upper-right
// edge as small badges (per reference mockup), not nested inside the
// photo's own button (nested buttons are invalid HTML and would fight
// the photo's click). `kind` ('protagonist'|'antagonist'|'bystander')
// picks which data-scene-*-remove attribute the remove badge carries and
// is also the thumbnail's drag-source kind (data-drag-actor, shell.js) —
// dragging the whole wrap onto another group's [data-drop-actor-group]
// moves the NPC there (scenes.js's moveSceneActor), no restriction by
// #character tag or which group it started in.
function actorThumb(doc, npc, kind, { expandable = false, expanded = false } = {}) {
  const img = npc.thumbnailId ? getGalleryImage(doc, npc.thumbnailId) : null;
  const photo = img
    ? `<img class="actor-thumb-photo" src="${esc(imageSrc(img))}" alt="">`
    : `<span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${entityArt(doc, npc)}</span>`;
  const removeAttr = kind === 'protagonist' ? 'data-scene-protagonist-remove'
    : kind === 'antagonist' ? 'data-scene-antagonist-remove' : 'data-scene-bystander-remove';
  return `<div class="actor-thumb-wrap" draggable="true" data-drag-actor="${esc(kind)}::${esc(npc.id)}">
    <div class="actor-thumb-circle">
      <button type="button" class="actor-thumb" data-open-entity="${esc(npc.id)}" title="${esc(npc.name || 'Unnamed')}">${photo}</button>
      ${expandable ? `<button type="button" class="actor-thumb-badge actor-thumb-badge-expand" data-scene-npc-toggle="${esc(npc.id)}" title="${expanded ? 'Collapse scene details' : 'Scene details'}">${expanded ? uiIcon('chevron-down') : uiIcon('chevron-right')}</button>` : ''}
      <button type="button" class="actor-thumb-badge actor-thumb-badge-remove" ${removeAttr}="${esc(npc.id)}" title="Remove from this scene">${uiIcon('x')}</button>
    </div>
    <span class="actor-thumb-name">${esc(npc.name || 'Unnamed')}</span>
  </div>`;
}

// Simple, read-only, mention-style thumbnail (photo + name) for entities
// OUTSIDE WHO's own Actor system — WHERE's System row, Factions active
// nearby, Assets present. Same visual language as actorThumb above
// (direct request: "thumbnails like those used for NPCs") but without the
// scene-actor-specific drag/expand-badge machinery, since none of these
// are "actors in a scene" that move between groups. `removeAttrHtml`, if
// given, is a FULL pre-built `attr="value"` string (not just an attribute
// name) since callers need different shapes — a plain
// data-scene-asset-remove="id", vs Factions' compound
// data-where-faction-unlink="locId::factionId".
function entityThumb(doc, entity, { removeAttrHtml = '', expandAttrHtml = '', expanded = false, topLabel = '', peek = false, subLabel = '' } = {}) {
  const img = entity.thumbnailId ? getGalleryImage(doc, entity.thumbnailId) : null;
  const photo = img
    ? `<img class="actor-thumb-photo" src="${esc(imageSrc(img))}" alt="">`
    : `<span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${entityArt(doc, entity)}</span>`;
  return `<div class="actor-thumb-wrap">
    ${topLabel ? `<span class="actor-thumb-toplabel">${esc(topLabel)}</span>` : ''}
    <div class="actor-thumb-circle">
      <button type="button" class="actor-thumb" ${peek ? 'data-entity-peek' : 'data-open-entity'}="${esc(entity.id)}" title="${esc(entity.name || 'Unnamed')}">${photo}</button>
      ${expandAttrHtml ? `<button type="button" class="actor-thumb-badge actor-thumb-badge-expand" ${expandAttrHtml} title="${expanded ? 'Collapse details' : 'Details'}">${expanded ? uiIcon('chevron-down') : uiIcon('chevron-right')}</button>` : ''}
      ${removeAttrHtml ? `<button type="button" class="actor-thumb-badge actor-thumb-badge-remove" ${removeAttrHtml} title="Remove">${uiIcon('x')}</button>` : ''}
    </div>
    <span class="actor-thumb-name">${esc(entity.name || 'Unnamed')}</span>
    ${subLabel ? `<span class="actor-thumb-sublabel">${esc(subLabel)}</span>` : ''}
  </div>`;
}

// A faction's stance toward the party as glyph, number and label
// (FACTION-ROADMAP U1: never color alone).
function factionStanceText(doc, f) {
  return stanceLabel(standing(doc, f.id, 'party').value).text;
}

// Location details' top-label (direct follow-up request): "District" or
// "Site" printed right above the thumbnail circle, tag-driven off the
// entity's own #district/#site tag — the same two tags addSceneLocation
// (scenes.js) already treats as their own "one at a time" type. Any other
// tag (or no tag) gets no label, same as before.
function locationTypeTopLabel(entity) {
  const tags = entity.tags || [];
  if (tags.includes('district')) return 'District';
  if (tags.includes('site')) return 'Site';
  return '';
}

// Shared collapsible-group shell for WHO's five thumbnail groups
// (Protagonists/Antagonists/Bystanders/Factions active nearby/Assets
// present, direct follow-up request) plus WHERE's Nearby locations — a
// header (collapse toggle + optional "+"/other controls + "?" help) plus
// a body that collapses away entirely rather than just visually hiding.
// Default expanded (ui.collapsedActorGroups, shell.js — an empty Set,
// matching every WHO group's prior always-expanded behavior), UNLESS
// `defaultCollapsed` is given (Nearby locations, direct follow-up
// request: "be a collapsed section... by default") — the Set is then read
// inverted (present in the Set means the GM explicitly opened it, same
// "tracks explicit action" shape basesOfInfluenceToggled already
// established for an analogous default-open-when-empty flip), so the one
// shared toggle handler still works unmodified for both directions. The
// toggle button carries .field-label-static directly (not .btn/
// .dashboard-section-toggle) so its font stays IDENTICAL to before this
// became clickable — direct request ("without changing the current font
// style") — styles/cockpit.css resets just its button-chrome (background/
// border/padding/cursor), not its type styling. `dropGroup`, if given,
// marks this as a drag target — `dropAttr` (default 'data-drop-actor-
// group', WHO's own Actor groups, moveSceneActor's drag-between-groups)
// lets a DIFFERENT caller opt into a different attribute name/semantic
// instead (direct follow-up request: "allow drag of entities into
// sections designed to load and list them... adding NPCs to WHO... and
// Locations to WHERE" — WHERE's Location Details group uses
// 'data-drop-location-group' so it isn't mistaken for one of WHO's own
// protagonist/antagonist/bystander kinds).
function collapsibleThumbGroup(ui, { key, label, count, helpKey, hint, dropGroup, dropAttr = 'data-drop-actor-group', headerExtra, body, defaultCollapsed = false }) {
  const toggled = ((ui && ui.collapsedActorGroups) || new Set()).has(key);
  const collapsed = defaultCollapsed ? !toggled : toggled;
  return `<div class="workspace-mini-section npc-scene-group"${dropGroup ? ` ${dropAttr}="${esc(dropGroup)}"` : ''}>
    <div class="section-head-row">
      <button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="${esc(key)}">${collapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} ${esc(label)} (${count})</button>
      <span class="entity-chip-row">
        ${headerExtra || ''}
        ${helpToggle(helpKey)}
      </span>
    </div>
    ${wsHelpBody(helpKey, esc(hint), ui)}
    ${collapsed ? '' : body}
  </div>`;
}

// An expanded NPC's scene-scoped detail body (the already-existing
// permanent `currentGoal` field, entities.js, reused as-is, plus the 5
// scene-scoped fields — Disposition/Motivation/Threat Rank/Challenges/
// Opportunities — each oracle-seedable and edited in place). Split out
// from the thumbnail itself (actorThumb, above) so the thumbnail row
// stays compact and a detail body, when toggled open, renders full-width
// below the whole row instead of cramped inside one flex item.
function npcSceneDetailBody(doc, ui, scene, npc) {
  const state = getNpcSceneState(scene, npc.id);
  return `<div class="npc-scene-card npc-scene-card-detail">
    <div class="section-head-row">
      <button type="button" class="entity-chip" data-entity-peek="${esc(npc.id)}">${esc(npc.name || 'Unnamed')}</button>
      <span class="entity-chip-row">
        <button type="button" class="icon-btn" data-scene-npc-roll-all="${esc(npc.id)}" title="Roll all fields (Disposition, Motivation, Threat Rank, Challenges, Opportunities)">${uiIcon('dices')}${uiIcon('dices')}</button>
        <button type="button" class="icon-btn" data-scene-npc-toggle="${esc(npc.id)}" title="Collapse">${uiIcon('chevron-down')}</button>
      </span>
    </div>
    <div class="npc-scene-card-body">
      <label class="field-label sm">Current goal
        <input type="text" data-npc-current-goal="${esc(npc.id)}" value="${esc(npc.currentGoal || '')}" placeholder="What do they want right now?">
      </label>
      ${oracleFieldRow('Disposition', state.disposition.value, `data-scene-npc-roll="${esc(npc.id)}::disposition"`, `data-scene-npc-field="${esc(npc.id)}::disposition"`, `data-scene-npc-field-clear="${esc(npc.id)}::disposition"`)}
      ${oracleFieldRow('Motivation', state.motivation.value, `data-scene-npc-roll="${esc(npc.id)}::motivation"`, `data-scene-npc-field="${esc(npc.id)}::motivation"`, `data-scene-npc-field-clear="${esc(npc.id)}::motivation"`)}
      ${oracleFieldRow('Threat Rank', state.threatRank.value, `data-scene-npc-roll="${esc(npc.id)}::threatRank"`, `data-scene-npc-field="${esc(npc.id)}::threatRank"`, `data-scene-npc-field-clear="${esc(npc.id)}::threatRank"`)}
      ${oracleFieldRow('Challenges', state.challenges.value, `data-scene-npc-roll="${esc(npc.id)}::challenges"`, `data-scene-npc-field="${esc(npc.id)}::challenges"`, `data-scene-npc-field-clear="${esc(npc.id)}::challenges"`)}
      ${oracleFieldRow('Opportunities', state.opportunities.value, `data-scene-npc-roll="${esc(npc.id)}::opportunities"`, `data-scene-npc-field="${esc(npc.id)}::opportunities"`, `data-scene-npc-field-clear="${esc(npc.id)}::opportunities"`)}
    </div>
  </div>`;
}

// WHO's three scene-scoped Actor groups (docs/adr/0041 Phase 13b; WHO
// redesign, direct follow-up request — Focus's free-text @mention editor
// is gone, along with the old "derive Protagonists/Antagonists by parsing
// it" mechanism). All three — Protagonists/Antagonists/Bystanders — are
// now equally GM-curated id lists on the current scene (scenes.js), each
// with its own "+" entity picker (data-entity-picker-open="protagonist"|
// "antagonist"|"bystander", shell.js) offering every NPC whatever its tags
// (scenes.js sceneActorCandidates) and its own remove control on every
// thumbnail.
// Direct follow-up request (supersedes this function's own immediately-
// prior redesign, which always showed all three sections even empty):
// "Only show the protagonist, antagonists and bystanders sections if a
// record is assigned to that section initially from the entity picker
// in the title row for 'WHO is here'." A section with zero members now
// renders NOTHING at all (not even a "(0)" header) — the only way to get
// the FIRST member into one is the title row's own 🧑＋ picker
// (data-entity-picker-open="who-add-npc", whoHeaderExtra above), which
// asks which role afterward; once a section has at least one member, it
// appears with its own header AND its own per-section "+" (data-entity-
// picker-open="protagonist"|"antagonist"|"bystander") for adding MORE to
// that same, already-visible section going forward. The earlier "always
// show all three, usable before the first scene" fix (auto-starting a
// scene via commitEntityPickerPick when none exists yet) is unaffected —
// still applies the same way whichever picker (title row or a now-visible
// section's own) is used.
function npcSceneGroupsBlock(doc, ui) {
  const scenes = doc.scenes || [];
  const scene = scenes[scenes.length - 1] || {};
  const protagonists = (scene.protagonistIds || []).map((id) => getEntity(doc, id)).filter(Boolean);
  const antagonists = (scene.antagonistIds || []).map((id) => getEntity(doc, id)).filter(Boolean);
  const bystanders = (scene.bystanderIds || []).map((id) => getEntity(doc, id)).filter(Boolean);
  const expandedSet = (ui && ui.expandedSceneNpcs) || new Set();

  const group = (key, label, singular, hint, npcs, kind) => {
    if (!npcs.length) return '';
    return collapsibleThumbGroup(ui, {
      key, label, count: npcs.length, helpKey: key, hint, dropGroup: kind,
      headerExtra: `<button type="button" class="icon-btn" data-entity-picker-open="${esc(kind)}" title="Add ${esc(singular)}">${uiIcon('plus')}</button>`,
      body: `<div class="actor-thumb-row">${npcs.map((n) => actorThumb(doc, n, kind, { expandable: true, expanded: expandedSet.has(n.id) })).join('')}</div>
      ${npcs.filter((n) => expandedSet.has(n.id)).map((n) => npcSceneDetailBody(doc, ui, scene, n)).join('')}`,
    });
  };

  return `
    ${group('who:protagonists', 'Protagonists', 'a Protagonist', "PCs and close allies — pick any NPC, or drag one in from another group.", protagonists, 'protagonist')}
    ${group('who:antagonists', 'Antagonists', 'an Antagonist', 'Opposition and complicating NPCs in this scene — or drag one in from another group.', antagonists, 'antagonist')}
    ${group('who:bystanders', 'Bystanders', 'a Bystander', "Observers you've added to this scene — react to events, not directly involved. Drag any Actor here, including a #character NPC, to demote them to a bystander.", bystanders, 'bystander')}`;
}

// WHERE's Site Description/Immediate Surroundings (direct follow-up
// request: "Wire 'Change Location' to some new fields that include a Site
// description and Immediate surroundings... Reintroduce that
// functionality below the Location Details thumbnails and map each field
// to oracles... This would replace FOCUS and be used in its place when
// building the Scene Summary") — two first-class context.where fields
// (schema.js), each its own row. Direct follow-up corrections reshaped
// this from the first version: (1) "text fields should be visible...
// where just the editor menu is collapsed as usual" — the field itself is
// ALWAYS rendered (no whole-row expand/collapse); only the formatting-
// toolbar row collapses. (2) "clicking the oracle... generates an
// alert... but the value is not added" — the 🔮 icon is a direct roll-
// and-fill (data-where-field-roll, session.js's rollWhereDetailField, same
// immediate-replace convention as a Location's Sights/Smells/Sounds —
// rollLocationSensoryField), not a jump-to-browse link; an oracle table
// with no matching tag simply renders no icon at all (oracleLinkTagsFor
// still gates whether one exists). (3) "reapply the same arrow... but
// only collapse the editor menu and not the textbox too" — the toolbar
// toggle is richToolbarToggleHTML (mentionEditor.js), same as WHAT/WHY/HOW.
// A later direct follow-up ("apply that arrow architecture to all text
// editors") retired that function's earlier pencil glyph in favor of the
// same ◂ (collapsed) / ▾ (expanded) arrow pair used here from the start,
// so this call site needed no further change — it already matches. Label
// text and the icon group are two separate spans (field-label-text/
// field-label-actions) rather than relying on the icon-being-first-child
// CSS trick, so the icons stay right-aligned regardless of how many are
// present.
function whereDetailField(fieldKey, label, val, placeholder, doc, ui) {
  const toolbarKey = `where:${fieldKey}`;
  const collapsed = toolbarCollapsed(doc, ui, toolbarKey);
  const tags = oracleLinkTagsFor('where', fieldKey);
  const oracleIcon = tags
    ? `<button type="button" class="icon-btn icon-mono" data-where-field-roll="${fieldKey}" title="Roll ${tags.map(esc).join(', ')} and fill this field">${uiIcon('sparkle')}</button>`
    : '';
  return `<div class="field-label sm">
    <span class="field-label-row">
      <span class="field-label-text">${esc(label)}</span>
      <span class="field-label-actions">${oracleIcon}${richToolbarToggleHTML(toolbarKey, collapsed)}</span>
    </span>
    <div class="rich-field">${richToolbarHTML(toolbarKey, collapsed, { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-ctx="where.${fieldKey}" data-placeholder="${esc(placeholder)}">${buildMentionEditorHTML(doc, val)}</div></div>
  </div>`;
}
function whereDetailFieldsBlock(doc, ui) {
  const w = doc.context.where || {};
  return `<div class="threads where-detail-fields">
    ${whereDetailField('siteDescription', 'Site Description', w.siteDescription, 'e.g. Settlement edge…', doc, ui)}
    ${whereDetailField('surroundings', 'Immediate Surroundings', w.surroundings, 'e.g. Inside a building…', doc, ui)}
  </div>`;
}

// WHERE's docked-Faction-Events side panel (whole-card relocation, direct
// request — see factionEventsDockedInWhere's original comment history)
// keeps its exact logic, just returns a fragment now instead of wrapping
// a whole top-level view. The System/Star/Colony-Base/District quick-
// reference strip that used to render inline at the top of this section
// (a special header-row slot that doesn't exist anymore now that
// `dashboardSection` supplies the section's own header) now lives inside
// `whereLocationHierarchyBlock` instead — direct request, grouped under
// WHERE rather than its own separate block.
function whereSectionBody(doc, ui) {
  const body = `
    ${whereLocationHierarchyBlock(doc, ui)}
    ${whereDetailFieldsBlock(doc, ui)}
    ${locationFactionsBlock(doc, ui)}
    ${locationConflictsBlock(doc)}
    ${factionActivityHereBlock(doc)}`;
  if (!ui.factionEventsDockedInWhere) return body;
  const dockedPanel = renderFactionEvents(doc, {
    factionEventsDrafts: ui.factionEventsDrafts,
    factionEventsFactionFilterId: ui.factionEventsFactionFilterId,
    factionEventsLocationFilterId: ui.factionEventsLocationFilterId,
    factionEventsStepFactionId: ui.factionEventsStepFactionId,
    factionRoundHistoryOpen: ui.factionRoundHistoryOpen,
    conflictEscalationSuggestions: ui.conflictEscalationSuggestions,
    docked: true,
  });
  return `<div class="workspace-with-side">${body}<aside class="workspace-docked-panel">${dockedPanel}</aside></div>`;
}

// A Location Details entry's expanded detail body (Location type — the
// old "Object type" label, renamed per direct request — plus Sights/
// Smells/Sounds, plus — direct follow-up request — the old standalone
// "Location Story" section's own rich-text field, merged in here and
// relabeled "Regional faction activity" ("merge the 'Location Story' text
// field as part of the dropdown opened by the thumbnail arrow... remove
// Location Story as a separate section"). Same underlying
// loc.locationStory field/data-location-story attribute/placeholder as
// before, just relocated and re-headed; its own 💡 (data-suggest-faction-
// oracles) draws a #faction/#agenda oracle set (session.js's
// drawFactionActivityOracles) and pushes it onto the Advisor's Suggested
// oracles history stack (shell.js's pushSuggestedOracleEntry,
// copilotPanel.js). Split out from its thumbnail row for the same reason
// npcSceneDetailBody is split from actorThumb: the thumbnail row stays
// compact, the body renders full-width below the whole row when toggled
// open. Sector is dropped entirely (direct request — it's the Zone
// tied to the #system, shown once in row 1, not per-location).
function locationDetailBody(doc, ui, loc) {
  const toolbarKey = `location:${loc.id}:story`;
  return `<div class="npc-scene-card npc-scene-card-detail">
    <div class="section-head-row">
      <button type="button" class="entity-chip" data-entity-peek="${esc(loc.id)}">${esc(loc.name || 'Unnamed')}</button>
      <button type="button" class="icon-btn" data-location-details-toggle="${esc(loc.id)}" title="Collapse">${uiIcon('chevron-down')}</button>
    </div>
    <div class="npc-scene-card-body">
      <label class="field-label sm">Location type
        <select data-location-field="${esc(loc.id)}::objectType">
          <option value="">— unset —</option>
          ${LOCATION_OBJECT_TYPES.map((t) => `<option value="${esc(t)}" ${t === loc.objectType ? 'selected' : ''}>${esc(t)}</option>`).join('')}
        </select>
      </label>
      ${oracleFieldRow('Sights', loc.sights || '', `data-location-sensory-roll="${esc(loc.id)}::sights"`, `data-location-field="${esc(loc.id)}::sights"`, `data-location-sensory-clear="${esc(loc.id)}::sights"`)}
      ${oracleFieldRow('Smells', loc.smells || '', `data-location-sensory-roll="${esc(loc.id)}::smells"`, `data-location-field="${esc(loc.id)}::smells"`, `data-location-sensory-clear="${esc(loc.id)}::smells"`)}
      ${oracleFieldRow('Sounds', loc.sounds || '', `data-location-sensory-roll="${esc(loc.id)}::sounds"`, `data-location-field="${esc(loc.id)}::sounds"`, `data-location-sensory-clear="${esc(loc.id)}::sounds"`)}
      <div class="field-label sm">
        <span class="field-label-row">
          <span class="field-label-static">Regional faction activity</span>
          ${richToolbarToggleHTML(toolbarKey, toolbarCollapsed(doc, ui, toolbarKey))}
          <button type="button" class="icon-btn" data-suggest-faction-oracles="${esc(loc.id)}" title="Suggest relevant oracles in the Advisor">${uiIcon('lightbulb')}</button>
        </span>
        <div class="rich-field">${richToolbarHTML(toolbarKey, toolbarCollapsed(doc, ui, toolbarKey), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-location-story="${esc(loc.id)}" data-placeholder="How are factions operating here? What's brewing?">${buildMentionEditorHTML(doc, loc.locationStory)}</div></div>
      </div>
    </div>
  </div>`;
}

// WHERE's location hierarchy (direct follow-up requests, several rounds):
// Current Location's System/Star quick reference AND every other
// current location's Sights/Smells/Sounds details, CONSOLIDATED into one
// block instead of two separately-rendered pieces reading as "two
// different location tracking mechanisms." WHERE no longer has a Focus
// field or a tag/candidate-listbox picker either — like WHO's own
// Actors before it, "the current location(s)" is now the current scene's
// own curated list (scene.locationIds, scenes.js) via getCurrentWhereLocations,
// not text scanned for @mentions; the first entry is "the" primary
// location everywhere that concept is used.
//
// Two always-present sections (direct follow-up request): "System" (row
// 1) and "Location details" below it — never conditionally hidden on
// each other, so the System section is reachable even from a totally
// empty scene.
//
// Row 1 is the System: a thumbnail (entityThumb, "like the NPC
// thumbnail") left-aligned, with the resolved Star's name and "(Zone)
// Hex" (getHexZoneForLocation) in a two-line block to its right,
// vertically centered against the thumbnail. System/Star stay
// relationship-graph reads (getSystemForLocation/getStarForLocation,
// entities.js — "just use the Relationships for setting the choice"),
// never a stored/picked field themselves — but SETTING one up now goes
// through "New Location" (data-where-add-location, shell.js) instead of
// only a manual Relationships edit: it lists existing #system-tagged
// Locations to pick from, or — none exist — prompts to create one
// (scenes.js's setSceneSystem does the actual pick/link/replace, still
// landing on a real located_at edge or a self-#system-tagged anchor
// under the hood). The resolved row keeps its "🔗" too, for manually
// fixing/undoing the edge directly. With no System yet, the row is a
// blank thumbnail (actor-thumb-photo-empty, same visual language an NPC
// with no photo already uses) carrying a "+" instead of an initial
// letter, wired to that same New Location control.
//
// Below it, "Location details" is a sixth collapsible thumbnail group
// (collapsibleThumbGroup, "formatted like Protagonists") — ONE "+" (icon-
// only, "like the approach for NPCs" — direct follow-up request replacing
// the earlier "Pick location" text chip plus two separate role-specific
// Colony-Base/District "+"s with a single control) adds a Location entity
// to the scene's curated list (excluding #star/#system-tagged ones — those
// belong to row 1, not here) — MINUS whichever entry already appears as
// System/Star in row 1, so nothing repeats. addSceneLocation (scenes.js)
// enforces "ONE entity of each type" purely off the entity's own tags —
// picking a second #district (or #site, or #colony) swaps out the first
// rather than accumulating both; Colony-Base/District's own dedicated
// colonyBaseId/districtId fields are retired from this UI as a result
// (left inert in the schema, migration rule 5) — the tag-driven list is
// now the one mechanism for all of them. Each thumbnail carries a small
// top label (locationTypeTopLabel, above) reading "District" or "Site"
// when that tag applies, "for quick clarification" (direct request) —
// nothing else gets one. Each thumbnail also expands (locationDetailBody)
// to reveal Location type + Sights/Smells/Sounds; every entry's "✕"
// (data-scene-location-remove) drops it from the curated list.
// Whether places are grouped the fantasy way (realms, not star systems).
function isFantasyPlaces(doc) {
  return !isSciFiPlaces(doc && doc.settings);
}

function whereLocationHierarchyBlock(doc, ui) {
  const whereLocations = getCurrentWhereLocations(doc);
  if (!(doc.scenes || []).length) return '<div class="ws-placeholder">Continue Story (Advisor) to start a scene — Location tracking is per scene.</div>';
  const primary = whereLocations[0] || null;
  // A fantasy campaign's Realm is the place tagged as a world (or realm,
  // plane), found up from the Location (direct request, 2026-12-24): taking
  // the tag off unlinks it, and with no realm at all the row is not shown.
  const realms = isFantasyPlaces(doc);
  const system = primary ? (realms ? realmForLocation(doc, primary.id) : getSystemForLocation(doc, primary.id)) : null;
  const star = primary ? getStarForLocation(doc, primary.id) : null;
  const hideSystemRow = realms && !anyRealm(doc);
  // Direct follow-up request: "all scifi terms should be genre specific...
  // reference to 'Star' is only for scifi genre" — System/Star are sci-fi
  // astronomy vocabulary; a fantasy/D&D 5e campaign reads the same #system/
  // #star-tagged pair as a Realm and its Ruler instead (locationHierarchyTerms,
  // data/genrePacks.js — label swap only, the tags/mechanism are unchanged).
  const terms = locationHierarchyTerms(doc.settings && doc.settings.genrePack);

  // Row 1 (the System/Realm section) always renders now, even before any
  // scene location exists at all — "New Location" (below) is the one
  // entry point into picking or creating the scene's System, so it has
  // to be reachable from the very first, fully-empty state too, not only
  // once a Location Details anchor already exists.
  let systemRow;
  if (hideSystemRow) {
    systemRow = '';
  } else if (system) {
    const hz = getHexZoneForLocation(doc, system.id);
    const zoneHex = [hz.zone ? `(${esc(hz.zone)})` : '', hz.hex ? esc(hz.hex) : ''].filter(Boolean).join(' ');
    // The System's own name moved off the thumbnail (direct follow-up
    // request) — a plain photo/circle, no name underneath — to a new
    // first line in the info block, above the Star name; the thumbnail
    // itself grows to fill that block's full height (three lines: System/
    // Star/Zone+Hex) via CSS stretch instead of staying the small fixed
    // NPC-thumbnail size.
    const img = system.thumbnailId ? getGalleryImage(doc, system.thumbnailId) : null;
    const photo = img
      ? `<img class="actor-thumb-photo" src="${esc(imageSrc(img))}" alt="">`
      : `<span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${esc((system.name || '?').trim().slice(0, 1).toUpperCase())}</span>`;
    const noStarLabel = `<span class="dim small">No ${esc(terms.star)} linked</span>`;
    systemRow = `<div class="location-hierarchy-row">
      <div class="location-hierarchy-thumb">
        <button type="button" class="actor-thumb" data-open-entity="${esc(system.id)}" title="${esc(system.name || 'Unnamed')}">${photo}</button>
      </div>
      <div class="location-hierarchy-info">
        <div class="location-hierarchy-system">${esc(system.name || 'Unnamed')}</div>
        <div class="location-hierarchy-star">${star ? esc(star.name || 'Unnamed') : noStarLabel}</div>
        <div class="location-hierarchy-zonehex dim small">${zoneHex || '—'}</div>
      </div>
      <button type="button" class="icon-btn" data-location-edit-relationships="${esc(primary.id)}" title="Edit ${esc(terms.system)}/${esc(terms.star)} via Relationships (Entities)">${uiIcon('link')}</button>
    </div>`;
  } else {
    systemRow = `<div class="location-hierarchy-row">
      <div class="actor-thumb-wrap">
        <div class="actor-thumb-circle">
          <button type="button" class="actor-thumb" data-where-add-location title="Select or create the ${esc(terms.system)}">
            <span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${uiIcon('plus')}</span>
          </button>
        </div>
        <span class="actor-thumb-name">Select ${esc(terms.system)}</span>
      </div>
    </div>`;
  }

  const skipIds = new Set([system && system.id, star && star.id].filter(Boolean));
  const entries = whereLocations.filter((l) => !skipIds.has(l.id));

  const expandedSet = (ui && ui.expandedLocationDetails) || new Set();
  const thumbs = entries.map((loc) => entityThumb(doc, loc, {
    removeAttrHtml: `data-scene-location-remove="${esc(loc.id)}"`,
    expandAttrHtml: `data-location-details-toggle="${esc(loc.id)}"`,
    expanded: expandedSet.has(loc.id),
    topLabel: locationTypeTopLabel(loc),
  })).join('');

  const locationDetailsGroup = collapsibleThumbGroup(ui, {
    key: 'where:location-details', label: 'Location details', count: entries.length,
    helpKey: 'where:location-details',
    hint: `Locations in the current scene, not counting the ${esc(terms.system)} above — one per type (picking a second #district or #site replaces the first). Drag a Location entity in from Entities to add it the same way.`,
    headerExtra: `<button type="button" class="icon-btn" data-entity-picker-open="location-current" title="Add a Location">${uiIcon('plus')}</button>`,
    // Direct follow-up request: "allow drag of entities into sections
    // designed to load and list them... Locations to 'WHERE it happens'"
    // — a Cast entity row's own drag (data-drag-entity, ENTITY_DRAG_TYPE)
    // dropped here adds it the same way the "+" picker does
    // (completeLocationEntityDrop, shell.js); a dedicated attribute name
    // (not WHO's own data-drop-actor-group) since "current" isn't one of
    // WHO's protagonist/antagonist/bystander kinds.
    dropGroup: 'current', dropAttr: 'data-drop-location-group',
    body: `${entries.length ? `<div class="actor-thumb-row">${thumbs}</div>` : '<p class="dim small">None yet.</p>'}
      ${entries.filter((l) => expandedSet.has(l.id)).map((l) => locationDetailBody(doc, ui, l)).join('')}`,
  });

  return `
    <div class="workspace-mini-section current-location-banner">${systemRow}</div>
    ${locationDetailsGroup}`;
}

// Direct follow-up request: "Add a '+' icon button to the 'WHAT is
// happening' section row that adds a Conflict entity as a chip under the
// Situation textbox." Same header-row "+" convention whoHeaderExtra above
// already established, opening the shared entity-picker overlay
// (data-entity-picker-open="what-conflict", shell.js) filtered to Conflict
// entities instead of a bespoke picker.
function whatHeaderExtra() {
  return `<button type="button" class="icon-btn" data-entity-picker-open="what-conflict" title="Attach an Encounter">${uiIcon('plus')}</button>`;
}

// A Conflict chip attached to WHAT (context.what.entityIds — the exact
// same generic entityIds array/addContextEntity/removeContextEntity every
// other context question already has, WHAT just never had a picker
// writing to it before this). Direct follow-up request: "When click on
// the chip, it opens a box with fields from the Conflict entity record...
// clicking the title of the Conflict opens the entity editor to that
// record. otherwise the chip just opens the box" — the chip itself
// (data-what-conflict-toggle) only ever toggles the detail box; the
// title INSIDE that box (data-open-entity) is the one thing that opens
// the real Entity Editor.
function whatConflictsBlock(doc, ui) {
  const ids = (doc.context.what && doc.context.what.entityIds) || [];
  const conflicts = ids.map((id) => getEntity(doc, id)).filter((e) => e && e.type === 'conflict');
  if (!conflicts.length) return '';
  const expandedSet = (ui && ui.expandedWhatConflicts) || new Set();
  const chips = conflicts.map((c) => `
    <button type="button" class="entity-chip ${expandedSet.has(c.id) ? 'active' : ''}" data-what-conflict-toggle="${esc(c.id)}" title="${esc(c.name) || 'Unnamed'}">${esc(c.name) || 'Unnamed'}</button>`).join('');
  const bodies = conflicts.filter((c) => expandedSet.has(c.id)).map((c) => whatConflictDetailBody(c)).join('');
  return `<div class="workspace-mini-section">
    <div class="entity-chips">${chips}</div>
    ${bodies}
  </div>`;
}

// Exact field order per direct request: Conflict status, "What people say
// it's about" (statedCause), "What's actually driving it" (rootCause),
// "Why the gap matters" (causeGapHook), "Someone innocent gets hurt
// regardless" (thirdPartyCasualty), then the session hooks list. Every
// input commits through data-conflict-field="<entityId>::<field>"
// (shell.js) — a NEW entity-scoped attribute, not the Entity Editor's own
// data-entity-field (which always targets doc.entities.activeId, the
// WRONG entity here — the GM is looking at WHAT, not Cast). Session hooks
// reuse the Entity Editor's own conflict-hook attributes verbatim
// (data-conflict-hook-toggle/-remove/-input/-add), which already carry
// an explicit entity id the same way.
function whatConflictDetailBody(c) {
  const hookRows = (c.sessionHooks || []).map((h) => `<div class="thread-row">
      <span class="thread-name"><label><input type="checkbox" data-conflict-hook-toggle="${esc(c.id)}::${esc(h.id)}" ${h.used ? 'checked' : ''}> <span class="${h.used ? 'dim small' : ''}">${esc(h.text)}</span></label></span>
      <span class="thread-actions"><button class="icon-btn" data-conflict-hook-remove="${esc(c.id)}::${esc(h.id)}" title="Remove">${uiIcon('x')}</button></span>
    </div>`).join('');
  return `<div class="npc-scene-card npc-scene-card-detail">
    <div class="section-head-row">
      <button type="button" class="entity-chip" data-entity-peek="${esc(c.id)}">${esc(c.name) || 'Unnamed'}</button>
      <span class="entity-chip-row">
        <button type="button" class="icon-btn" data-what-conflict-remove="${esc(c.id)}" title="Detach from WHAT (does not delete the Conflict)">${uiIcon('x')}</button>
      </span>
    </div>
    <div class="npc-scene-card-body">
      <label class="field-label sm">Status
        <select data-conflict-field="${esc(c.id)}::status">${CONFLICT_STATUS_OPTIONS.map(([v, l]) => `<option value="${esc(v)}" ${c.status === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      </label>
      <label class="field-label sm">What people say it's about
        <input data-conflict-field="${esc(c.id)}::statedCause" value="${esc(c.statedCause)}" placeholder="The public story">
      </label>
      <label class="field-label sm">What's actually driving it
        <input data-conflict-field="${esc(c.id)}::rootCause" value="${esc(c.rootCause)}" placeholder="The real reason">
      </label>
      <label class="field-label sm">Why the gap matters
        <input data-conflict-field="${esc(c.id)}::causeGapHook" value="${esc(c.causeGapHook)}" placeholder="What happens if the party notices">
      </label>
      <label class="field-label sm">Impact on someone innocent regardless
        <input data-conflict-field="${esc(c.id)}::thirdPartyCasualty" value="${esc(c.thirdPartyCasualty)}" placeholder="Who, and how">
      </label>
      <span class="field-label-static">Session hooks</span>
      ${hookRows || '<p class="dim small">None yet.</p>'}
      <div class="rel-add">
        <input data-conflict-hook-input="${esc(c.id)}" placeholder="New session hook…">
        <button class="btn ghost sm" data-conflict-hook-add="${esc(c.id)}">+ Add</button>
      </div>
    </div>
  </div>`;
}

// Threat/Mystery/Stress/Resources/Reputation dials now live once, in the
// Dashboard's own header (below) — not duplicated here.
function whatSectionBody(doc, ui) {
  const c = doc.context.what;
  return `
    <div class="field-label">
      <span class="field-label-row">Situation${richToolbarToggleHTML('what:situation', toolbarCollapsed(doc, ui, 'what:situation'))}</span>
      <div class="rich-field">${richToolbarHTML('what:situation', toolbarCollapsed(doc, ui, 'what:situation'), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-ctx="what.situation" data-placeholder="What is unresolved right now?">${buildMentionEditorHTML(doc, c.situation)}</div></div>
    </div>
    ${whatConflictsBlock(doc, ui)}
    ${encounterFieldsBlock(doc, ['status', 'statedCause', 'precipitatingIncident'])}
    <label class="field-label">Intent
      <select data-ctx="what.intent">
        ${INTENTS.map((i) => `<option ${i === c.intent ? 'selected' : ''}>${i}</option>`).join('')}
      </select>
    </label>
    <div class="shift-actions">
      <button class="chip" data-suggest-oracles title="Suggest Oracle tables in the Advisor, based on Intent and Scene Details"><span class="icon-mono">${uiIcon('sparkle')}</span> Suggest oracles</button>
    </div>
    ${lastScene(doc, ui)}
    ${worldFlagsBlock(doc)}`;
}

function whySectionBody(doc, ui) {
  return `
    ${summaryField('why', doc.context.why.summary, 'The current goal or stakes…', doc, ui)}
    <div class="shift-actions">
      <button class="chip" data-shift-prompt="Set Objective">${uiIcon('target')} Set Objective</button>
    </div>
    ${encounterFieldsBlock(doc, ['rootCause', 'causeGapHook', 'deepRootSummary', 'partyLeverage'])}
    ${threadsBlock(doc)}
    ${foreshadowingBlock(doc)}`;
}

// Activity itself is edited once, in the Composer header (below); the
// Suggested Rules Lens it drives now lives in the Advisor (copilotPanel.js)
// alongside every other suggestion-generating control.
function howSectionBody(doc, ui) {
  return `
    ${summaryField('how', doc.context.how.summary, 'Exploration, combat, social, downtime…', doc, ui)}
    <div class="shift-actions">
      <button class="chip" data-shift="Advance Time">${uiIcon('timer')} Advance Time</button>
    </div>
    ${encounterFieldsBlock(doc, ['sessionHooks', 'lastDeescalationAttempt', 'gmNotes'])}
    ${battleSectionsHtml(doc, ui)}`;
}

// Battle Conditions and Battle Results (direct request, 2026-12-25;
// domain/battle.js): every combat modifier in play, gathered from the
// enemies' traits, the party's backgrounds and the place, or picked from the
// rulebook's glossary and tables; and how the fight ended. Each row is plain
// text to work by hand; its modifiers show as badges and add up per side,
// and the Combat Tracker rolls with them.
function battleSectionsHtml(doc, ui) {
  const encId = composerEncounterFields(doc).id;
  if (!encId) return `<h4 class="field-label-static">Battle Conditions</h4><p class="dim small">Save the Encounter to track its Battle Conditions and Battle Results.</p>`;
  const tables = campaignRulebookTables(doc, currentRulebookTables());
  const tableSelect = (list, cats, re) => {
    const pick = tables.filter((t) => cats.includes(t.category) && (!re || re.test(t.title)));
    if (!pick.length) return '';
    return '<select data-battle-roll-table="' + esc(encId) + '::' + list + '" aria-label="Roll a rulebook table into this list"><option value="">Roll a table…</option>'
      + pick.map((t) => '<option value="' + esc(t.bookId + '::' + t.id) + '">' + esc(t.book + ' · ' + t.title) + '</option>').join('') + '</select>';
  };
  const term = (text) => String(text || '').replace(/^[^:]{1,40}:\s*/, '').replace(/\s*\(.*$/, '');
  const rowHtml = (list, r) => {
    const mods = parseModifiers(r.text);
    const key = esc(encId) + '::' + list + '::' + esc(r.id);
    const pickSel = list === 'conditions'
      ? '<select data-battle-side="' + key + '" aria-label="Who it affects">' + BATTLE_SIDES.map((s) => '<option value="' + s.key + '"' + (r.side === s.key ? ' selected' : '') + '>' + esc(s.label) + '</option>').join('') + '</select>'
      : '<select data-battle-kind="' + key + '" aria-label="Kind of result">' + BATTLE_RESULT_KINDS.map((k) => '<option value="' + k.key + '"' + (r.kind === k.key ? ' selected' : '') + '>' + esc(k.label) + '</option>').join('') + '</select>';
    const friendBtn = list === 'results' && r.kind === 'friend'
      ? '<button type="button" class="btn ghost sm" data-battle-friend="' + esc(encId) + '::' + esc(r.id) + '" title="Add to the Party\'s Friends">' + uiIcon('user-plus') + ' To Friends</button>' : '';
    return '<div class="battle-row">'
      + '<div class="battle-row-head">' + pickSel + ' ' + glossaryTip(term(r.text)) + ' ' + modBadges(mods) + friendBtn
      + '<button type="button" class="icon-btn battle-row-remove" data-battle-remove="' + key + '" title="Remove" aria-label="Remove">' + uiIcon('x') + '</button></div>'
      + '<textarea class="thread-name-input oracle-field-textarea" rows="1" data-battle-text="' + key + '">' + esc(r.text) + '</textarea></div>';
  };
  const conds = battleRows(doc, encId, 'conditions');
  const results = battleRows(doc, encId, 'results');
  const mods = battleModifiers(doc, encId);
  const totals = (list) => {
    const s = sumModifiers(list);
    const parts = ROLL_STATS.concat(['initiative', 'morale', 'injury']).filter((k) => s[k]).map((k) => formatModifier({ stat: k, value: s[k] }));
    return parts.length ? parts.join(', ') : 'none';
  };
  return `
    <div class="battle-section">
      <div class="statblock-head"><h4>Battle Conditions ${helpTip("Everything that changes how this fight goes: the enemies' traits, the party's backgrounds, the place, the weather, any situational rule. Each line is plain text; the modifiers in it show as badges and the Combat Tracker adds them to its rolls for that side.")}</h4>
        <button type="button" class="btn ghost sm" data-battle-gather="${esc(encId)}" title="Add the enemies' traits, the party's backgrounds and the place's conditions">${uiIcon('download')} Gather</button>
        <button type="button" class="icon-btn" data-battle-open-glossary title="Look up a rule in the Glossary" aria-label="Look up a rule in the Glossary">${uiIcon('book-open')}</button></div>
      <p class="small battle-totals"><span class="dim">Party:</span> ${esc(totals(mods.party))} · <span class="dim">Enemy:</span> ${esc(totals(mods.enemy))}</p>
      <div class="battle-rows">${conds.map((r) => rowHtml('conditions', r)).join('') || '<p class="dim small">No conditions yet.</p>'}</div>
      <div class="entity-add-row"><input class="doc-tag-input" data-battle-add="${esc(encId)}::conditions" placeholder="Add a condition, e.g. Fog: -1 to Hit…">${tableSelect('conditions', ['encounter', 'campaign'], /condition|weather|terrain|trait|feature|hazard|environment|deployment|notable|ploy|event/i)}</div>
    </div>
    <div class="battle-section">
      <div class="statblock-head"><h4>Battle Results ${helpTip('How the fight ended: rewards, injuries, loot, and any Friend won. A Friend row can be added to the Party\'s Friends.')}</h4></div>
      <div class="battle-rows">${results.map((r) => rowHtml('results', r)).join('') || '<p class="dim small">No results yet.</p>'}</div>
      <div class="entity-add-row"><input class="doc-tag-input" data-battle-add="${esc(encId)}::results" placeholder="Add a result, e.g. Friend: the miller…">${tableSelect('results', ['injury', 'reward'], null)}</div>
    </div>`;
}

// The Storyboard's two persistent panels (design/UX-ROADMAP.md Step 2;
// terminology per requirements/functional-requirements-v3.md): Composer
// (build the scene — the 5 former WHO/WHERE/WHAT/WHY/HOW tabs, now open/
// collapsible `dashboardSection`s) and Navigator (everything tracked
// outside a PC's own sheet, plus a scene-at-a-glance summary). Previously
// one combined "Story Dashboard" card with an internal 2-column grid; now
// two real sibling cards so each can be addressed (and, at a compact
// viewport, shown/hidden) independently. `.storyboard-grid` (styles/
// cockpit.css) lays them out side by side — desktop only now.
//
// Compact widths — phone AND tablet (design/UX-ROADMAP.md Steps 4/5): this
// whole render is hidden by CSS and shell.js skips calling it at all
// (isCompactTab()) — Composer and Navigator instead render via their own
// exported *BodyHtml functions below, as permanently-pinned tabs sharing
// the same panel drawers use, so each is reachable on its own instead of
// requiring a very long scroll past whichever card is taller (the bug
// two-column position:sticky had, and the bug plain stacking still had —
// a phone user could reach Composer but Navigator was effectively
// unreachable below it; tablet has the same "no room for 3 columns plus a
// drawer side by side" problem desktop doesn't, so it gets the identical
// treatment rather than a third, separate layout).
//
// Rules Profiles (design/adr/rules-profiles-multi-campaign.md): which
// content fills Composer/Navigator/Advisor is now a per-profile choice, not
// fixed to this file's own two bodies below — shell.js owns resolving a
// position's assigned content id (built-in, or any other module) and
// assembling the two-column grid, since that dispatch needs renderDrawer()
// (drawers/index.js) and renderCopilot() (copilotPanel.js) alongside these,
// which this file can't import without a circular dependency (drawers/
// index.js already imports this file's dashboardSection helpers indirectly
// via factionEvents.js). `positionCardHtml` below is the shared chrome
// shell.js wraps ANY position's content in, built-in or not.
export function positionCardHtml(title, body, extraClass) {
  return card(title, '', body, extraClass);
}

// The Encounter form's five sections, in order: also the steps of the Encounter
// wizard (direct request, 2026-11-08: "a button with a wand with stars icon
// ... that prompts to run a wizard that steps through populating the
// sections of the composer").
export const COMPOSER_STEPS = [
  { key: 'who', title: 'WHO is here', lead: 'People and factions in play.', body: (d, u) => whoSectionBody(d, u), extra: () => whoHeaderExtra() },
  { key: 'where', title: 'WHERE it happens', lead: 'The place the scene is set.', body: (d, u) => whereSectionBody(d, u) },
  { key: 'what', title: 'WHAT is happening', lead: 'The active situation.', body: (d, u) => whatSectionBody(d, u), extra: () => whatHeaderExtra() },
  { key: 'why', title: 'WHY they are here', lead: 'The objective driving the party, tracked as progress clocks.', body: (d, u) => whySectionBody(d, u) },
  { key: 'how', title: 'HOW it plays', lead: 'Mode and pacing for the current scene.', body: (d, u) => howSectionBody(d, u) },
];

// The common "copy" icon: two overlapping boxes, the front one white
// (direct request, 2026-11-12). currentColor outlines, so it suits both looks.
export const COPY_ICON = '<svg class="copy-icon" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="1.75" y="1.75" width="8.5" height="9.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="5.75" y="4.75" width="8.5" height="9.5" rx="1.5" fill="#fff" stroke="currentColor" stroke-width="1.3"/></svg>';

// The Encounter form's toolbar (direct requests, 2026-11-08 / 2026-11-12):
// 💾 saves (a brand-new Encounter Composer becomes a record; a saved one also
// saves as it's edited), ✨ runs the wizard, and the copy icon copies
// everything as a prompt for an AI client (domain/encounters.js). In the
// Encounter panel it also carries the name, 📂 and ＋ New; in Cast (where the
// title row holds the name) a record that isn't the current Encounter gets
// 📌 Make current instead.
// Every Encounter needs scene details, a place and NPCs (domain/nextBeat.js
// encounterReadiness). Each item is ticked or, when missing, a link to the
// Composer tab where it is filled in.
const CHECK_TAB = { scene: 'what', location: 'where', npcs: 'who' };
function encounterChecklistHtml(doc, id) {
  const items = encounterReadiness(doc, id);
  if (!items.length) return '';
  return `<div class="encounter-checklist" aria-label="What this Encounter needs">${items.map((r) => {
    if (r.ok) return `<span class="chip sm done">${uiIcon('check')} ${esc(r.label)}</span>`;
    const tab = COMPOSER_STEPS.findIndex((s) => s.key === CHECK_TAB[r.key]);
    return `<button type="button" class="chip sm missing" data-composer-tab="${tab}" title="Add this on the ${esc(CHECK_TAB[r.key].toUpperCase())} tab">${uiIcon('plus')} ${esc(r.label)}</button>`;
  }).join('')}</div>`;
}

function composerToolbarHtml(ui, doc) {
  const wizard = Number.isInteger(ui.composerWizardStep);
  const form = ui.encounterForm || null;
  const inCast = !!(form && form.inCast);
  const enc = doc ? composerEncounterFields(doc) : { id: null, name: '' };
  const editing = enc.id && doc && getEntity(doc, enc.id);
  const saveTitle = editing ? 'Save Encounter' : 'Save as Encounter';
  const head = inCast ? '' : `<div class="composer-encounter-head">
    <label class="field-label sm composer-encounter-name">${editing ? 'Encounter' : 'Encounter Composer'}
      <input data-composer-encounter-field="name" value="${esc(enc.name)}" placeholder="${editing ? 'Unnamed' : 'Named from the situation if left blank'}">
    </label>
    ${editing ? `<button type="button" class="icon-btn" data-open-entity="${esc(enc.id)}" title="Open the saved Encounter record in Entities (it's already saved; this only opens it)" aria-label="Open the Encounter record">${uiIcon('folder-open')}</button>` : ''}
  </div>${editing ? encounterChecklistHtml(doc, enc.id) : ''}`;
  const castNote = !inCast ? ''
    : form.current
      ? `<span class="chip sm encounter-current-chip" title="This is the current Encounter: the Encounter panel shows it too">${uiIcon('pin')} Current</span>`
      : `<button type="button" class="btn ghost sm" data-encounter-to-composer="${esc(form.id)}" data-encounter-unscoped title="Make this the current Encounter: the scene, and the Encounter panel">${uiIcon('pin')} Make current</button>`;
  return `${head}
  <div class="composer-toolbar">
    <button type="button" class="icon-btn" data-composer-add-encounter title="${saveTitle}" aria-label="${saveTitle}">${uiIcon('save')}</button>
    ${editing && !inCast ? `<button type="button" class="btn ghost sm" data-composer-new-encounter title="Start a new Encounter Composer (the scene stays as it is)">${uiIcon('plus')} New</button>` : ''}
    ${castNote}
    <button type="button" class="icon-btn composer-wizard-btn ${wizard ? 'active' : ''}" data-composer-wizard="${wizard ? 'stop' : 'start'}" title="${wizard ? 'Leave the Encounter wizard' : 'Encounter wizard: questions and oracle suggestions for each step'}" aria-label="Encounter wizard">${uiIcon('wand-sparkles')}</button>
    <button type="button" class="icon-btn" data-composer-copy-prompt title="Copy everything in this Encounter as a prompt for an AI client (to write the encounter’s description)" aria-label="Copy AI prompt">${COPY_ICON}</button>
  </div>`;
}

// Asked when the Composer opens and the campaign has no Encounter yet.
function composerWizardOfferHtml() {
  return `<div class="drawer-note composer-wizard-offer">
    <span>${uiIcon('wand-sparkles')} No encounters yet. Build the first one step by step?</span>
    <button type="button" class="btn sm" data-composer-wizard="start">Open the Encounter Composer</button>
    <button type="button" class="btn ghost sm" data-composer-wizard="dismiss">Not now</button>
  </div>`;
}

function activitySelectHtml(doc) {
  const activity = doc.context.how.activity || '';
  return `
    <label class="field-label sm">Activity
      <select data-ctx="how.activity">
        <option value="">— none set —</option>
        ${ACTIVITIES.map((a) => `<option value="${a.id}" ${a.id === activity ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}
      </select>
    </label>`;
}

// The Composer is tabbed (direct request, 2026-11-09: "apply the tab format
// of the Encounter wizard as the default layout"): a WHO/WHERE/WHAT/WHY/HOW
// strip, one section shown at a time (ui.composerTab, shell.js). A filled
// section's tab is marked done. The Encounter wizard is the same tabs plus a
// guide over the section: the step's questions, oracle tables suggested for
// it (domain/encounters.js wizardOracleSuggestions) that roll in place and
// can be kept into the step's field (or, at WHO, made into an NPC), and
// Back / Next, with Save as Encounter on the last step.
function composerTabIndex(ui) {
  const raw = Number.isInteger(ui.composerWizardStep) ? ui.composerWizardStep : ui.composerTab;
  return Math.max(0, Math.min(COMPOSER_STEPS.length - 1, Number.isInteger(raw) ? raw : 0));
}

function composerTabsHtml(doc, i) {
  return `<ol class="composer-wizard-steps composer-tabs" role="tablist">${COMPOSER_STEPS.map((s, n) => {
    const filled = !!contextSummary(doc.context, s.key).replace(/<[^>]+>/g, '').trim();
    const cls = [n === i ? 'active' : '', filled ? 'done' : ''].filter(Boolean).join(' ');
    return `<li class="${cls}"><button type="button" class="link-btn" role="tab" aria-selected="${n === i}" data-composer-tab="${n}" title="${esc(s.title)}">${esc(s.key.toUpperCase())}</button></li>`;
  }).join('')}</ol>`;
}

function composerWizardOracleRow(stepKey, m, ui) {
  const key = `${stepKey}::${m.path.join('>')}`;
  const label = m.path[m.path.length - 1];
  const result = ui.composerWizardResults && ui.composerWizardResults[key];
  const fields = (ENCOUNTER_WIZARD_GUIDE[stepKey] && ENCOUNTER_WIZARD_GUIDE[stepKey].fields) || [];
  const chosen = (ui.composerWizardTargets && ui.composerWizardTargets[key]) || m.target;
  const useLabel = chosen === 'npc' ? `${uiIcon('plus')} NPC` : `${uiIcon('check')} Use`;
  const useTitle = chosen === 'npc' ? 'Make this an NPC, then choose their role in the scene' : 'Add this to the chosen field';
  const menu = fields.length > 1 ? `<select class="composer-wizard-target" data-composer-wizard-target="${esc(key)}" aria-label="Where to put it">${fields.map(([t, l]) => `<option value="${esc(t)}" ${t === chosen ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : '';
  return `<div class="composer-wizard-oracle">
    <button type="button" class="chip sm" data-composer-wizard-roll="${esc(key)}" data-wizard-tag="${esc(m.tag)}" title="Roll ${esc(m.path.join(' → '))}">${uiIcon('dices')} ${esc(label)}</button>
    ${result ? `<span class="composer-wizard-result idea">${ideaMark()} ${esc(result.text)}</span>
      <span class="composer-wizard-result-actions">
        ${menu}
        <button type="button" class="btn sm" data-composer-wizard-use="${esc(key)}" title="${useTitle}">${useLabel}</button>
        <button type="button" class="icon-btn" data-composer-wizard-journal="${esc(key)}" title="Add to the Journal" aria-label="Add to the Journal">${uiIcon('book-open')}</button>
        <button type="button" class="icon-btn" data-composer-wizard-discard="${esc(key)}" title="Discard" aria-label="Discard">${uiIcon('x')}</button>
      </span>` : ''}
  </div>`;
}

function composerWizardGuideHtml(doc, ui, step, i) {
  const guide = ENCOUNTER_WIZARD_GUIDE[step.key] || { prompts: [] };
  const offset = (ui.composerWizardOffset && ui.composerWizardOffset[step.key]) || 0;
  const suggestions = wizardOracleSuggestions(doc, step.key, { offset });
  return `<div class="composer-wizard-guide">
    <div class="composer-wizard-head">
      <strong>${uiIcon('wand-sparkles')} ${composerEncounterFields(doc).id ? 'Encounter wizard' : 'Encounter Composer'}</strong>
      <span class="dim small">Step ${i + 1} of ${COMPOSER_STEPS.length}: ${esc(step.title)}</span>
    </div>
    ${guide.hint ? `<p class="dim small composer-wizard-hint">${esc(guide.hint)}</p>` : ''}
    <ul class="composer-wizard-prompts">${guide.prompts.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
    ${suggestions.length ? `<div class="oracle-links-block">
      <div class="oracle-links-head">Suggested oracles
        <button type="button" class="link-btn small" data-composer-wizard-more="${esc(step.key)}" title="Show other oracle tables for this step">${uiIcon('shuffle')} Others</button>
      </div>
      ${suggestions.map((m) => composerWizardOracleRow(step.key, m, ui)).join('')}
    </div>` : ''}
  </div>`;
}

function composerWizardNavHtml(i, editing) {
  const last = i === COMPOSER_STEPS.length - 1;
  return `<div class="composer-wizard-nav">
      <button type="button" class="btn ghost sm" data-composer-tab="${i - 1}" ${i === 0 ? 'disabled' : ''}>${uiIcon('arrow-left')} Back</button>
      ${last
        ? `<button type="button" class="btn sm" data-composer-add-encounter data-composer-wizard-finish>${uiIcon('check')} ${editing ? 'Save Encounter' : 'Save as Encounter'}</button>`
        : `<button type="button" class="btn sm" data-composer-tab="${i + 1}">Next ${uiIcon('arrow-right')}</button>`}
    </div>`;
}

// The Encounter entity form (direct request, 2026-11-12): the Encounter
// panel renders it for the current Encounter, and Cast renders it for any
// Encounter record (shell.js encounterFormHtml, ui.encounterForm set) with
// `doc` already showing that record as the scene.
export function composerBodyHtml(doc, ui) {
  const wizard = Number.isInteger(ui.composerWizardStep);
  const inCast = !!(ui.encounterForm && ui.encounterForm.inCast);
  const i = composerTabIndex(ui);
  const step = COMPOSER_STEPS[i];
  const open = { ...ui, expandedDashboardSections: new Set([...(ui.expandedDashboardSections || []), step.key]) };
  return `<div class="composer-body">
    ${composerToolbarHtml(ui, doc)}
    ${!wizard && !inCast && ui.composerWizardOffer ? composerWizardOfferHtml() : ''}
    ${composerTabsHtml(doc, i)}
    ${wizard ? composerWizardGuideHtml(doc, ui, step, i) : ''}
    ${step.key === 'how' ? activitySelectHtml(doc) : ''}
    ${dashboardSection(step.key, step.title, step.lead, step.body(doc, open), doc, open, step.extra ? step.extra() : '', { tabbed: true })}
    ${wizard ? composerWizardNavHtml(i, !!composerEncounterFields(doc).id) : ''}
  </div>`;
}

// The Navigator answers three questions, in order (GRAPHIC-DESIGN-SPEC 5.4):
// what is happening, what needs you, what's next.
export function navigatorBodyHtml(doc, ui) {
  const group = (id, title, html) => `<section class="nav-group" aria-labelledby="nav-group-${id}"><h3 class="nav-group-title" id="nav-group-${id}">${title}</h3>${html}</section>`;
  const trackers = dashboardTrackersBlock(doc);
  const workflow = navigatorWorkflowBlock(doc, ui);
  // Reorganized (direct request, 2026-12-30, design/test_screenshots_ignore/
  // navigator_mashup.png): the Story card carries the Campaign Turn, the
  // scene and its Encounter, the Encounter's notes, "Need inspiration?"
  // (what was the Advisor's and the Generators), the Encounter's status and
  // turn steps and the summary; the trackers follow it. What needs you holds
  // the Factions card; What's next is the Campaign Workflow.
  return `
    ${group('now', 'What is happening', `${navigatorStoryCard(doc, ui)}
    ${trackers.trim() ? `<div class="nav-trackers">${trackers}</div>` : ''}`)}
    ${group('needs', 'What needs you', navigatorNeedsBlock(doc, ui))}
    ${workflow ? group('next', "What's next", workflow) : ''}
  `;
}

// Decisions waiting on the GM: the factions' Review Queue, a Faction Turn
// that is due, and the Factions card.
function navigatorNeedsBlock(doc, ui) {
  const hasFactions = !!listMovingFactions(doc).length;
  const att = hasFactions ? factionAttention(doc) : { items: [], count: 0 };
  const due = hasFactions ? factionTurnDue(doc) : {};
  // The last Faction Turn had nobody move, so some factions grew on their
  // own (factionTurn.js quietDevelopmentActions; direct request, 2026-12-24).
  const runs = ((doc.factions && doc.factions.runs) || []).filter((r) => r.status !== 'superseded' && r.status !== 'discarded');
  const last = runs[runs.length - 1];
  const grew = hasFactions && last && last.quietDevelopment;
  const factions = navigatorFactionsCard(doc, ui);
  if (!att.items.length && !due.due && !grew && !factions) return '<p class="nav-calm dim small">Nothing is waiting for you.</p>';
  return `<div class="nav-needs">
    ${att.items.length ? `<div class="fx-nav-watch"><div class="dim small">Needs you ${attentionBadge(att)}</div>${att.items.map((i) => `<div class="fx-row small">${impactChip(i.impact)} ${esc(i.title)}</div>`).join('')}<button type="button" class="btn ghost sm" data-fx-open-review>Review (${att.count})</button></div>` : ''}
    ${due.due ? `<div class="fx-due small due">◆ Faction Turn due · ${esc(due.reason)}</div>` : ''}
    ${grew ? `<div class="fx-nav-watch"><div class="small">◆ Factions are evolving on their own: no faction moved, so ${esc(last.actions.map((a) => (getEntity(doc, a.factionId) || {}).name || 'a faction').join(', '))} grew.</div><div class="dim small">Give them associations as they change: allies and rivals, the places they hold, the people who serve them.</div></div>` : ''}
    ${factions}
  </div>`;
}

// Direct follow-up request: "Incorporate the campaign workflow
// functionality of 5LFB and 5PFH currently in Campaign Guide under the
// Campaign panel into the Navigator as a workflow manager... The Navigator
// should be the guide for users to step through decisions." Placed FIRST
// (above Scene Summary) per that framing. Deliberately a DUPLICATE, not a
// replacement — reuses the Campaign panel's own existing data-attributes
// for Prev/Next (data-turn-step-next/-prev et al, drawers/index.js's
// TURN_STEP_NAV_ATTRS) and "Start"/add-to-journal (data-turn-step-start et
// al) verbatim, so advancing or logging a step from here has the exact
// same effect as from the Campaign panel — one shared shell.js handler per
// action, not a second parallel implementation. Each slot renders its own
// card only when BOTH its Game System is activated (same gate the
// Campaign panel's own COLONY_PANEL_TABS already uses) AND it actually has
// a current step (getCurrentTurnStep returns null with no list assigned).
// turnAttr/turnValue (direct follow-up request: "include the Campaign Turn
// field with the Campaign Workflow addition to Navigator... bundled
// together wherever deployed") — Colony's Campaign Turn is a real
// setColonyField-backed campaign field (same data-colony-field="campaignTurn"
// attribute the Campaign panel's own campaignTurnRowHtml uses, including
// shell.js's own "log a Journal entry when it actually changes" behavior
// on that exact attribute); Starship/Warband are each a simpler
// party.<slot>CampaignTurn counter with no such logging — both asymmetries
// are the Campaign panel's own existing behavior, unchanged, just reused
// verbatim here rather than re-implemented.
const WORKFLOW_SLOTS = [
  { slot: 'colony', system: 'planetfall', label: 'Colony', nav: ['data-turn-step-prev', 'data-turn-step-next'], start: 'data-turn-step-start', turnAttr: 'data-colony-field="campaignTurn"', turnValue: (doc) => getColonyFields(doc).campaignTurn },
  { slot: 'starship', system: 'fivepfh', label: 'Starship', nav: ['data-starship-turn-step-prev', 'data-starship-turn-step-next'], start: 'data-starship-turn-step-start', turnAttr: 'data-starship-campaign-turn', turnValue: (doc) => (doc.party && doc.party.starshipCampaignTurn) || 0 },
  { slot: 'warband', system: 'fiveleagues', label: 'Warband', nav: ['data-warband-turn-step-prev', 'data-warband-turn-step-next'], start: 'data-warband-turn-step-start', turnAttr: 'data-warband-campaign-turn', turnValue: (doc) => (doc.party && doc.party.warbandCampaignTurn) || 0 },
];

// "Helpful Oracles" (direct follow-up request: "When a turnstep is active
// in the Navigator, display all relevant oracles that might be helpful
// for that scene... show the hand-tagged ones first, then 'supplemental
// oracles' and group them all under a section header 'helpful oracles'")
// — a richer elaboration of the step's own 🔮 button: instead of a single
// icon that jumps to every hand-tagged table at once, this lists each
// real table BY NAME in two tiers. Hand-tagged: TURN_STEP_ORACLE_LINKS'
// own per-step tags (data/turnStepWorkflowMeta.js) — exactly what the 🔮
// button already jumps to, just spelled out table-by-table here.
// Supplemental: a small, fixed, genre-agnostic "keep the scene moving"
// tag set (hook/fear/discovery/secret — the same evergreen vocabulary
// ENTITY_FIELD_ORACLE_LINKS itself leans on most heavily) useful for ANY
// step, not just ones a specific hand-tag was authored for — so even an
// un-tagged step still gets a useful list, never an empty section. A
// table already surfaced as hand-tagged is excluded from the supplemental
// tier so nothing repeats across the two. Resolution mirrors the Oracle
// drawer's own (drawers/index.js's oracle()) exactly — same genrePack/
// Ironsworn fallback, same tablesWithOverrides/excludeFactionOracleTables
// calls — so "relevant" here always means a table actually reachable in
// that same drawer, never a stale/hidden one. Clicking any table jumps to
// the Oracle drawer filtered to the one tag it matched under (new
// data-oracle-tag-jump, shell.js) — same open-filtered-drawer mechanic as
// the 🔮 button, just scoped to a single tag instead of the whole list.
const SUPPLEMENTAL_ORACLE_TAGS = ['hook', 'fear', 'discovery', 'secret'];
function resolveOracleTagMatches(doc, tables, tags) {
  const seen = new Set();
  const out = [];
  for (const tag of tags) {
    for (const path of oraclePathsWithAnyTag(doc, tables, [tag])) {
      const key = path.join('>');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ path, tag });
    }
  }
  return out;
}
function oracleMatchChip(m) {
  const label = m.path[m.path.length - 1];
  return `<button type="button" class="chip sm" data-oracle-tag-jump="${esc(m.tag)}" title="${esc(m.path.join(' → '))} — tag: ${esc(m.tag)}">${esc(label)}</button>`;
}
// Direct follow-up request: "Put a panel-wide box around helpful and
// supplemental oracles to make it stand out. Do not have a subheader
// called Supplemental oracles. Just show the oracles provided." Hand-
// tagged (TURN_STEP_ORACLE_LINKS) and supplemental (SUPPLEMENTAL_ORACLE_TAGS)
// matches used to render as two visually separate tiers under their own
// "Supplemental Oracles" sub-label; now merged into one flat, deduplicated
// chip list under the single "Helpful Oracles" heading — a GM just sees
// every relevant table, with no distinction for where each one came from.
// .oracle-links-block itself gets a real bordered/background box
// (styles/cockpit.css) instead of being a bare margin wrapper, so the
// whole thing reads as one distinct panel rather than blending into the
// surrounding card.
// The chips for the steps being played (none: the supplemental ones only),
// each table once. Inside the Story card's "Need inspiration?" group since
// 2026-12-30, with the story shifts and What Happens Next?.
function helpfulOracleChipsHtml(doc, stepIds) {
  const genrePack = (doc.settings && doc.settings.statRuleset) === 'ironsworn' ? 'fantasy' : (doc.settings && doc.settings.genrePack);
  const rawTables = tablesWithOverrides(doc.oracles && doc.oracles.overrides, genrePack);
  const tables = doc.settings && doc.settings.factionOraclesEnabled === false ? excludeFactionOracleTables(rawTables) : rawTables;
  const handTags = [...new Set(stepIds.flatMap((id) => TURN_STEP_ORACLE_LINKS[id] || []))];
  const handMatches = resolveOracleTagMatches(doc, tables, handTags);
  const handKeys = new Set(handMatches.map((m) => m.path.join('>')));
  const supplementalTags = SUPPLEMENTAL_ORACLE_TAGS.filter((t) => !handTags.includes(t));
  const supplementalMatches = resolveOracleTagMatches(doc, tables, supplementalTags).filter((m) => !handKeys.has(m.path.join('>')));
  return [...handMatches, ...supplementalMatches].map(oracleMatchChip).join('');
}

// A workflow outside the story keeps its Helpful Oracles in its step card.
function stepOraclesBlockHtml(doc, stepId) {
  const chips = helpfulOracleChipsHtml(doc, [stepId]);
  if (!chips) return '';
  return `<div class="oracle-links-block"><div class="oracle-links-head">Helpful Oracles</div><div class="oracle-links-chips">${chips}</div></div>`;
}

// "Need inspiration?" (direct request, 2026-12-30): Helpful Oracles (the
// step's oracle tables, the story shifts and What Happens Next?), the
// Advisor's Suggested oracles and "If nothing changes…", the generators,
// Continue Story, and "What did I overlook?". Open until folded.
function navigatorInspirationHtml(doc, ui) {
  const key = 'nav-inspiration';
  const collapsed = ((ui && ui.collapsedActorGroups) || new Set()).has(key);
  const head = `<button type="button" class="field-label-static actor-group-toggle nav-inspiration-toggle" data-actor-group-toggle="${key}" aria-expanded="${!collapsed}">${uiIcon(collapsed ? 'chevron-right' : 'chevron-down')} ${uiIcon('lightbulb')} Need inspiration?</button>`;
  if (collapsed) return `<div class="nav-inspiration">${head}</div>`;
  const stepIds = activeTurnWorkflows(doc).map((w) => getCurrentTurnStep(doc, w.slot)).filter(Boolean).map((c) => c.step.id);
  const next = whatNextHtml(ui);
  return `<div class="nav-inspiration">${head}
    <div class="nav-inspiration-body">
      <div class="oracle-links-head">Helpful Oracles</div>
      <div class="nav-chip-row">${storyShiftChipsHtml(doc)}${helpfulOracleChipsHtml(doc, stepIds)}${next.button}</div>
      ${next.picker}
      <div class="nav-suggested">${navigatorSuggestedOraclesHtml(doc, ui)}</div>
      <div class="nav-chip-row">${generatorButtonsHtml(ui, doc)}</div>
      <div class="nav-chip-row">${storyFlowButtonsHtml()}</div>
      ${overlookedHtml(doc)}
    </div>
  </div>`;
}

// The Encounter the story card shows: its name (opens the record), ▶ to
// make it the Composer's current Encounter, where it takes place, and its
// Encounter Notes (kept on the record, added to the Journal with the
// summary).
function navigatorEncounterHtml(doc, enc) {
  if (!enc) return '<div class="dim small">No Encounter in this scene yet.</div>';
  const held = doc.context && doc.context.encounter && doc.context.encounter.id === enc.id;
  const locs = encounterLocationIds(doc, enc).map((id) => getEntity(doc, id)).filter(Boolean);
  const place = encounterPlaceText(enc);
  return `<div class="nav-encounter">
      <div class="nav-encounter-title">
        <button type="button" class="link-btn nav-encounter-name" data-open-entity="${esc(enc.id)}" title="Open the Encounter's record">${esc(enc.name || 'Unnamed encounter')}</button>
        ${held ? '' : `<button type="button" class="icon-btn" data-encounter-to-composer="${esc(enc.id)}" title="Make it the current Encounter in the Composer" aria-label="Make it the current Encounter">${uiIcon('play')}</button>`}
        ${helpTip("The scene's Encounter. Its status, turn steps and summary below are the record's own: a change here shows there too.")}
      </div>
      ${locs.length || place ? `<div class="field-label-static small">Encounter Location</div>
      <div class="nav-encounter-place small">${uiIcon('map-pin')} ${locs.map((l) => `<button type="button" class="link-btn" data-open-entity="${esc(l.id)}">${esc(l.name || 'Unnamed')}</button>`).join(', ')}${place ? `<span class="dim">${locs.length ? ' · ' : ''}${esc(place)}</span>` : ''}</div>` : ''}
      <label class="field-label small nav-encounter-notes">Encounter Notes (for Journal)
        <textarea rows="3" data-encounter-notes="${esc(enc.id)}" placeholder="Write something">${esc(enc.journalNotes || '')}</textarea>
      </label>
    </div>`;
}

// The Encounter's turn steps, the record's own rows, with ＋ to add the
// step being played when it isn't one of them yet.
function navigatorEncounterStepsHtml(doc, enc) {
  if (!enc || storyMode(doc) !== 'turns') return '';
  const have = new Set(enc.sceneId ? sceneStepRows(doc, enc.sceneId).map((r) => r.id) : []);
  const slot = (enc.storyRef && enc.storyRef.slot) || (activeTurnWorkflows(doc)[0] || {}).slot;
  const cur = slot ? getCurrentTurnStep(doc, slot) : null;
  const add = cur && !have.has(cur.step.id)
    ? `<button type="button" class="icon-btn" data-nav-step-add="${esc(slot)}::${esc(cur.step.id)}::${esc(enc.id)}" title="Add the step being played (${esc(cur.group.label)} ${cur.index + 1}/${cur.total}) to this Encounter" aria-label="Add the step being played to this Encounter">${uiIcon('plus')}</button>`
    : '';
  return encounterStepGoalsHtml(doc, enc, { addHtml: add });
}

// The Navigator's Story card (design/adr/story-structure.md): how this
// campaign's story is told, where it is now and what comes next. Acts and
// Scenes for a game without a turn workflow (the Opening, then a three-act
// template with each act's purpose and guiding questions); Campaign Turns
// and Turn Steps for 5PFH, Five Leagues and Planetfall, whose workflow card
// below carries the detail.
const CAMPAIGN_GUIDE_LINK = `<a class="link-btn small" href="#/help/campaign-design" title="Campaign structure, three acts and other table techniques">${uiIcon('book-open')} Campaign design guide</a>`;

function navigatorStoryCard(doc, ui) {
  const mode = storyMode(doc);
  const helpKey = 'nav:story';
  const guideLink = CAMPAIGN_GUIDE_LINK;
  let body;
  if (mode === 'turns') {
    const flows = activeTurnWorkflows(doc);
    body = `${flows.map((w, i) => {
      // The Campaign Turn number, with ✎ to change it (the same field the
      // workflow card had: one value, edited in one place).
      const def = WORKFLOW_SLOTS.find((d) => d.slot === w.slot);
      const editing = !!def && ui && ui.storyTurnEdit === w.slot;
      const edit = def ? `<button type="button" class="icon-btn" data-story-turn-edit="${editing ? '' : esc(w.slot)}" title="${editing ? 'Done' : 'Change the Campaign Turn number'}" aria-label="${editing ? 'Done changing the Campaign Turn number' : 'Change the Campaign Turn number'}">${uiIcon(editing ? 'check' : 'pencil')}</button>` : '';
      const number = editing
        ? numStepper(`<input type="number" min="1" ${def.turnAttr} value="${esc(Math.max(1, Number(def.turnValue(doc)) || 1))}" aria-label="${esc(w.label)} Campaign Turn">`)
        : '';
      return `<div class="story-now"><b>${esc(w.label)} · ${esc(w.turnLabel)} ${editing ? '' : esc(String(campaignTurnFor(doc, w.slot)))}</b>${number}${edit}${flows.length > 1 && i === 0 ? ' <span class="chip sm">default</span>' : ''}</div>`;
    }).join('')}
      ${helpTip(`This game tells its story in Campaign Turns and Turn Steps, so they stand in for Acts and Scenes. Every Encounter you save is tied to the step it's played at${flows.length > 1 ? ` (the ${esc(flows[0].label)} step unless you use another workflow's own ＋ New Encounter)` : ''}, and the Timeline shows each turn step by step.`)}`;
  } else {
    const act = currentAct(doc);
    const g = actGuidance(act);
    const tl = storyTimeline(doc, { mode: 'acts' });
    const here = tl.find((x) => (act ? x.act && x.act.id === act.id : x.kind === 'opening'));
    const scenes = here ? here.items.filter((i) => i.kind === 'scene').length : 0;
    const encs = here ? here.items.reduce((n, i) => n + (i.kind === 'encounter' ? 1 : (i.encounters || []).length), 0) : 0;
    const next = nextActTemplate(doc);
    const nextNumber = listActs(doc).length + 1;
    body = `
      ${act
        ? `<div class="story-act-head"><span class="story-act-num">Act ${act.number}</span>
            <input class="story-act-title" data-story-act-field="${esc(act.id)}::title" value="${esc(act.title)}" aria-label="Act title"></div>
           <textarea class="story-act-purpose" rows="3" data-story-act-field="${esc(act.id)}::purpose" aria-label="What this act is for">${esc(act.purpose)}</textarea>`
        : `<div class="story-now"><b>${esc(g.title)} (in media res)</b></div><p class="small">${esc(g.purpose)}</p>`}
      <ul class="story-questions small">${g.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
      ${g.beats && g.beats.length ? `<div class="dim small">Beats: ${g.beats.map(esc).join(' · ')}</div>` : ''}
      <div class="dim small">${act ? 'In this act' : 'So far'}: ${scenes} scene${scenes === 1 ? '' : 's'}, ${encs} encounter${encs === 1 ? '' : 's'}.</div>
      <div class="story-next">
        <button type="button" class="btn sm" data-story-start-act title="${esc(next.purpose)}">${uiIcon('play')} Start Act ${nextNumber}: ${esc(next.title)}</button>
        <span class="dim small">Up next: ${esc(firstLine(next.purpose))}</span>
      </div>`;
  }
  // The scene being played: the Navigator's Encounter's scene, else the
  // latest. Continue Story (in Need inspiration?) rolls a new one.
  const scenes = doc.scenes || [];
  const enc = navigatorEncounter(doc);
  const sc = (enc && enc.sceneId && scenes.find((s) => s && s.id === enc.sceneId)) || scenes[scenes.length - 1];
  const turns = mode === 'turns';
  // Its stage (a turn game), under the Campaign Turn.
  const stageLabel = (() => {
    if (!turns || !sc) return '';
    const slot = (sc.storyRef && sc.storyRef.slot) || (activeTurnWorkflows(doc)[0] || {}).slot;
    const id = sceneStageId(doc, sc);
    const st = slot && id ? taleStages(doc, slot).find((s) => s.id === id) : null;
    return (st && st.label) || (sc.storyRef && sc.storyRef.groupLabel) || '';
  })();
  const date = sc && sc.createdAt ? String(sc.createdAt).slice(0, 10) : '';
  const sceneRow = `<div class="story-scene small">
      <span class="dim">Scene being played:</span>
      ${sc ? `Scene ${esc(String(sc.number || scenes.length))}${date ? ` · ${esc(date)}` : ''}${sc.summary && !turns ? ` ${esc(firstLine(sc.summary))}` : ''}` : '<span class="dim">none yet</span>'}
      ${helpTip(`A scene belongs to the ${turns ? 'turn step' : 'act'} it was started in. An Encounter you save joins the scene being played${turns ? ' and the current step' : ''}.`)}
    </div>`;
  return `<div class="threads story-card">
    <div class="threads-head"><h3>Story</h3>${helpToggle(helpKey)}</div>
    ${wsHelpBody(helpKey, "How this campaign's story is told. Games with a turn workflow (5PFH, Five Leagues, Planetfall) use their Campaign Turns and Turn Steps; every other game uses Acts and Scenes, starting with an Opening played in media res. New scenes and Encounters are tied to the act or step being played, and the Timeline is grouped the same way, so it reads as the story so far.", ui)}
    ${body}
    ${stageLabel ? `<div class="story-stage">${uiIcon('bookmark')} <b>${esc(stageLabel)}</b></div>` : ''}
    ${sceneRow}
    ${navigatorEncounterHtml(doc, enc)}
    ${navigatorInspirationHtml(doc, ui)}
    <div class="story-guide-link">${guideLink}</div>
    ${enc ? encounterStatusSwitch(enc) : ''}
    ${navigatorEncounterStepsHtml(doc, enc)}
    ${narrativeComposerBlock(doc, ui, enc)}
  </div>`;
}

// Add to Scene (direct request, 2026-12-14): any other Encounter can be
// brought into the scene being played at this step (a new scene when there
// is none to play in).
function addToSceneHtml(doc, def, here, stepId) {
  const at = new Set(here.map((e) => e.id));
  const scenes = doc.scenes || [];
  const others = stepEncounterChoices(doc, def.slot, stepId).filter((e) => !at.has(e.id));
  if (!others.length) return '';
  const sceneOf = (e) => { const s = e.sceneId && scenes.find((x) => x.id === e.sceneId); return s ? ` (Scene ${s.number})` : ' (no scene)'; };
  return `<select class="workflow-add-to-scene" data-story-add-encounter="${esc(def.slot)}::${esc(stepId)}" aria-label="Play this step in an Encounter's scene" title="Adds this step to the chosen Encounter's goals and its scene (a new scene in this stage when it has none)">
      <option value="">＋ Add to Scene…</option>
      ${others.map((e) => `<option value="${esc(e.id)}">${esc(e.name || 'Unnamed')}${esc(sceneOf(e))}</option>`).join('')}
    </select>`;
}

// The step card's link between play and the step: Encounters played at
// this step, a new one for it, and the steps coming up.
function workflowEncountersHtml(doc, def, current, turnValue, named = false) {
  const main = storyMode(doc) === 'turns' && activeTurnWorkflows(doc).some((w) => w.slot === def.slot);
  if (!main) return '';
  const rec = currentTurnRecord(doc, def.slot);
  const stamped = encountersAtStep(doc, { slot: def.slot, turn: Number(turnValue) || 1, stepId: current.step.id, turnId: rec && rec.number === Math.max(1, Number(turnValue) || 1) ? rec.id : '' });
  const owner = stepOwner(doc, { slot: def.slot, turn: Math.max(1, Number(turnValue) || 1) }, current.step.id);
  const lead = owner ? sceneEncounter(doc, owner.id) : null;
  const here = lead ? [lead, ...stamped.filter((e) => e.id !== lead.id)] : stamped;
  return `<div class="workflow-encounters">
      <div class="field-label-static small">Encounters at this step${named ? ` (${esc(def.label)})` : ''}</div>
      ${here.length ? `<div class="entity-chips">${here.map((e) => `<button type="button" class="entity-chip" data-open-entity="${esc(e.id)}">${uiIcon('diamond')} ${esc(e.name || 'Unnamed')}</button>`).join('')}</div>` : '<span class="dim small">None yet.</span>'}
      <button type="button" class="btn ghost sm" data-story-new-encounter="${esc(def.slot)}" title="Starts a new Encounter in the Composer; saved, it is tied to this ${esc(def.label)} step">${uiIcon('plus')} New Encounter for this step</button>
      ${addToSceneHtml(doc, def, here, current.step.id)}
    </div>`;
}

function workflowUpNextHtml(doc, def) {
  const up = upcomingTurnSteps(doc, def.slot, 3);
  return up.length ? `<div class="workflow-upcoming"><div class="field-label-static small">Up next</div>
      <ol class="small">${up.map((s) => `<li><button type="button" class="icon-btn" data-nav-step-pick="${esc(def.slot)}::${esc(s.id)}" title="Play this step now: in the active scene or a new one" aria-label="Play this step now">${uiIcon('play')}</button> <b>${esc(s.groupLabel)} ${s.index + 1}/${s.total}</b> <span class="workflow-upcoming-text">${buildMentionEditorHTML(doc, s.fullText || s.text)}</span></li>`).join('')}</ol></div>` : '<div class="dim small">Last step of this Campaign Turn: ▸ starts the next turn.</div>';
}

function workflowStoryHtml(doc, def, current, turnValue) {
  return `${workflowEncountersHtml(doc, def, current, turnValue)}
    ${workflowUpNextHtml(doc, def)}`;
}

function navigatorWorkflowStepCard(doc, ui, def) {
  const current = getCurrentTurnStep(doc, def.slot);
  if (!isTurnStepSystemActive(doc, def.system) || !current) return '';
  const stepId = current.step.id;
  const [prevAttr, nextAttr] = def.nav;
  const oracleTags = TURN_STEP_ORACLE_LINKS[stepId];
  const oracleBtn = oracleTags
    ? `<button type="button" class="icon-btn icon-mono" data-turnstep-oracle-link="${esc(stepId)}" title="Jump to relevant Oracle table(s): ${oracleTags.map((t) => esc(t)).join(', ')}" aria-label="Jump to relevant Oracle tables">${uiIcon('sparkle')}</button>`
    : '';
  const mapLink = ui && ui.navigatorStepMapLink && ui.navigatorStepMapLink[def.slot];
  const mapRow = TURN_STEP_LOCATION_STEPS.has(stepId) ? `
    <div class="turn-step-map-row">
      ${mapLink && mapLink.stepId === stepId
        ? `<button type="button" class="chip sm" data-map-open="map:${esc(mapLink.mapType)}:${esc(mapLink.mapId)}" title="Open ${esc(mapLink.mapName)}">${uiIcon('map')} ${esc(mapLink.mapName)}</button>
           <button type="button" class="icon-btn" data-turnstep-map-pick="${esc(def.slot)}::${esc(stepId)}" title="Pick a different map">change</button>`
        : `<button type="button" class="chip sm" data-turnstep-map-pick="${esc(def.slot)}::${esc(stepId)}">${uiIcon('map')} Pick or create a map</button>`}
    </div>` : '';
  const turnValue = def.turnValue(doc);
  const inStory = storyMode(doc) === 'turns' && activeTurnWorkflows(doc).some((w) => w.slot === def.slot);
  return `
    <div class="workflow-step-card">
      <div class="colony-turn-row">
        ${inStory ? '' : `<label class="field-label">Campaign Turn
          ${numStepper(`<input type="number" min="1" ${def.turnAttr} value="${esc(Math.max(1, Number(turnValue) || 1))}">`)}
        </label>`}
        <label class="field-label">${esc(def.label)} Turn Step
          <span class="turn-step-nav">
            <button type="button" class="icon-btn" ${prevAttr} title="Previous Step" ${current.hasPrev ? '' : 'disabled'}>${uiIcon('chevron-left')}</button>
            <b class="turn-step-current">${esc(current.group.label)} ${current.index + 1}/${current.total}</b>
            <button type="button" class="icon-btn" ${nextAttr} title="${current.hasNext ? 'Next Step' : 'Start the next Campaign Turn'}">${uiIcon('chevron-right')}</button>
          </span>
        </label>
      </div>
      <div class="turn-step-text-row">
        <!-- Deliberately NOT data-turn-step-text-body (unlike the Campaign
             panel's own identical-looking widget, drawers/index.js) — that
             attribute is shell.js's own signal to shrink the doc viewer to
             Navigator+Advisor only, leaving Composer visible specifically so
             a GM can read a rules PDF "in tandem with" Colony/Starship/
             Warband's OWN widget sitting in Composer under that profile.
             This card lives INSIDE the Navigator itself, so that rationale
             doesn't apply — a doc opened from here should get the ordinary
             default placement (fills Composer+Navigator, i.e. left+center),
             direct follow-up request: "PDF viewer should fill both left and
             center sections of storyboard when opened from a link from
             anywhere (journal, navigator, etc.)." Reusing the attribute
             here was the actual regression: the Navigator's own doc links
             were silently inheriting the narrower placement. -->
        <div class="turn-step-text-body">${buildMentionEditorHTML(doc, current.step.text)}</div>
        ${oracleBtn}
      </div>
      ${inStory ? '' : workflowStoryHtml(doc, def, current, turnValue)}
      ${inStory ? '' : stepOraclesBlockHtml(doc, stepId)}
      ${isFactionTurnStep(current.step) && factionSettings(doc).trigger.kind === 'auto' && listEntities(doc, ['faction']).length ? `<div class="fx-nav-step">${factionSettings(doc).frozen ? `<span class="dim small">${uiIcon('snowflake')} All factions are frozen (Settings › Factions).</span>` : previewRun(doc) ? `<button type="button" class="btn primary sm" data-fx-open-turn>${uiIcon('play')} Open turn preview</button>` : `<button type="button" class="btn primary sm" data-fx-turn-start>${uiIcon('play')} Run Faction Turn</button>`} <span class="dim small">The other powers move at this step.</span></div>` : ''}
      ${ENEMY_STEPS.includes(stepId) ? enemyProjectHtml(doc) : ''}
      ${mapRow}
      ${inStory ? workflowEncountersHtml(doc, def, current, turnValue) : ''}
      <button type="button" class="chip sm" ${def.start} title="Log this step to the Journal">${uiIcon('plus')} Add step to Journal</button>
      ${inStory ? workflowUpNextHtml(doc, def) : ''}
    </div>`;
}

// Direct follow-up request: "Add section headers listing the ruleset
// module when showing more than one campaign workflow in navigator...
// Start those sections collapsed by default when there is more than one
// campaign workflow. If only one workflow, do not include a section
// header. Also, put a box around both workflows and shade it slightly
// differently to stand out from other options." Mirrors
// dashboardTrackersBlock's own "only label when 2+ actually contribute"
// convention (providerLabel) for the header text; the collapse toggle
// reuses collapsibleThumbGroup's shared ui.collapsedActorGroups Set and
// data-actor-group-toggle attribute directly (shell.js's handler is
// already fully generic — keyed by whatever string this passes, no new
// wiring needed) rather than the full collapsibleThumbGroup shell itself,
// since a workflow group has no roster "count" and doesn't need its own
// per-group help toggle on top of the block's existing one.
function navigatorWorkflowBlock(doc, ui) {
  const activeDefs = WORKFLOW_SLOTS.filter((def) => isTurnStepSystemActive(doc, def.system) && getCurrentTurnStep(doc, def.slot));
  if (!activeDefs.length) return '';
  const showHeaders = activeDefs.length > 1;
  const collapsedSet = (ui && ui.collapsedActorGroups) || new Set();
  const cards = activeDefs.map((def) => {
    const cardHtml = navigatorWorkflowStepCard(doc, ui, def);
    if (!showHeaders) return cardHtml;
    // Open by default: every workflow the story is told in is equally
    // available (direct request, 2026-11-26: Starship by default, Colony
    // just as reachable once Planetfall is on). A plain read of its own
    // key, collapsed once toggled. A workflow outside the story (Acts mode
    // chosen) keeps the old default-collapsed inverted read.
    const inStory = storyMode(doc) === 'turns' && activeTurnWorkflows(doc).some((w) => w.slot === def.slot);
    const key = inStory ? `workflow-main:${def.system}` : `workflow:${def.system}`;
    const collapsed = inStory ? collapsedSet.has(key) : !collapsedSet.has(key);
    return `<div class="workspace-mini-section workflow-group">
      <button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="${esc(key)}">${collapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} ${esc(providerLabel(def.system))}</button>
      ${collapsed ? '' : cardHtml}
    </div>`;
  }).join('');
  const helpKey = 'nav:workflow';
  return `<div class="navigator-workflow">
    <div class="threads-head"><h3>Campaign Workflow</h3>${helpToggle(helpKey)}</div>
    ${wsHelpBody(helpKey, "Steps through the same Campaign Turn + 5PFH/Planetfall/Five Leagues Turn Step sequence as the Timeline panel's own Colony/Starship/Warband tabs — a second, parallel way to walk the same steps, not a replacement; editing either copy of Campaign Turn updates the same value. The sparkle jumps to a suggested Oracle table when one applies; a location-flavored step offers to pick or create a map, whose link travels with the step once you add it to the Journal.", ui)}
    ${cards}
  </div>`;
}

// The Navigator's Factions card (design/FACTION-ROADMAP.md U5): the top
// three things to watch, what is likely next, and ▶ Faction Turn. Only shown
// once the campaign has a faction.
function navigatorFactionsCard(doc, ui) {
  if (!listMovingFactions(doc).length) return '';
  const due = factionTurnDue(doc);
  const run = previewRun(doc);
  const watch = run
    ? run.actions.filter((a) => a.impact === 'high' || a.impact === 'critical').slice(0, 3)
      .map((a) => `<div class="fx-row small">${impactChip(a.impact)} ${esc(a.title)}</div>`)
    : likelyNext(doc, 3).map((a) => `<div class="fx-row small idea">${ideaMark()} ${impactChip(a.impact)} <button type="button" class="entity-chip" data-entity-peek="${esc(a.factionId)}">${esc((getEntity(doc, a.factionId) || {}).name || 'A faction')}</button> ${esc(a.label)}<div class="dim small">because: ${esc(a.reasons.slice(0, 2).join(' · ') || 'it has a plan')}</div></div>`);
  const helpKey = 'nav:factions';
  const att = factionAttention(doc);
  return `<div class="navigator-factions">
    <div class="threads-head"><h3>Factions</h3>${attentionBadge(att)}${helpToggle(helpKey)}</div>
    ${wsHelpBody(helpKey, 'What the factions are likely to do next, and the Faction Turn. Pressing Faction Turn only proposes; nothing changes until you commit the preview in the Factions panel. High-impact and critical moves then wait in Review for your decision.', ui)}
    ${due.reason && !due.due ? `<div class="fx-due small">○ · ${esc(due.reason)}</div>` : ''}
    ${watch.length ? `<div class="fx-nav-watch"><div class="dim small">${run ? 'Waiting in the preview' : 'Likely next'}</div>${watch.join('')}</div>` : ''}
    <div class="action-bar">${factionTurnButton(doc).replace('data-fx-tab="turn"', 'data-fx-open-turn')}<button type="button" class="btn ghost sm" data-fx-open-web>${uiIcon('link')} Open the factions</button></div>
  </div>`;
}

// Threat/Mystery/Stress/Resources/Reputation — moved out of the shared
// header (2026-07-23 mockup) to sit directly under the Narrative Composer
// in the right column, one full-width slider per row (not the 3-up grid
// the header used) so it reads as a compact tracker stack alongside the
// draft it's informing, not a separate dashboard region. These five are
// Starforged's OWN narrative pressure dials (Vow/Progress-style), not a
// ruleset-agnostic concept — kept as its own function now that
// dashboardTrackersBlock below gates it to only the Starforged ruleset.
function starforgedDialsHtml(doc) {
  const c = doc.context.what;
  const mystery = c.mystery == null ? 0 : c.mystery;
  const stress = c.stress == null ? 5 : c.stress;
  const resources = c.resources == null ? 5 : c.resources;
  const reputation = c.reputation == null ? 5 : c.reputation;
  const dial = (key, label, value) => `<label class="field-label sm dashboard-tracker">${esc(label)} <b class="metric">${value}/10</b>
    <input type="range" min="0" max="10" value="${value}" data-ctx-num="what.${key}">
  </label>`;
  return `<div class="dashboard-trackers">
    ${dial('threat', 'Threat', c.threat)}
    ${dial('mystery', 'Mystery', mystery)}
    ${dial('stress', 'Stress', stress)}
    ${dial('resources', 'Resources', resources)}
    ${dial('reputation', 'Reputation', reputation)}
  </div>`;
}

// Read-only (Navigator is a second, parallel surface — editing a Party
// Tracker's value stays exclusively on the Party panel itself) list of
// another ruleset's own Party Trackers, for dashboardTrackersBlock below.
function readonlyPartyTrackersHtml(trackers, extraHtml = '') {
  // Each name once (direct request, 2026-12-30), whatever the list holds.
  const seen = new Set();
  const once = trackers.filter((t) => { const k = String(t.name || '').trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  return `<div class="dashboard-trackers"><div class="character-sheet-stats">
    ${once.map((t) => {
      const hasMax = (t.kind === 'meter' || t.kind === 'gauge') && t.max != null;
      // Plain string concatenation rather than a ternary with a
      // template-literal branch — scripts/build.js's regex-based bundler
      // doesn't reliably handle a backtick nested inside another
      // template literal's ${} (see dashboardTrackersBlock's own note).
      const display = hasMax ? (t.value + ' / ' + t.max) : String(t.value);
      return `<div class="statblock-row attr-row attr-row-compact"><span class="statblock-key">${esc(t.name)}</span><span class="attr-val-static">${esc(display)}</span></div>`;
    }).join('')}${extraHtml}
  </div></div>`;
}

// Five Leagues' Quests count beside its trackers (it opens the Party
// panel's Quests tab).
function navigatorQuestsCountHtml(doc) {
  const n = listContracts(doc).length;
  return `<div class="statblock-row attr-row attr-row-compact"><span class="statblock-key">Quests</span><button type="button" class="link-btn attr-val-static" data-party-quests-open title="Open the Quests tab" aria-label="${n} Quests: open the Quests tab">${n}</button></div>`;
}

// Direct follow-up request: "The trackers on Navigator are for Starforged
// and should be filtered to that ruleset and all rulesets activated
// would have their trackers added to Navigator (separated by section
// header named for the ruleset if there are more than one active
// ruleset and more than one ruleset has trackers added to the
// Navigator. Do not show the ruleset section header if only one
// ruleset adds trackers to the Navigator." Starforged's own 5 dials
// (starforgedDialsHtml) now only show when it's the CAMPAIGN'S current
// statRuleset (they always used to show unconditionally, for any
// ruleset); any OTHER Game-System-Activated ruleset with trackers of
// its own already sitting in Party Trackers (listPartyTrackersForRuleset,
// domain/party.js — a campaign that has switched statRuleset more than
// once over its life can genuinely carry more than one ruleset's worth
// at once, since ensureParty*Trackers never removes a prior ruleset's
// own trackers) gets its own read-only section here too. A ruleset-named
// header (providerLabel) only renders once 2+ rulesets actually
// contributed a section — a single contributor needs no label, same as
// every other "only label when there's something to disambiguate"
// convention in this app.
function dashboardTrackersBlock(doc) {
  const statRuleset = (doc.settings && doc.settings.statRuleset) || 'starforged';
  const sections = [];
  if (statRuleset === 'starforged') sections.push({ id: 'starforged', html: starforgedDialsHtml(doc) });
  for (const id of ['fivepfh', 'swn', 'planetfall', 'fiveleagues']) {
    if (!isGameSystemActivated(doc, id)) continue;
    const trackers = listPartyTrackersForRuleset(doc, id);
    if (!trackers.length) continue;
    sections.push({ id, html: readonlyPartyTrackersHtml(trackers, id === 'fiveleagues' ? navigatorQuestsCountHtml(doc) : '') });
  }
  if (!sections.length) return '';
  const showHeaders = sections.length > 1;
  return sections.map((s) => {
    // Built as a plain variable rather than a nested template literal
    // inside the outer one below — scripts/build.js's own bundler is
    // regex-based (see its header comment) and doesn't reliably track
    // nested-backtick depth; keeping each template literal flat (one
    // level) avoids tripping it.
    const headHtml = showHeaders ? `<h5 class="dashboard-trackers-section-head">${esc(providerLabel(s.id))}</h5>` : '';
    return `
    <div class="dashboard-trackers-section">
      ${headHtml}
      ${s.html}
    </div>`;
  }).join('');
}

// WHERE/WHY's free-text Focus field (rich @mention editor) — WHO used to
// share this too, but no longer has a Focus field at all (direct follow-
// up request: entity selection in WHO happens exclusively through each
// Actor group's own "+" picker, never by typing into a textbox).
function summaryField(key, val, placeholder, doc, ui) {
  const toolbarKey = `${key}:summary`;
  return `<div class="field-label">
    <span class="field-label-row">Focus${richToolbarToggleHTML(toolbarKey, toolbarCollapsed(doc, ui, toolbarKey))}</span>
    <div class="rich-field">${richToolbarHTML(toolbarKey, toolbarCollapsed(doc, ui, toolbarKey), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-ctx="${key}.summary" data-placeholder="${esc(placeholder)}">${buildMentionEditorHTML(doc, val)}</div></div>
  </div>`;
}


// A Factions active nearby entry's expanded detail body (direct follow-up
// request — parity with NPCs' own scene-detail expand): read-only
// Agenda/Fear/Need/HQ snippets, the same real entity fields
// locationFactionsBlock already truncates for its own quick digest, shown
// here in full since this IS the "view details" affordance.
function factionDetailBody(faction) {
  const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const rows = [['Agenda', faction.agenda], ['Fear', faction.fear], ['Need', faction.need], ['HQ', faction.hq]]
    .filter(([, v]) => strip(v));
  return `<div class="npc-scene-card npc-scene-card-detail">
    <div class="section-head-row">
      <button type="button" class="entity-chip" data-entity-peek="${esc(faction.id)}">${esc(faction.name || 'Unnamed')}</button>
      <button type="button" class="icon-btn" data-faction-nearby-toggle="${esc(faction.id)}" title="Collapse">${uiIcon('chevron-down')}</button>
    </div>
    <div class="npc-scene-card-body">
      ${rows.length ? rows.map(([label, v]) => `<div class="field-label sm">${esc(label)}<div class="dim small">${esc(strip(v))}</div></div>`).join('')
        : '<p class="dim small">No Agenda/Fear/Need/HQ set yet — add it in Entities.</p>'}
    </div>
  </div>`;
}

// Faction Events tie-in (docs/adr/0031's Faction Events follow-up),
// redesigned as one of WHO's five collapsible thumbnail groups (direct
// follow-up request). "Active nearby" pools THREE sources now: present
// anywhere in the region (factionsInRegion, factionTurnEngine.js — the
// full location containment tree, region-hop and all) of whichever
// Location(s) are currently @mentioned in WHERE's own Focus text
// (getCurrentWhereLocations); a manual `located_at` relationship (the
// generic relationship system, already surfaced in the Entity Editor's
// own Relationships block) for factions with no SWN Faction Turn Engine
// presence fields set; and whichever faction each of the current scene's
// own Actors (Protagonists/Antagonists/Bystanders, WHO) individually
// belongs to (getEntityFaction), skipping the synthetic "Unaligned"
// placeholder that resolves for an NPC with no member_of edge. Every
// thumbnail now carries the SAME ▸/▾ expand + "✕" NPCs' own thumbnails do
// (direct follow-up request) — "✕" dismisses from THIS scene's view
// (scenes.js's dismissedFactionIds/addSceneDismissedFaction) rather than
// literally unlinking a relationship, since most of these are DERIVED,
// not a stored list (there's nothing to "remove" for a region-present
// faction) — "curated convenience, not a restriction." The old inline
// "+ faction operating here" <select> is now a header "+" icon (direct
// follow-up request — "work like the (+) add buttons for other
// sections") opening the shared entityPicker overlay
// (data-entity-picker-open="where-faction-link:<locId>"); picking one
// still creates the same real located_at relationship, and additionally
// clears any stale dismissal so a deliberate re-add isn't immediately
// hidden again.
function factionsActiveNearbyBlock(doc, ui) {
  const scenes = doc.scenes || [];
  const scene = scenes[scenes.length - 1];
  if (!scene) return '';
  const active = composerFactionIds(doc).map((id) => getEntity(doc, id)).filter(Boolean);
  const expandedSet = (ui && ui.expandedFactionsNearby) || new Set();
  const thumbs = active.map((f) => entityThumb(doc, f, {
    removeAttrHtml: `data-scene-faction-dismiss="${esc(f.id)}"`,
    expandAttrHtml: `data-faction-nearby-toggle="${esc(f.id)}"`,
    expanded: expandedSet.has(f.id),
    peek: true, subLabel: factionStanceText(doc, f),
  })).join('');
  return collapsibleThumbGroup(ui, {
    key: 'who:factions-nearby', label: 'Factions involved', count: active.length,
    helpKey: 'who:factions-nearby',
    hint: "The Encounter's factions: present in the region, a faction one of this scene's Protagonists/Antagonists/Bystanders belongs to, or added with ＋. ✕ leaves one out.",
    headerExtra: `<button type="button" class="icon-btn" data-entity-picker-open="composer-faction" title="Add a faction to this encounter">${uiIcon('plus')}</button>`,
    body: `${active.length ? `<div class="actor-thumb-row">${thumbs}</div>` : '<p class="dim small">None yet.</p>'}
      ${active.filter((f) => expandedSet.has(f.id)).map((f) => factionDetailBody(f)).join('')}`,
  });
}

// "Assets present" (direct follow-up request) — the fourth GM-curated
// scene list (scenes.js's assetIds, same shape as Bystanders), for
// #asset-TYPE entities (ships, gear caches, vehicles, ...) physically
// present in the current scene. Displayed as thumbnails like WHO's Actors
// and Factions above; needs an active scene to hang the list on, same gate
// npcSceneGroupsBlock uses.
function assetsPresentBlock(doc, ui) {
  const scenes = doc.scenes || [];
  if (!scenes.length) return '';
  const scene = scenes[scenes.length - 1];
  const assets = (scene.assetIds || []).map((id) => getEntity(doc, id)).filter(Boolean);
  const thumbs = assets.map((a) => entityThumb(doc, a, { removeAttrHtml: `data-scene-asset-remove="${esc(a.id)}"` })).join('');
  return collapsibleThumbGroup(ui, {
    key: 'who:assets-present', label: 'Assets present', count: assets.length,
    helpKey: 'who:assets-present', hint: 'Ships, gear caches, and other #asset entities present in this scene.',
    headerExtra: `<button type="button" class="icon-btn" data-entity-picker-open="asset" title="Add an Asset">${uiIcon('plus')}</button>`,
    body: assets.length ? `<div class="actor-thumb-row">${thumbs}</div>` : '<p class="dim small">None yet.</p>',
  });
}


// Same tie-in, from WHERE's side: the most recent committed Faction
// Events at the current location(s)/district, each jumping to the panel
// filtered to that location.
function factionActivityHereBlock(doc) {
  const whereLocations = getCurrentWhereLocations(doc);
  if (!whereLocations.length) return '';
  const whereIds = whereLocations.map((l) => l.id);
  const log = Array.isArray(doc.factionEvents) ? doc.factionEvents : [];
  const here = log.filter((e) => e.locationId && whereIds.some((id) => isSameDistrict(doc, e.locationId, id)));
  if (!here.length) return '';
  const recent = here.slice(-5).reverse();
  const rows = recent.map((e) => {
    const loc = getEntity(doc, e.locationId);
    return `<button type="button" class="entity-chip" data-faction-events-location-jump="${esc(e.locationId)}" title="Open Factions › History, filtered to ${esc(loc ? loc.name : 'this location')}">${esc(e.factionName || 'Unnamed faction')} — ${esc(e.narrative ? e.narrative.slice(0, 60) : ACTION_LABEL_FOR_WHERE[e.action] || e.action)}</button>`;
  }).join('');
  return `
    <div class="workspace-mini-section">
      <span class="field-label-static">Faction activity here</span>
      <div class="entity-chips">${rows}</div>
    </div>`;
}

// Read-only digest: every faction linked to the current location(s) by ANY
// relationship type or structural presence signal (factionPresenceReasons,
// factionTurnEngine.js — Homeworld/Base of Influence/Governs/Member Of/
// Asset here, plus any `relationships` edge straight to the location
// whatever its type) — direct follow-up request: "List all factions...
// with any relationship type link related to locations under Location
// Details," broadening this digest beyond factionsPresentAt's own narrower
// structural+located_at-only check (factionsPresentAt itself is untouched,
// still used by its other callers). Each thumbnail's topLabel (the same
// small tag Location details' own thumbnails use for District/Site) shows
// WHY that faction is linked, joined "·" when more than one reason
// applies — "Member Of" instead of an earlier invented generic "Owns",
// per a follow-up correction (factionPresenceReasons' own comment).
// Direct follow-up request: renamed "Factions here" -> "Factions present
// here," and reformatted from a bare heading into the SAME collapsible-
// group shell ("Location details" above it, WHO's Factions active nearby)
// instead of its own plain `.threads` block — count badge, help icon,
// collapsed state remembered the same way.
function locationFactionsBlock(doc, ui) {
  const whereLocations = getCurrentWhereLocations(doc);
  if (!whereLocations.length) return '';
  const locationIds = whereLocations.map((l) => l.id);
  const factions = listEntities(doc, 'faction')
    .map((f) => ({ faction: f, reasons: factionPresenceReasons(doc, f, locationIds) }))
    .filter((x) => x.reasons.length);
  if (!factions.length) return '';
  const thumbs = factions.map(({ faction, reasons }) => entityThumb(doc, faction, {
    topLabel: reasons.join(' · '),
    peek: true, subLabel: factionStanceText(doc, faction),
  })).join('');
  return collapsibleThumbGroup(ui, {
    key: 'where:factions-here', label: 'Factions present here', count: factions.length,
    helpKey: 'where:factions-here',
    hint: 'Every faction linked to the current Location Details by any relationship type, or by a structural presence signal (Homeworld, Base of Influence, Governs, Member Of, an active Asset here).',
    body: `<div class="actor-thumb-row">${thumbs}</div>`,
  });
}

// Read-only digest: Conflicts (docs/adr/0036) whose `locationId` (the
// contested zone: the first WHERE place when it was saved from the
// Composer) matches the current location(s).
function locationConflictsBlock(doc) {
  const whereLocations = getCurrentWhereLocations(doc);
  if (!whereLocations.length) return '';
  const whereIds = new Set(whereLocations.map((l) => l.id));
  const conflicts = listEntities(doc, ['conflict']).filter((c) => whereIds.has(c.locationId));
  if (!conflicts.length) return '';
  const statusLabel = Object.fromEntries(CONFLICT_STATUS_OPTIONS);
  const rows = conflicts.map((c) => `<div class="thread-row">
      <span class="thread-name"><button type="button" class="entity-chip" data-open-entity="${esc(c.id)}">${esc(c.name || 'Unnamed encounter')}</button> <span class="dim small">— ${esc(statusLabel[c.status] || c.status)}</span></span>
    </div>`).join('');
  return `<div class="threads">
    <div class="threads-head"><h3>Encounters here</h3></div>
    ${rows}
  </div>`;
}

// Scene Summary, the Navigator card's top block — composeNarrativeDraft()
// (copilot.js) pulls WHO/WHERE/WHAT/WHY's current state plus whichever
// Story Options are checked (in the Advisor, copilotPanel.js) into one
// composed paragraph, recomputed fresh on every render. Deliberately NOT a
// real contenteditable — a live-recomputed field a GM was mid-edit in
// would get silently clobbered the moment anything else on the Composer
// changed (ticking a checkbox in the Advisor, editing a WHO field) — so
// this renders read-only (via the same buildMentionEditorHTML every rich
// field already uses, so @mentions still show as real badges) with
// Copy/Send-to-Journal actions instead; hand-polishing happens after Send,
// in the Journal note itself (a real editable field there). The Navigator
// card itself is pinned via CSS `position: sticky` (`.navigator-card`,
// styles/cockpit.css) so it stays visible while the GM scrolls Composer's
// sections beside it.
// Direct follow-up correction (reversing part of the previous entry below
// after the user clarified intent): Scene Summary IS now a real editable
// field, not a pure read-only live recompute — ui.sceneSummaryOverride
// (shell.js, ephemeral, never persisted, same "never" as inspirationDrafts/
// advisorDrafts) holds the GM's own edited/frozen text once set; while it's
// still null (nothing typed, Reload never clicked), this keeps showing the
// live WHO/WHERE/Story-Options recompute exactly as before, so a GM who
// never touches this field sees no change at all. Clear blanks the override
// outright; Reload explicitly re-pulls the CURRENT live recompute into the
// override (an explicit one-time sync, not a mode switch back to
// perpetual auto-tracking — that would silently clobber whatever the GM
// just typed on the very next unrelated render, the exact risk this field
// was originally built read-only to avoid).
// A link to the scene being played, whose content the summary is drawn from
// (direct request, 2026-12-27): it opens that scene's Encounter.
function activeSceneLink(doc) {
  const scenes = doc.scenes || [];
  const sc = scenes[scenes.length - 1];
  if (!sc || sc.inactive) return '';
  const e = sceneEncounter(doc, sc.id);
  if (!e) return '';
  const what = `Scene ${sc.number || scenes.length}: ${e.name || 'Unnamed encounter'}`;
  return `<a href="#" class="icon-btn scene-summary-source" data-open-entity="${esc(e.id)}" title="Open the active scene (${esc(what)})" aria-label="Open the active scene, ${esc(what)}">${uiIcon('external-link')}</a>`;
}

// The Scene Summary, at the foot of the Story card since 2026-12-30:
// "Summary From Encounter Record", Reload beside it, then Add to Journal
// (with the Encounter Notes), Copy and Clear.
function narrativeComposerBlock(doc, ui, enc = null) {
  const selected = (ui && ui.selectedStoryOptionIds) || new Set();
  const liveDraft = composeNarrativeDraft(doc, { selectedOptionIds: Array.from(selected) });
  const override = ui && ui.sceneSummaryOverride;
  const draft = override !== null && override !== undefined ? override : liveDraft;
  const helpKey = 'nav:scene-summary';
  return `<div class="narrative-composer">
    <div class="narrative-composer-head"><span class="field-label-static">Summary From Encounter Record</span>${activeSceneLink(doc)}
      <button type="button" class="icon-btn" data-composer-reload title="Pull WHO/WHERE's current Focus text and checked Story Options back in, replacing what's here now" aria-label="Reload">${uiIcon('refresh-cw')}</button>${helpToggle(helpKey)}</div>
    ${wsHelpBody(helpKey, "Reflects WHO/WHERE's Focus text live, plus whichever Story Options you check in the Advisor — until you edit it directly or click Reload, after which it's yours to keep editing. Add to Journal also adds the Encounter Notes.", ui)}
    <div class="mention-editor narrative-composer-preview" contenteditable="true" data-scene-summary-field data-placeholder="Nothing to compose yet — write something in WHO/WHERE's Focus field, check a Story Option in the Advisor, or type your own.">${buildMentionEditorHTML(doc, draft)}</div>
    <div class="shift-actions narrative-composer-actions">
      <span class="small">Add to Journal</span>
      <button type="button" class="chip sm" data-composer-journal="${esc(enc ? enc.id : '')}" title="Add the summary${enc ? ' and the Encounter Notes' : ''} to the Journal" aria-label="Add to Journal"><span aria-hidden="true">${uiIcon('arrow-right')}${uiIcon('book-open')}</span></button>
      <button type="button" class="chip sm" data-composer-copy title="Copy the current text to your clipboard" aria-label="Copy">${COPY_ICON}</button>
      <button type="button" class="chip sm narrative-composer-clear" data-composer-clear title="Blank this field" aria-label="Clear">${uiIcon('trash-2')}</button>
    </div>
  </div>`;
}

const ACTION_LABEL_FOR_WHERE = {
  attack: 'Attack', buyAsset: 'Buy Asset', sellAsset: 'Sell Asset', repairAssetOrFaction: 'Repair',
  refitAsset: 'Refit Asset', expandInfluence: 'Expand Influence', changeHomeworld: 'Change Homeworld',
  seizePlanet: 'Seize Planet', useAssetAbility: 'Use Asset Ability', none: 'No action', busy: 'In transit',
};

// Expedition trackers (docs/adr/0009-situation-engine-revisited.md,
// Decision item 1): a compact 3-slider block (Supplies/Exposure/Morale, 0-10,
// same range/neutral-midpoint as context.what's Resources/Reputation/Stress)
// on an expedition-tagged Thread's row, next to its clock — the Thread's own
// clock already IS the fourth ("Progress") dial, so it isn't duplicated here.
function expeditionDialsHtml(t) {
  const dial = (field, label) => `
    <label class="field-label sm">${label} <b class="metric">${t[field]}/10</b>
      <input type="range" min="0" max="10" value="${t[field]}" data-expedition-dial="${esc(t.id)}::${field}">
    </label>`;
  return `<div class="expedition-dials">${dial('supplies', 'Supplies')}${dial('exposure', 'Exposure')}${dial('morale', 'Morale')}</div>`;
}

function threadsBlock(doc) {
  const threads = listThreads(doc);
  const rows = threads.map((t) => {
    const pips = Array.from({ length: t.segments }, (_, i) =>
      `<span class="pip ${i < t.filled ? 'on' : ''}"></span>`).join('');
    return `<div class="thread-row thread-status-${esc(t.status)} thread-priority-${esc(t.priority)} ${t.done ? 'done' : ''}">
      <span class="thread-name">${esc(t.name)}</span>
      <span class="thread-clock" title="${t.filled}/${t.segments}">${pips}</span>
      <select class="thread-status-select" data-thread-status="${esc(t.id)}" title="Narrative lifecycle stage">
        ${THREAD_STATUSES.map((s) => `<option value="${s}" ${s === t.status ? 'selected' : ''}>${esc(THREAD_STATUS_LABELS[s])}</option>`).join('')}
      </select>
      <select class="thread-priority-select" data-thread-priority="${esc(t.id)}" title="Priority">
        ${THREAD_PRIORITIES.map((p) => `<option value="${p}" ${p === t.priority ? 'selected' : ''}>${p[0].toUpperCase()}${p.slice(1)}</option>`).join('')}
      </select>
      <span class="thread-actions">
        <button class="icon-btn" data-thread-adv="${esc(t.id)}" title="Advance">${uiIcon('plus')}</button>
        <button class="icon-btn" data-thread-back="${esc(t.id)}" title="Set back">－</button>
        <button class="icon-btn" data-thread-del="${esc(t.id)}" title="Remove">${uiIcon('x')}</button>
      </span>
      ${t.kind === 'expedition' ? expeditionDialsHtml(t) : ''}
    </div>`;
  }).join('');
  return `<div class="threads">
    <div class="threads-head"><h3>Threads</h3><span class="threads-head-actions"><button class="chip" data-thread-add>${uiIcon('plus')} New thread</button><button class="chip" data-expedition-add>${uiIcon('plus')} Expedition</button></span></div>
    ${threads.length ? rows : '<div class="ws-placeholder">No threads yet. Add a clock for each open question or looming danger.</div>'}
  </div>`;
}

/** Foreshadowing tracking (docs/design/scene-story-integration-plan.md,
 *  scoped down from the Scene/Story spec's own highest-value-flagged
 *  feature) — "I just planted this, remind me to pay it off." Lives on
 *  WHY, next to Threads (both are "things to track and eventually pay
 *  off"), open-only (paid-off entries stay in the record but aren't
 *  shown here — same "don't clutter the live view with resolved things"
 *  posture Threads' own done-filtering already uses elsewhere). */
function foreshadowingBlock(doc) {
  const open = openForeshadowing(doc);
  const rows = open.map((f) => `<div class="thread-row">
      <span class="thread-name">${esc(f.text)}${f.payoffNote ? ` <span class="dim small">— ${esc(f.payoffNote)}</span>` : ''}</span>
      <span class="thread-actions">
        <button class="icon-btn" data-foreshadowing-paidoff="${esc(f.id)}" title="Mark paid off">${uiIcon('check')}</button>
        <button class="icon-btn" data-foreshadowing-remove="${esc(f.id)}" title="Remove">${uiIcon('x')}</button>
      </span>
    </div>`).join('');
  return `<div class="threads">
    <div class="threads-head"><h3>Foreshadowing</h3><span class="threads-head-actions"><button class="chip" data-foreshadowing-add>${uiIcon('plus')} Plant a detail</button></span></div>
    ${open.length ? rows : '<div class="ws-placeholder">Nothing planted yet — jot down anything you drop into a scene that you\'ll want to pay off later.</div>'}
  </div>`;
}

function worldFlagsBlock(doc) {
  const flags = doc.worldFlags || [];
  const rows = flags.map((f) => `<div class="thread-row">
      <span class="thread-name">${esc(f.description)}</span>
      <select class="thread-status-select" data-worldflag-value="${esc(f.id)}">
        ${WORLD_FLAG_VALUES.map((v) => `<option value="${esc(v)}" ${v === f.value ? 'selected' : ''}>${esc(WORLD_FLAG_VALUE_LABEL[v])}</option>`).join('')}
      </select>
      <input type="text" class="thread-name-input" data-worldflag-notes="${esc(f.id)}" value="${esc(f.notes)}" placeholder="Notes…">
      <span class="thread-actions">
        <button class="icon-btn" data-worldflag-remove="${esc(f.id)}" title="Remove">${uiIcon('x')}</button>
      </span>
    </div>`).join('');
  return `<div class="threads">
    <div class="threads-head"><h3>World State Flags</h3><span class="threads-head-actions"><button class="chip" data-worldflag-add>${uiIcon('plus')} Add fact</button></span></div>
    ${flags.length ? rows : '<div class="ws-placeholder">Nothing tracked yet — log a fact whose known/unknown state matters later (e.g. "does the party know X").</div>'}
  </div>`;
}

// A Scene's own 🔮 link — data/entityFieldOracleLinks.js's "scene.<field>"
// entries (added for this split, see the map's own comment), rendered here
// rather than importing drawers/index.js's identical-shaped oracleLinkIcon
// (the two UI modules don't otherwise depend on each other).
function sceneFieldIcon(field, sceneId) {
  const tags = oracleLinkTagsFor('scene', field);
  if (!tags) return '';
  return `<button class="icon-btn icon-mono" data-oracle-field-link="scene.${field}" data-oracle-field-scene="${esc(sceneId || '')}" title="Jump to relevant Oracle table(s): ${tags.map(esc).join(', ')}; what you roll there is added to this field and copied" aria-label="Jump to relevant Oracle tables">${uiIcon('sparkle')}</button>`;
}

// A <textarea>, not <input> — these can run to a full sentence or two, and
// starting at rows="1" then auto-growing (autoGrowSceneField, ui/shell.js,
// on input and once per render) up to a CSS-capped ~4 rows reads far
// better than either a cramped single line or a field that's always tall.
// Collapsed by default (ui.expandedSceneFields, ephemeral — same Set
// shape as drawers/index.js's expandedEnhancements) — clicking the label
// expands just that one field; WHAT's own section opens with all 7
// collapsed to their labels so it reads as a scannable list, not a wall
// of text boxes, until the GM picks one to look at.
function sceneField(scene, key, label, placeholder, ui) {
  const open = ((ui && ui.expandedSceneFields) || new Set()).has(`${scene.id}::${key}`);
  return `<div class="field-label sm">
    <span class="field-label-row">
      <button type="button" class="scene-field-toggle" data-scene-field-toggle="${esc(scene.id)}::${key}">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(label)}</button>
      ${sceneFieldIcon(key, scene.id)}
    </span>
    ${open ? `<textarea data-scene-field="${esc(scene.id)}::${key}" rows="1" placeholder="${esc(placeholder)}">${esc(scene[key] || '')}</textarea>` : ''}
  </div>`;
}

// Latest Scene split fields: Opening/Driver/Clue/Complication/Likely
// Consequence are real, individually-editable fields (domain/scenes.js),
// each linked to its own Oracle category. scene.text (the combined
// narrative, recomposed from these same fields on every edit —
// session.js's updateSceneField) is still kept and used elsewhere (the
// Journal, session recap) but is no longer rendered here as its own
// read-only block (direct follow-up request — it just duplicated what
// these editable fields already show, one narrative twice over). Opening
// holds the FULL line's content (not a fragment nested in a fixed
// template) — editing it directly rewrites what "Opening:" reads in the
// derived text used elsewhere.
// The heading below is deliberately computed live from context.what.intent
// and context.where.siteDescription/surroundings rather than read from the
// scene's own frozen s.summary (set once at generateScene() time) — a GM
// editing Site Description/Immediate Surroundings mid-scene expects the
// heading to reflect that edit immediately, not just future scenes.
function sceneDetailsSummary(doc) {
  const what = (doc.context && doc.context.what) || {};
  const where = (doc.context && doc.context.where) || {};
  const location = [where.siteDescription, where.surroundings].filter(Boolean).join(' — ') || 'the current location';
  const intent = what.intent || 'Discovery';
  return `${intent} at ${location}`;
}

function lastScene(doc, ui) {
  const scenes = doc.scenes || [];
  if (!scenes.length) return '<div class="ws-placeholder">No scenes yet. Continue Story (Advisor) to generate the opening beat.</div>';
  const s = scenes[scenes.length - 1];
  return `<details class="last-scene" open>
    <summary>Scene Details ${s.number} — ${esc(sceneDetailsSummary(doc))}</summary>
    <div class="last-scene-body">
      <div class="scene-fields">
        ${sceneField(s, 'opening', 'Opening', 'What the party notices first…', ui)}
        ${sceneField(s, 'driver', 'Driver', "What's pushing this scene forward…", ui)}
        ${sceneField(s, 'clue', 'Clue', 'A detail that connects to the current thread…', ui)}
        ${sceneField(s, 'complication', 'Complication', 'What makes the obvious choice costly…', ui)}
        ${sceneField(s, 'decisionPoint', 'Decision point', 'What tradeoff does the party have to weigh…', ui)}
        ${sceneField(s, 'consequence', 'Likely consequence', 'What happens if nothing changes…', ui)}
        ${sceneField(s, 'situationLine', 'Current thread', 'The ongoing thread this scene connects to…', ui)}
      </div>
    </div>
  </details>`;
}
