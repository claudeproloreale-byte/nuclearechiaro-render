# Sottotitoli impressi (regole del canale): una riga, 22 caratteri al massimo, Poppins, centro al 79,5%. Da «Post 16/video/make_subs16.py».
import json, re, sys
LEG = set("2 un una uno il lo la i gli le di a da in con su e ed ci si se era è che circa dei del alla dalla della dello nella non ha l'ha per ma fa va dal al nel più li come fuori bolliva l'uranio uranio".split()); pul = lambda s: re.sub(r'[.,:;]+$', '', s).strip(); sys.path.insert(0, '../audio'); from testi import TESTI
ts = lambda t: '%d:%02d:%05.2f' % (t // 3600, t // 60 % 60, t % 60); srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000); H = open('subs/stile.ass', encoding='utf-8').read()
for ep in sys.argv[1:] or TESTI:
    PAR, C = json.load(open(f'../audio/tempi_{ep}.json', encoding='utf-8'))['P'], []
    for b in TESTI[ep]:
        w = b[1].split(); p = [q for q in PAR if q[0] == b[0]]; assert len(w) == len(p); n = len(w); best = [0] + [None] * n; frm = [0] * (n + 1)
        for j in range(1, n + 1):
            for i in range(j):
                l = ' '.join(w[i:j])
                if len(pul(l)) > 22 or best[i] is None: continue
                c = best[i] + 60 + (22 - len(l)) ** 2 * 0.35 + (160 if j < n and w[j - 1].lower() in LEG else 0) + sum(220 if x[-1] in '.?!:' else 45 for x in w[i:j - 1] if x[-1] in '.?!:,') + (60 if j - i == 1 and len(l) < 7 else 0)
                if best[j] is None or c < best[j]: best[j], frm[j] = c, i
        j, r = n, []
        while j: r.append((frm[j], j)); j = frm[j]
        r = r[::-1]
        for k, (i, j) in enumerate(r): C.append([p[i][2], p[r[k + 1][0]][2] if k < len(r) - 1 and p[r[k + 1][0]][2] - p[j - 1][3] < 0.4 else p[j - 1][3] + 0.3, pul(' '.join(w[i:j]))])
    C[0][0] = 0.0; open(f'subs/{ep}.ass', 'w', encoding='utf-8').write(H + ''.join('Dialogue: 0,%s,%s,S,,0,0,0,,{\\pos(540,1526)\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}%s\n' % (ts(a), ts(b), l) for a, b, l in C)); open(f'subs/{ep}.srt', 'w', encoding='utf-8').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l) in enumerate(C))); print(ep, ' | '.join(l for _, _, l in C))
