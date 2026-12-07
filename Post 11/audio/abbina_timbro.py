# Puntata 11 — metodo alternativo (05/12/2026): abbinamento spettrale completo. Si misura lo spettro medio a lungo termine
# delle frasi di B1–B2 (registrate dopo) e del resto, si costruisce un filtro FIR a fase lineare con la differenza
# (smussata a 1/3 d'ottava, limitata a ±6 dB, 70 Hz–12 kHz) e lo si applica a B1–B2, che così prendono il timbro del resto.
# Poi la B3 più veloce del 6% e il raccordo di tono della C (1 semitono che torna normale in 2,5 s), senza altra equalizzazione.
import numpy as np, soundfile as sf, json, subprocess
from scipy.signal import welch, firwin2, fftconvolve
a, sr = sf.read('voce_in_orig.wav'); PH = json.load(open('phrases_raw_orig.json'))
cat = lambda idx: np.concatenate([a[int(s * sr):int(e * sr)] for s, e in [PH[i] for i in idx]])
f, P1 = welch(cat([0, 1, 2]), sr, nperseg=8192); _, P2 = welch(cat(range(3, 21)), sr, nperseg=8192)
d = 10 * np.log10(P2 + 1e-20) - 10 * np.log10(P1 + 1e-20)
sm = np.array([d[(f >= fc / 2 ** (1 / 6)) & (f <= fc * 2 ** (1 / 6))].mean() if fc > 20 else 0 for fc in f])
sm -= np.average(sm[(f > 200) & (f < 4000)])                 # solo il colore, non il volume
sm = np.clip(sm, -6, 6); sm[(f < 70) | (f > 12000)] = 0
H = 10 ** (sm / 20); h = firwin2(2049, f / (sr / 2), H)
y = fftconvolve(a, h, mode='same')
t = np.arange(len(a)) / sr; m = np.clip((10.6 - t) / 0.3, 0, 1)
out = a * (1 - m) + y * m
sf.write('voce_in_abbinata.wav', out, sr, subtype='PCM_24')
for lo, hi in [(80, 150), (150, 300), (300, 600), (600, 1200), (1200, 2500), (2500, 5000), (5000, 10000)]:
    k = (f >= lo) & (f < hi); print(lo, hi, 'correzione %.1f dB' % sm[k].mean())
