# Puntata 15, v8 — VOCE: tempi veri delle parole (allinea.py), pause più strette, montaggio, filtri, labiale.
# Uscite: voice_fx.wav, voce.json {B, PAR, EXIT, END, FR}, ../video/voce.js, ../video/labiale.js
import json, re, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
from allinea import allinea
R = json.load(open('registratore.json'))['battute']
a, sr = sf.read('voce_in.wav'); h = sr // 100; m = len(a) // h; db = 20 * np.log10(np.sqrt((a[:m * h].reshape(m, h) ** 2).mean(1)) + 1e-12)
# testo effettivamente pronunciato (controllato con due riconoscitori)
CORR = {'B13': ('ma i tuoi atomi sono ancora lì a lavorare.', 'ma i tuoi atomi sono ancora lì.'), 'B14': ('la risonanza era nucleare', 'la risonanza è nucleare')}
DETTO = {"'80": 'ottanta', 'X,': 'ics,'}
TAGLIO = {'B4': (26.66, 27.80, ', piena di idrogeno')}    # taglio chiesto dall'autore nella v6
CAP = 0.34                                               # pausa massima dentro una battuta
CAPS = {'B13': 0.46, 'B7': 0.32}
PB = {'B1': 0.28, 'B3': 0.5, 'B5': 0.45, 'B6': 0.4, 'B9': 0.5, 'B10': 0.85, 'B12': 0.55, 'B13': 0.5}; PB0 = 0.38
T0, DOPO, TAIL = 0.12, 0.55, 1.05
B, PAR, FR = {}, [], []; t = T0; pezzi = []
for b in R:
    n = b['nome']; testo = b['voce'];
    if n in CORR: assert CORR[n][0] in testo; testo = testo.replace(*CORR[n])
    parole = testo.split(); detto = [DETTO.get(w, w) for w in parole]
    # allinea sul testo detto
    s_ = ' '.join(w if w == 'NUCLEARE' and False else w.lower() if w.isupper() and len(w) > 1 else w for w in detto)
    sc, tk = allinea(s_, b['inizio'] - 0.1, b['fine'] + 0.3); off = max(0, b['inizio'] - 0.1)
    pos = [0]; [pos.append(pos[-1] + len(w) + 1) for w in s_.split()]
    W = []
    for i, w in enumerate(parole):
        q = [(x, y) for c, x, y in tk if pos[i] <= c < pos[i + 1] and (' ' + s_)[c] not in ',.:?!']   # senza il pezzo della punteggiatura
        W.append([w, q[0][0], q[-1][1]] if q else [w, None, None])
    # frasi: zone di voce separate da silenzi >= 0,16 s
    i0, i1 = int(b['inizio'] * 100), min(m, int((b['fine'] + 0.1) * 100)); on = db[i0:i1] > -46; seg = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            seg.append([(i0 + i) / 100, (i0 + j) / 100]); i = j
        else: i += 1
    fr = []
    for s, e in seg:
        if fr and s - fr[-1][1] < 0.16: fr[-1][1] = e
        else: fr.append([s, e])
    fr = [f for f in fr if f[1] - f[0] > 0.09]
    if n in TAGLIO:
        c0, c1, via = TAGLIO[n]; nf = []
        for s, e in fr:
            if e <= c0 or s >= c1: nf.append([s, e]); continue
            if s < c0: nf.append([s, c0])
            if e > c1: nf.append([c1, e])
        fr = nf; ws = [w for w, *_ in W]; W = [w for w in W if not (w[1] and c0 - 0.05 <= (w[1] + w[2]) / 2 <= c1 + 0.05)]
        W[[w[0] for w in W].index('acqua,')][0] = 'acqua.'
    # inizi delle parole: il picco CTC cade dentro la parola; si riporta all'attacco (metà fra fine precedente e picco, limitato alla frase)
    t0b = t
    for k, (s, e) in enumerate(fr):
        if k: t += min(s - fr[k - 1][1], CAPS.get(n, CAP))
        FR.append([n, round(t, 3), round(t + e - s, 3)]); pezzi.append((s, e, t))
        ws = [w for w in W if w[1] and min(range(len(fr)), key=lambda z: max(fr[z][0] - (w[1] + w[2]) / 2, (w[1] + w[2]) / 2 - fr[z][1], 0)) == k]
        for q, w in enumerate(ws):
            x0 = s if q == 0 else max(ws[q - 1][1] + 0.05, w[1] - 0.05); w.append(t + min(max(x0, s), e) - s)
        for q, w in enumerate(ws): w.append(ws[q + 1][3] if q + 1 < len(ws) else t + e - s)
        t += e - s
    for w in W:
        if len(w) >= 5: PAR.append([n, w[0], round(w[3], 3), round(w[4], 3)])
        else: print('MANCA', n, w)
    B[n] = [round(t0b, 3), round(t, 3)]; t += PB.get(n, PB0)
fine = B['B14'][1]; EXIT = round(fine + DOPO, 2); END = round(EXIT + TAIL, 2)
json.dump({'B': B, 'PAR': PAR, 'FR': FR, 'EXIT': EXIT, 'END': END}, open('voce.json', 'w'), ensure_ascii=False)
open('../video/voce.js', 'w').write('// generato da audio/voce.py\nexport const B = %s;\nexport const PAR = %s;\nexport const EXIT = %s, END = %s;\n' % (json.dumps(B), json.dumps(PAR, ensure_ascii=False), EXIT, END))
# montaggio con livellamento per frase
def loud(s, e):
    x = db[int(s * 100):int(e * 100)]; x = x[x > -45]; return 10 * np.log10((10 ** (x / 10)).mean()) if len(x) else -30
L = [loud(s, e) for s, e, _ in pezzi]; med = np.median(L); out = np.zeros(int((END + 0.5) * sr))
for (s, e, t_), l in zip(pezzi, L):
    # margini: mai dentro la frase vicina né nel pezzo tagliato
    pre, post = 0.06, 0.10
    for c0, c1, _ in TAGLIO.values():
        if abs(e - c0) < 1e-6: post = 0.015
        if abs(s - c1) < 1e-6: pre = 0.02
    seg = a[int(max(0, s - pre) * sr):int((e + post) * sr)].copy() * 10 ** (np.clip(med - l, -3, 3) / 20); f1, f2 = int(0.015 * sr), int(max(0.012, post * 0.8) * sr)
    seg[:f1] *= np.linspace(0, 1, f1); seg[-f2:] *= np.linspace(1, 0, f2); i0 = int((t_ - min(pre, s)) * sr); i0 = max(0, i0); out[i0:i0 + len(seg)] += seg
sf.write('voice_edit.wav', out[:int(END * sr)], sr, subtype='PCM_24')
flt = ("highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3400:t=q:w=0.9:g=2.5,deesser=i=0.35,"
       "acompressor=threshold=-22dB:ratio=2.8:attack=8:release=140:makeup=1.6,alimiter=limit=0.8:level=false")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_edit.wav', '-af', flt, '-ar', '48000', 'voice_fx.wav'], check=True)
# labiale (come voice_ep14.py), con un filo di anticipo (1 fotogramma) e smussato: la bocca non sfarfalla più
v, sr = sf.read('voice_fx.wav'); band = sosfiltfilt(butter(2, [180, 3500], 'bandpass', fs=sr, output='sos'), v); hop = sr // 30; nf = int(END * 30) + 2
rms = np.array([np.sqrt((band[max(0, i * hop - hop):i * hop + hop] ** 2).mean()) if i * hop < len(band) else 0 for i in range(nf)]); tq = np.arange(nf) / 30; env = np.zeros(nf)
for _, s, e in FR: env = np.maximum(env, np.minimum(np.clip((tq - s + 0.08) / 0.14, 0, 1), np.clip((e + 0.10 - tq) / 0.14, 0, 1)))
ref = np.maximum(uniform_filter1d(rms, 45, mode='nearest') * 1.9, np.percentile(rms[rms > 0], 60) * 0.6); opn = np.clip(rms / ref, 0, 1) ** 0.8 * (env > 0.05)
opn = np.clip(opn / np.percentile(opn[opn > 0], 97), 0, 1); k = np.array([0.22, 0.56, 0.22]); opn = np.convolve(np.append(opn[1:], 0), k, 'same')
f_, t_, X = stft(v, sr, nperseg=2048, noverlap=2048 - hop); P = np.abs(X[(f_ > 150) & (f_ < 4000)]) ** 2; fq = f_[(f_ > 150) & (f_ < 4000)]; cen = np.interp(tq, t_, (P * fq[:, None]).sum(0) / (P.sum(0) + 1e-12))
lo, hi = np.percentile(cen[env > 0.5], [15, 85]); nar = uniform_filter1d(env * np.clip(0.35 + 0.65 * (hi - cen) / (hi - lo), 0, 1), 3)
open('../video/labiale.js', 'w').write('// generato da audio/voce.py\nexport default ' + json.dumps({'open': [round(float(q), 3) for q in opn], 'narrow': [round(float(q), 3) for q in nar], 'env': [round(float(q), 3) for q in env]}) + ';\n')
print('fine', fine, 'EXIT', EXIT, 'END', END)
for n in B: print(n, B[n], ' '.join('%s@%.2f' % (p[1], p[2]) for p in PAR if p[0] == n))
