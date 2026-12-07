/* "From One Basket", Part 1: "She left me for 120 balloons." The animated episode's timeline (SCRIPTS.md, Part 1),
   read three ways: film.html draws it (ep1-shots.js), tts.py speaks EP.lines, sfx.py renders EP.sfx and mix.py mixes.
   Plain constants only (it also runs outside a page). Frames at 30 fps; a line's `at` is the frame its voice starts.

   Storyboard (reads in order; see BIBLE.md "Animated episodes"):
   hook     0:00  OTS from behind Leo: the purple balloon rising, Chloe looking back over its rim; Leo's hand drops.
                  Hook line on top. Title chip. (A flash-forward to the lift, 0:33.)
   rewind   0:03  The hook runs backwards through tape tearing: EARLIER THAT MORNING.
   dream    0:04  Wide dawn over the valley, push in: Leo pats grandpa's patched basket ("Grandpa's old basket"),
                  points up at his one balloon ("One balloon"), opens his arms to the valley ("every empire starts").
                  Chloe, leaning on the basket, watches him and smiles.
   chloe    0:10  Closer, over Leo's shoulder: "Then let's build it" (she steps in), "You and me" (points at him, then
                  her heart). She takes his hand. They grin.
   arrive   0:13  A shadow falls over them; both look up; wind; Victor's purple-gold balloon drops out of the sky,
                  burner roaring, lands beside them: thud, dust, shake. Leo steps in front of Chloe.
   victor1  0:17  Low angle, Victor leans on his rim: "Cute..." (looks down at the basket) "basket." (flicks a finger).
   react    0:19  Close on Leo: he looks down at his patched basket, hurt; thumb over the patch.
   victor2  0:20  Victor sweeps his arm to the sky: tilt up, the sky full of purple balloons ("Smugg Air flies 120");
                  tilt down to his open hand, over Chloe's shoulder: "Chloe... the view is much better from up here."
                  Chloe looks back at Leo, then up at Victor.
   sorry    0:26  Close on Chloe, over Leo's shoulder: "I'm sorry, Leo. I can't wait for 'one day'." Eyes down, then up.
   hands    0:30  Insert: their hands; her fingers slide out of his.
   climb    0:31  She walks to the purple basket, takes Victor's hand, climbs in. His burner fires.
   lift     0:33  The balloon lifts; Chloe looks back down; Leo runs a few steps after it, stops: "Chloe..."
                  The camera cranes up; the balloon joins the fleet. Cool grade.
   dawn     0:36  Night to dawn (time-lapse) over Leo's basket. Leo rises inside it into the first light, hand on the
                  rim, brows set: "One year." He grabs the burner valve: "Watch me." The burner roars, light floods
                  his face, push in, flash.
   end      0:43  End tag: FROM ONE BASKET · PART 2 TOMORROW / Follow for Part 2 / Balloon Baron · No ads · on the App Store */
var EP = {
  n: 1,
  frames: 1410,
  /* who, start frame, subtitle text (the exact words), what the voice says when it differs, speed; top = the hook */
  lines: [
    { id: 'l1', who: 'leo', at: 6, text: 'She left me for 120 balloons.', say: 'She left me... for a hundred and twenty balloons.', speed: .9, vo: 1, top: 1 },
    { id: 'l2', who: 'leo', at: 150, text: 'Grandpa\'s old basket. One balloon. That\'s how every empire starts.', say: 'Grandpa\'s old basket. One balloon... That\'s how every empire starts.', speed: .97 },
    { id: 'l3', who: 'chloe', at: 310, text: 'Then let\'s build it. You and me.', speed: .95 },
    { id: 'l4', who: 'victor', at: 518, text: 'Cute basket.', say: 'Cute... basket.', speed: .9 },
    { id: 'l5', who: 'victor', at: 630, text: 'Smugg Air flies 120. Chloe, the view is much better from up here.', say: 'Smugg Air flies a hundred and twenty. Chloe... the view is much better from up here.' },
    { id: 'l6', who: 'chloe', at: 810, text: 'I\'m sorry, Leo. I can\'t wait for "one day".', say: 'I\'m sorry, Leo. I can\'t wait for... one day.', speed: .92 },
    { id: 'l7', who: 'leo', at: 1046, text: 'Chloe...', say: 'Chloe...', speed: .85 },
    { id: 'l8', who: 'leo', at: 1168, text: 'One year.', speed: .88, big: 1 },
    { id: 'l9', who: 'leo', at: 1214, text: 'Watch me.', speed: .9, big: 1 },
  ],
  /* shots: [first frame, id] */
  shots: [[0, 'hook'], [92, 'rewind'], [122, 'dream'], [300, 'chloe'], [396, 'arrive'], [510, 'victor1'], [580, 'react'], [622, 'victor2'],
          [800, 'sorry'], [900, 'hands'], [936, 'climb'], [1000, 'lift'], [1100, 'dawn'], [1290, 'end']],
};
/* sound: [frame, sound, gain dB, options]. Beds run from their frame for len frames with fades; sfx.py renders them
   from earshot takes (gravel steps, creaks, winds, birds, landing, cloth, tape, whoosh, boom, riser, heartbeat) and a
   synthesised balloon-burner roar (dur = seconds of roar). */
EP.sfx = [
  /* hook: the purple burner over the field, the title */
  [0, 'boom', -4], [0, 'burner', -6, { dur: 2.6 }], [0, 'wind', -14, { len: 92, fade: 4 }], [40, 'cloth', -16],
  /* rewind */
  [88, 'revwhoosh', -8], [92, 'rewind', -8, { len: 32 }], [118, 'whoosh', -10],
  /* the dream: birds and a soft wind, his basket */
  [122, 'birds', -16, { len: 276, fade: 20 }], [122, 'wind', -22, { len: 400, fade: 20 }], [122, 'shimmer', -24, { len: 120, fade: 30 }],
  [158, 'creak', -18, { cut: .5 }], [166, 'creak', -20, { cut: .4 }], [196, 'cloth', -18], [222, 'burner', -18, { dur: .7 }], [238, 'cloth', -16],
  /* Chloe: steps in, takes his hand */
  [318, 'step', -16], [338, 'cloth', -20], [358, 'cloth', -18], [372, 'cloth', -16],
  /* Smugg Air arrives: a shadow, the gust, the roar, the landing */
  [380, 'riser', -12, { len: 40 }], [396, 'gust', -8, { len: 130, fade: 10 }], [404, 'whoosh', -10], [420, 'burner', -3, { dur: 2.4 }], [470, 'burner', -6, { dur: 1 }],
  [486, 'thud', -2], [486, 'boom', -6], [488, 'creak', -10, { cut: 1.2 }], [492, 'step', -14], [500, 'step', -16],
  [510, 'wind', -20, { len: 290, fade: 10 }],
  /* "Cute basket." */
  [540, 'cloth', -16], [560, 'cloth', -18], [598, 'creak', -16, { cut: .6 }],
  /* "Smugg Air flies 120" */
  [622, 'whoosh', -12], [636, 'cloth', -14], [650, 'riser', -16, { len: 50 }], [700, 'shimmer', -24, { len: 40 }], [722, 'cloth', -16],
  /* Chloe's sorry, the hands */
  [800, 'heart', -16], [860, 'heart', -18], [904, 'cloth', -18], [918, 'cloth', -20],
  /* she climbs in; the burner; the lift */
  [940, 'step', -16], [952, 'step', -17], [964, 'step', -16], [974, 'cloth', -16], [982, 'creak', -10, { cut: 1 }], [990, 'burner', -6, { dur: 1.4 }],
  [1000, 'burner', -4, { dur: 2.2 }], [1000, 'drone', -16, { len: 100, fade: 20 }], [1014, 'run', -12], [1060, 'whoosh', -16], [1072, 'burner', -14, { dur: 1.2 }],
  /* next dawn: silence, then birds; he rises; the roar */
  [1100, 'revwhoosh', -16], [1112, 'birds', -20, { len: 178, fade: 40 }], [1112, 'windsoft', -22, { len: 178, fade: 30 }], [1136, 'shimmer', -24, { len: 60, fade: 20 }],
  [1146, 'creak', -14, { cut: .8 }], [1150, 'cloth', -16], [1196, 'cloth', -14],
  [1228, 'boom', -3], [1228, 'burner', 0, { dur: 2.2 }],
  /* end tag */
  [1290, 'whoosh', -10], [1296, 'boom', -8], [1310, 'shimmer', -22, { len: 100, fade: 30 }],
];
