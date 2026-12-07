/* "Loop" reel: one continuous macro shot. A soft, sand-like Cappadocia tuff block feeds along a conveyor under a
   polished steel blade; every two seconds the blade glides down, the slice tips over onto the belt showing wavy
   coloured strata, and the hot-air balloon that was embedded in the stone at the cut lifts out of its pocket and
   floats up out of frame. Ten slices, ten balloons in the game's colours (the icon balloon first), 20 s, and the
   last frame runs straight into the first: every motion is periodic in the slice cycle, and the balloon colours in
   the ten-slice cycle, so frame 600 is frame 0.
   Physically based materials (MeshPhysicalMaterial with sheen, normal maps from procedural grain, anisotropic brushed
   steel), RoomEnvironment image lighting plus a soft key and a rim light with soft shadows, GTAO ambient occlusion,
   bokeh depth of field, ACES tone mapping, then grain and the two small lines of text in 2D.
   render.js serves this page and calls init(hook) then frame(f). */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const FW = 1080, FH = 1920;
const P = 60, K = 10;
export const FRAMES = P * K; /* 600 frames = 20 s */
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mx = (a, b, k) => a + (b - a) * k;
const pr = (f, a, b) => cl((f - a) / (b - a), 0, 1);
const eis = k => (1 - Math.cos(Math.PI * k)) / 2;
const ei2 = k => k * k;
const eo = k => 1 - Math.pow(1 - k, 3);
const h1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mod = (a, n) => ((a % n) + n) % n;
const HOOKS = { a: 'watch the balloons', b: 'the most satisfying game?' };
let HOOK = 'a';

/* ======================= canvases and procedural textures ======================= */
const out = document.createElement('canvas'); out.width = FW; out.height = FH; document.body.appendChild(out);
const g = out.getContext('2d');
function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function rr2(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/* tileable value noise, several octaves */
function noiseField(n, seed, octaves = [[4, .5], [16, .3], [64, .14], [256, .06]]) {
  const f = new Float32Array(n * n), R = rng(seed);
  for (const [cells, amp] of octaves) {
    const grid = Array.from({ length: cells * cells }, () => R());
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const gx = x / n * cells, gy = y / n * cells, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
      const s = t => t * t * (3 - 2 * t), a = grid[(y0 % cells) * cells + x0 % cells], b = grid[(y0 % cells) * cells + (x0 + 1) % cells];
      const c = grid[((y0 + 1) % cells) * cells + x0 % cells], d = grid[((y0 + 1) % cells) * cells + (x0 + 1) % cells];
      f[y * n + x] += amp * mx(mx(a, b, s(fx)), mx(c, d, s(fx)), s(fy));
    }
  }
  return f;
}
/* sand grain: per-pixel speckle on top of the noise */
function grainField(n, seed) { const f = noiseField(n, seed), R = rng(seed + 11); for (let i = 0; i < f.length; i++) f[i] = f[i] * .6 + R() * .4 + (R() > .985 ? .5 : 0); return f; }
function normalFrom(field, n, strength) {
  return cv(n, n, (c) => {
    const d = c.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const hL = field[y * n + mod(x - 1, n)], hR = field[y * n + mod(x + 1, n)], hU = field[mod(y - 1, n) * n + x], hD = field[mod(y + 1, n) * n + x];
      let nx = (hL - hR) * strength, ny = (hU - hD) * strength, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const p = (y * n + x) * 4; d.data[p] = (nx * .5 + .5) * 255; d.data[p + 1] = (ny * .5 + .5) * 255; d.data[p + 2] = (nz * .5 + .5) * 255; d.data[p + 3] = 255;
    }
    c.putImageData(d, 0, 0);
  });
}
const STRATA = ['#f2d7b6', '#e8b48a', '#d98a64', '#f0cfa6', '#c0654a', '#e6a888', '#a8625a', '#f3d9bb', '#d3916f', '#b8908f', '#ecc39b', '#cf7a5c'];
let TEX = {};
function buildTextures() {
  const N = 1024, grain = grainField(N, 3);
  /* the strata, seen on every cut face: wavy bands, softened edges, grain */
  const strata = cv(N, N, (c) => {
    const R = rng(21); let y = -20, i = 0; const bands = [];
    while (y < N + 60) { const t = 34 + R() * 90; bands.push([y, STRATA[i++ % STRATA.length], R() * 6, 8 + R() * 10]); y += t; }
    for (const [y0, col, ph, amp] of bands) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, N);
      for (let x = 0; x <= N; x += 4) c.lineTo(x, y0 + Math.sin(x / N * Math.PI * 2 * 2 + ph) * amp + Math.sin(x / N * Math.PI * 2 * 7 + ph * 3) * amp * .25);
      c.lineTo(N, N); c.closePath(); c.fill();
    }
    c.filter = 'blur(1.5px)'; c.drawImage(c.canvas, 0, 0); c.filter = 'none';
    const d = c.getImageData(0, 0, N, N);
    for (let p = 0; p < N * N; p++) { const v = (grain[p] - .5) * 34; d.data[p * 4] += v; d.data[p * 4 + 1] += v * .92; d.data[p * 4 + 2] += v * .85; }
    c.putImageData(d, 0, 0);
  });
  /* the weathered outside of the block: one warm tuff colour with grain, faint horizontal hints of the layers */
  const tuff = cv(N, N, (c) => {
    const d = c.createImageData(N, N), base = [226, 186, 148];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = y * N + x, v = (grain[p] - .5) * 38 + Math.sin(y / N * Math.PI * 14) * 5;
      d.data[p * 4] = base[0] + v; d.data[p * 4 + 1] = base[1] + v * .92; d.data[p * 4 + 2] = base[2] + v * .85; d.data[p * 4 + 3] = 255;
    }
    c.putImageData(d, 0, 0);
  });
  const sandN = normalFrom(grain, N, 2.2);
  const t = (c, srgb) => { const x = new THREE.CanvasTexture(c); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; return x; };
  TEX.strata = t(strata, true); TEX.tuff = t(tuff, true); TEX.sandN = t(sandN, false);
  /* belt rubber: fine diamond texture, its normal */
  const beltF = new Float32Array(512 * 512); const R2 = rng(5);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) beltF[y * 512 + x] = (Math.abs(((x + y) % 32) - 16) < 2 || Math.abs(((x - y + 512) % 32) - 16) < 2 ? .7 : 0) + R2() * .15;
  TEX.beltN = t(normalFrom(beltF, 512, 1.2), false);
  /* brushed steel: streaks for the roughness map */
  TEX.brushed = t(cv(512, 512, (c) => { c.fillStyle = '#5a5a5a'; c.fillRect(0, 0, 512, 512); const R = rng(8); for (let i = 0; i < 2600; i++) { const y = R() * 512; c.fillStyle = `rgba(${R() > .5 ? 255 : 0},${R() > .5 ? 255 : 0},${R() > .5 ? 255 : 0},.05)`; c.fillRect(0, y, 512, 1); } }), false);
  /* the pocket a balloon leaves in the stone */
  TEX.pocket = t(cv(256, 256, (c) => {
    const gr = c.createRadialGradient(128, 118, 10, 128, 128, 120); gr.addColorStop(0, 'rgba(70,36,20,.78)'); gr.addColorStop(.62, 'rgba(90,50,30,.5)'); gr.addColorStop(.86, 'rgba(120,70,40,.18)'); gr.addColorStop(1, 'rgba(120,70,40,0)');
    c.fillStyle = gr; c.beginPath(); c.ellipse(128, 128, 96, 122, 0, 0, 7); c.fill();
  }), true);
  TEX.glow = t(cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(.25, 'rgba(255,160,60,.7)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }), true);
  TEX.mote = t(cv(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,220,1)'); gr.addColorStop(1, 'rgba(255,240,220,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }), true);
  TEX.backdrop = t(cv(16, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0d0a09'); gr.addColorStop(.55, '#2a201b'); gr.addColorStop(1, '#3a2c24'); c.fillStyle = gr; c.fillRect(0, 0, 16, 512); }), true);
}

/* ======================= three ======================= */
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(22, FW / FH, 20, 20000);
let composer, bokeh, gtao;

/* geometry of the stone and the machine */
const W = 300, H = 250, T = 60, LEN = 2400, BELT_V = (H + 40) / P; /* the front belt moves one landed slice length (+ a gap) per cycle */
const BX = 0;

const STD = o => new THREE.MeshPhysicalMaterial(Object.assign({ roughness: .8, metalness: 0 }, o));
let sandSide, sandTop, sandCut, steel, M = {};
const BLOCK = {}, SLICES = [], BALLOONS = [], CRUMBS = {};
function sandMat(map, rep) {
  const m = STD({ map, normalMap: TEX.sandN, normalScale: new THREE.Vector2(.55, .55), roughness: .96, sheen: .55, sheenRoughness: .85, sheenColor: new THREE.Color(0xffe2c4), envMapIntensity: .32 });
  return m;
}
function boxUV(geo, sx, sy, sz, offZ = 0) {
  /* world-unit UVs on every face (one strata/grain tile per 600 units), so the outside of the block and of the
     slices line up, and the side/top grain scrolls with the block by exactly one tile period every few cycles */
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, S = 600;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * sx, y = p.getY(i) * sy, z = p.getZ(i) * sz + offZ, ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ax > .5) uv.setXY(i, z / S, y / S); else if (ay > .5) uv.setXY(i, x / S, z / S); else uv.setXY(i, x / S + .5, y / S + .2);
  }
  uv.needsUpdate = true;
}
function build() {
  buildTextures();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  /* the studio: a dark warm backdrop sphere */
  const bd = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), new THREE.MeshBasicMaterial({ map: TEX.backdrop, side: THREE.BackSide, toneMapped: false })); scene.add(bd);
  /* lights: a soft warm key from the front-left, a cool rim from behind, a fill */
  const key = new THREE.DirectionalLight(0xffeedb, 3.4); key.position.set(-1100, 1100, 700); key.target.position.set(0, 0, 100); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 100, far: 5000 }); key.shadow.bias = -.0003; key.shadow.normalBias = 1.2; key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xcfe0ff, 1.5); rim.position.set(700, 700, -1400); scene.add(rim);
  const fill = new THREE.HemisphereLight(0xfff4ea, 0x2a1e18, .18); scene.add(fill);
  M.key = key;
  /* conveyor: the back belt (stepped with the block) and the front belt (running), side rails, the table */
  const rubber = o => STD(Object.assign({ color: 0x1b1a1c, roughness: .62, normalMap: TEX.beltN, normalScale: new THREE.Vector2(.6, .6), envMapIntensity: .6 }, o));
  const backBelt = new THREE.Mesh(new THREE.BoxGeometry(W + 80, 20, LEN), rubber()); backBelt.position.set(0, -10, -LEN / 2); backBelt.receiveShadow = true; scene.add(backBelt);
  const frontBelt = new THREE.Mesh(new THREE.BoxGeometry(W + 80, 20, 3000), rubber()); frontBelt.position.set(0, -10, 1500 + 4); frontBelt.receiveShadow = true; scene.add(frontBelt);
  const fbMap = TEX.beltN.clone(); fbMap.needsUpdate = true; frontBelt.material.normalMap = fbMap; M.fbMap = fbMap; M.bbMap = backBelt.material.normalMap;
  fbMap.repeat.set(1, 3000 / 64); TEX.beltN.repeat.set(1, LEN / 64);
  const alu = STD({ color: 0xb8bcc4, metalness: 1, roughness: .35, envMapIntensity: .9 });
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(22, 44, 6000), alu); r.position.set(s * (W / 2 + 51), 4, 0); r.castShadow = r.receiveShadow = true; scene.add(r); }
  const table = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), STD({ color: 0x2c2420, roughness: .9 })); table.rotation.x = -Math.PI / 2; table.position.y = -40; table.receiveShadow = true; scene.add(table);
  /* the stone */
  sandSide = sandMat(TEX.tuff.clone()); sandTop = sandMat(TEX.tuff.clone()); sandCut = sandMat(TEX.strata);
  sandSide.map.needsUpdate = sandTop.map.needsUpdate = true;
  const blockGeo = new RoundedBoxGeometry(W, H, LEN, 3, 5); blockGeo.translate(0, H / 2, -LEN / 2); boxUV(blockGeo, 1, 1, 1);
  BLOCK.mesh = new THREE.Mesh(blockGeo, [sandSide, sandSide, sandTop, sandSide, sandCut, sandSide]); BLOCK.mesh.castShadow = BLOCK.mesh.receiveShadow = true; scene.add(BLOCK.mesh);
  /* the pocket on the block's cut face */
  BLOCK.pocket = new THREE.Mesh(new THREE.PlaneGeometry(64, 92), new THREE.MeshStandardMaterial({ map: TEX.pocket, transparent: true, depthWrite: false, roughness: 1 })); scene.add(BLOCK.pocket);
  /* slices: a pivot at the bottom front edge, the box behind it */
  for (let i = 0; i < 5; i++) {
    const piv = new THREE.Group(); scene.add(piv);
    const geo = new RoundedBoxGeometry(W, H, T - .4, 3, 4); geo.translate(0, H / 2, -T / 2); boxUV(geo, 1, 1, 1);
    const side = sandSide.clone(), top = sandTop.clone(); side.map = sandSide.map.clone(); top.map = sandTop.map.clone(); side.map.needsUpdate = top.map.needsUpdate = true;
    const m = new THREE.Mesh(geo, [side, side, top, side, sandCut, sandCut]); m.castShadow = m.receiveShadow = true; piv.add(m);
    const pk = new THREE.Mesh(new THREE.PlaneGeometry(64, 92), BLOCK.pocket.material); pk.rotation.y = Math.PI; pk.position.set(0, H * .5, -T + .2 - 1); piv.add(pk);
    SLICES.push({ piv, m, pk, side, top });
  }
  /* blade: polished steel with a bright bevel, on a holder that runs up out of frame */
  const steelTex = new THREE.CanvasTexture(cv(1024, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h * 2); gr.addColorStop(0, '#6f7682'); gr.addColorStop(.3, '#cfd5dd'); gr.addColorStop(.42, '#ffffff'); gr.addColorStop(.5, '#aeb5bf'); gr.addColorStop(.75, '#e6eaef'); gr.addColorStop(1, '#7a818c');
    c.fillStyle = gr; c.fillRect(0, 0, w, h); const R = rng(4); c.globalAlpha = .06; for (let i = 0; i < 1400; i++) { c.fillStyle = R() > .5 ? '#fff' : '#000'; c.fillRect(0, R() * h, w, 1); }
    c.globalAlpha = 1; const eg = c.createLinearGradient(0, h - 22, 0, h); eg.addColorStop(0, 'rgba(255,255,255,0)'); eg.addColorStop(1, 'rgba(255,255,255,.95)'); c.fillStyle = eg; c.fillRect(0, h - 22, w, 22);
  })); steelTex.colorSpace = THREE.SRGBColorSpace;
  steel = STD({ map: steelTex, metalness: .55, roughness: .14, clearcoat: .6, clearcoatRoughness: .05, envMapIntensity: 1.2 });
  BLOCK.blade = new THREE.Group(); scene.add(BLOCK.blade);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(W + 140, 96, 2.5), steel); bl.position.y = 48 + 6; BLOCK.blade.add(bl);
  const bev = new THREE.Mesh(new THREE.BoxGeometry(W + 140, 8, 2), STD({ color: 0xffffff, metalness: 1, roughness: .04, envMapIntensity: 1.6 })); bev.position.y = 3; BLOCK.blade.add(bev);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 180, 26, 26), alu); bar.position.y = 112; BLOCK.blade.add(bar);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(26, 1400, 26), alu); post.position.set(s * (W / 2 + 80), 112 + 700, 0); BLOCK.blade.add(post); }
  BLOCK.blade.traverse(o => { if (o.isMesh) o.castShadow = true; });
  /* the cut opening in the stone as the blade goes through: a thin dark line on the side and the top */
  const cutMat = new THREE.MeshBasicMaterial({ color: 0x3a2014, transparent: true, opacity: .85, depthWrite: false });
  BLOCK.cutSide = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1), cutMat); BLOCK.cutSide.rotation.y = Math.PI / 2; scene.add(BLOCK.cutSide);
  BLOCK.cutTop = new THREE.Mesh(new THREE.PlaneGeometry(W - 4, 2.2), cutMat); BLOCK.cutTop.rotation.x = -Math.PI / 2; BLOCK.cutTop.position.set(0, H + .6, 0); scene.add(BLOCK.cutTop);
  /* balloons: the game's balloons, small, real fabric and wicker */
  const designs = [['#e5432f', '#ffc23d'], ...DESIGNS.slice(1).map(d => [d.cols[0], d.pc ? d.pc[1] : d.cols[1]])];
  for (let k = 0; k < K; k++) {
    const [a, b] = designs[k % designs.length];
    const tex = new THREE.CanvasTexture(cv(512, 128, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 16; i++) c.fillRect(i * w / 16, 0, 1.5, h); }));
    tex.colorSpace = THREE.SRGBColorSpace;
    const grp = new THREE.Group(); scene.add(grp);
    const R = 31, pts = [];
    for (let i = 0; i <= 48; i++) { const yy = mx(-R * 1.06, R * 1.45, i / 48); pts.push(new THREE.Vector2(Math.max(.3, envHalf(R, yy)), -yy)); }
    const env = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), STD({ map: tex, roughness: .5, sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color(0xffffff), clearcoat: .15, envMapIntensity: .8 }));
    env.castShadow = true; grp.add(env);
    const wick = STD({ color: 0x8a5a34, roughness: .9 });
    const bk = new THREE.Mesh(new THREE.BoxGeometry(15, 12, 15), wick); bk.position.y = -R * 1.45 - 15; bk.castShadow = true; grp.add(bk);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const rp = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 10, 4), STD({ color: 0x2a1a12 })); rp.position.set(sx * 5.5, -R * 1.45 - 5, sz * 5.5); grp.add(rp); }
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.y = -R * 1.45 - 4; grp.add(fl);
    BALLOONS.push({ grp, fl, env, bx: (h1(k + 2) - .5) * 70 });
  }
  /* crumbs: little irregular grains of the stone */
  const cg = new THREE.IcosahedronGeometry(3.2, 0);
  CRUMBS.mesh = new THREE.InstancedMesh(cg, STD({ roughness: .95, sheen: .4, sheenColor: new THREE.Color(0xffe0c0) }), 400);
  CRUMBS.mesh.castShadow = true; CRUMBS.mesh.receiveShadow = true;
  const cols = STRATA.map(c => new THREE.Color(c));
  for (let i = 0; i < 400; i++) CRUMBS.mesh.setColorAt(i, cols[i % cols.length]);
  scene.add(CRUMBS.mesh);
  /* dust motes in the light */
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(160 * 3), 3));
  M.motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: TEX.mote, size: 5, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe6c8 }));
  M.motes.frustumCulled = false; scene.add(M.motes);
  /* camera: a macro product angle, fixed */
  camera.position.set(1360, 840, 1640); camera.lookAt(40, 170, 60);
  /* post: AO, depth of field, tone mapping */
  const rt = new THREE.WebGLRenderTarget(FW, FH, { samples: 4, type: THREE.HalfFloatType });
  composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(FW, FH);
  composer.addPass(new RenderPass(scene, camera));
  gtao = new GTAOPass(scene, camera, FW, FH); gtao.updateGtaoMaterial({ radius: 26, distanceExponent: 1.4, thickness: 3, scale: 1.1, samples: 16 }); gtao.blendIntensity = .9; composer.addPass(gtao);
  const focus = camera.position.distanceTo(new THREE.Vector3(0, 140, 60));
  bokeh = new BokehPass(scene, camera, { focus, aperture: .000022, maxblur: .012 }); composer.addPass(bokeh);
  composer.addPass(new OutputPass());
}

/* ======================= the cycle ======================= */
/* phase p in a 60-frame cycle: feed 0-18, blade down 18-32 (the cut is through at 32), up 32-42,
   the slice tips 34-46 and lands on the running belt, the balloon leaves its pocket 48-62 and rises */
const FEED = [0, 18], DOWN = [18, 32], UP = [32, 42], TIP = [34, 46], LIFT = 48;
const landT = c => c * P + TIP[1];
function state(t) {
  const c = Math.floor(t / P), p = t - c * P;
  /* block: its front advances T during the feed; after the cut the front is back at z 0 (the slice is separate) */
  const adv = p < DOWN[1] ? eis(pr(p, FEED[0], FEED[1])) : 0;
  const travel = (c + (p < DOWN[1] ? adv : 1)) * T; /* how far the stone has moved in all: the grain scrolls with it */
  BLOCK.mesh.position.z = adv * T;
  /* the outside grain is glued to the stone: UVs are local world units, so offset them by (position - travel); over
     the ten cycles that is exactly one 600-unit tile, so the loop is seamless. The cut faces show the same strata
     every time (the layers run through the stone). */
  const off = (BLOCK.mesh.position.z - travel) / 600;
  sandSide.map.offset.set(off, 0); sandTop.map.offset.set(0, off);
  /* blade */
  let by = H + 46;
  if (p >= DOWN[0] && p < DOWN[1]) by = mx(H + 46, -3, eis(pr(p, DOWN[0], DOWN[1])));
  else if (p >= DOWN[1]) by = mx(-3, H + 46, eis(pr(p, UP[0], UP[1])));
  BLOCK.blade.position.set(0, by, 0);
  /* the opening, from the moment the blade enters until the slice tips */
  const open = p >= DOWN[0] && p < TIP[0] + 2 && by < H;
  BLOCK.cutSide.visible = BLOCK.cutTop.visible = open;
  if (open) { const y0 = Math.max(0, by); BLOCK.cutSide.scale.y = H - y0; BLOCK.cutSide.position.set(W / 2 + .6, (H + y0) / 2, 0); }
  /* the block's pocket: from this cycle's cut (after the slice tips) until the next cut, riding on the front face */
  const pk = BLOCK.pocket, ownC = p >= DOWN[1] ? c : c - 1, bal = BALLOONS[mod(ownC, K)];
  pk.visible = true; pk.position.set(bal.bx, H * .5, BLOCK.mesh.position.z + .8);
  /* slices: the one being cut (this cycle, before the tip) and the last few riding the front belt */
  SLICES.forEach(s => s.piv.visible = false);
  let si = 0;
  for (let k = 0; k < 5; k++) {
    const sc = c - k, sp = t - sc * P; /* phase of that slice's cycle */
    if (sc === c && p < DOWN[1]) continue; /* not cut yet: still part of the block */
    const s = SLICES[si++]; s.piv.visible = true;
    const q = pr(sp, TIP[0], TIP[1]);
    let rot = Math.PI / 2 * ei2(q);
    if (sp > TIP[1]) rot += Math.sin(pr(sp, TIP[1], TIP[1] + 6) * Math.PI) * -.035; /* a soft settle */
    const z = T + (sp > TIP[1] ? (sp - TIP[1]) * BELT_V : 0);
    s.piv.position.set(0, 0, z); s.piv.rotation.set(rot, 0, 0);
    s.pk.material = BLOCK.pocket.material; s.pk.position.x = BALLOONS[mod(sc, K)].bx;
    const so = -sc * T / 600; s.side.map.offset.set(so, 0); s.top.map.offset.set(0, so); /* where it was in the stone */
    if (z > 2600) s.piv.visible = false;
  }
  /* balloons: each sits in the stone at its cut, lifts after its slice has tipped away */
  BALLOONS.forEach(b => b.grp.visible = false);
  for (let k = 0; k < 3; k++) {
    const bc = c - k, bp = t - bc * P, b = BALLOONS[mod(bc, K)];
    b.grp.visible = true;
    /* before its cycle's feed it is inside the stone further back */
    let z = 0, y = H * .5, x = b.bx;
    if (k === 0) z = -T + adv * T * (p < DOWN[1] ? 1 : 0) + (p >= DOWN[1] ? T : 0);
    const out = eis(pr(bp, LIFT, LIFT + 14)), rise = pr(bp, LIFT + 8, LIFT + 90);
    z += out * 92; y += out * 50 + ei2(rise) * 1250 + eo(rise) * 60;
    x += Math.sin(bp * .07 + b.bx) * 8 * rise;
    b.grp.position.set(x, y, z); b.grp.rotation.set(Math.sin(bp * .05) * .05 * rise, bp * .012 + b.bx * .02, Math.sin(bp * .06 + 1) * .05 * rise);
    const f = pr(bp, LIFT - 2, LIFT + 2) * (1 - pr(bp, LIFT + 16, LIFT + 30)) * (.85 + .15 * Math.sin(bp * 2.3));
    b.fl.visible = f > .01; b.fl.scale.set(34 * f, 46 * f, 1);
    if (y > 1800) b.grp.visible = false;
  }
  /* crumbs: grains shed when each slice lands, scattering onto the belt and riding away with it */
  const m = new THREE.Matrix4(), qn = new THREE.Quaternion(), e = new THREE.Euler(), sc3 = new THREE.Vector3(), pos = new THREE.Vector3();
  let n = 0;
  for (let k = 0; k < 6; k++) {
    const cc = c - k, age = t - landT(cc);
    if (age < -14) continue;
    for (let i = 0; i < 60; i++) {
      const R = j => h1(mod(cc, K) * 131 + i * 7.3 + j);
      const sz = .5 + R(1) * 1.3;
      let x, y, z;
      { /* shaken off as the slice lands */
        if (age < 0) continue;
        const side = R(5) < .5 ? -1 : 1, along = R(6) * H;
        const vx = side * (1 + R(7) * 3), vy = 2 + R(8) * 3.5, ag = Math.min(age, 18);
        x = side * W / 2 + vx * ag; y = Math.max(sz * 3, T * .6 + vy * ag - .4 * ag * ag); z = T + along + age * BELT_V;
      }
      if (z > 2400 || n >= 400) continue;
      e.set(R(9) * 6, R(10) * 6, R(11) * 6); qn.setFromEuler(e); sc3.set(sz, sz * (.7 + R(12) * .5), sz); pos.set(x, y, z);
      m.compose(pos, qn, sc3); CRUMBS.mesh.setMatrixAt(n++, m);
    }
  }
  CRUMBS.mesh.count = n; CRUMBS.mesh.instanceMatrix.needsUpdate = true;
  /* belts */
  M.fbMap.offset.y = -mod(t * BELT_V, 64) / 64 * 1; /* one tile = 64 units; the front belt moves 290 units per cycle */
  TEX.beltN.offset.y = -mod(travel, 64) / 64;
  /* motes: slow periodic drift */
  const mp = M.motes.geometry.attributes.position;
  for (let i = 0; i < 160; i++) {
    const a = t / FRAMES * Math.PI * 2;
    mp.setXYZ(i, (h1(i) - .5) * 900 + Math.sin(a * (1 + i % 3) + i) * 30, 40 + h1(i + 9) * 700 + Math.sin(a * 2 + i * 1.3) * 25, (h1(i + 17) - .5) * 1100 + 200 + Math.cos(a + i) * 30);
  }
  mp.needsUpdate = true;
  return { c, p };
}

/* ======================= one frame ======================= */
async function draw(t) {
  t = mod(t, FRAMES);
  state(t);
  composer.render();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.drawImage(renderer.domElement, 0, 0);
  overlay(t);
}
let NOISE;
function overlay(t) {
  /* film grain, a soft vignette */
  if (!NOISE) NOISE = Array.from({ length: 6 }, (_, k) => cv(540, 960, (c) => { const d = c.createImageData(540, 960), R = rng(100 + k); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (R() - .5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }));
  g.save(); g.globalAlpha = .07; g.globalCompositeOperation = 'overlay'; g.drawImage(NOISE[Math.floor(t) % 6], 0, 0, FW, FH); g.restore();
  const vg = g.createRadialGradient(FW / 2, FH * .48, FH * .3, FW / 2, FH * .48, FH * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(0, 0, FW, FH);
  /* the hook line and the badge, quiet and constant */
  g.save(); g.textAlign = 'center'; g.letterSpacing = '0px';
  g.font = '700 54px ID'; g.fillStyle = 'rgba(255,248,240,.94)'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; g.fillText(HOOKS[HOOK], 465, 330);
  g.restore();
  const label = 'Balloon Baron  ·  No ads  ·  on the App Store';
  g.save(); g.font = '600 34px ID'; const tw = g.measureText(label).width, bw = tw + 120, bx = 465 - bw / 2, by = 1400;
  g.fillStyle = 'rgba(14,10,9,.55)'; rr2(g, bx, by, bw, 72, 36); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; g.stroke();
  g.save(); rr2(g, bx + 14, by + 12, 48, 48, 11); g.clip(); g.drawImage(ICON, bx + 14, by + 12, 48, 48); g.restore();
  g.fillStyle = 'rgba(255,246,236,.95)'; g.textAlign = 'left'; g.fillText(label, bx + 78, by + 48); g.restore();
}
let ICON;
export async function frame(f, q = .94) { await draw(f); return q === 'png' ? out.toDataURL('image/png') : out.toDataURL('image/jpeg', q); }
/* the 3D once, then the picture with each hook line: { a: dataURL, b: dataURL } */
export async function frameAll(f, q = .94) {
  const res = {}, keep = HOOK; let base = null;
  for (const h of Object.keys(HOOKS)) {
    HOOK = h;
    if (!base) { await draw(f); base = cv(FW, FH, c => c.drawImage(renderer.domElement, 0, 0)); }
    else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(base, 0, 0); overlay(mod(f, FRAMES)); }
    res[h] = q === 'png' ? out.toDataURL('image/png') : out.toDataURL('image/jpeg', q);
  }
  HOOK = keep; return res;
}
export async function init(hook) {
  HOOK = hook;
  await Promise.all(['700 100px ID', '600 100px ID'].map(f => document.fonts.load(f)));
  ICON = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = '/BalloonBaron/Assets.xcassets/AppIcon.appiconset/AppIcon.png'; });
  build();
  return FRAMES;
}
window.init = init; window.frame = frame; window.frameAll = frameAll; window.READY = true;
