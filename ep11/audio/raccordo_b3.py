# Puntata 11 — raccordo fra B2 e B3 (richiesta dell'autore del 05/12/2026: B1–B2 registrate in un altro momento, all'inizio
# della B3 la voce suona più grave). Sull'inizio della B3 (frase 3, 11,34 s nella registrazione):
#   A: tono alzato di SEMI semitoni all'attacco, che torna all'originale in GLIDE secondi (PSOLA di Praat, durata invariata)
#   B: come A, più un'equalizzazione che avvicina il timbro a B1–B2 (misurato: -1,6 dB a 80–150 Hz, +1,5 dB a 1,2–5 kHz)
#      e che sfuma con la stessa curva
# Uscita: voce_in_A.wav / voce_in_B.wav (stessa lunghezza di voce_in.wav).
import parselmouth, numpy as np, soundfile as sf, subprocess, sys
from parselmouth.praat import call
SEMI, GLIDE, T0, T1 = 1.0, 2.5, 11.34, 16.38
a, sr = sf.read('voce_in_orig.wav')
snd = parselmouth.Sound(a, sr)
part = snd.extract_part(T0 - 0.05, T1 + 0.1, parselmouth.WindowShape.RECTANGULAR, 1, True)
man = call(part, 'To Manipulation', 0.01, 60, 300)
pt = call(man, 'Extract pitch tier')
k = lambda t: 2 ** (SEMI * (0.5 + 0.5 * np.cos(np.pi * np.clip((t - T0) / GLIDE, 0, 1))) / 12)
call(pt, 'Formula', 'self * (2 ^ (%f * (0.5 + 0.5 * cos(pi * min(max((x - %f) / %f, 0), 1))) / 12))' % (SEMI, T0, GLIDE))
call([pt, man], 'Replace pitch tier')
res = call(man, 'Get resynthesis (overlap-add)')
y = res.values[0]
i0 = int((T0 - 0.05) * sr); seg = a[i0:i0 + len(y)]
# raccordi di 30 ms ai bordi del pezzo rielaborato
f = int(0.03 * sr); w = np.ones(len(y)); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
outA = a.copy(); outA[i0:i0 + len(y)] = seg * (1 - w) + y * w
sf.write('voce_in_A.wav', outA, sr, subtype='PCM_24')
# B: equalizzazione che sfuma
sf.write('/tmp/a_tmp.wav', outA, sr, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/a_tmp.wav', '-af', 'equalizer=f=110:t=q:w=1.0:g=-1.8,equalizer=f=2400:t=q:w=1.2:g=1.6', '/tmp/a_eq.wav'], check=True)
eq, _ = sf.read('/tmp/a_eq.wav'); eq = eq[:len(outA)]
t = np.arange(len(outA)) / sr
mix = np.where(t < T0, 0, 0.5 + 0.5 * np.cos(np.pi * np.clip((t - T0) / GLIDE, 0, 1)))
mix[(t >= T0 - 0.05) & (t < T0)] = 1.0
outB = outA * (1 - mix) + eq * mix
sf.write('voce_in_B.wav', outB, sr, subtype='PCM_24')
print('ok')
