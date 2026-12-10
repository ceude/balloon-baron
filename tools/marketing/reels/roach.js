/* The cockroach TikTok (REELS[10]): a ranting cockroach boss (an AI clip) is the main picture; real gameplay cuts in on
   his words with him in a picture-in-picture; "BANKRUPT!" goes black and white in 3.5x slow motion over the game's
   bankruptcy report; "Son of a—" gets a censor bar; it ends on the game's fresh morning and a big end card. Cold open: his "What the hell kind of game IS this?!" first, then a rewind into the story.
   The edit list and his words are in roach-edl.js; roach_audio.py builds his voice track from the same list.
     PAGE=roach.html node render.js <raw> <out> 10    (roach.html#nocaps: no captions)
     REELS_JS=noads.js,roach-edl.js,roach.js node sfx.js …;  python3 roach_audio.py … (voice + effects, -14 LUFS) */
const RSEG = ROACH_EDL.segments, RT = s => Math.round(s * FPS);
const segAt = t => RSEG.filter(s => t >= s.out).pop();
/* the source time shown at reel time t (null outside his footage) */
function srcAt(t) {
  const s = segAt(t), d = t - s.out;
  if (s.id === 'morning') return null;
  if (s.id === 'rewind') return lerp(s.src[0], s.src[1], eIn(d / s.dur));
  return s.src[0] + d * s.rate;
}
/* reel time of a source time inside a given segment */
const outOf = (id, src) => { const s = RSEG.find(x => x.id === id); return s.out + (src - s.src[0]) / s.rate; };
const SW = (w, after = 0) => ROACH_WORDS.find(x => x[0].toLowerCase().replace(/[^a-z']/g, '') === w && x[1] >= after - .01)[1];
const SHOWCAPS = typeof CAPS === 'undefined' ? true : CAPS;

/* his footage, full frame (1080x1920 upscaled frames), with punch-ins and an optional filter */
async function roachShot(t, o = {}) {
  const st = srcAt(t); if (st == null) return;
  const img = await clip('roach', st);
  const [hx, hy, hr] = hand(t * FPS, o.hand ?? .6), z = o.z || 1.04;
  ctx.save(); if (o.filter) ctx.filter = o.filter;
  ctx.translate(W / 2 + hx, H / 2 + hy); ctx.rotate(hr); ctx.translate(-W / 2, -H / 2);
  cover(img, z, o.fx ?? .5, o.fy ?? .45);
  ctx.restore(); ctx.filter = 'none';
}
/* him in a rounded window, top-right (inside the right safe edge) */
async function roachPip(t, a) {
  const st = srcAt(t); if (st == null) return;
  const img = await clip('roach', st), k = eBack(prog(t, a, a + .2), 1.8), x = 650, y = 300, w = 260, h = 360;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; rrect(x - 6, y - 6, w + 12, h + 12, 34); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(x, y, w, h, 28); ctx.clip();
  const s = Math.max(w / img.width, h / img.height) * 1.5, iw = img.width * s, ih = img.height * s;
  ctx.drawImage(img, x + w / 2 - iw * .5, y + h / 2 - ih * .42, iw, ih);
  ctx.restore(); ctx.restore();
}
/* the gameplay cutaways, by his words (source times) */
const CUTS = [
  { from: SW('bank'), to: SW('for') - .05, id: 'bank', o: { z: 1.6, fx: .35, fy: .14 } },
  { from: SW('one'), to: SW('one', 4.8) - .02, id: 'flight', start: .2, o: { z: 1.35, fx: .4, fy: .72 } },
  { from: SW('on'), to: SW('on', 9) - .02, id: 'strike', start: .3, o: { z: 1.3, fx: .45, fy: .45 } },
  { from: SW('on', 9), to: SW('then') - .02, id: 'strike', start: 2.1, o: { z: 1.22, fx: .5, fy: .72 } },
  { from: SW('stole'), to: 13.75, id: 'poach2', o: { z: 1.3, fx: .5, fy: .42 } },
];
/* captions: three words at a time, the word being said in yellow; source-timed, mapped through the edit */
function roachCaptions(t) {
  if (!SHOWCAPS) return;
  const s = segAt(t); if (!s || s.id === 'rewind' || s.id === 'morning' || s.id === 'grumble' && srcAt(t) > 19.7) return;
  const st = srcAt(t);
  if (s.id === 'slowmo') {
    /* the drawn-out word, letters arriving as it drags */
    const full = 'BAAANKRUUUPT!', n = Math.max(1, Math.ceil(full.length * Math.min(1, (t - s.out) / 2.6)));
    capWords([full.slice(0, n)], 0, 1330, 120, '#ffffff');
    return;
  }
  const list = ROACH_WORDS.map(w => w.slice()), last = list[list.length - 1];
  last[0] = 'a'; list.push(['[BLEEP]', ROACH_EDL.bleep[0] + .02, ROACH_EDL.bleep[1]]);
  const i = list.findIndex((w, k) => st >= w[1] - .04 && (k === list.length - 1 ? st < w[2] + .4 : st < list[k + 1][1] - .04));
  if (i < 0 || (s.id === 'outburst' && list[i][0] === 'BANKRUPT!')) return; /* the slow motion already said it */
  /* chunks of up to three, broken after punctuation */
  const chunks = []; let cur = [];
  list.forEach((w, k) => { cur.push(k); if (/[.,!?]$/.test(w[0]) || cur.length === 3 || w[0] === '...') { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i));
  capWords(c.map(k => list[k][0]), c.indexOf(i), 1360, 84); /* under his face, above the bottom safe band */
}
function capWords(words, hi, y, size, col) {
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), s = Math.min(1, 820 / tot);
  ctx.translate(505, y); ctx.scale(s, s);
  let x = -tot / 2;
  words.forEach((w, j) => {
    ctx.strokeStyle = '#000'; ctx.lineWidth = size * .2; ctx.strokeText(w, x, size * .35);
    ctx.fillStyle = col || (j === hi ? (w === '[BLEEP]' ? '#ff4d4d' : '#ffd23f') : '#fff'); ctx.fillText(w, x, size * .35);
    x += ws[j] + sp;
  });
  ctx.restore();
}
/* the censor bar over his mouth (tracked by hand on the source frames) */
function censor(t) {
  const st = srcAt(t), [a, b] = ROACH_EDL.bleep; if (st == null || st < a || st > b) return;
  /* mouth measured on the source frames at 18.6, 19.0, 19.2, 19.4, 19.6 s */
  const K = [[18.6, .417], [19.0, .454], [19.2, .5], [19.4, .546], [19.6, .574]], j = Math.max(0, K.findIndex(q => q[0] > st) - 1), q0 = K[j], q1 = K[Math.min(K.length - 1, j + 1)];
  const mx = q1[0] > q0[0] ? lerp(q0[1], q1[1], clamp((st - q0[0]) / (q1[0] - q0[0]), 0, 1)) : q0[1], my = .524; /* checked on the rendered frames */
  /* source-normalised mouth on screen: cover() at the outburst's z 1.1 about (.5, .45) (its top edge clamps to 0) */
  const z = 1.1, x = W / 2 - .5 * 1080 * z + mx * 1080 * z, y = my * 1920 * z;
  ctx.fillStyle = '#000'; ctx.fillRect(x - 150, y - 50, 300, 100);
}
/* VHS-ish rewind: scan lines, a "<<" mark, a little colour split */
function rewindFx(t, s) {
  const d = (t - s.out) / s.dur;
  ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#000'; for (let y = (t * 3000) % 12; y < H; y += 12) ctx.fillRect(0, y, W, 4); ctx.restore();
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.85)'; const by = 300 + (t * 900) % 1300; ctx.fillRect(0, by, W, 26); ctx.restore();
  ctx.save(); ctx.font = '900 110px Inter'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.textAlign = 'center';
  ctx.strokeText('◀◀', 540, 1000); ctx.fillText('◀◀', 540, 1000); ctx.restore();
}
/* the end card over the dimmed, blurred morning: a big icon, the name, "Now on the App Store" (text only), "No ads." */
function endCardBig(t, a) {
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
/* the small name in the corner at the end: the icon and "Balloon Baron" (no longer used: the big card replaced it) */
function cornerName(t, a) {
  if (t < a) return;
  const k = eOut(prog(t, a, a + .3));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(70, 290 + (1 - k) * 20);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16;
  ctx.save(); rrect(0, 0, 84, 84, 19); ctx.clip(); ctx.drawImage(ICON, 0, 0, 84, 84); ctx.restore();
  ctx.font = '800 44px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('Balloon Baron', 104, 56);
  ctx.restore();
}

REELS[10] = {
  frames: RT(ROACH_EDL.total),
  grain: .03,
  async draw(f) {
    const t = f / FPS, s = segAt(t), st = srcAt(t);
    const hitsSrc = [SW('one', 4.8), SW('strike', 9.4), SW('is'), SW('hell')];
    let sh = [0, 0];
    for (const id of ['cold', 'story', 'outburst']) for (const h of hitsSrc) { const seg = RSEG.find(x => x.id === id); if (h >= seg.src[0] && h <= seg.src[1]) { const [a, b] = shakeAt(f, [RT(outOf(id, h))], 16); sh[0] += a; sh[1] += b; } }
    if (s.id === 'slowmo') { const [a, b] = shakeAt(f, [RT(s.out)], 22); sh[0] += a; sh[1] += b; }
    ctx.save(); ctx.translate(sh[0], sh[1]);
    if (s.id === 'morning') {
      /* he taps the phone: the game, a fresh morning */
      const ca = s.out + .45; /* the card comes in after a beat of the plain morning */
      await shot('early', f, RT(s.out), { speed: .8, zoom: [[RT(s.out), 1.25, .5, .5], [RT(s.out) + 20, 1.12, .5, .5]], filter: t >= ca ? `blur(${Math.min(14, (t - ca) * 70)}px) brightness(${1 - Math.min(.45, (t - ca) * 2.2)})` : undefined });
      blink(f, RT(s.out), .6);
      endCardBig(t, ca);
    } else if (s.id === 'slowmo') {
      /* BANKRUPT: black and white, 3.5x slow, then the game's bankruptcy report, slowly */
      const d = t - s.out, bw = 'grayscale(1) contrast(1.25) brightness(.9)';
      if (d < 1.45) await roachShot(t, { z: lerp(1.08, 1.4, eOut(d / 1.45)), fy: .42, filter: bw, hand: .3 });
      else await shot('bankrupt', f, RT(s.out + 1.45), { speed: .35, start: 10, filter: bw, zoom: [[RT(s.out + 1.45), 1.25, .5, .7], [RT(s.out + 1.45) + 3, 1.4, .5, .74]] });
      vig(.75);
      flash(f, RT(s.out), .6, 5);
      flash(f, RT(s.out + 1.45), .4, 4);
    } else {
      const cut = s.id === 'story' && CUTS.find(c => st >= c.from && st < c.to);
      if (cut) {
        const a = outOf('story', cut.from);
        await shot(cut.id, f, RT(a), Object.assign({ start: (cut.start || 0) * FPS }, cut.o));
        blink(f, RT(a), .5);
        await roachPip(t, a);
      } else {
        /* his punch-ins: tighter on the outbursts */
        let z = 1.04, fy = .45;
        if (s.id === 'cold') { z = 1.04 + .18 * eOut(prog(t, outOf('cold', SW('is')) - .1, outOf('cold', SW('is')) + .05)); }
        if (s.id === 'story' && st >= SW('one', 4.8) && st < SW('and', 5.5)) { z = 1.25; fy = .4; }
        if (s.id === 'story' && st >= SW('strike', 9.4) - .05 && st < SW('then')) { z = 1.2; }
        if (s.id === 'story2') { z = 1.1 + .1 * prog(t, s.out, s.out + .7); fy = .42; }
        if (s.id === 'outburst') { z = st >= SW('is') - .05 && st < SW('son') ? 1.22 : st >= SW('son') ? 1.1 : 1.06; }
        await roachShot(t, { z, fy });
        if (s.id === 'rewind') rewindFx(t, s);
        if (s.id === 'story' && Math.abs(t - s.out) < .12) flash(f, RT(s.out), .5, 4);
        censor(t);
      }
    }
    ctx.restore();
    roachCaptions(t);
  },
};

/* ======================= sound (sfx.js): effects under his voice ======================= */
{
  const o = (id, w, a) => RT(outOf(id, SW(w, a)));
  const sm = RSEG.find(x => x.id === 'slowmo'), mo = RSEG.find(x => x.id === 'morning'), rw = RSEG.find(x => x.id === 'rewind');
  REELS[10].sfx = [
    [o('cold', 'is'), 'boom', { g: .7 }],                                                     /* the cold open's punch-in */
    [RT(rw.out), 'rewind', { len: RT(rw.dur) }], [RT(rw.out + rw.dur), 'whoosh', { short: 1, g: .5 }],
    ...CUTS.map(c => [RT(outOf('story', c.from)), 'whoosh', { short: 1, g: .45 }]),
    [o('story', 'bank'), 'kaching', { g: .45 }], [o('story', 'one', 4.8), 'boom', { g: .55 }],
    [o('story', 'on'), 'buzz', { g: .25 }], [o('story', 'strike', 9.4), 'boom', { g: .5 }],
    [o('story', 'stole'), 'notif', { g: .5 }],
    [RT(sm.out), 'boom', { g: 1 }], [RT(sm.out), 'sting', { len: RT(3.3) }],                   /* BAAANKRUUUPT */
    [o('outburst', 'is'), 'boom', { g: .6 }],
    [RT(mo.out) - 4, 'tap', { g: .8 }], [RT(mo.out), 'uiclick', { g: .7 }],
    [RT(mo.out + .45), 'boom', { g: .9 }], [RT(mo.out + .45), 'pop'], [RT(mo.out + .45) + 3, 'shimmer', { g: .5 }], [RT(mo.out + .9), 'uicoin', { g: .6 }], /* the end card */
  ];
}
