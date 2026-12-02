// starchartArt.js — the star chart's stars and worlds (direct request,
// 2026-12-01). Art: assets/starchart/*.webp, rendered by
// scripts/starchart-art.py on a transparent background. The planet classes
// and star types are the ones Starforged names; the art is our own.
// `art` lists the pictures one kind has (a hex keeps the one it was given);
// `scale` is its size on the hex (1 = a planet).

const planet = (key, label, n) => ({ key: `planet-${key}`, label, group: 'Planets', scale: 1, art: Array.from({ length: n }, (_, i) => `planet-${key}-${i + 1}.webp`) });
const moon = (key, label) => ({ key: `moon-${key}`, label, group: 'Moons', scale: 0.62, art: [`moon-${key}.webp`] });
const sun = (key, label, scale = 1.3) => ({ key: `sun-${key}`, label, group: 'Stars', scale, art: [`sun-${key}.webp`] });

export const STARCHART_BODIES = [
  sun('red', 'Smoldering red star'), sun('orange', 'Glowing orange star'), sun('blue', 'Burning blue star'),
  sun('young', 'Young star in a cloud'), sun('white-dwarf', 'White dwarf'), sun('corrupted', 'Corrupted star'),
  sun('neutron', 'Neutron star'), sun('binary', 'Binary stars'), sun('black-hole', 'Black hole', 1.45),
  sun('hypergiant', 'Hypergiant', 1.45), sun('artificial', 'Artificial star'), sun('unstable', 'Unstable star'),
  planet('desert', 'Desert world', 2), planet('furnace', 'Furnace world', 2), planet('grave', 'Grave world', 2),
  planet('ice', 'Ice world', 2), planet('jovian', 'Jovian world', 3), planet('jungle', 'Jungle world', 2),
  planet('ocean', 'Ocean world', 2), planet('rocky', 'Rocky world', 2), planet('shattered', 'Shattered world', 2),
  planet('tainted', 'Tainted world', 2), planet('vital', 'Vital world', 2),
  moon('barren', 'Barren moon'), moon('ice', 'Ice moon'), moon('volcanic', 'Volcanic moon'),
  moon('ocean', 'Ocean moon'), moon('jungle', 'Jungle moon'), moon('hazy', 'Hazy moon'),
];

export function findStarchartBody(key) {
  return STARCHART_BODIES.find((b) => b.key === key) || null;
}

/** Words in a Location's tags, type, biome or overview that say which
 *  picture fits, most telling first. Spectral classes are case-sensitive. */
export const STAR_WORDS = [
  [/black[ -]?hole/i, 'black-hole'], [/neutron|pulsar/i, 'neutron'], [/white dwarf|\bD[ABCOQZ]\d?\b/, 'white-dwarf'],
  [/binary|twin (stars|suns)/i, 'binary'], [/hypergiant|supergiant|red giant/i, 'hypergiant'],
  [/artificial|dyson/i, 'artificial'], [/unstable|supernova/i, 'unstable'], [/corrupt/i, 'corrupted'],
  [/young star|protostar|molecular cloud/i, 'young'], [/red dwarf|red star|\bM\d/i, 'red'],
  [/blue (star|giant)|\b[OBA]\d(\.\d)?[IV]/, 'blue'],
];
export const PLANET_WORDS = [
  [/shatter|broken world/i, 'shattered'], [/taint|toxic|poison/i, 'tainted'], [/furnace|volcan|lava|molten/i, 'furnace'],
  [/grave|dead world|tomb/i, 'grave'], [/jovian|gas[ -]giant/i, 'jovian'], [/jungle|rainforest/i, 'jungle'],
  [/ocean|water world|archipelago/i, 'ocean'], [/\bice\b|icy|frozen|tundra|glaci/i, 'ice'], [/desert|arid|dune/i, 'desert'],
  [/vital|garden|terran|earth-?like|temperate/i, 'vital'],
];
export const MOON_WORDS = [
  [/volcan|lava|furnace/i, 'volcanic'], [/ocean/i, 'ocean'], [/jungle|forest|vital|garden/i, 'jungle'],
  [/\bice\b|icy|frozen/i, 'ice'], [/taint|toxic|haz[ey]|thick atmosphere/i, 'hazy'],
];
