/* The apartment TikTok (REELS[12]), made like girl.js (the rooftop one): a woman (an AI selfie clip) walks through a
   messy flat talking about the game. Her footage is the main picture, cropped tight to face and shoulders (the crop
   window never goes below her collarbones); real gameplay cuts in on her words with her in a picture-in-picture; a
   freeze-and-scratch beat after "At all."; the big end card.
   What she actually says (pocketsphinx, girl2-words.js):
     "Okay, don't judge my apartment. This balloon game is seriously addictive. Zero ads, I just kept playing. I didn't
      clean. At all. Okay. I'm hooked."
     PAGE=girl2.html node render.js <raw> <out> 12   (girl2.html#nocaps: no captions)
     REELS_JS=noads.js,girl2-words.js,girl2.js node sfx.js …
     voice: her clip with FREEZE.dur of silence inserted at FREEZE.src and silence to the end; then tiktok_mix.py … */
const FREEZE = { src: 8.61, dur: .35 };            /* the pause after "At all." */
const SRC_END = 10.03, END_AT = SRC_END + FREEZE.dur, TOTAL2 = END_AT + 2.25, G2 = s => Math.round(s * FPS);
/* reel time to her clip's time, and back */
const srcOf = t => t < FREEZE.src ? t : t < FREEZE.src + FREEZE.dur ? FREEZE.src - .02 : Math.min(SRC_END - .02, t - FREEZE.dur);
const outOf2 = s => s < FREEZE.src ? s : s + FREEZE.dur;
const W2 = (w, after = 0) => GIRL2_WORDS.find(x => x[0].toLowerCase().replace(/[^a-z']/g, '') === w && x[1] >= after - .01);
const SHOW2 = typeof CAPS === 'undefined' ? true : CAPS;

/* the tasteful crop: z 2.3 shows 43% of her frame's height, from just above her hair to her collarbones (7–51%); from
   7.6 s she comes closer to the lens, so the window widens to z 2.0 from the top of the frame (0–50%), keeping her
   whole face in and still ending at her collarbones. It follows her face left and right. */
const cropAt = s => { const k = clamp((s - 7.6) / .4, 0, 1); return [lerp(2.3, 1.8, k), lerp(.29, .278, k)]; };
const FACE_X = [[0, .51], [1.5, .47], [3, .5], [6, .5], [7.5, .53], [9, .5], [10.1, .5]];
const faceX = s => { const j = Math.max(0, FACE_X.findIndex(q => q[0] > s) - 1), a = FACE_X[j], b = FACE_X[Math.min(FACE_X.length - 1, j + 1)]; return b[0] > a[0] ? lerp(a[1], b[1], clamp((s - a[0]) / (b[0] - a[0]), 0, 1)) : a[1]; };
async function herShot(t, zMul = 1) {
  const s = srcOf(t), img = await clip('girl2', s), [hx, hy, hr] = hand(t * FPS, .4);
  ctx.save(); ctx.imageSmoothingQuality = 'high';
  ctx.translate(W / 2 + hx, H / 2 + hy); ctx.rotate(hr); ctx.translate(-W / 2, -H / 2);
  /* a push-in only goes tighter, so the window's lower edge only rises */
  const [cz, cy] = cropAt(s);
  cover(img, cz * zMul, faceX(s), cy - (zMul - 1) * .3);
  ctx.restore();
}
/* her in a rounded window on the right (below the hook band in the first 3 s), face only */
async function herPip(t, a) {
  const s = srcOf(t), img = await clip('girl2', s), k = eBack(prog(t, a, a + .2), 1.8), x = 650, y = a < 3 ? 780 : 290, w = 260, h = 340;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; rrect(x - 6, y - 6, w + 12, h + 12, 34); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(x, y, w, h, 28); ctx.clip();
  const sc = w / (img.width * .36), iw = img.width * sc, ih = img.height * sc;    /* 36% of her frame's width: face and neck */
  ctx.drawImage(img, x + w / 2 - iw * faceX(s), y + h * .52 - ih * .3, iw, ih);
  ctx.restore(); ctx.restore();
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
  ctx.translate(505, 690); ctx.scale(sc, sc); /* over her hairline: the crop is tight, so lower down they'd cover her mouth (and y 250-600 stays free) */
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

REELS[12] = {
  frames: G2(TOTAL2),
  grain: .025,
  async draw(f) {
    const t = f / FPS, s = srcOf(t);
    if (t >= END_AT) {
      const d = t - END_AT;
      await shot('empire', f, G2(END_AT), { speed: .6, zoom: [[G2(END_AT), 1.3, .5, .5]], filter: `blur(${Math.min(14, d * 60)}px) brightness(${1 - Math.min(.45, d * 2)})` });
      bigCard2(t, END_AT + .15);
      return;
    }
    const cut = t < FREEZE.src && CUTS2.find(c => s >= c.from && s < c.to);
    if (cut) {
      await shot(cut.id, f, G2(cut.from), cut.o);
      blink(f, G2(cut.from), .4);
      if (cut.day) dayChip(t, cut.from, cut.day);
      if (cut.stamp) stamp2(t, W2('ads')[1], 430, 930);
      await herPip(t, cut.from);
    } else {
      /* her: the freeze beat after "At all." (a sudden zoom, held), then the push-in on "I'm hooked." */
      let zm = 1;
      if (t >= FREEZE.src && t < FREEZE.src + FREEZE.dur) zm = 1.08;
      if (t >= outOf2(W2("i'm")[1]) - .05) zm = 1 + .04 * eOut(prog(t, outOf2(W2("i'm")[1]) - .05, outOf2(W2('hooked')[2])));
      await herShot(t, zm);
      if (t >= FREEZE.src && t < FREEZE.src + FREEZE.dur) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, W, H); }
    }
    captions2(t);
  },
};

/* ======================= sound (sfx.js): light effects under her voice ======================= */
REELS[12].sfx = [
  ...CUTS2.map(c => [G2(c.from), 'whoosh', { short: 1, g: .35 }]),
  ...CUTS2.filter(c => c.day).map((c, i) => [G2(c.from), 'pop', { g: .5 + i * .05 }]),
  [G2(W2('ads')[1]), 'boom', { g: .55 }], [G2(W2('ads')[1]), 'clap', { g: .4 }],             /* NO ADS */
  [G2(FREEZE.src), 'scratch', { g: .6 }],                                                       /* At all. */
  [G2(END_AT + .15), 'boom', { g: .9 }], [G2(END_AT + .15), 'pop'], [G2(END_AT + .15) + 3, 'shimmer', { g: .5 }], [G2(END_AT + .6), 'uicoin', { g: .6 }],
];
