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
// Room tiles (data/dungeonCrawlTiles.js DUNGEON_ROOM_ARCHETYPES): each one's
// floor, drawn with box(x0, y0, x1, y1) in squares. Passages then run in
// from each open side until they reach the room (roomArms).
const ROOM_FLOORS = {
  'small-room': (b) => b(4, 4, 7, 7),
  'long-gallery': (b) => { b(1, 4, 10, 7); for (const x of [2, 5, 6, 9]) { b(x, 3, x, 3); b(x, 8, x, 8); } },
  // Big rooms leave a band of rock on at least one side, so hidden rooms fit.
  'great-hall': (b) => b(2, 2, 9, 9),
  'round-chamber': (b) => { for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if ((x - 5.5) ** 2 + (y - 5.5) ** 2 <= 4.4 ** 2) b(x, y, x, y); },
  // Two rooms with a short passage and a door between them.
  'adjoining-rooms': (b) => { b(1, 3, 4, 8); b(7, 3, 10, 8); b(5, 5, 6, 5); },
  // Three rooms: west, east and north, joined by doors.
  'room-suite': (b) => { b(1, 4, 5, 9); b(7, 4, 10, 9); b(3, 1, 8, 2); b(6, 6, 6, 6); b(4, 3, 4, 3); },
  'terraced-hall': (b) => b(1, 3, 10, 9),
  'balcony-hall': (b) => b(2, 2, 9, 9),
  forge: (b) => b(1, 3, 10, 9),
  'mine-works': (b) => { b(1, 1, 10, 8); b(2, 9, 4, 9); },
  'altar-room': (b) => b(3, 2, 10, 9),
  'prep-room': (b) => b(2, 3, 9, 8),
  'tomb-vault': (b) => { b(2, 2, 9, 9); for (const [x, y] of [[4, 1], [7, 1], [4, 10], [7, 10], [10, 3], [10, 8]]) b(x, y, x, y); },
  ossuary: (b) => { b(1, 3, 10, 8); for (const x of [2, 4, 7, 9]) { b(x, 2, x, 2); b(x, 9, x, 9); } },
  barracks: (b) => b(2, 2, 9, 9),
  storeroom: (b) => b(3, 2, 9, 9),
  prison: (b) => { b(0, 5, 11, 6); for (const x of [1, 4, 7]) { b(x, 2, x + 1, 4); b(x, 7, x + 1, 9); } },
  library: (b) => b(2, 2, 9, 9),
  laboratory: (b) => b(1, 3, 10, 9),
  cistern: (b) => b(2, 2, 9, 9),
  'throne-room': (b) => b(3, 1, 10, 10),
  kitchen: (b) => b(2, 2, 9, 9),
  'fungus-farm': (b) => b(1, 2, 10, 9),
  lair: (b) => { b(2, 3, 9, 8); b(3, 2, 8, 9); },
};
function roomArms(f, edges) {
  const has = (x, y) => f.has(key(x, y));
  const add = (x, y) => f.add(key(x, y));
  if (edges.W) for (let x = 0; x < 12 && !has(x, 5) && !has(x, 6); x++) { add(x, 5); add(x, 6); }
  if (edges.E) for (let x = 11; x >= 0 && !has(x, 5) && !has(x, 6); x--) { add(x, 5); add(x, 6); }
  if (edges.N) for (let y = 0; y < 12 && !has(5, y) && !has(6, y); y++) { add(5, y); add(6, y); }
  if (edges.S) for (let y = 11; y >= 0 && !has(5, y) && !has(6, y); y--) { add(5, y); add(6, y); }
}
function floorOf(a) {
  const f = new Set(); const box = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f.add(key(x, y)); };
  if (ROOM_FLOORS[a.key]) { ROOM_FLOORS[a.key](box); roomArms(f, a.edges); return f; }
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
// Which drawn set is being drawn: 'stone' (dungeon) or 'cave' (cavern). A few
// pieces look different in a cave: a pillar is a natural rock column there.
let STYLE = 'stone';
const pillar = (x, y) => (STYLE === 'cave'
  ? `<circle cx="${x + 0.9}" cy="${y + 1.1}" r="4.2" fill="#000" opacity=".4"/><path d="M${x - 3.8} ${y + 0.4}q.4 -3.4 2.2 -3.9q1.2 -1 2.6 -.1q2.4 .8 2.7 3.6q-.6 3.2 -3.7 3.7q-3.2 .1 -3.8 -3.3Z" fill="#7a6d5b" stroke="${INK}" stroke-width=".8"/><circle cx="${x - 0.4}" cy="${y - 0.4}" r="1.6" fill="#a8977c" stroke="${INK}" stroke-width=".4"/><circle cx="${x - 0.7}" cy="${y - 0.8}" r=".55" fill="#d4c4a6"/>`
  : `<circle cx="${x + 0.8}" cy="${y + 1}" r="3.6" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="3.4" fill="#a59a85" stroke="${INK}" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.9" fill="#c5bba5" stroke="${INK}" stroke-width=".4"/>`);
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
// --- Room furnishings ---------------------------------------------------------
// Small top-down pieces for the room tiles, in the same ink-and-stone look.
const WOOD = '#7b5a37'; const WOOD_D = '#4f3920'; const STONE = '#8d8371'; const STONE_L = '#b2a68c'; const BONE = '#e6dcc4';
const edge = (w = 0.6) => ` stroke="${INK}" stroke-width="${w}"`;
const shadow = (x, y, w, h, rx = 0.6) => rect(x + 0.8, y + 1, w, h, '#000', ` opacity=".35" rx="${rx}"`);
const block = (x, y, w, h, fill, rx = 0.6, sw = 0.6) => shadow(x, y, w, h, rx) + rect(x, y, w, h, fill, ` rx="${rx}"${edge(sw)}`);
const glow = (x, y, r, c = '#ffb648', o = 0.18) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" opacity="${o}"/>`;
const shade = (x, y, w, h, o) => rect(x, y, w, h, '#000', ` opacity="${o}"`);
const table = (x, y, w, h) => block(x, y, w, h, WOOD) + (w > h ? `<path d="M${x} ${n(y + h / 2)}h${w}" stroke="${WOOD_D}" stroke-width=".4"/>` : `<path d="M${n(x + w / 2)} ${y}v${h}" stroke="${WOOD_D}" stroke-width=".4"/>`);
const stool = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.7" fill="${WOOD}"${edge(0.5)}/>`;
const crate = (x, y, s = 6) => block(x, y, s, s, '#9a7448', 0.3) + `<path d="M${x} ${y}l${s} ${s}M${x + s} ${y}l${-s} ${s}" stroke="${WOOD_D}" stroke-width=".5"/>`;
const barrel = (x, y, rr = 3) => `<circle cx="${n(x + 0.8)}" cy="${n(y + 1)}" r="${rr}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${rr}" fill="#8a6239"${edge(0.6)}/><circle cx="${x}" cy="${y}" r="${n(rr * 0.62)}" fill="none" stroke="${WOOD_D}" stroke-width=".5"/>`;
const sack = (x, y) => `<ellipse cx="${n(x + 0.6)}" cy="${n(y + 0.8)}" rx="3" ry="2.2" fill="#000" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="3" ry="2.2" fill="#b49a6a"${edge(0.5)}/><path d="M${n(x - 0.8)} ${n(y - 1.6)}l.8 .8l.8 -.8" stroke="${INK}" stroke-width=".4" fill="none"/>`;
const bunk = (x, y, w = 6, h = 13) => block(x, y, w, h, WOOD_D, 0.4) + rect(x + 0.8, y + 3.2, w - 1.6, h - 4, '#5d6c80', ' rx=".5"') + rect(x + 1, y + 0.8, w - 2, 2.2, '#e8dcc0', ' rx=".6"');
function shelf(x, y, w, h) {
  const across = w >= h; let o = block(x, y, w, h, '#3f2c18', 0.2); const len = across ? w : h; const cols = ['#7d2f2a', '#2f4f6b', '#506b34', '#8a6d2c', '#5a3d6b'];
  for (let i = 0.6, k = 0; i < len - 1; i += 1.4, k++) o += across ? rect(x + i, y + 0.5, 1, h - 1, cols[k % 5]) : rect(x + 0.5, y + i, w - 1, 1, cols[k % 5]);
  return o;
}
function sarcophagus(x, y, w, h) {
  const cross = w > h ? `M${n(x + w * 0.3)} ${n(y + h / 2)}h${n(w * 0.4)}M${n(x + w / 2)} ${n(y + h * 0.28)}v${n(h * 0.44)}` : `M${n(x + w / 2)} ${n(y + h * 0.3)}v${n(h * 0.4)}M${n(x + w * 0.28)} ${n(y + h / 2)}h${n(w * 0.44)}`;
  return block(x, y, w, h, STONE, 1, 0.8) + rect(x + 1.2, y + 1.2, w - 2.4, h - 2.4, STONE_L, ` rx=".8"${edge(0.4)}`) + `<path d="${cross}" stroke="${INK}" stroke-width=".6"/>`;
}
const skull = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.25" fill="${BONE}"${edge(0.35)}/><circle cx="${n(x - 0.45)}" cy="${n(y - 0.1)}" r=".3" fill="${INK}"/><circle cx="${n(x + 0.45)}" cy="${n(y - 0.1)}" r=".3" fill="${INK}"/>`;
const bone = (x, y, t, len = 3.4) => { const dx = Math.cos(t) * len / 2; const dy = Math.sin(t) * len / 2; return `<path d="M${n(x - dx)} ${n(y - dy)}L${n(x + dx)} ${n(y + dy)}" stroke="${BONE}" stroke-width=".9" stroke-linecap="round"/><circle cx="${n(x - dx)}" cy="${n(y - dy)}" r=".6" fill="${BONE}"/><circle cx="${n(x + dx)}" cy="${n(y + dy)}" r=".6" fill="${BONE}"/>`; };
const candle = (x, y) => glow(x, y, 3.2, '#ffd36b', 0.22) + `<circle cx="${n(x)}" cy="${n(y)}" r=".8" fill="#f3e7c6"${edge(0.3)}/><circle cx="${n(x)}" cy="${n(y - 0.2)}" r=".35" fill="#ffb648"/>`;
const basin = (x, y, rr = 3) => `<circle cx="${n(x + 0.7)}" cy="${n(y + 0.9)}" r="${rr}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${rr}" fill="${STONE_L}"${edge(0.6)}/><circle cx="${x}" cy="${y}" r="${n(rr - 1)}" fill="#2c5563"/>`;
const vat = (x, y, rr, c) => glow(x, y, rr + 3, c, 0.16) + `<circle cx="${n(x + 0.8)}" cy="${n(y + 1)}" r="${rr}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${rr}" fill="#5c5448"${edge(0.8)}/><circle cx="${x}" cy="${y}" r="${n(rr - 1.3)}" fill="${c}"/><circle cx="${n(x - rr * 0.3)}" cy="${n(y - rr * 0.2)}" r=".8" fill="#fff" opacity=".5"/><circle cx="${n(x + rr * 0.25)}" cy="${n(y + rr * 0.3)}" r=".55" fill="#fff" opacity=".45"/>`;
function rune(cx, cy, rr, c = '#b06cf0') {
  let star = ''; for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * (Math.PI * 4 / 5); star += `${i ? 'L' : 'M'}${n(cx + Math.cos(t) * rr * 0.82)} ${n(cy + Math.sin(t) * rr * 0.82)}`; }
  return glow(cx, cy, rr + 3, c, 0.14) + `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${c}" stroke-width=".9"/><circle cx="${cx}" cy="${cy}" r="${n(rr - 1.6)}" fill="none" stroke="${c}" stroke-width=".4"/><path d="${star}Z" fill="none" stroke="${c}" stroke-width=".7"/>`;
}
function waterPool(x, y, w, h) {
  let o = rect(x - 1.5, y - 1.5, w + 3, h + 3, STONE, ` rx="3"${edge(0.8)}`) + rect(x, y, w, h, '#1d3a44', ' rx="2.2"') + rect(x, y, w, h, '#000', ' rx="2.2" opacity=".18"');
  for (let i = 0; i < 6; i++) { const yy = y + h * (0.15 + i * 0.14); const xx = x + w * (0.12 + (i % 3) * 0.22); o += `<path d="M${n(xx)} ${n(yy)}q1.8 -1.4 3.6 0t3.6 0" stroke="#7fb3c2" stroke-width=".6" fill="none" opacity=".8"/>`; }
  return o;
}
const throne = (x, y) => shadow(x, y - 5, 7, 10) + rect(x + 4.2, y - 5, 2.8, 10, '#5b4a35', ` rx=".4"${edge(0.6)}`) + rect(x, y - 3.6, 4.6, 7.2, '#7a1f1f', ` rx=".6"${edge(0.6)}`) + rect(x + 4.6, y - 1, 1.6, 2, '#d8b04a', edge(0.3)) + `<circle cx="${n(x + 5.6)}" cy="${n(y - 5)}" r=".9" fill="#d8b04a"${edge(0.3)}/><circle cx="${n(x + 5.6)}" cy="${n(y + 5)}" r=".9" fill="#d8b04a"${edge(0.3)}/>`;
const fire = (x, y, s = 1) => glow(x, y, 8 * s, '#ffb648', 0.2) + `<path d="M${n(x - 2.6 * s)} ${n(y + 1.2 * s)}q-.4 -3 2.6 -5.2q3 2.2 2.6 5.2Z" fill="#ff8a2a"/><path d="M${n(x - 1.2 * s)} ${n(y + 1 * s)}q-.2 -1.8 1.2 -3q1.4 1.2 1.2 3Z" fill="#ffd36b"/>`;
const hearth = (x, y, w, h) => block(x, y, w, h, '#6b4a3a', 0.4, 0.8) + rect(x + 2, y + 2, w - 4, h - 3, '#1b120c', ' rx=".4"') + fire(x + w / 2, y + h - 2.5, 0.9);
const pot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#2b2622"${edge(0.6)}/><circle cx="${x}" cy="${y}" r="1.9" fill="#8a6a3a"/>`;
const mushroom = (x, y, s, c) => `<circle cx="${n(x + 0.5)}" cy="${n(y + 0.7)}" r="${n(s)}" fill="#000" opacity=".3"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(s)}" fill="${c}"${edge(0.4)}/><circle cx="${n(x - s * 0.35)}" cy="${n(y - s * 0.3)}" r="${n(s * 0.22)}" fill="#f6ecd2" opacity=".8"/><circle cx="${n(x + s * 0.3)}" cy="${n(y + s * 0.15)}" r="${n(s * 0.16)}" fill="#f6ecd2" opacity=".7"/>`;
const coin = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r=".9" fill="#e2b93b" stroke="#7a5a12" stroke-width=".25"/>`;
const rails = (x0, y0, x1, y1) => {
  const across = y0 === y1; let o = '';
  const len = across ? x1 - x0 : y1 - y0;
  for (let i = 1.5; i < len; i += 3.2) o += across ? rect(x0 + i, y0 - 3, 1.2, 6, '#5a4127') : rect(x0 - 3, y0 + i, 6, 1.2, '#5a4127');
  return o + (across ? `<path d="M${x0} ${y0 - 2}H${x1}M${x0} ${y0 + 2}H${x1}"` : `<path d="M${x0 - 2} ${y0}V${y1}M${x0 + 2} ${y0}V${y1}"`) + ' stroke="#9aa0a6" stroke-width=".8"/>';
};
const cart = (x, y) => block(x - 4, y - 3.2, 8, 6.4, '#6b5236', 0.4, 0.7) + [[-2, -1], [0.5, 0.6], [2, -1.2], [-1, 1.2]].map(([dx, dy]) => `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="1.1" fill="#4e4a44"${edge(0.3)}/>`).join('') + `<circle cx="${n(x + 0.6)}" cy="${n(y - 0.4)}" r=".5" fill="#d8b04a"/>`;
const bars = (x0, x1, y) => { let o = `<path d="M${x0} ${y}H${x1}" stroke="${INK}" stroke-width="1"/>`; for (let x = x0 + 1; x < x1; x += 2) o += `<circle cx="${n(x)}" cy="${y}" r=".55" fill="#9aa0a6"${edge(0.25)}/>`; return o; };
const door = (x, y, w, h) => block(x, y, w, h, '#8a6239', 0.3, 0.6) + (w < h ? `<path d="M${n(x + w / 2)} ${n(y + 0.6)}v${n(h - 1.2)}" stroke="${WOOD_D}" stroke-width=".4"/>` : `<path d="M${n(x + 0.6)} ${n(y + h / 2)}h${n(w - 1.2)}" stroke="${WOOD_D}" stroke-width=".4"/>`);
const statue = (x, y) => block(x - 3.5, y - 3.5, 7, 7, STONE, 0.4, 0.7) + `<circle cx="${x}" cy="${y}" r="2.4" fill="${STONE_L}"${edge(0.5)}/><path d="M${n(x - 2.4)} ${y}h4.8" stroke="${INK}" stroke-width=".5"/>`;
const rubble = (r, x, y, k = 6, sp = 5) => { let o = ''; for (let i = 0; i < k; i++) { const cx = x + between(r, -sp, sp); const cy = y + between(r, -sp, sp); const s = between(r, 1, 2.4); o += `<path d="M${n(cx - s)} ${n(cy)}l${n(s * 0.6)} ${n(-s * 0.9)}l${n(s * 1.1)} ${n(s * 0.2)}l${n(s * 0.4)} ${n(s * 0.9)}l${n(-s * 1.2)} ${n(s * 0.5)}Z" fill="${tint(r, [96, 88, 76], [138, 128, 110])}"${edge(0.4)}/>`; } return o; };
const anvil = (x, y) => `<path d="M${n(x - 4.5)} ${n(y - 1.6)}h6l2.6 -1l.4 1.4l-2 1.2v1.6h-1.4v2h-4v-2h-1.6Z" fill="#4a4a4e" stroke="${INK}" stroke-width=".5"/>`;
const furnace = (x, y, w, h) => block(x, y, w, h, '#6b4a3a', 0.6, 0.8) + rect(x + 1, y + 1, w - 2, 2.4, '#5a3c2e') + glow(x + w / 2, y + h, 9, '#ff7a1a', 0.22) + rect(x + w / 2 - 3.5, y + h - 4.5, 7, 4.5, '#ff8a2a', ' rx="1.6"') + rect(x + w / 2 - 2, y + h - 3.4, 4, 2.6, '#ffd36b', ' rx="1"');
const slag = (x, y, rr) => glow(x, y, rr + 4, '#ff6a1a', 0.2) + `<circle cx="${x}" cy="${y}" r="${n(rr + 1)}" fill="#3a2a20"${edge(0.7)}/><circle cx="${x}" cy="${y}" r="${rr}" fill="#c4461a"/><path d="M${n(x - rr * 0.5)} ${n(y - rr * 0.2)}q${n(rr * 0.4)} ${n(-rr * 0.4)} ${n(rr * 0.9)} 0" stroke="#ffb648" stroke-width=".6" fill="none"/>`;
const dais = (x, y, w, h) => shadow(x, y, w, h, 0.4) + rect(x, y, w, h, '#a99d84', ` rx=".4"${edge(0.8)}`) + rect(x + 1.4, y + 1.4, w - 2.8, h - 2.8, '#bdb196', ` rx=".3"${edge(0.3)}`);
const carpet = (x, y, w, h, c = '#6e1b1b') => rect(x, y, w, h, c, ' rx=".4"') + rect(x + 1, y + 1, w - 2, h - 2, 'none', ' stroke="#d8b04a" stroke-width=".5"');
// Where one level drops to the next: a run of steps across the whole step line.
const railing = (d) => `<path d="${d}" stroke="${INK}" stroke-width="2" fill="none"/><path d="${d}" stroke="#c9bda3" stroke-width=".9" fill="none" stroke-dasharray="1.6 .8"/>`;

// Each room tile's furnishing, and the squares its biggest pieces fill (no
// content is rolled into those). `blocked` boxes are [x0, y0, x1, y1] squares.
const ROOM_ART = {
  'small-room': { draw: () => table(50, 50, 16, 8) + stool(48, 54) + stool(68, 54) + crate(71, 42, 5) + barrel(45, 74, 2.6) + brazier(75, 75) },
  'long-gallery': {
    blocked: [[2, 3, 2, 3], [5, 3, 6, 3], [9, 3, 9, 3], [2, 8, 2, 8], [5, 8, 6, 8], [9, 8, 9, 8]],
    draw: () => carpet(14, 55, 92, 10) + [[25, 35], [60, 35], [95, 35], [25, 85], [60, 85], [95, 85]].map((p) => statue(...p)).join('') + brazier(15, 45) + brazier(105, 75),
  },
  'great-hall': {
    draw: () => carpet(15, 55, 90, 10) + carpet(55, 15, 10, 90) + [[30, 30], [50, 30], [70, 30], [90, 30], [30, 90], [50, 90], [70, 90], [90, 90]].map((p) => pillar(...p)).join('')
      + `<circle cx="60" cy="60" r="7" fill="#a99d84" stroke="${INK}" stroke-width=".8"/><path d="M60 54L62 58L66 60L62 62L60 66L58 62L54 60L58 58Z" fill="#d8b04a" stroke="${INK}" stroke-width=".4"/>` + brazier(24, 24) + brazier(96, 24) + brazier(24, 96) + brazier(96, 96),
  },
  'round-chamber': {
    draw: () => [0, 60, 120, 180, 240, 300].map((d) => pillar(n(60 + Math.cos(d * Math.PI / 180) * 30), n(60 + Math.sin(d * Math.PI / 180) * 30))).join('')
      + `<circle cx="60" cy="60" r="13" fill="none" stroke="${INK}" stroke-width=".9" opacity=".7"/><circle cx="60" cy="60" r="9" fill="#a99d84" stroke="${INK}" stroke-width=".6"/><path d="M60 52L62.4 57.6L68 60L62.4 62.4L60 68L57.6 62.4L52 60L57.6 57.6Z" fill="#7d2f2a" stroke="${INK}" stroke-width=".4"/>`,
  },
  'adjoining-rooms': {
    draw: () => door(59, 50.5, 2.2, 9) + bunk(14, 34) + crate(14, 79, 6) + table(28, 64, 12, 7) + stool(34, 61) + shelf(72, 31, 36, 3) + table(80, 52, 18, 9) + stool(78, 48) + stool(100, 48) + stool(89, 64) + barrel(104, 84, 2.6) + candle(89, 56),
  },
  'room-suite': {
    draw: () => door(64, 60.5, 2.2, 9) + door(40.5, 34, 9, 2.2) + table(20, 72, 16, 9) + stool(18, 68) + stool(38, 68) + candle(28, 76) + bunk(100, 44) + bunk(100, 82) + crate(74, 90, 5) + shelf(31, 11, 58, 3) + crate(82, 20, 5) + sack(36, 24),
  },
  'terraced-hall': {
    draw: () => shade(10, 30, 26, 70, 0.24) + shade(43, 30, 23, 70, 0.12) + steps(36, 30, 7, 70, true) + steps(66, 30, 7, 70, true) + statue(98, 60) + brazier(80, 36) + brazier(80, 94) + brazier(22, 38) + brazier(22, 90),
  },
  'balcony-hall': {
    draw: () => shade(30, 30, 60, 60, 0.36) + railing('M90 68V30H30V90H90V80') + steps(91, 68, 8, 12, false) + pillar(30, 30) + pillar(90, 30) + pillar(30, 90) + pillar(90, 90) + basin(60, 60, 5) + brazier(24, 24) + brazier(96, 96),
  },
  forge: {
    blocked: [[1, 3, 6, 4]],
    draw: () => furnace(13, 31, 23, 14) + furnace(40, 31, 23, 14) + anvil(62, 70) + block(78, 64, 20, 7, '#4a5a63', 0.6, 0.6) + rect(80, 65.4, 16, 4.2, '#2c5563', ' rx=".4"') + slag(96, 88, 5) + rubble(rng('coal'), 20, 88, 9, 5).replace(/fill="#[0-9a-f]{6}"/g, 'fill="#26221e"') + barrel(104, 36, 2.8),
  },
  'mine-works': {
    blocked: [[8, 1, 9, 3]],
    draw: () => rails(0, 60, 120, 60) + rails(60, 0, 60, 57) + cart(30, 60) + block(80, 15, 18, 18, '#0d0b09', 0.4, 1) + `<path d="M85 16v16M93 16v16M85 20h8M85 24h8M85 28h8" stroke="#7b5a37" stroke-width=".8"/>`
      + rubble(rng('ore face'), 34, 88, 14, 12) + [[24, 84], [38, 92], [46, 82], [30, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#d8b04a"/>`).join('') + [[12, 12], [12, 40], [108, 76]].map(([x, y]) => rect(x, y, 3, 3, WOOD, edge(0.4))).join('') + crate(70, 72, 5) + brazier(46, 24),
  },
  'altar-room': {
    blocked: [[9, 5, 10, 6]],
    draw: () => `<path d="M92 60H34M78 60L60 44M78 60L60 76M60 44L42 40M60 76L42 80" stroke="#5a1414" stroke-width="1.4" fill="none"/>` + rune(55, 60, 9, '#c0433a') + dais(82, 36, 26, 48) + block(92, 52, 10, 16, '#6e6556', 0.4, 0.8) + rect(93, 53, 8, 14, '#7a1f1f') + `<path d="M96 56v8M94 60h4" stroke="#d8b04a" stroke-width=".6"/>` + candle(88, 44) + candle(88, 76) + candle(104, 44) + candle(104, 76) + brazier(36, 26) + brazier(36, 94),
  },
  'prep-room': {
    draw: () => basin(32, 37) + basin(46, 37) + basin(60, 37) + table(26, 72, 26, 5) + table(58, 72, 26, 5) + shelf(94, 34, 3, 52) + [[90, 44, '#7a1f1f'], [90, 56, '#2a2a33'], [90, 68, '#7a1f1f']].map(([x, y, c]) => rect(x, y, 3.4, 7, c, ` rx=".6"${edge(0.3)}`)).join('') + candle(76, 37) + candle(30, 60),
  },
  'tomb-vault': {
    blocked: [[4, 4, 7, 7]],
    draw: () => sarcophagus(46, 44, 28, 32) + `<circle cx="60" cy="52" r="3" fill="${STONE_L}" stroke="${INK}" stroke-width=".5"/>` + sarcophagus(41.5, 11, 7, 8.5) + sarcophagus(71.5, 11, 7, 8.5) + sarcophagus(41.5, 100.5, 7, 8.5) + sarcophagus(71.5, 100.5, 7, 8.5) + sarcophagus(100.5, 31.5, 8.5, 7) + sarcophagus(100.5, 81.5, 8.5, 7)
      + candle(42, 40) + candle(78, 40) + candle(42, 80) + candle(78, 80),
  },
  ossuary: {
    blocked: [[2, 2, 2, 2], [4, 2, 4, 2], [7, 2, 7, 2], [9, 2, 9, 2], [2, 9, 2, 9], [4, 9, 4, 9], [7, 9, 7, 9], [9, 9, 9, 9]],
    draw: (r) => [[2, 2], [4, 2], [7, 2], [9, 2], [2, 9], [4, 9], [7, 9], [9, 9]].map(([x, y]) => [0, 1, 2, 3, 4, 5].map((i) => skull(x * 10 + 2.2 + (i % 3) * 2.8, y * 10 + 3 + Math.floor(i / 3) * 3.4)).join('')).join('')
      + Array.from({ length: 14 }, () => bone(between(r, 14, 106), between(r, 32, 88), r() * Math.PI)).join('') + block(57, 57, 6, 6, STONE, 0.4) + candle(60, 60),
  },
  barracks: {
    draw: () => [24, 34, 76, 86].map((x) => bunk(x, 22)).join('') + [24, 34, 44, 64, 74, 84].map((x) => bunk(x, 85)).join('') + shelf(95, 40, 3, 36) + [44, 52, 60, 68].map((y) => `<path d="M94 ${y}h-4" stroke="#9aa0a6" stroke-width=".9"/>`).join('') + table(44, 54, 24, 10) + stool(42, 59) + stool(70, 59) + candle(56, 59),
  },
  storeroom: {
    draw: () => crate(70, 23) + crate(77, 23) + crate(84, 23) + crate(70, 30) + crate(84, 30, 5) + barrel(38, 27) + barrel(45, 27) + barrel(38, 34) + [40, 48, 56, 64, 72].map((x) => sack(x, 94)).join('') + shelf(95, 40, 3, 40) + crate(80, 74) + crate(87, 80, 5) + barrel(76, 85, 2.6),
  },
  prison: {
    draw: (r) => [10, 40, 70].map((x) => bars(x, x + 20, 50) + bars(x, x + 20, 70)).join('') + [15, 45, 75].map((x) => `<ellipse cx="${x + 5}" cy="30" rx="5" ry="3" fill="#b59b55" opacity=".7"/><ellipse cx="${x + 5}" cy="90" rx="5" ry="3" fill="#b59b55" opacity=".7"/>`).join('')
      + [[14, 24], [74, 94], [48, 92]].map(([x, y]) => `<path d="M${x} ${y}l2 1.4l2 -1.4l2 1.4" stroke="#9aa0a6" stroke-width=".6" fill="none"/>`).join('') + bone(52, 26, 0.6) + skull(78, 28) + brazier(35, 60) + brazier(95, 60),
  },
  library: {
    draw: () => shelf(22, 21, 27, 3) + shelf(71, 21, 27, 3) + shelf(22, 96, 76, 3) + shelf(96, 26, 3, 68) + shelf(36, 42, 26, 3) + shelf(36, 76, 26, 3) + table(72, 52, 15, 10) + `<path d="M75 55h4v4h-4ZM79 55h4v4h-4Z" fill="#f6ecd2" stroke="${INK}" stroke-width=".3"/>` + candle(85, 54) + stool(80, 66),
  },
  laboratory: {
    blocked: [[7, 3, 10, 4]],
    draw: (r) => table(14, 32, 38, 8) + Array.from({ length: 7 }, (_, i) => `<circle cx="${17 + i * 5}" cy="${n(35 + (i % 2) * 2)}" r="1.2" fill="${['#4fbf6a', '#c0433a', '#4a8ad4', '#d8b04a'][i % 4]}"${edge(0.3)}/>`).join('')
      + vat(80, 40, 6, '#4fbf6a') + vat(97, 40, 5, '#b06cf0') + rune(60, 72, 13) + shelf(104, 44, 3, 44) + table(16, 80, 16, 8) + candle(24, 84) + [[20, 46], [22, 52]].map(([x, y]) => coin(x, y)).join(''),
  },
  cistern: {
    blocked: [[3, 3, 8, 8]],
    draw: () => waterPool(31, 31, 58, 58) + [[26, 26], [94, 26], [26, 94], [94, 94]].map((p) => pillar(...p)).join('') + block(56, 8, 8, 6, '#5a5045', 0.4) + rect(58, 9, 4, 4, '#2c5563') + `<path d="M60 14v17" stroke="#2c5563" stroke-width="1.4"/>`,
  },
  'throne-room': {
    blocked: [[10, 5, 10, 6]],
    draw: () => carpet(30, 54, 62, 12) + [42, 60, 78].map((x) => pillar(x, 30) + pillar(x, 90)).join('') + dais(90, 36, 18, 48) + throne(98, 60) + brazier(100, 28) + brazier(100, 92) + rect(36, 11, 4, 8, '#7a1f1f') + rect(80, 11, 4, 8, '#7a1f1f') + rect(36, 101, 4, 8, '#7a1f1f') + rect(80, 101, 4, 8, '#7a1f1f'),
  },
  kitchen: {
    blocked: [[4, 2, 7, 2]],
    draw: () => hearth(42, 21, 36, 10) + pot(60, 28) + table(30, 40, 50, 7) + table(30, 78, 50, 7) + [35, 45, 55, 65, 75].map((x) => stool(x, 37) + stool(x, 88)).join('') + barrel(92, 27) + barrel(92, 34) + sack(26, 26) + block(88, 86, 8, 8, '#6b5236', 0.4),
  },
  'fungus-farm': {
    draw: (r) => {
      const bed = (x, y, w, h) => block(x, y, w, h, '#3b2d1e', 0.6, 0.6) + Array.from({ length: Math.round(w * h / 32) }, () => mushroom(x + between(r, 2.5, w - 2.5), y + between(r, 2.5, h - 2.5), between(r, 1.2, 2.6), ['#c07a3a', '#d9c7a0', '#8e5ab0', '#5fb7a6'][Math.floor(r() * 4)])).join('');
      return bed(16, 26, 36, 16) + bed(68, 26, 36, 16) + bed(16, 78, 28, 16) + bed(76, 78, 28, 16) + glow(34, 34, 12, '#5fb7a6', 0.1) + glow(86, 86, 12, '#8e5ab0', 0.1) + basin(60, 34, 3);
    },
  },
  lair: {
    draw: (r) => `<circle cx="62" cy="60" r="16" fill="#6b5236" opacity=".85"/><circle cx="62" cy="60" r="11" fill="#7d6444"/>` + Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * Math.PI * 2; return bone(62 + Math.cos(t) * 16, 60 + Math.sin(t) * 16, t + Math.PI / 2, 4); }).join('')
      + Array.from({ length: 16 }, () => coin(between(r, 72, 84), between(r, 70, 80))).join('') + skull(40, 42) + skull(84, 38) + Array.from({ length: 8 }, () => bone(between(r, 30, 92), between(r, 30, 92), r() * Math.PI)).join(''),
  },
};
const blockedSet = (a) => { const s = new Set(); for (const [x0, y0, x1, y1] of (ROOM_ART[a.key] && ROOM_ART[a.key].blocked) || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.add(key(x, y)); return s; };

// Up to three hidden rooms, each two squares of rock beside the floor with a
// secret door into it. Shared by both drawn sets, so a tile's hidden rooms
// (and so its content squares) are the same in stone and in cavern.
function hiddenOf(a, f, low) {
  const inside = (x, y) => x >= 0 && y >= 0 && x < 12 && y < 12;
  const open = (x, y) => f.has(key(x, y)) || low.has(key(x, y)) || !inside(x, y);
  const hidden = [];
  const tries = []; for (let y = 1; y < 11; y++) for (let x = 1; x < 11; x++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = [[x + dx, y + dy], [x + dx * 2, y + dy * 2]];
    if (f.has(key(x, y)) && c.every(([p, q]) => p > 0 && q > 0 && p < 11 && q < 11 && !open(p, q) && !low.has(key(p + 1, q)) && !low.has(key(p - 1, q)))) tries.push({ x, y, dx, dy, c });
  }
  tries.sort((p, q) => rng(`${a.key}${p.x}${p.y}${p.dx}${p.dy}`)() - rng(`${a.key}${q.x}${q.y}${q.dx}${q.dy}`)());
  for (const t of tries) if (hidden.length < 3 && t.c.every(([p, q]) => hidden.every((h) => h.c.every(([u, w]) => Math.abs(u - p) + Math.abs(w - q) > 1)))) hidden.push(t);
  return hidden;
}
function tile(a, gm) {
  STYLE = 'stone';
  const r = rng(`tile ${a.key}`); const f = floorOf(a); const isFloor = (x, y) => f.has(key(x, y));
  const inside = (x, y) => x >= 0 && y >= 0 && x < 12 && y < 12;
  // The lower way a hall crosses over: walled at both ends, steps down to it.
  const low = new Set(); if (a.key === 'straight-hall-overlap') for (const y of [2, 3, 4, 7, 8, 9]) for (const x of [5, 6]) low.add(key(x, y));
  const open = (x, y) => isFloor(x, y) || low.has(key(x, y)) || !inside(x, y);
  let o = rect(0, 0, 120, 120, '#26221e');
  for (let i = 0; i < 70; i++) o += `<path d="M${n(r() * 120)} ${n(r() * 120)}l${n(between(r, 1, 4))} ${n(between(r, -2, 2))}" stroke="#38322c" stroke-width=".8"/>`;
  // Hidden rooms are cut before the walls, GM copy only.
  const hidden = gm && !a.entrance ? hiddenOf(a, f, low) : [];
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
  o += dressOf(a);
  let grid = ''; for (let i = 1; i < 12; i++) grid += `M${i * 10} 0v120M0 ${i * 10}h120`;
  o += `<path d="${grid}" stroke="#fff" stroke-opacity=".13" stroke-width=".35" fill="none"/>`;
  if (gm && !a.entrance) o += markers(a, f, hidden);
  if (gm) { SPOTS[a.key] = contentSpots(a, f, hidden); SPOTS_OPEN[a.key] = contentSpots(a, f, []); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="0 0 120 120">${o}</svg>\n`;
}
// What sits on a tile: the FlexCrawl layouts' own dressing, or a room's.
const dressOf = (a) => (DRESS[a.key] ? DRESS[a.key]() : '') + (ROOM_ART[a.key] ? ROOM_ART[a.key].draw(rng(`room ${a.key}`)) : '');

// The cavern set: the same floor as the stone tile, drawn as natural rock.
// Each square of floor is a rough disc (a full square inside the room, so
// nothing shows through), drawn three times: a dark shadow, a lighter rock
// lip, then the floor. Hidden grottos and secret doors match the stone tile.
function caveTile(a, gm) {
  STYLE = 'cave';
  const r = rng(`cave ${a.key}`); const f = floorOf(a);
  const low = new Set(); if (a.key === 'straight-hall-overlap') for (const y of [2, 3, 4, 7, 8, 9]) for (const x of [5, 6]) low.add(key(x, y));
  const hidden = gm && !a.entrance ? hiddenOf(a, f, low) : [];
  const hid = new Set(hidden.flatMap((h) => h.c.map((c) => key(...c))));
  const all = new Set([...f, ...low]);
  let o = rect(0, 0, 120, 120, '#211c17');
  for (let i = 0; i < 120; i++) o += `<circle cx="${n(r() * 120)}" cy="${n(r() * 120)}" r="${n(between(r, 1.5, 5.5))}" fill="${tint(r, [36, 31, 26], [60, 52, 43])}" opacity=".75"/>`;
  for (let i = 0; i < 40; i++) { const x = r() * 120; const y = r() * 120; o += `<path d="M${n(x)} ${n(y)}l${n(between(r, -4, 4))} ${n(between(r, 1, 4))}l${n(between(r, -3, 3))} ${n(between(r, 1, 3))}" stroke="#14110e" stroke-width=".6" fill="none"/>`; }
  // Each square's wobble, the same in every layer.
  const wob = new Map();
  // Each edge square is a main lump plus two smaller ones, so the wall line
  // wanders instead of repeating.
  for (const s of [...all, ...hid].sort()) {
    const w = rng(`wob ${a.key} ${s}`);
    wob.set(s, [{ dx: between(w, -1.4, 1.4), dy: between(w, -1.4, 1.4), rr: between(w, 6.4, 7.6) }, ...[0, 1].map(() => ({ dx: between(w, -4.2, 4.2), dy: between(w, -4.2, 4.2), rr: between(w, 3, 5.2) }))]);
  }
  const layer = (set, grow, fill) => [...set].sort().map((s) => {
    const [x, y] = s.split(',').map(Number); const w = wob.get(s);
    const full = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].every(([p, q]) => set.has(key(x + p, y + q)));
    let out = full ? rect(x * 10 - grow, y * 10 - grow, 10 + grow * 2, 10 + grow * 2, fill) : w.map((b) => `<circle cx="${n(x * 10 + 5 + b.dx)}" cy="${n(y * 10 + 5 + b.dy)}" r="${n(b.rr + grow)}" fill="${fill}"/>`).join('');
    // A passage runs straight off the side of the tile.
    if (x === 0 || x === 11) out += rect(x === 0 ? -1 : 110, y * 10 - grow, 11, 10 + grow * 2, fill);
    if (y === 0 || y === 11) out += rect(x * 10 - grow, y === 0 ? -1 : 110, 10 + grow * 2, 11, fill);
    return out;
  }).join('');
  if (hid.size) o += layer(hid, 2.4, '#0f0c0a') + layer(hid, 1, '#5d5143') + layer(hid, 0, '#4a4036');
  o += layer(all, 2.8, '#0d0a08') + layer(all, 1.3, '#6e6252') + layer(all, 0, '#62543f');
  // The floor: pebbles, cracks and damp patches, and a few stalagmites near the walls.
  for (const s of [...f].sort()) {
    const [x, y] = s.split(',').map(Number); const X = x * 10; const Y = y * 10;
    for (let i = 0; i < 3; i++) o += `<ellipse cx="${n(X + between(r, 1.5, 8.5))}" cy="${n(Y + between(r, 1.5, 8.5))}" rx="${n(between(r, 0.5, 1.3))}" ry="${n(between(r, 0.4, 0.9))}" fill="${tint(r, [80, 70, 58], [120, 108, 92])}"/>`;
    if (r() < 0.22) o += `<path d="M${n(X + between(r, 1, 4))} ${n(Y + between(r, 1, 9))}l${n(between(r, 2, 4))} ${n(between(r, -2, 2))}l${n(between(r, 1, 3))} ${n(between(r, -2, 2))}" stroke="#463b2f" stroke-width=".5" fill="none"/>`;
    if (r() < 0.12) o += `<ellipse cx="${n(X + 5)}" cy="${n(Y + 5)}" rx="${n(between(r, 2, 4))}" ry="${n(between(r, 1.4, 2.6))}" fill="#3b4a4c" opacity=".45"/>`;
    const nearWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([p, q]) => !all.has(key(x + p, y + q)) && x + p >= 0 && x + p < 12 && y + q >= 0 && y + q < 12);
    if (nearWall && r() < 0.3 && !ROOM_ART[a.key]) {
      const cx = X + 5 + nearWall[0] * 3.2; const cy = Y + 5 + nearWall[1] * 3.2; const s2 = between(r, 1, 1.8);
      o += `<circle cx="${n(cx + 0.5)}" cy="${n(cy + 0.7)}" r="${n(s2 + 0.3)}" fill="#000" opacity=".4"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(s2)}" fill="#8a7b66" stroke="${INK}" stroke-width=".4"/><circle cx="${n(cx - s2 * 0.3)}" cy="${n(cy - s2 * 0.3)}" r="${n(s2 * 0.35)}" fill="#c3b293"/>`;
    }
  }
  if (low.size) { o += [...low].map((s) => { const [x, y] = s.split(',').map(Number); return rect(x * 10, y * 10, 10, 10, '#000', ' opacity=".3"'); }).join(''); o += steps(50, 30, 20, 20, false); o += `<g transform="rotate(180 60 80)">${steps(50, 70, 20, 20, false)}</g>`; o += `<path d="M50 50h20M50 70h20" stroke="${INK}" stroke-width="1.6"/>`; }
  if (a.entrance) o += glow(60, 40, 16, '#f3e2a8', 0.16);
  o += dressOf(a);
  let grid = ''; for (let i = 1; i < 12; i++) grid += `M${i * 10} 0v120M0 ${i * 10}h120`;
  o += `<path d="${grid}" stroke="#fff" stroke-opacity=".11" stroke-width=".35" fill="none"/>`;
  if (gm && !a.entrance) o += markers(a, f, hidden);
  STYLE = 'stone';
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
  const blocked = blockedSet(a);
  const free = [...f].filter((s) => !blocked.has(s)).map((s) => s.split(',').map(Number)).filter(([x, y]) => plainFloor(a, x, y))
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

const SPOTS = {}; const SPOTS_OPEN = {};
let count = 0; let bytes = 0;
function put(dir, name, body) { mkdirSync(new URL(`${dir}/`, ROOT), { recursive: true }); writeFileSync(new URL(`${dir}/${name}.svg`, ROOT), body); count++; bytes += body.length; }
for (const [k, draw] of Object.entries(TERRAIN)) for (let v = 0; v < 11; v++) put('hexcrawl-icons', `${k}_${v + 1}`, `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128">${['hills', 'mountains', 'desert'].includes(k) ? `<g transform="translate(64 64) scale(1.16) translate(-64 -72)">${draw(rng(`${k} ${v}`), v)}</g>` : draw(rng(`${k} ${v}`), v)}</svg>\n`);
for (const a of ALL_DUNGEON_CRAWL_ARCHETYPES) {
  put('dungeoncrawl-tiles/dungeon', a.key, tile(a, false)); put('dungeoncrawl-tiles/dungeon-full', a.key, tile(a, true));
  put('dungeoncrawl-tiles/cavern', a.key, caveTile(a, false)); put('dungeoncrawl-tiles/cavern-full', a.key, caveTile(a, true));
}
writeFileSync(new URL('../src/data/dungeonContentSpots.js', import.meta.url), `// dungeonContentSpots.js — written by scripts/fantasy-art.mjs; do not edit.
// For each dungeon tile, where each kind of content can go: a list of
// [column, row] squares on the tile's 12x12 grid (before it is turned),
// the first for a roll of 1, the second for 2, and so on up to 6.
// DUNGEON_CONTENT_SPOTS is for a tile with its secret doors and hidden rooms
// (secrets and rewards go in the hidden rooms first); DUNGEON_CONTENT_SPOTS_OPEN
// is for the same tile with them turned off. Both the stone and the cavern
// drawings have the same floor and hidden rooms, so these fit both.
export const DUNGEON_CONTENT_SPOTS = ${JSON.stringify(SPOTS)};
export const DUNGEON_CONTENT_SPOTS_OPEN = ${JSON.stringify(SPOTS_OPEN)};
`);
console.log(`${count} drawings, ${Math.round(bytes / 1024)} KB, content spots for ${Object.keys(SPOTS).length} tiles`);
