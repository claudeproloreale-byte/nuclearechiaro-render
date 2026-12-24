# Puntata 14 — EFFETTI SONORI (richiesta dell'autore nella revisione della v1: «aggiungi anche gli effetti sonori all'animazione»).
# Un effetto discreto per evento visivo (regola del canale), agganciato alle stesse parole delle scene (parole.json, battute.json).
# v3 (note sulla v2): scritta magica (B2, B13), «MOMENTO MAGNETICO» che arriva come limatura (B5), freccia del neutrone (B6),
# precessione dei protoni che si capovolgono e tornano (B8, B9), campo che cambia e onde dalla mascotte (B11).
# Niente musica qui: arriva nel giro audio. Uscita: sfx.wav (stereo 48 kHz) e mix14.wav (voce + effetti, −16 LUFS).
import numpy as np, soundfile as sf, json, subprocess
from scipy.signal import butter, sosfilt

SR = 48000
BAT = json.load(open('battute.json')); B = BAT['battute']; END = BAT['END']; EXIT = BAT['EXIT']
PAR = json.load(open('parole.json'))
N = int(SR * (max(END, json.load(open('battute_video.json'))['END']) + 0.5))   # v7: il video può durare più del tempo di scena
sfx = np.zeros((N, 2)); rng = np.random.default_rng(14)
def P(id_, w, n=0, fine=False):
    l = [p for p in PAR if p[0] == id_ and p[1].lower() == w.lower()]; return l[n][3 if fine else 2]
def put(t0, x, amp=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    if x.ndim == 1: sfx[i:i + len(x), 0] += x * amp * l * 1.414; sfx[i:i + len(x), 1] += x * amp * r * 1.414
    else: sfx[i:i + len(x)] += x * amp
# v5: i tempi qui sotto sono nel tempo di scena (voce vecchia); warp14 li porta nel tempo del video nuovo (B1 e B2 rifatte)
import warp14
_put_scena = put
def put(t0, x, amp=1.0, pan=0.0): return _put_scena(warp14.video(t0), x, amp, pan)
def tt(d): return np.arange(int(d * SR)) / SR
def fade(x, a=0.004, r=0.02):
    na, nr = max(1, int(a * SR)), max(1, int(r * SR)); x = x.copy(); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x)
def sine(f, d, dec=6.0): t = tt(d); return fade(np.sin(2 * np.pi * f * t) * np.exp(-t * dec))
def chime(f, d=1.2):
    t = tt(d); return fade((np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 6)) * np.exp(-t * 4.5))
def pop(f0, f1, d=0.11):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22), 0.002, 0.02)
def whoosh(d, f0, f1, amp=1.0):   # rumore filtrato con la banda che scorre, a campana
    x = noise(d); n = len(x); y = np.zeros(n); K = 8
    for k in range(K):
        a, b = int(n * k / K), int(n * (k + 1) / K); fc = f0 * (f1 / f0) ** ((k + 0.5) / K)
        y[a:b] = bp(x, fc * 0.7, min(fc * 1.4, SR / 2 - 100))[a:b]
    u = np.arange(n) / n; y *= np.sin(np.pi * u) ** 1.5; return y / (np.abs(y).max() + 1e-9) * amp
def sweep(d, f0, f1, shape=1.5):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return fade((np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** shape, 0.02, 0.05)
def tun(amp=1.0):   # colpo della risonanza: tono quadro basso, breve, con un po' di metallo
    t = tt(0.16); f = 330; x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * 2 * f * t) * 0.3
    return lp(fade(x * np.exp(-t * 18), 0.002, 0.03), 2400) * amp
def clang(amp=1.0):
    t = tt(1.2); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(1180, 5), (2650, 7), (3900, 9), (5300, 12)])
    return fade(x * 0.25 + hp(noise(1.2), 2500) * np.exp(-t * 40) * 0.6, 0.001, 0.1) * amp
def jingle(d=0.7):
    out = np.zeros(int(d * SR))
    for k in range(14):
        i = int(rng.uniform(0, d - 0.12) * SR); t = tt(0.12); f = rng.uniform(4000, 7500)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 45) * rng.uniform(0.3, 1); out[i:i + len(x)] += x[:len(out) - i]
    return out * 0.5
def squeak(d=0.33):   # gomma che sfrega
    t = tt(d); f = 900 + 250 * np.sin(2 * np.pi * 7 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(noise(d), 1500, 4000) * 0.5
    return fade(x * np.sin(np.pi * t / d) ** 0.7, 0.01, 0.04)
def crackle(d):   # radio che gracchia
    x = bp(noise(d), 800, 5000) * (rng.random(int(d * SR)) < 0.06) * 3 + bp(noise(d), 1000, 3000) * 0.25
    return fade(x, 0.02, 0.08)
def ping(f=1500, d=0.9): return chime(f, d) * 0.6
def carta(d):   # foglio che si srotola
    x = bp(noise(d), 2000, 8000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * tt(d)))); return fade(x * np.linspace(1, 0.3, len(x)), 0.02, 0.1)
def tic(): return fade(bp(noise(0.03), 2500, 6000) * np.exp(-tt(0.03) * 120), 0.0005, 0.005)
def luccichio(d, dens=18):   # scintillio magico: tanti ping acuti e brevi, a caso, su un velo di rumore alto
    out = hp(noise(d), 6000) * 0.05 * np.sin(np.pi * tt(d) / d)
    for k in range(int(d * dens)):
        i = int(rng.uniform(0, d - 0.15) * SR); f = rng.uniform(2600, 6200); x = sine(f, 0.15, 30) * rng.uniform(0.3, 1)
        out[i:i + len(x)] += x[:len(out) - i]
    return out
def arpa(f, d=0.9):   # corda pizzicata morbida (arpa): parziali che si spengono in fretta, attacco dolce
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3 + 2.5 * k)) / k for k in range(1, 6))
    return fade(x * (1 - np.exp(-t * 400)), 0.002, 0.08)
def frullo(d, f0=300, f1=900):   # precessione: un ronzio che gira (tremolo veloce) e sale
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return fade(x * np.sin(np.pi * t / d) ** 1.2, 0.02, 0.05)

# ---- B1: lettino che scorre, TUN-TUN della macchina; su «NUCLEARE» un piccolo accento
put(0.35, lp(whoosh(3.2, 200, 500), 900), 0.12, -0.2)
for k in range(int((4.6 - 0.6) * 4.2)):
    t = 0.6 + k / 4.2
    if t < 4.6: put(t, lp(tun(), 1800), 0.065 if t < 3.9 else 0.045, 0.1)   # più basso e più morbido (nota v5: «beep troppo forte»)
put(P('b1', 'NUCLEARE'), chime(1046.5, 0.9), 0.05, 0.2)
# ---- B2: il lettino esce, salto giù, gomma che sfrega due volte, briciole, sospiro triste (tono che scende)
put(4.75, lp(whoosh(0.7, 300, 700), 1200), 0.1, -0.1)
put(5.45, pop(300, 700), 0.12, -0.3)
TG = P('b2', 'tolta') - 0.2
put(TG - 0.45, whoosh(0.4, 1500, 4000), 0.06, 0.4)
put(TG, squeak(0.38), 0.11, 0.1); put(TG + 0.4, squeak(0.38), 0.11, -0.1)
for k in range(9): put(TG + 0.15 + k * 0.08 + rng.uniform(0, 0.05), tic(), 0.12 * rng.uniform(0.4, 1), rng.uniform(-0.4, 0.4))
put(P('b2', 'faceva'), sweep(0.6, 520, 300, 1.0), 0.05, 0)
T1a, T1b = P('b2', 'risonanza'), P('b2', 'magnetica', 0, True) - 0.1; T2a, T2b = P('b2', 'nucleare'), P('b2', 'nucleare', 0, True)
# scritta magica: né il luccichio (v3) né l'arpa (v4) sono piaciuti. Ora quasi niente: ogni lettera è un soffio caldo e
# brevissimo, come un pennino incandescente sulla vernice, sotto un velo basso che si gonfia piano. Molto più piano di prima.
def soffio():
    d = 0.16; t = tt(d); return fade(bp(noise(d), 1800, 4200) * np.exp(-t * 22) * (1 - np.exp(-t * 90)), 0.004, 0.04)
def velo(d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) for f in (174.6, 261.6, 349.2)) / 3
    return fade(lp(x, 900) * np.sin(np.pi * t / d) ** 1.5, 0.05, 0.1)
def scritta(t0, t1, n, amp=0.03):
    put(t0 - 0.1, velo(t1 - t0 + 0.9), 0.025, 0)
    for i in range(n): put(t0 + (t1 - t0) * i / max(1, n - 1), soffio(), amp * rng.uniform(0.7, 1.0), -0.4 + 0.8 * i / max(1, n - 1))
def arpeggio(t0, t1, n, base=0, amp=0.07): scritta(t0, t1, n)
arpeggio(T1a, T1b, 17); arpeggio(T2a, T2b, 8)
# ---- B3: Geiger che compare (pop), silenzio: solo un «tic» singolo e una molla delle spalle; whoosh nel tubo, lampo
put(B['b3'][0], pop(500, 1100), 0.12, -0.2)
put(B['b3'][0] + 0.9, tic(), 0.08, -0.2)
put(P('b3', 'niente'), sweep(0.35, 400, 700, 1.0), 0.05, -0.1)
put(P('b3', 'lavora') - 0.4, whoosh(1.6, 300, 3000), 0.16, 0)
put(17.0, chime(1318.5, 1.0), 0.05, 0); put(17.05, hp(noise(0.8), 4000) * np.exp(-tt(0.8) * 5), 0.03, 0)
TR = P('b3', 'radio') - 0.15
put(TR, crackle(0.9), 0.07, -0.5); put(TR + 0.3, sine(880, 0.5, 5), 0.06, -0.5)
# ---- B4: zoom sull'idrogeno, nuvola che si gonfia, il protone appare
put(P('b4', 'nucleo') - 0.1, whoosh(1.0, 600, 2400), 0.1, 0)
put(P('b4', 'protone') - 0.1, pop(400, 900, 0.14), 0.14, 0); put(P('b4', 'protone'), chime(784, 1.0), 0.05, 0)
# ---- B5: la calamita compare con un «clac», le linee di campo (sweep leggero), la freccia si illumina
put(P('mxnq0be85h865m', 'calamita'), pop(250, 600, 0.12), 0.14, 0); put(P('mxnq0be85h865m', 'calamita') + 0.05, tic(), 0.1, 0)
put(P('mxnq0be85h865m', 'calamita') + 0.4, sweep(0.9, 600, 1200, 2.0), 0.03, 0)
TMM = P('mxnq0be85h865m', 'MOMENTO') - 0.12   # «MOMENTO MAGNETICO» (v4): MOMENTO da sinistra, MAGNETICO da destra, si agganciano
w1 = whoosh(0.45, 400, 2500); put(TMM, np.stack([w1 * 1.2, w1 * 0.3], 1), 0.09)
w2 = whoosh(0.45, 450, 2800); put(TMM + 0.12, np.stack([w2 * 0.3, w2 * 1.2], 1), 0.09)
put(TMM + 0.53, lp(noise(0.25), 260) * np.exp(-tt(0.25) * 14), 0.3, 0); put(TMM + 0.54, clang(0.5), 0.05, 0)
for k, m in enumerate([1046.5, 1318.5, 1568]): put(TMM + 0.6 + k * 0.05, chime(m, 1.1), 0.045, -0.2 + 0.2 * k)
put(B['b5'][0] - 0.12, sweep(0.35, 1100, 450, 1.0), 0.06, 0); put(B['b5'][0] + 0.2, chime(659, 0.8), 0.03, 0)   # la freccia del neutrone esce verso il basso
put(B['b5'][1] + 0.2, pop(900, 400), 0.08, 0.4)
# ---- B7: campo di protoni (pop sparsi), blocchi del magnete (rombo pesante), allineamento (clic), zoom lontano (whoosh), ritorno
for k in range(10): put(P('b5', 'uno', 0, True) + 0.5 + k * 0.05 + rng.uniform(0, 0.04), pop(600 + 400 * rng.random(), 900 + 400 * rng.random(), 0.06), 0.04, rng.uniform(-0.6, 0.6))
TM = P('b6', 'magnete')
for sd in (-1, 1): put(TM - 0.1, lp(noise(1.0), 140) * np.sin(np.pi * tt(1.0)) ** 1.2, 0.35, 0.7 * sd)
put(TM + 0.8, lp(noise(0.35), 200) * np.exp(-tt(0.35) * 12), 0.4, 0)
TA = P('b6', 'allineare')
for k in range(7): put(TA + 0.05 * k + rng.uniform(0, 0.03), tic(), 0.12, rng.uniform(-0.5, 0.5))
put(TA + 0.35, chime(1568, 0.8), 0.035, 0)
put(P('b6', 'bastano'), whoosh(1.1, 2500, 300), 0.12, 0)
put(B['b7'][0] + 0.1, whoosh(1.0, 300, 2000), 0.1, 0)
# ---- B8: l'onda radio passa (sweep che attraversa da sinistra a destra), i protoni si capovolgono (clic)
TO = P('b7', 'onda') - 0.1
d = P('b7', 'capovolgere') + 0.6 - TO; w = sweep(d, 700, 1400, 1.2)
pan = np.linspace(-0.8, 0.8, len(w)); put(TO, np.stack([w * np.cos((pan + 1) * np.pi / 4), w * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414, 0.06)
put(P('b7', 'capovolgere') - 0.45, frullo(1.7, 350, 1100), 0.05, 0)   # i protoni si capovolgono girando (precessione)
# ---- B9: tornano in fila (ping per ognuno, come un sonar), poi la radio a pieno volume con una piccola melodia
TT = P('mxnpugll7c6os4', 'tornano'); TE = P('mxnpugll7c6os4', 'emettono')
put(TT, frullo(TE - TT + 0.8, 1000, 380), 0.04, 0)
for k in range(9): put(TT + 0.05 + (TE - TT - 0.3) * k / 9 + 0.9, ping(1400 + 90 * (k % 4), 0.7), 0.035, rng.uniform(-0.6, 0.6))
for k in range(5): put(TE + 0.15 + 0.9 * k, ping(1760, 0.9), 0.025, rng.uniform(-0.5, 0.5))
TRA = P('mxnpugll7c6os4', 'Il') - 0.1
put(TRA, crackle(0.35), 0.06, 0)
for k, m in enumerate([72, 76, 79, 84, 79, 76, 72, 76]):
    f = 440 * 2 ** ((m - 69) / 12); x = sine(f, 0.3, 7) + 0.25 * sine(2 * f, 0.3, 10)
    put(TRA + 0.25 + 0.24 * k, bp(x, 300, 3500), 0.07, 0)
# ---- B10: lampo verso la stanza, lo schermo si accende (bip) e le fette compaiono (tic regolari), la mascotte annuisce
put(55.0, chime(1318.5, 1.0), 0.05, 0); put(55.05, hp(noise(0.8), 4000) * np.exp(-tt(0.8) * 5), 0.03, 0)
put(55.4, sine(1760, 0.12, 20), 0.05, 0.4)
TF = P('b8', 'computer')
for k in range(16): put(TF + (B['b8'][1] - 0.2 - TF) * k / 16, tic(), 0.07, 0.4)
# ---- B11: salto sul lettino, il lettino entra, cuffie (pop), TUN-TUN forti con il BZZZ, bobine che vibrano
TI = B['b9'][0] - 0.4
put(TI - 0.6, pop(300, 700), 0.1, -0.3); put(TI + 0.5, lp(whoosh(0.7, 300, 700), 1200), 0.1, 0)
put(TI + 0.3, pop(700, 1300), 0.1, 0)
for k in range(int((B['b9'][1] - B['b9'][0] + 0.4) * 4.2)):
    t = B['b9'][0] - 0.2 + k / 4.2; put(t, tun(1.0), 0.22, -0.1 if k % 2 else 0.1)
TB0, TB1 = P('b9', 'mentre'), P('b9', 'campo', 0, True)
x = tt(TB1 - TB0); bz = np.sign(np.sin(2 * np.pi * 120 * x)) * 0.5 + np.sin(2 * np.pi * 240 * x) * 0.3
put(TB0, lp(fade(bz, 0.05, 0.1), 1800), 0.06, 0)
put(P('b9', 'bobine') - 0.15, sweep(0.6, 900, 1800, 1.2), 0.035, 0)
TCa, TCb = P('b9', 'cambiano') - 0.1, P('b9', 'segnale') + 0.2   # frecce del campo che cambia: un tono che sale e scende
x = tt(TCb - TCa); fq = 300 + 120 * np.sin((x) * 2.2); put(TCa, fade(np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.sin(np.pi * x / x[-1]) ** 0.6, 0.05, 0.1), 0.03, 0)
te = P('b9', 'capire') - 0.2
while te < B['b9'][1] + 0.2: put(te, ping(1500 + 300 * rng.random(), 0.6), 0.025, rng.uniform(-0.7, 0.7)); te += 0.28
# ---- B12: icone (pop), barre rosse (swish), chiavi che volano (whoosh + tintinnio) e CLANG, sobbalzo, foglio che si srotola
TX = P('b10', 'raggi') - 0.1; TRD = P('b10', 'radioattività')
put(TX, pop(600, 1200), 0.1, -0.3); put(TX + 0.45, whoosh(0.25, 3000, 900), 0.08, -0.3)
put(TRD, pop(700, 1400), 0.1, 0.3); put(TRD + 0.55, whoosh(0.25, 3000, 900), 0.08, 0.3)
TC0 = P('b10', 'oggetti'); TCL = P('b10', 'attira', 0, True) - 0.05
put(TC0, whoosh(TCL - TC0, 600, 3000), 0.12, 0.5); put(TC0, jingle(TCL - TC0), 0.08, 0.5)
put(TCL, clang(), 0.13, 0.3); put(TCL + 0.1, pop(400, 900), 0.08, -0.3)
TD = P('b10', 'tante')
put(TD - 0.6, pop(500, 900), 0.08, -0.3); put(TD, carta(1.1), 0.08, -0.2)
# ---- B13: NUCLEARE ricompare lettera per lettera (otto tic che salgono) e un piccolo scintillio
TN = P('b11', 'NUCLEARE')
arpeggio(TN - 0.05, TN + 0.9, 8, 0, 0.08)
for k, m in enumerate([1568, 2093]): put(TN + 1.15 + 0.07 * k, chime(m, 1.0), 0.035, 0)
# ---- B14: la mascotte indica i commenti (pop), saluta ed esce (pop che scende)
put(P('b12', 'commenti'), pop(800, 1500), 0.1, 0.5)
put(EXIT - 0.25, pop(1200, 500, 0.15), 0.1, 0)

pk = np.abs(sfx).max(); print('picco effetti', round(20 * np.log10(pk + 1e-9), 1), 'dB')
sf.write('sfx.wav', np.clip(sfx, -1, 1), SR, subtype='PCM_24')
# mix: voce (mono) + effetti, effetti 4 dB sotto i livelli preparati sopra; poi −16 LUFS
v, _ = sf.read('voice_fx.wav'); v = v[:N] if len(v) >= N else np.pad(v, (0, N - len(v)))
mix = np.stack([v, v], 1) + sfx * 10 ** (-4 / 20)
sf.write('mix_pre.wav', mix, SR, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mix_pre.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', 'mix14.wav'], check=True)
print('mix14.wav pronto')
