// placeholders.js — the Gallery's placeholder pictures (direct request,
// 2026-12-28): a picture for each kind of place, one for every monster, and
// a head-and-shoulders silhouette, man and woman, for each people a
// rulebook offers. They are drawings (data/mapArt.js's style, drawn by
// ui/mapArt.js), not stored Gallery images: domain/placeholders.js lists the
// ones whose license is in use in a campaign, so dropping a ruleset (Bug
// Hunt from a 5PFH campaign, say) drops its pictures with it. An entity with
// no picture of its own shows the one that fits it.

// `license` is a data/licenses.js id; 'core' is GMAtlas's own, always shown.
// Kinds of place. `match` lists the place kinds (wiki.js PLACE_KINDS, the
// Hexcrawl map types, Five Leagues' locationTypeIcon) and tags that pick it.
export const LOCATION_PLACEHOLDERS = [
  { key: 'village', label: 'Village', art: 'village', match: ['village', 'hamlet', 'farmstead'] },
  { key: 'town', label: 'Town', art: 'town', match: ['town', 'settlement'] },
  { key: 'city', label: 'City', art: 'city', match: ['city', 'capital', 'metropolis'] },
  { key: 'keep', label: 'Keep', art: 'keep', match: ['keep', 'castle', 'fort', 'fortress', 'stronghold', 'citadel'] },
  { key: 'tower', label: 'Tower', art: 'tower', match: ['tower', 'spire', 'lighthouse'] },
  { key: 'temple', label: 'Temple', art: 'temple', match: ['temple', 'shrine', 'church', 'monastery', 'abbey', 'cathedral'] },
  { key: 'ruins', label: 'Ruins', art: 'ruins', match: ['ruins', 'ruin'] },
  { key: 'cave', label: 'Cave', art: 'enemy-hideout', match: ['cave', 'cavern', 'grotto', 'mine'] },
  { key: 'dungeon', label: 'Dungeon', art: 'dungeon', match: ['dungeon', 'delve', 'crypt', 'tomb', 'catacombs', 'vault'] },
  { key: 'lair', label: 'Monster Lair', art: 'lair', match: ['lair', 'monster-lair', 'den', 'nest', 'hive'] },
  { key: 'camp', label: 'Camp', art: 'enemy-camp', match: ['camp', 'enemy-camp', 'encampment', 'campsite'] },
  { key: 'raiders', label: 'Bandits / Raiders', art: 'raiders', match: ['raiders', 'bandits', 'enemy-hideout', 'hideout', 'pirates'] },
  { key: 'port', label: 'Port', art: 'port', match: ['port', 'harbor', 'harbour', 'docks', 'spaceport', 'starport'] },
  { key: 'station', label: 'Station', art: 'station', match: ['station', 'outpost', 'space station'] },
  { key: 'derelict', label: 'Derelict', art: 'derelict', match: ['derelict', 'wreck', 'hulk', 'wreckage'] },
  { key: 'beacon', label: 'Beacon', art: 'beacon', match: ['beacon', 'relay'] },
  { key: 'hazard', label: 'Hazard', art: 'hazard', match: ['hazard', 'space-hazard'] },
  { key: 'anomaly', label: 'Cursed / Anomaly', art: 'anomaly', match: ['anomaly', 'cursed', 'space-anomaly'] },
  { key: 'patrol', label: 'Patrol', art: 'patrol', match: ['patrol', 'space-patrol'] },
  { key: 'building', label: 'Building', art: 'home_base', match: ['building', 'house', 'inn', 'tavern', 'shop', 'hall', 'manor'] },
  { key: 'room', label: 'Room', art: 'door', match: ['room', 'chamber'] },
  { key: 'level', label: 'Level / Floor', art: 'stairs-down', match: ['level', 'floor', 'deck'] },
  { key: 'forest', label: 'Forest', art: 'forest', match: ['forest', 'woods', 'jungle'] },
  { key: 'region', label: 'Region', art: 'mountains', match: ['region', 'wilds', 'valley', 'mountains', 'range', 'hills'] },
  { key: 'realm', label: 'Realm / World', art: 'realm', match: ['realm', 'world', 'plane', 'planet'] },
  { key: 'hex', label: 'Hex', art: 'hex', match: ['hex'] },
  { key: 'unexplored', label: 'Unexplored', art: 'unexplored', match: ['unexplored'] },
  { key: 'unknown', label: 'Unknown', art: 'unknown', match: ['unknown'] },
  // Any other Location.
  { key: 'site', label: 'Location', art: 'type-location', match: ['site', 'other'] },
];

// Every Bestiary entry.
export const MONSTER_PLACEHOLDER = { key: 'monster', label: 'Monster', art: 'type-lifeform' };

// The peoples each rulebook offers. `look` names the features the
// silhouette draws (data/placeholderArt.js); `one` draws a single figure
// for a people with no men and women (a robot).
export const PEOPLE_PLACEHOLDERS = [
  { license: 'core', peoples: [{ key: 'human', label: 'Human', look: [] }] },
  { license: 'fivepfh', peoples: [
    { key: 'human', label: 'Human', look: [] },
    { key: 'engineer', label: 'Engineer', look: ['bigHead', 'slight'] },
    { key: 'kerin', label: "K'Erin", look: ['broad', 'heavyBrow', 'tusks'] },
    { key: 'soulless', label: 'Soulless', look: ['visor', 'bald'] },
    { key: 'precursor', label: 'Precursor', look: ['tallHead', 'pointedEars'] },
    { key: 'feral', label: 'Feral', look: ['catEars', 'muzzle'] },
    { key: 'swift', label: 'Swift', look: ['crest', 'muzzle', 'wings', 'bald'] },
    { key: 'bot', label: 'Bot', look: ['robot'], one: true },
  ] },
  { license: 'fivepfh-compendium', peoples: [
    { key: 'krag', label: 'Krag', look: ['short', 'broad', 'heavyBrow', 'beard'] },
    { key: 'skulker', label: 'Skulker', look: ['slight', 'roundEars', 'muzzle'] },
  ] },
  { license: 'fiveleagues', peoples: [
    { key: 'human', label: 'Human', look: [] },
    { key: 'feyblood', label: 'Fey-blood', look: ['pointedEars'] },
    { key: 'duskling', label: 'Duskling', look: ['pointedEars', 'glowEyes'] },
    { key: 'preen', label: 'Preen', look: ['crest', 'beak', 'bald'] },
    { key: 'halfling', label: 'Halfling', look: ['short'] },
    { key: 'feral', label: 'Feral', look: ['catEars', 'muzzle'] },
  ] },
  { license: 'fiveleagues-compendium', peoples: [
    { key: 'deepkin', label: 'Deep Kin', look: ['short', 'broad', 'glowEyes'] },
    { key: 'dwarf', label: 'Dwarf', look: ['short', 'broad', 'beard'] },
    { key: 'elriki', label: 'Elriki', look: ['tallHead', 'pointedEars'] },
    { key: 'felid', label: 'Felid', look: ['catEars', 'muzzle'] },
    { key: 'gnawling', label: 'Gnawling Renegade', look: ['short', 'roundEars', 'muzzle'] },
    { key: 'kobold', label: 'Kobold', look: ['short', 'horns', 'muzzle', 'bald'] },
    { key: 'skysworn', label: 'Skysworn', look: ['wings', 'crest'] },
    { key: 'winged', label: 'Winged', look: ['wings'] },
  ] },
  { license: 'dnd5e', peoples: [
    { key: 'dragonborn', label: 'Dragonborn', look: ['broad', 'horns', 'muzzle', 'bald'] },
    { key: 'dwarf', label: 'Dwarf', look: ['short', 'broad', 'beard'] },
    { key: 'elf', label: 'Elf', look: ['pointedEars'] },
    { key: 'gnome', label: 'Gnome', look: ['short', 'slight', 'bigHead'] },
    { key: 'halfelf', label: 'Half-Elf', look: ['pointedEars'] },
    { key: 'halforc', label: 'Half-Orc', look: ['broad', 'heavyBrow', 'tusks'] },
    { key: 'halfling', label: 'Halfling', look: ['short'] },
    { key: 'human', label: 'Human', look: [] },
    { key: 'tiefling', label: 'Tiefling', look: ['horns'] },
  ] },
  { license: 'shadowdark', peoples: [
    { key: 'dwarf', label: 'Dwarf', look: ['short', 'broad', 'beard'] },
    { key: 'elf', label: 'Elf', look: ['pointedEars'] },
    { key: 'goblin', label: 'Goblin', look: ['short', 'longEars', 'bald'] },
    { key: 'halfling', label: 'Halfling', look: ['short'] },
    { key: 'halforc', label: 'Half-Orc', look: ['broad', 'heavyBrow', 'tusks'] },
    { key: 'human', label: 'Human', look: [] },
  ] },
  { license: 'traveller', peoples: [
    { key: 'human', label: 'Human', look: [] },
    { key: 'aslan', label: 'Aslan', look: ['mane', 'catEars', 'muzzle'] },
    { key: 'vargr', label: 'Vargr', look: ['catEars', 'muzzle', 'bald'] },
  ] },
];

export const GENDERS = [{ key: 'm', label: 'Man' }, { key: 'f', label: 'Woman' }];
