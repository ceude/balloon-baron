/* "Pop-out" reel: a phone playing real gameplay (the prototype clips captured by ../reels/capture.js) in a lit 3D
   scene, with the game's balloons, coins, passengers, town, crown and map pins bursting OUT of the screen, editorial
   kinetic type on a 120 BPM grid (one beat = 15 frames), and an App Store-style product page with a NO ADS stamp.
   Everything is a pure function of the frame number, so every render is identical.
   Three hooks share the body: HOOK 'a' | 'b' | 'c' changes only frames 0-59.
   render.js serves this page and calls init(hook, clipCounts) then frame(f) for every frame. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FW = 1080, FH = 1920, BT = 15;
export const FRAMES = 480; /* 16 s */
const bt = n => Math.round(n * BT);
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mx = (a, b, k) => a + (b - a) * k;
const pr = (f, a, b) => cl((f - a) / (b - a), 0, 1);
const eo = k => 1 - Math.pow(1 - k, 3);
const eo5 = k => 1 - Math.pow(1 - k, 5);
const ei = k => k * k * k;
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const back = (k, s = 1.9) => { const c = s + 1; return 1 + c * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
const h1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, at, len = 6) => t < at ? 0 : Math.exp(-(t - at) / len * 3);

let HOOK = 'a', COUNTS = {};

/* ======================= canvases ======================= */
const out = document.createElement('canvas'); out.width = FW; out.height = FH; document.body.appendChild(out);
const g = out.getContext('2d');
const acc = document.createElement('canvas'); acc.width = FW; acc.height = FH;
const ag = acc.getContext('2d');
function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }

/* ======================= three ======================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const CAMZ = 4300;
const camera = new THREE.PerspectiveCamera(30, FW / FH, 20, 30000);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const sunL = new THREE.DirectionalLight(0xfff0dc, 1.7); sunL.position.set(-900, 1600, 2400); scene.add(sunL);
scene.add(new THREE.AmbientLight(0xffffff, .35));
const texOf = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* ---------- the phone: titanium rim, black glass, the screen, the island, a moving sheen ---------- */
const SW = 620, SH = 1344, BZ = 24, PR = 100, PD = 46;
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
function planarUV(geo, w, h, fn) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const [u, v] = fn ? fn(p.getX(i), p.getY(i)) : [(p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h]; uv.setXY(i, u, v); }
  uv.needsUpdate = true;
}
const rig = new THREE.Group(); scene.add(rig);          /* camera shake / whip offsets */
const phone = new THREE.Group(); rig.add(phone);        /* origin = centre of the screen surface; +z out of the screen */
const glassMat = new THREE.MeshStandardMaterial({ color: 0x050507, roughness: .1, metalness: .3 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xb9aea4, roughness: .26, metalness: 1 });
{
  const geo = new THREE.ExtrudeGeometry(rrShape(SW + 2 * BZ, SH + 2 * BZ, PR), { depth: PD - 16, bevelEnabled: true, bevelThickness: 8, bevelSize: 8, bevelSegments: 6, curveSegments: 40 });
  geo.translate(0, 0, -(PD - 16) - 8);
  phone.add(new THREE.Mesh(geo, [glassMat, rimMat]));
  for (const [x, y, h] of [[-1, 330, 120], [-1, 170, 120], [-1, 470, 60], [1, 260, 190]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(10, h, 22), rimMat); b.position.set(x * (SW / 2 + BZ + 9), y, -PD / 2); phone.add(b);
  }
}
const screenGeo = new THREE.ShapeGeometry(rrShape(SW, SH, PR - BZ + 6), 40); planarUV(screenGeo, SW, SH);
const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
const screen = new THREE.Mesh(screenGeo, screenMat); screen.position.z = .8; phone.add(screen);
{
  const isl = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(150, 44, 22), 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  isl.position.set(0, SH / 2 - 44, 1.4); phone.add(isl);
}
const sheenTex = texOf(cv(512, 4, (c, w) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.42, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(.56, 'rgba(255,255,255,.12)'); gr.addColorStop(.64, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, 4); }));
const sheenGeo = new THREE.ShapeGeometry(rrShape(SW, SH, PR - BZ + 6), 40); planarUV(sheenGeo, SW, SH, (x, y) => [((x + SW / 2) / SW * .45 + (y + SH / 2) / SH * .55) * .5, .5]);
const sheenMat = new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5, toneMapped: false });
const sheen = new THREE.Mesh(sheenGeo, sheenMat); sheen.position.z = 2; phone.add(sheen);
/* a soft shadow on the "wall" behind the phone */
const softTex = texOf(cv(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }));
const wallShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: .45 }));
wallShadow.scale.set(SW * 1.5, SH * 1.25, 1); wallShadow.position.set(40, -70, -420); phone.add(wallShadow);

/* ---------- screen content ---------- */
const TEXC = new Map();
function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; }); }
async function clipTex(id, i) {
  const n = COUNTS[id]; if (!n) throw new Error('no clip ' + id);
  const k = cl(Math.floor(i), 0, n - 1), url = `/clips/${id}/${String(k).padStart(4, '0')}.jpg`;
  if (TEXC.has(url)) { const t = TEXC.get(url); TEXC.delete(url); TEXC.set(url, t); return t; }
  const t = new THREE.Texture(await loadImage(url)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  TEXC.set(url, t);
  if (TEXC.size > 48) { const [u, old] = TEXC.entries().next().value; old.dispose(); TEXC.delete(u); }
  return t;
}
const IMG = {};

/* screen-image coordinates (0..1 across, 0..1 down) to phone-local */
const sp = (u, v, z = 0) => new THREE.Vector3((u - .5) * SW, (.5 - v) * SH, z);

/* ---------- balloons: the game's own balloon art (art2.js) as camera-facing sprites ---------- */
const BR = 170;
function balloonCanvas(d, o = {}) {
  const R = BR;
  return layer(Math.ceil(R * 2.5), Math.ceil(R * 3.55), () => {
    if (o.night) {
      const gr = ctx.createRadialGradient(R * 1.25, R * 1.3, R * .2, R * 1.25, R * 1.3, R * 1.25);
      gr.addColorStop(0, 'rgba(255,170,80,.42)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, R * 2.5, R * 3.55);
    }
    balloon2(R * 1.25, R * 1.15, R, { cols: d.cols, pattern: d.pattern, pc: d.pc, burn: o.burn || 0, people: 3, light: 1, sky: o.night ? '#6a4aa8' : '#ff9a7a', rim: o.night ? '#ffd08a' : '#ffe2b8', gores: 16, glow: o.night ? .85 : 0 });
  });
}
const BTEX = { day: [], burn: [], night: [] };
const shadowTex = texOf(cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,6,30,.9)'); gr.addColorStop(.6, 'rgba(20,6,30,.35)'); gr.addColorStop(1, 'rgba(20,6,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }));
const BAL = [];
function makeBalloons(n) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false });
    const s = new THREE.Sprite(m); s.center.set(.5, 1 - 1.15 / 3.55); s.visible = false; phone.add(s);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
    sh.visible = false; phone.add(sh);
    BAL.push({ s, sh });
  }
}
let balN = 0;
/* a balloon at phone-local p (envelope centre), radius r */
function balloon(p, r, o = {}) {
  const b = BAL[balN++]; if (!b) return;
  const set = o.night ? BTEX.night : (o.burn ? BTEX.burn : BTEX.day), d = (o.d ?? balN) % set.length;
  b.s.material.map = set[d]; b.s.material.opacity = o.a ?? 1; b.s.material.needsUpdate = b.s.material.map !== b.last; b.last = b.s.material.map;
  b.s.position.copy(p); b.s.scale.set(r * 2.5, r * 3.55, 1); b.s.visible = true;
  b.s.material.rotation = o.rot || 0;
  /* its shadow on the screen, softer and fainter the higher it is */
  const z = p.z;
  if (o.shadow !== false && z > 5 && Math.abs(p.x) < SW / 2 - 20 && Math.abs(p.y - z * .25) < SH / 2 - 20) {
    b.sh.visible = true; b.sh.position.set(p.x + z * .12, p.y - z * .28, 1.2);
    const k = 1 + z / 500; b.sh.scale.set(r * 1.9 * k, r * 1.5 * k, 1); b.sh.material.opacity = (o.a ?? 1) * .55 * Math.exp(-z / 900);
  }
}

/* ---------- puffs (dust, smoke) and additive sparks ---------- */
const puffTex = texOf(cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }));
const PUFF = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; phone.add(s); PUFF.push(s); }
let puffN = 0;
function puff(p, r, a, col = 0xf2dcc0) { const s = PUFF[puffN++]; if (!s) return; s.position.copy(p); s.scale.set(r, r, 1); s.material.opacity = a; s.material.color.setHex(col); s.visible = true; }
const SPARK_N = 900;
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARK_N * 3), 3));
sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARK_N * 3), 3));
const dotTex = texOf(cv(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ map: dotTex, size: 26, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
sparks.frustumCulled = false; phone.add(sparks);
let sparkN = 0;
function spark(x, y, z, r, gg, b) {
  if (sparkN >= SPARK_N) return;
  sparkGeo.attributes.position.setXYZ(sparkN, x, y, z); sparkGeo.attributes.color.setXYZ(sparkN, r, gg, b); sparkN++;
}

/* ---------- coins and passengers (instanced, lit) ---------- */
const COIN_N = 160;
const coinGeo = new THREE.CylinderGeometry(26, 26, 6, 40); coinGeo.rotateX(Math.PI / 2);
const coins = new THREE.InstancedMesh(coinGeo, new THREE.MeshStandardMaterial({ color: 0xffd04a, metalness: .85, roughness: .3, emissive: 0xb86a00, emissiveIntensity: .55 }), COIN_N);
coins.frustumCulled = false; phone.add(coins);
let coinN = 0;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
function coin(p, rx, ry, s = 1) { if (coinN >= COIN_N) return; _e.set(rx, ry, 0); _q.setFromEuler(_e); _s.set(s, s, s); _m.compose(p, _q, _s); coins.setMatrixAt(coinN++, _m); }
const PAX_N = 70;
const paxBody = new THREE.InstancedMesh((() => { const gg = new THREE.CapsuleGeometry(8, 16, 4, 10); gg.rotateX(Math.PI / 2); return gg; })(), new THREE.MeshStandardMaterial({ roughness: .55, metalness: 0 }), PAX_N);
const paxHead = new THREE.InstancedMesh(new THREE.SphereGeometry(7.5, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf0c49a, roughness: .6 }), PAX_N);
paxBody.frustumCulled = paxHead.frustumCulled = false; phone.add(paxBody); phone.add(paxHead);
const PAXC = ['#e5432f', '#14a39a', '#ffc23d', '#9b7be0', '#5aa9e6', '#ff6fa8', '#22a45d'].map(c => new THREE.Color(c));
for (let i = 0; i < PAX_N; i++) paxBody.setColorAt(i, PAXC[i % PAXC.length]);
let paxN = 0;
function pax(p, rx, ry) {
  if (paxN >= PAX_N) return;
  _e.set(rx, ry, 0); _q.setFromEuler(_e); _s.set(1.7, 1.7, 1.7); _m.compose(p, _q, _s); paxBody.setMatrixAt(paxN, _m);
  const hp = new THREE.Vector3(0, 0, 37).applyQuaternion(_q).add(p); _m.compose(hp, _q, _s); paxHead.setMatrixAt(paxN, _m); paxN++;
}

/* ---------- the town: low-poly buildings in the game's colours that rise out of the screen ---------- */
const TOWN = new THREE.Group(); phone.add(TOWN);
const BLD = [];
{
  const R = (() => { let a = 99; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  const wallC = ['#ffd9a8', '#f7c48a', '#ffe7c4', '#f2b47e', '#ffcf9e'], awC = ['#e5432f', '#14a39a', '#ffc23d', '#9b7be0', '#ff6fa8'];
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, flatShading: true });
  const box = (w, d, h, c) => { const gg = new THREE.BoxGeometry(w, d, h); gg.translate(0, 0, h / 2); return new THREE.Mesh(gg, M(c)); };
  /* a grid over the town on the screen (screen-image u 0.12..0.88, v 0.40..0.78), isometric-ish rows */
  const spots = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const u = .1 + c * .16 + (r % 2) * .08 + (R() - .5) * .03, v = .36 + r * .068 + (R() - .5) * .015;
    if (u > .9) continue;
    spots.push({ u, v, d: Math.hypot(u - .5, (v - .6) * 1.6) });
  }
  spots.sort((a, b) => a.d - b.d);
  spots.forEach((s, k) => {
    const grp = new THREE.Group(), r = R();
    let type = k === 0 ? 'hq' : k === 3 ? 'hangar' : r < .22 ? 'chimney' : r < .36 ? 'dome' : 'house';
    if (type === 'hq') {
      grp.add(box(90, 90, 120, '#f3d6b0')); const t2 = box(60, 60, 110, '#f8e4c4'); t2.position.z = 120; grp.add(t2);
      const t3 = box(36, 36, 60, '#ffc23d'); t3.position.z = 230; grp.add(t3);
      const sp2 = new THREE.Mesh(new THREE.ConeGeometry(26, 60, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4), M('#e5432f')); sp2.position.z = 320; grp.add(sp2);
    } else if (type === 'hangar') {
      const hg = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 130, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), M('#c8553a'));
      hg.rotation.set(0, 0, 0); hg.position.z = 0; const base = box(130, 110, 20, '#e8cfa8'); grp.add(base);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 130, 20, 1, false, -Math.PI / 2, Math.PI), M('#d2553a'));
      roof.rotation.set(0, 0, Math.PI / 2); roof.position.z = 20; grp.add(roof);
    } else if (type === 'chimney') {
      const h = 150 + R() * 110, cn = new THREE.Mesh(new THREE.ConeGeometry(40, h, 18).rotateX(Math.PI / 2), M('#e9c49a')); cn.position.z = h / 2; grp.add(cn);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(36, 40, 18).rotateX(Math.PI / 2), M('#8a5a48')); cap.position.z = h * .86 + 14; grp.add(cap);
    } else {
      const w = 58 + R() * 30, d = 52 + R() * 24, h = 60 + R() * 80;
      grp.add(box(w, d, h, wallC[Math.floor(R() * 5)]));
      const par = box(w + 8, d + 8, 10, ['#d2553a', '#e5432f', '#c8703a', '#14a39a'][Math.floor(R() * 4)]); par.position.z = h; grp.add(par);
      if (type === 'dome') { const dm = new THREE.Mesh(new THREE.SphereGeometry(w * .36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), M('#fff3dc')); dm.position.z = h + 4; grp.add(dm); }
      const aw = box(w * .8, 14, 6, awC[Math.floor(R() * 5)]); aw.position.set(0, -d / 2 - 6, h * .45); aw.rotation.x = -.5; grp.add(aw);
      const door = box(14, 3, 24, '#7a4a34'); door.position.set(-w * .2, -d / 2 - 1, 0); grp.add(door);
      for (const wx of [w * .18, w * .36]) { const wi = box(9, 3, 11, '#5a3a5a'); wi.position.set(wx - w * .1, -d / 2 - 1, h * .55); grp.add(wi); }
    }
    grp.position.copy(sp(s.u, s.v, 1)); grp.rotation.z = (R() - .5) * .2;
    grp.visible = false; TOWN.add(grp);
    BLD.push({ grp, k, u: s.u, v: s.v });
  });
}
/* rise the town: k = the build progress in frames since it began */
function town(lt, o = {}) {
  const n = o.n ?? BLD.length;
  BLD.forEach((b, i) => {
    if (i >= n) { b.grp.visible = false; return; }
    const st = (o.at || 0) + i * (o.gap ?? .9), k = pr(lt, st, st + 7);
    if (k <= 0) { b.grp.visible = false; return; }
    b.grp.visible = true;
    const s = back(k, 2.6); b.grp.scale.set(mx(1.25, 1, k), mx(1.25, 1, k), Math.max(.01, s));
    if (lt - st < 14) for (let j = 0; j < 4; j++) {
      const a = j * 1.57 + i, dd = (lt - st) / 14;
      puff(sp(b.u, b.v, 8).add(new THREE.Vector3(Math.cos(a) * 60 * eo(dd), Math.sin(a) * 40 * eo(dd), 10 + 20 * dd)), 70 + 60 * dd, .55 * (1 - dd));
    }
  });
}

/* ---------- the crown (the game's ceremony crown, in gold) ---------- */
const CROWN = new THREE.Group(); phone.add(CROWN);
{
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc23d, metalness: 1, roughness: .2, emissive: 0x6a3d00, emissiveIntensity: .3, side: THREE.DoubleSide });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(110, 100, 70, 64, 1, true), gold); CROWN.add(band);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(102, 9, 12, 64).rotateX(Math.PI / 2), gold); rim.position.y = -35; CROWN.add(rim);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, sp2 = new THREE.Mesh(new THREE.ConeGeometry(30, 95, 4), gold);
    sp2.position.set(Math.sin(a) * 104, 80, Math.cos(a) * 104); CROWN.add(sp2);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 12), gold); ball.position.set(Math.sin(a) * 104, 132, Math.cos(a) * 104); CROWN.add(ball);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(13, 16, 12), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x14a39a : 0xff3d2e, roughness: .1, metalness: .2, emissive: i % 2 ? 0x063a36 : 0x501008 }));
    gem.position.set(Math.sin(a + .63) * 108, 0, Math.cos(a + .63) * 108); CROWN.add(gem);
  }
  CROWN.visible = false;
}

/* ---------- world: map pins and routes arcing out of the screen (travel clip's map) ---------- */
/* screen-image positions on the travel clip's world map (equirectangular: x = 667 + 4.744·lon, y = 1300 + (51.5 − lat)·4.73 of 1329×2880) */
const city = (lon, lat) => [(667.3 + lon * 4.744) / 1329, (1300 + (51.5 - lat) * 4.73) / 2880];
const CITY = { cap: city(34.8, 38.6), bri: city(-2.6, 51.5), lux: city(32.6, 25.7), abq: city(-106.6, 35.1), mara: city(35.1, -1.5) };
const PINS = {};
const pinMat = new THREE.MeshStandardMaterial({ color: 0xff4d2e, roughness: .3, metalness: .1, emissive: 0x3a0800 });
const pinWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 });
for (const id of Object.keys(CITY)) {
  const grp = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(15, 62, 24).rotateX(-Math.PI / 2), id === 'cap' ? new THREE.MeshStandardMaterial({ color: 0xffc23d, metalness: .8, roughness: .25 }) : pinMat); cone.position.z = 31; grp.add(cone);
  const head = new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), cone.material); head.position.z = 70; grp.add(head);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), pinWhite); dot.position.set(0, -14, 78); grp.add(dot);
  grp.position.copy(sp(...CITY[id], 1)); grp.visible = false; phone.add(grp); PINS[id] = grp;
}
const ROUTES = {};
const routeMat = new THREE.MeshBasicMaterial({ color: 0xffc23d, toneMapped: false });
for (const id of ['bri', 'lux', 'abq', 'mara']) {
  const a = sp(...CITY.cap, 4), b = sp(...CITY[id], 4), m = a.clone().lerp(b, .5); m.z = 120 + a.distanceTo(b) * .9;
  const curve = new THREE.QuadraticBezierCurve3(a, m, b);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 4, 8, false), routeMat); mesh.visible = false; phone.add(mesh);
  ROUTES[id] = { mesh, curve, n: mesh.geometry.index.count };
}

/* ======================= 2D: type, backgrounds, effects ======================= */
const F = (w, s, fam = 'ID') => `${w} ${s}px ${fam}`;
const SAFE_X = 465; /* centre of the area clear of Instagram's right-hand buttons */
function rr2(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* one word or line of display type. o: size, color, box (highlight colour), boxText, stroke, rot, gold, track, align */
function word(text, x, y, o = {}) {
  const size = o.size || 120;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.s ?? 1, o.s ?? 1); g.globalAlpha *= o.a ?? 1;
  g.font = F(o.w || 900, size, o.fam); g.letterSpacing = (o.track ?? -.02) * size + 'px'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const tw = g.measureText(text).width, asc = size * .73;
  if (o.box) {
    const px = size * .2, py = size * .16;
    g.fillStyle = 'rgba(0,0,0,.28)'; rr2(g, -tw / 2 - px + 10, -asc - py + 14, tw + px * 2, asc + py * 2, size * .1); g.fill();
    g.fillStyle = o.box; rr2(g, -tw / 2 - px, -asc - py, tw + px * 2, asc + py * 2, size * .1); g.fill();
    g.fillStyle = o.boxText || '#160a26'; g.fillText(text, 0, 0);
  } else {
    g.lineJoin = 'round';
    g.fillStyle = 'rgba(10,4,24,.35)'; g.fillText(text, size * .03, size * .07);
    if (o.stroke !== false) { g.strokeStyle = o.strokeColor || 'rgba(14,6,30,.9)'; g.lineWidth = size * .11; g.strokeText(text, 0, 0); }
    if (o.gold) { const gr = g.createLinearGradient(0, -asc, 0, 0); gr.addColorStop(0, '#fff8d8'); gr.addColorStop(.45, '#ffd04a'); gr.addColorStop(1, '#ff9a1a'); g.fillStyle = gr; }
    else g.fillStyle = o.color || '#fff';
    g.fillText(text, 0, 0);
  }
  g.restore();
  return tw;
}
/* a word that slams in at t0 (scale from big, a little rotation) and snaps out before t1 */
function slam(t, t0, t1, text, x, y, o = {}) {
  if (t < t0 || (t1 != null && t >= t1)) return;
  const k = t0 <= 0 ? 1 : pr(t, t0, t0 + (o.inLen || 4)), s0 = o.from ?? 2.2;
  let s = (t0 <= 0 ? 1 : mx(s0, 1, eo5(k))) * (1 + pulse(t, t0 + (o.inLen || 4), 5) * .06), a = t0 <= 0 ? 1 : cl((t - t0 + .5) / 1.5, 0, 1), dx = 0;
  if (t1 != null) { const q = pr(t, t1 - 3, t1); s *= 1 - .35 * ei(q); a *= 1 - q; dx = -ei(q) * 120 * (o.outDir || 0); }
  word(text, x + dx, y, Object.assign({}, o, { s: s * (o.s || 1), a, rot: (o.rot || 0) + (1 - eo(k)) * (o.spin ?? -.12) }));
}
/* measure a word as word() draws it */
function wordW(text, o = {}) { const size = o.size || 120; g.save(); g.font = F(o.w || 900, size, o.fam); g.letterSpacing = (o.track ?? -.02) * size + 'px'; const w = g.measureText(text).width; g.restore(); return w + (o.box ? size * .4 : 0); }
/* a line of several slammed words, centred on x: parts = [[text, t0, opts], ...] */
function slamLine(t, t1, parts, x, y, gap = 30) {
  const ws = parts.map(([s, , o]) => wordW(s, o)), tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let cx = x - tot / 2;
  parts.forEach(([s, t0, o], i) => { slam(t, t0, t1, s, cx + ws[i] / 2, y, o); cx += ws[i] + gap; });
}
/* a counter: big number with a label box */
const fmtN = n => Math.round(n).toLocaleString('en-US');
function counter(t, t0, t1, val, x, y, label, o = {}) {
  if (t < t0 || (t1 != null && t >= t1)) return;
  const size = o.size || 260;
  slam(t, t0, t1, fmtN(val), x, y, { size, gold: true, from: 1.8, spin: 0, s: 1 + (o.bump || 0) * .12, track: -.05 });
  if (label) slam(t, t0 + 2, t1, label, x + (o.lx || 0), y + size * .42, { size: o.lsize || 64, box: o.lbox || '#ffffff', from: 1.5, spin: .05, rot: -.03 });
}

/* backgrounds: an editorial gradient, a giant outlined word sliding, shapes on the beat */
const PAL = {
  coral: ['#ff6a3d', '#ff2d6f'], sunset: ['#ff9a3d', '#ff4d5a'], teal: ['#10c2b0', '#0a5f86'], purple: ['#3a1080', '#8a2be2'],
  green: ['#13a86a', '#065a4a'], blue: ['#1b3fd6', '#0b1460'], night: ['#140a38', '#05030f'], pink: ['#ff3d8b', '#7a1fd6'],
  desert: ['#ff9d3d', '#d9532b'], gold: ['#f0b030', '#c2561d'], moss: ['#38b26a', '#145a46'], savanna: ['#e6a23c', '#8a3a1d'], white: ['#ffffff', '#f1ece6'],
};
let NOISE;
function background(t, pal, ghost, o = {}) {
  const [c0, c1] = PAL[pal];
  let gr = g.createLinearGradient(0, 0, FW * .3, FH); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(0, 0, FW, FH);
  /* a soft spotlight behind the phone */
  gr = g.createRadialGradient(FW / 2, FH * .55, 50, FW / 2, FH * .55, FH * .6); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, FW, FH);
  if (o.rays) {
    g.save(); g.translate(FW / 2, FH * .45); g.rotate(t * .01); g.globalAlpha = o.rays;
    for (let i = 0; i < 18; i++) { g.rotate(Math.PI * 2 / 18); g.fillStyle = i % 2 ? 'rgba(255,220,120,.10)' : 'rgba(255,255,255,.04)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-120, -1800); g.lineTo(120, -1800); g.closePath(); g.fill(); }
    g.restore();
  }
  if (o.stars) {
    for (let i = 0; i < 140; i++) { const x = h1(i) * FW, y = h1(i + 500) * FH * .8, tw = .4 + .6 * Math.abs(Math.sin(t * .15 + i)); g.fillStyle = `rgba(255,255,255,${.6 * tw * (h1(i + 9) > .7 ? 1 : .5)})`; g.fillRect(x, y, h1(i + 3) > .85 ? 3 : 2, h1(i + 3) > .85 ? 3 : 2); }
  }
  /* dotted grid */
  g.fillStyle = 'rgba(255,255,255,.07)';
  for (let y = 40; y < FH; y += 60) for (let x = 40 + ((y / 60) % 2) * 30; x < FW; x += 60) g.fillRect(x, y, 4, 4);
  if (ghost) {
    g.save(); g.font = F(900, o.gsize || 620); g.letterSpacing = '-20px'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.22)';
    const x = FW / 2 + 260 - ((t * 9) % 4000) * 0 - (o.gt ?? t) * 9;
    g.strokeText(ghost, x, FH * .5 + 200); g.globalAlpha = .5; g.strokeText(ghost, x + 120, FH * .5 + 900); g.restore();
  }
  /* rings on the beat */
  if (o.rings !== false) {
    const bp = (t % BT) / BT;
    g.save(); g.strokeStyle = `rgba(255,255,255,${.22 * (1 - bp)})`; g.lineWidth = 10 * (1 - bp) + 2;
    g.beginPath(); g.arc(FW / 2, FH * .55, 300 + 500 * eo(bp), 0, 7); g.stroke(); g.restore();
  }
}
function vignette(a = .45) { const gr = g.createRadialGradient(FW / 2, FH / 2, FH * .3, FW / 2, FH / 2, FH * .75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, FW, FH); }
function grain(t, a = .05) {
  if (!NOISE) NOISE = cv(512, 512, (c) => { const d = c.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); });
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; const ox = Math.floor(h1(Math.floor(t)) * 512), oy = Math.floor(h1(Math.floor(t) + 7) * 512);
  for (let y = -oy; y < FH; y += 512) for (let x = -ox; x < FW; x += 512) g.drawImage(NOISE, x, y); g.restore();
}
function flash(t, at, a = .7, len = 5, col = '255,250,240') { if (t < at || t > at + len) return; g.fillStyle = `rgba(${col},${a * (1 - (t - at) / len)})`; g.fillRect(0, 0, FW, FH); }
/* light leaks: warm blobs sweeping across, strongest at cuts */
function leak(t, at, len = 14, side = 1) {
  const k = pr(t, at - 2, at + len); if (k <= 0 || k >= 1) return;
  const a = Math.sin(k * Math.PI);
  g.save(); g.globalCompositeOperation = 'screen';
  for (const [dx, dy, r, c] of [[0, 0, 700, '255,150,60'], [200, 500, 500, '255,60,120'], [-150, -300, 420, '255,230,150']]) {
    const x = mx(side > 0 ? -300 : FW + 300, side > 0 ? FW + 300 : -300, k) + dx, y = FH * .35 + dy;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${.55 * a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, FW, FH);
  }
  g.restore();
}
/* a wipe of diagonal bars covering a cut at `at` */
function wipe(t, at, cols = ['#ffc23d', '#ffffff', '#ff3d6e'], dir = 1) {
  const k = pr(t, at - 5, at + 5); if (k <= 0 || k >= 1) return;
  g.save(); g.translate(FW / 2, FH / 2); g.rotate(-.35 * dir);
  cols.forEach((c, i) => {
    const kk = cl(k * 1.25 - i * .1, 0, 1), x0 = mx(-1800, 1800, eio(kk)) * dir, w = 700 - i * 160;
    g.fillStyle = c; g.fillRect(x0 - w / 2, -1600, w, 3200);
  });
  g.restore();
}
/* speed lines from the centre (on big hits) */
function speedLines(t, at, len = 8, a = .5) {
  const k = pr(t, at, at + len); if (k <= 0 || k >= 1) return;
  g.save(); g.translate(FW / 2, FH * .5); g.strokeStyle = `rgba(255,255,255,${a * (1 - k)})`; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const an = h1(i) * 7, r0 = 380 + 600 * eo(k) + h1(i + 2) * 200, l = 160 + h1(i + 4) * 300; g.lineWidth = 3 + h1(i + 5) * 8; g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * (r0 + l), Math.sin(an) * (r0 + l)); g.stroke(); }
  g.restore();
}
/* the 2D crown (CROWN in the prototype) for type lock-ups */
function crown2(cx, cy, s) {
  g.save(); g.translate(cx - 32 * s, cy - 24 * s); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = '#ffc23d'; g.strokeStyle = '#8a4a00'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(6, 40); g.lineTo(2, 12); g.lineTo(18, 24); g.lineTo(32, 4); g.lineTo(46, 24); g.lineTo(62, 12); g.lineTo(58, 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e0a400'; rr2(g, 6, 38, 52, 7, 2); g.fill(); g.fillStyle = '#ff5e3a'; g.beginPath(); g.arc(32, 22, 4, 0, 7); g.fill();
  g.restore();
}

/* ======================= the App Store-style product page (generic: no Apple marks) ======================= */
const PAGE_H = 2340, PAGE_Y = 210; /* the page is drawn 1080×2340 so it maps 1:1 onto the screen; the frame shows rows 210..2130 */
let PAGE;
function buildPage() {
  PAGE = cv(FW, PAGE_H, (c) => {
    const y0 = PAGE_Y;
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, FW, PAGE_H);
    /* a soft warm header band */
    const hb = c.createLinearGradient(0, y0, 0, y0 + 640); hb.addColorStop(0, '#fff3ea'); hb.addColorStop(1, '#ffffff'); c.fillStyle = hb; c.fillRect(0, 0, FW, y0 + 640);
    const ix = 80, iy = y0 + 470, is = 300;
    c.save(); c.shadowColor = 'rgba(40,20,60,.28)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = '#000'; rr2(c, ix, iy, is, is, is * .225); c.fill(); c.restore();
    c.save(); rr2(c, ix, iy, is, is, is * .225); c.clip(); c.drawImage(IMG.icon, ix, iy, is, is); c.restore();
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; rr2(c, ix, iy, is, is, is * .225); c.stroke();
    const tx = ix + is + 44;
    c.fillStyle = '#111114'; c.font = F(800, 64); c.letterSpacing = '-1.5px'; c.textAlign = 'left';
    c.fillText('Balloon Baron:', tx, iy + 72); c.fillText('Cappadocia', tx, iy + 144);
    c.fillStyle = '#8a8a90'; c.font = F(600, 36); c.letterSpacing = '0px'; c.fillText('Build a balloon empire', tx, iy + 200);
    /* the Get button and the purchases note */
    c.fillStyle = '#1a6dff'; rr2(c, tx, iy + 226, 178, 70, 35); c.fill();
    c.fillStyle = '#fff'; c.font = F(800, 38); c.textAlign = 'center'; c.fillText('Get', tx + 89, iy + 274);
    c.fillStyle = '#9a9aa0'; c.font = F(600, 24); c.textAlign = 'left'; c.fillText('In-App', tx + 198, iy + 254); c.fillText('Purchases', tx + 198, iy + 282);
    /* the info row */
    const ry = iy + is + 90;
    c.strokeStyle = '#e6e6ea'; c.lineWidth = 2; c.beginPath(); c.moveTo(80, ry - 40); c.lineTo(FW - 80, ry - 40); c.stroke();
    const cols = [['CATEGORY', 'Simulation'], ['LANGUAGES', 'EN + 6 more'], ['MADE BY', 'Indie dev']];
    cols.forEach(([a, b2], i) => {
      const x = 80 + i * 320 + 140; c.textAlign = 'center';
      c.fillStyle = '#a0a0a6'; c.font = F(700, 22); c.letterSpacing = '1px'; c.fillText(a, x, ry + 4);
      c.fillStyle = '#4a4a52'; c.font = F(800, 36); c.letterSpacing = '0px'; c.fillText(b2, x, ry + 54);
      if (i) { c.strokeStyle = '#e6e6ea'; c.beginPath(); c.moveTo(80 + i * 320, ry - 18); c.lineTo(80 + i * 320, ry + 66); c.stroke(); }
    });
    /* screenshots */
    const sy = ry + 130, sw = 330, sh = sw * 2880 / 1329;
    c.textAlign = 'left'; c.fillStyle = '#111114'; c.font = F(800, 40); c.fillText('Preview', 80, sy - 26);
    IMG.shots.forEach((im, i) => {
      const x = 80 + i * (sw + 26);
      c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#000'; rr2(c, x, sy, sw, sh, 34); c.fill(); c.restore();
      c.save(); rr2(c, x, sy, sw, sh, 34); c.clip(); c.drawImage(im, x, sy, sw, sh); c.restore();
    });
  });
}
let STAMP;
function buildStamp() {
  STAMP = cv(900, 420, (c, w, h) => {
    const red = '#e3262c';
    c.fillStyle = 'rgba(255,255,255,.88)'; rr2(c, 18, 18, w - 36, h - 36, 40); c.fill();
    c.strokeStyle = red; c.lineWidth = 18; rr2(c, 18, 18, w - 36, h - 36, 40); c.stroke();
    c.lineWidth = 6; rr2(c, 44, 44, w - 88, h - 88, 26); c.stroke();
    c.fillStyle = red; c.font = F(900, 236); c.letterSpacing = '6px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NO ADS', w / 2 + 3, h / 2 + 14);
    /* worn ink */
    c.globalCompositeOperation = 'destination-out';
    const R = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
    for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, r = R() < .97 ? R() * 2.2 + .4 : R() * 7 + 2; c.globalAlpha = .35 + R() * .65; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.globalAlpha = .18; for (let i = 0; i < 26; i++) { const y = R() * h; c.fillRect(0, y, w, R() * 3 + 1); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  });
}
const PAGE_TEX = { t: null };

/* ======================= the timeline ======================= */
/* body sections (frame where each starts); the hook owns 0..59 */
const S = { one: 60, ten: 90, pax: 120, town: 150, baron: 180, hold: 210, world: 240, cities: 255, fleet: 285, night: 315, push: 375, store: 405, stamp: 420 };
const CITY_CUTS = [[255, 'abq', 'ALBUQUERQUE', 'desert'], [263, 'lux', 'LUXOR', 'gold'], [270, 'bri', 'BRISTOL', 'moss'], [278, 'mara', 'MAASAI MARA', 'savanna']];
/* the hits that shake the camera, with strength */
const HITS = [ [30, 1], [60, .5], [75, .5], [90, .8], [120, .6], [150, .7], [180, 1], [210, .7], [240, .7], [255, .4], [263, .4], [270, .4], [278, .4], [285, 1], [315, .6], [345, 1.2], [S.stamp, 1.6]];
function shake(t) {
  let x = 0, y = 0, r = 0;
  for (const [at, s] of HITS) { if (t < at || t > at + 14) continue; const k = Math.exp(-(t - at) / 3.2) * s; x += Math.sin((t - at) * 2.7 + at) * 26 * k; y += Math.cos((t - at) * 3.3 + at) * 20 * k; r += Math.sin((t - at) * 2.1 + at) * .012 * k; }
  return [x, y, r];
}
/* motion blur: sub-frames per frame where things move fast */
function subframes(t) {
  const whips = [52, 60, 117, 123, 147, 150, 207, 210, 237, 240, 282, 285, 372, 378];
  for (const w of whips) if (Math.abs(t - w) <= 5) return 6;
  if (t > 255 && t < 285 && ((t - 255) % 7.5) < 2) return 4;
  return 2;
}

function resetScene() {
  balN = 0; puffN = 0; sparkN = 0; coinN = 0; paxN = 0;
  for (const b of BAL) { b.s.visible = false; b.sh.visible = false; }
  for (const s of PUFF) s.visible = false;
  BLD.forEach(b => b.grp.visible = false);
  CROWN.visible = false;
  for (const p of Object.values(PINS)) p.visible = false;
  for (const r of Object.values(ROUTES)) r.mesh.visible = false;
  phone.position.set(0, 0, 0); phone.rotation.set(0, 0, 0); phone.scale.set(1, 1, 1); phone.visible = true;
  rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
  sheenMat.opacity = .45; wallShadow.material.opacity = .45;
}
function finishScene() {
  coins.count = coinN; coins.instanceMatrix.needsUpdate = true;
  paxBody.count = paxHead.count = paxN; paxBody.instanceMatrix.needsUpdate = true; paxHead.instanceMatrix.needsUpdate = true;
  sparkGeo.setDrawRange(0, sparkN); sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}
function pose(x, y, rx, ry, rz = 0, s = 1, z = 0) { phone.position.set(x, y, z); phone.rotation.set(rx, ry, rz); phone.scale.set(s, s, s); }
/* the whip: the phone slides out (dir) over the last frames of a shot, in from the other side at the next */
function whipIn(lt, dir = 1, len = 6) { const k = eo5(pr(lt, 0, len)); phone.position.x += dir * 1400 * (1 - k); phone.rotation.y += dir * .9 * (1 - k); }
function whipOut(lt, end, dir = 1, len = 5) { const k = ei(pr(lt, end - len, end)); phone.position.x -= dir * 1400 * k; phone.rotation.y -= dir * .9 * k; }
function punch(lt, amt = .22, len = 7) { const k = eo(pr(lt, 0, len)); phone.scale.multiplyScalar(1 + amt * (1 - k)); }

/* ---- reusable 3D moments ---- */
/* the hero balloon leaving the screen: p0 → p1 (phone-local) */
function hero(lt, at, p0, p1, r0, r1, len = 16, o = {}) {
  if (lt < at) return;
  const k = eo(pr(lt, at, at + len)), p = p0.clone().lerp(p1, k);
  p.x += Math.sin(lt * .2) * 8; p.y += (lt - at - len > 0 ? (lt - at - len) * (o.drift ?? 4) : 0);
  balloon(p, mx(r0, r1, k), { burn: Math.sin(lt * 1.7) > -.2, d: o.d ?? 0 });
}
/* balloons bursting out of the screen: n of them, launched from start frame at gap frames apart */
function burst(lt, o) {
  const n = o.n, R = i => h1(i * 7.3 + (o.seed || 0));
  for (let i = 0; i < n; i++) {
    const st = (o.at || 0) + i * (o.gap ?? 1); if (lt < st) continue;
    const age = lt - st, k = eo(pr(age, 0, o.len || 18));
    const u = o.u0 + (o.u1 - o.u0) * R(i), v = o.v0 + (o.v1 - o.v0) * R(i + 1);
    const a = o.spiral ? i * 2.39996 : (R(i + 2) - .5) * Math.PI * 1.6 - Math.PI / 2 + Math.PI;
    const sp0 = sp(u, v, -40);
    const spread = (o.spread || 520) * (.5 + R(i + 3) * .7);
    const dir = o.spiral ? new THREE.Vector3(Math.cos(a), Math.sin(a), 0) : new THREE.Vector3(Math.cos(a) * .9, Math.abs(Math.sin(a)) * .6 + .5, 0);
    const p = sp0.clone().add(dir.multiplyScalar(spread * k));
    p.z = -40 + ((o.z || 900) * (.5 + R(i + 4) * .8)) * k;
    p.y += age * (o.rise ?? 3) + Math.sin(age * .15 + i) * 6;
    const r = mx(o.r0 || 30, (o.r1 || 70) * (.7 + R(i + 5) * .6), k);
    balloon(p, r, { burn: o.burn ?? (Math.sin(age * 1.3 + i) > .3), night: o.night, d: i, a: o.a });
  }
}
/* coins fountaining out of the screen (gravity along the phone's -y, toward the camera) */
function coinFountain(lt, o) {
  for (let i = 0; i < o.n; i++) {
    const st = (o.at || 0) + i * (o.gap ?? .4); if (lt < st) continue;
    const age = lt - st, R = j => h1(i * 3.1 + j + (o.seed || 0));
    const u = o.u + (R(1) - .5) * (o.du || .3), v = o.v + (R(2) - .5) * (o.dv || .1);
    const p = sp(u, v, -10);
    const vx = (R(3) - .5) * (o.vx || 26), vy = (o.vy || 18) + R(4) * 10, vz = (o.vz || 40) + R(5) * 30, gy = o.g ?? 1.2;
    p.x += vx * age; p.y += vy * age - gy * age * age * .5 * (o.gdir || 1); p.z += vz * age - (o.gz || 0) * age * age;
    if (p.z > 3000) continue;
    coin(p, age * .35 + R(6) * 6, age * .22 + R(7) * 3, o.s || 1);
  }
}
function paxJump(lt, o) {
  for (let i = 0; i < o.n; i++) {
    const st = (o.at || 0) + i * (o.gap ?? .6); if (lt < st) continue;
    const age = lt - st, R = j => h1(i * 5.7 + j + 40);
    const p = sp(o.u + (R(1) - .5) * .5, o.v + (R(2) - .5) * .12, -20);
    const a = R(3) * Math.PI * 2;
    p.x += Math.cos(a) * 14 * age; p.y += Math.sin(a) * 8 * age - 2 * age; p.z += 34 * age - .9 * age * age;
    if (p.z < -30) continue;
    pax(p, -age * .25 + .3, Math.sin(age * .5 + i) * .4);
  }
}
/* sparkle burst (additive points) at phone-local c */
function sparkleBurst(lt, at, c, n = 60, rad = 420, col = [1, .8, .35], len = 22) {
  if (lt < at || lt > at + len) return;
  const k = (lt - at) / len;
  for (let i = 0; i < n; i++) {
    const a = h1(i + at) * Math.PI * 2, b = (h1(i * 2 + at) - .5) * Math.PI, rr = rad * eo(k) * (.4 + h1(i * 3) * .6);
    const f = (1 - k) * (h1(i + 3) > .5 ? 1 : .6) * (.6 + .4 * Math.sin(lt * 2 + i));
    spark(c.x + Math.cos(a) * Math.cos(b) * rr, c.y + Math.sin(b) * rr - k * k * 80, c.z + Math.sin(a) * Math.cos(b) * rr, col[0] * f, col[1] * f, col[2] * f);
  }
}
function firework(lt, at, c, col, n = 80, rad = 380) {
  if (lt < at || lt > at + 26) return;
  const k = (lt - at) / 26;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, rr = rad * eo5(Math.min(1, k * 1.6));
    const f = Math.pow(1 - k, 1.4);
    for (let tr = 0; tr < 3; tr++) { const q = rr * (1 - tr * .07); spark(c.x + Math.cos(a) * q, c.y + Math.sin(a) * q - k * k * 120, c.z + tr * 2, col[0] * f * (1 - tr * .3), col[1] * f * (1 - tr * .3), col[2] * f * (1 - tr * .3)); }
  }
}
/* the in-game night-show heart (show clip: centre u .5, v .27; ~.9 of the screen wide) and its 3D blow-up */
function heartPts(n) { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([16 * Math.pow(Math.sin(a), 3), 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)]); } return pts; }
const HEART = heartPts(56);
function heart(lt, at, o = {}) {
  if (lt < at) return;
  HEART.forEach(([hx, hy], i) => {
    const st = at + (i % 14) * .35, k = eo(pr(lt, st, st + (o.len || 16)));
    const from = sp(.5 + hx / 16 * .42, .27 - hy / 17 * .2, -30);
    const to = new THREE.Vector3(hx * (o.scale || 40), hy * (o.scale || 40) + (o.dy ?? 220), (o.z ?? 650) + Math.sin(i * 1.7) * 90);
    const p = from.clone().lerp(to, k); const br = 1 + .05 * Math.sin((lt - at) * Math.PI / 7.5);
    p.multiplyScalar(1).x *= k > .99 ? br : 1;
    balloon(p, mx(12, o.r || 46, k) * (k > .99 ? br : 1), { night: true, d: i, shadow: false });
  });
}

/* ---- the hooks (frames 0..59) ---- */
function hookScene(t) {
  const lt = t;
  if (HOOK === 'a') {
    if (lt < 30) {
      pose(40, -300, -.38, -.32, .06, 1 + lt * .002);
      hero(lt, -14, new THREE.Vector3(-20, -60, -60), new THREE.Vector3(330, 260, 1250), 70, 190, 44, { drift: 2 });
      sparkleBurst(lt, 0, new THREE.Vector3(0, 100, 300), 40, 300);
      return { clip: ['early2', 40 + lt] };
    }
    pose(0, -330, -.95, .05, -.04 + (lt - 30) * .002, 1.04 + (lt - 30) * .003);
    punch(lt - 30, .25); whipOut(lt, 60, 1, 7);
    burst(lt - 30, { n: 50, at: 0, gap: .3, u0: .1, u1: .9, v0: .35, v1: .8, spread: 1100, z: 1500, r0: 24, r1: 110, len: 18, rise: 2, seed: 3 });
    sparkleBurst(lt, 30, new THREE.Vector3(0, 0, 200), 90, 700);
    return { clip: ['empire', 30 + lt] };
  }
  if (HOOK === 'b') {
    if (lt < 30) {
      pose(-20, -260, -.2, .3, -.05, 1.02 + lt * .002);
      heart(lt, -9, { len: 18, scale: 34, dy: 150, z: 620, r: 44 });
      firework(lt, 0, new THREE.Vector3(-260, 700, 300), [1, .45, .7]); firework(lt, 10, new THREE.Vector3(240, 860, 200), [.4, .9, 1]); firework(lt, 20, new THREE.Vector3(0, 980, 260), [1, .8, .3]);
      return { clip: ['show', 30 + lt], night: true };
    }
    pose(0, -340, -1.0, -.1, .05, 1.05 + (lt - 30) * .003);
    punch(lt - 30, .25); whipOut(lt, 60, 1, 7);
    town(lt - 30, { at: 0, gap: .45 });
    burst(lt - 30, { n: 18, at: 4, gap: .8, u0: .3, u1: .7, v0: .5, v1: .7, spread: 700, z: 900, r0: 20, r1: 60, rise: 3, seed: 8 });
    return { clip: ['empire', 20 + lt] };
  }
  /* 'c' */
  if (lt < 30) {
    pose(0, -420, -.95, .12 - lt * .004, .02, 1 + lt * .003, 600);
    town(lt, { at: -14, gap: .55 });
    burst(lt, { n: 16, at: -12, gap: 1.4, u0: .25, u1: .75, v0: .5, v1: .7, spread: 600, z: 800, r0: 20, r1: 56, rise: 3, seed: 2 });
    return { clip: ['empire', 10 + lt] };
  }
  pose(0, -420, -.95, .0, (lt - 30) * .012, 1.06 + (lt - 30) * .004, 600);
  punch(lt - 30, .2); whipOut(lt, 60, 1, 7);
  town(lt, { at: -40, gap: .1 });
  burst(lt - 30, { n: 36, at: 0, gap: .4, u0: .1, u1: .9, v0: .4, v1: .8, spread: 900, z: 1000, r0: 20, r1: 70, rise: 3, seed: 5 });
  sparkleBurst(lt, 30, new THREE.Vector3(0, 0, 250), 90, 700);
  return { clip: ['empire', 10 + lt] };
}
function hookBg(t) {
  if (HOOK === 'a') { if (t < 30) background(t, 'coral', '1', { gsize: 900 }); else background(t, 'purple', 'EMPIRE', { rays: 1, gsize: 520 }); }
  else if (HOOK === 'b') { if (t < 30) background(t, 'night', null, { stars: 1, rings: false }); else background(t, 'sunset', 'WOW', { gsize: 700 }); }
  else { if (t < 30) background(t, 'teal', 'WEEK', { gsize: 620 }); else background(t, 'pink', '7 DAYS', { rays: .8, gsize: 560 }); }
}
function hookType(t) {
  const X = SAFE_X;
  if (HOOK === 'a') {
    slam(t, 0, 29, "YOU CAN'T", X, 420, { size: 150, from: 1.15, spin: 0 });
    slam(t, 0, 29, 'GO FROM', X, 580, { size: 150 });
    slamLine(t, 29, [['ONE', 5, { size: 124, box: '#ffc23d', rot: -.04, from: 1.5 }], ['BALLOON', 9, { size: 124, from: 1.6 }]], X, 760, 24);
    slam(t, 30, 52, 'TO A', X, 420, { size: 110 });
    slam(t, 32, 52, 'WORLD', X, 600, { size: 230, gold: true, from: 2.6 });
    slam(t, 36, 52, 'EMPIRE.', X, 800, { size: 230, gold: true, from: 2.6, spin: .12 });
  } else if (HOOK === 'b') {
    slam(t, 0, 52, 'THIS GAME', X, 420, { size: 150, from: 1.15, spin: 0 });
    slam(t, 0, 52, 'HAS NO RIGHT', X, 580, { size: 124, box: '#ff3d6e', boxText: '#fff', rot: -.03 });
    slam(t, 30, 52, 'TO LOOK', X, 760, { size: 150 });
    slam(t, 34, 52, 'THIS GOOD.', X, 930, { size: 150, box: '#ffc23d', rot: .025 });
  } else {
    slam(t, 0, 52, 'BET YOU', X, 420, { size: 150, from: 1.15, spin: 0 });
    slam(t, 0, 52, "CAN'T", X, 600, { size: 190, box: '#ff3d6e', boxText: '#fff', rot: -.05 });
    slam(t, 14, 52, 'BUILD THIS', X, 770, { size: 130 });
    if (t >= 16 && t < 52) {
      /* a hand-drawn arrow at the town */
      const k = eo(pr(t, 16, 24)); g.save(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); const pts = []; for (let i = 0; i <= 30 * k; i++) { const u = i / 30; pts.push([mx(905, 700, u) + Math.sin(u * 3) * 50, mx(800, 1080, u)]); }
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      if (k > .95) { const [x, y] = pts[pts.length - 1]; g.beginPath(); g.moveTo(x - 40, y - 30); g.lineTo(x, y); g.lineTo(x + 30, y - 46); g.stroke(); }
      g.restore();
    }
    slam(t, 30, 52, 'IN A WEEK.', X, 950, { size: 150, box: '#ffc23d', from: 2.6, rot: .03 });
  }
}

/* ---- the body ---- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function bodyScene(t) {
  if (t < S.ten) { /* ONE balloon */
    const lt = t - S.one; pose(60, -170, -.18, -.35 + lt * .004, .04, 1 + lt * .002); whipIn(lt, 1, 7);
    hero(lt, 13, V(-60, -40, -60), V(-40, 300, 1300), 50, 200, 16, { d: 0 });
    sparkleBurst(lt, 15, V(-60, -20, 60), 50, 340);
    return { clip: ['early2', 60 + lt] };
  }
  if (t < S.pax) { /* 10 */
    const lt = t - S.ten; pose(-40, -170, -.25, .3 - lt * .006, -.03, 1 + lt * .002); punch(lt, .28);
    burst(lt, { n: 10, at: 0, gap: 2.1, u0: .3, u1: .62, v0: .55, v1: .68, spread: 560, z: 900, r0: 26, r1: 74, len: 16, rise: 2.5, seed: 11, burn: true });
    return { clip: ['town10', lt * 1.2] };
  }
  if (t < S.town) { /* passengers and cash */
    const lt = t - S.pax; pose(0, -190, -.35, -.22 + lt * .005, .05, 1 + lt * .002); whipIn(lt, -1, 6); whipOut(lt, 30, 1, 3);
    coinFountain(lt, { n: 70, at: 2, gap: .33, u: .5, v: .38, du: .5, vy: 8, vz: 60, g: 2.2, s: 1.15, seed: 1 });
    paxJump(lt, { n: 46, at: 1, gap: .5, u: .5, v: .4 });
    return { clip: ['collect', mx(0, 89, eo(pr(lt, 0, 30)))] };
  }
  if (t < S.baron) { /* the town rises */
    const lt = t - S.town, k = eo(pr(lt, 0, 8));
    pose(0, mx(-120, -380, k), mx(0, -.92, k), mx(.5, .12, k) - lt * .004, mx(.2, 0, k), mx(.9, 1.05, k) + lt * .002, mx(0, 700, k));
    town(lt, { at: 3, gap: .62 });
    burst(lt, { n: 9, at: 10, gap: 1.6, u0: .3, u1: .55, v0: .55, v1: .65, spread: 400, z: 700, r0: 18, r1: 48, len: 18, rise: 3, seed: 4 });
    return { clip: ['town40', lt * 1.4] };
  }
  if (t < S.hold) { /* BARON */
    const lt = t - S.baron; pose(0, -170, -.05, .22 - lt * .012, 0, 1); punch(lt, .3, 8); whipOut(lt, 30, 1, 3);
    const k = eo5(pr(lt, 1, 14));
    CROWN.visible = true; CROWN.position.copy(sp(.5, .2, -80).lerp(V(0, 620, 760), k)); CROWN.scale.setScalar(mx(.5, 1.45, k));
    CROWN.rotation.set(.18 * k, lt * .16 + (1 - k) * 4, 0);
    sparkleBurst(lt, 2, V(0, 620, 760), 120, 900, [1, .82, .4], 26);
    sparkleBurst(lt, 9, V(0, 620, 760), 60, 600, [1, 1, .8], 18);
    return { clip: ['ceremony', 6 + lt] };
  }
  if (t < S.world) { /* HOLDING */
    const lt = t - S.hold; pose(40, -180, -.12, -.32 + lt * .006, .03, 1 + lt * .002); whipIn(lt, 1, 6);
    coinFountain(lt, { n: 120, at: 1, gap: .22, u: .5, v: .55, du: .7, dv: .4, vx: 40, vy: 4, vz: 75, g: 2.4, s: 1.3, seed: 9 });
    return { clip: ['holding', lt * .9] };
  }
  if (t < S.cities) { /* the world map: pins and routes out of the screen */
    const lt = t - S.world, k = eo(pr(lt, 0, 7));
    pose(0, mx(-200, -60, k), mx(-.2, -.5, k), mx(-.35, .06, k), 0, 1 + lt * .004, mx(0, 2350, k));
    ['cap', 'bri', 'lux', 'abq', 'mara'].forEach((id, i) => {
      const st = 1 + i * 1.6; if (lt < st) return;
      const q = back(pr(lt, st, st + 6), 2.4); PINS[id].visible = true; PINS[id].scale.setScalar(Math.max(.01, q) * 1.25);
      sparkleBurst(lt, st, sp(...CITY[id], 70), 18, 120);
      if (id === 'cap') return;
      const r = ROUTES[id], rk = eo(pr(lt, st, st + 8)); r.mesh.visible = rk > 0;
      r.mesh.geometry.setDrawRange(0, Math.floor(r.n * rk / 3) * 3);
      if (rk > 0 && rk < 1) balloon(r.curve.getPoint(rk), 16, { burn: true, d: i, shadow: false });
    });
    return { clip: ['travel', 14 + lt * .8] };
  }
  if (t < S.fleet) { /* city montage */
    const cut = CITY_CUTS.filter(c => t >= c[0]).pop(), i = CITY_CUTS.indexOf(cut), lt = t - cut[0], dir = i % 2 ? -1 : 1;
    pose(dir * 30, -170, -.15, dir * (.32 - lt * .02), dir * .04, 1); punch(lt, .2, 5);
    if (i === 0) whipIn(t - S.cities, 1, 4);
    burst(lt, { n: 3, at: 0, gap: 1.5, u0: .3, u1: .7, v0: .45, v1: .6, spread: 500, z: 700, r0: 24, r1: 60, len: 10, rise: 2, seed: 20 + i });
    if (i === 3) whipOut(t - S.cities, 30, 1, 3);
    return { clip: [cut[1], 4 + lt * 2] };
  }
  if (t < S.night) { /* 164 */
    const lt = t - S.fleet; pose(0, -230, -.62, .02, lt * .004, 1.02 + lt * .003); whipIn(lt, -1, 6);
    burst(lt, { n: 60, at: 0, gap: .26, u0: .2, u1: .8, v0: .42, v1: .75, spread: 1000, z: 1300, r0: 20, r1: 72, len: 20, rise: 2, seed: 31, spiral: true });
    return { clip: ['empire', 20 + lt * 1.5] };
  }
  if (t < S.push) { /* night show: the heart bursts out, WORLD BARON */
    const lt = t - S.night;
    pose(0, -150, -.12, .28 - lt * .006, -.02, 1 + lt * .0025);
    heart(lt, 6, { len: 16, scale: 40, dy: 230, z: 700, r: 48 });
    for (const [at, c, col] of [[15, V(-300, 800, 300), [1, .45, .7]], [22, V(280, 950, 250), [.4, .9, 1]], [30, V(0, 1120, 350), [1, .82, .35]], [37, V(-200, 1050, 200), [.6, 1, .5]], [45, V(260, 820, 260), [1, .5, .3]], [52, V(0, 980, 300), [.8, .6, 1]]]) firework(lt, at, c, col, 90, 340);
    if (lt >= 30) { CROWN.visible = true; const k = eo5(pr(lt, 30, 40)); CROWN.position.set(0, mx(1400, 740, k), 420); CROWN.scale.setScalar(.8); CROWN.rotation.set(.2, lt * .14, 0); }
    whipOut(lt, 60, 1, 0.01);
    return { clip: ['show', 20 + lt], night: true };
  }
  if (t < S.store) { /* push into the screen: the product page */
    const lt = t - S.push, k = eio(pr(lt, 2, 30));
    pose(0, mx(-150, 0, k), mx(-.18, 0, k), mx(-.08, 0, k), mx(-.02, 0, k), 1, mx(0, 2244, k));
    sheenMat.opacity = .45 * (1 - k); wallShadow.material.opacity = .45 * (1 - k);
    return { page: 1, pageK: eo(pr(lt, 0, 7)), clip: ['show', 80 + lt], night: lt < 4 };
  }
  return { flat: 1 };
}
function bodyBg(t) {
  if (t < S.ten) return background(t, 'coral', '01', { gt: t - S.one });
  if (t < S.pax) return background(t, 'sunset', '10', { gt: t - S.ten, gsize: 760 });
  if (t < S.town) return background(t, 'teal', 'CASH', { gt: t - S.pax });
  if (t < S.baron) return background(t, 'desert', '40', { gt: t - S.town, gsize: 760 });
  if (t < S.hold) return background(t, 'purple', 'BARON', { rays: 1, gt: t - S.baron, gsize: 520 });
  if (t < S.world) return background(t, 'green', 'HOLDING', { gt: t - S.hold, gsize: 420 });
  if (t < S.cities) return background(t, 'blue', 'WORLD', { gt: t - S.world, gsize: 500, rays: .6 });
  if (t < S.fleet) { const c = CITY_CUTS.filter(c => t >= c[0]).pop(); return background(t, c[3], null, { gt: t - c[0] }); }
  if (t < S.night) return background(t, 'pink', '164', { gt: t - S.fleet, gsize: 760, rays: .8 });
  if (t < S.push) return background(t, 'night', null, { stars: 1, rings: false });
  const k = eio(pr(t, S.push + 2, S.push + 26));
  background(t, 'night', null, { stars: 1, rings: false }); g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, 0, FW, FH);
}
function bodyType(t, st) {
  const X = SAFE_X;
  /* ONE */
  if (t >= S.one && t < S.ten) {
    counter(t, S.one + 2, S.ten, 1, X - 170, 640, 'BALLOON', { size: 330, lx: 0 });
    slam(t, S.one + 4, S.ten, 'START WITH', X + 160, 420, { size: 74, box: '#160a26', boxText: '#fff', rot: .03 });
  }
  /* 10 */
  if (t >= S.ten && t < S.pax) {
    const n = Math.min(10, 1 + Math.floor((t - S.ten) / 2.1)), bump = pulse(t, S.ten + Math.floor((t - S.ten) / 2.1) * 2.1, 3);
    counter(t, S.ten, S.pax, n, X, 560, 'BALLOONS', { size: 300, bump });
  }
  /* passengers */
  if (t >= S.pax && t < S.town) {
    const lt = t - S.pax, v = 1016 * eo(pr(lt, 2, 24));
    counter(t, S.pax + 1, S.town - 1, v, X, 520, 'PASSENGERS', { size: 230, lbox: '#ffc23d' });
    slam(t, S.pax + 14, S.town - 1, 'CASH IN', X + 200, 330, { size: 76, box: '#160a26', boxText: '#ffc23d', rot: .04 });
  }
  /* 40 + town */
  if (t >= S.town && t < S.baron) {
    counter(t, S.town + 2, S.baron, 40, X - 170, 560, 'BALLOONS', { size: 280 });
    slam(t, S.town + 8, S.baron, 'YOUR TOWN', X + 130, 330, { size: 92, box: '#ffffff', rot: -.03 });
    slam(t, S.town + 12, S.baron, 'GROWS', X + 190, 440, { size: 92, box: '#160a26', boxText: '#ffc23d', rot: .02 });
  }
  /* BARON letters */
  if (t >= S.baron && t < S.hold) {
    const L = 'BARON'.split(''), size = 230, sp2 = 168;
    L.forEach((c, i) => slam(t, S.baron + 3 + i * 1.9, S.hold, c, X - sp2 * 2 + i * sp2, 1060, { size, gold: true, from: 3, spin: (i % 2 ? .3 : -.3) }));
    slam(t, S.baron + 14, S.hold, 'OF CAPPADOCIA', X, 1190, { size: 64, box: '#ffffff', from: 1.6, spin: .04 });
  }
  /* HOLDING */
  if (t >= S.hold && t < S.world) {
    const lt = t - S.hold;
    slam(t, S.hold + 1, S.world - 1, 'HOLDING', X, 430, { size: 170, box: '#ffffff', rot: -.035, from: 2 });
    slam(t, S.hold + 4, S.world - 1, '€' + fmtN(8760000 * eo(pr(lt, 4, 22))), X, 640, { size: 130, gold: true, from: 1.8, spin: 0, track: -.03 });
  }
  /* WORLD */
  if (t >= S.world && t < S.cities) {
    slamLine(t, S.cities, [['GO', S.world + 1, { size: 150 }], ['GLOBAL', S.world + 3, { size: 150, box: '#ffc23d', rot: -.03 }]], X, 420, 30);
  }
  /* cities */
  if (t >= S.cities && t < S.fleet) {
    const c = CITY_CUTS.filter(c => t >= c[0]).pop(), nx = CITY_CUTS[CITY_CUTS.indexOf(c) + 1];
    slam(t, c[0], nx ? nx[0] : S.fleet, c[2], X, 520, { size: c[2].length > 9 ? 112 : 150, box: '#ffffff', from: 1.7, rot: (CITY_CUTS.indexOf(c) % 2 ? .03 : -.03) });
    slam(t, S.cities, S.fleet, 'NEW REGIONS', X, 340, { size: 64, box: '#160a26', boxText: '#ffc23d', from: 1.3, spin: 0 });
  }
  /* 164 */
  if (t >= S.fleet && t < S.night) {
    const lt = t - S.fleet, v = Math.round(40 + 124 * eo(pr(lt, 0, 18)));
    counter(t, S.fleet, S.night - 1, v, X, 600, 'BALLOONS', { size: 330, bump: v === 164 ? pulse(t, S.fleet + 18, 4) : 0 });
  }
  /* WORLD BARON */
  if (t >= S.night + 30 && t < S.push + 10) {
    const lt = t - S.push, fly = t >= S.push ? eio(pr(lt, 0, 10)) : 0;
    g.save(); g.translate(X, 700); g.scale(1 + fly * 3, 1 + fly * 3); g.globalAlpha = 1 - fly; g.translate(-X, -700);
    slam(t, S.night + 30, null, 'WORLD', X, 620, { size: 220, gold: true, from: 3, spin: -.1 });
    slam(t, S.night + 33, null, 'BARON', X, 830, { size: 220, gold: true, from: 3, spin: .1 });
    g.restore();
  }
  if (t >= S.night && t < S.night + 30) slam(t, S.night + 8, S.night + 30, 'THEN THE NIGHT SHOW', X, 380, { size: 72, box: '#ffffff', from: 1.4, spin: 0 });
}
/* the end: the product page full-frame, the stamp */
function storeFrame(t) {
  const lt = t - S.store, z = 1 + lt * .0006;
  const [sx, sy] = (() => { if (t < S.stamp) return [0, 0]; const k = Math.exp(-(t - S.stamp) / 3) * (t - S.stamp < 16 ? 1 : 0); return [Math.sin((t - S.stamp) * 3.1) * 34 * k, Math.cos((t - S.stamp) * 2.6) * 26 * k]; })();
  const squash = t >= S.stamp ? 1 - .018 * Math.exp(-(t - S.stamp) / 2.5) : 1;
  g.save(); g.translate(FW / 2 + sx, FH / 2 + sy); g.scale(z * squash, z * squash); g.translate(-FW / 2, -FH / 2);
  g.drawImage(PAGE, 0, -PAGE_Y);
  /* the Get button breathing on the beat, with a glint */
  const bx = 80 + 300 + 44, by = 470 + 226, bp = pulse(t, S.store + Math.floor(lt / BT) * BT, 5);
  if (bp > .01) { g.save(); g.globalAlpha = .35 * bp; g.strokeStyle = '#1a6dff'; g.lineWidth = 8; rr2(g, bx - 8 * bp - 4, by - 8 * bp - 4, 178 + 16 * bp + 8, 70 + 16 * bp + 8, 40); g.stroke(); g.restore(); }
  /* the stamp */
  if (t >= S.stamp - 6) {
    const k = pr(t, S.stamp - 6, S.stamp), s = mx(3.4, 1, ei(k)), a = cl(k * 3, 0, 1);
    const cx = SAFE_X, cy = 1160;
    g.save(); g.translate(cx, cy); g.rotate(-.16 + (1 - k) * .2); g.scale(s, s);
    if (t < S.stamp) { g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 60 * (1 - k) + 10; g.shadowOffsetY = 40 * (1 - k); }
    g.globalAlpha = a * (t >= S.stamp ? .96 : .9);
    
    g.drawImage(STAMP, -STAMP.width / 2, -STAMP.height / 2);
    g.restore();
    /* dust and ink flecks */
    if (t >= S.stamp && t < S.stamp + 26) {
      const q = (t - S.stamp) / 26;
      for (let i = 0; i < 70; i++) {
        const an = h1(i) * Math.PI * 2, rr = 330 + 380 * eo(q) * (.4 + h1(i + 1) * .9), x = cx + Math.cos(an) * rr * 1.25, y = cy + Math.sin(an) * rr * .62 + q * q * 60;
        const r = (10 + h1(i + 2) * 34) * (1 + q);
        g.fillStyle = `rgba(150,120,100,${.28 * (1 - q)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      for (let i = 0; i < 24; i++) { const an = h1(i + 50) * 7, rr = 430 + 260 * eo(q) * h1(i + 51); g.fillStyle = `rgba(227,38,44,${.8 * (1 - q)})`; g.beginPath(); g.arc(cx + Math.cos(an) * rr * 1.1, cy + Math.sin(an) * rr * .55, 4 + h1(i + 52) * 6, 0, 7); g.fill(); }
      g.save(); g.strokeStyle = `rgba(227,38,44,${.35 * (1 - q)})`; g.lineWidth = 14 * (1 - q); g.beginPath(); g.ellipse(cx, cy, 480 + 300 * eo(q), 260 + 160 * eo(q), -.16, 0, 7); g.stroke(); g.restore();
    }
  }
  g.restore();
  /* captions on top, kept in the safe zone */
  slam(t, S.store + 2, null, 'on the App Store', SAFE_X, 360, { size: 62, box: '#160a26', boxText: '#ffffff', from: 1.3, spin: 0, w: 800, track: -.01 });
  slam(t, S.stamp + 5, null, 'No energy timers.', SAFE_X, 1475, { size: 56, box: '#160a26', boxText: '#ffffff', from: 1.6, spin: .05, w: 800, track: -.01 });
}

/* ======================= one frame ======================= */
async function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  if (t >= S.store) { storeFrame(t); grain(t, .03); return; }
  resetScene();
  const st = t < 60 ? hookScene(t) : bodyScene(t);
  /* camera shake */
  const [sx, sy, sr] = shake(t); rig.position.set(sx * 1.6, sy * 1.6, 0); rig.rotation.z = sr;
  camera.position.set(0, 0, CAMZ); camera.lookAt(0, 0, 0);
  sheenTex.offset.x = .55 - ((t * .012) % 1.6);
  /* the screen */
  if (st.page) {
    if (!PAGE_TEX.t) { PAGE_TEX.t = texOf(PAGE); }
    /* the page slides up over the show clip inside the screen */
    if (st.pageK < 1) {
      const clipT = await clipTex(...st.clip);
      const mix2 = cv(540, 1170, (c, w, h) => { c.drawImage(clipT.image, 0, 0, w, h); c.drawImage(PAGE, 0, h * (1 - eo(st.pageK)), w, h); });
      screenMat.map = texOf(mix2); screenMat.needsUpdate = true;
    } else { screenMat.map = PAGE_TEX.t; screenMat.needsUpdate = true; }
  } else if (st.clip) { const tx2 = await clipTex(...st.clip); if (screenMat.map !== tx2) { screenMat.map = tx2; screenMat.needsUpdate = true; } }
  finishScene();
  /* background, the 3D render, then type and effects */
  if (t < 60) hookBg(t); else bodyBg(t);
  renderer.render(scene, camera);
  g.drawImage(renderer.domElement, 0, 0);
  if (t < 60) hookType(t); else bodyType(t, st);
  /* cuts: flashes, leaks, wipes, speed lines */
  flash(t, 0, .0); flash(t, 30, .75); flash(t, 90, .45); flash(t, 180, .8); flash(t, 285, .5); flash(t, 345, .6, 6, '255,230,170');
  leak(t, 30, 14, 1); leak(t, 60, 12, -1); leak(t, 180, 16, 1); leak(t, 285, 14, -1); leak(t, 345, 18, 1);
  speedLines(t, 30, 9); speedLines(t, 180, 9); speedLines(t, 285, 9); speedLines(t, 345, 10, .6);
  wipe(t, S.pax, ['#ffc23d', '#ffffff', '#10c2b0'], 1); wipe(t, S.world, ['#ffffff', '#ffc23d', '#1b3fd6'], -1); wipe(t, S.hold, ['#ffffff', '#13a86a'], 1);
  vignette(st.night ? .55 : .35);
  grain(t, .045);
}
export async function frame(f, q = .93) {
  const n = f < 2 ? 1 : subframes(f);
  if (n <= 1) { await draw(f); return q === 'png' ? out.toDataURL('image/png') : out.toDataURL('image/jpeg', q); }
  ag.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) {
    let t = f + (i / n - .5) * .5 * (n > 2 ? 1.6 : 1); /* the shutter: wider on whips */
    t = f >= 60 ? Math.max(t, 60) : Math.min(t, 59.99); /* never blend the hook into the shared body */
    await draw(t);
    ag.globalAlpha = 1 / (i + 1); ag.drawImage(out, 0, 0);
  }
  ag.globalAlpha = 1;
  return q === 'png' ? acc.toDataURL('image/png') : acc.toDataURL('image/jpeg', q);
}
export async function init(hook, counts) {
  HOOK = hook; COUNTS = counts;
  await Promise.all(['900 100px ID', '800 100px ID', '700 100px ID', '600 100px ID', '800 100px BC'].map(f => document.fonts.load(f)));
  for (const d of DESIGNS) { BTEX.day.push(texOf(balloonCanvas(d))); BTEX.burn.push(texOf(balloonCanvas(d, { burn: 1 }))); BTEX.night.push(texOf(balloonCanvas(d, { night: 1, burn: 1 }))); }
  makeBalloons(80);
  IMG.icon = await loadImage('/BalloonBaron/Assets.xcassets/AppIcon.appiconset/AppIcon.png');
  IMG.shots = await Promise.all([['empire', 45], ['show', 60], ['ceremony', 40]].map(([id, i]) => loadImage(`/clips/${id}/${String(i).padStart(4, '0')}.jpg`)));
  buildPage(); buildStamp();
  return FRAMES;
}
window.init = init; window.frame = frame; window.READY = true;
