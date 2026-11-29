# Puntata 8 — voce dell'autore (p8-voce_2-mejorada-v2.mp3, versione migliorata, mandata in chat il 29/11/2026 sera: B1 rifatta,
# il resto come la prima registrazione; 99,6 s, 32 frasi
# rilevate a -50 dB con detect8.py -> phrases_raw.json). Stesso metodo della puntata 7 (ep7/audio/voice_ep7.py):
# ogni battuta della scaletta si appoggia sulla voce; dove la voce è più lunga l'animazione rallenta, dove è più corta
# l'animazione va alla sua velocità e la pausa dopo si allunga (tranne la B1, che si stringe sulla voce: è il gancio).
# Alcuni eventi sono agganciati a parole (ANC: tempo di scaletta, frase, istante nella registrazione; istanti stimati dalle
# sillabe dentro la frase, frasi dalla trascrizione di controllo con Whisper small).
# Pause fra frasi della stessa battuta: come registrate, 0,7 s al massimo; fra battute circa 1 s (PB).
# Produce: voice_fx.wav, phrases.json (tempi nel video), battute.json, warp8.json (tabella WARP), ../video/lip8.js (labiale a 30 fps).
import soundfile as sf, numpy as np, subprocess, json
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
a, sr = sf.read('voce_in.wav', dtype='float64')
if a.ndim > 1: a = a.mean(1)
FPS = 30
PH = json.load(open('phrases_raw.json'))
# testo registrato (confermato dall'autore il 29/11/2026):
#  0 Questo NON È FUMO! | 1 La nuvola bianca che esce fuori da una centrale nucleare è acqua. | 2 La stessa che esce dalla pentola quando cuoci la pasta.
#  3 Ma perché una centrale deve buttare fuori tutto questo calore?
#  4 Il reattore scalda l'acqua, | 5 il vapore fa girare la turbina, | 6 ma solo circa un terzo del calore diventa elettricità.
#  7 Il resto va tolto: | 8 lo chiede la fisica, e vale per tutte le centrali a vapore, anche a carbone e a gas.
#  9 Dopo la turbina il vapore deve tornare acqua: | 10 succede nel condensatore, | 11 raffreddato da un terzo circuito.
#  12 I circuiti sono separati: | 13 l'acqua del reattore non incontra mai quella che va fuori.
#  14 Vicino al mare o a un grande fiume, l'acqua si prende fresca e si restituisce un po' più tiepida.
#  15 Le torri di raffreddamento servono dove l'acqua è poca. | 16 Tre quarti delle centrali nucleari non le hanno nemmeno.
#  17 Dentro la torre, | 18 l'acqua cade a pioggia | 19 e una piccola parte evapora, | 20 l'aria invece entra dal basso | 21 e sale, portando via il calore.
#  22 Uscendo dalla torre, il vapore incontra l'aria fredda | 23 e si trasforma in piccole goccioline. | 24 Queste formano la nuvola bianca. | 25 Come il tuo fiato d'inverno.
#  26 Il resto dell'acqua, ormai fresca, | 27 torna al condensatore.
#  28 Quindi quella nuvola non è inquinamento: | 29 è acqua che sale in cielo.
#  30 Hai qualche domanda? | 31 Fammela nei commenti!
# battute: (id, inizio, fine di scaletta (ep8/video/tempi.js, B), frasi, ancore [(t scaletta, frase, istante nella registrazione)])
BLK = [
  ('b1', 0.5, 3.0, [0], []),
  ('b2', 3.5, 10.0, [1, 2], [(6.8, 2, 9.01)]),                               # la pentola compare su «pentola»
  ('b3', 10.5, 14.5, [3], []),
  ('b4', 15.0, 22.0, [4, 5, 6], [(18.6, 6, 20.41), (19.7, 6, 21.30)]),      # la torta compare su «ma solo», lo spicchio su «un terzo»
  ('b5', 22.5, 29.0, [7, 8], [(22.9, 7, 25.45),                              # lo spicchio si stacca su «il resto»
                              (27.0, 8, 30.94), (28.1, 8, 31.48)]),         # carbone e gas sulle parole
  ('b6', 29.5, 36.0, [9, 10, 11], [(33.1, 10, 37.70)]),                      # il terzo circuito si accende su «condensatore»
  ('b7', 36.5, 42.0, [12, 13], [(38.3, 13, 43.97)]),                         # pareti luminose su «l'acqua del reattore»
  ('b8', 42.5, 48.5, [14], [(45.0, 14, 51.96)]),                             # l'acqua entra ed esce su «si prende fresca»
  ('b9', 49.0, 56.0, [15, 16], [(51.7, 16, 60.19)]),                         # la torta 26/74 su «tre quarti»
  ('b10', 56.5, 64.0, [17, 18, 19, 20, 21], [(58.4, 18, 65.53),             # pioggia su «l'acqua cade a pioggia»
                                              (60.3, 19, 68.48),             # vapore su «evapora»
                                              (61.8, 20, 69.83)]),           # aria su «l'aria invece entra dal basso»
  ('b11', 64.5, 71.0, [22, 23, 24, 25], [(68.9, 25, 83.77)]),                # l'omino su «come il tuo fiato d'inverno»
  ('b12', 71.5, 75.5, [26, 27], [(72.0, 26, 87.97)]),                        # l'acqua torna fresca su «fresca»
  ('b14', 76.0, 80.5, [28, 29], []),
  ('b15', 81.0, 83.4, [30, 31], [(81.9, 31, 98.52)]),                        # la mascotte indica i commenti su «fammela nei commenti»
]
COMPRIMI = {'b1'}    # la B1 segue la voce (gancio): niente pausa lunga dopo «Questo non è fumo!»
INTRA = 0.7          # pausa massima fra frasi della stessa battuta
PB = 0.7             # pausa fra una battuta e l'altra: 0,7 s (l'autore il 29/11/2026: video un po' più veloce; prima circa 1 s)
DOPO_ANCORA = 0.5
CODA = 0.7           # dopo l'ultima ancora l'animazione può andare fino a 1/0,7 volte più veloce (29/11/2026: video un po' più veloce)
EXIT_DOPO, TAIL = 1.0, 1.5
EXIT_S, END_S = 83.9, 85.4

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
json.dump(newPH, open('phrases.json', 'w')); json.dump(W, open('warp8.json', 'w'))
print('BATTUTE', BAT); print('TOTALE', round(TOTAL, 2))
# la voce è già la versione migliorata: stessa catena leggera delle puntate 5–7 (tono invariato)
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
open('../video/lip8.js', 'w').write('// labiale della puntata 8, generato da audio/voice_ep8.py\nexport default ' + json.dumps(lip) + ';\n')
print('lip: fotogrammi', nf)
