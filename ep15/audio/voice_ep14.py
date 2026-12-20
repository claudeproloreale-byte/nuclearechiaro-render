# Puntata 14 — voce dell'autore (v5: B1 e B2 da p14-rifatta-enhanced-v2.mp3 del 15/12; prima p14-voce-enhanced-v2.mp3, registratore del 14/12/2026, 4 battute modificate registrando).
# Metodo delle puntate 9–13: frasi da detect14.py, pause dentro una battuta come registrate (0,7 s al massimo), 0,85 s fra
# le battute, livellamento per frase (±3 dB), stessa catena di filtri, labiale a 30 fps.
# Novità della 14: l'animazione è costruita direttamente sui tempi della voce (niente WARP): questo script scrive
#   battute.json  {id: [inizio, fine]} nel tempo del video  → copiato in video/tempi.js
#   parole.json   [[id, parola, inizio, fine], ...] stima a sillabe dentro ogni frase (per agganciare gli eventi)
#   ../video/lip14.js
import soundfile as sf, numpy as np, subprocess, json, re
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
a, sr = sf.read('voce_in.wav', dtype='float64')
if a.ndim > 1: a = a.mean(1)
FPS = 30
PH = json.load(open('phrases_raw.json'))          # [[id, inizio, fine], ...] nella registrazione
TESTO = [
  "Se hai mai fatto una risonanza, allora sei stato dentro una macchina NUCLEARE.",
  "Eh sì, il suo vero nome è risonanza magnetica nucleare.", "Ma negli anni '80 quella parola l'hanno tolta:", "faceva paura ai pazienti.",
  "Eppure lì dentro non c'è niente di radioattivo. Nucleare vuol dire che lavora con i nuclei dei tuoi atomi. E li fa trasmettere come una radio.",
  "Più della metà del tuo corpo è acqua.", "E il nucleo dell'idrogeno è un protone, che è un po' come una minuscola calamita.",
  "E, proprio come una calamita, possiede un MOMENTO MAGNETICO.",
  "Anche i neutroni come me ne hanno uno.",
  "Di solito puntano a caso. Ma il magnete della macchina, decine di migliaia di volte più forte di quello della Terra, ne fa allineare qualcuno.", "Pochi in percentuale, ma bastano.",
  "Poi nella macchina viene sparata un'onda radio che fa capovolgere i protoni.",
  "Quando l'onda finisce, tornano allineati al campo magnetico e, nel farlo, emettono una loro onda radio.", "Il tuo corpo sta trasmettendo un segnale!",
  "Ogni tessuto emette in modo diverso:", "il computer ascolta e disegna l'immagine, fetta dopo fetta.",
  "E quel rumore da cantiere che si sente?", "Sono le bobine che vibrano mentre cambiano il campo per capire da dove arriva ogni segnale.",
  "Niente raggi X, niente radioattività.", "Il pericolo vero sono gli oggetti che il magnete attira:", "per questo prima ti fanno tante domande.",
  "Hanno tolto NUCLEARE dal nome,", "ma i nuclei sono ancora lì a lavorare.", "A volte non fa paura la tecnologia: fa paura la parola.",
  "E tu, lo sapevi che la risonanza era nucleare?", "Scrivilo nei commenti!",
]
assert len(TESTO) == len(PH), (len(TESTO), len(PH))
V_ = 'aeiouàèéìòóù'
def sillabe(w):
    w = re.sub(r"[^a-zàèéìòóù]", '', w.lower()); w = re.sub(r'(?<=[qg])u(?=[aeiouàèéìòóù])', '', w)
    w = re.sub(r'(?<=[cg])i(?=[aou])', '', w)
    w = re.sub(r'i(?=[aeouàèéòóù])', '', w); w = re.sub(r'u(?=[aeioàèéìò])', '', w)
    if w in ('80',): return 3
    return max(1, len(re.findall('[' + V_ + ']+', w)))

INTRA = 0.7; PB = 0.85; T0 = 0.2; EXIT_DOPO, TAIL = 1.0, 1.5
starts = []; t = T0
for k, (bid, s, e) in enumerate(PH):
    if k:
        if PH[k - 1][0] == bid: t += min(s - PH[k - 1][2], INTRA)
        else: t += PB
    starts.append(round(t, 3)); t += e - s
last = t; EXIT = round(last + EXIT_DOPO, 2); END = round(EXIT + TAIL, 2)
newPH = [[bid, starts[k], round(starts[k] + e - s, 3)] for k, (bid, s, e) in enumerate(PH)]
BAT = {}
for bid, s, e in newPH: BAT.setdefault(bid, [s, e]); BAT[bid][1] = e
# parole: tempo proporzionale alle sillabe dentro la frase (le virgole valgono mezza sillaba di pausa)
PAR = []
for k, (bid, s, e) in enumerate(newPH):
    ws = TESTO[k].replace("'", "' ").split(); sy = [sillabe(w) + (0.5 if w[-1] in ',:;.?!' else 0) for w in ws]; tot = sum(sy); c = 0
    for w, n in zip(ws, sy):
        PAR.append([bid, w.strip(',.:;?!«»'), round(s + (e - s) * c / tot, 2), round(s + (e - s) * (c + n) / tot, 2)]); c += n
json.dump({'battute': BAT, 'EXIT': EXIT, 'END': END}, open('battute.json', 'w'), indent=0)
json.dump(PAR, open('parole.json', 'w'), ensure_ascii=False)
json.dump(newPH, open('phrases.json', 'w'))
print('BATTUTE'); [print(' ', k, v) for k, v in BAT.items()]; print('EXIT', EXIT, 'END', END)

# livellamento per frase (±3 dB) e montaggio
h = int(sr * 0.01)
def loud(s, e):
    x = a[int(s * sr):int(e * sr)]; m = len(x) // h; rr = np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1)); rr = rr[rr > 10 ** (-45 / 20)]
    return 20 * np.log10(np.sqrt((rr ** 2).mean()))
L = [loud(s, e) for _, s, e in PH]; med = np.median(L); G = [float(np.clip(med - l, -3, 3)) for l in L]
out = np.zeros(int((END + 0.5) * sr)); PRE, POST = 0.08, 0.15
for k, (_, s, e) in enumerate(PH):
    seg = a[int(max(0, s - PRE) * sr):int((e + POST) * sr)].copy() * 10 ** (G[k] / 20)
    f1, f2 = int(0.02 * sr), int(0.08 * sr); seg[:f1] *= np.linspace(0, 1, f1); seg[-f2:] *= np.linspace(1, 0, f2)
    i0 = int(max(0, starts[k] - PRE) * sr); out[i0:i0 + len(seg)] += seg
out = out[:int(END * sr)]
sf.write('voice_edit.wav', out, sr, subtype='PCM_24')
flt = ("highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=0.9:g=3,highshelf=f=9000:g=2.5,"
       "deesser=i=0.2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_edit.wav', '-af', flt, '-ar', '48000', 'voice_fx.wav'], check=True)

# labiale
v, sr = sf.read('voice_fx.wav')
band = sosfiltfilt(butter(2, [180, 3500], 'bandpass', fs=sr, output='sos'), v)
hop = sr // FPS; nf = int(END * FPS)
rms = np.array([np.sqrt((band[max(0, i * hop - hop):i * hop + hop] ** 2).mean()) for i in range(nf)])
env = np.zeros(nf); tq = np.arange(nf) / FPS
for _, s, e in newPH: env = np.maximum(env, np.minimum(np.clip((tq - s + 0.1) / 0.2, 0, 1), np.clip((e + 0.12 - tq) / 0.2, 0, 1)))
ref = np.maximum(uniform_filter1d(rms, 45, mode='nearest') * 1.9, np.percentile(rms[rms > 0], 60) * 0.6)
opn = np.clip(rms / ref, 0, 1) ** 0.8 * (env > 0.05)
opn = np.clip(opn / max(1e-9, np.percentile(opn[opn > 0], 97)), 0, 1)
f_, t_, X = stft(v, sr, nperseg=2048, noverlap=2048 - hop); P = np.abs(X[(f_ > 150) & (f_ < 4000)]) ** 2; fq = f_[(f_ > 150) & (f_ < 4000)]
cen = (P * fq[:, None]).sum(0) / (P.sum(0) + 1e-12); cen = np.interp(tq, t_, cen)
lo, hi = np.percentile(cen[env > 0.5], [15, 85])
nar = env * np.clip(0.35 + 0.65 * (hi - cen) / (hi - lo), 0, 1)
lip = {'open': [round(float(q), 3) for q in opn], 'narrow': [round(float(q), 3) for q in nar], 'env': [round(float(q), 3) for q in env]}
open('../video/lip14.js', 'w').write('// labiale della puntata 14, generato da audio/voice_ep14.py\nexport default ' + json.dumps(lip) + ';\n')
print('lip: fotogrammi', nf)

# tempi per l'animazione: video/voce14.js (battute, parole, uscita e fine)
open('../video/voce14.js', 'w').write('// tempi della voce della puntata 14 (tempo del video), generato da audio/voice_ep14.py\n'
  'export const BATTUTE = ' + json.dumps(BAT) + ';\nexport const PAROLE = ' + json.dumps(PAR, ensure_ascii=False) + ';\n'
  'export const EXIT = ' + str(EXIT) + ', END = ' + str(END) + ';\n')
