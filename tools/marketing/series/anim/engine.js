/* engine.js: the drawing engine of the animated "From One Basket" (Canvas 2D, 1080x1920, 30 fps).
   Every frame is a pure function of time t (seconds): nothing carries over from one frame to the next, so frames render
   in parallel and in any order.
   The timing, easing and motion helpers (seg, kf, ease*, spring, ring, arcPt, jump, take, onTwos, boil seeds) are ported
   from ClaudeAnimationBase's src/core.js (MIT, John Heibel), and so is its approach: hand-drawn linework that "boils" 12
   times a second, acted changes with anticipation and overshoot, follow-through on springs, additive light for anything
   that shines, a paper grain over the whole frame. p5.brush is replaced by Canvas 2D so a 45 s film renders on a CPU. */
const W = 1080, H = 1920, FPS = 30, BOIL = 12, TAU = Math.PI * 2;
let g = null;                                         /* the 2D context everything draws into */
const INK = '#2a1a22';

/* ---------- maths and timing (all pure functions of t) ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeIn = x => Math.pow(clamp(x), 3);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIO = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = (x, s = 1.9) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const elasticOut = x => { x = clamp(x); return x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (TAU / 3)) + 1; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const frac = x => x - Math.floor(x);
const wob = (t, f = 1, ph = 0) => Math.sin((t * f + ph) * TAU);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const smooth01 = (a, b, x) => ease((x - a) / (b - a));
/* keyframes: kf(t, [[t0, v0], [t1, v1], ...], easeFn); values may be numbers or arrays */
function kf(t, keys, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb] = keys[i], k = (keys[i][2] || e)((t - a) / (b - a));
    return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
  }
  return keys[keys.length - 1][1];
}
function mixCol(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), c = i => Math.round(lerp((pa >> i) & 255, (pb >> i) & 255, clamp(k)));
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}
const rgba = (hex, a) => { const p = parseInt(hex.slice(1), 16); return `rgba(${p >> 16},${(p >> 8) & 255},${p & 255},${a})`; };
/* a damped wobble kicked at t0 (follow-through, settles); ring = one kick per event */
const spring = (t, t0, k = 6, w = 18) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
const ring = (t, evs, k = 6, w = 18) => evs.reduce((s, e) => s + spring(t, e, k, w), 0);
/* hold drawings on twos (15 a second at 30 fps) */
const onTwos = t => Math.floor(t * 15 + 1e-6) / 15;
const arcPt = (p0, p1, h, k) => [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - h * 4 * k * (1 - k)];
/* deterministic camera shake that changes 24 times a second */
const shakeXY = (t, amt) => { const f = Math.floor(t * 24); return [(hash(f * 1.7) - .5) * 2 * amt, (hash(f * 2.3 + 9) - .5) * 2 * amt]; };
/* smooth noise in 1D (sum of sines), for wind, drift, handheld */
const noise1 = (t, s = 0) => .5 * Math.sin(t * 1.13 + s * 3.1) + .3 * Math.sin(t * 2.37 + s * 1.7) + .2 * Math.sin(t * 4.11 + s * 5.3);

/* ---------- boil: a seeded random stream per element, re-drawn 12 times a second ---------- */
let BOILN = 0, RND = null;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function boilSeed(key) { RND = mulberry(strHash(key + '|' + BOILN)); }
const jit = a => (RND() * 2 - 1) * a;

/* ---------- paths ---------- */
/* the current transform's scale (to keep line weights and boil in screen pixels) */
const curScale = () => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };
/* a smooth closed (or open) path through points: quadratic curves through the midpoints */
function smoothPath(P, closed = true) {
  const p = new Path2D(), n = P.length;
  if (n < 3) { p.moveTo(P[0][0], P[0][1]); for (const q of P) p.lineTo(q[0], q[1]); if (closed) p.closePath(); return p; }
  if (closed) {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(P[n - 1], P[0]);
    p.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], q = m(a, b); p.quadraticCurveTo(a[0], a[1], q[0], q[1]); }
    p.closePath();
  } else {
    p.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < n - 1; i++) { const a = P[i], b = P[i + 1], q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.quadraticCurveTo(a[0], a[1], q[0], q[1]); }
    p.lineTo(P[n - 1][0], P[n - 1][1]);
  }
  return p;
}
function polyPath(P, closed = true) { const p = new Path2D(); p.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) p.lineTo(P[i][0], P[i][1]); if (closed) p.closePath(); return p; }
/* boiled copy of a point list: each vertex wobbles by `px` screen pixels */
function boilPts(P, px) { if (!px) return P; const a = px / curScale(); return P.map(q => [q[0] + jit(a), q[1] + jit(a)]); }

/* shape(points, options): one painted shape. fill (colour or gradient), ink (outline colour, null = none), lw (outline in
   screen px at scale 1; it grows only with the square root of the zoom), boil (vertex wobble in screen px), sharp (corners
   instead of curves), shade(path) draws inside the shape (clipped): shadow planes, rim light, texture. Returns the Path2D. */
function shape(P, o = {}) {
  const pts = boilPts(P, o.boil ?? 1.1), path = o.sharp ? polyPath(pts, o.closed !== false) : smoothPath(pts, o.closed !== false);
  if (o.alpha != null) { g.save(); g.globalAlpha *= o.alpha; }
  if (o.fill) { g.fillStyle = o.fill; g.fill(path); }
  if (o.shade) { g.save(); g.clip(path); o.shade(path); g.restore(); }
  if (o.ink !== null) inkPath(path, o.lw ?? 4, o.ink || INK);
  if (o.alpha != null) g.restore();
  return path;
}
function inkPath(path, lw = 4, col = INK) {
  const sc = curScale();
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = lw * Math.pow(sc, .55) / sc; g.stroke(path);
}
/* an open ink line through points (brows, folds, ropes) */
function inkLine(P, lw = 3, col = INK, boil = 1) { inkPath(smoothPath(boilPts(P, boil), false), lw, col); }
/* a tapered ribbon along a path, as one closed outline (scarves, strands, limbs) */
function ribbon(P, w0, w1 = w0) {
  const n = P.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / Math.max(1, n - 1)) / 2;
    L.push([P[i][0] - dy / d * w, P[i][1] + dx / d * w]); R.push([P[i][0] + dy / d * w, P[i][1] - dx / d * w]);
  }
  return L.concat(R.reverse());
}
function ellPts(cx, cy, rx, ry, n = 24, rot = 0) { const p = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
function rrPts(x, y, w, h, r) {
  const p = [], c = (cx, cy, a0) => { for (let i = 0; i <= 3; i++) { const a = a0 + i / 3 * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  c(x + w - r, y + r, -Math.PI / 2); c(x + w - r, y + h - r, 0); c(x + r, y + h - r, Math.PI / 2); c(x + r, y + r, Math.PI); return p;
}
const rot2 = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* ---------- light ---------- */
/* glow(x, y, r, colour, a): ADDS light (sun, burner, rim). Draw before whatever stands in front of the light. */
function glow(x, y, r, col = '#ffc766', a = 1) {
  if (a <= 0 || r < 1) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(col, .55 * a)); gr.addColorStop(.25, rgba(col, .3 * a)); gr.addColorStop(.6, rgba(col, .08 * a)); gr.addColorStop(1, rgba(col, 0));
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
/* a linear gradient helper */
function lin(x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([s, c]) => gr.addColorStop(s, c)); return gr; }

/* ---------- camera ---------- */
/* cam = {x, y, z, r}: world point (x, y) at the screen centre, zoom z, roll r. A layer with parallax p (0 = at infinity,
   1 = the action plane, > 1 = foreground) pans p times as far and zooms toward the camera's zoom by p. */
let CAM = { x: W / 2, y: H / 2, z: 1, r: 0 };
function setCam(c, p = 1) {
  const z = Math.max(.05, lerp(1, c.z, Math.min(1.6, p)) * (p > 1 ? 1 + (p - 1) * .15 : 1));
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W / 2, H / 2); g.rotate(c.r || 0); g.scale(z, z); g.translate(-(W / 2 + (c.x - W / 2) * p), -(H / 2 + (c.y - H / 2) * p));
}
function toScreen(x, y, c = CAM) { const p = rot2([(x - c.x) * c.z, (y - c.y) * c.z], c.r || 0); return [W / 2 + p[0], H / 2 + p[1]]; }
function screenSpace() { g.setTransform(1, 0, 0, 1, 0, 0); }

/* ---------- full-frame effects (screen space) ---------- */
function vignette(a = .5, inner = .45) {
  const gr = g.createRadialGradient(W / 2, H * .46, H * inner * .5, W / 2, H * .5, H * .78);
  gr.addColorStop(0, 'rgba(20,8,24,0)'); gr.addColorStop(1, `rgba(20,8,24,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
/* a colour grade over everything painted so far: mode = 'soft-light' | 'multiply' | 'screen' | 'overlay' | 'color' */
function grade(col, a, mode = 'soft-light') { if (a <= 0) return; g.save(); g.globalCompositeOperation = mode; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
function flash(k, col = '#fff6e0') { if (k > .005) { g.save(); g.globalAlpha = clamp(k); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); } }
/* iris: everything outside a circle in colour */
function iris(cx, cy, r, col = '#140a18') {
  g.save(); g.fillStyle = col; g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, Math.max(0, r), 0, TAU, true); g.fill('evenodd'); g.restore();
}
/* brush wipe (ClaudeAnimationBase timeline.js): fat ragged strokes cover the frame (p 0 → .5) then drag off (.5 → 1). */
function brushWipe(p, cols = ['#3a1f3c', '#5a2e4e'], dir = 1) {
  if (p <= 0 || p >= 1) return;
  g.save(); g.translate(W / 2, H / 2); g.rotate(-.18 * dir); g.scale(dir, 1); g.translate(-W / 2, -H / 2);
  const n = 7, bh = (H + 600) / n + 40;
  for (let i = 0; i < n; i++) {
    boilSeed('wipe' + i);
    const y0 = -300 + i * (H + 600) / n, d = [0, .14, .06, .18, .1, .03, .12][i];
    const q = p < .5 ? easeOut(clamp((p * 2 - d) / (1 - d))) : ease(clamp(((p - .5) * 2 - d) / (1 - d)));
    const x0 = p < .5 ? -400 : lerp(-400, W + 500, q), x1 = p < .5 ? lerp(-400, W + 500, q) : W + 500;
    if (x1 - x0 < 30) continue;
    const pts = [], rag = k => 40 + 60 * hash(i * 31 + k) + jit(10);
    for (let k = 0; k <= 8; k++) pts.push([lerp(x0, x1, k / 8), y0 + Math.sin(k * .9 + i) * 16 + jit(5)]);
    for (let k = 1; k < 9; k++) pts.push([x1 + rag(k) - 40, y0 + bh * k / 9]);
    for (let k = 8; k >= 0; k--) pts.push([lerp(x0, x1, k / 8), y0 + bh + Math.sin(k * .8 + i * 2) * 16 + jit(5)]);
    if (p >= .5) for (let k = 8; k > 0; k--) pts.push([x0 - rag(k + 20) + 40, y0 + bh * k / 9]);
    g.fillStyle = cols[i % 2]; g.fill(polyPath(pts));
    g.strokeStyle = rgba('#ffe0b0', .08); g.lineWidth = 3;
    for (let k = 0; k < 5; k++) { const yy = y0 + bh * (k + .5) / 5 + jit(4); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1 - 30, yy + jit(6)); g.stroke(); }
  }
  g.restore();
}

/* ---------- paper and grain (made once, multiplied over every frame) ---------- */
let PAPER = null;
function makePaper() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), r = mulberry(11);
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H, rr = 140 + r() * 420, gr = c.createRadialGradient(x, y, 0, x, y, rr), a = .05 * r();
    gr.addColorStop(0, `rgba(150,115,80,${a})`); gr.addColorStop(1, 'rgba(150,115,80,0)'); c.fillStyle = gr; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
  }
  c.lineWidth = 1;
  for (let i = 0; i < 2600; i++) {
    const x = r() * W, y = r() * H, l = 5 + r() * 22, a = r() * TAU; c.strokeStyle = `rgba(110,85,60,${.04 + r() * .06})`;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
  }
  const id = c.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { if (r() < .5) { const v = r() * r() * 30; d[i] -= v; d[i + 1] -= v; d[i + 2] -= v * 1.1; } }
  c.putImageData(id, 0, 0);
  return cv;
}
function paper(a = .55) { if (!PAPER) PAPER = makePaper(); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.drawImage(PAPER, 0, 0); g.restore(); }

/* an offscreen canvas pool (for depth-of-field layers, the rewind, the end card's backdrop) */
const OFFS = {};
function offscreen(key, w = W, h = H) { if (!OFFS[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; OFFS[key] = c; } return OFFS[key]; }
/* draw fn into an offscreen layer, then composite it with a CSS filter (blur for depth of field, grade) */
function layer(key, fn, filter = 'none', alpha = 1) {
  const cv = offscreen(key), keep = g; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  try { fn(); } finally { g = keep; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.filter = filter; g.drawImage(cv, 0, 0); g.restore();
}
