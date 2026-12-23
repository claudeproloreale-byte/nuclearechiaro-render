# Puntata 14 — MUSICA NUOVA (richiesta dell'autore nella revisione della v3: «non la solita, scegline una nuova»).
# Non più la kalimba a 100 bpm in do: qui pizzicati d'archi, celesta, glockenspiel, contrabbasso pizzicato, un velo di archi
# tenuti e una spazzola leggera, 126 bpm in fa maggiore. Il tempo è agganciato al TUN-TUN della macchina (4,2 colpi al
# secondo = ottavi a 126 bpm, primo colpo a 0,6 s), così la musica e la macchina vanno insieme.
# Sezioni (seguono le scene, tempi da battute.json e parole.json):
#   stanza 1 (0–17 s)        curiosa e giocosa: pizzicati sui controtempi, basso sui tempi forti, piccolo tema al glockenspiel;
#                            su «faceva paura» si fa minore e si svuota
#   dentro il corpo (17–34)  meraviglia: archi tenuti, arpeggi di celesta, basso lungo
#   campo di protoni (34–47) pulsa: ostinato di pizzicati in ottavi, spazzola; su «bastano» si apre (solo archi e celesta),
#                            poi una salita sull'onda radio
#   ritorno (47–55)          celesta e pizzicati; sotto la melodia della radiolina c'è un accordo di do (dominante)
#   stanza 2 (55–76)         di nuovo giocosa; dentro il tubo (B11) solo basso e spazzola, lascia spazio al TUN-TUN
#   finale (76–90)           caldo: archi, tema al glockenspiel, chiude sull'accordo di fa con una campana all'uscita
import numpy as np, soundfile as sf, json
from scipy.signal import butter, sosfilt

SR = 48000
BAT = json.load(open('battute.json')); B = BAT['battute']; END = BAT['END']; EXIT = BAT['EXIT']
PAR = json.load(open('parole.json'))
def P(id_, w, n=0, fine=False):
    l = [p for p in PAR if p[0] == id_ and p[1].lower() == w.lower()]; return l[n][3 if fine else 2]
N = int(SR * (max(END, json.load(open('battute_video.json'))['END']) + 0.5))   # v7: il video può durare più del tempo di scena
mus = np.zeros((N, 2)); rng = np.random.default_rng(1414)
BPM = 126; BEAT = 60 / BPM; BAR = 4 * BEAT; T0 = 0.6
def tt(d): return np.arange(int(d * SR)) / SR
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f): return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x)
def put(t0, x, amp=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mus[i:i + len(x), 0] += x * amp * l * 1.414; mus[i:i + len(x), 1] += x * amp * r * 1.414
# v5: i tempi qui sotto sono nel tempo di scena (voce vecchia); warp14 li porta nel tempo del video nuovo (B1 e B2 rifatte)
import warp14
_put_scena = put
def put(t0, x, amp=1.0, pan=0.0): return _put_scena(warp14.video_liscio(t0), x, amp, pan)
def env(n, a, r):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
# ---- strumenti
def pizz(f, d=0.45):     # archi pizzicati: parziali che si spengono in fretta, «tic» d'attacco
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (7 + 5 * k)) / k ** 1.2 for k in range(1, 7))
    x += hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 300) * 0.15
    return x * env(len(t), 0.002, 0.05)
def basso(f, d=0.7):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)
    return x * np.exp(-t * 3.2) * env(len(t), 0.004, 0.08)
def celesta(f, d=1.4):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 4) + 0.12 * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t * 7)
    return x * np.exp(-t * 2.6) * env(len(t), 0.003, 0.1)
def glock(f, d=1.2):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 5) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 9)
    return x * np.exp(-t * 3.0) * env(len(t), 0.001, 0.1)
def archi(ms, d, a=0.5, r=0.8):    # archi tenuti: dente di sega morbido, due voci un po' stonate fra loro, filtro
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-0.12, 0.12):
            f = mtof(m + det); x += sum(np.sin(2 * np.pi * f * k * t + k * 1.3) / k for k in range(1, 9))
    x = lp(x, 1400) * (1 + 0.06 * np.sin(2 * np.pi * 5.2 * t))
    return x / (2 * len(ms)) * env(len(t), a, r)
def spazzola():
    d = 0.12; t = tt(d); return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 45)
def salita(d):
    t = tt(d); x = hp(rng.standard_normal(len(t)), 3000); return lp(x, 9000) * (t / d) ** 2 * env(len(t), 0.05, 0.05)

# ---- accordi (note MIDI) e griglia delle battute musicali
C = {'F': [53, 57, 60], 'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'C': [48, 52, 55], 'Am': [45, 48, 52], 'Gm': [43, 46, 50]}
def battute(t0, t1):
    k0 = int(np.ceil((t0 - T0) / BAR - 1e-6)); k1 = int(np.floor((t1 - T0) / BAR + 1e-6))
    return [T0 + k * BAR for k in range(k0, k1)]
def sezione_gioco(t0, t1, prog, melodia=True, piena=True, amp=1.0):
    for i, tb in enumerate(battute(t0, t1)):
        ch = C[prog[i % len(prog)]]
        put(tb, basso(mtof(ch[0] - 12)), 0.5 * amp); put(tb + 2 * BEAT, basso(mtof(ch[0] - 5)), 0.38 * amp)
        if piena:
            for b in (1.5, 3.5): [put(tb + b * BEAT, pizz(mtof(m + 12)), 0.12 * amp, -0.3 + 0.3 * j) for j, m in enumerate(ch)]
            for b in range(8): put(tb + b * BEAT / 2, spazzola(), (0.05 if b % 2 else 0.03) * amp, 0.4)
        if melodia:   # piccolo tema al glockenspiel: terza, quinta, ottava, quinta (sulle note dell'accordo)
            for b, m in zip((0, 1, 1.5, 2.5), (ch[1] + 24, ch[2] + 24, ch[0] + 36, ch[2] + 24)):
                if i % 2 == 1 and b == 2.5: continue
                put(tb + b * BEAT, glock(mtof(m)), 0.06 * amp, 0.25)
def sezione_meraviglia(t0, t1, prog, amp=1.0):
    bs = battute(t0, t1)
    for i, tb in enumerate(bs):
        ch = C[prog[i % len(prog)]]
        put(tb, archi([m + 12 for m in ch], BAR + 0.6), 0.22 * amp)
        put(tb, basso(mtof(ch[0] - 12), BAR), 0.35 * amp)
        arp = [ch[0] + 24, ch[1] + 24, ch[2] + 24, ch[0] + 36, ch[2] + 24, ch[1] + 24, ch[0] + 24, ch[1] + 24]
        for b, m in enumerate(arp): put(tb + b * BEAT / 2, celesta(mtof(m)), 0.07 * amp, -0.5 + 0.14 * b)
def sezione_pulsa(t0, t1, prog, amp=1.0):
    for i, tb in enumerate(battute(t0, t1)):
        ch = C[prog[i % len(prog)]]
        for b in range(4): put(tb + b * BEAT, basso(mtof(ch[0] - 12), 0.45), 0.42 * amp)
        for b in range(8): put(tb + b * BEAT / 2, pizz(mtof(ch[b % 3] + 12 + (12 if b in (3, 7) else 0)), 0.3), 0.11 * amp, -0.4 + 0.1 * b)
        for b in range(8): put(tb + b * BEAT / 2, spazzola(), (0.06 if b % 2 else 0.035) * amp, 0.4)
        put(tb, archi([m + 12 for m in ch], BAR + 0.3, 0.3, 0.5), 0.1 * amp)

# ---- forma
T_DENTRO, T_FUORI = 17.05, 55.05
TRISTE = P('b2', 'faceva') - 0.3
sezione_gioco(0, TRISTE, ['F', 'Dm', 'Bb', 'C'])
sezione_gioco(TRISTE, B['b2'][1] + 0.9, ['Dm', 'Bb'], melodia=False, piena=False, amp=0.8)
sezione_gioco(B['b2'][1] + 0.9, T_DENTRO, ['F', 'C'], melodia=False)
put(T_DENTRO - 0.9, salita(0.9), 0.06)
sezione_meraviglia(T_DENTRO, B['b6'][0], ['F', 'Am', 'Bb', 'C'])
BAST = P('b6', 'bastano')
sezione_pulsa(B['b6'][0], BAST, ['Dm', 'Bb', 'F', 'C'])
sezione_meraviglia(BAST, B['b7'][0] + 1.0, ['Bb', 'C'], amp=0.9)
put(P('b7', 'onda') - 1.0, salita(1.2), 0.07)
sezione_pulsa(B['b7'][0] + 1.0, P('mxnpugll7c6os4', 'tornano'), ['Dm', 'C'], amp=0.85)
sezione_meraviglia(P('mxnpugll7c6os4', 'tornano'), P('mxnpugll7c6os4', 'Il') - 0.1, ['F', 'Bb'])
sezione_meraviglia(P('mxnpugll7c6os4', 'Il') - 0.1, T_FUORI, ['C'], amp=0.7)   # sotto la melodia della radiolina (do-mi-sol)
put(T_FUORI - 0.8, salita(0.8), 0.05)
TUBO0, TUBO1 = B['b9'][0] - 0.6, B['b9'][1] + 0.6
sezione_gioco(T_FUORI, TUBO0, ['F', 'Dm', 'Bb', 'C'])
sezione_gioco(TUBO0, TUBO1, ['F', 'C'], melodia=False, piena=False, amp=0.9)
for tb in battute(TUBO0, TUBO1):
    for b in range(8): put(tb + b * BEAT / 2, spazzola(), 0.05, 0.4)
sezione_gioco(TUBO1, B['b11'][0], ['Bb', 'C', 'F', 'Dm'])
FINE0 = B['b11'][0]
sezione_meraviglia(FINE0, P('b11', 'A') - 0.1, ['F', 'Bb'], amp=0.8)
sezione_gioco(P('b11', 'A') - 0.1, EXIT - 0.3, ['Bb', 'C', 'F', 'F'], amp=0.9)
for t_, a in ((0, 1),):
    put(EXIT - 0.3, archi([65, 69, 72, 77], END - EXIT + 1.0, 0.2, 1.2), 0.3)
    put(EXIT - 0.3, basso(mtof(41), 1.8), 0.5); [put(EXIT - 0.3 + 0.05 * k, glock(mtof(m), 1.6), 0.07) for k, m in enumerate((77, 81, 84, 89))]
mus *= np.clip((warp14.VN['END'] + 0.05 - np.arange(N) / SR) / 0.4, 0, 1)[:, None]   # sfuma alla fine
mus /= np.abs(mus).max() + 1e-9; mus *= 0.7
sf.write('musica14.wav', mus, SR, subtype='PCM_24')
print('musica14.wav', round(len(mus) / SR, 2), 's')
