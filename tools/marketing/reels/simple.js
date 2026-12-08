/* The simple reel (REELS[6], 7 and 8: the same edit, three hooks): a plain caption-app cut of gameplay we already
   capture, on the 120 BPM grid. Hook, then the town growing 1 → 10 → 40 → 164 balloons, the holding office, the
   world (the in-game travel between continents and the four regions), the night show, the end card.
   Loaded by simple.html after noads.js (shot, cap, blink, endNative).
     PAGE=simple.html node render.js <raw> <out> 6 7 8;  REELS_JS=noads.js,simple.js node sfx.js <silent> <out> 6 7 8 */
const SIMPLE_HOOKS = { 6: 'Can you\ndo this?', 7: 'Bet you can\'t\ndo this.', 8: 'Could you\nbuild this?' };
/* a speed ramp: fast (x a) for the first part of a cut, easing to x b */
const ramp = (f, f0, a, b, len) => { const k = clamp((f - f0) / len, 0, 1), d = f - f0; return (a * Math.min(d, len) * (1 - k / 2) + b * Math.max(0, d - len) + (b - a) * Math.min(d, len) * k / 2) / FPS; };
function simpleReel(hook) {
  return {
    frames: B(26),
    grain: .025,
    async draw(f) {
      const [sx, sy] = shakeAt(f, [0, B(2), B(5), B(7), B(10), B(15)], 10);
      ctx.save(); ctx.translate(sx, sy);
      if (f < B(2)) {
        /* the hook over the fullest town */
        await shot('empire', f, 0, { speed: .6, zoom: [[0, 1.42, .5, .45], [B(1), 1.3, .5, .45]], filter: 'brightness(.8)' });
        cap(f, 0, null, hook, 520, { style: 'meme', size: hook.includes('can\'t') ? 112 : 128, maxW: 820, pop: false }); /* two lines each */
      } else if (f < B(7)) {
        /* the town grows, a cut on every beat, each clip ramped from fast to normal */
        const cuts = [[B(2), 'early', '1 balloon'], [B(3), 'town10d', '10 balloons'], [B(4), 'town40', '40 balloons'], [B(5), 'empire', '164 balloons']];
        const [f0, id, n] = cuts.filter(c => f >= c[0]).pop();
        /* punch in on the hangar field, where the balloons stand, then pull back to the town */
        await shot(id, f, f0, { t: ramp(f, f0, 3, 1, 8), zoom: [[f0, 1.9, .36, .5], [f0 + 7, 1.35, .45, .5], ...(id === 'empire' ? [[B(6), 1.2, .5, .5]] : [])] });
        blink(f, f0, .6);
        cap(f, B(2), null, 'Build your company', 470, { style: 'pill', size: 58, pop: f < B(2) + 4 });
        cap(f, f0, null, n, 1330, { style: 'dark', size: 52 });
      } else if (f < B(10)) {
        await shot('hqbaron', f, B(7), { t: ramp(f, B(7), 2, .7, 10), zoom: [[B(7), 1.25, .5, .3], [B(8), 1.1, .5, .35], [B(9), 1.35, .5, .55]] });
        blink(f, B(7), .6);
        cap(f, B(7), null, 'Run a holding', 470, { style: 'pill', size: 58 });
      } else if (f < B(15)) {
        /* the world: the map, the balloon flying between continents, then each region on the half beat */
        const cuts = [[B(10), 'world', null, { zoom: [[B(10), 1.75, .5, .1], [B(10) + 5, 2.05, .55, .1]] }],
          [B(11), 'travel', null, { start: 25, speed: 1.6, zoom: [[B(11), 1.6, .5, .5], [B(12), 1.8, .5, .5]] }],
          [B(12.5), 'abq', 'Albuquerque', {}], [B(13), 'lux', 'Luxor', {}], [B(13.5), 'bri', 'Bristol', {}], [B(14), 'mara', 'Maasai Mara', { zoom: [[B(14), 1.5, .5, .45], [B(14.5), 1.35, .5, .45]] }]];
        const [f0, id, city, o] = cuts.filter(c => f >= c[0]).pop();
        await shot(id, f, f0, Object.assign({ zoom: [[f0, 1.5, .5, .45], [f0 + 4, 1.4, .5, .45]] }, o));
        blink(f, f0, .5);
        if (id !== 'travel') cap(f, B(10), null, 'Go global', 470, { style: 'pill', size: 58 }); /* the travel screen has its own title */
        if (city) cap(f, f0, null, city, 1330, { style: 'dark', size: 52 });
      } else if (f < B(19)) {
        /* the night show: a hit, then slow motion */
        await shot('show', f, B(15), { start: 30, t: ramp(f, B(15), 2.5, .5, 12), filter: 'brightness(1.2) saturate(1.2)', zoom: [[B(15), 1.4, .5, .5], [B(15) + 6, 1.15, .5, .5], [B(17), 1.25, .5, .45]] });
        blink(f, B(15), .7);
        cap(f, B(15), null, 'Light up the night', 470, { style: 'pill', size: 58 });
      } else {
        await endNative(f, B(19), {});
      }
      ctx.restore();
    },
  };
}
for (const n of [6, 7, 8]) REELS[n] = simpleReel(SIMPLE_HOOKS[n]);

/* ======================= sound (sfx.js) ======================= */
const SIMPLE_SFX = [
  [0, 'boom', { g: 1.2 }], [0, 'clap', { g: .6 }], [B(1), 'kick', { g: .7 }],                    /* the hook */
  ...[2, 3, 4, 5].map((b, i) => [B(b), 'build', { g: .8 + i * .08 }]), ...[2, 3, 4].map(b => [B(b), 'kick', { g: .7 }]),
  [B(5), 'boom', { g: 1.05 }], [B(5) + 2, 'shimmer', { g: .4 }], [B(6), 'clap', { g: .6 }],        /* 164 balloons */
  [B(7), 'whoosh', { short: 1 }], [B(7), 'kick'], ...counterTicks(B(7) + 3, B(8.5), 3).map(([f, , o]) => [f, 'uitick', o]), [B(8.5), 'uicoin'], [B(9), 'clap', { g: .6 }],
  [B(10), 'whoosh', { short: 1 }], [B(10), 'kick'], [B(11), 'whoosh', { g: .9 }], [B(11), 'fwoosh', { g: .5 }],
  ...[12.5, 13, 13.5, 14].map(b => [B(b), 'pop', { g: .8 }]), ...[12.5, 13, 13.5, 14].map(b => [B(b), 'kick', { g: .5 }]),
  [B(14.5), 'riser', { len: B(.5) }], [B(15), 'boom', { g: 1.25 }], [B(15), 'shimmer'], [B(17), 'clap', { g: .6 }],
  ...endNoAds(B(19)),
];
for (const n of [6, 7, 8]) REELS[n].sfx = SIMPLE_SFX;
