/* "From One Basket", Part 1: "She left me for 120 balloons." The timeline of the episode (SCRIPTS.md, Ep1), one
   file read three ways: series.html draws it (series.js, EPISODES[1]), tts.py speaks EP.lines, and the reels' sfx.js
   renders EP.sfx through PREVIEW (TIMELINE=ep1.js). Plain constants only: it also runs outside a page.
   Frames at 30 fps. A line's `at` is the frame its voice starts; its subtitle stays for the voice plus a beat. */
var EP = {
  n: 1,
  frames: 1305,
  /* who, start frame, subtitle text (the exact words), what the voice says when it differs, speed */
  lines: [
    { id: 'l1', who: 'leo', at: 4, text: 'She left me for 120 balloons.', say: 'She left me... for a hundred and twenty balloons.', speed: .9, vo: 1, top: 1 },
    { id: 'l2', who: 'leo', at: 172, text: 'Grandpa\'s old basket. One balloon. That\'s how every empire starts.', say: 'Grandpa\'s old basket. One balloon... That\'s how every empire starts.', speed: .97 },
    { id: 'l3', who: 'chloe', at: 318, text: 'Then let\'s build it. You and me.', speed: .95 },
    { id: 'l4', who: 'victor', at: 488, text: 'Cute basket.', say: 'Cute... basket.', speed: .9 },
    { id: 'l5', who: 'victor', at: 560, text: 'Smugg Air flies 120. Chloe, the view is much better from up here.', say: 'Smugg Air flies a hundred and twenty. Chloe... the view is much better from up here.' },
    { id: 'l6', who: 'chloe', at: 742, text: 'I\'m sorry, Leo. I can\'t wait for "one day".', say: 'I\'m sorry, Leo. I can\'t wait for... one day.', speed: .92 },
    { id: 'l7', who: 'leo', at: 925, text: 'Chloe...', say: 'Chloe...', speed: .85 },
    { id: 'l8', who: 'leo', at: 1040, text: 'One year.', speed: .88, big: 1 },
    { id: 'l9', who: 'leo', at: 1100, text: 'Watch me.', speed: .9, big: 1 },
  ],
  /* the shots: [first frame, id] (series.js draws each) */
  shots: [[0, 'hook'], [105, 'rewind'], [150, 'dream'], [390, 'arrive'], [480, 'victor'], [730, 'sorry'], [860, 'rise'], [990, 'dawn'], [1185, 'end']],
};
EP.sfx = [
  [0, 'boom', { g: .9 }], [0, 'fwoosh', { g: .8 }], [14, 'pop', { g: .6 }],                      /* hook: the purple burner, the title chip */
  [100, 'riser', { len: 6, g: .5 }], [105, 'scratch', { g: .9 }], [107, 'glitch', { len: 14, g: .6 }], [120, 'whoosh', { short: 1, rev: 1, g: .7 }], /* rewind */
  [150, 'shimmer', { g: .5 }], [200, 'fwoosh', { g: .45 }], [250, 'tap', { g: .5 }], [252, 'uicoin', { g: .5 }], /* the dream: his one balloon, Collect passengers */
  [300, 'ding', { g: .25 }],
  [372, 'riser', { len: 18, g: .6 }], [390, 'boom', { g: 1.2 }], [390, 'whoosh'], [398, 'fwoosh', { g: .9 }], [430, 'fwoosh', { g: .7 }], [440, 'pop', { g: .6 }], /* Smugg Air arrives */
  [480, 'kick', { g: .8 }], [470, 'fwoosh', { g: .55 }],
  [535, 'laugh', { n: 4, gap: 6, g: .55 }], [541, 'bwomp', { g: .4 }],                           /* "Cute basket." */
  [730, 'whoosh', { short: 1, g: .5 }],
  [830, 'tap', { g: .35 }], [842, 'tap', { g: .35 }],                                              /* she climbs in */
  [860, 'fwoosh', { g: 1 }], [890, 'fwoosh', { g: .8 }], [922, 'fwoosh', { g: .6 }], [860, 'whoosh', { g: .5 }], /* the purple balloon lifts */
  [988, 'whoosh', { short: 1, g: .5 }], [990, 'shimmer', { g: .45 }],                              /* next dawn */
  [1075, 'fwoosh', { g: .55 }], [1100, 'kick', { g: .9 }], [1100, 'boom', { g: .8 }],              /* his burner; "Watch me." */
  [1185, 'boom', { g: .9 }], [1188, 'pop'], [1200, 'uicoin', { g: .6 }], [1215, 'notif', { g: .6 }], [1230, 'pop', { g: .6 }], /* end tag */
];
/* for the reels' sfx.js (TIMELINE mode): the effects bed only, quiet, the voices go on top in mix.py */
var PREVIEW = { frames: EP.frames, sfx: EP.sfx, lufs: -23 };
