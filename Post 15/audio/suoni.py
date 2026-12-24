# Puntata 15, v8 — EFFETTI. Strumenti di effetti14.py (richiamati da lì), eventi nuovi sui tempi veri. Uscita sfx.wav
import json, re, numpy as np, soundfile as sf
src = open('effetti14.py').read(); i = src.index('def tt(d)'); j = src.index('# ---- B1:')
SR = 48000; V = json.load(open('voce.json')); B, PAR, EXIT, END = V['B'], V['PAR'], V['EXIT'], V['END']; N = int(SR * (END + 0.05)); sfx = np.zeros((N, 2)); rng = np.random.default_rng(15)
from scipy.signal import butter, sosfilt
exec(src[i:j])
k_ = lambda w: re.sub(r"[^a-zàèéìòù0-9']", '', w.lower())
def P(b, w, n=0, fine=False): return [p for p in PAR if p[0] == b and k_(p[1]) == k_(w)][n][3 if fine else 2]
def put(t0, x, amp=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    x = x[:N - i]
    if x.ndim == 2: sfx[i:i + len(x)] += x * amp; return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); sfx[i:i + len(x), 0] += x * amp * l * 1.414; sfx[i:i + len(x), 1] += x * amp * r * 1.414
def boom(d=1.1, f0=95, f1=38): t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 9); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.2) + lp(noise(d), 500) * np.exp(-t * 30) * 0.5, 0.002, 0.1)
def rovescio(d=0.7): return fade(lp(hp(noise(d), 900), 7000) * (tt(d) / d) ** 3, 0.01, 0.008)
def acqua(d): 
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 26)):
        q = 0.09; f0 = rng.uniform(350, 900); t = tt(q); y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 5 * t)) / SR) * np.exp(-t * 45) * rng.uniform(0.2, 1); i = int(rng.uniform(0, d - q) * SR); x[i:i + len(y)] += y[:len(x) - i]
    return x + lp(noise(d), 700) * 0.12 * np.sin(np.pi * tt(d) / d)
def nastro(d): t = tt(d); return fade(bp(noise(d), 300, 5000) * 0.25 + np.sin(2 * np.pi * 50 * t) * 0.12 + np.sin(2 * np.pi * 15.6e3 / 4 * t) * 0.01, 0.01, 0.04)
def tasto(): return fade(lp(noise(0.07), 1800) * np.exp(-tt(0.07) * 55), 0.001, 0.01)
SW = dict(uomo=P('B3', 'dei') + .12, dentro=P('B4', 'nucleo') + .28, segnale=P('B9', 'Il') - .12, stanza=B['B11'][0] - .5)
# gancio: motore del lettino, TUN-TUN, rincorsa e colpo sulla parola che si scopre
put(0.0, boom(0.9, 80, 40), 0.34); put(0, lp(whoosh(3.4, 180, 420), 900), 0.10, -0.2); t = 0.25
while t < 2.7: put(t, lp(tun(), 1900), 0.075, 0.1); t += 1 / 4.2
for q, x in enumerate((.52, 1.18, 1.72, 2.22)): put(x, fade(np.sign(noise(.2)) * 0.25 * (np.floor(tt(.2) * 60) % 2) + bp(noise(.2), 900, 4200) * .6, .003, .03), 0.05 + 0.012 * q, .1)   # v13: scossoni del mosaico
n1 = P('B1', 'NUCLEARE'); put(n1 - 0.62, rovescio(0.6), 0.13); put(n1, boom(), 0.5); put(n1, chime(1046.5, 1.1), 0.05, 0.2)
# scritta, videocassetta, parola che si sbriciola
put(4.1, whoosh(0.9, 300, 1400), 0.07, 0.2)
for a, b, n in [(P('B2', 'risonanza'), P('B2', 'magnetica', 0, True) - .15, 18), (P('B2', 'nucleare'), P('B2', 'nucleare', 0, True) - .1, 8)]:
    for q in range(n): put(a + (b - a) * q / (n - 1), tic(), 0.07, -0.4 + 0.8 * q / n)
vh = P('B2', 'Ma'); to = P('B2', 'tolta') - .05; put(vh, tasto(), 0.4); put(vh + 0.05, nastro(to - vh - 0.05), 0.10); put(to - 0.03, tasto(), 0.4)
# gomma che strofina: fruscii alternati (4,65 passate al secondo, come nel disegno), poi la passata che pulisce
put(to - 0.45, whoosh(.5, 400, 1500), 0.06, .5)
for q in range(8): x = fade(bp(noise(.115), 700 + 250 * (q % 2), 3600 + 500 * (q % 2)) * np.sin(np.pi * tt(.115) / .115), .004, .01); put(to + q * .1075, x, 0.30, .45 - .11 * q)
put(to + .86, fade(bp(noise(.5), 900, 4200) * np.sin(np.pi * tt(.5) / .5) ** .7, .01, .03), 0.17, 0); put(to + 1.36, whoosh(.5, 1500, 400), 0.05, .5)
put(P('B2', 'faceva'), sweep(0.9, 420, 210, 1.0), 0.035)
# Geiger: due soli «tic» (fondo naturale), poi tuffo nel tubo
g = B['B3'][0]; put(g + .5, tic(), 0.16, -.1); put(g + 1.45, tic(), 0.13, -.1); put(P('B3', 'niente') - .05, pop(600, 1200), 0.09)
def tuffo(t, su=True, a=0.17): put(t - 0.75, whoosh(1.15, *((250, 3400) if su else (3000, 260))), a); put(t, boom(0.9, 75, 34), 0.30)
tuffo(SW['uomo']); tr = P('B3', 'fa')
for q in range(int((B['B4'][0] - .15 - tr) / .48)): put(tr + q * .48, ping(1318 if q % 2 else 1568, 0.8), 0.05, 0.3 * (-1) ** q)
a, b = B['B4'][0] + .25, P('B4', 'acqua') + .25; put(a, acqua(b - a + .2), 0.16); put(a, sweep(b - a, 220, 520, .7), 0.03)
tuffo(SW['dentro']); p = P('B4', 'protone'); put(p, pop(400, 950, .14), 0.13); put(p, chime(784, 1.2), 0.05)
c = P('B4', 'calamita'); put(P('B4', 'minuscola'), whoosh(.5, 500, 1800), 0.06, .4); put(c, clang(.6), 0.045, .3); m = P('B5', 'MOMENTO'); m2 = P('B5', 'MAGNETICO') - .04
put(m - .05, whoosh(.35, 500, 2600), 0.09, -.6); put(m + .22, boom(.6, 90, 45), 0.26); put(m2 - .02, whoosh(.35, 500, 2600), 0.09, .6); put(m2 + .24, boom(.7, 100, 48), 0.32); put(m2 + .25, chime(1318.5, 1.2), 0.045)
put(B['B6'][0] - .3, pop(500, 1300, .16), 0.1); put(P('B6', 'neutroni') - .15, whoosh(.8, 500, 1500), 0.06); put(B['B6'][1] + .1, pop(1000, 450, .14), 0.07, .4)
put(B['B7'][0] - .05, whoosh(.9, 1600, 350), 0.08)
for q in range(14): put(B['B7'][0] + .04 * q + rng.uniform(0, .02), pop(600 + 500 * rng.random(), 900 + 500 * rng.random(), .05), 0.03, rng.uniform(-.7, .7))
tuffo(P('B7', 'Ma') - .08, a=0.13); M = P('B7', 'magnete'); [put(M - .25, lp(noise(.9), 150) * np.sin(np.pi * tt(.9)) ** 1.2, 0.34, .7 * s) for s in (-1, 1)]; put(M + .6, boom(1.0, 70, 32), 0.42); hz = P('B7', 'ne') - .16 - M; x = tt(hz); put(M, fade((np.sin(2 * np.pi * 55 * x) + .6 * np.sin(2 * np.pi * 110.4 * x) + .25 * np.sin(2 * np.pi * 220 * x)) * (.75 + .25 * np.sin(2 * np.pi * 4.2 * x)), .5, .25), 0.075)   # v13: ronzio del magnete acceso, nella stanza
tuffo(P('B7', 'ne') - .16, a=0.13); put(P('B7', 'ne') + .3, boom(.9, 80, 34), 0.34); put(P('B7', 'ne') + .3, clang(.5), 0.04)
a, b = P('B7', 'decine'), P('B7', 'forte') + .1; n = 26
for q in range(n): put(a + (b - a) * (q / n) ** .8, tic(), 0.09); 
put(a, sweep(b - a, 300, 1200, .5), 0.03); put(b, boom(.7, 90, 45), 0.28); put(b, chime(1568, 1.0), 0.05); put(P('B7', 'quello') - .25, pop(500, 900), 0.08)
al = P('B7', 'allineare')
for q in range(7): put(al + .05 * q, chime(1046.5 * 2 ** (q / 6), .5), 0.022, rng.uniform(-.6, .6))
put(P('B7', 'Pochi'), pop(700, 1300), 0.09); b = P('B7', 'bastano')
[put(b + .035 * q, chime(f, 1.3), 0.034, -.4 + .2 * q) for q, f in enumerate((784, 988, 1175, 1568))]; put(b, boom(.7, 90, 45), 0.2)   # v13: i dorati si accendono
o = P('B8', "un'onda") - .1; oo = P('B8', 'capovolgere') + 1.35; w = sweep(oo - o, 240, 620, .8) * (1 + .5 * np.sin(2 * np.pi * 11 * tt(oo - o))[:len(sweep(oo - o, 240, 620, .8))]); pa = np.linspace(-.85, .85, len(w)); put(o, np.stack([w * np.cos((pa + 1) * np.pi / 4), w * np.sin((pa + 1) * np.pi / 4)], 1) * 1.4, 0.07)
put(P('B8', 'capovolgere') - .2, frullo(1.4, 300, 1100), 0.05); put(P('B9', 'tornano'), frullo(1.5, 1100, 330), 0.045)
# v13: radiolina: gracchia (B3), cerca la stazione e gracchia (B8), suona pulita (B9)
def gracchio(d, f0, f1): x = tt(d); return fade(bp(noise(d), 700, 3800) * (.35 + .65 * (rng.random(int(d * 40) + 1)[(x * 40).astype(int)] > .45)) * .55 + bp(np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(x)) * (1 + .25 * np.sin(2 * np.pi * 3 * x))) / SR), 500, 3500) * .30, .01, .05)
r = P('B3', 'come') - .05; put(r, pop(500, 1000), 0.07, -.4); put(r + .08, gracchio(.75, 900, 1300), 0.085, -.45)
r = P('B8', 'nella') - .05; put(r, pop(500, 1000), 0.07, -.4); put(r + .08, gracchio(P('B8', 'fa') - r - .05, 500, 2100), 0.075, -.45)
r = P('B9', 'trasmettendo') - .12; put(r, pop(500, 1000), 0.07, -.4); [put(r + .15 + .19 * q, lp(chime(f, .7), 3500), 0.05, -.45) for q, f in enumerate((1046.5, 1318.5, 1568, 1318.5, 1568, 2093))]
e = P('B9', 'tornano') + 1.15
while e < SW['segnale']: put(e, ping(1400 + 260 * rng.random(), .7), 0.028, rng.uniform(-.7, .7)); e += .21
tuffo(SW['segnale'], False); s = P('B9', 'corpo') - .1; q = 0
while s < P('B10', 'computer') - .4: put(s, ping(1568 if q % 2 else 1318, .9), 0.055, .4 * (-1) ** q); put(s, boom(.4, 70, 45), 0.10); s += .48; q += 1
for q, f in enumerate((523, 659, 784)): put(P('B10', 'tessuto') + .1 * q, sine(f, 1.1, (4, 7, 1.6)[q]), 0.035, -.3 + .3 * q)
a, b = P('B10', 'computer'), P('B10', 'disegna'); [put(a + (b - a) * q / 22, tic(), 0.07, .2) for q in range(22)]; put(b, sweep(1.1, 400, 1300, .6), 0.035); f0 = P('B10', 'fetta') - .1; put(f0 - .15, chime(1046.5, 1.1), 0.045)
for q in range(13): put(f0 + .05 + q * .08, tasto(), 0.12, -.5 + .08 * q); put(f0 + .05 + q * .08, sine(700 + 45 * q, .08, 30), 0.025)
# stanza: rumore vero della macchina
put(SW['stanza'] - .3, whoosh(.7, 1800, 400), 0.10); t = SW['stanza'] + .05; q = 0
while t < B['B11'][1] + .1: put(t, tun(), 0.36 if t < B['B11'][0] - .05 else 0.22 if t < P('B11', 'fastidioso', 0, True) else 0.10, .12 * (-1) ** q); t += 1 / 4.2; q += 1
put(P('B11', 'bobine') - .15, sweep(.6, 500, 1100, 1.), 0.04); a, b = P('B11', 'vibrano') - .05, B['B11'][1]; x = tt(b - a); put(a, lp(fade(np.sign(np.sin(2 * np.pi * 118 * x)) * (.6 + .4 * np.sin(2 * np.pi * 7 * x)), .1, .2), 900), 0.035)
for a, d in [(P('B12', 'raggi') - .1, .35), (P('B12', 'radioattività') - .05, .4)]: put(a, pop(600, 1200), 0.09); put(a + d, whoosh(.3, 3000, 800), 0.09); put(a + d + .3, boom(.35, 120, 60), 0.18)
og = P('B12', 'oggetti') - .15; at = P('B12', 'attira'); put(og, jingle(1.2), 0.07, .3); put(og, whoosh(at - og + .3, 300, 2600), 0.11)
for q, (dt, am) in enumerate([(0, 1), (.16, .6), (.3, .85), (.42, .4), (.52, .3)]): put(at + .05 + dt * .9, clang(am), 0.12, [.5, -.6, .4, -.2, -.4][q]); put(at + .05 + dt * .9, boom(.4, 110, 55), 0.18 * am)
d = P('B12', 'questo'); put(d, pop(500, 1000), 0.08); z = P('B13', 'NUCLEARE') - .12 - .2
for q in range(3): put(d + .5 + (z - d - .5) * (q + .10) / 3, pop(420, 640, .13), 0.10)   # v13: avviso, non «tutto ok»
# finale: atomi che escono dal tubo e formano la parola
h = P('B13', 'ma') - .05; put(h, whoosh(1.6, 300, 3200), 0.08)
for q in range(46): put(h + rng.uniform(0, 1.35), sine(rng.uniform(1500, 4800), .3, 14), 0.016, rng.uniform(-.8, .8))
l = P('B13', 'lì') + .1; put(l, boom(1.6, 80, 36), 0.34); [put(l + .06 * q, chime(f, 1.8), 0.036, -.3 + .2 * q) for q, f in enumerate((523, 659, 784, 1046.5))]
put(P('B13', 'fa', 1), boom(1.2, 70, 34), 0.24); se = P('B14', 'sapevi'); put(se, pop(600, 1200), 0.08, -.3); put(se + .12, pop(700, 1400), 0.08, .3); put(P('B14', 'commenti') - .05, pop(800, 1500), 0.09, .5); put(EXIT - .2, whoosh(1.2, 1400, 300), 0.06)
print('picco', round(20 * np.log10(np.abs(sfx).max()), 1)); sf.write('sfx.wav', np.clip(sfx, -1, 1), SR, subtype='PCM_24')
