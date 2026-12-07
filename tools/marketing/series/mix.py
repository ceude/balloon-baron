"""The sound of an episode of "From One Basket": the voices (tts.py) on top, the synthesised effects (the reels' sfx.js,
TIMELINE=ep<n>.js) underneath and ducked under every line, about -14 LUFS integrated with true peaks under -1 dBTP and
room left for the music the developer adds in Instagram. Muxed into the silent render (the video stream is copied).
  python3 tools/marketing/series/mix.py <ep number | timeline .js> <voice dir> <sfx wav> <silent mp4> <out mp4>
Writes <out>.wav next to the MP4 too, and prints the loudness of the result."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
SR, FPS = 48000, 30
TARGET, TP = -14.0, -1.5
# each character's voice chain (ffmpeg): low cut, light compression, a little presence; Victor a touch of air,
# Hezarfen a warmer low end
CHAIN = {
    'leo': 'highpass=f=90,equalizer=f=3200:t=q:w=1.2:g=2.5',
    'chloe': 'highpass=f=110,equalizer=f=3600:t=q:w=1.2:g=2',
    'victor': 'highpass=f=80,equalizer=f=5500:t=q:w=1:g=2.5',
    'hez': 'highpass=f=60,equalizer=f=180:t=q:w=1:g=2',
    'mira': 'highpass=f=110,equalizer=f=3400:t=q:w=1.2:g=2',
}
COMP = 'acompressor=threshold=-22dB:ratio=3:attack=4:release=90:makeup=2'

def lines(ep):
    path = os.path.abspath(ep if ep.endswith('.js') else f'{HERE}/ep{ep}.js')
    js = "const vm=require('vm'),fs=require('fs');const c={Math};vm.createContext(c);" \
         f"vm.runInContext(fs.readFileSync('{path}','utf8')+';this.__E={{lines:EP.lines,frames:EP.frames}};',c);process.stdout.write(JSON.stringify(c.__E))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

def loud(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = out[out.rfind('Summary:'):]
    get = lambda k: float(s.split(k)[1].split()[0])
    return get('I:'), get('Peak:'), get('LRA:')

def main():
    ep, vdir, sfxw, silent, out = sys.argv[1:6]
    E = lines(ep); n = round(E['frames'] / FPS * SR)
    sfx, sr = sf.read(sfxw, dtype='float32', always_2d=True); assert sr == SR
    sfx = np.pad(sfx, ((0, max(0, n - len(sfx))), (0, 0)))[:n]
    voice = np.zeros(n, np.float32)
    tmp = os.path.join(os.path.dirname(os.path.abspath(out)), '_v.wav')
    for ln in E['lines']:
        src = os.path.join(vdir, ln['id'] + '.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', f"{CHAIN[ln['who']]},{COMP}", '-c:a', 'pcm_f32le', tmp], check=True)
        y, _ = sf.read(tmp, dtype='float32')
        # every line to the same speech level (RMS of its voiced part), so no character is buried
        act = y[np.abs(y) > .02]; y = y * (.12 / (np.sqrt(np.mean(act ** 2)) + 1e-9)) * ln.get('gain', 1)
        a = round(ln['at'] / FPS * SR); voice[a:a + len(y)] += y[:max(0, n - a)]
    os.remove(tmp)
    # ducking: the effects drop about 8 dB under speech, with 60 ms attack and 350 ms release
    env = np.abs(voice); sm = np.zeros(n, np.float32); g = 0.0
    att, rel = np.exp(-1 / (.06 * SR)), np.exp(-1 / (.35 * SR))
    lvl = np.convolve(env, np.ones(960) / 960, 'same') > .01
    for i in range(n):
        tgt = 1.0 if lvl[i] else 0.0
        g = tgt + (g - tgt) * (att if tgt > g else rel); sm[i] = g
    duck = 1 - .6 * sm
    mix = sfx * duck[:, None] * .55 + voice[:, None]
    raw = out + '.raw.wav'; sf.write(raw, mix, SR, subtype='FLOAT')
    i0, _, _ = loud(raw)
    gain = TARGET - i0
    wav = out[:-4] + '.wav'
    # linear gain to the target, then a true-peak limiter at 4x (-1.5 dBFS ceiling)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af',
                    f'volume={gain:.2f}dB,aresample=192000,alimiter=limit={10 ** (TP / 20):.4f}:attack=1:release=50:level=false,aresample=48000',
                    '-c:a', 'pcm_f32le', wav], check=True)
    os.remove(raw)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
                    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest', out], check=True)
    print('mix: %.1f LUFS before, gain %.1f dB; result %s: I %.1f LUFS, true peak %.1f dBTP, LRA %.1f LU' % ((i0, gain, out) + loud(out)))

main()
