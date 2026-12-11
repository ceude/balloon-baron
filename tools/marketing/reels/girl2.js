/* The apartment TikTok (REELS[12]), made like girl.js (the rooftop one): a woman (an AI selfie clip) walks through a
   messy flat talking about the game. Her footage is the main picture exactly as supplied (the full 9:16 frame scaled to
   1080x1920, no crop, no zooms); she stays on screen the whole time, steady; the game shows in a rounded window over her
   torso (below her face) that slides in while she talks about it: the drawn town of town.js growing through four
   Day stages (Day 1, 90, 180, 365) with the regions flipping and a NO ADS stamp;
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
/* ---------- the growth inside the window: the drawn town of town.js, an ad's version of the game ----------
   Four Day stages, each in its own light (dawn pink, golden day, sunset, night): Day 1 is the construction site with
   one balloon; Day 90 builds houses and the hangar; Day 180 fills the town and the sky while the skyline flips through
   the five regions (the company going worldwide); Day 365 is the town at night, lit, with fireworks. Every step pops
   in with sparkles, confetti and coins. */
const DAYS = [[WIN_IN + .02, 'Day 1'], [W2('is')[1] + .1, 'Day 90'], [W2('addictive')[1] + .35, 'Day 180'], [W2('i')[1] + .05, 'Day 365']];
/* town.js steps 1..8 (step 0 is the site): three at Day 90, three at Day 180, two at Day 365 (the last lights it) */
const TSTEPS = [0, .3, .6].map(d => DAYS[1][0] + d).concat([0, .3, .6].map(d => DAYS[2][0] + d), [DAYS[3][0], DAYS[3][0] + .35]);
const REGION_FLIP = [['Cappadocia', 'chimneys'], ['Albuquerque', 'mesas'], ['Luxor', 'obelisk'], ['Bristol', 'bridge'], ['Maasai Mara', 'acacia']];
let TCV;
function townCanvas(t) {
  if (!TCV) { TCV = document.createElement('canvas'); TCV.width = W; TCV.height = H; }
  const o = ctx; ctx = TCV.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  const st = DAYS.filter(d => t >= d[0]).length - 1, cnt = [1, 40, 110, 164][Math.max(0, st)];
  const prev = [1, 1, 40, 110][Math.max(0, st)], k = eOut(prog(t, DAYS[Math.max(0, st)][0], DAYS[Math.max(0, st)][0] + .6));
  town(G2(t), { steps: TSTEPS.map(G2), count: lerp(prev, cnt, k), zoom: lerp(1.05, .92, prog(t, WIN_IN, WIN_OUT)), t: t * 1.5 });
  ctx = o; return TCV;
}
/* a skyline silhouette for each region, along the window's horizon */
function skyline(kind, x0, y, w, col) {
  ctx.save(); ctx.fillStyle = col; ctx.beginPath();
  if (kind === 'chimneys') for (let k = 0; k < 7; k++) { const x = x0 + 30 + k * w / 7, h = 60 + (k * 37) % 50; ctx.moveTo(x - 14, y); ctx.lineTo(x - 6, y - h); ctx.arc(x, y - h, 9, Math.PI, 0); ctx.lineTo(x + 14, y); }
  if (kind === 'mesas') { ctx.moveTo(x0, y); ctx.lineTo(x0 + 40, y - 70); ctx.lineTo(x0 + 220, y - 70); ctx.lineTo(x0 + 250, y); ctx.moveTo(x0 + 300, y); ctx.lineTo(x0 + 330, y - 45); ctx.lineTo(x0 + 470, y - 50); ctx.lineTo(x0 + 520, y); }
  if (kind === 'obelisk') { const x = x0 + w * .5; ctx.moveTo(x - 16, y); ctx.lineTo(x - 10, y - 150); ctx.lineTo(x, y - 172); ctx.lineTo(x + 10, y - 150); ctx.lineTo(x + 16, y); ctx.rect(x0 + 60, y - 40, 120, 40); ctx.rect(x0 + w - 190, y - 52, 140, 52); }
  if (kind === 'acacia') for (const [x, h] of [[x0 + 120, 70], [x0 + 380, 95]]) { ctx.rect(x - 4, y - h, 8, h); ctx.ellipse(x, y - h, 70, 16, 0, 0, 7); }
  ctx.fill();
  if (kind === 'bridge') { ctx.strokeStyle = col; ctx.lineWidth = 8; const a = x0 + 120, b = x0 + w - 120; ctx.beginPath(); ctx.moveTo(x0, y - 30); ctx.lineTo(x0 + w, y - 30); ctx.stroke(); ctx.lineWidth = 12; for (const x of [a, b]) { ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 120); ctx.stroke(); } ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y - 70); ctx.quadraticCurveTo(a, y - 125, (a + b) / 2, y - 45); ctx.quadraticCurveTo(b, y - 125, x0 + w, y - 70); ctx.stroke(); }
  ctx.restore();
}
/* sparkles, confetti and coins bursting at the start of each stage, and fireworks at night */
function bursts(t) {
  for (const [a] of DAYS.slice(1)) {
    if (t < a || t > a + .9) continue;
    const R = mulberry32(Math.round(a * 1000)), q = (t - a) / .9;
    for (let n = 0; n < 26; n++) {
      const x = WIN.x + R() * WIN.w, y0 = WIN.y + WIN.h * (.35 + R() * .5), kind = R(), sp = 60 + R() * 160, ph = R() * .3;
      const qq = clamp((q - ph) / (1 - ph), 0, 1); if (qq <= 0) continue;
      const y = y0 - sp * eOut(qq) + 80 * qq * qq, al = 1 - qq;
      ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y);
      if (kind < .35) { ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#b57d00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 11 * Math.abs(Math.cos(qq * 9)), 11, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      else if (kind < .7) { ctx.rotate(qq * 8); ctx.fillStyle = ['#ff5e3a', '#14a39a', '#9b7be0', '#ff6fa8', '#5aa9e6'][n % 5]; ctx.fillRect(-7, -4, 14, 8); }
      else { ctx.fillStyle = '#fff6d0'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 3 : 11, an = j / 8 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.fill(); }
      ctx.restore();
    }
  }
  if (t >= DAYS[3][0] + .35) for (let k = 0; k < 4; k++) {
    const a = DAYS[3][0] + .35 + k * .22, q = (t - a) / .8; if (q < 0 || q > 1) continue;
    const R = mulberry32(k + 9), cx = WIN.x + 90 + R() * (WIN.w - 180), cy = WIN.y + 60 + R() * 110, col = ['#ffd23f', '#ff6fa8', '#5ad1ff', '#9bff8a'][k];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 1 - q;
    for (let j = 0; j < 18; j++) { const an = j / 18 * Math.PI * 2, r = 90 * eOut(q); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * r, cy + Math.sin(an) * r + 20 * q * q, 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}
async function gameWindow(t) {
  if (t < WIN_IN || t > WIN_OUT + .4) return;
  const kin = eOut(prog(t, WIN_IN, WIN_IN + .35)), kout = eIn(prog(t, WIN_OUT, WIN_OUT + .35)), dy = (1 - kin) * 120 + kout * 120, a = kin * (1 - kout);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fff'; rrect(WIN.x - 8, WIN.y - 8, WIN.w + 16, WIN.h + 16, 40); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(WIN.x, WIN.y, WIN.w, WIN.h, 32); ctx.clip();
  /* the town, cropped to the window (the town and the sky above it) */
  const tc = townCanvas(t), sw = 940, sh = sw * WIN.h / WIN.w;
  ctx.drawImage(tc, (W - sw) / 2, 1180 - sh * .62, sw, sh, WIN.x, WIN.y, WIN.w, WIN.h);
  /* Day 1: the one lonely balloon, lifting off over the empty plots */
  if (t < DAYS[1][0]) { const q = prog(t, WIN_IN, DAYS[1][0]); spriteBalloon(SPRITES.near[0], WIN.x + WIN.w * .52, WIN.y + WIN.h * lerp(.62, .4, eOut(q)), 46, Math.sin(t * 9) > 0 ? 1 : .3, t); }
  /* the light of each stage */
  const st = DAYS.filter(d => t >= d[0]).length - 1, grade = [['rgba(255,150,190,.22)', 'soft-light'], ['rgba(255,214,120,.25)', 'soft-light'], ['rgba(255,120,60,.28)', 'soft-light'], ['rgba(60,45,140,.45)', 'multiply']];
  const g0 = grade[Math.max(0, st)], gk = st > 0 ? clamp((t - DAYS[st][0]) / .25, 0, 1) : 1;
  ctx.save(); ctx.globalCompositeOperation = g0[1]; ctx.globalAlpha *= gk; ctx.fillStyle = g0[0]; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h); ctx.restore();
  if (st === 3) { /* night: the windows and lamps glow through */ ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(WIN.x + WIN.w / 2, WIN.y + WIN.h * .75, 20, WIN.x + WIN.w / 2, WIN.y + WIN.h * .75, 320); gl.addColorStop(0, `rgba(255,190,100,${.35 * gk})`); gl.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = gl; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h); ctx.restore(); }
  /* Day 180: the skyline flips through the regions, each with a quick name stamp */
  if (st === 2) {
    const per = (DAYS[3][0] - DAYS[2][0]) / REGION_FLIP.length, ri = Math.min(REGION_FLIP.length - 1, Math.floor((t - DAYS[2][0]) / per)), ra = DAYS[2][0] + ri * per;
    skyline(REGION_FLIP[ri][1], WIN.x, WIN.y + 150, WIN.w, 'rgba(70,30,60,.75)');
    const k = eBack(prog(t, ra, ra + .12), 2.2);
    ctx.save(); ctx.translate(WIN.x + WIN.w - 150, WIN.y + 46); ctx.scale(k, k); ctx.rotate(.05);
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; const tw = ctx.measureText(REGION_FLIP[ri][0].toUpperCase()).width + 34;
    ctx.fillStyle = '#ff5e3a'; rrect(-tw / 2, -26, tw, 50, 12); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(REGION_FLIP[ri][0].toUpperCase(), 0, 11); ctx.restore();
  }
  bursts(t);
  ctx.restore();
  ctx.globalAlpha = a;
  /* the Day chip, popping on each stage */
  const cd = DAYS.filter(d => t >= d[0]).pop();
  if (cd && t < WIN_OUT) { const k = eBack(prog(t, cd[0], cd[0] + .2), 2); ctx.save(); ctx.translate(WIN.x + 140, WIN.y + WIN.h - 60); ctx.scale(k * .7, k * .7); ctx.translate(-430, -1120); dayChip(t, cd[0], cd[1]); ctx.restore(); }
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
  ...DAYS.slice(1).map(d => [G2(d[0]), 'whoosh', { short: 1, g: .3 }]), ...DAYS.map((d, i) => [G2(d[0]), 'pop', { g: .45 + i * .05 }]),
  ...TSTEPS.flatMap((x, i) => [[G2(x) + 2, 'pop', { g: .3 }], [G2(x) + 6, 'coin', { g: .25, p: 1 + i * .05 }]]),          /* buildings popping, coins */
  ...[0, 1, 2, 3, 4].map(k => [G2(DAYS[2][0] + k * (DAYS[3][0] - DAYS[2][0]) / 5), 'tick', { g: .4 }]),                /* the regions flipping */
  ...[0, 1, 2, 3].map(k => [G2(DAYS[3][0] + .35 + k * .22), 'pop', { g: .35 }]),                                        /* fireworks */
  [G2(W2('ads')[1]), 'clap', { g: .4 }], [G2(W2('ads')[1]), 'kick', { g: .4 }],               /* NO ADS */
  [G2(END_AT + .15), 'boom', { g: .9 }], [G2(END_AT + .15), 'pop'], [G2(END_AT + .15) + 3, 'shimmer', { g: .5 }], [G2(END_AT + .6), 'uicoin', { g: .6 }],
];
