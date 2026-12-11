/* The apartment TikTok (REELS[12]), made like girl.js (the rooftop one): a woman (an AI selfie clip) walks through a
   messy flat talking about the game. Her footage is the main picture exactly as supplied (the full 9:16 frame scaled to
   1080x1920, no crop, no zooms); she stays on screen the whole time, steady; the game shows in a rounded window over her
   torso (below her face) that slides in while she talks about it, with the Day counter and a NO ADS stamp inside;
   the big end card.
   What she actually says (pocketsphinx, girl2-words.js):
     "Okay, don't judge my apartment. This balloon game is seriously addictive. Zero ads, I just kept playing. I didn't
      clean. At all. Okay. I'm hooked."
     PAGE=girl2.html node render.js <raw> <out> 12   (girl2.html#nocaps: no captions)
     REELS_JS=noads.js,girl2-words.js,girl2.js node sfx.js …
     voice: her clip with FREEZE.dur of silence inserted at FREEZE.src and silence to the end; then tiktok_mix.py … */
const FREEZE = { src: 8.61, dur: 0 };              /* no pause: her clip plays untouched */
const SRC_END = 10.03, END_AT = SRC_END + FREEZE.dur, TOTAL2 = END_AT + 2.25, G2 = s => Math.round(s * FPS);
/* reel time to her clip's time, and back */
const srcOf = t => t < FREEZE.src ? t : t < FREEZE.src + FREEZE.dur ? FREEZE.src - .02 : Math.min(SRC_END - .02, t - FREEZE.dur);
const outOf2 = s => s < FREEZE.src ? s : s + FREEZE.dur;
const W2 = (w, after = 0) => GIRL2_WORDS.find(x => x[0].toLowerCase().replace(/[^a-z']/g, '') === w && x[1] >= after - .01);
const SHOW2 = typeof CAPS === 'undefined' ? true : CAPS;

async function herShot(t) {
  /* her frame exactly as supplied: the full 9:16 picture scaled to 1080x1920, no crop, no zoom, no wobble */
  const img = await clip('girl2', srcOf(t));
  ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, W, H); ctx.restore();
}
/* her in a rounded window on the right (below the hook band in the first 3 s): her whole frame, scaled down */
async function herPip(t, a) {
  const img = await clip('girl2', srcOf(t)), k = eBack(prog(t, a, a + .2), 1.8), x = 680, y = a < 3 ? 760 : 290, w = 230, h = 409;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; rrect(x - 6, y - 6, w + 12, h + 12, 30); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(x, y, w, h, 24); ctx.clip(); ctx.drawImage(img, x, y, w, h); ctx.restore();
  ctx.restore();
}
/* the gameplay, on her words (her clip's times) */
const CUTS2 = [
  { from: W2('this')[1] - .03, to: W2('is')[1], id: 'empire', o: { speed: .5, z: 1.35, fx: .5, fy: .32 } },
  { from: W2('is')[1], to: W2('seriously')[1] + .3, id: 'early', day: 'Day 2', o: { z: 1.6, fx: .4, fy: .3 } },
  { from: W2('seriously')[1] + .3, to: W2('addictive')[1] + .1, id: 'town10d', day: 'Day 40', o: { z: 1.6, fx: .4, fy: .3 } },
  { from: W2('addictive')[1] + .1, to: W2('addictive')[1] + .55, id: 'town90', day: 'Day 131', o: { z: 1.5, fx: .45, fy: .32 } },
  { from: W2('addictive')[1] + .55, to: W2('zero')[1], id: 'empire', day: 'Day 131', o: { z: 1.4, fx: .45, fy: .32 } },
  { from: W2('zero')[1], to: W2('i')[1], id: 'empire', stamp: 1, o: { speed: .6, z: 1.3, fx: .5, fy: .4 } },
  { from: W2('i')[1], to: W2('playing')[1] + .05, id: 'auto', day: 'Day 131+', o: { speed: 2.5, start: 10, z: 1.35, fx: .45, fy: .3 } },
  { from: W2('playing')[1] + .05, to: W2('playing')[2] + .05, id: 'world', day: 'Day 424', o: { z: 1.75, fx: .5, fy: .1 } },
];
function dayChip(t, a, text) {
  const k = eBack(prog(t, a, a + .18), 2.4);
  ctx.save(); ctx.translate(430, 1120); ctx.scale(k, k); ctx.rotate(-.04);
  ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; const w = ctx.measureText(text).width + 80;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.fillStyle = '#fff'; rrect(-w / 2, -70, w, 140, 70); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#22a45d'; ctx.beginPath(); ctx.arc(-w / 2 + 52, 0, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b2350'; ctx.fillText(text, 18, 34);
  ctx.restore();
}
function stamp2(t, a, cx, cy) {
  if (t < a) return;
  const k = eOut(prog(t, a, a + .16)), s = lerp(2, 1, k);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.12); ctx.scale(s, s); ctx.globalAlpha = clamp((t - a) / .06, 0, 1);
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '4px'; ctx.textAlign = 'center';
  const w = ctx.measureText('NO ADS').width + 60, h = 130;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20; ctx.fillStyle = 'rgba(255,255,255,.9)'; rrect(-w / 2, -h / 2, w, h, 18); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#d7262c'; ctx.lineWidth = 8; rrect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 12); ctx.stroke();
  ctx.fillStyle = '#d7262c'; ctx.fillText('NO ADS', 0, 33);
  ctx.restore();
}
function captions2(t) {
  if (!SHOW2 || t >= END_AT) return;
  const s = srcOf(t), L = GIRL2_WORDS, i = L.findIndex((w, k) => s >= w[1] - .04 && (k === L.length - 1 ? s < w[2] + .3 : s < L[k + 1][1] - .04) && s < w[2] + .5);
  if (i < 0) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?]$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  const c = chunks.find(ch => ch.includes(i)), size = 84;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0]), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), sc = Math.min(1, 820 / tot);
  ctx.translate(505, 1482); ctx.scale(sc, sc); /* below her face and under the game window, above the bottom 400 px */
  let x = -tot / 2;
  words.forEach((w, j) => { ctx.strokeStyle = '#000'; ctx.lineWidth = size * .2; ctx.strokeText(w, x, size * .35); ctx.fillStyle = c[j] === i ? '#ffd23f' : '#fff'; ctx.fillText(w, x, size * .35); x += ws[j] + sp; });
  ctx.restore();
}
/* the big end card (as the cockroach and rooftop videos') */
function bigCard2(t, a) {
  if (t < a) return;
  const k = eBack(prog(t, a, a + .32), 1.9), d = t - a;
  ctx.save(); ctx.translate(540, 720); ctx.scale(k, k); ctx.rotate((1 - Math.min(1, k)) * .12);
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20; ctx.fillStyle = '#000'; rrect(-190, -190, 380, 380, 86); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(-190, -190, 380, 380, 86); ctx.clip(); ctx.drawImage(ICON, -190, -190, 380, 380); ctx.restore();
  ctx.restore();
  const line = (txt, y, font, col, at) => { if (d < at) return; const q = eOut(prog(d, at, at + .25)); ctx.save(); ctx.globalAlpha = q; ctx.translate(0, (1 - q) * 30); ctx.font = font; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 24; ctx.fillText(txt, 540, y, 780); ctx.restore(); };
  line('Balloon Baron', 1050, '900 116px Inter', '#ffffff', .18);
  line('Cappadocia', 1132, '700 62px Inter', '#ffd9a0', .26);
  line('Now on the App Store', 1250, '800 60px Inter', '#ffffff', .45);
  line('No ads.', 1330, '700 44px Inter', 'rgba(255,255,255,.85)', .6);
}

/* the gameplay window: a rounded card over her torso (below her chin, clear of her face), sliding in on "This balloon
   game" and out after "kept playing"; its contents change inside it with short crossfades */
const WIN = { x: 250, y: 965, w: 580, h: 470 }, WIN_IN = W2('this')[1] - .03, WIN_OUT = W2('playing')[2] + .05;
async function winFrame(c, t) {
  let o = c.o; const img = await clip(c.id, (t - c.from) * (o.speed || 1), 1, o.start || 0);
  /* the window is wide, so it frames the town itself rather than the cuts' tall full-screen crops */
  const wz = c === CUTS2[0] ? [1.05, .5, .4] /* balloons over the town */ : { world: [1.5, .5, .12], auto: [1.1, .45, .5] }[c.id] || [1.08, .45, .52];
  o = Object.assign({}, o, { z: wz[0], fx: wz[1], fy: wz[2] });
  const z = o.z || 1.3, sc = Math.max(WIN.w / img.width, WIN.h / img.height) * z, iw = img.width * sc, ih = img.height * sc;
  const x = clamp(WIN.x + WIN.w / 2 - (o.fx ?? .5) * iw, WIN.x + WIN.w - iw, WIN.x), y = clamp(WIN.y + WIN.h / 2 - (o.fy ?? .4) * ih, WIN.y + WIN.h - ih, WIN.y);
  ctx.drawImage(img, x, y, iw, ih);
}
async function gameWindow(t) {
  if (t < WIN_IN || t > WIN_OUT + .4) return;
  const kin = eOut(prog(t, WIN_IN, WIN_IN + .35)), kout = eIn(prog(t, WIN_OUT, WIN_OUT + .35)), dy = (1 - kin) * 120 + kout * 120, a = kin * (1 - kout);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fff'; rrect(WIN.x - 8, WIN.y - 8, WIN.w + 16, WIN.h + 16, 40); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(WIN.x, WIN.y, WIN.w, WIN.h, 32); ctx.clip();
  const i = Math.max(0, CUTS2.findIndex(c => t >= c.from && t < c.to) < 0 ? CUTS2.length - 1 : CUTS2.findIndex(c => t >= c.from && t < c.to)), c = CUTS2[i];
  if (i > 0 && t - c.from < .15) { await winFrame(CUTS2[i - 1], t); ctx.globalAlpha = a * (t - c.from) / .15; }
  await winFrame(c, t);
  ctx.restore();
  ctx.globalAlpha = a;
  const cd = CUTS2.filter(x => x.day && t >= x.from).pop();
  if (cd && t < WIN_OUT) { const k = eBack(prog(t, cd.from, cd.from + .2), 2); ctx.save(); ctx.translate(WIN.x + 140, WIN.y + WIN.h - 60); ctx.scale(k * .7, k * .7); ctx.translate(-430, -1120); dayChip(t, cd.from, cd.day); ctx.restore(); }
  if (t >= W2('ads')[1] && t < W2('i')[1] + .1) stamp2(t, W2('ads')[1], WIN.x + WIN.w / 2, WIN.y + WIN.h / 2);
  ctx.restore();
}

REELS[12] = {
  frames: G2(TOTAL2),
  grain: .02,
  async draw(f) {
    const t = f / FPS;
    if (t >= END_AT) {
      const d = t - END_AT;
      await shot('empire', f, G2(END_AT), { speed: .6, hand: 0, zoom: [[G2(END_AT), 1.3, .5, .5]], filter: `blur(${Math.min(14, d * 60)}px) brightness(${1 - Math.min(.45, d * 2)})` });
      bigCard2(t, END_AT + .15);
      return;
    }
    /* her, the whole time, untouched; the game floats over her torso while she talks about it */
    await herShot(t);
    await gameWindow(t);
    captions2(t);
  },
};

/* ======================= sound (sfx.js): light effects under her voice ======================= */
REELS[12].sfx = [
  [G2(WIN_IN), 'whoosh', { short: 1, g: .3 }], [G2(WIN_OUT), 'whoosh', { short: 1, g: .25, rev: 1 }],
  ...CUTS2.filter(c => c.day).map((c, i) => [G2(c.from), 'pop', { g: .45 + i * .04 }]),
  [G2(W2('ads')[1]), 'clap', { g: .4 }], [G2(W2('ads')[1]), 'kick', { g: .4 }],               /* NO ADS */
  [G2(END_AT + .15), 'boom', { g: .9 }], [G2(END_AT + .15), 'pop'], [G2(END_AT + .15) + 3, 'shimmer', { g: .5 }], [G2(END_AT + .6), 'uicoin', { g: .6 }],
];
