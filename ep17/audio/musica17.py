# Puntata 17 — tre musiche originali, ritmate, fra cui scegliere (nota dell'autore del 27/12: pianoforte e archi «troppo smorta»; la kalimba era «infantile»).
#   anni60      104 bpm, groove: basso elettrico, piano elettrico, organo, chitarra smorzata, batteria leggera (richiama gli anni della storia)
#   elettronica 112 bpm, cassa morbida, arpeggio di sintetizzatore, basso, tappeto che «respira» con la cassa
#   orchestra   120 bpm, archi ribattuti, pizzicati, tamburi: documentario
# componi(stile, sez, N, eventi) → traccia stereo; sez(t) dà la sezione, che decide quali strumenti suonano (INT).
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
SR = 48000
tt = lambda d: np.arange(int(d*SR))/SR
mtof = lambda m: 440*2**((m - 69)/12)
def filt(x, f, k): return sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
lp, hp, bp = lambda x, f: filt(x, f, 'lowpass'), lambda x, f: filt(x, f, 'highpass'), lambda x, a, b: filt(x, [a, b], 'bandpass')
def env(n, a, r): e = np.ones(n); na, nr = max(1, int(a*SR)), max(1, int(r*SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
R = np.random.default_rng(1966)
# ---- strumenti
def cassa(f=48, d=0.32): t = tt(d); return np.sin(2*np.pi*(f*t + 5.2*(1 - np.exp(-t*26))/1.0*0.5))*np.exp(-t*11)*env(len(t), 0.001, 0.05) + 0.25*lp(R.standard_normal(len(t)), 2500)*np.exp(-t*160)
def rullante(d=0.2, corpo=0.5): t = tt(d); return 0.6*bp(R.standard_normal(len(t)), 1300, 7000)*np.exp(-t*24) + corpo*np.sin(2*np.pi*190*t)*np.exp(-t*30)
def bordo(): t = tt(0.07); return bp(R.standard_normal(len(t)), 1500, 4200)*np.exp(-t*75) + 0.6*np.sin(2*np.pi*820*t)*np.exp(-t*85)
def piatto(d=0.06, dec=70): t = tt(d); return hp(R.standard_normal(len(t)), 7500)*np.exp(-t*dec)*env(len(t), 0.001, 0.01)
def tamburo(f, d=0.6): t = tt(d); return (np.sin(2*np.pi*(f*t + 0.9*(1 - np.exp(-t*20))))*np.exp(-t*7) + 0.12*bp(R.standard_normal(len(t)), 200, 1500)*np.exp(-t*30))*env(len(t), 0.002, 0.1)
def dente(f, d, luce, dec, det=(0.0,), kmax=24):      # onda a dente di sega con il filtro che si chiude
    t = tt(d); x = np.zeros(len(t))
    for c in det:
        g = f*2**(c/12)
        for k in range(1, kmax + 1):
            if g*k > 9000: break
            x += np.sin(2*np.pi*g*k*t + k*0.6)/k*np.exp(-t*dec*(0.35 + g*k/luce))
    return x/len(det)
def bassoel(f, d=0.34): t = tt(d); return (dente(f, d, 900, 4.5, kmax=10) + 0.5*np.sin(2*np.pi*f*t)*np.exp(-t*3))*env(len(t), 0.004, 0.05)
def rhodes(f, d=0.8): t = tt(d); return (np.sin(2*np.pi*f*t + 1.5*np.exp(-t*7)*np.sin(2*np.pi*f*t)) + 0.16*np.sin(2*np.pi*f*7.01*t)*np.exp(-t*20) + 0.25*np.sin(2*np.pi*2*f*t)*np.exp(-t*5))*np.exp(-t*2.6)*env(len(t), 0.003, 0.08)
def organo(f, d): t = tt(d); v = 1 + 0.004*np.sin(2*np.pi*6.1*t); ph = 2*np.pi*f*np.cumsum(v)/SR; return sum(a*np.sin(h*ph) for h, a in ((0.5, .5), (1, 1), (1.5, .45), (2, .6), (3, .3), (4, .22)))*(1 + 0.12*np.sin(2*np.pi*6.1*t + 1))*env(len(t), 0.03, 0.08)/2.4
def chitarra(f, d=0.12, g=0.965):      # corda pizzicata e smorzata
    n = int(d*SR); L = SR/f; I = int(L - 0.5); u = L - 0.5 - I; a = np.zeros(I + 3); a[0] = 1; a[I] -= g*(1 - u)*0.5; a[I + 1] -= g*0.5; a[I + 2] -= g*u*0.5; x = np.zeros(n); x[:I] = R.uniform(-1, 1, I); return hp(lfilter([1], a, x), 250)*env(n, 0.001, 0.03)
def arpa(f, d=0.45, luce=1900): return dente(f, d, luce, 5.5, (-0.06, 0.06), 16)*env(int(d*SR), 0.002, 0.1)
def tappeto(ms, d, taglio=1500): t = tt(d); x = sum(np.sin(2*np.pi*mtof(m + c)*k*t + k*m)/k for m in ms for c in (-0.08, 0.07) for k in range(1, 9)); return lp(x, taglio)/(2*len(ms))*env(len(t), min(0.25, d/4), min(0.3, d/4))
def spiccato(f, d=0.2, luce=2600): t = tt(d); return (dente(f, d, luce, 7, (-0.09, 0.0, 0.08), 18) + 0.10*bp(R.standard_normal(len(t)), 1500, 5000)*np.exp(-t*60))*env(len(t), 0.010, 0.06)
def pizz(f, d=0.4): t = tt(d); return sum(np.sin(2*np.pi*f*k*t)/k**1.2*np.exp(-t*(9 + 4*k)) for k in range(1, 8))*env(len(t), 0.002, 0.05)
# quanto suona ogni gruppo nelle sezioni: (batteria, basso, accordi, figura, tappeto)
INT = {'festa': (1, 1, 1, 1, .8), 'strada': (.85, 1, .8, .9, .8), 'cupo': (0, 0, 0, 0, 1.2), 'seggio': (.65, .85, .8, .6, .6), 'spento': (.25, .7, .5, .35, 1), 'oggi': (.95, 1, .9, 1, .9)}
def componi(stile, sez, N, tacet, fine):
    m = np.zeros((N, 2)); pad = np.zeros((N, 2))
    def put(t0, x, a=1.0, p=0.0, b=None):
        b = m if b is None else b; i = int(t0*SR)
        if i < 0 or i >= N or a == 0: return
        x = x[:N - i]; b[i:i+len(x), 0] += x*a*np.cos((p+1)*np.pi/4)*1.414; b[i:i+len(x), 1] += x*a*np.sin((p+1)*np.pi/4)*1.414
    bpm = {'anni60': 104, 'elettronica': 112, 'orchestra': 120}[stile]; S = 60/bpm/4; BAR = 16*S
    nb = int(round((fine - 0.05)/BAR*4)); ultimo = 0.05 + nb*BAR/4      # colpo finale sul quarto più vicino alla fine
    casse = []
    for s in range(int(nb*4)):
        t0 = 0.05 + s*S; bar, q = divmod(s, 16); z = sez(t0); dr, ba, ac, fg, tp = INT[z]
        if tacet[0] < t0 < tacet[1]: dr = ba = ac = fg = 0
        h = lambda j=0: 1 + 0.12*np.sin(s*7.3 + j)      # tocco umano
        if stile == 'anni60':
            t1 = t0 + (S*0.16 if s % 2 else 0)
            b, ch, sc = [(45, (55, 60, 64, 67), (57, 60, 62, 64, 67, 69)), (38, (54, 60, 64, 69), (57, 60, 62, 64, 66, 69)), (45, (55, 60, 64, 67), (57, 60, 62, 64, 67, 69)), (41, (57, 60, 64, 67), (57, 60, 62, 64, 65, 69))][bar % 4]
            if q in (0, 7, 10): put(t1, cassa(52), 0.50*dr*h())
            if q in (4, 12): put(t1, rullante(0.18, 0.35), 0.24*dr*h()); put(t1, bordo(), 0.14*dr)
            if q in (9, 15) : put(t1, rullante(0.1, 0.1), 0.055*dr)
            put(t1, piatto(0.05, 75), (0.075 if q % 4 == 2 else 0.05 if q % 2 == 0 else 0.026)*dr*h(1), 0.3)
            for w, n, l in ((0, 0, .30), (3, 0, .12), (6, 7, .2), (8, 12, .14), (10, 10, .2), (13, 7, .12), (14, 0 if bar % 2 else 5, .14)):
                if q == w: put(t1, bassoel(mtof(b + n - (12 if b + n > 52 else 0)), l + .1), 0.42*ba*h())
            if q in (2, 5, 11) or (q == 14 and bar % 2): [put(t1 + .004*i, rhodes(mtof(c), 0.5 if q != 11 else 0.9), 0.17*ac*h(i), -0.3 + .1*i) for i, c in enumerate(ch)]
            if q % 2 == 1 or q in (4, 12): put(t1, chitarra(mtof(ch[(s*3) % 4] + (12 if q % 4 == 3 else 0)), 0.09), 0.24*fg*h(2), 0.55)
            if bar % 4 in (1, 3) and z in ('festa', 'strada', 'oggi') and q in (0, 3, 6, 10): put(t1, organo(mtof(sc[(q + bar) % 6] + 12), 0.30 if q != 10 else 0.7), 0.20*fg, -0.45)
            if q == 0: put(t0, sum(organo(mtof(c), BAR*0.98) for c in ch[:3]), 0.030*tp, 0.1)
        elif stile == 'elettronica':
            b, ch = [(45, (57, 60, 64, 71)), (41, (57, 60, 65, 72)), (36, (55, 60, 64, 71)), (43, (55, 59, 62, 69))][bar % 4]
            if q % 4 == 0: put(t0, cassa(50), 0.55*dr); casse.append((t0, dr))
            if q in (4, 12): put(t0, rullante(0.16, 0.12), 0.17*dr); put(t0 + .012, rullante(0.12, 0), 0.08*dr, 0.4)
            if q % 4 == 2: put(t0, piatto(0.12, 32), 0.075*dr, 0.2)
            elif q % 2: put(t0, piatto(0.03, 110), 0.032*dr, -0.3)
            if q in (0, 3, 6, 8, 11, 14): put(t0, bassoel({45: 55.0, 41: 87.3, 36: 65.4, 43: 98.0}[b] * (2 if q in (6, 14) and b != 43 else 1), 0.24), 0.36*ba, 0)
            a = [0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 1, 2, 3][q]; put(t0, arpa(mtof(ch[a] + (12 if q % 3 == 0 else 0)), 0.42, 1500 + 900*np.sin(s/64*2*np.pi)**2 + (900 if z in ('festa', 'oggi') else 0)), 0.17*fg*h(), 0.5*np.sin(s*1.9))
            if z in ('festa', 'oggi') and bar % 2 and q in (0, 6, 12): put(t0, arpa(mtof({0: 76, 6: 74, 12: 71}[q]), 0.9, 3000), 0.16*ac, -0.2); put(t0 + 3*S, arpa(mtof({0: 76, 6: 74, 12: 71}[q]), 0.6, 1600), 0.06*ac, 0.6)
            if q == 0: put(t0, tappeto([c for c in ch], BAR + 0.2, 1700 if z != 'cupo' else 700), 0.40*tp, 0, pad)
        else:
            b, ch = [(45, (57, 60, 64, 69)), (41, (57, 60, 65, 69)), (38, (57, 62, 65, 69)), (40, (56, 59, 64, 68))][bar % 4] if bar % 8 < 4 else [(45, (57, 60, 64, 69)), (48, (55, 60, 64, 67)), (41, (57, 60, 65, 69)), (43, (55, 59, 62, 67))][bar % 4]
            if q in (0, 6, 12): put(t0, tamburo(70 if q else 58, 0.7), 0.42*dr*h())
            if q in (4, 10, 14, 15): put(t0, tamburo(118 if q != 15 else 98, 0.35), 0.15*dr*h())
            if q % 2 == 0: put(t0, piatto(0.04, 90), 0.045*dr*(1.4 if q % 8 == 4 else 1), 0.25)
            if q in (4, 12): put(t0, bordo(), 0.11*dr)
            if q % 2 == 0: put(t0 + .003*h(), spiccato(mtof(b + (12 if q in (6, 14) else 0)), 0.22, 1500), 0.24*ba*(1.25 if q in (0, 6, 12) else .8), -0.25)
            a = [0, None, 2, 1, 3, None, 2, 1][q % 8]
            if a is not None: put(t0, spiccato(mtof(ch[a] + (12 if q in (4, 12) else 0)), 0.17, 2900), 0.15*fg*(1.25 if q % 6 == 0 else .85), 0.35)
            if z in ('festa', 'strada', 'oggi') and q in ((0, 6, 12) if bar % 2 else (0, 8)): put(t0, spiccato(mtof(ch[3 if q == 0 else 2 if q == 6 else 1] + 12), 0.55, 2300), 0.17*ac, 0.05)
            if z == 'seggio' and q in (2, 6, 10): put(t0, pizz(mtof(ch[(q//4) % 3] + 12)), 0.22*ac, 0.1)
            if q == 0: put(t0, tappeto((b, *ch[:3]), BAR + 0.25, 1500 if z != 'cupo' else 650), 0.24*tp, 0, pad)
    if casse:      # il tappeto si abbassa a ogni colpo di cassa
        g = np.ones(N)
        for c, d in casse:
            i = int(c*SR); n = min(N - i, int(0.32*SR))
            if n > 0: g[i:i+n] = np.minimum(g[i:i+n], 1 - 0.6*d*np.exp(-np.arange(n)/SR*9))
        pad *= g[:, None]
    m += pad; ch = (45, 57, 60, 64, 71) if stile != 'orchestra' else (45, 57, 60, 64, 69)
    if stile == 'anni60': [put(ultimo, rhodes(mtof(c), 1.6), 0.16) for c in ch]; put(ultimo, bassoel(mtof(45), 1.2), .45); put(ultimo, cassa(52), .5); put(ultimo, rullante(.18, .3), .2)
    elif stile == 'elettronica': [put(ultimo, arpa(mtof(c), 1.6, 3200), 0.15) for c in ch]; put(ultimo, cassa(50), .55); put(ultimo, bassoel(mtof(45), 1.0), .36)
    else: [put(ultimo, spiccato(mtof(c), 0.7, 2600), 0.24) for c in ch]; put(ultimo, tamburo(58, 1.2), .6)
    ir_t = tt(0.9); ir = np.stack([R.standard_normal(len(ir_t))*np.exp(-ir_t*6.5) for _ in range(2)], 1); ir[:int(.01*SR)] = 0; k = {'anni60': .09, 'elettronica': .11, 'orchestra': .2}[stile]
    m += np.stack([fftconvolve(hp(lp(m[:, i], 6000), 250), ir[:, i])[:N] for i in range(2)], 1)*k/np.sqrt((ir**2).sum(0)).mean()
    basse, alte = {'anni60': (.62, 1.0), 'elettronica': (.55, .5), 'orchestra': (.55, .6)}[stile]; bs = lambda x, f: sosfilt(butter(1, f, 'lowpass', fs=SR, output='sos'), x)      # equilibrio pensato per il telefono: meno sotto i 250 Hz, più sopra i 1.500
    m = np.stack([hp(m[:, i] - basse*bs(m[:, i], 250) + alte*(m[:, i] - bs(m[:, i], 1500)), 55) for i in range(2)], 1); p = np.percentile(np.abs(m), 99.7); return np.tanh(m/p*0.9)
TOCCO = {'anni60': lambda f, d: 0.9*rhodes(f/2, d + .3), 'elettronica': lambda f, d: 0.8*arpa(f/2, d + .2, 2600), 'orchestra': lambda f, d: 1.1*pizz(f/2, d + .1)}      # note degli effetti, con il timbro dello stile
