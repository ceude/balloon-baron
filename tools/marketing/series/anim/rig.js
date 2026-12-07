/* rig.js: the cast's full-body cartoon rig. person(D, P) draws a character D (cast.js) in pose P at time P.t.
   Local space: the origin is the ground point between the feet, +x is the way the character faces (P.flip mirrors it),
   y points down. A character is about 600 units tall at P.s = 1 (big head, about 3.7 heads tall).

   Pose P (every field optional):
     x, y, s, flip              where, how big, facing left
     turn 0..1                  body view: 0 = front, .55 = three-quarter (default), 1 = profile
     lean, crouch, dy, hipX     torso tilt toward the facing (rad), knees bent (px), body offset, hips shifted
     headTurn -1..1, tilt, nod  head view (+ = toward the facing, - = looking back), roll (rad), nod (px)
     armN / armF                near arm (drawn in front) / far arm (behind the torso): {to: [x, y]} (IK to a local
                                point), or {a, b} (shoulder angle from straight down, + = forward/up; elbow bend), bend ±1
     handN / handF              rest | open | point | fist | grip | palm
     footN / footF              [x, y] ankle targets (ground y = 0); toeN/toeF heel-lift angle; legs: false hides legs
     F                          face: act() output (browY, browA, lid, lidLow, smile, asym, jaw, wide, round, teeth,
                                tongue, lookX, lookY, blush, tear, sweat) plus blink
     talk                       viseme (visemeAt) or null
     vx, wind                   body speed (px/s, for follow-through) and the wind (-1..1, + = toward screen right)
     part                       'all' (default) | 'body' (no near arm) | 'arm' (near arm only: hands over a basket rim)
   Rig conventions (ANIMATION_GUIDE.md, opuscar TECHNIQUE.md §10): one outline per limb (no puppet seams), eyes lead the
   head, parts settle on springs after the body, both arms never mirror each other. */

/* two-bone IK: from A to target T with bone lengths l1, l2; bend ±1 picks the side the joint goes. Returns [joint, end] */
function ik2(A, T, l1, l2, bend) {
  let dx = T[0] - A[0], dy = T[1] - A[1], d = Math.hypot(dx, dy);
  const dmax = l1 + l2 - .5; if (d > dmax) { dx *= dmax / d; dy *= dmax / d; d = dmax; }
  d = Math.max(d, Math.abs(l1 - l2) + 1);
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), an = a + bend * b;
  return [[A[0] + Math.cos(an) * l1, A[1] + Math.sin(an) * l1], [A[0] + dx, A[1] + dy]];
}
/* points along A-J-E with the joint rounded (so one ribbon outline bends like a limb, not a hinge) */
function limbPts(A, J, E, n = 4) {
  const P = [];
  for (let i = 0; i <= n; i++) { const k = i / n; P.push(mix2(A, J, k * .86)); }
  P.push(mix2(J, mix2(A, J, .9), .5)); P.push(J); P.push(mix2(J, E, .1));
  for (let i = 1; i <= n; i++) { const k = i / n; P.push(mix2(mix2(J, E, .14), E, k)); }
  return P;
}

/* ---------- emotions: face targets, blended by act() with anticipation, a take and overshoot ---------- */
const EMO = {
  neutral:    { browY: 0, browA: 0, lid: .12, lidLow: 0, smile: .08 },
  warm:       { browY: .25, browA: .15, lid: .12, lidLow: .25, smile: .6 },
  happy:      { browY: .35, browA: .1, lid: .05, lidLow: .38, smile: .9 },
  proud:      { browY: .35, browA: -.05, lid: .18, lidLow: .15, smile: .65 },
  dreamy:     { browY: .3, browA: .25, lid: .3, lidLow: .3, smile: .55 },
  hopeful:    { browY: .45, browA: .35, lid: .05, lidLow: .1, smile: .45 },
  impressed:  { browY: .75, browA: .25, lid: -.05, lidLow: 0, smile: .25, round: .3 },
  worried:    { browY: .45, browA: .75, lid: .08, lidLow: 0, smile: -.3 },
  shock:      { browY: 1, browA: .35, lid: -.18, lidLow: 0, smile: -.25, jaw: .35, round: .6 },
  hurt:       { browY: .25, browA: .85, lid: .16, lidLow: .05, smile: -.45 },
  sad:        { browY: .1, browA: 1, lid: .28, lidLow: 0, smile: -.65 },
  sorry:      { browY: .35, browA: .85, lid: .16, lidLow: .08, smile: .12 },
  torn:       { browY: .35, browA: .7, lid: .1, lidLow: .05, smile: -.12 },
  determined: { browY: -.4, browA: -.65, lid: .28, lidLow: .22, smile: -.05 },
  fierce:     { browY: -.5, browA: -.85, lid: .3, lidLow: .3, smile: .2 },
  smug:       { browY: .1, browA: -.25, lid: .5, lidLow: .18, smile: .65, asym: .7 },
  laugh:      { browY: .5, browA: .2, lid: .45, lidLow: .65, smile: 1, jaw: .55 },
  charming:   { browY: .35, browA: .05, lid: .38, lidLow: .2, smile: .75, asym: .4 },
};
const FACE0 = { browY: 0, browA: 0, lid: .12, lidLow: 0, smile: 0, asym: 0, jaw: 0, round: 0, lookX: 0, lookY: 0, blush: 0, tear: 0, sweat: 0 };
/* act(t, keys): keys = [[t0, 'emotion', {overrides: lookX, lookY, blush, tear, take, ...}], ...] in shot time.
   Around every change: a squint just before (anticipation), the new face swapped under it, a take (the head jerks and
   springs back) sized by take, brows overshoot and settle. Returns the face plus nod/tilt/dy for the head. */
function act(t, keys) {
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = keys[i], prev = keys[Math.max(0, i - 1)];
  const A = { ...FACE0, ...EMO[prev[1]], ...(prev[2] || {}) }, B = { ...FACE0, ...EMO[cur[1]], ...(cur[2] || {}) };
  const t0 = cur[0], k = i === 0 ? 1 : backOut(seg(t, t0, t0 + .3), 1.3);
  const F = {}; for (const key in FACE0) F[key] = lerp(A[key] ?? 0, B[key] ?? 0, key === 'lookX' || key === 'lookY' ? ease(seg(t, t0 - .06, t0 + .18)) : k);
  /* anticipation: squint before the next change */
  const nxt = keys[i + 1]; let squint = 0;
  if (nxt && nxt[1] !== cur[1]) squint = .3 * ease(seg(t, nxt[0] - .12, nxt[0]));
  if (i > 0 && cur[1] !== prev[1]) squint = Math.max(squint, .3 * (1 - ease(seg(t, t0, t0 + .12))));
  F.lid = clamp(F.lid + squint, -.3, 1);
  const tk = (cur[2] && cur[2].take != null) ? cur[2].take : 1;
  F.nod = i > 0 ? -7 * tk * spring(t, t0, 7, 15) : 0;
  F.tilt = i > 0 ? .03 * tk * spring(t, t0 + .03, 6, 13) : 0;
  /* a blink lands on most changes (eyes lead the thought) */
  F.forceBlink = keys.filter(q => q[0] > 0 && !(q[2] && q[2].noBlink)).map(q => q[0] - .05);
  return F;
}
/* blinks: about every 3 s on the character's own rhythm, plus the forced ones from act(). 0 open .. 1 shut */
function blinkAt(t, seed, forced = []) {
  const shape = d => d < 0 || d > .17 ? 0 : d < .05 ? d / .05 : d < .08 ? 1 : 1 - (d - .08) / .09;
  let b = 0; const per = 3.1, n = Math.floor((t + seed * 1.37) / per);
  for (let j = n - 1; j <= n; j++) { const tb = j * per - seed * 1.37 + .4 + hash(j * 7.3 + seed) * 1.9; b = Math.max(b, shape(t - tb)); if (hash(j * 3.1 + seed) > .8) b = Math.max(b, shape(t - tb - .26)); }
  for (const f of forced) b = Math.max(b, shape(t - f));
  return b;
}

/* ---------- lip sync: phonemes (tts.py voice.json, exact Kokoro durations) to visemes ---------- */
const VIS = {
  rest: { jaw: 0, wide: 0, round: 0, teeth: 0, tongue: 0 },
  M:    { jaw: 0, wide: -.1, round: 0, teeth: 0, tongue: 0, press: 1 },
  F:    { jaw: .1, wide: .2, round: 0, teeth: 1, tongue: 0, bite: 1 },
  TH:   { jaw: .22, wide: .2, round: 0, teeth: .8, tongue: 1 },
  T:    { jaw: .26, wide: .25, round: 0, teeth: .7, tongue: .5 },
  S:    { jaw: .12, wide: .55, round: 0, teeth: 1, tongue: 0 },
  SH:   { jaw: .18, wide: -.2, round: .55, teeth: 1, tongue: 0 },
  K:    { jaw: .32, wide: .2, round: 0, teeth: .3, tongue: .3 },
  R:    { jaw: .25, wide: -.1, round: .5, teeth: .3, tongue: 0 },
  W:    { jaw: .14, wide: -.5, round: 1, teeth: 0, tongue: 0 },
  U:    { jaw: .24, wide: -.45, round: .9, teeth: 0, tongue: 0 },
  O:    { jaw: .52, wide: -.25, round: .75, teeth: .2, tongue: 0 },
  A:    { jaw: .85, wide: .25, round: 0, teeth: .5, tongue: .25 },
  AH:   { jaw: .45, wide: .15, round: 0, teeth: .4, tongue: .2 },
  E:    { jaw: .48, wide: .55, round: 0, teeth: .7, tongue: .2 },
  I:    { jaw: .26, wide: .8, round: 0, teeth: .9, tongue: 0 },
};
const PH2V = {};
'pbm'.split('').forEach(c => PH2V[c] = 'M'); 'fv'.split('').forEach(c => PH2V[c] = 'F'); 'θð'.split('').forEach(c => PH2V[c] = 'TH');
'tdnlɾ'.split('').forEach(c => PH2V[c] = 'T'); 'szʦ'.split('').forEach(c => PH2V[c] = 'S'); 'ʃʒʧʤ'.split('').forEach(c => PH2V[c] = 'SH');
'kɡgŋhçx'.split('').forEach(c => PH2V[c] = 'K'); 'jʲ'.split('').forEach(c => PH2V[c] = 'I'); 'ɹrɚɝɜ'.split('').forEach(c => PH2V[c] = 'R'); 'w'.split('').forEach(c => PH2V[c] = 'W');
'uʊ'.split('').forEach(c => PH2V[c] = 'U'); 'oɔɒ'.split('').forEach(c => PH2V[c] = 'O'); 'ɑaæʌɐ'.split('').forEach(c => PH2V[c] = 'A');
'əᵊ'.split('').forEach(c => PH2V[c] = 'AH'); 'ɛe'.split('').forEach(c => PH2V[c] = 'E'); 'iɪ'.split('').forEach(c => PH2V[c] = 'I');
let VOICE = {}, LINES = [];
const VSEG = {};
/* a line's phonemes as viseme segments: stress marks join the next sound, length marks extend the last, short word gaps
   are shared by their neighbours, punctuation shuts the mouth */
function visSegs(id) {
  if (VSEG[id]) return VSEG[id];
  const out = [], ph = (VOICE[id] && VOICE[id].ph) || [];
  let pendingStart = null;
  for (let i = 0; i < ph.length; i++) {
    const [c, s, e] = ph[i];
    if (c === 'ˈ' || c === 'ˌ') { if (pendingStart == null) pendingStart = s; continue; }
    if (c === 'ː') { if (out.length) out[out.length - 1].e = e; continue; }
    if (c === ' ' && e - s < .09) { if (out.length) out[out.length - 1].e = (s + e) / 2; pendingStart = (s + e) / 2; continue; }
    const v = PH2V[c] || 'rest';
    out.push({ s: pendingStart != null ? pendingStart : s, e, v }); pendingStart = null;
  }
  return (VSEG[id] = out);
}
/* the mouth of `who` at time t (s, film time): a blended viseme, or null when they aren't speaking */
function visemeAt(who, t, mute = false) {
  if (mute) return null;
  for (const L of LINES) {
    if (L.who !== who || !VOICE[L.id]) continue;
    const ts = L.at / FPS, v = VOICE[L.id], lt = onTwos(t) - ts;
    if (lt < -.04 || lt > v.dur + .06) continue;
    const S = visSegs(L.id); if (!S.length) return null;
    let j = 0; while (j + 1 < S.length && lt >= S[j + 1].s) j++;
    const a = S[j], b = S[j + 1], A = VIS[a.v];
    let k = 0; if (b) k = ease(seg(lt, lerp(a.s, a.e, .55), b.s + .02));
    const B = b ? VIS[b.v] : VIS.rest, out = {};
    for (const key of ['jaw', 'wide', 'round', 'teeth', 'tongue']) out[key] = lerp(A[key], B[key], k);
    out.press = lerp(A.press || 0, B.press || 0, k); out.bite = lerp(A.bite || 0, B.bite || 0, k);
    if (lt < 0 || lt > a.e && !b) { out.jaw *= .3; }
    const env = v.env[clamp(Math.floor(lt * FPS), 0, v.env.length - 1)] || 0;
    out.jaw *= clamp(.55 + .75 * env, .4, 1.25);
    out.energy = env;
    return out;
  }
  return null;
}
/* is `who` speaking at t (for gestures that beat on their stresses): the loudness 0..1 */
function speakingAt(who, t) {
  for (const L of LINES) { if (L.who !== who || !VOICE[L.id]) continue; const lt = t - L.at / FPS, v = VOICE[L.id]; if (lt >= 0 && lt <= v.dur) return v.env[Math.floor(lt * FPS)] || 0; }
  return 0;
}

/* ---------- the person ---------- */
function person(D, P) {
  const t = P.t, s = P.s ?? 1, flip = P.flip ? -1 : 1, part = P.part || 'all';
  const k = clamp(P.turn ?? .55), F = { ...FACE0, ...(P.F || {}) }, wind = (P.wind ?? .3) * flip, vx = (P.vx || 0) * flip;
  const breath = Math.sin(TAU * t / 3.6 + D.seed * 2), br = breath * (P.breath ?? 1);
  g.save(); g.translate(P.x, P.y); g.scale(flip * s, s);
  const legLen = D.thigh + D.shin, hipY = -(legLen + D.ankle) + (P.crouch || 0) + (P.dy || 0);
  const hip = [P.hipX || 0, hipY], lean = P.lean || 0;
  const torsoL = D.torso * (1 + .012 * br);
  const neck = add2(hip, rot2([0, -torsoL], lean));
  const ax = p => add2(hip, rot2(p, lean));                          /* torso frame → local */
  const front = lerp(1, .72, k) * D.sw, back = lerp(1, .5, k) * D.sw;
  const shN = ax([-back * .86, -torsoL * .9 - br * 1.5]), shF = ax([front * .62, -torsoL * .9 - br * 1.5]);
  const C = { t, k, F, wind, vx, br, hip, neck, lean, ax, front, back, torsoL, P, D };
  const sub = key => boilSeed(D.id + key + (P.boilKey || ''));

  /* far arm and far leg, darker, behind */
  if (part !== 'arm') {
    if (D.behind) { sub('behind'); D.behind(C); }
    if (P.legs !== false) {
      const hipN = ax([-D.hw * lerp(.72, .18, k), 0]), hipF = ax([D.hw * lerp(.72, .3, k), 0]);
      const fN = P.footN || [-D.hw * lerp(.85, .2, k) - 4, 0], fF = P.footF || [D.hw * lerp(.85, .35, k) + 10, 0];
      sub('legF'); leg(D, C, hipF, fF, P.toeF || 0, true);
      sub('legN'); leg(D, C, hipN, fN, P.toeN || 0, false);
    }
    if (D.skirt) { sub('skirt'); D.skirt(C); }
    if (D.backHair && !P.back) { sub('hairB'); D.backHair(C, headFrame(D, C)); }
    sub('armF'); arm(D, C, shF, P.armF || { a: .12, b: .25 }, P.handF || 'rest', true);
    if (D.scarf && !scarfNear(D, P)) { sub('scarfEnd'); scarfEnd(D, C, false); }
    sub('torso'); torso(D, C);
    sub('head'); head(D, C);
    if (D.scarf && scarfNear(D, P)) { sub('scarfEnd'); scarfEnd(D, C, true); }
  }
  if (part !== 'body') { sub('armN'); arm(D, C, shN, P.armN || { a: -.08, b: .2 }, P.handN || 'rest', false); }
  g.restore();
  return C;
}
function scarfNear(D, P) { return (D.scarf.side === 'right') === !P.flip; }

function leg(D, C, H0, foot, toe, far) {
  const [knee, ank] = ik2(H0, [foot[0], foot[1] - D.ankle], D.thigh, D.shin, -1);
  const col = far ? D.c.trousersSh : D.c.trousers;
  shape(ribbon(limbPts(H0, knee, ank), D.legW, D.legW * .74), { fill: col, lw: 3.6, shade: () => { g.fillStyle = rgba(D.c.trousersSh, far ? 0 : .55); g.fillRect(H0[0] - 60, H0[1] - 20, 40, 400); } });
  /* the boot: heel at the ankle, toe forward; toe > 0 lifts the heel (a step, tiptoe) */
  g.save(); g.translate(ank[0], ank[1]); g.rotate(-toe);
  const L = D.footL, bc = far ? mixCol(D.c.boots, '#000000', .25) : D.c.boots;
  shape([[-16, -16], [12, -18], [16, -4], [L * .7, 2], [L, 10], [L - 2, D.ankle - 2], [-18, D.ankle - 2], [-20, 4]], { fill: bc, lw: 3.4,
    shade: () => { g.fillStyle = rgba('#000000', .35); g.fillRect(-30, D.ankle - 8, L + 40, 12); g.fillStyle = rgba('#ffe6c0', .22); g.fillRect(L * .35, -2, 14, 8); } });
  g.restore();
}

function arm(D, C, sh, A, hand, far) {
  let el, wr;
  if (A.to) { const tgt = A.to; [el, wr] = ik2(sh, tgt, D.upper, D.fore, A.bend ?? 1); }
  else {
    const a0 = (A.a ?? 0) + C.lean, b0 = A.b ?? .2;
    el = add2(sh, rot2([0, D.upper], -a0)); wr = add2(el, rot2([0, D.fore], -a0 - b0));
  }
  const col = far ? D.c.jacketSh : D.c.jacket;
  shape(ribbon(limbPts(sh, el, wr), D.armW, D.armW * .78), { fill: col, lw: 3.6,
    shade: () => { if (!far) { g.fillStyle = rgba(D.c.jacketLt || '#ffffff', .25); const m = mix2(sh, el, .5); g.beginPath(); g.ellipse(m[0] + 10, m[1], 8, 40, 0, 0, TAU); g.fill(); } } });
  /* cuff */
  const dir = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
  g.save(); g.translate(wr[0], wr[1]); g.rotate(dir);
  if (D.cuff) shape(rrPts(-10, -D.armW * .42, 14, D.armW * .84, 5), { fill: far ? mixCol(D.cuff, '#000000', .2) : D.cuff, lw: 3 });
  handShape(D, hand, far, A.handRot || 0);
  g.restore();
  return { el, wr };
}
/* hands in wrist space: +x runs along the forearm */
function handShape(D, kind, far, extraRot) {
  const sk = far ? D.c.skinSh : D.c.skin, sh = D.c.skinSh, r = D.handR;
  g.rotate(extraRot);
  const finger = (x0, y0, ang, len, w = r * .42) => { const p = [[x0, y0], [x0 + Math.cos(ang) * len * .5, y0 + Math.sin(ang) * len * .5], [x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len]]; shape(ribbon(p, w, w * .85), { fill: sk, lw: 2.6 }); };
  const palm = (rx, ry, x = r * .9) => shape(ellPts(x, 0, rx, ry, 14), { fill: sk, lw: 3, shade: () => { g.fillStyle = rgba(sh, .5); g.fillRect(x - rx, ry * .35, rx * 2, ry); } });
  if (kind === 'open' || kind === 'palm') {
    const spread = kind === 'palm' ? .3 : .22;
    for (let i = 0; i < 4; i++) finger(r * 1.3, (i - 1.5) * r * .36, (i - 1.5) * spread, r * 1.15);
    finger(r * .6, -r * .7, -1.1, r * .9, r * .45);
    palm(r * .95, r * .85);
  } else if (kind === 'point') {
    finger(r * 1.3, -r * .25, -.05, r * 1.5, r * .4);
    palm(r * .9, r * .8);
    inkLine([[r * 1.2, r * .1], [r * 1.5, r * .45]], 2, INK, .5);
  } else if (kind === 'fist' || kind === 'grip') {
    palm(r * .95, kind === 'grip' ? r * .7 : r * .85);
    for (let i = 0; i < 3; i++) inkLine([[r * 1.45, (i - 1) * r * .38], [r * 1.85, (i - 1) * r * .38 + 2]], 2, INK, .4);
    finger(r * .5, -r * .65, -.4, r * .7, r * .42);
  } else {                                       /* rest: a relaxed cupped hand */
    for (let i = 0; i < 3; i++) finger(r * 1.2, (i - 1) * r * .36, .35 + i * .12, r * 1.0);
    palm(r * .95, r * .82);
    finger(r * .55, -r * .7, -.6, r * .75, r * .42);
  }
}

function torso(D, C) {
  const { k, ax, front, back, torsoL, br } = C, hem = D.hem;
  const shoulderY = -torsoL * .93 - br * 1.5;
  const pts = [
    [-D.hw - 4, hem], [-D.hw * .5, hem + 4], [D.hw * .4 + D.belly * k, hem + 4], [D.hw + 6 + D.belly * k, hem],
    [D.hw + 4 + D.belly * k * 1.2, -torsoL * .3], [front + 4 + D.chest * k, -torsoL * .62],
    [front * .95, shoulderY + 6], [front * .55, shoulderY - 4], [-back * .5, shoulderY - 4], [-back * 1.02, shoulderY + 8],
    [-back * .98, -torsoL * .55], [-D.hw - 2, -torsoL * .2]];
  const P = pts.map(ax);
  shape(P, { fill: D.c.jacket, lw: 4.2, shade: () => {
    /* the shadow side (away from the sunrise on the right of the frame) and a warm rim on the lit edge */
    g.fillStyle = rgba(D.c.jacketSh, .55); g.beginPath(); const a = ax([-back * 1.1, shoulderY - 10]), b = ax([-back * .35, shoulderY]), c = ax([-D.hw * .2, hem + 10]), d = ax([-D.hw - 20, hem + 10]);
    g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.quadraticCurveTo(...ax([-back * .55, -torsoL * .4]), c[0], c[1]); g.lineTo(d[0], d[1]); g.fill();
    g.fillStyle = rgba(D.c.jacketSh, .35); const hm = ax([0, hem - 18]); g.fillRect(hm[0] - 200, hm[1], 400, 40);
  } });
  if (D.torsoDetail && !C.P.back) D.torsoDetail(C);
}

/* the head frame: centre, radii and view, shared by the hair, face and props on the head */
function headFrame(D, C) {
  const P = C.P, F = C.F;
  const ht = clamp(P.headTurn ?? C.k * .8, -1, 1);
  const tilt = (P.tilt || 0) + (F.tilt || 0) + C.lean * .4;
  const nod = (P.nod || 0) + (F.nod || 0);
  const base = add2(C.neck, rot2([0, -D.neckL + nod], C.lean));
  const cen = add2(base, rot2([ht * 4, -D.ry * .78], tilt));
  return { cen, tilt, ht, rx: D.rx, ry: D.ry, base, t: C.t, wind: C.wind, vx: C.vx, F };
}
function head(D, C) {
  const Hh = headFrame(D, C), { cen, tilt, ht, rx, ry } = Hh, F = C.F, P = C.P;
  /* neck */
  shape(ribbon([C.neck, mix2(C.neck, Hh.base, .5), add2(Hh.base, rot2([0, -6], tilt))], D.neckW, D.neckW * .9), { fill: D.c.skinSh, lw: 3.4 });
  if (D.neckwear) D.neckwear(C, Hh);
  g.save(); g.translate(cen[0], cen[1]); g.rotate(tilt);
  /* the skull and jaw: an egg whose chin follows the turn */
  const hp = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, sn = Math.sin(a), cs = Math.cos(a); let x = cs * rx, y = sn * ry; if (sn > 0) { x *= 1 - D.jaw * sn * sn; x += ht * rx * .16 * sn; y *= 1 + .04 * sn; } else x -= ht * rx * .05 * (-sn); hp.push([x, y]); }
  /* ears (on the side that turns toward us), under the hair */
  for (const sd of [-1, 1]) { if (sd * ht > .3) continue; const ex = sd * rx * .93 + ht * rx * .3, ey = ry * .08; earShape(D, ex, ey, sd, ht); }
  shape(hp, { fill: D.c.skin, lw: 4.2, shade: () => {
    { const gr = g.createLinearGradient(-rx * 1.1, 0, -rx * .1 + ht * rx * .3, 0); gr.addColorStop(0, rgba(D.c.skinSh, .55)); gr.addColorStop(.6, rgba(D.c.skinSh, .18)); gr.addColorStop(1, rgba(D.c.skinSh, 0)); g.fillStyle = gr; g.fillRect(-rx * 1.2, -ry * 1.2, rx * 1.4, ry * 2.4); g.fillStyle = rgba(D.c.skinSh, .35); g.beginPath(); g.ellipse(ht * rx * .2, ry * .95, rx * .7, ry * .18, 0, 0, TAU); g.fill(); }
    g.fillStyle = rgba('#ffe2b8', .35); g.beginPath(); g.ellipse(rx * 1.02, -ry * .05, rx * .2, ry * .8, 0, 0, TAU); g.fill();
    if (F.blush > 0 || D.cheek) { const bl = Math.max(F.blush, D.cheek || 0); for (const sd of [-1, 1]) { const x = ht * rx * .48 + sd * rx * .48 * (1 - .3 * Math.max(0, sd * ht)); g.fillStyle = rgba('#ff7a6a', .3 * bl); g.beginPath(); g.ellipse(x, ry * .3, rx * .17, ry * .1, 0, 0, TAU); g.fill(); } }
  } });
  if (P.back) {
    /* seen from behind (over-the-shoulder shots): ears at the sides, the hair over the back of the head */
    for (const sd of [-1, 1]) earShape(D, sd * rx * .95, ry * .1, sd, 0);
    boilSeed(D.id + 'hairBk'); D.backHead(C, Hh);
  } else {
    for (const sd of [-1, 1]) { if (sd * ht > .3) continue; const ex = sd * rx * .93 + ht * rx * .3; if (Math.abs(ex) < rx * .8) earShape(D, ex, ry * .08, sd, ht, true); }
    face(D, Hh, F, P);
    if (D.frontHair) { boilSeed(D.id + 'hairF'); D.frontHair(C, Hh); }
  }
  g.restore();
}
function earShape(D, x, y, sd, ht, inner) {
  const w = D.rx * .16, h = D.ry * .2;
  shape(ellPts(x, y, w * (1 - .3 * Math.abs(ht)), h, 12), { fill: D.c.skin, lw: 3.2, shade: () => { g.fillStyle = rgba(D.c.skinSh, .7); g.beginPath(); g.ellipse(x, y + 2, w * .45, h * .55, 0, 0, TAU); g.fill(); } });
  if (D.earring) D.earring(x, y + h * .9);
}

/* ---------- the face ---------- */
function face(D, Hh, F, P) {
  const { rx, ry, ht } = Hh, t = Hh.t;
  const fx = ht * rx * .5;
  const blink = Math.max(P.blink ?? blinkAt(t, D.seed, F.forceBlink || []), 0);
  const E = D.eye;
  for (const sd of [-1, 1]) {
    const far = sd * ht > 0, squash = 1 - .42 * Math.max(0, sd * ht);
    const ex = fx + sd * E.sep * (1 - .32 * Math.abs(ht)) * (1 - .12 * Math.max(0, sd * ht)), ey = E.y;
    const asymLid = F.asym ? F.asym * (sd > 0 ? -.18 : .12) : 0;
    eye(D, ex, ey, E.rx * squash, E.ry, sd, F, clamp(Math.max(blink, F.lid + (D.lid0 || 0) + asymLid), -.3, 1), F.lidLow);
  }
  /* brows */
  for (const sd of [-1, 1]) {
    const squash = 1 - .42 * Math.max(0, sd * ht), ex = fx + sd * E.sep * (1 - .32 * Math.abs(ht)) * (1 - .12 * Math.max(0, sd * ht));
    const asym = F.asym ? F.asym * (sd > 0 ? 9 : -4) : 0;
    const by = E.y - E.ry - D.brow.gap - F.browY * 14 - asym, inner = ex - sd * E.rx * .9 * squash, outer = ex + sd * E.rx * 1.05 * squash;
    const ia = F.browA * 17, oa = -F.browA * 5;
    const pts = [[inner, by - ia], [(inner + outer) / 2, by - 5 - F.browY * 2 - ia * .3], [outer, by + 3 - oa]];
    shape(ribbon(pts, D.brow.w * 1.1, D.brow.w * .6), { fill: D.brow.col, lw: 2, ink: D.brow.col });
  }
  if (D.nose) D.nose(fx + ht * rx * .2, D.noseY, ht);
  if (D.faceDetail) D.faceDetail(fx, Hh, F);
  mouth(D, fx + ht * rx * .1, D.mouthY, F, P.talk, ht);
  if (D.mouthDetail) D.mouthDetail(fx + ht * rx * .1, D.mouthY, F, P.talk, ht);
  if (F.tear > 0) for (const sd of [-1, 1]) {
    if (sd * ht > .3) continue; const ex = fx + sd * E.sep * (1 - .32 * Math.abs(ht));
    const ty = E.y + E.ry * .9 + F.tear * 30 * (sd < 0 ? 1 : .6);
    g.save(); g.globalAlpha = clamp(F.tear * 2); shape([[ex - 5, ty - 10], [ex + 5, ty - 10], [ex + 7, ty + 6], [ex, ty + 12], [ex - 7, ty + 6]], { fill: '#bfe8ff', lw: 2, ink: '#5a8ab0' }); g.restore();
  }
  if (F.sweat > 0) { const x = fx + rx * .8, y = -ry * .35 + F.sweat * 10; g.save(); g.globalAlpha = clamp(F.sweat * 2); shape([[x, y - 16], [x + 8, y + 4], [x, y + 12], [x - 8, y + 4]], { fill: '#cfeeff', lw: 2.4, ink: '#4a7aa0' }); g.restore(); }
}
function eye(D, x, y, rx, ry, sd, F, lid, lidLow) {
  const E = D.eye, sc = D.c.sclera || '#fffaf0';
  if (lid > .96) { inkLine([[x - rx * 1.05, y + 2], [x, y + ry * .38], [x + rx * 1.05, y + 2]], D.lash || 4.4, INK, .4); return; }
  const pts = boilPts(ellPts(x, y, rx, ry, 18), .6), path = smoothPath(pts);
  g.fillStyle = sc; g.fill(path);
  g.save(); g.clip(path);
  const lx = clamp(F.lookX, -1, 1) * rx * .42, ly = clamp(F.lookY, -1, 1) * ry * .35;
  const ir = E.iris * Math.min(rx / E.rx, 1.1);
  g.fillStyle = E.col; g.beginPath(); g.ellipse(x + lx, y + ly + 2, ir * .92, E.iris, 0, 0, TAU); g.fill();
  g.fillStyle = mixCol(E.col, '#000000', .45); g.beginPath(); g.ellipse(x + lx, y + ly + 2 - E.iris * .45, ir * .9, E.iris * .5, 0, 0, TAU); g.fill();
  g.fillStyle = '#1a0f14'; g.beginPath(); g.ellipse(x + lx, y + ly + 2, ir * .45, E.iris * .5, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x + lx + ir * .32, y + ly - E.iris * .3, ir * .24, E.iris * .22, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(x + lx - ir * .25, y + ly + E.iris * .35, ir * .1, E.iris * .09, 0, 0, TAU); g.fill();
  g.restore();
  /* the outline only where the eye is open: lids cover the rest */
  const L = clamp(lid, -.3, 1), ly0 = y - ry + 2 * ry * Math.max(0, L), lowY = y + ry - 2 * ry * clamp(lidLow, 0, .7) * .55;
  g.save(); g.beginPath(); g.rect(x - rx * 2, ly0 + 1, rx * 4, Math.max(0, lowY - ly0 - 1)); g.clip(); inkPath(path, 3, INK); g.restore();
  /* upper lid: skin from the top down to the lid line; lower lid (cheek squint) from the bottom, both cover the outline */
  g.save(); g.beginPath(); g.ellipse(x, y, rx + 4, ry + 4, 0, 0, TAU); g.clip();
  g.fillStyle = D.c.lid || D.c.skin;
  g.beginPath(); g.moveTo(x - rx - 6, y - ry - 8); g.lineTo(x + rx + 6, y - ry - 8); g.lineTo(x + rx + 6, ly0 + 1); g.quadraticCurveTo(x, ly0 + ry * .25 * Math.max(0, L), x - rx - 6, ly0 + 1); g.fill();
  if (lidLow > .02) { g.fillStyle = D.c.skin; g.beginPath(); g.moveTo(x - rx - 6, y + ry + 8); g.lineTo(x + rx + 6, y + ry + 8); g.lineTo(x + rx + 6, lowY); g.quadraticCurveTo(x, lowY - ry * .3 * lidLow, x - rx - 6, lowY); g.fill(); }
  g.restore();
  /* lash line along the lid */
  const yy = L > 0 ? ly0 : y - ry * (1 + Math.min(0, L) * .2);
  inkLine([[x - rx * 1.08, yy + (L > 0 ? 4 : ry * .45)], [x - rx * .5, yy + (L > 0 ? ry * .14 * L : -1)], [x + rx * .3, yy + (L > 0 ? ry * .2 * L : -2)], [x + rx * 1.1, yy + (L > 0 ? 3 : ry * .4)]], D.lash || 4.4, INK, .5);
  if (D.lashFlick) inkLine([[x + sd * rx * .95, yy + 3], [x + sd * rx * 1.35, yy - 7]], 3.4, INK, .3);
  if (L > .25) inkLine([[x - rx * .7, ly0 - 7], [x + rx * .6, ly0 - 8]], 1.8, rgba(INK, .35), .3);
  if (lidLow > .1) inkLine([[x - rx * .8, lowY + 1], [x, lowY - ry * .3 * lidLow], [x + rx * .8, lowY + 1]], 2, rgba(INK, .55), .3);
}
/* the mouth: rest shape from the emotion (smile -1..1), talking shape from the viseme (jaw, wide, round, teeth, tongue) */
function mouth(D, x, y, F, V, ht) {
  const M = D.mouth, talk = V || { jaw: 0, wide: 0, round: 0, teeth: 0, tongue: 0, press: 0, bite: 0 };
  const smile = F.smile * (V ? .6 : 1), asym = F.asym || 0;
  const jaw = clamp((V ? talk.jaw : 0) + (F.jaw || 0) * (V ? .3 : 1), 0, 1.1);
  const round = clamp((V ? talk.round : 0) + (F.round || 0) * (V ? .2 : 1), 0, 1);
  const wide = V ? talk.wide : 0;
  const w = M.w * (1 + .32 * wide - .42 * round + .12 * Math.max(0, smile)) * (1 - .25 * Math.abs(ht));
  const h = M.h * (jaw * 1.1 + .04), cornerUp = smile * M.w * .35;
  const lc = [x - w / 2, y - cornerUp - asym * 6 + (smile < 0 ? -smile * 6 : 0)], rc = [x + w / 2, y - cornerUp * (1 + asym * .8) - asym * 2];
  if (h < 3.5 && !talk.teeth) {
    /* closed: one line that smiles or frowns */
    const mid = [x, y + smile * M.w * .12 + (talk.press ? 1 : 0)];
    inkLine([lc, [lerp(lc[0], x, .5), lerp(lc[1], mid[1], .7)], mid, [lerp(rc[0], x, .5), lerp(rc[1], mid[1], .7)], rc], M.lw || 4, M.ink || INK, .4);
    if (smile > .4) { inkLine([[lc[0] - 5, lc[1] + 1], [lc[0] - 2, lc[1] - 5]], 2.4, INK, .3); inkLine([[rc[0] + 5, rc[1] + 1], [rc[0] + 2, rc[1] - 5]], 2.4, INK, .3); }
    if (talk.bite) { g.fillStyle = '#fffaf0'; g.fillRect(x - w * .25, y - 1, w * .5, 5 * talk.bite); }
    return;
  }
  /* open: upper lip follows the corners, lower lip drops with the jaw; round shapes pull the corners in */
  const top = y - h * .18 - cornerUp * .2, bot = y + h * (.82 + .1 * round) + smile * M.w * .1;
  const pts = [lc, [lerp(lc[0], x, .45), top - h * .08 * (1 - round)], [x, top - h * .05], [lerp(rc[0], x, .45), top - h * .08 * (1 - round)], rc,
               [lerp(rc[0], x, .3), lerp(rc[1], bot, .75 + .2 * round)], [x, bot], [lerp(lc[0], x, .3), lerp(lc[1], bot, .75 + .2 * round)]];
  const path = shape(pts, { fill: '#5b1d2a', lw: M.lw || 4, boil: .5, ink: M.ink || INK });
  g.save(); g.clip(path);
  if (talk.teeth > .05 || jaw > .2) { g.fillStyle = '#fff8ec'; g.fillRect(x - w, top - h * .3, w * 2, h * (.18 + .25 * (talk.teeth || .3))); if (D.goldTooth) { g.fillStyle = '#ffcc33'; g.fillRect(x + w * .14, top - h * .3, w * .14, h * (.18 + .25 * (talk.teeth || .3))); } }
  if (talk.tongue > .05 || jaw > .35) { g.fillStyle = '#e8707a'; g.beginPath(); g.ellipse(x + w * .05, bot - h * .05, w * .3, h * .32 * Math.max(.5, talk.tongue || .5), 0, 0, TAU); g.fill(); }
  g.restore();
}

/* ---------- moving the body (pure functions of t) ---------- */
/* world point → a character's local space (for IK targets: a hand on a rim, a foot on a step) */
function toLocal(P, wx, wy) { return [(wx - P.x) / (P.s ?? 1) * (P.flip ? -1 : 1), (wy - P.y) / (P.s ?? 1)]; }
/* a walk from x0 to x1 (world px) between t0 and t1: planted feet (each foot is still on the ground through its stance,
   so nothing skates), a body bob, the arms swinging against the legs, a lean into the walk. stride in local units.
   Returns pose fields to spread into person() plus x and vx. run = 1 makes it a run (longer strides, both feet off the
   ground, more lean and bob). */
function walk(t, t0, t1, x0, x1, s = 1, o = {}) {
  const run = o.run || 0, stride = (o.stride || 84) * (1 + run * .6), k = o.easeFn ? o.easeFn(seg(t, t0, t1)) : ease(seg(t, t0, t1));
  const x = lerp(x0, x1, k), d = Math.abs(x - x0) / s, dir = Math.sign(x1 - x0) || 1;
  const dt = 1 / 30, xb = lerp(x0, x1, o.easeFn ? o.easeFn(seg(t - dt, t0, t1)) : ease(seg(t - dt, t0, t1))), vx = (x - xb) / dt;
  const moving = t > t0 && t < t1, amt = moving ? clamp(Math.min(t - t0, t1 - t) / .2) : 0;
  const foot = off => {
    const p = frac(d / (2 * stride) + off);
    if (p < .5) return [lerp(stride / 2, -stride / 2, p / .5), 0, 0];
    const q = (p - .5) / .5; return [lerp(-stride / 2, stride / 2, ease(q)), -(18 + 26 * run) * Math.sin(Math.PI * q), .5 * Math.sin(Math.PI * q) * (1 - q)];
  };
  const fn = foot(0), ff = foot(.5), ph = d / (2 * stride) * TAU;
  const rest = o.rest || [[-14, 0], [22, 0]];
  return {
    x, vx, dir,
    footN: [lerp(rest[0][0], fn[0], amt), fn[1] * amt], footF: [lerp(rest[1][0], ff[0] + 8, amt), ff[1] * amt], toeN: fn[2] * amt, toeF: ff[2] * amt,
    dy: amt * ((4 + 10 * run) * Math.cos(2 * ph) - (6 + 8 * run)),
    lean: amt * (.06 + .16 * run),
    armSwing: amt * Math.sin(ph) * (.45 + .5 * run),
    moving: amt,
  };
}
