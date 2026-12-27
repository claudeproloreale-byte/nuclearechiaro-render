# Puntata 17 — voce del 26/12/2026: tagli sui silenzi (senza respiri), pause, tempi delle parole, filtri e labiale (metodo di Post 16/audio/voce16.py).
# I tempi delle parole vengono da Whisper turbo (trascrizione.json) e sono riportati dentro i tratti di voce veri.
import numpy as np, soundfile as sf, subprocess, json, re
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
from testo17 import TESTO
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','../sorgenti/p17-voce-enhanced-v2.mp3','-af','volume=5.1dB','-ac','1','-ar','48000','voce_in.wav'], check=True)
a, sr = sf.read('voce_in.wav')   # versione migliorata dall'autore (27/12), stessi tempi di p17-voce.mp3 e 5,1 dB più bassa: riportata allo stesso livello
PH = {'b1': [(.67,2.77)], 'b2': [(4.92,8.26)], 'b3': [(10.16,14.46)], 'b4': [(16.55,18.85),(19.28,20.34),(21.04,22.66),(23.0,23.57)], 'b5': [(25.83,28.81)],
 'b6': [(30.94,32.13),(32.70,33.52),(33.69,34.88),(35.03,36.28)], 'b7': [(38.17,40.14),(40.33,41.25),(41.41,43.38),(43.53,44.38),(44.57,45.62)], 'b8': [(47.43,49.48),(49.90,50.51),(51.11,53.43)],
 'b9': [(55.36,56.74),(57.29,58.85),(59.03,61.0)], 'b10': [(63.14,64.85),(65.27,67.11),(67.41,68.62),(68.79,70.19)], 'b11': [(72.64,73.12),(74.0,75.54),(76.10,77.36),(77.77,79.33)],
 'b12': [(81.75,83.65),(83.98,85.20)], 'b14': [(87.25,90.53)], 'b15': [(92.69,93.21),(93.42,94.42),(94.98,96.23)], 'b16': [(98.23,99.87)]}
DOPO = {'b5': 1.0, 'b8': 1.25, 'b11': 0.95, 'b12': 0.95, 'b14': 1.0, 'b15': 1.5}; INTRA, PB = 0.6, 0.85
S = [(b, s, e) for b, l in PH.items() for s, e in l]; st, t = [], 0.15
for k, (b, s, e) in enumerate(S):
    if k: t += min(s - S[k-1][2], INTRA) if S[k-1][0] == b else DOPO.get(S[k-1][0], PB)
    st.append(t); t += e - s
EXIT, END = round(t + 0.75, 3), round(t + 2.5, 3)
# parole di Whisper: si riattaccano gli apostrofi e i %, poi una a una con il testo
w = []
for p in json.load(open('trascrizione.json')):
    if w and (p[0][0] in "'%" or (p[0] == 'anni' and w[-1][0] == '20')): w[-1][0] += p[0]; w[-1][2] = p[2]
    else: w.append(p[:3])
txt = [(b, q) for b, x in TESTO for q in x.split()]; assert len(txt) == len(w), (len(txt), len(w), [(x[1], y[0]) for x, y in zip(txt, w)])
def tratto(b, p, dopo_punto):      # tratto di voce a cui appartiene la parola: a cavallo di una pausa vale quello dopo, se prima c'è punteggiatura
    I = [i for i, q in enumerate(S) if q[0] == b]; ov = {i: min(p[2], S[i][2]) - max(p[1], S[i][1]) for i in I}; c = [i for i in I if ov[i] > -0.06]
    return c[-1] if c and dopo_punto else max(I, key=lambda i: ov[i])
W, prec = [], ('', '')
for (b, q), p in zip(txt, w):
    i = tratto(b, p, prec[0] == b and prec[1][-1] in ',.:?!»'); s, e = [st[i] + min(max(x, S[i][1]), S[i][2]) - S[i][1] for x in p[1:]]; prec = (b, q)
    if W and W[-1][0] == b: s = max(s, W[-1][3])
    W.append([b, re.sub(r'[.,:!?%«»]', '', q), round(s, 3), round(max(e, s + 0.06), 3)])
B = {}
for (b, s, e), q in zip(S, st): B.setdefault(b, [round(q, 3), 0])[1] = round(q + e - s, 3)
json.dump({'B': B, 'EXIT': EXIT, 'END': END}, open('battute.json','w'), indent=1); json.dump(W, open('parole.json','w'), ensure_ascii=False)
open('../video/voce17.js','w').write('// generato da audio/voce17.py: tempi della voce\n'+f'export const BATTUTE = {json.dumps(B)};\nexport const PAROLE = {json.dumps(W, ensure_ascii=False)};\nexport const EXIT = {EXIT}, END = {END};\n')
def loud(s, e): x = a[int(s*sr):int(e*sr)]; m = len(x)//480; r = np.sqrt((x[:m*480].reshape(m,480)**2).mean(1)); r = r[r > 10**(-45/20)]; return 20*np.log10(np.sqrt((r**2).mean()))
L = [loud(s,e) for _,s,e in S]; med = np.median(L); out = np.zeros(int((END+.5)*sr))
for k, (b,s,e) in enumerate(S):
    g0 = min(.08, (s - S[k-1][2])/2 if k else .08); g1 = min(.15, (S[k+1][1] - e)/2 if k < len(S)-1 else .15)      # i tratti vicini non si sovrappongono
    x = a[int((s-g0)*sr):int(min(len(a)/sr, e+g1)*sr)].copy()*10**(np.clip(med-L[k],-3,3)/20); n0, n1 = int(g0*.5*sr), int(g1*.55*sr); x[:n0] *= np.linspace(0,1,n0); x[-n1:] *= np.linspace(1,0,n1); i = int((st[k]-g0)*sr); out[i:i+len(x)] += x
sf.write('voice_edit.wav', out[:int(END*sr)], sr)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voice_edit.wav','-af','highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=0.9:g=3,highshelf=f=9000:g=2.5,deesser=i=0.2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false','-ar','48000','voice_fx.wav'], check=True)
v, sr = sf.read('voice_fx.wav'); hop = sr//30; nf = int(END*30)+1; band = sosfiltfilt(butter(2,[180,3500],'bandpass',fs=sr,output='sos'), v)
rms = np.array([np.sqrt((band[max(0,i*hop-hop):i*hop+hop]**2).mean()) if i*hop < len(v) else 0 for i in range(nf)]); tq = np.arange(nf)/30; env = np.zeros(nf)
for (b,s,e), q in zip(S, st): env = np.maximum(env, np.minimum(np.clip((tq-q+.1)/.2,0,1), np.clip((q+e-s+.12-tq)/.2,0,1)))
o = np.clip(rms/np.maximum(uniform_filter1d(rms,45,mode='nearest')*1.9, np.percentile(rms[rms>0],60)*.6),0,1)**.8*(env>.05); o = np.clip(o/np.percentile(o[o>0],97),0,1)
f, tt, X = stft(v, sr, nperseg=2048, noverlap=2048-hop); k = (f>150)&(f<4000); Pw = np.abs(X[k])**2; c = np.interp(tq, tt, (Pw*f[k][:,None]).sum(0)/(Pw.sum(0)+1e-12)); lo, hi = np.percentile(c[env>.5],[15,85]); na = env*np.clip(.35+.65*(hi-c)/(hi-lo),0,1)
R = lambda x: [round(float(q),3) for q in x]
open('../video/lip17.js','w').write('// labiale, generato da audio/voce17.py\nexport default '+json.dumps({'open':R(o),'narrow':R(na),'env':R(env)})+';\n')
print(B, EXIT, END); print(' '.join(f'{w[1]}@{w[2]}' for w in W)); print('livelli', [round(x,1) for x in L])
