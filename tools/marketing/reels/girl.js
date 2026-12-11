/* The rooftop TikTok (REELS[11]): a woman (an AI clip) talks to camera about the game; her rooftop footage is the main
   picture, real gameplay cuts in on her words with her in a picture-in-picture, word-by-word captions, then the big end
   card over blurred gameplay. What she actually says (pocketsphinx, see girl-words.js):
     "Wait, wait, don't scroll. Okay so, this game? Zero ads. Like... none. And you start with one sad little balloon,
      and- and my rivals just stole my pilot. (laughs) Okay, fine... just try it, honestly."
     PAGE=girl.html node render.js <raw> <out> 11   (girl.html#nocaps: no captions)
     REELS_JS=noads.js,girl-words.js,girl.js node sfx.js …; voice = her clip + 2.2 s of silence; tiktok_mix.py … */
const G_END = 10.03, G_TOTAL = G_END + 2.3, GT = s => Math.round(s * FPS);
const GW = (w, after = 0) => GIRL_WORDS.find(x => x[0].toLowerCase().replace(/[^a-z']/g, '') === w && x[1] >= after - .01);
const GSHOWCAPS = typeof CAPS === 'undefined' ? true : CAPS;
/* the cutaways, on her words */
const GCUTS = [
  { from: GW('zero')[1], to: GW('like')[1] - .02, id: 'empire', o: { speed: .6, z: 1.45, fx: .5, fy: .45 }, stamp: 1 },
  { from: GW('you')[1] - .05, to: GW('and', 5.8)[1], id: 'flight', o: { start: 6 }, push: [1.7, 2.05, .42, .68] },
  { from: GW('rivals')[1] - .05, to: GW('pilot')[2] + .1, id: 'poach2', o: { z: 1.3, fx: .5, fy: .42 }, shake: GW('stole')[1] },
];

async function girlShot(t, o = {}) {
  const img = await clip('girl', Math.min(t, G_END - .02));
  const [hx, hy, hr] = hand(t * FPS, o.hand ?? .5);
  ctx.save(); if (o.filter) ctx.filter = o.filter;
  ctx.translate(W / 2 + hx, H / 2 + hy); ctx.rotate(hr); ctx.translate(-W / 2, -H / 2);
  cover(img, o.z || 1.04, o.fx ?? .5, o.fy ?? .4);
  ctx.restore(); ctx.filter = 'none';
}
/* her in a rounded window on the right */
async function girlPip(t, a) {
  /* top-right, but below the hook band while the hook text is up (the first 3 s) */
  const img = await clip('girl', t), k = eBack(prog(t, a, a + .2), 1.8), x = 650, y = a < 3 ? 640 : 290, w = 260, h = 360;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; rrect(x - 6, y - 6, w + 12, h + 12, 34); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(x, y, w, h, 28); ctx.clip();
  const s = Math.max(w / img.width, h / img.height) * 1.45, iw = img.width * s, ih = img.height * s;
  ctx.drawImage(img, x + w / 2 - iw * .5, y + h / 2 - ih * .33, iw, ih);
  ctx.restore(); ctx.restore();
}
/* a small, classy NO ADS stamp */
function smallStamp(t, a, cx, cy) {
  if (t < a) return;
  const k = eOut(prog(t, a, a + .16)), s = lerp(2, 1, k);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.12); ctx.scale(s, s); ctx.globalAlpha = clamp((t - a) / .06, 0, 1);
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '4px'; ctx.textAlign = 'center';
  const w = ctx.measureText('NO ADS').width + 60, h = 130;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20; ctx.fillStyle = 'rgba(255,255,255,.88)'; rrect(-w / 2, -h / 2, w, h, 18); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#d7262c'; ctx.lineWidth = 8; rrect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 12); ctx.stroke();
  ctx.fillStyle = '#d7262c'; ctx.fillText('NO ADS', 0, 33);
  ctx.restore();
}
/* captions: three words at a time, the one being said in yellow */
function girlCaptions(t) {
  if (!GSHOWCAPS || t >= G_END) return;
  const L = GIRL_WORDS, i = L.findIndex((w, k) => t >= w[1] - .04 && (k === L.length - 1 ? t < w[2] + .3 : t < L[k + 1][1] - .04) && t < w[2] + .5);
  if (i < 0) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?-]$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i)), size = 84;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0]), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), s = Math.min(1, 820 / tot);
  const up = t >= GCUTS[1].from && t < GCUTS[1].to; /* over the lonely balloon the words go above it */
  ctx.translate(505, up ? 820 : 1360); ctx.scale(s, s);
  let x = -tot / 2;
  words.forEach((w, j) => { ctx.strokeStyle = '#000'; ctx.lineWidth = size * .2; ctx.strokeText(w, x, size * .35); ctx.fillStyle = c[j] === i ? '#ffd23f' : '#fff'; ctx.fillText(w, x, size * .35); x += ws[j] + sp; });
  ctx.restore();
}
/* the big end card (as the cockroach video's): icon, name, "Now on the App Store", "No ads." */
function bigCard(t, a) {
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

REELS[11] = {
  frames: GT(G_TOTAL),
  grain: .025,
  async draw(f) {
    const t = f / FPS;
    if (t >= G_END) {
      /* the town, blurring and dimming under the card */
      const d = t - G_END;
      await shot('empire', f, GT(G_END), { speed: .6, zoom: [[GT(G_END), 1.3, .5, .5]], filter: `blur(${Math.min(14, d * 60)}px) brightness(${1 - Math.min(.45, d * 2)})` });
      bigCard(t, G_END + .15);
      return;
    }
    const cut = GCUTS.find(c => t >= c.from && t < c.to);
    const [sx, sy] = cut && cut.shake ? shakeAt(f, [GT(cut.shake)], 14) : [0, 0];
    ctx.save(); ctx.translate(sx, sy);
    if (cut) {
      const o = Object.assign({}, cut.o);
      if (cut.push) { const q = eIO(prog(t, cut.from, cut.to)); o.z = lerp(cut.push[0], cut.push[1], q); o.fx = cut.push[2]; o.fy = cut.push[3]; }
      await shot(cut.id, f, GT(cut.from), o);
      blink(f, GT(cut.from), .4);
      if (cut.stamp) smallStamp(t, GW('ads')[1], 430, 930);
      ctx.restore();
      await girlPip(t, cut.from);
    } else {
      /* her: a gentle punch-in for "none", the reaction after "pilot", and the confident look at "honestly" */
      let z = 1.04;
      if (t >= GW('like')[1] && t < GW('and')[1]) z = 1.12;
      if (t >= GW('honestly')[1] - .05) z = 1.04 + .14 * eOut(prog(t, GW('honestly')[1] - .05, GW('honestly')[1] + .25));
      if (t >= GW('pilot')[2] + .1 && t < GW('okay', 8)[1]) z = 1.15;
      await girlShot(t, { z });
      ctx.restore();
    }
    girlCaptions(t);
  },
};

/* ======================= sound (sfx.js): light effects under her voice ======================= */
REELS[11].sfx = [
  [GT(GCUTS[0].from), 'whoosh', { short: 1, g: .4 }], [GT(GW('ads')[1]), 'boom', { g: .6 }], [GT(GW('ads')[1]), 'clap', { g: .45 }],   /* NO ADS */
  [GT(GCUTS[1].from), 'whoosh', { short: 1, g: .4 }], [GT(GCUTS[1].from) + 4, 'fwoosh', { g: .35 }],                                /* the lonely balloon */
  [GT(GCUTS[2].from), 'whoosh', { short: 1, g: .4 }], [GT(GCUTS[2].from), 'notif', { g: .5 }], [GT(GW('stole')[1]), 'kick', { g: .5 }], /* Smugg Air */
  [GT(G_END + .15), 'boom', { g: .9 }], [GT(G_END + .15), 'pop'], [GT(G_END + .15) + 3, 'shimmer', { g: .5 }], [GT(G_END + .6), 'uicoin', { g: .6 }], /* the end card */
];
