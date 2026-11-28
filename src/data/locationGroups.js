// locationGroups.js — how a Location's linked places are grouped on its
// record and its wiki page (domain/entities.js groupLocationLinks), per
// genre. Content, not code: the three levels are the same idea everywhere
// (the widest setting, the realm or system inside it, the place inside
// that), named and tagged the way each genre talks about places.
//
// A Location falls in the first level whose tags (or wiki place kind) it
// carries, checked widest first; anything else linked is "linked to" the
// third level.

export const LOCATION_GROUP_SCHEMES = {
  scifi: {
    levels: [
      { id: 'zone', label: 'Zone', tags: ['zone', 'sector'] },
      { id: 'system', label: 'System', tags: ['system', 'star'] },
      { id: 'planet', label: 'Planet', tags: ['planet', 'world', 'moon'] },
    ],
    linkedLabel: 'Linked to the planet',
  },
  // Direct request (2026-11-26): zone = the world (or a plane), system = a
  // kingdom or continent of that world, planet = a region such as a valley,
  // a mountain range or a city.
  fantasy: {
    levels: [
      { id: 'zone', label: 'World', tags: ['world', 'plane', 'realm', 'cosmos'] },
      { id: 'system', label: 'Kingdom or continent', tags: ['kingdom', 'continent', 'empire', 'nation', 'realm-kingdom'] },
      { id: 'planet', label: 'Region', tags: ['region', 'valley', 'mountains', 'mountain-range', 'range', 'forest', 'wilds', 'coast', 'island', 'city', 'town', 'village'], placeKinds: ['region'] },
    ],
    linkedLabel: 'Linked to the region',
  },
};

/** Whether a campaign's places are sci-fi ones (star charts and planetary
 *  surfaces, Hexcrawl's two kinds of map), from its settings. */
export function isSciFiPlaces(settings) {
  return locationGroupScheme(settings) === LOCATION_GROUP_SCHEMES.scifi;
}

/** Genre packs (and rulesets) whose places are grouped the fantasy way. */
const FANTASY_GENRE_PACKS = ['fantasy', 'dnd5e', 'shadowdark'];

/** The scheme for a campaign's settings: fantasy for a fantasy genre pack
 *  (or Ironsworn, which plays with the fantasy tables), sci-fi otherwise. */
export function locationGroupScheme(settings) {
  const s = settings || {};
  if (s.statRuleset === 'ironsworn' || FANTASY_GENRE_PACKS.includes(s.genrePack)) return LOCATION_GROUP_SCHEMES.fantasy;
  return LOCATION_GROUP_SCHEMES.scifi;
}
