#!/usr/bin/env python3
"""ASMR sound for the loop reel, made with earshot (github.com/Leonxlnx/earshot, CPU only).

  pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
  python3 tools/marketing/loop/sfx.py <out dir>

Renders the kit (KIT) with `earshot make --spec`, places the events of each two-second slice cycle of loop.js (the
stone sliding in, the blade's soft crunch-hiss through the sand, the slice tipping onto the belt with a soft thud and
a trickle of crumbs, the little burner puff as each balloon lifts) so each sound's loudest moment lands on its frame,
over a quiet room tone and a very low warm hum made into seamless 20 s loops. Tails past the end wrap around to the
start, and the limiter runs over three copies end to end, so the audio loops as seamlessly as the picture.
About -14 LUFS, true peaks under -1 dBTP; muxed with <out>/silent/loop.mp4 (and loop-b.mp4) into <out>/.
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf

SR, FPS, FRAMES = 48000, 30, 600
OUT = os.path.abspath(sys.argv[1])
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
KITDIR = os.path.join(OUT, 'sfx', 'kit')

KIT = [('slice', 'knife/slice', 3), ('crunch', 'step/snow', 4), ('grit', 'step/gravel', 3), ('hiss', 'whoosh/sweep', 3), ('air', 'whoosh/soft', 4),
       ('thud', 'thump/book', 3), ('soft', 'thump/soft', 3), ('tick', 'tock/wood', 4), ('puff', 'fire/whoosh', 2), ('pop', 'pop/soft', 3), ('slide', 'slide/sweep', 2)]
PAD = ('pad', 'pad/warm')
ROOM = ('room', 'room_tone/quiet')
P, K = 60, 10

def events():
    e = []
    for c in range(K):
        o = c * P
        e += [(o + 4, 'slide', -22, {'take': c % 2 + 1, 'st': -4, 'at': 'start'}),                       # the stone slides in
              (o + 18, 'air', -24, {'take': c % 4 + 1, 'st': -6, 'at': 'start'}),                          # the blade starts down
              (o + 19, 'hiss', -15, {'take': c % 3 + 1, 'st': -3, 'at': 'start'}),                         # soft hiss through the sand
              (o + 24, 'crunch', -13, {'take': c % 4 + 1, 'st': -6}), (o + 28, 'crunch', -15, {'take': (c + 2) % 4 + 1, 'st': -7}),
              (o + 26, 'slice', -9, {'take': c % 3 + 1, 'st': -4}), (o + 31, 'grit', -18, {'take': c % 3 + 1, 'st': -2}),
              (o + 36, 'air', -26, {'take': (c + 1) % 4 + 1, 'st': -3}),                                   # the blade lifts
              (o + 46, 'thud', -5, {'take': c % 3 + 1, 'st': -5}), (o + 46, 'soft', -9, {'take': c % 3 + 1, 'st': -2})]  # the slice lands
        e += [(o + 47 + k * 1.7, 'tick', -24 - k, {'take': (c + k) % 4 + 1, 'st': 4 + (k * 5) % 7, 'pan': ((k * 3) % 5 - 2) / 3}) for k in range(5)]  # crumbs
        e += [(o + 48, 'pop', -20, {'take': c % 3 + 1, 'st': -2}), (o + 49, 'puff', -17, {'take': c % 2 + 1, 'at': 'start'})]  # the balloon lifts
    return [(round(f), *rest) for f, *rest in e]

def make_kit():
    os.makedirs(KITDIR, exist_ok=True)
    spec = {'sounds': [dict(name=n, sound=s, **({'n': k} if k > 1 else {})) for n, s, k in KIT] + [{'name': PAD[0], 'sound': PAD[1], 'dur': 22}, {'name': ROOM[0], 'sound': ROOM[1], 'dur': 22}]}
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

def pad_loop(n, name):
    """a bed made into a seamless loop of n samples: its tail crossfaded into its head, darkened"""
    x = read(name); fade = SR * 2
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
    snd = {k: read(k) * 10 ** ((-18 - lufs[k]) / 20) for k in lufs if k not in (PAD[0], ROOM[0])}
    n = FRAMES * SR // FPS
    beds = 0
    for name, db in ((PAD[0], -36), (ROOM[0], -30)):
        b = pad_loop(n, name); beds = beds + b * 10 ** (db / 20) / max(1e-6, np.sqrt((b ** 2).mean()))
    bus = mix(events(), snd) + beds
    # processed as three copies end to end and cut from the middle, so the limiter has no seam at the loop point
    raw = os.path.join(OUT, 'sfx', 'reel-raw.wav'); sf.write(raw, np.concatenate([bus, bus, bus]), SR, subtype='FLOAT')
    tri = os.path.join(OUT, 'sfx', 'reel-x3.wav'); loudnorm(raw, tri)
    y, _ = sf.read(tri, always_2d=True)
    wav = os.path.join(OUT, 'sfx', 'reel.wav'); sf.write(wav, y[n:2 * n], SR, subtype='PCM_24')
    i, tp = measure(wav)
    print(f'sound: {i:.1f} LUFS, true peak {tp:.1f} dBTP')
    for name in ('loop', 'loop-b'):
        src = os.path.join(OUT, 'silent', f'{name}.mp4')
        if not os.path.exists(src): continue
        subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', src, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', os.path.join(OUT, f'{name}.mp4')], check=True)
        print('wrote', f'{name}.mp4')

if __name__ == '__main__':
    main()
