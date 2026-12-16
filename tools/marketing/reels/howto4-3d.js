/* The 3D half of the burner explainer (howto4.js, REELS[16]): a three.js balloon at blue hour, 1,000 m over a valley
   of lights, drawn into an offscreen WebGL canvas that howto4.js lays its HUD, titles and captions over.
   Loaded by howto4.html as a module (three from ./node_modules: run `npm install` in this folder first).
   Everything is made in code: the envelope is a lathe with painted gores (no text on it), the basket is woven by
   howto3.js's wicker() into a canvas texture, the flames are additive noise shells, and the look comes from a small
   post chain: depth of field (a golden-angle gather, so lights blur into bokeh discs), bloom, heat shimmer over the
   flame, chromatic aberration, a teal/orange grade, vignette and grain.
   G3.init(w, h) once; G3.frame(st) renders one picture from a plain state object (see howto4.js) and returns the
   canvas; G3.anchors then holds named points projected to 0..1 screen coordinates for the HUD callouts. */
import * as THREE from './node_modules/three/build/three.module.min.js';

const G3 = window.G3 = {};
let R, scene, cam, RW, RH, rtScene, rtA, rtB1, rtB2, rtOut, quadScene, quadCam, quad, M = {};
const P = {}; /* the parts animated per frame */
const rnd = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(11);
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

/* ---------- the balloon's dimensions (metres) ---------- */
const MOUTH_Y = 0, BURN_Y = -2.6, RIM_Y = -5.0, FLOOR_Y = -6.15, BX = 1.55, BZ = .95;   /* basket half-sizes */
const PROFILE = [[2.1, 0], [2.6, .8], [3.6, 2.2], [5.2, 4.4], [6.9, 7.2], [8.1, 10.4], [8.6, 13.2], [8.4, 15.6], [7.5, 17.8], [5.9, 19.6], [3.8, 20.8], [1.6, 21.4], [0, 21.55]];

function canvasTex(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/* gores in a fixed pattern of warm colours, dark load tapes on the seams, a darker crown; nothing written */
function envelopeTex(cols, glow) {
  return canvasTex(1024, 512, (g, w, h) => {
    const n = 16;
    for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(i * w / n, 0, w / n + 1, h); }
    /* a band round the equator and the crown */
    const band = g.createLinearGradient(0, 0, 0, h); band.addColorStop(0, 'rgba(0,0,0,0)'); band.addColorStop(.88, 'rgba(0,0,0,0)'); band.addColorStop(.92, 'rgba(20,10,30,.55)'); band.addColorStop(1, 'rgba(20,10,30,.7)');
    g.fillStyle = band; g.fillRect(0, 0, w, h);
    g.fillStyle = cols.band; g.fillRect(0, h * .55, w, h * .045); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, h * .55, w, 3);
    /* fabric and seams */
    const r = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(5);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * .04})`; g.fillRect(r() * w, r() * h, 2 + r() * 30, 1); }
    for (let i = 0; i <= n; i++) { g.fillStyle = 'rgba(30,12,8,.75)'; g.fillRect(i * w / n - 2, 0, 4, h); }
    for (let k = 1; k < 9; k++) { g.fillStyle = 'rgba(30,12,8,.25)'; g.fillRect(0, h * k / 9, w, 1.5); }
    if (glow) { /* the light of the burner through the fabric: strong low down, fading towards the crown */
      g.globalCompositeOperation = 'multiply'; const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#ffffff'); f.addColorStop(.35, '#a8a8a8'); f.addColorStop(.75, '#303030'); f.addColorStop(1, '#101010'); g.fillStyle = f; g.fillRect(0, 0, w, h);
    }
  });
}
function envelopeGeo(seg = 64) {
  const pts = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(80);
  return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(.001, p.x), p.y)), seg);
}
/* the flame: three nested additive shells of scrolling noise (outer orange, yellow, a white-blue core) */
const FLAME_VS = `uniform float uT, uAmp, uBend, uLen; varying vec3 vP; varying float vY; varying vec3 vN; varying vec3 vV;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){ vec3 p=position; float y=p.y; vY=y; float L=uLen*uAmp;
  float w = (.35+ 1.2*smoothstep(0.,.25,y)*(1.-smoothstep(.3,1.,y)))*(.5+.5*uAmp);
  float n = n3(vec3(p.x*3.,y*4.-uT*6.,p.z*3.));
  p.xz *= w*(1.+.35*(n-.5)*smoothstep(.1,1.,y));
  p.y = y*L; p.x += uBend*y*y*L*.9 + .12*L*(n3(vec3(y*2.-uT*3.,1.,uT))-.5)*y;
  vP=position; vec4 wp=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-wp.xyz);
  gl_Position=projectionMatrix*viewMatrix*wp; }`;
const FLAME_FS = `uniform float uT, uAmp, uI; uniform vec3 uC0, uC1; varying vec3 vP; varying float vY; varying vec3 vN; varying vec3 vV;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}
void main(){ float y=vY; float f=fbm(vec3(vP.x*4.,y*5.-uT*9.,vP.z*4.+uT));
  float edge=pow(abs(dot(normalize(vN),normalize(vV))),1.4);
  float a = edge*(1.-smoothstep(.35,1.,y+ (f-.5)*.7))*smoothstep(0.,.06,y)*uI*uAmp*smoothstep(.25,.85,f+.15*(1.-y));
  vec3 c=mix(uC0,uC1,smoothstep(.05,.7,y+(f-.5)*.3));
  gl_FragColor=vec4(c*a*1.15,1.); }`;
function flameMesh(scale, c0, c1, intensity, len) {
  const geo = new THREE.CylinderGeometry(.5, .5, 1, 28, 40, true); geo.translate(0, .5, 0);
  const mat = new THREE.ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uAmp: { value: 1 }, uBend: { value: 0 }, uLen: { value: len }, uI: { value: intensity }, uC0: { value: new THREE.Color(c0) }, uC1: { value: new THREE.Color(c1) } } });
  const m = new THREE.Mesh(geo, mat); m.scale.set(scale, 1, scale); m.frustumCulled = false; return m;
}
function flameGroup(len = 3.6, w = .55, blue = false) {
  const g = new THREE.Group();
  const shells = blue ? [flameMesh(w, '#2a6bff', '#8ab8ff', 1.2, len), flameMesh(w * .55, '#bfe0ff', '#4a7cff', 1.4, len * .7)]
    : [flameMesh(w, '#ff4a12', '#a01a06', .55, len), flameMesh(w * .7, '#ffa030', '#ff5a10', .6, len * .85), flameMesh(w * .4, '#9ac8ff', '#ffd890', .7, len * .5)];
  shells.forEach(s => g.add(s)); g.userData.shells = shells; return g;
}
function setFlame(g, t, amp, bend = 0) { g.visible = amp > .01; for (const s of g.userData.shells) { s.material.uniforms.uT.value = t; s.material.uniforms.uAmp.value = amp; s.material.uniforms.uBend.value = bend; } }

/* glowing x-ray material for the cutaway (fresnel lines, additive) */
function xrayMat(col) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(col) }, uA: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }',
    fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(uC*(.08+pow(f,2.2)*1.4)*uA,1.); }' });
}
/* a fuel line: a tube whose glow runs along it (uP: how far it has lit, uFlow: the moving pulses) */
function lineMat(col) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(col) }, uP: { value: 0 }, uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 uC; uniform float uP,uT,uA; varying vec2 vU; void main(){ float on=step(vU.x,uP); float head=exp(-pow((vU.x-uP)*18.,2.)); float pulse=.55+.45*sin(vU.x*60.+uT*14.); gl_FragColor=vec4(uC*(on*(.9+pulse*.8)+head*3.)*uA,1.); }' });
}

/* ---------- the scene ---------- */
G3.init = async (w, h) => {
  RW = w; RH = h;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(w, h, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x16243c, .00042);
  cam = new THREE.PerspectiveCamera(40, w / h, .05, 9000);
  G3.canvas = cv;

  /* sky: a gradient dome with the dawn glow low in the east, and stars */
  M.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uDawn: { value: 0 }, uAlert: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uDawn,uAlert; varying vec3 vD; void main(){ float y=vD.y; float az=max(0.,dot(normalize(vD.xz),normalize(vec2(.8,-1.))));
      vec3 zen=mix(vec3(.004,.010,.035),vec3(.05,.11,.24),uDawn); vec3 mid=mix(vec3(.018,.055,.11),vec3(.16,.30,.45),uDawn); vec3 hor=mix(vec3(.22,.12,.13),vec3(1.0,.52,.25),uDawn);
      vec3 c=mix(mid,zen,smoothstep(.0,.55,y)); float glow=pow(az,3.)*(1.-smoothstep(-.05,.35,y)); c=mix(c,hor,glow*(.55+.45*uDawn)); c=mix(c,vec3(.03,.05,.09),smoothstep(0.,-.25,y));
      c=mix(c,c*vec3(1.6,.35,.35),uAlert); gl_FragColor=vec4(c,1.); }` });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), M.sky));
  { const n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = rnd() * Math.PI * 2, v = Math.pow(rnd(), .6) * 1.35 + .08, r = 5500; pos.set([Math.cos(u) * Math.cos(v) * r, Math.sin(v) * r, Math.sin(u) * Math.cos(v) * r], i * 3); const b = .3 + rnd() * .9; col.set([b * .9, b * .95, b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    M.stars = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }); P.stars = new THREE.Points(g, M.stars); scene.add(P.stars); }

  /* the valley 1,000 m down: dark land, ridges, town lights in clusters along roads */
  P.ground = new THREE.Group(); scene.add(P.ground);
  { const tex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#0b0f17'; g.fillRect(0, 0, w, h); const r = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${40 + r() * 40},${35 + r() * 30},${40 + r() * 30},${.15 + r() * .2})`; g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 60, 0, 7); g.fill(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, color: 0x5a6070 })); m.rotation.x = -Math.PI / 2; P.ground.add(m);
    const n = 5200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let k = 0;
    for (let c = 0; c < 60; c++) { const cx = (rnd() - .5) * 5200, cz = (rnd() - .5) * 5200 - 600, sz = 40 + rnd() * 260, m2 = 30 + Math.floor(rnd() * 140), road = rnd() * Math.PI;
      for (let i = 0; i < m2 && k < n; i++, k++) { const along = (rnd() - .5) * sz * 3, off = (rnd() - .5) * sz * (rnd() < .5 ? .15 : 1); pos.set([cx + Math.cos(road) * along - Math.sin(road) * off, 2, cz + Math.sin(road) * along + Math.cos(road) * off], k * 3); const warm = rnd(); col.set(warm < .8 ? [1, .62 + rnd() * .2, .3] : [.8, .9, 1], k * 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, k * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, k * 3), 3));
    M.town = new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); P.ground.add(new THREE.Points(g, M.town));
    /* ridges: dark cones on the horizon */
    const rm = new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 1 });
    for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, d = 2600 + rnd() * 1400, hh = 150 + rnd() * 450, c = new THREE.Mesh(new THREE.ConeGeometry(hh * (1.2 + rnd()), hh, 6), rm); c.position.set(Math.cos(a) * d, hh / 2, Math.sin(a) * d); P.ground.add(c); }
  }
  P.ground.position.y = -1000;

  /* lights: cool blue-hour fill, a little moon rim, and the burner's own warm light */
  P.hemi = new THREE.HemisphereLight(0x3a5a8a, 0x120e0a, .3); scene.add(P.hemi);
  const moon = new THREE.DirectionalLight(0x8aa8ff, .4); moon.position.set(-40, 30, -20); scene.add(moon);
  P.dawnLight = new THREE.DirectionalLight(0xffa060, 0); P.dawnLight.position.set(60, 8, -70); scene.add(P.dawnLight);
  P.fire = new THREE.PointLight(0xff9a40, 0, 60, 1.3); P.fire.position.set(0, BURN_Y + 1.4, 0); scene.add(P.fire);
  P.inner = new THREE.PointLight(0xff8a30, 0, 30, 1.2); P.inner.position.set(0, 7, 0); scene.add(P.inner);

  /* the hero balloon */
  P.hero = new THREE.Group(); scene.add(P.hero);
  const cols = ['#c81e2c', '#e8501c', '#f5a01a', '#e8501c']; cols.band = '#1b2a5a';
  M.env = new THREE.MeshStandardMaterial({ map: envelopeTex(cols), emissiveMap: envelopeTex(cols, true), emissive: 0xffffff, emissiveIntensity: 0, roughness: .78, metalness: 0, side: THREE.DoubleSide });
  P.env = new THREE.Mesh(envelopeGeo(), M.env); P.hero.add(P.env);
  /* the skirt (scoop) and the load cables to the frame */
  const dark = new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: .9 });
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.7, 1.2, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x23293a, roughness: .9, side: THREE.DoubleSide })); skirt.position.y = -.55; P.hero.add(skirt);
  const cableM = new THREE.MeshStandardMaterial({ color: 0x8a8f99, roughness: .4, metalness: .8 });
  const tube = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V3)), 24, r, 6), m);
  const corners = [[-.62, -.62], [.62, -.62], [.62, .62], [-.62, .62]];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, c = corners[Math.floor(((a + Math.PI / 4) % (Math.PI * 2)) / (Math.PI / 2)) % 4]; P.hero.add(tube([[Math.cos(a) * 2.05, -.05, Math.sin(a) * 2.05], [c[0] * 1.3, BURN_Y + .9, c[1] * 1.3], [c[0], BURN_Y + .25, c[1]]], .012, cableM)); }
  /* the burner frame: a square of stainless tube, two burner coils side by side, their jets and pilot lights */
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8c0cc, roughness: .28, metalness: .95 }); M.steel = steel;
  P.frame = new THREE.Group(); P.frame.position.y = BURN_Y; P.hero.add(P.frame);
  for (const [x, z, sx, sz] of [[0, -.62, 1.28, .05], [0, .62, 1.28, .05], [-.62, 0, .05, 1.28], [.62, 0, .05, 1.28]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, .05, sz), steel); b.position.set(x, .2, z); P.frame.add(b); }
  P.burners = []; P.flames = []; P.pilots = []; P.coilMats = [];
  for (const bx of [-.3, .3]) {
    const g = new THREE.Group(); g.position.x = bx; P.frame.add(g);
    const cm = steel.clone(); P.coilMats.push(cm);
    const helix = new THREE.Curve(); helix.getPoint = (u, o = new THREE.Vector3()) => o.set(Math.cos(u * Math.PI * 2 * 7) * .19, -.25 + u * .5, Math.sin(u * Math.PI * 2 * 7) * .19);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(helix, 400, .028, 8), cm));
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .5, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: .5, metalness: .7, side: THREE.DoubleSide })); g.add(can);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 8, 28), steel); ring.rotation.x = Math.PI / 2; ring.position.y = .27; g.add(ring);
    const valve = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .12), new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: .5, metalness: .6 })); valve.position.set(0, -.36, .2); g.add(valve);
    const fl = flameGroup(3.8, .62); fl.position.y = .28; g.add(fl); P.flames.push(fl);
    const pl = flameGroup(.16, .06, true); pl.position.set(.12, .27, .08); g.add(pl); P.pilots.push(pl);
    P.burners.push(g);
  }
  /* the spark lighter: a piezo striker on the burner handle, its button reachable from the basket */
  P.lighter = new THREE.Group(); P.lighter.position.set(.62, -.45, .35); P.lighter.scale.setScalar(1.6); P.frame.add(P.lighter);
  { const body = new THREE.Mesh(new THREE.BoxGeometry(.07, .2, .07), new THREE.MeshStandardMaterial({ color: 0xc23a2a, roughness: .45, metalness: .2 })); P.lighter.add(body);
    P.button = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .04, 16), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .4 })); P.button.rotation.z = Math.PI / 2; P.button.position.set(.05, .04, 0); P.lighter.add(P.button);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .5, 10), new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: .7 })); handle.position.set(-.1, .1, 0); handle.rotation.z = .9; P.lighter.add(handle); }
  /* sparks */
  { const n = 60, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); M.spark = new THREE.PointsMaterial({ color: 0xbfe4ff, size: 5, sizeAttenuation: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); P.sparks = new THREE.Points(g, M.spark); P.sparks.frustumCulled = false; P.frame.add(P.sparks); }
  /* uprights (padded poles) from the frame to the basket */
  const pad = new THREE.MeshStandardMaterial({ color: 0x1c2a4a, roughness: .85 });
  for (const [x, z] of corners) { P.hero.add(tube([[x, BURN_Y + .2, z], [x * 1.6, RIM_Y + .02, z * 1.25]], .045, pad)); }
  /* the basket: woven wicker sides, padded leather rim, a pilot's compartment in the middle with the tanks */
  P.basket = new THREE.Group(); P.hero.add(P.basket);
  const wick = canvasTex(1024, 512, (g, w, h) => { const o = [ctx, W, H]; ctx = g; W = w; H = h; wicker(-20, -20, 22, 12, 48, { seed: 7 }); const gg = g.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, 'rgba(255,210,150,.12)'); gg.addColorStop(1, 'rgba(20,8,2,.35)'); g.fillStyle = gg; g.fillRect(0, 0, w, h); [ctx, W, H] = o; });
  wick.wrapS = wick.wrapT = THREE.RepeatWrapping;
  M.wicker = new THREE.MeshStandardMaterial({ map: wick, roughness: .85, color: 0xffffff });
  const bh = RIM_Y - FLOOR_Y;
  const side = (w, x, z, ry) => { const t = wick.clone(); t.needsUpdate = true; t.repeat.set(w / 1.1, 1); const m = new THREE.Mesh(new THREE.BoxGeometry(w, bh, .06), M.wicker.clone()); m.material.map = t; m.position.set(x, (RIM_Y + FLOOR_Y) / 2, z); m.rotation.y = ry; P.basket.add(m); return m; };
  P.sides = [side(BX * 2, 0, BZ, 0), side(BX * 2, 0, -BZ, 0), side(BZ * 2, BX, 0, Math.PI / 2), side(BZ * 2, -BX, 0, Math.PI / 2), side(BZ * 2, .5, 0, Math.PI / 2), side(BZ * 2, -.5, 0, Math.PI / 2)];
  const floor = new THREE.Mesh(new THREE.BoxGeometry(BX * 2, .05, BZ * 2), new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 1 })); floor.position.y = FLOOR_Y; P.basket.add(floor);
  M.leather = new THREE.MeshStandardMaterial({ color: 0x5a2e16, roughness: .5, metalness: .05 });
  for (const [x, z, l, ry] of [[0, BZ, BX * 2, 0], [0, -BZ, BX * 2, 0], [BX, 0, BZ * 2, Math.PI / 2], [-BX, 0, BZ * 2, Math.PI / 2], [.5, 0, BZ * 2, Math.PI / 2], [-.5, 0, BZ * 2, Math.PI / 2]]) { const r = new THREE.Mesh(new THREE.CapsuleGeometry(.065, l, 4, 10), M.leather); r.rotation.z = Math.PI / 2; r.rotation.y = ry; r.position.set(x, RIM_Y, z); P.basket.add(r); }
  /* tanks in the pilot's compartment */
  P.tanks = []; M.tank = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, roughness: .35, metalness: .7 });
  for (const [x, z] of [[-.28, -.55], [.28, -.55], [-.28, .55], [.28, .55]]) { const tk = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .55, 6, 16), M.tank.clone()); tk.position.set(x, FLOOR_Y + .45, z); P.basket.add(tk); P.tanks.push(tk); }
  /* the passengers: four a side, and the pilot in the middle */
  const skins = [0xc99a7a, 0xa87458, 0xe0b898, 0x8a5a40, 0xd8a888], jackets = [0x2a3346, 0x4a2a2a, 0x2f3d2f, 0x3a3a44, 0x52402a, 0x233a52, 0x3a2a44, 0x44444a];
  P.people = [];
  const person = (x, z, i, pilot) => { const g = new THREE.Group(); g.position.set(x, RIM_Y - .12, z); g.rotation.y = rnd() * 6;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .55, 4, 12), new THREE.MeshStandardMaterial({ color: pilot ? 0xc8641e : jackets[i % 8], roughness: .9 })); body.position.y = .15; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshStandardMaterial({ color: skins[i % 5], roughness: .7 })); head.position.y = .72; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.125, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5), new THREE.MeshStandardMaterial({ color: pilot ? 0x223355 : [0x1a120c, 0x3a2414, 0x6a4a2a, 0x0e0e0e][i % 4], roughness: .9 })); hair.position.y = .74; if (pilot) g.add(hair);
    P.basket.add(g); P.people.push(g); return g; };
  let i = 0; for (const sx of [-1, 1]) for (const [dx, dz] of [[-.28, -.42], [.3, -.38], [-.3, .4], [.28, .42]]) person(sx * (1.02) + dx * .9, dz, i++);
  P.pilot = person(0, .1, 9, true); P.pilot.position.y = RIM_Y - .08;

  /* x-ray overlay copies: the frame, burners, tanks and basket in glowing lines */
  M.xr = xrayMat('#58d8ff'); M.xrT = xrayMat('#58d8ff'); M.xrB = xrayMat('#3a8fd8');
  P.xray = new THREE.Group(); P.hero.add(P.xray);
  const addX = (mesh, mat) => { const c = new THREE.Mesh(mesh.geometry, mat); mesh.updateWorldMatrix(true, false); c.applyMatrix4(mesh.matrixWorld); P.xray.add(c); };
  P.hero.updateMatrixWorld(true);
  P.frame.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial) addX(o, M.xr); });
  P.tanks.forEach(tk => addX(tk, M.xrT)); P.sides.forEach(s => addX(s, M.xrB));
  /* the fuel lines: from each burner's valve down an upright to its own tanks */
  P.lines = [];
  for (const [k, bx] of [[0, -.3], [1, .3]]) {
    const pts = [[bx, BURN_Y - .36, .3], [bx * 2.1, BURN_Y - .9, .55], [bx * 2.6, RIM_Y + .3, .62], [bx * 1.5, RIM_Y - .2, .58], [(k ? .28 : -.28), FLOOR_Y + .95, .55]];
    const pts2 = [[bx, BURN_Y - .36, .3], [bx * 2.1, BURN_Y - .9, .1], [bx * 2.6, RIM_Y + .3, -.62], [bx * 1.5, RIM_Y - .2, -.58], [(k ? .28 : -.28), FLOOR_Y + .95, -.55]];
    for (const pp of [pts, pts2]) { const m = lineMat(k ? '#ffb04a' : '#5ae0ff'); const tb = tube(pp, .022, m); P.hero.add(tb); P.lines.push({ m, k }); const hose = tube(pp, .02, new THREE.MeshStandardMaterial({ color: 0x111317, roughness: .6 })); P.hero.add(hose); }
  }

  /* hot air inside and cool air outside, as dots (the thermal view) */
  { const n = 2600, pos = new Float32Array(n * 3), ph = new Float32Array(n); const prof = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)));
    for (let k = 0; k < n; k++) { const u = rnd(), p = prof.getPoint(u * .96 + .02), rr = p.x * Math.sqrt(rnd()) * .92, a = rnd() * Math.PI * 2; pos.set([Math.cos(a) * rr, p.y, Math.sin(a) * rr], k * 3); ph[k] = rnd(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    M.hot = new THREE.PointsMaterial({ color: 0xff8a2a, size: 5, sizeAttenuation: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); P.hot = new THREE.Points(g, M.hot); P.hero.add(P.hot);
    const m = 2600, p2 = new Float32Array(m * 3); for (let k = 0; k < m; k++) { let x, y, z; do { x = (rnd() - .5) * 34; y = rnd() * 30 - 6; z = (rnd() - .5) * 34; } while (Math.hypot(x, z) < 9.2 && y > -.5 && y < 22); p2.set([x, y, z], k * 3); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(p2, 3));
    M.cool = new THREE.PointsMaterial({ color: 0x4aa8ff, size: 3.4, sizeAttenuation: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); P.cool = new THREE.Points(g2, M.cool); P.hero.add(P.cool); }

  /* the fleet: other balloons at distances, their burners blinking */
  P.fleet = [];
  const fleetGeo = envelopeGeo(24);
  const palettes = [['#2a7fc8', '#f2f2f2'], ['#e8b020', '#c8301c'], ['#7a3ac8', '#f0d040'], ['#20a07a', '#f4f0e0'], ['#d84a8a', '#ffffff'], ['#1a3a6a', '#e8a020']];
  for (let k = 0; k < 26; k++) {
    const pc = palettes[k % palettes.length], c2 = [pc[0], pc[1]]; c2.band = pc[0];
    const mat = new THREE.MeshStandardMaterial({ map: envelopeTex(c2), emissiveMap: envelopeTex(c2, true), emissive: 0xffffff, emissiveIntensity: 0, roughness: .8, side: THREE.DoubleSide });
    const m = new THREE.Mesh(fleetGeo, mat), a = rnd() * Math.PI * 2, d = 90 + Math.pow(rnd(), 1.4) * 900;
    m.position.set(Math.cos(a) * d, -40 - rnd() * 500 + (d < 200 ? 20 : 0), Math.sin(a) * d - 80); const s = .8 + rnd() * .3; m.scale.set(s, s, s);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(2, 1.1, 1.4), M.wicker); bk.position.y = -5.5; m.add(bk);
    scene.add(m); P.fleet.push({ m, mat, ph: rnd() * 20, rate: .15 + rnd() * .2 });
  }
  /* the stone, for the "drop like a stone" beat */
  { const g = new THREE.IcosahedronGeometry(.35, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = new THREE.Vector3().fromBufferAttribute(p, k), s = 1 + .22 * Math.sin(v.x * 9) * Math.cos(v.y * 7) + .12 * Math.sin(v.z * 13); p.setXYZ(k, v.x * s, v.y * s * .85, v.z * s); } g.computeVertexNormals();
    P.stone = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x6a6660, roughness: .95, flatShading: true })); scene.add(P.stone); P.stone.visible = false; }
  /* speed streaks for the fall */
  { const n = 400, pos = new Float32Array(n * 6); for (let k = 0; k < n; k++) { const x = (rnd() - .5) * 60, y = (rnd() - .5) * 120, z = (rnd() - .5) * 60; pos.set([x, y, z, x, y + 3 + rnd() * 6, z], k * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); M.streak = new THREE.LineBasicMaterial({ color: 0x9ab8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); P.streaks = new THREE.LineSegments(g, M.streak); P.streaks.frustumCulled = false; scene.add(P.streaks); }

  /* ---------- post ---------- */
  const rt = (w2, h2, depth) => { const r = new THREE.WebGLRenderTarget(w2, h2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); if (depth) { r.depthTexture = new THREE.DepthTexture(w2, h2); r.depthTexture.type = THREE.UnsignedIntType; } return r; };
  rtScene = rt(w, h, true); rtA = rt(w, h); rtB1 = rt(w >> 2, h >> 2); rtB2 = rt(w >> 2, h >> 2); rtOut = null;
  quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quadScene = new THREE.Scene(); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadScene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const HASH = 'float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }';
  /* depth of field with heat shimmer: a 32-tap golden-angle gather, bright taps weighted up (bokeh) */
  M.dof = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { tC: { value: null }, tD: { value: null }, uN: { value: .05 }, uF: { value: 9000 }, uFocus: { value: 10 }, uAp: { value: 0 }, uRes: { value: new THREE.Vector2(w, h) }, uSh: { value: new THREE.Vector4(.5, .5, 0, 0) }, uT: { value: 0 } },
    fragmentShader: `uniform sampler2D tC,tD; uniform float uN,uF,uFocus,uAp,uT; uniform vec2 uRes; uniform vec4 uSh; varying vec2 vUv; ${HASH}
    float lin(float d){ return uN*uF/(uF-d*(uF-uN)); }
    float coc(float z){ return clamp(uAp*abs(z-uFocus)/max(z,.01)/max(uFocus,.01)*uFocus*.25, 0., 22.); }
    void main(){ vec2 uv=vUv; vec2 d=(uv-uSh.xy)*vec2(uRes.x/uRes.y,1.); float sh=uSh.z*exp(-dot(d,d)/(uSh.w*uSh.w+1e-5));
      uv+=sh*vec2(sin(uv.y*90.+uT*11.)+.5*sin(uv.y*170.-uT*17.), cos(uv.x*70.+uT*9.))*.004;
      float z=lin(texture2D(tD,uv).r); float c=coc(z); vec3 acc=texture2D(tC,uv).rgb; float wsum=1.;
      if(c>.6){ acc=vec3(0.); wsum=0.; for(int i=0;i<32;i++){ float r=sqrt((float(i)+.5)/32.)*c; float a=float(i)*2.39996; vec2 o=vec2(cos(a),sin(a))*r/uRes; vec3 s=texture2D(tC,uv+o).rgb; float sz=coc(lin(texture2D(tD,uv+o).r)); float w=smoothstep(r-1.,r+1.,sz+1.)*(1.+4.*smoothstep(.7,2.,dot(s,vec3(.3,.5,.2)))); acc+=s*w; wsum+=w; } }
      gl_FragColor=vec4(acc/max(wsum,1e-3),1.); }` });
  M.bright = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { tC: { value: null }, uTh: { value: .85 } }, fragmentShader: 'uniform sampler2D tC; uniform float uTh; varying vec2 vUv; void main(){ vec3 c=texture2D(tC,vUv).rgb; float l=dot(c,vec3(.3,.5,.2)); gl_FragColor=vec4(c*smoothstep(uTh,uTh+.6,l),1.); }' });
  M.blur = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { tC: { value: null }, uDir: { value: new THREE.Vector2(1, 0) } }, fragmentShader: 'uniform sampler2D tC; uniform vec2 uDir; varying vec2 vUv; void main(){ vec3 s=vec3(0.); float w[7]; w[0]=.2;w[1]=.17;w[2]=.12;w[3]=.08;w[4]=.045;w[5]=.022;w[6]=.01; s+=texture2D(tC,vUv).rgb*w[0]; for(int i=1;i<7;i++){ s+=texture2D(tC,vUv+uDir*float(i)*1.6).rgb*w[i]; s+=texture2D(tC,vUv-uDir*float(i)*1.6).rgb*w[i]; } gl_FragColor=vec4(s*1.05,1.); }' });
  M.fin = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { tC: { value: null }, tB: { value: null }, uBloom: { value: .8 }, uCA: { value: .002 }, uExp: { value: 1 }, uVig: { value: .55 }, uT: { value: 0 }, uFlash: { value: new THREE.Vector4(1, .7, .4, 0) }, uAlert: { value: 0 }, uFade: { value: 0 }, uGrain: { value: .05 }, uSat: { value: 1 }, uRes: { value: new THREE.Vector2(w, h) }, uSmear: { value: new THREE.Vector2(0, 0) } },
    fragmentShader: `uniform sampler2D tC,tB; uniform float uBloom,uCA,uExp,uVig,uT,uAlert,uFade,uGrain,uSat; uniform vec4 uFlash; uniform vec2 uRes,uSmear; varying vec2 vUv; ${HASH}
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    vec3 samp(vec2 uv){ vec2 dc=uv-.5; vec3 c; c.r=texture2D(tC,uv-dc*uCA).r; c.g=texture2D(tC,uv).g; c.b=texture2D(tC,uv+dc*uCA).b; return c+texture2D(tB,uv).rgb*uBloom; }
    void main(){ vec2 uv=vUv; vec3 c=vec3(0.);
      if(length(uSmear)>0.){ for(int i=0;i<9;i++){ c+=samp(uv+uSmear*(float(i)/8.-.5)); } c/=9.; } else c=samp(uv);
      c*=uExp; c=aces(c);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat);
      /* teal shadows, warm highlights */
      c+=mix(vec3(-.012,.018,.04),vec3(.045,.012,-.03),smoothstep(.15,.75,l))*.9;
      c=mix(c,c*vec3(1.25,.45,.42)+vec3(.06,0.,0.),uAlert);
      vec2 dc=uv-.5; dc.x*=uRes.x/uRes.y; c*=1.-uVig*smoothstep(.25,.95,length(dc)*1.25);
      c=mix(c,uFlash.rgb,uFlash.a);
      c+=(hh(uv*uRes+fract(uT*13.7)*100.)-.5)*uGrain;
      c*=1.-uFade;
      gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.); }` });
};

function pass(mat, target) { quad.material = mat; R.setRenderTarget(target); R.render(quadScene, quadCam); }
const proj = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2, (1 - p.y) / 2, p.z < 1]; };
const wpos = (o, local = [0, 0, 0]) => { o.updateWorldMatrix(true, false); return V3(local).applyMatrix4(o.matrixWorld); };

/* ---------- one picture ---------- */
G3.frame = (s) => {
  const t = s.t;
  /* camera */
  cam.fov = s.fov || 40; cam.near = s.near || .05; cam.updateProjectionMatrix();
  cam.position.set(...s.cam); const up = new THREE.Vector3(Math.sin(s.roll || 0), Math.cos(s.roll || 0), 0); cam.up.copy(up); cam.lookAt(V3(s.tgt));
  /* sky, stars, ground */
  M.sky.uniforms.uDawn.value = s.dawn || 0; M.sky.uniforms.uAlert.value = s.alert || 0;
  M.stars.opacity = 1 - (s.dawn || 0) * .7; M.town.opacity = 1 - (s.dawn || 0) * .5;
  P.ground.position.y = s.groundY ?? -1000;
  P.dawnLight.intensity = (s.dawn || 0) * 1.6;
  scene.fog.color.setRGB(.06 + .2 * (s.dawn || 0), .1 + .12 * (s.dawn || 0), .17 + .1 * (s.dawn || 0));
  /* flames, the burner's light, the envelope's glow */
  const b = s.burners || [1, 1], ft = s.ft ?? t;
  P.flames.forEach((f, i) => setFlame(f, ft + i * 3.1, b[i], s.bend || 0));
  P.pilots.forEach((f, i) => { setFlame(f, ft * 1.3 + i, (s.pilot ?? 1) * (s.pilotOn ? s.pilotOn[i] : 1)); });
  const fire = Math.max(b[0], b[1]);
  P.fire.intensity = fire * 40 * (1 + .12 * Math.sin(ft * 37) + .08 * Math.sin(ft * 23)) + (s.pilot ?? 1) * .6;
  P.inner.intensity = (s.glow ?? fire) * 120;
  M.env.emissiveIntensity = (s.glow ?? fire) * 1.35;
  P.coilMats.forEach((m, i) => { m.emissive = new THREE.Color(s.fail && s.fail[i] ? 0x000000 : 0xff3a10); m.emissiveIntensity = b[i] * .12; m.color.setHex(s.fail && s.fail[i] ? 0x50545a : 0xb8c0cc); });
  /* sparks at the pilot light of burner 2 */
  { const sp = s.spark || 0, p = P.sparks.geometry.attributes.position; M.spark.opacity = sp; P.sparks.visible = sp > 0;
    if (sp > 0) { const r2 = (k => () => { k = (k * 16807) % 2147483647; return k / 2147483647; })(Math.floor(t * 30) + 7); for (let k = 0; k < p.count; k++) { const d = r2() * .18 * (s.sparkAge || .1) * 8; p.setXYZ(k, .42 + (r2() - .5) * d, .27 + (r2() - .3) * d, .08 + (r2() - .5) * d); } p.needsUpdate = true; }
    P.button.position.x = .05 - (s.press || 0) * .02; }
  /* the fleet blinking */
  for (const F of P.fleet) { const on = Math.sin(t * F.rate * 6 + F.ph) > .55 ? 1 : 0; F.mat.emissiveIntensity = on * 1.1 * (s.fleet ?? 1) + .02; }
  /* x-ray */
  const xr = s.xray || 0;
  M.xr.uniforms.uA.value = xr; M.xrT.uniforms.uA.value = xr * (s.tanks ?? 0); M.xrB.uniforms.uA.value = xr * .6;
  const ea = Math.min(1 - xr * .85, s.envA ?? 1); M.env.opacity = ea; M.env.transparent = ea < 1; M.env.depthWrite = ea > .5;
  P.sides.forEach(m => { m.material.transparent = xr > 0; m.material.opacity = 1 - xr * .8; m.material.depthWrite = xr < .5; });
  P.lines.forEach(L => { L.m.uniforms.uA.value = xr; L.m.uniforms.uP.value = s.lines ? s.lines[L.k] : 0; L.m.uniforms.uT.value = t; });
  P.tanks.forEach((tk, i) => { tk.material.emissive = new THREE.Color(0x3ab8ff); tk.material.emissiveIntensity = (s.tankHi ? s.tankHi[i] : 0) * 1.6; });
  /* the thermal dots */
  M.hot.opacity = s.hot || 0; M.cool.opacity = (s.cool ?? s.hot ?? 0) * .9;
  M.hot.color.setRGB(1, .54 - (s.cooling || 0) * .2, .16 + (s.cooling || 0) * .25);
  P.hot.rotation.y = t * .15; P.cool.rotation.y = -t * .05;
  /* the stone and the streaks */
  P.stone.visible = !!s.stone; if (s.stone) { P.stone.position.set(...s.stone); P.stone.rotation.set(t * 3, t * 2.2, t * 1.3); }
  M.streak.opacity = s.streaks || 0; if (s.streaks) P.streaks.position.set(cam.position.x, cam.position.y + ((t * 90) % 60) - 30 + 0, cam.position.z);
  P.hero.position.y = s.heroY || 0; P.hemi.intensity = .3 * (s.fill ?? 1);
  P.people.forEach(pp => { pp.visible = (s.xray || 0) < .5; });
  P.flames.forEach(f => f.userData.shells.forEach((sh, j) => { sh.material.uniforms.uI.value = [.55, .6, .7][j] * (s.flameI ?? 1); }));
  /* render: scene -> DOF (+shimmer) -> bloom -> final */
  R.setRenderTarget(rtScene); R.setClearColor(0x000000, 1); R.render(scene, cam);
  const fp = P.flames[1].visible || P.flames[0].visible ? proj(wpos(P.frame, [0, 1.9, 0])) : [.5, .5];
  Object.assign(M.dof.uniforms.tC, { value: rtScene.texture }); M.dof.uniforms.tD.value = rtScene.depthTexture; M.dof.uniforms.uN.value = cam.near; M.dof.uniforms.uF.value = cam.far;
  M.dof.uniforms.uFocus.value = s.focus || 10; M.dof.uniforms.uAp.value = s.ap ?? 6; M.dof.uniforms.uT.value = t;
  M.dof.uniforms.uSh.value.set(fp[0], 1 - fp[1], (s.shimmer ?? 1) * fire, s.shR || .12);
  pass(M.dof, rtA);
  M.bright.uniforms.tC.value = rtA.texture; M.bright.uniforms.uTh.value = s.th ?? .8; pass(M.bright, rtB1);
  for (let k = 0; k < 2; k++) { M.blur.uniforms.tC.value = rtB1.texture; M.blur.uniforms.uDir.value.set(1 / (RW >> 2), 0); pass(M.blur, rtB2); M.blur.uniforms.tC.value = rtB2.texture; M.blur.uniforms.uDir.value.set(0, 1 / (RH >> 2)); pass(M.blur, rtB1); }
  const U = M.fin.uniforms; U.tC.value = rtA.texture; U.tB.value = rtB1.texture; U.uBloom.value = s.bloom ?? .9; U.uCA.value = s.ca ?? .006; U.uExp.value = s.exp ?? 1; U.uVig.value = s.vig ?? .6; U.uT.value = t;
  U.uFlash.value.set(...(s.flashCol || [1, .72, .4]), s.flash || 0); U.uAlert.value = s.alertGrade || 0; U.uFade.value = s.fade || 0; U.uGrain.value = s.grain ?? .045; U.uSat.value = s.sat ?? 1; U.uSmear.value.set(...(s.smear || [0, 0]));
  pass(M.fin, null);
  /* the anchors for the HUD */
  G3.anchors = {
    burner1: proj(wpos(P.burners[0], [0, .1, 0])), burner2: proj(wpos(P.burners[1], [0, .1, 0])), flame: fp,
    tanks: proj(wpos(P.basket, [0, FLOOR_Y + .5, .55])), tankA: proj(wpos(P.tanks[0])), tankB: proj(wpos(P.tanks[1])),
    lighter: proj(wpos(P.lighter)), pilotLight: proj(wpos(P.pilots[1])), pilot: proj(wpos(P.pilot, [0, .72, 0])), basket: proj(wpos(P.basket, [0, RIM_Y, BZ])),
    env: proj(wpos(P.hero, [0, 11, 0])), lineA: proj(wpos(P.hero, [-.75, RIM_Y + .4, .6])), lineB: proj(wpos(P.hero, [.75, RIM_Y + .4, .6])), mouth: proj(wpos(P.hero, [0, 0, 0])),
  };
  return G3.canvas;
};
G3.ready = true;
window.dispatchEvent(new Event('g3ready'));
