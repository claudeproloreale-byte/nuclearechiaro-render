# Puntata 15, v8 — MIX a −16 LUFS (regola del canale), musica abbassata sotto la voce.
import json, re, subprocess, numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d
SR = 48000; SOTTO, ABB, EFF = 11.0, 3.5, -3.0
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
v, _ = sf.read('voice_fx.wav'); s, _ = sf.read('sfx.wav'); m, _ = sf.read('musica.wav'); N = min(len(v), len(s), len(m)); v, s, m = v[:N], s[:N], m[:N]; t = np.arange(N) / SR; on = np.zeros(N)
for _, a, b in json.load(open('voce.json'))['FR']: on[int(max(0, a - .1) * SR):int((b + .15) * SR)] = 1
on = uniform_filter1d(on, int(.22 * SR)); LV = lufs('voice_fx.wav'); M = m * 10 ** ((LV - SOTTO - lufs('musica.wav') - ABB * on) / 20)[:, None]; S = s * 10 ** ((EFF - 2.0 * on) / 20)[:, None]
sf.write('mix_pre.wav', np.stack([v, v], 1) + S + M, SR, subtype='PCM_24'); g = -16.0 - lufs('mix_pre.wav')
for _ in range(3):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mix_pre.wav', '-af', f'volume={g}dB,alimiter=limit=0.84:attack=3:release=60:level=false', '-c:a', 'pcm_s24le', 'mix.wav'], check=True); g += -16.0 - lufs('mix.wav')
print('mix', lufs('mix.wav'), 'voce', LV, 'durata', N / SR)
