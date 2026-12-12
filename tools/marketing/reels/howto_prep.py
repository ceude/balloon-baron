"""Prepares the blueprint explainer (howto.js, REELS[13]) from the narrator's voiceover: shortens every pause longer than
0.32 s to 0.3 s, speeds the voice up 1.12x with the pitch kept, and force-aligns the script to the original audio with
pocketsphinx (its own English model), mapping each word through the cuts and the tempo.

  python3 tools/marketing/reels/howto_prep.py <vo.wav> <raw dir> <out words.js> [script.txt] [PREFIX]

Writes <raw>/voice.wav (48 kHz stereo, the tightened voice) and the words as a script
(HOWTO_WORDS = [[word, start s, end s], …] on the reel's clock, HOWTO_VO_END = its length; PREFIX renames them).
Another voiceover: pass its script as a text file. A token written "2,100|two_thousand_one_hundred" is captioned as
"2,100" and aligned as the spoken words. MINPAUSE=0.35 and TEMPO=1.1 in the environment change the tightening.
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
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', a16, '-af', f'silencedetect=n=-40dB:d={MINPAUSE}', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VO], capture_output=True, text=True).stdout)
cuts = [(s + KEEP, e - KEEP) for s, e in zip(st, en) if e - s > 2 * KEEP + .02 and s > 0]
keep, t0 = [], 0.0
for a, b in cuts: keep.append((t0, a)); t0 = b
keep.append((t0, dur))
def out_t(t):
    removed = sum(min(b, t) - a for a, b in cuts if t > a)
    return (t - removed) / TEMPO
# the words
from pocketsphinx import Decoder
d = Decoder(samprate=16000, loglevel='ERROR')
shown, words, span = [], [], []
for tok in SCRIPT.split():
    disp, _, spoken = tok.partition('|')
    sw = [re.sub(r"[^a-z']", '', x.lower()) for x in (spoken.split('_') if spoken else [disp])]
    shown.append(disp); span.append((len(words), len(words) + len(sw) - 1)); words += sw
EXTRA = {'thermals': 'TH ER M AH L Z', 'downdrafts': 'D AW N D R AE F T S'}
for w in set(words):
    if d.lookup_word(w) is None: d.add_word(w, EXTRA[w], True)
d.set_align_text(' '.join(words))
with wave.open(a16) as f: data = f.readframes(f.getnframes())
d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
segs = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if not s.word.startswith('<') and s.word != '</s>']
assert len(segs) == len(words), (len(segs), len(words))
W = [[shown[i], round(out_t(segs[a][0]), 3), round(out_t(segs[b][1]), 3)] for i, (a, b) in enumerate(span)]
# the tightened voice
flt = ''.join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[k{i}];" for i, (a, b) in enumerate(keep))
flt += ''.join(f'[k{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={TEMPO},aresample=48000,aformat=channel_layouts=stereo[o]'
voice = os.path.join(RAW, 'voice.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VO, '-filter_complex', flt, '-map', '[o]', voice], check=True)
vd = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], capture_output=True, text=True).stdout)
with open(OUT, 'w') as f:
    f.write('/* made by howto_prep.py: the narrator\'s words on the reel\'s clock (pauses over 0.32 s shortened to 0.3 s, 1.12x),\n   force-aligned with pocketsphinx: [word, start s, end s] */\n')
    f.write(f'const {PREFIX}_WORDS = ' + json.dumps(W) + f';\nconst {PREFIX}_VO_END = ' + f'{vd:.3f}' + ';\n')
print(len(cuts), 'pauses shortened; voice', round(vd, 2), 's;', len(W), 'words')
