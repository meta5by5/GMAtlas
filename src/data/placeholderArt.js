// placeholderArt.js — the head-and-shoulders silhouettes for the Gallery's
// placeholder pictures (data/placeholders.js). Drawn on the same 48px grid
// and in the same three marks as data/mapArt.js (lines take the text
// color, `f` a pale fill, `k` a solid one), so they follow the theme.
// `look` lists a people's features; `gender` is 'm' or 'f' (or '' for a
// figure with neither).

const f = (d) => `<path class="f" d="${d}"/>`;
const k = (d) => `<path class="k" d="${d}"/>`;
const l = (d) => `<path d="${d}"/>`;
const dot = (x, y, r) => `<circle class="k" cx="${x}" cy="${y}" r="${r}"/>`;

// Drawn in order: what sits behind the head first.
const BEHIND = {
  wings: f('M9 34C2 27 1 17 3 8c3 7 8 11 12 13z') + f('M39 34c7-7 8-17 6-26-3 7-8 11-12 13z'),
  mane: '<circle class="f" cx="24" cy="17" r="13.5"/>',
};
const EARS = {
  pointedEars: f('M16 15l-6-6 5 11z') + f('M32 15l6-6-5 11z'),
  longEars: f('M16 16L4 11l11 9z') + f('M32 16l12-5-11 9z'),
  catEars: f('M17.5 11L16 2l7 6z') + f('M30.5 11L32 2l-7 6z'),
  roundEars: '<circle class="f" cx="16" cy="9" r="4"/><circle class="f" cx="32" cy="9" r="4"/>',
};
const FRONT = {
  horns: k('M19 10c-5-2-6-6-4-9 1 3 3 5 6 6z') + k('M29 10c5-2 6-6 4-9-1 3-3 5-6 6z'),
  crest: l('M24 8V2M20 9l-2-5M28 9l2-5'),
  heavyBrow: l('M18 14.5h12'),
  beard: k('M16.5 19c0 7 3.5 11 7.5 11s7.5-4 7.5-11c-2 2.5-4.5 3.5-7.5 3.5s-5.5-1-7.5-3.5z'),
  muzzle: f('M19.5 19c0 4.5 2 7.5 4.5 7.5s4.5-3 4.5-7.5z') + dot(24, 20.5, 1.3),
  beak: k('M21.5 18l2.5 8 2.5-8z'),
  tusks: l('M21 23.5v-3M27 23.5v-3'),
  visor: k('M16 14.5h16v4H16z'),
  glowEyes: dot(21, 16.5, 1.3) + dot(27, 16.5, 1.3),
};

/** A silhouette's SVG body for a people's `look` and `gender`. */
export function peopleArt(look = [], gender = 'm') {
  const has = (x) => look.includes(x);
  if (has('robot')) {
    return f('M7 46c0-11 7-15 17-15s17 4 17 15z') + f('M15 7h18v19H15z') + k('M17.5 13h13v4h-13z')
      + l('M24 7V2M20 26v5M28 26v5M19 22h10') + dot(24, 2, 1.6);
  }
  const hair = !has('bald');
  const woman = gender === 'f';
  const r = has('bigHead') ? 10 : 8.5;
  const head = has('tallHead')
    ? `<ellipse class="f" cx="24" cy="16" rx="8" ry="11"/>`
    : `<circle class="f" cx="24" cy="${has('bigHead') ? 16 : 17}" r="${r}"/>`;
  const shoulders = has('broad') ? f('M2 46c0-12 9-17 22-17s22 5 22 17z')
    : (has('slight') || woman) ? f('M9 46c0-10 6-15 15-15s15 5 15 15z')
      : f('M6 46c0-11 8-16 18-16s18 5 18 16z');
  const longHair = hair && woman ? f('M13.5 31V17c0-8 4.5-12.5 10.5-12.5S34.5 9 34.5 17v14z') : '';
  const top = !hair ? '' : woman
    ? k('M15.6 14c1-5 4.4-7.8 8.4-7.8s7.4 2.8 8.4 7.8c-3-2.2-5.2-3.2-8.4-3.2s-5.4 1-8.4 3.2z')
    : k('M15.6 15c0-6 3.8-9.6 8.4-9.6s8.4 3.6 8.4 9.6c-2.2-3-5-4.2-8.4-4.2s-6.2 1.2-8.4 4.2z');
  const pick = (set) => look.filter((x) => set[x] && !(x === 'beard' && woman)).map((x) => set[x]).join('');
  const body = pick(BEHIND) + longHair + shoulders + pick(EARS) + head + top + pick(FRONT);
  // A shorter people stands lower and smaller in the frame.
  return has('short') ? `<g transform="translate(4.8 9.6) scale(0.8)">${body}</g>` : body;
}
