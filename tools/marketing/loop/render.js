// Renders the loop reel (loop.html / loop.js) frame by frame in headless Chromium (WebGL via SwiftShader) and encodes
// 1080x1920, 30 fps, H.264 yuv420p, faststart, silent. The 3D is rendered once per frame and the picture written
// once per hook line (a: loop.mp4, b: loop-b.mp4); frame 600 is frame 0, so the file loops seamlessly.
//   npm install --prefix <dir> three@0.160.0                         (once; THREE_DIR=<dir>/node_modules/three)
//   NODE_PATH=$(npm root -g) THREE_DIR=... node tools/marketing/loop/render.js <out dir>
// Writes <out>/silent/loop.mp4 and loop-b.mp4 (frames kept in <out>/frames/<hook>). STILLS=0,45,300 writes
// stills instead; COVER=f writes cover.png; RANGE=a-b re-renders only those frames before encoding.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const outDir = path.resolve(process.argv[2]);
const THREE_DIR = process.env.THREE_DIR || path.dirname(require.resolve('three/package.json'));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const NAMES = { a: 'loop', b: 'loop-b' };

function serve() {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    const file = u.startsWith('/three/') ? path.join(THREE_DIR, u.slice(7)) : path.join(ROOT, u);
    fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(data); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const srv = await serve(), port = srv.address().port;
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/tools/marketing/loop/loop.html`);
  await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  const frames = await p.evaluate(() => init('a'));
  const all = async (f, q) => { const r = await p.evaluate(([f, q]) => frameAll(f, q), [f, q]); return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Buffer.from(v.split(',')[1], 'base64')])); };
  if (process.env.STILLS || process.env.COVER) {
    if (process.env.COVER) { const r = await all(+process.env.COVER, 'png'); for (const [h, b] of Object.entries(r)) fs.writeFileSync(path.join(outDir, h === 'a' ? 'cover.png' : `cover-${h}.png`), b); }
    else for (const f of process.env.STILLS.split(',').map(Number)) fs.writeFileSync(path.join(outDir, `still-${String(f).padStart(3, '0')}.jpg`), (await all(f, .9)).a);
    console.log(errs.length ? errs : 'ok'); await br.close(); srv.close(); return;
  }
  const [a, b] = process.env.RANGE ? process.env.RANGE.split('-').map(Number) : [0, frames - 1];
  for (const h of Object.keys(NAMES)) fs.mkdirSync(path.join(outDir, 'frames', h), { recursive: true });
  const t0 = Date.now();
  for (let f = a; f <= b; f++) {
    const r = await all(f, .95);
    for (const [h, buf] of Object.entries(r)) fs.writeFileSync(path.join(outDir, 'frames', h, `${String(f).padStart(4, '0')}.jpg`), buf);
    if (f % 30 === 0) console.log('frame', f, '/', frames, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  console.log(errs.length ? errs : 'ok');
  fs.mkdirSync(path.join(outDir, 'silent'), { recursive: true });
  for (const [h, name] of Object.entries(NAMES)) {
    const file = path.join(outDir, 'silent', `${name}.mp4`);
    const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(outDir, 'frames', h, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
      '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', file], { stdio: 'inherit' });
    console.log('wrote', file, r.status);
  }
  await br.close(); srv.close();
})();
