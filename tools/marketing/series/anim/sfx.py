"""The effects bed of an animated "From One Basket" episode: every cue in EP.sfx (anim/ep<n>.js) placed on its frame.
Sounds come from earshot (github.com/Leonxlnx/earshot, rendered on the CPU from code, ours to use): each name below is
asked for in words once and kept in <takes dir>. The balloon burner, which earshot has no design for, is synthesised:
a jet roar (band-passed noise with a low rumble and a flutter) under earshot's fire whoosh for the ignition.
  python3 tools/marketing/series/anim/sfx.py <timeline .js> <takes dir> <out wav>
Cue options: len (frames, for beds: looped, faded), fade (frames), cut (s, trims a long take), dur (s, burner roar).
Gains are dB on a take normalised to -6 dBFS peak; mix.py ducks the bed under the voices and sets the loudness."""
import json, os, subprocess, sys, zlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR, FPS = 48000, 30
ASK = {  # name: what earshot is asked for
    'step': 'footstep on gravel', 'run': 'footsteps on gravel running', 'creak': 'wood creak small', 'gust': 'strong wind gust',
    'wind': 'gentle open wind', 'windsoft': 'gentle open wind', 'birds': 'morning birds ambience', 'thud': 'heavy thud landing on dirt',
    'cloth': 'cloth rustle', 'rewind': 'tape rewind', 'revwhoosh': 'reverse whoosh', 'whoosh': 'fast whoosh', 'boom': 'deep cinematic boom',
    'riser': 'riser tension', 'heart': 'soft heartbeat', 'shimmer': 'shimmer magic', 'drone': 'low drone ambience', 'fire': 'roaring fire whoosh',
    'wings': 'large bird wings flapping', 'chime': 'soft magic chime', 'coin': 'coin collect', 'tap': 'ui click', 'build': 'three hammer hits on wood', 'notif': 'phone notification ping',
}

def cues(path):
    js = "const vm=require('vm'),fs=require('fs');const c={Math};vm.createContext(c);" \
         f"vm.runInContext(fs.readFileSync('{os.path.abspath(path)}','utf8')+';this.__E={{sfx:EP.sfx,frames:EP.frames}};',c);process.stdout.write(JSON.stringify(c.__E))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

def take(dirn, name):
    f = os.path.join(dirn, name + '.wav')
    if not os.path.exists(f):
        subprocess.run(['earshot', 'make', ASK[name], '-o', f], check=True)
    y, sr = sf.read(f, dtype='float32', always_2d=True)
    y = y.mean(1)
    if sr != SR:
        import soxr; y = soxr.resample(y, sr, SR)
    return y / (np.abs(y).max() + 1e-9) * .5

def burner(dur, fire):
    n = int((dur + .5) * SR); t = np.arange(n) / SR; rng = np.random.default_rng(int(dur * 1000))
    roar = sosfilt(butter(4, [90, 2400], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n))
    hiss = sosfilt(butter(2, [2500, 7000], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n)) * .25
    rumble = sosfilt(butter(2, 70, 'lowpass', fs=SR, output='sos'), rng.standard_normal(n)) * 3
    flutter = 1 + .18 * np.sin(2 * np.pi * 13 * t) * np.sin(2 * np.pi * 3.1 * t)
    env = np.clip(t / .07, 0, 1) * np.clip((dur + .4 - t) / .4, 0, 1)
    y = (roar + hiss + rumble) * flutter * env
    y = y / (np.abs(y).max() + 1e-9) * .5
    y[:len(fire)] += fire[:n] * .6
    return y

def main():
    tl, dirn, out = sys.argv[1:4]
    os.makedirs(dirn, exist_ok=True)
    E = cues(tl); n = int(E['frames'] / FPS * SR) + SR
    mix = np.zeros((n, 2), np.float32); cache = {}
    for i, c in enumerate(E['sfx']):
        f, name, db = c[0], c[1], c[2]; o = c[3] if len(c) > 3 else {}
        if name == 'burner':
            y = burner(o.get('dur', 1.5), cache.setdefault('fire', take(dirn, 'fire')))
        else:
            y = cache.setdefault(name, take(dirn, name)).copy()
            if 'len' in o:
                L = int(o['len'] / FPS * SR); y = np.tile(y, L // len(y) + 1)[:L]
                fd = int(o.get('fade', 6) / FPS * SR); ramp = np.linspace(0, 1, fd); y[:fd] *= ramp; y[-fd:] *= ramp[::-1]
            if 'cut' in o:
                L = int(o['cut'] * SR); y = y[:L].copy(); fd = min(len(y), int(.08 * SR)); y[-fd:] *= np.linspace(1, 0, fd)
        y = y * 10 ** (db / 20)
        pan = .5 + (zlib.crc32(f"{name}{f}".encode()) % 100 / 100 - .5) * .5 if name not in ('boom', 'burner', 'thud', 'birds', 'wind', 'windsoft', 'gust', 'drone') else .5
        a = int(f / FPS * SR); b = min(n, a + len(y))
        mix[a:b, 0] += y[:b - a] * np.sqrt(1 - pan) * 1.41; mix[a:b, 1] += y[:b - a] * np.sqrt(pan) * 1.41
    sf.write(out, mix[:int(E['frames'] / FPS * SR)], SR, subtype='FLOAT')
    print('wrote', out, len(E['sfx']), 'cues')

main()
