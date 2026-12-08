# Puntata 10 — musica ed effetti sonori sintetizzati (strumenti del canale in strumenti10.py: 100 bpm, do maggiore, kalimba).
# Tempi "di scaletta" convertiti con warp10.json. La musica standard è quasi impercettibile (mix10.py, -16 dB come la puntata 9);
# il gancio sonoro della B1 (prove A–D) sta in gancio10.py.
from strumenti10 import *

B = lambda k: k * BAR
def sezione(k, kind, ch, i):
    if kind == 'still': still(B(k), ch, 0.2)
    elif kind == 'calm': calm(B(k), ch, 0.28)
    elif kind == 'rise': rise(B(k), ch, 0.28, (0.6 + 0.1 * (i % 2), 0.9 + 0.1 * (i % 2)))
    elif kind == 'groove': groove(B(k), ch, mel=i % 2 == 1, drums=0.5)
SEZ = [(0.0, 'still', ['Am', 'F']),                      # B1: il DNA si rompe (sotto il gancio)
       (4.2, 'calm', ['C', 'G', 'Am', 'F']),             # B2: le cellule riparano
       (8.7, 'rise', ['Am', 'F']),                       # B3: la domanda, zoom indietro
       (12.7, 'still', ['Am', 'F', 'C', 'G']),           # B4: il proiettile
       (22.2, 'still', ['Dm', 'Am', 'F', 'Em']),         # B5: la tempesta, il peso
       (29.7, 'still', ['Am', 'F']),                     # B6: la riparazione sbagliata
       (36.2, 'calm', ['F', 'C', 'G', 'Am']),            # B7: l'asta delle dosi
       (43.7, 'still', ['Am', 'F', 'Dm', 'G']),          # B8: le scorie fresche
       (50.7, 'calm', ['C', 'G', 'Am', 'F']),            # B9: distanza e schermo
       (55.7, 'calm', ['F', 'C', 'G', 'Am']),            # B10: la buona notizia
       (63.2, 'groove', ['C', 'G', 'Am', 'F'])]          # B11–B12: l'indovinello, i commenti
TF = w(72.7)
kend = int(TF / BAR)
for n, (ts, kind, chs) in enumerate(SEZ):
    k0 = int(round(w(ts) / BAR)); k1 = int(round(w(SEZ[n + 1][0]) / BAR)) if n + 1 < len(SEZ) else kend
    for i, k in enumerate(range(k0, k1)): sezione(k, kind, chs[i % len(chs)], i)
# la mascotte esce: accordo finale
put(mus, TF, pad([48, 55, 60, 64, 67, 72], 0.5, 0.02, 1.4), 0.36)
for i, m in enumerate([60, 64, 67, 72, 76, 79, 84]): put(mus, TF + i * 0.035, kal(m, 1.6, 1.2), 0.28, pan=-0.5 + i * 0.16)
put(mus, TF, bass(36, 1.2), 0.45); put(mus, TF, kick(), 0.36)

# ---------------- effetti sonori: uno discreto per evento visivo (tempi di scaletta -> reali)
def lampo(t0):   # passaggio di mondo con il lampo chiaro
    put(sfx, t0 - 0.2, whoosh(0.4, 600, 2600, shape='rise'), 0.04); put(sfx, t0, chime(midi(91), 1.0), 0.035); put(sfx, t0 + 0.03, chime(midi(96), 0.8), 0.02)
# suono della rottura del DNA (nota dell'autore del 04/12: da cambiare, più opzioni). Si sceglie con CREPA=0..4 (0 = quello di prima).
import os
CREPA = int(os.environ.get('CREPA', '4'))   # scelta dell'autore del 04/12: 4 «Cristallo»
def crepa(t0, amp=0.05, pan=0.0):   # il filamento si spezza
    if CREPA == 1:     # «Scintilla»: tre scatti elettrici ravvicinati e un piccolo zap che scende
        for j, dt in enumerate([0, 0.012, 0.027]): put(sfx, t0 + dt, hp(noise(0.008), 3500) * np.exp(-tt(0.008) * 400), amp * (1.0 - 0.25 * j), pan)
        t_ = tt(0.06); f_ = 2200 * (500 / 2200) ** (t_ / 0.06); put(sfx, t0, fade(np.sign(np.sin(2 * np.pi * np.cumsum(f_) / SR)) * np.exp(-t_ * 45), 0.001, 0.01), amp * 0.18, pan)
    elif CREPA == 2:   # «Schiocco»: rametto che si spezza, secco, con un piccolo colpo basso
        put(sfx, t0, bp(noise(0.03), 900, 3200) * np.exp(-tt(0.03) * 160), amp * 1.4, pan); put(sfx, t0 + 0.008, bp(noise(0.02), 1500, 4000) * np.exp(-tt(0.02) * 200), amp * 0.8, pan)
        put(sfx, t0, np.sin(2 * np.pi * 150 * tt(0.05)) * np.exp(-tt(0.05) * 70), amp * 0.6, pan)
    elif CREPA == 3:   # «Pop»: bollicina che scoppia, morbida e da cartone
        t_ = tt(0.05); f_ = 350 * (1100 / 350) ** (t_ / 0.05); put(sfx, t0, fade(np.sin(2 * np.pi * np.cumsum(f_) / SR) * np.sin(np.pi * t_ / 0.05), 0.001, 0.005), amp * 0.9, pan)
        put(sfx, t0 + 0.045, hp(noise(0.01), 2000) * np.exp(-tt(0.01) * 300), amp * 0.4, pan)
    elif CREPA == 4:   # «Cristallo»: crepa nel ghiaccio, scatto chiaro con due note che risuonano un attimo
        put(sfx, t0, hp(noise(0.02), 3000) * np.exp(-tt(0.02) * 220), amp * 1.1, pan)
        for fq, g in [(2350, 0.25), (3720, 0.18), (5130, 0.1)]: put(sfx, t0, fade(np.sin(2 * np.pi * fq * tt(0.3)) * np.exp(-tt(0.3) * 16), 0.001, 0.02), amp * g, pan)
    else:              # prima versione: schiocco secco e vetroso
        put(sfx, t0, bp(noise(0.05), 2500, 7000) * np.exp(-tt(0.05) * 90), amp, pan); put(sfx, t0, pop(2400, 1400, 0.05), amp * 0.5, pan)
def ripara(t0, k, amp=0.022, pan=0.0):   # v12: circa 4 dB più basse (nota dell'autore)   # un dottore richiude la crepa: nota di kalimba e bagliore verde
    put(sfx, t0, kal([84, 88, 91, 86, 89][k % 5], 0.9, 1.3), amp, pan)
def zap(t0, amp=0.05, pan=0.0):   # una radiazione colpisce
    put(sfx, t0 - 0.12, sweep_x(0.12, 3000, 900), amp * 0.6, pan); crepa(t0, amp, pan)
def sweep_x(dur, f0, f1):
    t = tt(dur); f = f0 * (f1 / f0) ** (t / dur); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur), 0.002, 0.01)
def tonfo(t0, amp=0.1, pan=0.0):
    put(sfx, t0, lp(noise(0.3), 200) * np.exp(-tt(0.3) * 12), amp, pan); put(sfx, t0, bp(noise(0.08), 600, 1800) * np.exp(-tt(0.08) * 50), amp * 0.3, pan)
B1K = [0.3, 0.6, 0.95, 1.4, 1.9, 2.3, 2.6, 2.85, 3.1, 3.3, 3.5, 3.65]
for i, tg in enumerate(B1K): crepa(w(tg), 0.035 + 0.002 * i, pan=float(rng.uniform(-0.5, 0.5)))           # B1: le crepe
for i in range(12): ripara(w(4.9 + i * 0.27), i, 0.019, pan=float(rng.uniform(-0.4, 0.4)))                  # B2: i dottori riparano
put(sfx, w(8.7), whoosh(w(12.2) - w(8.7), 1400, 300), 0.05)                                                 # B3: zoom indietro fino alla cellula
put(sfx, w(12.95), whoosh(w(16.6) - w(12.95), 300, 2400, shape='rise'), 0.05)                               # B4: la camera segue il raggio gamma
zap(w(16.6), 0.08); zap(w(18.25), 0.05, 0.4); zap(w(18.95), 0.05, -0.4)                                     #   i colpi
for i, tg in enumerate([19.3, 20.1, 20.9]): ripara(w(tg), i, 0.022)                                         #   riparati
for i in range(20): zap(w(22.35 + i * 0.17 + 0.04), 0.03, pan=float(rng.uniform(-0.6, 0.6)))               # B5: la tempesta
put(sfx, w(22.3), lp(noise(w(25.9) - w(22.3)), 150) * np.sin(np.pi * tt(w(25.9) - w(22.3)) / (w(25.9) - w(22.3))), 0.12)   #   rombo
lampo(w(26.3))
put(sfx, w(26.15), pop(420, 1050), 0.1)                                                                     #   la bilancia
tonfo(w(26.75), 0.25); put(sfx, w(26.8), chime(midi(60), 1.2), 0.03)                                        #   il peso enorme cade
put(sfx, w(27.4), lp(noise(0.5), 400) * np.exp(-tt(0.5) * 6), 0.05)                                         #   l'omino si siede
lampo(w(29.5))
zap(w(30.3), 0.06)                                                                                          # B6: un colpo
put(sfx, w(31.85), fade(0.5 * (np.sin(2 * np.pi * midi(73) * tt(0.8)) + np.sin(2 * np.pi * midi(74.3) * tt(0.8))) * np.exp(-tt(0.8) * 3), 0.003, 0.05), 0.04)   #   la base sbagliata: nota stonata
lampo(w(36.0))
put(sfx, w(36.25), pop(420, 1050), 0.1)                                                                     # B7: l'asta
sweep(w(36.5), w(37.6) - w(36.5), 300, 900, 0.02)                                                           #   il colore sale
put(sfx, w(37.1), chime(midi(84), 1.0), 0.04)                                                               #   la riga dei 100
for i in range(5): put(sfx, w(37.6 + i * 0.35), pop(420 + 50 * i, 1050 + 50 * i), 0.08, pan=-0.4)          #   le cinque icone
put(sfx, w(39.5), pop(300, 600, 0.12), 0.07, pan=0.4)                                                       #   la dose letale
put(sfx, w(40.7), whoosh(0.8, 700, 1300), 0.025)                                                            #   il velo arancione
lampo(w(43.6))
DW = w(50.6) - w(44.1)
put(sfx, w(44.1), lp(noise(DW), 500) * np.minimum(1, tt(DW) / 1.0) * np.minimum(1, (DW - tt(DW)) / 1.0), 0.02)   # B8: acqua
sweep(w(46.4), w(48.1) - w(46.4), 140, 110, 0.02)                                                           #   il carroponte cala l'elemento
for i in range(14): put(sfx, w(44.6) + i * (w(50.4) - w(44.6)) / 14, chime(midi(69 + (i % 3) * 2), 0.6), 0.012)   #   onde forti
for i in range(3): put(sfx, w(50.8) + i * 1.1, chime(midi(72 + 3 * i), 1.0), 0.02)                         # B9: le onde si spengono
for i, tg in enumerate([53.2, 53.8, 54.4]): put(sfx, w(tg), pop(420 + 80 * i, 1050 + 80 * i), 0.1, pan=-0.5 + 0.5 * i)   #   acqua, cemento, acciaio
lampo(w(55.6))
put(sfx, w(56.0), pop(420, 1050), 0.1)                                                                      # B10: il contatore
for k, T in enumerate([57.0, 58.3, 59.6, 60.9]):                                                            #   le ondate di decadimento
    for j in range(max(1, 8 >> k)): put(sfx, w(T) + j * 0.09, pop(1800, 3200, 0.06), 0.035, pan=float(rng.uniform(-0.5, 0.5)))
nt = 26
for i in range(nt):                                                                                         #   la lancetta scende: ticchettio che rallenta
    u = i / nt; put(sfx, w(57.0) + (w(62.2) - w(57.0)) * u ** 0.7, snap(), 0.03 * (1 - 0.7 * u), pan=0.1)
lampo(w(63.0))
put(sfx, w(63.3), pop(420, 1050), 0.12)                                                                     # B11: la bilancia
put(sfx, w(69.9), pop(700, 1400, 0.08), 0.1, pan=0.6)                                                       # B12: la mascotte indica i commenti
put(sfx, w(72.7) - 0.2, pop(950, 320, 0.16), 0.2, pan=0.6)                                                  # la mascotte esce

# ---------------- riverbero ed esportazione
ir = rng.standard_normal((int(1.1 * SR), 2)) * np.exp(-tt(1.1) * 5.5)[:, None]; ir = hp(ir.T, 300).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.22); sfx = verb(sfx, 0.18)
endf = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1)[:, None]
sf.write('music10.wav', mus * endf, SR, subtype='PCM_24'); sf.write('sfx10.wav' if CREPA == 4 else 'sfx10_crepa%d.wav' % CREPA, sfx * endf, SR, subtype='PCM_24')
print('picchi', np.abs(mus).max(), np.abs(sfx).max(), 'accordo finale', round(TF, 2))
