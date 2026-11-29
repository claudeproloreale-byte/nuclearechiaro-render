# Puntata 7 — rilevamento delle frasi nella registrazione (come detect6.py): energia a finestre di 10 ms, soglia -50 dB,
# frasi più vicine di 0,35 s unite, scarti sotto 0,15 s. Scrive phrases_raw.json (29 frasi per p7-voce_2-mejorada-v2.mp3).
import soundfile as sf, numpy as np, json
a, sr = sf.read('voce_in.wav')
h = int(sr * 0.01); m = len(a) // h; r = 20 * np.log10(np.sqrt((a[:m * h].reshape(m, h) ** 2).mean(1)) + 1e-12)
on = r > -50; segs = []; i = 0
while i < m:
    if on[i]:
        j = i
        while j < m and on[j]: j += 1
        segs.append([i * 0.01, j * 0.01]); i = j
    else: i += 1
mg = []
for s, e in segs:
    if mg and s - mg[-1][1] < 0.35: mg[-1][1] = e
    else: mg.append([s, e])
mg = [[round(s, 2), round(e, 2)] for s, e in mg if e - s > 0.15]
json.dump(mg, open('phrases_raw.json', 'w')); print(len(mg), 'frasi')
