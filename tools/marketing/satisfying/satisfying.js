/* "Satisfying" reel: an oddly-satisfying / ASMR take on the game (one balloon to an empire), as a row of little
   stations on a soft studio table that the camera glides along: a blade slicing a Cappadocia tuff cube into
   coloured strata, a balloon inflating and getting its stripes painted in one stroke, coins stacking into towers,
   town pieces snapping onto the isometric grid beside the real game on a phone, balloons lifting off in a wave,
   the night show lighting up into a heart, and a NO ADS rubber stamp on an App Store-style card. After the stamp
   the camera glides on to a copy of the first station in its first-frame state, so the video loops seamlessly.
   Everything is a pure function of the frame number. HOOK 'a' | 'b' | 'c' changes only the small line of text
   at the top (frames 0-59 and the last 30 frames, so the loop still matches).
   render.js serves this page and calls init(hook, clipCounts) then frame(f). */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FW = 1080, FH = 1920;
export const FRAMES = 600; /* 20 s; frame 600 is frame 0 */
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mx = (a, b, k) => a + (b - a) * k;
const pr = (f, a, b) => cl((f - a) / (b - a), 0, 1);
const eo = k => 1 - Math.pow(1 - k, 3);
const ei2 = k => k * k;
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eis = k => (1 - Math.cos(Math.PI * k)) / 2; /* sine in-out: the smoothest */
const h1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const HOOKS = { a: 'the most satisfying tycoon game?', b: 'this is weirdly satisfying', c: 'one balloon to an empire. satisfying.' };
let HOOK = 'a', COUNTS = {};

/* ======================= canvases ======================= */
const out = document.createElement('canvas'); out.width = FW; out.height = FH; document.body.appendChild(out);
const g = out.getContext('2d');
const acc = document.createElement('canvas'); acc.width = FW; acc.height = FH;
const ag = acc.getContext('2d');
function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function rr2(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const F = (w, s) => `${w} ${s}px ID`;

/* ======================= three ======================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, FW / FH, 20, 30000);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const key = new THREE.DirectionalLight(0xfff3e4, 1.25); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1100, right: 1100, top: 1100, bottom: -1100, near: 10, far: 7000 });
key.shadow.bias = -.0004; key.shadow.normalBias = 1.5; key.shadow.radius = 6;
scene.add(key); scene.add(key.target);
const amb = new THREE.HemisphereLight(0xfff6ee, 0xc8b0a0, .38); scene.add(amb);
const texOf = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const STD = c => new THREE.MeshStandardMaterial(Object.assign({ roughness: .7, metalness: 0 }, typeof c === 'object' ? c : { color: c }));

const STEP = 1600;
const SX = k => k * STEP;

/* the table and the coloured mats of the stations */
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40000, 8000), STD({ color: 0xe2d2c0, roughness: .95 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(SX(4), -1, 0); floor.receiveShadow = true; scene.add(floor);
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const MATS = ['#f2b99a', '#a9d9c8', '#cdbcf0', '#f5d27a', '#a9caf0', '#1f1a44', '#e9dfd4', '#f2b99a'];
MATS.forEach((c, k) => {
  const geo = new THREE.ExtrudeGeometry(rrShape(1240, 2300, 90), { depth: 10, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 3, curveSegments: 24 });
  const m = new THREE.Mesh(geo, STD({ color: c, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(SX(k), -12, 120); m.receiveShadow = true; scene.add(m);
});

/* ---------- station 0 (and its copy, 7): the tuff cube and the blade ---------- */
const STRATA = ['#f7e7d0', '#f3c9a1', '#ea9f78', '#f6dcb8', '#d8765a', '#f1b796', '#c9806a', '#f8e2c6', '#e7a77f', '#f4cfae'];
const strataTex = texOf(cv(512, 512, (c, w, h) => {
  let y = 0, i = 0; const R = (() => { let a = 5; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  const bands = []; while (y < h + 40) { const t = 18 + R() * 46; bands.push([y, t, STRATA[i++ % STRATA.length], R() * 6]); y += t; }
  for (const [y0, t, col, ph] of bands) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 + Math.sin(x / 70 + ph) * 7 + Math.sin(x / 23 + ph * 2) * 2);
    c.lineTo(w, h); c.closePath(); c.fill();
  }
  const d = c.getImageData(0, 0, w, h); for (let p = 0; p < d.data.length; p += 4) { const n = (R() - .5) * 14; d.data[p] += n; d.data[p + 1] += n; d.data[p + 2] += n; } c.putImageData(d, 0, 0);
}));
const tuffTex = texOf(cv(256, 256, (c, w, h) => {
  c.fillStyle = '#e0b088'; c.fillRect(0, 0, w, h); const R = (() => { let a = 9; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  for (let i = 0; i < 2600; i++) { c.fillStyle = R() > .5 ? 'rgba(255,245,230,.25)' : 'rgba(150,100,70,.12)'; c.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
}));
const strataMat = STD({ map: strataTex, roughness: .95 }), tuffMat = STD({ map: tuffTex, roughness: .95 }), topMat = STD({ map: tuffTex, color: 0xffe6cc, roughness: .95 });
const CUBE = { N: 6, T: 56, W: 340, H: 300 };
function makeCube(x0) {
  const grp = new THREE.Group(); grp.position.set(x0, 0, 0); scene.add(grp);
  const { N, T, W, H } = CUBE, D = N * T, slices = [];
  for (let k = 0; k < N; k++) {
    const piv = new THREE.Group(), zf = D / 2 - k * T; piv.position.set(0, 0, zf); grp.add(piv);
    const mats = [tuffMat, tuffMat, topMat, tuffMat, k === 0 ? tuffMat : strataMat, k === N - 1 ? tuffMat : strataMat];
    const m = new THREE.Mesh(new THREE.BoxGeometry(W, H, T - .6), mats); m.position.set(0, H / 2, -T / 2); m.castShadow = m.receiveShadow = true; piv.add(m);
    slices.push(piv);
  }
  /* the blade: a long thin steel blade with a dark handle */
  const blade = new THREE.Group();
  const steelTex = texOf(cv(512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9aa2ae'); gr.addColorStop(.38, '#eef1f5'); gr.addColorStop(.46, '#ffffff'); gr.addColorStop(.55, '#c3c9d2'); gr.addColorStop(1, '#8a929e');
    c.fillStyle = gr; c.fillRect(0, 0, w, h); c.globalAlpha = .08; for (let x = 0; x < w; x += 2) { c.fillStyle = x % 4 ? '#fff' : '#000'; c.fillRect(x, 0, 1, h); }
    c.globalAlpha = 1; const eg = c.createLinearGradient(0, h - 26, 0, h); eg.addColorStop(0, 'rgba(255,255,255,0)'); eg.addColorStop(1, 'rgba(255,255,255,.9)'); c.fillStyle = eg; c.fillRect(0, h - 26, w, 26);
  }));
  const steel = new THREE.Mesh(new THREE.BoxGeometry(470, 170, 3.5), STD({ map: steelTex, metalness: .35, roughness: .18 })); steel.position.set(-20, 85, 0); blade.add(steel);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(470, 6, 2), STD({ color: 0xffffff, metalness: 1, roughness: .05 })); edge.position.set(-20, 2, 0); blade.add(edge);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(170, 54, 34), STD({ color: 0x2b2350, roughness: .35 })); handle.position.set(300, 140, 0); blade.add(handle);
  blade.traverse(o => { if (o.isMesh) o.castShadow = true; }); grp.add(blade);
  return { grp, slices, blade, D };
}
const CUBES = [makeCube(SX(0)), makeCube(SX(7))];
const CUT_AT = [8, 32, 56]; /* each cut: blade down 12 frames, the slice falls 10, a soft thud */
function cubeState(c, t) {
  const { slices, blade, D } = c, { T, H } = CUBE;
  /* blade z between the cuts */
  const bz = k => D / 2 - (k + 1) * T;
  let z = bz(0), y = 330;
  for (let k = 0; k < 3; k++) {
    const a = CUT_AT[k];
    if (t >= a - 8) z = mx(k ? bz(k - 1) : bz(0), bz(k), eis(pr(t, a - 8, a)));
    if (t >= a) y = mx(330, -4, eis(pr(t, a, a + 12)));
    if (t >= a + 12) y = mx(-4, 330, eis(pr(t, a + 12, a + 20)));
  }
  blade.position.set(0, y + 0, z); blade.rotation.set(0, 0, -.06);
  slices.forEach((s, k) => {
    s.rotation.x = 0; s.position.y = 0;
    if (k > 2) return;
    const a = CUT_AT[k] + 12, q = pr(t, a, a + 10);
    if (q <= 0) return;
    s.rotation.x = Math.PI / 2 * ei2(q);
    s.position.y = k * T * ei2(q) + (q >= 1 ? Math.sin(pr(t, a + 10, a + 14) * Math.PI) * 3 : 0);
  });
}

/* ---------- station 1: the hero balloon inflates, its stripes are painted in one stroke ---------- */
const BRAD = 150;
function envelopeGeo(R, segs = 96) {
  const topY = -R * 1.06, mouth = R * 1.45, pts = [];
  for (let i = 0; i <= 60; i++) { const yy = mx(topY, mouth, i / 60); pts.push(new THREE.Vector2(Math.max(.5, envHalf(R, yy)), -yy + mouth)); }
  return new THREE.LatheGeometry(pts, segs);
}
const ENV_H = BRAD * 2.51;
const paintCv = cv(1024, 512, () => {}), paintCtx = paintCv.getContext('2d'), paintTex = texOf(paintCv);
paintTex.wrapS = THREE.RepeatWrapping;
const heroYaw = new THREE.Group(), hero = new THREE.Group(); scene.add(heroYaw); heroYaw.add(hero); /* lying, the envelope points back-left */
const heroEnv = new THREE.Mesh(envelopeGeo(BRAD), STD({ map: paintTex, roughness: .55, side: THREE.DoubleSide })); heroEnv.castShadow = true; hero.add(heroEnv);
function basketMesh(s) {
  const grp = new THREE.Group();
  const wick = texOf(cv(128, 128, (c, w, h) => { c.fillStyle = '#9a6538'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,30,12,.45)'; c.lineWidth = 3; for (let y = 0; y < h; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }));
  const b = new THREE.Mesh(new THREE.BoxGeometry(70 * s, 56 * s, 70 * s), STD({ map: wick, roughness: .9 })); b.position.y = 28 * s; grp.add(b);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(76 * s, 8 * s, 76 * s), STD({ color: 0x5a3820, roughness: .6 })); rim.position.y = 56 * s; grp.add(rim);
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return grp;
}
const heroBasket = basketMesh(1); heroBasket.position.set(SX(1), 0, 40); scene.add(heroBasket);
const ROPES = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1, 6), STD({ color: 0x3a2a22 })); m.castShadow = true; scene.add(m); return m; });
function rope(m, a, b) { const d = b.clone().sub(a), len = d.length(); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const glowTex = texOf(cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.25, 'rgba(255,170,70,.75)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }));
const flameS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(flameS);
const brush = new THREE.Group(); scene.add(brush);
{
  const hnd = new THREE.Mesh(new THREE.CylinderGeometry(7, 9, 200, 16), STD({ color: 0x3b2a58, roughness: .4 })); hnd.position.y = 130; brush.add(hnd);
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(11, 9, 26, 16), STD({ color: 0xd8dade, metalness: 1, roughness: .2 })); fer.position.y = 22; brush.add(fer);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(11, 30, 16).rotateX(Math.PI), STD({ color: 0xffc23d, roughness: .6 })); tip.position.y = -4; brush.add(tip);
  brush.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
const INF = { a: 100, cold: 128, up: 152, paint0: 156, paint1: 198 };
const BASE_RED = '#e5432f', STRIPE = '#ffc23d';
function paintEnvelope(P) {
  const c = paintCtx, w = 1024, h = 512, gw = w / 16;
  c.fillStyle = BASE_RED; c.fillRect(0, 0, w, h);
  /* soft gore seams */
  c.fillStyle = 'rgba(80,10,10,.18)'; for (let i = 0; i < 16; i++) c.fillRect(i * gw - 1, 0, 2, h);
  const n = P * 8;
  for (let j = 0; j < 8; j++) {
    const q = cl(n - j, 0, 1); if (q <= 0) break;
    const x = (2 * j + 1) * gw, down = j % 2 === 0;
    c.fillStyle = STRIPE;
    if (down) c.fillRect(x + 2, 0, gw - 4, h * q); else c.fillRect(x + 2, h * (1 - q), gw - 4, h * q);
    /* the round leading edge of the brush */
    if (q < 1) { c.beginPath(); c.ellipse(x + gw / 2, down ? h * q : h * (1 - q), gw / 2 - 2, 10, 0, 0, 7); c.fill(); }
  }
  paintTex.needsUpdate = true;
}
function heroState(t) {
  const x0 = SX(1);
  /* the inflation: lying deflated, cold-inflated, standing up hot */
  const cold = eo(pr(t, INF.a, INF.cold)), up = eis(pr(t, INF.cold, INF.up));
  const wob = Math.sin(t * .9) * (1 - up) * cold * .03;
  const sr = mx(.16, .84, cold) + .16 * up + wob, sy = mx(.92, 1, cold);
  heroEnv.scale.set(sr, sy, sr);
  const U = new THREE.Vector3(x0, 132, 40);
  const L = new THREE.Vector3(x0 + 50, BRAD * sr * .98 + 2, 30);
  heroYaw.position.copy(L.clone().lerp(U, up)); heroYaw.rotation.set(0, -.75 * (1 - up), 0);
  hero.rotation.set(0, 0, Math.PI / 2 * (1 - up));
  /* spin while painting */
  const P = pr(t, INF.paint0, INF.paint1);
  heroEnv.rotation.y = -Math.PI * 2 * (P * (15 / 16) + 1.5 / 16) + Math.PI;
  paintEnvelope(t < INF.paint0 ? 0 : P);
  /* ropes from the mouth ring to the basket */
  heroYaw.updateMatrixWorld(true);
  const mw = BRAD * .25 * sr;
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b], i) => {
    const top = new THREE.Vector3(a * mw * .7, 0, b * mw * .7).applyMatrix4(hero.matrixWorld);
    rope(ROPES[i], top, new THREE.Vector3(x0 + a * 33, 58, 40 + b * 33));
  });
  /* the burner glow */
  const fl = pr(t, INF.cold - 12, INF.cold - 4) * (1 - pr(t, INF.up + 4, INF.up + 12));
  flameS.visible = fl > 0.01; flameS.position.set(x0, 92 + up * 30, 40); const fs = 70 + 30 * Math.sin(t * 1.9) * .3; flameS.scale.set(fs * fl, fs * 1.4 * fl, 1);
  /* the brush, on the surface in front */
  const show = pr(t, INF.paint0 - 6, INF.paint0) * (1 - pr(t, INF.paint1, INF.paint1 + 8));
  brush.visible = show > 0;
  if (show > 0) {
    const n = P * 8, j = Math.min(7, Math.floor(n)), q = cl(n - j, 0, 1), down = j % 2 === 0, v = down ? q : 1 - q;
    const yy = mx(-BRAD * 1.06, BRAD * 1.45, v), r = envHalf(BRAD, yy);
    const p = new THREE.Vector3(0, -yy + BRAD * 1.45, r + 6).applyMatrix4(hero.matrixWorld);
    brush.position.copy(p).add(new THREE.Vector3(0, 0, 0)); brush.position.y += (1 - show) * 200;
    brush.rotation.set(.35, 0, -.85);
  }
}

/* ---------- station 2: coins stack into three towers ---------- */
const coinTop = texOf(cv(256, 256, (c) => {
  const gr = c.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(.6, '#ffc93d'); gr.addColorStop(1, '#d68a10');
  c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(150,80,0,.55)'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.stroke();
  /* the game's crown */
  c.save(); c.translate(128 - 64, 128 - 52); c.scale(2, 2); c.fillStyle = 'rgba(170,95,0,.55)';
  c.beginPath(); c.moveTo(6, 40); c.lineTo(2, 12); c.lineTo(18, 24); c.lineTo(32, 4); c.lineTo(46, 24); c.lineTo(62, 12); c.lineTo(58, 40); c.closePath(); c.fill(); c.restore();
}));
const coinSide = texOf(cv(256, 16, (c, w, h) => { c.fillStyle = '#ffc23d'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,60,0,.35)'; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 2, h); }));
const coinMats = [STD({ map: coinSide, metalness: .55, roughness: .3 }), STD({ map: coinTop, metalness: .5, roughness: .3 }), STD({ map: coinTop, metalness: .5, roughness: .3 })];
const coinGeo = new THREE.CylinderGeometry(64, 64, 11, 64);
const STACKS = [[-142, 9], [0, 15], [142, 23]], CT = 11.2;
const COINS = [];
{
  let n = 0; const total = STACKS.reduce((a, s) => a + s[1], 0);
  STACKS.forEach(([dx, cnt], si) => {
    for (let k = 0; k < cnt; k++, n++) {
      const m = new THREE.Mesh(coinGeo, coinMats); m.castShadow = m.receiveShadow = true; scene.add(m);
      COINS.push({ m, x: SX(2) + dx, z: 40, y: k * CT + CT / 2, at: 218 + 54 * Math.pow(n / (total - 1), .72), rot: h1(n) * 6 });
    }
  });
}
function coinState(t) {
  for (const c of COINS) {
    const q = pr(t, c.at - 6, c.at);
    c.m.visible = t >= c.at - 6;
    const bounce = t > c.at ? Math.sin(pr(t, c.at, c.at + 3) * Math.PI) * 2.2 : 0;
    c.m.position.set(c.x, c.y + (1 - ei2(q)) * 460 + bounce, c.z); c.m.rotation.set(0, c.rot + (1 - q) * 1.2, 0);
  }
}

/* ---------- station 3: the real town on a phone, pieces snapping onto the grid ---------- */
const SW = 620, SH = 1344, BZ = 24, PR = 100, PD = 46;
const phone = new THREE.Group(); scene.add(phone);
const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
{
  const geo = new THREE.ExtrudeGeometry(rrShape(SW + 2 * BZ, SH + 2 * BZ, PR), { depth: PD - 16, bevelEnabled: true, bevelThickness: 8, bevelSize: 8, bevelSegments: 6, curveSegments: 40 });
  geo.translate(0, 0, -(PD - 16) - 8);
  const body = new THREE.Mesh(geo, [STD({ color: 0x050507, roughness: .1, metalness: .3 }), STD({ color: 0xc9bdb2, roughness: .26, metalness: 1 })]); body.castShadow = true; phone.add(body);
  const sg = new THREE.ShapeGeometry(rrShape(SW, SH, PR - BZ + 6), 40), p = sg.attributes.position, uv = sg.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + SW / 2) / SW, (p.getY(i) + SH / 2) / SH);
  const scr = new THREE.Mesh(sg, screenMat); scr.position.z = .8; phone.add(scr);
  const isl = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(150, 44, 22), 16), new THREE.MeshBasicMaterial({ color: 0 })); isl.position.set(0, SH / 2 - 44, 1.4); phone.add(isl);
}
const PS = .38;
phone.scale.setScalar(PS); phone.position.set(SX(3) - 20, (SH / 2 + BZ) * PS * Math.cos(.28) + 4, -330); phone.rotation.set(-.28, 0, 0);
const stand = new THREE.Mesh(new THREE.BoxGeometry(260, 24, 120), STD({ color: 0xe6c88a, roughness: .6 })); stand.position.set(SX(3) - 20, 12, -300); stand.castShadow = stand.receiveShadow = true; scene.add(stand);
const BOARD = new THREE.Group(); BOARD.position.set(SX(3), 0, 230); BOARD.rotation.y = Math.PI / 4; scene.add(BOARD);
const CELL = 118;
{
  const gridTex = texOf(cv(512, 512, (c, w, h) => { c.fillStyle = '#f7e2bd'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,110,60,.35)'; c.lineWidth = 4; for (let i = 0; i <= 3; i++) { const p = 40 + i * (w - 80) / 3; c.beginPath(); c.moveTo(p, 40); c.lineTo(p, h - 40); c.stroke(); c.beginPath(); c.moveTo(40, p); c.lineTo(w - 40, p); c.stroke(); } }));
  const plate = new THREE.Mesh(new THREE.BoxGeometry(CELL * 3 + 56, 16, CELL * 3 + 56), [STD(0xe9c98f), STD(0xe9c98f), STD({ map: gridTex, roughness: .8 }), STD(0xe9c98f), STD(0xe9c98f), STD(0xe9c98f)]);
  plate.position.y = 8; plate.receiveShadow = plate.castShadow = true; BOARD.add(plate);
}
const PIECES = [];
{
  const M = c => STD({ color: c, roughness: .8, flatShading: true });
  const box = (w, d, h, c) => { const gg = new THREE.BoxGeometry(w, h, d); gg.translate(0, h / 2, 0); return new THREE.Mesh(gg, M(c)); };
  const make = type => {
    const grp = new THREE.Group();
    if (type === 'hq') { grp.add(box(84, 84, 110, '#f3d6b0')); const a = box(56, 56, 90, '#ffe7c4'); a.position.y = 110; grp.add(a); const s = new THREE.Mesh(new THREE.ConeGeometry(30, 56, 4).rotateY(Math.PI / 4), M('#e5432f')); s.position.y = 228; grp.add(s); }
    else if (type === 'chimney') { const cn = new THREE.Mesh(new THREE.ConeGeometry(36, 150, 20), M('#ecc49a')); cn.position.y = 75; grp.add(cn); const cap = new THREE.Mesh(new THREE.ConeGeometry(32, 38, 20), M('#8a5a48')); cap.position.y = 150; grp.add(cap); }
    else if (type === 'hangar') { grp.add(box(96, 96, 16, '#e8cfa8')); const r = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 96, 20, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), M('#d2553a')); r.position.y = 16; grp.add(r); }
    else if (type === 'field') { grp.add(box(100, 100, 8, '#9ccf6a')); }
    else { const h = type === 'tall' ? 96 : 64; grp.add(box(80, 80, h, type === 'tall' ? '#ffd9a8' : '#ffe7c4')); const par = box(86, 86, 10, type === 'tall' ? '#14a39a' : '#e5432f'); par.position.y = h; grp.add(par); if (type === 'dome') { const dm = new THREE.Mesh(new THREE.SphereGeometry(28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#fff3dc')); dm.position.y = h + 8; grp.add(dm); } }
    grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return grp;
  };
  const plan = [[1, 1, 'hq'], [0, 0, 'house'], [2, 0, 'chimney'], [0, 2, 'dome'], [2, 2, 'hangar'], [1, 0, 'tall'], [0, 1, 'chimney'], [2, 1, 'house'], [1, 2, 'field']];
  plan.forEach(([i, j, type], n) => { const p = make(type); p.position.set((i - 1) * CELL, 16, (j - 1) * CELL); BOARD.add(p); PIECES.push({ p, at: 304 + n * 6.4 }); });
}
function townState(t) {
  for (const { p, at } of PIECES) {
    const q = pr(t, at - 6, at); p.visible = t >= at - 6;
    p.position.y = 16 + (1 - ei2(q)) * 300;
    const sq = t >= at ? Math.sin(pr(t, at, at + 5) * Math.PI) : 0;
    p.scale.set(1 + sq * .07, 1 - sq * .12, 1 + sq * .07);
  }
}
async function townScreen(t) {
  const n = PIECES.filter(p => t >= p.at).length;
  const id = n < 3 ? 'town10' : n < 6 ? 'town40' : 'town90', seg = n < 3 ? 0 : n < 6 ? PIECES[2].at : PIECES[5].at;
  return clipTex(id, Math.max(0, t - Math.max(seg, 290)));
}

/* ---------- station 4: balloons lift off in a wave ---------- */
const BAL_COLS = [['#ff5e3a', '#ffc23d'], ['#14a39a', '#e8fff9'], ['#9b7be0', '#f2ebff'], ['#5aa9e6', '#eaf4fc'], ['#ff6fa8', '#fff0f6'], ['#22a45d', '#fff3b0'], ['#2b2350', '#ffc23d'], ['#e5432f', '#ffffff']];
const goreTex = BAL_COLS.map(([a, b]) => texOf(cv(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 16; i++) c.fillRect(i * w / 16, 0, 1, h); })));
const smallEnv = envelopeGeo(46, 48);
const WAVE = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
  const grp = new THREE.Group(), i = WAVE.length;
  const env = new THREE.Mesh(smallEnv, STD({ map: goreTex[i % 8], roughness: .55 })); env.position.y = 64; grp.add(env);
  const bk = basketMesh(.42); grp.add(bk);
  grp.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fl.position.y = 54; grp.add(fl);
  grp.position.set(SX(4) + (c - 1.5) * 150, 0, (r - 1) * 170 + 60); scene.add(grp);
  WAVE.push({ grp, fl, env, at: 384 + (c + (2 - r)) * 3.4, ph: h1(i) * 6 });
}
function waveState(t) {
  for (const w of WAVE) {
    const q = pr(t, w.at, w.at + 44), k = eis(q);
    w.grp.position.y = k * 900 + (q > 0 ? Math.sin((t - w.at) * .12 + w.ph) * 6 * q : 0);
    w.env.rotation.y = t * .01 + w.ph;
    const f = pr(t, w.at - 6, w.at) * (1 - pr(t, w.at + 20, w.at + 34)); w.fl.visible = f > .01; w.fl.scale.set(34 * f, 46 * f, 1);
  }
}

/* ---------- station 5: the night show lights up into a heart ---------- */
const HEART = [];
{
  const n = 34, hp = a => [16 * Math.pow(Math.sin(a), 3), 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)];
  /* evenly spaced along the curve (no clump at the top cusp) */
  const fine = Array.from({ length: 2001 }, (_, i) => hp(i / 2000 * Math.PI * 2)), cum = [0];
  for (let i = 1; i < fine.length; i++) cum.push(cum[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  for (let i = 0; i < n; i++) {
    const L = cum[cum.length - 1] * i / n, j = cum.findIndex(c => c >= L), [hx, hy] = fine[j];
    const grp = new THREE.Group();
    const mat = STD({ map: goreTex[i % 8], roughness: .55, emissive: 0xff8a2a, emissiveIntensity: 0, color: 0x6a5a7a });
    const env = new THREE.Mesh(envelopeGeo(26, 32), mat); grp.add(env);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 })); gl.position.y = 40; gl.scale.set(150, 150, 1); grp.add(gl);
    grp.position.set(SX(5) + hx * 19, 40 + (Math.sin(i) * 6), -hy * 19 + 60); env.castShadow = true; scene.add(grp);
    /* lit from the bottom tip up both sides at once */
    const d = Math.min(i, n - i);
    HEART.push({ grp, mat, gl, env, at: 452 + (n / 2 - d) * 2.5, ph: h1(i + 3) * 6 });
  }
}
function heartState(t) {
  for (const b of HEART) {
    const q = pr(t, b.at, b.at + 5);
    b.mat.emissiveIntensity = 1.1 * q; b.mat.color.setRGB(mx(.42, 1, q), mx(.36, .92, q), mx(.48, .85, q));
    b.gl.material.opacity = .75 * q;
    const pop = Math.sin(pr(t, b.at, b.at + 6) * Math.PI) * .14; b.grp.scale.setScalar(1 + pop);
    b.grp.position.y = 40 + Math.sin(t * .08 + b.ph) * 5;
  }
}

/* ---------- station 6: the App Store-style card and the NO ADS stamp ---------- */
const IMG = {};
let CARD, STAMP;
function buildCard() {
  CARD = cv(1080, 1736, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#9a9aa2'; c.font = F(700, 34); c.textAlign = 'center'; c.letterSpacing = '1px'; c.fillText('on the App Store', w / 2, 110);
    const ix = 80, iy = 190, is = 300;
    c.save(); c.shadowColor = 'rgba(40,20,60,.25)'; c.shadowBlur = 36; c.shadowOffsetY = 14; c.fillStyle = '#000'; rr2(c, ix, iy, is, is, is * .225); c.fill(); c.restore();
    c.save(); rr2(c, ix, iy, is, is, is * .225); c.clip(); c.drawImage(IMG.icon, ix, iy, is, is); c.restore();
    const tx = ix + is + 44; c.textAlign = 'left'; c.letterSpacing = '-1.5px';
    c.fillStyle = '#111114'; c.font = F(800, 66); c.fillText('Balloon Baron:', tx, iy + 74); c.fillText('Cappadocia', tx, iy + 148);
    c.letterSpacing = '0px'; c.fillStyle = '#8a8a90'; c.font = F(600, 36); c.fillText('Build a balloon empire', tx, iy + 204);
    c.fillStyle = '#1a6dff'; rr2(c, tx, iy + 230, 178, 70, 35); c.fill();
    c.fillStyle = '#fff'; c.font = F(800, 38); c.textAlign = 'center'; c.fillText('Get', tx + 89, iy + 278);
    c.fillStyle = '#9a9aa0'; c.font = F(600, 24); c.textAlign = 'left'; c.fillText('In-App', tx + 198, iy + 258); c.fillText('Purchases', tx + 198, iy + 286);
    const ry = iy + is + 100; c.strokeStyle = '#e6e6ea'; c.lineWidth = 2; c.beginPath(); c.moveTo(80, ry - 44); c.lineTo(w - 80, ry - 44); c.stroke();
    [['CATEGORY', 'Simulation'], ['LANGUAGES', 'EN + 6 more'], ['MADE BY', 'Indie dev']].forEach(([a, b], i) => {
      const x = 80 + i * 307 + 153; c.textAlign = 'center'; c.fillStyle = '#a0a0a6'; c.font = F(700, 22); c.letterSpacing = '1px'; c.fillText(a, x, ry);
      c.fillStyle = '#4a4a52'; c.font = F(800, 36); c.letterSpacing = '0px'; c.fillText(b, x, ry + 50);
    });
    const sy = ry + 110, sw = 290, sh = sw * 2880 / 1329;
    IMG.shots.forEach((im, i) => { const x = 80 + i * (sw + 25); c.save(); rr2(c, x, sy, sw, sh, 30); c.clip(); c.drawImage(im, x, sy, sw, sh); c.restore(); });
  });
  STAMP = cv(900, 420, (c, w, h) => {
    const red = '#e3262c';
    c.fillStyle = 'rgba(255,255,255,.9)'; rr2(c, 18, 18, w - 36, h - 36, 40); c.fill();
    c.strokeStyle = red; c.lineWidth = 18; rr2(c, 18, 18, w - 36, h - 36, 40); c.stroke(); c.lineWidth = 6; rr2(c, 44, 44, w - 88, h - 88, 26); c.stroke();
    c.fillStyle = red; c.font = F(900, 236); c.letterSpacing = '6px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NO ADS', w / 2 + 3, h / 2 + 14);
    c.globalCompositeOperation = 'destination-out'; const R = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
    for (let i = 0; i < 2600; i++) { c.globalAlpha = .35 + R() * .65; c.beginPath(); c.arc(R() * w, R() * h, R() < .97 ? R() * 2.2 + .4 : R() * 7 + 2, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  });
}
const CW = 600, CH = CW * 1736 / 1080;
let card, decal;
const STAMPER = new THREE.Group(); scene.add(STAMPER);
const SROT = -.14, STAMP_AT = 540, DECAL = { x: 0, z: 150 };
function buildStore() {
  const ct = texOf(CARD);
  card = new THREE.Mesh(new THREE.BoxGeometry(CW, 6, CH), [STD(0xf4f4f4), STD(0xf4f4f4), STD({ map: ct, roughness: .75 }), STD(0xf4f4f4), STD(0xf4f4f4), STD(0xf4f4f4)]);
  card.position.set(SX(6), 3, 60); card.castShadow = card.receiveShadow = true; scene.add(card);
  decal = new THREE.Mesh(new THREE.PlaneGeometry(470, 470 * 420 / 900), new THREE.MeshStandardMaterial({ map: texOf(STAMP), transparent: true, roughness: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  decal.rotation.set(-Math.PI / 2, 0, SROT); decal.position.set(SX(6) + DECAL.x, 6.5, 60 + DECAL.z); decal.receiveShadow = true; scene.add(decal);
  const wood = STD({ color: 0xb98454, roughness: .55 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(490, 46, 240), wood); base.position.y = 23 + 14; STAMPER.add(base);
  const rub = new THREE.Mesh(new THREE.BoxGeometry(476, 14, 228), STD({ color: 0xd0262c, roughness: .7 })); rub.position.y = 7; STAMPER.add(rub);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(30, 40, 150, 24), wood); neck.position.y = 60 + 75; STAMPER.add(neck);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(62, 32, 20), STD({ color: 0x2b2350, roughness: .35 })); knob.position.y = 60 + 150 + 40; knob.scale.y = .8; STAMPER.add(knob);
  STAMPER.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
function storeState(t) {
  /* drops in from above, hovers, presses, holds, lifts away */
  const S = STAMP_AT;
  let y = 1500;
  if (t >= S - 26) y = mx(1500, 560, eo(pr(t, S - 26, S - 14)));
  if (t >= S - 14) y = mx(560, 6.5, eio(pr(t, S - 14, S)));
  if (t >= S) y = 6.5;
  if (t >= S + 6) y = mx(6.5, 1500, eis(pr(t, S + 6, S + 26)));
  STAMPER.position.set(SX(6) + DECAL.x, y, 60 + DECAL.z); STAMPER.rotation.set(0, SROT, 0);
  const sq = t >= STAMP_AT && t < STAMP_AT + 6 ? Math.sin(pr(t, STAMP_AT, STAMP_AT + 6) * Math.PI) : 0;
  STAMPER.scale.set(1 + sq * .03, 1 - sq * .08, 1 + sq * .03);
  decal.visible = t >= STAMP_AT;
  /* the card dips a hair under the press */
  card.position.y = 3 - sq * 2;
}

/* ---------- textures from the game ---------- */
const TEXC = new Map();
function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; }); }
async function clipTex(id, i) {
  const n = COUNTS[id]; if (!n) throw new Error('no clip ' + id);
  const url = `/clips/${id}/${String(cl(Math.floor(i), 0, n - 1)).padStart(4, '0')}.jpg`;
  if (TEXC.has(url)) return TEXC.get(url);
  const t = new THREE.Texture(await loadImage(url)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; TEXC.set(url, t);
  if (TEXC.size > 40) { const [u, old] = TEXC.entries().next().value; old.dispose(); TEXC.delete(u); }
  return t;
}

/* ======================= the camera's path ======================= */
/* holds at each station; between them the camera glides (sine in-out) */
const HOLD = [[0, 0, 84], [1, 96, 204], [2, 216, 282], [3, 294, 366], [4, 378, 432], [5, 444, 500], [6, 512, 574], [7, 600, 700]];
/* per station: look-at height and depth, distance, pitch */
const VIEW = [{ y: 250, z: 110, d: 2000, p: .72 }, { y: 240, z: 40, d: 1600, p: .5 }, { y: 150, z: 40, d: 1850, p: .6 }, { y: 230, z: -20, d: 2450, p: .7 },
  { y: 200, z: 60, d: 2050, p: .66 }, { y: 60, z: 40, d: 2350, p: 1.0 }, { y: 0, z: 40, d: 2500, p: 1.25 }];
VIEW[7] = VIEW[0];
function camAt(t) {
  let s = 0, k = 0;
  for (let i = 0; i < HOLD.length; i++) {
    const [st, a, b] = HOLD[i];
    if (t >= a && t <= b) { s = st; k = 0; break; }
    const nx = HOLD[i + 1];
    if (nx && t > b && t < nx[1]) { s = st; k = eis(pr(t, b, nx[1])); break; }
  }
  const s1 = Math.min(s + 1, 7), a = VIEW[s], b = VIEW[s1];
  return { x: mx(SX(s), SX(s1), k), pitch: mx(a.p, b.p, k), y: mx(a.y, b.y, k), z: mx(a.z, b.z, k), d: mx(a.d, b.d, k), st: s, k };
}
function night(x) { return 1 - cl(Math.abs(x - SX(5)) / (STEP * .8), 0, 1); }

/* ======================= one frame ======================= */
const STDMATS = [];
async function draw(t) {
  t = ((t % FRAMES) + FRAMES) % FRAMES;
  const c = camAt(t);
  /* camera: looking down at the station, a slow drift for life */
  const tx = c.x, tz = c.z, dist = c.d;
  const drift = Math.sin(t / FRAMES * Math.PI * 2) * 14;
  camera.position.set(tx + drift, c.y + Math.sin(c.pitch) * dist, tz + Math.cos(c.pitch) * dist);
  camera.lookAt(tx + drift, c.y, tz);
  key.position.set(tx - 900, 1900, 1100); key.target.position.set(tx, 0, 60);
  /* night at station 5 */
  const n = night(tx);
  key.intensity = 1.25 * (1 - .85 * n); amb.intensity = .38 * (1 - .7 * n);
  for (const m of STDMATS) m.envMapIntensity = 1 - .8 * n;
  /* stations: station 0 and its copy are the same state at loop time 0 */
  cubeState(CUBES[0], t); cubeState(CUBES[1], 0);
  heroState(t); coinState(t); townState(t); waveState(t); heartState(t); storeState(t);
  const st = await townScreen(t); if (screenMat.map !== st) { screenMat.map = st; screenMat.needsUpdate = true; }
  scene.background = new THREE.Color().setRGB(mx(.93, .08, n), mx(.89, .07, n), mx(.84, .16, n));
  renderer.render(scene, camera);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.drawImage(renderer.domElement, 0, 0);
  overlay(t);
}
/* the small hook line (first 2 s, and fading back in for the loop) and the stamp's small print */
function pill(text, y, a, o = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.letterSpacing = '-.5px'; g.textAlign = 'center';
  let size = o.size || 52; g.font = F(o.w || 800, size);
  while (g.measureText(text).width > 760 && size > 30) { size -= 2; g.font = F(o.w || 800, size); } /* fit inside the safe zone */
  o = Object.assign({}, o, { size });
  const tw = g.measureText(text).width, x = 465, h = size * 1.7;
  g.shadowColor = 'rgba(40,20,40,.18)'; g.shadowBlur = 30; g.shadowOffsetY = 8;
  g.fillStyle = o.bg || 'rgba(255,255,255,.92)'; rr2(g, x - tw / 2 - 34, y - h / 2, tw + 68, h, h / 2); g.fill();
  g.shadowColor = 'transparent'; g.fillStyle = o.fg || '#2a1d3a'; g.fillText(text, x, y + (o.size || 52) * .35);
  g.restore();
}
function overlay(t) {
  const a = t < 48 ? 1 : t < 58 ? 1 - eis(pr(t, 48, 58)) : t > 586 ? eis(pr(t, 586, 600)) : 0;
  pill(HOOKS[HOOK], 320, a, { size: 60 });
  pill('No energy timers.', 1440, eis(pr(t, STAMP_AT + 12, STAMP_AT + 20)) * (1 - eis(pr(t, 574, 584))), { size: 46, bg: 'rgba(42,29,58,.92)', fg: '#fff', w: 700 });
  /* a whisper of grain and vignette */
  const gr = g.createRadialGradient(FW / 2, FH / 2, FH * .35, FW / 2, FH / 2, FH * .78); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,20,30,.22)'); g.fillStyle = gr; g.fillRect(0, 0, FW, FH);
}
function subframes(t) { const c = camAt(t); return c.k > 0 && c.k < 1 ? 4 : 2; }
export async function frame(f, q = .93) {
  const n = subframes(f);
  for (let i = 0; i < n; i++) { await draw(f + (i / n - .5) * .5); ag.globalAlpha = 1 / (i + 1); ag.drawImage(out, 0, 0); }
  ag.globalAlpha = 1;
  return q === 'png' ? acc.toDataURL('image/png') : acc.toDataURL('image/jpeg', q);
}
export async function init(hook, counts) {
  HOOK = hook; COUNTS = counts;
  await Promise.all(['900 100px ID', '800 100px ID', '700 100px ID', '600 100px ID'].map(f => document.fonts.load(f)));
  IMG.icon = await loadImage('/BalloonBaron/Assets.xcassets/AppIcon.appiconset/AppIcon.png');
  IMG.shots = await Promise.all([['empire', 45], ['show', 60], ['ceremony', 40]].map(([id, i]) => loadImage(`/clips/${id}/${String(i).padStart(4, '0')}.jpg`)));
  buildCard(); buildStore();
  scene.traverse(o => { if (o.isMesh) { for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !STDMATS.includes(m)) STDMATS.push(m); } });
  return FRAMES;
}
window.init = init; window.frame = frame; window.READY = true;
