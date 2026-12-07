/* ui.js: titles, subtitles and the end tag (BIBLE.md, "Episode furniture"), screen space, inside the Instagram safe zone
   (nothing to read above y 250, below y 1520 or right of x 930). f = frame. */
function rrect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const prog = (f, a, b) => clamp((f - a) / (b - a));

/* the series' title chip: FROM ONE BASKET · PART n */
function titleChip(f, a, b, n, y = 262) {
  if (f < a || f >= b) return;
  screenSpace();
  const k = backOut(prog(f, a, a + 7), 2), out = 1 - prog(f, b - 6, b);
  g.save(); g.globalAlpha = out; g.font = '800 40px BC'; g.letterSpacing = '5px';
  const t1 = 'FROM ONE BASKET', w1 = g.measureText(t1).width; g.font = '800 36px BC'; g.letterSpacing = '3px'; const t2 = `PART ${n}`, w2 = g.measureText(t2).width;
  const w = 74 + w1 + 30 + w2 + 44, x = 490 - w / 2, h = 66;
  g.translate(490, y + h / 2); g.scale(k, k); g.translate(-490, -(y + h / 2));
  g.fillStyle = 'rgba(14,8,26,.78)'; rrect(x, y, w, h, h / 2); g.fill();
  g.strokeStyle = 'rgba(255,214,150,.55)'; g.lineWidth = 2; rrect(x, y, w, h, h / 2); g.stroke();
  g.save(); g.translate(x + 40, y + 36);
  g.fillStyle = '#b88048'; g.beginPath(); g.moveTo(-15, -6); g.lineTo(15, -6); g.lineTo(12, 14); g.lineTo(-12, 14); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 2; for (const yy of [0, 6]) { g.beginPath(); g.moveTo(-14, yy); g.lineTo(14, yy); g.stroke(); }
  g.fillStyle = '#d8a868'; g.fillRect(-9, 1, 8, 7); g.fillStyle = '#6a3a1e'; g.fillRect(-16, -10, 32, 5);
  g.restore();
  g.textAlign = 'left'; g.font = '800 40px BC'; g.letterSpacing = '5px'; g.fillStyle = '#fff1d6'; g.fillText(t1, x + 70, y + 47);
  g.fillStyle = '#ff5a46'; rrect(x + 70 + w1 + 18, y + 11, w2 + 30, h - 22, (h - 22) / 2); g.fill();
  g.font = '800 36px BC'; g.letterSpacing = '3px'; g.fillStyle = '#fff'; g.fillText(t2, x + 70 + w1 + 33, y + 46);
  g.restore();
}
/* subtitles: the speaker's name in their colour over the exact words, on a dark box (centre x 490, box bottom y 1490).
   A line shows from 3 frames before its voice until 10 frames after; top = the hook (box top at y 380), big = a closing
   line. Pops in with a small overshoot. */
function subtitles(f) {
  screenSpace();
  for (const l of EP.lines) {
    const v = VOICE[l.id]; if (!v) continue;
    const a = l.at - 3, b = l.at + v.frames + 10;
    if (f < a || f >= b) continue;
    const c = CAST[l.who], size = l.big ? 76 : l.top ? 66 : 54, maxW = 760, cx = 490;
    g.save(); g.font = `800 ${size}px Inter`; g.letterSpacing = `${-size * .015}px`;
    const lines = []; let cur = '';
    for (const wd of l.text.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }
    lines.push(cur);
    const lh = size * 1.22, padX = size * .42, padY = size * .3, bw = Math.max(...lines.map(s => g.measureText(s).width)) + padX * 2, bh = lines.length * lh + padY * 2;
    const by = l.top ? 380 : 1490 - bh;
    const k = backOut(prog(f, a, a + 5), 2.2), out = 1 - prog(f, b - 4, b);
    g.globalAlpha = clamp((f - a + 2) / 3) * out;
    g.translate(cx, by + bh / 2); g.scale(lerp(.86, 1, k), lerp(.86, 1, k)); g.translate(-cx, -(by + bh / 2));
    g.fillStyle = 'rgba(8,4,16,.74)'; rrect(cx - bw / 2, by, bw, bh, 26); g.fill();
    g.fillStyle = c.col; rrect(cx - bw / 2, by + 18, 8, bh - 36, 4); g.fill();
    g.font = '900 30px Inter'; g.letterSpacing = '3px'; const nw = g.measureText(c.name).width + 36;
    g.fillStyle = 'rgba(8,4,16,.86)'; rrect(cx - bw / 2, by - 50, nw, 46, 14); g.fill();
    g.fillStyle = c.col; g.textAlign = 'left'; g.fillText(c.name, cx - bw / 2 + 18, by - 16);
    g.font = `800 ${size}px Inter`; g.letterSpacing = `${-size * .015}px`; g.fillStyle = '#fff'; g.textAlign = 'center';
    lines.forEach((s, i) => g.fillText(s, cx, by + padY + i * lh + size * .92));
    g.restore();
  }
}
/* a small dark label (EARLIER THAT MORNING, NEXT DAWN) */
function chip(f, a, b, text, y, o = {}) {
  if (f < a || f >= b) return;
  screenSpace();
  const k = backOut(prog(f, a, a + 6), 2), out = 1 - prog(f, b - 5, b);
  g.save(); g.globalAlpha = out; g.font = '800 44px BC'; g.letterSpacing = '6px';
  const w = g.measureText(text).width + 64, h = 70, cx = o.x || 490;
  g.translate(cx, y + h / 2); g.scale(k, k); g.translate(-cx, -(y + h / 2));
  g.fillStyle = o.bg || 'rgba(14,8,26,.8)'; rrect(cx - w / 2, y, w, h, 18); g.fill();
  g.strokeStyle = o.ring || 'rgba(255,214,150,.6)'; g.lineWidth = 2.5; rrect(cx - w / 2, y, w, h, 18); g.stroke();
  g.fillStyle = o.color || '#ffe6b8'; g.textAlign = 'center'; g.fillText(text, cx + 3, y + 49);
  g.restore();
}
/* the end tag of parts 1-5 over a blurred backdrop (drawn by the caller): FROM ONE BASKET, PART n+1 TOMORROW,
   Follow for Part n+1, and small: Balloon Baron · No ads · on the App Store */
function endTag(f, f0, n) {
  screenSpace();
  const cx = 490;
  const k1 = backOut(prog(f, f0 + 2, f0 + 11), 1.6);
  if (k1 > 0) {
    g.save(); g.translate(cx, 560); g.scale(k1, k1); g.textAlign = 'center'; g.lineJoin = 'round';
    g.font = '800 64px BC'; g.letterSpacing = '14px'; g.fillStyle = '#ffd9a0'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.fillText('FROM ONE', 6, -70); g.shadowColor = 'transparent';
    g.font = '800 170px BC'; g.letterSpacing = '6px';
    g.strokeStyle = 'rgba(30,10,20,.65)'; g.lineWidth = 14; g.strokeText('BASKET', 3, 80);
    g.fillStyle = lin(0, -40, 0, 80, [[0, '#fff6d8'], [.55, '#ffc95a'], [1, '#e0862a']]); g.fillText('BASKET', 3, 80);
    g.restore();
  }
  const pf = f0 + 12;
  if (f >= pf) {
    const k = backOut(prog(f, pf, pf + 8), 2) * (1 + .02 * Math.max(0, Math.sin((f - pf) / 30 * TAU * .8)));
    g.save(); g.translate(cx, 760); g.scale(k, k);
    g.font = '900 56px Inter'; g.letterSpacing = '1px'; const txt = `PART ${n + 1} TOMORROW`, w = g.measureText(txt).width + 80;
    g.shadowColor = 'rgba(255,60,40,.5)'; g.shadowBlur = 40; g.fillStyle = '#ff4a36'; rrect(-w / 2, -48, w, 96, 48); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(txt, 0, 20);
    g.restore();
  }
  const ff = f0 + 24;
  if (f >= ff) {
    const k = easeOut(prog(f, ff, ff + 9));
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 20); g.textAlign = 'center'; g.font = '800 54px Inter'; g.letterSpacing = '0px';
    g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.fillText(`Follow for Part ${n + 1}`, cx, 880); g.restore();
  }
  const ik = backOut(prog(f, f0 + 34, f0 + 44), 1.8), is = 150, iy = 1130;
  if (ik > 0 && ICON) {
    g.save(); g.translate(cx, iy); g.scale(ik, ik);
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#000'; rrect(-is / 2, -is / 2, is, is, is * .225); g.fill(); g.shadowColor = 'transparent';
    g.save(); rrect(-is / 2, -is / 2, is, is, is * .225); g.clip(); g.drawImage(ICON, -is / 2, -is / 2, is, is); g.restore();
    g.restore();
  }
  const tf = f0 + 42;
  if (f >= tf) {
    const k = easeOut(prog(f, tf, tf + 9));
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 16); g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14;
    g.font = '900 52px Inter'; g.letterSpacing = '-1px'; g.fillStyle = '#fff'; g.fillText('Balloon Baron', cx, 1270);
    g.font = '700 36px Inter'; g.letterSpacing = '0px'; g.fillStyle = '#ffd9a0'; g.fillText('No ads · on the App Store', cx, 1322);
    g.restore();
  }
}
