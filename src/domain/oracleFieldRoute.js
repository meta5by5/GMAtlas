// oracleFieldRoute.js — an oracle roll sent back to the field it was asked
// for (direct request, 2026-12-28): a field's oracle link opens the Oracle
// panel, and what is rolled there is added to that field. Pure and DOM-free.
//
// A target is { kind: 'entity', id, field } (a text field on an entity:
// overview, revealed, hq, agenda...) or { kind: 'scene', id, field } (one of
// a scene's Scene Details fields: opening, driver, clue...).

import { getEntity, updateEntity } from './entities.js';
import { updateSceneField } from './session.js';

/** A roll's result as text for a field: the result, or a group roll's
 *  results one per line as "Table: result". */
export function oracleResultText(roll) {
  if (!roll) return '';
  if (Array.isArray(roll.lines)) return roll.lines.map((l) => `${l.label}: ${l.result}`).join('\n');
  return String(roll.result ?? '');
}

// A result as the field holds it: a one-line field (separator '; ') gets a
// group roll's lines joined on one line.
const asField = (text, separator) => {
  const t = String(text || '').trim();
  return separator.includes('\n') ? t : t.split('\n').map((l) => l.trim()).filter(Boolean).join(separator);
};

/** The field's text now, or null when the target is not there. */
export function oracleTargetValue(campaign, target) {
  if (!target || !target.field) return null;
  if (target.kind === 'entity') {
    const e = getEntity(campaign, target.id);
    return e ? String(e[target.field] || '') : null;
  }
  if (target.kind === 'scene') {
    const s = ((campaign && campaign.scenes) || []).find((x) => x && x.id === target.id);
    return s ? String(s[target.field] || '') : null;
  }
  return null;
}

/** Adds `text` to the end of the target field, after `separator` when the
 *  field already holds something. A one-line field (`separator` '; ') gets
 *  a group roll's lines joined the same way. Unchanged (the same object)
 *  when the target is gone or there is nothing to add. */
export function appendOracleResultToField(campaign, target, text, { separator = '\n' } = {}) {
  const now = oracleTargetValue(campaign, target);
  const add = asField(text, separator);
  if (now === null || !add) return campaign;
  const value = now.trim() ? `${now.replace(/\s+$/, '')}${separator}${add}` : add;
  if (target.kind === 'entity') return updateEntity(campaign, target.id, { [target.field]: value });
  return updateSceneField(campaign, target.id, target.field, value);
}

/** Another row picked for a roll already added to the field: its last copy
 *  of the old result becomes the new one. Unchanged (the same object) when
 *  the field no longer holds the old result (edited since). */
export function reviseOracleResultInField(campaign, target, oldText, newText, { separator = '\n' } = {}) {
  const now = oracleTargetValue(campaign, target);
  const from = asField(oldText, separator);
  if (now === null || !from) return campaign;
  const at = now.lastIndexOf(from);
  if (at < 0) return campaign;
  const value = now.slice(0, at) + asField(newText, separator) + now.slice(at + from.length);
  if (target.kind === 'entity') return updateEntity(campaign, target.id, { [target.field]: value });
  return updateSceneField(campaign, target.id, target.field, value);
}
