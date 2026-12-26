# Puntata 17 — MUSICA ed EFFETTI. Uso: python3 audio17.py (da ep17/audio) → musica.wav, effetti.wav, mix17.wav
# Kalimba originale, do maggiore, 100 bpm; l'umore segue la storia (festa, progetto, Chernobyl, seggio, spegnimento, oggi).
# Tutto si aggancia a parole.json: con la voce vera si sposta da solo. Con voice_fx.wav (da voce17.py) il mix abbassa la musica sotto la voce (−14 LUFS).
import numpy as np, soundfile as sf, json, os, subprocess, re
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; J = json.load(open('battute.json')); B, EXIT, END = J['B'], J['EXIT'], J['END']; PAR = json.load(open('parole.json'))
def P(i, w, n=0, fine=False): return [p for p in PAR if p[0] == i and p[1].lower() == w.lower()][n][3 if fine else 2]
fra = lambda a, b: (B[a][1] + B[b][0]) / 2
T_ITA, T_SEG, T_ITA2, T_SMR, T_EU, T_POD = fra('b2', 'b3'), fra('b5', 'b6'), fra('b7', 'b8'), fra('b11', 'b12'), fra('b12', 'b14'), fra('b14', 'b15')
TRENTA, OGGI, RIPA, ZERO = P('b14', 'anni') - .2, P('b15', 'Oggi'), P('b15', 'ripartiamo'), P('b15', 'zero')
LAT, GAR, TRI, PI0, PI1, SVA, CAO, CHE = P('b3', 'Latina') + .05, P('b3', 'Garigliano') + .05, P('b3', 'Vercellese') - .1, P('b4', 'piano') - .1, P('b4', 'nuove', 0, True) + .1, P('b4', 'realizzata') - .35, P('b4', 'Caorso'), P('b5', 'disastro')
BAS, SP1, SP2, RIP, FUK, RIV, CON = P('b8', 'politica'), P('b8', 'fermano'), P('b8', 'ultime'), P('b9', 'riproviamo') - .5, P('b9', 'Fukushima'), P('b9', 'rivota') - .1, P('b9', '94')
N = int(SR * (END + 0.05)); rng = np.random.default_rng(17); mus, fx = np.zeros((N, 2)), np.zeros((N, 2))
tt = lambda d: np.arange(int(d * SR)) / SR
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
lp, hp, bp = lambda x, f: filt(x, f, 'lowpass'), lambda x, f: filt(x, f, 'highpass'), lambda x, a, b: filt(x, [a, b], 'bandpass')
def env(n, a, r): e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def put(bus, t0, x, amp=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0 or i >= N: return
    x = x[:N - i]; bus[i:i + len(x), 0] += x * amp * np.cos((pan + 1) * np.pi / 4) * 1.414; bus[i:i + len(x), 1] += x * amp * np.sin((pan + 1) * np.pi / 4) * 1.414
# ---- strumenti
def kalimba(f, d=1.6): t = tt(d); return (np.sin(2*np.pi*f*t) + 0.28*np.sin(2*np.pi*2.01*f*t)*np.exp(-t*6) + 0.14*np.sin(2*np.pi*5.95*f*t)*np.exp(-t*22) + 0.06*lp(rng.standard_normal(len(t)), 3000)*np.exp(-t*90))*np.exp(-t*3.2)*env(len(t), 0.003, 0.15)
def glock(f, d=1.4): t = tt(d); return (np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*5) + 0.2*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*9))*np.exp(-t*3)*env(len(t), 0.001, 0.1)
def archi(ms, d, a=0.5, r=0.9, taglio=1300):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-0.09, 0.08): f = mtof(m + det); x += sum(np.sin(2*np.pi*f*k*t + k*1.3)/k for k in range(1, 8))
    return lp(x, taglio)*(1 + 0.05*np.sin(2*np.pi*4.6*t))/(2*len(ms))*env(len(t), a, r)
def basso(f, d=1.1): t = tt(d); return (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t)*np.exp(-t*5))*np.exp(-t*2.4)*env(len(t), 0.006, 0.1)
def shaker(): t = tt(0.09); return hp(rng.standard_normal(len(t)), 6000)*np.exp(-t*50)*env(len(t), 0.008, 0.02)
# ---- musica: battute da 2,4 s (100 bpm); accordi e figura cambiano con la sezione
BEAT = 0.6; BAR = 4*BEAT
AC = {'C': (48, [60, 64, 67, 72]), 'G': (43, [59, 62, 67, 71]), 'F': (41, [60, 65, 69, 72]), 'a': (45, [60, 64, 69, 72]), 'e': (40, [59, 64, 67, 71]), 'd': (38, [57, 62, 65, 69])}
GIRI = {'festa': ['C', 'F', 'C', 'G'], 'strada': ['C', 'a', 'F', 'G'], 'cupo': ['a', 'e'], 'seggio': ['F', 'C', 'd', 'G'], 'spento': ['a', 'F', 'd', 'e'], 'oggi': ['F', 'G', 'C', 'a']}
FIG = {'festa': [0, 2, 3, 2, 1, 2, 3, 1], 'strada': [0, None, 2, 1, 3, None, 2, 1], 'cupo': [0, None, None, None, 1, None, None, None], 'seggio': [0, 2, None, 2, 1, None, 3, None], 'spento': [0, None, 1, None, 2, None, 1, None], 'oggi': [0, 1, 2, 3, 2, 1, 2, 3]}
MEL = {'festa': [(0, 76), (1, 79), (2, 84), (3, 79)], 'oggi': [(0, 72), (1.5, 76), (2.5, 79)], 'strada': [(0, 79), (2, 76)], 'seggio': [(0, 77), (1.5, 76), (3, 74)], 'spento': [(0, 76), (2, 72)], 'cupo': []}
def sez(t):
    if t < T_ITA - 0.6: return 'festa'
    if t < CHE - 1.2: return 'strada'
    if t < T_SEG - 0.4: return 'cupo'
    if t < T_ITA2 - 0.6: return 'seggio'
    if t < RIP - 0.8: return 'spento'
    if t < FUK - 1.0: return 'oggi'
    if t < B['b10'][0] - 0.8: return 'spento'
    if t < T_EU - 0.5: return 'strada' if t < B['b11'][0] - 0.8 else 'oggi'
    if t < T_POD - 0.5: return 'strada'
    if OGGI - 0.9 < t < B['b16'][0] - 0.9: return 'strada'
    return 'festa'
t0, k, prec = 0.05, 0, None
while t0 < END - 0.8:
    s = sez(t0); k = 0 if s != prec else k + 1; prec = s; b, ch = AC[GIRI[s][k % len(GIRI[s])]]; tacet = CHE - 0.1 < t0 + 0.8 < CHE + 1.2
    q = {'festa': 1, 'strada': .85, 'cupo': .5, 'seggio': .8, 'spento': .6, 'oggi': .95}[s]
    if not tacet:
        for j, n in enumerate(FIG[s]):
            if n is not None: put(mus, t0 + j*BEAT/2, kalimba(mtof(ch[n] + (12 if s in ('festa', 'oggi') else 0))), 0.20*q*(1.15 if j % 4 == 0 else 0.85), -0.25 + 0.17*(n or 0))
        if k % 2 == 0 or s == 'festa':
            for u, m in MEL[s]:
                m2 = min(ch, key=lambda c: abs(c + 12 - m)) + 12; put(mus, t0 + u*BEAT, kalimba(mtof(m2 + 12), 2.0), 0.15*q, 0.25)
        put(mus, t0, basso(mtof(b)), 0.34*q); 
        if s in ('festa', 'seggio', 'oggi'): put(mus, t0 + 2*BEAT, basso(mtof(b + 7), 0.8), 0.20*q)
        if s in ('festa', 'oggi', 'seggio'):
            for j in range(8): put(mus, t0 + j*BEAT/2, shaker(), 0.030 if j % 2 else 0.018, 0.4)
    put(mus, t0, archi([c - (12 if s in ('cupo', 'spento') else 0) for c in ch[:3]], BAR + 0.8, 0.5, 0.8, 700 if s in ('cupo', 'spento') else 1400), {'cupo': 0.30, 'spento': 0.24}.get(s, 0.12))
    t0 += BAR
put(mus, END - 1.75, kalimba(mtof(84), 1.7), 0.25); put(mus, END - 1.75, kalimba(mtof(72), 1.7), 0.25); put(mus, END - 1.75, basso(mtof(48), 1.6), 0.35)
ir_t = tt(1.4); ir = np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*4.2) for _ in range(2)], 1); ir[:int(0.012*SR)] = 0
mus += np.stack([fftconvolve(lp(mus[:, i], 5000), ir[:, i])[:N] for i in range(2)], 1)*0.16/np.sqrt((ir**2).sum(0)).mean()
# ---- effetti
def soffio(d, f0, f1, forma=2.0):
    n = int(d*SR); x = rng.standard_normal(n); out = np.zeros(n); K = 24
    for i in range(K): a, b = i*n//K, (i + 1)*n//K; fc = f0*(f1/f0)**(i/K); w = min(n, b + 600); s = bp(x[max(0, a - 600):w], fc*0.6, fc*1.6); m = np.zeros(n); m[max(0, a - 600):w] = s*np.hanning(w - max(0, a - 600)); out += m
    u = np.arange(n)/n; return out*np.sin(np.pi*u**0.7)**forma
def tonfo(f=70, d=0.6): t = tt(d); return np.sin(2*np.pi*(f*t + f*0.9*(1 - np.exp(-t*18))/18))*np.exp(-t*7)*env(len(t), 0.002, 0.05)
def bloop(f0, f1, d=0.2): t = tt(d); fr = f0 + (f1 - f0)*(t/d)**0.6; return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*t/d)**0.8
def scatto(): t = tt(0.05); return bp(rng.standard_normal(len(t)), 1200, 5000)*np.exp(-t*110) + 0.5*np.sin(2*np.pi*900*t)*np.exp(-t*140)
def carta(d=0.3): return hp(soffio(d, 2500, 5200, 1.2), 1800)
def rulli(t0): [put(fx, t0 + 0.05 + i*0.075, scatto(), 0.20 - 0.015*i, 0.05*i) for i in range(6)]
def accende(t0, m): put(fx, t0 + 0.22, tonfo(110, 0.35), 0.55); [put(fx, t0 + 0.34 + 0.07*i, glock(mtof(m + d)), 0.11) for i, d in enumerate((0, 4, 7, 12))]
def spegne(t0): t = tt(0.55); put(fx, t0, np.sin(2*np.pi*np.cumsum(420*np.exp(-t*3.2) + 40)/SR)*env(len(t), 0.01, 0.3), 0.26); put(fx, t0, scatto(), 0.35)
# podio
for i in range(5): put(fx, 0.02 + 0.09*i, glock(mtof([72, 76, 79, 84, 88][i])), 0.13, -0.4 + 0.2*i)
t = tt(3.2); put(fx, 0.05, bp(rng.standard_normal(len(t)), 700, 3000)*(0.75 + 0.25*np.sin(2*np.pi*7*t))*env(len(t), 0.5, 1.4), 0.05)   # applauso lontano
put(fx, P('b2', 'davanti') - 0.5, soffio(1.3, 350, 1500), 0.30); [put(fx, x, bloop(300, 620), 0.26, p) for x, p in ((P('b2', 'Regno'), 0), (P('b2', 'Stati'), -0.5))]
for x in (LAT - .55, GAR - .1, P('b4', "'75") - .3, CAO - .35, P('b5', '1986') - .15, B['b6'][0] - .05, P('b8', '1990') - .1, RIP - .55, FUK - .35, B['b10'][0] - .4, TRENTA, B['b15'][0] + .05, OGGI - .15): rulli(x)
for x in (T_ITA, T_SEG, T_ITA2, T_SMR, T_EU, T_POD): put(fx, x - 0.3, soffio(0.6, 500, 2600), 0.28)
for x, m in ((LAT, 72), (GAR, 74), (TRI, 76), (CAO, 79)): accende(x, m)
for i in range(20): put(fx, PI0 + (PI1 - .15 - PI0)*i/19, glock(mtof([72, 74, 76, 79, 81][i % 5] + 12*(i // 10)), 0.7), 0.08, np.sin(i*2.1)*0.7)
for i in range(12): put(fx, SVA + 0.045*i, bloop(900 - 40*i, 420 - 20*i, 0.09), 0.10, np.sin(i*1.7)*0.7)
# Chernobyl: colpo sordo lontano, rombo che si spegne
put(fx, CHE, tonfo(44, 1.8), 1.0); t = tt(2.8); put(fx, CHE, lp(rng.standard_normal(len(t)), 220)*np.exp(-t*1.4)*env(len(t), 0.02, 0.8), 1.1); [put(fx, CHE + 0.45*i, archi([45, 46], 1.6, 0.3, 0.9, 500), 0.13) for i in range(3)]
# seggio
for i in range(3): v = B['b6'][0] + 0.5 + i*0.75; put(fx, v - 0.4, carta(), 0.26); put(fx, v + 0.22, tonfo(150, 0.16), 0.35)
q0, q1 = P('b6', 'referendum') - 0.1, B['b6'][1] - 0.6; put(fx, q0 - .05, bloop(260, 520), 0.22)
for i in range(16): x = q0 + (q1 - q0)*i/16; put(fx, x + 0.5, carta(0.22), 0.10, 0.6*(-1)**i); put(fx, x + 0.85, tonfo(170, 0.1), 0.12)
s = P('b6', 'sì') - 0.1; [put(fx, s + i*0.18 + 0.1*j, glock(mtof([72, 76, 79][i] + 2*j), 0.5), 0.05) for i in range(3) for j in range(6)]
put(fx, P('b7', 'scheda') - 0.1, bloop(260, 560), 0.24); x = P('b7', 'centrali'); [put(fx, x + d, soffio(0.2, 900, 2600, 1.0), 0.40) for d in (0, 0.22)]; put(fx, x + 0.45, tonfo(90, 0.35), 0.4)
for i, w in enumerate(('sceglie', 'soldi', 'progetti')): put(fx, P('b7', w) - 0.15, bloop(300 + 60*i, 620 + 90*i), 0.26, -0.6 + 0.6*i)
[put(fx, P('b7', 'soldi') + 0.12 + 0.07*i, glock(mtof(96 + [0, 4, 2, 7][i]), 0.4), 0.05) for i in range(4)]
# la politica dice basta: l'interruttore, poi le centrali
put(fx, T_ITA2 + 0.1, soffio(0.7, 300, 900), 0.25); put(fx, BAS + 0.2, tonfo(72, 0.7), 0.95); put(fx, BAS + 0.2, scatto(), 0.9); spegne(BAS + 0.4); spegne(SP1 + 0.15); spegne(SP2 + 0.35)
for i in range(4): put(fx, B['b8'][1] + 0.38 + [0, .08, .16, .26][i], bloop(560 - 50*i, 210 - 20*i, 0.24), 0.15, [0.1, 0.25, -0.5, -0.3][i])   # le centrali spariscono
for i in range(4): put(fx, RIP + 0.16*i, glock(mtof([72, 76, 79, 84][i]), 0.9), 0.11, -0.4 + 0.27*i)
put(fx, FUK, tonfo(46, 1.5), 0.85); t = tt(1.8); put(fx, FUK, lp(rng.standard_normal(len(t)), 260)*(0.6 + 0.4*np.sin(2*np.pi*9*t))*np.exp(-t*1.8)*env(len(t), 0.03, 0.5), 0.8); [put(fx, FUK + 0.45 + 0.12*i, bloop(620, 200, 0.16), 0.13) for i in range(3)]
for i in range(12): put(fx, RIV + 0.13*i, carta(0.3), 0.12, np.sin(i*2.2)*0.8)
put(fx, CON - 0.35, bloop(260, 520), 0.24); [put(fx, CON - 0.2 + 0.07*j, glock(mtof(76 - (j % 3)), 0.4), 0.05) for j in range(11)]
# la corrente dalla Francia
a, b = B['b10'][0], B['b11'][0] - 0.2; t = tt(b - a); put(fx, a, (np.sin(2*np.pi*100*t) + 0.5*np.sin(2*np.pi*200*t) + 0.25*np.sin(2*np.pi*300*t))*(0.7 + 0.3*np.sin(2*np.pi*0.7*t))*env(len(t), 0.8, 0.8), 0.028)
for i in range(18): put(fx, a + 0.05*i, glock(mtof([76, 79, 81, 84, 88][i % 5] + 7), 0.5), 0.035, -0.8 + 0.05*i)
put(fx, P('b10', '15') - .25, bloop(260, 520), 0.22); put(fx, P('b10', 'Francia') + .1, bloop(320, 640), 0.22, -0.4)
# oggi
L = P('b11', 'legge'); put(fx, L - 0.15, carta(0.45), 0.40); put(fx, L + 0.75, tonfo(95, 0.35), 0.75); put(fx, P('b11', 'centrali') - 0.05, bloop(420, 260), 0.26)
for i in range(8): put(fx, P('b11', 'nessuno') + 0.09*i, bloop(420 + 45*i, 760 + 60*i, 0.12), 0.16, np.sin(i*2)*0.7)
# SMR: i moduli saltano dal nastro e si incastrano, poi si accende
PEZ = [P('b12', w) + 0.15 for w in ('puntare', 'SMR', 'piccoli', 'reattori')]; t = tt(PEZ[3] - T_SMR); put(fx, T_SMR, lp(rng.standard_normal(len(t)), 400)*(0.6 + 0.4*np.sin(2*np.pi*6*t))*env(len(t), 0.3, 0.3), 0.12)
for i, x in enumerate(PEZ): put(fx, x - 0.42, bloop(260 + 50*i, 620 + 80*i, 0.3), 0.16, 0.4 - 0.1*i); put(fx, x, tonfo(120 + 15*i, 0.25), 0.55); put(fx, x, scatto(), 0.5)
x = P('b12', 'modulari') + 0.2; [put(fx, x + 0.07*i, glock(mtof(76 + d)), 0.11) for i, d in enumerate((0, 4, 7, 12))]
# Europa: una nota per ogni luce azzurra
for i in range(14): put(fx, P('b14', 'accendersi') + 0.13*i, glock(mtof([72, 76, 79, 81, 84][i % 5] + 12*(i // 7)), 0.8), 0.07, np.sin(i*2.1)*0.7)
# di nuovo il podio: si riaccende la festa, poi la centrale scende nel gradino e il 3 diventa 0
for i in range(5): put(fx, T_POD + 0.25 + 0.09*i, glock(mtof([72, 76, 79, 84, 88][i])), 0.10, -0.4 + 0.2*i)
t = tt(OGGI - T_POD + 0.3); put(fx, T_POD, bp(rng.standard_normal(len(t)), 700, 3000)*(0.75 + 0.25*np.sin(2*np.pi*7*t))*env(len(t), 0.3, 0.5), 0.05)
spegne(OGGI + 0.1); put(fx, RIPA, bloop(520, 180, 0.45), 0.22); put(fx, ZERO - 0.15, soffio(0.3, 900, 2200, 1.0), 0.25); put(fx, ZERO + 0.08, tonfo(85, 0.4), 0.7)
[put(fx, B['b16'][0] + 0.3*i, glock(mtof([84, 88, 91][i]), 0.7), 0.09, -0.5) for i in range(3)]; put(fx, EXIT, soffio(0.5, 600, 1800), 0.18)
mus *= 0.16/np.sqrt((mus**2).mean()); fx *= 0.55
coda = np.ones(N); n = int(0.7*SR); coda[-n:] = np.cos(np.linspace(0, np.pi/2, n))**1.2; mus *= coda[:, None]; fx *= coda[:, None]
sf.write('musica.wav', np.clip(mus*0.6, -1, 1), SR); sf.write('effetti.wav', np.clip(fx, -1, 1), SR); voce = None
if os.path.exists('voice_fx.wav'): v, _ = sf.read('voice_fx.wav'); voce = np.zeros(N); voce[:min(N, len(v))] = v[:N]
if voce is None: mix = mus*0.5 + fx*0.8; LU = -19
else: ev = lp(np.abs(voce), 4); duck = 1 - 0.5*np.clip(ev/0.03, 0, 1); mix = voce[:, None] + (mus*0.10 + fx*0.36)*duck[:, None]; LU = -14
def lufs(f): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
sf.write('mix_raw.wav', mix/np.abs(mix).max()*0.5, SR, subtype='FLOAT'); g = LU - lufs('mix_raw.wav')
for _ in range(4):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mix_raw.wav', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=false,aresample=48000', '-ar', '48000', 'mix17.wav'], check=True); g += LU - lufs('mix17.wav')
os.remove('mix_raw.wav'); print('LUFS', lufs('mix17.wav'), 'END', END)
