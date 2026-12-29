// wikiTimeline.js — the campaign Timeline as a wiki page (direct request,
// 2026-12-28): the story told the way the Timeline panel tells it, read
// only. Acts and Scenes, or for a turn game each Campaign Turn's Tale with
// its Stages and Scenes. Every Encounter and place links to its wiki page.
// Player View keeps only what players may see: shared Encounters, and the
// places of theirs that are shared; scene descriptions and Journal lines
// (turn steps, turn changes) stay the GM's. Needs the overlaid document,
// as the Timeline panel does. Pure and DOM-free.

import { getEntity } from './entities.js';
import { storyMode, storyTimeline, activeTurnWorkflows, stepTitleAndDetails } from './storyStructure.js';
import { listTales, taleView } from './tales.js';
import { encounterLocationIds } from './encounters.js';
import { findTurnStep, plainStepTitle } from './nextBeat.js';
import { sharedWithPlayers } from './wiki.js';
import { STORY_OPENING } from '../data/storyStructures.js';

const day = (iso) => (iso ? String(iso).slice(0, 10) : '');
const named = (campaign, id) => ({ id, name: ((getEntity(campaign, id) || {}).name) || 'Unnamed' });

/** The Timeline for the wiki: `{ mode: 'acts'|'turns', groups }`. Each
 *  group is `{ title, entityId, stages: [{ title, items }] }` (an act has
 *  one untitled stage). An item is a scene `{ kind: 'scene', number, text,
 *  date, encounters, steps }`, a loose Encounter `{ kind: 'encounter', id,
 *  name, status, date, places }` or, for the GM, a Journal line `{ kind:
 *  'turn-step'|'campaign-turn', text, date }`. Groups and stages with
 *  nothing to show are dropped. */
export function wikiTimeline(campaign, { player = false } = {}) {
  const seen = (id) => { const e = getEntity(campaign, id); return !!e && (!player || sharedWithPlayers(e)); };
  const enc = (id, fallback = {}) => {
    const e = getEntity(campaign, id) || fallback;
    return {
      kind: 'encounter', id, name: e.name || fallback.label || 'Unnamed encounter', status: e.status || fallback.status || '',
      date: day(e.createdAt || fallback.at),
      places: getEntity(campaign, id) ? encounterLocationIds(campaign, e).filter(seen).map((p) => named(campaign, p)) : [],
    };
  };
  const stepTitles = (slot, ids) => ids.map((sid) => {
    const f = slot ? findTurnStep(campaign, slot, sid) : null;
    return f ? plainStepTitle(stepTitleAndDetails(f.step.text).title || f.step.text) : '';
  }).filter(Boolean);
  const keep = (stages) => stages.filter((s) => s.items.length);
  const mode = storyMode(campaign);

  if (mode === 'turns') {
    const groups = [];
    const flows = activeTurnWorkflows(campaign);
    for (const w of flows) {
      for (const t of listTales(campaign, w.slot)) {
        const view = taleView(campaign, w.slot, t.id);
        const stages = keep(view.stages.map((st) => ({
          title: st.stage.label,
          items: [
            ...st.scenes.map(({ scene, encounter, stepIds }) => ({
              kind: 'scene', number: scene.number, text: player ? '' : String(scene.summary || '').trim(), date: day(scene.createdAt),
              encounters: encounter && seen(encounter.id) ? [enc(encounter.id)] : [],
              steps: stepTitles(w.slot, stepIds),
            })).filter((s) => !player || s.encounters.length),
            ...st.loose.filter((e) => seen(e.id)).map((e) => enc(e.id)),
          ],
        })));
        if (!stages.length) continue;
        groups.push({ title: `${flows.length > 1 ? `${w.label}: ` : ''}${t.label}`, entityId: t.entityId && seen(t.entityId) ? t.entityId : '', current: t.current, stages });
      }
    }
    return { mode, groups };
  }

  const groups = storyTimeline(campaign, { mode: 'acts' }).map((g) => {
    const items = g.items.map((it) => {
      if (it.kind === 'scene') {
        const encounters = it.encounters.filter((e) => !player || seen(e.id)).map((e) => enc(e.id, e));
        if (player && !encounters.length) return null;
        const sc = (campaign.scenes || []).find((s) => s.id === it.id) || {};
        return { kind: 'scene', number: it.number, text: player ? '' : String(sc.summary || it.label || '').trim(), date: day(it.at), encounters, steps: [] };
      }
      if (it.kind === 'encounter') return seen(it.id) || (!player && !getEntity(campaign, it.id)) ? enc(it.id, it) : null;
      if (player) return null;
      return { kind: it.kind, text: it.label, date: day(it.at) };
    }).filter(Boolean);
    const recId = g.act ? g.act.entityId : campaign.story && campaign.story.openingEntityId;
    return {
      title: g.kind === 'opening' ? STORY_OPENING.title : g.title,
      entityId: recId && seen(recId) ? recId : '',
      stages: keep([{ title: '', items }]),
    };
  }).filter((g) => g.stages.length);
  return { mode, groups };
}
