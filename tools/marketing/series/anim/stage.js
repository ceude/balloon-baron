/* stage.js: the launch field and the helpers every animated episode shares: the set layout (ground line GY, horizon
   HOR, Leo's basket at LBX, Victor's landing spot VBX), keyframed poses (poseKF, arms, beat), the balloons and baskets
   as set pieces, the layered Cappadocia background (setBG), dust and a passing shadow. */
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
  g.save(); g.translate(o.dx || 0, o.dy || 0); g.translate(LBX, GY); g.rotate(sway); g.translate(-LBX, -GY);
  balloon('leo', LBX, my, 300, { t, burn, key: 'leo' });
  ropes(LBX, my, 300 * .22, LBX, LB_RIM, 140, '#3a2418', 3.2);
  /* burner on two rods above the basket */
  inkLine([[LBX - 120, LB_RIM], [LBX - 40, GY - 600]], 4, '#5a5a64', .5); inkLine([[LBX + 120, LB_RIM], [LBX + 40, GY - 600]], 4, '#5a5a64', .5);
  burner(LBX, GY - 590, .95, burn, t);
  if (!o.noBasket) basket('leo', LBX, GY, 1, 'back');
  g.restore();
}
function leoBasketFront(t, dy = 0, dx = 0) { setCam(CAM); const sway = .008 * Math.sin(t * .6); g.save(); g.translate(dx, dy); g.translate(LBX, GY); g.rotate(sway); g.translate(-LBX, -GY); basket('leo', LBX, GY, 1, 'front'); g.restore(); }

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

const LEO_POS = { x: LEOX, y: GY, s: 1 }, CH_POS = { x: CHX, y: GY, s: 1, flip: true };
