// styles.test.js — the stylesheets' own checks (design/GRAPHIC-DESIGN-SPEC.md
// G0): a var(--x) nobody defines silently falls back to nothing.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const sheets = readdirSync(new URL('styles/', ROOT)).filter((f) => f.endsWith('.css'));
const css = (f) => read(`styles/${f}`).replace(/\/\*[\s\S]*?\*\//g, '');
const uiJs = readdirSync(new URL('src/', ROOT), { recursive: true })
  .map(String).filter((f) => /^(ui|admin)[\\/].*\.js$/.test(f)).map((f) => read(`src/${f.replace(/\\/g, '/')}`)).join('\n');

test('styles: every var(--x) is defined in a stylesheet, or set by the UI', () => {
  const defined = new Set();
  for (const f of sheets) for (const m of css(f).matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
  // Set from JavaScript: style="--x:…" or setProperty('--x', …).
  for (const m of uiJs.matchAll(/(--[a-z][\w-]*)\s*:/g)) defined.add(m[1]);
  for (const m of uiJs.matchAll(/setProperty\(\s*['"](--[\w-]+)/g)) defined.add(m[1]);
  const missing = [];
  const check = (text, where) => {
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) if (!defined.has(m[1])) missing.push(`${where}: ${m[1]}`);
  };
  for (const f of sheets) check(css(f), f);
  check(uiJs, 'src/ui');
  assert.deepEqual([...new Set(missing)], []);
});

// --- color roles (GRAPHIC-DESIGN-SPEC G1) -----------------------------------
const block = (text) => Object.fromEntries([...text.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const base = block(/:root\s*\{([\s\S]*?)\n\}/.exec(css('tokens.css'))[1]);
const PALETTES = {
  'sci-fi': base,
  fantasy: { ...base, ...block([...css('genre-fantasy.css').matchAll(/:root\[data-genre="fantasy"\] \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n')) },
};
const hex = (p, name) => {
  let v = p[name];
  for (let i = 0; i < 5 && /^var\(/.test(v); i++) v = p[/--[\w-]+/.exec(v)[0]];
  assert.match(String(v), /^#[0-9a-f]{6}$/i, `${name} is a plain color (${v})`);
  return v;
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const SURFACES = ['--bg', '--bg-side', '--bg-raised', '--bg-inset', '--bg-hover', '--bg-active', '--accent-soft', '--tier1-bg', '--tier2-bg', '--tier3-bg', '--tool-panel-bg', '--startup-bg'];

for (const [genre, p] of Object.entries(PALETTES)) {
  test(`styles: ${genre} text reads on every surface (4.5), edges and focus show (3)`, () => {
    const low = [];
    for (const s of SURFACES) {
      for (const t of ['--text', '--text-dim', '--text-muted', '--accent', '--accent-strong', '--danger', '--warn', '--ok', '--info']) {
        const r = contrast(rgb(hex(p, t)), rgb(hex(p, s)));
        if (r < 4.5) low.push(`${t} on ${s}: ${r.toFixed(2)}`);
      }
      for (const t of ['--border-control', '--focus']) {
        const r = contrast(rgb(hex(p, t)), rgb(hex(p, s)));
        if (r < 3) low.push(`${t} on ${s}: ${r.toFixed(2)}`);
      }
    }
    for (const t of ['--accent', '--accent-strong', '--danger']) {
      const r = contrast(rgb(hex(p, '--on-accent')), rgb(hex(p, t)));
      if (r < 4.5) low.push(`--on-accent on ${t}: ${r.toFixed(2)}`);
    }
    // A dice result or combat row: its color on a 10% wash of itself.
    for (const t of ['--ok', '--warn', '--danger']) {
      const panel = rgb(hex(p, '--bg-raised')); const c = rgb(hex(p, t));
      const r = contrast(c, c.map((v, i) => v * 0.1 + panel[i] * 0.9));
      if (r < 4.5) low.push(`${t} on its own wash: ${r.toFixed(2)}`);
    }
    assert.deepEqual(low, []);
  });
}

test('styles: the app sheets have no fixed colors outside maps, pictures and documents', () => {
  // Art keeps its own colors in every genre: maps, the dice picture (drawn
  // on white), a PDF page, the torch's flame.
  const ART = /hex|starchart|dungeon|\bdc-|\.dc-|battlemap|iframe|pdfv-(page|hit)|dice-roller-toggle|torch/;
  const fixed = [];
  for (const m of (css('components.css') + css('cockpit.css')).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!ART.test(m[1]) && /#[0-9a-f]{3,8}\b|rgba?\(/i.test(m[2])) fixed.push(m[1].trim().slice(0, 80));
  }
  assert.deepEqual(fixed, []);
});

test('styles: the app uses only the seven text sizes (G2), outside marks on a map', () => {
  const MAP = /\.hex-|\.dc-(?!entrance)|wt-sector|starchart|battlemap|graph-(svg|edge-label)/;
  const odd = [];
  for (const f of ['components.css', 'cockpit.css', 'genre-scifi.css', 'genre-fantasy.css']) {
    for (const m of css(f).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      // A drop capital is sized to the text it opens.
      if (MAP.test(m[1]) || /@font-face|::first-letter/.test(m[1])) continue;
      for (const d of m[2].matchAll(/(?:^|[;\s])font(?:-size)?:\s*([^;]+)/g)) {
        if (!/^(inherit|var\(--fs-(xs|sm|md|lg|xl|2xl|read)\))$/.test(d[1].trim())) odd.push(`${f} ${m[1].trim().slice(0, 60)}: ${d[1]}`);
      }
    }
  }
  assert.deepEqual(odd, []);
});

test('styles: every font file exists, is listed for offline use, has a license, under 400KB in all', () => {
  const dir = readdirSync(new URL('assets/fonts/', ROOT));
  const files = dir.filter((f) => f.endsWith('.woff2'));
  const used = [...(css('tokens.css') + css('genre-fantasy.css')).matchAll(/assets\/fonts\/([\w-]+\.woff2)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(used)].sort(), [...files].sort());
  for (const f of files) assert.ok(read('sw.js').includes(`./assets/fonts/${f}`), f);
  assert.ok(dir.filter((f) => f.startsWith('OFL-')).length >= 5);
  assert.ok(files.reduce((n, f) => n + readFileSync(new URL(`assets/fonts/${f}`, ROOT)).length, 0) < 400000);
});

test('styles: a genre sheet fills the roles; both genres have them all', () => {
  for (const r of ['--bg-side', '--bg-hover', '--bg-active', '--border-control', '--text-muted', '--accent-soft', '--on-accent', '--info', '--focus', '--overlay']) {
    for (const [genre, p] of Object.entries(PALETTES)) assert.ok(p[r], `${genre} ${r}`);
    assert.match(css('genre-fantasy.css'), new RegExp(`${r}:`), `fantasy sets its own ${r}`);
  }
});

// --- building blocks (GRAPHIC-DESIGN-SPEC G3) --------------------------------
const rulesOf = (f) => [...css(f).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim().replace(/\s+/g, ' '), m[2]]);

test('styles: every building block has hover and pressed looks; all share the focus ring and the disabled look', () => {
  const rules = rulesOf('components.css').map((r) => r[0]);
  for (const b of ['.btn', '.btn.primary', '.btn.ghost', '.btn.danger', '.icon-btn', '.chip', '.entity-chip', '.drawer-tab', '.fx-tab', '.settings-menu button', '.entity-picker-row', 'input', 'select', 'textarea', '.help-tip']) {
    for (const st of [':hover', ':active']) {
      const name = new RegExp(`(^|[^\\w-])${b.replace(/\./g, '\\.')}(?![\\w-])`);
      assert.ok(rules.some((r) => r.includes(st) && name.test(r)), `${b}${st}`);
    }
  }
  assert.ok(rules.some((r) => r.startsWith('#app :focus-visible')));
  assert.ok(rules.some((r) => r.includes(':where(:disabled)')));
});

test('styles: nothing hides the focus ring, and layers, corners and motion use the shared names', () => {
  const MAP = /hex-|\.dc-|dungeon|battlemap|wt-|starchart/;
  const odd = [];
  for (const f of ['components.css', 'cockpit.css']) {
    for (const [sel, body] of rulesOf(f)) {
      if (MAP.test(sel)) continue;
      const z = /z-index:\s*([^;]+)/.exec(body);
      if (z && !/var\(--z-/.test(z[1])) odd.push(`${sel}: z-index ${z[1]}`);
      const r = /border-radius:\s*([^;]+)/.exec(body);
      if (r && !r[1].trim().split(' ').every((v) => /^(50%|0|2px|var\(--radius(-xs|-sm|-lg)?\))$/.test(v))) odd.push(`${sel}: corner ${r[1]}`);
      const t = /transition:\s*([^;]+)/.exec(body);
      if (t && t[1].trim() !== 'none' && /\d+m?s\b/.test(t[1])) odd.push(`${sel}: motion ${t[1]}`);
      if (/outline:\s*none/.test(body) && !/\[tabindex|\[data-drawer-body\]/.test(sel)) odd.push(`${sel}: outline none`);
    }
  }
  assert.deepEqual(odd, []);
});

test('styles: both pages of sheets list components.css, before cockpit.css', () => {
  for (const f of ['index.html', 'sw.js']) assert.ok(read(f).indexOf('styles/components.css') > 0 && read(f).indexOf('styles/components.css') < read(f).indexOf('styles/cockpit.css'), f);
});

test('styles: suggestions carry the idea mark and a dashed edge (G6)', () => {
  const advisor = readFileSync(new URL('../src/ui/copilotPanel.js', import.meta.url), 'utf8');
  const cards = [...advisor.matchAll(/<div class="copilot-card idea">\s*<h3>(.{14})/g)].map((m) => m[1]);
  assert.ok(cards.length >= 9);
  assert.deepEqual(cards.filter((c) => !c.startsWith('${ideaMark()} ')), []);
  assert.match(css('components.css'), /\.idea \{[^}]*dashed/);
});

// --- icons (GRAPHIC-DESIGN-SPEC G4) -------------------------------------------
const { ICONS, SYMBOL_ICONS } = await import('../src/data/icons.js');

test('styles: every icon the app asks for is drawn', () => {
  const asked = [...uiJs.matchAll(/uiIcon\('([\w-]+)'\)/g)].map((m) => m[1]).concat(Object.values(SYMBOL_ICONS), [...uiJs.matchAll(/pickIcon:[^,}]*?'([\w-]+)'(?: : '([\w-]+)')?/g)].flatMap((m) => [m[1], m[2]].filter((n) => n && n !== 'faction')));
  assert.ok(asked.length > 500);
  assert.deepEqual([...new Set(asked)].filter((n) => !ICONS[n]), []);
});

test('styles: no button has an emoji or symbol for its icon', () => {
  const odd = [];
  for (const m of uiJs.matchAll(/<button\b[^`\n]*?>\s*(\p{Extended_Pictographic}|[\u25a0-\u27bf\u{1F300}-\u{1FAFF}\uFF0B\u2b00-\u2bff])/gu)) if (!m[0].includes('site-')) odd.push(m[0].slice(-70));  // the public site keeps its own look
  assert.deepEqual(odd, []);
});

// --- world panels (GRAPHIC-DESIGN-SPEC G7) --------------------------------------
test('styles: every kind of entity has a Graph color that shows, in both genres, and a letter shows on every house color', async () => {
  const { ENTITY_TYPES } = await import('../src/domain/entities.js');
  const { TURF_COLORS } = await import('../src/data/factionAdvanced.js');
  for (const [genre, p] of Object.entries(PALETTES)) {
    for (const t of ENTITY_TYPES) assert.ok(contrast(rgb(hex(p, `--node-${t}`)), rgb(hex(p, '--bg-inset'))) >= 3, `${genre} ${t}`);
    for (const c of TURF_COLORS) assert.ok(contrast(rgb(hex(p, '--on-house').toLowerCase()), rgb(c)) >= 3, `${genre} ${c}`);
  }
});

test('styles: a record says what it is and its status in words, with a mark', async () => {
  const { recordLabel, recordStatus } = await import('../src/ui/recordLabel.js');
  const doc = { settings: {} };
  assert.equal(recordLabel(doc, { type: 'location', placeKind: 'dungeon' }), 'Location / Dungeon');
  assert.equal(recordLabel(doc, { type: 'npc', tags: ['character'] }), 'PC');
  assert.match(recordStatus({ type: 'conflict', status: 'complete' }), /record-done.*record-mark.*svg.*Complete/);
  assert.match(recordStatus({ type: 'conflict', status: 'inactive' }), /Set aside/);
  assert.equal(recordStatus({ type: 'npc', status: 'active' }), '');
});

// --- maps and art (GRAPHIC-DESIGN-SPEC G8) ---------------------------------------
test('art: every map marker, terrain and kind of entity has its own drawing, in both genres', async () => {
  const { MAP_ART, EMBLEMS } = await import('../src/data/mapArt.js');
  const { mapArt, emblemArt } = await import('../src/ui/mapArt.js');
  const { ENTITY_TYPES } = await import('../src/domain/entities.js');
  const { HEXCRAWL_GEOGRAPHY_ICONS, HEXCRAWL_THREAT_ICONS, SURFACE_VARIANTS } = await import('../src/data/hexcrawlIcons.js');
  const { BATTLEMAP_ICONS } = await import('../src/data/battlemapIcons.js');
  const { WORLD_TRACKER_ICONS } = await import('../src/data/worldTrackerIcons.js');
  const { DUNGEON_DRESSING_ICONS } = await import('../src/data/dungeonCrawlDressing.js');
  const { FIVELEAGUES_LOCATION_TYPE_ICONS } = await import('../src/data/locationTypeIcons.js');
  const keys = [HEXCRAWL_GEOGRAPHY_ICONS, HEXCRAWL_THREAT_ICONS, BATTLEMAP_ICONS, WORLD_TRACKER_ICONS, DUNGEON_DRESSING_ICONS, FIVELEAGUES_LOCATION_TYPE_ICONS].flat().map((i) => i.key)
    .concat(ENTITY_TYPES.map((t) => `type-${t}`), 'river', 'lake', 'road');
  for (const key of keys) for (const fam of ['fantasy', 'scifi']) assert.match(mapArt(key, fam), /^<svg/, `${key} ${fam}`);
  for (const [key, v] of Object.entries(MAP_ART)) if (typeof v !== 'string') assert.deepEqual(Object.keys(v).sort(), ['fantasy', 'scifi'], key);
  assert.equal(mapArt('constructor'), '');
  const doc = { settings: { genrePack: 'fantasy' } };
  assert.equal(emblemArt(doc, 'ent_a'), emblemArt(doc, 'ent_a'));
  assert.ok(new Set(Array.from({ length: 60 }, (_, i) => emblemArt(doc, `ent_${i}`))).size === EMBLEMS.fantasy.length);
  for (const g of HEXCRAWL_GEOGRAPHY_ICONS) for (let v = 1; v <= SURFACE_VARIANTS; v++) {
    const svg = readFileSync(new URL(`assets/surface/${g.key}-${v}.svg`, ROOT));
    assert.ok(svg.length > 200 && svg.length < 60000, `${g.key}-${v}`);
  }
});

// --- final check (GRAPHIC-DESIGN-SPEC G9) ------------------------------------------
test('styles: every icon-only button in the code has a spoken name', () => {
  const odd = [];
  for (const m of uiJs.matchAll(/<button([^`]*?)>\s*\$\{uiIcon\('[\w-]+'\)\}\s*<\/button>/g)) if (!/aria-label|title=/.test(m[1])) odd.push(m[0].slice(0, 110));
  assert.deepEqual(odd, []);
});

test('styles: motion off on the device turns every shared speed to zero, and no animation loops', () => {
  assert.match(css('tokens.css'), /prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{\s*--t-fast: 0ms; --t-open: 0ms; --t-flash: 0ms/);
  for (const f of ['components.css', 'cockpit.css', 'genre-scifi.css', 'genre-fantasy.css']) assert.doesNotMatch(css(f), /animation[^;]*infinite/, f);
});

test('keys: arrows move between hexes, Enter clicks what is not a button, and typing is left alone', async () => {
  const { handleKey } = await import('../src/ui/a11y.js');
  const el = (over) => ({ closest: () => null, matches: () => false, dataset: {}, ...over });
  assert.equal(handleKey({ target: el(), key: 'Enter' }, {}), false);
  assert.equal(handleKey({ target: el({ closest: (s) => /input/.test(s) ? {} : null, matches: () => true }), key: 'Enter' }, {}), false);
  let closed = '';
  const tab = { dataset: { drawerTab: 'oracle' }, querySelector: () => ({}), nextElementSibling: null, previousElementSibling: null };
  globalThis.document = { querySelectorAll: () => [], querySelector: () => null };
  try { assert.equal(handleKey({ target: el({ closest: (s) => s === '[data-drawer-tab]' ? tab : null }), key: 'Delete' }, { closeTab: (id) => { closed = id; } }), true); } finally { delete globalThis.document; }
  assert.equal(closed, 'oracle');
});

test('styles: nothing on the hex map hands a finger back to the browser', () => {
  const css = ['cockpit', 'components'].map((f) => readFileSync(new URL(`styles/${f}.css`, ROOT), 'utf8')).join(' ');
  assert.ok(/#app \.hexcrawl-viewport \* \{ touch-action: none; \}/.test(css));
  assert.equal(/\.hex-[\w-]+[^{}]*\{[^}]*touch-action: (?!none)/.test(css), false);
});
