/* The presenter TikTok (REELS[9]): a keyed presenter in the bottom-left talks over full-frame gameplay that follows
   her words, with word-by-word captions and a few punchy overlays (a NO ADS stamp, airplane mode, crossed-out energy bar
   and pop-ups, pilot cards, bursting stars, confetti), then the end card.
     python3 tiktok_prep.py <in> <raw> tiktok-words.js            (keys her, speeds her up, aligns her words)
     PAGE=tiktok.html node render.js <raw> <out>/silent 9         (CAPS=0 for the version without captions)
     REELS_JS=noads.js,tiktok-words.js,tiktok.js node sfx.js …    then tiktok_mix.py puts her voice on top
   Everything is timed from her aligned words (TIKTOK_WORDS, seconds on the reel's clock), not from beats: the cuts land
   on the words she says. y 250–600 stays empty for the first 3 s (the on-screen hook is added in TikTok). */
CLIP_EXT.presenter = 'png';
const TT = s => Math.round(s * FPS);
/* the first time a word (as written, lower case, no punctuation) is said, from a given time */
const W_ = (w, after = 0) => { const x = TIKTOK_WORDS.find(v => v[0].toLowerCase().replace(/[^a-z-]/g, '') === w && v[1] >= after - .01); if (!x) throw new Error('no word ' + w); return x[1]; };
const VOICE_END = TIKTOK_SEGS[2].start + TIKTOK_SEGS[2].frames / FPS;
const T_END = W_('download');                       /* the end card comes in on "Download" */
const T_OUT = TIKTOK_WORDS[TIKTOK_WORDS.length - 1][2] + .25; /* she slides out after "board" */
const SHOW_CAPS = typeof CAPS === 'undefined' ? true : CAPS;

/* ---------- the presenter ---------- */
async function presenter(f) {
  const t = f / FPS; if (t >= VOICE_END) return;
  const i = TIKTOK_SEGS.filter(s => t >= s.start).length - 1;
  const img = await clip('presenter', t);
  /* jump-cut framing per clip: a little closer on the second */
  const sc = [1, 1.07, 1][i], h = 900 * sc, w = h * img.width / img.height;
  const out = eIn(prog(t, T_OUT, T_OUT + .35));
  ctx.save(); ctx.shadowColor = 'rgba(10,4,24,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 6;
  ctx.drawImage(img, -30 - out * 600, H - h + 6 + out * 200, w, h);
  ctx.restore();
}

/* ---------- captions: three words at a time, the word being said in yellow ---------- */
const CHUNKS = (() => {
  const out = []; let cur = [];
  TIKTOK_WORDS.forEach((w, k) => {
    cur.push(w);
    const end = /[.,:]$/.test(w[0]) || cur.length === 3 || (TIKTOK_WORDS[k + 1] && TIKTOK_WORDS[k + 1][3] !== w[3]);
    if (end) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
function captions(f) {
  if (!SHOW_CAPS) return;
  const t = f / FPS;
  const ci = CHUNKS.findIndex((c, k) => t >= c[0][1] - .05 && (k === CHUNKS.length - 1 ? t < c[c.length - 1][2] + .5 : t < CHUNKS[k + 1][0][1] - .05));
  if (ci < 0) return;
  const c = CHUNKS[ci], words = c.map(w => w[0].replace(/[.,:]$/, '')), size = 84, y = f >= TT(T_END) ? 640 : 700;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const s = Math.min(1, 840 / tot), k0 = eBack(prog(t, c[0][1] - .05, c[0][1] + .08), 2);
  ctx.translate(510, y); ctx.scale(s * lerp(.85, 1, k0), s * lerp(.85, 1, k0));
  let x = -tot / 2;
  words.forEach((w, j) => {
    const on = t >= c[j][1] - .03 && (j === words.length - 1 || t < c[j + 1][1] - .03), said = t >= c[j][1] - .03;
    const pk = on ? 1 + .1 * Math.exp(-(t - c[j][1]) * 10) : 1;
    ctx.save(); ctx.translate(x + ws[j] / 2, 0); ctx.scale(pk, pk);
    ctx.strokeStyle = '#000'; ctx.lineWidth = size * .2; ctx.strokeText(w, -ws[j] / 2, size * .35);
    ctx.fillStyle = on ? '#ffd23f' : said ? '#fff' : 'rgba(255,255,255,.92)'; ctx.fillText(w, -ws[j] / 2, size * .35);
    ctx.restore();
    x += ws[j] + sp;
  });
  ctx.restore();
}

/* ---------- overlays ---------- */
/* a red rubber stamp, slammed */
function stamp(f, a, text, cx, cy, o = {}) {
  if (f < a || (o.until && f > o.until)) return;
  const k = eOut(prog(f, a, a + 5)), s = lerp(2.6, 1, k) * (o.s || 1), fade = o.until ? 1 - prog(f, o.until - 6, o.until) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.18 + (1 - k) * .2); ctx.scale(s, s); ctx.globalAlpha = clamp((f - a) / 2, 0, 1) * fade;
  ctx.font = '900 150px Inter'; ctx.letterSpacing = '2px'; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 90, h = 200;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.fillStyle = 'rgba(255,255,255,.9)'; rrect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#e8262c'; ctx.lineWidth = 14; rrect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 18); ctx.stroke();
  ctx.lineWidth = 4; rrect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 60, 12); ctx.stroke();
  ctx.fillStyle = '#e8262c'; ctx.fillText(text, 0, 54);
  ctx.restore();
  if (f < a + 8) { /* dust ring on impact */
    const q = prog(f, a + 3, a + 8); ctx.save(); ctx.globalAlpha = (1 - q) * .6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10 * (1 - q);
    ctx.beginPath(); ctx.ellipse(cx, cy, 260 + q * 160, 140 + q * 90, -.18, 0, 7); ctx.stroke(); ctx.restore();
  }
}
/* a plane glyph pointing right, centred, about s px long */
function planeGlyph(x, y, s, rot = 0, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100); ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(50, 0); ctx.quadraticCurveTo(50, -6, 40, -6); ctx.lineTo(12, -6); ctx.lineTo(-10, -44); ctx.lineTo(-22, -44); ctx.lineTo(-6, -6);
  ctx.lineTo(-32, -6); ctx.lineTo(-42, -20); ctx.lineTo(-50, -20); ctx.lineTo(-44, 0); ctx.lineTo(-50, 20); ctx.lineTo(-42, 20); ctx.lineTo(-32, 6);
  ctx.lineTo(-6, 6); ctx.lineTo(-22, 44); ctx.lineTo(-10, 44); ctx.lineTo(12, 6); ctx.lineTo(40, 6); ctx.quadraticCurveTo(50, 6, 50, 0); ctx.fill(); ctx.restore();
}
/* a phone-settings style airplane-mode tile, popping in, with a switch that flips on */
function airplaneTile(f, a, b, cx, cy) {
  if (f < a || f >= b) return;
  const k = eBack(prog(f, a, a + 7), 2) * (1 - eIn(prog(f, b - 5, b))), on = prog(f, a + 6, a + 11);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; ctx.fillStyle = 'rgba(28,28,32,.92)'; rrect(-230, -70, 460, 140, 36); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#ff9500'; rrect(-205, -45, 90, 90, 22); ctx.fill(); planeGlyph(-160, 0, 66, -Math.PI / 2 + .0);
  ctx.font = '700 40px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('Airplane Mode', -95, 14);
  ctx.restore();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  const sx = 150, col = on > .5 ? '#34c759' : '#555';
  ctx.fillStyle = col; rrect(sx - 4, -26, 100, 52, 26); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx + 22 + on * 52, 0, 22, 0, 7); ctx.fill();
  ctx.restore();
}
/* a little plane crossing the sky with a contrail */
function planeFly(f, a, b) {
  if (f < a || f > b) return;
  const k = prog(f, a, b), x = lerp(-120, 1180, k), y = lerp(520, 330, k) + Math.sin(k * 3) * 10;
  ctx.save(); const g = ctx.createLinearGradient(x - 700, y, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.8)');
  ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 700, y + 100); ctx.lineTo(x - 40, y + 4); ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 12; planeGlyph(x, y, 120, -.14); ctx.restore();
}
/* icons that get crossed out: energy bar, pop-up, waiting */
function nopeIcon(f, a, cross, b, kind, cx, cy) {
  if (f < a || f >= b) return;
  const k = eBack(prog(f, a, a + 6), 2) * (1 - eIn(prog(f, b - 5, b)));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 24; ctx.fillStyle = 'rgba(255,255,255,.95)'; rrect(-110, -110, 220, 220, 44); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 'energy') {
    ctx.strokeStyle = '#222'; ctx.lineWidth = 10; rrect(-70, -36, 128, 72, 14); ctx.stroke(); ctx.fillStyle = '#222'; rrect(60, -14, 14, 28, 4); ctx.fill();
    ctx.fillStyle = '#34c759'; rrect(-58, -24, 40, 48, 6); ctx.fill();
    ctx.fillStyle = '#ffcc00'; ctx.beginPath(); ctx.moveTo(8, -60); ctx.lineTo(-22, 8); ctx.lineTo(0, 8); ctx.lineTo(-10, 60); ctx.lineTo(26, -10); ctx.lineTo(4, -10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.stroke();
  } else if (kind === 'popup') {
    ctx.fillStyle = '#ddd'; rrect(-76, -62, 152, 124, 14); ctx.fill(); ctx.fillStyle = '#3a86ff'; rrect(-76, -62, 152, 30, 14); ctx.fill(); ctx.fillRect(-76, -46, 152, 14);
    ctx.font = '900 52px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#222'; ctx.fillText('AD', 0, 38);
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Inter'; ctx.fillText('×', 60, -40);
  } else {
    ctx.strokeStyle = '#222'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.moveTo(0, 0); ctx.lineTo(32, 18); ctx.stroke();
    ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8262c'; ctx.fillText('4h', 0, 104 - 14);
  }
  if (f >= cross) {
    const q = eOut(prog(f, cross, cross + 5));
    ctx.strokeStyle = '#e8262c'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(-100 + 200 * q, -100 + 200 * q); ctx.stroke();
  }
  ctx.restore();
}
/* the game's pilot applicants as cards flying out (the crew screen's look) */
const PILOTS = [['Mira K.', 'Senior', '#ff7a59'], ['Selin T.', 'Experienced', '#3ab6a5'], ['Barış İ.', 'Experienced', '#5a8de0'], ['Tuğba B.', 'Rookie', '#9b7be0']];
function pilotCards(f, a, b) {
  if (f < a || f > b) return;
  PILOTS.forEach(([n, lvl, col], i) => {
    const s0 = a + i * 4; if (f < s0) return;
    const k = eOut(prog(f, s0, s0 + 9)), fade = 1 - prog(f, b - 5, b);
    const x = lerp(540, [690, 610, 700, 620][i], k), y = lerp(1000, [830, 990, 1150, 1310][i], k), r = lerp(0, [-.08, .06, -.05, .07][i], k);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); ctx.rotate(r); ctx.scale(lerp(.4, 1, k), lerp(.4, 1, k));
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.fillStyle = '#fff'; rrect(-230, -70, 460, 140, 30); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-160, 0, 44, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 44px BC'; ctx.textAlign = 'center'; ctx.fillText(n[0], -160, 15);
    ctx.textAlign = 'left'; ctx.fillStyle = '#2b2350'; ctx.font = '700 38px B'; ctx.fillText(n, -98, -6);
    ctx.fillStyle = '#6c6488'; ctx.font = '500 28px B'; ctx.fillText(lvl + ' pilot', -98, 32);
    ctx.fillStyle = '#2b2350'; rrect(110, -32, 100, 64, 18); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 30px B'; ctx.textAlign = 'center'; ctx.fillText('Hire', 160, 10);
    ctx.restore();
  });
}
/* gold stars bursting out from a point */
function starBurst(f, a, cx, cy, n = 14) {
  if (f < a || f > a + 26) return;
  const R = mulberry32(a);
  for (let i = 0; i < n; i++) {
    const ang = R() * Math.PI * 2, sp = 260 + R() * 360, q = eOut(prog(f, a, a + 22)), x = cx + Math.cos(ang) * sp * q, y = cy + Math.sin(ang) * sp * q + q * q * 80, s = (22 + R() * 26) * (1 - prog(f, a + 14, a + 26));
    ctx.save(); ctx.translate(x, y); ctx.rotate(q * 3 * (R() - .5)); ctx.fillStyle = R() < .5 ? '#ffc23d' : '#ffe27a'; ctx.strokeStyle = '#b97a00'; ctx.lineWidth = 3;
    ctx.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? s * .45 : s, aa = j / 10 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
/* confetti falling over the whole screen */
function confetti(f, a, b) {
  if (f < a || f > b) return;
  const R = mulberry32(7), cols = ['#ff5e3a', '#ffc23d', '#14a39a', '#9b7be0', '#5aa9e6', '#ff6fa8', '#22a45d'];
  for (let i = 0; i < 120; i++) {
    const t = (f - a - R() * 10) / FPS; if (t < 0) { R(); R(); R(); continue; }
    const x0 = R() * W, vy = 700 + R() * 600, sw = R() * 6;
    const x = x0 + Math.sin(t * 4 + sw) * 40, y = -40 + t * vy * (1 - Math.exp(-t * 3)) + (t < .25 ? 0 : 0) - (1 - Math.min(1, t * 4)) * 0;
    ctx.save(); ctx.translate(x, y + (R() - .5) * 0 - (i % 3) * 30); ctx.rotate(t * 6 + sw); ctx.scale(1, Math.cos(t * 9 + sw));
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-10, -6, 20, 12); ctx.restore();
  }
}
/* a red alert: pulsing red edges */
function redAlert(f, a, b) {
  if (f < a || f > b) return;
  const p = .5 + .5 * Math.sin((f - a) * .7), fade = 1 - prog(f, b - 6, b);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(230,20,30,${(.35 + .3 * p) * fade})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function chip(f, a, text, y = 1300) { cap(f, a, null, text, y, { style: 'dark', size: 50, x: 720 }); }

/* ======================= the TikTok ======================= */
REELS[9] = {
  frames: TT(VOICE_END + 2.0),
  grain: .02,
  async draw(f) {
    const t = f / FPS;
    const w = x => TT(W_(x)), wa = (x, after) => TT(W_(x, after));
    const hits = [0, w('zero'), w('offline'), w('no'), w('you'), w('rivals'), w('brutal'), w('hire'), w('sign'), wa('build', 18), wa('zero', 19), TT(T_END)];
    const [sx, sy] = shakeAt(f, hits, 9);
    ctx.save(); ctx.translate(sx, sy);
    if (f < TT(T_END)) {
      /* the gameplay behind her, cut on her words */
      const cuts = [
        [0, 'empire', { speed: .7, zoom: [[0, 1.5, .5, .45], [w('zero'), 1.3, .5, .45]] }],
        [w('and'), 'climb', { start: 0, speed: .9, zoom: [[w('and'), 1.15, .5, .5], [w('perfect'), 1.35, .45, .45]] }],
        [w('no'), 'collect', { speed: .9, zoom: [[w('no'), 1.25, .5, .45]] }],
        [w('you'), 'flight', { start: 0, zoom: [[w('you'), 1.3, .4, .7], [w('one'), 1.5, .38, .75]] }],
        [wa('and', 13), 'town10d', { zoom: [[wa('and', 13), 1.7, .36, .5], [wa('and', 13) + 4, 1.4, .45, .5]] }],
        [w('build'), 'town40', { zoom: [[w('build'), 1.6, .36, .5], [w('build') + 4, 1.35, .45, .5]] }],
        [w('from'), 'town90', { zoom: [[w('from'), 1.5, .4, .5], [w('from') + 4, 1.3, .45, .5]] }],
        [w('there'), 'empire', { zoom: [[w('there'), 1.4, .5, .5], [w('there') + 5, 1.2, .5, .5]] }],
        [w('the', 14.3), 'poach2', { zoom: [[w('the', 14.3), 1.25, .5, .42], [w('brutal'), 1.45, .5, .38]] }],
        [w('hire'), 'crew2', { zoom: [[w('hire'), 1.3, .5, .25]], filter: 'brightness(.85)' }], /* the top of the crew screen: its lower lines are still part Turkish */
        [w('sign'), 'hotels', { zoom: [[w('sign'), 1.3, .55, .45]], filter: 'brightness(.85)' }],
        [w('influencers'), 'agency', { zoom: [[w('influencers'), 1.3, .45, .45]], filter: 'brightness(.85)' }],
        [wa('build', 18), 'hqbaron', { zoom: [[wa('build', 18), 1.35, .5, .35], [wa('build', 18) + 6, 1.15, .5, .4]] }],
        [wa('zero', 19), 'show', { start: 40, filter: 'brightness(1.15) saturate(1.2)', zoom: [[wa('zero', 19), 1.35, .5, .5], [wa('zero', 19) + 5, 1.15, .5, .5]] }],
      ];
      const [f0, id, o] = cuts.filter(c => f >= c[0]).pop();
      await shot(id, f, f0, Object.assign({ seed: cuts.findIndex(c => c[0] === f0) }, o));
      blink(f, f0, .45);
      /* the effects, on her words */
      stamp(f, w('ads'), 'NO ADS', 640, 1000, { until: w('and') });
      airplaneTile(f, w('offline'), w('no'), 640, 860);
      planeFly(f, w('perfect'), w('no') + 4);
      nopeIcon(f, w('energy'), w('bar'), w('you'), 'energy', 800, 840);
      nopeIcon(f, w('pop-ups'), w('pop-ups') + 8, w('you'), 'popup', 800, 1080);
      nopeIcon(f, w('waiting'), w('waiting') + 8, w('you'), 'wait', 800, 1320);
      if (f >= w('one') && f < wa('and', 13)) chip(f, w('one'), '1 balloon');
      const grow = [[wa('and', 13), '10 balloons'], [w('build'), '40 balloons'], [w('from'), '90 balloons'], [w('there'), '164 balloons']].filter(g => f >= g[0] && f < w('the', 14.3)).pop();
      if (grow) chip(f, grow[0], grow[1]);
      redAlert(f, w('rivals'), w('hire'));
      pilotCards(f, w('pilots'), w('sign'));
      starBurst(f, w('hotels'), 700, 900); starBurst(f, w('influencers'), 700, 900);
      confetti(f, w('holding'), wa('zero', 19) + 10);
      stamp(f, wa('ads', 19), 'NO ADS', 640, 1000, { until: TT(T_END) });
    } else {
      /* the card's lines wait until she has slid out of the corner */
      await endNative(f, TT(T_END) + 18, { dy: 70 });
    }
    flash(f, TT(T_END), .5, 6);
    ctx.restore();
    await presenter(f);
    captions(f);
  },
};

/* ======================= sound (sfx.js): light effects under her voice ======================= */
{
  const w = x => TT(W_(x)), wa = (x, a) => TT(W_(x, a));
  REELS[9].sfx = [
    [w('ads'), 'boom', { g: .9 }], [w('ads'), 'clap', { g: .7 }],                                  /* NO ADS */
    [w('and'), 'whoosh', { short: 1, g: .5 }], [w('offline'), 'pop'], [w('offline') + 8, 'uiclick'], /* airplane mode */
    [w('perfect'), 'whoosh', { g: .6 }],                                                            /* the plane */
    [w('no'), 'whoosh', { short: 1, g: .5 }], [w('energy'), 'pop'], [w('bar'), 'buzz', { g: .4 }],
    [w('pop-ups'), 'pop'], [w('pop-ups') + 8, 'buzz', { g: .4 }], [w('waiting'), 'pop'], [w('waiting') + 8, 'buzz', { g: .4 }],
    [w('you'), 'fwoosh', { g: .6 }], [w('one'), 'uicoin'],                                          /* one balloon lifts */
    ...[wa('and', 13), w('build'), w('from'), w('there')].map((x, i) => [x, 'build', { g: .6 + i * .08 }]),
    [w('rivals'), 'whoosh', { short: 1, g: .5 }], [w('brutal'), 'boom', { g: .9 }], [w('brutal'), 'buzz', { g: .35 }],
    ...[0, 4, 8, 12].map(d => [w('pilots') + d, 'pop', { g: .6 }]),
    [w('hotels'), 'ding', { g: .6 }], [w('hotels'), 'kaching', { g: .5 }], [w('influencers'), 'ding', { g: .6 }], [w('influencers'), 'notif', { g: .5 }],
    [w('holding'), 'fanfare', { g: .7 }], [w('holding'), 'shimmer', { g: .6 }],
    [wa('ads', 19), 'boom', { g: 1 }], [wa('ads', 19), 'clap', { g: .7 }],
    ...endNoAds(TT(T_END)),
  ];
}
