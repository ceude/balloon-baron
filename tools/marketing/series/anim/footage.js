/* footage.js: real gameplay inside the animated episodes. Clips are the reels' captures (tools/marketing/reels/
   capture.js: <raw>/clips/<id>/0000.jpg…, 1329x2880 portrait). Frames load on demand: clipImg() returns the image if
   it is loaded and otherwise records it; film.html's frame() loads what was missing and draws the frame again.
   panel() shows a clip in a framed "sky window" (the mentor opens it with a sweep of his wing): a cream and gold frame,
   a soft shadow, the picture cropped and panned, light glancing across the glass. */
let CLIPDIR = '', CLIPN = {};
const CLIPS = {}, CLIP_WANT = new Set();
function clipImg(id, i) {
  const n = CLIPN[id] || 1, k = `${id}/${String(clamp(Math.round(i), 0, n - 1)).padStart(4, '0')}`;
  const im = CLIPS[k]; if (im && im.complete && im.naturalWidth) return im;
  CLIP_WANT.add(k); return null;
}
async function loadWanted() {
  const ks = [...CLIP_WANT]; CLIP_WANT.clear();
  await Promise.all(ks.map(k => new Promise(res => { const im = new Image(); im.onload = res; im.onerror = res; im.src = `${CLIPDIR}/${k}.jpg`; CLIPS[k] = im; })));
  const keys = Object.keys(CLIPS); if (keys.length > 160) keys.slice(0, keys.length - 120).forEach(k => delete CLIPS[k]);
}
/* panel(id, frame, box [x, y, w, h] screen, crop [cx, cy, cw] in clip px (height follows the box), o):
   o.k 0..1 opens it (a pop with overshoot from o.from), o.rot tilt, o.alpha. Returns a mapper clip px → screen. */
function panel(id, fi, box, crop, o = {}) {
  screenSpace();
  const k = o.k ?? 1; if (k <= .001) return null;
  const [x, y, w, h] = box, [cx, cy, cw] = crop, ch = cw * h / w, s = backOut(k, 1.4), from = o.from || [x + w / 2, y + h];
  const mx = lerp(from[0], x + w / 2, ease(k)), my = lerp(from[1], y + h / 2, ease(k));
  g.save(); g.globalAlpha = o.alpha ?? 1; g.translate(mx, my); g.rotate((o.rot || 0) + (1 - k) * .25); g.scale(s, s); g.translate(-w / 2, -h / 2);
  g.shadowColor = 'rgba(30,10,30,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = '#f6ead6'; rrect(-14, -14, w + 28, h + 28, 34); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = '#e8b04a'; g.lineWidth = 5; rrect(-8, -8, w + 16, h + 16, 28); g.stroke();
  g.save(); rrect(0, 0, w, h, 22); g.clip();
  const im = clipImg(id, fi);
  if (im) g.drawImage(im, cx, cy, cw, ch, 0, 0, w, h); else { g.fillStyle = '#2a2240'; g.fillRect(0, 0, w, h); }
  const sweep = ((o.t || 0) * .35) % 2.2 - .6; g.fillStyle = lin(w * sweep - 200, 0, w * sweep + 200, h, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,250,235,.12)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, w, h);
  g.restore();
  /* little gold feather corners: it is his window */
  for (const [px, py, a] of [[-6, -6, -2.4], [w + 6, -6, -.7], [-6, h + 6, 2.4], [w + 6, h + 6, .7]]) { g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#e8b04a'; g.beginPath(); g.ellipse(0, 10, 7, 18, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
  return (px, py) => { const lx = (px - cx) / cw * w, ly = (py - cy) / cw * w; return [mx + (lx - w / 2) * s, my + (ly - h / 2) * s]; };
}
/* a finger tap on the footage: a ripple at a screen point, age in s */
function tapAt(p, age) {
  if (!p || age < -.25 || age > .6) return;
  screenSpace(); g.save();
  const press = age < 0 ? 1 - Math.abs(age) / .25 : 0, r = 30 + 90 * clamp(age / .6);
  if (age >= 0) { g.strokeStyle = `rgba(255,255,255,${.9 * (1 - age / .6)})`; g.lineWidth = 8; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.stroke(); }
  g.fillStyle = `rgba(255,255,255,${.35 + .4 * (age < 0 ? press : 1 - clamp(age / .3))})`; g.beginPath(); g.arc(p[0], p[1], 34, 0, TAU); g.fill();
  g.restore();
}
