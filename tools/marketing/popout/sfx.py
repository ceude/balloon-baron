#!/usr/bin/env python3
"""Sound effects for the pop-out reel, made with earshot (github.com/Leonxlnx/earshot, CPU only).

  pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
  python3 tools/marketing/popout/sfx.py <out dir> [a b c]

1. renders the kit (KIT below) with `earshot make --spec` into <out>/sfx/kit (several takes of anything repeated);
2. places every event of EVENTS (frame numbers of popout.js's 120 BPM timeline: one beat = 15 frames) so that each
   sound's loudest moment lands on its frame, mixes 48 kHz stereo;
3. normalises to about -14 LUFS with true peaks under -1 dBTP (ffmpeg loudnorm, two passes), leaving headroom for
   the music the developer adds in Instagram;
4. muxes <out>/silent/reel-<hook>.mp4 with it (video copied) into <out>/reel-<hook>.mp4.
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf

SR, FPS = 48000, 30
OUT = os.path.abspath(sys.argv[1])
HOOKS = sys.argv[2:] or ['a', 'b', 'c']
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
KITDIR = os.path.join(OUT, 'sfx', 'kit')

KIT = [  # name, earshot design, takes
    ('whip', 'whoosh/fast', 4), ('whipbig', 'whoosh_big/cape', 1), ('hit', 'slam/title', 3), ('boom', 'boom/deep', 1),
    ('wide', 'boom/wide', 1), ('sub', 'cut_hit/sub', 2), ('pop', 'pop/pluck', 6), ('bloop', 'pro_pop/bloop', 4),
    ('burner', 'fire/whoosh', 2), ('coins', 'coins/handful', 3), ('coin', 'coin/bright', 3), ('register', 'cash_register/open', 1),
    ('cheer', 'crowd/cheer', 1), ('applause', 'applause/audience', 1), ('stamp', 'stamp/press', 1), ('slam', 'impact/slam', 1),
    ('riser', 'riser/build', 1), ('rev', 'reverse_swell/cymbal', 1), ('sparkle', 'sparkle/burst', 3), ('shine', 'shine/sweep', 1),
    ('fanfare', 'win/fanfare', 1), ('zip', 'pro_zip/up', 3), ('tick', 'tick/metal', 4), ('thump', 'thump/appear', 4),
    ('firework', 'explosion/small', 3), ('kick', 'kick/punch', 2), ('chime', 'purchase/chime', 1),
]

def B(n): return round(n * 15)

# ---- the events: (frame, sound, dB, options) ; options: st (semitones), pan (-1..1), at ('peak' | 'start'), take ----
def body():
    e = []
    hit = lambda f, g=0: e.extend([(f, 'hit', g), (f, 'sub', g - 3), (f, 'kick', g - 2)])
    # ONE (60): the whip from the hook lands, the hero balloon leaves the screen on the beat
    hit(60, -2); e += [(75, 'burner', -4, {'take': 1}), (75, 'pop', -4), (76, 'sparkle', -9)]
    # 10 (90): a pop and a counter tick for each balloon, rising in pitch
    hit(90, 0)
    for i in range(10): f = 90 + round(i * 2.1); e += [(f, 'pop', -6, {'st': i, 'pan': (i % 3 - 1) * .5}), (f, 'tick', -16, {'st': i * .5})]
    # passengers and cash (120)
    e += [(120, 'whip', -3, {'take': 2}), (120, 'rev', -10)]; hit(120, -2)
    e += [(123, 'coins', -6, {'take': 1, 'pan': -.3}), (129, 'coins', -7, {'take': 2, 'pan': .3}), (135, 'coins', -8, {'take': 3}), (134, 'bloop', -6), (124, 'cheer', -14, {'at': 'start'})]
    e += [(f, 'tick', -18, {'st': k * .4}) for k, f in enumerate(range(122, 146, 3))]
    # the town rises (150)
    e += [(150, 'whip', -4, {'take': 3}), (150, 'sub', -2), (150, 'kick', -2)]
    for i in range(0, 26, 2): e.append((153 + round(i * .62), 'thump', -8 + (i % 3), {'st': -3 + (i % 4), 'pan': ((i * 7) % 5 - 2) / 3}))
    e += [(160, 'burner', -9, {'take': 2}), (158, 'bloop', -8), (162, 'bloop', -8, {'st': 3})]
    # BARON (180)
    e += [(180, 'riser', -8), (180, 'boom', 0), (182, 'fanfare', -6, {'at': 'start'}), (182, 'sparkle', -6), (189, 'sparkle', -8, {'take': 2})]; hit(180, 1)
    e += [(183 + round(i * 1.9), 'bloop', -5, {'st': i * 2}) for i in range(5)]
    # HOLDING (210)
    e += [(210, 'whip', -3, {'take': 4})]; hit(210, -1)
    e += [(212, 'coins', -5, {'take': 1, 'pan': -.4}), (216, 'coins', -5, {'take': 3, 'pan': .4}), (221, 'coins', -6, {'take': 2}), (226, 'coins', -7, {'take': 1})]
    e += [(214, 'coin', -8), (232, 'register', -9)]
    # WORLD (240): pins pop, routes zip out
    e += [(240, 'whip', -3, {'take': 1}), (240, 'rev', -10)]; hit(240, -1)
    for i in range(5):
        f = 241 + round(i * 1.6); e.append((f, 'bloop', -4, {'st': i * 2, 'pan': (i - 2) / 3}))
        if i: e.append((f, 'zip', -10, {'take': i % 3 + 1, 'at': 'start'}))
    # cities (255..)
    for k, f in enumerate([255, 263, 270, 278]): e += [(f, 'whip', -6, {'take': k % 4 + 1}), (f, 'kick', -2), (f, 'hit', -6), (f + 1, 'pop', -8, {'st': k * 2})]
    # 164 (285)
    e += [(285, 'riser', -6), (285, 'whip', -3, {'take': 2}), (285, 'wide', -4)]; hit(285, 1)
    for i in range(18): e.append((285 + round(i * .9), 'pop', -9, {'st': (i % 8), 'pan': ((i * 5) % 7 - 3) / 4}))
    e += [(f, 'tick', -16, {'st': k * .3}) for k, f in enumerate(range(286, 304, 2))] + [(303, 'coin', -6)]
    # night show (315)
    e += [(315, 'boom', -6), (315, 'sub', -6), (322, 'burner', -5, {'take': 2}), (322, 'cheer', -9, {'at': 'start'})]
    for k, f in enumerate([330, 337, 345, 352, 360, 367]): e.append((f, 'firework', -9, {'take': k % 3 + 1, 'pan': ((k * 3) % 5 - 2) / 3}))
    # WORLD BARON (345)
    e += [(345, 'wide', -1), (345, 'chime', -6, {'at': 'start'}), (346, 'shine', 2), (348, 'cheer', -7, {'at': 'start'})]; hit(345, 2)
    e += [(348, 'bloop', -4)]
    # the push into the screen (375..405) and the product page
    e += [(378, 'whipbig', -2), (405, 'kick', -3), (405, 'sparkle', -9), (407, 'bloop', -6)]
    e += [(420, 'riser', -7)]
    # the stamp (420)
    e += [(420, 'stamp', 3), (420, 'slam', 0), (420, 'boom', 0), (420, 'sub', -1), (420, 'hit', -3), (424, 'applause', -10, {'at': 'start'}), (425, 'bloop', -6)]
    return e

HOOK_EVENTS = {
    'a': [(0, 'hit', -1), (0, 'sub', -3), (0, 'burner', -4, {'take': 1, 'at': 'start'}), (2, 'sparkle', -10), (5, 'bloop', -5), (9, 'bloop', -5, {'st': 3}),
          (30, 'riser', -7), (30, 'wide', 0), (30, 'hit', 0), (30, 'kick', -1)] + [(30 + round(i * .9), 'pop', -9, {'st': i % 7, 'pan': ((i * 5) % 7 - 3) / 4}) for i in range(14)]
         + [(32, 'bloop', -4), (36, 'hit', -4), (40, 'cheer', -12, {'at': 'start'}), (58, 'whip', -2, {'take': 1})],
    'b': [(0, 'hit', -2), (0, 'sub', -4), (0, 'firework', -8, {'take': 1}), (10, 'firework', -10, {'take': 2, 'pan': .4}), (20, 'firework', -9, {'take': 3, 'pan': -.4}),
          (0, 'cheer', -13, {'at': 'start'}), (3, 'sparkle', -10), (30, 'boom', 0), (30, 'hit', -1), (30, 'kick', -1), (34, 'bloop', -4)]
         + [(31 + i * 2, 'thump', -4, {'st': -2 + (i % 4)}) for i in range(10)] + [(58, 'whip', -2, {'take': 3})],
    'c': [(0, 'hit', -2), (0, 'sub', -4), (0, 'burner', -7, {'take': 1, 'at': 'start'})] + [(i * 2, 'thump', -5, {'st': -2 + (i % 4)}) for i in range(6)]
         + [(14, 'bloop', -5), (16, 'zip', -8, {'take': 1, 'at': 'start'}), (30, 'riser', -7), (30, 'boom', 0), (30, 'hit', 0), (30, 'kick', -1)]
         + [(30 + round(i * 1.1), 'pop', -9, {'st': i % 7, 'pan': ((i * 5) % 7 - 3) / 4}) for i in range(12)] + [(31, 'sparkle', -8), (58, 'whip', -2, {'take': 2})],
}

def make_kit():
    os.makedirs(KITDIR, exist_ok=True)
    spec = {'sounds': [dict(name=n, sound=s, **({'n': k} if k > 1 else {})) for n, s, k in KIT]}
    p = os.path.join(OUT, 'sfx', 'kit.json'); json.dump(spec, open(p, 'w'))
    subprocess.run(['earshot', 'make', '--spec', p, '-o', KITDIR], check=True)
    return json.load(open(os.path.join(KITDIR, 'manifest.json')))

def load(manifest):
    lufs = {s['name']: s.get('lufs_max', -18) for s in manifest['sounds']}
    snd = {}
    for name in lufs:
        x, sr = sf.read(os.path.join(KITDIR, name + '.wav'), always_2d=True)
        if sr != SR:
            t = np.arange(int(len(x) * SR / sr)) * sr / SR
            x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1)
        if x.shape[1] == 1: x = np.repeat(x, 2, 1)
        x = x * 10 ** ((-18 - lufs[name]) / 20)  # every sound at the same loudness before the event's gain
        snd[name] = x.astype(np.float32)
    return snd

def mix(events, frames, snd):
    n = int(frames / FPS * SR) + SR
    bus = np.zeros((n, 2), np.float32)
    for ev in events:
        f, name, db = ev[:3]; o = ev[3] if len(ev) > 3 else {}
        take = o.get('take')
        takes = sorted(k for k in snd if k.rsplit('_', 1)[0] == name and k != name)
        x = snd[name] if name in snd else snd[takes[(take - 1) % len(takes) if take else f % len(takes)]]
        if o.get('st'):
            r = 2 ** (o['st'] / 12); t = np.arange(int(len(x) / r)) * r
            x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
        pan = o.get('pan', 0)
        x = x * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414 * 10 ** (db / 20)
        peak = 0 if o.get('at') == 'start' else int(np.argmax(np.abs(x).sum(1)))
        s = int(f / FPS * SR) - peak
        if s < 0: x = x[-s:]; s = 0
        e = min(n, s + len(x)); bus[s:e] += x[:e - s]
    return bus[:int(frames / FPS * SR)]

def loudnorm(src, dst):
    lim = 'aresample=192000,alimiter=limit=0.6:level=false:attack=2:release=80:asc=1,aresample=48000'  # 4x oversampled peak limiter first
    a = subprocess.run([FFMPEG, '-hide_banner', '-i', src, '-af', lim + ',loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(a[a.rindex('{'):a.rindex('}') + 1])
    f = (lim + f",loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
         f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', src, '-af', f, '-ar', '48000', dst], check=True)

def measure(path):
    a = subprocess.run([FFMPEG, '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = a[a.rindex('Summary'):]
    i = float(tail.split('I:')[1].split('LUFS')[0]); tp = float(tail.split('Peak:')[1].split('dBFS')[0])
    return i, tp

def main():
    os.makedirs(os.path.join(OUT, 'sfx'), exist_ok=True)
    snd = load(make_kit())
    for h in HOOKS:
        video = os.path.join(OUT, 'silent', f'reel-{h}.mp4')
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout)
        frames = round(dur * FPS)
        bus = mix(HOOK_EVENTS[h] + body(), frames, snd)
        raw = os.path.join(OUT, 'sfx', f'reel-{h}-raw.wav'); sf.write(raw, bus, SR, subtype='FLOAT')
        wav = os.path.join(OUT, 'sfx', f'reel-{h}.wav'); loudnorm(raw, wav)
        i, tp = measure(wav)
        subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                        '-ar', '48000', '-shortest', '-movflags', '+faststart', os.path.join(OUT, f'reel-{h}.mp4')], check=True)
        print(f'reel-{h}: {i:.1f} LUFS, true peak {tp:.1f} dBTP')

if __name__ == '__main__':
    main()
