// nextBeat.js — "What happens next…" at the end of the Timeline
// (design/adr/what-happens-next.md). Offers the ways the story can move on
// from where it is now, and carries out the one the GM picks. Pure and
// DOM-free.
//
// How play nests, biggest first: a Session (one sitting) holds Campaign
// Turns or Acts; a Campaign Turn holds Turn Steps; a step holds Scenes; a
// Scene holds Encounters. Every level can be skipped: a scene can be summed
// up in a line with no Encounter, more scenes can be played at a step
// (only one of them plays it), and one long scene can cover several steps.

import { getEntity } from './entities.js';
import { getCurrentTurnStep, advanceTurnStep, startNextStarshipCampaignTurn, startNextWarbandCampaignTurn, startNextColonyCampaignTurn } from './turnSteps.js';
import { storyMode, activeTurnWorkflows, campaignTurnFor, currentAct, nextActTemplate, startAct, stepTitleAndDetails, firstLine, stepOwner, sceneSteps } from './storyStructure.js';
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
      // The scene being played can give its turn steps an Encounter
      // (direct request, 2026-12-20).
      const playing = activeSceneFor(campaign, w.slot);
      const loose = playing ? looseSceneSteps(campaign, playing.id) : [];
      if (loose.length) {
        options.splice(1, 0, { id: 'encounter-for-steps', label: 'Create an Encounter for these steps', detail: `Scene ${playing.number || ''}'s ${loose.length === 1 ? 'turn step goes' : `${loose.length} turn steps go`} under a new Encounter.`, recommended: false });
      }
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

/** Where a scene is, for the line under it on the Timeline: its Location
 *  records (`[{ id, name }]`, each shown as a link) and the description
 *  WHERE gave it. A scene with an Encounter is where its first Encounter
 *  takes place. Without one: null when there is nothing to say, or when the
 *  scene is in the same place as the scene before it (same Locations, no
 *  new description). */
export function sceneLocation(campaign, sceneId) {
  const scenes = (campaign && campaign.scenes) || [];
  const i = scenes.findIndex((s) => s && s.id === sceneId);
  if (i < 0) return null;
  const sc = scenes[i];
  const text = String(sc.place || '').trim();
  const places = (list) => list.map((id) => ({ id, name: getEntity(campaign, id).name || 'Unnamed' }));
  // The scene's first Encounter says where it is (direct request,
  // 2026-12-20): the pin shows that Encounter's Location.
  const first = sceneEncounters(campaign, sceneId)[0];
  if (first) {
    const mine = encounterLocationIds(campaign, first);
    return mine.length || text ? { places: places(mine), text } : null;
  }
  const prev = i > 0 ? scenes[i - 1] : null;
  const ids = (s) => ((s && s.locationIds) || []).filter((id) => getEntity(campaign, id));
  const mine = ids(sc);
  const sameLocations = !!prev && mine.length === ids(prev).length && mine.every((id) => ids(prev).includes(id));
  if (!text && (!mine.length || sameLocations)) return null;
  return { places: places(mine), text };
}

/** The Encounters played in scene `sceneId`, oldest first. */
export function sceneEncounters(campaign, sceneId) {
  return (((campaign && campaign.entities) || {}).items || [])
    .filter((e) => e && e.type === 'conflict' && e.sceneId === sceneId)
    .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
}

/** The Locations an Encounter takes place at: its own list, else its
 *  "takes place at" links, else its one locationId. */
export function encounterLocationIds(campaign, enc) {
  const ok = (id) => { const x = getEntity(campaign, id); return !!x && x.type === 'location'; };
  const own = (Array.isArray(enc.locationIds) ? enc.locationIds : []).filter(ok);
  if (own.length) return own;
  const linked = (enc.relationships || []).filter((r) => r && (r.label === 'takes place at' || r.type === 'located_at')).map((r) => r.to).filter(ok);
  if (linked.length) return [...new Set(linked)];
  return enc.locationId && ok(enc.locationId) ? [enc.locationId] : [];
}

/** The scene being played on `slot`: the latest scene filed in its current
 *  Campaign Turn that isn't set aside, or null. */
export function activeSceneFor(campaign, slot) {
  const turn = campaignTurnFor(campaign, slot);
  const scenes = (campaign && campaign.scenes) || [];
  for (let i = scenes.length - 1; i >= 0; i--) {
    const s = scenes[i];
    if (!s || s.inactive) continue;
    const ref = s.storyRef;
    // A scene from an earlier Campaign Turn of this workflow is over: a
    // new turn's first step starts a new scene.
    if (ref && ref.kind === 'turn' && ref.slot === slot && Math.max(1, Number(ref.turn) || 1) !== turn) return null;
    return s;
  }
  return null;
}

/** Turn steps happen inside scenes (direct requests, 2026-12-10): a turn
 *  step just logged on `slot` (the journal entry `journalId`, for `step`)
 *  joins the scene being played, which then lists it among the steps it
 *  covers; with no scene in the Campaign Turn yet (a new turn, or the
 *  Timeline was cleared) a new scene holding it is made, drafted from the
 *  step. The entry records its scene as `sceneId`. The caller's update
 *  stamps a new scene at the step, which also brings back the turn's
 *  Timeline entry. A scene never logs a step by itself. */
export function sceneForLoggedStep(campaign, slot, step, journalId) {
  if (!step) return campaign;
  const scenes = (campaign.scenes || []).slice();
  // A step already played in a scene of this Campaign Turn stays in that
  // scene: one scene per step (direct request, 2026-12-12).
  const held = stepOwner(campaign, { slot, turn: campaignTurnFor(campaign, slot) }, step.id);
  if (held) return journalId ? { ...campaign, journal: (campaign.journal || []).map((j) => (j.id === journalId ? { ...j, sceneId: held.id } : j)) } : campaign;
  const active = activeSceneFor(campaign, slot);
  let sceneId;
  let next;
  if (active) {
    sceneId = active.id;
    const own = active.storyRef && active.storyRef.stepId;
    const covers = [...new Set([...(Array.isArray(active.spansSteps) ? active.spansSteps : own ? [own] : []), step.id])];
    next = { ...campaign, scenes: scenes.map((s) => (s.id === sceneId ? { ...s, spansSteps: covers } : s)) };
  } else {
    const scene = {
      id: newId('scn'), number: scenes.length + 1, createdAt: new Date().toISOString(),
      summary: narrateSteps(slot, [step]) || stepTitle(step), summarized: true, spansSteps: [step.id],
      protagonistIds: [], antagonistIds: [], bystanderIds: [], assetIds: [], locationIds: [], npcStates: {}, dismissedFactionIds: [],
    };
    sceneId = scene.id;
    next = carryForward({ ...campaign, scenes: [...scenes, scene] }, scene.id);
  }
  if (journalId) next = { ...next, journal: (next.journal || []).map((j) => (j.id === journalId ? { ...j, sceneId } : j)) };
  return next;
}

// --- One scene per step, and steps added to a scene (direct request,
// 2026-12-13) ---------------------------------------------------------------

/** A Campaign Turn's steps on `slot` in the order play reaches them (from
 *  the first step, following branches), each with the play position
 *  (`progress`) that has it as the current step. Needs the overlaid
 *  document (it reads turnStepLists). */
export function turnStepSequence(campaign, slot) {
  const out = [];
  if (!slot || !getCurrentTurnStep(campaign, slot)) return out;
  let c = { ...campaign, turnStepProgress: { ...(campaign.turnStepProgress || {}), [slot]: { groupId: null, stepIndex: 0, returnStack: [] } } };
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const cur = getCurrentTurnStep(c, slot);
    if (!cur) break;
    const progress = c.turnStepProgress[slot];
    const key = `${cur.group.id}|${cur.index}|${(progress.returnStack || []).map((r) => `${r.groupId}.${r.stepIndex}`).join(',')}`;
    if (seen.has(key)) break;
    seen.add(key);
    out.push({ step: cur.step, group: cur.group, index: cur.index, progress: JSON.parse(JSON.stringify({ groupId: cur.group.id, stepIndex: cur.index, returnStack: progress.returnStack || [] })) });
    if (!cur.hasNext) break;
    c = advanceTurnStep(c, slot);
  }
  return out;
}

// Where play is in the sequence: the entry matching the current position.
function sequencePosition(campaign, slot, seq) {
  const cur = getCurrentTurnStep(campaign, slot);
  if (!cur) return -1;
  const stack = ((campaign.turnStepProgress && campaign.turnStepProgress[slot]) || {}).returnStack || [];
  const same = (a, b) => a.length === b.length && a.every((r, i) => r.groupId === b[i].groupId && r.stepIndex === b[i].stepIndex);
  const exact = seq.findIndex((e) => e.group.id === cur.group.id && e.index === cur.index && same(e.progress.returnStack, stack));
  return exact >= 0 ? exact : seq.findIndex((e) => e.group.id === cur.group.id && e.index === cur.index);
}

function withProgress(campaign, slot, progress) {
  return { ...campaign, turnStepProgress: { ...(campaign.turnStepProgress || {}), [slot]: JSON.parse(JSON.stringify(progress)) } };
}

/** The scene of the current Campaign Turn that already plays the current
 *  step on `slot`, or null. */
export function currentStepHeldBy(campaign, slot) {
  const cur = slot ? getCurrentTurnStep(campaign, slot) : null;
  return cur ? stepOwner(campaign, { slot, turn: campaignTurnFor(campaign, slot) }, cur.step.id) : null;
}

/** The steps of one Campaign Turn (`turnRef`, a turn stamp or {slot, turn})
 *  that no scene plays yet, in play order, each once. */
export function freeTurnSteps(campaign, slot, turnRef) {
  const ref = turnRef || { slot, turn: campaignTurnFor(campaign, slot) };
  const seen = new Set();
  return turnStepSequence(campaign, slot).filter((e) => {
    if (seen.has(e.step.id)) return false;
    seen.add(e.step.id);
    return !stepOwner(campaign, ref, e.step.id);
  }).map((e) => e.step);
}

/** The first step after the current one that no scene of this Campaign
 *  Turn plays yet, or null. */
export function nextFreeStep(campaign, slot) {
  const seq = turnStepSequence(campaign, slot);
  const at = sequencePosition(campaign, slot, seq);
  const ref = { slot, turn: campaignTurnFor(campaign, slot) };
  for (let i = Math.max(0, at + 1); i < seq.length; i++) {
    if (!stepOwner(campaign, ref, seq[i].step.id)) return seq[i].step;
  }
  return null;
}

/** Moves play on to the next step no scene of this turn plays yet (see
 *  nextFreeStep). Unchanged when there is none. */
export function advanceToFreeStep(campaign, slot) {
  const seq = turnStepSequence(campaign, slot);
  const at = sequencePosition(campaign, slot, seq);
  const ref = { slot, turn: campaignTurnFor(campaign, slot) };
  for (let i = Math.max(0, at + 1); i < seq.length; i++) {
    if (!stepOwner(campaign, ref, seq[i].step.id)) return withProgress(campaign, slot, seq[i].progress);
  }
  return campaign;
}

/** Adds a step no scene plays yet to a scene of the same Campaign Turn (a
 *  scene can play several). When the scene is in the turn being played and
 *  the step is the current one or later, play moves on past it: to the step
 *  after it, or stays on it when it's the last. Unchanged when the scene
 *  isn't filed in a turn of `slot`, or the step is played already. */
export function addStepToScene(campaign, sceneId, stepId) {
  const scene = (campaign.scenes || []).find((s) => s && s.id === sceneId);
  const ref = scene && scene.storyRef;
  if (!scene || scene.inactive || !ref || ref.kind !== 'turn' || !ref.slot || !stepId) return campaign;
  const slot = ref.slot;
  const seq = turnStepSequence(campaign, slot);
  const pos = seq.findIndex((e) => e.step.id === stepId);
  if (pos < 0 || stepOwner(campaign, ref, stepId)) return campaign;
  const covers = [...new Set([...sceneSteps(scene), stepId])];
  let next = { ...campaign, scenes: campaign.scenes.map((s) => (s.id === sceneId ? { ...s, spansSteps: covers } : s)) };
  const currentTurn = Math.max(1, Number(ref.turn) || 1) === campaignTurnFor(campaign, slot);
  if (currentTurn && pos >= sequencePosition(campaign, slot, seq)) {
    next = withProgress(next, slot, (seq[pos + 1] || seq[pos]).progress);
  }
  return next;
}

/** Carries out one choice from nextBeatOptions. `campaign` must carry the
 *  turn-step lists (the caller overlays them). `slot` is the workflow the
 *  options were made for; `summary` is the one line for 'summary'.
 *  Returns { campaign, encounterId, sceneId }. */
export function startNextBeat(campaign, choice, { slot = '', summary = '', genrePack, noStep = false } = {}) {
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

  if (choice === 'encounter-for-steps') {
    const playing = slot ? activeSceneFor(campaign, slot) : null;
    if (!playing) return { campaign, encounterId: null, sceneId: null };
    const r = encounterForSceneSteps(campaign, playing.id);
    return { campaign: r.campaign, encounterId: r.id, sceneId: playing.id };
  }
  if (choice !== 'play' && choice !== 'stretch') return { campaign, encounterId: null, sceneId: null };
  const stretch = choice === 'stretch' && cur ? stretchAt(slot, cur.step.id) : null;
  let next = continueStory(campaign, { toJournal: false, genrePack });
  let scene = next.scenes[next.scenes.length - 1];
  // At a turn step, the scene is that step (or the run of steps it covers)
  // told as a story: its details are drafted from the steps, and the rolled
  // driver and complication stay on the scene as texture.
  // A scene played with no step isn't drafted from the step.
  const at = noStep && !stretch ? null : cur;
  if (at) {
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
  if (at) {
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
  // Played without a turn step (the step already has its scene): filed at
  // the step, it plays none.
  if (noStep && !stretch) next = { ...next, scenes: next.scenes.map((s) => (s.id === scene.id ? { ...s, spansSteps: [] } : s)) };
  if (stretch) {
    next = { ...next, scenes: next.scenes.map((s) => (s.id === scene.id ? { ...s, spansSteps: stretch.steps.slice() } : s)) };
    // On to the step after the last one the scene covered.
    next = advanceTurnStep(advanceTo(next, slot, stretch.steps[stretch.steps.length - 1]), slot);
  }
  return { campaign: next, encounterId: made.id, sceneId: scene.id };
}

// --- A scene's turn steps under its Encounters (direct request, 2026-12-20)
// An Encounter can play some of its scene's turn steps: `turnStepIds` on the
// Encounter. Each step of a scene is under at most one of the scene's
// Encounters (the oldest that lists it); the rest stay with the scene.
// Steps the scene no longer plays are ignored, never deleted.

/** stepId -> the id of the Encounter of scene `sceneId` that plays it. */
export function sceneStepEncounters(campaign, sceneId) {
  const sc = ((campaign && campaign.scenes) || []).find((s) => s && s.id === sceneId);
  const mine = new Set(sceneSteps(sc));
  const out = new Map();
  for (const e of sceneEncounters(campaign, sceneId)) {
    for (const id of Array.isArray(e.turnStepIds) ? e.turnStepIds : []) if (mine.has(id) && !out.has(id)) out.set(id, e.id);
  }
  return out;
}

/** The turn steps of scene `sceneId` no Encounter of it plays, in order. */
export function looseSceneSteps(campaign, sceneId) {
  const sc = ((campaign && campaign.scenes) || []).find((s) => s && s.id === sceneId);
  const taken = sceneStepEncounters(campaign, sceneId);
  return sceneSteps(sc).filter((id) => !taken.has(id));
}

// Every Encounter of the scene stops playing `stepIds`; `encId` (if given)
// then plays them.
function giveSteps(campaign, sceneId, stepIds, encId) {
  const drop = new Set(stepIds);
  const items = ((campaign.entities && campaign.entities.items) || []).map((e) => {
    if (!e || e.type !== 'conflict' || e.sceneId !== sceneId) return e;
    const had = Array.isArray(e.turnStepIds) ? e.turnStepIds : [];
    const kept = had.filter((id) => !drop.has(id));
    const next = e.id === encId ? [...new Set([...kept, ...stepIds])] : kept;
    return next.length === had.length && next.every((id, i) => id === had[i]) ? e : { ...e, turnStepIds: next };
  });
  return { ...campaign, entities: { ...campaign.entities, items } };
}

// A name for an Encounter that plays these steps of `slot`.
function stepsName(campaign, slot, stepIds) {
  const titles = stepIds.map((id) => findTurnStep(campaign, slot, id)).filter(Boolean)
    .map((f) => plainStepTitle(stepTitleAndDetails(f.step.text).title || f.step.text)).filter(Boolean);
  return titles.length ? titles.join(' & ') : '';
}

/** A new Encounter in scene `sceneId` playing `stepIds` (default: the
 *  scene's steps no Encounter plays yet), named from those steps. Needs
 *  the overlaid document. Returns { campaign, id } (id null when there are
 *  no steps to give it). */
export function encounterForSceneSteps(campaign, sceneId, stepIds = null) {
  const sc = ((campaign && campaign.scenes) || []).find((s) => s && s.id === sceneId);
  const want = (stepIds || looseSceneSteps(campaign, sceneId)).filter((id) => sceneSteps(sc).includes(id));
  if (!sc || !want.length) return { campaign, id: null };
  const slot = (sc.storyRef && sc.storyRef.slot) || '';
  const name = stepsName(campaign, slot, want) || firstLine(sc.summary) || 'New Encounter';
  const made = startStepEncounter(campaign, { name, sceneId });
  let next = made.campaign;
  next = { ...next, entities: { ...next.entities, items: next.entities.items.map((e) => (e.id === made.id ? { ...e, storyRef: sc.storyRef ? { ...sc.storyRef } : e.storyRef } : e)) } };
  return { campaign: giveSteps(next, sceneId, want, made.id), id: made.id };
}

/** Moves step `stepId` of scene `sceneId` to Encounter `encId` of the same
 *  scene. Unchanged when either isn't in the scene. */
export function assignStepToEncounter(campaign, sceneId, stepId, encId) {
  const sc = ((campaign && campaign.scenes) || []).find((s) => s && s.id === sceneId);
  const enc = getEntity(campaign, encId);
  if (!sc || !sceneSteps(sc).includes(stepId) || !enc || enc.type !== 'conflict' || enc.sceneId !== sceneId) return campaign;
  return giveSteps(campaign, sceneId, [stepId], encId);
}
