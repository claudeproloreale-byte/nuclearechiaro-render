# Puntata 13 — sottotitoli a tempo con la voce (copia di allinea12.py; v11, nota dell'autore: «a volte i sottotitoli non sono
# sincronizzati bene con le mie parole»: nella v10 c'era una riga per battuta intera).
# Il riconoscimento vocale (sherpa-onnx / Whisper, usato nelle puntate 5–8) qui non si può installare: si allinea il testo noto
# alla voce montata con l'acustica. In ogni frase si trovano i nuclei delle sillabe (picchi dell'energia fra 250 e 3500 Hz) e le
# pause brevi; le sillabe del testo si distribuiscono sui nuclei trovati, e le pause si agganciano alla punteggiatura.
# Uscita: righe di 22 caratteri al massimo con inizio e fine (righe13.json), per la versione nell'app e per il finale.
import sfshim as sf, numpy as np, json, re
from scipy.signal import butter, sosfiltfilt, find_peaks
from scipy.ndimage import uniform_filter1d

v, sr = sf.read('voice_edit.wav'); PH = json.load(open('phrases.json'))
# testo scritto (cifre) frase per frase, come nella scaletta; SIL: sillabe delle parole scritte in cifre o sigle
FR = [
  "Chernobyl è esplosa e sta bruciando.",
  "Due giorni dopo, a più di 1.200 km di distanza, si accorgono che qualcosa non va: gli operai sono contaminati.",
  "Mosca fino a quel momento non ha ancora detto niente. Solo quella sera, al telegiornale, arriva un annuncio di 20 secondi.",
  "Sopra il reattore, intanto, gli elicotteri sganciano 5.000 tonnellate di sabbia, piombo e boro per soffocare l'incendio.",
  "Poi vengono impiegate centinaia di migliaia di persone con un compito molto specifico.",
  "Devono buttare giù dal tetto la grafite radioattiva.",
  "Per farlo hanno a disposizione turni di pochi secondi prima che l'esposizione diventi troppo nociva.",
  "A novembre il reattore viene chiuso in un sarcofago di cemento e acciaio.",
  "Intorno alla centrale, una zona di 30 chilometri viene evacuata: oltre 100.000 persone sono costrette a lasciare casa.",
  "La nube intanto attraversa l'Europa.",
  "Dove piove, la radioattività cade a terra: sull'erba, nel latte, e sulle verdure.",   # virgola: lì c'è la pausa (v11)
  "In Italia la nube arriva il primo maggio. Vietate per due settimane le verdure a foglia, e il latte fresco a bambini e donne incinte.",
  "Le vittime dirette sono 30. Poi migliaia di tumori alla tiroide, ma quasi tutti curati.",
  "Per l'ONU, nel tempo, i morti potrebbero arrivare a 4.000. Altre stime vanno più in alto: nessuno lo sa con certezza.",
  "Ma sempre secondo l'ONU il danno più grande è stato un altro:", "la paura.",
  "E tu, te lo ricordi il disastro di Chernobyl?", "Cosa ti hanno raccontato?", "Scrivilo nei commenti.",
]
BATT = ['b1', 'b2', 'b3', 'b5', 'b6', 'mxj9tcb7l42bqd', 'mxj9tcb7l42bqd', 'mxj9othejucxt2', 'b7', 'b8', 'b8', 'b9', 'b11', 'mxjad2bznl22x8', 'b12', 'b12', 'b13', 'b13', 'b13']
assert len(FR) == len(PH) == len(BATT)
SIL = {'1.200': 6, 'km': 4, '20': 2, '5.000': 4, '30': 2, '100.000': 4, '4.000': 4, 'chernobyl': 3}
V_ = 'aeiouàèéìòóù'
def sillabe(w):
    k = re.sub(r'[,.:;!?]+$', '', w.lower())
    if k in SIL: return SIL[k]
    w = re.sub(r"[^a-zàèéìòóù]", '', k); w = re.sub(r'(?<=[qg])u(?=[aeiouàèéìòóù])', '', w)
    w = re.sub(r'(?<=[cg])i(?=[aou])', '', w)
    w = re.sub(r'i(?=[aeouàèéòóù])', '', w); w = re.sub(r'u(?=[aeioàèéìò])', '', w)
    return max(1, len(re.findall('[' + V_ + ']+', w)))
# energia nella banda della voce, 10 ms
band = sosfiltfilt(butter(2, [250, 3500], 'bandpass', fs=sr, output='sos'), v)
h = int(sr * 0.01); n = len(band) // h
E = 20 * np.log10(np.sqrt((band[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); Es = uniform_filter1d(E, 4)
def tempi_parole(k):
    s, e = PH[k]; i0, i1 = int(s * 100), int(e * 100); seg = Es[i0:i1]
    words = FR[k].split(); sy = [sillabe(w) for w in words]; Ns = sum(sy)
    pk, _ = find_peaks(seg, prominence=2.5, distance=8, height=seg.max() - 28)
    nuclei = (i0 + pk) / 100.0
    # pause brevi dentro la frase (almeno 0,12 s sotto max-30 dB) e parole dopo una pausa nel testo
    low = seg < seg.max() - 30; pause = []; j = 0
    while j < len(low):
        if low[j]:
            q = j
            while q < len(low) and low[q]: q += 1
            if q - j >= 12 and j > 5 and q < len(low) - 5: pause.append(((i0 + j) / 100, (i0 + q) / 100))
            j = q
        else: j += 1
    # sillaba -> tempo: interpolazione sui nuclei trovati (stesso numero di sillabe per secondo dentro ogni tratto)
    if len(nuclei) >= 2: tsyl = np.interp(np.linspace(0, len(nuclei) - 1, Ns), np.arange(len(nuclei)), nuclei)
    else: tsyl = np.linspace(s + 0.1, e - 0.1, Ns)
    # se ci sono pause, le parole con la punteggiatura prima della pausa vanno prima: si riallinea a tratti
    # v11: ogni pausa si abbina a un confine fra parole con la programmazione dinamica, nel «tempo parlato» (senza le pause):
    # il confine dopo la parola i cade a T·cum[i]/Ns secondi di parlato; la punteggiatura costa meno, una pausa può restare
    # senza abbinamento (respiro, esitazione). Prima si guardava solo la virgola più vicina e un conteggio sbagliato dei
    # nuclei spostava tutta la frase dopo la prima pausa.
    cum = np.cumsum(sy); anchors = []
    if pause:
        T = (e - s) - sum(p1 - p0 for p0, p1 in pause)
        sp = []; acc = 0.0; prev = s
        for p0, p1 in pause: acc += p0 - prev; sp.append(acc); prev = p1
        nb = len(words) - 1; INF = 1e9; SKIP = 0.45
        cost = lambda j, i: abs(sp[j] - T * cum[i] / Ns) + (0.0 if re.search(r'[,.:;?!]$', words[i]) else 0.35)
        D = np.full((len(pause) + 1, nb + 1), INF); D[0, :] = 0.0
        for j in range(1, len(pause) + 1):
            D[j, 0] = D[j - 1, 0] + SKIP
            for i in range(1, nb + 1):
                D[j, i] = min(D[j - 1, i] + SKIP, D[j, i - 1], D[j - 1, i - 1] + cost(j - 1, i - 1))
        j, i, m = len(pause), nb, []
        while j > 0:
            if i > 0 and abs(D[j, i] - (D[j - 1, i - 1] + cost(j - 1, i - 1))) < 1e-9: m.append((j - 1, i - 1)); j -= 1; i -= 1
            elif abs(D[j, i] - (D[j - 1, i] + SKIP)) < 1e-9: j -= 1
            else: i -= 1
        for jj, ii in m: anchors.append((cum[ii], pause[jj][0], pause[jj][1]))
    if anchors:
        anchors = sorted(set(anchors))
        if anchors:
            pts_s = [0] + [a[0] for a in anchors] + [Ns]; t0s = [s] + [a[2] for a in anchors]; t1s = [a[1] for a in anchors] + [e]
            tsyl = np.zeros(Ns)
            for (a, b), t0, t1 in zip(zip(pts_s, pts_s[1:]), t0s, t1s):
                inn = [x for x in nuclei if t0 - 0.02 <= x <= t1 + 0.02]
                if len(inn) >= 2: tsyl[a:b] = np.interp(np.linspace(0, len(inn) - 1, b - a), np.arange(len(inn)), inn)
                else: tsyl[a:b] = np.linspace(t0 + 0.08, t1 - 0.08, b - a)
    starts, ends, c = [], [], 0
    for ns in sy: starts.append(tsyl[c] - 0.09); ends.append(tsyl[c + ns - 1] + 0.12); c += ns
    starts[0] = s - 0.05; ends[-1] = e
    return words, starts, ends
def righe(words):   # righe di 22 caratteri al massimo: a capo sempre a fine frase e dopo le virgole; righe equilibrate
    pezzi, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        if re.search(r'[.:;!?,]$', w): pezzi.append(cur); cur = []
    if cur: pezzi.append(cur)
    # le virgole troppo vicine si uniscono al pezzo dopo («che, in caso di»)
    uniti = []
    for p in pezzi:
        if uniti and re.search(r',$', uniti[-1][-1]) and len(' '.join(uniti[-1] + p)) <= 22 and len(' '.join(uniti[-1])) < 9: uniti[-1] = uniti[-1] + p
        else: uniti.append(p)
    out = []
    for p in uniti:   # divisione equilibrata di ogni pezzo (programmazione dinamica: righe il più possibile uguali)
        n = len(p); L = lambda i, j: len(' '.join(p[i:j]))
        best = [0.0] + [1e18] * n; prev = [0] * (n + 1)
        for j in range(1, n + 1):
            for i in range(j):
                if L(i, j) <= 22 and best[i] + (22 - L(i, j)) ** 2 < best[j]: best[j] = best[i] + (22 - L(i, j)) ** 2; prev[j] = i
        cut = []; j = n
        while j > 0: cut.append((prev[j], j)); j = prev[j]
        out += [p[i:j] for i, j in reversed(cut)]
    return out
pulisci = lambda l: re.sub(r'[.,:;]+$', '', l.replace('«', '').replace('»', '')).strip()
cues = []
for k in range(len(PH)):
    words, st, en = tempi_parole(k); i = 0
    for r in righe(words):
        j = i + len(r); cues.append([round(st[i], 2), round(en[j - 1], 2), pulisci(' '.join(r)), k]); i = j
for _ in range(3):   # almeno 0,55 s per riga: si sposta il confine con la riga vicina della stessa frase
    for i in range(len(cues) - 1):
        a, b = cues[i], cues[i + 1]
        if a[3] == b[3] and b[0] - a[0] < 0.55 and b[1] - b[0] > 1.1: b[0] = round(a[0] + 0.55, 2)
        if a[3] == b[3] and b[1] - b[0] < 0.55 and b[0] - a[0] > 1.1: b[0] = round(b[1] - 0.55, 2)
for i in range(len(cues) - 1): cues[i][1] = max(cues[i][1], cues[i + 1][0]) if cues[i][3] == cues[i + 1][3] else cues[i][1]
for a, b in zip(cues, cues[1:]):
    a[1] = min(max(a[1], a[0] + 0.5), b[0]) if a[3] == b[3] else min(a[1] + 0.25, b[0])
cues[-1][1] += 0.3
cues[0][0] = 0.0
assert all(len(c[2]) <= 22 for c in cues), [c for c in cues if len(c[2]) > 22]
# v13: confini sicuri dalle pause messe a mano nella B9 (confini.json, da voice_ep13.py)
CONF = json.load(open('confini.json'))
for k, c in enumerate(cues):
    if c[2] in CONF and k > 0:
        c[0] = CONF[c[2]]; cues[k - 1][1] = c[0]   # la riga prima resta fino a qui
json.dump(cues, open('righe13.json', 'w'), ensure_ascii=False, indent=0)
for c in cues: print('%6.2f %6.2f  %s' % (c[0], c[1], c[2]))
