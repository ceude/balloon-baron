"""Prepares the blueprint explainer (howto.js, REELS[13]) from the narrator's voiceover: shortens every pause longer than
0.32 s to 0.3 s, speeds the voice up 1.12x with the pitch kept, and force-aligns the script to the original audio with
pocketsphinx (its own English model), mapping each word through the cuts and the tempo.

  python3 tools/marketing/reels/howto_prep.py <vo.wav> <raw dir> <out words.js> [script.txt] [PREFIX]

Writes <raw>/voice.wav (48 kHz stereo, the tightened voice) and the words as a script
(HOWTO_WORDS = [[word, start s, end s], …] on the reel's clock, HOWTO_VO_END = its length; PREFIX renames them).
Another voiceover: pass its script as a text file. A token written "2,100|two_thousand_one_hundred" is captioned as
"2,100" and aligned as the spoken words. MINPAUSE=0.35 and TEMPO=1.1 in the environment change the tightening;
HOLD="Wicker.=0.8,walls?=0.7" keeps the pause after those caption words that long (padding it with silence if shorter).
A word the aligner puts mostly inside a pause is moved to the pause's end.
"""
import json, os, re, subprocess, sys, wave
VO, RAW, OUT = sys.argv[1:4]
TEMPO, KEEP = float(os.environ.get('TEMPO', 1.12)), .15
MINPAUSE = float(os.environ.get('MINPAUSE', .32))
PREFIX = sys.argv[5] if len(sys.argv) > 5 else 'HOWTO'          # each long pause keeps 0.15 s at either side (0.3 s in all)
SCRIPT = ("Hot air balloon pilots can't steer. At all. Yet they still choose where they land. First, how they fly. The burner "
          "heats the air inside the envelope. Hot air is lighter than the cool air around it, so the balloon rises. Let it cool, "
          "and it sinks. Open the vent at the top, and it drops faster. But there's no steering. A balloon simply goes wherever "
          "the wind takes it. Here's the trick: the wind isn't the same at every height. Near the ground it might blow one way, "
          "higher up a completely different way. So pilots steer by changing altitude. Climb into the layer that blows toward "
          "the field, then drop into another to slow down or turn. That's why they fly at dawn, when the air is calm and stable. "
          "Get it wrong, and you land in someone's field, or worse. Get it right, and you touch down perfectly. And if you want "
          "to try it yourself... there's a game for that.")
if len(sys.argv) > 4: SCRIPT = open(sys.argv[4]).read().split('\n#')[0].strip()
os.makedirs(RAW, exist_ok=True)
a16 = os.path.join(RAW, 'vo16.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VO, '-ac', '1', '-ar', '16000', a16], check=True)
# the pauses
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', a16, '-af', f'silencedetect=n=-40dB:d={min(MINPAUSE, .2)}', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VO], capture_output=True, text=True).stdout)
SR0, CH0 = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels', '-of', 'csv=p=0', VO], capture_output=True, text=True).stdout.strip().split(',')[:2]
# the words
from pocketsphinx import Decoder
d = Decoder(samprate=16000, loglevel='ERROR')
shown, words, span = [], [], []
for tok in SCRIPT.split():
    disp, _, spoken = tok.partition('|')
    sw = [re.sub(r"[^a-z']", '', x.lower()) for x in (spoken.split('_') if spoken else [disp])]
    shown.append(disp); span.append((len(words), len(words) + len(sw) - 1)); words += sw
EXTRA = {'thermals': 'TH ER M AH L Z', 'downdrafts': 'D AW N D R AE F T S', 'cappadocia': 'K AE P AH D OW SH AH', 'maasai': 'M AA S AY'}
for w in set(words):
    if d.lookup_word(w) is None: d.add_word(w, EXTRA[w], True)
d.set_align_text(' '.join(words))
with wave.open(a16) as f: data = f.readframes(f.getnframes())
d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
segs = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if not s.word.startswith('<') and s.word != '</s>']
assert len(segs) == len(words), (len(segs), len(words))
# a word aligned mostly into a pause (or a short one straddling its start: the next word's onset) starts where it ends
sil = [(s, e) for s, e in zip(st, en) if s > 0]
for i in range(len(segs)):
    s0, s1 = segs[i]
    for s, e in sil:
        if e - s > .2 and (min(s1, e) - max(s0, s) > .5 * (s1 - s0) or (s - .1 < s0 < s < s1 and s1 - s0 < .15)):
            n0 = e - .03; n1 = max(s1, n0 + s1 - s0); segs[i] = (n0, n1)
            if i + 1 < len(segs) and segs[i + 1][0] < n1: segs[i + 1] = (n1, max(segs[i + 1][1], n1 + .05))
# HOLD="Wicker.=0.8,walls?=0.7": the pause after those words keeps that long (padded with silence if it was shorter)
HOLD = {k: float(v) for k, v in (x.rsplit('=', 1) for x in os.environ['HOLD'].split(','))} if os.environ.get('HOLD') else {}
ends = [(segs[b][1], shown[i], i) for i, (a, b) in enumerate(span)]
cuts, pads, held = [], [], set()
for s, e in sil:
    prev = max((x for x in ends if x[0] <= s + .12), default=(0, '', -1))
    hold = HOLD.get(prev[1]) if prev[2] not in held else None   # only the first pause after the word is held
    if hold is not None:
        held.add(prev[2])
        print(f'pause after {prev[1]!r}: {e - s:.2f} s, held at {hold:.2f} s')
        if e - s > hold: cuts.append((s + hold / 2, e - hold / 2))
        else: pads.append(((s + e) / 2, hold - (e - s)))
    elif e - s >= MINPAUSE and e - s > 2 * KEEP + .02: cuts.append((s + KEEP, e - KEEP))
keep, t0 = [], 0.0
for a, b in cuts: keep.append((t0, a)); t0 = b
keep.append((t0, dur))
def out_t(t):
    removed = sum(min(b, t) - a for a, b in cuts if t > a) - sum(n for at, n in pads if t > at)
    return (t - removed) / TEMPO
W = [[shown[i], round(out_t(segs[a][0]), 3), round(out_t(segs[b][1]), 3)] for i, (a, b) in enumerate(span)]
# the tightened voice
parts = []
for a, b in keep:
    for at, n in sorted(pads):
        if a < at < b: parts.append(('a', a, at)); parts.append(('z', n)); a = at
    parts.append(('a', a, b))
flt = ''.join(f"[0:a]atrim={p[1]:.3f}:{p[2]:.3f},asetpts=PTS-STARTPTS[k{i}];" if p[0] == 'a' else
              f"aevalsrc={'|'.join(['0'] * int(CH0))}:d={p[1]:.3f}:s={SR0}[k{i}];" for i, p in enumerate(parts))
flt += ''.join(f'[k{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1,atempo={TEMPO},aresample=48000,aformat=channel_layouts=stereo[o]'
voice = os.path.join(RAW, 'voice.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VO, '-filter_complex', flt, '-map', '[o]', voice], check=True)
vd = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], capture_output=True, text=True).stdout)
with open(OUT, 'w') as f:
    f.write(f'/* made by howto_prep.py: the narrator\'s words on the reel\'s clock (pauses over {MINPAUSE} s shortened to 0.3 s, {TEMPO}x'
            + (f'; held after {", ".join(HOLD)}' if HOLD else '') + '),\n   force-aligned with pocketsphinx: [word, start s, end s] */\n')
    f.write(f'const {PREFIX}_WORDS = ' + json.dumps(W) + f';\nconst {PREFIX}_VO_END = ' + f'{vd:.3f}' + ';\n')
print(len(cuts), 'pauses shortened; voice', round(vd, 2), 's;', len(W), 'words')
