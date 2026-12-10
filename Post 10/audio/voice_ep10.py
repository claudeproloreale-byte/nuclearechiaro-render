# Puntata 10 — voce dell'autore, registrazione definitiva (p10_v3-mejorada-v2.mp3, mandata il 04/12/2026 alle 18:45: è quella con «120 TAC»;
# la precedente, p10_v2_1-mejorada-v2.mp3 con «12 TAC», è in reg2/). Versione migliorata, 04/12/2026 pomeriggio;
# 19 frasi rilevate a -50 dB con detect10.py -> phrases_raw.json). Stesso metodo della puntata 9 (ep9/audio/voice_ep9.py).
# Testo: quello registrato, dal file dei tempi del registratore incollato in chat (p10-tempi.json, creato 15:09 UTC, durata 89,66 s:
# B1, B2, B4, B5 (take 2, «120 TAC»), B6 e B11 modificate dall'autore); le 19 frasi cadono dentro le battute del file (spostate
# di circa +0,5 s dalla versione migliorata). Una prima esportazione con la B5 take 1 («12 TAC») è in reg1/.
# Istanti delle parole stimati dalle sillabe (numeri e sigle scritti come si pronunciano).
# La prima registrazione (mattina del 04/12, scartata dall'autore) è in reg1/.
import soundfile as sf, numpy as np, subprocess, json, re
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
a, sr = sf.read('voce_in.wav', dtype='float64')
if a.ndim > 1: a = a.mean(1)
# ritocchi (nota dell'autore del 04/12): prima di «Una radiazione» (B4) un micro rumore di bocca, poi un respiro troppo forte.
# Il rumore (14,26–14,36 s) si toglie, il respiro (14,36–14,82 s) resta ma 12 dB più basso; raccordi di 15 ms.
RITOCCHI = [(14.26, 14.36, None), (14.36, 14.82, -12.0)]
for s_, e_, g in RITOCCHI:
    i0, i1, f = int(s_ * sr), int(e_ * sr), int(0.015 * sr)
    env_r = np.ones(len(a)); env_r[i0:i1] = 0.0 if g is None else 10 ** (g / 20)
    env_r[i0 - f:i0] = np.linspace(1, env_r[i0], f) if env_r[i0 - 1] == 1 else env_r[i0 - f:i0]
    env_r[i1:i1 + f] = np.linspace(env_r[i1 - 1], 1, f)
    a = a * env_r
FPS = 30
PH = json.load(open('phrases_raw.json'))
# terza registrazione (p10_v3-mejorada-v2.mp3, quella vera con «120 TAC»): a -50 dB la B5 esce come una frase sola; la si divide
# nella pausa fra «…non fanno in tempo.» e «Sopra…» (29,10–29,70 s, sotto -45 dB), così le frasi tornano 19 come nel testo
DIVIDI = [(29.10, 29.70)]
for d0, d1 in DIVIDI:
    k = next(i for i, (s_, e_) in enumerate(PH) if s_ < d0 and e_ > d1)
    PH[k:k + 1] = [[PH[k][0], d0], [d1, PH[k][1]]]
TESTO = [
  "Il tuo di enne a si rompe miliardi di volte ogni secondo",                                               # 0  B1
  "Eppure stai benissimo", "le tue cellule lo riparano di continuo",                                       # 1, 2  B2
  "Ma allora perché le radiazioni possono fare male",                                                      # 3  B3
  "Una radiazione è come un proiettile minuscolo: ogni tanto colpisce il di enne a e lo spezza. Se i colpi sono pochi, la cellula lo ripara, come fa ogni giorno",   # 4  B4
  "Ma se i colpi sono tantissimi, tutti insieme, le riparazioni non fanno in tempo",                       # 5  B5
  "Sopra i mille millisievert, che è l'equivalente di centoventi tac o trentamila radiografie, ci si ammala in qualche giorno",   # 6
  "Con dosi più basse invece il pericolo è un altro: una riparazione sbagliata, che anni dopo può diventare un tumore",   # 7  B6
  "Ma sotto i cento millisievert gli studi non vedono più tumori del normale", "Per prudenza, però, si assume comunque un piccolo rischio",   # 8, 9  B7
  "E le scorie", "Appena uscite dal reattore sono pericolosissime", "a un metro, senza protezioni, una dose mortale arriva in pochi secondi",  # 10–12  B8
  "Per questo contano due cose: la distanza e lo schermo", "Acqua, cemento o acciaio",                     # 13, 14  B9
  "La buona notizia però, è che i frammenti più radioattivi decadono in fretta: dopo quaranta anni la radioattività è già mille volte più bassa",   # 15  B10
  "Indovinello per voi", "cosa dà più radiazioni una tac, o vivere cento anni accanto a una centrale",     # 16, 17  B11
  "Scrivi la tua risposta nei commenti",                                                                   # 18  B12
]
assert len(TESTO) == len(PH), (len(TESTO), len(PH))
V_ = 'aeiouàèéìòóù'
def sillabe(w):   # sillabe italiane, circa: gruppi di vocali, con i/u semivocali davanti a vocale (ia, io, ie, iu, ua, uo, qu, gu)
    w = re.sub(r"[^a-zàèéìòóù]", '', w.lower()); w = re.sub(r'(?<=[qg])u(?=[aeiouàèéìòóù])', '', w)
    w = re.sub(r'(?<=[cg])i(?=[aou])', '', w)          # cia, gio: la i non si sente
    w = re.sub(r'i(?=[aeouàèéòóù])', '', w); w = re.sub(r'u(?=[aeioàèéìò])', '', w)
    return max(1, len(re.findall('[' + V_ + ']+', w)))
def t_parola(k, parola, fine=False):   # istante (nella registrazione) di una parola della frase k, stimato dalle sillabe
    ws = TESTO[k].replace("'", "' ").split(); sy = [sillabe(w) for w in ws]; tot = sum(sy)
    i = next(j for j, w in enumerate(ws) if w.lower().strip(',.:;?!').startswith(parola))
    prima = sum(sy[:i]) + (sy[i] if fine else 0) + 0.3
    s, e = PH[k]; return round(s + (e - s) * prima / tot, 2)
A = lambda ts, k, p, fine=False: (ts, k, t_parola(k, p, fine))
# battute: (id, inizio, fine di scaletta (ep9/video/tempi.js, B), frasi, ancore [(t scaletta, frase, istante nella registrazione)])
BLK = [
  ('b1', 0.2, 3.7, [0], [A(2.2, 0, 'rompe')]),                               # occhi un po' più aperti e crepe fitte su «rompe»
  ('b2', 4.2, 8.2, [1, 2], []),
  ('b3', 8.7, 12.2, [3], []),
  ('b4', 12.7, 21.7, [4], [A(16.6, 4, 'spezza')]),                           # il raggio gamma colpisce l'elica su «lo spezza»
  ('b5', 22.2, 29.2, [5, 6], [A(26.3, 6, 'sopra'),                           # lampo verso il prato su «Sopra»
                              A(26.75, 6, 'millisievert')]),                 # il peso cade sul piatto su «1000 millisievert»
  ('b6', 29.7, 35.7, [7], [A(31.85, 7, 'sbagliata')]),                       # la base sbagliata su «sbagliata»
  ('b7', 36.2, 43.2, [8, 9], [A(37.1, 8, 'cento'),                           # la riga dei 100 si accende su «100»
                              A(40.7, 9, 'prudenza')]),                      # il velo arancione su «per prudenza»
  ('b8', 43.7, 50.2, [10, 11, 12], []),
  ('b9', 50.7, 55.2, [13, 14], [A(53.2, 14, 'acqua'), A(53.8, 14, 'cemento'), A(54.4, 14, 'acciaio')]),   # i tre scudi
  ('b10', 55.7, 62.7, [15], []),
  ('b11', 63.2, 68.7, [16, 17], []),
  ('b12', 69.2, 72.2, [18], [A(69.9, 18, 'commenti')]),                      # la mascotte indica i commenti
]
for b in BLK:
    for an in b[4]: print('  ancora', b[0], an)
COMPRIMI = {'b1'}    # la B1 segue la voce (gancio)
INTRA = 0.7          # pausa massima fra frasi della stessa battuta
PB = 0.85            # pausa fra una battuta e l'altra (come la puntata 8)
DOPO_ANCORA = 0.5
CODA = 0.85          # dopo l'ultima ancora l'animazione può andare fino a 1/0,85 volte più veloce
EXIT_DOPO, TAIL = 1.0, 1.5
EXIT_S, END_S = 72.7, 74.2

starts = [None] * len(PH); W = [[0.0, 0.0]]
vt = lambda k, raw: starts[k] + raw - PH[k][0]
r = BLK[0][1]
for bi, (bid, ss, se, idx, anc) in enumerate(BLK):
    t = r
    for j, k in enumerate(idx):
        if j: t += min(PH[k][0] - PH[idx[j - 1]][1], INTRA)
        starts[k] = round(t, 3); t += PH[k][1] - PH[k][0]
    vend = t
    W.append([ss, round(r, 3)])
    for (sa, k, raw) in anc: W.append([sa, round(vt(k, raw), 3)])
    s_a, v_a = W[-1]
    if bi + 1 == len(BLK): break
    ns = BLK[bi + 1][1]
    if bid in COMPRIMI:
        W.append([se, round(vend + 0.2, 3)]); r = vend + PB * 0.7
    elif s_a < se:
        v_se = max(vend, v_a + (se - s_a) * CODA); W.append([se, round(v_se, 3)])
        r = max(vend + PB, v_se + 0.2)
    else:
        r = max(vend + PB, v_a + max(DOPO_ANCORA, (ns - s_a) * CODA))
last = starts[-1] + PH[-1][1] - PH[-1][0]
W.append([EXIT_S, round(last + EXIT_DOPO, 3)]); W.append([END_S, round(last + EXIT_DOPO + TAIL, 3)])
for p, q in zip(W, W[1:]): assert q[0] > p[0] and q[1] > p[1], (p, q)
TOTAL = W[-1][1]
print('WARP (scaletta -> video, velocità dell\'animazione):')
for p, q in zip(W, W[1:]): print('  %6.2f -> %6.2f   x%.2f' % (p[0], p[1], (q[0] - p[0]) / (q[1] - p[1])))
BAT = {bid: [round(starts[idx[0]], 2), round(starts[idx[-1]] + PH[idx[-1]][1] - PH[idx[-1]][0], 2)] for (bid, _, _, idx, _) in BLK}
RAW = {bid: [PH[idx[0]][0], PH[idx[-1]][1]] for (bid, _, _, idx, _) in BLK}
json.dump({'video': BAT, 'registrazione': RAW}, open('battute.json', 'w'))
# livellamento per frase (±3 dB)
h = int(sr * 0.01)
def loud(s, e):
    x = a[int(s * sr):int(e * sr)]; m = len(x) // h; rr = np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1)); rr = rr[rr > 10 ** (-45 / 20)]
    return 20 * np.log10(np.sqrt((rr ** 2).mean()))
L = [loud(s, e) for s, e in PH]; med = np.median(L); G = [float(np.clip(med - l, -3, 3)) for l in L]
out = np.zeros(int((TOTAL + 0.5) * sr)); newPH = []
PRE, POST = 0.08, 0.15
for k, (s, e) in enumerate(PH):
    seg = a[int(max(0, s - PRE) * sr):int((e + POST) * sr)].copy() * 10 ** (G[k] / 20)
    f1, f2 = int(0.02 * sr), int(0.08 * sr); seg[:f1] *= np.linspace(0, 1, f1); seg[-f2:] *= np.linspace(1, 0, f2)
    i0 = int(max(0, starts[k] - PRE) * sr); out[i0:i0 + len(seg)] += seg
    newPH.append([round(starts[k], 3), round(starts[k] + e - s, 3)])
out = out[:int(TOTAL * sr)]
sf.write('voice_edit.wav', out, sr, subtype='PCM_24')
json.dump(newPH, open('phrases.json', 'w')); json.dump(W, open('warp10.json', 'w'))
print('BATTUTE', BAT); print('TOTALE', round(TOTAL, 2))
# la voce è già la versione migliorata: stessa catena leggera delle puntate 5–8 (tono invariato)
flt = ("highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=0.9:g=3,highshelf=f=9000:g=2.5,"
       "deesser=i=0.2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_edit.wav', '-af', flt, '-ar', '48000', 'voice_fx.wav'], check=True)
v, sr = sf.read('voice_fx.wav'); PHR = newPH
band = sosfiltfilt(butter(2, [180, 3500], 'bandpass', fs=sr, output='sos'), v)
hop = sr // FPS; nf = int(TOTAL * FPS)
rms = np.array([np.sqrt((band[max(0, i * hop - hop):i * hop + hop] ** 2).mean()) for i in range(nf)])
env = np.zeros(nf); tq = np.arange(nf) / FPS
for s, e in PHR: env = np.maximum(env, np.minimum(np.clip((tq - s + 0.1) / 0.2, 0, 1), np.clip((e + 0.12 - tq) / 0.2, 0, 1)))
ref = np.maximum(uniform_filter1d(rms, 45, mode='nearest') * 1.9, np.percentile(rms[rms > 0], 60) * 0.6)
opn = np.clip(rms / ref, 0, 1) ** 0.8 * (env > 0.05)
opn = np.clip(opn / max(1e-9, np.percentile(opn[opn > 0], 97)), 0, 1)
f_, t_, X = stft(v, sr, nperseg=2048, noverlap=2048 - hop); P = np.abs(X[(f_ > 150) & (f_ < 4000)]) ** 2; fq = f_[(f_ > 150) & (f_ < 4000)]
cen = (P * fq[:, None]).sum(0) / (P.sum(0) + 1e-12); cen = np.interp(tq, t_, cen)
lo, hi = np.percentile(cen[env > 0.5], [15, 85])
nar = env * np.clip(0.35 + 0.65 * (hi - cen) / (hi - lo), 0, 1)
lip = {'open': [round(float(q), 3) for q in opn], 'narrow': [round(float(q), 3) for q in nar], 'env': [round(float(q), 3) for q in env]}
open('../video/lip10.js', 'w').write('// labiale della puntata 10, generato da audio/voice_ep10.py\nexport default ' + json.dumps(lip) + ';\n')
print('lip: fotogrammi', nf)
