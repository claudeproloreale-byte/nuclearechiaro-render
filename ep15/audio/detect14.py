# Puntata 14 — frasi nella registrazione (p14-voce-enhanced-v2.mp3, registratore del 14/12/2026, pause di 1 s fra le battute).
# Per ogni battuta del file dei tempi (registratore.json): soglia -50 dB su finestre di 10 ms, pause < 0,25 s unite, pezzi < 0,1 s scartati
# e pezzi con livello medio sotto -40 dB (all'inizio della B1 c'è un fruscio a -52 dB: resta fuori). Uscita: phrases_raw.json = [[id battuta, inizio, fine], ...].
import soundfile as sf, numpy as np, json
a, sr = sf.read('voce_in.wav', dtype='float64'); R = json.load(open('registratore.json'))
h = int(sr * 0.01); m = len(a) // h; r = 20 * np.log10(np.sqrt((a[:m * h].reshape(m, h) ** 2).mean(1)) + 1e-12)
out = []
for b in R['battute']:
    i0, i1 = int(b['inizio'] * 100), int(b['fine'] * 100); on = r[i0:i1] > -50; segs = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            segs.append([(i0 + i) / 100, (i0 + j) / 100]); i = j
        else: i += 1
    mg = []
    for s, e in segs:
        if mg and s - mg[-1][1] < 0.25: mg[-1][1] = e
        else: mg.append([s, e])
    for s, e in mg:
        x = a[int(s * sr):int(e * sr)]
        if e - s > 0.1 and 20 * np.log10(np.sqrt((x ** 2).mean())) > -40: out.append([b['id'], round(s, 2), round(e, 2)])
# tagli chiesti dall'autore (nota sulla v5): nella B4 via «piena di idrogeno» (nella registrazione da 24,34 a 25,07 s,
# dopo la pausa della virgola a 24,18–24,32): la prima frase della B4 finisce dopo «acqua»
TAGLI = {('b4', 0): 24.20}
for (bid, n), fine in TAGLI.items():
    ks = [k for k, x in enumerate(out) if x[0] == bid]; out[ks[n]][2] = fine
json.dump(out, open('phrases_raw.json', 'w')); print(len(out)); [print(x) for x in out]
