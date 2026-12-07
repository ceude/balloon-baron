/* ep2-shots.js: the shots of the animated Part 2 (timeline and storyboard in ep2.js; the set is stage.js, the
   gameplay windows footage.js). Lessons from Part 1: characters stay big (no tiny wides), over-the-shoulder shots keep
   the near character's face in profile, the camera always moves. */
const HZ_RIM = { x: 445, y: LB_RIM, s: 1, flip: true };      /* Hezarfen perched on the rim of Leo's basket */
const HZ_GND = { x: 610, y: GY, s: 1, flip: true };          /* ... and on the ground beside it */
const LEO_IN = { x: 292, y: GY, s: 1, legs: false };         /* Leo standing in his basket */
const W2 = { open: 0 };
const F2 = (name, o = {}) => ({ ...FACE0, ...EMO[name], ...o });

/* Leo in his basket: body, basket front, then his near arm over the rim */
function leoInBasket(P, dy = 0) {
  setCam(CAM); person(LEO, { ...P, part: 'body', y: P.y + dy });
  leoBasketFront(P.t, dy);
  setCam(CAM); person(LEO, { ...P, part: 'arm', y: P.y + dy });
}
/* a few feathers drifting down after his landing */
function feathers(t, t0, x, y, n = 6) {
  const a = t - t0; if (a < 0 || a > 3) return;
  for (let i = 0; i < n; i++) {
    const r = j => hash(i * 7.1 + j), fx = x + (r(0) - .5) * 300 + Math.sin(a * 3 + i) * 30, fy = y - 120 + a * (60 + 40 * r(1)) - 80 * r(2) * Math.exp(-a * 2);
    boilSeed('feather' + i);
    g.save(); g.translate(fx, fy); g.rotate(Math.sin(a * 4 + i) * .8); g.globalAlpha = clamp(1 - (a - 2.2) / .8);
    shape(ellPts(0, 0, 9, 24, 10), { fill: '#f6ead6', lw: 2.2 }); inkLine([[0, -22], [0, 24]], 1.6, '#c9ad80', .3);
    g.restore();
  }
}
/* the wind layers aloft: streaks with arrowheads streaming in their own directions (screen space) */
function windLayers(t, a = 1) {
  screenSpace(); g.save(); g.globalAlpha = a;
  [[430, 1, 1.6], [790, -1, 1.0], [1180, 1, .6]].forEach(([y, dir, sp], li) => {
    for (let i = 0; i < 7; i++) {
      const r = j => hash(li * 20 + i * 3.3 + j), len = 140 + 120 * r(0), x = ((r(1) * 1600 + dir * t * 260 * sp) % 1600 + 1600) % 1600 - 260, yy = y + (r(2) - .5) * 120;
      g.strokeStyle = `rgba(255,250,235,${.5 + .3 * r(3)})`; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + dir * len * .5, yy - 12, x + dir * len, yy); g.stroke();
      g.beginPath(); g.moveTo(x + dir * len, yy); g.lineTo(x + dir * (len - 18), yy - 12); g.moveTo(x + dir * len, yy); g.lineTo(x + dir * (len - 18), yy + 12); g.stroke();
    }
  });
  g.restore();
}
/* Leo's extra balloons on the field (he grows: one, three, ten) */
function moreBalloons(t, list) { for (const [x, sc, p] of list) { setCam(CAM, p); const my = GY - 625 * sc; balloon('leo', x, my - 60 * sc, 300 * sc, { t, key: 'mb' + x }); ropes(x, my - 60 * sc, 66 * sc, x, GY - 250 * sc, 140 * sc); basket('leo', x, GY, sc, 'front'); } }

const SH2 = {};

/* HOOK: Hezarfen drops onto the rim of Leo's basket, wings wide */
SH2.hook = (t, lt) => {
  const TL = .75, land = lt > TL ? lt - TL : -1;
  const sh = land >= 0 ? shakeXY(t, 16 * Math.exp(-6 * land)) : [0, 0];
  CAM = { x: lerp(410, 395, easeIO(seg(lt, 0, 3.3))) + sh[0], y: lerp(880, 920, easeIO(seg(lt, 0, 3.3))) + sh[1], z: lerp(1.3, 1.45, easeIO(seg(lt, .6, 3.3))), r: 0 };
  setBG(t, skyMix('dawn', 'golden', .5), { rays: .8 });
  leoBalloon(t, 0);
  setCam(CAM); feathers(t, TL, HZ_RIM.x, HZ_RIM.y - 300);
  const hy = lt < TL ? HZ_RIM.y - 620 * Math.pow(1 - easeOut(lt / TL), 1.5) : HZ_RIM.y;
  const wings = { open: lt < 1.6 ? 1 : lerp(1, .4, ease(seg(lt, 1.6, 2.6))), flap: lt < TL ? 1 : Math.max(0, .5 - land * .6), rate: 9 };
  const hp = poseKF(lt, [[0, { armN: [150, -420], armF: [-60, -430], handN: 'open', handF: 'open' }], [TL + .1, { armN: [80, -300], armF: [-20, -280] }], [1.0, { armN: [80, -300] }], [1.25, { armN: [70, -700], handN: 'point' }], [2.1, { armN: [70, -690] }], [2.45, { armN: [240, -400], handN: 'point' }], [3.3, { armN: [230, -390] }]]);
  const HF = act(lt, [[0, 'proud', { lookX: .5, lookY: .5 }], [1.0, 'warm', { lookX: .3, lookY: -.7 }], [2.35, 'proud', { lookX: .9, lookY: .3 }]]);
  setCam(CAM); person(HEZ, arms({ ...HZ_RIM, t, y: hy, turn: .45, wings, ...hp, F: HF, talk: visemeAt('hez', t), crouch: land >= 0 ? 55 * Math.exp(-4.5 * land) : 0, footN: lt < TL ? [-10, 30] : undefined, footF: lt < TL ? [30, 20] : undefined }));
  const lp = poseKF(lt, [[0, { armN: [70, -262], armF: [110, -258], handN: 'grip', handF: 'grip', lean: .05, tilt: -.1 }], [TL + .05, { armN: [70, -262] }], [TL + .25, { armN: [40, -440], handN: 'open', lean: -.18, tilt: .05 }], [2.2, { armN: [40, -420] }], [2.8, { armN: [70, -262], handN: 'grip', lean: -.05 }]]);
  const LF = act(lt, [[0, 'determined', { lookX: .3, lookY: -.9 }], [TL + .05, 'shock', { lookX: .8, lookY: -.6, take: 1.6 }], [2.0, 'worried', { lookX: .9, lookY: -.5 }]]);
  leoInBasket(arms({ ...LEO_IN, t, turn: .5, ...lp, F: LF, wind: .3 }));
  setCam(CAM); dust(HZ_RIM.x, HZ_RIM.y, TL, t, 7, .5);
  motes(t, 24, .45, 7);
  grade('#ffb060', .2, 'soft-light');
};

/* WHO: "Who are you?" on Leo; then over Leo's shoulder (his face in profile) onto Hezarfen */
SH2.who = (t, lt) => {
  const A = lt < 1.27;
  CAM = A ? { x: 305, y: 1000, z: lerp(2.3, 2.45, seg(lt, 0, 1.27)), r: 0 } : { x: lerp(450, 470, easeIO(seg(lt, 1.27, 6.3))), y: lerp(960, 945, easeIO(seg(lt, 1.27, 6.3))), z: lerp(1.42, 1.55, easeIO(seg(lt, 1.27, 6.3))), r: 0 };
  layer('bg', () => { setBG(t, skyMix('dawn', 'golden', .55), { rays: .6 }); leoBalloon(t, 0); }, A ? 'blur(8px)' : 'blur(4px)');
  const wingsK = poseKF(t, [[4.6, { o: .4 }], [6.95, { o: .4 }], [7.2, { o: 1.05 }], [7.4, { o: .95 }], [7.75, { o: .95 }], [8.2, { o: .4 }]]);
  const hp = poseKF(t, [[3.3, { armN: [80, -300], armF: [-20, -280], handN: 'open', handF: 'open', tilt: 0 }], [4.7, { armN: [26, -380], handN: 'open', tilt: .05 }], [5.3, { armN: [30, -385] }], [5.75, { armN: [150, -560], tilt: -.14 }], [6.9, { armN: [160, -580] }], [7.2, { armN: [200, -470], armF: [-140, -470] }], [7.7, { armN: [180, -460] }], [8.0, { armN: [200, -170], handN: 'point', armF: [-20, -280], tilt: .1 }], [8.8, { armN: [190, -180] }], [9.3, { armN: [80, -300], handN: 'open', tilt: .02 }]]);
  const HF = act(t - 3.33, [[0, 'warm', { lookX: .9, lookY: .3 }], [1.4, 'proud', { lookX: .8, lookY: .2 }], [2.0, 'dreamy', { lookX: -.3, lookY: -.8 }], [3.8, 'proud', { lookX: .9, lookY: .1, take: 1.3 }], [4.4, 'warm', { lookX: .7, lookY: .8 }], [5.5, 'happy', { lookX: .9, lookY: .3 }]]);
  setCam(CAM); person(HEZ, arms({ ...HZ_RIM, t, turn: .4, wings: { open: wingsK.o, flap: t > 7.15 && t < 7.5 ? .4 : 0, rate: 8 }, ...hp, F: HF, talk: visemeAt('hez', t), dy: -4 * beat(t, [4.76, 5.86, 7.25, 7.75]) }));
  const lp = poseKF(t, [[3.3, { armN: [40, -420], handN: 'open', lean: -.15, tilt: .05 }], [3.9, { armN: [70, -262], handN: 'grip', lean: -.05 }], [8.6, { tilt: .2, lean: .05 }], [9.3, { tilt: -.02, lean: 0 }]]);
  const LF = act(t - 3.33, [[0, 'shock', { lookX: .9, lookY: -.5 }], [.5, 'worried', { lookX: .9, lookY: -.4 }], [2.4, 'impressed', { lookX: .9, lookY: -.6 }], [4.6, 'hurt', { lookX: .5, lookY: 1, noBlink: true }], [5.5, 'hopeful', { lookX: .9, lookY: -.5 }]]);
  leoInBasket(arms({ ...LEO_IN, t, turn: .5, headTurn: A ? .55 : .75, ...lp, F: LF, talk: visemeAt('leo', t) }));
  motes(t, 20, .4, 8);
  grade('#ffb060', .18, 'soft-light');
};

/* a lesson set-up: Leo in the basket, Hezarfen on the ground right, the window of the game above them */
const LESSON_CAM = (t, lt) => ({ x: 430 + 12 * Math.sin(lt * .5), y: 930, z: 1.38 + .02 * lt, r: 0 });
function lessonBG(t, extra) {
  layer('bg', () => { setBG(t, SKIES.golden, { rays: .7 }); if (extra) moreBalloons(t, extra); leoBalloon(t, 0); }, 'blur(3px)');
}
/* Hezarfen's sweep that opens a window: wings out and back, the near arm flung up */
function sweepPose(t, t0) {
  const k = seg(t, t0 - .15, t0 + .45);
  return { wings: { open: .3 + .7 * Math.sin(Math.PI * k), flap: 0 }, arm: k > 0 && k < 1 ? [lerp(60, 260, Math.sin(Math.PI * k)), lerp(-300, -620, Math.sin(Math.PI * k))] : null };
}

/* COLLECT: lesson one in the game: Day 2, one balloon, the passengers gathering */
SH2.collect = (t, lt) => {
  CAM = LESSON_CAM(t, lt);
  lessonBG(t);
  const k = easeOut(seg(lt, .08, .5));
  const sw = sweepPose(t, 9.75);
  const hp = poseKF(t, [[9.6, { armN: [80, -300], armF: [-20, -280], handN: 'open', handF: 'open', tilt: 0, headTurn: .4 }], [10.15, { armN: [60, -640], handN: 'point', headTurn: -.2, tilt: -.1 }], [10.8, { armN: [230, -250], handN: 'point', headTurn: .4, tilt: .05 }], [11.7, { armN: [180, -380], handN: 'palm' }], [12.5, { armN: [30, -370], handN: 'open', tilt: .08 }], [14, { armN: [32, -360] }]]);
  if (sw.arm) hp.armN = sw.arm;
  const HF = act(t - 9.67, [[0, 'proud', { lookX: .2, lookY: -.6 }], [1.1, 'warm', { lookX: .9, lookY: .2 }], [2.6, 'dreamy', { lookX: .6, lookY: 0 }]]);
  setCam(CAM); person(HEZ, arms({ ...HZ_GND, t, turn: .45, wings: sw.wings, ...hp, F: HF, talk: visemeAt('hez', t), dy: -4 * beat(t, [10.13, 10.9, 11.8, 12.6]) }));
  const LF = act(t - 9.67, [[0, 'impressed', { lookX: .2, lookY: -1 }], [2.2, 'happy', { lookX: .5, lookY: -.8 }]]);
  leoInBasket(arms({ ...LEO_IN, t, turn: .45, headTurn: .25, tilt: -.12, armN: [70, -262], armF: [110, -258], handN: 'grip', handF: 'grip', F: LF }));
  const map = panel('collect1', lt * 30 * .66, [90, 260, 800, 680], [0, lerp(950, 1620, easeIO(seg(lt, .5, 4))), 1329], { k, from: toScreen(560, 950), t });
  motes(t, 16, .35, 9);
  grade('#ffb060', .14, 'soft-light');
  chip(Math.round(t * 30), 300, 418, 'DAY 2 · ONE BALLOON', 898);
};

/* CREW: three balloons now; "I can't fly them all myself"; the Crew page, a tap on Hire; Mira walks in */
const EXTRA3 = [[-120, .62, .8], [860, .66, .85]];
SH2.crew = (t, lt) => {
  const f = Math.round(t * 30);
  const A = f < 488, C = f >= 600;
  CAM = A ? { x: lerp(330, 310, seg(lt, 0, 2.3)), y: 990, z: lerp(1.75, 1.85, seg(lt, 0, 2.3)), r: 0 } : C ? { x: lerp(590, 605, seg(t, 20, 23.3)), y: lerp(985, 975, seg(t, 20, 23.3)), z: lerp(1.18, 1.26, easeIO(seg(t, 20, 23.3))), r: 0 } : LESSON_CAM(t, lt);
  lessonBG(t, EXTRA3);
  /* Hezarfen */
  const sw = sweepPose(t, 16.3);
  const hp = poseKF(t, [[14, { armN: [80, -300], armF: [-20, -280], handN: 'open', handF: 'open', headTurn: .4, tilt: 0 }], [16.9, { armN: [120, -560], handN: 'point', headTurn: -.1, tilt: -.08 }], [17.6, { armN: [140, -470], handN: 'open' }], [19.2, { armN: [80, -300], headTurn: -.5, tilt: 0 }], [20.2, { armN: [-120, -330], handN: 'palm', headTurn: -.6 }], [22.0, { armN: [-110, -320] }], [22.5, { armN: [80, -300], headTurn: .3 }]]);
  if (sw.arm) hp.armN = sw.arm;
  const HF = act(t - 14, [[0, 'warm', { lookX: .9, lookY: .2 }], [2.3, 'proud', { lookX: .2, lookY: -.6 }], [5.1, 'happy', { lookX: -.8, lookY: 0 }]]);
  setCam(CAM); person(HEZ, arms({ ...HZ_GND, t, turn: .45, wings: sw.wings, ...hp, F: HF, talk: visemeAt('hez', t) }));
  /* Mira walks in from the right */
  const wk = walk(t, 19.0, 20.3, 1260, 820, 1, { stride: 82 });
  const mp = poseKF(t, [[20.3, { armN: [-20, -230], armF: [30, -225], handN: 'rest', handF: 'rest', tilt: 0, headTurn: .5 }], [20.5, { armN: [70, -520], handN: 'open', tilt: -.05 }], [21.1, { armN: [60, -510] }], [21.35, { armN: [-40, -240], handN: 'rest', armF: [-80, -480], handF: 'point', headTurn: -.2 }], [21.9, { armF: [-70, -470] }], [22.2, { armF: [40, -260], handF: 'rest', armN: [30, -280], handN: 'fist', headTurn: .6, tilt: .05 }]]);
  const MF = act(t - 19, [[0, 'happy', { lookX: .9, lookY: 0 }], [1.5, 'proud', { lookX: 1, lookY: 0 }], [2.4, 'laugh', { lookX: .2, lookY: -.3 }], [3.2, 'happy', { lookX: 1, lookY: .1 }]]);
  if (t > 18.9) { setCam(CAM); person(MIRA, t < 20.3 ? { t, x: wk.x, y: GY, s: 1, flip: true, turn: .5, ...wk, armN: { a: -wk.armSwing, b: .3 }, armF: { a: wk.armSwing * .8, b: .35 }, F: MF, wind: .3 } : arms({ t, x: 820, y: GY, s: 1, flip: true, turn: .5, ...mp, F: MF, talk: visemeAt('mira', t), dy: -3 * beat(t, [20.51, 21.26, 22.18]) })); }
  /* Leo */
  const lp = poseKF(t, [[14, { armN: [70, -262], armF: [110, -258], handN: 'grip', handF: 'grip', lean: 0, tilt: 0, headTurn: .5 }], [14.4, { armN: [-170, -470], armF: [220, -480], handN: 'open', handF: 'open', tilt: -.05 }], [15.2, { armN: [-150, -450], armF: [200, -470] }], [15.5, { armN: [30, -360], armF: [110, -258], handF: 'grip', tilt: .08 }], [16.1, { armN: [70, -262], handN: 'grip' }], [21.9, { armN: [70, -262], headTurn: .7 }], [22.3, { armN: [110, -470], handN: 'fist' }], [23.3, { armN: [100, -460] }]]);
  const LF = act(t - 14, [[0, 'worried', { lookX: .3, lookY: -.3 }], [2.2, 'hopeful', { lookX: .1, lookY: -.8 }], [5.0, 'happy', { lookX: 1, lookY: 0 }]]);
  leoInBasket(arms({ ...LEO_IN, t, turn: .5, ...lp, F: LF, talk: visemeAt('leo', t) }));
  /* the Crew page: opens on "Then hire pilots", the tap on Hire, folds away as Mira arrives */
  const k = easeOut(seg(t, 16.3, 16.75)) * (1 - ease(seg(t, 19.6, 20.0)));
  if (k > 0) {
    const ci = clamp(f - 505, 0, 74);
    const map = panel('crew2', ci, [90, 260, 800, 680], [0, lerp(1100, 560, easeIO(seg(f, 548, 572))), 1329], { k, from: toScreen(580, 950), t });
    if (map) tapAt(map(1165, 1604), (f - 545) / 30);
  }
  motes(t, 16, .35, 10);
  grade('#ffb060', .14, 'soft-light');
  chip(f, 492, 598, 'DAY 12 · HIRE PILOTS', 898);
};

/* HANGAR: Day 25, the upgrade, Leo's fist pump */
SH2.hangar = (t, lt) => {
  const f = Math.round(t * 30);
  CAM = LESSON_CAM(t, lt);
  lessonBG(t, EXTRA3.concat([[1150, .58, .75], [-330, .55, .72]]));
  setCam(CAM); person(HEZ, { ...HZ_GND, t, turn: .45, wings: { open: .3 }, F: act(lt, [[0, 'proud', { lookX: .2, lookY: -.6 }]]), armN: { to: [60, -420] }, handN: 'open', armF: { to: [-20, -280] }, handF: 'open' });
  const lp = poseKF(t, [[23.3, { armN: [70, -262], handN: 'grip', tilt: -.1 }], [24.3, { armN: [70, -262] }], [24.55, { armN: [60, -560], handN: 'fist', tilt: -.15 }], [24.75, { armN: [70, -500] }], [24.95, { armN: [60, -560] }]]);
  leoInBasket(arms({ ...LEO_IN, t, turn: .45, headTurn: .25, ...lp, armF: [110, -258], handF: 'grip', F: act(lt, [[0, 'impressed', { lookX: .2, lookY: -1 }], [1.1, 'happy', { lookX: .2, lookY: -.8, take: 1.4 }]]), dy: -10 * beat(t, [24.55]) }));
  const map = panel('hangar2', clamp(f - 700, 0, 59), [90, 260, 800, 680], [0, 760, 1329], { k: easeOut(seg(lt, 0, .3)), from: [490, 1300], t });
  if (map) tapAt(map(665, 1690), (f - 730) / 30);
  grade('#ffb060', .14, 'soft-light');
  chip(f, 704, 778, 'DAY 25 · HANGAR UPGRADE', 898);
};

/* WIND: aloft, three layers streaming their own ways; Hezarfen flies beside the basket */
SH2.wind = (t, lt) => {
  const UP = -820;
  CAM = { x: lerp(430, 470, seg(lt, 0, 3.1)), y: lerp(620, 600, seg(lt, 0, 3.1)), z: 1.3, r: .02 * Math.sin(lt * .8) };
  setBG(t, SKIES.golden, { rays: .9, wind: .8 });
  leoBalloon(t, lt < 1.1 ? .6 : 0, { dy: UP });
  windLayers(t, .9);
  /* Mira and Leo in the basket */
  setCam(CAM); person(MIRA, { t, x: 400, y: GY + UP, s: 1, flip: true, turn: .5, legs: false, F: act(lt, [[0, 'happy', { lookX: -.6, lookY: -.6 }], [1.3, 'impressed', { lookX: -.2, lookY: .5 }]]), headTurn: -.3, armN: { to: [80, -262] }, handN: 'grip', armF: { to: [95, -256] }, handF: 'grip', wind: .9, part: 'body' });
  const lp = poseKF(t, [[26, { headTurn: .6, tilt: -.1 }], [27.1, { headTurn: .3, tilt: .12 }]]);
  setCam(CAM); person(LEO, { ...LEO_IN, t, y: GY + UP, x: 270, turn: .5, ...lp, F: act(lt, [[0, 'happy', { lookX: .8, lookY: -.6 }], [1.3, 'impressed', { lookX: .6, lookY: .6 }]]), armN: { to: [70, -262] }, handN: 'grip', armF: { to: [110, -258] }, handF: 'grip', wind: .9, part: 'body' });
  leoBasketFront(t, UP);
  /* Hezarfen flying beside them, pointing out the layers */
  const hp = poseKF(t, [[26, { armN: [60, -560], handN: 'point', tilt: -.1 }], [27.0, { armN: [200, -260], handN: 'open', tilt: .1 }], [27.9, { armN: [210, -420], handN: 'open', tilt: 0 }], [29, { armN: [200, -400] }]]);
  setCam(CAM); person(HEZ, arms({ t, x: 790, y: GY + UP - 120 + 20 * Math.sin(lt * 4.2), s: 1, flip: true, turn: .35, wings: { open: .95, flap: .9, rate: 6 }, ...hp, armF: [-40, -300], handF: 'open', F: act(lt, [[0, 'proud', { lookX: .2, lookY: -.5 }], [1.2, 'warm', { lookX: .9, lookY: .3 }]]), talk: visemeAt('hez', t), footN: [-12, 40], footF: [20, 34], wind: .9 }));
  motes(t, 30, .5, 11);
  grade('#ffb060', .12, 'soft-light');
  chip(Math.round(t * 30), 784, 870, 'FLY THE WIND LAYERS', 1210);
};

/* FLIGHT: the game's flight in the window: up into the fast layer, down onto the field; Leo cheers below */
SH2.flight = (t, lt) => {
  const f = Math.round(t * 30), second = lt > 1.15;
  CAM = { x: 430, y: 960, z: 1.6, r: 0 };
  layer('bg', () => { setBG(t, SKIES.golden, { rays: .7 }); }, 'blur(10px)');
  const id = second ? 'land' : 'climb', fi = second ? 44 + (lt - 1.15) * 48 : 60 + lt * 78;
  const crop = second ? [0, 1298, 1329] : [0, 140, 1329];
  panel(id, fi, [80, 260, 820, 1000], crop, { k: easeOut(seg(lt, 0, .25)), from: [490, 1400], t, rot: second ? .012 : -.012 });
  if (Math.abs(lt - 1.15) < .1) flash(1 - Math.abs(lt - 1.15) / .1, '#fff6e0');
  /* Leo below the window, reacting */
  screenSpace();
  const LF = act(lt, [[0, 'happy', { lookX: .2, lookY: -.9 }], [1.2, 'impressed', { lookX: .1, lookY: -.9 }], [2.45, 'laugh', { lookX: .3, lookY: -.6, take: 1.5 }]]);
  person(LEO, arms({ t, x: 860, y: 1290 + (LEO.thigh + LEO.shin + LEO.ankle + LEO.torso) * 1.25 - 40, s: 1.25, turn: .4, flip: true, legs: false, headTurn: .2, tilt: -.15, F: LF, armN: lt > 2.4 ? [80, -560] : [40, -330], handN: lt > 2.4 ? 'fist' : 'open', armF: [40, -260] }));
  chip(f, 874, 956, 'PERFECT LANDING', 1210);
};

/* TEN: Day 40 in the game, then ten red-and-cream balloons rising behind Leo and Mira */
SH2.ten = (t, lt) => {
  const f = Math.round(t * 30);
  const up = easeIO(seg(t, 33.45, 35.6));
  CAM = { x: lerp(370, 390, up), y: lerp(990, 900, up), z: lerp(1.4, 1.2, up), r: 0 };
  setBG(t, SKIES.golden, { rays: 1 });
  /* the ten: they rise one after another at different depths */
  const TEN = [[-260, .5, .55, 0], [60, .62, .7, .25], [420, .55, .6, .5], [760, .66, .72, .1], [1040, .52, .58, .35], [-80, .8, .85, .6], [250, .72, .8, .15], [620, .82, .9, .45], [930, .75, .82, .7], [1250, .7, .78, .3]];
  for (const [x, sc, p, d] of TEN) {
    const rise = Math.max(0, t - 33.3 - d) * 90 * (1 + p);
    setCam(CAM, p); const my = GY - 625 * sc - rise; balloon('leo', x, my, 300 * sc, { t, key: 't' + x, burn: t > 33.3 + d && t < 33.9 + d ? .5 : 0 }); ropes(x, my, 66 * sc, x, my + (625 - 250) * sc, 140 * sc); basket('leo', x, my + 625 * sc, sc, 'front');
  }
  setCam(CAM); groundShadow(300, GY, 70, .3); groundShadow(470, GY, 66, .3);
  const mShoulder = toLocal({ x: 300, y: GY, s: 1 }, 470 - 30, GY - 410);
  const lp = poseKF(t, [[31.9, { armN: [-40, -215], armF: [70, -230], handN: 'rest', handF: 'rest', headTurn: .3, tilt: 0 }], [32.3, { armN: [-90, -640], armF: [120, -650], handN: 'open', handF: 'open', tilt: -.15, headTurn: 0 }], [33.0, { armN: [-80, -620], armF: [110, -640] }], [33.4, { armN: [-40, -215], handN: 'rest', armF: mShoulder, handF: 'grip', headTurn: .7, tilt: .04 }], [35.8, { armF: mShoulder }]]);
  const LF = act(t - 31.93, [[0, 'happy', { lookX: .3, lookY: -.8 }], [.4, 'laugh', { lookX: .2, lookY: -.9 }], [1.4, 'proud', { lookX: 1, lookY: 0 }]]);
  setCam(CAM); person(LEO, arms({ t, x: 300, y: GY, s: 1, turn: .45, ...lp, F: LF, talk: visemeAt('leo', t), wind: .3, dy: -8 * beat(t, [32.33]) }));
  const MF = act(t - 31.93, [[0, 'happy', { lookX: -.3, lookY: -.8 }], [1.5, 'happy', { lookX: 1, lookY: 0, blush: .5 }], [2.6, 'proud', { lookX: .6, lookY: -.6 }]]);
  setCam(CAM); person(MIRA, { t, x: 470, y: GY, s: 1, flip: true, turn: .45, F: MF, headTurn: .5, armN: { to: [40, -270] }, handN: 'fist', armF: { to: [10, -260] }, handF: 'fist', footN: [-12, 0], footF: [30, 0], wind: .3 });
  /* Day 40 in the game first, then it flies away */
  const k = easeOut(seg(lt, 0, .25)) * (1 - easeIn(seg(lt, 1.25, 1.55)));
  if (k > 0) panel('town10d', 10 + lt * 30, [90, 260, 800, 640], [0, 0, 1329], { k, from: lt < 1 ? [490, 1300] : [490, -400], t });
  motes(t, 30, .5, 12);
  grade('#ffb060', .16, 'soft-light');
  chip(f, 960, 1004, 'DAY 40 · 10 BALLOONS', 278);
};

/* POACH: the game's offer for Mira; Victor's purple balloon drops in beside her */
SH2.poach = (t, lt) => {
  const f = Math.round(t * 30);
  CAM = { x: lerp(690, 705, seg(lt, 0, 3.9)), y: 1030, z: lerp(1.42, 1.5, seg(lt, 0, 3.9)), r: 0 };
  setBG(t, skyMix('golden', 'dawn', .4), { rays: .5 });
  /* Victor's balloon drops in on the right */
  const d = easeOut(seg(lt, .05, .6)), vy = GY - 900 * (1 - d) + 18 * spring(t, 36.5, 5, 12);
  const v = { x: 980, y: vy, burn: lt < .7 ? .9 : .2, rot: 0, sq: 0, envDy: 0 };
  const vp = poseKF(t, [[35.9, { armF: [120, -300], handF: 'grip', lean: .1, headTurn: .5, tilt: 0 }], [36.5, { armF: [300, -380], handF: 'point', lean: .2, tilt: .06 }], [37.0, { armF: [280, -370] }], [37.2, { armF: [240, -460], handF: 'palm', tilt: -.04 }], [38.2, { armF: [230, -450] }], [38.5, { armF: [-40, -720], handF: 'open', tilt: -.12, headTurn: .3 }], [39.2, { armF: [-30, -700] }]]);
  const VF = act(t - 35.87, [[0, 'smug', { lookX: .9, lookY: .3 }], [.6, 'charming', { lookX: 1, lookY: .4 }], [2.5, 'smug', { lookX: .5, lookY: -.4 }]]);
  victorBalloon(t, v, vv => { setCam(CAM); person(VICTOR, arms({ t, x: vv.x + 40, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...vp, F: VF, armN: [118, -282], handN: 'grip', talk: visemeAt('victor', t), dy: -3 * beat(t, [36.6, 37.15, 38.45]), part: 'body' })); },
    { after: vv => { setCam(CAM); person(VICTOR, arms({ t, x: vv.x + 40, y: vv.y, s: 1, flip: true, turn: .5, legs: false, ...vp, F: VF, armN: [118, -282], handN: 'grip', part: 'arm' })); } });
  /* Mira, reading the offer, then looking at him */
  const MF = act(t - 35.87, [[0, 'impressed', { lookX: -.7, lookY: -.8 }], [.8, 'shock', { lookX: .9, lookY: -.2 }], [1.6, 'torn', { lookX: -.6, lookY: -.7 }], [2.6, 'impressed', { lookX: .9, lookY: -.3 }]]);
  setCam(CAM); person(MIRA, { t, x: 545, y: GY, s: 1, turn: .45, F: MF, headTurn: lt < .8 ? -.4 : lt < 1.6 ? .6 : lt < 2.6 ? -.3 : .6, tilt: -.08, armN: { to: [30, -300] }, handN: 'rest', armF: { to: [20, -250] }, handF: 'rest', footN: [-12, 0], footF: [26, 0], wind: -.4 });
  /* the poach card from the game */
  const k = easeOut(seg(lt, 0, .3));
  const map = panel('poach2', 40 + lt * 4, [40, 262, 560, 620], [70, 820, 1200], { k, from: [300, 1400], t, rot: -.02 });
  grade('#ffa060', .1, 'soft-light'); grade('#5a2a80', .1, 'multiply');
};

/* MIRA: close: the offer... and a look toward Leo */
SH2.mira = (t, lt) => {
  CAM = { x: 565, y: 1035, z: lerp(2.5, 2.7, seg(lt, 0, 1)), r: 0 };
  layer('bg', () => { setBG(t, skyMix('golden', 'dawn', .4), { rays: .4 }); setCam(CAM); victorBalloon(t, { x: 980, y: GY, burn: .2, rot: 0, sq: 0, envDy: 0 }, null); }, 'blur(10px)');
  const MF = act(lt, [[0, 'torn', { lookX: .8, lookY: .2 }], [.45, 'neutral', { lookX: -1, lookY: .1 }]]);
  setCam(CAM); person(MIRA, { t, x: 545, y: GY, s: 1, turn: .45, F: MF, headTurn: lerp(.55, -.35, ease(seg(lt, .35, .7))), tilt: .04, armN: { to: [30, -300] }, handN: 'rest', wind: -.4 });
  grade('#ffa060', .08, 'soft-light'); grade('#3a2a60', .14, 'multiply');
};

/* LEO: close, his smile gone: "...Mira?" */
SH2.leo = (t, lt) => {
  CAM = { x: 165, y: 1010, z: lerp(2.5, 2.9, easeIO(seg(lt, 0, 2.3))), r: -.01 };
  layer('bg', () => { setBG(t, skyMix('golden', 'cool', .35), { rays: .3 }); leoBalloon(t, 0); }, 'blur(10px)');
  const LF = act(lt, [[0, 'happy', { lookX: .9, lookY: 0 }], [.25, 'worried', { lookX: 1, lookY: 0 }], [1.2, 'hurt', { lookX: .9, lookY: .2 }]]);
  setCam(CAM); person(LEO, { t, x: 150, y: GY, s: 1, turn: .5, F: LF, headTurn: .7, talk: visemeAt('leo', t), armN: { a: .05, b: .2 }, wind: .3 });
  grade('#6070a0', .14, 'soft-light'); grade('#2a2a5a', .16, 'multiply');
  const f = Math.round(t * 30);
  chip(f, 1252, 1290, 'WHAT WILL SHE SAY?', 1380, { bg: 'rgba(60,16,50,.85)', ring: 'rgba(255,122,184,.8)', color: '#ffd0e6' });
};

/* END */
SH2.end = (t, lt) => {
  const tt = 42.0 + lt * .3;
  layer('endbg', () => { CAM = { x: 450, y: 820, z: .8, r: 0 }; setBG(tt, SKIES.golden, { rays: 1 }); moreBalloons(tt, [[-120, .7, .8], [860, .72, .85], [1150, .6, .75]]); leoBalloon(tt, .4); setCam(CAM); leoBasketFront(tt); }, 'blur(10px) brightness(.55) saturate(1.15)');
  if (lt < .2) brushWipe(.5 + lt / .4, ['#2a1630', '#3a1f3c']);
};

function drawFilm(t) {
  const f = Math.round(t * FPS);
  let i = 0; while (i + 1 < EP.shots.length && f >= EP.shots[i + 1][0]) i++;
  const [f0, id] = EP.shots[i], f1 = i + 1 < EP.shots.length ? EP.shots[i + 1][0] : EP.frames;
  const lt = (f - f0) / FPS, dur = (f1 - f0) / FPS;
  g.save(); SH2[id](t, lt, dur); g.restore();
  screenSpace();
  paper(.35); vignette(.32);
  if (id === 'leo' && lt > 2.0) brushWipe((lt - 2.0) / .4, ['#2a1630', '#3a1f3c']);
  if ((id === 'collect' || id === 'wind' || id === 'ten' || id === 'poach') && lt < .1) flash(1 - lt / .1, '#fff4dc');
  titleChip(f, 4, 88, EP.n);
  if (id === 'end') endTag(f, f0, EP.n);
  subtitles(f);
}
