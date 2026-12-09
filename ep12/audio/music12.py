# Puntata 12 — musica ed effetti sonori sintetizzati. Tempi delle scene (scaletta della v7, come nel codice video) convertiti
# con warp12.json.
# v13 (note dell'autore sulla v12): «molto importante: una musica grave in sottofondo» -> niente kalimba: archi scuri in re minore,
# pedale grave, violoncello; tensione dalla B6 al pulsante (battito che accelera), impatto e silenzio dopo il coperchio, chiusura
# elegiaca. «Alle transizioni la campanella non è adatta alla gravità»: niente campanelli in tutta la puntata (lampi = soffio grave).
# «L'effetto delle lettere è troppo basso»: tasti della macchina da scrivere più forti e più pieni.
from strumenti12 import *

# accordi (re minore): note degli archi, basso del pedale
A = {'Dm': ([50, 53, 57, 62], 38), 'Bb': ([46, 50, 53, 58], 34), 'Gm': ([43, 50, 55, 58], 31), 'A': ([45, 49, 52, 57], 33),
     'F': ([48, 53, 57, 60], 29), 'C': ([48, 52, 55, 60], 36), 'Dm6': ([50, 53, 57, 59], 38)}
CH = 2 * BAR   # 4,8 s per accordo
def blocco(t0, t1, prog, amp=0.5, cut=1500, ped=0.35):
    k = 0; t = t0
    while t < t1 - 0.5:
        d = min(CH, t1 - t); ms, b = A[prog[k % len(prog)]]
        put(mus, t, archi(ms, d, 1.4, 1.6, cut), amp); put(mus, t, bordone(b, d, 1.5, 1.8), ped)
        t += CH; k += 1
def melodia(t0, note, amp=0.35, pan=-0.2):   # note = [(midi, durata in s)]
    t = t0
    for m, d in note:
        if m: put(mus, t, violoncello(m, d * 0.95), amp, pan)
        t += d
# B1–B3: la notte, la turbina, il reattore
blocco(0.0, w(5.1), ['Dm', 'Bb'], 0.8, 1500, 0.5)   # v16: nella prima battuta la musica si sente di più
blocco(w(5.1), w(19.6), ['Gm', 'A', 'Dm', 'Bb'], 0.42, 1200, 0.3)
melodia(w(8.6), [(50, 2.4), (53, 2.4), (52, 2.4), (50, 3.6)], 0.26)
# B4–B5: lo xeno, le barre tolte
blocco(w(19.6), w(36.05), ['Dm', 'Gm', 'Bb', 'A'], 0.46, 1400, 0.32)
melodia(w(27.6), [(57, 2.4), (55, 2.4), (53, 2.4), (52, 4.0)], 0.28)
# B6–B9: il test, l'effetto domino, il pulsante, la punta di grafite: tensione che sale
T0, T1 = w(36.05), w(54.6)
blocco(T0, T1, ['Dm', 'Dm6', 'Bb', 'A'], 0.5, 1700, 0.42)
t = T0
while t < T1 - 0.2:   # battito che accelera (da 66 a 132 al minuto)
    u = (t - T0) / (T1 - T0); bpm = 66 + 66 * u ** 1.3
    put(mus, t, battito(), 0.55 + 0.35 * u); put(mus, t + 0.18, battito(0.6), 0.35 + 0.2 * u)
    t += 60 / bpm
DR = T1 - w(50.4); put(mus, w(50.4), lp(noise(DR), 900) * (tt(DR) / DR) ** 2.5, 0.25)          # soffio che sale fino al coperchio
put(mus, w(50.4), archi([62, 65, 69], DR, DR * 0.8, 0.2, 2600), 0.3)                            # archi acuti che salgono
# B10–B12: il coperchio, la seconda esplosione, la grafite che brucia: dopo l'impatto solo il pedale, poi archi bassi
put(mus, T1, bordone(26, w(58.3) - T1, 0.05, 2.5), 0.5)
blocco(w(58.3), w(70.1), ['Gm', 'Dm', 'Bb', 'A'], 0.4, 1000, 0.35)
# B13: Pripyat — elegia
blocco(w(70.1), w(77.6), ['Dm', 'Bb', 'F', 'A'], 0.42, 1500, 0.3)
melodia(w(70.3), [(62, 1.6), (60, 1.6), (58, 1.6), (57, 3.2)], 0.3, 0.2)
# B14: il mappamondo, «Seguimi»; accordo finale
TF = w(85.3)
blocco(w(77.6), TF, ['Gm', 'A'], 0.4, 1500, 0.3)
# v16: niente accordo finale: l'ultima frase è senza musica (mix12.py)

# ---------------- effetti: uno discreto per evento visivo, niente campanelli
def lampo(t0):   # passaggio fra le scene: soffio grave
    put(sfx, t0 - 0.35, whoosh(0.55, 180, 700, shape='rise'), 0.05); put(sfx, t0, lp(noise(0.5), 160) * np.exp(-tt(0.5) * 8), 0.05)
def tonfo(t0, amp=0.1, pan=0.0):
    put(sfx, t0, lp(noise(0.3), 200) * np.exp(-tt(0.3) * 12), amp, pan); put(sfx, t0, bp(noise(0.08), 600, 1800) * np.exp(-tt(0.08) * 50), amp * 0.3, pan)
def tasto(t0, amp=0.16, pan=0.0):   # tasto della macchina da scrivere: battuta metallica e colpo sul rullo
    put(sfx, t0, bp(noise(0.035), 1500, 5000) * np.exp(-tt(0.035) * 110), amp, pan)
    put(sfx, t0 + 0.003, lp(noise(0.07), 500) * np.exp(-tt(0.07) * 45), amp * 0.9, pan)
    put(sfx, t0 + 0.002, bp(noise(0.02), 3000, 8000) * np.exp(-tt(0.02) * 200), amp * 0.4, pan)
def fruscio(t0, dur, lo, hi, amp, att=0.4, rel=0.4):   # rumore che entra ed esce piano
    x = bp(noise(dur), lo, hi); u = tt(dur)
    put(sfx, t0, x * np.minimum(1, u / att) * np.minimum(1, (dur - u) / rel), amp)
def esplosione(t0, amp=1.0, dur=2.5):   # colpo grave, rombo, detriti (senza campanelli)
    put(sfx, t0, lp(noise(dur), 120) * np.exp(-tt(dur) * 2.2), 0.7 * amp)
    put(sfx, t0, lp(noise(0.5), 400) * np.exp(-tt(0.5) * 9), 0.4 * amp)
    put(sfx, t0, battito(1.0), 0.8 * amp)
# v15 (richiesta dell'autore): turbina e pompe si sentono, e le due esplosioni sono più forti.
def uw(tv):   # tempo del video -> tempo di scaletta
    for (o0, n0), (o1, n1) in zip(WARP, WARP[1:]):
        if tv <= n1: return o0 + (o1 - o0) * (tv - n0) / (n1 - n0)
    return WARP[-1][0]
GIRI = [[0, 1], [7.3, 1], [11.6, 0.4], [12.2, 0.4], [27.6, 1], [38.05, 1], [39.5, 0.25], [50, 0.25]]   # come curve.js
def giri(ts):
    for (a0, g0), (a1, g1) in zip(GIRI, GIRI[1:]):
        if ts <= a1: u = (ts - a0) / (a1 - a0); u = u * u * (3 - 2 * u); return g0 + (g1 - g0) * u
    return GIRI[-1][1]
def macchina(t0s, t1s, f0, armoniche, fischio, flusso, amp, att=0.25, rel=0.35):
    """rumore di una macchina che gira: ronzio (f0·giri con armoniche), fischio delle pale, soffio; segue i giri della scena"""
    v0, v1 = w(t0s), w(t1s); n = int((v1 - v0) * SR); tv = v0 + np.arange(n) / SR
    g = np.interp(tv, np.linspace(v0, v1, 400), [giri(uw(x)) for x in np.linspace(v0, v1, 400)])
    ph = 2 * np.pi * np.cumsum(f0 * g) / SR; x = np.zeros(n)
    for k, a in armoniche: x += a * np.sin(k * ph)
    x += fischio[1] * np.sin(fischio[0] * ph) * (0.6 + 0.4 * g)
    x += flusso * bp(noise((v1 - v0) + 0.01)[:n], 250, 2500) * g
    u = tv - v0; x *= np.minimum(1, u / att) * np.minimum(1, (v1 - v0 - u) / rel) * (0.35 + 0.65 * g)
    put(sfx, v0, x, amp)
macchina(5.1, 8.75, 50, [(1, 0.5), (2, 0.35), (3, 0.2), (6, 0.1)], (14, 0.12), 0.25, 0.14)     # B2 (v16: più bassa): la turbina (3000 giri al minuto), poi rallenta
macchina(8.6, 12.5, 25, [(1, 0.3), (2, 0.45), (4, 0.25), (8, 0.1)], (12, 0.15), 0.45, 0.26)     #     le pompe aperte, rallentano con lei
macchina(37.9, 41.0, 25, [(1, 0.3), (2, 0.45), (4, 0.25), (8, 0.1)], (12, 0.15), 0.45, 0.28)    # B6: le pompe che rallentano
def esplosione_vera(t0, amp=1.0, dur=4.5):   # v16: scoppio a banda larga che si chiude verso i bassi, onda grave, rombo lungo, detriti
    n = int(dur * SR); u = np.arange(n) / SR; x = rng.standard_normal(n)
    y = np.zeros(n); seg = int(0.02 * SR)
    for i in range(0, n, seg):   # filtro passa basso che scende da 4000 a 80 Hz
        fc = 80 + 3920 * np.exp(-u[i] * 4.5); y[i:i + seg] = sosfilt(butter(2, fc, 'lowpass', fs=SR, output='sos'), x[i:i + seg])
    scoppio = np.tanh(2.5 * y / (np.abs(y).max() + 1e-9)) * (np.minimum(1, u / 0.004) * np.exp(-u * 1.6))
    put(sfx, t0, scoppio, 0.9 * amp)
    ph = 2 * np.pi * np.cumsum(28 + 40 * np.exp(-u * 3)) / SR; put(sfx, t0, np.sin(ph) * np.exp(-u * 1.1), 0.9 * amp)   # onda grave
    put(sfx, t0 + 0.05, lp(noise(dur), 140) * np.minimum(1, u / 0.3) * np.exp(-u * 0.8), 1.1 * amp)                    # rombo
    for i in range(22): put(sfx, t0 + 0.5 + i * 0.13 + float(rng.uniform(0, 0.1)), bp(noise(0.1), 300, 2500) * np.exp(-tt(0.1) * 35), 0.07 * amp * (1 - i / 26), pan=float(rng.uniform(-0.7, 0.7)))
def esplosione_lontana(t0, amp=1.0, dur=6.0, distanza=0.0):   # v17: esplosione senza toni (niente «palloncino»)
    """crepitio iniziale, corpo grave saturato, sub, ruggito che rimbomba, echi (all'aperto) e detriti"""
    n = int(dur * SR); u = np.arange(n) / SR
    crack = hp(noise(0.03), 300) * np.exp(-tt(0.03) * 90)
    corpo = lp(lp(noise(dur), 500 - 300 * distanza), 700) * np.minimum(1, u / 0.006) * np.exp(-u * 2.4)
    sub = lp(lp(noise(dur), 55), 70) * np.minimum(1, u / 0.02) * np.exp(-u * 0.9) * 6.0
    mod = 0.6 + 0.4 * lp(np.abs(noise(dur)), 6) / 0.5
    ruggito = bp(noise(dur), 90, 1300 - 700 * distanza) * np.minimum(1, u / 0.04) * np.exp(-u * 1.3) * mod
    x = np.tanh(1.8 * (corpo / (np.abs(corpo).max() + 1e-9) + 0.6 * ruggito / (np.abs(ruggito).max() + 1e-9))) + 0.9 * sub / (np.abs(sub).max() + 1e-9)
    y = x.copy()
    for d, g in [(0.38, 0.35), (0.85, 0.22), (1.5, 0.13), (2.3, 0.07)]:   # echi dagli edifici
        k = int(d * SR); y[k:] += g * lp(x[:n - k], 600)
    put(sfx, t0, y / (np.abs(y).max() + 1e-9), amp)
    put(sfx, t0, crack / (np.abs(crack).max() + 1e-9), 0.5 * amp * (1 - 0.6 * distanza))
    for i in range(26): put(sfx, t0 + 0.6 + i * 0.12 + float(rng.uniform(0, 0.1)), bp(noise(0.09), 400, 3500) * np.exp(-tt(0.09) * 40), 0.06 * amp * (1 - i / 30), pan=float(rng.uniform(-0.7, 0.7)))
def esplosione_forte(t0, amp=1.0, dur=4.0):   # colpo, rombo lungo, scoppio, detriti che ricadono
    put(sfx, t0, lp(noise(dur), 90) * np.exp(-tt(dur) * 1.3), 1.0 * amp)
    put(sfx, t0, lp(noise(0.9), 350) * np.exp(-tt(0.9) * 5), 0.7 * amp)
    put(sfx, t0, bp(noise(0.25), 800, 5000) * np.exp(-tt(0.25) * 16), 0.35 * amp)
    put(sfx, t0, battito(1.3), 1.0 * amp); put(sfx, t0 + 0.12, battito(0.8), 0.6 * amp)
    for i in range(18): put(sfx, t0 + 0.4 + i * 0.12 + float(rng.uniform(0, 0.08)), bp(noise(0.08), 400, 3000) * np.exp(-tt(0.08) * 40), 0.08 * amp * (1 - i / 22), pan=float(rng.uniform(-0.7, 0.7)))
# B1: notte, il titolo battuto a macchina (stessi tempi del titolo in primopiano12.js), la sala con l'orologio
fruscio(0.0, w(3.9), 150, 900, 0.015, 0.8, 0.8)
for i in range(9): tasto(w(0.05 + 0.95 * i / 9), 0.16, pan=-0.2 + 0.05 * i)
for i in range(25): tasto(w(1.15 + 1.95 * i / 25), 0.13, pan=-0.3 + 0.025 * i)
put(sfx, w(3.9), whoosh(0.35, 400, 150), 0.03)
# B2: la turbina, la corrente che va via, la turbina che rallenta
lampo(w(5.1))
tonfo(w(7.0), 0.14); put(sfx, w(7.0), bp(noise(0.5), 2000, 6000) * np.exp(-tt(0.5) * 18), 0.03)                # la corrente va via
lampo(w(8.6))
# B3: le bolle e la lancetta
fruscio(w(15.0), w(19.4) - w(15.0), 400, 2200, 0.012)
# B4: lo xeno
lampo(w(19.6))
for i in range(5): put(sfx, w(20.4 + 1.2 * i), lp(noise(0.12), 500) * np.exp(-tt(0.12) * 30), 0.04, pan=-0.4 + 0.2 * i)   # neutroni assorbiti
# B5: la potenza crolla, le barre tolte una alla volta
lampo(w(27.6))
# v18 (nota dell'autore): la potenza che crolla si sente: ronzio elettrico che si spegne scendendo di tono, poi un tonfo sordo
def spegnimento(t0, t1, amp):
    d = t1 - t0; u = tt(d); f = 180 * (40 / 180) ** (u / d) ; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.15 * bp(noise(d)[:len(u)], 200, 1500)
    put(sfx, t0, x * np.minimum(1, u / 0.15) * (1 - u / d) ** 0.7, amp)
spegnimento(w(28.3), w(29.9), 0.26); tonfo(w(29.85), 0.2)
for g in range(4): put(sfx, w(31.4 + g * 0.85), snap(), 0.05, pan=-0.3 + 0.2 * g); tonfo(w(31.4 + g * 0.85) + 0.05, 0.05)
# B6: 1:23, le pompe che rallentano, le bolle che aumentano
lampo(w(36.05)); lampo(w(37.9))
fruscio(w(41.4), w(50.3) - w(41.4), 300, 2600, 0.016, 1.5, 0.3)                                                # ebollizione che cresce
# B7: nel canale, l'effetto domino
fruscio(w(41.95), w(42.8) - w(41.95), 500, 4000, 0.02, 1.0, 0.3)
# B8: il pulsante, le barre che scendono
# v17: tolto l'allarme (nota dell'autore): l'instabilità ora si vede (tutto trema)
lampo(w(43.1))
put(sfx, w(44.35), lp(noise(0.06), 900) * np.exp(-tt(0.06) * 60), 0.14); tonfo(w(44.35), 0.08)                  # il pulsante
lampo(w(46.0))
sweep(w(46.3), w(49.8) - w(46.3), 140, 95, 0.02)                                                               # le barre scendono
# B9–B10: la potenza che va a fondo scala, il vapore, il coperchio
sweep(w(50.4), w(51.6) - w(50.4), 120, 600, 0.025, shape=0.8)                                                  # potenza x100
fruscio(w(51.8), w(54.6) - w(51.8), 1500, 7000, 0.02, 0.5, 0.05)                                               # i canali si riempiono di vapore
esplosione_lontana(w(54.6), 1.5, 6.0, 0.0)                                                                           # il coperchio salta
for i in range(8): put(sfx, w(54.6) + 0.15 + i * 0.11, lp(noise(0.12), 700) * np.exp(-tt(0.12) * 30), 0.04, pan=float(rng.uniform(-0.6, 0.6)))   # detriti
# B11–B12: l'idrogeno, la seconda esplosione, la grafite che brucia
lampo(w(61.5)); esplosione_lontana(w(61.55), 1.5, 6.0, 0.4)   # v17: vista da fuori, più lontana e con gli echi
fruscio(w(65.3), w(69.8) - w(65.3), 200, 1400, 0.012, 1.0, 1.0)                                                # la grafite che brucia
# B13: Pripyat, gli autobus, oggi
lampo(w(70.1))
fruscio(w(70.3), w(75.8) - w(70.3), 60, 300, 0.03, 0.8, 1.5)                                                   # motori degli autobus
# B14: il mappamondo, la freccia verso «Segui»
lampo(w(77.6))
put(sfx, w(81.6), whoosh(0.3, 300, 900), 0.04, pan=0.4)

ir = rng.standard_normal((int(1.6 * SR), 2)) * np.exp(-tt(1.6) * 3.5)[:, None]; ir = hp(ir.T, 150).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.3); sfx = verb(sfx, 0.12)
endf = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1)[:, None]
sf.write('music12.wav', mus * endf, SR); sf.write('sfx12.wav', sfx * endf, SR)
print('picchi', np.abs(mus).max(), np.abs(sfx).max(), 'accordo finale', round(TF, 2))
