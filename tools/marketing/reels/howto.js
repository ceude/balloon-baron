/* The blueprint explainer (REELS[13]): how hot-air balloon pilots "steer", drawn as an engineering blueprint (navy
   paper, a fine white grid, white and light-blue line drawings that draw themselves on, hand-lettered labels, dimension
   arrows, warm orange for heat), timed to the narrator's words (howto-words.js, made by howto_prep.py). It ends by
   turning into real gameplay and the end card; a store-style card slides up mid-way.
     python3 howto_prep.py <vo.wav> <raw> howto-words.js
     PAGE=howto.html node render.js <raw> <out> 13;  REELS_JS=noads.js,howto-words.js,howto.js node sfx.js …;
     tiktok_mix.py <silent.mp4> <raw>/voice.wav <sfx.wav> <out.mp4> 0.35
   Physics kept honest: the vent is at the crown, hot air rises inside the envelope, and the wind differs by height. */
const HT = s => Math.round(s * FPS);
const HW = (w, after = 0) => { w = w.replace(/[^a-z']/g, ''); const x = HOWTO_WORDS.find(v => v[0].toLowerCase().replace(/[^a-z']/g, '') === w && v[1] >= after - .01); if (!x) throw new Error('word ' + w); return x[1]; };
const END_T = HOWTO_VO_END + .1, TOTAL_T = END_T + 2.1;
const NAVY = '#0c2a5c', INK = '#f2f7ff', BLUE = '#8fd0ff', HEAT = '#ff9a3c', HAND = '700 46px Gaegu', HAND_S = '700 38px Gaegu';
/* the beats, from the words */
const T = {
  burner: HW('first'), noSteer: HW('but'), layers: HW("here's"), steer: HW('so', 25), wrong: HW('get'), game: HW('and', 40.5),
};
/* the store card mid-way: about 45-55% of the runtime, during the wind layers */
const CARD = { from: TOTAL_T * .46, to: TOTAL_T * .46 + 2.6 };

/* ---------- paper ---------- */
function paper(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e3270'); g.addColorStop(1, '#0a2452');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, (t * 6) % 40);
  ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x + .5, -40); ctx.lineTo(x + .5, H); ctx.stroke(); }
  for (let y = -40; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.14)';
  for (let x = 0; x <= W; x += 200) { ctx.beginPath(); ctx.moveTo(x + .5, -40); ctx.lineTo(x + .5, H); ctx.stroke(); }
  for (let y = -40; y <= H; y += 200) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
  ctx.restore();
  /* a drafting border and title block, like a real sheet */
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.font = '700 22px BC'; ctx.letterSpacing = '4px'; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.textAlign = 'left';
  ctx.fillText('SHEET 01  ·  HOT AIR BALLOON  ·  FLIGHT PRINCIPLES', 60, H - 52); ctx.letterSpacing = '0px';
}
/* strokes that draw themselves on: k 0..1 of an estimated path length L */
function drawOn(path, k, L = 3000, col = INK, w = 4, dash) {
  if (k <= 0) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (k < 1) ctx.setLineDash([L * k, L * 2]); else if (dash) ctx.setLineDash(dash);
  ctx.stroke(path); ctx.restore();
}
const P2 = fn => { const p = new Path2D(); fn(p); return p; };
function label(text, x, y, k, o = {}) {
  if (k <= 0) return;
  const n = Math.ceil(text.length * Math.min(1, k * 1.6));
  ctx.save(); ctx.font = o.font || HAND; ctx.fillStyle = o.col || INK; ctx.textAlign = o.align || 'left'; ctx.globalAlpha = Math.min(1, k * 3);
  ctx.fillText(text.slice(0, n), x, y); ctx.restore();
}
/* a leader line from a point to a label */
function leader(x1, y1, x2, y2, text, k, o = {}) {
  drawOn(P2(p => { p.moveTo(x1, y1); p.lineTo(x2, y2); p.lineTo(x2 + (o.left ? -40 : 40), y2); }), k, Math.hypot(x2 - x1, y2 - y1) + 40, BLUE, 3);
  if (k > .1) { ctx.fillStyle = BLUE; ctx.beginPath(); ctx.arc(x1, y1, 6, 0, 7); ctx.fill(); }
  label(text, x2 + (o.left ? -48 : 48), y2 + 14, (k - .3) / .7, { align: o.left ? 'right' : 'left', col: o.col });
}
function arrow(x1, y1, x2, y2, col, w = 5, head = 18) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * head * .6, y2 - Math.sin(a) * head * .6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - .45) * head, y2 - Math.sin(a - .45) * head); ctx.lineTo(x2 - Math.cos(a + .45) * head, y2 - Math.sin(a + .45) * head); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/* ---------- the balloon, as a drawing ---------- */
/* envelope centre (cx, cy), radius R; k = how much is drawn; o.vent 0..1 opens the crown vent, o.cut shows the section */
function balloonBP(cx, cy, R, k, o = {}) {
  const top = cy - 1.12 * R, mouthY = cy + .98 * R, mw = .3 * R;
  const env = P2(p => {
    p.moveTo(cx - mw, mouthY);
    p.bezierCurveTo(cx - .9 * R, cy + .45 * R, cx - 1.08 * R, cy - .2 * R, cx - .95 * R, cy - .6 * R);
    p.bezierCurveTo(cx - .8 * R, cy - 1.0 * R, cx - .35 * R, top, cx, top);
    p.bezierCurveTo(cx + .35 * R, top, cx + .8 * R, cy - 1.0 * R, cx + .95 * R, cy - .6 * R);
    p.bezierCurveTo(cx + 1.08 * R, cy - .2 * R, cx + .9 * R, cy + .45 * R, cx + mw, mouthY);
  });
  if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.fill(env); ctx.restore(); }
  drawOn(env, k, 7 * R, INK, R > 150 ? 5 : 4);
  /* gores */
  for (const f of [-.55, -.2, .2, .55]) drawOn(P2(p => { p.moveTo(cx + f * mw * 1.2, mouthY - 4); p.quadraticCurveTo(cx + f * R * 1.55, cy - .2 * R, cx + f * R * .35, top + 6); }), (k - .3) / .7, 2.6 * R, 'rgba(143,208,255,.55)', 2);
  /* the crown vent (a parachute panel inside the top) */
  const vo = o.vent || 0, vy = top + 10 - vo * .32 * R;
  drawOn(P2(p => { p.moveTo(cx - .26 * R, top + .1 * R); p.quadraticCurveTo(cx, vy - .02 * R, cx + .26 * R, top + .1 * R); }), (k - .5) / .5, .6 * R, BLUE, 3);
  /* the mouth, ropes, burner and basket */
  const bt = mouthY + .38 * R, bw = .34 * R, bh = .24 * R;
  drawOn(P2(p => { p.moveTo(cx - mw, mouthY); p.lineTo(cx - bw / 2, bt); p.moveTo(cx + mw, mouthY); p.lineTo(cx + bw / 2, bt); }), (k - .45) / .55, 1.2 * R, INK, 3);
  drawOn(P2(p => { p.rect(cx - .08 * R, mouthY + .14 * R, .16 * R, .1 * R); }), (k - .55) / .45, .6 * R, INK, 3);
  drawOn(P2(p => { p.rect(cx - bw / 2, bt, bw, bh); p.moveTo(cx - bw / 2, bt + bh / 2); p.lineTo(cx + bw / 2, bt + bh / 2); }), (k - .6) / .4, 1.6 * R, INK, 4);
  return { top, mouthY, burnerY: mouthY + .19 * R, basketY: bt + bh / 2, ventY: top + .1 * R };
}
function flame(x, y, s, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  const h = s * (1 + .2 * Math.sin(t * 30));
  const g = ctx.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, '#ffe08a'); g.addColorStop(.5, HEAT); g.addColorStop(1, 'rgba(255,90,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * .25, 0); ctx.quadraticCurveTo(-s * .3, -h * .5, 0, -h); ctx.quadraticCurveTo(s * .3, -h * .5, s * .25, 0); ctx.fill();
  ctx.restore();
}
/* hot air rising inside the envelope: orange arrows looping upward (blue when it cools) */
function heatArrows(cx, cy, R, t, a, col) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 7; i++) {
    const x = cx + (i - 3) * R * .22, ph = ((t * .9 + i * .37) % 1), y = cy + R * .7 - ph * R * 1.3, al = Math.sin(ph * Math.PI);
    ctx.globalAlpha = a * al; arrow(x, y + 40, x, y - 20, col, 5, 16);
  }
  ctx.restore();
}
/* an altitude axis on the left */
function altAxis(k, x = 130, y0 = 1250, y1 = 520) {
  drawOn(P2(p => { p.moveTo(x, y0); p.lineTo(x, y1); }), k, y0 - y1, INK, 4);
  if (k > .9) arrow(x, y1 + 30, x, y1 - 10, INK, 4, 16);
  const ticks = [[0, '0 m'], [300, '300 m'], [600, '600 m']];
  ticks.forEach(([m, txt], i) => { const y = y0 - (y0 - y1) * m / 650; if (k > i / 3) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.stroke(); label(txt, x - 24, y + 14, (k - i / 3) * 3, { align: 'right', font: HAND_S }); } });
  label('ALTITUDE', x - 18, y1 - 30, (k - .6) * 2.5, { font: '700 24px BC', col: BLUE });
}
/* the wind layers: bands with dashed arrows flowing in each band's own direction */
const LAYERS = [{ y0: 1250, y1: 1060, dir: 1, sp: '8 km/h' }, { y0: 1060, y1: 830, dir: -1, sp: '15 km/h' }, { y0: 830, y1: 560, dir: 1, sp: '25 km/h' }];
function windLayers(t, k, hi = -1, o = {}) {
  LAYERS.forEach((L, i) => {
    const kk = clamp(k * 3 - i, 0, 1); if (kk <= 0) return;
    const ym = (L.y0 + L.y1) / 2, glow = hi === i ? 1 : 0;
    drawOn(P2(p => { p.moveTo(170, L.y1); p.lineTo(960, L.y1); }), kk, 800, 'rgba(143,208,255,.45)', 2, [14, 12]);
    if (glow) { ctx.save(); ctx.fillStyle = 'rgba(143,208,255,.09)'; ctx.fillRect(170, L.y1, 790, L.y0 - L.y1); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = kk * (hi < 0 || glow ? 1 : .45);
    for (let r = 0; r < 2; r++) for (let n = 0; n < 4; n++) {
      const span = 790, off = ((t * (40 + i * 30) * L.dir + n * span / 4 + r * 90) % span + span) % span, x = 170 + off, y = ym + (r - .5) * (L.y0 - L.y1) * .4;
      const len = 70 + i * 20; if (x + len * L.dir < 175 || x + len * L.dir > 955) continue;
      ctx.setLineDash([10, 8]); arrow(x, y, x + len * L.dir, y, glow ? '#ffffff' : BLUE, 4, 14); ctx.setLineDash([]);
    }
    ctx.restore();
    if (!o.noNotes) label(`${L.dir > 0 ? '→' : '←'} ${L.sp}`, 945, ym + 14, kk * 1.5 - .3, { align: 'right', font: HAND_S, col: glow ? '#ffffff' : BLUE });
  });
}
function ground(k, y = 1250) { drawOn(P2(p => { p.moveTo(150, y); p.lineTo(970, y); for (let x = 170; x < 970; x += 34) { p.moveTo(x, y); p.lineTo(x - 14, y + 16); } }), k, 1400, INK, 3); }
function check(x, y, s, k) { drawOn(P2(p => { p.moveTo(x - s * .5, y); p.lineTo(x - s * .1, y + s * .4); p.lineTo(x + s * .6, y - s * .5); }), k, s * 2, '#4cd98a', 12); }
function cross(x, y, s, k) { drawOn(P2(p => { p.moveTo(x - s * .5, y - s * .5); p.lineTo(x + s * .5, y + s * .5); p.moveTo(x + s * .5, y - s * .5); p.lineTo(x - s * .5, y + s * .5); }), k, s * 3, '#ff5a5a', 12); }
function headline(text, y, k, size = 120, col = INK) {
  if (k <= 0) return;
  ctx.save(); ctx.font = `800 ${size}px BC`; ctx.letterSpacing = `${size * .06}px`; ctx.textAlign = 'center'; ctx.globalAlpha = Math.min(1, k * 2);
  const n = Math.ceil(text.length * Math.min(1, k * 1.4)); ctx.fillStyle = col; ctx.fillText(text.slice(0, n), 540, y);
  ctx.restore();
}
function note(text, x, y, k, col = HEAT) {
  if (k <= 0) return;
  ctx.save(); ctx.font = '700 44px Gaegu'; const w = ctx.measureText(text).width + 40;
  ctx.globalAlpha = Math.min(1, k * 3); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.strokeRect(x - w / 2, y - 44, w, 64); ctx.setLineDash([]);
  ctx.restore(); label(text, x, y, k, { align: 'center', col });
}
/* a small field target with a flag */
function fieldTarget(x, y, k) {
  drawOn(P2(p => { p.ellipse(x, y, 90, 22, 0, 0, Math.PI * 2); p.moveTo(x - 30, y); p.lineTo(x + 30, y); p.moveTo(x, y - 10); p.lineTo(x, y + 10); }), k, 700, '#4cd98a', 4);
  drawOn(P2(p => { p.moveTo(x + 70, y); p.lineTo(x + 70, y - 80); p.lineTo(x + 110, y - 66); p.lineTo(x + 70, y - 52); }), (k - .4) / .6, 200, '#4cd98a', 4);
}

/* ---------- the store-style card (mid-way) and the end card ---------- */
function storeCard(t, card = CARD) { /* howto2.js passes its own timing */
  const CARD_ = card; if (t < CARD_.from || t > CARD_.to + .4) return;
  const kin = eOut(prog(t, CARD_.from, CARD_.from + .35)), kout = eIn(prog(t, CARD_.to, CARD_.to + .35)), y = 1290 + (1 - kin) * 260 + kout * 260, a = kin * (1 - kout);
  ctx.save(); ctx.globalAlpha = a;
  const x = 150, w = 780, h = 200;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.fillStyle = 'rgba(255,255,255,.97)'; rrect(x, y, w, h, 40); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(x + 28, y + 28, 144, 144, 32); ctx.clip(); ctx.drawImage(ICON, x + 28, y + 28, 144, 144); ctx.restore();
  ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = '800 44px Inter'; ctx.fillText('Balloon Baron:', x + 196, y + 82); ctx.fillText('Cappadocia', x + 196, y + 132);
  ctx.font = '500 28px Inter'; ctx.fillStyle = '#777'; ctx.fillText('Simulation · No ads', x + 196, y + 172);
  ctx.fillStyle = '#e9eef6'; rrect(x + w - 168, y + 72, 132, 60, 30); ctx.fill(); ctx.fillStyle = '#0a66ff'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('GET', x + w - 102, y + 114);
  ctx.restore();
}
function endCardH(t, a) {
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
/* ---------- captions ---------- */
function howtoCaptions(t) {
  if (t >= END_T) return;
  const L = HOWTO_WORDS, i = L.findIndex((w, k) => t >= w[1] - .04 && (k === L.length - 1 ? t < w[2] + .3 : t < L[k + 1][1] - .04) && t < w[2] + .5);
  if (i < 0) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?:]$/.test(w[0]) || /\.\.\.$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i)), size = 72;
  const y = t >= CARD.from - .1 && t < CARD.to + .5 ? 1170 : 1420;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0]), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), sc = Math.min(1, 820 / tot);
  ctx.translate(505, y); ctx.scale(sc, sc);
  let x = -tot / 2;
  words.forEach((w, j) => { ctx.strokeStyle = '#061a3d'; ctx.lineWidth = size * .22; ctx.strokeText(w, x, size * .35); ctx.fillStyle = c[j] === i ? '#ffb35a' : '#ffffff'; ctx.fillText(w, x, size * .35); x += ws[j] + sp; });
  ctx.restore();
}

/* ---------- the scenes ---------- */
async function scene(t, f) {
  if (t < T.burner) {
    /* 1. the hook: CAN'T STEER? and a balloon drawing itself, then a landing target */
    paper(t);
    headline("CAN'T STEER?", 980, prog(t, -.45, .15), 150); /* readable from frame 0 */
    const k = prog(t, .1, 2.2);
    balloonBP(540, 720 - 90, 150, k);
    if (t > HW('at')) { label('at all.', 700, 1080, prog(t, HW('at'), HW('at') + .4), { font: '700 64px Gaegu', col: HEAT }); }
    if (t > HW('choose')) { fieldTarget(540, 1180, prog(t, HW('choose'), HW('land') + .3)); note('but they choose where they land', 540, 1280 - 20, prog(t, HW('choose') + .2, HW('land') + .5), '#4cd98a'); }
    return;
  }
  if (t < T.noSteer) {
    /* 2. how it flies: the section drawing, the burner, hot air rising, cooling, the vent */
    paper(t);
    headline('HOW IT FLIES', 300, prog(t, T.burner, T.burner + .5), 86, BLUE);
    const tb = HW('burner'), tHot = HW('hot', 8), tRise = HW('rises'), tCool = HW('cool', 11.5), tSink = HW('sinks'), tVent = HW('open'), tFast = HW('drops');
    /* altitude: up as it rises, down when it cools, faster with the vent */
    const alt = eIO(prog(t, tRise - .3, tRise + .9)) * 120 - eIO(prog(t, tSink - .4, tSink + .6)) * 70 - eIn(prog(t, tFast - .2, tFast + .7)) * 140;
    const cy = 820 - alt, R = 230;
    /* a dimension line on the right that measures the climb */
    drawOn(P2(p => { p.moveTo(900, 1250); p.lineTo(900, 500); }), prog(t, T.burner, T.burner + 1), 750, 'rgba(143,208,255,.5)', 2, [10, 10]);
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(880, cy + 1.3 * R); ctx.lineTo(920, cy + 1.3 * R); ctx.stroke(); ctx.restore();
    const hotA = prog(t, tHot - .2, tHot + .3) * (1 - prog(t, tCool, tCool + .5)), coolA = prog(t, tCool, tCool + .5);
    if (hotA > 0) { ctx.save(); const g = ctx.createRadialGradient(540, cy - 60, 20, 540, cy, R); g.addColorStop(0, `rgba(255,150,60,${.32 * hotA})`); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(540 - R, cy - 1.2 * R, 2 * R, 2.2 * R); ctx.restore(); }
    const g = balloonBP(540, cy, R, prog(t, T.burner, T.burner + 1.4), { vent: eOut(prog(t, tVent, tVent + .4)) });
    if (t > tb) flame(540, g.burnerY - 6, 70, t, prog(t, tb, tb + .2) * (1 - prog(t, tCool - .2, tCool)));
    heatArrows(540, cy, R, t, hotA, HEAT);
    if (coolA > 0) heatArrows(540, cy, R, -t * .6, coolA * .7 * (1 - prog(t, tVent, tVent + .3)), BLUE);
    /* the vent: hot air escaping out of the crown */
    if (t > tVent) { const k = prog(t, tVent, tVent + .3); for (let i = -1; i <= 1; i++) { const ph = (t * 1.6 + i * .3) % 1; ctx.save(); ctx.globalAlpha = k * Math.sin(ph * Math.PI); arrow(540 + i * 40, g.top + 20 - ph * 30, 540 + i * 70, g.top - 60 - ph * 80, HEAT, 5, 16); ctx.restore(); } }
    if (t > tFast) for (let i = 0; i < 5; i++) { const y = cy - R + i * 90 - ((t * 900) % 90); drawOn(P2(p => { p.moveTo(260, y); p.lineTo(260, y - 60); p.moveTo(820, y + 40); p.lineTo(820, y - 20); }), 1, 200, 'rgba(242,247,255,.6)', 3); }
    /* labels */
    leader(540 - .95 * R, cy - .6 * R, 200, cy - .95 * R, 'envelope', prog(t, HW('envelope') - .2, HW('envelope') + .4), { left: false });
    leader(540 + .08 * R, g.burnerY, 790, g.burnerY - 10, 'burner', prog(t, tb - .1, tb + .4));
    leader(540 + .1 * R, g.basketY, 780, g.basketY + 70, 'basket', prog(t, tb + .5, tb + 1));
    leader(540 + .2 * R, g.ventY, 800, g.ventY - 70, 'vent', prog(t, tVent - .2, tVent + .3));
    note('hot air = less dense', 540, 1318, prog(t, HW('lighter') - .1, HW('lighter') + .5)); /* between the drawing and the captions */
    if (t > tCool) label('cools → sinks', 160, 470, prog(t, tCool, tCool + .4), { font: '700 50px Gaegu', col: BLUE });
    if (t > tVent) label('vent open → drops faster', 160, 410, prog(t, tVent + .3, tVent + .8), { font: '700 50px Gaegu', col: HEAT });
    return;
  }
  if (t < T.layers) {
    /* 3. no steering: it goes wherever the wind takes it */
    paper(t);
    headline('NO STEERING', 300, prog(t, T.noSteer, T.noSteer + .5), 86, BLUE);
    const d = t - T.noSteer, x = 280 + d * 110, y = 820 + Math.sin(d * 1.3) * 10;
    for (let r = 0; r < 3; r++) for (let n = 0; n < 5; n++) { const xx = ((t * 160 + n * 230 + r * 80) % 1100) - 40, yy = 640 + r * 220; ctx.save(); ctx.setLineDash([12, 9]); ctx.globalAlpha = .8; arrow(xx, yy, xx + 110, yy, BLUE, 4, 14); ctx.restore(); }
    balloonBP(x, y, 120, prog(t, T.noSteer, T.noSteer + .8));
    /* a crossed-out rudder/wheel */
    const k = prog(t, HW('steering.') - .1, HW('steering.') + .5);
    drawOn(P2(p => { p.arc(770, 1140, 70, 0, Math.PI * 2); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.moveTo(770, 1140); p.lineTo(770 + Math.cos(a) * 92, 1140 + Math.sin(a) * 92); } }), k, 900, INK, 4);
    cross(770, 1140, 150, prog(t, HW('steering.') + .3, HW('steering.') + .7));
    note('goes where the wind goes', 380, 1150, prog(t, HW('wind') - .2, HW('takes') + .4), BLUE);
    return;
  }
  if (t < T.steer) {
    /* 4. the wind isn't the same at every height */
    paper(t);
    headline('WIND LAYERS', 300, prog(t, T.layers, T.layers + .5), 86, BLUE);
    altAxis(prog(t, T.layers, T.layers + 1));
    ground(prog(t, T.layers + .3, T.layers + 1.2));
    const hi = t > HW('higher') ? 2 : t > HW('near') ? 0 : -1;
    windLayers(t, prog(t, HW('wind', 19.5) - .1, HW('height.') + .4), hi);
    balloonBP(560, 1010 - 0, 70, prog(t, T.layers + .6, T.layers + 1.4));
    note('different height = different wind', 540, 500, prog(t, HW('same') - .2, HW('height.') + .4), HEAT);
    return;
  }
  if (t < T.wrong) {
    /* 5. steer by changing altitude: climb into the layer toward the field, drop into another to slow or turn */
    paper(t);
    headline('STEER BY ALTITUDE', 300, prog(t, T.steer, T.steer + .6), 80, HEAT);
    altAxis(1); ground(1);
    windLayers(t, 1, t > HW('drop') ? 0 : t > HW('climb') ? 2 : -1, { noNotes: false });
    fieldTarget(840, 1250, prog(t, HW('field,') - .3, HW('field,') + .3));
    /* the route: up into the top layer, along it, then down into the bottom layer to the field */
    const route = P2(p => { p.moveTo(260, 1220); p.bezierCurveTo(260, 900, 280, 700, 420, 690); p.lineTo(640, 690); p.bezierCurveTo(760, 690, 720, 1000, 740, 1150); p.quadraticCurveTo(760, 1230, 840, 1232); });
    const rk = prog(t, HW('climb') - .2, HW('turn.') + .2);
    drawOn(route, rk, 1700, '#ffd27a', 5, [16, 12]);
    /* the balloon follows the route's drawn end (sampled from the same shape) */
    const pts = [[260, 1220], [262, 1000], [300, 760], [420, 690], [530, 690], [640, 690], [730, 800], [735, 1000], [745, 1150], [840, 1232]];
    const u = clamp(rk, 0, 1) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(u)), q = u - j;
    const bx = lerp(pts[j][0], pts[j + 1][0], q), by = lerp(pts[j][1], pts[j + 1][1], q);
    balloonBP(bx, by - 120, 55, 1);
    label('climb', 200, 880, prog(t, HW('climb'), HW('climb') + .4), { font: '700 44px Gaegu', col: '#ffd27a' });
    label('drop', 760, 1000, prog(t, HW('drop'), HW('drop') + .4), { font: '700 44px Gaegu', col: '#ffd27a' });
    /* dawn: a small sun on the horizon */
    if (t > HW('dawn,') - .3) {
      const k = prog(t, HW('dawn,') - .3, HW('dawn,') + .6);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1250); ctx.clip();
      drawOn(P2(p => { p.arc(900, 1250 + 40 - 90 * eOut(k), 60, 0, Math.PI * 2); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r0 = 80, r1 = 110; p.moveTo(900 + Math.cos(a) * r0, 1250 + 40 - 90 * eOut(k) + Math.sin(a) * r0); p.lineTo(900 + Math.cos(a) * r1, 1250 + 40 - 90 * eOut(k) + Math.sin(a) * r1); } }), k, 900, HEAT, 4);
      ctx.restore();
      note('dawn = calm, stable air', 540, 500, prog(t, HW('calm') - .3, HW('stable.') + .3), HEAT);
    } else note('steer by altitude', 540, 500, prog(t, HW('altitude.') - .4, HW('altitude.') + .2), HEAT);
    return;
  }
  if (t < T.game) {
    /* 6. wrong vs right */
    paper(t);
    headline('WRONG  vs  RIGHT', 300, prog(t, T.wrong, T.wrong + .5), 86, BLUE);
    const kw = prog(t, T.wrong, T.wrong + 1), kr = prog(t, HW('get', 38) - .1, HW('get', 38) + .9);
    /* wrong: down in a farmer's field, among the fences and a cow */
    drawOn(P2(p => { p.rect(80, 520, 440, 620); }), kw, 2200, 'rgba(255,255,255,.35)', 3);
    drawOn(P2(p => { p.moveTo(110, 1050); p.lineTo(490, 1050); for (let x = 120; x < 490; x += 45) { p.moveTo(x, 1050); p.lineTo(x, 1000); } p.moveTo(110, 1015); p.lineTo(490, 1015); }), kw, 1600, INK, 3);
    drawOn(P2(p => { p.ellipse(410, 990, 40, 22, 0, 0, Math.PI * 2); p.moveTo(380, 1010); p.lineTo(380, 1035); p.moveTo(440, 1010); p.lineTo(440, 1035); p.arc(455, 975, 12, 0, Math.PI * 2); }), (kw - .3) / .7, 500, INK, 3);
    balloonBP(250, 760 + 80 * eOut(prog(t, T.wrong, T.wrong + 1.2)), 80, kw);
    cross(300, 640, 120, prog(t, HW('field,', 36) - .2, HW('field,', 36) + .3));
    label("someone's field", 300, 1110, prog(t, HW("someone's") - .1, HW('field,', 36) + .4), { align: 'center', font: '700 42px Gaegu', col: '#ff8a8a' });
    /* right: a soft touchdown on the target */
    drawOn(P2(p => { p.rect(560, 520, 440, 620); }), kr, 2200, 'rgba(255,255,255,.35)', 3);
    fieldTarget(780, 1050, kr);
    const land = eIO(prog(t, HW('touch') - .6, HW('perfectly.') + .1));
    balloonBP(780, 700 + 170 * land, 80, kr);
    check(780, 640, 120, prog(t, HW('perfectly.') - .1, HW('perfectly.') + .4));
    label('perfect touchdown', 780, 1110, prog(t, HW('perfectly.') - .1, HW('perfectly.') + .5), { align: 'center', font: '700 42px Gaegu', col: '#7dffb0' });
    return;
  }
  if (t < END_T) {
    /* 7. the blueprint becomes the game: real footage (wind layer HUD, BURNER and VENT, a perfect landing) wipes in */
    const a = T.game, wipe = eIO(prog(t, a + .2, a + 1.4)), tl = HW("there's", 42);
    if (t < tl) await shot('climb', f, HT(a), { speed: 1, zoom: [[HT(a), 1.12, .5, .45]] });
    else await shot('land', f, HT(tl), { start: 99 - 10, zoom: [[HT(tl), 1.15, .35, .7], [HT(tl) + 10, 1.3, .32, .78]] });
    if (wipe < 1) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * (1 - wipe)); ctx.clip();
      paper(t); ctx.globalAlpha = 1; balloonBP(540, 780, 200, 1); headline('NOW YOU FLY IT', 1180, 1, 90, HEAT);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, H * (1 - wipe)); ctx.lineTo(W, H * (1 - wipe)); ctx.stroke(); ctx.restore();
    }
    return;
  }
  /* 8. the end card over the blurring game */
  const d = t - END_T;
  await shot('empire', f, HT(END_T), { speed: .6, hand: 0, zoom: [[HT(END_T), 1.3, .5, .5]], filter: `blur(${Math.min(14, d * 60)}px) brightness(${1 - Math.min(.45, d * 2)})` });
  endCardH(t, END_T + .1);
}

REELS[13] = {
  frames: HT(TOTAL_T),
  grain: .03,
  async draw(f) {
    const t = f / FPS;
    await scene(t, f);
    storeCard(t);
    howtoCaptions(t);
  },
};

/* ======================= sound (sfx.js) ======================= */
{
  const s = [];
  s.push([0, 'amb', { len: HT(END_T) }]);                                                              /* the quiet curious bed */
  for (const [x, len] of [[0, 60], [T.burner, 40], [T.noSteer, 25], [T.layers, 40], [T.steer, 50], [T.wrong, 30], [HW('get', 38), 25]]) s.push([HT(x), 'pencil', { len }]);
  for (const w of ['envelope', 'burner', 'open', 'lighter']) s.push([HT(HW(w)), 'tick', { g: .5 }]);
  s.push([HT(HW('burner')), 'fwoosh', { g: .6 }], [HT(HW('heats')), 'fwoosh', { g: .45 }]);           /* the burner */
  s.push([HT(HW('open')), 'whoosh', { short: 1, g: .4 }]);                                          /* the vent */
  s.push([HT(HW('steering.') + .3), 'buzz', { g: .25 }], [HT(HW('perfectly.')), 'ding', { g: .5 }], [HT(HW('field,', 36)), 'buzz', { g: .25 }]);
  s.push([HT(CARD.from), 'whoosh', { short: 1, g: .3 }], [HT(CARD.from + .3), 'pop', { g: .5 }]);   /* the store card */
  s.push([HT(T.game + .2), 'shimmer', { g: .5 }], [HT(HW("there's", 42)), 'whoosh', { short: 1, g: .4 }]);
  s.push([HT(END_T + .1), 'boom', { g: .9 }], [HT(END_T + .1), 'pop'], [HT(END_T + .1) + 3, 'shimmer', { g: .5 }], [HT(END_T + .55), 'uicoin', { g: .6 }]);
  REELS[13].sfx = s;
}
