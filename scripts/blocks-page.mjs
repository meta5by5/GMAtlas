// blocks-page.mjs — writes design/blocks.html: every building block in every
// state, in both genres (design/GRAPHIC-DESIGN-SPEC.md G3). Dev-only and
// gitignored, so it is never published. Open it by double-clicking.
//
//   node scripts/blocks-page.mjs
//
// The page holds the real stylesheets with :hover, :focus-visible and :active
// also answering to a class, so a state can be shown without a mouse.

import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(`styles/${f}`, ROOT), 'utf8');
const states = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/:focus-visible/g, ':is(:focus-visible, .is-focus)').replace(/:hover/g, ':is(:hover, .is-hover)').replace(/:active/g, ':is(:active, .is-active)');
const css = ['tokens.css', 'genre-scifi.css', 'genre-fantasy.css', 'components.css', 'cockpit.css'].map((f) => states(read(f))).join('\n');

const STATES = [['Normal', ''], ['Hover', 'is-hover'], ['Focus', 'is-focus'], ['Pressed', 'is-active'], ['Disabled', '', 'disabled']];
const BLOCKS = [
  ['Button, primary', (c, d) => `<button class="btn primary ${c}" ${d}>Save</button>`],
  ['Button, secondary', (c, d) => `<button class="btn ${c}" ${d}>Add</button>`],
  ['Button, ghost', (c, d) => `<button class="btn ghost ${c}" ${d}>Cancel</button>`],
  ['Button, danger', (c, d) => `<button class="btn danger ${c}" ${d}>Delete</button>`],
  ['Icon button', (c, d) => `<button class="icon-btn ${c}" aria-label="Edit" ${d}>✎</button>`],
  ['Chip you can click', (c, d) => `<button class="chip ${c}" ${d}>Faction</button>`],
  ['Chip, chosen', (c, d) => `<button class="chip active ${c}" ${d}>Faction</button>`],
  ['Text field', (c, d) => `<input class="${c}" aria-label="Name" value="Port Ada" ${d}>`],
  ['Empty field', (c, d) => `<input class="${c}" aria-label="Name" placeholder="Name" ${d}>`],
  ['Number field', (c, d) => `<input type="number" class="${c}" aria-label="Number" value="12" ${d}>`],
  ['Menu field', (c, d) => `<select class="${c}" aria-label="Type" ${d}><option>Location</option></select>`],
  ['Long text', (c, d) => `<textarea class="${c}" aria-label="Notes" ${d}>A harbor built on wrecks.</textarea>`],
  ['Tab', (c, d) => `<button class="drawer-tab ${c}" ${d}>Journal</button>`],
  ['Tab, open', (c, d) => `<button class="drawer-tab active ${c}" ${d}>Journal</button>`],
  ['Menu row', (c, d) => `<div class="settings-menu" style="position:static;min-width:0"><button class="${c}" ${d}>Settings</button></div>`],
  ['Help', (c) => `<span class="help-tip ${c}" tabindex="0">ⓘ</span>`],
];
const STILL = `
  <div class="story-card"><strong>Card</strong><br>Port Ada<br><span class="chip sm">A plain chip</span></div>
  <div class="inline-prompt" style="position:static"><h3 style="margin:0">Dialog</h3><p>Delete this entity?</p>
    <div class="inline-prompt-row"><button class="btn ghost">Cancel</button><button class="btn danger">Delete</button></div></div>
  <div class="empty-state"><p>No entities yet.</p><button class="btn primary">Add an entity</button></div>`;
const table = `<table class="b"><tr><th></th>${STATES.map(([n]) => `<th>${n}</th>`).join('')}</tr>
${BLOCKS.map(([n, f]) => `<tr><th>${n}</th>${STATES.map(([s, c, d = '']) => `<td data-block="${n}" data-state="${s}">${f(c, d)}</td>`).join('')}</tr>`).join('\n')}</table><div class="still">${STILL}</div>`;
writeFileSync(new URL('design/blocks.html', ROOT), `<!doctype html><html lang="en" data-genre="sci-fi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Building blocks</title><base href="../styles/"><style>${css}
html, body { height: auto; overflow: auto; } body { padding: 1rem; } .b td, .b th { padding: 0.4rem 0.7rem; text-align: left; vertical-align: middle; }
.still { display: grid; grid-template-columns: repeat(3, minmax(0, 18rem)); gap: 1rem; margin-top: 1rem; align-items: start; }</style></head>
<body><div id="app"><p><button class="btn" onclick="var d=document.documentElement.dataset;d.genre=d.genre==='fantasy'?'sci-fi':'fantasy'">Switch genre</button></p>${table}</div></body></html>`);
console.log('design/blocks.html written');
