// rulebookTables.js — the rulebooks whose roll tables and modifiers GMAtlas
// reads from the GM's own PDF (direct request, 2026-12-25; domain/
// rulebookTables.js reads them, domain/modifiers.js finds the modifiers).
// Each book's tables also ship, encrypted so that only the book's own PDF
// opens them (assets/rulebook-tables/, domain/rulebookLock.js): an owned
// license plus the GM's copy of the PDF is the activation
// (design/adr/rulebook-tables.md).
//
// `license` is the book's license (data/licenses.js) and `file` the PDF the
// shipped tables were built from. `system` is the Game System (data/rulesConstitution.js) that turns the
// book on; `match` finds its PDF among the Reference Library's titles;
// `catalogs` adds the trait and background lists GMAtlas already ships for
// that game to its glossary, so a typed trait finds its text the same way.

import { FIVE_LEAGUES_ENEMY_TRAITS } from './fiveLeaguesEnemyTraits.js';
import { FIVE_LEAGUES_BACKGROUNDS, FIVE_LEAGUES_WEAPON_TRAITS, FIVE_LEAGUES_ARMOR_TRAITS } from './fiveLeaguesCharacter.js';

const fromCatalog = (list, category, table) => (list || []).map((x) => ({
  term: x.label || x.name || x.key, text: x.text || x.description || '', category, table,
}));

export const RULEBOOKS = [
  {
    id: '5lfb', label: 'Five Leagues from the Borderlands', short: '5LFB', system: 'fiveleagues', license: 'fiveleagues',
    file: 'assets/docs/5LFB/five-leagues-from-the-borderlands-3e.pdf',
    match: /five leagues from the borderlands/i,
    catalogs: () => [
      ...fromCatalog(FIVE_LEAGUES_ENEMY_TRAITS, 'encounter', 'Enemy traits'),
      ...fromCatalog(FIVE_LEAGUES_WEAPON_TRAITS, 'encounter', 'Weapon traits'),
      ...fromCatalog(FIVE_LEAGUES_ARMOR_TRAITS, 'encounter', 'Armor traits'),
      ...fromCatalog(FIVE_LEAGUES_BACKGROUNDS, 'character', 'Backgrounds'),
    ],
  },
  { id: '5lfb-compendium', label: 'Five Leagues Compendium', short: '5LFB Compendium', system: 'fiveleagues', license: 'fiveleagues-compendium', file: 'assets/docs/5LFB/Five Leagues - Compendium_Final_Digital.pdf', match: /five leagues.*compendium/i },
  { id: '5pfh', label: 'Five Parsecs From Home', short: '5PFH', system: 'fivepfh', license: 'fivepfh', file: 'assets/docs/5PFH/Five Parsecs From Home v3.pdf', match: /five parsecs from home/i },
  { id: '5pfh-compendium', label: 'Five Parsecs Compendium', short: '5PFH Compendium', system: 'fivepfh', license: 'fivepfh-compendium', file: 'assets/docs/5PFH/Five Parsecs - Compendium Includes Bug Hunt.pdf', match: /(five parsecs|5pfh).*compendium/i },
  { id: 'planetfall', label: 'Five Parsecs: Planetfall', short: 'Planetfall', system: 'planetfall', license: 'planetfall', file: 'assets/docs/5PFH/Five Parsecs - Planetfall 1.2.pdf', match: /planetfall/i },
];

export function findRulebook(id) { return RULEBOOKS.find((b) => b.id === id) || null; }
