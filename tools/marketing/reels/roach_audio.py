"""The cockroach TikTok's voice track, cut from his clip by the same edit list as the pictures (roach-edl.js): the cold
open, a beat of silence under the rewind, the story, the 3.5x slowed and pitched-down "BAAANKRUUUPT" (with an echo),
the outburst with a 1 kHz censor bleep over "Son of a—", the grumble, silence under the game's morning.
  python3 tools/marketing/reels/roach_audio.py <source.mp4> <voice.wav>
then tiktok_mix.py <silent.mp4> <voice.wav> <sfx.wav> <out.mp4> 0.4 lays the effects (sfx.js) under it at -14 LUFS."""
import json, os, re, subprocess, sys
src, out = sys.argv[1], sys.argv[2]
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'roach-edl.js')).read()
E = json.loads(re.search(r'const ROACH_EDL = (\{.*?\});', js).group(1))
SR = 48000
parts, chains = [], []
for k, s in enumerate(E['segments']):
    if 'src' not in s or s['id'] == 'rewind':
        chains.append(f"anullsrc=r={SR}:cl=stereo,atrim=0:{s['dur']}[p{k}]")
    else:
        a, b = s['src']; base = f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aformat=sample_rates={SR}:channel_layouts=stereo"
        if s['rate'] != 1:
            base += f",asetrate={SR * s['rate']:.0f},aresample={SR},aecho=0.8:0.6:140|260:0.35|0.2,atrim=0:{(b - a) / s['rate']:.4f}"
        chains.append(base + f"[p{k}]")
    parts.append(f"[p{k}]")
seg = {s['id']: s for s in E['segments']}
def out_of(id, t): s = seg[id]; return s['out'] + (t - s['src'][0]) / s['rate']
b0, b1 = E['bleep']
o0 = out_of('outburst', b0); o1 = out_of('grumble', b1) if b1 > seg['grumble']['src'][0] else out_of('outburst', b1)
flt = ';'.join(chains) + ';' + ''.join(parts) + f"concat=n={len(parts)}:v=0:a=1[v];" \
    f"[v]volume=enable='between(t,{o0:.3f},{o1:.3f})':volume=0[m];" \
    f"sine=f=1000:r={SR},atrim=0:{o1 - o0:.3f},volume=0.35,aformat=channel_layouts=stereo,adelay={int(o0 * 1000)}|{int(o0 * 1000)}[bl];" \
    f"[m][bl]amix=inputs=2:normalize=0:duration=first[o]"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', flt, '-map', '[o]', '-ar', str(SR), out], check=True)
print('voice', out, 'bleep', round(o0, 2), '-', round(o1, 2))
