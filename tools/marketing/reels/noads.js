/* The three "no ads" reels: the game has no ads and no energy timers. They replace REELS[1..3] of reels.js when
   noads.html loads this after it (render.js PAGE=noads.html; sfx.js REELS_JS=noads.js for the sound).
   The look is a phone screen recording cut in a caption app, not an ad: full-screen gameplay with a handheld wobble
   and snap punch-ins on the beat, the touch indicator, and plain Inter captions (white pills, dark pills, outlined
   meme text). The ad-stuffed game in the cold opens is made up and drawn here: no real game, brand or logo.
   Same 120 BPM grid as reels.js: B(n) is n beats (15 frames), every cut and caption lands on one. */

/* ---------- the screen-recording look ---------- */
/* a hand holding the phone: slow drift plus a little tremor (px, px, rad) */
function hand(f, a = 1) {
  const t = f / FPS;
  return [(Math.sin(t * 1.7) + .5 * Math.sin(t * 4.3 + 1) + .2 * Math.sin(t * 11.1)) * 5 * a,
    (Math.sin(t * 1.3 + 2) + .5 * Math.sin(t * 3.7) + .2 * Math.sin(t * 9.7 + 3)) * 6 * a,
    (Math.sin(t * 1.1) + .4 * Math.sin(t * 3.1)) * .003 * a];
}
/* snap zooms: keys [[frame, zoom, fx, fy]]; each key is reached in 4 frames with a small overshoot (an editor's punch-in) */
function zk(f, keys) {
  let cur = { z: keys[0][1], fx: keys[0][2] ?? .5, fy: keys[0][3] ?? .5 };
  for (let i = 1; i < keys.length; i++) {
    const [at, z, fx = cur.fx, fy = cur.fy] = keys[i]; if (f < at) break;
    const k = eBack(prog(f, at, at + 4), 1.3);
    cur = { z: lerp(cur.z, z, k), fx: lerp(cur.fx, fx, Math.min(1, k)), fy: lerp(cur.fy, fy, Math.min(1, k)) };
  }
  return cur;
}
/* gameplay filling the screen, handheld, with optional punch-ins */
async function shot(id, f, f0, o = {}) {
  /* o.t: the clip time in seconds, for speed ramps (else (f - f0) at o.speed) */
  const img = o.t != null ? await clip(id, o.t, 1, o.start || 0) : await clip(id, (f - f0) / FPS, o.speed || 1, o.start || 0);
  const [hx, hy, hr] = hand(f + (o.seed || 0) * 97, o.hand ?? 1), z = o.zoom ? zk(f, o.zoom) : { z: o.z || 1.05, fx: o.fx ?? .5, fy: o.fy ?? .5 };
  ctx.save(); ctx.translate(W / 2 + hx, H / 2 + hy); ctx.rotate(hr); ctx.translate(-W / 2, -H / 2);
  if (o.filter) ctx.filter = o.filter;
  cover(img, z.z, z.fx, z.fy);
  ctx.filter = 'none'; ctx.restore();
}
/* iOS "show touches": a soft grey disc where the finger is, from frame a for n frames */
function touch(f, a, x, y, n = 7) {
  if (f < a || f > a + n) return;
  const k = (f - a) / n;
  ctx.save(); ctx.globalAlpha = (1 - k * k) * .85;
  ctx.fillStyle = 'rgba(200,200,205,.75)'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 46 * (1 - k * .15), 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
/* a hard cut feels like a cut; a jump cut gets two frames of a blown-out flash */
function blink(f, at, a = .9) { flash(f, at, a, 2, '255,255,255'); }

/* ---------- captions (a caption app's three styles) ---------- */
/* the caption font; the Japanese reel puts Noto Sans CJK JP first (reviews.js) */
let CAPFONT = 'Inter';
/* the end card's words, per language (reviews.js sets them; these are the English defaults) */
let END_TXT = { name: 'Balloon Baron', sub: 'Cappadocia', promise: 'No ads. No energy timers.', search: 'Balloon Baron', store: 'on the App Store' };
/* style 'pill': black text on white, each line on its own rounded box; 'dark': white on translucent black;
   'meme': white with a thick black outline. o.size, o.maxW, o.pop (scale in over 3 frames), o.hl (a word in red) */
function cap(f, a, b, text, y, o = {}) {
  if (f < a || (b != null && f >= b)) return;
  const style = o.style || 'pill', size = o.size || 62, maxW = o.maxW || 800, cx = o.x || 540;
  ctx.save(); ctx.font = `${o.w || 800} ${size}px ${CAPFONT}`; ctx.letterSpacing = `${CAPFONT === 'Inter' ? -size * .015 : 0}px`; ctx.textBaseline = 'alphabetic';
  const lines = [];
  for (const para of text.split('\n')) {
    let cur = '';
    for (const wd of para.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }
    lines.push(cur);
  }
  const lh = size * (style === 'meme' ? 1.12 : 1.32), k = o.pop === false ? 1 : eBack(prog(f, a, a + 4), 2.4), tot = lh * lines.length;
  ctx.translate(cx, y + tot / 2); ctx.scale(lerp(.82, 1, k), lerp(.82, 1, k)); ctx.rotate(o.rot || 0); ctx.translate(-cx, -(y + tot / 2));
  ctx.globalAlpha = clamp((f - a) / 2, 0, 1);
  const ws = lines.map(l => ctx.measureText(l).width), padX = size * .36, padY = size * .16;
  lines.forEach((l, i) => {
    const ly = y + i * lh, w = ws[i];
    if (style !== 'meme') {
      ctx.fillStyle = style === 'pill' ? (o.bg || '#ffffff') : 'rgba(0,0,0,.72)';
      rrect(cx - w / 2 - padX, ly - padY * .2, w + padX * 2, lh + padY * .4 - (i < lines.length - 1 ? 0 : 0), size * .28); ctx.fill();
    }
  });
  ctx.textAlign = 'center';
  lines.forEach((l, i) => {
    const by = y + i * lh + lh * .5 + size * .36;
    if (style === 'meme') { ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = size * .2; ctx.strokeText(l, cx, by); }
    ctx.fillStyle = style === 'pill' ? (o.fg || '#111') : '#fff';
    if (o.hl && l.includes(o.hl)) {
      /* one word in red: draw the line in pieces */
      const i0 = l.indexOf(o.hl), pre = l.slice(0, i0), post = l.slice(i0 + o.hl.length), wl = ctx.measureText(l).width;
      let x = cx - wl / 2; ctx.textAlign = 'left';
      for (const [s, c] of [[pre, ctx.fillStyle], [o.hl, o.hlc || '#ff3b30'], [post, ctx.fillStyle]]) { if (style === 'meme') ctx.strokeText(s, x, by); ctx.fillStyle = c; ctx.fillText(s, x, by); x += ctx.measureText(s).width; }
      ctx.textAlign = 'center'; ctx.fillStyle = style === 'pill' ? (o.fg || '#111') : '#fff';
    } else ctx.fillText(l, cx, by);
  });
  ctx.restore();
  return tot;
}

/* ---------- the made-up ad-stuffed game ---------- */
const GEMS = ['#ff4d6d', '#ffb703', '#3a86ff', '#38b000', '#9d4edd', '#ff7b00'];
function gem(x, y, s, c, kind) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(-s * .25, -s * .3, s * .1, 0, 0, s); g.addColorStop(0, '#fff'); g.addColorStop(.25, c); g.addColorStop(1, mix(c, '#000000', .35));
  ctx.fillStyle = g; ctx.beginPath();
  if (kind === 0) ctx.arc(0, 0, s * .82, 0, 7);
  else if (kind === 1) { rrect(-s * .75, -s * .75, s * 1.5, s * 1.5, s * .3); }
  else if (kind === 2) { ctx.moveTo(0, -s * .9); ctx.lineTo(s * .85, s * .7); ctx.lineTo(-s * .85, s * .7); ctx.closePath(); }
  else { ctx.moveTo(0, -s * .9); ctx.lineTo(s * .8, 0); ctx.lineTo(0, s * .9); ctx.lineTo(-s * .8, 0); ctx.closePath(); }
  ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-s * .25, -s * .35, s * .22, s * .12, -.5, 0, 7); ctx.fill();
  ctx.restore();
}
function btn(x, y, w, h, text, c0, c1, o = {}) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowOffsetY = 10; ctx.shadowBlur = 0;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; rrect(x - w / 2, y, w, h, h * .32); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(255,255,255,.28)'; rrect(x - w / 2 + 10, y + 7, w - 20, h * .38, h * .2); ctx.fill();
  ctx.font = `900 ${o.size || h * .42}px Inter`; ctx.textAlign = 'center'; ctx.letterSpacing = '1px';
  ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 8; ctx.strokeText(text, x, y + h * .66); ctx.fillStyle = '#fff'; ctx.fillText(text, x, y + h * .66);
  ctx.restore();
}
function heart(x, y, s, c = '#ff3b5c', broken = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 50, s / 50); ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-40, -8, -26, -42, 0, -22); ctx.bezierCurveTo(26, -42, 40, -8, 0, 18); ctx.fill();
  if (broken) { ctx.strokeStyle = '#2a1640'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(2, -22); ctx.lineTo(-6, -8); ctx.lineTo(6, 0); ctx.lineTo(-2, 16); ctx.stroke(); }
  ctx.restore();
}
/* the game's home screen: a gem board, lives 0, a big PLAY button */
function fakeGame(f, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b2a9e'); g.addColorStop(1, '#ff5fa2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = mulberry32(3); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${.04 + R() * .08})`; ctx.beginPath(); ctx.arc(R() * W, R() * H, 10 + R() * 60, 0, 7); ctx.fill(); }
  /* top bar: lives, coins, gems, each "+" begging */
  const bar = (x, w, icon, txt) => { ctx.fillStyle = 'rgba(30,8,60,.55)'; rrect(x, 270, w, 76, 38); ctx.fill(); icon(x + 40, 308); ctx.font = '900 40px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 82, 323); ctx.fillStyle = '#38b000'; ctx.beginPath(); ctx.arc(x + w - 36, 308, 24, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.fillText('+', x + w - 36, 322); };
  bar(70, 250, (x, y) => heart(x, y + 4, 52), o.lives ?? '0');
  bar(345, 290, (x, y) => { ctx.fillStyle = '#ffc300'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); ctx.fillStyle = '#e09a00'; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); }, '1,250');
  bar(660, 250, (x, y) => gem(x, y, 26, '#3ad0ff', 3), '12');
  /* the board */
  ctx.fillStyle = 'rgba(30,8,60,.45)'; rrect(90, 470, 900, 900, 50); ctx.fill();
  const RB = mulberry32(11);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const k = Math.floor(RB() * 6); gem(155 + i * 128, 535 + j * 128 + Math.sin(f * .2 + i + j) * 2, 50, GEMS[k], k % 4); }
  ctx.font = '900 64px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,0,60,.5)'; ctx.lineWidth = 10;
  ctx.strokeText('LEVEL 37', 540, 440); ctx.fillText('LEVEL 37', 540, 440);
  const p = 1 + Math.sin(f * .45) * .03;
  ctx.save(); ctx.translate(540, 1460); ctx.scale(p, p); btn(0, -60, 520, 130, 'PLAY', '#5ee05e', '#1f9e3a'); ctx.restore();
}
/* a full-screen ad: loud, fake, with a countdown and a tiny close button that runs away */
function fakeAd(f, f0, o = {}) {
  const t = (f - f0) / FPS, flashOn = Math.floor(f / 4) % 2;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, flashOn ? '#ffe600' : '#ffd000'); g.addColorStop(1, flashOn ? '#ff2d55' : '#ff5e3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  /* sunburst */
  ctx.save(); ctx.translate(540, 1000); ctx.rotate(t * .8); for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,0)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1600, i / 16 * Math.PI * 2, (i + 1) / 16 * Math.PI * 2); ctx.fill(); } ctx.restore();
  /* the "only 1% can pass" bait: a chest on a lever, a big question mark */
  ctx.save(); ctx.translate(540, 1180 + Math.sin(t * 9) * 10);
  ctx.fillStyle = '#7a3e12'; rrect(-200, -60, 400, 230, 26); ctx.fill(); ctx.fillStyle = '#a0561c'; rrect(-200, -150, 400, 110, 50); ctx.fill();
  ctx.fillStyle = '#ffd23f'; rrect(-36, -40, 72, 90, 14); ctx.fill(); ctx.fillStyle = '#7a3e12'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill();
  ctx.font = '900 260px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.lineJoin = 'round';
  ctx.strokeText('?', 300, -120); ctx.fillText('?', 300, -120); ctx.restore();
  ctx.save(); ctx.translate(540, 830); ctx.rotate(-.05 + Math.sin(t * 8) * .02);
  ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 18; ctx.fillStyle = '#fff';
  for (const [s, y] of [['ONLY 1% CAN', 0], ['PASS THIS!!', 100]]) { ctx.strokeText(s, 0, y); ctx.fillText(s, 0, y); }
  ctx.restore();
  ctx.save(); const bk = 1 + Math.sin(t * 12) * .05; ctx.translate(540, 1450); ctx.scale(bk, bk); btn(0, 0, 560, 130, 'INSTALL NOW', '#38d36b', '#12963a'); ctx.restore();
  /* the ad's furniture: "Ad" tag, countdown pill, the close button */
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rrect(70, 280, 82, 52, 12); ctx.fill(); ctx.font = '800 32px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('Ad', 111, 317);
  const left = o.left ?? Math.max(0, 30 - Math.floor(t));
  ctx.fillStyle = 'rgba(0,0,0,.6)'; rrect(560, 276, 360, 60, 30); ctx.fill(); ctx.font = '700 34px Inter'; ctx.fillStyle = '#fff'; ctx.fillText(`Reward in ${left} s`, 740, 318);
  if (o.x) {
    const [x, y] = o.x;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke();
  }
  /* the progress line along the bottom of the ad */
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, H - 14, W, 14); ctx.fillStyle = '#fff'; ctx.fillRect(0, H - 14, W * (30 - left) / 30, 14);
}
/* "out of lives": the modal with a 4-hour timer and an ad button */
function noLives(f, f0) {
  ctx.fillStyle = 'rgba(20,0,40,.6)'; ctx.fillRect(0, 0, W, H);
  const k = eBack(prog(f, f0, f0 + 6), 1.8);
  ctx.save(); ctx.translate(540, 960); ctx.scale(k, k);
  ctx.fillStyle = '#fff4fb'; rrect(-410, -470, 820, 940, 60); ctx.fill();
  const hg = ctx.createLinearGradient(0, -470, 0, -330); hg.addColorStop(0, '#ff5fa2'); hg.addColorStop(1, '#c2185b'); ctx.fillStyle = hg; rrect(-410, -470, 820, 150, 60); ctx.fill(); ctx.fillRect(-410, -380, 820, 60);
  ctx.font = '900 72px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('OUT OF LIVES!', 0, -372);
  heart(0, -150, 230, '#ff3b5c', true);
  ctx.font = '900 64px Inter'; ctx.fillStyle = '#c2185b'; ctx.fillText('0 / 5', 0, -80 + 60);
  const s = 4 * 3600 - 1 - Math.floor((f - f0) / FPS), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
  ctx.font = '700 44px Inter'; ctx.fillStyle = '#5a2a6a'; ctx.fillText('Next life in', 0, 80);
  ctx.font = '900 96px Inter'; ctx.fillStyle = '#2a0a3a'; ctx.fillText(`${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, 0, 180);
  btn(0, 250, 600, 120, 'WATCH AD  +1', '#38d36b', '#12963a', { size: 54 });
  ctx.font = '700 36px Inter'; ctx.fillStyle = '#a07aa8'; ctx.fillText('or wait 4 hours', 0, 430);
  ctx.restore();
}
/* the phone thrown away: the screen spins off with motion blur, black behind */
function thrown(f, f0, draw) {
  const k = eIn(prog(f, f0, f0 + 8));
  ctx.save(); ctx.translate(540 + k * 900, 960 + k * 300); ctx.rotate(k * 1.4); ctx.scale(1 - k * .4, 1 - k * .4); ctx.translate(-540, -960);
  draw(); ctx.restore();
}

/* ---------- the rival's pop-up offer ---------- */
function smuggPopup(f, f0, text, o = {}) {
  if (f < f0) return;
  const out = o.out != null && f >= o.out ? eIn(prog(f, o.out, o.out + 6)) : 0;
  const k = eBack(prog(f, f0, f0 + 7), 1.7);
  const y = o.y || 560, w = 860, h = o.h || 700;
  ctx.save(); ctx.translate(540 + out * (o.outDir || -1) * 1200, y + h / 2); ctx.rotate(out * (o.outDir || -1) * .5); ctx.scale(k, k); ctx.translate(-540, -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  ctx.fillStyle = '#ffffff'; rrect(540 - w / 2 - 50, y, w, h, 48); ctx.fill(); ctx.shadowColor = 'transparent';
  /* header strip in his purple and gold */
  const hg = ctx.createLinearGradient(0, y, 0, y + 120); hg.addColorStop(0, '#5a2a8a'); hg.addColorStop(1, '#2e1250'); ctx.fillStyle = hg;
  ctx.save(); rrect(540 - w / 2 - 50, y, w, h, 48); ctx.clip(); ctx.fillRect(0, y, W, 120); ctx.restore();
  ctx.font = '800 40px Inter'; ctx.fillStyle = '#ffd56a'; ctx.textAlign = 'left'; ctx.fillText('SPECIAL OFFER', 540 - w / 2 + 200, y + 76);
  rivalBadge(540 - w / 2 + 90, y + 110, 95, Object.assign({ talk: f - f0 < 24 ? .5 + .5 * Math.sin(f * 1.3) : 0, t: f / FPS }, o.e || {}));
  ctx.font = '700 34px Inter'; ctx.fillStyle = '#7a6a8a'; ctx.fillText('Victor Smugg, Smugg Air', 540 - w / 2 + 200, y + 175);
  /* the offer */
  ctx.font = `800 ${o.size || 58}px Inter`; ctx.fillStyle = '#1a1024'; ctx.letterSpacing = '-1px';
  const words = text.split(' '), lines = []; let cur = '';
  for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > w - 120 && cur) { lines.push(cur); cur = wd; } else cur = t; }
  lines.push(cur);
  lines.forEach((l, i) => ctx.fillText(l, 540 - w / 2 + 10, y + 290 + i * (o.size || 58) * 1.22));
  btn(490, y + h - 230, 760, 120, o.cta || 'WATCH AD', '#ffcf4a', '#e8961a', { size: 52 });
  ctx.font = '600 34px Inter'; ctx.fillStyle = '#b0a4bc'; ctx.textAlign = 'center'; ctx.letterSpacing = '0px'; ctx.fillText('no thanks', 490, y + h - 50);
  ctx.restore();
}

/* ---------- the end card ---------- */
/* the dawn valley behind (the one piece of drawn art), the icon, the name, the promise, and where to find it */
async function endNative(f, f0, o = {}) {
  backdrop(f, { dim: .4, z: 1.1 });
  ctx.save(); ctx.translate(0, o.dy || 0); /* o.dy: the whole card lower, under a caption */
  if (o.head) cap(f, f0, null, o.head, 330, { style: 'meme', size: 84, maxW: 820 });
  const ik = eBack(prog(f, f0 + 3, f0 + 12), 1.8), is = 300, iy = 790;
  if (ik > 0 && ICON) {
    ctx.save(); ctx.translate(540, iy); ctx.scale(ik, ik); ctx.rotate((1 - ik) * .15);
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; ctx.fillStyle = '#000'; rrect(-is / 2, -is / 2, is, is, is * .225); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); rrect(-is / 2, -is / 2, is, is, is * .225); ctx.clip(); ctx.drawImage(ICON, -is / 2, -is / 2, is, is); ctx.restore();
    ctx.restore();
  }
  const tf = f0 + B(1);
  if (f >= tf) {
    const k = eOut(prog(f, tf, tf + 6));
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 30); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 20;
    ctx.font = `900 86px ${CAPFONT}`; ctx.letterSpacing = CAPFONT === 'Inter' ? '-2px' : '0px'; ctx.fillText(END_TXT.name, 540, 1065, 900);
    ctx.font = `700 54px ${CAPFONT}`; ctx.letterSpacing = '0px'; ctx.fillStyle = '#ffd9a0'; ctx.fillText(END_TXT.sub, 540, 1135, 900);
    ctx.restore();
  }
  cap(f, f0 + B(2), null, END_TXT.promise, 1190, { style: 'dark', size: [...END_TXT.promise].length > 26 ? 46 : 54, maxW: 900 });
  /* the search pill, pulsing on the beat */
  const pf = f0 + B(3);
  if (f >= pf) {
    const k = eBack(prog(f, pf, pf + 6), 2) * (1 + beatPulse(f, pf) * .03), y = 1310, h = 110, w = 820;
    ctx.save(); ctx.translate(540, y + h / 2); ctx.scale(k, k); ctx.translate(-540, -(y + h / 2));
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; rrect(540 - w / 2, y, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
    /* a magnifier */
    ctx.strokeStyle = '#111'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540 - w / 2 + 70, y + 50, 20, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(540 - w / 2 + 85, y + 65); ctx.lineTo(540 - w / 2 + 100, y + 80); ctx.stroke();
    const full = [...END_TXT.search], n = Math.min(full.length, Math.max(0, Math.floor((f - pf - 2) * 1.2 * (full.length < 9 ? .6 : 1))));
    ctx.font = `700 52px ${CAPFONT}`; ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.fillText(full.slice(0, n).join(''), 540 - w / 2 + 130, y + 72);
    if (n < full.length || Math.floor(f / 8) % 2) { const cw = ctx.measureText(full.slice(0, n).join('')).width; ctx.fillStyle = '#ff6a3d'; ctx.fillRect(540 - w / 2 + 134 + cw, y + 28, 5, 56); }
    ctx.restore();
  }
  cap(f, f0 + B(4), null, END_TXT.store, 1450, { style: 'meme', size: 56 });
  ctx.restore();
}

/* ======================= 1. POV: you just wanted to play one level ======================= */
REELS[1] = {
  frames: B(34),
  async draw(f) {
    const hit = [B(1), B(5), B(7), B(13), B(27)], [sx, sy] = shakeAt(f, hit, 14);
    ctx.save(); ctx.translate(sx, sy);
    const X = [[112, 380], [880, 380], [130, 700], [860, 1180]]; /* where the close button runs to */
    if (f < B(6.5)) {
      /* the made-up game, handheld and a little zoomed like a screen recording on someone's phone */
      const z = zk(f, [[0, 1.0], [B(2), 1.5, X[0][0] / W, X[0][1] / H], [B(3), 1.5, X[1][0] / W, X[1][1] / H], [B(4), 1.4, X[2][0] / W, X[2][1] / H], [B(5), 1.0, .5, .5]]);
      const draw = () => {
        const [hx, hy, hr] = hand(f, 1.2); ctx.save(); ctx.translate(hx, hy); ctx.translate(z.fx * W, z.fy * H); ctx.rotate(hr); ctx.scale(z.z, z.z); ctx.translate(-z.fx * W, -z.fy * H);
        if (f < B(1)) fakeGame(f);
        else if (f < B(5)) {
          const xi = f < B(2.5) + 2 ? 0 : f < B(3.5) + 2 ? 1 : f < B(4.5) + 2 ? 2 : 3;
          fakeAd(f, B(1), { x: X[xi], left: f < B(4) ? undefined : 29 });
        } else { fakeGame(f, { lives: '0' }); noLives(f, B(5)); }
        ctx.restore();
      };
      if (f >= B(6)) thrown(f, B(6), draw); else draw();
      touch(f, 6, 540, 1470);                      /* PLAY */
      touch(f, B(2.5), X[0][0], X[0][1]);          /* the X... */
      touch(f, B(3.5), X[1][0], X[1][1]);          /* ...it moved */
      touch(f, B(4.5), X[2][0], X[2][1]);
      if (f < B(3)) cap(f, 0, B(3), 'pov: you just wanted to play ONE level', 470, { style: 'pill', size: 64, pop: false });
      else if (f < B(5)) cap(f, B(3), B(5), 'the X moves.', 1000, { style: 'pill', size: 90, rot: -.03 });
      else cap(f, B(5), B(6.5), 'then: "come back in 4 hours"', 300, { style: 'pill', size: 58 });
    } else if (f < B(7)) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      cap(f, B(6.5), B(7), 'nah.', 820, { style: 'meme', size: 220 });
    } else if (f < B(11)) {
      /* hard cut: Balloon Baron, climbing through the wind layers at dawn */
      await shot('climb', f, B(7), { speed: 1, start: 0, zoom: [[B(7), 1.04, .5, .5], [B(9), 1.3, .42, .45]] });
      blink(f, B(7));
      cap(f, B(7), B(9), 'meanwhile, this game:', 470, { style: 'pill', size: 64 });
      cap(f, B(9), B(11), 'no ads. you just fly.', 470, { style: 'pill', size: 64 });
    } else if (f < B(15)) {
      /* the landing: touchdown on B13 */
      await shot('land', f, B(11), { start: LAND_AT - B(2), zoom: [[B(11), 1.1, .35, .75], [B(13), 1.45, .3, .8], [B(14), 1.15, .35, .7]] });
      cap(f, B(11), B(13), 'catch the right wind...', 470, { style: 'dark', size: 62 });
      cap(f, B(13), B(15), 'land it. no "watch to continue."', 470, { style: 'pill', size: 62 });
    } else if (f < B(19)) {
      await shot('collect', f, B(15), { start: 0, speed: 1, zoom: [[B(15), 1.05, .5, .5], [B(17), 1.14, .4, .6]] });
      blink(f, B(15));
      cap(f, B(15), B(17), 'no energy bar. fly again.', 470, { style: 'pill', size: 62 });
      cap(f, B(17), B(19), 'and again. and again.', 470, { style: 'pill', size: 62 });
    } else if (f < B(23)) {
      await shot('empire', f, B(19), { speed: 1, zoom: [[B(19), 1.15, .5, .55], [B(21), 1.02, .5, .5]] });
      blink(f, B(19));
      cap(f, B(19), B(23), 'build a whole balloon company', 470, { style: 'pill', size: 62 });
    } else if (f < B(27)) {
      await shot('world', f, B(23), { speed: 1, zoom: [[B(23), 1.75, .5, .1], [B(25), 2.1, .55, .1]] });
      blink(f, B(23));
      cap(f, B(23), B(25), 'take it worldwide', 1150, { style: 'pill', size: 62 });
      cap(f, B(25), B(27), 'zero ads. not one.', 1150, { style: 'pill', size: 70, hl: 'zero' });
    } else {
      await endNative(f, B(27), { head: 'just. let. me. play.' });
    }
    ctx.restore();
  },
};

/* ======================= 2. Things this game doesn't have ======================= */
const NOPE = ['ads', 'energy bars', '"come back in 4 hours"', '"watch a video to continue"', 'pop-ups every 30 seconds'];
const NOPE_AT = [0, B(1.5), B(3), B(4.5), B(6)];
function checklist(f) {
  const x = 100, y0 = 640, w = 830;
  const nv = NOPE_AT.filter(a => f >= a).length, ch = lerp(120 * Math.max(0, nv - 1), 120 * nv, eOut(prog(f, NOPE_AT[nv - 1], NOPE_AT[nv - 1] + 4)));
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.62)'; rrect(x - 30, y0 - 30, w, ch + 50, 36); ctx.fill(); ctx.restore();
  NOPE.forEach((t, i) => {
    const a = NOPE_AT[i]; if (f < a) return;
    const y = y0 + i * 120, k = eBack(prog(f, a, a + 4), 2), s = B(.75) + a;
    ctx.save(); ctx.globalAlpha = clamp((f - a) / 2, 0, 1); ctx.translate(x, y + 40); ctx.scale(k, k); ctx.translate(-x, -(y + 40));
    /* the box: empty, then a red cross */
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; rrect(x, y + 6, 64, 64, 12); ctx.stroke();
    ctx.font = '800 58px Inter'; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.fillStyle = f >= s ? 'rgba(255,255,255,.6)' : '#fff';
    const tw = Math.min(ctx.measureText(t).width, 680); ctx.fillText(t, x + 96, y + 60, 680);
    if (f >= s) {
      const q = eOut(prog(f, s, s + 4));
      ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 12, y + 18); ctx.lineTo(x + 12 + 40 * q, y + 18 + 40 * q); ctx.moveTo(x + 52, y + 18); ctx.lineTo(x + 52 - 40 * q, y + 18 + 40 * q); ctx.stroke();
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 90, y + 40); ctx.lineTo(x + 90 + (tw + 16) * q, y + 40 - 4 * q); ctx.stroke();
    }
    ctx.restore();
  });
}
const HAVE = [
  ['climb', 'a sunrise flight', { start: 10, zoom: [[0, 1.06, .5, .5], [B(1), 1.25, .5, .42]] }],
  ['land', 'a perfect landing', { landing: 1 }],
  ['collect', 'a fleet to send up', { start: 20, zoom: [[0, 1.05, .5, .6], [B(1), 1.14, .4, .6]] }],
  ['empire', 'a town that grows', { zoom: [[0, 1.2, .5, .55], [B(1), 1.05, .5, .5]] }],
  ['show', 'a night show', { start: 40, filter: 'brightness(1.25) saturate(1.2)', zoom: [[0, 1.1, .5, .5], [B(1), 1.22, .5, .5]] }],
  ['world', 'the whole world', { zoom: [[0, 1.75, .5, .1], [B(1), 2.1, .55, .1]], capY: 1150 }],
];
REELS[2] = {
  frames: B(32),
  async draw(f) {
    const [sx, sy] = shakeAt(f, [B(8), B(21)], 12);
    ctx.save(); ctx.translate(sx, sy);
    if (f < B(8)) {
      await shot('climb', f, 0, { start: 20, speed: .8, z: 1.1, fx: .45, fy: .5, filter: 'brightness(.85)' });
      cap(f, 0, null, 'things this game DOESN\'T have:', 330, { style: 'pill', size: 62, pop: false });
      checklist(f);
    } else if (f < B(9)) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      cap(f, B(8), null, 'what it DOES have:', 820, { style: 'meme', size: 104 });
    } else if (f < B(21)) {
      /* one thing every two beats, a punch-in on the second */
      const i = Math.floor((f - B(9)) / B(2)), f0 = B(9) + i * B(2), [id, txt, o] = HAVE[i];
      const zoom = o.zoom && o.zoom.map(([a, z, fx, fy]) => [f0 + a, z, fx, fy]);
      if (o.landing) await shot('land', f, f0, { start: LAND_AT - B(1), zoom: [[f0, 1.1, .35, .75], [f0 + B(1), 1.45, .3, .8]] });
      else await shot(id, f, f0, Object.assign({}, o, { zoom, seed: i }));
      blink(f, f0);
      cap(f, f0, null, txt, o.capY || 470, { style: 'pill', size: 66 });
    } else if (f < B(25)) {
      await shot('lux', f, B(21), { zoom: [[B(21), 1.08, .5, .55], [B(23), 1.22, .5, .6]] });
      blink(f, B(21));
      cap(f, B(21), null, 'and still zero ads.', 470, { style: 'pill', size: 70, hl: 'zero ads.' });
      cap(f, B(23), null, 'play as long as you want', 600, { style: 'dark', size: 58 });
    } else {
      await endNative(f, B(25), { head: 'that\'s it. that\'s the game.' });
    }
    ctx.restore();
  },
};

/* ======================= 3. Victor wants you to watch an ad ======================= */
REELS[3] = {
  frames: B(33),
  async draw(f) {
    const [sx, sy] = shakeAt(f, [0, B(11), B(26)], 14);
    ctx.save(); ctx.translate(sx, sy);
    const t = f / FPS;
    if (f < B(11)) {
      /* we keep flying under his pop-ups */
      await shot('flight', f, 0, { start: 0, speed: 1, zoom: [[0, 1.08, .5, .5], [B(2), 1.0, .5, .5], [B(6), 1.12, .5, .45]] });
      const offers = [
        [0, B(2), 'Watch ONE ad and I\'ll give you a free balloon.', 'WATCH AD (30 s)'],
        [B(3), B(5), 'Fine. 15 seconds. Final offer.', 'WATCH AD (15 s)'],
        [B(5.5), B(7.5), '5 seconds?? Just LOOK at it.', 'WATCH AD (5 s)'],
        [B(8), B(10), 'One banner. Tiny. I beg you.', 'PLEASE'],
      ];
      offers.forEach(([a, out, txt, cta], i) => { if (f >= a && f < out + 8) smuggPopup(f, a, txt, { out, cta, outDir: i % 2 ? 1 : -1, y: 600, size: 60, e: { sweat: i / 3 } }); });
      /* the finger flicks each one away */
      offers.forEach(([, out], i) => touch(f, out - 2, i % 2 ? 300 : 760, 1000, 8));
      cap(f, 0, B(2), 'the villain in this game:', 380, { style: 'pill', size: 62, pop: false });
      cap(f, B(2), B(3), 'me:', 470, { style: 'meme', size: 110 });
      cap(f, B(10), B(11), 'victor... this game has no ads.', 470, { style: 'pill', size: 60 });
    } else if (f < B(14)) {
      /* his face drops */
      await shot('flight', f, 0, { start: 0, z: 1.3, filter: 'blur(10px) brightness(.6)' });
      const k = prog(f, B(11), B(11) + 4);
      rivalBadge(540, 880, 320 + k * 20, { shock: eOut(k), sweat: prog(f, B(12), B(13)), t, look: 0 });
      cap(f, B(11) + 4, null, '...none?', 1270, { style: 'meme', size: 110 });
      cap(f, B(12.5), null, 'not even ONE?', 1420, { style: 'meme', size: 76 });
    } else if (f < B(26)) {
      /* the game, carrying on without him */
      const segs = [[B(14), 'land'], [B(17), 'collect'], [B(20), 'empire'], [B(23), 'show']];
      const [f0, id] = segs.filter(s => f >= s[0]).pop();
      if (id === 'land') await shot('land', f, f0, { start: LAND_AT - B(2), zoom: [[f0, 1.1, .35, .75], [f0 + B(2), 1.45, .3, .8]] });
      else await shot(id, f, f0, { start: id === 'show' ? 40 : 0, filter: id === 'show' ? 'brightness(1.25) saturate(1.2)' : undefined, zoom: id === 'collect' ? [[f0, 1.05, .5, .5], [f0 + B(1.5), 1.14, .4, .6]] : [[f0, 1.06, .5, .55], [f0 + B(1.5), 1.2, .5, .5]] });
      blink(f, f0);
      cap(f, B(14), B(17), 'no ads.', 470, { style: 'pill', size: 76 });
      cap(f, B(17), B(20), 'no energy timers.', 470, { style: 'pill', size: 76 });
      cap(f, B(20), B(26), 'not even for him.', 470, { style: 'pill', size: 76 });
      /* he sulks in the corner of the last shots */
      if (f >= B(23)) bubble(f, B(23) + 2, 'Fine. I\'ll watch one myself.', 70, 1050, 850, { size: 64, cps: 2.4, e: { sweat: 1, t } });
    } else {
      await endNative(f, B(26), { head: 'no ads. not even for him.' });
    }
    ctx.restore();
  },
};

/* the frame of the 'land' clip where the basket touches down (capture.js, 2 game frames per clip frame) */
const LAND_AT = 99;

/* ======================= sound (sfx.js) ======================= */
/* the end card: icon pop, name, promise, the search pill typing */
const endNoAds = f0 => [[f0, 'boom', { g: 1 }], [f0 + 3, 'pop'], [f0 + B(1), 'uicoin'], [f0 + B(2), 'notif', { g: .8 }],
  [f0 + B(3), 'uiclick'], ...Array.from({ length: 11 }, (_, i) => [f0 + B(3) + 3 + Math.round(i / 1.2), 'tap', { g: .5 }]), [f0 + B(4), 'fanfare']];
REELS[1].sfx = [
  [6, 'tap'], [6, 'uiclick'],                                                                     /* PLAY */
  [B(1), 'boom', { g: .9 }], [B(1), 'jingle', { len: B(4) }],                                      /* the ad slams in, its jingle */
  [B(2.5), 'tap'], [B(2.5) + 2, 'pop'], [B(3), 'boom', { g: .7 }],                                 /* the X runs; THE X MOVES. */
  [B(3.5), 'tap'], [B(3.5) + 2, 'pop'], [B(4.5), 'tap'], [B(4.5) + 2, 'pop'],
  [B(5), 'buzz'], [B(5), 'kick'],                                                                  /* out of lives */
  [B(6), 'whoosh', { short: 1 }], [B(6.5), 'glitch', { len: 6 }], [B(6.5), 'scratch', { g: .8 }],  /* thrown; nah. */
  [B(7), 'boom', { g: 1.2 }], [B(7), 'fwoosh'], [B(9), 'fwoosh', { g: .7 }], [B(9), 'clap', { g: .7 }], /* meanwhile, this game */
  [B(11), 'whoosh', { g: .6 }], [B(13), 'kick'], [B(13), 'fanfare'], [B(13) + 6, 'uicoin'],       /* touchdown, perfect landing */
  [B(15), 'snare'], [B(15), 'uiclick'], [B(17), 'snare'], ...[0, 1, 2, 3].map(i => [B(17) + i * 4, 'fwoosh', { g: .35 }]), /* fly again */
  [B(19), 'whoosh'], [B(19), 'kick'], ...counterTicks(B(19) + 4, B(21), 3).map(([f, , o]) => [f, 'uitick', o]), [B(21), 'uicoin'], /* the company */
  [B(23), 'whoosh'], [B(23), 'snare'], [B(25), 'boom', { g: 1.1 }], [B(25), 'clap'],               /* worldwide; zero ads */
  ...endNoAds(B(27)),
];
REELS[2].sfx = [
  ...NOPE_AT.flatMap(a => [[a, 'pop', { g: .8 }], [a + B(.75), 'snare', { g: .7 }], [a + B(.75), 'buzz', { g: .35 }]]), /* each item, crossed out */
  [B(8), 'scratch'], [B(8), 'boom', { g: 1.1 }],                                                   /* what it DOES have */
  ...HAVE.flatMap((h, i) => [[B(9 + i * 2), 'whoosh', { short: 1, g: .7 }], [B(9 + i * 2), 'kick', { g: .8 }], [B(10 + i * 2), 'clap', { g: .55 }]]),
  [B(9), 'fwoosh', { g: .7 }], [B(11) + B(1), 'fanfare', { g: .8 }], [B(13), 'uiclick'],          /* flight; landing; fleet */
  [B(21), 'boom', { g: 1.2 }], [B(21), 'uicoin'], [B(23), 'clap'],                                /* still zero ads */
  ...endNoAds(B(25)),
];
REELS[3].sfx = [
  [0, 'notif'], [0, 'boom', { g: .8 }], [B(1), 'laugh', { n: 2, gap: 6, g: .5 }],                 /* the first offer */
  [B(2) - 2, 'tap'], [B(2), 'whoosh', { short: 1 }], [B(2), 'clap', { g: .7 }],                   /* me: (flick) */
  [B(3), 'notif'], [B(5) - 2, 'tap'], [B(5), 'whoosh', { short: 1 }],
  [B(5.5), 'notif'], [B(7.5) - 2, 'tap'], [B(7.5), 'whoosh', { short: 1 }],
  [B(8), 'notif'], [B(10) - 2, 'tap'], [B(10), 'whoosh', { short: 1 }],
  [B(4), 'fwoosh', { g: .5 }], [B(8), 'fwoosh', { g: .5 }],
  [B(11), 'scratch'], [B(11) + 4, 'boom'], [B(12.5), 'bwomp'],                                    /* ...none? */
  [B(14), 'whoosh'], [B(14), 'kick'], [B(16), 'fanfare'], [B(17), 'snare'], [B(17), 'uiclick'],
  [B(20), 'snare'], ...counterTicks(B(20) + 4, B(22), 3).map(([f, , o]) => [f, 'uitick', o]), [B(22), 'uicoin'],
  [B(23), 'whoosh'], [B(23) + 2, 'pop'], [B(24), 'laugh', { n: 1, g: .4, pitch: .8 }],
  ...endNoAds(B(26)),
];
REELS[1].grain = REELS[2].grain = REELS[3].grain = .025;
