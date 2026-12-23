# Puntata 15, v8 — MUSICA: strumenti e sezioni di musica14.py, forma nuova (più cinematografica, meno giocosa: niente temino al glockenspiel).
# 126 bpm agganciati al TUN-TUN della macchina (4,2 colpi al secondo).
import json, re, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; V = json.load(open('voce.json')); B, PAR, EXIT, END = V['B'], V['PAR'], V['EXIT'], V['END']; N = int(SR * (END + 0.05)); mus = np.zeros((N, 2)); rng = np.random.default_rng(1515)
BPM = 126; BEAT = 60 / BPM; BAR = 4 * BEAT; T0 = 0.25
src = open('musica14.py').read(); exec(src[src.index('def tt(d)'):src.index('# v5: i tempi qui sotto')]); exec(src[src.index('def env(n'):src.index('# ---- forma')])
k_ = lambda w: re.sub(r"[^a-zàèéìòù0-9']", '', w.lower())
def P(b, w, n=0): return [p for p in PAR if p[0] == b and k_(p[1]) == k_(w)][n][2]
tolta = P('B2', 'tolta'); uomo = P('B3', 'dei') + .12; dentro = P('B4', 'nucleo') + .28; folla = P('B7', 'Pochi'); segn = P('B9', 'Il'); st = B['B11'][0] - .5; ato = P('B13', 'ma')
def tensione(t0, t1, m=38, a=0.26): put(t0, archi([m, m + 7, m + 12], t1 - t0, min(1.2, (t1 - t0) / 3), 0.5), a)
tensione(0, B['B1'][1] + .4, 38, .30); sezione_pulsa(0.25, P('B1', 'NUCLEARE') - .3, ['Dm'], .7)
sezione_gioco(P('B2', 'vero'), tolta, ['Dm', 'Bb', 'F', 'C'], melodia=False, amp=.8); tensione(tolta, B['B2'][1] + .5, 38, .30)
sezione_gioco(B['B3'][0], uomo - .5, ['Dm', 'Bb'], melodia=False, amp=.7); put(uomo - 1.2, salita(1.2), .08)
sezione_meraviglia(uomo, dentro, ['F', 'Am', 'Bb', 'C'], 1.0); put(dentro - .8, salita(.8), .06); sezione_meraviglia(dentro, B['B7'][0], ['Dm', 'Bb', 'F', 'C'], .95)
M = P('B7', 'magnete') + .6; sezione_pulsa(B['B7'][0], folla, ['Dm', 'Bb', 'F', 'C'], 1.0); sezione_meraviglia(folla, B['B8'][0] + .4, ['Bb', 'C'], 1.0); put(P('B8', "un'onda") - 1.1, salita(1.2), .07)
sezione_pulsa(B['B8'][0] + .4, segn, ['Dm', 'Bb', 'C'], .95); put(segn - 1.1, salita(1.1), .08); sezione_meraviglia(segn, st, ['F', 'C', 'Dm', 'Bb'], 1.15)
for tb in battute(st, B['B11'][1] + .3):
    put(tb, basso(mtof(38)), .5); put(tb + 2 * BEAT, basso(mtof(38)), .4); [put(tb + b * BEAT / 2, spazzola(), .05, .4) for b in range(8)]
sezione_pulsa(B['B12'][0], B['B13'][0] - .2, ['Dm', 'Bb', 'C'], .85); tensione(B['B13'][0] - .3, ato + 1.0, 38, .28); put(ato - .1, salita(1.3), .06)
sezione_meraviglia(ato + 1.0, B['B14'][0], ['F', 'Bb', 'C'], 1.1); sezione_pulsa(B['B14'][0], EXIT, ['F', 'C'], .8); sezione_meraviglia(B['B14'][0], EXIT, ['F', 'C'], .7)
put(EXIT - .3, archi([50, 57, 62], END - EXIT + .5, .15, .5), .28)   # chiude in re minore, lo stesso accordo dell'inizio: il video può ripartire
mus *= np.clip((END - np.arange(N) / SR) / 0.25, 0, 1)[:, None]; mus /= np.abs(mus).max() + 1e-9; sf.write('musica.wav', mus * .7, SR, subtype='PCM_24')
