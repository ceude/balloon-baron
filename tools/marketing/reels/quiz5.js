/* The quiz reel (REELS[17]): "Cappadocia. Albuquerque. Luxor. Bristol. The Maasai Mara. What do these five places have
   in common?" The answer is hot air balloons, and the twist is that the game has all five. Every picture is the
   prototype's own gameplay, captured by quiz5cap.js: each region's town at its fullest at sunrise (once with the sky's
   balloons left out, for the quiz, once as the game draws it, for the answer), each region in flight over its own land
   (Luxor's temples and the Nile, Bristol's green, the Mara's herds), the world map, the founder's first balloon, the
   fleet growing and the Balloon Show. Over it, on this canvas: a teal/orange grade, grain, light leaks, push-ins and
   zoom-blur whips cut on the narrator's words, location tags with a small map whose route hops between the five pins,
   the five towns snapping into a grid under the question, a pause-and-guess beat (a ticking ring, a comment bubble
   with a blinking cursor), a held "Got it?", the reveal (the grid's skies fill with balloons), a key-phrase card per
   fact, the store card and the end card (howto3.js's). The narrator's script is quiz5-script.txt (the user's Gemini TTS).
     NODE_PATH=$(npm root -g) node tools/appstore/v2/shots.js <raw> iphone; node quiz5cap.js <raw>    (the gameplay)
     HOLD="it?=1.1,answer.=0.55" MINPAUSE=0.45 TEMPO=1.03 python3 howto_prep.py <vo.wav> <raw> quiz5-words.js quiz5-script.txt QUIZ5
     PAGE=quiz5.html node render.js <raw> <out> 17
     sound: the earshot takes listed in SAMPLES5 below, rendered into <raw>/sfx (earshot make --sound <id> -o <name>.wav),
       then SAMPLES=<raw>/sfx REELS_JS=noads.js,howto-words.js,howto.js,howto2-words.js,howto2.js,howto3-words.js,howto3.js,quiz5-words.js,quiz5.js node sfx.js <silent dir> <out dir> 17
     tiktok_mix.py <silent.mp4> <raw>/voice.wav <out dir>/reel17-sfx.wav <out.mp4> 0.35
   Only what the narrator says is claimed; the key-phrase cards keep the script's words. The fleet counter in the
   "one basket" beat shows the captured fleets' real sizes (1, 10, 40, 380). */
const Q5W = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const Q5 = (w, after = 0) => { w = Q5W(w); const x = QUIZ5_WORDS.find(v => Q5W(v[0]) === w && v[1] >= after - .01); if (!x) throw new Error('word ' + w); return x[1]; };
const Q5E = (w, after = 0) => { const s = Q5(w, after); return QUIZ5_WORDS.find(v => v[1] === s)[2]; };
const E5 = QUIZ5_VO_END + .1, TOT5 = E5 + 2.2;
const CARD5 = { from: Q5('balloon', 42) - .1, to: E5 - .1 };
/* the earshot takes sfx.js mixes in (SAMPLES dir): name -> earshot design id */
const SAMPLES5 = { whoosh_big: 'pro_whoosh_big/windy', whoosh_swell: 'pro_whoosh_big/swell', whoosh_fast: 'whoosh/fast', whoosh_soft: 'whoosh/soft', swoosh_in: 'swoosh/in', pass_air: 'whoosh/pass',
  riser_air: 'riser/air', riser_snatch: 'riser/snatch', riser_tension: 'riser/tension', riser_swell: 'riser/swell', impact_blast: 'impact/blast', impact_deep: 'pro_impact/deep', boom_wide: 'boom/wide',
  braam: 'braam/hit', sub_drop: 'sub_drop/pro', sting: 'sting/reveal', slam: 'slam/title', tick: 'clock/tick', key: 'pro_typing_key/soft', typing: 'pro_typing_run/soft', pop: 'pop/soft', pluck: 'pop/pluck',
  chime: 'notify/single', chime2: 'notify/lift', chime3: 'notify/mid_tine', sparkle: 'sparkle/burst', magic: 'magic/cast', crowd: 'crowd/cheer', fire_whoosh: 'fire/whoosh', wind: 'wind/open --dur 12',
  heart: 'heartbeat/pulse', glitch: 'glitch/short', reverse: 'reverse_swell/breath' };

/* the five places, in the narrator's order: the clips (town, town with an empty sky, flight), the tag, the map city */
const PLACES = [
  { r: 'cap', name: 'CAPPADOCIA', country: 'TÜRKIYE' }, { r: 'abq', name: 'ALBUQUERQUE', country: 'USA' }, { r: 'lux', name: 'LUXOR', country: 'EGYPT' },
  { r: 'bri', name: 'BRISTOL', country: 'UK' }, { r: 'mara', name: 'MAASAI MARA', country: 'KENYA' },
];
const PL = Object.fromEntries(PLACES.map((p, i) => [p.r, Object.assign(p, { i })]));

/* ---------- the cuts, each on a spoken word ---------- */
const T5 = { what: Q5('what'), pause: Q5('pause'), comment: Q5('comment'), got: Q5('got'), it: Q5E('it?'), hot: Q5('hot'), balloons: Q5('balloons', 12), twist: Q5('now'), baron: Q5('baron', 41) };
const S5 = [
  ['n_cap', 0], ['n_abq', Q5('albuquerque') - .04], ['n_lux', Q5('luxor') - .04], ['n_bri', Q5('bristol') - .04], ['n_mara', Q5('the') - .04],
  ['grid', T5.what - .06], ['pause', T5.pause - .04], ['comment', T5.comment - .04], ['gotit', T5.got - .04], ['reveal', T5.hot - .05],
  ['f_cap', Q5('cappadocia', 14) - .06], ['f_cap2', Q5('with', 15) - .04], ['f_cap3', Q5('single') - .04],
  ['f_abq', Q5('albuquerque', 19) - .05], ['f_abq2', Q5('biggest', 19) - .04],
  ['f_lux', Q5('in', 22) - .05], ['f_lux2', Q5('float') - .04], ['f_lux3', Q5('kings') - .04],
  ['f_bri', Q5('bristol', 26) - .05], ['f_bri2', Q5('world\'s') - .04], ['f_bri3', Q5('huge') - .04], ['f_bri4', Q5('every') - .04],
  ['f_mara', Q5('and', 32) - .05], ['f_mara2', Q5('drift') - .04], ['f_mara3', Q5('great') - .04],
  ['twist', T5.twist - .05], ['all5', Q5('you', 36.3) - .04], ['all5b', Q5('in', 37.8) - .04],
  ['basket', Q5('start') - .04], ['grow', Q5('and', 40.3) - .02], ['baron', T5.baron - .12], ['card', CARD5.from], ['end', E5],
];
const seg5 = t => { let i = 0; while (i + 1 < S5.length && t >= S5[i + 1][1]) i++; return [S5[i][0], S5[i][1], i + 1 < S5.length ? S5[i + 1][1] : TOT5, i]; };
const at5 = id => S5.find(s => s[0] === id)[1];
/* captions are hidden while a title or a card shows the same words: [from word time, to word end] */
const NOCAP = [[0, at5('pause') - .02], [T5.got - .05, at5('f_cap') - .1], [Q5('more', 15), Q5E('sunrise.') + .2], [Q5('biggest', 19), Q5E('earth.') + .2], [Q5('valley'), Q5E('dawn.') + .2],
  [Q5("world's"), Q5E('summer.') + .2], [Q5('above', 33), Q5E('migration.') + .2], [T5.twist - .05, at5('all5') - .02], [T5.baron - .12, Q5('free', 43) - .05]];
/* cuts that whip (a zoom-blur into the new shot) and cuts that get a light leak */
const WHIP5 = { n_abq: 1, n_lux: 1, n_bri: 1, n_mara: 1, f_cap2: 1, f_abq: 1, f_abq2: 1, f_lux: 1, f_lux2: 1, f_bri: 1, f_bri3: 1, f_mara: 1, f_mara2: 1, all5: 1, basket: 1, baron: 1 };
const LEAK5 = { n_cap: 1, n_lux: -1, n_mara: 1, reveal: 1, f_abq: -1, f_lux2: 1, f_bri3: -1, f_mara2: 1, baron: 1, card: -1 };
const GOLD5 = '#ffc95a', CORAL = '#ff7a4a', SKY5 = '#7fd8ff', MINT = '#8dffc4';

/* ---------- picture helpers ---------- */
/* footage inside a rectangle (the whole screen by default), zoomed about (fx, fy) of the picture */
function coverIn(img, x, y, w, h, z = 1, fx = .5, fy = .5) {
  const s = Math.max(w / img.width, h / img.height) * z, iw = img.width * s, ih = img.height * s;
  const dx = clamp(x + w / 2 - fx * iw, x + w - iw, x), dy = clamp(y + h / 2 - fy * ih, y + h - ih, y);
  ctx.drawImage(img, dx, dy, iw, ih);
}
const GRADE = 'contrast(1.08) saturate(1.14) brightness(.98)';
/* a shot: footage with the grade, a push (z0 -> z1 over the shot), and a zoom-blur whip into it */
async function cam5(id, t, a, b, o = {}) {
  const u = t - a, k = clamp(u / Math.max(.2, (o.len || (b - a))), 0, 1);
  const img = await clip(id, o.ct != null ? o.ct : (o.start || 0) / FPS + u * (o.speed || 1));
  const z = lerp(o.z0 ?? 1.04, o.z1 ?? 1.2, (o.ease || eOut)(k)), fx = lerp(o.fx0 ?? o.fx ?? .5, o.fx1 ?? o.fx ?? .5, eIO(k)), fy = lerp(o.fy0 ?? o.fy ?? .5, o.fy1 ?? o.fy ?? .5, eIO(k));
  ctx.save(); ctx.filter = (o.filter || GRADE);
  const whip = o.whip ? 1 - prog(u, 0, .16) : 0;
  if (whip > 0) {
    /* the whip: the new shot arrives zoomed and smeared, then settles */
    for (let i = 5; i >= 0; i--) { ctx.globalAlpha = i ? .22 : 1; coverIn(img, 0, 0, W, H, z * (1 + whip * (.35 + i * .05)), fx, fy); }
  } else coverIn(img, 0, 0, W, H, z, fx, fy);
  ctx.restore();
}
/* the grade's colour: warm highlights, teal shadows, a soft vignette */
function grade5(a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'soft-light'; let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,170,110,.55)'); g.addColorStop(.55, 'rgba(255,150,100,.25)'); g.addColorStop(1, 'rgba(20,80,110,.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; g = ctx.createRadialGradient(540, 900, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,4,18,.62)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function lightLeak5(t, a, side = 1) {
  const d = t - a; if (d < 0 || d > .75) return;
  const al = Math.sin(Math.PI * d / .75) * .6, x = side > 0 ? W * (.95 - d * .7) : W * (.05 + d * .7);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, H * .32, 0, x, H * .38, 950); g.addColorStop(0, `rgba(255,190,110,${al})`); g.addColorStop(.35, `rgba(255,96,64,${al * .5})`); g.addColorStop(1, 'rgba(255,60,40,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
/* readable shade where the words sit */
function shade5(top = .22, bot = .38) {
  let g = ctx.createLinearGradient(0, 0, 0, H * top); g.addColorStop(0, 'rgba(8,4,20,.55)'); g.addColorStop(1, 'rgba(8,4,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * top);
  g = ctx.createLinearGradient(0, H * (1 - bot), 0, H); g.addColorStop(0, 'rgba(8,4,20,0)'); g.addColorStop(.6, 'rgba(8,4,20,.5)'); g.addColorStop(1, 'rgba(8,4,20,.7)'); ctx.fillStyle = g; ctx.fillRect(0, H * (1 - bot), W, H * bot);
}
/* a heavy title that pops in; parts in {braces} coloured */
function title5(text, y, a, t, o = {}) {
  if (t < a || (o.until && t > o.until)) return;
  const k = eOut(prog(t, a, a + .2)), sc = lerp(o.from ?? 1.25, 1, k) * (o.scale || 1), size = o.size || 110;
  ctx.save(); ctx.translate(o.x || 500, y); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, (t - a) / .06) * (o.a ?? 1);
  ctx.font = `${o.weight || 900} ${size}px Inter`; ctx.letterSpacing = `${o.track ?? -size * .03}px`; ctx.textAlign = 'left';
  const parts = text.split(/(\{[^}]+\})/).filter(Boolean).map(p => p[0] === '{' ? [p.slice(1, -1), o.col || GOLD5] : [p, '#ffffff']);
  const tw = parts.reduce((s, [p]) => s + ctx.measureText(p).width, 0), f = Math.min(1, (o.maxW || 860) / tw); ctx.scale(f, f);
  let x = -tw / 2; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40;
  ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,2,14,.75)'; ctx.lineWidth = size * .1;
  for (const [p, c] of parts) { ctx.strokeText(p, x, size * .35); ctx.fillStyle = c; ctx.fillText(p, x, size * .35); x += ctx.measureText(p).width; }
  ctx.restore();
}
/* a map pin (a teardrop with a hole) */
function pinIcon(x, y, s, col = CORAL) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, s * .95); ctx.bezierCurveTo(-s * .2, s * .55, -s * .62, s * .22, -s * .62, -s * .18);
  ctx.arc(0, -s * .18, s * .62, Math.PI, 0); ctx.bezierCurveTo(s * .62, s * .22, s * .2, s * .55, 0, s * .95); ctx.fill();
  ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.arc(0, -s * .18, s * .24, 0, 7); ctx.fill(); ctx.restore();
}
/* the location tag: a pin, the place name in heavy type, the country under a thin gold rule */
function locTag(p, t, a, y = 1270) {
  if (t < a) return;
  const u = t - a, k = eOut(prog(u, 0, .28)), x = 74;
  ctx.save(); ctx.globalAlpha = Math.min(1, u / .08);
  const pk = eBack(prog(u, 0, .3), 2.2); ctx.save(); ctx.translate(x + 34, y - 58); ctx.scale(pk, pk); pinIcon(0, 0, 46); ctx.restore();
  ctx.font = '900 112px Inter'; ctx.letterSpacing = '-3px'; ctx.textAlign = 'left'; const nw = ctx.measureText(p.name).width, f = Math.min(1, 720 / nw);
  ctx.save(); ctx.translate(x + 92, y); ctx.scale(f, f); ctx.beginPath(); ctx.rect(-10, -120, nw + 40, 150 * k); ctx.clip();
  ctx.translate(0, (1 - k) * 60); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,2,14,.6)'; ctx.lineWidth = 9; ctx.strokeText(p.name, 0, 0);
  ctx.fillStyle = '#ffffff'; ctx.fillText(p.name, 0, 0); ctx.restore();
  const rw = 260 * eOut(prog(u, .1, .45)); ctx.fillStyle = GOLD5; ctx.fillRect(x + 96, y + 30, rw, 5);
  ctx.globalAlpha *= prog(u, .15, .4); ctx.font = '800 56px BC'; ctx.letterSpacing = '14px'; ctx.fillStyle = '#ffe9c4'; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 16; ctx.fillText(p.country, x + 96, y + 92);
  ctx.restore();
}
/* the small map top left: the five pins appear as they are named, a dotted route hopping between them */
let LAND5;
function miniMap(t, idx, a, alpha = 1) {
  if (!LAND5) LAND5 = new Path2D(WORLD_D);
  const X = 70, Y = 230, w = 430, h = 214, mx0 = 4, my0 = 3.2, k = 6.9;
  const P = c => { const [px, py] = mapPt(CITIES[c]); return [X + (px - mx0) * k, Y + (py - my0) * k]; };
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(10,8,30,.62)'; rrect(X, Y, w, h, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,150,.45)'; ctx.lineWidth = 2; rrect(X, Y, w, h, 22); ctx.stroke();
  ctx.save(); rrect(X, Y, w, h, 22); ctx.clip();
  ctx.save(); ctx.translate(X - mx0 * k, Y - my0 * k); ctx.scale(k, k); ctx.fillStyle = 'rgba(150,140,235,.75)'; ctx.fill(LAND5); ctx.strokeStyle = 'rgba(255,214,160,.5)'; ctx.lineWidth = 1 / k; ctx.stroke(LAND5); ctx.restore();
  /* the route so far, the newest leg drawing on */
  ctx.strokeStyle = 'rgba(255,214,140,.95)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.setLineDash([1, 9]);
  for (let i = 1; i <= idx; i++) {
    const A = P(PLACES[i - 1].r), B = P(PLACES[i].r), kk = i < idx ? 1 : eOut(prog(t, a, a + .35)), mid = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 34];
    ctx.beginPath(); for (let j = 0; j <= 24; j++) { const s = j / 24 * kk, v = 1 - s, x = v * v * A[0] + 2 * v * s * mid[0] + s * s * B[0], y = v * v * A[1] + 2 * v * s * mid[1] + s * s * B[1]; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  }
  ctx.setLineDash([]);
  PLACES.forEach((p, i) => {
    if (i > idx) return; const [x, y] = P(p.r), cur = i === idx, pk = cur ? eBack(prog(t, a + .25, a + .5), 2.4) : 1;
    if (cur) { const pu = ((t - a) % .9) / .9; ctx.strokeStyle = `rgba(255,200,120,${1 - pu})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 8 + pu * 22, 0, 7); ctx.stroke(); }
    ctx.fillStyle = cur ? CORAL : GOLD5; ctx.beginPath(); ctx.arc(x, y, 7.5 * pk, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2.5; ctx.stroke();
  });
  ctx.restore();
  ctx.font = '800 26px BC'; ctx.letterSpacing = '6px'; ctx.fillStyle = 'rgba(255,226,176,.85)'; ctx.textAlign = 'left'; ctx.fillText(`${idx + 1} / 5`, X + w - 76, Y + h - 18);
  ctx.restore();
}

/* ---------- the grid of five towns ---------- */
const GRID = [[60, 520, 312, 420], [384, 520, 312, 420], [708, 520, 312, 420], [60, 954, 474, 420], [546, 954, 474, 420]];
/* each tile's framing of its town (zoom, fx, fy) */
const TILE_Z = [[1.0, .5, .5], [1.0, .5, .5], [1.0, .5, .5], [1.0, .5, .44], [1.0, .5, .44]];
async function grid5(t, o = {}) {
  /* o.ct: a frozen clip time; o.full: 0..1 the skies' balloons in (the reveal wipes them up from the horizon); o.sky: 0..1 the tiles tilt up to the sky */
  const a = at5('grid'), dim = o.dim || 0;
  ctx.fillStyle = '#0b0820'; ctx.fillRect(0, 0, W, H);
  const bg = ctx.createRadialGradient(540, 980, 100, 540, 980, 1100); bg.addColorStop(0, 'rgba(255,140,90,.28)'); bg.addColorStop(1, 'rgba(20,10,50,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) {
    const p = PLACES[i], [x0, y0, w, h] = GRID[i], sn = eBack(prog(t, a + i * .07, a + i * .07 + .34), 1.6), d = (1 - Math.min(1, sn));
    if (t < a + i * .07) continue;
    const x = x0 + d * (i % 2 ? 120 : -120), y = y0 + d * 90, ct = o.ct != null ? o.ct : (t - a) * .8 + i * .3;
    ctx.save(); ctx.globalAlpha = Math.min(1, (t - a - i * .07) / .1);
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.fillStyle = '#000'; rrect(x, y, w, h, 26); ctx.fill(); ctx.shadowColor = 'transparent';
    rrect(x, y, w, h, 26); ctx.clip();
    const sk = o.sky || 0, [z, fx, fy0] = TILE_Z[i], zz = lerp(z * (1.02 + .05 * prog(t, a, a + 8)), 1.6, sk), fy = lerp(fy0, .2, sk);
    ctx.filter = o.filter || GRADE;
    /* the cover alone (quiz5.html?photos) shows the five places' photos in the tiles instead of the towns */
    const ph = PHOTO_GRID5 && PHOTO5[p.r];
    if (ph) { ctx.filter = 'contrast(1.06) saturate(1.1)'; coverIn(ph, x, y, w, h, 1.02, (PHOTO5_AT[p.r] || [.5])[0], .5); }
    else coverIn(await clip('qe' + p.r, ct), x, y, w, h, zz, fx, fy);
    if (o.full > 0) {
      /* the answer: the same dawn with its balloons, wiped up from the horizon */
      const k = clamp(o.full * 1.6 - i * .15, 0, 1); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y + h * (1 - eOut(k)) - 2, w, h + 4); ctx.clip(); coverIn(await clip('q' + p.r, ct), x, y, w, h, zz, fx, fy); ctx.restore(); }
    }
    ctx.filter = 'none';
    if (dim) { ctx.fillStyle = `rgba(6,4,18,${dim})`; ctx.fillRect(x, y, w, h); }
    const g = ctx.createLinearGradient(0, y + h - 120, 0, y + h); g.addColorStop(0, 'rgba(6,4,18,0)'); g.addColorStop(1, 'rgba(6,4,18,.7)'); ctx.fillStyle = g; ctx.fillRect(x, y + h - 120, w, 120);
    ctx.font = '800 34px BC'; ctx.letterSpacing = '5px'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff3dc'; ctx.fillText(p.name, x + 22, y + h - 24);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.min(1, (t - a - i * .07) / .1); ctx.strokeStyle = 'rgba(255,214,150,.5)'; ctx.lineWidth = 2.5; rrect(x, y, w, h, 26); ctx.stroke(); ctx.restore();
  }
}
/* the pause beat: a ring of ticks filling round a pause sign */
function pauseRing(t, a, b) {
  const u = t - a, k = eBack(prog(u, 0, .3), 1.8), cx = 540, cy = 947, r = 150;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(8,6,24,.78)'; ctx.beginPath(); ctx.arc(0, 0, r + 34, 0, 7); ctx.fill();
  const n = 12, lit = Math.floor(prog(t, a + .15, b - .05) * n + .001);
  for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + i / n * Math.PI * 2, on = i < lit; ctx.strokeStyle = on ? GOLD5 : 'rgba(255,255,255,.25)'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(Math.cos(an) * (r - 8), Math.sin(an) * (r - 8)); ctx.lineTo(Math.cos(an) * (r + 14), Math.sin(an) * (r + 14)); ctx.stroke(); }
  const pp = 1 + .06 * Math.sin(u * 7); ctx.scale(pp, pp); ctx.fillStyle = '#ffffff'; rrect(-52, -62, 38, 124, 10); ctx.fill(); rrect(14, -62, 38, 124, 10); ctx.fill();
  ctx.restore();
}
/* the comment beat: a speech bubble with a blinking cursor, three dots typing */
function commentBubble(t, a) {
  const u = t - a, k = eBack(prog(u, 0, .32), 2), cx = 540, cy = 930;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-.03 * (1 - Math.min(1, k)));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fillStyle = '#ffffff';
  rrect(-300, -120, 600, 220, 60); ctx.fill(); ctx.beginPath(); ctx.moveTo(-170, 90); ctx.lineTo(-210, 175); ctx.lineTo(-90, 96); ctx.fill(); ctx.shadowColor = 'transparent';
  /* the typed answer is three dots, then the cursor waits */
  const dots = Math.min(3, Math.floor(u / .16));
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i < dots ? '#2a2050' : 'rgba(42,32,80,.18)'; ctx.beginPath(); ctx.arc(-150 + i * 62, -10, 17, 0, 7); ctx.fill(); }
  if (Math.floor(u / .32) % 2 === 0) { ctx.fillStyle = CORAL; rrect(48, -62, 10, 104, 4); ctx.fill(); }
  ctx.restore();
}

/* ---------- key-phrase cards (the script's own words) ---------- */
const FACTS = {
  cap: { at: () => Q5('hundred'), lines: ['{100+} BALLOONS', 'ONE SUNRISE'] },
  abq: { at: () => Q5('biggest', 19), lines: ['ONE OF THE {BIGGEST}', 'FESTIVALS ON EARTH'] },
  lux: { at: () => Q5('valley'), lines: ['THE {VALLEY}', 'OF THE KINGS, AT DAWN'] },
  bri: { at: () => Q5("world's"), lines: ["ONE OF THE WORLD'S", '{BIGGEST} BALLOON MAKERS'], then: { at: () => Q5('huge'), lines: ['+ A {HUGE} BALLOON', 'FIESTA EVERY SUMMER'] } },
  mara: { at: () => Q5('above', 33), lines: ['ABOVE THE', '{GREAT MIGRATION}'] },
};
function factCard(r, t) {
  const F0 = FACTS[r]; if (!F0) return;
  const F = F0.then && t >= F0.then.at() - .05 ? F0.then : F0, a = F.at() - .05, end = { cap: Q5E('sunrise.'), abq: Q5E('earth.'), lux: Q5E('dawn.'), bri: Q5E('summer.'), mara: Q5E('migration.') }[r] + .25;
  if (t < a || t > end + .25) return;
  const u = t - a, out = eIn(prog(t, end, end + .25)), x = 70, y0 = 1215;
  ctx.save(); ctx.globalAlpha = 1 - out;
  F.lines.forEach((ln, j) => {
    const kj = eOut(prog(u, j * .09, j * .09 + .3)), size = j ? 74 : 74;
    ctx.save(); ctx.translate(x + (1 - kj) * -70, y0 + j * 92); ctx.globalAlpha *= Math.min(1, kj * 1.6);
    ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1.5px'; ctx.textAlign = 'left';
    const parts = ln.split(/(\{[^}]+\})/).filter(Boolean).map(p => p[0] === '{' ? [p.slice(1, -1), GOLD5] : [p, '#ffffff']), tw = parts.reduce((s, [p]) => s + ctx.measureText(p).width, 0), f = Math.min(1, 800 / tw);
    ctx.scale(f, f); ctx.fillStyle = 'rgba(8,6,24,.72)'; rrect(-22, -size * .86, tw + 44, size * 1.16, 16); ctx.fill();
    let xx = 0; for (const [p, c] of parts) { ctx.fillStyle = c; ctx.fillText(p, xx, 0); xx += ctx.measureText(p).width; }
    ctx.restore();
  });
  ctx.fillStyle = GOLD5; ctx.fillRect(x - 22, y0 - 80, 8, 92 * F.lines.length - 4);
  ctx.restore();
}
/* the region chip at the top left during its facts */
function regionChip(p, t, a) {
  const k = eOut(prog(t, a, a + .3)); ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * -40, 0);
  const txt = p.name + '  ·  ' + p.country; ctx.font = '800 38px BC'; ctx.letterSpacing = '6px'; const w = ctx.measureText(txt).width;
  ctx.fillStyle = 'rgba(8,6,24,.66)'; rrect(70, 232, w + 96, 70, 35); ctx.fill(); pinIcon(112, 270, 22); ctx.fillStyle = '#fff3dc'; ctx.textAlign = 'left'; ctx.fillText(txt, 148, 281);
  ctx.restore();
}

/* ---------- captions: two or three words, the current one popping, keywords in colour ---------- */
const KEY5 = { 'common?': GOLD5, 'pause': SKY5, 'guess.': SKY5, 'comment': CORAL, 'answer.': CORAL, 'cappadocia': GOLD5, 'fills': GOLD5, 'sky': SKY5, 'albuquerque': GOLD5, 'hosts': GOLD5, 'in': null,
  'luxor,': GOLD5, 'float': SKY5, 'bristol': GOLD5, 'home': SKY5, 'and': null, 'maasai': GOLD5, 'mara,': GOLD5, 'drift': SKY5, 'run': CORAL, 'balloon': GOLD5, 'company': GOLD5, 'all': MINT, 'five.': MINT,
  'start': SKY5, 'one': SKY5, 'basket,': SKY5, 'become': GOLD5, 'free': MINT, 'app': '#ffffff', 'store!': MINT };
/* a word is never captioned while its own title or card shows it (by the word's start, so a card fading out never meets its last word) */
const capHidden = k => NOCAP.some(([a, b]) => QUIZ5_WORDS[k][1] >= a - .001 && QUIZ5_WORDS[k][1] < b);
function captions5(t) {
  if (t >= E5) return;
  const L = QUIZ5_WORDS, i = L.findIndex((w, k) => t >= w[1] - .04 && (k === L.length - 1 ? t < w[2] + .3 : t < L[k + 1][1] - .04) && t < w[2] + .5);
  if (i < 0 || capHidden(i)) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?:]$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i)).filter(k => !capHidden(k)), size = 76, [id] = seg5(t), y = t >= CARD5.from - .1 && t < CARD5.to + .5 ? 1180 : id === 'all5' || id === 'all5b' ? 1420 : ['pause', 'comment', 'gotit', 'reveal'].includes(id) ? 1470 : 1390;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0].toUpperCase()), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), sc = Math.min(1, 800 / tot);
  ctx.translate(490, y); ctx.scale(sc, sc);
  let x = -tot / 2;
  words.forEach((w, j) => {
    const k = c[j], cur2 = k === i, key = KEY5[L[k][0].toLowerCase()], pop = cur2 ? 1 + .08 * Math.exp(-(t - L[k][1]) * 12) : 1;
    ctx.save(); ctx.translate(x + ws[j] / 2, 0); ctx.scale(pop, pop); ctx.translate(-ws[j] / 2, 0);
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 18; ctx.strokeStyle = 'rgba(0,0,0,.88)'; ctx.lineWidth = size * .17; ctx.strokeText(w, 0, size * .35); ctx.shadowBlur = 0;
    ctx.fillStyle = key && (cur2 || k < i) ? key : cur2 || k < i ? '#ffffff' : 'rgba(255,255,255,.55)'; ctx.fillText(w, 0, size * .35); ctx.restore();
    x += ws[j] + sp;
  });
  ctx.restore();
}

/* ---------- the shots ---------- */
/* optional real photos of the five places for the names (raw/photos/<region>.jpg next to raw/clips, supplied by hand, not in the repo).
   Each is framed for portrait at (fx, fy); a photo that gives the answer away must have its balloons removed first. */
let PHOTO5 = {};
const PHOTO_GRID5 = typeof location !== 'undefined' && /[?&]photos\b/.test(location.search);
const PHOTO5_AT = { cap: [.54, .5], abq: [.42, .45], lux: [.22, .5], bri: [.3, .45], mara: [.6, .5] };
async function photo5(img, r, t, a, b, whip) {
  const u = t - a, k = clamp(u / Math.max(.2, b - a), 0, 1), [fx, fy] = PHOTO5_AT[r] || [.5, .5];
  const z = lerp(1.02, 1.14, eOut(k)), w = whip ? 1 - prog(u, 0, .16) : 0;
  ctx.save(); ctx.filter = 'contrast(1.06) saturate(1.1)';
  if (w > 0) for (let i = 5; i >= 0; i--) { ctx.globalAlpha = i ? .22 : 1; coverIn(img, 0, 0, W, H, z * (1 + w * (.35 + i * .05)), fx, fy); }
  else coverIn(img, 0, 0, W, H, z, fx, fy);
  ctx.restore();
}
const FLEET5 = [['qearly', 1], ['qtown10', 10], ['qtown40', 40], ['qcap', 380]];
async function scene5(t, f) {
  const [id, a, b] = seg5(t), u = t - a, whip = !!WHIP5[id];
  const P = id.startsWith('n_') || id.startsWith('f_') ? PL[id.slice(2).replace(/\d$/, '')] : null;
  if (id.startsWith('n_')) {
    /* the names: the town at dawn, its sky empty, a fast push-in */
    const ph = PHOTO5[P.r];
    if (ph) { await photo5(ph, P.r, t, a, b, whip); grade5(.55); shade5(.3, .42); }
    else { await cam5('qe' + P.r, t, a, b, { z0: 1.0, z1: 1.2, fy0: .4, fy1: .47, whip: whip, start: 10 * P.i, len: 1.2 }); grade5(); shade5(.3, .42); }
  } else if (['grid', 'pause', 'comment', 'gotit', 'reveal'].includes(id)) {
    const frz = T5.pause + .1, ct = t < frz ? null : (frz - at5('grid')) * .8;
    if (id === 'grid') await grid5(t);
    else if (id === 'reveal') {
      /* the answer: the clock runs again and the skies fill */
      const full = prog(t, a + .02, a + .9);
      await grid5(t, { ct: (frz - at5('grid')) * .8 + Math.max(0, t - a) * .8, full, sky: eIO(prog(t, a, a + 1.3)) });
    } else {
      const dim = id === 'gotit' ? .25 + .45 * prog(t, a, a + .3) : .18 * prog(t, a, a + .3);
      await grid5(t, { ct, dim, filter: GRADE + ` saturate(${id === 'gotit' ? .45 : .7})` });
    }
    if (id === 'gotit') { const hb = Math.max(0, Math.sin((t - a) * 5.2)) ** 6 * .012; ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(0,0,0,${.15 + hb * 8})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  } else if (id === 'f_cap') {
    /* out of the grid: Cappadocia's tile grows to the whole screen */
    const k = eIO(prog(u, 0, .42));
    if (k < 1) { await grid5(t, { ct: (T5.pause + .1 - at5('grid')) * .8 + (at5('f_cap') - at5('reveal')) * .8, full: 1, sky: 1, dim: .35 * k }); }
    const [x0, y0, w0, h0] = GRID[0], x = lerp(x0, 0, k), y = lerp(y0, 0, k), w = lerp(w0, W, k), h = lerp(h0, H, k);
    const img = await clip('qcap', 4 + u * 1.2);
    ctx.save(); rrect(x, y, w, h, 26 * (1 - k)); ctx.clip(); ctx.filter = GRADE; coverIn(img, x, y, w, h, lerp(1.6, 1.12, k) + .06 * prog(u, .42, b - a), .5, lerp(.2, .42, k)); ctx.restore();
    grade5(k); shade5(.24, .4);
  } else if (P && id.match(/^f_\w+$/)) {
    const n = +(id.match(/(\d)$/) || [0, 1])[1], r = P.r;
    /* each fact: the town as the game draws it and the flight over the region's land */
    const plan = {
      cap: { 2: ['qfcap', { z0: 1.1, z1: 1.28, fy: .62 }], 3: ['qcap', { z0: 1.5, z1: 1.68, fy0: .24, fy1: .2, fx: .55, start: 20 }] },
      abq: { 1: ['qfabq', { z0: 1.12, z1: 1.3, fy: .6 }], 2: ['qabq', { z0: 1.05, z1: 1.26, fy0: .45, fy1: .4, start: 12 }] },
      lux: { 1: ['qlux', { z0: 1.02, z1: 1.2, fy0: .42, fy1: .48, start: 8 }], 2: ['qflux', { z0: 1.16, z1: 1.34, fy0: .7, fy1: .78, fx: .45 }], 3: ['qflux', { z0: 1.55, z1: 1.75, fy: .9, fx: .35, start: 40 }] },
      bri: { 1: ['qbri', { z0: 1.04, z1: 1.2, fy: .45, start: 6 }], 2: ['qbri', { z0: 1.6, z1: 1.85, fx: .38, fy: .5, start: 26 }], 3: ['qfbri', { z0: 1.12, z1: 1.32, fy: .66 }], 4: ['qbri', { z0: 1.25, z1: 1.1, fy: .32, start: 40 }] },
      mara: { 1: ['qmara', { z0: 1.02, z1: 1.2, fy: .46, start: 8 }], 2: ['qfmara', { z0: 1.12, z1: 1.3, fy0: .66, fy1: .74 }], 3: ['qfmara', { z0: 1.6, z1: 1.95, fy: .93, fx: .62, start: 50 }] },
    }[r][n];
    await cam5(plan[0], t, a, b, Object.assign({ whip }, plan[1]));
    grade5(); shade5(.24, .42);
  } else if (id === 'twist') {
    /* the twist: out to the world, the five pins light up */
    const k = eOut(prog(u, 0, b - a)), M = worldMap(lerp(36, 33, k), lerp(17, 18, k), lerp(16, 13, k), f);
    PLACES.forEach((p, i) => { const [x, y] = M(CITIES[p.r]); pin(x, y, '', f, HT(a + .12 + i * .1)); });
    for (let i = 1; i < 5; i++) route(M(CITIES[PLACES[i - 1].r]), M(CITIES[PLACES[i].r]), prog(u, .1 + i * .12, .4 + i * .12), f);
    ctx.save(); ctx.globalAlpha = .6 * (1 - prog(u, 0, .25)); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } else if (id === 'all5' || id === 'all5b') {
    /* the game's own world map, all five regions on it, as a card over the town */
    const a0 = at5('all5'), uu = t - a0;
    await cam5('qcap', t, a0, b, { z0: 1.3, z1: 1.36, fy: .45, filter: 'blur(14px) brightness(.55) saturate(1.1)', start: 30 });
    const img = await clip('qworld', 0), sx = 44, sy = 170, sw = 1240, sh = 2060, cw = 640, ch = cw * sh / sw, k = eBack(prog(uu, 0, .38), 1.5);
    const zin = id === 'all5b' ? eIO(prog(t, a, a + .5)) : 0;
    ctx.save(); ctx.translate(540, 220 + ch / 2); ctx.scale(k * (1 + zin * .0), k); ctx.rotate((1 - Math.min(1, k)) * -.06);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20; ctx.fillStyle = '#fff'; rrect(-cw / 2, -ch / 2, cw, ch, 34); ctx.fill(); ctx.shadowColor = 'transparent';
    rrect(-cw / 2, -ch / 2, cw, ch, 34); ctx.clip(); ctx.drawImage(img, sx, sy, sw, sh, -cw / 2, -ch / 2, cw, ch);
    /* the five rows tick on one by one */
    const rows = [875, 1170, 1430, 1675, 1925].map(v => (v - sy) / sh * ch - ch / 2), rh = 255 / sh * ch;
    rows.forEach((ry, i) => { const kk = prog(t, a0 + .35 + i * .18, a0 + .55 + i * .18); if (kk <= 0) return; ctx.save(); ctx.globalAlpha = kk; ctx.strokeStyle = GOLD5; ctx.lineWidth = 6; rrect(-cw / 2 + 12, ry, cw - 24, rh, 18); ctx.stroke(); ctx.restore(); });
    ctx.restore();
    if (id === 'all5b') { const ck = eBack(prog(t, a, a + .3), 2); ctx.save(); ctx.translate(800, 250); ctx.scale(ck, ck); ctx.fillStyle = MINT; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.fillStyle = '#0b1a14'; ctx.font = '900 76px Inter'; ctx.textAlign = 'center'; ctx.fillText('5', 0, 27); ctx.restore(); }
  } else if (id === 'basket' || id === 'grow') {
    /* one basket, then the fleet growing in quick steps (the captured fleets' real sizes) */
    let step = 0, st = a;
    if (id === 'grow') { const n = 3, d = (b - a) / n; step = 1 + Math.min(n - 1, Math.floor(u / d)); st = a + (step - 1) * d; }
    const [clipId, count] = FLEET5[step];
    await cam5(clipId, t, st, id === 'grow' ? st + (b - a) / 3 : b, step ? { z0: 1.16, z1: 1.06, fy: .52, whip: 1, start: 10 } : { z0: 1.0, z1: 1.22, fy0: .52, fy1: .58, whip: 1 });
    grade5(); shade5(.26, .42);
    /* the fleet counter */
    const pk = 1 + .25 * Math.exp(-(t - st) * 9);
    ctx.save(); ctx.translate(70, 232); ctx.fillStyle = 'rgba(8,6,24,.7)'; rrect(0, 0, 330, 116, 26); ctx.fill();
    ctx.font = '800 30px BC'; ctx.letterSpacing = '8px'; ctx.fillStyle = 'rgba(255,226,176,.85)'; ctx.textAlign = 'left'; ctx.fillText('FLEET', 30, 46);
    ctx.save(); ctx.translate(30, 98); ctx.scale(pk, pk); ctx.font = '900 56px Inter'; ctx.letterSpacing = '-1px'; ctx.fillStyle = '#ffffff'; ctx.fillText(String(count), 0, 0); ctx.restore();
    ctx.font = '700 32px Inter'; ctx.letterSpacing = '0px'; ctx.fillStyle = GOLD5; ctx.fillText(count === 1 ? 'balloon' : 'balloons', count > 99 ? 150 : count > 9 ? 120 : 84, 96);
    ctx.restore();
  } else if (id === 'baron') {
    /* the baron of the skies: the Balloon Show over the town at night, framed past its words and button */
    await cam5('qshow', t, a, b, { z0: 1.1, z1: 1.2, fy: .47, whip, start: 40, speed: .8, filter: 'contrast(1.1) saturate(1.2)' });
    grade5(.7); shade5(.26, .3);
  } else if (id === 'card' || id === 'end') {
    const ct = 12 + (t - at5('card')) * .6, img = await clip('qcap', ct);
    ctx.save(); ctx.filter = id === 'end' ? `blur(${Math.min(14, (t - E5) * 50)}px) brightness(${1 - Math.min(.5, (t - E5) * 2)}) saturate(1.1)` : GRADE;
    coverIn(img, 0, 0, W, H, lerp(1.06, 1.2, prog(t, at5('card'), TOT5)), .5, .45); ctx.restore();
    grade5(); if (id === 'end') { ctx.fillStyle = 'rgba(4,8,20,.3)'; ctx.fillRect(0, 0, W, H); endCard3(t, E5 + .1); }
  }
  return id;
}
function overlays5(t, id) {
  const [, a, b] = seg5(t);
  if (id.startsWith('n_')) {
    const P = PL[id.slice(2)];
    miniMap(t, P.i, a);
    locTag(P, t, a + .02);
  }
  if (id === 'grid') title5('WHAT DO THESE {5 PLACES}', 300, a + .05, t, { size: 82, scale: 1, maxW: 900, x: 540 });
  if (id === 'grid') title5('HAVE IN {COMMON?}', 410, Q5('have') - .05, t, { size: 92, x: 540 });
  if (id === 'pause' || id === 'comment' || id === 'gotit') {
    /* the question stays up through the pause, dimmed */
    ctx.save(); ctx.globalAlpha = id === 'gotit' ? .3 : .85; title5('WHAT DO THESE {5 PLACES}', 300, 0, t, { size: 82, x: 540 }); title5('HAVE IN {COMMON?}', 410, 0, t, { size: 92, x: 540 }); ctx.restore();
  }
  if (id === 'pause') pauseRing(t, a, b);
  if (id === 'comment') commentBubble(t, a);
  if (id === 'gotit') {
    const hb = 1 + .05 * Math.max(0, Math.sin((t - T5.it) * 5.2)) ** 6;
    title5('GOT {IT?}', 950, a + .02, t, { size: 190, x: 540, scale: hb, col: SKY5 });
  }
  if (id === 'reveal') {
    /* the burst: a flash, rays, and the answer */
    const u = t - a;
    if (u < .25) { ctx.fillStyle = `rgba(255,240,215,${.85 * (1 - u / .25)})`; ctx.fillRect(0, 0, W, H); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .55 * Math.exp(-u * 1.6);
    for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2 + u * .5, g = ctx.createLinearGradient(540, 947, 540 + Math.cos(an) * 1300, 947 + Math.sin(an) * 1300); g.addColorStop(0, 'rgba(255,200,120,.9)'); g.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(540, 947); ctx.arc(540, 947, 1400, an - .05, an + .05); ctx.fill(); }
    ctx.restore();
    title5('HOT AIR', 850, a, t, { size: 170, x: 540, from: 1.6 });
    title5('{BALLOONS!}', 1040, T5.balloons - .05, t, { size: 190, x: 540, from: 1.6 });
  }
  if (id.startsWith('f_')) { const P = PL[id.slice(2).replace(/\d$/, '')]; regionChip(P, t, at5('f_' + P.r) + (P.r === 'cap' ? .35 : 0)); factCard(P.r, t); }
  if (id === 'twist') title5("HERE'S THE {TWIST}", 960, a + .05, t, { size: 120, x: 540, col: CORAL });
  if (id === 'baron') { title5('BARON', 1150, a + .1, t, { size: 200, x: 540, col: GOLD5, track: 6 }); title5('OF THE {SKIES}', 1300, Q5('of', 41.5) - .05, t, { size: 104, x: 540 }); }
  if (LEAK5[id]) lightLeak5(t, a, LEAK5[id]);
}

REELS[17] = {
  frames: HT(TOT5),
  grain: .035,
  async init() {
    sprites();
    for (const p of PLACES) PHOTO5[p.r] = await loadImg(`${CLIPDIR}/../photos/${p.r}.jpg`).catch(() => null);
  },
  async draw(f) {
    const t = f / FPS;
    /* a small shake on the reveal and the baron hits */
    const sh = (h, amp) => { const d = t - h; return d < 0 || d > .6 ? [0, 0] : [amp * Math.exp(-d * 8) * Math.sin(d * 70), amp * Math.exp(-d * 8) * Math.cos(d * 55)]; };
    const s1 = sh(T5.hot - .05, 16), s2 = sh(T5.baron - .02, 10);
    ctx.save(); ctx.translate(s1[0] + s2[0], s1[1] + s2[1]);
    const id = await scene5(t, f);
    ctx.restore();
    overlays5(t, id);
    storeCard3(t, CARD5);
    captions5(t);
  },
};

/* ======================= sound (sfx.js) ======================= */
{
  const s = [], smp = (time, name, o = {}) => s.push([HT(Math.max(0, time)), 'smp', Object.assign({ f: name }, o)]);
  /* a low wind bed under the towns (not under the held beat) */
  smp(0, 'wind', { g: .35, len: HT(T5.got - .2), fin: .4, fout: .5, loop: 1 });
  smp(T5.hot + .3, 'wind', { g: .3, len: HT(at5('twist') - T5.hot - .3), fin: 1, fout: .6, loop: 1, off: 3 });
  /* the five names: a whoosh into each town, a pluck as each pin drops */
  S5.slice(0, 5).forEach(([id, a], i) => { if (i) smp(a - .08, i % 2 ? 'whoosh_big' : 'whoosh_swell', { g: .55 }); smp(a + .27, 'pluck', { g: .5, rate: 1 + i * .06 }); });
  smp(0, 'swoosh_in', { g: .5 });
  /* the grid snapping together and the question */
  smp(at5('grid') - .1, 'whoosh_big', { g: .6 }); smp(at5('grid') + .02, 'slam', { g: .7 });
  for (let i = 0; i < 5; i++) smp(at5('grid') + i * .07 + .25, 'key', { g: 1.4 });
  smp(Q5('common?') + .05, 'chime3', { g: .5 });
  /* pause and guess: the clock ticks; the comment: typing, a pop for the bubble */
  smp(at5('pause'), 'pop', { g: .6 }); smp(at5('pause'), 'sub_drop', { g: .35 });
  for (let x = at5('pause') + .15; x < at5('gotit') - .05; x += .25) smp(x, 'tick', { g: .8 });
  smp(at5('comment'), 'pop', { g: .7, rate: 1.2 }); smp(at5('comment') + .05, 'typing', { g: 1.1, len: 14, fout: .1 });
  /* got it? near silence, one soft heartbeat, then the riser and the hit on the answer */
  smp(T5.it + .1, 'heart', { g: .4, len: HT(T5.hot - T5.it - .3), fout: .2 });
  smp(T5.hot - 1.05, 'riser_air', { g: .5, off: 2.4 - 1.05, fin: .3 });
  smp(T5.hot - .05, 'impact_blast', { g: .9 }); smp(T5.hot - .05, 'braam', { g: .45 }); smp(T5.hot, 'sparkle', { g: .7 }); smp(T5.hot + .1, 'fire_whoosh', { g: .55 });
  smp(T5.hot + .2, 'crowd', { g: .28, fin: .3, fout: 1.2, len: 80 }); smp(T5.balloons, 'magic', { g: .5 });
  /* the facts: whooshes on the cuts, a chime with each key-phrase card, a burner now and then in flight */
  S5.filter(([id]) => id.startsWith('f_')).forEach(([id, a], i) => { if (id === 'f_cap') smp(a, 'whoosh_swell', { g: .5 }); else smp(a - .06, i % 2 ? 'whoosh_fast' : 'whoosh_soft', { g: WHIP5[id] ? .7 : .45 }); });
  for (const r of ['cap', 'abq', 'lux', 'bri', 'mara']) { smp(FACTS[r].at() - .03, 'chime', { g: .45 }); if (FACTS[r].then) smp(FACTS[r].then.at() - .03, 'chime2', { g: .45 }); }
  for (const id of ['f_cap2', 'f_abq', 'f_lux2', 'f_bri3', 'f_mara2']) smp(at5(id) + .2, 'fire_whoosh', { g: .3, off: .3 });
  /* the twist: a glitch, a drop, a reversed swell into the world */
  smp(at5('twist') - .35, 'reverse', { g: .5 }); smp(at5('twist'), 'glitch', { g: .6 }); smp(at5('twist'), 'sub_drop', { g: .6 });
  for (let i = 0; i < 5; i++) smp(at5('twist') + .12 + i * .1, 'pluck', { g: .4, rate: 1 + i * .08 });
  /* all five: the card, the rows ticking on */
  smp(at5('all5') - .06, 'whoosh_big', { g: .6 }); smp(at5('all5') + .05, 'pop', { g: .6 });
  for (let i = 0; i < 5; i++) smp(at5('all5') + .35 + i * .18, 'key', { g: 1.3 }); smp(at5('all5b'), 'chime2', { g: .5 });
  /* one basket and the fleet growing: a pop on each step, then the baron */
  smp(at5('basket') - .06, 'whoosh_fast', { g: .6 }); smp(at5('basket') + .1, 'pluck', { g: .5 });
  for (let i = 0; i < 3; i++) smp(at5('grow') + i * (at5('baron') - at5('grow')) / 3, 'pop', { g: .6, rate: 1 + i * .15 });
  smp(T5.baron - 1.2, 'riser_swell', { g: .35, off: 1 }); smp(T5.baron - .05, 'impact_deep', { g: .8 }); smp(T5.baron, 'sting', { g: .5 }); smp(T5.baron + .1, 'crowd', { g: .25, fin: .2, fout: 1, len: 60 });
  /* the store card and the end card */
  s.push([HT(CARD5.from), 'whoosh', { short: 1, g: .3 }], [HT(CARD5.from + .3), 'pop', { g: .5 }]);
  s.push([HT(E5 + .1), 'boom', { g: .8 }], [HT(E5 + .1), 'pop'], [HT(E5 + .1) + 3, 'shimmer', { g: .5 }], [HT(E5 + .55), 'uicoin', { g: .6 }]);
  REELS[17].sfx = s;
}
