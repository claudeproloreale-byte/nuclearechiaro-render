# Puntata 16 — voce del 24/12/2026: montaggio delle frasi, tempi delle parole, filtri e labiale (metodo di ep15/audio/voice_ep14.py)
import numpy as np, soundfile as sf, subprocess, json, re, os
from scipy.signal import butter, sosfiltfilt, stft
from scipy.ndimage import uniform_filter1d
from testo16 import TESTO, LETTO
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','../sorgenti/p16-voce-enhanced-v2.mp3','-ac','1','-ar','48000','voce_in.wav'], check=True)
a, sr = sf.read('voce_in.wav')
# [battuta, inizio, fine, numero di parole]: frasi trovate dai silenzi (−42 dB), senza i respiri
# (tolti il 24/12 prima di «Lise», «Un collega», «Un neutrone» e «Oggi»: soffi a circa −45 dB, non parole)
PH = [['b1',.67,3.45,11],['b1',3.70,4.33,2],['b2',6.17,6.78,1],['b2',7.03,8.36,1],['b2',8.99,9.85,2],['b2',9.96,12.75,9],['b3',14.81,16.85,6],['b3',17.03,18.0,6],['b3',18.48,19.88,6],
 ['b4',21.64,22.40,1],['b4',23.04,24.80,7],['b4',25.18,26.10,3],['b5',28.17,29.80,8],['b5',30.42,33.40,12],['b6',35.41,37.08,7],['b6',37.57,38.97,3],['b6',39.68,40.88,4],['b7',43.01,43.92,2],['b7',43.99,45.92,6],['b8',47.75,49.48,6],['b8',49.74,50.52,3]]
DOPO = {'b2': 1.25, 'b4': 0.95, 'b5': 1.25, 'b6': 0.95, 'b7': 1.0}; INTRA, PB = 0.7, 0.85
def sill(w): w = LETTO.get(re.sub(r'\W','',w), w).lower(); w = re.sub(r'(?<=[qg])u(?=[aeiouàèé])','',w); w = re.sub(r'(?<=[cg])i(?=[aou])','',w); w = re.sub(r'i(?=[aeouàèò])','',w); return max(1, len(re.findall('[aeiouàèéìòù]+', w)))
st, t = [], 0.15
for k, (b, s, e, n) in enumerate(PH):
    if k: t += min(s - PH[k-1][2], INTRA) if PH[k-1][0] == b else DOPO.get(PH[k-1][0], PB)
    st.append(t); t += e - s
EXIT, END = round(t + 0.75, 3), round(t + 2.5, 3)
T = dict(TESTO); B, W, pos = {}, [], {}
for (b, s, e, n), q in zip(PH, st):
    i = pos.get(b, 0); ws = T[b].split()[i:i+n]; pos[b] = i + n; f = q + e - s; B.setdefault(b, [round(q,3), 0])[1] = round(f,3)
    sy = [sill(w) + (0.5 if w[-1] in ',' and j < len(ws)-1 else 0) for j, w in enumerate(ws)]; c = 0
    for w, y in zip(ws, sy): W.append([b, re.sub(r'[.,:!?]','',w), round(q+(f-q)*c/sum(sy),3), round(q+(f-q)*(c+y)/sum(sy),3)]); c += y
assert all(pos[b] == len(x.split()) for b, x in TESTO), pos
json.dump({'B':B,'EXIT':EXIT,'END':END}, open('battute.json','w'), indent=1); json.dump(W, open('parole.json','w'), ensure_ascii=False)
open('../video/voce16.js','w').write('// generato da audio/voce16.py: tempi della voce\n'+f'export const BATTUTE = {json.dumps(B)};\nexport const PAROLE = {json.dumps(W, ensure_ascii=False)};\nexport const EXIT = {EXIT}, END = {END};\n')
def loud(s, e): x = a[int(s*sr):int(e*sr)]; m = len(x)//480; r = np.sqrt((x[:m*480].reshape(m,480)**2).mean(1)); r = r[r > 10**(-45/20)]; return 20*np.log10(np.sqrt((r**2).mean()))
L = [loud(s,e) for _,s,e,_ in PH]; med = np.median(L); out = np.zeros(int((END+.5)*sr))
for k, (b,s,e,n) in enumerate(PH):
    x = a[int((s-.08)*sr):int(min(len(a)/sr, e+.15)*sr)].copy()*10**(np.clip(med-L[k],-3,3)/20); x[:960] *= np.linspace(0,1,960); x[-3840:] *= np.linspace(1,0,3840); i = int((st[k]-.08)*sr); out[i:i+len(x)] += x
sf.write('voice_edit.wav', out[:int(END*sr)], sr)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voice_edit.wav','-af','highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=0.9:g=3,highshelf=f=9000:g=2.5,deesser=i=0.2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=1.5,alimiter=limit=0.8:level=false','-ar','48000','voice_fx.wav'], check=True)
v, sr = sf.read('voice_fx.wav'); hop = sr//30; nf = int(END*30)+1; band = sosfiltfilt(butter(2,[180,3500],'bandpass',fs=sr,output='sos'), v)
rms = np.array([np.sqrt((band[max(0,i*hop-hop):i*hop+hop]**2).mean()) if i*hop < len(v) else 0 for i in range(nf)]); tq = np.arange(nf)/30; env = np.zeros(nf)
for (b,s,e,n), q in zip(PH, st): env = np.maximum(env, np.minimum(np.clip((tq-q+.1)/.2,0,1), np.clip((q+e-s+.12-tq)/.2,0,1)))
o = np.clip(rms/np.maximum(uniform_filter1d(rms,45,mode='nearest')*1.9, np.percentile(rms[rms>0],60)*.6),0,1)**.8*(env>.05); o = np.clip(o/np.percentile(o[o>0],97),0,1)
f, tt, X = stft(v, sr, nperseg=2048, noverlap=2048-hop); k = (f>150)&(f<4000); Pw = np.abs(X[k])**2; c = np.interp(tq, tt, (Pw*f[k][:,None]).sum(0)/(Pw.sum(0)+1e-12)); lo, hi = np.percentile(c[env>.5],[15,85]); na = env*np.clip(.35+.65*(hi-c)/(hi-lo),0,1)
R = lambda x: [round(float(q),3) for q in x]
open('../video/lip16.js','w').write('// labiale, generato da audio/voce16.py\nexport default '+json.dumps({'open':R(o),'narrow':R(na),'env':R(env)})+';\n')
print(B, EXIT, END); print(' '.join(f'{w[1]}@{w[2]}' for w in W)); print('livelli', [round(x,1) for x in L])
