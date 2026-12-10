# Puntata 11 — voce dell'autore (p11-voce-mejorada-v2.mp3, 04/12/2026 sera, versione migliorata; 21 frasi a -50 dB con detect11.py).
# Stesso metodo delle puntate 9–10 (voice_ep10.py). Testo: quello registrato (file dei tempi del registratore incollato in chat,
# creato 2026-12-04T20:37 UTC, 9 battute modificate dall'autore durante la registrazione).
# Taglio deciso da Claude (l'autore era in partenza): nella B11 la frase «Il vetro è tornato qui,» (73,99–75,04 s) non è vera
# (i residui vetrificati non sono ancora tornati: rientro dalla Francia entro il 31/12/2040, Accordo di Lucca rinnovato il
# 02/02/2026) e si toglie; resta «Ma il deposito nazionale noi ancora non ce l'abbiamo.»
# Mappa: le scene sono sui tempi della scaletta v1 (video/tempi.js, B); la B3 della v1 (7,9–12,85) si salta dentro il lampo.
import soundfile as sf, numpy as np, subprocess, json, re
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
a, sr = sf.read('voce_in.wav', dtype='float64')
if a.ndim > 1: a = a.mean(1)
FPS = 30
PH = json.load(open('phrases_raw.json'))
TOGLI = [16]   # indice della frase «Il vetro è tornato qui» (73,99–75,04 s nella registrazione originale)
PH = [p for i, p in enumerate(PH) if i not in TOGLI]
TESTO = [
  "Questa lampadina si accende grazie alle scorie nucleari",                                                   # 0  B1
  "E non sto scherzando", "in Francia il dieci per cento dell'elettricità nucleare arriva da materiale riciclato",   # 1, 2  B2
  "Una pastiglia usata è ancora novantacinque per cento uranio e uno per cento plutonio", "I frammenti radioattivi sono solo il quattro per cento",   # 3, 4  B3 (b4)
  "In Francia, a La Hague", "la tagliano, la sciolgono nell'acido e separano le tre parti",                    # 5, 6  B4 (b5)
  "Uranio e plutonio diventano combustibile nuovo, il mox", "in questo modo si recupera il novantasei per cento degli scarti",   # 7, 8  B5 (b6)
  "Restano i frammenti: subiscono un processo che si chiama vitrificazione, ovvero vengono fusi nel vetro e poi chiusi in un cilindro d'acciaio",   # 9  B6 (b7)
  "Senza plutonio, il vetro torna a livelli di radioattività naturale dopo diecimila anni",                     # 10 B7 (b8)
  "Dopo qualche decennio a raffreddare, le scorie finiscono sotto terra", "In Finlandia ha appena avuto il via libera il primo deposito al mondo",   # 11, 12  B8 (b9)
  "Ad oltre quattrocento metri di profondità, in una roccia stabile da quasi due miliardi di anni",            # 13 B9 (b10)
  "E quelle italiane che fine hanno fatto", "Le abbiamo già mandate a riciclare, in Francia e in Inghilterra", # 14, 15 B10 (b11)
  "Ma il deposito nazionale noi ancora non ce l'abbiamo",                                                      # 16 B11 (b12)
  "Una domanda per te ora. Se tutta l'elettricità della tua vita fosse fatta solo col nucleare, quanto vetro resterebbe? Un bicchiere, un secchio o una vasca",   # 17 B12 (b13)
  "Rispondi nei commenti", "E seguimi: nel prossimo video, parliamo di Chernobyl",                             # 18, 19 B13 (b14)
]
assert len(TESTO) == len(PH), (len(TESTO), len(PH))
V_ = 'aeiouàèéìòóù'
def sillabe(w):
    w = re.sub(r"[^a-zàèéìòóù]", '', w.lower()); w = re.sub(r'(?<=[qg])u(?=[aeiouàèéìòóù])', '', w)
    w = re.sub(r'(?<=[cg])i(?=[aou])', '', w)
    w = re.sub(r'i(?=[aeouàèéòóù])', '', w); w = re.sub(r'u(?=[aeioàèéìò])', '', w)
    return max(1, len(re.findall('[' + V_ + ']+', w)))
def t_parola(k, parola, fine=False):
    ws = TESTO[k].replace("'", "' ").split(); sy = [sillabe(w) for w in ws]; tot = sum(sy)
    i = next(j for j, w in enumerate(ws) if w.lower().strip(',.:;?!').startswith(parola))
    prima = sum(sy[:i]) + (sy[i] if fine else 0) + 0.3
    s, e = PH[k]; return round(s + (e - s) * prima / tot, 2)
A = lambda ts, k, p, fine=False: (ts, k, t_parola(k, p, fine))
# battute: (id, inizio, fine sui tempi delle scene (scaletta v1), frasi, ancore)
BLK = [
  ('b1', 0.2, 2.7, [0], []),
  ('b2', 3.2, 7.7, [1, 2], [A(6.4, 2, 'riciclato')]),                                  # frecce del riciclo
  ('b4', 13.2, 19.2, [3, 4], [A(16.9, 4, 'frammenti')]),                               # lo spicchio arancione esce
  ('b5', 19.7, 24.7, [5, 6], [A(20.8, 6, 'tagliano'), A(23.5, 6, 'separano')]),
  ('b6', 25.2, 29.7, [7, 8], [A(27.6, 8, 'recupera')]),                                # la torta con le frecce
  ('b7', 30.2, 34.7, [9], [A(31.6, 9, 'fusi'), A(33.8, 9, 'chiusi')]),                 # colata, coperchio
  ('b8', 35.2, 41.7, [10], [A(37.4, 10, 'vetro')]),                                     # i righelli partono
  ('b9', 42.2, 48.7, [11, 12], [A(45.4, 12, 'finlandia')]),
  ('b10', 49.2, 53.7, [13], []),
  ('b11', 54.2, 59.2, [14, 15], [A(56.0, 15, 'mandate')]),                             # partono gli archi
  ('b12', 59.7, 64.2, [16], []),
  ('b13', 64.7, 71.7, [17], [A(67.9, 17, 'quanto'), A(69.2, 17, 'bicchiere'), A(69.9, 17, 'secchio'), A(70.6, 17, 'vasca')]),
  ('b14', 72.2, 75.7, [18, 19], [A(72.6, 18, 'commenti')]),
]
INTRA = 0.7; PB = 0.85; DOPO_ANCORA = 0.5; CODA = 0.85
EXIT_DOPO, TAIL = 1.0, 1.5
EXIT_S, END_S = 76.2, 77.7
SALTO = (7.9, 12.85)   # la B3 della v1, saltata dentro il lampo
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
    if bid == 'b1':
        W.append([se, round(vend + 0.2, 3)]); r = vend + PB * 0.7
    elif bid == 'b2':      # dopo la B2 il salto: fine B2, poi subito il lampo verso la piscina
        v_se = max(vend, v_a + (se - s_a) * CODA); W.append([se, round(v_se, 3)])
        W.append([SALTO[0], round(v_se + 0.2, 3)]); W.append([SALTO[1], round(v_se + 0.201, 3)])
        r = max(vend + PB, v_se + 0.55)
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
json.dump({'video': BAT}, open('battute.json', 'w'))
# livellamento per frase (±3 dB)
h = int(sr * 0.01)
def loud(s, e):
    x = a[int(s * sr):int(e * sr)]; m = len(x) // h; rr = np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1)); rr = rr[rr > 10 ** (-45 / 20)]
    return 20 * np.log10(np.sqrt((rr ** 2).mean()))
L = [loud(s, e) for s, e in PH]; med = np.median(L); G = [float(np.clip(med - l, -3, 3)) for l in L]
out = np.zeros(int((TOTAL + 0.5) * sr)); newPH = []
PRE, POST = 0.08, 0.15
for k, (s, e) in enumerate(PH):
    pre = PRE if k != 16 else 0.03   # la frase dopo il taglio: niente coda di «qui»
    seg = a[int(max(0, s - pre) * sr):int((e + POST) * sr)].copy() * 10 ** (G[k] / 20)
    f1, f2 = int(0.02 * sr), int(0.08 * sr); seg[:f1] *= np.linspace(0, 1, f1); seg[-f2:] *= np.linspace(1, 0, f2)
    i0 = int(max(0, starts[k] - pre) * sr); out[i0:i0 + len(seg)] += seg
    newPH.append([round(starts[k], 3), round(starts[k] + e - s, 3)])
out = out[:int(TOTAL * sr)]
sf.write('voice_edit.wav', out, sr, subtype='PCM_24')
json.dump(newPH, open('phrases.json', 'w')); json.dump(W, open('warp11.json', 'w'))
print('BATTUTE', BAT); print('TOTALE', round(TOTAL, 2))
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
open('../video/lip11.js', 'w').write('// labiale della puntata 11, generato da audio/voice_ep11.py\nexport default ' + json.dumps(lip) + ';\n')
print('lip: fotogrammi', nf)
