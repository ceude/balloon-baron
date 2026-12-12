/* The second explainer (REELS[14]): "why balloons fly at sunrise", punchier than howto.js. Its blueprint helpers
   (paper, drawOn, balloonBP, windLayers, labels, notes, the store card, the end card) are reused from howto.js, which
   howto2.html loads first; on top of them: slammed kinetic words, big numbers that count, a cut every one or two seconds
   with a zoom punch, and real gameplay at the end. The script was transcribed from the voiceover (howto2-script.txt).
     MINPAUSE=0.35 TEMPO=1.1 python3 howto_prep.py <vo.wav> <raw> howto2-words.js howto2-script.txt HOWTO2
     PAGE=howto2.html node render.js <raw> <out> 14;  REELS_JS=noads.js,howto-words.js,howto.js,howto2-words.js,howto2.js node sfx.js …
   Numbers are drawn with "≈" as the narrator says them; see the notes in the commit for the physics check. */
const W2H = (w, after = 0) => { w = w.replace(/[^a-z0-9']/g, ''); const x = HOWTO2_WORDS.find(v => v[0].toLowerCase().replace(/[^a-z0-9']/g, '') === w && v[1] >= after - .01); if (!x) throw new Error('word ' + w); return x[1]; };
const E2 = HOWTO2_VO_END + .1, TOT2 = E2 + 2.1;
const CARD2 = { from: TOT2 * .46, to: TOT2 * .46 + 2.6 };
/* the cuts, each on a word */
const S2 = [
  ['hook', 0], ['wrong', W2H('wrong')], ['float', W2H('a')], ['gap', W2H('bigger')], ['cold', W2H('and')], ['math', W2H("here's")],
  ['volume', W2H('picture')], ['weight', W2H('that', 17)], ['heat', W2H('heat', 19)], ['lift', W2H('that', 24)], ['reason', W2H('but')],
  ['steer', W2H('balloons', 28.8)], ['calm', W2H('and', 31.9)], ['crazy', W2H("here's", 35)], ['thermal', W2H('the', 36.3)],
  ['down', W2H('their')], ['window', W2H('so', 42.5)], ['checks', W2H('denser', 45)], ['game', W2H('i')], ['end', E2],
];
const segOf = t => { let i = 0; while (i + 1 < S2.length && t >= S2[i + 1][1]) i++; return [S2[i][0], S2[i][1], i + 1 < S2.length ? S2[i + 1][1] : TOT2]; };

/* a slammed word or two, high-contrast */
function slam(text, y, a, t, o = {}) {
  if (t < a) return;
  const k = eOut(prog(t, a, a + .16)), s = lerp(o.from || 2.4, 1, k) * (o.size ? 1 : 1);
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.rotate((o.rot || -.03) * (1 + (1 - k) * 2)); ctx.globalAlpha = Math.min(1, (t - a) / .05);
  const size = o.size || 150; ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = `${-size * .02}px`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const w = ctx.measureText(text).width; const f = Math.min(1, 900 / w); ctx.scale(f, f);
  if (o.box) { ctx.fillStyle = o.box; rrect(-w / 2 - 40, -size * .82, w + 80, size * 1.08, 24); ctx.fill(); }
  else { ctx.strokeStyle = '#06142e'; ctx.lineWidth = size * .16; ctx.strokeText(text, 0, size * .36 - size * .36); }
  ctx.fillStyle = o.col || '#ffffff'; ctx.fillText(text, 0, 0);
  ctx.restore();
}
/* a big number counting from a to b */
function bigNum(t, a, dur, from, to, fmt, y, col = '#ffffff', size = 190) {
  if (t < a) return;
  const k = eOut(prog(t, a, a + dur)), v = lerp(from, to, k), p = 1 + .08 * Math.exp(-(t - a) * 10);
  ctx.save(); ctx.translate(540, y); ctx.scale(p, p); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.letterSpacing = '-4px';
  ctx.strokeStyle = '#06142e'; ctx.lineWidth = 18; ctx.lineJoin = 'round'; const s = fmt(v); ctx.strokeText(s, 0, 0); ctx.fillStyle = col; ctx.fillText(s, 0, 0);
  ctx.restore();
}
const kg = v => '≈ ' + (Math.round(v / 10) * 10).toLocaleString('en-US') + ' kg';
/* air as dots: dense or sparse, cool blue or warm orange, jiggling */
function airDots(x0, y0, w, h, n, col, t, seed, mask) {
  const R = mulberry32(seed);
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = x0 + R() * w, y = y0 + R() * h, ph = R() * 6; const px = x + Math.sin(t * 3 + ph) * 4, py = y + Math.cos(t * 2.6 + ph) * 4; if (mask && !mask(px, py)) continue; ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill(); }
  ctx.restore();
}
const inEnv = (cx, cy, R) => (x, y) => { const dx = (x - cx) / (R * .98), dy = (y - (cy - .1 * R)) / (R * 1.05); return dx * dx + dy * dy < 1; };
function thermometer(x, y, k, val, col) {
  drawOn(P2(p => { p.roundRect(x - 26, y - 300, 52, 300, 26); p.arc(x, y + 30, 50, 0, Math.PI * 2); }), k, 1200, INK, 5);
  if (k < .7) return;
  const h = 260 * val; ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y + 30, 38, 0, 7); ctx.fill(); ctx.fillRect(x - 14, y - h, 28, h + 20); ctx.restore();
}
function clockIcon(x, y, r, k, t) {
  drawOn(P2(p => { p.arc(x, y, r, 0, Math.PI * 2); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.moveTo(x + Math.cos(a) * r * .82, y + Math.sin(a) * r * .82); p.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); } }), k, r * 9, INK, 5);
  if (k > .6) { ctx.save(); ctx.strokeStyle = HEAT; ctx.lineWidth = 8; ctx.lineCap = 'round'; const a = -Math.PI / 2 + t * 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); ctx.stroke(); ctx.restore(); }
}
function sunIcon(x, y, r, k, col = HEAT) { drawOn(P2(p => { p.arc(x, y, r, 0, Math.PI * 2); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); p.lineTo(x + Math.cos(a) * r * 1.65, y + Math.sin(a) * r * 1.65); } }), k, r * 16, col, 5); }
function cameraIcon(x, y, s, k) { drawOn(P2(p => { p.roundRect(x - s, y - s * .6, s * 2, s * 1.3, 14); p.arc(x, y + s * .05, s * .42, 0, Math.PI * 2); p.rect(x - s * .4, y - s * .82, s * .8, s * .22); }), k, s * 12, INK, 6); }

async function scene2(t, f) {
  const [id, a, b] = segOf(t), d = t - a;
  /* a zoom punch on every cut */
  const zp = 1 + .07 * Math.exp(-d * 9);
  ctx.save(); ctx.translate(540, 960); ctx.scale(zp, zp); ctx.translate(-540, -960);
  if (id === 'hook') {
    /* sunrise footage, and the question in big type from frame 0 */
    await shot('climb', f, 0, { start: 20, z: 1.2, fx: .5, fy: .45, filter: 'brightness(.75) saturate(1.2)' });
    ctx.fillStyle = 'rgba(6,20,46,.35)'; ctx.fillRect(0, 0, W, H);
    slam('SUNRISE', 820, -.2, t, { size: 170, col: '#ffb35a' });
    slam('= PHOTOS?', 990, W2H('photos?') - .15, t, { size: 150 });
    cameraIcon(540, 1170, 70, prog(t, W2H('pretty') - .2, W2H('photos?') + .2));
  } else if (id === 'wrong') {
    await shot('climb', f, 0, { start: 20 + a * 30, z: 1.3, fx: .5, fy: .45, filter: 'grayscale(.7) brightness(.55)' });
    slam('WRONG.', 900, a, t, { size: 220, col: '#ffffff', box: '#e8262c', rot: -.08 });
  } else if (['float', 'gap', 'cold', 'math', 'volume', 'weight', 'heat', 'lift', 'steer', 'calm', 'thermal', 'down', 'window', 'checks'].includes(id)) {
    paper(t);
    if (id === 'float') {
      const cx = 540, cy = 860, R = 250;
      headline('WHY IT FLOATS', 300, prog(t, a, a + .4), 84, BLUE);
      airDots(60, 420, 960, 1000, 520, 'rgba(143,208,255,.75)', t, 3, (x, y) => !inEnv(cx, cy, R)(x, y));
      airDots(cx - R, cy - 1.15 * R, 2 * R, 2.1 * R, 120, 'rgba(255,154,60,.9)', t * 1.6, 4, inEnv(cx, cy, R));
      balloonBP(cx, cy, R, prog(t, a, a + .9));
      label('inside: hot, lighter', 540, 1330, prog(t, W2H('inside') - .1, W2H('inside') + .4), { align: 'center', col: HEAT, font: '700 56px Gaegu' });
      label('outside: cool, heavier', 540, 1395, prog(t, W2H('outside.') - .3, W2H('outside.') + .3), { align: 'center', col: BLUE, font: '700 56px Gaegu' });
    } else if (id === 'gap') {
      slam('BIGGER GAP', 760, a, t, { size: 150, col: '#ffb35a' });
      slam('= MORE LIFT', 940, W2H('more') - .05, t, { size: 140 });
      const k = eOut(prog(t, W2H('more'), W2H('lift.') + .3));
      arrow(540, 1300, 540, 1300 - 240 * k, '#7dffb0', 14, 46);
    } else if (id === 'cold') {
      headline('COLD MORNING AIR', 300, prog(t, a, a + .4), 84, BLUE);
      thermometer(250, 1050, prog(t, a, a + .6), .22, '#5ab8ff'); label('cold', 250, 1160, prog(t, a + .4, a + .8), { align: 'center', col: BLUE, font: '700 52px Gaegu' });
      airDots(380, 520, 620, 560, 360, 'rgba(143,208,255,.8)', t, 7);
      note('denser = more lift per m³', 690, 1160, prog(t, W2H('denser,') - .1, W2H('denser,') + .5), BLUE);
      if (t > W2H('less') - .1) { slam('LESS HEAT', 1290, W2H('less') - .05, t, { size: 110, col: '#ffb35a' }); flame(860, 1060, 70, t, .9); }
    } else if (id === 'math') {
      slam("HERE'S", 800, a, t, { size: 130, col: BLUE });
      slam('THE MATH', 960, a + .25, t, { size: 170, col: '#ffffff' });
      drawOn(P2(p => { p.moveTo(240, 1080); p.lineTo(840, 1080); }), prog(t, a + .3, a + .7), 600, HEAT, 8);
    } else if (id === 'volume') {
      /* the envelope with a volume dimension and 2,100 m³ */
      balloonBP(540, 820, 230, prog(t, a, a + .7));
      drawOn(P2(p => { p.moveTo(250, 560); p.lineTo(250, 1080); p.moveTo(230, 560); p.lineTo(270, 560); p.moveTo(230, 1080); p.lineTo(270, 1080); }), prog(t, a + .2, a + .8), 700, BLUE, 3);
      label('volume', 230, 830, prog(t, a + .4, a + .8), { align: 'right', font: HAND_S, col: BLUE });
      bigNum(t, W2H('2,100') - .05, .6, 0, 2100, v => Math.round(v).toLocaleString('en-US') + ' m³', 1320, '#ffffff', 170);
      label('of outside air', 540, 1400, prog(t, W2H('air', 16) - .1, W2H('outside.', 16) + .3), { align: 'center', font: '700 52px Gaegu', col: BLUE });
    } else if (id === 'weight') {
      /* a hanging scale weighing that much air */
      drawOn(P2(p => { p.moveTo(540, 420); p.lineTo(540, 520); p.arc(540, 620, 100, -Math.PI / 2, Math.PI * 1.5); p.moveTo(540, 720); p.lineTo(540, 780); p.moveTo(360, 780); p.lineTo(720, 780); p.lineTo(660, 1000); p.lineTo(420, 1000); p.closePath(); }), prog(t, a, a + .6), 1800, INK, 5);
      airDots(430, 800, 220, 190, 90, 'rgba(143,208,255,.85)', t, 9);
      const needle = -Math.PI / 2 + eOut(prog(t, W2H('2,700') - .1, W2H('2,700') + .5)) * 2.2;
      ctx.save(); ctx.strokeStyle = HEAT; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540, 620); ctx.lineTo(540 + Math.cos(needle) * 80, 620 + Math.sin(needle) * 80); ctx.stroke(); ctx.restore();
      bigNum(t, W2H('2,700') - .05, .6, 0, 2700, kg, 1260, '#8fd0ff', 160);
    } else if (id === 'heat') {
      thermometer(140, 1120, prog(t, a, a + .5), .25 + .7 * eIO(prog(t, W2H('93°c') - .2, W2H('93°c') + .9)), HEAT);
      bigNum(t, W2H('93°c') - .1, .9, 15, 93, v => Math.round(v) + '°C', 620, '#ffb35a', 150);
      const tw = W2H('drops') - .1;
      if (t > tw) bigNum(t, tw, 1.0, 2700, 2100, kg, 1000, '#ffffff', 130);
      if (t > tw) label('same volume, heated: lighter', 620, 1160, prog(t, tw + .2, tw + .8), { align: 'center', font: '700 48px Gaegu', col: HEAT });
      flame(140, 1300, 80, t, prog(t, a, a + .3));
    } else if (id === 'lift') {
      /* two bars: outside air vs the hot air inside; the gap is the lift */
      const k1 = eOut(prog(t, a, a + .5)), k2 = eOut(prog(t, a + .2, a + .7)), base = 1060, sc = .2; /* clear of the store card and the captions above it */
      ctx.save(); ctx.fillStyle = 'rgba(143,208,255,.85)'; ctx.fillRect(260, base - 2700 * sc * k1, 200, 2700 * sc * k1); ctx.fillStyle = 'rgba(255,154,60,.9)'; ctx.fillRect(620, base - 2100 * sc * k2, 200, 2100 * sc * k2); ctx.restore();
      label('outside air', 360, base + 60, k1, { align: 'center', font: HAND_S, col: BLUE }); label('hot air', 720, base + 60, k2, { align: 'center', font: HAND_S, col: HEAT });
      label('≈ 2,700 kg', 360, base - 2700 * sc - 20, k1, { align: 'center', font: '700 44px Gaegu' }); label('≈ 2,100 kg', 720, base - 2100 * sc - 20, k2, { align: 'center', font: '700 44px Gaegu' });
      const kg2 = prog(t, W2H('gap', 24) - .1, W2H('lifts') + .3);
      if (kg2 > 0) { drawOn(P2(p => { p.moveTo(860, base - 2700 * sc); p.lineTo(900, base - 2700 * sc); p.lineTo(900, base - 2100 * sc); p.lineTo(860, base - 2100 * sc); }), kg2, 400, '#7dffb0', 6); label('LIFT', 920, base - 2400 * sc + 16, kg2, { font: '800 52px BC', col: '#7dffb0' }); }
      if (t > W2H('balloon,', 25)) { const q = eOut(prog(t, W2H('balloon,', 25), W2H('aloft.') + .4)); balloonBP(540, 560 - q * 90, 90, prog(t, W2H('balloon,', 25), W2H('balloon,', 25) + .4)); }
    } else if (id === 'steer') {
      headline('NO STEERING', 300, prog(t, a, a + .3), 84, '#ff8a8a');
      altAxis(prog(t, a, a + .6)); ground(prog(t, a, a + .6));
      windLayers(t, prog(t, a + .2, a + .9), t > W2H('pick') ? 2 : -1);
      const by = lerp(1150, 680, eIO(prog(t, W2H('pick'), W2H('ride') + .2)));
      balloonBP(520 + (t - a) * 30, by - 80, 60, 1);
      note('pick a height, ride its wind', 540, 470, prog(t, W2H('pick') - .1, W2H('wind.', 31) + .2), HEAT);
    } else if (id === 'calm') {
      headline('RIGHT AFTER SUNRISE', 300, prog(t, a, a + .4), 78, '#ffb35a');
      ground(1, 1150);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1150); ctx.clip(); sunIcon(800, 1150 - 120 * eOut(prog(t, a, a + 1.2)), 70, prog(t, a, a + .6)); ctx.restore();
      for (let i = 0; i < 3; i++) drawOn(P2(p => { p.moveTo(180, 700 + i * 120); p.lineTo(900, 700 + i * 120); }), prog(t, W2H('calm.') - .4 + i * .1, W2H('calm.') + .3), 720, BLUE, 4, [24, 16]);
      slam('CALM.', 1340, W2H('calm.') - .05, t, { size: 140, col: '#7dffb0', from: 1.8 });
    } else if (id === 'thermal') {
      headline('THERMALS', 300, prog(t, a, a + .3), 100, '#ffb35a');
      sunIcon(860, 520, 60, prog(t, a, a + .4));
      const hk = prog(t, W2H('heats') - .2, W2H('ground', 36.5) + .3);
      ctx.save(); const g = ctx.createLinearGradient(0, 1150, 0, 1250); g.addColorStop(0, `rgba(255,120,40,${.55 * hk})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(150, 1150, 820, 100); ctx.restore();
      ground(1, 1150);
      const ck = prog(t, W2H('rising') - .1, W2H('appear.') + .2);
      for (const cx of [360, 720]) { for (let i = 0; i < 5; i++) { const ph = ((t * .8 + i * .2) % 1); ctx.save(); ctx.globalAlpha = ck * Math.sin(ph * Math.PI); const y = 1130 - ph * 560, x = cx + Math.sin(ph * 9 + cx) * 30; arrow(x, y + 50, x, y - 20, HEAT, 7, 22); ctx.restore(); } drawOn(P2(p => { p.ellipse(cx, 860, 110, 300, 0, 0, Math.PI * 2); }), ck, 1400, 'rgba(255,154,60,.55)', 3, [14, 12]); }
      label('rising air column', 540, 1240, prog(t, W2H('columns') - .1, W2H('columns') + .4), { align: 'center', font: '700 52px Gaegu', col: HEAT });
    } else if (id === 'down') {
      headline('DOWNDRAFTS', 300, prog(t, a, a + .3), 100, '#ff8a8a');
      ground(1, 1150);
      /* air rising in the column, sinking around it; the balloon caught in the sink */
      for (let i = 0; i < 5; i++) { const ph = ((t * .8 + i * .2) % 1); ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * .7; arrow(360, 1100 - ph * 500, 360, 1030 - ph * 500, HEAT, 6, 20); ctx.restore(); }
      for (let i = 0; i < 6; i++) { const ph = ((t * 1.1 + i * .17) % 1); ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); arrow(640 + (i % 2) * 140, 520 + ph * 480, 640 + (i % 2) * 140, 590 + ph * 480, '#8fd0ff', 7, 22); ctx.restore(); }
      const q = eIn(prog(t, W2H('push') - .2, W2H('ground.', 41.5)));
      balloonBP(700, 650 + q * 330, 70, 1);
      if (q > .85) { drawOn(P2(p => { p.moveTo(600, 1150); p.lineTo(640, 1110); p.moveTo(800, 1150); p.lineTo(760, 1110); }), 1, 200, '#ff5a5a', 6); }
      drawOn(P2(p => { p.moveTo(540, 1260); p.lineTo(600, 1360); p.lineTo(480, 1360); p.closePath(); }), prog(t, W2H('push'), W2H('push') + .3), 400, '#ff5a5a', 7);
      label('!', 540, 1350, prog(t, W2H('push') + .2, W2H('push') + .4), { align: 'center', font: '800 70px BC', col: '#ff5a5a' });
    } else if (id === 'window') {
      headline('THE FLYING WINDOW', 300, prog(t, a, a + .4), 78, '#7dffb0');
      clockIcon(540, 640, 150, prog(t, a, a + .5), t - a);
      /* a timeline: sunrise, then the first two hours highlighted */
      const k = prog(t, W2H('first') - .2, W2H('sunrise.', 44.5) + .3);
      drawOn(P2(p => { p.moveTo(150, 1000); p.lineTo(930, 1000); }), prog(t, a + .2, a + .7), 800, INK, 4);
      sunIcon(260, 1000, 26, prog(t, a + .3, a + .8));
      ctx.save(); ctx.fillStyle = 'rgba(125,255,176,.35)'; ctx.fillRect(260, 970, 360 * eOut(k), 60); ctx.restore();
      label('sunrise', 260, 1090, prog(t, a + .4, a + .8), { align: 'center', font: HAND_S });
      label('+2 h', 620, 1090, k, { align: 'center', font: HAND_S, col: '#7dffb0' });
      slam('FIRST 2 HOURS', 1260, W2H('two', 44) - .05, t, { size: 120, col: '#7dffb0' });
    } else if (id === 'checks') {
      headline('WHY DAWN', 300, prog(t, a, a + .3), 100, '#ffb35a');
      [['denser air', W2H('denser', 45)], ['calm wind', W2H('calm', 46)], ['no thermals', W2H('thermals.', 47)]].forEach(([txt, at], i) => {
        const y = 640 + i * 200; if (t < at - .1) return;
        check(260, y - 20, 90, prog(t, at - .1, at + .2));
        slam(txt.toUpperCase(), y, at - .05, t, { size: 96, from: 1.6, rot: 0 });
      });
    }
  } else if (id === 'crazy') {
    await shot('climb', f, 0, { start: 60, z: 1.4, fx: .5, fy: .4, filter: 'brightness(.5)' });
    slam("HERE'S THE", 820, a, t, { size: 120, col: '#ffffff' });
    slam('CRAZY PART', 990, a + .2, t, { size: 160, col: '#ffffff', box: '#ff5e3a', rot: -.06 });
  } else if (id === 'reason') {
    await shot('flight', f, HT(a), { start: 20, z: 1.3, fx: .45, fy: .5, filter: 'brightness(.55)' });
    slam('THE REAL REASON?', 820, a, t, { size: 120, col: '#ffffff' });
    if (t > W2H('wind.') - .1) { slam('WIND.', 1020, W2H('wind.') - .05, t, { size: 230, col: '#06142e', box: '#8fd0ff', rot: -.06 }); for (let i = 0; i < 5; i++) { const y = 1250 + i * 40, x = ((t * 1400 + i * 260) % 1400) - 200; ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160, y); ctx.stroke(); ctx.restore(); } }
  } else if (id === 'game') {
    /* the game: the wind-layer HUD and BURNER / VENT on a climb, then a perfect landing */
    const mid = a + (b - a) * .5;
    if (t < mid) await shot('climb', f, HT(a), { start: 30, zoom: [[HT(a), 1.25, .5, .45], [HT(a) + 6, 1.1, .5, .45]] });
    else await shot('land', f, HT(mid), { start: 99 - 8, zoom: [[HT(mid), 1.2, .35, .7], [HT(mid) + 8, 1.35, .32, .78]] });
    slam('TRY IT YOURSELF', 520 + 200, a + .1, t, { size: 110, col: '#ffffff', box: 'rgba(6,20,46,.75)', rot: 0, from: 1.6 });
  } else {
    const dd = t - E2;
    await shot('empire', f, HT(E2), { speed: .6, hand: 0, zoom: [[HT(E2), 1.3, .5, .5]], filter: `blur(${Math.min(14, dd * 60)}px) brightness(${1 - Math.min(.45, dd * 2)})` });
    endCardH(t, E2 + .1);
  }
  ctx.restore();
  blink(f, HT(a), .25);
}
function captions2h(t) {
  if (t >= E2) return;
  const L = HOWTO2_WORDS, i = L.findIndex((w, k) => t >= w[1] - .04 && (k === L.length - 1 ? t < w[2] + .3 : t < L[k + 1][1] - .04) && t < w[2] + .5);
  if (i < 0) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?:]$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i)), size = 72, y = t >= CARD2.from - .1 && t < CARD2.to + .5 ? 1210 : 1440;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0]), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), sc = Math.min(1, 820 / tot);
  ctx.translate(505, y); ctx.scale(sc, sc);
  let x = -tot / 2;
  words.forEach((w, j) => { ctx.strokeStyle = '#061a3d'; ctx.lineWidth = size * .22; ctx.strokeText(w, x, size * .35); ctx.fillStyle = c[j] === i ? '#ffb35a' : '#ffffff'; ctx.fillText(w, x, size * .35); x += ws[j] + sp; });
  ctx.restore();
}

REELS[14] = {
  frames: HT(TOT2),
  grain: .03,
  async draw(f) {
    const t = f / FPS;
    await scene2(t, f);
    storeCard(t, CARD2);
    captions2h(t);
  },
};

/* ======================= sound (sfx.js) ======================= */
{
  const s = [[0, 'amb', { len: HT(E2) }]], diag = ['float', 'cold', 'volume', 'weight', 'heat', 'lift', 'steer', 'calm', 'thermal', 'down', 'window', 'checks'];
  for (const [id, a] of S2.slice(1)) {
    if (id === 'end') continue;
    s.push([HT(a), 'whoosh', { short: 1, g: .3 }]);
    if (diag.includes(id)) s.push([HT(a), 'pencil', { len: 22 }]);
  }
  s.push([0, 'boom', { g: .7 }], [HT(W2H('photos?') - .15), 'pop', { g: .6 }]);                                   /* the hook */
  s.push([HT(W2H('wrong')), 'boom', { g: 1 }], [HT(W2H('wrong')), 'buzz', { g: .35 }]);
  s.push([HT(W2H('more')), 'kick', { g: .6 }], [HT(W2H('less')), 'pop', { g: .5 }]);
  s.push([HT(W2H("here's") + .25), 'kick', { g: .6 }]);
  for (const w of ['2,100', '2,700']) { const a = W2H(w); for (let k = 0; k < 6; k++) s.push([HT(a) + k * 3, 'uitick', { g: .4 }]); s.push([HT(a + .6), 'pop', { g: .5 }]); }
  s.push([HT(W2H('heat', 19)), 'fwoosh', { g: .5 }], [HT(W2H('drops') - .1), 'whoosh', { short: 1, g: .3, rev: 1 }]);
  s.push([HT(W2H('lifts')), 'shimmer', { g: .4 }]);
  s.push([HT(W2H('wind.') - .05), 'boom', { g: .9 }]);
  s.push([HT(W2H('calm.')), 'ding', { g: .4 }]);
  s.push([HT(W2H("here's", 35) + .2), 'boom', { g: .9 }]);
  s.push([HT(W2H('push')), 'buzz', { g: .3 }], [HT(W2H('ground.', 41.5)), 'kick', { g: .7 }]);
  s.push([HT(W2H('two', 44)), 'pop', { g: .5 }]);
  for (const w of [['denser', 45], ['calm', 46], ['thermals.', 47]]) s.push([HT(W2H(...w)), 'uiclick', { g: .6 }]);
  s.push([HT(CARD2.from), 'whoosh', { short: 1, g: .3 }], [HT(CARD2.from + .3), 'pop', { g: .5 }]);
  s.push([HT(E2 + .1), 'boom', { g: .9 }], [HT(E2 + .1), 'pop'], [HT(E2 + .1) + 3, 'shimmer', { g: .5 }], [HT(E2 + .55), 'uicoin', { g: .6 }]);
  REELS[14].sfx = s;
}
