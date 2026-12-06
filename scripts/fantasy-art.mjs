// fantasy-art.mjs — draws fantasy's own art: pen-and-ink hex terrain
// (assets/hexcrawl-icons) and stone dungeon tiles, plain and with the GM's
// hidden rooms and secret doors (assets/dungeoncrawl-tiles). It also writes
// where each kind of content can go on each tile, numbered 1 to 6
// (src/data/dungeonContentSpots.js); the app rolls for them and draws dots.
// All original, the same every run. Dev-only: node scripts/fantasy-art.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { ALL_DUNGEON_CRAWL_ARCHETYPES, DUNGEON_CONTENT_CATEGORIES } from '../src/data/dungeonCrawlTiles.js';

const ROOT = new URL('../assets/', import.meta.url);
function rng(text) { let a = [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n = (v) => Math.round(v * 10) / 10;
const pts = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${n(p[0])} ${n(p[1])}`).join('');
const INK = '#17120d'; const PAPER = '#f6ecd2';
const line = (d, w = 2.4, o = 1) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const shape = (d, o = 0.62, w = 2.8) => `<path d="${d}" fill="${PAPER}" fill-opacity="${o}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dark = (d, o = 1) => `<path d="${d}" fill="${INK}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const between = (r, a, b) => a + r() * (b - a);

// --- Terrain -----------------------------------------------------------------
// Where things stand, back to front: [x, foot, size].
const LAYOUTS = [
  [[42, 62, 1], [86, 66, 0.9], [62, 102, 1.1]],
  [[64, 58, 1.05], [34, 98, 0.9], [94, 100, 0.95]],
  [[44, 84, 1.3], [92, 96, 0.9]],
  [[86, 80, 1.3], [38, 98, 0.95]],
  [[36, 56, 0.8], [84, 60, 0.95], [58, 82, 0.8], [98, 104, 0.8], [30, 106, 0.9]],
  [[64, 92, 1.6]],
  [[30, 72, 0.9], [66, 62, 1], [100, 76, 0.85], [56, 106, 0.9]],
  [[90, 56, 0.9], [44, 72, 1.15], [84, 106, 1]],
  [[30, 60, 0.75], [64, 52, 0.75], [98, 62, 0.75], [46, 98, 0.95], [86, 102, 0.85]],
  [[64, 72, 1.25], [34, 108, 0.75], [92, 108, 0.8]],
  [[38, 66, 1.1], [92, 64, 0.8], [88, 102, 1.05], [40, 106, 0.7]],
];
const place = (v, draw, many = 1) => LAYOUTS[v % LAYOUTS.length].map(([x, y, s]) => draw(x, y, s * many)).join('');

function mountain(r, x, y, s, snow) {
  const w = 27 * s; const h = between(r, 44, 56) * s; const lean = between(r, -5, 5) * s; const top = [x + lean, y - h];
  const left = [[x - w, y], [x - w * 0.62, y - h * 0.34], [x - w * 0.42 + lean * 0.5, y - h * 0.5], top];
  const right = [[x + w * 0.34 + lean, y - h * 0.62], [x + w * 0.56, y - h * 0.36], [x + w, y]];
  const ridge = [top, [x + lean + w * 0.1, y - h * 0.68], [x - w * 0.06, y - h * 0.45], [x + w * 0.14, y - h * 0.22], [x + w * 0.04, y]];
  let o = shape(`${pts([...left, ...right])}Z`) + dark(`${pts([...ridge, [x + w, y], ...right.slice(0, 2).reverse()])}Z`, snow ? 0.22 : 0.36) + line(pts(ridge), 2);
  for (let i = 1; i < 4; i++) o += line(`M${n(x + w * (0.2 + i * 0.17))} ${n(y - h * (0.46 - i * 0.1))}l${n(-w * 0.1)} ${n(h * 0.2)}`, 1.8);
  return o + (snow ? line(pts([[x - w * 0.36, y - h * 0.52], [x - w * 0.2, y - h * 0.42], [x - w * 0.05, y - h * 0.56], [x + w * 0.14, y - h * 0.42], [x + w * 0.32, y - h * 0.58]]), 2) : line(`M${n(x - w * 0.5)} ${n(y - h * 0.12)}l${n(w * 0.16)} ${n(-h * 0.18)}`, 1.8));
}
function hill(r, x, y, s) {
  const w = 29 * s; const h = between(r, 21, 28) * s;
  let o = shape(`M${n(x - w)} ${n(y)}C${n(x - w * 0.6)} ${n(y - h * 1.3)} ${n(x + w * 0.3)} ${n(y - h * 1.5)} ${n(x + w)} ${n(y)}`);
  for (let i = 0; i < 4; i++) { const a = 0.22 + i * 0.16; o += line(`M${n(x + w * a)} ${n(y - h * (0.92 - i * 0.21))}q${n(w * 0.07)} ${n(h * 0.26)} ${n(-w * 0.02)} ${n(h * 0.42)}`, 1.9); }
  return o + line(`M${n(x - w * 0.4)} ${n(y - h * 0.2)}q4 -4 8 0`, 1.8);
}
function tuft(r, x, y, s) {
  const h = 11 * s; let d = '';
  for (const k of [-1, -0.45, 0.1, 0.6, 1.05]) d += `M${n(x + k * 2 * s)} ${n(y)}q${n(k * 2 * s)} ${n(-h * 0.6)} ${n(k * 6 * s + between(r, -1, 1))} ${n(-h * (1.15 - Math.abs(k) * 0.4))}`;
  return line(d, 2.3);
}
const wheat = (r, x, y, s) => [-5, 0, 5].map((k) => line(`M${n(x + k * s)} ${n(y)}q${n(k * 0.2)} ${n(-9 * s)} ${n(k * 0.5)} ${n(-18 * s)}`, 2) + [0, 1, 2].map((i) => line(`M${n(x + k * (s + 0.4))} ${n(y - (18 - i * 4) * s)}l-3.4 -3.4m3.4 3.4l3.4 -3.4`, 2)).join('')).join('');
const flower = (r, x, y, s) => line(`M${n(x)} ${n(y)}v${n(-9 * s)}`, 2) + shape(`M${n(x - 4)} ${n(y - 11 * s)}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`, 0.9, 2);
function plains(r, v) {
  let o = line(`M${n(between(r, 8, 16))} 40q22 -7 46 0t${n(between(r, 40, 54))} 1M10 84q26 -6 54 0t54 -2`, 1.9, 0.75);
  const kinds = [tuft, v % 3 === 1 ? wheat : tuft, v % 3 === 2 ? flower : tuft];
  const at = [[30, 34], [74, 30], [102, 56], [52, 60], [22, 74], [80, 80], [42, 104], [98, 108]];
  at.forEach(([x, y], i) => { o += kinds[(i + v) % 3](r, x + between(r, -7, 7), y + between(r, -5, 5), between(r, 0.95, 1.4)); });
  return o;
}
function oak(r, x, y, s) {
  const w = 17 * s; const top = y - 22 * s; const bumps = 8; let d = '';
  for (let i = 0; i <= bumps; i++) { const a = (i / bumps) * Math.PI * 2; const k = [x + Math.cos(a) * w * 0.84, top + Math.sin(a) * w * 0.78]; d += i ? `A${n(w * 0.36)} ${n(w * 0.36)} 0 0 1 ${n(k[0])} ${n(k[1])}` : `M${n(k[0])} ${n(k[1])}`; }
  return line(`M${n(x - 2)} ${n(y)}v${n(-8 * s)}M${n(x + 2)} ${n(y)}v${n(-8 * s)}`, 2.6) + shape(`${d}Z`, 0.68)
    + dark(`M${n(x + w * 0.9)} ${n(top)}A${n(w)} ${n(w)} 0 0 1 ${n(x - w * 0.5)} ${n(top + w * 0.7)}Q${n(x + w * 0.5)} ${n(top + w * 0.5)} ${n(x + w * 0.9)} ${n(top)}Z`, 0.4) + line(`M${n(x - w * 0.5)} ${n(top - w * 0.1)}q4 -5 8 0M${n(x)} ${n(top + w * 0.25)}q4 -5 8 0`, 1.8);
}
function pine(r, x, y, s) {
  const h = 40 * s; const w = 13 * s; let o = line(`M${n(x)} ${n(y)}v${n(-7 * s)}`, 3.4);
  for (let i = 0; i < 3; i++) { const b = y - 6 * s - i * h * 0.24; const k = w * (1 - i * 0.22); const t = b - h * 0.4; o += shape(`M${n(x - k)} ${n(b)}L${n(x)} ${n(t)}L${n(x + k)} ${n(b)}Q${n(x)} ${n(b + 4 * s)} ${n(x - k)} ${n(b)}Z`, 0.72, 2.5) + dark(`M${n(x)} ${n(t)}L${n(x + k)} ${n(b)}Q${n(x + k * 0.5)} ${n(b + 2 * s)} ${n(x + k * 0.15)} ${n(b + 2 * s)}Z`, 0.42); }
  return o;
}
function forest(r, v) {
  const rows = [[[28, 46], [52, 40], [78, 42], [102, 48]], [[18, 76], [42, 72], [66, 74], [90, 72], [112, 78]], [[32, 106], [58, 110], [84, 108], [106, 106]]];
  const gap = v % 4; let i = 0;
  return rows.flat().map(([x, y]) => { i += 1; if (gap && i % (gap + 5) === 0) return ''; const p = v % 3 === 0 ? oak : v % 3 === 1 ? pine : (r() < 0.5 ? oak : pine); return p(r, x + between(r, -4, 4), y + between(r, -3, 3), between(r, 0.78, 1)); }).join('');
}
function dune(r, x, y, s) {
  const w = 32 * s; const h = 20 * s; const c = x + between(r, -4, 8) * s;
  let o = shape(`M${n(x - w)} ${n(y)}Q${n(x - w * 0.3)} ${n(y - h * 0.3)} ${n(c)} ${n(y - h)}Q${n(x + w * 0.4)} ${n(y - h * 0.5)} ${n(x + w)} ${n(y)}Q${n(x)} ${n(y + 4 * s)} ${n(x - w)} ${n(y)}Z`, 0.5);
  o += dark(`M${n(c)} ${n(y - h)}Q${n(x + w * 0.4)} ${n(y - h * 0.5)} ${n(x + w)} ${n(y)}Q${n(x + w * 0.4)} ${n(y + 2 * s)} ${n(x + 4)} ${n(y + 1)}Q${n(x + w * 0.35)} ${n(y - h * 0.3)} ${n(c)} ${n(y - h)}Z`, 0.34);
  return o + line(`M${n(x - w * 0.5)} ${n(y - 3)}q8 -5 15 -5M${n(x - w * 0.2)} ${n(y - 1)}q6 -4 11 -4`, 1.7);
}
const cactus = (r, x, y, s) => shape(`M${n(x - 4 * s)} ${n(y)}v${n(-30 * s)}a${n(4 * s)} ${n(4 * s)} 0 0 1 ${n(8 * s)} 0v${n(30 * s)}Z`, 0.8) + line(`M${n(x - 4 * s)} ${n(y - 10 * s)}h${n(-6 * s)}v${n(-9 * s)}M${n(x + 4 * s)} ${n(y - 14 * s)}h${n(6 * s)}v${n(-8 * s)}`, 4) + line(`M${n(x)} ${n(y - 4)}v${n(-20 * s)}`, 1.6);
function desert(r, v) {
  let o = ''; for (let i = 0; i < 12; i++) o += dark(`M${n(between(r, 14, 114))} ${n(between(r, 26, 112))}a1.3 1.3 0 1 0 .1 0Z`, 0.7);
  const pos = LAYOUTS[v % LAYOUTS.length];
  return o + pos.map(([x, y, s], i) => (v % 3 === 1 && i === pos.length - 1 ? cactus(r, x, y, s * 1.1) : dune(r, x, y, s))).join('');
}
const reeds = (r, x, y, s) => [-6, -1, 5].map((k, i) => line(`M${n(x + k * s)} ${n(y)}q${n(k * 0.2)} ${n(-10 * s)} ${n(k * 0.4)} ${n(-(20 + i * 4) * s)}`, 2.2) + line(`M${n(x + k * s + k * 0.4)} ${n(y - (14 + i * 4) * s)}v${n(-7 * s)}`, 5)).join('') + line(`M${n(x - 9 * s)} ${n(y)}l${n(-4 * s)} ${n(-9 * s)}M${n(x + 8 * s)} ${n(y)}l${n(4 * s)} ${n(-8 * s)}`, 2);
const pool = (r, x, y, s) => shape(`M${n(x - 22 * s)} ${n(y)}q${n(2 * s)} ${n(-9 * s)} ${n(18 * s)} ${n(-8 * s)}t${n(26 * s)} ${n(7 * s)}q${n(-4 * s)} ${n(9 * s)} ${n(-20 * s)} ${n(8 * s)}t${n(-24 * s)} ${n(-7 * s)}Z`, 0.4, 2.4) + line(`M${n(x - 11 * s)} ${n(y)}h${n(13 * s)}M${n(x - 1 * s)} ${n(y + 4 * s)}h${n(11 * s)}`, 1.8);
const deadTree = (r, x, y, s) => line(`M${n(x - 5 * s)} ${n(y)}q${n(4 * s)} ${n(-6 * s)} ${n(4 * s)} ${n(-20 * s)}M${n(x + 5 * s)} ${n(y)}q${n(-3 * s)} ${n(-6 * s)} ${n(-3 * s)} ${n(-20 * s)}`, 2.5) + line(`M${n(x)} ${n(y - 20 * s)}l${n(-9 * s)} ${n(-12 * s)}m${n(4 * s)} ${n(5 * s)}l${n(-8 * s)} ${n(-1 * s)}M${n(x + 1)} ${n(y - 20 * s)}l${n(2 * s)} ${n(-17 * s)}M${n(x + 1)} ${n(y - 18 * s)}l${n(12 * s)} ${n(-9 * s)}m${n(-5 * s)} ${n(4 * s)}l${n(7 * s)} ${n(1 * s)}`, 2.8);
function swamp(r, v) {
  const pos = [[34, 48], [88, 44], [60, 72], [26, 98], [96, 92], [64, 112]];
  const kinds = [pool, reeds, v % 2 ? deadTree : tuft];
  return pos.map(([x, y], i) => kinds[(i + v + (i > 2 ? 1 : 0)) % 3](r, x + between(r, -5, 5), y + between(r, -4, 4), between(r, 0.9, 1.15))).join('');
}
function volcano(r, x, y, s, mood) {
  const w = 34 * s; const h = 40 * s; const t = y - h; const m = 9 * s;
  let o = shape(`M${n(x - w)} ${n(y)}Q${n(x - w * 0.36)} ${n(y - h * 0.4)} ${n(x - m)} ${n(t)}L${n(x - m * 0.3)} ${n(t + 4 * s)}L${n(x + m * 0.3)} ${n(t + 2 * s)}L${n(x + m)} ${n(t)}Q${n(x + w * 0.36)} ${n(y - h * 0.4)} ${n(x + w)} ${n(y)}Z`)
    + dark(`M${n(x + m * 0.3)} ${n(t + 2 * s)}L${n(x + m)} ${n(t)}Q${n(x + w * 0.36)} ${n(y - h * 0.4)} ${n(x + w)} ${n(y)}L${n(x + w * 0.2)} ${n(y)}Q${n(x + m)} ${n(y - h * 0.5)} ${n(x + m * 0.3)} ${n(t + 2 * s)}Z`, 0.42)
    + line(`M${n(x - m * 0.3)} ${n(t + 4 * s)}q${n(-5 * s)} ${n(12 * s)} ${n(-1 * s)} ${n(17 * s)}t${n(-4 * s)} ${n(14 * s)}`, 2.6) + line(`M${n(x - w * 0.5)} ${n(y - 3)}l${n(5 * s)} ${n(-9 * s)}`, 1.8);
  if (mood === 0) o += shape(`M${n(x - 6 * s)} ${n(t - 3 * s)}q${n(-12 * s)} ${n(-2 * s)} ${n(-7 * s)} ${n(-12 * s)}q${n(-2 * s)} ${n(-11 * s)} ${n(10 * s)} ${n(-10 * s)}q${n(10 * s)} ${n(-7 * s)} ${n(14 * s)} ${n(4 * s)}q${n(11 * s)} ${n(3 * s)} ${n(3 * s)} ${n(12 * s)}q${n(-3 * s)} ${n(8 * s)} ${n(-12 * s)} ${n(5 * s)}Z`, 0.5, 2.2);
  if (mood === 1) o += line(`M${n(x)} ${n(t - 3 * s)}v${n(-17 * s)}M${n(x - 5 * s)} ${n(t - 3 * s)}l${n(-9 * s)} ${n(-12 * s)}M${n(x + 5 * s)} ${n(t - 3 * s)}l${n(9 * s)} ${n(-12 * s)}`, 2.6) + dark(`M${n(x - 16 * s)} ${n(t - 18 * s)}a2.4 2.4 0 1 0 .1 0ZM${n(x + 16 * s)} ${n(t - 18 * s)}a2.4 2.4 0 1 0 .1 0Z`);
  if (mood === 2) o += line(`M${n(x - 3 * s)} ${n(t - 3 * s)}q${n(-7 * s)} ${n(-7 * s)} 0 ${n(-13 * s)}t0 ${n(-11 * s)}M${n(x + 5 * s)} ${n(t - 4 * s)}q${n(6 * s)} ${n(-6 * s)} 0 ${n(-11 * s)}`, 2.2);
  return o;
}
const rock = (r, x, y, s) => shape(`M${n(x - 11 * s)} ${n(y)}l${n(3 * s)} ${n(-9 * s)}l${n(8 * s)} ${n(-4 * s)}l${n(9 * s)} ${n(6 * s)}l${n(3 * s)} ${n(7 * s)}Z`) + line(`M${n(x)} ${n(y - 12 * s)}l${n(3 * s)} ${n(7 * s)}l${n(8 * s)} ${n(4 * s)}`, 1.8);
function volcanic(r, v) {
  const p = [[[64, 98, 1.35]], [[42, 82, 1], [92, 106, 0.85]], [[86, 84, 1.05], [36, 106, 0.8]], [[64, 80, 1.1], [30, 110, 0.6], [100, 110, 0.6]]][v % 4];
  const rocks = [[24, 112], [106, 112], [66, 116]].slice(0, 1 + (v % 3));
  return p.map(([x, y, s], i) => volcano(r, x, y, s, (v + i) % 3)).join('') + rocks.map(([x, y]) => rock(r, x, y, 0.8)).join('');
}
const TERRAIN = {
  plains, forest, desert, swamp, volcanic,
  hills: (r, v) => place(v, (x, y, s) => hill(r, x, y, s)) + [tuft, rock, tuft][v % 3](r, 20 + (v * 37) % 84, 118, 0.8),
  mountains: (r, v) => place(v, (x, y, s) => mountain(r, x, y, s, v % 3 === 1)),
};

// --- Dungeon tiles -----------------------------------------------------------
// A tile is 12 x 12 squares of 10. A way through is squares 5 and 6.
const key = (x, y) => `${x},${y}`;
function floorOf(a) {
  const f = new Set(); const box = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f.add(key(x, y)); };
  if (a.entrance) box(4, 3, 7, 8); else if (a.stairs) box(4, 4, 8, 7); else if (a.chamber) box(2, 2, 9, 9); else box(5, 5, 6, 6);
  if (a.edges.N) box(5, 0, 6, 6); if (a.edges.S) box(5, 5, 6, 11); if (a.edges.W) box(0, 5, 6, 6); if (a.edges.E) box(5, 5, 11, 6);
  // Corners cut, so chambers differ.
  if (a.chamber) ({ 'four-way-chamber': [2, 9], 'l-bend-chamber': [9] }[a.key] || []).forEach((c) => [2, 9].forEach((d) => { f.delete(key(c, d)); if (a.key === 'l-bend-chamber') f.delete(key(d, c)); }));
  return f;
}
const rect = (x, y, w, h, c, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${c}"${more}/>`;
const tint = (r, a, b) => { const k = r(); return `#${a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
function steps(x, y, w, h, across) {
  let o = rect(x, y, w, h, '#14110e'); const count = 8;
  for (let i = 0; i < count; i++) { const l = 130 - i * 13; const c = `rgb(${l},${l - 8},${l - 22})`; o += across ? rect(x + (w / count) * i, y, w / count - 0.5, h, c) : rect(x, y + (h / count) * i, w, h / count - 0.5, c); }
  return o;
}
const pillar = (x, y) => `<circle cx="${x + 0.8}" cy="${y + 1}" r="3.6" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="3.4" fill="#a59a85" stroke="${INK}" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.9" fill="#c5bba5" stroke="${INK}" stroke-width=".4"/>`;
const brazier = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffb648" opacity=".16"/><circle cx="${x}" cy="${y}" r="2.1" fill="#4a2f17" stroke="${INK}" stroke-width=".6"/><path d="M${x - 1.2} ${y + 0.8}q-.3 -2 1.2 -3.2q1.5 1.2 1.2 3.200Z" fill="#ffc861"/>`;
const DRESS = {
  'straight-chamber': () => [[35, 35], [60, 35], [85, 35], [35, 85], [60, 85], [85, 85]].map((p) => pillar(...p)).join('') + brazier(27, 27) + brazier(93, 93),
  'l-bend-chamber': () => `<circle cx="60" cy="60" r="9" fill="#857b69" stroke="${INK}" stroke-width="1"/><circle cx="60" cy="60" r="6" fill="#1d3a44" stroke="${INK}" stroke-width=".7"/><path d="M56.5 59q1.7 -1.5 3.5 0t3.5 0" stroke="#7fb3c2" stroke-width=".7" fill="none"/>` + brazier(27, 93) + brazier(93, 27),
  't-connector-chamber': () => [[35, 80], [60, 80], [85, 80]].map(([x, y]) => `${rect(x - 4, y - 4, 8, 8, '#8d8371', ` stroke="${INK}" stroke-width=".8"`)}<path d="M${x - 2.4} ${y + 2.6}q0 -4 2.4 -4t2.4 4Z" fill="#c9bfa8" stroke="${INK}" stroke-width=".5"/><circle cx="${x}" cy="${y - 2}" r="1.5" fill="#c9bfa8" stroke="${INK}" stroke-width=".5"/>`).join('') + brazier(27, 27) + brazier(93, 27),
  'four-way-chamber': () => [[38, 38], [82, 38], [38, 82], [82, 82]].map((p) => pillar(...p)).join('') + `<circle cx="60" cy="60" r="13" fill="none" stroke="${INK}" stroke-width=".9" opacity=".7"/><path d="M60 47L64 56L73 60L64 64L60 73L56 64L47 60L56 56Z" fill="#b2a488" stroke="${INK}" stroke-width=".7"/>`,
  'dead-end-chamber': () => rect(74, 42, 20, 36, '#837968', ` stroke="${INK}" stroke-width=".8"`) + rect(79, 47, 15, 26, '#9d927d', ` stroke="${INK}" stroke-width=".6"`) + rect(83, 54, 7, 12, '#5b4a35', ` stroke="${INK}" stroke-width=".8"`) + brazier(78, 36) + brazier(78, 84),
  'dead-end': () => brazier(66, 53) + `<path d="M57 66l3 -3l4 1l1 3Z" fill="#837968" stroke="${INK}" stroke-width=".6"/>`,
  'straight-hall': () => brazier(30, 53) + brazier(90, 67),
  'l-bend': () => brazier(66, 66) + brazier(20, 67),
  't-connector': () => brazier(60, 67) + brazier(20, 67) + brazier(100, 67),
  'four-way': () => `<circle cx="60" cy="60" r="7" fill="none" stroke="${INK}" stroke-width=".8" opacity=".65"/><path d="M60 54v12M54 60h12" stroke="${INK}" stroke-width=".7" opacity=".65"/>`,
  'stairs-down': () => steps(50, 50, 34, 20, true) + brazier(46, 45) + brazier(46, 75),
  entrance: () => steps(50, 32, 20, 17, false) + brazier(45, 85) + brazier(75, 85) + `<path d="M47 49.500h26" stroke="${INK}" stroke-width="1.4"/>`,
  'straight-hall-overlap': () => brazier(20, 53) + brazier(100, 67),
};
function tile(a, gm) {
  const r = rng(`tile ${a.key}`); const f = floorOf(a); const isFloor = (x, y) => f.has(key(x, y));
  const inside = (x, y) => x >= 0 && y >= 0 && x < 12 && y < 12;
  // The lower way a hall crosses over: walled at both ends, steps down to it.
  const low = new Set(); if (a.key === 'straight-hall-overlap') for (const y of [2, 3, 4, 7, 8, 9]) for (const x of [5, 6]) low.add(key(x, y));
  const open = (x, y) => isFloor(x, y) || low.has(key(x, y)) || !inside(x, y);
  let o = rect(0, 0, 120, 120, '#26221e');
  for (let i = 0; i < 70; i++) o += `<path d="M${n(r() * 120)} ${n(r() * 120)}l${n(between(r, 1, 4))} ${n(between(r, -2, 2))}" stroke="#38322c" stroke-width=".8"/>`;
  // Hidden rooms are cut before the walls, GM copy only.
  const hidden = [];
  if (gm && !a.entrance) {
    const tries = []; for (let y = 1; y < 11; y++) for (let x = 1; x < 11; x++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = [[x + dx, y + dy], [x + dx * 2, y + dy * 2]];
      if (isFloor(x, y) && c.every(([p, q]) => p > 0 && q > 0 && p < 11 && q < 11 && !open(p, q) && !low.has(key(p + 1, q)) && !low.has(key(p - 1, q)))) tries.push({ x, y, dx, dy, c });
    }
    tries.sort((p, q) => rng(`${a.key}${p.x}${p.y}${p.dx}${p.dy}`)() - rng(`${a.key}${q.x}${q.y}${q.dx}${q.dy}`)());
    for (const t of tries) if (hidden.length < 3 && t.c.every(([p, q]) => hidden.every((h) => h.c.every(([u, w]) => Math.abs(u - p) + Math.abs(w - q) > 1)))) hidden.push(t);
  }
  const hid = new Set(hidden.flatMap((h) => h.c.map((c) => key(...c))));
  // Ink hatching in the rock beside every wall.
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    if (open(x, y) || ![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([p, q]) => inside(x + p, y + q) && open(x + p, y + q))) continue;
    for (let i = 0; i < 3; i++) { const cx = x * 10 + between(r, 2, 8); const cy = y * 10 + between(r, 2, 8); const t = r() * Math.PI; for (const k of [-1.5, 0, 1.5]) o += `<path d="M${n(cx + Math.cos(t) * 2.5 - Math.sin(t) * k)} ${n(cy + Math.sin(t) * 2.5 + Math.cos(t) * k)}L${n(cx - Math.cos(t) * 2.5 - Math.sin(t) * k)} ${n(cy - Math.sin(t) * 2.5 + Math.cos(t) * k)}" stroke="#57503f" stroke-width=".7" stroke-linecap="round"/>`; }
  }
  const cells = (set, draw) => [...set].map((s) => draw(...s.split(',').map(Number))).join('');
  o += cells(low, (x, y) => rect(x * 10, y * 10, 10, 10, '#3b362f'));
  if (low.size) { o += steps(50, 30, 20, 20, false); const down = steps(50, 70, 20, 20, false); o += `<g transform="rotate(180 60 80)">${down}</g>`; }
  o += cells(hid, (x, y) => rect(x * 10, y * 10, 10, 10, '#5b4f42'));
  // Flagstones: one to a square, some split.
  o += cells(f, (x, y) => {
    const c = () => tint(r, [98, 91, 80], [128, 120, 105]); const X = x * 10; const Y = y * 10; const k = r(); const ln = ' stroke="#453e35" stroke-width=".5"';
    if (k < 0.22) return rect(X, Y, 10, 5, c(), ln) + rect(X, Y + 5, 10, 5, c(), ln);
    if (k < 0.44) return rect(X, Y, 5, 10, c(), ln) + rect(X + 5, Y, 5, 10, c(), ln);
    return rect(X, Y, 10, 10, c(), ln) + (k > 0.9 ? `<path d="M${X + 2} ${Y + 3}l3 2l-1 3" stroke="#453e35" stroke-width=".6" fill="none"/>` : '');
  });
  // Walls: shade on the floor side, stones on the rock side.
  let shade = ''; let stones = '';
  const wallAt = (x, y, set) => [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
    if (open(x + dx, y + dy) || (set === hid && set.has(key(x + dx, y + dy)))) return;
    const X = x * 10; const Y = y * 10;
    const bar = (a0, t, c, more = '') => (dx ? rect(dx > 0 ? X + 10 + a0 : X - a0 - t, Y, t, 10, c, more) : rect(X, dy > 0 ? Y + 10 + a0 : Y - a0 - t, 10, t, c, more));
    shade += bar(-2.6, 2.6, '#000', ' opacity=".22"') + bar(-1.2, 1.2, '#000', ' opacity=".28"');
    stones += bar(0, 2.8, INK);
    for (let i = 0; i < 3; i++) { const p = i * 3.333 + 0.25; const c = tint(r, [142, 133, 113], [184, 174, 150]); stones += dx ? rect((dx > 0 ? X + 10.3 : X - 2.5), Y + p, 2.2, 2.9, c, ' rx=".6"') : rect(X + p, (dy > 0 ? Y + 10.3 : Y - 2.5), 2.9, 2.2, c, ' rx=".6"'); }
  });
  for (const set of [f, low, hid]) cells(set, (x, y) => { wallAt(x, y, set); return ''; });
  // The little squares where two walls meet.
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (f.has(key(x, y)) || low.has(key(x, y))) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!open(x + dx, y + dy) && !open(x + dx, y) && !open(x, y + dy)) stones += rect(dx > 0 ? x * 10 + 10 : x * 10 - 2.8, dy > 0 ? y * 10 + 10 : y * 10 - 2.8, 2.8, 2.8, '#8e8571', ` stroke="${INK}" stroke-width=".4"`);
  o += shade + stones;
  if (low.size) o += `<path d="M50 50h20M50 70h20" stroke="${INK}" stroke-width="1.6"/><path d="M50 51.500h20M50 68.500h20" stroke="#a59a85" stroke-width="1.2" stroke-dasharray="2.2 .6"/>`;
  o += DRESS[a.key]();
  let grid = ''; for (let i = 1; i < 12; i++) grid += `M${i * 10} 0v120M0 ${i * 10}h120`;
  o += `<path d="${grid}" stroke="#fff" stroke-opacity=".13" stroke-width=".35" fill="none"/>`;
  if (gm && !a.entrance) o += markers(a, f, hidden);
  if (gm) SPOTS[a.key] = contentSpots(a, f, hidden);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="0 0 120 120">${o}</svg>\n`;
}
// Where each kind of content can go: six squares per kind, numbered 1 to 6,
// on every tile. Secrets and rewards go in hidden rooms first. A small tile
// has fewer than 42 floor squares, so kinds share squares (the least-used
// square is taken first), but one kind never uses a square twice. Squares
// are also on the floor of the plain cave/forest drawing (the app's
// dungeonProceduralTileSvg), so the same spots work for every tile set.
// (These were numbered boxes on the GM tile, at most 6 and often 2-3; since
// 2026-12-04 the app rolls for them and draws a dot, and since 2026-12-06
// every kind has all six.)
function plainFloor(a, x, y) {
  const half = a.chamber ? 34 : 15; const lo = 50 - half; const hi = 50 + half;
  const cx = ((x + 0.5) / 12) * 100; const cy = ((y + 0.5) / 12) * 100;
  const inX = cx >= lo && cx <= hi; const inY = cy >= lo && cy <= hi;
  const edges = a.entrance ? { W: true } : a.edges;
  return (inX && inY) || (inX && cy < lo && edges.N) || (inX && cy > hi && edges.S) || (inY && cx < lo && edges.W) || (inY && cx > hi && edges.E);
}
function contentSpots(a, f, hidden) {
  const r = rng(`marks ${a.key}`);
  const free = [...f].map((s) => s.split(',').map(Number)).filter(([x, y]) => plainFloor(a, x, y))
    .map((c) => [r(), c]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const secret = hidden.flatMap((h) => h.c);
  const used = new Map(); const uses = (c) => used.get(key(...c)) || 0;
  const out = Object.fromEntries(DUNGEON_CONTENT_CATEGORIES.map((c) => [c.key, []]));
  for (let num = 1; num <= 6; num++) for (const c of DUNGEON_CONTENT_CATEGORIES) {
    const mine = new Set(out[c.key].map((s) => key(...s)));
    const hide = (c.key === 'secrets' || c.key === 'rewards') ? secret.filter((s) => !used.has(key(...s))) : [];
    const pool = hide.length ? hide : free.filter((s) => !mine.has(key(...s)));
    // Least used first; ties keep the shuffled order (sort is stable).
    const at = [...pool].sort((p, q) => uses(p) - uses(q))[0];
    out[c.key].push(at); used.set(key(...at), uses(at) + 1);
  }
  return out;
}
// The GM tile's secret-door marks.
function markers(a, f, hidden) {
  let o = '';
  for (const h of hidden) { const x = h.x * 10 + 5 + h.dx * 5; const y = h.y * 10 + 5 + h.dy * 5; o += `<circle cx="${x}" cy="${y}" r="2.9" fill="#14110e" stroke="#e7a6ff" stroke-width=".6"/><text x="${x}" y="${y + 1.7}" font-family="Georgia,serif" font-size="4.8" font-weight="700" text-anchor="middle" fill="#e7a6ff">S</text>`; }
  return o;
}

const SPOTS = {};
let count = 0; let bytes = 0;
function put(dir, name, body) { mkdirSync(new URL(`${dir}/`, ROOT), { recursive: true }); writeFileSync(new URL(`${dir}/${name}.svg`, ROOT), body); count++; bytes += body.length; }
for (const [k, draw] of Object.entries(TERRAIN)) for (let v = 0; v < 11; v++) put('hexcrawl-icons', `${k}_${v + 1}`, `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128">${['hills', 'mountains', 'desert'].includes(k) ? `<g transform="translate(64 64) scale(1.16) translate(-64 -72)">${draw(rng(`${k} ${v}`), v)}</g>` : draw(rng(`${k} ${v}`), v)}</svg>\n`);
for (const a of ALL_DUNGEON_CRAWL_ARCHETYPES) { put('dungeoncrawl-tiles/dungeon', a.key, tile(a, false)); put('dungeoncrawl-tiles/dungeon-full', a.key, tile(a, true)); }
writeFileSync(new URL('../src/data/dungeonContentSpots.js', import.meta.url), `// dungeonContentSpots.js — written by scripts/fantasy-art.mjs; do not edit.
// For each dungeon tile, where each kind of content can go: a list of
// [column, row] squares on the tile's 12x12 grid (before it is turned),
// the first for a roll of 1, the second for 2, and so on up to 6.
export const DUNGEON_CONTENT_SPOTS = ${JSON.stringify(SPOTS)};
`);
console.log(`${count} drawings, ${Math.round(bytes / 1024)} KB, content spots for ${Object.keys(SPOTS).length} tiles`);
