// Renders the animated "From One Basket" (film.html) in headless Chromium: frames in parallel, then H.264.
//   NODE_PATH=$(npm root -g) node tools/marketing/series/anim/render.js <voice dir> <out dir> [options]
//   --ep=1                    episode (anim/ep<n>.js + ep<n>-shots.js)
//   --sheet=0.5,3,7 [--cols=3 --w=360]   contact sheet of those times → <out>/sheet.jpg (or --name=x)
//   --strip=a:b [--step=2]    every (step-th) frame between a and b s → <out>/strip.jpg
//   --stills=1.2,3            full-size JPEGs; --cover=t → <out>/ep<n>-cover.png; --model → the model sheet
//   (no option)               all frames → <out>/frames, then <out>/ep<n>-silent.mp4 (1080x1920, 30 fps, yuv420p, faststart)
//   --workers=4 --range=a:b   parallel pages; only part of the film (frames already rendered are kept)
//   --clips=<raw>/clips       the gameplay captures an episode composites (footage.js)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const args = Object.fromEntries(process.argv.slice(4).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const [voiceDir, out] = process.argv.slice(2, 4).map(p => path.resolve(p));
const ep = args.ep || '1', FPS = 30;
fs.mkdirSync(out, { recursive: true });
const voice = JSON.parse(fs.readFileSync(path.join(voiceDir, 'voice.json'), 'utf8'));
/* --clips=<raw>/clips: gameplay captures (tools/marketing/reels/capture.js) for the episodes that cut them in */
const clipsDir = args.clips ? path.resolve(args.clips) : '', counts = clipsDir ? Object.fromEntries(fs.readdirSync(clipsDir).map(d => [d, fs.readdirSync(path.join(clipsDir, d)).filter(f => f.endsWith('.jpg')).length])) : {};
async function page(br, mode) {
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('[page error]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await p.goto('file://' + path.join(__dirname, 'film.html'));
  const n = await p.evaluate(([e, v, m, c, k]) => init(e, v, m, c, k), [ep, voice, mode, clipsDir ? 'file://' + clipsDir : '', counts]);
  return { p, n };
}
const grab = async (p, t, q = .93) => Buffer.from((await p.evaluate(([t, q]) => frame(t, q), [t, q])).split(',')[1], 'base64');
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  if (args.sheet || args.strip || args.model) {
    const { p, n } = await page(br, args.model ? 'sheet' : 'film');
    let ts;
    if (args.model) ts = [0];
    else if (args.strip) { const [a, b] = args.strip.split(':').map(Number), st = +(args.step || 2); ts = []; for (let f = Math.round(a * FPS); f <= Math.round(b * FPS); f += st) ts.push(f / FPS); }
    else ts = args.sheet.split(',').map(Number);
    const cols = +(args.cols || Math.min(ts.length, args.strip ? 6 : 4)), w = +(args.w || (args.model ? 1080 : 300)), h = Math.round(w * 1920 / 1080);
    const tmp = path.join(out, '_cells'); fs.mkdirSync(tmp, { recursive: true });
    const t0 = Date.now();
    for (let i = 0; i < ts.length; i++) fs.writeFileSync(path.join(tmp, `c${String(i).padStart(3, '0')}.jpg`), await grab(p, ts[i], .9));
    const ms = ((Date.now() - t0) / ts.length).toFixed(0);
    const name = args.name || (args.model ? 'model' : args.strip ? 'strip' : 'sheet');
    const lab = ts.map((t, i) => `drawtext=text='${t.toFixed(2)}':x=8:y=8:fontsize=${Math.max(16, w / 14)}:fontcolor=white:box=1:boxcolor=black@0.6`);
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', path.join(tmp, 'c%03d.jpg'), '-vf', `scale=${w}:${h},drawtext=text='%{n}':x=8:y=8:fontsize=${Math.max(16, w / 14)}:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${Math.ceil(ts.length / cols)}`, '-frames:v', '1', path.join(out, name + '.jpg')], { stdio: 'inherit' });
    fs.rmSync(tmp, { recursive: true });
    console.log(`${path.join(out, name + '.jpg')}  ${ts.length} frames  ${ms} ms/frame  times: ${ts.map(t => t.toFixed(2)).join(' ')}`);
  } else if (args.stills || args.cover) {
    const { p } = await page(br, 'film');
    if (args.cover) fs.writeFileSync(path.join(out, `ep${ep}-cover.png`), await grab(p, +args.cover, 'png'));
    else for (const s of args.stills.split(',').map(Number)) fs.writeFileSync(path.join(out, `still-${s.toFixed(2)}.jpg`), await grab(p, s, .92));
  } else {
    const fdir = path.join(out, 'frames'); fs.mkdirSync(fdir, { recursive: true });
    const probe = await page(br, 'film'); const N = probe.n; await probe.p.close();
    const [a, b] = args.range ? args.range.split(':').map(Number) : [0, N / FPS];
    const todo = []; for (let f = Math.round(a * FPS); f < Math.min(N, Math.round(b * FPS)); f++) { const fn = path.join(fdir, `f${String(f).padStart(5, '0')}.jpg`); if (!fs.existsSync(fn) || args.force) todo.push(f); }
    const workers = +(args.workers || 4); let next = 0, done = 0; const t0 = Date.now();
    console.log(`${todo.length} frames, ${workers} workers`);
    await Promise.all(Array.from({ length: workers }, async () => {
      const { p } = await page(br, 'film');
      while (next < todo.length) { const f = todo[next++], fn = path.join(fdir, `f${String(f).padStart(5, '0')}.jpg`); fs.writeFileSync(fn + '.tmp', await grab(p, f / FPS, .95)); fs.renameSync(fn + '.tmp', fn); if (++done % 60 === 0) console.log(`${done}/${todo.length}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`); }
    }));
    const file = path.join(out, `ep${ep}-silent.mp4`);
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(fdir, 'f%05d.jpg'), '-frames:v', String(N), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', file], { stdio: 'inherit' });
    console.log('wrote', file);
  }
  await br.close();
})();
