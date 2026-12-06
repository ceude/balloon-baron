#!/usr/bin/env python3
"""ASMR sound for the satisfying reel, made with earshot (github.com/Leonxlnx/earshot, CPU only).

  pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
  python3 tools/marketing/satisfying/sfx.py <out dir> [a b c]

Renders the kit (KIT) with `earshot make --spec`, places every event of EVENTS (frames of satisfying.js) so each
sound's loudest moment lands on its frame, over a soft low pad made into a seamless 20 s loop. Tails that run past
the end wrap around to the start, so the audio loops as seamlessly as the picture. No harsh hits: slices, soft thuds,
clinks, clicks, plucks and one deep stamp thunk. Normalised to about -14 LUFS, true peaks under -1 dBTP, and muxed
with <out>/silent/reel-<hook>.mp4 into <out>/reel-<hook>.mp4.
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf

SR, FPS, FRAMES = 48000, 30, 600
OUT = os.path.abspath(sys.argv[1])
HOOKS = sys.argv[2:] or ['a', 'b', 'c']
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
KITDIR = os.path.join(OUT, 'sfx', 'kit')

KIT = [('slice', 'knife/slice', 3), ('thud', 'thump/book', 3), ('soft', 'thump/soft', 3), ('air', 'whoosh/soft', 4), ('deep', 'whoosh/deep', 1),
       ('long', 'whoosh/long', 1), ('burner', 'fire/whoosh', 2), ('sweep', 'whoosh/sweep', 4), ('clink', 'tick/metal', 4), ('snap', 'knock/snap', 3),
       ('click', 'click/soft', 2), ('pop', 'pop/soft', 3), ('pluck', 'pop/pluck', 2), ('stamp', 'stamp/press', 1), ('thunk', 'thump/door', 1),
       ('low', 'boom/short', 1)]
PAD = ('pad', 'pad/warm')

def events():
    e = []
    # the cube: three cuts (blade glides in, slices down, the slice falls on the pile)
    for k, a in enumerate([8, 32, 56]):
        e += [(a - 4, 'air', -20, {'take': k + 1}), (a + 7, 'slice', -3, {'take': k + 1, 'st': -2 + k}), (a + 22, 'thud', -5, {'take': k + 1, 'st': -3}), (a + 22, 'soft', -9, {'take': k + 1})]
    # the camera's glides between stations
    for a, b in [(84, 96), (204, 216), (282, 294), (366, 378), (432, 444), (500, 512), (574, 600)]:
        e.append(((a + b) // 2, 'air', -17, {'st': -5}))
    # the balloon: cold air, the burner, standing up; then the stripes painted in one stroke
    e += [(100, 'deep', -16, {'at': 'start'}), (116, 'burner', -15, {'take': 1, 'at': 'start'}), (128, 'long', -16, {'at': 'start'}), (152, 'soft', -8, {'st': -5})]
    e += [(156 + round(i * 5.25), 'sweep', -11, {'take': i % 4 + 1, 'at': 'start', 'st': (i % 2) * 2 - 1}) for i in range(8)]
    # coins: one clink per coin, a little higher as each tower grows
    total, n = 9 + 15 + 23, 0
    for cnt in (9, 15, 23):
        for k in range(cnt):
            at = 218 + 54 * (n / (total - 1)) ** .72
            e.append((round(at), 'clink', -13, {'take': n % 4 + 1, 'st': -6 + k * .35, 'pan': (cnt - 15) / 30})); n += 1
    # town pieces snapping onto the grid
    e += [(round(304 + i * 6.4), 'snap', -6, {'take': i % 3 + 1, 'st': -2 + (i % 3)}) for i in range(9)]
    e += [(round(304 + i * 6.4), 'click', -16, {'take': i % 2 + 1}) for i in range(9)]
    # balloons lifting off in a wave
    e.append((384, 'burner', -16, {'take': 2, 'at': 'start'}))
    for c in range(4):
        for r in range(3):
            at = 384 + (c + (2 - r)) * 3.4
            e.append((round(at), 'pop', -14, {'take': (c + r) % 3 + 1, 'st': (c + (2 - r)) * 1.5}))
    # the night show lights up: a rising pentatonic pluck for each step (both sides of the heart at once)
    scale = [0, 2, 4, 7, 9]
    for d in range(18):
        st = scale[d % 5] + 12 * (d // 5) - 12
        e.append((round(452 + d * 2.5), 'pluck', -10, {'take': d % 2 + 1, 'st': st}))
    # the stamp: it drops in, a breath, then the deep soft thunk, and lifts away
    e += [(522, 'air', -16, {'st': -6}), (533, 'air', -18, {'st': -3, 'at': 'start'}), (540, 'stamp', 0), (540, 'thunk', -3), (540, 'low', -11), (548, 'air', -17, {'st': -4}), (553, 'click', -18)]
    return e

def make_kit():
    os.makedirs(KITDIR, exist_ok=True)
    spec = {'sounds': [dict(name=n, sound=s, **({'n': k} if k > 1 else {})) for n, s, k in KIT] + [{'name': PAD[0], 'sound': PAD[1], 'dur': 22}]}
    p = os.path.join(OUT, 'sfx', 'kit.json'); json.dump(spec, open(p, 'w'))
    subprocess.run(['earshot', 'make', '--spec', p, '-o', KITDIR], check=True)
    return json.load(open(os.path.join(KITDIR, 'manifest.json')))

def read(name):
    x, sr = sf.read(os.path.join(KITDIR, name + '.wav'), always_2d=True)
    if sr != SR:
        t = np.arange(int(len(x) * SR / sr)) * sr / SR
        x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    return x.astype(np.float32)

def pad_loop(n):
    """the pad made into a seamless loop of n samples: its tail crossfaded into its head, darkened"""
    x = read(PAD[0]); fade = SR * 2
    x = x[:n + fade] if len(x) >= n + fade else np.concatenate([x, x])[:n + fade]
    w = np.linspace(0, 1, fade)[:, None]
    loop = x[:n].copy(); loop[:fade] = x[:fade] * w + x[n:n + fade] * (1 - w)
    # a gentle one-pole low-pass (run twice around the loop so it has no seam)
    a = .06
    for c in range(2):
        y = loop[-1, c]
        for _ in range(2):
            col = loop[:, c]
            out = np.empty_like(col)
            for i in range(len(col)): y += a * (col[i] - y); out[i] = y
            loop[:, c] = out
    return loop

def mix(evs, snd):
    n = FRAMES * SR // FPS
    bus = np.zeros((n, 2), np.float32)
    for ev in evs:
        f, name, db = ev[:3]; o = ev[3] if len(ev) > 3 else {}
        takes = sorted(k for k in snd if k.rsplit('_', 1)[0] == name and k != name)
        take = o.get('take')
        x = snd[name] if name in snd else snd[takes[(take - 1) % len(takes) if take else f % len(takes)]]
        if o.get('st'):
            r = 2 ** (o['st'] / 12); t = np.arange(int(len(x) / r)) * r
            x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
        pan = o.get('pan', 0)
        x = x * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414 * 10 ** (db / 20)
        peak = 0 if o.get('at') == 'start' else int(np.argmax(np.abs(x).sum(1)))
        s = (int(f / FPS * SR) - peak) % n
        idx = (s + np.arange(len(x))) % n  # wrap tails around: the loop is seamless
        np.add.at(bus, idx, x)
    return bus

def loudnorm(src, dst):
    lim = 'aresample=192000,alimiter=limit=0.6:level=false:attack=3:release=120:asc=1:latency=1,aresample=48000'
    a = subprocess.run([FFMPEG, '-hide_banner', '-i', src, '-af', lim + ',loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(a[a.rindex('{'):a.rindex('}') + 1])
    f = (lim + f",loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
         f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', src, '-af', f, '-ar', '48000', dst], check=True)

def measure(path):
    a = subprocess.run([FFMPEG, '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = a[a.rindex('Summary'):]
    return float(tail.split('I:')[1].split('LUFS')[0]), float(tail.split('Peak:')[1].split('dBFS')[0])

def main():
    os.makedirs(os.path.join(OUT, 'sfx'), exist_ok=True)
    man = make_kit()
    lufs = {s['name']: s.get('lufs_max', -18) for s in man['sounds']}
    snd = {k: read(k) * 10 ** ((-18 - lufs[k]) / 20) for k in lufs if k != PAD[0]}
    n = FRAMES * SR // FPS
    pad = pad_loop(n); pad *= 10 ** (-27 / 20) / max(1e-6, np.sqrt((pad ** 2).mean()))
    bus = mix(events(), snd) + pad
    # processed as three copies end to end and cut from the middle, so the limiter has no seam at the loop point
    raw = os.path.join(OUT, 'sfx', 'reel-raw.wav'); sf.write(raw, np.concatenate([bus, bus, bus]), SR, subtype='FLOAT')
    tri = os.path.join(OUT, 'sfx', 'reel-x3.wav'); loudnorm(raw, tri)
    y, _ = sf.read(tri, always_2d=True)
    wav = os.path.join(OUT, 'sfx', 'reel.wav'); sf.write(wav, y[n:2 * n], SR, subtype='PCM_24')
    i, tp = measure(wav)
    print(f'sound: {i:.1f} LUFS, true peak {tp:.1f} dBTP')
    for h in HOOKS:  # the sound is the same for the three hooks
        subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', os.path.join(OUT, 'silent', f'reel-{h}.mp4'), '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', os.path.join(OUT, f'reel-{h}.mp4')], check=True)
        print('wrote', f'reel-{h}.mp4')

if __name__ == '__main__':
    main()
