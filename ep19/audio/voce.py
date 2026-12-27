# Montaggio della voce: ../registrazioni/b1, b2... (wav, m4a, mp3, flac, ogg...) → voce_<ep>.wav con i filtri del canale, tempi delle parole (Whisper) e labiale. Lo chiama crea.py.
# Variabili: WHISPER (altro modello o cartella), THREADS, FILTRI=0 (voce già lavorata da te: niente equalizzatore né compressore)
import sys, os, re, json, glob, difflib, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, stft, resample_poly
from scipy.ndimage import uniform_filter1d
from faster_whisper import WhisperModel
from testi import TESTI
REG = os.path.join('..', 'registrazioni')
def leggi(id):   # qualsiasi formato, frequenza e numero di canali → 48 kHz mono
    f = [x for x in glob.glob(os.path.join(REG, id + '.*')) if not x.endswith('.txt')]
    if len(f) != 1: sys.exit(f"registrazioni/{id}: {'manca' if not f else 'ce n’è più di una: ' + ', '.join(map(os.path.basename, f))}")
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f[0], '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True)
    if r.returncode or not r.stdout: sys.exit(f'{f[0]}: file audio non leggibile\n' + r.stderr.decode(errors='replace'))
    return np.frombuffer(r.stdout, np.float32).astype(float)
AUDIO = {(ep, b[0]): leggi(b[0]) for ep in sys.argv[1:] or TESTI for b in TESTI[ep]}
W = WhisperModel(os.environ.get('WHISPER', 'deepdml/faster-whisper-large-v3-turbo-ct2'), device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('THREADS', 4)))
SR, INI = 48000, 0.15
pausa = lambda ep, id: {'b2': 1.6, 'b11': 1.0}.get(id, 0.85)   # secondi di silenzio dopo ogni battuta (0,85), di più dove serve all'immagine
norm = lambda s: re.sub(r"[^\w%]", '', s.lower().replace('ò', 'o').replace('è', 'e').replace('č', 'c'))
def togli_respiri(x, spazi):   # silenzia i soffi negli spazi fra le parole (regola del canale: circa −45 dB, voce a −22 dB); x è già a volume uniforme
    g = np.ones(len(x)); r = np.sqrt(uniform_filter1d(x ** 2, 960))
    for a, b in spazi:
        i, j = int(a * SR), min(len(x), int(b * SR))
        if j - i > 0.12 * SR: g[i:j][r[i:j] < 0.08 * 10 ** (-17 / 20)] = 0
    return x * uniform_filter1d(g, 720)
def parole(x, letto):
    x16 = resample_poly(x, 1, 3).astype(np.float32); seg, _ = W.transcribe(x16, language='it', beam_size=5, word_timestamps=True, initial_prompt=letto)
    ww = [w for s in seg for w in s.words]; return ww, ' '.join(w.word.strip() for w in ww)
for ep in sys.argv[1:] or TESTI:
    t, pezzi, B, PAR = INI, [], {}, []
    for b in TESTI[ep]:
        id, txt, letto = b[0], b[1], b[-1]; x = AUDIO[ep, id]
        r = np.sqrt(uniform_filter1d(x ** 2, 960)); on = np.where(r > r.max() * 0.03)[0]; x = x[max(0, on[0] - 1200):on[-1] + 2400]; x = x * (0.08 / np.sqrt((x[np.abs(x) > 0.005] ** 2).mean()))
        n = 480; x[:n] *= np.linspace(0, 1, n); x[-2400:] *= np.linspace(1, 0, 2400); d = len(x) / SR
        ww, sent = parole(x, letto); x = togli_respiri(x, [(p.end, q.start) for p, q in zip(ww, ww[1:])] + ([(0, ww[0].start)] if ww else [])); simil = difflib.SequenceMatcher(None, norm(sent), norm(letto)).ratio(); s2 = difflib.SequenceMatcher(None, norm(sent), norm(txt)).ratio()
        # ogni parola dei sottotitoli prende il tempo delle lettere corrispondenti; dove non coincidono si interpola
        tok = txt.split(); A = ''.join(norm(w) for w in tok); T, ta = '', []
        for w in ww:
            q = norm(w.word)
            for k in range(len(q)): ta.append(w.start + (w.end - w.start) * k / len(q))
            T += q
        xs, ys = [-1], [0.0]
        for m in difflib.SequenceMatcher(None, A, T, autojunk=False).get_matching_blocks():
            if m.size >= 3 or (m.size and m.size == len(T)):
                for k in range(m.size):
                    if m.a + k > xs[-1] and ta[m.b + k] >= ys[-1]: xs.append(m.a + k); ys.append(ta[m.b + k])
        xs.append(len(A)); ys.append(min(d - 0.05, ww[-1].end) if ww else d); pos = 0; q0 = [t + float(np.interp(p, xs, ys)) for p in np.cumsum([0] + [len(norm(w)) for w in tok])]
        q0[0] = t + 0.025; PAR += [[id, re.sub(r'[.,:;]+$', '', w) if w[-1] not in '?!' else w, round(q0[i], 3), round(q0[i + 1], 3)] for i, w in enumerate(tok)]
        B[id] = [round(t, 3), round(t + d, 3)]; pezzi.append((t, x)); print(f'{id} {d:.2f}s  {sent}' + ('' if max(simil, s2) > 0.85 else f'   ← ATTENZIONE: diverso dal testo «{txt}». Riascolta o correggi testi.py')); t += d + pausa(ep, id)
    fine = t - pausa(ep, id); EXIT, END = round(fine + 0.35, 3), round(np.ceil((fine + 2.0) * 30) / 30, 4); out = np.zeros(int(END * SR) + SR)
    for s, x in pezzi: i = int(s * SR); out[i:i + len(x)] += x
    out = out[:int(END * SR)]; sf.write(f'grezza_{ep}.wav', out, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'grezza_{ep}.wav', '-af', 'anull' if os.environ.get('FILTRI') == '0' else 'highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-1.5,equalizer=f=3800:t=q:w=0.9:g=1.5,deesser=i=0.2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false', '-ar', str(SR), f'voce_{ep}.wav'], check=True); os.remove(f'grezza_{ep}.wav')
    # labiale: come Post 16/audio/voce16.py
    v, _ = sf.read(f'voce_{ep}.wav'); hop = SR // 30; nf = int(END * 30) + 1; band = sosfiltfilt(butter(2, [180, 3500], 'bandpass', fs=SR, output='sos'), v); tq = np.arange(nf) / 30
    rms = np.array([np.sqrt((band[max(0, i * hop - hop):i * hop + hop] ** 2).mean()) if i * hop < len(v) else 0 for i in range(nf)]); env = np.zeros(nf)
    for a, b in B.values(): env = np.maximum(env, np.minimum(np.clip((tq - a + .1) / .2, 0, 1), np.clip((b + .1 - tq) / .2, 0, 1)))
    o = np.clip(rms / np.maximum(uniform_filter1d(rms, 45, mode='nearest') * 1.9, np.percentile(rms[rms > 0], 60) * .6), 0, 1) ** .8 * (env > .05); o = np.clip(o / np.percentile(o[o > 0], 97), 0, 1)
    f, tt, X = stft(v, SR, nperseg=2048, noverlap=2048 - hop); k = (f > 150) & (f < 4000); Pw = np.abs(X[k]) ** 2; c = np.interp(tq, tt, (Pw * f[k][:, None]).sum(0) / (Pw.sum(0) + 1e-12)); lo, hi = np.percentile(c[env > .5], [15, 85]); na = env * np.clip(.35 + .65 * (hi - c) / (hi - lo), 0, 1)
    R = lambda x: [round(float(q), 3) for q in x]
    open(f'../video/dati/voce_{ep}.js', 'w', encoding='utf-8').write(f'// generato da audio/voce.py\nexport const BATTUTE = {json.dumps(B)};\nexport const PAROLE = {json.dumps(PAR, ensure_ascii=False)};\nexport const EXIT = {EXIT}, END = {END};\nexport const LIP = {json.dumps({"open": R(o), "narrow": R(na), "env": R(env)})};\n')
    json.dump({'B': B, 'P': PAR, 'EXIT': EXIT, 'END': END}, open(f'tempi_{ep}.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(ep, 'durata', END)
