# Puntata 15, v8 — ALLINEAMENTO FORZATO (CTC) del testo alla registrazione, con un riconoscitore vocale italiano vero
# (NeMo FastConformer CTC, dai rilasci GitHub di k2-fsa/sherpa-onnx). Scrive parole_raw.json = [[id, parola, inizio, fine], ...]
# nel tempo della registrazione. Il testo è quello EFFETTIVAMENTE pronunciato: due riconoscitori indipendenti (questo e Whisper)
# non sentono «a lavorare» nella B13.
import json, re, numpy as np, soundfile as sf, librosa, onnxruntime as ort, sys
import os; D = os.environ.get('MODELLO', 'modello') + '/'   # cartella con model.onnx e tokens.txt (vedi README)
S = ort.InferenceSession(D + 'model.onnx', providers=['CPUExecutionProvider'])
TOK = [l.rstrip('\n').rsplit(' ', 1)[0] for l in open(D + 'tokens.txt', encoding='utf-8')]; ID = {}
for i in range(1024, 1280): ID.setdefault(TOK[i].replace('▁', ' '), i)   # il blocco dell'italiano (256 pezzi per lingua)
BL = len(TOK) - 1
a, sr = sf.read('voce_in.wav'); a = librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000)
def logp(x):
    y = np.append(x[0], x[1:] - 0.97 * x[:-1])
    m = librosa.feature.melspectrogram(y=y, sr=16000, n_fft=512, hop_length=160, win_length=400, window='hann', n_mels=80, power=2.0, htk=False, norm='slaney', pad_mode='constant')
    m = np.log(m + 2 ** -24); m = (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-5)
    n = [i.name for i in S.get_inputs()]
    return S.run(None, {n[0]: m[None].astype(np.float32), n[1]: np.array([m.shape[1]], np.int64)})[0][0]
def tokenizza(testo):   # più lungo possibile, a sinistra
    s = ' ' + testo; out = []; i = 0
    while i < len(s):
        for L in range(min(8, len(s) - i), 0, -1):
            if s[i:i + L] in ID: out.append((ID[s[i:i + L]], i)); i += L; break
        else: i += 1
    return out
def viterbi(lp, ids):
    ext = [BL]
    for k in ids: ext += [k, BL]
    T, N = len(lp), len(ext); V = np.full((T, N), -1e9); bk = np.zeros((T, N), int); V[0, 0] = lp[0, BL]; V[0, 1] = lp[0, ext[1]]
    for t in range(1, T):
        for n in range(N):
            c = [(V[t - 1, n], n)]
            if n: c.append((V[t - 1, n - 1], n - 1))
            if n > 1 and ext[n] != BL and ext[n] != ext[n - 2]: c.append((V[t - 1, n - 2], n - 2))
            b = max(c); V[t, n] = b[0] + lp[t, ext[n]]; bk[t, n] = b[1]
    n = N - 1 if V[-1, -1] > V[-1, -2] else N - 2; sc = V[-1, n]; path = [n]
    for t in range(T - 1, 0, -1): n = bk[t, n]; path.append(n)
    return sc, path[::-1]
_h = 160; _e = 20 * np.log10(np.sqrt((a[:len(a) // _h * _h].reshape(-1, _h) ** 2).mean(1)) + 1e-9)
def allinea(testo, t0, t1):
    # si parte 0,1 s prima della prima voce vera e i pezzi non possono cadere nel silenzio (sotto −45 dB)
    i0 = int(max(0, t0) * 100); on = np.where(_e[i0:int(t1 * 100)] > -42)[0]; t0 = max(0, (i0 + on[0]) / 100 - 0.1); t1 = min(t1, (i0 + on[-1]) / 100 + 0.25)
    x = a[int(max(0, t0) * 16000):int(t1 * 16000)]; lp = logp(x).copy(); dt_ = (len(x) / 16000) / len(lp)
    for f in range(len(lp)):
        z = _e[int((t0 + f * dt_ - 0.03) * 100):int((t0 + (f + 1) * dt_ + 0.03) * 100)]
        if len(z) and z.max() < -42: lp[f, :BL] -= 12
    tk = tokenizza(testo); tk = tokenizza(testo); sc, path = viterbi(lp, [k for k, _ in tk]); dt = (len(x) / 16000) / len(lp)
    tmp = {}
    for f, n in enumerate(path):
        if n % 2: tmp.setdefault((n - 1) // 2, []).append(f)
    out = []
    for i, fr in tmp.items():   # istante = picco di probabilità del pezzo, non l'intero tratto (il primo si allungava nel silenzio)
        f = max(fr, key=lambda q: lp[q, tk[i][0]]); out.append((tk[i][1], max(0, t0) + f * dt, max(0, t0) + (f + 1) * dt))
    return sc, out
if __name__ == '__main__':
    R = {b['nome']: b for b in json.load(open('registratore.json'))['battute']}
    b = R['B14']
    for t in ('E tu, lo sapevi che la risonanza era nucleare? Scrivilo nei commenti', 'E tu, lo sapevi che la risonanza è nucleare? Scrivilo nei commenti'): print(round(allinea(t, b['inizio'] - .1, b['fine'] + .3)[0], 1), t)
    b = R['B13']
    for t in ('Hanno tolto nucleare dal nome, ma i tuoi atomi sono ancora lì a lavorare. A volte non fa paura la tecnologia fa paura la parola', 'Hanno tolto nucleare dal nome, ma i tuoi atomi sono ancora lì. A volte non fa paura la tecnologia fa paura la parola'): print(round(allinea(t, b['inizio'] - .1, b['fine'] + .3)[0], 1), t)
    b = R['B11']
    for t in ('E quel rumore fastidioso? Sono le bobine che vibrano e cambiano il campo magnetico, per capire da dove arriva ogni segnale', 'E quel rumore fastidioso? Sono le bobine che vibrano e cambiano il campo magnetico, per capire dove arriva ogni segnale'): print(round(allinea(t, b['inizio'] - .1, b['fine'] + .3)[0], 1), t)
    b = R['B1']
    for t in ('Se hai mai fatto una risonanza, allora sei stato dentro una macchina nucleare', 'Se hai fatto una risonanza, allora sei stato dentro una macchina nucleare'): print(round(allinea(t, b['inizio'] - .1, b['fine'] + .3)[0], 1), t)
