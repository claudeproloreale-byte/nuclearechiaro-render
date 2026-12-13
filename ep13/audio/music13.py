# Puntata 13 — musica ed effetti sonori sintetizzati (stesso metodo e stessi strumenti della puntata 12: musica grave,
# archi scuri in re minore, pedale, violoncello; niente campanelli). Tempi delle scene in tempi di scaletta (tempi.js),
# convertiti con warp13.json da w(); o(x) converte i «tempi vecchi» usati dentro le scene della centrale e dopo.
from strumenti13 import *

def o(x):   # tempo vecchio (dentro le scene) -> tempo di scaletta (vecchio(t) in tempi.js, al contrario)
    return x if x < 19.6 else (x - 7.5 if x < 49.7 else x - 1.0)
A = {'Dm': ([50, 53, 57, 62], 38), 'Bb': ([46, 50, 53, 58], 34), 'Gm': ([43, 50, 55, 58], 31), 'A': ([45, 49, 52, 57], 33),
     'F': ([48, 53, 57, 60], 29), 'C': ([48, 52, 55, 60], 36), 'Dm6': ([50, 53, 57, 59], 38), 'Eb': ([51, 55, 58, 63], 39)}
CH = 2 * BAR
def blocco(t0, t1, prog, amp=0.5, cut=1500, ped=0.35):
    k = 0; t = t0
    while t < t1 - 0.5:
        d = min(CH, t1 - t); ms, b = A[prog[k % len(prog)]]
        put(mus, t, archi(ms, d, 1.4, 1.6, cut), amp); put(mus, t, bordone(b, d, 1.5, 1.8), ped)
        t += CH; k += 1
def melodia(t0, note, amp=0.3, pan=-0.2):
    t = t0
    for m, d in note:
        if m: put(mus, t, violoncello(m, d * 0.95), amp, pan)
        t += d
# B1: dopo l'esplosione il pedale da solo, poi gli archi
BOOM = w(0.27)
put(mus, BOOM + 0.4, bordone(26, w(4.55) - BOOM, 0.6, 1.5), 0.45)
# B1–B3: Europa, Forsmark, Mosca che tace
blocco(w(4.3), w(19.6), ['Dm', 'Bb', 'Gm', 'A'], 0.4, 1200, 0.3)
melodia(w(12.6), [(50, 2.4), (53, 2.4), (52, 2.4), (50, 3.6)], 0.24)
# B4–B7: elicotteri, liquidatori, sarcofago: battito lento e costante sotto i liquidatori
blocco(w(19.6), w(42.1), ['Dm', 'Gm', 'Bb', 'A', 'Dm', 'Eb', 'Bb', 'A'], 0.44, 1400, 0.34)
T0, T1 = w(27.3), w(38.4); t = T0
while t < T1:
    put(mus, t, battito(), 0.42); put(mus, t + 0.2, battito(0.6), 0.25); t += 60 / 72
melodia(w(31.0), [(57, 2.4), (55, 2.4), (53, 2.4), (52, 4.0)], 0.24)
# B8–B10: la zona, la nube, l'Italia
blocco(w(42.1), w(63.6), ['Gm', 'Dm', 'Bb', 'A'], 0.4, 1100, 0.32)
melodia(w(49.0), [(62, 2.4), (60, 2.4), (58, 2.4), (57, 3.6)], 0.22, 0.2)
# B11–B12: le vittime — solo pedale e archi bassi, piano; B13: Pripyat, elegia; B14: la centrale oggi
blocco(w(63.6), w(74.1), ['Dm', 'Bb', 'Gm', 'A'], 0.32, 900, 0.3)
blocco(w(74.1), w(80.0), ['Dm', 'Bb', 'F', 'A'], 0.4, 1500, 0.3)
melodia(w(74.3), [(62, 1.6), (60, 1.6), (58, 1.6), (57, 3.2)], 0.28, 0.2)
TF = w(87.6)
blocco(w(80.0), TF, ['Gm', 'Dm'], 0.38, 1400, 0.3)
ms, b = A['Dm']; put(mus, TF, archi(ms, TOTAL - TF + 0.3, 0.4, 1.6, 1300), 0.4); put(mus, TF, bordone(b, TOTAL - TF + 0.3, 0.4, 1.8), 0.3)

# ---------------- effetti
def lampo(t0):
    put(sfx, t0 - 0.35, whoosh(0.55, 180, 700, shape='rise'), 0.05); put(sfx, t0, lp(noise(0.5), 160) * np.exp(-tt(0.5) * 8), 0.05)
def tonfo(t0, amp=0.1, pan=0.0):
    put(sfx, t0, lp(noise(0.3), 200) * np.exp(-tt(0.3) * 12), amp, pan); put(sfx, t0, bp(noise(0.08), 600, 1800) * np.exp(-tt(0.08) * 50), amp * 0.3, pan)
def fruscio(t0, dur, lo, hi, amp, att=0.4, rel=0.4):
    if dur <= 0.1: return
    x = bp(noise(dur), lo, hi); u = tt(dur)
    put(sfx, t0, x * np.minimum(1, u / att) * np.minimum(1, (dur - u) / rel), amp)
def esplosione_lontana(t0, amp=1.0, dur=6.0, distanza=0.0):   # dalla puntata 12 (v17): senza toni, con echi
    n = int(dur * SR); u = np.arange(n) / SR
    crack = hp(noise(0.03), 300) * np.exp(-tt(0.03) * 90)
    corpo = lp(lp(noise(dur), 500 - 300 * distanza), 700) * np.minimum(1, u / 0.006) * np.exp(-u * 2.4)
    sub = lp(lp(noise(dur), 55), 70) * np.minimum(1, u / 0.02) * np.exp(-u * 0.9) * 6.0
    mod = 0.6 + 0.4 * lp(np.abs(noise(dur)), 6) / 0.5
    ruggito = bp(noise(dur), 90, 1300 - 700 * distanza) * np.minimum(1, u / 0.04) * np.exp(-u * 1.3) * mod
    x = np.tanh(1.8 * (corpo / (np.abs(corpo).max() + 1e-9) + 0.6 * ruggito / (np.abs(ruggito).max() + 1e-9))) + 0.9 * sub / (np.abs(sub).max() + 1e-9)
    y = x.copy()
    for d, g in [(0.38, 0.35), (0.85, 0.22), (1.5, 0.13), (2.3, 0.07)]:
        k = int(d * SR); y[k:] += g * lp(x[:n - k], 600)
    put(sfx, t0, y / (np.abs(y).max() + 1e-9), amp)
    put(sfx, t0, crack / (np.abs(crack).max() + 1e-9), 0.5 * amp * (1 - 0.6 * distanza))
    for i in range(26): put(sfx, t0 + 0.6 + i * 0.12 + float(rng.uniform(0, 0.1)), bp(noise(0.09), 400, 3500) * np.exp(-tt(0.09) * 40), 0.06 * amp * (1 - i / 30), pan=float(rng.uniform(-0.7, 0.7)))
def geiger(t0, t1, r0, r1, amp=0.06):   # contatore Geiger: scatti a caso, sempre più fitti
    t = t0
    while t < t1:
        u = (t - t0) / max(1e-6, t1 - t0); r = r0 + (r1 - r0) * u
        put(sfx, t, hp(noise(0.004), 1500) * np.exp(-tt(0.004) * 900), amp * float(rng.uniform(0.6, 1.0)), pan=float(rng.uniform(-0.2, 0.2)))
        t += float(rng.exponential(1 / r))
def bip(t0, n, f=1900, per=0.32, amp=0.05):   # allarme del portale: bip corti
    for i in range(n):
        d = 0.16; put(sfx, t0 + i * per, np.sin(2 * np.pi * f * tt(d)) * np.minimum(1, tt(d) / 0.005) * np.minimum(1, (d - tt(d)) / 0.02), amp)
def rotore(t0, t1, amp, f=4.6):   # elicottero: colpi delle pale e turbina
    d = t1 - t0
    if d <= 0: return
    u = tt(d); env = np.minimum(1, u / 1.2) * np.minimum(1, (d - u) / 1.5)
    colpi = lp(noise(d), 260) * (0.45 + 0.55 * np.maximum(0, np.sin(2 * np.pi * f * u)) ** 6)
    turb = bp(noise(d), 1800, 4200) * 0.25 + np.sin(2 * np.pi * 115 * u) * 0.08
    put(sfx, t0, (colpi + turb) * env, amp)
# B1: l'esplosione (vista da fuori) e il fuoco
esplosione_lontana(BOOM, 1.5, 6.0, 0.3)
fruscio(BOOM + 0.3, w(5.6) - BOOM, 200, 1400, 0.02, 1.0, 1.0)                         # la grafite che brucia
# B2: la mappa (linea e km), Forsmark: passi, il portale che suona, il contatore
lampo(w(5.6))
for i in range(12): put(sfx, w(6.4 + i * 0.12), bp(noise(0.02), 2000, 6000) * np.exp(-tt(0.02) * 200), 0.03, pan=-0.3 + 0.05 * i)   # il contatore dei km
lampo(w(9.2))
for k in range(6): tonfo(w(9.35 + k * 0.42), 0.05, pan=0.2)                           # passi
bip(w(10.7), 7); geiger(w(10.7), w(12.05), 6, 45)
# B3: il televisore (ronzio, fischio del tubo), il cronometro
lampo(w(12.1)); fruscio(w(12.1), w(19.5) - w(12.1), 2000, 7000, 0.006, 0.6, 0.4)
put(sfx, w(12.1), np.sin(2 * np.pi * 50 * tt(w(19.5) - w(12.1))) * 0.5, 0.02)
for i in range(20): put(sfx, w(15.9 + i * (19.35 - 0.6 - 15.9) / 20), bp(noise(0.015), 2500, 7000) * np.exp(-tt(0.015) * 300), 0.05)   # tic del cronometro
# B4: gli elicotteri, i sacchi
lampo(w(19.6))
rotore(w(o(27.2)), w(o(33.0)), 0.16); rotore(w(o(30.5)), w(o(36.0)), 0.13, 4.9)
for t0 in (o(27.2 + 2.9), o(30.5 + 2.9)): tonfo(w(t0) + 0.7, 0.2); fruscio(w(t0) + 0.7, 1.5, 300, 2500, 0.03, 0.05, 1.2)   # il carico che cade
# B5–B6: i liquidatori: vento sul tetto, contatore Geiger fitto
fruscio(w(o(34.3)), w(38.3) - w(o(34.3)), 150, 900, 0.03, 1.0, 1.0)
geiger(w(o(34.6)), w(38.3), 25, 40, 0.035)
# v11 (nota: «un debole effetto in sottofondo della grafite raccolta con le pale»): per ogni turno di ogni liquidatore la lama
# che gratta sul bitume e il pezzo che tintinna sulla pala (stessi tempi di CICLO e PER in centrale13.js)
def raschio(t0, amp, pan):
    d = 0.32; u = tt(d); grana = (rng.random(len(u)) < 0.08) * rng.standard_normal(len(u))
    put(sfx, t0, (bp(noise(d), 900, 4200) * 0.5 + bp(grana, 1500, 6000) * 2.0) * np.minimum(1, u / 0.03) * np.exp(-u * 7), amp, pan)
    put(sfx, t0 + 0.24, bp(noise(0.05), 2500, 7000) * np.exp(-tt(0.05) * 90), amp * 0.8, pan)
LIQ0, LIQ1, PER, DURC = 34.6, 45.6, 7 * 0.62, 3.7
for i in range(7):
    n = 0
    while True:
        cs = LIQ0 + 0.1 + i * 0.62 + n * PER
        if cs + DURC > LIQ1 + 0.3: break
        raschio(w(o(cs + 0.85 + 0.15)), 0.035, -0.5 + i * 0.15); n += 1
# B7: il sarcofago: colpi di cantiere
lampo(w(o(45.6)))
for i in range(9): tonfo(w(o(45.8) + i * 0.4), 0.09, pan=-0.4 + 0.1 * i)
for k in range(6): put(sfx, w(o(47.8) + k * 0.22), bp(noise(0.12), 500, 2500) * np.exp(-tt(0.12) * 25), 0.05, pan=0.2)   # tubi d'acciaio
# B8: la zona: motori degli autobus, lontani
lampo(w(42.2)); fruscio(w(42.4), w(48.5) - w(42.4), 60, 300, 0.03, 0.8, 1.5)
# B9: la nube, la pioggia sul prato
lampo(w(48.6)); fruscio(w(48.8), w(53.5) - w(48.8), 100, 600, 0.02, 1.5, 0.8)        # vento sulla mappa
lampo(w(53.6)); fruscio(w(53.6), w(56.1) - w(53.6), 1500, 8000, 0.035, 0.4, 0.4); fruscio(w(53.6), w(56.1) - w(53.6), 300, 1200, 0.02, 0.4, 0.4)   # pioggia
# B10: l'Italia, il mercato
lampo(w(56.1)); lampo(w(58.6)); fruscio(w(58.6), w(63.5) - w(58.6), 300, 2000, 0.008, 0.8, 0.8)
# B11–B12: le candele (solo un soffio), le stime
lampo(w(63.6)); fruscio(w(63.6), w(65.8) - w(63.6), 200, 800, 0.006, 0.8, 0.8)
# B13: Pripyat, B14: la centrale oggi, la freccia
lampo(w(74.1)); lampo(w(80.0))
put(sfx, w(o(84.0)), whoosh(0.3, 300, 900), 0.04, pan=0.4)

ir = rng.standard_normal((int(1.6 * SR), 2)) * np.exp(-tt(1.6) * 3.5)[:, None]; ir = hp(ir.T, 150).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.3); sfx = verb(sfx, 0.12)
endf = np.clip((TOTAL - np.arange(N) / SR) / 1.2, 0, 1)[:, None]
sf.write('music13.wav', mus * endf, SR); sf.write('sfx13.wav', sfx * endf, SR)
print('picchi', np.abs(mus).max(), np.abs(sfx).max())
