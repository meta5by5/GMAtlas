// nextBeat.js — "What happens next…" at the end of the Timeline
// (design/adr/what-happens-next.md). Offers the ways the story can move on
// from where it is now, and carries out the one the GM picks. Pure and
// DOM-free.
//
// How play nests, biggest first: a Session (one sitting) holds Campaign
// Turns or Acts; a Campaign Turn holds Turn Steps; a step holds Scenes; a
// Scene holds Encounters. Every level can be skipped: a scene can be summed
// up in a line with no Encounter, one step can run over several scenes, and
// one long scene can cover several steps.

import { getEntity } from './entities.js';
import { getCurrentTurnStep, advanceTurnStep, startNextStarshipCampaignTurn, startNextWarbandCampaignTurn, startNextColonyCampaignTurn } from './turnSteps.js';
import { storyMode, activeTurnWorkflows, campaignTurnFor, currentAct, nextActTemplate, startAct, stepTitleAndDetails, firstLine } from './storyStructure.js';
import { continueStory, addNote } from './session.js';
import { startStepEncounter } from './encounters.js';
import { formatTurnAdvanceNote } from './colony.js';
import { STORY_LOOP, BEAT_STYLE_LABEL, STEP_NARRATION } from '../data/storyLoop.js';

const text = (v) => String(v == null ? '' : v).trim();
const newId = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** How a game usually tells one step: 'scene', 'battle' or 'summary'. */
export function stepStyle(slot, stepId) {
  const loop = STORY_LOOP[slot];
  return (loop && loop.styles[stepId]) || 'scene';
}

/** The long scene the step starts or sits inside, with the steps still to
 *  come in it (this one included), or null when fewer than two remain. */
export function stretchAt(slot, stepId) {
  const loop = STORY_LOOP[slot];
  const s = loop && loop.stretches.find((x) => x.steps.includes(stepId));
  if (!s) return null;
  const rest = s.steps.slice(s.steps.indexOf(stepId));
  return rest.length >= 2 ? { ...s, steps: rest } : null;
}

// A step's name without its rulebook page references ("(@[Core p.77|…])")
// or the closing full stop.
export function plainStepTitle(raw) {
  return String(raw || '')
    .replace(/@\[[^\]]*\]/g, '')
    .replace(/[\s,;]+\)/g, ')')
    .replace(/\s*\(\s*\)/g, '')
    .replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
}
const stepTitle = (step) => plainStepTitle(stepTitleAndDetails(step && step.text).title || firstLine(step && step.text)) || 'This step';

/** A step's whole text as plain reading: markup gone, and each rulebook
 *  reference "@[Core p.77|…]" kept as just its label, "Core p.77". */
export function plainStepText(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/@\[([^\]|]*)(?:\|[^\]]*)?\]/g, '$1')
    .replace(/\s+/g, ' ').trim();
}

/** One step of the list assigned to `slot`, found by id, with its group, or
 *  null. Needs the overlaid document (it reads turnStepLists). */
export function findTurnStep(campaign, slot, stepId) {
  const listId = campaign.turnStepSlotAssignments && campaign.turnStepSlotAssignments[slot];
  const list = listId ? (campaign.turnStepLists || []).find((l) => l.id === listId) : null;
  for (const g of (list && list.groups) || []) {
    const i = (g.steps || []).findIndex((s) => s.id === stepId);
    if (i >= 0) return { group: g, step: g.steps[i], index: i, total: g.steps.length };
  }
  return null;
}

const lowerFirst = (s) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** The scene details for a scene that plays out one or more turn steps: a
 *  short, natural paragraph saying what happens, one line per step. A step
 *  with no written line gets one from its name ("The crew turns to …").
 *  `steps` are step records ({ id, text }). */
export function narrateSteps(slot, steps) {
  const lines = STEP_NARRATION[slot] || {};
  const subject = lines.subject || 'The party';
  const out = [];
  for (const st of steps || []) {
    if (!st) continue;
    let line = lines[st.id];
    if (!line) {
      const title = plainStepTitle(stepTitleAndDetails(st.text).title || firstLine(st.text)).replace(/^[a-z]\.\s+/, '');
      if (!title) continue;
      line = `${subject} turns to ${lowerFirst(title)}.`;
    }
    if (!out.includes(line)) out.push(line);
  }
  return out.join(' ');
}

/** Where the story is and what can happen next. Needs the overlaid
 *  document (store.get()). Returns { mode, slot, where, style, options },
 *  each option { id, label, detail, recommended }. */
export function nextBeatOptions(campaign) {
  const mode = storyMode(campaign);
  if (mode === 'turns') {
    const w = activeTurnWorkflows(campaign)[0];
    const cur = w && getCurrentTurnStep(campaign, w.slot);
    if (cur) {
      const style = stepStyle(w.slot, cur.step.id);
      const title = stepTitle(cur.step);
      const turn = campaignTurnFor(campaign, w.slot);
      const stretch = stretchAt(w.slot, cur.step.id);
      const after = cur.hasNext ? getCurrentTurnStep(advanceTurnStep(campaign, w.slot), w.slot) : null;
      const options = [
        { id: 'play', label: style === 'battle' ? 'Play the battle' : 'Play a scene at this step', detail: 'A new scene and its Encounter. Pick this again to give the step more scenes.', recommended: style !== 'summary' },
        { id: 'summary', label: 'Sum up this step', detail: 'Tell it in one line, then move on to the next step.', recommended: style === 'summary' },
      ];
      if (stretch) {
        options.push({ id: 'stretch', label: `One long scene: ${stretch.label}`, detail: `Covers ${stretch.steps.length} steps in one scene and its Encounter.`, recommended: false });
      }
      if (after) options.push({ id: 'next-step', label: `Move on to the next step: ${stepTitle(after.step)}`, detail: 'This step is done, or has nothing to tell.', recommended: false });
      else options.push({ id: 'next-turn', label: `Start Campaign Turn ${turn + 1}`, detail: 'This turn is over.', recommended: style === 'summary' });
      return {
        mode, slot: w.slot,
        where: `Campaign Turn ${turn} · ${cur.group.label || 'Step'} ${cur.index + 1}/${cur.total}: ${title}`,
        style: BEAT_STYLE_LABEL[style],
        options,
      };
    }
  }
  const act = currentAct(campaign);
  const nextAct = nextActTemplate(campaign);
  return {
    mode: 'acts', slot: '',
    where: act ? `Act ${act.number}: ${act.title}` : 'Opening',
    style: '',
    options: [
      { id: 'play', label: 'Play a scene', detail: 'A new scene and its Encounter.', recommended: true },
      { id: 'summary', label: 'Sum it up', detail: 'A scene told in one line, with no Encounter.', recommended: false },
      { id: 'next-act', label: `Start Act ${(act ? act.number : 0) + 1}: ${nextAct.title}`, detail: nextAct.purpose || '', recommended: false },
    ],
  };
}

/** What an Encounter still needs: scene details, a place and NPCs. */
export function encounterReadiness(campaign, id) {
  const e = getEntity(campaign, id);
  if (!e || e.type !== 'conflict') return [];
  const has = (list) => Array.isArray(list) && list.some((x) => getEntity(campaign, x));
  const npc = [...(e.protagonistIds || []), ...(e.antagonistIds || []), ...(e.bystanderIds || [])];
  return [
    { key: 'scene', label: 'Scene details', need: 'scene details', ok: !!(text(e.situation) || text(e.siteDescription) || text(e.surroundings)) },
    { key: 'location', label: 'A place', need: 'a place', ok: has(e.locationIds) || !!(e.locationId && getEntity(campaign, e.locationId)) },
    { key: 'npcs', label: 'NPCs', need: 'NPCs', ok: has(npc) },
  ];
}

// The new scene starts where the last one was: same place, same people.
function carryForward(campaign, sceneId) {
  const scenes = campaign.scenes || [];
  const i = scenes.findIndex((s) => s.id === sceneId);
  const prev = i > 0 ? scenes[i - 1] : null;
  if (i < 0 || !prev) return campaign;
  const out = scenes.slice();
  const sc = { ...out[i] };
  if (!(sc.locationIds || []).length) sc.locationIds = [...(prev.locationIds || [])];
  for (const k of ['protagonistIds', 'antagonistIds', 'bystanderIds']) if (!(sc[k] || []).length) sc[k] = [...(prev[k] || [])];
  out[i] = sc;
  return { ...campaign, scenes: out };
}

function advanceTo(campaign, slot, lastStepId) {
  let c = campaign;
  for (let i = 0; i < 30; i++) {
    const cur = getCurrentTurnStep(c, slot);
    if (!cur || cur.step.id === lastStepId) break;
    const moved = advanceTurnStep(c, slot);
    const now = getCurrentTurnStep(moved, slot);
    if (!now || (now.group.id === cur.group.id && now.index === cur.index)) break;
    c = moved;
  }
  return c;
}

const NEXT_TURN = {
  starship: (c) => { const r = startNextStarshipCampaignTurn(c); return addNote(r.campaign, `Starship Campaign Turn advanced to ${r.turn}.`, 'Starship', { timeline: 'campaign-turn' }); },
  warband: (c) => { const r = startNextWarbandCampaignTurn(c); return addNote(r.campaign, `Warband Campaign Turn advanced to ${r.turn}.`, 'Warband', { timeline: 'campaign-turn' }); },
  colony: (c) => { const r = startNextColonyCampaignTurn(c); return addNote(r.campaign, formatTurnAdvanceNote(r.turn, r.changes), 'Planetfall', { timeline: 'campaign-turn' }); },
};

/** Turn steps happen inside scenes: logging `step` on `slot` when the
 *  Campaign Turn being played has no scene yet (a new turn, or the Timeline
 *  was cleared) adds one that holds it, drafted from the step. The caller's
 *  update stamps the scene at the step, which also brings back the turn's
 *  Timeline entry. Returns `campaign` unchanged when a scene is already
 *  there. */
export function sceneForLoggedStep(campaign, slot, step) {
  if (!step) return campaign;
  const turn = campaignTurnFor(campaign, slot);
  const scenes = campaign.scenes || [];
  const inTurn = scenes.some((s) => s && !s.inactive && s.storyRef && s.storyRef.kind === 'turn'
    && s.storyRef.slot === slot && Math.max(1, Number(s.storyRef.turn) || 1) === turn);
  if (inTurn) return campaign;
  const scene = {
    id: newId('scn'), number: scenes.length + 1, createdAt: new Date().toISOString(),
    summary: narrateSteps(slot, [step]) || stepTitle(step), summarized: true, spansSteps: [step.id],
    protagonistIds: [], antagonistIds: [], bystanderIds: [], assetIds: [], locationIds: [], npcStates: {}, dismissedFactionIds: [],
  };
  return carryForward({ ...campaign, scenes: [...scenes, scene] }, scene.id);
}

/** Carries out one choice from nextBeatOptions. `campaign` must carry the
 *  turn-step lists (the caller overlays them). `slot` is the workflow the
 *  options were made for; `summary` is the one line for 'summary'.
 *  Returns { campaign, encounterId, sceneId }. */
export function startNextBeat(campaign, choice, { slot = '', summary = '', genrePack } = {}) {
  const cur = slot ? getCurrentTurnStep(campaign, slot) : null;
  if (choice === 'next-step') return { campaign: cur ? advanceTurnStep(campaign, slot) : campaign, encounterId: null, sceneId: null };
  if (choice === 'next-turn') return { campaign: NEXT_TURN[slot] ? NEXT_TURN[slot](campaign) : campaign, encounterId: null, sceneId: null };
  if (choice === 'next-act') return { campaign: startAct(campaign), encounterId: null, sceneId: null };

  if (choice === 'summary') {
    const line = text(summary);
    if (!line) return { campaign, encounterId: null, sceneId: null };
    const scenes = (campaign.scenes || []).slice();
    const scene = {
      id: newId('scn'), number: scenes.length + 1, createdAt: new Date().toISOString(),
      summary: line, summarized: true,
      protagonistIds: [], antagonistIds: [], bystanderIds: [], assetIds: [], locationIds: [], npcStates: {}, dismissedFactionIds: [],
    };
    let next = carryForward({ ...campaign, scenes: [...scenes, scene] }, scene.id);
    if (cur) next = advanceTurnStep(next, slot);
    return { campaign: next, encounterId: null, sceneId: scene.id };
  }

  if (choice !== 'play' && choice !== 'stretch') return { campaign, encounterId: null, sceneId: null };
  const stretch = choice === 'stretch' && cur ? stretchAt(slot, cur.step.id) : null;
  let next = continueStory(campaign, { toJournal: false, genrePack });
  let scene = next.scenes[next.scenes.length - 1];
  // At a turn step, the scene is that step (or the run of steps it covers)
  // told as a story: its details are drafted from the steps, and the rolled
  // driver and complication stay on the scene as texture.
  if (cur) {
    const covered = stretch ? stretch.steps.map((id) => (cur.group.steps || []).find((s) => s.id === id)) : [cur.step];
    const told = narrateSteps(slot, covered);
    if (told) {
      scene = { ...scene, summary: told };
      next = { ...next, scenes: next.scenes.map((s) => (s.id === scene.id ? scene : s)) };
    }
  }
  next = carryForward(next, scene.id);
  // The rolled scene is the new Encounter's situation (its scene details).
  next = { ...next, context: { ...next.context, what: { ...(next.context.what || {}), situation: text(scene.summary) } } };
  let name = firstLine(scene.summary) || 'New scene';
  let overview = '';
  if (cur) {
    const parts = stepTitleAndDetails(cur.step.text);
    const groupLabel = `${cur.group.label || 'Step'} ${cur.index + 1}/${cur.total}`;
    const turn = campaignTurnFor(campaign, slot);
    name = stretch ? stretch.label : (plainStepTitle(parts.title) || groupLabel);
    overview = stretch
      ? [`Turn ${turn}: one scene for ${stretch.steps.length} steps`, ...stretch.steps.map((id) => {
        const st = (cur.group.steps || []).find((s) => s.id === id);
        return st ? `- ${stepTitle(st)}` : '';
      }).filter(Boolean)].join('\n')
      : [`Turn ${turn}: ${groupLabel}`, parts.details].filter(Boolean).join('\n\n');
  }
  const made = startStepEncounter(next, { name, overview, sceneId: scene.id });
  next = made.campaign;
  if (stretch) {
    next = { ...next, scenes: next.scenes.map((s) => (s.id === scene.id ? { ...s, spansSteps: stretch.steps.slice() } : s)) };
    // On to the step after the last one the scene covered.
    next = advanceTurnStep(advanceTo(next, slot, stretch.steps[stretch.steps.length - 1]), slot);
  }
  return { campaign: next, encounterId: made.id, sceneId: scene.id };
}
