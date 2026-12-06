// Renders the satisfying reel (satisfying.html / satisfying.js) frame by frame in headless Chromium (WebGL via
// SwiftShader) and encodes 1080x1920, 30 fps, H.264 yuv420p, faststart, silent. The three hooks (a, b, c) differ only
// in frames 0-59 and the last 30 (the hook line fades back in so the loop matches); the rest is rendered once.
//   npm install --prefix <dir> three@0.160.0                         (once; THREE_DIR=<dir>/node_modules/three)
//   NODE_PATH=$(npm root -g) THREE_DIR=... node tools/marketing/satisfying/render.js <raw> <out dir> [a b c]
// <raw> is the capture folder of tools/marketing/reels/capture.js (its clips/ subfolder is used).
// Writes <out>/silent/reel-<hook>.mp4 (frames kept in <out>/frames; BODY_RANGE=a-b redoes part of the body). STILLS=0,45,300 writes stills-<hook>-<f>.jpg instead; COVER=a:40,b:12 PNG covers.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const raw = path.resolve(process.argv[2]), outDir = path.resolve(process.argv[3]);
const hooks = process.argv.slice(4).length ? process.argv.slice(4) : ['a', 'b', 'c'];
const THREE_DIR = process.env.THREE_DIR || path.dirname(require.resolve('three/package.json'));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const clipsDir = path.join(raw, 'clips');
const counts = Object.fromEntries(fs.readdirSync(clipsDir).map(d => [d, fs.readdirSync(path.join(clipsDir, d)).filter(f => f.endsWith('.jpg')).length]));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.otf': 'font/otf', '.json': 'application/json' };

function serve() {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    let file;
    if (u.startsWith('/three/')) file = path.join(THREE_DIR, u.slice(7));
    else if (u.startsWith('/clips/')) file = path.join(clipsDir, u.slice(7));
    else file = path.join(ROOT, u);
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(data);
    });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const srv = await serve(), port = srv.address().port;
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async hook => {
    const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${port}/tools/marketing/satisfying/satisfying.html`);
    await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
    const frames = await p.evaluate(([h, c]) => init(h, c), [hook, counts]);
    return { p, errs, frames };
  };
  const grab = async (p, f, q) => Buffer.from((await p.evaluate(([f, q]) => frame(f, q), [f, q])).split(',')[1], 'base64');
  if (process.env.STILLS || process.env.COVER) {
    const want = process.env.COVER ? Object.fromEntries(process.env.COVER.split(',').map(s => s.split(':'))) : null;
    for (const h of hooks) {
      const { p, errs } = await open(h);
      if (want) { if (want[h] != null) fs.writeFileSync(path.join(outDir, `cover-${h}.png`), await grab(p, +want[h], 'png')); }
      else for (const f of process.env.STILLS.split(',').map(Number)) fs.writeFileSync(path.join(outDir, `still-${h}-${String(f).padStart(3, '0')}.jpg`), await grab(p, f, .9));
      console.log(h, errs.length ? errs : 'ok'); await p.close();
    }
    await br.close(); srv.close(); return;
  }
  const tmp = path.join(outDir, 'frames'); fs.mkdirSync(tmp, { recursive: true });
  const HOOK_END = 60, TAIL = 30; /* hook-dependent: [0, HOOK_END) and the last TAIL frames */
  /* the body once */
  const body = path.join(tmp, 'body'); fs.mkdirSync(body, { recursive: true });
  let total;
  if (!process.env.SKIP_BODY) {
    const { p, errs, frames } = await open(hooks[0]); total = frames; const t0 = Date.now();
    const [b0, b1] = process.env.BODY_RANGE ? process.env.BODY_RANGE.split('-').map(Number) : [HOOK_END, frames - TAIL - 1]; /* BODY_RANGE=a-b re-renders only those body frames */
    for (let f = b0; f <= b1; f++) {
      fs.writeFileSync(path.join(body, `${String(f).padStart(4, '0')}.jpg`), await grab(p, f, .95));
      if (f % 30 === 0) console.log('body', f, '/', frames, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    console.log('body', errs.length ? errs : 'ok'); await p.close();
  }
  const silent = path.join(outDir, 'silent'); fs.mkdirSync(silent, { recursive: true });
  for (const h of hooks) {
    const dir = path.join(tmp, h); fs.mkdirSync(dir, { recursive: true });
    if (!process.env.REUSE_HOOKS) { /* REUSE_HOOKS=1 keeps the hook frames already rendered */
      const { p, errs, frames } = await open(h); total = frames;
      const own = [...Array(HOOK_END).keys(), ...Array.from({ length: TAIL }, (_, i) => frames - TAIL + i)];
      for (const f of own) fs.writeFileSync(path.join(dir, `${String(f).padStart(4, '0')}.jpg`), await grab(p, f, .95));
      console.log('hook', h, errs.length ? errs : 'ok'); await p.close();
    }
    for (let f = HOOK_END; f < total; f++) { const l = path.join(dir, `${String(f).padStart(4, '0')}.jpg`); if (!fs.existsSync(l)) fs.symlinkSync(path.join(body, `${String(f).padStart(4, '0')}.jpg`), l); }
    const file = path.join(silent, `reel-${h}.mp4`);
    const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
      '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', file], { stdio: 'inherit' });
    console.log('wrote', file, r.status);
  }
  await br.close(); srv.close();
})();
