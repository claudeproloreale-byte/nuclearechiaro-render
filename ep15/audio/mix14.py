# Puntata 14 — MIX di voce, effetti e musica (dalla revisione della v3). La musica sta SOTTO_VOCE dB sotto la voce
# (loudness integrata), scende di altri ABBASSA dB mentre si parla e risale un po' nelle pause; poi tutto a −16 LUFS.
# Tracce per l'app ai livelli del mix: t_voce.wav, t_effetti.wav, t_musica.wav.
import numpy as np, soundfile as sf, json, subprocess, re
from scipy.ndimage import uniform_filter1d
SOTTO_VOCE, ABBASSA, EFFETTI = 10.0, 3.0, -4.0   # v5: la musica non si sentiva (era 17 dB sotto la voce)
SR = 48000
def lufs(path):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
v, _ = sf.read('voice_fx.wav'); s, _ = sf.read('sfx.wav'); m, _ = sf.read('musica14.wav')
N = min(len(v), len(s), len(m)); v, s, m = v[:N], s[:N], m[:N]
V = np.stack([v, v], 1); S = s * 10 ** (EFFETTI / 20)
LV, LM = lufs('voice_fx.wav'), lufs('musica14.wav')
M = m * 10 ** ((LV - SOTTO_VOCE - LM) / 20)
# abbassamento sotto la voce: inviluppo dalle frasi
ph = json.load(open('phrases.json')); t = np.arange(N) / SR; on = np.zeros(N)
for _, a, b in ph: on[int(max(0, a - 0.15) * SR):int((b + 0.25) * SR)] = 1
on = uniform_filter1d(on, int(0.25 * SR))
M *= (10 ** (-ABBASSA / 20 * on))[:, None]
mix = V + S + M
sf.write('mix_pre.wav', mix, SR, subtype='PCM_24')
L = lufs('mix_pre.wav'); G = 10 ** ((-16 - L) / 20)
mix *= G; pk = np.abs(mix).max()
if pk > 0.89: mix *= 0.89 / pk; G *= 0.89 / pk
sf.write('mix14.wav', mix, SR, subtype='PCM_24')
sf.write('t_voce.wav', V * G, SR); sf.write('t_effetti.wav', S * G, SR); sf.write('t_musica.wav', M * G, SR)
print('voce %.1f LUFS, musica %.1f → %.1f LUFS; mix %.1f → −16 LUFS (picco %.1f dBFS)' % (LV, LM, LV - SOTTO_VOCE, L, 20 * np.log10(np.abs(mix).max())))
