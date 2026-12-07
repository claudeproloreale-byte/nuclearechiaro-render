# Puntata 11 — mix (standard dalla puntata 9: musica quasi impercettibile, MUSICA = -16 dB sopra i livelli base; mix a -16 LUFS).
# Stesso metodo di mix10.py, senza il gancio sonoro. Tracce per l'app (t_voce, t_effetti, t_musica) ai livelli del mix.
import soundfile as sf, numpy as np, subprocess, json, re
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_fx.wav', '-af',
                'volume=9.5dB,alimiter=limit=0.7:level=false:attack=3:release=50', 'voice_lim.wav'], check=True)
v, sr = sf.read('voice_lim.wav'); m, _ = sf.read('music11.wav'); s, _ = sf.read('sfx11.wav'); N = len(m)
v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
db = lambda x: 10 ** (x / 20)
h = int(0.01 * sr); n = N // h; r = np.sqrt((v[:n * h].reshape(n, h) ** 2).mean(1)); act = (r > db(-38)).astype(float)
env = np.zeros(n); e = 0
for i in range(n):
    e += (act[i] - e) * (0.25 if act[i] > e else 0.035); env[i] = e
env = np.interp(np.arange(N) / sr, (np.arange(n) + 0.5) * 0.01, env)
t = np.arange(N) / sr
W = json.load(open('warp11.json'))
def w(tau):
    for (o0, n0), (o1, n1) in zip(W, W[1:]):
        if tau <= o1: return n0 + (n1 - n0) * (tau - o0) / (o1 - o0)
    return W[-1][1]
TF = w(76.2)
MUSICA = -16.0
mg = db(MUSICA) * db(-5.0) * db(-12.5) * db(-5.0 * env) * db(4.5 * np.clip((t - (TF - 0.6)) / 0.5, 0, 1))
M = m * mg[:, None]; S = s * db(-3.5); V = np.stack([v, v], 1)
sf.write('mix_pre.wav', M + S + V, sr, subtype='FLOAT')
out = subprocess.run(['ffmpeg', '-i', 'mix_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])
G = db(-16.0 - L)
print('LUFS prima %.1f, guadagno %.1f dB' % (L, 20 * np.log10(G)))
sf.write('t_voce.wav', V * G, sr, subtype='PCM_24'); sf.write('t_effetti.wav', S * G, sr, subtype='PCM_24'); sf.write('t_musica.wav', M * G, sr, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mix_pre.wav', '-af',
                'volume=%.2fdB,alimiter=limit=0.84:level=false:attack=3:release=60' % (20 * np.log10(G)), '-c:a', 'pcm_s24le', 'mix11.wav'], check=True)
