"""Voices for "From One Basket": every line of an episode (EP.lines in a timeline file) spoken by Kokoro-82M (kokoro-onnx),
one voice per character (CAST below), written as 48 kHz mono WAVs plus voice.json: for each line its length, a loudness
envelope per video frame (30 fps, 0..1) and its phonemes with their exact times (for the lip sync of the animated cast).
  python3 tools/marketing/series/tts.py <ep number | timeline .js> <models dir> <out dir>
<models dir> holds kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases, model-files-v1.0).
Needs: pip install kokoro-onnx soundfile numpy onnx (espeak-ng comes with espeakng-loader).
A line's `say` (if any) is what is spoken ("a hundred and twenty") and `text` what the subtitle shows ("120").

Phoneme timing: the Kokoro graph predicts a duration for every phoneme token before it renders the audio, but the
published ONNX file only outputs the audio. The first run writes kokoro-dur.onnx next to the model, the same graph with
that tensor ('/encoder/Clip_output_0', in units of 600 samples at 24 kHz) as a second output, so each phoneme's start
and end are exact rather than guessed from the loudness."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
# voice, language, base speed. Leo: young American male; Chloe: young American female; Victor: British, older, posh;
# Hezarfen: deep, warm, slow.
CAST = {
    'leo': ('am_puck', 'en-us', 1.0),
    'chloe': ('af_heart', 'en-us', 1.0),
    'victor': ('bm_george', 'en-gb', .94),
    'hez': ('am_onyx', 'en-us', .9),
    'mira': ('af_bella', 'en-us', 1.0),
}
FPS, SR, KSR, HOP = 30, 48000, 24000, 600

def lines(src):
    path = src if src.endswith('.js') else f'{HERE}/ep{src}.js'
    js = "const vm=require('vm'),fs=require('fs');const c={Math};vm.createContext(c);" \
         f"vm.runInContext(fs.readFileSync('{os.path.abspath(path)}','utf8')+';this.__L=EP.lines;',c);process.stdout.write(JSON.stringify(c.__L))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

def dur_model(models):
    """kokoro-v1.0.onnx with the per-phoneme durations as a second output (written once)."""
    out = os.path.join(models, 'kokoro-dur.onnx')
    if not os.path.exists(out):
        import onnx
        m = onnx.load(os.path.join(models, 'kokoro-v1.0.onnx'))
        m.graph.output.append(onnx.helper.make_tensor_value_info('/encoder/Clip_output_0', onnx.TensorProto.FLOAT, None))
        onnx.save(m, out)
    return ort.InferenceSession(out)

def speak(k, sess, text, voice, lang, speed):
    """audio (24 kHz) and [(phoneme, start s, end s)], the same synthesis kokoro_onnx's create() does."""
    ph = k.tokenizer.phonemize(text, lang)
    vocab = k.tokenizer.vocab
    ph = ''.join(c for c in ph if c in vocab)
    toks = k.tokenizer.tokenize(ph)
    assert len(toks) == len(ph)
    style = k.get_voice_style(voice)[len(toks)]
    audio, d = sess.run(None, {'tokens': [[0, *toks, 0]], 'style': style, 'speed': np.array([speed], dtype=np.float32)})
    d = d.ravel().astype(int)
    t, out = d[0] * HOP, []
    for c, n in zip(ph, d[1:-1]):
        out.append((c, t / KSR, (t + n * HOP) / KSR)); t += n * HOP
    return np.asarray(audio, dtype=np.float32), out

def main():
    ep, models, out = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    k = Kokoro(os.path.join(models, 'kokoro-v1.0.onnx'), os.path.join(models, 'voices-v1.0.bin'))
    sess = dur_model(models)
    meta = {}
    for ln in lines(ep):
        voice, lang, base = CAST[ln['who']]
        audio, phon = speak(k, sess, ln.get('say', ln['text']), voice, lang, base * ln.get('speed', 1))
        sr = KSR
        # trim the model's leading/trailing silence (keep 30 ms), then 48 kHz
        nz = np.where(np.abs(audio) > .01)[0]
        a0, a1 = max(0, nz[0] - int(.03 * sr)), min(len(audio), nz[-1] + int(.06 * sr))
        audio = audio[a0:a1]
        off, end = a0 / sr, (a1 - a0) / sr
        phon = [(c, round(max(0, s - off), 3), round(min(end, e - off), 3)) for c, s, e in phon if e - off > 0 and s - off < end]
        raw = os.path.join(out, ln['id'] + '-24k.wav'); wav = os.path.join(out, ln['id'] + '.wav')
        sf.write(raw, audio, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'aresample=48000:resampler=soxr', '-c:a', 'pcm_f32le', wav], check=True)
        os.remove(raw)
        y, _ = sf.read(wav, dtype='float32')
        hop = SR // FPS
        rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)])
        env = np.clip(rms / (np.percentile(rms, 90) + 1e-6), 0, 1.2) / 1.2
        meta[ln['id']] = {'dur': round(len(y) / SR, 3), 'frames': len(env), 'env': [round(float(v), 2) for v in env], 'ph': phon}
        print(f"{ln['id']:4s} {ln['who']:6s} {len(y) / SR:5.2f}s  at f{ln['at']} -> ends f{ln['at'] + len(env)}  {ln['text']}")
    json.dump(meta, open(os.path.join(out, 'voice.json'), 'w'))

main()
