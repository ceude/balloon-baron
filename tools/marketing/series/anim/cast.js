/* cast.js: the characters of "From One Basket" as rig definitions (rig.js person()), and their props: the baskets,
   the balloons, the burner. Designs follow BIBLE.md (colours, hair, outfits); keep them identical in every episode. */

/* ---------- shared bits ---------- */
/* a scarf: a wrap round the neck and one hanging end that swings in the wind and drags behind motion (follow-through) */
function scarfWrap(D, C) {
  const S = D.scarf, { ax, torsoL, k } = C, y = -torsoL - 2;
  const pts = [[-C.back * .75, y + 4], [-C.back * .55, y - 16], [0, y - 22], [C.front * .6, y - 16], [C.front * .8 + 6 * k, y + 2], [C.front * .5, y + 20], [0, y + 24], [-C.back * .5, y + 18]].map(ax);
  shape(pts, { fill: S.col, lw: 4, shade: () => {
    g.fillStyle = rgba(S.sh, .8); const a = ax([-C.back, y + 8]); g.beginPath(); g.ellipse(a[0], a[1], 40, 30, 0, 0, TAU); g.fill();
    g.strokeStyle = rgba(S.sh, .9); g.lineWidth = 3; for (let i = 0; i < 3; i++) { const p0 = ax([-C.back * .5 + i * 18, y - 14]), p1 = ax([-C.back * .5 + i * 18 + 8, y + 16]); g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke(); }
    g.fillStyle = rgba('#fff0d8', .25); const b = ax([C.front * .5, y - 8]); g.beginPath(); g.ellipse(b[0], b[1], 16, 10, 0, 0, TAU); g.fill();
  } });
}
function scarfEnd(D, C, near) {
  const S = D.scarf, { ax, torsoL, t, wind, vx } = C;
  const a0 = ax([near ? -C.back * .25 : C.front * .35, -torsoL + 14]);
  const N = 7, L = S.len / N, pts = [a0];
  let ang = .08 + (near ? 0 : -.05);
  for (let i = 1; i <= N; i++) {
    const q = i / N;
    /* the wind pushes the free end out; body speed drags it back; a travelling wave makes it ripple */
    ang = .1 - wind * .9 * q * q + clamp(-vx / 900, -1, 1) * q - C.lean * .6 + .22 * q * Math.sin(t * 5.2 - i * .75 + D.seed) * (.4 + Math.abs(wind)) + .06 * Math.sin(t * 2.1 - i * .5);
    const p = pts[i - 1]; pts.push([p[0] + Math.sin(ang) * L, p[1] + Math.cos(ang) * L]);
  }
  const R = ribbon(pts, S.w, S.w * .92);
  shape(R, { fill: near ? S.col : mixCol(S.col, S.sh, .5), lw: 3.6, shade: () => { g.strokeStyle = rgba(S.sh, .7); g.lineWidth = 4; const P2 = pts.slice(2); g.beginPath(); P2.forEach((p, i) => i ? g.lineTo(p[0] + 4, p[1]) : g.moveTo(p[0] + 4, p[1])); g.stroke(); } });
  /* stripe and fringe at the end */
  const e = pts[N], e0 = pts[N - 1], d = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
  g.save(); g.translate(e[0], e[1]); g.rotate(d - Math.PI / 2);
  g.fillStyle = S.sh; g.fillRect(-S.w / 2 + 2, -18, S.w - 4, 6);
  for (let i = 0; i < 6; i++) { const x = -S.w / 2 + 3 + i * (S.w - 6) / 5; inkLine([[x, 0], [x + Math.sin(t * 6 + i) * 3, 14 + (i % 2) * 3]], 3.4, S.sh, .5); }
  g.restore();
}

/* ---------- LEO ---------- */
const LEO = {
  id: 'leo', seed: 1.3, thigh: 104, shin: 98, ankle: 18, torso: 158, sw: 64, hw: 48, hem: 16, belly: 0, chest: 10,
  neckL: 20, neckW: 36, rx: 92, ry: 98, jaw: .2, upper: 94, fore: 86, armW: 38, legW: 46, handR: 20, footL: 50,
  c: { skin: '#f3c59a', skinSh: '#d99a72', jacket: '#2f5394', jacketSh: '#16284e', jacketLt: '#7fa6e0', trousers: '#3b3f52', trousersSh: '#262838', boots: '#6a3e22', sclera: '#fffaf0' },
  cuff: '#24427a',
  eye: { sep: 35, y: 2, rx: 19.5, ry: 24, iris: 15.5, col: '#7a4420' },
  brow: { gap: 12, w: 10, col: '#5a2e14' }, lash: 4.6,
  mouth: { w: 38, h: 40, lw: 4.4 }, mouthY: 54, noseY: 28, cheek: .35,
  scarf: { col: '#ff5a46', sh: '#c8261c', side: 'right', len: 150, w: 32 },
  nose(x, y, ht) { shape([[x - 8, y - 12], [x + 3 + ht * 6, y - 14], [x + 10 + ht * 8, y + 2], [x + 2, y + 8], [x - 9, y + 4]], { fill: '#eaa880', lw: 3, boil: .5 }); },
  faceDetail(fx, Hh, F) {                                     /* freckles */
    g.fillStyle = 'rgba(160,80,40,.55)';
    for (const sd of [-1, 1]) { if (sd * Hh.ht > .35) continue; for (let i = 0; i < 4; i++) { const x = fx + sd * (Hh.rx * .42 + (i % 2) * 9 - 4) * (1 - .3 * Math.max(0, sd * Hh.ht)), y = 26 + Math.floor(i / 2) * 8 + (i % 2) * 3; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); } }
  },
  neckwear(C) { scarfWrap(LEO, C); },
  torsoDetail(C) {
    const { ax, torsoL, k } = C, zx = lerp(0, C.front * .5, k);
    /* collar, brass zip, two pocket flaps */
    inkLine([ax([zx, -torsoL + 18]), ax([zx + 2, -torsoL * .5]), ax([zx, LEO.hem - 2])], 4, '#c8a04a', .6);
    inkLine([ax([zx - 4, -torsoL + 18]), ax([zx - 3, LEO.hem - 2])], 2, rgba(INK, .55), .5);
    for (const px of [-C.back * .55, C.front * .55]) { if (px > 0 && k > .8) continue; const a = ax([px - 22, -torsoL * .62]), b = ax([px + 22, -torsoL * .62]); shape([a, b, ax([px + 20, -torsoL * .52]), ax([px - 20, -torsoL * .52])], { fill: LEO.c.jacketSh, lw: 3, sharp: true }); }
    inkLine([ax([-C.back * .9, -torsoL * .15]), ax([C.front * .3, -torsoL * .12])], 2, rgba(INK, .35), .6);
  },
  backHead(C, Hh) {
    const { rx, ry, t } = Hh, hc = '#7a3f1c';
    const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * .92 + i / 16 * Math.PI * 1.16; pts.push([Math.cos(a) * rx * 1.07, Math.sin(a) * ry * 1.08 - 6]); }
    for (let i = 0; i <= 6; i++) pts.push([lerp(rx * .9, -rx * .9, i / 6), ry * (.42 + .08 * (i % 2))]);
    shape(pts, { fill: hc, lw: 4, shade: () => { g.fillStyle = '#552a10'; g.beginPath(); g.ellipse(-rx * .4, ry * .2, rx * .6, ry * .5, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,16,6,.6)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-rx * .1, -ry * .6); g.quadraticCurveTo(-rx * .8 + i * rx * .4, -ry * .1, -rx * .7 + i * rx * .35, ry * .4); g.stroke(); } } });
    [[-.3, -.4, 46], [.05, -.05, 54], [.4, .35, 42]].forEach(([x, a, L], i) => { const sw = .12 * Math.sin(t * 3.1 + i * 1.7) - Hh.wind * .25; const b = [x * rx, -ry * 1.02], m = add2(b, rot2([0, -L * .55], a + sw * .6)), e = add2(m, rot2([0, -L * .5], a + sw * 1.4 + .3 * Math.sign(a || 1))); shape(ribbon([[b[0], b[1] + 14], b, m, e], 26, 3), { fill: hc, lw: 3.4 }); });
  },
  frontHair(C, Hh) {
    const { rx, ry, ht, t } = Hh, hc = '#7a3f1c', hs = '#552a10', ox = ht * rx * .3;
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI + .22 + i / 12 * (Math.PI - .44); pts.push([Math.cos(a) * rx * 1.07 + ox * .3 * Math.sin(a + Math.PI), Math.sin(a) * ry * 1.1 - 4]); }
    const fr = [[.95, -.2], [.62, -.42], [.42, -.26], [.18, -.46], [-.05, -.3], [-.3, -.5], [-.52, -.3], [-.75, -.45], [-.98, -.15]];
    fr.forEach(([x, y]) => pts.push([x * rx + ox, y * ry]));
    shape(pts, { fill: hc, lw: 4, shade: () => { g.fillStyle = hs; g.beginPath(); g.ellipse(-rx * .7 + ox, -ry * .2, rx * .5, ry * .6, 0, 0, TAU); g.fill(); g.fillStyle = rgba('#c87a40', .55); g.beginPath(); g.ellipse(rx * .35 + ox, -ry * .82, rx * .35, ry * .12, -.3, 0, TAU); g.fill(); } });
    /* three tufts on the crown: they lag behind head moves and sway */
    [[-.3, -.4, 46], [.05, -.05, 54], [.4, .35, 42]].forEach(([x, a, L], i) => {
      const sw = .12 * Math.sin(t * 3.1 + i * 1.7) - Hh.wind * .25 + clamp(-Hh.vx / 1500, -.5, .5) + (Hh.F.nod || 0) * .015;
      const b = [x * rx + ox * .5, -ry * 1.02], m = add2(b, rot2([0, -L * .55], a + sw * .6)), e = add2(m, rot2([0, -L * .5], a + sw * 1.4 + .3 * Math.sign(a || 1)));
      shape(ribbon([[b[0], b[1] + 14], b, m, e], 26, 3), { fill: hc, lw: 3.4 });
    });
  },
};

/* ---------- CHLOE ---------- */
const CHLOE = {
  id: 'chloe', seed: 2.7, thigh: 100, shin: 94, ankle: 17, torso: 144, sw: 56, hw: 46, hem: 22, belly: 0, chest: 14,
  neckL: 22, neckW: 31, rx: 86, ry: 92, jaw: .24, upper: 86, fore: 80, armW: 33, legW: 41, handR: 18, footL: 44,
  c: { skin: '#f6cfaa', skinSh: '#dca27e', jacket: '#f0b63a', jacketSh: '#b8800e', jacketLt: '#ffe08a', trousers: '#5a3a44', trousersSh: '#3e2630', boots: '#4a2a1a', sclera: '#fffaf2' },
  cuff: '#d89a24',
  eye: { sep: 33, y: 2, rx: 18.5, ry: 24, iris: 15, col: '#3e8a4a' }, lashFlick: true, lash: 4.8,
  brow: { gap: 13, w: 7.5, col: '#7a2e18' },
  mouth: { w: 34, h: 38, lw: 4.2 }, mouthY: 50, noseY: 26, cheek: .45,
  scarf: { col: '#2ad4c4', sh: '#0e8c84', side: 'left', len: 165, w: 30 },
  nose(x, y, ht) { inkLine([[x + 2 + ht * 4, y - 10], [x + 6 + ht * 8, y + 2], [x - 2, y + 5]], 3, rgba(INK, .8), .4); },
  earring(x, y) { shape(ellPts(x, y + 6, 5, 7, 10), { fill: '#ffd24a', lw: 2.4, ink: '#8a5a10', boil: .3 }); },
  neckwear(C) { scarfWrap(CHLOE, C); },
  mouthDetail(x, y, F, V) { if (!V || V.jaw < .1) { g.fillStyle = 'rgba(200,70,80,.35)'; g.beginPath(); g.ellipse(x, y + 5, 10, 4, 0, 0, TAU); g.fill(); } },
  torsoDetail(C) {
    const { ax, torsoL, k } = C, bx = lerp(4, C.front * .55, k);
    for (let i = 0; i < 3; i++) shape(ellPts(...ax([bx, -torsoL * .55 + i * 36]), 6.5, 6.5, 10), { fill: '#6a3a1a', lw: 2.4, boil: .3 });
    inkLine([ax([bx - 10, -torsoL + 20]), ax([bx - 9, CHLOE.hem - 2])], 2.6, rgba(INK, .5), .5);
    inkLine([ax([-C.back * .8, -torsoL * .2]), ax([C.front * .5, -torsoL * .18])], 2, rgba(INK, .3), .5);
  },
  backHair(C, Hh) {
    const { rx, ry, ht, t, wind } = Hh, hc = '#a8432a', hs = '#78281a';
    g.save(); g.translate(Hh.cen[0], Hh.cen[1]); g.rotate(Hh.tilt);
    const sway = i => .16 * Math.sin(t * 2.6 - i * .6 + 1) * (.5 + Math.abs(wind)) - wind * .5 * i / 5 + clamp(-Hh.vx / 1600, -.4, .4) * i / 5;
    const L = [], R = [], ox = -ht * rx * .25;
    for (let i = 0; i <= 5; i++) { const y = -ry * .2 + i * ry * .46, sx = sway(i) * ry * .6 * i / 5; L.push([-rx * (1.12 + .1 * i / 5) + ox + sx, y]); R.push([rx * (1.08 - .12 * i / 5) + ox + sx, y]); }
    const tip = [ox + sway(6) * ry * .7 - rx * .05, -ry * .2 + 6 * ry * .44];
    const pts = [[-rx * .9 + ox, -ry * .9], [0 + ox, -ry * 1.12], [rx * .9 + ox, -ry * .9], ...R, [rx * .5 + ox + sway(5) * 60, tip[1] - 10], tip, [-rx * .6 + ox + sway(5) * 60, tip[1] - 14], ...L.reverse()];
    shape(pts, { fill: hc, lw: 4, shade: () => { g.fillStyle = hs; g.beginPath(); g.ellipse(-rx * .8 + ox, ry * .9, rx * .55, ry * 1.4, .1, 0, TAU); g.fill(); g.strokeStyle = rgba('#d06a40', .6); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-rx * .5 + i * rx * .35 + ox, -ry * .3); g.quadraticCurveTo(-rx * .6 + i * rx * .35 + ox + sway(3) * 40, ry, -rx * .5 + i * rx * .3 + ox + sway(5) * 60, ry * 1.8); g.stroke(); } } });
    g.restore();
  },
  backHead(C, Hh) {
    const { rx, ry, t, wind } = Hh, hc = '#a8432a';
    const sway = i => .14 * Math.sin(t * 2.6 - i * .6 + 1) * (.5 + Math.abs(wind)) - wind * .5 * i / 5;
    const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; pts.push([Math.cos(a) * rx * 1.1, Math.sin(a) * ry * 1.12 - 2]); }
    for (let i = 0; i <= 5; i++) pts.push([rx * (1.12 + .12 * Math.sin(i / 5 * 2.4) - .45 * (i / 5) ** 2) + sway(i) * 60 * i / 5, i * ry * .42]);
    pts.push([rx * .3 + sway(6) * 70, ry * 2.35], [sway(6) * 70, ry * 2.5], [-rx * .35 + sway(6) * 70, ry * 2.3]);
    for (let i = 5; i >= 0; i--) pts.push([-rx * (1.14 + .12 * Math.sin(i / 5 * 2.4) - .45 * (i / 5) ** 2) + sway(i) * 60 * i / 5, i * ry * .42]);
    shape(pts, { fill: hc, lw: 4, shade: () => { g.strokeStyle = 'rgba(120,40,20,.7)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-rx * .7 + i * rx * .28, -ry * .8); g.quadraticCurveTo(-rx * .8 + i * rx * .3 + sway(3) * 30, ry * .8, -rx * .6 + i * rx * .25 + sway(5) * 60, ry * 2.3); g.stroke(); } g.fillStyle = rgba('#e08050', .4); g.beginPath(); g.ellipse(rx * .3, -ry * .7, rx * .4, ry * .15, .2, 0, TAU); g.fill(); } });
  },
  frontHair(C, Hh) {
    const { rx, ry, ht, t, wind } = Hh, hc = '#a8432a', ox = ht * rx * .32;
    /* side-swept fringe: crown to a sweep across the forehead toward her right, down past the cheek */
    const pts = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI + .1 + i / 10 * (Math.PI - .2); pts.push([Math.cos(a) * rx * 1.08 + ox * .25, Math.sin(a) * ry * 1.1 - 2]); }
    pts.push([rx * 1.08 + ox * .2, ry * .25], [rx * .92 + ox * .2, ry * .35], [rx * .8 + ox * .5, -ry * .15]);
    pts.push([rx * .3 + ox, -ry * .38], [-rx * .35 + ox, -ry * .5], [-rx * .82 + ox * .6, -ry * .3], [-rx * 1.02 + ox * .3, ry * .4], [-rx * 1.14 + ox * .2, ry * .3]);
    shape(pts, { fill: hc, lw: 4, shade: () => { g.fillStyle = rgba('#e08050', .55); g.beginPath(); g.ellipse(rx * .1 + ox, -ry * .78, rx * .5, ry * .12, -.25, 0, TAU); g.fill(); g.strokeStyle = rgba('#78281a', .7); g.lineWidth = 3; g.beginPath(); g.moveTo(-rx * .2 + ox, -ry * .95); g.quadraticCurveTo(rx * .2 + ox, -ry * .55, rx * .7 + ox, -ry * .3); g.stroke(); } });
    /* the loose strand, always moving */
    const b = [rx * 1.0 + ox * .2, -ry * .1], sw = Math.sin(t * 3.3 + 1) * .25 - wind * .55;
    const s1 = add2(b, rot2([0, 36], -.45 + sw * .5)), s2 = add2(s1, rot2([0, 40], -.35 + sw)), s3 = add2(s2, rot2([0, 30], sw * 1.4 - .1));
    shape(ribbon([b, s1, s2, s3], 11, 2), { fill: hc, lw: 2.6 });
  },
};

/* ---------- VICTOR SMUGG ---------- */
const VICTOR = {
  id: 'victor', seed: 4.1, thigh: 104, shin: 96, ankle: 18, torso: 178, sw: 76, hw: 62, hem: 30, belly: 32, chest: 16,
  neckL: 16, neckW: 44, rx: 96, ry: 100, jaw: .1, upper: 98, fore: 88, armW: 42, legW: 50, handR: 21, footL: 52,
  c: { skin: '#eeb991', skinSh: '#c98b66', lid: '#e2a882', jacket: '#5a2a8a', jacketSh: '#2a1048', jacketLt: '#9a6ad0', trousers: '#3a1a5a', trousersSh: '#22103a', boots: '#2a1a1e', sclera: '#fbf3e6' },
  cuff: '#e8b84a',
  eye: { sep: 37, y: 0, rx: 18, ry: 18.5, iris: 12, col: '#4a5a82' }, lid0: .2, lash: 5,
  brow: { gap: 10, w: 13, col: '#3a3036' },
  mouth: { w: 42, h: 38, lw: 4.6 }, mouthY: 66, noseY: 26, goldTooth: true,
  nose(x, y, ht) { shape(ellPts(x + ht * 8, y, 14, 12, 14), { fill: '#e6a07c', lw: 3.4, boil: .5, shade: () => { g.fillStyle = rgba('#ffe0c8', .6); g.beginPath(); g.ellipse(x + ht * 8 + 5, y - 5, 5, 4, 0, 0, TAU); g.fill(); } }); },
  mouthDetail(x, y, F, V, ht) {                                /* the waxed handlebar moustache: lifts with the jaw, curls up with a smile */
    const lift = V ? V.jaw * 6 : 0, curl = .5 + .5 * clamp(F.smile, -1, 1), mc = '#3a3036', sp = .9 - .25 * Math.abs(ht);
    for (const sd of [-1, 1]) {
      const p0 = [x + sd * 4, y - 20 - lift], p1 = [x + sd * 30 * sp, y - 16 - lift * .6], p2 = [x + sd * 50 * sp, y - 22 - curl * 10], p3 = [x + sd * 54 * sp, y - 36 - curl * 14], p4 = [x + sd * 46 * sp, y - 40 - curl * 12];
      shape(ribbon([p0, p1, p2, p3, p4], 18, 3), { fill: mc, lw: 3, shade: () => { g.fillStyle = rgba('#8a8090', .6); g.fillRect(p0[0] - 30, p0[1] - 10, 60, 4); } });
    }
  },
  neckwear(C) {                                              /* gold cravat */
    const { ax, torsoL } = C;
    shape([ax([-22, -torsoL + 4]), ax([22, -torsoL + 4]), ax([16, -torsoL + 30]), ax([0, -torsoL + 62]), ax([-16, -torsoL + 30])], { fill: '#f0c050', lw: 3.4, shade: () => { g.fillStyle = rgba('#b8801a', .6); const a = ax([-6, -torsoL + 20]); g.fillRect(a[0] - 4, a[1], 8, 40); } });
    shape(ellPts(...ax([0, -torsoL + 12]), 12, 9, 12), { fill: '#e8b040', lw: 3 });
  },
  torsoDetail(C) {
    const { ax, torsoL, k } = C, lx = lerp(0, C.front * .45, k);
    /* lapels piped in gold, a crown pin, buttons */
    for (const sd of [-1, 1]) {
      const P = [ax([lx + sd * 26, -torsoL + 6]), ax([lx + sd * 54, -torsoL * .78]), ax([lx + sd * 8, -torsoL * .42])];
      shape(P, { fill: VICTOR.c.jacketSh, lw: 3, ink: '#e8b84a', sharp: true });
    }
    const pin = ax([lx - 44, -torsoL * .7]);
    shape([[pin[0] - 12, pin[1] + 8], [pin[0] - 12, pin[1] - 6], [pin[0] - 6, pin[1]], [pin[0], pin[1] - 10], [pin[0] + 6, pin[1]], [pin[0] + 12, pin[1] - 6], [pin[0] + 12, pin[1] + 8]], { fill: '#ffd24a', lw: 2.4, sharp: true, boil: .3 });
    for (let i = 0; i < 2; i++) shape(ellPts(...ax([lx + 4, -torsoL * .32 + i * 34]), 6, 6, 10), { fill: '#e8b84a', lw: 2.2, boil: .3 });
    inkLine([ax([lx + 2, -torsoL * .42]), ax([lx + 4, VICTOR.hem])], 2.6, rgba(INK, .6), .5);
  },
  backHead(C, Hh) {
    const { rx, ry } = Hh;
    shape(ellPts(0, -ry * .2, rx * 1.04, ry * 1.02, 20), { fill: '#4a4048', lw: 4, shade: () => { g.strokeStyle = '#8a8094'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-rx * .8, -ry * .6 + i * 20); g.quadraticCurveTo(0, -ry * .4 + i * 24, rx * .8, -ry * .6 + i * 20); g.stroke(); } } });
    inkLine([[-rx * 1.02, -ry * .7], [0, -ry * .62], [rx * 1.02, -ry * .7]], 9, '#5a3a24', .5);
  },
  frontHair(C, Hh) {
    const { rx, ry, ht, t } = Hh, ox = ht * rx * .3;
    /* slick pompadour with a silver streak */
    const pts = [[-rx * 1.02 + ox * .2, -ry * .05], [-rx * .98 + ox * .3, -ry * .6], [-rx * .55 + ox, -ry * 1.18], [rx * .1 + ox, -ry * 1.42], [rx * .75 + ox * 1.2, -ry * 1.3], [rx * 1.06 + ox, -ry * .95], [rx * 1.0 + ox * .4, -ry * .45], [rx * .7 + ox, -ry * .62], [-rx * .1 + ox, -ry * .72], [-rx * .75 + ox * .6, -ry * .5]];
    shape(pts, { fill: '#4a4048', lw: 4, shade: () => { g.strokeStyle = '#d8d4dc'; g.lineWidth = 10; g.beginPath(); g.moveTo(-rx * .5 + ox, -ry * .95); g.quadraticCurveTo(rx * .15 + ox, -ry * 1.4, rx * .8 + ox, -ry * 1.12); g.stroke(); g.strokeStyle = rgba('#8a8094', .8); g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-rx * .7 + ox + i * 20, -ry * .6); g.quadraticCurveTo(rx * .1 + ox + i * 10, -ry * 1.2 + i * 8, rx * .9 + ox, -ry * .9 + i * 10); g.stroke(); } } });
    /* aviator goggles on the forehead */
    if (C.P.goggles !== false) {
      const gy = -ry * .78, sep = 36 * (1 - .25 * Math.abs(ht));
      inkLine([[-rx * 1.02 + ox * .2, gy + 8], [rx * 1.0 + ox * .4, gy + 8]], 9, '#5a3a24', .5);
      for (const sd of [-1, 1]) { const cx = ox + sd * sep; shape(ellPts(cx, gy, 24 * (1 - .3 * Math.max(0, sd * ht)), 19, 14), { fill: '#7fcfe0', lw: 3.4, ink: '#8a6020', shade: () => { g.strokeStyle = '#d8a84a'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, gy, 22, 17, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(cx + 7, gy - 6, 6, 4, -.5, 0, TAU); g.fill(); } }); }
    }
  },
};
const CAST = { leo: { name: 'LEO', col: '#ff6b5a' }, chloe: { name: 'CHLOE', col: '#3fe0cf' }, victor: { name: 'VICTOR', col: '#d2a8ff' }, hez: { name: 'HEZARFEN', col: '#ffc35a' } };

/* ---------- props ---------- */
/* Leo's grandfather's basket, in local space: origin at the ground centre; w wide, h tall. part: 'back' (inner wall seen
   over the rim) | 'front'. Worn leather rim with white stitching, a light wicker patch upper left, a dark leather patch
   right, frayed strands. */
const BASKETS = {
  leo: { w: 300, h: 250, wick: '#b88048', wickSh: '#7a4a22', wickLt: '#e0b070', rim: '#6a3a1e', stitch: '#fff3dc', patchL: '#e8c088', patchR: '#43210f' },
  victor: { w: 360, h: 270, wick: '#5a3a26', wickSh: '#2e1c12', wickLt: '#8a6040', rim: '#6a3a9a', stitch: '#e8b84a', gold: true },
};
function basket(kind, x, y, s, part, o = {}) {
  const B = BASKETS[kind], w = B.w, h = B.h, top = -h, depth = o.depth ?? 46;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  boilSeed('basket' + kind + part);
  if (part === 'back') {
    shape([[-w / 2 + 6, top + 4], [-w / 2 + 20, top - depth], [w / 2 - 20, top - depth], [w / 2 - 6, top + 4]], { fill: B.wickSh, lw: 3.6, shade: () => {
      g.strokeStyle = rgba('#000000', .25); g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-w / 2, top - depth + i * 10); g.lineTo(w / 2, top - depth + i * 10); g.stroke(); } } });
    shape(rrPts(-w / 2 + 14, top - depth - 12, w - 28, 22, 10), { fill: B.rim, lw: 3.4 });
    g.restore(); return;
  }
  const P = [[-w / 2, top], [w / 2, top], [w / 2 - 16, -6], [w / 2 - 22, 0], [-w / 2 + 22, 0], [-w / 2 + 16, -6]];
  shape(P, { fill: B.wick, lw: 4.4, sharp: true, shade: () => {
    /* weave: rows of short strokes alternating */
    for (let r = 0; r < 11; r++) {
      const yy = top + 10 + r * (h - 16) / 11;
      g.fillStyle = rgba(B.wickSh, .55); g.fillRect(-w / 2, yy + (h - 16) / 11 - 4, w, 4);
      for (let c = 0; c < 12; c++) { const xx = -w / 2 + (c + (r % 2) * .5) * w / 11.5; g.fillStyle = rgba(B.wickLt, .55); g.beginPath(); g.ellipse(xx + 10, yy + 9, 10, 6, 0, 0, TAU); g.fill(); }
    }
    for (let c = 0; c < 6; c++) { g.fillStyle = rgba(B.wickSh, .45); g.fillRect(-w / 2 + c * w / 5 - 3, top, 6, h); }
    g.fillStyle = rgba('#000000', .28); g.fillRect(-w / 2, -h * .35, w, h * .35);
    g.fillStyle = rgba('#ffd9a0', .18); g.fillRect(w * .28, top, w * .25, h);
    if (B.patchL) {
      /* the patches */
      g.save(); g.translate(-w * .27, top + h * .32); g.rotate(-.06); g.fillStyle = B.patchL; g.fillRect(-36, -28, 72, 56); g.strokeStyle = rgba('#8a5a28', .8); g.lineWidth = 3; g.strokeRect(-36, -28, 72, 56);
      g.setLineDash([6, 6]); g.strokeStyle = B.stitch; g.lineWidth = 2.4; g.strokeRect(-30, -22, 60, 44); g.setLineDash([]); g.restore();
      g.save(); g.translate(w * .26, top + h * .6); g.rotate(.08); g.fillStyle = B.patchR; g.fillRect(-28, -22, 56, 44); g.setLineDash([5, 5]); g.strokeStyle = B.stitch; g.lineWidth = 2.4; g.strokeRect(-22, -16, 44, 32); g.setLineDash([]); g.restore();
    }
  } });
  /* rim */
  shape(rrPts(-w / 2 - 10, top - 14, w + 20, 30, 12), { fill: B.rim, lw: 4, shade: () => {
    g.setLineDash([9, 8]); g.strokeStyle = B.stitch; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-w / 2 - 2, top + 1); g.lineTo(w / 2 + 2, top + 1); g.stroke(); g.setLineDash([]);
    g.fillStyle = rgba('#ffffff', .15); g.fillRect(-w / 2, top - 12, w, 7);
    if (B.gold) { g.strokeStyle = '#e8b84a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2 - 8, top + 13); g.lineTo(w / 2 + 8, top + 13); g.stroke(); }
  } });
  if (B.patchL) { boilSeed('fray'); for (const [fx, fy, a] of [[-w / 2 + 6, -30, -.6], [w / 2 - 8, -60, .5], [-w / 2 + 40, -4, -.2]]) inkLine([[fx, fy], [fx + Math.sin(a) * 20, fy + 14]], 3, B.wickLt, .6); }
  g.restore();
}

/* a balloon envelope standing on its mouth at (x, y) (the mouth is where the ropes start), radius R.
   kind: 'leo' (grandfather's red and cream, navy band, three stitched patches) | 'victor' (royal purple, gold crown top
   and band) | a colour list for the background fleet. lit = the side the sun is on (1 = right). */
const ENV = {
  leo: { cols: ['#d8473a', '#f3e3c3'], band: '#22305a', patches: true },
  victor: { cols: ['#6a2fa0', '#4a1a78'], gold: '#e8b84a', crown: true },
};
function envelopePts(R, n = 40) {
  const pts = []; const mouthW = R * .26, H = R * 2.35;
  for (let i = 0; i <= n; i++) { const v = i / n, y = -H * (1 - v); pts.push([envW(R, v), y]); }
  for (let i = n; i >= 0; i--) { const v = i / n, y = -H * (1 - v); pts.push([-envW(R, v), y]); }
  return pts;
}
/* half-width of the envelope at height v (0 = crown, 1 = mouth) */
function envW(R, v) { const a = .42; if (v < a) return R * Math.sin(Math.acos(1 - v / a)) * (1 - .0 * v); const u = (v - a) / (1 - a); return R * lerp(1, .22, Math.pow(u, 1.35)) * (1 - .06 * Math.sin(u * Math.PI)); }
function balloon(kind, x, y, R, o = {}) {
  const E = ENV[kind] || { cols: kind }, H = R * 2.35, t = o.t || 0;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(1 + (o.sq || 0), 1 - (o.sq || 0));
  boilSeed('env' + (o.key || kind));
  const path = shape(envelopePts(R), { fill: E.cols[0], lw: o.lw ?? 4.6, boil: o.boil ?? 1.2, shade: () => {
    /* gores: longitude bands */
    const nG = 12;
    for (let i = 0; i < nG; i++) {
      if (i % 2 === 0) continue;
      const a0 = -Math.PI / 2 + i / nG * Math.PI, a1 = -Math.PI / 2 + (i + 1) / nG * Math.PI, pts = [];
      for (let j = 0; j <= 20; j++) { const v = j / 20; pts.push([envW(R, v) * Math.sin(a0), -H * (1 - v)]); }
      for (let j = 20; j >= 0; j--) { const v = j / 20; pts.push([envW(R, v) * Math.sin(a1), -H * (1 - v)]); }
      g.fillStyle = E.cols[1 % E.cols.length]; g.fill(polyPath(pts));
    }
    for (let i = 1; i < nG; i++) { const a = -Math.PI / 2 + i / nG * Math.PI; g.strokeStyle = rgba(INK, .22); g.lineWidth = 2 / curScale() * 1.5; g.beginPath(); for (let j = 0; j <= 20; j++) { const v = j / 20; const p = [envW(R, v) * Math.sin(a), -H * (1 - v)]; j ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
    if (E.band) { g.fillStyle = E.band; g.fillRect(-R * 1.2, -H * .38, R * 2.4, H * .055); }
    if (E.gold) {
      /* crown cap and a gold band with crown points above the mouth */
      g.fillStyle = E.gold; g.beginPath(); g.ellipse(0, -H, R * .55, R * .3, 0, 0, TAU); g.fill();
      const by = -H * .2, bw = envW(R, .8) * 1.05;
      g.beginPath(); g.moveTo(-bw, by + 20); for (let i = 0; i <= 8; i++) { const xx = lerp(-bw, bw, i / 8); g.lineTo(xx, by - (i % 2 ? 34 : 4)); } g.lineTo(bw, by + 20); g.closePath(); g.fill();
      g.fillStyle = '#ffeaa0'; for (let i = 1; i < 8; i += 2) { const xx = lerp(-bw, bw, i / 8); g.beginPath(); g.arc(xx, by - 34, 6, 0, TAU); g.fill(); }
    }
    if (E.patches) {
      for (const [px, py, pw, ph, pc] of [[-.45, -.72, .2, .14, '#e8d0a0'], [.32, -.55, .16, .18, '#b83a2c'], [-.15, -.38, .14, .1, '#f8ecd4']]) {
        g.save(); g.translate(px * R, py * H); g.rotate(px * .3); g.fillStyle = pc; g.fillRect(-pw * R, -ph * R, pw * R * 2, ph * R * 2);
        g.setLineDash([R * .03, R * .03]); g.strokeStyle = rgba('#3a2010', .7); g.lineWidth = R * .012; g.strokeRect(-pw * R * .88, -ph * R * .88, pw * R * 1.76, ph * R * 1.76); g.setLineDash([]); g.restore();
      }
    }
    /* light: the sunrise side warm, the far side in shade */
    const lit = o.lit ?? 1;
    const gr = g.createLinearGradient(-R * lit, 0, R * lit, 0); gr.addColorStop(0, 'rgba(30,10,50,.5)'); gr.addColorStop(.45, 'rgba(30,10,50,.05)'); gr.addColorStop(.8, 'rgba(255,200,140,.12)'); gr.addColorStop(1, 'rgba(255,220,160,.35)');
    g.fillStyle = gr; g.fillRect(-R * 1.3, -H - 10, R * 2.6, H + 20);
    g.fillStyle = rgba('#ffffff', .12); g.beginPath(); g.ellipse(R * .4 * lit, -H * .78, R * .22, R * .4, .3 * lit, 0, TAU); g.fill();
    if (o.burn > 0) { const gr2 = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.6); gr2.addColorStop(0, `rgba(255,170,60,${.55 * o.burn})`); gr2.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr2; g.fillRect(-R * 2, -H, R * 4, H); }
  } });
  /* the mouth skirt */
  shape([[-R * .23, -R * .1], [R * .23, -R * .1], [R * .2, 6], [-R * .2, 6]], { fill: mixCol(E.cols[0], '#000000', .35), lw: o.lw ?? 4, sharp: true, boil: .8 });
  g.restore();
  return path;
}
/* ropes from the envelope mouth (mx, my, half width mw) to the basket rim corners */
function ropes(mx, my, mw, bx, by, bw, col = '#3a2418', lw = 3) {
  boilSeed('ropes' + Math.round(mx));
  for (const s of [-1, -.35, .35, 1]) inkLine([[mx + s * mw, my], [lerp(mx + s * mw, bx + s * bw, .5), lerp(my, by, .5)], [bx + s * bw, by]], lw, col, .6);
}
/* the burner: a frame under the mouth and a flame of size k (0 = pilot light) */
function burner(x, y, s, k, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  boilSeed('burner');
  shape(rrPts(-34, -14, 68, 26, 8), { fill: '#6a6a74', lw: 3.4, shade: () => { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-30, -12, 60, 6); } });
  shape(ellPts(0, -18, 18, 8, 12), { fill: '#3a3a42', lw: 3 });
  if (k > .02) {
    const fl = t * 30, h = 60 + 160 * k + 18 * Math.sin(fl * 1.3), w = 26 + 26 * k;
    g.save(); g.globalCompositeOperation = 'lighter';
    const P = [[-w * .6, -16], [-w * .9 + 6 * Math.sin(fl), -h * .35], [-w * .4 + 8 * Math.sin(fl * 1.7), -h * .7], [4 * Math.sin(fl * 2.3), -h], [w * .4 + 8 * Math.sin(fl * 1.9), -h * .72], [w * .9 + 6 * Math.sin(fl * 1.1), -h * .38], [w * .6, -16]];
    g.fillStyle = 'rgba(255,140,40,.85)'; g.fill(smoothPath(P));
    g.fillStyle = 'rgba(255,230,140,.9)'; g.fill(smoothPath(P.map(([a, b]) => [a * .5, b * .7 - 6])));
    g.fillStyle = 'rgba(160,220,255,.8)'; g.fill(smoothPath(P.map(([a, b]) => [a * .3, b * .25 - 8])));
    g.restore();
    glow(0, -h * .5, 140 + 260 * k, '#ffa040', .6 + .6 * k);
  } else { g.fillStyle = '#7ac8ff'; g.beginPath(); g.ellipse(0, -24, 4, 7, 0, 0, TAU); g.fill(); }
  g.restore();
}

/* ---------- HEZARFEN (the game's mentor, after the prototype's HEZ_AV portrait) ---------- */
/* Tall white kavuk with a gold flame and a red jewel, black beard and moustache, straight black brows, warm brown skin,
   a crimson robe with gold trim down to his boots, cream feathered wings (tan under-feathers). P.wings = {open 0..1,
   flap 0..1 (amplitude), rate}: folded behind him, spread for a landing or a lesson, flapping in flight. */
const HEZ = {
  id: 'hez', seed: 5.5, thigh: 100, shin: 92, ankle: 18, torso: 168, sw: 66, hw: 56, hem: 26, belly: 14, chest: 10,
  neckL: 12, neckW: 38, rx: 84, ry: 92, jaw: .12, upper: 92, fore: 86, armW: 40, legW: 44, handR: 19, footL: 46,
  c: { skin: '#d59468', skinSh: '#b5734c', lid: '#c8865b', jacket: '#7e1b28', jacketSh: '#5a1019', jacketLt: '#c04a58', trousers: '#5a1019', trousersSh: '#3e0a12', boots: '#4a2a1a', sclera: '#fff8ee' },
  cuff: '#e8b04a',
  eye: { sep: 31, y: 0, rx: 14, ry: 13, iris: 9.5, col: '#2a1a10' }, lid0: .08, lash: 4.6,
  brow: { gap: 8, w: 11, col: '#1a110c' },
  mouth: { w: 34, h: 32, lw: 6, ink: '#c0705a' }, mouthY: 70, noseY: 24,
  nose(x, y, ht) { shape([[x - 2 + ht * 4, y - 22], [x + 10 + ht * 10, y + 8], [x + 2, y + 12], [x - 10, y + 8]], { fill: '#bb7a50', lw: 3.2, boil: .5 }); },
  faceDetail(fx, Hh, F) {                                     /* the beard: cheek to cheek, down to a soft point */
    const { rx, ry, ht } = Hh, bx = fx * .6;
    const pts = [[-rx * .9 + bx * .5, ry * .1], [-rx * .82 + bx * .6, ry * .62], [-rx * .45 + bx, ry * 1.12], [bx * 1.1, ry * 1.5], [rx * .45 + bx, ry * 1.12], [rx * .82 + bx * .6, ry * .62], [rx * .9 + bx * .5, ry * .1], [rx * .55 + bx, ry * .38], [bx, ry * .5], [-rx * .55 + bx, ry * .38]];
    shape(pts, { fill: '#2a1b14', lw: 3.6, shade: () => { g.strokeStyle = 'rgba(90,60,40,.6)'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-rx * .5 + i * rx * .25 + bx, ry * .6); g.quadraticCurveTo(-rx * .4 + i * rx * .2 + bx, ry * 1.0, bx + (i - 2) * 6, ry * 1.4); g.stroke(); } } });
  },
  mouthDetail(x, y, F, V, ht) {                               /* moustache over the mouth, lifting with the jaw */
    const lift = V ? V.jaw * 5 : 0, sp = 1 - .25 * Math.abs(ht);
    shape([[x - 46 * sp, y - 2], [x - 28 * sp, y - 26 - lift], [x, y - 22 - lift], [x + 28 * sp, y - 26 - lift], [x + 46 * sp, y - 2], [x + 26 * sp, y - 14 - lift], [x, y - 13 - lift], [x - 26 * sp, y - 14 - lift]], { fill: '#1a110c', lw: 2.6 });
  },
  neckwear(C) { const { ax, torsoL } = C; inkLine([ax([-C.back * .55, -torsoL + 6]), ax([0, -torsoL + 30]), ax([C.front * .55, -torsoL + 6])], 6, '#e8b04a', .5); },
  torsoDetail(C) {
    const { ax, torsoL, k } = C, zx = lerp(0, C.front * .45, k);
    for (const d of [-12, 12]) inkLine([ax([zx + d * .4, -torsoL + 24]), ax([zx + d, -torsoL * .4]), ax([zx + d * 1.6, HEZ.hem])], 5, '#e8b04a', .5);
    inkLine([ax([-C.back * .8, -torsoL * .25]), ax([C.front * .6, -torsoL * .22])], 4, '#c8902a', .5);
  },
  skirt(C) {                                                  /* the robe falls to his boots */
    const { ax } = C, top = HEZ.hem - 10, y1 = -(HEZ.ankle + 14) - ax([0, 0])[1];
    const P = [ax([-HEZ.hw - 6, top]), ax([HEZ.hw + 8 + HEZ.belly * C.k, top]), ax([HEZ.hw + 40, y1]), ax([HEZ.hw * .2, y1 + 8]), ax([-HEZ.hw - 34, y1])];
    shape(P, { fill: HEZ.c.jacket, lw: 4, shade: () => { g.fillStyle = rgba(HEZ.c.jacketSh, .6); const a = ax([-HEZ.hw - 40, top]); g.fillRect(a[0], a[1], 60, 400); g.strokeStyle = '#e8b04a'; g.lineWidth = 6; g.beginPath(); g.moveTo(...ax([-HEZ.hw - 34, y1 - 8])); g.lineTo(...ax([HEZ.hw * .2, y1])); g.lineTo(...ax([HEZ.hw + 40, y1 - 8])); g.stroke(); g.strokeStyle = rgba(HEZ.c.jacketSh, .8); g.lineWidth = 3; for (const x of [-20, 20]) { g.beginPath(); g.moveTo(...ax([x, top + 10])); g.lineTo(...ax([x * 1.8, y1 - 10])); g.stroke(); } } });
  },
  behind(C) {                                                 /* the wings */
    const W = C.P.wings || { open: 0 }, t = C.t, { ax, torsoL } = C;
    const base = ax([-C.back * .15, -torsoL * .8]);
    for (const s of [-1, 1]) {
      const flap = (W.flap || 0) * Math.sin(t * (W.rate || 9) * TAU / 3 + (s > 0 ? .25 : 0));
      const th = lerp(.28, 2.05, W.open) + flap * .55 + (s > 0 ? -.12 : 0), L = lerp(250, 330, W.open) * (s > 0 ? .9 : 1), Wd = lerp(85, 120, W.open);
      const d = [s * Math.sin(th), Math.cos(th)], n = [s * Math.cos(th), -Math.sin(th)];
      const B = add2(base, [s * 22, 0]), at = (u, off) => [B[0] + d[0] * L * u + n[0] * off, B[1] + d[1] * L * u + n[1] * off];
      const layer = (col, sc, dy, scal) => {
        const top = [], bot = [];
        for (let i = 0; i <= 8; i++) { const u = i / 8; top.push(at(u * sc, -s * (14 + 26 * Math.sin(Math.PI * u)) )); }
        for (let i = 8; i >= 0; i--) { const u = i / 8, w = Wd * sc * (1 - .75 * u) * (1 + (scal && i % 2 ? .18 : 0)); bot.push(at(u * sc, s * (w + dy))); }
        shape(top.concat(bot), { fill: s > 0 ? mixCol(col, '#9a8a70', .25) : col, lw: 3.4, sharp: false, shade: () => { for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, p = at(u * sc, s * Wd * sc * (1 - .75 * u) * .55); g.fillStyle = rgba('#c9ad80', .35); g.beginPath(); g.ellipse(p[0], p[1], 22 * sc, 40 * sc * (1 - .5 * u), Math.atan2(d[1], d[0]), 0, TAU); g.fill(); } g.strokeStyle = 'rgba(150,120,80,.55)'; g.lineWidth = 2.2; for (let i = 1; i < 7; i++) { const u = i / 7, p0 = at(u * sc * .9, 0), p1 = at(u * sc * .75, s * Wd * sc * (1 - .7 * u)); g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke(); } } });
      };
      boilSeed('wing' + s); layer('#dcc39a', 1.02, 18, true); layer('#f6ead6', .92, 0, false);
    }
  },
  frontHair(C, Hh) {                                          /* the kavuk */
    const { rx, ry, ht, t } = Hh, ox = ht * rx * .2;
    const dome = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; dome.push([Math.cos(a) * rx * .74 + ox, -ry * .9 + Math.sin(a) * ry * 1.05]); }
    shape([[rx * .74 + ox, -ry * .62], [-rx * .74 + ox, -ry * .62], ...dome], { fill: '#f6f1e7', lw: 4, shade: () => { g.fillStyle = 'rgba(200,185,160,.45)'; g.beginPath(); g.ellipse(-rx * .45 + ox, -ry * 1.3, rx * .35, ry * .7, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(205,191,166,.8)'; g.lineWidth = 3; for (const k of [-.4, 0, .4]) { g.beginPath(); g.moveTo(ox + k * rx * .9, -ry * .7); g.quadraticCurveTo(ox + k * rx * .7, -ry * 1.5, ox + k * rx * .2, -ry * 1.9); g.stroke(); } } });
    shape(ellPts(ox * .8, -ry * .68, rx * 1.12, ry * .3, 20), { fill: '#ece3d2', lw: 4, shade: () => { g.strokeStyle = '#cdbfa6'; g.lineWidth = 3; for (const yy of [-.08, .08]) { g.beginPath(); g.ellipse(ox * .8, -ry * .68 + yy * ry, rx * 1.0, ry * .2, 0, Math.PI * .1, Math.PI * .9); g.stroke(); } } });
    /* the gold flame on top of the kavuk: it flickers */
    const fx = ox, fy = -ry * 1.9, sw = .12 * Math.sin(t * 6) + .06 * Math.sin(t * 9.7);
    shape([[fx - 16, fy + 6], [fx - 20, fy - 30], [fx - 6 + sw * 40, fy - 70], [fx + 6 + sw * 70, fy - 108], [fx + 18, fy - 50], [fx + 16, fy + 6]], { fill: '#e8b04a', lw: 3, shade: () => { g.fillStyle = '#ffdf80'; g.beginPath(); g.ellipse(fx, fy - 30, 6, 18, 0, 0, TAU); g.fill(); } });
    const jx = ox * 1.2 + ht * rx * .2;
    shape(ellPts(jx, -ry * .66, 11, 13, 12), { fill: '#c0202a', lw: 3, shade: () => { g.fillStyle = 'rgba(255,200,200,.8)'; g.beginPath(); g.arc(jx + 3, -ry * .66 - 4, 3, 0, TAU); g.fill(); } });
    /* black hair at the temples under the band */
    for (const sd of [-1, 1]) { if (sd * ht > .35) continue; shape([[sd * rx * .98 + ox * .3, -ry * .5], [sd * rx * 1.02 + ox * .3, -ry * .1], [sd * rx * .86 + ox * .3, -ry * .05], [sd * rx * .8 + ox * .3, -ry * .45]], { fill: '#1a110c', lw: 2.4 }); }
  },
};

/* ---------- MIRA (Leo's first and best pilot) ---------- */
/* Young pilot: brown leather flight jacket with a sheepskin collar and a small gold wing badge, a bright magenta
   headscarf with cream dots (its knot tails fly behind her), amber aviator goggles pushed up on it, dark curls at the
   temples, warm brown skin, dark eyes, khaki trousers, dark boots. Subtitle colour #ff7ab8, voice af_bella. */
const MIRA = {
  id: 'mira', seed: 6.2, thigh: 100, shin: 94, ankle: 17, torso: 146, sw: 58, hw: 46, hem: 18, belly: 0, chest: 12,
  neckL: 20, neckW: 31, rx: 84, ry: 90, jaw: .22, upper: 88, fore: 82, armW: 35, legW: 42, handR: 18, footL: 44,
  c: { skin: '#c68a5e', skinSh: '#a06a42', jacket: '#8a5a32', jacketSh: '#5a361a', jacketLt: '#c08a58', trousers: '#5e6248', trousersSh: '#3e4230', boots: '#3a2414', sclera: '#fffaf2' },
  cuff: '#efe0c0',
  eye: { sep: 33, y: 2, rx: 18, ry: 23, iris: 14.5, col: '#4a2a18' }, lashFlick: true, lash: 4.8,
  brow: { gap: 12, w: 8, col: '#1e120c' },
  mouth: { w: 34, h: 38, lw: 4.2 }, mouthY: 50, noseY: 26, cheek: .3,
  nose(x, y, ht) { inkLine([[x + 2 + ht * 4, y - 12], [x + 8 + ht * 8, y + 3], [x - 4, y + 6]], 3.2, rgba(INK, .8), .4); },
  mouthDetail(x, y, F, V) { if (!V || V.jaw < .1) { g.fillStyle = 'rgba(150,50,60,.35)'; g.beginPath(); g.ellipse(x, y + 5, 11, 4, 0, 0, TAU); g.fill(); } },
  neckwear(C) {                                               /* sheepskin collar */
    const { ax, torsoL } = C, y = -torsoL;
    shape([[-C.back * .95, y + 18], [-C.back * .6, y - 12], [0, y + 10], [C.front * .6, y - 12], [C.front * .95, y + 18], [C.front * .4, y + 40], [0, y + 28], [-C.back * .4, y + 40]].map(ax), { fill: '#efe0c0', lw: 3.6, shade: () => { g.fillStyle = 'rgba(190,160,120,.5)'; for (let i = 0; i < 8; i++) { const p = ax([-C.back * .8 + i * 18, y + 10 + (i % 2) * 8]); g.beginPath(); g.arc(p[0], p[1], 5, 0, TAU); g.fill(); } } });
  },
  torsoDetail(C) {
    const { ax, torsoL, k } = C, zx = lerp(0, C.front * .5, k);
    inkLine([ax([zx, -torsoL + 36]), ax([zx + 2, MIRA.hem - 2])], 3.4, '#c8a04a', .5);
    for (const px of [-C.back * .5, C.front * .5]) { if (px > 0 && k > .8) continue; shape([ax([px - 20, -torsoL * .58]), ax([px + 20, -torsoL * .58]), ax([px + 18, -torsoL * .4]), ax([px - 18, -torsoL * .4])], { fill: MIRA.c.jacketSh, lw: 2.8, sharp: true }); }
    const b = ax([-C.back * .5, -torsoL * .68]); shape([[b[0] - 16, b[1]], [b[0], b[1] - 6], [b[0] + 16, b[1]], [b[0], b[1] + 4]], { fill: '#ffd24a', lw: 2, boil: .3 });
  },
  backHair(C, Hh) {                                           /* curls at the nape and the headscarf's knot tails */
    const { rx, ry, t, wind } = Hh;
    g.save(); g.translate(Hh.cen[0], Hh.cen[1]); g.rotate(Hh.tilt);
    shape(ellPts(-rx * .55, ry * .35, rx * .55, ry * .45, 14), { fill: '#2a1a14', lw: 3.4 });
    for (const [i, len] of [[0, 120], [1, 95]]) {
      const b = [-rx * .9, -ry * .25 + i * 14], pts = [b]; let a = 1.2 - i * .3;
      for (let j = 1; j <= 5; j++) { a += (-wind * .25 + .2 * Math.sin(t * 6 - j * .8 + i)) ; const p = pts[j - 1]; pts.push([p[0] - Math.sin(a) * len / 5, p[1] + Math.cos(a) * len / 5]); }
      shape(ribbon(pts, 30, 14), { fill: i ? '#c42a72' : '#ff4f9a', lw: 3.2 });
    }
    g.restore();
  },
  frontHair(C, Hh) {
    const { rx, ry, ht } = Hh, ox = ht * rx * .3;
    for (const sd of [-1, 1]) { if (sd * ht > .4) continue; for (let i = 0; i < 3; i++) shape(ellPts(sd * rx * (.9 - i * .06) + ox * .3, -ry * .2 + i * 26, 16, 15, 10), { fill: '#2a1a14', lw: 2.6 }); }
    const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + .12 + i / 12 * (Math.PI - .24); pts.push([Math.cos(a) * rx * 1.1 + ox * .2, Math.sin(a) * ry * 1.12 - 4]); }
    pts.push([rx * .95 + ox * .4, -ry * .3], [rx * .4 + ox, -ry * .5], [-rx * .4 + ox, -ry * .52], [-rx * .95 + ox * .4, -ry * .3]);
    shape(pts, { fill: '#ff4f9a', lw: 4, shade: () => { g.fillStyle = 'rgba(255,240,220,.85)'; for (let i = 0; i < 9; i++) { const x = -rx * .8 + (i % 5) * rx * .4 + ox * .5 + (i > 4 ? rx * .2 : 0), y = -ry * (.75 + (i > 4 ? .25 : 0)); g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); } g.fillStyle = 'rgba(160,20,80,.35)'; g.fillRect(-rx * 1.2, -ry * .55, rx * 2.4, ry * .2); } });
    if (C.P.goggles !== false) {
      const gy = -ry * .88, sep = 33 * (1 - .25 * Math.abs(ht));
      inkLine([[-rx * 1.06 + ox * .2, gy + 6], [rx * 1.04 + ox * .4, gy + 6]], 8, '#5a3a24', .5);
      for (const sd of [-1, 1]) { const cx = ox + sd * sep; shape(ellPts(cx, gy, 22 * (1 - .3 * Math.max(0, sd * ht)), 17, 14), { fill: '#ffc860', lw: 3.2, ink: '#7a5018', shade: () => { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(cx + 6, gy - 5, 6, 4, -.5, 0, TAU); g.fill(); } }); }
    }
  },
};
CAST.mira = { name: 'MIRA', col: '#ff7ab8' };
