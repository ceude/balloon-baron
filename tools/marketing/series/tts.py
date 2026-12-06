"""Voices for "From One Basket": every line of an episode (series/ep<n>.js, EP.lines) spoken by Kokoro-82M (kokoro-onnx),
one voice per character (CAST below), written as 48 kHz mono WAVs plus voice.json: each line's length and a mouth
envelope per video frame (30 fps, 0..1) that series.js uses for the lip flaps.
  python3 tools/marketing/series/tts.py <ep number> <models dir> <out dir>
<models dir> holds kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases, model-files-v1.0).
Needs: pip install kokoro-onnx soundfile numpy (espeak-ng comes with espeakng-loader).
A line's `say` (if any) is what is spoken ("a hundred and twenty") and `text` what the subtitle shows ("120")."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
# voice, language, base speed. Leo: young American male; Chloe: young American female; Victor: British, older, posh;
# Hezarfen: deep, warm, slow.
CAST = {
    'leo': ('am_puck', 'en-us', 1.0),
    'chloe': ('af_heart', 'en-us', 1.0),
    'victor': ('bm_george', 'en-gb', .94),
    'hez': ('am_onyx', 'en-us', .9),
}
FPS, SR = 30, 48000

def lines(ep):
    js = "const vm=require('vm'),fs=require('fs');const c={Math};vm.createContext(c);" \
         f"vm.runInContext(fs.readFileSync('{HERE}/ep{ep}.js','utf8')+';this.__L=EP.lines;',c);process.stdout.write(JSON.stringify(c.__L))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

def main():
    ep, models, out = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    k = Kokoro(os.path.join(models, 'kokoro-v1.0.onnx'), os.path.join(models, 'voices-v1.0.bin'))
    meta = {}
    for ln in lines(ep):
        voice, lang, base = CAST[ln['who']]
        audio, sr = k.create(ln.get('say', ln['text']), voice=voice, lang=lang, speed=base * ln.get('speed', 1))
        audio = np.asarray(audio, dtype=np.float32)
        # trim the model's leading/trailing silence (keep 30 ms), then 48 kHz
        nz = np.where(np.abs(audio) > .01)[0]
        a0, a1 = max(0, nz[0] - int(.03 * sr)), min(len(audio), nz[-1] + int(.06 * sr))
        audio = audio[a0:a1]
        raw = os.path.join(out, ln['id'] + '-24k.wav'); wav = os.path.join(out, ln['id'] + '.wav')
        sf.write(raw, audio, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'aresample=48000:resampler=soxr', '-c:a', 'pcm_f32le', wav], check=True)
        os.remove(raw)
        y, _ = sf.read(wav, dtype='float32')
        hop = SR // FPS
        rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)])
        env = np.clip(rms / (np.percentile(rms, 90) + 1e-6), 0, 1.2) / 1.2
        meta[ln['id']] = {'dur': round(len(y) / SR, 3), 'frames': len(env), 'env': [round(float(v), 2) for v in env]}
        print(f"{ln['id']:4s} {ln['who']:6s} {len(y) / SR:5.2f}s  at f{ln['at']} -> ends f{ln['at'] + len(env)}  {ln['text']}")
    json.dump(meta, open(os.path.join(out, 'voice.json'), 'w'))

main()
