/* "From One Basket", Part 2: "The Grind". The animated episode's timeline (SCRIPTS.md, Part 2), read by film.html
   (ep2-shots.js), tts.py, sfx.py and mix.py. Frames at 30 fps; a line's `at` is the frame its voice starts.
   Gameplay clips (tools/marketing/reels/capture.js): collect1 (Day 2, one balloon), crew2 (Day 12, hiring Mira),
   hangar2 (Day 25, the hangar upgrade), climb + land (the wind layers, "Perfect landing!"), town10d (Day 40, ten
   balloons), poach2 (Day 40, Smugg Air wants Mira at double pay).

   Storyboard (reads in order):
   hook     0:00  Dawn, Leo in his patched basket (Part 1's last shot). Wings sweep down from the top of the frame:
                  Hezarfen lands on the rim, wings wide, feathers and dust. "One year? Then stop staring at the sky,
                  kid." (he points up, then at Leo). Title chip.
   who      0:03  Close on Leo, startled: "Who are you?" Then over Leo's shoulder (his face in profile): Hezarfen,
                  hand on heart: "Hezarfen." Looks far off: "I flew from Galata Tower..." wings snap open "...with
                  wings." Folds them, points down: "You have a basket." Leo looks down at it, then up, hopeful.
   collect  0:09  Hezarfen sweeps a wing: a framed window of the game opens over them: Day 2, one balloon, the
                  passengers gathering. "First lesson: fill the basket. Every seat is a story."
   crew     0:14  Three balloons on the field now. Leo, overwhelmed: "I can't fly them all myself." Hezarfen opens the
                  Crew page: "Then hire pilots. Good ones." A tap on Hire: Mira K. joins. The window folds away and
                  Mira walks in: salute, "Mira. I'll fly anything with a burner." Leo grins.
   hangar   0:23  Day 25: the hangar upgrade in the window, a tap, Leo's fist pump.
   wind     0:26  Aloft: Leo and Mira in the basket, Hezarfen flying beside them; three wind layers stream past in
                  different directions. "Read the wind. Every layer blows its own way."
   flight   0:29  The game's flight: up into the fast layer, then down onto the field: "Perfect landing!". Leo (V.O.):
                  "Up to the fast one... and down on the field!"
   ten      0:32  Day 40 in the game, ten balloons; the window flies away: ten red-and-cream balloons rise behind Leo
                  and Mira. "Ten balloons! Mira's the best pilot I've got." (his hand on her shoulder)
   poach    0:36  A notification: the game's poach card (Smugg Air wants your pilot, double pay). Victor's purple
                  balloon drops in at the side, Victor leans out: "Mira. Double the pay... Come fly purple."
   mira     0:39  Close on Mira: she looks at the offer... then toward Leo. Unreadable.
   leo      0:40  Close on Leo, his smile gone: "...Mira?" WHAT WILL SHE SAY?
   end      0:43  End tag: FROM ONE BASKET · PART 3 TOMORROW / Follow for Part 3 / Balloon Baron · No ads · on the App Store */
var EP = {
  n: 2,
  frames: 1410,
  lines: [
    { id: 'h1', who: 'hez', at: 6, text: 'One year? Then stop staring at the sky, kid.', say: 'One year? Then stop staring at the sky, kid.', top: 1 },
    { id: 'l2', who: 'leo', at: 104, text: 'Who are you?', speed: 1.05 },
    { id: 'l3', who: 'hez', at: 140, text: 'Hezarfen. I flew from Galata Tower with wings. You have a basket.', say: 'Hezarfen. I flew from Galata Tower... with wings. You have a basket.' },
    { id: 'l4', who: 'hez', at: 302, text: 'First lesson: fill the basket. Every seat is a story.', say: 'First lesson. Fill the basket. Every seat... is a story.' },
    { id: 'l5', who: 'leo', at: 432, text: 'I can\'t fly them all myself.' },
    { id: 'l6', who: 'hez', at: 488, text: 'Then hire pilots. Good ones.', say: 'Then hire pilots. Good ones.' },
    { id: 'l7', who: 'mira', at: 612, text: 'Mira. I\'ll fly anything with a burner.', say: 'Mira. I\'ll fly anything with a burner.' },
    { id: 'l8', who: 'hez', at: 786, text: 'Read the wind. Every layer blows its own way.', say: 'Read the wind. Every layer... blows its own way.' },
    { id: 'l9', who: 'leo', at: 880, text: 'Up to the fast one... and down on the field.', say: 'Up to the fast one... and down on the field!', vo: 1 },
    { id: 'l10', who: 'leo', at: 968, text: 'Ten balloons. Mira\'s the best pilot I\'ve got.', say: 'Ten balloons! Mira\'s the best pilot I\'ve got.' },
    { id: 'l11', who: 'victor', at: 1094, text: 'Mira. Double the pay. Come fly purple.', say: 'Mira. Double the pay... Come fly purple.', speed: .92 },
    { id: 'l12', who: 'leo', at: 1226, text: '...Mira?', say: 'Mira?', speed: .85 },
  ],
  shots: [[0, 'hook'], [100, 'who'], [290, 'collect'], [420, 'crew'], [700, 'hangar'], [780, 'wind'], [872, 'flight'], [958, 'ten'],
          [1076, 'poach'], [1192, 'mira'], [1222, 'leo'], [1290, 'end']],
};
EP.sfx = [
  /* hook: wings, the landing on the rim, the title */
  [0, 'wings', -6], [8, 'whoosh', -10], [22, 'thud', -12], [22, 'creak', -12, { cut: .8 }], [0, 'windsoft', -20, { len: 290, fade: 10 }], [24, 'cloth', -14],
  /* who */
  [100, 'cloth', -18], [208, 'wings', -8], [210, 'whoosh', -12], [236, 'cloth', -16], [104, 'birds', -22, { len: 186, fade: 20 }],
  /* collect: the window opens; taps and coins of the game */
  [290, 'wings', -10], [292, 'chime', -14], [330, 'coin', -18], [350, 'coin', -18], [372, 'coin', -18], [394, 'coin', -16],
  [290, 'birds', -24, { len: 410, fade: 20 }],
  /* crew: the Crew page, the tap on Hire, Mira's steps */
  [488, 'wings', -12], [490, 'chime', -16], [543, 'tap', -10], [546, 'coin', -14], [588, 'whoosh', -14], [566, 'step', -16], [578, 'step', -17], [590, 'step', -16], [602, 'step', -17],
  [614, 'cloth', -14],
  /* hangar */
  [700, 'whoosh', -12], [728, 'tap', -10], [731, 'build', -8], [740, 'coin', -12], [742, 'cloth', -14],
  /* aloft: wind, wings, burner */
  [780, 'gust', -14, { len: 92, fade: 10 }], [780, 'burner', -14, { dur: 1.2 }], [790, 'wings', -10], [830, 'wings', -12],
  /* the game's flight: a burn, the landing */
  [872, 'whoosh', -12], [874, 'burner', -12, { dur: 1 }], [906, 'whoosh', -14], [938, 'thud', -14], [940, 'chime', -10],
  /* ten balloons */
  [958, 'whoosh', -12], [1000, 'whoosh', -12], [1002, 'burner', -10, { dur: 1.6 }], [1010, 'shimmer', -22, { len: 60, fade: 20 }], [1036, 'cloth', -16],
  /* the poach */
  [1076, 'notif', -8], [1080, 'riser', -16, { len: 30 }], [1084, 'burner', -10, { dur: 1 }], [1096, 'cloth', -16], [1150, 'cloth', -16],
  [1192, 'heart', -12], [1222, 'heart', -10], [1250, 'boom', -8],
  /* end tag */
  [1290, 'whoosh', -10], [1296, 'boom', -8], [1310, 'shimmer', -22, { len: 100, fade: 30 }],
];
