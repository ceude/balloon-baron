/* The story-arc reel (REELS[4]): Victor Smugg says you'll never be a baron; the company rises stage by stage in real
   gameplay (one balloon, a fleet, the Baron of Cappadocia ceremony, the holding, the new regions) while the game's own
   passenger reviews stack up faster and faster and his face drops; WORLD BARON; "can you do it?"; the end card.
   Loaded by story.html after noads.js (it uses its shot/cap/endNative helpers); render.js PAGE=story.html … 4,
   sfx.js REELS_JS=noads.js,story.js … 4.
   The review cards copy the prototype's review card (.chirp: white, 16 px corners, a coloured initial, name, country and
   day, gold stars, two lines of text) at the scale of the footage, with lines from the app's own review catalog
   (tools/strings/s4_reviews.py and the regions' versions) and its reviewer names. */

/* ---------- the game's review card ---------- */
const avatarCol = n => { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h},55%,52%)`; };
const STORY_REVIEWS = [
  ['Emily', 'United Kingdom', 3, 'The captain literally reads the wind. I\'d fly again in a heartbeat.'],
  ['Kenji', 'Japan', 12, 'The pilot set us down in the middle of the field like a feather. Not even our tea spilled!'],
  ['Lucía', 'Spain', 41, 'Worth getting up at 4 a.m. The sky was full of hundreds of balloons.'],
  ['Mehmet', 'İstanbul', 88, 'You can\'t come to Cappadocia and skip the balloon. This team is very professional.'],
  ['Ji-woo', 'South Korea', 131, 'Sunrise, fairy chimneys and a flawless landing. The morning of my life.'],
  ['Chloé', 'France', 133, 'The photos came out incredible; the pilot knew all the best angles.'],
  ['Tom', 'USA', 168, 'Sunrise over the Sandia Mountains and a flawless landing. The morning of my life.'],
  ['Priya', 'India', 190, 'We skimmed the Rio Grande; it felt like we could touch the water!'],
  ['Ahmed', 'Egypt', 236, 'Sunrise over the Valley of the Kings and a flawless landing. The morning of my life.'],
  ['Marco', 'Italy', 251, 'The pilot stopped right at 300 meters and my partner got down on one knee. The morning of my life!'],
  ['Olga', 'Poland', 302, 'Sunrise over the suspension bridge and a perfect landing. The morning of my life.'],
  ['Lukas', 'Germany', 318, 'A landing like that in this wind… Masterful.'],
  ['Wei', 'China', 377, 'Sunrise over the savanna, giraffes below us and a perfect landing. The morning of my life.'],
  ['Ana', 'Brazil', 391, 'We glided through Pigeon Valley; it felt like we could touch the rocks!'],
  ['Noah', 'Netherlands', 402, 'The captain literally reads the wind. I\'d fly again in a heartbeat.'],
  ['Ayşe', 'Ankara', 410, 'Worth getting up at 4 a.m. The sky was full of hundreds of balloons.'],
  ['Emily', 'United Kingdom', 417, 'The crew was so attentive, and the hot chocolate after landing was wonderful.'],
  ['Kenji', 'Japan', 421, 'Sunrise, fairy chimneys and a flawless landing. The morning of my life.'],
  ['Lucía', 'Spain', 423, 'A landing like that in this wind… Masterful.'],
  ['Tom', 'USA', 424, 'You can\'t come to Cappadocia and skip the balloon. This team is very professional.'],
];
/* when each card pops (beats): two beats apart at first, a sixteenth apart at the end */
const REV_AT = [5, 7, 9, 10.5, 12, 13.5, 15, 16, 17, 18, 19, 20, 21, 21.75, 22.5, 23.25, 24, 24.5, 25, 25.5, 26, 26.25, 26.5, 26.75].map(B);
const RS = 1.95; /* css px to reel px */
function revCard(r, x, y, w, a = 1, s = 1) {
  const [n, c, day, text] = r, pad = 11 * RS, av = 34 * RS;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x + w / 2, y); ctx.scale(s, s); ctx.translate(-(x + w / 2), -y);
  ctx.font = `400 ${14 * RS}px B`; ctx.letterSpacing = '0px';
  const words = text.split(' '), lines = []; let cur = '', tw = w - pad * 2 - av - 10 * RS;
  for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > tw && cur) { lines.push(cur); cur = wd; } else cur = t; }
  lines.push(cur);
  if (lines.length > 2) { lines.length = 2; while (ctx.measureText(lines[1] + '…').width > tw) lines[1] = lines[1].slice(0, -1); lines[1] = lines[1].trimEnd() + '…'; }
  const h = pad * 2 + 18 * RS + 16 * RS + lines.length * 14 * 1.35 * RS;
  ctx.shadowColor = 'rgba(20,10,40,.25)'; ctx.shadowBlur = 14 * RS; ctx.shadowOffsetY = 4 * RS;
  ctx.fillStyle = 'rgba(255,255,255,.96)'; rrect(x, y, w, h, 16 * RS); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = avatarCol(n); ctx.beginPath(); ctx.arc(x + pad + av / 2, y + pad + av / 2, av / 2, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 ${15 * RS}px BC`; ctx.textAlign = 'center'; ctx.fillText(n[0], x + pad + av / 2, y + pad + av / 2 + 5.5 * RS);
  const tx0 = x + pad + av + 10 * RS; ctx.textAlign = 'left';
  ctx.font = `700 ${14 * RS}px B`; ctx.fillStyle = '#2b2350'; ctx.fillText(n, tx0, y + pad + 14 * RS);
  const nw = ctx.measureText(n).width + 4 * RS;
  ctx.font = `500 ${12.5 * RS}px B`; ctx.fillStyle = '#6c6488'; ctx.fillText(`${c}, day ${day}`, tx0 + nw, y + pad + 14 * RS);
  ctx.font = `400 ${13 * RS}px B`; ctx.letterSpacing = `${RS}px`; ctx.fillStyle = '#f0a000'; ctx.fillText('★★★★★', tx0, y + pad + 32 * RS); ctx.letterSpacing = '0px';
  ctx.font = `400 ${14 * RS}px B`; ctx.fillStyle = '#2b2350';
  lines.forEach((l, i) => ctx.fillText(l, tx0, y + pad + 50 * RS + i * 14 * 1.35 * RS));
  ctx.restore();
  return h;
}
/* the stack: the newest card pops in at the bottom and pushes the others up; two stay, the third fades as it goes */
function reviewStack(f, until) {
  const shown = REV_AT.filter(a => f >= a).length; if (!shown || f >= until) return;
  const x = 75, w = 840, bottom = 1500, gap = 14, H0 = 186;
  for (let j = Math.max(0, shown - 3); j < shown; j++) {
    const age = shown - 1 - j, a0 = REV_AT[j], k = eBack(prog(f, a0, a0 + 5), 2.2);
    /* how far up the newer cards have pushed this one, eased as each arrives */
    let up = 0; for (let m = j + 1; m < shown; m++) up += eOut(prog(f, REV_AT[m], REV_AT[m] + 4)) * (H0 + gap);
    const y = bottom - H0 - up, alpha = age >= 2 ? 1 - eOut(prog(f, REV_AT[j + 2], REV_AT[j + 2] + 4)) : 1;
    if (alpha <= 0) continue;
    revCard(STORY_REVIEWS[j % STORY_REVIEWS.length], x, y + (1 - Math.min(1, k)) * 60, w, alpha * clamp((f - a0) / 2, 0, 1), lerp(.85, 1, k) * (1 - age * .02));
  }
}

/* ---------- the stage chip ---------- */
const STAGES = [[0, 'Day 2: one balloon'], [B(4), 'First fleet'], [B(9), 'Baron of Cappadocia'], [B(14), 'The holding opens'], [B(18), 'New regions'], [B(27), 'World Baron']];
function stageChip(f) {
  const i = STAGES.filter(s => f >= s[0]).length - 1; if (i < 0) return;
  const [a, txt] = STAGES[i], k = eBack(prog(f, a, a + 5), 2), x = 70, y = 272;
  ctx.save(); ctx.translate(x, y + 30); ctx.scale(k, k); ctx.translate(-x, -(y + 30));
  ctx.font = '800 40px Inter'; ctx.letterSpacing = '-0.5px'; const tw = ctx.measureText(txt).width;
  ctx.fillStyle = 'rgba(0,0,0,.7)'; rrect(x, y, tw + 150, 64, 32); ctx.fill();
  ctx.fillStyle = i === 5 ? '#ffc23d' : '#ff6a3d'; rrect(x + 8, y + 8, 106, 48, 24); ctx.fill();
  ctx.font = '900 30px Inter'; ctx.fillStyle = i === 5 ? '#2a1640' : '#fff'; ctx.textAlign = 'center'; ctx.fillText(`${i + 1}/6`, x + 61, y + 43);
  ctx.font = '800 40px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 130, y + 46);
  ctx.restore();
}
/* the game's crown (CROWN in the prototype) */
function crown(cx, cy, s) {
  ctx.save(); ctx.translate(cx - 32 * s, cy - 24 * s); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = '#ffc23d'; ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(6, 40); ctx.lineTo(2, 12); ctx.lineTo(18, 24); ctx.lineTo(32, 4); ctx.lineTo(46, 24); ctx.lineTo(62, 12); ctx.lineTo(58, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e0a400'; rrect(6, 38, 52, 7, 2); ctx.fill();
  ctx.fillStyle = '#ff5e3a'; ctx.beginPath(); ctx.arc(32, 22, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#14a39a'; for (const x of [14, 50]) { ctx.beginPath(); ctx.arc(x, 31, 3, 0, 7); ctx.fill(); }
  ctx.restore();
}
function worldBaron(f, a) {
  if (f < a) return;
  const k = eOut(prog(f, a, a + 6)), s = lerp(2.6, 1, k);
  ctx.save(); ctx.translate(540, 760); ctx.scale(s, s); ctx.rotate((1 - k) * -.06); ctx.globalAlpha = clamp((f - a) / 2, 0, 1);
  crown(0, -170, 3.2 + beatPulse(f, a) * .15);
  ctx.font = '900 150px Inter'; ctx.letterSpacing = '-4px'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const [t, y] of [['WORLD', 0], ['BARON', 140]]) {
    ctx.strokeStyle = '#000'; ctx.lineWidth = 26; ctx.strokeText(t, 0, y);
    const g = ctx.createLinearGradient(0, y - 120, 0, y); g.addColorStop(0, '#fff6d0'); g.addColorStop(.5, '#ffc23d'); g.addColorStop(1, '#e08a00');
    ctx.fillStyle = g; ctx.fillText(t, 0, y);
  }
  ctx.restore();
}

/* ======================= 4. "You'll never be a baron." ======================= */
REELS[4] = {
  frames: B(41),
  async draw(f) {
    const t = f / FPS, stageHits = [0, B(4), B(9), B(14), B(18), B(27), B(31)];
    const [sx, sy] = shakeAt(f, stageHits, 14);
    ctx.save(); ctx.translate(sx, sy);
    if (f < B(31)) {
      /* the footage of each stage */
      const cuts = [
        [0, 'early', { zoom: [[0, 1.12, .5, .6], [B(2), 1.25, .5, .62]] }],
        [B(4), 'town10', { zoom: [[B(4), 1.2, .5, .62], [B(5), 1.1, .5, .6]] }],
        [B(6.5), 'town40', { zoom: [[B(6.5), 1.2, .5, .62], [B(7.5), 1.08, .5, .6]] }],
        [B(9), 'ceremony', { zoom: [[B(9), 1.05, .5, .35], [B(9) + 1, 1.45, .5, .18], [B(11), 1.12, .3, .32]] }],
        [B(14), 'holding', { zoom: [[B(14), 1.1, .5, .35], [B(15), 1.4, .3, .05], [B(16.5), 1.1, .5, .4]] }],
        [B(18), 'world', { zoom: [[B(18), 1.75, .5, .1], [B(19), 2.1, .55, .1]] }],
        [B(20), 'abq', { z: 1.15, fy: .55 }],
        [B(21.5), 'lux', { z: 1.15, fy: .55 }],
        [B(23), 'bri', { z: 1.15, fy: .55 }],
        [B(24.5), 'mara', { zoom: [[B(24.5), 1.1, .5, .55], [B(26), 1.22, .5, .55]] }],
        [B(27), 'show', { start: 40, filter: 'brightness(1.25) saturate(1.2)', zoom: [[B(27), 1.3, .5, .5], [B(27) + 6, 1.1, .5, .5]] }],
      ];
      const [f0, id, o] = cuts.filter(c => f >= c[0]).pop(), i = cuts.findIndex(c => c[0] === f0);
      await shot(id, f, f0, Object.assign({ seed: i }, o));
      blink(f, f0, .7);
      if (f >= B(27)) { ctx.fillStyle = `rgba(10,4,24,${.35 * eOut(prog(f, B(27), B(27) + 6))})`; ctx.fillRect(0, 0, W, H); }
      /* the city names */
      const city = [[B(20), 'Albuquerque'], [B(21.5), 'Luxor'], [B(23), 'Bristol'], [B(24.5), 'Maasai Mara']].filter(c => f >= c[0] && f < B(27)).pop();
      if (city) cap(f, city[0], null, city[1], 560, { style: 'meme', size: 110 });
      reviewStack(f, B(27));
      stageChip(f);
      /* captions */
      cap(f, B(4), B(6.5), '10 balloons.', 470, { style: 'pill', size: 64 });
      cap(f, B(6.5), B(9), '40.', 470, { style: 'pill', size: 64 });
      cap(f, B(11), B(14), 'he stopped laughing.', 470, { style: 'pill', size: 64 });
      cap(f, B(15.5), B(18), 'then it went worldwide', 470, { style: 'pill', size: 64 });
      worldBaron(f, B(27));
      cap(f, B(28), B(31), 'day 424', 1080, { style: 'dark', size: 54 });
      /* Victor: big and laughing at first, then a badge in the corner whose face drops as the company grows */
      if (f < B(2.5)) {
        const k = eOut(prog(f, B(2), B(2.5))), r0 = 250 * lerp(1.6, 1, eOut(prog(f, 0, 6)));
        rivalBadge(lerp(540, 840, k), lerp(1120, 340, k), lerp(r0, 72, k), { laugh: 1, t });
      } else if (f < B(27)) {
        const d = prog(f, B(9), B(26));
        rivalBadge(840, 340, 72 + beatPulse(f, B(9)) * 4, { laugh: f < B(5) ? 1 : 0, look: .3 - d * .3, shock: d, sweat: prog(f, B(14), B(24)), t });
      }
      if (f < B(4)) bubble(f, 2, 'One basket? You\'ll never be a baron.', 70, 420, 860, { size: 60, cps: 3.4 });
    } else if (f < B(34)) {
      /* his face, fully dropped */
      await shot('show', f, B(27), { start: 40, z: 1.3, filter: 'blur(10px) brightness(.55)' });
      const k = prog(f, B(31), B(31) + 4);
      rivalBadge(540, 1000, 300 + k * 20, { shock: 1, sweat: 1, t, look: 0 });
      bubble(f, B(31) + 4, '...okay. You\'re the baron.', 70, 360, 860, { size: 60, cps: 2.6, e: { shock: 1, sweat: 1, t } });
    } else {
      await endNative(f, B(34), { head: 'can you do it?' });
    }
    ctx.restore();
  },
};
REELS[4].grain = .025;

/* ======================= sound (sfx.js) ======================= */
REELS[4].sfx = [
  [0, 'boom', { g: 1.1 }], [0, 'laugh', { n: 4, gap: 6, g: .8 }], [2, 'pop'],                    /* "One basket? You'll never be a baron." */
  [B(2), 'whoosh', { short: 1, g: .6 }],                                                          /* he shrinks to the corner */
  [B(4), 'boom'], [B(4), 'build', { g: .8 }], [B(6.5), 'build', { g: .9 }], [B(6.5), 'kick'],     /* first fleet: 10, 40 */
  [B(9), 'riser', { len: B(1) }], [B(9), 'boom', { g: 1.15 }], [B(9) + 2, 'fanfare'], [B(9) + 4, 'shimmer', { g: .5 }], /* the ceremony */
  [B(11), 'bwomp', { g: .5 }],                                                                    /* he stopped laughing */
  [B(14), 'boom'], [B(14), 'whoosh'], [B(15), 'uicoin'], ...counterTicks(B(15), B(16), 3).map(([f, , o]) => [f, 'uitick', o]), /* the holding */
  [B(18), 'boom', { g: 1.05 }], [B(18), 'whoosh'], [B(19), 'riser', { len: B(8), g: .5 }],        /* new regions, tension to the payoff */
  ...[20, 21.5, 23, 24.5].map(b => [B(b), 'snare']), ...[20, 21.5, 23, 24.5].map(b => [B(b), 'whoosh', { short: 1, g: .6 }]),
  ...Array.from({ length: 16 }, (_, i) => [B(19 + i * .5), 'kick', { g: .35 + i * .03 }]),        /* the heartbeat speeds into the hit */
  ...REV_AT.map((a, i) => [a, i % 2 ? 'pop' : 'ding', { g: i % 2 ? .7 : .45 }]),                 /* every review card */
  [B(27), 'boom', { g: 1.4 }], [B(27), 'kaching'], [B(27), 'shimmer'], [B(27) + 3, 'fanfare'], [B(27) + 6, 'clap'], /* WORLD BARON */
  [B(31), 'scratch'], [B(31) + 5, 'bwomp'],                                                       /* ...okay. You're the baron. */
  ...endNoAds(B(34)),
];
