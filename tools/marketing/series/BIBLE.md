# From One Basket: series bible

An English Instagram Reels mini-series for **Balloon Baron: Cappadocia**. Six episodes, 30–45 s each, 1080x1920,
30 fps, H.264 yuv420p with faststart. One young pilot with one patched basket builds a balloon company until he is
World Baron, against the owner of a 120-balloon fleet. Every episode is a small story on top of **real English
gameplay footage**: the cast are cut-outs standing in front of the actual game.

Scripts: `SCRIPTS.md`. Code: `series.html` + `series.js` (cast, props, text) + `ep<n>.js` (timeline),
`tts.py` (voices), `render.js` (frames to silent MP4), `mix.py` (voices + effects to the final MP4). The gameplay
clips come from `../reels/capture.js`; the effects from `../reels/sfx.js`.

## Logline

*She left him for 120 balloons. He has one basket and one year.*

## Tone

A warm, light romantic drama with a comic rival: a telenovela told in 40 seconds, never mean. Stakes are personal
(pride, love, a grandfather's basket) and every turn of the story is a real thing the game does (hiring pilots, a
poach offer, a red-flag day, the Baron ceremony, a rival's takeover, a bank sale). The joke is always on Victor's
vanity, never on anyone's body, money or worth. Chloe is not a villain: she made a choice, she owns it, and the
series lets her keep her dignity.

## Cast

All four are drawn in code in the style of Victor Smugg (`../reels/lib.js` `rival()`): flat shapes with soft
gradients, a warm sunrise rim light on the right of the face, half-body cut-outs (head and shoulders to the waist)
so they can stand in a basket or at the bottom of the frame in front of footage. Each blinks on its own rhythm and its
mouth opens with the loudness of its own voice line (`tts.py` writes the envelope). The designs are fixed: never change
colours, hair or outfits between episodes.

| | LEO | CHLOE | VICTOR SMUGG | HEZARFEN |
|---|---|---|---|---|
| Role | The hero. Young balloon pilot, founder of the player's company | The girl Leo loves | The rival. Owner of Smugg Air, 120 balloons | The game's own mentor; Leo's mentor |
| Look | Messy chestnut hair with three tufts, freckles, big brown eyes | Long auburn hair, side-swept fringe, a loose strand in the wind, green eyes, small gold earrings | Slick silver-streaked pompadour, waxed handlebar moustache, heavy lids, aviator goggles on the forehead, one gold tooth | The game's portrait (prototype `HEZ_AV`), cut out of its round frame: tall white kavuk with a gold flame and a red jewel, black beard and moustache, cream feathered wings |
| Outfit | Navy pilot jacket (`#2f5394` to `#16284e`), brass zip, two pocket flaps; **red scarf** (`#ff5a46` / `#c8261c`) with a fringed end on his right | Mustard jacket (`#f0b63a` to `#b8800e`), brown buttons; **teal scarf** (`#2ad4c4` / `#0e8c84`) with a fringed end on her left | Purple suit (`#5a2a8a` to `#2a1048`) with gold-piped lapels, gold cravat, crown pin | Crimson robe (`#7e1b28`) with gold trim |
| Expressions | warm smile, worried, sad (lids down, frown), shock, **determined** (brows set, firm mouth) | warm smile, hopeful, sorry (brows up, small sad smile), looking away | smug smirk, laughing, talking, shocked + sweat | calm, proud (brows up), talking |
| Subtitle colour | `#ff6b5a` (scarf red) | `#3fe0cf` (scarf teal) | `#d2a8ff` (suit lilac) | `#ffc35a` (his gold) |
| Voice (Kokoro-82M) | `am_puck`, speed 1.0: young, light, earnest; sad lines slower (0.85–0.9) | `af_heart`, speed 1.0: young, soft, sincere | `bm_george` (British), speed 0.94: older, posh, pleased with himself; pauses before the sting ("Cute... basket.") | `am_onyx`, speed 0.9: deep, warm, slow, a grandfather's patience |

Voice notes: TTS has no emotion controls, so delivery is written into the line: ellipses for hesitation, short
sentences for resolve, slower speed for hurt. A line's `say` may differ from its subtitle only in how a number or a
pause is written ("a hundred and twenty" / "120"); the words are the same.

## Recurring motifs

- **Leo's patched basket.** Grandfather's wicker basket, worn leather rim with white stitching, one light wicker patch
  (upper left) and one dark leather patch (right), a few frayed strands. It is in every episode. In Part 6 it sits at
  the front of the World Baron's fleet.
- **Grandfather's balloon.** Faded red and cream with a navy band, three stitched patches.
- **Victor's purple-gold balloon.** The game's rival design (`RIVAL_D`): royal purple gores, gold crown top; in close-ups
  a gold band with crown points above the mouth, dark wicker basket with a purple suede rim piped in gold.
- **Chloe's teal scarf.** Always moving in the wind. It is the one cool colour in a warm frame, so the eye finds her.
- **The sunrise.** Every episode has dawn light; the dawn after a loss is where Leo decides things.
- **Day counter.** The game's own "Day n" in the HUD is the series' clock (Leo promised one year).
- No text or logos on any balloon. No real brands, no alcohol, no emoji.

## Episode furniture

- **Title chip** (first frame, top): a dark pill with a tiny drawn basket, `FROM ONE BASKET` in Barlow Condensed
  ExtraBold, cream, wide tracking, and `PART n` on a red pill. At y 262, inside the safe zone.
- **Hook**: the first second always holds a strong image and the episode's first line as a big subtitle at the top
  (y 380), so the scroll stops with sound off.
- **Shot labels**: small dark chips in Barlow Condensed with a gold ring saying what the footage is ("DAY 2 · ONE
  BALLOON", "SMUGG AIR · 120 BALLOONS"). Victor's chips are purple with gold text.
- **Subtitles**: every spoken word on screen, exactly. A dark rounded box (black 74%), the line in Inter ExtraBold 54 px
  white (66 px for the hook, 76 px for a closing line), a colour bar on the left, and a name tab above in the speaker's
  colour (Inter Black 30 px, tracked). Centred at x 490, box bottom at y 1490, max width 760 px. Pops in with a small
  overshoot. Shown from the line's start until 10 frames after the voice ends.
- **Instagram safe zone**: nothing that must be read above y 250, below y 1520 or right of x 930. Faces stay above
  y 1350 so subtitles never cover them.
- **End tag (Parts 1–5)**, last 4 s: blurred dawn footage, `FROM ONE / BASKET` (gold), a red `PART n+1 TOMORROW` pill,
  "Follow for Part n+1", the app icon, "Balloon Baron / on the App Store", "No ads. No energy timers."
- **End card (Part 6)**: "Can you build yours?" then the reels' native end card (`noads.js` `endNative`: icon,
  name, "No ads. No energy timers.", the search bar typing "Balloon Baron", "on the App Store").
- **Caption** (post text): one or two sentences in Leo's voice, "Part n+1 tomorrow.", 6–8 hashtags.

## Sound

Voices on top, synthesised effects underneath (the reels' `sfx.js`: burner fwoosh, whoosh, boom, riser, scratch,
UI taps and coins), ducked about 8 dB under every line. No music: the developer adds a track in Instagram, so the
mix sits at about -14 LUFS integrated with true peaks under -1 dBTP, and leaves room.

## Rules

- Real gameplay in every episode, in English, from the prototype (`../reels/capture.js`; add scenes additively).
- Show only what the game really does; name mechanics as the game names them.
- Tasteful: no insults, no humiliation beyond the light rivalry, no one's appearance mocked. Chloe is never vilified.
- No emoji, no text or logos on balloons, no alcohol, no real brands or real people.
- No false claims. The app is free to download with optional in-app purchases; "no ads" and "no energy timers" are
  true and may be said. Don't say "free" alone without that context, don't promise prizes or rankings.
- Names are English except Hezarfen, the game's own mentor.
- Part n ends on a cliffhanger and "Part n+1 tomorrow"; the next part opens on its answer within the first second.

## Building an episode

```
RAW=<scratch>/reels/raw            # gameplay clips: NODE_PATH=$(npm root -g) node tools/marketing/reels/capture.js $RAW fleet120 early2 …
python3 -m venv venv && venv/bin/pip install kokoro-onnx soundfile numpy
# models from github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0: kokoro-v1.0.onnx, voices-v1.0.bin
venv/bin/python tools/marketing/series/tts.py 1 <models> <scratch>/voice1
NODE_PATH=$(npm root -g) node tools/marketing/series/render.js $RAW <scratch>/voice1 <out>/silent 1
TIMELINE=tools/marketing/series/ep1.js NAMES=ep1 node tools/marketing/reels/sfx.js <out>/silent <scratch>/sfx
venv/bin/python tools/marketing/series/mix.py 1 <scratch>/voice1 <scratch>/sfx/ep1-sfx.wav <out>/silent/ep1.mp4 <out>/ep1.mp4
COVER=30 NODE_PATH=$(npm root -g) node tools/marketing/series/render.js $RAW <scratch>/voice1 <out> 1
```
Retime: `tts.py` prints each line's start and end frame; move `at` in `ep<n>.js` until no line overlaps the next.
