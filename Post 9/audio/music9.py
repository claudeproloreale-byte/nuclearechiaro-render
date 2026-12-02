# Puntata 9 — musica ed effetti sonori sintetizzati. Stessi strumenti delle puntate 5–8 (100 bpm, do maggiore, kalimba),
# struttura sulle scene della puntata 9. Musica ed effetti usano i tempi "di scaletta" convertiti con warp9.json.
import numpy as np, soundfile as sf, json
from scipy.signal import butter, sosfilt, fftconvolve

WARP = json.load(open('warp9.json'))
SR = 48000; TOTAL = WARP[-1][1]; N = int(SR * TOTAL)
rng = np.random.default_rng(17)
BEAT = 0.6; BAR = 2.4
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))
midi = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def w(tau):  # tempo di scaletta -> tempo reale
    for (o0, n0), (o1, n1) in zip(WARP, WARP[1:]):
        if tau <= o1: return n0 + (n1 - n0) * (tau - o0) / (o1 - o0)
    return WARP[-1][1]
def put(bus, t0, x, amp=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[:N - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    bus[i:i + len(x), 0] += x * amp * l * 1.414; bus[i:i + len(x), 1] += x * amp * r * 1.414
def tt(dur): return np.arange(int(dur * SR)) / SR
def fade(x, a=0.004, r=0.02):
    na, nr = int(a * SR), int(r * SR); x = x.copy()
    x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
def kal(m, dur=1.4, bright=1.0):
    f = midi(m); t = tt(dur)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 4.2) + 0.28 * bright * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 13) \
        + 0.10 * bright * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 30)
    return fade(x, 0.002, 0.05)
def pad(ms, dur, att=0.5, rel=0.6, trem=0.0):
    t = tt(dur + rel); x = np.zeros_like(t)
    for m in ms:
        f = midi(m)
        for d in (-0.35, 0.35):
            ff = f * 2 ** (d / 100 * 1.6)
            x += np.sin(2 * np.pi * ff * t + rng.uniform(0, 6)) + 0.22 * np.sin(2 * np.pi * 2 * ff * t) + 0.08 * np.sin(2 * np.pi * 3 * ff * t)
    env = np.minimum(1, t / att) * np.where(t > dur, np.exp(-(t - dur) / (rel / 3)), 1)
    if trem: env *= 1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * 4.2 * t))
    return x * env / (2 * len(ms))
def bass(m, dur=0.5):
    f = midi(m); t = tt(dur)
    return fade((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 3.5), 0.006, 0.05)
def kick(amp=1.0):
    t = tt(0.28); ph = 2 * np.pi * np.cumsum(45 + 90 * np.exp(-t * 28)) / SR
    return np.sin(ph) * np.exp(-t * 13) * amp
def noise(dur): return rng.standard_normal(int(dur * SR))
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x)
def shaker(amp=1.0):
    t = tt(0.09); return hp(noise(0.09), 6000) * np.exp(-t * 55) * amp
def snap(amp=1.0):
    t = tt(0.12); return bp(noise(0.12), 1200, 3800) * np.exp(-t * 42) * amp
def chime(f, dur=1.3):
    t = tt(dur)
    return fade((np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 6)) * np.exp(-t * 4.5), 0.002, 0.05)
def pop(f0, f1, dur=0.11):
    t = tt(dur); f = f0 * (f1 / f0) ** (t / dur)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22), 0.002, 0.02)
def whoosh(dur, f0, f1, q=2.2, shape='hill'):
    n = int(dur * SR); x = rng.standard_normal(n); y = np.zeros(n); lo = bd = 0.0
    fc = f0 * (f1 / f0) ** (np.arange(n) / n); k = 2 * np.sin(np.pi * fc / SR)
    for i in range(n):
        lo += k[i] * bd; hi_ = x[i] - lo - bd / q; bd += k[i] * hi_; y[i] = bd
    u = np.arange(n) / n
    env = np.sin(np.pi * u) ** 1.5 if shape == 'hill' else u ** 2.2 * np.minimum(1, (1 - u) * 30)
    return y * env / (np.abs(y).max() + 1e-9)
def sweep(t0, dur, f0, f1, amp, pan=0.0, shape=1.5):   # tono che sale o scende (termometro, ronzio)
    t = tt(dur); f = f0 * (f1 / f0) ** (t / dur)
    put(sfx, t0, fade((np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / dur) ** shape, 0.02, 0.05), amp, pan)
def boom(t0, amp=1.0, pan=0.0, big=True):   # fissione: colpo basso, soffio e campanelli
    put(sfx, t0, lp(noise(0.6 if big else 0.35), 160 if big else 260) * np.exp(-tt(0.6 if big else 0.35) * (7 if big else 12)), 0.5 * amp, pan)
    put(sfx, t0, hp(noise(1.2), 3000) * np.exp(-tt(1.2) * (4 if big else 7)), 0.06 * amp, pan)
    for i, m in enumerate([84, 91, 96] if big else [88, 95]): put(sfx, t0 + i * 0.04, chime(midi(m), 1.2), 0.05 * amp, pan=pan - 0.3 + i * 0.3)

CH = {'C': (36, [60, 64, 67]), 'G': (43, [59, 62, 67]), 'Am': (45, [57, 60, 64]), 'F': (41, [57, 60, 65]), 'Dm': (38, [57, 62, 65]), 'Em': (40, [59, 64, 67]), 'Fhi': (41, [60, 65, 69]), 'Ghi': (43, [62, 67, 71])}
def arp(t0, ch, amp, n8=8, up=False, cres=None):
    b, ts = CH[ch]; seq = [ts[0], ts[2], ts[1] + 12, ts[2], ts[0] + 12, ts[2], ts[1] + 12, ts[2]]
    if up: seq = [ts[0], ts[1], ts[2], ts[0] + 12, ts[1] + 12, ts[2] + 12, ts[0] + 24, ts[2] + 12]
    for i in range(n8):
        a = amp * (cres[0] + (cres[1] - cres[0]) * i / n8 if cres else 1) * (1.0 if i % 2 == 0 else 0.75)
        put(mus, t0 + i * BEAT / 2, kal(seq[i % 8]), a, pan=0.35 if i % 2 else -0.35)
MEL = {'C': [76, 79, 84, 79], 'G': [74, 79, 83, 79], 'Am': [72, 76, 81, 76], 'F': [72, 77, 81, 84]}
def groove(t0, ch, nb=4, mel=True, drums=1.0):
    b, ts = CH[ch]
    put(mus, t0, pad(ts + [ts[0] + 12], nb * BEAT, 0.15, 0.4), 0.17)
    arp(t0, ch, 0.36, n8=nb * 2)
    for bt, m in [(0, b), (1.5, b), (2, b + 7), (3, b), (3.5, b + 7)]:
        if bt < nb: put(mus, t0 + bt * BEAT, bass(m + (12 if b < 40 else 0), 0.45), 0.42)
    for bt in range(nb):
        if bt % 2 == 0: put(mus, t0 + bt * BEAT, kick(), 0.34 * drums)
        else: put(mus, t0 + bt * BEAT, snap(), 0.11 * drums, pan=0.1)
    for i in range(nb * 2): put(mus, t0 + i * 0.3, shaker(), (0.075 if i % 2 else 0.04) * drums, pan=-0.3)
    if mel and ch in MEL:
        for i, bt in enumerate([0, 1, 1.5, 2.5][:4 if nb == 4 else 2]): put(mus, t0 + bt * BEAT, kal(MEL[ch][i], 1.6, 1.2), 0.30, pan=0.15)
def calm(t0, ch, amp=0.3):   # battuta tranquilla: pad, arpeggio e basso, senza batteria
    b, ts = CH[ch]; put(mus, t0, pad(ts, BAR, 0.5, 0.6), 0.17); arp(t0, ch, amp); put(mus, t0, bass(b + 12, 1.0), 0.28)
def still(t0, ch, amp=0.2):  # battuta sospesa: pad scuro e tre note lente (nucleo, fissione, plutonio)
    b, ts = CH[ch]
    put(mus, t0, lp(pad(ts + [b + 12], BAR, 0.7, 0.8), 1800), 0.26); put(mus, t0, bass(b + 12, 1.6), 0.24)
    for i, m in enumerate([0, 2, 1]): put(mus, t0 + 0.3 + i * 0.75, kal(ts[m] + 12, 1.8, 0.6), amp, pan=-0.3 + i * 0.3)
def rise(t0, ch, amp=0.32, c=(0.6, 1.1)):  # battuta che sale (zoom, attesa)
    b, ts = CH[ch]; put(mus, t0, pad(ts + [b + 12], BAR, 0.4, 0.5), 0.22); arp(t0, ch, amp, up=True, cres=c); put(mus, t0, bass(b + (12 if b < 40 else 0), 2.0), 0.26)



B = lambda k: k * BAR
def sezione(k, kind, ch, i):
    if kind == 'still': still(B(k), ch, 0.2)
    elif kind == 'calm': calm(B(k), ch, 0.28)
    elif kind == 'rise': rise(B(k), ch, 0.28, (0.6 + 0.1 * (i % 2), 0.9 + 0.1 * (i % 2)))
    elif kind == 'groove': groove(B(k), ch, mel=i % 2 == 1, drums=0.5)
SEZ = [(0.0, 'still', ['Am', 'F']),                      # B1: «Scommetto che…» (scena della paura)
       (3.5, 'calm', ['C', 'G', 'Am', 'F']),             # B2: «E invece no», la cupola, le barre, la pastiglia
       (10.0, 'rise', ['Am', 'F']),                      # B3: la domanda, dentro la pastiglia
       (14.5, 'still', ['Am', 'F', 'C', 'G']),           # B4–B5: fissione, frammenti instabili
       (28.5, 'calm', ['C', 'G', 'Am', 'F']),            # B6: la torta 95/4/1
       (36.0, 'calm', ['F', 'C', 'G', 'Am']),            # B7–B8: la piscina
       (46.0, 'groove', ['C', 'G', 'Am', 'F']),          # B9: medio e basso livello, il contatore
       (54.5, 'calm', ['C', 'G', 'Am', 'F']),            # B10: la casa, il mattone, 5 grammi
       (63.0, 'still', ['Am', 'F', 'Dm', 'G']),          # B11: l'Italia, la centrale spenta, le icone
       (70.5, 'groove', ['C', 'G', 'Am', 'F']),          # B12: le 13 piscine
       (76.0, 'rise', ['Am', 'F']),                      # B13: «quanto sono pericolose?»
       (81.5, 'groove', ['C', 'G', 'Am', 'F'])]          # B14: i commenti
TF = w(84.4)
kend = int(TF / BAR)
for n, (ts, kind, chs) in enumerate(SEZ):
    k0 = int(round(w(ts) / BAR)); k1 = int(round(w(SEZ[n + 1][0]) / BAR)) if n + 1 < len(SEZ) else kend
    for i, k in enumerate(range(k0, k1)): sezione(k, kind, chs[i % len(chs)], i)
# nella B1 un tappeto continuo e scuro (La minore) sotto il gancio
put(mus, 0, lp(pad([45, 57, 60, 64], w(3.85), 0.4, 0.8), 1500), 0.32)
# la mascotte esce: accordo finale
put(mus, TF, pad([48, 55, 60, 64, 67, 72], 0.5, 0.02, 1.4), 0.36)
for i, m in enumerate([60, 64, 67, 72, 76, 79, 84]): put(mus, TF + i * 0.035, kal(m, 1.6, 1.2), 0.28, pan=-0.5 + i * 0.16)
put(mus, TF, bass(36, 1.2), 0.45); put(mus, TF, kick(), 0.36)

# ---------------- effetti sonori: uno discreto per evento visivo (tempi di scaletta -> reali)
def soffio(t0, dur, amp, lo=2500):
    put(sfx, t0, hp(noise(dur), lo) * np.sin(np.pi * tt(dur) / dur) ** 2, amp)
def tonfo(t0, amp=0.1, pan=0.0):   # un rifiuto che cade nel fusto
    put(sfx, t0, lp(noise(0.25), 220) * np.exp(-tt(0.25) * 16), amp, pan); put(sfx, t0, bp(noise(0.08), 700, 2000) * np.exp(-tt(0.08) * 50), amp * 0.25, pan)
def lampo(t0):   # passaggio di mondo con il lampo chiaro
    put(sfx, t0 - 0.2, whoosh(0.4, 600, 2600, shape='rise'), 0.04); put(sfx, t0, chime(midi(91), 1.0), 0.035); put(sfx, t0 + 0.03, chime(midi(96), 0.8), 0.02)
put(sfx, w(0.2), pop(320, 950), 0.2, pan=0.6)                                                            # la mascotte compare nell'angolo
for i, tg in enumerate([0.9, 1.7, 2.5, 3.2]): put(sfx, w(tg), pop(520, 260, 0.07), 0.05, pan=-0.3 + 0.2 * i)   # bolle dense nella pozza verde
put(sfx, w(3.85), pop(1050, 300, 0.22), 0.16); put(sfx, w(3.9), whoosh(0.35, 1500, 400), 0.04)            # «no»: i fusti si sgonfiano
put(sfx, w(4.1), chime(midi(84), 1.2), 0.04); put(sfx, w(4.15), chime(midi(88), 1.0), 0.03)              #   e il cielo torna azzurro
put(sfx, w(4.2), whoosh(w(5.4) - w(4.2), 400, 900), 0.05)                                                # la camera sale davanti alla cupola
put(sfx, w(4.6), whoosh(w(5.4) - w(4.6), 500, 1400), 0.03)                                               #   che si apre
put(sfx, w(5.4), whoosh(w(7.05) - w(5.4), 500, 1600, shape='rise'), 0.05)                                # zoom verso le barre
lampo(w(7.0))
put(sfx, w(7.5), snap(), 0.06); put(sfx, w(7.55), snap(), 0.05, pan=0.3)                                  # gli sportelli della barretta si aprono
put(sfx, w(8.3), whoosh(w(9.6) - w(8.3), 700, 1200), 0.035)                                              # la pastiglia viene avanti
put(sfx, w(10.1), whoosh(w(11.25) - w(10.1), 500, 2000, shape='rise'), 0.05)                             # zoom dentro la pastiglia
lampo(w(11.2))
boom(w(15.75))                                                                                           # la fissione su «spacca»
sweep(w(22.2), 1.2, 600, 900, 0.015)                                                                     # i frammenti diventano instabili
put(sfx, w(23.7), pop(1800, 3200, 0.06), 0.06, pan=0.3)                                                  # beta
put(sfx, w(24.9), chime(midi(96), 0.8), 0.03, pan=-0.3)                                                  # gamma
lampo(w(28.6))
put(sfx, w(29.0), pop(420, 1050), 0.13)                                                                  # compare la torta
put(sfx, w(30.6), chime(midi(79), 1.0), 0.04); put(sfx, w(30.7), chime(midi(84), 0.9), 0.03)             #   escono gli spicchi piccoli
put(sfx, w(35.3) - 0.15, pop(1050, 420), 0.09)                                                           # la torta sparisce
lampo(w(36.0))
DW = w(45.8) - w(36.6)                                                                                   # acqua della piscina
put(sfx, w(36.6), lp(noise(DW), 500) * np.minimum(1, tt(DW) / 1.0) * np.minimum(1, (DW - tt(DW)) / 1.0), 0.02)
sweep(w(38.9), w(40.6) - w(38.9), 140, 110, 0.02)                                                        # il carroponte cala l'elemento
for i in range(3): put(sfx, w(42.0) + i * 0.9, chime(midi(72 + 3 * i), 1.0), 0.02)                      # le onde si spengono nell'acqua
lampo(w(46.0))
put(sfx, w(46.3), pop(420, 1050), 0.13)                                                                  # il fusto compare
for i, tg in enumerate([48.0, 48.15, 48.35, 48.45, 48.8, 48.85, 49.2, 49.35, 49.7, 49.8, 50.05, 50.15]):  # i rifiuti cadono nel fusto
    tonfo(w(tg) + 0.1, 0.09 - 0.003 * i, pan=float(rng.uniform(-0.3, 0.3)))
put(sfx, w(50.4), whoosh(0.6, 400, 1100), 0.05)                                                          # il contatore sale dal basso
for i in range(10): put(sfx, w(52.1) + i * (w(53.1) - w(52.1)) / 10, snap(), 0.02 + 0.002 * i, pan=0.1)   #   la lancetta ticchetta fino al confine LOW/MEDIUM
put(sfx, w(53.7), whoosh(0.5, 1100, 400), 0.04)                                                          # il contatore riscende
put(sfx, w(54.2), whoosh(w(55.4) - w(54.2), 400, 900), 0.05)                                             # la camera va alla casa
put(sfx, w(55.6), whoosh(w(57.4) - w(55.6), 900, 1500), 0.025)                                           # la facciata diventa trasparente
put(sfx, w(56.0), snap(), 0.06); sweep(w(56.1), 1.2, 110, 120, 0.012)                                    # si accendono luci e lavatrice
put(sfx, w(59.0), whoosh(0.6, 1600, 500), 0.05); put(sfx, w(59.45), pop(260, 520, 0.1), 0.12)            # il mattone scende e si ferma; compare la bilancia
for i in range(4): put(sfx, w(60.6) + i * 0.18, chime(midi(91 + 2 * i), 0.6), 0.02)                      # il pezzetto che brilla scende
put(sfx, w(61.4), chime(midi(84), 1.0), 0.05); put(sfx, w(61.45), chime(midi(91), 0.8), 0.03)            #   si posa: 5 grammi
put(sfx, w(62.2), whoosh(0.5, 500, 1600), 0.04)                                                          # il mattone se ne va
put(sfx, w(63.0), whoosh(w(64.2) - w(63.0), 900, 400), 0.05)                                             # la camera torna sulla centrale
sweep(w(64.6), 1.0, 500, 140, 0.03)                                                                      # la centrale si spegne
put(sfx, w(64.9), pop(420, 1050), 0.12)                                                                  # il cartello CHIUSO
for i, tg in enumerate([68.2, 68.9, 69.5]): put(sfx, w(tg), pop(420 + 60 * i, 1050 + 60 * i), 0.12, pan=-0.4 + 0.4 * i)   # ospedale, fabbrica, provette
put(sfx, w(70.6) - 0.15, pop(1050, 420), 0.09)
put(sfx, w(70.4), lp(noise(1.2), 120) * np.sin(np.pi * tt(1.2) / 1.2), 0.25)                             # la centrale sprofonda
for i in range(13): put(sfx, w(71.6 + i * (74.9 - 71.6) / 13), pop(500 + 40 * i, 1100 + 40 * i, 0.08), 0.07, pan=-0.4 + i * 0.065)   # le 13 piscine
put(sfx, w(73.2), pop(700, 1400, 0.08), 0.06, pan=0.3)                                                   # il bagnante stupito
put(sfx, w(76.0), pop(1050, 420), 0.09)                                                                  # le piscine spariscono
put(sfx, w(76.5), lp(noise(1.0), 160) * np.sin(np.pi * tt(1.0)) , 0.18); put(sfx, w(77.4), chime(midi(84), 1.0), 0.03)   # la centrale risale accesa
put(sfx, w(78.0), pop(420, 1050), 0.12); put(sfx, w(78.3), pop(480, 1150), 0.1)                          # fusto e busto
put(sfx, w(80.8) - 0.15, pop(1050, 420), 0.09)
put(sfx, w(82.3), pop(700, 1400, 0.08), 0.1, pan=0.6)                                                    # la mascotte indica i commenti
put(sfx, w(84.4) - 0.2, pop(950, 320, 0.16), 0.2, pan=0.6)                                               # la mascotte esce

# ---------------- riverbero ed esportazione
ir = rng.standard_normal((int(1.1 * SR), 2)) * np.exp(-tt(1.1) * 5.5)[:, None]; ir = hp(ir.T, 300).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.22); sfx = verb(sfx, 0.18)
endf = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1)[:, None]
sf.write('music9.wav', mus * endf, SR, subtype='PCM_24'); sf.write('sfx9.wav', sfx * endf, SR, subtype='PCM_24')
print('picchi', np.abs(mus).max(), np.abs(sfx).max(), 'accordo finale', round(TF, 2))
