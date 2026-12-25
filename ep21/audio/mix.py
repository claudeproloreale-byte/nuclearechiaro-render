# Musica, effetti (agganciati alle parole) e mix a −14 LUFS, come la puntata 16 pubblicata (voce +2 dB; musica ed effetti restano come prima). Lo chiama crea.py.
# Scrive mix_<ep>.wav e, in ../suoni/, musica.wav, effetti.wav e musica_ed_effetti.wav: stessi livelli e tempi del mix, pronti per un programma di montaggio.
# Senza voce_<ep>.wav fa un mix di sola musica ed effetti, già ai livelli giusti per aggiungere la voce.
import sys, json, re, subprocess, os, numpy as np, soundfile as sf
from scipy.signal import fftconvolve
from strumenti import carica
db = lambda x: 10 ** (x / 20)
def fai(ep):
    J = json.load(open(f'tempi_{ep}.json', encoding='utf-8')); B, W, EXIT, END = J['B'], J['P'], J['EXIT'], J['END']; pul = lambda s: re.sub(r'[.,:;!?]', '', s).lower()
    def P(b, w, n=0): return [p for p in W if p[0] == b and pul(p[1]) == pul(w)][n][2]
    fra = lambda a, b: (B[a][1] + B[b][0]) / 2
    s = carica(END); put, sfx, mus, N, SR = s.put, s.sfx, s.mus, s.N, s.SR
    # ---------------- musica: battute da 2,4 s
    acc = ['C', 'G', 'Am', 'F']; tipo = ['still', 'calm', 'still', 'still', 'calm', 'still', 'calm', 'calm', 'still', 'rise', 'calm', 'groove']   # umore della musica, uno per battuta: still, calm, rise, groove
    ids = list(B)
    TF = EXIT + 0.1; k = 0
    while (k + 1) * s.BAR <= TF:
        t = k * s.BAR; i = max([j for j, b in enumerate(ids) if B[b][0] <= t + 1.0] or [0]); c = acc[k % 4]
        {'still': lambda: s.still(t, c, 0.2), 'calm': lambda: s.calm(t, c, 0.28), 'rise': lambda: s.rise(t, c, 0.28), 'groove': lambda: s.groove(t, c, mel=k % 2 == 1, drums=0.5)}[tipo[i]](); k += 1
    put(mus, k * s.BAR, s.pad([60, 64, 67], max(0.1, TF - k * s.BAR), 0.1, 0.4), 0.17); put(mus, TF, s.pad([48, 55, 60, 64, 67, 72], 0.5, 0.02, 1.2), 0.36)
    for i, m in enumerate([60, 64, 67, 72, 76, 79, 84]): put(mus, TF + i * 0.035, s.kal(m, 1.3, 1.2), 0.28, pan=-0.5 + i * 0.16)
    # ---------------- effetti
    pop = lambda t, a=0.12, p=0.0: put(sfx, t, s.pop(420, 1050), a, pan=p)
    camp = lambda t, m=84, a=0.04, p=0.0: put(sfx, t, s.chime(s.midi(m), 1.1), a, pan=p)
    vento = lambda t, d, a=0.05, f0=500, f1=1500, sh='hill': put(sfx, t, s.whoosh(d, f0, f1, shape=sh), a)
    def cambio(t): vento(t - 0.2, 0.4, 0.045, 600, 2600, 'rise'); camp(t, 91, 0.03)
    def letto(t0, t1, f, a): d = t1 - t0; x = s.tt(d); put(sfx, t0, s.lp(s.noise(d), f) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6), a)
    def bolle(t0, t1, n, a=0.035):
        for i in range(n): put(sfx, t0 + (t1 - t0) * (i + s.rng.uniform(0, .8)) / n, s.pop(300 + 40 * (i % 7), 700 + 70 * (i % 5), 0.07), a, pan=float(s.rng.uniform(-.5, .5)))
    put(sfx, 0.1, s.pop(320, 950), 0.16, pan=0.6)
    if ep == 'voyager2':   # versione lunga: gli stacchi sono quelli di tempi() in reale/voyager2.js
        tonfo = lambda t, a=1.0: put(sfx, t, s.lp(s.noise(1.3), 110) * np.exp(-s.tt(1.3) * 3.5), a); dis, gir, fot, sol, pel, pil, fru, st, dsc, fin = fra('b2', 'b3'), fra('b3', 'b4'), P('b4', 'fotografato') - 0.1, fra('b4', 'b5'), fra('b5', 'b6'), fra('b6', 'b7'), fra('b7', 'b8'), fra('b8', 'b9'), P('b11', 'con') - 0.1, fra('b11', 'b12')
        for t in [dis, gir, sol, pel, pil, fru, st, dsc, fin]: vento(t - 0.3, 0.6, 0.05, 300, 1500)
        letto(0.0, fru, 130, 0.09); letto(st, END, 130, 0.09); camp(P('b1', 'nucleare'), 76, 0.045); camp(P('b2', 'Voyager') - 0.1, 84, 0.045); camp(P('b3', 'giorno') - 0.1, 79, 0.04)
        g0, g1 = P('b3', 'messaggio') - 0.1, B['b3'][1] - 0.15
        for i in range(24): put(sfx, g0 + (g1 - g0) * i / 24, s.snap(), 0.022)
        s.sweep(g0, g1 - g0, 500, 760, 0.007); camp(g1, 84, 0.05); camp(g1 + 0.1, 91, 0.04); put(sfx, fot, s.snap(), 0.16); put(sfx, fot + 0.07, s.snap(), 0.10); camp(P('b4', 'Terra') - 0.1, 91, 0.045); camp(P('b4', 'puntino'), 96, 0.03)
        vento(P('b5', 'bordo') - 0.4, 1.3, 0.05); tonfo(P('b5', 'plutonio') - 0.1, 0.4); s.boom(P('b6', 'decade') - 0.1, 0.5); put(sfx, pel, s.hp(s.noise(pil - pel), 2600) * 0.6, 0.010)
        for i in range(16): put(sfx, P('b6', 'decade') + i * (pil - P('b6', 'decade') - 0.2) / 16, s.snap(), 0.020, pan=float(s.rng.uniform(-.5, .5)))
        s.sweep(P('b7', 'caldo') - 0.1, 1.0, 200, 320, 0.02); put(sfx, P('b7', 'fuori'), s.hp(s.noise(1.6), 3500) * np.sin(np.pi * s.tt(1.6) / 1.6) ** 2, 0.03); el = P('b7', 'elettricità') - 0.1; s.sweep(el - 0.6, 0.9, 110, 440, 0.03); camp(el, 88, 0.05); camp(el + 0.1, 95, 0.03); s.sweep(el, fru - el, 110, 110, 0.008)
        og = P('b8', 'Oggi') - 0.05; letto(fru, og + 0.5, 900, 0.045); letto(og + 0.2, st, 420, 0.035); s.sweep(fru, og - fru, 118, 124, 0.022); s.sweep(og, 0.9, 122, 62, 0.022); s.sweep(og + 0.9, st - og - 0.9, 62, 60, 0.018); camp(P('b8', '470') - 0.1, 79, 0.04)
        camp(P('b9', '88') - 0.05, 79, 0.04); sp = P('b9', 'spegne'); D = B['b9'][1] - sp + 0.05
        for i in range(4): put(sfx, sp + D * (i + 0.6) / 4.4, s.pop(900 - 110 * i, 260, 0.18), 0.12, pan=0.3 - 0.1 * i)
        for i in range(2): camp(P('b10', 'due') + i * 0.15, 84 + 4 * i, 0.04)
        for i in range(6): camp(P('b10', 'tornata') - 0.2 + i * 0.16, [91, 96, 91, 98, 96, 103][i], 0.022, -0.3 + 0.12 * i)
        for i in range(2): put(sfx, P('b11', 'smetterà') + 0.1 + i * 0.35, s.pop(520 - 120 * i, 200, 0.2), 0.10)
        for i, m in enumerate([72, 76, 79, 84, 88]): camp(P('b11', 'disco') + i * 0.08, m, 0.04, -0.3 + 0.15 * i)
        for i in range(4): camp(P('b11', '55') + i * 0.16, [84, 88, 91, 96][i], 0.025, -0.3 + 0.2 * i)
    put(sfx, P(ids[-1], 'Scrivimelo'), s.pop(700, 1400, 0.08), 0.09, pan=0.6); put(sfx, EXIT + 0.05, s.pop(950, 320, 0.16), 0.15, pan=0.6)
    ir = s.rng.standard_normal((int(1.1 * SR), 2)) * np.exp(-s.tt(1.1) * 5.5)[:, None]; ir = s.hp(ir.T, 300).T; ir /= np.sqrt((ir ** 2).sum(0)); verb = lambda x, w: x + w * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
    endf = np.clip((END - np.arange(N) / SR) / 0.5, 0, 1)[:, None]; m, e = verb(mus, 0.22) * endf, verb(sfx, 0.18) * endf
    # ---------------- mix: come Post 9/audio/mix9.py (musica 16 dB sotto i livelli base, voce davanti)
    cv = os.path.exists(f'voce_{ep}.wav')
    if cv: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voce_{ep}.wav', '-af', 'volume=9.5dB,alimiter=limit=0.7:level=false:attack=3:release=50', f'l_{ep}.wav'], check=True); v, _ = sf.read(f'l_{ep}.wav'); os.remove(f'l_{ep}.wav')
    else: v = np.zeros(N)
    v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
    h = SR // 100; n = N // h; v = v * db(2); r = np.sqrt((v[:n * h].reshape(n, h) ** 2).mean(1)); act = (r > db(-36)).astype(float) if cv else np.array([float(any(a <= (i + .5) * .01 <= b for a, b in B.values())) for i in range(n)]); env = np.zeros(n); q = 0
    for i in range(n): q += (act[i] - q) * (0.25 if act[i] > q else 0.035); env[i] = q
    t = np.arange(N) / SR; env = np.interp(t, (np.arange(n) + .5) * .01, env); mg = db(-16 - 17.5) * db(-5 * env) * db(4.5 * np.clip((t - (TF - .6)) / .5, 0, 1)); mu, ef = m * mg[:, None], e * db(-3.5); X = mu + ef + v[:, None]
    sf.write(f'p_{ep}.wav', X, SR, subtype='FLOAT'); L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-i', f'p_{ep}.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1]) if cv else -11.3   # senza voce: il guadagno del mix completo
    os.makedirs('../suoni', exist_ok=True); G = db(-14 - L)
    for nome, y in [('musica', mu), ('effetti', ef), ('musica_ed_effetti', mu + ef)]: sf.write(f'../suoni/{nome}.wav', np.clip(y * G, -0.99, 0.99), SR, subtype='PCM_16')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'p_{ep}.wav', '-af', f'volume={-14 - L:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=60', '-c:a', 'pcm_s16le', '-ar', '48000', f'mix_{ep}.wav'], check=True); os.remove(f'p_{ep}.wav'); print('mix pronto' if cv else 'mix pronto, senza voce')
for ep in sys.argv[1:] or ['voyager2']: fai(ep)
