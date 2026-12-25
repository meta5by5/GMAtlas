// rulebookText.js — a term's tooltip text for any renderer (direct request,
// 2026-12-24): the rulebook's own description once a scan found it
// (domain/rulebookTerms.js), else the summary the app ships. shell.js points
// it at the app-wide library and the campaign's ruleset once, at mount, the
// same resolver posture as imageSrc.js.

import { rulebookTermText } from '../domain/rulebookTerms.js';
import { activeRulebooks, campaignGlossary, glossaryEntryText } from '../domain/rulebookLibrary.js';
import { glossaryLookup } from '../domain/modifiers.js';
import { helpTip } from './helpTip.js';

let resolve = () => ({ library: null, rulesetId: '' });

export function setRulebookTermResolver(fn) { resolve = typeof fn === 'function' ? fn : () => ({ library: null, rulesetId: '' }); }

/** The description of term `kind`/`key`, or `fallback`. */
export function termText(kind, key, fallback = '') {
  const { library, rulesetId } = resolve() || {};
  return rulebookTermText(library, rulesetId, kind, key, fallback);
}

// --- The rulebook glossary (direct request, 2026-12-25) --------------------
// The campaign's glossary (domain/rulebookLibrary.js), worked out once per
// change of the tables read or of the campaign's game systems, so a form can
// look a typed term up on every render without rebuilding it.

let glossarySource = () => ({ campaign: null, tables: null });
let cache = { key: null, tables: null, glossary: [] };

export function setGlossaryResolver(fn) { glossarySource = typeof fn === 'function' ? fn : () => ({ campaign: null, tables: null }); }

/** The glossary for the open campaign. */
export function currentGlossary() {
  const { campaign, tables } = glossarySource() || {};
  if (!campaign) return [];
  const key = activeRulebooks(campaign).map((b) => b.id).join(',');
  if (cache.tables === tables && cache.key === key) return cache.glossary;
  cache = { key, tables, glossary: campaignGlossary(campaign, tables) };
  return cache.glossary;
}

/** The glossary entry a typed term means, or null. */
export function lookupTerm(text) { return glossaryLookup(currentGlossary(), text); }

/** A ⓘ tooltip for a term found in the glossary, else ''. */
export function glossaryTip(text) {
  const g = lookupTerm(text);
  return g ? helpTip(glossaryEntryText(g)) : '';
}

/** The tables read from the rulebooks (appConfig.rulebookTables). */
export function currentRulebookTables() {
  const { tables } = glossarySource() || {};
  return tables || {};
}
