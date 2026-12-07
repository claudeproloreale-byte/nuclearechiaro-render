# Puntata 11 — varianti del raccordo B2→B3 (05/12/2026), tutte a partire dalla registrazione originale.
#   uso: python3 varianti_b3.py NOME TEMPO SEMI GLIDE EQ EQ12
#   TEMPO: B3 più veloce (atempo, tono invariato); SEMI/GLIDE: tono alzato all'attacco della B3 che torna normale in GLIDE s;
#   EQ: forza dell'equalizzazione sfumata all'attacco della B3 (1 = -1,8 dB a 110 Hz, +1,6 dB a 2,4 kHz);
#   EQ12: equalizzazione inversa, costante, su B1–B2 (le avvicina al timbro del resto), 0 = niente
import parselmouth, numpy as np, soundfile as sf, subprocess, json, sys
from parselmouth.praat import call
nome, TEMPO, SEMI, GLIDE, EQ, EQ12 = sys.argv[1], *map(float, sys.argv[2:7])
T0, T1, R0, R1 = 11.34, 16.38, 11.30, 19.30
import os
a, sr = sf.read(os.environ.get('SORGENTE', 'voce_in_orig.wav')); PH = json.load(open('phrases_raw_orig.json'))
def eqf(x, k):
    sf.write('/tmp/e_in.wav', x, sr, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/e_in.wav', '-af', 'equalizer=f=110:t=q:w=1.0:g=%.2f,equalizer=f=2400:t=q:w=1.2:g=%.2f' % (-1.8 * k, 1.6 * k), '-c:a', 'pcm_f32le', '/tmp/e_out.wav'], check=True)
    y, _ = sf.read('/tmp/e_out.wav'); return y[:len(x)]
t = np.arange(len(a)) / sr
if SEMI:
    part = parselmouth.Sound(a, sr).extract_part(T0 - 0.05, T1 + 0.1, parselmouth.WindowShape.RECTANGULAR, 1, True)
    man = call(part, 'To Manipulation', 0.01, 60, 300); pt = call(man, 'Extract pitch tier')
    call(pt, 'Formula', 'self * (2 ^ (%f * (0.5 + 0.5 * cos(pi * min(max((x - %f) / %f, 0), 1))) / 12))' % (SEMI, T0, GLIDE))
    call([pt, man], 'Replace pitch tier'); y = call(man, 'Get resynthesis (overlap-add)').values[0]
    i0 = int((T0 - 0.05) * sr); f = int(0.03 * sr); w = np.ones(len(y)); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
    a = a.copy(); a[i0:i0 + len(y)] = a[i0:i0 + len(y)] * (1 - w) + y * w
if EQ:
    m = np.where(t < T0 - 0.05, 0, 0.5 + 0.5 * np.cos(np.pi * np.clip((t - T0) / GLIDE, 0, 1))); a = a * (1 - m) + eqf(a, EQ) * m
if EQ12:
    m = np.clip((10.6 - t) / 0.3, 0, 1); a = a * (1 - m) + eqf(a, -EQ12) * m
PHo = PH
if TEMPO != 1:
    sf.write('/tmp/seg.wav', a[int(R0 * sr):int(R1 * sr)], sr, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/seg.wav', '-af', 'atempo=%.3f' % TEMPO, '-c:a', 'pcm_f32le', '/tmp/seg2.wav'], check=True)
    s2, _ = sf.read('/tmp/seg2.wav'); d = (R1 - R0) - len(s2) / sr
    a = np.concatenate([a[:int(R0 * sr)], s2, a[int(R1 * sr):]])
    PHo = [[round(R0 + (s - R0) / TEMPO, 3), round(R0 + (e - R0) / TEMPO, 3)] if R0 <= s < R1 else ([round(s - d, 3), round(e - d, 3)] if s >= R1 else [s, e]) for s, e in PH]
sf.write('voce_in.wav', a, sr, subtype='PCM_24'); json.dump(PHo, open('phrases_raw.json', 'w'))
