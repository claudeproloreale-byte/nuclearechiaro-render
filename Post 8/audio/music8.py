# Puntata 8 — musica ed effetti sonori sintetizzati. Stessi strumenti delle puntate 5–7 (100 bpm, do maggiore, kalimba),
# struttura sulle scene della puntata 8. Musica ed effetti usano i tempi "di scaletta" convertiti con warp8.json.
import numpy as np, soundfile as sf, json
from scipy.signal import butter, sosfilt, fftconvolve

WARP = json.load(open('warp8.json'))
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
SEZ = [(0.0, 'still', ['Am', 'F']),                      # B1: «Questo non è fumo!»
       (3.5, 'calm', ['C', 'G', 'Am', 'F']),             # B2: è acqua, la pentola
       (10.5, 'rise', ['Am', 'F']),                      # B3: la domanda, la camera si allontana
       (15.0, 'calm', ['C', 'G', 'Am', 'F']),            # B4–B5: dentro la centrale, la torta, il termometro, carbone e gas
       (29.5, 'still', ['Am', 'F', 'C', 'G']),           # B6–B7: il condensatore e i tre circuiti
       (42.5, 'groove', ['C', 'G', 'Am', 'F']),          # B8: la centrale sul mare
       (49.0, 'calm', ['F', 'C', 'G', 'Am']),            # B9: le torri, la torta 26/74
       (56.5, 'still', ['Am', 'F', 'Dm', 'G']),          # B10: dentro la torre
       (64.5, 'calm', ['C', 'G', 'Am', 'F']),            # B11: la nuvola, il fiato d'inverno
       (71.5, 'calm', ['F', 'G']),                       # B12: l'acqua fresca torna
       (76.0, 'groove', ['C', 'G', 'Am', 'F'])]          # B13–B14: le torri fra le nuvole, i commenti
TF = w(83.9)
kend = int(TF / BAR)
for n, (ts, kind, chs) in enumerate(SEZ):
    k0 = int(round(w(ts) / BAR)); k1 = int(round(w(SEZ[n + 1][0]) / BAR)) if n + 1 < len(SEZ) else kend
    for i, k in enumerate(range(k0, k1)): sezione(k, kind, chs[i % len(chs)], i)
# nella B1 un tappeto continuo (La minore) sotto il gancio
put(mus, 0, pad([57, 60, 64, 69], w(3.5), 0.4, 0.8), 0.3)
# la mascotte esce: accordo finale
put(mus, TF, pad([48, 55, 60, 64, 67, 72], 0.5, 0.02, 1.4), 0.36)
for i, m in enumerate([60, 64, 67, 72, 76, 79, 84]): put(mus, TF + i * 0.035, kal(m, 1.6, 1.2), 0.28, pan=-0.5 + i * 0.16)
put(mus, TF, bass(36, 1.2), 0.45); put(mus, TF, kick(), 0.36)

# ---------------- effetti sonori: uno discreto per evento visivo (tempi di scaletta -> reali)
def soffio(t0, dur, amp, lo=2500):   # vapore, fiato
    put(sfx, t0, hp(noise(dur), lo) * np.sin(np.pi * tt(dur) / dur) ** 2, amp)
put(sfx, w(0.2), pop(320, 950), 0.2, pan=0.6)                                                           # la mascotte compare nell'angolo
put(sfx, w(0.6), chime(midi(84), 0.9), 0.05, pan=0.4); put(sfx, w(0.66), chime(midi(91), 0.9), 0.035, pan=0.5)   # «non è fumo!»: dito e mano sulla nuvola
put(sfx, w(6.8), pop(420, 1050), 0.14)                                                                  # la pentola compare
for i in range(6): put(sfx, w(7.3) + i * 0.33 + rng.uniform(0, 0.1), pop(900 + 120 * i, 1500 + 120 * i, 0.04), 0.035)   # bolle nella pentola
soffio(w(7.4), 1.6, 0.018)                                                                              #   e il suo vapore
put(sfx, w(10.4) - 0.15, pop(1050, 420), 0.09)                                                          # la pentola sparisce
put(sfx, w(10.6), whoosh(w(14.2) - w(10.6), 900, 400), 0.05)                                            # la camera si allontana sulla collina
put(sfx, w(15.4), whoosh(w(17.0) - w(15.4), 400, 1300), 0.06)                                           # cupola e sala turbine si aprono
put(sfx, w(18.6), pop(420, 1050), 0.13)                                                                 # compare la torta
put(sfx, w(19.7), chime(midi(84), 1.2), 0.05); put(sfx, w(19.75), chime(midi(88), 1.0), 0.03)           #   lo spicchio giallo, «un terzo»
put(sfx, w(22.9), whoosh(0.5, 900, 2200), 0.04)                                                         # lo spicchio arancione si stacca
sweep(w(23.3), w(26.4) - w(23.3), 300, 700, 0.02)                                                       #   e diventa un termometro che sale
put(sfx, w(27.0), pop(420, 1050), 0.12, pan=-0.3); put(sfx, w(28.1), pop(480, 1150), 0.12, pan=0.3)     # carbone e gas
put(sfx, w(29.4) - 0.15, pop(1050, 420), 0.09)                                                          # le icone spariscono
put(sfx, w(29.6), whoosh(w(31.4) - w(29.6), 500, 1400), 0.05)                                           # zoom sul condensatore
for tg, m in ((31.5, 72), (32.3, 76), (33.1, 79)): put(sfx, w(tg), chime(midi(m), 1.2), 0.045)          # i tre circuiti si accendono
put(sfx, w(36.2), whoosh(w(38.4) - w(36.2), 1200, 500), 0.04)                                           # zoom indietro
put(sfx, w(38.3), chime(midi(91), 0.8), 0.03); put(sfx, w(38.4), chime(midi(96), 0.8), 0.02)            # le pareti dove passa il calore
put(sfx, w(42.7), whoosh(w(44.5) - w(42.7), 400, 900), 0.05)                                            # la collina gira verso il mare
DM = w(48.6) - w(45.0)                                                                                  # l'acqua entra ed esce dai tubi
put(sfx, w(45.0), lp(noise(DM), 700) * np.sin(np.pi * tt(DM) / DM) ** 1.5, 0.05)
for i in range(8): put(sfx, w(45.2) + i * DM / 8 + rng.uniform(0, 0.15), pop(600, 300, 0.06), 0.03, pan=float(rng.uniform(-0.5, 0.5)))
put(sfx, w(49.0), whoosh(w(50.8) - w(49.0), 900, 400), 0.05)                                            # la collina torna alle torri
put(sfx, w(51.7), pop(420, 1050), 0.13); put(sfx, w(52.4), chime(midi(79), 1.0), 0.035)                 # torta 26/74
put(sfx, w(56.4) - 0.15, pop(1050, 420), 0.09)
put(sfx, w(57.2), whoosh(w(58.3) - w(57.2), 400, 1200), 0.05)                                           # la torre diventa trasparente
DP = w(74.0) - w(58.4)                                                                                  # la pioggia nella torre
put(sfx, w(58.4), hp(noise(DP), 1800) * np.minimum(1, tt(DP) / 1.2) * np.minimum(1, (DP - tt(DP)) / 1.0), 0.012)
soffio(w(60.3), 1.8, 0.02, 3500)                                                                        # «evapora»
put(sfx, w(61.8), whoosh(2.0, 300, 900), 0.05)                                                          # l'aria entra dal basso e sale
put(sfx, w(64.6), whoosh(w(67.2) - w(64.6), 500, 1200), 0.04)                                           # la camera sale alla bocca della torre
put(sfx, w(68.9), pop(420, 1050), 0.13); soffio(w(69.4), 1.0, 0.03, 1500)                               # l'omino e il suo fiato
put(sfx, w(71.4) - 0.15, pop(1050, 420), 0.09)
put(sfx, w(71.5), whoosh(w(73.2) - w(71.5), 1200, 500), 0.04)                                           # la camera scende
put(sfx, w(72.0), chime(midi(76), 1.2), 0.035); put(sfx, w(72.3), chime(midi(72), 1.2), 0.03)           # l'acqua torna fresca
put(sfx, w(75.6), whoosh(w(77.6) - w(75.6), 400, 900), 0.05)                                            # inquadratura larga sulle torri
put(sfx, w(81.9), pop(700, 1400, 0.08), 0.1, pan=0.6)                                                   # la mascotte indica i commenti
put(sfx, w(83.9) - 0.2, pop(950, 320, 0.16), 0.2, pan=0.6)                                              # la mascotte esce

# ---------------- riverbero ed esportazione
ir = rng.standard_normal((int(1.1 * SR), 2)) * np.exp(-tt(1.1) * 5.5)[:, None]; ir = hp(ir.T, 300).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = verb(mus, 0.22); sfx = verb(sfx, 0.18)
endf = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1)[:, None]
sf.write('music8.wav', mus * endf, SR, subtype='PCM_24'); sf.write('sfx8.wav', sfx * endf, SR, subtype='PCM_24')
print('picchi', np.abs(mus).max(), np.abs(sfx).max(), 'accordo finale', round(TF, 2))
