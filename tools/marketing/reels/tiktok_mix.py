"""Puts the presenter's voice on the TikTok (tiktok.js): voice on top, the effects (sfx.js's track) well under it, no
music (TikTok adds the sound), normalised to -14 LUFS with true peaks under -1 dBTP.
  python3 tools/marketing/reels/tiktok_mix.py <silent.mp4> <voice.wav> <sfx.wav> <out.mp4> [effects level, default 0.3]"""
import json, subprocess, sys
video, voice, sfx, out = sys.argv[1:5]
SFX = float(sys.argv[5]) if len(sys.argv) > 5 else .3  # the effects' level under the voice
mix = f'[1:a]aresample=48000,aformat=channel_layouts=stereo[v];[2:a]aresample=48000,volume={SFX}[s];[v][s]amix=inputs=2:normalize=0:duration=longest[m]'
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', video, '-i', voice, '-i', sfx, '-filter_complex', mix + ';[m]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]', '-map', '[o]', '-f', 'null', '-'], capture_output=True, text=True).stderr
meas = json.loads(m[m.rindex('{'):m.rindex('}') + 1]); gain = -14 - float(meas['input_i'])
print('measured', meas['input_i'], 'LUFS, gain', round(gain, 2), 'dB')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', voice, '-i', sfx, '-filter_complex',
                mix + f';[m]volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.79:attack=1:release=60:level=false,aresample=48000[o]',
                '-map', '0:v:0', '-map', '[o]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', out], check=True)
