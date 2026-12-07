/* ep1-shots.js: the shots of the animated Part 1 (timeline and storyboard in ep1.js). drawFilm(t) picks the shot,
   draws it, then grades it and lays the titles and subtitles over it. Every shot is a pure function of time.
   World: the launch field. Ground line GY, horizon HOR; Leo's patched basket at LBX with his grandfather's balloon above
   it; Leo stands left of it (LEOX), Chloe right of it (CHX); Victor's balloon lands at VBX. */
const GY = 1500, HOR = 1050, LBX = 340, VBX = 1090, LEOX = 150, CHX = 575;
const LB_RIM = GY - 250, VB_RIM = GY - 270;

/* ---------- keyframed poses ---------- */
/* poseKF(t, [[t0, {field: value}], ...]): numbers and [x, y] arrays are eased between the keys that set them; strings
   (hand shapes) switch at their key. A field a key leaves out keeps its last value. */
function poseKF(t, keys, e = easeIO) {
  const out = {}, fields = new Set(); keys.forEach(k => Object.keys(k[1]).forEach(f => fields.add(f)));
  for (const f of fields) {
    const ks = keys.filter(k => k[1][f] !== undefined).map(k => [k[0], k[1][f], k[2]]);
    if (typeof ks[0][1] === 'string' || typeof ks[0][1] === 'boolean') { let v = ks[0][1]; for (const k of ks) if (t >= k[0]) v = k[1]; out[f] = v; }
    else out[f] = kf(t, ks, e);
  }
  return out;
}
/* turn the pose's arm targets ([x, y] local) into rig arms */
function arms(p) { const o = { ...p }; if (Array.isArray(p.armN)) o.armN = { to: p.armN, bend: p.bendN ?? 1 }; if (Array.isArray(p.armF)) o.armF = { to: p.armF, bend: p.bendF ?? 1 }; return o; }
/* a gesture beat: a small up-down accent on the stressed words of a line (secondary action) */
const beat = (t, ts, amt = 1) => ts.reduce((s, x) => s + amt * Math.max(0, spring(t, x, 7, 14)), 0);

/* ---------- Victor's balloon through the story (film time) ---------- */
const V_LAND = 16.2, V_LIFT = 33.65;
function vic(t) {
  let x = VBX, y = GY, burn = .12, rot = 0;
  if (t < V_LAND) { const k = seg(t, 13.45, V_LAND); y = GY - 2700 * Math.pow(1 - k, 2.1); burn = t > 13.7 && t < 15.2 ? .95 : t > 15.55 && t < 16.25 ? .75 : .25; rot = .04 * Math.sin(t * 1.4) * (1 - k); }
  if (t > 32.95 && t < V_LIFT) burn = .85;
  if (t > V_LIFT) { const k = t - V_LIFT; y = GY - 70 * k * k - 25 * k; x = VBX + 30 * k * k; burn = k < 1.5 ? .9 : k < 2.8 ? .45 : .15; rot = -.015 * Math.sin(k * 1.2); }
  burn *= .88 + .12 * Math.sin(t * 37) * Math.sin(t * 23);
  const sq = .06 * spring(t, V_LAND, 5, 22), envDy = 28 * spring(t, V_LAND + .04, 3.2, 8);
  return { x, y, burn, rot, sq, envDy };
}
/* Victor's balloon: envelope, ropes, burner, the back of the basket; inside() draws who stands in it; then the front */
function victorBalloon(t, v, inside, o = {}) {
  setCam(CAM);
  g.save(); g.translate(v.x, v.y); g.rotate(v.rot); g.translate(-v.x, -v.y);
  const my = v.y - 600 + v.envDy;
  balloon('victor', v.x, my, 370, { t, burn: v.burn, key: 'vic', sq: v.sq * .3 });
  ropes(v.x, my, 370 * .22, v.x, v.y - 270, 172, '#2a1a10', 3.4);
  burner(v.x, v.y - 300 + v.envDy * .4, 1.1, v.burn, t);
  basket('victor', v.x, v.y, 1, 'back', { depth: 50 });
  if (inside) inside(v);
  setCam(CAM); g.translate(v.x, v.y); g.rotate(v.rot); g.translate(-v.x, -v.y);
  g.save(); g.translate(v.x, v.y); g.scale(1 + v.sq, 1 - v.sq); g.translate(-v.x, -v.y); basket('victor', v.x, v.y, 1, 'front'); g.restore();
  if (o.after) o.after(v);
  g.restore();
}
/* Leo's grandfather's balloon over his basket (standing, breathing a little in the wind) */
function leoBalloon(t, burn = 0, o = {}) {
  setCam(CAM);
  const sway = .008 * Math.sin(t * .6), my = GY - 625;
  g.save(); g.translate(LBX, GY); g.rotate(sway); g.translate(-LBX, -GY);
  balloon('leo', LBX, my, 300, { t, burn, key: 'leo' });
  ropes(LBX, my, 300 * .22, LBX, LB_RIM, 140, '#3a2418', 3.2);
  /* burner on two rods above the basket */
  inkLine([[LBX - 120, LB_RIM], [LBX - 40, GY - 600]], 4, '#5a5a64', .5); inkLine([[LBX + 120, LB_RIM], [LBX + 40, GY - 600]], 4, '#5a5a64', .5);
  burner(LBX, GY - 590, .95, burn, t);
  if (!o.noBasket) basket('leo', LBX, GY, 1, 'back');
  g.restore();
}
function leoBasketFront(t) { setCam(CAM); const sway = .008 * Math.sin(t * .6); g.save(); g.translate(LBX, GY); g.rotate(sway); g.translate(-LBX, -GY); basket('leo', LBX, GY, 1, 'front'); g.restore(); }

/* ---------- the set ---------- */
const SMUGG_COLS = [['#6a2fa0', '#e8b84a'], ['#4a1a78', '#8a4ac8'], ['#5a2a8a', '#f0c050'], ['#7a3ab0', '#3a1060']];
function setBG(t, S, o = {}) {
  const hs = toScreen(0, HOR)[1];
  sky(S, CAM, t, { sunAt: o.sunAt || [W * .8 - (CAM.x - 700) * .04, Math.min(hs - 130, H * .62) + (o.sunDrop || 0)], rays: o.rays ?? .6, stars: o.stars, sun: o.sun });
  ridge(S, CAM, .1, HOR - 40, 80, .72, 1);
  landRow(S, .2, HOR - 20, .6, .62, 3);
  fleet(S, CAM, t, { n: 22, p: .2, y0: HOR - 900, y1: HOR - 200, x0: -1600, x1: 2800, sc: .9, haze: .6, seed: 1 });
  landRow(S, .4, HOR, .85, .42, 7);
  fleet(S, CAM, t, { n: 10, p: .42, y0: HOR - 1100, y1: HOR - 300, x0: -1200, x1: 2400, sc: 1.4, haze: .38, seed: 2 });
  if (o.smugg) fleetSmugg(S, t, o.smugg);
  landRow(S, .68, HOR + 30, 1.2, .2, 11, true);
  ground(S, CAM, HOR, t, { x0: -900, x1: 2200, wind: o.wind || 0 });
}
/* a row of fairy chimneys standing on its own strip of land (so tilts never open a gap under a layer) */
function landRow(S, p, y, sc, haze, seed, detail = false) {
  setCam(CAM, p); boilSeed('land' + seed);
  g.fillStyle = mixCol(mixCol(S.rock, S.groundFar, .5), S.haze, haze); g.fillRect(-4000, y - 4, 10000, 3000);
  chimneyRow(S, CAM, p, y, sc, haze, -1900, 3100, seed, detail);
}
/* Smugg Air's fleet: purple and gold, high in the sky (seen when the camera tilts up on "flies 120") */
function fleetSmugg(S, t, a) {
  setCam(CAM, .55);
  for (let i = 0; i < 64; i++) {
    const r = j => hash(i * 5.3 + j + 900), x = lerp(-500, 2000, r(0)), y = lerp(-1600, 420, r(1)) - t * 8 * (.5 + r(2)), R = 34 + r(3) * 52 * (1 - r(1) * .4);
    const haze = .04 + .2 * (1 - R / 86);
    g.save(); g.globalAlpha = clamp(a * 1.2 - r(4) * .3);
    balloon(SMUGG_COLS[i % 4].map(c => mixCol(c, S.haze, haze)), x, y, R, { lw: 2.6, boil: .6, key: 's' + i, lit: 1 });
    g.restore();
  }
}
/* dust kicked up by the landing: puffs that grow and fade */
function dust(x, y, t0, t, n = 9, scale = 1) {
  const a = t - t0; if (a < 0 || a > 2.2) return;
  for (let i = 0; i < n; i++) {
    const r = j => hash(i * 3.3 + j + 40), side = i % 2 ? 1 : -1, d = (60 + 260 * r(0)) * easeOut(a / 1.4) * scale, R = (40 + 70 * r(1)) * (.5 + a) * scale;
    boilSeed('dust' + i);
    shape(ellPts(x + side * d, y - 20 - a * (30 + 40 * r(2)) * scale, R, R * .6, 12), { fill: rgba('#e8c8a0', .55 * (1 - a / 2.2)), ink: null, boil: 2 });
  }
}
/* a cast shadow passing over the field (Victor's envelope blocking the sun), screen space */
function shadowSweep(k) { if (k <= 0 || k >= 1) return; screenSpace(); const x = lerp(W + 900, -1400, k); g.fillStyle = lin(x - 700, 0, x + 700, 0, [[0, 'rgba(40,16,60,0)'], [.35, 'rgba(40,16,60,.45)'], [.65, 'rgba(40,16,60,.45)'], [1, 'rgba(40,16,60,0)']]); g.fillRect(0, 0, W, H); }

/* ---------- the characters' performances ---------- */
const LEO_POS = { x: LEOX, y: GY, s: 1 }, CH_POS = { x: CHX, y: GY, s: 1, flip: true };
/* Leo by his basket in the dream (film time) */
function leoDream(t) {
  const P = { ...LEO_POS, t, turn: .45 };
  const rim = toLocal(P, 218, LB_RIM - 8);
  const p = poseKF(t, [
    [4.0, { armN: [-38, -205], armF: [44, -200], handN: 'rest', handF: 'rest', headTurn: .55, tilt: 0, lean: 0 }],
    [4.8, { armN: [rim[0] - 6, rim[1] - 40], handN: 'open' }],
    [5.05, { armN: rim, headTurn: .7, tilt: .12 }],
    [6.15, { armN: rim, tilt: .1, headTurn: .6 }],
    [6.5, { armN: [40, -720], handN: 'point', tilt: -.22, headTurn: .5, armF: [40, -205] }],
    [7.3, { armN: [52, -700], tilt: -.18 }],
    [7.6, { armN: [-210, -470], armF: [200, -500], handN: 'open', handF: 'open', tilt: -.08, lean: -.05, headTurn: .3 }],
    [8.65, { armN: [-235, -520], armF: [225, -540], tilt: -.12, lean: -.07 }],
    [9.3, { armN: [-40, -215], armF: [70, -230], handN: 'rest', handF: 'rest', tilt: .04, lean: 0, headTurn: .75 }],
  ]);
  /* two pats on the rim */
  if (t > 5.05 && t < 6.2) p.armN = [p.armN[0], p.armN[1] - 22 * Math.abs(Math.sin((t - 5.05) * Math.PI / .38)) * (t < 5.85 ? 1 : 0)];
  const F = act(t - 4, [[0, 'warm', { lookX: .5, lookY: .3 }], [1.0, 'dreamy', { lookX: .2, lookY: .7, noBlink: true }], [2.45, 'happy', { lookX: .3, lookY: -.9 }], [3.5, 'proud', { lookX: .1, lookY: -.4 }], [5.25, 'happy', { lookX: .9, lookY: 0 }]]);
  return arms({ ...P, ...p, F, talk: visemeAt('leo', t), dy: -3 * beat(t, [5.9, 6.55, 8.2, 8.65]) });
}
function chloeDream(t) {
  const P = { ...CH_POS, t, turn: .5 };
  const r1 = toLocal(P, 478, LB_RIM - 10), r2 = toLocal(P, 455, LB_RIM - 16);
  const p = poseKF(t, [[4, { armN: r1, armF: r2, handN: 'grip', handF: 'grip', lean: .14, headTurn: .5, tilt: .06, crouch: 6 }], [6.4, { tilt: -.12 }], [7.3, { tilt: .08 }]]);
  const F = act(t - 4, [[0, 'warm', { lookX: .8, lookY: .15 }], [2.5, 'hopeful', { lookX: .5, lookY: -.9 }], [3.4, 'happy', { lookX: .9, lookY: .1, blush: .4 }]]);
  return arms({ ...P, ...p, F, talk: visemeAt('chloe', t), footN: [-6, 0], footF: [34, 0], toeF: .3 });
}
/* Chloe's line and the hand (film time 10..13.2) */
function chloeLine(t) {
  const P = { ...CH_POS, t, turn: .42 };
  const p = poseKF(t, [
    [10.0, { armN: [88, -262], armF: [100, -256], handN: 'grip', handF: 'grip', lean: .14, headTurn: .5, tilt: .05 }],
    [10.45, { armN: [70, -300], armF: [60, -280], lean: .02, tilt: -.03 }],
    [10.8, { armN: [120, -390], handN: 'open', armF: [40, -250], handF: 'rest', lean: .05, tilt: -.05 }],
    [11.15, { armN: [100, -370] }],
    [11.42, { armN: [175, -420], handN: 'point', tilt: .03 }],
    [11.68, { armN: [28, -292], handN: 'open', tilt: -.06, lean: -.02 }],
    [12.05, { armN: [32, -290] }],
    [12.45, { armN: [190, -330], handN: 'open', lean: .1, tilt: .05 }],
    [13.2, { armN: [185, -328], lean: .1, tilt: .07 }],
  ]);
  const F = act(t - 10, [[0, 'happy', { lookX: .8 }], [.35, 'hopeful', { lookX: .9, lookY: .05 }], [1.25, 'warm', { lookX: 1, lookY: .1 }], [2.5, 'happy', { lookX: .7, lookY: .5, blush: .6 }]]);
  return arms({ ...P, ...p, F, talk: visemeAt('chloe', t), footN: [-4, 0], footF: [36, 0], dy: -3 * beat(t, [10.82, 11.45, 11.7]) });
}

/* ---------- the shots (each draws the whole frame) ---------- */
const SHOTS = {};

/* DREAM: wide dawn over the valley, push in on Leo, his basket and Chloe */
SHOTS.dream = (t, lt) => {
  const k = easeIO(seg(lt, 0, 5.9));
  CAM = { x: lerp(560, 370, k), y: lerp(780, 1150, k), z: lerp(.5, 1.08, k), r: 0 };
  const S = SKIES.golden;
  setBG(t, S, { rays: .9 });
  leoBalloon(t, t > 7.4 && t < 8.1 ? .5 * Math.sin(seg(t, 7.4, 8.1) * Math.PI) : 0);
  setCam(CAM); groundShadow(LBX, GY, 170, .3); groundShadow(LEOX, GY, 70, .3); groundShadow(CHX, GY, 66, .3);
  leoBasketFront(t);
  setCam(CAM); person(LEO, leoDream(t));
  setCam(CAM); person(CHLOE, chloeDream(t));
  motes(t, 30, .5, 1);
  grade('#ffb060', .22, 'soft-light');
};

/* CHLOE: closer, over Leo's shoulder: "Then let's build it. You and me." She takes his hand across the basket. */
SHOTS.chloe = (t, lt) => {
  const k = easeIO(seg(lt, 0, 3.2));
  CAM = { x: lerp(520, 540, k), y: lerp(1090, 1070, k), z: lerp(1.75, 1.95, k), r: 0 };
  const S = SKIES.golden;
  layer('bg', () => { setBG(t, S, { rays: .8 }); leoBalloon(t, 0); }, 'blur(5px)');
  setCam(CAM); groundShadow(CHX, GY, 66, .3);
  leoBasketFront(t);
  const C = chloeLine(t);
  setCam(CAM); person(CHLOE, C);
  /* Leo in the foreground (back to us, out of focus): his hand comes up to take hers */
  const hk = easeIO(seg(t, 12.3, 12.75));
  layer('fg', () => {
    screenSpace();
    const lp = { t, x: -40, y: 2620, s: 2.6, turn: .35, back: 1, F: { ...FACE0 }, legs: false, wind: .3, armF: { to: [lerp(60, 250, hk), lerp(-300, -470, hk)] }, handF: 'grip', armN: { a: .1, b: .2 } };
    person(LEO, lp);
  }, 'blur(4px)');
  motes(t, 24, .45, 2);
  grade('#ffb060', .2, 'soft-light');
};

/* ARRIVE: a shadow falls, both look up, Victor's balloon drops in and lands: thud, dust, shake */
SHOTS.arrive = (t, lt) => {
  const v = vic(t), land = seg(t, V_LAND - .4, V_LAND + .6);
  const sh = t > V_LAND ? shakeXY(t, 22 * Math.exp(-5 * (t - V_LAND))) : [0, 0];
  CAM = { x: lerp(600, 680, easeIO(seg(lt, 0, 3.6))) + sh[0], y: lerp(820, 940, easeIO(seg(lt, .6, 3.4))) + sh[1], z: lerp(.6, .55, easeIO(seg(lt, 0, 3.6))), r: .01 * Math.sin(lt * .7) };
  const S = skyMix('golden', 'dawn', .5);
  const wind = lt < .3 ? .3 : lerp(-1.4, -.5, seg(t, 14.5, 17));
  setBG(t, S, { rays: .5, wind });
  leoBalloon(t, 0);
  setCam(CAM); groundShadow(LBX, GY, 170, .3); groundShadow(LEOX, GY, 70, .3); groundShadow(CHX, GY, 66, .3);
  leoBasketFront(t);
  /* both look up as the shadow passes; flinch at the landing */
  const look = seg(t, 13.45, 13.9);
  const Lp = poseKF(t, [[13.2, { headTurn: .75, tilt: .04, armN: [-40, -215], armF: [70, -230], lean: 0 }], [13.9, { headTurn: .5, tilt: -.35, armF: [92, -300] }], [16.1, { tilt: -.1, lean: -.06, armN: [-60, -260] }], [16.6, { tilt: -.05, lean: -.1, armN: [-20, -330], armF: [90, -360] }]]);
  const LF = act(t - 13.2, [[0, 'happy', { lookX: .9 }], [.4, 'worried', { lookX: .6, lookY: -1 }], [3.0, 'shock', { lookX: .9, lookY: -.3 }]]);
  setCam(CAM); person(LEO, arms({ ...LEO_POS, t, turn: .45, ...Lp, F: LF, wind, handN: 'open', handF: 'open', dy: 8 * spring(t, V_LAND, 6, 14) }));
  const Cp = poseKF(t, [[13.2, { headTurn: .5, tilt: .06, lean: .12, armN: [88, -262], armF: [100, -256] }], [13.95, { headTurn: -.55, tilt: -.38, lean: 0, armN: [10, -400], armF: [60, -230] }], [16.1, { headTurn: -.4, tilt: -.15 }], [16.5, { headTurn: .2, tilt: 0, lean: .08, armN: [40, -440] }]]);
  const CF = act(t - 13.2, [[0, 'happy', { lookX: .9 }], [.45, 'worried', { lookX: -.9, lookY: -1 }], [1.6, 'impressed', { lookX: -.8, lookY: -.6 }], [3.0, 'shock', { lookX: -.6, lookY: -.2 }]]);
  setCam(CAM); person(CHLOE, arms({ ...CH_POS, t, turn: .5, ...Cp, F: CF, wind, handN: 'open', handF: 'rest', footN: [-6, 0], footF: [34, 0], x: CHX - 30 * easeOut(seg(t, V_LAND, V_LAND + .5)) }));
  /* Victor's balloon drops in behind them; Victor inside, holding the burner valve */
  victorBalloon(t, v, vv => { setCam(CAM); person(VICTOR, { t, x: vv.x + 30, y: vv.y, s: 1, flip: true, turn: .45, legs: false, F: act(t - 13.2, [[0, 'proud', { lookX: .5, lookY: .7 }]]), armF: { to: [-10, -560] }, handF: 'grip', armN: { to: [70, -300] }, handN: 'grip', headTurn: .45, dy: 6 * spring(t, V_LAND, 5, 14) }); });
  setCam(CAM); dust(v.x, GY, V_LAND, t, 11, 1.3);
  shadowSweep(seg(t, 13.2, 14.6));
  motes(t, 30, .4, 3);
  grade('#ff9a60', .16, 'soft-light'); grade('#4a2a70', .12 + .18 * seg(t, 13.3, 14.4) * (1 - land), 'multiply');
};

/* VICTOR 1: low angle on Victor leaning on his rim: "Cute... basket." */
SHOTS.victor1 = (t, lt) => {
  CAM = { x: lerp(1010, 990, easeIO(seg(lt, 0, 2.3))), y: lerp(1020, 1000, easeIO(seg(lt, 0, 2.3))), z: lerp(1.5, 1.62, easeIO(seg(lt, 0, 2.3))), r: -.025 };
  const S = skyMix('golden', 'dawn', .5);
  layer('bg', () => { setBG(t, S, { rays: .4, sunAt: [W * .88, H * .66] }); leoBalloon(t, 0); }, 'blur(6px)');
  const v = vic(t);
  const p = poseKF(t, [
    [17.0, { lean: .12, headTurn: .55, tilt: .02, armF: [125, -300], handF: 'grip' }],
    [17.4, { tilt: .14, headTurn: .65 }],
    [17.85, { armF: [120, -330] }],
    [18.05, { armF: [230, -380], handF: 'point', tilt: .06 }],
    [18.9, { armF: [215, -370], tilt: .03 }],
    [19.3, { armF: [140, -320], handF: 'grip' }],
  ]);
  const F = act(t - 17, [[0, 'smug', { lookX: .6, lookY: .5 }], [.35, 'smug', { lookX: .85, lookY: .95, take: .4 }], [1.0, 'charming', { lookX: .9, lookY: .7 }], [1.9, 'smug', { lookX: .4, lookY: .4 }]]);
  victorBalloon(t, v, vv => {
    setCam(CAM);
    person(VICTOR, arms({ t, x: vv.x + 20, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...p, F, armN: [118, -282], handN: 'grip', talk: visemeAt('victor', t), dy: -3 * beat(t, [17.39, 17.94]), part: 'body' }));
  }, { after: vv => { setCam(CAM); person(VICTOR, arms({ t, x: vv.x + 20, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...p, F, armN: [118, -282], handN: 'grip', part: 'arm' })); } });
  grade('#ff9a60', .12, 'soft-light'); grade('#5a2a80', .1, 'multiply');
};

/* REACT: close on Leo, looking down at his patched basket */
SHOTS.react = (t, lt) => {
  CAM = { x: LEOX + 30, y: lerp(1015, 1035, easeIO(seg(lt, 0, 1.4))), z: lerp(2.6, 2.85, easeIO(seg(lt, 0, 1.4))), r: .02 };
  const S = skyMix('golden', 'dawn', .5);
  layer('bg', () => { setBG(t, S, { rays: .3 }); leoBalloon(t, 0); }, 'blur(9px)');
  const p = poseKF(t, [[19.33, { headTurn: .7, tilt: -.05, lean: 0, armN: [-40, -215] }], [19.75, { headTurn: .55, tilt: .2, lean: .04 }], [20.73, { tilt: .26, lean: .06 }]]);
  const F = act(t - 19.33, [[0, 'shock', { lookX: .9, lookY: -.1 }], [.35, 'hurt', { lookX: .5, lookY: 1 }]]);
  setCam(CAM); person(LEO, arms({ ...LEO_POS, t, turn: .5, ...p, F, armF: [80, -240] }));
  grade('#ff9a60', .1, 'soft-light'); grade('#3a2a60', .12, 'multiply');
};

/* VICTOR 2: the sweep to the sky full of Smugg Air balloons, then down to his hand held out to Chloe */
SHOTS.victor2 = (t, lt) => {
  const up = easeIO(seg(t, 21.5, 22.6)), down = easeIO(seg(t, 23.15, 24.1));
  const y0 = lerp(1010, -150, up), cy = lerp(y0, 1060, down);
  CAM = { x: lerp(lerp(1000, 900, up), 800, down), y: cy, z: lerp(lerp(1.15, .62, up), 1.3, down), r: lerp(-.02, .015, down) };
  const S = skyMix('golden', 'dawn', .5);
  setBG(t, S, { rays: .5, smugg: up * (1 - down * .6) + .2, sunDrop: 0 });
  leoBalloon(t, 0);
  const v = vic(t);
  const p = poseKF(t, [
    [20.73, { lean: .08, headTurn: .5, tilt: 0, armF: [130, -300], handF: 'grip' }],
    [21.1, { armF: [60, -420] }],
    [21.55, { armF: [-60, -760], handF: 'open', tilt: -.2, headTurn: .2 }],
    [22.9, { armF: [-30, -770], tilt: -.16 }],
    [23.4, { armF: [150, -340], handF: 'open', tilt: .04, headTurn: .55, lean: .14 }],
    [24.3, { armF: [300, -260], handF: 'palm', lean: .26, tilt: .1 }],
    [25.6, { armF: [290, -280], lean: .24 }],
    [25.9, { armF: [180, -560], handF: 'open', tilt: -.05 }],
    [26.67, { armF: [200, -540], tilt: -.03 }],
  ]);
  const F = act(t - 20.73, [[0, 'smug', { lookX: .6, lookY: .3 }], [.8, 'proud', { lookX: .3, lookY: -1 }], [2.7, 'charming', { lookX: 1, lookY: .5 }], [4.2, 'smug', { lookX: 1, lookY: .4 }]]);
  setCam(CAM); groundShadow(CHX, GY, 66, .3);
  victorBalloon(t, v, vv => { setCam(CAM); person(VICTOR, arms({ t, x: vv.x + 20, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...p, F, armN: [118, -282], handN: 'grip', talk: visemeAt('victor', t), dy: -3 * beat(t, [21.12, 21.75, 22.73, 23.5, 24.53, 25.93]), part: 'body' })); },
    { after: vv => { setCam(CAM); person(VICTOR, arms({ t, x: vv.x + 20, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...p, F, armN: [118, -282], handN: 'grip', part: 'arm' })); } });
  setCam(CAM); leoBasketFront(t);
  /* Chloe from behind (over her shoulder), looking up at Victor; she glances back at Leo, then up again */
  const cp = poseKF(t, [[23.0, { tilt: -.2, headTurn: 0 }], [24.9, { tilt: -.1, headTurn: 0 }], [25.15, { tilt: .05, headTurn: -.6 }], [25.9, { headTurn: -.55 }], [26.25, { tilt: -.15, headTurn: 0 }]]);
  setCam(CAM); person(CHLOE, { t, x: CHX + 10, y: GY, s: 1, flip: false, turn: .2, back: 1, F: { ...FACE0 }, armN: { a: .15, b: .4 }, armF: { a: .1, b: .5 }, wind: -.5, ...cp, footN: [-10, 0], footF: [26, 0] });
  grade('#ff9a60', .12, 'soft-light'); grade('#5a2a80', .08, 'multiply');
};

/* SORRY: close on Chloe across the basket, Leo's shoulder in the foreground */
SHOTS.sorry = (t, lt) => {
  CAM = { x: lerp(600, 590, easeIO(seg(lt, 0, 3.3))), y: lerp(1000, 990, easeIO(seg(lt, 0, 3.3))), z: lerp(2.35, 2.6, easeIO(seg(lt, 0, 3.3))), r: 0 };
  const S = skyMix('golden', 'cool', .3);
  layer('bg', () => { setBG(t, S, { rays: .4 }); setCam(CAM); victorBalloon(t, vic(t), null); }, 'blur(9px)');
  const p = poseKF(t, [[26.67, { headTurn: -.1, tilt: -.1, lean: 0, armN: [30, -235], handN: 'rest' }], [27.05, { headTurn: .45, tilt: .06 }], [27.4, { armN: [48, -295], handN: 'rest' }], [28.2, { tilt: .14, headTurn: .35 }], [29.25, { tilt: .02, headTurn: .5 }], [29.9, { armN: [52, -285] }]]);
  const F = act(t - 26.67, [[0, 'torn', { lookX: -.6, lookY: -.3 }], [.35, 'sorry', { lookX: .9, lookY: .1 }], [1.5, 'sad', { lookX: .5, lookY: .9 }], [2.6, 'sorry', { lookX: 1, lookY: 0 }]]);
  setCam(CAM); person(CHLOE, arms({ ...CH_POS, t, turn: .4, ...p, F, armF: [60, -240], talk: visemeAt('chloe', t), wind: -.7, footN: [-4, 0], footF: [30, 0] }));
  layer('fg', () => { screenSpace(); person(LEO, { t, x: -60, y: 3050, s: 3.3, turn: .3, back: 1, F: { ...FACE0 }, legs: false, wind: -.5, armN: { a: .1, b: .2 }, armF: { a: .1, b: .3 } }); }, 'blur(6px)');
  grade('#ffb080', .08, 'soft-light'); grade('#3a3a70', .14, 'multiply');
};

/* HANDS: insert over the rim: her fingers slide out of his */
SHOTS.hands = (t, lt) => {
  CAM = { x: 360, y: 1180, z: 3.4, r: 0 };
  const S = skyMix('golden', 'cool', .4);
  layer('bg', () => { setBG(t, S, { rays: .2 }); }, 'blur(14px)');
  screenSpace();
  const k = easeIO(seg(lt, .3, 1.0)), close = easeOut(seg(lt, .85, 1.2));
  g.save(); g.translate(540, 1000 + 20 * Math.sin(lt * 1.3)); g.scale(4.2, 4.2);
  /* the rim of grandpa's basket under them */
  basket('leo', -60, 245, 1, 'front');
  /* Leo's sleeve from the left, Chloe's from the right */
  boilSeed('hl'); shape(ribbon([[-320, 60], [-200, 30], [-90, 6]], 50, 44), { fill: LEO.c.jacket, lw: 3.6 });
  g.save(); g.translate(-90, 6); g.rotate(-.1); shape(rrPts(-10, -18, 14, 36, 5), { fill: LEO.cuff, lw: 3 }); handShape(LEO, close > .5 ? 'fist' : 'open', false, lerp(0, .25, close)); g.restore();
  const cx = lerp(-38, 130, k), cy = lerp(-6, 20, k);
  boilSeed('hc'); shape(ribbon([[320, 70], [cx + 150, cy + 30], [cx + 50, cy]], 44, 38), { fill: CHLOE.c.jacket, lw: 3.6 });
  g.save(); g.translate(cx + 50, cy); g.rotate(Math.PI + .15); shape(rrPts(-10, -16, 14, 32, 5), { fill: CHLOE.cuff, lw: 3 }); handShape(CHLOE, k > .6 ? 'rest' : 'grip', false, 0); g.restore();
  g.restore();
  grade('#ffb080', .1, 'soft-light'); grade('#3a3a70', .16, 'multiply');
};

/* CLIMB: she walks to the purple basket, takes Victor's hand and climbs in; his burner fires */
SHOTS.climb = (t, lt) => {
  CAM = { x: lerp(820, 960, easeIO(seg(lt, 0, 2.1))), y: lerp(1110, 1090, easeIO(seg(lt, 0, 2.1))), z: lerp(1.1, 1.2, easeIO(seg(lt, 0, 2.1))), r: 0 };
  const S = skyMix('golden', 'cool', .45);
  setBG(t, S, { rays: .3, wind: -.5 });
  leoBalloon(t, 0);
  setCam(CAM); leoBasketFront(t);
  const v = vic(t), wk = walk(t, 31.2, 31.95, CHX, 860, 1, { stride: 80 });
  /* the climb: near foot up onto the rim, both hands on it, hip over, the far leg swings over, she drops inside */
  const c = seg(t, 32.0, 33.15), inside = c > .66;
  const ck = poseKF(c, [[0, { x: 860, lift: 0, lean: .1, crouch: 0 }], [.12, { x: 862, lift: 0, crouch: 30, lean: .3 }], [.35, { x: 880, lift: 120, crouch: 40, lean: .45 }], [.58, { x: 930, lift: 185, crouch: 30, lean: .35 }], [.78, { x: 975, lift: 120, crouch: 10, lean: .15 }], [1, { x: 990, lift: 0, crouch: 0, lean: .05 }]]);
  const vHand = toLocal({ x: v.x + 110, y: v.y, s: 1, flip: true }, wk.x + 70, GY - 400);
  const Vp = poseKF(t, [[31.2, { armF: [200, -380], handF: 'palm', lean: .2 }], [31.95, { armF: [Math.min(300, vHand[0]), -360], lean: .3 }], [32.5, { armF: [150, -330], lean: .1, handF: 'grip' }]]);
  const VF = act(t - 31.2, [[0, 'charming', { lookX: 1, lookY: .4 }], [1.6, 'proud', { lookX: .4, lookY: .2 }]]);
  const Cp = { t, s: 1, flip: false, turn: .5, wind: -.6, vx: wk.vx, F: act(t - 31.2, [[0, 'torn', { lookX: .6, lookY: -.2 }], [.75, 'hopeful', { lookX: .8, lookY: -.1 }], [1.6, 'torn', { lookX: .5, lookY: .5 }]]) };
  const drawChloe = () => {
    if (t < 32.0) { const sw = wk.armSwing; setCam(CAM); person(CHLOE, { ...Cp, ...wk, x: wk.x, y: GY, armN: t > 31.75 ? { to: toLocal({ x: wk.x, y: GY, s: 1 }, wk.x + 75, GY - 400) } : { a: -sw, b: .3 }, handN: t > 31.75 ? 'grip' : 'rest', armF: { a: sw * .8, b: .35 } }); }
    else {
      const P = { ...Cp, x: ck.x, y: GY - ck.lift, legs: !inside, lean: ck.lean, crouch: ck.crouch };
      const rim = toLocal(P, 912, VB_RIM - 2);
      P.footN = inside ? [0, 0] : c < .1 ? [-10, 0] : [rim[0] + 10, rim[1] + 4];
      P.footF = inside ? [20, 0] : c < .4 ? [30, -ck.lift * .2] : [lerp(rim[0] - 30, rim[0] + 90, ease(seg(c, .4, .66))), lerp(rim[1] + 40, rim[1] - 50, ease(seg(c, .4, .66)))];
      P.toeN = c > .1 && !inside ? .3 : 0;
      P.armN = { to: toLocal(P, c < .4 ? 925 : 960, VB_RIM - 8) }; P.handN = 'grip'; P.armF = { to: toLocal(P, c < .4 ? 900 : 940, VB_RIM - 6) }; P.handF = 'grip';
      setCam(CAM); person(CHLOE, P);
    }
  };
  victorBalloon(t, v, vv => {
    setCam(CAM); person(VICTOR, arms({ t, x: vv.x + 110, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...Vp, F: VF, armN: [100, -300], handN: 'grip' }));
    if (inside) drawChloe();
  });
  if (!inside) drawChloe();
  grade('#ffb080', .1, 'soft-light'); grade('#3a3a70', .16, 'multiply');
};

/* LIFT: the purple balloon lifts away with her; Leo runs after it and stops: "Chloe..." (also the hook) */
function liftScene(t, cam, o = {}) {
  CAM = cam;
  const S = skyMix('golden', 'cool', .55 + .2 * seg(t, 33.4, 36.5));
  setBG(t, S, { rays: .25, wind: -.4 });
  leoBalloon(t, 0);
  setCam(CAM); groundShadow(LBX, GY, 170, .28);
  leoBasketFront(t);
  const v = vic(t);
  victorBalloon(t, v, vv => {
    setCam(CAM);
    person(VICTOR, { t, x: vv.x + 100, y: vv.y, s: 1, flip: true, turn: .4, legs: false, F: act(t - 33, [[0, 'smug', { lookX: .5, lookY: .6 }]]), armF: { to: [40 + 30 * Math.sin(t * 9), -600] }, handF: 'open', armN: { to: [-20, -560] }, handN: 'grip', headTurn: .3 });
    person(CHLOE, { t, x: vv.x - 70, y: vv.y, s: 1, flip: true, turn: .5, legs: false, F: act(t - 33, [[0, 'sad', { lookX: .6, lookY: .9 }]]), headTurn: .6, tilt: .18, lean: .15, armN: { to: [120, -268] }, handN: 'grip', armF: { to: [110, -262] }, handF: 'grip', wind: -.8 });
  });
  /* Leo runs after it, reaches, stops, his arm drops */
  if (!o.noLeo) {
    const wk = walk(t, 33.9, 35.0, 240, 640, 1, { run: 1, easeFn: x => x < .8 ? x / .8 * .9 : .9 + .1 * easeOut((x - .8) / .2) });
    const reach = poseKF(t, [[33.9, { armN: [-30, -230] }], [34.6, { armN: [160, -640] }], [35.5, { armN: [150, -660] }], [36.1, { armN: [40, -260] }]]);
    const F = act(t - 33, [[0, 'shock', { lookX: .7, lookY: -.6 }], [1.2, 'hurt', { lookX: .7, lookY: -1 }], [2.9, 'sad', { lookX: .5, lookY: -.8 }]]);
    setCam(CAM); groundShadow(wk.x, GY, 70, .3);
    person(LEO, { ...LEO_POS, t, ...wk, x: t < 33.9 ? 240 : wk.x, turn: .5, armN: { to: reach.armN }, handN: 'open', armF: { a: -wk.armSwing, b: .6 }, tilt: -.3, F, talk: visemeAt('leo', t, o.mute), wind: -.4 });
  }
  return v;
}
SHOTS.lift = (t, lt) => {
  const k = easeIO(seg(lt, .5, 3.3));
  liftScene(t, { x: lerp(720, 860, k), y: lerp(980, 520, k), z: lerp(.66, .55, k), r: 0 });
  motes(t, 16, .25, 5);
  grade('#6070a0', .2, 'soft-light'); grade('#2a2a5a', .22 + .1 * seg(lt, 1, 3.3), 'multiply');
};

/* HOOK: the same moment, from behind Leo: the balloon rising with Chloe looking back down; his hand drops */
SHOTS.hook = (t, lt) => {
  const tau = 34.15 + lt * .62;
  const v = vic(tau);
  const k = easeIO(seg(lt, 0, 3.07));
  layer('bg', () => {
    liftScene(tau, { x: lerp(1060, 1110, k), y: lerp(v.y - 640, v.y - 720, k), z: lerp(1.08, .98, k), r: -.03 }, { noLeo: true });
  }, 'none');
  /* Leo in the foreground, back to us, reaching up; the hand drops on "balloons" */
  const drop = easeIO(seg(lt, 1.95, 2.7));
  layer('fg', () => {
    screenSpace();
    person(LEO, { t: tau, x: 170, y: 2780, s: 2.5, turn: .3, back: 1, F: { ...FACE0 }, legs: false, wind: -.6, tilt: -.08 + drop * .12, armN: { to: [lerp(330, 150, drop), lerp(-760, -320, drop)] }, handN: 'open', armF: { a: .1, b: .3 } });
  }, 'blur(3px)');
  grade('#6070a0', .18, 'soft-light'); grade('#2a2a5a', .2, 'multiply');
  vignette(.45);
};

/* REWIND: the hook, backwards, through tape tearing */
SHOTS.rewind = (t, lt, dur) => {
  const src = Math.max(0, 3.0 - lt * 3.2);
  const img = offscreen('rw');
  layer('rwsrc', () => SHOTS.hook(src, src, 3.07), 'none', 0);
  const R = OFFS.rwsrc;
  screenSpace(); g.fillStyle = '#100818'; g.fillRect(0, 0, W, H);
  g.save(); g.filter = 'saturate(.35) contrast(1.2) brightness(.85)';
  const f = Math.floor(t * 30);
  for (let y = 0; y < H; y += 48) { const off = Math.sin(y * .05 + f * 2.1) * 26 + ((y / 48 + f) % 9 === 0 ? 80 : 0); g.drawImage(R, 0, y, W, 48, off, y, W, 48); }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = (f * 13) % 8; y < H; y += 8) g.fillRect(0, y, W, 2);
  const by = (f * 97) % H; g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, by, W, 34);
  /* rewind mark */
  g.save(); g.translate(490, 820); g.fillStyle = 'rgba(255,245,230,.9)';
  for (const dx of [-50, 0]) { g.beginPath(); g.moveTo(dx + 40, -36); g.lineTo(dx, 0); g.lineTo(dx + 40, 36); g.closePath(); g.fill(); }
  g.restore();
  if (lt > dur - .25) brushWipe((lt - (dur - .25)) / .5, ['#f0a050', '#ffcf80'], -1);
};

/* DAWN: night to dawn over his basket; he rises into the first light: "One year." "Watch me." The burner roars. */
SHOTS.dawn = (t, lt) => {
  const day = easeIO(seg(lt, 0, 1.5));
  const roar = t > 40.95 ? 1 : 0, rk = easeOut(seg(t, 40.95, 41.25));
  const push = easeIO(seg(lt, 1.6, 2.6)), push2 = easeOut(seg(t, 40.95, 41.6));
  const sh = roar ? shakeXY(t, 14 * Math.exp(-3 * (t - 40.95))) : [0, 0];
  CAM = { x: lerp(lerp(560, 360, push), 345, push2) + sh[0], y: lerp(lerp(860, 1010, push), 975, push2) + sh[1], z: lerp(lerp(.6, 1.85, push), 2.5, push2), r: 0 };
  const S = day < 1 ? skyMix('night', 'dawn', day) : skyMix('dawn', 'golden', seg(lt, 1.5, 6));
  setBG(t, S, { rays: .3 + .7 * day, stars: 1 - day, sunDrop: lerp(380, 0, easeOut(seg(lt, .2, 1.7))) });
  /* Leo's balloon; the burner roars on "me" */
  leoBalloon(t, roar ? lerp(1, .75, seg(t, 41.3, 42.5)) : 0);
  /* Leo rises inside the basket, grips the rim, looks into the sun, then reaches up to the burner valve */
  const rise = easeIO(seg(t, 37.85, 38.6));
  const p = poseKF(t, [
    [36.6, { armN: [70, -260], armF: [110, -250], handN: 'grip', handF: 'grip', headTurn: .2, tilt: .3, lean: .25 }],
    [37.9, { tilt: .2 }],
    [38.6, { tilt: -.05, headTurn: .65, lean: .05 }],
    [39.6, { armF: [110, -255], tilt: -.02 }],
    [40.1, { armF: [60, -600], handF: 'open', headTurn: .45, tilt: -.1 }],
    [40.45, { armF: [40, -628], handF: 'grip' }],
    [40.92, { armF: [44, -610], tilt: -.04, lean: .02 }],
    [41.0, { armF: [44, -575], tilt: .02 }],
    [43, { armF: [44, -580] }],
  ]);
  const F = act(t - 36.67, [[0, 'sad', { lookX: .3, lookY: .6 }], [1.95, 'hurt', { lookX: .9, lookY: -.2 }], [2.25, 'determined', { lookX: .9, lookY: -.1 }], [3.5, 'determined', { lookX: .2, lookY: -.6, take: .3 }], [4.33, 'fierce', { lookX: .9, lookY: 0, take: 1.3 }]]);
  setCam(CAM);
  person(LEO, arms({ x: LBX - 10, y: GY, s: 1, t, turn: .45, legs: false, ...p, F, dy: lerp(250, 0, rise) + 4 * spring(t, 38.6, 6, 12), talk: visemeAt('leo', t), wind: .4, part: 'body' }));
  leoBasketFront(t);
  setCam(CAM); person(LEO, arms({ x: LBX - 10, y: GY, s: 1, t, turn: .45, legs: false, ...p, F, dy: lerp(250, 0, rise), part: 'arm' }));
  /* the burner's light floods down over him */
  if (roar) { setCam(CAM); glow(LBX, GY - 560, 600, '#ffb050', .45 * rk); }
  motes(t, 30, .3 + .4 * day, 6);
  if (day < 1) grade('#1a1a50', .5 * (1 - day), 'multiply');
  grade('#ffa050', .1 + .2 * day + .1 * rk, 'soft-light');
  flash(roar ? .6 * Math.exp(-7 * (t - 40.95)) : 0, '#fff2d0');
  vignette(.4);
  if (lt > 6.1) brushWipe((lt - 6.1) / .4, ['#2a1630', '#3a1f3c']);
};

/* END: the dawn blurred and dimmed behind the end tag */
SHOTS.end = (t, lt) => {
  const tt = 42.0 + lt * .3;
  layer('endbg', () => {
    CAM = { x: 520, y: 880, z: .7, r: 0 };
    setBG(tt, SKIES.golden, { rays: 1 });
    leoBalloon(tt, .4);
    setCam(CAM); leoBasketFront(tt);
  }, 'blur(10px) brightness(.55) saturate(1.15)');
  if (lt < .2) brushWipe(.5 + lt / .4, ['#2a1630', '#3a1f3c']);
};

/* ---------- the film ---------- */
function drawFilm(t) {
  const f = Math.round(t * FPS);
  let i = 0; while (i + 1 < EP.shots.length && f >= EP.shots[i + 1][0]) i++;
  const [f0, id] = EP.shots[i], f1 = i + 1 < EP.shots.length ? EP.shots[i + 1][0] : EP.frames;
  const lt = (f - f0) / FPS, dur = (f1 - f0) / FPS;
  g.save(); SHOTS[id](t, lt, dur); g.restore();
  screenSpace();
  paper(.35);
  if (id !== 'rewind') vignette(.32);
  /* a soft cut: a few frames from black at a shot change where no transition is drawn */
  const soft = { dream: 1, arrive: 1, react: 0, hands: 1, dawn: 0 };
  if (soft[id] && lt < .1) flash(1 - lt / .1, '#120818');
  titleChip(f, 4, 88, EP.n);
  chip(f, 96, 168, 'EARLIER THAT MORNING', 1040);
  chip(f, 1104, 1160, 'NEXT DAWN', 1040);
  if (id === 'end') endTag(f, f0, EP.n);
  subtitles(f);
}
