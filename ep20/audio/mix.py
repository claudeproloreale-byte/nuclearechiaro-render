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
    acc = ['C', 'G', 'Am', 'F']; tipo = ['still', 'calm', 'still', 'still', 'rise', 'calm', 'rise', 'calm', 'calm', 'still', 'calm', 'groove']   # umore della musica, uno per battuta: still, calm, rise, groove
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
    if ep == 'cherenkov2':   # versione lunga: gli stacchi sono quelli di tempi() in reale/cherenkov2.js
        tonfo = lambda t, a=1.0: put(sfx, t, s.lp(s.noise(1.3), 110) * np.exp(-s.tt(1.3) * 3.5), a); corsa, acq, cie, acq2, pis2, isp, kam, bor = fra('b2', 'b3'), fra('b4', 'b5'), fra('b6', 'b7'), P('b7', 'Un', 2) + 0.12, P('b8', 'fanno') - 0.1, fra('b8', 'b9'), fra('b9', 'b10'), fra('b10', 'b11')
        for t in [corsa, acq, cie, acq2, pis2, isp, kam, bor]: vento(t - 0.3, 0.6, 0.05, 300, 1500)
        for a, b in [(0.0, corsa), (acq, cie), (acq2, isp), (kam, bor)]: letto(a, b, 240, 0.05)
        letto(isp, kam, 200, 0.04); letto(bor, END, 420, 0.03); s.sweep(0.1, corsa - 0.3, 100, 104, 0.014); bolle(0.3, B['b2'][1], 9, 0.018); vento(P('b2', "nell'acqua") - 0.2, 1.8, 0.04, 300, 900)
        t0 = corsa
        while t0 + 1.0 < acq: vento(t0, 0.95, 0.022, 700, 2600, 'rise'); t0 += 1.62   # come D in corsa()
        camp(P('b3', '300.000') - 0.1, 84, 0.04); pop(P('b4', 'rallenta'), 0.08); camp(P('b4', 'tre') - 0.1, 79, 0.04)
        vento(P('b5', 'sorpassa') - 0.8, 1.3, 0.08, 400, 2400); bolle(P('b5', 'sorpassa'), B['b5'][1], 6, 0.025); hit = P('b6', 'spingono') - 0.15; s.sweep(P('b6', 'gamma') - 0.1, hit - P('b6', 'gamma') + 0.1, 700, 1500, 0.010); s.boom(hit, 0.7)
        letto(cie, acq2, 900, 0.05); bo = P('b7', 'boom'); tonfo(bo, 1.3); put(sfx, bo, s.kick(), 0.6)
        for i, m in enumerate([84, 91, 96, 103]): camp(P('b7', 'lampo') + i * 0.05, m, 0.045, -0.3 + 0.2 * i)
        for i, m in enumerate([72, 76, 79, 84, 88]): camp(P('b8', '1958') + i * 0.08, m, 0.04, -0.3 + 0.15 * i)
        c1 = P('b9', 'controllano')
        for i in range(8): put(sfx, c1 + i * 0.15, s.snap(), 0.03, pan=-0.35 + 0.1 * i)
        pop(P('b9', 'posto') - 0.1, 0.07); tonfo(kam, 0.5); camp(P('b10', '50.000') - 0.05, 79, 0.04)
        for q in [P('b10', 'lampi'), P('b10', 'Così'), P('b10', 'neutrini') - 0.05]:
            for i in range(5): camp(q - 0.02 + i * 0.05, [88, 93, 96, 100, 103][i], 0.022, -0.4 + 0.2 * i)
        for i in range(4): camp(P('b11', 'metro') + i * 0.6, 79 - 4 * i, 0.026 - 0.005 * i)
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
for ep in sys.argv[1:] or ['cherenkov2']: fai(ep)
