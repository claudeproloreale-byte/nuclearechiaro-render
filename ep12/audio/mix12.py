# Puntata 12 — mix (standard dalla puntata 9: musica quasi impercettibile, MUSICA = -16 dB sopra i livelli base; mix a -16 LUFS).
# Stesso metodo di mix11.py. Tracce per l'app (t_voce, t_effetti, t_musica) ai livelli del mix.
import sfshim as sf, numpy as np, subprocess, json, re
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_fx.wav', '-af',
                'volume=9.5dB,alimiter=limit=0.7:level=false:attack=3:release=50', '-c:a', 'pcm_f32le', 'voice_lim.wav'], check=True)
v, sr = sf.read('voice_lim.wav'); m, _ = sf.read('music12.wav'); s, _ = sf.read('sfx12.wav'); N = len(m)
v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
db = lambda x: 10 ** (x / 20)
h = int(0.01 * sr); n = N // h; r = np.sqrt((v[:n * h].reshape(n, h) ** 2).mean(1)); act = (r > db(-38)).astype(float)
env = np.zeros(n); e = 0
for i in range(n):
    e += (act[i] - e) * (0.25 if act[i] > e else 0.035); env[i] = e
env = np.interp(np.arange(N) / sr, (np.arange(n) + 0.5) * 0.01, env)
t = np.arange(N) / sr
W = json.load(open('warp12.json'))
def w(tau):
    for (o0, n0), (o1, n1) in zip(W, W[1:]):
        if tau <= o1: return n0 + (n1 - n0) * (tau - o0) / (o1 - o0)
    return W[-1][1]
TF = w(85.3)
# v13 (richiesta dell'autore: «molto importante, una musica grave in sottofondo»): non più quasi impercettibile come dalla
# puntata 9. La musica sta SOTTO_VOCE dB sotto la voce (loudness integrata), scende di 4 dB quando si parla e sale alla fine.
def lufs(x):
    sf.write('tmp_l.wav', x, sr)
    o = subprocess.run(['ffmpeg', '-i', 'tmp_l.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
SOTTO_VOCE = 13.0
V = np.stack([v, v], 1); LV, LM = lufs(V), lufs(m)
BT = json.load(open('battute.json'))['video']; P0, P1 = BT['b10'][1], BT['b12'][0]   # v16: pausa prima dell'ultima battuta
pausa = np.clip((t - P0) / 0.8, 0, 1) * (t < P1)                                # musica più alta nella pausa
via = np.clip((P1 - 0.2 - t) / (P1 - 0.2 - (P0 + 1.2)), 0, 1) ** 1.5             # v19: pausa di 3 s, dopo 1,2 s sfuma   # v17: dopo 2,8 s sfuma fino a sparire prima dell'ultima frase
mg = db(LV - SOTTO_VOCE - LM) * db(-4.0 * env) * db(6.0 * pausa) * via
M = m * mg[:, None]; S = s * db(-3.5)
print('voce %.1f LUFS, musica %.1f LUFS -> %.1f' % (LV, LM, LV - SOTTO_VOCE))
sf.write('mix_pre.wav', M + S + V, sr, )
out = subprocess.run(['ffmpeg', '-i', 'mix_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])
G = db(-16.0 - L)
print('LUFS prima %.1f, guadagno %.1f dB' % (L, 20 * np.log10(G)))
sf.write('t_voce.wav', V * G, sr, ); sf.write('t_effetti.wav', S * G, sr, ); sf.write('t_musica.wav', M * G, sr, )
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mix_pre.wav', '-af',
                'volume=%.2fdB,alimiter=limit=0.84:level=false:attack=3:release=60' % (20 * np.log10(G)), '-c:a', 'pcm_s24le', 'mix12.wav'], check=True)
