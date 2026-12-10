"""Prepares the presenter TikTok (tiktok.js, REELS[9]) from three green-screen clips of a presenter:
trims each clip to her speech, speeds her up (pitch kept), keys out the green, matches the clips' colour, and aligns
her words to the audio for the captions.

  python3 tools/marketing/reels/tiktok_prep.py <in dir with 1.mp4 2.mp4 3.mp4> <raw dir> <out words.js>

Writes <raw>/clips/presenter/0000.png… (RGBA, 30 fps, already retimed), <raw>/voice.wav (48 kHz, the three lines
back to back), <raw>/segments.json (where each clip starts in the reel) and the word timings as a script
(TIKTOK_WORDS = [[word, start s, end s, clip], …]) for the page. Needs pocketsphinx (pip install pocketsphinx: it
ships its own English model, so no download) for the forced alignment against the known script.
"""
import json, os, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageFilter

IN, RAW, WORDS_OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TEMPO = 1.13          # she talks a little slowly
FPS = 30
PH = 900              # presenter height in the reel (px)
# the lines as written, and the stretch of each clip that holds them (seconds, found with silencedetect)
LINES = [
    ("Found it: a mobile game with zero ads. And it works offline, perfect for a long flight.", 0.36, 8.36),
    ("No energy bar, no pop-ups, no waiting. You start in Cappadocia with one balloon, and you build from there.", 0.36, 8.76),
    ("The rivals are brutal. Hire pilots, sign hotels and influencers, build a holding. Zero ads. Download it before you board.", 0.95, 10.0),
]
SPEECH_END_3 = 9.45   # clip 3: her last word ends here; the rest is her smiling, kept silent under the end card
EXTRA = {'cappadocia': 'K AE P AH D OW SH AH', 'offline': 'AO F L AY N', 'popups': 'P AA P AH P S', 'influencers': 'IH N F L UW AH N S ER Z'}

def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)

def align(wav, text):
    from pocketsphinx import Decoder
    d = Decoder(samprate=16000, loglevel='ERROR')
    shown = text.split()
    words = re.sub(r"[^a-z' ]", ' ', text.lower().replace('pop-ups', 'popups')).split()
    for w in words:
        if d.lookup_word(w) is None: d.add_word(w, EXTRA[w], True)
    d.set_align_text(' '.join(words))
    with wave.open(wav) as f: data = f.readframes(f.getnframes())
    d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
    segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if not s.word.startswith('<') and s.word != '</s>']
    assert len(segs) == len(shown), (len(segs), len(shown))
    return [(shown[i], a, b) for i, (_, a, b) in enumerate(segs)]

BG = np.array([.30, .59, .33], np.float32)  # the screen's green (measured), replaced per clip from its corners

def key(rgb):
    """green screen to RGBA by unmixing: each pixel is taken as alpha * subject + (1 - alpha) * screen green. Alpha
    comes from how much green beats red and blue, measured between the screen (about +0.26) and the hair (about -0.1);
    the subject's colour is then solved back out of the mix, so the curls' see-through edges keep their own red, not a
    green or grey halo. A small choke and softening keep the edge clean."""
    a = rgb.astype(np.float32) / 255
    gk = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    gbg = BG[1] - max(BG[0], BG[2])
    alpha = np.clip((gbg - .03 - gk) / (gbg - .03 - .05), 0, 1)   # solid from +0.05 down (the white shirt carries a little green)
    alpha = np.maximum(alpha, (np.minimum(a[..., 0], a[..., 2]) > .62).astype(np.float32))  # bright neutrals are never screen
    am = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
    alpha = np.asarray(am).astype(np.float32) / 255
    al = np.maximum(alpha, .08)[..., None]
    fg = np.clip((a - (1 - al) * BG) / al, 0, 1)
    fg = np.where(alpha[..., None] > .97, a, fg)                 # solid areas keep their exact colour
    fg[..., 1] = np.minimum(fg[..., 1], np.maximum(fg[..., 0], fg[..., 2]) + .01)  # any spill left
    # backlit curls pick up green inside the hair too (olive glints): in warm colours (blue well under red: hair,
    # skin, the yellow jacket) green may not pass 0.72 x red (copper hair sits at 0.45-0.6, the jacket at 0.64, skin at 0.68).
    # her outline against the screen is all warm (hair, jacket, hands): see-through edge pixels may not be greener
    # than 0.8 x red, which removes the last green-grey rim on the curls
    ring = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))) < 247
    edge = ring | (alpha < .97)   # the see-through pixels and a few pixels inside the outline
    fg[..., 1] = np.where(edge, np.minimum(fg[..., 1], fg[..., 0] * .8 + .02), fg[..., 1])
    warm = fg[..., 2] < fg[..., 0] * .55
    fg[..., 1] = np.where(warm, np.minimum(fg[..., 1], fg[..., 0] * .72 + .02), fg[..., 1])
    return np.dstack([fg, alpha])

def screen_green(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255
    edge = np.concatenate([a[:200, :60].reshape(-1, 3), a[:200, -60:].reshape(-1, 3)])
    edge = edge[(edge[:, 1] - np.maximum(edge[:, 0], edge[:, 2])) > .2]
    return np.median(edge, 0)

os.makedirs(RAW, exist_ok=True)
pdir = os.path.join(RAW, 'clips', 'presenter'); os.makedirs(pdir, exist_ok=True)
for f in os.listdir(pdir): os.remove(os.path.join(pdir, f))
tmp = os.path.join(RAW, 'tmp'); os.makedirs(tmp, exist_ok=True)

words, segs, t0, voices, frames = [], [], 0.0, [], []
for i, (text, a, b) in enumerate(LINES, 1):
    src = os.path.join(IN, f'{i}.mp4')
    # the words, aligned on the original (unsped) audio, then mapped to the reel's clock
    ff('-i', src, '-ss', str(a), '-to', str(b), '-ac', '1', '-ar', '16000', f'{tmp}/a{i}.wav')
    for w, s, e in align(f'{tmp}/a{i}.wav', text):
        words.append([w, round(t0 + s / TEMPO, 3), round(t0 + e / TEMPO, 3), i])
    # her voice, sped up with the pitch kept; clip 3's silent tail stays silent
    af = (f"volume=enable='gte(t,{SPEECH_END_3 - a:.3f})':volume=0," if i == 3 else '') + f'atempo={TEMPO}'
    ff('-ss', str(a), '-to', str(b), '-i', src, '-af', af, '-ac', '2', '-ar', '48000', f'{tmp}/v{i}.wav')
    voices.append(f'{tmp}/v{i}.wav')
    # the picture, retimed to match, at 30 fps
    fd = f'{tmp}/f{i}'; os.makedirs(fd, exist_ok=True)
    for f in os.listdir(fd): os.remove(os.path.join(fd, f))
    ff('-ss', str(a), '-to', str(b), '-i', src, '-vf', f'setpts=(PTS-STARTPTS)/{TEMPO},fps={FPS}', f'{fd}/%04d.png')
    n = len(os.listdir(fd)); frames.append((fd, n))
    segs.append({'clip': i, 'start': round(t0, 3), 'frames': n})
    t0 += n / FPS

# colour match: each clip's average opaque colour pulled to the three clips' average (gains clamped to +-8%)
means = []
for fd, n in frames:
    acc = []; BG = screen_green(f'{fd}/0001.png')
    for k in (n // 4, n // 2, 3 * n // 4):
        im = np.asarray(Image.open(f'{fd}/{k + 1:04d}.png').convert('RGB')); K = key(im)
        m = K[..., 3] > .98; acc.append(K[..., :3][m].mean(0))
    means.append(np.mean(acc, 0))
target = np.mean(means, 0); gains = [np.clip(target / m, .92, 1.08) for m in means]
print('colour gains', [g.round(3).tolist() for g in gains])

j = 0
for (fd, n), gain in zip(frames, gains):
    BG = screen_green(f'{fd}/0001.png'); print('screen', BG.round(3))
    for k in range(1, n + 1):
        K = key(np.asarray(Image.open(f'{fd}/{k:04d}.png').convert('RGB')))
        K[..., :3] = np.clip(K[..., :3] * gain, 0, 1)
        im = Image.fromarray((K * 255 + .5).astype(np.uint8), 'RGBA').resize((round(720 * PH / 1280), PH), Image.LANCZOS)
        im.save(f'{pdir}/{j:04d}.png', optimize=False, compress_level=1); j += 1

# the three voices back to back
with open(f'{tmp}/list.txt', 'w') as f:
    for v in voices: f.write(f"file '{v}'\n")
ff('-f', 'concat', '-safe', '0', '-i', f'{tmp}/list.txt', '-c', 'pcm_s16le', os.path.join(RAW, 'voice.wav'))
json.dump(segs, open(os.path.join(RAW, 'segments.json'), 'w'))
with open(WORDS_OUT, 'w') as f:
    f.write('/* made by tiktok_prep.py: the presenter\'s words on the reel\'s clock [word, start s, end s, clip], forced-aligned to her\n   audio with pocketsphinx, and where each clip starts */\n')
    f.write('const TIKTOK_WORDS = ' + json.dumps(words) + ';\n')
    f.write('const TIKTOK_SEGS = ' + json.dumps(segs) + ';\n')
print(j, 'frames', round(t0, 2), 's;', len(words), 'words')
