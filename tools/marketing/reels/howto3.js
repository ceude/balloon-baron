/* The third explainer (REELS[15]): "why is a balloon basket still made of wicker?". Built like howto2.js (slammed
   words, a cut on a spoken word every one or two seconds with a zoom punch, word-synced captions, real gameplay at the
   end) on howto.js's blueprint helpers, which howto3.html loads first. New here: wicker woven in code (stakes and
   weavers going over and under, which can bend), carbon twill and brushed aluminium swatches, a rattan chair, a basket
   landing that hits, tips and slides, metal / wood / wicker baskets dropped side by side, a craftsman weaving in a
   patch and a cutaway of a basket. The script is the user's voiceover (Gemini TTS), howto3-script.txt.
     HOLD="Wicker.=0.75,walls?=0.65" MINPAUSE=0.35 TEMPO=1.08 python3 howto_prep.py <vo.wav> <raw> howto3-words.js howto3-script.txt HOWTO3
     PAGE=howto3.html node render.js <raw> <out> 15;  REELS_JS=noads.js,howto-words.js,howto.js,howto3-words.js,howto3.js node sfx.js …;
     tiktok_mix.py <silent.mp4> <raw>/voice.wav <sfx.wav> <out.mp4> 0.35
   Only what the narrator says is drawn: no weights, prices or dates beyond "well over a century" (drawn as 100+). */
const W3 = (w, after = 0) => { w = w.toLowerCase().replace(/[^a-z0-9']/g, ''); const x = HOWTO3_WORDS.find(v => v[0].toLowerCase().replace(/[^a-z0-9']/g, '') === w && v[1] >= after - .01); if (!x) throw new Error('word ' + w); return x[1]; };
const W3E = (w, after = 0) => { const s = W3(w, after); return HOWTO3_WORDS.find(v => v[1] === s)[2]; };
const E3 = HOWTO3_VO_END + .1, TOT3 = E3 + 2.1;
const CARD3 = { from: W3('balloon', 51) - .1, to: E3 - .1 };
/* the cuts, each on a word */
const S3 = [
  ['hook', 0], ['year', W3('2026')], ['still', W3('still')], ['carbon', W3('not')], ['alu', W3('not', 5.5)], ['wicker', W3('wicker', 6.9)],
  ['chair', W3('the', 7.6)], ['why', W3("here's")], ['plane', W3('a', 11)], ['descend', W3('it', 13)], ['speed', W3('sometimes')],
  ['hit', W3('and', 16.8)], ['tip', W3('tips')], ['metal', W3('metal')], ['knees', W3('send')], ['wood', W3('wood')],
  ['splinter', W3('splinter')], ['flex', W3('wicker', 26)], ['strands', W3('thousands')], ['bend', W3('each')], ['soak', W3('soak')],
  ['spring', W3('spring')], ['light', W3("it's")], ['lifts', W3('so', 34)], ['notbasket', W3('not', 36)], ['craft', W3('and', 37.3)],
  ['weave', W3('weaves')], ['hand', W3('by', 41)], ['frame', W3("there's")], ['leather', W3('padded')], ['walls', W3('but', 45)],
  ['still2', W3('still', 46)], ['century', W3('pilots')], ['over', W3('well')], ['game', W3('want')], ['game2', W3('balloon', 51)], ['end', E3],
];
const seg3 = t => { let i = 0; while (i + 1 < S3.length && t >= S3[i + 1][1]) i++; return [S3[i][0], S3[i][1], i + 1 < S3.length ? S3[i + 1][1] : TOT3]; };
const RED = '#ff4d4d', GREEN = '#7dffb0', STEEL = '#c3ccd6', LEATHER = '#9a5530', CANE_HI = '#ffd08a';

/* ---------- slammed words (howto2.js's slam, with a warm dark outline on the wicker) ---------- */
function slam3(text, y, a, t, o = {}) {
  if (t < a) return;
  const k = eOut(prog(t, a, a + .16)), s = lerp(o.from || 2.4, 1, k);
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.rotate((o.rot ?? -.03) * (1 + (1 - k) * 2)); ctx.globalAlpha = Math.min(1, (t - a) / .05);
  const size = o.size || 150; ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = `${-size * .02}px`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const w = ctx.measureText(text).width, f = Math.min(1, 900 / w); ctx.scale(f, f);
  if (o.box) { ctx.fillStyle = o.box; rrect(-w / 2 - 40, -size * .82, w + 80, size * 1.08, 24); ctx.fill(); }
  else { ctx.strokeStyle = o.edge || '#06142e'; ctx.lineWidth = size * .16; ctx.strokeText(text, 0, 0); }
  ctx.fillStyle = o.col || '#ffffff'; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function bigNum3(t, a, dur, from, to, fmt, y, col = '#ffffff', size = 190, edge = '#06142e') {
  if (t < a) return;
  const k = eOut(prog(t, a, a + dur)), v = lerp(from, to, k), p = 1 + .08 * Math.exp(-(t - a) * 10);
  ctx.save(); ctx.translate(540, y); ctx.scale(p, p); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.letterSpacing = '-4px';
  ctx.strokeStyle = edge; ctx.lineWidth = 18; ctx.lineJoin = 'round'; const s = fmt(v); ctx.strokeText(s, 0, 0); ctx.fillStyle = col; ctx.fillText(s, 0, 0);
  ctx.restore();
}
function bigX(x, y, s, k, w = 26) { drawOn(P2(p => { p.moveTo(x - s / 2, y - s / 2); p.lineTo(x + s / 2, y + s / 2); }), clamp(k * 2, 0, 1), s * 1.5, RED, w); drawOn(P2(p => { p.moveTo(x + s / 2, y - s / 2); p.lineTo(x - s / 2, y + s / 2); }), clamp(k * 2 - 1, 0, 1), s * 1.5, RED, w); }
function bigCheck(x, y, s, k) { drawOn(P2(p => { p.moveTo(x - s * .5, y); p.lineTo(x - s * .12, y + s * .38); p.lineTo(x + s * .55, y - s * .45); }), k, s * 2.2, '#4cd98a', s * .16); }

/* ---------- wicker, woven in code ---------- */
/* a cane colour: v -.5..5 varies the strand, l shifts the lightness */
const CANE = (v, l = 0) => `hsl(${33 + v * 8}, ${56 + v * 12}%, ${52 + l + v * 12}%)`;
/* one strand: a dark edge, the cane, and a soft highlight along its lit side */
function rod(pts, w, col, horiz, cap = 'butt') {
  const p = new Path2D(); pts.forEach(([x, y], k) => k ? p.lineTo(x, y) : p.moveTo(x, y));
  ctx.save(); ctx.lineCap = cap; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(46,22,6,.95)'; ctx.lineWidth = w; ctx.stroke(p);
  ctx.strokeStyle = col; ctx.lineWidth = w * .74; ctx.stroke(p);
  ctx.translate(horiz ? 0 : -w * .12, horiz ? -w * .12 : 0); ctx.strokeStyle = 'rgba(255,240,205,.45)'; ctx.lineWidth = w * .18; ctx.stroke(p);
  ctx.restore();
}
/* a woven panel: vertical stakes, horizontal weavers going over one stake and under the next. (x0, y0) is the top-left,
   cols x rows cells of c px. o.def(x, y) -> [dx, dy] bends it; o.spans(i) -> [{x1, x2, col}] sets a row's weavers (a hole,
   a new strand being woven in); o.bg false leaves the gaps transparent. */
function wicker(x0, y0, cols, rows, c, o = {}) {
  const def = o.def, P = (x, y) => { if (!def) return [x, y]; const d = def(x, y); return [x + d[0], y + d[1]]; };
  const R = mulberry32(o.seed || 5), rv = Array.from({ length: rows }, () => R() - .5), sv = Array.from({ length: cols + 1 }, () => R() - .5);
  const sw = c * .44, ww = c * .8, X = j => x0 + j * c, Y = i => y0 + (i + .5) * c, top = y0 - c * .4, bot = y0 + rows * c + c * .4;
  const line = (xa, ya, xb, yb, m) => { const pts = []; for (let k = 0; k <= m; k++) pts.push(P(lerp(xa, xb, k / m), lerp(ya, yb, k / m))); return pts; };
  if (o.bg !== false) { ctx.fillStyle = o.bg || '#24140a'; ctx.fillRect(x0 - c, y0 - c, (cols + 2) * c, (rows + 2) * c); }
  const spans = i => o.spans ? o.spans(i) : [{ x1: X(0) - c * .4, x2: X(cols) + c * .4 }];
  const SP = Array.from({ length: rows }, (_, i) => spans(i));
  const covered = (i, x) => SP[i].some(s => x > s.x1 - 2 && x < s.x2 + 2);
  /* stakes */
  for (let j = 0; j <= cols; j++) rod(line(X(j), top, X(j), bot, rows * 2), sw, CANE(sv[j] * .6, -6), false);
  /* the shadow a weaver casts on the stake it passes over */
  ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(30,14,4,.75)'; ctx.lineWidth = sw * 1.05;
  for (let i = 0; i < rows; i++) for (let j = 0; j <= cols; j++) if ((i + j) % 2 === 0 && covered(i, X(j))) { const p = line(X(j), Y(i) - ww * .68, X(j), Y(i) + ww * .68, 2); ctx.beginPath(); p.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  ctx.restore();
  /* weavers */
  for (let i = 0; i < rows; i++) for (const s of SP[i]) if (s.x2 > s.x1) rod(line(s.x1, Y(i), s.x2, Y(i), Math.max(2, Math.ceil((s.x2 - s.x1) / c * 3))), ww, s.col || CANE(rv[i]), true);
  /* where a stake passes over a weaver: the weaver darkens as it dives under, and the stake is on top */
  for (let i = 0; i < rows; i++) for (let j = 0; j <= cols; j++) {
    if ((i + j) % 2 === 0 || !covered(i, X(j))) continue;
    const sh = line(X(j) - sw * 1.3, Y(i), X(j) + sw * 1.3, Y(i), 2);
    ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(30,14,4,.4)'; ctx.lineWidth = ww * .8; ctx.beginPath(); sh.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
    rod(line(X(j), Y(i) - ww * .56, X(j), Y(i) + ww * .56, 2), sw, CANE(sv[j] * .6, -6), false);
  }
}
/* the warm close-up: a wicker wall filling the screen under a soft light, drifting */
function wickerWall(t, o = {}) {
  const c = o.c || 150, z = o.z || 1, cols = Math.ceil(W / c / z) + 6, rows = Math.ceil(H / c / z) + 3;
  ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.rotate(o.rot || 0); ctx.translate(-540 - (o.dx || 0) - (t * (o.drift ?? 14)) % (2 * c), -960 - (o.dy || 0));
  wicker(540 - cols * c / 2, 960 - rows * c / 2, cols, rows, c, { def: o.def, seed: o.seed || 7, spans: o.spans });
  ctx.restore();
  warmLight(o.dark || 0);
}
function warmLight(dark = 0) {
  const g = ctx.createRadialGradient(420, 640, 80, 540, 900, 1250); g.addColorStop(0, 'rgba(255,214,150,.18)'); g.addColorStop(.55, `rgba(30,14,4,${.2 + dark * .5})`); g.addColorStop(1, `rgba(12,6,2,${.75 + dark * .2})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function warmBg() {
  const g = ctx.createRadialGradient(540, 820, 60, 540, 960, 1300); g.addColorStop(0, '#5a3a20'); g.addColorStop(.6, '#2a180c'); g.addColorStop(1, '#120904');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* ---------- the other materials ---------- */
function swatchFrame(x, y, s, fn) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; ctx.fillStyle = '#111'; rrect(x - s / 2, y - s / 2, s, s, s * .06); ctx.fill(); ctx.restore(); ctx.save(); rrect(x - s / 2, y - s / 2, s, s, s * .06); ctx.clip(); fn(x - s / 2, y - s / 2, s); ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; rrect(x - s / 2, y - s / 2, s, s, s * .06); ctx.stroke(); ctx.restore(); }
/* carbon fibre: a 2x2 twill of glossy black tows, and a sheen across it */
function carbon(x, y, s) {
  swatchFrame(x, y, s, (x0, y0) => {
    const c = s / 14;
    for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) {
      const hz = ((i + j) & 3) < 2, cx = x0 + j * c, cy = y0 + i * c, g = hz ? ctx.createLinearGradient(cx, cy, cx, cy + c) : ctx.createLinearGradient(cx, cy, cx + c, cy);
      g.addColorStop(0, '#08090b'); g.addColorStop(.5, '#3b4049'); g.addColorStop(1, '#08090b'); ctx.fillStyle = g; ctx.fillRect(cx, cy, c + .5, c + .5);
    }
    const sh = ctx.createLinearGradient(x0, y0, x0 + s, y0 + s); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.45, 'rgba(255,255,255,.16)'); sh.addColorStop(.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = sh; ctx.fillRect(x0, y0, s, s);
  });
}
/* brushed aluminium: a cool grey gradient with fine horizontal streaks and a soft highlight band */
function aluminium(x, y, s) {
  swatchFrame(x, y, s, (x0, y0) => {
    const g = ctx.createLinearGradient(x0, y0, x0 + s, y0 + s * .3); g.addColorStop(0, '#8a9198'); g.addColorStop(.35, '#dfe4e9'); g.addColorStop(.6, '#a7aeb5'); g.addColorStop(.8, '#eef1f4'); g.addColorStop(1, '#959ca3');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, s, s);
    const R = mulberry32(21);
    for (let i = 0; i < 420; i++) { const yy = y0 + R() * s, xx = x0 + R() * s - s * .3, l = s * (.2 + R() * .8); ctx.strokeStyle = R() < .5 ? `rgba(255,255,255,${.08 + R() * .18})` : `rgba(40,46,54,${.05 + R() * .12})`; ctx.lineWidth = .8 + R() * 1.4; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + l, yy); ctx.stroke(); }
  });
}
function wickerSwatch(x, y, s) { swatchFrame(x, y, s, (x0, y0) => { const c = s / 5; wicker(x0 - c * .3, y0 - c * .2, 6, 6, c, { seed: 3 }); const g = ctx.createLinearGradient(x0, y0, x0 + s, y0 + s); g.addColorStop(0, 'rgba(255,220,160,.18)'); g.addColorStop(1, 'rgba(20,8,2,.35)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, s, s); }); }
/* a swatch landing: scale from big, a little bounce */
function landSwatch(fn, x, y, s, t, a) { if (t < a) return; const k = eBack(prog(t, a, a + .22), 1.6), sc = lerp(1.8, 1, Math.min(1, k)) * (k > 1 ? k : 1); ctx.save(); ctx.globalAlpha = Math.min(1, (t - a) / .06); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate((1 - Math.min(1, k)) * -.1); fn(0, 0, s); ctx.restore(); }

/* ---------- drawings ---------- */
const CREAM = '#fff1dc';
/* a rattan armchair, drawn on in cream, its back woven as a lattice */
function rattanChair(cx, cy, s, k) {
  const back = P2(p => { p.moveTo(cx - .55 * s, cy + .1 * s); p.bezierCurveTo(cx - 1.05 * s, cy - .5 * s, cx - .75 * s, cy - 1.2 * s, cx, cy - 1.25 * s); p.bezierCurveTo(cx + .75 * s, cy - 1.2 * s, cx + 1.05 * s, cy - .5 * s, cx + .55 * s, cy + .1 * s); p.closePath(); });
  if (k > .35) { ctx.save(); ctx.clip(back); ctx.globalAlpha = Math.min(1, (k - .35) * 2.5) * .8; ctx.strokeStyle = CANE_HI; ctx.lineWidth = 3;
    for (let d = -2.5 * s; d < 2.5 * s; d += .13 * s) { ctx.beginPath(); ctx.moveTo(cx + d, cy - 1.4 * s); ctx.lineTo(cx + d + 1.4 * s, cy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx + d, cy - 1.4 * s); ctx.lineTo(cx + d - 1.4 * s, cy); ctx.stroke(); }
    ctx.restore(); }
  drawOn(back, k * 1.5, 5 * s, CREAM, 7);
  drawOn(P2(p => { p.ellipse(cx, cy + .14 * s, .66 * s, .17 * s, 0, 0, Math.PI * 2); }), k * 1.5 - .3, 4.5 * s, CREAM, 7);
  drawOn(P2(p => { p.moveTo(cx - .66 * s, cy + .14 * s); p.lineTo(cx - .6 * s, cy + .55 * s); p.quadraticCurveTo(cx, cy + .66 * s, cx + .6 * s, cy + .55 * s); p.lineTo(cx + .66 * s, cy + .14 * s);
    p.moveTo(cx - .52 * s, cy + .6 * s); p.lineTo(cx - .56 * s, cy + .9 * s); p.moveTo(cx + .52 * s, cy + .6 * s); p.lineTo(cx + .56 * s, cy + .9 * s); p.moveTo(cx - .2 * s, cy + .64 * s); p.lineTo(cx - .2 * s, cy + .86 * s); p.moveTo(cx + .2 * s, cy + .64 * s); p.lineTo(cx + .2 * s, cy + .86 * s); }), k * 1.5 - .5, 4 * s, CREAM, 7);
  /* the arms, rolled cane */
  drawOn(P2(p => { p.moveTo(cx - .86 * s, cy - .45 * s); p.bezierCurveTo(cx - 1.05 * s, cy - .1 * s, cx - .95 * s, cy + .12 * s, cx - .66 * s, cy + .18 * s); p.moveTo(cx + .86 * s, cy - .45 * s); p.bezierCurveTo(cx + 1.05 * s, cy - .1 * s, cx + .95 * s, cy + .12 * s, cx + .66 * s, cy + .18 * s); }), k * 1.5 - .6, 2.5 * s, CREAM, 12);
}
/* a stick figure standing on footY, h tall; o.knee lights the knees */
function stickman(x, footY, h, col = INK, w = 7, o = {}) {
  const hip = footY - h * .48, knee = footY - h * .25, sh = footY - h * .8;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(x, footY - h * .9, h * .1, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, footY - h * .8); ctx.lineTo(x, hip);
  ctx.moveTo(x, sh + h * .06); ctx.lineTo(x - h * .16, hip + h * .05); ctx.moveTo(x, sh + h * .06); ctx.lineTo(x + h * .16, hip + h * .05);
  ctx.moveTo(x, hip); ctx.lineTo(x - h * .08, knee); ctx.lineTo(x - h * .1, footY); ctx.moveTo(x, hip); ctx.lineTo(x + h * .08, knee); ctx.lineTo(x + h * .1, footY); ctx.stroke();
  if (o.knee) { ctx.fillStyle = RED; ctx.globalAlpha = o.knee; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * h * .08, knee, w * 2.2, 0, 7); ctx.fill(); } }
  ctx.restore();
  return { knee, hip };
}
/* the side of a basket for the drop test: kind 'metal' | 'wood' | 'wicker'; d = damage 0..1; sq = squash (wicker) */
function testBasket(kind, cx, gy, w, h, o = {}) {
  const x0 = cx - w / 2, top = gy - h, d = o.d || 0, sq = o.sq || 0;
  ctx.save(); ctx.globalAlpha = o.a ?? 1;
  if (kind === 'metal') {
    const sh = P2(p => { p.moveTo(x0, top); p.lineTo(x0 + w, top); p.lineTo(x0 + w, gy - 46 * d - 6); p.lineTo(x0 + w - 34 * d, gy - 26 * d); p.lineTo(x0 + w - 14 * d, gy); p.lineTo(x0, gy); p.closePath(); });
    const g = ctx.createLinearGradient(x0, top, x0 + w, gy); g.addColorStop(0, '#9aa3ad'); g.addColorStop(.45, '#e3e8ee'); g.addColorStop(1, '#7d868f'); ctx.fillStyle = g; ctx.fill(sh);
    ctx.strokeStyle = '#2b3138'; ctx.lineWidth = 5; ctx.stroke(sh);
    ctx.fillStyle = '#4d555e'; for (const yy of [top + 18, gy - 18]) for (let xx = x0 + 18; xx < x0 + w - 10; xx += 38) { if (yy > gy - 40 && xx > x0 + w - 60 && d > .2) continue; ctx.beginPath(); ctx.arc(xx, yy, 4, 0, 7); ctx.fill(); }
    if (d > 0) { ctx.strokeStyle = `rgba(40,46,54,${d})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w - 70, gy - 10); ctx.lineTo(x0 + w - 40, gy - 30); ctx.lineTo(x0 + w - 62, gy - 52); ctx.moveTo(x0 + w - 50, gy - 66); ctx.lineTo(x0 + w - 28, gy - 44); ctx.stroke(); }
  } else if (kind === 'wood') {
    ctx.fillStyle = '#a8713c'; ctx.fillRect(x0, top, w, h);
    ctx.strokeStyle = '#5a3416'; ctx.lineWidth = 3; for (let xx = x0 + w / 6; xx < x0 + w - 4; xx += w / 6) { ctx.beginPath(); ctx.moveTo(xx, top); ctx.lineTo(xx, gy); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(90,52,22,.45)'; ctx.lineWidth = 1.5; const R = mulberry32(4); for (let i = 0; i < 26; i++) { const xx = x0 + R() * w, yy = top + R() * h; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 2, yy + 20 + R() * 30); ctx.stroke(); }
    ctx.strokeStyle = '#3d220c'; ctx.lineWidth = 5; ctx.strokeRect(x0, top, w, h);
    if (d > 0) { /* the crack runs down from the rim */
      const pts = [[cx + 8, top], [cx - 14, top + h * .2], [cx + 12, top + h * .38], [cx - 10, top + h * .58], [cx + 16, top + h * .78], [cx - 4, gy]], n = d * (pts.length - 1);
      ctx.strokeStyle = '#1a0c02'; ctx.lineWidth = 9; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(...pts[0]);
      for (let i = 1; i <= Math.ceil(n); i++) { const q = Math.min(1, n - i + 1); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)); }
      ctx.stroke(); ctx.strokeStyle = '#f0c89a'; ctx.lineWidth = 2; ctx.stroke();
    }
  } else {
    /* wicker: woven, and it squashes and bulges as one piece */
    const c = w / 7, rows = Math.round(h / c), def = (x, y) => { const u = clamp((gy - y) / h, 0, 1); return [(x - cx) * sq * .55 * Math.sin(Math.PI * u), sq * h * u]; };
    const P = (x, y) => { const v = def(x, y); return [x + v[0], y + v[1]]; };
    const outline = P2(p => { const pts = []; for (let k = 0; k <= 8; k++) pts.push(P(x0, gy - h * k / 8)); for (let k = 0; k <= 8; k++) pts.push(P(x0 + w * k / 8, top)); for (let k = 8; k >= 0; k--) pts.push(P(x0 + w, gy - h * k / 8)); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); });
    ctx.fillStyle = '#24140a'; ctx.fill(outline);
    ctx.save(); ctx.clip(outline); wicker(x0, top + (h - rows * c) / 2, 7, rows, c, { def, bg: false, seed: 9 }); ctx.restore();
    ctx.strokeStyle = '#3a1f08'; ctx.lineWidth = 5; ctx.stroke(outline);
    const rim = P2(p => { const pts = []; for (let k = 0; k <= 8; k++) pts.push(P(x0 - 6 + (w + 12) * k / 8, top)); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); });
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3a1f08'; ctx.lineWidth = 18; ctx.stroke(rim); ctx.strokeStyle = CANE(.1, -4); ctx.lineWidth = 12; ctx.stroke(rim);
  }
  ctx.restore();
}
/* a hand, stylised: a palm with four fingers pointing along ang and a thumb */
function handShape(x, y, ang, s, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const skin = '#e2a77e', edge = '#5a2e14';
  for (const [dy, len] of [[-.36, .78], [-.12, .9], [.12, .86], [.34, .7]]) { ctx.strokeStyle = edge; ctx.lineWidth = s * .26; ctx.beginPath(); ctx.moveTo(s * .3, dy * s); ctx.lineTo(s * (.3 + len), dy * s * 1.15); ctx.stroke(); ctx.strokeStyle = skin; ctx.lineWidth = s * .19; ctx.stroke(); }
  ctx.fillStyle = skin; ctx.strokeStyle = edge; ctx.lineWidth = s * .05; ctx.beginPath(); ctx.ellipse(0, 0, s * .55, s * .5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = edge; ctx.lineWidth = s * .28; ctx.beginPath(); ctx.moveTo(s * .1, s * .4); ctx.lineTo(s * .6, s * .62); ctx.stroke(); ctx.strokeStyle = skin; ctx.lineWidth = s * .2; ctx.stroke();
  ctx.fillStyle = 'rgba(90,46,20,.25)'; ctx.fillRect(-s * 1.4, -s * .42, s * .9, s * .84); /* the sleeve's shadow */
  ctx.fillStyle = '#3b5f8a'; ctx.strokeStyle = '#1d3048'; ctx.lineWidth = s * .05; ctx.beginPath(); ctx.roundRect(-s * 2.2, -s * .46, s * 1.75, s * .92, s * .12); ctx.fill(); ctx.stroke();
  ctx.restore();
}
/* a side-view airliner, small */
function planeShape(x, y, s, ang, k) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  drawOn(P2(p => { p.moveTo(-120, -4); p.lineTo(96, -8); p.quadraticCurveTo(138, -6, 142, 6); p.quadraticCurveTo(136, 18, 96, 18); p.lineTo(-108, 18); p.lineTo(-138, -44); p.lineTo(-116, -44); p.lineTo(-92, -4);
    p.moveTo(-10, 8); p.lineTo(-50, 40); p.lineTo(-24, 40); p.lineTo(30, 8); p.moveTo(70, -2); p.lineTo(80, -2); p.moveTo(50, -2); p.lineTo(60, -2); p.moveTo(30, -2); p.lineTo(40, -2);
    p.moveTo(-20, 18); p.lineTo(-20, 32); p.moveTo(-20, 38); p.arc(-20, 38, 6, -Math.PI / 2, Math.PI * 1.5); p.moveTo(100, 18); p.lineTo(100, 32); p.moveTo(100, 38); p.arc(100, 38, 6, -Math.PI / 2, Math.PI * 1.5); }), k, 1400, INK, 4 / s);
  ctx.restore();
}
function dust(x, y, t, t0, n = 5, s = 1) {
  if (t < t0) return;
  const d = t - t0, R = mulberry32(Math.round(t0 * 100));
  for (let i = 0; i < n; i++) { const vx = (R() - .3) * 260 * s, vy = -(40 + R() * 110) * s, r = (16 + R() * 26) * s * (1 + d * 1.6), a = Math.max(0, .55 - d * .7);
    if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#d9cbb4'; ctx.beginPath(); ctx.arc(x + vx * d, y + vy * d * (1 - d * .4), r, 0, 7); ctx.fill(); ctx.restore(); }
}
const shake3 = (t, hits, amp = 22) => { let x = 0, y = 0; for (const h of hits) { const d = t - h; if (d < 0 || d > .6) continue; const e = amp * Math.exp(-d * 9); x += e * Math.sin(d * 83); y += e * Math.cos(d * 67); } return [x, y]; };

/* ---------- the landing: a basket that hits, tips over and slides ---------- */
const L3 = { a: W3('and', 16.8), hit: W3('hits') + .05, tip: W3('tips'), fall: W3('tips') + .55, slide: W3('slides') };
function landingPose(t) {
  /* the front-bottom corner of the basket (the pivot) and the tilt */
  const gy = 1150;
  if (t < L3.hit) { const k = prog(t, L3.a - 1, L3.hit); return { px: lerp(180, 470, k), py: lerp(870, gy, k), ang: 0 }; }
  const d = t - L3.hit, px = 470 + 260 * (1 - Math.exp(-d * .9));
  const ang = .1 * Math.sin(Math.min(d, .3) / .3 * Math.PI) + 1.4 * eIn(prog(t, L3.tip, L3.fall)) - .06 * Math.exp(-(t - L3.fall) * 6) * Math.sin(Math.max(0, t - L3.fall) * 30) * (t > L3.fall ? 1 : 0);
  return { px, py: gy, ang };
}
function landingScene(t) {
  paper(t);
  const gy = 1150, P = landingPose(t), bw = 220, bh = 160;
  /* the wind */
  for (let r = 0; r < 3; r++) for (let n = 0; n < 4; n++) { const xx = ((t * 380 + n * 300 + r * 120) % 1200) - 80, yy = 520 + r * 130; ctx.save(); ctx.setLineDash([12, 9]); ctx.globalAlpha = .6; arrow(xx, yy, xx + 120, yy, BLUE, 4, 14); ctx.restore(); }
  ground(1, gy);
  /* drag marks and dust */
  if (t > L3.hit) { drawOn(P2(p => { p.moveTo(470 - bw * .3, gy + 6); p.lineTo(P.px - 20, gy + 6); p.moveTo(470 - bw * .1, gy + 14); p.lineTo(P.px - 40, gy + 14); }), 1, 600, 'rgba(242,247,255,.5)', 4); }
  ctx.save(); ctx.translate(P.px, P.py); ctx.rotate(P.ang);
  /* the envelope's lower half, its mouth and the ropes */
  const mt = -bh - 170, mw = 70;
  drawOn(P2(p => { p.moveTo(-bw / 2 - mw, mt); p.bezierCurveTo(-bw / 2 - 260, mt - 160, -bw / 2 - 360, mt - 420, -bw / 2 - 330, mt - 760); p.moveTo(-bw / 2 + mw, mt); p.bezierCurveTo(-bw / 2 + 260, mt - 160, -bw / 2 + 360, mt - 420, -bw / 2 + 330, mt - 760);
    p.moveTo(-bw / 2 - mw * .5, mt - 10); p.quadraticCurveTo(-bw / 2 - 160, mt - 300, -bw / 2 - 120, mt - 760); p.moveTo(-bw / 2 + mw * .5, mt - 10); p.quadraticCurveTo(-bw / 2 + 160, mt - 300, -bw / 2 + 120, mt - 760); }), 1, 3000, INK, 4);
  drawOn(P2(p => { p.moveTo(-bw / 2 - mw, mt); p.lineTo(-bw, -bh); p.moveTo(-bw / 2 + mw, mt); p.lineTo(0, -bh); p.rect(-bw / 2 - 26, mt + 44, 52, 34); }), 1, 800, INK, 3);
  ctx.save(); ctx.beginPath(); ctx.rect(-bw, -bh, bw, bh); ctx.clip(); wicker(-bw, -bh, 7, 5, bw / 7, { seed: 2 }); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-bw, -bh, bw, bh);
  ctx.restore();
  /* the hit and the fall: dust from the corner */
  dust(470, gy, t, L3.hit, 6, 1.2); dust(P.px - 120, gy, t, L3.fall, 7, 1.3);
  for (let k = 0; k < 5; k++) dust(P.px - 20, gy, t, L3.slide + k * .22, 2, .8);
}

/* ---------- the drop test: metal, wood and wicker side by side ---------- */
const D3 = { metal: W3('dent') - .1, wood: W3('crack') - .1, wicker: W3('wicker', 26) + .35 };
function dropTest(t, id) {
  paper(t);
  const gy = 1060, cols = [['metal', 200, D3.metal, .3], ['wood', 540, D3.wood, .3], ['wicker', 880, D3.wicker, .75]];
  ground(1, gy);
  const act = id === 'metal' ? 'metal' : id === 'wood' ? 'wood' : 'wicker';
  for (const [kind, cx, th, dur] of cols) {
    const dy = -300 * (1 - eIn(prog(t, th - dur, th))), on = kind === act, a = on ? 1 : .45;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '800 62px BC'; ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.fillStyle = kind === 'wicker' ? CANE_HI : kind === 'metal' ? STEEL : '#e0a56a'; ctx.fillText(kind.toUpperCase(), cx, 500);
    ctx.restore();
    const d = kind === 'metal' ? eOut(prog(t, th, th + .12)) : kind === 'wood' ? eOut(prog(t, th, th + .9)) : 0;
    const tau = t - th, sq = kind === 'wicker' && tau > 0 ? .2 * Math.exp(-tau * 1.7) * Math.cos(tau * 5.2) : 0;
    testBasket(kind, cx, gy + dy - (kind === 'wicker' && tau > 0 ? 0 : 0), 230, 170, { d, sq, a });
    if (t > th && t < th + .5) dust(cx, gy, t, th, 4, .8);
    /* the verdicts */
    if (kind === 'metal' && t > th) { for (let i = 0; i < 4; i++) { const ph = ((t - th) * 1.6 + i * .25) % 1; if (t - th > 2.4) break; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * a; zig(cx - 60 + i * 40, gy - 190 - ph * 160, 70, RED); ctx.restore(); } label('dents', cx, gy + 90, prog(t, th, th + .4) * a, { align: 'center', font: '700 54px Gaegu', col: RED }); }
    if (kind === 'wood' && t > th) { splinters(cx, gy - 110, t, th + .25, a); label('cracks', cx, gy + 90, prog(t, th, th + .4) * a, { align: 'center', font: '700 54px Gaegu', col: RED }); }
    if (kind === 'wicker' && t > th + .2) { label('flexes', cx, gy + 90, prog(t, th + .2, th + .6), { align: 'center', font: '700 54px Gaegu', col: GREEN }); bigCheck(cx, 650, 110, prog(t, W3('flexes') + .2, W3('flexes') + .6)); }
    if (kind !== 'wicker' && id === 'flex') bigX(cx, 650, 90, 1, 16);
  }
  /* slow motion on the wicker: a faint frame-blend look and ticks of time */
  if (id === 'flex' && t > D3.wicker - .75) { ctx.save(); ctx.globalAlpha = .5 * prog(t, D3.wicker - .75, D3.wicker - .5); ctx.font = '800 40px BC'; ctx.letterSpacing = '6px'; ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.fillText('SLOW MOTION', 1000, 420); ctx.restore(); }
}
function zig(x, y, h, col, w = 7) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(x, y + h); for (let i = 1; i <= 4; i++) ctx.lineTo(x + (i % 2 ? 14 : -14), y + h - h * i / 4); ctx.stroke(); ctx.restore(); }
function splinters(x, y, t, t0, a = 1, n = 9, s = 1) {
  if (t < t0) return;
  const d = Math.min(t - t0, 1.4), R = mulberry32(17);
  for (let i = 0; i < n; i++) { const vx = (R() - .5) * 520 * s, vy = -(150 + R() * 260) * s, sp = (R() - .5) * 14, len = (20 + R() * 34) * s;
    const xx = x + vx * d, yy = y + vy * d + 520 * d * d * s; ctx.save(); ctx.globalAlpha = a * Math.max(0, 1 - d * .6); ctx.translate(xx, yy); ctx.rotate(sp * d + i);
    ctx.fillStyle = '#c98c52'; ctx.strokeStyle = '#3d220c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(len / 2, -3); ctx.lineTo(len / 2 - 4, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
}

/* ---------- the cutaway basket ---------- */
function cutaway(t, a, id) {
  paper(t);
  const x0 = 250, x1 = 830, y0 = 700, y1 = 1150, ks = prog(t, W3('steel') - .1, W3('frame', 42) + .5), kl = prog(t, W3('padded') - .1, W3('leather') + .3), kw = prog(t, W3('walls') - .2, W3('walls') + .4);
  headline('INSIDE A BASKET', 300, prog(t, S3.find(s => s[0] === 'frame')[1], S3.find(s => s[0] === 'frame')[1] + .4), 80, BLUE);
  /* the far wall, then the near wall woven, with a cut-away corner showing the frame */
  drawOn(P2(p => { p.moveTo(x0 + 60, y0 - 50); p.lineTo(x1 + 60, y0 - 50); p.lineTo(x1 + 60, y1 - 50); p.moveTo(x0 + 60, y0 - 50); p.lineTo(x0, y0); p.moveTo(x1 + 60, y0 - 50); p.lineTo(x1, y0); p.moveTo(x1 + 60, y1 - 50); p.lineTo(x1, y1); }), 1, 2000, 'rgba(242,247,255,.5)', 3);
  const cut = P2(p => { p.moveTo(x0 + 250, y0); p.lineTo(x1, y0); p.lineTo(x1, y0 + 260); p.closePath(); });
  const wall = P2(p => { p.rect(x0, y0, x1 - x0, y1 - y0); });
  ctx.save(); ctx.clip(wall); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(x0 + 250, y0); ctx.lineTo(x1, y0 + 260); ctx.lineTo(x1, y0); ctx.closePath(); ctx.clip('evenodd');
  wicker(x0, y0, Math.ceil((x1 - x0) / 46), Math.ceil((y1 - y0) / 46), 46, { seed: 12 });
  if (kw > 0) { ctx.fillStyle = `rgba(255,208,138,${.25 * Math.sin(kw * Math.PI) + .08 * kw})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  ctx.restore();
  ctx.save(); ctx.fillStyle = 'rgba(6,20,46,.55)'; ctx.fill(cut); ctx.restore();
  /* the steel frame: uprights and rails, drawn on */
  drawOn(P2(p => { for (const x of [x0 + 300, x0 + 450, x1 - 14]) { p.moveTo(x, y0 + 8); p.lineTo(x, y0 + 250 * (x - x0 - 250) / (x1 - x0 - 250)); } p.moveTo(x0 + 262, y0 + 14); p.lineTo(x1 - 8, y0 + 14); }), ks, 900, STEEL, 9);
  drawOn(P2(p => { p.moveTo(x0 + 14, y0 + 8); p.lineTo(x0 + 14, y1 - 8); p.lineTo(x1 - 14, y1 - 8); p.lineTo(x1 - 14, y0 + 8); }), ks, 1800, 'rgba(195,204,214,.75)', 7, [18, 12]);
  drawOn(cut, 1, 1400, INK, 3, [10, 8]);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 250, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y0 + 260); ctx.stroke();
  /* the padded leather rim */
  if (kl > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, kl * 2); const g = ctx.createLinearGradient(0, y0 - 34, 0, y0 + 22); g.addColorStop(0, '#c07a4a'); g.addColorStop(.5, LEATHER); g.addColorStop(1, '#5a2e14'); ctx.fillStyle = g; rrect(x0 - 16, y0 - 34, (x1 - x0 + 32) * eOut(kl), 56, 28); ctx.fill(); ctx.strokeStyle = 'rgba(255,230,200,.7)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(x0 + 10, y0 - 6); ctx.lineTo(x0 + (x1 - x0) * eOut(kl), y0 - 6); ctx.stroke(); ctx.restore(); }
  leader(x0 + 450, y0 + 120, 760, 560, 'steel frame', ks, { col: STEEL });
  leader(x0 + 80, y0 - 10, 150, 560, 'padded leather rim', kl, { col: '#e8a77a' });
  if (kw > 0) leader(x0 + 160, y1 - 120, 160, 1250, 'walls: wicker', kw, { col: CANE_HI });
  if (id === 'walls') slam3('BUT THE WALLS?', 470, W3('but', 45) - .05, t, { size: 110, col: '#ffffff' });
}

/* ---------- the scale: a light basket, the people heavier ---------- */
function scaleScene(t, a) {
  paper(t);
  const k = prog(t, a, a + .5), tilt = .2 * eOut(prog(t, a + .3, a + .9)), px = 540, py = 620, L = 300;
  drawOn(P2(p => { p.moveTo(px, py); p.lineTo(px, 1100); p.moveTo(px - 140, 1100); p.lineTo(px + 140, 1100); p.moveTo(px - 30, py - 20); p.lineTo(px + 30, py - 20); p.lineTo(px, py + 20); p.closePath(); }), k, 1200, INK, 6);
  const lx = px - L * Math.cos(tilt), ly = py - L * Math.sin(tilt), rx = px + L * Math.cos(tilt), ry = py + L * Math.sin(tilt);
  drawOn(P2(p => { p.moveTo(lx, ly); p.lineTo(rx, ry); }), k, 700, INK, 8);
  for (const [x, y, s] of [[lx, ly, -1], [rx, ry, 1]]) {
    drawOn(P2(p => { p.moveTo(x, y); p.lineTo(x - 110, y + 230); p.moveTo(x, y); p.lineTo(x + 110, y + 230); p.moveTo(x - 140, y + 230); p.quadraticCurveTo(x, y + 290, x + 140, y + 230); p.closePath(); }), k, 1100, INK, 5);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(lx - 70, ly + 140, 140, 90); ctx.clip(); wicker(lx - 70, ly + 140, 5, 3, 28, { seed: 6 }); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(lx - 70, ly + 140, 140, 90);
  for (const dx of [-60, 0, 60]) stickman(rx + dx, ry + 236, 170, INK, 6);
  label('basket', lx, ly + 340, prog(t, a + .3, a + .7), { align: 'center', font: '700 52px Gaegu', col: CANE_HI });
  label('people', rx, ry + 340, prog(t, a + .4, a + .8), { align: 'center', font: '700 52px Gaegu', col: BLUE });
}

/* ---------- the scenes ---------- */
async function scene3(t, f) {
  const [id, a, b] = seg3(t), d = t - a;
  const zp = 1 + .07 * Math.exp(-d * 9);
  ctx.save(); ctx.translate(540, 960); ctx.scale(zp, zp); ctx.translate(-540, -960);
  if (id === 'hook' || id === 'year' || id === 'still') {
    /* the extreme close-up of the weave, light moving across it */
    wickerWall(t, { c: id === 'hook' ? 190 : id === 'year' ? 150 : 120, rot: -.06, drift: 30, dark: id === 'hook' ? 0 : .25 });
    if (id === 'hook') { slam3('WHY', 760, -.2, t, { size: 170, col: '#ffffff', edge: '#2a1404' }); slam3('WICKER?', 940, W3('basket') - .15, t, { size: 200, col: CANE_HI, edge: '#2a1404' }); }
    else if (id === 'year') { slam3('IN', 700, a - .05, t, { size: 110, col: '#ffffff', edge: '#2a1404' }); slam3('2026', 960, a, t, { size: 280, col: CANE_HI, edge: '#2a1404', rot: -.05 }); }
    else { slam3('STILL', 800, a, t, { size: 160, col: '#ffffff', edge: '#2a1404' }); slam3('WICKER?', 980, W3('wicker') - .1, t, { size: 200, col: CANE_HI, edge: '#2a1404' }); }
  } else if (id === 'carbon' || id === 'alu' || id === 'wicker') {
    warmBg();
    const tC = W3E('fibre') - .1, tA = W3E('aluminium') - .1;
    if (id === 'carbon') { landSwatch(carbon, 540, 900, 520, t, a); slam3('CARBON FIBRE', 470, a, t, { size: 110, edge: '#1a0c04' }); bigX(540, 900, 420, prog(t, tC, tC + .2)); }
    if (id === 'alu') { carbon(230, 520, 220); bigX(230, 520, 180, 1, 16); landSwatch(aluminium, 600, 1000, 480, t, a); slam3('ALUMINIUM', 690, a, t, { size: 110, edge: '#1a0c04' }); bigX(600, 1000, 380, prog(t, tA, tA + .2)); }
    if (id === 'wicker') {
      carbon(230, 470, 200); bigX(230, 470, 160, 1, 14); aluminium(850, 470, 200); bigX(850, 470, 160, 1, 14);
      landSwatch(wickerSwatch, 540, 1000, 540, t, a);
      slam3('WICKER.', 1360, a + .05, t, { size: 170, col: CANE_HI, edge: '#1a0c04', rot: -.06 });
    }
  } else if (id === 'chair') {
    wickerWall(t, { c: 90, drift: 10, dark: 1 }); ctx.fillStyle = 'rgba(18,9,3,.62)'; ctx.fillRect(0, 0, W, H);
    slam3('SAME WOVEN CANE', 400, a, t, { size: 100, col: CANE_HI, edge: '#1a0c04', rot: 0, from: 1.6 });
    rattanChair(540, 960, 300, prog(t, a + .1, W3('chair') + .2));
    label("grandmother's chair", 540, 1330, prog(t, W3("grandmother's") - .1, W3('chair') + .3), { align: 'center', font: '700 60px Gaegu', col: CREAM });
  } else if (id === 'why') {
    wickerWall(t, { c: 220, drift: 40, dark: .45, rot: .05 });
    slam3("HERE'S", 820, a, t, { size: 130, col: '#ffffff', edge: '#1a0c04' }); slam3('WHY.', 1000, W3('why') - .05, t, { size: 230, col: '#1a0c04', box: CANE_HI, rot: -.06 });
  } else if (id === 'plane') {
    paper(t);
    headline('NOT LIKE A PLANE', 300, prog(t, a, a + .4), 84, BLUE);
    const gy = 1100, k = eIO(prog(t, a, W3E('plane') - .1)), px = lerp(180, 700, k), py = k < .75 ? lerp(620, gy - 44, k / .75) : gy - 44;
    drawOn(P2(p => { p.moveTo(120, gy); p.lineTo(960, gy); for (let x = 160; x < 940; x += 90) { p.moveTo(x, gy + 22); p.lineTo(x + 44, gy + 22); } }), prog(t, a, a + .5), 1600, INK, 4);
    drawOn(P2(p => { p.moveTo(180, 620); p.lineTo(570, gy - 44); }), prog(t, a, a + .5), 700, 'rgba(143,208,255,.6)', 3, [14, 12]);
    planeShape(px, py, 1.2, k < .75 ? .12 : 0, 1);
    bigX(px + 20, py - 10, 260, prog(t, W3E('plane') - .15, W3E('plane') + .1));
  } else if (id === 'descend' || id === 'speed') {
    paper(t);
    if (id === 'descend') headline('WITH THE WIND', 300, prog(t, a, a + .4), 90, BLUE);
    const gy = 1250; ground(1, gy);
    for (let r = 0; r < 3; r++) for (let n = 0; n < 4; n++) { const xx = ((t * 300 + n * 300 + r * 120) % 1200) - 80, yy = 700 + r * 170; ctx.save(); ctx.setLineDash([12, 9]); ctx.globalAlpha = .75; arrow(xx, yy, xx + 120, yy, BLUE, 4, 14); ctx.restore(); }
    const q = prog(t, S3[9][1] - .3, L3.a + .4), bx = lerp(220, 820, q), by = lerp(520, 980, q);
    drawOn(P2(p => { p.moveTo(220, 520 + 140); p.lineTo(820, 980 + 140); }), prog(t, S3[9][1], S3[9][1] + .7), 800, 'rgba(255,210,122,.6)', 4, [16, 12]);
    balloonBP(bx, by, 80, 1);
    if (id === 'speed') { ctx.save(); ctx.fillStyle = 'rgba(6,20,46,.6)'; rrect(200, 300, 680, 260, 30); ctx.fill(); ctx.restore(); bigNum3(t, W3('fifteen') - .05, .5, 0, 15, v => Math.round(v) + ' km/h', 490, '#ffd27a', 170); }
    arrow(120, 1180, 360, 1180, '#ffd27a', 8, 30); label('wind', 240, 1160, prog(t, S3[9][1] + .2, S3[9][1] + .6), { align: 'center', font: '700 50px Gaegu', col: '#ffd27a' });
  } else if (id === 'hit' || id === 'tip') {
    const [sx, sy] = shake3(t, [L3.hit, L3.fall], 26);
    ctx.save(); ctx.translate(sx, sy); landingScene(t); ctx.restore();
    if (t > L3.hit) slam3('HITS', 420, L3.hit, t, { size: 130, col: '#ffffff' });
    if (t > L3.tip) slam3('TIPS', 560, L3.tip, t, { size: 130, col: '#ffd27a' });
    if (t > L3.slide) slam3('SLIDES', 700, L3.slide, t, { size: 130, col: BLUE });
  } else if (id === 'metal' || id === 'wood' || id === 'flex') {
    const [sx, sy] = shake3(t, [D3.metal, D3.wood], 14);
    ctx.save(); ctx.translate(sx, sy); dropTest(t, id); ctx.restore();
  } else if (id === 'knees') {
    /* the shock: up through the metal floor and the legs into the knees */
    paper(t);
    headline('METAL: THE SHOCK', 300, prog(t, a, a + .4), 84, '#ff8a8a');
    const gy = 1150, ts = W3('shock') - .1, tk = W3('knees') - .1;
    ground(1, gy);
    /* the basket as a section, so the legs show */
    const x0 = 290, x1 = 790, top = 840;
    ctx.save(); ctx.fillStyle = 'rgba(195,204,214,.16)'; ctx.fillRect(x0, top, x1 - x0, gy - top); ctx.restore();
    drawOn(P2(p => { p.moveTo(x0, top); p.lineTo(x0, gy); p.lineTo(x1, gy); p.lineTo(x1, top); }), 1, 1600, STEEL, 9);
    const kn = prog(t, tk - .1, tk + .2) * (.75 + .25 * Math.sin(t * 20));
    stickman(540, gy - 10, 600, INK, 9, { knee: kn });
    for (let i = 0; i < 4; i++) { const ph = clamp((t - ts) * 1.3 - i * .18, 0, 1); if (ph <= 0 || ph >= 1) continue; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); zig(470 + i * 45, gy - 20 - ph * 260, 80, RED, 8); ctx.restore(); }
    if (t > tk) { slam3('KNEES', 470, tk, t, { size: 140, col: '#ffffff', box: '#e8262c', rot: -.06 }); }
  } else if (id === 'splinter') {
    /* close on the wood: the crack opens, splinters fly */
    paper(t);
    headline('WOOD: IT SPLINTERS', 300, prog(t, a, a + .4), 84, '#ff8a8a');
    testBasket('wood', 540, 1150, 560, 420, { d: 1 });
    splinters(540, 880, t, a + .05, 1, 16, 2);
    slam3('CRACK.', 620, a, t, { size: 140, col: '#ffffff', box: '#8a4a1c', rot: -.05 });
  } else if (id === 'strands' || id === 'bend' || id === 'soak' || id === 'spring') {
    /* the close-up: every strand bends a little, the impact spreads and fades, then it springs back */
    const ti = W3('impact') - .1, tsp = W3('spring') + .05, cx = 540, cy = 920;
    const def = (x, y) => {
      let dx = 0, dy = 0;
      if (id === 'bend' || id === 'strands') { const k = id === 'bend' ? .6 + .4 * prog(t, a, a + .3) : .25; dy += k * 7 * Math.sin(x * .02 + t * 6 + y * .004); dx += k * 4 * Math.sin(y * .02 + t * 5); }
      if (id === 'soak' && t > ti) { const tau = t - ti, r = Math.hypot(x - cx, y - cy) + 1, wv = Math.exp(-((r - tau * 900) ** 2) / 9000) * 18 * Math.exp(-tau * 2.2); dx += (x - cx) / r * wv; dy += (y - cy) / r * wv + 16 * Math.exp(-(r * r) / 60000) * Math.exp(-tau * 3); }
      if (id === 'spring') { const tau = t - tsp, sq = tau < 0 ? .1 : .1 * Math.exp(-tau * 3) * Math.cos(tau * 13); dy += (y - cy) * -sq; dx += (x - cx) * sq * .5; }
      return [dx, dy];
    };
    wickerWall(t, { c: 130, drift: 0, def, dark: .15, seed: 8 });
    if (id === 'strands') { slam3('THOUSANDS', 520, a, t, { size: 150, col: CANE_HI, edge: '#1a0c04' }); slam3('OF STRANDS', 680, a + .3, t, { size: 110, col: '#ffffff', edge: '#1a0c04' }); }
    if (id === 'bend') slam3('EACH BENDS A LITTLE', 520, a, t, { size: 96, col: '#ffffff', box: 'rgba(26,12,4,.82)', rot: 0, from: 1.5 });
    if (id === 'soak') { const k = eIn(prog(t, a - .1, ti)); arrow(cx, 300 + k * 420, cx, 470 + k * 420, '#ff7a4a', 22, 70); if (t > ti) slam3('SOAKS IT UP', 520, ti, t, { size: 120, col: '#ffffff', box: 'rgba(26,12,4,.82)', rot: 0, from: 1.5 }); }
    if (id === 'spring') { slam3('SPRINGS BACK', 520, a + .1, t, { size: 120, col: '#1a0c04', box: GREEN, rot: -.04 }); bigCheck(540, 1130, 160, prog(t, W3('shape') - .2, W3('shape') + .3)); }
  } else if (id === 'light') {
    scaleScene(t, a);
    slam3('LIGHT.', 470, W3('light') - .05, t, { size: 150, col: CANE_HI });
  } else if (id === 'lifts' || id === 'notbasket') {
    paper(t);
    if (id === 'lifts') {
      const q = eIO(prog(t, a, b + .5));
      balloonBP(540, 860 - q * 160, 230, prog(t, a, a + .6));
      for (const dx of [-26, 0, 26]) stickman(540 + dx, 860 - q * 160 + 1.6 * 230 - 4, 96, INK, 4);
      arrow(860, 1150, 860, 860 - q * 160, GREEN, 12, 40);
      slam3('LIFTS PEOPLE,', 380, W3('lifts') - .05, t, { size: 120 });
    } else {
      /* what the balloon lifts: mostly people, a little basket */
      const k = eOut(prog(t, a, a + .5)), y = 860, x0 = 140, w = 800, wb = 120;
      ctx.save(); ctx.fillStyle = 'rgba(143,208,255,.85)'; ctx.fillRect(x0 + wb, y, (w - wb) * k, 130); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y, wb, 130); ctx.clip(); wicker(x0, y, 4, 4, 34, { seed: 4 }); ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x0, y, w, 130);
      for (let i = 0; i < 6; i++) stickman(x0 + wb + 80 + i * 110, y + 112, 96, '#06142e', 5);
      label('basket', x0 + wb / 2, y + 200, prog(t, a + .2, a + .6), { align: 'center', font: '700 48px Gaegu', col: CANE_HI });
      label('people', x0 + wb + (w - wb) / 2, y + 200, prog(t, a + .3, a + .7), { align: 'center', font: '700 48px Gaegu', col: BLUE });
      headline('WHAT IT LIFTS', 700, prog(t, a, a + .3), 80, INK);
      slam3('NOT BASKET.', 450, a, t, { size: 140, col: '#ffffff', box: '#e8262c', rot: -.05 });
    }
  } else if (id === 'craft' || id === 'weave' || id === 'hand') {
    /* a worn hole in the wall, and a new strand woven in over and under, row by row */
    const c = 130, cols = 10, rows = 16, gx = 540 - cols * c / 2, gy = 960 - rows * c / 2, X = j => gx + j * c, h0 = 6, h1 = 10, j0 = 3, j1 = 7;
    const t0 = W3('weaves') - .1, t1 = W3('hand') + .2, prow = (h1 - h0 + 1) * clamp((t - t0) / (t1 - t0), 0, 1);
    const wornK = prog(t, W3('wears') - .1, W3('out') + .1);
    let tip = null;
    const spans = i => {
      const full = [{ x1: X(0) - c * .4, x2: X(cols) + c * .4 }];
      if (i < h0 || i > h1 || wornK < .4) return full;
      const out = [{ x1: X(0) - c * .4, x2: X(j0) - c * .15 }, { x1: X(j1) + c * .15, x2: X(cols) + c * .4 }];
      const r = i - h0;
      if (prow > r) { const q = Math.min(1, prow - r), x2 = lerp(X(j0) - c * .5, X(j1) + c * .5, q); out.push({ x1: X(j0) - c * .5, x2, col: '#f4d9a2' }); if (q < 1) tip = [x2, gy + (i + .5) * c]; }
      return out;
    };
    wicker(gx, gy, cols, rows, c, { spans, seed: 11 }); warmLight(.1);
    if (wornK > 0) { ctx.save(); ctx.globalAlpha = wornK; ctx.strokeStyle = 'rgba(255,208,138,.8)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.strokeRect(X(j0) - c * .6, gy + h0 * c - 10, (j1 - j0) * c + c * 1.2, (h1 - h0 + 1) * c + 20); ctx.restore(); }
    label('worn out', 540, gy + h0 * c - 40, prog(t, W3('wears') - .1, W3('out') + .2), { align: 'center', font: '700 58px Gaegu', col: CANE_HI });
    /* the hands: one feeds the strand at its tip, one holds the wall */
    const ha = prog(t, W3('craftsman') - .2, W3('craftsman') + .3);
    if (ha > 0) {
      const [hx, hy] = tip || (prow >= h1 - h0 + 1 ? [X(j1) + c * .5, gy + (h1 + .5) * c] : [X(j0) - c * .5, gy + (h0 + .5) * c]);
      handShape(hx + 40, hy + 26, Math.PI + .25, 70, ha);
      handShape(X(j0) - c * 1.5, gy + (h0 + 2.5) * c, -.2, 66, ha * .95);
    }
    if (id === 'craft') slam3('A CRAFTSMAN', 400, W3('craftsman') - .05, t, { size: 120, col: '#ffffff', edge: '#1a0c04' });
    if (id === 'weave') slam3('WEAVES A NEW PATCH', 400, a, t, { size: 96, col: CANE_HI, box: 'rgba(26,12,4,.82)', rot: 0, from: 1.5 });
    if (id === 'hand') slam3('BY HAND.', 400, a, t, { size: 150, col: '#1a0c04', box: CANE_HI, rot: -.05 });
  } else if (id === 'frame' || id === 'leather' || id === 'walls') {
    cutaway(t, a, id);
  } else if (id === 'still2') {
    wickerWall(t, { c: 170, drift: 30, dark: .2, rot: -.05 });
    slam3('STILL', 800, a - .05, t, { size: 170, col: '#ffffff', edge: '#1a0c04' });
    slam3('WICKER.', 1000, W3('wicker', 46.5) - .05, t, { size: 220, col: '#1a0c04', box: CANE_HI, rot: -.06 });
  } else if (id === 'century' || id === 'over') {
    wickerWall(t, { c: 110, drift: 12, dark: .75, rot: .04 });
    slam3('PILOTS HAVE TRUSTED IT', 480, S3.find(s => s[0] === 'century')[1], t, { size: 84, col: '#ffffff', rot: 0, from: 1.4, edge: '#1a0c04' });
    bigNum3(t, W3('pilots') + .2, 1.6, 0, 100, v => Math.round(v) + (v > 99.5 ? '+' : ''), 900, CANE_HI, 300, '#1a0c04');
    slam3('YEARS', 1080, W3('century') - .05, t, { size: 150, col: '#ffffff', edge: '#1a0c04' });
  } else if (id === 'game') {
    /* the game: the fleet, then a landing */
    await shot('empire', f, HT(a), { start: 10, zoom: [[HT(a), 1.35, .5, .62], [HT(a) + 18, 1.15, .5, .55]] });
    slam3('RUN A WHOLE FLEET', 520, a + .05, t, { size: 104, col: '#ffffff', box: 'rgba(6,20,46,.8)', rot: 0, from: 1.6 });
  } else if (id === 'game2') {
    await shot('land', f, HT(a), { start: 6, zoom: [[HT(a), 1.2, .35, .7], [HT(a) + 18, 1.35, .32, .78]] });
  } else {
    const dd = t - E3;
    await shot('empire', f, HT(E3), { speed: .6, hand: 0, zoom: [[HT(E3), 1.3, .5, .5]], filter: `blur(${Math.min(14, dd * 60)}px) brightness(${1 - Math.min(.45, dd * 2)})` });
    endCard3(t, E3 + .1);
  }
  ctx.restore();
  blink(f, HT(a), .25);
}

/* ---------- the store card and the end card (the narrator's words: free on the App Store) ---------- */
function storeCard3(t, card) {
  if (t < card.from || t > card.to + .4) return;
  const kin = eOut(prog(t, card.from, card.from + .35)), kout = eIn(prog(t, card.to, card.to + .35)), y = 1290 + (1 - kin) * 260 + kout * 260, a = kin * (1 - kout);
  ctx.save(); ctx.globalAlpha = a;
  const x = 150, w = 780, h = 200;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.fillStyle = 'rgba(255,255,255,.97)'; rrect(x, y, w, h, 40); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(x + 28, y + 28, 144, 144, 32); ctx.clip(); ctx.drawImage(ICON, x + 28, y + 28, 144, 144); ctx.restore();
  ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = '800 44px Inter'; ctx.fillText('Balloon Baron:', x + 196, y + 82); ctx.fillText('Cappadocia', x + 196, y + 132);
  ctx.font = '500 28px Inter'; ctx.fillStyle = '#777'; ctx.fillText('Simulation · Free', x + 196, y + 172);
  ctx.fillStyle = '#e9eef6'; rrect(x + w - 168, y + 72, 132, 60, 30); ctx.fill(); ctx.fillStyle = '#0a66ff'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('GET', x + w - 102, y + 114);
  ctx.restore();
}
function endCard3(t, a) {
  if (t < a) return;
  const k = eBack(prog(t, a, a + .32), 1.9), d = t - a;
  ctx.save(); ctx.translate(540, 720); ctx.scale(k, k); ctx.rotate((1 - Math.min(1, k)) * .12);
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20; ctx.fillStyle = '#000'; rrect(-190, -190, 380, 380, 86); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(-190, -190, 380, 380, 86); ctx.clip(); ctx.drawImage(ICON, -190, -190, 380, 380); ctx.restore();
  ctx.restore();
  const line = (txt, y, font, col, at) => { if (d < at) return; const q = eOut(prog(d, at, at + .25)); ctx.save(); ctx.globalAlpha = q; ctx.translate(0, (1 - q) * 30); ctx.font = font; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 24; ctx.fillText(txt, 540, y, 780); ctx.restore(); };
  line('Balloon Baron', 1050, '900 116px Inter', '#ffffff', .18);
  line('Cappadocia', 1132, '700 62px Inter', '#ffd9a0', .26);
  line('Free on the App Store', 1250, '800 60px Inter', '#ffffff', .45);
}
function captions3(t) {
  if (t >= E3) return;
  const L = HOWTO3_WORDS, i = L.findIndex((w, k) => t >= w[1] - .04 && (k === L.length - 1 ? t < w[2] + .3 : t < L[k + 1][1] - .04) && t < w[2] + .5);
  if (i < 0) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?:]$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i)), size = 72, y = t >= CARD3.from - .1 && t < CARD3.to + .5 ? 1210 : 1440;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0]), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), sc = Math.min(1, 820 / tot);
  ctx.translate(505, y); ctx.scale(sc, sc);
  let x = -tot / 2;
  words.forEach((w, j) => { ctx.strokeStyle = '#1a0c04'; ctx.lineWidth = size * .22; ctx.strokeText(w, x, size * .35); ctx.fillStyle = c[j] === i ? '#ffc46a' : '#ffffff'; ctx.fillText(w, x, size * .35); x += ws[j] + sp; });
  ctx.restore();
}

REELS[15] = {
  frames: HT(TOT3),
  grain: .03,
  async draw(f) {
    const t = f / FPS;
    await scene3(t, f);
    storeCard3(t, CARD3);
    captions3(t);
  },
};

/* ======================= sound (sfx.js) ======================= */
{
  const s = [[0, 'amb', { len: HT(E3) }]], diag = ['plane', 'descend', 'metal', 'knees', 'splinter', 'light', 'lifts', 'notbasket', 'frame'];
  for (const [id, a] of S3.slice(1)) {
    if (id === 'end') continue;
    s.push([HT(a), 'whoosh', { short: 1, g: .3 }]);
    if (diag.includes(id)) s.push([HT(a), 'pencil', { len: 20 }]);
  }
  const at = (w, after = 0) => HT(W3(w, after));
  s.push([0, 'boom', { g: .7 }], [HT(W3('basket') - .15), 'kick', { g: .6 }]);                                /* the hook */
  s.push([at('2026'), 'boom', { g: .9 }]); for (let k = 0; k < 5; k++) s.push([at('2026') + k * 3, 'uitick', { g: .35 }]);
  s.push([at('wicker') - 3, 'kick', { g: .6 }]);
  s.push([at('not'), 'kick', { g: .6 }], [HT(W3E('fibre') - .1), 'buzz', { g: .35 }]);                      /* the swatches */
  s.push([at('not', 5.5), 'kick', { g: .6 }], [HT(W3E('aluminium') - .1), 'buzz', { g: .35 }]);
  s.push([at('wicker', 6.9), 'boom', { g: 1 }], [at('wicker', 6.9) + 2, 'tock', { g: .6 }]);
  s.push([at("here's"), 'kick', { g: .6 }], [HT(W3('why') - .05), 'boom', { g: .8 }]);
  s.push([at('a', 11) + 6, 'whoosh', { g: .3 }], [HT(W3E('plane') - .15), 'buzz', { g: .3 }]);
  for (let k = 0; k < 5; k++) s.push([at('fifteen') + k * 3, 'uitick', { g: .4 }]); s.push([HT(W3('fifteen') + .5), 'pop', { g: .5 }]);
  /* the landing: the thud, the fall on its side, the scrape */
  s.push([HT(L3.hit), 'boom', { g: 1 }], [HT(L3.hit), 'kick', { g: .8 }], [HT(L3.fall), 'kick', { g: .9 }], [HT(L3.fall), 'snare', { g: .25 }]);
  s.push([HT(L3.slide), 'pencil', { len: 28, g: 1.6 }]);
  /* metal clangs, wood cracks, wicker creaks */
  s.push([HT(D3.metal), 'build', { g: 1.1 }], [HT(D3.metal), 'kick', { g: .6 }], [HT(W3('shock')), 'buzz', { g: .35 }], [HT(W3('knees') - .1), 'boom', { g: .8 }]);
  s.push([HT(D3.wood), 'snare', { g: .9 }], [HT(D3.wood), 'clap', { g: .6 }], [HT(D3.wood), 'kick', { g: .5 }], [at('splinter'), 'snare', { g: .7 }]);
  for (let k = 0; k < 6; k++) s.push([at('splinter') + 2 + k * 2, 'tick', { g: .5 }]);
  s.push([HT(D3.wicker), 'kick', { g: .55 }]);
  for (let k = 0; k < 12; k++) s.push([HT(D3.wicker) + 2 + k * (k < 6 ? 2 : 3), 'tock', { g: .5 - k * .03 }]);   /* the creak, slowly */
  s.push([HT(W3('flexes') + .2), 'ding', { g: .5 }]);
  s.push([at('thousands'), 'shimmer', { g: .4 }]);
  for (let k = 0; k < 8; k++) s.push([at('each') + k * 4, 'tock', { g: .35 }]);
  s.push([HT(W3('impact') - .1), 'kick', { g: .8 }]);
  for (let k = 0; k < 8; k++) s.push([HT(W3('spring') + .05) + k * 3, 'tock', { g: .45 - k * .04 }]); s.push([HT(W3('shape') - .1), 'ding', { g: .45 }]);
  s.push([HT(W3('light') - .05), 'pop', { g: .6 }], [HT(W3('lifts') - .05), 'shimmer', { g: .4 }], [at('not', 36), 'boom', { g: .8 }]);
  s.push([HT(W3('craftsman') - .05), 'kick', { g: .5 }]);
  for (let r = 0; r < 6; r++) s.push([HT(W3('weaves') - .1 + r * (W3('hand') + .3 - W3('weaves')) / 6), 'tick', { g: .5 }]);
  s.push([at('by', 41), 'boom', { g: .8 }]);
  s.push([HT(W3('steel') - .1), 'build', { g: .6 }], [HT(W3('padded')), 'pop', { g: .5 }], [HT(W3('but', 45)), 'kick', { g: .6 }]);
  s.push([HT(W3('still', 46) - .05), 'kick', { g: .6 }], [HT(W3('wicker', 46.5) - .05), 'boom', { g: 1 }]);
  for (let k = 0; k < 8; k++) s.push([HT(W3('well') - .1) + k * 4, 'uitick', { g: .4 }]); s.push([HT(W3('century') - .05), 'ding', { g: .5 }]);
  s.push([HT(CARD3.from), 'whoosh', { short: 1, g: .3 }], [HT(CARD3.from + .3), 'pop', { g: .5 }]);
  s.push([HT(E3 + .1), 'boom', { g: .9 }], [HT(E3 + .1), 'pop'], [HT(E3 + .1) + 3, 'shimmer', { g: .5 }], [HT(E3 + .55), 'uicoin', { g: .6 }]);
  REELS[15].sfx = s;
}
