// rulebookText.js — a term's tooltip text for any renderer (direct request,
// 2026-12-24): the rulebook's own description once a scan found it
// (domain/rulebookTerms.js), else the summary the app ships. shell.js points
// it at the app-wide library and the campaign's ruleset once, at mount, the
// same resolver posture as imageSrc.js.

import { rulebookTermText } from '../domain/rulebookTerms.js';

let resolve = () => ({ library: null, rulesetId: '' });

export function setRulebookTermResolver(fn) { resolve = typeof fn === 'function' ? fn : () => ({ library: null, rulesetId: '' }); }

/** The description of term `kind`/`key`, or `fallback`. */
export function termText(kind, key, fallback = '') {
  const { library, rulesetId } = resolve() || {};
  return rulebookTermText(library, rulesetId, kind, key, fallback);
}
