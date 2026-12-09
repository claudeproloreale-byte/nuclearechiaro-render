# Puntata 12 — sottotitoli a tempo con la voce (v13, nota dell'autore: «in alcuni casi i sottotitoli non sono a tempo»).
# Il riconoscimento vocale (sherpa-onnx / Whisper, usato nelle puntate 5–8) qui non si può installare: si allinea il testo noto
# alla voce montata con l'acustica. In ogni frase si trovano i nuclei delle sillabe (picchi dell'energia fra 250 e 3500 Hz) e le
# pause brevi; le sillabe del testo si distribuiscono sui nuclei trovati, e le pause si agganciano alla punteggiatura.
# Uscita: righe di 22 caratteri al massimo con inizio e fine (righe12.json), per la versione nell'app e per il finale.
import sfshim as sf, numpy as np, json, re
from scipy.signal import butter, sosfiltfilt, find_peaks
from scipy.ndimage import uniform_filter1d

v, sr = sf.read('voice_edit.wav'); PH = json.load(open('phrases.json'))
# testo scritto (cifre) frase per frase, come nella scaletta; SIL: sillabe delle parole scritte in cifre o sigle
FR = [
  "È la notte del 26 aprile 1986.", "Nella centrale di Chernobyl devono effettuare un test.",
  "Vogliono verificare che, in caso di blackout, la turbina riesca ad alimentare le pompe abbastanza a lungo, prima che i generatori di emergenza entrino in funzione.",
  "Il reattore è un modello sovietico chiamato RBMK, e ha un difetto:", "a bassa potenza, se l'acqua bolle, la reazione accelera invece di rallentare.",
  "Il test era già stato rimandato:", "per 10 ore il reattore era rimasto a metà potenza, e intanto si era accumulato lo xeno, un frammento della fissione che si mangia i neutroni.",
  "A mezzanotte e mezza la potenza crolla quasi a zero,", "e con lo xeno non riesce più a risalire.", "Per rialzarla tolgono quasi tutte le barre di controllo: ne restano meno di 10.", "Il minimo consentito era 15.",
  "È l'1:23: il test parte.", "Le pompe rallentano.", "Ora l'acqua passa più tempo a contatto con le barre di uranio, e bolle troppo velocemente.",
  "Si innesca un effetto domino inarrestabile:", "più vapore fa salire la potenza, che genera più calore,", "che a sua volta produce ancora più vapore.",
  "Premono il pulsante di emergenza.", "Le barre scendono tutte insieme, ma hanno un difetto che non era stato considerato:",
  "la punta è fatta di grafite, è un moderatore neutronico, che quindi fa accelerare esponenzialmente la reazione.",
  "In un istante la potenza sale di 100 volte. L'acqua diventa vapore di colpo e si espande in modo così violento da sollevare il coperchio da 1000 tonnellate.",
  "Pochi secondi dopo, una seconda esplosione.", "Questa volta la causa è l'idrogeno, nato dal vapore sul metallo rovente.",
  "Nessuna delle due esplosioni è atomica. Ma ora il reattore è aperto e la grafite brucia ininterrottamente per 10 giorni.",
  "Muoiono 30 operai.", "Pripyat, 49.000 abitanti, viene evacuata.", "Ad oggi è anche disabitata.",
  "Nel prossimo video parliamo delle conseguenze globali di questo incidente.", "Seguimi per scoprirle!",
]
assert len(FR) == len(PH)
SIL = {'26': 3, '1986': 10, 'rbmk': 7, '10': 2, '15': 3, "l'1:23": 6, '100': 2, '1000': 2, '30': 2, '49.000': 7, 'blackout': 2, 'chernobyl': 3, 'pripyat': 3, 'test': 1}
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
    cut_w = [i for i, w in enumerate(words[:-1]) if re.search(r'[,.:;]$', w)]
    if pause and cut_w:
        # per ogni pausa, la virgola più vicina in proporzione alle sillabe
        cum = np.cumsum(sy); anchors = []; usate = set()
        for i in cut_w:   # ogni segno di punteggiatura prende la pausa più vicina al punto atteso, se abbastanza vicina
            atteso = s + (e - s) * cum[i] / Ns
            cand = [(abs(p0 - atteso), p0, p1) for (p0, p1) in pause if (p0, p1) not in usate]
            if cand:
                d, p0, p1 = min(cand)
                if d < 0.15 * (e - s) and (not anchors or p0 > anchors[-1][2]) and (not anchors or cum[i] > anchors[-1][0]):
                    anchors.append((cum[i], p0, p1)); usate.add((p0, p1))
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
json.dump(cues, open('righe12.json', 'w'), ensure_ascii=False, indent=0)
for c in cues: print('%6.2f %6.2f  %s' % (c[0], c[1], c[2]))
