#!/usr/bin/env python3
"""Beat della puntata 15 v3: 150 bpm, la minore, tempi da times.json (render15.py times).
Struttura (battute da 1,6 s): 0 intro · 1-2 groove · 3-6 pieno (arpeggio, stab, percussioni)
· 7-8 pieno + melodia · 9 rullata e salita · 10 colpo finale, poi STABILE (la maggiore) e silenzio.
Alfa = colpo profondo, beta = zap, gamma = scintillio. Scrive beat15_raw.wav."""
import json, wave
import numpy as np
from scipy.signal import butter, sosfilt

TM = json.load(open("times.json"))
SR = 48000
BEAT = 60 / TM["bpm"]; BAR = 4 * BEAT; S16 = BEAT / 4
DUR = TM["dur"]; T0 = TM["t0"]; T_STABLE = TM["t_stable"]; T_SIL = DUR - 0.5
T_LAST = TM["hits"][-1]["t"]
n = int(DUR * SR)
L = np.zeros(n); R = np.zeros(n)
rng = np.random.default_rng(15)

def tt(d): return np.arange(int(d * SR)) / SR
def add(sig, t0, gain=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i >= n or i < 0: return
    s = sig[: n - i] * gain
    L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan)); R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, f1, f2): return sosfilt(butter(2, [f1, f2], 'band', fs=SR, output='sos'), x)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, t): return 2 * ((f * t) % 1.0) - 1
def sq(f, t, pw=0.5): return np.where((f * t) % 1.0 < pw, 1.0, -1.0)
def swing(q): return S16 * 0.18 if q % 2 else 0.0          # sedicesimi in levare un po' in ritardo

# ---------- strumenti
def kick():
    t = tt(0.32); f = 48 + 130 * np.exp(-t * 36)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    s += 0.35 * np.exp(-t * 350) * rng.standard_normal(len(t))
    return np.tanh(1.8 * s)
def clap():
    t = tt(0.2)
    s = bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 22)
    for o in (0.007, 0.014): s[int(o * SR):] += 0.5 * s[:len(s) - int(o * SR)]
    return s + 0.45 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 32)
def snare_ghost():
    t = tt(0.08); return bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 55)
def hat(d=0.03, f=8000):
    t = tt(d); return hp(rng.standard_normal(len(t)), f) * np.exp(-t * (3.5 / d))
def shaker():
    t = tt(0.05); e = np.minimum(1, t / 0.012) * np.exp(-t * 70)
    return bp(rng.standard_normal(len(t)), 5000, 11000) * e
def rim():
    t = tt(0.06)
    return (np.sin(2 * np.pi * 1700 * t) * 0.6 + bp(rng.standard_normal(len(t)), 2000, 5000)) * np.exp(-t * 80)
def tom(f):
    t = tt(0.3); ff = f * (1 + 0.6 * np.exp(-t * 25))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 11)
def crash(d=1.8):
    t = tt(d); return hp(rng.standard_normal(len(t)), 4500) * np.exp(-t * 2.2) * np.minimum(1, t / 0.003)
def bassnote(f, d, cut=900):
    t = tt(d)
    s = 0.55 * saw(f, t) + 0.35 * saw(f * 1.006, t) + 0.6 * np.sin(2 * np.pi * f * t)
    env = np.minimum(1, t / 0.003) * np.exp(-t * 5)
    cutoff = cut * (1 + 2.5 * np.exp(-t * 25))         # "pluck" del filtro
    return np.tanh(1.3 * lp(s * env, float(np.mean(cutoff))))
def stab(notes, d=0.16, cut=3200):
    t = tt(d); s = sum(saw(midi(m), t) + saw(midi(m + 0.1), t) for m in notes)
    return lp(s * np.exp(-t * 18), cut) / len(notes)
def pluck(f, d=0.16, bright=1.0):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * (16 + 12 * h / bright)) for h in range(1, 7))
def lead(f, d):
    t = tt(d)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.15)
    ph = np.cumsum(f * vib) / SR
    s = 0.5 * (2 * (ph % 1) - 1) + 0.5 * np.where(ph % 1 < 0.3, 1.0, -1.0)
    env = np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03) * (0.7 + 0.3 * np.exp(-t * 6))
    return lp(s * env, 2600)
def pad(notes, d, cutoff=1800):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        for det in (-0.08, 0.0, 0.08): s += saw(midi(m + det), t + rng.random())
    return lp(s, cutoff, 2) * np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.25) / (len(notes) * 3)
def alpha_hit():
    t = tt(0.75); f = 30 + 100 * np.exp(-t * 8)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    body = lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 12) * 1.5
    crack = bp(rng.standard_normal(len(t)), 120, 1200) * np.exp(-t * 30)
    return np.tanh(2.2 * (boom + body + 0.6 * crack))
def beta_hit():
    """«tic» secco: transiente, risonanza stretta a 3,2 kHz e una nota che scende"""
    t = tt(0.25)
    click = hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 400)
    res = sosfilt(butter(2, [3000, 3400], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t * 45) * 3
    f = 600 + 1500 * np.exp(-t * 70)
    blip = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35)
    return click * 0.8 + res + 0.8 * blip
def gamma_hit():
    """accordo cristallino (mi-si-mi) che resta sospeso"""
    t = tt(0.55)
    s = sum(g * np.sin(2 * np.pi * midi(m) * t + 0.3 * np.sin(2 * np.pi * 7 * t)) * np.exp(-t * dk)
            for m, g, dk in [(88, 0.6, 6), (95, 0.45, 8), (100, 0.3, 10)])
    return s * np.minimum(1, t / 0.004)
def gamma_swell():
    t = tt(0.16)
    return bp(rng.standard_normal(len(t)), 3000, 12000) * (t / 0.16) ** 3

def bell(f, d=2.5):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3)
            + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 5))

# ---------- armonia: Am F C G, poi Am F G E (tensione prima del finale)
CH = [(57, [57, 60, 64, 69]), (53, [53, 57, 60, 65]), (48, [55, 60, 64, 67]), (55, [55, 59, 62, 67]),
      (57, [57, 60, 64, 69]), (53, [53, 57, 60, 65]), (55, [55, 59, 62, 67]), (52, [52, 56, 59, 64])]
BASS16 = [0, None, None, 0, None, None, 12, None, 0, None, 7, None, None, 12, 0, None]   # sincopato
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
STAB16 = {2, 6, 10, 13}
# melodia (battute 7-8): (sedicesimo, nota, durata in sedicesimi)
MEL = [(0, 76, 3), (3, 74, 3), (6, 72, 2), (8, 71, 2), (10, 72, 2), (12, 74, 4),
       (16, 76, 3), (19, 79, 3), (22, 77, 2), (24, 76, 3), (27, 74, 2), (29, 71, 3)]

K, CL = kick(), clap()
side = np.ones(n)
NB = int(round(DUR / BAR + 0.5))
for b in range(NB):
    t0 = b * BAR
    if t0 >= T_LAST - 1e-6: break
    root, notes = CH[b % 8] if b < 9 else CH[7]
    if b == 0:
        add(pad([m + 12 for m in notes[1:]], BAR, 1000), t0, 0.55)
        for q in range(8, 16): add(shaker(), t0 + q * S16, 0.05 * (q - 7) / 8, 0.4)
        continue
    full = b >= 3
    add(pad(notes, BAR + 0.06, 2600 if full else 1600), t0, 0.42 if full else 0.5)
    sweep = (b - 3) / 5 if full else 0                        # il filtro dell'arpeggio si apre
    for q in range(16):
        tq = t0 + q * S16
        # cassa (quattro quarti) + cassa fantasma
        if q % 4 == 0 and b != 9:
            add(K, tq, 0.9)
            m = int(0.15 * SR); i = int(tq * SR)
            side[i:i + m] = np.minimum(side[i:i + m], 0.3 + 0.7 * np.linspace(0, 1, m) ** 0.7)
        if b in (4, 6, 8) and q == 14: add(K, tq, 0.45)
        # rullante / clap
        if q in (4, 12) and b != 9: add(CL, tq, 0.33, 0.1)
        if full and b != 9 and q in (7, 15): add(snare_ghost(), tq + swing(q), 0.08, -0.1)
        # shaker e hi-hat
        add(shaker(), tq + swing(q), (0.075 if q % 2 else 0.045) * (1.15 if q % 4 == 2 else 1), 0.4)
        if q % 4 == 2: add(hat(0.11, 6500), tq, 0.06 if full else 0.045, -0.25)
        if full and q in (3, 9, 11): add(rim(), tq + swing(q), 0.09, -0.5)
        # basso sincopato
        bn = BASS16[q]
        if bn is not None and b != 9:
            add(bassnote(midi(root - 24 + bn), S16 * 2.2, 700 + 900 * sweep), tq, 0.55)
        # arpeggio
        if full and b != 9:
            nt = notes[ARP[q % 8]] + (12 if q >= 8 else 0) + 12
            add(lp(pluck(midi(nt), 0.16, 0.6 + 1.6 * sweep), 1500 + 6000 * sweep), tq + swing(q), 0.07,
                0.55 if q % 2 else -0.55)
        # stab in levare
        if full and q in STAB16 and b != 9:
            add(stab([m + 12 for m in notes[1:]], 0.15, 2200 + 2500 * sweep), tq, 0.11, 0.2)
    # tom alla fine della battuta 4
    if b == 4:
        for j, f in enumerate([180, 150, 120, 95]):
            add(tom(f), t0 + (12 + j) * S16, 0.35, 0.4 - 0.25 * j)
    # melodia sulle battute 7-8
    if b in (7, 8):
        for (q16, m, dur) in MEL:
            q16 -= (b - 7) * 16
            if 0 <= q16 < 16: add(lead(midi(m), dur * S16 * 0.95), t0 + q16 * S16, 0.075, -0.15)
    # battuta 9: rullata che accelera e salita, tutto si apre sul colpo finale
    if b == 9:
        for q in range(16):
            reps = 1 if q < 8 else 2
            for r in range(reps):
                add(snare_ghost(), t0 + (q + r / reps) * S16, 0.06 + 0.17 * q / 15, 0.0)
        tr = tt(BAR)
        add(hp(bp(rng.standard_normal(len(tr)), 600, 9000) * (tr / BAR) ** 2, 400), t0, 0.22)
        add(np.sin(2 * np.pi * np.cumsum(midi(45) * 2 ** (2 * tr / BAR)) / SR) * (tr / BAR) * 0.15, t0)

L *= side; R *= side

# crash ai punti di sezione
for tb in (BAR, 3 * BAR, 7 * BAR):
    add(crash(), tb, 0.11, -0.3)
add(crash(2.6), T_LAST, 0.16, 0.3)

# introduzione: riser
t = tt(T0)
add(hp(bp(rng.standard_normal(len(t)), 400, 7000) * (t / T0) ** 2.5, 300), 0.0, 0.2)
add(np.sin(2 * np.pi * np.cumsum(140 + 420 * (t / T0) ** 2) / SR) * (t / T0) ** 2 * 0.12, 0.0)

# decadimenti — VAR sceglie i suoni di beta e gamma (0 = quelli della v6)
import sys
VAR = sys.argv[1] if len(sys.argv) > 1 else "0"

def ks_pluck(f, d=0.5, damp=0.996):
    """corda pizzicata (Karplus-Strong)"""
    N = int(SR / f); buf = rng.uniform(-1, 1, N); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % N]; buf[i % N] = damp * 0.5 * (buf[i % N] + buf[(i + 1) % N])
    return out
def crush(x, bits=5, hold=6):
    y = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** bits
    return np.round(y * q) / q

# ---- suoni di batteria (sintesi tipo 808 / 909)
F808 = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0]          # i 6 oscillatori «metallici» della 808
def metal(d, mult=1.0):
    t = tt(d); return sum(np.where((f * mult * t) % 1 < 0.5, 1.0, -1.0) for f in F808) / 6
def rimshot():         # 808 rimshot
    t = tt(0.07)
    s = 0.7 * np.sin(2 * np.pi * 1667 * t) + 0.6 * np.sin(2 * np.pi * 455 * t)
    s = bp(s + 0.3 * rng.standard_normal(len(t)), 400, 5000) * np.exp(-t * 90)
    return np.tanh(2 * s)
def snare909():
    t = tt(0.28)
    body = (np.sin(2 * np.pi * 185 * t) + 0.6 * np.sin(2 * np.pi * 330 * t)) * np.exp(-t * 25)
    noise = hp(lp(rng.standard_normal(len(t)), 9000), 1200) * np.exp(-t * 14)
    return np.tanh(1.4 * (0.6 * body + 0.9 * noise))
def snap():            # schiocco di dita
    t = tt(0.09)
    s = bp(rng.standard_normal(len(t)), 1500, 3800) * np.exp(-t * 70) * np.minimum(1, t / 0.0015)
    s += 0.3 * np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 120)
    return s * 1.6
def tom909(f=200):
    t = tt(0.35); ff = f * (1 + 0.5 * np.exp(-t * 30))
    s = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 9) + 0.15 * lp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 40)
    return np.tanh(1.3 * s)
def crash(d=1.4):
    t = tt(d)
    s = hp(metal(d, 1.0) * 0.6 + rng.standard_normal(len(t)) * 0.8, 5000)
    return s * np.exp(-t * 3.2) * np.minimum(1, t / 0.002)
def ride_bell(d=1.2):
    t = tt(d)
    bell = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((2560, 3.5), (3730, 4.5), (5140, 6), (6870, 8)))
    wash = hp(metal(d, 2.3), 6000) * np.exp(-t * 6) * 0.5
    return (0.5 * bell / 4 + wash) * np.minimum(1, t / 0.001)
def splash_rev(d=0.5):  # piatto al contrario (sale fino al colpo)
    c = crash(d)[::-1]
    return c * np.linspace(0, 1, len(c)) ** 1.5
def open_hat(d=0.45):
    t = tt(d)
    return hp(bp(metal(d, 1.0), 6000, 16000) + 0.4 * hp(rng.standard_normal(len(t)), 8000), 7000) * np.exp(-t * 7)

for h in TM["hits"]:
    pan = 0.35 * h["side"]; T = h["t"]
    if h["d"] == "a": add(alpha_hit(), T, 0.9 if T < T_LAST else 1.1, pan * 0.4)
    elif h["d"] == "b":
        if VAR == "0":
            add(beta_hit(), T, 0.38, pan); add(beta_hit(), T + 3 * S16, 0.12, -pan)
        elif VAR == "A": add(rimshot(), T, 0.42, pan * 0.5)
        elif VAR == "B": add(snare909(), T, 0.40, pan * 0.3)
        elif VAR == "C": add(snap(), T, 0.45, pan * 0.6)
        elif VAR == "D": add(tom909(210), T, 0.42, pan * 0.6); add(tom909(160), T + S16, 0.30, pan * 0.3)
    else:
        if VAR == "0":
            add(gamma_swell(), T - 0.16, 0.10, pan); add(gamma_hit(), T, 0.30, pan)
            for j in range(1, 4): add(gamma_hit(), T + j * 2 * S16, 0.30 * 0.45 ** j, pan * (-1) ** j)
        elif VAR == "A": add(crash(1.4), T, 0.30, pan)
        elif VAR == "B": add(ride_bell(1.2), T, 0.42, pan)
        elif VAR == "C": rv = splash_rev(0.5); add(rv, T - len(rv) / SR, 0.30, pan); add(crash(0.9), T, 0.22, pan)
        elif VAR == "D": add(open_hat(0.45), T, 0.32, pan); add(open_hat(0.3), T + 2 * S16, 0.12, -pan)

# colpo finale: tiene la tensione (mi), poi STABILE in la maggiore con campane
add(pad([52, 56, 59, 64], T_STABLE - T_LAST, 1800), T_LAST, 0.6)
add(bassnote(midi(28), T_STABLE - T_LAST), T_LAST, 0.55)
add(pad([57, 61, 64, 69, 73], T_SIL - T_STABLE, 2600), T_STABLE, 0.9)
add(bassnote(midi(33), 2.6), T_STABLE, 0.6)
add(K, T_STABLE, 0.6)
for i, m in enumerate([69, 73, 76, 81, 85]):
    add(bell(midi(m + 12)), T_STABLE + i * BEAT / 2, 0.16, -0.5 + i * 0.25)

fade_n = int(0.6 * SR); s_end = int(T_SIL * SR)
for ch in (L, R):
    ch[s_end - fade_n:s_end] *= np.linspace(1, 0, fade_n) ** 2
    ch[s_end:] = 0
    ch[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
st = np.stack([L, R], 1); st /= np.max(np.abs(st)) / 0.89
with wave.open(f"beat15_raw{VAR if VAR != chr(48) else str()}.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("ok", len(st) / SR)
