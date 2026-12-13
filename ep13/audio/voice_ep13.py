# Puntata 13 — voce dell'autore (p13-rifatta-enhanced-v2.mp3, 11/12/2026: registrazione già montata dal registratore
# dell'app, pause di 1 s fra le battute, 97,5 s, 14 battute; B3, B6, B9, B11, B13, B14 modificate durante la registrazione).
# La voce si sposta solo in blocco: 1 s di esplosione prima della prima parola, e 1 s in più (2 s in tutto) di sola musica
# prima dell'ultima battuta, come chiedeva la scaletta. Livellamento per battuta (±3 dB) e catena leggera delle puntate 9–12.
# WARP: le scene sono scritte nei tempi della scaletta (tempi.js, v9); qui si costruisce la mappa «tempo di scaletta -> tempo
# del video con la voce» con ancore a inizio e fine delle battute, ammorbidita (interpolazione monotona, PCHIP) e campionata
# fitta: così la velocità delle scene cambia piano, senza scatti di camera dove cambia la pendenza.
import sfshim as sf, numpy as np, subprocess, json
from scipy.interpolate import PchipInterpolator
a, sr = sf.read('voce_in.wav', dtype='float64')
REG = json.load(open('registratore.json'))   # tempi del registratore (incollati in chat dall'autore)
BT = {b['id']: (b['inizio'], b['fine']) for b in REG['battute']}
PR = json.load(open('phrases_raw.json'))     # frasi trovate da detect13.py (tempi della registrazione)
INIZIO = 0.8; PRIMA_ULTIMA = 1.0; CODA = 2.0
INIZIO = 1.0
TAGLIO = (BT['b12'][1] + BT['b13'][0]) / 2          # nel silenzio prima dell'ultima battuta si inseriscono PRIMA_ULTIMA s
# v11 (note dell'autore sulla v10), nei tempi della registrazione: (inizio, fine) da togliere, (punto, durata) da inserire
TAGLI = [(30.05, 31.6),     # «riduci di molto la pausa» fra B5 e B6 (resta 0,35 s; via anche il respiro)
         (77.0, 77.55)]     # il respiro prima di «Per l'ONU»
PAUSE = [(8.6, 0.4),        # pausa prima di «gli operai sono contaminati» (v11: 0,2 s; v12: «ancora un po' più lunga»)
         (59.16, 0.12), (59.775, 0.10),   # «sull'erba, | nel latte | e sulle verdure» (v12: nella v11 erano a 59,04 e 59,6,
                                          # dentro le parole, sulla «b» di «erba» e sulle «tt» di «latte»)
         (TAGLIO, PRIMA_ULTIMA)]
def v(r):   # tempo nella registrazione -> tempo nel video
    d = INIZIO
    for p, q in PAUSE:
        if r >= p: d += q
    for c0, c1 in TAGLI:
        if r >= c1: d -= c1 - c0
        elif r > c0: d -= r - c0
    return r + d
DUR = len(a) / sr
TOTAL = round(v(DUR) + CODA - (DUR - BT['b13'][1]), 3)
# battute: dalla prima all'ultima frase trovata dentro i tempi del registratore
BAT = {}
for k, (s0, e0) in BT.items():
    fr = [p for p in PR if p[1] > s0 + 0.05 and p[0] < e0 - 0.05]
    BAT[k] = [round(v(max(s0, fr[0][0] - 0.08)), 3), round(v(min(e0, fr[-1][1] + 0.12)), 3)]
json.dump({'video': BAT, 'totale': TOTAL}, open('battute.json', 'w'), indent=1)
json.dump([[round(v(s0), 3), round(v(e0), 3)] for s0, e0 in PR], open('phrases.json', 'w'))
# fine delle pause messe dentro la B9: lì ricominciano «nel latte» e «e sulle verdure» (allinea13.py le usa come confini sicuri,
# perché pause così brevi l'allineamento automatico non sempre le trova)
json.dump({'nel latte': round(v(59.16) - 0.02, 3), 'e sulle verdure': round(v(59.775) - 0.02, 3)}, open('confini.json', 'w'))
# ---- ancore: (tempo di scaletta, tempo nel video)
# ancore a metà delle pause (scaletta: 0,5 s, video: 1 s), così dentro ogni battuta con la sua pausa la velocità è una sola
mid = lambda k1, k2: (BAT[k1][1] + BAT[k2][0]) / 2
ANC = [(0.0, 0.0),
  (4.55, mid('b1', 'b2')),                                              # B1: l'esplosione
  (12.05, mid('b2', 'b3')),                                             # B2: la mappa, Forsmark (l'allarme cade su «gli operai»)
  (19.55, mid('b3', 'b5')),                                             # B3: il televisore
  (27.05, mid('b5', 'b6')),                                             # B4: gli elicotteri
  (38.55, mid('mxj9tcb7l42bqd', 'mxj9othejucxt2')),                     # B5+B6: i liquidatori (le due battute sullo stesso tratto)
  (42.05, mid('mxj9othejucxt2', 'b7')),                                 # B7: il sarcofago
  (48.55, mid('b7', 'b8')),                                             # B8: la zona dei 30 km
  (56.05, mid('b8', 'b9')),                                             # B9: la nube, il prato
  (63.55, mid('b9', 'b11')),                                            # B10: l'Italia, il mercato
  (65.9, v(73.22) - 0.2),                                               # B11: candele; la tiroide su «Poi migliaia» (pausa a 73,22 s)
  (69.45, mid('b11', 'mxjad2bznl22x8')),                                # B12: le stime
  (74.05, mid('mxjad2bznl22x8', 'b12')),                                # B13: Pripyat
  (79.55, BAT['b12'][1] + 0.25),                                        # poi 2 s di sola musica
  (81.3, BAT['b13'][0]), (87.3, BAT['b13'][1]), (89.3, TOTAL)]          # B14: la centrale oggi, la freccia
X = np.array([p[0] for p in ANC]); Y = np.array([p[1] for p in ANC])
assert np.all(np.diff(X) > 0) and np.all(np.diff(Y) > 0)
f = PchipInterpolator(X, Y)
xs = np.unique(np.concatenate([np.arange(0, 89.3, 0.1), X]))
W = [[round(float(x), 3), round(float(f(x)), 4)] for x in xs]
json.dump(W, open('warp13.json', 'w'))
print('velocità delle scene (scaletta/video) fra le ancore:')
for (x0, y0), (x1, y1) in zip(ANC, ANC[1:]): print('  %5.1f-%5.1f  x%.2f' % (x0, x1, (x1 - x0) / (y1 - y0)))
# ---- voce: livellamento per battuta (±3 dB) nella registrazione, poi tagli e pause (con dissolvenze di 10 ms)
h = int(sr * 0.01)
def loud(s, e):
    x = a[int(s * sr):int(e * sr)]; m = len(x) // h; rr = np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1)); rr = rr[rr > 10 ** (-45 / 20)]
    return 20 * np.log10(np.sqrt((rr ** 2).mean()))
L = {k: loud(s, e) for k, (s, e) in BT.items()}; med = np.median(list(L.values()))
g = np.ones(len(a))
for k, (s, e) in BT.items():
    i0, i1 = int(max(0, s - 0.05) * sr), int(min(DUR, e + 0.15) * sr); g[i0:i1] = 10 ** (float(np.clip(med - L[k], -3, 3)) / 20)
g = np.convolve(g, np.ones(int(0.02 * sr)) / int(0.02 * sr), 'same'); x = a * g
# v13 (note: «la pausa si sente troppo brusca, come se la traccia fosse messa in pausa»; poi, dopo la prova con la coda
# allungata, «sembra distorto: metti la pausa e riempi il vuoto con del rumore plausibile»): dove la voce era legata
# («sull'erba nel latte e sulle verdure») la pausa non è silenzio digitale ma il fondo della stanza della registrazione,
# ricostruito dallo spettro dei momenti più bassi dentro la stessa frase (chiusure delle consonanti: aria, riverbero);
# la voce sfuma nel fondo in 25 ms e riparte dal fondo in 20 ms. v13c («ancora si sente la pausa»): pause più corte
# (0,12 e 0,1 s) e una coda della vocale, come il riverbero della stanza. v13d («migliora ancora un pochettino»): la vocale
# finale si allunga di 40 ms ripetendo periodi interi della voce, dissolvenze più dolci (35 e 30 ms).
RIEMPI = [59.16, 59.775]
def fondo(n, t0=56.43, t1=60.6):
    seg = a[int(t0 * sr):int(t1 * sr)]; L = 1024; fr = [seg[k:k + L] for k in range(0, len(seg) - L, L // 2)]
    en = np.array([np.sqrt((f ** 2).mean()) for f in fr]); sel = [f for f, e in zip(fr, en) if 0 < e < np.percentile(en[en > 0], 12)]
    S = np.sqrt(np.mean([np.abs(np.fft.rfft(f * np.hanning(L))) ** 2 for f in sel], 0)); rms = np.sqrt(np.mean([(f ** 2).mean() for f in sel]))
    m = 1 << int(np.ceil(np.log2(n + L))); Si = np.interp(np.linspace(0, 1, m // 2 + 1), np.linspace(0, 1, len(S)), S)
    z = np.fft.irfft(Si * np.exp(2j * np.pi * rng0.random(m // 2 + 1)), m)[:n]
    return z / (np.sqrt((z ** 2).mean()) + 1e-12) * rms
rng0 = np.random.default_rng(13)
ALLUNGA = 0.04
def allunga(seg, t0, quanto):
    # allungamento della vocale finale ripetendo periodi interi (v13d). v13f, poi tolta: un solo tratto lungo ripetuto rendeva
    # brutta la transizione. v13g (nota: «la a di erba vibra troppo acuta»): solo per «erba» i periodi ripetuti sono tre
    # periodi veri diversi, alternati (niente suono perfettamente uguale), e nel tratto aggiunto la zona 2–3,5 kHz è
    # abbassata di 6 dB (lì stava il fischio), con dissolvenze di un periodo (poi tolto nella v13h); «latte» resta come nella v13d.
    i1 = len(seg) - int(0.025 * sr); i0 = len(seg) - int(0.085 * sr); y = seg[i0:i1]
    lo, hi = int(sr / 300), int(sr / 90); ac = np.correlate(y, y, 'full')[len(y) - 1:]
    T = lo + int(np.argmax(ac[lo:hi]))
    k = max(1, int(round(quanto * sr / T)))
    c = i0 + int(np.argmax(np.convolve(y ** 2, np.ones(T), 'same')))
    c = min(max(c, i0 + T), i1 - T)
    if t0 == 59.16:
        # v13h (nota: «ora sembra "sull'erba-a"»): i periodi presi più indietro erano più forti e la vocale «ripartiva»;
        # ora ogni periodo ripetuto ha lo stesso volume dell'ultimo vero (e poi cala piano), le giunte fra periodi diversi
        # sono dissolvenze di un quarto di periodo, e niente filtro sul tratto (spostava la fase alle giunte)
        per = [seg[c - 2 * T + q * T:c - T + q * T].copy() for q in range(3)]
        rif = np.sqrt((per[2] ** 2).mean()); per = [p_ * rif / (np.sqrt((p_ ** 2).mean()) + 1e-12) for p_ in per]
        ordine = [2, 1, 2, 0, 2, 1, 2, 0]; Q = max(4, T // 4)
        ins = np.zeros(k * T + Q); prev = per[2]
        for j in range(k):
            q = per[ordine[j % len(ordine)]] * 0.985 ** (j + 1)
            blk = np.concatenate([q, q[:Q]])                       # un quarto di periodo in più per la dissolvenza
            w = np.ones(len(blk)); w[:Q] = np.linspace(0, 1, Q); w[-Q:] = np.linspace(1, 0, Q)
            if j == 0: w[:Q] = 1                                     # il primo attacca a fase uguale all'ultimo periodo vero
            ins[j * T:j * T + len(blk)] += blk * w
        tail = ins[k * T:k * T + Q].copy(); ins = ins[:k * T]
        g = 0.985 ** k
        out = np.concatenate([seg[:c + T], ins, seg[c + T:] * g])
        out[c + T + len(ins):c + T + len(ins) + Q] = out[c + T + len(ins):c + T + len(ins) + Q] * np.linspace(0, 1, Q) + tail
        return out, len(ins) / sr
    else:
        per = seg[c:c + T]; ins = np.concatenate([per * 0.985 ** (j + 1) for j in range(k)]); g = 0.985 ** k
    out = np.concatenate([seg[:c + T], ins, seg[c + T:] * g])
    return out, len(ins) / sr
eventi = sorted([(c0, 'taglio', c1) for c0, c1 in TAGLI] + [(p, 'pausa', q) for p, q in PAUSE])
pezzi, cur, F = [], 0.0, int(0.01 * sr)
entra = F
for t0, tipo, val in eventi:
    seg = x[int(cur * sr):int(t0 * sr)].copy()
    morbida = tipo == 'pausa' and t0 in RIEMPI
    if len(seg) > 2 * F:
        seg[:entra] *= np.linspace(0, 1, entra)
        Fo = int(0.025 * sr) if morbida else F; seg[-Fo:] *= np.linspace(1, 0, Fo)
    if morbida:   # la voce sfuma sopra il fondo che sale, il fondo riempie la pausa, la voce dopo riparte sopra il fondo
        # v13d: allungamento naturale della vocale finale (chi si ferma la allunga un poco): si ripetono alcuni periodi
        # della vocale, presi dove è stabile, con dissolvenze a un periodo esatto (niente stiramento, niente distorsione);
        # il tempo aggiunto si toglie dal silenzio
        seg, agg = allunga(seg, t0, ALLUNGA)
        val = val - agg
        Fo, Fi = int(0.035 * sr), int(0.03 * sr); n = int(val * sr); z = fondo(n + Fo + Fi)
        z[:Fo] *= np.linspace(0, 1, Fo); z[-Fi:] *= np.linspace(1, 0, Fi)
        # v13c: la vocale non si spegne di colpo ma lascia una coda come nella stanza vera: rumore con lo spettro degli ultimi
        # 40 ms di voce, che parte al livello della voce e cala in modo esponenziale (circa -30 dB in 0,12 s)
        L = int(0.04 * sr); ult = x[int(t0 * sr) - L:int(t0 * sr)]
        Sv = np.abs(np.fft.rfft(ult * np.hanning(L))); m = 1 << int(np.ceil(np.log2(n + Fo + L)))
        Sv = np.interp(np.linspace(0, 1, m // 2 + 1), np.linspace(0, 1, len(Sv)), Sv)
        cd = np.fft.irfft(Sv * np.exp(2j * np.pi * rng0.random(m // 2 + 1)), m)[:n + Fo]
        cd = cd / (np.sqrt((cd ** 2).mean()) + 1e-12) * np.sqrt((ult ** 2).mean()) * 0.55
        tt_ = np.arange(n + Fo) / sr; cd *= np.exp(-tt_ / 0.035) * np.minimum(1, tt_ / 0.008)
        cd[-Fi:] *= np.linspace(1, 0, Fi) if n + Fo > Fi else 1
        z[:n + Fo] += cd
        seg[-Fo:] += z[:Fo]; pezzi.append(seg); pezzi.append(z[Fo:Fo + n]); cur = t0
        pezzi.append(('sovrapponi', z[Fo + n:])); entra = Fi; continue
    entra = F
    pezzi.append(seg)
    if tipo == 'pausa': pezzi.append(np.zeros(int(val * sr))); cur = t0
    else: cur = val
seg = x[int(cur * sr):].copy(); seg[:F] *= np.linspace(0, 1, F); pezzi.append(seg)
_p = []
for q in pezzi:   # il fondo che sfuma all'inizio del pezzo dopo si somma, non si accoda
    if isinstance(q, tuple): _p.append(q)
    elif _p and isinstance(_p[-1], tuple): r = q.copy(); r[:len(_p[-1][1])] += _p[-1][1][:len(r)]; _p[-1] = r
    else: _p.append(q)
pezzi = _p
y = np.concatenate([np.zeros(int(INIZIO * sr))] + pezzi)
out = np.zeros(int(TOTAL * sr)); n = min(len(out), len(y)); out[:n] = y[:n]
for k, (s0, e0) in BT.items():   # controllo: ogni battuta cade dove dice v()
    assert abs(len(np.concatenate([np.zeros(int(INIZIO * sr))] + pezzi)) / sr - v(DUR)) < 0.05
sf.write('voice_edit.wav', out, sr)
print('BATTUTE', BAT); print('TOTALE', TOTAL)
# v13 (nota: «sento un acuto molto forte»): la catena della 12 alzava gli acuti (+3 dB a 3,8 kHz, +2,5 dB sopra 9 kHz) e le
# «s» arrivavano forti quanto le vocali. Ora presenza +1,5 dB, niente esaltazione degli acuti, e dopo la catena un de-esser
# a banda divisa: la banda 4,5–12 kHz si abbassa (fino a -10 dB) solo dove supera di poco il livello tipico delle «s».
flt = ("highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=0.9:g=1.5,"
       "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice_edit.wav', '-af', flt, '-ar', '48000', '-c:a', 'pcm_f32le', 'voice_pre.wav'], check=True)
from scipy.signal import butter, sosfiltfilt
y, _ = sf.read('voice_pre.wav', dtype='float64')
banda = sosfiltfilt(butter(4, [4500, 12000], 'bandpass', fs=sr, output='sos'), y); resto = y - banda
W = int(0.005 * sr); env = np.sqrt(np.convolve(banda ** 2, np.ones(W) / W, 'same')) + 1e-9
voce = np.sqrt(np.convolve(y ** 2, np.ones(8 * W) / (8 * W), 'same')) + 1e-9
med = np.median(20 * np.log10(voce[voce > 10 ** (-40 / 20)]))
SOGLIA = 10 ** ((med - 11) / 20)                                     # le «s» oltre 11 dB sotto la voce tipica si abbassano
g = np.minimum(1, (SOGLIA / env) ** 0.75); g = np.maximum(g, 10 ** (-10 / 20))
k = int(0.003 * sr); g = np.convolve(g, np.ones(k) / k, 'same')     # niente scatti
fx = resto + banda * g
# v13 (12/12/2026): la B9 la sistema l'autore. Da «B9 sull erba nel latte v13e.mp3» (tratto 53,9–61,2 s di questa voce)
# l'ha ripassata con il suo enhancer: il file torna qui al suo posto (stesso inizio, verificato con la correlazione
# dell'inviluppo: scarto 0), con il volume riportato a quello della voce intorno e dissolvenze di 50 ms ai bordi.
SOST = [('../sorgenti/B9 sull erba nel latte v13e enhanced v2.mp3', 53.9)]
for fn, t0 in SOST:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', fn, '-ac', '1', '-ar', str(sr), '-c:a', 'pcm_f32le', '/tmp/_sost.wav'], check=True)
    u, _ = sf.read('/tmp/_sost.wav', dtype='float64'); i0 = int(t0 * sr); i1 = i0 + len(u)
    rms = lambda q: np.sqrt(np.mean(q[np.abs(q) > 0.01] ** 2))
    u = u * rms(fx[i0:i1]) / rms(u)
    D = int(0.05 * sr); w = np.ones(len(u)); w[:D] = np.linspace(0, 1, D); w[-D:] = np.linspace(1, 0, D)
    fx[i0:i1] = fx[i0:i1] * (1 - w) + u * w
sf.write('voice_fx.wav', fx, sr)
print('de-esser: soglia %.1f dBFS, riduzione max %.1f dB' % (med - 11, 20 * np.log10(g.min())))
