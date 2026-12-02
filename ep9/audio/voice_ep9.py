# Puntata 9 — voce dell'autore (p9-voce-mejorada-v2.mp3, versione migliorata, mandata in chat il 02/12/2026; 97,7 s, 26 frasi
# rilevate a -50 dB con detect9.py -> phrases_raw.json). Stesso metodo delle puntate 7–8 (ep8/audio/voice_ep8.py):
# ogni battuta della scaletta si appoggia sulla voce; dove la voce è più lunga l'animazione rallenta, dove è più corta
# l'animazione va alla sua velocità e la pausa dopo si allunga (tranne la B1, che si stringe sulla voce: è il gancio).
# Alcuni eventi sono agganciati a parole (ANC: tempo di scaletta, frase, parola). Il testo registrato l'ha mandato l'autore
# (02/12/2026; in questa sessione non c'era un modello di trascrizione): l'istante di una parola è stimato dalle sillabe
# dentro la frase (sillabe contate su TESTO, con i numeri scritti in lettere come si pronunciano).
# Pause fra frasi della stessa battuta: come registrate, 0,7 s al massimo; fra battute 0,85 s (PB, come la puntata 8).
# Produce: voice_fx.wav, phrases.json (tempi nel video), battute.json, warp9.json (tabella WARP), ../video/lip9.js (labiale a 30 fps).
import soundfile as sf, numpy as np, subprocess, json, re
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
a, sr = sf.read('voce_in.wav', dtype='float64')
if a.ndim > 1: a = a.mean(1)
FPS = 30
PH = json.load(open('phrases_raw.json'))
TESTO = [
  "Scommetto che le scorie nucleari te le immagini così",                                                   # 0  B1
  "E invece no", "I rifiuti di alto livello, cioè i più radioattivi, sono solidi",                          # 1, 2  B2
  "sono le pastiglie di uranio, dopo qualche anno passato nel reattore",                                    # 3
  "Ma cosa è cambiato là dentro, in quegli anni",                                                           # 4  B3
  "Ogni fissione spacca un uranio in due frammenti. E quei frammenti restano lì, intrappolati nella pastiglia",  # 5  B4
  "Sono nuclei instabili, e quindi radioattivi",                                                            # 6  B5
  "Ma attenzione: quella pastiglia usata è ancora per circa il novantacinque per cento di uranio",          # 7  B6
  "Solo il quattro per cento sono frammenti, e circa l'uno per cento è plutonio",                           # 8
  "Appena uscita dal reattore è caldissima e molto radioattiva", "per questo la mettono in una piscina",     # 9, 10  B7
  "Qualche metro d'acqua basta a fermare la radiazione",                                                    # 11  B8
  "Poi ci sono i rifiuti di medio e basso livello: guanti, tute, filtri, pezzi di impianti smontati",       # 12  B9
  "Sono quasi tutto il volume delle scorie, ma solo il cinque per cento della radioattività",               # 13
  "Ma quante se ne producono in totale",                                                                    # 14  B10
  "Se tutta l'elettricità che consumi in un anno venisse dal nucleare, produrresti scorie grandi come un mattone",  # 15
  "E quelle molto radioattive peserebbero circa cinque grammi", "come un foglio di carta",                  # 16, 17
  "E in Italia",                                                                                            # 18  B11
  "Le centrali sono spente da più di trentacinque anni, ma di rifiuti radioattivi ne produciamo ancora: con ospedali, industria e ricerca",  # 19
  "In tutto ne abbiamo circa trentaquattromila metri cubi", "più o meno come tredici piscine olimpiche",    # 20, 21  B12
  "Ma quanto sono pericolose, e perché", "Lo vediamo nella prossima puntata",                               # 22, 23  B13
  "Hai qualche domanda", "Fammela nei commenti",                                                            # 24, 25  B14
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
  ('b1', 0.5, 3.0, [0], []),
  ('b2', 3.5, 9.5, [1, 2, 3], [A(3.85, 1, 'no'),                             # i fusti si sgonfiano su «no»
                               A(7.5, 3, 'pastiglie')]),                     # la barretta si apre su «pastiglie»
  ('b3', 10.0, 14.0, [4], []),
  ('b4', 14.5, 21.5, [5], [A(15.75, 5, 'spacca')]),                          # la fissione su «spacca»
  ('b5', 22.0, 28.0, [6], [A(22.2, 6, 'instabili')]),                        # i frammenti diventano rosa su «instabili»
  ('b8', 28.5, 35.5, [7, 8], [A(30.6, 8, 'solo')]),                          # gli spicchi piccoli escono su «solo il 4%»
  ('b9', 36.0, 41.0, [9, 10], []),
  ('b10', 41.5, 45.5, [11], []),
  ('b17', 46.0, 54.0, [12, 13], [A(48.0, 12, 'guanti'),                      # i rifiuti cadono nel fusto su «guanti, tute…»
                                 A(50.4, 13, 'sono'),                        # il contatore sale
                                 A(52.1, 13, 'solo')]),                      # la lancetta su «solo il 5%»
  ('b11', 54.5, 62.5, [14, 15, 16, 17], [A(59.0, 15, 'mattone'),            # il mattone scende su «mattone»
                                         A(61.4, 16, 'grammi', True)]),      # il pezzetto si posa e la bilancia segna 5g
  ('b13', 63.0, 70.0, [18, 19], [A(64.6, 19, 'spente'),                      # la centrale si spegne su «spente»
                                 A(68.2, 19, 'ospedali'), A(68.9, 19, 'industria'), A(69.5, 19, 'ricerca')]),   # le tre icone
  ('b14', 70.5, 75.5, [20, 21], []),
  ('b15', 76.0, 81.0, [22, 23], []),
  ('b16', 81.5, 83.9, [24, 25], [A(82.3, 25, 'fammela')]),                   # la mascotte indica i commenti
]
for b in BLK:
    for an in b[4]: print('  ancora', b[0], an)
COMPRIMI = {'b1'}    # la B1 segue la voce (gancio)
INTRA = 0.7          # pausa massima fra frasi della stessa battuta
PB = 0.85            # pausa fra una battuta e l'altra (come la puntata 8)
DOPO_ANCORA = 0.5
CODA = 0.85          # dopo l'ultima ancora l'animazione può andare fino a 1/0,85 volte più veloce
EXIT_DOPO, TAIL = 1.0, 1.5
EXIT_S, END_S = 84.4, 85.9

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
json.dump(newPH, open('phrases.json', 'w')); json.dump(W, open('warp9.json', 'w'))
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
open('../video/lip9.js', 'w').write('// labiale della puntata 9, generato da audio/voice_ep9.py\nexport default ' + json.dumps(lip) + ';\n')
print('lip: fotogrammi', nf)
