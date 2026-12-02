"""Renders the star chart's art (assets/starchart/*.webp): planets, moons,
suns and space terrain, each on a transparent background, lit to stand out
on black. Original, procedural; the planet classes and star types are the
ones Starforged names. Dev-only, needs numpy and Pillow:

    python scripts/starchart-art.py            # everything
    python scripts/starchart-art.py ocean ice  # only names starting with these

Rendered at 1024px and reduced to 512px. src/data/starchartArt.js lists them.
"""
import os
import sys
import zlib
import numpy as np
from PIL import Image

N = 1024
OUT = 512
DEST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'starchart')
F = np.float32
_ax = (np.arange(N, dtype=F) + 0.5) / N * 2 - 1
X, Y = np.meshgrid(_ax, _ax)
RR = np.sqrt(X * X + Y * Y)
ANG = np.arctan2(Y, X)
LIGHT = np.array([-0.56, -0.5, 0.66], F)
LIGHT /= np.linalg.norm(LIGHT)


# --- helpers ---------------------------------------------------------------
def seed_of(name):
    return zlib.crc32(name.encode()) & 0x7fffffff


def hexc(s):
    return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], F) / 255


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    return a + (b - a) * (t[..., None] if np.ndim(t) else t)


def ramp(v, stops):
    """Colour ramp: stops are (position, '#hex')."""
    ps = [p for p, _ in stops]
    cs = np.array([hexc(c) for _, c in stops])
    return np.stack([np.interp(v, ps, cs[:, k]) for k in range(3)], -1).astype(F)


def _hash(ix, iy, iz, seed):
    h = (ix.astype(np.uint32) * np.uint32(374761393) + iy.astype(np.uint32) * np.uint32(668265263)
         + iz.astype(np.uint32) * np.uint32(2147483647) + np.uint32(seed & 0xffffffff) * np.uint32(1274126177))
    h = (h ^ (h >> np.uint32(13))) * np.uint32(1103515245)
    h = (h ^ (h >> np.uint32(16))) * np.uint32(2246822519)
    return (h ^ (h >> np.uint32(13))).astype(F) / F(4294967295)


def noise(x, y, z, seed):
    fx, fy, fz = np.floor(x), np.floor(y), np.floor(z)
    ix, iy, iz = fx.astype(np.int32), fy.astype(np.int32), fz.astype(np.int32)
    u, v, w = x - fx, y - fy, z - fz
    u = u * u * u * (u * (u * 6 - 15) + 10)
    v = v * v * v * (v * (v * 6 - 15) + 10)
    w = w * w * w * (w * (w * 6 - 15) + 10)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                out = out + _hash(ix + dx, iy + dy, iz + dz, seed) * (u if dx else 1 - u) * (v if dy else 1 - v) * (w if dz else 1 - w)
    return out


def fbm(p, freq, seed, octs=6, gain=0.52, ridged=False):
    x, y, z = p
    s, amp, tot = 0, 1.0, 0
    for o in range(octs):
        # Rotate between octaves so the lattice never shows.
        n = noise(x * freq + 11.3 * o, y * freq - 7.1 * o, z * freq + 3.7 * o, seed + o * 101)
        if ridged:
            n = 1 - np.abs(n * 2 - 1)
            n = n * n
        s = s + n * amp
        tot += amp
        amp *= gain
        freq *= 2.03
        x, y, z = 0.8 * x + 0.6 * z, 0.96 * y - 0.28 * x, 0.8 * z - 0.6 * x
    return s / tot


def norm01(v, lo=2, hi=98):
    a, b = np.percentile(v, [lo, hi])
    if b - a < 1e-6:  # a small disc in a flat frame: use its own range
        a, b = float(v.min()), float(v.max()) + 1e-6
    return np.clip((v - a) / (b - a), 0, 1)


def flat(seed):
    return (X + (seed % 97) * 1.7, Y - (seed % 53) * 2.3, np.full_like(X, (seed % 31) * 1.1))


def over(dst, src):
    """Premultiplied 'over' (rgb, a)."""
    (dr, da), (sr, sa) = dst, src
    return sr + dr * (1 - sa[..., None]), sa + da * (1 - sa)


def light_layer(rgb):
    """Emitted light to premultiplied colour: alpha is its brightness."""
    return np.clip(rgb, 0, 1), np.clip(rgb.max(-1), 0, 1)


def edge_fade(rgb, a):
    """Nothing reaches the frame's edge."""
    f = 1 - smooth(0.86, 0.995, RR)
    return rgb * f[..., None], a * f


def save(name, layer):
    rgb, a = layer
    rgb, a = np.clip(rgb, 0, 1), np.clip(a, 0, 1)
    k = N // OUT
    sm = lambda v: v.reshape(OUT, k, OUT, k, -1).mean((1, 3))
    rgb, a = sm(rgb), sm(a[..., None])
    straight = np.where(a > 1e-4, rgb / np.maximum(a, 1e-4), 0)
    img = np.concatenate([np.clip(straight, 0, 1), a], -1)
    Image.fromarray((img * 255 + 0.5).astype(np.uint8), 'RGBA').save(
        os.path.join(DEST, name + '.webp'), quality=90, alpha_quality=95, method=6)
    print(name, flush=True)


# --- planets ---------------------------------------------------------------
PR = 0.80


def sphere(R=PR, tilt=0.25, spin=0.6):
    r2 = (X * X + Y * Y) / (R * R)
    z = np.sqrt(np.clip(1 - r2, 0, 1))
    x, y = X / R, Y / R
    ct, st = np.cos(tilt), np.sin(tilt)
    xa, ya = x * ct - y * st, x * st + y * ct
    cs, ss = np.cos(spin), np.sin(spin)
    p = (xa * cs + z * ss, ya, z * cs - xa * ss)
    cov = np.clip((R - RR) * N / 2 + 0.5, 0, 1)
    return (x, y, z), p, cov


def craters(p, count, seed, rmin=0.04, rmax=0.26):
    rng = np.random.default_rng(seed)
    h = np.zeros_like(X)
    P = np.stack(p, -1)
    for _ in range(count):
        c = rng.normal(size=3)
        c /= np.linalg.norm(c)
        rad = rmin + (rmax - rmin) * rng.random() ** 3.2
        d = np.sqrt(np.clip(2 - 2 * (P @ c.astype(F)), 0, 4)) / rad
        bowl = np.where(d < 1, (d * d - 1) * 0.9, 0)
        rim = np.exp(-((d - 1.02) / 0.16) ** 2) * 0.55
        peak = np.exp(-(d / 0.16) ** 2) * (0.35 if rad > 0.13 else 0)
        h += (bowl + rim + peak) * rad * 1.5
    return h


def planet(color, height, bump=0.5, atm=None, atm_w=0.06, atm_s=1.0, spec=None, emit=None,
           clouds=None, cloud_col='#ffffff', R=PR, ambient=0.05, wrap=0.12, geo=None):
    (x, y, z), _, cov = geo
    h = np.where(RR < R * 1.01, height, 0)
    gy, gx = np.gradient(h)
    k = bump * N / 12
    nx, ny, nz = x - gx * k, y - gy * k, z + 1e-3
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx, ny, nz = nx / ln, ny / ln, nz / ln
    raw = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
    base = x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]
    day = smooth(-wrap, 0.35, base)
    diff = np.clip(raw, 0, 1) ** 0.85 * day
    col = color * (ambient + diff * 1.28)[..., None]
    if spec is not None:
        hv = LIGHT + np.array([0, 0, 1], F)
        hv /= np.linalg.norm(hv)
        sp = np.clip(x * hv[0] + y * hv[1] + z * hv[2], 0, 1)
        col += (spec * (sp ** 60 * 0.85 + sp ** 12 * 0.16) * day)[..., None] * hexc('#fff6e0')
    if clouds is not None:
        sh = np.roll(clouds, (int(N * 0.008), int(N * 0.009)), (0, 1))
        col *= (1 - sh * 0.35)[..., None]
        gcy, gcx = np.gradient(np.where(RR < R, clouds, 0))
        crel = np.clip(1 + (gcx * LIGHT[0] + gcy * LIGHT[1]) * 14, 0.6, 1.3)
        cl = hexc(cloud_col) * ((ambient + np.clip(base, 0, 1) ** 0.75 * day * 1.2) * crel)[..., None]
        col = mix(col, cl, clouds)
    if emit is not None:
        col = col + emit * (0.72 + 0.28 * (1 - day))[..., None]
    if atm is not None:
        ac = hexc(atm)
        fres = (1 - z) ** 2.6
        col += ac * (fres * (0.1 + 0.95 * day) * 0.85 * atm_s)[..., None]
    col = np.clip(col, 0, 1.0)
    out = (col * cov[..., None], cov)
    if atm is not None:
        ux, uy = X / np.maximum(RR, 1e-4), Y / np.maximum(RR, 1e-4)
        side = smooth(-0.75, 0.75, ux * LIGHT[0] + uy * LIGHT[1])
        g = np.exp(-np.clip(RR - R, 0, None) / atm_w) * (0.12 + 0.88 * side) * atm_s * 0.8
        g *= 1 - smooth(0.92, 1.0, RR)
        halo = light_layer(hexc(atm) * g[..., None])
        out = over(halo, out)
    else:
        # A hairline rim, so a dark limb still reads against black.
        rim = np.exp(-((RR - R) / 0.006) ** 2) * 0.22
        out = over(light_layer(hexc('#aab4c8') * rim[..., None]), out)
    return out


def warp(p, f, seed, amt):
    a = fbm(p, f, seed, 4) - 0.5
    b = fbm(p, f, seed + 7, 4) - 0.5
    c = fbm(p, f, seed + 13, 4) - 0.5
    return (p[0] + a * amt, p[1] + b * amt, p[2] + c * amt)


def cloudmap(p, seed, cover=0.5, f=2.2, stretch=1.8):
    q = warp((p[0], p[1] * stretch, p[2]), 1.6, seed, 0.9)
    c = norm01(fbm(q, f, seed + 40, 7, 0.55))
    return smooth(1 - cover, 1 - cover + 0.42, c)


def p_desert(name, v):
    s = seed_of(name)
    g = sphere(spin=v * 1.9, tilt=0.2)
    p = g[1]
    q = warp(p, 1.5, s, 0.8)
    h = norm01(fbm(q, 2.0, s + 1, 7))
    dunes = norm01(fbm(warp((p[0], p[1] * 3.2, p[2]), 2.5, s + 3, 0.5), 6, s + 5, 5, ridged=True))
    canyon = norm01(fbm(q, 2.6, s + 9, 5, ridged=True))
    stops = [(0, '#6b2f16'), (.3, '#a9562a'), (.55, '#d08a45'), (.78, '#e6b36e'), (1, '#f6dca6')] if v == 0 else \
        [(0, '#4e1d14'), (.35, '#8f3a20'), (.6, '#c2683a'), (.85, '#dd9a67'), (1, '#f2cfa4')]
    col = ramp(h * 0.75 + dunes * 0.25, stops)
    cut = smooth(0.80, 0.97, canyon)
    col = mix(col, hexc('#4a1a0e'), cut * 0.75)
    cap = smooth(0.86, 0.95, np.abs(p[1]) + (h - .5) * .12)
    col = mix(col, hexc('#fff3e2'), cap * (0.85 if v else 0))
    cl = cloudmap(p, s + 70, 0.2, 2.6, 3) * 0.45
    return planet(col, h * 0.06 + dunes * 0.02 - cut * 0.04, 0.5, '#ffb36b', 0.035, 0.8, clouds=cl, cloud_col='#ffe3bd', geo=g)


def p_furnace(name, v):
    s = seed_of(name)
    g = sphere(spin=v * 2.2 + .4)
    p = g[1]
    q = warp(p, 2, s, 0.7)
    h = norm01(fbm(q, 2.4, s + 1, 7))
    cr = norm01(fbm(q, 2.3, s + 5, 6, 0.5, ridged=True), 1, 99.5)
    fine = norm01(fbm(q, 6, s + 8, 5, ridged=True))
    sea = smooth(0.36, 0.22, h) if v else smooth(0.24, 0.12, h)
    lava = np.clip(smooth(0.62, 0.98, cr) + sea + smooth(0.85, 1, fine) * 0.35 * smooth(.6, .3, h), 0, 1)
    col = ramp(h, [(0, '#1c0f0d'), (.5, '#3a2420'), (.8, '#5a3b32'), (1, '#7d5a4c')])
    em = ramp(lava * (0.75 + .25 * fine), [(0, '#000000'), (.25, '#5a0800'), (.5, '#d82c00'), (.75, '#ff8a12'), (1, '#fff0a0')])
    return planet(col, h * 0.10 - lava * .05, 0.6, '#ff5a1e', 0.06, 0.95, emit=em * .95, geo=g)


def p_grave(name, v):
    s = seed_of(name)
    g = sphere(spin=v * 1.7 + 1)
    p = g[1]
    q = warp(p, 1.5, s, 0.7)
    h = norm01(fbm(q, 2.1, s, 7))
    cr = craters(p, 80, s + 2, 0.03, 0.2)
    crack = smooth(.84, .99, norm01(fbm(warp(p, 3, s + 4, .3), 2.2, s + 6, 5, ridged=True)))
    stops = [(0, '#26241f'), (.35, '#4c483f'), (.6, '#7a7364'), (.85, '#a39b88'), (1, '#cfc7b3')] if v == 0 else \
        [(0, '#1d2124'), (.35, '#3d4447'), (.6, '#687071'), (.85, '#98a09c'), (1, '#c9cfc7')]
    col = ramp(np.clip(h * .85 + cr * .9 + .14, 0, 1), stops)
    col = mix(col, hexc('#15110e'), crack * .8)
    burn = smooth(.62, .85, norm01(fbm(p, 1.6, s + 20, 5)))
    col = mix(col, col * hexc('#6b5a4a') * 1.2, burn * .6)
    cl = cloudmap(p, s + 30, .3, 2.4, 2.4) * .38
    return planet(col, h * .05 + cr * .42 - crack * .03, .55, '#9aa07c', 0.03, 0.55, clouds=cl, cloud_col='#b9b8a0', geo=g)


def p_ice(name, v):
    s = seed_of(name)
    g = sphere(spin=v * 2.0)
    p = g[1]
    q = warp(p, 1.8, s, .6)
    h = norm01(fbm(q, 2.2, s, 7))
    crk = norm01(fbm(warp(p, 2.2, s + 3, .35), 2.0, s + 4, 4, .42, ridged=True), 1, 99.7)
    cr2 = norm01(fbm(warp(p, 4, s + 9, .2), 4.2, s + 8, 4, .4, ridged=True), 1, 99.7)
    lines = np.clip(smooth(.80, .985, crk) + smooth(.88, .99, cr2) * .6, 0, 1)
    col = ramp(h, [(0, '#6fa9d6'), (.35, '#a9d4ee'), (.65, '#dff1fb'), (1, '#ffffff')])
    col = mix(col, hexc('#1d5f9a') if v == 0 else hexc('#8a5a4a'), lines * .8)
    cl = cloudmap(p, s + 30, .28, 2.4, 2.2) * .6
    sp = smooth(.6, .2, h) * .55
    return planet(col, h * .07 - lines * .04, .5, '#8fd4ff', .045, .95, spec=sp, clouds=cl, geo=g)


def p_jovian(name, v):
    s = seed_of(name)
    R = PR if v != 1 else 0.52
    g = sphere(R=R, tilt=.32 if v == 1 else .16, spin=.5)
    p = g[1]
    la = p[1]
    turb = fbm((p[0] * 1.0, p[1] * 5.5, p[2]), 2.6, s, 6, .55) - .5
    curl = fbm(warp((p[0], p[1] * 3, p[2]), 3.5, s + 8, .6), 5, s + 5, 5) - .5
    storm = np.zeros_like(X)
    ring_s = np.zeros_like(X)
    spots = [(.35, .33, .30, .13), (-.5, -.38, .14, .06), (.0, -.55, .10, .05)]
    laW = la.copy()
    for lx, ly, sx, sy in spots:
        d = np.sqrt(((g[0][0] - lx) / sx) ** 2 + ((g[0][1] - ly) / sy) ** 2)
        storm += np.exp(-(d / .72) ** 2)
        ring_s += np.exp(-((d - 1.0) / .22) ** 2)
        laW = laW + np.exp(-(d / 1.3) ** 2) * .10 * np.sin(d * 6)
    t = laW * 1.0 + turb * .10 + curl * .035
    band = .5 + .5 * np.sin(t * 17 + np.sin(t * 7.3 + s % 7) * 1.7)
    fine = norm01(noise(t * 46, t * 0 + 3, t * 0, s) + curl * .55)
    val = np.clip(band * .68 + fine * .38, 0, 1)
    stops = [
        [(0, '#7a3d22'), (.3, '#b56e40'), (.55, '#dfae79'), (.8, '#f2dcb8'), (1, '#fff6e6')],
        [(0, '#8a6a34'), (.3, '#c39a55'), (.6, '#e6c98d'), (1, '#fbf0cf')],
        [(0, '#123a7a'), (.35, '#2468b8'), (.65, '#5fb0e6'), (1, '#c8f0ff')],
    ][v]
    col = ramp(val, stops)
    sc = [hexc('#b4401f'), hexc('#a36b2a'), hexc('#0c2f6b')][v]
    col = mix(col, sc * (0.85 + .5 * (curl + .5))[..., None], np.clip(storm, 0, 1) * .85)
    col = mix(col, hexc('#fff4e0'), np.clip(ring_s, 0, 1) * .4)
    col = mix(col, col * .7, smooth(.7, 1, np.abs(la)) * .6)
    out = planet(col, curl * .02 + fine * .012, .35, ['#ffcf9a', '#ffe2a6', '#63b8ff'][v], .03, .7, R=R, geo=g)
    if v == 1:
        ta = -.32
        xr = X * np.cos(ta) - Y * np.sin(ta)
        yr = X * np.sin(ta) + Y * np.cos(ta)
        rr = np.sqrt(xr ** 2 + (yr / .27) ** 2)
        ringv = norm01(noise(rr * 60, rr * 0, rr * 0, s + 3) * .6 + noise(rr * 190, rr * 0, rr * 0, s + 4) * .4, 1, 99)
        ma = smooth(.60, .63, rr) * (1 - smooth(.93, .965, rr))
        ma *= 1 - np.exp(-((rr - .81) / .010) ** 2) * .95
        ma *= .38 + .6 * ringv
        rc = ramp(ringv, [(0, '#8a744f'), (.5, '#cdb588'), (1, '#fff3d4')])
        # The planet's shadow across the ring, and the ring behind it.
        sx, sy = X * .75 + Y * .67, -X * .67 + Y * .75
        shadow = smooth(R * 1.02, R * .86, np.abs(sy)) * smooth(0, .15, sx)
        rc = rc * (1 - .86 * shadow)[..., None]
        layer = lambda m: (rc * m[..., None], m)
        back = layer(ma * (yr < 0))
        front = layer(ma * (yr >= 0))
        out = over(over(back, out), front)
    return out


def p_living(name, v, land_stops, sea_stops, level, cover, atm, cap=None, cloud_col='#ffffff', river=0.0):
    s = seed_of(name)
    g = sphere(spin=v * 2.4 + .3, tilt=.3)
    p = g[1]
    q = warp(p, 1.2, s, .55)
    h = norm01(fbm(q, 1.7, s, 8, .55), 1, 99)
    land = smooth(level - .012, level + .012, h)
    lv = np.clip((h - level) / (1 - level), 0, 1)
    det = norm01(fbm(p, 7, s + 3, 5))
    moist = norm01(fbm(p, 2.2, s + 17, 5))
    col_l = ramp(np.clip(lv * .72 + det * .28, 0, 1), land_stops)
    if len(land_stops) > 4:
        dry = smooth(.62, .82, moist) * smooth(.75, .2, np.abs(p[1]))
        col_l = mix(col_l, hexc('#b79a5b'), dry * .65)
    depth = np.clip(h / max(level, 1e-3), 0, 1)
    col = mix(ramp(depth ** 1.6, sea_stops), col_l, land)
    if river:
        rv = smooth(.86, .985, norm01(fbm(q, 4.5, s + 9, 4, .45, ridged=True))) * land * river
        col = mix(col, hexc('#2fa3a0'), rv)
    if cap:
        c = smooth(cap, cap + .07, np.abs(p[1]) + (det - .5) * .14)
        col = mix(col, hexc('#f6fbff'), c)
    cl = cloudmap(p, s + 50, cover, 2.3, 1.7) * .93
    return planet(col, lv * land * .12 + det * land * .025, .5, atm, .05, 1.0, spec=(1 - land) * .9,
                  clouds=cl, cloud_col=cloud_col, geo=g)


def p_jungle(name, v):
    return p_living(name, v,
                    [(0, '#1f7a36'), (.4, '#1a5f2a'), (.75, '#3f8f34'), (1, '#9bbf52')] if v == 0 else [(0, '#2f8f4a'), (.4, '#146347'), (.75, '#2b7f3a'), (1, '#b6c95a')],
                    [(0, '#06343f'), (.6, '#0e6570'), (1, '#2fb39b')], .34, .36, '#8dffb0', river=.8, cloud_col='#f2fff2')


def p_ocean(name, v):
    return p_living(name, v,
                    [(0, '#e9d9a0'), (.4, '#6fae5a'), (1, '#3f7a44')],
                    [(0, '#031c52'), (.5, '#0a4a9e'), (.85, '#1480c8'), (1, '#4fe0e0')] if v == 0 else [(0, '#02304a'), (.5, '#06668a'), (.85, '#12a0b4'), (1, '#7af0d8')],
                    .86, .44, '#6fc0ff', cap=.93 if v == 0 else None)


def p_vital(name, v):
    return p_living(name, v,
                    [(0, '#4f9a45'), (.3, '#2f7a38'), (.55, '#6d8a44'), (.78, '#8f7650'), (1, '#f4f2ea')],
                    [(0, '#04215c'), (.6, '#0c4fa6'), (.9, '#1a80cc'), (1, '#59d2e0')], .54, .40, '#74b8ff', cap=.86)


def p_rocky(name, v):
    s = seed_of(name)
    g = sphere(spin=v * 1.3 + .2)
    p = g[1]
    h = norm01(fbm(warp(p, 1.6, s, .5), 2.0, s, 7))
    cr = craters(p, 150, s + 1, .025, .36)
    mare = smooth(.55, .75, norm01(fbm(p, 1.3, s + 8, 4)))
    stops = [(0, '#4a4038'), (.4, '#7d6f62'), (.7, '#ab9c8a'), (1, '#e0d4c2')] if v == 0 else \
        [(0, '#43464c'), (.4, '#757a82'), (.7, '#a8adb4'), (1, '#e4e8ec')]
    col = ramp(np.clip(h * .85 + cr * 1.1 + .05, 0, 1), stops)
    col = mix(col, col * .55, mare * .8)
    return planet(col, h * .06 + cr * .5, .6, None, ambient=.035, geo=g)


def p_tainted(name, v):
    s = seed_of(name)
    g = sphere(spin=v * 2 + .1)
    p = g[1]
    q = warp((p[0], p[1] * 1.6, p[2]), 1.5, s, 1.6)
    t = norm01(fbm(q, 1.8, s, 7, .55))
    t2 = norm01(fbm(warp(q, 2.2, s + 4, .8), 3.0, s + 7, 6))
    stops = [(0, '#2c2a08'), (.3, '#6f6d12'), (.55, '#a8b022'), (.8, '#d8dc56'), (1, '#f8f6b0')] if v == 0 else \
        [(0, '#2a0f30'), (.3, '#642a5c'), (.55, '#8f5a3c'), (.8, '#c9b23e'), (1, '#eef08a')]
    col = ramp(t * .7 + t2 * .3, stops)
    sore = smooth(.80, .98, norm01(fbm(q, 2.2, s + 12, 5, ridged=True)))
    col = mix(col, hexc('#5a1a66') if v == 0 else hexc('#1f5a2a'), sore * .6)
    em = hexc('#8cff3a') * (smooth(.9, 1.0, norm01(fbm(q, 3.6, s + 22, 4, ridged=True))) * .32)[..., None]
    return planet(col, t * .05 + t2 * .04, .5, '#c8ff3c', .075, .95, emit=em, geo=g)


def p_shattered(name, v):
    s = seed_of(name)
    rng = np.random.default_rng(s)
    R = .62
    pts = []
    while len(pts) < 26:
        c = rng.normal(size=3)
        c /= np.linalg.norm(c)
        if all(np.dot(c, o) < .86 for o in pts):
            pts.append(c)
    pts = np.array(pts, F)
    # The molten heart.
    core_r = .50
    cz = np.sqrt(np.clip(1 - (RR / core_r) ** 2, 0, 1))
    n = norm01(fbm((X * 3, Y * 3, cz * 3), 1.6, s + 2, 6, ridged=True))
    heat = np.clip(cz * .75 + n * .35, 0, 1)
    warm = ramp(heat, [(0, '#300400'), (.35, '#b01c00'), (.6, '#ff6a10'), (.85, '#ffc040'), (1, '#fff4c0')] if v == 0
                else [(0, '#1a0838'), (.35, '#5a1ab0'), (.6, '#b04aff'), (.85, '#e8a0ff'), (1, '#fff0ff')])
    cov = np.clip((core_r - RR) * N / 2 + .5, 0, 1)
    glow_c = hexc('#ff5a14') if v == 0 else hexc('#a04aff')
    glow = np.exp(-np.clip(RR - core_r, 0, None) / .16) * .75
    out = over(light_layer(glow_c * glow[..., None]), (warm * cov[..., None], cov))
    order = np.argsort(pts[:, 2])
    for k in order:
        c = pts[k]
        if c[2] < -.35:
            continue
        off = .06 + .15 * rng.random() ** 1.4
        dx, dy = c[0] * off, c[1] * off
        x, y = (X - dx) / R, (Y - dy) / R
        r2 = x * x + y * y
        inside = r2 < 1
        z = np.sqrt(np.clip(1 - r2, 0, 1))
        P = np.stack([x, y, z], -1)
        jig = (fbm((x, y, z), 5, s + 60, 4)[..., None] - .5) * .34
        dots = (P + jig) @ pts.T
        own = dots[..., k].copy()
        dots[..., k] = -9
        gap = own - dots.max(-1)
        m = smooth(.035, .05, gap) * inside * np.clip((1 - np.sqrt(r2)) * N * R / 2 + .5, 0, 1)
        if m.max() <= 0:
            continue
        h = fbm((x + c[0], y, z), 3.2, s + 4, 6)
        cr = fbm((x, y, z), 9, s + 5, 4)
        col = ramp(np.clip(h * .8 + cr * .35, 0, 1), [(0, '#2a211d'), (.45, '#6b5547'), (.7, '#a08672'), (1, '#e6d4c0')] if v == 0
                   else [(0, '#1b1d2a'), (.45, '#4d5170'), (.7, '#8488ab'), (1, '#dcdff5')])
        gy, gx = np.gradient(h * .9 + cr * .35)
        edge = np.exp(-np.clip(gap - .045, 0, 1) / .05)
        nl = np.clip((x - gx * 20) * LIGHT[0] + (y - gy * 20) * LIGHT[1] + z * LIGHT[2], 0, 1)
        col = col * (.05 + nl * 1.3)[..., None] + glow_c * (edge * .75)[..., None]
        out = over(out, (np.clip(col, 0, 1) * m[..., None], m))
    for _ in range(46):
        a = rng.random() * 6.283
        d = .68 + rng.random() ** 1.4 * .24
        out = over(out, rock(np.cos(a) * d, np.sin(a) * d * .95, .006 + rng.random() ** 2.5 * .026, rng,
                             '#8a7462' if v == 0 else '#8488a8', '#e8d8c4' if v == 0 else '#e0e4ff', s))
    return out


def rock(cx, cy, rad, rng, dark, lite, s):
    rgb = np.zeros((N, N, 3), F)
    al = np.zeros((N, N), F)
    half = int(rad * 1.7 * N / 2) + 3
    px, py = int((cx + 1) / 2 * N), int((cy + 1) / 2 * N)
    y0, y1, x0, x1 = max(0, py - half), min(N, py + half), max(0, px - half), min(N, px + half)
    if y1 <= y0 or x1 <= x0:
        return rgb, al
    xx, yy = (X[y0:y1, x0:x1] - cx) / rad, (Y[y0:y1, x0:x1] - cy) / rad
    a = rng.random() * 3.14
    xr, yr = xx * np.cos(a) - yy * np.sin(a), (xx * np.sin(a) + yy * np.cos(a)) * (1.1 + rng.random() * .55)
    o = rng.random() * 90
    an = np.arctan2(yr, xr)
    wob = noise(np.cos(an) * 1.5 + o, np.sin(an) * 1.5, an * 0, s) * .42 + noise(np.cos(an) * 4 + o, np.sin(an) * 4, an * 0, s + 1) * .18
    r = np.sqrt(xr ** 2 + yr ** 2) / (.68 + wob)
    z = np.sqrt(np.clip(1 - r * r, 0, 1))
    f = fbm((xx + o, yy, z), 1.9, s + 3, 5)
    pit = fbm((xx + o, yy, z), 4.2, s + 9, 3, ridged=True)
    gy, gx = np.gradient(f * .9 - pit * .35 + z * .4)
    k = 7 * rad * N / 60
    nx, ny = xx * .85 - gx * k, yy * .85 - gy * k
    nl = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + z * LIGHT[2] + .05, 0, 1)
    col = (hexc(dark) + (hexc(lite) - hexc(dark)) * np.clip(f * 1.3 - .15, 0, 1)[..., None]) * (.07 + 1.25 * nl)[..., None]
    m = np.clip((1 - r) * rad * N / 2 + .5, 0, 1)
    rgb[y0:y1, x0:x1] = np.clip(col, 0, 1) * m[..., None]
    al[y0:y1, x0:x1] = m
    return rgb, al


# --- moons -----------------------------------------------------------------
def moon(name, v):
    s = seed_of(name)
    g = sphere(spin=s % 5, tilt=.1)
    p = g[1]
    h = norm01(fbm(warp(p, 1.6, s, .5), 2.3, s, 7))
    kind = name.split('-')[1]
    if kind == 'barren':
        cr = craters(p, 170, s + 1, .02, .17)
        mare = smooth(.5, .7, norm01(fbm(p, 1.2, s + 8, 4)))
        col = ramp(np.clip(h * .7 + cr + .15, 0, 1), [(0, '#55565a'), (.5, '#9a9b9e'), (1, '#f0eee8')])
        col = mix(col, col * .52, mare * .85)
        return planet(col, h * .04 + cr * .5, .6, None, ambient=.035, geo=g)
    if kind == 'ice':
        crk = smooth(.82, .985, norm01(fbm(warp(p, 2, s, .3), 2.4, s + 4, 4, .42, ridged=True), 1, 99.7))
        cr = craters(p, 40, s + 2, .02, .12)
        col = mix(ramp(np.clip(h + cr, 0, 1), [(0, '#a9c4d6'), (.5, '#dbeaf2'), (1, '#ffffff')]), hexc('#9a5a3c'), crk * .7)
        return planet(col, h * .04 + cr * .4 - crk * .03, .5, '#bfe6ff', .02, .5, geo=g)
    if kind == 'volcanic':
        cr = craters(p, 60, s + 2, .02, .14)
        spot = smooth(.72, .9, norm01(fbm(p, 4.0, s + 5, 4)))
        col = ramp(np.clip(h + cr * .6, 0, 1), [(0, '#8a3a12'), (.3, '#d08a1e'), (.6, '#f0d24a'), (.85, '#f8eda0'), (1, '#ffffff')])
        col = mix(col, hexc('#2a1208'), spot * .8)
        hot = smooth(.9, 1, norm01(fbm(p, 4.0, s + 5, 4)))
        return planet(col, h * .05 + cr * .4, .5, '#ffc860', .03, .6, emit=hexc('#ff5a10') * hot[..., None], geo=g)
    if kind == 'ocean':
        return p_living(name, v, [(0, '#d8cfa0'), (.5, '#6a9a6a'), (1, '#4a6a4a')], [(0, '#06283c'), (.6, '#0e5a70'), (1, '#3fc0c0')], .8, .5, '#8fe0ff')
    if kind == 'jungle':
        return p_living(name, v, [(0, '#2a7a3a'), (.5, '#1c5a2c'), (1, '#8ab04e')], [(0, '#0a3040'), (1, '#2a9a90')], .3, .3, '#a0ffb0', river=.5)
    # hazy: thick tainted air over an orange moon
    t = norm01(fbm((p[0], p[1] * 4, p[2]), 1.4, s, 5))
    col = ramp(t, [(0, '#a8641c'), (.5, '#d99a38'), (1, '#f8d27a')])
    return planet(col, t * .01, .2, '#ffb84a', .07, 1.0, geo=g)


# --- suns ------------------------------------------------------------------
def sun_light(cx, cy, R, hot, mid, deep, glow, s, gran=1.0, corona=1.0, reach=.2, rays=.5, spots=.4):
    """Emitted light of one star: granulated disc, limb, corona, prominences."""
    x, y = (X - cx), (Y - cy)
    r = np.sqrt(x * x + y * y)
    an = np.arctan2(y, x)
    z = np.sqrt(np.clip(1 - (r / R) ** 2, 0, 1))
    p = (x / R, y / R, z)
    q = warp(p, 3, s, .25)
    g1 = norm01(np.where(r < R, fbm(q, 5.5, s, 6, .58, ridged=True), .5))
    g2 = norm01(np.where(r < R, fbm(q, 1.7, s + 4, 5), .5))
    v = np.clip(.46 + .42 * z + (g1 - .5) * .46 * gran + (g2 - .5) * .42 * gran, 0, 1)
    sp = smooth(.78, .92, norm01(np.where(r < R, fbm(q, 2.8, s + 9, 5), .5))) * spots
    v = np.clip(v - sp * .55, 0, 1)
    disc = ramp(v, [(0, deep), (.45, mid), (.8, hot), (1, '#ffffff')])
    cov = np.clip((R - r) * N / 2 + .5, 0, 1)
    d = np.clip(r - R, 0, None)
    fl = fbm((np.cos(an) * 2.2 + r * 1.2, np.sin(an) * 2.2, r * 1.6), 2.2, s + 20, 5)
    fl = norm01(fl)
    ray = norm01(noise(np.cos(an) * 7, np.sin(an) * 7, an * 0, s + 31) + .5 * noise(np.cos(an) * 19, np.sin(an) * 19, an * 0, s + 32))
    c = np.exp(-d / (reach * (.62 + rays * fl * .9))) * .78 + np.exp(-d / (reach * 2.4)) * .20 * (1 - rays * .5 + rays * ray)
    inner = np.exp(-d / (.03 * R / .5)) * .7
    gl = hexc(glow) * (c * corona)[..., None] + hexc(hot) * inner[..., None] * corona
    return np.clip(disc * cov[..., None] + gl * (1 - cov)[..., None], 0, 1)


def spikes(cx, cy, length, width, col, n=2, rot=0.0):
    out = np.zeros((N, N, 3), F)
    for k in range(n):
        a = rot + k * np.pi / n
        u = (X - cx) * np.cos(a) + (Y - cy) * np.sin(a)
        w = -(X - cx) * np.sin(a) + (Y - cy) * np.cos(a)
        t = np.clip(1 - np.abs(u) / length, 0, 1)
        out += hexc(col) * (np.exp(-(w / (width * (t + .05))) ** 2) * t ** 1.6)[..., None]
    return out


def screen(*ls):
    o = 1
    for l in ls:
        o = o * (1 - np.clip(l, 0, 1))
    return 1 - o


def sun(name, v):
    s = seed_of(name)
    kind = name[4:]
    L = None
    if kind == 'red':
        L = sun_light(0, 0, .52, '#ff9a58', '#e0441a', '#6a0a04', '#ff3a14', s, 1.2, .9, .13, .6, .9)
    elif kind == 'orange':
        L = sun_light(0, 0, .52, '#ffe08a', '#ff9a1e', '#b84a06', '#ff8a1a', s, 1.0, 1, .15, .55, .5)
    elif kind == 'blue':
        L = screen(sun_light(0, 0, .48, '#d8f0ff', '#5cb0ff', '#1450d0', '#3a8cff', s, .9, 1.1, .2, .7, .1), spikes(0, 0, .98, .012, '#9ad0ff', 2, .35) * .5)
    elif kind == 'hypergiant':
        L = sun_light(0, 0, .70, '#ffd0a0', '#ff6a3a', '#a01818', '#ff4a30', s, 1.5, .95, .085, .8, .8)
    elif kind == 'white-dwarf':
        L = screen(sun_light(0, 0, .17, '#ffffff', '#e8f4ff', '#b0d8ff', '#a8d0ff', s, .3, 1.1, .12, .3, 0), spikes(0, 0, .95, .013, '#dcecff', 2, .0) * .95, spikes(0, 0, .45, .008, '#bcd8ff', 2, .785) * .7)
    elif kind == 'neutron':
        core = sun_light(0, 0, .085, '#ffffff', '#dff6ff', '#8ad8ff', '#4ac0ff', s, .2, 1.2, .10, .3, 0)
        a = 1.15
        u, w = X * np.cos(a) + Y * np.sin(a), -X * np.sin(a) + Y * np.cos(a)
        wd = .018 + np.abs(u) * .12
        tx = .72 + .5 * (fbm((u * 2.5, w * 12, u * 0), 2, s, 4) - .5)
        beam = np.exp(-(w / wd) ** 2) * np.clip(1 - np.abs(u) / .97, 0, 1) ** .8 * tx
        bl = hexc('#4ab8ff') * beam[..., None] + hexc('#ffffff') * (np.exp(-(w / (wd * .3)) ** 2) * np.clip(1 - np.abs(u) / .8, 0, 1) ** 1.5)[..., None] * .75
        field = np.zeros_like(X)
        for k in (.28, .42, .56):
            for sg in (-1, 1):
                d = np.sqrt((u / (k * 1.0)) ** 2 + ((w - sg * k * .62) / (k * .62)) ** 2)
                field += np.exp(-((d - 1) / .018) ** 2) * (.5 - k * .35)
        L = screen(core, bl, hexc('#5a8cff') * field[..., None])
    elif kind == 'binary':
        a = sun_light(-.25, -.12, .33, '#ffe6a0', '#ffa02a', '#c05008', '#ff8a1a', s, 1, .95, .11, .5, .4)
        b = sun_light(.46, .27, .20, '#e8f6ff', '#78c0ff', '#2a6ae0', '#4a98ff', s + 5, .8, 1, .10, .5, 0)
        t = np.clip((X + .25) / .71, 0, 1)
        yc = -.12 + .39 * t + .10 * np.sin(t * np.pi)
        br = np.exp(-((Y - yc) / (.035 + .04 * (1 - t))) ** 2) * (X > -.1) * (X < .44) * .55 * norm01(fbm((X * 5, Y * 9, X * 0), 2, s + 2, 4))
        L = screen(a, b, hexc('#ffc890') * br[..., None])
    elif kind == 'young':
        f = flat(s)
        q = warp(f, 1.6, s, .9)
        cl = norm01(fbm(q, 1.8, s + 2, 7, .55))
        dk = norm01(fbm(warp(f, 2, s + 5, .8), 2.4, s + 6, 6))
        fall = np.clip(1 - RR / .96, 0, 1) ** .75
        near = np.exp(-RR / .30)
        neb = ramp(np.clip(cl * .8 + near * .35, 0, 1), [(0, '#05020c'), (.3, '#3a1450'), (.55, '#a8306a'), (.75, '#ff7a5a'), (1, '#ffe2b0')]) * (fall * smooth(.22, .7, cl * .8 + near * .5))[..., None]
        neb *= (1 - smooth(.55, .85, dk) * .75 * (1 - near))[..., None]
        L = screen(neb, sun_light(0, 0, .19, '#fff4d0', '#ffc860', '#ff7a2a', '#ffb060', s, .6, .9, .10, .5, 0), spikes(0, 0, .6, .010, '#ffe8c8', 2, .5) * .6)
    elif kind == 'unstable':
        f = flat(s)
        q = warp(f, 2.2, s, .5)
        rag = norm01(fbm(q, 2.6, s + 2, 6)) - .5
        shell = np.exp(-((RR - .68 - rag * .22) / .075) ** 2)
        fil = norm01(fbm(q, 4.4, s + 8, 6, ridged=True))
        sh = ramp(np.clip(shell * .55 + fil * .5, 0, 1), [(0, '#100208'), (.35, '#7a1038'), (.55, '#ff3a3a'), (.75, '#ff9a3a'), (1, '#fff0b0')]) * (np.clip(shell * 1.2, 0, 1) * (.25 + .9 * fil))[..., None]
        jets = norm01(noise(np.cos(ANG) * 6, np.sin(ANG) * 6, RR * 2, s + 11)) ** 3 * np.exp(-np.clip(RR - .3, 0, None) / .16) * (RR > .3)
        L = screen(sun_light(0, 0, .34, '#fff0c0', '#ff9a30', '#c02008', '#ff5a1a', s, 1.7, 1.15, .16, 1.1, .9), sh, hexc('#ffb060') * jets[..., None] * .9)
    elif kind == 'corrupted':
        L = sun_light(0, 0, .48, '#b8ff5a', '#4a9a2a', '#120420', '#6a1ab0', s, 1.7, 1.0, .18, 1.0, 1.0)
        p = (X * 2, Y * 2, np.sqrt(np.clip(1 - (RR / .48) ** 2, 0, 1)))
        vein = norm01(fbm(warp(p, 1.6, s + 3, .7), 1.8, s + 6, 5, ridged=True))
        dm = smooth(.62, .95, vein) * (RR < .48)
        L = mix(L, hexc('#1a0428'), dm * .85) + hexc('#c84aff') * (smooth(.9, 1, vein) * (RR < .48) * .6)[..., None]
        ten = norm01(fbm((np.cos(ANG) * 3 + RR * 2.5, np.sin(ANG) * 3 - RR * 2.5, RR * 1.5), 2.0, s + 14, 5, ridged=True))
        tm = smooth(.6, .95, ten) * (RR > .46) * np.clip(1 - (RR - .46) / .46, 0, 1) ** 1.1
        L = screen(np.clip(L, 0, 1), hexc('#a83aff') * tm[..., None] * .95)
    if L is not None:
        return edge_fade(*light_layer(L))
    if kind == 'artificial':
        star = light_layer(sun_light(0, 0, .33, '#fff6d8', '#ffd46a', '#e08a1a', '#ffb84a', s, .6, .9, .09, .25, 0))
        out = star
        for (rad, sq, rot) in ((.84, .30, .35), (.72, .42, -.75), (.60, .22, 1.45)):
            xr, yr = X * np.cos(rot) - Y * np.sin(rot), X * np.sin(rot) + Y * np.cos(rot)
            r = np.sqrt(xr ** 2 + (yr / sq) ** 2)
            a = np.arctan2(yr / sq, xr)
            wd = .045
            m = np.clip((wd - np.abs(r - rad)) * N * sq * .5 + .5, 0, 1)
            seg = .5 + .5 * np.sign(np.sin(a * 24))
            panel = .55 + .25 * noise(a * 22 + 40, r * 90, a * 0, s)
            gapm = 1 - smooth(.985, 1.0, np.abs(np.sin(a * 24 + np.pi / 2))) * .7
            lit = np.clip(.42 + .65 * (1 - np.abs(r - rad) / wd), 0, 1)
            col = mix(np.broadcast_to(hexc('#5f6c80'), X.shape + (3,)), hexc('#b9c6d8'), panel) * (lit * gapm)[..., None]
            lights = (np.abs(r - rad) < .008) * smooth(.75, .95, np.abs(np.sin(a * 36)))
            col = col + hexc('#ffd88a') * (lights * .9)[..., None] + hexc('#ffb050') * (smooth(rad - .01, rad - wd, r) * .35 * seg)[..., None]
            lay = lambda mm: (np.clip(col, 0, 1) * mm[..., None], mm)
            out = over(over(lay(m * (yr < 0) * .85), out), lay(m * (yr >= 0)))
        return out
    # black hole
    tilt = .24
    rot = -.22
    xr, yr = X * np.cos(rot) - Y * np.sin(rot), X * np.sin(rot) + Y * np.cos(rot)
    Rs = .25
    r = np.sqrt(xr ** 2 + (yr / tilt) ** 2)
    a = np.arctan2(yr / tilt, xr)

    def disk(rv, av, inner=.36, outer=.95):
        tex = norm01(fbm((rv * 9, np.cos(av - rv * 5) * 1.0, np.sin(av - rv * 5) * 1.0), 1.6, s, 5))
        t = np.clip((rv - inner) / (outer - inner), 0, 1)
        b = smooth(inner - .015, inner + .03, rv) * (1 - t) ** 1.35 * (.45 + .85 * tex)
        dop = np.clip(1 - .55 * np.cos(av), .3, 1.7)
        return np.clip(b * dop, 0, 1.4)
    D = disk(r, a)
    ro = np.sqrt(xr ** 2 + yr ** 2)
    # The far side of the disc, bent up over (and a little under) the hole.
    arc_r = np.sqrt(xr ** 2 + (yr * 1.02) ** 2)
    t = (arc_r - Rs * 1.12) / .22
    arc = np.where(t > 0, np.exp(-t * 2.4), 0) * (smooth(.06, -.12, yr) + .30 * smooth(.02, .16, yr)) * (arc_r > Rs * 1.1) * np.clip(1 - .4 * xr / np.maximum(ro, .05), .4, 1.5)
    photon = np.exp(-((ro - Rs * 1.09) / .011) ** 2)
    cr = [(0, '#000000'), (.18, '#5a1404'), (.4, '#e0560e'), (.65, '#ffab3a'), (.85, '#ffe9b0'), (1, '#ffffff')]
    glow = np.exp(-np.clip(ro - Rs, 0, None) / .15) * .28
    halo = screen(ramp(np.clip(arc * .95, 0, 1), cr), hexc('#ffe8c0') * photon[..., None], hexc('#ff6a1a') * glow[..., None])
    backd = ramp(np.clip(D, 0, 1), cr) * ((yr < 0))[..., None]
    out = light_layer(screen(halo, backd))
    hole = np.clip((Rs * 1.06 - ro) * N / 2 + .5, 0, 1)
    out = over(out, (np.zeros((N, N, 3), F), hole))
    out = over(out, light_layer(ramp(np.clip(D, 0, 1), cr) * ((yr >= 0))[..., None]))
    return edge_fade(*out)


# --- space terrain ---------------------------------------------------------
def starfield(s, count, big=3, rmax=.95):
    rng = np.random.default_rng(s)
    L = np.zeros((N, N, 3), F)
    cols = ['#ffffff', '#cfe4ff', '#ffe8c8', '#b8d0ff', '#ffd0b0']
    for i in range(count + big):
        a, d = rng.random() * 6.283, np.sqrt(rng.random()) * rmax
        cx, cy = np.cos(a) * d, np.sin(a) * d
        c = cols[rng.integers(len(cols))]
        if i >= count:
            rad = .012 + rng.random() * .010
            r = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
            L = L + hexc(c) * (np.exp(-(r / rad) ** 2) + np.exp(-r / (rad * 3)) * .4)[..., None] + spikes(cx, cy, .15 + rng.random() * .08, .006, c) * .9
        else:
            rad = .0035 + rng.random() ** 3 * .007
            h = int(rad * 4 * N / 2) + 2
            px, py = int((cx + 1) / 2 * N), int((cy + 1) / 2 * N)
            sl = (slice(max(0, py - h), py + h), slice(max(0, px - h), px + h))
            r = np.sqrt((X[sl] - cx) ** 2 + (Y[sl] - cy) ** 2)
            L[sl] += hexc(c) * (np.exp(-(r / rad) ** 2) * (.45 + .55 * rng.random()))[..., None]
    return np.clip(L, 0, 1)


def clump(s, f=1.5, w=.8, p=.9):
    q = warp(flat(s), 1.5, s, w)
    n = norm01(fbm(q, f, s + 2, 7, .55))
    edge = norm01(fbm(flat(s + 3), 1.6, s + 5, 4)) * .34
    fall = np.clip(1 - RR / (.70 + edge), 0, 1) ** p
    return q, n, fall


def t_nebula(name, v):
    s = seed_of(name)
    q, n, fall = clump(s)
    m = norm01(fbm(warp(q, 1.8, s + 9, .9), 2.2, s + 11, 6))
    dark = smooth(.6, .88, norm01(fbm(warp(q, 2.4, s + 15, .7), 2.6, s + 16, 6)))
    wisp = norm01(fbm(q, 3.0, s + 21, 6, ridged=True))
    pal = [
        ([(0, '#12022a'), (.35, '#5a18a0'), (.6, '#c83ab8'), (.8, '#ff7ab0'), (1, '#ffe0e8')], [(0, '#021a3a'), (.5, '#1a70d0'), (1, '#8ae8ff')]),
        ([(0, '#02142a'), (.35, '#0a5a90'), (.6, '#1ab0b8'), (.8, '#6affd0'), (1, '#eafff4')], [(0, '#1a0a40'), (.5, '#6a3ad0'), (1, '#c8a0ff')]),
        ([(0, '#1a0404'), (.35, '#8a1a1a'), (.6, '#e85a2a'), (.8, '#ffb05a'), (1, '#fff0c8')], [(0, '#200a2a'), (.5, '#a02a6a'), (1, '#ff9ac0')]),
    ][v]
    val = np.clip(n * .75 + wisp * .3, 0, 1)
    col = mix(ramp(val, pal[0]), ramp(val, pal[1]), smooth(.45, .75, m))
    amt = np.clip(fall * smooth(.14, .62, n * .85 + wisp * .25) * 1.55, 0, 1) * (1 - dark * .6)
    L = screen(col * amt[..., None] * 1.18, starfield(s, 60, 3, .8) * (.4 + .6 * np.clip(fall * 2, 0, 1))[..., None])
    return edge_fade(*light_layer(L))


def t_dust(name, v):
    s = seed_of(name)
    q, n, fall = clump(s, 1.6, 1.0, .85)
    w = norm01(fbm(warp((q[0], q[1] * 1.7, q[2]), 1.6, s + 4, .9), 2.0, s + 6, 7, .56))
    gy, gx = np.gradient(w)
    lit = np.clip(.62 + (gx * LIGHT[0] + gy * LIGHT[1]) * -9, .55, 1.3)
    pal = [[(0, '#241a12'), (.35, '#6b4f36'), (.6, '#a8845c'), (.85, '#e0c498'), (1, '#fff2d8')],
           [(0, '#1a1e26'), (.35, '#4a586a'), (.6, '#8295aa'), (.85, '#c8d6e4'), (1, '#f6fbff')]][v]
    a = np.clip(fall * smooth(.14, .5, n * .5 + w * .5) * 1.7, 0, .97)
    col = ramp(np.clip(w * .8 + .28, 0, 1), pal) * lit[..., None]
    return edge_fade(np.clip(col, 0, 1) * a[..., None], a)


def t_asteroid(name, v):
    s = seed_of(name)
    rng = np.random.default_rng(s)
    out = (np.zeros((N, N, 3), F), np.zeros((N, N), F))
    pal = [('#6a5c50', '#d8c8b4'), ('#5c636e', '#cfd8e2'), ('#74543e', '#e6c29a')]
    items = []
    for i in range(130):
        if v == 2:  # a belt
            t = rng.normal() * .5
            cx, cy = t, .30 * t + rng.normal() * .13
        else:
            a, d = rng.random() * 6.283, np.sqrt(rng.random()) * .84
            cx, cy = np.cos(a) * d, np.sin(a) * d
        items.append((.008 + rng.random() ** 5 * .05, cx, cy))
    for rad, cx, cy in ((.23, -.18, -.16), (.15, .38, .24), (.12, -.42, .42), (.10, .30, -.46), (.075, .02, .56), (.07, .62, -.12)):
        if v == 2:
            cy = cy * .45 + cx * .25
        items.append((rad * (.85 + rng.random() * .3), cx + rng.normal() * .04, cy + rng.normal() * .04))
    for rad, cx, cy in sorted(items):
        if cx * cx + cy * cy > .80:
            continue
        d, l = pal[(v + (rng.random() < .25)) % 3]
        out = over(out, rock(cx, cy, rad, rng, d, l, s + int(rad * 9999)))
    dust = norm01(fbm(flat(s), 2.2, s, 5)) * np.clip(1 - RR / .9, 0, 1) * .16
    return over(light_layer(hexc('#c8b090') * dust[..., None]), out)


def bolt(rng, x0, y0, x1, y1, jag):
    pts = [(x0, y0), (x1, y1)]
    for _ in range(7):
        nxt = [pts[0]]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            ln = np.hypot(bx - ax, by - ay)
            o = rng.normal() * jag * ln
            nxt += [((ax + bx) / 2 - (by - ay) / max(ln, 1e-5) * o, (ay + by) / 2 + (bx - ax) / max(ln, 1e-5) * o), (bx, by)]
        pts = nxt
    return pts


def draw_bolts(lines):
    from PIL import ImageDraw, ImageFilter
    acc = np.zeros((N, N), F)
    for w, blur, k in ((7, 0.8, 1.0), (12, 8, .9), (22, 26, .85)):
        im = Image.new('L', (N, N), 0)
        dr = ImageDraw.Draw(im)
        for pts, th in lines:
            xy = [((px + 1) / 2 * N, (py + 1) / 2 * N) for px, py in pts]
            dr.line(xy, fill=255, width=max(1, int(w * th)), joint='curve')
        acc = np.maximum(acc, np.asarray(im.filter(ImageFilter.GaussianBlur(blur)), F) / 255 * k)
    return acc


def t_ion(name, v):
    s = seed_of(name)
    rng = np.random.default_rng(s)
    q, n, fall = clump(s, 1.7, 1.1)
    w = norm01(fbm(q, 2.6, s + 6, 6, ridged=True))
    pal = [[(0, '#020a22'), (.4, '#123a9a'), (.7, '#2f7ae8'), (1, '#a8dcff')], [(0, '#0c0424'), (.4, '#3a1a9a'), (.7, '#7a4af0'), (1, '#d8c0ff')]][v]
    amt = np.clip(fall * smooth(.15, .65, n) * 1.35, 0, 1)
    L = ramp(np.clip(n * .7 + w * .4, 0, 1), pal) * amt[..., None] * .95
    lines = []
    for _ in range(4):
        a = rng.random() * 6.283
        x0, y0 = np.cos(a) * .68, np.sin(a) * .68
        b = a + np.pi + rng.normal() * .7
        pts = bolt(rng, x0, y0, np.cos(b) * .62, np.sin(b) * .62, .17)
        lines.append((pts, 1.0))
        for _ in range(4):
            i = rng.integers(20, len(pts) - 20)
            px, py = pts[i]
            c = rng.random() * 6.283
            lines.append((bolt(rng, px, py, px + np.cos(c) * .26, py + np.sin(c) * .26, .2), .5))
    b = draw_bolts(lines)
    L = screen(L, ramp(b, [(0, '#000000'), (.3, '#1a4ad0' if v == 0 else '#5a1ad0'), (.65, '#6ac8ff' if v == 0 else '#c890ff'), (1, '#ffffff')]))
    return edge_fade(*light_layer(L))


def t_gravity(name, v):
    s = seed_of(name)
    # A funnel of spacetime seen from above its rim.
    Lg = np.zeros((N, N, 3), F)
    tilt = .52
    steps = np.linspace(.05, .90, 15)
    depth = lambda r: .34 * np.exp(-r / .22)
    for r0 in steps:
        yc = depth(r0) + -.10
        e = np.sqrt(X ** 2 + ((Y - yc) / tilt) ** 2)
        w = .0042 + .0035 * r0
        b = np.exp(-((e - r0) / w) ** 2) + np.exp(-np.abs(e - r0) / .02) * .22
        near = 1 - r0 / .95
        c = ramp(np.full_like(X, near), [(0, '#1a3a8a'), (.35, '#2a8ae0'), (.7, '#b060ff'), (1, '#ffe0ff')])
        Lg = screen(Lg, c * (b * (.55 + .45 * near))[..., None])
    lines = []
    for k in range(24):
        a = k / 24 * 6.2832
        rs = np.linspace(.05, .90, 60)
        lines.append(([(np.cos(a) * r, np.sin(a) * r * tilt + depth(r) - .10) for r in rs], .34))
    b = draw_bolts(lines)
    rad = np.sqrt(X ** 2 + ((Y - .1) / .8) ** 2)
    Lg = screen(Lg, ramp(np.clip(b * .8, 0, 1), [(0, '#000000'), (.4, '#1c3f98'), (1, '#8ab8ff')]) * (1 - smooth(.5, .95, rad) * .5)[..., None])
    core = np.sqrt(X ** 2 + ((Y - .165) / .62) ** 2)
    Lg = screen(Lg, hexc('#d890ff') * np.exp(-core / .12)[..., None] * .8)
    out = light_layer(Lg)
    hole = np.clip((.062 - core) * N / 4 + .5, 0, 1)
    return edge_fade(*over(out, (np.zeros((N, N, 3), F), hole)))


def t_rift(name, v):
    s = seed_of(name)
    rot = .38 if v == 0 else -.55
    u, w = X * np.cos(rot) + Y * np.sin(rot), -X * np.sin(rot) + Y * np.cos(rot)
    jag = (fbm((w * 2.2, w * 0 + s % 9, w * 0), 2, s, 5, .55) - .5) * .42
    half = .12 * np.clip(1 - (np.abs(w) / .84) ** 2, 0, 1) ** 1.2 * (.5 + norm01(fbm((w * 5, w * 0, w * 0 + 2), 1.5, s + 4, 4)))
    d = np.abs(u - jag) - half
    ins = smooth(.004, -.004, d) * (np.abs(w) < .85)
    swirl = norm01(fbm(warp((u * 3, w * 3, u * 0), 1.5, s + 6, 1.2), 1.8, s + 8, 6))
    c1, c2 = ('#b04aff', '#4af0ff') if v == 0 else ('#ff3a7a', '#ffc24a')
    inner = ramp(swirl, [(0, '#05010c'), (.4, '#2a0a5a' if v == 0 else '#5a0a2a'), (.7, c1), (1, c2)])
    end = np.clip(1 - np.abs(w) / .88, 0, 1) ** .6
    out_d = np.clip(d, 0, None)
    wis = .45 + 1.0 * norm01(fbm(warp((u * 2, w * 1.2, u * 0), 2, s + 11, .7), 2.4, s + 12, 6, ridged=True))
    gl = hexc(c1) * (np.exp(-out_d / .10) * end * .72 * wis)[..., None] + hexc(c2) * (np.exp(-np.abs(d) / .010) * end)[..., None] + hexc('#ffffff') * (np.exp(-(d / .005) ** 2) * end * .8)[..., None]
    L = screen(inner * ins[..., None], gl, starfield(s, 26, 1, .8))
    return edge_fade(*light_layer(L))


def t_deep(name, v):
    s = seed_of(name)
    n = norm01(fbm(warp(flat(s), 1.5, s, .8), 1.5, s + 1, 6)) * np.clip(1 - RR / .9, 0, 1)
    c = ['#1a2c5a', '#3a1c4a', '#123a40'][v]
    return edge_fade(*light_layer(screen(hexc(c) * (n * .55)[..., None], starfield(s, 150, 5, .9))))


JOBS = {}
for kind, fn, n in (('desert', p_desert, 2), ('furnace', p_furnace, 2), ('grave', p_grave, 2), ('ice', p_ice, 2), ('jovian', p_jovian, 3),
                    ('jungle', p_jungle, 2), ('ocean', p_ocean, 2), ('rocky', p_rocky, 2), ('shattered', p_shattered, 2),
                    ('tainted', p_tainted, 2), ('vital', p_vital, 2)):
    for i in range(n):
        JOBS[f'planet-{kind}-{i + 1}'] = (fn, i)
for kind in ('barren', 'ice', 'volcanic', 'ocean', 'jungle', 'hazy'):
    JOBS[f'moon-{kind}'] = (moon, 0)
for kind in ('red', 'orange', 'blue', 'young', 'white-dwarf', 'corrupted', 'neutron', 'binary', 'black-hole', 'hypergiant', 'artificial', 'unstable'):
    JOBS[f'sun-{kind}'] = (sun, 0)
for kind, fn, n in (('deep-space', t_deep, 3), ('nebula', t_nebula, 3), ('asteroid-field', t_asteroid, 3), ('dust-cloud', t_dust, 2),
                    ('ion-storm', t_ion, 2), ('gravity-well', t_gravity, 1), ('rift', t_rift, 2)):
    for i in range(n):
        JOBS[f'space-{kind}-{i + 1}'] = (fn, i)


def run(job):
    fn, v = JOBS[job]
    with np.errstate(all='ignore'):
        rgb, a = fn(job, v)
        save(job, (np.nan_to_num(rgb), np.nan_to_num(a)))


if __name__ == '__main__':
    os.makedirs(DEST, exist_ok=True)
    want = sys.argv[1:]
    jobs = [j for j in JOBS if not want or any(j.startswith(w) or j.split('-', 1)[1].startswith(w) for w in want)]
    from multiprocessing import Pool
    with Pool(min(6, os.cpu_count() or 2)) as pool:
        for _ in pool.imap_unordered(run, jobs):
            pass
