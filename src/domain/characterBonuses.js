// characterBonuses.js — every modifier and bonus a character's picks
// grant, as plain lines for the wiki page's Basics card: Character Type,
// Origin traits, Background, Skills, armor and gear (Five Leagues), and
// whatever numeric modifiers the record's traits and background details
// name (domain/battle.js entityModifiers). Pure and DOM-free.

import {
  findFiveLeaguesCharacterType, findFiveLeaguesSkill, findFiveLeaguesBackground,
  findFiveLeaguesArmorType, findFiveLeaguesArmorTrait, FIVE_LEAGUES_WEAPON_TRAITS,
} from '../data/fiveLeaguesCharacter.js';
import { findFiveLeaguesOrigin } from '../data/fiveLeaguesOrigins.js';
import { entityModifiers } from './battle.js';
import { formatModifier } from './modifiers.js';

const clean = (s) => String(s == null ? '' : s).trim();

/** Lines like "Origin (Human) — Driven: The only origin ...", in the order
 *  Character Type, Origin, Background, Skills, Armor, Weapons, Items, then
 *  parsed modifiers. Empty when the record carries none of these. */
export function characterBonusLines(entity, glossary = []) {
  if (!entity) return [];
  const out = [];
  const seen = new Set();
  const push = (line) => {
    const l = clean(line);
    if (l && !seen.has(l)) { seen.add(l); out.push(l); }
  };

  const type = findFiveLeaguesCharacterType(entity.fiveLeaguesCharacterType);
  if (type) push(`Character Type (${type.label}): ${type.text}`);

  const origin = findFiveLeaguesOrigin(entity.fiveLeaguesOrigin);
  if (origin) {
    for (const t of origin.traits || []) push(`Origin (${origin.label}) — ${t.name}: ${t.text}`);
    if (origin.skillExpertise) push(`Origin (${origin.label}) — Skill expertise: ${origin.skillExpertise}`);
  }

  const bg = findFiveLeaguesBackground(entity.fiveLeaguesBackground);
  if (bg) push(`Background (${bg.label}): ${bg.text}`);

  for (const k of Array.isArray(entity.fiveLeaguesSkills) ? entity.fiveLeaguesSkills : []) {
    const s = findFiveLeaguesSkill(k);
    push(s ? `Skill (${s.label}): +2 on Proficiency Tests — ${s.uses}` : `Skill (${k}): +2 on Proficiency Tests`);
  }

  const armor = entity.fiveLeaguesArmor && typeof entity.fiveLeaguesArmor === 'object' ? entity.fiveLeaguesArmor : null;
  if (armor) {
    const body = findFiveLeaguesArmorType(armor.bodyType);
    if (body && body.armor) push(`Armor (${body.label}): Armor ${body.armor}${body.note ? `. ${body.note}` : ''}`);
    else if (body && body.note) push(`Armor (${body.label}): ${body.note}`);
    if (armor.shield) push('Shield: +1 Armor against ranged attacks; may Parry melee strikes');
    if (armor.helmet) push('Helmet: a double on the post-game Injury Table knocks the character out instead');
    for (const k of Array.isArray(armor.improvements) ? armor.improvements : []) {
      const t = findFiveLeaguesArmorTrait(k);
      if (t) push(`Armor trait (${t.label}): ${t.text}`);
    }
  }

  for (const g of Array.isArray(entity.statblocks) ? entity.statblocks : []) {
    if (!g || g.archived) continue;
    for (const w of Array.isArray(g.weapons) ? g.weapons : []) {
      const name = clean(w && w.name) || 'Weapon';
      if (clean(w && w.damage)) push(`Weapon (${name}): Overcome Armor / Toughness ${clean(w.damage)}`);
      const named = clean(w && w.traits).toLowerCase();
      for (const t of FIVE_LEAGUES_WEAPON_TRAITS) {
        if (named.includes(t.label.toLowerCase())) push(`Weapon (${name}) — ${t.label}: ${t.text}`);
      }
    }
    for (const it of Array.isArray(g.items) ? g.items : []) {
      if (clean(it && it.name) && clean(it && it.notes)) push(`Item (${clean(it.name)}): ${clean(it.notes)}`);
    }
  }

  for (const m of entityModifiers(entity, glossary)) push(`${formatModifier(m)} (${m.from})`);
  return out;
}
