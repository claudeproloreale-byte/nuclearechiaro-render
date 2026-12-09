# Puntata 12 — musica ed effetti sonori sintetizzati (strumenti del canale in strumenti12.py: 100 bpm, do maggiore, kalimba).
# Tempi delle scene (scaletta della v7, come nel codice video) convertiti con warp12.json. Tono serio: quasi tutta musica
# sospesa (still), tensione che sale dalla B6 al pulsante, silenzio dopo il coperchio, chiusura calma sul mappamondo.
# La musica standard è quasi impercettibile (mix12.py, -16 dB).
from strumenti12 import *

B = lambda k: k * BAR
def sezione(k, kind, ch, i):
    if kind == 'still': still(B(k), ch, 0.2)
    elif kind == 'calm': calm(B(k), ch, 0.26)
    elif kind == 'rise': rise(B(k), ch, 0.28, (0.6 + 0.1 * (i % 2), 0.9 + 0.1 * (i % 2)))
SEZ = [(0.0, 'still', ['Am', 'F', 'Dm', 'Em']),          # B1–B3: la notte, la turbina, il reattore
       (19.6, 'still', ['Dm', 'Am', 'F', 'Em']),         # B4: lo xeno
       (27.6, 'still', ['Am', 'F', 'C', 'G']),           # B5: le barre tolte
       (36.05, 'rise', ['Am', 'F', 'Dm', 'Em']),         # B6–B9: il test, l'effetto domino, il pulsante, la punta di grafite
       (54.6, None, None),                               # B10: dopo il salto del coperchio, silenzio
       (58.3, 'still', ['Dm', 'Am', 'F', 'Em']),         # B11–B12: la seconda esplosione, la grafite che brucia
       (70.1, 'still', ['Am', 'F', 'C', 'G']),           # B13: Pripyat
       (77.6, 'calm', ['F', 'C', 'G', 'Am'])]            # B14: il mappamondo, «Seguimi»
TF = w(85.3)
kend = int(TF / BAR)
for n, (ts, kind, chs) in enumerate(SEZ):
    if kind is None: continue
    k0 = int(round(w(ts) / BAR)); k1 = int(round(w(SEZ[n + 1][0]) / BAR)) if n + 1 < len(SEZ) else kend
    for i, k in enumerate(range(k0, k1)): sezione(k, kind, chs[i % len(chs)], i)
put(mus, TF, pad([45, 52, 57, 60, 64], 0.5, 0.02, 1.4), 0.32)                     # accordo finale (la minore)
for i, m in enumerate([57, 60, 64, 69, 72]): put(mus, TF + i * 0.04, kal(m, 1.6, 1.0), 0.24, pan=-0.4 + i * 0.2)
put(mus, TF, bass(33, 1.2), 0.4)

# ---------------- effetti: uno discreto per evento visivo
def lampo(t0):
    put(sfx, t0 - 0.2, whoosh(0.4, 600, 2600, shape='rise'), 0.04); put(sfx, t0, chime(midi(91), 1.0), 0.03); put(sfx, t0 + 0.03, chime(midi(96), 0.8), 0.018)
def tonfo(t0, amp=0.1, pan=0.0):
    put(sfx, t0, lp(noise(0.3), 200) * np.exp(-tt(0.3) * 12), amp, pan); put(sfx, t0, bp(noise(0.08), 600, 1800) * np.exp(-tt(0.08) * 50), amp * 0.3, pan)
def tasto(t0, amp=0.05, pan=0.0):   # tasto della macchina da scrivere
    put(sfx, t0, bp(noise(0.03), 1800, 6000) * np.exp(-tt(0.03) * 140), amp, pan); put(sfx, t0 + 0.004, lp(noise(0.05), 600) * np.exp(-tt(0.05) * 60), amp * 0.6, pan)
def fruscio(t0, dur, lo, hi, amp, att=0.4, rel=0.4):   # rumore che entra ed esce piano
    x = bp(noise(dur), lo, hi); u = tt(dur)
    put(sfx, t0, x * np.minimum(1, u / att) * np.minimum(1, (dur - u) / rel), amp)
# B1: notte, il titolo battuto a macchina (stessi tempi del titolo in primopiano12.js), la sala con l'orologio
fruscio(0.0, w(3.9), 150, 900, 0.015, 0.8, 0.8)
for i in range(9): tasto(w(0.05 + 0.95 * i / 9), 0.05, pan=-0.2 + 0.05 * i)
for i in range(25): tasto(w(1.15 + 1.95 * i / 25), 0.04, pan=-0.3 + 0.025 * i)
put(sfx, w(3.9), whoosh(0.35, 900, 300), 0.03)
put(sfx, w(4.2), chime(midi(81), 0.6), 0.02)                                                                   # l'orologio 1:20
# B2: la turbina, la corrente che va via, la turbina che rallenta
lampo(w(5.1))
sweep(w(5.3), w(7.0) - w(5.3), 110, 112, 0.018, shape=0.3)                                                     # ronzio della sala macchine
tonfo(w(7.0), 0.12); put(sfx, w(7.0), bp(noise(0.5), 2000, 6000) * np.exp(-tt(0.5) * 18), 0.03)                # la corrente va via
sweep(w(7.1), w(11.6) - w(7.1), 110, 55, 0.022)                                                                # la turbina rallenta
lampo(w(8.6))
# B3: le bolle e la lancetta (il confronto)
fruscio(w(15.0), w(19.4) - w(15.0), 400, 2200, 0.012)
sweep(w(16.6), w(18.2) - w(16.6), 300, 600, 0.012)
# B4: lo xeno
lampo(w(19.6))
for i in range(5): put(sfx, w(20.4 + 1.2 * i), pop(900, 500, 0.08), 0.03, pan=-0.4 + 0.2 * i)                # neutroni assorbiti
put(sfx, w(19.9), chime(midi(84), 1.2), 0.02)                                                                  # l'orologio corre
# B5: la potenza crolla, le barre tolte una alla volta, il contatore
lampo(w(27.6))
sweep(w(28.4), w(29.7) - w(28.4), 500, 160, 0.02)
for g in range(4): put(sfx, w(31.4 + g * 0.85), snap(), 0.05, pan=-0.3 + 0.2 * g); put(sfx, w(31.4 + g * 0.85) + 0.05, pop(600, 900, 0.06), 0.03)
# B6: 1:23, le pompe che rallentano, le bolle che aumentano
lampo(w(36.05)); put(sfx, w(36.4), chime(midi(81), 0.6), 0.02)                                                 # l'orologio 1:23
lampo(w(37.9))
sweep(w(38.0), w(39.6) - w(38.0), 180, 70, 0.025)                                                              # le pompe rallentano
fruscio(w(41.4), w(50.3) - w(41.4), 300, 2600, 0.016, 1.5, 0.3)                                                # ebollizione che cresce
# B7: l'effetto domino (l'anello gira sempre più veloce, il termometro sale)
sweep(w(41.95), w(42.8) - w(41.95), 200, 520, 0.014, shape=0.6)
# B8: il pulsante, le barre che scendono
lampo(w(43.1))
put(sfx, w(44.35), lp(noise(0.06), 900) * np.exp(-tt(0.06) * 60), 0.12); put(sfx, w(44.35), chime(midi(76), 0.7), 0.03)   # il pulsante
lampo(w(46.0))
sweep(w(46.3), w(49.8) - w(46.3), 140, 95, 0.02)                                                               # le barre scendono
# B9–B10: la punta di grafite, la potenza che va a fondo scala, il vapore, il coperchio
sweep(w(47.7), w(49.8) - w(47.7), 260, 340, 0.01)
sweep(w(50.4), w(51.6) - w(50.4), 200, 900, 0.025, shape=0.8)                                                  # potenza x100
fruscio(w(51.8), w(54.06) - w(51.8), 1500, 7000, 0.02, 0.5, 0.05)                                              # il canale si riempie di vapore
boom(w(54.6), 0.9)                                                                                             # il coperchio salta
for i in range(8): put(sfx, w(54.6) + 0.15 + i * 0.11, lp(noise(0.12), 700) * np.exp(-tt(0.12) * 30), 0.04, pan=float(rng.uniform(-0.6, 0.6)))   # detriti
# B11–B12: l'idrogeno, la seconda esplosione, la grafite che brucia, i dieci giorni
for i in range(10): put(sfx, w(58.6 + 0.28 * i), pop(1400, 2200, 0.05), 0.015, pan=float(rng.uniform(-0.4, 0.4)))   # bollicine d'idrogeno
lampo(w(61.5)); boom(w(61.55), 0.8, big=False)
put(sfx, w(61.6), lp(noise(w(65.0) - w(61.6)), 300) * np.exp(-tt(w(65.0) - w(61.6)) * 1.2), 0.05)            # eco lunga
fruscio(w(65.3), w(69.8) - w(65.3), 200, 1400, 0.012, 1.0, 1.0)                                                # la grafite che brucia
# B13: Pripyat, gli autobus, oggi
lampo(w(70.1))
fruscio(w(70.3), w(75.8) - w(70.3), 60, 300, 0.03, 0.8, 1.5)                                                   # motori degli autobus
sweep(w(76.1), w(77.4) - w(76.1), 300, 220, 0.008)                                                             # oggi
# B14: il mappamondo, la freccia verso «Segui»
lampo(w(77.6))
put(sfx, w(81.6), pop(700, 1400, 0.08), 0.08, pan=0.4)

ir = rng.standard_normal((int(1.1 * SR), 2)) * np.exp(-tt(1.1) * 5.5)[:, None]; ir = hp(ir.T, 300).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.22); sfx = verb(sfx, 0.18)
endf = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1)[:, None]
sf.write('music12.wav', mus * endf, SR); sf.write('sfx12.wav', sfx * endf, SR)
print('picchi', np.abs(mus).max(), np.abs(sfx).max(), 'accordo finale', round(TF, 2))
