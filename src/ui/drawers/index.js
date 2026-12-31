// drawers/index.js — the tertiary-tier drawer contents (Journal, Oracle,
// Graph, Documents, Settings). Each is a pure render(doc) -> html string;
// interactions are handled by the shell's delegated event handlers.

import { uiIcon, iconText } from '../uiIcon.js';
import { mapArt, hasMapArt, typeArt, artFamily, entityArt, placeholderArt } from '../mapArt.js';
import { listPlaceholders, groupPlaceholders, entityPlaceholder } from '../../domain/placeholders.js';
import { recordLabel, recordStatus, recordThumb } from '../recordLabel.js';
import { helpTip } from '../helpTip.js';
import {
  SCENE_TABLES, buildGroupedOracleTree, filterOracleTree, tablesWithOverrides, excludeFactionOracleTables,
  hasOracleOverride, getOracleTags, isOracleTagLocked, listOracleTagVocabulary,
  filterOracleTreeByTags, rollChoices,
} from '../../domain/oracles.js';
import { ORACLE_TABLE_SOURCES, ORACLE_GROUPS_FANTASY } from '../../data/oracleGroups.js';
import { referenceDocSource } from '../../domain/permissions.js';
import { oracleLinkTagsFor } from '../../data/entityFieldOracleLinks.js';
import { campaignHistory, timelineEntityIds, TIMELINE_KINDS } from '../../domain/factionChanges.js';
import { storyMode, storyTimeline, activeTurnWorkflows, actGuidance, listActs, stepTitleAndDetails, firstLine, sceneSteps, oneScenePerStep } from '../../domain/storyStructure.js';
import { STORY_STRUCTURE_CHOICES } from '../../data/storyStructures.js';
import { STORY_OPENING } from '../../data/storyStructures.js';
import { STORY_LOOP_LEVELS } from '../../data/storyLoop.js';
import { nextBeatOptions, encounterReadiness, findTurnStep, plainStepText, plainStepTitle, freeTurnSteps, sceneStepEncounters } from '../../domain/nextBeat.js';
import { canMoveStoryItem } from '../../domain/timelineEdit.js';
import { listTales, taleView, sceneStepRows } from '../../domain/tales.js';
import { mapPlacesFor } from '../../domain/mapPlaces.js';
import { termText, currentGlossary, glossaryTip } from '../rulebookText.js';
import { RULEBOOK_TERM_SETS } from '../../data/rulebookTerms.js';
import { flatPlaceTree, placeKindOf, placeParent, parentChoices, PARENT_KINDS } from '../../domain/placeTree.js';
import { isPlayEncounter, ENCOUNTER_STATES, sceneEncounters, encounterLocationIds, encounterPlaceText, activeSceneEncounterId } from '../../domain/encounters.js';
import { activeRulebooks, campaignRulebookTables, unlicensedRulebooks, rulebookTableStatus } from '../../domain/rulebookLibrary.js';
import { GLOSSARY_CATEGORIES, searchGlossary, formatModifier, parseModifiers } from '../../domain/modifiers.js';
import { rowRange } from '../../domain/rulebookTables.js';

/** Each modifier as a badge chip. */
export function modBadges(mods, sep = ' ') {
  return (mods || []).map((m) => '<span class="chip sm mod-badge">' + esc(formatModifier(m)) + '</span>').join(sep);
}
import { backgroundLabel, backgroundTablesFor, entityTraits, backgroundDetails, entityModifiers } from '../../domain/battle.js';
import { imagesAwaitingSource, imagesMissingNoSource } from '../../domain/imageTransfer.js';
import { factionSettings } from '../../domain/factionTurn.js';
import { factionLensGraph, factionHealthCheck } from '../../domain/factionLens.js';
import { stanceLabel } from '../../domain/factionProfile.js';
import { FACTION_MODES, FACTION_PRESSURES, RESOLUTION_STYLES, FACTION_TURN_TRIGGERS, APPROVAL_POLICIES } from '../../data/factionActions.js';
import { IMPACT_LEVELS } from '../../data/factionEventKinds.js';
import { CONFLICT_STAGES, CONFLICT_STATUSES, CONFLICT_STAKES, CONFLICT_RESOLUTION_PATHS, CONFLICT_SIDE_ROLES, CONFLICT_PRESSURES, CONFLICT_PRESSURE_MAX } from '../../data/conflictLadder.js';
import { plainSnippet, wikiPanel, wikiPage, wikiReadButton, visibilitySwitch } from './wiki.js';
import { PLACE_KINDS, PLACE_KIND_LABEL } from '../../domain/wiki.js';
import { loreSubPages } from '../../domain/loreImport.js';
import { lastEntityDelete } from '../../domain/entityTrash.js';
import { placeDetailFields, placeTheme, themeLabel, siteThemeChoices } from '../../domain/placeDetails.js';
import { lightState, lightRemaining, isLit, formatLight } from '../../domain/torchTimer.js';
import {
  listEntities, filterEntities, getEntity, ENTITY_TYPES, TYPE_LABEL, entityTypeLabel, listTagVocabulary, listEntityTagVocabulary,
  RELATIONSHIP_TYPES, RELATIONSHIP_TYPE_LABEL, isRelationshipFlagged, computeFactionMaxHp,
  getSystemForLocation, getStarForLocation, getHexZoneForLocation, weaponItems, groupLocationLinks,
  listMovingFactions, LOCATION_OBJECT_TYPES, ENTITY_GROUP_KINDS, groupEntitiesByLinks, factionMemberships, PARTY_FACTION_ID, tagsOfEntities,
} from '../../domain/entities.js';
import { factionTurfColors, hexTurf } from '../../domain/territory.js';
import { sortStatblockGroups, getStatblockTemplates, isNumberTextfield, itemQty } from '../../domain/statblocks.js';
import { listTemplates } from '../../domain/statblockTemplates.js';
import { buildGraph, computeLayout, labelsAbove, relationshipGraph, graphOfTypes } from '../../domain/graph.js';
import { imageSrc, hasLocalBlob } from '../imageSrc.js';
import { BUILD } from '../../core/buildInfo.js';
import { getDocument, listDocuments, listDocumentMentions, allDocumentTags, filterDocuments, listCampaignReferenceDocuments, missingDocuments } from '../../domain/documents.js';
import { listPartyMembers, listPartyTrackers, gaugeWindow, listPartyHeadlineTracks, listPartyFriends, assetRow, getPartyAssetEntityNote } from '../../domain/party.js';
import { COLONY_FIELDS, getColonyFields, listCrewRows, listLifeformEncounters, CREW_ROLES, listColonyEncounters } from '../../domain/colony.js';
import { lifeformEncounterRangeLabel } from '../../domain/lifeforms.js';
import { getMarket, priceAt, listCargoManifest, listContracts } from '../../domain/trade.js';
import { COMMODITIES, findCommodity } from '../../data/commodities.js';
import { THREAD_STATUSES, THREAD_STATUS_LABELS, THREAD_PRIORITIES } from '../../domain/threads.js';
import { getPressureTrack } from '../../domain/factions.js';
import { factionPairStanceHtml } from './factions.js';
import { getFactionGoalTrack, factionEventsByRound, getConflictEscalationTrack, factionsPresentAt } from '../../domain/factionTurnEngine.js';
import { ACTIVITIES } from '../../domain/activities.js';
import { generateConflictSeed } from '../../domain/factionConflicts.js';
import { factionProviderFor } from '../../data/factionRulesProviders.js';
import { getEnhancements, strainUsed, strainCapacity, isOverStrained } from '../../domain/enhancements.js';
import { getMechanicsIndex } from '../../domain/mechanicsIndex.js';
import { ENHANCEMENT_TYPES } from '../../data/enhancementTypes.js';
import { DICE_3D_THEMES, findDice3dTheme, DICE_3D_COLOR_PRESETS } from '../../data/dice3dThemes.js';
import { buildGuideTree, getActiveGuideDoc } from '../../domain/guide.js';
import { buildMentionEditorHTML, richToolbarHTML, richToolbarToggleHTML, toolbarCollapsed } from '../mentionEditor.js';
import { buildSessionRecap } from '../../domain/recap.js';
import { RULESETS, findRuleset, STARFORGED_PROGRESS_DIFFICULTIES, findProgressDifficulty } from '../../data/rulesets.js';
import { GEAR_TEMPLATE_SYSTEMS, findGearTemplate } from '../../data/gearTemplates.js';
import { GEAR_CATALOG, findCatalogItem } from '../../data/gearCatalog.js';
import { RULES_PROVIDERS, GAMEPLAY_AREAS, providerLabel, resolveProviderChoice, resolveActiveProviderChoice, isGameSystemActivated, isTurnStepSystemActive, matchesEnabledModule, isLicensed, isLicenseInUse, areLicenseDocsInUse, isPackInUse, licenseFor, licenseFamilies, licenseForDoc, isSupplementInUse, rulesConstitutionOptionIds, moduleProviderId, rulesetFallback } from '../../data/rulesConstitution.js';
import { CONTENT_PACKS_MANIFEST } from '../../data/contentPacksManifest.js';
import { countSourcePackEntities } from '../../domain/contentPack.js';
import { CSS_TEMPLATES } from '../../data/cssTemplates.js';
import { SOURCEBOOK_INVENTORY } from '../../data/sourcebookInventory.js';
import { listGalleryImages, listGalleryTagVocabulary, getGalleryImage, isGalleryVideo } from '../../domain/gallery.js';
import { listTocSources, findReferenceToc, isTocDeclined } from '../../domain/toc.js';
import { listBattlemaps, getActiveBattlemap, listBattlemapFloors } from '../../domain/battlemaps.js';
import { BATTLEMAP_ICONS, findBattlemapIcon } from '../../data/battlemapIcons.js';
import { listHexMaps, getActiveHexMap, getHex, axialToPixel, hexVertexPoints, HEX_SIZE, ENCOUNTER_VERTEX_ORDER, hexEdgeMidpoints, edgeNeighbor, hexMapMode, hexMapHasLocation, hexBodyArt } from '../../domain/hexcrawls.js';
import { STARCHART_BODIES } from '../../data/starchartArt.js';
import { isSciFiPlaces } from '../../data/locationGroups.js';
import { HEXCRAWL_GEOGRAPHY_ICONS, findHexcrawlGeography, HEXCRAWL_THREAT_ICONS, findHexcrawlThreat, HEXCRAWL_STARCHART_GEOGRAPHY_ICONS, HEXCRAWL_STARCHART_THREAT_ICONS, SURFACE_VARIANTS, MAP_PLACE_KINDS, basePlaceKind, hexLocationIconsFor, placeKindsNotOffered } from '../../data/hexcrawlIcons.js';
import {
  listDungeonMaps, getActiveDungeonMap, dungeonMapName, getDungeonTile, computeDungeonAppendCells, computeMergeRectangle, dungeonNeedsEntrance,
  listDungeonFloors, floorLabel, DUNGEON_GRID_SIZE, canRollDungeonContent, dungeonContentDots, dungeonContentPresentOn, isDungeonContentPresent,
  dungeonTileHasSecrets, dungeonTileRoomRole, dungeonRoomLocationId, dungeonContentPlaceId,
} from '../../domain/dungeonCrawls.js';
import { entitiesHere, hexDungeons, dungeonHexes } from '../../domain/mapPlaces.js';
import { currentSessionNumber, journalSessions, journalSessionNumbers, sessionAttendeeChoices, inWorldTimeline } from '../../domain/journal.js';
import { DUNGEON_THEMES } from '../../data/dungeonThemes.js';
import { DUNGEON_CRAWL_ARCHETYPES, ALL_DUNGEON_CRAWL_ARCHETYPES, findDungeonCrawlArchetype, findDungeonCrawlPack, DUNGEON_ROOM_FALLBACK_PALETTE, DUNGEON_CONTENT_CATEGORIES } from '../../data/dungeonCrawlTiles.js';
import { DUNGEON_DRESSING_ICONS, findDungeonDressingIcon, DUNGEON_TILE_GRID_SIZE } from '../../data/dungeonCrawlDressing.js';
import { FIVE_LEAGUES_ORIGINS, FIVE_LEAGUES_COMPENDIUM_ORIGINS, findFiveLeaguesOrigin } from '../../data/fiveLeaguesOrigins.js';
import {
  FIVE_LEAGUES_CHARACTER_TYPES, findFiveLeaguesCharacterType,
  FIVE_LEAGUES_SKILLS,
  FIVE_LEAGUES_BACKGROUNDS, findFiveLeaguesBackground, availableFiveLeaguesBackgrounds,
  FIVE_LEAGUES_ARMOR_TYPES, findFiveLeaguesArmorType, FIVE_LEAGUES_ARMOR_TRAITS,
  FIVE_LEAGUES_WEAPON_TRAITS, FIVE_LEAGUES_WEAPON_CATALOG,
  FIVE_LEAGUES_GEAR_LOCATIONS, FIVE_LEAGUES_ITEM_CATALOG,
} from '../../data/fiveLeaguesCharacter.js';
import { FIVE_LEAGUES_SPELLS } from '../../data/fiveLeaguesSpells.js';
import { listFiveLeaguesSelfWeapons, getFiveLeaguesActiveWeapon, parseFiveLeaguesWeaponDamage, characterSkillNames, originAttributesText, fiveLeaguesGearModifiers, fiveLeaguesCatalogDescription, fiveLeaguesArmorRating } from '../../domain/fiveLeagues.js';
import { findFiveLeaguesEnemyTrait } from '../../data/fiveLeaguesEnemyTraits.js';
import { findLocationTypeIcon } from '../../data/locationTypeIcons.js';
import { getSector, listTouchedSectors, adjacentSectors, deriveSectorIcon, generateMissionHooks, gridSizeOf, countInvestigationSites, MAX_INVESTIGATION_SITES, worldTrackerAttentionItems } from '../../domain/worldTracker.js';
import { WORLD_TRACKER_ICONS, findWorldTrackerIcon } from '../../data/worldTrackerIcons.js';
import { GENRE_PACKS, bestiaryTerm, factionPowersGroup, factionActionGroup, isFantasyGenre } from '../../data/genrePacks.js';
import { ECONOMY_MODELS, economyTypesForModel } from '../../data/economyTypes.js';
import { biomesForGenrePack } from '../../data/biomes.js';
import {
  STARPORT_CLASSES, WORLD_SIZES, ATMOSPHERES, HYDROGRAPHICS, POPULATIONS, GOVERNMENTS, LAW_LEVELS, BASES, TRADE_CODES, findTradeCode,
} from '../../data/hostileUwpTables.js';
import { HOSTILE_LOCATIONS_META } from '../../data/hostileLocationsMeta.js';
import { DOCS_MANIFEST } from '../../data/docsManifest.js';
import { REFERENCE_LIBRARY_MANIFEST } from '../../data/referenceLibraryManifest.js';
import { GATEABLE_MODULES } from '../../core/schema.js';
import { drawerMeta, POSITION_ASSIGNABLE_IDS } from '../drawerMeta.js';
import { resolvePositionContentId, WIKI_OPEN_TARGETS, wikiOpenTarget } from '../../domain/rulesProfiles.js';
import { getCurrentTurnStep } from '../../domain/turnSteps.js';
import { crewTaskRows } from '../../domain/crewTasks.js';
import { canAccessGameSystem } from '../../domain/entitlements.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Phase A audit: BIOMES (data/biomes.js) is still tagged by the OLD
// per-Game-System ids ('hostile'/'cyberpunk'/'fantasy'), not the newer
// umbrella Genre Pack ids — 'hostile' biomes are genuinely Hostile-book-
// specific terrain, not generic-sci-fi. Now that a sci-fi campaign's own
// settings.genrePack is the shared 'sci-fi-generic' pack rather than
// 'hostile' directly, biomesForGenrePack(doc.settings.genrePack) alone
// would return nothing for every sci-fi campaign — resolved through the
// Rules Constitution's own 'frontier-setting' choice instead when the
// broader pack is the sci-fi one (defaults to 'hostile', matching exactly
// what every existing campaign already saw before this restructuring);
// any other genre pack (cyberpunk/fantasy/dnd5e) passes through unchanged.
function resolveBiomeGenrePackId(doc) {
  const genrePack = doc.settings.genrePack || 'sci-fi-generic';
  if (genrePack === 'sci-fi-generic') return resolveActiveProviderChoice(doc, 'frontier-setting') || 'hostile';
  return genrePack;
}

// "a Faction" / "an NPC" / "an Asset" — for the relationship-flag tooltip below.
const withArticle = (word) => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);

// Wraps a <input type="number"> with +/- stepper buttons — direct
// follow-up request: "use this number counter textbox as the default for
// all textboxes used for numbers," generalizing the pattern Party
// Trackers' own counter fields established, no native spin-arrow chrome
// (see .party-tracker-value-input's own CSS comment). Both buttons sit
// AFTER the field, "+" then "-" (direct follow-up request — previously "+"
// sat before the field and "-" after it). Deliberately generic and
// DOM-only: the buttons don't know or need to know what the input commits
// to — a click nudges the wrapped input's OWN value by ±1 (clamped to
// whatever min/max attributes it already carries) and dispatches a real
// 'change' AND 'input' event on it (shell.js's data-num-step handler), so
// whichever data-* commit attribute the input already has fires exactly
// as if the GM had typed the new value and blurred it — no new per-field
// wiring needed at any of this helper's call sites, only wrapping the
// existing <input> markup.
// Exported for workspace/index.js's Navigator workflow cards (direct
// follow-up request: "include the Campaign Turn field with the Campaign
// Workflow addition to Navigator... bundled together wherever deployed")
// — reused verbatim rather than re-implemented, so the ＋/－ buttons behave
// identically in both places (same generic [data-num-step] delegated
// handler already drives every other numStepper in the app).
export function numStepper(inputHtml) {
  return `<span class="num-stepper">
    ${inputHtml}
    <button type="button" class="icon-btn num-stepper-btn" data-num-step="1" tabindex="-1" title="+1">${uiIcon('plus')}</button>
    <button type="button" class="icon-btn num-stepper-btn" data-num-step="-1" tabindex="-1" title="-1">${uiIcon('minus')}</button>
  </span>`;
}

export function renderDrawer(id, doc, ui = {}) {
  switch (id) {
    case 'journal': return journal(doc, ui);
    case 'oracle': return oracle(doc, ui);
    case 'cast': return entities(doc, ui);
    case 'entity-detail': return entityDetail(doc, ui);
    case 'wiki': return wikiPanel(doc, ui);
    case 'party': return party(doc, ui);
    case 'colony': return colony(doc, ui);
    case 'trade': return trade(doc, ui);
    case 'guide': return guide(doc, ui);
    case 'settings': return settings(doc, ui);
    case 'graph': return graph(doc, ui);
    case 'documents': return documents(doc, ui);
    case 'gallery': return gallery(doc, ui);
    case 'battlemap': return battlemap(doc, ui);
    case 'hexcrawl': return hexcrawl(doc, ui);
    case 'dungeoncrawl': return dungeoncrawl(doc, ui);
    case 'world-tracker': return worldTracker(doc, ui);
    default: return `<p class="ws-placeholder">Drawer “${esc(id)}”.</p>`;
  }
}

// Sorted by label (Asset/Faction/Location/Lore/NPC), not ENTITY_TYPES'
// declaration order — that order still governs "+ Add" button placement and
// statblock-add-choices elsewhere, just not this filter row. A function, not
// a module-level constant, since the label (and therefore the sort order)
// is genre-aware (entityTypeLabel) — Fantasy (generic)'s "Monster" sorts
// differently than "Lifeform" would.
function entityTypesByLabel(genrePackId) {
  return [...ENTITY_TYPES].sort((a, b) => entityTypeLabel(a, genrePackId).localeCompare(entityTypeLabel(b, genrePackId)));
}

// The Cast drawer: list-only — search, type filter, "Generate…" (its head,
// see shell.js's headExtraForDrawer), draggable/clickable rows. No inline
// inspector (that moved to its own "Entity Detail" tab, entityDetail()
// below). Cast is an ordinary drawer tab (docs/adr/0032 removed the anchor-
// beside-another-drawer mechanism it used to open into). Clicking a row
// opens Entity Detail (data-open-entity, same as a mention link or a
// relationship chip). Dragging to link or mention needs the row armed first
// (double-click, or long-press on touch; design/adr/entity-link-gesture.md);
// an armed row on touch can also be dragged onto another tab (switches to
// it) or the header (reveals Mission Control) mid-drag — see shell.js's
// onTouchMove.
export function entities(doc, ui) {
  const allItems = listEntities(doc);
  const typeFilter = ui.entityTypeFilter || '';
  const search = ui.entitySearch || '';
  const activeTags = ui.entityTagFilters || new Set();
  // Pure, shared with shell.js's data-entity-del handler (so deleting the
  // active entity while Cast is filtered lands on the next entity Cast
  // ITSELF still shows, not just the first one in the whole campaign).
  const items = filterEntities(doc, { types: typeFilter ? [typeFilter] : null, search, tags: [...activeTags] });
  const active = getEntity(doc, doc.entities && doc.entities.activeId);
  const typeChips = ['', ...entityTypesByLabel(doc.settings.genrePack)].map((t) => `
    <button class="chip sm ${typeFilter === t ? 'active' : ''}" data-entity-type-filter="${t}">${t ? entityTypeLabel(t, doc.settings.genrePack) : 'All'}</button>`).join('');
  // Linking is deliberate (design/adr/entity-link-gesture.md): a row only
  // becomes a drag source once double-clicked or long-pressed, which
  // highlights it. Until then a touch scrolls the list and a click opens.
  const armedId = ui.entityLinkArmedId || '';
  const armed = armedId ? getEntity(doc, armedId) : null;
  // Select mode (direct request, 2026-12-28): a click picks a row instead
  // of opening it, and the bar above the list deletes the picked records.
  const selecting = !!ui.entitySelectMode;
  const picked = ui.entitySelected || new Set();
  const rowHtml = (e) => {
    const isArmed = armed && armed.id === e.id;
    const line = plainSnippet(plainText(e.overview), 90);
    if (selecting) {
      const on = picked.has(e.id);
      return `
        <button type="button" class="entity-list-row entity-select-row${on ? ' sel' : ''}" data-entity-select-row="${esc(e.id)}" aria-pressed="${on}" title="${on ? 'Selected: click to leave out' : 'Click to select'}">
          <span class="entity-select-box" aria-hidden="true">${on ? uiIcon('check') : ''}</span>
          ${recordThumb(doc, e)}
          <span class="entity-list-text">
            <span class="entity-list-head"><span class="entity-list-name">${esc(e.name) || '<em>Unnamed</em>'}</span> <span class="class-label entity-type-tag">${esc(recordLabel(doc, e))}</span></span>
            ${line ? `<span class="entity-list-line">${esc(line)}</span>` : ''}
          </span>
        </button>`;
    }
    return `
        <button class="entity-list-row ${active && active.id === e.id ? 'sel' : ''}${isArmed ? ' link-armed' : ''}" data-entity-list-row="${esc(e.id)}"${isArmed ? ` draggable="true" data-drag-entity="${esc(e.id)}"` : ''} data-drop-entity="${esc(e.id)}" data-open-entity="${esc(e.id)}" title="${isArmed ? 'Drag onto another entity to link, or onto the Journal or a field to mention · double-click to cancel' : 'Click to open · double-click or long-press to link'}">
          ${isArmed ? '<span class="entity-drag-handle" aria-hidden="true">⠿</span>' : ''}
          ${recordThumb(doc, e)}
          <span class="entity-list-text">
            <span class="entity-list-head"><span class="entity-list-name">${esc(e.name) || '<em>Unnamed</em>'}</span> <span class="class-label entity-type-tag">${esc(recordLabel(doc, e))}</span></span>
            ${line ? `<span class="entity-list-line">${esc(line)}</span>` : ''}
            ${recordStatus(e)}
          </span>
          ${e.relationships && e.relationships.length ? `<span class="entity-list-links" title="${e.relationships.length} link${e.relationships.length === 1 ? '' : 's'}">${uiIcon('link')}${e.relationships.length}</span>` : ''}
        </button>`;
  };
  // Group by a Faction, Location or Encounter (ui.entityGroupBy): each one
  // heads a group, its linked entities under it by type; the rest follow.
  const groupBy = ENTITY_GROUP_KINDS.some((k) => k.id === ui.entityGroupBy) ? ui.entityGroupBy : '';
  const groupedBody = () => {
    const { groups, other } = groupEntitiesByLinks(doc, items, groupBy);
    const kindLabel = entityTypeLabel(groupBy, doc.settings.genrePack);
    const groupHtml = groups.map((g) => `<div class="entity-group">
        ${rowHtml(g.head)}
        ${g.sections.length ? g.sections.map((sec) => `<div class="entity-group-sub">
          <h5 class="entity-group-sub-head">${esc(entityTypeLabel(sec.type, doc.settings.genrePack))} <span class="dim small">${sec.items.length}</span></h5>
          ${sec.items.map(rowHtml).join('')}
        </div>`).join('') : '<p class="dim small entity-group-none">Nothing linked yet.</p>'}
      </div>`).join('');
    const otherHtml = other.length ? `<h4 class="entity-list-group-head">Not linked to a ${esc(kindLabel)} <span class="dim small">${other.length}</span></h4>${other.map(rowHtml).join('')}` : '';
    return (groupHtml || `<p class="dim small">No ${esc(kindLabel)} records yet.</p>`) + otherHtml;
  };
  // Locations as a tree (direct request, 2026-12-24): realm, region, site,
  // then a building's floors and rooms or a dungeon's levels and rooms, each
  // under the place it is in (domain/placeTree.js).
  const treeRow = ({ entity, depth }) => `<div class="entity-tree-row" style="--tree-depth:${depth}">${depth ? '<span class="entity-tree-branch" aria-hidden="true"></span>' : ''}${rowHtml(entity)}</div>`;
  const listBody = groupBy ? groupedBody() : typeFilter === 'location'
    ? `<div class="entity-tree">${flatPlaceTree(doc, items).map(treeRow).join('')}</div>`
    : items.map(rowHtml).join('');
  // Search, type chips and tags are hidden behind the head's magnifying
  // glass (ui.entityFiltersOpen) until the GM asks for them.
  return `
    ${ui.entityFiltersOpen ? `<div class="entity-filter-group">
      <input class="drawer-search" data-entity-search value="${esc(ui.entitySearch || '')}" placeholder="Search Entities: any text in their records…">
      <div class="entity-type-filter-row">${typeChips}</div>
      ${entityTagFilterRow(doc, ui, typeFilter, search)}
      <label class="entity-group-by"><span class="dim small">Group by</span>
        <select data-entity-group-by aria-label="Group the list by">
          <option value="">None</option>
          ${ENTITY_GROUP_KINDS.map((k) => `<option value="${k.id}" ${groupBy === k.id ? 'selected' : ''}>${esc(entityTypeLabel(k.id, doc.settings.genrePack) || k.label)}</option>`).join('')}
        </select></label>
    </div>` : ''}
    ${catalogPickerBlock(ui)}
    ${entitySelectBar(doc, items, ui)}
    ${armed ? `<div class="entity-link-banner" role="status">${uiIcon('link')} Linking <b>${esc(armed.name || 'Unnamed')}</b>: drag it onto another entity to link them, or onto the Journal or a field to mention it. <button type="button" class="btn ghost sm" data-entity-link-cancel>Cancel</button></div>`
      : helpTip('Double-click or long-press an entity to link it, then drag.')}
    <div class="entity-list">
      ${items.length ? listBody
        : (allItems.length ? '<p class="empty-state">No entities match that search or filter.</p>' : '<p class="empty-state">No entities yet. Add one above, or type @Name in a note or situation to create one automatically.</p>')}
    </div>`;
}

// The bar above the Entities list: Select (pick several records, then
// delete them together) and Undo delete, which puts the last delete back
// with its links (domain/entityTrash.js, the last five deletes).
function entitySelectBar(doc, items, ui) {
  const undo = (doc.entityTrash || []).length;
  const names = lastEntityDelete(doc);
  const undoBtn = undo ? `<button type="button" class="btn ghost sm" data-entity-undo-delete title="Put back ${esc(names.join(', '))} and the links to ${names.length === 1 ? 'it' : 'them'} (the last ${undo} deletes can be undone)">${uiIcon('undo-2')} Undo delete <span class="dim small">${undo}</span></button>` : '';
  if (!ui.entitySelectMode) return `<div class="entity-select-bar"><button type="button" class="btn ghost sm" data-entity-select-mode title="Pick several records, to delete them together">${uiIcon('circle-check')} Select</button>${undoBtn}</div>`;
  const picked = ui.entitySelected || new Set();
  const shown = items.filter((e) => e.id !== PARTY_FACTION_ID);
  const n = shown.filter((e) => picked.has(e.id)).length;
  const all = shown.length > 0 && n === shown.length;
  return `<div class="entity-select-bar selecting" role="toolbar" aria-label="Selected records">
    <span class="small">${n} selected</span>
    <button type="button" class="btn ghost sm" data-entity-select-all="${all ? 'none' : 'all'}">${all ? 'Select none' : `Select all ${shown.length}`}</button>
    <button type="button" class="btn danger sm" data-entity-delete-selected ${n ? '' : 'disabled'} title="Delete the selected records; Undo delete puts them back">${uiIcon('trash-2')} Delete</button>
    <button type="button" class="btn ghost sm" data-entity-select-mode title="Stop selecting">Done</button>
    ${undoBtn}
    ${n ? entityBulkTagRow(doc, shown.filter((e) => picked.has(e.id)).map((e) => e.id)) : ''}
  </div>`;
}

// Tags for every selected record at once: type one to add it to all of
// them, or remove one they carry from all of them (each chip says how many
// of the selected carry it).
function entityBulkTagRow(doc, ids) {
  const carried = tagsOfEntities(doc, ids);
  const vocab = [...new Set(listEntities(doc).flatMap((e) => e.tags || []))].sort((a, b) => a.localeCompare(b));
  return `<div class="entity-bulk-tags">
    <span class="field-label-static">Tags</span>
    <input class="entity-bulk-tag-input" data-entity-bulk-tag list="entity-bulk-tag-list" placeholder="Tag to add…" aria-label="Tag to add to the selected records">
    <datalist id="entity-bulk-tag-list">${vocab.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
    <button type="button" class="btn ghost sm" data-entity-bulk-tag-add title="Add this tag to every selected record">${uiIcon('plus')} Add to ${ids.length}</button>
    ${carried.map((c) => `<span class="tag-chip">${esc(c.tag)} <span class="dim small">${c.count}/${ids.length}</span><button type="button" class="icon-btn" data-entity-bulk-tag-remove="${esc(c.tag)}" title="Remove ${esc(c.tag)} from every selected record" aria-label="Remove ${esc(c.tag)} from the selected records">${uiIcon('x')}</button></span>`).join('')}
  </div>`;
}

// Cumulative tag sub-filter (ADR 0012) — mirrors the Documents drawer's
// docTagFilters/docTagListOpen pattern exactly, generalized from documents
// to entities: the chip list is whatever tags the CURRENT type filter/search
// already narrowed to (listEntityTagVocabulary), so it updates live as the
// type filter changes rather than showing every tag in the campaign at once.
// AND semantics — picking more tags narrows further, same as Documents.
function entityTagFilterRow(doc, ui, typeFilter, search) {
  const vocab = listEntityTagVocabulary(doc, { types: typeFilter ? [typeFilter] : undefined, search });
  if (!vocab.length) return '';
  const activeTags = ui.entityTagFilters || new Set();
  const listOpen = !!ui.entityTagListOpen;
  const chips = vocab.map((t) => `<button class="chip sm ${activeTags.has(t) ? 'active' : ''}" data-entity-tag-filter="${esc(t)}">#${esc(t)}</button>`).join('');
  return `<div class="entity-tag-filter">
    <button class="btn ghost sm" data-entity-tag-list-toggle>${listOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Tags (${vocab.length})${activeTags.size ? ` · ${activeTags.size} active` : ''}</button>
    ${listOpen ? `<div class="entity-tag-filter-row">${chips}</div>` : ''}
  </div>`;
}

// The "+ Item (from catalog)" inline picker (ADR 0012) — opened via the
// Cast drawer head's Generate… select (data-entity-generate="catalog-item",
// shell.js). A search box plus a flat list (not grouped by category — the
// catalog is small enough that a flat scroll is fine) of matching
// data/gearCatalog.js entries; clicking one creates the Item entity via
// createItemFromCatalog and closes the picker.
function catalogPickerBlock(ui) {
  if (!ui.catalogPickerOpen) return '';
  const q = (ui.catalogSearch || '').trim().toLowerCase();
  const items = GEAR_CATALOG.filter((c) => !q || [c.name, c.category, ...(c.tags || [])].join(' ').toLowerCase().includes(q));
  const rows = items.map((c) => `
    <button class="catalog-item-row" data-catalog-add="${esc(c.id)}" title="Add ${esc(c.name)} as a new Item entity">
      <span class="catalog-item-name">${esc(c.name)}</span>
      <span class="dim small">${esc(c.category)}</span>
      <span class="catalog-item-tags">${(c.tags || []).map((t) => `<span class="chip sm">${esc(t)}</span>`).join('')}</span>
    </button>`).join('');
  return `<div class="catalog-picker">
    <div class="catalog-picker-head">
      <input class="drawer-search" data-catalog-search value="${esc(ui.catalogSearch || '')}" placeholder="Search the gear/weapon/armor catalog…" autofocus>
      <button class="icon-btn" data-catalog-picker-close title="Close" aria-label="Close">${uiIcon('x')}</button>
    </div>
    <div class="catalog-picker-list">
      ${rows || '<p class="ws-placeholder">No catalog items match that search.</p>'}
    </div>
  </div>`;
}

// "Find entity to link" — a searchable alternative to the plain <select>
// picker below it in the Relationships section, mainly for a long Cast
// (a native dropdown has no search of its own) and for compact/phone
// widths specifically, where Cast can't be open side-by-side with the
// Entity Editor to drag from the way desktop can (design/UX-ROADMAP.md
// Steps 4/5 made the drawer the one visible panel there). Deliberately
// tap-to-link, not drag-to-link — cross-panel touch drag is one of the
// more fragile mobile interactions to get right without a real device to
// verify it on, and a floating list the GM can just tap an entity in
// reaches the same "link this to the open entity" outcome with one fewer
// gesture regardless of device. Positioned as a smaller window over the
// top half of the panel (styles/cockpit.css's `.rel-picker`), so the
// Relationships section stays visible in spirit even though tapping here
// doesn't need it to be reachable underneath. Uses the same shared
// filterEntities() Cast's own search bar does, so "find X" behaves
// identically everywhere it's asked.
function relPickerBlock(doc, e, ui) {
  if (!ui.relPickerOpen) return '';
  const q = ui.relPickerFilter || '';
  const items = filterEntities(doc, { search: q }).filter((x) => x.id !== e.id);
  const rows = items.map((x) => `
    <button class="catalog-item-row" data-rel-picker-pick="${esc(x.id)}" title="Link ${esc(x.name) || 'Unnamed'} to ${esc(e.name) || 'this entity'}">
      <span class="entity-type-tag">${entityTypeLabel(x.type, doc.settings.genrePack) || 'Entity'}</span>
      <span class="catalog-item-name">${esc(x.name) || '<em>Unnamed</em>'}</span>
      <span class="catalog-item-tags">${(x.tags || []).map((t) => `<span class="chip sm">${esc(t)}</span>`).join('')}</span>
    </button>`).join('');
  return `<div class="rel-picker">
    <div class="catalog-picker-head">
      <input class="drawer-search" data-rel-picker-search value="${esc(q)}" placeholder="Find an entity to link…" autofocus>
      <button class="icon-btn" data-rel-picker-close title="Close" aria-label="Close">${uiIcon('x')}</button>
    </div>
    <div class="catalog-picker-list">
      ${rows || '<p class="ws-placeholder">No entities match that search.</p>'}
    </div>
  </div>`;
}

// Entity Detail (2026-07-05 restructure): the name/type/tags/overview/
// statblocks/relationships form Cast used to show inline, now its own tab —
// opened only by clicking an entity somewhere (never picked from the edge
// nav directly; see shell.js's DRAWER_META/openDrawerTab('entity-detail')).
function entityDetail(doc, ui) {
  const active = getEntity(doc, doc.entities && doc.entities.activeId);
  if (!active) return '<p class="dim small">Click an entity anywhere (Entities, a mention, a relationship, the graph, ...) to see it here.</p>';
  // Read mode (design/WIKI-ROADMAP.md W2): the same entity as a wiki page.
  if (ui.wikiReadIds && ui.wikiReadIds.has(active.id)) return wikiPage(doc, active, ui);
  // The whole editor is a relationship drop target, not just the
  // Relationships section specifically — dragging an entity from Cast (or
  // anywhere else draggable, e.g. a WHO/WHERE chip) and dropping it
  // anywhere over this tab links it to whichever entity is currently open,
  // the same addRelationship() an explicit drop on a Cast row already used.
  return `<div class="entity-inspector" data-drop-entity="${esc(active.id)}">${inspector(doc, active, ui)}</div>`;
}

// Finds the "Bond: <otherName>" track field entities.js's ensureBondTrack
// auto-creates on a Starforged character sheet, if this entity has one —
// {gi, field}, gi being the statblock group's index (for the "view in
// Character Sheet" jump button below), or null if no such track exists
// (no Starforged sheet, or this bond predates one being added).
function bondFieldFor(e, otherName) {
  if (!Array.isArray(e.statblocks)) return null;
  const key = `Bond: ${otherName}`;
  for (let gi = 0; gi < e.statblocks.length; gi++) {
    const g = e.statblocks[gi];
    if (g.kind !== 'character' || g.ruleset !== 'starforged') continue;
    const field = g.fields.find((f) => f.key === key);
    if (field) return { gi, field };
  }
  return null;
}

// A field's 🔮 "jump to relevant Oracle(s)" link (docs/adr/0016-oracle-
// tags-and-field-links.md) — right-aligned next to the field's label, only
// rendered when data/entityFieldOracleLinks.js has an entry for this
// "entityType.field" key. Clicking it (shell.js's data-oracle-field-link
// handler) opens the Oracle drawer pre-filtered to every table carrying
// any of the field's linked tags.
function oracleLinkIcon(entityType, field) {
  const tags = oracleLinkTagsFor(entityType, field);
  if (!tags) return '';
  return `<button class="icon-btn icon-mono" data-oracle-field-link="${entityType}.${field}" title="Jump to relevant Oracle table(s): ${tags.map((t) => esc(t)).join(', ')}; what you roll there is added to this field and copied" aria-label="Jump to relevant Oracle tables">${uiIcon('sparkle')}</button>`;
}

// A field label + its optional 🔮 link, right-aligned on the same line —
// replaces a bare `<label class="field-label">Text ...` opening tag for
// exactly the fields data/entityFieldOracleLinks.js links; every other
// field is untouched.
// `hint` is an optional trailing bit of text (e.g. "(#star)") rendered in
// its own span with text-transform:none — .field-label's own uppercase
// styling would otherwise shout a tag reference that's meant to read as
// a literal, lowercase tag name (docs/adr/0026 follow-up).
// `extra` (direct follow-up request: "move the open/close arrow to the
// editor icons to the right-aligned of the field label") is the rich-text
// toolbar's own collapse toggle (richToolbarToggleHTML) for a caller whose
// field is a rich-text editor — rendered last so it clumps with
// oracleLinkIcon at the row's right edge (.field-label-row .icon-btn's own
// margin-left:auto), instead of sitting on the editor box itself.
function fieldLabelRow(text, entityType, field, hint, extra = '') {
  return `<span class="field-label-row">${esc(text)}${hint ? ` <span class="field-label-hint">${esc(hint)}</span>` : ''}${oracleLinkIcon(entityType, field)}${extra}</span>`;
}

// Collapsible "?" tip icons ("USER CHANGES" QoL batch) — replaces an
// always-visible `<p class="dim small">` instructional paragraph under a
// section's title with a collapsed-by-default toggle next to that title,
// so a returning GM isn't re-reading the same explanatory prose every
// time. `key` is a stable per-instance string (unique across the whole
// app, since `ui.helpOpen` is one flat Set) — `helpToggle` renders the
// icon, `helpBody` renders the same trusted HTML the paragraph always
// held, shown only once its key is in `ui.helpOpen`.
export function helpToggle(key) {
  return `<button type="button" class="icon-btn help-icon" data-help-toggle="${esc(key)}" title="Help" aria-label="Help">?</button>`;
}
function helpBody(key, html, ui) {
  return (ui.helpOpen && ui.helpOpen.has(key)) ? `<p class="dim small help-text">${html}</p>` : '';
}

// An <h3>/<h4> section title plus its "?" toggle, right-aligned on the
// same line — the shape every Settings group (and any other section-level
// header) uses to pair with helpBody below it. `extra` (optional) is more
// icon-button HTML inserted before the "?" toggle, same convention as
// workspace/index.js's dashboardSection headerExtra — e.g. the Ruleset
// Profile Editor's "+ New Profile"/Rename icons.
function sectionHeadRow(tag, title, key, extra = '') {
  return `<div class="section-head-row"><${tag}>${esc(title)}</${tag}><span class="entity-chip-row">${extra}${helpToggle(key)}</span></div>`;
}

function inspector(doc, e, ui) {
  const others = listEntities(doc).filter((x) => x.id !== e.id);
  const relTypeOptions = (selected) => RELATIONSHIP_TYPES.map((t) => `<option value="${t}" ${t === selected ? 'selected' : ''}>${RELATIONSHIP_TYPE_LABEL[t]}</option>`).join('');
  const relRowHtml = (r) => {
    const other = getEntity(doc, r.to);
    if (!other) return '';
    const flagged = isRelationshipFlagged(doc, r, e.type);
    // Strength/weight (and the Bond progress it can stand in for) is a
    // measure of an evolving social bond — it only makes sense between the
    // "actor" entity types (NPC/Faction, same pair RELATIONSHIP_TYPE_MUTUAL
    // already restricts allied_with/rival_of/bond to); a Location, some
    // Lore, or an Asset can be OWNED, LOCATED AT, etc., but doesn't have a
    // "how strong is this" dial of its own, so the control doesn't render
    // at all for those rather than showing a number that means nothing.
    const isActorType = (t) => t === 'npc' || t === 'faction';
    const showStrength = isActorType(e.type) && isActorType(other.type);
    // A Bond's progress lives on the character sheet's own track field, not
    // this relationship (see entities.js's ensureBondTrack) — a read-only
    // value plus a jump button replaces the generic strength input for
    // exactly the bond that field belongs to, so there's one source of
    // truth for the number, not two independently-editable ones.
    const bond = showStrength && r.type === 'bond' ? bondFieldFor(e, other.name) : null;
    const strengthOrBond = !showStrength ? '' : (bond
      ? `<span class="rel-bond-value" title="Bond progress — tracked on the Character Sheet below, not editable here">${bond.field.value}<small>/${bond.field.max}</small></span>
         <button type="button" class="icon-btn" data-view-bond-track="${bond.gi}" title="View in Character Sheet">${uiIcon('arrow-down-to-line')}</button>`
      : numStepper(`<input type="number" class="rel-strength-input" data-entity-rel-strength="${esc(r.to)}" min="0" max="10" value="${Number(r.strength) || 0}" title="Strength/weight 0-10">`));
    // Each relationship is a row: the other entity's thumbnail, its name,
    // and ▸, which opens the relationship type and comment (with strength
    // and Remove). Closed by default; ui.expandedRelationships holds the
    // open ones as "<this id>:<other id>".
    const relOpenKey = `${e.id}:${r.to}`;
    const relOpen = !!(ui.expandedRelationships && ui.expandedRelationships.has(relOpenKey));
    const thumbImg = other.thumbnailId ? getGalleryImage(doc, other.thumbnailId) : null;
    const thumbSrc = thumbImg ? imageSrc(thumbImg) : '';
    const otherName = esc(other.name) || 'Unnamed';
    // Between two factions the peek and the row are about how they stand
    // toward each other, not toward the party (direct request, 2026-11-26).
    const factionPair = e.type === 'faction' && other.type === 'faction';
    const peekFrom = factionPair ? ` data-entity-peek-from="${esc(e.id)}"` : '';
    const flag = flagged ? `<span class="rel-flag" title="Flagged: ${RELATIONSHIP_TYPE_LABEL[r.type]} doesn't usually apply between ${withArticle(entityTypeLabel(e.type, doc.settings.genrePack))} entity and ${withArticle(entityTypeLabel(other.type, doc.settings.genrePack))} entity — nothing changed, just worth a review">${uiIcon('triangle-alert')}</span>` : '';
    return `<div class="rel-item ${flagged ? 'rel-flagged' : ''} ${relOpen ? 'open' : ''}">
      <div class="rel-item-head">
        <button type="button" class="rel-thumb" data-entity-peek="${esc(other.id)}"${peekFrom} title="Peek at ${otherName} (Open is inside)" aria-label="Peek at ${otherName}">${thumbSrc ? `<img src="${esc(thumbSrc)}" alt="">` : `<span class="rel-thumb-initial">${entityArt(doc, other)}</span>`}</button>
        <button type="button" class="rel-chip-name" data-entity-peek="${esc(other.id)}"${peekFrom} title="Peek at ${otherName} (Open is inside)">${otherName}</button>
        ${flag}
        <button type="button" class="icon-btn rel-expand" data-rel-expand="${esc(relOpenKey)}" aria-expanded="${relOpen}" title="${relOpen ? 'Hide' : 'Show'} the relationship type and comment">${relOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')}</button>
      </div>
      ${relOpen ? `<div class="rel-item-body">
        <label class="rel-item-field"><span class="dim small">Type</span><select class="rel-type-select" data-entity-rel-type="${esc(r.to)}" title="Relationship type">${relTypeOptions(r.type)}</select></label>
        <label class="rel-item-field rel-item-comment"><span class="dim small">Comment</span><input class="rel-label-input" data-entity-rel-label="${esc(r.to)}" value="${esc(r.label)}" placeholder="ally, rival, owes a favour…" title="Edit this relationship's comment"></label>
        ${strengthOrBond ? `<span class="rel-item-field"><span class="dim small">Strength</span>${strengthOrBond}</span>` : ''}
        ${factionPair ? `<span class="rel-item-field rel-item-comment"><span class="dim small">Standing</span>${factionPairStanceHtml(doc, e.id, other.id)}</span>` : ''}
        <button class="btn ghost sm rel-unlink" data-entity-unlink="${esc(r.to)}" title="Remove link">${uiIcon('x')} Remove</button>
      </div>` : ''}
    </div>`;
  };
  // A Location's linked Locations are grouped by Zone, System, Planet and
  // the rest linked to the planet (direct request, 2026-11-26), with links
  // to anything else (NPCs, factions…) after them.
  let rels;
  if (e.type === 'location') {
    const { groups: placeGroups, rest } = groupLocationLinks(doc, e.id);
    const grouped = placeGroups.map((g) => `<div class="rel-group"><div class="rel-group-head dim small">${esc(g.label)}</div>${g.items.map(({ rel }) => relRowHtml(rel)).join('')}</div>`).join('');
    const restHtml = rest.map(({ rel }) => relRowHtml(rel)).join('');
    rels = grouped + (grouped && restHtml ? `<div class="rel-group"><div class="rel-group-head dim small">Everything else</div>${restHtml}</div>` : restHtml);
    // Where it is on the maps (direct request, 2026-12-24): each map link is a
    // relationship row; removing it unlinks the place on that map.
    const onMaps = mapPlacesOnce(doc, e.id);
    if (onMaps.length) {
      const row = (p) => `<div class="rel-row rel-map-row">
          <button type="button" class="entity-chip" data-map-open="map:${esc(p.mapType)}:${esc(p.mapId)}${p.focus ? `:${esc(p.focus)}` : ''}" title="Show it on ${esc(p.mapName || 'the map')}">${uiIcon(p.mapType === 'hexcrawl' ? 'hexagon' : 'map')} ${esc(p.mapName || 'Map')}</button>
          <span class="dim small">${esc(p.label)}</span>
          <button type="button" class="btn ghost sm rel-unlink" data-map-place-unlink="${esc(e.id)}|${esc(p.kind)}|${esc(p.mapId)}|${esc(p.focus || '')}|${p.corner === undefined ? '' : p.corner}" title="Unlink it from this map">${uiIcon('x')} Remove</button>
        </div>`;
      rels = `<div class="rel-group"><div class="rel-group-head dim small">On the maps</div>${onMaps.map(row).join('')}</div>` + rels;
    }
  } else {
    rels = (e.relationships || []).map(relRowHtml).join('');
  }
  // A #character-tagged NPC is a Party member (see the Party tab's own
  // "#character" filter) — Deepen (a from-scratch flavor-roll flourish for
  // an NPC the GM is inventing on the fly) and Revealed/hidden (the GM's
  // secret notes on someone the PLAYER already controls openly) don't
  // apply to a player character the same way they do to an antagonist or
  // bystander NPC, so both are hidden once this tag is present.
  const isPartyCharacter = e.type === 'npc' && (e.tags || []).some((t) => t.toLowerCase() === 'character');
  // Direct request (2026-11-25): Overview is open by default again (the
  // set now holds entities whose Overview was explicitly CLOSED), its
  // formatting buttons closed by default (ui.collapsedToolbars holds the
  // ones explicitly opened), and once its text runs past 10 words it moves
  // under the thumbnail, full width, instead of beside it.
  const overviewOpen = !(ui.collapsedOverview || new Set()).has(e.id);
  const ovKey = `entity:${e.id}:overview`;
  const ovToolbarCollapsed = !((ui.collapsedToolbars || new Set()).has(ovKey));
  const ovWords = String(e.overview || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const ovBelow = ovWords > 10;
  const relKey = `entityRelationships:${e.id}`;
  const relCollapsed = isPartySectionCollapsed(ui, relKey, false);
  const relAddHtml = others.length
    ? `<div class="rel-add">
        <select data-entity-link-type aria-label="Kind of link">${relTypeOptions('linked')}</select>
        <select data-entity-link-target aria-label="Link to">${others.map((o) => `<option value="${esc(o.id)}">${esc(o.name) || 'Unnamed'}</option>`).join('')}</select>
        <input data-entity-link-label placeholder="label (ally, rival…)">
        <button class="btn sm" data-entity-link-add title="Link" aria-label="Link">${uiIcon('link')} Link</button>
        <button class="btn ghost sm" data-rel-picker-open title="Search Entities for an entity to link"><span class="icon-mono">${uiIcon('search')}</span> Find entity to link</button>
      </div>${relPickerBlock(doc, e, ui)}`
    : '<p class="dim small">Add another entity to create relationships.</p>';
  const relBodyHtml = `
      ${helpTip(`Drag another entity's ⠿ handle onto this one (or vice versa), pick one below, or find one to link.`)}
      <div class="rel-list">${rels || '<span class="dim small">None yet.</span>'}</div>
      ${relAddHtml}`;
  const relBlockHtml = `<div class="rel-block">
      ${partySectionHeaderHtml(relKey, 'Relationships', relCollapsed)}
      ${relCollapsed ? '' : relBodyHtml}
    </div>`;
  return `
    ${(() => {
      // In the panel, the name, 📖 Read and 🗑 live in its title row (shell.js
      // entityHeadControlsHtml); only 🎲 Deepen stays here.
      const inTitle = !!ui.nameInDrawerTitle;
      const deepen = e.type === 'npc' && !isPartyCharacter ? `<button class="icon-btn" data-deepen-npc="${esc(e.id)}" title="Roll a Stereotype/Want/Complication and add it to this NPC's Overview">${uiIcon('dices')} Deepen</button>` : '';
      if (inTitle && !deepen) return '';
      return `<div class="inspector-head">
      ${inTitle ? '' : `<input class="inspector-name" data-entity-field="name" value="${esc(e.name)}" placeholder="Name">`}
      ${inTitle ? '' : wikiReadButton(e)}
      ${deepen}
      ${inTitle || e.id === 'party' ? '' : `<button class="icon-btn" data-entity-del="${esc(e.id)}" title="Delete entity">${uiIcon('trash-2')}</button>`}
    </div>`;
    })()}
    <div class="entity-wiki-row">
      ${visibilitySwitch(e)}
      ${e.type === 'lore' ? `<label class="btn ghost sm file-btn" title="Import from Markdown file and parse to Detail and generate linked Lore sub-pages for each Section">${uiIcon('import')} Import Lore<input type="file" accept=".md,.markdown,text/markdown,text/plain,image/*" multiple data-lore-import="${esc(e.id)}" hidden></label>` : ''}
      <button type="button" class="btn ghost sm" data-wiki-portal="${esc(e.id)}" title="Open this entity's wiki page">${uiIcon('book-open')} Wiki page</button>
    </div>
    ${isFiveLeaguesAberrationEntity(e) ?'<p class="fiveleagues-enemy-subtitle">Aberration</p>' : ''}
    ${(() => {
      const overviewHtml = `<div class="field-label">
          <span class="field-label-row">
            <button type="button" class="section-toggle" data-overview-toggle="${esc(e.id)}">${overviewOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Overview</button>
            <span class="field-label-actions">${oracleLinkIcon(e.type, 'overview')}${overviewOpen ? richToolbarToggleHTML(ovKey, ovToolbarCollapsed) : ''}</span>
          </span>
          ${overviewOpen ? `<div class="rich-field">${richToolbarHTML(ovKey, ovToolbarCollapsed, { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-entity-field="overview" data-placeholder="What the party knows.">${buildMentionEditorHTML(doc, e.overview)}</div></div>` : ''}
        </div>`;
      const bio = entityBioHtml(e, doc, ui);
      const picker = entityGalleryPickerHtml(doc, e, ui);
      if (bio) return `<div class="inspector-photo-row">${entityPhotoHtml(doc, e, ui)}${bio}</div>${picker}<div class="inspector-overview-below">${overviewHtml}</div>`;
      return ovBelow
        ? `<div class="inspector-photo-row">${entityPhotoHtml(doc, e, ui)}</div>${picker}<div class="inspector-overview-below">${overviewHtml}</div>`
        : `<div class="inspector-photo-row">${entityPhotoHtml(doc, e, ui)}<div class="inspector-photo-fields">${overviewHtml}</div></div>${picker}`;
    })()}
    ${isPlayEncounter(e) ? encounterStepGoalsHtml(doc, e) : ''}
    ${isPlayEncounter(e) ? encounterStatusSwitch(e) : ''}
    ${e.type === 'conflict' && ui.encounterFormHtml ? ui.encounterFormHtml(doc, e.id, ui) : ''}
    ${characterSheetSectionHtml(e, doc, ui)}
    ${inactiveStatblocksHtml(e, doc)}
    ${e.type === 'lore' ? loreFieldsHtml(doc, e, ui) : ''}
    ${isPartyCharacter ? '' : `<div class="revealed-block">
      <span class="field-label-row">
        <button class="section-toggle" data-reveal-toggle="${esc(e.id)}">${e.revealedOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Secret / hidden (GM)</button>
        ${oracleLinkIcon(e.type, 'revealed')}
        ${e.revealedOpen ? richToolbarToggleHTML(`entity:${e.id}:revealed`, toolbarCollapsed(doc, ui, `entity:${e.id}:revealed`)) : ''}
      </span>
      ${e.revealedOpen ? `<div class="rich-field">${richToolbarHTML(`entity:${e.id}:revealed`, toolbarCollapsed(doc, ui, `entity:${e.id}:revealed`), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-entity-field="revealed" data-placeholder="Secrets, twists, true motives. Only the GM ever sees this.">${buildMentionEditorHTML(doc, e.revealed)}</div></div>` : ''}
    </div>`}
    <hr class="field-divider">
    ${npcSection(e)}
    ${npcBackgroundTraitsSection(doc, e, ui)}
    ${factionMembershipsSection(doc, e, ui)}
    ${factionSection(doc, e, ui)}
    ${conflictSection(doc, e, ui)}
    ${factionConflictSection(doc, e)}
    ${placeDetailsSection(doc, e, ui)}
    ${worldProfileSection(doc, e, ui)}
    ${worldDemographicsSection(doc, e, ui)}
    ${dungeonCrawlLinksSection(doc, e)}
    ${placeDungeonContentSection(doc, e)}
    ${relBlockHtml}
    ${entityConfigurationSectionHtml(doc, e, ui)}`;
}

// A Lore record's Summary and Detail (direct request, 2026-12-27), above
// its Secret: rich fields like Overview. Import Lore fills them
// (domain/loreImport.js); its sub-pages are listed under Detail in order.
function loreFieldsHtml(doc, e, ui) {
  const field = (key, label, placeholder) => {
    const tk = `entity:${e.id}:${key}`;
    const collapsed = toolbarCollapsed(doc, ui, tk);
    return `<div class="field-label lore-field">
        <span class="field-label-row"><span class="field-label-static">${label}</span><span class="field-label-actions">${richToolbarToggleHTML(tk, collapsed)}</span></span>
        <div class="rich-field">${richToolbarHTML(tk, collapsed, { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-entity-field="${key}" data-placeholder="${placeholder}">${buildMentionEditorHTML(doc, e[key] || '')}</div></div>
      </div>`;
  };
  const subs = loreSubPages(doc, e.id);
  const subList = subs.length ? `<div class="lore-subpages"><span class="field-label-static small">Sections</span><ol>${subs.map((s) => `<li><button type="button" class="entity-chip" data-open-entity="${esc(s.id)}">${esc(s.name || 'Unnamed')}</button></li>`).join('')}</ol></div>` : '';
  const parent = e.loreParentId && getEntity(doc, e.loreParentId);
  const up = parent ? `<div class="lore-parent dim small">Section ${esc(String(e.loreIndex || ''))} of <button type="button" class="entity-chip" data-open-entity="${esc(parent.id)}">${esc(parent.name || 'Unnamed')}</button></div>` : '';
  return `${up}${field('summary', 'Summary', 'The lore in brief, as the party can learn it.')}${field('detail', 'Detail', 'The full account, and links to more.')}${subList}`;
}

// The Type <select> + tag editor + tag chip list.
function entityTypeTagsRowHtml(doc, e, ui) {
  return `
    <div class="inspector-type-tags-row">
      <label class="field-label inspector-type-field">Type
        <select data-entity-field="type">${ENTITY_TYPES.map((t) => `<option value="${t}" ${t === e.type ? 'selected' : ''}>${entityTypeLabel(t, doc.settings.genrePack)}</option>`).join('')}</select>
      </label>
      <div class="tag-editor">${tagEditorHead(doc, e, ui)}</div>
    </div>
    ${tagEditorList(doc, e, ui)}`;
}

// Direct follow-up request: "move tags above Relationships in the entity
// editor" — every entity type now renders Type/Tags in the SAME position
// (right before Relationships, inspector()'s own return), under the same
// collapsed-by-default header (this used to fork three ways by entity
// type: inline at the top for Faction/Conflict/Lore/Location under a
// collapsed "Tags" header, at the top of the statblock section —
// un-collapsible — for NPC/Asset/Lifeform, and inline at the top for Item;
// that three-way split is gone, one position and one collapse behavior for
// every type). A LATER direct follow-up renamed the header from "Tags" to
// "Configuration" and folded the "+Field"/"+Track"/"+ Add a Statblock"
// admin controls (statblockAddControlsHtml, previously their own
// always-visible row directly under the statblock cards) into this same
// section — Type/Tags and "add a statblock" are both configuration-y,
// occasional actions a GM reaches for far less often than reading/editing
// the statblocks/fields themselves, so they now share one collapsed
// section instead of two separate ones.
function entityConfigurationSectionHtml(doc, e, ui) {
  const key = `entityConfiguration:${e.id}`;
  const collapsed = isPartySectionCollapsed(ui, key, true);
  const body = collapsed ? '' : `${entityTypeTagsRowHtml(doc, e, ui)}${statblockAddControlsHtml(e, doc, ui)}`;
  return `${partySectionHeaderHtml(key, 'Configuration', collapsed)}${body}`;
}

// NPC "current goal" (docs/design/scene-story-integration-plan.md) — one
// free-text field, the smallest possible version of the Scene/Story
// spec's fuller NPC Roster (role/status/disposition/voice notes, all
// postponed as not-yet-validated). Mirrors a Faction's own Agenda field
// one section up, just plain text rather than a rich mention field since
// this is meant as a quick "what are they after right now" jot, not prose.
function npcSection(e) {
  if (e.type !== 'npc') return '';
  return `
    <div class="faction-card">
      <label class="field-label">Current goal
        <input data-entity-field="currentGoal" value="${esc(e.currentGoal)}" placeholder="What are they after right now?">
      </label>
    </div>`;
}

// Faction card template (2026-07-03 ruleset review) — HQ/leadership/a
// scenario-seed hook, shown only for faction-type entities (the fields
// still exist harmlessly if an entity is retyped away from faction, same as
// statblocks aren't stripped on a type change). Phase 10 adds an Agenda
// field and a Pressure Track (domain/factions.js — a Thread tagged
// kind: 'faction-pressure', same "reuse Threads instead of a second
// mechanism" pattern the Trade drawer's Contracts already use) — opt-in
// per faction, not auto-created, so a faction nobody's tracking doesn't
// clutter the WHY question's thread list.
// A faction's home is its Home base in a fantasy campaign, its Homeworld
// otherwise (direct request, 2026-12-24).
function homeBaseLabel(doc) {
  return isSciFiPlaces((doc && doc.settings) || {}) ? 'Homeworld' : 'Home base';
}

function factionSection(doc, e, ui) {
  if (e.type !== 'faction') return '';
  const track = getPressureTrack(doc, e.id);
  // Direct follow-up request: "make the section headers such as 'Conflict'
  // and 'Relationships'... use the same collapseable format used on the
  // Campaign panel" — same partySectionHeaderHtml/isPartySectionCollapsed
  // mechanism as the Relationships/Tags headers. Default COLLAPSED (a
  // later direct follow-up superseded the original default-open decision:
  // "Default the character sheet section to be open, but all other
  // sections to be collapsed when the entity record is opened").
  const cardKey = `entityFactionCard:${e.id}`;
  const cardCollapsed = isPartySectionCollapsed(ui, cardKey, true);
  const cardBodyHtml = `
      <label class="field-label">${fieldLabelRow('HQ', 'faction', 'hq')}
        <input data-entity-field="hq" value="${esc(e.hq)}" placeholder="Where they operate from">
      </label>
      <label class="field-label">${fieldLabelRow('Leadership', 'faction', 'leadership')}
        <input data-entity-field="leadership" value="${esc(e.leadership)}" placeholder="Who's in charge">
      </label>
      <div class="field-label">${fieldLabelRow('Scenario seed', 'faction', 'scenarioSeed', null, richToolbarToggleHTML(`entity:${e.id}:scenarioSeed`, toolbarCollapsed(doc, ui, `entity:${e.id}:scenarioSeed`)))}
        <div class="rich-field">${richToolbarHTML(`entity:${e.id}:scenarioSeed`, toolbarCollapsed(doc, ui, `entity:${e.id}:scenarioSeed`), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-entity-field="scenarioSeed" data-placeholder="A one-paragraph hook this faction can drop into a session.">${buildMentionEditorHTML(doc, e.scenarioSeed)}</div></div>
      </div>
      <div class="field-label">${fieldLabelRow('Agenda', 'faction', 'agenda', null, richToolbarToggleHTML(`entity:${e.id}:agenda`, toolbarCollapsed(doc, ui, `entity:${e.id}:agenda`)))}
        <div class="rich-field">${richToolbarHTML(`entity:${e.id}:agenda`, toolbarCollapsed(doc, ui, `entity:${e.id}:agenda`), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-entity-field="agenda" data-placeholder="What is this faction actively pursuing right now?">${buildMentionEditorHTML(doc, e.agenda)}</div></div>
      </div>
      ${diplomacyFieldsHtml(e)}
      ${factionStatsHtml(e)}
      ${factionPressureHtml(e, track, doc.settings.genrePack)}`;
  return `
    <div class="faction-card">
      ${partySectionHeaderHtml(cardKey, 'Faction card', cardCollapsed)}
      ${cardCollapsed ? '' : cardBodyHtml}
    </div>
    ${factionTurnSectionHtml(doc, e, ui)}`;
}

// An anvil (no emoji exists for one): the Five Leagues "add a custom weapon"
// button (direct request, 2026-11-12). currentColor, so it suits both looks.
const ANVIL_ICON = '<svg class="anvil-icon" viewBox="0 0 20 16" width="18" height="15" aria-hidden="true"><path d="M1 3h12.5c2.8 0 5 1.2 5.5 3.2H14c-.6 0-1 .5-1 1v.6c0 .9-.7 1.6-1.6 1.6H11l1 2.6h2v2H5v-2h2l1-2.6H6.5C3.5 9.4 1 7 1 4z" fill="currentColor"/></svg>';

export const CONFLICT_STATUS_OPTIONS = [
  ['cold', 'Cold'], ['simmering', 'Simmering'], ['active', 'Active'], ['escalated', 'Escalated'], ['open_war', 'Open War'], ['resolved', 'Resolved'],
  // Set by the Timeline (direct request, 2026-11-27): Complete once play
  // moves past its step; Inactive when set aside by a retelling.
  ['complete', 'Complete'], ['inactive', 'Inactive'],
];

/** Faction Conflict (Living Faction Engine, docs/design/faction-
 *  conflict-integration-plan.md) — validated against GM-community
 *  sentiment before being scoped this way. The "hero path" below is
 *  always visible and alone is a usable conflict: status, the escalation
 *  clock (a Thread, same pip UI as a faction's goal track — deliberately
 *  the single most prominent element, matching Blades in the Dark's own
 *  beloved clock pattern), the stated-vs-root cause gap (two one-line
 *  fields, the highest-narrative-value/lowest-bookkeeping idea in the
 *  whole design), a third-party casualty line, and session hooks. Every
 *  faction "involved" is just the existing relationship system (a new
 *  `involves` type) — no bespoke id-array. Everything else (deep
 *  history, irreversible facts, per-faction posture, information
 *  asymmetry, party leverage, GM notes) lives behind an explicit "Add
 *  depth" toggle a GM opens only if a conflict earns it. */
function conflictSection(doc, e, ui) {
  if (e.type !== 'conflict') return '';
  const involvedFactions = (e.relationships || []).filter((r) => r.type === 'involves').map((r) => getEntity(doc, r.to)).filter(Boolean);
  const track = getConflictEscalationTrack(doc, e.id);
  const pips = track ? Array.from({ length: track.segments }, (_, i) => `<span class="pip ${i < track.filled ? 'on' : ''}"></span>`).join('') : '';
  const clockHtml = track
    ? `<div class="thread-row">
        <span class="thread-name">Escalation <span class="dim small">${track.filled}/${track.segments}</span></span>
        <span class="thread-clock">${pips}</span>
        <span class="thread-actions">
          <button class="icon-btn" data-thread-adv="${esc(track.id)}" title="Escalate">${uiIcon('plus')}</button>
          <button class="icon-btn" data-thread-back="${esc(track.id)}" title="De-escalate">－</button>
        </span>
      </div>`
    : `<button class="btn ghost sm" data-conflict-start-clock="${esc(e.id)}">${uiIcon('play')} Start Escalation Clock</button>`;
  const depthOpen = (ui.expandedConflictDepth || new Set()).has(e.id);
  const conflictKey = `entityConflict:${e.id}`;
  const conflictCollapsed = isPartySectionCollapsed(ui, conflictKey, true);
  // The Encounter form above holds everything the Composer did (direct
  // request, 2026-11-12: the Composer IS the Encounter entity form); this
  // card keeps only what the record has beyond it: the escalation clock,
  // Quick-start, and the depth the form has no place for.
  const conflictBodyHtml = `
      ${clockHtml}
      <button class="btn ghost sm" data-conflict-quickstart="${esc(e.id)}">${uiIcon('dices')} Quick-start</button>
      <button class="section-toggle" data-conflict-depth-toggle="${esc(e.id)}">${depthOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Add depth</button>
      ${depthOpen ? conflictDepthHtml(doc, e, ui, involvedFactions) : ''}`;
  return `
    <div class="faction-card">
      ${partySectionHeaderHtml(conflictKey, 'Escalation and depth', conflictCollapsed)}
      ${conflictCollapsed ? '' : conflictBodyHtml}
    </div>`;
}

// The Conflict entity's own form (type 'faction-conflict',
// design/Faction-baseline.md B4.8): the seven-stage ladder, status, stakes,
// the sides (each an `involves` link to its faction), pressure and what it
// branched from. Plain fields save through data-entity-field; the ladder,
// status, sides and pressure have their own data-fconflict-* branches.
function factionConflictSection(doc, e) {
  if (e.type !== 'faction-conflict') return '';
  const stage = Number(e.stage) || 1;
  const status = e.conflictStatus || 'active';
  const current = CONFLICT_STAGES.find((s) => s.n === stage) || CONFLICT_STAGES[0];
  const ladder = CONFLICT_STAGES.map((s) => `<button type="button" class="conflict-stage${s.n === stage ? ' current' : ''}${s.n < stage ? ' passed' : ''}"
      data-fconflict-stage="${esc(e.id)}::${s.n}" aria-pressed="${s.n === stage}" title="${esc(`${s.n}. ${s.label}: ${s.meaning}`)}">
      <span class="conflict-stage-n">${s.n}</span><span class="conflict-stage-label">${esc(s.label)}</span></button>`).join('');
  const opts = (list, value, blank) => `${blank ? `<option value="">${esc(blank)}</option>` : ''}${list.map((o) => `<option value="${esc(o.id)}" ${o.id === value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}`;
  const sides = (e.sides || []).map((sd) => {
    const f = getEntity(doc, sd.factionId);
    const text = (field, placeholder) => `<input data-fconflict-side-field="${esc(e.id)}::${esc(sd.id)}::${field}" value="${esc(sd[field] || '')}" placeholder="${esc(placeholder)}">`;
    return `<div class="conflict-side">
      <div class="thread-row">
        <span class="thread-name">${f ? `<button type="button" class="entity-chip" data-open-entity="${esc(f.id)}">${esc(f.name || 'Unnamed')}</button>` : '<span class="dim">Missing faction</span>'}</span>
        <select data-fconflict-side-field="${esc(e.id)}::${esc(sd.id)}::role" aria-label="Role">${opts(CONFLICT_SIDE_ROLES, sd.role)}</select>
        <span class="thread-actions"><button type="button" class="icon-btn" data-fconflict-side-remove="${esc(e.id)}::${esc(sd.id)}" title="Remove this side" aria-label="Remove this side">${uiIcon('x')}</button></span>
      </div>
      ${text('desiredOutcome', 'What they want out of it')}
      ${text('redLines', 'Red lines: what they will not accept')}
      ${text('leverage', 'Leverage they hold')}
      ${text('vulnerabilities', 'Where they are weak')}
      ${text('compromise', 'What they might give up')}
    </div>`;
  }).join('');
  const pressure = CONFLICT_PRESSURES.map((p) => `<label class="field-label conflict-pressure">${esc(p.label)}
      ${numStepper(`<input type="number" min="0" max="${CONFLICT_PRESSURE_MAX}" class="rel-strength-input" data-fconflict-pressure="${esc(e.id)}::${p.key}" value="${Number(e[p.key]) || 0}">`)}
    </label>`).join('');
  const others = listEntities(doc, ['faction-conflict']).filter((c) => c.id !== e.id);
  return `
    <div class="faction-card conflict-card">
      <span class="field-label-static">Stage · ${stage}. ${esc(current.label)}</span>
      <div class="conflict-ladder" role="group" aria-label="Escalation stage">${ladder}</div>
      <p class="dim small">${esc(current.meaning)}</p>
      <div class="conflict-row">
        <label class="field-label">Status <select data-fconflict-status="${esc(e.id)}">${opts(CONFLICT_STATUSES, status)}</select></label>
        <label class="field-label">Stakes <select data-entity-field="stakesKind">${opts(CONFLICT_STAKES, e.stakesKind || '', '— choose —')}</select></label>
        ${status === 'resolved' ? `<label class="field-label">Resolution <select data-entity-field="resolutionPath">${opts(CONFLICT_RESOLUTION_PATHS, e.resolutionPath || '', '— how it ended —')}</select></label>` : ''}
      </div>
      <label class="field-label">What is at stake <input data-entity-field="stakes" value="${esc(e.stakes || '')}" placeholder="Who controls the refinery by winter?"></label>
      <label class="field-label">Origin <input data-entity-field="origin" value="${esc(e.origin || '')}" placeholder="How it started"></label>
      <div class="statblock-head">
        <span class="field-label-static">Participants ${helpTip('The factions taking part. Not always two sides at war: a quest has the faction that grants it, even a village asking for help, and whoever stands in the way.')}</span>
        <button type="button" class="icon-btn" data-entity-picker-open="faction-conflict-side:${esc(e.id)}" title="Add a participating faction" aria-label="Add a participating faction">${uiIcon('plus')}</button>
      </div>
      ${sides || '<p class="dim small">No participants yet. Add the factions taking part with ＋.</p>'}
      <label class="field-label">Conflict Background ${helpTip('The story behind it: how it came about, who asked for help and why. It is part of its wiki page.')}
        <textarea class="oracle-field-textarea" rows="3" data-entity-field="conflictBackground" placeholder="How it came to this, and who is asking for help">${esc(e.conflictBackground || '')}</textarea></label>
      <span class="field-label-static">Pressure <span class="dim small">(0 none – 3 severe)</span></span>
      <div class="conflict-row">${pressure}</div>
      ${others.length ? `<label class="field-label">Branched from <select data-entity-field="parentConflictId"><option value="">— none —</option>${others.map((c) => `<option value="${esc(c.id)}" ${c.id === e.parentConflictId ? 'selected' : ''}>${esc(c.name || 'Unnamed')}</option>`).join('')}</select></label>` : ''}
    </div>`;
}

function conflictDepthHtml(doc, e, ui, involvedFactions) {
  const factRows = (e.irreversibleFacts || []).map((f) => `<p class="dim small">• ${esc(f.summary)}${f.consequence ? ` — <i>${esc(f.consequence)}</i>` : ''}</p>`).join('');
  const postureRows = involvedFactions.map((f) => {
    const p = (e.factionPostures || []).find((x) => x.factionId === f.id) || { cohesion: 5, notes: '' };
    return `<div class="thread-row">
      <span class="thread-name">${esc(f.name)} <span class="dim small">— cohesion</span> ${numStepper(`<input type="number" min="0" max="10" class="rel-strength-input" data-conflict-posture-field="${esc(e.id)}::${esc(f.id)}::cohesion" value="${Number(p.cohesion) || 0}">`)}</span>
      <span class="thread-actions"><button class="icon-btn" data-conflict-posture-remove="${esc(e.id)}::${esc(f.id)}" title="Remove posture">${uiIcon('x')}</button></span>
    </div>
    <input data-conflict-posture-field="${esc(e.id)}::${esc(f.id)}::notes" value="${esc(p.notes)}" placeholder="Dependency, doctrine, public vs. private goal — in your own words">`;
  }).join('');
  const asym = e.informationAsymmetry;
  const asymHtml = asym
    ? `<label class="field-label">Who holds it
        <select data-conflict-asymmetry-field="${esc(e.id)}::holderFactionId">
          <option value="">— unset —</option>
          ${involvedFactions.map((f) => `<option value="${esc(f.id)}" ${asym.holderFactionId === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
        </select>
      </label>
      <input data-conflict-asymmetry-field="${esc(e.id)}::whatTheyKnow" value="${esc(asym.whatTheyKnow)}" placeholder="What they know">
      <input data-conflict-asymmetry-field="${esc(e.id)}::impactIfRevealed" value="${esc(asym.impactIfRevealed)}" placeholder="What happens if the party reveals it">
      ${asym.revealed
        ? `<p class="dim small">${uiIcon('check')} Revealed.</p>`
        : `<button class="btn ghost sm" data-conflict-asymmetry-reveal="${esc(e.id)}">Reveal</button>`}
      <button class="btn ghost sm" data-conflict-asymmetry-clear="${esc(e.id)}">Clear</button>`
    : `<button class="btn ghost sm" data-conflict-asymmetry-add="${esc(e.id)}">+ Add Information Asymmetry</button>`;
  return `
    <div class="faction-assets"><span class="field-label-static">Irreversible facts</span></div>
    ${factRows || '<p class="dim small">None yet.</p>'}
    <div class="rel-add">
      <input data-conflict-fact-summary="${esc(e.id)}" placeholder="What happened (can't be undone)">
      <input data-conflict-fact-consequence="${esc(e.id)}" placeholder="What it means going forward">
      <button class="btn ghost sm" data-conflict-fact-add="${esc(e.id)}">+ Add</button>
    </div>
    ${involvedFactions.length ? `<div class="faction-assets"><span class="field-label-static">Faction postures</span></div>${postureRows}` : ''}
    <div class="faction-assets"><span class="field-label-static">Information asymmetry</span></div>
    ${asymHtml}
`;
}

// SWN/GMAtlas Core Faction Turn Engine (docs/adr/0031, docs/adr/0032) — a
// second, deeper card below the existing stats/pressure-track card above
// (kept, untouched): real HP/FacCreds/XP, Homeworld + Bases of Influence
// (real Location references, same dropdown-of-existing-entities pattern
// worldDemographicsSection's Bases field already established), the
// structured Assets list (a provider's catalog — NOT the free-text
// `assets` chip list above — zero collision), Faction Tags, and the
// current Goal + its Thread-backed progress clock (getFactionGoalTrack,
// mirroring getPressureTrack exactly). Every catalog lookup resolves
// through this faction's own provider (factionProviderFor — its own
// `rulesProvider` override, else the campaign default, else SWN), so this
// card renders identically whichever provider a faction uses — exported
// (unlike this file's other section renderers) so factionEvents.js's
// Faction Roster can render the exact same live, editable card inline
// without duplicating any of this markup/logic. Attack isn't offered as a
// direct button here — it inherently needs picking a rival faction/asset
// pair, which the Faction Events panel's turn-review flow already does as
// part of proposing a full turn; every other action (buy/sell/repair/
// refit/expand/change homeworld/use ability/stealth toggle) is a quick,
// immediate, single-click GM action here instead. HP/FacCreds/XP/
// Homeworld use `data-faction-field` (an explicit faction id baked into
// the attribute, mirroring `data-faction-stat`) rather than the generic
// `data-entity-field` (which only ever resolves against Cast's single
// "active entity") — this card needs to work correctly for a faction that
// ISN'T the one currently open in Cast, since the Faction Roster below
// can show any faction on demand.
//
// Which ruleset provider a faction uses is set in Settings only (Rules
// Constitution's campaign-wide default) — there's no per-faction override
// control on this card (there was one; removed on direct request so a GM
// isn't offered two places to change the same thing). This is now the
// Entity Editor's card ONLY — "everything about a faction" lives here, per
// direct request — Faction Events no longer renders it at all; instead it
// shows a narrower current-activity/social-political summary
// (factionEvents.js's own factionActivitySummaryHtml) with a link back to
// this full card (data-open-entity, the same universal "open this entity's
// full editor" mechanism every other entity chip in the app already uses).
// Bases of Influence — collapsed under its own toggle by default once
// any exist (direct request: a populated list is reference clutter most
// of the time; an empty one should show its "expand influence to" picker
// right away since that's the only way to get a first base at all).
// `ui.basesOfInfluenceToggled` tracks entities whose state has been
// explicitly flipped AWAY from that data-driven default — same inverted-
// tracking shape as `collapsedOverview` (open by default, tracks explicit
// closes) — so `open` XORs the toggle against "has any bases" rather than
// reading a single fixed default the way expandedWorldProfile/
// expandedWorldDemographics do. Each base chip now also has a ✕
// (data-faction-base-remove) — a plain list-edit, not a mechanical action
// (no FacCred refund, no dice), for correcting a mis-added base.
function basesOfInfluenceHtml(doc, e, ui, locations) {
  const bases = e.basesOfInfluence || [];
  const hasBases = bases.length > 0;
  const toggled = (ui && ui.basesOfInfluenceToggled) || new Set();
  const dataDefaultOpen = !hasBases;
  const open = toggled.has(e.id) ? !dataDefaultOpen : dataDefaultOpen;
  const chips = bases.map((b) => {
    const l = locations.find((x) => x.id === b.locationId);
    const homeworldBtn = b.locationId !== e.homeworldId ? ` <button type="button" class="icon-btn" data-faction-base-homeworld="${esc(e.id)}::${esc(b.locationId)}" title="Make ${esc(homeBaseLabel(doc))}">${uiIcon('house')}</button>` : '';
    return `<span class="chip sm">${esc(l ? l.name : 'unknown')} (${b.hp}/${b.maxHp} HP)${homeworldBtn} <button type="button" class="icon-btn" data-faction-base-remove="${esc(e.id)}::${esc(b.locationId)}" title="Remove Base of Influence">${uiIcon('x')}</button></span>`;
  }).join('');
  return `
    <div class="faction-assets">
      <h4 class="section-head-row"><button type="button" class="btn ghost sm" data-bases-toggle="${esc(e.id)}">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')} Bases of Influence${hasBases ? ` (${bases.length})` : ''}</button></h4>
      ${open ? `
      <span class="faction-asset-list">${chips || '<span class="dim small">None yet.</span>'}</span>
      <select data-faction-base-add="${esc(e.id)}">
        <option value="">— expand influence to —</option>
        ${locations.filter((l) => !bases.some((b) => b.locationId === l.id)).map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('')}
      </select>` : ''}
    </div>`;
}

export function factionTurnSectionHtml(doc, e, ui = {}) {
  if (e.type !== 'faction') return '';
  const focusEventId = ui && ui.entityDetailFocusEventId;
  const maxHp = computeFactionMaxHp(e);
  const locations = listEntities(doc, 'location');
  const provider = factionProviderFor(doc, e);
  const goalTrack = e.currentGoalId ? getFactionGoalTrack(doc, e.id) : null;
  const tagChips = (e.factionTags || []).map((id) => {
    const tag = provider.findTag(id);
    return `<span class="chip sm" title="${esc(tag ? tag.effect : '')}">${esc(tag ? tag.name : id)} <button type="button" class="icon-btn" data-faction-tag-remove="${esc(e.id)}::${esc(id)}" title="Remove">${uiIcon('x')}</button></span>`;
  }).join('');
  const availableTags = provider.tags.filter((t) => !t.repeatable && !(e.factionTags || []).includes(t.id));
  const assetOptions = [];
  for (const statType of ['force', 'cunning', 'wealth']) {
    for (const a of provider.assets[statType]) {
      if (a.rating <= (e[statType] || 0) && a.cost <= (e.facCreds || 0)) assetOptions.push({ statType, ...a });
    }
  }
  const assetRows = (e.factionAssets || []).map((fa) => {
    const catalog = provider.findAssetAnyStat(fa.catalogId) || { name: fa.catalogId, hp: fa.hp, rating: '?' };
    const loc = locations.find((l) => l.id === fa.locationId);
    const refitOptions = (provider.assets[fa.statType] || []).filter((o) => o.id !== fa.catalogId && o.rating <= (e[fa.statType] || 0));
    return `<div class="thread-row">
      <span class="thread-name">${esc(catalog.name)} <span class="dim small">(${esc(fa.statType)} ${catalog.rating}, ${fa.hp}/${catalog.hp} HP${fa.status === 'assembling' ? ', assembling' : ''}${fa.stealthed ? ', stealthed' : ''}${fa.missedMaintenance ? ', ⚠ missed upkeep' : ''})</span> <span class="dim small">— ${esc(loc ? loc.name : 'unknown world')}</span></span>
      <span class="thread-actions">
        <button class="icon-btn" data-faction-fa-stealth="${esc(e.id)}::${esc(fa.id)}" title="${fa.stealthed ? 'Unstealth' : 'Stealth'}">${fa.stealthed ? uiIcon('eye-off') : uiIcon('eye')}</button>
        <button class="icon-btn" data-faction-fa-repair="${esc(e.id)}::${esc(fa.id)}" title="Repair">${uiIcon('wrench')}</button>
        ${catalog.hasAction ? `<button class="icon-btn" data-faction-fa-ability="${esc(e.id)}::${esc(fa.id)}" title="Use Asset Ability">${uiIcon('settings')}</button>` : ''}
        <button class="icon-btn" data-faction-fa-sell="${esc(e.id)}::${esc(fa.id)}" title="Sell">${uiIcon('x')}</button>
      </span>
      ${refitOptions.length ? `<select data-faction-fa-refit="${esc(e.id)}::${esc(fa.id)}">
        <option value="">— refit into —</option>
        ${refitOptions.map((o) => `<option value="${esc(o.id)}">${esc(o.name)} (${fa.statType} ${o.rating}, ${o.cost} RP)</option>`).join('')}
      </select>` : ''}
    </div>`;
  }).join('');
  const goalPips = goalTrack ? Array.from({ length: goalTrack.segments }, (_, i) => `<span class="pip ${i < goalTrack.filled ? 'on' : ''}"></span>`).join('') : '';
  const busy = !!(e.busyUntilTurn && e.busyUntilTurn > (doc.factionTurnNumber || 0));
  const seizeLoc = e.seizeProgress ? locations.find((l) => l.id === e.seizeProgress.locationId) : null;
  const governedNames = (e.governedLocationIds || []).map((id) => { const l = locations.find((x) => x.id === id); return l ? l.name : 'an unnamed world'; });
  return `
    <div class="faction-card">
      <h4>Faction Turn (${esc(provider.label)})</h4>
      <div class="faction-stats-row">
        <label class="field-label">HP ${numStepper(`<input type="number" min="0" max="${maxHp}" data-faction-field="${esc(e.id)}::hp" value="${Number(e.hp) || 0}">`)} <span class="dim small">/ ${maxHp}</span></label>
        <label class="field-label">Resource points (RP) ${numStepper(`<input type="number" min="0" data-faction-field="${esc(e.id)}::facCreds" value="${Number(e.facCreds) || 0}">`)}</label>
        <label class="field-label">XP ${numStepper(`<input type="number" min="0" data-faction-field="${esc(e.id)}::xp" value="${Number(e.xp) || 0}">`)}</label>
      </div>
      ${busy ? `<p class="dim small">${uiIcon('rocket')} In transit until turn ${e.busyUntilTurn}.</p>` : ''}
      ${e.seizeProgress ? `<div class="thread-row">
        <span class="thread-name">Seizing ${esc(seizeLoc ? seizeLoc.name : 'a world')} <span class="dim small">— ${e.seizeProgress.remainingHp} HP resistance remains</span></span>
        <span class="thread-actions"><button class="btn ghost sm" data-faction-fa-siege="${esc(e.id)}">${uiIcon('play')} Press the Siege</button></span>
      </div>` : ''}
      <label class="field-label">${fieldLabelRow(homeBaseLabel(doc), 'faction', 'homeworldId')}
        <select data-faction-field="${esc(e.id)}::homeworldId">
          <option value="">— unset —</option>
          ${locations.map((l) => `<option value="${esc(l.id)}" ${e.homeworldId === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}
        </select>
      </label>
      ${basesOfInfluenceHtml(doc, e, ui, locations)}
      <div class="faction-assets">
        <span class="field-label-static">Tags</span>
        <span class="faction-asset-list">${tagChips || '<span class="dim small">None yet.</span>'}</span>
        <select data-faction-tag-add="${esc(e.id)}">
          <option value="">— add a tag (max 2) —</option>
          ${availableTags.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}
        </select>
      </div>
      ${governedNames.length ? `<div class="faction-assets">
        <span class="field-label-static">Governed Worlds</span>
        <span class="faction-asset-list">${governedNames.map((n) => `<span class="chip sm">${esc(n)}</span>`).join('')}</span>
      </div>` : ''}
      <label class="field-label">${fieldLabelRow('Goal', 'faction', 'currentGoalId')}
        <select data-faction-goal-select="${esc(e.id)}">
          <option value="">— none —</option>
          ${provider.goals.map((g) => `<option value="${esc(g.id)}" ${e.currentGoalId === g.id ? 'selected' : ''} title="${esc(g.description)}">${esc(g.name)}</option>`).join('')}
        </select>
      </label>
      ${goalTrack ? `<div class="thread-row thread-status-${esc(goalTrack.status)} ${goalTrack.done ? 'done' : ''}">
        <span class="thread-name">${esc(provider.findGoal(e.currentGoalId) ? provider.findGoal(e.currentGoalId).description : '')}</span>
        <span class="thread-clock" title="${goalTrack.filled}/${goalTrack.segments}">${goalPips}</span>
        <span class="thread-actions">
          <button class="icon-btn" data-thread-adv="${esc(goalTrack.id)}" title="Advance">${uiIcon('plus')}</button>
          <button class="icon-btn" data-thread-back="${esc(goalTrack.id)}" title="Set back">－</button>
        </span>
      </div>` : ''}
      <div class="faction-assets">
        <span class="field-label-static">Assets (${esc(provider.label)})</span>
      </div>
      ${assetRows || '<p class="dim small">No structured assets yet.</p>'}
      <select data-faction-buyasset-add="${esc(e.id)}">
        <option value="">— buy an asset —</option>
        ${assetOptions.map((a) => `<option value="${esc(a.statType)}::${esc(a.id)}">${esc(a.name)} (${a.statType} ${a.rating}, ${a.cost} RP)</option>`).join('')}
      </select>
      ${!e.homeworldId ? `<p class="dim small">Set a ${esc(homeBaseLabel(doc))} above before buying assets.</p>` : ''}
    </div>
    ${factionTurnHistoryHtml(doc, e, focusEventId)}`;
}

// Living Faction Engine Phase D: "the log of all turns across the
// campaign involving the faction" — direct request, reached by clicking a
// faction's name anywhere in Faction Events (data-open-entity, this same
// entity editor). Reuses factionEventsByRound's factionId filter (the
// SAME grouping the Round History browser uses, not a second query) so a
// GM sees this faction's whole history grouped by round, most recent
// first. `focusEventId` (threaded from shell.js's entityDetailFocusEventId,
// set only when arriving via a specific turn's name link) highlights that
// one entry and expands its "impact of this event" detail inline — every
// other entry stays a compact one-liner.
function factionTurnHistoryHtml(doc, e, focusEventId) {
  const rounds = factionEventsByRound(doc, { factionId: e.id });
  if (!rounds.length) return '';
  const provider = factionProviderFor(doc, e);
  const rows = rounds.map(({ turnNumber, events }) => {
    const entries = events.map((ev) => {
      const focused = focusEventId && ev.id === focusEventId;
      const loc = ev.locationId ? getEntity(doc, ev.locationId) : null;
      const impactLine = focused && ev.impact ? factionImpactSummary(provider, ev.impact) : '';
      return `<div class="thread-row${focused ? ' focused' : ''}">
        <span class="thread-name">${esc(ACTION_LABEL_FOR_HISTORY[ev.action] || ev.action)}${ev.outcome ? ` (${esc(ev.outcome)})` : ''}${loc ? ` @ ${esc(loc.name)}` : ''} <span class="dim small">${esc(ev.narrative || '')}</span></span>
      </div>${impactLine}`;
    }).join('');
    return `<div class="faction-turn-history-round"><span class="field-label-static">Turn ${turnNumber}</span>${entries}</div>`;
  }).join('');
  return `
    <div class="faction-card">
      <h4>Turn History</h4>
      ${rows}
    </div>`;
}

const ACTION_LABEL_FOR_HISTORY = {
  attack: 'Attack', buyAsset: 'Buy Asset', sellAsset: 'Sell Asset', repairAssetOrFaction: 'Repair',
  refitAsset: 'Refit Asset', expandInfluence: 'Expand Influence', changeHomeworld: 'Change Homeworld',
  seizePlanet: 'Seize Planet', useAssetAbility: 'Use Asset Ability', none: 'No action', busy: 'In transit',
};

function factionImpactSummary(provider, impact) {
  const nameFor = (catalogId) => { const c = provider.findAssetAnyStat(catalogId); return c ? c.name : catalogId; };
  const lines = [
    ...(impact.assetsAdded || []).map((a) => `+ ${esc(nameFor(a.catalogId))} (new)`),
    ...(impact.assetsRemoved || []).map((a) => `− ${esc(nameFor(a.catalogId))} (lost)`),
    ...(impact.assetsChanged || []).map((a) => `${esc(nameFor(a.catalogId))}: ${a.hpBefore}→${a.hpAfter} HP`),
  ];
  const stat = `${impact.hpDelta ? `${impact.hpDelta > 0 ? '+' : ''}${impact.hpDelta} HP ` : ''}${impact.facCredsDelta ? `${impact.facCredsDelta > 0 ? '+' : ''}${impact.facCredsDelta} RP` : ''}`;
  return `<p class="dim small">Impact of this turn: ${stat || 'no change'}${lines.length ? ` — ${lines.join('; ')}` : ''}</p>`;
}

// An NPC's background details and traits (direct request, 2026-12-25;
// domain/battle.js). Background details are one line per background table
// the NPC rolled on (Capabilities, Mentality, Possessions, Training in Five
// Leagues; Background, Motivation, Class in Five Parsecs), rolled from the
// rulebook's tables once they are read. Traits are the NPC's special rules,
// each looked up in the rulebook glossary. The modifiers in both apply to
// this NPC in every fight (the Combat Tracker) and are gathered into an
// Encounter's Battle Conditions.
function npcBackgroundTraitsSection(doc, e, ui = {}) {
  if (e.type !== 'npc') return '';
  const key = `entityBackgroundTraits:${e.id}`;
  const open = !isPartySectionCollapsed(ui, key, true);
  const traits = entityTraits(e);
  const details = backgroundDetails(e);
  const mods = entityModifiers(e, currentGlossary());
  const title = `Background & traits${traits.length + details.length ? ` (${traits.length + details.length})` : ''}`;
  if (!open) return `<div class="faction-card">${partySectionHeaderHtml(key, title, true)}</div>`;
  const id = esc(e.id);
  const own = (e.traits || []).map((t) => t.toLowerCase());
  const traitChips = traits.map((t) => {
    const removable = own.includes(t.toLowerCase());
    return '<span class="chip sm">' + esc(t) + ' ' + glossaryTip(t) + (removable ? ' <button type="button" class="icon-btn" data-entity-trait-remove="' + id + '::' + esc(t) + '" title="Remove ' + esc(t) + '" aria-label="Remove ' + esc(t) + '">' + uiIcon('x') + '</button>' : '') + '</span>';
  }).join(' ');
  const bgLabel = backgroundLabel(e);
  const charTables = campaignRulebookTables(doc, ui.rulebookTables || {}).filter((t) => t.category === 'character');
  const own_ = backgroundTablesFor(e, charTables);
  const detailRow = (d) => {
    const dm = parseModifiers(d.text);
    return '<div class="oracle-field-row">'
      + '<span class="field-label-static">' + esc(d.label || 'Detail') + '</span>'
      + (d.tableId ? '<button type="button" class="icon-btn" data-bg-detail-roll="' + id + '::' + esc(d.id) + '" title="Roll ' + esc(d.label) + ' again" aria-label="Roll ' + esc(d.label) + ' again">' + uiIcon('dices') + '</button>' : '')
      + '<textarea class="thread-name-input oracle-field-textarea" rows="1" data-bg-detail-text="' + id + '::' + esc(d.id) + '">' + esc(d.text) + '</textarea>'
      + modBadges(dm, '') + glossaryTip(d.text)
      + '<button type="button" class="icon-btn" data-bg-detail-remove="' + id + '::' + esc(d.id) + '" title="Remove" aria-label="Remove">' + uiIcon('x') + '</button></div>';
  };
  const tableOptions = (own_.length ? own_ : charTables).map((t) => '<option value="' + esc(t.bookId + '::' + t.id) + '">' + esc(t.book + ' · ' + t.title) + '</option>').join('');
  // Origin & Other Attributes (direct request, 2026-12-28): the Origin's
  // rulebook description, written in when an Origin is picked, and room
  // for the GM's own notes on the character's other attributes.
  const originText = originAttributesText(e);
  return `<div class="faction-card">${partySectionHeaderHtml(key, title, false)}
    <label class="field-label">Origin &amp; Other Attributes ${helpTip('Picking a Five Leagues Origin writes its description here: its Backgrounds, skill expertise and traits. Edit it freely, or add other attributes; a description you have changed is kept when the Origin changes.')}
      <textarea class="oracle-field-textarea origin-attributes" rows="${Math.min(8, Math.max(2, originText.split('\n').length))}" data-entity-field="originAttributes" placeholder="Origin, species, and other attributes…">${esc(originText)}</textarea>
    </label>
    <h5 class="entity-group-sub-head">Background${bgLabel ? ': ' + esc(bgLabel) : ''} ${helpTip('One line per background table this character rolled on. Roll them from the rulebook once its tables are read (Settings › Licenses), or type them. Their modifiers count in every fight.')}</h5>
    ${details.map(detailRow).join('') || '<p class="dim small">No background details yet.</p>'}
    <div class="bg-detail-add-row">
      <select data-bg-detail-roll-table="${id}" aria-label="Roll a background table, or add a custom detail"><option value="">${tableOptions ? 'Roll a table…' : 'Add a detail…'}</option>${tableOptions}<option value="__custom">+ Add custom detail</option></select>
      ${own_.length ? '<button type="button" class="btn ghost sm" data-bg-roll-all="' + id + '" title="Roll every ' + esc(bgLabel) + ' Background table">' + uiIcon('dices') + ' Roll all</button>' : ''}
    </div>
    ${ui.bgCustomDetailFor === e.id ? `<div class="entity-add-row"><input class="doc-tag-input" data-bg-detail-add="${id}" placeholder="Add a detail, e.g. Capabilities: Agility increase…" aria-label="Custom detail"></div>` : ''}
    <h5 class="entity-group-sub-head">Traits ${helpTip('The special rules this NPC fights with, as the rulebook names them (Brave, Counter Attack, Poison…). Each is looked up in the rulebook glossary; a Bestiary statblock\'s Traits field is listed here too.')}</h5>
    <div class="entity-chips">${traitChips || '<span class="dim small">None yet.</span>'}</div>
    <div class="entity-add-row"><input class="doc-tag-input" data-entity-trait-input="${id}" list="trait-terms-${id}" placeholder="Add a trait…">
      <datalist id="trait-terms-${id}">${currentGlossary().filter((g) => g.category === 'encounter').slice(0, 300).map((g) => '<option value="' + esc(g.term) + '">').join('')}</datalist></div>
    ${mods.some((m) => !m.permanent) ? '<p class="small"><span class="dim">In every fight:</span> ' + mods.filter((m) => !m.permanent).map((m) => esc(formatModifier(m))).join(', ') + '</p>' : ''}
    ${mods.some((m) => m.permanent) ? '<p class="small"><span class="dim">On the character sheet:</span> ' + mods.filter((m) => m.permanent).map((m) => esc(formatModifier(m))).join(', ') + ' ' + helpTip('Permanent changes from the background: raise these on the character sheet. They are not added to the dice again.') + '</p>' : ''}
  </div>`;
}

// A Location's place details (direct request, 2026-12-08;
// design/adr/place-details-and-site-themes.md). The place kind picks which
// details show: a room gets room details, a floor gets floor details, a site
// gets a theme. Each detail rolls from the site's theme when it has one
// (domain/placeDetails.js), so a room in a crypt gets crypt sights and
// crypt treasure. The wiki page lists the same details (data/placeDetails.js).
function placeDetailsSection(doc, e, ui = {}) {
  if (e.type !== 'location') return '';
  const key = `entityPlaceDetails:${e.id}`;
  const open = !isPartySectionCollapsed(ui, key, true);
  if (!open) return `<div class="faction-card">${partySectionHeaderHtml(key, 'Place details', true)}</div>`;
  const id = esc(e.id);
  const fields = placeDetailFields(doc, e.id);
  const theme = placeTheme(doc, e.id);
  const from = theme.from && theme.from !== 'own' && theme.from !== 'map' ? getEntity(doc, theme.from) : null;
  const kindSelect = `<label class="field-label">Kind of place
      <select data-wiki-place-kind="${id}">
        <option value="" ${!e.placeKind ? 'selected' : ''}>—</option>
        ${PLACE_KINDS.filter((k) => k === e.placeKind || !placeKindsNotOffered((r) => isGameSystemActivated(doc, r)).has(k)).map((k) => `<option value="${k}" ${e.placeKind === k ? 'selected' : ''}>${esc(PLACE_KIND_LABEL[k])}</option>`).join('')}
      </select></label>`;
  // The place it is inside (direct request, 2026-12-24): a site lists
  // regions, a region lists realms, a room lists floors and levels (placeTree.js).
  const kindNow = placeKindOf(e);
  const parent = placeParent(doc, e.id);
  const choices = kindNow === 'realm' ? [] : parentChoices(doc, e.id);
  const wantKinds = PARENT_KINDS[kindNow];
  const parentLabel = wantKinds && wantKinds.length ? wantKinds.map((k) => PLACE_KIND_LABEL[k]).join(' or ') : 'Inside';
  // The label's text and its ⓘ share one line (.field-label stacks its
  // children). The last option creates a new place to put this one in.
  const parentSelect = kindNow === 'realm' ? '' : `<label class="field-label"><span class="field-label-line">${esc(parentLabel)} ${helpTip('The place this one is inside. It is kept as its Located at link, and the Entities list shows Locations as a tree by it. Create new location makes one and opens it to name.')}</span>
      <select data-place-parent="${id}">
        <option value="">— none —</option>
        ${(parent && !choices.some((c) => c.id === parent.id) ? [parent, ...choices] : choices).map((c) => `<option value="${esc(c.id)}" ${parent && parent.id === c.id ? 'selected' : ''}>${esc(c.name || 'Unnamed')}${placeKindOf(c) ? ` (${esc(PLACE_KIND_LABEL[placeKindOf(c)] || placeKindOf(c))})` : ''}</option>`).join('')}
        <option value="__new">+ Create new location</option>
      </select></label>`;
  const themeRow = fields.some((f) => f.key === 'siteTheme')
    ? `<label class="field-label"><span class="field-label-line">Theme ${helpTip('The theme decides what this place is like: its floors, rooms, senses, encounters, treasure and story hooks. A dungeon map linked to this place uses the same theme.')}</span>
        <select data-place-theme="${id}">
          <option value="">— none —</option>
          ${siteThemeChoices().map((t) => `<option value="${esc(t.key)}" ${theme.key === t.key ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
        </select></label>`
    : theme.key ? `<p class="dim small">Theme: <b>${esc(themeLabel(theme.key))}</b>${from ? `, from <button type="button" class="entity-chip" data-open-entity="${esc(from.id)}">${esc(from.name || 'Unnamed')}</button>` : theme.from === 'map' ? ', from its map' : ''}</p>` : '';
  const row = (f) => {
    const value = e[f.key] || '';
    return `<div class="oracle-field-row">
      <span class="field-label-static">${esc(f.label)}</span>
      <button type="button" class="icon-btn" data-place-roll="${id}::${f.key}" title="Roll ${esc(f.label)}" aria-label="Roll ${esc(f.label)}">${uiIcon('dices')}</button>
      <textarea class="thread-name-input oracle-field-textarea" rows="1" data-place-field="${id}::${f.key}" placeholder="—">${esc(value)}</textarea>
      ${value ? `<button type="button" class="icon-btn" data-place-clear="${id}::${f.key}" title="Clear ${esc(f.label)}" aria-label="Clear ${esc(f.label)}">${uiIcon('x')}</button>` : ''}
    </div>`;
  };
  const storyKey = `location:${e.id}:story`;
  const story = fields.some((f) => f.key === 'locationStory')
    ? `<div class="field-label">${fieldLabelRow('Regional faction activity', 'location', 'locationStory', null, richToolbarToggleHTML(storyKey, toolbarCollapsed(doc, ui, storyKey)))}
        <div class="rich-field">${richToolbarHTML(storyKey, toolbarCollapsed(doc, ui, storyKey), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-location-story="${id}" data-placeholder="How are factions operating here? What's brewing?">${buildMentionEditorHTML(doc, e.locationStory)}</div></div>
      </div>`
    : '';
  const objectType = isScifiGenrePack(doc) && ['', 'region', 'hex', 'site', 'building', 'other'].includes(basePlaceKind(e.placeKind))
    ? `<label class="field-label">Location type
        <select data-location-field="${id}::objectType">
          <option value="">— unset —</option>
          ${LOCATION_OBJECT_TYPES.map((t) => `<option value="${esc(t)}" ${t === e.objectType ? 'selected' : ''}>${esc(t)}</option>`).join('')}
        </select></label>`
    : '';
  return `
    <div class="faction-card">
      ${partySectionHeaderHtml(key, 'Place details', false, `<button type="button" class="btn ghost sm" data-place-fill="${id}" title="Roll every empty detail that fits this place">${uiIcon('dices')} Fill in empty details</button><button type="button" class="btn ghost sm" data-place-journal="${id}" title="Add this place's description (its Overview and details) to the Journal">${uiIcon('book-open')} Add to Journal</button>`)}
      <div class="place-details-head">${kindSelect}${parentSelect}${themeRow}</div>
      ${objectType}
      ${fields.filter((f) => f.roll && f.key !== 'siteTheme').map(row).join('')}
      ${story}
    </div>`;
}

// World Profile (UWP) card (docs/adr/0026-hostile-canon-locations.md,
// 2026-07-08 third follow-up; System/Star/Hex/Zone reworked per direct
// follow-up request — "just use the Relationships for setting the
// choice... list it in the world profile for any location"): the
// physical/astrographic half of a Location's Universal World Profile —
// a read-only System/Star summary (any Location — getSystemForLocation/
// getStarForLocation, entities.js, a pure relationship-graph read, not a
// separately picked/stored field), then Hex/Zone (editable ONLY for a
// Location tagged #system or #star — they don't mean anything for a
// plain world/room/building), then World Size/Atmosphere/Biome/
// Hydrographics for everything else. Biome (ADR 0025) lives here too —
// still the same field feeding domain/trade.js's biomeBiasAt(), only its
// UI position moved. Collapsed by default (ui.expandedWorldProfile,
// ephemeral — same Set shape as enhancementsSection's own
// ui.expandedEnhancements).
//
// Direct follow-up request: "Associate all the world profile and
// demographics fields and sections under a Location entity type to the
// scifi genre and add a protected tag for Location types called World
// that adds those sections and fields to the entity record." This
// REPLACES the old "renders whenever this Location has any UWP data set,
// OR whenever the active frontier-setting provider is Hostile" heuristic
// — which, since resolveActiveProviderChoice(doc,'frontier-setting')
// resolves to 'hostile' for every campaign regardless of genre pack
// (Hostile is its ONLY provider, always activated), actually meant this
// card rendered collapsed on every Location in every genre, fantasy
// included. Now gated on BOTH: the genre pack genuinely being sci-fi,
// AND the Location explicitly carrying the #World protected tag
// (isLocationWorldTagged below) — a GM deliberately marks a Location as
// "this is a planet/system/station-scale World," rather than every
// Location quietly carrying planetary demographics fields it will never
// use. migrate.js's own backfill adds #World to any Location that
// already had real UWP/Demographics data (or was #system/#star tagged,
// which used to auto-show this card on its own) before this shipped, so
// no existing campaign's already-visible data goes dark.
//
// Hex/Zone can be set on EITHER a #system or #star Location, but "only
// one can be correct and the #star wins out" (direct quote) — a #system's
// OWN Hex/Zone only shows/is editable when its related Star
// (findRelatedStar, via getHexZoneForLocation) has NEITHER set; once the
// Star has either, the System's fields become a read-only display of the
// Star's values instead, with a note pointing at where to actually edit
// them. A #star's own Hex/Zone is always directly editable — it's the
// one source of truth once it exists. World Size/Atmosphere/Biome/
// Hydrographics/gas-giant are hidden for a #system OR #star Location
// either way (neither has a surface); worldDemographicsSection below
// hides itself entirely for the same reason.
function isScifiGenrePack(doc) {
  const pack = (doc.settings && doc.settings.genrePack) || 'sci-fi-generic';
  return pack === 'sci-fi-generic' || pack === 'hostile';
}
function isLocationWorldTagged(e) {
  return Array.isArray(e.tags) && e.tags.some((t) => /^world$/i.test(String(t).trim()));
}
function worldProfileSection(doc, e, ui = {}) {
  if (e.type !== 'location') return '';
  if (!isLocationWorldTagged(e) || !isScifiGenrePack(doc)) return '';
  const isStarTagged = (e.tags || []).includes('star');
  const isSystemTagged = (e.tags || []).includes('system');
  // Direct follow-up request: "use the same collapseable format used on
  // the Campaign panel" — converted from its own bespoke ui.expandedWorldProfile
  // Set to the shared mechanism; `open` is kept as the same derived boolean
  // so the rest of this function (built around ${open ? ... : ''}) needs no
  // other changes. Same default-collapsed behavior as before.
  const worldProfileKey = `entityWorldProfile:${e.id}`;
  const open = !isPartySectionCollapsed(ui, worldProfileKey, true);
  const codeSelect = (field, label, table, value) => `
    <label class="field-label">${fieldLabelRow(label, 'location', field)}
      <select data-entity-field="${field}">
        <option value="" ${!value ? 'selected' : ''}>— unset —</option>
        ${table.map((t) => `<option value="${esc(t.code)}" ${value === t.code ? 'selected' : ''}>${esc(t.code)} — ${esc(t.label)}</option>`).join('')}
      </select>
    </label>`;
  const biomes = biomesForGenrePack(resolveBiomeGenrePackId(doc));
  const system = getSystemForLocation(doc, e.id);
  const star = getStarForLocation(doc, e.id);
  const hexZone = (isSystemTagged || isStarTagged) ? getHexZoneForLocation(doc, e.id) : null;
  const overriddenBy = hexZone && hexZone.overriddenBy;
  return `
    <div class="faction-card">
      ${partySectionHeaderHtml(worldProfileKey, 'World Profile (UWP)', !open)}
      ${open ? `
      ${helpTip(`HOSTILE's own Universal World Profile format — reference only, doesn't affect Trade pricing. See Settings → Trade Economy Model for the full digit-meaning legend.`)}
      ${(system && system.id !== e.id) || (star && star.id !== e.id) ? `<div class="location-summary">
        ${system && system.id !== e.id ? `<span class="location-summary-item"><span class="location-summary-label"><span class="dim small">System</span> <button type="button" class="entity-chip" data-open-entity="${esc(system.id)}">${esc(system.name || 'Unnamed')}</button></span></span>` : ''}
        ${star && star.id !== e.id ? `<span class="location-summary-item"><span class="location-summary-label"><span class="dim small">Star</span> <button type="button" class="entity-chip" data-open-entity="${esc(star.id)}">${esc(star.name || 'Unnamed')}</button></span></span>` : ''}
      </div>` : ''}
      ${(isSystemTagged || isStarTagged) ? `
      <div class="faction-stats-row">
        <label class="field-label">${fieldLabelRow('Hex', 'location', 'hex')}
          ${overriddenBy
            ? `<input value="${esc(hexZone.hex)}" disabled title="Overridden by ${esc(overriddenBy.name || 'Unnamed')}'s own Hex">`
            : `<input data-entity-field="hex" value="${esc(e.hex)}" placeholder="0704" size="4" maxlength="4">`}
        </label>
        <label class="field-label">${fieldLabelRow('Zone', 'location', 'zone')}
          ${overriddenBy
            ? `<input value="${esc(hexZone.zone)}" disabled title="Overridden by ${esc(overriddenBy.name || 'Unnamed')}'s own Zone">`
            : `<input data-entity-field="zone" value="${esc(e.zone)}" placeholder="Near Earth Zone">`}
        </label>
      </div>
      ${overriddenBy ? `<p class="dim small">Hex/Zone overridden by its Star, <button type="button" class="entity-chip" data-open-entity="${esc(overriddenBy.id)}">${esc(overriddenBy.name || 'Unnamed')}</button> — edit them there instead.</p>` : ''}
      ` : ''}
      ${(isSystemTagged || isStarTagged) ? '<p class="dim small">This Location is a system or star — planet-only fields are hidden.</p>' : `
      ${codeSelect('worldSize', 'World Size', WORLD_SIZES, e.worldSize)}
      ${codeSelect('atmosphere', 'Atmosphere', ATMOSPHERES, e.atmosphere)}
      <label class="field-label">${fieldLabelRow('Biome', 'location', 'biome')}
        <select data-entity-field="biome">
          <option value="" ${!e.biome ? 'selected' : ''}>— unset —</option>
          ${biomes.map((b) => `<option value="${esc(b.id)}" ${e.biome === b.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}
        </select>
      </label>
      ${codeSelect('hydrographics', 'Hydrographics', HYDROGRAPHICS, e.hydrographics)}
      <label class="chip sm"><input type="checkbox" data-entity-field="gasGiant" ${e.gasGiant ? 'checked' : ''}> Gas giant present in system</label>
      `}
      ` : ''}
    </div>`;
}

// World Demographics card (docs/adr/0026, third follow-up): the
// developed/governed half of a Location's profile — Starport, Bases,
// then (visually separated) Tech Level + Law Level, Trade Codes, Economy
// (the ADR 0013/0025 developmentLevel field, relabeled — still the same
// field feeding domain/trade.js's developmentLevelBiasAt(), only the
// display label changed), Population, Government. Hidden entirely for a
// #system/#star-tagged Location (same gate worldProfileSection uses for
// its own planet-only fields) — neither has a starport, bases,
// population, government, tech level, law level, trade codes, or economy
// of its own.
function worldDemographicsSection(doc, e, ui = {}) {
  if (e.type !== 'location') return '';
  if (!isLocationWorldTagged(e) || !isScifiGenrePack(doc)) return '';
  if ((e.tags || []).includes('system') || (e.tags || []).includes('star')) return '';
  // Direct follow-up request: "use the same collapseable format used on
  // the Campaign panel" — same conversion worldProfileSection's own
  // comment above already explains; `open`/default-collapsed behavior
  // unchanged.
  const worldDemoKey = `entityWorldDemographics:${e.id}`;
  const open = !isPartySectionCollapsed(ui, worldDemoKey, true);
  const codeSelect = (field, label, table, value) => `
    <label class="field-label">${fieldLabelRow(label, 'location', field)}
      <select data-entity-field="${field}">
        <option value="" ${!value ? 'selected' : ''}>— unset —</option>
        ${table.map((t) => `<option value="${esc(t.code)}" ${value === t.code ? 'selected' : ''}>${esc(t.code)} — ${esc(t.label)}</option>`).join('')}
      </select>
    </label>`;
  const baseLocations = listEntities(doc).filter((l) => l.type === 'location' && (l.tags || []).includes('base'));
  const devTypes = economyTypesForModel(doc.settings.tradeEconomyModel || 'hostile');
  const tradeCodeChips = (e.tradeCodes || []).map((c) => `
    <span class="chip sm">${esc((findTradeCode(c) || {}).label || c)} <button type="button" class="icon-btn" data-entity-tradecode-remove="${esc(e.id)}::${esc(c)}" title="Remove">${uiIcon('x')}</button></span>`).join('');
  const baseChips = (e.bases || []).map((b) => `
    <span class="chip sm">${esc(b)} <button type="button" class="icon-btn" data-entity-base-remove="${esc(e.id)}::${esc(b)}" title="Remove">${uiIcon('x')}</button></span>`).join('');
  return `
    <div class="faction-card">
      ${partySectionHeaderHtml(worldDemoKey, 'World Demographics', !open)}
      ${open ? `
      ${codeSelect('starport', 'Starport', STARPORT_CLASSES, e.starport)}
      <div class="faction-assets">
        <span class="field-label-static">${fieldLabelRow('Bases', 'location', 'bases', '(#base)')}</span>
        <span class="faction-asset-list">${baseChips || '<span class="dim small">None yet.</span>'}</span>
        <select data-entity-base-add="${esc(e.id)}">
          <option value="">— add a base —</option>
          ${baseLocations.map((l) => `<option value="${esc(l.name)}">${esc(l.name)}</option>`).join('')}
        </select>
        ${!baseLocations.length ? '<p class="dim small">No Locations tagged #base yet.</p>' : ''}
      </div>
      <hr class="field-divider">
      <div class="faction-stats-row">
        <label class="field-label">${fieldLabelRow('Tech Level', 'location', 'techLevel')}
          <input data-entity-field="techLevel" value="${esc(e.techLevel)}" placeholder="12">
        </label>
        <label class="field-label">${fieldLabelRow('Law Level', 'location', 'lawLevel')}
          <select data-entity-field="lawLevel">
            <option value="" ${!e.lawLevel ? 'selected' : ''}>— unset —</option>
            ${LAW_LEVELS.map((t) => `<option value="${esc(t.code)}" ${e.lawLevel === t.code ? 'selected' : ''}>${esc(t.code)} — ${esc(t.label)}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="faction-assets">
        <span class="field-label-static">${fieldLabelRow('Trade Codes', 'location', 'tradeCodes')}</span>
        <span class="faction-asset-list">${tradeCodeChips || '<span class="dim small">None yet.</span>'}</span>
        <select data-entity-tradecode-add="${esc(e.id)}">
          <option value="">— add a trade code —</option>
          ${TRADE_CODES.map((t) => `<option value="${esc(t.code)}">${esc(t.label)}</option>`).join('')}
        </select>
      </div>
      <label class="field-label">${fieldLabelRow('Economy', 'location', 'developmentLevel')}
        <select data-entity-field="developmentLevel">
          <option value="" ${!e.developmentLevel ? 'selected' : ''}>— unset —</option>
          ${devTypes.map((t) => `<option value="${esc(t.id)}" ${e.developmentLevel === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
        </select>
      </label>
      ${codeSelect('population', 'Population', POPULATIONS, e.population)}
      ${codeSelect('government', 'Government', GOVERNMENTS, e.government)}
      ${helpTip(`Economy biases Trade prices for this Location (Settings → Trade Economy Model has the full dial reference) — leave unset to price as before.`)}
      ` : ''}
    </div>`;
}

// Direct follow-up request: "When creating the link, the map should be a
// link entry in the entity record. From the entity record, you should see
// the mapname listed as a link and clicking the link should navigate to
// the map." A Dungeon Crawl map's own locationEntityId (domain/
// dungeonCrawls.js's setDungeonMapLocation) is a one-way pointer, map ->
// entity — rather than also storing a redundant back-reference on the
// entity (another thing to keep in sync, another way migration could
// drop data), this computes the reverse lookup live at render time, same
// "single source of truth, derive the other direction" posture
// getContainingLocation/proximityToLocation already use elsewhere. Shows
// EVERY map pointing here, not just one — a multi-floor dungeon's
// several floors all share the same locationEntityId by design
// (createDungeonFloorBelowStairs), and each is its own real map worth
// jumping straight to.
// A Location's dungeon content (direct request, 2026-12-24): Secrets,
// Obstacles, Traps and the rest, one field each, filled from its tiles' rolls
// (dungeonCrawls.js addDungeonContentToPlace) or typed here. Shown for a place
// on a dungeon map, or one that already holds some.
// mapPlacesFor walks every hex and tile of every map; a record asks for the
// same place more than once a render, and a campaign document never changes
// in place, so the answer is kept per document.
const mapPlacesCache = new WeakMap();
function mapPlacesOnce(doc, id) {
  let byId = mapPlacesCache.get(doc);
  if (!byId) { byId = new Map(); mapPlacesCache.set(doc, byId); }
  if (!byId.has(id)) byId.set(id, mapPlacesFor(doc, id));
  return byId.get(id);
}

function placeDungeonContentSection(doc, e) {
  if (e.type !== 'location') return '';
  const held = e.dungeonContent || {};
  const onDungeon = mapPlacesOnce(doc, e.id).some((p) => p.mapType === 'dungeoncrawl');
  if (!onDungeon && !Object.keys(held).length) return '';
  const id = esc(e.id);
  return `<div class="faction-card">
      <span class="field-label-static">Dungeon content ${helpTip('What its tiles rolled, one field for each kind. Add from a tile in Dungeon Crawl, or type here.')}</span>
      ${DUNGEON_CONTENT_CATEGORIES.map((c) => `<label class="field-label">${esc(c.label)}
        <textarea class="oracle-field-textarea" rows="${held[c.key] ? 3 : 1}" data-place-dungeon-content="${id}::${c.key}" placeholder="${esc(c.description)}">${esc(held[c.key] || '')}</textarea></label>`).join('')}
    </div>`;
}

function dungeonCrawlLinksSection(doc, e) {
  if (e.type !== 'location') return '';
  const maps = ((doc.dungeonCrawls && doc.dungeonCrawls.maps) || []).filter((m) => m.locationEntityId === e.id);
  if (!maps.length) return '';
  return `
    <div class="faction-card">
      <span class="field-label-static">Dungeon Maps</span>
      <span class="entity-chip-row">
        ${maps.map((m) => `<button type="button" class="entity-chip" data-open-dungeoncrawl-map="${esc(m.id)}" title="Open ${esc(dungeonMapName(doc, m))} in Dungeon Crawl">${uiIcon('map')} ${esc(dungeonMapName(doc, m))}</button>`).join('')}
      </span>
    </div>`;
}

// Diplomacy Engine fields (docs/adr/0009-situation-engine-revisited.md,
// Decision item 2) — three free-text fields alongside HQ/Leadership/Agenda
// above, same shape and creation-time application (entities.js's
// ensureFactionFields). A natural HOW-workspace "Negotiate" Co-Pilot hook
// was named in the ADR as a future follow-on, not committed to here.
function diplomacyFieldsHtml(e) {
  return `
    <label class="field-label">${fieldLabelRow('Fear', 'faction', 'fear')}
      <input data-entity-field="fear" value="${esc(e.fear)}" placeholder="What this faction is afraid of">
    </label>
    <label class="field-label">${fieldLabelRow('Need', 'faction', 'need')}
      <input data-entity-field="need" value="${esc(e.need)}" placeholder="What this faction needs">
    </label>
    <label class="field-label">${fieldLabelRow('Secret', 'faction', 'secret')}
      <input data-entity-field="secret" value="${esc(e.secret)}" placeholder="A secret about this faction (GM-facing)">
    </label>`;
}

// Force/Cunning/Wealth + Assets (2026-07-06, docs/adr/0011-swn-cwn-content.md):
// an original re-implementation of the three-stat-plus-growing-Assets-list
// concept Stars Without Number's own faction subsystem is best known for —
// see entities.js's ensureFactionFields for why these specific stats/scale.
function factionStatsHtml(e) {
  const stat = (key, label) => `
    <label class="field-label faction-stat">${label}
      ${numStepper(`<input type="number" min="0" max="10" data-faction-stat="${esc(e.id)}::${key}" value="${Number(e[key]) || 0}">`)}
    </label>`;
  const assets = (e.assets || []).map((a, i) => `
    <span class="chip sm faction-asset-chip">${esc(a)} <button type="button" class="icon-btn" data-faction-asset-remove="${esc(e.id)}::${i}" title="Remove asset">${uiIcon('x')}</button></span>`).join('');
  return `
    <div class="faction-stats-row">${stat('force', 'Force')}${stat('cunning', 'Cunning')}${stat('wealth', 'Wealth')}</div>
    <div class="faction-assets">
      <span class="field-label-static">Assets</span>
      <span class="faction-asset-list">${assets || '<span class="dim small">None yet.</span>'}</span>
      <button class="icon-btn" data-faction-asset-roll="${esc(e.id)}" title="Roll a Faction Asset and add it">${uiIcon('dices')} ${uiIcon('plus')}Asset</button>
    </div>`;
}

function factionPressureHtml(e, track, genrePack) {
  // Two rolls, two flavors: Faction Activity (corporate or guild skullduggery,
  // per the active genre pack) and Faction Action (original content
  // inspired by Stars Without Number's faction-turn convention — a more
  // strategic/macro move rather than a narrative beat) — both ordinary
  // oracle tables, not a genre-pack swap, so a GM running any campaign can
  // reach for whichever fits the moment. "Resolve Turn" (2026-07-06) rolls
  // the stat-based mini-game (domain/factions.js's resolveFactionTurn)
  // against this faction's own Force/Cunning/Wealth — a single-faction turn,
  // distinct from the Journal drawer's bulk "Advance Faction Turns".
  const rollBtns = `
    <button class="icon-btn" data-roll="${esc(factionPowersGroup(genrePack))}>Faction Activity" title="Roll Faction Activity">${uiIcon('dices')}</button>
    <button class="icon-btn" data-roll="${esc(factionActionGroup(genrePack))}>Faction Action" title="Roll Faction Action">${uiIcon('dices')}²</button>
    <button class="icon-btn" data-faction-turn-resolve="${esc(e.id)}" title="Resolve one stat-based turn for this faction (Force/Cunning/Wealth check)">${uiIcon('play')} Turn</button>`;
  const head = `<div class="faction-pressure-head"><span class="field-label-static">Pressure Track</span><span class="faction-pressure-rolls">${rollBtns}</span></div>`;
  if (!track) return `${head}<button class="chip" data-faction-pressure-add="${esc(e.id)}">${uiIcon('plus')} Pressure Track</button>`;
  const pips = Array.from({ length: track.segments }, (_, i) => `<span class="pip ${i < track.filled ? 'on' : ''}"></span>`).join('');
  return `${head}
    <div class="thread-row thread-status-${esc(track.status)} thread-priority-${esc(track.priority)} ${track.done ? 'done' : ''}">
      <span class="thread-clock" title="${track.filled}/${track.segments}">${pips}</span>
      <select class="thread-status-select" data-thread-status="${esc(track.id)}" title="Narrative lifecycle stage">
        ${THREAD_STATUSES.map((s) => `<option value="${s}" ${s === track.status ? 'selected' : ''}>${esc(THREAD_STATUS_LABELS[s])}</option>`).join('')}
      </select>
      <span class="thread-actions">
        <button class="icon-btn" data-thread-adv="${esc(track.id)}" title="Advance">${uiIcon('plus')}</button>
        <button class="icon-btn" data-thread-back="${esc(track.id)}" title="Set back">－</button>
      </span>
    </div>`;
}

// Strain vs capacity, rendered as the SAME counter/track widget Health, XP,
// Momentum and every other statblock track use (direct request — this
// previously had its own bespoke fill-bar) — the exact .statblock-row
// .track-row/.track-widget/.track-boxes/.track-value-badge shape, just
// built from plain <span>s instead of trackRow()'s <button>s, since Strain
// is read-only here (a derived sum of installed enhancements' costs, never
// a value the GM sets directly the way a real track field is). Sharing the
// markup means it automatically picks up every track-row layout fix
// (label width, box size, vertical centering) instead of needing its own
// copy kept in sync by hand. Exceeding capacity is still only ever a
// visible flag (the badge turns the same --danger red .over-strain
// already uses elsewhere) — never an automatic penalty.
function strainMeter(used, cap, over) {
  const boxes = Array.from({ length: Math.max(cap, 0) }, (_, k) => k + 1)
    .map((n) => `<span class="track-box ${n <= used ? 'on' : ''}" aria-hidden="true">${n}</span>`).join('');
  return `<div class="statblock-row track-row">
    <span class="statblock-key">Strain</span>
    <div class="track-widget ${over ? 'over-strain' : ''}" title="Strain: ${used}/${cap}${over ? ' — over capacity' : ''}">
      <div class="track-boxes">${boxes}</div>
    </div>
  </div>`;
}

// Enhancements (renamed from "Cybernetics" 2026-07-06, docs/adr/next-
// request.md — originally 2026-07-06, docs/adr/0011-swn-cwn-content.md,
// Cities Without Number's best-known subsystem, an original
// re-implementation, see domain/enhancements.js): NPC-only (a
// Faction/Location/Asset/Lore entity has no body to augment). Collapsed by
// default (expandedEnhancements, ephemeral — a GM working a busy NPC list
// doesn't need this open on every card), living under the statblock section
// now rather than above it. A running Strain total against a capacity, an
// installed-enhancement chip list each tagged with its type
// (data/enhancementTypes.js — Cybernetics/Wetware/Psionics/
// Gene-Modification), and a small inline add form. The 🎲 button rolls the
// Augmentation > Cyberware Concept oracle table straight into the name
// draft (ui.enhancementDraft, shell.js) instead of the Journal — each roll
// overwrites the draft until "Install" commits it, same "oracle rolls
// flavor, the GM commits the real record" split as the Faction Asset roll,
// just landing in the field instead of requiring a copy/paste.
function enhancementsSection(e, ui) {
  if (e.type !== 'npc') return '';
  const items = getEnhancements(e);
  const used = strainUsed(e);
  const cap = strainCapacity(e);
  const open = (ui.expandedEnhancements || new Set()).has(e.id);
  const draftName = (ui.enhancementDraft && ui.enhancementDraft[e.id]) || '';
  const chips = items.map((c) => `
    <span class="chip sm enhancement-chip ${isOverStrained(e) ? 'over-strain' : ''}" title="${esc(c.notes)}">${esc(c.name)} <small>(${esc(c.type || 'cybernetics')} · ${c.strain})</small> <button type="button" class="icon-btn" data-enhancement-remove="${esc(e.id)}::${esc(c.id)}" title="Remove">${uiIcon('x')}</button></span>`).join('');
  return `
    <div class="enhancements-card">
      <h4>
        <button class="section-toggle" data-enhancements-toggle="${esc(e.id)}">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')} Enhancements (${items.length})</button>
        <button class="icon-btn" data-roll-into-enhancement="${esc(e.id)}" title="Roll a Cyberware Concept into the name field below">${uiIcon('dices')}</button>
      </h4>
      ${open ? `
      ${strainMeter(used, cap, isOverStrained(e))}
      <div class="enhancement-list">${chips || '<span class="dim small">None installed.</span>'}</div>
      <div class="enhancement-add">
        <input data-enhancement-name-input="${esc(e.id)}" placeholder="Enhancement name" value="${esc(draftName)}">
        <select data-enhancement-type-input="${esc(e.id)}">${ENHANCEMENT_TYPES.map((t) => `<option value="${t.id}">${esc(t.label)}</option>`).join('')}</select>
        ${numStepper(`<input type="number" min="0" data-enhancement-strain-input="${esc(e.id)}" placeholder="Strain" value="1">`)}
        <button class="btn sm" data-enhancement-install="${esc(e.id)}">${uiIcon('plus')} Install</button>
      </div>` : ''}
    </div>`;
}

// An entity's Gallery thumbnail (Phase 11, docs/adr/0021-gallery.md) —
// left-aligned beside Type/Tags, per the request. Resolves e.thumbnailId
// through the Gallery (never stores image data on the entity itself, the
// same "reference by id" shape Colony's crew roster already uses); no
// thumbnail yet shows a small upload button instead (a hidden file input,
// same shape Documents' own "Upload file(s)" control already uses).
// The thumbnail's two sources, as icon badges on it (direct request,
// 2026-12-13): the pencil picks a file, the chain link takes a web link,
// which is downloaded to the Gallery when the site allows.
function entityPhotoBadges(e) {
  return `<label class="icon-btn photo-edit-btn file-btn" title="Upload a photo" aria-label="Upload a photo">${uiIcon('pencil')}<input type="file" accept="image/*" data-entity-photo-upload="${esc(e.id)}" hidden></label>
        <button type="button" class="icon-btn photo-edit-btn photo-link-badge" data-entity-photo-link="${esc(e.id)}" title="Photo from a link (https, or a Google Drive share link): downloaded to the Gallery" aria-label="Photo from a link">${uiIcon('link')}</button>
        <button type="button" class="icon-btn photo-edit-btn photo-gallery-badge" data-entity-gallery-pick-toggle="${esc(e.id)}" title="Choose a picture from the Gallery" aria-label="Choose a picture from the Gallery">${uiIcon('image')}</button>`;
}

// The Gallery picker a thumbnail's Gallery badge opens (direct request,
// 2026-12-28): search and tag filters, as the Battlemap's; picking a picture
// makes it the thumbnail (gallery.js setEntityThumbnail). Videos and
// full-size originals are left out, since a thumbnail is a picture's small copy.
function entityGalleryPickerHtml(doc, e, ui) {
  if (ui.entityGalleryPick !== e.id) return '';
  const tags = ui.entityGalleryTags || new Set();
  const pickable = listGalleryImages(doc, { search: ui.entityGallerySearch || '', tags: [...tags] }).filter((img) => img.kind === 'thumbnail' && !isGalleryVideo(img));
  const chips = listGalleryTagVocabulary(doc).map((tg) => `<button type="button" class="chip sm ${tags.has(tg) ? 'active' : ''}" data-entity-gallery-tag="${esc(tg)}">#${esc(tg)}</button>`).join('');
  return `<div class="catalog-picker battlemap-gallery-picker entity-gallery-picker">
      <div class="catalog-picker-head">
        <input class="drawer-search" data-entity-gallery-search value="${esc(ui.entityGallerySearch || '')}" placeholder="Search the Gallery by title or tag…">
        <button type="button" class="icon-btn" data-entity-gallery-pick-close title="Close" aria-label="Close">${uiIcon('x')}</button>
      </div>
      ${chips ? `<div class="entity-tag-filter-row">${chips}</div>` : ''}
      <div class="battlemap-gallery-grid">
        ${pickable.length ? pickable.map((img) => `<button type="button" class="battlemap-gallery-item ${e.thumbnailId === img.id ? 'sel' : ''}" data-entity-gallery-pick="${esc(e.id)}::${esc(img.id)}" title="Use ${esc(img.title || 'this picture')} as the thumbnail">
          <img src="${esc(imageSrc(img))}" alt="" loading="lazy">
          <span class="battlemap-gallery-title">${esc(img.title || 'Untitled')}</span>
        </button>`).join('') : `<p class="ws-placeholder">${listGalleryImages(doc).length ? 'No Gallery pictures match.' : 'The Gallery is empty: upload a picture there, or use the upload badge here.'}</p>`}
      </div>
    </div>`;
}

// An Encounter's status, set here (direct request, 2026-12-20): Active,
// Inactive or Complete. Only one Encounter is Active; making this one Active
// sets the other aside. The Timeline shows it as the same icon.
// A scene's turn steps on its Encounter's record (tales.js), one row each
// under the Overview: the goals the scene has to meet before it concludes.
// The Navigator shows the same rows for its Encounter (direct request,
// 2026-12-30), with `addHtml` (its ＋) beside the heading; the same
// data-scene-step-done checkbox, so a change shows in both places.
export function encounterStepGoalsHtml(doc, e, { addHtml = '' } = {}) {
  const rows = e.sceneId ? sceneStepRows(doc, e.sceneId) : [];
  if (!rows.length && !addHtml) return '';
  const done = new Set(Array.isArray(e.stepsDone) ? e.stepsDone : []);
  const heading = findRuleset((doc.settings && doc.settings.statRuleset) || '').encounterStepsLabel || 'Turn steps';
  return `<div class="encounter-step-goals">
    <span class="field-label-static encounter-step-goals-head">${esc(heading)}${helpTip('The turn steps played in this scene. Other play can happen in it too, but every step must be done before the Encounter is Complete.')}${addHtml}</span>
    ${rows.length ? '' : '<span class="dim small">None yet.</span>'}
    ${rows.map((r) => `<label class="encounter-step-goal small"><input type="checkbox" data-scene-step-done="${esc(e.id)}::${esc(r.id)}" ${done.has(r.id) ? 'checked' : ''} aria-label="Done"><span><b>${esc(plainStepTitle(stepTitleAndDetails(r.text).title || r.text))}</b> - ${esc(`${r.stageLabel || 'Step'} ${r.index + 1}/${r.total}`)}${helpTip(plainStepText(r.text))}</span></label>`).join('')}
  </div>`;
}

export function encounterStatusSwitch(e) {
  return `<div class="encounter-status-switch" role="group" aria-label="Encounter status">
    <span class="field-label-static">Status</span>
    ${ENCOUNTER_STATES.map((st) => `<button type="button" class="chip sm${e.status === st.id ? ' active' : ''}" data-encounter-status="${esc(e.id)}::${st.id}" aria-pressed="${e.status === st.id}" title="${esc(st.tip)}">${uiIcon(st.icon)} ${esc(st.label)}</button>`).join('')}
  </div>`;
}

function entityPhotoHtml(doc, e, ui = {}) {
  const img = e.thumbnailId ? getGalleryImage(doc, e.thumbnailId) : null;
  if (img) {
    // Direct follow-up request: clicking the thumbnail shows the full-size
    // image. data-open-image-lightbox carries no value — shell.js reads the
    // src/alt straight off the clicked <img> itself (it's already inline in
    // the DOM as a data: URL) rather than duplicating potentially-large
    // image data into a second attribute.
    // Direct follow-up request: the old "Replace" text button is a bare
    // pencil icon (✎, the same glyph every other rename/edit control in
    // this app uses) — moved off the thumbnail into normal flow at one
    // point, then a LATER direct follow-up put it back as an overlay
    // badge at the thumbnail's own 5-o'clock position (see .photo-edit-btn
    // in cockpit.css for the exact placement math).
    return `<div class="inspector-photo">
      <div class="inspector-photo-edit-overlay">
        <button type="button" class="gallery-thumb-circle-btn" title="View full size">
          <img class="gallery-thumb-circle" data-open-image-lightbox src="${esc(imageSrc(img))}" alt="${esc(e.name || 'Entity')} thumbnail">
        </button>
        ${entityPhotoBadges(e)}
      </div>
    </div>`;
  }
  // Unassigned still reserves the same reduced column width (.inspector-photo
  // CSS) as the assigned state above, via a dashed placeholder box —
  // previously this was just a small floating button with no reserved
  // space, which made the layout jump once a photo was added. An NPC,
  // Location or Bestiary entry shows its placeholder picture there instead.
  const placeholder = entityPlaceholder(doc, e);
  return `<div class="inspector-photo">
    <div class="inspector-photo-edit-overlay inspector-photo-empty-wrap">
      <label class="inspector-photo-empty file-btn${placeholder ? ' has-placeholder' : ''}" title="${placeholder ? `Placeholder: ${esc(placeholder.label)} (${esc(placeholder.source)}). Upload a photo` : 'Upload a photo'}">${placeholder ? entityArt(doc, e) : uiIcon('image')}<input type="file" accept="image/*" data-entity-photo-upload="${esc(e.id)}" hidden></label>
      ${entityPhotoBadges(e)}
    </div>
    ${ui.drive && ui.drive.ready && ui.drive.originOk ? `<button type="button" class="btn ghost sm photo-link-btn" data-drive-pick="${esc(e.id)}" title="Choose a photo from your Google Drive; your other devices signed in to the same Google account fetch the same file" aria-label="Photo from Google Drive">${uiIcon('cloud')}</button>` : ''}
  </div>`;
}

// Tags as removable chips + a single auto-committing input (Phase 7's "tag
// fields as dropdowns", unified 2026-07-04 with the Documents drawer's tag
// UX — that one input+datalist pattern is now the one tag-entry design used
// everywhere: picking a suggestion from the datalist or typing a new one and
// tabbing/Enter-ing away both commit immediately, no separate "+ Add"/"+
// New…" click required). The datalist is scoped to this entity's own type
// (listTagVocabulary reads it live off existing entities of that type, not
// a separately-stored list) — a freeform tag typed for the first time joins
// that vocabulary for next time.
// Direct follow-up request: Tags moved onto the SAME row as Type instead of
// stacking below it (tagEditorHead, beside Type's own <select> — see
// inspector()'s .inspector-type-tags-row), with the chosen-tags chip list
// now a collapsible block on the row below (tagEditorList), toggled by
// clicking the "Tags" label itself — split into two functions so the
// caller can place the head inline with Type while the list still spans
// the full .inspector-photo-fields width underneath. Defaults expanded
// (ui.collapsedEntityTags tracks entities explicitly collapsed, inverse-
// tracked the same way Overview's own collapse state already is).
// Direct follow-up request: "the tag field needs a dropdown listing the
// protected and entity-specific options for consistency" — a real
// <select> alongside the existing free-text input, same "blank
// placeholder option, immediately commits on change, resets to blank
// afterward" convention worldDemographicsSection's own "— add a base —"/
// "— add a trade code —" selects already use (data-entity-base-add/
// data-entity-tradecode-add, shell.js) — not a NEW pattern, the SAME one
// applied here for consistency, per the request's own wording. Lists the
// exact same vocabulary the datalist already offers (protected tags,
// this entity type's genre-specific seeds, AND every tag already used on
// another entity of this type — listTagVocabulary's own existing
// "own tags excluded" rule means an entity never sees a tag it already
// has in either control) — a datalist's own browser-native affordance
// (type to filter, or click the arrow on desktop) stays for typing a
// brand-new custom tag; the <select> is the reliable, always-fully-
// visible-on-click alternative for picking a KNOWN one, since datalist
// support/behavior is inconsistent across browsers and especially mobile.
// Protected tags (isProtectedEntityTag, below) get a 🔒 prefix in the
// dropdown's own display label only — the committed value (shell.js's
// data-entity-tag-select handler) is always the clean tag text.
function tagEditorHead(doc, e, ui) {
  const expanded = !((ui.collapsedEntityTags || new Set()).has(e.id));
  const vocab = listTagVocabulary(doc, e.type, e.id);
  const selectOptions = vocab.map((t) => `<option value="${esc(t)}">${isProtectedEntityTag(t) ? '🔒 ' : ''}${esc(t)}</option>`).join('');
  return `
    <div class="tag-editor-head">
      <button type="button" class="field-label-static tag-editor-toggle" data-entity-tags-toggle="${esc(e.id)}" title="${expanded ? 'Hide' : 'Show'} tags">${expanded ? uiIcon('chevron-down') : uiIcon('chevron-right')} Tags</button>
      <span class="tag-editor-add-row">
        <select class="tag-editor-select" data-entity-tag-select="${esc(e.id)}" title="Pick a protected or suggested tag">
          <option value="" selected disabled>+ Add tag…</option>
          ${selectOptions}
        </select>
        <input class="doc-tag-input" data-entity-tag-input list="entity-tag-list" placeholder="or type a custom tag…">
        <datalist id="entity-tag-list">${vocab.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
      </span>
    </div>`;
}
// Direct follow-up request: "for tags that are protected, like character,
// add a lock icon and prompt user if it is removed from the entity" —
// mechanically special tags this app's own domain logic keys off of by
// exact string (party.js's #character, similar to #vehicle/#starship
// elsewhere), where removing it has a real consequence beyond just
// dropping a label. Case-insensitive, matching every other tag comparison
// in this app. A LATER direct follow-up ("When creating a new encounter as
// a conflict entity, add the type of encounter as a non-editable,
// protected tag") extended this to every Hexcrawl Encounter label too
// (Monster Lair, Bandits / Raiders, ...) — checked dynamically against
// HEXCRAWL_THREAT_ICONS rather than duplicated into the fixed list, so a
// future catalog addition is automatically protected too. Exported so
// shell.js's tag-remove handler can gate its own confirm the same way.
// 'world' (direct follow-up request) is the newest addition — same
// "removing it has a real consequence" rationale: it's what shows a
// Location's World Profile (UWP)/World Demographics cards at all (see
// isLocationWorldTagged below), not just a descriptive flavor tag.
const PROTECTED_ENTITY_TAGS = ['character', 'world'];
export function isProtectedEntityTag(tag) {
  const clean = String(tag || '').toLowerCase();
  if (PROTECTED_ENTITY_TAGS.includes(clean)) return true;
  return HEXCRAWL_THREAT_ICONS.some((i) => i.label.toLowerCase() === clean);
}

function tagEditorList(doc, e, ui) {
  const expanded = !((ui.collapsedEntityTags || new Set()).has(e.id));
  if (!expanded) return '';
  const tags = e.tags || [];
  const chips = tags.map((t) => {
    const protectedTag = isProtectedEntityTag(t);
    return `
    <span class="tag-chip ${protectedTag ? 'tag-chip-protected' : ''}">
      ${protectedTag ? `<span class="tag-chip-lock" title="Protected — removing this asks first">${uiIcon('lock')}</span>` : ''}
      <button type="button" class="tag-chip-jump" data-entity-tag-jump="${esc(t)}" title="Filter Entities by #${esc(t)}">${esc(t)}</button>
      <button class="icon-btn" data-entity-tag-remove="${esc(t)}" title="Remove tag">${uiIcon('x')}</button>
    </span>`;
  }).join('');
  return `<div class="tag-chips">${chips || '<span class="dim small">None yet.</span>'}</div>`;
}

// An entity's statblocks are an ARRAY of groups (entity.statblocks) — several
// can coexist (e.g. both a Starforged and a 5PFH character sheet), each
// rendered as its own row, sorted per sortStatblockGroups (Settings' system
// registration order). Adding a group is additive (statblockAddChoices);
// removing one is a single explicit action per group — there is no
// "toggle/switch" that replaces one group's data with another's.
//
// "+ Field"/"+ Track" (one picker per existing group, so the GM chooses
// which group to extend) and the whole Enhancements section now live here
// too, consolidated under this one gear-icon toggle (direct request) —
// previously +Field/+Track sat always-visible under every single group
// card, and Enhancements was its own always-visible section regardless of
// this toggle's state; both are secondary/setup actions a GM reaches for
// far less often than just reading or rolling a field, so they're tucked
// behind "Add a Statblock or Attribute" (collapsed by default,
// ui.statblockAddOpen) alongside the existing "add a whole new statblock
// group" chips, instead of competing for attention with the fields
// themselves.
// Every active statblock card (character sheets, Bestiary, vehicle, gear),
// right under the thumbnail, as one list in display order: ranked by kind
// until the GM reorders with ▲/▼, then as stored (sortStatblockGroups,
// statblocksManualOrder). Archived groups (the Bestiary <-> Character
// swap) are left out here and listed by inactiveStatblocksHtml.
function characterSheetSectionHtml(e, doc, ui = {}, opts = {}) {
  const sorted = sortStatblockGroups(e.statblocks || [], doc.settings, e.statblocksManualOrder);
  return sorted.filter(({ group }) => !group.archived)
    .map(({ group, index }) => statblockGroupBlock(e, group, index, doc, ui, opts)).join('');
}

// Statblocks kept but inactive (archived) by the Bestiary <-> Character
// swap (ensureAutoStatblock): an edited Bestiary on an NPC that became a
// Character, or a Character Sheet on one that stopped being one. Listed
// here rather than hidden, each with the usual remove control, so every
// statblock an entity holds is visible and removable.
function inactiveStatblocksHtml(e, doc) {
  const sorted = sortStatblockGroups(e.statblocks || [], doc.settings, e.statblocksManualOrder).filter(({ group }) => group.archived);
  if (!sorted.length) return '';
  const rows = sorted.map(({ group, index }) => {
    const why = group.kind === 'character'
      ? 'Kept from when this was a Party Character — re-add the character tag to use it again.'
      : 'Kept from before this NPC became a Character, because it has your edits. A Character doesn\'t use a ' + bestiaryTerm(doc.settings.genrePack) + ' statblock.';
    return '<div class="statblock-inactive-row"><span><b>' + statblockGroupLabel(group, doc) + '</b> <span class="chip sm">inactive</span><br><span class="dim small">' + esc(why) + '</span></span>'
      + '<button class="icon-btn" data-statblock-remove-group="' + index + `" title="Remove this statblock">${uiIcon('trash-2')}</button></div>`;
  }).join('');
  return '<div class="statblock-inactive"><h4 class="dim small">Inactive statblocks</h4>' + rows + '</div>';
}

// The "+Field"/"+Track" (one picker per existing group), "+ Add a whole
// new statblock group" chips, and Enhancements — direct follow-up request
// moved these out from directly under the statblock cards (which moved up
// near the thumbnail — see characterSheetSectionHtml above) and into
// the Configuration section (entityConfigurationSectionHtml, below)
// alongside Type/Tags, consolidated under ONE collapsed-by-default header
// instead of two.
function statblockAddControlsHtml(e, doc, ui = {}) {
  const groups = e.statblocks || [];
  const sorted = sortStatblockGroups(groups, doc.settings, e.statblocksManualOrder);
  const addChoices = statblockAddChoices(e, groups, doc);
  // Direct follow-up request (Bestiary/Character swap): an archived group
  // isn't shown as a card at all (characterSheetSectionHtml/
  // characterSheetSectionHtml's own !archived filters) — offering to add
  // a Field/Track to it here, where the GM can't even see its current
  // fields, would be confusing.
  const fieldAddRows = sorted.filter(({ group }) => !group.archived).map(({ group, index }) => `
    <div class="statblock-add-row">
      <span class="dim small">${statblockGroupLabel(group, doc)}</span>
      <button class="chip" data-statblock-add-field="${index}">${uiIcon('plus')} Field</button>
      <button class="chip" data-statblock-add-track-field="${index}">${uiIcon('plus')} Track</button>
    </div>`).join('');
  const enhancements = enhancementsSection(e, ui);
  const open = !!ui.statblockAddOpen;
  if (!(addChoices || fieldAddRows || enhancements)) return '';
  return `<div class="statblock-add-toggle-row">
      <button class="icon-btn" data-statblock-add-toggle title="${open ? 'Hide statblock options' : 'Add a Statblock or Attribute'}">${uiIcon('settings')}</button>
      <span class="dim small">Add a Statblock or Attribute</span>
    </div>
    ${open ? `${fieldAddRows}${addChoices}${enhancements}` : ''}`;
}

// Shared by statblockGroupBlock/characterSheetGroupBlock's own headers AND
// the consolidated "+ Field"/"+ Track" picker under Add a Statblock or
// Attribute (statblockSection, below) — one label-computing place instead
// of three copies drifting apart.
function statblockGroupLabel(group, doc) {
  if (group.kind === 'character') return `Character Sheet · ${esc(findRuleset(group.ruleset).label)}`;
  if (group.kind === 'vehicle') return 'Vehicle Statblock';
  if (group.kind === 'gear') return `Gear Stats · ${esc(findGearTemplate(group.ruleset).label)}`;
  // Bestiary (or LifeForm, genre-dependent — see bestiaryTerm) is a subtype
  // of NPC (like Character) internally (group.kind stays the literal string
  // 'npc' — statblocks.js/this file's own presentTemplates check rely on
  // that exact value) but reads oddly labeled "(NPC)" to a GM looking at a
  // monster's stat block — direct follow-up request changed the DISPLAYED
  // suffix to "(Creature)", then (another direct follow-up, matching
  // entityTypeLabel's own Fantasy-genre "Bestiary" entity-type rename) to
  // "(Bestiary)". Only appended when it would say something the term
  // itself doesn't already — bestiaryTerm returns literally "Bestiary" for
  // the Fantasy/D&D 5e genre packs, so appending "(Bestiary)" there too
  // would read as "Bestiary (Bestiary)"; Sci-Fi/Cyberpunk's own "LifeForm"
  // term still gets the qualifier, since "LifeForm (Bestiary)" says
  // something new.
  const term = bestiaryTerm(doc.settings.genrePack);
  const suffix = term === 'Bestiary' ? '' : ' (Bestiary)';
  return `${term}${suffix} · ${esc(templateLabel(group.templateId, doc.settings))}`;
}

function statblockGroupBlock(e, group, gi, doc, ui = {}, opts = {}) {
  if (group.kind === 'character') return characterSheetGroupBlock(e, group, gi, doc, ui, opts);
  if (group.templateId === 'fiveleagues-lifeform') return fiveLeaguesEnemyStatblockHtml(e, group, gi, doc, ui, opts);
  const key = `${e.id}::${gi}`;
  // Direct follow-up request: "Default the character sheet section to be
  // open, but all other sections to be collapsed when the entity record is
  // opened" — collapsed BY DEFAULT now (inverted from the open-by-default
  // this used to share with characterSheetGroupBlock's own identical
  // formula just below); membership in the SAME ui.collapsedStatblockGroups
  // Set/toggle mechanism now reads as "explicitly expanded" for a
  // Bestiary/Vehicle/Gear group instead of "explicitly collapsed" —
  // data-statblock-group-toggle's click handler (shell.js) is a plain
  // has/delete/add toggle either way, so this flip needs no handler change.
  const only = isOnlyStatblock(e, group);
  const collapsed = !only && !(ui.collapsedStatblockGroups && ui.collapsedStatblockGroups.has(key));
  // Direct follow-up request: "the 'LifeForm (NPC) · Starforged' statblock
  // should put the editable stat field pill on the top row like other
  // statblocks" — attribute-kind fields (a Bestiary template's rollable
  // modifiers, e.g. Combat/Danger) get their own compact top row, same
  // split characterSheetGroupBlock uses. Split on f.attribute directly (not
  // f.group === 'stat', characterSheetGroupBlock's own split key) since
  // that field-level marker is a character-sheet-template-only concept —
  // a Bestiary field never carries it — while f.attribute is universal
  // (statblockFieldRow's own dispatch key). Direct follow-up request ("all
  // statblocks should be viewable at one time within the panel"): every
  // remaining field (track or plain text) is ALSO rendered compact now,
  // wrapped in the same .character-sheet-resources flex-wrap row the stats
  // row uses — content-sized pills (attrRow/trackRow/textRow's own compact
  // CSS) packed side by side instead of one full-width row per field. Still
  // fully editable either way — opts.compact only changes CSS sizing, never
  // removes the live input.
  const indexed = group.fields.map((f, fi) => ({ f, fi }));
  const stats = indexed.filter(({ f }) => f.attribute);
  // Direct follow-up request: "make Armor/Notes and Special fields share
  // the width of the row 50/50" — the Planetfall Lifeform template's own
  // two free-text fields (statblockTemplates.js) get a dedicated half-and-
  // half row instead of flowing as auto-width pills alongside Toughness in
  // the general .character-sheet-resources wrap; only when BOTH are
  // actually present (a GM who's removed one via Settings' template
  // editor falls back to the normal flow rather than a single lonely
  // half-width box).
  const HALF_ROW_KEYS = ['Armor / Notes', 'Special'];
  const halfRowFields = indexed.filter(({ f }) => !f.attribute && HALF_ROW_KEYS.includes(f.key));
  const usesHalfRow = halfRowFields.length === HALF_ROW_KEYS.length;
  const rest = indexed.filter(({ f }) => !f.attribute && !(usesHalfRow && HALF_ROW_KEYS.includes(f.key)));
  return `<div class="statblock-block">
    <div class="statblock-head">
      ${only ? '' : statblockCollapseToggleHtml(key, collapsed)}
      <h4>${statblockGroupLabel(group, doc)}</h4>
      ${canMoveStatblock(e) ? statblockMoveButtonsHtml(gi) : ''}
      ${only ? '' : statblockRemoveButtonHtml(gi)}
    </div>
    ${collapsed ? '' : `
    ${stats.length ? `<div class="character-sheet-stats">${stats.map(({ f, fi }) => statblockFieldRow(f, gi, fi, { ...opts, compact: true })).join('')}</div>` : ''}
    ${rest.length ? `<div class="character-sheet-resources">${rest.map(({ f, fi }) => statblockFieldRow(f, gi, fi, { ...opts, compact: true })).join('')}</div>` : ''}
    ${usesHalfRow ? `<div class="statblock-half-row">${halfRowFields.map(({ f, fi }) => statblockFieldRow(f, gi, fi, { ...opts, compact: true })).join('')}</div>` : ''}`}
  </div>`;
}

// Direct follow-up request: "update the bestiary 5lfb statblock to
// rename 'combat skill' to 'combat' and 'toughness' to 'tough' and
// convert to same '+1' format as 'tough' on character sheet for 5lfb,
// and format 'damage' use a '+0/+0' format... those fields must be
// narrow to fit on one row in this sequence: Speed, Combat, Damage,
// Tough, and Armor. The[n] show Num as a number field with the +/-
// format followed by the 'Ranged' field the width of the rest of the
// panel. Below that, include the Traits or Aber[r]ant [Aberration]
// Traits as separate lines where the title is in bold just like in the
// rulebook... With each trait, make it a tooltip link to show the
// definition of the trait. Put the description in the Overview field.
// If the entity is an 'Aber[r]ation' put a small subtitle under the name
// stating 'Aberration' and only then include the MP and Reward Rating
// fields." A bespoke renderer for the 'fiveleagues-lifeform' Bestiary
// template specifically (statblockGroupBlock's own dispatch above),
// rather than extending the generic one — this template's own real-
// rulebook column layout (p.152) doesn't fit the generic attribute-row/
// resource-row split at all.
//
// Every field below is looked up BY NAME via statblockFieldByKey, trying
// the new short key first and falling back to the original long one —
// this app's ~121-entity core/Compendium Bestiary content packs (already
// imported into real campaigns) were built under the ORIGINAL key names
// ('Combat Skill', 'Toughness', 'Num.') and are never retroactively
// renamed (this app's own "migration never drops data" rule, and
// renaming a template never touches an already-created entity's own
// field array anyway) — both old and newly-created entities render
// identically here. The single-number pills (Tough/Num) read/write the
// field's raw `value` directly through the SAME generic attribute-value
// setter attrRow already uses (data-statblock-attr-val), regardless of
// whether that field's own stored `kind` happens to be 'attribute' (new)
// or 'track'/'text' (old) — this bespoke view never delegates to
// attrRow/trackRow/textRow's own kind-dispatch, so the stored kind simply
// doesn't matter to it.
function statblockFieldByKey(group, ...keys) {
  const fields = group.fields || [];
  for (const key of keys) {
    const idx = fields.findIndex((f) => String(f.key || '').toLowerCase() === key.toLowerCase());
    if (idx !== -1) return { f: fields[idx], fi: idx };
  }
  return null;
}

// True once the entity has ANY 'fiveleagues-lifeform' Bestiary group
// whose MP field has a non-zero max — the real rulebook's own Aberration
// Table entries are exactly the subset of this template that was ever
// given a real Monster Points pool at all (p.182-186); an ordinary Enemy
// Table creature's MP field stays at its template default (max: 0). No
// separate "is this an Aberration" tag/flag needed — this is already a
// stable, content-driven signal that works for every already-imported
// entity without any migration.
function isFiveLeaguesAberrationEntity(e) {
  const groups = (e && e.statblocks) || [];
  return groups.some((g) => {
    if (g.templateId !== 'fiveleagues-lifeform') return false;
    const mp = statblockFieldByKey(g, 'MP');
    return !!(mp && Number(mp.f.max) > 0);
  });
}

// A plain signed-number pill (e.g. "+3"), independent of the field's own
// stored `kind` — see this section's own doc comment above.
function fiveLeaguesEnemySignedPillHtml(label, found, gi, opts) {
  if (!found) return '';
  const { f, fi } = found;
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  const value = Number(f.value) || 0;
  return `<div class="statblock-row attr-row attr-row-compact">
    <span class="statblock-key" title="Not rollable">${esc(label)}</span>
    <input type="text" inputmode="numeric" class="attr-val-input" data-statblock-attr-val="${key}" value="${esc(formatAttrValue(value, 'sign'))}" aria-label="${esc(label)} value">
  </div>`;
}

// Direct follow-up request: "format 'damage' use a '+0/+0' format using
// two numbers with appended '+' and '/' separator to look the same as
// the handbook" — two small number inputs (Overcome Armor / Overcome
// Toughness, p.43) that combine into that exact real string on edit
// (shell.js's own data-fiveleagues-enemy-damage-part change handler),
// written back through the plain generic value setter every text field
// already uses (data-statblock-val) — the field itself stays `kind:
// 'text'` in storage the whole time, same free-text shape a Weapon row's
// own `damage` column already uses, just edited through two separate
// boxes instead of one.
function fiveLeaguesEnemyDamagePillHtml(found, gi, opts) {
  if (!found) return '';
  const { f, fi } = found;
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  const { overcomeArmor, overcomeToughness } = parseFiveLeaguesWeaponDamage(f.value);
  return `<div class="statblock-row attr-row attr-row-compact fiveleagues-enemy-damage">
    <span class="statblock-key">Damage</span>
    <span class="fiveleagues-enemy-damage-inputs" data-fiveleagues-enemy-damage-key="${key}">
      <input type="number" class="attr-val-input" data-fiveleagues-enemy-damage-part="armor" value="${overcomeArmor}" title="Overcome Armor" aria-label="Damage, Overcome Armor">
      <span class="fiveleagues-enemy-damage-sep">/</span>
      <input type="number" class="attr-val-input" data-fiveleagues-enemy-damage-part="toughness" value="${overcomeToughness}" title="Overcome Toughness" aria-label="Damage, Overcome Toughness">
    </span>
  </div>`;
}

// A full-width free-text field (Ranged) — same markup/binding as
// textRow's own non-compact shape, just inlined here since this bespoke
// layout needs it to flex-grow alongside the narrow Num pill on the same
// row rather than stack as its own full block.
function fiveLeaguesEnemyWideTextFieldHtml(label, found, gi, opts) {
  if (!found) return '';
  const { f, fi } = found;
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  return `<div class="statblock-row text-row fiveleagues-enemy-wide-field">
    <span class="statblock-key">${esc(label)}</span>
    <input class="statblock-val" data-statblock-val="${key}" value="${esc(f.value)}" placeholder="${esc(label)}">
  </div>`;
}

function fiveLeaguesEnemyStatblockHtml(e, group, gi, doc, ui = {}, opts = {}) {
  const key = `${e.id}::${gi}`;
  const only = isOnlyStatblock(e, group);
  const collapsed = !only && !(ui.collapsedStatblockGroups && ui.collapsedStatblockGroups.has(key));
  const speed = statblockFieldByKey(group, 'Speed');
  const combat = statblockFieldByKey(group, 'Combat', 'Combat Skill');
  const damage = statblockFieldByKey(group, 'Damage');
  const tough = statblockFieldByKey(group, 'Tough', 'Toughness');
  const armor = statblockFieldByKey(group, 'Armor');
  const num = statblockFieldByKey(group, 'Num', 'Num.');
  const ranged = statblockFieldByKey(group, 'Ranged');
  const mp = statblockFieldByKey(group, 'MP');
  const rewardRating = statblockFieldByKey(group, 'Reward Rating');
  const traits = statblockFieldByKey(group, 'Traits');
  const isAberration = !!(mp && Number(mp.f.max) > 0);
  // Direct follow-up request: "include the Traits or Aberrant [Aberration]
  // Traits as separate lines where the title is in bold just like in the
  // rulebook... make it a tooltip link to show the definition of the
  // trait" — the field itself stays one free-text, comma-separated
  // string to type into (matching the book's own "Traits: X, Y, Z" stat-
  // block convention), rendered as a read-only preview of bold-titled
  // lines below the input; findFiveLeaguesEnemyTrait searches BOTH the
  // Universal Enemy Traits and Aberration Traits catalogs together, so
  // nothing here needs to branch on isAberration — an unrecognized name
  // (a homebrew trait, a typo, a Compendium-only one this app doesn't
  // catalog) still renders as a plain bold line with no tooltip.
  const traitNames = traits ? String(traits.f.value || '').split(',').map((s) => s.trim()).filter(Boolean) : [];
  const traitsListHtml = traitNames.length ? `<div class="fiveleagues-enemy-traits-list">
    ${traitNames.map((name) => {
      const def = findFiveLeaguesEnemyTrait(name);
      return `<p class="fiveleagues-enemy-trait-line"><b class="fiveleagues-enemy-trait-name" ${def ? `title="${esc(def.text)}"` : ''}>${esc(name)}</b></p>`;
    }).join('')}
  </div>` : '';
  return `<div class="statblock-block fiveleagues-enemy-block">
    <div class="statblock-head">
      ${only ? '' : statblockCollapseToggleHtml(key, collapsed)}
      <h4>${statblockGroupLabel(group, doc)}</h4>
      ${canMoveStatblock(e) ? statblockMoveButtonsHtml(gi) : ''}
      ${only ? '' : statblockRemoveButtonHtml(gi)}
    </div>
    ${collapsed ? '' : `
    <div class="character-sheet-stats">
      ${fiveLeaguesEnemyAttrPillHtml(speed, gi, opts)}
      ${fiveLeaguesEnemySignedPillHtml('Combat', combat, gi, opts)}
      ${fiveLeaguesEnemyDamagePillHtml(damage, gi, opts)}
      ${fiveLeaguesEnemySignedPillHtml('Tough', tough, gi, opts)}
      ${fiveLeaguesEnemyAttrPillHtml(armor, gi, opts)}
    </div>
    <div class="fiveleagues-enemy-num-ranged-row">
      ${fiveLeaguesEnemySignedPillHtml('Num', num, gi, opts)}
      ${fiveLeaguesEnemyWideTextFieldHtml('Ranged', ranged, gi, opts)}
    </div>
    ${isAberration ? `<div class="character-sheet-resources fiveleagues-enemy-aberration-stats">
      ${mp ? statblockFieldRow(mp.f, gi, mp.fi, { ...opts, compact: true }) : ''}
      ${rewardRating ? statblockFieldRow(rewardRating.f, gi, rewardRating.fi, { ...opts, compact: true }) : ''}
    </div>` : ''}
    <div class="fiveleagues-enemy-traits">
      <label class="field-label">Traits
        ${traits ? `<input class="statblock-val" data-statblock-val="${opts.entityId ? `${opts.entityId}::` : ''}${gi}::${traits.fi}" value="${esc(traits.f.value)}" placeholder="Comma-separated, e.g. Undead, Counter Attack">` : ''}
      </label>
      ${traitsListHtml}
    </div>`}
  </div>`;
}
// Calls the SAME attrRow() the Character Sheet's own compact stat row
// uses, directly — Speed/Armor/MP are already `kind:'attribute'` in both
// old and new data (this template's own 'Speed'/'Armor' keys were never
// renamed), so there's no reason to duplicate that rendering here; a
// thin null-guard wrapper since a GM-customized template (Settings) could
// have removed one of these fields entirely.
function fiveLeaguesEnemyAttrPillHtml(found, gi, opts) {
  if (!found) return '';
  return attrRow(found.f, gi, found.fi, { ...opts, compact: true });
}

function templateLabel(templateId, settings) {
  const found = listTemplates(settings).find((t) => t.id === templateId);
  return found ? found.label : templateId;
}

// The "+ Add" row at the bottom of the statblocks section — offers whatever
// character-sheet rulesets / Bestiary templates / vehicle stats aren't
// already present as a group, so adding one is always additive, never a
// replace/toggle. Character Sheet and Bestiary are both NPC subtypes (an
// NPC either plays as a full PC-style character or as a Bestiary creature —
// or both at once); Vehicle Stats is an Asset subtype. Lifeform (direct
// follow-up request adding it as a peer entity type) gets the exact same
// options an NPC does — structurally it's a creature/beast, same shape a
// Bestiary template already covers, just not filed under "Non-Player
// Character." Other entity types (Faction, Location, Lore, Conflict) get
// no statblock options — they aren't statblocked concepts.
function statblockAddChoices(e, groups, doc) {
  const isNpcLike = e.type === 'npc' || e.type === 'lifeform';
  if (!isNpcLike && e.type !== 'asset' && e.type !== 'item') return '';
  const presentRulesets = new Set(groups.filter((g) => g.kind === 'character').map((g) => g.ruleset));
  const presentTemplates = new Set(groups.filter((g) => g.kind === 'npc').map((g) => g.templateId));
  const presentGearSystems = new Set(groups.filter((g) => g.kind === 'gear').map((g) => g.ruleset));
  const hasVehicle = groups.some((g) => g.kind === 'vehicle');

  const charChips = isNpcLike ? RULESETS.filter((r) => !presentRulesets.has(r.id))
    .map((r) => `<button class="chip" data-statblock-add="character" data-statblock-ruleset="${esc(r.id)}">${uiIcon('plus')} Character Sheet (${esc(r.label)})</button>`).join('') : '';
  const bestiaryChips = isNpcLike ? listTemplates(doc.settings).filter((t) => t.id !== 'vehicle' && !presentTemplates.has(t.id))
    .map((t) => `<button class="chip" data-statblock-add="npc" data-statblock-template="${esc(t.id)}">${uiIcon('plus')} ${bestiaryTerm(doc.settings.genrePack)}: ${esc(t.label)}</button>`).join('') : '';
  const vehicleChip = e.type === 'asset' && !hasVehicle ? `<button class="chip" data-statblock-add="vehicle">${uiIcon('plus')} Vehicle Stats</button>` : '';
  // Gear groups (ADR 0012, Item entities) are discriminated by ruleset like
  // Character sheets — offer whichever systems aren't already present, so
  // an item can carry Starforged AND 5PFH AND Traveller stats at once.
  const gearChips = e.type === 'item' ? GEAR_TEMPLATE_SYSTEMS.filter((id) => !presentGearSystems.has(id))
    .map((id) => `<button class="chip" data-statblock-add="gear" data-statblock-ruleset="${esc(id)}">${uiIcon('plus')} Gear Stats (${esc(findGearTemplate(id).label)})</button>`).join('') : '';

  const any = charChips || bestiaryChips || vehicleChip || gearChips;
  if (!any) return '';
  return `<div class="statblock-add-choices" style="margin-top: var(--sp-2);">${charChips}${bestiaryChips}${vehicleChip}${gearChips}</div>`;
}

// A character sheet groups the same field engine every other statblock uses
// into two sections — core stats up top (single-number +/- spinners,
// Starforged/5PFH-style) and resource meters below (Health, Spirit,
// Supply, ...) — purely a rendering split; stats are attribute fields,
// resources are track fields, both rollable the same way (double-click the
// value). Both rows render every field compact (direct follow-up request —
// "all statblocks should be viewable at one time within the panel"): a
// content-sized pill per field, wrapped so the whole sheet packs into view
// without a full-width row per field forcing a long scroll.
function characterSheetGroupBlock(e, group, gi, doc, ui = {}, opts = {}) {
  const key = `${e.id}::${gi}`;
  // Open by default (unlike the generic statblockGroupBlock's own,
  // now-inverted formula just above) — direct follow-up request: "Default
  // the character sheet section to be open, but all other sections to be
  // collapsed."
  const only = isOnlyStatblock(e, group);
  const collapsed = !only && !!(ui.collapsedStatblockGroups && ui.collapsedStatblockGroups.has(key));
  // Two linked direct follow-up requests: (1) "Remove the up/down arrows
  // for the character sheet if there is just one character sheet" —
  // reordering is only meaningful when there's a second VISIBLE Character
  // Sheet group to swap places with (an entity carrying two rulesets'
  // sheets at once, per CLAUDE.md's own documented case). (2) "Do not show
  // the name of the character sheet if the only character sheet" — the
  // "Character Sheet · {ruleset}" heading is only useful for telling
  // several of them apart; with just one, the Statblocks section's own
  // surrounding label already says what this card is. Both gated on the
  // SAME count, computed fresh off e.statblocks itself rather than
  // threaded through opts, so it can't drift out of sync with whatever
  // characterSheetSectionHtml actually renders.
  const characterSheetCount = (e.statblocks || []).filter((g) => g.kind === 'character' && !g.archived).length;
  const ruleset = findRuleset(group.ruleset);
  // Five Leagues: the Armor stat shows "melee/ranged" when a shield makes
  // the ranged rating differ (attrRow).
  const rangedArmor = group.ruleset === 'fiveleagues' ? fiveLeaguesArmorRating(e, { ranged: true }) : null;
  const indexed = group.fields.map((f, fi) => ({ f, fi }));
  // D&D 5e-style (direct request) — group.sections (set by makeStatblock
  // when the ruleset's own characterTemplate declares `sections`, see
  // data/rulesets.js) renders each as its own labeled, collapsible block
  // via the same partySectionHeaderHtml/isPartySectionCollapsed mechanism
  // the Campaign/Party panels and entity-editor sections already use —
  // real named groupings (Ability Scores/Saves/Skills/Combat/...) instead
  // of the old binary stat/resource split below, which every OTHER
  // ruleset (Starforged/5PFH/Traveller — no `sections` on their own
  // templates) still uses completely unchanged.
  const bodyHtml = Array.isArray(group.sections)
    ? group.sections.map((sec) => {
        const fields = indexed.filter(({ f }) => f.section === sec.id);
        if (!fields.length) return '';
        const sectionKey = `entityStatblockSection:${e.id}:${gi}:${sec.id}`;
        const sectionCollapsed = isPartySectionCollapsed(ui, sectionKey, false);
        return `
          ${partySectionHeaderHtml(sectionKey, sec.label, sectionCollapsed)}
          ${sectionCollapsed ? '' : `<div class="character-sheet-resources">${fields.map(({ f, fi }) => statblockFieldRow(f, gi, fi, { ...opts, compact: true, ruleset: group.ruleset, rangedArmor })).join('')}</div>`}`;
      }).join('') + (group.ruleset === 'dnd5e' ? characterSheetAttacksHtml(group, gi) : '')
    : (() => {
        const stats = indexed.filter(({ f }) => f.group === 'stat');
        const resources = indexed.filter(({ f }) => f.group !== 'stat');
        return `
          ${stats.length ? `<div class="character-sheet-stats">${stats.map(({ f, fi }) => statblockFieldRow(f, gi, fi, { ...opts, compact: true, ruleset: group.ruleset, rangedArmor })).join('')}</div>` : ''}
          ${resources.length ? `<div class="character-sheet-resources">${resources.map(({ f, fi }) => statblockFieldRow(f, gi, fi, { ...opts, compact: true, ruleset: group.ruleset, rangedArmor })).join('')}</div>` : ''}
          ${['5pfh', 'fiveleagues'].includes(group.ruleset) ? characterSheetWeaponsAndGearHtml(group, gi, doc, ui) : ''}
          ${group.ruleset === 'fiveleagues' ? fiveLeaguesCharacterSheetExtrasHtml(e, group, gi, doc, ui) : ''}`;
      })();
  // D&D 5e PDF character-sheet import (direct request, phase 4) — only
  // offered on a dnd5e Character Sheet group; a real file input hidden
  // behind a plain button label, same "label wraps a hidden file input"
  // pattern every other file-upload control in this app already uses
  // (e.g. Settings' own "Import Campaign JSON").
  const pdfImportBtn = group.ruleset === 'dnd5e'
    ? `<label class="btn ghost sm file-btn" title="Import a D&D Beyond character sheet PDF export">Import from PDF<input type="file" accept=".pdf,application/pdf" data-dnd5e-import-pdf="${gi}" hidden></label>`
    : '';
  // A lone sheet with no PDF import has nothing left in its header at all.
  const headHtml = only && !pdfImportBtn && !canMoveStatblock(e) ? '' : `<div class="statblock-head">
      ${only ? '' : statblockCollapseToggleHtml(key, collapsed)}
      ${characterSheetCount > 1 ? `<h4>Character Sheet · ${esc(ruleset.label)}</h4>` : ''}
      ${pdfImportBtn}
      ${canMoveStatblock(e) ? statblockMoveButtonsHtml(gi) : ''}
      ${only ? '' : statblockRemoveButtonHtml(gi)}
    </div>`;
  return `<div class="statblock-block character-sheet" data-statblock-group="${gi}">
    ${headHtml}
    ${collapsed ? '' : bodyHtml}
  </div>`;
}

// Collapse, reorder and delete exist to choose between game systems' stats on
// one entity, so with only one Character Sheet/Bestiary group there's nothing
// to choose: it has none of them and is always open, on every template. Gear
// and Vehicle groups are managed items, not a system's stats — they keep all
// their controls and don't count towards this. Nor do inactive (archived)
// groups, which are listed separately with their own remove button.
function isEntityStatblock(g) {
  return g.kind !== 'gear' && g.kind !== 'vehicle';
}

// ▲/▼ show on every statblock card while there is more than one card to
// order (any kind: character sheet, Bestiary, vehicle, gear).
function canMoveStatblock(e) {
  return (e.statblocks || []).filter((g) => !g.archived).length > 1;
}

function isOnlyStatblock(e, group) {
  if (!isEntityStatblock(group)) return false;
  return (e.statblocks || []).filter((g) => isEntityStatblock(g) && !g.archived).length <= 1;
}

function statblockCollapseToggleHtml(key, collapsed) {
  return `<button class="icon-btn statblock-collapse-toggle" data-statblock-group-toggle="${key}" title="${collapsed ? 'Expand' : 'Collapse'}">${collapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')}</button>`;
}

function statblockRemoveButtonHtml(gi) {
  return `<button class="icon-btn" data-statblock-remove-group="${gi}" title="Remove this statblock">${uiIcon('trash-2')}</button>`;
}

// Direct follow-up request: "Add an up & down arrow to the left of the
// delete icon for each statblock so it can be reordered" — shared by both
// statblockGroupBlock and characterSheetGroupBlock's own headers, same
// "one place instead of two copies drifting apart" posture as
// statblockGroupLabel just above. data-statblock-move-group carries
// "gi::direction"; moveEntityStatblockGroup (shell.js/domain/entities.js)
// is a bounds-checked no-op past either end of the array, so no disabled
// state is needed here — clicking past an end simply does nothing.
function statblockMoveButtonsHtml(gi) {
  return `<span class="statblock-move-buttons">
    <button class="icon-btn" data-statblock-move-group="${gi}::up" title="Move up">${uiIcon('chevron-up')}</button>
    <button class="icon-btn" data-statblock-move-group="${gi}::down" title="Move down">${uiIcon('chevron-down')}</button>
  </span>`;
}

// D&D 5e's own Attacks table (direct request) — same real-<table> pattern
// as 5PFH's characterSheetWeaponsAndGearHtml just above, addressed by
// plain array index (attackIndex), just its own column set (Name/Hit/
// Damage/Notes rather than Weapon/Range/Shots/Damage/Traits).
function characterSheetAttacksHtml(group, gi) {
  const attacks = group.attacks || [];
  const attackRows = attacks.map((a, ai) => `
    <tr>
      <td><input type="text" data-statblock-attack-field="${gi}::${ai}::name" value="${esc(a.name)}" placeholder="Attack"></td>
      <td><input type="text" data-statblock-attack-field="${gi}::${ai}::hit" value="${esc(a.hit)}" placeholder="+5"></td>
      <td><input type="text" data-statblock-attack-field="${gi}::${ai}::damage" value="${esc(a.damage)}" placeholder="1d8+3 Slashing"></td>
      <td><input type="text" data-statblock-attack-field="${gi}::${ai}::notes" value="${esc(a.notes)}" placeholder="Notes"></td>
      <td class="statblock-weapon-remove-cell"><button type="button" class="icon-btn statblock-weapon-remove-btn" data-statblock-attack-remove="${gi}::${ai}" title="Remove attack">${uiIcon('trash-2')}</button></td>
    </tr>`).join('');
  return `
    <div class="statblock-weapons">
      <h4>Attacks</h4>
      <table class="statblock-weapon-table">
        <thead><tr><th class="statblock-weapon-col-name">Attack</th><th>Hit</th><th>Damage/Type</th><th class="statblock-weapon-col-traits">Notes</th><th></th></tr></thead>
        <tbody>${attackRows}</tbody>
      </table>
      <button type="button" class="btn ghost sm" data-statblock-attack-add="${gi}">${uiIcon('plus')} Attack</button>
    </div>`;
}

// Weapon table + Gear (design/adr/rules-profiles-multi-campaign.md, direct
// follow-up request) — 5PFH and Five Leagues character sheets only
// (ruleset gate in the caller above; Five Leagues' own sheet has the same
// Weapon/Gear shape, p.15/Deep Below Warband Sheet, and reuses this Gear
// field for its free-text Skills list too — see rulesets.js's own note),
// matching the Core rulebook's own character sheet layout (Weapon/Range/
// Shots/Damage/Traits columns, a Gear line below). 5PFH keeps the original
// single-row <table> (same pattern Trade's .trade-market-table already
// uses for editable tabular data — <input>s inside <td>s). Five Leagues has
// two extra columns (Catalog quick-fill, Location) that left no room for
// readable headers in that same single row, so it gets its own two-row-
// per-weapon card layout instead (direct follow-up request: "use two rows
// where Weapon name is wide enough... Move traits and location and the
// delete icon to a second row"). Both addressed by plain array index
// (weaponIndex), not a generated id, same convention statblock fields
// already use.
// A blank 5PFH weapon row's ＋ opens this list of Items tagged #melee or
// #ranged; picking one fills the row (fillEntityWeaponFromItem), and with
// the row no longer blank the ＋ goes away.
function weaponRowBlank(w) {
  return !['name', 'range', 'shots', 'damage', 'traits'].some((k) => String((w && w[k]) || '').trim());
}

function weaponItemPickerRow(doc, gi, wi, cols) {
  const items = weaponItems(doc);
  const group = (tag, label) => {
    const list = items.filter((i) => i.tag === tag);
    return list.length ? `<div class="weapon-pick-group"><span class="weapon-pick-label">${label}</span>${list.map((i) => `<button type="button" class="chip sm" data-statblock-weapon-pick-item="${gi}::${wi}::${esc(i.id)}" title="${esc([i.range && `Range ${i.range}`, i.shots && `Shots ${i.shots}`, i.damage && `Damage ${i.damage}`, i.traits].filter(Boolean).join(' · ') || 'No stats on this Item yet')}">${esc(i.name)}</button>`).join('')}</div>` : '';
  };
  const body = group('melee', 'Melee') + group('ranged', 'Ranged');
  return `<tr class="weapon-pick-row"><td colspan="${cols}">
    <div class="weapon-pick" role="group" aria-label="Pick a weapon">
      ${body || '<span class="dim small">No Items tagged #melee or #ranged yet. Tag an Item with one to pick it here.</span>'}
      <button type="button" class="icon-btn" data-statblock-weapon-pick="${gi}::${wi}" title="Close" aria-label="Close">${uiIcon('x')}</button>
    </div>
  </td></tr>`;
}

function characterSheetWeaponsAndGearHtml(group, gi, doc, ui = {}) {
  const weapons = group.weapons || [];
  const isFiveLeagues = group.ruleset === 'fiveleagues';
  const traitsListId = `five-leagues-weapon-traits-${gi}`;
  const gearFieldHtml = `
    <label class="field-label statblock-gear-field">Gear
      <textarea rows="2" data-statblock-gear="${gi}" placeholder="Gear…">${esc(group.gear || '')}</textarea>
    </label>`;

  if (isFiveLeagues) {
    const weaponCards = weapons.map((w, wi) => `
      <div class="statblock-weapon-card">
        <div class="statblock-weapon-row1">
          <input type="text" class="statblock-weapon-name-input" data-statblock-weapon-field="${gi}::${wi}::name" value="${esc(w.name)}" placeholder="Weapon name">
          <input type="text" data-statblock-weapon-field="${gi}::${wi}::range" value="${esc(w.range)}" placeholder="Rng">
          <input type="text" data-statblock-weapon-field="${gi}::${wi}::shots" value="${esc(w.shots)}" placeholder="Shots">
          <input type="text" data-statblock-weapon-field="${gi}::${wi}::damage" value="${esc(w.damage)}" placeholder="Dmg">
        </div>
        <div class="statblock-weapon-row2">
          <input type="text" data-statblock-weapon-field="${gi}::${wi}::traits" value="${esc(w.traits)}" placeholder="Traits" list="${traitsListId}">
          <select data-statblock-weapon-field="${gi}::${wi}::location" title="Carried in">${FIVE_LEAGUES_GEAR_LOCATIONS.map((l) => `<option value="${esc(l.key)}" ${(w.location || 'self') === l.key ? 'selected' : ''}>${esc(l.label)}</option>`).join('')}</select>
          <span class="statblock-weapon-row2-icons">${dmgCheckHtml(`data-statblock-weapon-field="${gi}::${wi}::damaged"`, w.damaged, 'Weapon damaged')}${helpTip(w.notes || fiveLeaguesCatalogDescription('weapon', w.name), { align: 'end' })}<button type="button" class="icon-btn statblock-weapon-remove-btn" data-statblock-weapon-remove="${gi}::${wi}" title="Remove weapon" aria-label="Remove weapon">${uiIcon('trash-2')}</button></span>
        </div>
      </div>`).join('');
    // Direct follow-up request: "remove the 'category' weapon picker and
    // use that selection approach as part of the '+ Weapon' button... the
    // choice of that selection would then create the weapon record
    // populated with that selected weapon and its stats" — the per-row
    // Catalog <select> (quick-filling an EXISTING row) is gone; picking a
    // catalog weapon here instead creates a brand new, already-filled row
    // (addFiveLeaguesWeaponFromCatalog, shell.js), same "+ Add from
    // catalog… next to + Custom X" shape the Items table below already
    // established for its own catalog.
    const catalogOptions = FIVE_LEAGUES_WEAPON_CATALOG.map((w) => `<option value="${esc(w.key)}">${esc(w.label)}</option>`).join('');
    return `
      <div class="statblock-weapons">
        <!-- Icon-only, on the title row (direct requests, 2026-11-12): ⚔ picks from the catalog, the anvil forges a custom weapon. -->
        <div class="statblock-weapons-head">
          <h4>Weapons</h4>
          <span class="statblock-weapons-head-actions">
            <select class="icon-select" data-fiveleagues-weapon-catalog-add="${gi}" title="Add a weapon from the Weapons catalog" aria-label="Add a weapon from the Weapons catalog">
              <option value="">⚔</option>
              ${catalogOptions}
            </select>
            <button type="button" class="icon-btn" data-statblock-weapon-add="${gi}" title="Add a custom weapon" aria-label="Add a custom weapon">${ANVIL_ICON}</button>
          </span>
        </div>
        <div class="statblock-weapon-headrow">
          <span class="statblock-weapon-name-head">Weapon</span><span>Rng</span><span>Shots</span><span>Dmg</span>
        </div>
        <div class="statblock-weapon-list">${weaponCards}</div>
        <datalist id="${traitsListId}">${FIVE_LEAGUES_WEAPON_TRAITS.map((t) => `<option value="${esc(t.label)}" label="${esc(t.label)}: ${esc(termText('weapon-trait', t.key, t.text))}">`).join('')}</datalist>
      </div>
      ${gearFieldHtml}`;
  }

  const pickKey = ui.weaponPick || '';
  // The ＋ column exists only while some row is still blank, so a full
  // table gives its width back to the other columns.
  const anyBlank = weapons.some(weaponRowBlank);
  const weaponRows = weapons.map((w, wi) => `
    <tr>
      ${anyBlank ? `<td class="statblock-weapon-pick-cell">${weaponRowBlank(w) ? `<button type="button" class="icon-btn" data-statblock-weapon-pick="${gi}::${wi}" title="Fill from an Item tagged #melee or #ranged" aria-label="Pick a weapon" aria-expanded="${pickKey === `${gi}::${wi}`}">${uiIcon('plus')}</button>` : ''}</td>` : ''}
      <td><input type="text" data-statblock-weapon-field="${gi}::${wi}::name" value="${esc(w.name)}" placeholder="Weapon"></td>
      <td><input type="text" data-statblock-weapon-field="${gi}::${wi}::range" value="${esc(w.range)}" placeholder="Range"></td>
      <td><input type="text" data-statblock-weapon-field="${gi}::${wi}::shots" value="${esc(w.shots)}" placeholder="Shots"></td>
      <td><input type="text" data-statblock-weapon-field="${gi}::${wi}::damage" value="${esc(w.damage)}" placeholder="Damage"></td>
      <td><input type="text" data-statblock-weapon-field="${gi}::${wi}::traits" value="${esc(w.traits)}" placeholder="Traits"></td>
      <td class="statblock-weapon-remove-cell"><button type="button" class="icon-btn statblock-weapon-remove-btn" data-statblock-weapon-remove="${gi}::${wi}" title="Remove weapon">${uiIcon('trash-2')}</button></td>
    </tr>${pickKey === `${gi}::${wi}` && weaponRowBlank(w) ? weaponItemPickerRow(doc, gi, wi, anyBlank ? 7 : 6) : ''}`).join('');
  return `
    <div class="statblock-weapons">
      <h4>Weapons</h4>
      <table class="statblock-weapon-table">
        <thead><tr>
          ${anyBlank ? '<th class="statblock-weapon-pick-cell"></th>' : ''}<th class="statblock-weapon-col-name">Weapon</th><th class="statblock-weapon-col-short">Range</th><th class="statblock-weapon-col-short">Shots</th><th class="statblock-weapon-col-short">Damage</th><th class="statblock-weapon-col-traits">Traits</th>
          <th></th></tr></thead>
        <tbody>${weaponRows}</tbody>
      </table>
      <button type="button" class="btn ghost sm" data-statblock-weapon-add="${gi}">${uiIcon('plus')} Weapon</button>
    </div>
    ${gearFieldHtml}`;
}

// Direct follow-up request: "update the character sheet for 5lfb to track
// character type, skills, origins, background, armor, gear storage in
// self, backpack or stash, weapon traits, and spells (hidden if a spell
// casting class is not selected for that character or NPC) per the
// ruleset." One function per tracked thing, concatenated by this wrapper
// in the order they appear on the sheet; `ui` threads through for the
// Character Type/Origin info-toggle (below) and the Items table's
// per-row Notes toggle (fiveLeaguesItemsSectionHtml).
function fiveLeaguesCharacterSheetExtrasHtml(e, group, gi, doc, ui) {
  return `
    ${hasEntityBio(e) ? '' : `${fiveLeaguesTypeAndOriginRowHtml(e, doc, ui)}${fiveLeaguesBackgroundSectionHtml(e)}`}
    ${fiveLeaguesSkillsSectionHtml(e)}
    ${fiveLeaguesArmorSectionHtml(e)}
    ${fiveLeaguesItemsSectionHtml(group, gi, e, ui)}
    ${fiveLeaguesGearInPlayHtml(e)}
    ${fiveLeaguesSpellsSectionHtml(e)}`;
}

// Direct follow-up request: "The descriptive text for 'character type' and
// 'origin' should be hidden and connected to a question mark tool tip that
// has a different presentation than usual by expanding/collapsing where
// the text exists right now (instead to the usual floating tool tip
// display since it would be too small to see all the text). Also move
// those two fields to the same row and have just one set of text viewable
// at a time for each tooltip." Character Type (p.14) and Origin (data/
// fiveLeaguesOrigins.js, pp.15-19) now share one row; each select gets a
// small "?" button instead of always-visible description text underneath
// it — clicking one expands an in-place panel (never a floating hover
// tooltip — the real trait text is far too long to fit one) right where
// that text used to sit. `ui.fiveLeaguesInfoOpen` is a single ephemeral
// value, not a per-field Set, so opening one's panel always closes the
// other's — "just one set of text viewable at a time." Picking Mystic
// (Character Type) is what unhides the Spells section far below (p.45)
// and forces Background to Mystic (see that section's own comment).
function fiveLeaguesTypeAndOriginRowHtml(e, doc, ui) {
  const openKey = (ui && ui.fiveLeaguesInfoOpen) || null;

  const currentType = e.fiveLeaguesCharacterType || '';
  const type = currentType ? findFiveLeaguesCharacterType(currentType) : null;
  const typeOptions = FIVE_LEAGUES_CHARACTER_TYPES.map((t) => `<option value="${esc(t.key)}" ${t.key === currentType ? 'selected' : ''}>${esc(t.label)}</option>`).join('');
  const typeInfoKey = `${e.id}::characterType`;

  // Direct follow-up request: "update 5LFB origins to expand also to
  // include the origins from Compendium if that is enabled license" — the
  // Compendium's own extra Origins (data/fiveLeaguesOrigins.js's
  // FIVE_LEAGUES_COMPENDIUM_ORIGINS) only appear as SELECTABLE options once
  // the profile picks the Compendium for Rules Constitution -> Character
  // creation; an entity that already has one set keeps showing it via
  // findFiveLeaguesOrigin (which always checks both lists) even if the
  // supplement is later turned back off.
  const compendiumActive = isSupplementInUse(doc, 'fiveleagues-compendium', 'character-creation');
  const availableOrigins = compendiumActive ? [...FIVE_LEAGUES_ORIGINS, ...FIVE_LEAGUES_COMPENDIUM_ORIGINS] : FIVE_LEAGUES_ORIGINS;
  const currentOrigin = e.fiveLeaguesOrigin || '';
  const origin = currentOrigin ? findFiveLeaguesOrigin(currentOrigin) : null;
  const originOptions = availableOrigins.map((o) => `<option value="${esc(o.key)}" ${o.key === currentOrigin ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
  const originInfoKey = `${e.id}::origin`;

  const typePanel = type ? `<p class="dim small">${esc(termText('type', type.key, type.text))}</p>` : '';
  // Most origins get a single bracketed skill ("+1 [Speech]"); Deep Kin's
  // own Compendium text grants +1 to three skills at once, and Elriki's
  // own text is explicit that it gets no skill bonus at all (skillExpertise
  // null) — both read naturally off the same free-text field without a
  // second shape-specific field.
  const skillExpertiseText = origin && origin.skillExpertise ? ` · Skill expertise: +1 [${esc(origin.skillExpertise)}] Proficiency Tests` : '';
  const originPanel = origin ? `
    <p class="dim small">Background: ${esc(origin.background)}${skillExpertiseText}</p>
    <ul class="five-leagues-origin-traits">
      ${origin.traits.map((t) => `<li><b>${esc(t.name)}</b> — ${esc(termText('trait', origin.key + ':' + t.name, t.text))}</li>`).join('')}
    </ul>` : '';

  return `<div class="five-leagues-type-origin-row">
    <label class="field-label">Character Type
      <span class="five-leagues-info-row">
        <select data-entity-five-leagues-character-type="${esc(e.id)}">
          <option value="">— None —</option>
          ${typeOptions}
        </select>
        <button type="button" class="icon-btn five-leagues-info-toggle ${openKey === typeInfoKey ? 'open' : ''}" data-fiveleagues-info-toggle="${esc(typeInfoKey)}" title="About this Character Type" ${type ? '' : 'disabled'}>?</button>
      </span>
    </label>
    <label class="field-label">Origin
      <span class="five-leagues-info-row">
        <select data-entity-five-leagues-origin="${esc(e.id)}">
          <option value="">— None —</option>
          ${originOptions}
        </select>
        <button type="button" class="icon-btn five-leagues-info-toggle ${openKey === originInfoKey ? 'open' : ''}" data-fiveleagues-info-toggle="${esc(originInfoKey)}" title="About this Origin" ${origin ? '' : 'disabled'}>?</button>
      </span>
    </label>
  </div>
  ${openKey === typeInfoKey && typePanel ? `<div class="five-leagues-info-panel">${typePanel}</div>` : ''}
  ${openKey === originInfoKey && originPanel ? `<div class="five-leagues-info-panel">${originPanel}</div>` : ''}`;
}

// An NPC's biography beside its thumbnail (direct request, 2026-12-20):
// Character Type, Origin and Background in one box, read as labels until
// its pencil is pressed, which shows the same pickers the sheet had.
// Five Leagues is the one ruleset that has them.
function hasEntityBio(e) {
  return e.type === 'npc' && (e.statblocks || []).some((g) => g && g.ruleset === 'fiveleagues' && !g.archived);
}

function entityBioHtml(e, doc, ui) {
  if (!hasEntityBio(e)) return '';
  const editing = ui.entityBioEditing instanceof Set && ui.entityBioEditing.has(e.id);
  const head = `<div class="entity-bio-head"><span class="field-label-static">Biography</span><button type="button" class="icon-btn${editing ? ' active' : ''}" data-entity-bio-edit="${esc(e.id)}" aria-pressed="${editing}" title="${editing ? 'Done' : 'Edit the biography'}" aria-label="${editing ? 'Done' : 'Edit the biography'}">${uiIcon(editing ? 'check' : 'pencil')}</button></div>`;
  if (editing) return `<div class="entity-bio is-editing">${head}${fiveLeaguesTypeAndOriginRowHtml(e, doc, ui)}${fiveLeaguesBackgroundSectionHtml(e)}</div>`;
  const openKey = (ui && ui.fiveLeaguesInfoOpen) || null;
  const type = e.fiveLeaguesCharacterType ? findFiveLeaguesCharacterType(e.fiveLeaguesCharacterType) : null;
  const origin = e.fiveLeaguesOrigin ? findFiveLeaguesOrigin(e.fiveLeaguesOrigin) : null;
  const bg = e.fiveLeaguesBackground ? findFiveLeaguesBackground(e.fiveLeaguesBackground) : null;
  const row = (label, value, key, about) => `<div class="entity-bio-row"><span class="entity-bio-label">${esc(label)}</span><span class="entity-bio-value${value ? '' : ' dim'}">${esc(value ? value.label : 'None')}</span>${value ? `<button type="button" class="icon-btn five-leagues-info-toggle ${openKey === key ? 'open' : ''}" data-fiveleagues-info-toggle="${esc(key)}" title="${esc(about)}" aria-label="${esc(about)}">?</button>` : ''}</div>`;
  const typeKey = `${e.id}::characterType`;
  const originKey = `${e.id}::origin`;
  const bgKey = `${e.id}::background`;
  const skill = origin && origin.skillExpertise ? ` · Skill expertise: +1 [${esc(origin.skillExpertise)}] Proficiency Tests` : '';
  const panel = openKey === typeKey && type ? `<p class="dim small">${esc(termText('type', type.key, type.text))}</p>`
    : openKey === originKey && origin ? `<p class="dim small">Background: ${esc(origin.background)}${skill}</p><ul class="five-leagues-origin-traits">${origin.traits.map((t) => `<li><b>${esc(t.name)}</b> — ${esc(termText('trait', origin.key + ':' + t.name, t.text))}</li>`).join('')}</ul>`
    : openKey === bgKey && bg ? `<p class="dim small">${esc(termText('background', bg.key, bg.text))}</p>` : '';
  return `<div class="entity-bio">${head}
    ${row('Character Type', type, typeKey, 'About this Character Type')}
    ${row('Origin', origin, originKey, 'About this Origin')}
    ${row('Background', bg, bgKey, 'About this Background')}
    ${panel ? `<div class="five-leagues-info-panel">${panel}</div>` : ''}
  </div>`;
}

// Backgrounds (pp.19-23) — which ones are selectable depends on both the
// entity's Origin (above) and Character Type (above-above): a Mystic
// character type forces/locks this to 'mystic' outright (p.21), otherwise
// the options are whatever availableFiveLeaguesBackgrounds (data/
// fiveLeaguesCharacter.js) says this Origin allows or requires.
function fiveLeaguesBackgroundSectionHtml(e) {
  const originKey = e.fiveLeaguesOrigin || '';
  const typeKey = e.fiveLeaguesCharacterType || '';
  const forced = typeKey === 'mystic';
  const allowedKeys = availableFiveLeaguesBackgrounds(originKey, typeKey);
  const current = e.fiveLeaguesBackground || '';
  const options = allowedKeys.map((key) => {
    const bg = findFiveLeaguesBackground(key);
    return bg ? `<option value="${esc(bg.key)}" ${bg.key === current ? 'selected' : ''}>${esc(bg.label)}</option>` : '';
  }).join('');
  const bg = current ? findFiveLeaguesBackground(current) : null;
  return `<div class="five-leagues-background">
    <label class="field-label">Background
      <select data-entity-five-leagues-background="${esc(e.id)}" ${forced ? 'disabled' : ''}>
        <option value="">— None —</option>
        ${options}
      </select>
    </label>
    ${forced ? `<p class="dim small">Mystics must select the Mystic background, regardless of origin (p.21).</p>` : ''}
    ${bg && !forced ? `<p class="dim small">${esc(termText('background', bg.key, bg.text))}</p>` : ''}
  </div>`;
}

// The 12 named Skills (p.23) — a plain has/doesn't set (see data/
// fiveLeaguesCharacter.js's own doc comment on why the real +2 Proficiency
// Test bonus isn't automated here), edited the same way an entity's Tags
// are (tagEditorHead/tagEditorList above): a "+ Add skill…" dropdown of the
// skills not yet taken, and a removable chip per known skill. Each option/
// chip's tooltip is the Skill's own "Uses" text from the real Skills Table.
function fiveLeaguesSkillsSectionHtml(e) {
  const known = Array.isArray(e.fiveLeaguesSkills) ? e.fiveLeaguesSkills : [];
  const available = FIVE_LEAGUES_SKILLS.filter((s) => !known.includes(s.key));
  const addSelect = available.length ? `
    <select class="tag-editor-select" data-entity-five-leagues-skill-add="${esc(e.id)}" title="Add a skill">
      <option value="" selected disabled>+ Add skill…</option>
      ${available.map((s) => `<option value="${esc(s.key)}" title="${esc(s.uses)}">${esc(s.label)}</option>`).join('')}
    </select>` : '';
  const chips = FIVE_LEAGUES_SKILLS.filter((s) => known.includes(s.key)).map((s) => `
    <span class="tag-chip" title="${esc(s.uses)}">${esc(s.label)}<button type="button" class="icon-btn" data-entity-five-leagues-skill-remove="${esc(e.id)}::${esc(s.key)}" title="Remove skill" aria-label="Remove ${esc(s.label)}">${uiIcon('x')}</button></span>`).join('');
  // Direct follow-up request: "Move the text '(+2 on a relevant
  // Proficiency Test, p.52)' to a tooltip" — a plain hover tooltip is fine
  // here (unlike Character Type/Origin's own expand/collapse panel above),
  // since this text is short enough to fit a floating tooltip.
  return `<div class="five-leagues-skills">
    <div class="tag-editor-head">
      <span class="field-label five-leagues-skills-label">Skills<span class="five-leagues-hint" title="+2 on a relevant Proficiency Test, p.52">ⓘ</span></span>
      ${addSelect}
    </div>
    <div class="tag-chips">${chips || '<span class="dim small">None yet.</span>'}</div>
  </div>`;
}

// Body Armor (p.62) — the <select> drives the Character Sheet's own
// numeric Armor stat field; a Shield adds +1 against ranged attacks, shown
// beside it as "3/4" (domain/fiveLeagues.js fiveLeaguesArmorRating); the
// Helmet is reference-only; Fine/Fey Steel are optional Improved Armor traits.
// The small 'dmg' tick that tracks a damaged weapon or piece of armor.
function dmgCheckHtml(attr, checked, title) {
  return `<label class="dmg-check${checked ? ' is-damaged' : ''}" title="${esc(title)}"><input type="checkbox" ${attr} ${checked ? 'checked' : ''}>dmg</label>`;
}

function fiveLeaguesArmorSectionHtml(e) {
  const armor = e.fiveLeaguesArmor || {};
  const armorDmg = (flag, title) => dmgCheckHtml(`data-entity-five-leagues-armor-flag="${esc(e.id)}::${flag}"`, armor[flag], title);
  const currentBody = armor.bodyType || '';
  const bodyOptions = FIVE_LEAGUES_ARMOR_TYPES.map((a) => `<option value="${esc(a.key)}" ${a.key === currentBody ? 'selected' : ''}>${esc(a.label)} (Armor ${a.armor})</option>`).join('');
  const bodyInfo = currentBody ? findFiveLeaguesArmorType(currentBody) : null;
  const improvements = Array.isArray(armor.improvements) ? armor.improvements : [];
  const improvementChips = FIVE_LEAGUES_ARMOR_TRAITS.map((t) => `
    <label class="five-leagues-chip" title="${esc(termText('armor-trait', t.key, t.text))}">
      <input type="checkbox" data-entity-five-leagues-armor-improvement="${esc(e.id)}::${esc(t.key)}" ${improvements.includes(t.key) ? 'checked' : ''}>
      ${esc(t.label)}
    </label>`).join('');
  return `<div class="five-leagues-armor">
    <div class="five-leagues-armor-body-row">
      <label class="field-label">Body Armor
        <select data-entity-five-leagues-armor-body="${esc(e.id)}">
          <option value="">— None selected —</option>
          ${bodyOptions}
        </select>
      </label>
      ${currentBody ? armorDmg('bodyDamaged', 'Body armor damaged') : ''}
    </div>
    ${bodyInfo && bodyInfo.note ? `<p class="dim small">${esc(bodyInfo.note)}</p>` : ''}
    <div class="five-leagues-chip-list">
      <label class="five-leagues-chip" title="A shield adds +1 to Armor against ranged attacks (shown on the Armor stat as 3/4), and its bearer may Parry melee strikes. It cannot be used with a Bulky weapon.">
        <input type="checkbox" data-entity-five-leagues-armor-flag="${esc(e.id)}::shield" ${armor.shield ? 'checked' : ''}> Shield
      </label>
      ${armor.shield ? armorDmg('shieldDamaged', 'Shield damaged') : ''}
      <label class="five-leagues-chip" title="If a character wearing a helmet rolls a double on the post-game Injury Table, they are knocked out instead of suffering the Injury — the helmet is Damaged either way.">
        <input type="checkbox" data-entity-five-leagues-armor-flag="${esc(e.id)}::helmet" ${armor.helmet ? 'checked' : ''}> Helmet
      </label>
      ${armor.helmet ? armorDmg('helmetDamaged', 'Helmet damaged') : ''}
      ${improvementChips}
    </div>
  </div>`;
}

// Gear in play (direct request, 2026-12-28): every gameplay modifier the
// character's armor, shield, weapons and items carry, in one list on the
// sheet (domain/fiveLeagues.js fiveLeaguesGearModifiers).
function fiveLeaguesGearInPlayHtml(e) {
  const mods = fiveLeaguesGearModifiers(e);
  if (!mods.length) return '';
  return `<div class="five-leagues-gear-in-play">
    <h4>Gear in play ${helpTip('What this character\'s armor, shield, weapons and items change in play (pp.60-66). An item counts when its name matches the Items catalog.')}</h4>
    <ul class="small">${mods.map((m) => `<li${m.warn ? ' class="warn"' : ''}><b>${esc(m.source)}</b>: ${esc(m.text)}</li>`).join('')}</ul>
  </div>`;
}

// Items table (pp.63-65) — a sibling to the Weapons table above for
// non-weapon gear, same Location tracking (self/backpack/stash, p.59).
// group.items is created by domain/statblocks.js's own makeStatblock for
// every fresh fiveleagues sheet, but an OLDER entity's sheet (created
// before this feature existed) may not have it yet — `|| []` covers that
// the same way characterSheetWeaponsAndGearHtml's own `group.weapons`
// already does.
//
// Direct follow-up request: "because the Party panel width is limited, the
// item 'notes' field should be an icon that opens/collapses the notes
// field on a second line" — the always-visible Notes <input> column is
// now a 📝 toggle button (data-fiveleagues-item-notes-toggle, keyed
// `${e.id}::${gi}::${ii}`, `ui.fiveLeaguesItemNotesOpen` — a Set, several
// rows can be open at once, unlike the single-value Character Type/Origin
// toggle above); its own title previews the existing text even collapsed,
// and a filled-but-collapsed row's icon gets a visual accent (`.has-
// notes`) so a GM never loses track of which rows actually have notes. A
// second <tr> (colspan across every column) holds the real textarea only
// while that row's toggle is open.
function fiveLeaguesItemsSectionHtml(group, gi, e, ui) {
  return itemsTableHtml({
    items: group.items || [],
    title: 'Items',
    note: '(Backpack holds 8, shared across the whole warband; Stash is unlimited, kept at a settlement — p.59)',
    field: (ii, k) => `data-statblock-item-field="${gi}::${ii}::${k}"`,
    remove: (ii) => `data-statblock-item-remove="${gi}::${ii}"`,
    notesKey: (ii) => `${e.id}::${gi}::${ii}`,
    catalogAdd: `data-fiveleagues-item-catalog-add="${gi}"`,
    customAdd: `data-statblock-item-add="${gi}"`,
    locations: FIVE_LEAGUES_GEAR_LOCATIONS,
    defaultLocation: 'self',
    catalog: true,
  }, ui);
}

// One Items table, for a character sheet's Items and the Party's Shared
// Items (direct request, 2026-12-28): Item, Qty (default 1), Location,
// Notes and remove, a catalog picker and a Custom Item button. `opts`
// names each control's data-* attribute, so each caller keeps its own
// handlers. A row with no notes of its own shows its catalog item's
// description (pp.63-65), so an item added by name still reads its rule.
// `rowAction(ii)` adds a cell before remove (the Party's move button);
// `extraRows` is rows drawn first, in the same columns (linked records).
function itemsTableHtml(opts, ui) {
  const { items, field, remove, notesKey, locations, defaultLocation, rowAction, extraRows = '' } = opts;
  const openNotes = (ui && ui.fiveLeaguesItemNotesOpen) || new Set();
  const cols = 4 + (locations ? 1 : 0) + (rowAction ? 1 : 0);
  const rows = items.map((it, ii) => {
    const key = notesKey(ii);
    const notes = String(it.notes || '').trim() ? it.notes : fiveLeaguesCatalogDescription('item', it.name);
    const hasNotes = !!String(notes || '').trim();
    const notesCell = opts.inlineNotes
      ? `<td class="item-notes-inline-cell"><input type="text" ${field(ii, 'notes')} value="${esc(it.notes || '')}" placeholder="${esc(fiveLeaguesCatalogDescription('item', it.name) || 'Comments…')}" title="${esc(notes || '')}" aria-label="Comments"></td>`
      : `<td class="five-leagues-item-notes-cell"><button type="button" class="icon-btn five-leagues-item-notes-toggle ${hasNotes ? 'has-notes' : ''}" data-fiveleagues-item-notes-toggle="${esc(key)}" title="Edit the notes" aria-label="Edit the notes">${uiIcon('notebook-pen')}</button></td>`;
    const notesRow = opts.inlineNotes ? '' : openNotes.has(key) ? `
    <tr class="five-leagues-item-notes-row">
      <td colspan="${cols}"><textarea rows="2" ${field(ii, 'notes')} placeholder="Notes…">${esc(notes)}</textarea></td>
    </tr>` : hasNotes ? `
    <tr class="five-leagues-item-notes-row"><td colspan="${cols}" class="dim small five-leagues-item-desc">${esc(notes)}</td></tr>` : '';
    return `
    <tr>
      <td><input type="text" ${field(ii, 'name')} value="${esc(it.name)}" placeholder="Item"></td>
      <td class="item-qty-cell"><input type="number" min="0" step="1" inputmode="numeric" class="item-qty-input" ${field(ii, 'qty')} value="${itemQty(it.qty)}" aria-label="Quantity"></td>
      ${locations ? `<td><select ${field(ii, 'location')}>${locations.map((l) => `<option value="${esc(l.key)}" ${(it.location || defaultLocation) === l.key ? 'selected' : ''}>${esc(l.label)}</option>`).join('')}</select></td>` : ''}
      ${notesCell}
      ${rowAction ? rowAction(ii) : ''}
      <td class="statblock-weapon-remove-cell"><button type="button" class="icon-btn statblock-weapon-remove-btn" ${remove(ii)} title="Remove item" aria-label="Remove item">${uiIcon('trash-2')}</button></td>
    </tr>${notesRow}`;
  }).join('');
  const catalogOptions = opts.catalog ? FIVE_LEAGUES_ITEM_CATALOG.map((it) => `<option value="${esc(it.key)}">${esc(it.label)}</option>`).join('') : '';
  return `<div class="statblock-weapons five-leagues-items">
    ${opts.title ? `<h4>${esc(opts.title)}${opts.note ? ` <span class="dim small">${esc(opts.note)}</span>` : ''}</h4>` : ''}
    ${items.length || extraRows ? `<table class="statblock-weapon-table${opts.inlineNotes ? ' items-table-inline-notes' : ''}">
      <thead><tr><th class="statblock-weapon-col-name">Item</th><th class="items-col-qty">Qty</th>${locations ? '<th>Location</th>' : ''}<th class="items-col-notes">Notes</th>${rowAction ? '<th class="items-col-icon"></th>' : ''}<th class="items-col-icon"></th></tr></thead>
      <tbody>${extraRows}${rows}</tbody>
    </table>` : '<p class="dim small">No items yet.</p>'}
    <div class="five-leagues-item-add-row">
      ${catalogOptions ? `<select ${opts.catalogAdd} title="Add from Items catalog…">
        <option value="">+ Add from Items catalog…</option>
        ${catalogOptions}
      </select>` : ''}
      <button type="button" class="btn ghost sm" ${opts.customAdd}>${uiIcon('plus')} Custom Item</button>
    </div>
  </div>`;
}

// Spells (pp.45-50) — hidden entirely unless Character Type is 'mystic'
// (p.45: "A Mystic is a spell-casting character"), the literal "hidden if
// a spell casting class is not selected" from the request. A dropdown of
// the spells not yet known adds one; each known spell is a row with its
// Incantation/Target/Duration and its full Effect text, and a remove button.
function fiveLeaguesSpellsSectionHtml(e) {
  if ((e.fiveLeaguesCharacterType || '') !== 'mystic') return '';
  const known = Array.isArray(e.fiveLeaguesSpells) ? e.fiveLeaguesSpells : [];
  const spells = known.map((k) => FIVE_LEAGUES_SPELLS.find((s) => s.key === k)).filter(Boolean);
  const rows = spells.map((s) => `
    <div class="five-leagues-spell-row">
      <div class="five-leagues-spell-head">
        <span class="five-leagues-spell-name">${esc(s.label)}${s.simple ? ' *' : ''}</span>
        <span class="dim small">Incantation ${esc(s.incantation)} · Target: ${esc(s.target)} · Duration: ${esc(s.duration)}</span>
        <button type="button" class="btn btn-ghost btn-icon five-leagues-spell-remove" data-entity-five-leagues-spell-remove="${esc(e.id)}::${esc(s.key)}" title="Forget ${esc(s.label)}" aria-label="Forget ${esc(s.label)}">${uiIcon('x')}</button>
      </div>
      <p class="five-leagues-spell-effect">${esc(s.effect)}</p>
    </div>`).join('');
  const options = FIVE_LEAGUES_SPELLS.filter((s) => !known.includes(s.key))
    .map((s) => `<option value="${esc(s.key)}">${esc(s.label)}${s.simple ? ' *' : ''} (${esc(s.incantation)})</option>`).join('');
  return `<div class="five-leagues-spells">
    <p class="field-label">Known Spells ${helpTip('Mystics only, p.45-50. * = Simple: no Strand cost on a success. The number is the Incantation roll needed.')}</p>
    ${rows ? `<div class="five-leagues-spell-list">${rows}</div>` : '<p class="dim small">No spells known yet.</p>'}
    ${options ? `<select class="five-leagues-spell-add" data-entity-five-leagues-spell-add="${esc(e.id)}" aria-label="Add a known spell"><option value="">+ Add a spell…</option>${options}</select>` : ''}
  </div>`;
}

// A field's kind decides which widget it gets: attribute (a rollable
// modifier, e.g. Edge/Combat) → a single signed number with +/- (attrRow,
// no 1-5 track boxes — that's how Starforged/5PFH sheets actually present
// stats); track (a depleting resource, e.g. Health/Hull) → the click-to-set
// scale (trackRow); anything else → plain text (textRow).
function statblockFieldRow(f, gi, fi, opts) {
  if (f.attribute) return attrRow(f, gi, fi, opts);
  // A track marked as a "number textfield" (isNumberTextfield: Five
  // Leagues' Luck/Will/XP, 5PFH's Luck/XP, or any field given
  // display: 'number') is a number box with ＋/−; every other track keeps
  // the click-to-set box row.
  if (f.track) return isNumberTextfield(f, opts.ruleset) ? numberFieldRow(f, gi, fi, opts) : trackRow(f, gi, fi, opts);
  return textRow(f, gi, fi, opts);
}

// "EDGE +3" (sign, default) / "SPEED 3\"" (inches, 5PFH-style) / "3" (plain)
// — see FIELD_FORMATS. Anything non-numeric (a disposition word, an
// already-formatted string) renders as-is, with no affix applied.
function formatAttrValue(v, format = 'sign') {
  const n = Number(v);
  const finite = v !== '' && v != null && Number.isFinite(n);
  if (!finite) return String(v == null ? '' : v);
  if (format === 'inches') return `${n}"`;
  if (format === 'plain') return String(n);
  return (n >= 0 ? '+' : '') + n;
}


// A field's name, kind (track/attribute/text), and existence are template-
// driven (set in Settings — see statblockTemplateEditor) — the entity view
// only edits the VALUE. No per-field rename/format-toggle/remove controls
// here by design (Settings owns those); "+ Field"/"+ Track" below still let
// you add an ad-hoc one-off field, named via a prompt since there's no
// inline rename afterward.
function textRow(f, gi, fi, opts = {}) {
  // Same opts.entityId scoping trackRow/attrRow already carry — a plain
  // text field (e.g. Bestiary's "Notable Gear") reachable from the Party
  // Roster's expanded card needs it too, or an edit there would silently
  // apply to whichever entity happens to be active in the Entity Editor
  // instead of the entity actually on screen (a real bug this fixes).
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  return `
    <div class="statblock-row ${opts.compact ? 'text-row-compact' : ''}">
      <span class="statblock-key">${esc(f.key)}</span>
      <input class="statblock-val" data-statblock-val="${key}" value="${esc(f.value)}" placeholder="Value">
    </div>`;
}

// Crew-Link-style numeric scale: a row of click-to-set boxes, double-click
// anywhere on the row to roll (d6 + value vs 2d10). `compact` renders it
// as a narrow stat pill (character sheet's top stat row) instead of the
// full-width statblock row. Direct follow-up request ("for all trackers
// in the app do not display the subtotal on the end of the tracker...
// that subtotal is used separately as in the Party Tracker header row of
// the NPC"): the trailing numeric value-badge is gone — the box row
// itself already shows the fill count AND the max (its own box count)
// visually, so a bare repeated number added nothing once the SAME value
// is already shown elsewhere (partyMemberHeadlineCounters' Health/
// Momentum counters). The double-click-to-roll trigger moves from that
// removed badge onto .track-widget itself (data-statblock-roll), so
// rolling still works exactly the same way, just without a dedicated
// visible number to carry it.
function trackRow(f, gi, fi, opts = {}) {
  const max = f.max || 5;
  const value = Number(f.value) || 0;
  // opts.entityId lets a caller OUTSIDE the Entity Editor (the Party Roster
  // — direct follow-up request: "clicking a stat should roll") render a
  // roll/set control for a specific entity rather than whichever one
  // happens to be active there; parseStatblockKey (shell.js) falls back to
  // the active Entity Editor entity when it's omitted, so every existing
  // Entity Editor call site (no entityId passed) is unaffected.
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  const boxes = Array.from({ length: max }, (_, k) => k + 1).map((n) => `
    <button type="button" class="track-box ${n <= value ? 'on' : ''}" data-statblock-track-set="${key}" data-track-n="${n}" aria-label="Set ${n}">${n}</button>`).join('');
  // rollMethod undefined defaults to rollable (action) for backward
  // compatibility with fields created before Bestiary templates existed
  // (Health/Hull tracks, manually-added "+Track" fields); explicit 'none'
  // (a Bestiary progress-bar field) opts out of the roll button entirely.
  const method = f.rollMethod || 'action';
  const rollable = method !== 'none';
  const rollTitle = rollMethodTitle(method, value, f.target).replace('Click', 'Double-click');
  const widgetAttrs = rollable
    ? ` data-statblock-roll="${key}" title="${esc(rollTitle)}"`
    : ` title="Progress track — not rollable"`;
  return `
    <div class="statblock-row track-row ${opts.compact ? 'track-row-compact' : ''}">
      <span class="statblock-key">${esc(f.key)}</span>
      <div class="track-widget"${widgetAttrs}>
        <div class="track-boxes">${boxes}</div>
      </div>
    </div>`;
}

// Direct follow-up request: "Change Will, XP and Luck to number fields
// instead of trackers" — a plain, directly-editable numeric <input> (no
// click-to-set boxes) with the field's own `max` shown as a "/ N" suffix
// when it has one, bound through the same generic data-statblock-val
// handler every plain text field already uses (it just assigns whatever
// string is typed to `.value`, with no attribute/track-specific
// assumptions — getFiveLeaguesStat's own Number(...)||0 read handles the
// rest). Only ever reached for the fiveleagues ruleset (see
// statblockFieldRow above); every other ruleset's own tracks are
// unaffected.
// Direct follow-up request: "change the Luck, Will and XP fields in the
// 5LFB character sheet to a currency field format" — this app's own
// established "currency" shape (Party Trackers' currency-kind rows,
// partyTrackerRow above) is a plain number input plus a separate ＋/－
// stepper pair, not a bare typed-in box; wrapping this field's existing
// <input> in numStepper (the same generic helper the Party Tracker Size
// field and every other "number counter textbox" in the app already uses)
// gets the identical look/interaction for free — the wrapped input still
// carries its own data-statblock-val, so the stepper's shared data-num-step
// click handler (shell.js) nudges it and fires a real change event through
// the exact same commit path typing a value and blurring already used.
// Direct follow-up request: "drop the '/' separator and the last number.
// Just show the label, the textfield and the +-. Also, locate the +-
// under the textbox." The "/ max" suffix is gone — the field's own `max`
// attribute is kept on the <input> itself (still clamps typing/stepping,
// still honors an Origin's willMaxOverride/luckMaxOverride), just no
// longer shown as separate text. The ＋/－ buttons now stack BELOW the
// input instead of beside it — styles/cockpit.css's own .number-row-
// compact .num-stepper override (a 2-column grid: the input spans both
// columns on row 1, the two buttons auto-place into row 2) does this with
// zero markup change, so numStepper's own generic 3-child shape (input,
// ＋, −) stays identical for every OTHER call site (Party Tracker Size,
// Navigator workflow cards).
function numberFieldRow(f, gi, fi, opts = {}) {
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  const value = Number(f.value) || 0;
  const hasMax = f.max != null && f.max !== '';
  return `
    <div class="statblock-row number-row ${opts.compact ? 'number-row-compact' : ''}">
      <span class="statblock-key">${esc(f.key)}</span>
      <span class="number-row-input-wrap">
        ${numStepper(`<input type="number" inputmode="numeric" class="attr-val-input" data-statblock-val="${key}" value="${value}" min="0" ${hasMax ? `max="${esc(f.max)}"` : ''} aria-label="${esc(f.key)} value">`)}
      </span>
    </div>`;
}

// A rollable stat/modifier (Edge, Combat, Speed, ...): a directly-editable,
// numerically-validated value — not +/- steppers, not a 1-5 click-to-set
// meter (that's for depleting resources, see trackRow). The LABEL itself is
// the roll trigger (click "EDGE" to roll it with this field's configured
// dice model — see ROLL_METHODS / rollMethodTitle below); a field with
// rollMethod 'none' (e.g. an inches-formatted Speed) gets a plain, non-
// clickable label instead. `format` (sign/inches/plain — FIELD_FORMATS)
// is rendered directly in the input's text (e.g. "+3", `3"`) so the affix
// reads as part of the value the way a real character sheet shows it — it's
// still purely cosmetic: setStatblockAttributeValue strips any non-digit/
// non-minus characters back out, so the stored value and any dice roll stay
// numeric-only regardless of what's displayed.
// Direct follow-up request: "shorten the stat field descriptions for
// 'combat skill' to 'combat' and 'toughness' to 'tough' to keep all six
// statblock fields on one line" — display-only, scoped to the compact
// Five Leagues stat row specifically; the field's own `key` (what every
// lookup — getFiveLeaguesStat, the combat dice rolls — actually reads) is
// never touched.
function fiveLeaguesCompactStatLabel(key) {
  if (key === 'Combat Skill') return 'Combat';
  if (key === 'Toughness') return 'Tough';
  return key;
}
function attrRow(f, gi, fi, opts = {}) {
  const value = Number(f.value) || 0;
  const format = f.format || 'sign';
  const method = f.rollMethod || 'none';
  const rollable = method !== 'none';
  const key = opts.entityId ? `${opts.entityId}::${gi}::${fi}` : `${gi}::${fi}`;
  const compactFiveLeagues = opts.compact && opts.ruleset === 'fiveleagues';
  const displayKey = compactFiveLeagues ? fiveLeaguesCompactStatLabel(f.key) : f.key;
  // A shield's ranged Armor beside the melee rating, as "3/4" (direct
  // request, 2026-12-28), shown only when the two differ.
  const rangedSuffix = f.key === 'Armor' && opts.rangedArmor != null && opts.rangedArmor !== value
    ? `<span class="attr-val-ranged" title="Against ranged attacks: ${opts.rangedArmor} (shield +1)">/${opts.rangedArmor}</span>` : '';
  const label = rollable
    ? `<button type="button" class="statblock-key statblock-key-roll" data-statblock-roll-label="${key}" title="${esc(rollMethodTitle(method, value, f.target))}">${esc(displayKey)}</button>`
    : `<span class="statblock-key" title="Not rollable">${esc(displayKey)}</span>`;
  // Direct follow-up request: "narrow the padding around the text and
  // number of the statblocks for the 5LFB character sheet so that all six
  // fields fit on one row" — an earlier fix already shortened Combat
  // Skill/Toughness's own labels for this exact goal, but 6 pills' own
  // generic .attr-row-compact padding (0.5rem each side) still added up to
  // more fixed overhead than the row had room for. attr-row-compact-
  // fiveleagues is a tighter-padding modifier scoped to just this ruleset's
  // compact stat row — Starforged/5PFH's own compact attribute pills
  // (Edge/Heart, ...) are unaffected.
  return `
    <div class="statblock-row attr-row ${opts.compact ? 'attr-row-compact' : ''} ${compactFiveLeagues ? 'attr-row-compact-fiveleagues' : ''}">
      ${label}
      ${rangedSuffix ? '<span class="attr-val-with-ranged">' : ''}<input type="text" inputmode="numeric" class="attr-val-input" data-statblock-attr-val="${key}" value="${esc(formatAttrValue(value, format))}" aria-label="${esc(f.key)} value">${rangedSuffix}${rangedSuffix ? '</span>' : ''}
    </div>`;
}

// Hover text for the label-click roll trigger — mirrors ROLL_METHODS' dice
// model per id. Shared vocabulary with shell.js's performFieldRoll, which
// actually executes the roll (kept here since it's purely display text).
function rollMethodTitle(method, value, target) {
  if (method === 'action') return `Click to roll: d6 + ${value} vs 2d10 (Starforged/Ironsworn)`;
  if (method === 'flat') return `Click to roll: d6 + ${value} vs target ${target || 6} (5PFH)`;
  if (method === 'traveller') return `Click to roll: 2d6 + ${value} vs target ${target || 8} (Traveller)`;
  return '';
}

// "Previously on..." — one click composes a recap from the timeline, recent
// journal, open threads, and the Co-Pilot's current read, so a returning GM
// re-orients in ten seconds (Phase 6, pack 76's "Narrative Recall"). Pure
// read — buildSessionRecap never mutates; "Save as Journal note" is the only
// action that writes anything, and it's explicit.
function recapPanel(doc) {
  const recap = buildSessionRecap(doc);
  const lastTime = recap.lastTime.length
    ? `<ul class="recap-list">${recap.lastTime.map((j) => `<li>${esc(plainText(j.text))}</li>`).join('')}</ul>`
    : '<p class="dim small">No journal entries yet.</p>';
  const threads = recap.openThreads.length
    ? `<ul class="recap-list">${recap.openThreads.map((t) => `<li>${esc(t.name)} <span class="dim">(${t.filled}/${t.segments})</span></li>`).join('')}</ul>`
    : '<p class="dim small">No open threads.</p>';
  const entityChips = recap.relevantEntities.length
    ? `<div class="entity-chips">${recap.relevantEntities.map((e) => `<button class="entity-chip" data-open-entity="${esc(e.id)}">${esc(e.name)}</button>`).join('')}</div>`
    : '<p class="dim small">None tracked yet.</p>';

  return `
    <div class="recap-panel">
      <h4>Last time</h4>
      ${lastTime}
      <h4>Open threads</h4>
      ${threads}
      ${recap.objective ? `<h4>Objective</h4><p>${esc(recap.objective)}</p>` : ''}
      <h4>Relevant</h4>
      ${entityChips}
      <h4>Pressure</h4>
      <p class="dim small">Threat ${recap.pressure.threat}/10 · Mystery ${recap.pressure.mystery}/10</p>
      <h4>Recommended</h4>
      <p>${esc(recap.recommendedNext.observation)}</p>
      <button class="btn sm" data-recap-save>Save as Journal note</button>
    </div>`;
}

function plainText(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }

// The session bar (design/WIKI-ROADMAP.md W4): the current session, and a
// button to start the next one. Then the quick event line: one line, Enter
// or the button adds it as an Event entry, with an optional in-world date.
function journalSessionBar(doc, ui = {}) {
  const n = currentSessionNumber(doc);
  const marker = n ? (doc.journal || []).find((j) => j.sessionMarker && Number(j.sessionNumber) === n) : null;
  return `<div class="journal-session-bar">
      <span class="journal-session-now">${n ? `Session ${n}${marker && marker.inWorldDate ? ` <span class="dim small">· ${esc(marker.inWorldDate)}</span>` : ''}` : '<span class="dim small">No session started</span>'}</span>
      <button type="button" class="btn ghost sm" data-journal-start-session title="Start session ${n + 1}: entries added after this belong to it">${uiIcon('play')} Start session ${n + 1}</button>
    </div>
    <div class="journal-event-row">
      <input type="text" class="journal-event-input" data-journal-event placeholder="Quick event: what happened?" aria-label="Quick event" autocomplete="off">
      <input type="text" class="journal-event-date" data-journal-event-date value="${esc(ui.journalEventDate || '')}" placeholder="In-world date" aria-label="In-world date (optional)" autocomplete="off">
      <button type="button" class="btn sm" data-journal-event-add title="Add this line to the Journal as an event">${uiIcon('plus')} Event</button>
    </div>`;
}

// One session's heading in the list: its number, in-world date and who came.
function journalSessionHead(doc, s) {
  if (!s.number) return '<h4 class="journal-session-head dim">Before the first session</h4>';
  const date = s.marker && s.marker.inWorldDate ? ` <span class="dim small">· ${esc(s.marker.inWorldDate)}</span>` : '';
  const who = (s.marker && s.marker.attendees || []).map((id) => getEntity(doc, id)).filter(Boolean);
  return `<h4 class="journal-session-head">Session ${s.number}${date}${who.length ? ` <span class="journal-attendees">${who.map((e) => `<button type="button" class="chip sm" data-open-entity="${esc(e.id)}">${esc(e.name || 'Unnamed')}</button>`).join('')}</span>` : ''}</h4>`;
}

function journal(doc, ui = {}) {
  // Newest session first, newest entry first within it.
  const sessions = journalSessions(doc).slice().reverse();
  const numbers = journalSessionNumbers(doc);
  const entries = (doc.journal || []);
  const recapOpen = !!ui.recapOpen;
  // The compose box's unsent text is campaign.journalDraft (saved on blur,
  // shell.js's onFocusOut), so it's still here after a closed window. The
  // generators that used to sit under it live in the Navigator now
  // (generatorsSection, below); the plain-text export is a Settings →
  // General → Selective Content Import/Export option.
  return `
    <button class="btn ghost recap-toggle" data-recap-toggle>${recapOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Previously on…</button>
    ${recapOpen ? recapPanel(doc) : ''}
    ${journalSessionBar(doc, ui)}
    ${(doc.journalTrash || []).length ? `<div class="journal-undo-row"><button type="button" class="btn ghost sm" data-journal-undo-delete title="Put back the last deleted entry (the last ${(doc.journalTrash || []).length} can be undone)">${uiIcon('undo-2')} Undo delete <span class="dim small">${(doc.journalTrash || []).length}</span></button></div>` : ''}
    <div class="drawer-note">
      <span class="field-label-row">${richToolbarToggleHTML('journal:new', toolbarCollapsed(doc, ui, 'journal:new'))}</span>
      <div class="rich-field">${richToolbarHTML('journal:new', toolbarCollapsed(doc, ui, 'journal:new'), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-journal-input data-placeholder="Add a note, ruling, or clue… (drag an entity here, or type @, to mention it)">${buildMentionEditorHTML(doc, doc.journalDraft || '')}</div></div>
      <div class="journal-submit-row">
        <button type="button" class="btn journal-submit" data-journal-add title="Add to Journal" aria-label="Add to Journal"><span aria-hidden="true">${uiIcon('arrow-right')}${uiIcon('book-open')}</span></button>
        <button type="button" class="btn ghost" data-journal-clear title="Clear the text box without adding it">Clear</button>
      </div>
    </div>
    <div class="journal-list">
      ${entries.length ? sessions.map((s) => `${sessions.length > 1 || s.number ? journalSessionHead(doc, s) : ''}${s.entries.slice().reverse().map((e) => journalEntryRow(doc, e, ui, numbers)).join('')}`).join('')
        : '<p class="empty-state">No entries yet. Write one above; scenes and oracle rolls also land here.</p>'}
    </div>`;
}

// The Navigator's "Generators" section (workspace/index.js's
// navigatorBodyHtml) — the one-click roll-a-thing buttons that used to sit
// under the Journal compose box. Each still writes its result into the
// Journal (same shell.js handlers, same data-* attributes). Collapsed by
// default, same section header as Contracts just below it. Advance Faction
// Turns shows only while the profile has Faction Events on (ui.factionsActive).
// Now the generator buttons inside the Navigator's "Need inspiration?"
// group (direct request, 2026-12-30). Each result is added to the Encounter Notes (2026-12-31).
export function generatorButtonsHtml(ui, doc) {
  // A fantasy campaign's job is a quest (direct request, 2026-11-09).
  const settings = (doc && doc.settings) || {};
  const quest = isFantasyGenre(settings.statRuleset === 'ironsworn' ? 'fantasy' : settings.genrePack);
  return `<button type="button" class="chip sm" data-generate-mission title="Roll a ${quest ? 'quest' : 'job'}: payout/deadline scaled by the current Threat, plus a complication. Added to the Encounter Notes">${uiIcon('dices')} Generate ${quest ? 'Quest' : 'Mission'}</button>
      ${ui.factionsActive === false ? '' : `<button type="button" class="chip sm" data-advance-faction-turns title="Advance every tracked faction's pressure by one tick and roll a rumor for each. Added to the Encounter Notes">${uiIcon('dices')} Advance Faction Turns</button>`}
      <button type="button" class="chip sm" data-generate-creature title="Roll a creature concept: origin, movement, trait, and threat. Added to the Encounter Notes">${uiIcon('dices')} Creature Concept</button>
      <button type="button" class="chip sm" data-generate-site title="Roll a site concept: a feature, a danger, and a wonder. Added to the Encounter Notes">${uiIcon('dices')} Site Concept</button>
      <button type="button" class="chip sm" data-generate-seed title="Roll an adventure seed: a hook, a twist, and a complication. Added to the Encounter Notes">${uiIcon('dices')} Adventure Seed</button>`;
}

// A journal entry is read-only display by default; the ✎ icon (next to the
// existing ✕ delete) swaps it for a real mention-editor, same rich-text/
// @mention capability every other field in this app has — it auto-saves on
// blur (onFocusOut's data-journal-edit branch), so "✓ Done" just closes edit
// mode rather than being a separate save step.
// While editing, an entry also shows its session number and in-world date
// (saved on change), and a session's marker shows who came, as toggle chips.
function journalEntryMetaEdit(doc, e, numbers) {
  const n = (numbers && numbers.get(e.id)) || 0;
  const members = e.sessionMarker ? sessionAttendeeChoices(doc) : [];
  const came = new Set(e.attendees || []);
  return `<div class="journal-entry-fields">
      <label class="field-label sm">Session
        <input type="number" min="0" step="1" class="journal-session-input" data-journal-session="${esc(e.id)}" value="${n || ''}" ${e.sessionMarker ? 'disabled title="A session’s first entry keeps its number"' : 'title="Leave blank to follow the session before it"'}>
      </label>
      <label class="field-label sm">In-world date
        <input type="text" data-journal-date="${esc(e.id)}" value="${esc(e.inWorldDate || '')}" placeholder="Day 12, 105-1105…" autocomplete="off">
      </label>
      ${e.sessionMarker ? `<div class="field-label sm">Who came
        <div class="entity-chip-row">${members.length ? members.map((m) => `<button type="button" class="chip sm${came.has(m.id) ? ' active' : ''}" data-journal-attendee="${esc(e.id)}::${esc(m.id)}" aria-pressed="${came.has(m.id)}">${esc(m.name || 'Unnamed')}</button>`).join('') : '<span class="dim small">No Party members yet (NPCs tagged #character).</span>'}</div>
      </div>` : ''}
    </div>`;
}

function journalEntryRow(doc, e, ui, numbers) {
  const editing = (ui.journalEditOpen || new Set()).has(e.id);
  const body = editing
    ? `<div class="rich-field">${richToolbarHTML(`journal:${e.id}`, toolbarCollapsed(doc, ui, `journal:${e.id}`), { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-journal-edit="${esc(e.id)}">${buildMentionEditorHTML(doc, e.text)}</div></div>`
    : `<div class="journal-text mention-text${plainText(e.text).length > 140 ? ' is-long' : ''}">${e.isHtml ? e.text : buildMentionEditorHTML(doc, e.text)}</div>`;
  return `
        <div class="journal-entry${e.sessionMarker ? ' journal-entry-session' : ''}">
          <div class="journal-meta">
                <span>${new Date(e.createdAt).toLocaleString()} · ${esc(e.source || 'Journal')}${e.inWorldDate ? ` · <span class="journal-date" title="In-world date">${uiIcon('hourglass')} ${esc(e.inWorldDate)}</span>` : ''}</span>
                <span class="journal-meta-actions">
                  ${editing ? richToolbarToggleHTML(`journal:${e.id}`, toolbarCollapsed(doc, ui, `journal:${e.id}`)) : ''}
                  <button class="icon-btn" data-journal-edit-toggle="${esc(e.id)}" title="${editing ? 'Done editing' : 'Edit'}" aria-label="Edit">${editing ? uiIcon('check') : uiIcon('pencil')}</button>
                  <button class="icon-btn" data-journal-del="${esc(e.id)}" title="Delete" aria-label="Delete">${uiIcon('x')}</button>
                </span>
              </div>
              ${body}
              ${editing ? journalEntryMetaEdit(doc, e, numbers) : ''}
        </div>`;
}

// Grouped, collapsible, searchable oracle tree — categories and groups
// render as native <details>-styled rows (see oracleGroupRow), forced open
// while a search filter is active or the group is in `ui.expandedOracleGroups`
// (ephemeral UI state owned by shell.js, since re-rendering on every roll
// would otherwise reset native <details> open/closed state).
function oracle(doc, ui) {
  const filter = ui.oracleFilter || '';
  const tagFilter = ui.oracleTagFilter || null;
  // Direct bug report: "The new oracle groups for Ironsworn do not show in
  // the Oracle panel. They should show when the default ruleset is
  // Ironsworn." The Ironsworn Oracle groups live only in
  // FANTASY_FULL_TABLES, keyed off genrePack, not statRuleset — a
  // genrePack that drifted (or a pre-existing profile that picked
  // Ironsworn before shell.js's own stat-ruleset handler learned to sync
  // Genre Pack for it too) would otherwise show no Ironsworn content at
  // all, not just mis-grouped content. Fall back to 'fantasy' directly
  // whenever the active ruleset is Ironsworn, regardless of what
  // settings.genrePack itself currently says.
  const genrePack = (doc.settings && doc.settings.statRuleset) === 'ironsworn' ? 'fantasy' : (doc.settings && doc.settings.genrePack);
  const rawTables = tablesWithOverrides(doc.oracles && doc.oracles.overrides, genrePack);
  // Settings -> Factions tab's "Allow Faction-related Oracles" checkbox —
  // pruned from the browse tree only (Faction Events/Faction Conflict roll
  // from rawTables/tablesWithOverrides() directly elsewhere, unaffected).
  const tables = doc.settings && doc.settings.factionOraclesEnabled === false ? excludeFactionOracleTables(rawTables) : rawTables;
  // Direct follow-up request: "adjust the sci-fi genre to fantasy
  // equivalents for oracle section header and subheader descriptions" —
  // the fantasy pack gets its own genre-appropriate grouping/labeling
  // (ORACLE_GROUPS_FANTASY, data/oracleGroups.js) instead of the default,
  // sci-fi-worded ORACLE_GROUPS every other pack still uses.
  const tree = buildGroupedOracleTree(tables, isFantasyGenre(genrePack) ? ORACLE_GROUPS_FANTASY : undefined);
  // A field's 🔮 link (docs/adr/0016-oracle-tags-and-field-links.md) sets
  // oracleTagFilter instead of the free-text oracleFilter — the two modes
  // are mutually exclusive (typing in the search box clears the tag
  // filter, shell.js), so only one prune pass ever runs.
  const filtered = (tagFilter && tagFilter.length) ? filterOracleTreeByTags(tree, doc, tagFilter) : filterOracleTree(tree, filter);
  const forceOpen = !!filter.trim() || !!(tagFilter && tagFilter.length);
  const expanded = ui.expandedOracleGroups || new Set();
  const editorOpen = ui.oracleEditorOpen || new Set();
  const tagEditorOpen = ui.oracleTagEditorOpen || new Set();

  const rows = filtered.map((cat) => oracleGroupRow(doc, cat, forceOpen, expanded, editorOpen, tagEditorOpen, tables, ui.oracleResult)).join('');
  const tagBadge = (tagFilter && tagFilter.length)
    ? `<div class="oracle-tag-filter-badge">Filtered by: ${tagFilter.map((t) => esc(t)).join(', ')} <button class="icon-btn" data-oracle-tag-filter-clear title="Clear filter">${uiIcon('x')}</button></div>`
    : '';
  // ui.oracleRouteToNavigator (shell.js) is true once a Navigator-panel 🔮/
  // chip opened this drawer; a visible banner here so a GM rolling isn't
  // surprised their result landed on Scene Summary instead of the Journal.
  // Selecting a tab other than Oracle or the Navigator, or closing this one,
  // clears the flag — and this banner with it, same render pass.
  const fieldRoute = ui.oracleFieldRoute;
  const routeBanner = fieldRoute
    ? `<div class="oracle-tag-filter-badge oracle-route-banner">${uiIcon('arrow-right')} Rolls here are added to <b>${esc(fieldRoute.label)}</b> and copied <button type="button" class="icon-btn" data-oracle-field-route-clear title="Stop adding rolls to ${esc(fieldRoute.label)}; they go to the Journal again" aria-label="Stop adding rolls to this field">${uiIcon('x')}</button></div>`
    : ui.oracleRouteToNavigator
    ? `<div class="oracle-tag-filter-badge oracle-route-banner">${uiIcon('compass')} Rolls here are added to the Navigator\'s Encounter Notes (for Journal) instead of the Journal, until you select a tab or panel other than Oracle or the Navigator.</div>`
    : '';
  // The Table switch: the rolled table's whole list in a panel beside this
  // one (shell.js widens the drawer over the next section for it).
  const tableView = !!(doc.settings && doc.settings.oracleTableView);
  const main = `
    <div class="oracle-toolbar">
      <input class="drawer-search" data-oracle-filter value="${esc(filter)}" placeholder="Search oracle tables…">
      <label class="chip sm oracle-table-switch" title="Show the rolled table's list beside this panel, to choose another row"><input type="checkbox" role="switch" data-oracle-table-view ${tableView ? 'checked' : ''}> Table</label>
      <button class="btn ghost sm" data-oracle-collapse-all>Collapse all</button>
    </div>
    ${tagBadge}
    ${routeBanner}
    ${routeBanner ? oracleRouteResultsHtml(ui.oracleRouteResults) : ''}
    <div class="oracle-tree">
      ${rows || '<p class="empty-state">No tables match that search.</p>'}
    </div>
    ${rulebookOracleSection(doc, ui, filter)}`;
  if (!tableView) return main;
  const rollTables = tablesWithOverrides(doc.oracles && doc.oracles.overrides, doc.settings && doc.settings.genrePack);
  return `<div class="oracle-split"><div class="oracle-split-main">${main}</div>${oracleTableViewHtml(rollTables, ui.oracleResult, ui.oracleListTab)}</div>`;
}

// The Results box under the banner (direct request, 2026-12-31): every
// roll made while rolls go to a field or the Scene Summary is added here
// too, in the Scene Summary's format, to copy, clear or add to the Journal.
function oracleRouteResultsHtml(text) {
  return `<div class="oracle-route-results">
    <div class="oracle-route-results-head"><span class="field-label-static">Results</span>
      <button type="button" class="icon-btn" data-oracle-results-copy title="Copy" aria-label="Copy">${uiIcon('copy')}</button>
      <button type="button" class="icon-btn" data-oracle-results-clear title="Clear" aria-label="Clear">${uiIcon('trash-2')}</button>
      <button type="button" class="icon-btn" data-oracle-results-journal title="Add to Journal" aria-label="Add to Journal"><span aria-hidden="true">${uiIcon('arrow-right')}${uiIcon('book-open')}</span></button>
    </div>
    <textarea rows="4" data-oracle-results placeholder="Rolls made here are added to this box too.">${esc(text || '')}</textarea>
  </div>`;
}

// The Rulebook section of the Oracle panel (direct request, 2026-12-25):
// the roll tables read from the books in play (domain/rulebookLibrary.js),
// filed by part of play and chapter, each rolled with its own ranges or
// opened as a list to choose a row; and the Glossary, every rule that
// gives a modifier, searchable. Nothing shows until a book has been read.
function rulebookOracleSection(doc, ui, filter = '') {
  const books = activeRulebooks(doc);
  if (!books.length) return '';
  const store = ui.rulebookTables || {};
  const tab = ui.rbOracleTab === 'glossary' ? 'glossary' : 'tables';
  const unread = books.filter((b) => !store[b.id] || store[b.id].failure);
  const unreadNote = unread.length ? `<p class="dim small">${unread.map((b) => `<b>${esc(b.short)}</b>${store[b.id] && store[b.id].failure ? `: ${esc(store[b.id].failure)}` : ' not read yet'}`).join('; ')}. ${unread.map((b) => `<button type="button" class="btn ghost sm" data-rb-scan="${esc(b.id)}" ${(ui.rbScanning || new Set()).has(b.id) ? 'disabled' : ''}>${uiIcon('lock')} Unlock ${esc(b.short)}</button>`).join(' ')}</p>` : '';
  const head = `<div class="statblock-head oracle-rb-head"><h4>${uiIcon('book-open')} Rulebook ${helpTip('Read from your own copy of each rulebook on this device, never sent anywhere. Roll a table with its own ranges, or open it to choose a row. The Glossary lists every rule that gives a modifier.')}</h4>
    <div class="settings-tab-bar"><button type="button" class="btn ghost sm ${tab === 'tables' ? 'active' : ''}" data-rb-tab="tables">Tables</button><button type="button" class="btn ghost sm ${tab === 'glossary' ? 'active' : ''}" data-rb-tab="glossary">Glossary</button></div></div>`;
  if (tab === 'glossary') return `<div class="oracle-rb">${head}${unreadNote}${rulebookGlossaryHtml(doc, ui)}</div>`;
  const q = String(filter || '').trim().toLowerCase();
  const tables = campaignRulebookTables(doc, store).filter((t) => !q || t.title.toLowerCase().includes(q) || t.rows.some((r) => r.text.toLowerCase().includes(q)));
  const open = ui.rbOracleOpen || new Set();
  const res = ui.rbOracleResult;
  const tableHtml = (t) => {
    const key = `${t.bookId}::${t.id}`;
    const isOpen = open.has(key) || (q && tables.length <= 6);
    const rowsHtml = isOpen ? `<ol class="oracle-rb-rows">${t.rows.map((r, i) => {
      const range = rowRange(r);
      const on = res && res.key === key && res.rowIndex === i;
      return '<li><button type="button" class="oracle-rb-row' + (on ? ' active' : '') + '" data-rb-table-pick="' + esc(key) + '::' + i + '" title="Choose this row"><span class="oracle-rb-range">' + esc(range) + '</span> ' + esc(r.text) + '</button></li>';
    }).join('')}</ol>` : '';
    return `<div class="oracle-rb-table">
      <div class="oracle-rb-table-head">
        <button type="button" class="party-section-toggle" data-rb-table-toggle="${esc(key)}">${isOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(t.title)}</button>
        <span class="dim small">${esc(t.dice.toUpperCase())} · ${esc(t.book)} p.${t.page}${t.covers ? '' : ' · part of the table'}</span>
        <button type="button" class="icon-btn" data-rb-table-roll="${esc(key)}" title="Roll ${esc(t.title)}" aria-label="Roll ${esc(t.title)}">${uiIcon('dices')}</button>
      </div>${rowsHtml}</div>`;
  };
  const groups = GLOSSARY_CATEGORIES.map((c) => {
    const list = tables.filter((t) => (t.category || 'other') === c.key);
    if (!list.length) return '';
    const bySection = new Map();
    for (const t of list) { const s = t.book + ' · ' + (t.sectionLabel || 'Other'); if (!bySection.has(s)) bySection.set(s, []); bySection.get(s).push(t); }
    return `<details class="oracle-rb-group" ${q ? 'open' : ''}><summary><b>${esc(c.label)}</b> <span class="dim small">${list.length}</span></summary>
      ${[...bySection.entries()].map(([s, ts]) => '<h5 class="entity-group-sub-head">' + esc(s) + '</h5>' + ts.map(tableHtml).join('')).join('')}</details>`;
  }).join('');
  return `<div class="oracle-rb">${head}${unreadNote}${groups || (Object.keys(store).length ? '<p class="dim small">No rulebook tables match that search.</p>' : '')}</div>`;
}

// The Glossary: each rule that gives a modifier, searchable and by part of
// play, with its modifiers as badges and where it is in the book.
function rulebookGlossaryHtml(doc, ui) {
  const all = currentGlossary();
  const list = searchGlossary(all, ui.rbGlossaryQuery, { category: ui.rbGlossaryCategory || '' });
  const shown = list.slice(0, 200);
  const encId = activeSceneEncounterId(doc);
  const rows = shown.map((g) => `<div class="oracle-rb-glossary-row">
      <div><b>${esc(g.term)}</b> ${modBadges(g.mods)}
        ${encId ? '<button type="button" class="icon-btn" data-battle-condition-add-glossary="' + esc(g.id) + '" title="Add to the current Encounter\'s Battle Conditions" aria-label="Add to Battle Conditions">' + uiIcon('plus') + '</button>' : ''}</div>
      <div class="small">${esc(g.text)}</div>
      <div class="dim small">${esc([g.book, g.table, g.page ? 'p.' + g.page : ''].filter(Boolean).join(' · '))}</div>
    </div>`).join('');
  return `<div class="oracle-rb-glossary-tools">
      <input class="drawer-search" data-rb-glossary-query value="${esc(ui.rbGlossaryQuery || '')}" placeholder="Search the glossary…">
      <select data-rb-glossary-category aria-label="Part of play"><option value="">All</option>${GLOSSARY_CATEGORIES.map((c) => '<option value="' + c.key + '"' + (ui.rbGlossaryCategory === c.key ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('')}</select>
    </div>
    <div class="oracle-rb-glossary">${rows || '<p class="dim small">Nothing in the glossary matches.</p>'}${list.length > shown.length ? '<p class="dim small">' + (list.length - shown.length) + ' more: narrow the search.</p>' : ''}</div>`;
}

// The panel beside the Oracle panel: every row of the table the last roll
// came from, the rolled row marked. Choosing another row makes it the
// result (shell.js's pickOracleRow). A group roll puts each of its tables on
// its own tab (`activeLabel`, shell.js's oracleListTab; the first by default).
function oracleTableViewHtml(tables, res, activeLabel) {
  const choices = res && res.roll ? rollChoices(tables, res.key.split('>'), res.roll) : [];
  // Title row: the rolled path, and at its right copy / add to Journal for
  // the latest results (shell.js's data-oracle-list-copy/-journal).
  const head = res && res.roll ? `<div class="oracle-table-view-head">
      <h3 class="oracle-table-view-title">${esc(res.key.split('>').join(' › '))}</h3>
      <span class="oracle-table-view-actions">
        <button type="button" class="icon-btn" data-oracle-list-copy title="Copy the latest results" aria-label="Copy the latest results">${uiIcon('copy')}</button>
        <button type="button" class="icon-btn" data-oracle-list-journal title="Copy the latest results and add them to the Journal as a new entry" aria-label="Add the latest results to the Journal">${uiIcon('book-open')}</button>
      </span>
    </div>` : '';
  const n = Math.max(0, choices.findIndex((c) => c.label === activeLabel));
  const c = choices[n];
  const tabs = choices.length > 1
    ? `<div class="oracle-list-tabs" role="tablist" aria-label="Tables in this roll">${choices.map((t, i) => `
        <button type="button" class="oracle-list-tab${i === n ? ' active' : ''}" role="tab" aria-selected="${i === n}" data-oracle-list-tab="${esc(t.label)}" title="${esc(t.label)}: ${esc(String(t.values[t.index] ?? ''))}">${esc(t.label)}</button>`).join('')}
      </div>`
    : '';
  const list = c ? `
    <ol class="oracle-pick-list" data-oracle-list data-keep-scroll="oracle-list-${n}"${choices.length > 1 ? ' role="tabpanel"' : ''}>
      ${c.values.map((v, i) => {
        const picked = i === c.index;
        return `<li><button type="button" class="oracle-pick${picked ? ' is-picked' : ''}" data-oracle-pick="${c.label ? `${esc(c.label)}::` : ''}${i}"${picked ? ' aria-current="true"' : ''} title="${picked ? 'The rolled result' : 'Use this row instead'}"><span class="oracle-pick-num">${i + 1}</span><span class="oracle-pick-text">${esc(String(v))}</span></button></li>`;
      }).join('')}
    </ol>` : '';
  const body = list || `<p class="empty-state">${res && res.roll ? 'That table is no longer here.' : 'Roll a table to see its list here, with the rolled row marked. Choose another row to use it instead.'}</p>`;
  return `<aside class="oracle-table-view" aria-label="Rolled table">${head}${tabs}${body}</aside>`;
}

// Each table row's own entries editor (Phase 8, "oracle table editor") is
// collapsed behind an ✎ toggle by default, same footprint-saving pattern as
// the statblock "+ Add" row and Documents' tag editor — most tables are
// looked at to roll, not to edit, so the row stays compact until asked.
function oracleTableEditor(doc, node, key) {
  const entries = node.values;
  const rows = entries.map((v, i) => `
    <div class="oracle-entry-row">
      <input class="oracle-entry-input" data-oracle-entry-value="${esc(key)}::${i}" value="${esc(v)}">
      <button class="icon-btn" data-oracle-entry-remove="${esc(key)}::${i}" title="Remove entry">${uiIcon('x')}</button>
    </div>`).join('');
  const overridden = hasOracleOverride(doc, node.path);
  return `
    <div class="oracle-editor">
      ${rows}
      <div class="oracle-entry-add">
        <input class="oracle-entry-input" data-oracle-entry-new="${esc(key)}" placeholder="Add an entry…">
        <button class="icon-btn" data-oracle-entry-add="${esc(key)}" title="Add entry">${uiIcon('plus')}</button>
      </div>
      ${overridden ? `<button class="btn ghost sm" data-oracle-reset="${esc(key)}">${uiIcon('rotate-ccw')} Reset to default</button>` : ''}
    </div>`;
}

// Oracle tags (docs/adr/0016-oracle-tags-and-field-links.md) are hidden by
// default — revealed only via the 🏷 icon next to ✎, same "collapsed until
// asked" posture as the entries editor above. Locked tags (referenced by
// an entity-field link, data/entityFieldOracleLinks.js) show a 🔒 instead
// of a ✕ — visible, not hidden, so a GM understands why it's stuck rather
// than wondering where the remove button went (same "flag, don't silently
// drop" posture Phase 7's relationship-flagging already established).
function oracleTagEditor(doc, node, key, tables) {
  const tags = getOracleTags(doc, node.path);
  const vocab = listOracleTagVocabulary(doc, tables);
  const chips = tags.map((t) => {
    const locked = isOracleTagLocked(t);
    return `<span class="tag-chip">${esc(t)} ${locked
      ? `<span class="icon-btn" title="Locked — used by an entity field link">${uiIcon('lock')}</span>`
      : `<button class="icon-btn" data-oracle-tag-remove="${esc(key)}::${esc(t)}" title="Remove tag">${uiIcon('x')}</button>`}</span>`;
  }).join('');
  return `
    <div class="tag-editor oracle-tag-editor">
      <div class="tag-editor-head">
        <span class="field-label-static">Tags</span>
        <input class="doc-tag-input" data-oracle-tag-input="${esc(key)}" list="oracle-tag-list" placeholder="add tag…">
      </div>
      <datalist id="oracle-tag-list">${vocab.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
      <div class="tag-chips">${chips || '<span class="dim small">None yet.</span>'}</div>
    </div>`;
}

// The last roll, under the row it came from: the result is the largest text
// in the panel, the number rolled in mono beside it.
function oracleResultHtml(res, key) {
  if (!res || res.key !== key || !res.roll) return '';
  const num = (r) => (Number.isInteger(r.index) ? `<span class="oracle-result-roll">${r.index + 1}<span class="dim">/${r.size}</span></span>` : '');
  const { roll } = res;
  const body = roll.lines
    ? `<dl class="oracle-result-lines">${roll.lines.map((l) => `<dt>${esc(l.label)} ${num(l)}</dt><dd>${esc(l.result)}</dd>`).join('')}</dl>`
    : `${num(roll)}<div class="oracle-result-value">${esc(roll.result)}</div>`;
  return `<div class="oracle-result" role="status">${body}<span class="oracle-result-actions"><button type="button" class="icon-btn" data-oracle-list-copy title="Copy this result" aria-label="Copy this result">${uiIcon('copy')}</button><button type="button" class="icon-btn oracle-result-clear" data-oracle-result-clear title="Clear this result" aria-label="Clear this result">${uiIcon('x')}</button></span></div>`;
}

function oracleGroupRow(doc, node, forceOpen, expanded, editorOpen, tagEditorOpen, tables, result) {
  const key = node.path ? node.path.join('>') : node.label;
  const open = forceOpen || expanded.has(key);
  if (node.kind === 'table') {
    const editing = editorOpen.has(key);
    const taggingOpen = tagEditorOpen.has(key);
    return `
      <div class="oracle-row-wrap">
        <div class="oracle-row">
          <span class="oracle-label">${esc(node.label)} <span class="dim">(${node.values.length})</span></span>
          <span class="oracle-row-actions">
            <button class="icon-btn" data-oracle-tag-toggle-editor="${esc(key)}" title="${taggingOpen ? 'Hide tags' : 'Tags'}" aria-label="Tags">${uiIcon('tag')}</button>
            <button class="icon-btn" data-oracle-edit-toggle="${esc(key)}" title="${editing ? 'Close editor' : 'Edit entries'}" aria-label="Edit entries">${uiIcon('pencil')}</button>
            <button class="icon-btn" data-roll="${esc(key)}" title="Roll" aria-label="Roll">${uiIcon('dices')}</button>
          </span>
        </div>
        ${oracleResultHtml(result, key)}
        ${taggingOpen ? oracleTagEditor(doc, node, key, tables) : ''}
        ${editing ? oracleTableEditor(doc, node, key) : ''}
      </div>`;
  }
  const childRows = node.children.map((c) => oracleGroupRow(doc, c, forceOpen, expanded, editorOpen, tagEditorOpen, tables, result)).join('');
  const rollGroupBtn = node.kind === 'group'
    ? `<button class="icon-btn" data-roll-group="${esc(key)}" title="Roll every table in this group" aria-label="Roll group">${uiIcon('dices')}</button>` : '';
  // Source suffix is a display-only lookup keyed by the top-level SCENE_TABLES
  // key (node.path.length === 1) — never touches node.label/path themselves,
  // which rollGroup dispatch and filterOracleTree search still key off of.
  const source = node.kind === 'group' && node.path && node.path.length === 1 ? ORACLE_TABLE_SOURCES[node.path[0]] : null;
  return `
    <div class="oracle-group ${node.kind}">
      <div class="oracle-group-bar"><button class="oracle-group-head" data-oracle-toggle="${esc(key)}">
        <span class="oracle-toggle-caret">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')}</span>
        <span class="oracle-group-label">${node.path ? esc(node.label) : iconText(esc(node.label))}${source ? ` <span class="dim">(${esc(source)})</span>` : ''}</span>
      </button>${rollGroupBtn}</div>
      ${oracleResultHtml(result, key)}
      ${open ? `<div class="oracle-group-children">${childRows}</div>` : ''}
    </div>`;
}

// Settings tabs (UX batch) — the 12 sections below were one long scroll;
// grouped here into 4 topical tabs (a purely cosmetic regrouping, no
// section's own content/behavior changed). ui.settingsTab is ephemeral,
// default 'general'. Each tab's content array is evaluated lazily (a
// thunk, not a pre-rendered string) so switching tabs doesn't pay the
// cost of rendering the other three.
// Settings restructuring (ruleset-grouped tabs, direct follow-up request):
// 'turn-steps'/'crew-tasks'/'genre-rules' folded into 'ruleset-profile-
// editor' (label "Rulesets") as its own internal sub-tab bar — see
// rulesetsSection(). Tab id kept as-is (only the label changed) so nothing
// that jumps here directly (data-settings-tab="ruleset-profile-editor")
// needs updating. New 'factions' tab carries Faction Pacing (moved from
// General) plus the new Faction-oracles-visibility checkbox.
const SETTINGS_TABS = [
  { id: 'general', label: 'General' },
  { id: 'dice', label: 'Dice' },
  { id: 'campaigns', label: 'Campaigns' },
  // Direct follow-up request: "Change the term reference of ruleset to
  // Module" — tab id kept as-is (ruleset-profile-editor), only the label
  // changed, same posture as the earlier phase-tracking-field rename note
  // just below (src/core/buildInfo.js's own precedent: nothing that jumps
  // here directly by id needs updating when only a display label moves).
  { id: 'ruleset-profile-editor', label: 'Modules' },
  { id: 'trade-economy', label: 'Trade & Economy' },
  { id: 'factions', label: 'Factions' },
  { id: 'reference-tools', label: 'Reference Tools' },
  { id: 'licenses', label: 'Licenses' },
];

// The Rulesets tab's own internal sub-tab bar (new precedent — reuses the
// same `settings-tab-bar` CSS class World Tracker/Colony already use at
// drawer-top-level, just nested one level deeper here).
const RULESETS_SUB_TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'turn-steps', label: 'Turn Step' },
  { id: 'crew-tasks', label: 'Crew Tasks' },
];

function settings(doc, ui = {}) {
  const info = ui.storageInfo || { campaignBytes: 0, hasBackup: false, backupBytes: 0 };
  const activeTab = SETTINGS_TABS.some((t) => t.id === ui.settingsTab) ? ui.settingsTab : 'general';
  const tabBar = `<div class="settings-tab-bar">${SETTINGS_TABS.map((t) => `
    <button class="btn ghost sm ${t.id === activeTab ? 'active' : ''}" data-settings-tab="${t.id}" aria-selected="${t.id === activeTab}">${esc(t.label)}</button>`).join('')}</div>`;

  const sections = {
    general: () => `
      <div class="settings-group">
        ${sectionHeadRow('h3', 'Data Management', 'settings-data')}
        ${helpBody('settings-data', "Everything is stored in this browser. Export a backup or bind a file in a OneDrive-synced folder. Imported documents (Documents drawer's \"Import File(s)\") live in this browser's own local storage, separate from the campaign file itself — check \"Include DOC library\" below to carry them along when moving to another device.", ui)}
        <label class="chip sm"><input type="checkbox" data-export-include-attachments ${ui.exportIncludeAttachments ? 'checked' : ''}> Include DOC library related to this campaign in this export</label>
        <p class="dim small">${ui.exportIncludeAttachments
          ? (ui.exportAttachmentsPreview ? `${ui.exportAttachmentsPreview.count} file${ui.exportAttachmentsPreview.count === 1 ? '' : 's'}, ${formatBytes(ui.exportAttachmentsPreview.bytes)} — this export will be that much larger.` : 'Checking what’s on this device…')
          : 'Off by default: keeps the export small. Turn on when moving to a new device so imported documents open there too.'}</p>
        <div class="btn-col">
          <button class="btn" data-export-campaign>Export Campaign JSON</button>
          <label class="btn ghost file-btn">Import Campaign JSON<input type="file" accept=".json,application/json" data-import-campaign hidden></label>
          <button class="btn ghost" data-bind-file>Bind Save File / OneDrive</button>
        </div>
        <p class="dim small storage-usage">Campaign size: ${formatBytes(info.campaignBytes)}${info.hasBackup ? ` · backup: ${formatBytes(info.backupBytes)}` : ' · no backup saved yet'}</p>
        ${info.hasBackup ? `<button class="btn ghost" data-restore-backup title="Replaces the current campaign with the last save that persisted before this one">${uiIcon('rotate-ccw')} Restore last backup</button>` : ''}
      </div>
      <div class="settings-group">
        <h4 style="margin-top: var(--sp-3);">Export/Import Docs separately</h4>
        ${helpTip(`Import/Export PDFs in the active Doc Library live in this browser's own storage, separate from the campaign file — bundle them as a zip to carry to another browser.`)}
        <div class="btn-col">
          <button class="btn ghost" data-ref-library-export title="Download every imported Reference Library doc, plus your title/tag edits, as one zip">${uiIcon('download')} Export Library</button>
          <label class="btn ghost file-btn">${uiIcon('upload')} Import Library<input type="file" data-ref-library-import accept=".zip,.json,application/zip,application/json" hidden></label>
        </div>
      </div>
      ${contentPackSection(ui)}
      ${sourcebookTocSection(doc, ui)}
      <div class="settings-group">
        ${sectionHeadRow('h3', 'Editor preferences', 'settings-editor')}
        <label class="chip sm"><input type="checkbox" data-settings-toolbar-default ${doc.settings.toolbarCollapsedByDefault ? 'checked' : ''}> Rich-text formatting toolbars start collapsed</label>
        ${helpTip(`Every field's own toolbar (Journal, Overview, Guide, …) still has its own arrow to override this per-field for the rest of the session.`)}
      </div>
      <div class="settings-group">
        ${sectionHeadRow('h3', 'Companion tools', 'settings-companion')}
        ${helpBody('settings-companion', "GMAtlas tracks character sheets in-app, ruleset-aware. For full character-building wizards this app doesn't replicate, the community Crew Link tool is one Ironsworn/Starforged option:", ui)}
        <div class="btn-col">
          <a class="btn ghost" href="https://starforged-crew-link.scottbenton.dev" target="_blank" rel="noreferrer">Open Crew Link ${uiIcon('external-link')}</a>
        </div>
        ${helpTip(`Opens in a new tab — never embedded, so it can't get stuck behind an in-app frame.`)}
      </div>
      <div class="settings-group">
        <h3>Build</h3>
        <p class="dim small">v${esc(BUILD.version)} — ${esc(BUILD.label)}</p>
      </div>`,
    dice: () => dice3dSettingsSection(doc, ui),
    campaigns: () => campaignsSection(doc, ui),
    'ruleset-profile-editor': () => rulesetsSection(doc, ui),
    'trade-economy': () => `
      <p class="dim small">Trade Economy Model moved to <b>Rulesets</b> — it's a Rules Profile setting now.</p>`,
    factions: () => factionsSettingsSection(doc, ui),
    'reference-tools': () => `
      ${mechanicsIndexSection(doc, ui)}`,
    licenses: () => licensesSection(doc, ui),
  };

  return `${tabBar}${sections[activeTab]()}`;
}

// --- Settings: Bestiary statblock templates (the "future-state" field-
// manifest engine: game system, field kind, roll method, and sort order,
// each editable here — see domain/statblockTemplates.js). ------------------
const ROLL_METHODS = [
  { id: 'none', label: 'None (no roll)' },
  { id: 'action', label: 'Starforged/Ironsworn (d6 + value vs 2d10)' },
  { id: 'flat', label: 'Five Parsecs from Home (d6 + value vs target)' },
  { id: 'traveller', label: 'Traveller (2d6 + value vs target)' },
  { id: 'd20', label: 'D&D 5e (d20 + value, no fixed target)' },
  { id: 'd20-score', label: 'D&D 5e Ability Score (d20 + score modifier)' },
  // Add more models here (and in domain/dice.js) as other planned systems —
  // 5PFH Planetfall, Stars Without Number — get authored roll mechanics.
];
const FIELD_KINDS = [
  { id: 'text', label: 'Text' },
  { id: 'attribute', label: 'Attribute (editable stat)' },
  { id: 'track', label: 'Track (progress bar)' },
];
const FIELD_FORMATS = [
  { id: 'sign', label: '+/- (Starforged-style, "+3")' },
  { id: 'inches', label: 'Inches (5PFH Speed-style, 3")' },
  { id: 'plain', label: 'Plain number ("3")' },
];

// Rules Constitution (docs/adr/0002, docs/adr/0032): which external
// ruleset (or GMAtlas Core) is the GM's chosen content provider per
// gameplay area. Every row now renders a real `<select>` — but only the
// Factions row's choice actually changes app behavior right now
// (data/factionRulesProviders.js reads the exact same settings key); every
// other row just records a stated preference for the still-future Phase 9
// Activity -> Rules Lens recommender, called out explicitly below so a GM
// doesn't assume the whole table is already live.
// Ruleset Profile Editor (design/adr/rules-profiles-multi-campaign.md):
// reusing rulesConstitutionSection/tradeEconomyModelSection verbatim below
// for every ruleset field a Rules Profile now owns instead of the campaign
// document. Those two functions only ever read `doc.settings.*`; wrapping
// the profile draft BEING EDITED (which may not be the active campaign's
// own profile, and may hold unsaved edits) into a doc-shaped object lets
// them run completely unmodified.
function profileAsSettingsDoc(doc, profile) {
  return { ...doc, settings: { ...doc.settings, ...profile.ruleset } };
}

// The Dice settings tab (direct follow-up request: "add a settings tab for
// selecting dice type and color options that can be configurable") — the
// 3D-animation on/off toggle (moved out of General's own catch-all group,
// see its own comment history there) plus a theme <select>, a row of
// quick-pick color swatches (direct follow-up request: "add dice color
// options including maroon, pink and dark green" — DICE_3D_COLOR_PRESETS,
// data/dice3dThemes.js), and a native color picker for anything else.
// Theme options come straight from data/dice3dThemes.js (each a real
// vendored dice-box theme folder — adding a theme means one entry there,
// never a change here); dice3dColor stays '' (this theme's own built-in
// default color) until a GM actually picks one, and the native picker's
// value falls back to a sane visible default (#2e8555, dice-box's own
// stock default) rather than showing a browser's default black when
// nothing's been chosen yet.
function dice3dSettingsSection(doc, ui) {
  const currentTheme = findDice3dTheme(doc.settings.dice3dTheme);
  const currentColor = (doc.settings.dice3dColor || '').toLowerCase();
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', '3D Dice', 'settings-dice3d')}
      <label class="chip sm"><input type="checkbox" data-settings-dice3d ${doc.settings.dice3dEnabled ? 'checked' : ''}> Roll animated 3D dice</label>
      ${helpBody('settings-dice3d', "The same physics-based 3D dice module Iron Fellowship/Crew-Link uses, for statblock rolls, the floating dice roller, single-table Oracle draws, and Colony's Lifeform Encounters roll. Only works when this app is served over http(s) (npm run serve) — a file:// double-click always falls back to the instant 2D result, same as this app's PDF-scanning features. Turn this off if the ~1s animation slows down rapid-fire rolling; the outcome is identical either way.", ui)}
      <label class="field-label">Dice type
        <select data-settings-dice3d-theme>${DICE_3D_THEMES.map((t) => `<option value="${esc(t.id)}" ${t.id === currentTheme.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select>
      </label>
      <label class="field-label">Dice color
        <div class="dice3d-color-swatches">
          ${DICE_3D_COLOR_PRESETS.map((c) => `<button type="button" class="dice3d-color-swatch ${c.hex.toLowerCase() === currentColor ? 'active' : ''}" style="background:${esc(c.hex)}" data-dice3d-color-preset="${esc(c.hex)}" title="${esc(c.label)}" ${currentTheme.supportsColor ? '' : 'disabled'} aria-label="${esc(c.label)}"></button>`).join('')}
        </div>
        <input type="color" data-settings-dice3d-color value="${esc(doc.settings.dice3dColor || '#2e8555')}" ${currentTheme.supportsColor ? '' : 'disabled'}>
      </label>
      ${currentTheme.supportsColor
        ? '<p class="dim small">Applies to the currently selected dice type.</p>'
        : `<p class="dim small">${esc(currentTheme.label)} uses its own fixed printed look and ignores color — pick Default, Smooth, Gemstone, or Rust to use this.</p>`}
    </div>`;
}

// Settings → Campaigns: the dropdown picks which campaign this tab
// CONFIGURES (ui.configCampaignId, shell.js's configCampaignId) — never
// which one is active; only the header switcher changes that. Rename,
// Delete, Profile, CSS Style Template, Plugins and Source Data below all
// act on the configured campaign, and each commit to the active campaign
// shows immediately. Plugins are the configured campaign's OWN assigned
// profile's module-visibility checkboxes, grouped and filtered by that
// profile's Game System Ruleset — the same profile.moduleEnabled the
// Rulesets tab's own flat checklist edits, through the same draft
// (ui.configProfileDraft), committed with Save Profile.
function campaignsSection(doc, ui) {
  const campaigns = ui.campaigns || [];
  const profiles = ui.profiles || [];
  const configured = campaigns.find((c) => c.id === ui.configCampaignId) || campaigns.find((c) => c.active) || null;
  const activeCampaign = campaigns.find((c) => c.active) || null;
  const configDoc = ui.configCampaignDoc || doc;

  // The active campaign can't be deleted (store.deleteCampaign refuses it),
  // so ✕ only appears while configuring a different one.
  const switcherRow = `
    <div class="campaign-switcher-row">
      <select data-campaign-switcher-select aria-label="Campaign">
        ${campaigns.map((c) => `<option value="${esc(c.id)}" ${configured && c.id === configured.id ? 'selected' : ''}>${esc(c.title)}${c.active ? ' (active)' : ''}</option>`).join('')}
      </select>
      ${configured ? `<button type="button" class="icon-btn" data-campaign-rename="${esc(configured.id)}" title="Rename &quot;${esc(configured.title)}&quot;">${uiIcon('pencil')}</button>` : ''}
      ${configured ? `<button type="button" class="btn ghost sm" data-campaign-duplicate="${esc(configured.id)}" title="Downloads a backup of &quot;${esc(configured.title)}&quot;, then makes a new campaign from it with everything in it and the same settings (Rules Profile), and switches to it">${uiIcon('copy')} Duplicate Campaign</button>` : ''}
      ${configured && !configured.active && campaigns.length > 1 ? `<button type="button" class="icon-btn danger" data-campaign-delete="${esc(configured.id)}" title="Downloads a backup, then deletes this campaign and all its data">${uiIcon('x')}</button>` : ''}
    </div>
    ${configured && !configured.active && activeCampaign ? `<p class="dim small">Configuring "${esc(configured.title)}" — "${esc(activeCampaign.title)}" stays the active campaign. Switch from the campaign name in the header.</p>` : ''}`;

  const profilePicker = configured ? `
    <label class="field-label sm campaign-profile-picker">Profile *
      <select data-campaign-reassign-profile="${esc(configured.id)}" required>
        ${profiles.map((p) => `<option value="${esc(p.id)}" ${p.id === configured.profileId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
      </select>
    </label>` : '';

  // How the story is told (design/adr/story-structure.md): moved here from
  // the Navigator's Story card (direct request, 2026-12-10).
  const storyChoice = (configDoc.settings && configDoc.settings.storyStructure) || 'auto';
  const storyPicker = configured ? `
    <label class="field-label sm">Story structure ${helpTip("How this campaign's story is told: Acts and Scenes, or Campaign Turns and Turn Steps. Automatic picks Turns for a game with a turn workflow (5PFH, Five Leagues, Planetfall) and Acts for any other.")}
      <select data-story-mode>${STORY_STRUCTURE_CHOICES.map((c) => `<option value="${c.id}" ${c.id === storyChoice ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>
    </label>` : '';

  // Renaming is the dropdown row's own ✎ (no separate Title field). The old
  // free-text "Setting" field is gone — it drove nothing (settings.genre is
  // still kept in the schema, unused).
  const cssTemplatePicker = `
    <label class="field-label sm">CSS Style Template
      <select data-campaign-css-template>${CSS_TEMPLATES.map((t) => `<option value="${esc(t.id)}" ${t.id === (configDoc.meta.cssTemplate || 'default') ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select>
    </label>`;

  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Campaigns', 'settings-campaigns')}
      ${helpBody('settings-campaigns', "Pick the campaign to configure — everything below applies to it, and changes to the active campaign take effect right away. Picking one here doesn't switch campaigns; use the campaign name in the header for that. Each campaign is fully independent (its own entities, Journal, scenes, ...) and is assigned one Rules Profile — change which one with the Profile dropdown at any time; reassigning never touches that campaign's own data, it only changes which module/visible-plugins/Storyboard-positions it reads. Rename with the pencil; start a new one from the campaign name's menu in the header (+ Start New Campaign). Edit a profile's own contents in Modules.", ui)}
      ${campaigns.length ? switcherRow : '<p class="dim small">No campaigns yet.</p>'}
      ${profilePicker}
      ${storyPicker}
      ${cssTemplatePicker}
    </div>
    ${campaignModuleChecksSection(ui)}
    ${sourceDataSection(configDoc, ui)}`;
}

// The module-specific subheader grouping (direct instruction): "Campaign"/
// "World" (GATEABLE_MODULES' colony/world-tracker) only for a Five Parsecs
// From Home profile, "Hexcrawl"/"Dungeon Crawl" only for Five Leagues from
// Borderlands — checked against the profile's own Game System Module (statRuleset)
// directly (RULESETS ids '5pfh'/'fiveleagues'), not the broader Genre-Pack-
// level matchesProfileRuleset used for packs/templates/turn-step-lists,
// since "Module = Five Parsecs From Home" means the specific active
// module, not just "any sci-fi profile." "Trade"/"Battlemap"/"Graph"/
// "Faction Events" always show, regardless of module. Direct follow-up
// request ("change the term reference of ruleset to Module... rename
// 'modules' used presently for trade, battlemap, etc to 'plugins'"): this
// function/its own data-module-* attributes and GATEABLE_MODULES/
// moduleEnabled (schema.js) all keep their internal names — only the
// user-facing labels below changed, same "swap the LABEL only" posture as
// bestiaryTerm/locationHierarchyTerms.
function campaignModuleChecksSection(ui) {
  const activeProfile = (ui.profiles || []).find((p) => p.id === ui.configProfileId);
  const draft = ui.configProfileDraft;
  if (!activeProfile || !draft) return '';
  const dirty = !!ui.configProfileDraftDirty;
  const statRuleset = draft.ruleset.statRuleset;
  const check = (id) => `
    <label class="chip sm"><input type="checkbox" data-module-enabled-toggle="${id}" data-module-profile-id="${esc(activeProfile.id)}" ${draft.moduleEnabled[id] !== false ? 'checked' : ''}> ${esc((drawerMeta(id) || {}).label || id)}</label>`;
  const rulesetSpecific = [
    statRuleset === '5pfh' ? `${check('colony')}${check('world-tracker')}` : '',
    statRuleset === 'fiveleagues' ? `${check('hexcrawl')}${check('dungeoncrawl')}` : '',
  ].join('');
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Plugins', 'settings-campaign-modules')}
      ${helpBody('settings-campaign-modules', "Which plugins this campaign's own assigned profile shows — the same setting as the Modules tab's own \"Visible plugins\" checklist, just grouped by module here.", ui)}
      ${rulesetSpecific ? `<h4>Module-specific</h4><div class="module-enable-checks">${rulesetSpecific}</div>` : ''}
      <h4>General Plugins</h4>
      <div class="module-enable-checks">${check('trade')}${check('battlemap')}${check('graph')}${check('faction-events')}${check('wiki')}</div>
      ${profileDraftSaveBar(activeProfile, dirty)}
    </div>`;
}

// Ruleset Profile Editor (design/adr/rules-profiles-multi-campaign.md,
// direct follow-up request): select a profile, then edit everything it
// owns — ruleset fields, Rules Constitution/Game System Activation, which
// modules are visible, and what fills the Storyboard's three positions.
// Edits a DRAFT (shell.js's profileDrafts, threaded through as
// ui.profileDraft/ui.profileDraftDirty) — nothing applies to any real
// campaign until Save is clicked (data-profile-draft-save); Discard
// Changes (data-profile-draft-cancel) reverts the form to the last-saved
// value. Every campaign using this profile picks up a saved edit
// immediately (store.updateProfile's notify() re-renders the whole shell),
// since a profile is shared state, not per-campaign-duplicated.
// Shared by Ruleset Profile Editor and the Turn Step tab — both edit the
// SAME draft (shell.js's profileDrafts), so one Save/Discard bar covers
// edits made from either tab. Only shown once an edit has actually been
// made — hidden again the instant it's Saved or Discarded (direct
// follow-up request).
function profileDraftSaveBar(editingProfile, dirty) {
  if (!dirty || !editingProfile) return '';
  return `
    <div class="settings-group profile-draft-bar dirty">
      <p class="dim small">● Unsaved changes. Editing "${esc(editingProfile.name)}" — nothing below applies to any campaign until you Save.</p>
      <div class="btn-col-row">
        <button class="btn" data-profile-draft-save="${esc(editingProfile.id)}">Save Profile</button>
        <button class="btn ghost" data-profile-draft-cancel="${esc(editingProfile.id)}">Discard Changes</button>
      </div>
    </div>`;
}

// Which RULESETS id each Genre Pack's own "Game System Ruleset" dropdown
// decorates with a "Default (...)" label prefix (direct instruction:
// "Include default called 'Default (Starforged)' if Genre is SciFi" /
// "...'Default (Ironsworn)' if Genre is Fantasy" — corrected from the
// request's own "Ironforged" to the real published system, confirmed via
// AskUserQuestion). Display-only — never changes the stored statRuleset
// value itself, just how that one option's own label reads for this
// Genre Pack. Cyberpunk/dnd5e aren't listed — not asked for, so they get
// no forced default, same plain option label as every other entry.
const DEFAULT_RULESET_FOR_GENRE = { 'sci-fi-generic': 'starforged', fantasy: 'ironsworn' };

// The Rules Profiles picker sits above the Modules tab's Profile / Turn
// Step / Crew Tasks buttons, since every sub-tab edits the profile chosen here.
function rulesProfilePickerSection(doc, ui) {
  const profiles = ui.profiles || [];
  const editingProfile = profiles.find((p) => p.id === ui.editingProfileId) || profiles[0];
  const profilePickerHeaderExtra = `
    <button type="button" class="icon-btn" data-profile-create title="New Profile — clones the one currently selected below">${uiIcon('file-text')}${uiIcon('plus')}</button>
    ${editingProfile ? `<button type="button" class="icon-btn" data-profile-rename="${esc(editingProfile.id)}" title="Rename &quot;${esc(editingProfile.name)}&quot;">${uiIcon('pencil')}</button>` : ''}`;
  const profilePicker = `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Rules Profiles', 'settings-profiles-list', profilePickerHeaderExtra)}
      ${helpBody('settings-profiles-list', "A Rules Profile bundles which plugins are visible, what fills the Storyboard's three positions, and the module (genre pack, stat system, trade economy, Rules Constitution, Game System Activation). Shared across every campaign that picks it.", ui)}
      <label class="field-label sm">Profile Name
        <select data-profile-select>
          ${profiles.map((p) => `<option value="${esc(p.id)}" ${editingProfile && p.id === editingProfile.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select>
      </label>
    </div>`;
  return profilePicker;
}

function rulesetProfileEditorSection(doc, ui) {
  const profiles = ui.profiles || [];
  const editingProfile = profiles.find((p) => p.id === ui.editingProfileId) || profiles[0];
  const draft = ui.profileDraft;
  if (!editingProfile || !draft) return '';

  const dirty = !!ui.profileDraftDirty;
  const saveBar = profileDraftSaveBar(editingProfile, dirty);

  const pseudoDoc = profileAsSettingsDoc(doc, draft);
  const genreGroup = `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Genre Pack', 'settings-genre-pack')}
      ${helpBody('settings-genre-pack', 'Which oracle table set the whole campaign rolls against (Continue Story, Oracle drawer, Generate NPC, Universal Search) — genre-aware, not genre-locked, so this is a data swap, not a different engine.', ui)}
      <label class="field-label">Genre Pack
        <select data-genre-pack-select>
          ${GENRE_PACKS.map((p) => `<option value="${p.id}" ${p.id === (draft.ruleset.genrePack || 'sci-fi-generic') ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
        </select>
      </label>
    </div>`;

  const activeGenrePackId = draft.ruleset.genrePack || 'sci-fi-generic';
  const defaultRulesetId = DEFAULT_RULESET_FOR_GENRE[activeGenrePackId];
  const gameSystemRulesetGroup = `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Game System Module', 'settings-statsystem')}
      ${helpBody('settings-statsystem', 'Creates entity stat templates aligned to the chosen rule system.', ui)}
      <label class="field-label">Module for Profile
        <select data-settings-stat-ruleset>
          ${RULESETS.map((r) => `<option value="${r.id}" ${r.id === (draft.ruleset.statRuleset || 'starforged') ? 'selected' : ''}>${esc(r.id === defaultRulesetId ? `Default (${r.label})` : r.label)}</option>`).join('')}
        </select>
      </label>
      ${(() => {
        // An unlicensed fantasy game system plays Ironsworn until it's owned
        // (data/rulesConstitution.js rulesetFallback).
        const fb = rulesetFallback({ ...draft.ruleset, licenses: (doc.settings && doc.settings.licenses) || {} });
        if (!fb) return '';
        const want = findRuleset(draft.ruleset.statRuleset);
        return `<p class="small ruleset-fallback-note">${esc(want.label)} isn't licensed on this install, so campaigns on this profile play ${esc(findRuleset(fb).label)}, the free default fantasy rules, until you tick it in Settings › Licenses.</p>`;
      })()}
      ${(() => {
        const activeRuleset = findRuleset(draft.ruleset.statRuleset || 'starforged');
        if (!activeRuleset.doc) {
          return `<p class="dim small">No sourcebook in this repo's library — ${esc(activeRuleset.label)}'s stats here are original content, not a transcription.</p>`;
        }
        return `
          <p class="dim small">Reference: <a href="${activeRuleset.doc}" target="_blank" rel="noreferrer">${esc(activeRuleset.label)} PDF</a> — load it from Settings → Licenses.</p>`;
      })()}
      <label class="field-label">Party Roster headline fields
        <input data-settings-party-headline-fields value="${esc((draft.ruleset.partyHeadlineFields || []).join(', '))}" placeholder="Health, Momentum" title="Comma-separated track-field names (matched case-insensitively) shown as small counters on a collapsed Party Roster member row — differs per module, since a Five Parsecs from Home sheet has no field literally named &quot;Momentum.&quot;">
      </label>
    </div>`;

  const positionSelect = (slot, label) => {
    const current = resolvePositionContentId(draft, slot);
    return `
    <label class="field-label sm">${esc(label)}
      <select data-storyboard-position-select="${slot}">
        ${POSITION_ASSIGNABLE_IDS.map((id) => `<option value="${esc(id)}" ${current === id ? 'selected' : ''}>${esc((drawerMeta(id) || {}).label || id)}</option>`).join('')}
      </select>
    </label>`;
  };
  const positionsGroup = `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Storyboard positions', 'settings-positions')}
      ${helpBody('settings-positions', "What fills each of the Storyboard's three always-visible positions. Anything not currently assigned to a position is reachable from the top navigation instead.", ui)}
      ${positionSelect('composer', 'Left side (default Encounter)')}
      ${positionSelect('navigator', 'Middle section (default Navigator)')}
      ${positionSelect('advisor', 'Right side (default Advisor)')}
    </div>`;

  const moduleChecks = GATEABLE_MODULES.map((id) => `
    <label class="chip sm"><input type="checkbox" data-module-enabled-toggle="${id}" ${draft.moduleEnabled[id] !== false ? 'checked' : ''}> ${esc((drawerMeta(id) || {}).label || id)}</label>`).join('');
  const modulesGroup = `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Visible plugins', 'settings-modules')}
      ${helpBody('settings-modules', 'Plugins a campaign on this profile can see. Party and every other plugin not listed here always stays visible.', ui)}
      <div class="module-enable-checks">${moduleChecks}</div>
      <label class="field-label sm">Open the Wiki in
        <select data-wiki-open-in-select>
          ${WIKI_OPEN_TARGETS.map((o) => `<option value="${o.id}" ${wikiOpenTarget(draft) === o.id ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
        </select>
      </label>
    </div>`;

  return `${saveBar}${genreGroup}${gameSystemRulesetGroup}${positionsGroup}
    ${statblockTemplateEditor(pseudoDoc)}
    ${modulesGroup}
    ${tradeEconomyModelSection(pseudoDoc, ui)}
    ${rulesConstitutionSection(pseudoDoc, ui)}
`;
}

// Settings restructuring: the Rulesets tab's own internal sub-tab bar —
// 'turn-steps'/'crew-tasks' moved in from their own former top-level tabs.
// Both still share the SAME profile draft as the 'profile' sub-tab's own
// Save/Discard bar (profileDraftSaveBar, shown once per tab switch same as
// before this restructuring).
// Which Turn-Step game systems the profile being edited actually assigns to
// a Turn-Step gameplay area (isTurnStepSystemActive) — drives which Modules
// sub-tabs, Turn Step Lists, and slot assignments show.
const TURN_STEP_SLOT_SYSTEMS = { colony: 'planetfall', starship: 'fivepfh', warband: 'fiveleagues' };
function profileTurnStepSystems(doc, ui) {
  const settings = ui.profileDraft ? profileAsSettingsDoc(doc, ui.profileDraft).settings : doc.settings;
  return Object.values(TURN_STEP_SLOT_SYSTEMS).filter((id) => isTurnStepSystemActive({ settings }, id));
}
function profileUsesCrewTasks(doc, ui, systems) {
  const draft = ui.profileDraft;
  if (draft && draft.crewTasks && (draft.crewTasks.tasks || []).length) return true;
  return (doc.turnStepLists || []).some((l) => systems.includes(l.ruleset)
    && (l.groups || []).some((g) => (g.steps || []).some((st) => st.showCrewTasks)));
}

function rulesetsSection(doc, ui) {
  const systems = profileTurnStepSystems(doc, ui);
  const visible = RULESETS_SUB_TABS.filter((t) => t.id === 'profile'
    || (t.id === 'turn-steps' && systems.length)
    || (t.id === 'crew-tasks' && systems.length && profileUsesCrewTasks(doc, ui, systems)));
  const activeSub = visible.some((t) => t.id === ui.rulesetsSubTab) ? ui.rulesetsSubTab : 'profile';
  const subTabBar = visible.length < 2 ? '' : `<div class="settings-tab-bar">${visible.map((t) => `
    <button class="btn ghost sm ${t.id === activeSub ? 'active' : ''}" data-rulesets-subtab="${t.id}" aria-selected="${t.id === activeSub ? 'true' : 'false'}">${esc(t.label)}</button>`).join('')}</div>`;
  const body = activeSub === 'turn-steps' ? turnStepsSettingsSection(doc, ui, systems)
    : activeSub === 'crew-tasks' ? crewTasksSettingsSection(doc, ui)
    : rulesetProfileEditorSection(doc, ui);
  return `${rulesProfilePickerSection(doc, ui)}${subTabBar}${body}`;
}

// Phase B (Settings navigation + entitlement stub): both the Rules
// Constitution dropdowns below and gameSystemActivationSection default to
// showing only the active profile's own Genre Pack's Game Systems (the
// literal "defaults to the same Genre Pack but offer to access All Genre
// Packs" behavior), sharing this ONE "Show all Genre Packs" state
// (ui.showAllGenrePacksInRpe, shell.js) rather than each section carrying
// its own toggle that could disagree. A provider already CHOSEN for an
// area is always kept visible in that area's own dropdown even when
// scoping would otherwise hide it (a stale choice from a since-switched
// Genre Pack, or an old campaign) — collapsing the scope should never
// silently disappear the GM's actual current selection.
function activeGenrePackId(doc) { return doc.settings.genrePack || 'sci-fi-generic'; }

// Every area's dropdown leads with "Module for Profile" (value '' — the
// stored pick is removed, so it follows the module if the profile's module
// later changes), labeled with what that resolves to for this area; then
// any OWNED Game System/Supplement that can fill the area (a supplement
// only while its parent system is in use). See design/rules-constitution-
// mapping.md for what each option actually switches.
function rulesConstitutionSection(doc, ui) {
  const showAll = !!(ui && ui.showAllGenrePacksInRpe);
  const packId = activeGenrePackId(doc);
  const inActivePack = (p) => { const gs = RULES_PROVIDERS[p]; return !gs || gs.genrePackId === packId; };
  const moduleLabel = findRuleset(doc.settings.statRuleset || 'starforged').label;
  const rows = GAMEPLAY_AREAS.map((area) => {
    const chosen = resolveProviderChoice(doc.settings, area.id);
    const unsetChoices = { ...(doc.settings.rulesProviderChoices || {}) };
    delete unsetChoices[area.id];
    const moduleEffect = resolveActiveProviderChoice({ settings: { ...doc.settings, rulesProviderChoices: unsetChoices } }, area.id);
    const moduleSuffix = moduleEffect && moduleEffect !== moduleProviderId(doc.settings) ? ` → ${providerLabel(moduleEffect)}` : '';
    const moduleOption = `<option value="" ${chosen ? '' : 'selected'}>Module for Profile (${esc(moduleLabel)}${esc(moduleSuffix)})</option>`;
    const extra = rulesConstitutionOptionIds(doc.settings, area.id)
      .filter((p) => showAll || p === chosen || inActivePack(p))
      .map((p) => `<option value="${esc(p)}" ${chosen === p ? 'selected' : ''}>${esc(providerLabel(p))}</option>`).join('');
    return `
    <tr>
      <td>${esc(area.area)}</td>
      <td><select data-rules-provider-choice="${esc(area.id)}">${moduleOption}${extra}</select></td>
    </tr>`;
  }).join('');
  const legend = Object.entries(RULES_PROVIDERS).map(([id, p]) => `
    <li><b>${esc(p.label)}</b> — <span class="dim small">${esc(p.status)}.</span></li>`).join('');
  const activePackLabel = (GENRE_PACKS.find((p) => p.id === packId) || {}).label || packId;
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Rules Constitution', 'settings-rules-constitution')}
      ${helpBody('settings-rules-constitution', "What this profile actually uses, area by area. Every row starts on the Module for Profile; pick another owned game system or supplement to add it for just that area — e.g. a Compendium's Origins under Character creation without its enemies under Bestiary. Only books ticked in Licenses appear here, and owning a book turns nothing on until it's picked.", ui)}
      <label class="chip sm"><input type="checkbox" data-rpe-show-all-genre-packs ${showAll ? 'checked' : ''}> Show all Genre Packs</label>
      ${helpTip(`Providers and Game Systems below default to <b>${esc(activePackLabel)}</b> — check the box to see every Genre Pack's own.`)}
      <div class="tablewrap-narrow">
        <table class="rules-constitution-table">
          <thead><tr><th>Gameplay area</th><th>Provider</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <ul class="rules-provider-legend">${legend}</ul>
    </div>`;
}

// Turn Step Lists (direct follow-up request: "create an inventory of Turn
// Step List profiles managed in Settings") — a standalone, shared
// appConfig.turnStepLists inventory (domain/turnStepLists.js), decoupled
// from Rules Profiles: this tab manages the inventory itself (pick/create/
// rename/delete a named list) plus which list backs each Campaign-panel
// tab (campaign.turnStepSlotAssignments), instead of editing "the current
// profile's one list" the way it used to. Edits apply INSTANTLY (no
// Save/Discard draft — turnStepLists aren't profile content any more, so
// the Ruleset Profile Editor's shared draft doesn't apply here). Step text
// stays a plain textarea (the same `@[Label|Target]` document-mention
// syntax the seed content already uses) — display-side rendering in the
// Campaign panel is what turns it into real clickable links
// (buildMentionEditorHTML), so no rich editor is needed here. Groups
// collapse by default so the tab doesn't open to an overwhelming wall of
// fields; only steps reorder within their own group — the groups
// themselves, and which group a step belongs to, are fixed by the seed
// data (or however the GM authored them), matching this feature's
// confirmed scope.
function turnStepsSettingsSection(doc, ui, systems = []) {
  // Only this profile's own Turn-Step systems' lists (a GM's own untagged list always shows).
  const lists = (doc.turnStepLists || []).filter((l) => !l.ruleset || systems.includes(l.ruleset));
  const editingId = lists.some((l) => l.id === ui.editingTurnStepListId) ? ui.editingTurnStepListId : (lists[0] && lists[0].id);
  const editingList = lists.find((l) => l.id === editingId) || null;
  const groups = (editingList && editingList.groups) || [];
  const expanded = (ui && ui.expandedTurnStepGroups) || new Set();
  const assignments = doc.turnStepSlotAssignments || { colony: null, starship: null, warband: null };

  // Both the "Editing" list-switcher and the per-tab assignments only offer
  // the selected profile's own Turn-Step systems' lists (filtered above),
  // and only the tabs those systems drive are listed below.
  const visibleLists = lists;
  const listOptions = visibleLists.map((l) => `<option value="${esc(l.id)}" ${l.id === editingId ? 'selected' : ''}>${esc(l.name)}</option>`).join('');
  const slotOptions = (slot) => `<option value="">— None —</option>${lists.map((l) => `<option value="${esc(l.id)}" ${assignments[slot] === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}`;

  // "Move to"/"Branches to" pickers (direct follow-up request: "assign
  // them to categories, move them between categories, connect or move
  // categories to sub categories") both pick from the SAME list's other
  // categories — branchTo is literally "this step, once reached, jumps
  // Next into category X" (domain/turnSteps.js's advanceTurnStep), so
  // "connect a category as a sub-category of another" is done by setting
  // the LAST step of the parent category's branchTo to the sub-category,
  // same mechanism the seed content itself uses (see
  // turnStepListPlanetfall.js's own pf6/pf8).
  const categoryOptions = (selected, excludeId) => groups.filter((g) => g.id !== excludeId)
    .map((g) => `<option value="${esc(g.id)}" ${g.id === selected ? 'selected' : ''}>${esc(g.label)}</option>`).join('');

  // "Move to"/"Branches to" (direct follow-up request: "revise... to be
  // right-aligned icons that open a dropdown on the next row if clicked
  // into edit mode. This keeps the icon button motif for making changes")
  // — each is its own independently-toggleable icon (ui.turnStepMoveEditOpen/
  // turnStepBranchEditOpen, keyed by the step's full listId::groupId::
  // stepId), same "icon reveals its real control on the row below" shape
  // this app already uses elsewhere (statblock's gear toggle, a category's
  // own expand arrow).
  const moveEditOpen = (ui && ui.turnStepMoveEditOpen) || new Set();
  const branchEditOpen = (ui && ui.turnStepBranchEditOpen) || new Set();

  const groupBlocks = groups.map((g) => {
    const isOpen = expanded.has(g.id);
    const stepRows = g.steps.map((s, i) => {
      const stepKey = `${editingId}::${g.id}::${esc(s.id)}`;
      const moveOpen = moveEditOpen.has(stepKey);
      const branchOpen = branchEditOpen.has(stepKey);
      const branchLabel = s.branchTo ? (groups.find((x) => x.id === s.branchTo) || {}).label : null;
      return `
      <div class="turn-step-row">
        <div class="turn-step-order">
          <button type="button" class="icon-btn" data-turn-step-move="${editingId}::${g.id}::${i}::-1" title="Move up" ${i === 0 ? 'disabled' : ''}>${uiIcon('chevron-up')}</button>
          <button type="button" class="icon-btn" data-turn-step-move="${editingId}::${g.id}::${i}::1" title="Move down" ${i === g.steps.length - 1 ? 'disabled' : ''}>${uiIcon('chevron-down')}</button>
        </div>
        <textarea rows="2" data-turn-step-text="${editingId}::${g.id}::${esc(s.id)}">${esc(s.text)}</textarea>
        <label class="turn-step-crew-tasks-toggle dim small" title="Attach Colony's Crew Tasks box to this step (direct follow-up request — reusable for any step, not just Daily Life 2)">
          <input type="checkbox" data-turn-step-crew-tasks="${editingId}::${g.id}::${esc(s.id)}" ${s.showCrewTasks ? 'checked' : ''}> Crew Tasks
        </label>
        <span class="turn-step-row-actions">
          <button type="button" class="icon-btn ${moveOpen ? 'active' : ''}" data-turn-step-move-toggle="${stepKey}" title="Move to a different category">${uiIcon('folder-open')}</button>
          <button type="button" class="icon-btn ${branchOpen || branchLabel ? 'active' : ''}" data-turn-step-branch-toggle="${stepKey}" title="${branchLabel ? `Branches to ${branchLabel}` : 'Branches to…'}">${uiIcon('shuffle')}</button>
        </span>
        ${moveOpen ? `<label class="dim small turn-step-edit-row">Move to
          <select data-turn-step-move-category="${editingId}::${g.id}::${esc(s.id)}">
            <option value="">— stay in ${esc(g.label)} —</option>
            ${categoryOptions(null, g.id)}
          </select>
        </label>` : ''}
        ${branchOpen ? `<label class="dim small turn-step-edit-row">Branches to
          <select data-turn-step-branch-to="${editingId}::${g.id}::${esc(s.id)}">
            <option value="">— none —</option>
            ${categoryOptions(s.branchTo, null)}
          </select>
        </label>` : ''}
      </div>`;
    }).join('');
    return `
      <div class="settings-group">
        <h4 class="section-head-row">
          <button type="button" class="btn ghost sm" data-turn-step-group-toggle="${esc(g.id)}">${isOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(g.label)} (${g.steps.length})</button>
          <span class="entity-chip-row">
            <button type="button" class="icon-btn" data-turnstepgroup-rename="${editingId}::${esc(g.id)}" title="Rename this category">${uiIcon('pencil')}</button>
            <button type="button" class="icon-btn" data-turnstep-add="${editingId}::${esc(g.id)}" title="Add a step to this category">${uiIcon('plus')} Step</button>
          </span>
        </h4>
        ${isOpen ? `<div class="turn-step-list">${stepRows}</div>` : ''}
      </div>`;
  }).join('');

  // Direct follow-up request: "Turn Step Lists" is now its own collapsible
  // section (default open); "Colony Tab Uses"/"Starship Tab Uses" moved out
  // into a separate, always-visible "Turn Step Assignments" section below
  // it, so picking which list backs which Campaign-panel tab doesn't
  // require expanding the (potentially long) list-editing UI first.
  const listsCollapsed = !!ui.turnStepListsCollapsed;
  return `
    <div class="settings-group">
      <h3 class="section-head-row">
        <button type="button" class="btn ghost sm" data-turnsteplists-section-toggle>${listsCollapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} Turn Step Lists</button>
        <span class="entity-chip-row">
          <button type="button" class="icon-btn" data-turnsteplist-create title="New Turn Step List">${uiIcon('plus')}</button>
          ${editingList ? `<button type="button" class="icon-btn" data-turnsteplist-rename="${esc(editingId)}" title="Rename this list">${uiIcon('pencil')}</button>
          <button type="button" class="icon-btn" data-turnsteplist-delete="${esc(editingId)}" title="Delete this list">${uiIcon('trash-2')}</button>` : ''}
          ${helpToggle('settings-turn-steps')}
        </span>
      </h3>
      ${listsCollapsed ? '' : `
      ${helpBody('settings-turn-steps', "A shared, named inventory of reorderable campaign-turn workflows (direct follow-up request) — not tied to one Rules Profile. The Timeline panel's Colony/Starship tabs each walk through whichever list is assigned to them (see Turn Step Assignments below), following a step's own \"Branches to\" pick into another category in the SAME list automatically once reached. Create as many lists/categories/steps as you like; edits here apply instantly.", ui)}
      ${lists.length ? `<label class="field-label sm">Editing<select data-turnsteplist-select>${listOptions}</select></label>` : '<p class="dim small">No Turn Step Lists yet.</p>'}
      ${editingList && editingList.name === '5PFH' ? `<button class="btn ghost" data-turnsteplist-load-default="${esc(editingId)}::5pfh">Reload Five Parsecs from Home Default Steps</button>` : ''}
      ${editingList && editingList.name === 'Planetfall' ? `<button class="btn ghost" data-turnsteplist-load-default="${esc(editingId)}::planetfall">Reload Planetfall Default Steps</button>` : ''}
      ${editingList && editingList.name === 'Five Leagues' ? `<button class="btn ghost" data-turnsteplist-load-default="${esc(editingId)}::fiveleagues">Reload Five Leagues Default Steps</button>` : ''}
      ${editingList ? `<button class="btn ghost" data-turnstepgroup-add="${esc(editingId)}">${uiIcon('plus')} Category</button>` : ''}
      `}
    </div>
    ${listsCollapsed ? '' : (groups.length ? groupBlocks : (editingList ? '<div class="settings-group"><p class="dim small">No categories yet — add one above.</p></div>' : ''))}
    <div class="settings-group">
      <h3>Turn Step Assignments</h3>
      ${helpTip(`Which Turn Step List backs each Campaign-panel tab.`)}
      <div class="field-row2">
        ${systems.includes('planetfall') ? `<label class="field-label sm">Colony tab uses<select data-turnstep-slot-assign="colony">${slotOptions('colony')}</select></label>` : ''}
        ${systems.includes('fivepfh') ? `<label class="field-label sm">Starship tab uses<select data-turnstep-slot-assign="starship">${slotOptions('starship')}</select></label>` : ''}
        ${systems.includes('fiveleagues') ? `<label class="field-label sm">Warband tab uses<select data-turnstep-slot-assign="warband">${slotOptions('warband')}</select></label>` : ''}
      </div>
    </div>`;
}

// Crew Tasks tab (design/adr/rules-profiles-multi-campaign.md, direct
// follow-up request) — structural copy of turnStepsSettingsSection just
// above, minus the group-nesting layer: Crew Tasks is a flat list (jobs
// picked independently each campaign turn, not stepped through in
// sequence), so there's no group-toggle wrapper, just one flat reorderable
// list of tasks. Same shared draft/Save/Discard flow (profileDraftSaveBar).
function crewTasksSettingsSection(doc, ui) {
  const profiles = ui.profiles || [];
  const editingProfile = profiles.find((p) => p.id === ui.editingProfileId) || profiles[0];
  const draft = ui.profileDraft;
  if (!editingProfile || !draft) {
    return `<div class="settings-group"><p class="dim small">Select a profile in Modules first.</p></div>`;
  }
  const dirty = !!ui.profileDraftDirty;
  const tasks = (draft.crewTasks && draft.crewTasks.tasks) || [];

  const taskRows = tasks.map((t, i) => `
    <div class="turn-step-row">
      <div class="turn-step-order">
        <button type="button" class="icon-btn" data-crew-task-move="${i}::-1" title="Move up" ${i === 0 ? 'disabled' : ''}>${uiIcon('chevron-up')}</button>
        <button type="button" class="icon-btn" data-crew-task-move="${i}::1" title="Move down" ${i === tasks.length - 1 ? 'disabled' : ''}>${uiIcon('chevron-down')}</button>
      </div>
      <div class="crew-task-settings-row-body">
        <p class="dim small">${esc(t.label)}</p>
        <textarea rows="2" data-crew-task-text="${esc(t.id)}">${esc(t.text)}</textarea>
      </div>
    </div>`).join('');

  return `
    ${profileDraftSaveBar(editingProfile, dirty)}
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Crew Tasks', 'settings-crew-tasks')}
      ${helpBody('settings-crew-tasks', "A Rules Profile's own reorderable list of crew jobs — Colony's Crew Tasks box (\"Daily Life\" step 2) picks from these. Empty by default; load the 5PFH jobs below, or type your own.", ui)}
      <p class="dim small">Editing "${esc(editingProfile.name)}".</p>
      <button class="btn ghost" data-crew-tasks-load-default>Load Five Parsecs from Home Default Crew Tasks</button>
    </div>
    ${tasks.length ? `<div class="settings-group"><div class="turn-step-list">${taskRows}</div></div>` : '<div class="settings-group"><p class="dim small">No crew tasks yet for this profile.</p></div>'}`;
}

// Living Faction Engine Phase B: how many scenes pass before Co-Pilot
// nudges "consider a faction round" — a plain number input, same pattern
// as every other small numeric Settings field (statRuleset's sibling
// dropdowns). Never disables the manual Step/Full Round buttons; this
// only tunes the reminder's cadence (0 turns the nudge off entirely,
// since isFactionRoundDue's >= comparison is always true against a 0
// threshold — a GM who never wants the reminder can set it here).
function factionPacingSection(doc) {
  const p = (doc.settings && doc.settings.factionPacing) || { scenesPerRound: 3, scenesSinceLastRound: 0 };
  return `
    <div class="settings-group">
      <h4>Faction Pacing</h4>
      <label class="field-label">Scenes per faction round
        ${numStepper(`<input type="number" min="0" data-faction-pacing-scenes-per-round value="${Number(p.scenesPerRound) || 0}">`)}
      </label>
      ${helpTip(`The Advisor suggests a Step or Full Round in Factions › History once this many scenes have passed since the last one committed (currently ${Number(p.scenesSinceLastRound) || 0} since). Set to 0 to turn the reminder off.`)}
    </div>`;
}

// New Factions tab (Settings restructuring): Faction Pacing moved in from
// General, plus a new checkbox gating the Factions/Corporate Powers (or
// fantasy's Faction Turns)/Faction Encounter oracle table groups out of the
// Oracle drawer's browse tree (domain/oracles.js's excludeFactionOracleTables)
// — campaign-scoped (doc.settings.factionOraclesEnabled), instant-apply,
// same posture as Faction Pacing's own field right above it.
// Settings > Factions (design/FACTION-ROADMAP.md U11): Mode, Pressure,
// Resolution style, the trigger, and the switches. Each has one line saying
// what changes and what doesn't.
function factionTurnSettingsGroup(doc, ui) {
  const s = factionSettings(doc);
  const select = (key, list, value) => `<select data-fx-setting="${key}">${list.map((o) => `<option value="${o.id}" ${o.id === value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
  const help = (list, value) => esc((list.find((o) => o.id === value) || {}).help || '');
  const check = (key, on, label, line) => `<label class="chip sm"><input type="checkbox" data-fx-setting="${key}" ${on ? 'checked' : ''}> ${esc(label)}</label><p class="dim small">${esc(line)}</p>`;
  return `<div class="settings-group fx-settings">
      ${sectionHeadRow('h3', 'Faction Turn', 'settings-faction-turn')}
      ${helpBody('settings-faction-turn', 'How the factions move between sessions. None of these change your records or what the data means; they change how much is simulated and how outcomes are decided.', ui)}
      <label class="fx-field"><span>Mode</span>${select('mode', FACTION_MODES, s.mode)}</label><p class="dim small">${help(FACTION_MODES, s.mode)}</p>
      <label class="fx-field"><span>Pressure</span>${select('pressure', FACTION_PRESSURES, s.pressure)}</label><p class="dim small">${help(FACTION_PRESSURES, s.pressure)} It never changes the rules or what needs your approval.</p>
      <label class="fx-field"><span>Resolution style</span>${select('resolution', RESOLUTION_STYLES, s.resolution)}</label><p class="dim small">${help(RESOLUTION_STYLES, s.resolution)} Outcome bands and what they change stay the same.</p>
      <label class="fx-field"><span>When a turn is offered</span>${select('triggerKind', FACTION_TURN_TRIGGERS, s.trigger.kind)}</label><p class="dim small">${help(FACTION_TURN_TRIGGERS, s.trigger.kind)} The ▶ Faction Turn button always works.</p>
      ${s.trigger.kind === 'button' ? '' : `<label class="fx-field fx-field-sm"><span>N Encounters</span><input type="number" min="1" max="20" data-fx-setting="everyEncounters" value="${s.trigger.everyEncounters}"></label>`}
      ${check('autoApplyQuiet', s.autoApplyQuiet, 'Auto-apply quiet moves', 'A turn with only routine moves (and no more than four of them) applies itself when you press ▶ Faction Turn: no preview, no taps. A bigger turn is always previewed. Everything is still recorded under Review › Briefs and History, and can be undone.')}
      ${check('reactions', s.reactions, 'React at once to the party', 'In Standard and Advanced, a quick action (Helped, Hurt, Betrayed…) lets the faction it touched respond straight away, as a small run within the current turn. Off: it responds at the next Faction Turn instead.')}
      ${check('frozen', s.frozen, 'Freeze all factions', 'No faction moves, by turn or reaction, until you unfreeze. Quick actions and events are still recorded and wait for the next turn. A faction’s own Mode, pause and mute are on its page under Turn controls.')}
      <h4>What needs your approval</h4>
      ${helpTip(`Each impact level's default. Needs approval: waits in the Review Queue. Brief: applies when you commit the turn, can be unticked first. Routine: applies with no review item.`)}
      ${['low', 'moderate', 'high'].map((lvl) => `<label class="fx-field"><span>${esc((IMPACT_LEVELS.find((l) => l.id === lvl) || {}).label || lvl)}</span>${select(`approval.${lvl}`, APPROVAL_POLICIES, s.approval[lvl])}</label>`).join('')}
      <label class="fx-field"><span>Critical</span><select disabled><option>Needs approval</option></select></label><p class="dim small">Critical changes always need your explicit approval and are never part of Accept all. This can't be changed.</p>
      ${(doc.factions && Array.isArray(doc.factions.suppressed) && doc.factions.suppressed.length) ? `<h4>Never proposed again</h4>${doc.factions.suppressed.map((x) => `<div class="fx-row small">${esc(x.label)}${x.reason ? ` <span class="dim">· ${esc(x.reason)}</span>` : ''} <button type="button" class="btn ghost sm" data-fx-lift-suppress="${esc(x.fingerprint)}">Allow again</button></div>`).join('')}` : ''}
      ${check('retaliation', s.retaliation, 'Factions retaliate', 'A wronged faction may answer the wrong in kind. Off: it remembers but never strikes back on its own.')}
      ${check('relationshipRoll', s.relationshipRoll, 'Session-start relationship roll', 'Once a day, a d6 for each faction whose standing with the party isn’t 0; a 6 surfaces a Hook. Off: no roll is offered; nothing else changes.')}
      <h4>Advanced (optional)</h4>
      ${helpTip(`Internal politics, resource pools and who knows what are on each faction’s page and work at any Mode. They move on their own (coups, income and spending) only for factions running at Advanced.`)}
      ${check('perPcStanding', s.perPcStanding, 'Standing toward each character', 'Shows how a faction regards each party member (NPCs tagged #character) beside the party as a whole, under Relationships. Each change is recorded and undoable.')}
      ${check('retell', s.retell, 'Retell this digest', 'Adds a button to the “While you were away” digest that writes the news as a prompt you can copy into an AI tool of your own. GMAtlas sends nothing anywhere, and the AI decides nothing: it only retells.')}
    </div>`;
}

function factionsSettingsSection(doc, ui) {
  const enabled = doc.settings.factionOraclesEnabled !== false;
  return `
    ${factionTurnSettingsGroup(doc, ui)}
    ${factionPacingSection(doc)}
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Faction Oracles', 'settings-faction-oracles')}
      ${helpBody('settings-faction-oracles', "Hides the faction oracle table groups (Factions, Faction Encounter, and Corporate Powers, or Noble Houses & Guilds and Faction Turns under fantasy) from the Oracle drawer's browse tree. Faction Events and Faction Conflict's own quick-start generator still work regardless — this only affects whether you can browse/roll them directly from the Oracle drawer.", ui)}
      <label class="chip sm"><input type="checkbox" data-faction-oracles-enabled-toggle ${enabled ? 'checked' : ''}> Allow Faction-related Oracles</label>
    </div>`;
}

// Licenses (design/adr/licenses-and-rules-constitution.md): one row per
// license in data/licenses.js, grouped under its product line. The checkbox
// is install-wide ownership (appConfig.licenses, written straight through
// store.updateAppConfig — no profile Save); an open (CC-BY) license has no
// checkbox. Every sourcebook PDF the license covers is listed under it with
// its own Load button (fetches the PDF from the web server into this
// install's document store) and its authoring status from Sourcebook
// Inventory. Owning a license turns nothing on: its PDFs reach a campaign's
// Docs library only while the campaign's profile designates one of its game
// systems (isLicenseInUse).
const LICENSE_FILE_TITLES = new Map([...REFERENCE_LIBRARY_MANIFEST, ...DOCS_MANIFEST].map((d) => [d.file, d.title]));
const inventoryByBasename = new Map(SOURCEBOOK_INVENTORY.map((e) => [e.file.split('/').pop(), e]));
function sourcebookInventoryFor(file) {
  return SOURCEBOOK_INVENTORY.find((e) => e.file === file) || inventoryByBasename.get(file.split('/').pop()) || null;
}

// "Import my copy" (design/ACCOUNTS-SYNC-ROADMAP.md 4.5): a file picker,
// opened by its label, so no click handler is needed; shell.js's delegated
// change handler stores the picked PDF under the book's own key.
function importMyCopyControl(file, label, title) {
  return '<label class="btn ghost sm license-doc-import" title="' + esc(title) + '">' + label
    + '<input type="file" accept="application/pdf,.pdf" hidden data-license-doc-file="' + esc(file) + '"></label>';
}

function licenseDocRow(file, owned, ui, source, alsoImport = false) {
  const title = LICENSE_FILE_TITLES.get(file) || file.split('/').pop();
  const loaded = (ui.refDocBlobKeys || new Set()).has(file);
  const loading = (ui.licenseDocLoading || new Set()).has(file);
  const inv = sourcebookInventoryFor(file);
  const status = inv ? (inv.status + (inv.note ? ' — ' + inv.note : '')) : 'not yet reviewed';
  const canLoad = owned && ui.canLoadReference;
  const fromServer = source === 'server';
  let action = '';
  if (loading) action = '<button type="button" class="btn ghost sm" disabled>Loading…</button>';
  else if (loaded) {
    action = `<span class="dim small" title="Stored in this browser — shown in the Docs library of every campaign that uses this game">${uiIcon('cloud')} Loaded</span>`;
    if (canLoad) {
      action += fromServer
        ? ' <button type="button" class="btn ghost sm" data-license-doc-reload="' + esc(file) + `" title="Replace the copy in this browser with a fresh one from the server (never a second copy)">${uiIcon('rotate-cw')} Overwrite</button>`
        : ' ' + importMyCopyControl(file, `${uiIcon('rotate-cw')} Replace`, 'Replace the copy in this browser with another file of yours (never a second copy)');
    }
  } else if (canLoad) {
    action = fromServer
      ? '<button type="button" class="btn ghost sm" data-license-doc-load="' + esc(file) + `">${uiIcon('download')} Load</button>`
        + (alsoImport ? ' ' + importMyCopyControl(file, `${uiIcon('upload')} Import`, 'Or pick a copy you already have (the biggest free PDFs aren’t hosted here)') : '')
      : importMyCopyControl(file, `${uiIcon('upload')} Import my copy`, 'Pick your own copy of ' + file.split('/').pop() + ' from this device');
  }
  return `
        <li class="license-doc-row"><span class="license-doc-title" title="${esc(status)}">${uiIcon('file-text')} ${esc(title)}</span> ${action}</li>`;
}

// A license's content/data packs (data/contentPacksManifest.js — the ones
// whose supplement, or else game system, this license grants), listed under
// its sourcebooks. Import pulls the pack from the web server into the ACTIVE
// campaign — the same action as Settings -> Campaigns -> Source Data — and
// needs the license owned. Safe to repeat: existing names are skipped.
function licensePacksHtml(doc, lic, owned, ui) {
  const packs = CONTENT_PACKS_MANIFEST.filter((pk) => { const l = licenseFor(pk.supplement || pk.ruleset); return l && l.id === lic.id; });
  if (!packs.length) return '';
  const contentImporting = ui.contentPackImporting || new Set();
  const dataImporting = ui.dataPackImporting || new Set();
  const rows = packs.map((pk) => {
    const isData = pk.kind === 'data-pack';
    const busy = (isData ? dataImporting : contentImporting).has(pk.id);
    const attr = isData ? 'data-data-pack-import' : 'data-content-pack-import';
    // Import only while this campaign uses the book (isPackInUse), as in
    // Settings › Campaigns › Source Data.
    const btn = countSourcePackEntities(doc, pk.id)
      ? '<button type="button" class="btn ghost sm danger" data-source-pack-remove="' + esc(pk.id) + '" title="Delete the records this pack added to the current campaign">Remove</button>'
      : owned && ui.canLoadReference && isPackInUse(doc.settings, pk)
      ? '<button type="button" class="btn ghost sm" ' + attr + '="' + esc(pk.id) + '" ' + (busy ? 'disabled' : '') + ' title="Import into the current campaign (skips anything already there by name)">' + (busy ? 'Importing…' : `${uiIcon('download')} Import`) + '</button>'
      : '';
    return '<li class="license-doc-row"><span class="license-doc-title" title="' + esc(pk.description || '') + '">' + (isData ? `${uiIcon('map')} ` : pk.contents === 'equipment' ? `${uiIcon('sword')} ` : `${uiIcon('paw-print')} `) + esc(pk.title) + '</span> ' + btn + '</li>';
  }).join('');
  return '<p class="dim small license-packs-head">Content packs</p><ul class="license-doc-list">' + rows + '</ul>';
}

function licenseRow(doc, lic, ui) {
  const entitlements = (ui && ui.entitlements) || {};
  if (!lic.open && !canAccessGameSystem({ entitlements }, lic.id)) {
    return `
      <div class="license-row"><p class="dim small game-system-locked"><input type="checkbox" disabled> ${uiIcon('lock')} <b>${esc(lic.label)}</b> — not available on this install.</p></div>`;
  }
  const owned = isLicensed(doc.settings, lic.id);
  const control = lic.open
    ? '<span class="chip sm license-open-badge">Open license</span>'
    : '<input type="checkbox" data-license-toggle="' + esc(lic.id) + '" ' + (owned ? 'checked' : '') + '>';
  const inUse = areLicenseDocsInUse(doc.settings, lic.id)
    ? ' <span class="chip sm" title="Its sourcebooks are in this campaign\'s Docs library: its profile designates it, or it covers this campaign\'s genre">In this campaign</span>'
    : '';
  const source = referenceDocSource(lic, ui.refDocLocation);
  // Open books on the hosted site: Load, or Import a copy (some are too big to host).
  const alsoImport = !!lic.open && referenceDocSource({ open: false }, ui.refDocLocation) === 'import';
  const docs = lic.docs.map((f) => licenseDocRow(f, owned, ui, source, alsoImport)).join('');
  const stored = ui.refDocBlobKeys || new Set();
  const notLoaded = lic.docs.filter((f) => !stored.has(f)).length;
  let loadAll = '';
  if (owned && ui.canLoadReference && notLoaded > 1) {
    loadAll = source === 'server'
      ? '<button type="button" class="btn ghost sm license-load-all" data-license-load-all="' + esc(lic.id) + `">${uiIcon('download')} Load all (` + notLoaded + ')</button>'
      : `<label class="btn ghost sm license-load-all" title="Pick several of your files at once; each is matched to its book by file name">${uiIcon('upload')} Import my copies (` + notLoaded + ')'
        + '<input type="file" accept="application/pdf,.pdf" multiple hidden data-license-docs-files="' + esc(lic.id) + '"></label>';
  }
  const importNote = owned && source === 'import' && lic.docs.length
    ? helpTip('Sourcebooks aren’t downloadable from this site: they’re the publisher’s. Import your own copy of each PDF; it stays in this browser.')
    : '';
  const extra = lic.id === 'hostile' && owned ? hostileWorldInformationSection(doc, ui)
    : lic.id === 'shadowdark' && owned ? shadowdarkImportSection(ui) : '';
  const packs = licensePacksHtml(doc, lic, owned, ui);
  return `
      <div class="license-row">
        <p><label>${control} <b>${esc(lic.label)}</b>${inUse} — <span class="dim small">${esc(lic.text)}</span></label></p>
        ${loadAll}${importNote}
        <ul class="license-doc-list">${docs}</ul>
        ${packs}
        ${extra}
      </div>`;
}

// Shadowdark RPG (2026-11-08): bring monsters and gear in from the GM's own
// copy into the current campaign (domain/shadowdarkImport.js). Paste the
// text, or pick a .txt/.csv/.json file; both go through the shell's single
// change/click handlers.
function shadowdarkImportSection(ui) {
  const last = ui.shadowdarkImportResult;
  return `
        <div class="shadowdark-import">
          <p class="dim small license-packs-head">Import monsters &amp; gear into this campaign</p>
          ${helpTip(`From your own copy. <b>Monsters:</b> paste stat blocks as printed (name, description, the “AC …, HP …, ATK …, MV …, S +1 … AL N, LV 2” line, then specials) or JSON. <b>Gear:</b> one item per line, “Name, Cost, Gear Slots, Damage, Range, AC, Properties”, or JSON. Names already in the campaign are skipped.`)}
          <textarea class="shadowdark-paste" data-shadowdark-paste rows="5" placeholder="GOBLIN&#10;AC 11, HP 5, ATK 1 club +0 (1d4), MV near, S +0, D +1, C +0, I -1, W -1, Ch -2, AL C, LV 1&#10;Keen Senses. Can see in the dark."></textarea>
          <div class="shadowdark-import-actions">
            <button type="button" class="btn sm" data-shadowdark-import="monsters">Import pasted monsters</button>
            <button type="button" class="btn sm" data-shadowdark-import="gear">Import pasted gear</button>
            <label class="btn ghost sm">${uiIcon('upload')} Monsters file…<input type="file" accept=".txt,.json,.csv,.tsv,text/plain,application/json" hidden data-shadowdark-import-file="monsters"></label>
            <label class="btn ghost sm">${uiIcon('upload')} Gear file…<input type="file" accept=".txt,.json,.csv,.tsv,text/plain,application/json" hidden data-shadowdark-import-file="gear"></label>
          </div>
          ${last ? `<p class="small">${esc(last)}</p>` : ''}
        </div>`;
}

// Shadowdark's torch (2026-11-08, domain/torchTimer.js): a real-time
// countdown on the Party tab while Shadowdark is in use. The shell ticks the
// [data-torch-remaining] text every second without re-rendering the panel.
function torchTimerHtml(doc) {
  const now = Date.now();
  const l = lightState(doc);
  const left = lightRemaining(doc, now);
  const lit = isLit(doc, now);
  const out = left <= 0;
  return `<div class="torch-timer ${lit ? 'lit' : ''} ${out ? 'out' : ''}" data-torch-timer>
    <span class="torch-flame" aria-hidden="true">${out ? uiIcon('moon') : uiIcon('flame')}</span>
    <span class="torch-label">${esc(l.label)}</span>
    <span class="torch-remaining" data-torch-remaining aria-live="polite">${out ? 'Out' : formatLight(left)}</span>
    ${lit ? `<button type="button" class="btn ghost sm" data-torch-pause title="Pause the torch (the hour stops counting)">${uiIcon('pause')} Pause</button>`
      : `<button type="button" class="btn sm" data-torch-start title="Light it: an hour of real time">${out ? `${uiIcon('flame')} Light a new torch` : `${uiIcon('flame')} Light`}</button>`}
    ${!out ? `<button type="button" class="icon-btn" data-torch-reset title="Replace with a fresh torch (a full hour, unlit)" aria-label="New torch">${uiIcon('rotate-ccw')}</button>` : ''}
  </div>`;
}

function gameSystemActivationSection(doc, ui) {
  return licenseFamilies().map((family) => `
    <div class="settings-group game-system-family">
      <h4>${esc(family.label)}</h4>
      ${family.licenses.map((lic) => licenseRow(doc, lic, ui)).join('')}
    </div>`).join('');
}

// Content Packs (domain/contentPack.js): export/import just Entities/Guide
// docs/Journal entries as a portable, additive file — distinct from the
// whole-campaign JSON export/import right above it (which REPLACES the
// current campaign), so this lives directly beneath it in the same "Data"
// area of the General tab rather than a separate tab of its own. The three
// checkboxes are ephemeral UI state (ui.contentPackFlags, shell.js) — which
// sections the next Export click includes; unchecked means "not in this
// file at all," not "export an empty list."
// Importing the shipped content/data packs into a campaign lives in
// Settings -> Campaigns -> Source Data (sourceDataSection); this is just the
// export/import controls.
function contentPackSection(ui) {
  const flags = ui.contentPackFlags || { entities: false, guide: false, journal: false, journalText: false, images: true };
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Selective Content Import/Export', 'settings-content-packs')}
      ${helpBody('settings-content-packs', 'Export just Entities, Guide docs, and/or Journal entries as a portable file, then import it into another campaign — or tick "Journal as text" for a readable .txt of the Journal alongside it — additive, unlike the whole-campaign export above. With <b>with their images</b> ticked, every thumbnail and image that goes with the entities travels in the file too, and is relinked on import. Entities skip anything that already exists by name (safe to import the same pack twice, or several overlapping packs; a skipped entity keeps its own images); Guide docs and Journal entries always import fresh, no dedup.', ui)}
      <div class="content-pack-checks">
        <label class="chip sm"><input type="checkbox" data-content-pack-flag="entities" ${flags.entities ? 'checked' : ''}> Entities</label>
        <label class="chip sm" title="Every thumbnail and image that goes with the exported entities travels in the file, so nothing is lost"><input type="checkbox" data-content-pack-flag="images" ${flags.images ? 'checked' : ''} ${flags.entities ? '' : 'disabled'}> with their images</label>
        <label class="chip sm"><input type="checkbox" data-content-pack-flag="guide" ${flags.guide ? 'checked' : ''}> Guide docs</label>
        <label class="chip sm"><input type="checkbox" data-content-pack-flag="journal" ${flags.journal ? 'checked' : ''}> Journal entries</label>
        <label class="chip sm" title="A plain-text .txt of every Journal entry, for reading or printing — not re-importable"><input type="checkbox" data-content-pack-flag="journalText" ${flags.journalText ? 'checked' : ''}> Journal as text (.txt)</label>
      </div>
      <div class="btn-col">
        <button class="btn" data-export-content-pack>Export Selected</button>
        <label class="btn ghost file-btn">Import Content Pack<input type="file" accept=".json,application/json" data-import-content-pack hidden></label>
      </div>
      ${sectionHeadRow('h3', 'Images Only', 'settings-image-pack')}
      ${helpBody('settings-image-pack', 'Sync carries each image’s record but never its file. To bring the files across by hand, export every image in this campaign here and import the file on the other device (or into another campaign): images that are already there get their missing file, new ones are added and linked to their entity by name. Images added from a link fetch themselves on your other devices; see Gallery.', ui)}
      <div class="btn-col">
        <button class="btn" data-export-image-pack>${uiIcon('download')} Export Images</button>
        <label class="btn ghost file-btn">${uiIcon('upload')} Import Images<input type="file" accept=".json,application/json" data-import-image-pack hidden></label>
      </div>
      ${googleDriveSettingsHtml(ui)}
    </div>`;
}

// Settings › General › Google Drive (WIKI-ROADMAP D1,
// design/adr/google-drive.md): connect, the status panel (account, quota,
// pending jobs, last backup, last error), the reconnect banner, and the
// setup values this device uses.
function googleDriveSettingsHtml(ui) {
  const d = ui.drive;
  if (!d) return '';
  const v = d.view;
  const busy = d.busy === 'connecting';
  const statusText = {
    unsupported: 'Needs GMAtlas opened from its web address. Google sign-in doesn’t work from a file on this computer.',
    unconfigured: 'Not set up on this device yet: fill in the setup values below.',
    disconnected: 'Not connected.',
    reconnect: v.banner ? 'Access removed or expired.' : 'Connected before. Sign in again for this session.',
    connected: 'Connected.',
  }[v.status];
  const buttons = v.status === 'connected'
    ? `<button class="btn ghost" data-drive-refresh>${uiIcon('rotate-cw')} Refresh</button><button class="btn ghost" data-drive-disconnect>Disconnect</button>`
    : (v.status === 'disconnected' || v.status === 'reconnect')
      ? `<button class="btn" data-drive-connect ${busy ? 'disabled' : ''}>${busy ? 'Connecting…' : v.status === 'reconnect' ? 'Reconnect Google Drive' : 'Connect Google Drive'}</button>`
      : '';
  const fmtAt = (iso) => { const t = Date.parse(iso || ''); return Number.isFinite(t) ? new Date(t).toLocaleString() : ''; };
  const field = (key, label, placeholder) => `<label class="field-label">${label}${d.shipped[key] && !d.saved[key] ? ' <span class="dim small">(built in)</span>' : ''}
      <input type="text" class="drive-config-input" data-drive-config="${key}" value="${esc(d.saved[key])}" placeholder="${esc(d.shipped[key] ? 'built in; type to override' : placeholder)}" spellcheck="false" autocomplete="off"></label>`;
  return `
      ${sectionHeadRow('h3', 'Google Drive', 'settings-google-drive')}
      ${helpBody('settings-google-drive', `Connect this device to your Google Drive. Images you choose with <b>${uiIcon('cloud')} From Google Drive</b> (Gallery, or an entity’s photo) remember their Drive file, and every other device signed in to the same Google account fetches that same file straight from Drive. Nothing passes through GMAtlas’s server. GMAtlas only ever sees files you choose or files it made itself (Google’s <i>drive.file</i> access). Sign-in lasts the session and is never stored. Backing up campaigns to Drive comes later. Setting up needs a free Google Cloud project once: the steps are in <i>docs/google-setup.md</i>.`, ui)}
      ${driveBannerHtml(ui)}
      <div class="drive-status">
        <p><b>Status:</b> ${esc(statusText)}</p>
        ${v.account ? `<p><b>Account:</b> ${esc(v.account)}</p>` : ''}
        ${v.quota ? `<p><b>Storage:</b> ${esc(v.quota)}</p>` : ''}
        <p><b>Pending jobs:</b> ${v.pendingJobs ? `${v.pendingJobs} image${v.pendingJobs === 1 ? '' : 's'} to fetch` : 'none'}</p>
        <p><b>Last backup:</b> ${v.lastBackup ? esc(fmtAt(v.lastBackup)) : 'none yet (campaign backups to Drive aren’t built yet)'}</p>
        ${v.lastError ? `<p class="drive-error"><b>Last error</b>${v.lastErrorAt ? ` (${esc(fmtAt(v.lastErrorAt))})` : ''}: ${esc(v.lastError)}</p>` : ''}
      </div>
      ${buttons ? `<div class="btn-col">${buttons}</div>` : ''}
      <details class="drive-setup" ${v.status === 'unconfigured' ? 'open' : ''}>
        <summary>Setup values (this device)</summary>
        ${field('clientId', 'OAuth client ID', '…apps.googleusercontent.com')}
        ${field('apiKey', 'API key (for choosing files)', 'AIza…')}
        ${field('appId', 'Project number', '123456789012')}
      </details>`;
}

// Settings -> Campaigns -> Source Data: preload game data into THIS campaign.
// Lists every content pack (lifeforms/enemies under assets/content-packs/)
// and data pack (Hostile's canon-location zones under assets/data-packs/)
// whose sourcebook's license is owned and in use by the campaign's profile
// (isPackInUse — the same test that scopes the Docs library), grouped by
// license, each with its own Import. Every import is additive and skips
// entities that already exist by name, so re-running one is harmless.
// Each Hostile zone imports on its own (data-data-pack-import).
function sourceDataSection(doc, ui) {
  const contentImporting = ui.contentPackImporting || new Set();
  const dataImporting = ui.dataPackImporting || new Set();
  // A pack already in the campaign stays listed (with Remove) after its book
  // stops being in use, which is when a GM wants it out again.
  const packs = CONTENT_PACKS_MANIFEST.filter((pk) => isPackInUse(doc.settings, pk) || countSourcePackEntities(doc, pk.id));
  const groups = new Map();
  for (const pk of packs) {
    const lic = licenseFor(pk.supplement || pk.ruleset);
    const label = lic.family === lic.label ? lic.label : lic.family + ': ' + lic.label;
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(pk);
  }
  const row = (pk) => {
    const isData = pk.kind === 'data-pack';
    const busy = (isData ? dataImporting : contentImporting).has(pk.id);
    const attr = isData ? 'data-data-pack-import' : 'data-content-pack-import';
    const kindLabel = isData ? 'Locations' : pk.contents === 'equipment' ? 'Weapons & equipment' : 'Lifeforms & enemies';
    const imported = countSourcePackEntities(doc, pk.id);
    const notInUse = !isPackInUse(doc.settings, pk);
    const btn = imported
      ? `<button type="button" class="btn ghost sm danger" data-source-pack-remove="${esc(pk.id)}" title="Delete the ${imported} record${imported === 1 ? '' : 's'} this pack added to the campaign">Remove</button>`
      : `<button type="button" class="btn ghost sm" ${attr}="${esc(pk.id)}" ${busy ? 'disabled' : ''}>${busy ? 'Importing…' : 'Import'}</button>`;
    return `<li class="source-data-row">
        <span><b>${esc(pk.title)}</b> <span class="chip sm">${kindLabel}</span>${imported ? ` <span class="dim small">${imported} in campaign</span>` : ''}${notInUse ? ' <span class="chip sm" title="Its book is no longer in use in this campaign">not in use</span>' : ''}<br><span class="dim small">${esc(pk.description || '')}</span></span>
        ${btn}
      </li>`;
  };
  const body = [...groups.entries()].map(([label, list]) => `
      <h4>${esc(label)}</h4>
      <ul class="rules-provider-legend source-data-list">${list.map(row).join('')}</ul>`).join('');
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Source Data', 'settings-source-data')}
      ${helpBody('settings-source-data', "Preload game data into this campaign from the sourcebooks it uses — lifeforms and enemies as entities, weapons and equipment as Items, Hostile's canon worlds and stations as Locations. Only packs whose license you own (Settings → Licenses) and whose game system this campaign's profile designates are listed. Imports add to the campaign and skip anything that already exists by name. Once a pack is in the campaign its button becomes Remove, which deletes every record it added (with any edits made to them) — for when the campaign stops using that book or supplement; a pack stays listed while it has records here, even after its book is no longer in use. Needs the app served over http(s) (npm run serve).", ui)}
      ${body || '<p class="dim small">No source data for this campaign\'s game systems — own a license in Settings → Licenses and designate its game system in Settings → Modules.</p>'}
    </div>`;
}

// Licenses tab: the license list (gameSystemActivationSection above — every
// sourcebook with its Load button and authoring status) followed by a
// read-only list of every installable pack under /assets/ (data/
// contentPacksManifest.js), grouped by game system. licenseStatus exists so
// a future server-verified entitlement check has somewhere real to write
// its answer, not enforced here today.
function licensesSection(doc, ui) {
  // Ownership is install-wide (appConfig.licenses via the overlay on doc.settings),
  // so this reads plain doc — no profile draft involved. Each license row
  // lists its own sourcebooks AND content packs (gameSystemActivationSection).
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Licenses', 'settings-licenses')}
      ${helpBody('settings-licenses', "Each license is granted by owning its sourcebook, and stands on its own — a Compendium never needs its core book. Tick the ones you own (applies to every campaign on this install); open licenses need no tick. Owning a license turns nothing on: a campaign gets a license's rules, Turn Steps, and sourcebooks in its Docs library only once its profile designates that game system — as its Module for Profile, or in the Rules Constitution (Modules tab). Load stores a sourcebook in this install for offline use; a content pack's Import adds its lifeforms/locations to the current campaign.", ui)}
    </div>
    ${gameSystemActivationSection(doc, ui)}
    ${rulebookTermsSection(ui)}
    ${rulebookTablesLicenseSection(doc, ui)}`;
}

// The rulebooks' tables (direct request, 2026-12-25): per book in play,
// whether it has been read, how many tables, and why not.
function rulebookTablesLicenseSection(doc, ui) {
  const books = activeRulebooks(doc);
  const unowned = unlicensedRulebooks(doc);
  if (!books.length && !unowned.length) return '';
  const store = ui.rulebookTables || {};
  const scanning = ui.rbScanning || new Set();
  const rows = books.map((b) => {
    const rec = store[b.id];
    const state = rulebookTableStatus(rec);
    const when = rec && rec.scannedAt ? esc(new Date(rec.scannedAt).toLocaleDateString()) : '';
    const status = state === 'locked' ? '<span class="dim small">Locked: unlocks with your copy of the book, imported above.</span>'
      : state === 'failed' ? `<span class="small rulebook-terms-failed">${esc(rec.failure)}</span>`
      : state === 'licensed' ? `<span class="small">${uiIcon('check')} ${rec.tables.length} tables unlocked from your copy ${when}</span>`
      : `<span class="small">${rec.tables.length} tables read from your copy ${when} ${helpTip('Your copy is a file GMAtlas does not know, so its tables were read from it directly, which can be less tidy than the tables GMAtlas ships.')}</span>`;
    return `<div class="rulebook-terms-row"><b>${esc(b.label)}</b> ${status}
      <button type="button" class="btn ghost sm" data-rb-scan="${esc(b.id)}" ${scanning.has(b.id) ? 'disabled' : ''}>${uiIcon('book-open')} ${scanning.has(b.id) ? 'Unlocking…' : state === 'licensed' || state === 'read' ? 'Unlock again' : 'Unlock the tables'}</button></div>`;
  }).join('');
  const locked = unowned.map((b) => `<div class="rulebook-terms-row"><b>${esc(b.label)}</b> <span class="dim small">${uiIcon('lock')} Own its license above to unlock its tables.</span></div>`).join('');
  return `<div class="settings-group"><h4>Rulebook tables ${helpTip('GMAtlas ships the roll tables of these rulebooks locked. Own the book’s license and import your copy of its PDF, and they unlock on this device into the Oracle panel, with the modifiers in them in its Glossary. They never leave the device.')}</h4>${rows}${locked}</div>`;
}

// Rulebook descriptions (direct request, 2026-12-24): for each ruleset with
// character terms (data/rulebookTerms.js), whether its rulebook has been
// read for their descriptions, how many were found, and the log of the
// ones that weren't (ui/rulebookScan.js). ui.rulebookTerms is
// appConfig.rulebookTerms.
function rulebookTermsSection(ui) {
  const library = (ui && ui.rulebookTerms) || {};
  const rows = Object.entries(RULEBOOK_TERM_SETS).map(([id, set]) => {
    const entry = library[id];
    const total = set.terms().length;
    const status = !entry ? '<span class="dim small">Not read yet: it is read when a campaign on this rules profile opens (served over http).</span>'
      : entry.failure ? `<span class="small rulebook-terms-failed">${esc(entry.failure)}</span>`
      : `<span class="small">${Object.keys(entry.mapped || {}).length} of ${total} described from ${esc(entry.docTitle || 'the rulebook')}</span>`;
    const errorItems = ((entry && entry.errors) || []).map((x) => '<li><b>' + esc(x.label || x.key) + '</b> (' + esc(x.kind) + '): ' + esc(x.reason) + (x.page ? ' · nearest PDF page ' + x.page : '') + '</li>').join('');
    const errors = entry && (entry.errors || []).length
      ? `<details class="rulebook-terms-log"><summary class="small">${entry.errors.length} not found</summary><ul class="small">${errorItems}</ul></details>`
      : '';
    return `<div class="rulebook-terms-row">
        <div><b>${esc(set.label)}</b> ${status}${entry && entry.scannedAt ? ` <span class="dim small">· ${esc(String(entry.scannedAt).slice(0, 10))}</span>` : ''}</div>
        ${errors}
        <button type="button" class="btn ghost sm" data-rulebook-scan="${esc(id)}" title="Read the rulebook again for its descriptions of character types, origins, traits and backgrounds">${uiIcon('book-open')} ${entry ? 'Read again' : 'Read the rulebook'}</button>
      </div>`;
  }).join('');
  return `<div class="settings-group">
      <h3>Rulebook descriptions ${helpTip('Tooltips for character types, origins, traits and backgrounds quote the rulebook. Each rules profile’s rulebook is read once, the first time a campaign on it opens; what could not be matched is listed here and keeps the short summary.')}</h3>
      ${rows || '<p class="dim small">No rules profile has character terms to look up yet.</p>'}
    </div>`;
}

// Trade Economy Model (docs/adr/0013-trade-economy-types.md): a Location's
// economy type is an ordinary tag (tagEditor above already suggests the
// active model's labels for Location entities — entities.js's
// listTagVocabulary), not a new structured field, so this section is just a
// model switch plus a read-only reference list, the same
// pattern rulesConstitutionSection above already uses. Only one model is
// active at a time; switching it changes future tag SUGGESTIONS only — a
// Location already tagged from the other model keeps working, since
// trade.js's economyBiasAt checks both models regardless of which is active.
// Direct follow-up request: "Make 'Trade Economy Model' and 'Biomes
// (Sci-Fi (generic))' into section headers that are collapsed by
// default." Both now use the same generic collapsible-header mechanism
// the Navigator workflow groups just adopted (ui.collapsedActorGroups
// Set + data-actor-group-toggle, shell.js's handler is already fully
// generic — no new wiring needed) rather than sectionHeadRow's own plain
// static <h3>, which has no collapse concept at all. Each piece built as
// its own flat `const` first, not nested inside another template
// literal's ${} — scripts/build.js's regex-based bundler doesn't reliably
// track nested-backtick depth (see dashboardTrackersBlock's own note).
function tradeEconomyModelSection(doc, ui) {
  const active = doc.settings.tradeEconomyModel || 'hostile';
  const collapsedSet = (ui && ui.collapsedActorGroups) || new Set();
  const sectionKey = 'settings:trade-economy';
  const sectionCollapsed = !collapsedSet.has(sectionKey);
  const headRow = `<div class="section-head-row">
      <button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="${esc(sectionKey)}">${sectionCollapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} Trade Economy Model</button>
      <span class="entity-chip-row">${helpToggle('settings-trade-economy')}</span>
    </div>`;
  const modelSelect = `
    <label class="field-label">Model
      <select data-trade-economy-model-select>
        ${ECONOMY_MODELS.map((m) => `<option value="${m.id}" ${m.id === active ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
      </select>
    </label>`;
  // 'none' (direct follow-up request) hides and collapses everything below
  // the model switch itself — this app is a sandbox for one ruleset or a
  // mix, not every feature always on, so a profile that doesn't use the
  // Trade Economy Model mechanic shouldn't show its reference lists at all.
  if (active === 'none') {
    const bodyHtml = sectionCollapsed ? '' : `
      ${helpBody('settings-trade-economy', "Set a Location's Development Level (on its Location card) to one of these to bias its market prices beyond the manual supply/demand dials — unset Locations are unaffected. \"None\" turns this mechanic off entirely for this profile; a Location already tagged from when a model was active keeps working if you switch a model back on.", ui)}
      ${modelSelect}`;
    return `
    <div class="settings-group">
      ${headRow}
      ${bodyHtml}
    </div>`;
  }
  const types = economyTypesForModel(active);
  const rows = types.map((t) => `
    <li><b>${esc(t.label)}</b> — <span class="dim small">scarcity ${t.scarcity}/10, manufacturing ${t.manufacturing}/10.</span> ${esc(t.description)}</li>`).join('');
  const biomes = biomesForGenrePack(resolveBiomeGenrePackId(doc));
  const biomeRows = biomes.map((b) => `
    <li><b>${esc(b.label)}</b> — <span class="dim small">water ${b.resourceScarcity.water}, fuel ${b.resourceScarcity.fuel}, food ${b.resourceScarcity.food}, ore ${b.resourceScarcity.ore}, tech ${b.resourceScarcity.tech}, luxury ${b.resourceScarcity.luxury} (/10).</span> ${esc(b.description)}</li>`).join('');
  const biomesLabel = (GENRE_PACKS.find((p) => p.id === (doc.settings.genrePack || 'sci-fi-generic')) || {}).label || 'active pack';
  const biomesKey = 'settings:trade-economy-biomes';
  const biomesCollapsed = !collapsedSet.has(biomesKey);
  const biomesHeadRow = `<div class="section-head-row">
      <button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="${esc(biomesKey)}">${biomesCollapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} Biomes (${esc(biomesLabel)})</button>
    </div>`;
  const biomesBodyHtml = biomesCollapsed ? '' : `
      ${helpTip(`Set a Location's Biome (on its Location card) to one of these to bias prices by resource type, independent of and compounding with Development Level. Dials are 0-10, 0 = locally abundant/cheap, 10 = scarce/expensive.`)}
      <ul class="rules-provider-legend">${biomeRows}</ul>`;
  const bodyHtml = sectionCollapsed ? '' : `
      ${helpBody('settings-trade-economy', 'Set a Location\'s Development Level (on its Location card) to one of these to bias its market prices beyond the manual supply/demand dials — unset Locations are unaffected. Only one model is active at a time, but a Location already tagged the old way (a matching tag instead of the field) keeps working if you switch.', ui)}
      ${modelSelect}
      <ul class="rules-provider-legend">${rows}</ul>
      ${biomesHeadRow}
      ${biomesBodyHtml}`;
  return `
    <div class="settings-group">
      ${headRow}
      ${bodyHtml}
    </div>`;
}

// HOSTILE Canon Locations (docs/adr/0026-hostile-canon-locations.md): a
// UWP reference legend, gated to the Hostile genre pack — the Universal
// World Profile format is Cepheus Engine/HOSTILE-specific, not a generic
// sci-fi concept the way Trade Economy Model/Biome above are. Importing
// the zones themselves lives in Settings -> Campaigns -> Source Data. This
// reference is a collapsed "World Information" section (ui.collapsedActorGroups
// / data-actor-group-toggle) under the Hostile license on the Licenses tab.
// Hostile's own reference, rendered under the Hostile license row once
// that license is owned (licenseRow above).
function hostileWorldInformationSection(doc, ui) {
  const key = 'settings:hostile-world-information';
  const collapsedSet = (ui && ui.collapsedActorGroups) || new Set();
  const collapsed = !collapsedSet.has(key);
  const headRow = `<div class="section-head-row">
      <button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="${esc(key)}">${collapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} World Information</button>
    </div>`;
  if (collapsed) return headRow;
  const starportRows = STARPORT_CLASSES.map((s) => `
    <li><b>${esc(s.code)} — ${esc(s.label)}</b> <span class="dim small">${esc(s.description)}</span></li>`).join('');
  const baseRows = BASES.map((b) => `
    <li><b>${esc(b.code)}</b> — <span class="dim small">${esc(b.label)}: ${esc(b.description)}</span></li>`).join('');
  const tradeCodeRows = TRADE_CODES.map((t) => `
    <li><b>${esc(t.label)}</b> <span class="dim small">(${esc(t.code)})</span> — <span class="dim small">${esc(t.description)}</span></li>`).join('');
  const bodyHtml = `
    <p class="dim small" style="margin-top: var(--sp-3);">The HOSTILE Settings sourcebook's own world gazetteer — ${HOSTILE_LOCATIONS_META.worldCount} worlds, ${HOSTILE_LOCATIONS_META.starCount} star systems, and ${HOSTILE_LOCATIONS_META.baseCount} bases authored so far (${esc(HOSTILE_LOCATIONS_META.zoneLabel)}), more zones queued. Importing creates a real, fully-editable Location entity per world/star/base (bases and stars first, so every world's references resolve); already-imported ones (matched by name) are skipped, so it's safe to re-run after a new zone is added. Fetches the data pack over the network at click time — needs <code>npm run serve</code> (won't work opened directly as a <code>file://</code> page).</p>
    <h4>Starport Classes</h4>
    <ul class="rules-provider-legend">${starportRows}</ul>
    <h4>Bases</h4>
    <ul class="rules-provider-legend">${baseRows}</ul>
    <h4>Trade Codes</h4>
    <ul class="rules-provider-legend">${tradeCodeRows}</ul>`;
  return `${headRow}${bodyHtml}`;
}

// Game Mechanics Index (docs/adr/0014-mechanics-index-pdfjs.md): a Settings
// trigger for the async PDF.js scan (ui/mechanicsScan.js) that populates
// the Guide drawer's clickable term -> page list below. Just the button and
// a status line here — the actual results render in the Guide, alongside
// the freeform reference text they're meant to accompany.
function mechanicsIndexSection(doc, ui) {
  const entries = getMechanicsIndex(doc);
  const scanning = !!(ui && ui.mechanicsScanning);
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Game Mechanics Index', 'settings-mechanics-index')}
      ${helpBody('settings-mechanics-index', "Scans the Reference Library's PDFs relevant to your active stat module (plus Hostile's own core material) for terms like Strain, Supply, Momentum, and links each to the page it turns up on, in the Guide drawer below.", ui)}
      <button class="btn ghost" data-mechanics-scan ${scanning ? 'disabled' : ''}>${scanning ? 'Scanning…' : `${uiIcon('refresh-cw')} Refresh Mechanics Index`}</button>
      <p class="dim small">${entries.length ? `${entries.length} term(s) indexed.` : 'Not scanned yet.'}</p>
      <p class="dim small">Needs the app served over http(s) (<code>npm run serve</code>) — reading local PDFs is blocked when running straight off <code>file://</code>.</p>
    </div>`;
}

// Sourcebook Tables of Contents (design/adr/reference-toc-library.md),
// Settings → General: a link that opens one row per PDF in this campaign's
// local Docs library — ✓ when the Guide already has its TOC (never
// regenerated or overwritten), "no bookmarks" when a remembered scan found
// nothing, otherwise a "Create" link that scans it (ui/tocScan.js) into a
// Guide doc under "Table of Contents".
function sourcebookTocSection(doc, ui) {
  const scanning = !!ui.tocScanning;
  const library = ui.tocLibrary || {};
  const sources = listTocSources(doc, ui.refDocBlobKeys || new Set());
  const rows = sources.map((s) => {
    const remembered = library[s.sourceKey];
    let status;
    if (findReferenceToc(doc, s)) status = `<span class="dim small">${uiIcon('check')} In Guide</span>`;
    else if (remembered && !remembered.entries.length) status = '<span class="dim small">No bookmarks</span>';
    else if (!ui.canScanToc) status = '';
    else status = `<a href="#" data-toc-create="${esc(s.sourceKey)}" ${scanning ? 'aria-disabled="true"' : ''}>Create TOC</a>${isTocDeclined(doc, s.sourceKey) ? ' <span class="dim small">(declined earlier)</span>' : ''}`;
    return `<li class="toc-source-row"><span>${esc(s.docTitle)}</span> ${status}</li>`;
  }).join('');
  const missing = sources.filter((s) => !findReferenceToc(doc, s) && !(library[s.sourceKey] && !library[s.sourceKey].entries.length)).length;
  const body = !ui.tocOfferOpen ? '' : `
      ${sources.length ? `<ul class="toc-source-list">${rows}</ul>` : '<p class="dim small">No PDFs in this campaign’s Docs library yet.</p>'}
      ${ui.canScanToc && missing > 1 ? `<a href="#" data-toc-create-all>${scanning ? 'Scanning…' : `Create all ${missing} missing`}</a>` : ''}
      ${ui.canScanToc ? '' : '<p class="dim small">Needs the app served over http(s) (<code>npm run serve</code>) — reading local PDFs is blocked when running straight off <code>file://</code>.</p>'}`;
  return `
    <div class="settings-group">
      ${sectionHeadRow('h3', 'Sourcebook Tables of Contents', 'settings-toc')}
      ${helpBody('settings-toc', 'Reads a PDF’s bookmarks and writes a linked table of contents into the Guide, under "Table of Contents". A TOC made once is remembered in this browser and added to every campaign that shows the same PDF. Existing TOCs are never overwritten or duplicated.', ui)}
      <a href="#" data-toc-offer-toggle>${ui.tocOfferOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Create Guide TOCs for sourcebooks${missing ? ` (${missing} without one)` : ''}</a>
      ${body}
    </div>`;
}

// Settings restructuring: filters by the PROFILE BEING EDITED, fixing a
// real pre-existing drift the research pass flagged — this used to read
// doc.settings.genrePack (the active campaign's own genre), which could
// disagree with whatever profile a GM was mid-editing elsewhere in this
// same tab. `doc` here is already profileAsSettingsDoc(realDoc, draft)
// from the caller, so doc.settings.* (genrePack/statRuleset/
// rulesProviderChoices/gameSystemActivations) all correctly reflect the
// draft already — no separate `draft` param needed any more now that the
// list filter (direct follow-up request: "Limit the 'Statblock Templates
// (LifeForm)' options to only those that belong to the module of the game
// system and other game system modules that might be enabled in the
// 'Rules Constitution'") is matchesEnabledModule (data/
// rulesConstitution.js), which only ever reads doc.settings.
function statblockTemplateEditor(doc) {
  const templates = listTemplates(doc.settings).filter((t) => matchesEnabledModule(t.ruleset, doc.settings));
  const systems = templates.map((t) => `
    <details class="tpl-system">
      <summary>${esc(t.label)} <span class="dim small">(${t.fields.length} field${t.fields.length === 1 ? '' : 's'})</span></summary>
      <div class="tpl-field-list">
        ${t.fields.map((f, i) => templateFieldRow(t.id, f, i, t.fields.length)).join('') || '<p class="dim small">No fields yet.</p>'}
      </div>
      <button class="chip sm" data-tpl-field-add="${esc(t.id)}">${uiIcon('plus')} Field</button>
    </details>`).join('');

  const term = bestiaryTerm(doc.settings.genrePack);
  return `
    <div class="settings-group">
      <h3 title="Per-system NPC/creature field manifests — game system, field kind (attribute badge vs track/progress-bar), roll method, and sort order. An NPC picks one template from its statblock's &quot;${esc(term)} template&quot; selector.">Statblock Templates (${esc(term)})</h3>
      <div class="tpl-system-list">${systems}</div>
      <button class="btn ghost sm" data-tpl-system-add>${uiIcon('plus')} Game system</button>
    </div>`;
}

function templateFieldRow(systemId, f, i, count) {
  const key = `${systemId}::${i}`;
  const rollMethod = f.rollMethod || 'none';
  return `
    <div class="tpl-field-row">
      <input class="tpl-field-key-input" data-tpl-field-key="${key}" value="${esc(f.key)}" placeholder="Field name">
      <select data-tpl-field-kind="${key}">
        ${FIELD_KINDS.map((k) => `<option value="${k.id}" ${k.id === f.kind ? 'selected' : ''}>${k.label}</option>`).join('')}
      </select>
      ${f.kind !== 'text' ? `
        <select data-tpl-field-rollmethod="${key}">
          ${ROLL_METHODS.map((m) => `<option value="${m.id}" ${m.id === rollMethod ? 'selected' : ''}>${m.label}</option>`).join('')}
        </select>
        ${f.kind === 'attribute' ? `
        <select data-tpl-field-format="${key}">
          ${FIELD_FORMATS.map((fmt) => `<option value="${fmt.id}" ${fmt.id === (f.format || 'sign') ? 'selected' : ''}>${fmt.label}</option>`).join('')}
        </select>` : ''}
        ${f.kind === 'track' ? `<label class="tpl-field-max">Max ${numStepper(`<input type="number" min="1" data-tpl-field-max="${key}" value="${f.max || 5}">`)}</label>` : ''}
        ${(rollMethod === 'flat' || rollMethod === 'traveller') ? `<label class="tpl-field-max">Target ${numStepper(`<input type="number" min="1" data-tpl-field-target="${key}" value="${f.target || (rollMethod === 'traveller' ? 8 : 6)}">`)}</label>` : ''}
      ` : ''}
      <span class="tpl-field-actions">
        <button class="icon-btn" data-tpl-field-up="${key}" title="Move up" ${i === 0 ? 'disabled' : ''}>${uiIcon('arrow-up')}</button>
        <button class="icon-btn" data-tpl-field-down="${key}" title="Move down" ${i === count - 1 ? 'disabled' : ''}>${uiIcon('arrow-down')}</button>
        <button class="icon-btn" data-tpl-field-remove="${key}" title="Remove field">${uiIcon('x')}</button>
      </span>
    </div>`;
}

// Expanded Party Roster card: reuses statblockSection() WHOLESALE (the
// exact same interactive Entity Editor rendering — collapse/remove-group,
// +Field/+Track, Enhancements, click-to-roll) rather than a separate
// read-only summary, per direct request ("match the conventions of the
// Composer... clicking a stat should roll that stat with modifier per the
// rules appropriate to that statblock"). The ONLY thing that changes vs.
// the Entity Editor's own call is opts.entityId — trackRow/attrRow thread
// it into their data-statblock-* keys so a click here resolves against
// THIS card's entity even though it's very likely not the Entity Editor's
// currently-active one (see shell.js's parseStatblockKey).
// Expanded Party Roster card (direct follow-up correction — reversing the
// earlier "reuse statblockSection() wholesale" approach after trying it):
// every field's PILL renders as a small "button-like box" — the stat's
// name on the first line, its current value on the second. An attribute
// pill is click-to-ROLL only, never editable directly ("that only
// happens in the entity editor" — still true for attributes). A track
// pill's click TOGGLES its own tracker open below instead
// (partyStatTrackExpansion) — and a later direct follow-up request
// ("make the tracker editable... in the party roster as well as entity
// editor") made THAT expanded view genuinely editable, the one exception
// to "read-only here" — its boxes are the same click-to-set control
// trackRow's own Entity Editor view uses. A new dedicated
// data-party-stat-roll (shell.js) reuses performFieldRoll, the
// exact same roll logic attrRow/trackRow's own triggers call, just without
// any of their edit affordances riding along with it.
// Direct follow-up request: "narrow the button-only statblock fields...
// so that all five attribute fields fit on one line and then all five
// tracker counters fit on one line" — attribute-kind and track-kind
// fields now render as TWO separate .party-stat-pills rows (a plain-text
// field, e.g. "Notable Gear", gets a third, since it's neither) instead of
// one mixed row, which is what actually forced wrapping before (9+ pills
// competing for one line, not 5). A track pill's click shows its full
// box-row view (partyStatTrackExpansion) directly below the tracks row —
// "the tracker for that one tracker is displayed in the next row." Direct
// follow-up request: "it should disappear if clicked again or be replaced
// with another tracker if another field is picked" — at most ONE
// expansion is ever open at a time app-wide (ui.expandedPartyStatField, a
// single nullable key, not a Set), so picking a different track field
// swaps the open one instead of stacking a second below it.
function partyMemberStatblocks(e, doc, ui, opts = {}) {
  const sorted = sortStatblockGroups(e.statblocks, doc.settings, e.statblocksManualOrder);
  const openKey = (ui && ui.expandedPartyStatField) || null;
  // Direct follow-up request: "remove the description of the character
  // sheet... in the dropdown of the entity on the Party panel if there is
  // only one character sheet on the entity" — same count/reasoning as
  // characterSheetGroupBlock's own identical suppression in the Entity
  // Editor: the "Character Sheet · {ruleset}" label only earns its keep
  // telling several of them apart. Scoped to kind:'character' groups only
  // — a Bestiary/Vehicle/Gear group's own label is untouched regardless.
  const characterSheetCount = (e.statblocks || []).filter((g) => g.kind === 'character' && !g.archived).length;
  // Inactive (archived) groups aren't part of the sheet — the Entity Editor
  // lists those separately, where they can be removed.
  return sorted.filter(({ group }) => !group.archived).map(({ group, index: gi }) => {
    const fields = (group.fields || []).map((f, fi) => ({ f, fi }));
    const attrs = fields.filter(({ f }) => f.attribute);
    const tracks = fields.filter(({ f }) => f.track);
    const other = fields.filter(({ f }) => !f.attribute && !f.track);
    const pillOpts = { compact: opts.compact, ruleset: group.ruleset };
    const attrPills = attrs.map(({ f, fi }) => partyStatPill(f, e.id, gi, fi, pillOpts)).join('');
    const trackPills = tracks.map(({ f, fi }) => partyStatPill(f, e.id, gi, fi, { ...pillOpts, expanded: openKey === `${e.id}::${gi}::${fi}` })).join('');
    const otherPills = other.map(({ f, fi }) => partyStatPill(f, e.id, gi, fi, pillOpts)).join('');
    const openTrack = tracks.find(({ fi }) => openKey === `${e.id}::${gi}::${fi}`);
    if (!attrPills && !trackPills && !otherPills) return '';
    // Direct follow-up request: "Remove the title of the statblock in the
    // combat tracker (to save space)" — opts.compact (set only by the
    // Combat Tracker's own call site) drops the group label entirely; the
    // Party Roster's own expanded card (opts.compact unset) is unaffected.
    const hideLabel = opts.compact || (group.kind === 'character' && characterSheetCount <= 1);
    return `<div class="party-stat-group">
      ${hideLabel ? '' : `<div class="party-stat-group-label">${esc(statblockGroupLabel(group, doc))}</div>`}
      ${attrPills ? `<div class="party-stat-pills">${attrPills}</div>` : ''}
      ${trackPills ? `<div class="party-stat-pills">${trackPills}</div>` : ''}
      ${otherPills ? `<div class="party-stat-pills">${otherPills}</div>` : ''}
      ${openTrack ? `<div class="party-stat-track-expansions">${partyStatTrackExpansion(openTrack.f, e.id, gi, openTrack.fi)}</div>` : ''}
    </div>`;
  }).join('');
}

// One stat's read-only box — label/value shape and rollability mirror
// attrRow/trackRow's own conventions exactly (attribute default rollMethod
// 'none', track default 'action' for backward compatibility with fields
// predating Bestiary templates — see CLAUDE.md's own note on this), just
// rendered as a plain <button>/<span> instead of an <input> or a row of
// click-to-set boxes. A plain text field (e.g. "Notable Gear") has no roll
// concept at all — shown the same way but never interactive. A track
// field's click is now a TOGGLE (opts.expanded/data-party-stat-toggle,
// direct follow-up request: "clicking... acts as a toggle") instead of a
// roll — rolling moves into the expanded view itself (partyStatTrackExpansion
// below) rather than double-click-on-the-pill, which would fire both the
// toggle (click) and the roll (dblclick) off the same interaction.
// Attribute fields are unaffected — still single-click-to-roll, no
// expansion concept applies to them.
function partyStatPill(f, entityId, gi, fi, opts = {}) {
  const key = `${entityId}::${gi}::${fi}`;
  const value = f.attribute ? esc(formatAttrValue(Number(f.value) || 0, f.format || 'sign'))
    : f.track ? esc(String(Number(f.value) || 0))
    : esc(f.value || '—');
  // Direct follow-up request: "narrow the statblock displayed in the
  // combat tracker for five leagues statblock by renaming 'combat skill'
  // to 'combat' and 'toughtness' to 'tough'... so all six blocks are on
  // the same row" — same fiveLeaguesCompactStatLabel helper the Entity
  // Editor's own compact stat row (attrRow) already uses, reused here for
  // the Combat Tracker's card (opts.compact, set only by its own call
  // site in shell.js's renderCombatTrackerPanel — the Party Roster's own
  // expanded card is unaffected, still shows the real field name). The
  // full name still shows in the title tooltip either way.
  // Since 2026-12-06 the Party panel's full card uses the short names too
  // (direct request: just "Combat" and "Tough", so all six fit on one row).
  const displayKey = opts.ruleset === 'fiveleagues' ? fiveLeaguesCompactStatLabel(f.key) : f.key;
  if (f.track) {
    // Direct follow-up request: a tracker (Health/Spirit/Supply — longer
    // names) reads as one row (label beside its value, wide as needed)
    // instead of the narrow stacked-square block an attribute pill
    // (Edge/Shadow — a single letter's worth of value) uses — "treat those
    // statblocks as a different type," the SAME .party-stat-pill base
    // (border/background/click behavior) but a distinct .party-stat-pill-
    // track modifier for the row layout/width.
    const cls = `party-stat-pill party-stat-pill-track${opts.expanded ? ' party-stat-pill-expanded' : ''}`;
    return `<button type="button" class="${cls}" data-party-stat-toggle="${key}" title="${esc(f.key)}: click to ${opts.expanded ? 'hide' : 'show'} the tracker">
      <span class="party-stat-pill-label">${esc(displayKey)}</span>
      <span class="party-stat-pill-value">${value}</span>
    </button>`;
  }
  const method = f.rollMethod || 'none';
  const rollable = f.attribute && method !== 'none';
  if (rollable) {
    return `<button type="button" class="party-stat-pill" data-party-stat-roll="${key}" title="Roll ${esc(f.key)}">
      <span class="party-stat-pill-label">${esc(displayKey)}</span>
      <span class="party-stat-pill-value">${value}</span>
    </button>`;
  }
  return `<span class="party-stat-pill party-stat-pill-static" title="${esc(f.key)} — not rollable">
    <span class="party-stat-pill-label">${esc(displayKey)}</span>
    <span class="party-stat-pill-value">${value}</span>
  </span>`;
}

// A toggled-open track pill's full box-row view. Direct follow-up
// request ("make the tracker editable to adjust... trackers in the party
// roster as well as entity editor") reverses the earlier read-only
// design here — the boxes are now the SAME click-to-set <button>s
// trackRow's own Entity Editor view uses (data-statblock-track-set,
// entity-scoped via the 3-part key parseStatblockKey already handles),
// not plain read-only <span>s. Direct follow-up request ("for all
// trackers in the app do not display the subtotal on the end of the
// tracker... that subtotal is used separately as in the Party Tracker
// header row of the NPC"): still no trailing value badge — the SAME
// value is already shown in partyMemberHeadlineCounters, right above on
// the member row. Double-click-to-roll (data-statblock-roll, the same
// trigger/handler track-value-badge elsewhere uses) stays on
// .track-widget itself, same as trackRow.
function partyStatTrackExpansion(f, entityId, gi, fi) {
  const key = `${entityId}::${gi}::${fi}`;
  const max = f.max || 5;
  const value = Number(f.value) || 0;
  const boxes = Array.from({ length: max }, (_, k) => k + 1).map((n) => `
    <button type="button" class="track-box ${n <= value ? 'on' : ''}" data-statblock-track-set="${key}" data-track-n="${n}" aria-label="Set ${n}">${n}</button>`).join('');
  const method = f.rollMethod || 'action';
  const rollable = method !== 'none';
  const widgetAttrs = rollable
    ? ` data-statblock-roll="${key}" title="${esc(f.key)}: double-click to roll"`
    : ` title="${esc(f.key)}: not rollable"`;
  return `<div class="party-stat-track-expansion">
    <span class="party-stat-track-expansion-label">${esc(f.key)}</span>
    <div class="track-widget"${widgetAttrs}>
      <div class="track-boxes party-stat-track-boxes">${boxes}</div>
    </div>
  </div>`;
}

// Small right-aligned counter on a collapsed Party Roster row — direct
// follow-up request: "the Health and momentum numbers need to be the
// single value total that is at the end of the counter" (a plain number,
// not the row-of-boxes this used to render). Which fields surface here is
// entirely GM-configured (settings.partyHeadlineFields, Settings → Stat
// system — "GM picks per-ruleset which fields surface"), since a field
// literally named "Momentum" only exists under some rulesets. Direct
// follow-up request: "whatever is added to 'Party Roster headline fields'
// should be checked as a statblock and displayed if present in any of the
// enabled character sheets" — listPartyHeadlineTracks (domain/party.js)
// now matches ANY field kind, not just tracks, so this has to format/roll
// each kind the way its own normal row does (formatAttrValue + attribute's
// own rollMethod-defaults-to-'none' convention for an attribute, same
// value-or-'—' fallback partyStatPill already uses for plain text) rather
// than assuming every match is a plain number. Reuses the SAME
// data-statblock-roll double-click-to-roll trigger trackRow's own badge
// uses for every rollable kind here (not attrRow's click-the-label
// convention — no room in a small badge for two different trigger
// gestures), entity-scoped via the "entityId::gi::fi" key shape
// (parseStatblockKey, shell.js); onDblClick's own handler reads whichever
// field this resolves to and rolls it correctly regardless of kind.
function partyMemberHeadlineCounters(doc, e) {
  const fields = listPartyHeadlineTracks(doc, e);
  if (!fields.length) return '';
  const counters = fields.map(({ f, gi, fi }) => {
    const key = `${e.id}::${gi}::${fi}`;
    const isText = !f.attribute && !f.track;
    const display = f.attribute ? formatAttrValue(Number(f.value) || 0, f.format || 'sign')
      : f.track ? String(Number(f.value) || 0)
      : (f.value || '—');
    const method = f.rollMethod || (f.attribute ? 'none' : 'action');
    const rollable = !isText && method !== 'none';
    const valueEl = rollable
      ? `<button type="button" class="track-value-badge party-headline-value" data-statblock-roll="${key}" title="${esc(f.key)}: double-click to roll">${esc(display)}</button>`
      : `<span class="track-value-badge track-value-badge-static party-headline-value" title="${esc(f.key)}${isText ? '' : ': not rollable'}">${esc(display)}</span>`;
    return `<span class="party-headline-counter">
      <span class="party-headline-counter-label">${esc(f.key)}</span>
      ${valueEl}
    </span>`;
  }).join('');
  return `<div class="party-headline-counters">${counters}</div>`;
}

// A tracker's kind (meter/counter/currency) is fixed for its lifetime (see
// domain/party.js's addPartyTracker/updatePartyTracker) and never shown as
// its own label — boxes vs. a +/- number already say which one it is, so
// naming it again ("Meter"/"Counter") was redundant. A Starforged counter's
// difficulty rank (also creation-time-only) isn't inferable from the
// format, so it still gets a small badge — just without the kind word
// glued onto it.
function partyTrackerRow(t, editOpen) {
  const rank = t.difficulty && findProgressDifficulty(t.difficulty);
  const body = t.kind === 'meter' ? `
    <div class="track-boxes party-tracker-boxes">${Array.from({ length: t.max || 5 }, (_, k) => k + 1).map((n) => `
      <button type="button" class="track-box ${n <= t.value ? 'on' : ''}" data-party-tracker-box="${esc(t.id)}" data-track-n="${n}" aria-label="Set ${n}">${n}</button>`).join('')}</div>`
    : t.kind === 'gauge' ? `
    <div class="track-boxes party-tracker-boxes party-tracker-gauge" title="Momentum: -6 to +10 — the visible 10 boxes slide to keep the current value (and 0, where possible) in view">${gaugeWindow(t.value, t.min ?? -6, t.max ?? 10, 10).map((n) => `
      <button type="button" class="track-box ${n === t.value ? 'on' : ''} ${n === 0 ? 'gauge-zero' : ''}" data-party-tracker-gauge-box="${esc(t.id)}" data-track-n="${n}" aria-label="Set ${n}" title="${n === 0 ? 'Reset (0)' : n}">${n}</button>`).join('')}</div>`
    : `
    <span class="party-tracker-counter">
      <input class="party-tracker-value-input" type="number" data-party-tracker-value="${esc(t.id)}" value="${t.value}">
      <button class="icon-btn" data-party-tracker-step="${esc(t.id)}" data-delta="1" title="+1">${uiIcon('plus')}</button>
      <button class="icon-btn" data-party-tracker-step="${esc(t.id)}" data-delta="-1" title="-1">${uiIcon('minus')}</button>
    </span>`;
  // Direct follow-up request: the name reads as a plain, fully-sized label
  // by default (no truncation, no input-box chrome) and the ✕ remove
  // button is hidden — both only appear while the section's shared pencil
  // toggle (Party Trackers header, data-party-trackers-edit-toggle) is on,
  // instead of every row always carrying its own always-editable input +
  // always-visible delete button.
  const nameEl = editOpen
    ? `<input class="party-tracker-name-input" data-party-tracker-name="${esc(t.id)}" value="${esc(t.name)}" placeholder="Tracker name">`
    : `<span class="party-tracker-name-label">${esc(t.name) || '<em>Untitled</em>'}</span>`;
  return `
    <div class="party-tracker-row ${editOpen ? '' : 'party-tracker-row-view'}">
      ${nameEl}
      ${rank ? `<span class="party-tracker-kind-label" title="Starforged progress track difficulty — fixed once created">${esc(rank.label)}</span>` : ''}
      ${body}
      ${editOpen ? `<button class="icon-btn" data-party-tracker-remove="${esc(t.id)}" title="Remove">${uiIcon('x')}</button>` : ''}
    </div>`;
}

// A Party tracker as a number textfield: the numberFieldRow markup (label,
// box, ＋/− under it), wired to the tracker's own value input. The stepper
// nudges that input and fires its change, so it saves the way typing does.
function partyTrackerNumberField(t) {
  const rank = t.difficulty && findProgressDifficulty(t.difficulty);
  const label = `${t.name || 'Untitled'}${rank ? ` (${rank.label})` : ''}`;
  return `
    <div class="statblock-row number-row number-row-compact party-tracker-number" title="${esc(label)}">
      <span class="statblock-key">${esc(label)}</span>
      <span class="number-row-input-wrap">
        ${numStepper(`<input type="number" inputmode="numeric" class="attr-val-input" data-party-tracker-value="${esc(t.id)}" value="${Number(t.value) || 0}" aria-label="${esc(label)} value">`)}
      </span>
    </div>`;
}

// The Quests count (Five Leagues): how many Quests the Quests tab lists.
// Not a stored tracker: it counts them, and clicking it opens that tab.
function partyQuestsCounter(doc) {
  const n = listContracts(doc).length;
  return `<div class="statblock-row number-row number-row-compact party-tracker-number party-tracker-link">
      <span class="statblock-key">Quests</span>
      <button type="button" class="btn ghost sm party-quests-count" data-party-quests-open title="Open the Quests tab" aria-label="${n} Quests: open the Quests tab">${n}</button>
    </div>`;
}

// Friends (direct request, 2026-12-25): the Party's Friends, each awarded
// as a result of an Encounter (the Encounter's Battle Results award them).
function partyFriendsSection(doc, ui) {
  const collapsed = isPartySectionCollapsed(ui, 'friends', true);
  const friends = listPartyFriends(doc);
  const head = partySectionHeaderHtml('friends', `Friends${friends.length ? ` (${friends.length})` : ''}`, collapsed);
  if (collapsed) return head;
  const rows = friends.map((f) => {
    const linked = f.entityId ? getEntity(doc, f.entityId) : null;
    const enc = f.encounterId ? getEntity(doc, f.encounterId) : null;
    const name = linked
      ? `<button type="button" class="entity-chip" data-open-entity="${esc(linked.id)}">${esc(linked.name || f.name || 'Unnamed')}</button>`
      : `<b>${esc(f.name || 'Unnamed')}</b>`;
    const from = enc ? ` <span class="dim small">from</span> <button type="button" class="entity-chip" data-open-entity="${esc(enc.id)}">${esc(enc.name || 'Encounter')}</button>` : '';
    return `<div class="party-friend-row">
      <div class="party-friend-head">${name}${from}
        <button type="button" class="icon-btn" data-party-friend-remove="${esc(f.id)}" title="Remove this Friend" aria-label="Remove this Friend">${uiIcon('x')}</button></div>
      <input type="text" class="party-friend-note" data-party-friend-note="${esc(f.id)}" value="${esc(f.note || '')}" placeholder="What they can do for the party…">
    </div>`;
  }).join('');
  return `${head}
    <div class="party-friend-list">${rows || '<p class="dim small">No Friends yet. An Encounter\'s Battle Results can award one.</p>'}</div>
    <div class="entity-add-row"><input class="doc-tag-input" data-party-friend-input placeholder="Add a Friend…"></div>`;
}

// The "+ Tracker" creation form — a small inline group (name + type, no
// popup) that replaces the old window.prompt() flow. The type select's
// 'change' event re-renders this to swap in whichever type-specific field
// applies: a box-count for a meter ("usually 5 or 10 in Starforged"), or a
// Starforged difficulty rank for a counter (only offered when the
// campaign's stat ruleset is actually Starforged — a Troublesome/Epic rank
// means nothing under any other system).
function partyTrackerAddForm(ui, isStarforged) {
  const kind = ui.partyTrackerDraftKind || 'meter';
  return `
    <div class="party-tracker-add-form">
      <input type="text" class="party-tracker-draft-name" data-party-tracker-draft-name value="${esc(ui.partyTrackerDraftName || '')}" placeholder="Tracker name (e.g. Credits, Supply)">
      <select data-party-tracker-draft-kind>
        <option value="meter" ${kind === 'meter' ? 'selected' : ''}>Meter (progress bar)</option>
        <option value="counter" ${kind === 'counter' ? 'selected' : ''}>Counter</option>
        <option value="currency" ${kind === 'currency' ? 'selected' : ''}>Currency</option>
      </select>
      ${kind === 'meter' ? `
        <label class="party-tracker-draft-size">Size ${numStepper(`<input type="number" min="1" max="40" class="party-tracker-draft-max-input" data-party-tracker-draft-max value="5">`)}</label>` : ''}
      ${kind === 'counter' && isStarforged ? `
        <select data-party-tracker-draft-difficulty title="Starforged progress track difficulty — steps by this rank's tick count instead of +1">
          <option value="">No difficulty (plain +1)</option>
          ${STARFORGED_PROGRESS_DIFFICULTIES.map((d) => `<option value="${d.id}">${d.label}</option>`).join('')}
        </select>` : ''}
      <button class="btn sm" data-party-tracker-create>Create</button>
      <button class="icon-btn" data-party-tracker-add-cancel title="Cancel">${uiIcon('x')}</button>
    </div>`;
}

// --- Party: #character roster (live entity filter) + free-form trackers ----
// A member card's name toggles the statblock badges collapsed/expanded
// (ui.expandedPartyMembers, ephemeral — collapsed by default, same Set
// shape used throughout this session); a dedicated icon, right-aligned
// on the same row, opens the full entity editor instead (data-open-entity
// no longer sits on the whole card — clicking anywhere used to open the
// editor, which fought with wanting a plain collapse click on the name).
// Thumbnail matches WHO's own Actor thumbnails exactly (.actor-thumb-photo/
// -empty — Composer conventions, direct request), just click-to-open
// instead of click-to-expand-scene-details (this card's own name button
// already owns the collapse/expand interaction).
function partyMemberThumb(doc, e) {
  const img = e.thumbnailId ? getGalleryImage(doc, e.thumbnailId) : null;
  const inner = img
    ? `<img class="actor-thumb-photo" src="${esc(imageSrc(img))}" alt="">`
    : `<span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${entityArt(doc, e)}</span>`;
  // draggable/data-drag-entity (direct follow-up request — "just like the
  // Party Roster"): the SAME ENTITY_DRAG_TYPE Cast's own entity list rows
  // already carry, so a Party member can be dragged straight into the
  // Combat Initiative Tracker (shell.js).
  return `<button type="button" class="actor-thumb party-member-thumb-btn" draggable="true" data-drag-entity="${esc(e.id)}" data-open-entity="${esc(e.id)}" title="Open in entity editor">${inner}</button>`;
}

// Party's Starship section (direct follow-up request) — a single-entity
// reference, #vehicle-filtered, exclusively tagged #starship (enforced by
// domain/party.js's setPartyStarship/clearPartyStarship, not just this UI).
// Rendered directly under Party Roster. Direct follow-up request ("format
// the Starship entity record on Party to use the same formatting as the
// Characters under the Party Roster to show the statblocks") — reuses
// partyMemberCard(entity, doc, ui) verbatim (it's already entity-type-
// agnostic: thumb/name-toggle/headline counters/open-entity button, plus
// its statblocks when expanded via partyMemberStatblocks — nothing in it
// assumes 'npc'), instead of the earlier bespoke read-only thumbnail-only
// row this section used before statblocks were ever shown here.
//
// Direct follow-up request: "dedicate to scifi (generic) genre. It is
// specific to 5PFH, but could be used for other games like Traveller" —
// unconditionally visible before this, even in a Fantasy/D&D 5e/Five
// Leagues campaign where "Starship" makes no sense. Scoped to the whole
// sci-fi-generic Genre Pack (data/genrePacks.js — 5PFH/Traveller/
// Starforged/SWN/Planetfall/Hostile all live inside it), not narrowed to
// 5PFH specifically — same Genre-Pack-scoping posture Phase B's Rules
// Constitution/Game System Activation sections already established,
// applied here rather than only there.
//
// Direct request (2026-11-09): moved from the Party tab to the Party panel's
// Starship tab (starshipTabHtml), under the ship's photo and name, open by
// default. That tab only shows while Five Parsecs is in use, which replaces
// the old sci-fi genre-pack check.
function partyStarshipSectionHtml(doc, ui) {
  const entityId = doc.party && doc.party.starshipEntityId;
  const entity = entityId ? getEntity(doc, entityId) : null;
  const collapsed = isPartySectionCollapsed(ui, 'starship', false);
  const headerExtra = entity
    ? `<button type="button" class="icon-btn" data-party-starship-remove title="Remove starship">${uiIcon('trash-2')}</button>`
    : `<button class="chip" data-entity-picker-open="party-starship">${uiIcon('plus')} Select Starship</button>`;
  return `
    ${partySectionHeaderHtml('starship', 'Starship', collapsed, headerExtra)}
    ${collapsed ? '' : (entity ? partyMemberCard(entity, doc, ui) : '<p class="ws-placeholder">No starship yet — select a #vehicle Asset entity.</p>')}`;
}

// Party's Relationships section (direct follow-up request: "add a
// Relationships section similar to how used on Entity Editor. This treats
// the Party as an entity for the mapping purposes") — same .rel-chip/
// .rel-add markup/RELATIONSHIP_TYPES vocabulary the Entity Editor's own
// Relationships block uses, retargeted to campaign.party.relationships
// (domain/party.js) instead of one entity's own array; no strength/bond/
// flagged-mismatch nuance here (Party has no "type" for those checks to
// key off), just the core add/edit/remove/find flow.
function partyRelationshipsSectionHtml(doc, ui) {
  const relTypeOptions = (selected) => RELATIONSHIP_TYPES.map((t) => `<option value="${t}" ${t === selected ? 'selected' : ''}>${RELATIONSHIP_TYPE_LABEL[t]}</option>`).join('');
  const others = listEntities(doc);
  const rels = ((doc.party && doc.party.relationships) || []).map((r) => {
    const other = getEntity(doc, r.to);
    if (!other) return '';
    return `<span class="rel-chip">
      <select class="rel-type-select" data-party-rel-type="${esc(r.to)}" title="Relationship type">${relTypeOptions(r.type)}</select>
      <button type="button" class="rel-chip-name" data-entity-peek="${esc(other.id)}" title="Peek at ${esc(other.name) || 'Unnamed'} (Open is inside)">${esc(other.name) || 'Unnamed'}</button>
      <input class="rel-label-input" data-party-rel-label="${esc(r.to)}" value="${esc(r.label)}" placeholder="note (ally, rival…)" title="Edit this relationship's note">
      ${numStepper(`<input type="number" class="rel-strength-input" data-party-rel-strength="${esc(r.to)}" min="0" max="10" value="${Number(r.strength) || 0}" title="Strength/weight 0-10">`)}
      <button class="icon-btn" data-party-unlink="${esc(r.to)}" title="Remove link" aria-label="Remove link">${uiIcon('x')}</button></span>`;
  }).join('');
  const collapsed = isPartySectionCollapsed(ui, 'relationships', true);
  return `
    ${partySectionHeaderHtml('relationships', 'Relationships', collapsed)}
    ${collapsed ? '' : `
    ${helpTip(`The Party's own relationships to other entities (direct follow-up request — the Party treated as an entity for mapping purposes). Pick one below to link.`)}
    <div class="rel-chips">${rels || '<span class="dim small">None yet.</span>'}</div>
    ${others.length ? `<div class="rel-add">
      <select data-party-link-type>${relTypeOptions('linked')}</select>
      <select data-party-link-target>${others.map((o) => `<option value="${esc(o.id)}">${esc(o.name) || 'Unnamed'}</option>`).join('')}</select>
      <input data-party-link-label placeholder="label (ally, rival…)">
      <button class="btn sm" data-party-link-add title="Link" aria-label="Link">${uiIcon('link')} Link</button>
    </div>` : '<p class="dim small">Add one in Entities first.</p>'}`}`;
}

// Direct follow-up request: "Remove the arrow opening the Entity Editor in
// the Party record since the thumbnail opens the entity editor" — the
// standalone ↗ button was fully redundant with partyMemberThumb's own
// data-open-entity (every other Actor thumbnail in the app — WHO, Shared
// Assets — already opens the entity editor on click with no second
// control beside it). A follow-up to THAT request ("add a 'x' removal
// where the arrow... was") puts a real action in that now-empty spot
// instead — leaving the Party (removes the #character tag, same
// confirm+archive behavior as doing it from the Entity Editor's own tag
// chips, just addressed by this row's own id — shell.js's
// data-party-member-remove handler).
export function partyMemberCard(e, doc, ui, opts = {}) {
  const open = (ui.expandedPartyMembers || new Set()).has(e.id);
  return `
    <div class="party-member-card">
      <div class="party-member-row">
        ${partyMemberThumb(doc, e)}
        <button type="button" class="party-member-name" data-party-member-toggle="${esc(e.id)}">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(e.name) || '<em>Unnamed</em>'}</button>
        ${partyMemberHeadlineCounters(doc, e)}
        ${opts.hideRemove ? '' : `<button class="icon-btn" data-party-member-remove="${esc(e.id)}" title="Remove from Party" aria-label="Remove from Party">${uiIcon('x')}</button>`}
      </div>
      ${open ? partyMemberSkillsLine(e) : ''}
      ${open ? partyMemberStatblocks(e, doc, ui, opts) : ''}
    </div>`;
}

// A party member's skills, as one line separated by semicolons (direct
// request, 2026-12-24).
function partyMemberSkillsLine(e) {
  const skills = characterSkillNames(e);
  return skills.length ? `<p class="party-member-skills small"><span class="dim">Skills:</span> ${esc(skills.join('; '))}</p>` : '';
}

// Direct follow-up request: "the weapon selection is important... Display
// in the statblock box in the combat tracker the active weapon selected.
// have this be a link to select from a list of possible weapons in the
// entity's worn gear (not backpack or stash). the selection will become
// the active weapon used to determine ranged/melee rules." Rendered by
// the Combat Tracker's own row (shell.js's renderCombatTrackerPanel,
// right inside the same .combat-tracker-card-wrap partyMemberCard above
// renders into, so it visually reads as part of "the statblock box")
// for EVERY row, not just the current Attacker — a persisted, always-
// visible/changeable property of the character, not a per-roll question.
// listFiveLeaguesSelfWeapons (domain/fiveLeagues.js) already excludes
// Backpack/Stash entirely, so every option here is legal to pick; "—
// Unarmed —" is always offered too, since fighting bare-handed is a real,
// valid choice (p.60's own Unarmed profile), not an error state.
// The tracker lists the weapon in use (the picked one, else the first
// carried, getFiveLeaguesActiveWeapon); the dropdown shows only when the
// record has no weapon (direct request, 2026-12-28).
export function fiveLeaguesActiveWeaponSelectHtml(entity, entryId) {
  const weapon = getFiveLeaguesActiveWeapon(entity);
  if (weapon) return `<div class="combat-tracker-active-weapon"><span class="field-label-static">Weapon</span> <b>${esc(weapon.name || 'Weapon')}</b></div>`;
  const selfWeapons = listFiveLeaguesSelfWeapons(entity);
  const activeIdx = entity.fiveLeaguesActiveWeaponIndex;
  const options = selfWeapons.map(({ index, weapon }) => `<option value="${index}" ${index === activeIdx ? 'selected' : ''}>${esc(weapon.name || `Weapon ${index + 1}`)}</option>`).join('');
  return `<div class="combat-tracker-active-weapon">
    <label class="field-label sm">Weapon
      <select data-combat-tracker-active-weapon="${esc(entryId)}">
        <option value="">— Unarmed —</option>
        ${options}
      </select>
    </label>
  </div>`;
}

// Party drawer's own collapsible section headers (direct follow-up
// request: "Make Party Roster header collapseable as well as... Party
// Trackers, Shared Assets, Cargo Manifest and Contracts"). Same XOR-
// against-a-default shape as workspace/index.js's collapsibleThumbGroup
// (not imported directly — drawers/index.js can't import FROM workspace/
// index.js without a circular dependency, since that module already
// imports from this one) — ui.collapsedPartySections (shell.js) holds
// keys TOGGLED AWAY from their own default, so Party Roster (default
// open) and the other four (default collapsed) share one Set with
// opposite defaults; shell.js resets it on a genuine fresh Party-drawer
// open only, not a mere tab re-focus.
function isPartySectionCollapsed(ui, key, defaultCollapsed) {
  const toggled = ((ui && ui.collapsedPartySections) || new Set()).has(key);
  return defaultCollapsed ? !toggled : toggled;
}
/** An NPC's Faction memberships (direct request, 2026-12-14): each faction
 *  it is a Member Of, with its badge, a remove ✕, and a picker to join
 *  another. Memberships are Member Of relationships, so the Relationships
 *  list (here and on the faction) changes with them. */
function factionMembershipsSection(doc, e, ui = {}) {
  if (e.type !== 'npc') return '';
  const key = `entityMemberships:${e.id}`;
  const collapsed = isPartySectionCollapsed(ui, key, false);
  const rows = factionMemberships(doc, e.id);
  const inIds = new Set(rows.map((r) => r.faction.id));
  const choices = listEntities(doc, ['faction']).filter((f) => !inIds.has(f.id));
  // A player character always belongs to the Party faction, so it has no ✕.
  const isPlayer = (e.tags || []).some((t) => t.toLowerCase() === 'character');
  const body = `<div class="membership-list">${rows.length ? rows.map(({ faction: f }) => {
      const name = esc(f.name) || 'Unnamed';
      return `<div class="membership-row">
        <button type="button" class="rel-thumb" data-entity-peek="${esc(f.id)}" aria-label="Peek at ${name}" title="Peek at ${name}">${recordThumb(doc, f)}</button>
        <button type="button" class="rel-chip-name" data-open-entity="${esc(f.id)}" title="Open ${name}">${name}</button>
        ${isPlayer && f.id === 'party' ? '' : `<button type="button" class="icon-btn" data-faction-leave="${esc(f.id)}" title="Leave ${name}" aria-label="Leave ${name}">${uiIcon('x')}</button>`}
      </div>`;
    }).join('') : '<span class="dim small">Not a member of any faction.</span>'}</div>
    ${choices.length ? `<select class="membership-add" data-faction-join="${esc(e.id)}" aria-label="Join a faction"><option value="">Join a faction…</option>${choices.map((f) => `<option value="${esc(f.id)}">${esc(f.name || 'Unnamed')}</option>`).join('')}</select>` : ''}`;
  return `<div class="membership-block">${partySectionHeaderHtml(key, 'Faction memberships', collapsed)}${collapsed ? '' : body}</div>`;
}

function partySectionHeaderHtml(key, title, collapsed, headerExtra = '') {
  return `<div class="statblock-head" style="margin-top: var(--sp-4);">
    <button type="button" class="party-section-toggle" data-party-section-toggle="${esc(key)}">${collapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} ${esc(title)}</button>
    ${headerExtra}
  </div>`;
}

function party(doc, ui = {}) {
  const members = listPartyMembers(doc);
  const trackers = listPartyTrackers(doc);
  // The compact list (direct request, 2026-12-28): each member's picture
  // and name only, no stats, in tight rows.
  const brief = !!ui.partyMembersBrief;
  const memberCards = members.map((e) => (brief
    ? `<div class="party-member-brief">${partyMemberThumb(doc, e)}<button type="button" class="party-member-name" data-open-entity="${esc(e.id)}" title="Open ${esc(e.name || 'Unnamed')}">${esc(e.name) || '<em>Unnamed</em>'}</button></div>`
    : partyMemberCard(e, doc, ui))).join('');

  const isStarforged = ((doc.settings && doc.settings.statRuleset) || 'starforged') === 'starforged';
  const trackersEditOpen = !!ui.partyTrackersEditOpen;
  // Number trackers (a counter or currency: Gold Marks, Supply, ...) read
  // as number textfields, side by side in one row, the same layout as Luck,
  // Will and XP on a Five Leagues character sheet (direct request,
  // 2026-11-12). Box meters and gauges keep their own rows; editing
  // (rename/remove) keeps the plain row for every tracker.
  const numberTracker = (t) => t.kind !== 'meter' && t.kind !== 'gauge';
  const numberTrackers = trackersEditOpen ? [] : trackers.filter(numberTracker);
  // Five Leagues counts its Quests (the Navigator's Quests list); the count
  // opens that list (direct request, 2026-12-25).
  const questsCounter = !trackersEditOpen && isGameSystemActivated(doc, 'fiveleagues') ? partyQuestsCounter(doc) : '';
  const trackerRows = (numberTrackers.length || questsCounter ? `<div class="character-sheet-resources party-tracker-numbers">${numberTrackers.map(partyTrackerNumberField).join('')}${questsCounter}</div>` : '')
    + trackers.filter((t) => trackersEditOpen || !numberTracker(t)).map((t) => partyTrackerRow(t, trackersEditOpen)).join('');
  const party_ = doc.party || {};
  const assetNames = partyAssetListNames(doc);
  // Direct follow-up request: "Hide the cargo manifest unless there is a
  // vehicle under shared assets" — sharedAssetIds is entity-type-agnostic
  // (vehicles/items/assets all land in the same list, see commitEntityPickerPick's
  // own comment on this), so this checks each linked entity's own #vehicle
  // tag directly rather than assuming every id in the list is a vehicle.
  const hasSharedVehicle = (party_.sharedAssetIds || []).some((id) => {
    const linked = getEntity(doc, id);
    return linked && (linked.tags || []).includes('vehicle');
  });

  // Direct follow-up request: "by default, the section headers for [Campaign
  // and Party] should all be collapsed" — every OTHER Party section shares
  // this collapsed-by-default baseline (still per-section toggleable, and
  // the panel title's own collapse-all/expand-all still works the same
  // way). Party Members is the one section open by default; the ＋ that
  // adds one (pick an NPC to tag #character, or create one already tagged
  // Character) sits on the tab row.
  const trackersCollapsed = isPartySectionCollapsed(ui, 'trackers', true);
  const sharedAssetsCollapsed = isPartySectionCollapsed(ui, 'sharedAssets', true);
  const storageAssetsCollapsed = isPartySectionCollapsed(ui, 'storageAssets', true);
  const sharedGearCollapsed = isPartySectionCollapsed(ui, 'sharedGear', true);
  // Direct request (2026-11-08): the Campaign panel's Colony / Starship /
  // Warband tabs moved here. "Party" (everything below) is the first tab on
  // the same row, and the ＋ that adds a party member shows only on it.
  const tabs = partyPanelTabs(doc);
  const activeTab = tabs.some((t) => t.id === ui.partyPanelTab) ? ui.partyPanelTab : 'party';
  const tabRow = `<div class="party-tab-row" role="tablist">${tabs.map((t) => `
    <button type="button" class="party-tab ${t.id === activeTab ? 'active' : ''}" role="tab" data-party-panel-tab="${t.id}" aria-selected="${t.id === activeTab}">${esc(t.label)}</button>`).join('')}
    ${activeTab === 'party' ? `<button class="icon-btn party-add-member" data-entity-picker-open="party-add-character" title="Add a Character — pick an existing NPC to tag #character, or create a new one already tagged Character. Tagging an NPC #character in Entities, or dragging one in here, does the same.">${uiIcon('plus')}</button>` : ''}
  </div>`;
  if (activeTab === 'quests') return `${tabRow}<div class="party-quests-tab">${contractsSection(doc, ui, { label: contractsLabel(doc.settings.genrePack) })}</div>`;
  if (activeTab !== 'party') return `${tabRow}${(COLONY_PANEL_TAB_RENDERERS[activeTab] || colonyTabHtml)(doc, ui)}`;
  const membersHead = tabRow + (isGameSystemActivated(doc, 'shadowdark') ? torchTimerHtml(doc) : '');

  // Party Members fold like the other sections (direct request, 2026-12-28),
  // open by default; the header counts them and still takes a dropped NPC.
  const membersCollapsed = isPartySectionCollapsed(ui, 'members', false);
  return `
    ${membersHead}
    <div class="party-members-section" data-drop-party>
      ${partySectionHeaderHtml('members', `Party Members (${members.length})`, membersCollapsed, members.length ? `<button type="button" class="link-btn party-members-brief-toggle" data-party-members-brief aria-pressed="${brief}" title="${brief ? 'Show each member with their stats' : 'Show just each member’s picture and name'}">${brief ? 'Show stats' : 'Names only'}</button>` : '')}
      ${membersCollapsed ? '' : `<div class="party-member-list${brief ? ' is-brief' : ''}">
        ${memberCards || '<p class="ws-placeholder">No party members yet. Add one with ＋, tag an existing NPC #character in Entities, or drag one in here.</p>'}
      </div>`}
    </div>
    ${partySectionHeaderHtml('trackers', 'Party Trackers', trackersCollapsed, `${ui.partyTrackerAddOpen ? '' : `<button class="icon-btn" data-party-tracker-add-toggle title="Add tracker">${uiIcon('plus')}</button>`}<button class="icon-btn" data-party-trackers-edit-toggle title="${trackersEditOpen ? 'Done editing' : 'Edit trackers (rename, remove)'}">${trackersEditOpen ? uiIcon('save') : uiIcon('pencil')}</button>`)}
    ${trackersCollapsed ? '' : `
    ${ui.partyTrackerAddOpen ? partyTrackerAddForm(ui, isStarforged) : ''}
    <div class="party-tracker-list">
      ${trackerRows || '<p class="ws-placeholder">No trackers yet — add one for credits, supply, or any shared resource.</p>'}
    </div>`}
    ${partyFriendsSection(doc, ui)}
    ${partySectionHeaderHtml('sharedGear', 'Shared Items', sharedGearCollapsed)}
    ${sharedGearCollapsed ? '' : partySharedItemsHtml(doc, party_, ui)}
    ${partySectionHeaderHtml('sharedAssets', assetNames.shared, sharedAssetsCollapsed, `<button class="icon-btn" data-entity-picker-open="party-shared-asset" title="Add to ${esc(assetNames.shared)}" aria-label="Add to ${esc(assetNames.shared)}">${uiIcon('plus')}</button>`)}
    ${sharedAssetsCollapsed ? '' : partyAssetListHtml(doc, party_, assetNames, false, ui)}
    ${partySectionHeaderHtml('storageAssets', assetNames.storage, storageAssetsCollapsed, `<button class="icon-btn" data-entity-picker-open="party-storage-asset" title="Add to ${esc(assetNames.storage)}" aria-label="Add to ${esc(assetNames.storage)}">${uiIcon('plus')}</button>`)}
    ${storageAssetsCollapsed ? '' : partyAssetListHtml(doc, party_, assetNames, true, ui)}
    ${hasSharedVehicle ? cargoManifestSection(doc, ui, { collapsible: true }) : ''}
    ${partyRelationshipsSectionHtml(doc, ui)}`;
}

// Shared Assets and Shared Assets in Storage: what the party carries and
// what it keeps elsewhere, each a row of linked entity thumbnails (opening
// the Entity Editor) and typed chips, every one movable to the other list.
// Five Leagues calls them Backpack and Stash.
function partyAssetListNames(doc) {
  return isGameSystemActivated(doc, 'fiveleagues')
    ? { shared: 'Backpack', storage: 'Stash' }
    : { shared: 'Shared Assets', storage: 'Shared Assets in Storage' };
}

// Laid out as a character sheet's Items (direct request, 2026-12-28): Item,
// Qty and Notes rows, with a catalog picker (Five Leagues) and Custom Item.
// A linked record (from the + above) is a row too, its name opening it.
// Each row has a move button to the other list.
function partyAssetListHtml(doc, party_, names, storage, ui) {
  const ids = (storage ? party_.storageAssetIds : party_.sharedAssetIds) || [];
  const rows = ((storage ? party_.storageAssets : party_.sharedAssets) || []).map(assetRow);
  const to = storage ? names.shared : names.storage;
  const flag = storage ? 'storage' : 'shared';
  const suffix = storage ? '::storage' : '';
  const cell = (attr, icon, label) => `<td class="statblock-weapon-remove-cell"><button type="button" class="icon-btn" ${attr} title="${esc(label)}" aria-label="${esc(label)}">${uiIcon(icon)}</button></td>`;
  const linkedRows = ids.map((id) => {
    const a = getEntity(doc, id);
    if (!a) return '';
    return `<tr class="party-asset-linked-row">
      <td><button type="button" class="entity-chip" data-open-entity="${esc(id)}" title="Open ${esc(a.name || 'Unnamed')}">${esc(a.name || 'Unnamed')}</button></td>
      <td class="item-qty-cell dim">1</td>
      <td class="item-notes-inline-cell"><input type="text" data-party-asset-entity-note="${esc(id)}" value="${esc(getPartyAssetEntityNote(doc, id))}" placeholder="Comments…" title="${esc(getPartyAssetEntityNote(doc, id))}" aria-label="Comments"></td>
      ${cell(`data-party-shared-asset-entity-move="${esc(id)}::${storage ? 'shared' : 'storage'}"`, 'arrow-up-down', `Move to ${to}`)}
      ${cell(`data-party-shared-asset-entity-remove="${esc(id)}"`, 'trash-2', `Remove from ${storage ? names.storage : names.shared}`)}
    </tr>`;
  }).join('');
  return itemsTableHtml({
    items: rows,
    title: '',
    field: (ii, k) => `data-party-asset-field="${ii}::${k}::${flag}"`,
    remove: (ii) => `data-party-shared-asset-remove="${ii}${suffix}"`,
    notesKey: (ii) => `party-asset::${flag}::${ii}`,
    catalogAdd: `data-party-asset-catalog-add="${flag}"`,
    customAdd: `data-party-asset-add="${flag}"`,
    locations: null,
    catalog: isGameSystemActivated(doc, 'fiveleagues'),
    rowAction: (ii) => cell(`data-party-shared-asset-move="${ii}${suffix}"`, 'arrow-up-down', `Move to ${to}`),
    extraRows: linkedRows,
    inlineNotes: true,
  }, ui);
}

// The Party's Shared Items (direct request, 2026-12-28): the same Items
// table as a character sheet's, for what the party holds together, with
// no Location column (Backpack and Stash are the Shared Assets lists). The
// Items catalog is Five Leagues'. Text written in the old free-text Shared Gear stays, as these
// rows' notes, below the table.
function partySharedItemsHtml(doc, party_, ui) {
  const fiveLeagues = isGameSystemActivated(doc, 'fiveleagues');
  const table = itemsTableHtml({
    items: party_.sharedItems || [],
    title: '',
    field: (ii, k) => `data-party-item-field="${ii}::${k}"`,
    remove: (ii) => `data-party-item-remove="${ii}"`,
    notesKey: (ii) => `party::${ii}`,
    catalogAdd: 'data-party-item-catalog-add',
    customAdd: 'data-party-item-add',
    locations: null,
    catalog: fiveLeagues,
  }, ui);
  const key = 'party:sharedGear';
  const oldText = String(party_.sharedGear || '').replace(/<[^>]*>/g, '').trim();
  const notes = oldText ? `<div class="rich-field party-shared-notes"><span class="field-label-static">Notes</span>${richToolbarHTML(key, toolbarCollapsed(doc, ui, key))}<div class="mention-editor" contenteditable="true" data-party-field="sharedGear" data-placeholder="Notes on the shared items…">${buildMentionEditorHTML(doc, party_.sharedGear)}</div></div>` : '';
  return table + notes;
}

// --- Colony: 5PFH Planetfall turn sheet + crew roster + lifeform filter ----
function colonyFieldHtml(doc, ui, fields, f) {
  const v = fields[f.key];
  if (f.type === 'textarea') {
    const toolbarKey = `colony:${f.key}`;
    // Direct request: Colony's rich-text fields (Condition Notes/Notes —
    // Enemy Information/Mission Data were converted to number fields per a
    // later direct follow-up request, "like Grunts") start with their
    // formatting toolbar collapsed regardless of the app-wide "Formatting
    // toolbars start collapsed" setting — force the default to true here
    // (reusing toolbarCollapsed's own session-override XOR logic unchanged)
    // rather than touching that global setting, which every OTHER rich
    // field in the app still respects.
    const collapsed = toolbarCollapsed({ ...doc, settings: { ...doc.settings, toolbarCollapsedByDefault: true } }, ui, toolbarKey);
    // Real bug, direct report: a <label> wrapping a <button> (the toggle)
    // makes the browser treat that button as the label's implicitly-
    // associated control — clicking ANYWHERE in the label (including
    // directly on the contenteditable .mention-editor below) also
    // synthesizes a click on the toggle, which explains "clicking the
    // textbox... activates the texteditor menu to open and close but
    // doesn't allow selecting and adding text" (the toggle's own click
    // handler triggers a full render(), tearing down the very node the
    // click just tried to focus). Plain <div> instead — every other
    // corner-toggle-converted field already uses <div>/<span>, this was
    // the one holdout still using <label> with no CSS depending on the tag.
    return `<div class="field-label"><span class="field-label-row">${esc(f.label)}${richToolbarToggleHTML(toolbarKey, collapsed)}</span><div class="rich-field">${richToolbarHTML(toolbarKey, collapsed, { includeToggle: false })}<div class="mention-editor" contenteditable="true" data-colony-field="${f.key}">${buildMentionEditorHTML(doc, v)}</div></div></div>`;
  }
  if (f.type === 'number') {
    return `<label class="field-label">${esc(f.label)}${numStepper(`<input type="number" data-colony-field="${f.key}" value="${esc(v == null ? '' : v)}">`)}</label>`;
  }
  return `<label class="field-label">${esc(f.label)}<input type="text" data-colony-field="${f.key}" value="${esc(v == null ? '' : v)}"></label>`;
}

// Turn Step widget (design/adr/rules-profiles-multi-campaign.md, direct
// follow-up request): ◂/▸ walks getCurrentTurnStep's live position for the
// given SLOT ('colony'/'starship'/'warband' — direct follow-up request:
// the Campaign panel's tabs each walk their own assigned Turn Step List
// independently) — quietly shows "—" with both arrows disabled when that
// slot has no list assigned, rather than erroring or showing an irrelevant
// control. Next stays enabled even once hasNext goes false (the true end
// of the workflow) — direct follow-up request: shell.js's click handler
// catches that case and asks "Do you want to start the next Campaign
// Turn?" instead of just no-op'ing a disabled button.
const TURN_STEP_NAV_ATTRS = {
  colony: ['data-turn-step-prev', 'data-turn-step-next'],
  starship: ['data-starship-turn-step-prev', 'data-starship-turn-step-next'],
  warband: ['data-warband-turn-step-prev', 'data-warband-turn-step-next'],
};
function colonyTurnStepWidgetHtml(currentStep, slot = 'colony') {
  const [prevAttr, nextAttr] = TURN_STEP_NAV_ATTRS[slot] || TURN_STEP_NAV_ATTRS.colony;
  return `
    <label class="field-label">Turn Step
      <span class="turn-step-nav">
        <button type="button" class="icon-btn" ${prevAttr} title="Previous Step" ${currentStep && currentStep.hasPrev ? '' : 'disabled'}>${uiIcon('chevron-left')}</button>
        <b class="turn-step-current">${currentStep ? `${esc(currentStep.group.label)} ${currentStep.index + 1}/${currentStep.total}` : '—'}</b>
        <button type="button" class="icon-btn" ${nextAttr} title="${currentStep && !currentStep.hasNext ? 'Start the next Campaign Turn' : 'Next Step'}" ${currentStep ? '' : 'disabled'}>${uiIcon('chevron-right')}</button>
      </span>
    </label>`;
}

// Crew Tasks box (design/adr/rules-profiles-multi-campaign.md) — rendered
// for any Turn Step flagged showCrewTasks. Tasks come from the active Rules
// Profile's crewTasks.tasks; each row's pick is per-campaign play state
// (crewTaskProgress.assignments, reset every Campaign Turn).
// Crew Tasks: one row per Party member — pick their task, read its rules
// (shown right under the row once picked), then ▶ Start performs it: the
// task and its rules go to the Journal (without leaving this panel) and the
// member is marked done for this Campaign Turn, so it can't run twice.
function crewTaskBoxHtml(doc, ui) {
  const tasks = (doc.crewTasks && doc.crewTasks.tasks) || [];
  if (!tasks.length) {
    return '<div class="crew-task-box"><h4>Crew Tasks</h4><p class="dim small">No crew tasks configured for this Rules Profile yet — add some in Settings → Modules → Crew Tasks.</p></div>';
  }
  const rows = crewTaskRows(doc);
  if (!rows.length) {
    return '<div class="crew-task-box"><h4>Crew Tasks</h4><p class="dim small">No Party members yet — add Characters on the Party panel to assign them tasks.</p></div>';
  }
  const body = rows.map(({ member, taskId, task, done }) => {
    const options = '<option value="">Pick a task…</option>' + tasks.map((t) => '<option value="' + esc(t.id) + '" ' + (t.id === taskId ? 'selected' : '') + '>' + esc(t.label) + '</option>').join('');
    const action = done
      ? `<span class="chip sm crew-task-done" title="Already performed this Campaign Turn">${uiIcon('check')} Done</span>`
      : '<button type="button" class="btn ghost sm" data-crew-task-start="' + esc(member.id) + '" ' + (task ? '' : 'disabled') + ' title="' + (task ? 'Resolve ' + esc(task.label) + ' — logs it to the Journal' : 'Pick a task first') + `">${uiIcon('play')} Start</button>`;
    const rules = task ? '<tr class="crew-task-rules-row"><td colspan="3"><div class="crew-task-description">' + buildMentionEditorHTML(doc, task.text) + '</div></td></tr>' : '';
    return '<tr class="' + (done ? 'crew-task-row-done' : '') + '"><td class="crew-task-member">' + esc(member.name || 'Unnamed') + '</td>'
      + '<td><select data-crew-task-assign="' + esc(member.id) + '" ' + (done ? 'disabled' : '') + ' aria-label="Task for ' + esc(member.name || 'Unnamed') + '">' + options + '</select></td>'
      + '<td class="crew-task-action">' + action + '</td></tr>' + rules;
  }).join('');
  return `
    <div class="crew-task-box">
      <h4>Crew Tasks</h4>
      <ol class="crew-task-steps dim small">
        <li>Pick a task for each crew member.</li>
        <li>${uiIcon('play')} Start resolves it — its rules and result go to the Journal.</li>
        <li>Each crew member performs one task per Campaign Turn (✓ Done until the next turn).</li>
      </ol>
      <table class="crew-task-table">
        <thead><tr><th>Crew member</th><th>Task</th><th></th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;
}

// A Crew Roster row's character slot (direct follow-up request: "replace
// the dropdowns of character names to use a thumbnail just like displayed
// in the Protagonists section on the Composer" — the role dropdown right
// next to it is untouched). Same .actor-thumb-wrap/-circle/-photo/-name/
// -badge markup Composer's own actorThumb (workspace/index.js) uses —
// duplicated here rather than imported, since drawers/index.js can't
// import FROM workspace/index.js without a circular dependency (that
// module already imports from this one). Unassigned shows a plain "+"
// circle opening the same picker the Crew Roster header's ＋ uses, scoped to just this row
// (colony-crew-assign::<rowId>) instead of adding a new one; assigned
// shows the real photo (click opens the entity editor, same as any other
// Composer thumbnail) plus a small remove badge that unassigns just this
// row's character — leaving the row and its role alone — distinct from
// the row's own separate, confirmed "remove this row entirely" button. A
// filled thumb is also draggable (direct follow-up request — "needs to
// also work from the Crew Roster" for the Combat Initiative Tracker),
// same ENTITY_DRAG_TYPE Cast/Party Roster's own thumbnails already carry.
function crewCharacterThumb(doc, rowId, characterId) {
  const entity = characterId ? getEntity(doc, characterId) : null;
  if (!entity) {
    return `<button type="button" class="actor-thumb actor-thumb-add" data-entity-picker-open="colony-crew-assign::${esc(rowId)}" title="Select a character">${uiIcon('plus')}</button>`;
  }
  const img = entity.thumbnailId ? getGalleryImage(doc, entity.thumbnailId) : null;
  const photo = img
    ? `<img class="actor-thumb-photo" src="${esc(imageSrc(img))}" alt="">`
    : `<span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${entityArt(doc, entity)}</span>`;
  return `<div class="actor-thumb-wrap">
    <div class="actor-thumb-circle">
      <button type="button" class="actor-thumb" draggable="true" data-drag-entity="${esc(entity.id)}" data-open-entity="${esc(entity.id)}" title="${esc(entity.name || 'Unnamed')}">${photo}</button>
      <button type="button" class="actor-thumb-badge actor-thumb-badge-remove" data-colony-crew-unassign="${esc(rowId)}" title="Unassign">${uiIcon('x')}</button>
    </div>
    <span class="actor-thumb-name">${esc(entity.name || 'Unnamed')}</span>
  </div>`;
}

// A Lifeform Encounters row's thumbnail (direct follow-up request: "add a
// #lifeform thumbnail... between the index number and the text field. This
// replaces the '+' and its functionality at the end of the row") — same
// crewCharacterThumb shape immediately above: unassigned shows a dashed
// "+" circle opening the existing colony-encounter::<rowId> entity picker
// (shell.js's renderEntityPickerOverlay prepends a "Create New Lifeform"
// option there — the Generating Lifeforms, p.146, roll path); assigned
// shows the real photo (click opens the entity editor) plus a remove badge
// reusing the already-wired data-colony-encounter-detach handler (clears
// just this row's entityId, leaving its note and the row itself alone). A
// filled thumb is also draggable (direct follow-up request — "should also
// drag-drop onto the combat tracker or the dice roller"), same
// ENTITY_DRAG_TYPE Cast/Party Roster/Crew Roster's own thumbnails carry.
function lifeformEncounterThumb(doc, rowId, entityId) {
  const entity = entityId ? getEntity(doc, entityId) : null;
  if (!entity) {
    return `<button type="button" class="actor-thumb actor-thumb-add" data-entity-picker-open="colony-encounter::${esc(rowId)}" title="Select or generate a Lifeform">${uiIcon('plus')}</button>`;
  }
  const img = entity.thumbnailId ? getGalleryImage(doc, entity.thumbnailId) : null;
  const photo = img
    ? `<img class="actor-thumb-photo" src="${esc(imageSrc(img))}" alt="">`
    : `<span class="actor-thumb-photo actor-thumb-photo-empty" aria-hidden="true">${entityArt(doc, entity)}</span>`;
  return `<div class="actor-thumb-wrap">
    <div class="actor-thumb-circle">
      <button type="button" class="actor-thumb" draggable="true" data-drag-entity="${esc(entity.id)}" data-open-entity="${esc(entity.id)}" title="${esc(entity.name || 'Unnamed')}">${photo}</button>
      <button type="button" class="actor-thumb-badge actor-thumb-badge-remove" data-colony-encounter-detach="${esc(rowId)}" title="Detach entity">${uiIcon('x')}</button>
    </div>
    <span class="actor-thumb-name">${esc(entity.name || 'Unnamed')}</span>
  </div>`;
}

// The Colony tab (direct follow-up request — "the Colony panel" renamed
// "Campaign," gains a Colony/Starship tab pair; "all the current
// functionality remains on the Colony tab"): everything this panel already
// did — Colony Name, Campaign Turn/Turn Step (now explicitly slot
// 'colony', driven by whichever Turn Step List is assigned to it), Colony
// Turn Sheet, Crew Roster, Lifeform Encounters — unchanged, just extracted
// out of the old colony() into its own function so colony() (below) can
// dispatch between this and starshipTabHtml.
function colonyTabHtml(doc, ui = {}) {
  const fields = getColonyFields(doc);
  const crew = listCrewRows(doc);
  const lifeforms = listLifeformEncounters(doc);

  // Colony Name is rendered separately, above the Turn Sheet header (direct
  // follow-up request) — always visible regardless of the Turn Sheet's own
  // collapsed state, so it stays out of the grid below entirely.
  const nameField = COLONY_FIELDS.find((f) => f.key === 'name');
  const nameFieldHtml = nameField ? colonyFieldHtml(doc, ui, fields, nameField) : '';

  const currentStep = getCurrentTurnStep(doc, 'colony');
  // Step Text — rendered through the exact same mention-link machinery
  // Journal/Guide/Colony's own rich fields already use, so a doc link in
  // it is a real clickable [data-doc-open] span; data-turn-step-text-body on
  // the wrapper is how shell.js tells THIS doc link apart from every other
  // one in the app, to open it in the right-two-section position instead
  // of the default. "Start" is a placeholder — the step's own ruleset is
  // TBD, this just acknowledges the click honestly.
  const stepTextHtml = currentStep ? `
    <div class="turn-step-text-row">
      <div class="turn-step-text-body" data-turn-step-text-body>${buildMentionEditorHTML(doc, currentStep.step.text)}</div>
      <button type="button" class="btn ghost sm" data-turn-step-start title="Log this step to the Journal">${uiIcon('play')} Start</button>
    </div>` : '';
  // Crew Tasks box (design/adr/rules-profiles-multi-campaign.md, direct
  // follow-up request: "make the Crew Tasks a reusable functionality for
  // other Turn Steps to be added later") — attached via a step's own
  // showCrewTasks flag (turnSteps.js's setTurnStepShowCrewTasks, toggled
  // per step in Settings > Turn Step) rather than a hardcoded step id, so
  // any step — existing or GM-typed later — can carry the box, not just
  // dl2. Below Step Text, still inside .colony-fields (spans full width,
  // .colony-fields .crew-task-box's own grid-column rule).
  const crewTaskBox = currentStep && currentStep.step.showCrewTasks ? crewTaskBoxHtml(doc, ui) : '';
  // Campaign Turn + the Turn Step widget sit right next to each other in
  // one spanning flex row (.colony-turn-row) that packs them close together
  // by actual content width, not a 1fr grid column each (that pinned Turn
  // Step to the 50% column line regardless of how narrow Campaign Turn's
  // own content was, leaving a big dead gap between them — direct
  // follow-up request: "move the Turn Step button more to the left, aligned
  // to Campaign Turn"), followed by Step Text. Direct follow-up request
  // ("move Campaign Turn, Turn Step and the... turn step description above
  // the Colony Turn Sheet section header"): this whole cluster (below,
  // campaignTurnRowHtml) now renders BEFORE the collapsible "Colony Turn
  // Sheet" header instead of inside its .colony-fields grid — so the
  // current turn/step/description stays visible even with that section
  // collapsed. fieldRows (Campaign Milestones onward) is what's left inside
  // the collapsible grid.
  const fieldRows = COLONY_FIELDS.filter((f) => f.key !== 'name' && f.key !== 'campaignTurn').map((f) => colonyFieldHtml(doc, ui, fields, f)).join('');
  const campaignTurnField = COLONY_FIELDS.find((f) => f.key === 'campaignTurn');
  const campaignTurnRowHtml = `
    <div class="colony-turn-row">
      ${colonyFieldHtml(doc, ui, fields, campaignTurnField)}
      ${colonyTurnStepWidgetHtml(currentStep)}
    </div>
    <hr class="field-divider">
    ${stepTextHtml}
    ${crewTaskBox}`;

  const crewRows = crew.map((row) => `
    <div class="colony-crew-row">
      ${crewCharacterThumb(doc, row.id, row.characterId)}
      <select data-colony-crew-field="${esc(row.id)}::role">
        <option value="">— Role —</option>
        ${CREW_ROLES.map((r) => `<option value="${esc(r.id)}" ${r.id === row.role ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
      </select>
      <button class="icon-btn" data-colony-crew-remove="${esc(row.id)}" title="Remove">${uiIcon('x')}</button>
    </div>`).join('');

  const lifeformRows = lifeforms.map((e) => `
    <button class="entity-chip" data-open-entity="${esc(e.id)}">${esc(e.name) || 'Unnamed'}</button>`).join('');

  // Encounters log (direct follow-up request — "follow the rules and
  // workflow for Encounters in the 5PFH Planetfall rules"): a fixed 10
  // GM-authored rows (direct follow-up request: "default to 10 rows",
  // matching the physical rulebook table — no more add/remove-row controls,
  // just a permanent numbered grid backfilled by migrate.js/seeded by
  // schema.js), each row now reproducing the rulebook's own three-column
  // "Campaign Lifeform Encounters table" shape (direct follow-up request):
  // a fixed % range (lifeformEncounterRangeLabel, domain/lifeforms.js —
  // the SAME ranges the header's own 🎲 roller resolves against), the 1-10
  // index, a Composer-style thumbnail (lifeformEncounterThumb, below —
  // replaces the old trailing "+"/entity-chip pair) and the free-text
  // note. Distinct from the always-on #lifeform/type filter below
  // (listLifeformEncounters), which stays untouched as a separate
  // "everything tagged/typed Lifeform" view.
  const encounters = listColonyEncounters(doc);
  const encounterRows = encounters.map((row, i) => `
    <div class="colony-encounter-row">
      <span class="colony-encounter-range">${esc(lifeformEncounterRangeLabel(i))}</span>
      <span class="colony-encounter-index">${i + 1}.</span>
      ${lifeformEncounterThumb(doc, row.id, row.entityId)}
      <textarea rows="1" data-colony-encounter-field="${esc(row.id)}::note" placeholder="Encounter…">${esc(row.note)}</textarea>
    </div>`).join('');

  // Direct follow-up request: "by default, the section headers for [Campaign
  // and Party] should all be collapsed" — every Colony-tab section now
  // shares that same collapsed-by-default baseline (previously all four
  // defaulted open; the panel already force-collapsed them on every open/
  // tab-switch regardless, so this just makes that the real resting state
  // too, not just a forced one).
  const turnSheetCollapsed = isPartySectionCollapsed(ui, 'colonyTurnSheet', true);
  const campaignGuideCollapsed = isPartySectionCollapsed(ui, 'campaignGuide', false);
  const crewRosterCollapsed = isPartySectionCollapsed(ui, 'crewRoster', true);
  const lifeformEncountersCollapsed = isPartySectionCollapsed(ui, 'lifeformEncounters', true);
  return `
    ${nameFieldHtml}
    ${partySectionHeaderHtml('campaignGuide', 'Campaign Guide', campaignGuideCollapsed)}
    ${campaignGuideCollapsed ? '' : campaignTurnRowHtml}
    ${partySectionHeaderHtml('colonyTurnSheet', 'Colony Turn Sheet', turnSheetCollapsed, helpToggle('colony-turn-sheet'))}
    ${helpBody('colony-turn-sheet', 'Five Parsecs from Home Planetfall campaign-turn tracker.', ui)}
    ${turnSheetCollapsed ? '' : `<div class="colony-fields">${fieldRows}</div>`}
    ${partySectionHeaderHtml('crewRoster', 'Crew Roster', crewRosterCollapsed, `<button class="icon-btn" data-entity-picker-open="colony-crew" title="Add a crew member" aria-label="Add a crew member">${uiIcon('plus')}</button>`)}
    ${crewRosterCollapsed ? '' : `<div class="colony-crew-list">${crewRows || '<p class="ws-placeholder">No crew rows yet.</p>'}</div>`}
    ${partySectionHeaderHtml('lifeformEncounters', 'Lifeform Encounters', lifeformEncountersCollapsed, `<button type="button" class="icon-btn" data-lifeform-encounter-roll title="Roll D100 on the Campaign Lifeform Encounters table (Planetfall p.146)">${uiIcon('dices')}</button>`)}
    ${lifeformEncountersCollapsed ? '' : `
    <div class="colony-encounter-list">
      ${encounterRows}
    </div>
    <p class="dim small">All Lifeform entities:</p>
    <div class="entity-chips">
      ${lifeformRows || '<p class="ws-placeholder">No lifeform encounters tracked yet — tag an entity #lifeform.</p>'}
    </div>`}`;
}

// The Starship tab (direct follow-up request — plays the base 5PFH game,
// distinct from Colony's own Planetfall content): a thumbnail+name row for
// the single #starship-tagged entity, then its Starship section
// (partyStarshipSectionHtml: the ship's card with statblocks, and select/
// remove — this used to sit on the Party tab), same
// "reference by id" shape Colony's own Crew Roster already uses for
// entities), plus its own independent Campaign Turn (party.
// starshipCampaignTurn — direct follow-up request: a separate counter, no
// Planetfall accrual) and Turn Step widget (slot 'starship').
function starshipThumbnailRowHtml(doc) {
  const entityId = doc.party && doc.party.starshipEntityId;
  const entity = entityId ? getEntity(doc, entityId) : null;
  const photoHtml = entity
    ? (() => {
        const img = entity.thumbnailId ? getGalleryImage(doc, entity.thumbnailId) : null;
        const inner = img
          ? `<img class="gallery-thumb-circle" src="${esc(imageSrc(img))}" alt="">`
          : `<span class="gallery-thumb-circle gallery-thumb-circle-empty" aria-hidden="true">${entityArt(doc, entity)}</span>`;
        return `<div class="inspector-photo"><button type="button" class="gallery-thumb-circle-btn" data-open-entity="${esc(entity.id)}" title="Open ${esc(entity.name || 'Unnamed')}">${inner}</button></div>`;
      })()
    : `<div class="inspector-photo"><button type="button" class="inspector-photo-empty" data-entity-picker-open="party-starship" title="Select a starship">${uiIcon('plus')} Select Starship</button></div>`;
  return `
    <div class="inspector-photo-row">
      ${photoHtml}
      <div class="inspector-photo-fields">
        <label class="field-label">Starship Name
          <input type="text" data-starship-name-field value="${esc(entity ? entity.name : '')}" placeholder="${entity ? 'Unnamed' : 'No starship selected'}" ${entity ? '' : 'disabled'}>
        </label>
      </div>
    </div>`;
}
function starshipTabHtml(doc, ui = {}) {
  const currentStep = getCurrentTurnStep(doc, 'starship');
  const turn = Math.max(1, Number(doc.party && doc.party.starshipCampaignTurn) || 1);
  // Step Text (direct follow-up request: "add the Turn Step description
  // field under the Campaign Turn row on Starship tab") — same
  // mention-linked rendering/markup Colony's own stepTextHtml uses
  // (data-turn-step-text-body on the wrapper is how shell.js opens a doc
  // link from it in the right-two-section position), just its own
  // data-starship-turn-step-start attribute so its "Start" click doesn't
  // collide with Colony's.
  const stepTextHtml = currentStep ? `
    <div class="turn-step-text-row">
      <div class="turn-step-text-body" data-turn-step-text-body>${buildMentionEditorHTML(doc, currentStep.step.text)}</div>
      <button type="button" class="btn ghost sm" data-starship-turn-step-start title="Log this step to the Journal">${uiIcon('play')} Start</button>
    </div>` : '';
  // Direct follow-up request: "Put the Campaign Turn row and Turn Step
  // description row under a 'Campaign Header' section header on the
  // Starship tab like on the Colony tab" — same partySectionHeaderHtml
  // wrapper Colony's own campaignTurnRowHtml uses, under its own
  // 'starshipCampaignGuide' key so the two tabs' collapsed states stay
  // independent (each tab already keeps its own turn/step state separate —
  // starshipCampaignTurn vs colony's campaignTurn — this follows the same
  // "same label, separate state" pattern).
  const campaignGuideCollapsed = isPartySectionCollapsed(ui, 'starshipCampaignGuide', false);
  return `
    ${starshipThumbnailRowHtml(doc)}
    ${partyStarshipSectionHtml(doc, ui)}
    ${partySectionHeaderHtml('starshipCampaignGuide', 'Campaign Guide', campaignGuideCollapsed)}
    ${campaignGuideCollapsed ? '' : `
    <div class="colony-turn-row">
      <label class="field-label">Campaign Turn
        ${numStepper(`<input type="number" min="1" data-starship-campaign-turn value="${turn}">`)}
      </label>
      ${colonyTurnStepWidgetHtml(currentStep, 'starship')}
    </div>
    <hr class="field-divider">
    ${stepTextHtml}
    ${currentStep && currentStep.step.showCrewTasks ? crewTaskBoxHtml(doc, ui) : ''}`}`;
}

// The Campaign panel (direct follow-up request: "Rename the Colony panel
// to Campaign and add two right-aligned links/buttons that enable separate
// tabs of content... Colony and Starship") — same click-based internal
// tab-strip pattern World Tracker/Settings already use, right-aligned per
// the request (a modifier on the shared .settings-tab-bar class). Each tab
// is a Turn Step walkthrough, so it shows only while its system is what a
// Turn-Step gameplay area resolves to (isTurnStepSystemActive — Colony via
// Colony management, Starship/Warband via Campaign turn). If the selected
// tab becomes hidden this way, falls back to whichever tab is still visible.
const COLONY_PANEL_TABS = [
  { id: 'colony', label: 'Colony', system: 'planetfall' },
  { id: 'starship', label: 'Starship', system: 'fivepfh' },
  // The Warband tab is gone (direct request, 2026-12-25): the Navigator
  // walks the Five Leagues campaign turn.
];
const COLONY_PANEL_TAB_RENDERERS = { colony: colonyTabHtml, starship: starshipTabHtml };
/** The Party panel's tabs (direct request, 2026-11-08): Party always, then
 *  each Turn-Step tab whose system a Turn-Step gameplay area resolves to. */
function partyPanelTabs(doc) {
  // Quests (Contracts outside fantasy) have their own tab, moved from the
  // Navigator (direct request, 2026-12-25).
  return [{ id: 'party', label: 'Party' }, { id: 'quests', label: contractsLabel(doc.settings.genrePack) }, ...COLONY_PANEL_TABS.filter((t) => isTurnStepSystemActive(doc, t.system))];
}

// The Campaign panel, now the campaign timeline (direct request, 2026-11-08:
// "if no features remain on campaign panel, repurpose it to be a timeline
// graph of campaign steps and encounters with links to the encounter entity
// record"). Its Colony/Starship/Warband tabs moved to the Party panel. Each
// scene is a node on one vertical line; the Encounters made from it branch
// off it, and an Encounter not made from a scene sits on the line at the
// time it was made. Every Encounter opens its entity record.
// The Timeline's in-world view: every Journal entry with an in-world date,
// earliest first. Dates the app can't read come last, in the order written.
function inWorldDatesList(doc) {
  const rows = inWorldTimeline(doc);
  if (!rows.length) return '<p class="ws-placeholder">No Journal entries have an in-world date yet. Give one a date (the pencil on an entry), start a session with a date, or add a quick event with one.</p>';
  return `<ol class="timeline-inworld">${rows.map((r) => `<li class="timeline-inworld-row${r.dateKey ? '' : ' dim'}">
      <span class="timeline-inworld-date">${uiIcon('hourglass')} ${esc(r.entry.inWorldDate)}</span>
      ${r.session ? `<span class="chip sm">Session ${r.session}</span>` : ''}
      <span class="dim small">${esc(r.entry.source || '')}</span>
      <div class="mention-text">${r.entry.isHtml ? r.entry.text : buildMentionEditorHTML(doc, r.entry.text)}</div>
    </li>`).join('')}</ol>`;
}

function colony(doc, ui = {}) {
  // The Timeline (design/adr/timeline-scope.md): only Encounters, campaign
  // steps (scenes and Campaign Turn changes) and turn steps, filtered by
  // kind and by one involved entity. Every other entry stays in the Journal;
  // faction events have Factions › History.
  const kinds = ui.timelineKinds instanceof Set ? [...ui.timelineKinds] : [];
  const entityId = ui.timelineEntityId || '';
  const items = campaignHistory(doc, { kinds, entityId });
  // The entity filter offers only what the listed Timeline involves: the
  // entities in its scenes, Encounters and steps, and those related to its
  // Encounters (direct request, 2026-11-27). A Timeline node's own record
  // (Adventure begins, an act, a turn) involves everything, so it isn't
  // offered; the current pick always stays.
  const inTimeline = timelineEntityIds(doc, { kinds });
  const filterOpts = listEntities(doc)
    .filter((e) => e.id === entityId || (inTimeline.has(e.id) && !e.campaignTurnId && !e.storyActId))
    .sort((a, b) => String(entityTypeLabel(a.type, doc.settings.genrePack)).localeCompare(String(entityTypeLabel(b.type, doc.settings.genrePack))) || String(a.name || '').localeCompare(String(b.name || '')));
  // The Timeline's help sits as ⓘ tooltips at the end of this row (direct
  // request, 2026-11-27).
  // In-world order (W4): the Journal entries that have an in-world date,
  // sorted by that date, instead of the story's own order.
  const byDateChip = `<button type="button" class="chip sm${ui.timelineByDate ? ' active' : ''}" data-tl-by-date aria-pressed="${!!ui.timelineByDate}" title="${ui.timelineByDate ? 'Back to the story’s own order' : 'Show Journal entries by their in-world date'}">${uiIcon('hourglass')} In-world dates</button>`;
  // Search and filters sit behind the 🔍 in the panel's title row, closed by
  // default (timelineHeadExtra; direct request, 2026-12-10). Edit and the
  // help stay on show.
  const filterPanel = ui.timelineFiltersOpen ? `<div class="timeline-filters">
      <button type="button" class="chip sm${kinds.length ? '' : ' active'}" data-tl-kind="" aria-pressed="${!kinds.length}">All</button>
      ${TIMELINE_KINDS.map((k) => `<button type="button" class="chip sm${kinds.includes(k.id) ? ' active' : ''}" data-tl-kind="${k.id}" aria-pressed="${kinds.includes(k.id)}">${esc(k.label)}</button>`).join('')}
      <select data-tl-entity aria-label="Only items involving"><option value="">Anyone, anywhere</option>${filterOpts.map((e) => `<option value="${esc(e.id)}" ${e.id === entityId ? 'selected' : ''}>${esc(entityTypeLabel(e.type, doc.settings.genrePack))}: ${esc(e.name || 'Unnamed')}</option>`).join('')}</select>
      ${byDateChip}
    </div>` : '';
  const filterRow = (tips = '') => `${filterPanel}<div class="timeline-filters">
      <button type="button" class="chip sm${ui.timelineEditing ? ' active' : ''}" data-tl-edit aria-pressed="${!!ui.timelineEditing}" title="${ui.timelineEditing ? 'Leave edit mode' : 'Rename, move or delete anything on the Timeline'}">${ui.timelineEditing ? `${uiIcon('check')} Done` : `${uiIcon('pencil')} Edit`}</button>${tips}
    </div>`;
  if (ui.timelineByDate) return `${ui.timelineFiltersOpen ? filterPanel : `<div class="timeline-filters">${byDateChip}</div>`}${inWorldDatesList(doc)}`;
  const filters = filterRow();
  // Turns draw their records; acts draw their acts even before anything is
  // played in them, so they can be edited.
  if (!items.length && (kinds.length || entityId || (storyMode(doc) !== 'turns' && !listActs(doc).length))) {
    return `${filters}<p class="ws-placeholder">${kinds.length || entityId ? 'Nothing matches these filters.' : 'No encounters, campaign steps or turn steps yet. Start a scene from the Navigator, save an Encounter (the Save button, or the wizard), or Start a turn step, and it appears here. Everything else goes to the Journal.'}</p>`;
  }
  const day = (iso) => (iso ? String(iso).slice(0, 10) : '');
  // Every node with children collapses (direct request, 2026-11-26): an
  // existing icon-btn ▾/▸ before its label, ui.timelineCollapsed holding the
  // closed ones' keys. No new styles.
  const closed = ui.timelineCollapsed instanceof Set ? ui.timelineCollapsed : new Set();
  const toggle = (key) => `<button type="button" class="icon-btn" data-tl-toggle="${esc(key)}" aria-expanded="${!closed.has(key)}" title="${closed.has(key) ? 'Show' : 'Hide'} what's under this">${closed.has(key) ? uiIcon('chevron-right') : uiIcon('chevron-down')}</button>`;
  const kids = (key, html) => (html && !closed.has(key) ? html : '');
  // Each item's icon is a button (direct request, 2026-12-14): it folds the
  // item down to its title, hiding its details and what's under it
  // (ui.timelineBrief holds the folded ones' keys; styles hide the rest).
  const briefSet = ui.timelineBrief instanceof Set ? ui.timelineBrief : new Set();
  const isBrief = (k) => (briefSet.has(k) ? ' is-brief' : '');
  const dot = (k, inner) => `<button type="button" class="timeline-dot timeline-dot-btn" data-tl-brief="${esc(k)}" aria-expanded="${!briefSet.has(k)}" title="${briefSet.has(k) ? 'Show the details' : 'Show just the title'}" aria-label="${briefSet.has(k) ? 'Show the details' : 'Show just the title'}">${inner}</button>`;
  // Edit mode (direct request, 2026-11-27): every entry renames in place,
  // moves (⠿ drag onto a turn, step, act or scene, or Move to…) and
  // deletes, revising the records the tree is drawn from (domain/timelineEdit.js).
  const editing = !!ui.timelineEditing;
  const mode = storyMode(doc);
  const flows = mode === 'turns' ? activeTurnWorkflows(doc) : [];
  const flowLabel = (slotId) => (flows.length > 1 ? `${(flows.find((w) => w.slot === slotId) || {}).label || ''} · ` : '');
  // Each Location is a link to its record, by its name; the description
  // follows. The pin is the Encounter's (direct request, 2026-12-24): each Encounter
  // shows where it takes place, under its name; a scene shows none of its own.
  const placeHtml = (encId) => {
    const rec = getEntity(doc, encId);
    if (!rec || rec.type !== 'conflict') return '';
    const ids = encounterLocationIds(doc, rec);
    const words = encounterPlaceText(rec);
    if (!ids.length && !words) return '';
    const at = { places: ids.map((id) => ({ id, name: (getEntity(doc, id) || {}).name || 'Unnamed' })), text: words };
    // The pin opens the map at the place (direct request, 2026-12-20); a
    // Location on no map opens its record.
    const links = at.places.map((p) => {
      const m = mapPlacesFor(doc, p.id)[0];
      return m
        ? `<a href="#" class="timeline-place-link" data-map-open="map:${esc(m.mapType)}:${esc(m.mapId)}${m.focus ? `:${esc(m.focus)}` : ''}" title="Show ${esc(p.name)} on ${esc(m.mapName || 'the map')}">${esc(p.name)}</a>`
        : `<a href="#" class="timeline-place-link" data-open-entity="${esc(p.id)}" title="${esc(p.name)} is on no map yet: open its record">${esc(p.name)}</a>`;
    }).join(', ');
    return `<div class="timeline-place small">${uiIcon('map-pin')} ${links}${links && at.text ? '<span class="dim"> · </span>' : ''}${at.text ? `<span class="dim">${esc(at.text)}</span>` : ''}</div>`;
  };
  // A scene played over several steps lists them, each with its tooltip.
  // A scene in a Campaign Turn can take any step of that turn no scene plays
  // yet; adding one moves play past it (direct request, 2026-12-13).
  // A scene's ＋ (add a turn step) and, once pressed, its list of steps no
  // scene plays yet. The Tale view puts the ＋ on the scene's own row.
  const addStepParts = (sc) => {
    const r = sc && sc.storyRef;
    if (!r || r.kind !== 'turn' || !r.slot || sc.inactive) return { btn: '', picker: '' };
    const free = freeTurnSteps(doc, r.slot, r);
    if (!free.length) return { btn: '', picker: '' };
    const open = ui.timelineAddStepFor === sc.id;
    const btn = `<button type="button" class="icon-btn" data-scene-add-step-open="${open ? '' : esc(sc.id)}" title="${open ? 'Close the list' : 'Add campaign turn step'}" aria-label="${open ? 'Close the list of turn steps' : 'Add campaign turn step'}" aria-expanded="${open}">${uiIcon('plus')}</button>`;
    const picker = open ? `<div class="timeline-add-step small"><select data-scene-add-step="${esc(sc.id)}" aria-label="Add a campaign turn step to this scene" title="Add a turn step no scene plays yet; play moves on past it">
      <option value="">Add campaign turn step…</option>
      ${free.map((st) => `<option value="${esc(st.id)}">${esc(plainStepTitle(stepTitleAndDetails(st.text).title || st.text) || 'Step')}</option>`).join('')}
    </select></div>` : '';
    return { btn, picker };
  };
  const addStepHtml = (sc) => {
    const r = sc && sc.storyRef;
    if (!r || r.kind !== 'turn' || !r.slot || sc.inactive) return '';
    const free = freeTurnSteps(doc, r.slot, r);
    if (!free.length) return '';
    // A ＋ first; the list shows only once it's pressed (direct request,
    // 2026-12-20).
    if (ui.timelineAddStepFor !== sc.id) return `<div class="timeline-add-step small"><button type="button" class="icon-btn" data-scene-add-step-open="${esc(sc.id)}" title="Add campaign turn step" aria-label="Add campaign turn step">${uiIcon('plus')}</button></div>`;
    return `<div class="timeline-add-step small"><select data-scene-add-step="${esc(sc.id)}" aria-label="Add a campaign turn step to this scene" title="Add a turn step no scene plays yet; play moves on past it">
      <option value="">Add campaign turn step…</option>
      ${free.map((st) => `<option value="${esc(st.id)}">${esc(plainStepTitle(stepTitleAndDetails(st.text).title || st.text) || 'Step')}</option>`).join('')}
    </select><button type="button" class="icon-btn" data-scene-add-step-open="" title="Cancel" aria-label="Cancel">${uiIcon('x')}</button></div>`;
  };
  const coversHtml = (sceneId) => {
    const sc = (doc.scenes || []).find((x) => x.id === sceneId);
    return coversLineHtml(sc) + addStepHtml(sc);
  };
  // Read from the campaign as the one-scene-per-step rule leaves it, so a
  // step given up to an earlier scene isn't listed even before the
  // Timeline's check has saved the fix.
  const stepScenes = new Map(((oneScenePerStep(doc).scenes) || []).map((x) => [x && x.id, x]));
  // Every step a scene plays, one per row (direct request, 2026-12-20). A
  // step an Encounter of the scene plays is listed under that Encounter; the
  // rest under the scene. When the scene plays several, each step can move
  // to another of its Encounters, or to a new one of its own.
  const sceneStepIds = (sc) => (sc ? sceneSteps(stepScenes.get(sc.id) || sc) : []);
  const stepRowHtml = (sc, id, here) => {
    const own = sc.storyRef && sc.storyRef.slot;
    const slots = [...new Set([own, ...flows.map((w) => w.slot)].filter(Boolean))];
    const f = slots.map((sl) => findTurnStep(doc, sl, id)).find(Boolean);
    if (!f) return '';
    const where = `${f.group.label || 'Step'} ${f.index + 1}/${f.total}`;
    const others = sceneEncounters(doc, sc.id).filter((e) => e.id !== here);
    // Only in the Timeline's edit mode (direct request, 2026-12-20).
    const move = editing && sceneStepIds(sc).length > 1
      ? `<select class="timeline-step-move" data-tl-step-encounter="${esc(sc.id)}::${esc(id)}" aria-label="Move this turn step to another Encounter" title="Move this turn step to another Encounter, or give it one of its own">
          <option value="">Move to…</option>
          ${others.map((e) => `<option value="${esc(e.id)}">${esc(e.name || 'Encounter')}</option>`).join('')}
          <option value="new">A new Encounter for this step</option>
        </select>` : '';
    // The step's title in bold, then where it is in its list, then its text as
    // a tooltip (direct request, 2026-12-20).
    return `<div class="timeline-scene-step small"><b>${esc(plainStepTitle(stepTitleAndDetails(f.step.text).title || f.step.text))}</b> - ${nums(esc(where))}${helpTip(plainStepText(f.step.text))}${move}</div>`;
  };
  const stepRowsHtml = (sc, ids, here) => {
    const rows = ids.map((id) => stepRowHtml(sc, id, here)).filter(Boolean);
    return rows.length ? `<div class="timeline-scene-steps">${rows.join('')}</div>` : '';
  };
  // The scene's own rows: the steps none of its Encounters plays.
  const coversLineHtml = (sc) => {
    if (!sc) return '';
    const taken = sceneStepEncounters(doc, sc.id);
    return stepRowsHtml(sc, sceneStepIds(sc).filter((id) => !taken.has(id)), '');
  };
  // An Encounter's rows: the steps of its scene it plays.
  const encStepsHtml = (sceneId, encId) => {
    const sc = (doc.scenes || []).find((x) => x.id === sceneId);
    if (!sc) return '';
    const taken = sceneStepEncounters(doc, sceneId);
    return stepRowsHtml(sc, sceneStepIds(sc).filter((id) => taken.get(id) === encId), encId);
  };
  const targets = [];
  if (editing) {
    if (mode !== 'turns') {
      targets.push({ value: 'opening', label: `${STORY_OPENING.title} (in media res)`, kind: 'act' });
      for (const a of listActs(doc)) targets.push({ value: `act::${a.id}`, label: `Act ${a.number}: ${a.title}`, kind: 'act' });
    }
    for (const sc of doc.scenes || []) targets.push({ value: `scene::${sc.id}`, label: `Scene ${sc.number}: ${sc.summary || ''}`, kind: 'scene' });
  }
  const ref2 = (kind, id) => esc(`${kind}::${id}`);
  const handle = (kind, id) => (editing ? `<span class="icon-btn timeline-drag" draggable="true" data-drag-tl="${ref2(kind, id)}" title="Drag onto a turn, step, act or scene to move it">⠿</span>` : '');
  const nameInput = (kind, id, value, what) => `<input type="text" class="rel-strength-input timeline-edit-name" data-tl-rename="${ref2(kind, id)}" value="${esc(value)}" aria-label="Rename this ${what}">`;
  const moveSelect = (kind, id) => {
    // An Encounter goes under a scene, and so does a turn step no scene has;
    // a turn step (or a scene playing one) stays in its Campaign Turn.
    const opts = targets.filter((t) => (kind === 'encounter' || kind === 'turn-step' || t.kind !== 'scene') && canMoveStoryItem(doc, kind, id, t.value));
    return opts.length ? `<select data-tl-move="${ref2(kind, id)}" aria-label="Move this to"><option value="">Move to…</option>${opts.map((t) => `<option value="${esc(t.value)}">${esc(t.label)}</option>`).join('')}</select>` : '';
  };
  const del = (kind, id, what) => `<button type="button" class="icon-btn" data-tl-delete="${ref2(kind, id)}" title="Delete this ${what}" aria-label="Delete this ${what}">${uiIcon('x')}</button>`;
  const drop = (value) => (editing && value ? ` data-drop-tl="${esc(value)}"` : '');
  const journalText = (id) => {
    const j = (doc.journal || []).find((x) => x.id === id);
    return j ? String(j.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
  };
  // An Encounter's status. Complete or Inactive is a button that reopens it
  // to retell the story from there (direct request, 2026-11-27:
  // reopenEncounter, timelineEdit.js); Active is just shown.
  // An Encounter's status is an icon (direct request, 2026-12-20), set on its
  // record. Complete or Inactive reopens it when pressed, to retell the
  // story from there (reopenEncounter, timelineEdit.js).
  const statusChip = (e) => {
    const st = ENCOUNTER_STATES.find((x) => x.id === e.status);
    const label = st ? st.label : String(e.status || '');
    if (e.status === 'complete' || e.status === 'inactive') {
      return `<button type="button" class="icon-btn timeline-status timeline-status-${esc(e.status)} timeline-reopen" data-tl-reopen="${esc(e.id)}" title="${esc(label)}. Press to reopen it and continue the story from it" aria-label="${esc(label)}: reopen">${uiIcon(st.icon)}</button>`;
    }
    return `<span class="timeline-status timeline-status-${esc(e.status)}" title="${esc(st ? st.tip : label)}" aria-label="${esc(label)}" role="img">${uiIcon(st ? st.icon : 'circle')}</span>`;
  };
  const dim = (on) => (on ? ' timeline-inactive' : '');
  // A scene description is shown once (direct request, 2026-12-20): a later
  // scene with the same one shows just its number.
  const repeatScene = new Set();
  {
    const seenSummary = new Set();
    const norm = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    for (const x of (doc.scenes || []).slice().sort((p, q) => (Number(p.number) || 0) - (Number(q.number) || 0))) {
      const k = norm(x && x.summary);
      if (!k) continue;
      if (seenSummary.has(k)) repeatScene.add(x.id); else seenSummary.add(k);
    }
  }
  const sceneTitle = (id, number, label) => `<span class="timeline-label">Scene ${esc(String(number || ''))}${repeatScene.has(id) || !label ? '' : `: ${esc(label)}`}</span>`;
  // The dot shows how an Encounter stands by its shape: a check (a wax seal in
  // fantasy) once complete, a filled dot while active. The chip beside it says
  // it in words.
  const done = (e) => (e.status === 'complete' ? ' timeline-done' : e.status === 'active' ? ' timeline-active' : '');
  const encDot = (e, open) => (e.status === 'complete' ? uiIcon('check') : e.status === 'active' ? '' : open);
  // Turn and step numbers line up (mono in sci-fi).
  const nums = (html) => html.replace(/\d+(?:\/\d+)?/g, '<span class="timeline-num">$&</span>');
  const encounterNode = (e, branch, steps = '') => `
    <li class="timeline-node timeline-encounter ${branch ? 'timeline-branch' : ''}${done(e)}${dim(e.status === 'inactive')}${isBrief(`enc:${e.id}`)}">
      ${dot(`enc:${e.id}`, encDot(e, '◆'))}
      ${editing ? `${handle('encounter', e.id)}${nameInput('encounter', e.id, e.label, 'Encounter')}<a href="#" class="icon-btn" data-open-entity="${esc(e.id)}" title="Open this encounter">${uiIcon('external-link')}</a>${moveSelect('encounter', e.id)}${del('encounter', e.id, 'Encounter')}`
    : `<a href="#" class="timeline-label" data-open-entity="${esc(e.id)}" title="Open this encounter">${esc(e.label)}</a>`}
      ${branch ? (e.status ? statusChip(e) : '')
    // An Encounter played straight in an act: its name on top, its status
    // and date under it, as a turn step's Encounter shows.
    : `<div class="timeline-step-meta">${e.status ? statusChip(e) : ''}<span class="dim small">${esc(day(e.at))}</span></div>`}
      ${placeHtml(e.id)}
      ${steps}
    </li>`;
  const node = (it) => {
    if (it.kind === 'scene') {
      const key = `scene:${it.id}`;
      const sc = (doc.scenes || []).find((x) => x.id === it.id) || {};
      return `<li class="timeline-node timeline-scene${dim(sc.inactive)}${isBrief(key)}"${drop(`scene::${it.id}`)}>
      ${dot(key, esc(String(it.number || '•')))}
      ${editing ? `${handle('scene', it.id)}<span class="timeline-label">Scene ${esc(String(it.number || ''))}:</span>${nameInput('scene', it.id, sc.summary || it.label, 'scene')}${del('scene', it.id, 'scene')}`
    : sceneTitle(it.id, it.number, it.label)}
      <span class="dim small">${esc(day(it.at))}</span>
      ${coversHtml(it.id)}
      ${it.encounters.length ? (`<ul class="timeline-branches">${it.encounters.map((e) => encounterNode(e, true, encStepsHtml(it.id, e.id))).join('')}</ul>`) : ''}
    </li>`;
    }
    if (it.kind === 'campaign-turn') {
      return `<li class="timeline-node timeline-campaign-turn${isBrief(`ct:${it.id}`)}">
      ${dot(`ct:${it.id}`, uiIcon('rotate-ccw'))}
      ${editing ? `${nameInput('campaign-turn', it.id, journalText(it.id), 'Campaign Turn change')}${del('campaign-turn', it.id, 'Campaign Turn change')}` : `<span class="timeline-label">${esc(it.label)}</span>`}
      <span class="dim small">${esc(it.source)} · ${esc(day(it.at))}</span>
    </li>`;
    }
    if (it.kind === 'turn-step') {
      return `<li class="timeline-node timeline-turn-step${isBrief(`ts:${it.id}`)}">
      ${dot(`ts:${it.id}`, uiIcon('chevron-right'))}
      ${editing ? `${handle('turn-step', it.id)}${nameInput('turn-step', it.id, journalText(it.id), 'turn step')}${moveSelect('turn-step', it.id)}${del('turn-step', it.id, 'turn step')}` : `<span class="timeline-label small">${esc(it.label)}</span>`}
      <span class="dim small">${esc(String(it.source).replace(/^Turn Step — /, ''))} · ${esc(day(it.at))}</span>
    </li>`;
    }
    return encounterNode(it, false);
  };
  const count = (k) => items.reduce((n, i) => n + (i.kind === k ? 1 : 0) + (k === 'encounter' && i.kind === 'scene' ? i.encounters.length : 0), 0);
  const parts = [['scene', 'scene', 'scenes'], ['encounter', 'encounter', 'encounters'], ['campaign-turn', 'Campaign Turn change', 'Campaign Turn changes'], ['turn-step', 'turn step', 'turn steps']]
    .map(([k, one, many]) => [count(k), one, many]).filter(([n]) => n).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`);
  // The Timeline is the story (design/adr/story-structure.md): grouped by
  // the campaign's structure, Opening then Act -> Scene -> Encounter, or
  // Campaign Turn -> Turn Step -> what was played at that step.
  const groups = storyTimeline(doc, { mode, slots: flows.map((w) => w.slot), kinds, entityId });
  const editHelp = editing ? helpTip('Edit mode: rename anything in place; move an entry with ⠿ (drag it onto a turn, step, act or scene) or its Move to… list, and what is under it moves too; ✕ deletes. Moving or deleting changes the records themselves, not just this view.') : '';
  // An act's (or the Opening's) icon folds it to its title, as its arrow does.
  const actIcon = (key, inner) => `<button type="button" class="icon-btn timeline-group-icon" data-tl-toggle="${esc(key)}" aria-expanded="${!closed.has(key)}" title="${closed.has(key) ? 'Show what\'s in it' : 'Show just the title'}" aria-label="${closed.has(key) ? 'Show what\'s in it' : 'Show just the title'}">${inner}</button>`;
  const groupHtml = (g) => {
    const guide = g.kind === 'opening' ? STORY_OPENING : actGuidance(g.act);
    const key = `act:${g.act ? g.act.id : 'opening'}`;
    // The Opening and each act are their own records too (direct request,
    // 2026-11-27: the Timeline changes apply to Acts and Scenes as well).
    const recId = g.act ? g.act.entityId : doc.story && doc.story.openingEntityId;
    const rec = recId && getEntity(doc, recId) ? recId : '';
    const open = rec ? `<a href="#" class="icon-btn" data-open-entity="${esc(rec)}" title="Open this ${g.act ? 'act' : 'Opening'}'s record">${uiIcon('external-link')}</a>` : '';
    const headLabel = esc(g.kind === 'opening' ? `${STORY_OPENING.title} (in media res)` : g.title);
    const head = editing && g.act
      ? `${toggle(key)} ${actIcon(key, uiIcon('bookmark'))} Act ${esc(String(g.act.number))}: ${nameInput('act', g.act.id, g.act.title, 'act')}${open}${del('act', g.act.id, 'act')}`
      : `${toggle(key)} ${actIcon(key, g.kind === 'opening' ? uiIcon('star') : uiIcon('bookmark'))} ${rec ? `<a href="#" class="timeline-label" data-open-entity="${esc(rec)}" title="Open this ${g.act ? 'act' : 'Opening'}'s record">${headLabel}</a>` : headLabel}`;
    return `<li class="timeline-group"${drop(g.act ? `act::${g.act.id}` : 'opening')}><div class="timeline-group-head">${head}</div>
      ${kids(key, `${guide.purpose ? `<p class="dim small timeline-group-purpose">${esc(guide.purpose)}</p>` : ''}
      <ol class="campaign-timeline">${g.items.length ? g.items.map(node).join('') : '<li class="dim small">Nothing played in this act yet.</li>'}</ol>`)}</li>`;
  };
  const next = editing ? '' : nextBeatHtml(doc, ui);
  // Turn-step games are told in Tales, Stages and Scenes (design/adr/story-
  // structure.md, direct request 2026-12-27): a Campaign Turn is a Tale (a
  // dropdown when there is more than one), the rulebook's step groups are
  // its Stages, and each scene is one Encounter with the turn steps played
  // in it. The game-changing details of a step are on the Encounter only.
  const taleHtml = (w) => {
    const tales = listTales(doc, w.slot);
    const view = taleView(doc, w.slot, (ui.timelineTale || {})[w.slot] || '');
    const t = view.tale;
    if (!t || !view.stages.length) return '';
    const tl = tales.find((x) => x.id === t.id) || {};
    const pick = tales.length > 1
      ? `<select class="timeline-tale-select" data-tl-tale="${esc(w.slot)}" aria-label="Tale: the Campaign Turn the Timeline shows">${tales.map((x) => `<option value="${esc(x.id)}"${x.id === t.id ? ' selected' : ''}>${esc(x.label)}${x.current ? ' (now)' : ''}${x.inactive ? ' (set aside)' : ''}</option>`).join('')}</select>`
      : `<b>${nums(esc(tl.label || `Campaign Turn ${t.number}`))}</b>`;
    const rec = t.entityId && getEntity(doc, t.entityId) ? t.entityId : '';
    const head = `${flows.length > 1 ? `<b>${esc(w.label)}</b> ` : ''}${pick}${rec ? `<a href="#" class="icon-btn" data-open-entity="${esc(rec)}" title="Open this Tale's record" aria-label="Open this Tale's record">${uiIcon('external-link')}</a>` : ''}${editing ? `<input type="number" min="1" class="rel-strength-input timeline-edit-num" data-tl-turn-number="${esc(t.id)}" value="${esc(String(t.number))}" aria-label="Campaign Turn number">${del('turn', t.id, 'Campaign Turn')}` : ''}${tl.current ? ' <span class="chip sm">now</span>' : ''}${t.startedAt ? ` <span class="dim small">began ${esc(day(t.startedAt))}</span>` : ''}`;
    const stepRow = (sc, id, stageScenes) => {
      const f = findTurnStep(doc, w.slot, id);
      if (!f) return '';
      // Every other scene of the scene's stage, whatever its state.
      const to = stageScenes.filter((x) => x.scene.id !== sc.id);
      const move = editing && to.length ? `<select class="timeline-step-move" data-tl-step-scene="${esc(sc.id)}::${esc(id)}" aria-label="Move this turn step to another scene" title="Move this turn step to another scene of this stage"><option value="">Move to…</option>${to.map((x) => `<option value="${esc(x.scene.id)}">Scene ${esc(String(x.scene.number || ''))}: ${esc((x.encounter && x.encounter.name) || x.scene.summary || '')}${x.scene.inactive || (x.encounter && x.encounter.status === 'inactive') ? ' (inactive)' : x.encounter && x.encounter.status === 'complete' ? ' (complete)' : ''}</option>`).join('')}</select>` : '';
      return `<div class="timeline-scene-step small"><b>${esc(plainStepTitle(stepTitleAndDetails(f.step.text).title || f.step.text))}</b> - ${nums(esc(`${f.group.label || 'Step'} ${f.index + 1}/${f.total}`))}${helpTip(plainStepText(f.step.text))}${move}</div>`;
    };
    // A scene shows its Encounter: the name and link where the scene's title
    // was, then the scene's description, where it is, and its turn steps.
    const sceneRow = (x, stageScenes) => {
      const sc = x.scene; const e = x.encounter;
      const key = `scene:${sc.id}`;
      const ename = e ? (e.name || 'Unnamed encounter') : '';
      const desc = String(sc.summary || '').trim();
      const steps = x.stepIds.map((id) => stepRow(sc, id, stageScenes)).filter(Boolean);
      const add = addStepParts(sc);
      const name = editing
        ? `<span class="icon-btn timeline-drag" draggable="true" data-drag-scene="${esc(sc.id)}" title="Drag to reorder this scene, in its stage or onto another stage when it holds no turn steps; the scenes renumber" aria-label="Drag to move this scene">⠿</span>${e ? `${nameInput('encounter', e.id, ename, 'Encounter')}<a href="#" class="icon-btn" data-open-entity="${esc(e.id)}" title="Open this scene's Encounter" aria-label="Open this scene's Encounter">${uiIcon('external-link')}</a>` : `<span class="timeline-label">Scene ${esc(String(sc.number || ''))}</span>`}`
        : (e ? `<a href="#" class="timeline-label" data-open-entity="${esc(e.id)}" title="Open this scene's Encounter">${esc(ename)}</a>` : `<span class="timeline-label">Scene ${esc(String(sc.number || ''))}</span>`);
      // The scene's row: its name, then ＋ (add a turn step) and ✕ at the right.
      const title = `<div class="timeline-scene-head"><span class="timeline-scene-name">${name}</span><span class="timeline-scene-actions">${add.btn}${editing ? del('scene', sc.id, 'scene') : ''}</span></div>`;
      return `<li class="timeline-node timeline-scene${e ? done(e) : ''}${dim(sc.inactive || (e && e.status === 'inactive'))}${isBrief(key)}"${editing ? ` data-drop-scene="${esc(sc.id)}"` : ''}>
        ${dot(key, esc(String(sc.number || '•')))}
        ${title}
        <div class="timeline-step-meta">${e && e.status ? statusChip(e) : ''}<span class="dim small">Scene ${esc(String(sc.number || ''))} · ${esc(day(sc.createdAt))}</span></div>
        ${editing ? `<div class="small timeline-scene-desc-edit">${nameInput('scene', sc.id, desc, 'scene description')}</div>` : desc && desc !== ename ? `<div class="dim small timeline-scene-desc">${esc(desc)}</div>` : ''}
        ${e ? placeHtml(e.id) : ''}
        ${steps.length ? `<div class="timeline-scene-steps">${steps.join('')}</div>` : ''}
        ${add.picker}
      </li>`;
    };
    const looseRow = (e) => `<li class="timeline-node timeline-encounter${done(e)}${dim(e.status === 'inactive')}">
        ${dot(`enc:${e.id}`, encDot(e, '◆'))}
        <a href="#" class="timeline-label" data-open-entity="${esc(e.id)}" title="Open this Encounter">${esc(e.name || 'Unnamed encounter')}</a>
        <div class="timeline-step-meta">${e.status ? statusChip(e) : ''}<span class="dim small">in no scene</span>
          <button type="button" class="btn ghost sm" data-tl-encounter-scene="${esc(e.id)}" title="Make this Encounter a scene of its own">${uiIcon('plus')} Make it a scene</button></div>
      </li>`;
    const stageHtml = (st) => {
      const key = `stage:${t.id}:${st.stage.id}`;
      const ref = `${w.slot}::${t.id}::${st.stage.id}`;
      const rows = st.scenes.map((x) => sceneRow(x, st.scenes)).join('') + st.loose.map(looseRow).join('');
      const add = `<li class="timeline-node timeline-add-scene"><button type="button" class="btn ghost sm" data-tl-new-scene="${esc(ref)}" title="Start a new scene in ${esc(st.stage.label)}">${uiIcon('plus')} New scene</button></li>`;
      return `<li class="timeline-group"${editing ? ` data-drop-stage="${esc(ref)}"` : ''}><div class="timeline-group-head">${toggle(key)} ${actIcon(key, uiIcon('bookmark'))} <b>${esc(st.stage.label)}</b></div>
        ${kids(key, `<ol class="campaign-timeline">${rows || '<li class="dim small">No scene yet: every stage has at least one.</li>'}${add}</ol>`)}</li>`;
    };
    return `<li class="timeline-group timeline-tale"><div class="timeline-group-head timeline-tale-head">${uiIcon('rotate-ccw')} ${head}</div>
      <ol class="timeline-groups">${view.stages.map(stageHtml).join('')}</ol></li>`;
  };
  if (mode === 'turns') {
    const tales = flows.map(taleHtml).filter(Boolean);
    if (!tales.length) {
      return `${filters}<p class="ws-placeholder">No Campaign Turns yet. Campaign Turn 1 starts as soon as you log a turn step (＋ Add to Journal), save an Encounter or start a scene, and each new Campaign Turn is a Tale of its own.</p>${next}`;
    }
    const turnsHelp = editing ? helpTip('Edit mode: rename a scene\'s Encounter or description in place; drag ⠿ to reorder a scene in its stage, or onto another stage when it holds no turn steps (move its steps to another scene first), and the scenes renumber; a move that puts turn steps out of order asks first; ✕ deletes. Changes are made to the records themselves.') : '';
    return `${filterRow(helpTip('Told in Tales, Stages and Scenes: each Campaign Turn is a Tale (pick one when there are several), the rulebook\'s stages hold its scenes, and each scene is one Encounter with the turn steps played in it.') + turnsHelp)}
    <ol class="timeline-groups">${tales.join('')}</ol>${next}`;
  }
  return `${filterRow(helpTip(`${parts.length ? `${parts.join(' · ')}, oldest first, told` : 'Told'} in Acts and Scenes.`) + editHelp)}
    <ol class="timeline-groups">${groups.map(groupHtml).join('')}</ol>${next}`;
}

// "What happens next…" after the Timeline's last entry (domain/nextBeat.js):
// where the story is now, what the current Encounter still needs, and the
// ways the story can move on from here.
function nextBeatHtml(doc, ui) {
  const btn = `<button type="button" class="btn${ui.nextBeatOpen ? ' active' : ''}" data-next-beat-toggle aria-expanded="${!!ui.nextBeatOpen}">${uiIcon('chevron-right')} What happens next…</button>`;
  if (!ui.nextBeatOpen) return `<div class="next-beat">${btn}</div>`;
  const view = nextBeatOptions(doc);
  const levels = STORY_LOOP_LEVELS.map(([name, what]) => `${name}: ${what}.`).join(' ');
  const encId = doc.context && doc.context.encounter && doc.context.encounter.id;
  const enc = encId ? getEntity(doc, encId) : null;
  const missing = enc ? encounterReadiness(doc, enc.id).filter((r) => !r.ok) : [];
  const needs = missing.length
    ? `<p class="small next-beat-needs">${uiIcon('triangle-alert')} “${esc(enc.name || 'This Encounter')}” still needs: ${esc(missing.map((r) => r.need).join(', '))}. <button type="button" class="btn ghost sm" data-next-beat-composer>Fill it in</button></p>`
    : '';
  const opts = view.options.map((o) => `
      <button type="button" class="next-beat-option${o.recommended ? ' recommended' : ''}" data-next-beat="${esc(o.id)}">
        <span class="next-beat-label">${esc(o.label)}${o.recommended ? ' <span class="chip sm">suggested</span>' : ''}</span>
        ${o.detail ? `<span class="dim small">${esc(o.detail)}</span>` : ''}
      </button>`).join('');
  return `<div class="next-beat">${btn}
    <div class="next-beat-panel">
      <p class="small"><b>Now:</b> ${esc(view.where)}${view.style ? ` <span class="dim">(${esc(view.style)})</span>` : ''} ${helpTip(`How play fits together, biggest first. ${levels} Any level can be skipped.`)}</p>
      ${needs}
      <div class="next-beat-options">${opts}</div>
    </div>
  </div>`;
}

// --- Trade: Merchant Rules Lens (ADR 0003/0004) -----------------------------
// A market view per selected Location, the party's shared cargo manifest,
// and a Contracts board — contracts ARE Threads (domain/trade.js's
// listContracts filters campaign.threads by kind: 'contract'), so their
// clock/status/priority controls below are the exact same data-thread-*
// attributes the WHY workspace's own Threads block already wires up in
// shell.js — no new click handlers needed for those.
function marketTable(location) {
  const market = getMarket(location);
  const rows = COMMODITIES.map((c) => {
    const m = market[c.id];
    const price = priceAt(location, c.id);
    return `<tr>
      <td>${esc(c.label)}</td>
      <td>${numStepper(`<input type="number" min="0" max="100" class="trade-dial-input" data-trade-dial="${esc(location.id)}::${c.id}::supply" value="${m.supply}">`)}</td>
      <td>${numStepper(`<input type="number" min="0" max="100" class="trade-dial-input" data-trade-dial="${esc(location.id)}::${c.id}::demand" value="${m.demand}">`)}</td>
      <td class="trade-price">${price}</td>
      <td class="trade-buy-sell">
        ${numStepper(`<input type="number" min="1" value="1" class="trade-qty-input" data-trade-qty="${c.id}">`)}
        <button class="chip sm" data-trade-buy="${esc(location.id)}::${c.id}">Buy</button>
        <button class="chip sm" data-trade-sell="${esc(location.id)}::${c.id}">Sell</button>
      </td>
    </tr>`;
  }).join('');
  return `<table class="trade-market-table">
    <thead><tr><th>Commodity</th><th>Supply</th><th>Demand</th><th>Price</th><th>Trade</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

// Inline "+ Contract" creation form (a text field, not a window.prompt()
// popup — same convention Party Trackers established) — patron/origin/
// destination are optional entity pickers (a contract can exist before a
// route is decided; domain/trade.js's estimatePayout falls back to a flat
// default when they're blank).
function contractAddForm(locations, npcs) {
  return `<div class="trade-contract-add-form">
    <input type="text" class="trade-contract-draft-name" data-trade-contract-draft-name placeholder="Contract name">
    <input type="text" class="trade-contract-draft-type" data-trade-contract-draft-type placeholder="Type (e.g. Courier)">
    <select data-trade-contract-draft-patron>
      <option value="">— Patron (NPC) —</option>
      ${npcs.map((n) => `<option value="${esc(n.id)}">${esc(n.name) || 'Unnamed'}</option>`).join('')}
    </select>
    <select data-trade-contract-draft-origin>
      <option value="">— Origin —</option>
      ${locations.map((l) => `<option value="${esc(l.id)}">${esc(l.name) || 'Unnamed'}</option>`).join('')}
    </select>
    <select data-trade-contract-draft-destination>
      <option value="">— Destination —</option>
      ${locations.map((l) => `<option value="${esc(l.id)}">${esc(l.name) || 'Unnamed'}</option>`).join('')}
    </select>
    ${numStepper(`<input type="number" min="0" class="trade-contract-draft-payout" data-trade-contract-draft-payout placeholder="Payout" value="50">`)}
    <button class="btn sm" data-trade-contract-create>Create</button>
    <button class="icon-btn" data-trade-contract-add-cancel title="Cancel">${uiIcon('x')}</button>
  </div>`;
}

// A contract's name toggles the row collapsed to just its name (default
// collapsed — a Contracts board can get long; UX batch, ui.expandedContracts,
// same ephemeral Set shape used throughout this session). Collapsed, only
// the name + payout show; everything else (route, clock, status/priority,
// the new description/conflict/opportunity flavor fields, actions) is
// behind the toggle.
function contractRow(doc, c, ui) {
  const open = (ui.expandedContracts || new Set()).has(c.id);
  const pips = Array.from({ length: c.segments }, (_, i) => `<span class="pip ${i < c.filled ? 'on' : ''}"></span>`).join('');
  const patron = c.patronId && getEntity(doc, c.patronId);
  const origin = c.originId && getEntity(doc, c.originId);
  const destination = c.destinationId && getEntity(doc, c.destinationId);
  return `<div class="trade-contract-row thread-status-${esc(c.status)} thread-priority-${esc(c.priority)} ${c.done ? 'done' : ''}">
    <div class="trade-contract-head">
      <button type="button" class="trade-contract-name" data-contract-toggle="${esc(c.id)}">${open ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${esc(c.name)}</button>
      ${c.type ? `<span class="chip sm">${esc(c.type)}</span>` : ''}
      <span class="trade-contract-payout">${uiIcon('coins')} ${c.payout}${c.payoutUnit ? ` ${esc(c.payoutUnit)}` : ''}</span>
    </div>
    ${open ? `
    <div class="trade-contract-route">
      ${patron ? `<button class="entity-chip" data-open-entity="${esc(patron.id)}" title="Patron">${patron.type === 'faction' ? `${uiIcon('flag')} ` : ''}${esc(patron.name) || 'Unnamed'}</button>` : '<span class="dim small">No patron set</span>'}
      <button type="button" class="icon-btn" data-entity-picker-open="contract-patron::${esc(c.id)}" title="${patron ? 'Change patron' : 'Choose a patron'} (NPC or Faction)" aria-label="${patron ? 'Change patron' : 'Choose a patron'}">${uiIcon('plus')}</button>
      ${origin || destination ? `<span class="dim small">${origin ? esc(origin.name) || 'Unnamed' : '?'} → ${destination ? esc(destination.name) || 'Unnamed' : '?'}</span>` : ''}
    </div>
    <label class="field-label sm">Description
      <textarea class="oracle-field-textarea" data-contract-field="${esc(c.id)}::description" rows="1" placeholder="What the job actually is…">${esc(c.description)}</textarea>
    </label>
    <label class="field-label sm">Conflict
      <textarea class="oracle-field-textarea" data-contract-field="${esc(c.id)}::conflict" rows="1" placeholder="What's working against the party…">${esc(c.conflict)}</textarea>
    </label>
    <label class="field-label sm">Opportunity
      <textarea class="oracle-field-textarea" data-contract-field="${esc(c.id)}::opportunity" rows="1" placeholder="What upside exists beyond the payout…">${esc(c.opportunity)}</textarea>
    </label>
    <div class="trade-contract-tracker-row">
      <span class="thread-clock" title="${c.filled}/${c.segments}">${pips}</span>
      <select class="thread-status-select" data-thread-status="${esc(c.id)}" title="Narrative lifecycle stage">
        ${THREAD_STATUSES.map((s) => `<option value="${s}" ${s === c.status ? 'selected' : ''}>${esc(THREAD_STATUS_LABELS[s])}</option>`).join('')}
      </select>
      <select class="thread-priority-select" data-thread-priority="${esc(c.id)}" title="Priority">
        ${THREAD_PRIORITIES.map((p) => `<option value="${p}" ${p === c.priority ? 'selected' : ''}>${p[0].toUpperCase()}${p.slice(1)}</option>`).join('')}
      </select>
      <span class="thread-actions">
        <button class="icon-btn" data-thread-adv="${esc(c.id)}" title="Advance">${uiIcon('plus')}</button>
        <button class="icon-btn" data-thread-back="${esc(c.id)}" title="Set back">－</button>
        <button class="icon-btn" data-thread-del="${esc(c.id)}" title="Remove">${uiIcon('x')}</button>
      </span>
    </div>
    ` : ''}
  </div>`;
}

// Cargo Manifest + Contracts (docs/adr/0003/0004) — extracted so both
// trade() and party() can render them identically (UX batch: "show Cargo
// Manifest and Contracts on Party too, for ease of access"). Both read
// party-wide data (listCargoManifest/listContracts aren't location-
// scoped), and every control inside (data-trade-buy, data-thread-*,
// data-trade-contract-*) is already read by attribute selector in
// shell.js, not container-scoped — rendering this markup a second time
// in a different drawer needs zero new handler code.
// `collapsible` (direct follow-up request, Party drawer only — "Make...
// Cargo Manifest and Contracts [collapsible]" alongside Party Roster/
// Trackers/Shared Assets) defaults false so trade()'s own call sites
// below are completely unaffected — the Trade drawer never asked to
// collapse these, only Party did, and both drawers share this exact
// markup (see the comment above trade()'s own calls).
function cargoManifestSection(doc, ui, { collapsible = false } = {}) {
  const manifest = listCargoManifest(doc);
  const collapsed = collapsible && isPartySectionCollapsed(ui, 'cargoManifest', true);
  const header = collapsible
    ? partySectionHeaderHtml('cargoManifest', 'Cargo Manifest', collapsed)
    : '<div class="statblock-head" style="margin-top: var(--sp-4);"><h4>Cargo Manifest</h4></div>';
  if (collapsed) return header;
  return `${header}
    <div class="trade-manifest-list">
      ${manifest.length ? manifest.map((row) => {
        const c = findCommodity(row.commodityId);
        return `<div class="trade-manifest-row"><span>${esc(c ? c.label : row.commodityId)}</span><b>${row.qty}</b></div>`;
      }).join('') : '<p class="ws-placeholder">No cargo yet — buy something from a Location\'s market on the Trade drawer.</p>'}
    </div>`;
}

// Direct follow-up request: "change 'Contracts' to 'Quests' on the Party
// panel for 'Fantasy (generic)' genre" — genre-aware, same "data label
// swap keyed by genrePack" posture as entityTypeLabel/bestiaryTerm, not a
// second parallel concept (Threads' own `kind: 'contract'` data shape is
// completely unchanged, only this display label). Scoped to the Party
// panel specifically, per the request's own wording — the Trade drawer's
// own Contracts section (this same function) always
// reads "Contracts" regardless of genre, since Trade's Merchant framing
// (buy/sell markets, supply/demand) doesn't shift the same way.
function contractsLabel(genrePackId) {
  return genrePackId === 'fantasy' ? 'Quests' : 'Contracts';
}

// The Party panel's Quests tab (direct request, 2026-12-25: moved there
// from the Navigator) and trade()'s own call site below share it — same function,
// same markup, same already-generic (not container-scoped) data-trade-*/
// data-thread-* handlers, just one more caller.
export function contractsSection(doc, ui, { label = 'Contracts' } = {}) {
  const locations = listEntities(doc, ['location']);
  const npcs = listEntities(doc, ['npc']);
  const contracts = listContracts(doc);
  const headerActions = `<div class="trade-contract-head-actions">
        <button class="chip" data-trade-generate-contract title="Generate a new one, with its description, conflict and opportunity seeded from the current scene">${uiIcon('dices')} Generate</button>
        ${ui.tradeContractAddOpen ? '' : `<button class="chip" data-trade-contract-add-toggle>${uiIcon('plus')} ${esc(label.replace(/s$/, ''))}</button>`}
      </div>`;
  const header = `<div class="statblock-head" style="margin-top: var(--sp-4);">
      <h4>${esc(label)}</h4>
      ${headerActions}
    </div>`;
  return `${header}
    ${ui.tradeContractAddOpen ? contractAddForm(locations, npcs) : ''}
    <div class="trade-contract-list">
      ${contracts.length ? contracts.map((c) => contractRow(doc, c, ui)).join('') : `<p class="ws-placeholder">No ${esc(label.toLowerCase())} yet — generate one, or add one manually.</p>`}
    </div>`;
}

function trade(doc, ui = {}) {
  const allLocations = listEntities(doc, ['location']);
  // Location tag filter (UX batch) — narrows the Location <select>
  // below, same idea as the Cast drawer's own tag filter chips, just a
  // single-select dropdown here since Trade only needs to pick ONE
  // Location at a time (no cumulative multi-tag filter needed).
  const tagVocab = listTagVocabulary(doc, 'location');
  const tagFilter = tagVocab.includes(ui.tradeLocationTagFilter) ? ui.tradeLocationTagFilter : '';
  const locations = tagFilter ? allLocations.filter((l) => (l.tags || []).includes(tagFilter)) : allLocations;
  const selectedId = ui.tradeLocationId && locations.some((l) => l.id === ui.tradeLocationId) ? ui.tradeLocationId : '';
  const selectedLocation = selectedId ? getEntity(doc, selectedId) : null;

  return `
    <div class="statblock-head"><h4>Merchant — Market</h4></div>
    ${helpTip(`Supply/demand at each Location drive price — buying drains supply and raises the next price there, selling floods it and lowers it, so two Locations never agree.`)}
    ${tagVocab.length ? `<label class="field-label">Filter by tag
      <select data-trade-location-tag-filter>
        <option value="">— all tags —</option>
        ${tagVocab.map((t) => `<option value="${esc(t)}" ${t === tagFilter ? 'selected' : ''}>#${esc(t)}</option>`).join('')}
      </select>
    </label>` : ''}
    <label class="field-label">Location
      <select data-trade-location>
        <option value="">— choose a Location —</option>
        ${locations.map((l) => `<option value="${esc(l.id)}" ${l.id === selectedId ? 'selected' : ''}>${esc(l.name) || 'Unnamed'}</option>`).join('')}
      </select>
    </label>
    ${selectedLocation ? marketTable(selectedLocation)
      : (locations.length ? '<p class="ws-placeholder">Pick a Location to see its market.</p>' : '<p class="ws-placeholder">No Locations match that tag.</p>')}
    ${cargoManifestSection(doc)}
    ${contractsSection(doc, ui)}`;
}

// --- Guide: a tree of freeform reference documents (docs/adr/0017) --------
// The active doc's title + editor render above the tree, same "one thing
// open at a time, pick from the list to switch" shape Entity Detail/Cast
// already use — the tree itself (below) is just for organizing/navigating,
// not a second place to edit text.
function guide(doc, ui = {}) {
  const active = getActiveGuideDoc(doc);
  const tree = buildGuideTree(doc);
  const renameOpen = ui.guideRenameOpen || new Set();
  const activeRenaming = renameOpen.has(active.id);
  const titleEl = activeRenaming
    ? `<input class="doc-rename-input" data-guide-rename-input="${esc(active.id)}" value="${esc(active.title)}" autofocus>`
    : `<input class="guide-title-input" data-guide-title-input value="${esc(active.title)}" placeholder="Untitled">`;
  return `
    ${helpBody('guide-intro', 'A table of contents for the campaign — <code>@Name</code> links an entity, <code>@[Doc Name]</code> references a document (<code>@[Doc Name#12]</code> or <code>@[Doc Name p.12]</code> jumps to a page). Click a mention to open it; arrow-key the cursor into it to edit its label. Saves automatically. To reorganize the tree, turn on Move documents beside Guide Documents, then drag a document onto another to put it above that one (hold for 2 seconds to put it inside).', ui)}
    ${guideActiveDocHtml(doc, ui, active, titleEl)}
    ${mechanicsIndexList(doc)}
    <div class="guide-tree-section">
      <div class="guide-tree-head">
        <h4>Guide Documents</h4>
        <button class="chip" data-guide-add-root title="Add a new top-level Guide document">${uiIcon('plus')} Root doc</button>
        <button type="button" class="icon-btn guide-reorder-toggle ${ui.guideReorderMode ? 'active' : ''}" data-guide-reorder-toggle aria-pressed="${!!ui.guideReorderMode}" title="${ui.guideReorderMode ? 'Done moving documents' : 'Move documents: drop one onto another to put it above that one; hold over it for 2 seconds to put it inside'}" aria-label="Move documents">${uiIcon('move-vertical')}</button>
      </div>
      ${ui.guideReorderMode ? `
      ${helpTip(`Drag a document onto another to put it just above it. Hold it there for 2 seconds to put it inside instead.`)}
      <div class="guide-tree-drop-root" data-drop-guide-node="__root__" title="Drag a document here to make it top-level">${uiIcon('file-text')} Top level</div>` : ''}
      <div class="guide-tree ${ui.guideReorderMode ? 'reordering' : ''}">${tree.map((node) => guideTreeRow(node, ui, active.id, 0)).join('')}</div>
    </div>`;
}

// The active document: its title row carries, at the right, collapse and
// close for its text box, then the text editor's toolbar arrow. It starts
// collapsed each time the Guide opens (ui.guideDocView, shell.js), so the
// document list is easy to reach on a phone; choosing a document opens it.
function guideActiveDocHtml(doc, ui, active, titleEl) {
  const view = ui.guideDocView || 'collapsed';
  if (view === 'closed') return '';
  const open = view === 'open';
  const tbKey = `guide:${active.id}`;
  const controls = `<span class="guide-doc-controls">
      <button type="button" class="icon-btn" data-guide-doc-collapse aria-expanded="${open}" title="${open ? 'Collapse the text' : 'Show the text'}" aria-label="${open ? 'Collapse the text' : 'Show the text'}">${open ? uiIcon('chevron-up') : uiIcon('chevron-down')}</button>
      <button type="button" class="icon-btn" data-guide-doc-close title="Close this document (choose one below to open it again)" aria-label="Close this document">${uiIcon('x')}</button>
    </span>`;
  const head = `<div class="guide-doc-head">${titleEl}${controls}${open ? richToolbarToggleHTML(tbKey, toolbarCollapsed(doc, ui, tbKey)) : ''}</div>`;
  if (!open) return head;
  return `${head}
    <div class="rich-field">${richToolbarHTML(tbKey, toolbarCollapsed(doc, ui, tbKey), { includeToggle: false })}<div class="mention-editor guide-editor${plainText(active.text).length > 140 ? ' is-long' : ''}" contenteditable="true" data-guide-input data-guide-active="${esc(active.id)}" data-placeholder="Colony Builder — see @[5PFH Planetfall p.12] for the turn sheet.&#10;Meet @Captain Reyes in Docking Bay 3.">${buildMentionEditorHTML(doc, active.text)}</div></div>`;
}

function guideTreeRow(node, ui, activeId, depth) {
  const expandedSet = ui.expandedGuideNodes || new Set();
  const renameOpen = ui.guideRenameOpen || new Set();
  const expanded = expandedSet.has(node.id);
  const renaming = renameOpen.has(node.id);
  const hasChildren = node.children.length > 0;
  const titleEl = renaming
    ? `<input class="doc-rename-input" data-guide-rename-input="${esc(node.id)}" value="${esc(node.title)}" autofocus>`
    : `<button type="button" class="guide-node-title ${node.id === activeId ? 'sel' : ''}" data-guide-node-select="${esc(node.id)}">${esc(node.title)}</button>`;
  const row = `
    <div class="guide-tree-row" style="padding-left: ${depth * 1.1}rem" ${ui.guideReorderMode ? `draggable="true" data-drag-guide-node="${esc(node.id)}" data-drop-guide-node="${esc(node.id)}"` : ''}>
      ${ui.guideReorderMode ? '<span class="entity-drag-handle" aria-hidden="true">⠿</span>' : ''}
      ${hasChildren ? `<button type="button" class="guide-node-caret" data-guide-node-toggle="${esc(node.id)}">${expanded ? uiIcon('chevron-down') : uiIcon('chevron-right')}</button>` : '<span class="guide-node-caret-spacer"></span>'}
      ${titleEl}
      <span class="guide-node-actions">
        <button class="icon-btn" data-guide-node-rename="${esc(node.id)}" title="${renaming ? 'Save' : 'Rename'}" aria-label="Rename">${renaming ? uiIcon('save') : uiIcon('pencil')}</button>
        <button class="icon-btn" data-guide-node-add-child="${esc(node.id)}" title="Add a child document" aria-label="Add child">${uiIcon('plus')}</button>
        <button class="icon-btn" data-guide-node-delete="${esc(node.id)}" title="Delete" aria-label="Delete">${uiIcon('trash-2')}</button>
      </span>
    </div>`;
  const childRows = (hasChildren && expanded) ? node.children.map((c) => guideTreeRow(c, ui, activeId, depth + 1)).join('') : '';
  return row + childRows;
}

// Game Mechanics Index (docs/adr/0014-mechanics-index-pdfjs.md) — the
// results of Settings' "🔄 Refresh Mechanics Index" PDF.js scan, as
// clickable page-anchored links reusing the SAME document-viewer tab
// mechanism a Guide/Journal @[Doc Name#12] mention already opens (ref:<file>
// + a page number) rather than a raw <a href> new-tab link, so a term click
// opens inline like every other document reference in this app.
function mechanicsIndexList(doc) {
  const entries = getMechanicsIndex(doc);
  if (!entries.length) return '';
  const rows = entries.map((e) => `
    <li><a href="#" class="doc-card-title-link" data-doc-open="ref:${esc(e.docFile)}" data-doc-open-page="${e.page}"><b>${esc(e.term)}</b> — ${esc(e.docTitle)} p.${e.page}</a></li>`).join('');
  return `
    <div class="guide-mechanics-index">
      <h4>Game Mechanics Index</h4>
      <ul class="build-notes">${rows}</ul>
    </div>`;
}

// Fixed layout coordinate space (matches computeLayout's default) — a large
// campaign's graph can have far more links than fit legibly at 1:1, so the
// SVG's viewBox (not these dimensions) is what actually zooms/pans; see
// shell.js's GRAPH_W/GRAPH_H (kept in sync with these two numbers), onWheel,
// onGraphMouseDown/Move/Up, and the data-graph-zoom buttons below.
// The lens switch (F7, U6): every linked entity, or factions with their
// faces and turf. Shown once the campaign has a faction.
function graphLensBar(doc, lens) {
  if (!listMovingFactions(doc).length) return '';
  const b = (id, label) => `<button type="button" class="chip sm${lens === id ? ' active' : ''}" data-graph-lens="${id}" aria-pressed="${lens === id}">${label}</button>`;
  return `<div class="graph-lens" role="group" aria-label="Graph lens">${b('all', 'Everything')}${b('factions', `${uiIcon('flag')} Factions`)}</div>`;
}

/** A node's name, below it or above (graph.js's labelsAbove). Near an
 *  edge it reads inward, so it is never cut off. */
function graphLabel(p, r, text, up) {
  const side = p.x < 110 ? ' at-start' : p.x > 490 ? ' at-end' : '';
  const x = side === ' at-start' ? p.x - r : side ? p.x + r : p.x;
  return `<text x="${x.toFixed(1)}" y="${(up ? p.y - r : p.y + r).toFixed(1)}" dy="${up ? '-0.35em' : '1.1em'}" class="graph-node-label${side}">${esc(text)}</text>`;
}

function factionLensSvgParts(doc, g, pos) {
  const above = labelsAbove(g.nodes, pos);
  const edges = g.edges.map((e) => {
    const a = pos.get(e.a); const b = pos.get(e.b);
    if (!a || !b) return '';
    const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
    const s = e.kind === 'hostile' || e.kind === 'friendly' || e.kind === 'neutral' ? stanceLabel(e.stance) : null;
    const text = s ? `${s.glyph} ${e.stance > 0 ? '+' : ''}${e.stance}` : e.kind === 'turf' ? e.label : '';
    return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="graph-edge fx-lens-${esc(e.kind)}" style="stroke-width:${1 + e.weight}"/>
      ${text ? `<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" class="graph-edge-label">${esc(text)}</text>` : ''}`;
  }).join('');
  const nodes = g.nodes.map((n) => {
    const p = pos.get(n.id); if (!p) return '';
    const fallen = n.lifeStatus && n.lifeStatus !== 'active';
    const shape = n.role === 'faction'
      ? `<rect x="${(p.x - 11).toFixed(1)}" y="${(p.y - 11).toFixed(1)}" width="22" height="22" class="node-${esc(n.type)}"/>`
      : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="8" class="node-${esc(n.type)}"/>`;
    return `<g class="graph-node${fallen ? ' graph-node-dim' : ''}" data-graph-node="${esc(n.id)}" tabindex="0">
      <title>${esc(n.name)} · ${esc(n.role === 'faction' ? 'Faction' : n.role === 'face' ? 'a face' : 'turf')}${fallen ? ` · ${esc(n.lifeStatus)}` : ''}</title>
      ${shape}${graphLabel(p, 11, `${fallen ? '✝ ' : ''}${clip(n.name, 24)}`, above.has(n.id))}</g>`;
  }).join('');
  return { edges, nodes };
}

function factionHealthHtml(doc) {
  const issues = factionHealthCheck(doc);
  if (!issues.length) return `<div class="graph-health"><b>Health check</b> <span class="dim small">${uiIcon('check')} Every faction has a tie, a face, a place and a plan.</span></div>`;
  return `<div class="graph-health"><b>Health check</b> <span class="dim small">(${issues.length})</span>
    ${issues.map((i) => `<div class="fx-row small">${uiIcon('triangle-alert')} ${esc(i.text)} <button type="button" class="btn ghost sm" data-graph-fix="${esc(i.fix.action)}::${esc(i.fix.id)}">${esc(i.fix.label)}</button></div>`).join('')}</div>`;
}

function graph(doc, ui = {}) {
  const lens = ui.graphLens === 'factions' && listMovingFactions(doc).length ? 'factions' : 'all';
  // Direct follow-up request: "do not display any entities unless they
  // have an existing relationship" — buildGraph's own `degree` (a node's
  // relationship count) is already exactly what's needed; filtered here,
  // before computeLayout, so an isolated entity never enters the
  // force-directed layout at all (not just hidden after the fact). The
  // Factions lens keeps every faction, linked or not: an isolated one is
  // exactly what its health check is for.
  const gRaw = lens === 'factions' ? factionLensGraph(doc) : buildGraph(doc);
  // The active scene's Encounter (ui.graphSceneId) stays in even with no
  // links yet: the Graph opens on it (shell.js's startGraphOnScene).
  const g = lens === 'factions' ? gRaw : relationshipGraph(doc, ui.graphSceneId);
  if (!g.nodes.length) {
    return `${graphLensBar(doc, lens)}<p class="empty-state">No entities with a relationship yet. Link two entities (drag one onto another, or use "Find entity to link" in the Entity Editor) and they'll appear here as a graph.</p>`;
  }
  if (lens === 'factions') {
    const W = 600, H = 520;
    const pos = computeLayout(g, { width: W, height: H });
    const view = ui.graphView || { scale: 1, x: 0, y: 0 };
    const viewBox = `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${(W / view.scale).toFixed(1)} ${(H / view.scale).toFixed(1)}`;
    const parts = factionLensSvgParts(doc, g, pos);
    return `
      ${graphLensBar(doc, lens)}
      ${helpTip(`Factions are squares, faces and places circles. A line between factions shows the colder of their two stances (glyph and number); a thicker line is more strongly felt. Click a node to open it.`)}
      <div class="graph-toolbar">
        <button class="icon-btn" data-graph-zoom="in" title="Zoom in">${uiIcon('plus')}</button>
        <button class="icon-btn" data-graph-zoom="out" title="Zoom out">${uiIcon('minus')}</button>
        <button class="icon-btn" data-graph-zoom="reset" title="Reset zoom/pan">${uiIcon('rotate-ccw')}</button>
      </div>
      <div class="graph-frame"><svg class="graph-svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Factions graph: factions, their faces and their turf">
        <g class="graph-edges">${parts.edges}</g>
        <g class="graph-nodes">${parts.nodes}</g>
      </svg></div>
      ${factionHealthHtml(doc)}`;
  }
  const W = 600, H = 520;
  // The legend's type filter (ui.graphTypes): only those types are drawn;
  // a link that ran through a hidden entity shows as a dotted line.
  const all = g;
  const typed = graphOfTypes(all, ui.graphTypes);
  const shownGraph = { nodes: typed.nodes, edges: [...typed.edges, ...typed.implied] };
  const pos = computeLayout(shownGraph, { width: W, height: H });
  // The selected node: the active scene's Encounter when the Graph opens,
  // then the last node clicked (ui.graphSelectedId); else the open record.
  const active = ui.graphSelectedId || (doc.entities && doc.entities.activeId);
  const view = ui.graphView || { scale: 1, x: 0, y: 0 };
  const viewBox = `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${(W / view.scale).toFixed(1)} ${(H / view.scale).toFixed(1)}`;

  const implied = typed.implied.map((e) => {
    const a = pos.get(e.a), b = pos.get(e.b);
    if (!a || !b) return '';
    return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="graph-edge graph-edge-implied"><title>Linked through entities not shown</title></line>`;
  }).join('');
  const edges = typed.edges.map((e) => {
    const a = pos.get(e.a), b = pos.get(e.b);
    if (!a || !b) return '';
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="graph-edge"/>
      ${e.label ? `<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" class="graph-edge-label">${esc(e.label)}</text>` : ''}`;
  }).join('');

  // Graph filter ("USER CHANGES" QoL batch): highlights/dims rather than
  // removes matching nodes — a node's position depends on the WHOLE graph
  // (buildGraph/computeLayout, a force-directed layout), so hiding nodes
  // would reshuffle everything else on every keystroke; dimming leaves the
  // layout stable while still making a searched-for entity easy to spot in
  // a cluster.
  const filter = (ui.graphFilter || '').trim().toLowerCase();
  const above = labelsAbove(typed.nodes, pos);
  const nodes = typed.nodes.map((n) => {
    const p = pos.get(n.id); if (!p) return '';
    const r = 7 + Math.min(6, n.degree);
    const matches = filter ? n.name.toLowerCase().includes(filter) : null;
    const stateClass = matches === null ? '' : matches ? ' graph-node-match' : ' graph-node-dim';
    return `<g class="graph-node ${active === n.id ? 'sel' : ''}${stateClass}" data-graph-node="${esc(n.id)}" tabindex="0">
      <title>${esc(n.name)} · ${entityTypeLabel(n.type, doc.settings.genrePack)} · ${n.degree} link${n.degree === 1 ? '' : 's'}</title>
      ${n.type === 'faction'
        ? `<rect x="${(p.x - r).toFixed(1)}" y="${(p.y - r).toFixed(1)}" width="${2 * r}" height="${2 * r}" class="node-faction"/>`
        : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" class="node-${esc(n.type)}"/>`}
      ${graphLabel(p, r, clip(n.name, 24), above.has(n.id))}
    </g>`;
  }).join('');

  // Each legend entry filters the Graph to that type (again to show all).
  const present = new Set(all.nodes.map((n) => n.type));
  const picked = new Set(ui.graphTypes || []);
  const legend = ENTITY_TYPES.filter((t) => present.has(t)).map((t) => {
    const on = picked.has(t);
    const label = entityTypeLabel(t, doc.settings.genrePack);
    return `<button type="button" class="graph-legend-item${on ? ' is-on' : ''}" data-graph-type="${esc(t)}" aria-pressed="${on}" title="${on ? 'Show every type again' : `Show only ${esc(label)}`}"><span class="dot node-${t}"></span>${esc(label)}</button>`;
  }).join('');

  return `
    ${graphLensBar(doc, lens)}
    ${helpTip(`Click a node to open it.`)}
    <div class="graph-legend">${legend}</div>
    <div class="graph-toolbar">
      <button class="icon-btn" data-graph-zoom="in" title="Zoom in">${uiIcon('plus')}</button>
      <button class="icon-btn" data-graph-zoom="out" title="Zoom out">${uiIcon('minus')}</button>
      <button class="icon-btn" data-graph-zoom="reset" title="Reset zoom/pan">${uiIcon('rotate-ccw')}</button>
      <input class="drawer-search" data-graph-filter value="${esc(ui.graphFilter || '')}" placeholder="Find…" aria-label="Find in graph">
      ${helpToggle('graph-toolbar-tip')}
    </div>
    ${helpBody('graph-toolbar-tip', 'Scroll to zoom, drag to pan — useful once a campaign has a lot of links. Type a name above to highlight it in a busy cluster.', ui)}
    <div class="graph-frame"><svg class="graph-svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Relationship graph — scroll to zoom, drag to pan">
      <g class="graph-edges">${implied}${edges}</g>
      <g class="graph-nodes">${nodes}</g>
    </svg></div>`;
}

function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

export function formatBytes(n) {
  n = Number(n) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

// Tag editor is collapsed behind the 🏷 toggle by default (small-footprint
// ask) — chips render smaller than a regular chip (.doc-tag-chip) when it's
// open; see the sizing in cockpit.css rather than here. The input commits on
// its own (shell.js's onChange/onKeydown) — picking a suggestion from the
// datalist or typing a new tag and tabbing/Enter-ing away both add it, no
// separate "+" click needed (Settings' entity tag editor already worked this
// way; this brings docs in line with it).
function docTagEditor(d) {
  const chips = (d.tags || []).map((t) => `
    <span class="doc-tag-chip">#${esc(t)} <button class="icon-btn" data-doc-tag-remove="${esc(d.id)}::${esc(t)}" title="Remove tag">${uiIcon('x')}</button></span>`).join('');
  return `
    <div class="doc-card-tags">
      ${chips}
      <input class="doc-tag-input" data-doc-tag-input="${esc(d.id)}" list="doc-tag-list" placeholder="add tag… (Enter/Tab to commit)">
    </div>`;
}

// Same shape as docTagEditor but for a Reference Library entry (keyed by its
// DOCS_MANIFEST file path, not a document id) — addRefDocumentTag/
// removeRefDocumentTag in domain/documents.js are the read-only-manifest
// equivalent of addDocumentTag/removeDocumentTag.
function refTagEditor(r) {
  const chips = (r.tags || []).map((t) => `
    <span class="doc-tag-chip">#${esc(t)} <button class="icon-btn" data-ref-tag-remove="${esc(r.key)}::${esc(t)}" title="Remove tag">${uiIcon('x')}</button></span>`).join('');
  return `
    <div class="doc-card-tags">
      ${chips}
      <input class="doc-tag-input" data-ref-tag-input="${esc(r.key)}" list="doc-tag-list" placeholder="add tag… (Enter/Tab to commit)">
    </div>`;
}

// Each entry's name is a link that opens the in-app viewer (PDFs) instead
// of a separate "Open" button; file size/type is dropped from the display
// (kept only as a tooltip) — both per PROGRESS.md's design ask. Renaming
// only ever touches the display title (data-doc-rename), never the
// underlying file/content. The tag icon sits left of the rename pencil and
// toggles docTagEditor/refTagEditor open/closed (ui.docTagEditorOpen, a Set
// of doc ids / ref keys — ephemeral, not persisted) instead of always
// rendering the tag row, to keep each card's default footprint small.
// Direct follow-up request: "Allow sort and filter option on the doc
// library. Default the sort to ASC alphabetical." — applied per-list
// (Notes, uploaded files, Reference Library each sort independently,
// same section order as before) rather than merging the uploaded-files/
// Reference-Library sections into one interleaved list, since they
// already render via two differently-shaped row templates (lib:/ref:
// prefixes, different rename/delete semantics). A ref doc has no
// createdAt at all (a static catalog entry, not a per-campaign record),
// so a 'date-*' sort leaves it in title order via the tie-break below —
// never undefined-vs-undefined arbitrary order.
function sortDocEntries(list, sortKey) {
  const sorted = list.slice();
  const byTitle = (a, b) => String(a.title || '').localeCompare(String(b.title || ''));
  if (sortKey === 'title-desc') sorted.sort((a, b) => byTitle(b, a));
  else if (sortKey === 'date-newest') sorted.sort((a, b) => (a.createdAt && b.createdAt ? b.createdAt.localeCompare(a.createdAt) : 0) || byTitle(a, b));
  else if (sortKey === 'date-oldest') sorted.sort((a, b) => (a.createdAt && b.createdAt ? a.createdAt.localeCompare(b.createdAt) : 0) || byTitle(a, b));
  else sorted.sort(byTitle); // 'title-asc', and the default for an unrecognized value
  return sorted;
}
// Sort lives behind one icon button (data-doc-sort-menu-toggle) opening this
// list (data-doc-sort-pick); the button's face shows the current order. There
// is no "Show" filter: nothing in the app creates Docs notes any more (only
// Import File(s) adds entries), so every record always shows — any notes left
// over from older campaigns still render in their own Notes section.
const DOC_SORT_OPTIONS = [
  { value: 'title-asc', label: 'Title (A → Z)', icon: 'A↓' },
  { value: 'title-desc', label: 'Title (Z → A)', icon: 'Z↓' },
  { value: 'date-newest', label: 'Date Added (newest)', icon: `${uiIcon('clock')}${uiIcon('arrow-down')}` },
  { value: 'date-oldest', label: 'Date Added (oldest)', icon: `${uiIcon('clock')}${uiIcon('arrow-up')}` },
];
function docSortMenuHtml(sortKey, open) {
  const current = DOC_SORT_OPTIONS.find((o) => o.value === sortKey) || DOC_SORT_OPTIONS[0];
  const menu = open
    ? '<div class="hexcrawl-menu doc-sort-menu" role="menu">' + DOC_SORT_OPTIONS.map((o) => '<button type="button" role="menuitem" data-doc-sort-pick="' + o.value + '" class="' + (o.value === sortKey ? 'selected' : '') + '">' + o.icon + ' ' + esc(o.label) + '</button>').join('') + '</div>'
    : '';
  return '<div class="hexcrawl-menu-wrap doc-sort-wrap"><button type="button" class="hexcrawl-menu-btn" data-doc-sort-menu-toggle aria-haspopup="menu" aria-expanded="' + open + '" aria-label="Sort" title="Sort: ' + esc(current.label) + `">${uiIcon('arrow-up-down')}<span class="hexcrawl-menu-caret">` + current.icon + '</span></button>' + menu + '</div>';
}

function documents(doc, ui = {}) {
  const search = ui.docFilter || '';
  const activeTags = ui.docTagFilters || new Set();
  const tagEditorOpen = ui.docTagEditorOpen || new Set();
  const renameOpen = ui.docRenameOpen || new Set();
  const tagListOpen = !!ui.docTagListOpen;
  const sortKey = ui.docSort || 'title-asc';
  const items = filterDocuments(doc, { search, tags: [...activeTags] });
  // An uploaded FILE (kind:'file', a real PDF) is an openable document same
  // as any bundled Reference Library one — it renders in that same section
  // now (direct follow-up request: "it should just be included in the
  // Reference Library and not a separate section"), not the top list. A
  // NOTE (kind:'note', free text with no underlying file) is categorically
  // different — nothing to "open," just an editable text block — and stays
  // in its own top section.
  const noteItems = sortDocEntries(items.filter((d) => d.kind !== 'file'), sortKey);
  const uploadedFileItems = items.filter((d) => d.kind === 'file');
  const mentions = listDocumentMentions(doc);
  const storedRefKeys = ui.refDocBlobKeys || new Set();
  const allTags = allDocumentTags(doc, storedRefKeys);
  // The Reference Library shares the same search box + tag-filter chips as
  // the notes list above it (one search, one set of filters, two lists) —
  // it was rendered unconditionally before, so typing in the search box
  // visibly filtered the top list but silently left every reference doc on
  // screen.
  const requiredTags = [...activeTags].map((t) => t.toLowerCase());
  const q = search.trim().toLowerCase();
  const refDocs = listCampaignReferenceDocuments(doc, storedRefKeys).filter((r) => {
    if (requiredTags.length && !requiredTags.every((t) => (r.tags || []).includes(t))) return false;
    if (!q) return true;
    return [r.title, ...(r.tags || [])].join(' ').toLowerCase().includes(q);
  });

  const rows = noteItems.map((d) => {
    // Direct follow-up request — the size badge is gone (was previously
    // shown next to an uploaded file's title, taken from its embedded
    // dataUrl); Settings' own storage-usage line (formatBytes(info.
    // campaignBytes) above) is still where overall quota pressure shows.
    const titleEl = renameOpen.has(d.id)
      ? `<input class="doc-rename-input" data-doc-rename-input="${esc(d.id)}" value="${esc(d.title)}" placeholder="Untitled document" autofocus>`
      : `<span class="doc-card-title-static" data-drag-document="lib:${esc(d.id)}" draggable="true" title="Drag into a note or context field to insert a @ pointer">${esc(d.title || 'Untitled document')}</span>`;
    return `
    <div class="doc-card">
      <div class="doc-card-head">
        <span class="doc-card-title-group">${titleEl}</span>
        <div class="doc-card-actions">
          ${richToolbarToggleHTML(`doc:${d.id}`, toolbarCollapsed(doc, ui, `doc:${d.id}`))}
          <button class="icon-btn" data-doc-tag-toggle="${esc(d.id)}" title="Tags">${uiIcon('tag')}</button>
          <button class="icon-btn" data-doc-rename="${esc(d.id)}" title="${renameOpen.has(d.id) ? 'Save' : 'Rename entry'}">${renameOpen.has(d.id) ? uiIcon('save') : uiIcon('pencil')}</button>
          <button class="icon-btn" data-doc-delete="${esc(d.id)}" title="Delete document">${uiIcon('x')}</button>
        </div>
      </div>
      <div class="rich-field">${richToolbarHTML(`doc:${d.id}`, toolbarCollapsed(doc, ui, `doc:${d.id}`), { includeToggle: false })}<div class="mention-editor doc-content-input" contenteditable="true" data-doc-content="${esc(d.id)}" data-placeholder="Store notes, references, or handout text here…">${buildMentionEditorHTML(doc, d.content)}</div></div>
      <div class="drawer-note-actions"><button class="btn sm" data-doc-save="${esc(d.id)}">Save</button></div>
      ${tagEditorOpen.has(d.id) ? docTagEditor(d) : ''}
    </div>`;
  }).join('');
  const mentionSummary = mentions.length ? `<p class="dim small">Mentioned in Journal or dashboard fields: ${mentions.map((m) => esc(m.name)).join(', ')}</p>` : '';

  // Uploads whose file was added on another device (roadmap 6.2). Unknown
  // until the blob-key listing has landed, so nothing is flagged before then.
  const missingDocs = ui.refDocBlobKeysLoaded ? missingDocuments(doc, storedRefKeys) : [];
  const missingIds = new Set(missingDocs.map((d) => d.id));
  const missingVisible = missingIds.size;
  // Each by name, one per line, in a group that opens and closes (direct request, 2026-12-25).
  const missingNames = missingDocs.map((d) => d.title || d.fileName || 'Untitled document')
    .sort((a, b) => String(a).localeCompare(String(b)));
  function uploadedFileRowHtml(d) {
    return `
    <div class="doc-card ref-doc-card${missingIds.has(d.id) ? ' doc-missing' : ''}">
      <div class="doc-card-head">
        ${renameOpen.has(d.id)
          ? `<input class="doc-rename-input" data-doc-rename-input="${esc(d.id)}" value="${esc(d.title)}" placeholder="Untitled document" autofocus>`
          : `<a href="#" class="doc-card-title-link" data-doc-open="lib:${esc(d.id)}" data-drag-document="lib:${esc(d.id)}" draggable="true" title="Open in viewer">${esc(d.title || d.fileName)}</a>`}
        <div class="doc-card-actions">
          ${missingIds.has(d.id) ? '<span class="doc-missing-badge" title="Not on this device: its file was added on another device. Open it to import the file here.">'+uiIcon('cloud-off')+'</span>' : ''}
          <button class="icon-btn" data-doc-tag-toggle="${esc(d.id)}" title="Tags">${uiIcon('tag')}</button>
          <button class="icon-btn" data-doc-rename="${esc(d.id)}" title="${renameOpen.has(d.id) ? 'Save' : 'Rename entry'}">${renameOpen.has(d.id) ? uiIcon('save') : uiIcon('pencil')}</button>
          <button class="icon-btn" data-doc-delete="${esc(d.id)}" title="Delete document">${uiIcon('x')}</button>
        </div>
      </div>
      ${tagEditorOpen.has(d.id) ? docTagEditor(d) : ''}
    </div>`;
  }

  // Direct follow-up request: "create a bulk export/import to transfer the
  // library records and docs themselves from one browser to another" — a
  // doc whose bytes are imported into this browser's own IndexedDB doc-
  // blob store (store.js) is portable regardless of what's on disk;
  // ui.refDocBlobKeys (populated async, shell.js's openDrawerTab) is what
  // that "☁ Imported" badge below reads.
  const blobKeys = ui.refDocBlobKeys || new Set();
  function refRowHtml(r) {
    return `
    <div class="doc-card ref-doc-card">
      <div class="doc-card-head">
        ${renameOpen.has(r.key)
          ? `<input class="doc-rename-input" data-ref-rename-input="${esc(r.key)}" value="${esc(r.title)}" placeholder="Untitled document" autofocus>`
          : `<a href="#" class="doc-card-title-link" data-doc-open="ref:${esc(r.key)}" data-drag-document="ref:${esc(r.key)}" draggable="true" title="${esc(r.ext.toUpperCase())} · ${formatBytes(r.sizeBytes)} — open in viewer, or drag into a note or context field to insert a @ pointer">${esc(r.title)}</a>`}
        <div class="doc-card-actions">
          ${blobKeys.has(r.key) ? '<span class="ref-doc-blob-badge" title="Imported into this browser — portable via Export Library, works even if the file isn\'t on disk here">' + uiIcon('cloud') + '</span>' : ''}
          <button class="icon-btn" data-doc-tag-toggle="${esc(r.key)}" title="Tags">${uiIcon('tag')}</button>
          <button class="icon-btn" data-ref-rename="${esc(r.key)}" title="${renameOpen.has(r.key) ? 'Save' : 'Rename entry'}">${renameOpen.has(r.key) ? uiIcon('save') : uiIcon('pencil')}</button>
          <button class="icon-btn" data-ref-delete="${esc(r.key)}" title="Remove from Reference Library">${uiIcon('x')}</button>
        </div>
      </div>
      ${tagEditorOpen.has(r.key) ? refTagEditor(r) : ''}
    </div>`;
  }
  // Direct bug report: sorting the Docs library used to sort uploaded My
  // Files and Reference Library entries SEPARATELY, then always render
  // every uploaded file before every ref doc regardless of sort — so a
  // newly-uploaded file (or any uploaded file) stayed pinned at the top
  // of the merged Reference Library section no matter what sort was
  // chosen. Both kinds already share one visual section (an earlier
  // direct follow-up request folded them together on purpose), so they
  // need one combined sort, not two independent ones stacked. Tagging
  // each with __kind here is just bookkeeping to pick the right row
  // template below — never part of the sort comparison itself.
  const mergedRefSection = sortDocEntries([
    ...uploadedFileItems.map((d) => ({ ...d, __kind: 'file' })),
    ...refDocs.map((r) => ({ ...r, __kind: 'ref' })),
  ], sortKey);
  const refSectionRows = mergedRefSection.map((d) => (d.__kind === 'file' ? uploadedFileRowHtml(d) : refRowHtml(d))).join('');

  return `
    <datalist id="doc-tag-list">${allTags.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
    <div class="drawer-note">
      ${helpBody('documents-intro', 'A note is free text stored here; an imported file (see "Import File(s)" below) joins the Reference Library, alongside the bundled rulebooks. Drag either into a note or context field to insert a @ pointer.', ui)}
    </div>
    <div class="doc-search-row">
      <input class="drawer-search" data-doc-filter value="${esc(search)}" placeholder="Search name or tag…">
      ${docSortMenuHtml(sortKey, !!ui.docSortMenuOpen)}
    </div>
    ${allTags.length ? `
    <button class="btn ghost sm" data-doc-tag-list-toggle>${tagListOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Tags (${allTags.length})</button>
    ${tagListOpen ? `<div class="doc-tag-filter-chips">
      ${allTags.map((t) => `<button class="chip sm ${activeTags.has(t) ? 'active' : ''}" data-doc-tag-filter="${esc(t)}">#${esc(t)}</button>`).join('')}
    </div>` : ''}` : ''}
    ${mentionSummary}
    ${noteItems.length ? `
    <div class="statblock-head"><h4>Notes</h4></div>
    <div class="doc-list">${rows}</div>` : ''}
    <div class="statblock-head" style="margin-top: var(--sp-4);"><h4>Reference Library</h4>${helpToggle('documents-reflib')}</div>
    ${missingVisible ? `<div class="drawer-note doc-missing-note">
      <button type="button" class="btn ghost sm doc-missing-toggle" data-doc-missing-list-toggle aria-expanded="${!!ui.docMissingListOpen}">${ui.docMissingListOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} ${uiIcon('cloud-off')} ${missingVisible} document${missingVisible === 1 ? ' isn’t' : 's aren’t'} on this device yet.</button>
      ${ui.docMissingListOpen ? `<ul class="doc-missing-list">${missingNames.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <label class="btn sm">Import files…<input type="file" multiple hidden data-doc-missing-import-all></label>
      <span class="dim small">Pick the same files; each fills in by its contents, whatever its name.</span>
    </div>` : ''}
    ${helpBody('documents-reflib', 'This campaign\'s sourcebooks: only those whose license you own (Settings → Licenses) and whose game system this campaign\'s profile designates (Module for Profile or Rules Constitution), plus anything you import yourself. "Import File(s)" reads real files off your device into this browser\'s own storage: a filename matching one of this campaign\'s sourcebooks joins the Reference Library so it opens even when assets/docs/ is empty on this machine; anything else, including a sourcebook this campaign doesn\'t list, becomes a new personal document (no size limit). Bulk "Export Library"/"Import Library" (a zip of every such doc, to carry to another browser) live in Settings → General → Data.', ui)}
    <div class="drawer-note ref-doc-transfer-row">
      <label class="btn ghost sm file-btn">${uiIcon('import')} Import File(s)<input type="file" data-ref-doc-import multiple hidden></label>
    </div>
    <div class="doc-list">${refSectionRows || '<p class="dim small">No sourcebooks loaded for this campaign\'s game systems yet.</p>'}</div>`;
}

// Gallery (Phase 11, docs/adr/0021-gallery.md): a tagged image collection,
// separate from Documents — search/tag-filter shape copied verbatim from
// Documents' own (data-doc-filter/data-doc-tag-list-toggle/data-doc-tag-
// filter above), just with a "gallery" prefix on each data attribute. A
// 'thumbnail'-kind image renders circular (the common TTRPG look asked
// for); a 'original'-kind image (only exists when its sibling thumbnail
// needed resizing) renders as a plain rectangular card, so both halves of
// a resized pair are visibly distinct without needing a text label.
// Images another device added whose bytes aren't here yet
// (design/adr/image-transfer.md). A link is fetched here automatically
// (shell.js's fetchLinkedImages); a picked file has to be picked again on
// this device, and is checked to be the same file before it's used.
// The Drive reconnect banner (WIKI-ROADMAP D1): shown where Drive work
// waits, when this device's access was removed or expired.
function driveBannerHtml(ui) {
  const d = ui.drive;
  if (!d || !d.view || !d.view.banner) return '';
  return `<div class="drive-banner" role="alert"><span>${esc(d.view.banner)}</span>
    <button type="button" class="btn sm" data-drive-connect ${d.busy ? 'disabled' : ''}>${d.busy === 'connecting' ? 'Connecting…' : 'Reconnect Google Drive'}</button></div>`;
}

function imagesAwaitingHtml(doc, ui) {
  const groups = imagesAwaitingSource(doc, hasLocalBlob);
  const loose = imagesMissingNoSource(doc, hasLocalBlob).length;
  if (!groups.length && !loose) return driveBannerHtml(ui);
  const files = groups.filter((g) => g.kind === 'file');
  const links = groups.filter((g) => g.kind === 'link');
  const drives = groups.filter((g) => g.kind === 'drive');
  const fetching = ui.linkFetchState || {};
  const d = ui.drive || {};
  const sizeNote = (src) => (src.size ? ` <span class="dim small">(${Math.max(1, Math.round(src.size / 1024))} KB)</span>` : '');
  const pickBtn = (g) => `<label class="btn ghost sm file-btn">Pick this file…<input type="file" accept="image/*" data-image-source-pick="${esc(g.id)}" hidden></label>`;
  const driveRow = (g) => {
    const st = fetching[g.id];
    const note = st === 'busy' ? 'fetching from Drive…' : st === 'failed' ? 'couldn’t fetch it: this Google account may not have access' : d.connected ? 'waiting' : 'on Google Drive';
    return `<li><span>${esc(g.source.name)}${sizeNote(g.source)}</span> <span class="dim small">${note}</span>
        ${st === 'failed' ? `<button type="button" class="btn ghost sm" data-image-link-retry="${esc(g.id)}">Try again</button>` : ''}
        ${g.source.key ? pickBtn(g) : ''}</li>`;
  };
  const driveIntro = !drives.length ? '' : d.connected
    ? '<p class="dim small">From your Google Drive: fetched here automatically.</p>'
    : d.ready && d.originOk
      ? `<p class="dim small">These are on Google Drive. Connect with the same Google account to fetch them. <button type="button" class="btn sm" data-drive-connect ${d.busy ? 'disabled' : ''}>${d.busy === 'connecting' ? 'Connecting…' : 'Connect Google Drive'}</button></p>`
      : `<p class="dim small">These are on Google Drive. ${d.originOk ? 'Set up Google Drive in Settings › General to fetch them,' : 'Open GMAtlas from its web address to fetch them from Drive,'} or pick each file by hand.</p>`;
  const row = (g) => g.kind === 'file'
    ? `<li><span>${esc(g.source.name)}${sizeNote(g.source)}</span>
        ${pickBtn(g)}</li>`
    : g.kind === 'drive' ? driveRow(g)
    : `<li><span>${esc(g.source.name || g.source.url)}</span> <span class="dim small">${fetching[g.id] === 'failed' ? 'shown from its link (it can’t be saved here)' : fetching[g.id] === 'busy' ? 'fetching…' : 'from a link'}</span>
        ${fetching[g.id] === 'failed' ? `<button type="button" class="btn ghost sm" data-image-link-retry="${esc(g.id)}">Try again</button>` : ''}</li>`;
  return `${driveBannerHtml(ui)}<div class="images-awaiting" role="status">
    <p><b>Images from your other devices</b>: ${groups.reduce((n, g) => n + g.ids.length, 0) + loose} aren’t on this device yet.</p>
    ${drives.length ? `${driveIntro}<ul class="images-awaiting-list">${drives.map(row).join('')}</ul>` : ''}
    ${files.length ? `<p class="dim small">Pick the same file here (from the same place it came from, such as Google Drive). Each is checked to be the same file.</p><ul class="images-awaiting-list">${files.map(row).join('')}</ul>` : ''}
    ${links.length ? `<ul class="images-awaiting-list">${links.map(row).join('')}</ul>` : ''}
    ${loose ? `<p class="dim small">${loose} more came without a source: use <b>Import Images</b> (Settings › General) with an images file from the other device.</p>` : ''}
  </div>`;
}

// The Gallery's two tabs: its own pictures, and the placeholder pictures
// (domain/placeholders.js) for the licenses in use here, grouped by book.
function galleryTabs(active) {
  const tab = (id, label) => `<button type="button" class="chip sm ${active === id ? 'active' : ''}" data-gallery-tab="${id}" aria-pressed="${active === id}">${label}</button>`;
  return `<div class="gallery-tabs" role="group" aria-label="Gallery">${tab('images', 'Images')}${tab('placeholders', 'Placeholders')}</div>`;
}

function galleryPlaceholders(doc, ui) {
  const q = String(ui.galleryFilter || '').trim().toLowerCase();
  const list = listPlaceholders(doc).filter((p) => !q || p.tags.join(' ').toLowerCase().includes(q) || p.label.toLowerCase().includes(q));
  const groups = groupPlaceholders(list);
  return `${galleryTabs('placeholders')}
    <div class="gallery-placeholder-head">
      <input class="drawer-search" data-gallery-filter value="${esc(ui.galleryFilter || '')}" placeholder="Search placeholders…">
      ${helpTip('A Location, NPC or Bestiary entry with no picture shows the one that fits it: its kind of place, its people (as a man or woman), or the monster. Each rulebook\'s peoples are here while its license is in use in this campaign.')}
    </div>
    ${groups.length ? groups.map((g) => `<div class="gallery-placeholder-group">
      <span class="field-label-static">${esc(g.source)}</span>
      <div class="gallery-grid">${g.items.map((p) => `<div class="gallery-card gallery-placeholder-card" title="${esc(p.label)}">
        <span class="gallery-thumb-circle gallery-thumb-circle-empty">${placeholderArt(doc, p)}</span>
        <div class="gallery-card-meta">
          <span class="small">${esc(p.label)}</span>
          <div class="tag-chips">${p.tags.slice(1).map((t) => `<span class="tag-chip tag-chip-locked">${esc(t)}</span>`).join('')}</div>
        </div>
      </div>`).join('')}</div>
    </div>`).join('') : '<p class="ws-placeholder">No placeholders match.</p>'}`;
}

function gallery(doc, ui = {}) {
  if (ui.galleryTab === 'placeholders') return galleryPlaceholders(doc, ui);
  const search = ui.galleryFilter || '';
  const activeTags = ui.galleryTagFilters || new Set();
  const tagListOpen = !!ui.galleryTagListOpen;
  const allTags = listGalleryTagVocabulary(doc);
  const images = listGalleryImages(doc, { search, tags: [...activeTags] });

  // Upload, direct from the Gallery itself (previously the only way in was
  // through an entity's own "+ Photo" — this is a real, owner-less upload,
  // entityId: null). A resize happens immediately on file selection
  // (ui.galleryUploadDraft holds the result, not the raw File — same
  // client-side canvas resize battlemap backgrounds/entity photos already
  // use), but the actual addGalleryImages commit waits for the GM to
  // confirm a friendly display name — an inline form, not a popup, per
  // this app's standing "no window.prompt() for data entry" rule.
  const draft = ui.galleryUploadDraft;
  const uploadForm = draft ? `
    <div class="gallery-upload-form">
      <img class="gallery-upload-preview" src="${esc(draft.thumbDataUrl)}" alt="Upload preview">
      <div class="gallery-upload-fields">
        <label class="field-label">Friendly name
          <input type="text" data-gallery-upload-name value="${esc(draft.name)}" placeholder="e.g. Captain Reyes">
        </label>
        <div class="entity-add-row">
          <button type="button" class="btn primary sm" data-gallery-upload-confirm>Add to Gallery</button>
          <button type="button" class="btn ghost sm" data-gallery-upload-cancel>Cancel</button>
        </div>
      </div>
    </div>` : `
    <div class="gallery-toolbar">
      <label class="icon-btn file-btn" title="Upload an image" aria-label="Upload an image">${uiIcon('image')}<input type="file" accept="image/*" hidden data-gallery-upload-select></label>
      <button type="button" class="icon-btn" data-gallery-link-add title="Add an image from a link (https, or a Google Drive share link); your other devices fetch the same link" aria-label="Add an image from a link">${uiIcon('link')}</button>
      ${ui.drive && ui.drive.originOk ? `<button type="button" class="icon-btn" data-drive-pick="" ${ui.drive.busy ? 'disabled' : ''} title="${ui.drive.busy === 'picking' ? 'Choosing…' : 'Choose images from your Google Drive; your other devices signed in to the same Google account fetch the same files'}" aria-label="Add images from Google Drive">${uiIcon('cloud')}</button>` : ''}
    </div>`;
  const awaitingHtml = imagesAwaitingHtml(doc, ui);

  const cards = images.map((img) => {
    const owner = img.entityId ? getEntity(doc, img.entityId) : null;
    const tagChips = (img.tags || []).map((t) => {
      const locked = img.lockedTag && t.toLowerCase() === img.lockedTag.toLowerCase();
      return `<span class="tag-chip ${locked ? 'tag-chip-locked' : ''}">${locked ? `${uiIcon('lock')} ` : ''}${esc(t)}${locked ? '' : `<button class="icon-btn" data-gallery-tag-remove="${esc(img.id)}::${esc(t)}" title="Remove tag" aria-label="Remove tag">${uiIcon('x')}</button>`}</span>`;
    }).join('');
    return `
    <div class="gallery-card">
      ${isGalleryVideo(img)
        ? `<video class="gallery-original-img" src="${esc(imageSrc(img))}" muted preload="metadata" aria-label="${esc(img.title || 'Gallery video')}"></video>`
        : `<img class="${img.kind === 'thumbnail' ? 'gallery-thumb-circle' : 'gallery-original-img'}" data-gallery-preview title="Double-click or double-tap to preview" src="${esc(imageSrc(img))}" alt="${esc(img.title || img.lockedTag || 'Gallery image')}">`}
      <div class="gallery-card-meta">
        <span class="dim small">${isGalleryVideo(img) ? 'Video' : img.kind === 'thumbnail' ? 'Thumbnail' : 'Original'}${owner ? ` · ${esc(owner.name || 'Unnamed')}` : ''}</span>
        <div class="tag-chips">${tagChips}</div>
      </div>
      <button class="icon-btn" data-gallery-delete="${esc(img.id)}" title="Delete image" aria-label="Delete image">${uiIcon('x')}</button>
    </div>`;
  }).join('');

  // Search, tags and the notes about images still loading sit in one group,
  // collapsed by default; its arrow is in the panel's title row (shell.js's
  // data-gallery-details-toggle).
  const details = !ui.galleryDetailsOpen ? '' : `<div class="gallery-details">
    ${awaitingHtml}
    <input class="drawer-search" data-gallery-filter value="${esc(search)}" placeholder="Search by title or tag…">
    ${allTags.length ? `
    <button class="btn ghost sm" data-gallery-tag-list-toggle>${tagListOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')} Tags (${allTags.length})</button>
    ${tagListOpen ? `<div class="doc-tag-filter-chips">
      ${allTags.map((t) => `<button class="chip sm ${activeTags.has(t) ? 'active' : ''}" data-gallery-tag-filter="${esc(t)}">#${esc(t)}</button>`).join('')}
    </div>` : ''}` : ''}
  </div>`;
  return `
    ${galleryTabs('images')}
    ${uploadForm}
    <datalist id="gallery-tag-list">${allTags.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
    ${details}
    <div class="gallery-grid">
      ${images.length ? cards : '<p class="ws-placeholder">No images yet — upload one above, or add a photo from any entity\'s inspector.</p>'}
    </div>`;
}

// Planetfall Grid Battlemap (Phase 11, docs/adr/0023-planetfall-grid-
// battlemap.md): named maps, each an optional Gallery-sourced background
// plus freeform-placed icons (annotations from the built-in set, or
// combatant tokens linking a real Cast entity — art from that entity's own
// Gallery thumbnail). Placement/repositioning is native HTML5 drag-and-drop
// (shell.js's existing entity-drag system, extended with a new MIME type
// for repositioning an already-placed icon) plus a click-to-arm-then-
// click-to-place path for the built-in icon palette — see shell.js's
// onClick/onDragStart/onDrop for the actual interaction wiring; this
// function only ever renders the current state.
function battlemap(doc, ui = {}) {
  const helpKey = 'battlemap-intro';
  const maps = listBattlemaps(doc);
  const active = getActiveBattlemap(doc);

  // Two collapsible groups (ui.collapsedActorGroups / data-actor-group-toggle,
  // expanded by default): "Maps" (which map + its name), then "Map
  // Objectives" (background, grid, icon palette) — whose header row also
  // carries the zoom controls, so the map stays workable while it's collapsed.
  const collapsedSet = ui.collapsedActorGroups || new Set();
  const mapsCollapsed = collapsedSet.has('battlemap:maps');
  const objectivesCollapsed = collapsedSet.has('battlemap:objectives');
  const groupToggle = (key, label, collapsed) => '<button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="' + key + '" aria-expanded="' + !collapsed + '">' + (collapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')) + ' ' + label + '</button>';
  const mapTabs = `
    <div class="battlemap-tabs">
      ${maps.map((m) => `<button type="button" class="btn ghost sm ${active && active.id === m.id ? 'active' : ''}" data-battlemap-select="${esc(m.id)}">${esc(m.name)}</button>`).join('')}
      <button type="button" class="chip sm" data-battlemap-add>${uiIcon('plus')} New Map</button>
    </div>`;
  const nameRow = active ? `
    <div class="battlemap-toolbar">
      <input class="battlemap-name-input" data-battlemap-rename="${esc(active.id)}" value="${esc(active.name)}" placeholder="Map name">
      <button type="button" class="icon-btn" data-battlemap-remove="${esc(active.id)}" title="Delete this map" aria-label="Delete map">${uiIcon('x')}</button>
    </div>` : '';
  const mapsBody = mapsCollapsed ? '' : mapTabs + nameRow + (active ? battlemapBuildingHtml(doc, active) : '');
  // No panel title (the drawer/card title already says Battlemap): "Maps"
  // and "Map Objectives" sit side by side as two collapsible columns of one
  // row; the help "?" rides on the Maps header.
  const mapsColumn = `
      <div class="battlemap-section">
        <div class="section-head-row battlemap-section-head">${groupToggle('battlemap:maps', 'Maps', mapsCollapsed)}${helpToggle(helpKey)}</div>
        ${mapsBody}
      </div>`;
  const help = helpBody(helpKey, 'Upload or pick a background image (or an MP4 video, which loops silently as an animated background), then place icons (hazards, doors, notes — from the palette in Map Objectives) or drag an entity onto the map to place a combatant token. Drag any placed icon to reposition it; click a token to open its entity, click an annotation to edit its note. On a wide screen, Widen map (next to the panel title) widens the map one Storyboard section at a time, up to all three, and ⊟ narrows it back one at a time.', ui);

  if (!active) return `<div class="battlemap-panel"><div class="battlemap-sections-row">${mapsColumn}</div>${help}<p class="ws-placeholder">No maps yet — create one to get started.</p></div>`;

  const bg = active.backgroundImageId ? getGalleryImage(doc, active.backgroundImageId) : null;
  // An MP4 background is an empty <video> placeholder here — shell.js's
  // syncBattlemapVideos() sets its src and keeps it playing across renders.
  const bgVideo = isGalleryVideo(bg);
  // The map shows the full, original file (direct request, 2026-12-07: no
  // part of an imported file may be cut). A big picture is stored as a small
  // copy for the Gallery plus the untouched original, paired by pairId; the
  // map draws the original whenever there is one.
  const bgFull = bg && !bgVideo && bg.pairId ? (getGalleryImage(doc, bg.pairId) || bg) : bg;
  // "From Gallery" opens a picker over the whole Gallery with a search box
  // and tag filters (direct request, 2026-12-07). Uploads made here are
  // still tagged "battlemap", so that tag makes a quick filter.
  const pickTags = ui.battlemapGalleryTags || new Set();
  const pickerOpen = !!ui.battlemapGalleryPickOpen;
  const pickable = pickerOpen ? listGalleryImages(doc, { search: ui.battlemapGallerySearch || '', tags: [...pickTags] }).filter((img) => img.kind !== 'original') : [];
  const pickTagChips = pickerOpen ? listGalleryTagVocabulary(doc).map((tg) => `<button type="button" class="chip sm ${pickTags.has(tg) ? 'active' : ''}" data-battlemap-gallery-tag="${esc(tg)}">#${esc(tg)}</button>`).join('') : '';
  const galleryPicker = !pickerOpen ? '' : `<div class="catalog-picker battlemap-gallery-picker">
      <div class="catalog-picker-head">
        <input class="drawer-search" data-battlemap-gallery-search="${esc(active.id)}" value="${esc(ui.battlemapGallerySearch || '')}" placeholder="Search the Gallery by title or tag…">
        <button type="button" class="icon-btn" data-battlemap-gallery-pick-close title="Close" aria-label="Close">${uiIcon('x')}</button>
      </div>
      ${pickTagChips ? `<div class="entity-tag-filter-row">${pickTagChips}</div>` : ''}
      <div class="battlemap-gallery-grid">
        ${pickable.length ? pickable.map((img) => `<button type="button" class="battlemap-gallery-item ${active.backgroundImageId === img.id ? 'sel' : ''}" data-battlemap-gallery-pick="${esc(active.id)}::${esc(img.id)}" title="Use ${esc(img.title || 'this image')} as the background">
          ${isGalleryVideo(img) ? `<span class="battlemap-gallery-video">${uiIcon('play')}</span>` : `<img src="${esc(imageSrc(img))}" alt="" loading="lazy">`}
          <span class="battlemap-gallery-title">${esc(img.title || 'Untitled')}</span>
        </button>`).join('') : '<p class="ws-placeholder">No Gallery images match.</p>'}
      </div>
    </div>`;

  const palette = BATTLEMAP_ICONS.map((i) => `
    <button type="button" class="chip sm ${ui.battlemapPlacingIcon === i.key ? 'active' : ''}" data-battlemap-palette-pick="${esc(i.key)}" title="${esc(i.label)}">${markHtml(doc, i)} ${esc(i.label)}</button>`).join('');

  const markers = active.icons.map((icon) => {
    const posStyle = `left:${(icon.x * 100).toFixed(2)}%;top:${(icon.y * 100).toFixed(2)}%`;
    const ref = `${active.id}::${icon.id}`;
    if (icon.kind === 'annotation') {
      const def = findBattlemapIcon(icon.iconKey);
      return `<div class="battlemap-icon" draggable="true" data-drag-battlemap-icon="${esc(ref)}" data-battlemap-icon-edit="${esc(ref)}" style="${posStyle}" title="${esc(icon.note || (def ? def.label : ''))}">
        <span class="battlemap-icon-glyph">${def ? markHtml(doc, def) : uiIcon('circle-help')}</span>
        <button type="button" class="icon-btn battlemap-icon-remove" data-battlemap-icon-remove="${esc(ref)}" aria-label="Remove">${uiIcon('x')}</button>
      </div>`;
    }
    const ent = icon.entityId ? getEntity(doc, icon.entityId) : null;
    const thumb = ent && ent.thumbnailId ? getGalleryImage(doc, ent.thumbnailId) : null;
    const name = ent ? (ent.name || 'Unnamed') : (icon.label || 'Unknown');
    return `<div class="battlemap-icon battlemap-token" draggable="true" data-drag-battlemap-icon="${esc(ref)}" ${ent ? `data-open-entity="${esc(ent.id)}"` : ''} style="${posStyle}" title="${esc(name)}">
      ${thumb ? `<img class="battlemap-token-img" src="${esc(imageSrc(thumb))}" alt="${esc(name)}">` : `<span class="battlemap-token-fallback">${esc((name[0] || '?').toUpperCase())}</span>`}
      <button type="button" class="icon-btn battlemap-icon-remove" data-battlemap-icon-remove="${esc(ref)}" aria-label="Remove">${uiIcon('x')}</button>
    </div>`;
  }).join('');

  // Pan/zoom camera (UX batch, ephemeral — same reset-on-open convention
  // as Graph's own zoom): the world layer (background+grid+icons) sits
  // inside a fixed-size, overflow:hidden viewport at its own 1:1 size,
  // and gets transform: translate(x,y) scale(scale) applied — icons keep
  // their existing 0-1-fraction-of-this-box positioning unchanged, they
  // pan/zoom for free since they share the transformed parent. shell.js's
  // wheel/drag handlers write this transform directly to the live DOM
  // during interaction (updateBattlemapWorldTransform); this inline style
  // is only the value on a fresh render.
  const cam = ui.battlemapCamera || { scale: 1, x: 0, y: 0 };
  const zoomControls = `<span class="battlemap-camera-controls">
        <button type="button" class="icon-btn" data-battlemap-camera-zoom="out" title="Zoom out">${uiIcon('minus')}</button>
        <button type="button" class="icon-btn" data-battlemap-camera-zoom="in" title="Zoom in">${uiIcon('plus')}</button>
        <button type="button" class="icon-btn" data-battlemap-camera-reset title="Reset view">${uiIcon('rotate-ccw')}</button>
      </span>`;
  const objectivesBody = objectivesCollapsed ? '' : `
    <div class="battlemap-toolbar">
      <label class="chip sm" title="An image, or an MP4 video for an animated background">${uiIcon('image')} Background<input type="file" accept="image/*,video/mp4" data-battlemap-bg-upload="${esc(active.id)}" hidden></label>
      <button type="button" class="chip sm ${pickerOpen ? 'active' : ''}" data-battlemap-gallery-pick-toggle title="Pick a background from the Gallery">${uiIcon('image')} From Gallery</button>
      ${bg ? `<button type="button" class="chip sm" data-battlemap-bg-clear="${esc(active.id)}" title="Remove the background (it stays in the Gallery)">${uiIcon('x')} Clear</button>` : ''}
      <label class="chip sm"><input type="checkbox" data-battlemap-grid-toggle="${esc(active.id)}" ${active.gridEnabled ? 'checked' : ''}> Grid</label>
      ${active.gridEnabled ? numStepper(`<input type="number" class="battlemap-grid-size-input" min="10" max="200" value="${active.gridSize}" data-battlemap-grid-size="${esc(active.id)}" title="Grid cell size (px)">`) : ''}
    </div>
    ${galleryPicker}
    <div class="battlemap-palette">${palette}</div>`;
  return `<div class="battlemap-panel">
    <div class="battlemap-sections-row">${mapsColumn}
      <div class="battlemap-section">
        <div class="section-head-row battlemap-section-head">${groupToggle('battlemap:objectives', 'Map Objectives', objectivesCollapsed)}${zoomControls}</div>
        ${objectivesBody}
      </div>
    </div>
    ${help}
    <div class="battlemap-viewport ${ui.battlemapPlacingIcon ? 'placing' : ''}" data-battlemap-canvas="${esc(active.id)}" data-drop-battlemap="${esc(active.id)}">
      <div class="battlemap-world" style="transform:translate(${cam.x}px,${cam.y}px) scale(${cam.scale});${bg && !bgVideo ? `background-image:url('${esc(imageSrc(bgFull) || imageSrc(bg))}');` : ''}${active.gridEnabled ? `--battlemap-grid-size:${active.gridSize}px;` : ''}">
        ${!bg ? '<p class="ws-placeholder battlemap-placeholder">No background set — upload or pick an image or MP4 above.</p>' : ''}
        ${bgVideo ? `<video class="battlemap-bg-video" data-battlemap-video="${esc(bg.id)}" muted loop autoplay playsinline disablepictureinpicture></video>` : ''}
        ${active.gridEnabled ? '<div class="battlemap-grid-overlay"></div>' : ''}
        ${markers}
      </div>
    </div>
    </div>`;
}

// --- Hexcrawl — a genre-agnostic hex-grid overworld map --------------------
// Distinct from both battlemap() above (tactical, gridless, fixed-size
// fractional canvas) and worldTracker() below (strategic, but a fixed 6x6
// SQUARE grid, Planetfall-specific). Reuses Battlemap's own pan/zoom-
// camera and armed-palette-icon interaction shape (shell.js), generalized
// off Battlemap's 0-1-fraction-of-a-fixed-box coordinate system to real
// pixel positions on an unbounded plane (domain/hexcrawls.js's axialToPixel/
// pixelToAxial), since a hexcrawl must genuinely scroll past any fixed
// extent. HEX_SIZE is the center-to-vertex pixel radius at camera scale 1 —
// tuned so a typical drawer-body width shows roughly a 10-hex-wide view by
// default, and the camera's own [0.5, 6]-style zoom range lets a GM shrink
// that down to roughly 30 hexes wide.
const HEX_W = Math.sqrt(3) * HEX_SIZE;
const HEX_H = 2 * HEX_SIZE;
// Direct follow-up request: "increase the geography icon to fill the hex
// so it is visible when the location icon is selected" — sized relative
// to HEX_SIZE (not a fixed CSS rem value) so it stays proportionate to
// the hex itself if that constant ever changes.
const HEX_GEO_GLYPH_SIZE = HEX_SIZE * 1.4;
// clip-path is the same six points for every hex (only the div's own
// left/top position differs per hex) — computed once, not per-cell.
const HEX_CLIP_PATH = (() => {
  const cx = HEX_W / 2; const cy = HEX_H / 2;
  const pts = hexVertexPoints(HEX_SIZE).map((p) => `${(cx + p.x).toFixed(1)}px ${(cy + p.y).toFixed(1)}px`);
  return `polygon(${pts.join(', ')})`;
})();
// Direct follow-up request: "have hex lines around all edges of the hex"
// — a CSS border on a clip-path'd div is unreliable at shared edges
// (neighboring hex-cells' own rectangular bounding boxes overlap at their
// clipped-away corners, and paint order can hide one side's line under
// the next hex's opaque fill). An SVG <polygon> sidesteps this entirely —
// its stroke always draws cleanly along the exact vertices regardless of
// neighboring shapes, and its own fill IS the Geography solid-color layer
// (direct follow-up request), so this replaces both the old CSS
// background-color-by-class approach AND the border in one shape. Same
// six points as the clip-path above, formatted as SVG's "x,y x,y ..."
// list instead of CSS's "x y, x y, ...".
const HEX_SVG_POINTS = (() => {
  const cx = HEX_W / 2; const cy = HEX_H / 2;
  return hexVertexPoints(HEX_SIZE).map((p) => `${(cx + p.x).toFixed(1)},${(cy + p.y).toFixed(1)}`).join(' ');
})();
// Vertex icons sit INSET from the hex's true corners (0.72 of the way from
// center to vertex) so they stay fully inside the clipped hex shape rather
// than being cut off right at its edge.
const HEX_VERTEX_INSET = 0.72;
// Direct follow-up request (river/lake overlays) — edge midpoints in the
// SAME local box-space HEX_SVG_POINTS/HEX_CLIP_PATH already use (offset
// from cx,cy, not the hex's own world-space center), for drawing river
// paths/the lake circle INSIDE the .hex-shape SVG alongside the polygon —
// computed once, not per-cell, same posture as those two.
const HEX_EDGE_MIDPOINTS_LOCAL = (() => {
  const cx = HEX_W / 2; const cy = HEX_H / 2;
  return hexEdgeMidpoints(HEX_SIZE).map((p) => ({ x: cx + p.x, y: cy + p.y }));
})();

// ~30% of the hex's own area as a circle (direct follow-up request: "fill
// 30% of the hex") — hex area for a regular hexagon with center-to-vertex
// radius HEX_SIZE is 1.5*sqrt(3)*HEX_SIZE^2; solve pi*r^2 = 0.3*that area.
const HEX_LAKE_RADIUS = Math.sqrt((0.3 * 1.5 * Math.sqrt(3) * HEX_SIZE * HEX_SIZE) / Math.PI);

/** The lake's own irregular blob OUTLINE — direct follow-up request: "The
 *  lakes must be irregular shaped blobs that look more like natural
 *  bodies of water, not circles. Each lake should be a different shape."
 *  9 points ringed around the lake's stored offset center, each at a
 *  seeded radius (0.72x-1.28x HEX_LAKE_RADIUS, so the AVERAGE area still
 *  targets ~30% of the hex per the original request even though no two
 *  lakes' own `seed` produce the same wobble), threaded into a smooth
 *  CLOSED path via the same "quadratic through points" technique
 *  riverMeanderPoints/smoothPathD already use for a river's own wiggle. */
function hexLakeBlobPoints(cx, cy, lake) {
  const rad = (lake.offsetAngle * Math.PI) / 180;
  const dist = lake.offsetDist * HEX_SIZE;
  const lx = cx + Math.cos(rad) * dist;
  const ly = cy + Math.sin(rad) * dist;
  const M = 9;
  const pts = [];
  for (let i = 0; i < M; i++) {
    const a = (i / M) * Math.PI * 2;
    const h = hashFrac(lake.seed * 31.7 + i * 5.13);
    const r = HEX_LAKE_RADIUS * (0.72 + h * 0.56);
    pts.push({ x: lx + Math.cos(a) * r, y: ly + Math.sin(a) * r });
  }
  return pts;
}

// Closed-loop counterpart to smoothPathD (river paths are open) — wraps
// back to the first point instead of ending with a straight line, so a
// lake's own outline has no visible seam.
function smoothClosedPathD(pts) {
  const n = pts.length;
  const midOf = (i) => { const j = (i + 1) % n; return { x: (pts[i].x + pts[j].x) / 2, y: (pts[i].y + pts[j].y) / 2 }; };
  const start = midOf(n - 1);
  let d = `M${start.x.toFixed(1)},${start.y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const m = midOf(i);
    d += ` Q${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${m.x.toFixed(1)},${m.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

/** The lake overlay itself — rendered INSIDE .hex-shape, above the
 *  Geography fill/polygon but still under the actual .hex-cell
 *  click-target div and center Location icon (DOM order — this <svg> is
 *  a sibling BEFORE .hex-cell; the lake has no click behavior of its own,
 *  so unlike rivers it doesn't need a second on-top hit layer). */
function hexLakeSvgHtml(hex, cx, cy) {
  if (!hex.lake) return '';
  return `<path class="hex-lake" d="${smoothClosedPathD(hexLakeBlobPoints(cx, cy, hex.lake))}" />`;
}

// --- Roads (direct follow-up request: "Create a road overlay that
// duplicates the river functionality using a brown line for a road that
// connects to locations, not lakes or oceans") -----------------------------
// Mirrors riverSegmentGeometry/hexRiverSvgHtml/hexRiverHitSvgHtml below
// almost exactly — the only real differences are the sentinel ('location'
// instead of 'lake', resolving to the hex's own fixed center point rather
// than an offset lake blob) and the total absence of an ocean-mouth-style
// widening (roads never target Ocean geography the way rivers do).

// A star chart's jump routes are straight lines; a fantasy road wanders.
function roadSegmentGeometry(hex, cx, cy, straight) {
  // 'location' is the hex's centre: a road can end at a hex with no
  // Location linked yet, and still meets it when one is.
  const endPoint = (end) => (end === 'location' ? { x: cx, y: cy } : HEX_EDGE_MIDPOINTS_LOCAL[end]);
  return (hex.roads || []).map((seg, index) => {
    const a = endPoint(seg.from); const b = endPoint(seg.to);
    if (!a || !b) return null;
    if (straight) return { index, d: `M${a.x.toFixed(1)},${a.y.toFixed(1)} L${b.x.toFixed(1)},${b.y.toFixed(1)}` };
    const pts = riverMeanderPoints(a, b, seg.seed);
    return { index, d: smoothPathD(pts) };
  }).filter(Boolean);
}

/** Renders every road segment on this hex — narrow brown meandering
 *  strokes between two edge midpoints (or an edge and the hex's own
 *  center, when `to`/`from` is the 'location' sentinel and a Location is
 *  actually linked here — same "stays connected wherever the target ends
 *  up, stops rendering until it exists again" posture hexLakeSvgHtml/
 *  riverSegmentGeometry already use for 'lake'). Purely decorative
 *  (pointer-events:none via CSS) — see hexRoadHitSvgHtml for the actual
 *  clickable layer. */
function hexRoadSvgHtml(hex, cx, cy, straight) {
  return roadSegmentGeometry(hex, cx, cy, straight).map((s) => `<path class="hex-road" d="${s.d}" />`).join('');
}

/** Same "arm the Road tool to make existing lines clickable, click one to
 *  prompt removal" posture as hexRiverHitSvgHtml — see its own doc comment
 *  for why this needs a separate on-top svg rather than reusing the
 *  decorative one. */
function hexRoadHitSvgHtml(hex, cx, cy, armed, mapId, q, r, straight) {
  if (!armed) return '';
  const segs = roadSegmentGeometry(hex, cx, cy, straight);
  if (!segs.length) return '';
  return segs.map((s) => `<path class="hex-road-hit" d="${s.d}" data-hex-road="${esc(mapId)}::${q}::${r}::${s.index}" />`).join('');
}

// A cheap deterministic 0-1 pseudo-random hash (no dependency, no state) —
// river meander points (below) need SEVERAL independent-looking random
// values derived from one stored seed (domain/hexcrawls.js), not just one.
function hashFrac(x) {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
}

/** A river segment's full meander path — direct follow-up request: "the
 *  river anchor... is making a curved line that must change to an
 *  irregular waving, meandering line that is more natural to a river."
 *  The original single-control-point quadratic (one smooth arc) reads as
 *  a curve, not a meander — this instead walks 3 intermediate points
 *  along the A-B line, each displaced perpendicular by a seeded amount
 *  and ALTERNATING side (left-right-left), then threads a smooth path
 *  through all of them via the standard "quadratic-through-points"
 *  technique (each point as a Bezier control, ending at the midpoint to
 *  the next one) — the classic cheap way to get a natural-looking wavy
 *  line through several waypoints without sharp corners. Returns the
 *  point LIST (not just the `d` string) so callers needing a "which way
 *  is the river approaching from" direction (the ocean-mouth funnel,
 *  below) have a real nearby point to work from instead of one shared
 *  midpoint. */
function riverMeanderPoints(a, b, seed) {
  const dx = b.x - a.x; const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len; const py = dx / len;
  const N = 3;
  const pts = [a];
  for (let i = 1; i <= N; i++) {
    const t = i / (N + 1);
    const bx = a.x + dx * t; const by = a.y + dy * t;
    const h = hashFrac(seed * 17.13 + i * 3.71);
    const sign = i % 2 === 0 ? 1 : -1;
    const mag = (0.1 + h * 0.16) * len;
    pts.push({ x: bx + px * mag * sign, y: by + py * mag * sign });
  }
  pts.push(b);
  return pts;
}

function smoothPathD(pts) {
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mid = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 };
    d += ` Q${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${mid.x.toFixed(1)},${mid.y.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${last.x.toFixed(1)},${last.y.toFixed(1)}`;
  return d;
}

// Shared by hexRiverSvgHtml (visible, decorative — stays in the
// background .hex-shape svg, BEFORE .hex-cell in DOM order) and
// hexRiverHitSvgHtml (the clickable hit-paths, rendered in their OWN svg
// positioned identically but AFTER .hex-cell — see that function's own
// doc comment for why they can't share one svg element).
function riverSegmentGeometry(doc, mapId, q, r, hex, cx, cy) {
  const lakePt = hex.lake ? hexLakeSvgPoint(cx, cy, hex.lake) : null;
  const endPoint = (end) => (end === 'lake' ? lakePt : HEX_EDGE_MIDPOINTS_LOCAL[end]);
  const isOceanMouth = (end) => {
    if (end === 'lake') return false;
    const nb = edgeNeighbor(q, r, end);
    const nbHex = getHex(doc, mapId, nb.q, nb.r);
    return nbHex.geography === 'ocean';
  };
  return (hex.rivers || []).map((seg, index) => {
    const a = endPoint(seg.from); const b = endPoint(seg.to);
    if (!a || !b) return null;
    const pts = riverMeanderPoints(a, b, seg.seed);
    return { index, d: smoothPathD(pts), pts, mouthFrom: isOceanMouth(seg.from), mouthTo: isOceanMouth(seg.to) };
  }).filter(Boolean);
}

/** Renders every river segment on this hex — narrow blue meandering
 *  strokes between two edge midpoints (or an edge and the lake, when
 *  `to`/`from` is the 'lake' sentinel). A segment whose edge borders a
 *  NEIGHBORING hex painted 'ocean' gets a widened funnel at that end
 *  (direct follow-up request: "Rivers connecting to the ocean will have a
 *  wider endpoint... representing the mouth of the river"). Purely
 *  decorative (pointer-events:none via CSS) — see hexRiverHitSvgHtml for
 *  the actual clickable layer. */
function hexRiverSvgHtml(doc, mapId, q, r, hex, cx, cy) {
  const segs = riverSegmentGeometry(doc, mapId, q, r, hex, cx, cy);
  return segs.map((s) => {
    const mouthA = s.mouthFrom ? riverMouthHtml(s.pts[0], s.pts[1]) : '';
    const mouthB = s.mouthTo ? riverMouthHtml(s.pts[s.pts.length - 1], s.pts[s.pts.length - 2]) : '';
    return `<path class="hex-river" d="${s.d}" />${mouthA}${mouthB}`;
  }).join('');
}

/** Direct follow-up request: "when the river icon is selected, any river
 *  lines already placed should be selectable and clicking a line should
 *  prompt to remove it." A separate, EMPTY-until-armed svg positioned
 *  identically to (and reusing the exact same path geometry as)
 *  hexRiverSvgHtml's own decorative one, but rendered as a DOM sibling
 *  AFTER .hex-cell (same "must paint on top to actually receive the
 *  click" reasoning as .hex-vertex/.hex-edge) — the decorative svg can't
 *  double as the hit target itself because it sits BEFORE .hex-cell,
 *  which would silently swallow the click the same bug this same request
 *  turn found and fixed for .hex-edge. Each hit path is much WIDER
 *  (invisible) than the 3px visible stroke, so it's actually clickable;
 *  only rendered at all while the River tool is armed (`ui.
 *  hexcrawlPlacingIcon.layer === 'river'`), same as the pending-start
 *  highlight on .hex-edge. */
function hexRiverHitSvgHtml(doc, mapId, q, r, hex, cx, cy, armed) {
  if (!armed) return '';
  const segs = riverSegmentGeometry(doc, mapId, q, r, hex, cx, cy);
  if (!segs.length) return '';
  return segs.map((s) => `<path class="hex-river-hit" d="${s.d}" data-hex-river="${esc(mapId)}::${q}::${r}::${s.index}" />`).join('');
}

// Same offset math as hexLakeSvgHtml, factored out so hexRiverSvgHtml can
// find the lake's own local-space point without re-deriving it.
function hexLakeSvgPoint(cx, cy, lake) {
  const rad = (lake.offsetAngle * Math.PI) / 180;
  const dist = lake.offsetDist * HEX_SIZE;
  return { x: cx + Math.cos(rad) * dist, y: cy + Math.sin(rad) * dist };
}

/** A widened funnel at a river's ocean-mouth end — a filled triangle
 *  fanning out from the endpoint back toward the meander's own nearest
 *  waypoint (so it widens INTO the hex along the curve's actual approach
 *  direction, reading as the river mouth opening onto the sea) rather
 *  than a variable-width stroke, which SVG can't do without a much
 *  heavier path-outline approach. */
function riverMouthHtml(end, nearWaypoint) {
  const dx = end.x - nearWaypoint.x; const dy = end.y - nearWaypoint.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len; const py = dx / len;
  const spread = HEX_SIZE * 0.26;
  const p1 = { x: end.x + px * spread, y: end.y + py * spread };
  const p2 = { x: end.x - px * spread, y: end.y - py * spread };
  const back = { x: end.x - (dx / len) * spread * 1.4, y: end.y - (dy / len) * spread * 1.4 };
  return `<polygon class="hex-river-mouth" points="${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${back.x.toFixed(1)},${back.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}" />`;
}

// Direct follow-up request: pen-and-ink art (geo.iconArt, from
// hexcrawlIcons.js) replaces the plain emoji glyph when a biome has real
// crops available. A LATER direct follow-up ("Add a sea button... waves
// similar to the other geography graphics") added `svgArt` — a
// hand-authored inline SVG pattern for a biome with no matching source
// crop at all (raw markup, not a file reference, so no <img> involved);
// checked before the plain iconArt/glyph fallback. `surface`: a sci-fi
// campaign, which shows planet terrain instead.
// A drawing for a map item, else its symbol.
function markHtml(doc, item, key = item.key) { return hasMapArt(key) ? mapArt(key, artFamily(doc)) : iconText(item.glyph); }

function hexGeoGlyphHtml(geo, geoVariant, surface) {
  if (surface && !geo.artDir) {
    return `<img class="hex-geo-glyph hex-geo-glyph-img hex-geo-surface" draggable="false" src="./assets/surface/${esc(geo.key)}-${(geoVariant % SURFACE_VARIANTS) + 1}.svg" alt="" style="width:${HEX_H.toFixed(1)}px;height:${HEX_H.toFixed(1)}px">`;
  }
  if (Array.isArray(geo.iconArt) && geo.iconArt.length) {
    const file = geo.iconArt[geoVariant % geo.iconArt.length] || geo.iconArt[0];
    // Star chart art fills the hex; a surface's ink art keeps its size.
    const size = (geo.artDir ? HEX_H : HEX_GEO_GLYPH_SIZE).toFixed(1);
    return `<img class="hex-geo-glyph hex-geo-glyph-img" draggable="false" src="./assets/${geo.artDir || 'hexcrawl-icons'}/${esc(file)}" alt="" style="width:${size}px;height:${size}px">`;
  }
  if (geo.svgArt) {
    return `<svg class="hex-geo-glyph hex-geo-glyph-svg" width="${HEX_GEO_GLYPH_SIZE.toFixed(1)}" height="${HEX_GEO_GLYPH_SIZE.toFixed(1)}" viewBox="-32 -32 64 64">${geo.svgArt}</svg>`;
  }
  return `<span class="hex-geo-glyph" style="font-size:${HEX_GEO_GLYPH_SIZE.toFixed(1)}px">${geo.glyph}</span>`;
}

// Hexcrawl palette: one compact row of icon buttons. Geography, Locations
// and Overlays each open a small menu (data-hexcrawl-menu-toggle /
// data-hexcrawl-pick, shell.js); picking an entry arms it for clicking hexes,
// and the button then shows that entry's icon. "None" disarms. Encounter is
// a plain toggle (nothing to choose) that arms the generic 'unknown'
// Location key, filling the next open corner like any Location. Only one
// thing is ever armed (ui.hexcrawlPlacingIcon), and only one menu is open
// (ui.hexcrawlPaletteMenu). Each button's usage guidance is its tooltip.
const HEXCRAWL_OVERLAY_ITEMS = [
  { key: 'river', label: 'River' },
  { key: 'lake', label: 'Lake' },
  { key: 'road', label: 'Road' },
];
function hexcrawlMenuButton(ui, { kind, icon, label, title, items, armedKey }) {
  const open = ui.hexcrawlPaletteMenu === kind;
  const armedItem = items.find((i) => i.key === armedKey);
  // An item with a picture (`img`) shows it, else its glyph; items with a
  // `group` sit under a heading.
  const iconOf = (i) => (i.img ? `<img class="hexcrawl-menu-img" src="./assets/starchart/${esc(i.img)}" alt="">` : i.glyph && !i.art ? iconText(i.glyph) : mapArt(i.key, ui.artFamily));
  const face = armedItem ? iconOf(armedItem) : icon;
  const menu = open ? `
      <div class="hexcrawl-menu" role="menu">
        <button type="button" role="menuitem" data-hexcrawl-pick="${kind}::" class="${armedItem ? '' : 'selected'}">— None</button>
        ${items.map((i, n) => `${i.group && i.group !== (items[n - 1] || {}).group ? `<div class="hexcrawl-menu-group">${esc(i.group)}</div>` : ''}<button type="button" role="menuitem" data-hexcrawl-pick="${kind}::${esc(i.key)}" class="${i.key === armedKey ? 'selected' : ''}">${iconOf(i)} ${esc(i.label)}</button>`).join('')}
      </div>` : '';
  return `
    <div class="hexcrawl-menu-wrap">
      <button type="button" class="hexcrawl-menu-btn ${armedItem ? 'active' : ''}" data-hexcrawl-menu-toggle="${kind}" aria-haspopup="menu" aria-expanded="${open}" aria-label="${esc(label)}" title="${esc(label + (armedItem ? ' — ' + armedItem.label + ' armed' : '') + '. ' + title)}">${face}<span class="hexcrawl-menu-caret">${uiIcon('chevron-down')}</span></button>${menu}
    </div>`;
}

function hexcrawlPalette(uiState, doc, map = null) {
  const ui = { ...uiState, artFamily: artFamily(doc) };
  const armed = ui.hexcrawlPlacingIcon;
  // A star chart paints space, marks space's points of interest, and draws
  // jump routes (a road's mechanics) instead of rivers, lakes and roads.
  const chart = hexMapMode(map) === 'starchart';
  const geoIcons = chart ? HEXCRAWL_STARCHART_GEOGRAPHY_ICONS.map((i) => ({ ...i, img: i.iconArt[0] })) : HEXCRAWL_GEOGRAPHY_ICONS.map((i) => ({ ...i, art: true }));
  const threatIcons = chart ? HEXCRAWL_STARCHART_THREAT_ICONS.map((i) => ({ ...i, img: `poi-${i.key}.svg` })) : hexLocationIconsFor((r) => !doc || isGameSystemActivated(doc, r)).map((i) => ({ ...i, art: true }));
  const bodyItems = [{ key: '__clear', glyph: uiIcon('eraser'), label: 'Remove star or world' }, ...STARCHART_BODIES.map((b) => ({ key: b.key, label: b.label, group: b.group, img: b.art[0] }))];
  const bodyKey = armed && armed.layer === 'body' ? armed.key : null;
  const overlayItems = chart ? [{ key: 'road', glyph: uiIcon('wand-sparkles'), label: 'Jump route' }] : HEXCRAWL_OVERLAY_ITEMS;
  // F8: paint faction turf. Each faction is its initial on its turf color,
  // plus its name, never color alone.
  const factions = doc ? listEntities(doc, ['faction']).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))) : [];
  const turfKey = armed && armed.layer === 'turf' ? armed.key : null;
  const turfItems = [...factions.map((f) => ({ key: f.id, glyph: uiIcon('flag'), label: f.name || 'Unnamed' })), ...(factions.length ? [{ key: '__clear', glyph: uiIcon('eraser'), label: 'Clear turf' }] : [])];
  const geoKey = armed && armed.layer === 'geography' ? armed.key : null;
  const quickEncounterArmed = !!(armed && armed.layer === 'threat' && armed.key === 'unknown');
  const threatKey = armed && armed.layer === 'threat' && !quickEncounterArmed ? armed.key : null;
  const overlayKey = armed && ['river', 'lake', 'road'].includes(armed.layer) ? armed.layer : null;
  return `
    ${hexcrawlMenuButton(ui, { kind: 'geography', icon: chart ? uiIcon('sparkles') : uiIcon('map'), label: chart ? 'Space' : 'Geography', title: chart ? 'Pick what fills a hex of space, then click a hex to paint it.' : 'Pick a terrain, then click a hex to paint it.', items: geoIcons, armedKey: geoKey })}
    ${chart ? hexcrawlMenuButton(ui, { kind: 'body', icon: uiIcon('orbit'), label: 'Stars & worlds', title: 'Pick a star, planet or moon, then click a hex to place it.', items: bodyItems, armedKey: bodyKey }) : ''}
    ${hexcrawlMenuButton(ui, { kind: 'threat', icon: uiIcon('map-pin'), label: 'Locations', title: 'Pick a kind of Location, then click a hex: it becomes the hex’s Location, at its centre. Name a new one or pick one you have. Encounters go in the corners, from the Encounter button.', items: threatIcons, armedKey: threatKey })}
    <button type="button" class="hexcrawl-menu-btn ${quickEncounterArmed ? 'active' : ''}" data-hexcrawl-arm-quick-encounter aria-pressed="${quickEncounterArmed}" aria-label="Encounter" title="Encounter${quickEncounterArmed ? ' — armed (click again to stop)' : ''}. Click a hex near one of its corners to put an encounter there and pick or create its Encounter; set its actual type later from the Encounter entity it links to.">${uiIcon('swords')}</button>
    ${turfItems.length ? hexcrawlMenuButton(ui, { kind: 'turf', icon: uiIcon('flag'), label: 'Turf', title: 'Pick a faction, then click hexes to paint its turf; Clear turf removes it. A hex with a Location also shows who holds that place, from Factions.', items: turfItems, armedKey: turfKey }) : ''}
    ${map ? (() => {
      const canRandom = !!armed && !['river', 'road'].includes(armed.layer);
      const why = !armed ? 'Pick something to place first, from Geography, Locations or Encounter.' : canRandom ? 'Put what is armed on a random hex in view that suits it.' : 'Rivers and roads are drawn by hand.';
      return `<button type="button" class="hexcrawl-menu-btn" data-hexcrawl-random="${esc(map.id)}" ${canRandom ? '' : 'disabled'} aria-label="Place at random" title="Random: ${esc(why)}">${uiIcon('dices')}</button>`;
    })() : ''}
    ${hexcrawlMenuButton(ui, { kind: 'overlay', icon: uiIcon('route'), label: 'Overlays', title: chart ? 'Jump route: click one border, then another, to draw a segment; it connects to a hex\'s own Location; clicking a line prompts to remove it.' : 'River: click one border, then another, to draw a segment; clicking a line prompts to remove it. Lake: click a hex to add one (remove it from Hex Detail). Road: like River, but connects to a hex\'s own Location.', items: overlayItems, armedKey: overlayKey })}`;
}

function hexcrawlGrid(doc, mapId, ui) {
  const encounterArmed = !!(ui.hexcrawlPlacingIcon && ui.hexcrawlPlacingIcon.layer === 'threat' && ui.hexcrawlPlacingIcon.key === 'unknown');
  // Direct bug report (bisected to Firefox for Android specifically —
  // same code/data renders fine in Chrome) — shell.js's own hexcrawlRange
  // module-level default doc comment has the full story on why this
  // fallback shrank from a 17x17 (289-hex) default to 11x11 (121).
  const chart = hexMapMode(listHexMaps(doc).find((m) => m.id === mapId)) === 'starchart';
  const range = ui.hexcrawlRange || { qMin: -5, qMax: 5, rMin: -5, rMax: 5 };
  const riverToolArmed = !!(ui.hexcrawlPlacingIcon && ui.hexcrawlPlacingIcon.layer === 'river');
  const roadToolArmed = !!(ui.hexcrawlPlacingIcon && ui.hexcrawlPlacingIcon.layer === 'road');
  const threatToolArmed = !!(ui.hexcrawlPlacingIcon && ui.hexcrawlPlacingIcon.layer === 'threat');
  // F8: faction turf, painted or from who holds a linked Location.
  const turfColors = factionTurfColors(doc);
  const cells = [];
  for (let r = range.rMin; r <= range.rMax; r++) {
    for (let q = range.qMin; q <= range.qMax; q++) {
      const hex = getHex(doc, mapId, q, r);
      const center = axialToPixel(q, r, HEX_SIZE);
      const geo = hex.geography ? findHexcrawlGeography(hex.geography) : null;
      const loc = hex.locationEntityId ? getEntity(doc, hex.locationEntityId) : null;
      const locThumb = loc && loc.thumbnailId ? getGalleryImage(doc, loc.thumbnailId) : null;
      // Direct follow-up request: a Location's own picked locationTypeIcon
      // (entityLocationTypeIconPickerHtml, 5LFB-only) renders here as a
      // fallback UNDER a real Gallery thumbnail but ABOVE the plain
      // initial-letter fallback.
      const locTypeIcon = loc && !locThumb && loc.locationTypeIcon ? findLocationTypeIcon(loc.locationTypeIcon) : null;
      // Its Kind of place when that is a map type (Town, Ruins…), else the
      // type it was placed as, next.
      const kindKey = loc && MAP_PLACE_KINDS.includes(loc.placeKind) ? loc.placeKind : hex.locationKind;
      const placedKind = loc && !locThumb && !locTypeIcon && kindKey ? findHexcrawlThreat(kindKey) : null;
      // A star chart hex shows its star or world on black: the one painted on
      // it, else the Location's own photo, else one that fits the Location.
      const bodyArt = chart ? hexBodyArt(hex, loc) : null;
      const starArt = bodyArt && (bodyArt.painted || !locThumb) ? bodyArt : null;
      const starSize = starArt ? (HEX_SIZE * 1.5 * starArt.body.scale).toFixed(0) : 0;
      const starImg = starArt ? `<img class="hex-star-body" draggable="false" src="./assets/starchart/${esc(starArt.file)}" alt="${esc(starArt.body.label)}" style="width:${starSize}px;height:${starSize}px">` : '';
      const centerHtml = loc && starArt
        ? `<button type="button" class="hex-center hex-center-star" data-hex-center="${esc(mapId)}::${q}::${r}" title="${esc(loc.name || 'Unnamed')} (${esc(starArt.body.label)})" aria-label="${esc(loc.name || 'Unnamed')}"></button><span class="hex-star-name">${esc(loc.name || 'Unnamed')}</span>`
        : loc
        ? `<button type="button" class="hex-center hex-center-filled" data-hex-center="${esc(mapId)}::${q}::${r}" title="${esc(loc.name || 'Unnamed')}">
            ${locThumb ? `<img class="hex-center-img" src="${esc(imageSrc(locThumb))}" alt="">`
              : locTypeIcon ? `<span class="hex-center-type-icon" title="${esc(loc.name || 'Unnamed')} (${esc(locTypeIcon.label)})">${markHtml(doc, locTypeIcon)}</span>`
              : placedKind ? `<span class="hex-center-type-icon" title="${esc(loc.name || 'Unnamed')} (${esc(placedKind.label)})">${markHtml(doc, placedKind)}</span>`
              : `<span class="hex-center-fallback">${esc((loc.name || '?').trim().charAt(0).toUpperCase() || '?')}</span>`}
          </button>`
        // The empty center's ＋ shows only while ⚔️ Encounter is armed (direct
        // request, 2026-11-27); otherwise the hex has no center control, and
        // Hex Detail's ＋ Link Location links one.
        : encounterArmed ? `<button type="button" class="hex-center hex-center-empty" data-hex-center="${esc(mapId)}::${q}::${r}" title="Link a Location">${uiIcon('plus')}</button>` : '';
      // .hex-vertex buttons are DOM siblings of .hex-cell (see the CSS
      // comment) — positioned in .hexcrawl-world's own coordinate space,
      // same as the cell itself, so their left/top is the hex's world
      // CENTER (not the cell's own local box) plus the vertex offset.
      const vertexHtml = hexVertexPoints(HEX_SIZE * HEX_VERTEX_INSET).map((p, i) => {
        const threatKey = hex.threats[i];
        const t = threatKey ? findHexcrawlThreat(threatKey) : null;
        const vx = (center.x + p.x).toFixed(1); const vy = (center.y + p.y).toFixed(1);
        // Direct follow-up request: "Revise the encounter buttons/icons to
        // add a clickable link to each encounter and map it to a Conflict
        // entity record (or option to add a new one) similar to how
        // Location works" — a filled corner now opens (or offers to link)
        // a Conflict entity, same posture as the hex CENTER's own Location
        // link; removal moved to the Hex Detail panel's own "✕ Clear" per
        // row (same split Lake already uses: map click only ever adds/
        // links, Hex Detail is where you remove).
        const placeId = t && hex.vertexPlaces ? hex.vertexPlaces[i] : null;
        const cornerDungeon = placeId ? listDungeonMaps(doc).find((m) => m.locationEntityId === placeId) : null;
        const linkedConflictId = t ? hex.vertexConflicts[i] : null;
        const linkedConflict = (placeId && getEntity(doc, placeId)) || (linkedConflictId ? getEntity(doc, linkedConflictId) : null);
        const title = !t ? '' : cornerDungeon ? `${esc(t.label)} — ${esc((getEntity(doc, placeId) || {}).name || cornerDungeon.name || 'Dungeon')} (click to open)`
          : linkedConflict ? `${esc(t.label)} — ${esc(linkedConflict.name || 'Unnamed')} (click to open)` : `${esc(t.label)} — click to link an Encounter`;
        return `<button type="button" class="hex-vertex ${t ? 'hex-vertex-filled' : ''}" data-hex-vertex="${esc(mapId)}::${q}::${r}::${i}" style="left:${vx}px;top:${vy}px" title="${title}"${t ? ` aria-label="${title}"` : ' tabindex="-1" aria-hidden="true"'}>${!t ? '' : chart && HEXCRAWL_STARCHART_THREAT_ICONS.some((i) => i.key === t.key) ? `<img class="hex-poi" draggable="false" src="./assets/starchart/poi-${esc(t.key)}.svg" alt="">` : markHtml(doc, t)}</button>`;
      }).join('');
      // Direct follow-up request (river feature): "clicking one side/
      // border of the hex and then another." Edge buttons are DOM
      // siblings of .hex-cell too, same world-space positioning
      // convention as .hex-vertex above, but at each edge's own midpoint
      // (hexEdgeMidpoints) instead of a corner — no inset needed (unlike
      // vertices, they don't need to dodge the clip-path'd corner cut-off,
      // since an edge midpoint already sits well inside the shape).
      const riverStart = ui.hexcrawlRiverStart;
      // Direct follow-up request (road feature): "duplicates the river
      // functionality" — River and Road are mutually exclusive armed
      // tools (hexcrawlPlacingIcon carries only one layer at a time), so
      // at most one of riverStart/roadStart is ever non-null; the pending-
      // start highlight/title below checks whichever applies.
      const roadStart = ui.hexcrawlRoadStart;
      const pendingStart = riverStart || roadStart;
      const edgeHtml = hexEdgeMidpoints(HEX_SIZE).map((p, i) => {
        const ex = (center.x + p.x).toFixed(1); const ey = (center.y + p.y).toFixed(1);
        // Direct bug report: "when clicking a river end point and then
        // clicking another edge, no river is inserted." Root cause: every
        // border is a physical edge of TWO hexes, and this loop renders
        // it TWICE — once from each side — perfectly overlapping on
        // screen. An earlier fix that picked ONE "canonical" owner per
        // border broke a DIFFERENT way: it could split a single hex's 6
        // borders across different owning hexes independently, so two
        // clicks the GM intended as "two edges of the SAME hex" could
        // resolve to two DIFFERENT unrelated hexes. The real fix: each
        // button now carries BOTH hexes that physical border could mean
        // (itself, q,r,i — and its neighbor across that edge, via
        // edgeNeighbor) instead of picking a winner. shell.js's
        // placeRiverEdgeClick resolves the ACTUAL target hex by finding
        // whichever hex is common between the two clicks' own candidate
        // pairs, so it's correct regardless of which of the two
        // overlapping buttons the browser happens to hit.
        const nb = edgeNeighbor(q, r, i);
        const isPendingStart = pendingStart && pendingStart.candidates && pendingStart.candidates.some((c) => (c.q === q && c.r === r && c.edge === i) || (c.q === nb.q && c.r === nb.r && c.edge === nb.edge));
        const pendingLabel = roadStart ? 'Road' : 'River';
        return `<button type="button" class="hex-edge ${isPendingStart ? 'hex-edge-pending' : ''}" data-hex-edge="${esc(mapId)}::${q}::${r}::${i}::${nb.q}::${nb.r}::${nb.edge}" style="left:${ex}px;top:${ey}px"${riverToolArmed || roadToolArmed ? ` aria-label="Border ${i + 1} of hex ${q}, ${r}"` : ' tabindex="-1" aria-hidden="true"'} title="${isPendingStart ? (roadStart ? 'Road starts here — click another hex or border to lay it, or this border again to stop' : `${pendingLabel} starts here — click another border to finish this segment`) : ''}"></button>`;
      }).join('');
      const cellLeft = (center.x - HEX_W / 2).toFixed(1); const cellTop = (center.y - HEX_H / 2).toFixed(1);
      const active = ui.hexcrawlSelectedHex && ui.hexcrawlSelectedHex.q === q && ui.hexcrawlSelectedHex.r === r;
      // Two layers at the same position: an SVG polygon purely for the
      // visual shape (solid Geography fill + border lines on all 6
      // edges, pointer-events:none so clicks pass through to the hit-test
      // div below), and the actual clip-path'd click target (kept for
      // correct hex-shaped hit-testing — a click on this div's own
      // transparent, clipped-away rectangle corners never fires at all).
      // The Lake circle and River paths (direct follow-up request) render
      // in this SAME svg, in LOCAL box-space (HEX_EDGE_MIDPOINTS_LOCAL,
      // not world-space) — above the Geography polygon fill, below the
      // actual .hex-cell click target/center icon that follow, same
      // "overlay independent of the terrain underneath" layering the
      // request itself describes.
      const shapeCx = HEX_W / 2; const shapeCy = HEX_H / 2;
      const turf = hexTurf(doc, hex);
      const turfFaction = turf ? getEntity(doc, turf.factionId) : null;
      const turfColor = turf ? turfColors.get(turf.factionId) || 'var(--accent)' : '';
      const turfTitle = turfFaction ? `${turfFaction.name || 'A faction'}${turf.source === 'painted' ? '’s turf' : ' holds this place'}` : '';
      const turfShape = turf ? `<polygon points="${HEX_SVG_POINTS}" class="hex-turf hex-turf-${turf.source}" style="fill:${turfColor};stroke:${turfColor}" />` : '';
      const turfBadge = turfFaction ? `<span class="hex-turf-badge hex-turf-badge-${turf.source}" style="background:${turfColor}" title="${esc(turfTitle)}" aria-label="${esc(turfTitle)}">${esc((turfFaction.name || '?').trim().charAt(0).toUpperCase() || '?')}</span>` : '';
      // Direct bug report: "the river anchor / selector is not working
      // consistently" — root cause was DOM order: .hex-edge buttons used
      // to render BEFORE .hex-cell, so .hex-cell (painted on top,
      // covering almost the whole hex via its own clip-path) silently
      // swallowed most edge clicks before they ever reached the button
      // underneath. Edges now render AFTER .hex-cell, same position in
      // the stacking order as .hex-vertex, which never had this problem.
      // The river hit-path svg (hexRiverHitSvgHtml) has the identical
      // requirement and moves for the identical reason.
      cells.push(`
        <svg class="hex-shape" style="left:${cellLeft}px;top:${cellTop}px" width="${HEX_W.toFixed(1)}" height="${HEX_H.toFixed(1)}">
          <polygon points="${HEX_SVG_POINTS}" fill="${chart ? 'none' : geo ? geo.color : 'var(--hex-default-fill)'}" class="hex-shape-outline ${active ? 'active' : ''}" />
          ${turfShape}
          ${hexLakeSvgHtml(hex, shapeCx, shapeCy)}
          ${hexRiverSvgHtml(doc, mapId, q, r, hex, shapeCx, shapeCy)}
          ${hexRoadSvgHtml(hex, shapeCx, shapeCy, chart)}
          ${roadStart && !roadStart.candidates && roadStart.q === q && roadStart.r === r ? `<circle class="hex-road-start" cx="${shapeCx.toFixed(1)}" cy="${shapeCy.toFixed(1)}" r="${(HEX_SIZE * 0.22).toFixed(1)}"><title>Road starts here — click another hex or border to lay it, or this hex again to stop</title></circle>` : ''}
        </svg>
        <div class="hex-cell" style="left:${cellLeft}px;top:${cellTop}px;width:${HEX_W.toFixed(1)}px;height:${HEX_H.toFixed(1)}px;clip-path:${HEX_CLIP_PATH}"
             data-hex-select="${esc(mapId)}::${q}::${r}" role="button" tabindex="${(ui.hexcrawlSelectedHex ? active : q === 0 && r === 0) ? 0 : -1}" aria-label="${esc([`Hex ${q}, ${r}`, geo && geo.label, loc && (loc.name || 'Unnamed')].filter(Boolean).join(': '))}">
          ${geo ? hexGeoGlyphHtml(geo, hex.geoVariant, artFamily(doc) === 'scifi') : ''}
          ${starImg}
          ${centerHtml}
          ${turfBadge}
        </div>
        ${riverToolArmed ? `<svg class="hex-shape hex-river-hit-layer" style="left:${cellLeft}px;top:${cellTop}px" width="${HEX_W.toFixed(1)}" height="${HEX_H.toFixed(1)}">${hexRiverHitSvgHtml(doc, mapId, q, r, hex, shapeCx, shapeCy, riverToolArmed)}</svg>` : ''}
        ${roadToolArmed ? `<svg class="hex-shape hex-road-hit-layer" style="left:${cellLeft}px;top:${cellTop}px" width="${HEX_W.toFixed(1)}" height="${HEX_H.toFixed(1)}">${hexRoadHitSvgHtml(hex, shapeCx, shapeCy, roadToolArmed, mapId, q, r, chart)}</svg>` : ''}
        ${edgeHtml}
        ${vertexHtml}`);
    }
  }
  return cells.join('');
}

// A Battlemap as a building with floors (design/WIKI-ROADMAP.md W3): the
// building's page, a floor switcher once there are two floors, + Floor, this
// floor's own page, and who and what is on this floor.
function battlemapBuildingHtml(doc, map) {
  const building = map.locationEntityId ? getEntity(doc, map.locationEntityId) : null;
  const floors = listBattlemapFloors(doc, map.id);
  const floorPage = map.floorEntityId ? getEntity(doc, map.floorEntityId) : null;
  const switcher = floors.length > 1
    ? `<label class="field-label sm">Floor <select data-battlemap-floor-select title="Switch floor">${floors.map((f) => `<option value="${esc(f.id)}" ${f.id === map.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>`
    : '';
  return `<div class="entity-chip-row battlemap-building-row">
      ${building
        ? `<button type="button" class="entity-chip" data-wiki-open="${esc(building.id)}" title="Read the building's wiki page">${uiIcon('book-open')} ${esc(building.name || 'Building')}</button>
           <button type="button" class="icon-btn" data-battlemap-building-unlink="${esc(map.id)}" title="Unlink the building (its page stays)" aria-label="Unlink building">${uiIcon('x')}</button>`
        : `<button type="button" class="chip sm" data-battlemap-building-link="${esc(map.id)}" title="Make this map a building: link it to a Location (or create one)">${uiIcon('map-pin')} Link building</button>`}
      ${switcher}
      <button type="button" class="chip sm" data-battlemap-floor-add="${esc(map.id)}" title="Add a floor above, as a new map">${uiIcon('plus')} Floor</button>
      ${building ? (floorPage
        ? `<button type="button" class="entity-chip" data-wiki-open="${esc(floorPage.id)}" title="Read this floor's wiki page">${uiIcon('book-open')} ${esc(floorPage.name || 'Floor')}</button>`
        : `<button type="button" class="chip sm" data-battlemap-floor-page="${esc(map.id)}" title="Make a wiki page for this floor, inside the building's page">${uiIcon('book-open')} Make a floor page</button>`) : ''}
    </div>${placeHereHtml(doc, map.floorEntityId || map.locationEntityId)}`;
}

// Who and what is in a place on a map (design/WIKI-ROADMAP.md W3): every
// NPC, item and so on located at its page, as chips that open them.
function placeHereHtml(doc, locationId) {
  const here = entitiesHere(doc, locationId);
  if (!here.length) return '';
  return `<div class="map-here-row"><span class="dim small">Here:</span>${here.map((e) => `<button type="button" class="chip sm" data-open-entity="${esc(e.id)}">${esc(e.name || 'Unnamed')}</button>`).join('')}</div>`;
}

// The dungeons in a hex, and a menu to put one there: it becomes the hex's
// main Location if the hex has none, otherwise it takes the next open corner
// (domain/mapPlaces.js placeDungeonInHex).
const DUNGEON_WHERE = { center: 'main Location', corner: 'corner', inside: 'inside the Location' };
function hexDungeonsHtml(doc, mapId, sel, here) {
  const hereGroups = new Set(here.map((d) => (listDungeonMaps(doc).find((m) => m.id === d.mapId) || {}).floorGroupId));
  const tops = new Map();
  for (const m of listDungeonMaps(doc)) {
    if (hereGroups.has(m.floorGroupId)) continue;
    const t = tops.get(m.floorGroupId);
    if (!t || (m.floorIndex || 0) > (t.floorIndex || 0)) tops.set(m.floorGroupId, m);
  }
  const chips = here.map((d) => `<span class="hex-dungeon-item"><button type="button" class="chip sm" data-map-open="map:dungeoncrawl:${esc(d.mapId)}" title="Open this dungeon's map">${uiIcon('brick-wall')} ${esc(d.name || 'Dungeon')}</button> <span class="dim small">${esc(DUNGEON_WHERE[d.where] || '')}</span></span>`).join('');
  return `<div class="field-label">Dungeons
      ${chips ? `<div class="entity-chip-row">${chips}</div>` : ''}
      <select data-hex-dungeon-place="${esc(mapId)}::${sel.q}::${sel.r}" title="Put a dungeon in this hex: it becomes the hex's Location, or takes the next open corner">
        <option value="">Put a dungeon here…</option>
        ${[...tops.values()].map((m) => `<option value="${esc(m.id)}">${esc(m.name || 'Dungeon')}</option>`).join('')}
        <option value="__new">＋ New dungeon</option>
      </select>
    </div>`;
}

function hexDetailPanel(doc, mapId, ui) {
  const sel = ui.hexcrawlSelectedHex;
  if (!sel) return '';
  const hex = getHex(doc, mapId, sel.q, sel.r);
  const loc = hex.locationEntityId ? getEntity(doc, hex.locationEntityId) : null;
  const surface = hexMapMode(listHexMaps(doc).find((m) => m.id === mapId)) !== 'starchart';
  const dungeonsHere = surface ? hexDungeons(doc, mapId, sel.q, sel.r) : [];
  // Rows shown in ENCOUNTER_VERTEX_ORDER's own narrative sequence (top-right,
  // clockwise — "the sequence the encounters are experienced in the hex,"
  // direct follow-up request), not raw array index order, even though the
  // clear button still addresses the real vertex index underneath.
  // Direct follow-up request: "add a clickable link to each encounter and
  // map it to a Conflict entity record... similar to how Location works"
  // — the linked Conflict (if any) shows as a real chip here too, same
  // discoverability the Location row above already has, alongside the
  // vertex button's own click-to-open on the map itself.
  const threatRows = ENCOUNTER_VERTEX_ORDER.map((i, seq) => {
    const threatKey = hex.threats[i];
    const t = threatKey ? findHexcrawlThreat(threatKey) : null;
    const cornerDungeon = t ? dungeonsHere.find((d) => d.where === 'corner' && d.corner === i) : null;
    // The corner's Location (the Locations menu), else its Encounter.
    const cornerPlace = t && !cornerDungeon && hex.vertexPlaces && hex.vertexPlaces[i] ? getEntity(doc, hex.vertexPlaces[i]) : null;
    const linkedConflict = cornerPlace || (t && hex.vertexConflicts[i] ? getEntity(doc, hex.vertexConflicts[i]) : null);
    // A filled row drags onto an empty one to move it to that corner.
    const corner = `${esc(mapId)}::${sel.q}::${sel.r}::${i}`;
    const dnd = t ? ` draggable="true" data-drag-hex-corner="${corner}" title="Drag onto an empty corner to move it"` : ` data-drop-hex-corner="${corner}"`;
    return `<div class="hex-detail-threat-row${t ? ' hex-corner-draggable' : ''}"${dnd}>
      <span class="dim small">${t ? `${uiIcon('grip-vertical')} ` : ''}Encounter ${seq + 1}</span>
      <span>${t ? `${markHtml(doc, t)} ${esc(t.label)}` : '—'}</span>
      ${cornerDungeon ? `<button type="button" class="chip sm" data-map-open="map:dungeoncrawl:${esc(cornerDungeon.mapId)}" title="Open this dungeon's map">${uiIcon('brick-wall')} ${esc(cornerDungeon.name || 'Dungeon')}</button>` : ''}
      ${linkedConflict ? `<button type="button" class="chip sm" data-open-entity="${esc(linkedConflict.id)}">${esc(linkedConflict.name || 'Unnamed')}</button>` : ''}
      ${t ? `<button type="button" class="icon-btn" data-hex-vertex-pick="${esc(mapId)}::${sel.q}::${sel.r}::${i}" title="${linkedConflict ? 'Change encounter' : 'Link an encounter'}" aria-label="${linkedConflict ? 'Change encounter' : 'Link an encounter'}">${uiIcon('pencil')}</button>` : ''}
      ${t ? `<button type="button" class="icon-btn" data-hex-detail-threat-clear="${esc(mapId)}::${sel.q}::${sel.r}::${i}" title="Clear">${uiIcon('x')}</button>` : ''}
    </div>`;
  }).join('');
  return `
    <div class="settings-group hex-detail-panel">
      <div class="section-head-row"><h3>Hex (${sel.q}, ${sel.r})</h3>
        <button type="button" class="icon-btn" data-hex-detail-close title="Close">${uiIcon('x')}</button>
      </div>
      <label class="field-label">${surface ? 'Geography' : 'Space'}
        <select data-hex-detail-geography="${esc(mapId)}::${sel.q}::${sel.r}">
          <option value="">— none —</option>
          ${(surface ? HEXCRAWL_GEOGRAPHY_ICONS : HEXCRAWL_STARCHART_GEOGRAPHY_ICONS).map((i) => `<option value="${esc(i.key)}" ${hex.geography === i.key ? 'selected' : ''}>${i.glyph} ${esc(i.label)}</option>`).join('')}
        </select>
      </label>
      ${surface ? '' : `<label class="field-label">Star or world
        <select data-hex-detail-body="${esc(mapId)}::${sel.q}::${sel.r}">
          <option value="">— none —</option>
          ${STARCHART_BODIES.map((b, n) => `${b.group && b.group !== (STARCHART_BODIES[n - 1] || {}).group ? `${n ? '</optgroup>' : ''}<optgroup label="${esc(b.group)}">` : ''}<option value="${esc(b.key)}" ${hex.body === b.key ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}${STARCHART_BODIES.some((b) => b.group) ? '</optgroup>' : ''}
        </select>
      </label>`}
      ${listEntities(doc, ['faction']).length ? `<label class="field-label">Turf
        <select data-hex-detail-turf="${esc(mapId)}::${sel.q}::${sel.r}">
          <option value="">— none —</option>
          ${listEntities(doc, ['faction']).map((f) => `<option value="${esc(f.id)}" ${hex.turfFactionId === f.id ? 'selected' : ''}>${esc(f.name || 'Unnamed')}</option>`).join('')}
        </select>
        ${(() => { const t = hexTurf(doc, hex); const f = t && t.source === 'location' ? getEntity(doc, t.factionId) : null; return f ? `<span class="dim small">From Factions: ${esc(f.name || 'A faction')} holds this hex’s Location.</span>` : ''; })()}
      </label>` : ''}
      <div class="field-label">Location
        ${loc
          ? `<div class="entity-chip-row"><button type="button" class="chip" data-open-entity="${esc(loc.id)}">${esc(loc.name || 'Unnamed')}</button>
              <button type="button" class="btn ghost sm" data-wiki-open="${esc(loc.id)}" title="Read this hex's wiki page">${uiIcon('book-open')} Open page</button>
              <button type="button" class="icon-btn" data-hex-detail-location-clear="${esc(mapId)}::${sel.q}::${sel.r}" title="Unlink">${uiIcon('x')}</button></div>
             ${placeHereHtml(doc, loc.id)}`
          : `<div class="entity-chip-row"><button type="button" class="btn ghost sm" data-hex-make-page="${esc(mapId)}::${sel.q}::${sel.r}" title="Make a wiki page for this hex and link it">${uiIcon('book-open')} Make a page</button>
             <button type="button" class="btn ghost sm" data-hex-detail-location-pick="${esc(mapId)}::${sel.q}::${sel.r}">${uiIcon('plus')} Link Location</button></div>`}
      </div>
      <div class="field-label">Encounters (6 corners)${threatRows}</div>
      ${surface ? hexDungeonsHtml(doc, mapId, sel, dungeonsHere) : ''}
      <div class="field-label">Lake
        ${hex.lake
          ? `<button type="button" class="btn ghost sm" data-hex-detail-lake-clear="${esc(mapId)}::${sel.q}::${sel.r}">Remove Lake</button>`
          : `<button type="button" class="btn ghost sm" data-hex-detail-lake-add="${esc(mapId)}::${sel.q}::${sel.r}">${uiIcon('plus')} Add Lake</button>`}
      </div>
      <div class="field-label">Rivers (${hex.rivers.length} segment${hex.rivers.length === 1 ? '' : 's'})
        ${hex.rivers.length
          ? `<button type="button" class="btn ghost sm" data-hex-detail-rivers-clear="${esc(mapId)}::${sel.q}::${sel.r}">Clear rivers on this hex</button>`
          : '<span class="dim small">None yet — arm the River tool and click two of this hex\'s borders.</span>'}
      </div>
      <div class="field-label">Roads (${hex.roads.length} segment${hex.roads.length === 1 ? '' : 's'})
        ${hex.roads.length
          ? `<button type="button" class="btn ghost sm" data-hex-detail-roads-clear="${esc(mapId)}::${sel.q}::${sel.r}">Clear roads on this hex</button>`
          : '<span class="dim small">None yet — arm the Road tool and click two of this hex\'s borders.</span>'}
      </div>
      <label class="field-label">Notes
        <textarea rows="3" data-hex-detail-notes="${esc(mapId)}::${sel.q}::${sel.r}" placeholder="Notes…">${esc(hex.notes || '')}</textarea>
      </label>
    </div>`;
}

// The Hexcrawl panel's header row, left of its ✕ (direct request,
// 2026-11-27): ＋ New Map as an icon, the maximize toggle, then the help as an
// ⓘ tooltip right beside ✕. shell.js's headExtraForDrawer passes the
// maximize button in.
const HEXCRAWL_HELP = "Pick a Geography or Location icon below, then click a hex to paint it — with Encounter armed, a click near one of a hex's corners puts an encounter there and offers to link (or create) an Encounter for the encounter that happens there, since one place can see many encounters over time. River: click one border, then another, to draw a segment between them; it keeps going into the next hex, and clicking an existing river line prompts to remove it. Lake: click a hex to add one, or click again for a new shape — rivers can connect to it from any border; remove one from the Hex Detail panel. Road: works just like River, but connects to a hex's own linked Location instead of a lake or the ocean. Link a Location entity to a hex from its Hex Detail (＋ Link Location), or, with Encounter armed, from the ＋ at its center; click a linked hex's center icon to open that entity. Click anywhere else on a hex to see/edit its details below the map. Scroll to pan, wheel to zoom.";
export function hexcrawlHeadExtra(maximizeHtml = '', align = 'end') {
  return `<button type="button" class="icon-btn" data-hexcrawl-add title="New Map" aria-label="New Map">${uiIcon('plus')}</button>${maximizeHtml}${helpTip(HEXCRAWL_HELP, { align })}`;
}

// A sci-fi map's kind (direct request, 2026-11-27): a planetary surface or a
// sector's star chart. It can change until a Location is placed on the map
// (the Location filter depends on it); after that it is shown, fixed.
function hexMapKindControl(doc, map) {
  if (!isSciFiPlaces(doc.settings)) return '';
  const chart = hexMapMode(map) === 'starchart';
  const sector = chart && map.sectorId ? getEntity(doc, map.sectorId) : null;
  const sectorChip = sector ? `<button type="button" class="chip sm" data-open-entity="${esc(sector.id)}" title="The sector this star chart charts">${uiIcon('sparkles')} ${esc(sector.name || 'Sector')}</button>` : '';
  if (map.mode && hexMapHasLocation(map)) {
    return `<span class="chip sm hexcrawl-kind" title="Fixed: a Location is placed on this map, and which Locations it takes depends on its kind">${chart ? `${uiIcon('star')} Star chart` : `${uiIcon('orbit')} Planetary surface`}</span>${sectorChip}`;
  }
  return `<select class="hexcrawl-kind" data-hexcrawl-mode="${esc(map.id)}" aria-label="Kind of map" title="A star chart takes planets, systems and other stellar objects; a planetary surface takes places on a world. Fixed once a Location is placed.">
      <option value="surface" ${chart ? '' : 'selected'}>🪐 Planetary surface</option>
      <option value="starchart" ${chart ? 'selected' : ''}>✦ Star chart</option>
    </select>${sectorChip}`;
}

// The panel reads: the header row (above), the row of open maps, then the
// map itself, led by its tools (direct request, 2026-11-27). The active map's
// tab is shown selected and carries its own ✎ rename and ✕ delete, so no
// separate row names the active map.
function hexcrawl(doc, ui = {}) {
  const maps = listHexMaps(doc);
  const active = getActiveHexMap(doc);
  const tabs = maps.map((m) => (active && active.id === m.id
    ? `<span class="hexcrawl-tab is-active" role="group" aria-label="${esc(m.name)}, the map shown">
        <button type="button" class="hexcrawl-tab-name" data-hexcrawl-select="${esc(m.id)}" aria-pressed="true">${hexMapMode(m) === 'starchart' ? `${uiIcon('star')} ` : ''}${esc(m.name)}</button>
        <button type="button" class="icon-btn" data-hexcrawl-rename-open="${esc(m.id)}" title="Rename map" aria-label="Rename map">${uiIcon('pencil')}</button>
        <button type="button" class="icon-btn" data-hexcrawl-remove="${esc(m.id)}" title="Delete this map" aria-label="Delete map">${uiIcon('x')}</button>
      </span>`
    : `<button type="button" class="hexcrawl-tab" data-hexcrawl-select="${esc(m.id)}" aria-pressed="false">${hexMapMode(m) === 'starchart' ? `${uiIcon('star')} ` : ''}${esc(m.name)}</button>`)).join('');
  const head = maps.length ? `<div class="battlemap-tabs hexcrawl-tabs">${tabs}</div>` : '';

  if (!active) return `${head}<p class="ws-placeholder">No hex maps yet: ＋ in the header makes one.</p>`;

  const cam = ui.hexcrawlCamera || { scale: 1, x: 0, y: 0 };
  return `${head}
    <div class="hexcrawl-palette">${hexMapKindControl(doc, active)}${hexcrawlPalette(ui, doc, active)}
      <span class="battlemap-camera-controls">
        <button type="button" class="icon-btn" data-hexcrawl-camera-zoom="out" title="Zoom out">${uiIcon('minus')}</button>
        <span class="hexcrawl-zoom-level" data-hexcrawl-zoom-level title="Zoom">${Math.round(cam.scale * 100)}%</span>
        <button type="button" class="icon-btn" data-hexcrawl-camera-zoom="in" title="Zoom in">${uiIcon('plus')}</button>
        <button type="button" class="icon-btn" data-hexcrawl-camera-reset title="Reset view">${uiIcon('rotate-ccw')}</button>
      </span>
    </div>
    <div class="hexcrawl-viewport ${hexMapMode(active) === 'starchart' ? 'hexcrawl-starchart ' : ''}${ui.hexcrawlPlacingIcon ? 'placing' : ''}" data-hexcrawl-canvas="${esc(active.id)}">
      <div class="hexcrawl-world" style="transform:translate(${cam.x}px,${cam.y}px) scale(${cam.scale})">
        ${hexcrawlGrid(doc, active.id, ui)}
      </div>
    </div>
    ${hexDetailPanel(doc, active.id, ui)}`;
}

// --- Dungeon Crawl (direct follow-up request: a 6x6 tile-grid randomizer
// matching FlexTale's FlexCrawl Toolkit, built from the real owned PDF +
// sample tile images under requirements/FlexTale/ — see data/
// dungeonCrawlTiles.js's own doc comment for sourcing detail and
// domain/dungeonCrawls.js's for the grid/rotation math) -------------------
// Distinct from both battlemap() (freeform 0-1 fractional canvas) and
// hexcrawl() (unbounded pan/zoom hex grid) above: a FIXED 6x6 square grid
// that fits on screen outright, same "no camera needed" posture as
// worldTrackerGrid just below. Built one Tile at a time from an empty
// board via three ephemeral (not persisted) UI states read off `ui`:
// `dungeonCrawlPending` ({mapId,x,y,archetypeKey,rotation} — a Tile picked
// but not yet committed, shown with its 4 corner-rotate buttons + a center
// commit button) and `dungeonCrawlSelected` ({mapId,x,y} — a committed
// Tile whose details are open below the grid).
// Direct follow-up request: "The floor levels dropdown should be an icon
// of several stacked rectangles representing levels or floors. the
// dropdown would appear when clicking the icon." A real native <select>
// is kept underneath (same onChange handler, same data attribute, every
// OS's own accessible picker) — only its visible presentation changes: an
// absolutely-positioned, fully transparent <select> sits over a small
// decorative "stacked rectangles" glyph, so a click/tap anywhere on the
// icon opens the real dropdown (styles/cockpit.css's .dc-floor-icon).
function dcFloorStackIconSvg() {
  return `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
    <rect x="3" y="3.5" width="14" height="5" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <rect x="6" y="10" width="14" height="5" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <rect x="9" y="16.5" width="14" height="5" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.6"/>
  </svg>`;
}

function dungeoncrawl(doc, ui = {}) {
  const maps = listDungeonMaps(doc);
  const active = getActiveDungeonMap(doc);
  // Direct follow-up request: "The tooltip must be on the top row right-
  // aligned from the title 'Dungeon Crawl'" — the toggle itself now lives
  // in shell.js's headExtraForDrawer (same relocation Guide/Documents
  // already use), right beside the drawer chrome's own title; this is
  // just the text it reveals, same as those two.
  const head = helpBody('dungeoncrawl-intro', 'Click the glowing + to place the next Tile — the very first one is always an Entrance; every one after that picks a random Tile from the current pack and shows it pending. Touch any of its 4 corners to rotate it 90°, then click its center to commit. Double-click (or long-press on mobile) an already-placed Tile to reopen it for re-rotating. Click a placed Tile once to see a bigger, zoomable view of it below the grid — handy for reading secret-door and encounter-zone markings. "Merge Tiles" lets you select two or more already-placed, adjacent Tiles forming a rectangle and combine them into one bigger Room. The tile format (Pack) is chosen once, when the map is created, and can\'t be changed afterward. "Link Location" ties this map to a real Location (or creates a new one) — once linked, the Location appears below as a chip; click it to open that entity\'s own record, where this map in turn appears as a link back. A Stairs Down Tile\'s own detail panel can create — and later jump back to — a linked floor below it; once a dungeon has more than one floor, the stacked-rectangles icon opens a Floor switcher. The Dressing dropdown arms a door/secret door/portcullis/stairs/pillar/tree trunk/chest/campfire marker — click a placed Tile (small grid or the big view below) to drop it on that Tile\'s own invisible 12x12 grid (each square = 5\', the book\'s own real Tile scale); DOUBLE-click a placed marker, then confirm, to remove it.', ui);

  if (!maps.length) {
    return `${head}
    <div class="battlemap-toolbar">
      <button type="button" class="btn ghost sm" data-dungeoncrawl-add>${uiIcon('plus')} New Map</button>
    </div>
    <p class="ws-placeholder">No Dungeon Crawl maps yet — create one to get started.</p>`;
  }
  if (!active) return head; // unreachable in practice (maps.length>0 implies getActiveDungeonMap resolves one), defensive only

  const mergeMode = !!ui.dungeonCrawlMergeMode;
  const mergeSelection = ui.dungeonCrawlMergeSelection || new Set();
  const mergeRect = mergeMode ? computeMergeRectangle([...mergeSelection].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; })) : null;
  // Direct follow-up request: "link map records to a location using the
  // look up feature... allow multiple map grids as different floors
  // related to the same map that you can select from a drop down." The
  // Floor icon only appears once this map actually HAS siblings — a
  // brand-new, never-floor-split map shows no switcher at all rather than
  // a pointless single-option one. Direct follow-up request: "The name of
  // the floor must be editable" — each floor option now shows that
  // floor's own real (already freely renamable, via the pencil icon)
  // name, with its structural Ground Floor/Floor N/B-N label alongside
  // for orientation, rather than just the generic structural label alone.
  const linkedLocation = active.locationEntityId ? getEntity(doc, active.locationEntityId) : null;
  const floors = listDungeonFloors(doc, active.floorGroupId);
  const floorIcon = floors.length > 1
    ? `<label class="icon-btn dc-floor-icon" title="Switch floor — same dungeon, a different level of it">
        ${dcFloorStackIconSvg()}
        <select class="dc-floor-select-native" data-dungeoncrawl-floor-select="${esc(active.id)}">
          ${floors.map((f) => `<option value="${esc(f.id)}" ${f.id === active.id ? 'selected' : ''}>${esc(f.name)} (${esc(floorLabel(f.floorIndex))})</option>`).join('')}
        </select>
      </label>`
    : '';
  const armedDressing = ui.dungeonCrawlArmedDressing || '';
  const dressingOptions = DUNGEON_DRESSING_ICONS.map((d) => `<option value="${esc(d.key)}" ${d.key === armedDressing ? 'selected' : ''}>${d.glyph} ${esc(d.label)}</option>`).join('');
  // Direct follow-up request: "Replace the chips showing the maps with a
  // dropdown selecting the active map. Next to the dropdown is a pencil
  // icon to edit the map name. To the right of that is the Dressing
  // dropdown and an icon showing Merge for merging the tiles." — those
  // four, in that exact order; Floor/+New/Delete (not part of that
  // explicit sequence) trail after Merge rather than breaking it up.
  const mapOptions = maps.map((m) => `<option value="${esc(m.id)}" ${m.id === active.id ? 'selected' : ''}>${esc(dungeonMapName(doc, m))}</option>`).join('');
  // The map's controls, links and floor plan fold away under one header
  // above the tiles (direct request, 2026-12-25), to leave room for the map.
  // Collapsed, the header still names the map.
  const toolsCollapsed = (ui.collapsedActorGroups || new Set()).has('dungeoncrawl:tools');
  const toolsHead = `<div class="section-head-row dc-tools-head"><button type="button" class="field-label-static actor-group-toggle" data-actor-group-toggle="dungeoncrawl:tools" aria-expanded="${!toolsCollapsed}">${toolsCollapsed ? uiIcon('chevron-right') : uiIcon('chevron-down')} Map tools${toolsCollapsed ? ` <span class="dim small">${esc(dungeonMapName(doc, active))}</span>` : ''}</button></div>`;
  return `${head}
    ${toolsHead}
    ${toolsCollapsed ? '' : `<div class="dc-tools">
    <div class="battlemap-toolbar">
      <select data-dungeoncrawl-select title="Switch map">${mapOptions}</select>
      <button type="button" class="icon-btn" data-dungeoncrawl-rename-open="${esc(active.id)}" title="${linkedLocation && !(active.floorIndex || 0) ? 'Rename this dungeon (renames its Location, where its name lives)' : 'Rename map'}" aria-label="Rename">${uiIcon('pencil')}</button>
      <select data-dungeoncrawl-dressing-arm title="Pick a dungeon-dressing object, then click a placed Tile to drop it on its 12x12 grid">
        <option value="">＋ Dressing…</option>
        ${dressingOptions}
      </select>
      <button type="button" class="icon-btn ${mergeMode ? 'active' : ''}" data-dungeoncrawl-merge-toggle title="${mergeMode ? 'Merge mode on — select two or more adjacent placed Tiles forming a rectangle, then confirm' : 'Merge Tiles — select two or more adjacent placed Tiles forming a rectangle and combine them into one bigger Room'}">${mergeMode ? uiIcon('check') : uiIcon('combine')}</button>
      ${floorIcon}
      <button type="button" class="icon-btn" data-dungeoncrawl-add title="New Map">${uiIcon('plus')}</button>
      <button type="button" class="icon-btn" data-dungeoncrawl-remove="${esc(active.id)}" title="Delete this map" aria-label="Delete map">${uiIcon('trash-2')}</button>
      <button type="button" class="icon-btn dc-popout-btn" data-dungeoncrawl-popout title="Open in its own window (stays linked to this one)" aria-label="Open in its own window">${uiIcon('external-link')}</button>
      ${mergeMode && mergeRect ? `<button type="button" class="btn sm" data-dungeoncrawl-merge-commit="${esc(active.id)}">${uiIcon('check')} Merge ${mergeSelection.size} Tiles into a Room</button>` : ''}
      ${mergeMode ? `<button type="button" class="btn ghost sm" data-dungeoncrawl-merge-cancel>${uiIcon('x')} Cancel</button>` : ''}
    </div>
    <div class="entity-chip-row dc-location-row">
      ${linkedLocation
        ? `<button type="button" class="entity-chip" data-open-entity="${esc(linkedLocation.id)}" title="Open ${esc(linkedLocation.name || 'Unnamed')}">${uiIcon('map-pin')} ${esc(linkedLocation.name || 'Unnamed')}</button>
           <button type="button" class="icon-btn" data-dungeoncrawl-location-unlink="${esc(active.id)}" title="Unlink Location">${uiIcon('x')}</button>`
        : `<button type="button" class="chip sm" data-dungeoncrawl-location-link="${esc(active.id)}" title="Link this map to a Location (or create one)">${uiIcon('map-pin')} Link Location</button>`}
      ${(() => {
        // This floor's own wiki page (design/WIKI-ROADMAP.md W3).
        const level = active.levelEntityId ? getEntity(doc, active.levelEntityId) : null;
        return level
          ? `<button type="button" class="entity-chip" data-wiki-open="${esc(level.id)}" title="Read this floor's wiki page">${uiIcon('book-open')} ${esc(level.name || 'Floor')}</button>`
          : `<button type="button" class="chip sm" data-dungeoncrawl-floor-page="${esc(active.id)}" title="Make a wiki page for this floor${linkedLocation ? ', inside the dungeon’s page' : ''}">${uiIcon('book-open')} Make a floor page</button>`;
      })()}
      ${dungeonHexes(doc, active.id).map((h) => `<button type="button" class="chip sm" data-map-open="map:hexcrawl:${esc(h.hexMapId)}:${h.q},${h.r}" title="Show this dungeon's hex on ${esc(h.mapName || 'the hex map')}">${uiIcon('hexagon')} Hex ${h.q},${h.r}</button>`).join('')}
    </div>
    ${dungeonFloorPlanHtml(active)}
    </div>`}
    ${mergeMode ? `<p class="dim small">${mergeSelection.size === 0 ? 'Click two or more adjacent, already-placed Tiles to select them.' : mergeRect ? `${mergeSelection.size} Tiles selected — forms a valid ${mergeRect.w}×${mergeRect.h} rectangle.` : `${mergeSelection.size} Tiles selected — must form a solid rectangle with no gaps before they can be merged.`}</p>` : ''}
    ${armedDressing ? `<p class="dim small">Click anywhere on a placed Tile (small grid or the big view below) to drop a ${esc((findDungeonDressingIcon(armedDressing) || {}).label || armedDressing)} there — it snaps to the nearest 5' square. Double-click (then confirm) a placed dressing icon to remove it.</p>` : ''}
    ${dungeonNeedsEntrance(active) && !ui.dungeonCrawlPending
      ? `<div class="dc-entrance-alert" role="alert">${ui.dungeonCrawlConvertEntrance
          ? `<span>Tap the Tile that becomes the entrance.</span> <button type="button" class="btn ghost sm" data-dungeoncrawl-entrance-convert-cancel>Cancel</button>`
          : `<span>${uiIcon('triangle-alert')} This map has no entrance: there is no other way in.</span>
             <button type="button" class="btn sm" data-dungeoncrawl-entrance-place="${esc(active.id)}">${uiIcon('door-open')} Place a new entrance</button>
             <button type="button" class="btn ghost sm" data-dungeoncrawl-entrance-convert>Make a Tile the entrance</button>`}</div>`
      : ''}
    <div class="dungeoncrawl-grid">${dungeoncrawlCells(doc, active, ui)}</div>
    ${dungeoncrawlTileDetail(doc, active, ui)}`;
}

// The floor's theme and plan (direct request, 2026-12-07): what this floor
// is for, the rooms that job needs (ticked once one is on the map), its
// rules, and who lives here. Folded away until opened.
function dungeonFloorPlanHtml(map) {
  const plan = map.floorPlan;
  const themeSelect = `<label class="field-label sm dc-theme-pick">Theme
      <select data-dungeoncrawl-theme="${esc(map.id)}">
        <option value="">No theme</option>
        ${DUNGEON_THEMES.map((t) => `<option value="${esc(t.key)}" ${map.theme === t.key ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
      </select>
    </label>`;
  if (!plan) return `<div class="dc-floor-plan">${themeSelect}</div>`;
  const placed = new Set(Object.values(map.tiles || {}).map((t) => t && t.archetypeKey));
  return `<div class="dc-floor-plan">
    ${themeSelect}
    <details class="dc-floor-plan-body">
      <summary><b>${esc(plan.label)}</b>: ${esc(plan.purpose)}</summary>
      <button type="button" class="btn ghost sm" data-dungeoncrawl-plan-reroll="${esc(map.id)}" title="Roll a new purpose and new denizens for this floor">${uiIcon('dices')} Roll a new plan</button>
      <p class="field-label sm">Rooms this floor needs</p>
      <ul class="dc-plan-list">${plan.rooms.map((r) => `<li>${placed.has(r.tileKey) ? uiIcon('check') : uiIcon('circle')} <b>${esc(r.name)}</b>: ${esc(r.role)}</li>`).join('')}</ul>
      <p class="field-label sm">Rules on this floor</p>
      <ul class="dc-plan-list">${plan.rules.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="field-label sm">Who lives here</p>
      <ul class="dc-plan-list">
        <li><b>${esc(plan.major.name)}</b> (rules this floor): ${esc(plan.major.role)}</li>
        ${plan.supporting.map((s) => `<li><b>${esc(s.name)}</b>: ${esc(s.role)}</li>`).join('')}
      </ul>
    </details>
  </div>`;
}

function dungeoncrawlCells(doc, map, ui) {
  const pending = ui.dungeonCrawlPending && ui.dungeonCrawlPending.mapId === map.id ? ui.dungeonCrawlPending : null;
  const appendCells = pending ? [] : computeDungeonAppendCells(map, ALL_DUNGEON_CRAWL_ARCHETYPES);
  const appendSet = new Set(appendCells.map((c) => `${c.x},${c.y}`));
  const pack = findDungeonCrawlPack(map.pack);
  const selected = ui.dungeonCrawlSelected && ui.dungeonCrawlSelected.mapId === map.id ? ui.dungeonCrawlSelected : null;
  const mergeMode = !!ui.dungeonCrawlMergeMode;
  const mergeSelection = ui.dungeonCrawlMergeSelection || new Set();
  let out = '';
  for (let y = 0; y < DUNGEON_GRID_SIZE; y++) {
    for (let x = 0; x < DUNGEON_GRID_SIZE; x++) {
      const k = `${x},${y}`;
      const isPending = pending && pending.x === x && pending.y === y;
      const tile = getDungeonTile(doc, map.id, x, y);
      // A cell covered by a merged Room (domain/dungeonCrawls.js's
      // mergeDungeonTilesIntoRoom) renders ONCE, at its own top-left
      // (anchor) corner, spanning the Room's full footprint via plain CSS
      // Grid column/row spans — every OTHER cell it covers is skipped
      // entirely (not even an empty placeholder), and CSS Grid's own
      // auto-placement algorithm flows the rest of the board around that
      // span correctly on its own.
      if (tile && tile.room) {
        if (tile.room.x !== x || tile.room.y !== y) continue; // not the anchor — already covered by it
        const isSel = selected && selected.x === x && selected.y === y;
        out += `<button type="button" class="dungeoncrawl-cell filled dc-room ${isSel ? 'sel' : ''}" style="grid-column:span ${tile.room.w};grid-row:span ${tile.room.h};aspect-ratio:${tile.room.w}/${tile.room.h};" data-dungeoncrawl-cell="${map.id},${x},${y}" title="Room (${tile.room.w}×${tile.room.h})">
          ${dungeonBigRoomArtHtml(pack)}
        </button>`;
        continue;
      }
      if (isPending) {
        const arch = findDungeonCrawlArchetype(pending.archetypeKey);
        out += `<div class="dungeoncrawl-cell pending" data-dungeoncrawl-cell="${map.id},${x},${y}">
          ${dungeonTileArtHtml(arch, pack, pending.rotation)}
          <button type="button" class="dc-corner dc-corner-tl" data-dungeoncrawl-rotate="${map.id},${x},${y}" title="Rotate 90°" aria-label="Rotate"></button>
          <button type="button" class="dc-corner dc-corner-tr" data-dungeoncrawl-rotate="${map.id},${x},${y}" title="Rotate 90°" aria-label="Rotate"></button>
          <button type="button" class="dc-corner dc-corner-bl" data-dungeoncrawl-rotate="${map.id},${x},${y}" title="Rotate 90°" aria-label="Rotate"></button>
          <button type="button" class="dc-corner dc-corner-br" data-dungeoncrawl-rotate="${map.id},${x},${y}" title="Rotate 90°" aria-label="Rotate"></button>
          <button type="button" class="dc-commit" data-dungeoncrawl-commit="${map.id},${x},${y}" title="Commit this Tile" aria-label="Commit">${uiIcon('check')}</button>
          <button type="button" class="dc-reroll" data-dungeoncrawl-reroll="${map.id},${x},${y}" title="Pick a different random Tile" aria-label="Reroll">${uiIcon('dices')}</button>
          ${tile
            // Editing a Tile already on the map (long press / double-click):
            // ✕ deletes it (direct request, 2026-11-26); ✓ keeps it as it was.
            ? `<button type="button" class="dc-cancel" data-dungeoncrawl-delete-pending="${map.id},${x},${y}" title="Delete this Tile" aria-label="Delete this Tile">${uiIcon('x')}</button>`
            : `<button type="button" class="dc-cancel" data-dungeoncrawl-cancel="${map.id},${x},${y}" title="Cancel" aria-label="Cancel">${uiIcon('x')}</button>`}
        </div>`;
      } else if (tile) {
        const arch = findDungeonCrawlArchetype(tile.archetypeKey);
        const isSel = selected && selected.x === x && selected.y === y;
        const isMergeSel = mergeMode && mergeSelection.has(k);
        const title = arch ? `${arch.label}${arch.stairs ? ' (Stairs Down)' : ''}` : '';
        // A plain <div> (not <button>, like every OTHER filled cell here)
        // — direct follow-up request's dressing icons each need their own
        // nested, independently-clickable remove button (dungeon
        // DressingOverlayHtml below), and a <button> can't legally contain
        // another <button>. role="button"/tabindex keep it keyboard-
        // reachable despite not being a real button element.
        out += `<div class="dungeoncrawl-cell filled ${isSel ? 'sel' : ''} ${isMergeSel ? 'merge-sel' : ''}" role="button" tabindex="0" data-dungeoncrawl-cell="${map.id},${x},${y}" title="${esc(title)}">
          ${arch ? dungeonTileArtHtml(arch, pack, tile.rotation) : ''}
          ${dungeonContentDotsHtml(tile)}
          ${dungeonDressingOverlayHtml(tile, map.id, x, y)}
        </div>`;
      } else if (appendSet.has(k) && !mergeMode) {
        out += `<button type="button" class="dungeoncrawl-cell append" data-dungeoncrawl-append="${map.id},${x},${y}" title="Place the next Tile here">${uiIcon('plus')}</button>`;
      } else {
        // Direct follow-up request: "allow an unused cell in dungeon crawl
        // to be selected from a double click or long press on mobile to
        // add another tile where an entrance is not automatically
        // apparent in the case of a secret door being revealed through
        // gameplay and now there might be an adjacent chamber or tunnel."
        // computeDungeonAppendCells only ever offers the "+" handle next
        // to an already-OPEN edge (appendSet above) — a cell behind a
        // Tile's own CLOSED edge (exactly the secret-door case) has no
        // other way in at all without this. A single click/tap still does
        // nothing here (the shared dcCell handler, shell.js, only reacts
        // to the SAME double-click/long-press gesture the reactivate-a-
        // placed-Tile flow already uses), so an ordinary empty cell stays
        // inert until the GM deliberately double-clicks/long-presses it.
        out += `<div class="dungeoncrawl-cell empty" role="button" tabindex="0" data-dungeoncrawl-cell="${map.id},${x},${y}" title="Double-click (or long-press on mobile) to place a Tile here — e.g. a passage revealed by a secret door"></div>`;
      }
    }
  }
  return out;
}

/** Renders one Tile's art, rotated, sized to fill its parent (the small
 *  grid cell's own absolute-inset:0 layering, see .dungeoncrawl-tile-art)
 *  — an <img> of our own drawing for the `dungeon` pack, or a generated
 *  inline <svg> for `cave`/`forest`. The whole element is rotated. */
function dungeonTileArtHtml(archetype, pack, rotation) {
  if (!archetype) return '';
  const rot = Number(rotation) || 0;
  if (archetype.entrance && pack.kind !== 'image') {
    return `<div class="dungeoncrawl-tile-art" style="transform:rotate(${rot}deg)">${dungeonEntranceSvg(pack)}</div>`;
  }
  if (pack.kind === 'image') {
    return `<img class="dungeoncrawl-tile-art" src="./${pack.imageDir}/${esc(archetype.key)}.svg" alt="${esc(archetype.label)}" draggable="false" style="transform:rotate(${rot}deg)">`;
  }
  return `<div class="dungeoncrawl-tile-art" style="transform:rotate(${rot}deg)">${dungeonProceduralTileSvg(archetype, pack)}</div>`;
}

/** The big, zoomable Tile Detail view's own art — direct follow-up
 *  request: "allow zoom capability to read markings like secret doors and
 *  color coded encounter zones." For the `dungeon` pack this swaps in the
 *  GM picture (pack.imageFullDir), with hidden rooms and secret doors; the two procedural packs
 *  have no separate "full" asset at all (their SVG is already generated
 *  fresh and scales to any size with zero quality loss), so they just
 *  reuse the exact same render as the small grid cell. Sized to fill
 *  whatever box the caller gives it (no absolute positioning, unlike
 *  dungeonTileArtHtml above) since the Tile Detail panel controls its own
 *  zoom level via a plain CSS width percentage on the PARENT element. */
function dungeonTileDetailArtHtml(archetype, pack, rotation, secrets = true) {
  if (!archetype) return '';
  const rot = Number(rotation) || 0;
  if (archetype.entrance && pack.kind !== 'image') {
    return `<div class="dc-detail-art-inner" style="transform:rotate(${rot}deg)">${dungeonEntranceSvg(pack)}</div>`;
  }
  if (pack.kind === 'image') {
    // The GM picture shows the secret doors and hidden rooms; a tile with
    // them turned off shows the plain picture here too.
    const dir = (secrets && pack.imageFullDir) || pack.imageDir;
    return `<img class="dc-detail-art-inner" src="./${dir}/${esc(archetype.key)}.svg" alt="${esc(archetype.label)}" style="transform:rotate(${rot}deg)">`;
  }
  return `<div class="dc-detail-art-inner" style="transform:rotate(${rot}deg)">${dungeonProceduralTileSvg(archetype, pack)}</div>`;
}

// Direct follow-up request: "have an invisible 1" grid overlay to each tile
// that will allow graphic objects to snap to the grid... doors, secret
// doors, porcullis, stairs up or down, pillars, tree trunks, chests,
// campfires... This would also be seen on the enlarged image in the lower
// section below the map." Renders every dressing object already placed on
// this Tile (tile.dressing, domain/dungeonCrawls.js) as a small glyph
// absolutely-positioned by percentage (gx/gy out of data/
// dungeonCrawlDressing.js's DUNGEON_TILE_GRID_SIZE) — percentage, not a
// pixel offset, is what makes the EXACT SAME markup/data read correctly at
// both the tiny grid cell's own size AND the Tile Detail panel's big
// zoomed view, no separate "detail view" variant needed. Each one is its
// own small button (data-dungeoncrawl-dressing-remove) so clicking it
// removes it — shell.js's placement click handlers (both the small grid's
// dcCell and the big view's own data-dungeoncrawl-detail-place) are
// checked AFTER this more specific target, so clicking an existing icon
// never also places a new one underneath it.
// A tile's rolled content (domain/dungeonCrawls.js rollDungeonTileContent):
// one dot in each kind's color, turned with the tile. Only the roll button
// changes them; a dot can't be clicked, moved or removed.
function dungeonContentDotsHtml(tile) {
  const dots = dungeonContentDots(tile);
  // Kinds can share a square, so dots in the same square sit side by side.
  const inSquare = (d) => dots.filter((o) => o.gx === d.gx && o.gy === d.gy);
  return dots.map((d) => {
    const c = DUNGEON_CONTENT_CATEGORIES.find((k) => k.key === d.category);
    if (!c) return '';
    const same = inSquare(d); const i = same.indexOf(d);
    const shift = same.length > 1 ? (i - (same.length - 1) / 2) * 0.45 : 0;
    const left = ((d.gx + 0.5 + shift) / DUNGEON_TILE_GRID_SIZE) * 100;
    const top = ((d.gy + 0.5) / DUNGEON_TILE_GRID_SIZE) * 100;
    return `<span class="dc-content-dot" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;background:${c.swatch}" aria-hidden="true"></span>`;
  }).join('');
}

function dungeonDressingOverlayHtml(tile, mapId, x, y) {
  const items = (tile && Array.isArray(tile.dressing)) ? tile.dressing : [];
  if (!items.length) return '';
  return items.map((d) => {
    const icon = findDungeonDressingIcon(d.iconKey);
    if (!icon) return '';
    const leftPct = ((d.gx + 0.5) / DUNGEON_TILE_GRID_SIZE) * 100;
    const topPct = ((d.gy + 0.5) / DUNGEON_TILE_GRID_SIZE) * 100;
    return `<button type="button" class="dc-dressing-icon${icon.secret ? ' secret' : ''}" style="left:${leftPct.toFixed(2)}%;top:${topPct.toFixed(2)}%;" data-dungeoncrawl-dressing-remove="${mapId},${x},${y},${esc(d.id)}" title="${esc(icon.label)} — double-click, then confirm, to remove">${mapArt(icon.key) || icon.glyph}</button>`;
  }).join('');
}

// Generic edges/chamber/stairs -> SVG renderer shared by BOTH procedural
// packs (`cave`/`forest`) — only `pack.palette`'s three colors differ
// between them, so re-skinning a map between them (or even back to
// `dungeon`) never touches a placed Tile's own stored layout.
function dungeonProceduralTileSvg(archetype, pack) {
  const { edges, chamber, stairs } = archetype;
  const { floor, wall, decor } = pack.palette;
  const half = chamber ? 34 : 15;
  const lo = 50 - half; const hi = 50 + half;
  const armPath = (dir) => {
    if (dir === 'N') return `M${lo},${lo} L${hi},${lo} L${hi},0 L${lo},0 Z`;
    if (dir === 'S') return `M${lo},${hi} L${hi},${hi} L${hi},100 L${lo},100 Z`;
    if (dir === 'E') return `M${hi},${lo} L100,${lo} L100,${hi} L${hi},${hi} Z`;
    return `M${lo},${lo} L0,${lo} L0,${hi} L${lo},${hi} Z`; // W
  };
  let arms = '';
  for (const dir of ['N', 'E', 'S', 'W']) { if (edges[dir]) arms += `<path d="${armPath(dir)}" fill="${floor}"/>`; }
  const dot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${decor}"/>`;
  const decorDots = dot(10, 10) + dot(90, 10) + dot(10, 90) + dot(90, 90);
  const stairsMark = stairs
    ? `<g stroke="${wall}" stroke-width="2.2" stroke-linecap="round"><line x1="38" y1="42" x2="62" y2="42"/><line x1="40" y1="48" x2="60" y2="48"/><line x1="42" y1="54" x2="58" y2="54"/><line x1="44" y1="60" x2="56" y2="60"/></g>`
    : '';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
    <rect x="0" y="0" width="100" height="100" fill="${wall}"/>
    <path d="M${lo},${lo} L${hi},${lo} L${hi},${hi} L${lo},${hi} Z" fill="${floor}"/>
    ${arms}${decorDots}${stairsMark}
  </svg>`;
}

// The Entrance Archetype's own art (data/dungeonCrawlTiles.js's
// DUNGEON_CRAWL_ENTRANCE_ARCHETYPE) — direct follow-up request: "start the
// first tile with an entrance such as a door, cave, or stairs." Reuses the
// same floor/wall palette every procedural Tile does (`pack.palette`, or
// DUNGEON_ROOM_FALLBACK_PALETTE for a pack with no `palette`), but
// always draws its own icon rather than delegating to
// dungeonProceduralTileSvg — the icon itself is pack-specific (a stone
// doorway/cave mouth/flight of steps, one per pack, matching the user's own
// 3 named examples) rather than driven by edges/chamber/stairs flags the
// way an ordinary Archetype's art is.
function dungeonEntranceSvg(pack) {
  const palette = pack.palette || DUNGEON_ROOM_FALLBACK_PALETTE;
  const { floor, wall } = palette;
  const half = 15; const lo = 50 - half; const hi = 50 + half;
  const westArm = `M${lo},${lo} L0,${lo} L0,${hi} L${lo},${hi} Z`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
    <rect x="0" y="0" width="100" height="100" fill="${wall}"/>
    <path d="M${lo},${lo} L${hi},${lo} L${hi},${hi} L${lo},${hi} Z" fill="${floor}"/>
    <path d="${westArm}" fill="${floor}"/>
    ${dungeonEntranceIconSvg(pack.key, wall, floor)}
  </svg>`;
}

function dungeonEntranceIconSvg(packKey, wall, floor) {
  if (packKey === 'cave') {
    // A jagged, irregular cave-mouth opening.
    return `<path d="M35,30 Q40,15 50,18 Q60,14 66,28 Q72,40 62,46 Q50,52 40,45 Q30,40 35,30 Z" fill="${floor}" stroke="${wall}" stroke-width="2"/>`;
  }
  if (packKey === 'forest') {
    // A short flight of steps up to the surface/clearing.
    return `<g fill="none" stroke="${wall}" stroke-width="2.6" stroke-linecap="round">
      <line x1="30" y1="58" x2="48" y2="58"/>
      <line x1="38" y1="48" x2="56" y2="48"/>
      <line x1="46" y1="38" x2="64" y2="38"/>
      <line x1="54" y1="28" x2="72" y2="28"/>
    </g>`;
  }
  // `dungeon` (and the fallback for any future pack) — a simple arched
  // stone doorway.
  return `<path d="M38,58 L38,32 Q38,16 50,16 Q62,16 62,32 L62,58" fill="none" stroke="${wall}" stroke-width="3.2"/>
    <line x1="50" y1="18" x2="50" y2="58" stroke="${wall}" stroke-width="1.6"/>`;
}

// A merged multi-Tile Room's own art (domain/dungeonCrawls.js's
// mergeDungeonTilesIntoRoom) — direct follow-up request: "replace them
// with a larger tile that gives a bigger room." There's no drawing
// for an arbitrarily-sized merged footprint (every Archetype picture is
// exactly one Tile square), so this always renders as a plain floor-
// colored rectangle with corner decoration, regardless of which pack is
// active — `dungeon` falls back to DUNGEON_ROOM_FALLBACK_PALETTE since it
// has no `palette` of its own. Deliberately simple/undetailed (no wall
// openings drawn) since a merged Room no longer corresponds to any one
// Archetype's own connector layout — its TRUE outer openings still work
// for Tile-append purposes (domain/dungeonCrawls.js's own doc comment
// explains why), they're just not re-drawn here.
function dungeonBigRoomArtHtml(pack) {
  const { floor, wall, decor } = pack.palette || DUNGEON_ROOM_FALLBACK_PALETTE;
  const dot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="3" fill="${decor}"/>`;
  return `<div class="dungeoncrawl-tile-art dc-room-art">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect x="0" y="0" width="100" height="100" fill="${wall}"/>
      <rect x="4" y="4" width="92" height="92" rx="2" fill="${floor}"/>
      ${dot(10, 10)}${dot(90, 10)}${dot(10, 90)}${dot(90, 90)}
    </svg>
  </div>`;
}

// The tile's content: a button that rolls it, what each roll gave, and for
// each kind that is there, its oracle lines (an NPC encounter links to the NPC).
function dungeonContentLegendHtml(doc, tile, mapId, x, y) {
  if (!tile || !canRollDungeonContent(tile.archetypeKey)) return '';
  const results = (tile.content && Array.isArray(tile.content.results)) ? tile.content.results : [];
  const odds = (c) => (dungeonContentPresentOn(c.key) === 5 ? '5 or 6' : '6');
  const outcome = (c) => {
    const r = results.find((x) => x.category === c.key);
    if (!r) return '';
    if (!r.place) return `rolled ${r.presence}: not here`;
    return isDungeonContentPresent(r) ? `rolled ${r.presence}, then ${r.place}: here` : `rolled ${r.presence}, then ${r.place}: no square ${r.place}, so not here`;
  };
  const details = (c) => {
    const r = results.find((x) => x.category === c.key);
    if (!isDungeonContentPresent(r) || !Array.isArray(r.details) || !r.details.length) return '';
    const npc = r.npcId ? getEntity(doc, r.npcId) : null;
    // Each line is an oracle button: press it to roll that line again.
    const lines = r.details.map((d) => {
      const reroll = `<button type="button" class="btn ghost sm dc-oracle-btn" data-dungeoncrawl-reroll-line="${mapId},${x},${y},${c.key},${esc(d.label)}" title="Roll ${esc(d.label)} again">${uiIcon('dices')} <span class="dim">${esc(d.label)}:</span> ${d.label === 'Who' && npc ? '' : esc(d.text)}</button>`;
      const npcChip = d.label === 'Who' && npc
        ? ` <button type="button" class="entity-chip" data-open-entity="${esc(npc.id)}" title="Open ${esc(npc.name || d.text)}">${esc(npc.name || d.text)}</button>`
        : '';
      return `<li>${reroll}${npcChip}</li>`;
    }).join('');
    const rules = r.rules ? `<li class="dim small">${esc(r.rules)}: ${esc(r.note || '')}</li>` : '';
    // Kept on the Location the tile belongs to (direct request, 2026-12-24);
    // the Journal only when the tile has no Location yet.
    const placeId = dungeonContentPlaceId(doc, mapId, x, y);
    const place = placeId ? getEntity(doc, placeId) : null;
    const journal = place
      ? `<li><button type="button" class="btn ghost sm" data-dungeoncrawl-content-place="${mapId},${x},${y},${c.key}" title="Add it to ${esc(place.name || 'its Location')}'s record, under ${esc(c.label)}">${uiIcon('map-pin')} Add ${esc(c.label)} to ${esc(place.name || 'its Location')}</button></li>`
      : `<li><button type="button" class="btn ghost sm" data-dungeoncrawl-content-journal="${mapId},${x},${y},${c.key}" title="This tile has no Location yet: link one to keep this on its record">${uiIcon('book-open')} Add ${esc(c.label)} to Journal</button></li>`;
    return `<ul class="dc-content-details">${lines}${rules}${journal}</ul>`;
  };
  return `<div class="dc-content-legend">
    <p class="field-label sm">Dynamic Content</p>
    <button type="button" class="btn sm" data-dungeoncrawl-roll-content="${mapId},${x},${y}">${uiIcon('dices')} ${results.length ? 'Roll content again' : 'Roll content'}</button>${helpTip('Roll content rolls 1d6 for each kind below. On the number shown, it is on this tile, and a second 1d6 picks which of its six squares it is in. A dot of its color shows where, and the oracle says what it is.')}
    <div class="dc-content-legend-rows">
      ${DUNGEON_CONTENT_CATEGORIES.map((c) => `
        <div class="dc-content-legend-row">
          <span class="dc-content-legend-swatch" style="background:${c.swatch}" aria-hidden="true"></span>
          <span class="dc-content-legend-label">${esc(c.label)} <span class="dim small">(${odds(c)})</span></span>
          <span class="dim small">${results.length ? esc(outcome(c)) : esc(c.description)}</span>
        </div>${details(c)}`).join('')}
      <div class="dc-content-legend-row">
        <span class="dc-content-legend-swatch dc-content-legend-secret" aria-hidden="true">S</span>
        <span class="dc-content-legend-label">Secret Door</span>
        <span class="dim small">A door or passage not shown on the Player map — only visible here, on the Full/GM view.</span>
      </div>
    </div>
  </div>`;
}

// A room's or tile's wiki page (design/WIKI-ROADMAP.md W3): open it, unlink
// it, or make or link one; and who and what is in it.
function dungeonRoomPageHtml(doc, map, x, y) {
  const id = dungeonRoomLocationId(map, x, y);
  const page = id ? getEntity(doc, id) : null;
  const ref = `${map.id},${x},${y}`;
  if (!page) {
    return `<div class="entity-chip-row">
      <button type="button" class="btn ghost sm" data-dungeoncrawl-room-page="${ref}" title="Make a wiki page for this room${map.levelEntityId ? ', inside this floor’s page' : ''}">${uiIcon('book-open')} Make a room page</button>
      <button type="button" class="btn ghost sm" data-dungeoncrawl-room-link="${ref}" title="Link this room to a Location you already have">${uiIcon('map-pin')} Link a Location</button>
    </div>`;
  }
  return `<div class="entity-chip-row">
      <button type="button" class="entity-chip" data-wiki-open="${esc(page.id)}" title="Read this room's wiki page">${uiIcon('book-open')} ${esc(page.name || 'Room')}</button>
      <button type="button" class="icon-btn" data-dungeoncrawl-room-unlink="${ref}" title="Unlink this room's page (the page stays)" aria-label="Unlink room page">${uiIcon('x')}</button>
    </div>${placeHereHtml(doc, page.id)}`;
}

function dungeoncrawlTileDetail(doc, map, ui) {
  const sel = ui.dungeonCrawlSelected && ui.dungeonCrawlSelected.mapId === map.id ? ui.dungeonCrawlSelected : null;
  if (!sel) return '';
  const tile = getDungeonTile(doc, map.id, sel.x, sel.y);
  if (!tile) return '';
  const pack = findDungeonCrawlPack(map.pack);
  // A merged Room has no single Archetype/rotation to show — a distinct,
  // simpler detail branch: notes (reusing the anchor cell's own `notes`
  // field as the whole Room's shared notes) plus Un-merge/Remove instead
  // of Rotate/Remove.
  if (tile.room) {
    return `<div class="settings-group dungeoncrawl-tile-detail">
      <h3>Room (${tile.room.w}×${tile.room.h}) at (${sel.x},${sel.y})</h3>
      <div class="dc-detail-viewport"><div class="dc-detail-art" style="width:100%;">${dungeonBigRoomArtHtml(pack)}</div></div>
      <label class="field-label">Notes</label>
      <textarea class="oracle-field-textarea" rows="2" data-dungeoncrawl-tile-notes="${map.id},${sel.x},${sel.y}" placeholder="Secrets, traps, encounters here…">${esc(tile.notes || '')}</textarea>
      ${dungeonRoomPageHtml(doc, map, sel.x, sel.y)}
      <div class="btn-col">
        <button type="button" class="btn ghost sm" data-dungeoncrawl-unmerge-room="${map.id},${sel.x},${sel.y}">${uiIcon('undo-2')} Un-merge back into individual Tiles</button>
        <button type="button" class="btn ghost sm" data-dungeoncrawl-remove-room="${map.id},${sel.x},${sel.y}">${uiIcon('x')} Remove this Room</button>
      </div>
    </div>`;
  }
  const arch = findDungeonCrawlArchetype(tile.archetypeKey);
  const hasSecrets = dungeonTileHasSecrets(tile);
  const roomRole = dungeonTileRoomRole(map, tile.archetypeKey);
  // 25% to 250% (direct requests, 2026-12-06). The frame grows and shrinks
  // with the picture, up to 1080px wide or the space there is. Only past that
  // is the picture bigger than its frame, and then you drag it to move it
  // (shell.js onDcTilePointerDown). Sizes are in styles/cockpit.css.
  const zoom = Math.max(0.25, Math.min(2.5, Number(ui.dungeonCrawlDetailZoom) || 1));
  // Direct follow-up request: "allow multiple map grids as different
  // floors... create on the fly when selecting yes when promoted after
  // clicking on a tile that has a down staircase" — only a Stairs Down
  // Tile gets this row at all; already-linked just navigates (switches the
  // active map), unlinked offers to create one (the actual confirm prompt
  // + creation is shell.js's data-dungeoncrawl-create-floor handler, kept
  // out of this pure render function).
  const floorBtn = arch && arch.stairs
    ? tile.linkedFloorMapId
      ? `<button type="button" class="btn ghost sm" data-dungeoncrawl-goto-floor="${esc(tile.linkedFloorMapId)}">${uiIcon('arrow-down')} Go to Floor Below</button>`
      : `<button type="button" class="btn ghost sm" data-dungeoncrawl-create-floor="${map.id},${sel.x},${sel.y}">${uiIcon('arrow-down')} Create Floor Below</button>`
    : '';
  return `<div class="settings-group dungeoncrawl-tile-detail">
    <h3>Tile (${sel.x},${sel.y}) — ${esc(arch ? arch.label : 'Unknown')}</h3>
    <div class="dc-detail-viewport dc-detail-viewport-fit" style="--dc-zoom:${zoom};">
      <div class="dc-detail-art" data-dungeoncrawl-detail-place="${map.id},${sel.x},${sel.y}">
        ${arch ? dungeonTileDetailArtHtml(arch, pack, tile.rotation, dungeonTileHasSecrets(tile)) : ''}
        ${dungeonContentDotsHtml(tile)}
        ${dungeonDressingOverlayHtml(tile, map.id, sel.x, sel.y)}
      </div>
    </div>
    <div class="dc-detail-zoom-controls">
      <button type="button" class="icon-btn" data-dc-detail-zoom="out" title="Zoom out">${uiIcon('minus')}</button>
      <span class="dim small">${Math.round(zoom * 100)}%</span>
      <button type="button" class="icon-btn" data-dc-detail-zoom="in" title="Zoom in">${uiIcon('plus')}</button>
      <button type="button" class="icon-btn" data-dc-detail-zoom-reset title="Reset zoom">${uiIcon('rotate-ccw')}</button>
    </div>
    ${roomRole ? `<p class="dc-room-role"><b>${esc(roomRole.name)}</b>: ${esc(roomRole.role)}</p>` : (arch && arch.room ? `<p class="dim small">${esc(arch.room.note)}</p>` : '')}
    <label class="field-label">Notes</label>
    <textarea class="oracle-field-textarea" rows="2" data-dungeoncrawl-tile-notes="${map.id},${sel.x},${sel.y}" placeholder="Secrets, traps, encounters here…">${esc(tile.notes || '')}</textarea>
    ${dungeonRoomPageHtml(doc, map, sel.x, sel.y)}
    ${arch && !arch.entrance ? `<button type="button" class="btn ghost sm ${hasSecrets ? 'active' : ''}" data-dungeoncrawl-secrets="${map.id},${sel.x},${sel.y},${hasSecrets ? '0' : '1'}" aria-pressed="${hasSecrets}" title="${hasSecrets ? 'This tile has secret doors and hidden rooms. Turn them off (clears its rolled content)' : 'This tile has no secret doors. Add secret doors and hidden rooms (clears its rolled content)'}">${uiIcon(hasSecrets ? 'eye' : 'eye-off')} Secret doors and rooms: ${hasSecrets ? 'on' : 'off'}</button>` : ''}
    ${dungeonContentLegendHtml(doc, tile, map.id, sel.x, sel.y)}
    <p class="dim small">Rotation: ${tile.rotation}°${arch && arch.stairs ? ' · Stairs Down' : ''}${arch && arch.chamber ? ' · Chamber' : ''}${arch && arch.entrance ? ' · Entrance' : ''}</p>
    <div class="btn-col">
      ${floorBtn}
      <button type="button" class="btn ghost sm" data-dungeoncrawl-reactivate="${map.id},${sel.x},${sel.y}">${uiIcon('rotate-cw')} Re-rotate this Tile</button>
      <button type="button" class="btn ghost sm" data-dungeoncrawl-remove-tile="${map.id},${sel.x},${sel.y}">${uiIcon('x')} Remove this Tile</button>
    </div>
  </div>`;
}

// --- World Tracker (requirements/PLANETFALL_world_tracker.md) -------------
// Strategic 6x6 sector map — distinct from the TACTICAL battlemap() above
// (different layout model entirely: fixed integer grid cells here vs.
// battlemap's freeform 0-1 fractional placement, so no shared markup/CSS).
// Plain click-based internal tab strip, exactly SETTINGS_TABS' own pattern
// — no pan/zoom camera needed since the grid is fixed-size and small
// enough to fit on screen outright.
// Sectors first, and the default tab (direct follow-up request — this is
// where the actual play happens; Actions is secondary). 'actions' was
// 'overview' before its own direct-follow-up rename.
const WORLD_TRACKER_TABS = [
  { id: 'sectors', label: 'Sectors' },
  { id: 'actions', label: 'Actions' },
  { id: 'features', label: 'Features' },
  { id: 'missions', label: 'Missions' },
  { id: 'notes', label: 'Notes' },
];

const WT_CORNERS = ['top_left', 'top_right', 'bottom_left', 'bottom_right'];
const WT_FEATURE_KINDS = [
  { kind: 'alien_site', label: 'Alien Site' },
  { kind: 'enemy_camp', label: 'Enemy Camp' },
  { kind: 'resource_node', label: 'Resource Node' },
  { kind: 'milestone_site', label: 'Milestone Site' },
];
function wtFeatureLabel(kind) { return (WT_FEATURE_KINDS.find((f) => f.kind === kind) || {}).label || kind; }

function worldTracker(doc, ui = {}) {
  const activeTab = WORLD_TRACKER_TABS.some((t) => t.id === ui.worldTrackerTab) ? ui.worldTrackerTab : 'sectors';
  const tabBar = `<div class="settings-tab-bar">${WORLD_TRACKER_TABS.map((t) => `
    <button class="btn ghost sm ${t.id === activeTab ? 'active' : ''}" data-world-tracker-tab="${t.id}" aria-selected="${t.id === activeTab}">${esc(t.label)}</button>`).join('')}</div>`;
  const sections = {
    sectors: () => worldTrackerSectorsTab(doc, ui),
    actions: () => worldTrackerActionsTab(doc),
    features: () => worldTrackerFeaturesTab(doc, ui),
    missions: () => worldTrackerMissionsTab(doc),
    notes: () => worldTrackerNotesTab(doc),
  };
  return `${tabBar}${sections[activeTab]()}`;
}

// Direct request: surface each pending decision as a step in the tool's
// own UI (the GM shouldn't have to notice by clicking through Sectors/
// Missions on their own) — never decide it for them, only point at it;
// every item below still needs the GM to click something to act.
function worldTrackerAttentionSection(doc) {
  const items = worldTrackerAttentionItems(doc);
  if (!items.length) return `
    <div class="settings-group">
      <h3>What needs your attention</h3>
      <p class="dim small">Nothing pending right now.</p>
    </div>`;
  const rows = items.map((item) => {
    if (item.kind === 'home-base') {
      return `<div class="doc-card">
        <div class="doc-card-head"><span><b>${esc(item.label)}</b></span><button class="btn ghost sm" data-home-base-roll>${uiIcon('dices')} Roll</button></div>
        <p class="dim small">${esc(item.detail)}</p>
      </div>`;
    }
    if (item.kind === 'investigation-sites') {
      return `<div class="doc-card">
        <div class="doc-card-head"><span><b>${esc(item.label)}</b></span><button class="btn ghost sm" data-world-tracker-tab="sectors">Go to Sectors</button></div>
        <p class="dim small">${esc(item.detail)}</p>
      </div>`;
    }
    // 'mission'
    return `<div class="doc-card">
      <div class="doc-card-head"><span><b>${esc(item.label)}</b></span>${worldTrackerMissionRunButton(item)}</div>
      <p class="dim small">${esc(item.detail)}</p>
    </div>`;
  }).join('');
  return `
    <div class="settings-group">
      <h3>What needs your attention</h3>
      <div class="doc-list">${rows}</div>
    </div>`;
}

function worldTrackerActionsTab(doc) {
  const fields = getColonyFields(doc);
  const turn = Math.max(1, Number(fields.campaignTurn) || 1);
  const milestones = Math.max(0, Math.min(7, Number(fields.campaignMilestones) || 0));
  const hb = doc.worldTracker && doc.worldTracker.homeBaseSector;
  return `
    ${worldTrackerAttentionSection(doc)}
    <div class="settings-group">
      <h3>Campaign Progress</h3>
      <p>Turn <b>${turn}</b> <button class="btn ghost sm" data-world-turn-advance title="Advance to the next turn — also clears any camp's 'moved from' marker">End Turn ${uiIcon('chevron-right')}</button></p>
      <p>Milestones <span class="num-stepper"><button type="button" class="icon-btn num-stepper-btn" data-world-milestone-dec title="-1">${uiIcon('minus')}</button> <b>${milestones} / 7</b> <button type="button" class="icon-btn num-stepper-btn" data-world-milestone-inc title="+1">${uiIcon('plus')}</button></span></p>
      ${helpTip(`Shared with Colony's own Turn Sheet (Campaign Turn/Campaign Milestones) — editing either place updates the same value.`)}
    </div>
    <div class="settings-group">
      <h3>Home Base</h3>
      ${hb ? `<p>Sector <b>${hb.x},${hb.y}</b></p>` : `<p class="dim small">Not set yet.</p>`}
      <div class="btn-col"><button class="btn ghost sm" data-home-base-roll>${uiIcon('dices')} Roll Home Base (1d6 × 1d6)</button></div>
      ${helpTip(`Or open a sector in the Sectors tab and use "Set as Home Base."`)}
    </div>
    <div class="settings-group">
      <h3>Reset</h3>
      ${helpTip(`Clears every sector, the home base, and the world-level notes — starts the grid over from scratch. This cannot be undone.`)}
      <button class="btn ghost" data-world-tracker-reset>${uiIcon('trash-2')} Reset Planetfall</button>
    </div>`;
}

function worldTrackerGrid(doc, ui) {
  const gridSize = gridSizeOf(doc);
  const hb = doc.worldTracker && doc.worldTracker.homeBaseSector;
  const selected = ui.worldTrackerSelectedSector;
  let cells = '';
  for (let y = 1; y <= gridSize; y++) {
    for (let x = 1; x <= gridSize; x++) {
      const sector = getSector(doc, x, y);
      const isHome = !!(hb && hb.x === x && hb.y === y);
      const iconKey = sector.overlayIcon || deriveSectorIcon(sector, isHome);
      const icon = iconKey ? findWorldTrackerIcon(iconKey) : null;
      const corners = WT_CORNERS.map((c) => {
        const label = sector.cornerLabels.find((l) => l.corner === c);
        return `<span class="wt-corner wt-corner-${c}">${label ? esc(label.text) : ''}</span>`;
      }).join('');
      const isSelected = !!(selected && selected.x === x && selected.y === y);
      cells += `<button type="button" class="wt-sector wt-sector-${sector.state} ${isSelected ? 'active' : ''}" style="--wt-resource:${sector.resourceLevel || 0};--wt-hazard:${sector.hazardLevel || 0}" data-sector-select="${x},${y}" title="Sector ${x},${y} — ${sector.state}">
        ${corners}
        ${icon ? `<span class="wt-sector-icon">${icon.key === 'unexplored' ? esc(icon.glyph) : markHtml(doc, icon)}</span>` : ''}
      </button>`;
    }
  }
  return `<div class="wt-grid" style="--wt-grid-size:${gridSize}">${cells}</div>`;
}

function worldTrackerMigratePicker(doc, ui, x, y, feature) {
  if (!ui.worldTrackerMigrateOpen || !ui.worldTrackerMigrateOpen.has(feature.id)) return '';
  const targets = adjacentSectors(x, y, gridSizeOf(doc));
  return `<div class="wt-migrate-picker">
    <span class="dim small">Migrate to:</span>
    ${targets.map((c) => `<button class="btn ghost sm" data-feature-migrate-to data-from-x="${x}" data-from-y="${y}" data-feature-id="${esc(feature.id)}" data-to-x="${c.x}" data-to-y="${c.y}">${c.x},${c.y}</button>`).join('')}
  </div>`;
}

// A traditional "hidden/not visible" icon — eye outline crossed by a
// diagonal slash — replacing the 🙈 "see-no-evil monkey" emoji that used to
// mark a feature "Mark undiscovered" (direct follow-up request: it read as
// a joke/animal glyph, not "hidden"). Direct follow-up request ("use these
// icons for viewed and unviewed for the discovered/undiscovered states")
// paired it with a matching plain-eye SVG (same viewBox/stroke, just the
// outline plus a pupil, no slash) — icon now reflects the feature's CURRENT
// state (open eye = discovered/viewed, slashed eye = undiscovered/
// unviewed), not the action a click performs; the button's own title still
// names that action either way.
const EYE_SLASH_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 12S6 6 12 6c1.6 0 3 .4 4.3 1M21.5 12s-1.2 2.1-3.2 3.8M9.8 9.9a3 3 0 0 0 4.3 4.3"/><path d="M2.5 2.5l19 19"/></svg>';
const EYE_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="3"/></svg>';

// Direct follow-up request: "add a two-row, expandable Description
// textbox with editor that can be accessed by clicking on the feature
// listed from Features tab" — the feature's own label is now a toggle
// (reusing the shared partySectionHeaderHtml-style Set, isPartySectionCollapsed,
// under a per-feature key so each feature's Description opens/closes
// independently) rather than plain text; collapsed by default, matching
// "accessed by clicking" (not shown up front). The textarea itself reuses
// .oracle-field-textarea's existing scrollHeight-based auto-grow (shell.js's
// onInput) starting at 2 rows, and commits via the same data-sector-coord +
// change-event pattern the sibling Sector Notes field already uses.
function worldTrackerFeatureRow(doc, ui, sx, sy, f, { withSector = false } = {}) {
  const descKey = `wtFeatureDesc:${f.id}`;
  const descOpen = !isPartySectionCollapsed(ui, descKey, true);
  return `
    <div class="doc-card wt-feature-card">
      <div class="doc-card-head">
        <button type="button" class="wt-feature-label-toggle" data-party-section-toggle="${esc(descKey)}" title="${descOpen ? 'Hide' : 'Show'} Description">${withSector ? `Sector ${sx},${sy} — ` : ''}${esc(wtFeatureLabel(f.kind))}${f.discovered ? '' : ' <span class="dim small">(undiscovered)</span>'}${f.movedFrom ? ` <span class="dim small">(moved from ${f.movedFrom.x},${f.movedFrom.y})</span>` : ''}</button>
        <div class="doc-card-actions">
          <button class="icon-btn" data-feature-discover-toggle="${esc(f.id)}" data-sector-coord="${sx},${sy}" title="${f.discovered ? 'Mark undiscovered' : 'Mark discovered'}">${f.discovered ? EYE_ICON : EYE_SLASH_ICON}</button>
          ${f.mobile ? `<button class="icon-btn" data-feature-migrate-toggle="${esc(f.id)}" title="Migrate to an adjacent sector">${uiIcon('arrow-right')}</button>` : ''}
          <button class="icon-btn" data-feature-remove="${esc(f.id)}" data-sector-coord="${sx},${sy}" title="Remove">${uiIcon('x')}</button>
        </div>
      </div>
      ${descOpen ? `<textarea rows="2" class="oracle-field-textarea" data-sector-feature-notes="${esc(f.id)}" data-sector-coord="${sx},${sy}" placeholder="Description…">${esc(f.notes || '')}</textarea>` : ''}
      ${f.mobile ? worldTrackerMigratePicker(doc, ui, sx, sy, f) : ''}
    </div>`;
}

function worldTrackerSectorDetail(doc, ui, x, y) {
  const sector = getSector(doc, x, y);
  const hb = doc.worldTracker && doc.worldTracker.homeBaseSector;
  const isHome = !!(hb && hb.x === x && hb.y === y);
  const cornerRows = WT_CORNERS.map((c) => {
    const label = sector.cornerLabels.find((l) => l.corner === c);
    return `<div class="wt-corner-row">
      <span class="dim small">${esc(c.replace('_', ' '))}</span>
      <span>${label ? esc(label.text) : '—'}</span>
      <button class="icon-btn" data-corner-label-edit="${x},${y}:${c}" title="Edit">${uiIcon('pencil')}</button>
      ${label ? `<button class="icon-btn" data-corner-label-remove="${x},${y}:${c}" title="Remove">${uiIcon('x')}</button>` : ''}
    </div>`;
  }).join('');
  const featureRows = sector.features.map((f) => worldTrackerFeatureRow(doc, ui, x, y, f)).join('');
  const iconOptions = WORLD_TRACKER_ICONS.map((i) => `<option value="${i.key}" ${sector.overlayIcon === i.key ? 'selected' : ''}>${esc(i.label)}</option>`).join('');

  const investigationCount = countInvestigationSites(doc);
  const atInvestigationCap = investigationCount >= MAX_INVESTIGATION_SITES;
  // Direct follow-up request: "make 'Corner Labels', Notes, Features,
  // Overlay Icon titles... section headers using the same collapsing
  // format as Campaign panel" — same partySectionHeaderHtml/
  // isPartySectionCollapsed pattern Campaign/Party's own sections already
  // use (one shared toggle Set despite its collapsedPartySections name).
  // One GM-wide preference per section (not per-sector — matches Corner
  // Labels' own prior single ui.worldTrackerCornerLabelsOpen behavior,
  // now folded into this same mechanism instead of a bespoke flag).
  const overlayIconOpen = !isPartySectionCollapsed(ui, 'wtSectorOverlayIcon', false);
  const featuresOpen = !isPartySectionCollapsed(ui, 'wtSectorFeatures', false);
  const notesOpen = !isPartySectionCollapsed(ui, 'wtSectorNotes', false);
  const cornerLabelsOpen = !isPartySectionCollapsed(ui, 'wtSectorCornerLabels', true);
  return `
    <div class="settings-group wt-sector-detail">
      <h3>Sector ${x},${y}${isHome ? ` ${uiIcon('house')}` : ''}</h3>
      <p>State: <b>${esc(sector.state)}</b></p>
      ${sector.state === 'unexplored' ? `
      <div class="btn-col-row">
        <button class="icon-btn ${sector.investigationSite ? 'active' : ''}" data-sector-investigation-toggle="${x},${y}" title="Investigation site (p.53 &quot;?&quot; marker)" ${!sector.investigationSite && atInvestigationCap ? 'disabled' : ''}>${uiIcon('circle-help')}</button>
        <button class="btn ghost sm" data-sector-investigation-random="${x},${y}" title="Roll 1d6 × 1d6 to randomly pick an unexplored sector to mark" ${atInvestigationCap ? 'disabled' : ''}>${uiIcon('dices')} Random</button>
      </div>
      <p class="dim small">${investigationCount} / ${MAX_INVESTIGATION_SITES} marked</p>` : ''}
      <div class="btn-col-row">
        ${sector.state === 'unexplored' ? `<button class="btn ghost sm" data-sector-reveal="${x},${y}">Reveal</button>` : ''}
        ${sector.state === 'explored' ? `<button class="btn ghost sm" data-sector-survey="${x},${y}">Survey</button>` : ''}
        ${!isHome ? `<button class="btn ghost sm" data-home-base-set="${x},${y}">Set as Home Base</button>` : ''}
      </div>
      ${sector.state !== 'unexplored' ? `
        <div class="field-row-2col">
          <label class="field-label">Resource level${numStepper(`<input type="number" min="0" data-sector-resource-level="${x},${y}" value="${sector.resourceLevel == null ? '' : sector.resourceLevel}">`)}</label>
          <label class="field-label">Hazard level${numStepper(`<input type="number" min="0" data-sector-hazard-level="${x},${y}" value="${sector.hazardLevel == null ? '' : sector.hazardLevel}">`)}</label>
        </div>
        ${sector.resourceHarvested ? '<p class="dim small">(harvested)</p>' : `<button class="btn ghost sm" data-sector-harvest="${x},${y}">Mark Harvested</button>`}` : ''}
      ${partySectionHeaderHtml('wtSectorOverlayIcon', 'Overlay Icon', !overlayIconOpen)}
      ${overlayIconOpen ? `
      <label class="field-label">Manual override (blank = automatic)
        <select data-sector-overlay-icon data-sector-coord="${x},${y}">
          <option value="">— Automatic —</option>
          ${iconOptions}
        </select>
      </label>` : ''}
      ${partySectionHeaderHtml('wtSectorFeatures', 'Features', !featuresOpen)}
      ${featuresOpen ? `
      <div class="wt-feature-buttons">
        ${WT_FEATURE_KINDS.map((f) => `<button class="btn ghost sm" data-sector-add-feature="${x},${y}" data-feature-kind="${f.kind}">+ ${esc(f.label)}</button>`).join('')}
      </div>
      ${featureRows || '<p class="dim small">No features yet.</p>'}` : ''}
      ${partySectionHeaderHtml('wtSectorNotes', 'Notes', !notesOpen)}
      ${notesOpen ? `<textarea rows="3" data-sector-notes="${x},${y}" placeholder="Sector notes…">${esc(sector.notes)}</textarea>` : ''}
      ${partySectionHeaderHtml('wtSectorCornerLabels', 'Corner Labels', !cornerLabelsOpen)}
      ${cornerLabelsOpen ? cornerRows : ''}
    </div>`;
}

function worldTrackerSectorsTab(doc, ui) {
  const selected = ui.worldTrackerSelectedSector;
  return `
    <div class="settings-group">${worldTrackerGrid(doc, ui)}</div>
    ${selected ? worldTrackerSectorDetail(doc, ui, selected.x, selected.y) : '<p class="dim small">Tap a sector to see its detail.</p>'}`;
}

function worldTrackerFeaturesTab(doc, ui) {
  const sectors = listTouchedSectors(doc).filter((s) => s.features.length);
  if (!sectors.length) return '<p class="dim small">No features placed yet — add one from a sector\'s detail (Sectors tab).</p>';
  const rows = sectors.flatMap((s) => s.features.map((f) => worldTrackerFeatureRow(doc, ui, s.x, s.y, f, { withSector: true }))).join('');
  return `<div class="doc-list">${rows}</div>`;
}

// Every hook here is a CURRENTLY AVAILABLE mission (generateMissionHooks
// recomputes live from sector/feature state — direct question answered:
// this is an options list, not a completion log). "Run this" logs the
// choice to the Journal AND resolves the underlying signal (see the data
// file's own `resolve` field comment) — reveal/survey advance the
// sector's state, discover marks the specific feature — which is what
// actually retires that exact hook from this list afterward; nothing here
// tracks "completed missions" as its own record.
// Shared by the Missions tab and the Overview checklist below — one
// markup source for "Run this" so both surfaces resolve a hook through
// the exact same shell.js data-mission-hook-run handler.
function worldTrackerMissionRunButton(h) {
  return `<button class="btn ghost sm" data-mission-hook-run data-x="${h.x}" data-y="${h.y}" data-mission-type="${esc(h.missionType)}" data-reason="${esc(h.reason)}" data-signal="${esc(h.signal)}" ${h.featureId ? `data-feature-id="${esc(h.featureId)}"` : ''}>Run this ${uiIcon('chevron-right')}</button>`;
}

function worldTrackerMissionsTab(doc) {
  const hooks = generateMissionHooks(doc);
  if (!hooks.length) return '<p class="dim small">No mission hooks available right now — reveal a marked investigation site, explore a sector, or add a feature to generate one.</p>';
  const rows = hooks.map((h) => `
    <div class="doc-card">
      <div class="doc-card-head">
        <span>Sector ${h.x},${h.y} — <b>${esc(h.missionType)}</b></span>
        ${worldTrackerMissionRunButton(h)}
      </div>
      <p class="dim small">${esc(h.reason)}</p>
    </div>`).join('');
  return `<div class="doc-list">${rows}</div>`;
}

function worldTrackerNotesTab(doc) {
  const wt = doc.worldTracker || {};
  return `<div class="settings-group">
    <h3>World Notes</h3>
    <textarea rows="8" data-worldtracker-notes placeholder="Campaign-wide scratchpad…">${esc(wt.notes || '')}</textarea>
  </div>`;
}
