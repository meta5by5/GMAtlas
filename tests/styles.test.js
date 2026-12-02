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
