// shell.js — renders the cockpit from the store and wires ALL interaction
// through two delegated handlers (click + change). No per-element listeners, no
// global function reassignment, no timing hacks. Every mutation goes through a
// pure domain function via store.update().

import { uiIcon, iconText } from './uiIcon.js';
import { recordLabel, recordStatus } from './recordLabel.js';
import { markForKeyboard, handleKey } from './a11y.js';
import { helpTip } from './helpTip.js';
import { noteFieldInput, saveFieldDrafts, restoreFieldDrafts } from './fieldDrafts.js';
import { startWindowLink, popoutKind, openPopout, openEntityInMainWindow, openLinkedPage } from './windowLink.js';

// The Wiki opens where the active Rules Profile says: this tab, a new tab or
// a new window (Settings › Modules). A blocked pop-up falls back to this tab.
function openWikiPortal(hash) {
  const mode = wikiOpenTarget(store.getActiveProfile());
  if (mode !== 'same' && openLinkedPage(hash, mode)) return;
  location.hash = hash;
}
import { store } from '../core/store.js';
import { account } from '../core/account.js';
import { sync } from '../core/sync.js';
import { imageSrc, setBlobResolver } from './imageSrc.js';
import { BUILD } from '../core/buildInfo.js';
import { CONTEXT_QUESTIONS } from '../core/schema.js';
import { continueStory, restartStory, applyStoryShift, rollOracle, addNote, setJournalDraft, submitJournalDraft, editNote, patchContext, editContextText, logRoll, logDiceRoll, isLoggingDiceRolls, setLogDiceRolls, generateNpc, deepenNpc, drawSuggestionLenses, suggestNextWithLens, drawSuggestedOracles, drawFactionActivityOracles, drawConsequenceOracles, updateSceneField, rollNpcSceneField, editNpcSceneField, rollLocationSensoryField, editLocationSensoryField, rollLocationFantasyField, editLocationFantasyField, rollWhereDetailField, addContextEntity, removeContextEntity } from '../domain/session.js';
import { navigatorEncounter, appendEncounterNotes, reviseEncounterNotes } from '../domain/tales.js';
import { oneEncounterPerScene, sceneEncounter, sceneStageId, sceneMoveBlocked, moveSceneInTale, moveStepToScene, newSceneInStage, encountersWithoutScene, unfinishedSceneSteps, setSceneStepDone, stepSceneQuestion, playStepInScene, addStepToEncounter, sceneMoveOrderIssues, taleStepOrderIssues, stepOrderWarning } from '../domain/tales.js';
import { breadcrumbTrail, storyMode, activeTurnWorkflows, storyRefNow, stampNewStoryItems, storyItemIds, startAct, setActField, setStoryStructure, stepTitleAndDetails, linkStoryRecords, oneScenePerStep, currentTurnRecord } from '../domain/storyStructure.js';
import { storyItemRecords, settleStoryRecord, orphanEncounters, moveStoryItem, canMoveStoryItem, renameStoryItem, deleteStoryItem, setTurnRecordNumber, laterStoryItems, reopenEncounter, sceneSummaryTakenBy } from '../domain/timelineEdit.js';
import { addSceneProtagonist, removeSceneProtagonist, addSceneAntagonist, removeSceneAntagonist, addSceneBystander, removeSceneBystander, addSceneAsset, removeSceneAsset, addSceneLocation, removeSceneLocation, setSceneSystem, addSceneDismissedFaction, removeSceneDismissedFaction, moveSceneActor, placeSceneActor, sceneActorCandidates } from '../domain/scenes.js';
import { buildStoryOptions, gatherSceneContext, composeNarrativeDraft } from '../domain/copilot.js';
import { isPlayEncounter, applyToEncounter, encounterSyncKeys, syncCurrentEncounter, encounterFormView, composerHoldsUnsaved, startStepEncounter, setEncounterStatus, oneActiveEncounter, sceneLocationsFromEncounters, encounterLocationIds, currentScene } from '../domain/encounters.js';
import { backgroundLabel, backgroundTablesFor, tableShortLabel, addBattleRow, updateBattleRow, removeBattleRow, gatherBattleConditions, awardBattleFriend, figureCombatModifiers, backgroundDetails, setBackgroundDetail, removeBackgroundDetail, setEntityTraits } from '../domain/battle.js';
import { nextBeatOptions, startNextBeat, narrateSteps, sceneForLoggedStep, currentStepHeldBy, nextFreeStep, advanceToFreeStep, addStepToScene, plainStepTitle, assignStepToEncounter, encounterForSceneSteps } from '../domain/nextBeat.js';
import { listEncounters, composerPrompt, wizardResultTarget, applyWizardResult, npcNameFromOracleText, oracleResultBody, saveComposerEncounter, newComposerEncounter, setComposerEncounterField, addComposerSessionHook, removeComposerSessionHook, addComposerFaction, loadEncounterIntoComposer, encounterFieldOraclePaths, composerEncounterFields, composerSnapshot, composerHoldsAnything, activeSceneEncounterId } from '../domain/encounters.js';
import { renameEntityEverywhere, setEntityAliases, setEntityVisibility, setPlaceKind } from '../domain/wiki.js';
import { isRedLinkSpan } from './drawers/wiki.js';
import { resumeRecord, resumePlan, sameResume } from '../domain/resume.js';
import { downloadWiki, downloadWikiPage } from './wikiDownload.js';
import { lightStart, lightPause, lightReset, lightBurnOut, lightRemaining, lightState, isLit, formatLight } from '../domain/torchTimer.js';
import { parseShadowdark, importShadowdark } from '../domain/shadowdarkImport.js';
import { COMPOSER_STEPS } from './workspace/index.js';
import { addOracleEntry, updateOracleEntry, removeOracleEntry, resetOracleTable, addOracleTag, removeOracleTag, currentTableEntries, tablesWithOverrides, repickRoll, formatRoll, replaceLastText } from '../domain/oracles.js';
import { formatFieldRoll, WHERE_DETAIL_ORACLE_PATH, reviseOracleJournalEntry, lensSuggestionText, applyStoryShiftToNotes } from '../domain/session.js';
import { oracleResultText, appendOracleResultToField, reviseOracleResultInField } from '../domain/oracleFieldRoute.js';
import { relationshipGraph, graphViewCentredOn } from '../domain/graph.js';
import { getNpcSceneState, NPC_SCENE_FIELD_ORACLE_PATH, sceneRepeatsPrevious } from '../domain/scenes.js';
import { LOCATION_SENSORY_ORACLE_PATH, LOCATION_FANTASY_FIELD_ORACLE_PATH } from '../domain/entities.js';
import { oracleLinkTagsFor } from '../data/entityFieldOracleLinks.js';
import { addThread, advanceThread, removeThread, setThreadStatus, setThreadPriority } from '../domain/threads.js';
import { createExpedition, setExpeditionDial } from '../domain/expeditions.js';
import { addForeshadowing, markForeshadowingPaidOff, removeForeshadowing } from '../domain/foreshadowing.js';
import { addWorldFlag, updateWorldFlagValue, updateWorldFlagNotes, removeWorldFlag } from '../domain/worldFlags.js';
import {
  rollAction, formatRollText, formatRollCopyText, rollFlat, formatFlatRollText, formatFlatRollCopyText,
  rollTraveller, formatTravellerRollText, formatTravellerRollCopyText,
  rollCustomDice, parseDiceNotation, formatCustomDiceRollText, formatCustomDiceRollCopyText,
  rollDicePool, formatDicePoolRollText, formatDicePoolRollCopyText, rollD100,
  rollD20, formatD20RollText, formatD20RollCopyText, rollD20Score, formatD20ScoreRollText, formatD20ScoreRollCopyText,
  rollFiveLeaguesExchange, formatFiveLeaguesExchangeText, formatFiveLeaguesExchangeCopyText,
  rollFiveLeaguesHit, formatFiveLeaguesHitText, formatFiveLeaguesHitCopyText, FIVE_LEAGUES_HIT_OUTCOME_LABEL,
  resolveFiveLeaguesHitEligibility,
  rollFiveLeaguesRangedAttack, formatFiveLeaguesRangedAttackText, formatFiveLeaguesRangedAttackCopyText,
  FIVE_LEAGUES_RANGED_BANDS, findFiveLeaguesRangedBand, fiveLeaguesRangedOutcomes,
} from '../domain/dice.js';
import {
  createEntity, applyNewNpcRoleStatblock, updateEntity, addEntityTag, removeEntityTag, removeEntity, filterEntities, PARTY_FACTION_ID, tagEntities, setActiveEntity, addRelationship, removeRelationship,
  getEntity, addEntityStatblockGroup, removeEntityStatblockGroup, moveEntityStatblockGroup, setEntityStatblockField, addEntityStatblockField, removeEntityStatblockField,
  addEntityStatblockWeapon, fillEntityWeaponFromItem, updateEntityStatblockWeapon, removeEntityStatblockWeapon, setEntityStatblockGear,
  addEntityStatblockItem, updateEntityStatblockItem, removeEntityStatblockItem,
  addEntityStatblockAttack, updateEntityStatblockAttack, removeEntityStatblockAttack, applyDnd5ePdfImport,
  setEntityStatblockTrackValue, setEntityStatblockAttributeValue, updateRelationshipLabel, updateRelationshipType, updateRelationshipStrength,
  addConflictSide, updateConflictSide, removeConflictSide, setConflictStage, setConflictStatus, setConflictPressure,
  listEntities, ENTITY_TYPES, TYPE_LABEL, entityTypeLabel, setFactionStat, addFactionAsset, removeFactionAsset, createItemFromCatalog,
  addLocationTradeCode, removeLocationTradeCode, addLocationBase, removeLocationBase,
  addConflictSessionHook, toggleConflictSessionHookUsed, removeConflictSessionHook, addConflictIrreversibleFact,
  setConflictFactionPosture, removeConflictFactionPosture, updateConflictInformationAsymmetry,
  clearConflictInformationAsymmetry, revealConflictInformationAsymmetry, getEntityFaction, joinFaction, leaveFaction,
} from '../domain/entities.js';
import { findCatalogItem } from '../data/gearCatalog.js';
import { installEnhancement, removeEnhancement } from '../domain/enhancements.js';
import { getMechanicsIndex } from '../domain/mechanicsIndex.js';
import { scanMechanicsIndex } from './mechanicsScan.js';
import { scanAndGenerateToc, canScanToc } from './tocScan.js';
import { listTocSources, applyRememberedTocs, tocPromptNeeded, declineToc, TOC_PARENT_TITLE } from '../domain/toc.js';
import { parseDnd5eCharacterSheetPdf } from './dnd5ePdfImport.js';
import { buildZip, readZip } from './zip.js';
import { loadAndMaybeResize, isVideoFile, loadVideo } from './imageResize.js';
import { addGalleryImages, removeGalleryImage, addGalleryTag, removeGalleryTag, getGalleryImage, setEntityThumbnail } from '../domain/gallery.js';
import {
  listBattlemaps, getBattlemap, getActiveBattlemap, createBattlemap, renameBattlemap, removeBattlemap,
  setActiveBattlemap, setBattlemapBackground, setBattlemapGrid, addBattlemapIcon, moveBattlemapIcon,
  updateBattlemapIcon, removeBattlemapIcon,
} from '../domain/battlemaps.js';
import {
  listHexMaps, getHexMap, getActiveHexMap, getHex, createHexMap, renameHexMap, deleteHexMap, setActiveHexMap,
  setHexGeography, setHexLocation, clearHexLocation, setHexThreat, clearHexThreat, setHexNotes, setHexTurf,
  axialToPixel, pixelToAxial, HEX_SIZE, nextOpenThreatVertex, randomHexFor,
  addHexRiverSegment, clearHexRivers, removeHexRiverSegment, setHexLake, edgeNeighbor,
  addHexRoad, clearHexRoads, removeHexRoadSegment,
  setHexVertexConflict, clearHexVertexConflict, setHexVertexPlace, moveHexCorner,
  createHexMapOfMode, setHexMapMode, hexMapMode, setHexBody, locationFitsHexMap, unchartedSectors,
} from '../domain/hexcrawls.js';
import { isSciFiPlaces } from '../data/locationGroups.js';
import {
  listDungeonMaps, getDungeonMap, getActiveDungeonMap, createDungeonMap, renameDungeonMapOrPlace, dungeonMapName, dungeonContentPlaceId, addDungeonContentToPlace, setPlaceDungeonContent, deleteDungeonMap,
  setActiveDungeonMap, getDungeonTile, placeDungeonTile, removeDungeonTile, setDungeonTileNotes,
  computeDungeonAppendCells, pickRandomDungeonRotation,
  pickDungeonArchetypeForMap, rollDungeonTileSecrets, setDungeonTileSecrets, setDungeonMapTheme, rollDungeonFloorPlan,
  mergeDungeonTilesIntoRoom, unmergeDungeonRoom, removeDungeonRoom,
  setDungeonMapLocation, clearDungeonMapLocation, createDungeonFloorBelowStairs,
  addDungeonTileDressing, removeDungeonTileDressing,
  removingLeavesNoEntrance, convertDungeonTileToEntrance, inDungeonBounds, rollDungeonTileContent, rerollDungeonContentLine, dungeonContentJournalText,
} from '../domain/dungeonCrawls.js';
import { DUNGEON_CRAWL_ARCHETYPES, DUNGEON_CRAWL_ENTRANCE_ARCHETYPE, DUNGEON_CRAWL_PACKS, ALL_DUNGEON_CRAWL_ARCHETYPES } from '../data/dungeonCrawlTiles.js';
import { DUNGEON_TILE_GRID_SIZE } from '../data/dungeonCrawlDressing.js';
import { DUNGEON_THEMES } from '../data/dungeonThemes.js';
import { startSession, addEvent, setJournalEntryMeta, toggleSessionAttendee, currentSessionNumber } from '../domain/journal.js';
import { rollPlaceDetail, editPlaceDetail, fillPlaceDetails, setSiteTheme, placeJournalText } from '../domain/placeDetails.js';
import { setPlaceParent, isRealm, createParentPlace } from '../domain/placeTree.js';
import { deleteJournalEntry, undoJournalDelete } from '../domain/journalTrash.js';
import { deleteEntities, undoEntityDelete } from '../domain/entityTrash.js';
import { showPdf, closePdf, isPdfShown, canViewPdf, pdfAction, gotoPdfPage, pdfSearch, focusPdfSearch } from './pdfViewer.js';
import { maybeScanRulebookTerms, scanRulebookTerms, maybeScanRulebookTables, scanRulebookTables, resetRulebookTableTries, rulebookDocsFor, rulebookTablesOutcome } from './rulebookScan.js';
import { setRulebookTermResolver, setGlossaryResolver, currentGlossary } from './rulebookText.js';
import { findRulebookTable, campaignRulebookTables, activeRulebooks } from '../domain/rulebookLibrary.js';
import { rollRulebookTable, rowRange } from '../domain/rulebookTables.js';
import { MODIFIER_STAT_LABEL } from '../domain/modifiers.js';
import { placeDungeonInHex, hexDungeons,makeHexPage, linkDungeonPage, makeDungeonFloorPage, makeDungeonRoomPage, linkDungeonRoom, linkBattlemapBuilding, makeBattlemapFloorPage, addBuildingFloor, unlinkMapPlace } from '../domain/mapPlaces.js';
import { setDungeonRoomLocation } from '../domain/dungeonCrawls.js';
import { setBattlemapLocation } from '../domain/battlemaps.js';

// The New Map form: name, tile set and theme. A theme gives each floor a
// purpose, its rooms and its creatures (data/dungeonThemes.js).
function dungeonMapPromptFields() {
  return [
    { key: 'name', label: 'Map name', placeholder: 'e.g. The Sunken Crypt', value: '' },
    { key: 'pack', label: 'Tile format', type: 'select', value: 'dungeon', options: DUNGEON_CRAWL_PACKS.map((p) => ({ value: p.key, label: p.label })) },
    { key: 'theme', label: 'Theme', type: 'select', value: '', options: [{ value: '', label: 'No theme' }, ...DUNGEON_THEMES.map((t) => ({ value: t.key, label: `${t.label} (suits ${(DUNGEON_CRAWL_PACKS.find((p) => p.key === t.pack) || {}).label || t.pack})` }))] },
  ];
}

// A newly dealt Dungeon Crawl tile, waiting to be turned and placed: the
// Entrance on an empty map, otherwise a tile picked to suit the floor's theme
// (domain/dungeonCrawls.js pickDungeonArchetypeForMap). Secret doors and
// hidden rooms come with it 1 time in 3.
function newDungeonPending(mapId, x, y) {
  const map = getDungeonMap(store.get(), mapId);
  const isFirstTile = map && Object.keys(map.tiles).length === 0;
  return {
    mapId, x: Number(x), y: Number(y),
    archetypeKey: isFirstTile ? DUNGEON_CRAWL_ENTRANCE_ARCHETYPE.key : pickDungeonArchetypeForMap(map),
    rotation: pickRandomDungeonRotation(),
    secrets: isFirstTile ? false : rollDungeonTileSecrets(),
  };
}
import { findHexcrawlThreat, HEXCRAWL_THREAT_ICONS, isHexPlaceKey } from '../data/hexcrawlIcons.js';
import { generateCreatureConcept, formatCreatureConcept, hasCreatureConcept, generateSiteConcept, formatSiteConcept, generateAdventureSeed, formatAdventureSeed } from '../domain/worldbuilding.js';
import {
  addDocument, updateDocument, removeDocument, getDocument, addDocumentTag, removeDocumentTag, renameDocument,
  openDocumentTab, closeDocumentTab, setActiveDocumentTab, resolveDocumentTab,
  listReferenceDocuments, listCampaignReferenceDocuments, renameRefDocument, addRefDocumentTag, removeRefDocumentTag, hideRefDocument, listDocuments,
  sanitizeExternalLinkUrl, mergeRefOverrides, referencedBlobKeys, classifyImportedFile, missingDocuments,
} from '../domain/documents.js';
import { ensurePartyMemberships, addPartyTracker, updatePartyTracker, stepPartyTracker, removePartyTracker, setPartyTrackerValue, setGaugeTrackerValue, ensurePartyStarforgedTrackers, ensurePartyFiveLeaguesTrackers, syncModuleTrackers, setPartySharedGear, addPartyItem, updatePartyItem, removePartyItem, addPartySharedAsset, removePartySharedAsset, movePartySharedAsset, updatePartySharedAsset, setPartyAssetEntityNote, addPartySharedAssetEntity, removePartySharedAssetEntity, movePartySharedAssetEntity, reconcilePartySharedAssetVehicleTag, listPartyMembers, addPartyRelationship, removePartyRelationship, updatePartyRelationshipLabel, updatePartyRelationshipType, updatePartyRelationshipStrength, setPartyStarship, clearPartyStarship, addPartyFriend, updatePartyFriend, removePartyFriend } from '../domain/party.js';
import { setColonyField, getColonyFields, addCrewRow, updateCrewRow, removeCrewRow, listCrewRows, updateColonyEncounter, detachColonyEncounterEntity, listColonyEncounters, advanceCampaignTurnWithAccrual, formatTurnAdvanceNote, incrementCampaignMilestones, decrementCampaignMilestones, syncCrewRosterWithParty, createGeneratedLifeform, listLifeformEncounters } from '../domain/colony.js';
import { resolveLifeformEncounterSlot } from '../domain/lifeforms.js';
import {
  getSector, listTouchedSectors, revealSector, surveySector, harvestSectorResource,
  setSectorNotes, setSectorOverlayIcon, setSectorCornerLabel, removeSectorCornerLabel,
  addSectorFeature, discoverSectorFeature, toggleSectorFeatureDiscovered, updateSectorFeatureNotes, removeSectorFeature, adjacentSectors,
  migrateFeature, setHomeBase, rollHomeBase, advanceWorldTurn, generateMissionHooks, setWorldTrackerNotes, gridSizeOf,
  toggleInvestigationSite, rollRandomInvestigationSite, setSectorResourceLevel, setSectorHazardLevel, resetWorldTracker,
  MAX_INVESTIGATION_SITES,
} from '../domain/worldTracker.js';
import { setMarketDial, buyCommodity, sellCommodity, createContract, generateContract, updateContract, listContracts } from '../domain/trade.js';
import { createPressureTrack, advanceFactionTurns, formatFactionTurnRumors, resolveFactionTurn, formatFactionTurnResult, rollFactionAsset } from '../domain/factions.js';
import {
  ensureFactionGoalTrack, buyAsset, sellAsset, repairAssetOrFaction, useAssetAbility, expandInfluence,
  refitAsset, changeHomeworld, seizePlanet, toggleAssetStealth, expandEventReadAloud, setEventReadAloud,
  proposeFactionStep, advanceFactionTurnRound, commitFactionTurn, factionsPresentAt, getCurrentWhereLocations, factionsInRegion,
  resetFactionPacing, ensureConflictEscalationTrack, getConflictEscalationTrack, suggestedConflictEscalations, removeFactionBase,
} from '../domain/factionTurnEngine.js';
import { generateConflictSeed } from '../domain/factionConflicts.js';
import { importHostileLocations } from '../domain/hostileLocations.js';
import { fetchHostileLocationsPack } from './hostileLocationsFetch.js';
import { exportContentPack, importContentPack, removeSourcePack, stampSourcePackByName, countSourcePackEntities } from '../domain/contentPack.js';
import { exportImagePack, importImagePack, isImagePack, imagesAwaitingSource, normalizeImageLink, imageHasBytes } from '../domain/imageTransfer.js';
import { GOOGLE_DRIVE_DEFAULTS } from '../data/googleDrive.js';
import { resolveDriveConfig, driveOriginSupported, applyDriveEvent, driveStatusView, driveImageSource, driveFileIdFromLink } from '../domain/googleDrive.js';
import { connectDrive, disconnectDrive, driveConnected, driveAbout, driveDownloadImage, pickDriveImages, forgetDriveToken, preloadDrive } from './googleDrive.js';
import { fetchJsonPack } from './contentPacksFetch.js';
import { CONTENT_PACKS_MANIFEST } from '../data/contentPacksManifest.js';
import { generateMission, formatMission, addMission, updateMissionStatus, removeMission } from '../domain/missions.js';
import {
  getActiveGuideDoc, setGuideDocText, setActiveGuideId, createGuideDoc, renameGuideDoc,
  countGuideDescendants, removeGuideDoc, moveGuideDoc, moveGuideDocBefore,
} from '../domain/guide.js';
import { titleFromFilename } from '../domain/titleCase.js';
import { parseLoreMarkdown, markdownImages, applyLoreImport } from '../domain/loreImport.js';
import { buildSessionRecap, formatSessionRecap } from '../domain/recap.js';
import { addTemplateSystem, addTemplateField, updateTemplateField, removeTemplateField, moveTemplateField } from '../domain/statblockTemplates.js';
import { universalSearch } from '../domain/search.js';
import { positionCardHtml, composerBodyHtml, navigatorBodyHtml } from './workspace/index.js';
import { renderCopilot } from './copilotPanel.js';
import { renderDrawer, formatBytes, helpToggle, partyMemberCard, isProtectedEntityTag, fiveLeaguesActiveWeaponSelectHtml, hexcrawlHeadExtra } from './drawers/index.js';
import { listCombatTrackerEntries, addCombatTrackerEntity, removeCombatTrackerEntry, moveCombatTrackerEntry, clearCombatTracker, getCombatTrackerActiveEntryId, setCombatTrackerActiveEntry, addAllPartyMembersToCombatTracker, isCombatTrackerLocked, setCombatTrackerLocked } from '../domain/combatTracker.js';
import { hasCharacterTag, itemQty } from '../domain/statblocks.js';
import { findFiveLeaguesItem } from '../data/fiveLeaguesCharacter.js';
import {
  setEntityFiveLeaguesOrigin, getFiveLeaguesStat,
  setEntityFiveLeaguesCharacterType, setEntityFiveLeaguesBackground, toggleEntityFiveLeaguesSkill,
  setEntityFiveLeaguesArmorBody, setEntityFiveLeaguesArmorFlag, toggleEntityFiveLeaguesArmorImprovement,
  setEntityFiveLeaguesSpellKnown, addFiveLeaguesWeaponFromCatalog, addFiveLeaguesItemFromCatalog,
  entityHasFiveLeaguesCounterAttack, entityHasFiveLeaguesParry,
  setEntityFiveLeaguesActiveWeapon,
  formatFiveLeaguesOvercome, getFiveLeaguesAttackProfile, findFiveLeaguesGroupIndex,
} from '../domain/fiveLeagues.js';
import { renderFactionEvents } from './drawers/factionEvents.js';
import { renderFactionsPanel, entityPeekHtml } from './drawers/factions.js';
import { recordQuickAction, recordGmEvent, undoEvent, applyChangeSet, quickActionDef } from '../domain/factionChanges.js';
import { startFactionTurn, rerollFactionTurn, discardFactionTurn, commitFactionRun, setRunActionBand, setFactionSetting, previewRun, reactToPlayerAction, factionSettings } from '../domain/factionTurn.js';
import { acceptReview, acceptAllReviews, rejectReview, deferReview, modifyReviewChange, convertReviewToHook, resolveReviewManually, liftSuppression, factionAttention } from '../domain/factionReview.js';
import { attentionBadge } from './attentionBadge.js';
import { proposeConflict, moveConflict, advanceConflictPressure, branchConflict, answerAsk, settleAsk } from '../domain/conflictEngine.js';
import { proposeFactionFate } from '../domain/factionFates.js';
import { promoteHook, rollHookOracle, acceptHookOracle, forgetHookOracle, setHookStatus } from '../domain/factionHooks.js';
import { setLocationState, recordTerritoryChange, territoryEdges } from '../domain/territory.js';
import { sessionStartRoll, skipSessionRoll, dismissAwayDigest } from '../domain/factionSessions.js';
import { addFactionBloc, updateFactionBloc, removeFactionBloc, setFactionPolitics, resolveSuccession, successionCandidates } from '../domain/factionPolitics.js';
import { addFactionPool, addPresetPools, updateFactionPool, stepFactionPool, removeFactionPool } from '../domain/factionPools.js';
import { addKnowledge, updateKnowledge, setKnower, removeKnowledge } from '../domain/factionKnowledge.js';
import {
  setFactionProfile, addFactionMemory, removeFactionMemory, changeStanding, pinStanding, generateFaction, generateStartingTrio,
  addFactionObjective, advanceFactionProject, addFactionFace, removeFactionFace, factionProfile,
} from '../domain/factionProfile.js';
import { MEMORY_KINDS } from '../data/factionOracles.js';
import { roll3d } from './diceBox3d.js';
import { renderSearchPanel, renderSearchFilters } from './searchPanel.js';
import { noteViewed, recentIds } from './recentPages.js';
import { serializeMentionEditor, insertMentionNode } from './mentionEditor.js';
import { isModuleVisible, setModuleEnabled, setStoryboardPosition, updateProfileRuleset, applyProfileDraft, resolvePositionContentId, BUILTIN_SLOT_CONTENT, profileFileSlug, wikiOpenTarget, setWikiOpenTarget } from '../domain/rulesProfiles.js';
import { TURN_STEP_ORACLE_LINKS, TURN_STEP_LOCATION_STEPS } from '../data/turnStepWorkflowMeta.js';
import { genrePackIdForRuleset, isPackInUse } from '../data/rulesConstitution.js';
import { LICENSES } from '../data/licenses.js';
import { RULESET_GENRE_PACK_HINTS, findRuleset } from '../data/rulesets.js';
import { locationHierarchyTerms, genreStyleFamily, isFantasyGenre, bestiaryTerm } from '../data/genrePacks.js';
import { canLoadRulesetReference, referenceDocSource, checkImportedPdf, matchPickedPdfs } from '../domain/permissions.js';
import { fetchRulesetReferenceBlob } from './rulesetReferenceFetch.js';
import { DRAWER_META, drawerMeta } from './drawerMeta.js';
import { setLicense } from '../domain/entitlements.js';
import { moveTurnStepInList, updateTurnStepText, setTurnStepShowCrewTasks, loadDefaultIntoTurnStepList, renameTurnStepList, deleteTurnStepList, addTurnStepGroup, renameTurnStepGroup, addTurnStepToGroup, moveTurnStepToGroup, setTurnStepBranchTo } from '../domain/turnStepLists.js';
import { getCurrentTurnStep, advanceTurnStep, retreatTurnStep, startNextColonyCampaignTurn, startNextStarshipCampaignTurn, startNextWarbandCampaignTurn } from '../domain/turnSteps.js';
import { TURN_STEPS_5PFH } from '../data/turnStepsDefault5pfh.js';
import { PLANETFALL_TURN_STEPS } from '../data/turnStepListPlanetfall.js';
import { TURN_STEPS_FIVE_LEAGUES } from '../data/turnStepListFiveLeagues.js';
import { moveCrewTaskInList, updateCrewTaskText, loadDefaultCrewTasks, assignCrewTask, setCrewTaskAssignment, crewTaskRows } from '../domain/crewTasks.js';
import { CREW_TASKS_5PFH } from '../data/crewTasksDefault5pfh.js';

// DRAWERS/DRAWER_META/drawerMeta live in ./drawerMeta.js — shared with
// drawers/index.js's Settings > Ruleset Profile Editor tab (design/adr/rules-profiles-multi-campaign.md),
// which needs the same id/label list to build its Storyboard position
// selects and module-enable checkboxes without a circular import back to
// this file.
// Compact tier boundary (phone AND tablet) — matches styles/cockpit.css's
// own `max-width: 1023px` breakpoint for .mc-workspace/.mc-copilot exactly;
// keep these two in sync if either changes. Widened from phone-only
// (767px) to also cover tablet (design/UX-ROADMAP.md Step 4) — tablet has
// the same "no room for 3 columns plus a drawer side by side" problem
// desktop doesn't, so it gets the same tab-menu treatment rather than a
// third, separate layout.
const COMPACT_TAB_BREAKPOINT = 1023;
function isCompactTab() { return window.innerWidth <= COMPACT_TAB_BREAKPOINT; }
// Commits the focused field's pending edit (its 'change' fires on blur) before
// an action reads the document.
function blurActiveField() { const el = document.activeElement; if (el && el !== document.body && typeof el.blur === 'function') el.blur(); }
// Narrower than COMPACT_TAB_BREAKPOINT on purpose — matches styles/
// cockpit.css's own "genuinely phone-specific" <=480px tier (as opposed to
// the wider compact-tab tier that also covers tablet), for the one phone-
// only relocation (the Settings gear, below Advisor in the edge nav) that
// tablet doesn't need since its header has room.
const PHONE_BREAKPOINT = 480;
function isPhoneWidth() { return window.innerWidth <= PHONE_BREAKPOINT; }
// Edge nav button order top-down: Guide, Oracle, Cast, Trade, Docs, Graph,
// Co-Pilot, Settings — Co-Pilot is the one remaining non-drawer button
// interleaved into the same array DRAWERS.map() used to render alone,
// rather than always appended at the very end. Party/Colony/Journal moved
// to the header's own tab group (HEADER_ORDER, below) per the "USER
// CHANGES" QoL batch — they're still ordinary drawers otherwise (DRAWERS/
// drawerMeta above is unchanged, still the source of truth for both groups'
// glyph/label).
// 'advisor-toggle' is a sentinel (not a real content id — kept distinct
// from 'copilot', the Advisor's actual built-in content id, precisely to
// avoid the same slot/content ambiguity this whole scheme exists to
// avoid) meaning "toggle the .mc-copilot aside open/closed"; its button's
// own glyph/label follow whatever content the Advisor position currently
// holds (see computeVisibleEdgeOrder's render loop).
// Direct request (2026-12-14): Party, Timeline and Journal sit below Entities
// here; Wiki, Graph, Gallery and Docs moved to the top nav. Battlemap sits
// below Hexcrawl (direct request, 2026-12-25).
const EDGE_ORDER = ['guide', 'oracle', 'cast', 'party', 'colony', 'journal', 'faction-events', 'trade', 'hexcrawl', 'battlemap', 'dungeoncrawl', 'advisor-toggle'];
// The header's own small drawer-tab group, right-aligned in .header-actions
// — same data-drawer-open routing as the edge nav (onClick's [data-drawer-
// open] branch has no idea which container a button lives in), rendered by
// the separate headerTabButtonHTML() below since the header is a compact
// horizontal bar, not the edge nav's vertical icon-tile strip.
// Wiki, Graph, Gallery, Docs left to right (each only when the profile has
// it on), then a freed Composer/Navigator, then Planetfall at the end.
const HEADER_ORDER = ['wiki', 'graph', 'gallery', 'documents', 'world-tracker'];
// Nav buttons whose panel is brought into focus — never closed — when
// clicked, wherever that panel currently lives: an open tab, an anchored
// Storyboard card, or a Storyboard position (direct requests, Party). Their
// button stays in the nav even while the panel fills a position. Close it
// with its own tab ✕ instead.
const FOCUS_ON_REOPEN_DRAWERS = new Set(['party']);

// Rules Profile module gating + Storyboard positions (design/adr/rules-
// profiles-multi-campaign.md). EDGE_ORDER/HEADER_ORDER above are the full,
// ungated candidate lists — computeVisibleEdgeOrder/computeVisibleHeaderOrder
// filter+augment them per the active profile on every render:
//  - a GATEABLE_MODULES id the profile has disabled drops out entirely;
//  - an id currently occupying a Storyboard position drops out of its
//    normal nav slot (it's reachable via the position instead);
//  - 'dashboard'/'narrative'/'copilot' (the built-in Composer/Navigator/
//    Advisor content) surface in the header whenever they are NOT the
//    content filling their own position — "move the current three to the
//    top navigation" when something else takes over a position.
// BUILTIN_POSITION_IDS = the three fixed SLOT names; BUILTIN_CONTENT_IDS =
// the three built-in CONTENT ids each slot points at by default — a
// deliberately separate namespace (domain/rulesProfiles.js's
// resolvePositionContentId/BUILTIN_SLOT_CONTENT). Conflating them was a
// real reported bug: a freed built-in's own top-nav button resolved
// through the SLOT mapping instead of rendering itself, so — once a
// profile reassigned the slot elsewhere (5PFH's Composer -> Colony) —
// clicking "Composer" in the top nav kept showing Colony instead of the
// actual Composer/Dashboard content the button was labeled with.
const BUILTIN_POSITION_IDS = ['composer', 'navigator', 'advisor'];
const BUILTIN_CONTENT_IDS = ['dashboard', 'narrative', 'copilot'];
function positionContentIds(profile) {
  if (!profile) return new Set();
  return new Set(BUILTIN_POSITION_IDS.map((slot) => resolvePositionContentId(profile, slot)));
}
// The Advisor (built-in 'copilot' content) is shown only to an admin: a
// signed-in account with any admin role (the server's publicUser carries
// `roles`). Everyone else never sees its nav button, aside or tab.
function isAdminUser() {
  const u = account.getState().user;
  return !!(u && Array.isArray(u.roles) && u.roles.length);
}
// True when the Advisor position holds the Advisor itself and this viewer
// isn't an admin — its toggle, aside and pinned tab all drop out.
function advisorSlotHidden(profile) {
  return resolvePositionContentId(profile, 'advisor') === 'copilot' && !isAdminUser();
}
function computeVisibleEdgeOrder(profile) {
  const positioned = positionContentIds(profile);
  const ids = EDGE_ORDER.filter((id) => {
    if (id === 'advisor-toggle') return !advisorSlotHidden(profile); // its content follows the Advisor position
    if (!isModuleVisible(profile, id)) return false;
    // Party keeps its button while filling a position (FOCUS_ON_REOPEN_DRAWERS).
    return !positioned.has(id) || FOCUS_ON_REOPEN_DRAWERS.has(id);
  });
  // A freed Advisor (another panel fills its position) sits at the very
  // bottom of the right nav, admin only.
  if (!positioned.has('copilot') && isAdminUser()) ids.push('copilot');
  return ids;
}
function computeVisibleHeaderOrder(profile) {
  const positioned = positionContentIds(profile);
  // FOCUS_ON_REOPEN_DRAWERS ids (Party) keep their button even while filling a
  // position — clicking it goes to that position (focusDrawerPanel).
  const shown = (id) => isModuleVisible(profile, id) && (!positioned.has(id) || FOCUS_ON_REOPEN_DRAWERS.has(id));
  // Planetfall goes to the end of the row.
  const base = HEADER_ORDER.filter((id) => id !== 'world-tracker' && shown(id));
  // Freed Composer/Navigator follow; the Advisor lives in the right nav
  // instead.
  const freedBuiltins = BUILTIN_CONTENT_IDS.filter((id) => id !== 'copilot' && !positioned.has(id));
  return [...base, ...freedBuiltins, ...(shown('world-tracker') ? ['world-tracker'] : [])];
}
// Resolve a content id (built-in dashboard/narrative/copilot, or any real
// DRAWERS id) into real HTML. Lives here (not workspace/index.js or
// drawers/index.js) because it's the one place that can import all three
// content sources — composerBodyHtml/navigatorBodyHtml (workspace/
// index.js), renderCopilot (copilotPanel.js), and renderDrawer (drawers/
// index.js) — without creating a circular import between those files
// (drawers/index.js -> workspace/index.js already runs the other way via
// factionEvents.js's shared helpers). Callers pass an already-resolved
// content id — a raw SLOT id ('composer'/'navigator'/'advisor') must go
// through resolvePositionContentId first (see resolveSlotContentId below).
function renderPositionContent(contentId, doc, ui) {
  if (contentId === 'dashboard') return composerBodyHtml(doc, ui);
  if (contentId === 'narrative') return navigatorBodyHtml(doc, ui);
  // The Advisor is for admins only, in any position (direct request, 2026-12-25).
  if (contentId === 'copilot') return isAdminUser() ? `<div class="copilot-body">${renderCopilot(doc, ui)}</div>` : '';
  if (contentId === 'faction-events') {
    return renderFactionsPanel(doc, factionsPanelUi());
  }
  if (!isModuleVisible(store.getActiveProfile(), contentId)) return '';
  return renderDrawer(contentId, doc, ui);
}
// Panel anchoring (see anchoredPanels' own declaration): an anchored id
// always wins over the profile's own baseline content for that slot — the
// LAST anchored entry sits in Navigator (nearest the navbar), the one
// before it (if a second is anchored) gets pushed to Composer. Each
// overridden card's title grows a "⇤ Return to tab strip" control so
// un-anchoring is reachable from right where the content actually is, not
// just back at its original tab.
function renderStoryboardGrid(doc, ui, profile) {
  const anchoredComposerId = anchoredPanels.length >= 2 ? anchoredPanels[anchoredPanels.length - 2] : null;
  const anchoredNavigatorId = anchoredPanels.length >= 1 ? anchoredPanels[anchoredPanels.length - 1] : null;
  let composerContentId = anchoredComposerId || resolvePositionContentId(profile, 'composer');
  const navigatorContentId = anchoredNavigatorId || resolvePositionContentId(profile, 'navigator');
  // Direct bug report: "The Campaign Turn functionality on Navigator
  // should only be on the panel once. It appears duplicated now." Root
  // cause: the Storyboard Positions settings (Rulesets tab) let a GM
  // assign the SAME content (e.g. "Navigator") to BOTH the Composer and
  // Navigator position dropdowns independently, with nothing stopping it
  // — rendering the identical card (same Campaign Turn stepper, same Turn
  // Step text) twice side by side. Rather than also policing this at every
  // place a position gets assigned/saved, this one spot both slots always
  // render through is the simplest place to guarantee it can't happen:
  // Composer (not Navigator — the report is specifically that Navigator's
  // own content should keep showing) falls back to its own true default
  // ('dashboard') whenever it would otherwise duplicate whatever Navigator
  // is already showing.
  if (composerContentId === navigatorContentId) composerContentId = BUILTIN_SLOT_CONTENT.composer;
  const maxMap = mapMaximized();
  if (maxMap) {
    const label = `${escapeHtml((drawerMeta(maxMap) || {}).label || maxMap)} ${maxMap === 'hexcrawl' ? hexcrawlHeadExtra(mapMaximizeButtonHtml(maxMap, true), '') : mapMaximizeButtonHtml(maxMap, true)}`;
    return `<div class="storyboard-grid">${positionCardHtml(label, renderPositionContent(maxMap, doc, ui), 'map-maximized-card storyboard-span-2' + (maxMap === 'battlemap' ? ' battlemap-card' : ''))}</div>`;
  }
  const titleWithUnanchor = (label, anchoredId) => anchoredId
    ? `${escapeHtml(label)}${MAXIMIZABLE_MAPS.includes(anchoredId) ? ' ' + (anchoredId === 'hexcrawl' ? hexcrawlHeadExtra(mapMaximizeButtonHtml(anchoredId, false), '') : mapMaximizeButtonHtml(anchoredId, false)) : ''}${MAXIMIZABLE_MAPS.includes(anchoredId) ? mapSpanControlsHtml(anchoredId) : ''} <button type="button" class="icon-btn storyboard-unanchor" data-storyboard-unanchor="${escapeHtml(anchoredId)}" title="Return to the tab strip" aria-label="Return to the tab strip">${uiIcon('arrow-left-to-line')}</button>`
    : escapeHtml(label);
  // The Timeline's 🔍 rides in its card's title row wherever it shows, as it
  // does in the side panel's (right-aligned, beside the card's own controls).
  const withExtra = (html, id) => (id === 'colony' ? `${html}<span class="card-head-extra">${timelineHeadExtra()}</span>` : html);
  const composerLabel = withExtra(titleWithUnanchor((drawerMeta(composerContentId) || DRAWER_META.composer).label, anchoredComposerId), composerContentId);
  const navigatorLabel = withExtra(titleWithUnanchor((drawerMeta(navigatorContentId) || DRAWER_META.navigator).label, anchoredNavigatorId), navigatorContentId);
  // An anchored map widened to 2 or 3 sections takes the whole grid
  // (2 = both Storyboard columns; 3 = also over the right-hand column).
  const wideMap = isCompactTab() ? null
    : [[anchoredNavigatorId, 'navigator'], [anchoredComposerId, 'composer']].find(([id]) => MAXIMIZABLE_MAPS.includes(id) && mapSpan(id) >= 2);
  if (wideMap) {
    const [mapId, slot] = wideMap;
    const label = slot === 'navigator' ? navigatorLabel : composerLabel;
    return `<div class="storyboard-grid">${positionCardHtml(label, renderPositionContent(mapId, doc, ui), (mapId === 'battlemap' ? 'battlemap-card' : 'map-wide-card') + ' storyboard-span-' + mapSpan(mapId))}</div>`;
  }
  return `<div class="storyboard-grid">${positionCardHtml(composerLabel, renderPositionContent(composerContentId, doc, ui), anchoredComposerId === 'battlemap' ? 'battlemap-card' : '')}${positionCardHtml(navigatorLabel, renderPositionContent(navigatorContentId, doc, ui), 'navigator-card' + (anchoredNavigatorId === 'battlemap' ? ' battlemap-card' : ''))}</div>`;
}
// A Storyboard SLOT id ('composer'/'navigator'/'advisor') resolves through
// the active profile (resolvePositionContentId) to whatever CONTENT id
// currently fills it — used anywhere a SLOT id shows up as a pinned tab or
// activeDrawer value, so its label/glyph/rendered body reflect the real
// content, not the fixed slot name (e.g. the 5PFH profile's Composer slot
// reads/shows as "Colony"). Any OTHER id (a real content id already, e.g.
// 'dashboard' or 'colony') passes through unresolved — it's not a slot, it
// IS the content.
function resolveSlotContentId(id, profile) {
  if (!BUILTIN_POSITION_IDS.includes(id)) return id;
  return resolvePositionContentId(profile, id);
}
function currentEditingProfileId() {
  if (settingsSelectedProfileId && store.listProfiles().some((p) => p.id === settingsSelectedProfileId)) return settingsSelectedProfileId;
  return configCampaignProfileId();
}

// The campaign Settings → Campaigns is configuring — picked in that tab's
// own dropdown, independent of the ACTIVE campaign (picking one there
// never switches; only the header switcher does). Falls back to the active
// campaign when nothing is picked or the pick no longer exists (deleted).
// Every edit in that tab writes through store.updateCampaign(), which for
// the active campaign is the ordinary live update(), so it shows at once.
// The campaign open now. An image that takes a while to load (a download,
// a resize) is saved into the campaign it was added in, read with this when
// the action starts, never into whichever is open when it finishes.
function activeCampaignId() { return (store.getAppConfig() || {}).activeCampaignId || null; }
function configCampaignId() {
  const campaigns = store.listCampaigns();
  if (settingsCampaignId && campaigns.some((c) => c.id === settingsCampaignId)) return settingsCampaignId;
  const active = campaigns.find((c) => c.active);
  return active ? active.id : null;
}
function configCampaignProfileId() {
  const entry = store.listCampaigns().find((c) => c.id === configCampaignId());
  const profiles = store.listProfiles();
  const p = (entry && profiles.find((x) => x.id === entry.profileId)) || store.getActiveProfile() || profiles[0];
  return p ? p.id : null;
}

// store.update()'s mutator receives the RAW campaign doc — unlike store.get(),
// it does NOT run overlayProfile(), so campaign.turnStepLists is never
// populated there. advanceTurnStep/retreatTurnStep/startNext*CampaignTurn
// need it to resolve which list backs a slot, so this overlays it just for
// the call and strips it back off the result before returning —
// turnStepLists is shared appConfig content and must never actually get
// persisted onto the campaign doc (design/adr/rules-profiles-multi-
// campaign.md's "never persisted back" invariant for every overlaid
// field). Split from applyTurnStepMutation below so a caller that needs to
// chain something else (e.g. addNote) onto the result can still get the
// overlay/strip treatment without a second store.update().
function withTurnStepListsOverlay(campaign, mutatorFn) {
  const withLists = { ...campaign, turnStepLists: store.get().turnStepLists || [] };
  const next = mutatorFn(withLists);
  if (next && Object.prototype.hasOwnProperty.call(next, 'turnStepLists')) {
    const { turnStepLists, ...clean } = next;
    return clean;
  }
  return next;
}
// The step-order problems in each Tale the Timeline shows (the one picked
// in its Tale list, else the turn being played).
function timelineStepOrderIssues() {
  const d = store.get();
  if (storyMode(d) !== 'turns') return [];
  return activeTurnWorkflows(d).flatMap((w) => taleStepOrderIssues(d, w.slot, (timelineTale || {})[w.slot] || ''));
}
function applyTurnStepMutation(slot, mutatorFn, fromNavigator = null) {
  // Navigator workflow manager: only ever called by a Prev/Next click
  // (never by "Start"/add-to-journal, which has its own clear — see
  // logTurnStepToJournal) — clears this slot's ephemeral map link
  // whenever the current step actually changes, so a map picked for a
  // step the GM has now moved away from doesn't keep showing "under the
  // step" for a DIFFERENT step that happens to become current next.
  if (navigatorStepMapLink[slot]) navigatorStepMapLink = { ...navigatorStepMapLink, [slot]: null };
  const out = store.update((d) => withTurnStepListsOverlay(d, (c) => mutatorFn(c, slot)));
  // Picked in the Navigator: where is the step played? (tales.js)
  if (fromNavigator) { const cur = getCurrentTurnStep(store.get(), slot); if (cur) askStepScene(slot, cur.step.id, fromNavigator); }
  return out;
}
// A turn step picked in the Navigator (direct request, 2026-12-27): play it
// in the active scene or a new one, and say whether a new one becomes the
// active scene (only one is). A step already in a scene of this turn asks
// nothing; with no scene being played there is only the new one to ask about.
function askStepScene(slot, stepId, anchorEl) {
  const d = store.get();
  if (storyMode(d) !== 'turns') return;
  const q = stepSceneQuestion(d, slot, stepId);
  if (!q) return;
  if (q.held) {
    if (getCurrentTurnStep(d, slot).step.id !== stepId) store.update((x) => withTurnStepListsOverlay(x, (c) => playStepInScene(c, slot, stepId)));
    return toast(`${q.title} is played in Scene ${q.held.number || ''}`.trim());
  }
  const enc = q.active ? sceneEncounter(d, q.active.id) : null;
  const where = q.active ? `Scene ${q.active.number}: ${(enc && enc.name) || q.active.summary || ''}` : '';
  const fields = [
    { key: 'into', type: 'select', value: q.active ? 'active' : 'new', label: `Where is "${q.title}" played?`,
      options: [...(q.active ? [{ value: 'active', label: `In the active scene (${where.slice(0, 60)})` }] : []), { value: 'new', label: 'In a new scene' }] },
    { key: 'make', type: 'select', value: 'yes', label: 'A new scene: make it the active scene? Only one scene is active',
      options: [{ value: 'yes', label: 'Yes, play it now' }, { value: 'no', label: q.active ? 'No, keep playing the active scene' : 'No, start it later' }] },
  ];
  openInlinePrompt('step-scene', { fields, meta: { slot, stepId, title: q.title }, anchorRect: anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : undefined });
}
// Shared by the Campaign panel's own "▶ Start" buttons (data-turn-step-
// start et al) AND the Navigator workflow manager's "+ Add to Journal" —
// deliberately the SAME handler for both (they're the same action from two
// surfaces, not two separate implementations). Direct instruction: "When a
// Campaign step involving a location is added to the journal, include the
// map link with the narrative content" — if navigatorStepMapLink has a map
// picked for THIS slot's CURRENT step, a real @[Map Name] mention
// (resolves via domain/mapMentions.js the moment this text is logged) is
// appended before logging, and the ephemeral link is cleared — it's now
// baked into the Journal text, nothing left to show "under the step."
function logTurnStepToJournal(slot) {
  const current = getCurrentTurnStep(store.get(), slot);
  if (!current) return;
  const mapLink = navigatorStepMapLink[slot];
  const text = (mapLink && mapLink.stepId === current.step.id)
    ? `${current.step.text}\n\n🗺️ @[${mapLink.mapName}]`
    : current.step.text;
  const source = `Turn Step — ${current.group.label} ${current.index + 1}/${current.total}`;
  // Starting the step that was JUST logged (the Journal's latest entry is
  // this same step) doesn't log it a second time.
  const journal = store.get().journal || [];
  const last = journal[journal.length - 1];
  if (last && last.source === source && last.text === text) return toast('Already logged — this step is the latest Journal entry');
  if (mapLink && mapLink.stepId === current.step.id) navigatorStepMapLink = { ...navigatorStepMapLink, [slot]: null };
  // Adds the entry without switching over to the Journal tab.
  // A step happens inside a scene: with none yet in this Campaign Turn, the
  // step brings one, and the turn's Timeline entry with it.
  store.update((d) => {
    const logged = addNote(d, text, source, { timeline: 'turn-step' });
    const entry = (logged.journal || [])[(logged.journal || []).length - 1];
    return sceneForLoggedStep(logged, slot, current.step, entry && entry.id);
  });
  toast('Step logged to Journal and Timeline');
}

// Same fallback shape as store.js's own structuredCloneSafe — most runtimes
// this app targets have a real global structuredClone, but this avoids a
// hard dependency on it.
function cloneProfileSafe(profile) {
  try { return structuredClone(profile); } catch { return JSON.parse(JSON.stringify(profile)); }
}

// --- Ruleset Profile Editor drafts (direct request: explicit Save/Cancel,
// not instant-apply) --------------------------------------------------------
// Seeds a profile's draft from the STORED value the first time it's
// touched this session; every later call returns the SAME draft object
// (further edits mutate it in place via the setX helpers below, each of
// which already returns a new object per the pure-mutator convention —
// this just re-stores whatever they return).
function getProfileDraft(profileId) {
  if (!profileId) return null;
  if (!profileDrafts.has(profileId)) {
    const stored = store.listProfiles().find((p) => p.id === profileId);
    if (!stored) return null;
    profileDrafts.set(profileId, cloneProfileSafe(stored));
  }
  return profileDrafts.get(profileId);
}
function setProfileDraft(profileId, nextDraft) { profileDrafts.set(profileId, nextDraft); }
// Only the three fields a profile draft ever touches are compared — never
// id/name/createdAt/updatedAt, so simply opening the editor (which seeds a
// draft equal to the stored value) never reads as "dirty."
function isProfileDraftDirty(profileId) {
  const draft = profileDrafts.get(profileId);
  if (!draft) return false;
  const stored = store.listProfiles().find((p) => p.id === profileId);
  if (!stored) return false;
  const shape = (p) => JSON.stringify({ storyboardPositions: p.storyboardPositions, moduleEnabled: p.moduleEnabled, ruleset: p.ruleset, crewTasks: p.crewTasks, wikiOpenIn: wikiOpenTarget(p) });
  return shape(draft) !== shape(stored);
}
function saveProfileDraft(profileId) {
  const draft = profileDrafts.get(profileId);
  if (!draft) return;
  store.updateProfile(profileId, (stored) => applyProfileDraft(stored, draft));
  profileDrafts.delete(profileId);
  toast('Profile saved');
  render();
}
function cancelProfileDraft(profileId) {
  if (!profileDrafts.has(profileId)) return;
  profileDrafts.delete(profileId);
  render();
}

// data-shift-prompt's generic inline-prompt placeholder text, per shift
// name — a nicety, not a requirement (the fallback `${name}…` reads fine
// for any future shift this gets wired to without needing an entry here).
const SHIFT_PROMPT_PLACEHOLDERS = {
  'Set Objective': 'What is the party trying to accomplish?',
};

// Tabbed drawer switching (2026-07-04 design review): multiple drawers can
// be pinned open at once (openDrawers), with one visible at a time
// (activeDrawer) — the founding brief wanted "drawers stack side by side";
// tabs were chosen as the tractable version of that (switch instantly
// between an already-open Journal and Oracle without losing either's
// scroll/filter state) without the layout complexity of true multi-pane
// side-by-side panels competing with the Co-Pilot/doc-viewer regions.
let openDrawers = [];
let activeDrawer = null;
// Direct follow-up request: "remember the scroll position of drawers in
// the tab menu for easier navigation when toggling back and forth" —
// .mc-drawer's own scrollTop (the actual scrolling element; .mc-drawer-
// body itself has no overflow of its own) keyed by drawer id, restored on
// switching back to a previously-visited tab instead of always resetting
// to the top. Ephemeral, not persisted campaign data.
let drawerScrollPositions = new Map();
let lastRenderedDrawerId = null;
// Hides the main drawer panel entirely (a floating ☰ icon appears in its
// place) WITHOUT closing anything in openDrawers — "let me see the
// workspace behind this for a second" without losing tabs/scroll/filter
// state. Only reachable via the tab strip's own collapse arrow, which
// only exists once 2+ tabs are open (data-drawer-tabs' own visibility
// gate) — a single open drawer already has its own ✕ to close outright.
let drawerCollapsed = false;
// Panel anchoring (direct follow-up request: "Navbar panels in the right
// section need to have expanding buttons that move the panel to anchor to
// the left of the navbar window... Only have two anchored panels at a
// time where the oldest anchored panel is returned to the navbar panel")
// — any ordinary drawer-tab panel (Journal/Oracle/Cast/Guide/Hexcrawl/
// Dungeon Crawl/Graph/Gallery/...) can be "anchored" to temporarily take
// over the Storyboard's Composer/Navigator columns, overriding whatever
// the active profile's own baseline content there normally is (which
// comes right back once nothing anchored remains — "the underlying
// storyboard panels remain the baseline"). Ephemeral, never persisted,
// capped at 2: index order is oldest-first — the LAST entry is nearest
// the navbar (Navigator slot, where a newly-anchored panel always lands),
// the one before it (if any) is pushed to Composer (further left);
// anchoring a 3rd shifts the oldest entry off the front, which is what
// "returns [it] to the navbar panel" — it simply stops being overridden,
// going back to an ordinary closable/switchable drawer tab. See
// toggleAnchorPanel()/renderStoryboardGrid()/renderActiveDrawerHtmlUnguarded().
let anchoredPanels = [];
let copilotOpen = false;
// `root` is where every handler looks things up. It is the campaign root,
// except while a handler runs for the wiki's in-place editor (below), when
// it looks in the editor first.
let root = null;
let shellRoot = null;
let oracleFilter = '';
let expandedOracleGroups = new Set(); // ephemeral UI state — never persisted
let docFilter = '';
let graphTypes = []; // ephemeral — the Graph legend's type filter: [] shows every type
let graphFilter = ''; // ephemeral — highlights/dims graph-svg nodes by name substring, never removes them
let graphLens = 'all'; // ephemeral — 'all' or 'factions' (FACTION-ROADMAP U6, F7)
let helpOpen = new Set(); // ephemeral — which collapsible "?" tip icons are currently expanded, keyed by a stable per-instance string
let syncConflictsOpen = false; // ephemeral — the header conflict chip's panel (paintSyncIndicators)
let settingsMenuOpen = false; // ephemeral — the header gear's Settings/About dropdown (New Campaign lives only in the Settings drawer now, not this menu)
// Campaign switcher (direct follow-up request): clicking the campaign
// name in the top nav pops up a list of every campaign to switch between
// (with a confirm prompt) plus a "start new campaign" shortcut into
// Settings' own Campaigns tab.
let campaignSwitcherOpen = false;
// Which Hexcrawl palette menu is open ('geography' | 'threat' | 'overlay' | null).
let hexcrawlPaletteMenu = null;
// How many Storyboard sections each map panel covers (1 | 2 | 3), desktop
// only. Battlemap first; Hexcrawl and Dungeon Crawl too (direct request,
// 2026-12-04). Defined below MAXIMIZABLE_MAPS, which lists the same maps.
// The map panel maximized over the Storyboard's left and center sections
// (direct request, 2026-11-11): Battlemap, Hexcrawl and Dungeon Crawl each
// carry a maximize button. Maximizing anchors the map (anchoredPanels, alone)
// as one card across both columns and puts Party on the right. Ephemeral,
// desktop only; mapMaximized() is the one test.
const MAXIMIZABLE_MAPS = ['battlemap', 'hexcrawl', 'dungeoncrawl'];
let maximizedMap = null;
const mapSpans = { battlemap: 1, hexcrawl: 1, dungeoncrawl: 1 };
const mapSpan = (id) => mapSpans[id] || 1;
function mapMaximized() {
  return maximizedMap && anchoredPanels.includes(maximizedMap) && !isCompactTab() ? maximizedMap : null;
}
function mapMaximizeButtonHtml(id, on) {
  return on
    ? `<button type="button" class="icon-btn map-maximize-btn" data-map-maximize="${escapeHtml(id)}" title="Restore: return the map to the panel" aria-label="Restore map">${uiIcon('minimize-2')}</button>`
    : `<button type="button" class="icon-btn map-maximize-btn" data-map-maximize="${escapeHtml(id)}" title="Maximize over the Storyboard's left and center sections, with Party on the right" aria-label="Maximize map">${uiIcon('maximize-2')}</button>`;
}
// A tab the GM brought forward with its nav button (focusDrawerPanel) — the
// tab strip lists it first. A Storyboard slot id when the panel fills a position.
let navbarFrontId = null;
// Direct request: "a startup page on initial app startup that displays the
// available campaigns and an option to open settings" — a full-screen
// landing page shown on every launch (confirmed via AskUserQuestion, not
// just a first-ever-use onboarding step), dismissed by picking a campaign
// or opening Settings. Ephemeral — never persisted, so it's back on the
// next real page load exactly as requested.
let startupScreenOpen = true;
let settingsTab = 'general'; // ephemeral — which Settings tab is active
// Settings restructuring: which sub-tab the Rulesets tab's own internal
// tab bar is showing ('profile'/'turn-steps'/'crew-tasks').
let rulesetsSubTab = 'profile';
// Ruleset Profile Editor tab (design/adr/rules-profiles-multi-campaign.md) —
// which profile the ruleset/module/position editor is currently showing;
// null falls back to the active campaign's own profile
// (currentEditingProfileId()).
let settingsSelectedProfileId = null;
let settingsCampaignId = null; // ephemeral — Settings → Campaigns' configured campaign; see configCampaignId()
// Ruleset Profile Editor drafts (direct request: profile edits apply "when
// the changes are saved," not instantly like the rest of Settings) — one
// uncommitted draft per profile id touched this session, so switching
// which profile you're editing never discards another profile's
// in-progress edits. Only ever holds storyboardPositions/moduleEnabled/
// ruleset/crewTasks — a profile's id/name/createdAt are never drafted
// (rename is its own, separately-committed inline-prompt action). Turn
// Step Lists are no longer part of this draft (direct follow-up request —
// they're a standalone appConfig.turnStepLists inventory now, edited
// instantly via store.updateAppConfig, not through this draft flow — see
// domain/turnStepLists.js). Cleared for a given id on Save (re-seeds fresh
// from the store next time that profile is opened) or Cancel (discards,
// reverting the form to the stored value).
let profileDrafts = new Map();
// Turn Step Lists Settings tab — which step-group sections are expanded;
// collapsed by default (too much to show open at once).
let expandedTurnStepGroups = new Set();
// Which Turn Step List (appConfig.turnStepLists, by id) is currently being
// edited in Settings — direct follow-up request ("create an inventory of
// Turn Step List profiles managed in Settings"). Defaults to the first
// list if unset/stale (see turnStepsSettingsSection's own fallback).
let editingTurnStepListId = null;
// Direct follow-up request: "Turn Step Lists" is its own collapsible
// section in Settings' Turn Step tab (default open) — "Turn Step
// Assignments" (Colony/Starship tab uses) moved out into its own, always-
// visible section below it.
let turnStepListsCollapsed = false;
// Phase B (Settings navigation): the Ruleset Profile Editor's Rules
// Constitution table and Game System Activation list both default to
// showing only the active profile's own Genre Pack's Game Systems, with
// this one shared "Show all Genre Packs" expand control covering both
// (direct request — one toggle, not two that could disagree). Ephemeral,
// not persisted to the profile itself: nothing suggested a GM would want
// this remembered across sessions, so it starts simple.
let showAllGenrePacksInRpe = false;
// Per-step "Move to"/"Branches to" icon toggles (direct follow-up request:
// "right-aligned icons that open a dropdown on the next row if clicked
// into edit mode") — each Set holds the full listId::groupId::stepId keys
// whose own dropdown is currently revealed; independent of each other.
let turnStepMoveEditOpen = new Set();
let turnStepBranchEditOpen = new Set();
// Crew Tasks box (design/adr/rules-profiles-multi-campaign.md, direct
// follow-up request) — which task + party member are picked in Colony's
// dl2 crew-task box, purely ephemeral (nothing is committed to the
// campaign until Log). Reset to null/'' on any Log, or on any Turn Step
// ◂/▸ navigation (a fresh visit to dl2 always starts blank).
// Doc viewer's "right-two-section" position (direct follow-up request) —
// set fresh on every [data-doc-open] click based on where the click came
// from (Colony's Step Text vs. anywhere else), not tracked per tab; never
// persisted, purely a display concern.
let docViewerRightSection = false;
let aboutOpen = false; // ephemeral — the About overlay
let docTagFilters = new Set();
let docTagEditorOpen = new Set(); // ephemeral — which doc/ref cards' tag editors are expanded
let docRenameOpen = new Set(); // ephemeral — which doc/ref cards are showing an inline rename input instead of their title link
let docMissingListOpen = false; // the Documents drawer's list of documents not on this device (direct request, 2026-12-25)
let docTagListOpen = false; // ephemeral — collapses the Documents drawer's tag-filter chip row (can get long once many tags exist)
// Direct follow-up request: "Allow sort and filter option on the doc
// library. Default the sort to ASC alphabetical." — alongside the
// existing free-text search (docFilter) + tag chips (docTagFilters)
// above, which narrow WHICH entries show; these two instead control
// ORDER (docSort, picked from the sort icon's menu). Not persisted — a
// per-session display preference, not campaign data.
let docSort = 'title-asc'; // 'title-asc' | 'title-desc' | 'date-newest' | 'date-oldest'
let docSortMenuOpen = false; // the Docs library's sort icon menu
// The Composer's Encounter wizard (2026-11-08): the step shown (index into
// COMPOSER_STEPS) while it runs, else null; and the campaigns whose
// "no encounters yet — run the wizard?" offer was dismissed this session.
let composerWizardStep = null;
// The Composer's open tab (index into COMPOSER_STEPS) outside the wizard, and
// the wizard's rolled-but-not-yet-kept oracle results ({ "step::path": {
// text, tag } }) and per-step "Others" page.
let composerTab = 0;
let composerWizardResults = {};
/** Switches the Composer (and the wizard, if running) to one section's tab. */
function showComposerTab(key) {
  const n = COMPOSER_STEPS.findIndex((st) => st.key === key);
  if (n < 0) return;
  composerTab = n;
  if (Number.isInteger(composerWizardStep)) composerWizardStep = n;
}
let composerWizardOffset = {};
// The wizard's per-result "put it in" choice ({ "step::path": target }).
let composerWizardTargets = {};
// The New campaign wizard overlay (renderNewCampaignWizard).
let newCampaignWizardOpen = false;
// The last Shadowdark import's result line (Settings › Licenses).
let shadowdarkImportResult = '';
// The Guide tree's move mode (2026-11-08): off by default; the ↕ button turns
// it on, and only then are documents draggable.
let guideReorderMode = false;
let guideDocView = 'collapsed'; // ephemeral — the Guide's active document: 'open', 'collapsed' (each time the Guide opens) or 'closed'
// Campaign wiki (design/WIKI-ROADMAP.md W2), all ephemeral: which entities
// show as a wiki page instead of the editor, Player View, the red link
// being turned into a page, which pages have Page settings open, and the
// Wiki panel's search/type filter.
const wikiReadIds = new Set();
let wikiPlayerView = false;
let wikiRedLinkPick = null;
// The 5PFH weapon row whose ＋ item picker is open, as "gi::wi" (one at a time).
let weaponPick = null;
// The entity whose name is in edit mode in the panel title row (✎ / 💾).
let entityNameEditing = null;
const wikiSettingsOpen = new Set();
let wikiGraphDepth = 1; // a wiki page's Connections: 1 or 2 steps out (W5)
let wikiSearch = '';
let wikiTopicsOpen = new Set(); // ephemeral — Wiki panel topic groups the GM has opened ("type|topic")
let wikiType = '';
let wikiTimelineOn = false;
let storyTurnEdit = ''; // the Navigator Story card's Campaign Turn being changed (a workflow slot)
let partyMembersBrief = false; // the Party panel lists members by picture and name only // the Wiki panel shows the campaign Timeline instead of its pages
// The Guide drop target under a drag, and since when: hovering one entry for
// GUIDE_NEST_MS turns a "move above it" drop into "put it inside".
const GUIDE_NEST_MS = 2000;
let guideHover = { id: null, since: 0, timer: null, el: null };
const composerOfferDismissed = new Set();
let journalEventDate = ''; // the quick event line's in-world date, kept between events (W4)
let journalEditOpen = new Set(); // ephemeral — which journal entries are showing an editable mention-editor instead of their static rendered text
let galleryFilter = ''; // ephemeral — Gallery drawer search box
let galleryTab = 'images'; // ephemeral — the Gallery's Images or Placeholders tab
let lastGalleryTap = { src: '', at: 0 }; // the last click on a Gallery image, for double-click/tap preview
let galleryDetailsOpen = false; // ephemeral — the Gallery's search/tags/notes group, collapsed by default
// Gallery's own "+ Upload" flow (as opposed to an entity's "+ Photo"): the
// resize already happened (canvas work, ui/imageResize.js) by the time
// this is set — { thumbDataUrl, originalDataUrl, mimeType, name } — only
// the addGalleryImages commit itself waits on the GM confirming/editing
// the friendly name in the inline form this drives. null when no upload
// is pending.
let galleryUploadDraft = null;
let galleryTagFilters = new Set(); // ephemeral — Gallery drawer active tag filters
let galleryTagListOpen = false; // ephemeral — collapses the Gallery drawer's tag-filter chip row, same as Documents' own
// Planetfall Grid Battlemap (docs/adr/0023): the built-in icon key
// currently "armed" from the palette (null = not placing anything) — a
// click on the canvas while armed adds one annotation icon there and
// clears this back to null. Dragging a Cast entity or an already-placed
// icon onto the canvas is a separate path (native HTML5 DnD, below) that
// never touches this flag at all.
let battlemapPlacingIcon = null;
// The Battlemap's "From Gallery" picker: open or not, its search text and
// its tag filters (ephemeral).
let battlemapGalleryPickOpen = false;
// The entity whose thumbnail Gallery picker is open (its id), and the
// picker's search and tag filters (direct request, 2026-12-28).
let entityGalleryPick = null;
let entityGallerySearch = '';
let entityGalleryTags = new Set();
let battlemapGallerySearch = '';
let battlemapGalleryTags = new Set();
// Pan/zoom camera (UX batch) — ephemeral, mirrors graphView's own shape/
// reset-on-open convention exactly (no schema change; a GM re-orients in
// one scroll/drag). scale is a multiplier, x/y are CSS pixels the world
// layer is translated by (see updateBattlemapWorldTransform below).
let battlemapCamera = { scale: 1, x: 0, y: 0 };
let battlemapPan = null; // { world, startClientX, startClientY, startX, startY } while a drag-pan is in progress
// Hexcrawl — same ephemeral camera/pan/armed-icon shape as Battlemap's own
// above, generalized to a real-pixel (not 0-1-fraction) unbounded plane.
// hexcrawlPlacingIcon is { layer: 'geography'|'threat'|'river'|'lake'|'road', key }
// or null ('river'/'lake'/'road' carry no key — there's only one of each tool).
let hexcrawlPlacingIcon = null;
let hexcrawlCamera = { scale: 1, x: 0, y: 0 };
let hexcrawlPan = null;
// Direct follow-up request: "allow scrolling of the hexmap by left
// clicking with the mouse to drag" — drag-to-pan used to be disabled
// entirely whenever a tool was armed (to avoid it eating a click meant to
// place something), which meant a GM couldn't scroll the map at all while
// painting. Panning now always starts tracking on mousedown over the
// viewport regardless of armed state; hexcrawlPanMoved flips true once
// the drag has actually moved past a small threshold (onGraphMouseMove),
// and the resulting mouseup (onGraphMouseUp) uses that to decide: a real
// drag suppresses the click that would otherwise follow it (so panning
// never ALSO places/selects whatever the cursor ended up over), while a
// stationary press-and-release still reaches onClick as an ordinary
// click, armed tool or not.
let hexcrawlPanMoved = false;
let hexcrawlSuppressNextClick = false;
// Touch pan/zoom on the hex map (direct bug report, 2026-11-26: "press drag
// on phone does not move the hex grid"). The viewport is touch-action:none,
// so the browser hands a finger drag to nobody and phones never turn one
// into mouse events: one finger now pans the camera, exactly like the mouse
// drag above, and two fingers pinch-zoom about their midpoint.
let hexcrawlPinch = null; // { dist, midX, midY } while two fingers are down
// Fingers on the hex map, by pointer id (2026-12-04: Firefox for Android only
// showed a touch-event pan at the NEXT touch; pointer events fix that).
const hexcrawlFingers = new Map();
// Direct follow-up request: "remove a lake by prompting to remove after a
// double click on the lake." A NATIVE 'dblclick' event turned out unreliable
// here: a plain single click on a hex's own body (data-hex-select/-center)
// almost always re-renders the drawer body when nothing is armed (opens/
// updates the Hex Detail panel, or — for a center click on a linked
// Location — navigates away to the Entity Editor entirely), which replaces
// the DOM node the FIRST click of a would-be double-click landed on; most
// browsers require both clicks to land on the same element to ever fire
// 'dblclick' at all, so it silently never fired once the hex had already
// been re-rendered out from under the gesture. Tracked here manually
// instead — same hex, within a short window — checked as its own branch
// before the normal single-click handling below, so it can intercept
// before that handling's own re-render/navigation ever runs.
let hexcrawlLastClickKey = null;
let hexcrawlLastClickAt = 0;
// Direct follow-up request (river feature) — the pending first edge of an
// in-progress river segment: { mapId, q, r, edge } or null. Set by the
// FIRST data-hex-edge click while the River tool is armed; the SECOND
// click (same hex) completes the segment and this auto-advances to the
// mirrored edge of whichever neighboring hex that segment just exited
// into, so the very next click continues the river without re-arming
// anything — see placeRiverEdgeClick's own doc comment. Cleared whenever
// the River tool itself is disarmed/re-armed, or a map switch happens.
let hexcrawlRiverStart = null;
// Direct follow-up request: "Create a road overlay that duplicates the
// river functionality using a brown line for a road that connects to
// locations, not lakes or oceans" — same shape/lifecycle as
// hexcrawlRiverStart just above, for the Road tool's own in-progress
// segment; River and Road are mutually exclusive armed tools (only one
// hexcrawlPlacingIcon at a time), so at most one of these two is ever
// non-null.
let hexcrawlRoadStart = null;
// Which hex's own detail panel is currently shown below the canvas (null
// = none) — same "click a cell, see/edit it below" shape as World
// Tracker's own worldTrackerSelectedSector.
let hexcrawlSelectedHex = null;
// The axial (q,r) window of hexes actually rendered into the DOM right
// now — starts at a default and only ever GROWS (never shrinks, so a hex
// a GM already painted never disappears mid-session), extended by
// ensureHexcrawlRangeCoversViewport() once a pan/zoom gesture settles and
// the camera has moved near its current edge. This is what makes the hex
// space "unbounded" in practice without ever rendering more hexes than
// are actually near the viewport.
//
// Direct bug report ("Hexcrawl does not render on mobile"), eventually
// bisected (after 3 CSS-based fix attempts failed) to Firefox for
// Android specifically — the SAME real device/campaign/URL renders fine
// in Chrome. That rules out a JS logic or data bug outright (identical
// code, identical data) and points squarely at a rendering/performance
// difference between the two engines. Each hex cell (drawers/index.js's
// hexcrawlGrid) is genuinely heavy: one inline <svg>, one clip-path'd
// div, up to 6 vertex buttons, up to 6 edge buttons, and a center button
// — the OLD default below (-8..8, a 17x17 = 289-hex initial view) meant
// potentially 4000+ DOM nodes with clip-path/SVG painting on the very
// first open, before any interaction at all. That's exactly the kind of
// workload documented to overwhelm a mobile GPU compositor (many
// simultaneously clip-path'd/SVG elements each forced onto their own
// layer) on Gecko/GeckoView specifically, while Chrome's Blink engine
// tends to handle it without issue — plausible even though it can't be
// directly verified in this working environment (no real mobile browser
// or compositor available here). Shrunk to a much lighter initial
// footprint (11x11 = 121 hexes, down ~58%) — ensureHexcrawlRangeCoversViewport
// (already hardened with its own try/catch + bounds-checking) grows this
// on demand as the GM actually pans/zooms, so the "unbounded, explorable"
// design goal is unaffected; only how much renders BEFORE any
// interaction changes.
let hexcrawlRange = { qMin: -5, qMax: 5, rMin: -5, rMax: 5 };

// --- Dungeon Crawl (ephemeral UI state only — nothing here is persisted;
// the committed grid itself lives in campaign.dungeonCrawls) ---------------
// A Tile picked (by an append-handle click, or by reactivating an already-
// placed cell) but not yet committed: { mapId, x, y, archetypeKey, rotation }
// or null. Shown with 4 corner-rotate buttons + a center commit button
// (drawers/index.js's dungeoncrawlCells) — while this is set, every OTHER
// cell's own append-handle is hidden (only one pending placement at a time,
// simplest possible model matching the direct follow-up request's own
// "touch a corner... rotate... click center to commit" single-tile flow).
let dungeonCrawlPending = null;
// Which cell's own detail panel is shown below the grid (null = none) —
// same "click a cell, see/edit it below" shape as hexcrawlSelectedHex.
let dungeonCrawlSelected = null;
// Direct follow-up request: "allow zoom capability to read markings like
// secret doors and color coded encounter zones" — the Tile Detail panel's
// own zoom level (1 = 100%, up to 4 = 400%), reset to 1 whenever a new
// cell is selected so a GM doesn't land on a stale zoom level from the
// last Tile they looked at.
let dungeonCrawlDetailZoom = 1;
// Direct follow-up request: "Allow selection of multiple adjacent tiles
// and replace them with a larger tile that gives a bigger room." While
// armed, clicking an already-placed, not-already-merged Tile toggles its
// "x,y" key in/out of dungeonCrawlMergeSelection instead of the normal
// select/double-click-reactivate behavior — both ephemeral, reset on
// toggling Merge mode off, merging, or switching maps.
let dungeonCrawlMergeMode = false;
// A map left with no entrance: the next Tile tapped becomes it.
let dungeonCrawlConvertEntrance = false;
let dungeonCrawlMergeSelection = new Set();
// Direct follow-up request: "have an invisible 1" grid overlay to each
// tile that will allow graphic objects to snap to the grid... available
// through a dropdown that activates it and can be placed on the tile" —
// which dressing icon (data/dungeonCrawlDressing.js's DUNGEON_DRESSING_
// ICONS key) is currently armed, or '' for none. Mutually exclusive with
// Merge mode in spirit (both interpret a Tile click differently) though
// nothing enforces that explicitly — arming one doesn't auto-disarm the
// other since a GM toggling Merge mode off always clears its own
// selection anyway, and the dressing-click branch is checked first.
let dungeonCrawlArmedDressing = '';
// Manual click-timing tracking for the double-click-to-reactivate gesture
// on an already-placed Tile — same reasoning as hexcrawlLastClickKey/
// hexcrawlLastClickAt above: a single click on a filled cell can select it
// (re-rendering the Tile Detail panel), which can swap out the DOM node a
// native `dblclick` would need both clicks to land on, so the native event
// is unreliable here for the same structural reason it was for Hexcrawl's
// lake removal.
let dungeonCrawlLastClickKey = null;
let dungeonCrawlLastClickAt = 0;
// Long-press-to-reactivate on mobile (no hover, so no dblclick-adjacent
// gesture exists there at all) — a real touch-gesture equivalent per
// CLAUDE.md's "exactly one delegated listener per event type" rule, wired
// into the SAME single delegated touchstart/touchend handlers every other
// touch gesture in this file already uses (onTouchStart/onTouchEnd below),
// not a new listener. `dungeonCrawlLongPressTimer` is the pending
// setTimeout id; `dungeonCrawlLongPressTarget` is the "mapId,x,y" key the
// timer is armed for, so a touchend/touchmove that lands somewhere else
// (or arrives before the timer fires) can tell it's stale and ignore it.
let dungeonCrawlLongPressTimer = null;
let dungeonCrawlLongPressTarget = null;
let dungeonCrawlLongPressStart = null;

// World Tracker (requirements/PLANETFALL_world_tracker.md) — ephemeral UI
// only, same click-based internal-tab-strip shape as Settings' own
// settingsTab/SETTINGS_TABS below. worldTrackerSelectedSector is which
// sector's detail the Sectors tab is currently showing (null = none
// selected yet); worldTrackerMigrateOpen is the Set of feature ids
// currently showing their adjacent-sector migrate picker inline.
let worldTrackerTab = 'sectors';
let worldTrackerSelectedSector = null; // {x,y} | null
let worldTrackerMigrateOpen = new Set();
// Campaign panel's Colony/Starship tab strip (direct follow-up request:
// "Rename the Colony panel to Campaign and add two right-aligned links/
// buttons that enable separate tabs") — same plain-string ephemeral state
// as worldTrackerTab above.
let colonyPanelTab = 'colony';
// The Party panel's tab (2026-11-08): 'party', or a Turn-Step tab moved from
// the Campaign panel ('colony' | 'starship' | 'warband').
let partyPanelTab = 'party';
// Feature-kind labels for World Tracker Journal entries (direct follow-up
// request) — drawers/index.js's own WT_FEATURE_KINDS/wtFeatureLabel are
// private to that file; this is the same handful of labels, just where
// shell.js's addNote() call sites can reach them.
const WT_FEATURE_KIND_LABELS = { alien_site: 'Alien Site', enemy_camp: 'Enemy Camp', resource_node: 'Resource Node', milestone_site: 'Milestone Site' };
function wtFeatureKindLabel(kind) { return WT_FEATURE_KIND_LABELS[kind] || kind; }
// Content Pack export checkboxes (Settings > General) — ephemeral, which
// sections the next "Export Content Pack" click includes; unrelated to
// campaign data itself (domain/contentPack.js's exportContentPack takes
// this exact shape as its second argument).
let contentPackFlags = { entities: false, guide: false, journal: false, journalText: false, images: true };
// Images whose bytes another device has (design/adr/image-transfer.md):
// each link source's fetch state this session ('busy' | 'failed' | 'done').
let linkFetchState = {};
let awaitingFilesToastShown = false;
// Google Drive (design/adr/google-drive.md): the quota last read and what
// the Drive panel is busy with ('connecting' | 'picking' | ''). The token
// itself lives only in ui/googleDrive.js's memory.
let driveQuota = null;
let driveBusy = '';
let awaitingDriveToastShown = false;
// Direct follow-up request: "Available Packs" list (Settings > General) —
// which manifest pack ids currently have a fetch in flight, mirroring
// dataPackImporting's own in-flight-guard role, keyed by id
// since more than one pack can exist.
let contentPackImporting = new Set();
// Licenses tab's per-sourcebook "Load" buttons — same in-flight-guard
// role, keyed by the sourcebook's Reference Library file.
let licenseDocLoading = new Set();
// Export Campaign JSON's opt-in "Include attached files" checkbox (off by
// default — a GM transferring devices ticks it on deliberately, everyone
// else keeps the small plain export). The size preview is computed async
// (IndexedDB) only once the box is actually checked, same lazy-refresh
// shape as refDocBlobKeys/refreshRefDocBlobKeys above.
let exportIncludeAttachments = false;
let exportAttachmentsPreview = null; // null = not yet computed; else {count, bytes}
function refreshExportAttachmentsPreview() {
  const keys = referencedBlobKeys(store.get());
  Promise.all(keys.map((k) => store.getDocBlob(k))).then((blobs) => {
    const present = blobs.filter(Boolean);
    exportAttachmentsPreview = { count: present.length, bytes: present.reduce((sum, b) => sum + b.size, 0) };
    renderDrawerBody();
  });
}
// Rich-text toolbar color button: the field/Range captured at mousedown,
// consulted once the native <input type="color"> the button triggers
// fires its own 'change' — by then the field's live Selection has moved
// to the color input itself, so this is what onChange restores before
// reusing wrapSelectionWithMarkup. null except mid-gesture (mousedown ->
// native picker open -> change), same lifecycle openInlinePrompt's own
// captured-range metadata has for the Link button.
let pendingColorInsert = null;
// @-mention autocomplete (Journal input, Guide editor, WHO/WHERE/WHAT/WHY/HOW
// context fields) — { field, start, end, items, activeIndex } while typing an
// "@partial" run; start/end are the field.value indices of that run
// (including the "@"), replaced in place when a suggestion is chosen. null
// when no suggestion popup is open.
let mentionSuggest = null;
// Generic inline text-entry prompt (replaces every former window.prompt()
// data-entry popup, per direct user request: "as a general rule, do not
// have popup windows for data entry" — see openInlinePrompt/
// commitInlinePrompt/closeInlinePrompt below) — a small floating field
// positioned next to whatever triggered it, the same fixed-position/
// getBoundingClientRect technique mentionSuggest above already uses.
// { kind, label, placeholder, value, meta } while open; each `kind`'s
// actual effect lives in commitInlinePrompt's switch, `meta` carries
// whatever that kind's case needs (a group index, a live mention span,
// a captured Selection Range, ...). null when closed. Deliberately no
// close-on-blur — only Escape/✕/✓ close it, avoiding a focus-race between
// the input's blur and a click on its own submit/cancel buttons.
let inlinePrompt = null;
// Every text field @mentions can be dropped/typed into — Journal's add-note
// box, the Guide editor (previously missing from the drag-and-drop target
// list entirely, despite the Guide's own placeholder copy describing
// @mentions), and the WHO/WHERE/WHAT/WHY/HOW context fields. All are
// .mention-editor contenteditable divs now, not <textarea> — the how.activity
// <select> also carries data-ctx, so this scopes to .mention-editor
// specifically rather than a bare [data-ctx] to exclude it.
const MENTION_FIELD_SELECTOR = '[data-journal-input], [data-guide-input], .mention-editor[data-ctx], .mention-editor[data-entity-field], .mention-editor[data-faction-event-readaloud]';
// The Scene Details fields drawSuggestedOracles (session.js) actually reads
// tag links for — matches its own field list exactly (see onChange below).
const SUGGEST_ORACLES_SCENE_FIELDS = ['opening', 'driver', 'clue', 'complication', 'consequence'];
const SCENE_FIELD_LABELS = { opening: 'Opening', driver: 'Driver', clue: 'Clue', complication: 'Complication', consequence: 'Likely consequence' };
const DROP_TARGET_SELECTOR = `[data-drop-entity], ${MENTION_FIELD_SELECTOR}`;
// Relationship graph pan/zoom — ephemeral, reset whenever the Graph tab is
// freshly opened (see openDrawerTab). {scale, x, y} describes the SVG
// viewBox window into the fixed GRAPH_W x GRAPH_H layout space (see
// drawers/index.js's graph() — GRAPH_W/H here must match its W/H).
const GRAPH_W = 600, GRAPH_H = 520;
let graphSceneId = ''; // ephemeral — the active scene's Encounter the Graph opened on (kept in the graph even unlinked)
let graphSelectedId = ''; // ephemeral — the Graph's selected node: that Encounter at first, then the last node clicked
let graphView = { scale: 1, x: 0, y: 0 };
let graphPan = null; // { svg, startClientX, startClientY, startX, startY } while a mouse-drag pan is in progress
let statblockAddOpen = false; // ephemeral — collapses the "+ Add a statblock" chip row behind a gear icon
let collapsedStatblockGroups = new Set(); // ephemeral — keyed `${entityId}::${groupIndex}`, which statblock group blocks are collapsed
// Direct follow-up request: Five Leagues Character Sheet — the Character
// Type/Origin "?" info toggle is a SINGLE value (not a Set), keyed
// `${entityId}::characterType` or `${entityId}::origin`, so opening one's
// in-place description panel always closes the other's ("just one set of
// text viewable at a time"); the Items table's own per-row Notes toggle
// is a Set (several rows may be expanded at once), keyed
// `${entityId}::${groupIndex}::${itemIndex}`.
let fiveLeaguesInfoOpen = null;
let fiveLeaguesItemNotesOpen = new Set();
// The NPC whose Background shows the custom-detail box (its dropdown's
// "+ Add custom detail"); hidden again once the detail is added.
let bgCustomDetailFor = null;
// Direct follow-up request: "select the attacker NPC first which is
// highlighted in red and then select the defender highlighted in blue.
// then select attack button roll using the 5lfb rules" — replaces the
// Combat Tracker's old entityPicker-overlay-based opponent selection for
// the fiveleagues ruleset specifically; ephemeral (not persisted — unlike
// the general-purpose, every-ruleset activeEntryId in domain/
// combatTracker.js, which this leaves completely untouched).
let combatAttackerEntryId = null;
let combatDefenderEntryId = null;
// Direct follow-up request: "Factor in armor and all other combat
// conditions listed in the basic... ruleset... Prompt with questions for
// optional attributes or abilities or buffs that have limited uses for
// consideration to be applied. then complete the challenge roll and
// present the winner result." tactic is Attacker-only (this app's single-
// exchange Combat Tracker never collects the Defender's own tactic —
// Fight Furiously is explicitly attacker-only per the real rules anyway,
// p.40, and a multi-exchange melee's role-swapping that the OTHER two
// tactics otherwise care about doesn't apply to a one-shot roll).
// counterAttack auto-initializes from entityHasFiveLeaguesCounterAttack
// the moment a Defender is picked (always GM-overridable afterward,
// since Counter Attack's real sources also include untrackable terrain);
// defenderStunned/attackerStunned default unticked — this app has no
// persisted per-combatant Stun state to auto-detect from, so the GM
// confirms it each time instead (p.44's own Combat Bonus rule).
// rangedBand (direct follow-up request: "during a ranged combat attack,
// prompt the user for range details per rules on p.39 regarding distance
// and cover") only ever matters when the Attacker's own active weapon
// (domain/fiveLeagues.js's getFiveLeaguesActiveWeapon, a PERSISTED
// per-entity choice — see that function's own doc comment — not an
// ephemeral one like everything else here) resolves to a ranged one;
// defaults to the closest/easiest band, the GM narrows it down before
// rolling.
function defaultCombatOptions() {
  return { tactic: 'fight', furiousBonusStat: 'armor', counterAttack: false, defenderStunned: false, attackerStunned: false, rangedBand: 'close', enemyRangedActive: false, shooterMoved: false };
}
let combatOptions = defaultCombatOptions();
let recapOpen = false; // ephemeral — collapses the "Previously on..." session recap panel
let searchOpen = false; // ephemeral — Universal Search overlay
let searchQuery = '';
let searchFilters = {}; // the quick switcher's { type, tag, visibility } (W5)
// ephemeral — the shared "+" entity picker overlay, used by both WHO's
// Actors (Protagonists/Antagonists/Bystanders) and WHERE's Location
// details rows (workspace/index.js). null when closed; { entityType,
// mode, scope, query } when open:
//   entityType 'npc'   — mode one of 'protagonist'|'antagonist'|'bystander',
//     scope null (implicitly the current scene) — candidates are NPCs,
//     Protagonists further filtered to #character-tagged, Antagonists to
//     NOT so tagged (renderEntityPickerOverlay); selecting one calls the
//     matching addScene*() (scenes.js).
//   entityType 'location-current' — mode 'current', scope null — any
//     Location not already in the scene's curated list and not tagged
//     #star/#system; selecting one calls addSceneLocation (scenes.js),
//     which enforces one entity per #district/#site/etc. tag itself.
//     Colony-Base/District used to be their own separate dedicated picker
//     mode here (entityType 'location', tag-filtered, writing a field on
//     one specific Location entity) — retired per direct follow-up
//     request ("just one (+) like the approach for NPCs"); their
//     colonyBaseId/districtId fields stay declared-but-inert on the
//     entity (migration rule 5). System/Star are a separate, always
//     read-only relationship-graph-derived display (getSystemForLocation/
//     getStarForLocation, entities.js) — see entityType 'system' below.
//   entityType 'system' — mode 'system', scope null — Locations tagged
//     #system; selecting one calls setSceneSystem (scenes.js).
let entityPicker = null;
// Navigator workflow manager (direct follow-up request) — which map is
// currently linked to each slot's CURRENT step, ephemeral (never
// persisted — a map link only lives from the moment it's picked until
// "+ Add to Journal" bakes it into a real @[Map Name] mention in the
// logged text, or the GM advances past that step). null means no map
// picked yet for that slot's current step.
let navigatorStepMapLink = { colony: null, starship: null, warband: null };
let oracleEditorOpen = new Set(); // ephemeral — which oracle tables' entry editors are expanded
let oracleTagEditorOpen = new Set(); // ephemeral — which oracle tables' TAG editors are expanded (docs/adr/0016), hidden by default
let oracleResult = null; // ephemeral — {key, roll, text, journalId, toSummary} of the last roll made in the Oracle panel, shown under its row
let oracleListScrollPending = false; // a new roll: scroll the table list to its row once drawn
let oracleListTab = null; // ephemeral — which table's tab the list shows for a group roll (null: the first)
let oracleTagFilter = null; // ephemeral — array of tags a field's 🔮 link jumped here with, or null for the ordinary text-filtered view (mutually exclusive with oracleFilter)
// Direct follow-up request: "If an oracle link is selected on the
// Navigator panel and the oracle panel is activated, route the output of
// the oracles to append to the scene summary on the Navigator. Reset the
// oracle output to the journal if the oracle panel is closed and reopened
// or another panel is activated besides the navigator or oracle panels."
// Set true only by the oracle links that live on the Navigator panel (the
// per-step 🔮 and the Helpful Oracles chips — an entity-field 🔮 elsewhere,
// e.g. the Entity Editor, never touches this); read through
// oracleRoutingActive() by the roll handlers to decide whether a roll appends
// to Scene Summary instead of the Journal. Stays on across any number of rolls
// and any back-and-forth between Oracle and the Navigator; selecting any other
// tab (endOracleRoutingUnlessKept) or closing Oracle clears it.
let oracleRouteToNavigator = false;
// A field's oracle link (an entity's Overview, Agenda, a scene's Driver...)
// sends what is rolled back to that field (direct request, 2026-12-28):
// { kind: 'entity'|'scene', id, field, label, separator }, or null. Kept while
// the GM moves between Oracle and the record; closing Oracle, the banner's
// ✕, another oracle link, or selecting another kind of tab clears it.
let oracleFieldRoute = null;
let expandedGuideNodes = new Set(); // ephemeral — which Guide tree nodes are expanded (docs/adr/0017)
let guideRenameOpen = new Set(); // ephemeral — which Guide docs (tree row or the active title) are showing an inline rename input
let entitySearch = ''; // ephemeral — Entities panel name/tag search
let entitySelectMode = false; // ephemeral — the Entities panel's Select mode
let entitySelected = new Set(); // ephemeral — the records picked in Select mode
// Deliberate linking on the Entities list (design/adr/entity-link-gesture.md):
// the one row armed as a drag source, by double-click or long-press. Every
// other row only opens on click and lets a touch scroll the list.
let entityLinkArmedId = '';
let castOpenTimer = null; // a single click's open, held back so a double-click can arm instead
let castLongPress = null; // {id, x, y, timer} while a finger rests on a row
let suppressCastClickUntil = 0; // the click a long-press leaves behind
const CAST_DOUBLE_CLICK_MS = 300;
const CAST_LONG_PRESS_MS = 450;
let entityGroupBy = ''; // ephemeral — Entities panel Group by: '' (none), 'faction', 'location' or 'conflict'
let entityTypeFilter = 'npc'; // ephemeral — Entities panel type filter (direct follow-up request: NPC is the default on open, '' = all)
let entityTagFilters = new Set(); // ephemeral — Entities panel cumulative tag sub-filter (ADR 0012), AND semantics, mirrors docTagFilters
let entityTagListOpen = false; // ephemeral — collapses the tag sub-filter chip row, mirrors docTagListOpen
let entityGenerateOpen = false; // ephemeral — the Entities head's ＋ shows/hides its Generate… dropdown
let entityFiltersOpen = false; // ephemeral — the Entities head's search icon shows/hides search, type chips and tags
let catalogPickerOpen = false; // ephemeral — the Entities drawer's "+ Item from catalog" (ADR 0012) inline picker, open or not
let enhancementDraft = {}; // ephemeral — entityId -> name text rolled into the Enhancements add-form's name field, overwritten by each 🎲 roll until "Install" commits it (docs/adr/next-request.md, 2026-07-06)
let expandedEnhancements = new Set(); // ephemeral — entity ids whose Enhancements section is expanded (collapsed by default)
let expandedSceneFields = new Set(); // ephemeral — "sceneId::field" keys whose Scene Details field is expanded (UX batch, collapsed by default; click the label to expand)
let collapsedToolbars = new Set(); // ephemeral — rich-text toolbar keys OVERRIDDEN away from campaign.settings.toolbarCollapsedByDefault (mentionEditor.js's toolbarCollapsed() XORs this against the default; see UX batch)
let expandedPartyMembers = new Set(); // ephemeral — entity ids whose Party member card shows its statblocks (collapsed by default; click the name to expand, UX batch)
let expandedWhatConflicts = new Set(); // ephemeral — Conflict entity ids whose chip under WHAT's Situation field shows its detail box (direct follow-up request, collapsed by default; click the chip to toggle)
let expandedPartyStatField = null; // ephemeral — the single "entityId::gi::fi" key (or null) whose Party Roster track pill shows its full tracker view below; a single value, not a Set, so picking a different track field REPLACES the open one instead of stacking a second (direct follow-up request)
let collapsedOverview = new Set(); // ephemeral — entity ids whose Overview field has been explicitly collapsed (open by default)
let expandedRelationships = new Set(); // ephemeral — "<entity id>:<other id>" relationship rows opened to show type and comment
let collapsedEntityTags = new Set(); // ephemeral — entity ids whose Tags chip list has been explicitly collapsed (open by default, direct follow-up request)
let expandedContracts = new Set(); // ephemeral — contract (Thread) ids whose full row is expanded (collapsed to just the name by default, UX batch)
let tradeLocationTagFilter = ''; // ephemeral — Trade tab's Location tag filter (UX batch), narrows the Location <select>'s options
let basesOfInfluenceToggled = new Set(); // ephemeral — faction ids whose Bases of Influence section has been explicitly flipped away from its DATA-driven default (open if empty, collapsed if any bases exist — direct request)
let expandedConflictDepth = new Set(); // ephemeral — conflict entity ids whose "Add depth" section is expanded (Faction Conflict, collapsed by default per the validated hero-path/depth split)
let conflictEscalationSuggestions = []; // ephemeral — computed right after a Faction Turn commit (suggestedConflictEscalations); a dismissible one-click "did this affect a tracked conflict?" prompt, never applied automatically (Article II)
let mechanicsScanning = false; // ephemeral — true while scanMechanicsIndex()'s async PDF.js scan is in flight (docs/adr/0014)
// Source Data's per-zone data-pack imports in flight, keyed by manifest pack id.
let dataPackImporting = new Set();
let tocScanning = false; // ephemeral — true while scanAndGenerateToc()'s async PDF.js outline scan is in flight (design/adr/reference-toc-library.md)
let tocOfferOpen = false; // ephemeral — Settings → General's per-sourcebook "Create Guide TOC" list, shown or not
const tocPromptedThisSession = new Set(); // sourceKeys already asked about since load — never ask twice while a scan is still in flight
let lastTocSyncSignature = null; // see syncRememberedTocs()

// Runs a TOC scan over `sources` (domain/toc.js's listTocSources shape)
// and reports the outcome. Shared by the open-a-PDF prompt, the upload
// prompt, and Settings → General's sourcebook list.
function runTocScan(sources) {
  if (!sources.length) return;
  tocScanning = true;
  renderDrawerBody();
  scanAndGenerateToc(store, { sources })
    .then(({ generated, skipped, existing, unresolved }) => {
      tocScanning = false;
      if (generated > 0) {
        // The new entry lands nested under a "Table of Contents" Guide doc,
        // which the tree renders collapsed by default (expandedGuideNodes
        // starts empty) — without this, a successful scan looked identical
        // to "nothing happened" unless the GM already knew to click the
        // parent's caret.
        const parent = ((store.get().guide && store.get().guide.docs) || []).find((g) => !g.parentId && g.title === TOC_PARENT_TITLE);
        if (parent) expandedGuideNodes.add(parent.id);
      }
      renderDrawerBody();
      if (sources.length > 1) {
        const parts = [`${generated} generated`];
        if (existing) parts.push(`${existing} already had one`);
        if (skipped) parts.push(`${skipped} without bookmarks`);
        if (unresolved) parts.push(`${unresolved} with unreadable bookmarks`);
        return toast(`Table of Contents: ${parts.join(', ')}`);
      }
      const title = sources[0].docTitle;
      if (generated) toast(`Table of Contents added for "${title}" — see Guide → Table of Contents`);
      else if (existing) toast(`"${title}" already has a Table of Contents in the Guide`);
      // Bookmarks seen but none resolved to a page — a different, more
      // diagnostic message than "no bookmarks," since the fix belongs in
      // this scanner rather than the PDF itself.
      else if (unresolved) toast(`"${title}" has bookmarks, but none could be resolved to a page — its bookmark format isn't supported yet`);
      else toast(`"${title}" has no bookmarks — nothing to generate`);
    })
    .catch((err) => { tocScanning = false; renderDrawerBody(); toast(`Table of Contents scan failed — ${err.message}`); });
}

// Opening a PDF with no Guide TOC asks once whether to make one. A "no"
// is remembered for this campaign only (documents.tocDeclined); a PDF
// whose scan is already remembered app-wide never asks — its TOC (if it
// has bookmarks) arrives via syncRememberedTocs() instead.
function maybePromptToc(tabKey) {
  if (!canScanToc()) return;
  const doc = store.get();
  const source = listTocSources(doc, refDocBlobKeys).find((s) => s.tabKey === tabKey);
  if (!source || tocPromptedThisSession.has(source.sourceKey)) return;
  if (!tocPromptNeeded(doc, store.getAppConfig().tocLibrary || {}, source)) return;
  tocPromptedThisSession.add(source.sourceKey);
  // Deferred a tick so the viewer paints before the (blocking) confirm.
  setTimeout(() => {
    if (window.confirm(`"${source.docTitle}" has no Table of Contents in the Guide yet. Generate one from its PDF bookmarks?`)) return runTocScan([source]);
    store.update((d) => declineToc(d, source.sourceKey));
    toast('Won’t ask again in this campaign — Settings → General can still create it');
  }, 0);
}

// Every campaign showing a PDF in its Docs library gets that PDF's
// remembered TOC (appConfig.tocLibrary), unless it declined or already
// has one. Checked from render() but only acts when the inputs actually
// changed — campaign, the PDFs on show, or the remembered scans — so a
// campaign switch, a sourcebook import, or a scan in another campaign
// all land here without hooking each of those paths separately.
function syncRememberedTocs() {
  const doc = store.get();
  if (!doc) return;
  const library = store.getAppConfig().tocLibrary || {};
  const sources = listTocSources(doc, refDocBlobKeys);
  const signature = `${doc.meta && doc.meta.id}|${sources.map((s) => `${s.sourceKey}=${s.docTitle}`).join(',')}|${Object.keys(library).join(',')}`;
  if (signature === lastTocSyncSignature) return;
  lastTocSyncSignature = signature;
  if (!applyRememberedTocs(doc, library, sources).added) return;
  // Deferred: render() is mid-flight, and store.update() re-renders.
  queueMicrotask(() => store.update((d) => applyRememberedTocs(d, store.getAppConfig().tocLibrary || {}, listTocSources(d, refDocBlobKeys)).campaign));
}
let lensPickerOpen = false; // ephemeral — "What Happens Next?"'s Suggestion Lens chip picker, open or not (docs/adr/0009)
let lensDraw = []; // ephemeral — the current random draw of lens chips, fixed until re-opened (not redrawn on every unrelated re-render)
let whyLensPickerOpen = false; // ephemeral — WHY's own "Suggest a Lens" picker (docs/adr/0039 Phase 2) — separate from lensPickerOpen/lensDraw above so the two never interfere
let whyLensDraw = []; // ephemeral — WHY's scene-context-weighted lens draw, fixed until re-opened
// ephemeral — the Advisor's "Suggested oracles" history stack (direct
// follow-up request: "whenever anything is added to the Advisor, place it
// as a new entry in a box at the top... move previous entries down"),
// newest first, capped to 6 — copilotPanel.js's suggestedOraclesBlock
// shows the first 3 expanded and the next 3 as collapsed <details> for
// lookup, dropping anything older. Every draw trigger (WHAT's "Suggest
// oracles" button, its Intent/Scene-Details auto-trigger, WHERE's Regional
// faction activity 💡) pushes a new entry via pushSuggestedOracleEntry
// below rather than overwriting a single slot.
// Each item in `items` is already a `{path, target}` pair (session.js's
// drawSuggestedOracles/drawFactionActivityOracles) — direct follow-up
// request: "each must map to one of the fields under [Scene Details]...
// if a field is not mapped... add as an entry to Journal." `target` is one
// of SUGGEST_ORACLES_SCENE_FIELDS (below) when the drawn table shares a tag
// with that Scene Details field's own 🔮 link, or null when nothing
// matches (WHERE's #faction/#agenda draw never matches one) — the
// checkmark (data-advisor-result-accept, see advisorOracleResults/
// advisorDrafts below) reads it PER ITEM now, not once for the whole
// entry, since a single batch can legitimately span several fields.
let suggestedOracleEntries = [];
function pushSuggestedOracleEntry(label, items) {
  if (!items || !items.length) return;
  suggestedOracleEntries = [{ id: 'sug_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), label, paths: items }, ...suggestedOracleEntries].slice(0, 6);
}
// Advisor "stage, then apply" mechanic (direct follow-up request: "any
// oracle or suggestion made in the Advisor should have a field it modifies
// in the Composer... each oracle should display its results in a text
// label with a checkmark to accept it into the suggestion field by
// appending it... The current text suggestion should be editable"). Every
// card that offers a Scene Details target (target one of
// SUGGEST_ORACLES_SCENE_FIELDS) uses this — "Suggested oracles" (whichever
// of opening/driver/clue/complication/consequence the chip itself maps to)
// and "If nothing changes…" (always 'consequence') — both share this one
// small mechanism rather than each getting a bespoke one:
//   1. Rolling a chip (data-advisor-oracle-roll) stores its result text in
//      advisorOracleResults, keyed by a caller-chosen resultKey — shown as
//      a plain text label, NOT committed anywhere yet.
//   2. Checking it off (data-advisor-result-accept) appends that text into
//      advisorDrafts[target] and clears the shown result — or, when target
//      is the literal string 'journal' (nothing mapped), commits straight
//      to a new Journal note instead, no staging step.
//   3. advisorDrafts[target] is a normal editable textarea (direct typing
//      updates it too, same live-sync pattern as inspirationDrafts below) —
//      "the default value can be changed."
//   4. data-advisor-draft-apply writes the CURRENT draft text into the real
//      Scene Details field (updateSceneField, appending to any existing
//      content, same non-destructive convention the old direct-roll
//      behavior already used) and clears the draft, so "applied" is
//      visually obvious.
let advisorOracleResults = {}; // ephemeral — resultKey -> last-rolled text, cleared once accepted
let advisorDrafts = {}; // ephemeral — editable staging text per Scene Details field target (opening/driver/clue/complication/consequence), keys created lazily
let advisorConsequenceDraw = null; // ephemeral — "If nothing changes…"'s own on-demand table-path draw (drawConsequenceOracles), null until the GM asks for one
let dismissedStoryOptionIds = new Set(); // ephemeral — Story Option ids the GM has accepted (rolled/journaled) or explicitly dismissed (docs/adr/0039 Phase 2, mirrors ADR 0036's dismissible-suggestion pattern) — filtered out of both storyOptionsBlock (WHY) and the Co-Pilot's condensed card so a used/dismissed option makes room for the next-ranked one instead of lingering
let selectedStoryOptionIds = new Set(); // ephemeral — Story Option ids checked "in play" for the Story Dashboard's Narrative Composer (docs/adr/0040 Phase 12b) — a DIFFERENT concept from dismissedStoryOptionIds above ("used/not interested" vs. "include in the draft"), never persisted
// Scene Summary (the Navigator's narrativeComposerBlock) — direct follow-up
// request, now a real editable field. null means "nothing typed yet, still
// live-tracking WHO/WHERE/Story-Options" (unchanged default behavior for a
// GM who never touches it); once set to a string (by editing it directly,
// clicking Clear, or clicking Reload), it's a frozen snapshot the GM owns
// until Reload explicitly re-syncs it — never silently overwritten by an
// unrelated render the way a perpetually-live field would be. Ephemeral,
// never persisted, same convention as inspirationDrafts/advisorDrafts.
let sceneSummaryOverride = null;
let catalogSearch = ''; // ephemeral — the catalog picker's own name/tag search
let relPickerOpen = false; // ephemeral — the Entity Editor Relationships section's "Find entity to link" searchable overlay (design/UX-ROADMAP.md, phone-focused), open or not
let relPickerFilter = ''; // ephemeral — that overlay's own name/type/tags search
let partyTrackerAddOpen = false; // ephemeral — the inline "+ Tracker" name/type creation form, open or not
let partyTrackersEditOpen = false; // ephemeral — one shared edit-mode toggle (pencil icon, Party Trackers header) for the WHOLE tracker list, direct follow-up request: the ✕ remove button and the name's editable input are hidden by default (plain label instead) and only shown while this is on
// Party drawer's own collapsible section headers (direct follow-up
// request: "Make Party Roster header collapseable as well as... Party
// Trackers, Shared Assets, Cargo Manifest and Contracts"). Same XOR-
// against-a-default pattern collapsibleThumbGroup (workspace/index.js)
// already uses — a key present in this Set means "toggled AWAY from its
// own default," not "collapsed" outright, so Party Roster (default open)
// and the other four (default collapsed) can share one Set with opposite
// defaults. Reset specifically on a genuine fresh Party-drawer open (see
// openDrawerTab below), NOT on merely switching focus to/from an already-
// open tab — "collapsed by default when opening the Party Tracker (not
// when switching focus to other open tabs)," direct quote.
let collapsedPartySections = new Set();
// Campaign panel's own section keys (drawers/index.js's colonyTabHtml/
// starshipTabHtml) and Party's own (partyMemberCard/party()) — direct
// follow-up requests: (1) "show the [Campaign] panel with all headers
// collapsed whenever opening or changing tabs to the Campaign panel", (2)
// "make the Campaign and Party headers... toggle the section headers to
// open or close" (isSectionsAllCollapsed/setSectionsCollapsed below, and
// the [data-drawer-title] click handler), and (3) "by default, the section
// headers for [Campaign and Party] should all be collapsed" — every entry
// below now defaults collapsed:true (Party Roster used to default open;
// no longer). Each defaultCollapsed value here must match the matching
// isPartySectionCollapsed(ui, key, ...) call's own hardcoded default in
// drawers/index.js — the two are deliberately duplicated (see that
// function's own comment) rather than shared, since collapsedPartySections
// itself is shell.js-owned ephemeral state read/written directly here,
// not through a per-render UI snapshot drawers/index.js could import.
const CAMPAIGN_SECTION_KEYS = [
  // Campaign Guide (all three sub-tabs' copies) starts EXPANDED every time
  // the Campaign panel opens, regardless of the other sections; it can
  // still be collapsed by hand or by the panel's collapse-all.
  { key: 'campaignGuide', defaultCollapsed: false },
  { key: 'colonyTurnSheet', defaultCollapsed: true },
  { key: 'crewRoster', defaultCollapsed: true },
  { key: 'lifeformEncounters', defaultCollapsed: true },
  // Starship sub-tab's own mirror of campaignGuide (direct follow-up
  // request: "the Campaign Turn row and Turn Step description row under a
  // ... section header on the Starship tab like on the Colony tab") — kept
  // in this same list so the drawer title's collapse-all/expand-all and
  // the force-collapse-on-tab-open both cover the Starship sub-tab too,
  // not just whichever sub-tab happens to be active at the time.
  { key: 'starshipCampaignGuide', defaultCollapsed: false },
];
const CAMPAIGN_GUIDE_KEYS = new Set(['campaignGuide', 'starshipCampaignGuide']);
const PARTY_SECTION_KEYS = [
  // 'roster' removed (direct follow-up request: "removing the Party Roster
  // subheader to always show party members") — the member list no longer
  // has its own collapsible section at all, so it's no longer part of the
  // Party title's collapse-all/expand-all sweep either.
  { key: 'starship', defaultCollapsed: true },
  { key: 'relationships', defaultCollapsed: true },
  { key: 'trackers', defaultCollapsed: true },
  { key: 'sharedGear', defaultCollapsed: true },
  { key: 'sharedAssets', defaultCollapsed: true },
  { key: 'storageAssets', defaultCollapsed: true },
  { key: 'cargoManifest', defaultCollapsed: true },
];
// Same XOR-against-a-default read drawers/index.js's own
// isPartySectionCollapsed uses, duplicated here (not imported — shell.js
// owns collapsedPartySections itself, and this is a two-line check) rather
// than routing through a UI snapshot.
function isSectionCollapsed(key, defaultCollapsed) {
  const toggled = collapsedPartySections.has(key);
  return defaultCollapsed ? !toggled : toggled;
}
function areAllSectionsCollapsed(sections) {
  return sections.every(({ key, defaultCollapsed }) => isSectionCollapsed(key, defaultCollapsed));
}
// Forces every section in the list to the SAME collapsed/open state
// regardless of its own individual default, by adding/removing it from
// collapsedPartySections as needed to produce that result.
function setSectionsCollapsed(sections, collapsed) {
  for (const { key, defaultCollapsed } of sections) {
    const shouldBeToggled = defaultCollapsed ? !collapsed : collapsed;
    if (shouldBeToggled) collapsedPartySections.add(key); else collapsedPartySections.delete(key);
  }
}
let partyTrackerDraftKind = 'meter'; // ephemeral — the creation form's in-progress type pick, so its size/difficulty sub-field can react before the tracker actually exists
let partyTrackerDraftName = ''; // ephemeral — mirrors the creation form's name input so a kind-change re-render (which rebuilds that input from scratch) doesn't wipe out whatever the GM already typed
// The Oracle panel's Rulebook section (direct request, 2026-12-25): which
// tables are open, the Tables/Glossary tab, the glossary search, the last
// roll or pick, and the books being read right now.
let rbOracleOpen = new Set();
let rbOracleTab = 'tables';
let rbGlossaryQuery = '';
let rbGlossaryCategory = '';
let rbOracleResult = null;
let rbScanning = new Set();
let tradeLocationId = ''; // ephemeral — which Location's market the Trade drawer currently shows
let tradeContractAddOpen = false; // ephemeral — the inline "+ Contract" creation form, open or not
// Faction Events (docs/adr/0031/0032) is now an ordinary DRAWERS tab
// (`renderDrawer('faction-events', ...)`, ui/drawers/factionEvents.js) —
// no separate visibility flag needed, `openDrawers`/`activeDrawer` alone
// decide whether it's showing, same as every other drawer. Only its own
// ephemeral review/filter state stays here (not persisted): `factionEventsDrafts`
// holds the current batch of proposed-but-not-yet-committed turn drafts
// (Step mode: a 1-item array; Full Round: one per eligible faction,
// chained — see domain/factionTurnEngine.js's module doc comment for why
// a round's drafts commit as an all-or-nothing batch). `factionEventsFactionFilterId`
// narrows the committed-events feed by faction ('' = no filter) — WHO's
// "Factions active nearby" jumps set it. `factionEventsLocationFilterId`
// starts `null` ("not yet touched this session" — factionEvents.js then
// defaults it to WHERE's own Active Location on every render, so it
// auto-updates as WHERE changes); once the GM explicitly picks a value
// via the dropdown (including '' for a deliberate "All locations"), that
// choice sticks and stops auto-following WHERE — WHERE's "Faction
// activity here" jumps also count as an explicit pick. `factionEventsStepFactionId`
// remembers which faction is picked in the Step dropdown so its name
// stays visible on the form until changed (direct request) — cleared back
// to unset by picking a different one; not persisted, same ephemeral
// lifetime as every other filter here.
let factionEventsDrafts = null;
let factionEventsFactionFilterId = '';
let factionEventsLocationFilterId = null;
let factionEventsStepFactionId = '';
// Whole-card relocation (direct request): the down-arrow on the Faction
// Events card's own top row moves it OUT of the drawer tab stack and into
// the WHERE workspace tab as a docked side panel; the up-arrow there pops
// it back. Only one of "drawer tab" / "docked in WHERE" is ever true at
// once — docking closes the drawer tab (data-faction-events-dock), and
// undocking re-opens it (data-faction-events-undock) — so the same
// renderFactionEvents() call never runs twice for one render pass.
let factionEventsDockedInWhere = false;
// The Factions panel (drawers/factions.js, FACTION-ROADMAP U3) and the
// entity peek popover (U2): ephemeral view state, never persisted.
let factionsTab = 'overview';
let factionsDetailId = '';
let factionsSearch = '';
let factionsWebPair = '';
let factionsOpenSections = new Set(['identity', 'motivation']);
let factionsClassicOpen = false;
// F8: whether the ✨ Retell prompt box is open under the digest.
let factionsRetellOpen = false;
let peekEntityId = '';
let peekPinned = false;
let peekConfirm = ''; // a quick action waiting for its inline confirm (F2)
let peekFromId = ''; // the faction record a faction's peek was opened from
let factionsHistFilter = {};
let factionsRecordOpen = false;
// The Faction Turn preview (F3): actions the GM unticked, and critical ones ticked.
let runSkip = new Set();
// The Review Queue (F4): unticked changes ('eventId::changeId'), the
// Needs decision / Briefs sub-tab, and which card is in Modify or Reject.
let reviewSkip = new Set();
let reviewTab = 'needs';
let reviewModifyId = '';
let reviewRejectId = '';
// The Factions directory's filters (U14).
let factionsFilter = {};
// Hooks (F6): the tab's filters, an oracle answer shown but not yet kept,
// and the claim chosen for a rumor or discovery, by Hook id.
let factionsHookFilter = {};
let factionsOracleRoll = null;
let factionsHookClaim = {};
// The Timeline's filters (FACTION-ROADMAP U7): which kinds show, and one
// entity every shown item must involve.
let timelineKinds = new Set();
let timelineEntityId = '';
let factionRoundHistoryOpen = false; // ephemeral — "I want to see the history of faction turns per round" (Living Faction Engine Phase D), collapsed by default
// Story Dashboard section accordion (docs/adr/0040 Phase 12f, replacing
// the retired WHO/WHERE/WHAT/WHY/HOW tab strip) — which of the 5 former
// tabs are currently expanded; default all open so nothing looks like it
// vanished on first load after the tabs were retired. dashboardSectionCursor
// is a separate "which section did Ctrl+Left/Right last land on" pointer
// (not itself an expand/collapse state) — the shortcut's own former home,
// `context.active`, was persisted campaign state; this replacement is
// intentionally ephemeral, same as every other UI-only cursor in this file.
let expandedDashboardSections = new Set(['who', 'where', 'what', 'why', 'how']);
let dashboardSectionCursor = 'who';
// docs/adr/0041 Phase 13a/13b — ephemeral, collapsed by default: which
// NPC scene-cards (WHO) and Location Details blocks (WHERE) are expanded.
let expandedSceneNpcs = new Set();
let expandedLocationDetails = new Set();
let expandedFactionsNearby = new Set(); // ephemeral — WHO's "Factions active nearby" thumbnails, direct follow-up request (parity with NPCs' own scene-detail expand)
// Ephemeral, collapsed on demand (default EXPANDED — empty Set means
// nothing's collapsed): which of WHO's five thumbnail groups
// (Protagonists/Antagonists/Bystanders/Factions active nearby/Assets
// present) are currently collapsed. Direct follow-up request.
let collapsedActorGroups = new Set();
// Co-Pilot's Site Concept / Adventure Seed generators — ephemeral, never
// persisted (a discarded/un-sent draft leaves no trace, same as a lens
// picker's own draw). Keyed by kind ('site'/'seed') rather than two
// separate variables so shell.js's handlers can stay generic.
let inspirationDrafts = { site: null, seed: null };
// The doc-viewer iframe reload guard (below) can't compare against the live
// DOM `frame.src` readback — browsers always return that as a normalized
// ABSOLUTE URL, while resolvedActive.src is a relative path for Reference
// Library docs, so the two could never match and the guard misfired on
// EVERY render (any unrelated store.update() elsewhere in the app would
// reset the iframe to blank mid-load, stranding it white). Tracking "the
// last src I myself set" sidesteps the mismatch entirely.
let lastDocViewerSrc = null;
// Doc blobs in store.js's IndexedDB blob store — originally Reference-
// Library-only (bulk export/import "transfers the docs themselves"), now
// also where every "Import File(s)"-added personal document's bytes live
// (kind:'file' entries with a blobKey; the tab key's `ref:`/`lib:` prefix
// doesn't matter here, both resolve through the same store keyed by an
// opaque string): docBlobUrls caches key -> a real blob: object URL once
// resolved; docBlobCheckedKeys remembers which keys have already been
// checked (whether or not a blob existed) so the render loop doesn't
// re-query IndexedDB on every single render — see the doc-viewer render
// section below for where these are populated/read.
let docBlobUrls = new Map();
let docBlobCheckedKeys = new Set();
// Which Reference Library keys have an imported blob at all — populated
// async (openDrawerTab's 'documents' case, below) so the Documents
// drawer's "☁ Imported" badge (drawers/index.js) can render without the
// pure drawer-render functions needing to touch IndexedDB themselves.
let refDocBlobKeys = new Set();
// Until the first listing lands, nothing is known to be missing, so no
// "not on this device" badge shows.
let refDocBlobKeysLoaded = false;
// The top nav stays on one row at every width: measured with the campaign
// name at full width and nothing allowed to shrink (.mc-header-measuring);
// if that overflows, the "GMAtlas |" title is dropped (.mc-header-compact)
// and the campaign name then truncates with an ellipsis to whatever room
// is left. When even that leaves the name too little room, the buttons drop
// to icons (.mc-header-tight). Runs every render, so a resize/rotation (which re-renders)
// re-fits it too.
// The campaign surface's page stays at the top (see the scroll listener in
// mountShell); the portal is a normal scrolling page and is left alone.
function pinCockpitTop() {
  const portalEl = document.getElementById('portal');
  if (portalEl && !portalEl.hidden) return;
  const se = document.scrollingElement || document.documentElement;
  if (se && (se.scrollTop || se.scrollLeft)) { se.scrollTop = 0; se.scrollLeft = 0; }
}

function fitHeaderToOneRow(root) {
  const header = root.querySelector('.mc-header');
  if (!header) return;
  header.classList.remove('mc-header-compact', 'mc-header-tight');
  header.classList.add('mc-header-measuring');
  const overflows = header.scrollWidth > header.clientWidth + 1;
  header.classList.remove('mc-header-measuring');
  header.classList.toggle('mc-header-compact', overflows);
  const actions = header.querySelector('.header-actions');
  header.classList.toggle('mc-header-tight', overflows && header.clientWidth - actions.offsetWidth < 190);
}

// Pulls one sourcebook PDF from the web server into this browser's doc-blob
// store (keyed by its assets/docs/ path) — what makes it appear in the Docs
// library of any campaign that uses its game system. Resolves to true on
// success; never rejects (a failure is toasted).
function loadLicenseDoc(file, { quiet = false } = {}) {
  if (!canLoadRulesetReference() || licenseDocLoading.has(file)) return Promise.resolve(false);
  // The hosted service never serves another publisher's book (permissions.js
  // referenceDocSource); those come in through "Import my copy" instead.
  const lic = LICENSES.find((l) => l.docs.includes(file));
  if (referenceDocSource(lic, location) !== 'server') { toast('Import your own copy of this book: it isn’t downloadable from this site.'); return Promise.resolve(false); }
  licenseDocLoading = new Set(licenseDocLoading).add(file);
  renderDrawerBody();
  const done = () => { licenseDocLoading = new Set(licenseDocLoading); licenseDocLoading.delete(file); renderDrawerBody(); };
  return fetchRulesetReferenceBlob(file)
    .then(async (blob) => {
      await store.putDocBlob(file, blob);
      refreshRefDocBlobKeys();
      unlockRulebookFor(file);
      done();
      if (!quiet) toast(`${file.split('/').pop()} saved in this browser — it shows in the Docs library of campaigns that use this game`);
      return true;
    })
    .catch((err) => { done(); toast(`Load failed (${file.split('/').pop()}) — ${err.message}`); return false; });
}

// A rulebook PDF just stored unlocks that book's shipped tables (or is
// read), when the campaign plays it and its license is owned (direct
// request, 2026-12-25; ui/rulebookScan.js).
function unlockRulebookFor(file) {
  const doc = store.get();
  for (const b of activeRulebooks(doc)) {
    if (!rulebookDocsFor(b).some((d) => d.file === file)) continue;
    scanRulebookTables(store, b.id)
      .then((rec) => { if (rec) toast(rulebookTablesOutcome(b, rec)); })
      .catch((err) => toast(String((err && err.message) || err)))
      .finally(() => renderDrawerBody());
  }
}

// "Import my copy": stores a PDF the GM picked under the book's own key
// (the same key Load used), so mentions, the TOC library and the Mechanics
// Index keep resolving. Checks it's a PDF; a different file name asks first.
// A blob's first bytes. Blob.arrayBuffer() is missing in older Safari;
// FileReader is everywhere (same fallback as store.js's blobBytes).
function blobHead(blob, n) {
  const part = blob.slice(0, n);
  if (typeof part.arrayBuffer === 'function') return part.arrayBuffer().then((b) => new Uint8Array(b));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(part);
  });
}

async function importLicenseDoc(file, picked, { quiet = false, confirmName = true } = {}) {
  if (!canLoadRulesetReference() || licenseDocLoading.has(file)) return false;
  const check = checkImportedPdf(file, picked.name, await blobHead(picked, 4));
  const expected = file.split('/').pop();
  if (!check.isPdf) { toast(`${picked.name} isn’t a PDF.`); return false; }
  if (confirmName && !check.nameMatches && !window.confirm(`You picked “${picked.name}”, but this book is usually “${expected}”. Use it as ${expected} anyway?`)) return false;
  licenseDocLoading = new Set(licenseDocLoading).add(file);
  renderDrawerBody();
  try {
    await store.putDocBlob(file, picked);
    refreshRefDocBlobKeys();
    unlockRulebookFor(file);
    if (!quiet) toast(`${expected} saved in this browser — it shows in the Docs library of campaigns that use this game`);
    return true;
  } catch (err) {
    toast(`Couldn’t save ${picked.name} — ${err.message}`);
    return false;
  } finally {
    licenseDocLoading = new Set(licenseDocLoading);
    licenseDocLoading.delete(file);
    renderDrawerBody();
  }
}

// Brings picked files into this browser by their contents (roadmap 6.3,
// "re-import the same file"). A file named like a Reference Library book
// this campaign lists (its license owned, its game system designated) is
// stored under that book's key. Any other file, including one named like a
// book this campaign doesn't list (stored as that book it would import and
// then never show), is hashed: if a document in
// this campaign is missing exactly those bytes it fills that link, if one
// already has them it's skipped, and otherwise (`createNew`) it becomes a new
// document keyed by its contents. Resolves to the counts and the new docs.
async function importFilesByContent(files, { createNew }) {
  const doc = store.get();
  const shownBooks = createNew ? listCampaignReferenceDocuments(doc, new Set(listReferenceDocuments(doc).map((r) => r.file))) : [];
  const byBasename = new Map(shownBooks.map((r) => [r.file.split('/').pop().toLowerCase(), r.file]));
  const present = new Set(await store.listDocBlobKeys());
  const result = { matched: 0, filled: 0, already: 0, unmatched: 0, added: [] };
  for (const file of files) {
    const catalogKey = byBasename.get(file.name.toLowerCase());
    if (catalogKey) {
      await store.putDocBlob(catalogKey, file);
      result.matched += 1;
      continue;
    }
    const key = await store.contentKeyFor(file);
    const { action, docs } = classifyImportedFile(store.get(), key, present);
    if (action === 'exists') { result.already += 1; continue; }
    if (action === 'new' && !createNew) { result.unmatched += 1; continue; }
    await store.putDocBlob(key, file);
    present.add(key);
    if (action === 'fill') { result.filled += docs.length; continue; }
    const id = 'doc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    // The display title is derived from the filename (titleCase.js);
    // fileName itself stays the exact original filename.
    const title = titleFromFilename(file.name);
    store.update((d) => addDocument(d, { id, kind: 'file', title, fileName: file.name, mimeType: file.type, blobKey: key }));
    result.added.push({ id, title, file, blobKey: key });
  }
  refreshRefDocBlobKeys();
  return result;
}

// Adds/removes module-owned Party Trackers to match the active profile
// (party.js's syncModuleTrackers) — only touching the store when the result
// actually differs. A store.update() mutator sees the raw doc, so the
// profile-overlaid settings are passed in.
function syncPartyModuleTrackers() {
  const doc = store.get();
  if (!doc) return;
  const settings = doc.settings;
  const before = JSON.stringify((doc.party && doc.party.trackers) || []);
  const after = JSON.stringify((syncModuleTrackers(doc, settings).party || {}).trackers || []);
  // The app's own housekeeping, not the GM's work: doesn't mark a blank
  // campaign as edited (store.update's `system` option).
  if (before !== after) store.update((d) => syncModuleTrackers(d, settings), { system: true });
}

// A map's width controls (Battlemap, Hexcrawl, Dungeon Crawl), shown on the
// panel's own title row (the drawer head, or its Storyboard card when
// anchored): widen one Storyboard section at a time up to all three, or
// narrow one at a time. Desktop only: on phone/tablet the panel already
// fills the screen.
function mapSpanControlsHtml(id) {
  if (isCompactTab()) return '';
  const n = mapSpan(id);
  const widen = n < 3 ? `<button type="button" class="icon-btn" data-map-span-step="${id}::1" title="Widen the map to ${n + 1} Storyboard sections" aria-label="Widen map">${uiIcon('expand')}</button>` : '';
  const narrow = n > 1 ? `<button type="button" class="icon-btn" data-map-span-step="${id}::-1" title="Narrow the map to ${n - 1} Storyboard section${n - 1 === 1 ? '' : 's'}" aria-label="Narrow map">${uiIcon('minimize-2')}</button>` : '';
  return `<span class="battlemap-span-controls" role="group" aria-label="Map width (${n} of 3 sections)">${narrow}${widen}</span>`;
}

function refreshRefDocBlobKeys() {
  store.listDocBlobKeys().then((keys) => {
    refDocBlobKeys = new Set(keys);
    refDocBlobKeysLoaded = true;
    // A key looked up earlier and found empty may have just arrived.
    for (const k of [...docBlobCheckedKeys]) if (!docBlobUrls.has(k)) docBlobCheckedKeys.delete(k);
    render();
  });
}
// Whether some bytes are what a content key (sha256:…) names. Any other key
// (an assets/docs/ path, an old document id) names nothing to check.
async function bytesMatchKey(blob, key) {
  if (!String(key || '').startsWith('sha256:')) return true;
  return (await store.contentKeyFor(blob)) === key;
}
// blob.arrayBuffer() + manual base64 (not FileReader.readAsDataURL) —
// avoids a real cross-realm gotcha FileReader's strict Blob type-checking
// can hit (confirmed while testing this: a Blob round-tripped through
// IndexedDB can come back as a different-but-functionally-identical Blob
// implementation than the one FileReader insists on), and chunks the
// String.fromCharCode call since spreading a multi-MB Uint8Array into it
// in one call risks blowing the engine's argument-count limit.
async function blobToDataUrl(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  return `data:${blob.type || 'application/pdf'};base64,${btoa(binary)}`;
}
// Builds and downloads the bulk Reference Library export as a real .zip —
// every doc-blob-store key as its own separate, individually-openable file
// (zip.js, hand-rolled STORE-only — direct request, reversing the prior
// "one JSON blob of base64 data URLs" design) plus one index.json mapping
// each zip path back to its store key/mimeType, alongside this campaign's
// refOverrides (titles/tags/hidden flags). A Reference Library key uses
// its real assets/docs/-style path as the zip entry name (opens directly
// if the GM ever wants to browse the zip by hand); a personal "Import
// File(s)"-added doc (no such path) uses library/<its real filename>
// instead, deduped against a collision by prefixing the store key.
async function exportRefLibrary() {
  const keys = await store.listDocBlobKeys({ withAliases: false });
  if (!keys.length) return toast('No imported Reference Library docs to export yet — use "Import File(s)" first.');
  const refDocs = listReferenceDocuments(store.get());
  const library = listDocuments(store.get());
  const usedPaths = new Set();
  const files = [];
  const docsIndex = [];
  for (const key of keys) {
    const blob = await store.getDocBlob(key);
    if (!blob) continue;
    const ref = refDocs.find((r) => r.key === key);
    const libDoc = library.find((d) => d.blobKey === key);
    // A content key (sha256:…) has a colon, which isn't allowed in a file
    // name on Windows.
    const safeKey = String(key).replace(/[:\\/]/g, '-');
    let path = ref ? ref.file : (libDoc ? `library/${libDoc.fileName || libDoc.title}` : `unknown/${safeKey}`);
    if (usedPaths.has(path)) path = `${safeKey}-${path}`;
    usedPaths.add(path);
    files.push({ name: path, data: new Uint8Array(await blob.arrayBuffer()) });
    // Each file's content hash travels with it (version 3), so an import
    // can check the bytes and fill any link to them (roadmap 6.3).
    const sha256 = String(key).startsWith('sha256:') ? key : await store.contentKeyFor(blob);
    docsIndex.push({ key, path, mimeType: blob.type || 'application/octet-stream', sha256 });
  }
  const refOverrides = (store.get().documents && store.get().documents.refOverrides) || {};
  const index = { kind: 'gmatlas-reflib-export', version: 3, exportedAt: new Date().toISOString(), refOverrides, docs: docsIndex };
  files.push({ name: 'index.json', data: new TextEncoder().encode(JSON.stringify(index, null, 2)) });
  const blobUrl = URL.createObjectURL(new Blob([buildZip(files)], { type: 'application/zip' }));
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `${exportFilePrefix()}-reference-library-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  toast(`Exported ${docsIndex.length} doc${docsIndex.length === 1 ? '' : 's'} as a zip`);
}
// A shared, reused iframe reliably leaves Chromium's built-in PDF viewer
// stuck in a bad state after enough src changes — confirmed, two real
// reported bugs from the same root cause: a freshly uploaded large data:
// URI PDF would white-screen, and once that happened, EVERY subsequent
// document — including ones that had loaded fine earlier the same session
// — failed with the viewer's own "Failed to load PDF document" error,
// because the SAME wedged iframe kept getting reused underneath every
// later navigation. The previous fix here (blank the src, then defer the
// real one to the next tick via a fixed setTimeout(0), on the theory that
// the built-in viewer just needed a moment to unload first) wasn't
// reliably enough time on a real device, and didn't help at all once the
// viewer was ALREADY wedged from an earlier failed load — no amount of
// waiting fixes a broken viewer instance, only a fresh one does.
// Swapping in a genuinely NEW iframe element for every real navigation
// sidesteps the whole class of problem: a brand-new element has no
// leftover internal viewer state to get stuck in, so there's no unload-
// then-reload sequencing to get right at all — the fresh src can be set
// immediately. cloneNode(false) carries over attributes (including
// data-doc-viewer-frame itself) but no children/listeners — nothing to
// lose, since every interactive control in this app is wired through ONE
// delegated listener on the root (rule 4), never per-element. The next
// render() call re-queries [data-doc-viewer-frame] fresh (already does
// this unconditionally on every call), so the new element is picked up
// automatically — no caller needs to hold onto a reference across renders.
// PDFs GMAtlas's viewer could not open this session: shown in the frame.
const pdfViewFailed = new Set();
function loadDocViewerFrame(frame, nextSrc) {
  const freshFrame = frame.cloneNode(false);
  freshFrame.src = nextSrc;
  frame.replaceWith(freshFrame);
  lastDocViewerSrc = nextSrc;
}
// The dice roll window (see renderDiceRollOverlay) — set by performFieldRoll
// whenever a statblock field is rolled, cleared on close/Escape/backdrop
// click. Shape: { label, method, r } where method picks which fields of r
// (rollAction/rollFlat/rollTraveller's return shape) the window renders.
let diceRollResult = null;
// D&D 5e PDF character-sheet import's review step (direct request, phase
// 4 of this work) — set once parseDnd5eCharacterSheetPdf() resolves,
// holding { entityId, groupIndex, mapped } (mapped is domain/dnd5eImport.js's
// own result shape); cleared on Confirm/Cancel/Escape. Nothing from a
// parsed PDF is ever written to the campaign before the GM confirms it
// here — PDF field extraction is inherently fuzzy, unlike every other
// statblock edit in this app which commits immediately.
let dnd5ePdfImportReview = null;
// The floating top-right dice roller (direct request, modeled on the Iron
// Fellowship/Crew-Link Ironsworn companion app's dice roller button, then
// reworked per direct follow-ups: rather than one die type + a quantity
// counter summed into a total, Builder mode is a POOL — click a die type to
// add one to the list (diceRollerPool, an array of {sides, modifier} in
// the order added, e.g. [{sides:20,modifier:0}, {sides:20,modifier:3},
// {sides:6,modifier:0}] for two d20s — one with a +3 — and a d6), each
// rolled and shown SEPARATELY, never summed (rollDicePool). Clicking a pool
// entry doesn't remove it — it SELECTS/highlights it (diceRollerPoolSelected,
// an index or null, single-select — clicking the same one again deselects);
// Clear then removes just the selected die, or the WHOLE pool if nothing is
// selected. The Modifier number field next to Clear edits the selected
// die's own modifier, disabled when nothing is selected. This is
// deliberately the SAME for every Rules Profile, including one with
// Starforged active — the Starforged action-roll mechanic (d6+stat vs 2d10,
// rollAction) lives entirely in performFieldRoll for Move/stat rolls on an
// entity, a completely separate code path this widget never touched and
// still doesn't; this is only ever a free-form "roll some raw dice" utility
// with no stat of its own to fold in. Custom mode (diceRollerCustomMode)
// is unchanged — a single NdX+modifier notation summed into one total,
// typed into diceRollerCustomText — a genuinely different tool from the
// pool, not something the pool converts into or out of. Rolling reuses the
// existing diceRollResult/renderDiceRollOverlay result window (method:
// 'pool' or 'custom') rather than a second result display.
let diceRollerOpen = false;
let diceRollerPool = [];
let diceRollerPoolSelected = null;
let diceRollerCustomMode = false;
let diceRollerCustomText = '';
// Combat Initiative Tracker (direct request) — panel visibility is
// ephemeral UI state, same posture as diceRollerOpen right above; the
// actual entity list/order lives in campaign.combatTracker (real,
// persisted data, domain/combatTracker.js).
let combatTrackerOpen = false;
let focusInspectorNameNextRender = false; // ephemeral — set by clicking any data-open-entity link/chip, so Entity Detail's name field is focused+selected the moment it renders
let focusInspectorRelationshipNextRender = false; // ephemeral — set by Current Location's "🔗" link (data-location-edit-relationships), so Entity Detail's "add relationship" type field is focused once it renders
let entityDetailFocusEventId = ''; // ephemeral — set when a data-open-entity link also carries data-open-entity-event (a Faction Events turn's faction-name link); factionTurnSectionHtml highlights/expands that one Turn History entry
let locationProximity = null; // ephemeral — { locationId, locationName } for the Advisor's "Located at" card (direct follow-up request) — set whenever a Location entity is opened via data-open-entity; copilotPanel.js recomputes entities.js's proximityToLocation(doc, locationId) fresh on every render rather than storing a frozen list

/** Called by the portal's wiki pages (ui/portal/wiki.js) to show an entity
 *  in the campaign: its entity tab, as the editor (`read: false`) or as the
 *  page. The portal switches the hash back to the campaign first. */
export function openEntityInCampaign(id, { read = false } = {}) {
  if (read) wikiReadIds.add(id); else wikiReadIds.delete(id);
  openDrawerTab('entity-detail');
  store.update((d) => setActiveEntity(d, id));
}

/** The portal's way to open where a backlink lives: a panel ('journal'),
 *  a Guide doc ({guideId}), or a map ({mapKey: 'map:<type>:<id>'}). */
export function openPanelInCampaign(drawerId, { guideId, mapKey } = {}) {
  if (mapKey) return openMapKey(mapKey);
  openDrawerTab(drawerId);
  if (guideId) return store.update((d) => setActiveGuideId(d, guideId));
  return render();
}

// ---- The wiki's in-place editor (portal/wiki.js) -------------------------
// Edit on a wiki page shows the entity editor's own form inside the wiki,
// and its events run through this shell's own handlers, so an edit there
// is exactly an edit in the Entity Editor. While one runs, `root` looks in
// the wiki's editor (and the editor's popups: toast, @-mention suggestions,
// the inline prompt) before the campaign root. The portal root's listeners
// hand the events over (rule 4: still one listener per type per root).
const WIKI_EDITOR = '[data-wiki-editor]';
let surfaceHandlers = {};
let wikiLayer = null;
const renderListeners = new Set();
// Counted so an event from the wiki's editor that only redrew the panel (a
// section opened: renderDrawerBody, not render) still redraws the editor.
let fullDraws = 0;
let drawerBodyDraws = 0;

function wikiEditorHosts() {
  const host = document.querySelector(`#portal:not([hidden]) ${WIKI_EDITOR}`);
  return [host, wikiLayer && wikiLayer.isConnected ? wikiLayer : null].filter(Boolean);
}
const wikiEditorRoot = {
  querySelector: (s) => { for (const h of wikiEditorHosts()) { const n = h.querySelector(s); if (n) return n; } return shellRoot.querySelector(s); },
  querySelectorAll: (s) => [...wikiEditorHosts().flatMap((h) => [...h.querySelectorAll(s)]), ...shellRoot.querySelectorAll(s)],
  contains: (n) => wikiEditorHosts().some((h) => h.contains(n)) || shellRoot.contains(n),
};
function inWikiEditor(target) {
  return !!(target && target.closest && target.closest(`${WIKI_EDITOR}, [data-wiki-editor-layer]`));
}
function withWikiEditorRoot(fn) {
  const saved = root;
  root = wikiEditorRoot;
  try { return fn(); } finally { root = saved; }
}

/** The entity editor's form for `id`, as the Entity Editor panel draws it
 *  (an Encounter record's form included), for the wiki to show. */
export function renderWikiEditor(id) {
  const doc = store.get();
  if (!doc || !getEntity(doc, id)) return '';
  const ui = { ...buildDrawerUi(), wikiReadIds: new Set(), nameInDrawerTitle: false };
  return renderDrawer('entity-detail', { ...doc, entities: { ...doc.entities, activeId: id } }, ui);
}

/** The editor's popups, kept outside the part of the wiki that redraws. */
export function wikiEditorLayer() {
  if (!wikiLayer) {
    wikiLayer = document.createElement('div');
    wikiLayer.className = 'wiki-editor-layer';
    wikiLayer.dataset.wikiEditorLayer = '';
    wikiLayer.innerHTML = `<div class="mention-suggest" data-mention-suggest hidden></div>
      <div class="inline-prompt" data-inline-prompt hidden>
        <div class="inline-prompt-fields" data-inline-prompt-fields></div>
        <div class="inline-prompt-row">
          <button type="button" class="icon-btn" data-inline-prompt-submit aria-label="Confirm">${uiIcon('check')}</button>
          <button type="button" class="icon-btn" data-inline-prompt-cancel aria-label="Cancel">${uiIcon('x')}</button>
        </div>
      </div>
      <div class="toast" data-toast hidden></div>`;
  }
  return wikiLayer;
}

/** Runs an event from the wiki's editor through the shell's handler for
 *  its type; true when there is one. */
export function dispatchWikiEditorEvent(ev) {
  const fn = surfaceHandlers[ev.type];
  if (!fn) return false;
  const full = fullDraws;
  const body = drawerBodyDraws;
  withWikiEditorRoot(() => fn(ev));
  if (fullDraws === full && drawerBodyDraws !== body) notifyRender();
  return true;
}

/** `fn` runs after every redraw, so the wiki's editor can follow it (a
 *  section opened, a field saved). Returns the unsubscribe. */
export function onShellRender(fn) {
  renderListeners.add(fn);
  return () => renderListeners.delete(fn);
}

/** Opens a map from a key 'map:<type>:<id>', or 'map:<type>:<id>:<a>,<b>'
 *  to also select a hex (q,r) or a dungeon tile (x,y) on it — the wiki's
 *  "Show on map" (design/WIKI-ROADMAP.md W3). */
function openMapKey(mapKey) {
  const [, mapType, mapId, at] = String(mapKey || '').split(':');
  const [a, b] = (at || '').split(',').map(Number);
  const spot = at && Number.isInteger(a) && Number.isInteger(b);
  if (mapType === 'battlemap') store.update((d) => setActiveBattlemap(d, mapId));
  else if (mapType === 'hexcrawl') { store.update((d) => setActiveHexMap(d, mapId)); if (spot) hexcrawlSelectedHex = { q: a, r: b }; }
  else if (mapType === 'dungeoncrawl') { store.update((d) => setActiveDungeonMap(d, mapId)); if (spot) { dungeonCrawlPending = null; dungeonCrawlSelected = { mapId, x: a, y: b }; } }
  else return;
  openDrawerTab(mapType);
  render();
  if (spot && mapType === 'hexcrawl') revealHexDetailPanel();
}

/** Adds the Journal's quick event line as an Event entry, then empties it. */
function addQuickEvent() {
  const input = root.querySelector('[data-journal-event]');
  const dateInput = root.querySelector('[data-journal-event-date]');
  const text = input ? input.value.trim() : '';
  if (!text) { if (input) input.focus(); return; }
  const inWorldDate = dateInput ? dateInput.value.trim() : '';
  // The date stays for the next event; the event line empties.
  journalEventDate = inWorldDate;
  store.update((d) => addEvent(d, text, { inWorldDate }));
  // The panel redraws; put the cursor back for the next one.
  const again = root.querySelector('[data-journal-event]');
  if (again) { again.value = ''; again.focus(); }
  toast('Event added');
}

/** Puts a dungeon in a hex (its main Location, or the next open corner) and
 *  says where it went. */
function placeDungeonInHexAndSay(dungeonMapId, hexMapId, q, r) {
  let where = null;
  store.update((d) => { const res = placeDungeonInHex(d, dungeonMapId, hexMapId, q, r); where = res.where; return res.campaign; });
  toast(where === 'center' ? "The dungeon is now this hex's Location."
    : where === 'corner' ? "The dungeon took the hex's next open corner."
    : where === 'already' ? 'That dungeon is already in this hex.'
    : 'All six corners of this hex are full. Clear one first.');
  render();
}

// The Composer is the Encounter entity form (direct request, 2026-11-12;
// domain/encounters.js applyToEncounter/syncCurrentEncounter). The Encounter
// panel is the form for the current Encounter; Cast shows the same form for
// any Encounter record, wrapped in [data-encounter-form="<id>"] when that
// record isn't the current one. An interaction inside such a form (or in the
// entity picker / inline prompt it opened) runs with encounterScope set, and
// every store.update() made meanwhile is applied to that record instead of
// the live scene. Every update also keeps the current Encounter and its
// record equal. A control marked [data-encounter-unscoped] (📌 Make current)
// always acts on the live scene.
let encounterScope = null;
function encounterScopeFor(target) {
  if (!target || !target.closest) return null;
  if (target.closest('[data-encounter-unscoped]')) return null;
  const form = target.closest('[data-encounter-form]');
  if (form) return form.dataset.encounterForm || null;
  if (target.closest('[data-entity-picker-overlay]') && entityPicker && entityPicker.encounterScope) return entityPicker.encounterScope;
  if (target.closest('[data-inline-prompt]') && inlinePrompt && inlinePrompt.encounterScope) return inlinePrompt.encounterScope;
  return null;
}
function runInEncounterScope(scope, fn) {
  const prev = encounterScope;
  const pickerBefore = entityPicker;
  const promptBefore = inlinePrompt;
  encounterScope = scope;
  try { return fn(); } finally {
    // A picker or prompt opened from inside the form finishes there too.
    if (scope) {
      if (entityPicker && entityPicker !== pickerBefore) entityPicker.encounterScope = scope;
      if (inlinePrompt && inlinePrompt !== promptBefore) inlinePrompt.encounterScope = scope;
    }
    encounterScope = prev;
  }
}
function encounterScoped(fn, targetOf = (ev) => ev && ev.target) {
  return function encounterScopedHandler(ev) { return runInEncounterScope(encounterScopeFor(targetOf(ev)), () => fn(ev)); };
}
let encounterStoreHooked = false;
// The workflow a step card's "＋ New Encounter for this step" picked (5PFH
// with Planetfall has two); new play is tied to its step until the
// Encounter is saved. Empty: the default workflow.
let storyEncounterSlot = '';
// Timeline nodes the GM has collapsed (data-tl-toggle keys), this session.
let timelineCollapsed = new Set();
// The Timeline's edit mode (rename, move, delete), this session.
let timelineEditing = false;
let timelineBrief = new Set(); // ephemeral — Timeline items folded to their title (their icon's button)
let nextBeatOpen = false; // the Timeline's "What happens next…" choices are showing
let timelineByDate = false; // the Timeline shows Journal entries by in-world date (W4)
let timelineFiltersOpen = false; // the Timeline's 🔍 shows its filters; closed by default
let timelineAddStepFor = ''; // the scene whose ＋ Add campaign turn step list is showing
const timelineTale = {}; // workflow slot -> the Tale (Campaign Turn record id) the Timeline shows; the one being played when unset
const SCENE_STEPS_FIRST = 'This scene holds turn steps: move them to another scene first (its steps\' Move to… list in edit mode), then it can go to another stage';
const entityBioEditing = new Set(); // NPCs whose Biography box is being edited
const MOVE_REFUSED = "Can't move that there: a turn step stays in its Campaign Turn and in one scene";
function hookEncounterStore() {
  if (encounterStoreHooked) return;
  encounterStoreHooked = true;
  const rawUpdate = store.update;
  store.update = (mutator, opts) => {
    // The act or turn step being played right now (design/adr/story-
    // structure.md), read from the overlaid document (the profile and the
    // turn-step lists aren't on update()'s raw draft): every scene,
    // Encounter or logged turn step this update creates is stamped with it.
    let ref = null;
    try { ref = storyRefNow(store.get(), { slot: storyEncounterSlot }); } catch { ref = null; }
    return rawUpdate((d) => {
      const before = encounterSyncKeys(d);
      // Taken before the mutator (it may change its draft in place): the
      // ids that already exist, and each workflow's Campaign Turn, so a
      // changed turn starts a new turn record (story-structure.md).
      const storyIds = storyItemIds(d);
      const out = encounterScope ? applyToEncounter(d, encounterScope, mutator) : (mutator(d) || d);
      // Then each Campaign Turn's own record and the links to it, and each
      // turn step in only one scene of its turn.
      // Players are always members of the Party faction (ensurePartyMemberships).
      // Only one Encounter is Active (oneActiveEncounter). A scene's location
      // is its first Encounter's (sceneLocationsFromEncounters). Every scene
      // has exactly one Encounter (oneEncounterPerScene, tales.js).
      const stamped = ensurePartyMemberships(sceneLocationsFromEncounters(oneActiveEncounter(linkStoryRecords(oneEncounterPerScene(oneScenePerStep(stampNewStoryItems(storyIds, syncCurrentEncounter(before, out), ref)))))));
      if (storyEncounterSlot && ((stamped.entities && stamped.entities.items) || []).some((e) => isPlayEncounter(e) && !storyIds.entityIds.has(e.id))) storyEncounterSlot = '';
      return stamped;
    }, opts);
  };
}
// The campaign as the form in scope sees it (the live one outside a form).
function encounterScopedDoc() {
  const d = store.get();
  return encounterScope ? encounterFormView(d, encounterScope) : d;
}
// An Encounter record's form in Cast: the Encounter panel's own form,
// showing that record (live when it's the current Encounter).
function encounterFormHtml(doc, id, ui) {
  const current = composerEncounterFields(doc).id === id;
  const view = encounterFormView(doc, id);
  return `<div class="encounter-form"${current ? '' : ` data-encounter-form="${escapeHtml(id)}"`}>${composerBodyHtml(view, { ...ui, encounterForm: { id, current, inCast: true } })}</div>`;
}

export function mountShell(el) {
  hookEncounterStore();
  root = el;
  shellRoot = el;
  resumeWhereLeftOff();
  setBlobResolver(store.blobDataUrl);
  // Tooltips quote the rulebook once it has been read (ui/rulebookText.js).
  setRulebookTermResolver(() => ({ library: store.getAppConfig().rulebookTerms || {}, rulesetId: ((store.get() || {}).settings || {}).statRuleset || '' }));
  setGlossaryResolver(() => ({ campaign: store.get(), tables: store.getAppConfig().rulebookTables || null }));
  store.subscribe(() => fetchLinkedImages());
  fetchLinkedImages();
  if (driveConfig().ready && driveOriginOk()) preloadDrive();
  // The logo menu shows sign-in and sync state: keep it current while open
  // (only then, so a sync status change never re-renders the campaign).
  // Admin status gates the Advisor's nav button, so a change to it (sign
  // in/out, a renewed role) redraws the navs too.
  let lastAdmin = isAdminUser();
  // Signing out forgets where this browser left off, so the next visit
  // starts at the startup screen (design/adr/resume-session.md).
  let lastAccountStatus = account.getState().status;
  account.subscribe(() => {
    const status = account.getState().status;
    if (lastAccountStatus === 'signed-in' && status !== 'signed-in' && status !== 'unavailable') { store.writeResume(null); lastResume = null; }
    lastAccountStatus = status;
    const admin = isAdminUser();
    if (settingsMenuOpen || admin !== lastAdmin) { lastAdmin = admin; render(); } else paintSyncIndicators();
  });
  // The sync dot and conflict chip repaint on their own; the campaign
  // surface never re-renders for a sync status change.
  sync.subscribe(() => { if (settingsMenuOpen) render(); else paintSyncIndicators(); });
  el.innerHTML = `
    <div class="cockpit">
      <div class="startup-screen" data-startup-screen aria-label="GMAtlas">
        <div class="startup-card">
          <img src="assets/globe.png" alt="" class="startup-logo">
          <h1>GMAtlas</h1>
          <div class="startup-campaigns" data-startup-campaigns></div>
          <button type="button" class="btn" data-new-campaign-open>${uiIcon('plus')} New campaign</button>
          <button type="button" class="btn ghost" data-startup-open-settings>${uiIcon('settings')} Settings</button>
          <p class="dim small startup-version" data-startup-version></p>
        </div>
      </div>
      <div class="new-campaign-wizard" data-new-campaign-wizard hidden role="dialog" aria-modal="true" aria-label="New campaign"></div>
      <header class="mc-header">
        <div class="brand">
          <h1><button type="button" class="brand-menu-toggle" data-settings-menu-toggle aria-haspopup="menu" aria-expanded="false" aria-label="GMAtlas menu: account, settings and help" title="Account, settings and help"><svg class="brand-planet" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M10 1v18M1 10h18M2.2 5.5h15.6M2.2 14.5h15.6"/></svg><span class="brand-sync-dot" data-brand-sync-dot hidden></span><span class="brand-name">GMAtlas</span><span class="brand-caret" aria-hidden="true">${uiIcon('chevron-down')}</span></button></h1>
          <div class="settings-menu" data-settings-menu role="menu" hidden></div>
          <span class="brand-sep" aria-hidden="true">|</span>
          <div class="campaign-switcher-wrap">
            <button type="button" class="campaign-title" data-campaign-switcher-toggle title="Switch campaign"></button>
            <div class="campaign-switcher-menu" data-campaign-switcher-menu hidden></div>
          </div>
        </div>
        <div class="header-actions">
          <div class="sync-conflicts-wrap" data-sync-conflicts-wrap hidden>
            <button type="button" class="btn ghost sm sync-conflict-chip" data-sync-conflicts-toggle aria-expanded="false" aria-haspopup="dialog"></button>
            <div class="sync-conflicts-panel" data-sync-conflicts-panel role="dialog" aria-label="Edits overwritten by another device" hidden></div>
          </div>
          <button class="btn ghost sm" data-search-toggle title="Search everything (Entities, Journal, Oracle, Documents, Party, Colony) — Ctrl/Cmd+K"><span class="icon-mono">${uiIcon('search')}</span> <span class="btn-label">Search</span></button>
          <div class="header-drawer-tabs" data-header-drawer-tabs></div>
        </div>
      </header>
      <div class="mc-about-overlay" data-about-overlay hidden aria-label="About GMAtlas">
        <div class="mc-about-card">
          <button class="icon-btn" data-about-close aria-label="Close">${uiIcon('x')}</button>
          <h2>GMAtlas</h2>
          <p class="tagline">Frictionless Empowerment</p>
          <p class="dim small" data-about-build></p>
          <p class="dim small">A campaign operating system for solo and GM-run sci-fi tabletop play — local-first, installable as a PWA.</p>
        </div>
      </div>
      <div class="mc-about-overlay" data-dnd5e-import-overlay hidden aria-label="Review PDF Import">
        <div class="mc-about-card dnd5e-import-card" data-dnd5e-import-card></div>
      </div>
      <div class="mc-breadcrumb" data-breadcrumb></div>
      <main class="mc-workspace" data-workspace aria-live="polite"></main>
      <aside class="mc-copilot" data-copilot aria-label="Advisor"><h2 data-copilot-title>Advisor</h2><div data-copilot-body></div></aside>
      <div class="mc-doc-viewer" data-doc-viewer hidden>
        <div class="doc-viewer-tabs" data-doc-viewer-tabs></div>
        <div class="doc-viewer-empty" data-doc-viewer-empty hidden></div>
        <iframe data-doc-viewer-frame title="Document viewer"></iframe>
        <div class="doc-pdf-host" data-doc-pdf-host hidden></div>
      </div>
      <div class="mc-search-overlay" data-search-overlay hidden aria-label="Universal Search">
        <div class="search-panel">
          <div class="search-panel-head">
            <input type="text" class="search-input" data-search-input placeholder="Search everything…" autocomplete="off">
            <button class="icon-btn" data-search-close aria-label="Close search">${uiIcon('x')}</button>
          </div>
          <div class="search-filters" data-search-filters></div>
          <div class="search-results" data-search-results></div>
        </div>
      </div>
      <div class="mc-search-overlay" data-entity-picker-overlay hidden aria-label="Add NPC">
        <div class="search-panel">
          <div class="search-panel-head">
            <input type="text" class="search-input" data-entity-picker-query placeholder="Search NPCs…" autocomplete="off">
            <button class="icon-btn" data-entity-picker-close aria-label="Close">${uiIcon('x')}</button>
          </div>
          <div class="search-results" data-entity-picker-results></div>
        </div>
      </div>
      <div class="mention-suggest" data-mention-suggest hidden></div>
      <div class="entity-peek" data-entity-peek-pop hidden></div>
      <div class="inline-prompt" data-inline-prompt hidden>
        <div class="inline-prompt-fields" data-inline-prompt-fields></div>
        <div class="inline-prompt-row">
          <button type="button" class="icon-btn" data-inline-prompt-submit aria-label="Confirm">${uiIcon('check')}</button>
          <button type="button" class="icon-btn" data-inline-prompt-cancel aria-label="Cancel">${uiIcon('x')}</button>
        </div>
      </div>
      <div class="floating-tools-stack" data-floating-tools-stack>
        <button type="button" class="dice-roller-toggle" data-dice-roller-toggle title="Roll dice" aria-label="Roll dice" aria-expanded="false">
          <img src="assets/d20-thm.png" alt="" width="32" height="32">
        </button>
        <div class="dice-roller-panel" data-dice-roller-panel hidden></div>
        <div class="combat-tracker-panel" data-combat-tracker-panel data-drop-combat-tracker hidden></div>
        <div class="dice-roll-overlay" data-dice-roll-overlay data-open="false" aria-label="Dice roll result">
          <div class="dice-roll-card" data-dice-roll-card></div>
        </div>
      </div>
      <div class="image-lightbox-overlay" data-image-lightbox-overlay hidden aria-label="Full-size image">
        <button type="button" class="icon-btn image-lightbox-close" data-image-lightbox-close aria-label="Close">${uiIcon('x')}</button>
        <img class="image-lightbox-img" data-image-lightbox-img src="" alt="">
      </div>
      <nav class="mc-edge" aria-label="Drawers" data-edge></nav>
      <aside class="mc-drawer" data-drawer aria-label="Drawer">
        <div class="drawer-tabs" data-drawer-tabs></div>
        <div class="drawer-head">
          <h2 data-drawer-title>Drawer</h2>
          <div class="drawer-head-actions">
            <div class="drawer-head-extra" data-drawer-head-extra></div>
            <button class="icon-btn" data-close-drawer aria-label="Close">${uiIcon('x')}</button>
          </div>
        </div>
        <div class="mc-drawer-body" data-drawer-body></div>
      </aside>
      <button class="drawer-collapsed-restore" data-drawer-restore hidden title="Restore drawer tabs" aria-label="Restore drawer tabs">${uiIcon('menu')}</button>
    </div>
    <div class="toast" data-toast hidden></div>`;

  // A file picker stays open while the page keeps living: sync, presence or
  // a certificate refresh (all on returning to a hidden page, which is what
  // opening a picker on a phone does) can re-render the panel that holds
  // the <input type=file>. The picked files then land on the old, detached
  // input, whose 'change' never reaches this root, and the import silently
  // does nothing. So the input the picker was opened from is put back in
  // place of its freshly-rendered twin (same markup) after any re-render.
  // Not an event listener: an observer that only acts while a picker's
  // input has gone missing.
  new MutationObserver(() => {
    if (!pickerInput || pickerInput.isConnected) return;
    const twin = [...el.querySelectorAll('input[type="file"]')].find((n) => n.outerHTML === pickerInput.outerHTML);
    if (twin) twin.replaceWith(pickerInput);
    else pickerInput = null;
  }).observe(el, { childList: true, subtree: true });
  // What each render drew gets its keyboard and screen-reader attributes
  // (a11y.js), once per burst of changes.
  let marking = false;
  new MutationObserver(() => {
    if (marking) return;
    marking = true;
    setTimeout(() => { marking = false; if (el.isConnected) markForKeyboard(el); }, 0);
  }).observe(el, { childList: true, subtree: true });
  markForKeyboard(el);

  // The same handlers serve the wiki's in-place editor (dispatchWikiEditorEvent).
  surfaceHandlers = {
    click: guarded(encounterScoped(onClick)),
    dblclick: guarded(encounterScoped(onDblClick)),
    change: guarded(encounterScoped(onChange)),
    input: guarded(encounterScoped(onInput)),
    focusout: encounterScoped(onFocusOut),
    mousedown: onMouseDown,
  };
  el.addEventListener('click', surfaceHandlers.click);
  el.addEventListener('dblclick', surfaceHandlers.dblclick);
  el.addEventListener('change', surfaceHandlers.change);
  el.addEventListener('input', surfaceHandlers.input);
  el.addEventListener('dragstart', onDragStart);
  el.addEventListener('dragover', onDragOver);
  el.addEventListener('dragleave', onDragLeave);
  el.addEventListener('dragend', onDragEnd);
  el.addEventListener('contextmenu', onContextMenu);
  el.addEventListener('drop', encounterScoped(onDrop));
  // Touch equivalent of the drag-and-drop above (see onTouchStart's comment)
  // — touchmove is NOT passive because it conditionally calls
  // preventDefault() once a drag actually engages, to stop the page from
  // scrolling under the finger while mid-drag; before that threshold, nothing
  // is prevented and an ordinary scroll/tap behaves exactly as it always did.
  el.addEventListener('touchstart', onTouchStart, { passive: true });
  el.addEventListener('touchmove', onTouchMove, { passive: false });
  el.addEventListener('touchend', encounterScoped(onTouchEnd, () => touchDrag && touchDrag.lastTarget));
  el.addEventListener('touchcancel', encounterScoped(onTouchEnd, () => touchDrag && touchDrag.lastTarget));
  // Relationship graph pan/zoom (2026-07-04, "must allow for zoom-in
  // capability" once a campaign has a lot of links) — wheel is not passive
  // since onWheel conditionally calls preventDefault() (only when the
  // cursor is actually over the graph SVG, so page scroll elsewhere is
  // unaffected); mousedown/mousemove/mouseup drive drag-to-pan the same way.
  el.addEventListener('wheel', onWheel, { passive: false });
  el.addEventListener('mousedown', onMouseDown);
  el.addEventListener('mousemove', onGraphMouseMove);
  el.addEventListener('mouseup', onGraphMouseUp);
  // Fingers and pens on the hex map (a mouse keeps the mouse path above).
  el.addEventListener('pointerdown', onHexPointerDown);
  el.addEventListener('pointermove', onHexPointerMove);
  el.addEventListener('pointerup', onHexPointerUp);
  el.addEventListener('pointercancel', onHexPointerUp);
  // Closes the @-mention suggestion popup when its field genuinely loses
  // focus (clicking elsewhere, tabbing away) — focusout bubbles (blur
  // doesn't), and picking a suggestion never reaches here in the first
  // place since onMouseDown already preventDefault()s that click.
  el.addEventListener('focusout', surfaceHandlers.focusout);
  // A small, deliberately short set (2026-07-04 review: "add shortcuts when
  // non-disruptive") — two near-universal conventions rather than a bound
  // shortcut for every action. On document, not root: Escape/Ctrl+K should
  // work regardless of what currently has focus, the same way they do in
  // comparable tools (VSCode, Slack, GitHub, Linear all bind Ctrl/Cmd+K to
  // search-like actions; Escape universally backs out of an overlay).
  const keydown = guarded(onKeydown);
  document.addEventListener('keydown', (ev) => (inWikiEditor(ev.target) ? withWikiEditorRoot(() => keydown(ev)) : keydown(ev)));

  // Safety net, not a new interaction route: every text/number field here
  // only commits on 'change' (fires on blur), so typing a value and then
  // refreshing/closing/switching tabs WITHOUT clicking away first silently
  // dropped the edit — the exact bug reported for statblock attribute values
  // and freshly-added statblock groups' fields. Blurring the focused field
  // fires its pending 'change' synchronously through the existing handler
  // above, so this reuses that logic rather than adding a second commit path.
  // That save is an IndexedDB write, which a refresh can cut off before it
  // finishes, so the unsaved text is first kept in the store's synchronous
  // draft slot and put back after the reload (ui/fieldDrafts.js,
  // design/adr/field-drafts.md).
  const flushFocusedField = () => {
    saveFieldDrafts();
    const el2 = document.activeElement;
    if (el2 && el2 !== document.body && typeof el2.blur === 'function') el2.blur();
  };
  window.addEventListener('beforeunload', flushFocusedField);
  window.addEventListener('pagehide', flushFocusedField);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushFocusedField(); });

  // Crossing the compact breakpoint (isCompactTab(), above) changes whether
  // Composer/Navigator/Advisor are permanently-pinned tabs or their own
  // desktop columns — a rotate/resize needs a re-render to pick that up;
  // nothing else in render() reacts to viewport size on its own. Debounced
  // (same 500ms-class delay as the touch-drag hover dwell elsewhere in
  // this file) since 'resize' fires continuously while dragging a window
  // edge or during an orientation-change animation, not once at the end.
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 150);
  });
  // The campaign surface never scrolls as a page: every panel scrolls inside
  // itself. A focus() or scrollIntoView() could still nudge the page down,
  // which slid the top nav off screen and left an empty band at its height
  // (the drawer and edge nav are fixed below it). Put the page back.
  window.addEventListener('scroll', pinCockpitTop, { passive: true });

  store.subscribe(render);
  // Recently viewed (W5): each page opened in the entity record.
  let lastViewed = '';
  store.subscribe(() => {
    const d = store.get();
    const id = d && d.entities && d.entities.activeId;
    if (id && id !== lastViewed) { lastViewed = id; noteViewed(id, d.meta && d.meta.id); }
  });
  // A pop-out window of this app (ui/windowLink.js): edits go both ways,
  // and an entity opened in the pop-out opens here.
  startWindowLink({ onOpenEntity: (id) => { if (id) { openEntityRecord(id); render(); } } });
  if (popoutKind() === 'dungeoncrawl') {
    document.documentElement.classList.add('popout-dungeoncrawl');
    document.title = 'Dungeon Crawl · GMAtlas';
    openDrawerTab('dungeoncrawl');
    render();
  }
  // Shadowdark's real-time torch (tickTorch): a timer, not an event listener.
  const torchTimer = setInterval(tickTorch, 1000);
  if (torchTimer && torchTimer.unref) torchTimer.unref();
  // Party Trackers follow the profile's game systems on ANY change — a saved
  // profile edit, a campaign switch, a profile reassignment, a license — not
  // only when the Party panel opens. Writes only when something differs, so
  // the resulting notify finds nothing left to change (no loop).
  store.subscribe(() => queueMicrotask(syncPartyModuleTrackers));
  refreshRefDocBlobKeys();
  // A background persist failure (docs/adr/0015-indexeddb-persistence.md) —
  // rare now that IndexedDB's quota is orders of magnitude bigger than
  // localStorage's was, but not impossible. Same wording guarded() already
  // uses for a synchronous throw; this is the async counterpart, since
  // store.update() no longer has a synchronous outcome to throw from.
  store.onPersistError((err) => toast(`Couldn't save — ${err && err.message ? err.message : 'an error occurred'}. Storage may be full; try exporting your campaign as a backup.`));
  render();
}

// ---- interaction --------------------------------------------------------
// The <input type=file> whose picker was opened last (see mountShell's
// MutationObserver): kept until its 'change' arrives.
let pickerInput = null;

function onClick(ev) {
  const t = ev.target;
  const hit = (sel) => t.closest(sel);
  // A label's click reaches here first, then the input's own; only the
  // input's opens the picker, and it must not be re-rendered away.
  if (t.matches && t.matches('input[type="file"]')) pickerInput = t;
  if (hexcrawlPaletteMenu && !hit('.hexcrawl-menu-wrap')) { hexcrawlPaletteMenu = null; renderDrawerBody(); }
  if (docSortMenuOpen && !hit('.doc-sort-wrap')) { docSortMenuOpen = false; renderDrawerBody(); }
  if (hit('[data-doc-sort-menu-toggle]')) { docSortMenuOpen = !docSortMenuOpen; return renderDrawerBody(); }
  // The PDF viewer's toolbar (ui/pdfViewer.js).
  const pdfAct = hit('[data-pdf-act]');
  if (pdfAct) return pdfAction(pdfAct.dataset.pdfAct);

  // The entity peek popover (U2). An unpinned peek closes on any click
  // outside it, and when Open is used from inside it.
  if (peekEntityId && !peekPinned && !hit('[data-entity-peek]') && (!hit('[data-entity-peek-pop]') || hit('[data-open-entity]') || hit('[data-fx-detail-open]'))) {
    peekEntityId = ''; renderEntityPeek();
  }
  const peekOpen = hit('[data-entity-peek]');
  if (peekOpen && !hit('[data-entity-peek-pop] [data-peek-close]')) {
    if (peekEntityId !== peekOpen.dataset.entityPeek) peekConfirm = '';
    peekEntityId = peekOpen.dataset.entityPeek; if (!hit('[data-entity-peek-pop]')) peekPinned = false;
    peekFromId = peekOpen.dataset.entityPeekFrom || '';
    return renderEntityPeek();
  }
  if (hit('[data-peek-close]')) { peekEntityId = ''; peekPinned = false; return renderEntityPeek(); }
  if (hit('[data-peek-pin]')) { peekPinned = !peekPinned; return renderEntityPeek(); }
  // Quick actions (F2): every one confirms inline in the peek first.
  const fxQuick = hit('[data-fx-quick]');
  if (fxQuick) {
    const [fid, act] = fxQuick.dataset.fxQuick.split('::');
    peekEntityId = fid; peekConfirm = act;
    return renderEntityPeek();
  }
  if (hit('[data-fx-quick-cancel]')) { peekConfirm = ''; return renderEntityPeek(); }
  const fxQuickOk = hit('[data-fx-quick-confirm]');
  if (fxQuickOk) {
    const [fid, act] = fxQuickOk.dataset.fxQuickConfirm.split('::');
    let title = '';
    store.update((doc) => { const r = recordQuickAction(doc, fid, act); title = r.eventId ? (r.campaign.factions.events.find((e) => e.id === r.eventId) || {}).title : ''; return r.campaign; });
    peekConfirm = '';
    renderEntityPeek();
    const def = quickActionDef(act);
    if (!title) return toast(`Could not record ${def ? def.label : 'that'}`);
    // F7: in Standard and Advanced the faction responds at once.
    let re = { runId: '', autoCommitted: false, eventIds: [], skipped: 'off' };
    store.update((doc) => { re = reactToPlayerAction(doc, [fid], { seed: Date.now() >>> 0 }); return re.campaign; });
    if (re.autoCommitted) return toast(`Recorded: ${title}. ${(getEntity(store.get(), fid) || {}).name || 'The faction'} responded at once (${re.eventIds.length} quiet move${re.eventIds.length === 1 ? '' : 's'}). Undo from Factions › History.`);
    if (re.runId) {
      factionsTab = 'turn'; factionsDetailId = '';
      openFactionsPanel('');
      return toast(`Recorded: ${title}. ${(getEntity(store.get(), fid) || {}).name || 'The faction'} wants to respond: its reaction waits in the turn preview.`);
    }
    return toast(`Recorded: ${title}. Undo it from Factions › History.`);
  }
  const fxUndo = hit('[data-fx-undo-event]');
  if (fxUndo) {
    let conflicts = [];
    store.update((doc) => { const r = undoEvent(doc, fxUndo.dataset.fxUndoEvent); conflicts = r.conflicts; return r.campaign; });
    return toast(conflicts.length ? 'Not undone: something it changed has been edited since. Nothing was changed.' : 'Undone. The event stays in History, marked undone.');
  }
  const fxForce = hit('[data-fx-apply-force]');
  if (fxForce) {
    return store.update((doc) => {
      const id = fxForce.dataset.fxApplyForce;
      const cs = ((doc.factions && doc.factions.changeSets) || []).find((s) => s.id === id);
      return applyChangeSet(doc, id, { force: ((cs && cs.conflicts) || []).map((k) => k.changeId) }).campaign;
    });
  }
  // The Faction Turn (F3): propose, review, commit, reroll, discard.
  if (hit('[data-fx-turn-start]')) {
    if (factionSettings(store.get()).frozen) return toast('All factions are frozen. Unfreeze them in Settings › Factions first.');
    runSkip = new Set();
    let s = { autoCommitted: false, eventIds: [] };
    store.update((doc) => { s = startFactionTurn(doc, { seed: Date.now() >>> 0, cause: 'button', autoApply: true }); return s.campaign; });
    factionsDetailId = '';
    if (s.autoCommitted) {
      // A quiet turn applies itself (Auto-apply quiet moves): zero taps.
      factionsTab = 'review'; reviewTab = 'briefs';
      openFactionsPanel('');
      return toast(`Quiet Faction Turn applied: ${s.eventIds.length} routine move${s.eventIds.length === 1 ? '' : 's'}. Undo any of it from Briefs or History.`);
    }
    factionsTab = 'turn';
    return openFactionsPanel('');
  }
  const fxRunCommit = hit('[data-fx-run-commit]');
  if (fxRunCommit) {
    let r = { eventIds: [], applied: [], queued: [], proposals: [], conflicts: [] };
    store.update((doc) => { r = commitFactionRun(doc, fxRunCommit.dataset.fxRunCommit, { skip: [...runSkip] }); return r.campaign; });
    runSkip = new Set();
    const waiting = r.queued.length + (r.proposals || []).length;
    factionsTab = waiting ? 'review' : 'history';
    reviewTab = 'needs';
    renderDrawerBody();
    return toast(`Faction Turn committed: ${r.applied.length} applied${waiting ? `, ${waiting} waiting for your decision in Review` : ''}. Anything applied can be undone from History.`);
  }
  const fxRunReroll = hit('[data-fx-run-reroll]');
  if (fxRunReroll) {
    runSkip = new Set();
    store.update((doc) => rerollFactionTurn(doc, fxRunReroll.dataset.fxRunReroll, { seed: Date.now() >>> 0 }).campaign);
    return renderDrawerBody();
  }
  const fxRunDiscard = hit('[data-fx-run-discard]');
  if (fxRunDiscard) {
    runSkip = new Set();
    store.update((doc) => discardFactionTurn(doc, fxRunDiscard.dataset.fxRunDiscard));
    factionsTab = 'overview';
    return renderDrawerBody();
  }
  if (hit('[data-fx-open-history]')) { factionsTab = 'history'; return openFactionsPanel(''); }
  const rulebookScanBtn = hit('[data-rulebook-scan]');
  if (rulebookScanBtn) {
    const id = rulebookScanBtn.dataset.rulebookScan;
    toast('Reading the rulebook…');
    scanRulebookTerms(store, id)
      .then((entry) => { render(); toast(entry && entry.failure ? entry.failure : `Rulebook descriptions: ${Object.keys((entry && entry.mapped) || {}).length} found, ${((entry && entry.errors) || []).length} not found`); })
      .catch((err) => toast(String((err && err.message) || err)));
    return;
  }
  // Battle Conditions and Results (direct request, 2026-12-25; domain/battle.js).
  const battleGather = hit('[data-battle-gather]');
  if (battleGather) {
    const encId = battleGather.dataset.battleGather;
    const doc = store.get();
    const enc = getEntity(doc, encId);
    const scene = currentScene(encounterFormView(doc, encId)) || {};
    const cast = {
      antagonistIds: scene.antagonistIds || [],
      protagonistIds: [...new Set([...(scene.protagonistIds || []), ...listPartyMembers(doc).map((e) => e.id)])],
      locationIds: enc ? encounterLocationIds(doc, enc) : [],
    };
    const before = (enc && enc.battleConditions || []).length;
    store.update((d) => gatherBattleConditions(d, encId, cast, currentGlossary()));
    const after = ((getEntity(store.get(), encId) || {}).battleConditions || []).length;
    toast(after > before ? `${after - before} condition${after - before === 1 ? '' : 's'} gathered` : 'Nothing new to gather: add traits to the enemies, or details to the place.');
    return;
  }
  const traitRemove = hit('[data-entity-trait-remove]');
  if (traitRemove) { const [eid, name] = traitRemove.dataset.entityTraitRemove.split('::'); const e = getEntity(store.get(), eid); return store.update((doc) => setEntityTraits(doc, eid, ((e && e.traits) || []).filter((x) => x.toLowerCase() !== name.toLowerCase()))); }
  const bgRemove = hit('[data-bg-detail-remove]');
  if (bgRemove) { const [eid, rid] = bgRemove.dataset.bgDetailRemove.split('::'); return store.update((doc) => removeBackgroundDetail(doc, eid, rid)); }
  const bgReroll = hit('[data-bg-detail-roll]');
  if (bgReroll) {
    const [eid, rid] = bgReroll.dataset.bgDetailRoll.split('::');
    const d = backgroundDetails(getEntity(store.get(), eid)).find((x) => x.id === rid);
    const { r } = (d && rollBookTable(d.bookId, d.tableId)) || {};
    if (!r || !r.row) return toast('That table has not been read: read the rulebook in Settings › Licenses.');
    store.update((doc) => setBackgroundDetail(doc, eid, { ...d, text: r.row.text }));
    toast(`${d.label}: rolled ${r.roll}, ${r.row.text}`);
    return;
  }
  const bgRollAll = hit('[data-bg-roll-all]');
  if (bgRollAll) {
    const eid = bgRollAll.dataset.bgRollAll;
    const doc0 = store.get();
    const e = getEntity(doc0, eid);
    const bgLabel = backgroundLabel(e);
    const tables = backgroundTablesFor(e, campaignRulebookTables(doc0, store.getAppConfig().rulebookTables));
    store.update((doc) => tables.reduce((acc, tb) => { const r = rollRulebookTable(tb); return r && r.row ? setBackgroundDetail(acc, eid, { label: tableShortLabel(tb), text: r.row.text, tableId: tb.id, bookId: tb.bookId }) : acc; }, doc));
    toast(`Rolled ${tables.length} ${bgLabel} Background tables`);
    return;
  }
  const battleRemove = hit('[data-battle-remove]');
  if (battleRemove) { const [encId, list, rowId] = battleRemove.dataset.battleRemove.split('::'); return store.update((d) => removeBattleRow(d, encId, list, rowId)); }
  const battleFriend = hit('[data-battle-friend]');
  if (battleFriend) { const [encId, rowId] = battleFriend.dataset.battleFriend.split('::'); store.update((d) => awardBattleFriend(d, encId, rowId)); toast('Added to the Party\'s Friends'); return; }
  if (hit('[data-battle-open-glossary]')) { rbOracleTab = 'glossary'; openDrawerTab('oracle'); render(); return; }
  const glossaryAdd = hit('[data-battle-condition-add-glossary]');
  if (glossaryAdd) {
    const g = currentGlossary().find((x) => x.id === glossaryAdd.dataset.battleConditionAddGlossary);
    const encId = activeSceneEncounterId(store.get());
    if (!g || !encId) return;
    const side = /enemy|trait|aberration|monster|lifeform/i.test(g.table || '') ? 'enemy' : 'both';
    store.update((d) => addBattleRow(d, encId, 'conditions', { text: `${g.term}: ${g.text}`, side, source: 'glossary', sourceRef: 'gl:' + g.id }));
    toast(`${g.term} added to Battle Conditions`);
    return;
  }
  // The Oracle panel's Rulebook section (direct request, 2026-12-25).
  const rbTab = hit('[data-rb-tab]');
  if (rbTab) { rbOracleTab = rbTab.dataset.rbTab; return renderDrawerBody(); }
  const rbToggle = hit('[data-rb-table-toggle]');
  if (rbToggle) { const k = rbToggle.dataset.rbTableToggle; if (rbOracleOpen.has(k)) rbOracleOpen.delete(k); else rbOracleOpen.add(k); return renderDrawerBody(); }
  const rbRoll = hit('[data-rb-table-roll]') || hit('[data-rb-table-pick]');
  if (rbRoll) {
    const picking = rbRoll.hasAttribute('data-rb-table-pick');
    const [bookId, tableId, rowIndex] = (picking ? rbRoll.dataset.rbTablePick : rbRoll.dataset.rbTableRoll).split('::');
    const table = findRulebookTable(store.getAppConfig().rulebookTables, bookId, tableId);
    if (!table) return;
    const r = picking ? { roll: null, row: table.rows[Number(rowIndex)] } : rollRulebookTable(table);
    if (!r || !r.row) return toast('That roll is not on the table.');
    const range = rowRange(r.row);
    const text = `${table.book} ${table.title} (p.${table.page}): ${r.roll != null ? `rolled ${r.roll}, ` : 'chose '}${range}: ${r.row.text}`;
    rbOracleResult = { key: `${bookId}::${tableId}`, roll: r.roll, rowIndex: table.rows.indexOf(r.row), text };
    rbOracleOpen.add(`${bookId}::${tableId}`);
    if (deliverOracleResult(r.row.text)) return render();
    if (oracleRoutingActive()) { appendToSceneSummary(text); toast('Added to Scene Summary, and copied'); return render(); }
    store.update((d) => logRoll(d, text, 'Oracle'));
    toast(`${text} (copied)`);
    return renderDrawerBody();
  }
  const rbScan = hit('[data-rb-scan]');
  if (rbScan) {
    const bookId = rbScan.dataset.rbScan;
    if (rbScanning.has(bookId)) return;
    rbScanning.add(bookId);
    renderDrawerBody();
    scanRulebookTables(store, bookId)
      .then((rec) => toast(rec && rec.failure ? rec.failure : `${(rec && rec.tables.length) || 0} tables read`))
      .catch((err) => toast(String((err && err.message) || err)))
      .finally(() => { rbScanning.delete(bookId); resetRulebookTableTries(); renderDrawerBody(); });
    return;
  }
  // The Party's Quests count opens the Party panel's Quests tab (direct request, 2026-12-25).
  if (hit('[data-party-quests-open]')) { partyPanelTab = 'quests'; return renderDrawerBody(); }
  const friendRemove = hit('[data-party-friend-remove]');
  if (friendRemove) return store.update((d) => removePartyFriend(d, friendRemove.dataset.partyFriendRemove));
  if (hit('[data-fx-open-web]')) { factionsTab = 'web'; factionsDetailId = ''; return openFactionsPanel(''); }
  // Conflicts (F5): open, pressure, ladder moves, branch, asks; fates.
  const fxConfOpen = hit('[data-fx-conflict-open]');
  if (fxConfOpen) {
    const [a, b] = fxConfOpen.dataset.fxConflictOpen.split('::');
    store.update((doc) => proposeConflict(doc, a, b, { waits: false, cause: 'gm' }).campaign);
    renderDrawerBody();
    return toast('Conflict opened. Each side now asks the party for help (see its card). Undo from History.');
  }
  const fxPressure = hit('[data-fx-pressure]');
  if (fxPressure) {
    const [id, d] = fxPressure.dataset.fxPressure.split('::');
    let r = { proposedEventId: '' };
    store.update((doc) => { r = advanceConflictPressure(doc, id, Number(d)); return r.campaign; });
    renderDrawerBody();
    return r.proposedEventId ? toast('The pressure clock is full: the next stage waits for you in Review.') : undefined;
  }
  const fxConfMove = hit('[data-fx-conflict-move]');
  if (fxConfMove) {
    const [id, move] = fxConfMove.dataset.fxConflictMove.split('::');
    store.update((doc) => moveConflict(doc, id, move).campaign);
    return renderDrawerBody();
  }
  const fxConfBranch = hit('[data-fx-conflict-branch]');
  if (fxConfBranch) {
    store.update((doc) => branchConflict(doc, fxConfBranch.dataset.fxConflictBranch).campaign);
    renderDrawerBody();
    return toast('A new front opened as a branch Conflict. Rename it from its page.');
  }
  const fxAsk = hit('[data-fx-ask]');
  if (fxAsk) {
    const [id, answer] = fxAsk.dataset.fxAsk.split('::');
    store.update((doc) => answerAsk(doc, id, answer));
    return renderDrawerBody();
  }
  const fxAskSettle = hit('[data-fx-ask-settle]');
  if (fxAskSettle) {
    const [id, outcome] = fxAskSettle.dataset.fxAskSettle.split('::');
    store.update((doc) => settleAsk(doc, id, outcome).campaign);
    renderDrawerBody();
    return toast(outcome === 'settled' ? 'Settled: the side you helped warms to the party, the other cools. Undo from History.' : 'Settled: the help fell short, but the other side still remembers you took a side.');
  }
  const fxFate = hit('[data-fx-fate]');
  if (fxFate) {
    const [kind, id] = fxFate.dataset.fxFate.split('::');
    store.update((doc) => proposeFactionFate(doc, kind, id).campaign);
    factionsTab = 'review'; reviewTab = 'needs'; factionsDetailId = '';
    renderDrawerBody();
    return toast('Proposed as a critical decision. Check its ripple in Review, then Accept or Reject.');
  }
  // Playable content (F6): the digest, the session-start roll, Hook
  // oracles and status, territory.
  if (hit('[data-fx-digest-dismiss]')) { store.update((doc) => dismissAwayDigest(doc)); return renderDrawerBody(); }
  if (hit('[data-fx-session-skip]')) { store.update((doc) => skipSessionRoll(doc)); return renderDrawerBody(); }
  if (hit('[data-fx-session-roll]')) {
    let r = { rolls: [], eventId: '' };
    store.update((doc) => { r = sessionStartRoll(doc); return r.campaign; });
    const n = r.rolls.filter((x) => x.text).length;
    const dice = r.rolls.map((x) => `${(getEntity(store.get(), x.factionId) || {}).name || 'A faction'} ${x.roll}`).join(', ');
    if (n) factionsTab = 'hooks';
    renderDrawerBody();
    return toast(n ? `Session-start roll (${dice}): ${n} Hook${n === 1 ? '' : 's'} surfaced. Undo from History.` : `Session-start roll (${dice}): no 6, nothing stirs.`);
  }
  const fxOracle = hit('[data-fx-hook-oracle]');
  if (fxOracle) {
    const [hookId, oracleId] = fxOracle.dataset.fxHookOracle.split('::');
    const roll = rollHookOracle(oracleId);
    factionsOracleRoll = roll ? { ...roll, hookId } : null;
    return renderDrawerBody();
  }
  const fxOracleKeep = hit('[data-fx-hook-oracle-keep]');
  if (fxOracleKeep && factionsOracleRoll) {
    const roll = factionsOracleRoll;
    store.update((doc) => acceptHookOracle(doc, fxOracleKeep.dataset.fxHookOracleKeep, roll));
    factionsOracleRoll = null;
    return renderDrawerBody();
  }
  if (hit('[data-fx-hook-oracle-drop]')) { factionsOracleRoll = null; return renderDrawerBody(); }
  const fxOracleForget = hit('[data-fx-hook-oracle-forget]');
  if (fxOracleForget) { store.update((doc) => forgetHookOracle(doc, fxOracleForget.dataset.fxHookOracleForget)); return renderDrawerBody(); }
  const fxHookStatus = hit('[data-fx-hook-status]');
  if (fxHookStatus) {
    const [id, status] = fxHookStatus.dataset.fxHookStatus.split('::');
    store.update((doc) => setHookStatus(doc, id, status));
    return renderDrawerBody();
  }
  const fxTerrAdd = hit('[data-fx-terr-add]');
  if (fxTerrAdd) {
    const form = fxTerrAdd.closest('[data-fx-terr-form]');
    const val = (k) => { const el = form && form.querySelector(`[data-fx-terr-new="${k}"]`); return el ? el.value : ''; };
    if (!val('factionId') || !val('locationId')) return toast('Pick a faction and a place first.');
    store.update((doc) => recordTerritoryChange(doc, { factionId: val('factionId'), locationId: val('locationId'), type: val('type'), hold: val('hold') }).campaign);
    return renderDrawerBody();
  }
  const fxTerrRemove = hit('[data-fx-terr-remove]');
  if (fxTerrRemove) {
    const [fid, lid] = fxTerrRemove.dataset.fxTerrRemove.split('::');
    store.update((doc) => recordTerritoryChange(doc, { factionId: fid, locationId: lid, type: '' }).campaign);
    renderDrawerBody();
    return toast('Recorded. Undo it from History if that was a mistake.');
  }
  // The Review Queue (F4, U8). Only Accept changes campaign records.
  const fxRvTab = hit('[data-fx-rv-tab]');
  if (fxRvTab) { reviewTab = fxRvTab.dataset.fxRvTab; return renderDrawerBody(); }
  if (hit('[data-fx-open-review]')) { factionsTab = 'review'; reviewTab = 'needs'; factionsDetailId = ''; return openFactionsPanel(''); }
  const fxRvAccept = hit('[data-fx-rv-accept]') || hit('[data-fx-rv-force]');
  if (fxRvAccept) {
    const id = fxRvAccept.dataset.fxRvAccept || fxRvAccept.dataset.fxRvForce;
    const skip = [...reviewSkip].filter((k) => k.startsWith(`${id}::`)).map((k) => k.slice(id.length + 2));
    let r = { accepted: false, conflicts: [] };
    store.update((doc) => { r = acceptReview(doc, id, { skip, forceAll: !!fxRvAccept.dataset.fxRvForce }); return r.campaign; });
    reviewSkip = new Set([...reviewSkip].filter((k) => !k.startsWith(`${id}::`)));
    if (reviewModifyId === id) reviewModifyId = '';
    renderDrawerBody();
    return toast(r.accepted ? 'Accepted and applied. Undo it from History if needed.' : 'Not applied: something it changes was edited since it was proposed. Both versions are shown on the card.');
  }
  if (hit('[data-fx-rv-accept-all]')) {
    let r = { accepted: [], left: [] };
    store.update((doc) => { r = acceptAllReviews(doc); return r.campaign; });
    renderDrawerBody();
    return toast(`Accepted ${r.accepted.length}.${r.left.length ? ` ${r.left.length} still need${r.left.length === 1 ? 's' : ''} your own decision (critical, or changed since proposed).` : ''}`);
  }
  const fxRvModify = hit('[data-fx-rv-modify-toggle]');
  if (fxRvModify) { reviewModifyId = reviewModifyId === fxRvModify.dataset.fxRvModifyToggle ? '' : fxRvModify.dataset.fxRvModifyToggle; return renderDrawerBody(); }
  const fxRvRejectOpen = hit('[data-fx-rv-reject-open]');
  if (fxRvRejectOpen) {
    reviewRejectId = fxRvRejectOpen.dataset.fxRvRejectOpen;
    renderDrawerBody();
    const input = root.querySelector(`[data-fx-rv-reason="${CSS.escape(reviewRejectId)}"]`);
    if (input) input.focus();
    return;
  }
  if (hit('[data-fx-rv-reject-cancel]')) { reviewRejectId = ''; return renderDrawerBody(); }
  const fxRvReject = hit('[data-fx-rv-reject-confirm]');
  if (fxRvReject) {
    const id = fxRvReject.dataset.fxRvRejectConfirm;
    const card = fxRvReject.closest('[data-fx-rv-card]');
    const reason = card && card.querySelector('[data-fx-rv-reason]') ? card.querySelector('[data-fx-rv-reason]').value : '';
    const suppress = !!(card && card.querySelector('[data-fx-rv-suppress]') && card.querySelector('[data-fx-rv-suppress]').checked);
    store.update((doc) => rejectReview(doc, id, { reason, suppress }));
    reviewRejectId = '';
    renderDrawerBody();
    return toast(suppress ? 'Rejected. It won’t be proposed again (lift that in Settings › Factions).' : 'Rejected. Nothing changed.');
  }
  const fxRvManual = hit('[data-fx-rv-manual]');
  if (fxRvManual) { store.update((doc) => resolveReviewManually(doc, fxRvManual.dataset.fxRvManual)); renderDrawerBody(); return toast('Marked as resolved at the table. Nothing was applied.'); }
  const fxRvHook = hit('[data-fx-rv-hook]');
  if (fxRvHook) { store.update((doc) => convertReviewToHook(doc, fxRvHook.dataset.fxRvHook)); renderDrawerBody(); return toast('Kept as a Hook. Nothing was applied.'); }
  const fxLift = hit('[data-fx-lift-suppress]');
  if (fxLift) return store.update((doc) => liftSuppression(doc, fxLift.dataset.fxLiftSuppress));
  if (hit('[data-fx-filter-clear]')) { factionsFilter = {}; return renderDrawerBody(); }
  if (hit('[data-fx-open-turn]')) { factionsTab = 'turn'; factionsDetailId = ''; return openFactionsPanel(''); }
  if (hit('[data-fx-record-open]')) { factionsRecordOpen = !factionsRecordOpen; return renderDrawerBody(); }
  const fxRecSubmit = hit('[data-fx-rec-submit]');
  if (fxRecSubmit) {
    const form = fxRecSubmit.closest('[data-fx-rec-form]');
    const v = {};
    if (form) for (const el of form.querySelectorAll('[data-fx-rec]')) v[el.dataset.fxRec] = el.value;
    if (!String(v.title || '').trim()) return toast('Say what happened first.');
    store.update((doc) => recordGmEvent(doc, { ...v, stanceDelta: Number(v.stanceDelta) || 0, trustDelta: Number(v.trustDelta) || 0 }).campaign);
    factionsRecordOpen = false;
    renderDrawerBody();
    return toast('Event recorded.');
  }
  // The Timeline's filters (U7).
  const tlKind = hit('[data-tl-kind]');
  if (tlKind) {
    const k = tlKind.dataset.tlKind;
    if (!k) timelineKinds = new Set();
    else if (timelineKinds.has(k)) timelineKinds.delete(k); else timelineKinds.add(k);
    return render();
  }

  // The Factions panel (drawers/factions.js).
  const fxTab = hit('[data-fx-tab]');
  if (fxTab) { factionsTab = fxTab.dataset.fxTab; factionsDetailId = ''; factionsWebPair = ''; return renderDrawerBody(); }
  const fxDetail = hit('[data-fx-detail]');
  if (fxDetail) { factionsDetailId = fxDetail.dataset.fxDetail; factionsWebPair = ''; if (!factionsDetailId) factionsTab = 'factions'; return renderDrawerBody(); }
  const fxDetailOpen = hit('[data-fx-detail-open]');
  if (fxDetailOpen) { peekEntityId = ''; peekPinned = false; renderEntityPeek(); return openFactionsPanel(fxDetailOpen.dataset.fxDetailOpen); }
  const fxSection = hit('[data-fx-section-toggle]');
  if (fxSection) {
    const k = fxSection.dataset.fxSectionToggle;
    if (factionsOpenSections.has(k)) factionsOpenSections.delete(k); else factionsOpenSections.add(k);
    return renderDrawerBody();
  }
  const fxPair = hit('[data-fx-web-pair]');
  if (fxPair) {
    const v = fxPair.dataset.fxWebPair;
    factionsWebPair = factionsWebPair === v ? '' : v;
    if (factionsDetailId) factionsOpenSections.add('relationships');
    return renderDrawerBody();
  }
  const fxNudge = hit('[data-fx-nudge]');
  if (fxNudge) {
    const [from, to, field, d] = fxNudge.dataset.fxNudge.split('::');
    return store.update((doc) => changeStanding(doc, { fromId: from, toId: to, field, delta: Number(d), reason: 'GM adjustment', source: 'gm' }));
  }
  const fxAdvance = hit('[data-fx-advance-project]');
  if (fxAdvance) return store.update((doc) => advanceFactionProject(doc, fxAdvance.dataset.fxAdvanceProject, 1));
  if (hit('[data-fx-generate-trio]') || hit('[data-fx-generate-one]')) {
    const trio = !!hit('[data-fx-generate-trio]');
    const cur = store.get();
    const loc = getCurrentWhereLocations(cur)[0];
    const opts = { seed: Date.now() >>> 0, genrePack: cur.settings && cur.settings.genrePack, locationId: loc ? loc.id : undefined };
    let made = [];
    store.update((doc) => {
      if (trio) { const r = generateStartingTrio(doc, opts); made = r.ids; return r.campaign; }
      const r = generateFaction(doc, opts); made = [r.id]; return r.campaign;
    });
    const names = made.map((id) => (getEntity(store.get(), id) || {}).name).filter(Boolean);
    toast(names.length ? `Generated ${names.join(', ')}` : 'Nothing generated');
    if (made.length === 1) return openFactionsPanel(made[0]);
    factionsTab = 'web'; factionsDetailId = '';
    return openFactionsPanel('');
  }
  if (hit('[data-fx-new]')) {
    let id = '';
    store.update((doc) => { const r = createEntity(doc, { type: 'faction', name: 'New faction' }); id = r.id; return r.campaign; });
    return openFactionsPanel(id);
  }
  const fxFaceRemove = hit('[data-fx-face-remove]');
  if (fxFaceRemove) {
    const [fid, nid] = fxFaceRemove.dataset.fxFaceRemove.split('::');
    return store.update((doc) => removeFactionFace(doc, fid, nid));
  }
  const fxMemAdd = hit('[data-fx-memory-add]');
  if (fxMemAdd) {
    return openInlinePrompt('fx-memory', {
      anchorRect: fxMemAdd.getBoundingClientRect(), meta: { factionId: fxMemAdd.dataset.fxMemoryAdd },
      fields: [
        { key: 'kind', label: 'Kind', type: 'select', options: MEMORY_KINDS.map((k) => ({ value: k.id, label: k.label })), value: 'grievance' },
        { key: 'value', label: 'What it remembers', placeholder: 'e.g. The party sank its courier', value: '' },
      ],
    });
  }
  const fxMemRemove = hit('[data-fx-memory-remove]');
  if (fxMemRemove) {
    const [fid, mid] = fxMemRemove.dataset.fxMemoryRemove.split('::');
    return store.update((doc) => removeFactionMemory(doc, fid, mid));
  }
  const fxObjAdd = hit('[data-fx-objective-add]');
  if (fxObjAdd) {
    return openInlinePrompt('fx-objective', { label: 'Objective', placeholder: 'e.g. Control the river toll', meta: { factionId: fxObjAdd.dataset.fxObjectiveAdd }, anchorRect: fxObjAdd.getBoundingClientRect() });
  }
  if (hit('[data-fx-classic-toggle]')) { factionsClassicOpen = !factionsClassicOpen; return; }
  // F8: internal politics, resource pools, who knows what, per-PC
  // standing and the digest retell.
  const fxBlocAdd = hit('[data-fx-bloc-add]');
  if (fxBlocAdd) return store.update((doc) => addFactionBloc(doc, fxBlocAdd.dataset.fxBlocAdd, {}));
  const fxBlocRemove = hit('[data-fx-bloc-remove]');
  if (fxBlocRemove) {
    const [fid, bid] = fxBlocRemove.dataset.fxBlocRemove.split('::');
    if (!window.confirm('Remove this bloc?')) return;
    return store.update((doc) => removeFactionBloc(doc, fid, bid));
  }
  const fxSuccession = hit('[data-fx-succession]');
  if (fxSuccession) {
    const fid = fxSuccession.dataset.fxSuccession;
    const cur = store.get();
    const next = successionCandidates(cur, fid)[0];
    const who = next ? (getEntity(cur, next.npcId) || {}).name || 'the next candidate' : '';
    if (!window.confirm(next ? `The leader is gone. ${who} takes over (${next.why}). Record it? You can undo it from History.` : 'The leader is gone and no bloc has anyone to put forward: the faction is left leaderless and its Stability drops. Record it?')) return;
    store.update((doc) => resolveSuccession(doc, fid, { seed: Date.now() >>> 0 }).campaign);
    return toast(next ? `${who} now leads. Undo it from History.` : 'Recorded: leaderless. Undo it from History.');
  }
  const fxPoolAdd = hit('[data-fx-pool-add]');
  if (fxPoolAdd) return store.update((doc) => addFactionPool(doc, fxPoolAdd.dataset.fxPoolAdd, { name: 'New pool' }));
  const fxPoolPresets = hit('[data-fx-pool-presets]');
  if (fxPoolPresets) return store.update((doc) => addPresetPools(doc, fxPoolPresets.dataset.fxPoolPresets));
  const fxPoolStep = hit('[data-fx-pool-step]');
  if (fxPoolStep) {
    const [fid, pid, d] = fxPoolStep.dataset.fxPoolStep.split('::');
    return store.update((doc) => stepFactionPool(doc, fid, pid, Number(d)));
  }
  const fxPoolRemove = hit('[data-fx-pool-remove]');
  if (fxPoolRemove) {
    const [fid, pid] = fxPoolRemove.dataset.fxPoolRemove.split('::');
    if (!window.confirm('Remove this pool?')) return;
    return store.update((doc) => removeFactionPool(doc, fid, pid));
  }
  const fxKnowAdd = hit('[data-fx-know-add]');
  if (fxKnowAdd) {
    const form = fxKnowAdd.closest('[data-fx-know-form]');
    const val = (k) => { const el = form && form.querySelector(`[data-fx-know-new="${k}"]`); return el ? el.value : ''; };
    if (!String(val('text')).trim()) return toast('Say what is known first.');
    store.update((doc) => addKnowledge(doc, { text: val('text'), claim: val('claim'), aboutIds: val('about') ? [val('about')] : [], knownBy: val('knower') ? [val('knower')] : [] }).campaign);
    renderDrawerBody();
    return toast('Recorded.');
  }
  const fxKnowRemove = hit('[data-fx-know-remove]');
  if (fxKnowRemove) {
    if (!window.confirm('Delete this record of what is known?')) return;
    return store.update((doc) => removeKnowledge(doc, fxKnowRemove.dataset.fxKnowRemove));
  }
  const fxKnowerRemove = hit('[data-fx-knower-remove]');
  if (fxKnowerRemove) {
    const [kid, who] = fxKnowerRemove.dataset.fxKnowerRemove.split('::');
    return store.update((doc) => setKnower(doc, kid, who, false));
  }
  const fxPcStanding = hit('[data-fx-pc-standing]');
  if (fxPcStanding) {
    const [fid, pcId, d] = fxPcStanding.dataset.fxPcStanding.split('::');
    const cur = store.get();
    const fn = (getEntity(cur, fid) || {}).name || 'A faction';
    const pn = (getEntity(cur, pcId) || {}).name || 'a character';
    const delta = Number(d) || 0;
    store.update((doc) => recordGmEvent(doc, { title: `${fn} thinks ${delta > 0 ? 'better' : 'worse'} of ${pn}`, actorId: fid, towardId: pcId, stanceDelta: delta }).campaign);
    return toast('Recorded. Undo it from History.');
  }
  if (hit('[data-fx-retell]')) { factionsRetellOpen = !factionsRetellOpen; return renderDrawerBody(); }
  if (hit('[data-fx-retell-copy]')) {
    const ta = root.querySelector('[data-fx-retell-text]');
    const text = ta ? ta.value : '';
    const done = () => toast('Copied. Paste it into an AI tool of your own.');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => { if (ta) { ta.select(); document.execCommand('copy'); } done(); });
    } else if (ta) { ta.select(); document.execCommand('copy'); done(); }
    return;
  }
  const docSortPick = hit('[data-doc-sort-pick]');
  if (docSortPick) { docSort = docSortPick.dataset.docSortPick; docSortMenuOpen = false; return renderDrawerBody(); }

  // The Composer's toolbar and Encounter wizard (2026-11-08,
  // domain/encounters.js). Saving makes an Encounter (a `conflict` entity)
  // from whatever the Composer holds and opens it.
  if (hit('[data-guide-reorder-toggle]')) { guideReorderMode = !guideReorderMode; return renderDrawerBody(); }
  // Shadowdark's torch (domain/torchTimer.js).
  if (hit('[data-torch-start]')) return store.update((d) => lightStart(d, Date.now()));
  if (hit('[data-torch-pause]')) return store.update((d) => lightPause(d, Date.now()));
  if (hit('[data-torch-reset]')) return store.update((d) => lightReset(d, { label: 'Torch' }));
  // Shadowdark import from pasted text (the file pickers are in onChange).
  const sdImport = hit('[data-shadowdark-import]');
  if (sdImport) {
    const box = sdImport.closest('.shadowdark-import');
    const area = box && box.querySelector('[data-shadowdark-paste]');
    return runShadowdarkImport(area ? area.value : '', sdImport.dataset.shadowdarkImport, () => { if (area) area.value = ''; });
  }
  // The Composer is the Encounter builder (domain/encounters.js): Save
  // updates the Encounter it is editing, or makes a new one and goes on
  // editing that; ＋ New starts another; 📝 on an Encounter record loads it.
  if (hit('[data-composer-add-encounter]')) {
    blurActiveField();
    let made = null;
    let created = false;
    store.update((d) => { const res = saveComposerEncounter(d); made = res.id; created = res.created; return res.campaign; });
    if (!made) return toast('Nothing in the Encounter yet: add who, where or what first.');
    if (hit('[data-composer-wizard-finish]')) composerWizardStep = null;
    const savedName = (getEntity(store.get(), made) || {}).name || 'Unnamed';
    toast(created ? `Encounter saved: ${savedName}. It's in Entities now; the folder button just opens it.` : `Encounter updated: ${savedName}`);
    return render();
  }
  // The Navigator's Story card and step card (design/adr/story-structure.md).
  if (hit('[data-story-start-act]')) {
    blurActiveField();
    store.update((d) => startAct(d));
    return toast('New act started: scenes and Encounters from now on belong to it');
  }
  // "What happens next…" at the end of the Timeline (domain/nextBeat.js).
  if (hit('[data-next-beat-toggle]')) { nextBeatOpen = !nextBeatOpen; return renderDrawerBody(); }
  const nextBeat = hit('[data-next-beat]');
  if (nextBeat) return runNextBeat(nextBeat.dataset.nextBeat, nextBeat.getBoundingClientRect());
  if (hit('[data-next-beat-composer]')) { revealComposerEncounter(); return; }
  if (hit('[data-tl-edit]')) {
    blurActiveField();
    // Done checks the turn steps are still in order, with the same warning
    // a scene move gives; cancelling stays in edit mode.
    if (timelineEditing) {
      const issues = timelineStepOrderIssues();
      if (issues.length && !window.confirm(stepOrderWarning(issues).replace(/Go ahead anyway\?$/, 'Finish editing anyway?'))) return;
    }
    timelineEditing = !timelineEditing;
    return renderDrawerBody();
  }
  // In-world dates view on/off (W4).
  if (hit('[data-tl-by-date]')) {
    timelineByDate = !timelineByDate;
    return render();
  }
  // A Complete or Inactive Encounter's status on the Timeline reopens it,
  // to retell the story from there (direct request, 2026-11-27). What came
  // after it is set aside or deleted, asked in the inline prompt.
  // An Encounter's status, from its record (direct request, 2026-12-20).
  const encStatus = hit('[data-encounter-status]');
  if (encStatus) {
    const [id, status] = encStatus.dataset.encounterStatus.split('::');
    const before = (store.get().entities.items || []).filter((e) => isPlayEncounter(e) && e.status === 'active' && e.id !== id).map((e) => e.name || 'Encounter');
    // A scene's turn steps are its goals: all done before it is Complete.
    const open = status === 'complete' ? unfinishedSceneSteps(store.get(), id) : [];
    if (open.length) return toast(`Finish this scene's turn steps first (${open.length} not done yet)`);
    store.update((d) => setEncounterStatus(d, id, status));
    return toast(status === 'active' && before.length ? `Active. ${before.join(', ')} set aside as Inactive` : `Encounter ${status}`);
  }
  const tlReopen = hit('[data-tl-reopen]');
  if (tlReopen) {
    const id = tlReopen.dataset.tlReopen;
    const d0 = store.get();
    const rec = getEntity(d0, id);
    const later = laterStoryItems(d0, id);
    if (!later.total) { finishReopenEncounter(id, 'deactivate'); return; }
    const parts = [[later.encounters.length, 'Encounter'], [later.scenes.length, 'scene'], [later.steps.length, 'turn step'], [later.turns.length, 'Campaign Turn']]
      .filter(([n]) => n).map(([n, w]) => `${n} ${w}${n === 1 ? '' : 's'}`).join(', ');
    return openInlinePrompt('encounter-reopen', {
      fields: [{
        key: 'mode', type: 'select', value: 'deactivate',
        label: `Reopen “${(rec && rec.name) || 'this Encounter'}” and continue the story from it. What came after it (${parts})?`,
        options: [{ value: 'deactivate', label: 'Set it aside: keep it, marked inactive' }, { value: 'delete', label: 'Delete it' }],
      }],
      meta: { id }, anchorRect: tlReopen.getBoundingClientRect(),
    });
  }
  const tlDelete = hit('[data-tl-delete]');
  if (tlDelete) {
    const [kind, id] = tlDelete.dataset.tlDelete.split('::');
    const ask = {
      scene: 'Delete this scene? Its Encounters stay, where the scene was. If it is the latest scene, the Composer goes back to the one before it.',
      encounter: 'Delete this Encounter and its record?',
      'turn-step': 'Delete this logged turn step from the Journal? What was played at it stays in its turn.',
      'campaign-turn': 'Delete this Campaign Turn change from the Journal?',
      act: 'Delete this act? What was played in it moves to the act before it (or the Opening).',
      turn: 'Delete this Campaign Turn? What was played in it moves to the turn before it.',
    }[kind];
    if (!ask || !window.confirm(ask)) return;
    // Its Encounters, Conflicts and Locations, found before it goes.
    const held = storyItemRecords(store.get(), kind, id);
    const anchor = tlDelete.getBoundingClientRect();
    store.update((d) => deleteStoryItem(d, kind, id));
    toast('Deleted from the Timeline');
    return askAboutHeldRecords(held, anchor);
  }
  const tlBrief = hit('[data-tl-brief]');
  if (tlBrief) {
    const key = tlBrief.dataset.tlBrief;
    const next = new Set(timelineBrief);
    if (next.has(key)) next.delete(key); else next.add(key);
    timelineBrief = next;
    return renderDrawerBody();
  }
  const tlToggle = hit('[data-tl-toggle]');
  if (tlToggle) {
    const key = tlToggle.dataset.tlToggle;
    const next = new Set(timelineCollapsed);
    if (next.has(key)) next.delete(key); else next.add(key);
    timelineCollapsed = next;
    return renderDrawerBody();
  }
  // The Navigator's ＋ beside an Encounter's turn steps: the step being
  // played joins it (the same move as Add to Scene).
  const navStepAdd = hit('[data-nav-step-add]');
  if (navStepAdd) {
    const [slot, stepId, encId] = String(navStepAdd.dataset.navStepAdd || '').split('::');
    store.update((d) => withTurnStepListsOverlay(d, (c) => addStepToEncounter(c, slot, stepId, encId)));
    const enc = getEntity(store.get(), encId);
    if (!enc || !(enc.turnStepIds || []).includes(stepId)) return toast("That Encounter's scene is in another Campaign Turn or set aside", 'warn');
    return toast(`Step added to ${enc.name || 'the Encounter'}`);
  }
  const storyNewEnc = hit('[data-story-new-encounter]');
  if (storyNewEnc) {
    // Creates the Encounter record now, tied to this step (the store wrapper
    // stamps it), and makes it the current Encounter (direct request,
    // 2026-11-27). It goes under the scene being played only when that
    // scene is at this same step; otherwise it hangs off the step.
    blurActiveField();
    const d0 = store.get();
    if (composerHoldsUnsaved(d0)
      && !window.confirm('Start a new Encounter for this step? This replaces the unsaved Encounter Composer. Save it first if you want to keep it.')) return;
    storyEncounterSlot = storyNewEnc.dataset.storyNewEncounter || '';
    const ref = storyRefNow(d0, { slot: storyEncounterSlot });
    const cur = ref.kind === 'turn' ? getCurrentTurnStep(d0, ref.slot) : null;
    // The step's title is the Encounter's name; which step it is and the
    // step's details go into its overview (direct request, 2026-11-27).
    const parts = cur ? stepTitleAndDetails(cur.step.text) : { title: '', details: '' };
    const groupLabel = cur ? `${cur.group.label || 'Step'} ${cur.index + 1}/${(cur.group.steps || []).length || ref.total || ''}`.replace(/\/$/, '') : '';
    const name = parts.title || (cur ? groupLabel : '') || 'New Encounter';
    const overview = cur ? [`Turn ${ref.turn}: ${groupLabel}`, parts.details].filter(Boolean).join('\n\n') : '';
    const scene = (d0.scenes || []).at(-1);
    const sr = scene && scene.storyRef;
    const sameStep = !!sr && ref.kind === 'turn' && sr.kind === 'turn' && sr.slot === ref.slot && sr.stepId === ref.stepId && Number(sr.turn) === Number(ref.turn);
    let made = null;
    store.update((d) => { const r = startStepEncounter(d, { name, overview, sceneId: sameStep ? scene.id : null }); made = r.id; return r.campaign; });
    storyEncounterSlot = '';
    if (!made || !getEntity(store.get(), made)) return toast('The Encounter could not be created');
    showComposerTab('who');
    revealComposerEncounter();
    return toast(`Encounter created for this step: ${name}. The Composer is editing it.`);
  }
  if (hit('[data-composer-new-encounter]')) {
    store.update((d) => newComposerEncounter(d));
    return toast('New Encounter Composer: Save keeps it as a new record');
  }
  const toComposer = hit('[data-encounter-to-composer]');
  if (toComposer) {
    const id = toComposer.dataset.encounterToComposer;
    // Makes this the current Encounter (the scene). A saved Encounter is
    // kept in its record as it's edited, so only an unsaved Encounter
    // Composer can be lost, and that is asked first (direct requests,
    // 2026-11-09 / 2026-11-12).
    const d0 = store.get();
    const rec = getEntity(d0, id);
    if (composerHoldsUnsaved(d0)
      && !window.confirm(`Make “${(rec && rec.name) || 'this Encounter'}” the current Encounter? This replaces the unsaved Encounter Composer: the current scene’s cast, assets, places and factions, WHO…HOW, and the Encounter fields. Save it first if you want to keep it.`)) return;
    store.update((d) => loadEncounterIntoComposer(d, id));
    showComposerTab('who');
    toast(`Current Encounter: ${(rec && rec.name) || 'Unnamed'}`);
    return render();
  }
  const composerHookAdd = hit('[data-composer-hook-add]');
  if (composerHookAdd) {
    const scopeEl = composerHookAdd.closest('.composer-body') || root;
    const inp = scopeEl.querySelector('[data-composer-hook-input]');
    const v = inp ? inp.value : '';
    if (!String(v).trim()) return;
    return store.update((d) => addComposerSessionHook(d, v));
  }
  // A Conflict entity's ladder step and a side's ✕ (type 'faction-conflict').
  const fconflictStage = hit('[data-fconflict-stage]');
  if (fconflictStage) {
    const [cid, n] = fconflictStage.dataset.fconflictStage.split('::');
    return store.update((d) => setConflictStage(d, cid, Number(n)));
  }
  const fconflictSideRemove = hit('[data-fconflict-side-remove]');
  if (fconflictSideRemove) {
    const [cid, sid] = fconflictSideRemove.dataset.fconflictSideRemove.split('::');
    return store.update((d) => removeConflictSide(d, cid, sid));
  }
  // An Encounter record's ✕ on one of its Factions involved (an `involves` link).
  const conflictFactionRemove = hit('[data-conflict-faction-remove]');
  if (conflictFactionRemove) {
    const [cid, fid] = conflictFactionRemove.dataset.conflictFactionRemove.split('::');
    return store.update((d) => removeRelationship(d, cid, fid));
  }
  const composerHookRemove = hit('[data-composer-hook-remove]');
  if (composerHookRemove) return store.update((d) => removeComposerSessionHook(d, composerHookRemove.dataset.composerHookRemove));
  // A Composer field's 🎲: one table among those suited to the field.
  const fieldRoll = hit('[data-composer-field-roll]');
  if (fieldRoll) {
    const target = fieldRoll.dataset.composerFieldRoll;
    const paths = encounterFieldOraclePaths(store.get(), target);
    if (!paths.length) return toast('No oracle tables for this field in this genre');
    const path = paths[Math.floor(Math.random() * paths.length)];
    blurActiveField();
    let text = '';
    store.update((d) => { const res = rollOracle(d, path, { toJournal: false, genrePack: store.get().settings.genrePack }); text = res.text; return res.campaign; });
    store.update((d) => applyWizardResult(d, target, oracleResultBody(text)));
    return toast(`${path[path.length - 1]}`);
  }
  const wizardAction = hit('[data-composer-wizard]');
  if (wizardAction) {
    const what = wizardAction.dataset.composerWizard;
    if (what === 'dismiss') { const d = store.get(); if (d && d.meta) composerOfferDismissed.add(d.meta.id); }
    if (what === 'start') composerWizardStep = 0;
    else { if (Number.isInteger(composerWizardStep)) composerTab = composerWizardStep; composerWizardStep = null; }
    return render();
  }
  // A Composer tab, or the wizard's Back / Next (same attribute).
  const composerTabBtn = hit('[data-composer-tab]');
  if (composerTabBtn) {
    const n = Number(composerTabBtn.dataset.composerTab);
    if (!Number.isInteger(n) || n < 0 || n >= COMPOSER_STEPS.length) return;
    composerTab = n;
    if (Number.isInteger(composerWizardStep)) composerWizardStep = n;
    return render();
  }
  // The wizard's suggested oracles (domain/encounters.js): 🎲 rolls in place
  // (not to the Journal); ✔ Use appends the result to the step's field, or at
  // WHO makes it an NPC and asks for their scene role; 📖 files it in the
  // Journal; ✕ drops it.
  const wizardRoll = hit('[data-composer-wizard-roll]');
  if (wizardRoll) {
    const key = wizardRoll.dataset.composerWizardRoll;
    const path = key.split('::').slice(1).join('::').split('>');
    let text = '';
    store.update((d) => { const r = rollOracle(d, path, { toJournal: false, genrePack: store.get().settings.genrePack }); text = r.text; return r.campaign; });
    composerWizardResults = { ...composerWizardResults, [key]: { text, tag: wizardRoll.dataset.wizardTag } };
    return render();
  }
  const wizardUse = hit('[data-composer-wizard-use]');
  if (wizardUse) {
    const key = wizardUse.dataset.composerWizardUse;
    const res = composerWizardResults[key];
    if (!res) return;
    const stepKey = key.split('::')[0];
    const target = composerWizardTargets[key] || wizardResultTarget(stepKey, res.tag);
    const { [key]: _drop, ...rest } = composerWizardResults;
    composerWizardResults = rest;
    if (target === 'npc') {
      let id = null;
      store.update((d) => {
        const r = createEntity(d, { type: 'npc', name: npcNameFromOracleText(res.text) || 'New NPC' });
        id = r.id;
        return updateEntity(r.campaign, r.id, { overview: oracleResultBody(res.text) });
      });
      render();
      // justCreated: the role pick also gives it that role's statblock.
      entityPicker = { entityType: 'npc', mode: 'who-add-npc', scope: null, query: '', pendingEntityId: id, justCreated: true };
      return renderEntityPickerOverlay();
    }
    store.update((d) => applyWizardResult(d, target, oracleResultBody(res.text)));
    return toast('Added to the Encounter');
  }
  const wizardJournal = hit('[data-composer-wizard-journal]');
  if (wizardJournal) {
    const key = wizardJournal.dataset.composerWizardJournal;
    const res = composerWizardResults[key];
    if (!res) return;
    const { [key]: _drop, ...rest } = composerWizardResults;
    composerWizardResults = rest;
    store.update((d) => addNote(d, res.text, 'Encounter wizard'));
    return toast('Added to Journal');
  }
  const wizardDiscard = hit('[data-composer-wizard-discard]');
  if (wizardDiscard) {
    const { [wizardDiscard.dataset.composerWizardDiscard]: _drop, ...rest } = composerWizardResults;
    composerWizardResults = rest;
    return render();
  }
  const wizardMore = hit('[data-composer-wizard-more]');
  if (wizardMore) {
    const k = wizardMore.dataset.composerWizardMore;
    composerWizardOffset = { ...composerWizardOffset, [k]: (composerWizardOffset[k] || 0) + 5 };
    return render();
  }
  if (hit('[data-composer-copy-prompt]')) {
    const d = encounterScopedDoc();
    const prompt = composerPrompt(d, { genre: (d.settings && d.settings.genrePack) || '', ruleset: (d.settings && d.settings.statRuleset) || '' });
    copyText(prompt).then((ok) => toast(ok ? 'AI prompt copied: paste it into your AI client.' : 'Couldn’t copy to the clipboard here.'));
    return;
  }

  const suggestItem = hit('[data-mention-suggest-item]');
  if (suggestItem) { chooseMentionSuggestItem(Number(suggestItem.dataset.mentionSuggestItem)); return; }

  // External links (Phase 11 backlog) inside a mention-editor field: a
  // plain click on a real <a> living inside a contenteditable region only
  // places the caret by default in every engine this app targets (the same
  // reason .mention-link navigation needs an explicit handler below,
  // instead of relying on native anchor behavior) — so this opens it
  // itself rather than letting the click fall through. data-ext-link
  // (not just the .ext-link class, kept only for styling) matches this
  // app's data-* delegated-routing convention (rule 4).
  const extLink = hit('[data-ext-link]');
  if (extLink) { ev.preventDefault(); window.open(extLink.dataset.extLink, '_blank', 'noopener,noreferrer'); return; }

  if (hit('[data-inline-prompt-submit]')) { commitInlinePrompt(); return; }
  if (hit('[data-inline-prompt-cancel]')) { closeInlinePrompt(); return; }

  // Story Dashboard section accordion (docs/adr/0040 Phase 12f — mirrors
  // drawers/index.js's data-bases-toggle convention exactly).
  const dashSectionToggle = hit('[data-dashboard-section-toggle]');
  if (dashSectionToggle) {
    const key = dashSectionToggle.dataset.dashboardSectionToggle;
    if (expandedDashboardSections.has(key)) expandedDashboardSections.delete(key); else expandedDashboardSections.add(key);
    return render();
  }

  const edge = hit('[data-drawer-open]');
  if (edge) {
    const id = edge.dataset.drawerOpen;
    // The Wiki opens as its own portal page (#/wiki, ui/portal/wiki.js)
    // rather than a drawer tab (direct request, 2026-11-08).
    if (id === 'wiki') return openWikiPortal('#/wiki');
    // An anchored panel already lives on the Storyboard — go to it rather
    // than opening a placeholder tab for it.
    if (FOCUS_ON_REOPEN_DRAWERS.has(id) || anchoredPanels.includes(id)) return focusDrawerPanel(id);
    return toggleDrawer(id);
  }
  if (hit('[data-close-drawer]')) return closeDrawerTab(activeDrawer);
  // Check the nested close ✕ before the tab button it sits inside — both
  // match `[data-drawer-tab]` via closest() otherwise (the tab button
  // itself carries that attribute too), so the ✕ would never be reachable
  // on its own.
  const drawerTabClose = hit('[data-drawer-tab-close]');
  if (drawerTabClose) return closeDrawerTab(drawerTabClose.dataset.drawerTabClose);
  // Same "check the nested icon before the tab button it sits inside"
  // ordering data-drawer-tab-close already needs just above — the anchor
  // icon lives inside the same tab button and would otherwise never be
  // reachable on its own.
  const drawerTabAnchor = hit('[data-drawer-tab-anchor]');
  if (drawerTabAnchor) return toggleAnchorPanel(drawerTabAnchor.dataset.drawerTabAnchor);
  const storyboardUnanchor = hit('[data-storyboard-unanchor]');
  if (storyboardUnanchor) return toggleAnchorPanel(storyboardUnanchor.dataset.storyboardUnanchor);
  const drawerTab = hit('[data-drawer-tab]');
  if (drawerTab) {
    endOracleRoutingUnlessKept(drawerTab.dataset.drawerTab);
    activeDrawer = drawerTab.dataset.drawerTab;
    // An entity tab shows its own entity: make it the active one.
    if (isEntityTab(activeDrawer)) {
      const entId = activeDrawer.slice(ENTITY_TAB_PREFIX.length);
      if ((store.get().entities || {}).activeId !== entId) return store.update((d) => setActiveEntity(d, entId), { system: true });
    }
    return render();
  }
  // Direct follow-up request: "make the Campaign and Party headers...
  // toggle the section headers to open or close" — a "smart" toggle (not
  // a blind alternating flip): if every section is currently collapsed,
  // this opens all of them; otherwise (anything at all open) it collapses
  // all of them. Only wired for these two — see the title's own
  // .drawer-title-toggle class, set only for 'colony'/'party' above.
  // ✎ / 💾 at the right of an entity's title row: edit its name, then save.
  const nameEdit = hit('[data-entity-name-edit]');
  if (nameEdit) {
    entityNameEditing = nameEdit.dataset.entityNameEdit;
    render();
    const input = root.querySelector('[data-drawer] input.drawer-title-name');
    if (input) { input.focus(); input.select(); }
    return;
  }
  if (hit('[data-entity-name-save]')) return finishEntityNameEdit(false);
  const drawerTitleToggle = hit('[data-drawer-title].drawer-title-toggle');
  if (drawerTitleToggle) {
    const sections = activeDrawer === 'colony' ? CAMPAIGN_SECTION_KEYS : activeDrawer === 'party' ? PARTY_SECTION_KEYS : null;
    if (sections) setSectionsCollapsed(sections, !areAllSectionsCollapsed(sections));
    return render();
  }
  if (hit('[data-close-all-drawers]')) return closeAllDrawerTabs();
  if (hit('[data-drawer-collapse]')) { drawerCollapsed = true; return render(); }
  if (hit('[data-drawer-restore]')) { drawerCollapsed = false; return render(); }
  if (hit('[data-toggle-copilot]')) {
    // The right nav's Advisor button is labeled after whatever fills the
    // Advisor position (Composer, Navigator, Party, ...). Wherever that
    // position shows as a tab — phone/tablet, or any drawer open on desktop —
    // it acts like the Party button: bring the tab to the front and make it
    // active. Only the desktop's standalone panel still toggles.
    const advisorContent = resolvePositionContentId(store.getActiveProfile(), 'advisor');
    if (isCompactTab() || openDrawers.length || FOCUS_ON_REOPEN_DRAWERS.has(advisorContent)) return focusDrawerPanel(advisorContent, 'advisor');
    if (!copilotOpen) endOracleRoutingUnlessKept(advisorContent);
    copilotOpen = !copilotOpen; return render();
  }
  if (hit('[data-toggle-cast]')) return toggleDrawer('cast');
  // Faction Events edge-nav button (docs/adr/0031/0032, between Cast and
  // Trade — see EDGE_ORDER): now an ordinary drawer tab; opening it also
  // narrows Cast's own type filter to Faction, so switching to Cast next
  // shows exactly the roster this button implies, matching the pre-0032
  // behavior's intent without needing a second panel open at once.
  if (hit('[data-toggle-faction-events]')) {
    // Docked in WHERE — the card already lives there (now the Dashboard's
    // WHERE section, docs/adr/0040 Phase 12f), so just make sure that
    // section is expanded instead of reopening a second copy as a drawer
    // tab.
    if (factionEventsDockedInWhere) { expandedDashboardSections.add('where'); showComposerTab('where'); return render(); }
    if (anchoredPanels.includes('faction-events')) return focusDrawerPanel('faction-events');
    entityTypeFilter = 'faction';
    entityTagFilters = new Set();
    return toggleDrawer('faction-events');
  }

  // The GMAtlas logo/title menu (account, sign in/out, sync, Settings,
  // Help, About; it replaced the separate ⚙ Settings button). New
  // Campaign lives in the header campaign switcher's menu
  // (data-campaign-switcher-new), not here. Matches this app's existing convention
  // (lensPickerOpen etc.): only an explicit toggle or picking an item
  // closes it, no click-outside handler.
  if (hit('[data-settings-menu-toggle]')) { settingsMenuOpen = !settingsMenuOpen; return render(); }
  // Conflict chip (S2): edits of mine another device overwrote at the same
  // time. Same toggle-only convention as the logo menu.
  if (hit('[data-sync-conflicts-toggle]')) { syncConflictsOpen = !syncConflictsOpen; paintSyncIndicators(); return; }
  if (hit('[data-sync-conflict-keep]')) {
    const id = hit('[data-sync-conflict-keep]').getAttribute('data-sync-conflict-keep');
    sync.keepMine(id).then(() => toast('Your version is back, and syncing.'), (err) => toast(err.message || 'Couldn’t restore it.'));
    return;
  }
  if (hit('[data-sync-conflict-dismiss]')) {
    sync.dismissConflict(hit('[data-sync-conflict-dismiss]').getAttribute('data-sync-conflict-dismiss') || null);
    return;
  }
  if (hit('[data-menu-sync]')) { settingsMenuOpen = false; render(); location.hash = '#/account/sync'; return; }
  if (hit('[data-menu-sign-out]')) {
    settingsMenuOpen = false;
    render();
    account.signOut().then(() => toast('Signed out. Your campaigns stay on this device.'), (err) => toast(err.message || 'Couldn’t sign out.'));
    return;
  }
  if (hit('[data-menu-open-settings]')) { settingsMenuOpen = false; toggleDrawer('settings'); return render(); }
  if (hit('[data-menu-open-about]')) { settingsMenuOpen = false; aboutOpen = true; return render(); }
  // The Help centre is the portal surface (ui/portal), switched by the hash.
  if (hit('[data-menu-help]')) { settingsMenuOpen = false; render(); location.hash = '#/help'; return; }
  if (hit('[data-menu-home]')) { settingsMenuOpen = false; render(); location.hash = '#/home'; return; }
  if (hit('[data-menu-account]')) {
    settingsMenuOpen = false; render();
    location.hash = account.getState().status === 'signed-in' ? '#/account' : '#/account/sign-in';
    return;
  }
  if (hit('[data-about-close]')) { aboutOpen = false; return render(); }
  // D&D 5e PDF import's review step (direct request, phase 4) — Confirm
  // is the only path that ever writes a parsed PDF's values to the
  // campaign; Cancel (or the ✕, same attribute) just discards the review
  // state, no partial/undo-able write ever happens.
  if (hit('[data-dnd5e-import-cancel]')) { dnd5ePdfImportReview = null; return renderDnd5eImportReviewOverlay(); }
  if (hit('[data-dnd5e-import-confirm]')) {
    const review = dnd5ePdfImportReview;
    dnd5ePdfImportReview = null;
    if (review) store.update((d) => applyDnd5ePdfImport(d, review.entityId, review.groupIndex, review.mapped));
    renderDnd5eImportReviewOverlay();
    toast('Character sheet imported');
    return;
  }

  // Startup landing page (direct request) — picking a campaign switches to
  // it (if not already active — no confirm prompt here, unlike the header's
  // own campaign switcher menu, since this is the FIRST thing a GM sees on
  // launch, not a mid-session "are you sure" moment) and dismisses the
  // page; opening Settings dismisses it too and goes straight to Settings.
  const startupCampaignBtn = hit('[data-startup-campaign-select]');
  if (startupCampaignBtn) {
    const id = startupCampaignBtn.dataset.startupCampaignSelect;
    const target = store.listCampaigns().find((c) => c.id === id);
    startupScreenOpen = false;
    if (target && !target.active) return store.switchCampaign(id).then(() => showCampaignDefaultPanel());
    return showCampaignDefaultPanel();
  }
  if (hit('[data-startup-open-settings]')) {
    startupScreenOpen = false;
    openDrawerTab('settings');
    return render();
  }
  const settingsTabBtn = hit('[data-settings-tab]');
  if (settingsTabBtn) { settingsTab = settingsTabBtn.dataset.settingsTab; return renderDrawerBody(); }
  const rulesetsSubTabBtn = hit('[data-rulesets-subtab]');
  if (rulesetsSubTabBtn) { rulesetsSubTab = rulesetsSubTabBtn.dataset.rulesetsSubtab; return renderDrawerBody(); }
  // Dice settings tab's quick-pick color swatches (direct follow-up
  // request: "add dice color options including maroon, pink and dark
  // green") — same dice3dColor field the native color input next to them
  // writes, just a one-click shortcut to a curated list.
  const dice3dColorPreset = hit('[data-dice3d-color-preset]');
  if (dice3dColorPreset) return store.update((d) => { d.settings.dice3dColor = dice3dColorPreset.dataset.dice3dColorPreset; return d; });

  // Campaign switcher (direct follow-up request) — same "only an explicit
  // toggle or picking an item closes it" posture as the Settings menu
  // above, no click-outside handler.
  if (hit('[data-campaign-switcher-toggle]')) { campaignSwitcherOpen = !campaignSwitcherOpen; return render(); }
  const switcherSwitchBtn = hit('[data-campaign-switcher-menu] [data-campaign-switch]');
  if (switcherSwitchBtn) {
    const id = switcherSwitchBtn.dataset.campaignSwitch;
    const target = store.listCampaigns().find((c) => c.id === id);
    campaignSwitcherOpen = false;
    if (!target || target.active) return render();
    if (!window.confirm(`Switch to campaign "${target.title}"? Each campaign is fully independent — nothing in the current one is lost, you're just changing which one is active.`)) return render();
    return store.switchCampaign(id).then(() => { showCampaignDefaultPanel(); toast('Switched campaign'); });
  }
  // New campaign (2026-11-08): the switcher's "New" and the startup screen's
  // "＋ New campaign" both open the wizard (renderNewCampaignWizard), which
  // asks only for a name and a Rules Profile.
  if (hit('[data-campaign-switcher-new]') || hit('[data-new-campaign-open]')) {
    campaignSwitcherOpen = false;
    newCampaignWizardOpen = true;
    return render();
  }
  if (hit('[data-new-campaign-cancel]')) { newCampaignWizardOpen = false; return render(); }
  if (hit('[data-new-campaign-create]')) {
    const box = root.querySelector('[data-new-campaign-wizard]');
    const title = ((box.querySelector('[data-new-campaign-title]') || {}).value || '').trim();
    const profileId = (box.querySelector('[data-new-campaign-profile]') || {}).value || ((store.listProfiles()[0] || {}).id);
    if (!title) { toast('Give the campaign a name'); const i = box.querySelector('[data-new-campaign-title]'); if (i) i.focus(); return; }
    if (!profileId) { toast('Create a Rules Profile first'); return; }
    return store.newCampaign({ title, profileId }).then(() => {
      newCampaignWizardOpen = false;
      startupScreenOpen = false;
      showCampaignDefaultPanel();
      toast(`Campaign “${title}” created`);
    });
  }

  // --- Phase 9: Activity -> Rules Lens suggestion, apply as default ruleset
  // --- A one-click "use this" from the Advisor's own suggestion, not a
  // Ruleset Profile Editor form field — applies immediately (not staged as
  // a draft) since the toast promises it took effect right now; also drops
  // any in-progress unsaved draft for this profile so it can't later
  // overwrite this change back to a stale value on a later Save. ---
  const applyRuleset = hit('[data-apply-ruleset]');
  if (applyRuleset) {
    const id = applyRuleset.dataset.applyRuleset;
    const profileId = currentEditingProfileId();
    if (profileId) {
      store.updateProfile(profileId, (p) => updateProfileRuleset(p, { statRuleset: id }));
      profileDrafts.delete(profileId);
    }
    return toast(`Default ruleset set to ${id}`);
  }

  // --- Universal Search (Phase 8) ---
  if (hit('[data-search-toggle]')) {
    searchOpen = !searchOpen;
    if (!searchOpen) { searchQuery = ''; const inp = root.querySelector('[data-search-input]'); if (inp) inp.value = ''; }
    renderSearchOverlay();
    if (searchOpen) { const inp = root.querySelector('[data-search-input]'); if (inp) inp.focus(); }
    return;
  }
  if (hit('[data-search-close]')) {
    searchOpen = false; searchQuery = '';
    const inp = root.querySelector('[data-search-input]'); if (inp) inp.value = '';
    return renderSearchOverlay();
  }
  if (hit('[data-dice-roll-close]')) { diceRollResult = null; return renderDiceRollOverlay(); }
  // Floating top-right dice roller (direct request) — Builder mode is a
  // mixed dice POOL (each die type click adds one to the list, rolled and
  // shown separately, never summed); Custom mode is a separate NdX+modifier
  // notation tool, unrelated to the pool.
  if (hit('[data-dice-roller-toggle]')) { return diceRollerOpen ? closeDiceRoller() : openDiceRoller(); }
  if (hit('[data-dice-roller-close]')) return closeDiceRoller();
  // Combat Initiative Tracker — dragging an entity onto the dice roller
  // icon (or the panel once open) also opens it as a side effect; this
  // button (direct follow-up request: "add a combat icon button between
  // 'Custom…' and 'Roll'") is the manual way in with nothing dragged yet,
  // e.g. to review/reorder/clear an already-populated tracker. The panel's
  // own ✕ is still the only way to close it.
  if (hit('[data-combat-tracker-open-btn]')) return openCombatTracker();
  if (hit('[data-combat-tracker-close]')) return closeCombatTracker();
  if (hit('[data-combat-tracker-clear]')) {
    if (isCombatTrackerLocked(store.get())) return;
    combatAttackerEntryId = null; combatDefenderEntryId = null;
    combatOptions = defaultCombatOptions();
    return store.update((d) => clearCombatTracker(d));
  }
  const combatTrackerRemove = hit('[data-combat-tracker-remove]');
  if (combatTrackerRemove) {
    if (isCombatTrackerLocked(store.get())) return;
    const removedId = combatTrackerRemove.dataset.combatTrackerRemove;
    if (removedId === combatAttackerEntryId) {
      combatAttackerEntryId = null; combatDefenderEntryId = null;
      combatOptions = defaultCombatOptions();
    } else if (removedId === combatDefenderEntryId) {
      combatDefenderEntryId = null;
      combatOptions = { ...combatOptions, counterAttack: false };
    }
    return store.update((d) => removeCombatTrackerEntry(d, removedId));
  }
  // Direct follow-up request: "select the attacker NPC first which is
  // highlighted in red and then select the defender highlighted in blue.
  // then select attack button roll using the 5lfb rules to determine
  // winner" — attacker/defender are picked by clicking rows directly in
  // the tracker (see the data-combat-tracker-row-toggle handler below),
  // so by the time this button is clickable both are already known; no
  // overlay/picker is opened here at all. A later follow-up ("the weapon
  // selection is important... the selection will become the active
  // weapon used to determine ranged/melee rules... Do the challenge
  // method for melee attacks") branches this into two completely
  // different real mechanics based on the Attacker's own PERSISTED
  // active weapon (getFiveLeaguesActiveWeapon — set via the Combat
  // Tracker's own per-row "Weapon" <select>, not asked about here): a
  // ranged weapon rolls the single-D6 Ranged Attack (p.39); anything else
  // (including no weapon at all — Unarmed) rolls the Melee Exchange
  // (pp.40-44) exactly as before.
  if (hit('[data-combat-tracker-attack]')) {
    const doc = store.get();
    if (!combatAttackerEntryId || !combatDefenderEntryId) return;
    const entries = listCombatTrackerEntries(doc);
    const attackerEntry = entries.find((en) => en.id === combatAttackerEntryId);
    const defenderEntry = entries.find((en) => en.id === combatDefenderEntryId);
    const attacker = attackerEntry ? getEntity(doc, attackerEntry.entityId) : null;
    const defender = defenderEntry ? getEntity(doc, defenderEntry.entityId) : null;
    if (!attacker || !defender) return;
    const attackerLabel = attacker.name || 'Attacker';
    const defenderLabel = defender.name || 'Defender';
    // getFiveLeaguesAttackProfile folds together a Player Character's own
    // active Weapons-table weapon AND a Bestiary enemy's single Damage
    // field (p.152 — no Weapons table at all) into one shape, so this
    // handler doesn't need to know which kind of entity the Attacker is.
    const attackerProfile = getFiveLeaguesAttackProfile(attacker, { enemyRangedActive: combatOptions.enemyRangedActive });
    const weaponLabel = attackerProfile.label;
    // Each side's modifiers (direct request, 2026-12-25; domain/battle.js):
    // the figure's own traits and background details, and its side's rows
    // of the current Encounter's Battle Conditions. Combat Skill and To Hit
    // add to a shot, Combat Skill and Melee to a melee roll, Damage to
    // overcoming Armor and Toughness, Armor and Toughness to the target's.
    const encForMods = activeSceneEncounterId(doc);
    const glossaryNow = currentGlossary();
    const attMods = figureCombatModifiers(doc, encForMods, attacker, glossaryNow);
    const defMods = figureCombatModifiers(doc, encForMods, defender, glossaryNow);
    const modOf = (m, ...stats) => stats.reduce((n, s) => n + (Number(m.sums[s]) || 0), 0);
    const modNotes = (who, m, stats) => m.notes.filter((n) => stats.includes(n.stat)).map((n) => ({ who, ...n }));
    const weaponOvercomeArmor = attackerProfile.overcomeArmor + modOf(attMods, 'damage');
    const weaponOvercomeToughness = attackerProfile.overcomeToughness + modOf(attMods, 'damage');
    const defArmorMod = modOf(defMods, 'armor');
    const defToughMod = modOf(defMods, 'toughness');
    if (attackerProfile.ranged) {
      // Direct follow-up request: "during a ranged combat attack, prompt
      // the user for range details per rules on p.39 regarding distance
      // and cover" — combatOptions.rangedBand (the inline form rendered
      // once both are picked, see renderCombatTrackerPanel) is the GM's
      // own judgment call on distance/cover; this app has no positional
      // model to derive it automatically. "If the shooter is stationary,
      // add their Combat Skill" — always assumed true (no movement
      // tracking either; disclosed in domain/dice.js's own doc comment).
      const band = findFiveLeaguesRangedBand(combatOptions.rangedBand) || FIVE_LEAGUES_RANGED_BANDS[0];
      // p.39: Combat Skill is added only if the shooter stayed still. The
      // GM ticks "moved" when they didn't (2026-12-06; it was always assumed).
      const r = rollFiveLeaguesRangedAttack(getFiveLeaguesStat(attacker, 'Combat Skill'), band.targetNumber, { stationary: !combatOptions.shooterMoved, adds: modOf(attMods, 'hit', 'combat') });
      store.update((d) => logDiceRoll(d, formatFiveLeaguesRangedAttackText(attackerLabel, r)));
      diceRollResult = {
        label: `${attackerLabel} (${weaponLabel}) → ${defenderLabel}`,
        method: 'fiveleagues-ranged', r,
        meta: {
          attackerLabel, defenderLabel, weaponLabel,
          defenderArmor: getFiveLeaguesStat(defender, 'Armor') + defArmorMod, defenderToughness: getFiveLeaguesStat(defender, 'Toughness') + defToughMod,
          weaponOvercomeArmor, weaponOvercomeToughness,
          modNotes: [...modNotes(attackerLabel, attMods, ['hit', 'combat', 'damage']), ...modNotes(defenderLabel, defMods, ['armor', 'toughness'])],
          bandLabel: band.label, bandKey: band.key, shooterMoved: !!combatOptions.shooterMoved,
          limitedAmmunition: attackerProfile.limitedAmmunition,
        },
      };
      return renderDiceRollOverlay();
    }
    // Direct follow-up request: "Factor in armor and all other combat
    // conditions listed in the basic... ruleset... prompt with questions
    // for optional attributes or abilities or buffs... to be applied.
    // then complete the challenge roll and present the winner result." —
    // combatOptions carries every GM-confirmed answer into this one
    // roll: a +1 Combat Bonus for whichever side's opponent is Stunned
    // (p.44), Fight Defensively's own "roll twice, pick best" die
    // mechanic (p.40), and whether the Defender has Counter Attack
    // available at all (checked below, after the roll, against the real
    // default-only-an-Attacker's-win-strikes-a-Hit rule, p.41).
    const { tactic, counterAttack: defenderHasCounterAttack } = combatOptions;
    const r = rollFiveLeaguesExchange(getFiveLeaguesStat(attacker, 'Combat Skill'), getFiveLeaguesStat(defender, 'Combat Skill'), {
      attackerAdds: (combatOptions.defenderStunned ? 1 : 0) + modOf(attMods, 'melee', 'combat'),
      defenderAdds: (combatOptions.attackerStunned ? 1 : 0) + modOf(defMods, 'melee', 'combat'),
      attackerAdvantage: tactic === 'defensively',
    });
    const eligibility = resolveFiveLeaguesHitEligibility({
      winner: r.winner, tactic, defenderHasCounterAttack,
      defenderHasParry: entityHasFiveLeaguesParry(defender),
      defenderDieIsNaturalOne: r.defenderDie === 1,
    });
    store.update((d) => logDiceRoll(d, formatFiveLeaguesExchangeText(attackerLabel, defenderLabel, r)));
    diceRollResult = {
      label: `${attackerLabel} (${weaponLabel}) vs ${defenderLabel}`,
      method: 'fiveleagues-exchange', r,
      meta: {
        attackerLabel, defenderLabel,
        attackerArmor: getFiveLeaguesStat(attacker, 'Armor') + modOf(attMods, 'armor'), attackerToughness: getFiveLeaguesStat(attacker, 'Toughness') + modOf(attMods, 'toughness'),
        defenderArmor: getFiveLeaguesStat(defender, 'Armor') + defArmorMod, defenderToughness: getFiveLeaguesStat(defender, 'Toughness') + defToughMod,
        modNotes: [...modNotes(attackerLabel, attMods, ['melee', 'combat', 'damage', 'armor', 'toughness']), ...modNotes(defenderLabel, defMods, ['melee', 'combat', 'armor', 'toughness'])],
        attackerActionLabel: weaponLabel,
        attackerOvercomeArmor: weaponOvercomeArmor,
        attackerOvercomeToughness: weaponOvercomeToughness,
        tactic, furiousBonusStat: combatOptions.furiousBonusStat,
        hitPossible: eligibility.hitPossible, parried: eligibility.parried,
      },
    };
    return renderDiceRollOverlay();
  }
  const sidesBtn = hit('[data-dice-roller-sides]');
  if (sidesBtn) { diceRollerPool.push({ sides: Number(sidesBtn.dataset.diceRollerSides), modifier: 0 }); return renderDiceRollerPanel(); }
  // Clicking a pool chip SELECTS/highlights it (single-select, toggle off on
  // a repeat click) rather than removing it — direct follow-up request:
  // Clear then removes just the selected die, or the whole pool if nothing
  // is selected (see below), and the Modifier field edits the selected
  // die's own modifier.
  const poolSelectBtn = hit('[data-dice-roller-pool-select]');
  if (poolSelectBtn) {
    const i = Number(poolSelectBtn.dataset.diceRollerPoolSelect);
    diceRollerPoolSelected = diceRollerPoolSelected === i ? null : i;
    return renderDiceRollerPanel();
  }
  if (hit('[data-dice-roller-pool-clear]')) {
    if (diceRollerPoolSelected != null) diceRollerPool.splice(diceRollerPoolSelected, 1);
    else diceRollerPool = [];
    diceRollerPoolSelected = null;
    return renderDiceRollerPanel();
  }
  if (hit('[data-dice-roller-mode-toggle]')) { diceRollerCustomMode = !diceRollerCustomMode; return renderDiceRollerPanel(); }
  if (hit('[data-dice-roller-roll]')) return rollFromDiceRoller();
  // Full-size image lightbox (direct follow-up request — "show the full
  // sized image... when clicking the thumbnail image in the entity
  // editor"). The clicked <img> already carries the real src/alt inline
  // (it's a data: URL straight off the Gallery, same as the thumbnail
  // itself) — read those directly rather than threading the image data
  // through a second attribute.
  if (hit('[data-gallery-details-toggle]')) { galleryDetailsOpen = !galleryDetailsOpen; return render(); }
  // A Gallery image: two clicks or taps close together preview it full size
  // (timed here, so a phone's double-tap works the same as a double-click).
  const galleryImg = hit('[data-gallery-preview]');
  if (galleryImg && galleryImg.tagName === 'IMG') {
    const now = Date.now();
    const src = galleryImg.currentSrc || galleryImg.src;
    if (lastGalleryTap.src === src && now - lastGalleryTap.at < 450) { lastGalleryTap = { src: '', at: 0 }; return openImageLightbox(src, galleryImg.alt); }
    lastGalleryTap = { src, at: now };
    return;
  }
  const lightboxTrigger = hit('[data-open-image-lightbox]');
  if (lightboxTrigger && lightboxTrigger.tagName === 'IMG') {
    return openImageLightbox(lightboxTrigger.src, lightboxTrigger.alt);
  }
  if (hit('[data-image-lightbox-close]')) return closeImageLightbox();
  if (hit('[data-image-lightbox-overlay]') && t.hasAttribute('data-image-lightbox-overlay')) return closeImageLightbox();
  // Reroll: the same dice again (a field's roll, the roller's pool, or its
  // custom notation), logged as Log says (direct request, 2026-12-28).
  if (hit('[data-dice-roll-reroll]')) {
    const again = diceRollResult && diceRollResult.reroll;
    if (!again) return;
    diceRollResult = null;
    renderDiceRollOverlay();
    if (again.kind === 'field') return performFieldRoll(again.f, again.label);
    diceRollerCustomMode = again.kind === 'custom';
    diceRollerCustomText = again.kind === 'custom' ? again.notation : '';
    diceRollerPool = again.kind === 'pool' ? again.pool.map((x) => ({ ...x })) : [];
    diceRollerPoolSelected = null;
    return rollFromDiceRoller();
  }
  if (hit('[data-dice-roll-copy]')) {
    if (!diceRollResult) return;
    navigator.clipboard.writeText(diceRollCopyText(diceRollResult)).then(() => toast('Copied'), () => toast('Could not copy'));
    return;
  }
  if (hit('[data-dice-roll-journal]')) {
    if (!diceRollResult) return;
    const { label } = diceRollResult;
    store.update((d) => addNote(d, `${label}\n${diceRollCopyText(diceRollResult)}`, 'Roll'));
    return toast('Added to Journal');
  }
  // Direct follow-up request: "Upgrade the combat mechanics to use the
  // 5LFB combat rules" — the Melee Exchange card's own follow-up "Roll
  // Hit" button (diceRollCardHtml), resolving Overcome Armor/Toughness
  // (p.43-44) against whichever combatant LOST the exchange, using the
  // Armor/Toughness this same Combat Challenge already read off both
  // entities (diceRollResult.meta) when the exchange itself was rolled —
  // replaces the card in place with the Hit's own result.
  if (hit('[data-dice-roll-combat-hit]')) {
    if (!diceRollResult || !diceRollResult.meta) return;
    const { method, r, meta } = diceRollResult;
    if (method === 'fiveleagues-ranged') {
      // Direct follow-up request: "during a ranged combat attack, prompt
      // the user for range details per rules on p.39" — a ranged attack
      // only ever targets the Defender (there's no "winner strikes back"
      // reciprocity the way a Melee Exchange has), so this is much
      // simpler than the melee branch below: a miss (including the
      // always-a-miss natural 1, p.39) means no Hit roll at all.
      if (!r.hit) return;
      const target = { armor: meta.defenderArmor, toughness: meta.defenderToughness };
      const hitR = rollFiveLeaguesHit(target, { armorBonus: meta.weaponOvercomeArmor || 0, toughnessBonus: meta.weaponOvercomeToughness || 0 });
      store.update((d) => logDiceRoll(d, formatFiveLeaguesHitText(meta.defenderLabel, hitR)));
      diceRollResult = { label: `Hit vs ${meta.defenderLabel}`, method: 'fiveleagues-hit', r: hitR, meta };
      return renderDiceRollOverlay();
    }
    if (method !== 'fiveleagues-exchange') return;
    // Direct follow-up request: "Factor in armor and all other combat
    // conditions... to ensure all attacker and defender abilities are
    // being considered" — a draw, or a Defender's win with no Counter
    // Attack/Fight Furiously in play, strikes no Hit at all by default
    // (p.41); meta.hitPossible already reflects this (computed when
    // Attack was clicked, from resolveFiveLeaguesHitEligibility) — the
    // card itself doesn't render this button at all in that state, but
    // this guard covers a stale click from before the last render, same
    // posture as the Attack button's own no-op guard above.
    if (r.winner === 'draw' || !meta.hitPossible) return;
    const loserIsDefender = r.winner === 'attacker';
    const target = loserIsDefender
      ? { armor: meta.defenderArmor, toughness: meta.defenderToughness }
      : { armor: meta.attackerArmor, toughness: meta.attackerToughness };
    const loserLabel = loserIsDefender ? meta.defenderLabel : meta.attackerLabel;
    // Direct follow-up request: "use the attributes of the weapon in the
    // attack role, if applicable" — only when the Attacker is the one who
    // actually landed the Hit (loserIsDefender); this flow never collected
    // the Defender's own weapon choice, so a Defender who won the
    // Exchange instead falls back to no bonus (0/0) rather than
    // misattributing the Attacker's weapon to them. Fight Furiously adds
    // its own +1 to whichever Overcome stat the GM picked (p.40,
    // "cumulative with any weapon bonus") — but only on this same
    // Attacker-landed-the-Hit side, since Furiously is the Attacker's own
    // tactic.
    const furiousBonus = (loserIsDefender && meta.tactic === 'furiously') ? 1 : 0;
    const armorBonus = loserIsDefender ? (meta.attackerOvercomeArmor || 0) + (meta.furiousBonusStat === 'armor' ? furiousBonus : 0) : 0;
    const toughnessBonus = loserIsDefender ? (meta.attackerOvercomeToughness || 0) + (meta.furiousBonusStat === 'toughness' ? furiousBonus : 0) : 0;
    const hitR = rollFiveLeaguesHit(target, { armorBonus, toughnessBonus });
    store.update((d) => logDiceRoll(d, formatFiveLeaguesHitText(loserLabel, hitR)));
    diceRollResult = { label: `Hit vs ${loserLabel}`, method: 'fiveleagues-hit', r: hitR, meta };
    return renderDiceRollOverlay();
  }
  const searchRecent = hit('[data-search-recent]');
  if (searchRecent) {
    searchOpen = false; searchQuery = '';
    const inp = root.querySelector('[data-search-input]'); if (inp) inp.value = '';
    renderSearchOverlay();
    openEntityRecord(searchRecent.dataset.searchRecent);
    return render();
  }
  const searchResult = hit('[data-search-result]');
  if (searchResult) {
    const idx = Number(searchResult.dataset.searchResult);
    const item = universalSearch(store.get(), searchQuery, { loadedDocKeys: refDocBlobKeys, filters: searchFilters })[idx];
    searchOpen = false; searchQuery = '';
    const inp = root.querySelector('[data-search-input]'); if (inp) inp.value = '';
    if (item && item.target) {
      const target = item.target;
      openDrawerTab(target.drawer);
      if (target.drawer === 'oracle') oracleFilter = target.oracleFilterText || '';
      if (target.entityId) store.update((d) => setActiveEntity(d, target.entityId));
      else if (target.docTabKey) store.update((d) => openDocumentTab(d, target.docTabKey));
      else render();
    } else render();
    return;
  }

  // Direct follow-up: Quick Apply's generated content belongs in its own
  // 5-W section, not duplicated into the Journal — a scene already gets
  // its permanent home in campaign.scenes[] (WHAT's own lastScene()
  // block), so the redundant auto-journal copy is switched off for this
  // UI path specifically. continueStory/suggestNextWithLens's own
  // toJournal:true default is untouched (still tested, still the right
  // default for any other caller) — only these two Quick Apply call
  // sites opt out.
  const continueBtn = hit('[data-continue-story]');
  if (continueBtn) {
    const rect = continueBtn.getBoundingClientRect();
    const { slot } = nextBeatOptions(store.get());
    if (slot && askSceneStep('continue-step', slot, rect)) return;
    return continueScene('', rect);
  }
  // "Restart Story" (Advisor Quick Apply, direct follow-up request) — a
  // destructive-but-scoped reset (session.js's restartStory: context,
  // scenes, Journal, timeline, Threads, Foreshadowing, World State Flags
  // only; every entity and its progress is untouched), so it gets the same
  // window.confirm() guard every other destructive control in this app
  // uses.
  if (hit('[data-restart-story]')) {
    if (!window.confirm('Restart the story? WHO/WHERE/WHAT/WHY/HOW, all scenes, the Journal, Threads, Foreshadowing, and World State Flags will be cleared. Entities and their progress are not affected. This cannot be undone.')) return;
    store.update((d) => restartStory(d));
    return toast('Story restarted');
  }
  // "What Happens Next?" (docs/adr/0009-situation-engine-revisited.md,
  // Decision item 3): no longer an alias for Continue Story — it now opens
  // a small Suggestion Lens chip picker instead of generating immediately.
  // Continue Story (above) keeps its original no-input behavior unchanged.
  if (hit('[data-what-next]')) {
    lensPickerOpen = !lensPickerOpen;
    if (lensPickerOpen) lensDraw = drawSuggestionLenses(store.get());
    return render();
  }
  // WHY's own "Suggest a Lens" (docs/adr/0039 Phase 2, whyLensSuggestBlock,
  // workspace/index.js) — same picker mechanism as data-what-next above,
  // just weighted via gatherSceneContext instead of pure-random; separate
  // ephemeral state (whyLensPickerOpen/whyLensDraw) so the two pickers
  // never collide.
  if (hit('[data-why-lens-suggest]')) {
    whyLensPickerOpen = !whyLensPickerOpen;
    if (whyLensPickerOpen) whyLensDraw = drawSuggestionLenses(store.get(), { sceneContext: gatherSceneContext(store.get()) });
    return render();
  }
  const lensPick = hit('[data-lens-pick]');
  if (lensPick) {
    const lensId = lensPick.dataset.lensPick;
    lensPickerOpen = false;
    whyLensPickerOpen = false;
    // The Navigator's What Happens Next?: the suggestion goes to the
    // Encounter's notes rather than becoming a new scene.
    if (lensPick.closest('.nav-inspiration') && navigatorEncounter(store.get())) {
      appendToEncounterNotes(lensSuggestionText(store.get(), lensId, { genrePack: store.get().settings.genrePack }));
      render();
      return toast("What happens next — added to the Encounter's notes");
    }
    store.update((d) => suggestNextWithLens(d, lensId, { toJournal: false, genrePack: store.get().settings.genrePack }));
    return toast('Scene generated');
  }

  const shift = hit('[data-shift]');
  if (shift) {
    const genrePack = store.get().settings.genrePack;
    // From the Navigator, what the shift says goes to the Encounter's notes.
    const enc = shift.closest('.nav-inspiration') ? navigatorEncounter(store.get()) : null;
    if (enc) {
      store.update((d) => applyStoryShiftToNotes(d, shift.dataset.shift, enc.id, { genrePack }));
      return toast(`${shift.dataset.shift} — added to ${enc.name || 'the Encounter'}’s notes`);
    }
    store.update((d) => applyStoryShift(d, shift.dataset.shift, undefined, { genrePack }));
    return toast(shift.dataset.shift);
  }

  const shiftPrompt = hit('[data-shift-prompt]');
  if (shiftPrompt) {
    const name = shiftPrompt.dataset.shiftPrompt;
    openInlinePrompt('shift-prompt', {
      label: name, placeholder: SHIFT_PROMPT_PLACEHOLDERS[name] || `${name}…`,
      meta: { name }, anchorRect: shiftPrompt.getBoundingClientRect(),
    });
    return;
  }

  const roll = hit('[data-roll]');
  if (roll) {
    const path = roll.dataset.roll.split('>');
    // A roll made while a Navigator-panel 🔮/chip's routing is active goes to
    // the Scene Summary INSTEAD of the Journal; any other roll goes to the
    // Journal only.
    const routeToNavigator = oracleRoutingActive();
    const routeToField = oracleFieldRouteActive();
    (async () => {
      const forced = await resolveOracleDiceIndex(path);
      let text = ''; let resultText = '';
      // genrePack: store.get() (overlaid with the active Rules Profile's
      // own ruleset.genrePack) — real bug, see oracles.js's
      // currentTableEntries doc comment: the raw doc a store.update()
      // mutator receives never reflects a profile switch on its own.
      store.update((d) => {
        const r = rollOracle(d, path, { ...forced, genrePack: store.get().settings.genrePack, toJournal: !routeToNavigator && !routeToField });
        text = r.text;
        resultText = oracleResultText(r.roll);
        oracleResult = { key: path.join('>'), roll: r.roll, text: r.text, journalId: r.journalId, toSummary: routeToNavigator };
        return r.campaign;
      });
      oracleListScrollPending = true;
      oracleListTab = null;
      renderDrawerBody();
      if (deliverOracleResult(resultText, text)) return render();
      if (routeToNavigator) {
        addOracleRouteResult(text);
        const where = appendToEncounterNotes(text);
        if (where) oracleResult = { ...oracleResult, toSummary: false, toNotes: navigatorEncounter(store.get()).id };
        else { store.update((d) => addNote(d, text, 'Oracle')); }
        toast(`Added to ${where || 'the Journal (no Encounter in this scene)'}, and copied`);
        render();
      } else {
        toast(`${text.split('\n').slice(-1)[0]} (copied)`);
      }
    })();
    return;
  }

  // The compose box's ➜📖 submit: adds the note and clears the saved draft
  // (campaign.journalDraft) in one write.
  if (hit('[data-journal-add]')) {
    const ta = root.querySelector('[data-journal-input]');
    const v = ta && serializeMentionEditor(ta).trim();
    if (v) {
      store.update((d) => submitJournalDraft(d, v, 'Note'));
      toast('Note added');
    }
    return;
  }
  // Clear: empties the compose box and its saved draft, adding nothing.
  if (hit('[data-journal-clear]')) {
    const ta = root.querySelector('[data-journal-input]');
    if (ta) ta.innerHTML = '';
    store.update((d) => setJournalDraft(d, ''));
    return;
  }
  // Sessions, quick events and who came (design/WIKI-ROADMAP.md W4).
  const startSessionBtn = hit('[data-journal-start-session]');
  if (startSessionBtn) {
    return openInlinePrompt('journal-start-session', { label: `Session ${currentSessionNumber(store.get()) + 1}: in-world date (optional)`, placeholder: 'Day 12, 105-1105…', anchorRect: startSessionBtn.getBoundingClientRect() });
  }
  if (hit('[data-journal-event-add]')) return addQuickEvent();
  const attendeeBtn = hit('[data-journal-attendee]');
  if (attendeeBtn) {
    const [entryId, memberId] = attendeeBtn.dataset.journalAttendee.split('::');
    return store.update((d) => toggleSessionAttendee(d, entryId, memberId));
  }
  const del = hit('[data-journal-del]');
  if (del) { store.update((d) => deleteJournalEntry(d, del.dataset.journalDel)); return toast('Entry deleted. Undo is at the top of the Journal'); }
  if (hit('[data-journal-undo-delete]')) { store.update((d) => undoJournalDelete(d)); return toast('Entry restored'); }
  const editToggle = hit('[data-journal-edit-toggle]');
  if (editToggle) {
    const id = editToggle.dataset.journalEditToggle;
    if (journalEditOpen.has(id)) journalEditOpen.delete(id); else journalEditOpen.add(id);
    return renderDrawerBody();
  }

  if (hit('[data-recap-toggle]')) { recapOpen = !recapOpen; return renderDrawerBody(); }
  const relExpand = hit('[data-rel-expand]');
  if (relExpand) {
    const k = relExpand.dataset.relExpand;
    const next = new Set(expandedRelationships);
    if (next.has(k)) next.delete(k); else next.add(k);
    expandedRelationships = next;
    return renderDrawerBody();
  }
  const overviewToggle = hit('[data-overview-toggle]');
  if (overviewToggle) {
    const id = overviewToggle.dataset.overviewToggle;
    if (collapsedOverview.has(id)) collapsedOverview.delete(id); else collapsedOverview.add(id);
    return renderDrawerBody();
  }
  const entityTagsToggle = hit('[data-entity-tags-toggle]');
  if (entityTagsToggle) {
    const id = entityTagsToggle.dataset.entityTagsToggle;
    if (collapsedEntityTags.has(id)) collapsedEntityTags.delete(id); else collapsedEntityTags.add(id);
    return renderDrawerBody();
  }
  const typeFilterBtn = hit('[data-entity-type-filter]');
  if (typeFilterBtn) {
    entityTypeFilter = typeFilterBtn.dataset.entityTypeFilter;
    // A tag valid under the old type filter may not exist under the new
    // one — same precedent as switching drawers resetting docTagFilters.
    entityTagFilters = new Set();
    return renderDrawerBody();
  }
  const entityTagFilterBtn = hit('[data-entity-tag-filter]');
  if (entityTagFilterBtn) {
    const tag = entityTagFilterBtn.dataset.entityTagFilter;
    if (entityTagFilters.has(tag)) entityTagFilters.delete(tag); else entityTagFilters.add(tag);
    return renderDrawerBody();
  }
  if (hit('[data-entity-tag-list-toggle]')) { entityTagListOpen = !entityTagListOpen; return renderDrawerBody(); }
  const wikiTopic = hit('[data-wiki-topic-toggle]');
  if (wikiTopic) {
    const key = wikiTopic.dataset.wikiTopicToggle;
    if (wikiTopicsOpen.has(key)) wikiTopicsOpen.delete(key); else wikiTopicsOpen.add(key);
    return renderDrawerBody();
  }
  if (hit('[data-entity-generate-toggle]')) { entityGenerateOpen = !entityGenerateOpen; return render(); }
  if (hit('[data-tl-filters-toggle]')) { timelineFiltersOpen = !timelineFiltersOpen; return render(); }
  const navStep = hit('[data-nav-step-pick]');
  if (navStep) { const [slot, stepId] = navStep.dataset.navStepPick.split('::'); return askStepScene(slot, stepId, navStep); }
  // A Tale's new scene in a stage (tales.js): it takes an Encounter in no
  // scene, picked from the list, or a new one described here.
  const newTaleScene = hit('[data-tl-new-scene]');
  if (newTaleScene) {
    const [slot, turnId, stageId] = newTaleScene.dataset.tlNewScene.split('::');
    const orphans = encountersWithoutScene(store.get());
    const fields = [];
    if (orphans.length) fields.push({ key: 'enc', type: 'select', value: '', label: 'Encounter', options: [{ value: '', label: 'A new Encounter' }, ...orphans.map((e) => ({ value: e.id, label: `In no scene: ${e.name || 'Unnamed'}` }))] });
    fields.push({ key: 'value', label: 'Scene description (also the Encounter\'s, for a new one)', placeholder: 'What happens in this scene', value: '' });
    openInlinePrompt('tl-new-scene', { fields, meta: { slot, turnId, stageId }, anchorRect: newTaleScene.getBoundingClientRect() });
    return;
  }
  const encScene = hit('[data-tl-encounter-scene]');
  if (encScene) {
    store.update((d) => settleStoryRecord(d, encScene.dataset.tlEncounterScene, 'new-scene'));
    return toast('A scene of its own');
  }
  // A scene's ＋ shows its Add campaign turn step list; ✕ hides it.
  const addStepOpen = hit('[data-scene-add-step-open]');
  if (addStepOpen) { timelineAddStepFor = addStepOpen.dataset.sceneAddStepOpen || ''; return renderDrawerBody(); }
  // An NPC's Biography box: the pencil turns its labels into pickers.
  const bioEdit = hit('[data-entity-bio-edit]');
  if (bioEdit) { const id = bioEdit.dataset.entityBioEdit; if (entityBioEditing.has(id)) entityBioEditing.delete(id); else entityBioEditing.add(id); return renderDrawerBody(); }
  if (hit('[data-entity-filters-toggle]')) {
    entityFiltersOpen = !entityFiltersOpen;
    render();
    if (entityFiltersOpen) { const s = root.querySelector('[data-entity-search]'); if (s) s.focus(); }
    return;
  }

  // Gear/weapon/armor catalog picker (ADR 0012) — search/select a
  // pre-authored item; clicking one creates an Item entity with one `gear`
  // statblock group per system the catalog entry has stats for, pre-filled.
  const catalogAdd = hit('[data-catalog-add]');
  if (catalogAdd) {
    const id = catalogAdd.dataset.catalogAdd;
    catalogPickerOpen = false; catalogSearch = '';
    let name = '';
    store.update((d) => { const r = createItemFromCatalog(d, findCatalogItem(id)); name = r.id && getEntity(r.campaign, r.id) ? getEntity(r.campaign, r.id).name : ''; return r.campaign; });
    openDrawerTab('entity-detail');
    return toast(name ? `Added ${name}` : 'Item added');
  }
  if (hit('[data-catalog-picker-close]')) { catalogPickerOpen = false; catalogSearch = ''; return renderDrawerBody(); }
  if (hit('[data-recap-save]')) {
    store.update((d) => addNote(d, formatSessionRecap(buildSessionRecap(d)), 'Session Recap'));
    return toast('Recap saved to Journal');
  }

  // --- graph node → the peek popover (FACTION-ROADMAP U2); its Open button
  // opens the entity inspector as a node click used to. ---
  // A Graph legend entry: show only that type; the same one again shows all.
  const gType = hit('[data-graph-type]');
  if (gType) {
    const t = gType.dataset.graphType;
    graphTypes = graphTypes.length === 1 && graphTypes[0] === t ? [] : [t];
    if (graphTypes.length) graphView = { scale: 1, x: 0, y: 0 }; else startGraphOnScene();
    return renderDrawerBody();
  }
  const gNode = hit('[data-graph-node]');
  if (gNode) { graphSelectedId = gNode.dataset.graphNode; if (peekEntityId !== gNode.dataset.graphNode) peekConfirm = ''; peekFromId = ''; peekEntityId = gNode.dataset.graphNode; peekPinned = false; return renderEntityPeek(); }

  // --- graph zoom buttons (wheel-zoom/drag-pan are onWheel/onGraphMouse* below,
  // both bypass a full render for smoothness — these buttons are the discrete,
  // low-frequency counterpart, so a plain updateGraphViewBox() call is enough). ---
  // The Graph's lens (F7, U6): everything, or factions with faces and turf;
  // and the health check's fix-it buttons.
  const gLens = hit('[data-graph-lens]');
  if (gLens) { graphLens = gLens.dataset.graphLens === 'factions' ? 'factions' : 'all'; if (graphLens === 'all') startGraphOnScene(); else graphView = { scale: 1, x: 0, y: 0 }; return renderDrawerBody(); }
  const gFix = hit('[data-graph-fix]');
  if (gFix) {
    const [action, id] = gFix.dataset.graphFix.split('::');
    factionsDetailId = ''; factionsWebPair = '';
    if (action === 'faces' || action === 'objective') { factionsDetailId = id; factionsTab = 'factions'; factionsOpenSections = new Set([...factionsOpenSections, action === 'faces' ? 'faces' : 'objectives']); }
    else if (action === 'territory') factionsTab = 'territory';
    else if (action === 'web') factionsTab = 'web';
    else if (action === 'open') { factionsDetailId = id; factionsTab = 'factions'; }
    return openFactionsPanel('');
  }
  const gZoom = hit('[data-graph-zoom]');
  if (gZoom) {
    const action = gZoom.dataset.graphZoom;
    if (action === 'reset') {
      if (graphLens === 'all') { startGraphOnScene(); return renderDrawerBody(); }
      graphView = { scale: 1, x: 0, y: 0 };
    } else {
      const scale = Math.min(6, Math.max(0.5, graphView.scale * (action === 'in' ? 1.3 : 1 / 1.3)));
      const curW = GRAPH_W / graphView.scale, curH = GRAPH_H / graphView.scale;
      const cx = graphView.x + curW / 2, cy = graphView.y + curH / 2;
      const newW = GRAPH_W / scale, newH = GRAPH_H / scale;
      graphView = { scale, x: cx - newW / 2, y: cy - newH / 2 };
    }
    updateGraphViewBox();
    return;
  }

  // --- Planetfall Grid Battlemap (Phase 11, docs/adr/0023) ------------------
  // Checked BEFORE data-open-entity below: a placed token icon carries
  // data-open-entity on its OUTER div (so a plain click opens that entity,
  // same convention as everywhere else), but its ✕ remove badge is a
  // DESCENDANT of that same div — without checking the more specific
  // ✕/edit targets first, closest('[data-open-entity]') would match the
  // ancestor and open the entity instead of removing the icon.
  const bmIconRemove = hit('[data-battlemap-icon-remove]');
  if (bmIconRemove) {
    const [mapId, iconId] = bmIconRemove.dataset.battlemapIconRemove.split('::');
    return store.update((d) => removeBattlemapIcon(d, mapId, iconId));
  }
  const bmIconEdit = hit('[data-battlemap-icon-edit]');
  if (bmIconEdit) {
    const [mapId, iconId] = bmIconEdit.dataset.battlemapIconEdit.split('::');
    const map = getBattlemap(store.get(), mapId);
    const icon = map && map.icons.find((i) => i.id === iconId);
    if (!icon) return;
    openInlinePrompt('battlemap-icon-note', {
      label: 'Note (shown as a hover tooltip)', placeholder: 'What does the party see here?', value: icon.note || '',
      meta: { mapId, iconId }, anchorRect: bmIconEdit.getBoundingClientRect(),
    });
    return;
  }
  const bmPalettePick = hit('[data-battlemap-palette-pick]');
  if (bmPalettePick) {
    const key = bmPalettePick.dataset.battlemapPalettePick;
    battlemapPlacingIcon = battlemapPlacingIcon === key ? null : key;
    return renderDrawerBody();
  }
  // The canvas itself — only acts if an icon is currently armed from the
  // palette (battlemapPlacingIcon); a plain click with nothing armed does
  // nothing (dragging a Cast entity or an existing icon onto it is the
  // separate native-DnD path, onDrop, not this click handler). Checked
  // after the icon-specific handlers above for the same reason — a click
  // on an existing icon INSIDE the canvas must not also register as
  // "place a new one here."
  const bmCanvas = hit('[data-battlemap-canvas]');
  if (bmCanvas && battlemapPlacingIcon) {
    const mapId = bmCanvas.dataset.battlemapCanvas;
    const rect = battlemapWorldRect(bmCanvas);
    const { x, y } = screenToWorldFraction(rect, battlemapCamera, ev.clientX, ev.clientY);
    const key = battlemapPlacingIcon;
    battlemapPlacingIcon = null;
    return store.update((d) => addBattlemapIcon(d, mapId, { kind: 'annotation', iconKey: key, x, y }));
  }
  const bmSelect = hit('[data-battlemap-select]');
  if (bmSelect) { battlemapCamera = { scale: 1, x: 0, y: 0 }; return store.update((d) => setActiveBattlemap(d, bmSelect.dataset.battlemapSelect)); }
  const bmCameraReset = hit('[data-battlemap-camera-reset]');
  if (bmCameraReset) { battlemapCamera = { scale: 1, x: 0, y: 0 }; updateBattlemapWorldTransform(); return; }
  // "From Gallery" background picker (direct request, 2026-12-07).
  const entGalleryToggle = hit('[data-entity-gallery-pick-toggle]');
  if (entGalleryToggle) {
    const id = entGalleryToggle.dataset.entityGalleryPickToggle;
    if (entityGalleryPick === id) entityGalleryPick = null;
    else { entityGalleryPick = id; entityGallerySearch = ''; entityGalleryTags = new Set(); }
    renderDrawerBody();
    if (entityGalleryPick) restoreFocus('[data-entity-gallery-search]');
    return;
  }
  if (hit('[data-entity-gallery-pick-close]')) { entityGalleryPick = null; return renderDrawerBody(); }
  const entGalleryTag = hit('[data-entity-gallery-tag]');
  if (entGalleryTag) {
    const tag = entGalleryTag.dataset.entityGalleryTag;
    entityGalleryTags = new Set(entityGalleryTags);
    if (entityGalleryTags.has(tag)) entityGalleryTags.delete(tag); else entityGalleryTags.add(tag);
    return renderDrawerBody();
  }
  const entGalleryPick = hit('[data-entity-gallery-pick]');
  if (entGalleryPick) {
    const [entityId, imageId] = entGalleryPick.dataset.entityGalleryPick.split('::');
    entityGalleryPick = null;
    store.update((d) => setEntityThumbnail(d, entityId, imageId));
    return toast('Thumbnail set from the Gallery');
  }
  if (hit('[data-battlemap-gallery-pick-toggle]')) {
    battlemapGalleryPickOpen = !battlemapGalleryPickOpen;
    renderDrawerBody();
    if (battlemapGalleryPickOpen) restoreFocus('[data-battlemap-gallery-search]');
    return;
  }
  if (hit('[data-battlemap-gallery-pick-close]')) { battlemapGalleryPickOpen = false; return renderDrawerBody(); }
  const bmGalleryTag = hit('[data-battlemap-gallery-tag]');
  if (bmGalleryTag) {
    const tag = bmGalleryTag.dataset.battlemapGalleryTag;
    battlemapGalleryTags = new Set(battlemapGalleryTags);
    if (battlemapGalleryTags.has(tag)) battlemapGalleryTags.delete(tag); else battlemapGalleryTags.add(tag);
    return renderDrawerBody();
  }
  const bmGalleryPick = hit('[data-battlemap-gallery-pick]');
  if (bmGalleryPick) {
    const [mapId, imageId] = bmGalleryPick.dataset.battlemapGalleryPick.split('::');
    battlemapGalleryPickOpen = false;
    store.update((d) => setBattlemapBackground(d, mapId, imageId));
    return toast('Background set');
  }
  const bmBgClear = hit('[data-battlemap-bg-clear]');
  if (bmBgClear) return store.update((d) => setBattlemapBackground(d, bmBgClear.dataset.battlemapBgClear, null));
  const bmCameraZoom = hit('[data-battlemap-camera-zoom]');
  if (bmCameraZoom) {
    const world = root.querySelector('.battlemap-world');
    const viewport = world && world.closest('.battlemap-viewport');
    if (viewport) {
      const rect = viewport.getBoundingClientRect();
      zoomBattlemapCamera(rect.width / 2, rect.height / 2, bmCameraZoom.dataset.battlemapCameraZoom === 'in' ? 1.3 : 1 / 1.3);
    }
    return;
  }
  const bmAdd = hit('[data-battlemap-add]');
  if (bmAdd) {
    openInlinePrompt('battlemap-add', { label: 'Map name', placeholder: 'e.g. Docking Bay 3', anchorRect: bmAdd.getBoundingClientRect() });
    return;
  }
  const bmRemove = hit('[data-battlemap-remove]');
  if (bmRemove) {
    if (window.confirm('Delete this map? This cannot be undone.')) store.update((d) => removeBattlemap(d, bmRemove.dataset.battlemapRemove));
    return;
  }

  // --- Hexcrawl — mirrors the Battlemap block just above closely ----------
  // Checked most-specific-first, same "a descendant control's own handler
  // must run before an ancestor's more general one" ordering the Battlemap
  // icon-remove/open-entity pairing already established.
  const hexDetailThreatClear = hit('[data-hex-detail-threat-clear]');
  if (hexDetailThreatClear) {
    const [mapId, q, r, i] = hexDetailThreatClear.dataset.hexDetailThreatClear.split('::');
    const qn = Number(q); const rn = Number(r); const vi = Number(i);
    // Clearing the encounter also clears any Conflict linked to that same
    // slot — an empty corner has nothing left to link to.
    return store.update((d) => clearHexVertexConflict(clearHexThreat(d, mapId, qn, rn, vi), mapId, qn, rn, vi));
  }
  const hexDetailLocationClear = hit('[data-hex-detail-location-clear]');
  if (hexDetailLocationClear) {
    const [mapId, q, r] = hexDetailLocationClear.dataset.hexDetailLocationClear.split('::');
    return store.update((d) => clearHexLocation(d, mapId, Number(q), Number(r)));
  }
  const hexDetailLakeAdd = hit('[data-hex-detail-lake-add]');
  if (hexDetailLakeAdd) {
    const [mapId, q, r] = hexDetailLakeAdd.dataset.hexDetailLakeAdd.split('::');
    return store.update((d) => setHexLake(d, mapId, Number(q), Number(r), true));
  }
  const hexDetailLakeClear = hit('[data-hex-detail-lake-clear]');
  if (hexDetailLakeClear) {
    const [mapId, q, r] = hexDetailLakeClear.dataset.hexDetailLakeClear.split('::');
    if (!window.confirm('Remove this lake? Any river segments already connected to it stay on their hexes, but stop showing a lake endpoint until one exists here again.')) return;
    return store.update((d) => setHexLake(d, mapId, Number(q), Number(r), false));
  }
  const hexDetailRiversClear = hit('[data-hex-detail-rivers-clear]');
  if (hexDetailRiversClear) {
    const [mapId, q, r] = hexDetailRiversClear.dataset.hexDetailRiversClear.split('::');
    if (!window.confirm('Clear every river segment on this hex? This cannot be undone.')) return;
    return store.update((d) => clearHexRivers(d, mapId, Number(q), Number(r)));
  }
  const hexDetailRoadsClear = hit('[data-hex-detail-roads-clear]');
  if (hexDetailRoadsClear) {
    const [mapId, q, r] = hexDetailRoadsClear.dataset.hexDetailRoadsClear.split('::');
    if (!window.confirm('Clear every road segment on this hex? This cannot be undone.')) return;
    return store.update((d) => clearHexRoads(d, mapId, Number(q), Number(r)));
  }
  const hexDetailLocationPick = hit('[data-hex-detail-location-pick]');
  if (hexDetailLocationPick) {
    const [mapId, q, r] = hexDetailLocationPick.dataset.hexDetailLocationPick.split('::');
    entityPicker = { entityType: 'hexcrawl-location', mode: 'hexcrawl-location', scope: { mapId, q: Number(q), r: Number(r) }, query: '' };
    showEntityPicker();
    return;
  }
  if (hit('[data-hex-detail-close]')) { hexcrawlSelectedHex = null; return renderDrawerBody(); }

  // A real drag-pan gesture (onGraphMouseUp) suppresses the ONE click that
  // would otherwise follow it, so panning the map never ALSO places/
  // selects/removes whatever the cursor happened to end up over. Scoped
  // to just the viewport's own interactive targets (below) — Hex Detail
  // panel buttons and the map switcher above are never where a pan
  // starts, so they're never affected either way.
  if (hexcrawlSuppressNextClick && ev.target.closest('.hexcrawl-viewport')) {
    hexcrawlSuppressNextClick = false;
    return;
  }
  hexcrawlSuppressNextClick = false;
  if (dcTileSuppressClick && ev.target.closest('.dc-detail-viewport-fit')) { dcTileSuppressClick = false; return; }
  dcTileSuppressClick = false;

  // Direct follow-up request: "remove a lake by prompting to remove after a
  // double click on the lake" — manually tracked (see hexcrawlLastClickKey's
  // own doc comment for why a native 'dblclick' event doesn't reliably fire
  // here). Checked, and intercepts, BEFORE the normal single-click handling
  // for a hex's body/center below — otherwise the first of the two clicks
  // would already have opened Hex Detail (or navigated to the Entity
  // Editor, for a Location-linked center) before this ever got a chance to
  // recognize the second click as completing a double-click. A hex with no
  // lake, or two clicks too far apart/on different hexes, falls through to
  // ordinary single-click handling exactly as before.
  const hexDblTarget = ev.target.closest('[data-hex-select], [data-hex-center]');
  if (hexDblTarget) {
    const raw = hexDblTarget.dataset.hexSelect || hexDblTarget.dataset.hexCenter;
    const now = Date.now();
    const isDoubleClick = raw === hexcrawlLastClickKey && (now - hexcrawlLastClickAt) < 500;
    hexcrawlLastClickKey = isDoubleClick ? null : raw;
    hexcrawlLastClickAt = now;
    if (isDoubleClick) {
      const [mapId, q, r] = raw.split('::');
      const qn = Number(q); const rn = Number(r);
      const hex = getHex(store.get(), mapId, qn, rn);
      if (hex.lake && window.confirm('Remove this lake? Any river segments already connected to it stay on their hexes, but stop showing a lake endpoint until one exists here again.')) {
        store.update((d) => setHexLake(d, mapId, qn, rn, false));
      }
      return;
    }
  }

  // Direct follow-up request: "when the river icon is selected, any river
  // lines already placed should be selectable and clicking a line should
  // prompt to remove it." Checked before data-hex-edge/data-hex-select
  // below — the hit-path only exists in the DOM at all while the River
  // tool is armed (hexcrawlGrid's own riverToolArmed check), so this can
  // fire unconditionally without re-checking hexcrawlPlacingIcon here.
  const hexRiverEl = hit('[data-hex-river]');
  if (hexRiverEl) {
    const [mapId, q, r, index] = hexRiverEl.dataset.hexRiver.split('::');
    if (!window.confirm('Remove this river segment?')) return;
    return store.update((d) => removeHexRiverSegment(d, mapId, Number(q), Number(r), Number(index)));
  }
  // Same gesture, Road's own tool — direct follow-up request: "duplicates
  // the river functionality." Only exists in the DOM while the Road tool
  // is armed (hexcrawlGrid's own roadToolArmed check).
  const hexRoadEl = hit('[data-hex-road]');
  if (hexRoadEl) {
    const [mapId, q, r, index] = hexRoadEl.dataset.hexRoad.split('::');
    if (!window.confirm('Remove this road segment?')) return;
    return store.update((d) => removeHexRoadSegment(d, mapId, Number(q), Number(r), Number(index)));
  }

  // A hex's 6 corners are no longer a manual PLACEMENT target (direct
  // follow-up request: "change the hex corner functionality such that
  // they are not selectable... The user adds encounters by clicking the
  // encounter icon and then the hex, not the corner it would be placed" —
  // see data-hex-center/data-hex-select's own Encounter branches below for
  // the actual placement flow). An empty corner is a pure no-op regardless
  // of what's armed. Removal reuses the exact same arm-then-click-the-
  // existing-thing-to-remove-it gesture River already established just
  // above (window.confirm, same wording style): with the Locations/corner
  // tool armed, clicking an already-filled corner prompts to clear it
  // instead of opening it — the Hex Detail panel's own "✕ Clear" per row
  // still works too, this is just a second, faster path straight from the
  // map.
  //
  // An unlinked corner opens the entity picker (renderEntityPickerOverlay):
  // "Create New Conflict" or pick one. A linked corner opens its Encounter;
  // Hex Detail's pencil (data-hex-vertex-pick) opens the picker for it, to
  // change the link ("Remove link") or pick another, which replaces it.
  // 2026-12-04 direct request: a corner with an encounter opens it; the
  // picker (to change or remove the link) is the pencil in Hex Detail.
  const hexVertexEl = hit('[data-hex-vertex], [data-hex-vertex-pick]');
  if (hexVertexEl) {
    const picking = !!hexVertexEl.dataset.hexVertexPick;
    const [mapId, q, r, i] = (hexVertexEl.dataset.hexVertex || hexVertexEl.dataset.hexVertexPick).split('::');
    const qn = Number(q); const rn = Number(r); const vi = Number(i);
    const hex = getHex(store.get(), mapId, qn, rn);
    // An empty corner, clicked with the Encounter tool armed, is the corner
    // the encounter goes in.
    if (!hex.threats[vi]) {
      const tool = hexcrawlPlacingIcon;
      if (!picking && tool && tool.layer === 'threat' && !isHexPlaceKey(tool.key)) return placeArmedEncounter(mapId, qn, rn, null, vi);
      return;
    }
    // A placed encounter icon always opens its Encounter, even while the
    // Encounter icon is armed for placing (direct request, 2026-12-25: it
    // used to ask to delete the link). One with no record, or a link to a
    // deleted one, opens the picker below: create a record or remove the
    // link. Hex Detail's pencil still changes or removes it.
    // A dungeon corner opens the dungeon's map.
    const placeId = !picking && hex.vertexPlaces ? hex.vertexPlaces[vi] : null;
    const placeDungeon = placeId ? hexDungeons(store.get(), mapId, qn, rn).find((d) => d.corner === vi) : null;
    if (placeDungeon) return openMapKey(`map:dungeoncrawl:${placeDungeon.mapId}`);
    // A corner's Location (one picked from the Locations menu), else its
    // Encounter, opens; with neither, the picker for its kind.
    const linkedId = (placeId && getEntity(store.get(), placeId) ? placeId : null) || hex.vertexConflicts[vi];
    if (!picking && linkedId && getEntity(store.get(), linkedId)) {
      openDrawerTab('entity-detail');
      return store.update((d) => setActiveEntity(d, linkedId));
    }
    openCornerPicker(mapId, qn, rn, vi);
    return;
  }
  // A hex's 6 edges (direct follow-up request, river feature; LATER direct
  // follow-up request: "a road overlay that duplicates the river
  // functionality") — only ever meaningful while the River or Road tool is
  // armed; see placeRiverEdgeClick/placeRoadEdgeClick's own doc comments
  // for the full two-click-plus-auto-continue flow each shares.
  const hexEdgeEl = hit('[data-hex-edge]');
  if (hexEdgeEl) {
    if (!hexcrawlPlacingIcon || (hexcrawlPlacingIcon.layer !== 'river' && hexcrawlPlacingIcon.layer !== 'road')) return;
    const [mapId, q1, r1, e1, q2, r2, e2] = hexEdgeEl.dataset.hexEdge.split('::');
    const candidates = [{ q: Number(q1), r: Number(r1), edge: Number(e1) }, { q: Number(q2), r: Number(r2), edge: Number(e2) }];
    return hexcrawlPlacingIcon.layer === 'road' ? placeRoadEdgeClick(mapId, candidates) : placeRiverEdgeClick(mapId, candidates);
  }
  // A hex's own center: an armed Geography or Lake icon still paints/places
  // via a click here (center is just another point inside the cell while
  // painting a whole hex); otherwise — and ALWAYS regardless of an armed
  // Locations/Encounter corner icon, direct follow-up report: "clicking
  // the location icon should open the existing selection in the entity
  // editor or offer to select or create a new location. However it
  // currently adds another Encounter entry in the hex" — it opens the
  // linked Location entity or, if none is linked yet, the entity picker
  // scoped to Locations. The center is the one dedicated, always-on
  // control for a hex's single Location; an armed corner icon (which
  // stays armed across many hexes, same as Geography, so a GM can place
  // several without re-arming) places at the next open CORNER via a click
  // anywhere else on the hex (data-hex-select, below) — never here.
  const hexCenterEl = hit('[data-hex-center]');
  if (hexCenterEl) {
    const [mapId, q, r] = hexCenterEl.dataset.hexCenter.split('::');
    const qn = Number(q); const rn = Number(r);
    const armed = applyArmedHexTool(mapId, qn, rn, { onCentre: true });
    if (armed !== NOT_ARMED) return armed;
    const hex = getHex(store.get(), mapId, qn, rn);
    if (hex.locationEntityId) {
      openDrawerTab('entity-detail');
      return store.update((d) => setActiveEntity(d, hex.locationEntityId));
    }
    entityPicker = { entityType: 'hexcrawl-location', mode: 'hexcrawl-location', scope: { mapId, q: qn, r: rn }, query: '' };
    showEntityPicker();
    return;
  }
  // The hex cell itself (checked after the more specific center/vertex
  // targets above) — an armed Geography icon paints it, an armed Encounter
  // icon opens the picker for the corner nearest the click; otherwise a plain click
  // opens/updates the Hex Detail panel below the canvas.
  const hexSelectEl = hit('[data-hex-select]');
  if (hexSelectEl) {
    const [mapId, q, r] = hexSelectEl.dataset.hexSelect.split('::');
    const qn = Number(q); const rn = Number(r);
    const armed = applyArmedHexTool(mapId, qn, rn, { onCentre: false, point: { x: ev.clientX, y: ev.clientY } });
    if (armed !== NOT_ARMED) return armed;
    hexcrawlSelectedHex = { q: qn, r: rn };
    renderDrawerBody();
    revealHexDetailPanel();
    return;
  }
  const hexSelect = hit('[data-hexcrawl-select]');
  if (hexSelect) {
    hexcrawlCamera = { scale: 1, x: 0, y: 0 }; hexcrawlSelectedHex = null; hexcrawlPlacingIcon = null; hexcrawlRiverStart = null; hexcrawlRoadStart = null;
    return store.update((d) => setActiveHexMap(d, hexSelect.dataset.hexcrawlSelect));
  }
  // Random (direct request, 2026-12-28): the armed tool goes on a random hex
  // in view that suits it (randomHexFor), exactly as a click there would.
  const hexRandom = hit('[data-hexcrawl-random]');
  if (hexRandom) {
    const mapId = hexRandom.dataset.hexcrawlRandom;
    const tool = hexcrawlPlacingIcon;
    if (!tool) return toast('Pick something to place first');
    const spot = randomHexFor(store.get(), mapId, tool, hexCellsInView(hexRandom));
    if (!spot) return toast(['river', 'road'].includes(tool.layer) ? 'Rivers and roads are drawn by hand' : 'No hex in view suits it');
    hexcrawlSelectedHex = { q: spot.q, r: spot.r };
    const done = applyArmedHexTool(mapId, spot.q, spot.r, { onCentre: false, point: null });
    if (done === NOT_ARMED) return;
    return done;
  }
  const hexCameraReset = hit('[data-hexcrawl-camera-reset]');
  if (hexCameraReset) { hexcrawlCamera = { scale: 1, x: 0, y: 0 }; updateHexcrawlWorldTransform(); scheduleHexcrawlRangeCheck(); return; }
  const hexCameraZoom = hit('[data-hexcrawl-camera-zoom]');
  if (hexCameraZoom) {
    const viewport = hexCameraZoom.closest('.hexcrawl-panel, .mc-drawer, .workspace-card, aside')?.querySelector('.hexcrawl-viewport') || visibleHexcrawlViewport();
    if (viewport) {
      const rect = viewport.getBoundingClientRect();
      zoomHexcrawlCamera(rect.width / 2, rect.height / 2, hexCameraZoom.dataset.hexcrawlCameraZoom === 'in' ? 1.3 : 1 / 1.3);
      scheduleHexcrawlRangeCheck();
    }
    return;
  }
  const hexAdd = hit('[data-hexcrawl-add]');
  if (hexAdd) return openHexMapPrompt(hexAdd.getBoundingClientRect(), null);
  // Direct follow-up request: "Make the hexcrawl map title field readonly
  // with an edit pencil icon to switch to edit mode" — same read-only-
  // text-plus-pencil-opens-openInlinePrompt convention Campaign/Profile
  // renames already use (data-campaign-rename/data-profile-rename above),
  // replacing the old always-editable <input data-hexcrawl-rename>.
  const hexRenameOpen = hit('[data-hexcrawl-rename-open]');
  if (hexRenameOpen) {
    const id = hexRenameOpen.dataset.hexcrawlRenameOpen;
    const current = getHexMap(store.get(), id);
    return openInlinePrompt('hexcrawl-rename', { label: 'Map name', value: current ? current.name : '', meta: { id }, anchorRect: hexRenameOpen.getBoundingClientRect() });
  }
  const hexRemove = hit('[data-hexcrawl-remove]');
  if (hexRemove) {
    if (window.confirm('Delete this hex map? This cannot be undone.')) store.update((d) => deleteHexMap(d, hexRemove.dataset.hexcrawlRemove));
    return;
  }
  // Direct follow-up request: "Create a new selectable button '+ Encounter'
  // that can be toggled that will add new conflict entities to the hex up
  // to the maximum" — arms the same 'threat' layer the Locations dropdown
  // itself uses, with the catalog's own generic 'unknown' key, so a click
  // anywhere on a hex places it via the exact same placeArmedEncounter path
  // (next open corner, 6-max toast, auto-opens the Conflict picker). A
  // second click while already armed with this exact key un-arms it —
  // same toggle semantics as re-picking "Select" in the dropdown.
  const mapMaximizeBtn = hit('[data-map-maximize]');
  if (mapMaximizeBtn) return toggleMapMaximize(mapMaximizeBtn.dataset.mapMaximize);
  const mapSpanBtn = hit('[data-map-span-step]');
  if (mapSpanBtn) {
    const [id, step] = mapSpanBtn.dataset.mapSpanStep.split('::');
    if (MAXIMIZABLE_MAPS.includes(id)) mapSpans[id] = Math.min(3, Math.max(1, mapSpan(id) + Number(step)));
    return render();
  }
  const hexMenuToggle = hit('[data-hexcrawl-menu-toggle]');
  if (hexMenuToggle) {
    const kind = hexMenuToggle.dataset.hexcrawlMenuToggle;
    hexcrawlPaletteMenu = hexcrawlPaletteMenu === kind ? null : kind;
    return renderDrawerBody();
  }
  const hexPick = hit('[data-hexcrawl-pick]');
  if (hexPick) {
    const [kind, key] = hexPick.dataset.hexcrawlPick.split('::');
    hexcrawlPaletteMenu = null;
    if (!key) hexcrawlPlacingIcon = null;
    else if (kind === 'overlay') hexcrawlPlacingIcon = { layer: key };
    else hexcrawlPlacingIcon = { layer: kind, key };
    if (kind !== 'geography') { hexcrawlRiverStart = null; hexcrawlRoadStart = null; }
    return renderDrawerBody();
  }
  if (hit('[data-hexcrawl-arm-quick-encounter]')) {
    hexcrawlPlacingIcon = (hexcrawlPlacingIcon && hexcrawlPlacingIcon.layer === 'threat' && hexcrawlPlacingIcon.key === 'unknown')
      ? null : { layer: 'threat', key: 'unknown' };
    hexcrawlRiverStart = null; hexcrawlRoadStart = null;
    return renderDrawerBody();
  }

  // --- Dungeon Crawl -------------------------------------------------------
  // Direct follow-up request: "Replace the chips showing the maps with a
  // dropdown" — the map switch itself now lives in the onChange dispatcher
  // below (data-dungeoncrawl-select is a <select> now, not chip buttons).
  const dcAdd = hit('[data-dungeoncrawl-add]');
  if (dcAdd) {
    // Direct follow-up request: "The DC tile format should only be
    // selectable once when creating the map, after which it is hidden" —
    // Pack joins Map Name as a second field right here (the ONLY place a
    // GM ever picks it now; the toolbar's old always-editable Pack
    // <select> is gone).
    openInlinePrompt('dungeoncrawl-add', {
      anchorRect: dcAdd.getBoundingClientRect(),
      fields: dungeonMapPromptFields(),
    });
    return;
  }
  const dcRenameOpen = hit('[data-dungeoncrawl-rename-open]');
  if (dcRenameOpen) {
    const id = dcRenameOpen.dataset.dungeoncrawlRenameOpen;
    const current = getDungeonMap(store.get(), id);
    return openInlinePrompt('dungeoncrawl-rename', { label: current && current.locationEntityId && !(current.floorIndex || 0) ? 'Dungeon name (its Location)' : 'Map name', value: current ? ((current.floorIndex || 0) ? current.name : dungeonMapName(store.get(), current)) : '', meta: { id }, anchorRect: dcRenameOpen.getBoundingClientRect() });
  }
  const dcRemove = hit('[data-dungeoncrawl-remove]');
  if (dcRemove) {
    if (window.confirm('Delete this Dungeon Crawl map? This cannot be undone.')) {
      dungeonCrawlPending = null; dungeonCrawlSelected = null; dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set(); dungeonCrawlArmedDressing = '';
      store.update((d) => deleteDungeonMap(d, dcRemove.dataset.dungeoncrawlRemove));
    }
    return;
  }
  // Direct follow-up request: "link map records to a location using the
  // look up feature with create a location if needed" — opens the SAME
  // entityPicker overlay every other "lookup, or create a new one" flow in
  // this app uses (mirrors Hexcrawl's own hex-center Location link almost
  // exactly), scoped to this one map rather than a specific hex/vertex.
  // Picking an existing Location calls commitEntityPickerPick's own
  // 'dungeoncrawl-location' branch below; "Create New Location" uses the
  // generic data-entity-picker-create mechanism (ENTITY_PICKER_CREATE_TYPE)
  // since a blank Location needs no bespoke creation step the way e.g. a
  // Lifeform's stat roll does — the SAME commit branch runs either way, so
  // a freshly-created Location is linked to this map in the same action
  // that created it, satisfying the follow-up's own "when creating the
  // location, also... link the two."
  const dcLocationLink = hit('[data-dungeoncrawl-location-link]');
  if (dcLocationLink) {
    const mapId = dcLocationLink.dataset.dungeoncrawlLocationLink;
    entityPicker = { entityType: 'dungeoncrawl-location', mode: 'dungeoncrawl-location', scope: { mapId }, query: '' };
    showEntityPicker();
    return;
  }
  const dcLocationUnlink = hit('[data-dungeoncrawl-location-unlink]');
  if (dcLocationUnlink) {
    return store.update((d) => clearDungeonMapLocation(d, dcLocationUnlink.dataset.dungeoncrawlLocationUnlink));
  }
  // Direct follow-up request: "allow multiple map grids as different
  // floors... create on the fly when selecting yes when promoted after
  // clicking on a tile that has a down staircase" — the actual "prompted"
  // confirm lives here (Tile Detail panel's own button, drawers/index.js),
  // not hijacking the plain select-click gesture every other Tile already
  // uses, so re-opening an already-explored Stairs Down Tile's detail
  // panel never repeats this prompt. createDungeonFloorBelowStairs is
  // idempotent — a repeat click (or a second GM session reopening this
  // same map) just re-navigates to the SAME floor rather than spawning a
  // duplicate one.
  const dcCreateFloor = hit('[data-dungeoncrawl-create-floor]');
  if (dcCreateFloor) {
    const [mapId, x, y] = dcCreateFloor.dataset.dungeoncrawlCreateFloor.split(',');
    if (!window.confirm('This Tile has a staircase down. Create a new floor below and link it here?')) return;
    let newFloorId = null;
    store.update((d) => {
      const r = createDungeonFloorBelowStairs(d, mapId, Number(x), Number(y));
      newFloorId = r.id;
      // A floor with its own wiki page gives the new floor one too, linked
      // to it by the stairs (design/WIKI-ROADMAP.md W3).
      const parent = getDungeonMap(r.campaign, mapId);
      if (r.id && parent && parent.levelEntityId) return makeDungeonFloorPage(r.campaign, r.id).campaign;
      return r.campaign;
    });
    if (newFloorId) {
      dungeonCrawlSelected = null; dungeonCrawlDetailZoom = 1;
      store.update((d) => setActiveDungeonMap(d, newFloorId));
    }
    return;
  }
  const dcGotoFloor = hit('[data-dungeoncrawl-goto-floor]');
  if (dcGotoFloor) {
    dungeonCrawlSelected = null; dungeonCrawlDetailZoom = 1;
    return store.update((d) => setActiveDungeonMap(d, dcGotoFloor.dataset.dungeoncrawlGotoFloor));
  }
  // Direct follow-up request: "From the entity record, you should see the
  // map name listed as a link and clicking the link should navigate to
  // the map" — the entity-side half of Link Location (drawers/index.js's
  // dungeonCrawlLinksSection, entityDetail); unlike dcGotoFloor above,
  // this can be clicked from somewhere the Dungeon Crawl drawer isn't
  // even open yet (e.g. Cast), so it opens the tab too.
  const dcOpenMap = hit('[data-open-dungeoncrawl-map]');
  if (dcOpenMap) {
    const mapId = dcOpenMap.dataset.openDungeoncrawlMap;
    dungeonCrawlPending = null; dungeonCrawlSelected = null; dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set(); dungeonCrawlDetailZoom = 1; dungeonCrawlArmedDressing = ''; dungeonCrawlConvertEntrance = false;
    openDrawerTab('dungeoncrawl');
    return store.update((d) => setActiveDungeonMap(d, mapId));
  }
  const dcPackMergeToggle = hit('[data-dungeoncrawl-merge-toggle]');
  if (dcPackMergeToggle) {
    dungeonCrawlMergeMode = !dungeonCrawlMergeMode;
    dungeonCrawlMergeSelection = new Set();
    dungeonCrawlPending = null; dungeonCrawlSelected = null; dungeonCrawlArmedDressing = '';
    return renderDrawerBody();
  }
  const dcMergeCancel = hit('[data-dungeoncrawl-merge-cancel]');
  if (dcMergeCancel) {
    dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set();
    return renderDrawerBody();
  }
  // Direct follow-up request: "typical dungeon map graphics for doors,
  // secret doors, porcullis, stairs up or down, pillars, tree trunks,
  // chests, campfires, etc. Those should be available through a dropdown
  // that activates it and can be placed on the tile" — removing an
  // already-placed dressing icon is checked here, BEFORE the general
  // placement targets below (data-dungeoncrawl-cell / data-dungeoncrawl-
  // detail-place), since it's a more specific nested target within them.
  // Direct follow-up request: "Removing a Dressing icon... must require a
  // double click and confirm prompt" — a single accidental click (easy to
  // land, since these are small glyphs packed onto a 12x12 grid) used to
  // remove one outright with zero recovery. Same manual click-timing
  // double-click detection the Tile reactivate/empty-cell-placement
  // gestures already use elsewhere in this file (a "dress:" prefix on the
  // tracking key keeps it from ever colliding with THOSE cells' own
  // "mapId,x,y" raw keys, which this dressing id's own comma-joined
  // string could otherwise coincidentally match) — the actual removal
  // still only happens if the GM then confirms.
  const dcDressingRemove = hit('[data-dungeoncrawl-dressing-remove]');
  if (dcDressingRemove) {
    const raw = 'dress:' + dcDressingRemove.dataset.dungeoncrawlDressingRemove;
    const now = Date.now();
    const isDoubleClick = raw === dungeonCrawlLastClickKey && (now - dungeonCrawlLastClickAt) < 500;
    dungeonCrawlLastClickKey = isDoubleClick ? null : raw;
    dungeonCrawlLastClickAt = now;
    if (!isDoubleClick) return;
    if (!window.confirm('Remove this dungeon dressing marker?')) return;
    const [mapId, x, y, dressingId] = dcDressingRemove.dataset.dungeoncrawlDressingRemove.split(',');
    return store.update((d) => removeDungeonTileDressing(d, mapId, Number(x), Number(y), dressingId));
  }
  // Direct follow-up request: "This would also be seen on the enlarged
  // image in the lower section below the map" — placing a dressing icon
  // from the BIG Tile Detail view (as opposed to the small grid cell,
  // handled inside dcCell below) — same grid-snap math, just measured
  // against this element's own (possibly zoomed) rendered size, which
  // works unmodified at any zoom level since the click position is always
  // read as a 0-1 FRACTION of whatever size the element currently renders
  // at, not an absolute pixel count.
  const dcDetailPlace = hit('[data-dungeoncrawl-detail-place]');
  if (dcDetailPlace && dungeonCrawlArmedDressing) {
    const [mapId, x, y] = dcDetailPlace.dataset.dungeoncrawlDetailPlace.split(',');
    const rect = dcDetailPlace.getBoundingClientRect();
    const gx = Math.max(0, Math.min(DUNGEON_TILE_GRID_SIZE - 1, Math.floor(((ev.clientX - rect.left) / rect.width) * DUNGEON_TILE_GRID_SIZE)));
    const gy = Math.max(0, Math.min(DUNGEON_TILE_GRID_SIZE - 1, Math.floor(((ev.clientY - rect.top) / rect.height) * DUNGEON_TILE_GRID_SIZE)));
    return store.update((d) => addDungeonTileDressing(d, mapId, Number(x), Number(y), dungeonCrawlArmedDressing, gx, gy));
  }
  // Direct follow-up request: "Allow selection of multiple adjacent tiles
  // and replace them with a larger tile that gives a bigger room."
  // computeMergeRectangle is the SAME pure validator mergeDungeonTilesInto
  // Room itself uses, so this button only ever appears (drawers/index.js)
  // when the merge will actually succeed.
  const dcMergeCommit = hit('[data-dungeoncrawl-merge-commit]');
  if (dcMergeCommit) {
    const mapId = dcMergeCommit.dataset.dungeoncrawlMergeCommit;
    const cells = [...dungeonCrawlMergeSelection].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; });
    dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set();
    return store.update((d) => mergeDungeonTilesIntoRoom(d, mapId, cells));
  }
  // Direct follow-up request: "have handles at each edge to append the next
  // tile for an emergent discovery experience" — clicking an empty cell's
  // own "+" (only rendered where computeDungeonAppendCells says a Tile can
  // legally connect there, drawers/index.js) picks a random Archetype +
  // random initial rotation and opens the placement/rotate-then-commit flow
  // below, rather than placing it outright — matches the direct follow-up's
  // own "initial placement step with a rotating option" requirement.
  // Direct follow-up request: "start the first tile with an entrance such
  // as a door, cave, or stairs" — the very first Tile ever placed on an
  // empty map (the only time computeDungeonAppendCells offers the fixed
  // DUNGEON_START_CELL instead of a real Tile's own open edge) always
  // forces the Entrance Archetype rather than a random pick.
  const dcAppend = hit('[data-dungeoncrawl-append]');
  if (dcAppend) {
    const [mapId, x, y] = dcAppend.dataset.dungeoncrawlAppend.split(',');
    dungeonCrawlPending = newDungeonPending(mapId, x, y);
    dungeonCrawlSelected = null;
    return renderDrawerBody();
  }
  // Direct follow-up request: "allow user to touch a corner and have the
  // tile rotate 90 degrees in that direction" — all 4 corner zones rotate
  // the SAME way (clockwise); a square tile's physical rotation direction
  // is single-valued regardless of which corner a thumb happens to land
  // near, so this just maximizes where a touch can land rather than
  // encoding 4 different rotation targets.
  const dcRotate = hit('[data-dungeoncrawl-rotate]');
  if (dcRotate) {
    const [mapId, x, y] = dcRotate.dataset.dungeoncrawlRotate.split(',');
    if (dungeonCrawlPending && dungeonCrawlPending.mapId === mapId && dungeonCrawlPending.x === Number(x) && dungeonCrawlPending.y === Number(y)) {
      dungeonCrawlPending = { ...dungeonCrawlPending, rotation: (dungeonCrawlPending.rotation + 90) % 360 };
      return renderDrawerBody();
    }
    return;
  }
  const dcReroll = hit('[data-dungeoncrawl-reroll]');
  if (dcReroll) {
    const [mapId, x, y] = dcReroll.dataset.dungeoncrawlReroll.split(',');
    if (dungeonCrawlPending && dungeonCrawlPending.mapId === mapId && dungeonCrawlPending.x === Number(x) && dungeonCrawlPending.y === Number(y)) {
      const map = getDungeonMap(store.get(), mapId);
      dungeonCrawlPending = { ...dungeonCrawlPending, archetypeKey: pickDungeonArchetypeForMap(map), rotation: pickRandomDungeonRotation(), secrets: rollDungeonTileSecrets() };
      return renderDrawerBody();
    }
    return;
  }
  // Direct follow-up request: "click on the center of the tile to commit
  // the selection."
  const dcCommit = hit('[data-dungeoncrawl-commit]');
  if (dcCommit) {
    const [mapId, x, y] = dcCommit.dataset.dungeoncrawlCommit.split(',');
    if (dungeonCrawlPending && dungeonCrawlPending.mapId === mapId && dungeonCrawlPending.x === Number(x) && dungeonCrawlPending.y === Number(y)) {
      const { archetypeKey, rotation, secrets } = dungeonCrawlPending;
      dungeonCrawlPending = null;
      return store.update((d) => placeDungeonTile(d, mapId, Number(x), Number(y), archetypeKey, rotation, { secrets }));
    }
    return;
  }
  // ✕ on a placed Tile being edited deletes it (direct request, 2026-11-26).
  const dcDeletePending = hit('[data-dungeoncrawl-delete-pending]');
  if (dcDeletePending) {
    const [mapId, x, y] = dcDeletePending.dataset.dungeoncrawlDeletePending.split(',');
    if (window.confirm(dungeonTileRemoveText(mapId, Number(x), Number(y), 'Delete this Tile?'))) {
      dungeonCrawlPending = null; dungeonCrawlSelected = null;
      store.update((d) => removeDungeonTile(d, mapId, Number(x), Number(y)));
    }
    return;
  }
  // No entrance left: place a fresh one, or tap a Tile to convert it.
  const dcEntrancePlace = hit('[data-dungeoncrawl-entrance-place]');
  if (dcEntrancePlace) {
    const mapId = dcEntrancePlace.dataset.dungeoncrawlEntrancePlace;
    const cell = dungeonEntranceCell(getDungeonMap(store.get(), mapId));
    if (!cell) return toast('No free square next to the map: make a Tile the entrance instead');
    dungeonCrawlConvertEntrance = false; dungeonCrawlSelected = null;
    dungeonCrawlPending = { mapId, x: cell.x, y: cell.y, archetypeKey: DUNGEON_CRAWL_ENTRANCE_ARCHETYPE.key, rotation: 0 };
    return renderDrawerBody();
  }
  if (hit('[data-dungeoncrawl-entrance-convert]')) { dungeonCrawlConvertEntrance = true; dungeonCrawlMergeMode = false; dungeonCrawlArmedDressing = ''; return renderDrawerBody(); }
  if (hit('[data-dungeoncrawl-entrance-convert-cancel]')) { dungeonCrawlConvertEntrance = false; return renderDrawerBody(); }
  const dcCancel = hit('[data-dungeoncrawl-cancel]');
  if (dcCancel) { dungeonCrawlPending = null; return renderDrawerBody(); }
  // Direct follow-up request: "double clicking (or long press on mobile)
  // should reactivate the placement option" — pre-fills the pending state
  // from the Tile ALREADY there (not a fresh random pick) so the GM resumes
  // rotating the same Tile rather than getting a new one. Reachable either
  // from the Tile Detail panel's explicit button, or via dcCell's own
  // double-click detection / the touch long-press handlers below.
  const dcReactivate = hit('[data-dungeoncrawl-reactivate]');
  if (dcReactivate) {
    const [mapId, x, y] = dcReactivate.dataset.dungeoncrawlReactivate.split(',');
    const tile = getDungeonTile(store.get(), mapId, Number(x), Number(y));
    if (!tile || tile.room) return; // a merged Room has no single rotation to reactivate
    dungeonCrawlPending = { mapId, x: Number(x), y: Number(y), archetypeKey: tile.archetypeKey, rotation: tile.rotation };
    dungeonCrawlSelected = null;
    return renderDrawerBody();
  }
  const dcPlanReroll = hit('[data-dungeoncrawl-plan-reroll]');
  if (dcPlanReroll) {
    store.update((d) => rollDungeonFloorPlan(d, dcPlanReroll.dataset.dungeoncrawlPlanReroll));
    return toast('New floor plan rolled');
  }
  const dcSecrets = hit('[data-dungeoncrawl-secrets]');
  if (dcSecrets) {
    const [mapId, x, y, on] = dcSecrets.dataset.dungeoncrawlSecrets.split(',');
    return store.update((d) => setDungeonTileSecrets(d, mapId, Number(x), Number(y), on === '1'));
  }
  const dcRollContent = hit('[data-dungeoncrawl-roll-content]');
  if (dcRollContent) {
    const [mapId, x, y] = dcRollContent.dataset.dungeoncrawlRollContent.split(',');
    return store.update((d) => rollDungeonTileContent(d, mapId, Number(x), Number(y)));
  }
  // One oracle line of a rolled kind, rolled again. The label can hold
  // commas, so it is everything after the fourth one.
  const dcRerollLine = hit('[data-dungeoncrawl-reroll-line]');
  if (dcRerollLine) {
    const [mapId, x, y, category, ...rest] = dcRerollLine.dataset.dungeoncrawlRerollLine.split(',');
    return store.update((d) => rerollDungeonContentLine(d, mapId, Number(x), Number(y), category, rest.join(',')));
  }
  const dcContentPlace = hit('[data-dungeoncrawl-content-place]');
  if (dcContentPlace) {
    const [mapId, x, y, category] = dcContentPlace.dataset.dungeoncrawlContentPlace.split(',');
    const before = store.get();
    const placeId = dungeonContentPlaceId(before, mapId, Number(x), Number(y));
    const place = placeId ? getEntity(before, placeId) : null;
    if (!place) return;
    const after = addDungeonContentToPlace(before, mapId, Number(x), Number(y), category);
    if (after === before) return toast(`Already on ${place.name || 'its Location'}`);
    store.update((d) => addDungeonContentToPlace(d, mapId, Number(x), Number(y), category));
    return toast(`Added to ${place.name || 'its Location'}`);
  }
  const dcContentJournal = hit('[data-dungeoncrawl-content-journal]');
  if (dcContentJournal) {
    const [mapId, x, y, category] = dcContentJournal.dataset.dungeoncrawlContentJournal.split(',');
    const text = dungeonContentJournalText(store.get(), mapId, Number(x), Number(y), category);
    if (!text) return;
    store.update((d) => addNote(d, text, 'Dungeon Crawl'));
    return toast('Added to Journal');
  }
  const dcRemoveTile = hit('[data-dungeoncrawl-remove-tile]');
  if (dcRemoveTile) {
    const [mapId, x, y] = dcRemoveTile.dataset.dungeoncrawlRemoveTile.split(',');
    if (window.confirm(dungeonTileRemoveText(mapId, Number(x), Number(y), 'Remove this Tile? Neighboring Tiles stop showing an append handle on this side until a new Tile is placed here.'))) {
      dungeonCrawlSelected = null;
      store.update((d) => removeDungeonTile(d, mapId, Number(x), Number(y)));
    }
    return;
  }
  const dcUnmergeRoom = hit('[data-dungeoncrawl-unmerge-room]');
  if (dcUnmergeRoom) {
    const [mapId, x, y] = dcUnmergeRoom.dataset.dungeoncrawlUnmergeRoom.split(',');
    return store.update((d) => unmergeDungeonRoom(d, mapId, Number(x), Number(y)));
  }
  const dcRemoveRoom = hit('[data-dungeoncrawl-remove-room]');
  if (dcRemoveRoom) {
    const [mapId, x, y] = dcRemoveRoom.dataset.dungeoncrawlRemoveRoom.split(',');
    if (window.confirm('Remove this entire Room (every Tile it covers)? This cannot be undone.')) {
      dungeonCrawlSelected = null;
      store.update((d) => removeDungeonRoom(d, mapId, Number(x), Number(y)));
    }
    return;
  }
  const dcDetailZoom = hit('[data-dc-detail-zoom]');
  if (dcDetailZoom) {
    const dir = dcDetailZoom.dataset.dcDetailZoom;
    // 25% to 250%, in steps of 25%.
    dungeonCrawlDetailZoom = Math.max(0.25, Math.min(2.5, (Number(dungeonCrawlDetailZoom) || 1) + (dir === 'in' ? 0.25 : -0.25)));
    return renderDrawerBody();
  }
  const dcDetailZoomReset = hit('[data-dc-detail-zoom-reset]');
  if (dcDetailZoomReset) { dungeonCrawlDetailZoom = 1; return renderDrawerBody(); }
  // The Tile itself (checked after the more specific pending/detail-panel
  // targets above). While Merge mode is armed, a click toggles the cell
  // in/out of the pending merge selection instead of selecting/reactivating
  // it (direct follow-up request: "Allow selection of multiple adjacent
  // tiles"). Otherwise: a plain click opens/updates the Tile Detail panel
  // below the grid (resetting its zoom level back to 100% for whichever
  // Tile/Room is now shown); a second click within 500ms (manual timing,
  // same reasoning as hexcrawlLastClickKey above) reactivates placement
  // instead (never for a merged Room — see dcReactivate's own guard above,
  // mirrored here so a double-click on a Room just re-selects it).
  const dcCell = hit('[data-dungeoncrawl-cell]');
  if (dcCell) {
    const raw = dcCell.dataset.dungeoncrawlCell;
    if (dungeonCrawlPending) return; // the pending overlay's own buttons handle everything here
    const [mapId, x, y] = raw.split(',');
    const tile = getDungeonTile(store.get(), mapId, Number(x), Number(y));
    if (!tile) {
      // Direct follow-up request: "allow an unused cell in dungeon crawl
      // to be selected from a double click or long press on mobile to add
      // another tile where an entrance is not automatically apparent...
      // (secret door... adjacent chamber or tunnel)" — a plain single
      // click on a genuinely empty, non-append cell still does nothing
      // (the normal "+" handle already covers every ordinary case); only
      // a second click within 500ms (same manual-timing detection as the
      // placed-Tile reactivate gesture below — raw is unique per cell, so
      // this never collides with that one's own tracking) starts a fresh
      // Tile placement here, exactly like clicking "+" would.
      const now = Date.now();
      const isDoubleClick = raw === dungeonCrawlLastClickKey && (now - dungeonCrawlLastClickAt) < 500;
      dungeonCrawlLastClickKey = isDoubleClick ? null : raw;
      dungeonCrawlLastClickAt = now;
      if (isDoubleClick) {
        dungeonCrawlPending = newDungeonPending(mapId, x, y);
        dungeonCrawlSelected = null;
        return renderDrawerBody();
      }
      return;
    }
    // Direct follow-up request: "have an invisible 1" grid overlay to each
    // tile that will allow graphic objects to snap to the grid... available
    // through a dropdown that activates it and can be placed on the tile."
    // Checked before Merge mode/select — while a dressing icon is armed, a
    // click anywhere on an (non-Room) Tile drops it at the nearest of the
    // Tile's own 12x12 grid cells, computed from the click's position as a
    // 0-1 fraction of the Tile's own currently-rendered box (resolution/
    // zoom-independent — the exact same math dcDetailPlace above uses for
    // the big view).
    if (dungeonCrawlConvertEntrance) {
      if (tile.room) return toast('A merged Room can’t be the entrance: pick a single Tile');
      dungeonCrawlConvertEntrance = false;
      return store.update((d) => convertDungeonTileToEntrance(d, mapId, Number(x), Number(y)));
    }
    if (dungeonCrawlArmedDressing && !tile.room) {
      const rect = dcCell.getBoundingClientRect();
      const gx = Math.max(0, Math.min(DUNGEON_TILE_GRID_SIZE - 1, Math.floor(((ev.clientX - rect.left) / rect.width) * DUNGEON_TILE_GRID_SIZE)));
      const gy = Math.max(0, Math.min(DUNGEON_TILE_GRID_SIZE - 1, Math.floor(((ev.clientY - rect.top) / rect.height) * DUNGEON_TILE_GRID_SIZE)));
      return store.update((d) => addDungeonTileDressing(d, mapId, Number(x), Number(y), dungeonCrawlArmedDressing, gx, gy));
    }
    if (dungeonCrawlMergeMode) {
      if (tile.room) return; // an already-merged Room can't be folded into another merge
      // Plain "x,y" (not the full "mapId,x,y" `raw`) — matches the key
      // shape drawers/index.js's dungeoncrawlCells reads from this same
      // Set when deciding whether to add the .merge-sel highlight class,
      // and what the merge-commit handler below expects to split back
      // into {x,y} pairs.
      const posKey = `${x},${y}`;
      const next = new Set(dungeonCrawlMergeSelection);
      if (next.has(posKey)) next.delete(posKey); else next.add(posKey);
      dungeonCrawlMergeSelection = next;
      return renderDrawerBody();
    }
    const now = Date.now();
    const isDoubleClick = !tile.room && raw === dungeonCrawlLastClickKey && (now - dungeonCrawlLastClickAt) < 500;
    dungeonCrawlLastClickKey = isDoubleClick ? null : raw;
    dungeonCrawlLastClickAt = now;
    if (isDoubleClick) {
      dungeonCrawlPending = { mapId, x: Number(x), y: Number(y), archetypeKey: tile.archetypeKey, rotation: tile.rotation };
      dungeonCrawlSelected = null;
      return renderDrawerBody();
    }
    dungeonCrawlSelected = { mapId, x: Number(x), y: Number(y) };
    dungeonCrawlDetailZoom = 1;
    return renderDrawerBody();
  }

  // --- entities ---
  // Every entity click anywhere (Cast row, mention link, relationship chip,
  // graph node, WHO/WHERE chip, ...) opens the same Entity Detail tab — it
  // has no edge nav button of its own; this is the only way it opens (see
  // DRAWER_META/openDrawerTab('entity-detail')).
  // --- campaign wiki (design/WIKI-ROADMAP.md W2) ---
  // A red link (a link inside a page that resolves to nothing) offers to
  // create that page, inline. Checked before data-open-entity, which a red
  // link never carries.
  const wikiRedSpan = hit('.wiki-page .mention-link');
  if (wikiRedSpan && isRedLinkSpan(wikiRedSpan)) {
    ev.preventDefault();
    wikiRedLinkPick = wikiRedSpan.dataset.mentionName || null;
    return renderDrawerBody();
  }
  const wikiRed = hit('[data-wiki-redlink]');
  if (wikiRed) { wikiRedLinkPick = wikiRed.dataset.wikiRedlink; return renderDrawerBody(); }
  if (hit('[data-wiki-create-cancel]')) { wikiRedLinkPick = null; return renderDrawerBody(); }
  const wikiCreate = hit('[data-wiki-create-type]');
  if (wikiCreate) {
    const name = wikiRedLinkPick;
    wikiRedLinkPick = null;
    if (!name) return renderDrawerBody();
    openDrawerTab('entity-detail');
    store.update((d) => createEntity(d, { type: wikiCreate.dataset.wikiCreateType, name }).campaign);
    toast(`Created “${name}” — write its page here.`);
    return;
  }
  const wikiPortal = hit('[data-wiki-portal]');
  if (wikiPortal) return openWikiPortal(`#/wiki/${wikiPortal.dataset.wikiPortal}`);
  const wikiRead = hit('[data-wiki-read]');
  if (wikiRead) {
    const id = wikiRead.dataset.wikiRead;
    if (wikiReadIds.has(id)) wikiReadIds.delete(id); else wikiReadIds.add(id);
    return render();
  }
  // Place details: roll one, clear one, or fill in every empty one.
  const placeRoll = hit('[data-place-roll]');
  if (placeRoll) {
    const [locId, field] = placeRoll.dataset.placeRoll.split('::');
    return store.update((d) => rollPlaceDetail(d, locId, field, { genrePack: d.settings.genrePack }));
  }
  const placeClear = hit('[data-place-clear]');
  if (placeClear) {
    const [locId, field] = placeClear.dataset.placeClear.split('::');
    return store.update((d) => editPlaceDetail(d, locId, field, ''));
  }
  const placeFill = hit('[data-place-fill]');
  if (placeFill) {
    const locId = placeFill.dataset.placeFill;
    return store.update((d) => fillPlaceDetails(d, locId, { genrePack: d.settings.genrePack }));
  }
  // GM only / Players switch, on the entity record and its wiki page.
  const entityVis = hit('[data-entity-visibility]');
  if (entityVis) {
    const [id, value] = entityVis.dataset.entityVisibility.split('::');
    return store.update((d) => setEntityVisibility(d, id, value));
  }
  const wikiEdit = hit('[data-wiki-edit]');
  if (wikiEdit) { wikiReadIds.delete(wikiEdit.dataset.wikiEdit); wikiRedLinkPick = null; return render(); }
  const storyTurnEditBtn = hit('[data-story-turn-edit]');
  if (storyTurnEditBtn) { storyTurnEdit = storyTurnEditBtn.dataset.storyTurnEdit; return render(); }
  if (hit('[data-party-members-brief]')) { partyMembersBrief = !partyMembersBrief; return renderDrawerBody(); }
  if (hit('[data-wiki-timeline]')) { wikiTimelineOn = !wikiTimelineOn; return renderDrawerBody(); }
  if (hit('[data-wiki-player-view]')) { wikiPlayerView = !wikiPlayerView; wikiRedLinkPick = null; return renderDrawerBody(); }
  // Markdown export (W6): the whole wiki, or one page, as the view shows it.
  const wikiExport = hit('[data-wiki-export]');
  if (wikiExport) {
    const player = wikiExport.dataset.wikiExport === 'players';
    const n = downloadWiki(store.get(), { player });
    return toast(`Exported ${n} page${n === 1 ? '' : 's'} as Markdown${player ? ' (players’ copy)' : ''}`);
  }
  const wikiExportPage = hit('[data-wiki-export-page]');
  if (wikiExportPage) {
    const ok = downloadWikiPage(store.get(), wikiExportPage.dataset.wikiExportPage, { player: wikiExportPage.dataset.wikiExportCopy === 'players' });
    if (!ok) toast('This page isn’t shared with players, so it has no players’ copy');
    return;
  }
  const graphDepth = hit('[data-wiki-graph-depth]');
  if (graphDepth) { wikiGraphDepth = Number(graphDepth.dataset.wikiGraphDepth) === 2 ? 2 : 1; return renderDrawerBody(); }
  const wikiSettingsToggle = hit('[data-wiki-settings-toggle]');
  if (wikiSettingsToggle) {
    const id = wikiSettingsToggle.dataset.wikiSettingsToggle;
    if (wikiSettingsOpen.has(id)) wikiSettingsOpen.delete(id); else wikiSettingsOpen.add(id);
    return renderDrawerBody();
  }
  // --- Wiki pages for map places (design/WIKI-ROADMAP.md W3) ---
  const hexMakePage = hit('[data-hex-make-page]');
  if (hexMakePage) {
    const [mapId, q, r] = hexMakePage.dataset.hexMakePage.split('::');
    store.update((d) => makeHexPage(d, mapId, Number(q), Number(r)).campaign);
    return toast('Page made for this hex');
  }
  const dcFloorPage = hit('[data-dungeoncrawl-floor-page]');
  if (dcFloorPage) {
    store.update((d) => makeDungeonFloorPage(d, dcFloorPage.dataset.dungeoncrawlFloorPage).campaign);
    return toast('Page made for this floor');
  }
  const dcRoomPage = hit('[data-dungeoncrawl-room-page]');
  if (dcRoomPage) {
    const [mapId, x, y] = dcRoomPage.dataset.dungeoncrawlRoomPage.split(',');
    store.update((d) => makeDungeonRoomPage(d, mapId, Number(x), Number(y)).campaign);
    return toast('Page made for this room');
  }
  const dcRoomLink = hit('[data-dungeoncrawl-room-link]');
  if (dcRoomLink) {
    const [mapId, x, y] = dcRoomLink.dataset.dungeoncrawlRoomLink.split(',');
    entityPicker = { entityType: 'dungeoncrawl-room', mode: 'dungeoncrawl-room', scope: { mapId, x: Number(x), y: Number(y) }, query: '' };
    showEntityPicker();
    return;
  }
  const dcRoomUnlink = hit('[data-dungeoncrawl-room-unlink]');
  if (dcRoomUnlink) {
    const [mapId, x, y] = dcRoomUnlink.dataset.dungeoncrawlRoomUnlink.split(',');
    return store.update((d) => setDungeonRoomLocation(d, mapId, Number(x), Number(y), null));
  }
  const bmBuildingLink = hit('[data-battlemap-building-link]');
  if (bmBuildingLink) {
    entityPicker = { entityType: 'battlemap-building', mode: 'battlemap-building', scope: { mapId: bmBuildingLink.dataset.battlemapBuildingLink }, query: '' };
    showEntityPicker();
    return;
  }
  const bmBuildingUnlink = hit('[data-battlemap-building-unlink]');
  if (bmBuildingUnlink) return store.update((d) => setBattlemapLocation(d, bmBuildingUnlink.dataset.battlemapBuildingUnlink, null));
  const bmFloorAdd = hit('[data-battlemap-floor-add]');
  if (bmFloorAdd) {
    battlemapCamera = { scale: 1, x: 0, y: 0 };
    store.update((d) => addBuildingFloor(d, bmFloorAdd.dataset.battlemapFloorAdd).campaign);
    return toast('Floor added: it is a new map, rename it with the pencil');
  }
  const bmFloorPage = hit('[data-battlemap-floor-page]');
  if (bmFloorPage) {
    store.update((d) => makeBattlemapFloorPage(d, bmFloorPage.dataset.battlemapFloorPage).campaign);
    return toast('Page made for this floor');
  }
  const wikiOpen = hit('[data-wiki-open]');
  if (wikiOpen) {
    const id = wikiOpen.dataset.wikiOpen;
    wikiReadIds.add(id);
    openDrawerTab('entity-detail');
    store.update((d) => setActiveEntity(d, id));
    return;
  }
  const wikiJournal = hit('[data-wiki-source-journal]');
  if (wikiJournal) { openDrawerTab('journal'); return render(); }
  const wikiGuide = hit('[data-wiki-source-guide]');
  if (wikiGuide) { openDrawerTab('guide'); store.update((d) => setActiveGuideId(d, wikiGuide.dataset.wikiSourceGuide)); return; }

  // An Entities list row: one click opens it (held back briefly), a
  // double-click arms it for linking instead, or disarms it if it already
  // is. A keyboard press (detail 0) opens at once.
  if (hit('[data-entity-link-cancel]')) { disarmEntityLink(); return renderDrawerBody(); }
  const photoLink = hit('[data-entity-photo-link]');
  if (photoLink) return openInlinePrompt('image-link', { label: 'Image link (https, or a Google Drive share link)', placeholder: 'https://…', meta: { entityId: photoLink.dataset.entityPhotoLink }, anchorRect: photoLink.getBoundingClientRect() });
  const galleryLink = hit('[data-gallery-link-add]');
  if (galleryLink) return openInlinePrompt('image-link', { label: 'Image link (https, or a Google Drive share link)', placeholder: 'https://…', meta: { entityId: null }, anchorRect: galleryLink.getBoundingClientRect() });
  if (hit('[data-drive-connect]')) { ensureDrive(); return; }
  if (hit('[data-drive-disconnect]')) {
    disconnectDrive().then(() => { driveQuota = null; setDriveState({ type: 'disconnected' }); toast('Google Drive disconnected on this device'); });
    return;
  }
  if (hit('[data-drive-refresh]')) {
    driveAbout().then((about) => { readDriveQuota(about); rerenderDriveViews(); }).catch((err) => { driveFailure(err); rerenderDriveViews(); });
    return;
  }
  const drivePick = hit('[data-drive-pick]');
  if (drivePick) { addFromDrive(drivePick.dataset.drivePick || null); return; }
  const linkRetry = hit('[data-image-link-retry]');
  if (linkRetry) { const next = { ...linkFetchState }; delete next[linkRetry.dataset.imageLinkRetry]; linkFetchState = next; fetchLinkedImages(); return renderDrawerBody(); }
  const castRow = hit('[data-entity-list-row]');
  if (castRow) {
    ev.preventDefault();
    const id = castRow.dataset.entityListRow;
    if (Date.now() < suppressCastClickUntil) return;
    clearTimeout(castOpenTimer); castOpenTimer = null;
    if (ev.detail >= 2) {
      if (entityLinkArmedId === id) disarmEntityLink(); else armEntityLink(id);
      return renderDrawerBody();
    }
    if (!ev.detail) return openEntityRecord(id);
    castOpenTimer = setTimeout(guarded(() => { castOpenTimer = null; openEntityRecord(id); }), CAST_DOUBLE_CLICK_MS);
    return;
  }
  const openEnt = hit('[data-open-entity]');
  // In the Dungeon Crawl pop-out, an entity opens in the main window.
  if (openEnt && popoutKind() === 'dungeoncrawl' && openEntityInMainWindow(openEnt.dataset.openEntity)) {
    ev.preventDefault();
    return toast('Opened in the main window');
  }
  if (hit('[data-dungeoncrawl-popout]')) {
    if (!openPopout('dungeoncrawl')) return toast('The browser blocked the new window. Allow pop-ups for this page and try again.');
    return;
  }
  if (openEnt) {
    // A click inside a contenteditable mention-link would otherwise still
    // run the browser's own default "place the caret here" action after
    // this handler returns, stealing focus right back from the inspector
    // name field openEntityRecord sets.
    ev.preventDefault();
    return openEntityRecord(openEnt.dataset.openEntity, {
      fromWiki: !!openEnt.closest('.wiki-page, .wiki-index'),
      eventId: openEnt.dataset.openEntityEvent || '',
    });
  }
  const delEnt = hit('[data-entity-del]');
  if (delEnt) {
    const deletedEntity = getEntity(store.get(), delEnt.dataset.entityDel);
    if (!window.confirm(`Delete "${deletedEntity ? (deletedEntity.name || 'Unnamed') : 'this entity'}"? Links to it become plain text; Undo delete in the Entities panel puts it back.`)) return;
    return deleteEntityRecords([delEnt.dataset.entityDel]);
  }
  // The Entities panel's Select mode (direct request, 2026-12-28): pick
  // several records, delete them together, Undo puts them all back.
  if (hit('[data-entity-select-mode]')) { entitySelectMode = !entitySelectMode; entitySelected = new Set(); return renderDrawerBody(); }
  const selRow = hit('[data-entity-select-row]');
  if (selRow) {
    const sid = selRow.dataset.entitySelectRow;
    if (entitySelected.has(sid)) entitySelected.delete(sid); else entitySelected.add(sid);
    return renderDrawerBody();
  }
  const selAll = hit('[data-entity-select-all]');
  if (selAll) {
    entitySelected = selAll.dataset.entitySelectAll === 'none' ? new Set()
      : new Set(filterEntities(store.get(), { types: entityTypeFilter ? [entityTypeFilter] : null, search: entitySearch, tags: [...entityTagFilters] }).map((e) => e.id).filter((x) => x !== PARTY_FACTION_ID));
    return renderDrawerBody();
  }
  if (hit('[data-entity-delete-selected]')) {
    const doc = store.get();
    const picked = [...entitySelected].map((x) => getEntity(doc, x)).filter((e) => e && e.id !== PARTY_FACTION_ID);
    if (!picked.length) return;
    const names = picked.slice(0, 8).map((e) => `"${e.name || 'Unnamed'}"`).join(', ') + (picked.length > 8 ? ` and ${picked.length - 8} more` : '');
    if (!window.confirm(`Delete ${picked.length === 1 ? 'this record' : `these ${picked.length} records`}: ${names}? Links to them become plain text; Undo delete puts them back.`)) return;
    entitySelected = new Set();
    entitySelectMode = false;
    return deleteEntityRecords(picked.map((e) => e.id));
  }
  if (hit('[data-entity-bulk-tag-add]')) {
    const input = target.closest('.entity-bulk-tags').querySelector('[data-entity-bulk-tag]');
    return bulkTagSelected(input ? input.value : '', true);
  }
  const bulkTagRemove = hit('[data-entity-bulk-tag-remove]');
  if (bulkTagRemove) return bulkTagSelected(bulkTagRemove.dataset.entityBulkTagRemove, false);
  if (hit('[data-entity-undo-delete]')) {
    store.update((d) => syncCrewRosterWithParty(undoEntityDelete(d)));
    return toast('Delete undone: the records and their links are back');
  }
  // WHO's "New NPC"/"New Faction" icons (direct follow-up request —
  // "start new Entity Editors with the appropriate type"): create a blank
  // entity of that type and open it directly in the Entity Editor, name
  // field focused — same create-then-open shape WHERE's "New Location"
  // (below) uses for a freshly created System.
  const entAdd = hit('[data-entity-add]');
  if (entAdd) {
    let newId = null;
    store.update((d) => {
      const created = createEntity(d, { type: entAdd.dataset.entityAdd });
      newId = created.id;
      return created.campaign;
    });
    if (newId) {
      openDrawerTab('entity-detail');
      focusInspectorNameNextRender = true;
      store.update((d) => setActiveEntity(d, newId));
    }
    return;
  }
  // WHERE's System/Realm section — "New Location" (direct follow-up
  // request: "have a location entity picker instead of the 'Select
  // system'") — always opens the real entity picker overlay, same as
  // every other "+" in this app, instead of the old window.confirm()-
  // then-direct-create fallback it used to fall back to when no
  // #system-tagged Location existed yet. entityPickerCreateType already
  // maps entityType 'system' to 'location' (ENTITY_PICKER_CREATE_TYPE
  // below), so the picker's own "+ Create New Location" row covers that
  // case now — entityPickerCreateBtn's own handler tags the freshly-
  // created one #system (mirroring its existing party-vehicle/#vehicle
  // special case) so it's immediately a real candidate for THIS and any
  // future System picker, not just wired up for this one scene. Picking
  // an existing candidate is handled by commitEntityPickerPick
  // (entityType 'system' -> setSceneSystem, scenes.js).
  const whereAddLoc = hit('[data-where-add-location]');
  if (whereAddLoc) {
    entityPicker = { entityType: 'system', mode: 'system', scope: null, query: '' };
    showEntityPicker();
    return;
  }
  // WHERE's "Present Here" curated list (context.where.entityIds) was
  // duplicative of Focus — a Location already belongs to the scene once
  // it's mentioned there. Picking a matching Location (or, on WHO, a
  // matching NPC/Faction — same picker pattern, insertContextMention
  // below is shared by both) from the candidates listbox (onChange, below)
  // now inserts a real @mention at the end of Focus directly, same
  // insertMentionNode path the drag-and-drop mention handler above uses.
  // Secret / hidden (GM) starts collapsed on every entity, but once a GM
  // opens it, docs/adr/next-request.md (2026-07-06) asks that it "stay
  // revealed on future loading of the given entity" — a real persisted
  // campaign field (entity.revealedOpen), not ephemeral UI state, since it
  // needs to survive a reload.
  const revealToggle = hit('[data-reveal-toggle]');
  if (revealToggle) { const id = revealToggle.dataset.revealToggle; return store.update((d) => updateEntity(d, id, { revealedOpen: !getEntity(d, id).revealedOpen })); }
  // An NPC's Faction memberships: ✕ leaves the faction (the relationship goes).
  const factionLeave = hit('[data-faction-leave]');
  if (factionLeave) { const active = store.get().entities.activeId; return store.update((d) => leaveFaction(d, active, factionLeave.dataset.factionLeave)); }
  const placeJournal = hit('[data-place-journal]');
  if (placeJournal) {
    const text = placeJournalText(store.get(), placeJournal.dataset.placeJournal);
    if (!text) return toast('Nothing to add yet: write its Overview or fill in a detail');
    store.update((d) => addNote(d, text, 'Location'));
    return toast('Added to Journal');
  }
  const mapPlaceUnlink = hit('[data-map-place-unlink]');
  if (mapPlaceUnlink) {
    const [entityId, kind, mapId, focus, corner] = mapPlaceUnlink.dataset.mapPlaceUnlink.split('|');
    store.update((d) => unlinkMapPlace(d, entityId, { kind, mapId, focus, corner: corner === '' ? undefined : Number(corner) }));
    return toast('Unlinked from the map');
  }
  const unlink = hit('[data-entity-unlink]');
  if (unlink) { const active = store.get().entities.activeId; return store.update((d) => removeRelationship(d, active, unlink.dataset.entityUnlink)); }
  // WHO's ✕ on any "Factions active nearby" thumbnail (direct follow-up
  // request — parity with NPCs' own always-available remove) — dismisses
  // it from this scene's view (scenes.js's addSceneDismissedFaction)
  // without touching whatever real presence made it appear; re-linking it
  // via the "+" picker clears the dismissal again (see the
  // entityPickerSelectBtn 'where-faction-link' branch above).
  const factionDismiss = hit('[data-scene-faction-dismiss]');
  if (factionDismiss) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => addSceneDismissedFaction(d, sceneId, factionDismiss.dataset.sceneFactionDismiss));
  }
  // WHO's ▸/▾ on a "Factions active nearby" thumbnail (direct follow-up
  // request — parity with NPCs' own scene-detail expand) — reveals
  // factionDetailBody's read-only Agenda/Fear/Need/HQ snippet.
  const factionNearbyToggle = hit('[data-faction-nearby-toggle]');
  if (factionNearbyToggle) {
    const id = factionNearbyToggle.dataset.factionNearbyToggle;
    if (expandedFactionsNearby.has(id)) expandedFactionsNearby.delete(id); else expandedFactionsNearby.add(id);
    return render();
  }
  const skillRemove = hit('[data-entity-five-leagues-skill-remove]');
  if (skillRemove) {
    const [entityId, skillKey] = skillRemove.dataset.entityFiveLeaguesSkillRemove.split('::');
    const ent = getEntity(store.get(), entityId);
    if (!ent || !(ent.fiveLeaguesSkills || []).includes(skillKey)) return;
    return store.update((d) => toggleEntityFiveLeaguesSkill(d, entityId, skillKey));
  }
  const entTagRemove = hit('[data-entity-tag-remove]');
  if (entTagRemove) {
    const active = store.get().entities.activeId;
    const tag = entTagRemove.dataset.entityTagRemove;
    // Direct follow-up request: "for tags that are protected, like
    // character, add a lock icon and prompt user if it is removed" —
    // removing #character also removes the Crew Roster row (established
    // behavior) AND archives (not deletes) any Character Sheet statblock,
    // since removing the tag turns this back into a plain NPC. A LATER
    // direct follow-up extended "protected" to every Hexcrawl Encounter
    // label too (isProtectedEntityTag, drawers/index.js) — those get a
    // plain generic confirm, no special side effect.
    if (tag.toLowerCase() === 'character') {
      if (!window.confirm('Remove the "character" tag? This entity stops being a Party member. Its Character Sheet stats are kept but hidden from view (swapped back to its Bestiary sheet) — re-add the tag later to restore them.')) return;
      // removeEntityTag now runs ensureAutoStatblock itself (direct
      // follow-up request: swap, don't stack), so the explicit
      // setCharacterStatblocksArchived call this used to need is gone —
      // archiving the Character side AND restoring/creating the Bestiary
      // side both happen there now.
      return store.update((d) => syncCrewRosterWithParty(removeEntityTag(d, active, tag)));
    }
    if (isProtectedEntityTag(tag)) {
      if (!window.confirm(`Remove the protected "${tag}" tag?`)) return;
    }
    return store.update((d) => syncCrewRosterWithParty(removeEntityTag(d, active, tag)));
  }
  // A tag on an entity's own tagEditor is clickable — jumps to Cast
  // filtered to just that tag (replacing whatever filter Cast already
  // had, not accumulating — "show me everything else tagged this," a
  // fresh start from wherever the GM clicked it).
  const entTagJump = hit('[data-entity-tag-jump]');
  if (entTagJump) {
    entityTagFilters = new Set([entTagJump.dataset.entityTagJump]);
    openDrawerTab('cast');
    return render();
  }
  if (hit('[data-entity-link-add]')) {
    const active = store.get().entities.activeId;
    const target = root.querySelector('[data-entity-link-target]');
    const label = root.querySelector('[data-entity-link-label]');
    const type = root.querySelector('[data-entity-link-type]');
    if (active && target && target.value) { store.update((d) => addRelationship(d, active, target.value, (label && label.value.trim()) || 'linked', type && type.value)); toast('Linked'); }
    return;
  }
  // "Find entity to link" — a searchable overlay alternative to the plain
  // <select> above (design/UX-ROADMAP.md, phone-focused: Cast can't be
  // open side-by-side with the Entity Editor at compact widths to drag
  // from, so tapping a result here does the same addRelationship() a
  // desktop drag-drop onto this tab already does — same default label/type
  // ('linked'), so a relationship created either way behaves identically
  // afterward (editable via the same type/label controls on its chip).
  if (hit('[data-rel-picker-open]')) { relPickerOpen = true; relPickerFilter = ''; return renderDrawerBody(); }
  if (hit('[data-rel-picker-close]')) { relPickerOpen = false; relPickerFilter = ''; return renderDrawerBody(); }
  const relPick = hit('[data-rel-picker-pick]');
  if (relPick) {
    const active = store.get().entities.activeId;
    const targetId = relPick.dataset.relPickerPick;
    relPickerOpen = false; relPickerFilter = '';
    if (active && targetId) { store.update((d) => addRelationship(d, active, targetId, 'linked')); toast('Linked'); }
    else renderDrawerBody();
    return;
  }

  // --- statblocks: add/remove whole groups; a group's own fields are only
  // ever value-edited from the entity view — shape/name/kind is Settings'
  // job (see drawers/index.js statblockGroupBlock). ------------------------
  const sbAdd = hit('[data-statblock-add]');
  if (sbAdd) {
    const active = store.get().entities.activeId;
    const kind = sbAdd.dataset.statblockAdd;
    const rulesetOrTemplateId = sbAdd.dataset.statblockRuleset || sbAdd.dataset.statblockTemplate;
    store.update((d) => addEntityStatblockGroup(d, active, kind, rulesetOrTemplateId));
    return toast('Statblock added');
  }
  const rmGroup = hit('[data-statblock-remove-group]');
  if (rmGroup) {
    // Direct follow-up request ("anywhere else that record deletion is
    // possible") — a whole statblock group can hold many filled-in
    // fields; this used to remove it on click alone.
    if (!window.confirm('Remove this statblock? All its fields and values go with it. This cannot be undone.')) return;
    const active = store.get().entities.activeId;
    store.update((d) => removeEntityStatblockGroup(d, active, Number(rmGroup.dataset.statblockRemoveGroup)));
    return toast('Statblock removed');
  }
  // Direct follow-up request: "Add an up & down arrow to the left of the
  // delete icon for each statblock so it can be reordered."
  const moveGroup = hit('[data-statblock-move-group]');
  if (moveGroup) {
    const [gi, direction] = moveGroup.dataset.statblockMoveGroup.split('::');
    const active = store.get().entities.activeId;
    return store.update((d) => moveEntityStatblockGroup(d, active, Number(gi), direction));
  }
  const sbAddField = hit('[data-statblock-add-field]');
  if (sbAddField) {
    const gi = Number(sbAddField.dataset.statblockAddField);
    openInlinePrompt('statblock-add-field', { label: 'Field name', placeholder: 'e.g. Callsign', meta: { gi }, anchorRect: sbAddField.getBoundingClientRect() });
    return;
  }
  const sbAddTrack = hit('[data-statblock-add-track-field]');
  if (sbAddTrack) {
    const gi = Number(sbAddTrack.dataset.statblockAddTrackField);
    openInlinePrompt('statblock-add-track', { label: 'Track name', placeholder: 'e.g. Ammo', meta: { gi }, anchorRect: sbAddTrack.getBoundingClientRect() });
    return;
  }
  // 5PFH character sheet weapon table (direct follow-up request) — plain
  // array-index addressing (weaponIndex), same convention statblock fields
  // already use, not a generated id.
  const sbWeaponAdd = hit('[data-statblock-weapon-add]');
  if (sbWeaponAdd) {
    const gi = Number(sbWeaponAdd.dataset.statblockWeaponAdd);
    const active = store.get().entities.activeId;
    return store.update((d) => addEntityStatblockWeapon(d, active, gi));
  }
  // A blank 5PFH weapon row's ＋: open (or close) its list of Items tagged
  // #melee/#ranged; picking one fills the row from that Item.
  const sbWeaponPickItem = hit('[data-statblock-weapon-pick-item]');
  if (sbWeaponPickItem) {
    const [gi, wi, itemId] = sbWeaponPickItem.dataset.statblockWeaponPickItem.split('::');
    const active = store.get().entities.activeId;
    weaponPick = null;
    store.update((d) => fillEntityWeaponFromItem(d, active, Number(gi), Number(wi), itemId));
    return;
  }
  const sbWeaponPick = hit('[data-statblock-weapon-pick]');
  if (sbWeaponPick) {
    const key = sbWeaponPick.dataset.statblockWeaponPick;
    weaponPick = weaponPick === key ? null : key;
    return renderDrawerBody();
  }
  const sbWeaponRemove = hit('[data-statblock-weapon-remove]');
  if (sbWeaponRemove) {
    const [gi, wi] = sbWeaponRemove.dataset.statblockWeaponRemove.split('::').map(Number);
    const active = store.get().entities.activeId;
    return store.update((d) => removeEntityStatblockWeapon(d, active, gi, wi));
  }
  // Five Leagues character sheet Items table (direct follow-up request) —
  // same plain array-index addressing as the Weapons table just above.
  const sbItemAdd = hit('[data-statblock-item-add]');
  if (sbItemAdd) {
    const gi = Number(sbItemAdd.dataset.statblockItemAdd);
    const active = store.get().entities.activeId;
    return store.update((d) => addEntityStatblockItem(d, active, gi));
  }
  if (hit('[data-party-item-add]')) return store.update((d) => addPartyItem(d, {}));
  const partyAssetAdd = hit('[data-party-asset-add]');
  if (partyAssetAdd) return store.update((d) => addPartySharedAsset(d, { name: '' }, { storage: partyAssetAdd.dataset.partyAssetAdd === 'storage' }));
  const spellRemove = hit('[data-entity-five-leagues-spell-remove]');
  if (spellRemove) {
    const [entityId, spellKey] = spellRemove.dataset.entityFiveLeaguesSpellRemove.split('::');
    return store.update((d) => setEntityFiveLeaguesSpellKnown(d, entityId, spellKey, false));
  }
  const partyItemRemove = hit('[data-party-item-remove]');
  if (partyItemRemove) return store.update((d) => removePartyItem(d, Number(partyItemRemove.dataset.partyItemRemove)));
  const sbItemRemove = hit('[data-statblock-item-remove]');
  if (sbItemRemove) {
    const [gi, ii] = sbItemRemove.dataset.statblockItemRemove.split('::').map(Number);
    const active = store.get().entities.activeId;
    return store.update((d) => removeEntityStatblockItem(d, active, gi, ii));
  }
  // D&D 5e character sheet Attacks table (direct request) — same plain
  // array-index addressing as 5PFH's weapon table just above.
  const sbAttackAdd = hit('[data-statblock-attack-add]');
  if (sbAttackAdd) {
    const gi = Number(sbAttackAdd.dataset.statblockAttackAdd);
    const active = store.get().entities.activeId;
    return store.update((d) => addEntityStatblockAttack(d, active, gi));
  }
  const sbAttackRemove = hit('[data-statblock-attack-remove]');
  if (sbAttackRemove) {
    const [gi, ai] = sbAttackRemove.dataset.statblockAttackRemove.split('::').map(Number);
    const active = store.get().entities.activeId;
    return store.update((d) => removeEntityStatblockAttack(d, active, gi, ai));
  }
  const trackSet = hit('[data-statblock-track-set]');
  if (trackSet) {
    const { entityId, gi, fi } = parseStatblockKey(trackSet.dataset.statblockTrackSet);
    const n = Number(trackSet.dataset.trackN);
    return store.update((d) => setEntityStatblockTrackValue(d, entityId, gi, fi, n));
  }
  const rollLabel = hit('[data-statblock-roll-label]');
  if (rollLabel) {
    const { entityId, gi, fi } = parseStatblockKey(rollLabel.dataset.statblockRollLabel);
    const e = getEntity(store.get(), entityId);
    const group = e && e.statblocks && e.statblocks[gi];
    const f = group && group.fields[fi];
    if (f) performFieldRoll(f, `${e.name || 'Unnamed'} — ${f.key || 'Stat'}`);
    return;
  }
  // Party Roster's expanded card (direct follow-up correction — its stat
  // boxes are read-only, "not editable, that only happens in the entity
  // editor"): an attribute pill's single click rolls, same performFieldRoll
  // every other roll trigger in this app already calls — no edit path
  // exists here at all, unlike attrRow/trackRow's own triggers. Track
  // pills no longer carry this attribute (see data-party-stat-toggle
  // below) — their click means something else now.
  const partyStatRoll = hit('[data-party-stat-roll]');
  if (partyStatRoll) {
    const { entityId, gi, fi } = parseStatblockKey(partyStatRoll.dataset.partyStatRoll);
    const e = getEntity(store.get(), entityId);
    const group = e && e.statblocks && e.statblocks[gi];
    const f = group && group.fields[fi];
    if (f) performFieldRoll(f, `${e.name || 'Unnamed'} — ${f.key || 'Stat'}`);
    return;
  }
  // Party Roster's track pills (direct follow-up request: "narrow the
  // button-only statblock fields... clicking... acts as a toggle" — then
  // "it should disappear if clicked again or be replaced with another
  // tracker if another field is picked") — a click shows that ONE field's
  // full tracker view in the row below (ui.expandedPartyStatField,
  // ephemeral, a single key not a Set); clicking the SAME pill again
  // closes it, clicking a DIFFERENT one swaps which is open. Rolling
  // lives in that expanded view itself (a double-click-to-roll badge,
  // drawers/index.js's partyStatTrackExpansion) rather than on this click.
  const partyStatToggle = hit('[data-party-stat-toggle]');
  if (partyStatToggle) {
    const key = partyStatToggle.dataset.partyStatToggle;
    expandedPartyStatField = expandedPartyStatField === key ? null : key;
    return render();
  }
  if (hit('[data-statblock-add-toggle]')) { statblockAddOpen = !statblockAddOpen; return renderDrawerBody(); }
  const enhToggle = hit('[data-enhancements-toggle]');
  if (enhToggle) {
    const id = enhToggle.dataset.enhancementsToggle;
    if (expandedEnhancements.has(id)) expandedEnhancements.delete(id); else expandedEnhancements.add(id);
    return renderDrawerBody();
  }
  const basesToggle = hit('[data-bases-toggle]');
  if (basesToggle) {
    const id = basesToggle.dataset.basesToggle;
    if (basesOfInfluenceToggled.has(id)) basesOfInfluenceToggled.delete(id); else basesOfInfluenceToggled.add(id);
    return renderDrawerBody();
  }
  const factionBaseRemove = hit('[data-faction-base-remove]');
  if (factionBaseRemove) {
    const [factionId, locationId] = factionBaseRemove.dataset.factionBaseRemove.split('::');
    return store.update((d) => removeFactionBase(d, factionId, locationId));
  }
  const sceneFieldToggle = hit('[data-scene-field-toggle]');
  if (sceneFieldToggle) {
    const key = sceneFieldToggle.dataset.sceneFieldToggle;
    if (expandedSceneFields.has(key)) expandedSceneFields.delete(key); else expandedSceneFields.add(key);
    return render();
  }
  // WHERE's Site Description/Immediate Surroundings 🔮 (direct follow-up
  // correction — "clicking the oracle... generates an alert... but the
  // value is not added"): rolls and REPLACES the field outright
  // (rollWhereDetailField, session.js), same immediate-fill convention a
  // Location's Sights/Smells/Sounds already use, not a jump-to-browse link.
  const whereFieldRoll = hit('[data-where-field-roll]');
  if (whereFieldRoll) {
    const field = whereFieldRoll.dataset.whereFieldRoll;
    const path = WHERE_DETAIL_ORACLE_PATH[field];
    return rollFieldsIntoSummary(
      path ? [{ path, read: (doc) => doc.context.where[field] }] : [],
      (d) => rollWhereDetailField(d, field, { genrePack: store.get().settings.genrePack }),
    );
  }
  const toolbarToggle = hit('[data-rich-toolbar-toggle]');
  if (toolbarToggle) {
    const key = toolbarToggle.dataset.richToolbarToggle;
    if (collapsedToolbars.has(key)) collapsedToolbars.delete(key); else collapsedToolbars.add(key);
    return render();
  }
  const tradeCodeRemove = hit('[data-entity-tradecode-remove]');
  if (tradeCodeRemove) {
    const [id, code] = tradeCodeRemove.dataset.entityTradecodeRemove.split('::');
    return store.update((d) => removeLocationTradeCode(d, id, code));
  }
  const baseRemove = hit('[data-entity-base-remove]');
  if (baseRemove) {
    const [id, name] = baseRemove.dataset.entityBaseRemove.split('::');
    return store.update((d) => removeLocationBase(d, id, name));
  }
  const sbGroupToggle = hit('[data-statblock-group-toggle]');
  if (sbGroupToggle) {
    const key = sbGroupToggle.dataset.statblockGroupToggle;
    if (collapsedStatblockGroups.has(key)) collapsedStatblockGroups.delete(key); else collapsedStatblockGroups.add(key);
    return renderDrawerBody();
  }
  // Five Leagues Character Sheet: Character Type/Origin "?" info toggle —
  // a single ephemeral value, so clicking either one just overwrites it
  // (closing the other if it was open); clicking the already-open one
  // closes it instead of reopening.
  const fiveLeaguesInfoToggle = hit('[data-fiveleagues-info-toggle]');
  if (fiveLeaguesInfoToggle) {
    const key = fiveLeaguesInfoToggle.dataset.fiveleaguesInfoToggle;
    fiveLeaguesInfoOpen = (fiveLeaguesInfoOpen === key) ? null : key;
    return renderDrawerBody();
  }
  // Five Leagues Character Sheet: Items table Notes toggle — a Set, so
  // several rows can be expanded at once, unlike the info toggle above.
  const fiveLeaguesItemNotesToggle = hit('[data-fiveleagues-item-notes-toggle]');
  if (fiveLeaguesItemNotesToggle) {
    const key = fiveLeaguesItemNotesToggle.dataset.fiveleaguesItemNotesToggle;
    if (fiveLeaguesItemNotesOpen.has(key)) fiveLeaguesItemNotesOpen.delete(key); else fiveLeaguesItemNotesOpen.add(key);
    return renderDrawerBody();
  }
  // "View in Character Sheet" on a read-only Bond value (see rel-bond-value
  // above) — expands that statblock group if it was collapsed, then scrolls
  // it into view, so a GM can see/advance the actual track without hunting
  // for it further down the inspector.
  const viewBondTrack = hit('[data-view-bond-track]');
  if (viewBondTrack) {
    const gi = viewBondTrack.dataset.viewBondTrack;
    const active = store.get().entities.activeId;
    collapsedStatblockGroups.delete(`${active}::${gi}`);
    renderDrawerBody();
    const target = root.querySelector(`[data-statblock-group="${gi}"]`);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // --- oracle: collapsible groups + roll-whole-group -----------------------
  const oracleToggle = hit('[data-oracle-toggle]');
  if (oracleToggle) {
    const key = oracleToggle.dataset.oracleToggle;
    if (expandedOracleGroups.has(key)) expandedOracleGroups.delete(key); else expandedOracleGroups.add(key);
    return renderDrawerBody();
  }
  if (hit('[data-oracle-collapse-all]')) { expandedOracleGroups = new Set(); return renderDrawerBody(); }
  if (hit('[data-oracle-result-clear]')) { oracleResult = null; return renderDrawerBody(); }
  // The table list beside the Oracle panel: choosing another row makes it
  // the result, and changes it wherever the roll was written.
  // The Results box: copy, clear, or add to the Journal.
  if (hit('[data-oracle-results-copy]')) {
    if (!oracleRouteResults.trim()) return toast('Nothing rolled yet');
    copyText(oracleRouteResults).then((ok) => toast(ok ? 'Copied' : 'Could not copy'));
    return;
  }
  if (hit('[data-oracle-results-clear]')) { oracleRouteResults = ''; return renderDrawerBody(); }
  if (hit('[data-oracle-results-journal]')) {
    if (!oracleRouteResults.trim()) return toast('Nothing rolled yet');
    store.update((d) => addNote(d, oracleRouteResults.trim(), 'Oracle'));
    return toast('Added to the Journal');
  }
  if (hit('[data-oracle-field-route-clear]')) { oracleFieldRoute = null; toast('Rolls go to the Journal again'); return renderDrawerBody(); }
  const oraclePick = hit('[data-oracle-pick]');
  if (oraclePick) return pickOracleRow(oraclePick.dataset.oraclePick);
  // The table list's title row: copy the latest results, or copy them and
  // add them to the Journal as a new entry, then show the Journal.
  if (hit('[data-oracle-list-copy]') || hit('[data-oracle-list-journal]')) {
    const text = oracleResult && oracleResult.roll ? (oracleResult.text || formatRoll(oracleResult.roll)) : '';
    if (!text) return toast('Nothing rolled yet');
    const toJournal = !!hit('[data-oracle-list-journal]');
    // The results alone (not the table's path), as a roll copies them.
    const copied = copyText(toJournal ? text : (oracleResultText(oracleResult.roll) || text));
    if (!toJournal) { copied.then((ok) => toast(ok ? 'Copied' : 'Could not copy')); return; }
    store.update((d) => addNote(d, text, 'Oracle'));
    openDrawerTab('journal');
    render();
    return toast('Copied and added to the Journal');
  }
  const oracleListTabBtn = hit('[data-oracle-list-tab]');
  if (oracleListTabBtn) { oracleListTab = oracleListTabBtn.dataset.oracleListTab; oracleListScrollPending = true; return renderDrawerBody(); }
  const rollGroupBtn = hit('[data-roll-group]');
  if (rollGroupBtn) {
    const path = rollGroupBtn.dataset.rollGroup.split('>');
    const routeToNavigator = oracleRoutingActive();
    const routeToField = oracleFieldRouteActive();
    let text = ''; let resultText = '';
    store.update((d) => { const r = rollOracle(d, path, { group: true, genrePack: store.get().settings.genrePack, toJournal: !routeToNavigator && !routeToField }); text = r.text; resultText = oracleResultText(r.roll); oracleResult = { key: path.join('>'), roll: r.roll, text: r.text, journalId: r.journalId, toSummary: routeToNavigator }; return r.campaign; });
    oracleListScrollPending = true;
    oracleListTab = null;
    renderDrawerBody();
    if (deliverOracleResult(resultText, text)) return render();
    if (routeToNavigator) {
      addOracleRouteResult(text);
      const where = appendToEncounterNotes(text);
      if (where) oracleResult = { ...oracleResult, toSummary: false, toNotes: navigatorEncounter(store.get()).id };
      else { store.update((d) => addNote(d, text, 'Oracle')); }
      render();
      return toast(`Added to ${where || 'the Journal (no Encounter in this scene)'}, and copied`);
    }
    return toast(`${text.split('\n').slice(-1)[0]} (copied)`);
  }

  // --- oracle: table entry editor (Phase 8) --------------------------------
  const oracleEditToggle = hit('[data-oracle-edit-toggle]');
  if (oracleEditToggle) {
    const key = oracleEditToggle.dataset.oracleEditToggle;
    if (oracleEditorOpen.has(key)) oracleEditorOpen.delete(key); else oracleEditorOpen.add(key);
    return renderDrawerBody();
  }
  const oracleEntryRemove = hit('[data-oracle-entry-remove]');
  if (oracleEntryRemove) {
    const [key, idx] = oracleEntryRemove.dataset.oracleEntryRemove.split('::');
    store.update((d) => removeOracleEntry(d, key.split('>'), Number(idx)));
    return renderDrawerBody();
  }
  const oracleEntryAdd = hit('[data-oracle-entry-add]');
  if (oracleEntryAdd) {
    const key = oracleEntryAdd.dataset.oracleEntryAdd;
    const input = oracleEntryAdd.previousElementSibling; // the sibling <input data-oracle-entry-new>
    const value = input && input.matches('[data-oracle-entry-new]') ? input.value.trim() : '';
    if (value) store.update((d) => addOracleEntry(d, key.split('>'), value));
    return renderDrawerBody();
  }
  const oracleReset = hit('[data-oracle-reset]');
  if (oracleReset) {
    const key = oracleReset.dataset.oracleReset;
    store.update((d) => resetOracleTable(d, key.split('>')));
    return renderDrawerBody();
  }

  // --- oracle tags (docs/adr/0016-oracle-tags-and-field-links.md) —
  // hidden by default, revealed via a dedicated 🏷 toggle next to ✎, same
  // "collapsed until asked" posture as the entries editor above.
  const oracleTagToggleEditor = hit('[data-oracle-tag-toggle-editor]');
  if (oracleTagToggleEditor) {
    const key = oracleTagToggleEditor.dataset.oracleTagToggleEditor;
    if (oracleTagEditorOpen.has(key)) oracleTagEditorOpen.delete(key); else oracleTagEditorOpen.add(key);
    return renderDrawerBody();
  }
  const oracleTagRemove = hit('[data-oracle-tag-remove]');
  if (oracleTagRemove) {
    const [key, tag] = oracleTagRemove.dataset.oracleTagRemove.split('::');
    store.update((d) => removeOracleTag(d, key.split('>'), tag));
    return renderDrawerBody();
  }
  const oracleTagFilterClear = hit('[data-oracle-tag-filter-clear]');
  if (oracleTagFilterClear) { oracleTagFilter = null; return renderDrawerBody(); }
  // Collapsible "?" tip icons ("USER CHANGES" QoL batch) — one flat toggle
  // Set shared by every instance across drawers AND the workspace (the HOW
  // tab's lens-picker tip lives there, not in a drawer), so this re-renders
  // both to be safe regardless of which view the clicked icon was in.
  const helpToggleBtn = hit('[data-help-toggle]');
  if (helpToggleBtn) {
    const key = helpToggleBtn.dataset.helpToggle;
    if (helpOpen.has(key)) helpOpen.delete(key); else helpOpen.add(key);
    renderDrawerBody();
    return render();
  }
  // A field's 🔮 link (docs/adr/0016) — opens Oracle filtered to this
  // field's linked tags.
  const oracleFieldLink = hit('[data-oracle-field-link]');
  if (oracleFieldLink) {
    const [entityType, field] = oracleFieldLink.dataset.oracleFieldLink.split('.');
    const tags = oracleLinkTagsFor(entityType, field);
    if (!tags) return;
    oracleFieldRoute = oracleFieldRouteFor(oracleFieldLink, entityType, field);
    oracleRouteToNavigator = false;
    oracleTagFilter = tags; oracleFilter = ''; openDrawerTab('oracle'); render();
    return;
  }
  // Navigator workflow manager's own per-step 🔮 link (data/
  // turnStepWorkflowMeta.js's TURN_STEP_ORACLE_LINKS) — identical
  // open-filtered-Oracle-drawer mechanic as data-oracle-field-link above,
  // just keyed by step id instead of "entityType.field".
  const turnStepOracleLink = hit('[data-turnstep-oracle-link]');
  if (turnStepOracleLink) {
    const tags = TURN_STEP_ORACLE_LINKS[turnStepOracleLink.dataset.turnstepOracleLink];
    // One of the two links that live on the Navigator panel (the other is
    // data-oracle-tag-jump below), so rolls from here go to its Scene Summary.
    if (tags) { oracleTagFilter = tags; oracleFilter = ''; oracleRouteToNavigator = true; oracleFieldRoute = null; openDrawerTab('oracle'); render(); }
    return;
  }
  // "Helpful Oracles" (Navigator workflow card, workspace/index.js) — same
  // open-filtered-drawer mechanic as the 🔮 button just above, scoped to
  // the ONE tag a specific listed table matched under, since each chip
  // names a real table rather than a whole hand-tagged set at once. Also
  // one of the two Navigator-panel oracle links the routing request above
  // applies to.
  const oracleTagJump = hit('[data-oracle-tag-jump]');
  if (oracleTagJump) {
    oracleTagFilter = [oracleTagJump.dataset.oracleTagJump];
    oracleFilter = '';
    oracleRouteToNavigator = true;
    oracleFieldRoute = null;
    openDrawerTab('oracle');
    return render();
  }
  // Mention-linked Battlemap/Hexcrawl/Dungeon Crawl map (domain/
  // mapMentions.js) — tabKey is "map:<type>:<id>"; set that map type's own
  // active map, then open its drawer, mirroring data-doc-open/
  // data-open-entity's own "resolve then open" shape for the third
  // mention-resolution branch.
  const mapOpen = hit('[data-map-open]');
  if (mapOpen) return openMapKey(mapOpen.dataset.mapOpen);
  // Navigator workflow manager's own "🗺️ Pick or create a map" / "change"
  // button — opens the generic entityPicker overlay with a new
  // 'turnstep-map' kind (see renderEntityPickerOverlay/commitEntityPickerPick).
  const turnStepMapPick = hit('[data-turnstep-map-pick]');
  if (turnStepMapPick) {
    const [slot, stepId] = turnStepMapPick.dataset.turnstepMapPick.split('::');
    entityPicker = { entityType: 'turnstep-map', mode: 'turnstep-map', scope: { slot, stepId }, query: '' };
    showEntityPicker();
    return;
  }
  // The turnstep-map picker's own 3 type-choice "Create New" buttons —
  // close the picker overlay, then open the SAME real "+ New Map"
  // openInlinePrompt flow each map drawer's own add button already uses,
  // with meta.turnStepLink carrying the scope forward so
  // commitInlinePrompt's existing battlemap-add/hexcrawl-add/
  // dungeoncrawl-add branches can also set navigatorStepMapLink once the
  // map is actually created (see those branches below).
  const tsMapCreateBm = hit('[data-turnstep-map-create-battlemap]');
  if (tsMapCreateBm) {
    const turnStepLink = entityPicker && entityPicker.scope;
    entityPicker = null; renderEntityPickerOverlay();
    openInlinePrompt('battlemap-add', { label: 'Map name', placeholder: 'e.g. Docking Bay 3', meta: { turnStepLink }, anchorRect: tsMapCreateBm.getBoundingClientRect() });
    return;
  }
  const tsMapCreateHex = hit('[data-turnstep-map-create-hexcrawl]');
  if (tsMapCreateHex) {
    const turnStepLink = entityPicker && entityPicker.scope;
    entityPicker = null; renderEntityPickerOverlay();
    return openHexMapPrompt(tsMapCreateHex.getBoundingClientRect(), { turnStepLink });
  }
  const tsMapCreateDun = hit('[data-turnstep-map-create-dungeoncrawl]');
  if (tsMapCreateDun) {
    const turnStepLink = entityPicker && entityPicker.scope;
    entityPicker = null; renderEntityPickerOverlay();
    openInlinePrompt('dungeoncrawl-add', {
      anchorRect: tsMapCreateDun.getBoundingClientRect(),
      meta: { turnStepLink },
      fields: dungeonMapPromptFields(),
    });
    return;
  }

  // --- Guide tree (docs/adr/0017-multi-doc-guide-tree.md) ------------------
  const guideNodeSelect = hit('[data-guide-node-select]');
  if (guideNodeSelect) { guideDocView = 'open'; store.update((d) => setActiveGuideId(d, guideNodeSelect.dataset.guideNodeSelect)); return render(); }
  if (hit('[data-guide-doc-collapse]')) { guideDocView = guideDocView === 'open' ? 'collapsed' : 'open'; return renderDrawerBody(); }
  if (hit('[data-guide-doc-close]')) { guideDocView = 'closed'; return renderDrawerBody(); }
  const guideNodeToggle = hit('[data-guide-node-toggle]');
  if (guideNodeToggle) {
    const id = guideNodeToggle.dataset.guideNodeToggle;
    if (expandedGuideNodes.has(id)) expandedGuideNodes.delete(id); else expandedGuideNodes.add(id);
    return renderDrawerBody();
  }
  if (hit('[data-guide-add-root]')) { guideDocView = 'open'; store.update((d) => createGuideDoc(d, { title: 'Untitled' }).campaign); return; }
  const guideAddChild = hit('[data-guide-node-add-child]');
  if (guideAddChild) {
    const parentId = guideAddChild.dataset.guideNodeAddChild;
    expandedGuideNodes.add(parentId);
    guideDocView = 'open';
    store.update((d) => createGuideDoc(d, { title: 'Untitled', parentId }).campaign);
    return;
  }
  // Rename toggle/save shares one button (✎ opens the input, 💾 saves it) —
  // same two-click convention docRename/refRename already use. Handles
  // both the tree row's own rename AND the active doc's title input above
  // the editor (data-guide-rename-input carries whichever id is open).
  const guideNodeRename = hit('[data-guide-node-rename]');
  if (guideNodeRename) {
    const id = guideNodeRename.dataset.guideNodeRename;
    if (guideRenameOpen.has(id)) {
      const input = root.querySelector(`[data-guide-rename-input="${id}"]`);
      guideRenameOpen.delete(id);
      if (input && input.value.trim()) return store.update((d) => renameGuideDoc(d, id, input.value.trim()));
      return renderDrawerBody();
    }
    guideRenameOpen.add(id);
    return renderDrawerBody();
  }
  const guideNodeDelete = hit('[data-guide-node-delete]');
  if (guideNodeDelete) {
    const id = guideNodeDelete.dataset.guideNodeDelete;
    const camp = store.get();
    const target = (camp.guide && camp.guide.docs || []).find((d) => d.id === id);
    const count = countGuideDescendants(camp, id);
    const name = target ? target.title : 'this document';
    const message = count > 0
      ? `Delete "${name}" and its ${count} sub-document${count === 1 ? '' : 's'}? This can't be undone.`
      : `Delete "${name}"? This can't be undone.`;
    if (window.confirm(message)) store.update((d) => removeGuideDoc(d, id));
    return;
  }

  // --- party --- (inline creation form, not a window.prompt() popup — see
  // partyTrackerAddForm in drawers/index.js; name/type are both asked there,
  // never changeable again once the tracker exists)
  if (hit('[data-party-tracker-add-toggle]')) { partyTrackerAddOpen = true; partyTrackerDraftKind = 'meter'; partyTrackerDraftName = ''; renderDrawerBody(); restoreFocus('[data-party-tracker-draft-name]'); return; }
  if (hit('[data-party-trackers-edit-toggle]')) { partyTrackersEditOpen = !partyTrackersEditOpen; return renderDrawerBody(); }
  const partySectionToggle = hit('[data-party-section-toggle]');
  if (partySectionToggle) {
    const key = partySectionToggle.dataset.partySectionToggle;
    if (collapsedPartySections.has(key)) collapsedPartySections.delete(key); else collapsedPartySections.add(key);
    return renderDrawerBody();
  }
  if (hit('[data-party-tracker-add-cancel]')) { partyTrackerAddOpen = false; partyTrackerDraftName = ''; return renderDrawerBody(); }
  if (hit('[data-party-tracker-create]')) {
    const nameInput = root.querySelector('[data-party-tracker-draft-name]');
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) { if (nameInput) nameInput.focus(); return; }
    const kind = partyTrackerDraftKind;
    const maxInput = root.querySelector('[data-party-tracker-draft-max]');
    const diffSelect = root.querySelector('[data-party-tracker-draft-difficulty]');
    partyTrackerAddOpen = false;
    store.update((d) => addPartyTracker(d, {
      name, kind,
      max: maxInput ? Number(maxInput.value) || 5 : 5,
      difficulty: diffSelect ? diffSelect.value : '',
    }));
    return toast('Tracker added');
  }
  const trkDel = hit('[data-party-tracker-remove]');
  if (trkDel) {
    if (!window.confirm('Remove this tracker? This cannot be undone.')) return;
    return store.update((d) => removePartyTracker(d, trkDel.dataset.partyTrackerRemove));
  }
  const trkStep = hit('[data-party-tracker-step]');
  if (trkStep) return store.update((d) => stepPartyTracker(d, trkStep.dataset.partyTrackerStep, Number(trkStep.dataset.delta)));
  const trkBox = hit('[data-party-tracker-box]');
  if (trkBox) return store.update((d) => setPartyTrackerValue(d, trkBox.dataset.partyTrackerBox, Number(trkBox.dataset.trackN)));
  const trkGaugeBox = hit('[data-party-tracker-gauge-box]');
  if (trkGaugeBox) return store.update((d) => setGaugeTrackerValue(d, trkGaugeBox.dataset.partyTrackerGaugeBox, Number(trkGaugeBox.dataset.trackN)));
  // Generic +/- stepper (drawers/index.js's numStepper, direct follow-up
  // request: "use this number counter textbox as the default for all
  // textboxes used for numbers") — nudges the wrapped <input type="number">
  // by ±1 (clamped to its own min/max) and dispatches real 'change'/'input'
  // events on it so whichever data-* commit attribute it already carries
  // fires normally; this handler never touches the campaign document
  // itself or knows what any given input commits to.
  const numStep = hit('[data-num-step]');
  if (numStep) {
    const input = numStep.closest('.num-stepper')?.querySelector('input[type="number"]');
    if (input) {
      const delta = Number(numStep.dataset.numStep) || 0;
      const min = input.min !== '' ? Number(input.min) : -Infinity;
      const max = input.max !== '' ? Number(input.max) : Infinity;
      const next = Math.min(max, Math.max(min, (Number(input.value) || 0) + delta));
      input.value = String(next);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }
  const partyMemberToggle = hit('[data-party-member-toggle]');
  if (partyMemberToggle) {
    const id = partyMemberToggle.dataset.partyMemberToggle;
    if (expandedPartyMembers.has(id)) expandedPartyMembers.delete(id); else expandedPartyMembers.add(id);
    // partyMemberCard is ALSO reused verbatim by the Combat Initiative
    // Tracker's own floating panel (a completely separate DOM subtree from
    // the drawer body) — same "keep every positioned copy in sync"
    // reasoning renderDrawerBody's own doc comment already documents for
    // Composer/Navigator/Advisor.
    renderCombatTrackerPanel();
    return renderDrawerBody();
  }
  // Direct follow-up request: "add a 'x' removal where the arrow on the
  // entity record in party was" — replaces the ↗ "Open in entity editor"
  // button removed from partyMemberCard (now redundant with the thumbnail)
  // with a real "leave the Party" action. Same confirm text + archive-not-
  // delete behavior as removing the #character tag from the Entity
  // Editor's own tag chips (data-entity-tag-remove above), just addressed
  // by this SPECIFIC row's own id rather than the Entity Editor's "active"
  // entity, since a Party Roster row isn't necessarily the one currently
  // open there.
  const partyMemberRemove = hit('[data-party-member-remove]');
  if (partyMemberRemove) {
    const id = partyMemberRemove.dataset.partyMemberRemove;
    if (!window.confirm('Remove from the Party? This entity stops being a Party member. Its Character Sheet stats are kept but hidden from view (swapped back to its Bestiary sheet) — re-add the "character" tag later to restore them.')) return;
    return store.update((d) => syncCrewRosterWithParty(removeEntityTag(d, id, 'character')));
  }
  // Direct follow-up bug report: "weapon selection in combat tracker...
  // picking one does nothing" — real root cause: a real browser's click
  // to OPEN the <select> (data-combat-tracker-active-weapon) bubbles up
  // to this SAME row, same as any other click inside it. Without this
  // guard, that bubbled click fell through to the row-toggle branch
  // below, which synchronously tears down and rebuilds the row's own DOM
  // (renderCombatTrackerPanel) — detaching the ORIGINAL <select> before
  // the user ever picks an option. The native dropdown stays open against
  // that now-detached node, so picking an option still fires 'change' on
  // it, but a detached node is no longer inside `root` — the one place
  // the delegated 'change' listener is bound — so the choice silently
  // never reached the store. A plain early return here leaves the select
  // alone entirely on click, same posture as every other interactive
  // control nested in this row.
  if (hit('[data-combat-tracker-active-weapon]')) return;
  // Combat Initiative Tracker's own row click — checked AFTER every more
  // specific control a row can contain (open-entity, the name-toggle's
  // own expand, the remove ✕, the weapon select above) so this only ever
  // fires for a click on the row's own background, never stealing one of
  // theirs. Under every OTHER ruleset this is still the plain "active
  // combatant" highlight (direct follow-up request: "click-to-highlight a
  // record") — setCombatTrackerActiveEntry's own toggle logic, only one
  // at a time.
  // Direct follow-up request (fiveleagues only): "select the attacker NPC
  // first which is highlighted in red and then select the defender
  // highlighted in blue" — replaces that same click with a two-step
  // Attacker-then-Defender pick instead: clicking the current Attacker or
  // Defender row again deselects it (Attacker also clears Defender, since
  // a Defender without an Attacker can't roll anything); clicking a THIRD
  // row once both are already set restarts the pick with it as the new
  // Attacker. Which weapon the Attacker is using is no longer decided
  // here at all — it's their own PERSISTED active weapon (domain/
  // fiveLeagues.js's getFiveLeaguesActiveWeapon, set via each row's own
  // "Weapon" <select>, data-combat-tracker-active-weapon below).
  const combatTrackerRowToggle = hit('[data-combat-tracker-row-toggle]');
  if (combatTrackerRowToggle) {
    const doc = store.get();
    const entryId = combatTrackerRowToggle.dataset.combatTrackerRowToggle;
    if ((doc.settings && doc.settings.statRuleset) !== 'fiveleagues') {
      return store.update((d) => setCombatTrackerActiveEntry(d, entryId));
    }
    if (entryId === combatAttackerEntryId) {
      combatAttackerEntryId = null; combatDefenderEntryId = null;
      combatOptions = defaultCombatOptions();
    } else if (entryId === combatDefenderEntryId) {
      combatDefenderEntryId = null;
      combatOptions = { ...combatOptions, counterAttack: false };
    } else if (!combatAttackerEntryId) {
      combatAttackerEntryId = entryId;
    } else if (!combatDefenderEntryId) {
      combatDefenderEntryId = entryId;
      const defenderEntry = listCombatTrackerEntries(doc).find((en) => en.id === entryId);
      const defenderEntity = defenderEntry ? getEntity(doc, defenderEntry.entityId) : null;
      combatOptions = { ...combatOptions, counterAttack: entityHasFiveLeaguesCounterAttack(defenderEntity) };
    } else {
      combatAttackerEntryId = entryId;
      combatDefenderEntryId = null;
      combatOptions = defaultCombatOptions();
    }
    return renderCombatTrackerPanel();
  }
  // "+ Add NPC" (UX batch, same quick-create+tag shape Colony's own
  // add-character below uses) — a blank NPC, tagged #character so it
  // immediately satisfies listPartyMembers' existing filter.
  if (hit('[data-party-add-character]')) {
    // Direct follow-up request: adding a Party member also adds a Crew
    // Roster row for them automatically.
    store.update((d) => { const r = createEntity(d, { type: 'npc' }); return syncCrewRosterWithParty(addEntityTag(r.campaign, r.id, 'character')); });
    return toast('NPC added to Party');
  }
  const sharedAssetDel = hit('[data-party-shared-asset-remove]');
  if (sharedAssetDel) {
    const [i, where] = sharedAssetDel.dataset.partySharedAssetRemove.split('::');
    return store.update((d) => removePartySharedAsset(d, Number(i), { storage: where === 'storage' }));
  }
  const sharedAssetMove = hit('[data-party-shared-asset-move]');
  if (sharedAssetMove) {
    const [i, where] = sharedAssetMove.dataset.partySharedAssetMove.split('::');
    return store.update((d) => movePartySharedAsset(d, Number(i), where === 'storage'));
  }
  const sharedAssetEntityMove = hit('[data-party-shared-asset-entity-move]');
  if (sharedAssetEntityMove) {
    const [id, to] = sharedAssetEntityMove.dataset.partySharedAssetEntityMove.split('::');
    return store.update((d) => movePartySharedAssetEntity(d, id, to === 'storage'));
  }
  const sharedAssetEntityDel = hit('[data-party-shared-asset-entity-remove]');
  if (sharedAssetEntityDel) return store.update((d) => removePartySharedAssetEntity(d, sharedAssetEntityDel.dataset.partySharedAssetEntityRemove));
  // Party's own Starship section (direct follow-up request).
  if (hit('[data-party-starship-remove]')) return store.update((d) => clearPartyStarship(d));
  // Party's own Relationships section (direct follow-up request: "treats
  // the Party as an entity for the mapping purposes") — same shape as the
  // Entity Editor's data-entity-unlink/data-entity-link-add, retargeted to
  // campaign.party.relationships.
  const partyUnlink = hit('[data-party-unlink]');
  if (partyUnlink) return store.update((d) => removePartyRelationship(d, partyUnlink.dataset.partyUnlink));
  if (hit('[data-party-link-add]')) {
    const target = root.querySelector('[data-party-link-target]');
    const label = root.querySelector('[data-party-link-label]');
    const type = root.querySelector('[data-party-link-type]');
    if (target && target.value) { store.update((d) => addPartyRelationship(d, target.value, (label && label.value.trim()) || 'linked', type && type.value)); toast('Linked'); }
    return;
  }

  // --- colony ---
  const crewDel = hit('[data-colony-crew-remove]');
  if (crewDel) {
    if (!window.confirm('Remove this crew row? This cannot be undone.')) return;
    return store.update((d) => removeCrewRow(d, crewDel.dataset.colonyCrewRemove));
  }
  // Direct follow-up request: "replace the dropdown of character names to
  // use a thumbnail just like displayed in the Protagonists section" — the
  // filled-thumbnail's own small remove badge unassigns this ONE row's
  // character (clearing characterId back to '', same as picking the old
  // dropdown's blank "— Character —" option) without removing the row
  // itself or touching its role — that's still data-colony-crew-remove
  // above, a separate, confirmed action.
  const crewUnassign = hit('[data-colony-crew-unassign]');
  if (crewUnassign) return store.update((d) => updateCrewRow(d, crewUnassign.dataset.colonyCrewUnassign, { characterId: '' }));
  const encounterDetach = hit('[data-colony-encounter-detach]');
  if (encounterDetach) return store.update((d) => detachColonyEncounterEntity(d, encounterDetach.dataset.colonyEncounterDetach));
  // Lifeform Encounters header's 🎲 (direct follow-up request): "roll D100
  // on the Campaign Lifeform Encounters table... If the entry is filled,
  // you encounter that Lifeform. If the entry is blank, proceed to
  // generate a new Lifeform" (Planetfall p.146) — a real (unseeded) roll,
  // resolved against the SAME fixed ranges the row's own % column shows.
  // A filled row is just announced (no navigation — a plain toast, not
  // forcing the GM off whatever they're doing); a blank row opens the
  // exact same picker its own thumbnail's "+" does, scoped to that row.
  const lifeformEncounterRoll = hit('[data-lifeform-encounter-roll]');
  if (lifeformEncounterRoll) {
    (async () => {
      let dice;
      if (dice3dPreferred()) {
        const rolled = await roll3d(['1d100'], dice3dThemeOpts());
        if (rolled) dice = { value: rolled[0][0] };
      }
      const { value: d100 } = rollD100({ dice });
      const slot = resolveLifeformEncounterSlot(d100);
      const row = listColonyEncounters(store.get())[slot - 1];
      if (!row) return;
      const entity = row.entityId ? getEntity(store.get(), row.entityId) : null;
      if (entity) { toast(`Rolled ${d100} → #${slot}: ${entity.name || 'Unnamed'}`); return; }
      toast(`Rolled ${d100} → #${slot} is blank — pick or generate a Lifeform`);
      entityPicker = { entityType: 'colony-encounter', mode: 'colony-encounter', scope: row.id, query: '' };
      renderEntityPickerOverlay();
    })();
    return;
  }

  // --- world tracker (requirements/PLANETFALL_world_tracker.md) ---
  // Direct follow-up request: a Journal entry for every discrete GM action
  // that actually changes the World Tracker's state (reveal/survey/
  // harvest/home base/investigation sites/features) — NOT for free-text
  // edits (notes, corner labels) or numeric corrections (Resource/Hazard
  // Level), which aren't really "the world changing" as a narrative beat.
  if (hit('[data-world-tracker-tab]')) { worldTrackerTab = hit('[data-world-tracker-tab]').dataset.worldTrackerTab; return renderDrawerBody(); }
  if (hit('[data-colony-panel-tab]')) { colonyPanelTab = hit('[data-colony-panel-tab]').dataset.colonyPanelTab; return renderDrawerBody(); }
  // The Party panel's tabs. Opening a Turn-Step tab starts with its sections
  // collapsed (its Guide open), as the Campaign panel used to.
  const partyTab = hit('[data-party-panel-tab]');
  if (partyTab) {
    partyPanelTab = partyTab.dataset.partyPanelTab;
    if (partyPanelTab !== 'party' && partyPanelTab !== 'quests') {
      setSectionsCollapsed(CAMPAIGN_SECTION_KEYS.filter((sec) => !CAMPAIGN_GUIDE_KEYS.has(sec.key)), true);
      setSectionsCollapsed(CAMPAIGN_SECTION_KEYS.filter((sec) => CAMPAIGN_GUIDE_KEYS.has(sec.key)), false);
    }
    return renderDrawerBody();
  }
  const sectorSelect = hit('[data-sector-select]');
  if (sectorSelect) {
    const [sx, sy] = sectorSelect.dataset.sectorSelect.split(',').map(Number);
    worldTrackerSelectedSector = { x: sx, y: sy };
    worldTrackerTab = 'sectors';
    return renderDrawerBody();
  }
  const sectorReveal = hit('[data-sector-reveal]');
  if (sectorReveal) {
    const [sx, sy] = sectorReveal.dataset.sectorReveal.split(',').map(Number);
    return updateAndOpenJournal((d) => {
      const next = revealSector(d, sx, sy);
      const s = getSector(next, sx, sy);
      return addNote(next, `Sector ${sx},${sy} revealed — resource ${s.resourceLevel}, hazard ${s.hazardLevel}.`, 'Planetfall');
    });
  }
  const sectorSurvey = hit('[data-sector-survey]');
  if (sectorSurvey) {
    const [sx, sy] = sectorSurvey.dataset.sectorSurvey.split(',').map(Number);
    return updateAndOpenJournal((d) => addNote(surveySector(d, sx, sy), `Sector ${sx},${sy} surveyed.`, 'Planetfall'));
  }
  const sectorHarvest = hit('[data-sector-harvest]');
  if (sectorHarvest) {
    const [sx, sy] = sectorHarvest.dataset.sectorHarvest.split(',').map(Number);
    return updateAndOpenJournal((d) => addNote(harvestSectorResource(d, sx, sy), `Sector ${sx},${sy}'s resource marked harvested.`, 'Planetfall'));
  }
  const sectorAddFeature = hit('[data-sector-add-feature]');
  if (sectorAddFeature) {
    const [sx, sy] = sectorAddFeature.dataset.sectorAddFeature.split(',').map(Number);
    const kind = sectorAddFeature.dataset.featureKind;
    return updateAndOpenJournal((d) => addNote(addSectorFeature(d, sx, sy, kind), `${wtFeatureKindLabel(kind)} added to sector ${sx},${sy}.`, 'Planetfall'));
  }
  const featureDiscoverToggle = hit('[data-feature-discover-toggle]');
  if (featureDiscoverToggle) {
    const [sx, sy] = featureDiscoverToggle.dataset.sectorCoord.split(',').map(Number);
    const featureId = featureDiscoverToggle.dataset.featureDiscoverToggle;
    return updateAndOpenJournal((d) => {
      const next = toggleSectorFeatureDiscovered(d, sx, sy, featureId);
      const f = getSector(next, sx, sy).features.find((ft) => ft.id === featureId);
      if (!f) return next;
      return addNote(next, `${wtFeatureKindLabel(f.kind)} at sector ${sx},${sy} marked ${f.discovered ? 'discovered' : 'undiscovered'}.`, 'Planetfall');
    });
  }
  const featureRemove = hit('[data-feature-remove]');
  if (featureRemove) {
    const [sx, sy] = featureRemove.dataset.sectorCoord.split(',').map(Number);
    const featureId = featureRemove.dataset.featureRemove;
    return updateAndOpenJournal((d) => {
      const f = getSector(d, sx, sy).features.find((ft) => ft.id === featureId);
      const next = removeSectorFeature(d, sx, sy, featureId);
      return f ? addNote(next, `${wtFeatureKindLabel(f.kind)} removed from sector ${sx},${sy}.`, 'Planetfall') : next;
    });
  }
  const featureMigrateToggle = hit('[data-feature-migrate-toggle]');
  if (featureMigrateToggle) {
    const id = featureMigrateToggle.dataset.featureMigrateToggle;
    if (worldTrackerMigrateOpen.has(id)) worldTrackerMigrateOpen.delete(id); else worldTrackerMigrateOpen.add(id);
    return renderDrawerBody();
  }
  const featureMigrateTo = hit('[data-feature-migrate-to]');
  if (featureMigrateTo) {
    const { fromX, fromY, featureId, toX, toY } = featureMigrateTo.dataset;
    worldTrackerMigrateOpen.delete(featureId);
    return updateAndOpenJournal((d) => {
      const f = getSector(d, Number(fromX), Number(fromY)).features.find((ft) => ft.id === featureId);
      const next = migrateFeature(d, Number(fromX), Number(fromY), featureId, Number(toX), Number(toY));
      return f ? addNote(next, `${wtFeatureKindLabel(f.kind)} migrated from ${fromX},${fromY} to ${toX},${toY}.`, 'Planetfall') : next;
    });
  }
  const cornerLabelEdit = hit('[data-corner-label-edit]');
  if (cornerLabelEdit) {
    // Fix: dataset value is "x,y:corner" — a plain split(':') left corner
    // undefined and folded "x,y" into sx, so every edit ran on NaN
    // coordinates and never actually rendered/persisted (real bug, caught
    // from the direct report that Corner Label edits weren't sticking).
    const [sx, sy, corner] = cornerLabelEdit.dataset.cornerLabelEdit.split(/[,:]/);
    const sector = getSector(store.get(), Number(sx), Number(sy));
    const existing = sector.cornerLabels.find((c) => c.corner === corner);
    openInlinePrompt('sector-corner-label', {
      label: 'Corner label (short)', placeholder: 'e.g. R3', value: existing ? existing.text : '',
      meta: { x: Number(sx), y: Number(sy), corner, source: existing ? existing.source : null },
      anchorRect: cornerLabelEdit.getBoundingClientRect(),
    });
    return;
  }
  const cornerLabelRemove = hit('[data-corner-label-remove]');
  if (cornerLabelRemove) {
    const [sx, sy, corner] = cornerLabelRemove.dataset.cornerLabelRemove.split(/[,:]/);
    return store.update((d) => removeSectorCornerLabel(d, Number(sx), Number(sy), corner));
  }
  if (hit('[data-home-base-roll]')) {
    updateAndOpenJournal((d) => {
      const next = rollHomeBase(d);
      const hb = next.worldTracker.homeBaseSector;
      return addNote(next, `Home base rolled: sector ${hb.x},${hb.y}.`, 'Planetfall');
    });
    return toast('Home base rolled');
  }
  const homeBaseSet = hit('[data-home-base-set]');
  if (homeBaseSet) {
    const [sx, sy] = homeBaseSet.dataset.homeBaseSet.split(',').map(Number);
    return updateAndOpenJournal((d) => addNote(setHomeBase(d, sx, sy), `Home base set to sector ${sx},${sy}.`, 'Planetfall'));
  }
  const investigationToggle = hit('[data-sector-investigation-toggle]');
  if (investigationToggle) {
    const [sx, sy] = investigationToggle.dataset.sectorInvestigationToggle.split(',').map(Number);
    return updateAndOpenJournal((d) => {
      const next = toggleInvestigationSite(d, sx, sy);
      const marked = getSector(next, sx, sy).investigationSite;
      return addNote(next, `Sector ${sx},${sy} ${marked ? 'marked' : 'un-marked'} as an investigation site.`, 'Planetfall');
    });
  }
  const investigationRandom = hit('[data-sector-investigation-random]');
  if (investigationRandom) {
    // rollRandomInvestigationSite must run INSIDE the mutator (on the raw
    // clone store.update() hands it, not store.get()'s profile-overlaid
    // view — see store.js's own comment on why) — rolledXY is a closure
    // capture, not a second roll, so the coordinate the GM sees selected
    // afterward is exactly the one that was actually marked. Journal only
    // opens when a site was actually rolled/logged, not on the at-cap no-op.
    let rolledXY = null;
    store.update((d) => {
      const rolled = rollRandomInvestigationSite(d);
      if (rolled.x == null) return d;
      rolledXY = { x: rolled.x, y: rolled.y };
      return addNote(rolled.campaign, `Investigation site randomly rolled: sector ${rolled.x},${rolled.y}.`, 'Planetfall');
    });
    if (rolledXY) { worldTrackerSelectedSector = rolledXY; openDrawerTab('journal'); render(); }
    else toast(`Investigation site limit reached (${MAX_INVESTIGATION_SITES} marked)`);
    return;
  }
  if (hit('[data-world-turn-advance]')) {
    updateAndOpenJournal((d) => {
      const { campaign, turn, changes } = advanceCampaignTurnWithAccrual(d);
      const next = advanceWorldTurn(campaign);
      return addNote(next, formatTurnAdvanceNote(turn, changes), 'Planetfall');
    });
    return toast('Turn advanced');
  }
  if (hit('[data-world-milestone-inc]')) return store.update((d) => incrementCampaignMilestones(d));
  if (hit('[data-world-milestone-dec]')) return store.update((d) => decrementCampaignMilestones(d));
  if (hit('[data-world-tracker-reset]')) {
    if (!window.confirm('Reset Planetfall? Every sector, the home base, and the world-level notes will be cleared. This cannot be undone.')) return;
    updateAndOpenJournal((d) => addNote(resetWorldTracker(d), 'Planetfall reset — every sector cleared, starting over.', 'Planetfall'));
    worldTrackerSelectedSector = null;
    return toast('Planetfall reset');
  }
  const missionRun = hit('[data-mission-hook-run]');
  if (missionRun) {
    const { x, y, missionType, reason, signal, featureId } = missionRun.dataset;
    const sx = Number(x), sy = Number(y);
    // Logs the choice AND resolves the underlying signal that produced
    // this hook (WORLD_TRACKER_MISSION_HOOKS' own `resolve` field) — this
    // is what actually retires this exact hook from the Missions list
    // afterward (generateMissionHooks recomputes live from sector/feature
    // state on every render, so there's no separate "completed" flag to
    // set): 'unexplored' -> reveal it (an Investigation mission puts eyes
    // on the sector), 'explored' -> survey it (an Exploration Mission
    // finishes the job), any feature kind -> mark that specific feature
    // discovered (its own hook won't reappear, but it stays trackable/
    // migratable in the Features tab).
    updateAndOpenJournal((d) => {
      let next = addNote(d, `Ran "${missionType}" at sector ${sx},${sy} — ${reason}.`, 'Mission');
      if (signal === 'unexplored') next = revealSector(next, sx, sy);
      else if (signal === 'explored') next = surveySector(next, sx, sy);
      else if (featureId) next = discoverSectorFeature(next, sx, sy, featureId);
      return next;
    });
    return toast(`Logged "${missionType}" to Journal`);
  }

  // --- trade (Merchant Rules Lens, ADR 0003/0004) ---
  const tradeBuy = hit('[data-trade-buy]');
  if (tradeBuy) {
    const [locId, commodityId] = tradeBuy.dataset.tradeBuy.split('::');
    const qtyInput = tradeBuy.closest('tr')?.querySelector(`[data-trade-qty="${commodityId}"]`);
    const qty = qtyInput ? Number(qtyInput.value) || 1 : 1;
    store.update((d) => buyCommodity(d, locId, commodityId, qty));
    return toast(`Bought ${qty}`);
  }
  const tradeSell = hit('[data-trade-sell]');
  if (tradeSell) {
    const [locId, commodityId] = tradeSell.dataset.tradeSell.split('::');
    const qtyInput = tradeSell.closest('tr')?.querySelector(`[data-trade-qty="${commodityId}"]`);
    const qty = qtyInput ? Number(qtyInput.value) || 1 : 1;
    store.update((d) => sellCommodity(d, locId, commodityId, qty));
    return toast(`Sold ${qty}`);
  }
  // 🎲 Generate (Navigator's Quests/Contracts, and the Trade/Party copies):
  // every field rolled from the oracles, reward per the stat ruleset.
  if (hit('[data-trade-generate-contract]')) {
    const { genrePack, statRuleset } = store.get().settings;
    let name = '';
    store.update((d) => { const r = generateContract(d, { genrePack, statRuleset }); const c = r.campaign.threads.find((x) => x.id === r.id); name = c ? c.name : ''; return r.campaign; });
    return toast(name ? `Generated: ${name}` : 'Contract generated');
  }
  if (hit('[data-trade-contract-add-toggle]')) { tradeContractAddOpen = true; return renderDrawerBody(); }
  if (hit('[data-trade-contract-add-cancel]')) { tradeContractAddOpen = false; return renderDrawerBody(); }
  if (hit('[data-trade-contract-create]')) {
    const nameInput = root.querySelector('[data-trade-contract-draft-name]');
    const name = nameInput ? nameInput.value.trim() : '';
    const type = root.querySelector('[data-trade-contract-draft-type]')?.value.trim() || '';
    const patronId = root.querySelector('[data-trade-contract-draft-patron]')?.value || '';
    const originId = root.querySelector('[data-trade-contract-draft-origin]')?.value || '';
    const destinationId = root.querySelector('[data-trade-contract-draft-destination]')?.value || '';
    const payout = Number(root.querySelector('[data-trade-contract-draft-payout]')?.value) || 0;
    if (!name && !type) { if (nameInput) nameInput.focus(); return; }
    tradeContractAddOpen = false;
    store.update((d) => createContract(d, { name: name || type, type, patronId, originId, destinationId, payout }).campaign);
    return toast('Contract added');
  }

  // --- factions: Pressure Track (Phase 10) ---
  const pressureAdd = hit('[data-faction-pressure-add]');
  if (pressureAdd) {
    store.update((d) => createPressureTrack(d, pressureAdd.dataset.factionPressureAdd));
    return toast('Pressure Track added');
  }

  // --- factions: Force/Cunning/Wealth, Assets, turn resolution (SWN-inspired, 2026-07-06) ---
  const assetRoll = hit('[data-faction-asset-roll]');
  if (assetRoll) {
    let asset = '';
    store.update((d) => { const r = rollFactionAsset(d, assetRoll.dataset.factionAssetRoll, { genrePack: store.get().settings.genrePack }); asset = r.asset; return r.campaign; });
    return toast(asset ? `Asset added: ${asset}` : 'No Faction Asset table entries found');
  }
  const assetRemove = hit('[data-faction-asset-remove]');
  if (assetRemove) {
    const [factionId, idx] = assetRemove.dataset.factionAssetRemove.split('::');
    store.update((d) => removeFactionAsset(d, factionId, Number(idx)));
    return;
  }
  const turnResolve = hit('[data-faction-turn-resolve]');
  if (turnResolve) {
    let line = '';
    store.update((d) => {
      const result = resolveFactionTurn(d, turnResolve.dataset.factionTurnResolve);
      if (!result) return d;
      line = formatFactionTurnResult(result);
      return addNote(d, line, 'Faction Turn');
    });
    return toast(line || 'Faction turn resolved');
  }

  // --- SWN Faction Turn Engine (docs/adr/0031): direct, immediate
  // single-click actions on the Faction inspector's "Faction Turn" card —
  // distinct from the Faction Log panel's propose-then-confirm batch flow
  // below, the same way the existing 🎲 Roll Faction Asset button above is
  // an immediate action rather than something reviewed first. ---
  const factionTagRemove = hit('[data-faction-tag-remove]');
  if (factionTagRemove) {
    const [factionId, tagId] = factionTagRemove.dataset.factionTagRemove.split('::');
    store.update((d) => {
      const f = getEntity(d, factionId);
      if (!f) return d;
      return updateEntity(d, factionId, { factionTags: (f.factionTags || []).filter((t) => t !== tagId) });
    });
    return;
  }
  const factionRepair = hit('[data-faction-fa-repair]');
  if (factionRepair) {
    const [factionId, factionAssetId] = factionRepair.dataset.factionFaRepair.split('::');
    let msg = '';
    store.update((d) => { const r = repairAssetOrFaction(d, { factionId, factionAssetId, increments: 1 }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }
  const factionAbility = hit('[data-faction-fa-ability]');
  if (factionAbility) {
    const [factionId, factionAssetId] = factionAbility.dataset.factionFaAbility.split('::');
    let msg = '';
    store.update((d) => { const r = useAssetAbility(d, { factionId, factionAssetId }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }
  const factionSell = hit('[data-faction-fa-sell]');
  if (factionSell) {
    const [factionId, factionAssetId] = factionSell.dataset.factionFaSell.split('::');
    let msg = '';
    store.update((d) => { const r = sellAsset(d, { factionId, factionAssetId }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }
  // --- docs/adr/0032: stealth toggle (no event/toast — a plain status
  // flip), Change Homeworld (a Base-of-Influence chip's 🏠 button), and
  // Press the Siege (continues an in-progress Seize Planet immediately,
  // same posture as Repair/Sell above). ---
  const factionStealth = hit('[data-faction-fa-stealth]');
  if (factionStealth) {
    const [factionId, factionAssetId] = factionStealth.dataset.factionFaStealth.split('::');
    return store.update((d) => toggleAssetStealth(d, { factionId, factionAssetId }).campaign);
  }
  const factionMakeHomeworld = hit('[data-faction-base-homeworld]');
  if (factionMakeHomeworld) {
    const [factionId, newLocationId] = factionMakeHomeworld.dataset.factionBaseHomeworld.split('::');
    let msg = '';
    store.update((d) => { const r = changeHomeworld(d, { factionId, newLocationId, turnNumber: d.factionTurnNumber }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }
  const factionSiege = hit('[data-faction-fa-siege]');
  if (factionSiege) {
    const factionId = factionSiege.dataset.factionFaSiege;
    let msg = '';
    store.update((d) => {
      const f = getEntity(d, factionId);
      if (!f || !f.seizeProgress) return d;
      const r = seizePlanet(d, { factionId, locationId: f.seizeProgress.locationId, turnNumber: d.factionTurnNumber });
      msg = r.event.narrative;
      return r.campaign;
    });
    return toast(msg || 'Nothing to press.');
  }
  // Faction Events Roster (docs/adr/0032) — "Manage →" selects a faction
  // into the filter (same state the WHO/WHERE jump chips already drive)
  // to show its full live card; "← All factions" clears back to the
  // compact list.
  const rosterManage = hit('[data-faction-events-roster-manage]');
  if (rosterManage) { factionEventsFactionFilterId = rosterManage.dataset.factionEventsRosterManage; return renderDrawerBody(); }
  if (hit('[data-faction-events-roster-clear]')) { factionEventsFactionFilterId = ''; return renderDrawerBody(); }
  // "🎭 Expand to Read-Aloud" — template-composes event.readAloud once;
  // after that the panel renders it as an editable field instead of this
  // button (data-faction-event-readaloud, handled by the rich-text commit
  // path below like every other mention-editor field).
  const expandReadAloud = hit('[data-faction-event-expand-readaloud]');
  if (expandReadAloud) {
    const eventId = expandReadAloud.dataset.factionEventExpandReadaloud;
    return store.update((d) => {
      const event = (d.factionEvents || []).find((ev) => ev.id === eventId);
      if (!event) return d;
      return setEventReadAloud(d, eventId, expandEventReadAloud(d, event));
    });
  }

  // --- Faction Events (docs/adr/0031/0032) — now an ordinary drawer tab;
  // this block is just the propose-then-confirm turn controls. Drafts are
  // held in ephemeral `factionEventsDrafts` (never persisted) until
  // "Commit All"/"Commit" applies them for real. ---
  if (hit('[data-faction-events-step-go]')) {
    if (!factionEventsStepFactionId) return toast('Pick a faction to step first');
    const draft = proposeFactionStep(store.get(), factionEventsStepFactionId);
    factionEventsDrafts = draft ? [draft] : [];
    return renderDrawerBody();
  }
  if (hit('[data-faction-events-full-round]')) {
    const doc = store.get();
    const activeLocation = getCurrentWhereLocations(doc)[0] || null;
    if (!activeLocation) return toast('Select a Location on the WHERE tab first');
    const factionIds = factionsPresentAt(doc, activeLocation.id).map((f) => f.id);
    if (!factionIds.length) return toast(`No factions active at ${activeLocation.name} yet.`);
    factionEventsDrafts = advanceFactionTurnRound(doc, { factionIds });
    return renderDrawerBody();
  }
  if (hit('[data-faction-events-discard]')) { factionEventsDrafts = null; return renderDrawerBody(); }
  if (hit('[data-faction-events-commit]')) {
    if (factionEventsDrafts && factionEventsDrafts.length) {
      const last = factionEventsDrafts[factionEventsDrafts.length - 1];
      const committedEventIds = factionEventsDrafts.map((d) => d.event.id);
      store.update(() => resetFactionPacing(commitFactionTurn(last)));
      // Faction Conflict integration (docs/adr/0036 follow-up): does any
      // just-committed event plausibly touch a tracked conflict? Suggestion
      // only — nothing here advances a conflict's escalation clock itself.
      conflictEscalationSuggestions = suggestedConflictEscalations(store.get(), committedEventIds);
    }
    factionEventsDrafts = null;
    // A full render (not just renderDrawerBody) — Faction Events may
    // currently be docked in the WHERE workspace tab instead of the
    // drawer (factionEventsDockedInWhere), and this needs to refresh
    // whichever one is actually showing it.
    return render();
  }
  // Whole-card relocation (direct request) — see factionEventsDockedInWhere's
  // own comment above. Docking closes the drawer tab and expands the
  // Dashboard's WHERE section (docs/adr/0040 Phase 12f — ephemeral, not
  // store.update, now that there's no persisted "active tab" to switch);
  // undocking re-opens the drawer tab and switches straight to it.
  if (hit('[data-faction-events-dock]')) {
    factionEventsDockedInWhere = true;
    expandedDashboardSections.add('where');
    showComposerTab('where');
    closeDrawerTab('faction-events');
    return render();
  }
  if (hit('[data-faction-events-undock]')) {
    factionEventsDockedInWhere = false;
    factionsTab = 'history'; factionsDetailId = ''; factionsClassicOpen = true;
    openDrawerTab('faction-events');
    return render();
  }
  if (hit('[data-faction-round-history-toggle]')) { factionRoundHistoryOpen = !factionRoundHistoryOpen; return render(); }
  // WHO's "Factions active nearby" / WHERE's "Faction activity here" jump
  // chips — open the Faction Events tab pre-filtered.
  const factionEventsJump = hit('[data-faction-events-jump]');
  if (factionEventsJump) {
    factionEventsFactionFilterId = factionEventsJump.dataset.factionEventsJump;
    factionEventsLocationFilterId = '';
    factionsTab = 'history'; factionsDetailId = ''; factionsClassicOpen = true;
    openDrawerTab('faction-events');
    return render();
  }
  const factionEventsLocationJump = hit('[data-faction-events-location-jump]');
  if (factionEventsLocationJump) {
    factionEventsLocationFilterId = factionEventsLocationJump.dataset.factionEventsLocationJump;
    factionEventsFactionFilterId = '';
    factionsTab = 'history'; factionsDetailId = ''; factionsClassicOpen = true;
    openDrawerTab('faction-events');
    return render();
  }

  // --- NPC deepening (SWN-inspired stereotype/want/complication, 2026-07-06) ---
  const deepen = hit('[data-deepen-npc]');
  if (deepen) {
    let added = null;
    store.update((d) => { const r = deepenNpc(d, deepen.dataset.deepenNpc); added = r.added; return r.campaign; });
    return toast(added ? 'NPC deepened' : 'Nothing to roll');
  }

  // --- enhancements (CWN-inspired strain/augmentation, renamed from
  // "Cybernetics" 2026-07-06 — see domain/enhancements.js) ---
  const enhInstall = hit('[data-enhancement-install]');
  if (enhInstall) {
    const id = enhInstall.dataset.enhancementInstall;
    const nameInput = root.querySelector(`[data-enhancement-name-input="${id}"]`);
    const typeInput = root.querySelector(`[data-enhancement-type-input="${id}"]`);
    const strainInput = root.querySelector(`[data-enhancement-strain-input="${id}"]`);
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) { if (nameInput) nameInput.focus(); return; }
    delete enhancementDraft[id]; // before update(): notify() re-renders synchronously, inside this call
    store.update((d) => installEnhancement(d, id, { name, type: typeInput ? typeInput.value : undefined, strain: strainInput ? strainInput.value : 1 }));
    return toast('Enhancement installed');
  }
  const enhRemove = hit('[data-enhancement-remove]');
  if (enhRemove) {
    const [entityId, enId] = enhRemove.dataset.enhancementRemove.split('::');
    store.update((d) => removeEnhancement(d, entityId, enId));
    return;
  }
  // The header's 🎲 rolls the Augmentation > Cyberware Concept oracle table
  // straight into the name draft instead of the generic toast+Journal flow
  // (docs/adr/next-request.md, 2026-07-06) — each roll overwrites the draft
  // until "Install" is clicked, same "oracle rolls flavor, the GM commits
  // the real record" split as before, just landing in the field instead of
  // requiring a copy/paste from the Journal.
  const enhRoll = hit('[data-roll-into-enhancement]');
  if (enhRoll) {
    const id = enhRoll.dataset.rollIntoEnhancement;
    // toJournal: false — this is a cheap, repeatable trial roll into the
    // draft field, not a committed event; only Install leaves a lasting
    // record, so re-rolling several times before installing doesn't spam
    // the Journal with rejected drafts.
    let text = '';
    store.update((d) => { const r = rollOracle(d, ['Augmentation', 'Cyberware Concept'], { toJournal: false, genrePack: store.get().settings.genrePack }); text = r.text; return r.campaign; });
    enhancementDraft[id] = text.split('\n').slice(-1)[0];
    return renderDrawerBody();
  }

  // --- documents: open (viewer tabs), rename, tags ---------------------------
  const docOpen = hit('[data-doc-open]');
  if (docOpen) {
    ev.preventDefault(); // see data-open-entity's identical guard above
    // Ctrl/Cmd+Click on an inline @mention (not the Documents drawer's own
    // card links, which share data-doc-open but carry no data-mention-page)
    // edits the mention's page instead of navigating (ADR 0018) — the
    // mention's tooltip (mentionEditor.js's mentionTitle) describes exactly
    // this, fixing the previously-shipped, confirmed-non-functional tooltip
    // that had the two gestures backwards.
    if (docOpen.classList.contains('mention-link') && (ev.ctrlKey || ev.metaKey)) {
      editMentionPage(docOpen);
      return;
    }
    if (docOpen.dataset.docOpen.startsWith('lib:')) {
      const entry = getDocument(store.get(), docOpen.dataset.docOpen.slice(4));
      if (entry && entry.kind !== 'file') { toast('Text notes open inline below — not a PDF file.'); return; }
    }
    const page = docOpen.dataset.docOpenPage ? Number(docOpen.dataset.docOpenPage) : undefined;
    // Right-two-section position (direct follow-up request): a doc link
    // clicked from Colony's Turn Step text opens overlapping Navigator+
    // Advisor instead of the default full-width position, so Composer
    // (Colony under 5PFH) stays visible to read rules in tandem with it.
    // Reflects only the MOST RECENT open's origin — not per-tab state.
    docViewerRightSection = !!docOpen.closest('[data-turn-step-text-body]');
    store.update((d) => openDocumentTab(d, docOpen.dataset.docOpen, page));
    maybePromptToc(docOpen.dataset.docOpen);
    return;
  }
  // Direct follow-up request: "If the file doesn't exist for that
  // filename, prompt the user with the filename expected and instruct to
  // upload the appropriate file of that filename" — a mention naming a
  // real, known-but-missing sourcebook (mentionEditor.js's own
  // findExpectedReferenceDoc fallback) renders as a 📤 upload-needed badge
  // instead of plain dead text; clicking it names the exact expected
  // filename (so a re-download/re-upload can't guess wrong) and opens
  // Documents, where the real "Import File(s)" control already lives —
  // no new upload flow invented, just pointed at the existing one.
  const mentionUploadNeeded = hit('[data-mention-upload-needed]');
  if (mentionUploadNeeded) {
    ev.preventDefault();
    toast(`Missing file: upload "${mentionUploadNeeded.dataset.mentionUploadNeeded}" in Documents to make this link work.`);
    return openDrawerTab('documents');
  }
  const tabClose = hit('[data-doc-viewer-tab-close]');
  if (tabClose) { store.update((d) => closeDocumentTab(d, tabClose.dataset.docViewerTabClose)); return; }
  const tabSwitch = hit('[data-doc-viewer-tab]');
  if (tabSwitch) { store.update((d) => setActiveDocumentTab(d, tabSwitch.dataset.docViewerTab)); return; }
  // The ✎ button both opens the inline rename input (first click) and saves
  // it (a second click while already editing) — previously a second click
  // just no-op'd (docRenameOpen already had the id), so the only way to
  // actually save was to blur/Tab/Enter the input; clicking ✎ again looked
  // like it should do the same thing and silently didn't.
  const docRename = hit('[data-doc-rename]');
  if (docRename) {
    const id = docRename.dataset.docRename;
    if (docRenameOpen.has(id)) {
      const input = root.querySelector(`[data-doc-rename-input="${id}"]`);
      docRenameOpen.delete(id);
      if (input && input.value.trim()) return store.update((d) => renameDocument(d, id, input.value.trim()));
      return renderDrawerBody();
    }
    docRenameOpen.add(id);
    return renderDrawerBody();
  }
  const refRename = hit('[data-ref-rename]');
  if (refRename) {
    const key = refRename.dataset.refRename;
    if (docRenameOpen.has(key)) {
      const input = root.querySelector(`[data-ref-rename-input="${key}"]`);
      docRenameOpen.delete(key);
      if (input && input.value.trim()) return store.update((d) => renameRefDocument(d, key, input.value.trim()));
      return renderDrawerBody();
    }
    docRenameOpen.add(key);
    return renderDrawerBody();
  }
  const refDelete = hit('[data-ref-delete]');
  if (refDelete) {
    const key = refDelete.dataset.refDelete;
    const current = listReferenceDocuments(store.get()).find((r) => r.key === key);
    if (window.confirm(`Remove "${current ? current.title : 'this entry'}" from the Reference Library? The bundled file itself is untouched — this only hides it from the list.`)) {
      store.update((d) => hideRefDocument(d, key));
      toast('Removed from Reference Library');
    }
    return;
  }
  // Bulk Reference Library export (direct follow-up request: "create a
  // bulk export/import to transfer the library records and docs
  // themselves from one browser to another") — bundles every doc this
  // browser has actually imported into its own IndexedDB doc-blob store
  // (store.js) plus this campaign's title/tag refOverrides into one
  // downloadable JSON file. A doc that's only ever been read from
  // assets/docs/ on disk (never imported) has no blob and isn't included
  // — "Import PDF(s)" first is what makes a doc exportable.
  if (hit('[data-ref-library-export]')) { exportRefLibrary(); return; }
  const tagToggle = hit('[data-doc-tag-toggle]');
  if (tagToggle) {
    const key = tagToggle.dataset.docTagToggle;
    if (docTagEditorOpen.has(key)) docTagEditorOpen.delete(key); else docTagEditorOpen.add(key);
    return renderDrawerBody();
  }
  const tagRemove = hit('[data-doc-tag-remove]');
  if (tagRemove) {
    const [id, tag] = tagRemove.dataset.docTagRemove.split('::');
    return store.update((d) => removeDocumentTag(d, id, tag));
  }
  const refTagRemove = hit('[data-ref-tag-remove]');
  if (refTagRemove) {
    const [key, tag] = refTagRemove.dataset.refTagRemove.split('::');
    return store.update((d) => removeRefDocumentTag(d, key, tag));
  }
  const tagFilter = hit('[data-doc-tag-filter]');
  if (tagFilter) {
    const tag = tagFilter.dataset.docTagFilter;
    if (docTagFilters.has(tag)) docTagFilters.delete(tag); else docTagFilters.add(tag);
    return renderDrawerBody();
  }
  if (hit('[data-doc-tag-list-toggle]')) { docTagListOpen = !docTagListOpen; return renderDrawerBody(); }
  if (hit('[data-doc-missing-list-toggle]')) { docMissingListOpen = !docMissingListOpen; return renderDrawerBody(); }

  // --- Gallery (Phase 11, docs/adr/0021-gallery.md) — same shape as Documents' tag filter/list/delete just above ---
  const galleryTagRemove = hit('[data-gallery-tag-remove]');
  if (galleryTagRemove) {
    const [id, tag] = galleryTagRemove.dataset.galleryTagRemove.split('::');
    return store.update((d) => removeGalleryTag(d, id, tag));
  }
  const galleryTagFilter = hit('[data-gallery-tag-filter]');
  if (galleryTagFilter) {
    const tag = galleryTagFilter.dataset.galleryTagFilter;
    if (galleryTagFilters.has(tag)) galleryTagFilters.delete(tag); else galleryTagFilters.add(tag);
    return renderDrawerBody();
  }
  const galleryTabBtn = hit('[data-gallery-tab]');
  if (galleryTabBtn) { galleryTab = galleryTabBtn.dataset.galleryTab === 'placeholders' ? 'placeholders' : 'images'; return renderDrawerBody(); }
  if (hit('[data-gallery-tag-list-toggle]')) { galleryTagListOpen = !galleryTagListOpen; return renderDrawerBody(); }
  const galleryDelete = hit('[data-gallery-delete]');
  if (galleryDelete) {
    if (window.confirm('Delete this image? This cannot be undone.')) store.update((d) => removeGalleryImage(d, galleryDelete.dataset.galleryDelete));
    return;
  }
  if (hit('[data-gallery-upload-confirm]')) {
    const draft = galleryUploadDraft;
    if (!draft) return;
    const nameInput = root.querySelector('[data-gallery-upload-name]');
    const name = ((nameInput && nameInput.value) || draft.name || '').trim() || 'Untitled';
    galleryUploadDraft = null;
    store.update((d) => addGalleryImages(d, { entityId: null, lockedTag: null, title: name, mimeType: draft.mimeType, thumbDataUrl: draft.thumbDataUrl, originalDataUrl: draft.originalDataUrl, source: draft.source }).campaign);
    return toast('Image added');
  }
  if (hit('[data-gallery-upload-cancel]')) { galleryUploadDraft = null; return renderDrawerBody(); }

  // --- settings: Bestiary statblock templates -------------------------------
  const tplSystemAdd = hit('[data-tpl-system-add]');
  if (tplSystemAdd) {
    openInlinePrompt('template-system-add', { label: 'New game system name', placeholder: 'e.g. D&D 5e', anchorRect: tplSystemAdd.getBoundingClientRect() });
    return;
  }
  const tplFieldAdd = hit('[data-tpl-field-add]');
  if (tplFieldAdd) return store.update((d) => addTemplateField(d, tplFieldAdd.dataset.tplFieldAdd));
  const tplFieldRemove = hit('[data-tpl-field-remove]');
  if (tplFieldRemove) {
    const [sys, idx] = tplFieldRemove.dataset.tplFieldRemove.split('::');
    return store.update((d) => removeTemplateField(d, sys, Number(idx)));
  }
  const tplFieldUp = hit('[data-tpl-field-up]');
  if (tplFieldUp) {
    const [sys, idx] = tplFieldUp.dataset.tplFieldUp.split('::');
    return store.update((d) => moveTemplateField(d, sys, Number(idx), -1));
  }
  const tplFieldDown = hit('[data-tpl-field-down]');
  if (tplFieldDown) {
    const [sys, idx] = tplFieldDown.dataset.tplFieldDown.split('::');
    return store.update((d) => moveTemplateField(d, sys, Number(idx), 1));
  }

  const threadAdd = hit('[data-thread-add]');
  if (threadAdd) {
    openInlinePrompt('thread-add', { label: 'Thread name', placeholder: 'e.g. Find the medic', anchorRect: threadAdd.getBoundingClientRect() });
    return;
  }
  const expeditionAdd = hit('[data-expedition-add]');
  if (expeditionAdd) {
    openInlinePrompt('expedition-add', { label: 'Expedition name', placeholder: 'e.g. Survey the ridge line', anchorRect: expeditionAdd.getBoundingClientRect() });
    return;
  }
  const adv = hit('[data-thread-adv]');
  if (adv) return store.update((d) => advanceThread(d, adv.dataset.threadAdv, 1));
  const back = hit('[data-thread-back]');
  if (back) return store.update((d) => advanceThread(d, back.dataset.threadBack, -1));
  const tdel = hit('[data-thread-del]');
  if (tdel) {
    if (!window.confirm('Delete this thread? This cannot be undone.')) return;
    return store.update((d) => removeThread(d, tdel.dataset.threadDel));
  }

  const foreshadowingAdd = hit('[data-foreshadowing-add]');
  if (foreshadowingAdd) {
    openInlinePrompt('foreshadowing-add', {
      fields: [
        { key: 'text', label: 'What did you plant?', placeholder: 'e.g. the sealed crate in the cargo hold' },
        { key: 'payoffNote', label: 'Payoff idea (optional)', placeholder: 'How might this pay off?' },
      ],
      anchorRect: foreshadowingAdd.getBoundingClientRect(),
    });
    return;
  }
  const foreshadowingPaidoff = hit('[data-foreshadowing-paidoff]');
  if (foreshadowingPaidoff) {
    openInlinePrompt('foreshadowing-paidoff', {
      label: 'How did it pay off? (optional)', placeholder: 'What actually happened…',
      meta: { id: foreshadowingPaidoff.dataset.foreshadowingPaidoff },
      anchorRect: foreshadowingPaidoff.getBoundingClientRect(),
    });
    return;
  }
  const foreshadowingRemove = hit('[data-foreshadowing-remove]');
  if (foreshadowingRemove) {
    if (!window.confirm('Delete this foreshadowing entry? This cannot be undone.')) return;
    return store.update((d) => removeForeshadowing(d, foreshadowingRemove.dataset.foreshadowingRemove));
  }

  const worldFlagAdd = hit('[data-worldflag-add]');
  if (worldFlagAdd) {
    openInlinePrompt('worldflag-add', { label: 'What fact?', placeholder: 'e.g. Does the party know the Duke has the ledger?', anchorRect: worldFlagAdd.getBoundingClientRect() });
    return;
  }
  const worldFlagRemove = hit('[data-worldflag-remove]');
  if (worldFlagRemove) {
    if (!window.confirm('Delete this World State Flag? This cannot be undone.')) return;
    return store.update((d) => removeWorldFlag(d, worldFlagRemove.dataset.worldflagRemove));
  }
  const contractToggle = hit('[data-contract-toggle]');
  if (contractToggle) {
    const id = contractToggle.dataset.contractToggle;
    if (expandedContracts.has(id)) expandedContracts.delete(id); else expandedContracts.add(id);
    return renderDrawerBody();
  }

  const docSave = hit('[data-doc-save]');
  if (docSave) {
    const id = docSave.dataset.docSave;
    const ta = root.querySelector(`[data-doc-content="${id}"]`);
    if (ta) { store.update((d) => updateDocument(d, id, { content: serializeMentionEditor(ta) })); toast('Document saved'); }
    return;
  }
  const docDel = hit('[data-doc-delete]');
  if (docDel) {
    if (window.confirm('Delete this document?')) {
      store.update((d) => removeDocument(d, docDel.dataset.docDelete));
      toast('Document deleted');
    }
    return;
  }

  if (hit('[data-export-campaign]')) {
    // Unchecked: unchanged plain export, still importable by anything that
    // already reads a GMAtlas campaign file (rule 5 — a schema change must
    // keep old exports importable; this is the inverse, keep NEW exports
    // readable by old tooling too, when nothing extra was asked for).
    if (!exportIncludeAttachments) return download(`${exportFilePrefix()}-${stamp()}.json`, store.export());
    const keys = referencedBlobKeys(store.get());
    Promise.all(keys.map(async (k) => {
      const blob = await store.getDocBlob(k);
      return blob ? { key: k, mimeType: blob.type || 'application/octet-stream', dataUrl: await blobToDataUrl(blob) } : null;
    })).then((entries) => {
      const attachments = entries.filter(Boolean);
      const bundle = { kind: 'gmatlas-campaign-export', version: 1, exportedAt: new Date().toISOString(), campaign: JSON.parse(store.export()), attachments };
      download(`${exportFilePrefix()}-${stamp()}.json`, JSON.stringify(bundle));
      toast(`Exported campaign + ${attachments.length} attached file${attachments.length === 1 ? '' : 's'}`);
    });
    return;
  }
  // Export Selected: a content pack (.json) for any of Entities/Guide/
  // Journal entries, and/or the Journal as plain text (.txt) — the
  // Journal drawer's old Export button, now one more option here.
  // Images only: every gallery image with its bytes, to carry them to a
  // device or campaign that has the records but not the files.
  if (hit('[data-export-image-pack]')) {
    const pack = exportImagePack(store.get(), store.blobDataUrl);
    if (!pack.images.length) return toast(pack.missing ? 'None of this campaign’s images are on this device' : 'This campaign has no images');
    download(`${exportFilePrefix()}-images-${stamp()}.json`, JSON.stringify(pack));
    return toast(`Exported ${pack.images.length} image${pack.images.length === 1 ? '' : 's'}${pack.missing ? `; ${pack.missing} aren’t on this device and were left out` : ''}`);
  }
  if (hit('[data-export-content-pack]')) {
    const { journalText, ...packFlags } = contentPackFlags;
    const wantsPack = packFlags.entities || packFlags.guide || packFlags.journal;
    if (!wantsPack && !journalText) return toast('Select at least one section to export');
    if (wantsPack) {
      const pack = exportContentPack(store.get(), { ...packFlags, images: packFlags.entities && packFlags.images, lookup: store.blobDataUrl });
      download(`${exportFilePrefix()}-content-pack-${stamp()}.json`, JSON.stringify(pack, null, 2));
      if (pack.images) toast(`Exported with ${pack.images.length} image${pack.images.length === 1 ? '' : 's'}${pack.imagesMissing ? `; ${pack.imagesMissing} aren’t on this device and were left out` : ''}`);
    }
    if (journalText) exportJournal();
    return;
  }
  // The Navigator's Generators: each result goes to the Journal AND is
  // appended to the Navigator's Scene Summary (appendToSceneSummary).
  if (hit('[data-generate-mission]')) {
    const text = formatMission(generateMission(store.get()));
    const s = store.get().settings || {};
    const word = isFantasyGenre(s.statRuleset === 'ironsworn' ? 'fantasy' : s.genrePack) ? 'Quest' : 'Mission';
    return navigatorResult(text, word, `${word} generated`);
  }
  // Living Faction Engine Phase C: a hot faction's activity becomes a
  // real, trackable mission (campaign.missions[]) instead of only a
  // Co-Pilot observation — one click, GM still decides whether to hand
  // it to the party (Article II: nothing here auto-assigns anything).
  const generateFactionMission = hit('[data-generate-faction-mission]');
  if (generateFactionMission) {
    const factionId = generateFactionMission.dataset.generateFactionMission;
    store.update((d) => addMission(d, generateMission(d, { factionId, genrePack: store.get().settings.genrePack })));
    return toast('Mission generated — see Factions › History › Missions');
  }
  const missionStatus = hit('[data-mission-status]');
  if (missionStatus) {
    const [missionId, status] = missionStatus.dataset.missionStatus.split('::');
    return store.update((d) => updateMissionStatus(d, missionId, status));
  }
  const missionRemove = hit('[data-mission-remove]');
  if (missionRemove) {
    if (!window.confirm('Delete this mission? This cannot be undone.')) return;
    return store.update((d) => removeMission(d, missionRemove.dataset.missionRemove));
  }

  // --- Faction Conflict (Living Faction Engine, docs/design/faction-
  // conflict-integration-plan.md) — hero-path controls first. ---
  const conflictStartClock = hit('[data-conflict-start-clock]');
  if (conflictStartClock) return store.update((d) => ensureConflictEscalationTrack(d, conflictStartClock.dataset.conflictStartClock));
  const conflictQuickstart = hit('[data-conflict-quickstart]');
  if (conflictQuickstart) {
    const id = conflictQuickstart.dataset.conflictQuickstart;
    return store.update((d) => {
      const seed = generateConflictSeed(d, { genrePack: store.get().settings.genrePack });
      let next = ensureConflictEscalationTrack(d, id);
      next = updateEntity(next, id, { statedCause: seed.statedCause, rootCause: seed.rootCause, causeGapHook: seed.causeGapHook, thirdPartyCasualty: seed.thirdPartyCasualty });
      if (seed.sessionHook) next = addConflictSessionHook(next, id, seed.sessionHook);
      return next;
    });
  }
  const hookAdd = hit('[data-conflict-hook-add]');
  if (hookAdd) {
    const id = hookAdd.dataset.conflictHookAdd;
    const input = root.querySelector(`[data-conflict-hook-input="${id}"]`);
    const text = input && input.value;
    if (!text) return;
    input.value = '';
    return store.update((d) => addConflictSessionHook(d, id, text));
  }
  const hookRemove = hit('[data-conflict-hook-remove]');
  if (hookRemove) {
    const [id, hookId] = hookRemove.dataset.conflictHookRemove.split('::');
    return store.update((d) => removeConflictSessionHook(d, id, hookId));
  }
  const depthToggle = hit('[data-conflict-depth-toggle]');
  if (depthToggle) {
    const id = depthToggle.dataset.conflictDepthToggle;
    expandedConflictDepth = new Set(expandedConflictDepth);
    if (expandedConflictDepth.has(id)) expandedConflictDepth.delete(id); else expandedConflictDepth.add(id);
    return renderDrawerBody();
  }
  const factAdd = hit('[data-conflict-fact-add]');
  if (factAdd) {
    const id = factAdd.dataset.conflictFactAdd;
    const summaryInput = root.querySelector(`[data-conflict-fact-summary="${id}"]`);
    const consequenceInput = root.querySelector(`[data-conflict-fact-consequence="${id}"]`);
    const summary = summaryInput && summaryInput.value;
    if (!summary) return;
    const consequence = consequenceInput && consequenceInput.value;
    if (summaryInput) summaryInput.value = '';
    if (consequenceInput) consequenceInput.value = '';
    return store.update((d) => addConflictIrreversibleFact(d, id, summary, consequence));
  }
  const postureRemove = hit('[data-conflict-posture-remove]');
  if (postureRemove) {
    const [id, factionId] = postureRemove.dataset.conflictPostureRemove.split('::');
    return store.update((d) => removeConflictFactionPosture(d, id, factionId));
  }
  const asymmetryAdd = hit('[data-conflict-asymmetry-add]');
  if (asymmetryAdd) return store.update((d) => updateConflictInformationAsymmetry(d, asymmetryAdd.dataset.conflictAsymmetryAdd, {}));
  const asymmetryReveal = hit('[data-conflict-asymmetry-reveal]');
  if (asymmetryReveal) return store.update((d) => revealConflictInformationAsymmetry(d, asymmetryReveal.dataset.conflictAsymmetryReveal));
  const asymmetryClear = hit('[data-conflict-asymmetry-clear]');
  if (asymmetryClear) return store.update((d) => clearConflictInformationAsymmetry(d, asymmetryClear.dataset.conflictAsymmetryClear));
  // Faction Turn × Conflict escalation suggestions (docs/adr/0036
  // follow-up) — computed right after a commit (see data-faction-events-
  // commit above); Escalate applies it (starting the clock first if the
  // GM never had — advancing a conflict they're now confirming matters
  // implies they want it tracked), Dismiss just clears the prompt. Either
  // way the suggestion is removed from the list once acted on.
  const escalationApply = hit('[data-conflict-escalation-apply]');
  if (escalationApply) {
    const [conflictId, eventId] = escalationApply.dataset.conflictEscalationApply.split('::');
    conflictEscalationSuggestions = conflictEscalationSuggestions.filter((s) => !(s.conflictId === conflictId && s.eventId === eventId));
    return store.update((d) => {
      const next = ensureConflictEscalationTrack(d, conflictId);
      const track = getConflictEscalationTrack(next, conflictId);
      return track ? advanceThread(next, track.id, 1) : next;
    });
  }
  const escalationDismiss = hit('[data-conflict-escalation-dismiss]');
  if (escalationDismiss) {
    const [conflictId, eventId] = escalationDismiss.dataset.conflictEscalationDismiss.split('::');
    conflictEscalationSuggestions = conflictEscalationSuggestions.filter((s) => !(s.conflictId === conflictId && s.eventId === eventId));
    return render();
  }
  // Settings > General's "Available Packs" (direct follow-up request) —
  // a manifest-listed content pack, fetched then handed straight to
  // domain/contentPack.js's own importContentPack (no dedup, same
  // always-additive posture the manual file-picker import already has).
  const contentPackImportBtn = hit('[data-content-pack-import]');
  if (contentPackImportBtn) {
    const packId = contentPackImportBtn.dataset.contentPackImport;
    const entry = CONTENT_PACKS_MANIFEST.find((p) => p.id === packId);
    if (!entry || contentPackImporting.has(packId)) return;
    // Into the campaign Settings → Campaigns is configuring (configCampaignId),
    // and only while that campaign uses the pack's book (isPackInUse).
    const campaignId = configCampaignId();
    const target = store.peekCampaign(campaignId) || store.get();
    if (!isPackInUse(target.settings, entry)) return toast(`${entry.title} needs its book in use in this campaign (Settings › Modules)`);
    contentPackImporting = new Set(contentPackImporting).add(packId);
    renderDrawerBody();
    let importedCount = 0;
    fetchJsonPack(entry.file)
      .then((pack) => store.updateCampaign(campaignId, (d) => {
        const before = (d.entities?.items || []).length;
        const next = importContentPack(d, pack, { packId });
        importedCount = (next.entities?.items || []).length - before;
        return next;
      }))
      .then(() => {
        contentPackImporting = new Set(contentPackImporting); contentPackImporting.delete(packId);
        renderDrawerBody();
        const owned = countSourcePackEntities(store.peekCampaign(campaignId) || store.get(), packId);
        toast(importedCount ? `${importedCount} entit${importedCount === 1 ? 'y' : 'ies'} imported` : owned ? `${entry.title} was already imported: it can be removed now` : 'Nothing to import');
      })
      .catch((err) => {
        contentPackImporting = new Set(contentPackImporting); contentPackImporting.delete(packId);
        renderDrawerBody();
        toast(`Import failed — ${err.message}`);
      });
    return;
  }
  // Settings -> Campaigns -> Source Data: one data pack (a Hostile zone
  // file) at a time into this campaign — importHostileLocations dedups by
  // name, so re-running one is harmless.
  const dataPackImportBtn = hit('[data-data-pack-import]');
  if (dataPackImportBtn) {
    const packId = dataPackImportBtn.dataset.dataPackImport;
    const entry = CONTENT_PACKS_MANIFEST.find((pk) => pk.id === packId && pk.kind === 'data-pack');
    if (!entry || dataPackImporting.has(packId)) return;
    dataPackImporting = new Set(dataPackImporting).add(packId);
    renderDrawerBody();
    const done = () => { dataPackImporting = new Set(dataPackImporting); dataPackImporting.delete(packId); renderDrawerBody(); };
    const campaignId = configCampaignId();
    let createdCount = 0;
    fetchHostileLocationsPack(['./' + entry.file])
      .then((pack) => store.updateCampaign(campaignId, (d) => {
        const r = importHostileLocations(d, pack);
        createdCount = r.createdIds.length;
        // The zone's own zone/stars/worlds belong to it (not the bases,
        // which every zone shares), so Remove takes out just this zone.
        const names = [...(pack.zones || []), ...(pack.stars || []), ...(pack.locations || [])].map((x) => x && x.name);
        return stampSourcePackByName(r.campaign, names, 'location', packId);
      }))
      .then(() => {
        done();
        toast(createdCount ? `${createdCount} location(s) imported from ${entry.title}` : `${entry.title} is already up to date — nothing new to import`);
      })
      .catch((err) => { done(); toast(`Import failed — ${err.message}`); });
    return;
  }
  // Source Data's Remove (direct request, 2026-11-09): once a pack is in the
  // campaign its Import becomes Remove, which deletes every entity that came
  // from it (sourcePack), so a campaign that drops a book or supplement can
  // shed its records. Asks first; offered even after the book stops being in
  // use, since that's exactly when it's wanted.
  const packRemoveBtn = hit('[data-source-pack-remove]');
  if (packRemoveBtn) {
    const packId = packRemoveBtn.dataset.sourcePackRemove;
    const entry = CONTENT_PACKS_MANIFEST.find((pk) => pk.id === packId);
    const campaignId = configCampaignId();
    const target = store.peekCampaign(campaignId) || store.get();
    const n = countSourcePackEntities(target, packId);
    if (!entry || !n) return;
    if (!window.confirm(`Remove the ${n} record${n === 1 ? '' : 's'} imported from ${entry.title}? Any edits made to them are lost too.`)) return;
    let removed = 0;
    Promise.resolve(store.updateCampaign(campaignId, (d) => { const res = removeSourcePack(d, packId); removed = res.removed; return res.campaign; }))
      .then(() => { renderDrawerBody(); toast(`${removed} record${removed === 1 ? '' : 's'} removed`); })
      .catch((err) => toast(`Remove failed — ${err.message}`));
    return;
  }
  // Settings -> Licenses (an admin action): Load pulls a sourcebook from the
  // web server into this browser once; after that it's Overwrite, which
  // asks first and replaces the same stored copy (same blob-store key —
  // never a second one). "Load all" pulls a license's not-yet-stored books
  // one at a time. A downloaded book then shows in the Docs library of every
  // campaign whose profile uses that game.
  const licenseDocLoadBtn = hit('[data-license-doc-load], [data-license-doc-reload]');
  if (licenseDocLoadBtn) {
    const file = licenseDocLoadBtn.dataset.licenseDocLoad || licenseDocLoadBtn.dataset.licenseDocReload;
    if (refDocBlobKeys.has(file) && !window.confirm(`"${file.split('/').pop()}" is already in this browser. Overwrite it with a fresh copy from the server?`)) return;
    loadLicenseDoc(file);
    return;
  }
  const licenseLoadAllBtn = hit('[data-license-load-all]');
  if (licenseLoadAllBtn) {
    const lic = LICENSES.find((l) => l.id === licenseLoadAllBtn.dataset.licenseLoadAll);
    const files = lic ? lic.docs.filter((f) => !refDocBlobKeys.has(f)) : [];
    (async () => {
      let loaded = 0;
      for (const file of files) if (await loadLicenseDoc(file, { quiet: true })) loaded += 1;
      toast(`${loaded} of ${files.length} ${lic ? lic.label : ''} sourcebook(s) loaded into this browser`);
    })();
    return;
  }
  if (hit('[data-advance-faction-turns]')) {
    let rumorCount = 0;
    let text = '';
    store.update((d) => {
      const r = advanceFactionTurns(d, { genrePack: store.get().settings.genrePack });
      rumorCount = r.rumors.length;
      text = formatFactionTurnRumors(r.rumors);
      return r.campaign;
    });
    if (!rumorCount) return toast('No factions tracked yet');
    return navigatorResult(text, 'Faction Turn', `${rumorCount} faction(s) acted`);
  }
  if (hit('[data-generate-creature]')) {
    const concept = generateCreatureConcept(store.get());
    if (!hasCreatureConcept(concept)) return toast('This genre pack has no creature tables to roll');
    return navigatorResult(formatCreatureConcept(concept), 'Creature Concept', 'Creature concept generated');
  }
  if (hit('[data-generate-site]')) {
    return navigatorResult(formatSiteConcept(generateSiteConcept(store.get())), 'Site Concept', 'Site concept generated');
  }
  if (hit('[data-generate-seed]')) {
    return navigatorResult(formatAdventureSeed(generateAdventureSeed(store.get())), 'Adventure Seed', 'Adventure seed generated');
  }
  // Co-Pilot's OWN "Need inspiration?" buttons (copilotPanel.js) — distinct
  // data-* from the Journal drawer's identical-looking pair just above
  // (which stays auto-journaling — a GM clicking it from inside the
  // Journal already wants it there, no preview needed). Direct follow-up:
  // Co-Pilot's copy used to also roll straight into the Journal with no
  // review step, unlike every other generator on that panel (Story
  // Options, the Narrative Composer). Now the roll lands in ephemeral
  // `inspirationDrafts` (never persisted) and renders as an editable
  // draft card right where the button was clicked; the GM edits/copies/
  // sends it explicitly, or dismisses it — same "preview, then explicit
  // commit" posture as the Narrative Composer's own Copy/Send.
  if (hit('[data-generate-site-draft]')) {
    inspirationDrafts.site = formatSiteConcept(generateSiteConcept(store.get()));
    return render();
  }
  if (hit('[data-generate-seed-draft]')) {
    inspirationDrafts.seed = formatAdventureSeed(generateAdventureSeed(store.get()));
    return render();
  }
  const inspirationCopy = hit('[data-inspiration-copy]');
  if (inspirationCopy) {
    const kind = inspirationCopy.dataset.inspirationCopy;
    const draft = inspirationDrafts[kind];
    if (!draft) return;
    navigator.clipboard.writeText(draft).then(() => toast('Copied'), () => toast('Could not copy'));
    return;
  }
  const inspirationJournal = hit('[data-inspiration-journal]');
  if (inspirationJournal) {
    const kind = inspirationJournal.dataset.inspirationJournal;
    const draft = inspirationDrafts[kind];
    if (!draft) return;
    inspirationDrafts[kind] = null;
    store.update((d) => addNote(d, draft, kind === 'site' ? 'Site Concept' : 'Adventure Seed'));
    return toast('Added to Journal');
  }
  const inspirationDismiss = hit('[data-inspiration-dismiss]');
  if (inspirationDismiss) {
    inspirationDrafts[inspirationDismiss.dataset.inspirationDismiss] = null;
    return render();
  }
  // WHY's Story Options (storyOptionsBlock, workspace/index.js, and the
  // Co-Pilot panel's condensed storyOptionsCard — docs/adr/0039) — 🔮 rolls
  // the option's linked Oracle table for real inspiration (the same
  // rollOracle every other roll-and-log button in this app uses); ＋
  // Journal recomputes buildStoryOptions (deterministic given current
  // campaign state, so re-finding the same option by id is safe — a
  // generous limit so an option pushed past the display cap by dismissals
  // is still found) and drops its label+detail straight into the session
  // log. Both count as "accept" (docs/adr/0039 Phase 2: accept/dismiss
  // tracking, mirroring ADR 0036's dismissible-suggestion pattern) — the
  // GM DID something with it, so it's added to dismissedStoryOptionIds the
  // same as an explicit ✕ would, making room for the next-ranked option.
  // Neither ever applies anything to the campaign beyond the roll/note
  // itself (Article II).
  const storyOptionRoll = hit('[data-story-option-roll]');
  if (storyOptionRoll) {
    const path = storyOptionRoll.dataset.storyOptionRoll.split('>');
    const optionId = storyOptionRoll.dataset.storyOptionId;
    if (optionId) dismissedStoryOptionIds.add(optionId);
    (async () => {
      const forced = await resolveOracleDiceIndex(path);
      let text = '';
      store.update((d) => { const r = rollOracle(d, path, { ...forced, genrePack: store.get().settings.genrePack }); text = r.text; return r.campaign; });
      copyOracleResultToSummary(text);
      toast(text || 'Rolled');
    })();
    return;
  }
  const storyOptionDismiss = hit('[data-story-option-dismiss]');
  if (storyOptionDismiss) {
    dismissedStoryOptionIds.add(storyOptionDismiss.dataset.storyOptionDismiss);
    return render();
  }
  const storyOptionJournal = hit('[data-story-option-journal]');
  if (storyOptionJournal) {
    const optionId = storyOptionJournal.dataset.storyOptionJournal;
    const option = buildStoryOptions(store.get(), { limit: 20 }).find((o) => o.id === optionId);
    if (!option) return;
    dismissedStoryOptionIds.add(optionId);
    store.update((d) => addNote(d, `${option.label}: ${option.detail}`, 'Story Option'));
    return toast('Added to Journal');
  }
  // WHAT's "Suggest oracles" (direct follow-up request) — draws a fresh
  // set (session.js's drawSuggestedOracles, customized from Intent + Scene
  // Details, each item already carrying its own target field) and pushes
  // it as a new entry onto the Advisor's Suggested oracles history stack;
  // see onChange below for the automatic re-draw+push on Intent/Scene-
  // Details change.
  const suggestOracles = hit('[data-suggest-oracles]');
  if (suggestOracles) {
    const doc = store.get();
    pushSuggestedOracleEntry(`WHAT: ${doc.context?.what?.intent || 'no Intent set'}`, drawSuggestedOracles(doc));
    return render();
  }
  // WHERE's Location details "Regional faction activity" 💡 (direct
  // follow-up request) — same push-a-new-entry shape as WHAT's trigger
  // above, scoped to a fixed #faction/#agenda draw for the one Location
  // this expand belongs to.
  const suggestFactionOracles = hit('[data-suggest-faction-oracles]');
  if (suggestFactionOracles) {
    const doc = store.get();
    const loc = getEntity(doc, suggestFactionOracles.dataset.suggestFactionOracles);
    pushSuggestedOracleEntry(`Regional faction activity — ${loc ? loc.name || 'Unnamed' : 'location'}`, drawFactionActivityOracles(doc));
    return render();
  }
  // Advisor stage-then-apply mechanic, shared by every Advisor oracle chip
  // now (audited/unified — direct follow-up request: "clicking the
  // checkmark to add it to the Composer actually has a field associated
  // to it... if no Composer field is mapped, then paste it to the
  // Journal"). Every roll stages into advisorOracleResults first (never
  // committing anywhere on its own); the accept handler below decides
  // where the checkmark actually sends it.
  const advisorRoll = hit('[data-advisor-oracle-roll]');
  if (advisorRoll) {
    const path = advisorRoll.dataset.advisorOracleRoll.split('>');
    const resultKey = advisorRoll.dataset.advisorResultKey;
    let text = '';
    store.update((d) => { const r = rollOracle(d, path, { toJournal: false, genrePack: store.get().settings.genrePack }); text = r.text; return r.campaign; });
    advisorOracleResults[resultKey] = text;
    return render();
  }
  const advisorAccept = hit('[data-advisor-result-accept]');
  if (advisorAccept) {
    const resultKey = advisorAccept.dataset.advisorResultAccept;
    const target = advisorAccept.dataset.advisorDraftTarget;
    const text = advisorOracleResults[resultKey];
    if (text) {
      // Copied here rather than at the roll: a staged result can still be
      // re-rolled away, so only the one the GM keeps reaches the summary.
      // In the Navigator, the kept result goes to the Encounter's notes.
      const where = advisorAccept.closest('.nav-inspiration') ? appendToEncounterNotes(text) : '';
      if (where) toast(`Added to ${where}`);
      else if (target === 'journal') {
        // No Composer field is mapped for this one (e.g. WHERE's Regional
        // faction activity) — the checkmark files it straight to the
        // Journal instead, same as any other oracle roll in this app.
        store.update((d) => addNote(d, text, 'Advisor'));
        toast('Added to Journal');
      } else {
        const current = advisorDrafts[target] || '';
        advisorDrafts[target] = current ? `${current}\n${text}` : text;
      }
      delete advisorOracleResults[resultKey];
    }
    return render();
  }
  const advisorApply = hit('[data-advisor-draft-apply]');
  if (advisorApply) {
    const target = advisorApply.dataset.advisorDraftApply;
    const text = (advisorDrafts[target] || '').trim();
    if (!text || !SUGGEST_ORACLES_SCENE_FIELDS.includes(target)) return;
    const sceneId = currentSceneId();
    if (!sceneId) return toast('No active scene to apply to yet');
    // Cleared BEFORE store.update (not after) — store.update's own notify()
    // re-renders synchronously, so clearing afterward would apply to a
    // render that already happened, leaving the stale text visibly stuck
    // in the textarea until some LATER unrelated render caught up.
    advisorDrafts[target] = '';
    store.update((d) => {
      const scene = (d.scenes || []).find((s) => s.id === sceneId);
      const current = (scene && scene[target]) || '';
      return updateSceneField(d, sceneId, target, current ? `${current}\n${text}` : text);
    });
    return toast(`Applied to ${SCENE_FIELD_LABELS[target] || target}`);
  }
  const advisorConsequenceDrawBtn = hit('[data-advisor-consequence-draw]');
  if (advisorConsequenceDrawBtn) {
    advisorConsequenceDraw = drawConsequenceOracles(store.get());
    return render();
  }
  // Story Dashboard's Narrative Composer (docs/adr/0040 Phase 12b) — Copy/
  // Send to Journal act on whatever's CURRENTLY shown (currentSceneSummary,
  // below — the GM's own edited override once one exists, else the live
  // recompute), same "what you see is what you get" the field's own edit
  // commit and Clear/Reload all share.
  const composerCopy = hit('[data-composer-copy]');
  if (composerCopy) {
    const draft = currentSceneSummary();
    if (!draft) return toast('Nothing to copy yet');
    navigator.clipboard.writeText(draft).then(() => toast('Copied'), () => toast('Could not copy'));
    return;
  }
  const composerJournal = hit('[data-composer-journal]');
  if (composerJournal) {
    // The Navigator's Encounter Notes go with the summary (direct request,
    // 2026-12-30).
    blurActiveField();
    const notesFor = composerJournal.dataset.composerJournal;
    const enc = notesFor ? getEntity(store.get(), notesFor) : null;
    const notes = String((enc && enc.journalNotes) || '').trim();
    const draft = [currentSceneSummary(), notes ? `Notes: ${notes}` : ''].filter(Boolean).join('\n\n');
    if (!draft) return toast('Nothing to send yet');
    store.update((d) => addNote(d, draft, 'Navigator'));
    // The Navigator's "add to Journal" button also opens the Journal drawer
    // into the tab group, so the GM sees the note land (design/UX-ROADMAP.md
    // Step 2/3's Navigator spec) — not just a toast with no visible result.
    openDrawerTab('journal');
    render();
    return toast('Added to Journal');
  }
  // Direct follow-up request: Clear blanks the field; Reload explicitly
  // re-pulls the CURRENT live WHO/WHERE/Story-Options recompute into it —
  // both set a real override (not null), so neither one re-arms perpetual
  // auto-tracking (see sceneSummaryOverride's own declaration comment for
  // why that matters). Scene Summary can render in EITHER the always-
  // visible .mc-workspace OR a drawer-panel tab depending on viewport tier
  // (same as data-story-option-select just above, the closest existing
  // precedent) — a full render() covers both, where renderDrawerBody()
  // alone would only cover the latter.
  if (hit('[data-composer-clear]')) { sceneSummaryOverride = ''; return render(); }
  if (hit('[data-composer-reload]')) {
    sceneSummaryOverride = composeNarrativeDraft(store.get(), { selectedOptionIds: Array.from(selectedStoryOptionIds) });
    return render();
  }

  // --- WHO's scene-scoped NPC cards + WHERE's Location Details (docs/adr/
  // 0041 Phase 13a/13b) ---
  const sceneNpcToggle = hit('[data-scene-npc-toggle]');
  if (sceneNpcToggle) {
    const id = sceneNpcToggle.dataset.sceneNpcToggle;
    if (expandedSceneNpcs.has(id)) expandedSceneNpcs.delete(id); else expandedSceneNpcs.add(id);
    return render();
  }
  const sceneNpcRoll = hit('[data-scene-npc-roll]');
  if (sceneNpcRoll) {
    const [npcId, field] = sceneNpcRoll.dataset.sceneNpcRoll.split('::');
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return rollFieldsIntoSummary(
      [npcFieldRoll(sceneId, npcId, field)],
      (d) => rollNpcSceneField(d, sceneId, npcId, field, { genrePack: store.get().settings.genrePack }),
    );
  }
  // Composer's NPC scene-field popup "roll all" (direct follow-up
  // request): a double-dice button, right-aligned just left of the
  // collapse arrow, populates every one of the 5 oracle-seedable fields in
  // one click instead of five individual 🎲 clicks — same
  // rollNpcSceneField each field's own button already calls, just looped
  // over all five keys inside one store.update so it's a single undo step.
  const sceneNpcRollAll = hit('[data-scene-npc-roll-all]');
  if (sceneNpcRollAll) {
    const npcId = sceneNpcRollAll.dataset.sceneNpcRollAll;
    const sceneId = currentSceneId();
    if (!sceneId) return;
    const fields = ['disposition', 'motivation', 'threatRank', 'challenges', 'opportunities'];
    return rollFieldsIntoSummary(fields.map((field) => npcFieldRoll(sceneId, npcId, field)), (d) => {
      let next = d;
      const genrePack = store.get().settings.genrePack;
      for (const field of fields) {
        next = rollNpcSceneField(next, sceneId, npcId, field, { genrePack });
      }
      return next;
    });
  }
  // "✕" on an NPC scene-detail oracle field (Disposition/Motivation/...,
  // direct follow-up request) — blanks it the same way clearing the input
  // by hand and blurring would (editNpcSceneField already handles writing
  // an edit back through oracles.overrides only when the prior value came
  // from a roll).
  const sceneNpcFieldClear = hit('[data-scene-npc-field-clear]');
  if (sceneNpcFieldClear) {
    const [npcId, field] = sceneNpcFieldClear.dataset.sceneNpcFieldClear.split('::');
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => editNpcSceneField(d, sceneId, npcId, field, ''));
  }
  const protagonistRemove = hit('[data-scene-protagonist-remove]');
  if (protagonistRemove) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => removeSceneProtagonist(d, sceneId, protagonistRemove.dataset.sceneProtagonistRemove));
  }
  const antagonistRemove = hit('[data-scene-antagonist-remove]');
  if (antagonistRemove) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => removeSceneAntagonist(d, sceneId, antagonistRemove.dataset.sceneAntagonistRemove));
  }
  const bystanderRemove = hit('[data-scene-bystander-remove]');
  if (bystanderRemove) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => removeSceneBystander(d, sceneId, bystanderRemove.dataset.sceneBystanderRemove));
  }
  const sceneAssetRemove = hit('[data-scene-asset-remove]');
  if (sceneAssetRemove) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => removeSceneAsset(d, sceneId, sceneAssetRemove.dataset.sceneAssetRemove));
  }
  const locationRemove = hit('[data-scene-location-remove]');
  if (locationRemove) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => removeSceneLocation(d, sceneId, locationRemove.dataset.sceneLocationRemove));
  }
  // Advisor's "Located at <Location>" proximity card (direct follow-up
  // request — click-to-add, confirmed over drag-and-drop) — an NPC found
  // there (or under a sub-location, iteratively) routes the same way
  // Introduce NPC's create path already does (#character -> Protagonists,
  // else Antagonists); a sub-location adds straight to Location details
  // via the same addSceneLocation dedup (scenes.js) as the "Pick location"
  // picker.
  const proximityAddNpc = hit('[data-proximity-add-npc]');
  if (proximityAddNpc) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    const id = proximityAddNpc.dataset.proximityAddNpc;
    const npc = getEntity(store.get(), id);
    const isCharacter = npc && hasCharacterTag(npc);
    return store.update((d) => placeSceneActor(d, sceneId, isCharacter ? 'protagonist' : 'antagonist', id));
  }
  const proximityAddLocation = hit('[data-proximity-add-location]');
  if (proximityAddLocation) {
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => addSceneLocation(d, sceneId, proximityAddLocation.dataset.proximityAddLocation));
  }
  // Collapse toggle shared by all five WHO thumbnail groups (Protagonists/
  // Antagonists/Bystanders/Factions active nearby/Assets present, direct
  // follow-up request) — one ephemeral Set, keyed by a stable per-group
  // string (workspace/index.js's group()), default expanded (matching
  // every group's prior always-expanded behavior).
  const actorGroupToggle = hit('[data-actor-group-toggle]');
  if (actorGroupToggle) {
    const key = actorGroupToggle.dataset.actorGroupToggle;
    if (collapsedActorGroups.has(key)) collapsedActorGroups.delete(key); else collapsedActorGroups.add(key);
    return render();
  }
  // Shared "+" entity picker overlay — WHO's Actors (workspace/index.js's
  // npcSceneGroupsBlock, one per group: NPCs filtered by #character tag)
  // and WHERE's Location details rows (whereLocationHierarchyBlock).
  // data-entity-picker-open carries a bare mode
  // ('protagonist'|'antagonist'|'bystander'|'asset', WHO — implicit
  // entityType 'npc'/'asset', scoped to the current scene), the literal
  // "location-current" (WHERE — any Location not already in the scene's
  // curated list, one per #district/#site/etc. tag — addSceneLocation),
  // or "system" (WHERE's System row). Colony-Base/District's own
  // dedicated "location:<mode>:<locId>" compound-value picker mode is
  // retired (direct follow-up request — "just one (+) like the approach
  // for NPCs") in favor of the same location-current mechanism handling
  // every type generically; colonyBaseId/districtId stay declared-but-
  // inert on the entity (migration rule 5), just no longer read/written
  // by this UI.
  const entityPickerOpenBtn = hit('[data-entity-picker-open]');
  if (entityPickerOpenBtn) {
    const raw = entityPickerOpenBtn.dataset.entityPickerOpen;
    // Direct follow-up request: "when the Crew Roster has no records and a
    // '+Crew' is clicked, a one time prompt asks to load all Party
    // members." Fires only while the roster is actually empty — successfully
    // adding any row (via this bulk load, or the normal picker below) means
    // it won't come back on a later click, which is what makes it "one
    // time" without needing a separate persisted dismissal flag. Declining
    // (or there being no Party members yet to offer) falls through to the
    // normal "pick any NPC" picker unchanged.
    if (raw === 'colony-crew' && listCrewRows(store.get()).length === 0) {
      const members = listPartyMembers(store.get());
      if (members.length && window.confirm(`Load all ${members.length} Party member${members.length === 1 ? '' : 's'} into the Crew Roster?`)) {
        store.update((d) => syncCrewRosterWithParty(d));
        return toast('Crew Roster loaded from Party');
      }
    }
    entityPicker = raw === 'asset'
      ? { entityType: 'asset', mode: 'asset', scope: null, query: '' }
      // Direct follow-up request: "Use just one '+' selector for Shared
      // Assets that pops up a picker that asks to create or filter on
      // Vehicle, item or assets" — replaces the old 3 separate "+Vehicle"/
      // "+Item"/"+Asset" chips with one that opens this kind-choice step
      // first (renderEntityPickerOverlay's own party-shared-asset mode
      // branch); picking a kind there swaps entityPicker to the
      // corresponding party-vehicle/party-item/party-asset mode below,
      // completely unchanged from how those 3 buttons used to work.
      : raw === 'party-shared-asset' || raw === 'party-storage-asset'
        ? { entityType: 'party-shared-asset', mode: 'party-shared-asset', scope: null, query: '', storage: raw === 'party-storage-asset' }
      : raw === 'party-vehicle'
        ? { entityType: 'party-vehicle', mode: 'party-vehicle', scope: null, query: '' }
        : raw === 'party-item'
          ? { entityType: 'party-item', mode: 'party-item', scope: null, query: '' }
          : raw === 'party-asset'
            ? { entityType: 'party-asset', mode: 'party-asset', scope: null, query: '' }
        : raw === 'party-starship'
          ? { entityType: 'party-starship', mode: 'party-starship', scope: null, query: '' }
          : raw === 'colony-crew'
          ? { entityType: 'colony-crew', mode: 'colony-crew', scope: null, query: '' }
          : raw === 'combat-tracker'
            ? { entityType: 'combat-tracker', mode: 'combat-tracker', scope: null, query: '' }
          : raw.startsWith('colony-crew-assign::')
            ? { entityType: 'colony-crew-assign', mode: 'colony-crew-assign', scope: raw.slice('colony-crew-assign::'.length), query: '' }
          : raw === 'what-conflict'
            ? { entityType: 'what-conflict', mode: 'what-conflict', scope: null, query: '' }
            : raw === 'location-current'
              ? { entityType: 'location-current', mode: 'current', scope: null, query: '' }
              : raw === 'system'
                ? { entityType: 'system', mode: 'system', scope: null, query: '' }
                : raw === 'composer-faction'
                  ? { entityType: 'composer-faction', mode: 'composer-faction', scope: null, query: '' }
                : raw.startsWith('conflict-faction:')
                  ? { entityType: 'conflict-faction', mode: 'conflict-faction', scope: raw.slice('conflict-faction:'.length), query: '' }
                : raw.startsWith('fx-face:')
                  ? { entityType: 'fx-face', mode: 'fx-face', scope: raw.slice('fx-face:'.length), query: '' }
                : raw.startsWith('faction-conflict-side:')
                  ? { entityType: 'faction-conflict-side', mode: 'faction-conflict-side', scope: raw.slice('faction-conflict-side:'.length), query: '' }
                : raw.startsWith('where-faction-link:')
                  ? { entityType: 'where-faction-link', mode: 'link', scope: raw.slice('where-faction-link:'.length), query: '' }
                  : raw.startsWith('colony-encounter::')
                    ? { entityType: 'colony-encounter', mode: 'colony-encounter', scope: raw.slice('colony-encounter::'.length), query: '' }
                    : raw.startsWith('contract-patron::')
                      ? { entityType: 'contract-patron', mode: 'contract-patron', scope: raw.slice('contract-patron::'.length), query: '' }
                      : { entityType: 'npc', mode: raw, scope: null, query: '' };
    showEntityPicker();
    return;
  }
  const entityPickerCloseBtn = hit('[data-entity-picker-close]');
  if (entityPickerCloseBtn) { entityPicker = null; return renderEntityPickerOverlay(); }
  if (hit('[data-contract-patron-clear]') && entityPicker && entityPicker.entityType === 'contract-patron') {
    const contractId = entityPicker.scope;
    entityPicker = null;
    renderEntityPickerOverlay();
    return store.update((d) => updateContract(d, contractId, { patronId: '' }));
  }
  // WHO header's "Add NPC" picker's own second step (renderEntityPickerOverlay's
  // pendingEntityId branch) — commits the stashed pick/create to whichever
  // scene role the GM actually chose.
  const whoAddNpcRole = hit('[data-who-add-npc-role]');
  if (whoAddNpcRole) {
    const role = whoAddNpcRole.dataset.whoAddNpcRole;
    const npcId = entityPicker && entityPicker.pendingEntityId;
    const justCreated = !!(entityPicker && entityPicker.justCreated);
    const sceneId = currentSceneId();
    entityPicker = null;
    if (npcId && sceneId) store.update((d) => addNpcToSceneRole(d, sceneId, npcId, role, justCreated));
    return renderEntityPickerOverlay();
  }
  // Shared Assets' own "+" picker's first step (renderEntityPickerOverlay's
  // party-shared-asset mode branch) — swaps to whichever kind the GM
  // picked, which the existing party-vehicle/party-item/party-asset
  // candidate/create/commit logic (all unchanged) takes over from there.
  const partySharedAssetKind = hit('[data-party-shared-asset-kind]');
  if (partySharedAssetKind) {
    const kind = partySharedAssetKind.dataset.partySharedAssetKind;
    entityPicker = { entityType: `party-${kind}`, mode: `party-${kind}`, scope: null, query: '', storage: !!(entityPicker && entityPicker.storage) };
    return renderEntityPickerOverlay();
  }
  // Lifeform Encounters picker's own "Create New Lifeform" row (direct
  // follow-up request) — closes the picker and opens the same "type a
  // name, commit" inline prompt thread-add/expedition-add/battlemap-add
  // already use; commitInlinePrompt's own 'colony-encounter-lifeform-create'
  // case is what actually runs the Generating Lifeforms (p.146) roll.
  const lifeformGenerateBtn = hit('[data-lifeform-generate]');
  if (lifeformGenerateBtn) {
    const rowId = lifeformGenerateBtn.dataset.lifeformGenerate;
    entityPicker = null;
    renderEntityPickerOverlay();
    openInlinePrompt('colony-encounter-lifeform-create', {
      label: 'Lifeform name', placeholder: "e.g. Turbostone", meta: { rowId },
      anchorRect: lifeformGenerateBtn.getBoundingClientRect(),
    });
    return;
  }
  // Direct follow-up request: "Include a create Location entity icon in
  // the list window when the location button is selected and the option
  // list pops up" — creates a blank Location entity, links it to the hex
  // this picker was opened for, then opens the Entity Editor with the name
  // field focused. Mirrors data-where-add-location's own create-a-new-
  // Location flow (creates, then jumps straight to naming it) rather than
  // the Lifeform picker's inline-name-prompt-first flow above, since a
  // Location has no roll to perform first — nothing to ask for before
  // creating it.
  if (hit('[data-hexcrawl-location-create]')) {
    const picker = entityPicker;
    entityPicker = null;
    renderEntityPickerOverlay();
    if (!picker || !picker.scope) return;
    const { mapId, q, r, kind } = picker.scope;
    // Placed from the Locations menu: named and tagged for the type picked
    // ("Town"), and the hex remembers the type for its centre icon.
    const kindLabel = kind ? ((findHexcrawlThreat(kind) || {}).label || '') : '';
    let newId = null;
    store.update((d) => {
      const made = createEntity(d, { type: 'location', name: kindLabel });
      const created = kindLabel ? { id: made.id, campaign: addEntityTag(made.campaign, made.id, kindLabel) } : made;
      newId = created.id;
      // A new Location on a star chart is a system, so the chart takes it.
      const map = getHexMap(created.campaign, mapId);
      const e = created.campaign.entities.items.find((x) => x.id === newId);
      if (map && map.mode === 'starchart' && e) e.tags = [...new Set([...(e.tags || []), 'system'])];
      // It is this hex's wiki page (design/WIKI-ROADMAP.md W3).
      // Placed as a type, the type is its kind instead (setHexLocation).
      if (e && !kind) e.placeKind = 'hex';
      return setHexLocation(created.campaign, mapId, q, r, newId, kind);
    });
    if (newId) {
      openDrawerTab('entity-detail');
      focusInspectorNameNextRender = true;
      store.update((d) => setActiveEntity(d, newId));
    }
    return;
  }
  // LATER direct follow-up request: a filled corner's picker now shows
  // "📂 Open this Encounter" in place of "⚔️ Create New Conflict" whenever
  // it's already linked (renderEntityPickerOverlay's own conflictLinkedEntity
  // check) — this is that button's own click handler, same jump-to-the-
  // entity behavior the corner click itself used to do directly before the
  // picker started opening unconditionally.
  if (hit('[data-hexcrawl-vertex-conflict-open]')) {
    const picker = entityPicker;
    entityPicker = null;
    renderEntityPickerOverlay();
    if (!picker || !picker.scope) return;
    const { mapId, q, r, vertexIndex } = picker.scope;
    const linkedId = getHex(store.get(), mapId, q, r).vertexConflicts[vertexIndex];
    if (!linkedId) return;
    openDrawerTab('entity-detail');
    return store.update((d) => setActiveEntity(d, linkedId));
  }
  // Direct follow-up request: "add a 'remove link to conflict' option to
  // the conflict list similar to 'add conflict' if clicking on a populated
  // conflict icon that is not tied to a conflict entity yet." Clearing
  // means removing the placed Encounter icon itself AND any Conflict it's
  // linked to, same pair of fields (clearHexThreat + clearHexVertexConflict)
  // the map's own arm-then-click-to-remove gesture and Hex Detail's own
  // "✕ Clear" already use — works the same whether or not this corner
  // currently has a link.
  if (hit('[data-hexcrawl-vertex-conflict-unlink]')) {
    const picker = entityPicker;
    entityPicker = null;
    renderEntityPickerOverlay();
    if (!picker || !picker.scope) return;
    const { mapId, q, r, vertexIndex } = picker.scope;
    return store.update((d) => clearHexVertexConflict(clearHexThreat(d, mapId, q, r, vertexIndex), mapId, q, r, vertexIndex));
  }
  // Same follow-up request, generalized: "Include a 'remove link to this
  // [entity type]' like this similarly for all other entity selection
  // lists on the hexmap" — the Location picker's own equivalent. Unlike
  // the corner/Conflict case, this picker only ever opens when the hex has
  // no Location linked yet, so there's nothing to actually clear here
  // today; included anyway for a consistent escape hatch across both
  // hexmap pickers (same posture as clearHexLocation's own Hex Detail
  // "✕ Unlink" row), and it's a real no-op-safe clear either way.
  if (hit('[data-hexcrawl-location-unlink]')) {
    const picker = entityPicker;
    entityPicker = null;
    renderEntityPickerOverlay();
    if (!picker || !picker.scope) return;
    const { mapId, q, r } = picker.scope;
    return store.update((d) => clearHexLocation(d, mapId, q, r));
  }
  // Direct follow-up request: "add a clickable link to each encounter and
  // map it to a Conflict entity record (or option to add a new one)
  // similar to how Location works," THEN a follow-up on that: "When
  // creating a new encounter as a conflict entity, add the type of
  // encounter as a non-editable, protected tag." Creates a blank Conflict,
  // tags it with the encounter's own label (isProtectedEntityTag,
  // drawers/index.js, already treats every Encounter label as protected —
  // no separate flag needed), links it to the vertex, then opens the
  // Entity Editor. Mirrors data-hexcrawl-location-create's own shape
  // almost exactly, plus the one extra tag step.
  if (hit('[data-hexcrawl-vertex-conflict-create]')) {
    const picker = entityPicker;
    entityPicker = null;
    renderEntityPickerOverlay();
    if (!picker || !picker.scope) return;
    const { mapId, q, r, vertexIndex } = picker.scope;
    const hex = getHex(store.get(), mapId, q, r);
    const encounterLabel = (findHexcrawlThreat(hex.threats[vertexIndex]) || {}).label || 'Encounter';
    let newId = null;
    store.update((d) => {
      const created = createEntity(d, { type: 'conflict', name: '' });
      newId = created.id;
      let next = addEntityTag(created.campaign, newId, encounterLabel);
      return setHexVertexConflict(next, mapId, q, r, vertexIndex, newId);
    });
    if (newId) {
      openDrawerTab('entity-detail');
      focusInspectorNameNextRender = true;
      store.update((d) => setActiveEntity(d, newId));
    }
    return;
  }
  const entityPickerSelectBtn = hit('[data-entity-picker-select]');
  if (entityPickerSelectBtn) {
    const id = entityPickerSelectBtn.dataset.entityPickerSelect;
    const picker = entityPicker;
    entityPicker = null;
    return commitEntityPickerPick(picker, id);
  }
  // Direct follow-up request: "for any entity search list (to select an
  // item, location, asset, etc) include a button to add an entity of that
  // type" — creates a blank entity of whatever type THIS picker's own
  // candidate list is drawn from (entityPickerCreateType, below), then
  // runs it through the exact same commitEntityPickerPick wiring a normal
  // pick uses, so the brand-new entity ends up attached exactly where
  // picking an existing one would have. Skipped for the two pickers that
  // already had their own bespoke create row before this request
  // (hexcrawl-location's "Create New Location", colony-encounter's own
  // stat-rolling "Create New Lifeform") — see renderEntityPickerOverlay.
  const entityPickerCreateBtn = hit('[data-entity-picker-create]');
  if (entityPickerCreateBtn) {
    const picker = entityPicker;
    entityPicker = null;
    if (!picker) return renderEntityPickerOverlay();
    // A two-column picker's create buttons each name their type (npc, lifeform).
    const createType = (ENTITY_TYPES.includes(entityPickerCreateBtn.dataset.entityPickerCreate) && entityPickerCreateBtn.dataset.entityPickerCreate) || entityPickerCreateType(picker);
    if (!createType) return renderEntityPickerOverlay();
    let newId = null;
    store.update((d) => {
      const created = createEntity(d, { type: createType, name: '' });
      newId = created.id;
      // Direct follow-up request: "When adding a new vehicle, preassign a
      // tag of 'vehicle'." — party-vehicle's own candidate list (renderEntity
      // PickerOverlay below) only ever shows #vehicle-tagged Asset entities,
      // so a freshly-created one needs this tag immediately, or it would
      // silently fail to appear as "already linked" there despite being
      // linked via sharedAssetIds (commitEntityPickerPick, below) a moment
      // later in this same action. 'system' gets the exact same treatment
      // (direct follow-up request: WHERE's System/Realm "+" now always
      // opens this same generic picker, which needed this to keep tagging
      // a freshly-created System Location #system the way the old bespoke
      // create-flow it replaced always did) — without it, a new System
      // would get wired up for THIS scene via commitEntityPickerPick's own
      // setSceneSystem below, but silently fail to show up as a candidate
      // for any OTHER scene's System picker later.
      if (picker.entityType === 'party-vehicle') return addEntityTag(created.campaign, newId, 'vehicle');
      if (picker.entityType === 'system') return addEntityTag(created.campaign, newId, isSciFiPlaces(store.get().settings) ? 'system' : 'world');
      // Party's ＋: the new NPC is born a Character — #character plus the active
      // profile's character sheet (store.get().settings: this mutator sees the raw doc).
      if (picker.mode === 'party-add-character') return applyNewNpcRoleStatblock(created.campaign, newId, 'character', store.get().settings);
      if (createType === 'faction') {
        const home = encounterHomeFor(store.get(), picker);
        if (home) return updateEntity(created.campaign, newId, { homeworldId: home });
      }
      return created.campaign;
    });
    if (newId) commitEntityPickerPick({ ...picker, justCreated: true }, newId);
    openDrawerTab('entity-detail');
    focusInspectorNameNextRender = true;
    return store.update((d) => setActiveEntity(d, newId));
  }
  // Current Location's System/Star rows (now read-only, relationship-
  // derived) get a "🔗" link instead of a "+" picker — opens that
  // Location's own Entity Editor with the "add relationship" type select
  // focused, so the GM can set up (or fix) the located_at edge directly.
  // No confirm prompt (unlike the old picker-driven missing-relationship
  // flow this replaces) — clicking it is already a deliberate "go set
  // this up" action, not an automatic consequence of an unrelated pick.
  const locEditRel = hit('[data-location-edit-relationships]');
  if (locEditRel) {
    const locId = locEditRel.dataset.locationEditRelationships;
    openDrawerTab('entity-detail');
    focusInspectorRelationshipNextRender = true;
    store.update((d) => setActiveEntity(d, locId));
    return;
  }
  const locationDetailsToggle = hit('[data-location-details-toggle]');
  if (locationDetailsToggle) {
    const id = locationDetailsToggle.dataset.locationDetailsToggle;
    if (expandedLocationDetails.has(id)) expandedLocationDetails.delete(id); else expandedLocationDetails.add(id);
    return render();
  }
  // WHAT's Conflict chips (direct follow-up request: "clicking the chip
  // just opens the box") — toggle only, never opens the Entity Editor;
  // that's the detail box's own title button (data-open-entity) instead.
  const whatConflictToggle = hit('[data-what-conflict-toggle]');
  if (whatConflictToggle) {
    const id = whatConflictToggle.dataset.whatConflictToggle;
    if (expandedWhatConflicts.has(id)) expandedWhatConflicts.delete(id); else expandedWhatConflicts.add(id);
    return render();
  }
  const whatConflictRemove = hit('[data-what-conflict-remove]');
  if (whatConflictRemove) {
    return store.update((d) => removeContextEntity(d, 'what', whatConflictRemove.dataset.whatConflictRemove));
  }
  const locationSensoryRoll = hit('[data-location-sensory-roll]');
  if (locationSensoryRoll) {
    const [locId, field] = locationSensoryRoll.dataset.locationSensoryRoll.split('::');
    return rollFieldsIntoSummary(
      [locationFieldRoll(locId, field, LOCATION_SENSORY_ORACLE_PATH[field])],
      // Uses the place's theme when it has one (domain/placeDetails.js).
      (d) => rollPlaceDetail(d, locId, field, { genrePack: store.get().settings.genrePack }),
    );
  }
  // "✕" on a Location Details sensory field (Sights/Smells/Sounds, direct
  // follow-up request) — same clear-in-place shape as the NPC scene-field
  // "✕" above.
  const locationSensoryClear = hit('[data-location-sensory-clear]');
  if (locationSensoryClear) {
    const [locId, field] = locationSensoryClear.dataset.locationSensoryClear.split('::');
    return store.update((d) => editLocationSensoryField(d, locId, field, ''));
  }
  // Direct follow-up request: "For all fantasy Location entity types,
  // create a robust list of location-defining fields that map to
  // oracles so they can be autopopulated" — drawers/index.js's
  // fantasyLocationFieldsSection, same roll/clear shape as the sensory
  // fields just above (a separate data attribute + domain function pair,
  // not reused, since these are a genre-scoped field set rather than
  // every Location's own always-on sensory flavor).
  const locationFantasyRoll = hit('[data-location-fantasy-roll]');
  if (locationFantasyRoll) {
    const [locId, field] = locationFantasyRoll.dataset.locationFantasyRoll.split('::');
    return rollFieldsIntoSummary(
      [locationFieldRoll(locId, field, LOCATION_FANTASY_FIELD_ORACLE_PATH[field])],
      (d) => rollLocationFantasyField(d, locId, field, { genrePack: store.get().settings.genrePack }),
    );
  }
  const locationFantasyClear = hit('[data-location-fantasy-clear]');
  if (locationFantasyClear) {
    const [locId, field] = locationFantasyClear.dataset.locationFantasyClear.split('::');
    return store.update((d) => editLocationFantasyField(d, locId, field, ''));
  }

  // Campaigns / Ruleset Profile Editor (design/adr/rules-profiles-multi-
  // campaign.md) — campaign switch/rename/delete, profile select/create/
  // rename. Multiple campaigns coexist now, so "New Campaign" (the header
  // switcher's "+ Start New Campaign", data-campaign-switcher-new) no
  // longer destroys the current one — it registers a new one and switches to it.
  const campaignSwitchBtn = hit('[data-campaign-switch]');
  if (campaignSwitchBtn) {
    return store.switchCampaign(campaignSwitchBtn.dataset.campaignSwitch).then(() => toast('Switched campaign'));
  }
  const campaignRenameBtn = hit('[data-campaign-rename]');
  if (campaignRenameBtn) {
    const id = campaignRenameBtn.dataset.campaignRename;
    const current = store.listCampaigns().find((c) => c.id === id);
    return openInlinePrompt('campaign-rename', { label: 'Campaign title', value: current ? current.title : '', meta: { id }, anchorRect: campaignRenameBtn.getBoundingClientRect() });
  }
  // Duplicate Campaign (direct request, 2026-12-28): the new campaign's name
  // first, in the inline prompt; then a backup download and the copy.
  const campaignDuplicateBtn = hit('[data-campaign-duplicate]');
  if (campaignDuplicateBtn) {
    const id = campaignDuplicateBtn.dataset.campaignDuplicate;
    const current = store.listCampaigns().find((c) => c.id === id);
    return openInlinePrompt('campaign-duplicate', { label: 'Name of the copy', value: current ? `${current.title} (copy)` : '', meta: { id }, anchorRect: campaignDuplicateBtn.getBoundingClientRect() });
  }
  // Direct follow-up request: "Add the ability to delete a campaign and all
  // its data. Prompt to backup the data first." Only offered for a
  // non-active campaign (mirrors Switch's own visibility rule — deleting
  // the campaign you're currently looking at is a switch-first operation,
  // not a one-click one) and store.deleteCampaign() itself refuses the
  // active/last-remaining cases too as defense in depth. The backup is an
  // actual downloaded file, not just a warning — window.confirm() gates
  // each step, same "double confirm for something this destructive" shape
  // as restoreBackup's own confirm below.
  const campaignDeleteBtn = hit('[data-campaign-delete]');
  if (campaignDeleteBtn) {
    const id = campaignDeleteBtn.dataset.campaignDelete;
    const entry = store.listCampaigns().find((c) => c.id === id);
    if (!entry || entry.active) return;
    if (!window.confirm(`Delete campaign "${entry.title}" and ALL its data (entities, Journal, scenes — everything)? This cannot be undone.\n\nClick OK to download a backup first, then confirm the final deletion.`)) return;
    return store.exportCampaignById(id).then((json) => {
      if (json) download(`gmatlas-${entry.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-backup-${stamp()}.json`, json);
      if (!window.confirm(`Backup downloaded. Permanently delete "${entry.title}" now? This cannot be undone.`)) return;
      return store.deleteCampaign(id).then((result) => {
        if (result.ok) toast('Campaign deleted');
        else toast((result.error && result.error.message) || 'Delete failed');
      });
    });
  }
  if (hit('[data-profile-create]')) {
    const cloneFromId = currentEditingProfileId();
    return store.createProfile({ name: 'New Profile', cloneFromId }).then(() => {
      // createProfile() appends — the new one is always last.
      const profiles = store.listProfiles();
      settingsSelectedProfileId = profiles.length ? profiles[profiles.length - 1].id : null;
      toast('Profile created');
      render();
    });
  }
  const profileRenameBtn = hit('[data-profile-rename]');
  if (profileRenameBtn) {
    const id = profileRenameBtn.dataset.profileRename;
    const current = store.listProfiles().find((p) => p.id === id);
    return openInlinePrompt('profile-rename', { label: 'Profile name', value: current ? current.name : '', meta: { id }, anchorRect: profileRenameBtn.getBoundingClientRect() });
  }
  // Ruleset Profile Editor Save/Cancel (direct request: edits apply "when
  // the changes are saved") — saveProfileDraft commits the draft to
  // store.updateProfile (every campaign using this profile updates live);
  // cancelProfileDraft discards it, reverting the form to the stored value.
  const profileDraftSaveBtn = hit('[data-profile-draft-save]');
  if (profileDraftSaveBtn) { saveProfileDraft(profileDraftSaveBtn.dataset.profileDraftSave); return; }
  const profileDraftCancelBtn = hit('[data-profile-draft-cancel]');
  if (profileDraftCancelBtn) { cancelProfileDraft(profileDraftCancelBtn.dataset.profileDraftCancel); return; }
  // Turn Step Lists Settings tab (direct follow-up request: "create an
  // inventory of Turn Step List profiles managed in Settings") — a
  // standalone, shared appConfig.turnStepLists inventory, edited INSTANTLY
  // via store.updateAppConfig (no draft/Save/Cancel — that flow is Rules
  // Profile-scoped content only, and these aren't that any more).
  if (hit('[data-turnsteplists-section-toggle]')) { turnStepListsCollapsed = !turnStepListsCollapsed; return renderDrawerBody(); }
  const turnStepMoveToggle = hit('[data-turn-step-move-toggle]');
  if (turnStepMoveToggle) {
    const key = turnStepMoveToggle.dataset.turnStepMoveToggle;
    if (turnStepMoveEditOpen.has(key)) turnStepMoveEditOpen.delete(key); else turnStepMoveEditOpen.add(key);
    return renderDrawerBody();
  }
  const turnStepBranchToggle = hit('[data-turn-step-branch-toggle]');
  if (turnStepBranchToggle) {
    const key = turnStepBranchToggle.dataset.turnStepBranchToggle;
    if (turnStepBranchEditOpen.has(key)) turnStepBranchEditOpen.delete(key); else turnStepBranchEditOpen.add(key);
    return renderDrawerBody();
  }
  const turnStepGroupToggle = hit('[data-turn-step-group-toggle]');
  if (turnStepGroupToggle) {
    const id = turnStepGroupToggle.dataset.turnStepGroupToggle;
    if (expandedTurnStepGroups.has(id)) expandedTurnStepGroups.delete(id); else expandedTurnStepGroups.add(id);
    return renderDrawerBody();
  }
  const turnStepListCreate = hit('[data-turnsteplist-create]');
  if (turnStepListCreate) {
    openInlinePrompt('turnsteplist-create', { label: 'New Turn Step List name', placeholder: 'e.g. My Ruleset', anchorRect: turnStepListCreate.getBoundingClientRect() });
    return;
  }
  const turnStepListRename = hit('[data-turnsteplist-rename]');
  if (turnStepListRename) {
    const id = turnStepListRename.dataset.turnstepListRename;
    const current = (store.get().turnStepLists || []).find((l) => l.id === id);
    openInlinePrompt('turnsteplist-rename', { label: 'Rename Turn Step List', value: current ? current.name : '', meta: { id }, anchorRect: turnStepListRename.getBoundingClientRect() });
    return;
  }
  const turnStepListDelete = hit('[data-turnsteplist-delete]');
  if (turnStepListDelete) {
    const id = turnStepListDelete.dataset.turnstepListDelete;
    const list = (store.get().turnStepLists || []).find((l) => l.id === id);
    if (!window.confirm(`Delete the Turn Step List "${list ? list.name : ''}"? This cannot be undone.`)) return;
    if (editingTurnStepListId === id) editingTurnStepListId = null;
    return store.updateAppConfig((cfg) => deleteTurnStepList(cfg, id));
  }
  const turnStepMove = hit('[data-turn-step-move]');
  if (turnStepMove) {
    const [listId, groupId, index, dir] = turnStepMove.dataset.turnStepMove.split('::');
    return store.updateAppConfig((cfg) => moveTurnStepInList(cfg, listId, groupId, Number(index), Number(dir)));
  }
  const turnStepListLoadDefault = hit('[data-turnsteplist-load-default]');
  if (turnStepListLoadDefault) {
    const [listId, which] = turnStepListLoadDefault.dataset.turnstepListLoadDefault.split('::');
    const seed = which === 'planetfall' ? PLANETFALL_TURN_STEPS : which === 'fiveleagues' ? TURN_STEPS_FIVE_LEAGUES : TURN_STEPS_5PFH;
    return store.updateAppConfig((cfg) => loadDefaultIntoTurnStepList(cfg, listId, seed));
  }
  // "+ Category"/"+ Step" (direct follow-up request: "insert new Turn
  // Steps, assign them to categories... create new categories") — a new
  // step starts blank (no prompt needed — its own textarea, right there in
  // the now-expanded category, is the natural place to type it) but a new
  // category gets a real name up front via the inline prompt, same as
  // every other "name a new thing" action in this app.
  const turnStepGroupAdd = hit('[data-turnstepgroup-add]');
  if (turnStepGroupAdd) {
    openInlinePrompt('turnstepgroup-create', { label: 'New category name', placeholder: 'e.g. Downtime Steps', meta: { listId: turnStepGroupAdd.dataset.turnstepgroupAdd }, anchorRect: turnStepGroupAdd.getBoundingClientRect() });
    return;
  }
  const turnStepGroupRename = hit('[data-turnstepgroup-rename]');
  if (turnStepGroupRename) {
    const [listId, groupId] = turnStepGroupRename.dataset.turnstepgroupRename.split('::');
    const group = ((store.get().turnStepLists || []).find((l) => l.id === listId) || {}).groups?.find((g) => g.id === groupId);
    openInlinePrompt('turnstepgroup-rename', { label: 'Rename category', value: group ? group.label : '', meta: { listId, groupId }, anchorRect: turnStepGroupRename.getBoundingClientRect() });
    return;
  }
  const turnStepAdd = hit('[data-turnstep-add]');
  if (turnStepAdd) {
    const [listId, groupId] = turnStepAdd.dataset.turnstepAdd.split('::');
    expandedTurnStepGroups.add(groupId);
    return store.updateAppConfig((cfg) => addTurnStepToGroup(cfg, listId, groupId, '').appConfig);
  }
  // Crew Tasks Settings tab — same shared draft/Save/Cancel as Turn Step
  // above, reorder/load-default operate on the SAME draft.
  const crewTaskMove = hit('[data-crew-task-move]');
  if (crewTaskMove) {
    const [index, dir] = crewTaskMove.dataset.crewTaskMove.split('::');
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, moveCrewTaskInList(draft, Number(index), Number(dir)));
    return render();
  }
  if (hit('[data-crew-tasks-load-default]')) {
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, loadDefaultCrewTasks(draft, CREW_TASKS_5PFH));
    return render();
  }
  // Colony's Turn Step ◂/▸ (direct follow-up request) — real per-campaign
  // play state, applies instantly like any other campaign data, no draft.
  // Any navigation resets the Crew Tasks box's own ephemeral picks (direct
  // follow-up request) — a fresh visit to dl2 always starts blank.
  if (hit('[data-turn-step-prev]')) {
    return applyTurnStepMutation('colony', retreatTurnStep, t.closest('.workflow-step-card'));
  }
  const turnStepNext = hit('[data-turn-step-next]');
  if (turnStepNext) {
    // Reaching the true end of the workflow (hasNext false — no branchTo,
    // no more steps in the group, empty returnStack) offers to start the
    // next Campaign Turn instead of the button just staying disabled
    // (direct follow-up request). startNextColonyCampaignTurn needs the
    // same turnStepLists overlay withTurnStepListsOverlay gives every
    // other turn-step call, but returns {campaign, turn, changes} rather
    // than a campaign-shaped object — withTurnStepListsOverlay's own strip
    // check would silently no-op against that wrapper shape (it only ever
    // looks for a top-level turnStepLists key), so the overlay/strip is
    // done by hand here instead of reusing that helper.
    const current = getCurrentTurnStep(store.get(), 'colony');
    if (current && !current.hasNext) {
      if (!window.confirm('Do you want to start the next Campaign Turn?')) return;
      return updateAndOpenJournal((d) => {
        const withLists = { ...d, turnStepLists: store.get().turnStepLists || [] };
        const { campaign: resultCampaign, turn, changes } = startNextColonyCampaignTurn(withLists);
        const { turnStepLists, ...clean } = resultCampaign;
        return addNote(clean, formatTurnAdvanceNote(turn, changes), 'Planetfall', { timeline: 'campaign-turn' });
      });
    }
    return applyTurnStepMutation('colony', advanceTurnStep, t.closest('.workflow-step-card'));
  }
  // Starship tab's own Campaign Turn/Turn Step (direct follow-up request:
  // "add a Campaign Turn and Turn Step with 5PFH profile") — same shape as
  // Colony's above, slot 'starship', but startNextStarshipCampaignTurn has
  // no rulebook accrual to apply (a plain, separate counter — direct
  // follow-up request).
  if (hit('[data-starship-turn-step-prev]')) return applyTurnStepMutation('starship', retreatTurnStep, t.closest('.workflow-step-card'));
  const starshipTurnStepNext = hit('[data-starship-turn-step-next]');
  if (starshipTurnStepNext) {
    const current = getCurrentTurnStep(store.get(), 'starship');
    if (current && !current.hasNext) {
      if (!window.confirm('Do you want to start the next Campaign Turn?')) return;
      return updateAndOpenJournal((d) => {
        const withLists = { ...d, turnStepLists: store.get().turnStepLists || [] };
        const { campaign: resultCampaign, turn } = startNextStarshipCampaignTurn(withLists);
        const { turnStepLists, ...clean } = resultCampaign;
        return addNote(clean, `Starship Campaign Turn advanced to ${turn}.`, 'Starship', { timeline: 'campaign-turn' });
      });
    }
    return applyTurnStepMutation('starship', advanceTurnStep, t.closest('.workflow-step-card'));
  }
  // Warband tab's own Campaign Turn/Turn Step (Five Leagues from the
  // Borderlands) — same shape as Starship's above, slot 'warband'.
  if (hit('[data-warband-turn-step-prev]')) return applyTurnStepMutation('warband', retreatTurnStep, t.closest('.workflow-step-card'));
  const warbandTurnStepNext = hit('[data-warband-turn-step-next]');
  if (warbandTurnStepNext) {
    const current = getCurrentTurnStep(store.get(), 'warband');
    if (current && !current.hasNext) {
      if (!window.confirm('Do you want to start the next Campaign Turn?')) return;
      return updateAndOpenJournal((d) => {
        const withLists = { ...d, turnStepLists: store.get().turnStepLists || [] };
        const { campaign: resultCampaign, turn } = startNextWarbandCampaignTurn(withLists);
        const { turnStepLists, ...clean } = resultCampaign;
        return addNote(clean, `Warband Campaign Turn advanced to ${turn}.`, 'Warband', { timeline: 'campaign-turn' });
      });
    }
    return applyTurnStepMutation('warband', advanceTurnStep, t.closest('.workflow-step-card'));
  }
  // "Start" — the step's own ruleset is still a placeholder for future
  // triggered actions TBD (direct quote), but the default behavior (direct
  // follow-up request) is a real one meanwhile: publish the current step's
  // own description to the Journal (via addNote, same as any other note —
  // its @[Label|Target] mentions render as real links there too), rather
  // than only toasting an acknowledgment with nothing actually happening.
  if (hit('[data-turn-step-start]')) return logTurnStepToJournal('colony');
  // Starship tab's own "Start" (direct follow-up request — its Step Text
  // row mirrors Colony's exactly, slot 'starship').
  if (hit('[data-starship-turn-step-start]')) return logTurnStepToJournal('starship');
  // Warband tab's own "Start" (Five Leagues from the Borderlands — its
  // Step Text row mirrors Colony's/Starship's exactly, slot 'warband').
  if (hit('[data-warband-turn-step-start]')) return logTurnStepToJournal('warband');
  // Crew Tasks table: ▶ Start performs one member's picked task — the task
  // and its rules go to the Journal (no switch to the Journal tab) and the
  // member is marked done for this Campaign Turn. Starting a member who
  // already acted does nothing a second time.
  const crewTaskStart = hit('[data-crew-task-start]');
  if (crewTaskStart) {
    const memberId = crewTaskStart.dataset.crewTaskStart;
    const row = crewTaskRows(store.get()).find((r) => r.member.id === memberId);
    if (!row) return;
    if (row.done) return toast(`${row.member.name || 'This crew member'} already performed a task this Campaign Turn`);
    if (!row.task) return toast('Pick a task first');
    store.update((d) => addNote(assignCrewTask(d, row.task.id, memberId), `${row.task.label} — ${row.member.name || 'Unnamed'}.\n\n${row.task.text}`, 'Crew Task'));
    return toast(`${row.task.label} logged to the Journal`);
  }
  if (hit('[data-bind-file]')) return store.bindFile().then(() => toast('Save file bound')).catch(() => {});
  if (hit('[data-restore-backup]')) {
    if (!window.confirm('Restore the last backup? This replaces the current campaign with the previous save — export the current one first if you want to keep it.')) return;
    store.restoreBackup().then((result) => toast(result.ok ? 'Restored last backup' : `Couldn't restore backup — ${result.error && result.error.message}`));
    return;
  }
  // --- Game Mechanics Index (docs/adr/0014-mechanics-index-pdfjs.md) ---
  const mechScan = hit('[data-mechanics-scan]');
  if (mechScan) {
    mechanicsScanning = true;
    renderDrawerBody();
    scanMechanicsIndex(store)
      .then((entries) => { mechanicsScanning = false; renderDrawerBody(); toast(`Mechanics Index: ${entries.length} term(s) found`); })
      .catch((err) => { mechanicsScanning = false; renderDrawerBody(); toast(`Mechanics scan failed — ${err.message}`); });
    return;
  }
  // --- Reference Table of Contents (design/adr/reference-toc-library.md) ---
  // Settings → General's sourcebook list: one PDF, or every one still missing a TOC.
  if (hit('[data-toc-offer-toggle]')) { ev.preventDefault(); tocOfferOpen = !tocOfferOpen; return renderDrawerBody(); }
  const tocCreate = hit('[data-toc-create]');
  if ((tocCreate || hit('[data-toc-create-all]')) && tocScanning) { ev.preventDefault(); return; }
  if (tocCreate) {
    ev.preventDefault();
    const source = listTocSources(store.get(), refDocBlobKeys).find((s) => s.sourceKey === tocCreate.dataset.tocCreate);
    if (source) runTocScan([source]);
    return;
  }
  if (hit('[data-toc-create-all]')) {
    ev.preventDefault();
    runTocScan(listTocSources(store.get(), refDocBlobKeys));
    return;
  }
}

// The four data-statblock-* attributes (roll/roll-label/track-set/attr-val)
// were originally always "gi::fi" against whichever entity the Entity
// Editor currently has active — the only place they were ever clickable
// from. The Party Roster (direct follow-up request — "clicking a stat
// should roll that stat" on a member card, not just inside the full Entity
// Editor) needs the SAME roll/set logic to work for a card that ISN'T the
// active entity. Rather than a parallel set of party-specific handlers,
// every caller MAY now prefix the key with an explicit entity id
// ("entityId::gi::fi", 3 parts) — omitting it (the original "gi::fi", 2
// parts) still falls back to the active Entity Editor entity exactly as
// before, so every existing call site keeps working unchanged.
function parseStatblockKey(raw) {
  const parts = String(raw || '').split('::');
  if (parts.length >= 3) return { entityId: parts[0], gi: Number(parts[1]), fi: Number(parts[2]) };
  return { entityId: store.get().entities.activeId, gi: Number(parts[0]), fi: Number(parts[1]) };
}

// Executes a statblock field's configured dice model (see ROLL_METHODS in
// drawers/index.js) and files the result to the Journal — shared by the
// track badge's double-click-to-roll and the attribute label's click-to-
// roll, so both entry points resolve identically. A field with
// rollMethod:'none' is silently a no-op (callers already gate on rollability
// via their own UI, this is just the last-line guard).
// True when the GM hasn't turned off the 3D animation — the actual
// availability check (http(s), WebGL, the module loading successfully at
// all) happens inside diceBox3d.js's own roll3d(), which resolves null on
// any failure; this is just the "should we even try" preference check.
function dice3dPreferred() {
  const s = store.get().settings;
  return !!(s && s.dice3dEnabled);
}

// The GM's current dice type/color picks (Settings → Dice, direct follow-up
// request) — diceBox3d.js stays schema-agnostic, so every roll3d() call
// site passes this in rather than roll3d() reaching into the store itself.
function dice3dThemeOpts() {
  const s = store.get().settings;
  return { theme: (s && s.dice3dTheme) || 'default', themeColor: (s && s.dice3dColor) || undefined };
}

// Oracle table draws (rollOracle, domain/session.js) used to play a 3D
// dice-box animation (mapping the landed face to a table index) whenever
// the table's length matched a standard die size — direct bug report:
// "do not actually roll the dice since the user does not experience
// selection from a list using the results." A statblock field's roll
// visibly connects a die face to a number that IS the outcome; an Oracle
// table draw doesn't work that way — the GM sees a die land on, say, "7"
// with no way to see that this is what picked "Encounter: Ambush" three
// rows down, so the animation added a pause without adding anything
// legible. Always resolves {} now (rollOracle rolls via Math.random
// exactly as it did before this feature existed) — kept as a function
// (not inlined at its two call sites) in case a future, genuinely
// legible way to tie a 3D roll to a table pick is worth revisiting.
async function resolveOracleDiceIndex(path) {
  return {};
}

// Statblock/entity-field roller (double-click or the field's own roll
// button). Now async: when 3D dice are preferred, dice-box rolls FIRST
// (it has no way to be told what to land on, only read back afterward —
// diceBox3d.js's own comment) and its real per-die values are fed into
// dice.js's outcome functions via their `dice` override, so the animation
// and the outcome card always agree; when disabled/unavailable, `dice`
// stays undefined and every function rolls via Math.random exactly as
// before this feature existed — same code path, zero behavior change.
async function performFieldRoll(f, label) {
  const method = f.rollMethod || 'none';
  if (method === 'none') return;
  if (method === 'flat') {
    let dice;
    if (dice3dPreferred()) {
      const rolled = await roll3d(['1d6'], dice3dThemeOpts());
      if (rolled) dice = { die: rolled[0][0] };
    }
    const r = rollFlat(Number(f.value) || 0, { target: f.target || 6, dice });
    store.update((d) => logDiceRoll(d, formatFlatRollText(label, r)));
    diceRollResult = { label, method, r, reroll: { kind: 'field', f: { ...f }, label } };
    return renderDiceRollOverlay();
  }
  if (method === 'traveller') {
    let dice;
    if (dice3dPreferred()) {
      const rolled = await roll3d(['2d6'], dice3dThemeOpts());
      if (rolled) dice = { die1: rolled[0][0], die2: rolled[0][1] };
    }
    const r = rollTraveller(Number(f.value) || 0, { target: f.target || 8, dice });
    store.update((d) => logDiceRoll(d, formatTravellerRollText(label, r)));
    diceRollResult = { label, method, r, reroll: { kind: 'field', f: { ...f }, label } };
    return renderDiceRollOverlay();
  }
  // D&D 5e (direct request): a plain d20 check reads the field's already-
  // final stored bonus (a saving throw/skill/initiative value straight off
  // the sheet) — no target/outcome, since a 5e check succeeds or fails
  // against a DC/AC the GM judges in the moment, not something fixed on
  // the sheet itself.
  if (method === 'd20') {
    let dice;
    if (dice3dPreferred()) {
      const rolled = await roll3d(['1d20'], dice3dThemeOpts());
      if (rolled) dice = { die: rolled[0][0] };
    }
    const r = rollD20(Number(f.value) || 0, { dice });
    store.update((d) => logDiceRoll(d, formatD20RollText(label, r)));
    diceRollResult = { label, method, r, reroll: { kind: 'field', f: { ...f }, label } };
    return renderDiceRollOverlay();
  }
  // D&D 5e's Ability Scores section stores the raw 1-30 score (the way a GM
  // reads it off a character sheet, e.g. "14") rather than a derived
  // modifier — rollD20Score computes floor((score-10)/2) at roll time.
  if (method === 'd20-score') {
    let dice;
    if (dice3dPreferred()) {
      const rolled = await roll3d(['1d20'], dice3dThemeOpts());
      if (rolled) dice = { die: rolled[0][0] };
    }
    const r = rollD20Score(Number(f.value) || 10, { dice });
    store.update((d) => logDiceRoll(d, formatD20ScoreRollText(label, r)));
    diceRollResult = { label, method, r, reroll: { kind: 'field', f: { ...f }, label } };
    return renderDiceRollOverlay();
  }
  let dice;
  if (dice3dPreferred()) {
    const rolled = await roll3d(['1d6', '2d10'], dice3dThemeOpts());
    if (rolled) dice = { actionDie: rolled[0][0], challenge1: rolled[1][0], challenge2: rolled[1][1] };
  }
  const r = rollAction(Number(f.value) || 0, { dice });
  store.update((d) => logDiceRoll(d, formatRollText(label, r)));
  diceRollResult = { label, method, r, reroll: { kind: 'field', f: { ...f }, label } };
  renderDiceRollOverlay();
}

// Escape: close whatever's topmost (search overlay > active drawer tab >
// mobile/tablet Co-Pilot sheet), always active even while a field has
// focus — the whole point is letting you back out of one. Ctrl/Cmd+K:
// open Universal Search from anywhere, matching the convention comparable
// tools already use for a search/command action.
function onKeydown(ev) {
  // The Review Queue's shortcuts (U8), only with a decision card focused and
  // not while typing: A accept, M modify, R reject, D defer.
  const rvCard = ev.target.closest && ev.target.closest('[data-fx-rv-card]');
  if (rvCard && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.target.closest('input, textarea, select, [contenteditable="true"]')) {
    const sel = { a: '[data-fx-rv-accept]', m: '[data-fx-rv-modify-toggle]', r: '[data-fx-rv-reject-open]', d: '[data-fx-rv-defer]' }[ev.key.toLowerCase()];
    const btn = sel && rvCard.querySelector(sel);
    if (btn) { ev.preventDefault(); if (btn.tagName === 'SELECT') btn.focus(); else btn.click(); return; }
  }
  // Tabs, the Graph, maps, links in text (a11y.js).
  if (handleKey(ev, { closeTab: closeDrawerTab, anchorTab: toggleAnchorPanel })) { ev.preventDefault(); return; }
  // The PDF viewer (ui/pdfViewer.js): Enter / Shift+Enter in its search box
  // step through the matches; Ctrl/Cmd+F while a PDF is shown searches it.
  if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('[data-entity-bulk-tag]')) {
    ev.preventDefault();
    bulkTagSelected(ev.target.value, true);
    return;
  }
  if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('[data-pdf-search]')) {
    ev.preventDefault();
    return pdfAction(ev.shiftKey ? 'find-prev' : 'find-next');
  }
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'f') {
    const host = root.querySelector('[data-doc-viewer]:not([hidden]) [data-doc-pdf-host]:not([hidden])');
    if (host && focusPdfSearch()) { ev.preventDefault(); return; }
  }
  // The Journal's quick event line: Enter adds it (W4).
  if (ev.key === 'Enter' && ev.target.closest && ev.target.closest('[data-journal-event], [data-journal-event-date]')) {
    ev.preventDefault();
    return addQuickEvent();
  }
  // The title row's name input: Enter saves, Escape cancels.
  if (entityNameEditing && ev.target.matches && ev.target.matches('input.drawer-title-name') && (ev.key === 'Enter' || ev.key === 'Escape')) {
    ev.preventDefault();
    return finishEntityNameEdit(ev.key === 'Escape');
  }
  // Ctrl+Left/Right cycles which Story Dashboard section is expanded
  // (direct request: "navigate between cards open on the menu" — originally
  // cycled the now-retired WHO/WHERE/WHAT/WHY/HOW tab strip; docs/adr/0040
  // Phase 12f repurposes it to expand-and-scroll-to the next/previous
  // Dashboard section instead, same CONTEXT_QUESTIONS order, wrapping
  // around both ends, so the shortcut survives the tabs it was written
  // for). Skipped while focus is in any text field/contenteditable —
  // Ctrl+Left/Right is the standard OS/browser "jump a word" shortcut
  // there, and this app must not steal it out from under someone typing.
  if (ev.ctrlKey && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && !ev.target.closest('input, textarea, [contenteditable="true"]')) {
    ev.preventDefault();
    const idx = Math.max(0, CONTEXT_QUESTIONS.indexOf(dashboardSectionCursor));
    const dir = ev.key === 'ArrowRight' ? 1 : -1;
    dashboardSectionCursor = CONTEXT_QUESTIONS[(idx + dir + CONTEXT_QUESTIONS.length) % CONTEXT_QUESTIONS.length];
    expandedDashboardSections.add(dashboardSectionCursor);
    showComposerTab(dashboardSectionCursor);
    render();
    const section = root.querySelector(`[data-dashboard-section="${dashboardSectionCursor}"]`);
    if (section) section.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }

  // Generic inline text-entry prompt (see openInlinePrompt et al.): Enter
  // submits from EITHER field when there are two (Link's description/URL),
  // Escape cancels from either — it has no <form> element to give Enter a
  // native effect, same reasoning as every other inline-form field below.
  if (ev.target.closest('[data-inline-prompt-field]')) {
    if (ev.key === 'Enter') { ev.preventDefault(); commitInlinePrompt(); return; }
    if (ev.key === 'Escape') { ev.preventDefault(); closeInlinePrompt(); return; }
  }

  // Dice roller's custom-notation field: Enter rolls (same as clicking Roll,
  // a no-op if the notation doesn't parse), Escape closes the whole roller —
  // same "no <form> element" reasoning as the inline prompt above.
  if (ev.target.closest('[data-dice-roller-custom-input]')) {
    if (ev.key === 'Enter') { ev.preventDefault(); rollFromDiceRoller(); return; }
    if (ev.key === 'Escape') { ev.preventDefault(); closeDiceRoller(); return; }
  }

  // Tab-indent inside a rich-text field ("USER CHANGES" batch): a
  // contenteditable's default Tab behavior moves focus to the next control
  // (unhelpful here — a GM writing an indented list/note wants a literal
  // tab, the way any real text editor's text area behaves), so it's
  // overridden the same way the mention-suggest popup below already
  // overrides Up/Down/Enter/Escape's defaults in this same listener.
  // Escape, then Tab, leaves the field (so the keyboard is never trapped).
  const tabField = ev.target.closest('.mention-editor[contenteditable="true"]');
  if (tabField && ev.key === 'Escape' && !(mentionSuggest && ev.target === mentionSuggest.field)) {
    ev.preventDefault();
    tabField.dataset.tabLeaves = '1';
    return;
  }
  if (tabField && ev.key !== 'Tab' && ev.key !== 'Shift') delete tabField.dataset.tabLeaves;
  // Ctrl+Enter opens the link the cursor is in.
  if (tabField && ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
    const at = window.getSelection() && window.getSelection().anchorNode;
    const link = at && (at.nodeType === 1 ? at : at.parentElement).closest('.mention-link, .ext-link');
    if (link) { ev.preventDefault(); link.click(); return; }
  }
  if (tabField && ev.key === 'Tab' && tabField.dataset.tabLeaves) { delete tabField.dataset.tabLeaves; return; }
  if (tabField && ev.key === 'Tab' && !ev.shiftKey) {
    ev.preventDefault();
    const sel = window.getSelection();
    if (sel && sel.rangeCount) {
      const range = sel.getRangeAt(0);
      const node = document.createTextNode('\t');
      range.deleteContents();
      range.insertNode(node);
      const after = document.createRange();
      after.setStartAfter(node);
      after.collapse(true);
      sel.removeAllRanges();
      sel.addRange(after);
    }
    return;
  }

  // @-mention suggestion popup: Up/Down move the highlight, Enter picks it,
  // Escape dismisses without inserting anything — takes priority over
  // Escape's other meanings below while the popup for THIS field is open.
  if (mentionSuggest && ev.target === mentionSuggest.field) {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); mentionSuggest.activeIndex = (mentionSuggest.activeIndex + 1) % mentionSuggest.items.length; renderMentionSuggest(); return; }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); mentionSuggest.activeIndex = (mentionSuggest.activeIndex - 1 + mentionSuggest.items.length) % mentionSuggest.items.length; renderMentionSuggest(); return; }
    if (ev.key === 'Enter') { ev.preventDefault(); chooseMentionSuggestItem(mentionSuggest.activeIndex); return; }
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); closeMentionSuggest(); return; }
  }

  // Doc/ref rename inputs and every tag input (entity/doc/ref) commit on
  // blur (see onChange) — Enter has no native effect on a bare <input>
  // outside a <form>, so it's wired here to trigger that same blur instead
  // of duplicating the commit logic.
  const commitOnEnterTarget = ev.target.closest('[data-doc-rename-input], [data-ref-rename-input], [data-doc-tag-input], [data-ref-tag-input], [data-entity-tag-input], [data-oracle-tag-input], [data-guide-rename-input], [data-guide-title-input], [data-party-friend-input], [data-battle-add], [data-bg-detail-add], [data-entity-trait-input]');
  if (commitOnEnterTarget && ev.key === 'Enter') { ev.preventDefault(); commitOnEnterTarget.blur(); return; }

  // Party Tracker creation form: Enter in the name field submits (same
  // click the visible Create button fires), Escape cancels without
  // creating — the form has no <form> element to give Enter a native effect.
  const trackerDraftName = ev.target.closest('[data-party-tracker-draft-name]');
  if (trackerDraftName) {
    if (ev.key === 'Enter') { ev.preventDefault(); const btn = root.querySelector('[data-party-tracker-create]'); if (btn) btn.click(); return; }
    if (ev.key === 'Escape') { ev.preventDefault(); partyTrackerAddOpen = false; return renderDrawerBody(); }
  }
  const renameInput = ev.target.closest('[data-doc-rename-input], [data-ref-rename-input]');
  if (renameInput && ev.key === 'Escape') {
    ev.preventDefault();
    const key = renameInput.dataset.docRenameInput || renameInput.dataset.refRenameInput;
    docRenameOpen.delete(key);
    return renderDrawerBody();
  }
  const guideRenameInputKey = ev.target.closest('[data-guide-rename-input]');
  if (guideRenameInputKey && ev.key === 'Escape') {
    ev.preventDefault();
    guideRenameOpen.delete(guideRenameInputKey.dataset.guideRenameInput);
    return renderDrawerBody();
  }

  if (ev.key === 'Escape') {
    if (imageLightboxOpen) return closeImageLightbox();
    if (diceRollResult) { diceRollResult = null; return renderDiceRollOverlay(); }
    if (diceRollerOpen) return closeDiceRoller();
    if (searchOpen) {
      searchOpen = false; searchQuery = '';
      const inp = root.querySelector('[data-search-input]'); if (inp) inp.value = '';
      return renderSearchOverlay();
    }
    if (activeDrawer) return closeDrawerTab(activeDrawer);
    if (copilotOpen) { copilotOpen = false; return render(); }
    return;
  }
  // The quick switcher (W5): Enter opens the first result, Down moves into
  // the list.
  if (ev.target.closest && ev.target.closest('[data-search-input]') && (ev.key === 'Enter' || ev.key === 'ArrowDown')) {
    const first = root.querySelector('[data-search-results] .search-result-row');
    if (first) { ev.preventDefault(); if (ev.key === 'Enter') first.click(); else first.focus(); }
    return;
  }
  if (ev.target.closest && ev.target.closest('[data-search-results] .search-result-row') && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
    const rows = [...root.querySelectorAll('[data-search-results] .search-result-row')];
    const i = rows.indexOf(ev.target.closest('.search-result-row'));
    const to = ev.key === 'ArrowDown' ? rows[i + 1] : (rows[i - 1] || root.querySelector('[data-search-input]'));
    if (to) { ev.preventDefault(); to.focus(); }
    return;
  }
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    ev.preventDefault();
    // On the wiki's own page (the portal), Ctrl+K goes to its page switcher.
    const portalEl = document.getElementById('portal');
    if (portalEl && !portalEl.hidden) {
      const sw = portalEl.querySelector('[data-portal-wiki-switch]');
      if (sw) { sw.focus(); sw.select(); }
      return;
    }
    searchOpen = true;
    renderSearchOverlay();
    const inp = root.querySelector('[data-search-input]'); if (inp) inp.focus();
  }
}

// Crew-Link-style "double-click a stat to roll" — normally track fields
// only (attribute fields roll via their label click instead, see onClick's
// data-statblock-roll-label handler above); also reached for an attribute
// field from the Party Roster's own headline counters (partyMemberHeadlineCounters,
// drawers/index.js — direct follow-up request: "whatever is added to
// 'Party Roster headline fields' should be checked as a statblock... in
// any of the enabled character sheets," which widened that badge to any
// field kind, not just tracks), since that small badge has no room for a
// separate click-vs-dblclick gesture per kind. A field with rollMethod:
// 'none' (a plain progress bar, e.g. Health, or a non-rollable attribute)
// never gets a roll button rendered in the first place — see trackRow()/
// attrRow() in drawers/index.js — so no kind check is needed here either;
// performFieldRoll itself already no-ops on rollMethod:'none'.
// Opens an entity's record in Entity Detail: every entity click anywhere
// (an Entities row, a mention link, a relationship chip, a graph node, ...).
// Deletes entity records through the trash (domain/entityTrash.js): links
// to them become plain text, and Undo delete puts it all back. If the
// Entities panel is filtered, the record it opens next is one it still
// shows (removeEntity on its own picks the campaign's first record).
// Adds or removes a tag on every record picked in the Entities panel's
// Select mode (entities.js tagEntities). The selection stays.
function bulkTagSelected(tag, add) {
  const clean = String(tag || '').trim().replace(/^#+/, '').trim();
  const ids = [...entitySelected].filter((x) => x !== PARTY_FACTION_ID && getEntity(store.get(), x));
  if (!clean || !ids.length) return toast(clean ? 'Select some records first' : 'Type a tag to add');
  store.update((d) => tagEntities(d, ids, clean, add));
  return toast(`${add ? 'Added' : 'Removed'} "${clean}" ${add ? 'to' : 'from'} ${ids.length} record${ids.length === 1 ? '' : 's'}`);
}

function deleteEntityRecords(ids) {
  const gone = new Set(ids);
  const filteredNext = filterEntities(store.get(), { types: entityTypeFilter ? [entityTypeFilter] : null, search: entitySearch, tags: [...entityTagFilters] })
    .find((e) => !gone.has(e.id));
  store.update((d) => {
    let next = deleteEntities(d, ids);
    if (filteredNext && getEntity(next, filteredNext.id)) next = setActiveEntity(next, filteredNext.id);
    // Deleting a Party member also removes their Crew Roster row.
    return syncCrewRosterWithParty(next);
  });
  return toast(`${ids.length === 1 ? 'Record' : `${ids.length} records`} deleted. Undo delete in the Entities panel puts ${ids.length === 1 ? 'it' : 'them'} back`);
}

function openEntityRecord(openedId, { fromWiki = false, eventId = '' } = {}) {
  // A link followed from a wiki page or the Wiki panel opens its target
  // as a page too, so reading carries on as reading.
  if (fromWiki) wikiReadIds.add(openedId);
  disarmEntityLink();
  openDrawerTab('entity-detail');
  // A single click both opens AND focuses the name field, ready to read
  // or rename — editing an inline mention's own label is done a different
  // way (arrow-key the cursor into it, same as any other inline text;
  // clicking it is a deliberate "go there" action, matching how mentions
  // behave in comparable editors like Notion/Google Docs). Must be set
  // BEFORE store.update() — that call synchronously triggers the render
  // that reads this flag, so setting it after would always be one render
  // too late.
  focusInspectorNameNextRender = !fromWiki;
  // Living Faction Engine Phase D: a faction-name link from a specific
  // turn (data-open-entity-event, factionEvents.js) also carries which
  // event to highlight/expand once the Entity Editor opens — cleared to
  // '' for every other entity-open trigger so a stale highlight never
  // leaks in from a previous click.
  entityDetailFocusEventId = eventId;
  // Clicking a Location's thumbnail (direct follow-up request: "when
  // clicking a Location thumbnail, display a list of NPCs and sub-
  // locations in the Advisor") also refreshes locationProximity — only
  // the id/name are stored; copilotPanel.js's locationProximityBlock
  // recomputes proximityToLocation(doc, id) fresh on every render (not
  // a frozen snapshot) so it stays in sync as items get added to the
  // scene. Opening anything else clears it — stale "located near X"
  // results outliving a click to an unrelated NPC/Faction would read as
  // a bug, not a feature.
  const openedEntity = getEntity(store.get(), openedId);
  locationProximity = (openedEntity && openedEntity.type === 'location')
    ? { locationId: openedId, locationName: openedEntity.name || 'Unnamed' }
    : null;
  store.update((d) => setActiveEntity(d, openedId));
}

function syncEntityLinkArmDom() {
  if (typeof document === 'undefined') return;
  for (const row of document.querySelectorAll('[data-entity-list-row]')) {
    const on = row.dataset.entityListRow === entityLinkArmedId;
    row.classList.toggle('link-armed', on);
    if (on) { row.setAttribute('draggable', 'true'); row.dataset.dragEntity = row.dataset.entityListRow; }
    else { row.removeAttribute('draggable'); delete row.dataset.dragEntity; }
  }
}
function armEntityLink(id) { entityLinkArmedId = id || ''; syncEntityLinkArmDom(); }
function disarmEntityLink() {
  if (!entityLinkArmedId) return;
  entityLinkArmedId = '';
  syncEntityLinkArmDom();
  const banner = typeof document !== 'undefined' && document.querySelector('.entity-link-banner');
  if (banner) banner.remove();
}

// --- Image sources and transfer (design/adr/image-transfer.md) -------------
// Where an image came from, recorded so another device can get the same
// file: a picked file's name, size and content key, or a link.
function fileImageSource(file, dim) {
  return store.contentKeyFor(file)
    .then((key) => ({ kind: 'file', name: file.name || 'image', size: file.size || 0, type: file.type || '', key, dim }))
    .catch(() => null);
}

// Import Lore's file work: the pictures go to the Gallery first (a picked
// file whose name matches, a data: picture, or an https one, saved when the
// site allows it and otherwise shown from its link), then the pure import
// runs with their Gallery ids (domain/loreImport.js).
async function importLoreFiles(parentId, files) {
  const md = files.find((f) => /\.(md|markdown|txt)$/i.test(f.name || '') || /markdown|text\/plain/.test(f.type || ''));
  if (!md) return toast('Pick a Markdown (.md) file, and any pictures it shows with it');
  const campaignId = activeCampaignId();
  const text = await md.text();
  const parsed = parseLoreMarkdown(text);
  if (!parsed.sections.length && !parsed.intro) return toast('That file has no text to import');
  const pictures = new Map(files.filter((f) => /^image\//.test(f.type || '')).map((f) => [String(f.name || '').toLowerCase(), f]));
  const images = {};
  let missing = 0;
  const dim = 256;
  for (const pic of markdownImages(text)) {
    let base = '';
    try { base = decodeURIComponent(pic.src.split(/[?#]/)[0].split('/').pop() || '').toLowerCase(); } catch { base = ''; }
    const title = pic.alt || titleFromFilename(base || 'picture');
    let blob = pictures.get(base) || null;
    let source = blob ? await fileImageSource(blob, dim) : null;
    const https = /^https:\/\//i.test(pic.src);
    if (!blob && /^data:image\//i.test(pic.src)) { try { blob = await (await fetch(pic.src)).blob(); } catch { blob = null; } }
    if (!blob && https) {
      source = { kind: 'link', url: pic.src, name: base || 'image', dim };
      try { blob = await fetchImageBlob(pic.src); } catch { blob = null; }
    }
    if (!blob && !https) { missing += 1; continue; }
    const fields = blob ? { mimeType: blob.type || 'image/png', ...(await loadAndMaybeResize(blob, dim)) } : { mimeType: 'image/*' };
    let id = null;
    await store.updateCampaign(campaignId, (d) => {
      const r = addGalleryImages(d, { entityId: null, lockedTag: 'lore', title, source, ...fields });
      id = r.originalId || r.thumbnailId;
      return r.campaign;
    });
    if (id) images[pic.src] = id;
  }
  let made = 0;
  await store.updateCampaign(campaignId, (d) => { const r = applyLoreImport(d, parentId, parsed, { images }); made = r.ids.length; return r.campaign; });
  const pics = Object.keys(images).length;
  toast(`Imported ${made} section${made === 1 ? '' : 's'}${pics ? `, ${pics} picture${pics === 1 ? '' : 's'} to the Gallery` : ''}${missing ? `. ${missing} picture${missing === 1 ? ' wasn’t' : 's weren’t'} found: pick them with the Markdown file` : ''}`);
}

// A link's bytes, when the site allows this page to read them (many image
// hosts do; Google Drive usually doesn't). Rejects otherwise.
async function fetchImageBlob(url, depth = 0) {
  const res = await fetch(url, { mode: 'cors', credentials: 'omit', redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  // A link to a web page: its preview picture (og:image), when it names one
  // (direct request, 2026-12-24).
  if (/^text\/html/.test(blob.type || '') && depth === 0) {
    const pic = pagePreviewImage(await blob.text(), res.url || url);
    if (pic) return fetchImageBlob(pic, 1);
  }
  if (!/^image\//.test(blob.type || '')) throw new Error('not an image');
  if (blob.size > 20 * 1024 * 1024) throw new Error('over 20 MB');
  return blob;
}

// The picture a web page names for its link previews, as an https URL, or ''.
function pagePreviewImage(html, pageUrl) {
  const m = String(html || '').match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*>/i);
  const c = m && m[0].match(/content=["']([^"']+)["']/i);
  if (!c) return '';
  try { const u = new URL(c[1].replace(/&amp;/g, '&'), pageUrl); return u.protocol === 'https:' ? u.toString() : ''; } catch { return ''; }
}

// Whether a link shows as a picture at all (an <img> can show what a page
// isn't allowed to read).
function linkShowsAsImage(url) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') return resolve(true);
    const img = new Image();
    const done = (ok) => { clearTimeout(t); resolve(ok); };
    const t = setTimeout(() => done(false), 15000);
    img.onload = () => done(img.naturalWidth > 0);
    img.onerror = () => done(false);
    img.src = url;
  });
}

// Adds an image from a pasted link: saved here when the site allows it,
// otherwise shown straight from the link. Either way the link is recorded,
// and every other device fetches it itself.
function addImageFromLink(raw, entityId) {
  const url = normalizeImageLink(raw);
  if (!url) return toast('That isn’t an https link');
  const e = entityId ? getEntity(store.get(), entityId) : null;
  const name = decodeURIComponent((url.split('?')[0].split('/').pop() || 'image')).slice(0, 120);
  const base = { entityId: entityId || null, lockedTag: e ? e.type : null, title: e ? e.name : titleFromFilename(name) };
  const dim = 256;
  // Into the campaign the link was added in, even if another is open by
  // the time the download finishes.
  const campaignId = activeCampaignId();
  const add = (fields) => store.updateCampaign(campaignId, (d) => addGalleryImages(d, { ...base, ...fields, source: { kind: 'link', url, name, dim } }).campaign);
  const keep = (blob) => loadAndMaybeResize(blob, dim)
    .then(({ thumbDataUrl, originalDataUrl }) => add({ mimeType: blob.type, thumbDataUrl, originalDataUrl }))
    .then(() => toast(entityId ? 'Photo downloaded to the Gallery' : 'Image downloaded to the Gallery'));
  const driveId = driveFileIdFromLink(url);
  fetchImageBlob(url)
    .then(keep, (err) => {
      // A Google Drive link the site won't hand over comes through Drive
      // itself when Drive is connected.
      if (driveId && driveConnected()) return driveDownloadImage(driveId).then((r) => keep(r.blob));
      throw err;
    })
    .catch(async () => {
      // Not readable here: shown from the link, but only if it is a picture.
      if (!driveId && !(await linkShowsAsImage(url))) return toast('That link isn’t a picture: copy the image’s own address (right-click the picture, Copy image address) and paste that.');
      add({ mimeType: 'image/*' });
      toast(driveId && !driveConnected()
        ? 'Google Drive won’t hand that picture over without signing in: connect Google Drive (Settings › General) to download it. For now it’s shown from the link.'
        : 'That site doesn’t allow downloading its pictures, so it’s shown from the link instead (on every device).');
    });
}

// Puts bytes rebuilt from an image's source onto each record that shares
// it: an original gets the exact file, a thumbnail is drawn again at the
// recorded size. Records already holding bytes are left alone.
async function fillFromSourceBlob(blob, ids, dim) {
  const { thumbDataUrl, originalDataUrl } = await loadAndMaybeResize(blob, dim || 256);
  const doc = store.get();
  const has = (k) => !!store.blobDataUrl(k);
  const inline = [];
  for (const id of ids) {
    const img = ((doc.gallery && doc.gallery.images) || []).find((x) => x.id === id);
    if (!img || imageHasBytes(img, has)) continue;
    const bytes = img.kind === 'original' ? (originalDataUrl || thumbDataUrl) : thumbDataUrl;
    if (img.blobKey) await store.fillImageBytes(img.blobKey, bytes);
    else inline.push([id, bytes]);
  }
  if (inline.length) {
    store.update((d) => {
      for (const [id, bytes] of inline) {
        const img = ((d.gallery && d.gallery.images) || []).find((x) => x.id === id);
        if (img && !img.dataUrl && !img.blobKey) img.dataUrl = bytes;
      }
      return d;
    }, { system: true });
  }
}

// The other half of "get the same file": for every image another device
// added from a link whose bytes aren't here, fetch the link here, once a
// session (Try again resets it). Runs after load and after each change.
let linkFetchScheduled = false;
function fetchLinkedImages() {
  if (linkFetchScheduled) return;
  linkFetchScheduled = true;
  setTimeout(() => {
    linkFetchScheduled = false;
    const groups = imagesAwaitingSource(store.get(), (k) => !!store.blobDataUrl(k));
    for (const g of groups) {
      if (g.kind === 'file') {
        if (!awaitingFilesToastShown) { awaitingFilesToastShown = true; toast('Images from your other devices need their files here: see Gallery.'); }
        continue;
      }
      if (g.kind === 'drive') {
        if (!driveConnected()) {
          if (!awaitingDriveToastShown && driveConfig().ready && driveOriginOk()) { awaitingDriveToastShown = true; toast('Images from your other devices are on Google Drive: connect Drive in the Gallery to fetch them.'); }
          continue;
        }
        if (linkFetchState[g.id]) continue;
        linkFetchState = { ...linkFetchState, [g.id]: 'busy' };
        driveDownloadImage(g.source.fileId)
          .then(({ blob }) => fillFromSourceBlob(blob, g.ids, g.source.dim))
          .then(() => { linkFetchState = { ...linkFetchState, [g.id]: 'done' }; rerenderDriveViews(); })
          .catch((err) => { linkFetchState = { ...linkFetchState, [g.id]: 'failed' }; if (err && err.kind === 'revoked') driveFailure(err); rerenderDriveViews(); });
        continue;
      }
      if (linkFetchState[g.id]) continue;
      linkFetchState = { ...linkFetchState, [g.id]: 'busy' };
      const driveId = driveFileIdFromLink(g.source.url);
      fetchImageBlob(g.source.url)
        .catch((err) => { if (driveId && driveConnected()) return driveDownloadImage(driveId).then((r) => r.blob); throw err; })
        .then((blob) => fillFromSourceBlob(blob, g.ids, g.source.dim))
        .then(() => { linkFetchState = { ...linkFetchState, [g.id]: 'done' }; })
        .catch(() => { linkFetchState = { ...linkFetchState, [g.id]: 'failed' }; if (activeDrawer === 'gallery') renderDrawerBody(); });
    }
  }, 300);
}

// --- Google Drive (design/adr/google-drive.md, WIKI-ROADMAP D1) -----------
// Each device signs in to Google itself (scope drive.file, token in memory
// only). Drive images record {kind: 'drive', fileId}; another device signed
// in to the same Google account fetches the same file straight from Drive.
function driveState() { return store.getAppConfig().googleDrive || {}; }
function setDriveState(event) { store.updateAppConfig((cfg) => ({ ...cfg, googleDrive: applyDriveEvent(cfg.googleDrive, event) })); }
function driveConfig() { return resolveDriveConfig(GOOGLE_DRIVE_DEFAULTS, driveState()); }
function driveOriginOk() { return typeof location !== 'undefined' && driveOriginSupported(location.protocol); }
function rerenderDriveViews() { if (activeDrawer) renderDrawerBody(); }
function driveUi() {
  const s = driveState();
  const cfg = driveConfig();
  const awaiting = imagesAwaitingSource(store.get(), (k) => !!store.blobDataUrl(k)).filter((g) => g.kind === 'drive').reduce((n, g) => n + g.ids.length, 0);
  return {
    saved: { clientId: s.clientId || '', apiKey: s.apiKey || '', appId: s.appId || '' },
    shipped: { clientId: !!GOOGLE_DRIVE_DEFAULTS.clientId, apiKey: !!GOOGLE_DRIVE_DEFAULTS.apiKey, appId: !!GOOGLE_DRIVE_DEFAULTS.appId },
    ready: cfg.ready, pickerReady: cfg.pickerReady, originOk: driveOriginOk(), connected: driveConnected(), busy: driveBusy,
    view: driveStatusView(s, { originOk: driveOriginOk(), configReady: cfg.ready, connected: driveConnected(), quota: driveQuota, awaiting }),
  };
}
function driveFailure(err) {
  const at = new Date().toISOString();
  if (err && err.kind === 'revoked') {
    forgetDriveToken();
    driveQuota = null;
    setDriveState({ type: 'revoked', at });
    toast('Google Drive needs reconnecting: see Settings › General › Google Drive.');
  } else {
    setDriveState({ type: 'error', message: (err && err.message) || 'Google Drive failed', at });
  }
}
function readDriveQuota(about) {
  driveQuota = about && about.storageQuota ? { limit: Number(about.storageQuota.limit) || 0, usage: Number(about.storageQuota.usage) || 0 } : null;
}
// Signs in when this session isn't yet. Call from a click: Google's window
// is a popup.
async function ensureDrive() {
  if (driveConnected()) return true;
  if (!driveOriginOk()) { toast('Google Drive needs GMAtlas opened from its web address, not from a file on this computer.'); return false; }
  const cfg = driveConfig();
  if (!cfg.ready) { toast('Google Drive isn’t set up on this device yet: Settings › General › Google Drive.'); return false; }
  driveBusy = 'connecting';
  rerenderDriveViews();
  try {
    await connectDrive(cfg, { hint: driveState().email || '' });
    const about = await driveAbout().catch(() => null);
    readDriveQuota(about);
    const user = (about && about.user) || {};
    setDriveState({ type: 'connected', email: user.emailAddress || '', name: user.displayName || '', at: new Date().toISOString() });
    // Retry what failed while signed out.
    const next = {};
    for (const [k, v] of Object.entries(linkFetchState)) if (v !== 'failed') next[k] = v;
    linkFetchState = next;
    fetchLinkedImages();
    toast('Google Drive connected');
    return true;
  } catch (err) {
    if (err && err.kind !== 'denied') driveFailure(err);
    toast(`Google Drive: ${(err && err.message) || 'couldn’t connect'}`);
    return false;
  } finally {
    driveBusy = '';
    rerenderDriveViews();
  }
}
// Adds an image's bytes to the Gallery (and as an entity's photo when
// given), recording `sourceFor(contentKey, dim)` as its source.
async function addImageFromBlob(blob, { entityId = null, name = 'image', sourceFor }) {
  const e = entityId ? getEntity(store.get(), entityId) : null;
  const campaignId = activeCampaignId();
  const dim = 256;
  const key = await store.contentKeyFor(blob).catch(() => '');
  const { thumbDataUrl, originalDataUrl } = await loadAndMaybeResize(blob, dim);
  await store.updateCampaign(campaignId, (d) => addGalleryImages(d, {
    entityId, lockedTag: e ? e.type : null, title: e ? e.name : titleFromFilename(name),
    mimeType: blob.type || 'image/png', thumbDataUrl, originalDataUrl, source: sourceFor(key, dim),
  }).campaign);
}
// Google's picker, then each chosen image downloaded and added. Choosing a
// file is what lets this app open it, for this Google account, everywhere.
async function addFromDrive(entityId) {
  const cfg = driveConfig();
  if (cfg.ready && !cfg.pickerReady) return toast('Choosing from Drive also needs an API key: Settings › General › Google Drive.');
  if (!(await ensureDrive())) return;
  driveBusy = 'picking';
  rerenderDriveViews();
  try {
    const files = await pickDriveImages(driveConfig(), { multiple: !entityId });
    let added = 0;
    for (const f of files) {
      try {
        const { blob, info } = await driveDownloadImage(f.id);
        await addImageFromBlob(blob, { entityId, name: info.name, sourceFor: (key, dim) => driveImageSource(info, key, dim) });
        added++;
      } catch (err) {
        if (err && err.kind === 'revoked') { driveFailure(err); break; }
        toast(`Couldn’t add “${f.name || 'that file'}” — ${err.message}`);
      }
    }
    if (added) toast(entityId ? 'Photo added from Google Drive' : `${added} image${added === 1 ? '' : 's'} added from Google Drive`);
  } catch (err) {
    if (err && err.kind === 'revoked') driveFailure(err);
    else toast(`Google Drive: ${(err && err.message) || 'the picker failed'}`);
  } finally {
    driveBusy = '';
    rerenderDriveViews();
  }
}

function onDblClick(ev) {
  const rollTarget = ev.target.closest('[data-statblock-roll]');
  if (!rollTarget) return;
  ev.preventDefault();
  const { entityId, gi, fi } = parseStatblockKey(rollTarget.dataset.statblockRoll);
  const e = getEntity(store.get(), entityId);
  const group = e && e.statblocks && e.statblocks[gi];
  const f = group && group.fields[fi];
  if (!f) return;
  performFieldRoll(f, `${e.name || 'Unnamed'} — ${f.key || 'Stat'}`);
}

// Shared by both the free-text tag input and the tag dropdown (direct
// follow-up request: "the tag field needs a dropdown... for
// consistency") — exactly what used to live inline in the text input's
// own handler, factored out so adding a tag has the identical real-world
// side effects (Crew Roster sync, Character Sheet un-archive, Shared
// Asset vehicle reconciliation) no matter which control committed it.
function commitEntityTagValue(value) {
  const active = store.get().entities.activeId;
  // Direct follow-up request: tagging an existing NPC #character here
  // (Party's own documented way to add one you already made) also adds
  // a Crew Roster row for them.
  // Re-adding "character" restores any Character Sheet stats archived
  // when the tag was previously removed (see the protected-tag confirm
  // elsewhere) — a plain no-op if there was nothing archived.
  //
  // Direct follow-up request: "If an Asset is added to the party and
  // then changed to 'vehicle' (but was originally added as just an
  // Asset), then rescan the party shared assets and notify the user it
  // will be removed since it changed asset type." Tagging an entity
  // #vehicle HERE (the Entity Editor's own tag controls, used to retag an
  // entity already sitting in Cast — as opposed to "+Vehicle"'s own
  // create flow above, which tags #vehicle BEFORE linking it into
  // sharedAssetIds, so it never trips this) while that entity is
  // already linked in Party's Shared Assets means it no longer belongs
  // in that generic roster — same "+Asset" vs "+Vehicle" mutually-
  // exclusive-candidate-pool rule renderEntityPickerOverlay already
  // enforces going forward, just applied retroactively here.
  let becameOrphanedVehicle = false;
  store.update((d) => {
    // addEntityTag already runs ensureAutoStatblock, which now un-archives
    // (or creates) the matching side itself — direct follow-up request
    // made the Bestiary/Character swap symmetric, so this no longer needs
    // its own explicit setCharacterStatblocksArchived call for 'character'.
    let next = syncCrewRosterWithParty(addEntityTag(d, active, value));
    if (value.toLowerCase() === 'vehicle') {
      const r = reconcilePartySharedAssetVehicleTag(next, active);
      next = r.campaign;
      becameOrphanedVehicle = r.removed;
    }
    return next;
  });
  if (becameOrphanedVehicle) toast('Tagged #vehicle — removed from Shared Assets (it changed asset type; use "+ Vehicle" there to re-add it)');
}

function onChange(ev) {
  const t = ev.target;
  if (t.matches && t.matches('[data-pdf-page-input]')) return gotoPdfPage(t.value);
  if (t.matches && t.matches('[data-pdf-search]')) return;
  const sdFile = t.closest && t.closest('[data-shadowdark-import-file]');
  if (sdFile) {
    const file = (t.files || [])[0];
    const kind = sdFile.dataset.shadowdarkImportFile;
    t.value = '';
    if (file) file.text().then((txt) => runShadowdarkImport(txt, kind)).catch((err) => toast(`Couldn’t read ${file.name} — ${err.message}`));
    return;
  }
  if (t === pickerInput) pickerInput = null;
  // Settings › Campaigns: the configured campaign's story structure; the
  // Navigator's Story card: the current act's title and purpose
  // (design/adr/story-structure.md).
  const storyModeSel = t.closest && t.closest('[data-story-mode]');
  if (storyModeSel) {
    const value = t.value;
    return store.updateCampaign(configCampaignId(), (d) => setStoryStructure(d, value))
      .catch((err) => toast(`Couldn't save — ${err.message}`));
  }
  const storyActField = t.closest && t.closest('[data-story-act-field]');
  if (storyActField) {
    const [actId, field] = storyActField.dataset.storyActField.split('::');
    return store.update((d) => setActField(d, actId, field, t.value));
  }
  // Docs library sort/filter (direct follow-up request) — a <select> only
  // ever fires 'change', never the Documents search box's own live
  // 'input' (data-doc-filter, onInput above), so these two belong here,
  // not alongside it.
  // Dice roller pool's per-die Modifier field (direct follow-up request) —
  // edits the currently-selected die's own modifier; a no-op if nothing is
  // selected (the field is disabled in that state, but guard anyway since
  // the generic [data-num-step] handler dispatches this same change event).
  if (t.closest('[data-dice-roller-log]')) return store.update((d) => setLogDiceRolls(d, t.checked));
  if (t.closest('[data-dice-roller-pool-modifier]')) {
    if (diceRollerPoolSelected != null && diceRollerPool[diceRollerPoolSelected]) {
      diceRollerPool[diceRollerPoolSelected].modifier = Math.round(Number(t.value)) || 0;
    }
    return renderDiceRollerPanel();
  }
  // Story Dashboard's per-option "include in the draft" checkbox
  // (docs/adr/0040 Phase 12b) — toggles selectedStoryOptionIds, read live
  // by narrativeComposerBlock on the next render.
  const storyOptionSelect = t.closest('[data-story-option-select]');
  if (storyOptionSelect) {
    const id = storyOptionSelect.dataset.storyOptionSelect;
    if (storyOptionSelect.checked) selectedStoryOptionIds.add(id); else selectedStoryOptionIds.delete(id);
    return render();
  }

  // --- Planetfall Grid Battlemap (Phase 11, docs/adr/0023) ------------------
  const bmRename = t.closest('[data-battlemap-rename]');
  if (bmRename) return store.update((d) => renameBattlemap(d, bmRename.dataset.battlemapRename, t.value));
  const bmBgSelect = t.closest('[data-battlemap-bg-select]');
  if (bmBgSelect) return store.update((d) => setBattlemapBackground(d, bmBgSelect.dataset.battlemapBgSelect, t.value || null));
  const bmGridToggle = t.closest('[data-battlemap-grid-toggle]');
  if (bmGridToggle) return store.update((d) => setBattlemapGrid(d, bmGridToggle.dataset.battlemapGridToggle, { enabled: t.checked }));
  const bmGridSize = t.closest('[data-battlemap-grid-size]');
  if (bmGridSize) return store.update((d) => setBattlemapGrid(d, bmGridSize.dataset.battlemapGridSize, { size: Number(t.value) }));
  // Background upload — the same client-side resize pipeline (ui/imageResize.js)
  // the entity-photo upload already uses, just a new call site with no
  // entityId: a battlemap background isn't owned by any one entity. A
  // larger maxDim (1600, vs. an entity thumbnail's 256) since this is meant
  // to actually be looked at full-drawer-width, not shown as a small photo.
  // An MP4 (animated background) is stored verbatim instead — it lives in
  // the one campaign document like every other upload, and every save
  // clones the whole document, so a clip over 25 MB is refused outright.
  const bmBgUpload = t.closest('[data-battlemap-bg-upload]');
  if (bmBgUpload) {
    const mapId = bmBgUpload.dataset.battlemapBgUpload;
    const file = (t.files || [])[0];
    if (!file) return;
    const video = isVideoFile(file);
    if (video && file.size > 25 * 1024 * 1024) {
      t.value = '';
      return toast(`Video too large (${Math.round(file.size / (1024 * 1024))} MB) — battlemap videos are limited to 25 MB`);
    }
    const campaignId = activeCampaignId();
    Promise.all([video ? loadVideo(file) : loadAndMaybeResize(file, 1600), video ? null : fileImageSource(file, 1600)])
      .then(([{ thumbDataUrl, originalDataUrl }, source]) => {
        store.updateCampaign(campaignId, (d) => {
          const r = addGalleryImages(d, { entityId: null, lockedTag: 'battlemap', title: titleFromFilename(file.name), mimeType: file.type, thumbDataUrl, originalDataUrl, source });
          return setBattlemapBackground(r.campaign, mapId, r.thumbnailId);
        });
        toast('Background added');
      })
      .catch((err) => toast(`Couldn't add background — ${err.message}`));
    return;
  }

  // --- Hexcrawl ---------------------------------------------------------
  // Direct follow-up request: "Use a dropdown to select Geography,
  // Encounters and Overlays instead of a list of buttons. Default to
  // 'Select' and when one of the options is selected, it is considered
  // active." Each <select>'s own value directly represents whether ITS
  // category is armed — no more toggle-if-already-armed logic the old
  // chip buttons needed, since a dropdown can't be "clicked again" the
  // same way; picking the blank placeholder option disarms explicitly.
  const hexDetailGeo = t.closest('[data-hex-detail-geography]');
  if (hexDetailGeo) {
    const [mapId, q, r] = hexDetailGeo.dataset.hexDetailGeography.split('::');
    return store.update((d) => setHexGeography(d, mapId, Number(q), Number(r), t.value || null));
  }
  // A star chart hex's star or world, chosen or removed from Hex Detail.
  const hexDetailBody = t.closest('[data-hex-detail-body]');
  if (hexDetailBody) {
    const [mapId, q, r] = hexDetailBody.dataset.hexDetailBody.split('::');
    return store.update((d) => setHexBody(d, mapId, Number(q), Number(r), t.value || ''));
  }
  // A journal entry's session number and in-world date (W4).
  const journalSessionInput = t.closest('[data-journal-session]');
  if (journalSessionInput) return store.update((d) => setJournalEntryMeta(d, journalSessionInput.dataset.journalSession, { sessionNumber: t.value }));
  const journalDateInput = t.closest('[data-journal-date]');
  if (journalDateInput) return store.update((d) => setJournalEntryMeta(d, journalDateInput.dataset.journalDate, { inWorldDate: t.value }));
  // Put a dungeon in a hex: an existing one, or a new one named first.
  const hexDungeonPlace = t.closest('[data-hex-dungeon-place]');
  if (hexDungeonPlace) {
    const [mapId, q, r] = hexDungeonPlace.dataset.hexDungeonPlace.split('::');
    const value = t.value;
    if (!value) return;
    if (value === '__new') {
      return openInlinePrompt('dungeoncrawl-add', { anchorRect: hexDungeonPlace.getBoundingClientRect(), meta: { hexPlace: { mapId, q: Number(q), r: Number(r) } }, fields: dungeonMapPromptFields() });
    }
    return placeDungeonInHexAndSay(value, mapId, Number(q), Number(r));
  }
  const hexDetailTurf = t.closest('[data-hex-detail-turf]');
  if (hexDetailTurf) {
    const [mapId, q, r] = hexDetailTurf.dataset.hexDetailTurf.split('::');
    return store.update((d) => setHexTurf(d, mapId, Number(q), Number(r), t.value || ''));
  }
  const hexDetailNotes = t.closest('[data-hex-detail-notes]');
  if (hexDetailNotes) {
    const [mapId, q, r] = hexDetailNotes.dataset.hexDetailNotes.split('::');
    return store.update((d) => setHexNotes(d, mapId, Number(q), Number(r), t.value));
  }
  // --- Dungeon Crawl ---
  // Direct follow-up request: "Replace the chips showing the maps with a
  // dropdown selecting the active map" — same reset-every-ephemeral-UI-
  // state posture the old chip buttons' own onClick handler had, just
  // triggered by 'change' (a <select>'s own event) instead of 'click'.
  // A sci-fi hex map's kind, while no Location is placed on it.
  const hexModeSel = t.closest('[data-hexcrawl-mode]');
  if (hexModeSel) {
    let refused = '';
    store.update((d) => { const r = setHexMapMode(d, hexModeSel.dataset.hexcrawlMode, t.value); refused = r.error || ''; return r.campaign; });
    hexcrawlPlacingIcon = null;
    if (refused) { toast(refused); return render(); }
    return toast(t.value === 'starchart' ? 'Now a star chart of its sector' : 'Now a planetary surface');
  }
  // A map's theme (direct request, 2026-12-07): picking one rolls this
  // floor's plan; "No theme" clears it.
  // A building's floor switcher (design/WIKI-ROADMAP.md W3).
  if (t.closest('[data-battlemap-floor-select]')) { battlemapCamera = { scale: 1, x: 0, y: 0 }; return store.update((d) => setActiveBattlemap(d, t.value)); }
  const dcTheme = t.closest('[data-dungeoncrawl-theme]');
  if (dcTheme) return store.update((d) => setDungeonMapTheme(d, dcTheme.dataset.dungeoncrawlTheme, t.value || null));
  const dcMapSelect = t.closest('[data-dungeoncrawl-select]');
  if (dcMapSelect) {
    dungeonCrawlPending = null; dungeonCrawlSelected = null; dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set(); dungeonCrawlDetailZoom = 1; dungeonCrawlArmedDressing = ''; dungeonCrawlConvertEntrance = false;
    return store.update((d) => setActiveDungeonMap(d, t.value));
  }
  // Direct follow-up request: "allow multiple map grids as different floors
  // related to the same map that you can select from a drop down" — a
  // floor IS an ordinary Dungeon Crawl map underneath, so switching one is
  // just setActiveDungeonMap, same as the top map-switcher tabs.
  const dcFloorSelect = t.closest('[data-dungeoncrawl-floor-select]');
  if (dcFloorSelect) {
    dungeonCrawlPending = null; dungeonCrawlSelected = null; dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set(); dungeonCrawlDetailZoom = 1; dungeonCrawlArmedDressing = ''; dungeonCrawlConvertEntrance = false;
    return store.update((d) => setActiveDungeonMap(d, t.value));
  }
  // Direct follow-up request: "available through a dropdown that activates
  // it and can be placed on the tile" — picking a blank option disarms
  // (mirrors Hexcrawl's own Geography/Threat/Overlay select-to-arm
  // pattern); arming one also disarms Merge mode so a Tile click only ever
  // does ONE of the two things at a time.
  const dcDressingArm = t.closest('[data-dungeoncrawl-dressing-arm]');
  if (dcDressingArm) {
    dungeonCrawlArmedDressing = t.value || '';
    if (dungeonCrawlArmedDressing) { dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set(); }
    return renderDrawerBody();
  }
  const dcTileNotes = t.closest('[data-dungeoncrawl-tile-notes]');
  if (dcTileNotes) {
    const [mapId, x, y] = dcTileNotes.dataset.dungeoncrawlTileNotes.split(',');
    return store.update((d) => setDungeonTileNotes(d, mapId, Number(x), Number(y), t.value));
  }
  // Scene Details fields that feed "Suggest oracles" (direct follow-up
  // request: re-draw "every time... the [Scene Details] changes") push a
  // new history entry right after the field itself commits — only the 5
  // fields drawSuggestedOracles actually reads from (session.js);
  // decisionPoint/situationLine have no oracle tag link and don't affect
  // the draw, so they don't trigger one either.
  const sceneField = t.closest('[data-scene-field]');
  if (sceneField) {
    const [sceneId, field] = sceneField.dataset.sceneField.split('::');
    store.update((d) => updateSceneField(d, sceneId, field, t.value));
    if (SUGGEST_ORACLES_SCENE_FIELDS.includes(field)) {
      const doc = store.get();
      pushSuggestedOracleEntry(`WHAT: ${doc.context?.what?.intent || 'no Intent set'} (Scene Details edited)`, drawSuggestedOracles(doc));
    }
    return;
  }
  // The Composer's Encounter-only fields and name (domain/encounters.js),
  // and the wizard's "put it in" menu on a rolled result.
  const encField = t.closest('[data-composer-encounter-field]');
  if (encField) {
    const field = encField.dataset.composerEncounterField;
    return store.update((d) => setComposerEncounterField(d, field, t.value));
  }
  const wizTarget = t.closest('[data-composer-wizard-target]');
  if (wizTarget) {
    composerWizardTargets = { ...composerWizardTargets, [wizTarget.dataset.composerWizardTarget]: t.value };
    return render();
  }
  const ctx = t.closest('[data-ctx]');
  if (ctx) {
    // The free-text fields (situation/summary) are contenteditable now, not
    // <textarea> — they have no 'change' event at all, so they commit via
    // onFocusOut instead. Only how.activity's/what.intent's <select>s reach
    // here today.
    const [key, field] = ctx.dataset.ctx.split('.');
    store.update((d) => patchContext(d, key, { [field]: t.value }));
    // "Suggest oracles" pushes a new history entry on an Intent change too
    // (direct follow-up request), same as a Scene Details field edit above.
    if (key === 'what' && field === 'intent') {
      const doc = store.get();
      pushSuggestedOracleEntry(`WHAT: ${doc.context?.what?.intent || 'no Intent set'}`, drawSuggestedOracles(doc));
    }
    return;
  }

  // Cast header's "Generate…" select (replaces the old row of "+ Type" chips
  // — a stateless picker, not a bound field, so it's reset back to the
  // placeholder after every use to fire 'change' again on a repeat pick of
  // the same type). A plain type creates a blank entity of that type; the
  // "🎲 NPC (rolled)" option keeps the oracle-chain NPC generator reachable
  // from the same control instead of a second separate button.
  const genSelect = t.closest('[data-entity-generate]');
  if (genSelect) {
    const value = genSelect.value;
    genSelect.value = '';
    if (!value) return;
    if (value === 'catalog-item') {
      catalogPickerOpen = true;
      return renderDrawerBody();
    }
    openDrawerTab('entity-detail');
    focusInspectorNameNextRender = true;
    if (value === 'generate-npc') {
      let name = '';
      store.update((d) => { const r = generateNpc(d, { genrePack: store.get().settings.genrePack }); name = r.id && getEntity(r.campaign, r.id) ? getEntity(r.campaign, r.id).name : ''; return r.campaign; });
      return toast(name ? `Generated ${name}` : 'NPC generated');
    }
    store.update((d) => createEntity(d, { type: value }).campaign);
    return toast('Entity added');
  }

  // Entity tag input — same auto-commit-on-change UX as the Documents
  // drawer's tag fields (see docTagInput/refTagInput below): picking a
  // datalist suggestion or typing a new tag and blurring both fire 'change'.
  const entTagInput = t.closest('[data-entity-tag-input]');
  if (entTagInput) {
    const value = t.value.trim();
    t.value = '';
    if (value) commitEntityTagValue(value);
    return;
  }
  // Direct follow-up request: "the tag field needs a dropdown listing the
  // protected and entity-specific options for consistency" — same
  // commitEntityTagValue the free-text input above uses (the crew-
  // roster/character-archive/vehicle-reconcile side effects apply either
  // way a tag gets added), same "blank placeholder, commit on change,
  // reset to blank" shape as data-entity-base-add/-tradecode-add.
  const entTagSelect = t.closest('[data-entity-tag-select]');
  if (entTagSelect) {
    const value = t.value;
    t.value = '';
    if (value) commitEntityTagValue(value);
    return;
  }

  // Party Shared Assets — same auto-commit-on-change shape as the entity
  // tag input above.
  // Party Friends (direct request, 2026-12-25): add one by name, or edit its note.
  const partyFriendInput = t.closest('[data-party-friend-input]');
  if (partyFriendInput) {
    const value = t.value.trim();
    t.value = '';
    if (value) return store.update((d) => addPartyFriend(d, { name: value }));
    return;
  }
  const partyFriendNote = t.closest('[data-party-friend-note]');
  if (partyFriendNote) return store.update((d) => updatePartyFriend(d, partyFriendNote.dataset.partyFriendNote, { note: t.value }));

  // Oracle tag input (docs/adr/0016) — same auto-commit-on-change shape.
  const oracleTagInput = t.closest('[data-oracle-tag-input]');
  if (oracleTagInput) {
    const key = oracleTagInput.dataset.oracleTagInput;
    const value = t.value.trim();
    t.value = '';
    if (value) return store.update((d) => addOracleTag(d, key.split('>'), value));
    return;
  }

  // Inline rename inputs (doc-rename-input/ref-rename-input) replace the old
  // window.prompt() flow — 'change' fires on blur, which is also what Tab
  // and (via onKeydown's explicit .blur() call below) Enter trigger.
  const docRenameInput = t.closest('[data-doc-rename-input]');
  if (docRenameInput) {
    const id = docRenameInput.dataset.docRenameInput;
    docRenameOpen.delete(id);
    if (t.value.trim()) return store.update((d) => renameDocument(d, id, t.value.trim()));
    return renderDrawerBody();
  }
  // Guide tree/active-title rename input (docs/adr/0017) — same
  // commit-on-blur shape as doc-rename-input above.
  const guideRenameInput = t.closest('[data-guide-rename-input]');
  if (guideRenameInput) {
    const id = guideRenameInput.dataset.guideRenameInput;
    guideRenameOpen.delete(id);
    if (t.value.trim()) return store.update((d) => renameGuideDoc(d, id, t.value.trim()));
    return renderDrawerBody();
  }
  const refRenameInput = t.closest('[data-ref-rename-input]');
  if (refRenameInput) {
    const key = refRenameInput.dataset.refRenameInput;
    docRenameOpen.delete(key);
    if (t.value.trim()) return store.update((d) => renameRefDocument(d, key, t.value.trim()));
    return renderDrawerBody();
  }

  // Doc tag inputs commit themselves — no separate "+ Add" click needed.
  // Picking an existing tag from the datalist fires 'change' immediately
  // (a discrete selection, unlike a keystroke); typing a new one and
  // tabbing/Enter-ing away (see onKeydown) fires it on blur.
  const docTagInput = t.closest('[data-doc-tag-input]');
  if (docTagInput) {
    const id = docTagInput.dataset.docTagInput;
    const value = t.value.trim();
    t.value = '';
    if (value) return store.update((d) => addDocumentTag(d, id, value));
    return;
  }
  const refTagInput = t.closest('[data-ref-tag-input]');
  if (refTagInput) {
    const key = refTagInput.dataset.refTagInput;
    const value = t.value.trim();
    t.value = '';
    if (value) return store.update((d) => addRefDocumentTag(d, key, value));
    return;
  }

  // Direct follow-up request: "Include racial tracking and apply NPC
  // modifiers for the 5LFB ruleset" — picking an Origin (or the blank "—
  // None —" option to clear it) both sets the entity's own fiveLeaguesOrigin
  // field AND applies the one concrete numeric consequence of it (Human's
  // uncapped Will / Fey-blood's blocked Luck) to this same Character
  // Sheet's own Luck/Will tracks in the same store.update (domain/
  // fiveLeagues.js's setEntityFiveLeaguesOrigin).
  const originSelect = t.closest('[data-entity-five-leagues-origin]');
  if (originSelect) {
    return store.update((d) => setEntityFiveLeaguesOrigin(d, originSelect.dataset.entityFiveLeaguesOrigin, t.value));
  }
  // Direct follow-up request: "update the character sheet for 5lfb to
  // track character type, skills, origins, background, armor, gear
  // storage in self, backpack or stash, weapon traits, and spells... per
  // the ruleset" — one change-handler branch per new control, all keyed
  // directly off the explicit entity id embedded in their own data
  // attribute (same convention as the Origin select just above), not the
  // "active entity" convention the Weapon/Item table fields below use.
  const charTypeSelect = t.closest('[data-entity-five-leagues-character-type]');
  if (charTypeSelect) {
    return store.update((d) => setEntityFiveLeaguesCharacterType(d, charTypeSelect.dataset.entityFiveLeaguesCharacterType, t.value));
  }
  const backgroundSelect = t.closest('[data-entity-five-leagues-background]');
  if (backgroundSelect) {
    return store.update((d) => setEntityFiveLeaguesBackground(d, backgroundSelect.dataset.entityFiveLeaguesBackground, t.value));
  }
  // Five Leagues Skills' "+ Add skill…" dropdown (removal is the chip's ✕, in onClick).
  const skillAdd = t.closest('[data-entity-five-leagues-skill-add]');
  if (skillAdd) {
    const entityId = skillAdd.dataset.entityFiveLeaguesSkillAdd;
    const skillKey = t.value;
    if (!skillKey) return;
    const ent = getEntity(store.get(), entityId);
    if (ent && (ent.fiveLeaguesSkills || []).includes(skillKey)) return;
    return store.update((d) => toggleEntityFiveLeaguesSkill(d, entityId, skillKey));
  }
  const armorBodySelect = t.closest('[data-entity-five-leagues-armor-body]');
  if (armorBodySelect) {
    return store.update((d) => setEntityFiveLeaguesArmorBody(d, armorBodySelect.dataset.entityFiveLeaguesArmorBody, t.value));
  }
  const armorFlag = t.closest('[data-entity-five-leagues-armor-flag]');
  if (armorFlag) {
    const [entityId, flag] = armorFlag.dataset.entityFiveLeaguesArmorFlag.split('::');
    return store.update((d) => setEntityFiveLeaguesArmorFlag(d, entityId, flag, t.checked));
  }
  const armorImprovement = t.closest('[data-entity-five-leagues-armor-improvement]');
  if (armorImprovement) {
    const [entityId, key] = armorImprovement.dataset.entityFiveLeaguesArmorImprovement.split('::');
    return store.update((d) => toggleEntityFiveLeaguesArmorImprovement(d, entityId, key));
  }
  const spellAdd = t.closest('[data-entity-five-leagues-spell-add]');
  if (spellAdd) {
    if (!spellAdd.value) return;
    const entityId = spellAdd.dataset.entityFiveLeaguesSpellAdd;
    return store.update((d) => setEntityFiveLeaguesSpellKnown(d, entityId, spellAdd.value, true));
  }
  // Direct follow-up request: "the weapon selection is important...
  // Display in the statblock box in the combat tracker the active weapon
  // selected. have this be a link to select from a list of possible
  // weapons in the entity's worn gear (not backpack or stash). the
  // selection will become the active weapon used to determine ranged/
  // melee rules." — this <select> renders for EVERY row (drawers/
  // index.js's fiveLeaguesActiveWeaponSelectHtml), not just the current
  // Attacker's; the choice is PERSISTED on the entity itself (unlike
  // combatAttackerEntryId/combatDefenderEntryId/combatOptions, all
  // ephemeral), so it's a real store.update(), not just a re-render.
  const activeWeaponSelect = t.closest('[data-combat-tracker-active-weapon]');
  if (activeWeaponSelect) {
    const entryId = activeWeaponSelect.dataset.combatTrackerActiveWeapon;
    const doc = store.get();
    const entry = listCombatTrackerEntries(doc).find((en) => en.id === entryId);
    if (!entry) return;
    return store.update((d) => setEntityFiveLeaguesActiveWeapon(d, entry.entityId, t.value));
  }
  // Direct follow-up request: "during a ranged combat attack, prompt the
  // user for range details per rules on p.39 regarding distance and
  // cover" — only ever rendered (renderCombatTrackerPanel) when the
  // Attacker's own active weapon resolves to ranged; ephemeral, same as
  // the rest of combatOptions.
  const rangedBandSelect = t.closest('[data-combat-tracker-ranged-band]');
  if (rangedBandSelect) {
    combatOptions = { ...combatOptions, rangedBand: t.value };
    return renderCombatTrackerPanel();
  }
  // "weapon selection in combat tracker does not select an item from the
  // list" (direct follow-up bug report) — a Bestiary enemy has no
  // Weapons table at all (p.152), so there's no weapon list for IT to
  // pick from; this is the ephemeral, per-exchange substitute (same
  // posture as every other combatOptions checkbox here) only ever
  // rendered for such an entity when its own Ranged field says some of
  // its models carry a ranged weapon.
  const shooterMovedToggle = t.closest('[data-combat-tracker-shooter-moved]');
  if (shooterMovedToggle) {
    combatOptions = { ...combatOptions, shooterMoved: t.checked };
    return renderCombatTrackerPanel();
  }
  if (t.closest('[data-combat-tracker-lock]')) {
    return store.update((d) => setCombatTrackerLocked(d, t.checked));
  }
  const enemyRangedToggle = t.closest('[data-combat-tracker-enemy-ranged-toggle]');
  if (enemyRangedToggle) {
    combatOptions = { ...combatOptions, enemyRangedActive: t.checked };
    return renderCombatTrackerPanel();
  }
  // Direct follow-up request: "Factor in armor and all other combat
  // conditions listed in the basic... ruleset... Prompt with questions
  // for optional attributes or abilities or buffs... to be applied" — the
  // inline "Combat Options" form (renderCombatTrackerPanel) rendered once
  // both Attacker and Defender are picked; every field here just patches
  // the one ephemeral combatOptions object, read by the Attack button's
  // own click handler above.
  const tacticSelect = t.closest('[data-combat-tracker-tactic]');
  if (tacticSelect) {
    // "This tactic [Fight Furiously] is not selectable if the enemy can
    // Counter Attack" (p.40) — the <option> itself is disabled in that
    // state (see renderCombatTrackerPanel), so a real browser never
    // actually sends this value, but a defensive fallback to 'fight'
    // costs nothing.
    const tactic = (t.value === 'furiously' && combatOptions.counterAttack) ? 'fight' : t.value;
    combatOptions = { ...combatOptions, tactic };
    return renderCombatTrackerPanel();
  }
  const furiousStatSelect = t.closest('[data-combat-tracker-furious-stat]');
  if (furiousStatSelect) {
    combatOptions = { ...combatOptions, furiousBonusStat: t.value };
    return renderCombatTrackerPanel();
  }
  const counterAttackCheckbox = t.closest('[data-combat-tracker-counter-attack]');
  if (counterAttackCheckbox) {
    // Ticking Counter Attack while Fight Furiously is selected reverts
    // the tactic back to Simply Fight, mirroring the same real
    // restriction the tactic <select>'s own disabled option enforces.
    const nextTactic = (t.checked && combatOptions.tactic === 'furiously') ? 'fight' : combatOptions.tactic;
    combatOptions = { ...combatOptions, counterAttack: t.checked, tactic: nextTactic };
    return renderCombatTrackerPanel();
  }
  const defenderStunnedCheckbox = t.closest('[data-combat-tracker-defender-stunned]');
  if (defenderStunnedCheckbox) {
    combatOptions = { ...combatOptions, defenderStunned: t.checked };
    return renderCombatTrackerPanel();
  }
  const attackerStunnedCheckbox = t.closest('[data-combat-tracker-attacker-stunned]');
  if (attackerStunnedCheckbox) {
    combatOptions = { ...combatOptions, attackerStunned: t.checked };
    return renderCombatTrackerPanel();
  }
  // Items table field edits (self/backpack/stash Location included — it's
  // just another key on the same generic patch) — "active entity"
  // addressing, same convention the Weapon table's own data-statblock-
  // weapon-field handler below uses, since this table only ever renders
  // inside the currently-open Entity Editor.
  const itemField = t.closest('[data-statblock-item-field]');
  if (itemField) {
    const [gi, ii, key] = itemField.dataset.statblockItemField.split('::');
    const active = store.get().entities.activeId;
    return store.update((d) => updateEntityStatblockItem(d, active, Number(gi), Number(ii), { [key]: key === 'qty' ? itemQty(t.value) : t.value }));
  }
  // The Party's Shared Items (direct request, 2026-12-28): the same table.
  const partyItemField = t.closest('[data-party-item-field]');
  if (partyItemField) {
    const [ii, key] = partyItemField.dataset.partyItemField.split('::');
    return store.update((d) => updatePartyItem(d, Number(ii), { [key]: t.value }));
  }
  // Shared Assets / Storage rows (Backpack / Stash), the same table.
  const partyAssetNote = t.closest('[data-party-asset-entity-note]');
  if (partyAssetNote) return store.update((d) => setPartyAssetEntityNote(d, partyAssetNote.dataset.partyAssetEntityNote, t.value));
  const partyAssetField = t.closest('[data-party-asset-field]');
  if (partyAssetField) {
    const [ii, key, where] = partyAssetField.dataset.partyAssetField.split('::');
    return store.update((d) => updatePartySharedAsset(d, Number(ii), { [key]: t.value }, { storage: where === 'storage' }));
  }
  const partyAssetCatalog = t.closest('[data-party-asset-catalog-add]');
  if (partyAssetCatalog) {
    const item = t.value ? findFiveLeaguesItem(t.value) : null;
    const storage = partyAssetCatalog.dataset.partyAssetCatalogAdd === 'storage';
    if (item) return store.update((d) => addPartySharedAsset(d, { name: item.label, notes: item.text }, { storage }));
    return;
  }
  const partyItemCatalog = t.closest('[data-party-item-catalog-add]');
  if (partyItemCatalog) {
    const item = t.value ? findFiveLeaguesItem(t.value) : null;
    if (item) return store.update((d) => addPartyItem(d, { name: item.label, notes: item.text, location: 'backpack' }));
    return;
  }
  // Weapon/Item catalog quick-ADD pickers — selecting an option creates a
  // brand new row already filled from the catalog (no separate "Add"
  // click needed); the picker itself isn't backed by any stored value, so
  // the re-render after store.update naturally puts it back to its own
  // placeholder option. Direct follow-up request: the Weapons table used
  // to have a PER-ROW catalog picker (quick-filling an existing row in
  // place) — removed in favor of this, matching Items' own "+ Add from
  // catalog…" shape exactly, so picking a weapon now creates the row
  // rather than needing "+ Custom Weapon" first and a second picker after.
  const weaponCatalogAdd = t.closest('[data-fiveleagues-weapon-catalog-add]');
  if (weaponCatalogAdd) {
    const gi = Number(weaponCatalogAdd.dataset.fiveleaguesWeaponCatalogAdd);
    const active = store.get().entities.activeId;
    if (t.value) return store.update((d) => addFiveLeaguesWeaponFromCatalog(d, active, gi, t.value));
    return;
  }
  const itemCatalogAdd = t.closest('[data-fiveleagues-item-catalog-add]');
  if (itemCatalogAdd) {
    const gi = Number(itemCatalogAdd.dataset.fiveleaguesItemCatalogAdd);
    const active = store.get().entities.activeId;
    if (t.value) return store.update((d) => addFiveLeaguesItemFromCatalog(d, active, gi, t.value));
    return;
  }
  // Campaign wiki page settings and the Wiki panel's type filter
  // (design/WIKI-ROADMAP.md W2).
  if (t.closest('[data-wiki-type]')) { wikiType = t.value; return renderDrawerBody(); }
  const wikiAliases = t.closest('[data-wiki-aliases]');
  if (wikiAliases) return store.update((d) => setEntityAliases(d, wikiAliases.dataset.wikiAliases, t.value));
  const wikiPlace = t.closest('[data-wiki-place-kind]');
  if (wikiPlace) return store.update((d) => setPlaceKind(d, wikiPlace.dataset.wikiPlaceKind, t.value));
  // Place details on a Location record (domain/placeDetails.js).
  const placeThemeSel = t.closest('[data-place-theme]');
  if (placeThemeSel) return store.update((d) => setSiteTheme(d, placeThemeSel.dataset.placeTheme, t.value));
  // An NPC's background details and traits (direct request, 2026-12-25).
  const bgText = t.closest('[data-bg-detail-text]');
  if (bgText) { const [eid, rid] = bgText.dataset.bgDetailText.split('::'); const d = backgroundDetails(getEntity(store.get(), eid)).find((x) => x.id === rid); return store.update((doc) => setBackgroundDetail(doc, eid, { ...(d || {}), id: rid, text: t.value })); }
  const bgAdd = t.closest('[data-bg-detail-add]');
  if (bgAdd) {
    const eid = bgAdd.dataset.bgDetailAdd;
    const value = t.value.trim(); t.value = '';
    if (!value) return;
    const m = /^([^:]{1,30}):\s*(.+)$/.exec(value);
    bgCustomDetailFor = null;
    return store.update((doc) => setBackgroundDetail(doc, eid, { label: m ? m[1].trim() : 'Detail', text: m ? m[2].trim() : value }));
  }
  const bgRollTable = t.closest('[data-bg-detail-roll-table]');
  if (bgRollTable) {
    const eid = bgRollTable.dataset.bgDetailRollTable;
    if (t.value === '__custom') {
      t.value = '';
      bgCustomDetailFor = eid;
      renderDrawerBody();
      const box = root.querySelector(`[data-bg-detail-add="${CSS.escape(eid)}"]`);
      if (box) box.focus();
      return;
    }
    const [bookId, tableId] = String(t.value || '').split('::'); t.value = '';
    const { table, r } = rollBookTable(bookId, tableId) || {};
    if (!r || !r.row) return;
    const label = tableShortLabel(table);
    store.update((doc) => setBackgroundDetail(doc, eid, { label, text: r.row.text, tableId, bookId }));
    toast(`${label}: rolled ${r.roll}, ${r.row.text}`);
    return;
  }
  const traitInput = t.closest('[data-entity-trait-input]');
  if (traitInput) {
    const eid = traitInput.dataset.entityTraitInput;
    const value = t.value.trim(); t.value = '';
    if (!value) return;
    const e = getEntity(store.get(), eid);
    return store.update((doc) => setEntityTraits(doc, eid, [...((e && e.traits) || []), ...value.split(/[,;]/)]));
  }
  // Battle Conditions and Results rows (direct request, 2026-12-25).
  // A Battle Conditions or Results row's text, side or kind.
  for (const [field, attr] of [['text', 'battleText'], ['side', 'battleSide'], ['kind', 'battleKind']]) {
    const el = t.closest(`[data-battle-${field}]`);
    if (!el) continue;
    const [encId, list, rowId] = el.dataset[attr].split('::');
    return store.update((d) => updateBattleRow(d, encId, list, rowId, { [field]: t.value }));
  }
  const battleAdd = t.closest('[data-battle-add]');
  if (battleAdd) {
    const [encId, list] = battleAdd.dataset.battleAdd.split('::');
    const value = t.value.trim();
    t.value = '';
    if (!value) return;
    const kind = list === 'results' ? (/^friend\b/i.test(value) ? 'friend' : /injur|wound|casualt/i.test(value) ? 'injury' : /loot|treasure/i.test(value) ? 'loot' : /gold|credit|xp|reward|story point/i.test(value) ? 'reward' : 'other') : '';
    return store.update((d) => addBattleRow(d, encId, list, { text: value, side: 'both', kind }));
  }
  const battleRollTable = t.closest('[data-battle-roll-table]');
  if (battleRollTable) {
    const [encId, list] = battleRollTable.dataset.battleRollTable.split('::');
    const [bookId, tableId] = String(t.value || '').split('::');
    t.value = '';
    const { table, r } = rollBookTable(bookId, tableId) || {};
    if (!r || !r.row) return;
    const text = `${table.title}: ${r.row.text}`;
    const kind = list === 'results' ? (table.category === 'injury' ? 'injury' : /loot/i.test(table.title) ? 'loot' : 'reward') : '';
    store.update((d) => logRoll(addBattleRow(d, encId, list, { text, side: 'both', kind, source: 'table', sourceRef: '' }), `${table.book} ${table.title} (p.${table.page}): rolled ${r.roll}, ${r.row.text}`, 'Oracle'));
    toast(`Rolled ${r.roll}: ${r.row.text}`);
    return;
  }
  const rbCat = t.closest('[data-rb-glossary-category]');
  if (rbCat) { rbGlossaryCategory = t.value; return renderDrawerBody(); }
  const placeParentSel = t.closest('[data-place-parent]');
  if (placeParentSel) {
    const childId = placeParentSel.dataset.placeParent;
    if (t.value !== '__new') return store.update((d) => setPlaceParent(d, childId, t.value));
    // "Create new location" (direct request, 2026-12-28): as the Entities
    // panel's + does, a new Location opens with its name field focused; this
    // one is already inside it, so its Inside list shows it once it's named.
    let newId = null;
    store.update((d) => { const r = createParentPlace(d, childId); newId = r.id; return r.campaign; });
    if (!newId) return;
    openDrawerTab('entity-detail');
    focusInspectorNameNextRender = true;
    return store.update((d) => setActiveEntity(d, newId));
  }
  const placeDc = t.closest('[data-place-dungeon-content]');
  if (placeDc) {
    const [locId, kind] = placeDc.dataset.placeDungeonContent.split('::');
    return store.update((d) => setPlaceDungeonContent(d, locId, kind, t.value));
  }
  const placeField = t.closest('[data-place-field]');
  if (placeField) {
    const [locId, field] = placeField.dataset.placeField.split('::');
    return store.update((d) => editPlaceDetail(d, locId, field, t.value));
  }
  // The Factions panel's profile fields, methods, flags, pins and search.
  // Entities panel Group by: grouping shows every type (the type filter goes
  // to All), so each group's linked records are all listed.
  const groupBySel = t.closest('[data-entity-group-by]');
  if (groupBySel) { entityGroupBy = t.value; if (entityGroupBy) entityTypeFilter = ''; return render(); }
  // The Party faction's name, on its Factions page (blank goes back to
  // The Party: updateEntity).
  const fxName = t.closest('[data-fx-name]');
  if (fxName) return store.update((d) => updateEntity(d, fxName.dataset.fxName, { name: t.value.trim() }));
  const fxProfile = t.closest('[data-fx-profile]');
  if (fxProfile) {
    const [fid, path] = fxProfile.dataset.fxProfile.split('::');
    return store.update((d) => setFactionProfile(d, fid, path, t.value));
  }
  const fxMethod = t.closest('[data-fx-method]');
  if (fxMethod) {
    const [fid, m] = fxMethod.dataset.fxMethod.split('::');
    return store.update((d) => {
      const cur = factionProfile(getEntity(d, fid)).methods;
      return setFactionProfile(d, fid, 'methods', t.checked ? [...cur, m] : cur.filter((x) => x !== m));
    });
  }
  const fxFlag = t.closest('[data-fx-flag]');
  if (fxFlag) {
    const [fid, k] = fxFlag.dataset.fxFlag.split('::');
    return store.update((d) => setFactionProfile(d, fid, k, t.checked));
  }
  const fxPin = t.closest('[data-fx-pin]');
  if (fxPin) {
    const [from, to, field] = fxPin.dataset.fxPin.split('::');
    return store.update((d) => pinStanding(d, from, to, t.value === '' ? null : Number(t.value), field));
  }
  if (t.closest('[data-fx-search]')) { factionsSearch = t.value; return renderDrawerBody(); }
  const fxHist = t.closest('[data-fx-hist-filter]');
  if (fxHist) { factionsHistFilter = { ...factionsHistFilter, [fxHist.dataset.fxHistFilter]: t.value }; return renderDrawerBody(); }
  const fxFilter = t.closest('[data-fx-filter]');
  if (fxFilter) { factionsFilter = { ...factionsFilter, [fxFilter.dataset.fxFilter]: t.value }; return renderDrawerBody(); }
  // The Faction Turn preview (F3): keep/untick an action, set its band.
  const fxRunKeep = t.closest('[data-fx-run-keep]');
  if (fxRunKeep) {
    const id = fxRunKeep.dataset.fxRunKeep;
    if (t.checked) runSkip.delete(id); else runSkip.add(id);
    return renderDrawerBody();
  }
  // Conflicts and fates (F5): resolve along a path, merge into a faction.
  const fxConfResolve = t.closest('[data-fx-conflict-resolve]');
  if (fxConfResolve && t.value) return store.update((d) => moveConflict(d, fxConfResolve.dataset.fxConflictResolve, 'resolve', { path: t.value }).campaign);
  const fxFateMerge = t.closest('[data-fx-fate-merge]');
  if (fxFateMerge && t.value) {
    store.update((d) => proposeFactionFate(d, 'merge', fxFateMerge.dataset.fxFateMerge, { intoId: t.value }).campaign);
    factionsTab = 'review'; reviewTab = 'needs'; factionsDetailId = '';
    renderDrawerBody();
    return toast('Proposed as a critical decision. Check its ripple in Review, then Accept or Reject.');
  }
  // Playable content (F6): promote a Hook, its claim, the Hooks filters,
  // territory edges and Location state.
  const fxPromote = t.closest('[data-fx-hook-promote]');
  if (fxPromote && t.value) {
    const hookId = fxPromote.dataset.fxHookPromote;
    const to = t.value;
    if (to === 'encounter' && composerHoldsUnsaved(store.get())
      && !window.confirm('Open the new Encounter in the Composer? This replaces the unsaved Encounter Composer. Choose Cancel to make the Encounter without opening it.')) {
      store.update((d) => promoteHook(d, hookId, to).campaign);
      renderDrawerBody();
      return toast('Encounter made from the Hook. Open it from the Hook card or Entities. Undo from History.');
    }
    let r = { createdId: '', kind: '' };
    store.update((d) => { r = promoteHook(d, hookId, to, { claim: factionsHookClaim[hookId] || '' }); return r.campaign; });
    if (!r.createdId) { renderDrawerBody(); return toast('Only an open Hook can be promoted.'); }
    if (to === 'encounter') {
      store.update((d) => loadEncounterIntoComposer(d, r.createdId));
      showComposerTab('who');
      render();
      return toast('Encounter made from the Hook and opened in the Composer, WHO to HOW filled in. Undo from History.');
    }
    renderDrawerBody();
    const where = { mission: 'Missions', rumor: 'the Journal', discovery: 'Entities (Lore)', thread: 'Threads' }[to] || 'the campaign';
    return toast(`Promoted: it is now in ${where}, linked to its event. Undo from History.`);
  }
  const fxClaim = t.closest('[data-fx-hook-claim]');
  if (fxClaim) { factionsHookClaim = { ...factionsHookClaim, [fxClaim.dataset.fxHookClaim]: t.value }; return undefined; }
  const fxHookFilter = t.closest('[data-fx-hook-filter]');
  if (fxHookFilter) { factionsHookFilter = { ...factionsHookFilter, [fxHookFilter.dataset.fxHookFilter]: t.value }; return renderDrawerBody(); }
  const fxLocState = t.closest('[data-fx-locstate]');
  if (fxLocState) {
    const [lid, key] = fxLocState.dataset.fxLocstate.split('::');
    return store.update((d) => setLocationState(d, lid, key, t.value));
  }
  const fxTerrType = t.closest('[data-fx-terr-type]');
  if (fxTerrType) {
    const [fid, lid] = fxTerrType.dataset.fxTerrType.split('::');
    const cur = territoryEdges(store.get(), { factionId: fid, locationId: lid })[0];
    return store.update((d) => recordTerritoryChange(d, { factionId: fid, locationId: lid, type: t.value, hold: cur ? cur.hold : '' }).campaign);
  }
  const fxTerrHold = t.closest('[data-fx-terr-hold]');
  if (fxTerrHold) {
    const [fid, lid, type] = fxTerrHold.dataset.fxTerrHold.split('::');
    return store.update((d) => recordTerritoryChange(d, { factionId: fid, locationId: lid, type, hold: t.value }).campaign);
  }
  if (t.closest('[data-fx-terr-new]')) return undefined;
  // F8: blocs, leader/heir/succession, pools and knowledge records.
  const fxBloc = t.closest('[data-fx-bloc]');
  if (fxBloc) {
    const [fid, bid, key] = fxBloc.dataset.fxBloc.split('::');
    return store.update((d) => updateFactionBloc(d, fid, bid, key, t.value));
  }
  const fxPolitics = t.closest('[data-fx-politics]');
  if (fxPolitics) {
    const [fid, key] = fxPolitics.dataset.fxPolitics.split('::');
    return store.update((d) => setFactionPolitics(d, fid, key, t.value));
  }
  const fxPool = t.closest('[data-fx-pool]');
  if (fxPool) {
    const [fid, pid, key] = fxPool.dataset.fxPool.split('::');
    return store.update((d) => updateFactionPool(d, fid, pid, key, t.value));
  }
  const fxKnow = t.closest('[data-fx-know]');
  if (fxKnow) {
    const [kid, key] = fxKnow.dataset.fxKnow.split('::');
    return store.update((d) => updateKnowledge(d, kid, key, t.value));
  }
  const fxKnowerAdd = t.closest('[data-fx-knower-add]');
  if (fxKnowerAdd && t.value) return store.update((d) => setKnower(d, fxKnowerAdd.dataset.fxKnowerAdd, t.value, true));
  if (t.closest('[data-fx-know-new]')) return undefined;
  // The Review Queue (F4): partial approval, Modify and Defer.
  const fxRvChange = t.closest('[data-fx-rv-change]');
  if (fxRvChange) {
    const key = fxRvChange.dataset.fxRvChange;
    if (t.checked) reviewSkip.delete(key); else reviewSkip.add(key);
    return renderDrawerBody();
  }
  const fxRvValue = t.closest('[data-fx-rv-value]');
  if (fxRvValue) {
    const [eventId, changeId] = fxRvValue.dataset.fxRvValue.split('::');
    return store.update((d) => modifyReviewChange(d, eventId, changeId, t.value));
  }
  const fxRvDefer = t.closest('[data-fx-rv-defer]');
  if (fxRvDefer && t.value) {
    const [until, triggerKind] = t.value.split(':');
    store.update((d) => deferReview(d, fxRvDefer.dataset.fxRvDefer, { until, triggerKind: triggerKind || '' }));
    renderDrawerBody();
    return toast('Deferred. It returns to the queue when that comes round.');
  }
  const fxRunBand = t.closest('[data-fx-run-band]');
  if (fxRunBand && t.value) {
    const [runId, actionId] = fxRunBand.dataset.fxRunBand.split('::');
    return store.update((d) => setRunActionBand(d, runId, actionId, t.value));
  }
  // Settings > Factions (U11).
  const fxSetting = t.closest('[data-fx-setting]');
  if (fxSetting) return store.update((d) => setFactionSetting(d, fxSetting.dataset.fxSetting, t.type === 'checkbox' ? t.checked : t.value));
  if (t.closest('[data-tl-entity]')) { timelineEntityId = t.value; return render(); }
  // The Timeline's edit mode.
  const tlRename = t.closest('[data-tl-rename]');
  if (tlRename) {
    const [kind, id] = tlRename.dataset.tlRename.split('::');
    if (!String(t.value).trim()) { toast('A name cannot be empty'); return renderDrawerBody(); }
    // A scene description is used once (direct request, 2026-12-20).
    const taken = kind === 'scene' ? sceneSummaryTakenBy(store.get(), id, t.value) : null;
    if (taken) { toast(`Scene ${taken.number || ''} already has that description`); return renderDrawerBody(); }
    return store.update((d) => renameStoryItem(d, kind, id, t.value));
  }
  const stepDone = t.closest('[data-scene-step-done]');
  if (stepDone) {
    const [encId, stepId] = stepDone.dataset.sceneStepDone.split('::');
    return store.update((d) => setSceneStepDone(d, encId, stepId, t.checked));
  }
  // The Tale the Timeline shows (tales.js).
  const talePick = t.closest('[data-tl-tale]');
  if (talePick) { timelineTale[talePick.dataset.tlTale] = t.value; return renderDrawerBody(); }
  // A turn step moves to another scene of its Tale (edit mode).
  const stepScene = t.closest('[data-tl-step-scene]');
  if (stepScene && t.value) {
    const [fromId, stepId] = stepScene.dataset.tlStepScene.split('::');
    const before = store.get();
    store.update((d) => moveStepToScene(d, fromId, stepId, t.value));
    if (store.get() === before) { renderDrawerBody(); return toast(MOVE_REFUSED); }
    const sc = (store.get().scenes || []).find((x) => x.id === t.value);
    return toast(`Moved to Scene ${(sc && sc.number) || ''}`.trim());
  }
  // A turn step no scene plays yet, added to this scene (direct request,
  // 2026-12-13): play moves on past it.
  const addStep = t.closest('[data-scene-add-step]');
  if (addStep) {
    const stepId = t.value;
    if (!stepId) return;
    timelineAddStepFor = '';
    store.update((d) => withTurnStepListsOverlay(d, (c) => addStepToScene(c, addStep.dataset.sceneAddStep, stepId)));
    const sc = (store.get().scenes || []).find((s) => s.id === addStep.dataset.sceneAddStep);
    if (!sc || !(sc.spansSteps || []).includes(stepId)) { renderDrawerBody(); return toast('That step already has its scene'); }
    return toast(`Added to Scene ${sc.number || ''}`.trim());
  }
  // A scene's turn step moves to another of its Encounters, or to a new
  // Encounter of its own (direct request, 2026-12-20).
  const stepEnc = t.closest('[data-tl-step-encounter]');
  if (stepEnc) {
    const [sceneId, stepId] = stepEnc.dataset.tlStepEncounter.split('::');
    const to = t.value;
    if (!to) return;
    if (to === 'new') {
      if (composerHoldsUnsaved(store.get()) && !window.confirm('Make a new Encounter for this step? This replaces the unsaved Encounter Composer. Save it first if you want to keep it.')) return renderDrawerBody();
      let made = null;
      store.update((d) => withTurnStepListsOverlay(d, (c) => { const r = encounterForSceneSteps(c, sceneId, [stepId]); made = r.id; return r.campaign; }));
      return toast(made ? 'New Encounter for this step' : 'That step is not in this scene');
    }
    store.update((d) => assignStepToEncounter(d, sceneId, stepId, to));
    const e = getEntity(store.get(), to);
    return toast(`Moved to ${(e && e.name) || 'the Encounter'}`);
  }
  const tlMove = t.closest('[data-tl-move]');
  if (tlMove && t.value) {
    const [kind, id] = tlMove.dataset.tlMove.split('::');
    const before = store.get();
    store.update((d) => moveStoryItem(d, kind, id, t.value));
    if (store.get() === before) { renderDrawerBody(); return toast(MOVE_REFUSED); }
    return toast('Moved');
  }
  const tlTurnNo = t.closest('[data-tl-turn-number]');
  if (tlTurnNo) {
    if (!(Number(t.value) >= 1)) { toast('A Campaign Turn is 1 or more'); return renderDrawerBody(); }
    return store.update((d) => setTurnRecordNumber(d, tlTurnNo.dataset.tlTurnNumber, t.value));
  }
  // The Conflict entity's status, side fields and pressure gauges.
  const fconflictStatus = t.closest('[data-fconflict-status]');
  if (fconflictStatus) return store.update((d) => setConflictStatus(d, fconflictStatus.dataset.fconflictStatus, t.value));
  const fconflictSideField = t.closest('[data-fconflict-side-field]');
  if (fconflictSideField) {
    const [cid, sid, field] = fconflictSideField.dataset.fconflictSideField.split('::');
    return store.update((d) => updateConflictSide(d, cid, sid, field, t.value));
  }
  const fconflictPressure = t.closest('[data-fconflict-pressure]');
  if (fconflictPressure) {
    const [cid, key] = fconflictPressure.dataset.fconflictPressure.split('::');
    return store.update((d) => setConflictPressure(d, cid, key, t.value));
  }

  const ef = t.closest('[data-entity-field]');
  if (ef) {
    const active = store.get().entities.activeId;
    const field = ef.dataset.entityField;
    if (field === 'type') {
      const current = getEntity(store.get(), active);
      const genrePack = store.get().settings.genrePack;
      const from = current ? entityTypeLabel(current.type, genrePack) : '';
      const to = entityTypeLabel(t.value, genrePack);
      if (current && current.type !== t.value && !window.confirm(`Change entity type from ${from} to ${to}?`)) {
        t.value = current.type;
        return;
      }
    }
    // World Profile (docs/adr/0026): `gasGiant` is the first
    // checkbox-backed data-entity-field, hence the type check. `bases`
    // and `tradeCodes` are dropdown-add + chip-remove instead of plain
    // fields (data-entity-base-add/-remove, data-entity-tradecode-add/
    // -remove below), so neither reaches this generic path anymore.
    // SWN Faction Turn Engine (docs/adr/0031): hp/facCreds/xp are the
    // first plain-number-backed fields — coerced via Number() same as the
    // checkbox branch, so the engine's arithmetic never receives a string.
    const value = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (Number(t.value) || 0) : t.value;
    // A rename carries every link to the old name along with it, and keeps
    // the old name as an alias (design/WIKI-ROADMAP.md W1).
    if (field === 'name') return store.update((d) => renameEntityEverywhere(d, ef.dataset.entityId || active, value));
    return store.update((d) => updateEntity(d, active, { [field]: value }));
  }

  const tradeCodeAdd = t.closest('[data-entity-tradecode-add]');
  if (tradeCodeAdd) {
    const id = tradeCodeAdd.dataset.entityTradecodeAdd;
    const code = t.value;
    if (code) store.update((d) => addLocationTradeCode(d, id, code));
    t.value = '';
    return;
  }
  const baseAdd = t.closest('[data-entity-base-add]');
  if (baseAdd) {
    const id = baseAdd.dataset.entityBaseAdd;
    const name = t.value;
    if (name) store.update((d) => addLocationBase(d, id, name));
    t.value = '';
    return;
  }

  const relLabel = t.closest('[data-entity-rel-label]');
  if (relLabel) { const active = store.get().entities.activeId; return store.update((d) => updateRelationshipLabel(d, active, relLabel.dataset.entityRelLabel, t.value)); }

  // The Navigator's Add to Scene: the step being played joins the chosen
  // Encounter's goals and its scene (a new scene in the step's stage when it
  // has none), leaving whichever scene of this turn had it.
  const addToScene = t.closest('[data-story-add-encounter]');
  if (addToScene) {
    const encId = t.value; if (!encId) return;
    const [slot, stepId] = String(addToScene.dataset.storyAddEncounter || '').split('::');
    store.update((d) => withTurnStepListsOverlay(d, (c) => addStepToEncounter(c, slot, stepId, encId)));
    const after = store.get();
    const enc = (after.entities.items || []).find((x) => x.id === encId);
    if (!enc || !(enc.turnStepIds || []).includes(stepId)) { t.value = ''; return toast("That Encounter's scene is in another Campaign Turn or set aside", 'warn'); }
    const sc = enc && (after.scenes || []).find((x) => x.id === enc.sceneId);
    return toast(`Step added to ${enc ? enc.name || 'the Encounter' : 'the Encounter'}${sc ? ` (Scene ${sc.number})` : ''}`);
  }
  // The Navigator's Encounter Notes (direct request, 2026-12-30): kept on
  // the Encounter's record, and added to the Journal with the Scene Summary.
  const encNotes = t.closest('[data-encounter-notes]');
  if (encNotes) return store.update((d) => updateEntity(d, encNotes.dataset.encounterNotes, { journalNotes: t.value }));

  // An NPC's Faction memberships: the Join picker makes it a Member Of.
  const factionJoin = t.closest('[data-faction-join]');
  if (factionJoin) { const id = factionJoin.dataset.factionJoin; const fid = t.value; if (!fid) return; return store.update((d) => joinFaction(d, id, fid)); }

  const relType = t.closest('[data-entity-rel-type]');
  if (relType) { const active = store.get().entities.activeId; return store.update((d) => updateRelationshipType(d, active, relType.dataset.entityRelType, t.value)); }

  const relStrength = t.closest('[data-entity-rel-strength]');
  if (relStrength) { const active = store.get().entities.activeId; return store.update((d) => updateRelationshipStrength(d, active, relStrength.dataset.entityRelStrength, t.value)); }

  // Party's own Relationships section (direct follow-up request) — same
  // shape as the entity-rel-* handlers just above, retargeted.
  const partyRelLabel = t.closest('[data-party-rel-label]');
  if (partyRelLabel) return store.update((d) => updatePartyRelationshipLabel(d, partyRelLabel.dataset.partyRelLabel, t.value));
  const partyRelType = t.closest('[data-party-rel-type]');
  if (partyRelType) return store.update((d) => updatePartyRelationshipType(d, partyRelType.dataset.partyRelType, t.value));
  const partyRelStrength = t.closest('[data-party-rel-strength]');
  if (partyRelStrength) return store.update((d) => updatePartyRelationshipStrength(d, partyRelStrength.dataset.partyRelStrength, t.value));

  const factionStat = t.closest('[data-faction-stat]');
  if (factionStat) {
    const [factionId, stat] = factionStat.dataset.factionStat.split('::');
    return store.update((d) => setFactionStat(d, factionId, stat, t.value));
  }

  // --- SWN Faction Turn Engine (docs/adr/0031): dropdown-add controls on
  // the Faction inspector's "Faction Turn" card, mirroring the existing
  // data-entity-base-add/data-entity-tradecode-add pattern exactly. ---
  const factionTagAdd = t.closest('[data-faction-tag-add]');
  if (factionTagAdd) {
    const factionId = factionTagAdd.dataset.factionTagAdd;
    const tagId = t.value;
    t.value = '';
    if (!tagId) return;
    return store.update((d) => {
      const f = getEntity(d, factionId);
      if (!f || (f.factionTags || []).length >= 2 || (f.factionTags || []).includes(tagId)) return d;
      return updateEntity(d, factionId, { factionTags: [...(f.factionTags || []), tagId] });
    });
  }
  const factionGoalSelect = t.closest('[data-faction-goal-select]');
  if (factionGoalSelect) {
    const factionId = factionGoalSelect.dataset.factionGoalSelect;
    const goalId = t.value;
    return store.update((d) => {
      let next = updateEntity(d, factionId, { currentGoalId: goalId });
      if (goalId) next = ensureFactionGoalTrack(next, factionId, goalId);
      return next;
    });
  }
  const factionBaseAdd = t.closest('[data-faction-base-add]');
  if (factionBaseAdd) {
    const factionId = factionBaseAdd.dataset.factionBaseAdd;
    const locationId = t.value;
    t.value = '';
    if (!locationId) return;
    let msg = '';
    store.update((d) => { const f = getEntity(d, factionId); const r = expandInfluence(d, { factionId, locationId, hp: Math.min(4, (f && f.facCreds) || 1) }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }
  const factionBuyAssetAdd = t.closest('[data-faction-buyasset-add]');
  if (factionBuyAssetAdd) {
    const factionId = factionBuyAssetAdd.dataset.factionBuyassetAdd;
    const [statType, catalogId] = (t.value || '').split('::');
    t.value = '';
    if (!statType || !catalogId) return;
    let msg = '';
    store.update((d) => { const f = getEntity(d, factionId); const r = buyAsset(d, { factionId, statType, catalogId, locationId: f && f.homeworldId }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }
  const factionEventsStepSelectChange = t.closest('[data-faction-events-step-select]');
  if (factionEventsStepSelectChange) { factionEventsStepFactionId = t.value; return renderDrawerBody(); }
  const factionEventsFactionFilterChange = t.closest('[data-faction-events-faction-filter]');
  if (factionEventsFactionFilterChange) { factionEventsFactionFilterId = t.value; return renderDrawerBody(); }
  const factionEventsLocationFilterChange = t.closest('[data-faction-events-location-filter]');
  if (factionEventsLocationFilterChange) { factionEventsLocationFilterId = t.value; return renderDrawerBody(); }

  // --- docs/adr/0032: GMAtlas Core provider selection + Refit Asset —
  // data-faction-field carries an explicit faction id (unlike the generic
  // data-entity-field, which only ever resolves against Cast's single
  // "active entity") so the Faction Turn card works correctly when it's
  // NOT the currently-open Cast entity (the Faction Events Roster). ---
  const factionField = t.closest('[data-faction-field]');
  if (factionField) {
    const [factionId, field] = factionField.dataset.factionField.split('::');
    const value = t.type === 'number' ? (Number(t.value) || 0) : t.value;
    return store.update((d) => updateEntity(d, factionId, { [field]: value }));
  }

  // --- WHO's scene-scoped NPC fields + WHERE's Location Details (docs/
  // adr/0041 Phase 13a/13b) — same explicit-id "id::field" shape as
  // data-faction-field above, since these edit a specific NPC/Location,
  // not necessarily Cast's active entity. ---
  const sceneNpcField = t.closest('[data-scene-npc-field]');
  if (sceneNpcField) {
    const [npcId, field] = sceneNpcField.dataset.sceneNpcField.split('::');
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => editNpcSceneField(d, sceneId, npcId, field, t.value));
  }
  const npcCurrentGoal = t.closest('[data-npc-current-goal]');
  if (npcCurrentGoal) {
    return store.update((d) => updateEntity(d, npcCurrentGoal.dataset.npcCurrentGoal, { currentGoal: t.value }));
  }
  const bystanderAdd = t.closest('[data-scene-bystander-add]');
  if (bystanderAdd) {
    const npcId = t.value;
    t.value = '';
    if (!npcId) return;
    const sceneId = currentSceneId();
    if (!sceneId) return;
    return store.update((d) => placeSceneActor(d, sceneId, 'bystander', npcId));
  }
  // Co-Pilot's Site Concept/Adventure Seed draft cards — plain textarea,
  // no re-render needed on edit (the DOM already shows what was typed);
  // just keep the ephemeral draft in sync so Copy/Send-to-Journal use the
  // edited text.
  const inspirationField = t.closest('[data-inspiration-field]');
  if (inspirationField) {
    inspirationDrafts[inspirationField.dataset.inspirationField] = t.value;
    return;
  }
  // Advisor suggestion drafts (advisorDrafts) — same live-sync-without-
  // re-render pattern as inspirationDrafts above; "the current text
  // suggestion should be editable... the default value can be changed."
  const advisorDraftInput = t.closest('[data-advisor-draft-input]');
  if (advisorDraftInput) {
    advisorDrafts[advisorDraftInput.dataset.advisorDraftInput] = t.value;
    return;
  }
  const locationField = t.closest('[data-location-field]');
  if (locationField) {
    const [locId, field] = locationField.dataset.locationField.split('::');
    // Sights/Smells/Sounds route through editLocationSensoryField (writes
    // an edit back to the sourcing oracle entry if the current value was
    // rolled, not typed); Object type/Star system/Sector are plain fields.
    if (field === 'sights' || field === 'smells' || field === 'sounds') {
      return store.update((d) => editLocationSensoryField(d, locId, field, t.value));
    }
    return store.update((d) => updateEntity(d, locId, { [field]: t.value }));
  }
  const locationFantasyField = t.closest('[data-location-fantasy-field]');
  if (locationFantasyField) {
    const [locId, field] = locationFantasyField.dataset.locationFantasyField.split('::');
    return store.update((d) => editLocationFantasyField(d, locId, field, t.value));
  }
  const factionFaRefit = t.closest('[data-faction-fa-refit]');
  if (factionFaRefit) {
    const [factionId, factionAssetId] = factionFaRefit.dataset.factionFaRefit.split('::');
    const newCatalogId = t.value;
    t.value = '';
    if (!newCatalogId) return;
    let msg = '';
    store.update((d) => { const r = refitAsset(d, { factionId, factionAssetId, newCatalogId }); msg = r.event.narrative; return r.campaign; });
    return toast(msg);
  }

  // --- Rules Constitution / Game System Activation (Ruleset Profile
  // Editor) — edits a draft, not the stored profile directly; Save/Cancel
  // below commit or discard (direct request: profile edits apply "when the
  // changes are saved," not instantly). ---
  const rulesProviderChoice = t.closest('[data-rules-provider-choice]');
  if (rulesProviderChoice) {
    const areaId = rulesProviderChoice.dataset.rulesProviderChoice;
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) {
      // '' = "Module for Profile": drop the stored pick so the area follows the module.
      const choices = { ...draft.ruleset.rulesProviderChoices };
      if (t.value) choices[areaId] = t.value; else delete choices[areaId];
      setProfileDraft(profileId, updateProfileRuleset(draft, { rulesProviderChoices: choices }));
    }
    return render();
  }
  // "Import my copy" (one book) and "Import my copies" (several, matched by
  // file name) under a license (drawers/index.js licenseRow).
  const licenseDocFile = t.closest('[data-license-doc-file]');
  if (licenseDocFile) {
    const picked = licenseDocFile.files && licenseDocFile.files[0];
    licenseDocFile.value = '';
    if (picked) importLicenseDoc(licenseDocFile.dataset.licenseDocFile, picked);
    return;
  }
  const licenseDocsFiles = t.closest('[data-license-docs-files]');
  if (licenseDocsFiles) {
    const lic = LICENSES.find((l) => l.id === licenseDocsFiles.dataset.licenseDocsFiles);
    const files = [...(licenseDocsFiles.files || [])];
    licenseDocsFiles.value = '';
    if (!lic || !files.length) return;
    const { matched, unmatched } = matchPickedPdfs(lic.docs, files.map((f) => f.name));
    (async () => {
      let saved = 0;
      for (const m of matched) if (await importLicenseDoc(m.file, files.find((f) => f.name === m.picked), { quiet: true, confirmName: false })) saved += 1;
      toast(`${saved} of ${lic.label}’s sourcebooks saved in this browser${unmatched.length ? `. Not recognised (import these one at a time): ${unmatched.join(', ')}` : ''}`);
    })();
    return;
  }
  // Licenses: install-wide ownership, written straight to appConfig (not a profile draft).
  const licenseToggle = t.closest('[data-license-toggle]');
  if (licenseToggle) {
    const id = licenseToggle.dataset.licenseToggle;
    // Signed in, the account decides ownership (licensing.js): a tick is an
    // account-wide "I own this", an untick deactivates it on every device.
    // The install's own tick is still recorded, for when it's signed out.
    if (account.getState().status === 'signed-in') {
      if (!t.checked && !window.confirm('Remove this license from your account? It turns off on every device you’re signed in on.')) {
        t.checked = true;
        return;
      }
      const owned = t.checked;
      store.updateAppConfig((cfg) => setLicense(cfg, id, owned));
      (owned ? account.attest([id]) : account.deactivate(id))
        .then(() => toast(owned ? 'Added to your account on every device.' : 'Removed from your account.'))
        .catch((err) => { toast(err.message || 'Couldn’t update your account.'); render(); });
      return;
    }
    return store.updateAppConfig((cfg) => setLicense(cfg, id, t.checked));
  }
  if (t.closest('[data-rpe-show-all-genre-packs]')) {
    showAllGenrePacksInRpe = t.checked;
    return render();
  }
  if (t.closest('[data-faction-pacing-scenes-per-round]')) {
    const n = Math.max(0, Number(t.value) || 0);
    return store.update((d) => { d.settings.factionPacing = { ...(d.settings.factionPacing || {}), scenesPerRound: n }; return d; });
  }
  if (t.closest('[data-faction-oracles-enabled-toggle]')) {
    const checked = t.checked;
    return store.update((d) => { d.settings.factionOraclesEnabled = checked; return d; });
  }

  // --- Faction Conflict (Living Faction Engine) — change-triggered
  // fields not covered by the generic data-entity-field handler above. ---
  const hookToggle = t.closest('[data-conflict-hook-toggle]');
  if (hookToggle) {
    const [id, hookId] = hookToggle.dataset.conflictHookToggle.split('::');
    return store.update((d) => toggleConflictSessionHookUsed(d, id, hookId));
  }
  const postureField = t.closest('[data-conflict-posture-field]');
  if (postureField) {
    const [id, factionId, field] = postureField.dataset.conflictPostureField.split('::');
    const value = field === 'cohesion' ? Number(t.value) || 0 : t.value;
    return store.update((d) => setConflictFactionPosture(d, id, factionId, { [field]: value }));
  }
  // WHAT's Conflict-chip detail box (direct follow-up request) — an
  // entity-scoped counterpart to data-entity-field (which always targets
  // doc.entities.activeId, the wrong entity here since the GM is looking
  // at WHAT, not Cast) for status/statedCause/rootCause/causeGapHook/
  // thirdPartyCasualty.
  const conflictField = t.closest('[data-conflict-field]');
  if (conflictField) {
    const [id, field] = conflictField.dataset.conflictField.split('::');
    return store.update((d) => updateEntity(d, id, { [field]: t.value }));
  }
  const asymmetryField = t.closest('[data-conflict-asymmetry-field]');
  if (asymmetryField) {
    const [id, field] = asymmetryField.dataset.conflictAsymmetryField.split('::');
    return store.update((d) => updateConflictInformationAsymmetry(d, id, { [field]: t.value }));
  }

  const oev = t.closest('[data-oracle-entry-value]');
  if (oev) {
    const [key, idx] = oev.dataset.oracleEntryValue.split('::');
    return store.update((d) => updateOracleEntry(d, key.split('>'), Number(idx), t.value));
  }

  const sval = t.closest('[data-statblock-val]');
  if (sval) {
    const { entityId, gi, fi } = parseStatblockKey(sval.dataset.statblockVal);
    return store.update((d) => setEntityStatblockField(d, entityId, gi, fi, { value: t.value }));
  }
  // Direct follow-up request: "format 'damage' use a '+0/+0' format
  // using two numbers with appended '+' and '/' separator to look the
  // same as the handbook" — the Bestiary 'fiveleagues-lifeform'
  // template's own Damage field (drawers/index.js's
  // fiveLeaguesEnemyDamagePillHtml) edits as two separate number inputs;
  // this reads BOTH (not just the one that fired the change) and writes
  // the combined "+X / +Y" string back through the same generic plain-
  // value setter every text field already uses — the field itself stays
  // one free-text string in storage the whole time.
  const damagePart = t.closest('[data-fiveleagues-enemy-damage-part]');
  if (damagePart) {
    const wrap = damagePart.closest('[data-fiveleagues-enemy-damage-key]');
    if (!wrap) return;
    const armorInput = wrap.querySelector('[data-fiveleagues-enemy-damage-part="armor"]');
    const toughnessInput = wrap.querySelector('[data-fiveleagues-enemy-damage-part="toughness"]');
    const combined = `${formatFiveLeaguesOvercome(armorInput.value)} / ${formatFiveLeaguesOvercome(toughnessInput.value)}`;
    const { entityId, gi, fi } = parseStatblockKey(wrap.dataset.fiveleaguesEnemyDamageKey);
    return store.update((d) => setEntityStatblockField(d, entityId, gi, fi, { value: combined }));
  }
  const sWeaponField = t.closest('[data-statblock-weapon-field]');
  if (sWeaponField) {
    const [gi, wi, key] = sWeaponField.dataset.statblockWeaponField.split('::');
    const active = store.get().entities.activeId;
    return store.update((d) => updateEntityStatblockWeapon(d, active, Number(gi), Number(wi), { [key]: t.type === 'checkbox' ? t.checked : t.value }));
  }
  const sAttackField = t.closest('[data-statblock-attack-field]');
  if (sAttackField) {
    const [gi, ai, key] = sAttackField.dataset.statblockAttackField.split('::');
    const active = store.get().entities.activeId;
    return store.update((d) => updateEntityStatblockAttack(d, active, Number(gi), Number(ai), { [key]: t.value }));
  }
  const sGear = t.closest('[data-statblock-gear]');
  if (sGear) {
    const gi = Number(sGear.dataset.statblockGear);
    const active = store.get().entities.activeId;
    return store.update((d) => setEntityStatblockGear(d, active, gi, t.value));
  }
  const sattr = t.closest('[data-statblock-attr-val]');
  if (sattr) {
    const { entityId, gi, fi } = parseStatblockKey(sattr.dataset.statblockAttrVal);
    return store.update((d) => setEntityStatblockAttributeValue(d, entityId, gi, fi, t.value));
  }

  // --- party trackers --- (kind/difficulty/max are creation-time-only —
  // see domain/party.js's updatePartyTracker — so only name and a counter's
  // raw value are ever patched here after creation)
  const trkName = t.closest('[data-party-tracker-name]');
  if (trkName) return store.update((d) => updatePartyTracker(d, trkName.dataset.partyTrackerName, { name: t.value }));
  const trkValue = t.closest('[data-party-tracker-value]');
  if (trkValue) return store.update((d) => updatePartyTracker(d, trkValue.dataset.partyTrackerValue, { value: Number(t.value) || 0 }));
  const trkDraftKind = t.closest('[data-party-tracker-draft-kind]');
  if (trkDraftKind) { partyTrackerDraftKind = trkDraftKind.value; return renderDrawerBody(); }

  // --- colony ---
  const colonyField = t.closest('[data-colony-field]');
  if (colonyField) {
    const key = colonyField.dataset.colonyField;
    // Campaign Turn (direct follow-up request) logs a Journal entry
    // whenever it actually changes — including a direct edit of the number
    // field itself, not just the dedicated advance buttons (End Turn ▸,
    // and the Turn Step widget's own "start the next Campaign Turn"
    // prompt) — but not on a blur that didn't change anything.
    if (key === 'campaignTurn') {
      const before = Math.max(1, Number(getColonyFields(store.get()).campaignTurn) || 1);
      const after = Math.max(1, Math.floor(Number(t.value) || 1));
      if (after === before) return store.update((d) => setColonyField(d, key, after));
      // A new Campaign Turn node on the Timeline (story-structure.md).
      return updateAndOpenJournal((d) => addNote(setColonyField(d, key, after), `Campaign Turn changed to ${after}.`, 'Planetfall', { timeline: 'campaign-turn' }));
    }
    return store.update((d) => setColonyField(d, key, t.value));
  }
  const crewField = t.closest('[data-colony-crew-field]');
  if (crewField) {
    const [id, field] = crewField.dataset.colonyCrewField.split('::');
    return store.update((d) => updateCrewRow(d, id, { [field]: t.value }));
  }
  const encounterField = t.closest('[data-colony-encounter-field]');
  if (encounterField) {
    const [id, field] = encounterField.dataset.colonyEncounterField.split('::');
    return store.update((d) => updateColonyEncounter(d, id, { [field]: t.value }));
  }

  // --- starship (Campaign panel's Starship tab, direct follow-up request) ---
  if (t.closest('[data-starship-name-field]')) {
    const active = store.get();
    const entityId = active.party && active.party.starshipEntityId;
    if (entityId) return store.update((d) => updateEntity(d, entityId, { name: t.value }));
    return;
  }
  // Typing a new Starship/Warband Campaign Turn logs the change, like
  // Colony's and like ▸ at a turn's last step, so the Timeline gains a new
  // Campaign Turn node (design/adr/story-structure.md).
  const partyTurnField = t.closest('[data-starship-campaign-turn]') ? ['starshipCampaignTurn', 'Starship']
    : t.closest('[data-warband-campaign-turn]') ? ['warbandCampaignTurn', 'Warband'] : null;
  if (partyTurnField) {
    const [field, source] = partyTurnField;
    const before = Math.max(1, Number(store.get().party && store.get().party[field]) || 1);
    const after = Math.max(1, Math.floor(Number(t.value) || 1));
    t.value = String(after);
    return store.update((d) => {
      d.party = d.party && typeof d.party === 'object' ? d.party : (d.party = {});
      d.party[field] = after;
      return after === before ? d : addNote(d, `${source} Campaign Turn changed to ${after}.`, source, { timeline: 'campaign-turn' });
    });
  }

  // --- world tracker ---
  const sectorNotes = t.closest('[data-sector-notes]');
  if (sectorNotes) {
    const [sx, sy] = sectorNotes.dataset.sectorNotes.split(',').map(Number);
    return store.update((d) => setSectorNotes(d, sx, sy, t.value));
  }
  // A Feature's own Description (direct follow-up request: "a two-row,
  // expandable Description textbox... accessed by clicking on the feature
  // listed from Features tab"), same commit-on-change shape as the sector
  // Notes field right above.
  const featureNotes = t.closest('[data-sector-feature-notes]');
  if (featureNotes) {
    const [sx, sy] = featureNotes.dataset.sectorCoord.split(',').map(Number);
    const featureId = featureNotes.dataset.sectorFeatureNotes;
    return store.update((d) => updateSectorFeatureNotes(d, sx, sy, featureId, t.value));
  }
  if (t.closest('[data-worldtracker-notes]')) return store.update((d) => setWorldTrackerNotes(d, t.value));
  const overlayIconPick = t.closest('[data-sector-overlay-icon]');
  if (overlayIconPick) {
    const [sx, sy] = overlayIconPick.dataset.sectorCoord.split(',').map(Number);
    return store.update((d) => setSectorOverlayIcon(d, sx, sy, t.value || null));
  }
  // Investigation Site is an icon BUTTON now (direct follow-up request),
  // not a checkbox — its toggle lives in onClick, with the rest of the
  // World Tracker action handlers.
  const resourceLevelInput = t.closest('[data-sector-resource-level]');
  if (resourceLevelInput) {
    const [sx, sy] = resourceLevelInput.dataset.sectorResourceLevel.split(',').map(Number);
    return store.update((d) => setSectorResourceLevel(d, sx, sy, t.value));
  }
  const hazardLevelInput = t.closest('[data-sector-hazard-level]');
  if (hazardLevelInput) {
    const [sx, sy] = hazardLevelInput.dataset.sectorHazardLevel.split(',').map(Number);
    return store.update((d) => setSectorHazardLevel(d, sx, sy, t.value));
  }

  // --- trade ---
  const tradeLoc = t.closest('[data-trade-location]');
  if (tradeLoc) { tradeLocationId = tradeLoc.value; return renderDrawerBody(); }
  const tradeLocTagFilter = t.closest('[data-trade-location-tag-filter]');
  if (tradeLocTagFilter) { tradeLocationTagFilter = tradeLocTagFilter.value; return renderDrawerBody(); }
  const tradeDial = t.closest('[data-trade-dial]');
  if (tradeDial) {
    const [locId, commodityId, field] = tradeDial.dataset.tradeDial.split('::');
    return store.update((d) => setMarketDial(d, locId, commodityId, field, Number(t.value)));
  }
  const contractField = t.closest('[data-contract-field]');
  if (contractField) {
    const [id, field] = contractField.dataset.contractField.split('::');
    return store.update((d) => updateContract(d, id, { [field]: t.value }));
  }

  // --- settings: Bestiary statblock template field edits ---
  const tplKey = t.closest('[data-tpl-field-key]');
  if (tplKey) { const [sys, idx] = tplKey.dataset.tplFieldKey.split('::'); return store.update((d) => updateTemplateField(d, sys, Number(idx), { key: t.value })); }
  const tplKind = t.closest('[data-tpl-field-kind]');
  if (tplKind) { const [sys, idx] = tplKind.dataset.tplFieldKind.split('::'); return store.update((d) => updateTemplateField(d, sys, Number(idx), { kind: t.value })); }
  const tplRoll = t.closest('[data-tpl-field-rollmethod]');
  if (tplRoll) { const [sys, idx] = tplRoll.dataset.tplFieldRollmethod.split('::'); return store.update((d) => updateTemplateField(d, sys, Number(idx), { rollMethod: t.value })); }
  const tplFormat = t.closest('[data-tpl-field-format]');
  if (tplFormat) { const [sys, idx] = tplFormat.dataset.tplFieldFormat.split('::'); return store.update((d) => updateTemplateField(d, sys, Number(idx), { format: t.value })); }

  const threadStatus = t.closest('[data-thread-status]');
  if (threadStatus) return store.update((d) => setThreadStatus(d, threadStatus.dataset.threadStatus, t.value));
  const threadPriority = t.closest('[data-thread-priority]');
  if (threadPriority) return store.update((d) => setThreadPriority(d, threadPriority.dataset.threadPriority, t.value));
  const worldFlagValue = t.closest('[data-worldflag-value]');
  if (worldFlagValue) return store.update((d) => updateWorldFlagValue(d, worldFlagValue.dataset.worldflagValue, t.value));
  const worldFlagNotes = t.closest('[data-worldflag-notes]');
  if (worldFlagNotes) return store.update((d) => updateWorldFlagNotes(d, worldFlagNotes.dataset.worldflagNotes, t.value));
  const tplMax = t.closest('[data-tpl-field-max]');
  if (tplMax) { const [sys, idx] = tplMax.dataset.tplFieldMax.split('::'); return store.update((d) => updateTemplateField(d, sys, Number(idx), { max: Number(t.value) || 5 })); }
  const tplTarget = t.closest('[data-tpl-field-target]');
  if (tplTarget) { const [sys, idx] = tplTarget.dataset.tplFieldTarget.split('::'); return store.update((d) => updateTemplateField(d, sys, Number(idx), { target: Number(t.value) || 6 })); }

  const num = t.closest('[data-ctx-num]');
  if (num) { const [key, field] = num.dataset.ctxNum.split('.'); return store.update((d) => patchContext(d, key, { [field]: Number(t.value) })); }

  const expDial = t.closest('[data-expedition-dial]');
  if (expDial) { const [threadId, field] = expDial.dataset.expeditionDial.split('::'); return store.update((d) => setExpeditionDial(d, threadId, field, Number(t.value))); }

  if (t.closest('[data-campaign-css-template]')) {
    const value = t.value;
    return store.updateCampaign(configCampaignId(), (d) => { d.meta.cssTemplate = value; return d; })
      .catch((err) => toast(`Couldn't save — ${err.message}`));
  }
  const guideTitleInput = t.closest('[data-guide-title-input]');
  if (guideTitleInput) { const id = getActiveGuideDoc(store.get()).id; if (t.value.trim()) return store.update((d) => renameGuideDoc(d, id, t.value.trim())); return; }
  // Ruleset Profile Editor fields (design/adr/rules-profiles-multi-
  // campaign.md): these six used to write straight onto the campaign doc's
  // own settings; they now edit an uncommitted DRAFT of whichever profile
  // the Ruleset Profile Editor tab currently has selected (defaults to the
  // active campaign's own profile) — nothing applies to real campaigns
  // until that draft is explicitly Saved (data-profile-draft-save, below).
  if (t.closest('[data-genre-pack-select]')) {
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, updateProfileRuleset(draft, { genrePack: t.value }));
    return render();
  }
  if (t.closest('[data-settings-stat-ruleset]')) {
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    // Direct follow-up report: "The scifi oracles should not be visible to
    // the fantasy (generic) genre and vice versa. I can see all the scifi
    // oracles in the current campaign linked to Five Leagues ruleset."
    // Genre Pack and Default ruleset used to be two fully independent
    // fields — picking a ruleset here never touched genrePack, so it could
    // easily stay pointed at whatever pack was active before. Now defaults
    // Genre Pack to this ruleset's own declared match (genrePackIdForRuleset,
    // rulesConstitution.js) at the same time, same values the seeded
    // "Five Leagues (Storyboard)"/"D&D 5e (Storyboard)" profiles already
    // set together — a GM can still pick a different Genre Pack afterward
    // for a deliberate mismatch, since this only fires on a ruleset change.
    if (draft) {
      const patch = { statRuleset: t.value };
      // Ironsworn has no Game System Activation/Rules Constitution entry
      // (see rulesets.js's RULESET_GENRE_PACK_HINTS comment), so it isn't
      // covered by genrePackIdForRuleset's own RULES_PROVIDERS lookup —
      // check this small explicit map too.
      const matchedPack = genrePackIdForRuleset(t.value) || RULESET_GENRE_PACK_HINTS[t.value];
      if (matchedPack) patch.genrePack = matchedPack;
      setProfileDraft(profileId, updateProfileRuleset(draft, patch));
    }
    return render();
  }
  if (t.closest('[data-settings-party-headline-fields]')) {
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    const fields = t.value.split(',').map((s) => s.trim()).filter(Boolean);
    if (draft) setProfileDraft(profileId, updateProfileRuleset(draft, { partyHeadlineFields: fields }));
    return render();
  }
  const turnStepListSelect = t.closest('[data-turnsteplist-select]');
  if (turnStepListSelect) { editingTurnStepListId = t.value; return render(); }
  const turnStepSlotAssign = t.closest('[data-turnstep-slot-assign]');
  if (turnStepSlotAssign) {
    const slot = turnStepSlotAssign.dataset.turnstepSlotAssign;
    const listId = t.value || null;
    return store.update((d) => {
      d.turnStepSlotAssignments = { ...(d.turnStepSlotAssignments || { colony: null, starship: null }), [slot]: listId };
      return d;
    });
  }
  const turnStepTextArea = t.closest('[data-turn-step-text]');
  if (turnStepTextArea) {
    const [listId, groupId, stepId] = turnStepTextArea.dataset.turnStepText.split('::');
    return store.updateAppConfig((cfg) => updateTurnStepText(cfg, listId, groupId, stepId, t.value));
  }
  const turnStepCrewTasksToggle = t.closest('[data-turn-step-crew-tasks]');
  if (turnStepCrewTasksToggle) {
    const [listId, groupId, stepId] = turnStepCrewTasksToggle.dataset.turnStepCrewTasks.split('::');
    return store.updateAppConfig((cfg) => setTurnStepShowCrewTasks(cfg, listId, groupId, stepId, t.checked));
  }
  // "Move to"/"Branches to" per-step pickers (direct follow-up request).
  const turnStepMoveCategory = t.closest('[data-turn-step-move-category]');
  if (turnStepMoveCategory) {
    const key = turnStepMoveCategory.dataset.turnStepMoveCategory;
    const [listId, groupId, stepId] = key.split('::');
    turnStepMoveEditOpen.delete(key); // picking a target closes the icon's edit row again
    if (!t.value) return renderDrawerBody(); // "— stay in <category> —" — no-op besides closing
    expandedTurnStepGroups.add(t.value);
    return store.updateAppConfig((cfg) => moveTurnStepToGroup(cfg, listId, groupId, stepId, t.value));
  }
  const turnStepBranchTo = t.closest('[data-turn-step-branch-to]');
  if (turnStepBranchTo) {
    const key = turnStepBranchTo.dataset.turnStepBranchTo;
    const [listId, groupId, stepId] = key.split('::');
    turnStepBranchEditOpen.delete(key);
    return store.updateAppConfig((cfg) => setTurnStepBranchTo(cfg, listId, groupId, stepId, t.value || null));
  }
  const crewTaskTextArea = t.closest('[data-crew-task-text]');
  if (crewTaskTextArea) {
    const taskId = crewTaskTextArea.dataset.crewTaskText;
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, updateCrewTaskText(draft, taskId, t.value));
    return render();
  }
  // Colony's Crew Tasks box — Party Member <select> (direct follow-up
  // request), purely ephemeral until Log commits it.
  const crewTaskAssign = t.closest('[data-crew-task-assign]');
  if (crewTaskAssign) return store.update((d) => setCrewTaskAssignment(d, crewTaskAssign.dataset.crewTaskAssign, t.value));
  if (t.closest('[data-settings-toolbar-default]')) return store.update((d) => { d.settings.toolbarCollapsedByDefault = t.checked; return d; });
  if (t.closest('[data-settings-dice3d]')) return store.update((d) => { d.settings.dice3dEnabled = t.checked; return d; });
  if (t.closest('[data-settings-dice3d-theme]')) return store.update((d) => { d.settings.dice3dTheme = t.value; return d; });
  if (t.closest('[data-settings-dice3d-color]')) return store.update((d) => { d.settings.dice3dColor = t.value; return d; });
  if (t.closest('[data-trade-economy-model-select]')) {
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, updateProfileRuleset(draft, { tradeEconomyModel: t.value }));
    return render();
  }
  const moduleToggle = t.closest('[data-module-enabled-toggle]');
  if (moduleToggle) {
    // The Campaigns tab's own checkboxes (Settings restructuring) bake the
    // active campaign's own profile id directly onto the checkbox at
    // render time (data-module-profile-id) since that tab's "which profile
    // to edit" comes from which campaign is selected, not from the
    // Rulesets tab's own "Displayed for Edit" picker — falls back to that
    // picker's resolution for the Rulesets tab's own checklist.
    const profileId = moduleToggle.dataset.moduleProfileId || currentEditingProfileId();
    const moduleId = moduleToggle.dataset.moduleEnabledToggle;
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, setModuleEnabled(draft, moduleId, t.checked));
    return render();
  }
  const positionSelect = t.closest('[data-storyboard-position-select]');
  if (positionSelect) {
    const profileId = currentEditingProfileId();
    const slot = positionSelect.dataset.storyboardPositionSelect;
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, setStoryboardPosition(draft, slot, t.value));
    return render();
  }
  const searchFilter = t.closest('[data-search-filter]');
  if (searchFilter) {
    searchFilters = { ...searchFilters, [searchFilter.dataset.searchFilter]: t.value };
    renderSearchOverlay();
    const inp = root.querySelector('[data-search-input]'); if (inp) inp.focus();
    return;
  }
  if (t.closest('[data-wiki-open-in-select]')) {
    const profileId = currentEditingProfileId();
    const draft = getProfileDraft(profileId);
    if (draft) setProfileDraft(profileId, setWikiOpenTarget(draft, t.value));
    return render();
  }
  if (t.closest('[data-profile-select]')) { settingsSelectedProfileId = t.value; return render(); }
  const campaignReassignSelect = t.closest('[data-campaign-reassign-profile]');
  if (campaignReassignSelect) {
    const campaignId = campaignReassignSelect.dataset.campaignReassignProfile;
    return store.setCampaignProfile(campaignId, t.value).then(() => toast('Campaign profile changed'));
  }
  // Settings → Campaigns' dropdown picks which campaign the tab configures
  // — it never switches the active campaign (the header switcher does).
  if (t.closest('[data-campaign-switcher-select]')) {
    settingsCampaignId = t.value;
    settingsSelectedProfileId = null; // Modules tab follows the configured campaign's profile
    return store.loadCampaign(t.value).then(() => render());
  }

  if (t.closest('[data-import-campaign]')) {
    const file = t.files && t.files[0];
    if (!file) return;
    const reader = new FileReader();
    // store.import() is async (IndexedDB) — an async function's own thrown
    // errors become a rejected Promise, not a synchronous throw, so this
    // must await it inside the try, not just call it. A file produced by
    // the "Include attached files" export option is a bundle wrapping the
    // real campaign JSON plus every attached file's bytes (same shape the
    // Reference Library's own bulk import already uses below) — imported
    // in one step here rather than needing a second manual action; a bare
    // campaign JSON (any export made without that box checked, an older
    // export, or another tool's file) still imports exactly as before.
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && parsed.kind === 'gmatlas-campaign-export' && Array.isArray(parsed.attachments)) {
          await store.import(JSON.stringify(parsed.campaign));
          let stored = 0;
          for (const entry of parsed.attachments) {
            const blob = await (await fetch(entry.dataUrl)).blob();
            // A content key names its own bytes: one that doesn't match was
            // damaged on the way, and is left out rather than misfiled.
            if (!(await bytesMatchKey(blob, entry.key))) continue;
            await store.putDocBlob(entry.key, blob);
            stored += 1;
          }
          refreshRefDocBlobKeys();
          const skipped = parsed.attachments.length - stored;
          toast(`Campaign imported with ${stored} attached file${stored === 1 ? '' : 's'}${skipped ? ` (${skipped} damaged, skipped)` : ''}`);
        } else {
          await store.import(reader.result);
          toast('Campaign imported');
        }
      } catch (e) { toast('Import failed'); }
    };
    reader.readAsText(file);
    return;
  }

  if (t.closest('[data-rich-color-input]')) {
    if (!pendingColorInsert) return;
    const { field, range } = pendingColorInsert;
    pendingColorInsert = null;
    field.focus();
    if (range) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
    wrapSelectionWithMarkup(field, '[', `](color:${t.value})`);
    return;
  }

  const packFlag = t.closest('[data-content-pack-flag]');
  if (packFlag) {
    contentPackFlags = { ...contentPackFlags, [packFlag.dataset.contentPackFlag]: t.checked };
    return renderDrawerBody();
  }
  // The Oracle panel's Table switch: the rolled table's list in a panel
  // beside it. Kept on the campaign's settings so it stays as set.
  if (t.closest('[data-oracle-table-view]')) {
    const on = t.checked;
    oracleListScrollPending = on;
    store.update((d) => ({ ...d, settings: { ...(d.settings || {}), oracleTableView: on } }));
    return;
  }
  if (t.closest('[data-export-include-attachments]')) {
    exportIncludeAttachments = t.checked;
    if (exportIncludeAttachments && !exportAttachmentsPreview) refreshExportAttachmentsPreview();
    return renderDrawerBody();
  }
  if (t.closest('[data-import-image-pack]')) {
    const file = t.files && t.files[0];
    if (!file) return;
    t.value = '';
    file.text().then(async (text) => {
      let pack;
      try { pack = JSON.parse(text); } catch { return toast('Import failed — not a valid file'); }
      if (!isImagePack(pack)) return toast('Import failed — not a GMAtlas images file');
      let result = null;
      store.update((d) => { result = importImagePack(d, pack, { has: (k) => !!store.blobDataUrl(k) }); return result.campaign; });
      for (const f of result.fill) await store.fillImageBytes(f.blobKey, f.dataUrl);
      renderDrawerBody();
      toast(`Images: ${result.filled} filled in, ${result.added} added${result.skipped ? `, ${result.skipped} already here` : ''}`);
    }).catch((err) => toast(`Import failed — ${err.message}`));
    return;
  }
  const driveCfgInput = t.closest('[data-drive-config]');
  if (driveCfgInput) {
    const field = driveCfgInput.dataset.driveConfig;
    if (['clientId', 'apiKey', 'appId'].includes(field)) {
      setDriveState({ type: 'config', [field]: t.value });
      if (driveConfig().ready && driveOriginOk()) preloadDrive();
    }
    return;
  }
  const sourcePick = t.closest('[data-image-source-pick]');
  if (sourcePick) {
    const file = t.files && t.files[0];
    if (!file) return;
    t.value = '';
    const group = imagesAwaitingSource(store.get(), (k) => !!store.blobDataUrl(k)).find((g) => g.id === sourcePick.dataset.imageSourcePick);
    if (!group) return toast('That image is already here');
    store.contentKeyFor(file)
      .then((key) => {
        if (key !== group.source.key) throw new Error(`that isn’t the same file as “${group.source.name}”`);
        return fillFromSourceBlob(file, group.ids, group.source.dim);
      })
      .then(() => { renderDrawerBody(); toast('Image filled in'); })
      .catch((err) => toast(`Couldn’t use it — ${err.message}`));
    return;
  }
  if (t.closest('[data-import-content-pack]')) {
    const file = t.files && t.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let pack;
      try { pack = JSON.parse(reader.result); } catch { return toast('Import failed — not a valid file'); }
      if (!pack || pack.app !== 'GMAtlas' || pack.kind !== 'content-pack') return toast('Import failed — not a GMAtlas Content Pack file');
      store.update((d) => importContentPack(d, pack));
      toast('Content pack imported');
    };
    reader.readAsText(file);
    return;
  }

  // D&D 5e PDF character-sheet import (direct request, phase 4) — parses
  // in the background, then opens the review overlay; nothing is written
  // to the campaign until the GM confirms it there (data-dnd5e-import-
  // confirm/-cancel, onClick below).
  const dnd5ePdfInput = t.closest('[data-dnd5e-import-pdf]');
  if (dnd5ePdfInput) {
    const groupIndex = Number(dnd5ePdfInput.dataset.dnd5eImportPdf);
    const file = t.files && t.files[0];
    if (!file) return;
    const entityId = store.get().entities.activeId;
    parseDnd5eCharacterSheetPdf(file)
      .then((mapped) => {
        dnd5ePdfImportReview = { entityId, groupIndex, mapped };
        renderDnd5eImportReviewOverlay();
      })
      .catch((err) => toast(`PDF import failed — ${err.message}`));
    return;
  }

  // Import Lore (design/adr/lore-import.md): a Markdown file, with any
  // pictures it shows picked alongside it, becomes this Lore record's
  // Detail and one numbered sub-page per section.
  const loreImport = t.closest('[data-lore-import]');
  if (loreImport) {
    const files = [...(t.files || [])];
    t.value = '';
    if (files.length) importLoreFiles(loreImport.dataset.loreImport, files).catch((err) => toast(`Lore import failed — ${err.message}`));
    return;
  }

  // Entity photo upload (Phase 11, docs/adr/0021-gallery.md) — resizes
  // client-side (ui/imageResize.js) before ever reaching the store, so a
  // huge phone photo never gets embedded twice (once as the thumbnail,
  // once as a redundant "original" identical to it).
  const photoUpload = t.closest('[data-entity-photo-upload]');
  if (photoUpload) {
    const entityId = photoUpload.dataset.entityPhotoUpload;
    const file = (t.files || [])[0];
    if (!file) return;
    const e = getEntity(store.get(), entityId);
    const campaignId = activeCampaignId();
    Promise.all([loadAndMaybeResize(file, 256), fileImageSource(file, 256)])
      .then(([{ thumbDataUrl, originalDataUrl }, source]) => {
        store.updateCampaign(campaignId, (d) => addGalleryImages(d, { entityId, lockedTag: e ? e.type : null, title: e ? e.name : '', mimeType: file.type, thumbDataUrl, originalDataUrl, source }).campaign);
        toast('Photo added');
      })
      .catch((err) => toast(`Couldn't add photo — ${err.message}`));
    return;
  }

  // Gallery's own "+ Upload" (as opposed to an entity's "+ Photo" above) —
  // same resize pipeline, but no entityId/lockedTag and no immediate
  // commit: the resized result becomes a pending draft, and the inline
  // form it opens (drawers/index.js's gallery()) is what actually calls
  // addGalleryImages, once the GM confirms a friendly name.
  const galleryUploadSelect = t.closest('[data-gallery-upload-select]');
  if (galleryUploadSelect) {
    const file = (t.files || [])[0];
    if (!file) return;
    Promise.all([loadAndMaybeResize(file, 256), fileImageSource(file, 256)])
      .then(([{ thumbDataUrl, originalDataUrl }, source]) => {
        galleryUploadDraft = { thumbDataUrl, originalDataUrl, mimeType: file.type, name: titleFromFilename(file.name), source };
        renderDrawerBody();
      })
      .catch((err) => toast(`Couldn't read image — ${err.message}`));
    return;
  }

  // "Import File(s)" — real files off disk, read straight into store.js's
  // doc-blob store as real Blobs (a File IS a Blob, no FileReader/base64
  // round trip needed, and no practical size ceiling the way inline base64
  // in the campaign document had). A file whose name matches a Reference
  // Library catalog entry is stored under that entry's stable key (the
  // RECEIVING half of "transfer the docs themselves from one browser to
  // another" — a GM who has the real files on disk and wants them
  // portable, or is populating a fresh browser from files they already
  // have); anything else becomes a brand-new personal document instead of
  // a dead-end "no matching catalog entry" error, generating its own
  // stable id up front (addDocument's optional `patch.id`) so that SAME id
  // can be used as this file's blob-store key.
  // A document missing its bytes on this device: the GM picks the file. The
  // same contents fill the link silently; a different file asks first.
  const missingImport = t.closest('[data-doc-missing-import]');
  if (missingImport) {
    const file = (t.files || [])[0];
    const docId = missingImport.dataset.docMissingImport;
    t.value = '';
    if (!file) return;
    (async () => {
      const entry = getDocument(store.get(), docId);
      if (!entry) return;
      const key = await store.contentKeyFor(file);
      if (key !== entry.blobKey && !window.confirm(`“${file.name}” isn’t the same file as the original “${entry.fileName || entry.title}”: its contents differ. Use it for this document anyway?`)) return;
      await store.putDocBlob(key, file);
      if (key !== entry.blobKey) store.update((d) => updateDocument(d, docId, { blobKey: key, mimeType: file.type || entry.mimeType }));
      refreshRefDocBlobKeys();
      toast(`${entry.title || entry.fileName} is on this device now`);
    })().catch((err) => toast(`Couldn’t import ${file.name} — ${err.message}`));
    return;
  }
  if (t.closest('[data-doc-missing-import-all]')) {
    const files = Array.from(t.files || []);
    t.value = '';
    if (!files.length) return;
    importFilesByContent(files, { createNew: false })
      .then((r) => toast(`Filled ${r.filled} document${r.filled === 1 ? '' : 's'}${r.unmatched ? `; ${r.unmatched} file${r.unmatched === 1 ? '' : 's'} matched nothing missing` : ''}`))
      .catch((err) => toast(`Import failed — ${err.message}`));
    return;
  }

  if (t.closest('[data-ref-doc-import]')) {
    const files = Array.from(t.files || []);
    if (!files.length) return;
    t.value = '';
    importFilesByContent(files, { createNew: true }).then(({ matched, added, filled, already }) => {
      const parts = [];
      if (matched) parts.push(`${matched} to the Reference Library`);
      if (filled) parts.push(`${filled} filling missing document${filled === 1 ? '' : 's'}`);
      if (added.length) parts.push(`${added.length} as new document${added.length === 1 ? '' : 's'}`);
      toast(`Imported ${parts.join(', ') || '0 files'}${already ? ` (${already} already in the library)` : ''}`);
      // Reference Table of Contents (design/adr/reference-toc-library.md) —
      // per the user's explicit choice, this is prompted per upload, not
      // silent/automatic: a real bookmark scan is real work (and needs npm
      // run serve, same file:// restriction as Mechanics Index), so a GM
      // opts in per document rather than it firing unasked. Only offered for
      // a NEW personal document — a catalog-matched sourcebook is offered
      // when it's first opened instead (maybePromptToc). A "no" is
      // remembered for this campaign, same as that open-a-PDF prompt.
      const pdfSources = added
        .filter(({ file }) => file.type === 'application/pdf')
        .map(({ id, title, blobKey }) => ({ sourceKey: blobKey, docTitle: title, tabKey: `lib:${id}` }));
      if (pdfSources.length && canScanToc()) {
        const accepted = pdfSources.filter((s) => {
          if (window.confirm(`Generate a Table of Contents entry for "${s.docTitle}"? (scans its PDF bookmarks)`)) return true;
          store.update((d) => declineToc(d, s.sourceKey));
          return false;
        });
        if (accepted.length) runTocScan(accepted);
      }
    }).catch((err) => toast(`Import failed — ${err.message}`));
    return;
  }

  // Bulk Reference Library import — the counterpart to exportRefLibrary
  // above: restores every doc's blob into store.js's doc-blob store, plus
  // merging refOverrides (mergeRefOverrides, documents.js) so titles/tags
  // travel too, not just the raw bytes. Accepts the current .zip format
  // (zip.js's readZip + index.json) AND the older single-JSON-of-base64
  // format (a file exported before this change) — old exports must keep
  // importing (same posture as the schema's own "never drop old data").
  if (t.closest('[data-ref-library-import]')) {
    const file = (t.files || [])[0];
    if (!file) return;
    (async () => {
      try {
        const isZip = file.name.toLowerCase().endsWith('.zip') || file.type === 'application/zip';
        let refOverrides = null;
        let count = 0;
        let damaged = 0;
        if (isZip) {
          const entries = readZip(new Uint8Array(await file.arrayBuffer()));
          const indexEntry = entries.find((e) => e.name === 'index.json');
          if (!indexEntry) throw new Error('zip has no index.json');
          const index = JSON.parse(new TextDecoder().decode(indexEntry.data));
          if (!index || !Array.isArray(index.docs)) throw new Error('not a GMAtlas Reference Library export');
          for (const docEntry of index.docs) {
            const fileEntry = entries.find((e) => e.name === docEntry.path);
            if (!fileEntry) continue;
            const blob = new Blob([fileEntry.data], { type: docEntry.mimeType });
            if (!(await bytesMatchKey(blob, docEntry.sha256))) { damaged += 1; continue; }
            await store.putDocBlob(docEntry.key, blob);
            count += 1;
          }
          refOverrides = index.refOverrides;
        } else {
          const bundle = JSON.parse(await file.text());
          if (!bundle || !Array.isArray(bundle.docs)) throw new Error('not a GMAtlas Reference Library export file');
          for (const entry of bundle.docs) {
            const blob = await (await fetch(entry.dataUrl)).blob();
            await store.putDocBlob(entry.key, blob);
            count += 1;
          }
          refOverrides = bundle.refOverrides;
        }
        if (refOverrides) store.update((d) => mergeRefOverrides(d, refOverrides));
        toast(`Imported ${count} doc${count === 1 ? '' : 's'} into the Reference Library${damaged ? ` (${damaged} skipped: damaged in the file)` : ''}`);
        refreshRefDocBlobKeys();
      } catch (e) {
        toast(`Couldn't import Reference Library — ${e.message}`);
      }
    })();
    t.value = '';
    return;
  }
}

// Live feedback that must NOT trigger a full re-render (keeps focus/caret).
// Latest Scene's fields are <textarea rows="1"> that grow with their
// content instead of staying single-line or a fixed tall box — height is
// set directly from scrollHeight (not computed from a row count) so it
// naturally matches whatever the browser actually laid out; the CSS
// max-height on .scene-fields textarea (~4 rows) is what caps the visible
// growth and hands off to internal scrolling beyond that, this only ever
// asks for "as tall as the content wants," never enforces the cap itself.
// Grows to fit content on every keystroke, but never shrinks below
// whatever height is already set — including one the GM dragged taller
// via the field's own resize handle (direct follow-up request: "allow all
// textboxes to be resizeable... to view more text") — so a manual resize
// and typing don't fight each other. Resetting to 'auto' first is still
// needed to measure the CONTENT's real natural height (scrollHeight can
// otherwise just report back whatever the current, possibly-larger,
// explicit height already is, since there's no overflow to reveal it).
function autoGrowSceneField(el) {
  const prevHeight = parseFloat(el.style.height) || 0;
  el.style.height = 'auto';
  el.style.height = Math.max(el.scrollHeight, prevHeight) + 'px';
}

function onInput(ev) {
  const t = ev.target;
  if (t.matches && t.matches('[data-pdf-search]')) return pdfSearch(t.value);
  if (t.matches && t.matches('[data-pdf-page-input]')) return;
  // The Oracle panel's Results box: what's typed there is kept.
  if (t.matches && t.matches('[data-oracle-results]')) { oracleRouteResults = t.value; return; }
  noteFieldInput(t);
  const sceneFieldInput = t.closest('[data-scene-field]');
  if (sceneFieldInput) { autoGrowSceneField(sceneFieldInput); return; }
  // WHO's NPC scene-field popup (Disposition/Motivation/...) and WHERE's
  // Location Details sensory fields — direct follow-up request: "if the
  // text is too long to fit, expand the textbox at least 2-3 rows." Same
  // generic scrollHeight-based grow as the Scene Summary field above, just
  // keyed off a shared class instead of data-scene-field since these
  // commit through editNpcSceneField/editLocationSensoryField, not
  // updateSceneField.
  const oracleFieldTextarea = t.closest('.oracle-field-textarea');
  if (oracleFieldTextarea) { autoGrowSceneField(oracleFieldTextarea); return; }
  const num = t.closest('[data-ctx-num]');
  if (num) { const lbl = num.previousElementSibling || num.parentElement.querySelector('.metric'); if (lbl && lbl.classList.contains('metric')) lbl.textContent = `${t.value}/10`; return; }

  const expDial = t.closest('[data-expedition-dial]');
  if (expDial) { const lbl = expDial.previousElementSibling; if (lbl && lbl.classList.contains('metric')) lbl.textContent = `${t.value}/10`; return; }


  const diceRollerCustom = t.closest('[data-dice-roller-custom-input]');
  if (diceRollerCustom) { diceRollerCustomText = t.value; return; }

  const rbq = t.closest('[data-rb-glossary-query]');
  if (rbq) { rbGlossaryQuery = t.value; renderDrawerBody(); restoreFocus('[data-rb-glossary-query]'); return; }
  const of = t.closest('[data-oracle-filter]');
  if (of) { oracleFilter = t.value; oracleTagFilter = null; renderDrawerBody(); restoreFocus('[data-oracle-filter]'); return; }

  const df = t.closest('[data-doc-filter]');
  if (df) { docFilter = t.value; renderDrawerBody(); restoreFocus('[data-doc-filter]'); return; }

  const gaf = t.closest('[data-gallery-filter]');
  if (gaf) { galleryFilter = t.value; renderDrawerBody(); restoreFocus('[data-gallery-filter]'); return; }

  if (t.closest('[data-entity-gallery-search]')) { entityGallerySearch = t.value; renderDrawerBody(); restoreFocus('[data-entity-gallery-search]'); return; }
  const bmgs = t.closest('[data-battlemap-gallery-search]');
  if (bmgs) { battlemapGallerySearch = t.value; renderDrawerBody(); restoreFocus('[data-battlemap-gallery-search]'); return; }

  const gf = t.closest('[data-graph-filter]');
  if (gf) { graphFilter = t.value; renderDrawerBody(); restoreFocus('[data-graph-filter]'); return; }

  const wsrch = t.closest('[data-wiki-search]');
  if (wsrch) { wikiSearch = t.value; renderDrawerBody(); restoreFocus('[data-wiki-search]'); return; }

  const esrch = t.closest('[data-entity-search]');
  if (esrch) { entitySearch = t.value; renderDrawerBody(); restoreFocus('[data-entity-search]'); return; }

  const catSrch = t.closest('[data-catalog-search]');
  if (catSrch) { catalogSearch = t.value; renderDrawerBody(); restoreFocus('[data-catalog-search]'); return; }

  const relSrch = t.closest('[data-rel-picker-search]');
  if (relSrch) { relPickerFilter = t.value; renderDrawerBody(); restoreFocus('[data-rel-picker-search]'); return; }

  // Mirrors the Party Tracker creation form's name field into ephemeral
  // state, not for its own sake (the DOM already shows what was typed) but
  // so a kind-change 'change' event — which re-renders the whole form,
  // size/difficulty sub-field and all — rebuilds the name input with
  // whatever was already typed instead of resetting it to blank.
  const trkDraftName = t.closest('[data-party-tracker-draft-name]');
  if (trkDraftName) { partyTrackerDraftName = t.value; return; }

  // Same reasoning as the Party Tracker draft name above: keeps a typed
  // friendly name from being lost if some unrelated store.update()
  // elsewhere triggers a full render while the Gallery upload form is open.
  const galleryUploadNameInput = t.closest('[data-gallery-upload-name]');
  if (galleryUploadNameInput) { if (galleryUploadDraft) galleryUploadDraft.name = t.value; return; }

  // Same reasoning as the Party Tracker draft name above: typing a custom
  // name (not from a 🎲 roll) must survive any unrelated store.update
  // triggering a full re-render elsewhere, not just get overwritten back to
  // the last roll or blanked.
  const enhDraftName = t.closest('[data-enhancement-name-input]');
  if (enhDraftName) { enhancementDraft[enhDraftName.dataset.enhancementNameInput] = t.value; return; }

  // The search input lives in the static header skeleton, not inside a
  // drawer body that gets replaced wholesale — only its results list needs
  // updating, so focus/caret never needs restoring in the first place.
  const si = t.closest('[data-search-input]');
  if (si) { searchQuery = t.value; renderSearchOverlay(); return; }

  const epq = t.closest('[data-entity-picker-query]');
  if (epq) { if (entityPicker) entityPicker.query = t.value; renderEntityPickerOverlay(); return; }

  const mf = t.closest(MENTION_FIELD_SELECTOR);
  if (mf) updateMentionSuggest(mf);
}

// Edge-tab click: closes if it's the currently-active tab (matches the old
// single-drawer toggle behavior for the common case), otherwise opens it as
// a new tab (or just switches to it if already pinned open) — never resets
// an already-open tab's own filter state, only a newly-opened one's.

// Bring an already-open panel to the front and move keyboard focus into it:
// in the tab strip it becomes the active tab (re-showing a collapsed drawer
// panel, keeping its scroll position); anchored to the Storyboard, its card
// is scrolled into view and focused instead of reopening a placeholder in
// the drawer (on phone/tablet, where the Storyboard isn't shown, it returns
// to the tab strip). Not open yet → opens normally. `positionSlot` names the
// slot when the caller knows it — the same content can fill two positions.
function focusDrawerPanel(id, positionSlot) {
  endOracleRoutingUnlessKept(id);
  // Already a tab in the strip (even while it ALSO fills a Storyboard
  // position): that tab moves to the front and becomes active.
  if (openDrawers.includes(id)) {
    drawerCollapsed = false;
    navbarFrontId = id;
    openDrawerTab(id);
    render();
    flashFocus(root.querySelector('[data-drawer-body]'));
    const frontTab = root.querySelector(`[data-drawer-tab="${id}"]`);
    if (frontTab && frontTab.scrollIntoView) frontTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return;
  }
  // Filling a Storyboard position: select that position wherever it shows —
  // its pinned tab on phone/tablet; its Storyboard card on desktop (unless
  // an anchored panel is covering that slot right now, in which case it
  // opens as an ordinary tab instead); the Advisor panel (or, while drawers
  // are open, the Advisor tab) for the Advisor slot.
  const slot = positionSlot || BUILTIN_POSITION_IDS.find((sl) => resolvePositionContentId(store.getActiveProfile(), sl) === id);
  if (slot && !anchoredPanels.includes(id)) {
    if (isCompactTab() || (slot === 'advisor' && openDrawers.length)) {
      endOracleRoutingUnlessKept(slot);
      activeDrawer = slot;
      navbarFrontId = slot;
      drawerCollapsed = false;
      render();
      flashFocus(root.querySelector('[data-drawer-body]'));
      const tab = root.querySelector(`[data-drawer-tab="${slot}"]`);
      if (tab && tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      return;
    }
    if (slot === 'advisor') { copilotOpen = true; render(); return flashFocus(root.querySelector('[data-copilot]')); }
    const covered = (slot === 'navigator' && anchoredPanels.length >= 1) || (slot === 'composer' && anchoredPanels.length >= 2);
    if (!covered) {
      render();
      return flashFocus(root.querySelector(slot === 'navigator' ? '.storyboard-grid > .navigator-card' : '.storyboard-grid > .workspace-card:not(.navigator-card)'));
    }
  }
  if (anchoredPanels.includes(id)) {
    if (isCompactTab()) return toggleAnchorPanel(id);
    render();
    const card = root.querySelector(`[data-storyboard-unanchor="${id}"]`);
    return flashFocus(card && card.closest('.workspace-card'));
  }
  if (!openDrawers.includes(id)) { navbarFrontId = id; return toggleDrawer(id); }
  drawerCollapsed = false;
  navbarFrontId = id;
  openDrawerTab(id);
  render();
  flashFocus(root.querySelector('[data-drawer-body]'));
  const tab = root.querySelector(`[data-drawer-tab="${id}"]`);
  if (tab && tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// Brings the Encounter Composer (built-in content 'dashboard') to the front,
// wherever this profile puts it (a Storyboard position, its phone tab, or a
// drawer tab), then scrolls its Encounter name to the top and focuses it
// (direct request, 2026-11-27: a new step Encounter's editor "must come to
// the top as visible and active to add the details").
let composerNameFocusUntil = 0;
// Carries out one "What happens next…" choice. A summed-up scene asks for
// its one line first; a played scene makes its Encounter and brings the
// Encounter panel forward to fill it in.
function runNextBeat(choice, anchorRect, summary = '', stepChoice = '') {
  blurActiveField();
  const d0 = store.get();
  const { slot } = nextBeatOptions(d0);
  if (choice === 'play' && slot && !stepChoice && askSceneStep('next-beat-step', slot, anchorRect)) return;
  if (stepChoice === 'next') store.update((d) => withTurnStepListsOverlay(d, (c) => advanceToFreeStep(c, slot)));
  if (choice === 'summary' && !summary) {
    // Drafted from the step itself; the GM edits it into what happened.
    const cur = slot ? getCurrentTurnStep(d0, slot) : null;
    const draft = cur ? narrateSteps(slot, [cur.step]) : '';
    openInlinePrompt('next-beat-summary', { label: 'What happened, in one line', placeholder: 'They talk their way past the guards and reach the vault.', value: draft, anchorRect });
    return;
  }
  if ((choice === 'play' || choice === 'stretch') && composerHoldsUnsaved(d0)
    && !window.confirm('Start a new scene? This replaces the unsaved Encounter Composer. Save it first if you want to keep it.')) return;
  if (choice === 'encounter-for-steps' && composerHoldsUnsaved(d0)
    && !window.confirm('Make a new Encounter for these steps? This replaces the unsaved Encounter Composer. Save it first if you want to keep it.')) return;
  if (choice === 'next-turn' && !window.confirm('Do you want to start the next Campaign Turn?')) return;
  if (slot) storyEncounterSlot = slot;
  let made = null;
  store.update((d) => withTurnStepListsOverlay(d, (c) => {
    const r = startNextBeat(c, choice, { slot, summary, genrePack: d0.settings.genrePack, noStep: stepChoice === 'none' });
    made = r.encounterId;
    return r.campaign;
  }));
  storyEncounterSlot = '';
  if (made) {
    showComposerTab('who');
    revealComposerEncounter();
    return toast(choice === 'encounter-for-steps' ? 'New Encounter for these steps. Fill in its details.' : 'New scene. Fill in its Encounter: scene details, a place and NPCs.');
  }
  return toast({ summary: 'Scene summed up', 'next-step': 'Moved on to the next step', 'next-turn': 'Next Campaign Turn started', 'next-act': 'Next act started' }[choice] || 'Done');
}

// A new scene when the current turn step already has its scene in this
// Campaign Turn (direct request, 2026-12-13): asks whether the new scene
// plays the next step no scene has yet (play moves on to it) or no step.
// Returns true when it asked; the answer comes back through the inline
// prompt `kind` ('next-beat-step' or 'continue-step').
function askSceneStep(kind, slot, anchorRect) {
  const d0 = store.get();
  const held = currentStepHeldBy(d0, slot);
  if (!held) return false;
  const free = nextFreeStep(d0, slot);
  const title = (st) => plainStepTitle(stepTitleAndDetails(st && st.text).title || (st && st.text)) || 'this step';
  const options = [];
  if (free) options.push({ value: 'next', label: `Use the next step: ${title(free)}` });
  options.push({ value: 'none', label: 'No turn step: a scene that plays no step' });
  openInlinePrompt(kind, {
    fields: [{ key: 'mode', type: 'select', value: options[0].value, label: `“${title((getCurrentTurnStep(d0, slot) || {}).step)}” is already played in Scene ${held.number || ''}. This new scene:`, options }],
    meta: { slot }, anchorRect,
  });
  return true;
}

// The Navigator's New scene: a rolled scene at the current step. With
// stepChoice 'next', play first moves on to the next free step; with
// 'none', the scene plays no step.
function continueScene(stepChoice, anchorRect, slot = '') {
  if (stepChoice === 'next' && slot) store.update((d) => withTurnStepListsOverlay(d, (c) => advanceToFreeStep(c, slot)));
  store.update((d) => {
    const next = continueStory(d, { toJournal: false, genrePack: store.get().settings.genrePack });
    if (stepChoice !== 'none') return next;
    const last = (next.scenes || []).at(-1);
    return last ? { ...next, scenes: next.scenes.map((s) => (s.id === last.id ? { ...s, spansSteps: [] } : s)) } : next;
  });
  // The same details don't happen in two different scenes (direct
  // request, 2026-11-27): a new scene whose summary reads like the last
  // one's asks for what's different, in the inline prompt.
  const d1 = store.get();
  const sc = (d1.scenes || []).at(-1);
  const prev = sc && sceneRepeatsPrevious(d1, sc.id);
  if (prev) return promptSceneSummary(sc, prev, anchorRect);
  return toast('Scene generated');
}

function revealComposerEncounter() {
  const slot = BUILTIN_POSITION_IDS.find((sl) => resolvePositionContentId(store.getActiveProfile(), sl) === 'dashboard');
  focusDrawerPanel('dashboard', slot);
  composerNameFocusUntil = Date.now() + 1500;
  focusComposerEncounterName(true);
}
function focusComposerEncounterName(scroll) {
  const fields = [...root.querySelectorAll('[data-composer-encounter-field="name"]')];
  const el = fields.find((f) => f.offsetParent !== null) || fields[0];
  if (!el) return;
  const head = el.closest('.composer-encounter-head') || el;
  if (scroll && head.scrollIntoView) head.scrollIntoView({ block: 'start', behavior: 'smooth' });
  try { el.focus({ preventScroll: true }); } catch { el.focus(); }
  if (scroll && typeof el.select === 'function') el.select();
}

// Keyboard focus onto a panel (without jumping its scroll), plus a brief
// outline so the GM sees where focus landed.
function flashFocus(el) {
  if (!el) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  if (el.scrollIntoView && (el.closest('.storyboard-grid') || el.matches('[data-copilot]'))) el.scrollIntoView({ block: 'nearest' });
  el.classList.remove('panel-focus-flash');
  void el.offsetWidth;
  el.classList.add('panel-focus-flash');
  setTimeout(() => el.classList.remove('panel-focus-flash'), 900);
}

// The panel shown when a campaign is opened (direct request, 2026-12-07):
// the Timeline, whenever the campaign's Rules Profile has it turned on —
// wherever it lives (a drawer tab or a Storyboard position). Otherwise the
// layout stays as it was. It's done by the next render, not here: right
// after a campaign is made or switched to, the render is what first sees
// the new campaign's profile, and it would drop a tab opened any earlier.
// Each time the Timeline is shown (opened, switched to, or on screen when a
// campaign opens), it is checked: a turn step held by more than one scene of
// its Campaign Turn stays in the first (one scene per step), and an Encounter
// in no scene is asked about. Old data, errors and hand edits all get caught.
let timelineCheckQueued = false;
function checkTimelineSoon() {
  if (timelineCheckQueued) return;
  timelineCheckQueued = true;
  setTimeout(() => {
    timelineCheckQueued = false;
    const d0 = store.get();
    if (oneScenePerStep(d0) !== d0 || oneEncounterPerScene(d0) !== d0) store.update((d) => oneScenePerStep(d));
    promptOrphanEncounters();
  }, 0);
}

let showTimelineOnRender = false;
function showCampaignDefaultPanel() {
  showTimelineOnRender = true;
  render();
}
function applyCampaignDefaultPanel(profile) {
  if (!showTimelineOnRender) return;
  showTimelineOnRender = false;
  if (!isModuleVisible(profile, 'colony')) return;
  const slot = BUILTIN_POSITION_IDS.find((sl) => resolvePositionContentId(profile, sl) === 'colony');
  // In a Storyboard position it's already on screen on desktop; on phone and
  // tablet that position is a tab, so make it the active one.
  if (slot) { if (isCompactTab()) { activeDrawer = slot; drawerCollapsed = false; } checkTimelineSoon(); return; }
  drawerCollapsed = false;
  openDrawerTab('colony');
}

function toggleDrawer(id) {
  if (activeDrawer === id) return closeDrawerTab(id);
  openDrawerTab(id);
  render();
}

// Whether a roll right now goes to the Scene Summary instead of the Journal —
// routing is on and the Oracle panel is on screen, as a tab or anchored.
function oracleRoutingActive() {
  return oracleRouteToNavigator && (activeDrawer === 'oracle' || anchoredPanels.includes('oracle'));
}

// Selecting a tab or panel ends routing unless it's Oracle or the Navigator:
// moving between those two is still the same oracle activity. `id` can be the
// Navigator's content id or, on phone/tablet, the slot tab holding it.
function endOracleRoutingUnlessKept(id) {
  if (id === 'oracle') return;
  // A field's route survives a look at the record it came from.
  if (oracleFieldRoute && !(id === 'entity-detail' || isEntityTab(id) || (oracleFieldRoute.kind === 'scene' && resolveSlotContentId(id, store.getActiveProfile()) === 'narrative'))) oracleFieldRoute = null;
  if (resolveSlotContentId(id, store.getActiveProfile()) === 'narrative') return;
  oracleRouteToNavigator = false;
}

// Whether a roll right now goes to the field whose oracle link opened Oracle.
function oracleFieldRouteActive() {
  return !!oracleFieldRoute && (activeDrawer === 'oracle' || anchoredPanels.includes('oracle'));
}

// The fields that are one line (an <input>): a group roll goes in on one
// line there. The rest are rich text or a textarea.
const ONE_LINE_ENTITY_FIELDS = new Set(['hq', 'leadership', 'fear', 'need', 'secret']);

/** Where a field's oracle link sends its rolls: the open entity's field, or
 *  the link's scene's Scene Details field. Named for the banner. */
function oracleFieldRouteFor(link, entityType, field) {
  const doc = store.get();
  const fieldName = String(((link.closest('.field-label-row') || {}).textContent) || field).trim().replace(/\s+/g, ' ') || field;
  if (entityType === 'scene') {
    const sceneId = link.dataset.oracleFieldScene || '';
    const sc = (doc.scenes || []).find((x) => x.id === sceneId);
    // A Scene Details field takes a roll as the Scene Summary does (direct
    // request, 2026-12-31): what was rolled, a blank line between rolls.
    return sc ? { kind: 'scene', id: sceneId, field, label: `Scene ${sc.number || ''} › ${fieldName}`, separator: '\n\n', format: 'roll' } : null;
  }
  const id = (doc.entities || {}).activeId;
  const e = id ? getEntity(doc, id) : null;
  return e ? { kind: 'entity', id, field, label: `${e.name || 'Unnamed'} › ${fieldName}`, separator: ONE_LINE_ENTITY_FIELDS.has(field) ? '; ' : '\n' } : null;
}

/** A roll's result: added to the routed field when one is set, and copied
 *  to the clipboard either way. A Scene Details field takes `rollText` (the
 *  Scene Summary's format). Every routed roll is also added to the Oracle
 *  panel's Results box. Returns whether it went to the field. */
function deliverOracleResult(resultText, rollText = '') {
  const route = oracleFieldRouteActive() ? oracleFieldRoute : null;
  const text = String((route && route.format === 'roll' && rollText) || resultText || '').trim();
  if (!text) return false;
  copyText(text);
  if (!route) return false;
  addOracleRouteResult(rollText || text);
  store.update((d) => appendOracleResultToField(d, route, text, { separator: route.separator }));
  // Picking another row then changes it in the field (pickOracleRow).
  if (oracleResult) oracleResult = { ...oracleResult, toField: route, fieldText: text };
  toast(`Added to ${route.label}, and copied`);
  return true;
}

// The Oracle panel's Results box (direct request, 2026-12-31): while its
// banner says where rolls go, each one is also added here, to copy, clear
// or add to the Journal. Kept for this window only.
let oracleRouteResults = '';
function addOracleRouteResult(text) {
  const t = String(text || '').trim();
  if (t) oracleRouteResults = oracleRouteResults.trim() ? `${oracleRouteResults.replace(/\s+$/, '')}\n\n${t}` : t;
}

function openDrawerTab(id) {
  if (!id) return;
  // Defense in depth (design/adr/rules-profiles-multi-campaign.md): a profile switch can leave a stale
  // openDrawers/activeDrawer entry pointing at a module the NEW active
  // profile hides — never let it be (re)opened while hidden.
  if (!isModuleVisible(store.getActiveProfile(), id)) return;
  // Unconditional, not inside the "newly added" guard below, so re-focusing
  // an already-pinned other tab ends routing too, not just opening a new one.
  endOracleRoutingUnlessKept(id);
  if (id === 'colony') checkTimelineSoon();
  if (!openDrawers.includes(id)) {
    openDrawers = [...openDrawers, id];
    if (id === 'oracle') oracleFilter = '';
    if (id === 'documents') { docFilter = ''; docTagFilters = new Set(); docTagEditorOpen = new Set(); refreshRefDocBlobKeys(); }
    if (id === 'settings') { settingsCampaignId = null; refreshRefDocBlobKeys(); }
    if (id === 'world-tracker') { worldTrackerTab = 'sectors'; worldTrackerSelectedSector = null; worldTrackerMigrateOpen = new Set(); }
    if (id === 'colony') colonyPanelTab = 'colony';
    // Direct request: every Party section (Roster included, per the later
    // follow-up "by default, the section headers... should all be
    // collapsed") starts collapsed "when opening the Party Tracker (not
    // when switching focus to other open tabs)" — resetting here (inside
    // the "newly added to openDrawers" guard) is exactly that: a genuine
    // fresh open, not a mere re-focus of an already-pinned tab.
    if (id === 'party') { collapsedPartySections = new Set(); partyPanelTab = 'party'; }
  }
  // Auto-populate Momentum/Supply on every Party open, not just the first
  // (direct request) — deliberately OUTSIDE the "already open" guard above,
  // since a GM could switch to Starforged mid-session with Party already
  // pinned open, or reopen it after removing a tracker; ensurePartyStarforgedTrackers
  // is idempotent, so a redundant call when both already exist is a no-op.
  if (id === 'party') syncPartyModuleTrackers();
  // The Graph always starts on the active scene: selected and centred.
  if (id === 'graph' && activeDrawer !== 'graph') startGraphOnScene();
  // The Guide opens with its active document collapsed, so the list of
  // Guide documents is easy to reach (on a phone above all).
  if (id === 'guide' && activeDrawer !== 'guide') guideDocView = 'collapsed';
  activeDrawer = id;
}

// The Graph's start view: the active scene's Encounter (activeSceneEncounterId)
// selected and in the middle of the frame; with no such record, the whole
// graph as laid out. Also what Reset zoom/pan and the everything lens go back to.
function startGraphOnScene() {
  const doc = store.get();
  graphTypes = [];
  graphSceneId = activeSceneEncounterId(doc);
  graphSelectedId = graphSceneId;
  graphView = graphViewCentredOn(relationshipGraph(doc, graphSceneId), graphSceneId, { width: GRAPH_W, height: GRAPH_H }) || { scale: 1, x: 0, y: 0 };
}

// Colony/World Tracker action buttons that add a Journal entry also open
// the Journal drawer afterward (direct follow-up request), so the GM sees
// the new entry land instead of it silently appearing in the background.
// openDrawerTab runs FIRST (ephemeral UI state only) so the store.update()
// call right after — which triggers the app's real render via its own
// notify() subscription — already reflects the newly active drawer in that
// same render pass, instead of needing a second one.
function updateAndOpenJournal(mutator) {
  openDrawerTab('journal');
  return store.update(mutator);
}

// Toggles `id` (any ordinary drawer-tab id — never a pinned Composer/
// Navigator/Advisor slot id, which are the anchor DESTINATIONS, not
// sources) in or out of anchoredPanels — see its own declaration above
// for the full FIFO/slot-order rule. Reusable from both the tab strip's
// own anchor icon and the Storyboard card's "⇤ return to tab strip"
// control, since un-anchoring is symmetric with anchoring here (same
// toggle, same cleanup).
function toggleAnchorPanel(id) {
  if (!id || BUILTIN_POSITION_IDS.includes(id)) return;
  if (id === maximizedMap) maximizedMap = null;
  endOracleRoutingUnlessKept(id);
  if (anchoredPanels.includes(id)) {
    // Un-anchor (the Storyboard card's own "⇤ Return to the tab strip"
    // control) — direct follow-up request: "it is returned to the
    // drawer," not just quietly un-flagged while still invisible
    // somewhere — openDrawerTab() both re-adds it to the navbar menu AND
    // makes it the active tab, same as opening it fresh.
    anchoredPanels = anchoredPanels.filter((x) => x !== id);
    openDrawerTab(id);
    return render();
  }
  // Anchor — direct follow-up request: "remove it from the navbar menu
  // until the anchored window is closed" — this is a RELOCATION, not a
  // visual toggle on a tab that stays listed: pulling id out of
  // openDrawers is what makes it vanish from the tab strip (tabIds, the
  // render() tab-strip block below, is itself built from openDrawers).
  anchoredPanels = [...anchoredPanels.filter((x) => x !== id), id];
  openDrawers = openDrawers.filter((d) => d !== id);
  if (activeDrawer === id) activeDrawer = openDrawers[openDrawers.length - 1] || null;
  // Direct follow-up request: "if the drawer ever becomes empty, close it
  // and return to the default storyboard panel" — same fallback
  // closeDrawerTab's own identical case already uses just below: the
  // Advisor pseudo-tab has nothing left to ride along with once the last
  // real tab is gone.
  if (!openDrawers.length && activeDrawer === 'advisor') activeDrawer = null;
  // A 3rd anchor evicts the oldest (anchoredPanels' own declaration) —
  // "the oldest anchored panel is returned to the navbar panel" at the
  // same moment, but WITHOUT stealing the GM's current focus the way the
  // manual un-anchor path above deliberately does (nobody clicked on the
  // evicted one just now), so it's a quiet openDrawers re-add only, not a
  // full openDrawerTab() activation.
  if (anchoredPanels.length > 2) {
    const [evicted, ...rest] = anchoredPanels;
    anchoredPanels = rest;
    if (!openDrawers.includes(evicted)) openDrawers = [...openDrawers, evicted];
  }
  render();
}

// Maximize a map panel over Composer + Navigator, or restore it to the tab
// strip. Maximizing returns any other anchored panel to the tab strip (the
// map covers both columns), then shows Party on the right: when the
// profile's right (Advisor) position is Party, every tab closes so that
// position shows; otherwise Party opens as the active tab.
function toggleMapMaximize(id) {
  if (!MAXIMIZABLE_MAPS.includes(id) || isCompactTab()) return;
  const profile = store.getActiveProfile();
  if (mapMaximized() === id) {
    maximizedMap = null;
    anchoredPanels = anchoredPanels.filter((x) => x !== id);
    drawerCollapsed = false;
    navbarFrontId = id;
    openDrawerTab(id);
    return render();
  }
  for (const other of anchoredPanels) if (other !== id && !openDrawers.includes(other)) openDrawers = [...openDrawers, other];
  anchoredPanels = [id];
  maximizedMap = id;
  openDrawers = openDrawers.filter((d) => d !== id);
  if (activeDrawer === id) activeDrawer = openDrawers[openDrawers.length - 1] || null;
  if (resolvePositionContentId(profile, 'advisor') === 'party') {
    oracleRouteToNavigator = false;
    openDrawers = [];
    activeDrawer = null;
    navbarFrontId = null;
  } else if (isModuleVisible(profile, 'party')) {
    drawerCollapsed = false;
    navbarFrontId = 'party';
    openDrawerTab('party');
  }
  render();
}

function closeDrawerTab(id) {
  if (id === maximizedMap) maximizedMap = null;
  // Direct follow-up request: "...if the oracle panel is closed and
  // reopened" also resets oracle-output routing back to the Journal —
  // openDrawerTab's own reset only fires when switching TO a different
  // tab, which wouldn't cover closing Oracle while it's the only/last
  // pinned tab (activeDrawer just goes to null, no other id ever passes
  // through openDrawerTab).
  if (id === 'oracle') { oracleRouteToNavigator = false; oracleFieldRoute = null; }
  openDrawers = openDrawers.filter((d) => d !== id);
  anchoredPanels = anchoredPanels.filter((d) => d !== id);
  if (activeDrawer === id) activeDrawer = openDrawers[openDrawers.length - 1] || null;
  // The Advisor pseudo-tab only exists riding along with a real pinned
  // drawer (see the tab-strip render in render()) — if the last real
  // drawer just closed while it was active, there's nothing left for it to
  // ride along with.
  if (!openDrawers.length && activeDrawer === 'advisor') activeDrawer = null;
  // The entity tab that takes over shows its own entity.
  if (isEntityTab(activeDrawer)) {
    const entId = activeDrawer.slice(ENTITY_TAB_PREFIX.length);
    if ((store.get().entities || {}).activeId !== entId) { store.update((d) => setActiveEntity(d, entId), { system: true }); return; }
  }
  render();
}

// The tab strip's own "✕ close all" corner button — distinct from a single
// tab's ✕ (closeDrawerTab above), which only ever closed the one tab it's
// on. Only rendered/reachable once 2+ tabs are pinned open in the first
// place (see the drawer-tabs strip's own visibility gate).
function closeAllDrawerTabs() {
  oracleRouteToNavigator = false;
  oracleFieldRoute = null;
  openDrawers = [];
  activeDrawer = null;
  render();
}

// ---- relationship graph: wheel-to-zoom, drag-to-pan ------------------------
// Both are high-frequency (a wheel gesture or a drag fires many events in a
// fraction of a second) so, like onInput's live-feedback cases, they mutate
// the already-rendered SVG's viewBox directly instead of going through a
// full store-driven re-render — buildGraph/computeLayout (a force-directed
// layout) never needs to re-run just because the view into it panned/zoomed.
function updateGraphViewBox() {
  const svg = root && root.querySelector('.graph-svg');
  if (!svg) return;
  const w = (GRAPH_W / graphView.scale).toFixed(1), h = (GRAPH_H / graphView.scale).toFixed(1);
  svg.setAttribute('viewBox', `${graphView.x.toFixed(1)} ${graphView.y.toFixed(1)} ${w} ${h}`);
}

function onWheel(ev) {
  const svg = ev.target.closest('.graph-svg');
  if (svg) {
    ev.preventDefault();
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const fx = (ev.clientX - rect.left) / rect.width, fy = (ev.clientY - rect.top) / rect.height;
    const curW = GRAPH_W / graphView.scale, curH = GRAPH_H / graphView.scale;
    const wx = graphView.x + fx * curW, wy = graphView.y + fy * curH; // user-space point under the cursor
    const scale = Math.min(6, Math.max(0.5, graphView.scale * (ev.deltaY < 0 ? 1.15 : 1 / 1.15)));
    const newW = GRAPH_W / scale, newH = GRAPH_H / scale;
    // Keep that same point under the cursor after the scale change.
    graphView = { scale, x: wx - fx * newW, y: wy - fy * newH };
    updateGraphViewBox();
    return;
  }
  // Battlemap pan/zoom camera (UX batch) — same delegated 'wheel' listener,
  // just a second ancestor check (one listener per event type, rule 4).
  const viewport = ev.target.closest('.battlemap-viewport');
  if (viewport) {
    ev.preventDefault();
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    zoomBattlemapCamera(ev.clientX - rect.left, ev.clientY - rect.top, ev.deltaY < 0 ? 1.15 : 1 / 1.15);
    return;
  }
  // Hexcrawl pan/zoom camera — same shape as Battlemap's own just above.
  const hexViewport = ev.target.closest('.hexcrawl-viewport');
  if (hexViewport) {
    ev.preventDefault();
    const rect = hexViewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    zoomHexcrawlCamera(ev.clientX - rect.left, ev.clientY - rect.top, ev.deltaY < 0 ? 1.15 : 1 / 1.15);
    scheduleHexcrawlRangeCheck();
  }
}

function onMouseDown(ev) {
  // Mousedown (not click) on a mention-suggestion item, prevented, so the
  // still-focused text field never blurs — a click there normally would,
  // and blur firing before this button's own click handler is the classic
  // listbox race (the suggestion would already be gone by the time the
  // click tried to use it).
  if (ev.target.closest('[data-mention-suggest-item]')) { ev.preventDefault(); return; }
  // The Encounter's Save button (direct request, 2026-12-07: one click on
  // Save must be enough). Without this, pressing it moves focus off the text
  // box being typed in; that box saves on focus loss and redraws the panel,
  // so the button under the pointer is replaced and the click never lands.
  // Keeping focus put lets the click arrive; its handler commits the box
  // (blurActiveField) before it saves.
  if (ev.target.closest('[data-composer-add-encounter]')) { ev.preventDefault(); return; }

  // Rich-text toolbar (ADR 0018) — same mousedown-not-click reasoning as
  // above: preventDefault() here stops the button from ever stealing focus
  // (and therefore the field's current selection/caret) away from the
  // .mention-editor it's acting on, which a 'click' handler firing after
  // the field already blurred could never recover.
  const richCmd = ev.target.closest('[data-rich-cmd]');
  if (richCmd) {
    ev.preventDefault();
    const field = richCmd.closest('.rich-field')?.querySelector('.mention-editor');
    if (!field) return;
    const cmd = richCmd.dataset.richCmd;
    if (cmd === 'bold') wrapSelectionWithMarkup(field, '**', '**');
    else if (cmd === 'italic') wrapSelectionWithMarkup(field, '*', '*');
    else if (cmd === 'underline') wrapSelectionWithMarkup(field, '_', '_');
    else if (cmd === 'small') wrapSelectionWithMarkup(field, '~', '~');
    else if (cmd === 'large') wrapSelectionWithMarkup(field, '^', '^');
    else if (cmd === 'ul') toggleLinePrefix(field, '- ');
    else if (cmd === 'ol') toggleLinePrefix(field, '1. ');
    else if (cmd === 'table') insertTableSkeleton(field);
    else if (cmd === 'link') {
      // Capture the range NOW — by the time the inline prompt below is
      // submitted, focus has moved to its own input, and window.getSelection()
      // may no longer point at this field at all. Any currently-selected
      // text becomes the description field's starting value (editable) —
      // matches the intuitive "select text, then link it" gesture other
      // editors use, without requiring a selection at all.
      const sel = window.getSelection();
      const range = (sel && sel.rangeCount && field.contains(sel.anchorNode)) ? sel.getRangeAt(0).cloneRange() : null;
      const selectedText = range ? range.toString() : '';
      openInlinePrompt('ext-link', {
        fields: [
          { key: 'label', label: 'Link text', placeholder: 'What should it say?', value: selectedText },
          { key: 'url', label: 'URL', placeholder: 'https://example.com' },
        ],
        meta: { field, range }, anchorRect: richCmd.getBoundingClientRect(),
      });
    } else if (cmd === 'color') {
      // Capture the range NOW, same reasoning as Link above — by the time
      // the native color picker closes and fires 'change' on the hidden
      // <input type="color">, focus (and therefore window.getSelection())
      // has moved to that input, not this field.
      const sel = window.getSelection();
      const range = (sel && sel.rangeCount && field.contains(sel.anchorNode)) ? sel.getRangeAt(0).cloneRange() : null;
      pendingColorInsert = { field, range };
      const swatch = richCmd.closest('.rich-toolbar')?.querySelector('[data-rich-color-input]');
      if (swatch) swatch.click();
    }
    return;
  }

  const svg = ev.target.closest('.graph-svg');
  if (svg) {
    if (ev.target.closest('[data-graph-node]')) return; // don't hijack a node click into a pan
    graphPan = { svg, startClientX: ev.clientX, startClientY: ev.clientY, startX: graphView.x, startY: graphView.y };
    return;
  }
  // Battlemap drag-to-pan — don't hijack a drag that's repositioning an
  // existing icon/token (those are native HTML5 draggable, started via
  // dragstart, but mousedown still fires first; excluding them here keeps
  // this purely a background-drag-to-pan gesture) or a click meant to
  // place an armed palette icon (battlemapPlacingIcon, handled in
  // onClick — panning while an icon is armed would make it hard to aim).
  const viewport = ev.target.closest('.battlemap-viewport');
  if (viewport && !battlemapPlacingIcon && !ev.target.closest('[data-drag-battlemap-icon]')) {
    battlemapPan = { startClientX: ev.clientX, startClientY: ev.clientY, startX: battlemapCamera.x, startY: battlemapCamera.y };
    return;
  }
  // Hexcrawl drag-to-pan — direct follow-up request: "allow scrolling of
  // the hexmap by left clicking with the mouse to drag." Unlike
  // Battlemap's own version above, this ALWAYS arms on mousedown
  // regardless of hexcrawlPlacingIcon — an armed tool no longer blocks
  // panning outright; see hexcrawlPanMoved's own doc comment for how a
  // genuine drag still avoids ALSO firing whatever click the cursor ends
  // up over.
  const hexViewport = ev.target.closest('.hexcrawl-viewport');
  if (hexViewport) {
    hexcrawlPan = { startClientX: ev.clientX, startClientY: ev.clientY, startX: hexcrawlCamera.x, startY: hexcrawlCamera.y };
    hexcrawlPanMoved = false;
  }
}

// --- Rich-text toolbar helpers (ADR 0018) ----------------------------------
// Both operate on the live Selection inside a .mention-editor field and
// insert literal markup characters as plain text nodes — the field's next
// blur-commit (onFocusOut) serializes that back to plain text exactly like
// any other edit, and the NEXT render is what turns it into a real <b>/<ul>
// etc. (buildMentionEditorHTML). Nothing here talks to the store directly.

function wrapSelectionWithMarkup(field, open, close) {
  field.focus();
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !field.contains(sel.anchorNode)) return;
  const range = sel.getRangeAt(0);
  if (range.collapsed) {
    const node = document.createTextNode(open + close);
    range.insertNode(node);
    const caret = document.createRange();
    caret.setStart(node, open.length);
    caret.collapse(true);
    sel.removeAllRanges();
    sel.addRange(caret);
  } else {
    const closeNode = document.createTextNode(close);
    const endRange = range.cloneRange();
    endRange.collapse(false);
    endRange.insertNode(closeNode);
    const openNode = document.createTextNode(open);
    const startRange = range.cloneRange();
    startRange.collapse(true);
    startRange.insertNode(openNode);
    const after = document.createRange();
    after.setStartAfter(closeNode);
    after.collapse(true);
    sel.removeAllRanges();
    sel.addRange(after);
  }
}

// Inserts a `[label](url)` link at `range` (or, if none was captured — the
// field never had a live selection to begin with — at the end of `field`'s
// content), replacing whatever `range` covered. Distinct from
// wrapSelectionWithMarkup above: that wraps whatever text is ALREADY
// selected with fixed open/close markers, whereas here the label is a
// specific string the GM just typed into the inline prompt's own field,
// which may not match the originally-selected text at all (or there may
// have been no selection in the first place) — so this always replaces
// range content with the literal markup, never wraps it.
function insertExtLinkMarkup(field, range, label, url) {
  field.focus();
  const target = range || (() => {
    const r = document.createRange();
    r.selectNodeContents(field);
    r.collapse(false);
    return r;
  })();
  target.deleteContents();
  const node = document.createTextNode(`[${label}](${url})`);
  target.insertNode(node);
  const after = document.createRange();
  after.setStartAfter(node);
  after.collapse(true);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(after);
}

// Toggles a "- "/"1. " marker at the start of the current visual line —
// Selection.modify('extend','backward','lineboundary') (supported in every
// engine this app targets — Chromium/WebKit; see "run" skill notes on this
// project's Playwright-verified environment) finds that boundary without
// this app needing its own line-break-aware DOM walk across the mixed text-
// node/<br>/<div> shapes a contenteditable can produce.
function toggleLinePrefix(field, marker) {
  field.focus();
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !field.contains(sel.anchorNode) || typeof sel.modify !== 'function') return;
  const caret = sel.getRangeAt(0).cloneRange();
  caret.collapse(true);
  sel.removeAllRanges();
  sel.addRange(caret);
  sel.modify('extend', 'backward', 'lineboundary');
  const lineRange = sel.getRangeAt(0);
  const existing = lineRange.toString().match(/^(-\s|\d+\.\s)/);
  const lineStart = lineRange.cloneRange();
  lineStart.collapse(true);
  const node = lineStart.startContainer;
  const offset = lineStart.startOffset;
  if (existing && node.nodeType === Node.TEXT_NODE && offset + existing[0].length <= node.nodeValue.length) {
    node.nodeValue = node.nodeValue.slice(0, offset) + node.nodeValue.slice(offset + existing[0].length);
    const after = document.createRange();
    after.setStart(node, offset);
    after.collapse(true);
    sel.removeAllRanges();
    sel.addRange(after);
  } else if (!existing) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.nodeValue = node.nodeValue.slice(0, offset) + marker + node.nodeValue.slice(offset);
      const after = document.createRange();
      after.setStart(node, offset + marker.length);
      after.collapse(true);
      sel.removeAllRanges();
      sel.addRange(after);
    } else {
      const textNode = document.createTextNode(marker);
      lineStart.insertNode(textNode);
      const after = document.createRange();
      after.setStartAfter(textNode);
      after.collapse(true);
      sel.removeAllRanges();
      sel.addRange(after);
    }
  }
}

// Inserts a fixed 2-column/2-row pipe-table skeleton at the caret — per the
// user's explicit choice, this is the toolbar's entire table feature: no
// dedicated add/remove-row/column UI, more rows/columns come from typing
// more "| cell |" syntax by hand, same "toolbar inserts lightweight markup"
// shape every other button here already uses (domain/documents.js's
// parseTextBlocks renders it as a real bordered <table> on the next save).
function insertTableSkeleton(field) {
  field.focus();
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !field.contains(sel.anchorNode)) return;
  const range = sel.getRangeAt(0);
  const skeleton = '\n| Column 1 | Column 2 |\n| --- | --- |\n|  |  |\n';
  const node = document.createTextNode(skeleton);
  range.deleteContents();
  range.insertNode(node);
  const after = document.createRange();
  after.setStartAfter(node);
  after.collapse(true);
  sel.removeAllRanges();
  sel.addRange(after);
}

function onGraphMouseMove(ev) {
  if (battlemapPan) {
    // translate() is specified in real screen px (see the camera comment
    // above completeBattlemapDrop), so a client-pixel delta maps directly
    // — no rect/scale conversion needed, unlike Graph's SVG-viewBox math.
    battlemapCamera = { ...battlemapCamera, x: battlemapPan.startX + (ev.clientX - battlemapPan.startClientX), y: battlemapPan.startY + (ev.clientY - battlemapPan.startClientY) };
    updateBattlemapWorldTransform();
    return;
  }
  if (hexcrawlPan) {
    const dx = ev.clientX - hexcrawlPan.startClientX; const dy = ev.clientY - hexcrawlPan.startClientY;
    if (Math.abs(dx) + Math.abs(dy) > 5) hexcrawlPanMoved = true;
    hexcrawlCamera = { ...hexcrawlCamera, x: hexcrawlPan.startX + dx, y: hexcrawlPan.startY + dy };
    updateHexcrawlWorldTransform();
    return;
  }
  if (!graphPan) return;
  const rect = graphPan.svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const curW = GRAPH_W / graphView.scale, curH = GRAPH_H / graphView.scale;
  const dx = (ev.clientX - graphPan.startClientX) / rect.width * curW;
  const dy = (ev.clientY - graphPan.startClientY) / rect.height * curH;
  graphView = { ...graphView, x: graphPan.startX - dx, y: graphPan.startY - dy };
  updateGraphViewBox();
}

function onGraphMouseUp() {
  graphPan = null; battlemapPan = null;
  if (hexcrawlPan) {
    if (hexcrawlPanMoved) hexcrawlSuppressNextClick = true;
    hexcrawlPan = null;
    scheduleHexcrawlRangeCheck();
  }
}

// ---- drag-and-drop: entity → entity (relate) or entity → text (mention) --
// Native HTML5 DnD, delegated at the root like everything else. A custom
// MIME type keeps this from reacting to unrelated drags (e.g. file drops).
const ENTITY_DRAG_TYPE = 'application/x-saga-entity';
const DOCUMENT_DRAG_TYPE = 'application/x-saga-document';
// Guide-tree reparenting (docs/adr/0017) — a separate MIME type and target
// resolution path from the entity/document one above (that one's target
// resolution is specifically about text-mention insertion; this one's is
// about tree structure), sharing only the same delegated dragstart/
// dragover/dragleave/drop listeners (rule 4).
const GUIDE_NODE_DRAG_TYPE = 'application/x-gmatlas-guide-node';
// The Timeline's edit mode: an entry ("kind::id") dragged onto a turn,
// step, act or scene (data-drop-tl, a moveStoryItem target).
const TIMELINE_DRAG_TYPE = 'application/x-gmatlas-timeline';
// A Tale's scene (tales.js), dragged onto another scene of it (goes before
// it, in its stage) or onto a stage (goes last).
const TALE_SCENE_DRAG_TYPE = 'application/x-gmatlas-tale-scene';
// A Hex Detail corner row, moved onto an empty corner of the same hex.
const HEX_CORNER_DRAG_TYPE = 'application/x-gmatlas-hex-corner';
// Repositioning an already-placed Battlemap icon (docs/adr/0023) — a
// separate MIME type from ENTITY_DRAG_TYPE below since dropping an ENTITY
// onto the battlemap canvas means something different (place a NEW token)
// than dropping an EXISTING icon back onto it (move that one icon);
// carries "mapId::iconId" the same "::"-joined-pair shape every other
// battlemap data-* attribute here uses.
const BATTLEMAP_ICON_DRAG_TYPE = 'application/x-gmatlas-battlemap-icon';
// Moving a WHO Actor thumbnail between Protagonists/Antagonists/Bystanders
// (WHO redesign follow-up, direct request) — carries "fromKind::npcId"
// (fromKind one of 'protagonist'|'antagonist'|'bystander', workspace/
// index.js's actorThumb) so the drop handler knows which list to remove
// from; the destination list comes from whichever [data-drop-actor-group]
// the drop landed on.
const ACTOR_DRAG_TYPE = 'application/x-gmatlas-actor';
// Combat Initiative Tracker's own row reorder (direct request) — carries
// just the row's own stable entry id (domain/combatTracker.js), dragged
// from its left-aligned handle onto another row's own drop target.
const COMBAT_TRACKER_ENTRY_DRAG_TYPE = 'application/x-gmatlas-combat-tracker-entry';

function onDragStart(ev) {
  if (ev.target.closest && ev.target.closest('.hexcrawl-viewport')) { ev.preventDefault(); return; } // the map drags, not its pictures
  const cornerSrc = ev.target.closest('[data-drag-hex-corner]');
  if (cornerSrc) {
    ev.dataTransfer.setData(HEX_CORNER_DRAG_TYPE, cornerSrc.dataset.dragHexCorner);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }
  const sceneSrc = ev.target.closest('[data-drag-scene]');
  if (sceneSrc) {
    ev.dataTransfer.setData(TALE_SCENE_DRAG_TYPE, sceneSrc.dataset.dragScene);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }
  const tlSrc = ev.target.closest('[data-drag-tl]');
  if (tlSrc) {
    ev.dataTransfer.setData(TIMELINE_DRAG_TYPE, tlSrc.dataset.dragTl);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }
  const guideSrc = ev.target.closest('[data-drag-guide-node]');
  if (guideSrc) {
    ev.dataTransfer.setData(GUIDE_NODE_DRAG_TYPE, guideSrc.dataset.dragGuideNode);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }

  const battlemapIconSrc = ev.target.closest('[data-drag-battlemap-icon]');
  if (battlemapIconSrc) {
    ev.dataTransfer.setData(BATTLEMAP_ICON_DRAG_TYPE, battlemapIconSrc.dataset.dragBattlemapIcon);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }

  const actorSrc = ev.target.closest('[data-drag-actor]');
  if (actorSrc) {
    ev.dataTransfer.setData(ACTOR_DRAG_TYPE, actorSrc.dataset.dragActor);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }

  const combatTrackerEntrySrc = ev.target.closest('[data-drag-combat-tracker-entry]');
  if (combatTrackerEntrySrc) {
    ev.dataTransfer.setData(COMBAT_TRACKER_ENTRY_DRAG_TYPE, combatTrackerEntrySrc.dataset.dragCombatTrackerEntry);
    ev.dataTransfer.effectAllowed = 'move';
    return;
  }

  const entitySrc = ev.target.closest('[data-drag-entity]');
  if (entitySrc) {
    ev.dataTransfer.setData(ENTITY_DRAG_TYPE, entitySrc.dataset.dragEntity);
    ev.dataTransfer.effectAllowed = 'link';
    return;
  }

  const docSrc = ev.target.closest('[data-drag-document]');
  if (docSrc) {
    ev.dataTransfer.setData(DOCUMENT_DRAG_TYPE, docSrc.dataset.dragDocument);
    ev.dataTransfer.effectAllowed = 'copy';
  }
}

// An armed Entities row is a one-shot drag source: once its drag ends,
// dropped or not, it goes back to a plain row. (A drop that re-renders the
// list removes the source row, so its dragend never bubbles here; onDrop
// disarms too.)
function onDragEnd(ev) {
  if (entityLinkArmedId && ev.target && ev.target.closest && ev.target.closest('[data-entity-list-row]')) {
    disarmEntityLink();
    renderDrawerBody();
  }
}

// A long-press on an Entities row arms it; the browser's own long-press
// menu would otherwise open over it.
function onContextMenu(ev) {
  // No "Save image as" on a PDF's pages (ui/pdfViewer.js).
  if (ev.target.closest('.pdfv-pages')) { ev.preventDefault(); return; }
  // A finger held on the hex map is about to drag it.
  if ((hexcrawlPan || hexcrawlPinch) && ev.target.closest('.hexcrawl-viewport')) ev.preventDefault();
  if ((castLongPress || Date.now() < suppressCastClickUntil) && ev.target.closest('[data-entity-list-row]')) ev.preventDefault();
}

function onDragOver(ev) {
  const types = ev.dataTransfer.types || [];
  if (types.includes(HEX_CORNER_DRAG_TYPE)) {
    const target = ev.target.closest('[data-drop-hex-corner]');
    if (target) { ev.preventDefault(); target.classList.add('drop-hover'); }
    return;
  }
  if (types.includes(TALE_SCENE_DRAG_TYPE)) {
    const target = ev.target.closest('[data-drop-scene], [data-drop-stage]');
    if (target) {
      ev.preventDefault();
      ev.stopPropagation();
      document.querySelectorAll('.drop-hover').forEach((x) => { if (x !== target) x.classList.remove('drop-hover'); });
      target.classList.add('drop-hover');
    }
    return;
  }
  if (types.includes(TIMELINE_DRAG_TYPE)) {
    const target = ev.target.closest('[data-drop-tl]');
    if (target) {
      ev.preventDefault();
      ev.stopPropagation();
      document.querySelectorAll('[data-drop-tl].drop-hover').forEach((x) => { if (x !== target) x.classList.remove('drop-hover'); });
      target.classList.add('drop-hover');
    }
    return;
  }
  if (types.includes(GUIDE_NODE_DRAG_TYPE)) {
    const target = ev.target.closest('[data-drop-guide-node]');
    if (target) { ev.preventDefault(); target.classList.add('drop-hover'); noteGuideHover(target); }
    return;
  }
  // Combat Initiative Tracker (direct request, no separate toggle icon —
  // direct follow-up request: "just open the combat tracker window when a
  // thumbnail is dragged and dropped onto the dice roller icon"): dragging
  // any entity thumbnail onto the EXISTING dice-roller-toggle button opens
  // the tracker and adds it; "or just drop into the open initiative
  // tracker, when open" is the panel's own body (data-drop-combat-tracker).
  if (types.includes(COMBAT_TRACKER_ENTRY_DRAG_TYPE)) {
    const reorderTarget = ev.target.closest('[data-drop-combat-tracker-entry]');
    if (reorderTarget) { ev.preventDefault(); reorderTarget.classList.add('drop-hover'); }
    return;
  }
  if (types.includes(ACTOR_DRAG_TYPE) || types.includes(ENTITY_DRAG_TYPE)) {
    const trackerTarget = ev.target.closest('[data-dice-roller-toggle], [data-drop-combat-tracker]');
    if (trackerTarget) { ev.preventDefault(); trackerTarget.classList.add('drop-hover'); return; }
  }
  // Party panel (direct follow-up request: "Allow drag drop of NPC
  // entities into the Party form") — same dual ACTOR_DRAG_TYPE/
  // ENTITY_DRAG_TYPE acceptance as the Combat Tracker drop just above,
  // since an NPC can arrive dragged either as a WHO Actor thumbnail or a
  // plain Cast entity row.
  if (types.includes(ACTOR_DRAG_TYPE) || types.includes(ENTITY_DRAG_TYPE)) {
    const partyTarget = ev.target.closest('[data-drop-party]');
    if (partyTarget) { ev.preventDefault(); partyTarget.classList.add('drop-hover'); return; }
  }
  if (types.includes(BATTLEMAP_ICON_DRAG_TYPE) || types.includes(ENTITY_DRAG_TYPE)) {
    const bmTarget = ev.target.closest('[data-drop-battlemap]');
    if (bmTarget) { ev.preventDefault(); bmTarget.classList.add('drop-hover'); return; }
  }
  // A Cast entity's own drag (ENTITY_DRAG_TYPE) is ALSO a valid drop onto
  // WHO's Actor groups (direct follow-up request: "allow drag of entities
  // into sections designed to load and list them... adding NPCs to WHO
  // is here") — same [data-drop-actor-group] targets ACTOR_DRAG_TYPE
  // (moving an Actor BETWEEN groups) already uses, just a different
  // source drag type completing a different action (completeActorEntityDrop
  // below, adding a NEW Actor rather than moving an existing one).
  if (types.includes(ACTOR_DRAG_TYPE) || types.includes(ENTITY_DRAG_TYPE)) {
    const actorTarget = ev.target.closest('[data-drop-actor-group]');
    if (actorTarget) { ev.preventDefault(); actorTarget.classList.add('drop-hover'); return; }
    // WHO section-wide fallback target (direct follow-up request: "with a
    // prompt to be antagonist, protagonist or bystander") — only reached
    // when the drop isn't already inside one of the 3 specific groups
    // just checked.
    const whoTarget = ev.target.closest('[data-drop-who]');
    if (whoTarget) { ev.preventDefault(); whoTarget.classList.add('drop-hover'); return; }
  }
  // Same request, WHERE's Location Details ("...and Locations to 'WHERE
  // it happens'") — a dedicated attribute, not WHO's data-drop-actor-group
  // (workspace/index.js's collapsibleThumbGroup dropAttr option).
  if (types.includes(ENTITY_DRAG_TYPE)) {
    const locTarget = ev.target.closest('[data-drop-location-group]');
    if (locTarget) { ev.preventDefault(); locTarget.classList.add('drop-hover'); return; }
  }
  if (!types.includes(ENTITY_DRAG_TYPE) && !types.includes(DOCUMENT_DRAG_TYPE)) return;
  const target = ev.target.closest(DROP_TARGET_SELECTOR);
  if (target) { ev.preventDefault(); target.classList.add('drop-hover'); }
}

function onDragLeave(ev) {
  const target = ev.target.closest('.drop-hover');
  if (target) target.classList.remove('drop-hover');
}

/** A Timeline scene dropped on a scene (it goes before it) or a stage (it
 *  goes last); the mouse and touch paths both end here. */
function completeTaleSceneDrop(target, taleSceneId) {
  const doc = store.get();
  const onScene = target.dataset.dropScene;
  const beforeScene = onScene ? (doc.scenes || []).find((x) => x.id === onScene) : null;
  const stageId = beforeScene ? sceneStageId(doc, beforeScene) : String(target.dataset.dropStage || '').split('::')[2];
  if (!stageId || onScene === taleSceneId) return;
  if (sceneMoveBlocked(doc, taleSceneId, stageId) === 'has-steps') return toast(SCENE_STEPS_FIRST);
  // A move that puts turn steps out of order asks first (direct request,
  // 2026-12-27): reassign the steps, or go ahead anyway.
  const issues = sceneMoveOrderIssues(doc, taleSceneId, stageId, onScene || '');
  if (issues.length && !window.confirm(stepOrderWarning(issues))) return toast('Not moved: reassign the turn steps first');
  const before = JSON.stringify((doc.scenes || []).map((x) => [x.id, x.number, x.stageOrder, x.stageId]));
  store.update((d) => withTurnStepListsOverlay(d, (c) => moveSceneInTale(c, taleSceneId, stageId, onScene || '')));
  const after = JSON.stringify((store.get().scenes || []).map((x) => [x.id, x.number, x.stageOrder, x.stageId]));
  if (after !== before) return toast('Moved; the scenes are renumbered');
  // Dropped where it already is (in its own stage): nothing to do.
  const moved = (doc.scenes || []).find((x) => x.id === taleSceneId);
  return toast(moved && sceneStageId(doc, moved) === stageId ? 'Already in that place' : MOVE_REFUSED);
}

/** A Timeline entry (an act-mode turn, step, act or scene) dropped on a
 *  data-drop-tl target; the mouse and touch paths both end here. */
function completeTimelineDrop(target, tlRef) {
  const [kind, id] = tlRef.split('::');
  if (!canMoveStoryItem(store.get(), kind, id, target.dataset.dropTl)) return toast(MOVE_REFUSED);
  store.update((d) => moveStoryItem(d, kind, id, target.dataset.dropTl));
  toast('Moved');
}

function onDrop(ev) {
  // An armed Entities row's drag is one-shot (see onDragEnd).
  if (entityLinkArmedId && ev.dataTransfer.getData(ENTITY_DRAG_TYPE) === entityLinkArmedId) disarmEntityLink();
  const cornerRef = ev.dataTransfer.getData(HEX_CORNER_DRAG_TYPE);
  if (cornerRef) {
    const target = ev.target.closest('[data-drop-hex-corner]');
    if (target) {
      ev.preventDefault();
      target.classList.remove('drop-hover');
      const [mapId, q, r, from] = cornerRef.split('::');
      const [toMap, tq, tr, to] = target.dataset.dropHexCorner.split('::');
      // Only between corners of the same hex.
      if (toMap === mapId && tq === q && tr === r) store.update((d) => moveHexCorner(d, mapId, Number(q), Number(r), Number(from), Number(to)));
    }
    return;
  }
  const taleSceneId = ev.dataTransfer.getData(TALE_SCENE_DRAG_TYPE);
  if (taleSceneId) {
    const target = ev.target.closest('[data-drop-scene], [data-drop-stage]');
    document.querySelectorAll('.drop-hover').forEach((x) => x.classList.remove('drop-hover'));
    if (!target) return;
    ev.preventDefault();
    return completeTaleSceneDrop(target, taleSceneId);
  }
  const tlRef = ev.dataTransfer.getData(TIMELINE_DRAG_TYPE);
  if (tlRef) {
    const target = ev.target.closest('[data-drop-tl]');
    document.querySelectorAll('[data-drop-tl].drop-hover').forEach((x) => x.classList.remove('drop-hover'));
    if (target) {
      ev.preventDefault();
      completeTimelineDrop(target, tlRef);
    }
    return;
  }
  const guideNodeId = ev.dataTransfer.getData(GUIDE_NODE_DRAG_TYPE);
  if (guideNodeId) {
    const target = ev.target.closest('[data-drop-guide-node]');
    if (target) { ev.preventDefault(); target.classList.remove('drop-hover'); completeGuideNodeDrop(target, guideNodeId); }
    return;
  }
  // Combat Initiative Tracker's own row reorder — checked before anything
  // else drag-related below, same early-and-return shape guideNodeId above
  // uses.
  const combatTrackerEntryRef = ev.dataTransfer.getData(COMBAT_TRACKER_ENTRY_DRAG_TYPE);
  if (combatTrackerEntryRef) {
    const reorderTarget = ev.target.closest('[data-drop-combat-tracker-entry]');
    if (reorderTarget) {
      ev.preventDefault();
      reorderTarget.classList.remove('drop-hover');
      completeCombatTrackerReorder(reorderTarget.dataset.dropCombatTrackerEntry, combatTrackerEntryRef);
    }
    return;
  }
  // Combat Initiative Tracker's own "add an entity" (direct request: "drag
  // any entity thumbnail onto the dice icon to open and start populating
  // the initiative tracker or just drop into the open initiative tracker,
  // when open") — checked before the WHO/WHERE actor-group handling below
  // so a drop landing specifically on the icon/panel doesn't also fall
  // through into that unrelated logic. ACTOR_DRAG_TYPE's payload is
  // "kind::npcId" (same shape completeActorDrop already parses); an entity
  // already in the tracker is a safe no-op (addCombatTrackerEntity's own
  // dedup-by-entityId).
  const combatTrackerDropTarget = ev.target.closest('[data-dice-roller-toggle], [data-drop-combat-tracker]');
  if (combatTrackerDropTarget) {
    const actorRefForTracker = ev.dataTransfer.getData(ACTOR_DRAG_TYPE);
    const entityIdForTracker = ev.dataTransfer.getData(ENTITY_DRAG_TYPE);
    if (actorRefForTracker || entityIdForTracker) {
      ev.preventDefault();
      combatTrackerDropTarget.classList.remove('drop-hover');
      completeCombatTrackerAdd(actorRefForTracker, entityIdForTracker);
      return;
    }
  }
  // Party panel's own drop target — checked before the generic actorRef/
  // entityIdForGroup handling below so a drop landing on the Party list
  // doesn't also fall through into WHO's unrelated actor-group logic.
  const partyDropTarget = ev.target.closest('[data-drop-party]');
  if (partyDropTarget) {
    const actorRefForParty = ev.dataTransfer.getData(ACTOR_DRAG_TYPE);
    const entityIdForParty = ev.dataTransfer.getData(ENTITY_DRAG_TYPE);
    if (actorRefForParty || entityIdForParty) {
      ev.preventDefault();
      partyDropTarget.classList.remove('drop-hover');
      completePartyAddCharacterDrop(actorRefForParty, entityIdForParty);
      return;
    }
  }
  const actorRef = ev.dataTransfer.getData(ACTOR_DRAG_TYPE);
  if (actorRef) {
    const actorTarget = ev.target.closest('[data-drop-actor-group]');
    if (actorTarget) { ev.preventDefault(); actorTarget.classList.remove('drop-hover'); completeActorDrop(actorTarget.dataset.dropActorGroup, actorRef); return; }
    // Direct follow-up request: "Enable drag-drop NPC entities into the
    // Composer with a prompt to be antagonist, protagonist or bystander"
    // — a drop landing somewhere in WHO that ISN'T one of its 3 specific
    // groups (checked just above already) falls through to this broader
    // section-wide target instead of being silently swallowed.
    const whoTarget = ev.target.closest('[data-drop-who]');
    if (whoTarget) { ev.preventDefault(); whoTarget.classList.remove('drop-hover'); completeWhoRolePromptDrop(actorRef.split('::')[1]); }
    return;
  }
  // Direct follow-up request: "allow drag of entities into sections
  // designed to load and list them... adding NPCs to 'WHO is here' and
  // Locations to 'WHERE it happens'" — a Cast entity's own drag
  // (ENTITY_DRAG_TYPE) dropped onto WHO's Actor-group containers or
  // WHERE's Location Details container ADDS it there, the same real
  // mutation each section's own "+" picker already performs; checked
  // BEFORE the generic entity-drop-onto-entity/mention-field handling
  // below so those don't also fire for the same drop.
  const entityIdForGroup = ev.dataTransfer.getData(ENTITY_DRAG_TYPE);
  if (entityIdForGroup) {
    const actorTarget = ev.target.closest('[data-drop-actor-group]');
    if (actorTarget) { ev.preventDefault(); actorTarget.classList.remove('drop-hover'); completeActorEntityDrop(actorTarget.dataset.dropActorGroup, entityIdForGroup); return; }
    const locTarget = ev.target.closest('[data-drop-location-group]');
    if (locTarget) { ev.preventDefault(); locTarget.classList.remove('drop-hover'); completeLocationEntityDrop(entityIdForGroup); return; }
    const whoTarget = ev.target.closest('[data-drop-who]');
    if (whoTarget) { ev.preventDefault(); whoTarget.classList.remove('drop-hover'); completeWhoRolePromptDrop(entityIdForGroup); return; }
  }
  const entityId = ev.dataTransfer.getData(ENTITY_DRAG_TYPE);
  const documentId = ev.dataTransfer.getData(DOCUMENT_DRAG_TYPE);
  const battlemapIconRef = ev.dataTransfer.getData(BATTLEMAP_ICON_DRAG_TYPE);
  const bmTarget = ev.target.closest('[data-drop-battlemap]');
  if (bmTarget && (entityId || battlemapIconRef)) {
    ev.preventDefault();
    bmTarget.classList.remove('drop-hover');
    completeBattlemapDrop(bmTarget, { entityId, battlemapIconRef }, ev.clientX, ev.clientY);
    return;
  }
  if (!entityId && !documentId) return;
  const target = ev.target.closest(DROP_TARGET_SELECTOR);
  if (!target) return;
  ev.preventDefault();
  target.classList.remove('drop-hover');
  completeDrop(target, { entityId, documentId }, ev.clientX, ev.clientY);
}

// WHO's Actor-group drag-and-drop (direct request) — moves the dragged
// NPC from whichever list it came from to whichever [data-drop-actor-
// group] it landed on. No manual routing/validation by #character tag
// here on purpose: the tag only drives the DEFAULT group an NPC starts in
// (the "+" picker's filtering, and Introduce NPC's own routing) — once an
// Actor is in the scene, the GM can drag it anywhere, including a
// #character NPC into Bystanders (explicitly asked for).
// Combat Initiative Tracker's own left-aligned drag handle (direct
// request) — repositions the dragged row to wherever the drop landed,
// resolved to that row's CURRENT index (moveCombatTrackerEntry's own
// splice-remove-then-insert already handles the shift correctly).
function completeCombatTrackerReorder(targetEntryId, draggedEntryId) {
  if (!targetEntryId || !draggedEntryId || targetEntryId === draggedEntryId) return;
  const toIndex = listCombatTrackerEntries(store.get()).findIndex((e) => e.id === targetEntryId);
  if (toIndex === -1) return;
  store.update((d) => moveCombatTrackerEntry(d, draggedEntryId, toIndex));
}

// Shared by the mouse (onDrop) and touch (onTouchEnd) drop paths — direct
// follow-up request: "the drag feature... does not work for mobile
// phones," since HTML5 dragstart/dragover/drop never fire for touch
// gestures at all (the same gap onTouchStart/onTouchMove/onTouchEnd's own
// header comment already documents for entity/document/actor drags).
// actorRef's payload is "kind::npcId" (same shape completeActorDrop
// already parses); an entity already in the tracker is a safe no-op
// (addCombatTrackerEntity's own dedup-by-entityId).
function completeCombatTrackerAdd(actorRef, entityId) {
  const idToAdd = actorRef ? actorRef.split('::')[1] : entityId;
  if (!idToAdd) return;
  openCombatTracker();
  // Direct follow-up request: "ask to add all the party members when
  // adding a #character to an empty combat tracker" — mirrors Colony's
  // own Crew Roster "load all Party members" shortcut (colonyPanelTab's
  // own data-entity-picker-open handler, above): only offered while the
  // tracker is genuinely empty, and only for a #character-tagged NPC (a
  // real party member, not just any NPC/Lifeform); declining — or there
  // being no other party members to add — falls through to adding just
  // the one dragged/picked entity, unchanged.
  const doc = store.get();
  const entity = getEntity(doc, idToAdd);
  if (listCombatTrackerEntries(doc).length === 0 && entity && entity.type === 'npc' && hasCharacterTag(entity)) {
    const members = listPartyMembers(doc);
    if (members.length > 1 && window.confirm(`Load all ${members.length} Party members into the Combat Tracker?`)) {
      store.update((d) => addAllPartyMembersToCombatTracker(d));
      return;
    }
  }
  store.update((d) => addCombatTrackerEntity(d, idToAdd));
}

// Party panel's own drop target (direct follow-up request: "Allow drag
// drop of NPC entities into the Party form") — same tag-and-sync action
// as the header "＋" picker's own commit branch (party-add-character),
// reused rather than duplicated.
function completePartyAddCharacterDrop(actorRef, entityId) {
  const idToAdd = actorRef ? actorRef.split('::')[1] : entityId;
  if (!idToAdd) return;
  store.update((d) => syncCrewRosterWithParty(addEntityTag(d, idToAdd, 'character')));
}

// WHO section's broader drop target (direct follow-up request: "Enable
// drag-drop NPC entities into the Composer with a prompt to be
// antagonist, protagonist or bystander") — opens the SAME role-choice
// picker step the header's "Add NPC" button uses (entityPicker.mode
// 'who-add-npc' + pendingEntityId) rather than guessing which of the 3
// groups the GM meant; renderEntityPickerOverlay already knows how to
// show that step for any id landing there, regardless of how it arrived.
function completeWhoRolePromptDrop(entityId) {
  if (!entityId) return;
  entityPicker = { entityType: 'npc', mode: 'who-add-npc', scope: null, query: '', pendingEntityId: entityId };
  renderEntityPickerOverlay();
}

function completeActorDrop(toKind, actorRef) {
  const [fromKind, npcId] = actorRef.split('::');
  if (!fromKind || !npcId || !toKind || fromKind === toKind) return;
  const sceneId = currentSceneId();
  if (!sceneId) return;
  store.update((d) => moveSceneActor(d, sceneId, fromKind, toKind, npcId));
}

// A Cast entity's own drag dropped onto a WHO Actor-group container
// (direct follow-up request — see onDragOver/onDrop's own comments above)
// — adds it as a NEW Actor of that kind, the exact same mutation each
// group's own "+" picker already performs (addSceneProtagonist/
// -Antagonist/-Bystander). Silently no-ops for a non-NPC entity (nothing
// else is a valid Actor) or with no active scene, rather than surprising
// the GM with a toast for a drop that was never going to do anything.
function completeActorEntityDrop(toKind, entityId) {
  if (!toKind || !entityId) return;
  const entity = getEntity(store.get(), entityId);
  if (!entity || entity.type !== 'npc') return;
  const sceneId = currentSceneId();
  if (!sceneId) return;
  // Already in the scene under another role: a no-op (drag the thumbnail
  // between groups to change role).
  if (toKind === 'protagonist' || toKind === 'antagonist' || toKind === 'bystander') store.update((d) => placeSceneActor(d, sceneId, toKind, entityId));
}

// Same shape, WHERE's Location Details — adds a dragged Location entity
// the same way that group's own "+" picker does (addSceneLocation, whose
// own one-per-#district/#site-tag dedup, scenes.js, still applies).
function completeLocationEntityDrop(entityId) {
  const entity = getEntity(store.get(), entityId);
  if (!entity || entity.type !== 'location') return;
  const sceneId = currentSceneId();
  if (!sceneId) return;
  store.update((d) => addSceneLocation(d, sceneId, entityId));
}

// Shared drop target for both placing a NEW token (dragging a Cast entity
// chip on) and repositioning an EXISTING icon (dragging one of the map's
// own icons back onto itself) — distinguished by which MIME type carried
// data, same "one place decides what a drop actually does" posture as
// completeDrop/completeGuideNodeDrop above.
function completeBattlemapDrop(target, { entityId, battlemapIconRef }, clientX, clientY) {
  const mapId = target.dataset.dropBattlemap;
  const rect = battlemapWorldRect(target);
  const { x, y } = screenToWorldFraction(rect, battlemapCamera, clientX, clientY);
  if (battlemapIconRef) {
    const [srcMapId, iconId] = battlemapIconRef.split('::');
    if (srcMapId !== mapId) return; // an icon only ever moves within its own map
    return store.update((d) => moveBattlemapIcon(d, mapId, iconId, x, y));
  }
  if (entityId) {
    const ent = getEntity(store.get(), entityId);
    store.update((d) => addBattlemapIcon(d, mapId, { kind: 'token', entityId, label: ent ? ent.name || '' : '', x, y }));
    toast(`${(ent && ent.name) || 'Token'} placed on the map`);
  }
}

// --- Battlemap pan/zoom camera (UX batch) ----------------------------------
// The world layer (background + grid + icons, drawers/index.js's
// battlemap()) sits inside a fixed-size, overflow:hidden viewport and is
// unscaled/untranslated at rest — its own box is exactly the viewport's
// size, so an icon's stored 0-1 fraction is a fraction of THAT box either
// way. transform: translate(x,y) scale(scale) (in that order, so
// translate is specified in real screen px, unaffected by scale — a
// mouse-drag delta maps 1:1 to camera.x/y regardless of current zoom).

/** Converts a click/drop's viewport-relative clientX/Y into the world
 *  layer's 0-1 fraction, inverting the current camera transform — the
 *  single conversion point both click-to-place and completeBattlemapDrop
 *  route through, so panning/zooming never desyncs where an icon actually
 *  lands from where the cursor was. domain/battlemaps.js's own
 *  clampFraction still clamps the result on write, same as before this
 *  feature existed. */
// The map image box's own untransformed rect inside its viewport — the
// box keeps the map's proportions (it no longer stretches with the window),
// so placement fractions are of the box, not the whole viewport.
function battlemapWorldRect(viewport) {
  const rect = viewport.getBoundingClientRect();
  const world = viewport.querySelector('.battlemap-world');
  if (!world || !world.offsetWidth) return rect;
  return { left: rect.left + world.offsetLeft, top: rect.top + world.offsetTop, width: world.offsetWidth, height: world.offsetHeight };
}
function screenToWorldFraction(rect, camera, clientX, clientY) {
  if (!rect.width || !rect.height) return { x: 0.5, y: 0.5 };
  const sx = clientX - rect.left, sy = clientY - rect.top;
  const wx = (sx - camera.x) / camera.scale, wy = (sy - camera.y) / camera.scale;
  return { x: wx / rect.width, y: wy / rect.height };
}

/** Writes the current camera straight to the live .battlemap-world
 *  element's transform, bypassing store/render — same perf shape as
 *  Graph's updateGraphViewBox(), needed for smooth wheel/drag feedback. */
function updateBattlemapWorldTransform() {
  const world = root.querySelector('.battlemap-world');
  if (!world) return;
  world.style.transform = `translate(${battlemapCamera.x}px, ${battlemapCamera.y}px) scale(${battlemapCamera.scale})`;
}

// A video Battlemap background renders as an empty
// <video data-battlemap-video="imageId"> placeholder (drawers/index.js) —
// every render tears the drawer down, which would restart the clip and
// re-parse a multi-MB data URL each time. Instead the one live <video>
// per image is kept here and swapped back in over each fresh placeholder,
// so playback just continues; its src is set once, as a property (never
// escaped into the HTML string). Entries for backgrounds no longer on
// screen are dropped so a deleted clip's bytes can be released.
const battlemapVideoEls = new Map();
function syncBattlemapVideos() {
  if (!root) return;
  const seen = new Set();
  root.querySelectorAll('video[data-battlemap-video]').forEach((placeholder) => {
    const id = placeholder.dataset.battlemapVideo;
    let el = battlemapVideoEls.get(id);
    if (seen.has(id) || !el) {
      const img = getGalleryImage(store.get(), id);
      if (!img) return;
      placeholder.muted = true;
      placeholder.src = imageSrc(img);
      if (!seen.has(id)) battlemapVideoEls.set(id, placeholder);
      el = placeholder;
    } else {
      placeholder.replaceWith(el);
    }
    seen.add(id);
    // Detaching a playing <video> pauses it (HTML spec) — resume after the swap.
    if (el.paused) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
  });
  for (const id of [...battlemapVideoEls.keys()]) if (!seen.has(id)) battlemapVideoEls.delete(id);
}

/** Rescales the camera so the world point currently under (screenX,
 *  screenY) — viewport-relative px — stays under it after the zoom,
 *  clamped to [0.5, 6] like Graph's own zoom range. Shared by the wheel
 *  handler and the +/- buttons (button clicks center on the viewport's
 *  own middle instead of a cursor position). */
function zoomBattlemapCamera(screenX, screenY, factor) {
  const wx = (screenX - battlemapCamera.x) / battlemapCamera.scale;
  const wy = (screenY - battlemapCamera.y) / battlemapCamera.scale;
  const scale = Math.min(6, Math.max(0.5, battlemapCamera.scale * factor));
  battlemapCamera = { scale, x: screenX - wx * scale, y: screenY - wy * scale };
  updateBattlemapWorldTransform();
}

// --- Hexcrawl pan/zoom camera + unbounded-range extension ------------------
// Same translate(x,y) scale(scale) shape as Battlemap's own above, but the
// hex world uses REAL pixel coordinates (domain/hexcrawls.js's
// axialToPixel), never a 0-1 fraction of a fixed box — a hexcrawl has no
// fixed box, it's meant to scroll past any extent.

// The hex map can be drawn twice at once (a hidden Storyboard slot and the
// drawer tab showing the same panel), so every copy follows the camera,
// not just the first one in the page, which may be the hidden one.
function updateHexcrawlWorldTransform() {
  const tf = `translate(${hexcrawlCamera.x}px, ${hexcrawlCamera.y}px) scale(${hexcrawlCamera.scale})`;
  root.querySelectorAll('.hexcrawl-world').forEach((world) => { world.style.transform = tf; });
  const pct = Math.round(hexcrawlCamera.scale * 100) + '%';
  root.querySelectorAll('[data-hexcrawl-zoom-level]').forEach((level) => { level.textContent = pct; });
}
// The hex map the GM can actually see, for the zoom buttons and the range
// check (the first copy in the page may be a hidden one).
function visibleHexcrawlViewport() {
  return [...root.querySelectorAll('.hexcrawl-viewport')].find((v) => v.getClientRects().length && v.getBoundingClientRect().width) || null;
}

/** Direct follow-up request: "The user adds encounters by clicking the
 *  encounter icon and then the hex, not the corner it would be placed.
 *  The encounter icon will populate the first open corner starting with
 *  the top right and going clockwise." Shared by data-hex-center/
 *  data-hex-select's own Encounter branches — a click anywhere on the hex
 *  places the armed icon at nextOpenThreatVertex's own narrative-sequence
 *  slot (domain/hexcrawls.js). Stays armed afterward, same as Geography;
 *  a full hex (all 6 corners taken) is a silent no-op via a toast rather
 *  than disarming or throwing. LATER direct follow-up report: "nothing
 *  happens to select an encounter entity... only the encounter icon is
 *  added to the corner" — placing now immediately opens the same
 *  link/create-a-Conflict entity picker a direct click on that (now
 *  filled, unlinked) corner would open, instead of leaving the GM to find
 *  and click the tiny corner dot as a separate step. */
function placeArmedEncounter(mapId, qn, rn, point, corner = null) {
  const hex = getHex(store.get(), mapId, qn, rn);
  // The corner nearest the click (direct request, 2026-12-27); a click with
  // no position (the keyboard) takes the next open corner.
  const near = corner !== null ? corner : point ? nearestHexCorner(mapId, qn, rn, point) : null;
  const vi = near !== null ? near : nextOpenThreatVertex(hex);
  if (vi === null) return toast("This hex's 6 corners are all full");
  const key = hexcrawlPlacingIcon.key;
  if (!hex.threats[vi]) store.update((d) => setHexThreat(d, mapId, qn, rn, vi, key));
  openCornerPicker(mapId, qn, rn, vi);
}

/** Which of a hex's 6 corner buttons is nearest a screen point, or null when
 *  none is drawn (or the click has no position). */
function nearestHexCorner(mapId, q, r, { x, y }) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || (x === 0 && y === 0)) return null;
  let best = null; let bestD = Infinity;
  for (const el of root.querySelectorAll('[data-hex-vertex]')) {
    const [m, vq, vr, i] = el.dataset.hexVertex.split('::');
    if (m !== mapId || Number(vq) !== q || Number(vr) !== r) continue;
    const b = el.getBoundingClientRect();
    const d = (b.left + b.width / 2 - x) ** 2 + (b.top + b.height / 2 - y) ** 2;
    if (d < bestD) { bestD = d; best = Number(i); }
  }
  return best;
}

/** The picker for one corner icon: a corner is an Encounter (direct
 *  request, 2026-12-25: "the center link of a hex... a location while the
 *  corners should link to encounters"). */
// What an armed Hexcrawl tool does to a clicked hex, the same on its centre
// and anywhere else on it. An armed tool stays armed across many hexes, so a
// GM can paint a whole biome without re-arming it; only Select or another
// map clears it. An armed Encounter opens the picker for the corner nearest
// the click (an empty one gets an Unknown icon first), except on the centre, where the click opens the centre's picker. Returns
// NOT_ARMED when nothing armed applies.
const NOT_ARMED = Symbol('not armed');
function applyArmedHexTool(mapId, q, r, { onCentre, point }) {
  const tool = hexcrawlPlacingIcon;
  if (!tool) return NOT_ARMED;
  const clearOr = (k) => (k === '__clear' ? '' : k);
  switch (tool.layer) {
    case 'geography': return store.update((d) => setHexGeography(d, mapId, q, r, tool.key));
    // F8's Turf, and a star chart's star or world, go on (or come off) the hex.
    case 'body': return store.update((d) => setHexBody(d, mapId, q, r, clearOr(tool.key)));
    case 'turf': return store.update((d) => setHexTurf(d, mapId, q, r, clearOr(tool.key)));
    case 'lake': return placeArmedLake(mapId, q, r);
    case 'road': return placeRoadPoint(mapId, { q, r });
    case 'threat':
      if (isHexPlaceKey(tool.key)) return placeArmedLocation(mapId, q, r, tool.key);
      return onCentre ? NOT_ARMED : placeArmedEncounter(mapId, q, r, point);
    default: return NOT_ARMED;
  }
}

/** Rolls a read rulebook table: {table, r}, or null when it is not read. */
function rollBookTable(bookId, tableId) {
  const table = findRulebookTable(store.getAppConfig().rulebookTables, bookId, tableId);
  return table ? { table, r: rollRulebookTable(table) } : null;
}

/** Draws the entity picker set in `entityPicker` and focuses its empty search box. */
function showEntityPicker() {
  renderEntityPickerOverlay();
  const inp = root.querySelector('[data-entity-picker-query]');
  if (inp) { inp.value = ''; inp.focus(); }
}

function openCornerPicker(mapId, q, r, vertexIndex) {
  entityPicker = { entityType: 'hexcrawl-vertex-conflict', mode: 'hexcrawl-vertex-conflict', scope: { mapId, q, r, vertexIndex }, query: '' };
  showEntityPicker();
}

/** A type armed from the Locations menu (Town, Ruins…) and a click on a
 *  hex: it becomes the hex's centre Location (direct request, 2026-12-25).
 *  The picker offers a new Location named for the type, or an existing one;
 *  nothing is put on the map until one is chosen, so cancelling leaves no
 *  icon behind. A hex that already has a Location opens it. */
function placeArmedLocation(mapId, q, r, kindKey) {
  const hex = getHex(store.get(), mapId, q, r);
  if (hex.locationEntityId && getEntity(store.get(), hex.locationEntityId)) {
    toast('This hex already has a Location');
    openDrawerTab('entity-detail');
    return store.update((d) => setActiveEntity(d, hex.locationEntityId));
  }
  entityPicker = { entityType: 'hexcrawl-location', mode: 'hexcrawl-location', scope: { mapId, q, r, kind: kindKey }, query: '' };
  showEntityPicker();
}

/** Direct follow-up request: "create a lake overlay icon that drops in
 *  over the existing terrain," LATER refined: "clicking the hex when the
 *  lake button is active should replace the current lake with a new
 *  shape and make sure any rivers remain connected." So this always
 *  PLACES (setHexLake's own present:true re-rolls a fresh offset/shape
 *  seed every time, whether or not one already existed here) rather than
 *  toggling off on a second click — removing a lake is the Hex Detail
 *  panel's own explicit "Remove Lake" button instead (data-hex-detail-
 *  lake-clear), same "map click only ever adds, Hex Detail is where you
 *  remove" split Encounters/corners already settled on this same request
 *  thread. A river segment connecting to 'lake' needs no action here to
 *  "remain connected" — it's resolved fresh at render time off whatever
 *  hex.lake currently holds, never a stored position of its own. */
function placeArmedLake(mapId, qn, rn) {
  return store.update((d) => setHexLake(d, mapId, qn, rn, true));
}

/** Direct follow-up request: "add a 'river' feature... by clicking one
 *  side/border of the hex and then another side/border and a randomly
 *  meandering river is drawn between [them]... This can continue to then
 *  make a river that spans hexes." Handles ONE data-hex-edge click while
 *  the River tool is armed. Every border is physically shared by TWO
 *  hexes, and (a direct bug report: "when clicking a river end point and
 *  then clicking another edge, no river is inserted") each edge button
 *  carries BOTH hexes' own interpretation of that same border as
 *  `candidates` — a fixed "pick one owner" rule turned out to be wrong,
 *  since it could split a single hex's 6 borders across different owning
 *  hexes independently, making two clicks the GM intended as "two edges
 *  of the SAME hex" resolve to two unrelated hexes instead. Resolving it
 *  HERE instead — by finding whichever hex is common to both clicks' own
 *  candidate pairs — is correct regardless of which of the two
 *  overlapping buttons the browser happened to hit for either click.
 *  - No pending start yet: EITHER candidate that currently has a lake
 *    resolves immediately (one click suffices — direct follow-up: "it
 *    will connect from the side/border to the lake... from all
 *    side/borders"); otherwise this border's own candidate pair becomes
 *    the pending start, ambiguous until the second click narrows it down.
 *  - A pending start exists: if any candidate hex is common to BOTH the
 *    start's own candidates and this click's, that common hex is the
 *    real target — completes the segment there, then AUTO-CONTINUES (the
 *    new pending start becomes THIS border's own 2-hex candidate pair,
 *    same shape as any other border, ready for a third click) unless the
 *    just-entered neighbor already has a lake, which completes the
 *    continuation immediately instead. No common hex (the GM clicked
 *    somewhere unrelated to the pending start): abandon it and treat this
 *    as a fresh first click instead. Clicking the exact same edge again
 *    cancels the pending start (a "changed my mind" gesture). */
function placeRiverEdgeClick(mapId, candidates) {
  const lakeCandidate = candidates.find((c) => getHex(store.get(), mapId, c.q, c.r).lake);
  const start = hexcrawlRiverStart;
  if (start) {
    for (const s of start.candidates) {
      const c = candidates.find((x) => x.q === s.q && x.r === s.r);
      if (!c) continue;
      if (c.edge === s.edge) { hexcrawlRiverStart = null; return renderDrawerBody(); }
      store.update((d) => addHexRiverSegment(d, mapId, s.q, s.r, s.edge, c.edge));
      const nb = edgeNeighbor(s.q, s.r, c.edge);
      const nbHex = getHex(store.get(), mapId, nb.q, nb.r);
      if (nbHex.lake) {
        store.update((d) => addHexRiverSegment(d, mapId, nb.q, nb.r, nb.edge, 'lake'));
        hexcrawlRiverStart = null;
      } else {
        hexcrawlRiverStart = { mapId, candidates: [{ q: s.q, r: s.r, edge: c.edge }, { q: nb.q, r: nb.r, edge: nb.edge }] };
      }
      return renderDrawerBody();
    }
    // No common hex with the pending start — abandon it, fall through to
    // treat this click as a fresh first click instead.
  }
  if (lakeCandidate) {
    store.update((d) => addHexRiverSegment(d, mapId, lakeCandidate.q, lakeCandidate.r, lakeCandidate.edge, 'lake'));
    hexcrawlRiverStart = null;
    return renderDrawerBody();
  }
  hexcrawlRiverStart = { mapId, candidates };
  return renderDrawerBody();
}

/** A border click while the Road tool is armed — see placeRoadPoint. */
function placeRoadEdgeClick(mapId, candidates) {
  return placeRoadPoint(mapId, { candidates });
}

/** A road always takes exactly two points (direct request, 2026-12-25:
 *  "Hexcrawl road creation between two points must be consistently
 *  created"). A point is a border ({candidates}) or a hex's centre ({q, r},
 *  a click anywhere else on the hex). The first click marks the start; the
 *  second lays the road through every hex on the line between them
 *  (addHexRoad) and the road carries on from there, so a third click
 *  extends it. Clicking the current point again stops. */
function placeRoadPoint(mapId, point) {
  const start = hexcrawlRoadStart && hexcrawlRoadStart.mapId === mapId ? hexcrawlRoadStart : null;
  if (!start) { hexcrawlRoadStart = { mapId, ...point }; return renderDrawerBody(); }
  const same = point.candidates && start.candidates
    ? point.candidates.some((c) => start.candidates.some((s) => s.q === c.q && s.r === c.r && s.edge === c.edge))
    : !point.candidates && !start.candidates && start.q === point.q && start.r === point.r;
  if (same) { hexcrawlRoadStart = null; return renderDrawerBody(); }
  store.update((d) => addHexRoad(d, mapId, start, point));
  hexcrawlRoadStart = { mapId, ...point };
  return renderDrawerBody();
}

/** A Tile's delete confirm: deleting the map's only entrance warns that
 *  there will be no other way in, and that a new one is asked for next. */
function dungeonTileRemoveText(mapId, x, y, plain) {
  return removingLeavesNoEntrance(getDungeonMap(store.get(), mapId), x, y)
    ? 'This is the map’s only entrance: once it’s deleted there is no other way in. Delete it anyway? You’ll then be asked to place a new entrance or make another Tile the entrance.'
    : plain;
}
/** Where "Place a new entrance" puts it: an open edge's empty neighbour,
 *  else any empty square beside a placed Tile. */
function dungeonEntranceCell(map) {
  if (!map) return null;
  const open = computeDungeonAppendCells(map, ALL_DUNGEON_CRAWL_ARCHETYPES)[0];
  if (open) return open;
  for (const k of Object.keys(map.tiles || {})) {
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx; const ny = y + dy;
      if (inDungeonBounds(nx, ny) && !(map.tiles || {})[`${nx},${ny}`]) return { x: nx, y: ny };
    }
  }
  return null;
}

/** Same cursor-anchored rescale math as zoomBattlemapCamera — clamped to
 *  [0.35, 3] rather than Battlemap's [0.5, 6]: at HEX_SIZE=44px (drawers/
 *  index.js), scale 1 shows roughly a 10-hex-wide view in a typical drawer
 *  body, and scale 0.35 shrinks that down to roughly 30 hexes wide,
 *  matching the requested 10x10-default/30x30-zoomed-out range. */
/** On a phone the map fills most of the screen and the hex's menu sits
 *  below it, out of sight: after a hex is picked, scroll the menu up into
 *  view if it isn't already (no-op on a wide screen where it shows). */
function revealHexDetailPanel() {
  const panel = root && root.querySelector('.hex-detail-panel');
  if (!panel || typeof panel.getBoundingClientRect !== 'function') return;
  const r = panel.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 0;
  if (vh && r.top > vh - 80) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function zoomHexcrawlCamera(screenX, screenY, factor) {
  const wx = (screenX - hexcrawlCamera.x) / hexcrawlCamera.scale;
  const wy = (screenY - hexcrawlCamera.y) / hexcrawlCamera.scale;
  const scale = Math.min(3, Math.max(0.35, hexcrawlCamera.scale * factor));
  hexcrawlCamera = { scale, x: screenX - wx * scale, y: screenY - wy * scale };
  updateHexcrawlWorldTransform();
}

/** Inverts the hexcrawl camera transform — a click/viewport-relative
 *  clientX/Y into real world-plane pixels (NOT a 0-1 fraction, unlike
 *  Battlemap's screenToWorldFraction, since this world has no fixed
 *  box) — the one conversion point click-to-select and the range-check
 *  below both route through. */
/** The hexes whose centres are in view on the hex map next to `fromEl`
 *  (or the one the GM can see). */
function hexCellsInView(fromEl) {
  const viewport = (fromEl && fromEl.closest('.mc-drawer, .workspace-card, aside')?.querySelector('.hexcrawl-viewport')) || visibleHexcrawlViewport();
  if (!viewport) return [];
  const rect = viewport.getBoundingClientRect();
  if (!rect.width || !rect.height || !Number.isFinite(hexcrawlCamera.scale) || hexcrawlCamera.scale <= 0) return [];
  const a = screenToHexcrawlWorldPixel(rect, rect.left, rect.top);
  const b = screenToHexcrawlWorldPixel(rect, rect.right, rect.bottom);
  const corners = [[a.x, a.y], [b.x, a.y], [a.x, b.y], [b.x, b.y]].map(([x, y]) => pixelToAxial(x, y, HEX_SIZE));
  const qs = corners.map((c) => c.q); const rs = corners.map((c) => c.r);
  const pad = HEX_SIZE * 0.6;
  const cells = [];
  for (let q = Math.min(...qs) - 1; q <= Math.max(...qs) + 1; q++) {
    for (let r = Math.min(...rs) - 1; r <= Math.max(...rs) + 1; r++) {
      const p = axialToPixel(q, r, HEX_SIZE);
      if (p.x >= a.x + pad && p.x <= b.x - pad && p.y >= a.y + pad && p.y <= b.y - pad) cells.push({ q, r });
      if (cells.length > 4000) return cells;
    }
  }
  return cells;
}

function screenToHexcrawlWorldPixel(rect, clientX, clientY) {
  const sx = clientX - rect.left; const sy = clientY - rect.top;
  return { x: (sx - hexcrawlCamera.x) / hexcrawlCamera.scale, y: (sy - hexcrawlCamera.y) / hexcrawlCamera.scale };
}

let hexcrawlRangeCheckTimer = null;
/** Debounced (wheel fires many times per gesture; mouseup fires once) —
 *  called after a pan/zoom gesture settles. */
function scheduleHexcrawlRangeCheck() {
  clearTimeout(hexcrawlRangeCheckTimer);
  hexcrawlRangeCheckTimer = setTimeout(ensureHexcrawlRangeCoversViewport, 200);
}

/** If the camera has panned/zoomed such that the viewport now shows hexes
 *  outside the currently-rendered window (hexcrawlRange), widen that
 *  window (padded, and only ever grows — never shrinks, so a hex a GM
 *  already painted never disappears mid-session) and re-render. This is
 *  what makes the hex space reachable-by-scrolling genuinely unbounded
 *  without ever rendering more hexes than are actually near the viewport
 *  at any one time.
 *
 *  Direct bug report ("Hexcrawl does not render on mobile at all"),
 *  investigated at length: this function is invoked from
 *  scheduleHexcrawlRangeCheck's own setTimeout, OUTSIDE renderDrawerBody/
 *  renderActiveDrawerHtml's own try/catch (which only ever wraps a
 *  SYNCHRONOUS call reached directly from a click/render pass) — any
 *  throw in THIS function's own math, before it ever reaches
 *  renderDrawerBody() at the end, is silently swallowed by the browser's
 *  own unhandled-timeout-error handling with no visible trace at all,
 *  not even the usual "This panel failed to render" fallback. Hardened
 *  with its own try/catch (consistent with every other render-error
 *  guard in this app) plus explicit Number.isFinite checks on every
 *  computed bound — a corrupted camera (hexcrawlCamera.scale reaching 0
 *  would turn screenToHexcrawlWorldPixel's own division into Infinity/
 *  NaN, however that state was reached) can never silently produce a
 *  non-finite or absurdly large range and get stored into hexcrawlRange,
 *  which widening-only growth would otherwise make permanent for the
 *  rest of the session. */
function ensureHexcrawlRangeCoversViewport() {
  if (hexcrawlPan || hexcrawlPinch) return; // runs again when the drag ends
  try {
    const viewport = visibleHexcrawlViewport();
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (!Number.isFinite(hexcrawlCamera.scale) || hexcrawlCamera.scale <= 0) return;
    const corners = [
      screenToHexcrawlWorldPixel(rect, rect.left, rect.top),
      screenToHexcrawlWorldPixel(rect, rect.right, rect.top),
      screenToHexcrawlWorldPixel(rect, rect.left, rect.bottom),
      screenToHexcrawlWorldPixel(rect, rect.right, rect.bottom),
    ].map((p) => pixelToAxial(p.x, p.y, HEX_SIZE));
    const PAD = 3;
    const qMin = Math.min(...corners.map((c) => c.q)) - PAD;
    const qMax = Math.max(...corners.map((c) => c.q)) + PAD;
    const rMin = Math.min(...corners.map((c) => c.r)) - PAD;
    const rMax = Math.max(...corners.map((c) => c.r)) + PAD;
    if (![qMin, qMax, rMin, rMax].every(Number.isFinite)) return;
    if (qMin >= hexcrawlRange.qMin && qMax <= hexcrawlRange.qMax && rMin >= hexcrawlRange.rMin && rMax <= hexcrawlRange.rMax) return;
    // A single bad reading should never balloon the (ever-growing, never-
    // shrinking) rendered window past what any real zoom level could
    // actually need — caps runaway growth at a generous but finite size.
    const MAX_SPAN = 200;
    hexcrawlRange = {
      qMin: Math.max(Math.min(qMin, hexcrawlRange.qMin), hexcrawlRange.qMax - MAX_SPAN),
      qMax: Math.min(Math.max(qMax, hexcrawlRange.qMax), hexcrawlRange.qMin + MAX_SPAN),
      rMin: Math.max(Math.min(rMin, hexcrawlRange.rMin), hexcrawlRange.rMax - MAX_SPAN),
      rMax: Math.min(Math.max(rMax, hexcrawlRange.rMax), hexcrawlRange.rMin + MAX_SPAN),
    };
    renderDrawerBody();
  } catch (err) {
    console.error('Hexcrawl range check failed:', err);
  }
}


/** The Guide-tree reparent mutator both the mouse (onDrop) and touch
 *  (onTouchEnd) paths call — moveGuideDoc itself already no-ops on a
 *  same-node or cycle-creating drop, so this doesn't need to duplicate
 *  that guard, just resolve the "__root__" drop-zone sentinel to null. */
function completeGuideNodeDrop(target, guideNodeId) {
  const dropId = target.dataset.dropGuideNode;
  // Held over this entry for GUIDE_NEST_MS: put it inside (the old reparent).
  // Otherwise (2026-11-08 default): just above it, at its level.
  const nest = guideHover.id === dropId && Date.now() - guideHover.since >= GUIDE_NEST_MS;
  clearGuideHover();
  if (dropId === '__root__') store.update((d) => moveGuideDoc(d, guideNodeId, null));
  else if (nest) store.update((d) => moveGuideDoc(d, guideNodeId, dropId));
  else store.update((d) => moveGuideDocBefore(d, guideNodeId, dropId));
}

/** Tracks the Guide entry under a drag (mouse or touch). A new entry starts
 *  the clock; at GUIDE_NEST_MS its highlight turns from "above" to "inside"
 *  (a timer, so a finger held perfectly still still sees the change). */
function noteGuideHover(target) {
  const id = target && target.dataset.dropGuideNode;
  if (!id || id === guideHover.id) return;
  clearGuideHover();
  guideHover = { id, since: Date.now(), el: target, timer: null };
  target.classList.add('drop-before');
  if (id !== '__root__') {
    guideHover.timer = setTimeout(() => {
      if (guideHover.el) { guideHover.el.classList.remove('drop-before'); guideHover.el.classList.add('drop-nest'); }
    }, GUIDE_NEST_MS);
  }
}
function clearGuideHover() {
  clearTimeout(guideHover.timer);
  if (guideHover.el) guideHover.el.classList.remove('drop-before', 'drop-nest');
  guideHover = { id: null, since: 0, timer: null, el: null };
}

// Shared by the mouse path (onDrop, native HTML5 DnD) and the touch path
// (onTouchEnd, below) — exactly one place decides what a drop actually
// does, so the two input methods can never quietly diverge. clientX/Y (where
// available — onTouchEnd doesn't have a live touch point) place the
// inserted mention at the exact text position under the drop, the same way
// a native text drop would; falling back to "end of field" otherwise.
function completeDrop(target, { entityId, documentId }, clientX, clientY) {
  const dropEnt = target.closest('[data-drop-entity]');
  if (dropEnt && entityId) {
    const targetId = dropEnt.dataset.dropEntity;
    if (targetId && targetId !== entityId) { store.update((d) => addRelationship(d, entityId, targetId, 'linked')); toast('Linked'); }
    return;
  }
  const dropText = target.closest(MENTION_FIELD_SELECTOR);
  if (!dropText) return;
  const range = (clientX != null && caretRangeAtPoint(clientX, clientY)) || (() => {
    const r = document.createRange();
    r.selectNodeContents(dropText);
    r.collapse(false);
    return r;
  })();

  if (documentId) {
    // documentId is a tab key ("lib:<id>" or "ref:<manifest file path>" —
    // same shape data-doc-open already uses), not a bare library id: a
    // Reference Library entry has no entry in campaign.documents.library
    // at all, so looking it up with getDocument() always missed, and the
    // drag fell through to the browser's native link-drag of the row's
    // href="#" instead of this custom handler — that's what showed up as
    // a raw "file:///.../index.html#" string when dropped.
    const resolved = resolveDocumentTab(store.get(), documentId);
    if (resolved) {
      const title = resolved.title || 'Untitled document';
      // Inserted pageless immediately, then the inline prompt below offers
      // a page — asked every drop, not just when one seems relevant, same
      // as before; leaving it blank/cancelling still leaves a plain
      // (pageless) mention, just reordered (insert now, refine after)
      // instead of blocking the drop on a window.prompt() beforehand.
      const span = insertMentionNode(range, { kind: 'doc', tabKey: documentId, name: title });
      dropText.focus();
      commitMentionField(dropText);
      toast(`Referenced ${title}`);
      openInlinePrompt('mention-page', {
        label: `Page in "${title}"? (optional)`, placeholder: 'e.g. 12',
        meta: { mentionEl: span }, anchorRect: span.getBoundingClientRect(),
      });
      return;
    }
  }
  if (entityId) {
    const ent = getEntity(store.get(), entityId);
    if (ent) {
      const name = ent.name || 'Unnamed';
      insertMentionNode(range, { kind: 'entity', entityId, name });
      dropText.focus();
      commitMentionField(dropText);
      toast(`Mentioned ${name}`);
    }
  }
}

// ---- fingers on the hex map: pointer events -------------------------------
// One finger pans, two pinch-zoom about their midpoint. A mouse is left to
// onMouseDown. Taps still reach the hex (capture starts only once a drag does).
function hexPinchDistance() {
  const [a, b] = [...hexcrawlFingers.values()];
  return Math.hypot(b.x - a.x, b.y - a.y) || 1;
}

function startHexPanFrom(finger) {
  hexcrawlPinch = null;
  hexcrawlPan = { startClientX: finger.x, startClientY: finger.y, startX: hexcrawlCamera.x, startY: hexcrawlCamera.y };
}

// The zoomed dungeon tile (direct request, 2026-12-06): when the picture is
// bigger than its frame, drag it with a mouse or a finger to move it. Moves
// the frame's scroll position; a drag swallows the click that follows it, so
// it never also places a dressing icon.
let dcTilePan = null;
let dcTileSuppressClick = false;
function onDcTilePointerDown(ev, frame) {
  if (ev.button > 0) return;
  if (frame.scrollWidth <= frame.clientWidth + 1 && frame.scrollHeight <= frame.clientHeight + 1) return; // it all fits
  if (ev.target.closest('button')) return; // a dressing icon
  dcTilePan = { id: ev.pointerId, frame, x: ev.clientX, y: ev.clientY, left: frame.scrollLeft, top: frame.scrollTop, moved: false };
}
function onDcTilePointerMove(ev) {
  if (!dcTilePan || ev.pointerId !== dcTilePan.id) return false;
  const dx = ev.clientX - dcTilePan.x; const dy = ev.clientY - dcTilePan.y;
  if (!dcTilePan.moved) {
    if (Math.hypot(dx, dy) < 4) return true; // still a click
    dcTilePan.moved = true;
    dcTilePan.frame.classList.add('is-dragging');
    try { dcTilePan.frame.setPointerCapture(ev.pointerId); } catch { /* pointer already gone */ }
  }
  dcTilePan.frame.scrollLeft = dcTilePan.left - dx;
  dcTilePan.frame.scrollTop = dcTilePan.top - dy;
  return true;
}
function onDcTilePointerUp(ev) {
  if (!dcTilePan || ev.pointerId !== dcTilePan.id) return false;
  if (dcTilePan.moved) {
    dcTilePan.frame.classList.remove('is-dragging');
    dcTileSuppressClick = true; setTimeout(() => { dcTileSuppressClick = false; }, 400);
  }
  dcTilePan = null;
  return true;
}

function onHexPointerDown(ev) {
  const dcFrame = ev.target.closest && ev.target.closest('.dc-detail-viewport-fit');
  if (dcFrame) return onDcTilePointerDown(ev, dcFrame);
  if (ev.pointerType === 'mouse') return;
  const viewport = ev.target.closest && ev.target.closest('.hexcrawl-viewport');
  if (!viewport) return;
  clearTimeout(hexcrawlRangeCheckTimer); // a redraw under the finger would end the gesture
  hexcrawlFingers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, viewport });
  if (hexcrawlFingers.size >= 2) {
    hexcrawlPan = null;
    hexcrawlPinch = { dist: hexPinchDistance(), rect: viewport.getBoundingClientRect() };
    hexcrawlPanMoved = true; // a pinch is never also a tap
    for (const id of hexcrawlFingers.keys()) { try { viewport.setPointerCapture(id); } catch { /* finger already gone */ } }
  } else {
    startHexPanFrom(hexcrawlFingers.get(ev.pointerId));
    hexcrawlPanMoved = false;
  }
}

function onHexPointerMove(ev) {
  if (onDcTilePointerMove(ev)) return;
  const finger = hexcrawlFingers.get(ev.pointerId);
  if (!finger) return;
  finger.x = ev.clientX; finger.y = ev.clientY;
  if (hexcrawlPinch && hexcrawlFingers.size >= 2) {
    const [a, b] = [...hexcrawlFingers.values()];
    const dist = hexPinchDistance();
    const rect = hexcrawlPinch.rect;
    zoomHexcrawlCamera((a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top, dist / hexcrawlPinch.dist);
    hexcrawlPinch.dist = dist;
    return;
  }
  if (!hexcrawlPan) return;
  const dx = ev.clientX - hexcrawlPan.startClientX; const dy = ev.clientY - hexcrawlPan.startClientY;
  if (!hexcrawlPanMoved) {
    if (Math.hypot(dx, dy) < TOUCH_DRAG_THRESHOLD) return; // still a tap
    hexcrawlPanMoved = true;
    try { finger.viewport.setPointerCapture(ev.pointerId); } catch { /* finger already gone */ }
  }
  hexcrawlCamera = { ...hexcrawlCamera, x: hexcrawlPan.startX + dx, y: hexcrawlPan.startY + dy };
  updateHexcrawlWorldTransform();
}

function onHexPointerUp(ev) {
  if (onDcTilePointerUp(ev)) return;
  if (!hexcrawlFingers.delete(ev.pointerId)) return;
  if (hexcrawlFingers.size) { startHexPanFrom([...hexcrawlFingers.values()][0]); return; } // one finger of a pinch lifted
  // A drag swallows the tap that follows it (onClick checks this).
  if (hexcrawlPanMoved) { hexcrawlSuppressNextClick = true; setTimeout(() => { hexcrawlSuppressNextClick = false; }, 400); }
  hexcrawlPinch = null; hexcrawlPan = null;
  scheduleHexcrawlRangeCheck();
}

// ---- touch equivalent of the drag-and-drop above --------------------------
// HTML5 drag-and-drop's dragstart/dragover/drop events never fire for touch
// gestures on real mobile browsers (a well-known gap, not a bug in the code
// above) — so linking entities or mentioning one in a note has had no
// touch path at all until now. This recognizes the same gesture (press a
// data-drag-entity/data-drag-document handle, move, release over a
// data-drop-entity/text-field target) and feeds the exact same
// completeDrop() the mouse path uses, rather than a second interaction
// model with its own chance to drift out of sync.
const TOUCH_DRAG_THRESHOLD = 10; // px of finger movement before a touch counts as a drag, not a tap/scroll
// docs/adr/0032: how long a drag has to hover over a different tab (or the
// header) before it switches to it / reveals Mission Control — long enough
// that passing over a tab en route elsewhere doesn't trigger it, short
// enough to feel responsive once the GM actually parks there.
const TOUCH_HOVER_DWELL_MS = 500;
let touchDrag = null;

function onTouchStart(ev) {
  const t = ev.target;
  const hexTouchViewport = t.closest && t.closest('.hexcrawl-viewport');
  if (hexTouchViewport) return; // the hex map uses pointer events (onHexPointerDown)
  // Direct follow-up request: "double clicking (or long press on mobile)
  // should reactivate the placement option" — independent of the drag
  // system below (a long press here is never a drag), so it's checked
  // first and never returns, letting the existing drag-source checks run
  // normally afterward (none of them match a Dungeon Crawl cell anyway).
  const dcLongPressSrc = t.closest('[data-dungeoncrawl-cell]');
  if (dcLongPressSrc && !dungeonCrawlPending && !dungeonCrawlMergeMode) {
    const key = dcLongPressSrc.dataset.dungeoncrawlCell;
    const touch0 = ev.touches[0];
    dungeonCrawlLongPressTarget = key;
    dungeonCrawlLongPressStart = { x: touch0.clientX, y: touch0.clientY };
    clearTimeout(dungeonCrawlLongPressTimer);
    dungeonCrawlLongPressTimer = setTimeout(() => {
      dungeonCrawlLongPressTimer = null;
      if (dungeonCrawlLongPressTarget !== key) return;
      dungeonCrawlLongPressTarget = null;
      const [mapId, x, y] = key.split(',');
      const tile = getDungeonTile(store.get(), mapId, Number(x), Number(y));
      if (tile && tile.room) return; // a merged Room has no single rotation to reactivate
      if (tile) {
        dungeonCrawlPending = { mapId, x: Number(x), y: Number(y), archetypeKey: tile.archetypeKey, rotation: tile.rotation };
      } else {
        // Direct follow-up request: "allow an unused cell in dungeon crawl
        // to be selected from a double click or long press on mobile to
        // add another tile where an entrance is not automatically
        // apparent..." — long-pressing a genuinely empty cell starts a
        // fresh Tile placement there, same as the "+" append handle.
        dungeonCrawlPending = newDungeonPending(mapId, x, y);
      }
      dungeonCrawlSelected = null;
      renderDrawerBody();
    }, 500);
  }
  // An Entities row that isn't armed: a resting finger arms it and goes
  // straight into the drag; moving first is a scroll and cancels this.
  const castRowTouch = t.closest('[data-entity-list-row]');
  if (castRowTouch && castRowTouch.dataset.entityListRow !== entityLinkArmedId) {
    const touch0 = ev.touches[0];
    const id = castRowTouch.dataset.entityListRow;
    clearTimeout(castLongPress && castLongPress.timer);
    castLongPress = {
      id, x: touch0.clientX, y: touch0.clientY,
      timer: setTimeout(() => {
        const press = castLongPress;
        castLongPress = null;
        if (!press || press.id !== id) return;
        armEntityLink(id);
        suppressCastClickUntil = Date.now() + 60000; // until the finger lifts (onTouchEnd narrows it)
        touchDrag = {
          guideNodeId: null, actorRef: null, combatTrackerEntryId: null, entityId: id, documentId: null,
          startX: press.x, startY: press.y, engaged: false, lastTarget: null, ghostEl: null, hoverKey: null, hoverTimer: null,
        };
        if (typeof navigator !== 'undefined' && navigator.vibrate) { try { navigator.vibrate(15); } catch { /* not supported */ } }
      }, CAST_LONG_PRESS_MS),
    };
    return;
  }
  // A Timeline handle (a scene's, or an act-mode entry's): its CSS
  // touch-action: none keeps the finger from scrolling the list instead.
  const sceneSrc = t.closest('[data-drag-scene], [data-drag-tl]');
  if (sceneSrc) {
    const touch = ev.touches[0];
    touchDrag = {
      taleSceneId: sceneSrc.dataset.dragScene || null, timelineRef: sceneSrc.dataset.dragTl || null,
      guideNodeId: null, actorRef: null, combatTrackerEntryId: null, entityId: null, documentId: null,
      startX: touch.clientX, startY: touch.clientY, engaged: false, lastTarget: null, ghostEl: null, hoverKey: null, hoverTimer: null,
    };
    return;
  }
  const guideSrc = t.closest('[data-drag-guide-node]');
  const actorSrc = !guideSrc && t.closest('[data-drag-actor]');
  // Combat Initiative Tracker's own row-reorder handle (direct follow-up
  // report: "the reorder handle does not work on mobile") — checked before
  // the generic entitySrc/docSrc sources, same priority the handle's own
  // narrower [data-drag-combat-tracker-entry] attribute gets over the wider
  // [data-drag-entity]/[data-drag-document] in onDragStart above.
  const combatTrackerEntrySrc = !guideSrc && !actorSrc && t.closest('[data-drag-combat-tracker-entry]');
  const entitySrc = !guideSrc && !actorSrc && !combatTrackerEntrySrc && t.closest('[data-drag-entity]');
  const docSrc = !guideSrc && !actorSrc && !combatTrackerEntrySrc && !entitySrc && t.closest('[data-drag-document]');
  if (!guideSrc && !actorSrc && !combatTrackerEntrySrc && !entitySrc && !docSrc) return;
  const touch = ev.touches[0];
  touchDrag = {
    guideNodeId: guideSrc ? guideSrc.dataset.dragGuideNode : null,
    actorRef: actorSrc ? actorSrc.dataset.dragActor : null,
    combatTrackerEntryId: combatTrackerEntrySrc ? combatTrackerEntrySrc.dataset.dragCombatTrackerEntry : null,
    entityId: entitySrc ? entitySrc.dataset.dragEntity : null,
    documentId: docSrc ? docSrc.dataset.dragDocument : null,
    startX: touch.clientX, startY: touch.clientY,
    engaged: false, lastTarget: null, ghostEl: null,
    hoverKey: null, hoverTimer: null,
  };
}

// While a touch drag is active, hovering over a different drawer tab (or
// the header) for TOUCH_HOVER_DWELL_MS switches to it / collapses the
// drawer to reveal Mission Control — WITHOUT ending the drag, so a field
// that was hidden when the drag started can still be the eventual drop
// target (docs/adr/0032's "drag a Cast entity onto another tab" ask). The
// dwell timer resets the instant the touch point leaves whatever zone it
// was over; render()'s targeted innerHTML replacements never touch
// document.body, so the drag's own ghost element (a document.body child,
// not inside `root`) survives a mid-drag re-render untouched.
function updateTouchDragHover(under) {
  const hoverTab = under && under.closest('.drawer-tab');
  const hoverHeader = under && under.closest('.mc-header');
  const hoverKey = hoverTab ? 'tab:' + hoverTab.dataset.drawerTab : hoverHeader ? 'header' : null;
  if (hoverKey === touchDrag.hoverKey) return;
  touchDrag.hoverKey = hoverKey;
  clearTimeout(touchDrag.hoverTimer);
  if (hoverHeader) {
    if (!drawerCollapsed) touchDrag.hoverTimer = setTimeout(() => { drawerCollapsed = true; render(); }, TOUCH_HOVER_DWELL_MS);
  } else if (hoverTab) {
    const targetId = hoverTab.dataset.drawerTab;
    if (targetId !== activeDrawer || drawerCollapsed) {
      touchDrag.hoverTimer = setTimeout(() => {
        activeDrawer = targetId; drawerCollapsed = false;
        if (isEntityTab(targetId)) store.update((d) => setActiveEntity(d, targetId.slice(ENTITY_TAB_PREFIX.length)), { system: true });
        else render();
      }, TOUCH_HOVER_DWELL_MS);
    }
  }
}

function onTouchMove(ev) {
  if (ev.target.closest && ev.target.closest('.hexcrawl-viewport')) return; // pointer events move the hex map
  if (dungeonCrawlLongPressTimer && ev.touches[0] && dungeonCrawlLongPressStart) {
    const touch = ev.touches[0];
    if (Math.hypot(touch.clientX - dungeonCrawlLongPressStart.x, touch.clientY - dungeonCrawlLongPressStart.y) >= TOUCH_DRAG_THRESHOLD) {
      clearTimeout(dungeonCrawlLongPressTimer);
      dungeonCrawlLongPressTimer = null; dungeonCrawlLongPressTarget = null; dungeonCrawlLongPressStart = null;
    }
  }
  if (castLongPress && ev.touches[0] && Math.hypot(ev.touches[0].clientX - castLongPress.x, ev.touches[0].clientY - castLongPress.y) >= TOUCH_DRAG_THRESHOLD) {
    clearTimeout(castLongPress.timer); castLongPress = null; // a scroll, not a press
  }
  if (!touchDrag) return;
  const touch = ev.touches[0];
  const dx = touch.clientX - touchDrag.startX, dy = touch.clientY - touchDrag.startY;
  if (!touchDrag.engaged) {
    if (Math.hypot(dx, dy) < TOUCH_DRAG_THRESHOLD) return; // could still be a tap or a page scroll
    touchDrag.engaged = true;
    touchDrag.ghostEl = makeTouchDragGhost(touchDrag);
  }
  ev.preventDefault(); // only once actually dragging — a plain tap/scroll is never blocked
  if (touchDrag.ghostEl) { touchDrag.ghostEl.style.left = touch.clientX + 'px'; touchDrag.ghostEl.style.top = touch.clientY + 'px'; }
  const under = document.elementFromPoint(touch.clientX, touch.clientY);
  updateTouchDragHover(under);
  // Combat Initiative Tracker (direct follow-up request: "the drag feature
  // ... does not work for mobile phones") — an actor or entity drag also
  // accepts the dice-roller icon/panel as a valid touch-drop target, same
  // as the mouse path's own onDragOver; a document drag never does (the
  // tracker only ever holds entities).
  const dropSelector = touchDrag.taleSceneId
    ? '[data-drop-scene], [data-drop-stage]'
    : touchDrag.timelineRef
      ? '[data-drop-tl]'
    : touchDrag.guideNodeId
    ? '[data-drop-guide-node]'
    : touchDrag.combatTrackerEntryId
      ? '[data-drop-combat-tracker-entry]'
      : touchDrag.actorRef
        ? '[data-drop-actor-group], [data-dice-roller-toggle], [data-drop-combat-tracker]'
        : touchDrag.entityId
          ? `${DROP_TARGET_SELECTOR}, [data-dice-roller-toggle], [data-drop-combat-tracker]`
          : DROP_TARGET_SELECTOR;
  const dropTarget = under && under.closest(dropSelector);
  if (dropTarget !== touchDrag.lastTarget) {
    if (touchDrag.lastTarget) touchDrag.lastTarget.classList.remove('drop-hover');
    if (dropTarget) dropTarget.classList.add('drop-hover');
    touchDrag.lastTarget = dropTarget || null;
    if (touchDrag.guideNodeId) { if (dropTarget) noteGuideHover(dropTarget); else clearGuideHover(); }
  }
  touchDrag.lastX = touch.clientX;
  touchDrag.lastY = touch.clientY;
}

function onTouchEnd(ev) {
  if (ev && ev.target && ev.target.closest && ev.target.closest('.hexcrawl-viewport')) return; // pointer events end a hex map gesture
  if (dungeonCrawlLongPressTimer) { clearTimeout(dungeonCrawlLongPressTimer); dungeonCrawlLongPressTimer = null; dungeonCrawlLongPressTarget = null; dungeonCrawlLongPressStart = null; }
  if (castLongPress) { clearTimeout(castLongPress.timer); castLongPress = null; }
  // The click a finished long-press leaves behind must not open the row.
  if (suppressCastClickUntil > Date.now()) suppressCastClickUntil = Date.now() + 500;
  if (!touchDrag) return;
  const drag = touchDrag;
  touchDrag = null;
  clearTimeout(drag.hoverTimer);
  if (drag.ghostEl) drag.ghostEl.remove();
  if (drag.lastTarget) drag.lastTarget.classList.remove('drop-hover');
  // An armed row's drag is one-shot, like the mouse path's.
  if (drag.engaged && drag.entityId && drag.entityId === entityLinkArmedId) {
    disarmEntityLink();
    if (!drag.lastTarget) renderDrawerBody();
  }
  if (!drag.engaged || !drag.lastTarget) return; // a tap, or released off any valid target
  if (drag.taleSceneId) { completeTaleSceneDrop(drag.lastTarget, drag.taleSceneId); return; }
  if (drag.timelineRef) { completeTimelineDrop(drag.lastTarget, drag.timelineRef); return; }
  if (drag.guideNodeId) { completeGuideNodeDrop(drag.lastTarget, drag.guideNodeId); return; }
  // Combat Initiative Tracker's own row reorder (direct follow-up report:
  // "the reorder handle does not work on mobile") — checked first, same
  // priority the mouse path's own onDrop gives COMBAT_TRACKER_ENTRY_DRAG_TYPE
  // over its "add an entity" drop.
  if (drag.combatTrackerEntryId) {
    const reorderTarget = drag.lastTarget.closest('[data-drop-combat-tracker-entry]');
    if (reorderTarget) completeCombatTrackerReorder(reorderTarget.dataset.dropCombatTrackerEntry, drag.combatTrackerEntryId);
    return;
  }
  // Combat Initiative Tracker — checked before the WHO actor-group/generic
  // entity-drop completion below, same priority the mouse path's own
  // onDrop already gives it, since drag.lastTarget here carries neither
  // data-drop-actor-group nor data-drop-entity for it to fall through to.
  if (drag.lastTarget.closest('[data-dice-roller-toggle], [data-drop-combat-tracker]')) {
    completeCombatTrackerAdd(drag.actorRef, drag.entityId);
    return;
  }
  if (drag.actorRef) { completeActorDrop(drag.lastTarget.dataset.dropActorGroup, drag.actorRef); return; }
  completeDrop(drag.lastTarget, drag, drag.lastX, drag.lastY);
}

function makeTouchDragGhost(drag) {
  const tlRow = (drag.taleSceneId || drag.timelineRef) && document.querySelector(drag.taleSceneId ? `[data-drag-scene="${CSS.escape(drag.taleSceneId)}"]` : `[data-drag-tl="${CSS.escape(drag.timelineRef)}"]`);
  const tlInput = tlRow && tlRow.parentElement && tlRow.parentElement.querySelector('input');
  const label = drag.taleSceneId || drag.timelineRef ? ((tlInput && tlInput.value) || 'Scene')
    : drag.guideNodeId
    ? (((store.get().guide && store.get().guide.docs) || []).find((d) => d.id === drag.guideNodeId) || {}).title
    : drag.combatTrackerEntryId
      ? (() => {
          const doc = store.get();
          const entry = listCombatTrackerEntries(doc).find((en) => en.id === drag.combatTrackerEntryId);
          return entry ? (getEntity(doc, entry.entityId) || {}).name : null;
        })()
    : drag.actorRef ? (getEntity(store.get(), drag.actorRef.split('::')[1]) || {}).name
    : drag.entityId ? (getEntity(store.get(), drag.entityId) || {}).name : (resolveDocumentTab(store.get(), drag.documentId) || {}).title;
  const el = document.createElement('div');
  el.className = 'touch-drag-ghost';
  el.textContent = label || (drag.guideNodeId ? 'Document' : drag.combatTrackerEntryId ? 'Combatant' : drag.actorRef ? 'NPC' : drag.entityId ? 'Entity' : 'Document');
  document.body.appendChild(el);
  return el;
}

// ---- @-mention autocomplete -------------------------------------------
// Typing "@" and a few characters of a name in any mention-bearing field
// pops up a filtered list of matching entities/documents (mirrors the
// discoverability drag-and-drop already gives — this is the same outcome
// for someone who's just typing) — picking one replaces the in-progress
// "@partial" run with a finished @Name/@[Name] (or, for a document,
// @[Title#page] after asking which page, same one-off prompt the drag path
// uses) mention, in place.
const MENTION_TRIGGER = /@([A-Za-z0-9 _''-]*)$/;
const MENTION_MAX_SUGGESTIONS = 8;

function onFocusOut(ev) {
  if (mentionSuggest && ev.target === mentionSuggest.field) closeMentionSuggest();

  // The Journal compose box's unsent text is saved to the campaign
  // (campaign.journalDraft) on blur, so it survives a re-render AND a
  // closed window — mountShell's beforeunload/visibilitychange
  // flushFocusedField force-blur is what fires this on close. Saved
  // silently (no re-render): the box already shows this text, and a
  // re-render mid-click could swap out the ➜📖 submit button (or whatever
  // else was clicked) before its click lands.
  const journalInputField = ev.target.closest('[data-journal-input]');
  if (journalInputField) {
    const value = serializeMentionEditor(journalInputField);
    if (value !== (store.get().journalDraft || '')) store.update((d) => setJournalDraft(d, value), { silent: true });
  }

  // Contenteditable context fields (WHO/WHERE/WHAT/WHY/HOW) have no native
  // 'change' event — that only exists on <input>/<textarea>/<select> — so
  // this is their blur-commit instead, same trigger point onChange's
  // data-ctx branch uses for the (still-a-<select>) how.activity field.
  const ctxField = ev.target.closest('[data-ctx]');
  if (ctxField && ctxField.isContentEditable) {
    const [key, field] = ctxField.dataset.ctx.split('.');
    const value = serializeMentionEditor(ctxField);
    const current = ((store.get().context[key] || {})[field]) || '';
    if (value !== current) store.update((d) => editContextText(d, key, field, value));
  }

  // Scene Summary (direct follow-up request — now editable): the first
  // real edit is what sets sceneSummaryOverride, turning it from "still
  // live-tracking WHO/WHERE/Story-Options" into "the GM's own frozen
  // snapshot" — same blur-commit shape as ctxField above, just writing to
  // ephemeral state instead of the campaign document.
  const summaryField = ev.target.closest('[data-scene-summary-field]');
  if (summaryField && summaryField.isContentEditable) {
    const value = serializeMentionEditor(summaryField);
    if (value !== currentSceneSummary()) { sceneSummaryOverride = value; render(); }
  }

  // Guide autosaves on blur too now — no Save button (nothing else in the
  // app uses one; every other field commits on blur/change already, so
  // Guide having a separate explicit-save step was the odd one out).
  // data-guide-active names which doc this editor instance belongs to (the
  // one that was active when it rendered) — commits to THAT id, not
  // whatever's active by the time blur actually fires, in case a re-render
  // switched the active doc out from under a pending edit.
  const guideField = ev.target.closest('[data-guide-input]');
  if (guideField) {
    const id = guideField.dataset.guideActive;
    const value = serializeMentionEditor(guideField);
    const current = getActiveGuideDoc(store.get());
    if (id && (id !== current.id || value !== current.text)) store.update((d) => setGuideDocText(d, id, value));
  }

  // Every rich-text-converted entity field (Overview, Revealed/hidden,
  // Faction's Scenario seed/Agenda — ADR 0018 plus the "USER CHANGES"
  // follow-up batch) is a mention-editor div, not a <textarea>/<input> —
  // same reason as the ctxField branch above (no native 'change' event on
  // a contenteditable). One generic branch keyed off dataset.entityField
  // covers all of them; every OTHER data-entity-field (name, type, hq,
  // leadership, fear, need, secret, ...) is still a plain input and stays
  // on onChange's t.value path (see onChange's data-entity-field branch).
  const richEntityField = ev.target.closest('[data-entity-field]');
  if (richEntityField && richEntityField.isContentEditable) {
    const field = richEntityField.dataset.entityField;
    const active = store.get().entities.activeId;
    const value = serializeMentionEditor(richEntityField);
    const current = getEntity(store.get(), active);
    if (current && value !== (current[field] || '')) store.update((d) => updateEntity(d, active, { [field]: value }));
  }

  // WHERE's "Location Story" field (locationStoryBlock, workspace/index.js,
  // docs/adr/0038) — a rich mention-editor field like richEntityField
  // above, but bound to whichever Location(s) are currently @mentioned in
  // WHERE's own Focus, NOT necessarily the Cast-active entity, so it
  // reads the target id straight off its own dataset instead of
  // entities.activeId.
  const locationStoryField = ev.target.closest('[data-location-story]');
  if (locationStoryField) {
    const id = locationStoryField.dataset.locationStory;
    const value = serializeMentionEditor(locationStoryField);
    const current = getEntity(store.get(), id);
    if (current && value !== (current.locationStory || '')) store.update((d) => updateEntity(d, id, { locationStory: value }));
  }

  // Editing an existing journal entry (the ✎ icon) — auto-saves on blur,
  // same as every other field here; "✓ Done" (data-journal-edit-toggle)
  // just closes edit mode afterward, it's not a separate save step.
  const journalEditField = ev.target.closest('[data-journal-edit]');
  if (journalEditField) {
    const id = journalEditField.dataset.journalEdit;
    const value = serializeMentionEditor(journalEditField);
    const current = (store.get().journal || []).find((j) => j.id === id);
    if (current && value !== current.text) store.update((d) => editNote(d, id, value));
  }

  // Colony's textarea-type fields (data/colonyFields.js) — same reasoning,
  // converted from <textarea> to a mention-editor div; the number/text
  // <input>-type Colony fields are untouched and still commit via
  // onChange's [data-colony-field] branch.
  const colonyRichField = ev.target.closest('[data-colony-field]');
  if (colonyRichField && colonyRichField.isContentEditable) {
    const key = colonyRichField.dataset.colonyField;
    const value = serializeMentionEditor(colonyRichField);
    const current = getColonyFields(store.get())[key];
    if (value !== (current || '')) store.update((d) => setColonyField(d, key, value));
  }

  // Party's Shared Gear — same blur-commit shape as Colony's rich fields
  // just above.
  const partySharedGearField = ev.target.closest('[data-party-field="sharedGear"]');
  if (partySharedGearField && partySharedGearField.isContentEditable) {
    const value = serializeMentionEditor(partySharedGearField);
    const current = (store.get().party || {}).sharedGear;
    if (value !== (current || '')) store.update((d) => setPartySharedGear(d, value));
  }

  // A Document library note's content box — converted from <textarea> to
  // a mention-editor div; committed the same way its "Save" button always
  // has (data-doc-save, ui onClick), just reading serializeMentionEditor
  // instead of .value now — no separate blur-autosave path for this one,
  // since the explicit Save button is this field's established pattern
  // (unlike every other field here, which never had one).

  // A committed Faction Event's read-aloud paragraph (docs/adr/0032) —
  // same blur-commit shape as every rich field above, once "🎭 Expand to
  // Read-Aloud" has generated the field at least once (setEventReadAloud).
  const readAloudField = ev.target.closest('[data-faction-event-readaloud]');
  if (readAloudField && readAloudField.isContentEditable) {
    const id = readAloudField.dataset.factionEventReadaloud;
    const value = serializeMentionEditor(readAloudField);
    const current = (store.get().factionEvents || []).find((e) => e.id === id);
    if (current && value !== (current.readAloud || '')) store.update((d) => setEventReadAloud(d, id, value));
  }
}

// Ctrl/Cmd+Click a document mention's page (ADR 0018) — the page lives in a
// fixed data-mention-page/data-doc-open-page attribute, not the editable
// label text, so it needs its own edit path rather than "arrow-key in and
// type" (which only ever touches the label). Edits the live span directly,
// then dispatches a synthetic focusout so the enclosing field's own
// blur-commit (onFocusOut, above) picks it up exactly like any other
// in-field edit — no separate store-write path to keep in sync.
function editMentionPage(mentionEl) {
  const current = mentionEl.dataset.mentionPage || '';
  openInlinePrompt('mention-page', {
    label: 'Change page to (blank to remove)', placeholder: 'e.g. 12', value: current,
    meta: { mentionEl }, anchorRect: mentionEl.getBoundingClientRect(),
  });
}

// Shared by editMentionPage (Ctrl/Cmd+Click an existing mention) and the
// "which page?" inline prompt opened right after a fresh doc-mention
// insertion (onDrop, chooseMentionSuggestItem) — same commit either way.
function applyMentionPage(mentionEl, input) {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    mentionEl.dataset.mentionPage = '';
    delete mentionEl.dataset.docOpenPage;
  } else {
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n <= 0) { toast('Enter a valid page number'); return; }
    mentionEl.dataset.mentionPage = String(n);
    mentionEl.dataset.docOpenPage = String(n);
  }
  const field = mentionEl.closest('.mention-editor');
  if (field) field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}

function closeMentionSuggest() {
  mentionSuggest = null;
  const el = root && root.querySelector('[data-mention-suggest]');
  if (el) { el.hidden = true; el.innerHTML = ''; }
}

// --- Generic inline text-entry prompt --------------------------------------
// Replaces every window.prompt() this app used to show for a piece (or, for
// the Link button, two pieces) of free text — "as a general rule, do not
// have popup windows for data entry," so every one of them now opens this
// same small floating field instead, keyed by `kind`. Opening is always the
// caller's job (pass an anchorRect — usually the trigger element's own
// getBoundingClientRect()); committing/cancelling always goes through here.
//
// Single-field callers (nine of the ten kinds) pass label/placeholder/value
// flat, same as before this got multi-field support — openInlinePrompt
// synthesizes a one-item `fields` array from those under a fixed 'value'
// key, so commitInlinePrompt's existing single-field branches (reading
// `values.value`) didn't need to change at all. Only a caller that actually
// needs more than one input (currently just the Link button: description +
// URL) passes an explicit `fields` array instead.

function openInlinePrompt(kind, { label, placeholder = '', value = '', meta = null, anchorRect, fields }) {
  inlinePrompt = { kind, meta, fields: fields || [{ key: 'value', label, placeholder, value }] };
  renderInlinePrompt(anchorRect);
}

// Direct follow-up request: "The DC tile format should only be selectable
// once when creating the map, after which it is hidden" — picking a Pack
// needed to join the "+ New Map" prompt's own Map Name field as a SECOND
// field, and unlike every field this generic prompt has ever needed
// before, it's a closed set of choices (DUNGEON_CRAWL_PACKS), not free
// text. Extended with an optional `f.type === 'select'` (f.options, each
// {value,label}) rather than inventing a second, bespoke multi-field form
// component just for this one case — commitInlinePrompt already reads
// every field generically via `.value` off whatever carries
// data-inline-prompt-field, which a <select> provides identically to an
// <input>, so this is the only place that needed to change.
function renderInlinePrompt(anchorRect) {
  const el = root && root.querySelector('[data-inline-prompt]');
  if (!el || !inlinePrompt) return;
  const fieldsEl = el.querySelector('[data-inline-prompt-fields]');
  fieldsEl.innerHTML = inlinePrompt.fields.map((f) => f.type === 'select'
    ? `<label class="inline-prompt-label">${escapeHtml(f.label)}
      <select class="inline-prompt-input" data-inline-prompt-field="${escapeHtml(f.key)}">
        ${(f.options || []).map((o) => `<option value="${escapeHtml(o.value)}" ${o.value === f.value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
      </select>
    </label>`
    : `<label class="inline-prompt-label">${escapeHtml(f.label)}
      <input type="text" class="inline-prompt-input" data-inline-prompt-field="${escapeHtml(f.key)}" value="${escapeHtml(f.value || '')}" placeholder="${escapeHtml(f.placeholder || '')}" autocomplete="off">
    </label>`).join('');
  if (anchorRect) {
    const top = Math.min(anchorRect.bottom + 4, window.innerHeight - 60);
    const left = Math.min(anchorRect.left, window.innerWidth - 280);
    el.style.top = Math.max(4, top) + 'px';
    el.style.left = Math.max(4, left) + 'px';
  }
  el.hidden = false;
  const first = fieldsEl.querySelector('[data-inline-prompt-field]');
  // A <select> has no .select() method (text-input-only API) — calling it
  // unconditionally would throw the moment a prompt's FIRST field is one.
  if (first) { first.focus(); if (first.select) first.select(); }
}

/** Hexcrawl's New Map prompt: the name, and in a sci-fi campaign the kind
 *  of map and, for a star chart, which sector (one star chart a sector). */
function openHexMapPrompt(anchorRect, meta) {
  const doc = store.get();
  if (!isSciFiPlaces(doc.settings)) return openInlinePrompt('hexcrawl-add', { label: 'Map name', placeholder: 'e.g. The Borderlands', meta, anchorRect });
  const sectors = unchartedSectors(doc);
  return openInlinePrompt('hexcrawl-add', {
    meta, anchorRect,
    fields: [
      { key: 'value', label: 'Map name', placeholder: 'e.g. Kessler Drift, or Tarsis Highlands', value: '' },
      { key: 'mode', type: 'select', label: 'Kind of map', value: 'surface', options: [{ value: 'surface', label: 'Planetary surface' }, { value: 'starchart', label: 'Star chart of a sector' }] },
      { key: 'sector', type: 'select', label: 'Sector (a star chart only; one chart per sector)', value: '', options: [{ value: '', label: 'A sector named after the map' }, ...sectors.map((e) => ({ value: e.id, label: e.name || 'Unnamed sector' }))] },
    ],
  });
}

/** Reopens an Encounter (reopenEncounter) and puts it in the Composer, so
 *  play continues from it. */
function finishReopenEncounter(id, mode) {
  // reopenEncounter also makes it the current Encounter, and starts any
  // scene it needs already filed at its own step.
  store.update((d) => reopenEncounter(d, id, mode));
  const e = getEntity(store.get(), id);
  toast(`${(e && e.name) || 'The Encounter'} is active again: the story continues from it${mode === 'delete' ? '; what came after it was deleted' : '; what came after it is set aside'}`);
}

/** Asks for a new scene's summary when it reads the same as the scene
 *  before it ('scene-summary' in commitInlinePrompt). */
function promptSceneSummary(sc, prev, anchorRect) {
  openInlinePrompt('scene-summary', {
    label: `Scene ${sc.number} has the same summary as Scene ${prev.number}. What is different about this scene?`,
    value: sc.summary || '', meta: { sceneId: sc.id, prevId: prev.id }, anchorRect,
  });
  toast(`Scene ${sc.number} reads the same as Scene ${prev.number}: give it its own summary`);
}

function closeInlinePrompt() {
  inlinePrompt = null;
  const el = root && root.querySelector('[data-inline-prompt]');
  if (el) el.hidden = true;
}

// Every former window.prompt() call site's post-input logic lives here now,
// one branch per `kind` — each is exactly what that site used to do with
// its prompt's return value, just reading `values.value` (or, for a
// multi-field kind, `values.<key>`) /meta instead.
function commitInlinePrompt() {
  if (!inlinePrompt) return;
  if (inlinePrompt.encounterScope && encounterScope !== inlinePrompt.encounterScope) return runInEncounterScope(inlinePrompt.encounterScope, commitInlinePrompt);
  const values = {};
  (root ? root.querySelectorAll('[data-inline-prompt-field]') : []).forEach((el) => { values[el.dataset.inlinePromptField] = (el.value || '').trim(); });
  const value = values.value || ''; // the synthesized single-field key
  const { kind, meta } = inlinePrompt;
  closeInlinePrompt();

  if (kind === 'tl-held-how') {
    if (values.mode === 'one') return chooseEachHeldRecord(meta.held, meta.anchorRect);
    return settleHeldRecords(meta.held.map((r) => [r.id, 'delete']));
  }
  if (kind === 'tl-held-each') {
    return settleHeldRecords(meta.held.map((r) => [r.id, values[`rec:${r.id}`] || 'leave']));
  }
  if (kind === 'step-scene') {
    const makeActive = values.make !== 'no';
    const into = values.into === 'active' ? 'active' : 'new';
    if (into === 'new' && makeActive && composerHoldsUnsaved(store.get()) && !window.confirm('Play this step in a new scene now? This replaces the unsaved Encounter Composer. Save it first if you want to keep it.')) return;
    store.update((d) => withTurnStepListsOverlay(d, (c) => playStepInScene(c, meta.slot, meta.stepId, { into, makeActive })));
    const sc = (store.get().scenes || []).find((x) => (x.spansSteps || []).includes(meta.stepId) && !x.inactive);
    if (!sc) return toast('That step could not be placed');
    return toast(into === 'active' ? `${meta.title} added to Scene ${sc.number}` : `${meta.title}: Scene ${sc.number}${makeActive ? ', now the active scene' : ', waiting behind the active scene'}`);
  }
  if (kind === 'tl-new-scene') {
    let made = null;
    store.update((d) => withTurnStepListsOverlay(d, (c) => { const r = newSceneInStage(c, { ...meta, encounterId: values.enc || '', name: value }); made = r.sceneId; return r.campaign; }));
    return toast(made ? 'New scene' : 'That stage is not in this Tale');
  }
  if (kind === 'tl-orphans') {
    const choices = meta.orphans.map((r) => [r.id, values[`rec:${r.id}`] || 'new-scene']);
    store.update((d) => choices.reduce((c, [rid, choice]) => settleStoryRecord(c, rid, choice), d));
    const made = choices.filter(([, c]) => c === 'new-scene').length;
    return toast(`${choices.length} Encounter${choices.length === 1 ? '' : 's'} placed${made ? ` (${made} in a new scene)` : ''}`);
  }
  if (kind === 'next-beat-summary') {
    if (value) runNextBeat('summary', null, value);
    return;
  }
  if (kind === 'next-beat-step') {
    return runNextBeat('play', null, '', values.mode === 'next' ? 'next' : 'none');
  }
  if (kind === 'continue-step') {
    return continueScene(values.mode === 'next' ? 'next' : 'none', null, meta && meta.slot);
  }
  if (kind === 'image-link') {
    if (value) addImageFromLink(value, meta && meta.entityId);
    return;
  }
  if (kind === 'encounter-reopen') {
    if (values.mode === 'delete' && !window.confirm('Delete everything filed after this Encounter? This cannot be undone.')) return;
    return finishReopenEncounter(meta.id, values.mode === 'delete' ? 'delete' : 'deactivate');
  }
  if (kind === 'scene-summary') {
    // Still the same as the scene before: asked again, not saved.
    const d0 = store.get();
    const sc = (d0.scenes || []).find((s) => s.id === meta.sceneId);
    const prev = (d0.scenes || []).find((s) => s.id === meta.prevId);
    if (!sc) return;
    if (value) store.update((d) => renameStoryItem(d, 'scene', sc.id, value));
    const again = sceneRepeatsPrevious(store.get(), sc.id);
    if (again && prev) return promptSceneSummary(sc, prev, null);
    return toast(`Scene ${sc.number}: ${value || sc.summary}`);
  }
  if (kind === 'fx-memory') {
    if (value) store.update((d) => addFactionMemory(d, meta.factionId, { kind: values.kind, text: value }));
    return;
  }
  if (kind === 'fx-objective') {
    if (value) store.update((d) => addFactionObjective(d, meta.factionId, { title: value }));
    return;
  }
  if (kind === 'shift-prompt') {
    if (value) { store.update((d) => applyStoryShift(d, meta.name, value)); toast(meta.name); }
  } else if (kind === 'statblock-add-field') {
    const active = store.get().entities.activeId;
    store.update((d) => addEntityStatblockField(d, active, meta.gi, { key: value || 'New Field', value: '' }));
    toast('Field added');
  } else if (kind === 'statblock-add-track') {
    const active = store.get().entities.activeId;
    store.update((d) => addEntityStatblockField(d, active, meta.gi, { key: value || 'New Track', value: 0, max: 5, track: true }));
    toast('Track added');
  } else if (kind === 'template-system-add') {
    if (value) { store.update((d) => addTemplateSystem(d, value, value)); toast('System added'); }
  } else if (kind === 'thread-add') {
    if (value) { store.update((d) => addThread(d, value)); toast('Thread added'); }
  } else if (kind === 'expedition-add') {
    if (value) { store.update((d) => createExpedition(d, value)); toast('Expedition added'); }
  } else if (kind === 'colony-encounter-lifeform-create') {
    // Lifeform Encounters row's "Create New Lifeform" (direct follow-up
    // request) — runs the actual Generating Lifeforms procedure (Planetfall
    // p.146, domain/colony.js's createGeneratedLifeform), real (unseeded)
    // randomness, same as every other in-play roll this app makes.
    if (value) { store.update((d) => createGeneratedLifeform(d, meta.rowId, value)); toast('Lifeform generated (Planetfall p.146 tables)'); }
  } else if (kind === 'foreshadowing-add') {
    if (values.text) { store.update((d) => addForeshadowing(d, values.text, values.payoffNote)); toast('Planted'); }
  } else if (kind === 'foreshadowing-paidoff') {
    store.update((d) => markForeshadowingPaidOff(d, meta.id, value)); toast('Paid off');
  } else if (kind === 'worldflag-add') {
    if (value) { store.update((d) => addWorldFlag(d, value)); toast('Flag added'); }
  } else if (kind === 'ext-link') {
    const url = sanitizeExternalLinkUrl(values.url);
    if (!url) { toast('Not a valid link — use a plain http(s) address'); return; }
    const label = values.label || url;
    insertExtLinkMarkup(meta.field, meta.range, label, url);
  } else if (kind === 'mention-page') {
    applyMentionPage(meta.mentionEl, value);
  } else if (kind === 'battlemap-add') {
    let newId = null;
    store.update((d) => { const r = createBattlemap(d, value); newId = r.id; return r.campaign; });
    // Navigator workflow manager (direct instruction: "Add choice to
    // select from a list or create a new map") — this same "+ New Map"
    // flow is reused verbatim from the turn-step map picker's own "Create
    // New Battlemap" button, which threads meta.turnStepLink through;
    // every OTHER caller of this inline-prompt kind passes no such meta,
    // so this is a no-op for them.
    // store.update() above already notified subscribers (render()) BEFORE
    // this line runs, since navigatorStepMapLink lives outside the
    // campaign doc notify() fires on — an explicit render() is needed here
    // too, or the just-picked map link silently wouldn't show until some
    // unrelated later render (same reasoning as turnsteplist-create's own
    // deferred-id-plus-render() above).
    if (meta && meta.turnStepLink && newId) { navigatorStepMapLink = { ...navigatorStepMapLink, [meta.turnStepLink.slot]: { stepId: meta.turnStepLink.stepId, mapType: 'battlemap', mapId: newId, mapName: value.trim() || 'New Map' } }; render(); }
  } else if (kind === 'hexcrawl-add') {
    hexcrawlCamera = { scale: 1, x: 0, y: 0 }; hexcrawlSelectedHex = null; hexcrawlPlacingIcon = null; hexcrawlRiverStart = null; hexcrawlRoadStart = null;
    let newId = null;
    // A sci-fi map has a kind: a planetary surface, or a sector's star
    // chart (direct request, 2026-11-27); a fantasy map has none.
    let refused = '';
    store.update((d) => {
      const r = values.mode ? createHexMapOfMode(d, value, values.mode, { sectorId: values.sector || '' }) : createHexMap(d, value);
      newId = r.id; refused = r.error || '';
      return r.campaign;
    });
    if (refused) return toast(refused);
    if (meta && meta.turnStepLink && newId) { navigatorStepMapLink = { ...navigatorStepMapLink, [meta.turnStepLink.slot]: { stepId: meta.turnStepLink.stepId, mapType: 'hexcrawl', mapId: newId, mapName: value.trim() || 'New Map' } }; render(); }
  } else if (kind === 'hexcrawl-rename') {
    store.update((d) => renameHexMap(d, meta.id, value));
  } else if (kind === 'dungeoncrawl-add') {
    dungeonCrawlPending = null; dungeonCrawlSelected = null; dungeonCrawlMergeMode = false; dungeonCrawlMergeSelection = new Set(); dungeonCrawlArmedDressing = '';
    let newMapId = null;
    store.update((d) => {
      const r = createDungeonMap(d, values.name, values.pack || 'dungeon', { theme: values.theme || null });
      newMapId = r.id;
      return r.campaign;
    });
    if (meta && meta.turnStepLink && newMapId) { navigatorStepMapLink = { ...navigatorStepMapLink, [meta.turnStepLink.slot]: { stepId: meta.turnStepLink.stepId, mapType: 'dungeoncrawl', mapId: newMapId, mapName: values.name.trim() || 'New Map' } }; render(); }
    // Direct follow-up request: "When creating the location, also create
    // the map record and link the two" — offering the Location lookup
    // right after naming a brand-new map, rather than making the GM find
    // the toolbar's own "Link Location" button afterward, so both halves
    // of "create the map, link it to a Location (new or existing)" happen
    // in one continuous flow. entityPicker's own Cancel/✕ lets a GM leave
    // it unlinked (same as skipping Hexcrawl's own hex-center Location
    // picker) — this is an offer, not a requirement.
    // Made from a hex's "Put a dungeon here": it goes straight into that hex.
    if (newMapId && meta && meta.hexPlace) {
      placeDungeonInHexAndSay(newMapId, meta.hexPlace.mapId, meta.hexPlace.q, meta.hexPlace.r);
    } else if (newMapId) {
      entityPicker = { entityType: 'dungeoncrawl-location', mode: 'dungeoncrawl-location', scope: { mapId: newMapId }, query: '' };
      renderEntityPickerOverlay();
    }
  } else if (kind === 'journal-start-session') {
    let number = 0;
    store.update((d) => { const r = startSession(d, { inWorldDate: value }); number = r.number; return r.campaign; });
    toast(`Session ${number} started. New entries belong to it.`);
  } else if (kind === 'dungeoncrawl-rename') {
    store.update((d) => renameDungeonMapOrPlace(d, meta.id, value));
  } else if (kind === 'battlemap-icon-note') {
    store.update((d) => updateBattlemapIcon(d, meta.mapId, meta.iconId, { note: value }));
  } else if (kind === 'sector-corner-label') {
    // The number field is the primary editor for Resource/Hazard Level, but
    // editing THIS corner's label directly must not silently drift out of
    // sync with it (direct follow-up request) — if this corner is the one
    // auto-linked to a level (source 'resource'/'hazard') and the typed
    // text still contains a number, route through the same setter the
    // number field uses so both the level and the corner text update
    // together and stay linked; otherwise (a different corner, or text with
    // no number) fall back to a plain custom label, same as before.
    const linkedField = meta.corner === 'top_left' && meta.source === 'resource' ? 'resource'
      : meta.corner === 'bottom_left' && meta.source === 'hazard' ? 'hazard' : null;
    const parsed = linkedField ? value.match(/-?\d+/) : null;
    if (linkedField && parsed) {
      store.update((d) => (linkedField === 'resource'
        ? setSectorResourceLevel(d, meta.x, meta.y, parsed[0])
        : setSectorHazardLevel(d, meta.x, meta.y, parsed[0])));
    } else {
      store.update((d) => setSectorCornerLabel(d, meta.x, meta.y, meta.corner, value, 'custom'));
    }
  } else if (kind === 'campaign-rename') {
    if (value) store.renameCampaign(meta.id, value).then(() => toast('Campaign renamed'));
  } else if (kind === 'campaign-duplicate') {
    const entry = store.listCampaigns().find((c) => c.id === meta.id);
    if (entry) {
      store.exportCampaignById(meta.id)
        .then((json) => { if (json) download(`gmatlas-${entry.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-backup-${stamp()}.json`, json); })
        .then(() => store.duplicateCampaign(meta.id, { title: value }))
        .then((newId) => toast(newId ? `Backup downloaded; now in "${(store.listCampaigns().find((c) => c.id === newId) || {}).title || value}", a copy of "${entry.title}"` : 'Could not duplicate the campaign'))
        .catch((err) => toast(`Could not duplicate: ${(err && err.message) || err}`));
    }
  } else if (kind === 'profile-rename') {
    if (value) { store.renameProfile(meta.id, value); toast('Profile renamed'); }
  } else if (kind === 'turnsteplist-create') {
    if (value) {
      store.addTurnStepList(value).then((d) => {
        // addTurnStepList() appends — the new one is always last.
        const lists = d.turnStepLists || [];
        editingTurnStepListId = lists.length ? lists[lists.length - 1].id : null;
        toast('Turn Step List created');
        render();
      });
    }
  } else if (kind === 'turnsteplist-rename') {
    if (value) { store.updateAppConfig((cfg) => renameTurnStepList(cfg, meta.id, value)); toast('Turn Step List renamed'); }
  } else if (kind === 'turnstepgroup-create') {
    if (value) {
      store.updateAppConfig((cfg) => {
        const created = addTurnStepGroup(cfg, meta.listId, value);
        if (created.groupId) expandedTurnStepGroups.add(created.groupId);
        return created.appConfig;
      });
      toast('Category created');
    }
  } else if (kind === 'turnstepgroup-rename') {
    if (value) { store.updateAppConfig((cfg) => renameTurnStepGroup(cfg, meta.listId, meta.groupId, value)); toast('Category renamed'); }
  }
}

// mention-editor fields are contenteditable, not <textarea>/<input> — there's
// no .value/.selectionStart to read, so the trigger check works off the real
// caret (window.getSelection()) and the specific text node it's in. Typing
// "@" only ever happens inside a plain text node (never inside an existing
// mention <span>, which is a single atomic insert — see insertMentionNode),
// so restricting the trigger to a text-node caret is not a real limitation.
function updateMentionSuggest(field) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return closeMentionSuggest(); // no support mid-selection
  const node = sel.getRangeAt(0).startContainer;
  if (node.nodeType !== Node.TEXT_NODE || !field.contains(node)) return closeMentionSuggest();
  const offset = sel.getRangeAt(0).startOffset;
  const m = node.textContent.slice(0, offset).match(MENTION_TRIGGER);
  if (!m) return closeMentionSuggest();
  const query = m[1].trim().toLowerCase();
  const start = offset - m[0].length;
  const doc = store.get();
  const entityItems = listEntities(doc)
    .filter((e) => (e.name || '').toLowerCase().includes(query))
    .slice(0, MENTION_MAX_SUGGESTIONS)
    .map((e) => ({ kind: 'entity', id: e.id, label: e.name || 'Unnamed', sublabel: entityTypeLabel(e.type, doc.settings.genrePack) }));
  const docItems = [
    ...listDocuments(doc).map((d) => ({ kind: 'doc', title: d.title || d.fileName || 'Untitled document', sublabel: 'document', tabKey: 'lib:' + d.id })),
    ...listCampaignReferenceDocuments(doc, refDocBlobKeys).map((r) => ({ kind: 'doc', title: r.title, sublabel: 'reference library', tabKey: 'ref:' + r.key })),
  ].filter((d) => d.title.toLowerCase().includes(query));
  const items = [...entityItems, ...docItems].slice(0, MENTION_MAX_SUGGESTIONS);
  if (!items.length) return closeMentionSuggest();
  mentionSuggest = { field, node, start, end: offset, items, activeIndex: 0 };
  renderMentionSuggest();
}

function renderMentionSuggest() {
  const el = root && root.querySelector('[data-mention-suggest]');
  if (!el || !mentionSuggest) return;
  const { field, items, activeIndex } = mentionSuggest;
  el.innerHTML = items.map((it, i) => `
    <button type="button" class="mention-suggest-item ${i === activeIndex ? 'active' : ''}" data-mention-suggest-item="${i}">
      <span class="mention-suggest-label">${it.kind === 'entity' ? uiIcon('user') : uiIcon('file-text')} ${escapeHtml(it.label || it.title)}</span>
      <span class="dim small">${escapeHtml(it.sublabel)}</span>
    </button>`).join('');
  const rect = field.getBoundingClientRect();
  el.style.left = rect.left + 'px';
  el.style.top = (rect.bottom + 4) + 'px';
  el.style.width = Math.min(rect.width, 320) + 'px';
  el.hidden = false;
}

// Scene Summary's current effective text — the GM's own override once one
// exists (edited directly, Cleared, or Reloaded), else the live WHO/WHERE/
// Story-Options recompute, exactly matching what narrativeComposerBlock
// itself just rendered. Shared by Copy/Send to Journal (above) and the
// field's own blur-commit (below) so all three agree on "what's currently
// there" the same way.
function currentSceneSummary() {
  if (sceneSummaryOverride !== null) return sceneSummaryOverride;
  return composeNarrativeDraft(store.get(), { selectedOptionIds: Array.from(selectedStoryOptionIds) });
}

// Adds a block of text to the end of the Navigator's Scene Summary — the
// same edit-in-place override an oracle roll routed to the Navigator
// already appends to. The caller re-renders (its own store.update does).
// Everything the Navigator rolls or generates goes to its Encounter's
// Encounter Notes (for Journal) (direct request, 2026-12-31). Returns where
// it went, or '' when the Navigator has no Encounter (the caller then adds
// it to the Journal instead).
function appendToEncounterNotes(text) {
  const enc = navigatorEncounter(store.get());
  if (!enc || !String(text || '').trim()) return '';
  store.update((d) => appendEncounterNotes(d, enc.id, text));
  return `${enc.name || 'the Encounter'}’s notes`;
}
// A Navigator result: its Encounter's notes, else the Journal. Toasts it.
function navigatorResult(text, journalKind, what) {
  const where = appendToEncounterNotes(text);
  if (!where) store.update((d) => addNote(d, text, journalKind));
  return toast(`${what} — added to ${where || 'the Journal (no Encounter in this scene)'}`);
}

function appendToSceneSummary(text) {
  if (!text) return;
  const current = currentSceneSummary();
  sceneSummaryOverride = current ? `${current}\n\n${text}` : text;
}

// After a Timeline entry is deleted: what it held (Encounters, Conflicts,
// Locations) is kept unless the GM says to delete it. Yes asks: all of them,
// or one at a time; one at a time lists each with delete, assign to another
// scene, or leave unassigned.
const HELD_TYPE_WORD = { conflict: 'Encounter', 'faction-conflict': 'Conflict', location: 'Location' };
function heldRecordLabel(r) { return `${r.name} (${HELD_TYPE_WORD[r.type] || r.type})`; }
function askAboutHeldRecords(held, anchorRect) {
  const alive = held.filter((r) => getEntity(store.get(), r.id));
  if (!alive.length) return;
  const names = alive.map(heldRecordLabel);
  const list = names.length > 6 ? `${names.slice(0, 6).join(', ')} and ${names.length - 6} more` : names.join(', ');
  if (!window.confirm(`It had ${alive.length} record${alive.length === 1 ? '' : 's'} in it: ${list}.\n\nDelete ${alive.length === 1 ? 'it' : 'them'} too? (Cancel keeps ${alive.length === 1 ? 'it' : 'them'}.)`)) return;
  if (alive.length === 1) return chooseEachHeldRecord(alive, anchorRect);
  openInlinePrompt('tl-held-how', {
    fields: [{ key: 'mode', type: 'select', value: 'all', label: `Delete the ${alive.length} records`, options: [{ value: 'all', label: 'All of them' }, { value: 'one', label: 'One at a time' }] }],
    meta: { held: alive, anchorRect }, anchorRect,
  });
}
function chooseEachHeldRecord(held, anchorRect) {
  const scenes = store.get().scenes || [];
  const options = [
    { value: 'delete', label: 'Delete it' },
    ...scenes.map((sc) => ({ value: `scene:${sc.id}`, label: `Assign to Scene ${sc.number}${sc.title ? `: ${String(sc.title).slice(0, 40)}` : ''}` })),
    { value: 'leave', label: 'Leave it unassigned' },
  ];
  openInlinePrompt('tl-held-each', {
    fields: held.map((r) => ({ key: `rec:${r.id}`, type: 'select', value: 'delete', label: heldRecordLabel(r), options })),
    meta: { held }, anchorRect,
  });
}
function settleHeldRecords(choices) {
  const done = { delete: 0, scene: 0, leave: 0 };
  store.update((d) => choices.reduce((c, [rid, choice]) => { done[choice.startsWith('scene:') ? 'scene' : choice] += 1; return settleStoryRecord(c, rid, choice); }, d));
  const parts = [done.delete && `${done.delete} deleted`, done.scene && `${done.scene} assigned`, done.leave && `${done.leave} left unassigned`].filter(Boolean);
  toast(parts.join(', ') || 'Nothing changed');
  // An Encounter left out of every scene is asked about straight away.
  if (done.leave) promptOrphanEncounters();
}

// Every Encounter belongs to a scene (direct request, 2026-12-14): one in
// none (left unassigned, or its scene gone) is found when the Timeline opens,
// and the GM assigns it to a scene or starts a new scene for it. Closing the
// prompt leaves it; the Timeline asks again next time it opens.
function promptOrphanEncounters() {
  if (inlinePrompt) return; // one question at a time
  const doc = store.get();
  const orphans = orphanEncounters(doc);
  if (!orphans.length) return;
  const options = [
    { value: 'new-scene', label: 'Start a new scene for it' },
    // A scene is one Encounter (tales.js): only a scene with none can take it.
    ...(doc.scenes || []).filter((sc) => !sceneEncounter(doc, sc.id)).map((sc) => ({ value: `scene:${sc.id}`, label: `Assign to Scene ${sc.number}${sc.summary ? `: ${String(sc.summary).slice(0, 40)}` : ''}` })),
  ];
  const btn = root && root.querySelector('[data-drawer-open="colony"]');
  openInlinePrompt('tl-orphans', {
    fields: orphans.map((r) => ({ key: `rec:${r.id}`, type: 'select', value: 'new-scene', label: `Encounter "${r.name}" is in no scene`, options })),
    meta: { orphans }, anchorRect: btn ? btn.getBoundingClientRect() : undefined,
  });
}

// The Oracle panel's table list: `pick` is "index" (a table roll) or
// "line label::index" (one line of a group roll). The chosen row becomes the
// result, and the roll's text changes wherever it was written — its Journal
// entry, or the Scene Summary when the roll went there.
function pickOracleRow(pick) {
  const res = oracleResult;
  if (!res || !res.roll) return;
  const sep = pick.lastIndexOf('::');
  const label = sep < 0 ? '' : pick.slice(0, sep);
  const index = Number(sep < 0 ? pick : pick.slice(sep + 2));
  const path = res.key.split('>');
  const doc = store.get();
  const tables = tablesWithOverrides(doc.oracles && doc.oracles.overrides, doc.settings && doc.settings.genrePack);
  const roll = repickRoll(tables, path, res.roll, index, label);
  if (roll === res.roll) return;
  const text = formatRoll(roll);
  const oldText = res.text || formatRoll(res.roll);
  oracleResult = { ...res, roll, text };
  let where = '';
  if (res.toField) {
    const newText = res.toField.format === 'roll' ? text : oracleResultText(roll);
    const before = store.get();
    if (reviseOracleResultInField(before, res.toField, res.fieldText, newText, { separator: res.toField.separator }) !== before) {
      store.update((d) => reviseOracleResultInField(d, res.toField, res.fieldText, newText, { separator: res.toField.separator }));
      oracleResult = { ...oracleResult, fieldText: newText };
      where = res.toField.label;
    }
    copyText(newText);
  } else if (res.toNotes) {
    const before = store.get();
    if (reviseEncounterNotes(before, res.toNotes, oldText, text) !== before) {
      store.update((d) => reviseEncounterNotes(d, res.toNotes, oldText, text));
      where = "Encounter's notes";
    }
  } else if (res.toSummary) {
    const current = currentSceneSummary();
    const revised = replaceLastText(current, oldText, text);
    if (revised !== current) { sceneSummaryOverride = revised; where = 'Scene Summary'; }
  } else if (res.journalId) {
    const before = store.get();
    if (reviseOracleJournalEntry(before, res.journalId, oldText, text) !== before) {
      store.update((d) => reviseOracleJournalEntry(d, res.journalId, oldText, text));
      where = 'Journal';
    }
  }
  const chosen = roll.lines ? (roll.lines.find((l) => l.label === label) || {}).result : roll.result;
  render();
  toast(where ? `Changed to “${chosen}” in ${res.toField ? '' : 'the '}${where}` : `Changed to “${chosen}” (the ${res.toField ? res.toField.label : res.toSummary ? 'Scene Summary' : 'Journal entry'} was edited since, so it was left as is)`);
}

// Whether the Navigator fills one of the Storyboard's three positions in
// the active profile — a profile can give it another plugin's place (5PFH).
function navigatorOnStoryboard() {
  return positionContentIds(store.getActiveProfile()).has('narrative');
}

// A roll made outside the Oracle panel (Story Options, field rolls) is also
// copied to the Scene Summary while the Navigator is on the Storyboard. For
// after a store.update() has already rendered.
function copyOracleResultToSummary(text) {
  if (!text || !navigatorOnStoryboard()) return;
  appendToSceneSummary(text);
  render();
}

// The same copy for a roll that fills a field (WHO's NPC fields, WHERE's and
// a Location's) instead of returning text. `fields` is [{path, read(doc),
// owner(doc)?}]. The summary is read BEFORE the roll: WHERE's fields feed the
// live draft, so reading it after would show the new value twice. A field
// whose table is empty didn't roll (still holds its old value), so it's skipped.
function rollFieldsIntoSummary(fields, mutate) {
  const before = currentSceneSummary();
  store.update(mutate);
  if (!navigatorOnStoryboard()) return;
  const doc = store.get();
  const lines = fields
    .filter(({ path }) => path && currentTableEntries(doc, path, doc.settings.genrePack).length)
    .map(({ path, read, owner }) => {
      const value = read(doc);
      return value ? formatFieldRoll(path, value, owner ? owner(doc) : '') : '';
    })
    .filter(Boolean);
  if (!lines.length) return;
  const text = lines.join('\n');
  sceneSummaryOverride = before ? `${before}\n\n${text}` : text;
  render();
}

function npcFieldRoll(sceneId, npcId, field) {
  return {
    path: NPC_SCENE_FIELD_ORACLE_PATH[field],
    read: (doc) => {
      const scene = (doc.scenes || []).find((s) => s.id === sceneId);
      const state = scene ? getNpcSceneState(scene, npcId)[field] : null;
      return state ? state.value : '';
    },
    owner: (doc) => (getEntity(doc, npcId) || {}).name || '',
  };
}

function locationFieldRoll(locId, field, path) {
  return {
    path,
    read: (doc) => (getEntity(doc, locId) || {})[field] || '',
    owner: (doc) => (getEntity(doc, locId) || {}).name || '',
  };
}

// Commits a mention-editor field's current content the same way its normal
// interaction would: Journal/Guide only save on their explicit button
// (unaffected — the freshly-inserted node just sits there until clicked),
// context fields auto-save (mirrors onFocusOut's commit for a real blur).
function commitMentionField(field) {
  const ctxAttr = field.dataset.ctx;
  if (!ctxAttr) return;
  const [key, fieldName] = ctxAttr.split('.');
  store.update((d) => editContextText(d, key, fieldName, serializeMentionEditor(field)));
}

// Shared by clicking a suggestion and pressing Enter on the highlighted one.
function chooseMentionSuggestItem(index) {
  if (!mentionSuggest) return;
  const { field, node, start, end, items } = mentionSuggest;
  const item = items[index];
  if (!item) return closeMentionSuggest();
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  closeMentionSuggest();
  if (item.kind === 'entity') {
    insertMentionNode(range, { kind: 'entity', entityId: item.id, name: item.label });
    field.focus();
    commitMentionField(field);
  } else {
    // Inserted pageless immediately, same reasoning as the drag-and-drop
    // doc-mention path above: refine with an optional page via the inline
    // prompt after inserting, instead of blocking on window.prompt() first.
    const span = insertMentionNode(range, { kind: 'doc', tabKey: item.tabKey, name: item.title });
    field.focus();
    commitMentionField(field);
    openInlinePrompt('mention-page', {
      label: `Page in "${item.title}"? (optional)`, placeholder: 'e.g. 12',
      meta: { mentionEl: span }, anchorRect: span.getBoundingClientRect(),
    });
  }
}

// document.caretRangeFromPoint (Chrome/Safari) / caretPositionFromPoint
// (Firefox) — the two ways to ask "what text position is under this pixel",
// needed to place a drag-and-dropped mention exactly where the cursor let
// go, the same way a native text drop would land at that spot.
function caretRangeAtPoint(clientX, clientY) {
  if (document.caretRangeFromPoint) return document.caretRangeFromPoint(clientX, clientY);
  if (document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(clientX, clientY);
    if (!pos) return null;
    const r = document.createRange();
    r.setStart(pos.offsetNode, pos.offset);
    r.collapse(true);
    return r;
  }
  return null;
}

// Startup landing page (direct request) — a full-screen overlay shown on
// every launch, hidden once the GM picks a campaign or opens Settings.
// Re-rendered on every render() call (cheap — a handful of campaign rows)
// so a campaign created/renamed via Settings' own Campaigns tab is
// reflected if the GM somehow gets back here (e.g. a future re-launch),
// same "keep an independent panel in sync" reasoning renderDrawerBody's
// own doc comment already documents elsewhere.
function renderStartupScreen() {
  const el = root && root.querySelector('[data-startup-screen]');
  if (!el) return;
  el.hidden = !startupScreenOpen;
  if (!startupScreenOpen) return;
  const campaigns = store.listCampaigns();
  const listEl = el.querySelector('[data-startup-campaigns]');
  listEl.innerHTML = campaigns.length
    ? campaigns.map((c) => `<button type="button" class="btn ${c.active ? '' : 'ghost'} startup-campaign-btn" data-startup-campaign-select="${escapeHtml(c.id)}">${escapeHtml(c.title || 'Untitled campaign')}${c.active ? ' <span class="dim small">(current)</span>' : ''}</button>`).join('')
    : '<p class="dim small">No campaigns yet — create one below.</p>';
  const versionEl = el.querySelector('[data-startup-version]');
  versionEl.textContent = `v${BUILD.version}`;
}

// --- Entity tabs (direct request, 2026-11-08) ----------------------------
// "When loading an entity record into the menu bar, put the name of the
// entity as the tab name. Also allow multiple entity tabs open (only one per
// entity record though)." Every entity click still opens the generic
// 'entity-detail' tab and sets the active entity (a dozen call sites, left
// as they are); each render turns that into the entity's own tab,
// `entity:<id>`, reusing it if it's already open. The active entity tab and
// the active entity are kept the same, so the Entity view needs no change.
const ENTITY_TAB_PREFIX = 'entity:';
let lastRenderedEntityId = null;
function isEntityTab(id) { return typeof id === 'string' && id.startsWith(ENTITY_TAB_PREFIX); }
function entityTabMeta(doc, id) {
  if (!isEntityTab(id)) return null;
  const e = getEntity(doc, id.slice(ENTITY_TAB_PREFIX.length));
  return { id, glyph: '👤', label: e ? (e.name || 'Unnamed') : 'Entity' };
}
function normalizeEntityTabs(doc) {
  const activeId = doc.entities && doc.entities.activeId;
  const activeExists = !!(activeId && getEntity(doc, activeId));
  const tabFor = (entId) => ENTITY_TAB_PREFIX + entId;
  // The generic tab becomes the active entity's own tab, where it stood.
  if (openDrawers.includes('entity-detail')) {
    const wasActive = activeDrawer === 'entity-detail';
    const tab = activeExists ? tabFor(activeId) : null;
    openDrawers = openDrawers.flatMap((x) => (x !== 'entity-detail' ? [x] : (tab && !openDrawers.includes(tab) ? [tab] : [])));
    if (wasActive) activeDrawer = tab || openDrawers[openDrawers.length - 1] || null;
  }
  // Something else chose another entity (the active entity changed since the
  // last render) while an entity tab was showing: that entity gets its tab.
  if (activeId !== lastRenderedEntityId && isEntityTab(activeDrawer) && activeExists && activeDrawer !== tabFor(activeId)) {
    if (!openDrawers.includes(tabFor(activeId))) openDrawers = [...openDrawers, tabFor(activeId)];
    activeDrawer = tabFor(activeId);
  }
  lastRenderedEntityId = activeId;
  // Tabs for deleted entities close.
  const before = openDrawers.length;
  openDrawers = openDrawers.filter((x) => !isEntityTab(x) || getEntity(doc, x.slice(ENTITY_TAB_PREFIX.length)));
  if (openDrawers.length !== before && isEntityTab(activeDrawer) && !openDrawers.includes(activeDrawer)) activeDrawer = openDrawers[openDrawers.length - 1] || null;
}

// The New campaign wizard (direct request, 2026-11-08): from the startup
// screen or the campaign switcher, it asks only for what a campaign needs —
// a name and its Rules Profile (which sets the game system, genre and
// modules) — and creates it, without opening Settings. Source data and
// module configuration stay in Settings for later. Its values are read on
// Create, so the shell's one click listener handles it (rule 4).
function renderNewCampaignWizard() {
  const el = root && root.querySelector('[data-new-campaign-wizard]');
  if (!el) return;
  el.hidden = !newCampaignWizardOpen;
  if (!newCampaignWizardOpen) { el.innerHTML = ''; return; }
  if (el.querySelector('[data-new-campaign-title]')) return; // keep what's typed across re-renders
  const profiles = store.listProfiles();
  const current = (store.getActiveProfile() || {}).id;
  el.innerHTML = `
    <div class="new-campaign-card">
      <h2>New campaign</h2>
      <label class="field-label">Name
        <input type="text" data-new-campaign-title maxlength="80" placeholder="The Ashen Hand" autofocus>
      </label>
      <label class="field-label">Rules Profile
        <select data-new-campaign-profile>
          ${profiles.map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === current ? 'selected' : ''}>${escapeHtml(p.name || 'Untitled profile')}</option>`).join('')}
        </select>
      </label>
      ${helpTip(`The profile sets the game system, genre and which panels show. You can change it, and everything else, in Settings later.`)}
      <div class="new-campaign-actions">
        <button type="button" class="btn ghost" data-new-campaign-cancel>Cancel</button>
        <button type="button" class="btn" data-new-campaign-create ${profiles.length ? '' : 'disabled'}>Create campaign</button>
      </div>
    </div>`;
  const input = el.querySelector('[data-new-campaign-title]');
  if (input) input.focus();
}

// ---- rendering ----------------------------------------------------------
// Where this browser left off (design/adr/resume-session.md): a refresh,
// or coming back from the wiki in a new tab, reopens the same campaign with
// the same panels instead of the startup screen. Kept once a GM is past it.
let lastResume = null;
function activeCampaignId() {
  const c = (store.listCampaigns() || []).find((x) => x.active);
  return c ? c.id : '';
}
function resumeWhereLeftOff() {
  const plan = resumePlan(store.readResume(), activeCampaignId(), (id) => isModuleVisible(store.getActiveProfile(), id));
  if (!plan) return;
  startupScreenOpen = false;
  openDrawers = plan.openDrawers;
  activeDrawer = plan.activeDrawer;
  lastResume = store.readResume();
}
function keepResume() {
  if (startupScreenOpen) return;
  const rec = resumeRecord({ campaignId: activeCampaignId(), openDrawers, activeDrawer });
  if (sameResume(rec, lastResume)) return;
  lastResume = rec;
  store.writeResume(rec);
}

function render() {
  // A redraw always draws the campaign root, even when the wiki's editor
  // started it; then the wiki's editor follows.
  if (root !== shellRoot) {
    const saved = root;
    root = shellRoot;
    try { return render(); } finally { root = saved; }
  }
  renderCampaign();
  keepResume();
  fullDraws++;
  notifyRender();
  scheduleDraftRestore();
}
// Text a page refresh cut off goes back into its field once the field is
// drawn (ui/fieldDrafts.js), after the redraw that drew it has finished.
let draftRestoreQueued = false;
function scheduleDraftRestore() {
  if (draftRestoreQueued) return;
  draftRestoreQueued = true;
  queueMicrotask(() => { draftRestoreQueued = false; restoreFieldDrafts(); });
}
function notifyRender() {
  for (const fn of renderListeners) { try { fn(); } catch (err) { console.error('Redraw listener failed:', err); } }
}

function renderCampaign() {
  const doc = store.get();
  if (!doc || !root) return;

  // Editing a field anywhere re-renders the whole shell (every mutation
  // goes through store.update()) — a real reported bug: this used to snap
  // the whole page back to the top, disorienting mid-edit. .mc-workspace
  // (Composer/Navigator) and drawer panels each preserve their OWN scroll
  // internally (see replaceWorkspacePreservingScroll/
  // replaceBodyPreservingScroll below); this is a blanket top-level
  // safety net for the window/document itself in case anything else ever
  // scrolls the page as a whole.
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  renderStartupScreen();
  renderNewCampaignWizard();
  normalizeEntityTabs(doc);
  renderEntityPeek();

  // Genre stylesheet (styles/genre-scifi.css / genre-fantasy.css) follows the profile's Genre Pack.
  document.documentElement.dataset.genre = genreStyleFamily(doc.settings.genrePack, doc.settings.statRuleset);
  const campaignTitleEl = root.querySelector('.campaign-title');
  campaignTitleEl.textContent = doc.meta.title;
  campaignTitleEl.title = `${doc.meta.title} — switch campaign`;

  const bc = root.querySelector('[data-breadcrumb]');
  // The Timeline's Encounters, each opening its record (breadcrumbTrail),
  // worked out from the Timeline on every render; scenes are not listed.
  const crumbs = breadcrumbTrail(doc);
  bc.innerHTML = crumbs.map((c, i) => `${i ? `<span class="sep">${uiIcon('chevron-right')}</span>` : ''}${c.entityId
    ? `<a href="#" class="crumb crumb-link" data-open-entity="${escapeHtml(c.entityId)}" title="Open ${escapeHtml(c.label || 'this')}'s record">${escapeHtml(c.label || '')}</a>`
    : `<span class="crumb">${escapeHtml(c.label || '')}</span>`}`).join(' ');

  // Rules Profile (design/adr/rules-profiles-multi-campaign.md): every
  // module-visibility/Storyboard-position decision below reads this one
  // value, computed once per render. Defense in depth against a stale
  // openDrawers/activeDrawer entry surviving a profile switch (a real
  // GATEABLE_MODULES id the NEW profile hides) — openDrawerTab() already
  // refuses to (re)open one, this prunes any that got in before the switch.
  const profile = store.getActiveProfile();
  openDrawers = openDrawers.filter((id) => isModuleVisible(profile, id));
  if (activeDrawer && !BUILTIN_POSITION_IDS.includes(activeDrawer) && activeDrawer !== 'faction-events' && !isModuleVisible(profile, activeDrawer)) {
    activeDrawer = openDrawers[openDrawers.length - 1] || null;
  }
  applyCampaignDefaultPanel(profile);

  const workspaceUi = buildDrawerUi();
  // Compact widths — phone AND tablet (design/UX-ROADMAP.md Steps 4/5):
  // Composer/Navigator render inside the drawer panel instead (as
  // permanently-pinned tabs, see the tab-strip computation below) —
  // .mc-workspace itself is hidden by CSS there, so skip populating it
  // rather than duplicating the same fields into two places in the DOM at
  // once.
  if (isCompactTab()) root.querySelector('[data-workspace]').innerHTML = '';
  else replaceWorkspacePreservingScroll(root.querySelector('[data-workspace]'), renderStoryboardGrid(doc, workspaceUi, profile));
  // A freshly-rendered Scene field textarea starts at its rows="1" default
  // regardless of how much text it holds — only typing into it fires the
  // 'input' event that would otherwise trigger autoGrowSceneField, so a
  // field that already holds a long value needs this one-time sizing pass
  // to open at its real height instead of waiting for the next keystroke.
  root.querySelectorAll('[data-scene-field]').forEach(autoGrowSceneField);
  // Same one-time sizing pass for the NPC scene-field popup/Location
  // Details sensory fields (direct follow-up request) — a freshly-rendered
  // textarea starts at rows="1" regardless of how much text it already
  // holds; only a live keystroke fires 'input', so a field loaded with a
  // long value needs this to open at its real height too.
  root.querySelectorAll('.oracle-field-textarea').forEach(autoGrowSceneField);
  // The Advisor aside always shows whatever content the active profile has
  // assigned to the 'advisor' Storyboard position — Co-Pilot by default,
  // but e.g. Party under the 5PFH profile (see renderPositionContent).
  const advisorContentId = resolvePositionContentId(profile, 'advisor');
  const advisorMeta = drawerMeta(advisorContentId) || DRAWER_META.advisor;
  root.querySelector('[data-copilot-body]').innerHTML = renderPositionContent(advisorContentId, doc, workspaceUi);
  const copilotTitleEl = root.querySelector('[data-copilot-title]');
  if (copilotTitleEl) copilotTitleEl.innerHTML = escapeHtml(advisorMeta.label) + (advisorContentId === 'colony' ? `<span class="card-head-extra">${timelineHeadExtra()}</span>` : '');
  if (copilotOpen && advisorSlotHidden(profile)) copilotOpen = false;
  if (activeDrawer === 'advisor' && advisorSlotHidden(profile)) activeDrawer = isCompactTab() ? 'composer' : (openDrawers[openDrawers.length - 1] || null);
  root.querySelector('[data-copilot]').dataset.open = String(copilotOpen);
  // Combat Initiative Tracker (direct request) — a completely separate,
  // independently-positioned DOM subtree from the drawer body/Composer/
  // Advisor, so it needs its own explicit refresh on every full render
  // too, not just its own local open/close/remove handlers, or an entity
  // edited elsewhere while it floats open would go stale.
  renderCombatTrackerPanel();

  const edge = root.querySelector('[data-edge]');
  edge.innerHTML = computeVisibleEdgeOrder(profile).map((id) => {
    if (id === 'advisor-toggle') return `<button data-toggle-copilot aria-expanded="${(isCompactTab() || openDrawers.length) ? activeDrawer === 'advisor' : copilotOpen}" title="${escapeHtml(advisorMeta.label)}"><span class="glyph">${iconText(advisorMeta.glyph)}</span><b>${escapeHtml(advisorMeta.label)}</b></button>`;
    // Faction Events (docs/adr/0031/0032) is an ordinary DRAWERS entry now
    // (see renderDrawer()'s switch) — special-cased ONLY because opening it
    // also narrows Cast's own type filter to Faction (see the click
    // handler), so it needs its own button attribute instead of the plain
    // data-drawer-open every other tile below uses.
    if (id === 'faction-events') {
      const d = drawerMeta('faction-events');
      // U4: the one attention badge, with the pending-decision count.
      const att = doc ? factionAttention(doc) : null;
      return `<button data-toggle-faction-events aria-expanded="${activeDrawer === 'faction-events'}" title="${factionEventsDockedInWhere ? 'Factions — the event log is docked in the WHERE tab' : `Factions — overview, directory, web, plans and history${att && att.reason ? ` · ${escapeHtml(att.reason)}` : ''}`}"><span class="glyph">${iconText(d.glyph)}</span><b>${d.label}</b>${attentionBadge(att, { compact: true })}${factionEventsDockedInWhere ? ' <span class="dim small">(in WHERE)</span>' : ''}</button>`;
    }
    const d = drawerMeta(id);
    if (!d) return '';
    return `<button data-drawer-open="${d.id}" aria-expanded="${activeDrawer === d.id}" title="${d.label}">
      <span class="glyph">${iconText(d.glyph)}</span><b>${d.label}</b>
    </button>`;
  }).join('');

  // Party/Colony/Journal's own small tab group in the header ("USER
  // CHANGES" QoL batch) — same [data-drawer-open] routing as the edge nav
  // above (onClick doesn't care which container it lives in), just a
  // compact horizontal button instead of the edge nav's icon tile.
  const headerTabs = root.querySelector('[data-header-drawer-tabs]');
  if (headerTabs) {
    headerTabs.innerHTML = computeVisibleHeaderOrder(profile).map((id) => {
      const d = drawerMeta(id);
      if (!d) return '';
      return `<button class="btn ghost sm" data-drawer-open="${d.id}" aria-expanded="${activeDrawer === d.id}" title="${d.label}"><span class="glyph">${iconText(d.glyph)}</span> <span class="btn-label">${d.label}</span></button>`;
    }).join('');
  }

  // Campaign switcher (direct follow-up request) — same "rebuilt fresh
  // every render, shown/hidden via the hidden attribute" shape as the
  // header tabs above; no position:fixed viewport-math needed (unlike
  // .settings-menu below) since this button never relocates into .mc-edge.
  const campaignSwitcherEl = root.querySelector('[data-campaign-switcher-menu]');
  if (campaignSwitcherEl) {
    campaignSwitcherEl.hidden = !campaignSwitcherOpen;
    if (campaignSwitcherOpen) {
      const campaigns = store.listCampaigns();
      campaignSwitcherEl.innerHTML = `
        <div class="campaign-switcher-list">
          ${campaigns.map((c) => `
            <div class="campaign-switcher-row${c.active ? ' active' : ''}">
              <span class="campaign-switcher-row-title">${escapeHtml(c.title)}</span>
              ${c.active ? '<span class="chip sm">Active</span>' : `<button type="button" class="btn ghost sm" data-campaign-switch="${escapeHtml(c.id)}">Switch</button>`}
            </div>`).join('')}
        </div>
        <button type="button" class="btn ghost sm campaign-switcher-new" data-campaign-switcher-new>+ Start New Campaign</button>`;
    }
  }

  paintSyncIndicators();
  fitHeaderToOneRow(root);
  pinCockpitTop();

  const settingsMenuEl = root.querySelector('[data-settings-menu]');
  if (settingsMenuEl) {
    settingsMenuEl.hidden = !settingsMenuOpen;
    const toggleBtn = root.querySelector('[data-settings-menu-toggle]');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(settingsMenuOpen));
    // Built fresh each time it opens, so the account and sync lines are
    // current. position:fixed (styles/cockpit.css's comment on
    // .settings-menu explains why: no ancestor's overflow can clip it),
    // anchored under the logo from its real on-screen position.
    if (settingsMenuOpen) {
      settingsMenuEl.innerHTML = brandMenuHtml();
      if (toggleBtn) {
        const rect = toggleBtn.getBoundingClientRect();
        settingsMenuEl.style.left = `${Math.max(4, rect.left)}px`;
        settingsMenuEl.style.right = '';
        settingsMenuEl.style.top = `${rect.bottom + 4}px`;
        settingsMenuEl.style.bottom = '';
      }
    }
  }

  const aboutEl = root.querySelector('[data-about-overlay]');
  if (aboutEl) {
    aboutEl.hidden = !aboutOpen;
    if (aboutOpen) {
      const buildEl = aboutEl.querySelector('[data-about-build]');
      if (buildEl) buildEl.textContent = `v${BUILD.version} — ${BUILD.label}`;
    }
  }

  // D&D 5e PDF import's own review step (direct request, phase 4) — PDF
  // field extraction is inherently fuzzy, so nothing from a parsed PDF
  // ever gets written to the campaign until the GM confirms it here; see
  // renderDnd5eImportReviewOverlay below and the data-dnd5e-import-confirm/
  // -cancel click handlers.
  renderDnd5eImportReviewOverlay();

  // The doc viewer (below) and the main drawer are mutually exclusive
  // (docs/adr/0032: "just tab groups," never two panels sharing the
  // viewport at once) — a document open takes over the full panel width;
  // closing its last open tab (or it never having one) returns to the
  // normal drawer tab-stack.
  const docViewerOpenTabs = (doc.documents && doc.documents.openTabs) || [];
  const compact = isCompactTab();
  // Compact widths — phone AND tablet (design/UX-ROADMAP.md Steps 4/5):
  // Composer/Navigator/Advisor are ALWAYS pinned tabs there (see
  // PINNED_TAB_IDS below) — the drawer panel is the only way the
  // Storyboard is reachable at all at this tier, so it's always considered
  // "open" (never gated on a real drawer being pinned) and never starts
  // with nothing active.
  if (compact && !activeDrawer) activeDrawer = 'composer';
  const drawer = root.querySelector('[data-drawer]');
  // A map can widen over two (Navigator) or all three Storyboard sections.
  // The Oracle panel with its Table switch on takes the next section too,
  // for the table list beside it.
  const oracleWide = activeDrawer === 'oracle' && !!(doc.settings && doc.settings.oracleTableView);
  // A slot tab widens as the map that fills it (see headExtraForDrawer).
  const activeContent = activeDrawer ? resolveSlotContentId(activeDrawer, store.getActiveProfile()) : activeDrawer;
  const span = !compact && !anchoredPanels.includes(activeDrawer)
    ? (MAXIMIZABLE_MAPS.includes(activeContent) ? mapSpan(activeContent) : oracleWide ? 2 : 1)
    : 1;
  drawer.classList.toggle('drawer-battlemap', activeContent === 'battlemap');
  drawer.classList.toggle('drawer-span-2', span === 2);
  drawer.classList.toggle('drawer-span-3', span === 3);
  // drawerCollapsed ("peek behind the drawer") is ignored at compact
  // widths — there is nothing behind it to peek at once .mc-workspace is
  // hidden there.
  //
  // A document open used to force the WHOLE drawer panel closed
  // (including its own tab strip) on every screen size — direct follow-up
  // request: on compact widths that's still correct (the doc viewer IS
  // the tab-menu's content there, no room to show both side by side), but
  // on desktop/tablet the drawer panel — tabs included — now stays
  // reachable even while a document is open; the doc viewer narrows to
  // sit beside it instead of covering it (below), so a GM can still
  // switch back to Cast/Guide/etc. without first closing the PDF.
  drawer.dataset.open = String(compact ? docViewerOpenTabs.length === 0 : (openDrawers.length > 0) && !drawerCollapsed);
  // Desktop-only (styles/cockpit.css): hides the Advisor's own standalone
  // panel while a real drawer covers/replaces it, since its content is
  // reachable from the tab strip instead now (design/UX-ROADMAP.md Step 3).
  root.querySelector('.cockpit').classList.toggle('has-open-drawer', openDrawers.length > 0);
  const titleEl = drawer.querySelector('[data-drawer-title]');
  const titleEntity = entityForDrawer(doc, activeDrawer);
  titleEl.classList.toggle('drawer-title-entity', !!titleEntity);
  if (titleEntity) titleRowForEntity(titleEl, doc, titleEntity);
  else titleEl.textContent = titleForDrawer(doc, activeDrawer, profile);
  // A pinned tab can't be closed, so it shows no close button.
  const closeBtn = drawer.querySelector('[data-close-drawer]');
  if (closeBtn) closeBtn.hidden = !openDrawers.includes(activeDrawer);
  // Direct follow-up request: "make the Campaign and Party headers of
  // those respective panels toggle the section headers to open or close
  // on their respective panels" — revives the title-as-toggle affordance
  // (Cast's own version of this is long gone, per the comment this
  // replaced) scoped to just these two, where CAMPAIGN_SECTION_KEYS/
  // PARTY_SECTION_KEYS give the click handler something real to toggle.
  const toggleSections = activeDrawer === 'colony' ? CAMPAIGN_SECTION_KEYS : activeDrawer === 'party' ? PARTY_SECTION_KEYS : null;
  titleEl.classList.toggle('drawer-title-toggle', !!toggleSections);
  titleEl.title = toggleSections ? (areAllSectionsCollapsed(toggleSections) ? 'Expand all sections' : 'Collapse all sections') : '';
  // Direct follow-up request: every drawer, and the Advisor panel/grid
  // column, are the SAME width as Cast, for UX consistency (and so their
  // left edges align exactly, a real reported misalignment) — one shared
  // --drawer-w token, declared once at :root (tokens.css) and read by
  // both .mc-drawer's own width AND .cockpit's grid-template-columns, so
  // there's nothing left to set per-render here. doc.drawers.widths' old
  // per-drawer overrides (its own keys didn't even match today's drawer
  // ids — 'entities' isn't 'cast' or 'entity-detail') are no longer read
  // at all; left inert in the schema per migration rule 5.
  const drawerHeadExtra = drawer.querySelector('[data-drawer-head-extra]');
  // Redrawn only when it changes: a blur-triggered save of the title-row
  // name re-renders between mousedown and click on 💾, and replacing the
  // button there would swallow the click.
  if (drawerHeadExtra) {
    const headHtml = headExtraForDrawer(activeDrawer);
    if (drawerHeadExtra.__src !== headHtml) { drawerHeadExtra.innerHTML = headHtml; drawerHeadExtra.__src = headHtml; }
  }
  // Tab strip — same pattern as the doc viewer's own tabs below: one pinned
  // drawer per tab, click to switch, ✕ to close without needing to make it
  // active first. No anchor icon (docs/adr/0032 removed the second,
  // side-by-side panel this used to pin a tab into — every tab is a
  // full-width switch now).
  //
  // Two different pinning rules share this one strip (design/UX-ROADMAP.md
  // Steps 3 and 4/5): at compact widths (phone AND tablet), Composer/
  // Navigator/Advisor are ALWAYS present, permanently pinned, unclosable —
  // real opened drawers (Guide, Oracle, ...) follow behind them. On
  // desktop, only the Advisor rides along this way, and only once a real
  // drawer is pinned open (its own standalone panel, .mc-copilot, is
  // hidden by CSS at that point, .cockpit.has-open-drawer, desktop tier
  // only). None of the pinned ids are ever part of `openDrawers` itself
  // (never individually closed/reordered) — computed fresh for this
  // render, never persisted.
  const PINNED_TAB_IDS = ['composer', 'navigator', 'advisor'];
  const hideAdvisorTab = advisorSlotHidden(profile);
  const tabIds = (compact
    ? [...PINNED_TAB_IDS, ...openDrawers]
    : (openDrawers.length ? [...openDrawers, 'advisor'] : [])).filter((id) => !(hideAdvisorTab && id === 'advisor'));
  // The tab a nav button brought forward (e.g. Party, even while it fills a
  // Storyboard position) leads the strip.
  if (navbarFrontId && tabIds.includes(navbarFrontId)) tabIds.splice(0, tabIds.length, navbarFrontId, ...tabIds.filter((x) => x !== navbarFrontId));
  const drawerTabsEl = root.querySelector('[data-drawer-tabs]');
  drawerTabsEl.hidden = compact ? false : tabIds.length < 2;
  drawerTabsEl.innerHTML = (!compact && tabIds.length < 2) ? '' : (
    `<div class="drawer-tabs-scroll">${tabIds.map((id) => {
      // Pinned slot ids resolve through the active profile to whatever
      // content actually fills them (design/adr/rules-profiles-multi-campaign.md) — the tab reads
      // "Colony" under a profile that put Colony in the Composer slot,
      // not the fixed "Composer" slot name.
      const m = entityTabMeta(doc, id) || drawerMeta(resolveSlotContentId(id, profile));
      const pending = id === 'advisor' && resolveSlotContentId('advisor', profile) === 'copilot' && hasPendingAdvisorDecision(doc);
      const pinned = PINNED_TAB_IDS.includes(id);
      const close = pinned ? '' : `<span class="drawer-tab-close" data-drawer-tab-close="${id}" aria-hidden="true">${uiIcon('x')}</span>`;
      // Panel anchoring (direct follow-up request) — desktop/tablet only:
      // at compact widths there's no separate Storyboard area to anchor
      // INTO (Composer/Navigator are just two more tabs in this same
      // strip there), so the control would have nothing meaningful to do.
      // Only ever the "⛶ anchor it" state here — an ALREADY-anchored id
      // is never in tabIds at all (toggleAnchorPanel removes it from
      // openDrawers, which is exactly what tabIds is built from, a few
      // lines up), so this button never needs its own un-anchor state;
      // that control lives on the Storyboard card itself instead
      // (renderStoryboardGrid's own data-storyboard-unanchor).
      const anchorBtn = (pinned || compact) ? '' : `<span class="drawer-tab-anchor" data-drawer-tab-anchor="${id}" title="Anchor over the Storyboard (Encounter/Navigator)" aria-hidden="true">${uiIcon('expand')}</span>`;
      return `<button class="drawer-tab ${id === activeDrawer ? 'active' : ''} ${pending ? 'pending' : ''}" data-drawer-tab="${id}" aria-keyshortcuts="${[pinned ? '' : 'Delete', anchorBtn ? 'Shift+Enter' : ''].filter(Boolean).join(' ')}"${id === activeDrawer ? ' aria-current="true"' : ''} title="${m ? m.label : id}${pending ? ' — a decision is waiting' : ''}">
        <span class="glyph">${m ? iconText(m.glyph) : ''}</span><span class="drawer-tab-label">${m ? m.label : id}${pending ? ` ${uiIcon('star')}` : ''}</span>
        ${anchorBtn}
        ${close}
      </button>`;
    }).join('')}</div>
    ${compact ? '' : `<button class="drawer-tabs-collapse" data-drawer-collapse title="Hide the drawer (keeps its tabs open — click the floating icon to bring it back)" aria-label="Hide drawer">${uiIcon('chevron-down')}</button>`}
    ${openDrawers.length ? `<button class="drawer-tabs-close-all" data-close-all-drawers title="Close all open tabs" aria-label="Close all open tabs">${uiIcon('x')}</button>` : ''}`
  );
  // Past two rows the strip scrolls: keep the open tab in sight.
  const openTabEl = drawerTabsEl.querySelector('.drawer-tab.active');
  if (openTabEl) {
    const strip = openTabEl.parentElement;
    const over = openTabEl.getBoundingClientRect().bottom - strip.getBoundingClientRect().bottom;
    if (over > 0) strip.scrollTop += over;
  }
  // No collapse-to-peek-behind at compact widths (above) — there's nothing
  // behind the drawer to peek at once .mc-workspace is hidden there (Steps
  // 4/5), so the restore icon has nothing to restore either.
  const restoreBtn = root.querySelector('[data-drawer-restore]');
  if (restoreBtn) restoreBtn.hidden = compact || !(drawerCollapsed && openDrawers.length > 0);
  renderDrawerBody();

  const viewer = root.querySelector('[data-doc-viewer]');
  const openTabs = docViewerOpenTabs;
  viewer.hidden = openTabs.length === 0;
  if (!openTabs.length) closePdf();
  // Narrow the viewer to sit beside the (now-still-visible, see above)
  // drawer panel instead of covering it, desktop/tablet only — the same
  // --drawer-w token (tokens.css) the drawer's own width and the Advisor
  // grid column both use, so its edge meets theirs with no gap or overlap.
  // Reset to the CSS default (full width to the edge nav) the moment
  // there's nothing to share space with.
  viewer.style.right = (!compact && openTabs.length > 0 && openDrawers.length > 0 && !drawerCollapsed)
    ? `calc(var(--edge-w) + min(var(--drawer-w, 420px), 88vw))`
    : '';
  // "Right-two-section" position (direct follow-up request, design/adr/
  // rules-profiles-multi-campaign.md) — a doc opened from Colony's Turn
  // Step text overlaps Navigator+Advisor (positions 2/3) instead of the
  // default full width, leaving Composer (position 1, Colony under 5PFH)
  // visible to read rules in tandem with it. No CSS token marks exactly
  // where Composer ends and Navigator begins (.storyboard-grid's two
  // columns are `1fr 1fr`, not a fixed fraction of the viewport), so this
  // measures the real boundary — same "compute it in JS" approach the
  // `right` narrowing just above already uses — falling back to the CSS
  // default (left:0) if the grid isn't there (compact widths already
  // excluded via !compact, matching the confirmed phone fallback) or has
  // no first card yet.
  viewer.style.left = '';
  if (!compact && docViewerRightSection && openTabs.length) {
    const firstCard = root.querySelector('.storyboard-grid > *:first-child');
    if (firstCard) viewer.style.left = `${Math.round(firstCard.getBoundingClientRect().right)}px`;
  }
  if (openTabs.length) {
    const activeTab = doc.documents.activeTab && openTabs.includes(doc.documents.activeTab)
      ? doc.documents.activeTab : openTabs[openTabs.length - 1];
    viewer.querySelector('[data-doc-viewer-tabs]').innerHTML = openTabs.map((key) => {
      const resolved = resolveDocumentTab(doc, key);
      const title = resolved ? resolved.title : 'Document';
      return `<button class="doc-viewer-tab ${key === activeTab ? 'active' : ''}" data-doc-viewer-tab="${escapeHtml(key)}" title="${escapeHtml(title)}">
        <span class="doc-viewer-tab-title">${escapeHtml(title)}</span>
        <span class="doc-viewer-tab-close" data-doc-viewer-tab-close="${escapeHtml(key)}" aria-label="Close tab">${uiIcon('x')}</span>
      </button>`;
    }).join('');

    const resolvedActive = resolveDocumentTab(doc, activeTab);
    const frame = viewer.querySelector('[data-doc-viewer-frame]');
    const empty = viewer.querySelector('[data-doc-viewer-empty]');
    // A doc backed by an IndexedDB blob — a Reference Library entry with an
    // imported blob (the bulk-transferred/portable form, preferred over its
    // local assets/docs/ path since it's guaranteed present on THIS machine
    // regardless of what's on disk), or a "lib" personal document added via
    // Import File(s) (which has no other src at all) — resolves through the
    // same blob store either way. IndexedDB is local and fast, so this is a
    // one-time-per-tab check (cached in docBlobCheckedKeys), not a
    // "Loading…" state the way the old remote-fetch mechanism needed —
    // nothing to wait on visibly.
    let activeSrc = resolvedActive && resolvedActive.src;
    let pendingBlob = false;
    const blobKey = resolvedActive && activeTab && activeTab.startsWith('ref:') && resolvedActive.kind === 'ref'
      ? activeTab.slice('ref:'.length)
      : (resolvedActive && resolvedActive.kind === 'lib' ? resolvedActive.blobKey : null);
    if (blobKey) {
      if (!docBlobCheckedKeys.has(blobKey)) {
        docBlobCheckedKeys.add(blobKey);
        store.getDocBlob(blobKey).then((blob) => {
          if (blob) { docBlobUrls.set(blobKey, URL.createObjectURL(blob)); render(); }
        });
      }
      if (docBlobUrls.has(blobKey)) {
        activeSrc = resolvedActive.page ? `${docBlobUrls.get(blobKey)}#page=${resolvedActive.page}` : docBlobUrls.get(blobKey);
      } else if (refDocBlobKeys.has(blobKey)) {
        // refDocBlobKeys (despite the name, every doc-blob-store key, ref
        // AND lib — populated by store.listDocBlobKeys(), refreshed right
        // after every import) already confirms a blob exists for this key;
        // its object URL just hasn't resolved THIS tick yet. Don't race
        // that against `resolvedActive.src` (a local assets/docs/ path
        // that may well be absent on this machine, or deliberately absent
        // on the deployed site) — show nothing for this one instant rather
        // than briefly loading a broken fallback the async blob check
        // would otherwise immediately replace anyway (the actual reported
        // bug: a freshly-imported doc still flashed a dead 404 first).
        activeSrc = null;
        pendingBlob = true;
      }
    }
    // A PDF is drawn by GMAtlas's own viewer (ui/pdfViewer.js): search, and
    // no download button, on every platform. Anything else, or a PDF that
    // PDF.js cannot open, uses the browser's own viewer in the frame.
    const pdfHost = viewer.querySelector('[data-doc-pdf-host]');
    const pdfUrl = activeSrc ? activeSrc.split('#')[0] : '';
    const ownPdf = !!(activeSrc && resolvedActive && resolvedActive.isPdf && canViewPdf() && !pdfViewFailed.has(pdfUrl));
    if (ownPdf) {
      frame.hidden = true;
      frame.removeAttribute('src');
      lastDocViewerSrc = null;
      empty.hidden = true;
      pdfHost.hidden = false;
      showPdf(pdfHost, activeSrc, { page: resolvedActive.page }).then((ok) => {
        if (ok) return;
        pdfViewFailed.add(pdfUrl);
        render();
      });
    } else {
      pdfHost.hidden = true;
      if (isPdfShown(pdfHost)) closePdf();
    }
    if (ownPdf) {
      // drawn above
    } else if (activeSrc) {
      frame.hidden = false;
      empty.hidden = true;
      if (lastDocViewerSrc !== activeSrc) {
        // Two mentions of the SAME document at different pages (docs/adr's
        // @[Name#12] vs @[Name#45]) resolve to a src differing only in its
        // #page=N fragment — a browser's built-in PDF viewer doesn't
        // reliably jump to the new page when an iframe's src is reassigned
        // to a URL that differs ONLY by fragment (it isn't always treated
        // as a real navigation the way a differing path/query is). Loading
        // a genuinely fresh iframe (loadDocViewerFrame's own comment —
        // this used to be a blank-then-defer reload trick on the SAME
        // element, replaced after it proved unreliable on a real device)
        // makes clicking the second mention actually jump, not just
        // silently update the src attribute with no visible effect.
        loadDocViewerFrame(frame, activeSrc);
      }
    } else {
      // A resolved 'lib' entry with no dataUrl means the file never actually
      // saved (e.g. an old campaign that predates store.js's quota-rollback
      // fix) — show a message instead of a blank iframe. A confirmed-
      // present blob whose object URL just hasn't resolved yet this tick
      // (pendingBlob, see above) gets a neutral loading message instead —
      // it's about to render, not actually broken.
      frame.hidden = true;
      frame.removeAttribute('src');
      empty.hidden = false;
      // An upload whose bytes are on another device (synced, or from an
      // export without its files): its link is fine, only the file is
      // missing here (roadmap 6.2). Built once per document, so a re-render
      // never swaps out the file input while its picker is open.
      const missingDocId = !pendingBlob && resolvedActive && resolvedActive.kind === 'lib' && blobKey && !resolvedActive.src
        && refDocBlobKeysLoaded && !refDocBlobKeys.has(blobKey) ? activeTab.slice('lib:'.length) : null;
      if (missingDocId) {
        if (empty.dataset.missingFor !== missingDocId) {
          empty.dataset.missingFor = missingDocId;
          empty.innerHTML = `<div class="doc-missing-card">
            <p><strong>${escapeHtml(resolvedActive.title)}</strong> isn’t on this device yet.</p>
            <p class="dim small">The document is part of this campaign, but its file was added on another device. Import the same file here and it fills in.</p>
            <label class="btn">Import file…<input type="file" hidden data-doc-missing-import="${escapeHtml(missingDocId)}"></label>
          </div>`;
        }
      } else {
        delete empty.dataset.missingFor;
        empty.textContent = pendingBlob
          ? `Loading "${resolvedActive.title}"…`
          : resolvedActive
            ? `"${resolvedActive.title}" couldn't be loaded — it may have failed to save (browser storage limits). Try re-adding it, or for large rulebooks add the PDF to assets/docs/ and rebuild.`
            : 'This document is no longer available.';
      }
      lastDocViewerSrc = null;
    }
  }

  renderSearchOverlay();
  renderEntityPickerOverlay();
  renderDiceRollOverlay();
  syncBattlemapVideos();
  syncRememberedTocs();
  // A rules profile whose rulebook was never read for its character terms
  // is read once, in the background (ui/rulebookScan.js).
  maybeScanRulebookTerms(store, toast);
  maybeScanRulebookTables(store, toast);

  if (window.scrollX !== scrollX || window.scrollY !== scrollY) window.scrollTo(scrollX, scrollY);
  // A re-render just after revealComposerEncounter (the save it started
  // finishing) replaces the name field; focus it again unless the GM has
  // moved on to something else.
  if (composerNameFocusUntil > Date.now()) {
    const ae = document.activeElement;
    if (!ae || ae === document.body || !root.contains(ae)) focusComposerEncounterName(false);
  }
}

// Lives outside the drawer/workspace update paths above since it's a
// header-level overlay, not a drawer — same "static skeleton, targeted
// update" approach as the doc viewer just above.
function renderSearchOverlay() {
  const overlay = root && root.querySelector('[data-search-overlay]');
  if (!overlay) return;
  overlay.hidden = !searchOpen;
  const doc = store.get();
  const filtersEl = overlay.querySelector('[data-search-filters]');
  if (filtersEl) filtersEl.innerHTML = searchOpen ? renderSearchFilters(doc, searchFilters) : '';
  const resultsEl = overlay.querySelector('[data-search-results]');
  if (resultsEl) resultsEl.innerHTML = searchOpen ? renderSearchPanel(doc, searchQuery, refDocBlobKeys, { filters: searchFilters, recent: recentIds(doc.meta && doc.meta.id) }) : '';
}

/** What commitEntityPickerPick above actually does once a candidate
 *  (existing or freshly created) has an id — pulled out of the old
 *  data-entity-picker-select click handler verbatim so BOTH picking an
 *  existing entity and the newer "+ Create New" button (which creates
 *  one, then wires it up the exact same way) share one implementation. */
// A brand-new NPC first gets its role's default statblock (Protagonist: the
// active profile's character sheet; Antagonist/Bystander: its Bestiary
// statblock) — store.get().settings, not d.settings, so the active Rules
// Profile's own Module wins over the raw doc's possibly-stale copy.
function addNpcToSceneRole(d, sceneId, npcId, role, justCreated) {
  let next = d;
  if (justCreated) {
    next = applyNewNpcRoleStatblock(next, npcId, role, store.get().settings);
    if (role === 'protagonist') next = syncCrewRosterWithParty(next);
  }
  // An NPC already in another group of this scene is never added twice.
  return placeSceneActor(next, sceneId, role === 'protagonist' || role === 'antagonist' ? role : 'bystander', npcId);
}

// The Actor lists the open picker should check against: the Encounter record
// being edited when the picker was opened from one, else the live scene.
function pickerActorScene(doc) {
  const scopeId = (entityPicker && entityPicker.encounterScope) || encounterScope;
  const rec = scopeId ? getEntity(doc, scopeId) : null;
  if (rec) return rec;
  const scenes = doc.scenes || [];
  return scenes[scenes.length - 1] || null;
}

function commitEntityPickerPick(picker, id) {
  if (!picker) return renderEntityPickerOverlay();
  // The Composer's Factions involved ＋, and an Encounter record's own.
  if (picker.entityType === 'composer-faction') return store.update((d) => addComposerFaction(d, id));
  if (picker.entityType === 'conflict-faction') return store.update((d) => addRelationship(d, picker.scope, id, 'involves', 'involves'));
  if (picker.entityType === 'faction-conflict-side') return store.update((d) => addConflictSide(d, picker.scope, id));
  if (picker.entityType === 'fx-face') return store.update((d) => addFactionFace(d, picker.scope, id));
  if (picker.entityType === 'where-faction-link') {
    // WHO's "+" on Factions active nearby (direct follow-up request,
    // replacing the old inline <select>) — links the picked faction to
    // the scope Location via a real located_at relationship (same
    // action the old dropdown's onChange took), and clears any stale
    // dismissal (scenes.js's removeSceneDismissedFaction) so a
    // deliberate re-add isn't immediately hidden again.
    const locationId = picker.scope;
    const sceneId0 = currentSceneId();
    return store.update((d) => {
      let next = addRelationship(d, id, locationId, 'Located At', 'located_at');
      if (sceneId0) next = removeSceneDismissedFaction(next, sceneId0, id);
      return next;
    });
  }
  if (picker.entityType === 'contract-patron') {
    // A Quest/Contract's patron "＋" (Navigator/Trade/Party contract rows) —
    // an NPC or a Faction; picker.scope is the contract (thread) id.
    return store.update((d) => updateContract(d, picker.scope, { patronId: id }));
  }
  if (picker.entityType === 'turnstep-map') {
    // Navigator workflow manager's map picker, existing-map branch — id's
    // own newId() prefix (bm_/hex_/dun_, each namespace unique) is enough
    // to know which real map object to fetch; never trusts the synthetic
    // icon-prefixed renderEntityPickerOverlay's own candidate list
    // used for display. Purely ephemeral (navigatorStepMapLink is never
    // persisted) — reassign + re-render directly, no store.update needed.
    const { slot, stepId } = picker.scope || {};
    const doc = store.get();
    const mapType = id.startsWith('bm_') ? 'battlemap' : id.startsWith('hex_') ? 'hexcrawl' : id.startsWith('dun_') ? 'dungeoncrawl' : null;
    const map = mapType === 'battlemap' ? getBattlemap(doc, id) : mapType === 'hexcrawl' ? getHexMap(doc, id) : mapType === 'dungeoncrawl' ? getDungeonMap(doc, id) : null;
    if (slot && map) navigatorStepMapLink = { ...navigatorStepMapLink, [slot]: { stepId, mapType, mapId: id, mapName: map.name } };
    return renderDrawerBody();
  }
  if (picker.entityType === 'hexcrawl-location') {
    const { mapId, q, r, kind } = picker.scope || {};
    return store.update((d) => setHexLocation(d, mapId, q, r, id, kind));
  }
  if (picker.entityType === 'dungeoncrawl-location') {
    const { mapId } = picker.scope || {};
    // Every floor of the dungeon shares its page, marked a 'dungeon' place.
    return store.update((d) => linkDungeonPage(d, mapId, id));
  }
  if (picker.entityType === 'dungeoncrawl-room') {
    const { mapId, x, y } = picker.scope || {};
    return store.update((d) => linkDungeonRoom(d, mapId, x, y, id));
  }
  if (picker.entityType === 'battlemap-building') {
    const { mapId } = picker.scope || {};
    return store.update((d) => linkBattlemapBuilding(d, mapId, id));
  }
  if (picker.entityType === 'hexcrawl-vertex-conflict') {
    // Linking an EXISTING Encounter — unlike data-hexcrawl-vertex-conflict-
    // create just above, this never ADDS the encounter-type tag: that's
    // specifically for a brand-new Encounter created FOR this corner, not
    // an existing one the GM is choosing to reuse (which may already
    // represent several other encounters, each with a different type).
    // Direct follow-up request: "update the encounter icon in the hex if
    // a different encounter is selected and assigned" — if the newly-
    // picked entity already carries one of HEXCRAWL_THREAT_ICONS' own
    // labels as a tag (e.g. it was originally created FOR some OTHER
    // corner via that same auto-tagging flow), the corner's own icon
    // updates to match what's actually now linked here, so the map glyph
    // never silently disagrees with the entity it points to. An entity
    // with no such tag (hand-created in Cast, or one whose type tag was
    // since removed) leaves the corner's existing icon alone rather than
    // guessing or resetting it to Unknown.
    const { mapId, q, r, vertexIndex } = picker.scope || {};
    const pickedEntity = getEntity(store.get(), id);
    const pickedTags = new Set((pickedEntity && pickedEntity.tags || []).map((t) => String(t).toLowerCase()));
    const matchedThreat = HEXCRAWL_THREAT_ICONS.find((t) => pickedTags.has(t.label.toLowerCase()));
    return store.update((d) => {
      let next = setHexVertexConflict(d, mapId, q, r, vertexIndex, id);
      if (matchedThreat) next = setHexThreat(next, mapId, q, r, vertexIndex, matchedThreat.key);
      return next;
    });
  }
  if (picker.entityType === 'party-vehicle' || picker.entityType === 'party-item' || picker.entityType === 'party-asset') {
    // Party's Shared Assets — unlike WHO's own 'asset' mode above, this
    // isn't scene-scoped (a Party Tracker's Shared Assets persist across
    // scenes), so it must NOT go through the currentSceneId() early
    // return below. "+ Item"/"+ Asset" (direct follow-up request) reuse
    // this exact same link — sharedAssetIds/addPartySharedAssetEntity
    // were already entity-type-agnostic (just a plain id reference), the
    // only thing that made this "vehicles only" before was the picker's
    // own candidate filter (renderEntityPickerOverlay, below).
    return store.update((d) => addPartySharedAssetEntity(d, id, { storage: !!picker.storage }));
  }
  if (picker.entityType === 'party-starship') {
    // Reached from BOTH Party's own "+ Select Starship" button AND the
    // Campaign panel's Starship-tab empty-thumbnail click (direct
    // follow-up request: "if a ship is not active... open a vehicle
    // selection list to first select the entity record" — same trigger
    // either way). "Have a prompt ask if this will be the Party's
    // starship" — a plain non-destructive-reassignment confirm, same
    // phrasing convention as the entity-type-change confirm above.
    const target = getEntity(store.get(), id);
    const prevId = store.get().party && store.get().party.starshipEntityId;
    const prev = prevId ? getEntity(store.get(), prevId) : null;
    const question = `Make "${target ? (target.name || 'Unnamed') : 'this entity'}" the Party's starship?${prev ? ` This replaces "${prev.name || 'Unnamed'}".` : ''}`;
    if (!window.confirm(question)) return renderEntityPickerOverlay();
    store.update((d) => setPartyStarship(d, id));
    return toast('Starship set');
  }
  if (picker.entityType === 'colony-crew') {
    // Colony's Crew Roster "+Crew" (direct follow-up request — "select
    // from available NPCs" instead of adding a blank row to fill in, and
    // removing the separate "+ Add NPC" quick-create shortcut) — not
    // scene-scoped (a colony's crew persists across scenes), same
    // posture as party-vehicle above.
    return store.update((d) => addCrewRow(d, { characterId: id }));
  }
  if (picker.entityType === 'combat-tracker') {
    // Combat Initiative Tracker's own "+" — same completeCombatTrackerAdd
    // the drag paths use (its own empty-tracker/#character bulk-load
    // confirm applies here too, for consistency regardless of how a
    // party member got added).
    completeCombatTrackerAdd(null, id);
    return;
  }
  if (picker.entityType === 'colony-crew-assign') {
    // Crew Roster's own per-row thumbnail (direct follow-up request —
    // replaces the old inline character <select>): assigns the picked
    // NPC to THIS existing row (picker.scope, the row id) instead of
    // creating a new one — the role dropdown next to it is untouched.
    return store.update((d) => updateCrewRow(d, picker.scope, { characterId: id }));
  }
  if (picker.entityType === 'what-conflict') {
    // WHAT's "+" (direct follow-up request: "adds a Conflict entity as
    // a chip under the Situation textbox") — context.what.entityIds is
    // the same generic array/addContextEntity every other context
    // question already has; not scene-scoped, since Situation itself
    // isn't either (a GM's attached Conflicts persist the same way).
    return store.update((d) => addContextEntity(d, 'what', id));
  }
  if (picker.entityType === 'colony-encounter') {
    // Colony's Lifeform Encounters row "+" (direct follow-up request) —
    // attaches the picked Lifeform entity to the row's own entityId, not
    // scene-scoped (the Encounters log persists across scenes like the
    // rest of Colony).
    return store.update((d) => updateColonyEncounter(d, picker.scope, { entityId: id }));
  }
  if (picker.mode === 'party-add-character') {
    // Party panel's header "＋" — not scene-scoped at all (Party is a
    // Cast-wide #character tag, same as the direct-create button this
    // replaced), so this must run BEFORE the sceneId guard just below,
    // which every OTHER NPC-role picker genuinely needs but this one
    // doesn't.
    return store.update((d) => syncCrewRosterWithParty(addEntityTag(d, id, 'character')));
  }
  // Direct follow-up request: WHO's Protagonist/Antagonist/Bystander
  // sections (and their "+" pickers) now render even before the first
  // scene exists — auto-start one here (the same continueStory the
  // Advisor's own "Continue Story" button triggers) rather than silently
  // no-op'ing, so picking/creating an NPC through one of those three (or
  // the header's own who-add-npc picker, which stashes a pick for the
  // SAME three roles) always actually lands somewhere. Scoped to just
  // those 4 modes — asset/location-current/system pickers (WHERE's own)
  // keep their original "needs an active scene already" behavior
  // unchanged, since nothing asked for those to auto-start one too.
  const npcRoleModes = picker.mode === 'protagonist' || picker.mode === 'antagonist' || picker.mode === 'bystander' || picker.mode === 'who-add-npc';
  let sceneId = currentSceneId();
  if (!sceneId && npcRoleModes) {
    store.update((d) => ((d.scenes && d.scenes.length) ? d : continueStory(d, { toJournal: false, genrePack: store.get().settings.genrePack })));
    sceneId = currentSceneId();
  }
  if (!sceneId) return renderEntityPickerOverlay();
  if (picker.entityType === 'asset') return store.update((d) => addSceneAsset(d, sceneId, id));
  if (picker.entityType === 'location-current') return store.update((d) => addSceneLocation(d, sceneId, id));
  if (picker.entityType === 'system') return store.update((d) => setSceneSystem(d, sceneId, id));
  if (picker.mode === 'protagonist' || picker.mode === 'antagonist' || picker.mode === 'bystander') {
    return store.update((d) => addNpcToSceneRole(d, sceneId, id, picker.mode, picker.justCreated));
  }
  if (picker.mode === 'who-add-npc') {
    // Don't commit to a role yet — stash the pick and let
    // renderEntityPickerOverlay's own pendingEntityId branch ask which
    // one, same for a freshly-created NPC (entityPickerCreateBtn's own
    // handler calls commitEntityPickerPick too) as for an existing one.
    entityPicker = { ...picker, pendingEntityId: id };
    return renderEntityPickerOverlay();
  }
  return renderEntityPickerOverlay();
}

// Direct follow-up request: "for any entity search list... include a
// button to add an entity of that type" — which ENTITY_TYPES value a
// brand-new entity should be created as, for each picker.entityType.
// 'hexcrawl-location'/'colony-encounter' aren't listed — they already had
// their own bespoke create row before this request (a plain create isn't
// enough for colony-encounter, which needs to roll stats too).
// Where a faction made while assigning factions to an Encounter starts its
// Home base (direct request, 2026-12-24): the Encounter's first Location.
// The Encounter is the record the picker was opened from (its form, or an
// Encounter's own Conflict list), else the Composer's for WHERE's faction link.
function encounterHomeFor(doc, picker) {
  if (!picker) return '';
  const encId = picker.encounterScope || (picker.entityType === 'conflict-faction' ? picker.scope : '');
  const rec = encId ? getEntity(doc, encId) : null;
  if (rec && rec.type === 'conflict') return encounterLocationIds(doc, rec)[0] || '';
  if (picker.entityType === 'where-faction-link') return (composerSnapshot(doc).locations[0] || {}).id || '';
  return '';
}

// What a picker's Create button makes; null for a picker that only picks.
const ENTITY_PICKER_CREATE_TYPE = {
  'where-faction-link': 'faction',
  'composer-faction': null,
  'hexcrawl-location': null,
  'colony-encounter': null,
  'hexcrawl-vertex-conflict': null,
  'turnstep-map': null,
  'conflict-faction': 'faction',
  'faction-conflict-side': 'faction',
  'fx-face': 'npc',
  'contract-patron': 'npc',
  'party-vehicle': 'asset',
  'party-item': 'item',
  'party-asset': 'asset',
  'party-starship': 'asset',
  'colony-crew': 'npc',
  'colony-crew-assign': 'npc',
  'combat-tracker': 'npc',
  'what-conflict': 'conflict',
  asset: 'asset',
  'location-current': 'location',
  system: 'location',
  'dungeoncrawl-location': 'location',
  'dungeoncrawl-room': 'location',
  'battlemap-building': 'location',
};
function entityPickerCreateType(picker) {
  if (!picker) return null;
  if (Object.prototype.hasOwnProperty.call(ENTITY_PICKER_CREATE_TYPE, picker.entityType)) return ENTITY_PICKER_CREATE_TYPE[picker.entityType];
  // The catch-all NPC-role pickers (protagonist/antagonist/bystander,
  // renderEntityPickerOverlay's own final else branch) all create an npc.
  return 'npc';
}

// The shared "+" entity picker (WHO's Actors/Assets + WHERE's Location
// details/System rows, workspace/index.js) — same static-
// skeleton/targeted-update shape as renderSearchOverlay above. Branches
// once on entityPicker.entityType: 'npc' candidates are scene Actors
// (with the same exclude-already-on-this-list + tag-filter rules as
// before); 'location' candidates are Locations tagged #colony/#district
// to match the picked row, excluding the Location being edited itself;
// 'asset' candidates are every #asset-TYPE entity not already in the
// scene's Assets present list.
function renderEntityPickerOverlay() {
  const overlay = root && root.querySelector('[data-entity-picker-overlay]');
  if (!overlay) return;
  overlay.hidden = !entityPicker;
  const resultsEl = overlay.querySelector('[data-entity-picker-results]');
  if (!resultsEl) return;
  if (!entityPicker) { resultsEl.innerHTML = ''; return; }
  const doc = store.get();
  // WHO header's "🧑＋ Add NPC" (direct bug report: it used to create a
  // blank NPC directly, bypassing the picker entirely) — a two-step
  // picker: pick/create the NPC first (the generic candidate-list step
  // below, entityPicker.mode === 'who-add-npc'), then — once
  // commitEntityPickerPick has stashed the chosen id as pendingEntityId —
  // this second step asks WHICH scene role to add them as, rather than
  // silently defaulting to one (direct follow-up answer: "ask me each
  // time via the picker itself").
  if (entityPicker.mode === 'who-add-npc' && entityPicker.pendingEntityId) {
    const pendingNpc = getEntity(doc, entityPicker.pendingEntityId);
    resultsEl.innerHTML = `
      <p class="dim small">Add ${escapeHtml((pendingNpc && pendingNpc.name) || 'this NPC')} to the current scene as:</p>
      <button type="button" class="entity-picker-row" data-who-add-npc-role="protagonist">Protagonist</button>
      <button type="button" class="entity-picker-row" data-who-add-npc-role="antagonist">Antagonist</button>
      <button type="button" class="entity-picker-row" data-who-add-npc-role="bystander">Bystander</button>
      <button type="button" class="entity-picker-row entity-picker-row-remove" data-entity-picker-close>Cancel</button>`;
    return;
  }
  // Party's Shared Assets "+" (direct follow-up request, see the
  // data-entity-picker-open parse above for the full story) — asks which
  // kind FIRST, then swaps to that kind's own already-existing mode
  // (data-party-shared-asset-kind's click handler below) rather than
  // showing a candidate list of its own.
  if (entityPicker.mode === 'party-shared-asset') {
    resultsEl.innerHTML = `
      <p class="dim small">Add a Shared Asset as:</p>
      <button type="button" class="entity-picker-row" data-party-shared-asset-kind="vehicle">${uiIcon('car')} Vehicle</button>
      <button type="button" class="entity-picker-row" data-party-shared-asset-kind="item">${uiIcon('package')} Item</button>
      <button type="button" class="entity-picker-row" data-party-shared-asset-kind="asset">${uiIcon('backpack')} Asset</button>
      <button type="button" class="entity-picker-row entity-picker-row-remove" data-entity-picker-close>Cancel</button>`;
    return;
  }
  const query = (entityPicker.query || '').trim().toLowerCase();
  let candidates; let emptyMessage;
  // Set only for a Protagonist/Antagonist picker: its Bestiary column.
  let bestiaryColumn = null;
  if (entityPicker.entityType === 'asset') {
    const scenes = doc.scenes || [];
    const scene = scenes[scenes.length - 1];
    const excludeIds = scene ? new Set(scene.assetIds || []) : new Set();
    candidates = listEntities(doc, ['asset']).filter((a) => !excludeIds.has(a.id));
    emptyMessage = 'No Asset entities yet — add one in Entities first.';
  } else if (entityPicker.entityType === 'party-vehicle') {
    // Party's Shared Assets "+Vehicle" — Asset entities tagged #vehicle
    // (the same tag Vehicle Statblock's own add-choice, drawers/index.js,
    // already keys off), excluding ones already linked.
    const excludeIds = new Set([...((doc.party && doc.party.sharedAssetIds) || []), ...((doc.party && doc.party.storageAssetIds) || [])]);
    candidates = listEntities(doc, ['asset']).filter((a) => (a.tags || []).includes('vehicle') && !excludeIds.has(a.id));
    emptyMessage = 'No #vehicle Asset entities yet — add one in Entities (type Asset, tag #vehicle) first.';
  } else if (entityPicker.entityType === 'party-item') {
    // Party's Shared Assets "+Item" (direct follow-up request) — every
    // Item entity not already linked.
    const excludeIds = new Set([...((doc.party && doc.party.sharedAssetIds) || []), ...((doc.party && doc.party.storageAssetIds) || [])]);
    candidates = listEntities(doc, ['item']).filter((it) => !excludeIds.has(it.id));
    emptyMessage = 'No Item entities yet — add one in Entities first.';
  } else if (entityPicker.entityType === 'party-asset') {
    // Party's Shared Assets "+Asset" (direct follow-up request) — every
    // Asset entity NOT already reachable via "+Vehicle" above (its own
    // #vehicle-tagged subset), so the two buttons' candidate pools never
    // overlap; excludes ones already linked, same as every sibling button.
    const excludeIds = new Set([...((doc.party && doc.party.sharedAssetIds) || []), ...((doc.party && doc.party.storageAssetIds) || [])]);
    candidates = listEntities(doc, ['asset']).filter((a) => !(a.tags || []).includes('vehicle') && !excludeIds.has(a.id));
    emptyMessage = 'No non-vehicle Asset entities yet — add one in Entities first.';
  } else if (entityPicker.entityType === 'party-starship') {
    // Party's Starship section, and the Campaign panel's Starship-tab
    // empty-thumbnail (direct follow-up request — same trigger, same
    // picker) — every #vehicle Asset entity; unlike party-vehicle above,
    // NOT excluding the current starship (re-picking the same one, or
    // moving it to a different vehicle, both go through this same list —
    // only one entity may ever hold #starship, enforced by
    // setPartyStarship itself, not by hiding candidates here).
    candidates = listEntities(doc, ['asset']).filter((a) => (a.tags || []).includes('vehicle'));
    emptyMessage = 'No #vehicle Asset entities yet — add one in Entities (type Asset, tag #vehicle) first.';
  } else if (entityPicker.entityType === 'colony-crew' || entityPicker.entityType === 'colony-crew-assign') {
    // Colony's Crew Roster "+Crew" (adds a new row) AND its per-row
    // thumbnail (direct follow-up request — assigns an existing row) share
    // the same pool: every NPC not already assigned to SOME crew row. The
    // row being assigned (colony-crew-assign's own scope) is only ever
    // reachable while its own characterId is empty (the thumbnail only
    // opens this picker in its unassigned "+" state), so it never
    // contributes to assignedIds itself — no self-exclusion needed.
    const assignedIds = new Set(listCrewRows(doc).map((r) => r.characterId).filter(Boolean));
    candidates = listEntities(doc, ['npc']).filter((n) => !assignedIds.has(n.id));
    emptyMessage = 'No available NPCs — every NPC is already assigned, or add one in Entities first.';
  } else if (entityPicker.entityType === 'combat-tracker') {
    // Combat Initiative Tracker's own "+" (direct follow-up request: "a
    // filtered list of #characters, #NPC, and #lifeform entities") —
    // #character is always a tagged subset of type 'npc' in this app
    // (hasCharacterTag, statblocks.js), so "type npc or type lifeform"
    // already covers all three named categories; excludes entities
    // already in the tracker, same exclusivity convention every other
    // picker here already uses.
    const trackedIds = new Set(listCombatTrackerEntries(doc).map((e) => e.entityId));
    candidates = listEntities(doc).filter((n) => (n.type === 'npc' || n.type === 'lifeform') && !trackedIds.has(n.id));
    emptyMessage = 'No available Characters, NPCs, or Lifeforms — everyone is already in the tracker, or add one in Entities first.';
  } else if (entityPicker.entityType === 'what-conflict') {
    // WHAT's "+" — every Conflict entity not already attached, direct
    // follow-up request.
    const attachedIds = new Set((doc.context.what && doc.context.what.entityIds) || []);
    candidates = listEntities(doc, ['conflict']).filter((c) => !attachedIds.has(c.id));
    emptyMessage = 'No available Encounters — add one in Entities first.';
  } else if (entityPicker.entityType === 'colony-encounter') {
    // Colony's Lifeform Encounters row thumbnail/header dice roller — every
    // #lifeform entity (listLifeformEncounters also catches legacy
    // #lifeform-TAGGED entities, not just type: 'lifeform'), INCLUDING one
    // already assigned to another row (direct follow-up request: "allow
    // reuse of lifeform entities on the Lifeform Encounters" — the real
    // rulebook table itself repeats the same creature across multiple %
    // ranges, e.g. several "Razor Lizards" rows, so a Lifeform isn't a
    // one-slot-only resource the way a Crew Roster character is). The
    // "Create New Lifeform" option (renderEntityPickerOverlay, below) is
    // prepended only for this entityType.
    candidates = listLifeformEncounters(doc);
    emptyMessage = 'No Lifeform entities yet — add one in Entities first.';
  } else if (entityPicker.entityType === 'location-current') {
    const scenes = doc.scenes || [];
    const scene = scenes[scenes.length - 1];
    const excludeIds = scene ? new Set(scene.locationIds || []) : new Set();
    // #star/#system-tagged Locations belong to the System row (row 1), not
    // Location details — "filter on other tags than #star or #system"
    // (direct follow-up request).
    candidates = listEntities(doc, ['location'])
      .filter((l) => !excludeIds.has(l.id) && !(l.tags || []).includes('star') && !(l.tags || []).includes('system'));
    emptyMessage = 'No other Location entities yet — add one in Entities first.';
  } else if (entityPicker.entityType === 'system') {
    // A fantasy Realm is a place tagged as a world (placeTree.js isRealm).
    candidates = listEntities(doc, ['location']).filter((l) => (isSciFiPlaces(doc.settings) ? (l.tags || []).includes('system') : isRealm(l)));
    // Direct follow-up request: "all scifi terms should be genre
    // specific... reference to 'Star' is only for scifi genre" — "System"
    // reads as a Realm for a fantasy/D&D 5e campaign (locationHierarchyTerms,
    // data/genrePacks.js); the #system TAG itself is unchanged either way.
    emptyMessage = `No ${locationHierarchyTerms((doc.settings && doc.settings.genrePack)).system} locations yet — create one below.`;
  } else if (entityPicker.entityType === 'hexcrawl-location') {
    // Hexcrawl's center icon (direct request) — every Location entity not
    // already linked to some OTHER hex on THIS map (the same hex being
    // edited is never in this "already linked" set, so re-picking it — or
    // linking a different one over it — both stay reachable); reuses the
    // real Cast Location roster rather than a decorative icon-only marker.
    const scope = entityPicker.scope || {};
    const map = getHexMap(doc, scope.mapId);
    const linkedIds = new Set(Object.entries((map && map.hexes) || {})
      .filter(([k]) => k !== `${scope.q},${scope.r}`)
      .map(([, h]) => h.locationEntityId).filter(Boolean));
    // A sci-fi map offers only what fits it: stellar objects on a star
    // chart, places on a world on a surface (locationFitsHexMap).
    candidates = listEntities(doc, ['location']).filter((l) => !linkedIds.has(l.id) && locationFitsHexMap(map, l));
    emptyMessage = map && map.mode === 'starchart'
      ? 'No available stellar Locations: a star chart takes planets, systems and other stellar objects (tag a Location #system, #star, #planet…), or create one below.'
      : map && map.mode ? 'No available planetary Locations: a planetary surface takes places on a world, not systems or planets, or create one below.'
        : 'No available Location entities — every one is already linked elsewhere on this map, or add one in Entities first.';
  } else if (entityPicker.entityType === 'dungeoncrawl-location') {
    // Direct follow-up request: "link map records to a location using the
    // look up feature with create a location if needed" — unlike Hexcrawl
    // above, a Location is NOT excluded just because some OTHER Dungeon
    // Crawl map already links it: multiple floors of one dungeon are
    // EXPECTED to share the exact same Location (createDungeonFloorBelow
    // Stairs, domain/dungeonCrawls.js, copies the parent's own
    // locationEntityId onto every new floor automatically).
    candidates = listEntities(doc, ['location']);
    emptyMessage = 'No Location entities yet — create one below.';
  } else if (entityPicker.entityType === 'dungeoncrawl-room' || entityPicker.entityType === 'battlemap-building') {
    // A room's or a building's page (design/WIKI-ROADMAP.md W3): any Location.
    candidates = listEntities(doc, ['location']);
    emptyMessage = 'No Location entities yet — create one below.';
  } else if (entityPicker.entityType === 'hexcrawl-vertex-conflict') {
    // A hex corner's own Encounter (direct follow-up request) — every
    // Conflict entity linked elsewhere stays listed (unlike Location, the
    // same Conflict can reasonably represent more than one Encounter
    // across a map); only THIS vertex's own current link is excluded
    // (LATER direct follow-up request: "Keep the list of other unassigned
    // conflict entity records in the list that would then replace the
    // assigned conflict with the new one") — picking it again would be a
    // redundant no-op, and it's already reachable via "📂 Open this
    // Encounter" above.
    const scope = entityPicker.scope || {};
    const currentLinkedId = scope.mapId ? getHex(doc, scope.mapId, scope.q, scope.r).vertexConflicts[scope.vertexIndex] : null;
    candidates = listEntities(doc, ['conflict']).filter((c) => c.id !== currentLinkedId);
    emptyMessage = 'No Encounter entities yet — create one below.';
  } else if (entityPicker.entityType === 'composer-faction') {
    // The Encounter it was opened from (a record's form, else the Composer's),
    // so a faction taken off that record, the Party too, is offered again.
    const view = entityPicker.encounterScope ? encounterFormView(doc, entityPicker.encounterScope) : doc;
    const inPlay = new Set(composerSnapshot(view).factions.map((f) => f.id));
    candidates = listEntities(doc, ['faction']).filter((f) => !inPlay.has(f.id));
    emptyMessage = 'Every faction is already on this Encounter. Make new ones in Factions.';
  } else if (entityPicker.entityType === 'fx-face') {
    const fx = getEntity(doc, entityPicker.scope);
    const faces = new Set((fx && fx.faceIds) || []);
    candidates = listEntities(doc, ['npc', 'lifeform']).filter((n) => !faces.has(n.id));
    emptyMessage = 'No NPCs yet — create one below.';
  } else if (entityPicker.entityType === 'faction-conflict-side') {
    const fc = getEntity(doc, entityPicker.scope);
    const onSide = new Set(((fc && fc.sides) || []).map((sd) => sd.factionId));
    candidates = listEntities(doc, ['faction']).filter((f) => !onSide.has(f.id));
    emptyMessage = 'No other Faction entities yet — create one below.';
  } else if (entityPicker.entityType === 'conflict-faction') {
    const enc = getEntity(doc, entityPicker.scope);
    const involved = new Set(((enc && enc.relationships) || []).filter((rl) => rl.type === 'involves').map((rl) => rl.to));
    candidates = listEntities(doc, ['faction']).filter((f) => !involved.has(f.id));
    emptyMessage = 'No other Faction entities yet — create one below.';
  } else if (entityPicker.entityType === 'where-faction-link') {
    // WHO's Factions active nearby "+" (direct follow-up request) —
    // excludes whatever's already showing there (region presence, an
    // Actor's own membership, a manual link), same "active" pool
    // factionsActiveNearbyBlock itself computes (workspace/index.js);
    // a dismissed faction (not currently rendered) is NOT excluded, so
    // it's reachable here again — picking it clears the dismissal (see
    // entityPickerSelectBtn's 'where-faction-link' branch).
    const scenes = doc.scenes || [];
    const scene = scenes[scenes.length - 1];
    const whereLocations = getCurrentWhereLocations(doc);
    const seen = new Set();
    for (const loc of whereLocations) {
      for (const { faction } of factionsInRegion(doc, loc.id, { maxDepth: 6 })) seen.add(faction.id);
    }
    if (scene) {
      const actorIds = [...(scene.protagonistIds || []), ...(scene.antagonistIds || []), ...(scene.bystanderIds || [])];
      for (const id of actorIds) {
        const faction = getEntityFaction(doc, id);
        if (faction && faction.id) seen.add(faction.id);
      }
    }
    const dismissed = new Set(scene ? (scene.dismissedFactionIds || []) : []);
    candidates = listEntities(doc, ['faction']).filter((f) => !seen.has(f.id) || dismissed.has(f.id));
    emptyMessage = 'No other Faction entities yet — add one in Entities first.';
  } else if (entityPicker.entityType === 'contract-patron') {
    // Every NPC and Faction except the current patron. `.name` gets a
    // display-only ⚑/👤 prefix to tell the two apart in one list —
    // commitEntityPickerPick only ever uses the id.
    const contract = listContracts(doc).find((c) => c.id === entityPicker.scope);
    const currentId = contract && contract.patronId;
    candidates = listEntities(doc, ['npc', 'faction'])
      .filter((n) => n.id !== currentId)
      .map((n) => ({ ...n, pickIcon: n.type === 'faction' ? 'flag' : 'user' }));
    emptyMessage = 'No NPCs or Factions yet — create one below, or add one in Entities.';
  } else if (entityPicker.entityType === 'turnstep-map') {
    // Navigator workflow manager's "🗺️ Pick or create a map" (direct
    // follow-up request) — every map from whichever of Battlemap/Hexcrawl/
    // Dungeon Crawl are currently enabled for the active profile (confirmed
    // via AskUserQuestion: no fixed ruleset-to-map-type convention, the GM
    // picks each time), mixed into one list. `.name` here is DISPLAY-ONLY
    // (icon-prefixed so the GM can tell the three types apart in one
    // list) — commitEntityPickerPick re-fetches the real map fresh by its
    // own id prefix (bm_/hex_/dun_, each namespace's own newId() prefix),
    // never reads this synthetic copy back.
    const profile = store.getActiveProfile();
    candidates = [
      ...(isModuleVisible(profile, 'battlemap') ? listBattlemaps(doc).map((m) => ({ ...m, pickIcon: 'map' })) : []),
      ...(isModuleVisible(profile, 'hexcrawl') ? listHexMaps(doc).map((m) => ({ ...m, pickIcon: 'hexagon' })) : []),
      ...(isModuleVisible(profile, 'dungeoncrawl') ? listDungeonMaps(doc).map((m) => ({ ...m, pickIcon: 'castle' })) : []),
    ];
    emptyMessage = 'No maps yet — create one below.';
  } else if (entityPicker.mode === 'who-add-npc') {
    // WHO header's "Add NPC" — every NPC not yet in this Encounter (the GM
    // picks the role as a separate step after this; sceneActorCandidates).
    candidates = sceneActorCandidates(listEntities(doc, ['npc']), pickerActorScene(doc));
    emptyMessage = 'No available NPCs — everyone is already in this Encounter, or create a new one below.';
  } else if (entityPicker.mode === 'party-add-character') {
    // Party panel's header "＋" (direct bug report, same class as WHO's
    // own fix above) — every NPC NOT already tagged #character (i.e. not
    // already a Party member), same exclusion listPartyMembers itself
    // applies in the other direction.
    candidates = listEntities(doc, ['npc']).filter((n) => !hasCharacterTag(n));
    emptyMessage = 'No available NPCs — everyone is already in the Party, or create a new one below.';
  } else {
    // Protagonists/Antagonists/Bystanders "+" (direct bug report,
    // 2026-11-25): every NPC whatever its tags — Protagonists used to show
    // only #character NPCs and Antagonists only the rest — except one
    // already in any group of this Encounter (it's in once, under one role).
    // A faction can be a Protagonist or an Antagonist too (direct request,
    // 2026-12-24), listed after the NPCs with its flag.
    const withFactions = entityPicker.mode === 'protagonist' || entityPicker.mode === 'antagonist';
    const npcs = sceneActorCandidates(listEntities(doc, ['npc']), pickerActorScene(doc));
    const factions = withFactions ? sceneActorCandidates(listEntities(doc, ['faction']), pickerActorScene(doc)).map((f) => ({ ...f, pickIcon: 'flag' })) : [];
    // Protagonists and Antagonists also take Bestiary entries (direct
    // request, 2026-12-25), shown in their own column beside the NPCs.
    if (withFactions) bestiaryColumn = sceneActorCandidates(listEntities(doc, ['lifeform']), pickerActorScene(doc));
    candidates = [...npcs, ...factions];
    emptyMessage = withFactions ? 'No available NPCs or factions — everyone is already in this Encounter, or create a new NPC below.' : 'No available NPCs — everyone is already in this Encounter, or create a new one below.';
  }
  candidates = candidates
    .filter((n) => !query || (n.name || '').toLowerCase().includes(query))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  // Direct follow-up request: "clicking an unpopulated thumbnail should
  // allow selection from #lifeforms with additional option to create a new
  // lifeform" — prepended above the plain candidate list, only for the
  // Lifeform Encounters picker; data-lifeform-generate's own click handler
  // opens the name prompt that actually runs the Generating Lifeforms
  // (Planetfall p.146) roll, via createGeneratedLifeform.
  const createLifeformBtn = entityPicker.entityType === 'colony-encounter'
    ? `<button type="button" class="entity-picker-row entity-picker-row-create" data-lifeform-generate="${escapeHtml(entityPicker.scope)}">${uiIcon('wand-sparkles')} Create New Lifeform (roll stats — Planetfall p.146)</button>`
    : '';
  // Direct follow-up request: "Include a create Location entity icon in
  // the list window when the location button is selected and the option
  // list pops up" — same prepended-create-row convention as the Lifeform
  // Encounters picker just above, but for Hexcrawl's own center-icon
  // picker. data-hexcrawl-location-create's click handler creates a blank
  // Location entity, links it to this hex, and opens the Entity Editor —
  // mirrors the WHERE System section's own "create a new #system Location"
  // flow (data-where-add-location) almost exactly.
  // Direct follow-up request: "Include a 'remove link to this [entity
  // type]' like this similarly for all other entity selection lists on the
  // hexmap," THEN a follow-up on that: "move the 'X remove link to [entity
  // type]' to the same row as the 'Create new [entity type]'" — paired
  // side by side in one .entity-picker-row-pair (cockpit.css) instead of
  // two stacked full-width rows; data-hexcrawl-location-unlink's own click
  // handler (above) does the actual clearing.
  const createLocationBtn = entityPicker.entityType === 'hexcrawl-location'
    ? `<div class="entity-picker-row-pair">
        <button type="button" class="entity-picker-row entity-picker-row-create" data-hexcrawl-location-create>${uiIcon('map')} Create New Location${entityPicker.scope && entityPicker.scope.kind && findHexcrawlThreat(entityPicker.scope.kind) ? ` (${escapeHtml(findHexcrawlThreat(entityPicker.scope.kind).label)})` : ''}</button>
        <button type="button" class="entity-picker-row entity-picker-row-remove" data-hexcrawl-location-unlink>${uiIcon('x')} Remove link</button>
      </div>`
    : '';
  // Navigator workflow manager's map picker (direct instruction: "Add
  // choice to select from a list or create a new map") — unlike every
  // other picker here, "create new" needs a TYPE choice first (confirmed
  // via AskUserQuestion: no fixed ruleset-to-map-type convention), so this
  // is its own bespoke row instead of the generic single-click create —
  // each button opens the SAME real "+ New Map" flow (data-battlemap-add/
  // data-hexcrawl-add/data-dungeoncrawl-add's own openInlinePrompt) the
  // real map drawers already use, just with meta.turnStepLink threaded
  // through so commitInlinePrompt's existing battlemap-add/hexcrawl-add/
  // dungeoncrawl-add branches can also set navigatorStepMapLink afterward
  // (see those branches below) — no second map-creation flow invented.
  const turnStepMapCreateBtn = entityPicker.entityType === 'turnstep-map'
    ? (() => {
        const profile = store.getActiveProfile();
        const btn = (mod, attr, label) => (isModuleVisible(profile, mod) ? `<button type="button" class="entity-picker-row entity-picker-row-create" ${attr}>${iconText(escapeHtml(label))}</button>` : '');
        return btn('battlemap', 'data-turnstep-map-create-battlemap', '🗺️ Create New Battlemap')
          + btn('hexcrawl', 'data-turnstep-map-create-hexcrawl', '⬡ Create New Hexcrawl')
          + btn('dungeoncrawl', 'data-turnstep-map-create-dungeoncrawl', '🏰 Create New Dungeon Crawl');
      })()
    : '';
  // Direct follow-up request: "add a clickable link to each encounter and
  // map it to a Conflict entity record (or option to add a new one)" —
  // bespoke (not the generic create button below) because a THEN-LATER
  // direct follow-up ("add the type of encounter as a non-editable,
  // protected tag") needs data-hexcrawl-vertex-conflict-create's own click
  // handler to tag the new Conflict with the encounter's own label, which
  // the generic flow has no hook for.
  // Direct follow-up request: "add a 'remove link to conflict' option to
  // the conflict list similar to 'add conflict' if clicking on a populated
  // conflict icon that is not tied to a conflict entity yet," THEN a
  // follow-up: "move the 'X remove link to [entity type]' to the same row
  // as the 'Create new [entity type]'" — paired side by side, same
  // .entity-picker-row-pair treatment as the Location picker just above.
  // LATER direct follow-up request: a filled+LINKED corner now opens this
  // same picker too (previously it jumped straight to the entity) — so
  // when the vertex this picker was opened for already has a link, the
  // primary action shown here "substitutes 'create [entity type]' with
  // 'open this encounter'" (the user's own words) — the create button
  // doesn't make sense as the PRIMARY action once something already
  // exists here; a GM who wants a genuinely fresh Conflict instead can
  // still pick a different one from the candidate list below (any pick
  // replaces the link — commitEntityPickerPick's own 'hexcrawl-vertex-
  // conflict' branch just overwrites) or create one via the generic flow.
  const conflictScope = entityPicker.entityType === 'hexcrawl-vertex-conflict' ? entityPicker.scope : null;
  const conflictLinkedId = conflictScope ? (getHex(store.get(), conflictScope.mapId, conflictScope.q, conflictScope.r).vertexConflicts[conflictScope.vertexIndex] || null) : null;
  const conflictLinkedEntity = conflictLinkedId ? getEntity(store.get(), conflictLinkedId) : null;
  const createConflictBtn = entityPicker.entityType === 'hexcrawl-vertex-conflict'
    ? `${conflictLinkedEntity ? '' : `<p class="dim small entity-picker-note">${conflictLinkedId ? 'This encounter icon links to a record that no longer exists.' : 'This encounter icon has no Encounter record yet.'} Create one, pick one below, or remove the link.</p>`}
      <div class="entity-picker-row-pair">
        ${conflictLinkedEntity
          ? `<button type="button" class="entity-picker-row entity-picker-row-create" data-hexcrawl-vertex-conflict-open>${uiIcon('folder-open')} Open this Encounter</button>`
          : `<button type="button" class="entity-picker-row entity-picker-row-create" data-hexcrawl-vertex-conflict-create>${uiIcon('swords')} Create New Encounter</button>`}
        <button type="button" class="entity-picker-row entity-picker-row-remove" data-hexcrawl-vertex-conflict-unlink>${uiIcon('x')} Remove link</button>
      </div>`
    : '';
  // Direct follow-up request: "for any entity search list (to select an
  // item, location, asset, etc) include a button to add an entity of that
  // type" — every OTHER picker (i.e. not the two bespoke ones just above)
  // gets this generic version instead; data-entity-picker-create's click
  // handler creates a blank entity of entityPickerCreateType's own mapping
  // and runs it through commitEntityPickerPick, same wiring a normal pick
  // gets.
  const createGenericType = entityPickerCreateType(entityPicker);
  // Direct follow-up request: "+Vehicle... described as 'Create New Asset
  // (Vehicle)'" — distinguishes it from "+Asset"'s own plain "Create New
  // Asset" (both create the same `asset` entity type, so the label is the
  // only thing that would otherwise tell them apart in this list).
  const createGenericLabel = entityTypeLabel(createGenericType, store.get().settings.genrePack) + (entityPicker.entityType === 'party-vehicle' ? ' (Vehicle)' : '') + (entityPicker.mode === 'party-add-character' ? ' (Character)' : '');
  const createGenericBtn = createGenericType
    ? `<button type="button" class="entity-picker-row entity-picker-row-create" data-entity-picker-create>${uiIcon('plus')} Create New ${escapeHtml(createGenericLabel)}</button>`
    : '';
  // A contract that already has a patron also offers clearing it.
  const patronContract = entityPicker.entityType === 'contract-patron' ? listContracts(store.get()).find((c) => c.id === entityPicker.scope) : null;
  const clearPatronBtn = patronContract && patronContract.patronId
    ? `<button type="button" class="entity-picker-row entity-picker-row-remove" data-contract-patron-clear>${uiIcon('x')} Remove patron</button>`
    : '';
  const pickRow = (n) => `<button type="button" class="entity-picker-row" data-entity-picker-select="${escapeHtml(n.id)}">${n.pickIcon ? `${uiIcon(n.pickIcon)} ` : ''}${escapeHtml(n.name || 'Unnamed')}</button>`;
  if (bestiaryColumn) {
    // Two columns, NPCs (and factions) | Bestiary, each with its own create.
    const term = bestiaryTerm(doc.settings && doc.settings.genrePack);
    const beasts = bestiaryColumn
      .filter((n) => !query || (n.name || '').toLowerCase().includes(query))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    resultsEl.innerHTML = `<div class="entity-picker-columns">
      <div class="entity-picker-column">
        <p class="field-label sm">NPC</p>
        <button type="button" class="entity-picker-row entity-picker-row-create" data-entity-picker-create="npc">${uiIcon('plus')} Create New NPC</button>
        ${candidates.length ? candidates.map(pickRow).join('') : '<p class="dim small">No NPCs left to add.</p>'}
      </div>
      <div class="entity-picker-column">
        <p class="field-label sm">${escapeHtml(term)}</p>
        <button type="button" class="entity-picker-row entity-picker-row-create" data-entity-picker-create="lifeform">${uiIcon('plus')} Create New ${escapeHtml(term)} entry</button>
        ${beasts.length ? beasts.map(pickRow).join('') : `<p class="dim small">No ${escapeHtml(term)} entries left to add.</p>`}
      </div>
    </div>`;
    return;
  }
  resultsEl.innerHTML = createLifeformBtn + createLocationBtn + createConflictBtn + turnStepMapCreateBtn + createGenericBtn + clearPatronBtn + (candidates.length
    ? candidates.map(pickRow).join('')
    : `<p class="dim small">${escapeHtml(emptyMessage)}</p>`);
}


// The dice roll window (performFieldRoll's replacement for a plain toast) —
// a graphical breakdown of the roll: the action/flat/traveller die(s) plus
// the field's value added up on one row, whatever it's being measured
// against (2d10 challenge dice for an action roll, a flat target number for
// flat/traveller) on another, and a big color-coded outcome banner, styled
// after a real dice-roller app rather than a plain text toast. Docked at
// the bottom-right corner (like a toast, but persistent until dismissed)
// rather than a centered, backdrop-dimmed modal, so it doesn't block
// working in the rest of the app while it's up. Same "static skeleton,
// targeted update" approach as the search overlay above, using data-open
// (not [hidden]) so the corner slide-in can actually transition.
function renderDiceRollOverlay() {
  const overlay = root && root.querySelector('[data-dice-roll-overlay]');
  if (!overlay) return;
  overlay.dataset.open = String(!!diceRollResult);
  const card = overlay.querySelector('[data-dice-roll-card]');
  if (!card) return;
  card.innerHTML = diceRollResult ? diceRollCardHtml(diceRollResult.label, diceRollResult.method, diceRollResult.r, diceRollResult.meta, !!diceRollResult.reroll) : '';
}

// D&D 5e PDF import's review step (direct request, phase 4) — a readable
// summary of what was parsed, not every single field (the full detail is
// already visible on the character sheet itself right after confirming);
// Cancel discards the parse entirely, nothing is written until Confirm.
function renderDnd5eImportReviewOverlay() {
  const overlay = root && root.querySelector('[data-dnd5e-import-overlay]');
  if (!overlay) return;
  overlay.hidden = !dnd5ePdfImportReview;
  const card = overlay.querySelector('[data-dnd5e-import-card]');
  if (!card) return;
  card.innerHTML = dnd5ePdfImportReview ? dnd5eImportReviewHtml(dnd5ePdfImportReview.mapped) : '';
}

function dnd5eImportReviewHtml(mapped) {
  const abilities = Object.entries(mapped.sections.abilityScores).map(([k, v]) => `${k.slice(0, 3).toUpperCase()} ${v}`).join(', ');
  const combat = mapped.sections.combat;
  const counts = mapped.counts;
  return `
    <button class="icon-btn" data-dnd5e-import-cancel aria-label="Cancel">${uiIcon('x')}</button>
    <h2>Import from PDF</h2>
    <p class="tagline">Review before saving</p>
    <p><b>${escapeHtml(mapped.name || 'Unnamed')}</b><br><span class="dim small">${escapeHtml(mapped.overview || '')}</span></p>
    <p class="dim small">${escapeHtml(abilities)}</p>
    <p class="dim small">AC ${escapeHtml(combat['Armor Class'] || '—')} · HP ${combat['Hit Points'].value}/${combat['Hit Points'].max} · Speed ${escapeHtml(combat.Speed || '—')}</p>
    <p class="dim small">${counts.skillsWithBonus} skills with a bonus, ${counts.spells} spells, ${counts.equipment} equipment lines, ${counts.attacks} attacks found.</p>
    <p class="dim small">Confirming overwrites this entity's name, overview, and every matching field on its D&D 5e Character Sheet — review the values above before saving.</p>
    <div class="btn-col">
      <button class="btn" data-dnd5e-import-confirm>Save to Character Sheet</button>
      <button class="btn ghost" data-dnd5e-import-cancel>Cancel</button>
    </div>`;
}

const DICE_ROLLER_SIDES_OPTIONS = [4, 6, 8, 10, 12, 20, 100];

// The floating top-right dice roller's popover — always-closed by default
// (diceRollerOpen), targeted-updated on every state change the same way
// renderDiceRollOverlay/renderInlinePrompt are, rather than a full render().
// A short label describing the current pool for the result card/journal —
// groups same-sided dice together in the order their first one was added
// (e.g. [{sides:20},{sides:20},{sides:6}] -> "2d20, 1d6"), never a single
// NdX+mod notation, since the pool is a genuinely mixed set of die types;
// per-die modifiers show up in the roll result rows themselves, not here.
function diceRollerPoolLabel(pool) {
  const counts = new Map();
  for (const { sides } of pool) counts.set(sides, (counts.get(sides) || 0) + 1);
  return Array.from(counts.entries()).map(([s, n]) => `${n}d${s}`).join(', ');
}
function diceRollerPoolChipLabel(entry) {
  const modPart = entry.modifier > 0 ? `+${entry.modifier}` : entry.modifier < 0 ? `${entry.modifier}` : '';
  return `d${entry.sides}${modPart}`;
}
function renderDiceRollerPanel() {
  const toggle = root && root.querySelector('[data-dice-roller-toggle]');
  const panel = root && root.querySelector('[data-dice-roller-panel]');
  if (!toggle || !panel) return;
  toggle.setAttribute('aria-expanded', String(diceRollerOpen));
  panel.hidden = !diceRollerOpen;
  if (!diceRollerOpen) { panel.innerHTML = ''; return; }
  const parsedCustom = diceRollerCustomMode ? parseDiceNotation(diceRollerCustomText) : null;
  const canRoll = diceRollerCustomMode ? !!parsedCustom : diceRollerPool.length > 0;
  const isInvalidCustom = diceRollerCustomMode && !!diceRollerCustomText.trim() && !parsedCustom;
  const selected = diceRollerPoolSelected != null ? diceRollerPool[diceRollerPoolSelected] : null;
  panel.innerHTML = `
    <div class="dice-roller-head">
      <h3>Roll Dice</h3>
      <button type="button" class="icon-btn" data-dice-roller-close aria-label="Close">${uiIcon('x')}</button>
    </div>
    <div class="dice-roller-body">
      ${!diceRollerCustomMode ? `
        <div class="dice-roller-sides">
          ${DICE_ROLLER_SIDES_OPTIONS.map((s) => `<button type="button" class="chip sm" data-dice-roller-sides="${s}" title="Add a d${s}">+ d${s}</button>`).join('')}
        </div>
        <div class="dice-roller-pool">
          ${diceRollerPool.length
            ? diceRollerPool.map((entry, i) => `<button type="button" class="chip sm dice-roller-pool-item ${i === diceRollerPoolSelected ? 'active' : ''}" data-dice-roller-pool-select="${i}" title="${i === diceRollerPoolSelected ? 'Selected — Clear removes just this one' : 'Select this die (to remove just it, or set its own modifier)'}">${diceRollerPoolChipLabel(entry)}</button>`).join('')
            : '<p class="dim small">Tap a die type above to add it to the roll.</p>'}
        </div>
        ${diceRollerPool.length ? `
        <div class="dice-roller-pool-actions">
          <button type="button" class="btn ghost sm" data-dice-roller-pool-clear title="${selected ? `Remove the selected d${selected.sides}` : 'Remove every die'}">Clear</button>
          <label class="field-label sm dice-roller-modifier-field">Modifier
            <span class="num-stepper">
              <input type="number" data-dice-roller-pool-modifier value="${selected ? selected.modifier : ''}" placeholder="0" ${selected ? '' : 'disabled'}>
              <button type="button" class="icon-btn num-stepper-btn" data-num-step="1" tabindex="-1" title="+1" ${selected ? '' : 'disabled'}>${uiIcon('plus')}</button>
              <button type="button" class="icon-btn num-stepper-btn" data-num-step="-1" tabindex="-1" title="-1" ${selected ? '' : 'disabled'}>${uiIcon('minus')}</button>
            </span>
          </label>
        </div>` : ''}
      ` : `
        <label class="field-label sm">Dice notation
          <input type="text" data-dice-roller-custom-input placeholder="e.g. 2d20+3" value="${escapeHtml(diceRollerCustomText)}" autocomplete="off">
        </label>
        <p class="dim small dice-roller-error" ${isInvalidCustom ? '' : 'hidden'}>Invalid notation (e.g. 2d20+3)</p>
      `}
    </div>
    <div class="dice-roller-foot">
      <label class="dice-roller-log" title="Write each dice roll's result to the Journal"><input type="checkbox" data-dice-roller-log ${isLoggingDiceRolls(store.get()) ? 'checked' : ''}> Log</label>
      <button type="button" class="btn ghost sm" data-dice-roller-mode-toggle>${diceRollerCustomMode ? 'Use Builder' : 'Custom…'}</button>
      <button type="button" class="icon-btn" data-combat-tracker-open-btn title="Open the Combat Initiative Tracker" aria-label="Open the Combat Initiative Tracker">${uiIcon('swords')}</button>
      <button type="button" class="btn sm" data-dice-roller-roll ${canRoll ? '' : 'disabled'}>${uiIcon('dices')} Roll</button>
    </div>`;
  if (diceRollerCustomMode) {
    const input = panel.querySelector('[data-dice-roller-custom-input]');
    if (input) { input.focus(); input.select(); }
  }
}
function openDiceRoller() {
  diceRollerOpen = true;
  diceRollerCustomMode = false;
  diceRollerCustomText = '';
  diceRollerPool = [];
  diceRollerPoolSelected = null;
  renderDiceRollerPanel();
}
function closeDiceRoller() {
  diceRollerOpen = false;
  renderDiceRollerPanel();
}

// Combat Initiative Tracker (direct request; no dedicated toggle icon of
// its own — direct follow-up request: "just open the combat tracker
// window when a thumbnail is dragged and dropped onto the dice roller
// icon" — see onDragOver/onDrop's own [data-dice-roller-toggle] handling).
// Same fixed-floating-panel shape renderDiceRollerPanel establishes, just
// with no matching toggle button of its own to keep an aria-expanded
// attribute on. Each row reuses partyMemberCard verbatim (drawers/index.js
// — entity-type-agnostic already, no changes needed for an enemy vs. a
// party member) wrapped in a left-aligned drag handle (the row's own
// reorder trigger) and a remove ✕ (removes just this row, never the
// entity itself). Called both from local-only handlers (close/expand) AND
// unconditionally from the bottom of render() (see its own call site) so
// an entity edited elsewhere while this panel floats open never goes
// stale — same reasoning renderDrawerBody's own doc comment already gives
// for keeping an independently-positioned copy in sync.
function renderCombatTrackerPanel() {
  const panel = root && root.querySelector('[data-combat-tracker-panel]');
  if (!panel) return;
  panel.hidden = !combatTrackerOpen;
  if (!combatTrackerOpen) { panel.innerHTML = ''; return; }
  const doc = store.get();
  const ui = buildDrawerUi();
  const entries = listCombatTrackerEntries(doc);
  const activeEntryId = getCombatTrackerActiveEntryId(doc);
  const locked = isCombatTrackerLocked(doc);
  // Direct follow-up request: "change the 'Challenge' button to 'attack'
  // in combat tracker (while keeping the swords icon), select the
  // attacker NPC first which is highlighted in red and then select the
  // defender highlighted in blue. then select attack button roll using
  // the 5lfb rules to determine winner." — ruleset-gated (same "sandbox
  // for one ruleset at a time" posture every other ruleset-specific
  // control in this app already follows); under every OTHER ruleset, row
  // clicks are still the plain "active combatant" turn-pointer, untouched
  // (see the data-combat-tracker-row-toggle handler). combatAttacker-
  // EntryId/combatDefenderEntryId are ephemeral module-level state (shell.js,
  // not persisted the way activeEntryId is) — only ever meaningful while
  // this ruleset is active.
  const isFiveLeagues = (doc.settings && doc.settings.statRuleset) === 'fiveleagues';
  const attackerEntry = isFiveLeagues ? entries.find((en) => en.id === combatAttackerEntryId) : null;
  const attackerEntity = attackerEntry ? getEntity(doc, attackerEntry.entityId) : null;
  // Direct follow-up request: "the weapon selection is important...
  // therefore... the selection will become the active weapon used to
  // determine ranged/melee rules... Do the challenge method for melee
  // attacks" — the Attacker's own PERSISTED active weapon (set via each
  // row's own "Weapon" <select> below, not a per-attack prompt) decides
  // which of the two real, completely different mechanics the Combat
  // Options form below offers: no weapon or a melee one still gets the
  // existing Tactic/Counter Attack/Stunned form; a ranged one instead
  // gets the new Range/Cover band picker (p.39). getFiveLeaguesAttackProfile
  // (same function the Attack button itself now uses, domain/fiveLeagues.js)
  // also covers a Bestiary enemy with no Weapons table at all — its own
  // Ranged field (p.152) drives `hasRangedOption`, and the GM's own
  // per-exchange "Attacking at range" checkbox (combatOptions.
  // enemyRangedActive, rendered below) drives `ranged`.
  const attackerProfile = attackerEntity ? getFiveLeaguesAttackProfile(attackerEntity, { enemyRangedActive: combatOptions.enemyRangedActive }) : null;
  const attackerIsRanged = !!(attackerProfile && attackerProfile.ranged);
  const attackerHasEnemyRangedOption = !!(attackerProfile && attackerProfile.hasRangedOption);
  const canAttack = isFiveLeagues && !!combatAttackerEntryId && !!combatDefenderEntryId;
  const attackTitle = !combatAttackerEntryId ? 'Click a row to select the Attacker first'
    : !combatDefenderEntryId ? 'Click another row to select the Defender'
    : attackerIsRanged ? 'Roll a Five Leagues from Borderlands Ranged Attack at the Defender'
    : 'Roll a Five Leagues from Borderlands Melee Exchange between the Attacker and Defender';
  const rows = entries.map((entry) => {
    const entity = getEntity(doc, entry.entityId);
    if (!entity) return '';
    let rowClass = ''; let title;
    if (isFiveLeagues) {
      if (entry.id === combatAttackerEntryId) { rowClass = 'combat-attacker'; title = 'Attacker — click to deselect'; }
      else if (entry.id === combatDefenderEntryId) { rowClass = 'combat-defender'; title = 'Defender — click to deselect'; }
      else if (!combatAttackerEntryId) title = 'Click to select as the Attacker';
      else if (!combatDefenderEntryId) title = 'Click to select as the Defender';
      else title = 'Click to start a new Attack with this as the Attacker';
    } else {
      const isActive = entry.id === activeEntryId;
      rowClass = isActive ? 'active' : '';
      title = isActive ? 'Click to clear the active combatant' : 'Click to mark as the active combatant';
    }
    // Direct follow-up request: "Display in the statblock box in the
    // combat tracker the active weapon selected... a link to select from
    // a list" — every row, not just the Attacker's (it's a property of
    // the character, always visible/changeable, not a per-roll choice);
    // nested inside the SAME card-wrap partyMemberCard renders into, so
    // it visually reads as part of "the statblock box."
    return `
      <div class="combat-tracker-row ${rowClass}" data-drop-combat-tracker-entry="${escapeHtml(entry.id)}" data-combat-tracker-row-toggle="${escapeHtml(entry.id)}" title="${title}">
        <span class="combat-tracker-handle" draggable="true" data-drag-combat-tracker-entry="${escapeHtml(entry.id)}" title="Drag to reorder">⠿</span>
        <div class="combat-tracker-card-wrap">
          ${partyMemberCard(entity, doc, ui, { compact: true, hideRemove: true })}
          ${isFiveLeagues && findFiveLeaguesGroupIndex(entity) !== -1 ? fiveLeaguesActiveWeaponSelectHtml(entity, entry.id) : ''}
        </div>
        <button type="button" class="icon-btn" data-combat-tracker-remove="${escapeHtml(entry.id)}" ${locked ? 'disabled' : ''} title="${locked ? 'Locked: untick Lock to remove' : 'Remove from tracker'}">${uiIcon('x')}</button>
      </div>`;
  }).join('');
  // Direct follow-up request: "Factor in armor and all other combat
  // conditions listed in the basic... ruleset... Prompt with questions
  // for optional attributes or abilities or buffs that have limited uses
  // for consideration to be applied. then complete the challenge roll and
  // present the winner result" (melee) — "during a ranged combat attack,
  // prompt the user for range details per rules on p.39 regarding
  // distance and cover" (ranged). Rendered once both Attacker and
  // Defender are picked, branching entirely on attackerIsRanged above —
  // Tactics/Counter Attack are melee-only real rules (pp.40-44), the
  // Range/Cover bands are ranged-only (p.39); Parry (p.42) is never
  // prompted for either (objectively determined by equipment + the roll
  // itself, resolveFiveLeaguesHitEligibility, domain/dice.js).
  let optionsHtml = '';
  if (isFiveLeagues && combatAttackerEntryId && combatDefenderEntryId) {
    // A Bestiary enemy has no Weapons table to pick an "active weapon"
    // from at all (its own Damage field, p.152, covers every attack) —
    // direct follow-up bug report: "weapon selection in combat tracker
    // does not select an item from the list" traced back to this: the
    // per-row weapon <select> only ever offers "— Unarmed —" for such an
    // entity (now hidden entirely, see the row-rendering above), and
    // Combat Skill/Armor/Toughness/Damage were all silently reading 0/
    // Unarmed underneath it too (fixed in getFiveLeaguesStat/
    // getFiveLeaguesAttackProfile, domain/fiveLeagues.js). Whether a
    // ranged-armed model within that enemy group (p.152's own Ranged
    // column, e.g. "2 slingers") is the one attacking THIS exchange is
    // the GM's own per-roll call, not a fixed property of the entity —
    // same ephemeral posture as Tactic/Stunned below, not persisted.
    const enemyRangedToggleHtml = attackerHasEnemyRangedOption ? `
        <label class="combat-tracker-option-check" title="This enemy group has some ranged-armed models (p.152's own Ranged column) — tick if THIS exchange is a ranged attack instead of melee.">
          <input type="checkbox" data-combat-tracker-enemy-ranged-toggle ${combatOptions.enemyRangedActive ? 'checked' : ''}> Attacking at range this exchange
        </label>` : '';
    if (attackerIsRanged) {
      const bandOpts = FIVE_LEAGUES_RANGED_BANDS.map((b) => `<option value="${b.key}" ${combatOptions.rangedBand === b.key ? 'selected' : ''}>${escapeHtml(b.label)} (${b.targetNumber}+)</option>`).join('');
      optionsHtml = `
      <div class="combat-tracker-options">
        <p class="field-label sm combat-tracker-options-head">Combat Options <span class="five-leagues-hint" title="Ranged Attacks, p.39 — distance/cover is always your own judgment call; this app has no positional model to derive it automatically.">ⓘ</span></p>
        ${enemyRangedToggleHtml}
        <label class="field-label sm">Range / Cover
          <select data-combat-tracker-ranged-band>${bandOpts}</select>
        </label>
        <label class="combat-tracker-option-check" title="p.39: a shooter who stayed still adds their Combat Skill to the roll. One who moved this round doesn't.">
          <input type="checkbox" data-combat-tracker-shooter-moved ${combatOptions.shooterMoved ? 'checked' : ''}> Shooter moved this round
        </label>
      </div>`;
    } else {
      optionsHtml = `
      <div class="combat-tracker-options">
        <p class="field-label sm combat-tracker-options-head">Combat Options <span class="five-leagues-hint" title="Tactics, p.40; Combat Bonus from a Stunned opponent, p.44; Counter Attack, pp.41-42 — terrain-based sources this app can't detect are always yours to confirm.">ⓘ</span></p>
        ${enemyRangedToggleHtml}
        <label class="field-label sm">Tactic (Attacker)
          <select data-combat-tracker-tactic>
            <option value="fight" ${combatOptions.tactic === 'fight' ? 'selected' : ''}>Simply Fight</option>
            <option value="defensively" ${combatOptions.tactic === 'defensively' ? 'selected' : ''}>Fight Defensively (win = no Hit)</option>
            <option value="evasively" ${combatOptions.tactic === 'evasively' ? 'selected' : ''}>Fight Evasively (win = no Hit)</option>
            <option value="furiously" ${combatOptions.tactic === 'furiously' ? 'selected' : ''} ${combatOptions.counterAttack ? 'disabled' : ''}>Fight Furiously (+1 on win, forced Hit on loss)</option>
          </select>
        </label>
        ${combatOptions.tactic === 'furiously' ? `
        <label class="field-label sm">Furiously: +1 to
          <select data-combat-tracker-furious-stat>
            <option value="armor" ${combatOptions.furiousBonusStat === 'armor' ? 'selected' : ''}>Overcome Armor</option>
            <option value="toughness" ${combatOptions.furiousBonusStat === 'toughness' ? 'selected' : ''}>Overcome Toughness</option>
          </select>
        </label>` : ''}
        <label class="combat-tracker-option-check" title="Normally only an Attacker's win strikes a Hit — this lets the Defender's own win strike one too (p.41-42).">
          <input type="checkbox" data-combat-tracker-counter-attack ${combatOptions.counterAttack ? 'checked' : ''}> Defender can Counter Attack
        </label>
        <label class="combat-tracker-option-check" title="+1 Combat Bonus to the Attacker (p.44).">
          <input type="checkbox" data-combat-tracker-defender-stunned ${combatOptions.defenderStunned ? 'checked' : ''}> Defender is Stunned
        </label>
        <label class="combat-tracker-option-check" title="+1 Combat Bonus to the Defender (p.44).">
          <input type="checkbox" data-combat-tracker-attacker-stunned ${combatOptions.attackerStunned ? 'checked' : ''}> Attacker is Stunned
        </label>
      </div>`;
    }
  }
  panel.innerHTML = `
    <div class="combat-tracker-head">
      <h3>Combat Tracker</h3>
      <span class="entity-chip-row">
        <button type="button" class="icon-btn" data-entity-picker-open="combat-tracker" title="Add a Character, NPC, or Lifeform">${uiIcon('plus')}</button>
        ${isFiveLeagues ? `<button type="button" class="btn ghost sm" data-combat-tracker-attack ${canAttack ? '' : 'disabled'} title="${escapeHtml(attackTitle)}">${uiIcon('swords')} Attack</button>` : ''}
        <label class="combat-tracker-lock" title="Lock the tracker so no one is removed during combat"><input type="checkbox" data-combat-tracker-lock ${locked ? 'checked' : ''}> Lock</label>
        <button type="button" class="btn ghost sm" data-combat-tracker-clear ${entries.length && !locked ? '' : 'disabled'}>Clear</button>
        <button type="button" class="icon-btn" data-combat-tracker-close aria-label="Close">${uiIcon('x')}</button>
      </span>
    </div>
    <div class="combat-tracker-list">
      ${rows || '<p class="dim small">Drag an entity thumbnail here, or onto the dice icon, to add it.</p>'}
    </div>
    ${optionsHtml}`;
}
function openCombatTracker() {
  combatTrackerOpen = true;
  renderCombatTrackerPanel();
}
function closeCombatTracker() {
  combatTrackerOpen = false;
  renderCombatTrackerPanel();
}
// Same dice-box-authoritative pattern as performFieldRoll above. Closes the
// roller panel FIRST, before any 3D animation plays — the panel sits at a
// higher z-index than the 3D overlay (see cockpit.css) and would otherwise
// visually cover the very dice it just triggered.
async function rollFromDiceRoller() {
  if (diceRollerCustomMode) {
    const parsed = parseDiceNotation(diceRollerCustomText);
    if (!parsed) return;
    const notation = diceRollerCustomText.trim();
    const want3d = dice3dPreferred();
    closeDiceRoller();
    let dice;
    if (want3d) {
      const rolled = await roll3d([`${parsed.count}d${parsed.sides}`], dice3dThemeOpts());
      if (rolled) dice = { dieValues: rolled[0] };
    }
    const r = rollCustomDice(parsed.count, parsed.sides, parsed.modifier, { dice });
    store.update((d) => logDiceRoll(d, formatCustomDiceRollText(notation, r)));
    diceRollResult = { label: notation, method: 'custom', r, reroll: { kind: 'custom', notation } };
  } else {
    if (!diceRollerPool.length) return;
    const label = diceRollerPoolLabel(diceRollerPool);
    const want3d = dice3dPreferred();
    closeDiceRoller();
    let dice;
    if (want3d) {
      const notations = diceRollerPool.map((p) => `1d${p.sides}`);
      const rolled = await roll3d(notations, dice3dThemeOpts());
      if (rolled) dice = { values: rolled.map((g) => g[0]) };
    }
    const r = rollDicePool(diceRollerPool, { dice });
    store.update((d) => logDiceRoll(d, formatDicePoolRollText(label, r)));
    diceRollResult = { label, method: 'pool', r, reroll: { kind: 'pool', pool: diceRollerPool.map((p) => ({ ...p })) } };
  }
  renderDiceRollOverlay();
}

// Full-size image lightbox (direct follow-up request) — a fixed skeleton
// element (shell.js's root markup), targeted-updated rather than a full
// re-render, same posture as renderDiceRollOverlay above. Src/alt are set
// directly from whatever <img> was clicked (see onClick's data-open-image-
// lightbox handler) instead of re-deriving them from campaign state, so
// this works for ANY thumbnail in the app, not just the Entity Editor's.
let imageLightboxOpen = false;
function openImageLightbox(src, alt) {
  imageLightboxOpen = true;
  const overlay = root && root.querySelector('[data-image-lightbox-overlay]');
  if (!overlay) return;
  overlay.hidden = false;
  const img = overlay.querySelector('[data-image-lightbox-img]');
  if (img) { img.src = src || ''; img.alt = alt || ''; }
}
function closeImageLightbox() {
  imageLightboxOpen = false;
  const overlay = root && root.querySelector('[data-image-lightbox-overlay]');
  if (!overlay) return;
  overlay.hidden = true;
  const img = overlay.querySelector('[data-image-lightbox-img]');
  if (img) img.src = ''; // release the (possibly large) data: URL from memory once closed
}

// A drawn pip-die face (rounded square + dots), not a Unicode ⚀-⚅ glyph —
// font/platform glyph coverage for that Unicode block is unreliable (it
// rendered as a blank tofu box in an actual browser check), and an SVG
// draws identically everywhere with no build-time asset (this app ships as
// a single bundled script, no image pipeline).
const DIE_PIP_POSITIONS = {
  1: [[12, 12]],
  2: [[7, 7], [17, 17]],
  3: [[7, 7], [12, 12], [17, 17]],
  4: [[7, 7], [17, 7], [7, 17], [17, 17]],
  5: [[7, 7], [17, 7], [12, 12], [7, 17], [17, 17]],
  6: [[7, 6], [17, 6], [7, 12], [17, 12], [7, 18], [17, 18]],
};
function diePipsIcon(n) {
  const pts = DIE_PIP_POSITIONS[Math.max(1, Math.min(6, n | 0))];
  const pips = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="currentColor" stroke="none"/>`).join('');
  return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path class="die-cut" d="M6 2h12l4 4v12l-4 4H6l-4-4V6z"/><g class="die-carved"><rect x="1.5" y="1.5" width="21" height="21" rx="6"/><rect x="4" y="4" width="16" height="16" rx="4" stroke-width=".7"/></g>${pips}</svg>`;
}

// Shared by the dice roll window's copy (⧉) and "add to Journal" buttons —
// both want the exact same plain-text rendering of the result, just sent
// to a different place.
function diceRollCopyText({ label, method, r, meta }) {
  if (method === 'flat') return formatFlatRollCopyText(r);
  if (method === 'traveller') return formatTravellerRollCopyText(r);
  if (method === 'custom') return formatCustomDiceRollCopyText(label, r);
  if (method === 'pool') return formatDicePoolRollCopyText(label, r);
  if (method === 'd20') return formatD20RollCopyText(r);
  if (method === 'd20-score') return formatD20ScoreRollCopyText(r);
  if (method === 'fiveleagues-exchange') return formatFiveLeaguesExchangeCopyText((meta || {}).attackerLabel || 'Attacker', (meta || {}).defenderLabel || 'Defender', r);
  if (method === 'fiveleagues-ranged') return formatFiveLeaguesRangedAttackCopyText((meta || {}).attackerLabel || 'Attacker', r);
  if (method === 'fiveleagues-hit') return formatFiveLeaguesHitCopyText(r);
  return formatRollCopyText(r);
}

// An open-book outline, not the 📖 emoji — color-emoji glyph coverage is
// unreliable here (confirmed by a real browser check: it rendered as a
// blank box), same issue the die-face SVGs already worked around.
const JOURNAL_ADD_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5c2.5-1 5.5-1 8 .5 2.5-1.5 5.5-1.5 8-.5v14c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5Z"/><path d="M12 5.5v14"/></svg>';

// A d10-ish diamond outline — a d10 has no equivalent Unicode/simple-pip
// convention the way a d6 does, so the challenge/target die gets a plain
// diamond instead, matching the screenshot's iconography.
const DICE_DIAMOND_ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2 L22 12 L12 22 L2 12 Z"/></svg>';
const DICE_TARGET_ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/></svg>';

function diceRollCardHtml(label, method, r, meta, canReroll = false) {
  const addsPart = r.adds ? ` + ${r.adds}` : '';
  let rows, outcomeLabel, outcomeClass;
  let extraActionBtn = '';
  if (method === 'fiveleagues-exchange') {
    // Direct follow-up request: "Upgrade the combat mechanics to use the
    // 5LFB combat rules" — the Melee Exchange (p.41): both combatants'
    // D6 + Combat Skill rolls shown side by side, higher wins.
    const aAdds = r.attackerAdds ? ` + ${r.attackerAdds}` : '';
    const dAdds = r.defenderAdds ? ` + ${r.defenderAdds}` : '';
    // Fight Defensively (p.40: "rolls twice and picks the best roll") —
    // r.attackerDieRolls is only ever set when that tactic was actually
    // used (domain/dice.js's rollFiveLeaguesExchange), so this shows both
    // rolls with the kept one called out; every other tactic/Simply Fight
    // shows the single die exactly as before.
    const attackerDieText = r.attackerDieRolls
      ? `${r.attackerDieRolls[0]}, ${r.attackerDieRolls[1]} (kept ${r.attackerDie})`
      : `${r.attackerDie}`;
    rows = [
      { icon: diePipsIcon(r.attackerDie), label: (meta || {}).attackerLabel || 'Attacker', text: `${attackerDieText} + ${r.attackerSkill}${aAdds} = ${r.attackerTotal}` },
      { icon: diePipsIcon(r.defenderDie), label: (meta || {}).defenderLabel || 'Defender', text: `${r.defenderDie} + ${r.defenderSkill}${dAdds} = ${r.defenderTotal}` },
    ];
    // Direct follow-up request: "Factor in armor and all other combat
    // conditions... to ensure all attacker and defender abilities are
    // being considered and applied" — by the real default rule (p.41),
    // only an Attacker's win strikes a Hit at all; a Defender's win just
    // "avoids harm" with nothing further UNLESS Counter Attack/Fight
    // Furiously says otherwise (meta.hitPossible, resolved when Attack
    // was clicked via resolveFiveLeaguesHitEligibility) — and Parry can
    // still negate even a legitimate Attacker-win Hit outright
    // (meta.parried). The 🩸 Roll Hit button only ever appears when a Hit
    // is both possible AND not already parried — whether a possible Hit
    // actually gets rolled is still the GM's own follow-up action, same
    // "not an automatic chain" posture as before.
    const meta2 = meta || {};
    if (r.winner === 'draw') {
      outcomeLabel = 'Draw — Defender Retreats';
      outcomeClass = 'neutral';
    } else if (meta2.parried) {
      outcomeLabel = `${r.winner === 'attacker' ? meta2.attackerLabel : meta2.defenderLabel} Wins — Parried!`;
      outcomeClass = 'neutral';
    } else if (!meta2.hitPossible) {
      outcomeLabel = `${meta2.defenderLabel || 'Defender'} Avoids Harm — No Hit`;
      outcomeClass = 'neutral';
    } else {
      outcomeLabel = `${r.winner === 'attacker' ? meta2.attackerLabel : meta2.defenderLabel} Wins the Exchange`;
      outcomeClass = r.winner === 'attacker' ? 'success' : 'fail';
    }
    if (r.winner !== 'draw' && meta && meta.hitPossible && !meta.parried) {
      extraActionBtn = `<button class="icon-btn" data-dice-roll-combat-hit title="Roll the Hit (Overcome Armor/Toughness) against the loser">${uiIcon('droplet')}</button>`;
    }
  } else if (method === 'fiveleagues-ranged') {
    // Direct follow-up request: "during a ranged combat attack, prompt
    // the user for range details per rules on p.39 regarding distance
    // and cover." A single D6 roll (never opposed, unlike the Melee
    // Exchange above) — "A roll of natural 1 is always a miss" regardless
    // of any bonus; a miss (including that natural 1) has no Roll Hit
    // follow-up at all, since "a missed shot goes nowhere" (p.39).
    const meta3 = meta || {};
    const addsPart2 = r.adds ? ` + ${r.adds}` : '';
    rows = [
      { icon: diePipsIcon(r.die), label: meta3.attackerLabel || 'Attacker', text: `${r.die} + ${r.skill}${addsPart2} = ${r.total} vs ${r.targetNumber}+` },
    ];
    if (meta3.shooterMoved) rows.push({ icon: DICE_TARGET_ICON, label: 'Moved', text: 'No Combat Skill (the shooter moved)' });
    // The same roll in every range/cover case (2026-12-06), the one picked
    // marked, so the GM can see what cover or distance would have changed.
    for (const o of fiveLeaguesRangedOutcomes(r)) {
      const picked = o.key === meta3.bandKey;
      rows.push({ icon: DICE_TARGET_ICON, label: `${picked ? '▶ ' : ''}${o.targetNumber}+`, text: `${o.label}: ${o.hit ? 'Hit' : 'Miss'}` });
    }
    // p.39: "If a weapon is indicated as having Limited Ammunition, a
    // roll to Hit of a natural 1 means that it is out of ammunition,
    // unless this is the first shot with it in the current battle" — not
    // tracked numerically (no per-battle shot count exists), surfaced as
    // reference text on the natural-1 outcome itself.
    outcomeLabel = r.naturalOne
      ? (meta3.limitedAmmunition ? 'Miss (Natural 1 — Out of Ammo unless first shot)' : 'Miss (Natural 1)')
      : r.hit ? 'Hit!' : 'Miss';
    outcomeClass = r.naturalOne ? 'fail' : r.hit ? 'success' : 'fail';
    if (r.hit) {
      extraActionBtn = `<button class="icon-btn" data-dice-roll-combat-hit title="Roll the Hit (Overcome Armor/Toughness) against the target">${uiIcon('droplet')}</button>`;
    }
  } else if (method === 'fiveleagues-hit') {
    rows = [];
    rows.push(r.armorResult === 'skipped'
      ? { icon: DICE_DIAMOND_ICON, label: 'Armor', text: 'Armor 0 — skipped' }
      : { icon: diePipsIcon(r.armorDie), label: 'Armor', text: `${r.armorDie} + ${r.armorBonus} = ${r.armorTotal} vs Armor ${r.armor}` });
    if (r.toughnessDie != null) {
      const tText = r.toughnessDie === 1 ? `natural 1 vs Toughness ${r.toughness}` : `${r.toughnessDie} + ${r.toughnessBonus} = ${r.toughnessTotal} vs Toughness ${r.toughness}`;
      rows.push({ icon: diePipsIcon(r.toughnessDie), label: 'Toughness', text: tText });
    }
    outcomeLabel = FIVE_LEAGUES_HIT_OUTCOME_LABEL[r.outcome];
    outcomeClass = r.outcome === 'casualty' ? 'fail' : r.outcome === 'no-effect' ? 'neutral' : 'weak-hit';
  } else if (method === 'flat' || method === 'traveller') {
    const diceIcon = method === 'traveller'
      ? `<span class="dice-face-pair">${diePipsIcon(r.die1)}${diePipsIcon(r.die2)}</span>`
      : diePipsIcon(r.die);
    const dieSum = method === 'traveller' ? `${r.die1} + ${r.die2}` : `${r.die}`;
    rows = [
      { icon: diceIcon, label: 'Roll', text: `${dieSum} + ${r.value}${addsPart} = ${r.total}` },
      { icon: DICE_TARGET_ICON, label: 'Target', text: `${r.target}` },
    ];
    outcomeLabel = r.outcomeLabel;
    outcomeClass = r.outcome; // 'success' | 'fail'
  } else if (method === 'custom') {
    const modifierPart = r.modifier > 0 ? ` + ${r.modifier}` : r.modifier < 0 ? ` - ${Math.abs(r.modifier)}` : '';
    rows = [{ icon: DICE_DIAMOND_ICON, label: 'Roll', text: `${r.dieValues.join(', ')}${modifierPart}` }];
    outcomeLabel = `Total: ${r.total}`;
    outcomeClass = 'neutral'; // no success/fail — a free-form roll has nothing to succeed or fail against
  } else if (method === 'd20' || method === 'd20-score') {
    // D&D 5e (direct request) — a single d20 + modifier, no success/fail
    // banner (same reasoning 'custom' above gives: nothing fixed on the
    // sheet to succeed or fail against, the GM judges the DC/AC live).
    const modifier = method === 'd20-score' ? r.modifier : r.value;
    const modPart = modifier >= 0 ? `+${modifier}` : `${modifier}`;
    const scorePart = method === 'd20-score' ? ` (score ${r.score})` : '';
    rows = [{ icon: DICE_DIAMOND_ICON, label: 'Roll', text: `${r.die} ${modPart}${scorePart} = ${r.total}` }];
    outcomeLabel = `Total: ${r.total}`;
    outcomeClass = 'neutral';
  } else if (method === 'pool') {
    // One row per die, each result standing on its own — deliberately no
    // outcome banner at all (outcomeLabel stays null), since a mixed pool
    // (direct follow-up request) is never summed into one number. A die's
    // own modifier (also a direct follow-up request) shows inline on just
    // its own row, e.g. "d20 + 3 = 23" — never combined with another die's.
    rows = r.rolls.map((x) => {
      const modPart = x.modifier > 0 ? ` + ${x.modifier}` : x.modifier < 0 ? ` - ${Math.abs(x.modifier)}` : '';
      const text = x.modifier ? `d${x.sides}: ${x.value}${modPart} = ${x.total}` : `d${x.sides}: ${x.value}`;
      return { icon: x.sides === 6 ? diePipsIcon(x.value) : DICE_DIAMOND_ICON, label: `d${x.sides}`, text };
    });
    outcomeLabel = null;
  } else {
    rows = [
      { icon: diePipsIcon(r.actionDie), label: 'Action', text: `${r.actionDie} + ${r.value}${addsPart} = ${r.total}` },
      { icon: DICE_DIAMOND_ICON, label: 'Challenge', text: `${r.challenge1}, ${r.challenge2}${r.match ? ' (match)' : ''}` },
    ];
    outcomeLabel = r.outcomeLabel;
    outcomeClass = r.outcome; // 'strong-hit' | 'weak-hit' | 'miss'
  }
  const rowsHtml = rows.map((row) => `
    <div class="dice-roll-row" title="${escapeHtml(row.label)}">
      <span class="dice-roll-icon">${row.icon}</span>
      <span class="dice-roll-formula">${escapeHtml(row.text)}</span>
    </div>`).join('');
  return `
    <div class="dice-roll-head">
      <h3 class="dice-roll-label">${escapeHtml(label)}</h3>
      <div class="dice-roll-head-actions">
        ${extraActionBtn}
        ${canReroll ? `<button class="icon-btn" data-dice-roll-reroll title="Roll the same dice again" aria-label="Roll the same dice again">${uiIcon('rotate-cw')}</button>` : ''}
        <button class="icon-btn" data-dice-roll-copy title="Copy result">⧉</button>
        <button class="icon-btn" data-dice-roll-journal title="Add to Journal">${JOURNAL_ADD_ICON}</button>
        <button class="icon-btn" data-dice-roll-close aria-label="Close">${uiIcon('x')}</button>
      </div>
    </div>
    <div class="dice-roll-body">
      <div class="dice-roll-rows">${rowsHtml}</div>
      ${meta && Array.isArray(meta.modNotes) && meta.modNotes.length ? `<div class="dice-roll-mods small"><span class="dim">Modifiers:</span> ${meta.modNotes.map((n) => `${escapeHtml(n.who)} ${n.value > 0 ? '+' : ''}${n.value} ${escapeHtml(MODIFIER_STAT_LABEL[n.stat] || n.stat)} <span class="dim">(${escapeHtml(String(n.from).slice(0, 60))})</span>`).join('; ')}</div>` : ''}
      ${outcomeLabel != null ? `<div class="dice-roll-outcome dice-outcome-${outcomeClass}">${escapeHtml(outcomeLabel.toUpperCase())}</div>` : ''}
    </div>`;
}


// Entity Detail's title names whichever entity it's currently showing —
// there's only ever the one active entity, so unlike every other drawer
// there's no separate list to distinguish it from.
function titleForDrawer(doc, id, profile) {
  const e = entityForDrawer(doc, id);
  if (e) return `${entityKindLabel(doc, e)} — ${e.name || 'Unnamed'}`;
  if (id === 'entity-detail' || isEntityTab(id)) return 'Entity';
  const meta = drawerMeta(resolveSlotContentId(id, profile));
  return meta ? meta.label : 'Drawer';
}

function entityForDrawer(doc, id) {
  if (id !== 'entity-detail' && !isEntityTab(id)) return null;
  return getEntity(doc, isEntityTab(id) ? id.slice(ENTITY_TAB_PREFIX.length) : (doc.entities && doc.entities.activeId)) || null;
}

// What the title row calls an entity: PC for a party character (an NPC
// tagged #character), otherwise its type's label (NPC, Location, ...).
function entityKindLabel(doc, e) {
  if (e.type === 'npc' && hasCharacterTag(e)) return 'PC';
  return entityTypeLabel(e.type, doc.settings && doc.settings.genrePack);
}

// The entity drawer's title row: its kind above its name — read-only until
// ✎ (at the row's right edge) switches it to an input, with 💾 in the ✎'s
// place to save and leave edit mode (Enter saves, Escape cancels). A name
// being typed is left alone by a re-render.
function titleRowForEntity(titleEl, doc, e) {
  const kind = `${escapeHtml(recordLabel(doc, e))}${recordStatus(e)}`;
  const editing = entityNameEditing === e.id;
  const input = titleEl.querySelector('input.drawer-title-name');
  if (editing && input && input === document.activeElement && input.dataset.entityId === e.id) {
    const k = titleEl.querySelector('.drawer-title-kind');
    if (k) k.innerHTML = kind;
    return;
  }
  const name = editing
    ? `<input class="inspector-name drawer-title-name" data-entity-field="name" data-entity-id="${escapeHtml(e.id)}" value="${escapeHtml(e.name || '')}" placeholder="Name" aria-label="Name" autocomplete="off">`
    : `<span class="drawer-title-name is-readonly" data-entity-id="${escapeHtml(e.id)}">${escapeHtml(e.name || 'Unnamed')}</span>`;
  titleEl.innerHTML = `<span class="drawer-title-kind">${kind}</span>${name}`;
}

// The entity title row's controls, left of the panel's ✕: ✎ (or 💾 while
// editing the name), 📖 Read (toggles the wiki page view) and 🗑 Delete.
function entityHeadControlsHtml(e) {
  const id = escapeHtml(e.id);
  const reading = wikiReadIds.has(e.id);
  const nameBtn = entityNameEditing === e.id
    ? `<button type="button" class="icon-btn" data-entity-name-save="${id}" title="Save the name" aria-label="Save the name">${uiIcon('save')}</button>`
    : `<button type="button" class="icon-btn" data-entity-name-edit="${id}" title="Edit the name" aria-label="Edit the name">${uiIcon('pencil')}</button>`;
  return `${nameBtn}<button type="button" class="icon-btn${reading ? ' active' : ''}" data-wiki-read="${id}" aria-pressed="${reading}" title="${reading ? 'Back to editing' : 'Read this as a wiki page'}" aria-label="Read as a wiki page">${uiIcon('book-open')}</button>${e.id === 'party' ? '' : `<button type="button" class="icon-btn" data-entity-del="${id}" title="Delete entity" aria-label="Delete entity">${uiIcon('trash-2')}</button>`}`;
}

/** Leaves name editing, saving what was typed unless cancel is set. */
function finishEntityNameEdit(cancel) {
  const id = entityNameEditing;
  if (!id) return;
  const input = root && root.querySelector('[data-drawer] input.drawer-title-name');
  const value = input ? input.value : null;
  entityNameEditing = null;
  const e = getEntity(store.get(), id);
  if (!cancel && e && value !== null && value !== (e.name || '')) store.update((d) => renameEntityEverywhere(d, id, value));
  else render();
}


// Cast's "Generate…" dropdown is the one drawer-specific control that lives
// in the HEAD (next to the close ✕) rather than the body — every other
// drawer's own controls (Party's "+ Tracker", Trade's "+ Contract", ...)
// stay inside their own body content, but Cast's search/filter/list
// already fills that space. A no-op ('') for every other drawer id.
// Both are tucked behind an icon (direct request, 2026-12-07): ＋ shows the
// Generate… dropdown; the magnifying glass shows the search box, type chips
// and tag filter in the body. The glass stays highlighted while any filter
// is still narrowing the list, so a hidden filter is never a mystery.
function castGenerateSelectHtml() {
  const genrePack = store.get().settings.genrePack;
  const filtering = !!(entitySearch || entityTypeFilter || entityGroupBy || (entityTagFilters && entityTagFilters.size));
  const select = entityGenerateOpen ? `<select class="entity-generate-select" data-entity-generate title="Create a new entity of this type">
    <option value="" selected>Generate…</option>
    ${ENTITY_TYPES.map((t) => `<option value="${t}">${entityTypeLabel(t, genrePack)}</option>`).join('')}
    <option value="generate-npc">🎲 NPC (rolled)</option>
    <option value="catalog-item">📦 Item (from catalog)</option>
  </select>` : '';
  return `${select}<button type="button" class="icon-btn${entityGenerateOpen ? ' active' : ''}" data-entity-generate-toggle aria-pressed="${entityGenerateOpen}" title="${entityGenerateOpen ? 'Hide Generate' : 'Generate a new entity'}" aria-label="Generate a new entity">${uiIcon(entityGenerateOpen ? 'minus' : 'plus')}</button>`
    + `<button type="button" class="icon-btn${entityFiltersOpen || filtering ? ' active' : ''}" data-entity-filters-toggle aria-pressed="${entityFiltersOpen}" title="${entityFiltersOpen ? 'Hide search and filters' : (filtering ? 'Search and filters (a filter is on)' : 'Search and filters')}" aria-label="Search and filters">${uiIcon('search')}</button>`;
}
// The Timeline's 🔍: shows or hides its kind, entity and in-world-date
// filters; lit while one is narrowing the list.
function timelineHeadExtra() {
  const filtering = !!(timelineKinds.size || timelineEntityId || timelineByDate);
  return `<button type="button" class="icon-btn${timelineFiltersOpen || filtering ? ' active' : ''}" data-tl-filters-toggle aria-pressed="${timelineFiltersOpen}" title="${timelineFiltersOpen ? 'Hide search and filters' : (filtering ? 'Search and filters (a filter is on)' : 'Search and filters')}" aria-label="Search and filters">${uiIcon('search')}</button>`;
}
function headExtraForDrawer(tabId) {
  // A Storyboard slot's tab (Composer/Navigator/Advisor) gets the head of
  // whatever fills it: a Hexcrawl a profile put in the Advisor slot still
  // gets its ＋, maximize and widen controls (direct bug report, 2026-12-25).
  const id = resolveSlotContentId(tabId, store.getActiveProfile());
  if (id === 'cast') return castGenerateSelectHtml();
  if (id === 'colony') return timelineHeadExtra();
  const headEntity = entityForDrawer(store.get(), id);
  if (headEntity) return entityHeadControlsHtml(headEntity);
  if (id === 'hexcrawl') return hexcrawlHeadExtra(mapMaximizeButtonHtml(id, false) + mapSpanControlsHtml(id));
  if (MAXIMIZABLE_MAPS.includes(id)) return mapMaximizeButtonHtml(id, false) + mapSpanControlsHtml(id);
  // (Party's ＋ picker lives on the Party panel's own "Party" section header.)
  // Guide/Documents' top-of-drawer intro tips have no in-content header of
  // their own to sit next to (unlike a Settings group's <h3> or Documents'
  // own "Reference Library" <h4>, both wrapped directly where they're
  // rendered) — the drawer's own chrome title fills that role instead, so
  // the toggle icon lives in its head-extra slot; the tip text itself still
  // unfolds inside the drawer body (guide()/documents()), reading
  // ui.helpOpen the same way every other instance does.
  // The Gallery's search, tags and notes group: its arrow sits here, left of
  // the panel's close button; lit while a search or tag filter is on.
  if (id === 'gallery') {
    const filtering = !!galleryFilter.trim() || galleryTagFilters.size > 0;
    return `<button type="button" class="icon-btn${filtering ? ' active' : ''}" data-gallery-details-toggle aria-expanded="${galleryDetailsOpen}" title="${galleryDetailsOpen ? 'Hide search and tags' : `Search and tags${filtering ? ' (a filter is on)' : ''}`}" aria-label="Search and tags">${galleryDetailsOpen ? uiIcon('chevron-down') : uiIcon('chevron-right')}</button>`;
  }
  if (id === 'guide') return helpToggle('guide-intro');
  if (id === 'documents') return helpToggle('documents-intro');
  // Direct follow-up request: "The tooltip must be on the top row right-
  // aligned from the title 'Dungeon Crawl'" — same relocation as Guide/
  // Documents just above: dungeoncrawl()'s own head no longer renders the
  // toggle itself, just the helpBody() text it reveals.
  if (id === 'dungeoncrawl') return helpToggle('dungeoncrawl-intro');
  return '';
}

// Every ephemeral UI flag a drawer template might read, in one place.
function buildDrawerUi() {
  return {
    encounterFormHtml, timelineKinds, timelineEntityId, timelineCollapsed, timelineBrief, timelineEditing, timelineByDate, timelineFiltersOpen, nextBeatOpen,
    oracleFilter, expandedOracleGroups, oracleEditorOpen, oracleTagEditorOpen, oracleTagFilter, oracleResult, oracleListTab, oracleRouteToNavigator: oracleRoutingActive(), oracleFieldRoute: oracleFieldRouteActive() ? oracleFieldRoute : null, oracleRouteResults, navigatorStepMapLink, docFilter, docTagFilters, docTagEditorOpen, docRenameOpen, docTagListOpen, docMissingListOpen, docSort, docSortMenuOpen, statblockAddOpen, collapsedStatblockGroups, recapOpen, graphView, graphSceneId, graphSelectedId, graphTypes,
    fiveLeaguesInfoOpen, fiveLeaguesItemNotesOpen, bgCustomDetailFor, entityBioEditing, timelineAddStepFor, timelineTale,
    entitySearch, entitySelectMode, entitySelected, entityTypeFilter, entityGroupBy, entityTagFilters, entityTagListOpen, entityFiltersOpen, entityLinkArmedId, catalogPickerOpen, catalogSearch, relPickerOpen, relPickerFilter, storageInfo: store.storageInfo(),
    enhancementDraft, expandedEnhancements, basesOfInfluenceToggled, expandedConflictDepth, expandedSceneFields, collapsedToolbars, expandedPartyMembers, expandedPartyStatField, collapsedOverview, expandedRelationships, collapsedEntityTags, expandedContracts, tradeLocationTagFilter, mechanicsScanning, tocScanning, tocOfferOpen, tocLibrary: store.getAppConfig().tocLibrary || {}, rulebookTerms: store.getAppConfig().rulebookTerms || {}, rulebookTables: store.getAppConfig().rulebookTables || {}, rbOracleOpen, rbOracleTab, rbGlossaryQuery, rbGlossaryCategory, rbOracleResult, rbScanning, canScanToc: canScanToc(), lensPickerOpen, lensDraw, whyLensPickerOpen, whyLensDraw, suggestedOracleEntries, dismissedStoryOptionIds, selectedStoryOptionIds, expandedDashboardSections, expandedSceneNpcs, expandedLocationDetails, expandedFactionsNearby, collapsedActorGroups, inspirationDrafts, refDocBlobKeys, refDocBlobKeysLoaded, expandedWhatConflicts,
    factionsActive: isModuleVisible(store.getActiveProfile(), 'faction-events'),
    composerWizardStep, composerTab, composerWizardResults, composerWizardOffset, composerWizardTargets, composerWizardOffer: composerWizardOffer(), guideReorderMode, guideDocView, shadowdarkImportResult,
    wikiReadIds, wikiPlayerView, wikiRedLinkPick, wikiSettingsOpen, wikiGraphDepth, wikiSearch, wikiType, wikiTopicsOpen, wikiTimeline: wikiTimelineOn, partyMembersBrief, storyTurnEdit, weaponPick,
    advisorOracleResults, advisorDrafts, advisorConsequenceDraw, sceneSummaryOverride,
    expandedGuideNodes, guideRenameOpen,
    partyTrackerAddOpen, partyTrackerDraftKind, partyTrackerDraftName, partyTrackersEditOpen, collapsedPartySections,
    tradeLocationId, tradeContractAddOpen,
    journalEditOpen, journalEventDate, graphFilter, graphLens, helpOpen, settingsMenuOpen, settingsTab, rulesetsSubTab, aboutOpen,
    galleryFilter, galleryTab, galleryTagFilters, galleryTagListOpen, galleryDetailsOpen, galleryUploadDraft, linkFetchState, drive: driveUi(),
    battlemapPlacingIcon, battlemapCamera, battlemapGalleryPickOpen, battlemapGallerySearch, battlemapGalleryTags, entityGalleryPick, entityGallerySearch, entityGalleryTags,
    hexcrawlPlacingIcon, hexcrawlPaletteMenu, hexcrawlCamera, hexcrawlSelectedHex, hexcrawlRange, hexcrawlRiverStart, hexcrawlRoadStart,
    dungeonCrawlPending, dungeonCrawlSelected, dungeonCrawlDetailZoom, dungeonCrawlMergeMode, dungeonCrawlMergeSelection, dungeonCrawlArmedDressing, dungeonCrawlConvertEntrance,
    contentPackFlags, contentPackImporting, dataPackImporting, licenseDocLoading, canLoadReference: canLoadRulesetReference(),
    refDocLocation: { protocol: location.protocol, hostname: location.hostname }, exportIncludeAttachments, exportAttachmentsPreview,
    worldTrackerTab, worldTrackerSelectedSector, worldTrackerMigrateOpen,
    expandedTurnStepGroups, editingTurnStepListId, turnStepListsCollapsed, turnStepMoveEditOpen, turnStepBranchEditOpen, colonyPanelTab, partyPanelTab,
    // Faction Events' own docked-in-WHERE state (see factionEventsDockedInWhere's
    // comment above) — workspace/index.js's WHERE view reads these to render
    // the same renderFactionEvents() body a second way when docked.
    factionEventsDockedInWhere, factionEventsDrafts, factionEventsFactionFilterId, factionEventsLocationFilterId, factionEventsStepFactionId,
    factionRoundHistoryOpen, entityDetailFocusEventId, conflictEscalationSuggestions, locationProximity,
    // Campaigns / Ruleset Profile Editor Settings tabs (design/adr/rules-
    // profiles-multi-campaign.md) — drawers/index.js stays a pure
    // (doc, ui) -> html renderer with no store.js import of its own, so
    // this campaign/profile registry data (which lives outside any one
    // campaign document) is threaded through the same ui bag every other
    // drawer already reads.
    campaigns: store.listCampaigns(), profiles: store.listProfiles(),
    activeProfileId: (store.getActiveProfile() || {}).id, editingProfileId: currentEditingProfileId(),
    profileDraft: getProfileDraft(currentEditingProfileId()),
    profileDraftDirty: isProfileDraftDirty(currentEditingProfileId()),
    // Settings restructuring: the Campaigns tab's own module checkboxes
    // edit the ACTIVE campaign's assigned profile, independently of
    // whichever profile the Rulesets tab's own "Displayed for Edit" picker
    // currently shows — a separate draft/dirty pair so toggling one in
    // Campaigns doesn't require first navigating to Rulesets to pick the
    // same profile there. Same getProfileDraft/isProfileDraftDirty
    // functions, just keyed by the active campaign's own profile id.
    // Settings → Campaigns' configured campaign (configCampaignId) — its
    // own doc (loaded via store.loadCampaign, else the active one while
    // that load is still in flight) and its profile's draft.
    configCampaignId: configCampaignId(),
    configCampaignDoc: store.peekCampaign(configCampaignId()) || store.get(),
    configProfileId: configCampaignProfileId(),
    configProfileDraft: getProfileDraft(configCampaignProfileId()),
    configProfileDraftDirty: isProfileDraftDirty(configCampaignProfileId()),
    showAllGenrePacksInRpe,
    // Phase B (entitlement layer, domain/entitlements.js): just the raw
    // map, not the whole appConfig — mirrors passing activeProfileId
    // rather than the whole profile registry object elsewhere in this bag.
    // canAccessGameSystem(appConfig, id) is still the one function that
    // reads it; drawers/index.js calls it as
    // canAccessGameSystem({ entitlements: ui.entitlements }, id).
    entitlements: store.getAppConfig().entitlements || {},
  };
}

// A drawer body's innerHTML is fully torn down and rebuilt on every
// render (see below) — including the Guide's own contenteditable text box
// (.guide-editor, resize:vertical/overflow-y:auto, so a GM can shrink it
// and scroll within a long reference doc). Replacing innerHTML resets
// scrollTop to 0 on both the body itself and any such nested scrollable
// box, which — confirmed, a real reported bug — snapped the Guide editor
// back to the top every time a GM clicked an inline @mention link inside
// it (any store.update() re-renders the whole shell). Capturing/restoring
// scrollTop across the replace fixes it generically for the drawer body
// itself (helps a long Cast/Journal list too) and specifically for
// `[data-guide-input]` (there's exactly one visible at a time, so
// re-querying it by that same attribute after the rebuild finds "the same"
// logical box even though the DOM node itself is new).
function replaceBodyPreservingScroll(body, html) {
  const bodyScrollTop = body.scrollTop;
  const guideEditor = body.querySelector('[data-guide-input]');
  const guideScrollTop = guideEditor ? guideEditor.scrollTop : null;
  const kept = keptScrolls(body);
  body.innerHTML = html;
  body.scrollTop = bodyScrollTop;
  restoreKeptScrolls(body, kept);
  if (guideScrollTop != null) {
    const newGuideEditor = body.querySelector('[data-guide-input]');
    if (newGuideEditor) newGuideEditor.scrollTop = guideScrollTop;
  }
}

// Same fix, same reported bug, for .mc-workspace (Composer/Navigator) —
// [data-workspace] itself doesn't scroll (desktop/tablet); each card
// scrolls independently via its own .workspace-card-body (styles/
// cockpit.css). renderWorkspace() always emits exactly two, in the same
// order (Composer then Navigator, storyboard-grid) — matched up by index
// rather than a per-card id, since neither card has one of its own to key
// off. A GM scrolled deep into either one editing a WHO/WHERE/WHAT/WHY/HOW
// field — any field commit re-renders the whole shell — used to snap both
// back to the top; this captures/restores each independently instead.
function replaceWorkspacePreservingScroll(el, html) {
  const scrollTops = [...el.querySelectorAll('.workspace-card-body')].map((s) => s.scrollTop);
  const kept = keptScrolls(el);
  el.innerHTML = html;
  el.querySelectorAll('.workspace-card-body').forEach((s, i) => { if (scrollTops[i] != null) s.scrollTop = scrollTops[i]; });
  restoreKeptScrolls(el, kept);
}

// An inner list that scrolls on its own (the Oracle panel's table list)
// keeps its place across a redraw: it carries data-keep-scroll="name".
function keptScrolls(el) {
  const out = new Map();
  el.querySelectorAll('[data-keep-scroll]').forEach((s) => out.set(s.dataset.keepScroll, s.scrollTop));
  return out;
}
function restoreKeptScrolls(el, kept) {
  el.querySelectorAll('[data-keep-scroll]').forEach((s) => {
    if (kept.has(s.dataset.keepScroll)) s.scrollTop = kept.get(s.dataset.keepScroll);
  });
}

// After a new roll, each table list scrolls so the rolled row sits in view.
function scrollOracleListsToPick() {
  if (!oracleListScrollPending || !root) return;
  const lists = root.querySelectorAll('[data-oracle-list]');
  if (!lists.length) return;
  oracleListScrollPending = false;
  lists.forEach((list) => {
    const row = list.querySelector('.oracle-pick.is-picked');
    if (row) list.scrollTop = Math.max(0, row.offsetTop - (list.clientHeight - row.offsetHeight) / 2);
  });
}

// Faction Events (docs/adr/0031/0032) renders via its own pure function
// (ui/drawers/factionEvents.js) instead of drawers/index.js's renderDrawer()
// switch — that file already imports factionTurnSectionHtml FROM
// drawers/index.js (to reuse the exact same live Faction Turn card inside
// its Roster section), so routing renderDrawer() through it too would be a
// circular import between the two files. This is the one drawer id with a
// special case here; 'advisor'/'composer'/'navigator' (design/UX-ROADMAP.md
// Steps 3 and 4/5 — Advisor rides along in the tab strip whenever a real
// drawer is pinned open on desktop, and all three are permanently pinned
// tabs at compact widths, phone AND tablet) are the others; everything
// else (open/close/tab-switch/width) is identical to any other DRAWERS
// entry.
function renderActiveDrawerHtml(doc) {
  if (!activeDrawer) return '';
  // Direct bug report: a drawer panel going fully blank (e.g. reported on
  // a real mobile device) with no way to recover — this function's own
  // result is a single template-literal return value per drawer, so ANY
  // thrown exception anywhere inside one drawer's render aborts the WHOLE
  // thing with nothing returned at all, not even its own head/toolbar.
  // guarded() (below) already turns a thrown exception into a visible
  // toast for every CLICK-driven call path, but this same function is
  // ALSO reached from store.subscribe(render) on every document change —
  // including the very first render after store.load() resolves on boot
  // — a path guarded() never wraps at all, so a throw there used to be
  // fully silent (logged to the console only, which "most GMs never
  // open" per guarded()'s own comment) and left whatever was already in
  // the drawer body (often nothing, on a fresh boot) permanently stuck.
  // This one try/catch covers every call path at once, turning a mystery
  // blank panel into a visible, reportable error message instead.
  try {
    return renderActiveDrawerHtmlUnguarded(doc);
  } catch (err) {
    console.error('Drawer render failed:', err);
    return `<div class="drawer-render-error">
      <p><b>This panel failed to render.</b></p>
      <p class="dim small">${escapeHtml((err && err.message) || 'Unknown error')}</p>
      <p class="dim small">Try switching to another tab and back, or reloading the page. If this keeps happening, please report the message above.</p>
    </div>`;
  }
}
function renderActiveDrawerHtmlUnguarded(doc) {
  // Panel anchoring: defensive only — toggleAnchorPanel() removes an
  // anchored id from openDrawers (and reassigns activeDrawer away from
  // it) the moment it's anchored, per the direct follow-up request that
  // it disappear from the navbar entirely rather than stay listed, so
  // activeDrawer should never legitimately equal an anchored id in normal
  // operation. Kept as a cheap guard against double-mounting the same
  // interactive content in two places at once if some future code path
  // ever sets activeDrawer without going through that function.
  if (anchoredPanels.includes(activeDrawer)) {
    const m = drawerMeta(activeDrawer);
    return `<div class="anchored-elsewhere-placeholder">
      <p><b>${escapeHtml(m ? m.label : activeDrawer)}</b> is anchored to the Storyboard.</p>
      <button type="button" class="btn ghost sm" data-storyboard-unanchor="${escapeHtml(activeDrawer)}">${uiIcon('arrow-left-to-line')} Return to the tab strip</button>
    </div>`;
  }
  if (activeDrawer === 'faction-events') {
    return renderFactionsPanel(doc, factionsPanelUi());
  }
  // Pinned SLOT ids (design/adr/rules-profiles-multi-campaign.md) resolve
  // through the active profile — renderPositionContent() then dispatches
  // to the right renderer, whether that's a built-in or some other
  // module. A bare BUILTIN_CONTENT_IDS value (a freed built-in opened
  // directly from the top nav, e.g. activeDrawer === 'dashboard') is
  // already a resolved content id, not a slot — render it AS ITSELF,
  // never re-resolved through a slot mapping (that was the actual bug:
  // clicking the freed "Composer" button used to re-resolve through the
  // Composer SLOT, which a profile may have long since reassigned
  // elsewhere, e.g. to Colony under 5PFH).
  if (BUILTIN_POSITION_IDS.includes(activeDrawer)) {
    return renderPositionContent(resolveSlotContentId(activeDrawer, store.getActiveProfile()), doc, buildDrawerUi());
  }
  if (BUILTIN_CONTENT_IDS.includes(activeDrawer)) {
    return renderPositionContent(activeDrawer, doc, buildDrawerUi());
  }
  // An entity tab (entity:<id>) renders the Entity view; its entity is the
  // active one (normalizeEntityTabs keeps the two in step).
  // In the drawer, the entity's name is edited in the drawer's title row
  // (titleRowForEntity), so the editor leaves out its own name field.
  return renderDrawer(isEntityTab(activeDrawer) ? 'entity-detail' : activeDrawer, doc, { ...buildDrawerUi(), nameInDrawerTitle: true });
}

// A live Story Option the GM hasn't yet rolled/journaled/dismissed is
// exactly "a decision waiting for GM confirmation" per the Advisor's own
// definition (functional-requirements-v3.md's Terminology table) — the
// most direct existing signal for the tab strip's pending-decision flag
// (design/UX-ROADMAP.md Step 3), without inventing a new tracked flag.
function hasPendingAdvisorDecision(doc) {
  return buildStoryOptions(doc, { limit: 20 }).some((o) => !dismissedStoryOptionIds.has(o.id));
}

function factionsPanelUi() {
  return {
    factionsTab, factionsDetailId, factionsSearch, factionsWebPair, factionsOpenSections, factionsClassicOpen, factionsRetellOpen,
    factionsHistFilter, factionsRecordOpen, runSkip, factionsFilter,
    factionsHookFilter, factionsOracleRoll, factionsHookClaim,
    reviewSkip, reviewTab, reviewModifyId, reviewRejectId,
    factionEventsOpts: { factionEventsDrafts, factionEventsFactionFilterId, factionEventsLocationFilterId, factionEventsStepFactionId, factionRoundHistoryOpen, conflictEscalationSuggestions },
  };
}
// The peek popover (U2): one fixed card, rendered on every pass.
function renderEntityPeek() {
  const el = root && root.querySelector('[data-entity-peek-pop]');
  if (!el) return;
  const doc = store.get();
  const html = peekEntityId && doc ? entityPeekHtml(doc, peekEntityId, { pinned: peekPinned, confirm: peekConfirm, fromId: peekFromId }) : '';
  if (!html) { peekEntityId = ''; peekConfirm = ''; }
  el.hidden = !html;
  el.innerHTML = html;
}
// Opens the Factions panel, optionally on one faction's page.
function openFactionsPanel(factionId = '') {
  factionsDetailId = factionId;
  if (factionId) factionsTab = 'factions';
  if (anchoredPanels.includes('faction-events')) focusDrawerPanel('faction-events');
  else openDrawerTab('faction-events');
  return render();
}

function renderDrawerBody() {
  drawerBodyDraws++;
  scheduleDraftRestore();
  const doc = store.get();
  const body = root && root.querySelector('[data-drawer-body]');
  const drawerEl = root && root.querySelector('[data-drawer]');
  // Direct follow-up request: remember each drawer's own scroll position
  // across a tab switch — captured/restored here since every drawer-body
  // update (this function's own two call sites: the full render() and any
  // local-toggle-only re-render) funnels through it. Saves the OUTGOING
  // drawer's scrollTop (still accurate — the body hasn't been replaced
  // yet) only when the active drawer identity actually changed since the
  // last time this ran, not on every incidental re-render of the SAME
  // drawer (which already keeps its own scroll position for free, since
  // replacing a child's innerHTML doesn't reset an ancestor's scrollTop).
  const switchedDrawer = !!drawerEl && activeDrawer !== lastRenderedDrawerId;
  // Direct follow-up request: "show the panel with all headers collapsed
  // whenever opening or changing tabs to the Campaign panel" — every time
  // (not just a genuine fresh open, unlike Party's own "only when opening
  // the Party Tracker" rule above) the active drawer BECOMES 'colony',
  // collapse every one of its own sections. Placed here (not
  // openDrawerTab's own "genuinely new" guard) so switching straight from
  // an already-pinned tab, not just opening it fresh, also resets it.
  if (switchedDrawer && activeDrawer === 'colony') {
    checkTimelineSoon();
    setSectionsCollapsed(CAMPAIGN_SECTION_KEYS.filter((sec) => !CAMPAIGN_GUIDE_KEYS.has(sec.key)), true);
    setSectionsCollapsed(CAMPAIGN_SECTION_KEYS.filter((sec) => CAMPAIGN_GUIDE_KEYS.has(sec.key)), false);
  }
  if (switchedDrawer && lastRenderedDrawerId) drawerScrollPositions.set(lastRenderedDrawerId, drawerEl.scrollTop);
  if (body) replaceBodyPreservingScroll(body, renderActiveDrawerHtml(doc));
  if (switchedDrawer && drawerEl) drawerEl.scrollTop = drawerScrollPositions.get(activeDrawer) || 0;
  lastRenderedDrawerId = activeDrawer;
  // Rules Profile Storyboard positions (design/adr/rules-profiles-multi-
  // campaign.md): a module's own local UI state (a tab, a toggle, a
  // collapsed section — World Tracker's Sectors tab, Party's member
  // expand, ...) lives in the SAME module whether it's opened as an
  // ordinary drawer OR pinned to Composer/Navigator/Advisor by the active
  // profile — but Composer/Navigator/Advisor are a completely separate DOM
  // subtree from [data-drawer-body] (renderActiveDrawerHtml above never
  // touches them). Without this, every renderDrawerBody()-driven local
  // toggle (this is by far the majority of onClick's handlers) would
  // silently mutate state while the visibly-positioned copy of that same
  // module never repaints — a real reported bug (World Tracker's Sectors
  // grid and Party's member statblocks not opening once positioned).
  // Cheap relative to a full render(): no nav/header/edge recomputation,
  // just re-running the same three content renderers render() already
  // calls unconditionally on every full render.
  const workspaceEl = root && root.querySelector('[data-workspace]');
  if (workspaceEl && !isCompactTab()) {
    const profile = store.getActiveProfile();
    replaceWorkspacePreservingScroll(workspaceEl, renderStoryboardGrid(doc, buildDrawerUi(), profile));
  }
  const copilotBodyEl = root && root.querySelector('[data-copilot-body]');
  if (copilotBodyEl) {
    const profile = store.getActiveProfile();
    const advisorContentId = resolvePositionContentId(profile, 'advisor');
    copilotBodyEl.innerHTML = renderPositionContent(advisorContentId, doc, buildDrawerUi());
  }
  // Same one-time sizing pass as render()'s — expanding a contract row only
  // comes through here, and its seeded text needs to open at full height.
  if (root) root.querySelectorAll('.oracle-field-textarea').forEach(autoGrowSceneField);
  scrollOracleListsToPick();
  syncBattlemapVideos();
  // Clicking any entity link (inline mention, WHO/WHERE chip, relationship
  // chip, graph node, ...) sets this so the Cast inspector's name field is
  // immediately focused+selected once it renders — "single click opens it
  // AND puts you right on the name," not just a switch to the Cast tab.
  if (focusInspectorNameNextRender) {
    focusInspectorNameNextRender = false;
    // In the panel the name is read-only until ✎; a just-created entity
    // with no name yet opens straight into editing it.
    const titled = entityForDrawer(doc, activeDrawer);
    if (titled && drawerEl && !String(titled.name || '').trim() && entityNameEditing !== titled.id) {
      entityNameEditing = titled.id;
      titleRowForEntity(drawerEl.querySelector('[data-drawer-title]'), doc, titled);
      const extra = drawerEl.querySelector('[data-drawer-head-extra]');
      if (extra) { const h = headExtraForDrawer(activeDrawer); extra.innerHTML = h; extra.__src = h; }
    }
    const nameInput = root && (root.querySelector('[data-drawer] input.drawer-title-name') || root.querySelector('.inspector-name'));
    if (nameInput) { nameInput.focus(); nameInput.select(); }
  }
  // Current Location's "🔗" (data-location-edit-relationships) — focuses
  // the "add relationship" row's type select (.rel-add, drawers/index.js's
  // inspector()) instead of the name field above, since the GM's actual
  // next action here is picking a target entity + type, not renaming
  // anything.
  if (focusInspectorRelationshipNextRender) {
    focusInspectorRelationshipNextRender = false;
    const relTypeSelect = root && root.querySelector('[data-entity-link-type]');
    if (relTypeSelect) relTypeSelect.focus();
  }
}

// A store.update() that fails to persist (most commonly localStorage quota
// exceeded — see store.js's persist()) rolls back and throws, by design
// (Article VIII: never show a change as "there" when it silently failed to
// save). But every delegated handler above calls store.update() bare, with
// no try/catch — an uncaught throw there used to mean the interaction just
// silently did nothing (the state visibly reverted via the rollback
// render(), and the actual error only ever reached the browser console,
// which most GMs never open). Wrapping dispatch here means ANY handler
// failure — not just this one cause — surfaces as a toast instead of a
// click that appears to do nothing. This is the single choke point every
// interaction already passes through (rule 4: one delegated listener per
// event type), so it's one wrapper, not one try/catch per call site.
function guarded(fn) {
  return function guardedHandler(ev) {
    try { return fn(ev); } catch (err) {
      console.error('Interaction failed:', err);
      toast(`Couldn't save — ${err && err.message ? err.message : 'an error occurred'}. Storage may be full; try exporting your campaign as a backup.`);
    }
  };
}

// ---- helpers ------------------------------------------------------------
const SYNC_MENU_TEXT = {
  live: 'Synced · up to date',
  connecting: 'Syncing…',
  offline: 'Offline · changes saved here',
  locked: 'Sync: this device needs approval',
  error: 'Sync problem · see Sync',
  disabled: 'Sync is turned off for this account',
};

/** Names of this account's other devices that have the open campaign
 *  open right now (presence-lite). */
function otherDevicesHere(s) {
  const me = account.getState().device && account.getState().device.id;
  return (s.presence || []).filter((id) => id !== me).map((id) => sync.deviceName(id));
}

// The sync dot's look per sync status ('off' hides it).
const SYNC_DOT = { live: 'ok', connecting: 'busy', offline: 'warn', locked: 'warn', error: 'error', disabled: 'warn' };

/** The sync-status dot on the logo and the conflict chip in the header,
 *  painted in place (never a full render). */
function paintSyncIndicators() {
  if (!root) return;
  const s = sync.getState();
  const signedIn = account.getState().status === 'signed-in';
  const dot = root.querySelector('[data-brand-sync-dot]');
  if (dot) {
    const look = signedIn ? SYNC_DOT[s.status] : null;
    dot.hidden = !look;
    if (look) {
      dot.setAttribute('data-sync-look', look);
      const others = otherDevicesHere(s);
      const label = `${SYNC_MENU_TEXT[s.status]}${others.length ? ` · also open on ${others.join(', ')}` : ''}`;
      dot.setAttribute('title', label);
      dot.setAttribute('aria-label', label);
      dot.setAttribute('role', 'img');
    }
  }
  const wrap = root.querySelector('[data-sync-conflicts-wrap]');
  if (!wrap) return;
  const list = signedIn ? (s.conflicts || []) : [];
  wrap.hidden = !list.length;
  if (!list.length) syncConflictsOpen = false;
  const chip = wrap.querySelector('[data-sync-conflicts-toggle]');
  chip.innerHTML = `${uiIcon('triangle-alert')} ${list.length} edit${list.length === 1 ? '' : 's'} overwritten`;
  chip.setAttribute('title', 'Changed on another device at the same time');
  chip.setAttribute('aria-expanded', String(syncConflictsOpen));
  const panel = wrap.querySelector('[data-sync-conflicts-panel]');
  panel.hidden = !syncConflictsOpen;
  if (!syncConflictsOpen) return;
  const rows = list.slice().reverse().map((c) => {
    const who = escapeHtml(c.from ? sync.deviceName(c.from) : 'another device');
    const detail = c.deleted
      ? `Deleted on ${who} while you were editing it.`
      : `Yours: <q>${escapeHtml(c.mineText)}</q><br>Now: <q>${escapeHtml(c.theirsText)}</q> (from ${who})`;
    return `<div class="sync-conflict" data-sync-conflict="${escapeHtml(c.id)}">
      <div class="sync-conflict-label">${escapeHtml(c.label)}</div>
      <div class="small dim">${detail}</div>
      <div class="sync-conflict-actions">
        ${c.deleted ? '' : `<button type="button" class="btn sm" data-sync-conflict-keep="${escapeHtml(c.id)}">Keep mine</button>`}
        <button type="button" class="btn ghost sm" data-sync-conflict-dismiss="${escapeHtml(c.id)}">${c.deleted ? 'OK' : 'Keep theirs'}</button>
      </div>
    </div>`;
  }).join('');
  panel.innerHTML = `<p class="small">Changed on another device at the same time. Their version is in place; you can put yours back.</p>${rows}${list.length > 1 ? '<button type="button" class="btn ghost sm" data-sync-conflict-dismiss="">Keep theirs for all</button>' : ''}`;
}

/** The GMAtlas logo/title menu: who's signed in (and how sync is doing),
 *  then account, Settings, Help, About and sign-out. */
function brandMenuHtml() {
  const a = account.getState();
  const s = sync.getState();
  const signedIn = a.status === 'signed-in';
  let head;
  if (signedIn) {
    const name = a.user.displayName || a.user.email;
    const syncLine = SYNC_MENU_TEXT[s.status] || (store.syncStatus(store.getAppConfig().activeCampaignId) ? 'Syncing…' : 'This campaign isn’t synced');
    const others = otherDevicesHere(s);
    const presence = others.length ? `<span class="brand-menu-presence" data-sync-presence>Also open on ${escapeHtml(others.join(', '))}</span>` : '';
    head = `<strong>${escapeHtml(name)}</strong>${a.user.displayName ? `<span>${escapeHtml(a.user.email)}</span>` : ''}<span class="brand-menu-sync" data-sync-state="${escapeHtml(s.status)}">${escapeHtml(syncLine)}</span>${presence}`;
  } else if (a.status === 'unavailable') {
    head = '<strong>Not signed in</strong><span>Everything is saved on this device.</span>';
  } else {
    head = '<strong>Not signed in</strong><span>Sign in to sync campaigns across your devices.</span>';
  }
  const items = [];
  if (signedIn) {
    items.push('<button type="button" role="menuitem" data-menu-account>Account</button>');
    items.push('<button type="button" role="menuitem" data-menu-sync>Sync</button>');
  } else if (a.status !== 'unavailable') {
    items.push('<button type="button" role="menuitem" data-menu-account>Sign in</button>');
  }
  items.push('<hr>');
  items.push('<button type="button" role="menuitem" data-menu-open-settings>Settings</button>');
  items.push('<button type="button" role="menuitem" data-menu-help>Help &amp; guides</button>');
  items.push('<button type="button" role="menuitem" data-menu-home>GMAtlas home</button>');
  items.push('<button type="button" role="menuitem" data-menu-open-about>About</button>');
  if (signedIn) items.push('<hr>', '<button type="button" role="menuitem" data-menu-sign-out>Sign out</button>');
  return `<div class="brand-menu-account">${head}</div>${items.join('')}`;
}

/** Imports Shadowdark monsters or gear (domain/shadowdarkImport.js) into the
 *  current campaign and reports the result under the importer. */
function runShadowdarkImport(text, kind, onDone) {
  const { items, error } = parseShadowdark(text, kind);
  if (error) { shadowdarkImportResult = error; toast(error); return renderDrawerBody(); }
  let added = 0;
  let skipped = [];
  const settings = store.get().settings;
  store.update((d) => { const r = importShadowdark(d, items, kind, settings); added = r.added; skipped = r.skipped; return r.campaign; });
  const what = kind === 'gear' ? 'gear item' : 'monster';
  shadowdarkImportResult = `Imported ${added} ${what}${added === 1 ? '' : 's'}${skipped.length ? `; skipped ${skipped.length} already here (${skipped.slice(0, 5).join(', ')}${skipped.length > 5 ? '…' : ''})` : ''}.`;
  toast(shadowdarkImportResult);
  if (onDone) onDone();
  return renderDrawerBody();
}

// Shadowdark's torch ticks in real time: once a second, the visible
// countdown text is updated in place (no re-render), and a torch that has
// just burned down is put out, logged to the Journal and announced.
function tickTorch() {
  const el = root && root.querySelector('[data-torch-remaining]');
  const doc = store.get();
  if (!doc || !doc.party || !doc.party.light || lightState(doc).startedAt === null) return;
  const left = lightRemaining(doc, Date.now());
  if (el) el.textContent = left > 0 ? formatLight(left) : 'Out';
  if (left <= 0) {
    const label = lightState(doc).label;
    store.update((d) => addNote(lightBurnOut(d), `The ${label.toLowerCase()} gutters out. Darkness.`, 'Shadowdark'));
    toast(`The ${label.toLowerCase()} has gone out`);
  }
}

/** Whether the Composer should ask to run the Encounter wizard: the campaign
 *  has no Encounter yet, the wizard isn't running, and the GM hasn't said
 *  "Not now" for this campaign this session. */
function composerWizardOffer() {
  const doc = store.get();
  if (!doc || Number.isInteger(composerWizardStep) || composerOfferDismissed.has(doc.meta && doc.meta.id)) return false;
  return !listEncounters(doc).length;
}

/** Copies text to the clipboard: the async Clipboard API where allowed
 *  (https or localhost), else a hidden textarea and execCommand (file://). */
async function copyText(textToCopy) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(textToCopy); return true; }
  } catch { /* fall back below */ }
  const ta = document.createElement('textarea');
  ta.value = textToCopy;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

function toast(msg) {
  const el = root.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.classList.remove('show'); el.hidden = true; }, 2200);
}

function restoreFocus(sel) {
  const el = root.querySelector(sel);
  if (el) { const v = el.value; el.focus(); try { el.setSelectionRange(v.length, v.length); } catch {} }
}

function exportJournal() {
  const doc = store.get();
  const text = (doc.journal || []).map((e) => `${new Date(e.createdAt).toLocaleString()} — ${e.source}\n${stripHtml(e.text)}`).join('\n\n');
  download(`${exportFilePrefix()}-journal-${stamp()}.txt`, text || 'No journal entries.');
}

function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function stamp() { return new Date().toISOString().slice(0, 19).replace(/:/g, '-'); }
// Settings' exports all start "gmatlas-<active profile name>-".
function exportFilePrefix() { return `gmatlas-${profileFileSlug(store.getActiveProfile())}`; }
function stripHtml(s) { return String(s || '').replace(/<[^>]+>/g, ''); }
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// docs/adr/0041 Phase 13b — the scene WHO's NPC groups/scene-fields hang
// off, resolved fresh at click/change time (never stale — this app fully
// re-renders after every mutation, so "the latest scene" is always
// consistent between a render and the next click on it). Null before the
// first Continue Story, same as `doc.scenes` being empty.
function currentSceneId() {
  const scenes = store.get().scenes || [];
  return scenes.length ? scenes[scenes.length - 1].id : null;
}
