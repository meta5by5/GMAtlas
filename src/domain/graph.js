// graph.js — the relationship graph over entity links, as pure functions.
// buildGraph() turns the entity records into a deduplicated node/edge set;
// computeLayout() runs a small deterministic force simulation so the same
// campaign always draws the same picture (no jitter on re-render). No DOM.

import { makeRng } from './oracles.js';

/** Which nodes' names go above their node rather than below, so names don't
 *  sit on each other. `textSize` is in layout units. Returns a Set of ids. */
export function labelsAbove(nodes, pos, { height = 520, textSize = 18, clipAt = 24 } = {}) {
  const placed = []; const above = new Set();
  const box = (n, p, up) => {
    const w = Math.min(clipAt, String(n.name || '').length) * textSize * 0.58;
    const y = p.y + (up ? -1.7 : 0.7) * textSize;
    return { x1: p.x - w / 2, x2: p.x + w / 2, y1: y, y2: y + textSize };
  };
  const hits = (b) => placed.filter((o) => b.x1 < o.x2 && b.x2 > o.x1 && b.y1 < o.y2 && b.y2 > o.y1).length;
  for (const n of nodes) {
    const p = pos.get(n.id); if (!p) continue;
    const down = box(n, p, false); const up = box(n, p, true);
    const flip = p.y > height - 2.2 * textSize || hits(up) < hits(down);
    if (flip) above.add(n.id);
    placed.push(flip ? up : down);
  }
  return above;
}

/** Build {nodes, edges} from a campaign. Edges are undirected + deduplicated
 *  (relationships are stored on both ends). */
export function buildGraph(campaign) {
  const items = (campaign.entities && campaign.entities.items) || [];
  const byId = new Map(items.map((e) => [e.id, e]));
  const nodes = items.map((e) => ({
    id: e.id,
    name: e.name || 'Unnamed',
    type: e.type || 'npc',
    degree: 0,
  }));
  const seen = new Set();
  const edges = [];
  for (const e of items) {
    for (const r of e.relationships || []) {
      if (!byId.has(r.to)) continue;               // skip dangling
      const key = [e.id, r.to].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ a: e.id, b: r.to, label: r.label || '' });
    }
  }
  // A node's degree counts the edges drawn to it, from either end: a link
  // saved on one side only (an import) still links both, and a link to
  // something deleted links nothing.
  for (const n of nodes) n.degree = 0;
  const node = new Map(nodes.map((n) => [n.id, n]));
  for (const e of edges) { node.get(e.a).degree += 1; node.get(e.b).degree += 1; }
  return { nodes, edges };
}

/** One page's neighbourhood (design/WIKI-ROADMAP.md W5): the entity, what
 *  it links to (depth 1), and what those link to (depth 2). Each node gets
 *  `depth` (0 for the page itself). `keep(entity)` can hide entities (the
 *  players' view); a hidden one is not crossed either. At most `max` nodes:
 *  the closest first, then the most linked. Edges are the ones between the
 *  nodes kept. Returns {nodes, edges}, or null for an unknown id. */
export function neighbourhood(campaign, id, { depth = 1, max = 24, keep = () => true } = {}) {
  const items = (campaign.entities && campaign.entities.items) || [];
  const byId = new Map(items.map((e) => [e.id, e]));
  const self = byId.get(id);
  if (!self) return null;
  const full = buildGraph(campaign);
  const near = new Map();
  for (const e of full.edges) {
    if (!near.has(e.a)) near.set(e.a, []);
    if (!near.has(e.b)) near.set(e.b, []);
    near.get(e.a).push(e.b);
    near.get(e.b).push(e.a);
  }
  const dist = new Map([[id, 0]]);
  let ring = [id];
  for (let d = 1; d <= Math.max(1, Math.min(2, depth)); d++) {
    const nextRing = [];
    for (const from of ring) {
      for (const to of near.get(from) || []) {
        if (dist.has(to) || !keep(byId.get(to))) continue;
        dist.set(to, d);
        nextRing.push(to);
      }
    }
    ring = nextRing;
  }
  const degree = new Map(full.nodes.map((n) => [n.id, n.degree]));
  const ids = [...dist.keys()]
    .sort((a, b) => dist.get(a) - dist.get(b) || degree.get(b) - degree.get(a) || String(byId.get(a).name || '').localeCompare(String(byId.get(b).name || '')))
    .slice(0, Math.max(1, max));
  const kept = new Set(ids);
  const edges = full.edges.filter((e) => kept.has(e.a) && kept.has(e.b));
  const nodes = ids.map((nid) => {
    const n = full.nodes.find((x) => x.id === nid);
    return { ...n, depth: dist.get(nid), degree: edges.filter((e) => e.a === nid || e.b === nid).length };
  });
  return { nodes, edges };
}

// Stable integer seed from the node id set so layout is deterministic AND
// unchanged as long as the cast is unchanged.
function seedFrom(nodes) {
  let h = 2166136261;
  for (const n of nodes) for (let i = 0; i < n.id.length; i++) { h ^= n.id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** The Graph panel's everything-lens graph: entities with at least one
 *  relationship, plus `keepId` (the active scene's Encounter) even when it
 *  has none yet, so the Graph can always open on it. */
export function relationshipGraph(campaign, keepId = '') {
  const g = buildGraph(campaign);
  return { nodes: g.nodes.filter((n) => n.degree > 0 || (keepId && n.id === keepId)), edges: g.edges };
}

/** `graph` narrowed to the entity types in `types` (all of them when empty).
 *  Two shown entities joined only through entities that are hidden (any
 *  chain of them) get an `implied` link, which the Graph draws dotted, so
 *  the relationship stays visible. Returns {nodes, edges, implied}. */
export function graphOfTypes(graph, types = []) {
  const want = new Set((types || []).filter(Boolean));
  if (!want.size) return { nodes: graph.nodes, edges: graph.edges, implied: [] };
  const shown = new Set(graph.nodes.filter((n) => want.has(n.type)).map((n) => n.id));
  const nodes = graph.nodes.filter((n) => shown.has(n.id));
  const edges = graph.edges.filter((e) => shown.has(e.a) && shown.has(e.b));
  const adj = new Map();
  for (const e of graph.edges) {
    if (!adj.has(e.a)) adj.set(e.a, []);
    if (!adj.has(e.b)) adj.set(e.b, []);
    adj.get(e.a).push(e.b); adj.get(e.b).push(e.a);
  }
  const direct = new Set(edges.map((e) => [e.a, e.b].sort().join('|')));
  const seen = new Set();
  const implied = [];
  for (const start of nodes.map((n) => n.id)) {
    // Walk out through hidden entities only; every shown one reached is joined.
    const visited = new Set([start]);
    const queue = (adj.get(start) || []).filter((id) => !shown.has(id));
    queue.forEach((id) => visited.add(id));
    while (queue.length) {
      const cur = queue.shift();
      for (const nb of adj.get(cur) || []) {
        if (visited.has(nb)) continue;
        visited.add(nb);
        if (shown.has(nb)) {
          const key = [start, nb].sort().join('|');
          if (!direct.has(key) && !seen.has(key)) { seen.add(key); implied.push({ a: key.split('|')[0], b: key.split('|')[1] }); }
        } else queue.push(nb);
      }
    }
  }
  return { nodes, edges, implied };
}

/** The Graph's pan/zoom view {scale, x, y} with node `id` in the middle of a
 *  width×height frame, laid out as computeLayout lays out `graph`. Null when
 *  the node isn't in the graph. */
export function graphViewCentredOn(graph, id, { width = 600, height = 520, scale = 1 } = {}) {
  if (!id) return null;
  const p = computeLayout(graph, { width, height }).get(id);
  if (!p) return null;
  return { scale, x: p.x - width / scale / 2, y: p.y - height / scale / 2 };
}

/**
 * Deterministic force-directed layout inside a [0,width]×[0,height] box.
 * Returns Map(id -> {x, y}). Small graphs → cheap; runs a fixed iteration count.
 */
export function computeLayout(graph, { width = 600, height = 520, iterations = 300, pad = 44 } = {}) {
  const { nodes, edges } = graph;
  const pos = new Map();
  if (!nodes.length) return pos;
  const rng = makeRng(seedFrom(nodes) || 1);
  const cx = width / 2, cy = height / 2;
  if (nodes.length === 1) { pos.set(nodes[0].id, { x: cx, y: cy }); return pos; }

  // Seed on a deterministic circle with slight jitter.
  nodes.forEach((n, i) => {
    const a = (i / nodes.length) * Math.PI * 2;
    pos.set(n.id, { x: cx + Math.cos(a) * width * 0.32 + (rng() - 0.5) * 16, y: cy + Math.sin(a) * height * 0.32 + (rng() - 0.5) * 16 });
  });

  // Classic Fruchterman-Reingold: fresh displacement each pass, temperature cools.
  // The 1.6 multiplier (was 0.8) is deliberately generous — a bigger ideal
  // edge length pushes nodes further apart at equilibrium, which is what
  // actually makes a busy relationship graph's lines/labels legible; nodes
  // still can't leave the box (finalize() clamps to pad), so this just
  // spends more of the available canvas instead of clustering at the center.
  const k = Math.sqrt((width * height) / nodes.length) * 1.6; // ideal edge length
  const adj = edges.map((e) => [e.a, e.b]);
  let temp = width / 6;
  const cool = temp / (iterations + 1);

  for (let iter = 0; iter < iterations; iter++) {
    const disp = new Map(nodes.map((n) => [n.id, { x: 0, y: 0 }]));

    // Repulsion between every pair.
    for (let i = 0; i < nodes.length; i++) {
      const pi = pos.get(nodes[i].id), di = disp.get(nodes[i].id);
      for (let j = i + 1; j < nodes.length; j++) {
        const pj = pos.get(nodes[j].id), dj = disp.get(nodes[j].id);
        let dx = pi.x - pj.x, dy = pi.y - pj.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.01) { dx = (rng() - 0.5); dy = (rng() - 0.5); dist = Math.hypot(dx, dy) + 0.01; }
        const f = (k * k) / dist;
        const ux = dx / dist, uy = dy / dist;
        di.x += ux * f; di.y += uy * f;
        dj.x -= ux * f; dj.y -= uy * f;
      }
    }
    // Attraction along edges.
    for (const [a, b] of adj) {
      const pa = pos.get(a), pb = pos.get(b), da = disp.get(a), db = disp.get(b);
      let dx = pa.x - pb.x, dy = pa.y - pb.y;
      const dist = Math.hypot(dx, dy) || 0.01;
      const f = (dist * dist) / k;
      const ux = dx / dist, uy = dy / dist;
      da.x -= ux * f; da.y -= uy * f;
      db.x += ux * f; db.y += uy * f;
    }
    // Move each node by its displacement, capped at the current temperature,
    // plus a whisper of gravity so disconnected pieces don't hug the walls.
    // Clamping to the box HERE (every iteration), not just once at the very
    // end, matters more than it looks: without it, a busy graph's outer
    // nodes can overshoot the box by wildly different amounts each pass,
    // and a single end-of-run clamp then collapses several of them onto the
    // exact same boundary corner — nodes silently stacking exactly on top
    // of each other, which is the opposite of "spread out so connections
    // can be read." Clamping every iteration keeps nodes bouncing off the
    // wall instead of flying past it, so they settle at distinct positions.
    for (const n of nodes) {
      const p = pos.get(n.id), d = disp.get(n.id);
      // 10 (was 0.012) — at the bigger ideal-edge-length above, a whisper of
      // gravity was nowhere near enough to counter repulsion: nodes drifted
      // to the pad boundary and stayed there regardless of graph size ("not
      // evenly spaced... pushed to the border"). This value was tuned
      // empirically (a standalone script sweeping graphs from 2 to 50
      // nodes) to keep the overwhelming majority of nodes off the border
      // while still using most of the box, rather than picking a value
      // that "should" work by the classic FR formula.
      d.x += (cx - p.x) * 10; d.y += (cy - p.y) * 10;
      const len = Math.hypot(d.x, d.y) || 0.01;
      const step = Math.min(len, temp);
      p.x = Math.max(pad, Math.min(width - pad, p.x + (d.x / len) * step));
      p.y = Math.max(pad, Math.min(height - pad, p.y + (d.y / len) * step));
    }
    temp = Math.max(cool, temp - cool);
  }
  return finalize(pos, width, height, pad);
}

function finalize(pos, width, height, pad) {
  for (const p of pos.values()) {
    p.x = Math.max(pad, Math.min(width - pad, p.x));
    p.y = Math.max(pad, Math.min(height - pad, p.y));
    delete p.vx; delete p.vy;
  }
  return pos;
}
