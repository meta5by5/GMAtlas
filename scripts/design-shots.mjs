// design-shots.mjs — pictures of 12 key screens, in both genres, at 3 widths
// (72 in all), for before/after checks (design/GRAPHIC-DESIGN-SPEC.md G0).
// Dev-only: drives the Microsoft Edge already on this PC, no packages.
//
//   node scripts/build.js
//   node scripts/design-shots.mjs before        -> design/shots/before/*.webp
//   node scripts/design-shots.mjs g1 sci-fi     -> one genre only
//
// Pictures go to design/shots/ (gitignored; make "before" again from any
// commit by checking it out and running this). Exits 1 if a screen fails to
// open, the page logs an error, or a picture is missing.

import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\\/g, '/');
const name = process.argv[2] || 'before';
const genres = ['sci-fi', 'fantasy'].filter((g) => !process.argv[3] || g === process.argv[3]);
const OUT = join(ROOT, 'design', 'shots', name);
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!EDGE) { console.error('Microsoft Edge was not found.'); process.exit(1); }
const WIDTHS = [[1440, 900], [850, 1100], [360, 780]];
// Each screen: its name, and what opens it (run in the page).
const SCREENS = [
  ['storyboard', ''],
  ['party', "await open('party')"],
  ['timeline', "await open('colony')"],
  ['journal', "await open('journal')"],
  ['entities', "await open('cast')"],
  ['entity', "await press('openEntity', 'ent_hero')"],
  ['factions', "await open('faction-events')"],
  ['oracle', "await open('oracle')"],
  ['guide', "await open('guide')"],
  ['hexcrawl', "await open('hexcrawl')"],
  ['graph', "await open('graph')"],
  ['settings', "await open('settings')"],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function browser() {
  const dir = mkdtempSync(join(tmpdir(), 'gma-shots-'));
  const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run',
    '--allow-file-access-from-files', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const t = setTimeout(() => rej(new Error('Edge did not start')), 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(t); res(m[1]); } });
  });
  let page;
  for (let i = 0; i < 40 && !page; i++) { page = (await (await fetch(`http://127.0.0.1:${wsUrl}/json`)).json()).find((t) => t.type === 'page'); if (!page) await sleep(200); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const wait = new Map(); const errors = [];
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value || a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise((r) => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async (code) => {
    const r = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error((r.result.exceptionDetails.exception || {}).description || 'page error');
    return r.result.result.value;
  };
  const close = async () => { ws.close(); proc.kill(); await sleep(600); try { rmSync(dir, { recursive: true, force: true }); } catch { /* Edge may hold it a moment */ } };
  return { send, run, errors, close };
}

const HELPERS = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const S = window.__sagaStore; const q = (s) => document.querySelector(s);
  const click = async (el) => { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })); await sleep(350); };
  const seen = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length);
  const title = () => ((seen('[data-drawer-title]') || {}).textContent || '');
  const open = async (id) => {
    // A stand-in button, so a panel opens whether or not the profile shows
    // its own. It goes through the app's one click handler, like any other.
    await press('drawerOpen', id);
    const want = { colony: 'timeline', cast: 'entities', 'faction-events': 'factions' }[id] || id;
    if (!title().toLowerCase().includes(want) && !seen('[data-drawer-tab="' + id + '"], [data-phone-tab="' + id + '"]')) throw new Error(id + ' did not open (' + title() + ')');
  };
  const press = async (key, value) => {
    const b = document.createElement('button'); b.dataset[key] = value; b.style.display = 'none';
    (q('[data-shell]') || q('.mc-edge').parentElement).append(b); await click(b); b.remove();
  };
`;

// The same small campaign every time, so pictures compare.
const seed = (fantasy) => `${HELPERS}
  location.hash = '#/'; await sleep(700);
  const ss = q('[data-startup-screen]'); if (ss) ss.remove();
  if (${fantasy}) {
    // The default profile, which shows every panel, in the fantasy genre.
    const id = S.getActiveProfile().id;
    S.updateAppConfig((c) => ({ ...c, profiles: c.profiles.map((p) => (p.id === id ? { ...p, ruleset: { ...p.ruleset, statRuleset: 'ironsworn', genrePack: 'fantasy' } } : p)) }));
    await sleep(500);
  }
  S.update((d) => {
    const at = '2026-01-02T10:00:00.000Z';
    const e = (id, type, name, o = {}) => d.entities.items.push({ id, type, name, tags: [], overview: '', revealed: '', relationships: [], createdAt: at, ...o });
    const rel = (to, label) => ({ to, label, type: 'linked', strength: 0 });
    e('ent_hero', 'npc', 'Mara Voss', { tags: ['character'], overview: 'A quiet scout who never forgets a debt.', relationships: [rel('ent_guild', 'owes'), rel('ent_port', 'grew up in')] });
    e('ent_rival', 'npc', 'Dorn Hale', { overview: 'Smiles before every betrayal.', relationships: [rel('ent_guild', 'works for')] });
    e('ent_guild', 'faction', 'The Lantern Guild', { overview: 'They light the roads, and charge for it.', relationships: [rel('ent_port', 'controls')] });
    e('ent_pact', 'faction', 'Ashen Pact', { overview: 'Old soldiers with a new cause.' });
    e('ent_port', 'location', 'Port Ada', { overview: 'A harbor built on wrecks.' });
    e('ent_lore', 'lore', 'The Long Night', { overview: 'Nobody agrees on how it ended.' });
    e('ent_enc', 'conflict', 'Trouble at the docks', { status: 'active', overview: 'Two crews, one crate.' });
    d.scenes = [{ id: 'scn_1', number: 1, createdAt: at, summary: 'A deal goes wrong at Port Ada', protagonistIds: ['ent_hero'], antagonistIds: ['ent_rival'], bystanderIds: [], assetIds: [], locationIds: ['ent_port'], npcStates: {}, dismissedFactionIds: [] }];
    d.journal = [{ id: 'j_1', text: 'The crew reached @[Port Ada] at dusk. **Mara** saw the lanterns go out, one by one.', source: 'Note', createdAt: at }, { id: 'j_2', text: 'A long entry, to check line length. The harbor bell rang twice, which meant a ship with no flag, and everyone on the pier found somewhere else to be.', source: 'Note', createdAt: at }];
    d.context.what.situation = 'A crate nobody will claim.'; d.context.why.summary = 'Find who sent it.';
    const h = (o) => ({ geography: null, geoVariant: 0, locationEntityId: null, threats: [null, null, null, null, null, null], notes: '', rivers: [], lake: null, roads: [], vertexConflicts: [null, null, null, null, null, null], ...o });
    d.hexcrawls = { maps: [{ id: 'hex_g0', name: 'Known Lands', createdAt: at, hexes: { '1,1': h({ geography: 'forest' }), '2,1': h({ geography: 'hills' }), '2,2': h({ geography: 'mountains' }), '3,1': h({ geography: 'plains', locationEntityId: 'ent_port' }), '3,2': h({ geography: 'ocean' }), '1,2': h({ geography: 'swamp', threats: ['ruins', null, null, null, null, null] }) } }], activeId: 'hex_g0' };
    return d;
  });
  await sleep(500); await document.fonts.ready;
  return document.documentElement.dataset.genre;`;

// Text that runs past its button, or past a box that hides the rest of it.
const CUT = `const out = [];
const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT);
const name = (e) => e.tagName.toLowerCase() + '.' + String(e.className).split(' ').slice(0, 2).join('.');
while (w.nextNode()) {
  const n = w.currentNode; const p = n.parentElement;
  if (!n.data.trim() || !p.getClientRects().length || p.closest('svg, select, textarea')) continue;
  const r = document.createRange(); r.selectNodeContents(n); const t = r.getBoundingClientRect();
  for (let a = p, up = 0; a && up < 4; a = a.parentElement, up++) {
    const c = getComputedStyle(a); const b = a.getBoundingClientRect();
    const hide = c.overflowX === 'hidden' || c.overflowX === 'clip';
    const tall = (c.overflowY === 'hidden' || c.overflowY === 'clip') && t.bottom > b.bottom + 3;
    if ((a.tagName === 'BUTTON' || hide) && t.width && (t.right > b.right + 1 || t.left < b.left - 1 || tall)) { out.push(name(a) + ' "' + n.data.trim().slice(0, 24) + '"'); break; }
    if (c.overflowX === 'auto' || c.overflowX === 'scroll') break;
  }
}
const pen = document.createElement('canvas').getContext('2d');
for (const e of document.querySelectorAll('#app input, #app select')) {
  if (!e.getClientRects().length || /checkbox|radio|range|color|file/.test(e.type)) continue;
  const c = getComputedStyle(e); pen.font = c.font;
  if (!e.value) pen.font = c.font.replace(/[\\d.]+px/, getComputedStyle(e, '::placeholder').fontSize);
  const text = e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).text || '' : e.value || e.placeholder;
  const room = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - (e.tagName === 'SELECT' ? 16 : 0);
  if (text && pen.measureText(text).width > room + 1) out.push(name(e) + ' "' + text.slice(0, 24) + '"');
}
return out;`;
// The frame: nothing under the dice button, the tabs clear of the title, the
// open tab in sight.
const FRAME = `const out = []; const box = (e) => { const b = e && e.getBoundingClientRect(); return b && b.width ? b : null; };
const one = (s) => box(document.querySelector(s));
const dice = one('.dice-roller-toggle'); const edge = one('.mc-edge');
for (const e of document.querySelectorAll('.mc-header .btn')) { const b = box(e); if (b && (b.right > dice.left || b.right > edge.left)) out.push(e.title + ' runs under the dice button'); }
const tabs = one('.drawer-tabs'); const head = one('.drawer-head h2');
if (tabs && head && document.querySelector('.mc-drawer').dataset.open === 'true' && tabs.bottom > head.top) out.push('the tabs cover the panel title');
const strip = one('.drawer-tabs-scroll'); const tab = one('.drawer-tab.active');
if (strip && tab && (tab.bottom > strip.bottom + 1 || tab.top < strip.top - 1)) out.push('the open tab is out of sight');
return out;`;
const cut = new Set();

mkdirSync(OUT, { recursive: true });
let made = 0; const problems = [];
for (const genre of genres) {
  for (const [w, h] of WIDTHS) {
    const b = await browser();
    try {
      await b.send('Page.enable'); await b.send('Runtime.enable');
      await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await b.send('Page.navigate', { url: `file:///${ROOT}index.html` });
      await sleep(2200);
      const got = await b.run(seed(genre === 'fantasy'));
      if (got !== genre) problems.push(`${genre} ${w}: the page is in ${got}`);
      const hashes = new Map();
      for (const [screen, code] of SCREENS) {
        const label = `${genre}-${w}-${screen}`;
        try {
          await b.run(`${HELPERS} ${code}; await sleep(450);`);
          const wide = await b.run('return document.documentElement.scrollWidth - innerWidth;');
          if (wide > 1) problems.push(`${label}: ${wide}px too wide (scrolls sideways)`);
          for (const f of await b.run(FRAME)) problems.push(`${label}: ${f}`);
          for (const c of await b.run(CUT)) cut.add(`${genre} ${w} ${screen}: ${c}`);
          const r = await b.send('Page.captureScreenshot', { format: 'webp', quality: 82 });
          if (hashes.has(r.result.data)) problems.push(`${label}: same picture as ${hashes.get(r.result.data)}`);
          hashes.set(r.result.data, label);
          writeFileSync(join(OUT, `${label}.webp`), Buffer.from(r.result.data, 'base64'));
          made += 1;
        } catch (err) { problems.push(`${label}: ${err.message.split('\n')[0]}`); }
      }
      for (const e of new Set(b.errors)) problems.push(`${genre} ${w}: ${e.slice(0, 160)}`);
    } finally { await b.close(); }
    console.log(`${genre} ${w}px done`);
  }
}
console.log(`${made} of ${genres.length * WIDTHS.length * SCREENS.length} pictures in ${OUT}`);
writeFileSync(join(OUT, 'cut-off.txt'), [...cut].sort().join('\n'));
console.log(`${cut.size} pieces of text cut off or shortened (cut-off.txt)`);
for (const p of problems) console.log('PROBLEM', p);
process.exit(problems.length ? 1 : 0);
