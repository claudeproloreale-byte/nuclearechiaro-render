# Puntata 12 — voce dell'autore (p12-voce-mejorada-v2.mp3, 09/12/2026, versione migliorata; 26 frasi a -50 dB con detect12.py).
# Stesso metodo delle puntate 9–11 (voice_ep11.py): frasi in fila, pause interne come registrate (0,7 s al massimo),
# 0,85 s fra una battuta e l'altra, livellamento per frase (±3 dB), catena leggera (tono mai ritoccato). Niente labiale (niente mascotte).
# v14: registrazione completa riesportata dall'autore con la B5 rifatta (p12-voce_B5_rifatta-enhanced-v2.mp3, 29 frasi).
# Testo: quello registrato (file dei tempi del registratore incollato in chat, creato 2026-12-09T14:21 UTC; B5, B11, B12, B13 modificate).
# WARP: le scene sono sui tempi di scaletta della v7; la WARP della v11 le portava sul video v11. Qui si costruisce una mappa
# «tempo del video v11 -> tempo del video con la voce» (inizio e fine di ogni battuta + parole a cui sono agganciati gli eventi)
# e la si compone con la WARP della v11.
import sfshim as sf, numpy as np, subprocess, json, re
a, sr = sf.read('voce_in.wav', dtype='float64')
PH = json.load(open('phrases_raw.json'))
TESTO = [
  "È la notte del 26 aprile 1986", "Nella centrale di Chernobyl devono effettuare un test",                                   # 0, 1   B1
  "Vogliono verificare che, in caso di blackout, la turbina riesca ad alimentare le pompe abbastanza a lungo, prima che i generatori di emergenza entrino in funzione",   # 2 B2
  "Il reattore è un modello sovietico chiamato erre bi emme kappa, e ha un difetto", "a bassa potenza, se l'acqua bolle, la reazione accelera invece di rallentare",   # 3, 4 B3
  "Il test era già stato rimandato", "per dieci ore il reattore era rimasto a metà potenza, e intanto si era accumulato lo xeno, un frammento della fissione che si mangia i neutroni",   # 5, 6 B4
  "A mezzanotte e mezza la potenza crolla quasi a zero", "e con lo xeno non riesce più a risalire",                                # 7, 8 B5 (rifatta)
  "Per rialzarla tolgono quasi tutte le barre di controllo: ne restano meno di dieci", "Il minimo consentito era quindici",                 # 9, 10
  "È l'una e ventitré: il test parte", "Le pompe rallentano", "Ora l'acqua passa più tempo a contatto con le barre di uranio, e bolle troppo velocemente",   # 11, 12, 13 B6
  "Si innesca un effetto domino inarrestabile", "più vapore fa salire la potenza, che genera più calore", "che a sua volta produce ancora più vapore",   # 14, 15, 16 B7
  "Premono il pulsante di emergenza", "Le barre scendono tutte insieme, ma hanno un difetto che non era stato considerato",   # 14, 15 B8
  "la punta è fatta di grafite, è un moderatore neutronico, che quindi fa accelerare esponenzialmente la reazione",            # 16 B9
  "In un istante la potenza sale di cento volte. L'acqua diventa vapore di colpo e si espande in modo così violento da sollevare il coperchio da mille tonnellate",   # 17 B10
  "Pochi secondi dopo, una seconda esplosione", "Questa volta la causa è l'idrogeno, nato dal vapore sul metallo rovente",   # 18, 19 B11
  "Nessuna delle due esplosioni è atomica. Ma ora il reattore è aperto e la grafite brucia ininterrottamente per dieci giorni",   # 20 B12
  "Muoiono trenta operai", "Pripyat, quarantanovemila abitanti, viene evacuata", "Ad oggi è anche disabitata",              # 21, 22, 23 B13
  "Nel prossimo video parliamo delle conseguenze globali di questo incidente", "Seguimi per scoprirle",                      # 24, 25 B14
]
assert len(TESTO) == len(PH), (len(TESTO), len(PH))
V_ = 'aeiouàèéìòóù'
def sillabe(w):
    w = re.sub(r"[^a-zàèéìòóù]", '', w.lower()); w = re.sub(r'(?<=[qg])u(?=[aeiouàèéìòóù])', '', w)
    w = re.sub(r'(?<=[cg])i(?=[aou])', '', w)
    w = re.sub(r'i(?=[aeouàèéòóù])', '', w); w = re.sub(r'u(?=[aeioàèéìò])', '', w)
    return max(1, len(re.findall('[' + V_ + ']+', w)))
def t_parola(k, parola, fine=False):   # tempo (nella registrazione) di una parola, stimato dalle sillabe
    ws = TESTO[k].replace("'", "' ").split(); sy = [sillabe(w) for w in ws]; tot = sum(sy)
    i = next(j for j, w in enumerate(ws) if w.lower().strip(',.:;?!').startswith(parola))
    prima = sum(sy[:i]) + (sy[i] if fine else 0) + 0.3
    s, e = PH[k]; return s + (e - s) * prima / tot

# battute: (id, finestra nel video v11, frasi)
BLK = [('b1', 0.3, 5.8, [0, 1]), ('b3', 6.3, 15.3, [2]), ('b4', 15.8, 24.3, [3, 4]), ('b13', 24.8, 32.8, [5, 6]), ('b5', 33.3, 42.3, [7, 8, 9, 10]),
       ('b6', 42.8, 51.8, [11, 12, 13]), ('mxg63sg22s6hk0', 52.3, 60.3, [14, 15, 16]), ('b7', 60.8, 68.3, [17, 18]), ('b8', 68.8, 74.3, [19]),
       ('b15', 74.8, 83.8, [20]), ('b9', 84.3, 90.8, [21, 22]), ('b14', 91.3, 95.8, [23]), ('b10', 96.3, 103.3, [24, 25, 26]), ('b12', 103.8, 110.8, [27, 28])]
INTRA = 0.7; PB = 1.1;   # v16: solo in questa puntata pause un po' più lunghe fra le battute (1,1 s invece di 0,85)
INIZIO = 0.3; CODA = 2.3   # dalla fine dell'ultima battuta alla fine del video (freccia, poi paesaggio pulito)
# pause più lunghe dove l'animazione ne ha bisogno: prima della sala con il pulsante (lampo) e dopo il salto del coperchio
PAUSA = {'mxg63sg22s6hk0': 1.4, 'b15': 2.0, 'b10': 3.0}   # v19 (10/12, nota dell'autore): pausa dimezzata, sembrava che il video fosse finito   # v17: pausa finale più lunga: 2,5 s di musica piena, poi sfuma   # v16: 4,5 s di sola musica prima dell'ultima battuta
PRIMA = {26: 1.0}   # v20 (10/12, nota dell'autore): pausa ridotta   # v18: ancora un po' più lunga   # v16: pausa prima di «Ad oggi è anche disabitata»   # v15: prima dell'ultima battuta qualche secondo di sola musica (nota dell'autore)
starts = [None] * len(PH); BAT = {}
t = INIZIO
for bid, _, _, idx in BLK:
    for j, k in enumerate(idx):
        if j: t += PRIMA.get(k, min(PH[k][0] - PH[idx[j - 1]][1], INTRA))
        starts[k] = round(t, 3); t += PH[k][1] - PH[k][0]
    BAT[bid] = [round(starts[idx[0]], 3), round(t, 3)]; t += PAUSA.get(bid, PB)
vt = lambda k, raw: starts[k] + raw - PH[k][0]   # tempo nella registrazione -> tempo nel video
TOTAL = round(BAT['b12'][1] + CODA, 3)
# ancore: (tempo nel video v11, tempo nel video con la voce)
ANC = [(0.0, 0.0)]
SENZA = {('b7', 'inizio'), ('b15', 'fine')}   # qui comandano le ancore delle parole (pulsante, coperchio): niente scatti di velocità
for bid, d, f, idx in BLK:
    if (bid, 'inizio') not in SENZA: ANC.append((d, BAT[bid][0]))
    if (bid, 'fine') not in SENZA: ANC.append((f, BAT[bid][1]))
ANC += [
  (45.0, vt(12, PH[12][0]) - 0.15),            # B6: le pompe su «Le pompe rallentano»
  (47.5, vt(13, PH[13][0])),                   #     verso il reattore su «Ora l'acqua…»
  (61.8, vt(17, t_parola(17, 'pulsante'))),    # B8: il pulsante premuto (T_PREME) su «pulsante»
  (63.3, vt(18, PH[18][0]) - 0.1),             #     le barre su «Le barre scendono»
  (81.5, vt(20, t_parola(20, 'coperchio'))),   # B10: il coperchio salta su «coperchio»
  (87.55, vt(21, PH[21][1]) - 0.1),            # B11: la seconda esplosione su «esplosione»
  (102.1, vt(26, PH[26][0]) - 0.1),            # B13: dissolvenza su oggi da «Ad oggi»
  (107.6, vt(28, PH[28][0]) - 0.5),           # B14: freccia verso «Segui» su «Seguimi»
  (110.8, BAT['b12'][1]), (112.8, TOTAL)]
ANC = sorted(set((round(x, 3), round(y, 3)) for x, y in ANC))
for p, q in zip(ANC, ANC[1:]): assert q[0] > p[0] and q[1] > p[1], (p, q)
# WARP della v11 (tempi.js)
W11 = [[0, 0], [3.1, 3.1], [4.8, 5.8], [5.3, 6.3], [11.8, 15.3], [12.3, 15.8], [19.3, 24.3], [19.8, 24.8], [27.3, 32.8],
  [27.8, 33.3], [35.8, 42.3], [36.3, 42.8], [37.9, 45.0], [39.6, 47.5], [41.4, 50.1], [41.95, 52.3],
  [42.8, 60.3], [43.1, 60.6], [43.3, 60.8], [46.0, 63.3], [47.7, 68.8], [49.8, 74.0], [50.3, 74.5], [52.4, 77.5], [54.05, 80.4], [54.6, 81.5],
  [57.8, 83.8], [58.3, 84.3], [86.8, 112.8]]
lin = lambda x, X, Y: float(np.interp(x, X, Y))
S11, V11 = [p[0] for p in W11], [p[1] for p in W11]
AX, AY = [p[0] for p in ANC], [p[1] for p in ANC]
pts = sorted(set([round(v, 4) for v in V11] + AX))
W = [[round(lin(v, V11, S11), 4), round(lin(v, AX, AY), 3)] for v in pts]
W = [p for i, p in enumerate(W) if i == 0 or p[0] > W[i - 1][0] + 1e-4]
for p, q in zip(W, W[1:]): assert q[0] > p[0] and q[1] > p[1], (p, q)
print('WARP (scaletta -> video, velocità dell\'animazione):')
for p, q in zip(W, W[1:]): print('  %6.2f -> %6.2f   x%.2f' % (p[0], p[1], (q[0] - p[0]) / (q[1] - p[1])))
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
    seg = a[int(max(0, s - PRE) * sr):int((e + POST) * sr)].copy() * 10 ** (G[k] / 20)
    f1, f2 = int(0.02 * sr), int(0.08 * sr); seg[:f1] *= np.linspace(0, 1, f1); seg[-f2:] *= np.linspace(1, 0, f2)
    i0 = int(max(0, starts[k] - PRE) * sr); out[i0:i0 + len(seg)] += seg
    newPH.append([round(starts[k], 3), round(starts[k] + e - s, 3)])
out = out[:int(TOTAL * sr)]
sf.write('voice_edit.wav', out, sr)
json.dump(newPH, open('phrases.json', 'w')); json.dump(W, open('warp12.json', 'w'))
print('BATTUTE', BAT); print('TOTALE', TOTAL)
flt = ("highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=0.9:g=3,highshelf=f=9000:g=2.5,"
       "deesser=i=0.2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_edit.wav', '-af', flt, '-ar', '48000', '-c:a', 'pcm_f32le', 'voice_fx.wav'], check=True)
