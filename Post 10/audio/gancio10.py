# Puntata 10 — gancio sonoro della B1 (richiesta dell'autore del 04/12/2026: un effetto o una musica nella prima battuta che poi
# dissolve nelle battute successive, per l'engagement; più prove fra cui scegliere). Quattro prove, tutte in la minore, che sulla
# B2 («E tu stai benissimo») si risolvono o si spengono verso la musica del canale. Il livello e la dissolvenza (fino alla fine
# della B3) li decide mix10.py; qui c'è solo il suono, a piena forza.
#   A «Battito»: cuore basso e bordone scuro, salita breve e colpo profondo su «rompe»; nella B2 il battito rallenta e si calma.
#   B «Pulsazione»: basso a sedicesimi da trailer (100 bpm) con il filtro che si apre, hi-hat, colpo su «rompe»; nella B2 si
#      risolve in un accordo di do maggiore di kalimba e si spegne.
#   C «Glitch»: scatti digitali e rumore «rotto» che accelerano con le crepe, piatto al contrario verso «rompe», poi un colpo
#      e una frenata a nastro all'inizio della B2.
#   D «Kalimba forte»: il tema del canale in primo piano dal primo fotogramma, con cassa sui quarti e un riff in la minore;
#      nella B2 passa al maggiore e scende al livello normale della musica.
from strumenti10 import *

T_ROMPE = w(2.2); T_B2 = w(4.2); T_B1F = w(3.7)
def saw(f, dur, nh=12):
    t = tt(dur); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, nh + 1)) * 0.6
def impatto(bus, t0, amp=1.0):   # colpo cinematografico: cassa profonda, sub che scende, rumore scuro e luccichio
    put(bus, t0, kick(1.0) * 1.2, 0.9 * amp)
    t = tt(1.6); f = 55 * (32 / 55) ** (t / 1.6); put(bus, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2), 0.8 * amp)
    put(bus, t0, lp(noise(1.2), 900) * np.exp(-tt(1.2) * 4), 0.35 * amp)
    for i, m in enumerate([81, 88, 93]): put(bus, t0 + 0.02 * i, chime(midi(m), 1.6), 0.12 * amp, pan=-0.4 + 0.4 * i)
def riser(bus, t0, t1, amp=1.0, lo=400, hi=5000):
    d = t1 - t0; put(bus, t0, whoosh(d, lo, hi, shape='rise'), 0.5 * amp)
def nuovo(): return np.zeros((N, 2))

# ---------------- A «Battito»
A = nuovo()
put(A, 0, lp(pad([33, 45, 52], T_B2 + 2.0, 0.05, 2.5), 700), 0.9)                          # bordone la + mi, scuro
t, per = 0.0, 0.78
while t < w(12.2):
    calma = np.clip((t - T_B2) / (w(8.7) - T_B2), 0, 1)                                     # nella B2 il cuore rallenta e si calma
    a = 1.0 - 0.75 * calma
    for dt, g in [(0, 1.0), (0.2, 0.6)]:                                                    # lub-dub
        tk = tt(0.35); f = 38 + 50 * np.exp(-tk * 30)
        put(A, t + dt, lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 11), 300), 0.95 * g * a)
    t += per * (1 + 0.45 * calma)
riser(A, T_ROMPE - 0.7, T_ROMPE, 0.6, 300, 3000); impatto(A, T_ROMPE, 0.9)

# ---------------- B «Pulsazione»
Bb = nuovo()
SEQ = [45, 45, 57, 45, 45, 45, 52, 45, 41, 41, 53, 41, 41, 41, 48, 41]                       # la, poi fa (Am → F), sedicesimi
i, t = 0, 0.0
while t < T_B2 + 0.6:
    m = SEQ[i % 16]; u = np.clip(t / T_ROMPE, 0, 1)
    cut = 250 + 2600 * u ** 1.6 if t < T_ROMPE else 2400 - 1600 * np.clip((t - T_ROMPE) / (T_B2 + 0.6 - T_ROMPE), 0, 1)
    nota = fade(lp(saw(midi(m), 0.14), cut) * np.exp(-tt(0.14) * 9), 0.003, 0.03)
    put(Bb, t, nota, 0.55 * (1.0 if i % 4 == 0 else 0.7), pan=0.15 if i % 2 else -0.15)
    if i % 2 == 1: put(Bb, t, shaker(), 0.25, pan=0.3)
    if i % 4 == 0 and t < T_ROMPE: put(Bb, t, kick(), 0.35)
    i += 1; t += BEAT / 4
put(Bb, 0, lp(pad([45, 57, 60, 64], T_B2, 0.3, 0.6), 1200), 0.35)
riser(Bb, T_ROMPE - 0.9, T_ROMPE, 0.7, 500, 6000); impatto(Bb, T_ROMPE, 1.0)
put(Bb, T_B2, pad([48, 55, 60, 64, 67], 2.4, 0.05, 2.0), 0.5)                                 # risoluzione in do maggiore
for j, m in enumerate([60, 64, 67, 72, 76]): put(Bb, T_B2 + j * 0.06, kal(m, 2.0, 1.2), 0.45, pan=-0.4 + j * 0.2)

# ---------------- C «Glitch»
C = nuovo()
def crush(x, hold=8, bits=5):
    y = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** bits; return np.round(y * q) / q
tg = 0.0; k = 0
while tg < T_B2 - 0.15:
    gap = 0.34 * (1 - 0.75 * np.clip(tg / T_B1F, 0, 1)) + 0.04                              # sempre più fitto, come le crepe
    d = 0.03 + 0.05 * rng.random()
    burst = crush(bp(noise(d), 800 + 3000 * rng.random(), 9000), hold=int(4 + 10 * rng.random()), bits=4) * np.exp(-tt(d) * 30)
    put(C, tg, burst, 0.5, pan=float(rng.uniform(-0.8, 0.8)))
    if k % 3 == 0: put(C, tg, crush(np.sin(2 * np.pi * (220 * 2 ** rng.integers(0, 4)) * tt(0.06)) * np.exp(-tt(0.06) * 25), 6, 3), 0.25, pan=float(rng.uniform(-0.5, 0.5)))
    tg += gap; k += 1
put(C, 0, lp(pad([33, 45], T_B2, 0.05, 0.5), 400), 0.6)                                      # sotto, un ronzio scuro
d = T_ROMPE - 0.1; rev = hp(noise(d), 3000) * (np.arange(int(d * SR)) / (d * SR)) ** 3        # piatto al contrario verso «rompe»
put(C, 0.1, rev, 0.35)
impatto(C, T_ROMPE, 0.8)
tt5 = tt(0.45); fstop = 220 * (40 / 220) ** (tt5 / 0.45)                                      # frenata a nastro all'inizio della B2
put(C, T_B2 - 0.25, fade(lp(np.sign(np.sin(2 * np.pi * np.cumsum(fstop) / SR)), 1200) * (1 - tt5 / 0.45), 0.002, 0.05), 0.25)

# ---------------- D «Kalimba forte»
D = nuovo()
RIFF = [(0, 69), (0.5, 72), (1, 76), (1.5, 72), (2, 77), (2.5, 76), (3, 72), (3.5, 69)]    # in ottavi, la minore → fa
nbar = int(np.ceil(T_B2 / BAR)) + 1
for b in range(nbar):
    t0 = b * BAR
    if t0 > T_B2 + 0.1: break
    ch = 'Am' if b % 2 == 0 else 'F'; bs, ts = CH[ch]
    put(D, t0, pad(ts, BAR, 0.05, 0.5), 0.3); put(D, t0, bass(bs + 12, 0.9), 0.5); put(D, t0 + 1.5 * BEAT, bass(bs + 12, 0.5), 0.35)
    for q in range(4): put(D, t0 + q * BEAT, kick() if q % 2 == 0 else snap(), 0.45 if q % 2 == 0 else 0.2)
    for o, m in RIFF: put(D, t0 + o * BEAT, kal(m, 1.4, 1.3), 0.5 if o % 1 == 0 else 0.38, pan=-0.3 if int(o * 2) % 2 else 0.3)
put(D, T_ROMPE, kick(), 0.6); put(D, T_ROMPE, chime(midi(93), 1.4), 0.15)
put(D, T_B2, pad([48, 55, 60, 64, 67], 2.4, 0.05, 1.6), 0.4)                                  # nella B2 il maggiore
for j, m in enumerate([72, 76, 79, 84]): put(D, T_B2 + j * 0.3, kal(m, 1.6, 1.2), 0.45, pan=-0.3 + j * 0.2)

ir = rng.standard_normal((int(1.4 * SR), 2)) * np.exp(-tt(1.4) * 4.5)[:, None]; ir = hp(ir.T, 250).T; ir /= np.sqrt((ir ** 2).sum(0))
def verb(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
for nome, x, wet in [('A', A, 0.25), ('B', Bb, 0.2), ('C', C, 0.15), ('D', D, 0.22)]:
    y = verb(x, wet); y /= np.abs(y).max() + 1e-9
    sf.write('gancio10_%s.wav' % nome, y * 0.9, SR, subtype='PCM_24'); print(nome, 'ok')
