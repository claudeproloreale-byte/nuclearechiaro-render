# Puntata 22 — sottotitoli impressi (regole del canale): una riga, 22 caratteri al massimo, Poppins, centro al 79,5%.
# Le parole dei politici sono in giallo. Righe scelte per spezzare sulla punteggiatura e mai dopo un articolo o una preposizione. Tempi da audio/parole.json: con la voce si rifanno da soli.
import json, re, sys, os
sys.path.insert(0, '../audio'); from testo22 import TESTO, CLIP
PAR = json.load(open('../audio/parole.json')); CL = json.load(open('../audio/battute.json'))['C']; PC = json.load(open('../audio/parole_clip.json'))
for c in CLIP: PAR += [[c[0], q, round(a - c[3] + CL[c[0]][0], 3), round(b - c[3] + CL[c[0]][0], 3)] for q, a, b in PC[c[0]]]
SEQ = sorted(TESTO + [(c[0], c[5]) for c in CLIP], key=lambda x: [p[2] for p in PAR if p[0] == x[0]][0])   # battute e clip in ordine di tempo
LEG = set("un una uno il lo la i gli le di a da in con su e ed ci si se lei come così ha è che circa sull' dai del sui sugli dalla alla al ai degli dei chi".split()); C = []
pul = lambda s: re.sub(r'[.,:;]+$', '', s.replace('«', '').replace('»', '')).strip()
for id, txt in SEQ:
    w = txt.split(); p = [q for q in PAR if q[0] == id]; assert len(w) == len(p), id
    n = len(w); best = [0] + [None]*n; frm = [0]*(n + 1)
    for j in range(1, n + 1):
        for i in range(j):
            l = ' '.join(w[i:j])
            if len(pul(l)) > 22 or best[i] is None: continue
            c = best[i] + 60 + (22 - len(l))**2*0.35 + (170 if j < n and w[j - 1].lower() in LEG else 0) + sum(220 if x[-1] in '.?!:' else 45 for x in w[i:j - 1] if x[-1] in '.?!:,') + (60 if j - i == 1 and len(l) < 7 else 0)
            if best[j] is None or c < best[j]: best[j], frm[j] = c, i
    j = n; r = []
    while j: r.append((frm[j], j)); j = frm[j]
    r = r[::-1]
    for k, (i, j) in enumerate(r): C.append([p[i][2], p[r[k + 1][0]][2] if k < len(r) - 1 and p[r[k + 1][0]][2] - p[j - 1][3] < 0.4 else p[j - 1][3] + 0.3, pul(' '.join(w[i:j])), id[0] == 'c'])
C[0][0] = 0.0
for p, q in zip(C, C[1:]): p[1] = min(p[1], q[0])
ts = lambda t: '%d:%02d:%05.2f' % (t // 3600, t // 60 % 60, t % 60); srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
H = open('subs/stile.ass').read(); os.makedirs('subs', exist_ok=True)
open('subs/ep22.ass', 'w').write(H + ''.join('Dialogue: 0,%s,%s,S,,0,0,0,,{\\pos(540,1526)%s}%s\n' % (ts(a), ts(b), '\\1c&H5CE0FF&' if y else '', l) for a, b, l, y in C))
open('subs/ep22.srt', 'w').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l, y) in enumerate(C)))
print(' | '.join(l for _, _, l, _ in C))
