# Puntata 17 — sottotitoli impressi (regole del canale): una riga, 22 caratteri al massimo, Poppins, centro al 79,5%.
# Righe scelte per spezzare sulla punteggiatura e mai dopo un articolo o una preposizione. Tempi da audio/parole.json: con la voce si rifanno da soli.
import json, re, sys, os
sys.path.insert(0, '../audio'); from testo17 import TESTO
PAR = json.load(open('../audio/parole.json')); B = json.load(open('../audio/battute.json'))['B']
LEG = set("un una uno il lo la i gli le di a da in con su e ed ci si se lei come così ha è che circa sull' dai del sui sugli dalla alla al ai degli dei chi".split()); C = []
pul = lambda s: re.sub(r'[.,:;]+$', '', s.replace('«', '').replace('»', '')).strip()
for id, txt in TESTO:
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
    for k, (i, j) in enumerate(r): C.append([p[i][2], p[r[k + 1][0]][2] if k < len(r) - 1 and p[r[k + 1][0]][2] - p[j - 1][3] < 0.4 else p[j - 1][3] + 0.3, pul(' '.join(w[i:j]))])
C[0][0] = 0.0
ts = lambda t: '%d:%02d:%05.2f' % (t // 3600, t // 60 % 60, t % 60); srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
H = open('subs/stile.ass').read(); os.makedirs('subs', exist_ok=True)
open('subs/ep17.ass', 'w').write(H + ''.join('Dialogue: 0,%s,%s,S,,0,0,0,,{\\pos(540,1526)\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}%s\n' % (ts(a), ts(b), l) for a, b, l in C))
open('subs/ep17.srt', 'w').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l) in enumerate(C)))
print(' | '.join(l for _, _, l in C))
