// interior-rooms.js — bedrooms 1-4 and the living/dining room (V2 luxury staging).
// Layout positions are the validated V1 ones (door swings, stair, windows); pieces are restyled and drapes added.
import { THREE, PI, Batch, shaker, hinged, drawer, plant, rng, luxOnly } from './interior-lib.js';
import { mug } from './interior-kitchen.js';
import { buildTV, buildRemote } from './interior-tv.js';
import {
  C as LX, soft, tube, bpull, bknob, bcup, fluted, tableLampLux, lampMats, pendant, curtains, artLux, rugLux,
  vase, branches, bookStack, candle, oliveTree, curvedSofa, loungeChair, mirrorDisc, lemons,
} from './interior-lux.js';

const BRASS = LX.brass, OAK = LX.oak, WHITE = 0xf3f0e9;

// room sub-group (userData.room for reflection probes)
function roomGroup(G, room) { const g = new THREE.Group(); g.name = 'room-' + room; g.userData.room = room; g.userData.roomFixed = true; G.add(g); return g; }

// ------------------------------------------------------------------ furniture builders (frame: back-center at floor, facing +z)
/** upholstered bed with channel headboard and layered linen bedding.
 *  V12 BEDS (owner: "every bed 1.6 m wide and 2 m long"): o.w / o.l are the MATTRESS size (default 1.60 x 2.00, queen);
 *  frame +3 cm per side / +4 cm at the foot, headboard as wide as the frame. Heights: platform top 0.35, mattress top
 *  0.58, duvet top ~0.66. Collider = frame + bedding drops: (w + 0.14) x (l + 0.20) from the wall (z 0.04 .. l + 0.20). */
export const BED_MATTRESS = { w: 1.6, l: 2.0 };
export function bed(E, f, o) {
  const w = o.w || BED_MATTRESS.w, l = o.l || BED_MATTRESS.l, hh = o.headH || 1.35, hc = o.headC || 0xb9b0a2, hk = o.headKey || 'velvet';
  const z0 = 0.1, fw = w + 0.06, fl = l + 0.06; // frame (platform) outer size; mattress z z0 .. z0 + l
  // upholstered platform + low brass feet
  soft(f, hk, [fw, 0.3, fl], [0, 0.2, z0 + fl / 2 - 0.01], hc, { e1: 0.22, e2: 0.06, noise: 0.003, nu: 44, nv: 10, seed: 2 });
  for (const sx of [-1, 1]) for (const sz of [0, 1]) f.cyl('brass', 0.018, 0.014, 0.05, [sx * (fw / 2 - 0.05), 0.025, z0 + 0.06 + sz * (fl - 0.14)], BRASS, { seg: 12 });
  // channel-tufted headboard (soft vertical channels on a panel), as wide as the frame
  const W = fw, n = Math.max(5, Math.round(W / 0.2)), pw = W / n;
  f.box(hk, [W + 0.02, hh - 0.04, 0.05], [0, 0.04 + (hh - 0.04) / 2, 0.025], hc, { r: 0.02 });
  for (let i = 0; i < n; i++) soft(f, hk, [pw + 0.004, hh - 0.08, 0.09], [-W / 2 + pw * (i + 0.5), 0.06 + (hh - 0.08) / 2, 0.07], hc, { e1: 0.35, e2: 0.22, noise: 0.003, nu: 16, nv: 16, seed: i + 5 });
  // mattress 1.60 x 2.00 (hidden mostly) + duvet + drops + sheet fold + knit throw
  soft(f, 'linen', [w, 0.24, l], [0, 0.46, z0 + l / 2], 0xf6f4ef, { e1: 0.3, e2: 0.08, noise: 0.002, nu: 32, nv: 10, seed: 3 });
  const dz0 = z0 + l * 0.26, dl = l - l * 0.26 + 0.05, DC = o.duvetC || LX.ivory;
  soft(f, 'linen', [w + 0.1, 0.11, dl], [0, 0.6, dz0 + dl / 2], DC, { e1: 0.3, e2: 0.06, sagTop: 0.015, noise: 0.012, freq: 5, nu: 48, nv: 14, seed: 4 });
  for (const sx of [-1, 1]) soft(f, 'linen', [0.035, 0.31, dl - 0.02], [sx * (w / 2 + 0.055), 0.47, dz0 + dl / 2], DC, { e1: 0.3, e2: 0.08, noise: 0.008, freq: 6, nu: 32, nv: 12, seed: 6 + sx });
  soft(f, 'linen', [w + 0.1, 0.31, 0.035], [0, 0.47, dz0 + dl + 0.005], DC, { e1: 0.3, e2: 0.08, noise: 0.008, freq: 6, nu: 32, nv: 12, seed: 9 });
  soft(f, 'linen', [w + 0.11, 0.06, 0.26], [0, 0.645, dz0 + 0.08], 0xfbfaf7, { e1: 0.5, e2: 0.1, noise: 0.004, nu: 40, nv: 10, seed: 10 });
  const tz = z0 + l - 0.32;
  soft(f, 'knit', [w + 0.14, 0.04, 0.55], [0, 0.682, tz], o.throwC || LX.oat, { e1: 0.35, e2: 0.08, noise: 0.008, nu: 32, nv: 10, seed: 11 });
  for (const sx of [-1, 1]) soft(f, 'knit', [0.04, 0.3, 0.55], [sx * (w / 2 + 0.075), 0.54, tz], o.throwC || LX.oat, { e1: 0.35, e2: 0.1, noise: 0.008, nu: 14, nv: 12, seed: 12 + sx });
  // pillows: two queen sleeping pillows (~0.72 m), euro shams behind, one lumbar in front
  const np = w > 1.2 ? 2 : 1, pw2 = (w - 0.04) / np;
  for (let i = 0; i < np; i++) {
    const x = -((np - 1) * pw2) / 2 + i * pw2;
    if (o.euro !== false && w > 1.2) soft(f, 'linen', [Math.min(0.66, pw2 - 0.08), 0.62, 0.2], [x, 0.92, z0 + 0.14], o.euroC || LX.oat, { e1: 0.6, e2: 0.22, pinch: 0.55, rx: -0.14, noise: 0.006, seed: 20 + i });
    soft(f, 'linen', [Math.min(0.74, pw2 - 0.05), 0.44, 0.17], [x, 0.8, z0 + 0.31], 0xfdfcfa, { e1: 0.62, e2: 0.25, pinch: 0.6, rx: -0.5, noise: 0.006, seed: 24 + i });
  }
  soft(f, o.accentKey || 'velvet', [Math.min(0.6, w * 0.4), 0.3, 0.14], [0, 0.76, z0 + 0.48], o.accentC || LX.rust, { e1: 0.6, e2: 0.25, pinch: 0.5, rx: -0.35, noise: 0.005, seed: 28 });
  f.solid(E, [w + 0.14, 0.66, l + 0.16], [0, 0.33, 0.04 + (l + 0.16) / 2]);
}

/** nightstand: walnut (or painted) with brass cup pull; returns top height */
export function nightstand(E, G, f, o = {}) {
  const w = o.w || 0.5, h = o.h || 0.6, d = o.d || 0.4, key = o.key || 'walnut', c = o.c !== undefined ? o.c : 0xffffff;
  f.box(key, [w, 0.03, d], [0, h - 0.015, d / 2], c, { r: 0.008, grain: 'h' });
  f.box(key, [0.022, h - 0.1, d - 0.02], [-w / 2 + 0.011, 0.07 + (h - 0.1) / 2 - 0.015, d / 2 - 0.01], c, { r: 0.004 });
  f.box(key, [0.022, h - 0.1, d - 0.02], [w / 2 - 0.011, 0.07 + (h - 0.1) / 2 - 0.015, d / 2 - 0.01], c, { r: 0.004 });
  f.box(key, [w - 0.044, 0.02, d - 0.02], [0, 0.08, d / 2 - 0.01], c, { r: 0.002 });
  f.box(key, [w - 0.044, h - 0.12, 0.012], [0, 0.06 + (h - 0.12) / 2, 0.006], c, { r: 0 });
  for (const sx of [-1, 1]) for (const sz of [0, 1]) f.cyl('brass', 0.013, 0.01, 0.07, [sx * (w / 2 - 0.035), 0.035, 0.04 + sz * (d - 0.08)], BRASS, { seg: 12 });
  const r = rng(o.seed || 3);
  bookStack(f, -0.05, 0.09, d / 2, 2, r, { w: 0.24, d: 0.18 });
  vase(f, 0.14, 0.09, d / 2, 'globe', 0xd9cdb8, 0.6);
  drawer(E, G, f, { pos: [0, h - 0.11, d], w: w - 0.048, h: 0.15, depth: d - 0.06, key, color: c, boxKey: 'duo', boxColor: 0xe6dccb, boxH: 0.09,
    draw: (p) => { p.box(key, [w - 0.048, 0.15, 0.02], [0, 0, -0.01], c, { r: 0.005, grain: 'h' }); bcup(p, 0, 0.02, 0, 0.1); },
    contents: (cf) => { cf.box('duo', [0.13, 0.018, 0.18], [-0.08, 0.01, 0], LX.ink, { r: 0.003, slot: 3 }); cf.box('duo', [0.06, 0.012, 0.13], [0.1, 0.006, 0], 0x2a2a2a, { r: 0.004, slot: 5 }); } });
  f.solid(E, [w, h, d], [0, h / 2, d / 2]);
  return h;
}

export function dresser(E, G, f, o = {}) {
  const w = o.w || 1.0, h = o.h || 0.82, d = o.d || 0.48, c = o.c || WHITE, key = 'duo';
  const cols = o.cols || 2, rows = o.rows || 3;
  f.box(o.topKey || 'wood', [w + 0.01, 0.03, d + 0.01], [0, h - 0.015, d / 2], o.topC || OAK, { r: 0.008, grain: 'h' });
  f.box(key, [0.02, h - 0.1, d - 0.02], [-w / 2 + 0.01, 0.07 + (h - 0.1) / 2, d / 2 - 0.01], c, { r: 0.003 });
  f.box(key, [0.02, h - 0.1, d - 0.02], [w / 2 - 0.01, 0.07 + (h - 0.1) / 2, d / 2 - 0.01], c, { r: 0.003 });
  f.box(key, [w - 0.04, 0.02, d - 0.02], [0, 0.08, d / 2 - 0.01], c, { r: 0.002 });
  f.box(key, [w - 0.04, h - 0.1, 0.01], [0, 0.07 + (h - 0.1) / 2, 0.005], c, { r: 0 });
  if (cols > 1) f.box(key, [0.018, h - 0.13, d - 0.03], [0, 0.085 + (h - 0.13) / 2, d / 2 - 0.01], c, { r: 0 });
  f.box(key, [w - 0.02, 0.06, 0.02], [0, 0.04, d - 0.03], c, { r: 0.003 });
  for (const sx of [-1, 1]) for (const sz of [0, 1]) f.cyl('duo', 0.016, 0.012, 0.07, [sx * (w / 2 - 0.04), 0.035, 0.04 + sz * (d - 0.08)], BRASS, { seg: 12, slot: 1 });
  const ih = h - 0.1 - 0.03, gap = 0.004, dw = (w - 0.02) / cols - gap, dh = ih / rows - gap;
  for (let cx = 0; cx < cols; cx++) for (let ry = 0; ry < rows; ry++) {
    const x = -w / 2 + 0.01 + (cx + 0.5) * (w - 0.02) / cols;
    const y = 0.07 + (ry + 0.5) * ih / rows + 0.003;
    const first = ry === rows - 1;
    drawer(E, G, f, {
      pos: [x, y, d], w: dw, h: dh, depth: d - 0.06, key, color: c, boxKey: 'duo', boxColor: 0xe6dccb, boxH: Math.min(dh - 0.04, 0.16),
      draw: (p) => { shaker(p, key, -dw / 2, -dh / 2, dw, dh, 0.02, c, { slab: o.slab }); bpull(p, 0, 0, 0, Math.min(0.16, dw * 0.4), false); },
      contents: !first ? null : (cf, bw) => {
        const n = Math.floor(bw / 0.22);
        for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) cf.box('duo', [0.2, 0.035, 0.26], [-bw / 2 + 0.12 + i * 0.22, 0.02 + k * 0.036, 0], [0xe7e2d8, 0x5d6f7e, 0x2f3a45, 0xb7884a, 0x8c8c86, 0xc7835c][(i * 2 + k) % 6], { r: 0.012, slot: 3 });
      },
    });
  }
  f.solid(E, [w, h, d], [0, h / 2, d / 2]);
  return h;
}

/** reach-in closet with shaker doors, brass knobs and an LED strip that lights when opened. f: back center at floor facing +z */
export function closet(E, G, f, o = {}) {
  const w = o.w || 1.2, h = o.h || 2.1, d = o.d || 0.62, c = o.c || 0xeee8dd;
  const t = 0.02, ft = 0.025;
  f.box('duo', [t, h, d], [-w / 2 + t / 2, h / 2, d / 2], c, { r: 0.002 });
  f.box('duo', [t, h, d], [w / 2 - t / 2, h / 2, d / 2], c, { r: 0.002 });
  f.box('duo', [w, t, d], [0, h - t / 2, d / 2], c, { r: 0.002 });
  f.box('duo', [w - 2 * t, h - t, 0.01], [0, (h - t) / 2, 0.005], 0xe9e2d6, { r: 0 });
  f.box('duo', [w, 0.08, 0.02], [0, h, d + 0.01], c, { r: 0.004 });
  // interior: oak shelf + brass rod + clothes on wood hangers
  const sy = Math.min(h - 0.28, 1.78), ry = sy - 0.08;
  f.box('wood', [w - 2 * t, 0.025, 0.36], [0, sy, 0.18], OAK, { r: 0.003, grain: 'h' });
  f.cyl('brass', 0.014, 0.014, w - 2 * t, [0, ry, d * 0.5], BRASS, { rz: PI / 2, seg: 14 });
  // LED strip under the shelf front (dark until a door opens)
  const led = new THREE.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff0d6, emissiveIntensity: 0, roughness: 0.4 });
  f.withBatch(f.b).box(led, [w - 2 * t - 0.04, 0.006, 0.014], [0, sy - 0.016, 0.33], 0xffffff, { r: 0 });
  const r = rng(o.seed || 9);
  const cols = [0xf1efe9, 0x2f3a45, 0x8ea7b5, 0x5d4a3a, 0xb6a58c, 0x7a2e2a, 0xdedad0, 0x3f5e45, 0x1f1f1f, 0xc9a0a0];
  let x = -w / 2 + 0.07;
  while (x < w / 2 - 0.07) {
    const len = Math.min(ry - 0.15, 0.55 + r() * 0.5), col = cols[(r() * cols.length) | 0], th = 0.03 + r() * 0.03;
    f.torus('brass', 0.016, 0.003, [x, ry + 0.01, d * 0.5], BRASS, { ts: 10, rs: 4, arc: PI * 1.3, ry: PI / 2 });
    f.box('wood', [0.012, 0.02, 0.42], [x, ry - 0.06, d * 0.5], OAK, { r: 0.004 });
    soft(f, 'linen', [th, len, 0.44], [x, ry - 0.07 - len / 2, d * 0.5], col, { e1: 0.4, e2: 0.2, noise: 0.004, nu: 12, nv: 10, seed: (x * 100) | 0 });
    x += th + 0.014 + r() * 0.02;
  }
  for (let i = 0, nb = Math.floor((w - 0.06) / 0.36); i < nb; i++) f.box('linen', [0.32, 0.2, 0.3], [-w / 2 + 0.2 + i * 0.36, sy + 0.112, 0.18], [0xd8cbb0, 0xe9e6df, 0xb9ae9d][i % 3], { r: 0.01 });
  for (let i = 0; i < Math.floor((w - 0.1) / 0.14); i++) f.box('duo', [0.1, 0.09, 0.27], [-w / 2 + 0.1 + i * 0.14, 0.045, d * 0.55], [0x2b2b2b, 0x8a4a22, 0xe6e1d6, 0x2f3a45][i % 4], { r: 0.03, slot: 4 });
  const dw = (w - 2 * t) / 2 - 0.003, dh = h - t - 0.012;
  const doors = [];
  for (const left of [true, false]) doors.push(hinged(E, G, f, {
    pos: [left ? -w / 2 + t : w / 2 - t, 0.012, d + ft], hinge: left ? 'L' : 'R', angle: 1.75, labels: ['פתח ארון בגדים', 'סגור ארון בגדים'],
    draw: (p) => {
      const x0 = left ? 0 : -dw;
      shaker(p, 'duo', x0, 0, dw, dh, ft, c, { frame: 0.09 });
      if (dh > 1.7) p.box('duo', [dw - 0.18, 0.06, ft], [x0 + dw / 2, dh * 0.52, -ft / 2], c, { r: 0.003 });
      const kx = left ? dw - 0.05 : -dw + 0.05;
      bknob(p, kx, Math.min(1.0, dh * 0.55), 0, 0.017);
    },
  }));
  let gl = 0;
  E.anim.tick((dt) => { const tgt = doors.some((s) => s.open) ? 2.2 : 0; gl += (tgt - gl) * Math.min(1, dt * 5); led.emissiveIntensity = gl < 0.01 ? 0 : gl; });
  f.solid(E, [w, h, d + ft], [0, h / 2, (d + ft) / 2]);
}

// V7: the upholstered benches at the foot of the beds were removed (they blocked the walking paths; owner request).

/** arched full-length mirror leaning on a wall (frame: wall face z=0, facing +z) */
function archMirror(E, G, f, x, w, h) {
  const r = w / 2, pts = [];
  for (let i = 0; i <= 20; i++) { const a = PI * i / 20; pts.push([x + r * Math.cos(a), h - r + r * Math.sin(a), 0]); }
  const outline = [[x + r, 0.04, 0], ...pts, [x - r, 0.04, 0]];
  const lean = 0.08;
  const L = f.sub(0, 0, lean, 0, -Math.atan2(lean, h)); // tilt top back toward the wall
  tube(L, 'brass', outline.map(([a, b]) => [a, b, 0.035]), 0.012, BRASS, { tseg: 48, rs: 8 });
  L.plate('mirror', [[x - r + 0.01, 0.05], [x + r - 0.01, 0.05], ...pts.slice(1, -1).map(([a, b]) => [x + (a - x) * 0.97, 0.05 + (b - 0.05) * 0.995])], [], 0.04, 0.006, 0xffffff, { curve: 24 });
  L.box('wood', [w, 0.02, 0.05], [x, 0.03, 0.02], OAK, { r: 0.006 });
}

// ------------------------------------------------------------------ bedrooms (main floor)
export function buildBedroomsMain(E, G0) {
  const F0 = E.plan.mainFloor;
  // ---------- BED 1 (front-left): sage velvet headboard, walnut, linen drapes on both windows
  {
    const G = roomGroup(G0, 'bed1'), B = new Batch(), root = B.root;
    // V12: 1.60 x 2.00 queen, centre 1.74 → 1.77 (collider x 0.90..2.64, z 3.45..5.61): 0.78 m west strip, 0.96 m east strip
    bed(E, root.sub(1.77, F0, 3.413, 0), { headH: 1.4, headC: LX.sage, duvetC: LX.ivory, throwC: LX.oat, accentC: LX.rust, euroC: 0xe4dccd });
    for (const [x, pt, w] of [[0.65, true, 0.45], [2.92, false, 0.5]]) { // V12: left stand 0.45 wide in the west strip
      const ns = root.sub(x, F0, 3.413, 0);
      const h = nightstand(E, G, ns, { w, seed: x * 10 | 0 });
      tableLampLux(E, G, ns.sub(-0.04, h, 0.2), { room: 'bed1', floor: 'main', point: pt, intensity: 14, kind: 'gourd', baseC: 0xe9e3d8 });
    }
    dresser(E, G, root.sub(0.64, F0, 7.19, PI), { w: 1.0, h: 0.82, d: 0.48, c: LX.greige, topC: OAK, cols: 2, rows: 3 });
    const dtop = root.sub(0.64, F0 + 0.82, 7.19, PI);
    vase(dtop, 0.28, 0, 0.24, 'amphora', 0xe9e3d8, 1.0); branches(dtop, 0.28, 0.3, 0.24, 0.45, rng(31), 5);
    bookStack(dtop, -0.2, 0, 0.24, 3, rng(32), { w: 0.26, d: 0.2 }); candle(dtop, -0.2, 0.08, 0.24, 0.1, 0.03);
    artLux(root.sub(0.64, F0, 7.19, PI), 3, 0, 1.52, 0, 0.6, 0.75, { key: 'wood', fc: OAK });
    // V7: closet 1.6 → 0.9 m wide, 0.56 deep, pushed into the SE corner: 0.8 m from the bed's foot corner (was a 0.39 m slot)
    // V12: 0.9 → 0.85 wide, 0.55 deep, pushed into the SE corner (z 6.34..7.19) so the longer bed's foot corner keeps 0.8 m
    closet(E, G, root.sub(3.598, F0, 6.763, -PI / 2), { w: 0.85, h: 2.1, d: 0.55, seed: 13 });
    rugLux(root, 2.6, 2.3, [1.77, F0, 5.0], 0xcfc6b6);
    plant(root, 'fiddle', [3.31, F0, 3.75], rng(33), 0.95);
    archMirror(E, G, root.sub(0.125, F0, 6.35, PI / 2), 0, 0.56, 1.75);
    // drapes: front (S) and side (W) windows
    curtains(E, G, root.sub(1.83, F0, 7.19, PI), root.sub(1.83, F0, 7.19, PI), { w: 1.1, top: 2.2, ext: 0.12, z: 0.11, color: LX.linen });
    curtains(E, G, root.sub(0.125, F0, 5.4, PI / 2), root.sub(0.125, F0, 5.4, PI / 2), { w: 0.9, top: 2.2, ext: 0.12, z: 0.11, color: LX.linen });
    E.switchAt(G, root.sub(3.598, F0, 4.1, -PI / 2), 'bed1', [0, 1.2, 0]);
    B.build(G, E.M, { name: 'bed1' });
  }
  // ---------- BED 2 (back-left): ink-blue headboard, painted greige, oak
  {
    const G = roomGroup(G0, 'bed2'), B = new Batch(), root = B.root;
    // V12: a 1.60 x 2.00 queen + two 0.75 m side paths + dresser + closet do not fit 3.47 x 3.17 m, so the bed's west side
    // goes against the west wall (under the window: bed top 0.66 < sill 0.90; sill-length drapes). Collider x 0.15..1.89,
    // z 1.09..3.25; open east side 1.31 m to the dresser, foot strip 0.97 m; one nightstand (east), clear of the door leaf.
    bed(E, root.sub(1.02, F0, 3.293, PI), { headH: 1.25, headC: LX.ink, duvetC: LX.ivory, throwC: 0xc28d5f, accentC: 0xd9b26a, euroC: 0xd9d2c4 });
    for (const [x, w] of [[2.17, 0.5]]) {
      const ns = root.sub(x, F0, 3.293, PI);
      const h = nightstand(E, G, ns, { w, key: 'wood', c: OAK, seed: x * 10 | 0 });
      tableLampLux(E, G, ns.sub(0, h, 0.2), { room: 'bed2', floor: 'main', point: false, kind: 'sphere', baseC: 0x34483c });
    }
    // V7: closet 1.15 → 0.65 m wide / 0.5 deep in the NE corner (0.8 m from the bed's foot corner; was 0.46 m);
    // slim dresser moved from the NW corner (it sealed the west strip) to the east wall between closet and door
    closet(E, G, root.sub(3.273, F0, 0.125, 0), { w: 0.65, h: 2.1, d: 0.5, seed: 17 });
    dresser(E, G, root.sub(3.598, F0, 1.75, -PI / 2), { w: 0.8, h: 0.82, d: 0.4, c: 0x8d9a8a, topC: OAK, cols: 2, rows: 3 });
    const d2 = root.sub(3.598, F0 + 0.82, 1.75, -PI / 2);
    vase(d2, 0.25, 0, 0.2, 'bottle', 0x2f3a33, 0.9); bookStack(d2, -0.2, 0, 0.2, 3, rng(41), { w: 0.24, d: 0.18 });
    // round brass mirror above the dresser
    const MW = root.sub(3.598, F0, 1.75, -PI / 2);
    MW.torus('brass', 0.27, 0.012, [0, 1.5, 0.025], BRASS, { ts: 64, rs: 10 });
    try { mirrorDisc(E, G, MW, [0, 1.5, 0.024], 0.265, { noReflector: true }); } catch (e) { }
    rugLux(root, 2.2, 2.0, [1.5, F0, 1.95], 0xb9ad99);
    artLux(root.sub(1.02, F0, 3.293, PI), 5, 0, 1.75, 0, 0.9, 0.5, { key: 'brass', fc: BRASS, fw: 0.015, fd: 0.035 });
    plant(root, 'snake', [0.4, F0, 0.45], rng(43), 0.9);
    curtains(E, G, root.sub(1.83, F0, 0.125, 0), root.sub(1.83, F0, 0.125, 0), { w: 1.1, top: 2.2, ext: 0.12, z: 0.11, sides: ['L'], endPad: 0.02, color: LX.linen });
    curtains(E, G, root.sub(0.125, F0, 1.7, PI / 2), root.sub(0.125, F0, 1.7, PI / 2), { w: 0.9, top: 2.2, ext: 0.12, z: 0.11, sides: ['R'], endPad: 0.02, drop: 0.8, color: LX.linen }); // V12: sill length (bed below), stacks north
    E.switchAt(G, root.sub(3.598, F0, 2.2, -PI / 2), 'bed2', [0, 1.2, 0]);
    B.build(G, E.M, { name: 'bed2' });
  }
}

// ------------------------------------------------------------------ bedrooms (upper floor, sloped ceilings)
export function buildBedroomsUpper(E, G0) {
  const P = E.plan, F2 = P.upperFloor;
  // ---------- BED 3 (west) — Room x 0.0 .. 3.50 (east wall = the corridor partition, door at z 3.02..3.78 swinging west, hinged south).
  // V16: bath2 now occupies the strip north of z 2.90 for x >= 2.40; the deep eave closet (bifold front on the wall z = 2.60,
  // built by house.js) moved to the NW corner (x 0.125 .. 2.34); the dresser moved to the east wall south of the door.
  // Queen head on the west gable wall under the window (sill 0.80 > bed top 0.66), foot toward the south knee wall.
  {
    const G = roomGroup(G0, 'bed3'), B = new Batch(), root = B.root;
    // 1.60 x 2.00 queen centred z 4.91: collider x 0.17..2.33, z 4.04..5.78; door leaf (z ~3.78, x 2.74..3.5) stays 0.26 m clear
    bed(E, root.sub(0.125, F2, 4.91, PI / 2), { headH: 0.78, headC: 0xc9b9a4, headKey: 'boucle', duvetC: LX.ivory, throwC: 0x7a2e2a, accentC: 0x7a8b6a, euro: false });
    dresser(E, G, root.sub(3.44, F2, 4.80, -PI / 2), { w: 0.9, h: 0.78, d: 0.45, c: LX.cream, topC: OAK, cols: 2, rows: 2 });
    const d3 = root.sub(3.44, F2 + 0.78, 4.80, -PI / 2);
    vase(d3, 0.25, 0, 0.22, 'globe', 0xb48a5a, 0.8, 'clay'); bookStack(d3, 0.02, 0, 0.24, 2, rng(43), { w: 0.2, d: 0.16 });
    tableLampLux(E, G, d3.sub(-0.31, 0, 0.22), { room: 'bed3', floor: 'upper', point: false, h: 0.4, sr: 0.13, kind: 'column' });
    artLux(root.sub(3.44, F2, 4.80, -PI / 2), 2, 0, 1.2, 0, 0.55, 0.36, { key: 'wood', fc: OAK, fw: 0.02 });
    rugLux(root, 2.3, 1.9, [1.3, F2, 4.7], 0xd6cdbb);
    plant(root, 'fiddle', [3.2, F2, 5.58], rng(51), 0.55);
    curtains(E, G, root.sub(0.125, F2, 3.78, PI / 2), root.sub(0.125, F2, 3.78, PI / 2), { w: 0.9, top: 2.08, ext: 0.0, z: 0.11, sides: ['R'], endPad: 0.02, color: LX.linen, floor: 'upper' });
    E.switchAt(G, root.sub(3.44, F2, 3.96, -PI / 2), 'bed3', [0, 1.2, 0]);
    B.build(G, E.M, { name: 'bed3' });
  }
  // ---------- BED 4 (east, queen + study)
  // V12: the twin became a 1.60 x 2.00 queen. With the head on the south knee wall (V7) both sleepers would sit up under
  // a 1.3–1.45 m slope, so the headboard is now on the full-height west partition, south of the door swing: collider
  // x 5.59..7.75, z 3.92..5.66 (south side 0.13 m off the knee wall, ceiling there 1.29 m > headboard 1.05 m); the
  // closet moved north of the door; no nightstand (the only free bed side is the door swing / the knee wall).
  {
    const G = roomGroup(G0, 'bed4'), B = new Batch(), root = B.root;
    bed(E, root.sub(5.546, F2, 4.79, PI / 2), { headH: 1.05, headC: 0x6f7d6a, duvetC: LX.ivory, throwC: 0xd8b26e, accentC: LX.rust, euro: false });
    // walnut writing desk under the north knee wall with brass details
    const D = root.sub(7.0, F2, 1.524, 0), dw = 1.4, dd = 0.6, dh = 0.75;
    D.box('walnut', [dw, 0.035, dd], [0, dh - 0.0175, dd / 2], 0xffffff, { r: 0.008, grain: 'h' });
    D.box('brass', [0.035, dh - 0.035, 0.035], [-dw / 2 + 0.04, (dh - 0.035) / 2, 0.05], BRASS, { r: 0.008 });
    D.box('brass', [0.035, dh - 0.035, 0.035], [-dw / 2 + 0.04, (dh - 0.035) / 2, dd - 0.05], BRASS, { r: 0.008 });
    D.box('walnut', [0.42, dh - 0.035, dd - 0.02], [dw / 2 - 0.22, (dh - 0.035) / 2, (dd - 0.02) / 2], 0xffffff, { r: 0.005 });
    drawer(E, G, D, { pos: [dw / 2 - 0.22, dh - 0.13, dd], w: 0.4, h: 0.16, depth: 0.5, key: 'walnut', color: 0xffffff, boxKey: 'duo', boxColor: 0xe6dccb, boxH: 0.1,
      draw: (p) => { p.box('walnut', [0.4, 0.16, 0.02], [0, 0, -0.01], 0xffffff, { r: 0.004, grain: 'h' }); bcup(p, 0, 0.02, 0, 0.1); },
      contents: (cf) => { for (let i = 0; i < 4; i++) cf.cyl('plastic', 0.005, 0.005, 0.15, [-0.1 + i * 0.03, 0.006, 0], [0x2a62c9, 0xd9443a, 0x1b1b1b, 0x27ae60][i], { rx: PI / 2, seg: 6 }); cf.box('paint', [0.21, 0.01, 0.3], [0.07, 0.006, 0], 0xf5f3ee, { r: 0 }); } });
    drawer(E, G, D, { pos: [dw / 2 - 0.22, (dh - 0.21) / 2 + 0.01, dd], w: 0.4, h: dh - 0.25, depth: 0.5, key: 'walnut', color: 0xffffff, boxKey: 'duo', boxColor: 0xe6dccb, boxH: 0.3,
      draw: (p) => { p.box('walnut', [0.4, dh - 0.25, 0.02], [0, 0, -0.01], 0xffffff, { r: 0.004 }); bcup(p, 0, (dh - 0.25) / 2 - 0.05, 0, 0.1); },
      contents: (cf) => { for (let i = 0; i < 3; i++) cf.box('paint', [0.3, 0.24, 0.03], [0, 0.12, -0.15 + i * 0.05], [0x2e4a62, 0xb7884a, 0x8c8c86][i], { r: 0.003 }); } });
    D.box('satin', [0.33, 0.012, 0.23], [-0.15, dh + 0.006, 0.33], 0x9da3a8, { r: 0.004 });
    D.box('satin', [0.33, 0.22, 0.01], [-0.15, dh + 0.11, 0.21], 0x9da3a8, { r: 0.004, rx: -0.25 });
    D.box('gloss', [0.31, 0.19, 0.002], [-0.15, dh + 0.11, 0.217], 0x101418, { r: 0, rx: -0.25 });
    bookStack(D, -0.52, dh, 0.14, 3, rng(61), { w: 0.22, d: 0.17 });
    mug(D, 0.1, dh, 0.42, 0xd9c3a3, 0.4);
    tableLampLux(E, G, D.sub(0.28, dh, 0.16), { room: 'bed4', floor: 'upper', point: false, h: 0.36, sr: 0.1, kind: 'sphere', baseC: 0x1b1b1b, shadeC: 0xe9e4da });
    // bouclé desk chair on brass legs
    const CH = root.sub(7.0, F2, 2.35, PI);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) CH.cyl('brass', 0.014, 0.011, 0.44, [sx * 0.2, 0.22, sz * 0.19], BRASS, { seg: 10, rz: sx * 0.06, rx: -sz * 0.06 });
    soft(CH, 'boucle', [0.5, 0.11, 0.48], [0, 0.48, 0], LX.cream, { e1: 0.4, e2: 0.18, flat: 0.5, noise: 0.004, seed: 51 });
    soft(CH, 'boucle', [0.52, 0.36, 0.13], [0, 0.75, -0.2], LX.cream, { e1: 0.5, e2: 0.3, bend: 0.32, rx: -0.12, noise: 0.004, seed: 52 });
    E.box(6.3, 7.7, 1.524, 2.124, F2, F2 + dh);
    closet(E, G, root.sub(5.546, F2, 2.6, PI / 2), { w: 0.8, h: 1.55, d: 0.6, seed: 37 }); // V12: z 2.2..3.0 (north of the door; ceiling ≥ 1.67 m)
    dresser(E, G, root.sub(9.019, F2, 2.45, -PI / 2), { w: 0.9, h: 0.78, d: 0.45, c: 0x5d6f7e, topC: OAK, cols: 2, rows: 2 });
    plant(root.sub(9.019, F2 + 0.78, 2.45, -PI / 2), 'bushy', [0.25, 0, 0.22], rng(63), 0.55);
    artLux(root.sub(9.019, F2, 2.45, -PI / 2), 6, 0, 1.15, 0, 0.5, 0.36, { key: 'brass', fc: BRASS, fw: 0.012, fd: 0.03 });
    rugLux(root, 2.0, 1.6, [7.4, F2, 3.55], 0x9aa48f);
    plant(root, 'fiddle', [8.75, F2, 5.38], rng(67), 0.65); // V12: SE corner (the old SW spot is under the bed now)
    curtains(E, G, root.sub(9.019, F2, 3.66, -PI / 2), root.sub(9.019, F2, 3.66, -PI / 2), { w: 0.95, top: 2.08, ext: 0.12, z: 0.11, color: LX.linen, floor: 'upper' });
    E.switchAt(G, root.sub(5.546, F2, 3.95, PI / 2), 'bed4', [0, 1.2, 0]);
    B.build(G, E.M, { name: 'bed4' });
  }
}

// ------------------------------------------------------------------ living + dining
export function buildLiving(E, G, top, buildRadio) {
  const F0 = E.plan.mainFloor, B = new Batch(), root = B.root;
  // olive tree in terracotta (west wall, north of the TV console; replaces the V1 bookshelf)
  luxOnly(() => { const OT = root.sub(8.95, F0, 3.33, 0); oliveTree(OT, rng(71), { s: 0.8, h: 1.75, leaves: 300, spread: 0.6 }); E.box(8.79, 9.11, 3.17, 3.49, F0, F0 + 0.4); }); // V15: moved to the NE corner (the west wall carries the TV console; its south end is the open stair) // V11: hidden in SOW mode
  // walnut media console (z 4.62..6.02) with fluted doors + brass
  const C = root.sub(5.546, F0, 4.82, PI / 2), cw = 1.4, cd = 0.42, ch = 0.55; // V15: z 4.12..5.52 (the west wall now ends at z 5.80 where the open stair begins)
  C.box('walnut', [cw, 0.03, cd], [0, ch - 0.015, cd / 2], 0xffffff, { r: 0.008, grain: 'h' });
  C.box('walnut', [cw, 0.02, cd - 0.02], [0, 0.13, cd / 2 - 0.01], 0xffffff, { r: 0.002 });
  for (const x of [-cw / 2 + 0.01, -0.22, 0.22, cw / 2 - 0.01]) C.box('walnut', [0.02, ch - 0.15, cd - 0.02], [x, 0.14 + (ch - 0.15) / 2, cd / 2 - 0.01], 0xffffff, { r: 0.002 });
  C.box('walnut', [cw - 0.04, ch - 0.15, 0.01], [0, 0.14 + (ch - 0.15) / 2, 0.005], 0xffffff, { r: 0 });
  C.box('walnut', [0.42, 0.015, cd - 0.04], [0, 0.31, cd / 2], 0xffffff, { r: 0 });
  C.box('brass', [cw - 0.02, 0.012, 0.012], [0, 0.125, cd - 0.004], BRASS, { r: 0.004 });
  for (const sx of [-1, 1]) for (const sz of [0, 1]) C.cyl('brass', 0.016, 0.012, 0.12, [sx * (cw / 2 - 0.06), 0.06, 0.06 + sz * (cd - 0.12)], BRASS, { seg: 12 });
  C.box('satin', [0.36, 0.06, 0.24], [0, 0.17, 0.22], 0x1a1a1a, { r: 0.006 });
  C.box('led', [0.01, 0.006, 0.002], [0.14, 0.17, 0.341], 0x44ff88, { r: 0 });
  bookStack(C, -0.08, 0.3175, 0.2, 3, rng(73), { w: 0.26, d: 0.2 });
  C.box('satin', [0.9, 0.07, 0.08], [0, ch + 0.035, 0.1], 0x202122, { r: 0.02 });
  for (const left of [true, false]) {
    const dwid = 0.47;
    hinged(E, G, C, {
      pos: [left ? -cw / 2 + 0.02 : cw / 2 - 0.02, 0.145, cd], hinge: left ? 'L' : 'R', angle: 1.7, labels: ['פתח דלת מזנון', 'סגור דלת מזנון'],
      draw: (p) => {
        const x0 = left ? 0 : -dwid;
        p.box('walnut', [dwid - 0.004, ch - 0.18, 0.012], [x0 + dwid / 2, (ch - 0.18) / 2, -0.012], 0xffffff, { r: 0.003 });
        fluted(p, 'walnut', x0 + 0.004, 0.004, dwid - 0.012, ch - 0.188, -0.004, 0xffffff, { pitch: 0.024 });
        bknob(p, left ? dwid - 0.04 : -dwid + 0.04, (ch - 0.18) / 2, 0.006, 0.014);
      },
    });
  }
  for (let i = 0; i < 3; i++) C.box('duo', [0.3, 0.06, 0.3], [-0.45, 0.16 + i * 0.065, 0.2], [0x34483c, 0xb9a88f, 0x2b3640][i], { r: 0.004 });
  for (let i = 0; i < 4; i++) C.box('linen', [0.04, 0.3, 0.26], [0.32 + i * 0.05, 0.3, 0.2], [0x3f2a1f, 0xd9cdb8, 0x2e4a62, 0x8a6a48][i], { r: 0.004 });
  C.solid(E, [cw, ch, cd], [0, ch / 2, cd / 2]);
  { const r = rng(76); vase(C, -0.56, ch, 0.24, 'amphora', 0xe9e3d8, 0.9); branches(C, -0.56, ch + 0.26, 0.24, 0.4, r, 5); vase(C, 0.55, ch, 0.22, 'globe', 0x2f3a33, 0.7); candle(C, 0.42, ch, 0.28, 0.12, 0.03); }
  let tv = null;
  try { tv = buildTV(E, G, root.sub(5.546, F0, 4.82, PI / 2)); } catch (e) { console.warn('[interior] tv failed', e); }
  // curved bouclé sofa floated off the east wall (window drapes behind), facing west
  curvedSofa(E, root.sub(8.85, F0, 5.6, -PI / 2), { len: 1.8, d: 1.0, R: 2.5, c: 0xf0ebe1, throwC: LX.oat,
    pillows: [[-0.6, LX.rust, 'velvet', 0.15], [0.62, 0x6f7d6a, 'velvet', -0.15], [0.35, 0xe2d8c6, 'linen', -0.1]] });
  // cognac leather lounge chair
  loungeChair(E, root.sub(7.22, F0, 6.48, -2.72), { c: LX.cognac });
  // travertine stadium coffee table (z 4.87..5.97)
  {
    const CT = root.sub(7.15, F0, 5.42, PI / 2), tl = 1.1, tw = 0.62, th = 0.38;
    const stadium = (L, W2, n = 14) => { const pts = [], r = W2 / 2; for (let i = 0; i <= n; i++) { const a = -PI / 2 + PI * i / n; pts.push([L / 2 - r + Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = PI / 2 + PI * i / n; pts.push([-L / 2 + r + Math.cos(a) * r, Math.sin(a) * r]); } return pts; };
    CT.slab('travertine', stadium(tl, tw), [], th, 0.06, 0xffffff, { bevel: 0.006 });
    CT.slab('travertine', stadium(tl * 0.62, tw * 0.62), [], th - 0.06, th - 0.07, 0xf2ece2, { bevel: 0.004 });
    const r = rng(75);
    bookStack(CT, 0.24, th, 0.02, 3, r, { w: 0.3, d: 0.24, colors: [0xe8e1d4, 0x34483c, 0xc9b79c] });
    vase(CT, -0.3, th, 0.0, 'bowl', BRASS, 1.0, 'brass');
    vase(CT, -0.08, th, -0.05, 'globe', 0xe9e3d8, 0.7); branches(CT, -0.08, th + 0.15, -0.05, 0.3, r, 4);
    candle(CT, 0.0, th, 0.12, 0.08, 0.035);
    // V7: black TV remote on the travertine (sofa side) — tap = channel panel
    try { buildRemote(E, G, CT.sub(0.2, th, 0.215, 0.15), tv); } catch (e) { console.warn('[interior] tv remote failed', e); }
    CT.solid(E, [tl, th, tw], [0, th / 2, 0]);
  }
  rugLux(root, 2.6, 2.94, [7.35, F0, 5.53], 0xd9d1c2); // V8: z 4.06–7.0 (was 4.0–7.0: its edge sat exactly on the living 360 node's plane z 4.0)
  // end table (travertine drum) + vintage radio
  const ET = root.sub(8.65, F0, 6.84, -PI / 2);
  ET.cyl('travertine', 0.185, 0.185, 0.56, [0, 0.28, 0], 0xffffff, { seg: 40 });
  ET.cyl('travertine', 0.19, 0.19, 0.02, [0, 0.57, 0], 0xf5efe5, { seg: 40 });
  E.box(8.46, 8.84, 6.65, 7.03, F0, F0 + 0.58);
  if (buildRadio) { try { buildRadio(E, G, root.sub(8.65, F0 + 0.58, 6.84, -PI / 2)); } catch (e) { console.warn('[interior] radio failed', e); } }
  // sculptural floor lamp: travertine base, brass stem, opal globe (real light)
  {
    const FL = root.sub(7.95, F0, 6.85, 0);
    FL.cyl('travertine', 0.15, 0.16, 0.05, [0, 0.025, 0], 0xffffff, { seg: 36 });
    FL.cyl('brass', 0.011, 0.011, 1.38, [0, 0.74, 0], BRASS, { seg: 12 });
    FL.torus('brass', 0.05, 0.006, [0, 1.42, 0], BRASS, { rx: PI / 2, ts: 24, rs: 6 });
    const [shadeM, bulbM] = lampMats({});
    const g = new THREE.Group(); FL.place(g, [0, 1.6, 0]); G.add(g);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 24), shadeM); globe.castShadow = false; g.add(globe);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), bulbM); g.add(bulb);
    const lamp = E.lamp({ room: 'living', floor: 'main', group: g, pos: FL.pt(0, 1.6, 0), mats: [shadeM, bulbM], point: true, intensity: 26, emissive: [1.4, 3] });
    E.interact(g, () => (lamp.on ? 'כבה מנורת רצפה' : 'הדלק מנורת רצפה'), () => { lamp.set(!lamp.on); E.snd.switchClick(g); });
    E.box(7.8, 8.1, 6.7, 7.0, F0, F0 + 1.8);
  }
  // dining: Calacatta round top on an oak pedestal, upholstered barrel chairs
  const DT = root.sub(8.15, F0, 3.85, 0);
  DT.cyl('marble', 0.47, 0.47, 0.035, [0, 0.7425, 0], 0xffffff, { seg: 64 });
  DT.lathe('wood', [[0, 0], [0.3, 0], [0.3, 0.025], [0.2, 0.05], [0.11, 0.2], [0.09, 0.45], [0.13, 0.66], [0.22, 0.715], [0, 0.725]], [0, 0, 0], OAK, { seg: 40 });
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + i * PI / 2, g = DT.sub(Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52, -a - PI / 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.cyl('wood', 0.016, 0.012, 0.42, [sx * 0.17, 0.21, sz * 0.17], OAK, { seg: 10, rz: sx * 0.05, rx: -sz * 0.05 });
    soft(g, 'linen', [0.46, 0.1, 0.44], [0, 0.47, 0.01], 0xe2d8c6, { e1: 0.4, e2: 0.18, flat: 0.5, sagTop: 0.01, noise: 0.003, seed: 60 + i });
    soft(g, 'linen', [0.5, 0.34, 0.12], [0, 0.72, -0.19], 0xe2d8c6, { e1: 0.5, e2: 0.25, bend: 0.3, rx: -0.12, noise: 0.004, seed: 64 + i });
  }
  lemons(DT, 0, 0.76, 0, rng(78), 6);
  E.box(7.5, 8.8, 3.23, 4.47, F0, F0 + 0.8);
  if (top) {
    try { luxOnly(() => pendant(E, top, { x: 8.15, z: 3.85, floor: 'main', room: 'living', ceilY: E.plan.mainCeil, y: F0 + 1.55, style: 'tiered', point: true, intensity: 30, emissive: [1.3, 3], labels: ['הדלק מנורת אוכל', 'כבה מנורת אוכל'] }), [top, G]); }
    catch (e) { console.warn('[interior] dining pendant', e); }
  }
  // large abstract canvas above the dining table (north wall)
  luxOnly(() => artLux(root.sub(8.42, F0, 3.108, 0), 0, 0, 1.68, 0, 0.86, 1.12, { key: 'wood', fc: OAK, fw: 0.025 }));
  // linen drapes: picture window (S) and side window (E, stacks south)
  curtains(E, G, root.sub(7.7, F0, 7.19, PI), root.sub(7.7, F0, 7.19, PI), { w: 2.1, top: 2.24, ext: 0.12, z: 0.085, color: LX.linen, stack: 0.22, openZ: 1.35 });
  curtains(E, G, root.sub(9.019, F0, 5.2, -PI / 2), root.sub(9.019, F0, 5.2, -PI / 2), { w: 1.2, top: 2.24, ext: 0.12, z: 0.085, sides: ['R'], endPad: 0.03, color: LX.linen });
  E.switchAt(G, root.sub(5.72, F0, 3.108, 0), 'living', [0, 1.2, 0]);
  B.build(G, E.M, { name: 'living' });
}

