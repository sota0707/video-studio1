// あさがお: one tall painted sheet. World units: ground at y=0, up is negative.
window.DUR = 21.5;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const POLE = 540, TOP = -1850, SEED = [462, 175], HERO = [604, -1610];

// ---------- vine path: seed -> surface -> spiral round the pole ----------
const path = [];
for (let i = 0; i <= 26; i++) { const u = i / 26; path.push([SEED[0] + 14 * Math.sin(u * 5) + 20 * u, SEED[1] - 12 - u * 185, 1]); }
{ const [ax, ay] = path[path.length - 1];
  for (let i = 1; i <= 230; i++) { const u = i / 230, y = lerp(ay, HERO[1] + 70, u), k = ss(u / .07), ph = u * Math.PI * 2 * 4.5 - Math.PI / 2;
    path.push([lerp(ax, POLE + 30 * Math.sin(ph), k), y, Math.cos(ph) > -.05 || k < 1 ? 1 : 0]); } }
const NP = path.length, SEGN = 8, vine = [];
withSeed(11, () => { for (let i = 0; i < NP - 1; i += SEGN) { const pts = path.slice(i, i + SEGN + 1).map(p => [p[0], p[1]]); if (pts.length < 2) continue;
  const w = lerp(13, 8, i / NP); vine.push({ i, front: path[i + (SEGN >> 1)]?.[2] ?? 1, a: mk(pts, w, mixc('#6f8f45', '#8fae55', hash(i)), { prof: 'even', nb: 3, rough: .18 }), e: mk(pts.map(p => [p[0] + w * .3, p[1]]), 2, '#3f5a30', { prof: 'even', nb: 0, a: .6 }) }); } });
const grow = monotone([[1.5, 0], [2.6, .05], [3.8, .115], [5.2, .27], [6.6, .52], [8.0, .84], [9.2, 1]]);
const born = f => { let a = 1.5, b = 9.2; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; grow(m) < f ? a = m : b = m; } return b; };

// ---------- three-lobed leaf ----------
function leafList(size, tone) {
  const L = [], lobes = [[-Math.PI / 2, 1], [-Math.PI / 2 - 1.12, .74], [-Math.PI / 2 + 1.12, .74]];
  for (const [a, k] of lobes) for (let j = 0; j < 7; j++) { const o = (j - 3) / 3, len = size * k * (1 - .42 * o * o);
    L.push(mk(polar(o * size * .05, -size * .06, a + o * .34, len, o * size * .16, 9), size * .23, mixc(tone, j % 2 ? '#547a3c' : '#a5b866', rnd(.1, .5)), { prof: 'leaf', nb: 5, a: .66 })); }
  for (const s of [-1, 1]) L.push(mk(polar(0, 0, Math.PI / 2 - s * .95, size * .3, s * 10, 6), size * .26, tone, { prof: 'leaf', nb: 4, a: .7 }));
  for (const [a, k] of lobes) L.push(mk(polar(0, 0, a, size * k * .84, 4, 8), 2.6, '#38552f', { prof: 'tip', nb: 0, a: .7 }));
  return L;
}
const leaves = withSeed(29, () => { const out = [], n = 15;
  for (let i = 0; i < n; i++) { const f = .15 + i / (n - 1) * .8, p = path[Math.floor(f * (NP - 1))], side = i % 2 ? 1 : -1, size = lerp(150, 92, f) * rnd(.9, 1.1), out_ = rnd(75, 125);
    const x = p[0] + side * out_, y = p[1] - rnd(-5, 40), L = leafList(size, pick(['#6b8c46', '#7c9b4e', '#5d8450']));
    out.push({ x, y, t0: born(f), L, sp: sprite(L), rot: side * rnd(1.15, 1.75), stem: mk(qcurve(p[0], p[1], x, y, side * -18, 9), 6, '#6f8f45', { prof: 'even', nb: 0 }), ph: rnd(0, 6) }); }
  return out; });

// ---------- flowers ----------
const BLUE = ['#3f62b0', '#2f4c9c', '#6d8bd0'], VIO = ['#7a56a8', '#5f3f94', '#a387c9'], ROSE = ['#c8648f', '#ad4877', '#e09ab6'];
const flowers = withSeed(77, () => { const out = [{ x: HERO[0], y: HERO[1], R: 172, c: BLUE, t0: 12.5, d: 1.7, seed: 500, hero: 1 }];
  const fs = [.2, .3, .39, .47, .56, .64, .73, .81, .89], cs = [VIO, BLUE, ROSE, BLUE, VIO, BLUE, ROSE, VIO, BLUE];
  fs.forEach((f, i) => { const p = path[Math.floor(f * (NP - 1))], s = i % 2 ? -1 : 1; out.push({ x: p[0] + s * rnd(105, 185), y: p[1] + rnd(-25, 25), R: rnd(78, 108), c: cs[i], t0: 15.4 + i * .2, d: .9, seed: 600 + i, from: p, side: s }); });
  return out; });
for (const f of flowers) if (f.from) f.stem = withSeed(f.seed, () => mk(qcurve(f.from[0], f.from[1], f.x, f.y, f.side * -20, 9), 6, '#6f8f45', { prof: 'even', nb: 0 }));

{ const e = path[NP - 1]; flowers[0].stem = withSeed(44, () => mk(qcurve(e[0], e[1], HERO[0] - 4, HERO[1] + 52, 12, 9), 8, '#6f8f45', { prof: 'even', nb: 0 })); }
function bud(c, f, u, grown) {           // twisted spindle, points up
  const R = f.R * .8 * grown, L = withSeed(f.seed + 1, () => { const L = [];
    for (let j = 0; j < 7; j++) { const o = (j - 3) / 3; L.push(mk(qctrl(o * R * .1, R * .32, o * R * .44 + R * .1, -R * .3, -o * R * .06, -R * .95, 12), R * .15, j % 2 ? f.c[0] : f.c[2], { prof: 'leaf', nb: 4, a: .8 })); }
    for (let j = 0; j < 4; j++) L.push(mk(qcurve(-R * .19, R * (.1 - j * .25), R * .17, R * (-.16 - j * .22), R * .09, 8), R * .03, f.c[1], { prof: 'leaf', nb: 0, a: .7 }));
    for (const s of [-1, 0, 1]) L.push(mk(qcurve(s * R * .08, R * .42, s * R * .22, -R * .02, s * 8, 8), R * .13, '#6d8d48', { prof: 'leaf', nb: 3, a: .95 })); return L; });
  c.globalAlpha = 1 - u;
  c.fillStyle = PAPER; c.beginPath(); c.moveTo(0, R * .38); c.quadraticCurveTo(-R * .4, -R * .2, 0, -R * .95); c.quadraticCurveTo(R * .4, -R * .2, 0, R * .38); c.fill();
  for (const s of L) drawS(c, s); c.globalAlpha = 1;
}
const rim = (a, R) => R * (1 + .035 * Math.cos(5 * a));
function disc(c, f, u) {                 // funnel seen from the front; untwists as it opens
  const R = f.R * lerp(.2, 1, u), tw = (1 - u) * 1.9, sq = lerp(.8, .95, u);
  c.save(); c.scale(1, sq); c.globalAlpha = seg(u, 0, .16);
  c.fillStyle = PAPER; c.beginPath(); for (let i = 0; i <= 70; i++) { const a = i / 70 * Math.PI * 2, r = rim(a, R) * .985; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill();
  c.save(); c.beginPath(); for (let i = 0; i <= 140; i++) { const a = i / 140 * Math.PI * 2, r = rim(a, R) * (1 + .012 * Math.sin(a * 23 + f.seed) + .008 * Math.sin(a * 41)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.clip();
  { const q = c.createRadialGradient(0, 0, R * .1, 0, 0, R); q.addColorStop(0, rgba(f.c[2], 0)); q.addColorStop(.35, rgba(f.c[2], .12)); q.addColorStop(1, rgba(f.c[2], .5)); c.fillStyle = q; c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); }
  withSeed(f.seed, () => { const N = 72;
    for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2 + rnd(-.03, .03), st = Math.pow(Math.abs(Math.cos(2.5 * a)), 9);   // five pale star rays = bare paper
      const r0 = R * lerp(.2, .56, st) * rnd(.85, 1.2), r1 = rim(a, R) * rnd(.98, 1.04), pts = [];
      for (let k = 0; k <= 8; k++) { const r = lerp(r1, r0, k / 8), b = a + tw * (1 - r / R); pts.push([Math.cos(b) * r, Math.sin(b) * r]); }
      drawS(c, mk(pts, R * .17, pick(f.c), { prof: 'tip', nb: 5, a: lerp(.62, .26, st), rough: .25 })); }
    for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2, pts = []; for (let k = 0; k <= 8; k++) { const r = R * lerp(.16, .95, k / 8), b = a + tw * (1 - r / R); pts.push([Math.cos(b) * r, Math.sin(b) * r]); } drawS(c, mk(pts, R * .02, f.c[1], { prof: 'leaf', nb: 0, a: .45 })); }
    const e = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, r = rim(a, R) * .985; e.push([Math.cos(a) * r, Math.sin(a) * r]); } drawS(c, mk(e, R * .04, f.c[1], { prof: 'even', nb: 0, a: .22, rough: .8 }));
    for (let j = 0; j < 9; j++) { const a = rnd(0, 6.28); drawS(c, mk(polar(0, 0, a, R * rnd(.1, .2), 2, 5), R * .07, '#e6cf86', { prof: 'leaf', nb: 0, a: .5 })); }
    drawS(c, mk(polar(0, 0, -1.2, R * .1, 0, 5), R * .05, '#a9853c', { nb: 0, a: .7 })); }); c.restore();
  c.restore(); c.globalAlpha = 1;
}
const openP = (f, t) => { const u = seg(t, f.t0, f.t0 + f.d); return f.hero ? ss(u) * (1 + .05 * Math.sin(Math.PI * seg(u, .75, 1))) : eo(u); };
function flower(c, f, t) {
  const grown = f.hero ? ss(seg(t, 8.6, 9.7)) : ss(seg(t, f.t0 - 1.2, f.t0 - .2)); if (grown <= 0) return;
  if (f.stem) drawS(c, f.stem, grown);
  const u = openP(f, t); c.save(); c.translate(f.x, f.y); c.rotate(.02 * Math.sin(1.15 * t + f.seed));
  if (u < .3) { c.save(); c.rotate(f.hero ? .1 : f.side * .45); bud(c, f, seg(u, .03, .2), grown); c.restore(); }
  if (u > 0) disc(c, f, u); c.restore();
}

// ---------- ground, sky, far foliage (cached washes) ----------
const layer = (x0, y0, x1, y1, L, blur = 0) => { const k = document.createElement('canvas'); k.width = x1 - x0; k.height = y1 - y0; const c = k.getContext('2d'); c.translate(-x0, -y0); if (blur) c.filter = `blur(${blur}px)`; for (const s of L) drawS(c, s); return { cv: k, x0, y0 }; };
const band = (y, w, cols, a, xa = -330, xb = 1410) => mk(qcurve(xa + rnd(-90, 90), y, xb + rnd(-90, 90), y + rnd(-20, 20), rnd(-30, 30), 26), w, pick(cols), { prof: 'even', nb: 9, a, rough: .3 });
const soil = withSeed(5, () => { const L = []; for (let y = 34; y < 900; y += 34) L.push(band(y + rnd(-8, 8), 84, ['#b58a5c', '#a37649', '#c49b69', '#8d6540'], .4));
  for (let i = 0; i < 260; i++) { const x = rnd(-300, 1380), y = rnd(30, 860); L.push(mk(polar(x, y, rnd(-.4, .4), rnd(8, 34), 3, 5), rnd(4, 13), pick(['#6e4c30', '#855c39', '#d8b98a']), { prof: 'leaf', nb: 0, a: rnd(.25, .6) })); }
  return layer(-460, -40, 1540, 1000, L); });
const wash = (seed, cols, a) => withSeed(seed, () => { const L = []; for (let y = -2250; y < -60; y += 105) L.push(band(y + rnd(-25, 25), 200, cols, a * rnd(.8, 1.5), -300 + rnd(-60, 260), 1380 + rnd(-260, 60))); for (const q of L) q.br = null; return layer(-460, -2420, 1540, 40, L, 16); });
const skyDay = wash(8, ['#cfe0d8', '#dbe6cf', '#c6dce0'], .3), skyDawn = wash(9, ['#f3c9b0', '#f0b8a8', '#f6dcb0', '#efc6c0'], .42);
const far = withSeed(13, () => { const L = []; for (let i = 0; i < 16; i++) { const x = i % 2 ? rnd(-260, 230) : rnd(850, 1340); clump(L, x, rnd(-330, -50), rnd(60, 130), 26, ['#b9c99a', '#a9c0a0', '#c9d3a4'], { l0: 34, l1: 80, w0: 14, w1: 32, a0: .25, a1: .45, dir: -1.57, spread: .8 }); }
  for (let i = 0; i < 130; i++) { const x = rnd(-300, 1380); if (Math.abs(x - 500) < 110) continue; L.push(mk(polar(x, rnd(0, 16), -1.57 + rnd(-.4, .4), rnd(30, 95), rnd(-14, 14), 8), rnd(4, 9), pick(['#7f9a52', '#95aa5e', '#6b8a4a']), { prof: 'tip', nb: 0, a: .6 })); }
  return layer(-460, -620, 1540, 60, L); });
const pole = withSeed(21, () => { const L = []; for (let y = 100; y > TOP; y -= 215) { const y1 = Math.max(TOP, y - 210); L.push(mk(qcurve(POLE, y, POLE + 2, y1, 2, 12), 25, pick(['#c9b273', '#bfa765', '#d3bf85']), { prof: 'even', nb: 7, a: .85, rough: .1 }), mk(qcurve(POLE + 9, y, POLE + 10, y1, 1, 10), 4, '#7d6636', { prof: 'even', nb: 0, a: .55 }), mk(qcurve(POLE - 14, y1, POLE + 15, y1, 3, 6), 5, '#6f5a30', { prof: 'even', nb: 0, a: .7 })); } return sprite(L); });
const roots = withSeed(31, () => [0, 1, 2, 3, 4].map(i => mk(polar(SEED[0], SEED[1] + 14, 1.57 + (i - 2) * .38, 95 + 40 * hash(i), (i - 2) * 9, 10), 7, '#efe0bd', { prof: 'tip', nb: 0, a: .9 })));
const seedL = withSeed(33, () => [mk(qcurve(SEED[0] - 25, SEED[1] + 3, SEED[0] + 25, SEED[1] - 3, -12, 10), 38, '#3a2c25', { prof: 'leaf', nb: 5, a: .95 }), mk(qcurve(SEED[0] - 17, SEED[1] + 10, SEED[0] + 19, SEED[1] + 7, 5, 8), 11, '#251b17', { prof: 'leaf', nb: 0 }), mk(qcurve(SEED[0] - 12, SEED[1] - 10, SEED[0] + 6, SEED[1] - 12, -3, 6), 5, '#a48a72', { prof: 'leaf', nb: 0, a: .8 })]);
const coty = withSeed(35, () => [-1, 1].map(s => [0, 1, 2].map(j => mk(polar(0, 0, -1.57 + s * (.75 + j * .24), 78 - j * 6, s * 12, 8), 24, ['#8fae55', '#7c9b4e', '#a5b866'][j], { prof: 'leaf', nb: 4, a: .8 }))).flat());

// ---------- camera ----------
const cx = monotone([[0, 478], [3.2, 505], [5, 540], [8.6, 555], [10.4, 604], [15.2, 604], [17.8, 575], [21.5, 575]]);
const cy = monotone([[0, 150], [2, 95], [3.8, -70], [5.2, -330], [6.6, -770], [8, -1320], [9.2, -1570], [10.4, -1610], [15.1, -1600], [17.8, -835], [21.5, -845]]);
const cz = monotone([[0, 2.75], [2.2, 2.3], [5, 1.5], [8, 1.3], [9.2, 1.55], [12.3, 2.3], [15, 1.95], [17.8, .845], [21.5, .82]]);
const put = (c, s) => c.drawImage(s.cv, s.x0, s.y0);

// ---------- hand-written notes ----------
const NOTES = [['n1', '一粒の、種', .3, 3.7], ['n2', 'つるは、空をめざす', 4.5, 8.9], ['n3', '夜明け前', 9.5, 12.3], ['n4', 'ひらく', 13, 15.7]];
const NY = 1560, NS = 84, T0 = 17.0, TX = 905, TY = 330, TS = 150;
function halo(c, s, x, y) { c.lineJoin = 'round'; for (const [w, a] of [[26, .22], [15, .4], [7, .7]]) { c.lineWidth = w; c.strokeStyle = rgba(PAPER, a); c.strokeText(s, x, y); } c.fillStyle = rgba(INK, .9); c.fillText(s, x, y); c.fillStyle = rgba(INK, .3); c.fillText(s, x + 1.4, y + .8); }
function notes(c, t) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [, s, a, b] of NOTES) { if (t < a || t > b) continue; c.font = `${NS}px Hand`; const w = c.measureText(s).width + 60, p = ss(seg(t, a, a + .7)); c.save(); c.globalAlpha = 1 - ss(seg(t, b - .35, b)); { const k = c.globalAlpha; c.save(); c.globalAlpha = k * p; c.translate(W / 2, NY); c.scale(w * .85, 150); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgba(PAPER, .88)); q.addColorStop(.5, rgba(PAPER, .74)); q.addColorStop(1, rgba(PAPER, 0)); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); } c.beginPath(); c.rect(W / 2 - w / 2, NY - 90, w * p, 180); c.clip(); halo(c, s, W / 2, NY); c.restore(); }
  if (t > T0) { c.font = `${TS}px Mincho`; [...'あさがお'].forEach((ch, i) => { const p = ss(seg(t, T0 + i * .16, T0 + i * .16 + .4)); if (p <= 0) return; c.save(); c.beginPath(); c.rect(TX - 110, TY + i * 165 - 90, 220, 180 * p); c.clip(); halo(c, ch, TX, TY + i * 165); c.restore(); });
    const q = seg(t, 18.2, 18.32); if (q > 0) { const k = lerp(1.5, 1, eo(q)); c.save(); c.translate(TX, TY + 4 * 165 - 5); c.rotate(-.04); c.scale(k, k); c.globalAlpha = q * .92;
      withSeed(90, () => { for (let i = 0; i < 6; i++) drawS(c, mk(qcurve(-37, -31 + i * 12.4, 37, -31 + i * 12.4 + rnd(-2, 2), 1, 8), 17, '#c8442a', { prof: 'even', nb: 4, a: .9, rough: .15 })); });
      c.font = '56px Mincho'; c.fillStyle = PAPER; c.fillText('朝', 0, 1); c.restore(); } }
}
window.TEXTS = t => { const o = []; for (const [id, s, a, b] of NOTES) if (t >= a && t <= b) o.push({ id, text: s, x0: 150, y0: NY - 50, x1: 930, y1: NY + 50 }); if (t > T0) o.push({ id: 'title', text: 'あさがお', x0: TX - 80, y0: TY - 80, x1: TX + 80, y1: TY + 580 }); return o; };

let paper;
window.render = t => {
  const c = g, z = cz(t), X = cx(t), Y = cy(t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(paper, 0, 0, W, H);
  c.setTransform(z, 0, 0, z, W / 2 - X * z, H / 2 - Y * z);
  const night = ss(seg(t, 8.3, 10)) * (1 - ss(seg(t, 12.4, 14.6))), dawn = ss(seg(t, 12.5, 15.5));
  c.globalCompositeOperation = 'multiply';
  c.globalAlpha = 1 - dawn * .7; put(c, skyDay); if (dawn > 0) { c.globalAlpha = dawn; put(c, skyDawn); }
  c.globalAlpha = .9; put(c, far); c.globalAlpha = 1; put(c, soil); c.globalCompositeOperation = 'source-over';
  // seed, roots
  drawList(c, roots, seg(t, 1.3, 3.6)); drawList(c, seedL, 1);
  // vine behind, pole, vine in front
  const s = grow(t) * (NP - 1), vineAt = fr => { for (const v of vine) if (v.front === fr) { const p = (s - v.i) / SEGN; drawS(c, v.a, p); drawS(c, v.e, p); } };
  vineAt(0); put(c, pole); vineAt(1);
  if (s > 0 && s < NP - 1.01) { const i = Math.floor(s), p = path[i]; c.save(); c.translate(p[0], p[1]); withSeed(3, () => { drawS(c, mk(qctrl(0, 0, 4, -30, 26, -34, 10), 8, '#9dbb60', { prof: 'tip', nb: 0 })); }); c.restore(); }
  { const b0 = born(29 / (NP - 1)), p = ss(seg(t, b0, b0 + .9)); if (p > 0) { const q = path[29]; c.save(); c.translate(q[0], q[1]); c.scale(p, p); for (const k of coty) drawS(c, k); c.restore(); } }
  for (const l of leaves) { const p = seg(t, l.t0, l.t0 + 1); if (p <= 0) continue; drawS(c, l.stem, p * 2.5); const q = seg(p, .25, 1); if (q <= 0) continue;
    c.save(); c.translate(l.x, l.y); c.rotate(l.rot + (1 - eo(q)) * .5 + .02 * (Math.sin(1.15 * t + l.ph) + .4 * Math.sin(2.7 * t + 2 * l.ph))); const k = lerp(.45, 1, eo(q)); c.scale(k, k); if (q >= 1) put(c, l.sp); else drawList(c, l.L, q); c.restore(); }
  for (let i = flowers.length - 1; i >= 0; i--) flower(c, flowers[i], t);
  // dew: gathers on the leaf under the bud, falls in the silence
  { const a = ss(seg(t, 10.3, 11.4)), f = Math.max(0, t - 11.6); if (a > 0 && f < .41) { const x = HERO[0] + 10, y = HERO[1] + 62 + 900 * f * f, r = 11 * a; c.fillStyle = 'rgba(240,246,250,.92)'; c.strokeStyle = 'rgba(50,72,110,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.5, y + r * .2, x, y + r); c.quadraticCurveTo(x - r * 1.5, y + r * .2, x, y - r * 1.9); c.fill(); c.stroke(); } }
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (night > 0) { c.globalCompositeOperation = 'multiply'; const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7f93c0'); gr.addColorStop(.6, '#a9b8d4'); gr.addColorStop(1, '#d9dce0'); c.globalAlpha = night * .85; c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  notes(c, t);
};
window.EV = [...leaves.map(l => ({ t: l.t0 + .1, type: 'brush', pan: Math.sign(l.x - POLE) * .5 })), ...flowers.map(f => ({ t: f.t0, type: f.hero ? 'bloom' : 'pop', pan: f.side ? f.side * .5 : 0 })), ...NOTES.map(n => ({ t: n[2], type: 'write' })), { t: T0, type: 'write' }, { t: 18.2, type: 'stamp' }, { t: 12.01, type: 'drip' }, { t: 1.5, type: 'crack' }];
(async () => { paper = new Image(); paper.src = 'paper.jpg'; await paper.decode(); await Promise.all([document.fonts.load('80px Hand', '種'), document.fonts.load('80px Mincho', '朝')]); window.READY = true; })();
