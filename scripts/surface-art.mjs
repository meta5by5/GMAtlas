// surface-art.mjs — draws the map terrain GMAtlas makes itself: planet
// surfaces for sci-fi hex maps (assets/surface), and the ink water and ice
// the fantasy set had no drawing for (assets/hexcrawl-icons). All original,
// the same every run. Dev-only: node scripts/surface-art.mjs

import { mkdirSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../assets/', import.meta.url);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n = (v) => (Math.round(v * 10) / 10);

// Points spread over the hex, none too near another or the edge.
function spots(r, count, gap, reach = 50) {
  const out = [];
  for (let i = 0; i < 4000 && out.length < count; i++) {
    const x = 64 + (r() - 0.5) * 2 * reach; const y = 64 + (r() - 0.5) * 2 * reach;
    if (Math.hypot(x - 64, y - 64) < reach && out.every((p) => Math.hypot(p.x - x, p.y - y) > gap)) out.push({ x, y });
  }
  return out.sort((a, b) => a.y - b.y);
}
// A soft, uneven blob.
function blob(r, x, y, w, h = w, wob = 0.22, steps = 9) {
  const pts = Array.from({ length: steps }, (_, i) => { const a = (i / steps) * Math.PI * 2; const k = 1 + (r() - 0.5) * 2 * wob; return [x + Math.cos(a) * w * k, y + Math.sin(a) * h * k]; });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = mid(pts[steps - 1], pts[0]);
  return `M${n(s[0])} ${n(s[1])}${pts.map((p, i) => { const m = mid(p, pts[(i + 1) % steps]); return `Q${n(p[0])} ${n(p[1])} ${n(m[0])} ${n(m[1])}`; }).join('')}Z`;
}
const fill = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const line = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const wave = (x, y, w, h) => `M${n(x)} ${n(y)}q${n(w / 4)} ${n(-h)} ${n(w / 2)} 0t${n(w / 2)} 0`;

// Seen from orbit, lit from the upper left.
const SURFACES = {
  plains: (r) => spots(r, 7, 24).map((p) => fill(blob(r, p.x, p.y, 13 + r() * 8, 7 + r() * 4), r() < 0.5 ? '#b3b65c' : '#6e7330', 0.75)).join('')
    + spots(r, 16, 14).map((p) => line(`M${n(p.x - 4)} ${n(p.y)}q4 -3 8 0`, '#dcdc92', 2, 0.8)).join(''),
  forest: (r) => spots(r, 22, 15, 54).map((p) => { const s = 9 + r() * 4; return fill(blob(r, p.x + 2, p.y + 3, s), '#14301a') + fill(blob(r, p.x, p.y, s), '#3f7a48') + fill(blob(r, p.x - 2, p.y - 3, s * 0.5), '#6fae6a'); }).join(''),
  hills: (r) => spots(r, 8, 25, 46).map((p) => { const s = 13 + r() * 6; return fill(`M${n(p.x - s)} ${n(p.y + 6)}Q${n(p.x)} ${n(p.y - s * 1.3)} ${n(p.x + s)} ${n(p.y + 6)}Z`, '#a8955c') + fill(`M${n(p.x)} ${n(p.y - s * 0.35)}Q${n(p.x + s * 0.5)} ${n(p.y - s * 0.3)} ${n(p.x + s)} ${n(p.y + 6)}L${n(p.x + s * 0.1)} ${n(p.y + 6)}Z`, '#4c4124'); }).join(''),
  mountains: (r) => spots(r, 7, 27, 44).map((p) => { const s = 15 + r() * 7; return fill(`M${n(p.x - s)} ${n(p.y + s * 0.7)}L${n(p.x)} ${n(p.y - s)}L${n(p.x + s)} ${n(p.y + s * 0.7)}Z`, '#9a9ca6') + fill(`M${n(p.x)} ${n(p.y - s)}L${n(p.x + s)} ${n(p.y + s * 0.7)}L${n(p.x + s * 0.1)} ${n(p.y + s * 0.7)}L${n(p.x - s * 0.15)} ${n(p.y)}Z`, '#34363f') + fill(`M${n(p.x)} ${n(p.y - s)}l${n(s * 0.3)} ${n(s * 0.5)}l${n(-s * 0.25)} ${n(-s * 0.1)}l${n(-s * 0.3)} ${n(s * 0.15)}Z`, '#f2f5fa'); }).join(''),
  desert: (r) => Array.from({ length: 6 }, (_, i) => { const y = 24 + i * 16; const b = 4 + r() * 5; const x = 12 + r() * 10; const d = `M${n(x)} ${y}q26 ${n(-b * 2)} 52 0t52 0`; return line(d.replace(`${y}q`, `${y + 4}q`), '#7c5c14', 6, 0.55) + line(d, '#e9c873', 4); }).join(''),
  swamp: (r) => spots(r, 9, 22, 48).map((p) => { const s = 9 + r() * 6; return fill(blob(r, p.x, p.y, s, s * 0.6), '#1d3330') + fill(blob(r, p.x - 1, p.y - 1, s * 0.6, s * 0.3), '#4f8078'); }).join('')
    + spots(r, 14, 13).map((p) => line(`M${n(p.x)} ${n(p.y)}v-7M${n(p.x)} ${n(p.y)}l-4 -6M${n(p.x)} ${n(p.y)}l4 -6`, '#9db86a', 2)).join(''),
  water: (r) => spots(r, 12, 20, 50).map((p) => line(wave(p.x - 10, p.y, 22, 6), '#bfe3f2', 3, 0.85)).join('') + spots(r, 2, 50, 30).map((p) => fill(blob(r, p.x, p.y, 14, 10), '#c9b26a') + fill(blob(r, p.x, p.y - 1, 9, 6), '#5e8a4a')).join(''),
  ice: (r) => spots(r, 8, 26, 46).map((p) => { const s = 12 + r() * 6; return fill(blob(r, p.x + 2, p.y + 3, s, s * 0.8, 0.12, 6), '#49788c') + fill(blob(r, p.x, p.y, s, s * 0.8, 0.12, 6), '#eaf6fb') + line(`M${n(p.x - s * 0.5)} ${n(p.y)}l${n(s * 0.5)} ${n(-s * 0.2)}l${n(s * 0.4)} ${n(s * 0.35)}`, '#8fb9c9', 2); }).join(''),
  volcanic: (r) => spots(r, 4, 38, 38).map((p) => { const s = 16 + r() * 5; return fill(blob(r, p.x, p.y, s), '#2b1512') + fill(blob(r, p.x, p.y, s * 0.6), '#ff7a2f') + fill(blob(r, p.x, p.y, s * 0.32), '#ffe08a'); }).join('')
    + Array.from({ length: 3 }, () => { const a = r() * 6.28; return line(`M64 64l${n(Math.cos(a) * 22)} ${n(Math.sin(a) * 22)}l${n(Math.cos(a + 0.6) * 24)} ${n(Math.sin(a + 0.6) * 24)}`, '#ff9a4d', 3, 0.9); }).join(''),
  ocean: (r) => spots(r, 15, 19, 54).map((p) => line(wave(p.x - 11, p.y, 24, 5), r() < 0.4 ? '#79b6d6' : '#3f7ea3', 3, 0.9)).join(''),
};
const INK = '#141210';
const INKS = {
  water: (r) => spots(r, 9, 26, 46).map((p) => line(wave(p.x - 14, p.y, 28, 9), INK, 3.4)).join(''),
  ice: (r) => spots(r, 5, 34, 40).map((p) => { const s = 13 + r() * 5; return `<path d="M${n(p.x - s)} ${n(p.y + s * 0.6)}L${n(p.x - s * 0.3)} ${n(p.y - s)}L${n(p.x + s * 0.2)} ${n(p.y - s * 0.4)}L${n(p.x + s * 0.5)} ${n(p.y - s * 0.8)}L${n(p.x + s)} ${n(p.y + s * 0.6)}Z" fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + line(`M${n(p.x - s * 0.3)} ${n(p.y - s)}l${n(s * 0.15)} ${n(s * 0.9)}M${n(p.x + s * 0.5)} ${n(p.y - s * 0.8)}l${n(-s * 0.1)} ${n(s * 0.8)}`, INK, 2); }).join(''),
};
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128">${body}</svg>\n`;
let count = 0;
function write(dir, sets, sep) {
  mkdirSync(new URL(`${dir}/`, ROOT), { recursive: true });
  for (const [key, draw] of Object.entries(sets)) for (let v = 1; v <= 3; v++) {
    const seed = [...`${dir}${key}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, v * 977);
    writeFileSync(new URL(`${dir}/${key}${sep}${v}.svg`, ROOT), svg(draw(rng(seed)))); count++;
  }
}
write('surface', SURFACES, '-'); write('hexcrawl-icons', INKS, '_');
console.log(`${count} drawings`);
