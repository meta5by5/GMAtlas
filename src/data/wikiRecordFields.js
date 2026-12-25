// wikiRecordFields.js — which fields a wiki page lays out for each entity
// type, grouped into the page's record sections (design/WIKI-ROADMAP.md).
// Content, not code: a genre pack or later phase extends a type by adding
// rows here.
//
// The page shows only fields that are set, and only fields the entity
// record itself shows for this genre (direct request, 2026-12-08). So each
// section and field carries the same rules the record's cards use:
//   genres     shows only for these genre packs
//   notGenres  shows for every other pack
//   tags       the entity must carry one of these tags (e.g. World)
//   notTags    hidden when the entity carries any of these tags
//   kinds      a Location's place kind must be one of these ('' = none set)
// Fields the record doesn't show (retired or bookkeeping) aren't listed,
// and the page never invents an "other fields" section for them.
//
// kind:
//   text    a short string           long    prose, drawn with wiki links
//   number  a number                 bool    yes/no
//   list    an array of strings      ref     one entity id
//   refs    an array of entity ids   items   an array of records, one line each
//   object  one record, one line per field

import { PLACE_DETAIL_FIELDS } from './placeDetails.js';

export const SCIFI_GENRES = ['sci-fi-generic', 'hostile'];

export const WIKI_COMMON_SECTION = {
  id: 'basics',
  title: 'Basics',
  fields: [
    ['tags', 'Tags', 'list'],
  ],
};

export const WIKI_RECORD_SECTIONS = {
  npc: [
    { id: 'npc', title: 'Character', fields: [['currentGoal', 'Current goal', 'text']] },
    // Background details and traits (direct request, 2026-12-25; domain/battle.js).
    { id: 'npc-background', title: 'Background & traits', fields: [['backgroundDetails', 'Background', 'items'], ['traits', 'Traits', 'list']] },
  ],
  faction: [
    {
      id: 'faction-profile',
      title: 'Faction card',
      fields: [
        ['hq', 'HQ', 'text'],
        ['leadership', 'Leadership', 'text'],
        ['scenarioSeed', 'Scenario seed', 'long'],
        ['agenda', 'Agenda', 'long'],
        ['fear', 'Fear', 'text'],
        ['need', 'Need', 'text'],
        ['secret', 'Secret', 'text'],
      ],
    },
    {
      id: 'faction-ratings',
      title: 'Ratings',
      fields: [
        ['force', 'Force', 'number'],
        ['cunning', 'Cunning', 'number'],
        ['wealth', 'Wealth', 'number'],
        ['hp', 'HP', 'number'],
        ['facCreds', 'Resource points (RP)', 'number'],
      ],
    },
    {
      id: 'faction-holdings',
      title: 'Holdings',
      fields: [
        ['homeworldId', 'Homeworld', 'ref'],
        ['assets', 'Assets', 'list'],
        ['factionAssets', 'Faction assets', 'items'],
        ['basesOfInfluence', 'Bases of influence', 'items'],
        ['governedLocationIds', 'Governs', 'refs'],
      ],
    },
  ],
  location: [
    {
      // The same details the record's Place details card shows, picked by
      // place kind and genre (data/placeDetails.js).
      id: 'location-details',
      title: 'Place details',
      fields: [
        ['objectType', 'Location type', 'text', { genres: SCIFI_GENRES, kinds: ['', 'region', 'hex', 'site', 'building', 'other'] }],
        ...PLACE_DETAIL_FIELDS.map((f) => [f.key, f.label, f.key === 'locationStory' ? 'long' : 'text', { kinds: f.kinds, genres: f.genres }]),
      ],
    },
    {
      id: 'location-uwp',
      title: 'World Profile',
      genres: SCIFI_GENRES,
      tags: ['world'],
      fields: [
        ['hex', 'Hex', 'text', { tags: ['system', 'star'] }],
        ['zone', 'Zone', 'text', { tags: ['system', 'star'] }],
        ['worldSize', 'World size', 'text', { notTags: ['system', 'star'] }],
        ['atmosphere', 'Atmosphere', 'text', { notTags: ['system', 'star'] }],
        ['biome', 'Biome', 'text', { notTags: ['system', 'star'] }],
        ['hydrographics', 'Hydrographics', 'text', { notTags: ['system', 'star'] }],
        ['gasGiant', 'Gas giant in system', 'bool', { notTags: ['system', 'star'] }],
      ],
    },
    {
      id: 'location-demographics',
      title: 'World Demographics',
      genres: SCIFI_GENRES,
      tags: ['world'],
      notTags: ['system', 'star'],
      fields: [
        ['starport', 'Starport', 'text'],
        ['bases', 'Bases', 'list'],
        ['techLevel', 'Tech level', 'text'],
        ['lawLevel', 'Law level', 'text'],
        ['tradeCodes', 'Trade codes', 'list'],
        ['developmentLevel', 'Economy', 'text'],
        ['population', 'Population', 'text'],
        ['government', 'Government', 'text'],
      ],
    },
  ],
  conflict: [
    {
      id: 'conflict-cast',
      title: 'Who and where',
      fields: [
        ['protagonistIds', 'Protagonists', 'refs'],
        ['antagonistIds', 'Antagonists', 'refs'],
        ['bystanderIds', 'Bystanders', 'refs'],
        ['factionIds', 'Factions involved', 'refs'],
        ['assetIds', 'Assets present', 'refs'],
        ['locationIds', 'Places', 'refs'],
        ['siteDescription', 'Site description', 'long'],
        ['surroundings', 'Immediate surroundings', 'long'],
      ],
    },
    {
      id: 'conflict-core',
      title: 'Encounter',
      fields: [
        ['status', 'Status', 'text'],
        ['locationId', 'Takes place at', 'ref'],
        ['situation', 'Situation', 'long'],
        ['intent', 'Intent', 'text'],
        ['objective', 'Objective', 'long'],
        ['encounterMode', 'Mode', 'text'],
        ['encounterActivity', 'Activity', 'text'],
        ['threat', 'Threat', 'number'],
        ['mystery', 'Mystery', 'number'],
        ['statedCause', 'Stated cause', 'text'],
        ['rootCause', 'Root cause', 'text'],
        ['causeGapHook', 'Cause gap hook', 'text'],
        ['thirdPartyCasualty', 'Third-party casualty', 'text'],
        ['sessionHooks', 'Session hooks', 'items'],
      ],
    },
    // Battle Conditions and Results (direct request, 2026-12-25).
    { id: 'conflict-battle', title: 'Battle', fields: [['battleConditions', 'Battle Conditions', 'items'], ['battleResults', 'Battle Results', 'items']] },
    {
      id: 'conflict-depth',
      title: 'Depth',
      fields: [
        ['deepRootSummary', 'Deep root', 'long'],
        ['precipitatingIncident', 'Precipitating incident', 'long'],
        ['lastDeescalationAttempt', 'Last de-escalation attempt', 'long'],
        ['partyLeverage', 'Party leverage', 'long'],
        ['gmNotes', 'GM notes', 'long'],
        ['irreversibleFacts', 'Irreversible facts', 'items'],
        ['factionPostures', 'Faction postures', 'items'],
      ],
    },
  ],
  'faction-conflict': [
    {
      id: 'faction-conflict-state',
      title: 'Conflict',
      fields: [
        ['stage', 'Stage (1-7)', 'number'],
        ['conflictStatus', 'Status', 'text'],
        ['stakesKind', 'Stakes', 'text'],
        ['stakes', 'What is at stake', 'long'],
        ['origin', 'Origin', 'long'],
        ['resolutionPath', 'Resolution', 'text'],
        ['parentConflictId', 'Branched from', 'ref'],
      ],
    },
    {
      id: 'faction-conflict-sides',
      title: 'Participants',
      fields: [['sides', 'Participants', 'items'], ['conflictBackground', 'Conflict Background', 'long']],
    },
    {
      id: 'faction-conflict-pressure',
      title: 'Pressure (0-3)',
      fields: [
        ['pressureUrgency', 'Urgency', 'number'],
        ['pressureExposure', 'Public exposure', 'number'],
        ['pressureDrain', 'Resource drain', 'number'],
        ['pressureCivilian', 'Civilian impact', 'number'],
      ],
    },
  ],
};
