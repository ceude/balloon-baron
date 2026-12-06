/* "From One Basket": the Instagram mini-series (BIBLE.md, SCRIPTS.md). The cast drawn in code in Victor Smugg's style
   (lib.js rival()): half-body cut-outs that stand in front of the game's real footage, with blinks, a few expressions
   and mouth flaps driven by the loudness of their own voice line (tts.py writes the envelopes).
   Loaded by series.html after lib.js, reels.js and noads.js (shot(), cap(), backdrop()) and the episode timeline
   (ep<n>.js, EP). render.js in this folder drives it. W x H = 1080 x 1920, 30 fps.
   Instagram's safe zone: nothing that must be read above y 250, below y 1520 or right of x 930. */

/* ---------- the cast ---------- */
const CAST = {
  leo: { name: 'LEO', col: '#ff6b5a' },
  chloe: { name: 'CHLOE', col: '#3fe0cf' },
  victor: { name: 'VICTOR', col: '#d2a8ff' },
  hez: { name: 'HEZARFEN', col: '#ffc35a' },
};
let VOICE = {};
/* how open the mouth is for `who` at frame f: the voice line's loudness, a little smoothed */
function talkOf(who, f) {
  for (const l of EP.lines) {
    if (l.who !== who) continue;
    const v = VOICE[l.id]; if (!v) continue;
    const i = f - l.at; if (i < 0 || i >= v.frames) continue;
    const a = v.env[i] || 0, b = v.env[Math.max(0, i - 1)] || 0;
    return clamp(a * .7 + b * .3, 0, 1);
  }
  return 0;
}
const speaking = (who, f) => EP.lines.some(l => l.who === who && VOICE[l.id] && f >= l.at && f < l.at + VOICE[l.id].frames);
/* a blink every few seconds, each character on their own rhythm (0..1, closed at 1) */
function blinkOf(f, seed) {
  const per = 88 + seed * 23, ph = (f + seed * 41) % per;
  return ph < 5 ? [0.5, 1, 1, .6, .2][ph] : 0;
}

/* Leo and Chloe share one drawer; P sets the look, e the moment.
   e: { talk 0..1, blink 0..1, smile -1 (sad)..1, brow -1 (set, determined)..1 (worried), shock 0..1, look -1..1, lookY,
        tilt (rad), t (s), hand: [x, y] in head units (a hand resting there, e.g. on a basket rim) }.
   Head radius 100·s at (cx, cy), like rival(). */
const LEO_P = {
  skin: ['#ffe0c4', '#f2b48e', '#cf8664'], hair: ['#6b3a1e', '#3e2010'], jacket: ['#2f5394', '#16284e'], jacket2: '#1d3566', trim: '#c9d6f0',
  scarf: ['#ff5a46', '#c8261c'], iris: '#5a3a1e', style: 'leo',
};
const CHLOE_P = {
  skin: ['#ffe4d0', '#f4bea0', '#d48e72'], hair: ['#8a3420', '#4e180c'], jacket: ['#f0b63a', '#b8800e'], jacket2: '#c99018', trim: '#fff1c8',
  scarf: ['#2ad4c4', '#0e8c84'], iris: '#2f6a4a', style: 'chloe',
};
function person(cx, cy, s, P, e = {}) {
  const t = e.t || 0, tk = e.talk || 0, sh = e.shock || 0, sm = e.smile ?? .3, br = e.brow || 0, look = e.look ?? 0, lookY = e.lookY || 0;
  const girl = P.style === 'chloe';
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s * 100, s * 100); ctx.rotate(e.tilt || 0);
  if (e.part === 'hand') { if (e.hand) armHand(P, e.hand); ctx.restore(); return; }
  let g;
  /* long hair behind (Chloe) */
  if (girl) {
    g = ctx.createLinearGradient(0, -1.2, 0, 2); g.addColorStop(0, P.hair[0]); g.addColorStop(1, P.hair[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-1.02, -.3); ctx.bezierCurveTo(-1.25, .6, -1.25, 1.5, -1.0, 2.05); ctx.quadraticCurveTo(0, 2.25, 1.0, 2.05);
    ctx.bezierCurveTo(1.25, 1.5, 1.25, .6, 1.02, -.3); ctx.closePath(); ctx.fill();
  }
  /* jacket */
  g = ctx.createLinearGradient(-2, 1, 2, 3); g.addColorStop(0, P.jacket[0]); g.addColorStop(1, P.jacket[1]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2.2, 3.3); ctx.bezierCurveTo(-2.1, 1.95, -1.6, 1.4, -.55, 1.2); ctx.lineTo(.55, 1.2); ctx.bezierCurveTo(1.6, 1.4, 2.1, 1.95, 2.2, 3.3); ctx.closePath(); ctx.fill();
  /* seams, pockets */
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = .04;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 1.45, 1.55); ctx.quadraticCurveTo(sd * 1.6, 2.4, sd * 1.5, 3.3); ctx.stroke(); }
  ctx.fillStyle = P.jacket2; for (const sd of [-1, 1]) { rrect(sd > 0 ? .55 : -1.25, 2.2, .7, .5, .08); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.12)'; for (const sd of [-1, 1]) { rrect(sd > 0 ? .55 : -1.25, 2.2, .7, .12, .05); ctx.fill(); }
  if (!girl) { /* Leo's zip and brass buttons on the pocket flaps */
    ctx.strokeStyle = '#c9a04a'; ctx.lineWidth = .035; ctx.beginPath(); ctx.moveTo(0, 1.6); ctx.lineTo(0, 3.3); ctx.stroke();
    ctx.fillStyle = '#e8c070'; for (const x of [-.9, .9]) { ctx.beginPath(); ctx.arc(x, 2.3, .05, 0, 7); ctx.fill(); }
  } else { /* Chloe's buttons */
    ctx.fillStyle = '#7a4a0a'; for (const y of [2.15, 2.6, 3.05]) { ctx.beginPath(); ctx.arc(.18, y, .055, 0, 7); ctx.fill(); }
  }
  /* collar */
  for (const sd of [-1, 1]) {
    ctx.fillStyle = P.jacket2; ctx.beginPath(); ctx.moveTo(sd * .5, 1.12); ctx.lineTo(sd * 1.05, 1.38); ctx.lineTo(sd * .78, 1.9); ctx.lineTo(sd * .25, 1.55); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.trim; ctx.globalAlpha = .35; ctx.lineWidth = .03; ctx.stroke(); ctx.globalAlpha = 1;
  }
  /* neck */
  ctx.fillStyle = P.skin[2]; ctx.fillRect(-.3, .72, .6, .55);
  /* the scarf: wrapped round the neck, one end hanging and moving in the wind */
  const wv = Math.sin(t * 3.1) * .08 + Math.sin(t * 5.3) * .04;
  g = ctx.createLinearGradient(-1, .8, 1, 1.4); g.addColorStop(0, P.scarf[0]); g.addColorStop(1, P.scarf[1]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-.72, .95); ctx.quadraticCurveTo(0, .72, .72, .95); ctx.quadraticCurveTo(.82, 1.25, .62, 1.42); ctx.quadraticCurveTo(0, 1.58, -.62, 1.42); ctx.quadraticCurveTo(-.82, 1.25, -.72, .95); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = .035; ctx.beginPath(); ctx.moveTo(-.66, 1.18); ctx.quadraticCurveTo(0, 1.3, .66, 1.18); ctx.stroke();
  const tx0 = girl ? .3 : -.35, sd = girl ? 1 : -1;
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(tx0 - .2, 1.35); ctx.lineTo(tx0 + .2, 1.35);
  ctx.quadraticCurveTo(tx0 + .28 + wv, 1.9, tx0 + .24 + sd * .1 + wv * 2, 2.55); ctx.lineTo(tx0 - .16 + sd * .1 + wv * 2, 2.6); ctx.quadraticCurveTo(tx0 - .2 + wv, 1.9, tx0 - .2, 1.35); ctx.fill();
  /* fringe on the end */
  ctx.strokeStyle = P.scarf[1]; ctx.lineWidth = .03;
  for (let i = 0; i < 5; i++) { const x = lerp(tx0 - .16, tx0 + .24, i / 4) + sd * .1 + wv * 2, y = lerp(2.6, 2.55, i / 4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + wv * .5, y + .14); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = .025; for (const y of [2.2, 2.32]) { ctx.beginPath(); ctx.moveTo(tx0 - .18 + wv * 1.6, y); ctx.lineTo(tx0 + .22 + wv * 1.6, y - .01); ctx.stroke(); }
  /* ears */
  for (const s2 of [-1, 1]) { ctx.fillStyle = P.skin[1]; ctx.beginPath(); ctx.ellipse(s2 * .9, .1, .15, .23, s2 * .2, 0, 7); ctx.fill(); }
  if (girl) { ctx.fillStyle = '#ffd25a'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * .93, .36, .05, 0, 7); ctx.fill(); } }
  /* head: younger, rounder than Victor's; Chloe's chin a little finer */
  const chin = girl ? .97 : 1.0, jaw = girl ? .58 : .66;
  const head = new Path2D(); head.moveTo(0, -1.0); head.bezierCurveTo(.6, -1.0, .92, -.6, .92, -.05); head.bezierCurveTo(.92, .5, jaw, chin, 0, chin); head.bezierCurveTo(-jaw, chin, -.92, .5, -.92, -.05); head.bezierCurveTo(-.92, -.6, -.6, -1.0, 0, -1.0);
  g = ctx.createRadialGradient(.3, -.3, .1, .1, 0, 1.3); g.addColorStop(0, P.skin[0]); g.addColorStop(.62, P.skin[1]); g.addColorStop(1, P.skin[2]);
  ctx.fillStyle = g; ctx.fill(head);
  ctx.save(); ctx.clip(head);
  ctx.fillStyle = girl ? 'rgba(255,110,120,.3)' : 'rgba(255,120,100,.2)'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * .5, .34, .2, .12, 0, 0, 7); ctx.fill(); }
  if (!girl) { ctx.fillStyle = 'rgba(150,80,50,.35)'; for (const [x, y] of [[-.52, .2], [-.42, .26], [-.58, .3], [.5, .22], [.42, .28], [.58, .3]]) { ctx.beginPath(); ctx.arc(x, y, .022, 0, 7); ctx.fill(); } }
  ctx.fillStyle = 'rgba(255,215,160,.45)'; ctx.fillRect(.8, -1, .2, 2); /* warm rim from the sunrise */
  ctx.restore();
  /* hair */
  g = ctx.createLinearGradient(-1, -1.3, 1, -.3); g.addColorStop(0, P.hair[0]); g.addColorStop(1, P.hair[1]);
  ctx.fillStyle = g;
  if (!girl) {
    /* Leo: messy, a fringe of tufts falling over the forehead */
    ctx.beginPath(); ctx.moveTo(-.95, .0); ctx.bezierCurveTo(-1.08, -.8, -.6, -1.3, .05, -1.3); ctx.bezierCurveTo(.7, -1.3, 1.1, -.85, .95, .0);
    ctx.lineTo(.86, -.38); ctx.lineTo(.7, -.46); ctx.lineTo(.62, -.3); ctx.lineTo(.42, -.56); ctx.lineTo(.3, -.36); ctx.lineTo(.12, -.6); ctx.lineTo(-.04, -.38); ctx.lineTo(-.24, -.62); ctx.lineTo(-.36, -.4); ctx.lineTo(-.58, -.58); ctx.lineTo(-.7, -.34); ctx.lineTo(-.86, -.42); ctx.closePath(); ctx.fill();
    /* a few tufts sticking up, moving with the wind */
    for (const [x, a] of [[-.3, -.4], [.05, .1], [.35, .5]]) { ctx.beginPath(); ctx.moveTo(x - .14, -1.22); ctx.quadraticCurveTo(x + Math.sin(t * 4 + a) * .05, -1.5, x + .2 + Math.sin(t * 4 + a) * .06, -1.42); ctx.quadraticCurveTo(x + .1, -1.3, x + .14, -1.2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,200,150,.35)'; ctx.lineWidth = .05; ctx.beginPath(); ctx.moveTo(-.4, -1.15); ctx.quadraticCurveTo(.1, -1.27, .6, -1.05); ctx.stroke();
  } else {
    /* Chloe: a side-swept fringe over long hair */
    ctx.beginPath(); ctx.moveTo(-.98, .2); ctx.bezierCurveTo(-1.1, -.8, -.6, -1.32, .05, -1.3); ctx.bezierCurveTo(.75, -1.3, 1.1, -.8, .98, .2);
    ctx.bezierCurveTo(.9, -.3, .75, -.55, .5, -.62); ctx.bezierCurveTo(.1, -.5, -.3, -.42, -.62, -.2); ctx.bezierCurveTo(-.8, -.1, -.9, .0, -.98, .2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,150,.4)'; ctx.lineWidth = .05; ctx.beginPath(); ctx.moveTo(-.5, -1.1); ctx.quadraticCurveTo(.2, -1.28, .7, -.95); ctx.stroke();
    /* a strand loose in the wind */
    ctx.strokeStyle = P.hair[0]; ctx.lineWidth = .06; ctx.beginPath(); ctx.moveTo(.88, -.2); ctx.quadraticCurveTo(1.1 + Math.sin(t * 3) * .08, .2, 1.05 + Math.sin(t * 3.4) * .12, .6); ctx.stroke();
  }
  /* brows: worried (up in the middle) or set (down in the middle) */
  ctx.strokeStyle = P.hair[1]; ctx.lineCap = 'round'; ctx.lineWidth = girl ? .07 : .1;
  const by = -.42 - sh * .16;
  for (const s2 of [-1, 1]) {
    const inner = by - br * .1 + (br < 0 ? -br * .0 : 0), outer = by + br * .06;
    ctx.beginPath(); ctx.moveTo(s2 * .62, outer + .02); ctx.quadraticCurveTo(s2 * .42, Math.min(inner, outer) - .1, s2 * .16, inner + (br < 0 ? -br * .14 : 0)); ctx.stroke();
  }
  /* eyes, with lids for blinks and a softer, wider look than Victor's */
  const bl = e.blink || 0;
  for (const s2 of [-1, 1]) {
    const ex = s2 * .37, ey = -.17, rw = lerp(.15, .18, sh), rh = lerp(.15, .2, sh) * (1 - bl);
    if (rh < .02) { ctx.strokeStyle = '#3a2418'; ctx.lineWidth = .05; ctx.beginPath(); ctx.moveTo(ex - rw, ey + .02); ctx.quadraticCurveTo(ex, ey + .07, ex + rw, ey + .02); ctx.stroke(); continue; }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, rw, rh, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rw, rh, 0, 0, 7); ctx.clip();
    const px = ex + look * .06, py = ey + lookY * .05 + .01;
    ctx.fillStyle = P.iris; ctx.beginPath(); ctx.arc(px, py, .1, 0, 7); ctx.fill();
    ctx.fillStyle = '#140a06'; ctx.beginPath(); ctx.arc(px, py, .055, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - .03, py - .035, .03, 0, 7); ctx.fill();
    /* the upper lid comes down a little when sad or set */
    const lid = clamp((br < 0 ? -br * .35 : 0) + (sm < 0 ? -sm * .2 : 0) + bl * .2, 0, .6);
    if (lid > .01) { ctx.fillStyle = P.skin[1]; ctx.fillRect(ex - .25, ey - rh - .02, .5, rh * 2 * lid + .02); }
    ctx.restore();
    ctx.strokeStyle = '#2a160c'; ctx.lineWidth = girl ? .05 : .035;
    ctx.beginPath(); ctx.ellipse(ex, ey, rw, rh, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    if (girl) { ctx.lineWidth = .03; for (const k of [0, 1]) { const a = Math.PI * (1.1 + k * .12) * (s2 > 0 ? 1 : 1); const xx = ex + s2 * rw * .95, yy = ey - rh * .4 - k * .06; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + s2 * .07, yy - .05); ctx.stroke(); } }
  }
  /* nose */
  ctx.strokeStyle = 'rgba(150,80,55,.7)'; ctx.lineWidth = .045; ctx.beginPath(); ctx.moveTo(.03, -.02); ctx.quadraticCurveTo(.12, .18, -.02, .22); ctx.stroke();
  /* mouth: a smile or a frown at rest, opening with the voice */
  const my = .5, mw = girl ? .2 : .24;
  if (tk > .06 || sh > .05) {
    const open = Math.max(tk, sh * .8), mh = .05 + open * .2;
    ctx.fillStyle = '#5a1a20'; ctx.beginPath(); ctx.moveTo(-mw, my); ctx.quadraticCurveTo(0, my - .03 - sm * .03, mw, my);
    ctx.quadraticCurveTo(mw * .7, my + mh * 1.5, 0, my + mh * 1.5 + sm * .02); ctx.quadraticCurveTo(-mw * .7, my + mh * 1.5, -mw, my); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-mw, my - .05, mw * 2, .08); ctx.fillStyle = '#e0606a'; ctx.beginPath(); ctx.ellipse(0, my + mh * 1.4, mw * .55, mh * .5, 0, 0, 7); ctx.fill(); ctx.restore();
    if (girl) { ctx.strokeStyle = '#c84a5e'; ctx.lineWidth = .035; ctx.beginPath(); ctx.moveTo(-mw, my); ctx.quadraticCurveTo(0, my - .05, mw, my); ctx.stroke(); }
  } else {
    ctx.strokeStyle = girl ? '#c4485c' : '#8a3a2e'; ctx.lineWidth = girl ? .06 : .055;
    ctx.beginPath(); ctx.moveTo(-mw, my - sm * .06); ctx.quadraticCurveTo(0, my + sm * .12, mw, my - sm * .06); ctx.stroke();
  }
  ctx.restore();
}
/* a hand resting on something (a basket rim), with its sleeve from the shoulder; drawn in a second pass
   (e.part = 'hand') after whatever it rests on */
function armHand(P, hand) {
  /* fingers curled over the rim: four rounded knuckles and a cuff of the sleeve just below */
  const [hx, hy] = hand;
  ctx.fillStyle = P.jacket[1]; rrect(hx - .24, hy + .1, .48, .22, .06); ctx.fill();
  const g = ctx.createLinearGradient(0, hy - .12, 0, hy + .14); g.addColorStop(0, P.skin[0]); g.addColorStop(1, P.skin[2]);
  ctx.fillStyle = g;
  for (let i = 0; i < 4; i++) { rrect(hx - .22 + i * .11, hy - .12 + Math.abs(i - 1.5) * .02, .1, .26, .05); ctx.fill(); }
  ctx.strokeStyle = 'rgba(120,60,40,.45)'; ctx.lineWidth = .018;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(hx - .2 + i * .11, hy - .02); ctx.lineTo(hx - .14 + i * .11, hy - .02); ctx.stroke(); }
}
const leo = (cx, cy, s, e) => person(cx, cy, s, LEO_P, e);
const chloe = (cx, cy, s, e) => person(cx, cy, s, CHLOE_P, e);

/* Victor: lib.js rival() as he is, plus blinks */
function victor(cx, cy, s, e = {}) {
  rival(cx, cy, s, e);
  const bl = e.blink || 0; if (bl < .3 || (e.laugh || 0) > .5) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s * 100, s * 100); ctx.rotate((e.tilt || 0) + (e.laugh || 0) * Math.sin((e.t || 0) * 18) * .03);
  for (const sd of [-1, 1]) {
    const ex = sd * .38, ey = -.2;
    ctx.fillStyle = '#e09a74'; ctx.beginPath(); ctx.ellipse(ex, ey, .21, .16 * bl, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a2a28'; ctx.lineWidth = .045; ctx.beginPath(); ctx.moveTo(ex - .19, ey + .03); ctx.quadraticCurveTo(ex, ey + .08, ex + .19, ey + .03); ctx.stroke();
  }
  ctx.restore();
}

/* Hezarfen: the game's own portrait (the prototype's HEZ_AV, viewBox 0..100), as a cut-out without the round frame,
   with blinks and a mouth that opens under the moustache. Head centre (50, 45) at (cx, cy), head radius 100·s. */
const HEZ = [
  ['#f6ead6', 'M28 76 C10 68 1 46 4 24 C12 38 20 45 33 49 Z'], ['#f6ead6', 'M72 76 C90 68 99 46 96 24 C88 38 80 45 67 49 Z'],
  ['#dcc39a', 'M28 78 C14 72 7 58 7 42 C15 52 23 56 35 58 Z'], ['#dcc39a', 'M72 78 C86 72 93 58 93 42 C85 52 77 56 65 58 Z'],
  ['s#c9ad80', 'M9 30 C15 40 22 45 31 49 M91 30 C85 40 78 45 69 49 M8 48 C15 55 23 58 33 60 M92 48 C85 55 77 58 67 60', 1],
  ['#7e1b28', 'M14 100 C17 81 32 72 50 72 C68 72 83 81 86 100 Z'], ['#6c1622', 'M14 100 C17 81 32 72 50 72 L50 100 Z'],
  ['s#e8b04a', 'M50 73 L43 100 M50 73 L57 100', 2.6], ['s#e8b04a', 'M37 75 C43 81 57 81 63 75', 2.4],
  ['#b9784f', 'M47.5 58 h5 a3 3 0 0 1 3 3 v9 a3 3 0 0 1 -3 3 h-5 a3 3 0 0 1 -3 -3 v-9 a3 3 0 0 1 3 -3 Z'],
  ['#d59468', 'M34 44 C34 31 41 25 50 25 C59 25 66 31 66 44 C66 56 59 66 50 66 C41 66 34 56 34 44 Z'],
  ['rgba(200,134,91,.55)', 'M50 25 C59 25 66 31 66 44 C66 56 59 66 50 66 Z'],
  ['#c07d54', 'M31 46 a3 4.6 0 1 0 6 0 a3 4.6 0 1 0 -6 0 Z'], ['#b5734c', 'M63 46 a3 4.6 0 1 0 6 0 a3 4.6 0 1 0 -6 0 Z'],
  ['#2a1b14', 'M35.5 50 C36 62 42 75 50 82 C58 75 64 62 64.5 50 C60.5 56 56 58 50 58 C44 58 39.5 56 35.5 50 Z'],
  ['#3b271d', 'M50 82 C47 78 46 74 47 70 L50 72 L53 70 C54 74 53 78 50 82 Z'],
  ['mouth'],
  ['#1a110c', 'M38.5 55.5 C42.5 50.5 47 50.5 50 53 C53 50.5 57.5 50.5 61.5 55.5 C57 56.2 53 56 50 54.8 C47 56 43 56.2 38.5 55.5 Z'],
  ['#bb7a50', 'M50.5 39 L47.2 49.5 Q50 51.4 53 49.8 Z'],
  ['brows'], ['eyes'],
  ['#f6f1e7', 'M35.5 31 C35.5 13 41.5 5 50 5 C58.5 5 64.5 13 64.5 31 Z'], ['#e6ddcc', 'M50 5 C58.5 5 64.5 13 64.5 31 L50 31 Z'],
  ['#ece3d2', 'M31 33 C31 27 40 24 50 24 C60 24 69 27 69 33 C69 36.5 60 37.6 50 37.6 C40 37.6 31 36.5 31 33 Z'],
  ['s#cdbfa6', 'M33 31 C42 27.4 58 27.4 67 31 M32 34.6 C43 31 57 31 68 34.6', 1.5],
  ['#e8b04a', 'M50 27 C43.5 18 45.5 8 52.5 1 C51 11 56.5 19 50 27 Z'],
].map(([c, d, w]) => [c, d ? new Path2D(d) : null, w]);
function hezarfen(cx, cy, s, e = {}) {
  const k = s * 100 / 16, tk = e.talk || 0, bl = e.blink || 0, br = e.brow || 0;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(e.tilt || 0); ctx.scale(k, k); ctx.translate(-50, -45);
  /* the wings breathe a little */
  const flap = Math.sin((e.t || 0) * 1.6) * .6;
  for (const [c, p, w] of HEZ) {
    if (c === 'mouth') {
      const open = tk * 3.2;
      ctx.fillStyle = '#4a1a14'; ctx.beginPath(); ctx.ellipse(50, 59.4 + open * .3, 3.6, .7 + open, 0, 0, 7); ctx.fill();
      if (open > .6) { ctx.fillStyle = '#f4ece0'; ctx.fillRect(47, 58.6, 6, .9); }
      continue;
    }
    if (c === 'brows') {
      ctx.strokeStyle = '#1a110c'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(37.6, 39.4 + br * .6); ctx.lineTo(46.4, 37.6 - br * 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(53.6, 37.6 - br * 1.2); ctx.lineTo(62.4, 39.4 + br * .6); ctx.stroke();
      continue;
    }
    if (c === 'eyes') {
      if (bl > .5) { ctx.strokeStyle = '#1a110c'; ctx.lineWidth = 1; for (const x of [42.5, 57.5]) { ctx.beginPath(); ctx.moveTo(x - 3.5, 43.2); ctx.quadraticCurveTo(x, 44.6, x + 3.5, 43.2); ctx.stroke(); } continue; }
      ctx.fillStyle = '#fff'; for (const x of [42.5, 57.5]) { ctx.beginPath(); ctx.moveTo(x - 3.5, 43.2); ctx.quadraticCurveTo(x, 41, x + 3.5, 43.2); ctx.quadraticCurveTo(x, 44.6, x - 3.5, 43.2); ctx.fill(); }
      ctx.fillStyle = '#1a110c'; const lx = (e.look || 0) * 1.2; for (const x of [42.8, 57.4]) { ctx.beginPath(); ctx.arc(x + lx, 43, 1.6, 0, 7); ctx.fill(); }
      continue;
    }
    const wing = /^(#f6ead6|#dcc39a|s#c9ad80)$/.test(c);
    if (wing) { ctx.save(); ctx.translate(50, 60); ctx.scale(1 + flap * .03, 1 - flap * .02); ctx.translate(-50, -60); }
    if (c[0] === 's') { ctx.strokeStyle = c.slice(1); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(p); }
    else { ctx.fillStyle = c; ctx.fill(p); }
    if (wing) ctx.restore();
  }
  ctx.beginPath(); ctx.arc(50, 29.5, 3.4, 0, 7); ctx.fillStyle = '#b8263a'; ctx.fill(); ctx.strokeStyle = '#e8b04a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

/* ---------- baskets and balloons ---------- */
/* a wicker basket, centre x, rim top y, width w, height h. kind 'leo': worn, two patches (grandfather's);
   'victor': dark wicker, purple suede rim with gold piping. */
function basket(x, y, w, h, kind = 'leo') {
  const V = kind === 'victor';
  ctx.save();
  const x0 = x - w / 2, nb = .93;
  const body = new Path2D(); body.moveTo(x0, y); body.lineTo(x0 + w, y); body.lineTo(x + w * nb / 2, y + h); body.lineTo(x - w * nb / 2, y + h); body.closePath();
  let g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
  if (V) { g.addColorStop(0, '#2a160e'); g.addColorStop(.45, '#6a4226'); g.addColorStop(1, '#22120a'); }
  else { g.addColorStop(0, '#5a3418'); g.addColorStop(.45, '#b88048'); g.addColorStop(1, '#4a2a12'); }
  ctx.fillStyle = g; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  /* the weave: rows of over-under strands */
  const rh = w * .045, cw = w * .07;
  for (let r = 0, yy = y; yy < y + h; r++, yy += rh) {
    for (let c = -1, xx = x0 - (r % 2) * cw / 2; xx < x0 + w + cw; c++, xx += cw) {
      const lg = ctx.createLinearGradient(0, yy, 0, yy + rh);
      lg.addColorStop(0, V ? 'rgba(160,110,70,.35)' : 'rgba(255,220,160,.35)'); lg.addColorStop(1, 'rgba(30,12,4,.35)');
      ctx.fillStyle = lg; rrect(xx + 1, yy + 1, cw - 2, rh - 2, rh * .45); ctx.fill();
    }
  }
  /* corner posts and a lower band */
  ctx.fillStyle = 'rgba(30,14,6,.45)'; ctx.fillRect(x0, y, w * .05, h); ctx.fillRect(x0 + w * .95, y, w * .05, h);
  if (!V) {
    /* Leo's patches: a lighter wicker square and a leather one, stitched */
    const patch = (px, py, pw, ph, col, rot) => {
      ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
      ctx.fillStyle = col; rrect(-pw / 2, -ph / 2, pw, ph, pw * .08); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(-pw / 2, -ph / 2, pw, ph * .25, pw * .08); ctx.fill();
      ctx.strokeStyle = '#f2e6c8'; ctx.lineWidth = Math.max(2, w * .006); ctx.setLineDash([w * .014, w * .012]);
      rrect(-pw / 2 + w * .012, -ph / 2 + w * .012, pw - w * .024, ph - w * .024, pw * .06); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    };
    patch(x0 + w * .26, y + h * .3, w * .2, w * .15, '#d8a868', -.06);
    patch(x0 + w * .72, y + h * .46, w * .16, w * .13, '#6a3a1e', .08);
    /* a few frayed strands */
    ctx.strokeStyle = 'rgba(240,200,140,.7)'; ctx.lineWidth = Math.max(1.5, w * .004);
    for (const [a, b] of [[.12, .62], [.86, .2], [.5, .78]]) { ctx.beginPath(); ctx.moveTo(x0 + w * a, y + h * b); ctx.quadraticCurveTo(x0 + w * (a + .02), y + h * (b - .05), x0 + w * (a + .035), y + h * (b - .03)); ctx.stroke(); }
  }
  const sh = ctx.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, 'rgba(255,220,170,.12)'); sh.addColorStop(1, 'rgba(10,4,20,.45)');
  ctx.fillStyle = sh; ctx.fillRect(x0, y, w, h);
  ctx.restore();
  /* the rim */
  const rimH = w * .07;
  g = ctx.createLinearGradient(0, y - rimH / 2, 0, y + rimH / 2);
  if (V) { g.addColorStop(0, '#6a3aa0'); g.addColorStop(1, '#2a1048'); } else { g.addColorStop(0, '#8a5430'); g.addColorStop(1, '#3a1e0c'); }
  ctx.fillStyle = g; rrect(x0 - w * .02, y - rimH / 2, w * 1.04, rimH, rimH / 2); ctx.fill();
  if (V) { ctx.strokeStyle = '#e8b03a'; ctx.lineWidth = Math.max(2, w * .007); rrect(x0 - w * .02, y - rimH / 2, w * 1.04, rimH, rimH / 2); ctx.stroke(); }
  else { ctx.strokeStyle = 'rgba(255,230,190,.5)'; ctx.lineWidth = Math.max(2, w * .005); ctx.setLineDash([w * .015, w * .012]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
/* Leo's grandfather's balloon: faded red and cream with a navy band, and patches */
const LEO_D = { cols: ['#c8402e', '#f2e3c6'], pattern: 'band', pc: ['#2b3a6a', '#f2e3c6'] };
let ENV = {};
/* an envelope only (no rig), cached; mouth at (0, R·1.45) from its centre */
function envSprite(kind) {
  if (ENV[kind]) return ENV[kind];
  const R = 600, d = kind === 'victor' ? RIVAL_D : LEO_D;
  const c = layer(Math.ceil(R * 2.5), Math.ceil(R * 2.7), () => {
    balloon2(R * 1.25, R * 1.15, R, { cols: d.cols, pattern: d.pattern, pc: d.pc, people: 0, light: 1, sky: '#ff9a7a', rim: '#ffe2b8', gores: 16, envOnly: true });
    if (kind === 'victor') {
      /* his gold band above the mouth, crown points on its upper edge (purple and gold in every close-up) */
      const X = R * 1.25, Y = R * 1.15, y1 = R * .95, y2 = R * 1.12, n = 9;
      const gg = ctx.createLinearGradient(0, Y + y1 - R * .08, 0, Y + y2); gg.addColorStop(0, '#ffe08a'); gg.addColorStop(.5, '#e8b03a'); gg.addColorStop(1, '#a8701a');
      ctx.fillStyle = gg; ctx.beginPath();
      const h1 = envHalf(R, y1) - 2, h2 = envHalf(R, y2) - 2;
      ctx.moveTo(X - h1, Y + y1);
      for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), xx = X - h1 + u * h1 * 2, up = i % 2 ? R * .07 : 0; ctx.lineTo(xx, Y + y1 - up); }
      ctx.lineTo(X + h2, Y + y2); ctx.lineTo(X - h2, Y + y2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff5e3a'; for (let i = 0; i < n; i++) { const u = (i + .5) / n, xx = X - h1 + u * h1 * 2; ctx.beginPath(); ctx.arc(xx, Y + (y1 + y2) / 2, R * .012, 0, 7); ctx.fill(); }
    }
    if (kind === 'leo') {
      /* patches on the envelope, stitched */
      for (const [px, py, pw, ph, col] of [[.42, -.25, .2, .16, '#e8d2a8'], [-.55, .3, .16, .2, '#a83424'], [.15, .8, .14, .11, '#f6ead0']]) {
        const X = R * 1.25 + px * R, Y = R * 1.15 + py * R;
        ctx.fillStyle = col; ctx.globalAlpha = .9; ctx.fillRect(X - pw * R / 2, Y - ph * R / 2, pw * R, ph * R); ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(60,30,20,.6)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.strokeRect(X - pw * R / 2 + 6, Y - ph * R / 2 + 6, pw * R - 12, ph * R - 12); ctx.setLineDash([]);
      }
    }
  });
  c.R = R; ENV[kind] = c; return c;
}
/* a close-up rig: the envelope (radius R) whose mouth is at (x, my), the skirt, ropes down to a basket of width bw
   whose rim is at y by, and the burner (flame when burn > 0). The basket itself is drawn by the caller, after the people. */
function rigTop(x, my, R, kind, by, bw, burn = 0, t = 0) {
  const spr = envSprite(kind), k = R / spr.R;
  ctx.drawImage(spr, x - spr.R * 1.25 * k, my - spr.R * 2.6 * k, spr.width * k, spr.height * k);
  const mw = R * .25, skB = my + R * .16, d = kind === 'victor' ? RIVAL_D : LEO_D;
  ctx.fillStyle = mix(d.cols[0], '#120614', .45); ctx.beginPath(); ctx.moveTo(x - mw, my - 2); ctx.lineTo(x + mw, my - 2); ctx.lineTo(x + mw * .78, skB); ctx.lineTo(x - mw * .78, skB); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,20,.85)'; ctx.lineWidth = Math.max(2, R * .005);
  for (const s of [-1, -.35, .35, 1]) { ctx.beginPath(); ctx.moveTo(x + s * mw * .78, skB); ctx.lineTo(x + s * bw * .48, by); ctx.stroke(); }
  /* burner frame */
  const fy = lerp(skB, by, .25);
  ctx.fillStyle = '#26262c'; ctx.fillRect(x - bw * .12, fy, bw * .24, bw * .05); ctx.fillStyle = '#6a6a76'; ctx.fillRect(x - bw * .12, fy, bw * .24, bw * .012);
  if (burn > 0) {
    const s = bw * .32 * burn * (.9 + .1 * Math.sin(t * 40));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(x, fy - s * .5, 0, x, fy - s * .5, s * 3); gl.addColorStop(0, `rgba(255,200,110,${.7 * burn})`); gl.addColorStop(.35, `rgba(255,140,50,${.25 * burn})`); gl.addColorStop(1, 'rgba(255,100,30,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - s * 3, fy - s * 3.5, s * 6, s * 6); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x - R, skB, R * 2, by - skB); ctx.clip(); flame2(x, fy, s); ctx.restore();
  }
}
/* ropes from a basket up out of the top of the frame (when the envelope is off screen) */
function ropesUp(x, by, bw, spread = .2) {
  ctx.strokeStyle = 'rgba(40,24,20,.85)'; ctx.lineWidth = 4;
  for (const s of [-1, -.35, .35, 1]) { ctx.beginPath(); ctx.moveTo(x + s * bw * .48, by); ctx.lineTo(x + s * bw * spread, -10); ctx.stroke(); }
}

/* ---------- text ---------- */
/* the series' title chip: FROM ONE BASKET · PART n (a little basket, cream title, the part number on a red pill) */
function titleChip(f, a, b, n, y = 262) {
  if (f < a || (b != null && f >= b)) return;
  const k = eBack(prog(f, a, a + 6), 2), out = b != null ? 1 - prog(f, b - 6, b) : 1;
  ctx.save(); ctx.globalAlpha = out; ctx.font = '800 40px BC'; ctx.letterSpacing = '5px';
  const t1 = 'FROM ONE BASKET', w1 = ctx.measureText(t1).width; ctx.font = '800 36px BC'; ctx.letterSpacing = '3px'; const t2 = `PART ${n}`, w2 = ctx.measureText(t2).width;
  const w = 74 + w1 + 30 + w2 + 44, x = 540 - w / 2, h = 66;
  ctx.translate(540, y + h / 2); ctx.scale(k, k); ctx.translate(-540, -(y + h / 2));
  ctx.fillStyle = 'rgba(14,8,26,.78)'; rrect(x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,.55)'; ctx.lineWidth = 2; rrect(x, y, w, h, h / 2); ctx.stroke();
  /* basket icon */
  ctx.save(); ctx.translate(x + 40, y + 36);
  ctx.fillStyle = '#b88048'; ctx.beginPath(); ctx.moveTo(-15, -6); ctx.lineTo(15, -6); ctx.lineTo(12, 14); ctx.lineTo(-12, 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,10,.6)'; ctx.lineWidth = 2; for (const yy of [0, 6]) { ctx.beginPath(); ctx.moveTo(-14, yy); ctx.lineTo(14, yy); ctx.stroke(); }
  ctx.fillStyle = '#d8a868'; ctx.fillRect(-9, 1, 8, 7); ctx.fillStyle = '#6a3a1e'; ctx.fillRect(-16, -10, 32, 5);
  ctx.restore();
  ctx.textAlign = 'left'; ctx.font = '800 40px BC'; ctx.letterSpacing = '5px'; ctx.fillStyle = '#fff1d6'; ctx.fillText(t1, x + 70, y + 47);
  ctx.fillStyle = '#ff5a46'; rrect(x + 70 + w1 + 18, y + 11, w2 + 30, h - 22, (h - 22) / 2); ctx.fill();
  ctx.font = '800 36px BC'; ctx.letterSpacing = '3px'; ctx.fillStyle = '#fff'; ctx.fillText(t2, x + 70 + w1 + 33, y + 46);
  ctx.restore();
}
/* subtitles: the speaker's name in their colour over the exact words, on a dark box, inside the safe zone
   (centre x 490, bottom of the box at y 1490). A line stays for its voice plus 10 frames. o.top / o.big variants. */
function subtitles(f) {
  for (const l of EP.lines) {
    const v = VOICE[l.id]; if (!v) continue;
    const a = l.at - 5, b = l.at + v.frames + 10;
    if (f < a || f >= b) continue;
    const c = CAST[l.who], big = l.big, size = big ? 76 : l.top ? 66 : 54, maxW = 760, cx = 490;
    ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.letterSpacing = `${-size * .015}px`;
    const lines = []; let cur = '';
    for (const wd of l.text.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }
    lines.push(cur);
    const lh = size * 1.25, padX = size * .42, padY = size * .3, bw = Math.max(...lines.map(s => ctx.measureText(s).width)) + padX * 2, bh = lines.length * lh + padY * 2;
    const by = l.top ? 380 : 1490 - bh;
    const k = eBack(prog(f, a, a + 5), 2.2), out = 1 - prog(f, b - 4, b);
    ctx.globalAlpha = clamp((f - a + 2) / 3, 0, 1) * out;
    ctx.translate(cx, by + bh / 2); ctx.scale(lerp(.86, 1, k), lerp(.86, 1, k)); ctx.translate(-cx, -(by + bh / 2));
    ctx.fillStyle = 'rgba(8,4,16,.74)'; rrect(cx - bw / 2, by, bw, bh, 26); ctx.fill();
    ctx.fillStyle = c.col; rrect(cx - bw / 2, by + 18, 8, bh - 36, 4); ctx.fill();
    /* the name tab on top */
    ctx.font = '900 30px Inter'; ctx.letterSpacing = '3px'; const nw = ctx.measureText(c.name).width + 36;
    ctx.fillStyle = 'rgba(8,4,16,.86)'; rrect(cx - bw / 2, by - 50, nw, 46, 14); ctx.fill();
    ctx.fillStyle = c.col; ctx.textAlign = 'left'; ctx.fillText(c.name, cx - bw / 2 + 18, by - 16);
    ctx.font = `800 ${size}px Inter`; ctx.letterSpacing = `${-size * .015}px`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    lines.forEach((s, i) => ctx.fillText(s, cx, by + padY + i * lh + size * .92));
    ctx.restore();
  }
}
/* a small dark label on the footage (what we're looking at: DAY 2 · ONE BALLOON) */
function chip(f, a, b, text, y, o = {}) {
  if (f < a || (b != null && f >= b)) return;
  const k = eBack(prog(f, a, a + 6), 2), out = b != null ? 1 - prog(f, b - 5, b) : 1;
  ctx.save(); ctx.globalAlpha = out; ctx.font = '800 44px BC'; ctx.letterSpacing = '4px';
  const w = ctx.measureText(text).width + 64, h = 70, cx = o.x || 490;
  ctx.translate(cx, y + h / 2); ctx.scale(k, k); ctx.translate(-cx, -(y + h / 2));
  ctx.fillStyle = o.bg || 'rgba(14,8,26,.8)'; rrect(cx - w / 2, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = o.ring || 'rgba(255,214,150,.6)'; ctx.lineWidth = 2.5; rrect(cx - w / 2, y, w, h, 18); ctx.stroke();
  ctx.fillStyle = o.color || '#ffe6b8'; ctx.textAlign = 'center'; ctx.fillText(text, cx + 2, y + 49);
  ctx.restore();
}
/* draw `fn` into an offscreen frame (for the rewind and the end card's blurred backdrop) */
let OFF;
async function offscreen(fn) {
  if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
  const keep = ctx; ctx = OFF.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  try { await fn(); } finally { ctx = keep; }
  return OFF;
}
/* a bottom shade so faces and subtitles read over bright footage */
function lowShade(a = .55, from = 900) {
  const g = ctx.createLinearGradient(0, from, 0, H); g.addColorStop(0, 'rgba(10,4,20,0)'); g.addColorStop(1, `rgba(10,4,20,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, from, W, H - from);
}
function grade(col, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, W, H); ctx.restore(); }
/* camera: slow push about a point */
function cam(f, f0, f1, z0, z1, cx = 540, cy = 960) { const z = lerp(z0, z1, eIO(prog(f, f0, f1))); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); }

/* ---------- the end tag of parts 1-5 ---------- */
async function endTag(f, f0, n) {
  const t = (f - f0) / FPS;
  await shot('early2', f, f0, { speed: .4, z: 1.2, fy: .5, filter: 'blur(14px) brightness(.5) saturate(1.2)', hand: .4 });
  const cx = 540;
  /* FROM ONE BASKET */
  const k1 = eBack(prog(f, f0, f0 + 8), 1.6);
  ctx.save(); ctx.translate(cx, 470); ctx.scale(k1, k1); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.font = '800 64px BC'; ctx.letterSpacing = '14px'; ctx.fillStyle = '#ffd9a0'; ctx.fillText('FROM ONE', 6, -70);
  ctx.font = '800 170px BC'; ctx.letterSpacing = '6px';
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 14; ctx.strokeText('BASKET', 3, 80);
  const g = ctx.createLinearGradient(0, -40, 0, 80); g.addColorStop(0, '#fff6d8'); g.addColorStop(.55, '#ffc95a'); g.addColorStop(1, '#e0862a');
  ctx.fillStyle = g; ctx.fillText('BASKET', 3, 80);
  ctx.restore();
  /* PART n+1 TOMORROW */
  const pf = f0 + 10;
  if (f >= pf) {
    const k = eBack(prog(f, pf, pf + 7), 2) * (1 + beatPulse(f, pf + 15) * .02);
    ctx.save(); ctx.translate(cx, 640); ctx.scale(k, k);
    ctx.font = '900 60px Inter'; ctx.letterSpacing = '1px'; const txt = `PART ${n + 1} TOMORROW`, w = ctx.measureText(txt).width + 80;
    ctx.shadowColor = 'rgba(255,60,40,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#ff4a36'; rrect(-w / 2, -50, w, 100, 50); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 21);
    ctx.restore();
  }
  cap(f, f0 + 22, null, `Follow for Part ${n + 1}`, 730, { style: 'meme', size: 54 });
  /* the game: icon, name, where */
  const ik = eBack(prog(f, f0 + 30, f0 + 40), 1.8), is = 220, iy = 1000;
  if (ik > 0 && ICON) {
    ctx.save(); ctx.translate(cx, iy); ctx.scale(ik, ik);
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fillStyle = '#000'; rrect(-is / 2, -is / 2, is, is, is * .225); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); rrect(-is / 2, -is / 2, is, is, is * .225); ctx.clip(); ctx.drawImage(ICON, -is / 2, -is / 2, is, is); ctx.restore();
    ctx.restore();
  }
  const tf = f0 + 40;
  if (f >= tf) {
    const k = eOut(prog(f, tf, tf + 8));
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 24); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18;
    ctx.font = '900 76px Inter'; ctx.letterSpacing = '-2px'; ctx.fillText('Balloon Baron', cx, 1190);
    ctx.font = '700 46px Inter'; ctx.letterSpacing = '0px'; ctx.fillStyle = '#ffd9a0'; ctx.fillText('on the App Store', cx, 1252);
    ctx.restore();
  }
  cap(f, f0 + 52, null, 'No ads. No energy timers.', 1300, { style: 'dark', size: 46 });
}

/* ======================= Part 1: "She left me for 120 balloons." ======================= */
const EPISODES = {};
EPISODES[1] = {
  async draw(f) {
    const t = f / FPS, shotAt = EP.shots.filter(s => f >= s[0]).pop(), [f0, id] = shotAt;
    const L = (o = {}) => Object.assign({ t, blink: blinkOf(f, 1), talk: talkOf('leo', f) }, o);
    const C = (o = {}) => Object.assign({ t, blink: blinkOf(f, 2), talk: talkOf('chloe', f) }, o);
    const V = (o = {}) => Object.assign({ t, blink: blinkOf(f, 3), talk: talkOf('victor', f) }, o);
    ctx.save();
    if (id === 'hook') await hook(f, t, L, C, V);
    else if (id === 'rewind') {
      /* the hook played backwards through a tape rewind */
      const src = Math.max(0, 104 - (f - f0) * 3);
      const img = await offscreen(() => hook(src, src / FPS, o => Object.assign({ t: src / FPS }, o), o => Object.assign({ t: src / FPS }, o), o => Object.assign({ t: src / FPS }, o), true));
      ctx.filter = 'saturate(.35) contrast(1.15) brightness(.85)';
      for (let y = 0; y < H; y += 40) { const off = Math.sin(y * .05 + f * 2.1) * 26 + ((y / 40 + f) % 9 === 0 ? 70 : 0); ctx.drawImage(img, 0, y, W, 40, off, y, W, 40); }
      ctx.filter = 'none';
      ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let y = (f * 13) % 8; y < H; y += 8) ctx.fillRect(0, y, W, 2);
      const by = (f * 97) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, by, W, 30);
      /* the rewind mark: two drawn triangles */
      ctx.fillStyle = '#fff'; for (const x of [0, 54]) { ctx.beginPath(); ctx.moveTo(380 + x, 780); ctx.lineTo(434 + x, 744); ctx.lineTo(434 + x, 816); ctx.closePath(); ctx.fill(); }
      cap(f, f0 + 4, null, 'EARLIER THAT MORNING', 860, { style: 'dark', size: 58 });
    }
    else if (id === 'dream') {
      /* his one balloon in the real game, then up through the wind layers; Leo and Chloe in his basket */
      const climb = f >= 285;
      if (!climb) await shot('early2', f, f0, { speed: .9, zoom: [[f0, 1.32, .5, .42], [f0 + 60, 1.22, .5, .45]] });
      else await shot('climb', f, 285, { speed: 1, z: 1.12, fy: .45 });
      grade('#ffb070', .25);
      chip(f, f0 + 8, 285, 'DAY 2 · ONE BALLOON', 300);
      chip(f, 290, 390, 'FLYING THE WIND LAYERS', 300);
      lowShade(.6, 800);
      ctx.save(); cam(f, f0, 390, 1, 1.05, 540, 1500);
      const bob = Math.sin(t * 1.4) * 6;
      ropesUp(540, 1440 + bob, 880, .22);
      leo(330, 1180 + bob, 1.22, L({ look: .7, smile: .8, brow: .2, lookY: -.2 }));
      chloe(770, 1210 + bob, 1.16, C({ look: -.8, smile: f > 300 ? .9 : .6, brow: .3, tilt: -.04 }));
      basket(540, 1440 + bob, 900, 520, 'leo');
      ctx.restore();
    }
    else if (id === 'arrive') {
      /* Smugg Air: the sky full of balloons (the game with 120), his purple flagship coming down in front */
      await shot('fleet120', f, f0, { speed: .8, zoom: [[f0, 1.5, .5, .3], [f0 + 4, 1.3, .5, .32]] });
      blink(f, f0, .9);
      const k = eOut(prog(f, f0, f0 + 70)), y = lerp(-500, 820, k), r = lerp(300, 250, k);
      ctx.save(); ctx.fillStyle = `rgba(20,6,40,${.25 * k})`; ctx.beginPath(); ctx.ellipse(560, 1500, 260 * k, 50 * k, 0, 0, 7); ctx.fill(); ctx.restore();
      spriteBalloon(RIVAL_SPR, 560 + Math.sin(t * 1.2) * 10, y, r, f < f0 + 50 ? .8 : 0, t);
      chip(f, f0 + 16, null, 'SMUGG AIR · 120 BALLOONS', 300, { bg: 'rgba(42,16,72,.9)', color: '#ffd56a', ring: 'rgba(232,176,58,.8)' });
    }
    else if (id === 'victor') {
      const react = f >= 538 && f < 586;
      if (!react) {
        /* Victor in his basket under the purple envelope; Chloe in the corner, looking up at him */
        await shot('fleet120', f, 390, { speed: .6, z: 1.35, fy: .3, filter: 'blur(5px) brightness(.85)' });
        lowShade(.5, 900);
        ctx.save(); cam(f, f0, 730, 1.0, 1.08, 600, 1000);
        const bob = Math.sin(t * 1.1) * 5;
        rigTop(600, 560 + bob, 900, 'victor', 1150 + bob, 600, f < f0 + 10 ? .6 : 0, t);
        const laugh = f >= 535 && f < 575 ? 1 : 0;
        victor(620, 960 + bob, 1.15, V({ look: -.6, laugh, tilt: laugh ? 0 : -.04 }));
        basket(600, 1150 + bob, 600, 400, 'victor');
        if (f >= 586) chloe(180, 1190, .92, C({ look: .8, lookY: -.6, smile: .5, brow: .4, tilt: .06 }));
        ctx.restore();
      } else {
        /* Leo, looking down at his old basket */
        await shot('early2', f, 150, { speed: .5, z: 1.4, fy: .5, filter: 'blur(6px) brightness(.8)' });
        lowShade(.5, 900);
        ctx.save(); cam(f, 538, 586, 1.08, 1.16, 500, 1200);
        leo(500, 1120, 1.5, L({ look: -.3, lookY: .8, smile: -.6, brow: .7 }));
        basket(500, 1420, 800, 500, 'leo');
        ctx.restore();
        blink(f, 538, .6);
      }
    }
    else if (id === 'sorry') {
      /* Chloe turns to Leo; then she climbs into the purple basket */
      await shot('fleet120', f, 390, { speed: .6, z: 1.45, fy: .32, filter: 'blur(7px) brightness(.8)' });
      lowShade(.55, 900);
      ctx.save(); cam(f, f0, 860, 1.04, 1.12, 480, 1100);
      rigTop(760, 380, 800, 'victor', 980, 520, 0, t);
      victor(800, 800, .95, V({ look: -.4 }));
      basket(760, 980, 520, 380, 'victor');
      const go = eIO(prog(f, 828, 860));
      const ce = C({ look: lerp(-.9, .6, go), smile: lerp(-.25, .2, go), brow: .9, tilt: lerp(.03, -.15, go), hand: go > .3 ? [1.75, 1.05] : null });
      chloe(lerp(450, 700, go), lerp(1080, 880, go), lerp(1.45, 1.0, go), ce);
      chloe(lerp(450, 700, go), lerp(1080, 880, go), lerp(1.45, 1.0, go), Object.assign({}, ce, { part: 'hand' }));
      ctx.restore();
    }
    else if (id === 'rise') {
      /* the purple balloon lifts away into the fleet; Leo below, alone in his basket */
      await shot('fleet120', f, 390, { speed: .5, z: 1.25, fy: .3 });
      grade('#7a5ab0', .2);
      const k = eIO(prog(f, f0, f0 + 130));
      spriteBalloon(RIVAL_SPR, 680 + k * 60, lerp(780, 230, k), lerp(320, 110, k), f < f0 + 70 ? 1 - k : 0, t);
      lowShade(.65, 900);
      ctx.save(); cam(f, f0, 990, 1.0, 1.1, 300, 1300);
      leo(300, 1165, 1.45, L({ look: .7, lookY: -1, smile: -.7, brow: .9 }));
      basket(300, 1470, 720, 460, 'leo');
      ctx.restore();
    }
    else if (id === 'dawn') {
      /* next dawn, the launch field, his one balloon: "One year. Watch me." */
      await shot('early2', f, f0, { speed: .7, zoom: [[f0, 1.3, .5, .45], [1100, 1.42, .5, .42]], filter: f >= 1100 ? 'brightness(1.12) saturate(1.2)' : 'none' });
      grade('#ff9a50', .35);
      chip(f, f0 + 6, f0 + 70, 'NEXT DAWN', 300);
      lowShade(.6, 850);
      const hit = f >= 1100 ? Math.exp(-(f - 1100) / 6) : 0;
      ctx.save(); cam(f, f0, 1185, 1.0, 1.1, 540, 1250); ctx.translate((Math.random() - .5) * 0, hit * 10 * Math.sin(f * 3));
      ropesUp(540, 1400, 700, .2);
      /* his burner's light from above when he says it */
      if (f >= 1075) { const a = .45 * prog(f, 1075, 1085) * (f > 1110 ? .7 : 1); const gl = ctx.createRadialGradient(540, -100, 0, 540, -100, 1100); gl.addColorStop(0, `rgba(255,190,100,${a})`); gl.addColorStop(1, 'rgba(255,140,60,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gl; ctx.fillRect(0, 0, W, 1400); ctx.restore(); }
      const le = L({ look: f < 1030 ? -.2 : 0, lookY: f < 1030 ? .5 : 0, smile: f >= 1100 ? .15 : 0, brow: -.9, hand: [1.6, 1.8] });
      leo(540, 1130, 1.5, le);
      basket(540, 1400, 760, 480, 'leo');
      leo(540, 1130, 1.5, Object.assign({}, le, { part: 'hand' }));
      ctx.restore();
      flash(f, 1100, .4, 6);
    }
    else if (id === 'end') await endTag(f, f0, 1);
    subtitles(f);
    ctx.restore();
  },
};
/* the opening frame: Chloe stepping into Victor's purple balloon, Leo by his one patched basket */
async function hook(f, t, L, C, V, quiet) {
  await shot('fleet120', f, 0, { speed: .6, z: 1.35, fy: .3, filter: 'blur(4px) brightness(.8) saturate(1.1)' });
  grade('#ff8a50', .2);
  lowShade(.55, 1000);
  ctx.save(); cam(f, 0, 105, 1.06, 1.0, 540, 1000);
  const rise = eOut(prog(f, 0, 60));
  rigTop(700, 520, 820, 'victor', 1060, 480, .7, t);
  victor(800, 880, .95, V({ look: -.7, laugh: f > 40 && f < 80 ? .0 : 0 }));
  const cy = lerp(975, 925, rise), ce = C({ look: -1, smile: -.2, brow: .8, tilt: -.16, hand: [1.0, (1060 - cy) / 92 + .05] });
  chloe(560, cy, .92, ce);
  basket(700, 1060, 480, 330, 'victor');
  chloe(560, cy, .92, Object.assign({}, ce, { part: 'hand' }));
  leo(250, 1270, 1.4, L({ look: .9, lookY: -.5, smile: -.5, brow: .9 }));
  basket(250, 1500, 560, 420, 'leo');
  ctx.restore();
  if (!quiet) { titleChip(f, -4, null, 1, 262); }
}
