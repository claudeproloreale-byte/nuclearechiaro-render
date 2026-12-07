# Puntata 11 — musica ed effetti sonori sintetizzati (strumenti del canale in strumenti11.py: 100 bpm, do maggiore, kalimba).
# Tempi delle scene (scaletta v1) convertiti con warp11.json. La musica standard è quasi impercettibile (mix11.py, -16 dB).
from strumenti11 import *

B = lambda k: k * BAR
def sezione(k, kind, ch, i):
    if kind == 'still': still(B(k), ch, 0.2)
    elif kind == 'calm': calm(B(k), ch, 0.28)
    elif kind == 'rise': rise(B(k), ch, 0.28, (0.6 + 0.1 * (i % 2), 0.9 + 0.1 * (i % 2)))
    elif kind == 'groove': groove(B(k), ch, mel=i % 2 == 1, drums=0.5)
SEZ = [(0.0, 'calm', ['C', 'G', 'Am', 'F']),             # B1–B2: le lampadine
       (13.0, 'still', ['Am', 'F', 'C', 'G']),           # B3: piscina, la torta
       (19.5, 'rise', ['Am', 'F', 'C', 'G']),            # B4–B5: l'impianto, la pressa
       (30.2, 'still', ['Dm', 'Am', 'F', 'Em']),         # B6: il vetro
       (35.2, 'calm', ['F', 'C', 'G', 'Am']),            # B7: i righelli del tempo
       (42.0, 'still', ['Am', 'F', 'Dm', 'G']),          # B8–B9: la Finlandia, giù nel pozzo
       (54.0, 'calm', ['C', 'G', 'Am', 'F']),            # B10–B11: la mappa
       (64.5, 'groove', ['C', 'G', 'Am', 'F'])]          # B12–B13: l'indovinello, i commenti
TF = w(76.2)
kend = int(TF / BAR)
for n, (ts, kind, chs) in enumerate(SEZ):
    k0 = int(round(w(ts) / BAR)); k1 = int(round(w(SEZ[n + 1][0]) / BAR)) if n + 1 < len(SEZ) else kend
    for i, k in enumerate(range(k0, k1)): sezione(k, kind, chs[i % len(chs)], i)
put(mus, TF, pad([48, 55, 60, 64, 67, 72], 0.5, 0.02, 1.4), 0.36)
for i, m in enumerate([60, 64, 67, 72, 76, 79, 84]): put(mus, TF + i * 0.035, kal(m, 1.6, 1.2), 0.28, pan=-0.5 + i * 0.16)
put(mus, TF, bass(36, 1.2), 0.45); put(mus, TF, kick(), 0.36)

# ---------------- effetti: uno discreto per evento visivo
def lampo(t0):
    put(sfx, t0 - 0.2, whoosh(0.4, 600, 2600, shape='rise'), 0.04); put(sfx, t0, chime(midi(91), 1.0), 0.035); put(sfx, t0 + 0.03, chime(midi(96), 0.8), 0.02)
def tonfo(t0, amp=0.1, pan=0.0):
    put(sfx, t0, lp(noise(0.3), 200) * np.exp(-tt(0.3) * 12), amp, pan); put(sfx, t0, bp(noise(0.08), 600, 1800) * np.exp(-tt(0.08) * 50), amp * 0.3, pan)
put(sfx, 0.05, chime(midi(88), 1.2), 0.03); put(sfx, 0.08, lp(noise(0.6), 900) * np.exp(-tt(0.6) * 6), 0.02)   # B1: la lampadina accesa (ronzio caldo)
put(sfx, w(3.35), whoosh(w(6.2) - w(3.35), 1400, 300), 0.04)                                                   # B2: zoom indietro
for i in range(3): put(sfx, w(6.4) + i * 0.12, kal(79 + 4 * i, 0.9, 1.2), 0.05, pan=-0.3 + 0.3 * i)              #   le frecce del riciclo
put(sfx, w(4.2), pop(420, 1050), 0.08, pan=-0.5)                                                               #   la bandiera
lampo(w(13.0))
put(sfx, w(13.6), pop(420, 1050), 0.1)                                                                         # B3: la torta
put(sfx, w(16.9), pop(1200, 700, 0.09), 0.08, pan=0.3)                                                          #   lo spicchio dei frammenti esce
lampo(w(19.5))
sweep(w(19.5), w(20.6) - w(19.5), 140, 110, 0.02)                                                              # B4: il carroponte cala l'elemento
for tc in [20.8, 21.2, 21.6, 22.0]: put(sfx, w(tc), bp(noise(0.06), 1500, 5000) * np.exp(-tt(0.06) * 70), 0.06); put(sfx, w(tc) + 0.02, lp(noise(0.08), 400) * np.exp(-tt(0.08) * 40), 0.08)   #   la cesoia
for k in range(4): put(sfx, w(20.8 + 0.4 * k) + 0.25, bp(noise(0.25), 400, 2500) * np.exp(-tt(0.25) * 14), 0.05)   #   splash
DW = w(24.4) - w(21.9); put(sfx, w(21.9), bp(noise(DW), 300, 1500) * np.sin(np.pi * tt(DW) / DW), 0.03)         #   l'acido che bolle
for i in range(3): put(sfx, w(23.5) + i * 0.15, chime(midi(76 + 3 * i), 0.9), 0.025, pan=-0.4 + 0.4 * i)        #   le tre colonne
for i in range(10): put(sfx, w(25.7 + i * 0.36), snap(), 0.04, pan=0.1)                                         # B5: la pressa
put(sfx, w(27.6), pop(420, 1050), 0.1)                                                                         #   la torta con le frecce
put(sfx, w(29.9), chime(midi(84), 1.0), 0.03)                                                                  #   la barretta piena
DW = w(33.3) - w(31.6); put(sfx, w(31.6), lp(noise(DW), 700) * np.minimum(1, tt(DW) / 0.3) * np.minimum(1, (DW - tt(DW)) / 0.3), 0.03)   # B6: la colata
put(sfx, w(33.9), lp(noise(0.12), 500) * np.exp(-tt(0.12) * 30), 0.1)                       #   il coperchio
for i in range(12): put(sfx, w(34.05) + i * 0.055, hp(noise(0.03), 4000) * np.exp(-tt(0.03) * 120), 0.03, pan=float(rng.uniform(-0.3, 0.3)))   #   la saldatura
put(sfx, w(35.4), pop(420, 1050), 0.1)                                                                         # B7: il pannello
sweep(w(37.4), w(41.2) - w(37.4), 300, 700, 0.015)                                                             #   i righelli si colorano
put(sfx, w(37.4) + 0.1 * (w(41.2) - w(37.4)), chime(midi(84), 1.0), 0.04, pan=0.2)                              #   il vetro diventa verde
put(sfx, w(41.2), chime(midi(79), 1.0), 0.03, pan=-0.2)                                                        #   il combustibile intero, in fondo
lampo(w(42.0))
put(sfx, w(42.2), lp(noise(w(44.5) - w(42.2)), 400) * np.sin(np.pi * tt(w(44.5) - w(42.2)) / (w(44.5) - w(42.2))), 0.02)   # B8: vento del nord
sweep(w(47.6), w(51.9) - w(47.6), 160, 90, 0.025)                                                              #   la gabbia scende
for i in range(6): put(sfx, w(48.2) + i * (w(51.6) - w(48.2)) / 6, chime(midi(67 - i), 0.5), 0.01)              #   le luci del pozzo
tonfo(w(51.9), 0.1)                          # B9: la gabbia arriva in fondo
sweep(w(52.6), w(53.3) - w(52.6), 120, 90, 0.02)                                                               #   il contenitore scende nel foro
put(sfx, w(53.2), lp(noise(0.8), 300) * np.sin(np.pi * tt(0.8) / 0.8), 0.04)                                   #   l'argilla
lampo(w(54.0))
for i in range(4): put(sfx, w(56.0) + i * 0.12, pop(500 + 60 * i, 900 + 60 * i, 0.08), 0.05, pan=-0.3)        # B10: gli archi partono
put(sfx, w(56.4), whoosh(w(58.9) - w(56.4), 500, 1500), 0.02)                                                  #   i contenitori viaggiano
put(sfx, w(59.9), whoosh(w(62.2) - w(59.9), 1500, 500), 0.02)                                                  # B11: il vetro torna
for i in range(14): put(sfx, w(61.4) + i * (w(62.6) - w(61.4)) / 14, pop(1600, 2600, 0.05), 0.02, pan=float(rng.uniform(-0.4, 0.4)))   #   i puntini
put(sfx, w(62.2), pop(420, 1050), 0.08)                                                                        #   il segnaposto
lampo(w(64.5))
put(sfx, w(65.2), pop(420, 1050), 0.1)                                                                         # B12: la lampadina
put(sfx, w(67.9), chime(midi(86), 1.0), 0.03)                                                                  #   il vetro
for i, tc in enumerate([69.2, 69.9, 70.6]): put(sfx, w(tc), pop(420 + 80 * i, 1050 + 80 * i), 0.1, pan=-0.5 + 0.5 * i)   #   bicchiere, secchio, vasca
put(sfx, w(72.6), pop(700, 1400, 0.08), 0.1, pan=0.6)                                                          # B13: la mascotte indica i commenti
put(sfx, w(76.2) - 0.2, pop(950, 320, 0.16), 0.2, pan=0.6)                                                     # la mascotte esce

ir = rng.standard_normal((int(1.1 * SR), 2)) * np.exp(-tt(1.1) * 5.5)[:, None]; ir = hp(ir.T, 300).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.22); sfx = verb(sfx, 0.18)
endf = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1)[:, None]
sf.write('music11.wav', mus * endf, SR, subtype='PCM_24'); sf.write('sfx11.wav', sfx * endf, SR, subtype='PCM_24')
print('picchi', np.abs(mus).max(), np.abs(sfx).max(), 'accordo finale', round(TF, 2))
