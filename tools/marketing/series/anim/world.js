/* world.js: Cappadocia at dawn, painted in layers with parallax: the sky, the sun, long clouds, far mesas, three layers
   of fairy chimneys (each a tapering tuff column under a dark capstone, some with cave windows), the fleet of balloons
   rising over the valley, the launch field. Everything is placed by hash() so it stays put from frame to frame and only
   the linework boils. A mood (sky palette) is a set of colour stops; moods blend with skyMix(). */
const SKIES = {
  dawn:    { top: '#2a2456', mid: '#7a4a86', low: '#f08a62', hor: '#ffd08a', sun: '#fff0c0', haze: '#f4b088', ground: '#d9965e', groundFar: '#e8b07a', rock: '#e7b48a', rockSh: '#a86a5a', cap: '#7a4a48' },
  golden:  { top: '#3a3a78', mid: '#b0608a', low: '#ffa868', hor: '#ffe0a0', sun: '#fff6d8', haze: '#ffc89a', ground: '#e0a066', groundFar: '#f0c08a', rock: '#f0c296', rockSh: '#b07860', cap: '#86524a' },
  cool:    { top: '#1e2448', mid: '#4a4a7a', low: '#9a7a98', hor: '#d8b0a8', sun: '#ffe8d0', haze: '#a898b0', ground: '#9a7a6e', groundFar: '#b0948a', rock: '#b8a0a0', rockSh: '#6a5a6e', cap: '#4a3a4a' },
  night:   { top: '#0a0c24', mid: '#1a1e44', low: '#2e2a58', hor: '#4a3a68', sun: '#d8d8ff', haze: '#3a3660', ground: '#3a3046', groundFar: '#4a3c56', rock: '#5a4a64', rockSh: '#2a2238', cap: '#22182c' },
};
function skyMix(a, b, k) { const A = SKIES[a], B = SKIES[b], o = {}; for (const key in A) o[key] = mixCol(A[key], B[key], k); return o; }

/* the sky in screen space with a little parallax: S = palette, sunX/sunY screen position of the sun */
function sky(S, cam, t, o = {}) {
  screenSpace();
  const py = -(cam.y - H / 2) * .04;
  g.fillStyle = lin(0, py, 0, H + py, [[0, S.top], [.38, S.mid], [.62, S.low], [.78, S.hor], [1, S.hor]]); g.fillRect(0, 0, W, H);
  if (o.stars) { g.save(); for (let i = 0; i < 120; i++) { const x = hash(i * 3.1) * W, y = hash(i * 7.7) * H * .55, tw = .5 + .5 * Math.sin(t * 3 + i); g.fillStyle = `rgba(255,250,235,${o.stars * (.3 + .7 * tw) * (1 - y / (H * .6))})`; g.beginPath(); g.arc(x, y, 1 + hash(i) * 1.8, 0, TAU); g.fill(); } g.restore(); }
  if (o.sun !== false) {
    const [sx, sy] = o.sunAt || [W * .78, H * .56];
    glow(sx, sy, 900, S.sun, .9); glow(sx, sy, 380, '#ffd080', .8);
    g.save(); g.fillStyle = S.sun; g.beginPath(); g.arc(sx, sy, o.sunR || 70, 0, TAU); g.fill(); g.restore();
    if (o.rays) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -2.6 + i * .32 + .04 * Math.sin(t * .4 + i), L = 2200; g.fillStyle = lin(sx, sy, sx + Math.cos(a) * L, sy + Math.sin(a) * L, [[0, rgba('#ffe0a0', .1 * o.rays)], [1, 'rgba(255,224,160,0)']]); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - .05) * L, sy + Math.sin(a - .05) * L); g.lineTo(sx + Math.cos(a + .05) * L, sy + Math.sin(a + .05) * L); g.fill(); } g.restore(); }
  }
  /* long lit clouds */
  g.save();
  for (let i = 0; i < 7; i++) {
    const y = H * (.12 + .07 * i) + py * (1 + i * .2), x = ((hash(i * 5.1) * 1.6 - .3) * W + t * (6 + i * 2) - (cam.x - W / 2) * .05 * (1 + i * .3)), w = 360 + hash(i * 2.2) * 520, h = 22 + hash(i * 9.3) * 26;
    boilSeed('cloud' + i);
    const P = []; for (let j = 0; j <= 10; j++) P.push([x + w * j / 10, y - Math.sin(j / 10 * Math.PI) * h * (1 + .4 * hash(i + j))]);
    for (let j = 10; j >= 0; j--) P.push([x + w * j / 10, y + h * .35]);
    shape(P, { fill: rgba(mixCol(S.low, S.hor, .55), .5), ink: null, boil: 2 });
    shape(P.slice(0, 11).map(([a, b]) => [a, b + 4]).concat([[x + w, y + 4], [x, y + 4]]), { fill: rgba(S.sun, .25), ink: null, boil: 2 });
  }
  g.restore();
}

/* one fairy chimney: base centre (x, y), height h, width w; S palette, haze 0..1 toward the sky, lit from the right */
function chimney(x, y, h, w, S, haze, seed, detail) {
  boilSeed('ch' + seed);
  const r = i => hash(seed * 13.7 + i), lean = (r(1) - .5) * .12, capW = w * (.55 + r(2) * .3), capH = h * (.13 + r(3) * .07);
  const rock = mixCol(S.rock, S.haze, haze), sh = mixCol(S.rockSh, S.haze, haze), cap = mixCol(S.cap, S.haze, haze * .9);
  const top = [x + lean * h, y - h];
  const body = [[x - w / 2, y + 4], [x - w * .44, y - h * .25], [x - w * .3 + lean * h * .5, y - h * .55], [top[0] - w * .2, top[1] + capH * .3], [top[0] + w * .2, top[1] + capH * .3], [x + w * .3 + lean * h * .5, y - h * .55], [x + w * .44, y - h * .25], [x + w / 2, y + 4]];
  shape(body, { fill: rock, lw: detail ? 3.4 : 2.4, ink: detail ? INK : rgba(INK, .35 + .3 * (1 - haze)), boil: detail ? 1 : .8, shade: () => {
    g.fillStyle = rgba(sh, .75); g.beginPath(); g.moveTo(x - w * .6, y + 10); g.quadraticCurveTo(x - w * .25, y - h * .5, top[0] - w * .08, top[1]); g.lineTo(top[0] - w * .5, top[1]); g.lineTo(x - w, y); g.fill();
    g.fillStyle = rgba('#fff0d0', .22 * (1 - haze)); g.beginPath(); g.ellipse(x + w * .3, y - h * .4, w * .1, h * .35, lean, 0, TAU); g.fill();
    if (detail) { g.strokeStyle = rgba(sh, .5); g.lineWidth = 2; for (let i = 0; i < 4; i++) { const yy = y - h * (.15 + i * .17); g.beginPath(); g.moveTo(x - w * .4, yy); g.quadraticCurveTo(x, yy + 6, x + w * .4, yy - 2); g.stroke(); } }
    if (detail && r(5) > .35) for (let i = 0; i < 2; i++) { const wx = x + (r(6 + i) - .5) * w * .35, wy = y - h * (.3 + .25 * i); g.fillStyle = rgba('#3a1e22', .85); g.beginPath(); g.moveTo(wx - 9, wy + 14); g.lineTo(wx - 9, wy); g.arc(wx, wy, 9, Math.PI, 0); g.lineTo(wx + 9, wy + 14); g.fill(); }
  } });
  /* the capstone */
  shape([[top[0] - capW / 2, top[1] + capH * .4], [top[0] - capW * .42, top[1] - capH * .4], [top[0] - capW * .1, top[1] - capH], [top[0] + capW * .25, top[1] - capH * .9], [top[0] + capW / 2, top[1] - capH * .1], [top[0] + capW * .4, top[1] + capH * .5]],
    { fill: cap, lw: detail ? 3.2 : 2.2, ink: detail ? INK : rgba(INK, .3 + .3 * (1 - haze)), boil: .8, shade: () => { g.fillStyle = rgba('#ffd8a0', .25 * (1 - haze)); g.fillRect(top[0] + capW * .05, top[1] - capH, capW * .4, capH * .6); } });
}
/* a row of chimneys across a layer: p = parallax, y = base line (world), sc = size, n = count over [x0, x1] */
function chimneyRow(S, cam, p, y, sc, haze, x0, x1, seed, detail = false) {
  setCam(cam, p);
  const n = Math.round((x1 - x0) / (150 * sc));
  for (let i = 0; i < n; i++) {
    const r = j => hash(seed * 31 + i * 7.3 + j);
    if (r(0) < .5 || Math.sin(i * .45 + seed) < -.35) continue;
    const x = x0 + (i + r(1) * .9) * (x1 - x0) / n, h = sc * (110 + r(2) * r(2) * 330), w = sc * (70 + r(3) * 90) * (.7 + h / sc / 500);
    chimney(x, y + r(4) * 30 * sc, h, w, S, haze, seed * 100 + i, detail);
  }
}
/* far mesas: a soft ridge silhouette */
function ridge(S, cam, p, y, amp, haze, seed) {
  setCam(cam, p); boilSeed('ridge' + seed);
  const P = [[-2500, y + 900]]; for (let i = 0; i <= 40; i++) { const x = -2500 + i * 180; P.push([x, y - amp * (.4 + .6 * Math.abs(Math.sin(i * .37 + seed)) * (hash(i + seed) > .7 ? 1.3 : .8))]); }
  P.push([4700, y + 900]);
  shape(P, { fill: mixCol(S.rockSh, S.haze, haze), ink: null, boil: 1.5, sharp: false });
}
/* the background fleet: small balloons at stable spots, rising slowly. n, p parallax, scale, haze, area */
const FLEET_COLS = [['#e84a5f', '#ffd166'], ['#2a9d8f', '#e9f5db'], ['#f4a261', '#264653'], ['#7b5ca8', '#f1c0e8'], ['#ff7b54', '#ffd56b'], ['#4cc9f0', '#f72585'], ['#90be6d', '#f9c74f'], ['#e76f51', '#f4f1de'], ['#3a86ff', '#ffbe0b'], ['#ef476f', '#06d6a0']];
function fleet(S, cam, t, o) {
  const { n, p, y0, y1, x0, x1, sc, haze, seed = 1, rise = 6 } = o;
  setCam(cam, p);
  for (let i = 0; i < n; i++) {
    const r = j => hash(seed * 17.1 + i * 3.7 + j);
    const x = lerp(x0, x1, r(0)) + Math.sin(t * .3 + i) * 6, y = lerp(y0, y1, r(1)) - t * rise * (.5 + r(2)), R = sc * (18 + r(3) * 26);
    const cols = FLEET_COLS[i % FLEET_COLS.length].map(c => mixCol(c, S.haze, haze));
    balloon(cols, x, y, R, { lw: 2.4, boil: .6, key: 'f' + seed + i, lit: 1 });
    g.save(); boilSeed('fb' + seed + i); shape(rrPts(x - R * .16, y + R * .32, R * .32, R * .26, R * .05), { fill: mixCol('#8a5a30', S.haze, haze), lw: 2, ink: rgba(INK, .5), boil: .4 }); g.strokeStyle = rgba(INK, .4); g.lineWidth = 1.5 / curScale(); g.beginPath(); g.moveTo(x - R * .2, y); g.lineTo(x - R * .15, y + R * .32); g.moveTo(x + R * .2, y); g.lineTo(x + R * .15, y + R * .32); g.stroke(); g.restore();
  }
}
/* the launch field: a plane from the horizon down, with tufts, stones and long morning shadows */
function ground(S, cam, horizon, t, o = {}) {
  setCam(cam, 1);
  boilSeed('ground');
  g.fillStyle = lin(0, horizon, 0, horizon + 1400, [[0, S.groundFar], [.25, S.ground], [1, mixCol(S.ground, '#3a2030', .35)]]);
  g.fillRect(-3000, horizon, 8000, 4000);
  shape([[-3000, horizon], [5000, horizon], [5000, horizon + 18], [-3000, horizon + 24]], { fill: rgba(S.haze, .6), ink: null, boil: 0 });
  /* furrows of light and dust */
  for (let i = 0; i < 18; i++) { const y = horizon + 40 + i * i * 7; g.fillStyle = rgba(i % 2 ? '#fff0d0' : '#5a3030', .05 + i * .004); g.fillRect(-3000, y, 8000, 6 + i); }
  const X0 = o.x0 ?? -800, X1 = o.x1 ?? 2000;
  for (let i = 0; i < (o.tufts ?? 120); i++) {
    const r = j => hash(i * 9.1 + j + 50), y = horizon + 30 + Math.pow(r(1), 1.6) * 1100, x = lerp(X0, X1, r(0)), sz = .4 + (y - horizon) / 600;
    boilSeed('tuft' + i);
    const sw = Math.sin(t * 2 + i) * 2 * sz + (o.wind || 0) * 6 * sz;
    for (let b = -2; b <= 2; b++) inkLine([[x + b * 4 * sz, y], [x + b * 7 * sz + sw, y - (12 + 8 * r(b + 3)) * sz]], 2.2 * Math.sqrt(sz), mixCol('#6a7a3a', S.haze, .3), .4);
    if (r(7) > .7) shape(ellPts(x + 20 * sz, y + 2, 10 * sz, 6 * sz, 8), { fill: mixCol(S.rock, '#8a6a5a', .4), lw: 2, ink: rgba(INK, .5), boil: .4 });
  }
}
/* dust and pollen in the low sun, drifting (screen space) */
function motes(t, n = 40, a = .6, seed = 1) {
  screenSpace(); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const r = j => hash(seed * 7 + i * 1.9 + j); const x = (r(0) * W + t * (8 + 20 * r(2)) + Math.sin(t * .7 + i) * 30) % W, y = (r(1) * H - t * (6 + 10 * r(3)) + H * 4) % H, s = 1.5 + r(4) * 3.5; g.fillStyle = `rgba(255,230,180,${a * (.3 + .7 * Math.abs(Math.sin(t * 1.5 + i)))})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  g.restore();
}
/* a cast shadow on the ground under a character or basket */
function groundShadow(x, y, w, a = .35, dx = -1) { g.save(); g.fillStyle = `rgba(40,16,30,${a})`; g.beginPath(); g.ellipse(x + dx * w * .35, y + 4, w * .9, w * .14, 0, 0, TAU); g.fill(); g.restore(); }
