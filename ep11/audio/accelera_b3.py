# Puntata 11 — B3 più veloce (richiesta dell'autore del 05/12/2026), sopra la versione B del raccordo (voce_in_B.wav).
#   C: B3 (11,30–19,30 s) più veloce del 6% con il tono invariato (atempo), poi il raccordo B
#   D: B3 più veloce del 5% «come un nastro» (il tono sale di circa 0,85 semitoni per tutta la battuta), più l'equalizzazione di B
# Le frasi dopo la B3 si spostano indietro; phrases_raw_C.json / _D.json con i tempi nuovi.
import numpy as np, soundfile as sf, subprocess, json, sys
R0, R1 = 11.30, 19.30
a, sr = sf.read(sys.argv[2]); PH = json.load(open('phrases_raw_orig.json'))
v = sys.argv[1]; F = 1.06 if v == 'C' else 1.05
sf.write('/tmp/seg.wav', a[int(R0 * sr):int(R1 * sr)], sr, subtype='PCM_24')
af = 'atempo=%.3f' % F if v == 'C' else 'asetrate=%d,aresample=%d' % (int(sr * F), sr)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/seg.wav', '-af', af, '/tmp/seg2.wav'], check=True)
s2, _ = sf.read('/tmp/seg2.wav')
out = np.concatenate([a[:int(R0 * sr)], s2, a[int(R1 * sr):]])
d = (R1 - R0) - len(s2) / sr
ph = [[round(R0 + (s - R0) / F, 3), round(R0 + (e - R0) / F, 3)] if R0 <= s < R1 else ([round(s - d, 3), round(e - d, 3)] if s >= R1 else [s, e]) for s, e in PH]
sf.write('voce_in_%s.wav' % v, out, sr, subtype='PCM_24'); json.dump(ph, open('phrases_raw_%s.json' % v, 'w')); print(v, 'accorciata di %.2f s' % d)
