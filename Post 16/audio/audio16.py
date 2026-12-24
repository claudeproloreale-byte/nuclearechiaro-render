# Puntata 16 — MUSICA ed EFFETTI. Uso: python3 audio16.py  (da ep16/audio) → musica.wav, effetti.wav, mix16.wav
# Musica: «Stille Nacht» (Gruber, 1818, pubblico dominio), carillon e archi: due strofe da 12 battute. La durata della battuta è
# calcolata in modo che la nota più alta (battuta 21) cada su «accende» (B7). Tutto si aggancia a parole.json, quindi segue la voce.
import numpy as np, soundfile as sf, json, os, subprocess, re
from scipy.signal import butter, sosfilt
SR = 48000; J = json.load(open('battute.json')); B, EXIT, END = J['B'], J['EXIT'], J['END']; PAR = json.load(open('parole.json'))
def P(i, w, n=0, fine=False): return [p for p in PAR if p[0] == i and p[1].lower() == w.lower()][n][3 if fine else 2]
fra = lambda a, b: (B[a][1] + B[b][0]) / 2 + 0.1
T_ALB, T_AT1, T_BO2, T_AT2, T_BO3 = fra('b1', 'b2'), fra('b2', 'b3'), fra('b3', 'b4'), fra('b4', 'b5'), fra('b5', 'b6')
SPACCA = P('b5', 'spaccare') + 0.12; URTO1 = P('b3', "sull'uranio") + 0.45; BARIO = P('b3', 'trovato') + 0.1; URTO2 = P('b5', 'tremare') - 0.05; ACC = P('b7', 'accende'); ENE = P('b6', "un'energia")
N = int(SR * (END + 0.05)); rng = np.random.default_rng(16)
mus, fx = np.zeros((N, 2)), np.zeros((N, 2))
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
def carillon(f, d=2.2): t = tt(d); x = np.sin(2*np.pi*f*t) + 0.3*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*5) + 0.16*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*12) + 0.05*hp(rng.standard_normal(len(t)), 5000)*np.exp(-t*200); return x*np.exp(-t*2.3)*env(len(t), 0.002, 0.2)
def glock(f, d=1.6): t = tt(d); x = np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*5) + 0.2*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*9); return x*np.exp(-t*2.8)*env(len(t), 0.001, 0.1)
def archi(ms, d, a=0.5, r=0.9, taglio=1500):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-0.09, 0.08): f = mtof(m + det); x += sum(np.sin(2*np.pi*f*k*t + k*1.3)/k for k in range(1, 9))
    return lp(x, taglio)*(1 + 0.05*np.sin(2*np.pi*5*t))/(2*len(ms))*env(len(t), a, r)
def basso(f, d=1.6): t = tt(d); return (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t)*np.exp(-t*5))*np.exp(-t*1.8)*env(len(t), 0.006, 0.1)
def sonagli(): d = 0.16; t = tt(d); return sum(np.sin(2*np.pi*f*t + f) for f in (5200, 6330, 7450, 8900, 10100))/5*np.exp(-t*32)*env(len(t), 0.003, 0.04) + 0.25*hp(rng.standard_normal(len(t)), 7000)*np.exp(-t*45)
def campana(f, d=4): t = tt(d); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k, a, q in ((0.5, .5, .7), (1, 1, 1), (1.19, .5, 1.4), (1.5, .35, 1.8), (2, .5, 2.2), (2.74, .25, 3.5), (3.76, .15, 5)))/2.5*env(len(t), 0.002, 0.4)
# ---- musica
T0 = 0.25; BAR = (ACC - T0) / 18; U = BAR / 12   # U = un sedicesimo
G, A, H, c, d, e, f = 67, 69, 71, 72, 74, 76, 77; E, D, F, C = 64, 62, 65, 60
MEL = [[(G,3),(A,1),(G,2),(E,6)]]*2 + [[(d,4),(d,2),(H,6)], [(c,4),(c,2),(G,6)], [(A,4),(A,2),(c,3),(H,1),(A,2)], [(G,3),(A,1),(G,2),(E,6)], [(A,4),(A,2),(c,3),(H,1),(A,2)], [(G,3),(A,1),(G,2),(E,6)],
  [(d,4),(d,2),(f,3),(d,1),(H,2)], [(c,6),(e,6)], [(c,3),(G,1),(E,2),(G,3),(F,1),(D,2)], [(C,12)]]
ACC_ = {'C': [48, 55, 60, 64], 'G': [43, 50, 59, 65], 'F': [41, 53, 57, 60], 'a': [45, 52, 60, 64]}
ARM = ['C','C','G','C','F','C','F','C','G','C','G','C']
SEQ = [0, 1, 2, 3, 4, 5, 8, 9, 10, 11] + list(range(12))   # la prima strofa salta la ripetizione: con la voce vera il video è più corto
for k, b in enumerate(SEQ):
    for v in [int(k > 9)]:
        t0 = T0 + k*BAR; ch = ACC_[ARM[b]]
        gran = t0 >= ACC - 0.05; goccia = T_AT2 - 0.3 < t0 < SPACCA; quiete = 0.55 if goccia else 1.0
        q = 0
        for m, l in MEL[b]:
            if t0 + q*U < END - 0.4:
                put(mus, t0 + q*U, carillon(mtof(m + 12)), 0.30*quiete, 0.12)
                if gran: put(mus, t0 + q*U, glock(mtof(m + 24)), 0.12, -0.3); put(mus, t0 + q*U, archi([m, m + 12], l*U + 0.35, 0.05, 0.3, 2600), 0.20)
            q += l
        if k > 0: put(mus, t0, archi([x for x in ch[1:]], BAR + 0.7, 0.6 if not gran else 0.15), (0.13 if v == 0 else 0.17) * (1.8 if gran else 1))
        if k > 1: put(mus, t0, basso(mtof(ch[0] - (12 if ch[0] > 44 else 0))), 0.30*quiete*(1.5 if gran else 1)); put(mus, t0 + 6*U, basso(mtof(ch[1] - 12)), 0.18*quiete)
        if not goccia and (gran or 2 <= k):
            for j, s in enumerate((0, 2, 4, 6, 8, 10)): put(mus, t0 + s*U, carillon(mtof([ch[2], ch[3], ch[1] + 12][j % 3] + (12 if ch[2] < 60 else 0)), 1.0), 0.055*(1.6 if gran else 1), -0.4 + 0.15*j)
        if T_BO2 - 0.2 < t0 + BAR/2 < T_AT2 or t0 >= SPACCA:
            for s in range(0, 12, 2): put(mus, t0 + s*U, sonagli(), (0.10 if s % 6 == 0 else 0.05)*(1.4 if gran else 1), 0.35)
# tensione sotto la goccia, che si taglia sullo strappo
d_ = SPACCA - T_AT2; t = tt(d_); put(mus, T_AT2, lp(np.sin(2*np.pi*55*t) + 0.6*np.sign(np.sin(2*np.pi*55.4*t))*0.4, 420)*(t/d_)**1.6*(1 + 0.35*np.sin(2*np.pi*(3 + 5*t/d_)*t))*env(len(t), 0.3, 0.02), 0.30)
# riverbero corto per la musica
ir_t = tt(1.7); ir = np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*3.6) for _ in range(2)], 1); ir[:int(0.012*SR)] = 0
from scipy.signal import fftconvolve
wet = np.stack([fftconvolve(lp(mus[:, i], 6000), ir[:, i])[:N] for i in range(2)], 1); mus += wet*0.20/np.sqrt((ir**2).sum(0)).mean()*1.0
# ---- effetti
def soffio(d, f0, f1, forma=2.0):
    n = int(d*SR); x = rng.standard_normal(n); out = np.zeros(n); K = 24
    for i in range(K): a, b = i*n//K, (i + 1)*n//K; fc = f0*(f1/f0)**(i/K); w = min(n, b + 600); s = bp(x[max(0, a - 600):w], fc*0.6, fc*1.6); m = np.zeros(n); m[max(0, a - 600):w] = s*np.hanning(w - max(0, a - 600)); out += m
    u = np.arange(n)/n; return out*np.sin(np.pi*u**0.7)**forma
def tonfo(f=70, d=0.6): t = tt(d); return np.sin(2*np.pi*(f*t + f*0.9*(1 - np.exp(-t*18))/18))*np.exp(-t*7)*env(len(t), 0.002, 0.05)
def bloop(f0, f1, d=0.22): t = tt(d); fr = f0 + (f1 - f0)*(t/d)**0.6; return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*t/d)**0.8
def scricchio(): d = 0.2; t = tt(d); x = bp(rng.standard_normal(len(t)), 900, 4200); g = (rng.random(len(t)) < 0.02).astype(float); return x*np.exp(-t*14)*(0.5 + 2*lp(g, 300)*8)*env(len(t), 0.012, 0.05)
def luccichio(n, d, f0=79, amp=0.07, pan=0): [put(fx, n + i*d/14, glock(mtof(f0 + [0, 4, 7, 12, 16, 19, 24][i % 7] + 12*(i // 7 % 2)), 0.9), amp*(0.6 + 0.4*np.sin(i)), pan + 0.5*np.sin(i*1.7)) for i in range(14)]
g0, g1, nella = 0.55, P('b1', 'atomo', 0, True) + 0.1, P('b1', 'Nella')
t = tt(g1 - g0); u = t/(g1 - g0); put(fx, g0, np.sin(2*np.pi*np.cumsum(180 + 420*u**2)/SR)*(1 + 0.8*np.sin(2*np.pi*22*t))*u**1.5*env(len(t), 0.05, 0.02), 0.13)   # la pallina che si tende
put(fx, g1, glock(1760, 1.6), 0.22); put(fx, g1, bloop(600, 180, 0.25), 0.22); [put(fx, g1 + 0.2 + i*0.21, bloop(320 - 40*i, 220, 0.15), 0.10*0.7**i) for i in range(4)]
put(fx, 0.02, glock(2637, 1.6), 0.16); put(fx, 0.02, tonfo(80, 0.5), 0.25)
put(fx, nella - 0.55, soffio(1.1, 300, 1500), 0.55)
def vento(a, b): t = tt(b - a); x = bp(rng.standard_normal(len(t)), 250, 900); put(fx, a, x*(0.6 + 0.4*np.sin(2*np.pi*0.23*t))*env(len(t), 0.4, 0.4), 0.045)
vento(0, T_ALB); vento(T_BO2, T_AT2); vento(T_BO3, END)
for s in (T_ALB, T_AT1, T_BO2, T_AT2): put(fx, s - 0.3, soffio(0.6, 500, 2600), 0.30)
for i in range(9): put(fx, P('b1', 'vigilia') + i*0.13, glock(mtof([84, 88, 91, 96][i % 4]), 0.8), 0.06, 0.6 - i*0.13)
put(fx, T_ALB + 0.12, soffio(0.4, 900, 2600, 1.2), 0.25); put(fx, T_ALB + 0.62, tonfo(150, 0.2), 0.35); put(fx, P('b2', 'fuga') - 0.35, bloop(500, 800, 0.12), 0.16)
s = P('b2', 'fuga') - 0.15
while s < P('b2', 'nazisti', 0, True) + 0.3: put(fx, s, hp(rng.standard_normal(int(0.03*SR)), 1500)*np.exp(-tt(0.03)*120), 0.16); s += 0.11
put(fx, P('b2', 'riceve') - 0.15, soffio(0.4, 1200, 3200, 1.2), 0.22)
ric, let_, ass = P('b2', 'riceve') - 0.15, P('b2', 'una') - 0.05, P('b2', 'assurda') + 0.3
put(fx, ric - 0.35, soffio(0.7, 1800, 900, 1.2), 0.30); put(fx, let_, soffio(0.5, 1500, 4500, 1.2), 0.26); put(fx, ass + 0.17, tonfo(95, 0.5), 0.6); put(fx, ass + 0.17, glock(1318, 1.2), 0.14); put(fx, ass + 0.17, glock(1864, 1.2), 0.10)
for i in range(7): put(fx, P('b3', 'sparato') - 0.35 + i*(URTO1 - P('b3', 'sparato'))/7.5, bloop(1500, 500, 0.12), 0.12, -0.6); put(fx, P('b3', 'sparato') + 0.07 + i*(URTO1 - P('b3', 'sparato'))/7.5, bloop(700, 300, 0.08), 0.09)
put(fx, URTO1 - 0.6, soffio(0.62, 500, 2400, 1.2), 0.35, 0.3); put(fx, URTO1, tonfo(85, 0.6), 0.75); put(fx, BARIO, bloop(300, 900, 0.22), 0.30); put(fx, BARIO + 0.02, glock(1568, 1.2), 0.13)
TP = 1.02; s = T_BO2 + 0.1
while s < T_AT2 - 0.1: put(fx, s, scricchio(), 0.42, 0.25); s += TP/2
s = T_BO2 + 0.3
while s < T_AT2 - 0.4: put(fx, s, soffio(0.55, 1600, 2600, 1.0), 0.06, -0.3); s += TP/2
go = P('b5', 'goccia'); [put(fx, go - 0.1 + i*0.09, bloop(420 + 130*i, 800 + 160*i, 0.13), 0.16) for i in range(3)]
put(fx, URTO2 - 0.6, soffio(0.62, 500, 2200, 1.2), 0.35, 0.3); put(fx, URTO2, tonfo(75, 0.5), 0.6); put(fx, URTO2, lp(rng.standard_normal(int(0.4*SR)), 2500)*np.exp(-tt(0.4)*12), 0.35)
s = URTO2 + 0.15; i = 0
while s < P('b5', 'allungare'): put(fx, s, bloop(260 + 60*(i % 2), 420, 0.16), 0.17*0.93**i, 0.3*(-1)**i); s += 0.15; i += 1
al = P('b5', 'allungare'); t = tt(SPACCA - al); u = t/(SPACCA - al); put(fx, al, np.sin(2*np.pi*np.cumsum(150 + 620*u**2.4)/SR)*(1 + 0.6*np.sin(2*np.pi*17*t))*u**1.2*env(len(t), 0.05, 0.01), 0.20)
put(fx, SPACCA, tonfo(58, 1.3), 1.0); put(fx, SPACCA, lp(rng.standard_normal(int(1.2*SR)), 1800)*np.exp(-tt(1.2)*5), 0.45); luccichio(SPACCA + 0.06, 0.8, 79, 0.10)
t = tt(1.6); put(fx, ENE - 0.1, sum(np.sin(2*np.pi*mtof(m)*t) for m in (72, 76, 79, 84))*(t/1.6)**1.2*env(len(t), 0.1, 0.5), 0.05); luccichio(ENE + 0.1, 1.0, 84, 0.06)
put(fx, ACC - 0.5, soffio(1.5, 400, 3200), 0.5); put(fx, ACC, tonfo(62, 1.0), 0.6)
for i in range(46): u = i/46; put(fx, ACC + 0.25 + 3.0*u**0.8, glock(mtof([72, 76, 79, 84, 88, 91, 96][(i*3) % 7] + 12*(i % 2)), 0.8), 0.045, np.sin(i*2.1)*0.8)
for i in range(3): put(fx, P('b8', 'Buon') - 0.1 + i*1.15, campana(392 if i % 2 == 0 else 330), 0.13, -0.15)
def out(x, n): sf.write(n, np.clip(x, -1, 1), SR)
mus *= 0.16/np.sqrt((mus**2).mean()); fx *= 0.55
coda = np.ones(N); n = int(0.9*SR); coda[-n:] = np.cos(np.linspace(0, np.pi/2, n))**1.2
mus *= coda[:, None]; fx *= coda[:, None]; out(mus*0.6, 'musica.wav'); out(fx, 'effetti.wav')
voce = None
if os.path.exists('voice_fx.wav'): v, _ = sf.read('voice_fx.wav'); voce = np.zeros(N); voce[:min(N, len(v))] = v[:N]
if voce is None: mix = mus*0.6 + fx*0.8; L = -19
else: ev = lp(np.abs(voce), 4); duck = 1 - 0.5*np.clip(ev/0.03, 0, 1); mix = voce[:, None] + (mus*0.10 + fx*0.36)*duck[:, None]; L = -14   # 24/12: voce troppo bassa per l'autore: musica −4 dB, effetti −3 dB, totale da −16 a −14 LUFS
def lufs(f): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
sf.write('mix_raw.wav', mix/np.abs(mix).max()*0.5, SR, subtype='FLOAT'); g = L - lufs('mix_raw.wav')
for _ in range(4):   # guadagno fisso + limiter, finché il totale è quello voluto
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mix_raw.wav', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=false,aresample=48000', '-ar', '48000', 'mix16.wav'], check=True); g += L - lufs('mix16.wav')
os.remove('mix_raw.wav')
print('BAR', round(BAR, 2), 's; fine musica', round(T0 + 22*BAR, 1), 'END', END)
