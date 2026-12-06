// Renders an episode of "From One Basket" frame by frame (series.html) and encodes it silent with ffmpeg:
// 1080x1920, 30 fps, H.264 yuv420p, faststart. The voices and effects are mixed and muxed by mix.py afterwards.
//   NODE_PATH=$(npm root -g) node tools/marketing/series/render.js <raw> <voice dir> <out dir> <episode>
// <raw>/clips: the reels' gameplay clips (tools/marketing/reels/capture.js); <voice dir>/voice.json: tts.py.
// STILLS=0,45,300 writes those frames as JPEGs (<out>/still-<f>.jpg) instead; COVER=f writes ep<n>-cover.png.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const [raw, voiceDir, out] = process.argv.slice(2, 5).map(p => path.resolve(p)), ep = process.argv[5] || '1';
fs.mkdirSync(out, { recursive: true });
const clipsDir = path.join(raw, 'clips');
const counts = Object.fromEntries(fs.readdirSync(clipsDir).map(d => [d, fs.readdirSync(path.join(clipsDir, d)).filter(f => f.endsWith('.jpg')).length]));
const proto = fs.readFileSync(path.join(ROOT, 'prototype/balloon-baron.html'), 'utf8');
const world = proto.match(/const WORLD_SVG = `<svg[^>]*><path d="([^"]+)"/)[1];
const voice = JSON.parse(fs.readFileSync(path.join(voiceDir, 'voice.json'), 'utf8'));
const stills = process.env.STILLS ? process.env.STILLS.split(',').map(Number) : null;

(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'series.html'));
  const frames = await p.evaluate(([n, d, c, w, v]) => init(+n, d, c, w, v), [ep, 'file://' + clipsDir, counts, world, voice]);
  const grab = async (f, q) => Buffer.from((await p.evaluate(([f, q]) => frame(f, q), [f, q])).split(',')[1], 'base64');
  if (process.env.COVER) { fs.writeFileSync(path.join(out, `ep${ep}-cover.png`), await grab(+process.env.COVER, 'png')); console.log('cover', errs); }
  else if (stills) { for (const f of stills) fs.writeFileSync(path.join(out, `still-${String(f).padStart(4, '0')}.jpg`), await grab(f, .9)); console.log('stills', errs); }
  else {
    const file = path.join(out, `ep${ep}.mp4`);
    const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < frames; f++) {
      const buf = await grab(f, .94);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(`ep${ep} frame ${f}/${frames} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('wrote', file, frames, 'frames', errs.length ? errs : 'no errors');
  }
  await br.close();
})();
