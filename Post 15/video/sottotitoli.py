# Puntata 15, v8 — sottotitoli: una riga, 20 caratteri al massimo, Poppins bianco con contorno blu notte (regole del canale); in più la
# parola che si sta dicendo è ambra. Le righe non scavalcano mai la fine di una frase. Uscite: subs/ep15.ass e subs/ep15.srt
import json, re, os
V = json.load(open('../audio/voce.json')); MAXC = 20
from PIL import ImageFont
fnt = ImageFont.truetype('fonts/Poppins-Bold.ttf', 90)
righe = []
# v13: a capo obbligati dopo queste parole. B1: «NUCLEARE» sta da sola e non si legge prima che sia detta; B7: la riga non scavalca il cambio di scena
STACCO = {'B1': ('fatto', 'risonanza,', 'sei', 'dentro', 'macchina'), 'B7': ('Terra,',)}
for n in V['B']:
    ws = [p for p in V['PAR'] if p[0] == n and not (n == 'B5' and p[1].strip('.').isupper())]; fr = []; cur = []
    for w in ws:
        cur.append(w)
        if re.search(r'[.:!?]$', w[1]): fr.append(cur); cur = []
    if cur: fr.append(cur)
    for f in fr:
        L = lambda i, j: len(' '.join(w[1] for w in f[i:j]).rstrip('.,:')); m = len(f); best = [0.0] + [1e18] * m; pr = [0] * (m + 1)
        for j in range(1, m + 1):
            for i in range(j):
                l, d = L(i, j), f[j - 1][3] - f[i][2]
                if j - i > 1 and any(w[1] in STACCO.get(n, ()) for w in f[i:j - 1]): continue   # v13: la parola non si legge prima che sia detta
                if (l > MAXC or fnt.getlength(' '.join(w[1] for w in f[i:j]).rstrip('.,:')) > 985) and j - i > 1: continue
                c = (MAXC - l) ** 2 * 0.6 + (420 * (0.62 - d) if d < 0.62 else 0) + 30
                if j < m and f[j - 1][1].endswith(','): c -= 60                       # meglio andare a capo dopo una virgola
                if j < m and any(w[1].endswith(',') for w in f[i:j - 1]): c += 190
                if j < m and re.sub(r'\W', '', f[j - 1][1].lower()) in ('il', 'la', 'i', 'gli', 'le', 'un', 'una', 'di', 'del', 'della', 'dei', 'che', 'è', 'e', 'a', 'al', 'ai', 'da', 'in', 'con', 'come', 'ma', 'ti', 'ne', 'più', 'per', 'tuo', 'tuoi', 'suo', 'non', 'negli', 'nei', 'sei', 'o', 'fa'): c += 70   # non lasciare articoli e preposizioni appesi
                if best[i] + c < best[j]: best[j], pr[j] = best[i] + c, i
        out = []; j = m
        while j: out.append(f[pr[j]:j]); j = pr[j]
        righe += out[::-1]
pul = lambda s: re.sub(r'[.,:;]+$', '', s)
ts = lambda t: '%d:%02d:%05.2f' % (t // 3600, t // 60 % 60, t % 60); st = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
ev, sr = '', ''
for k, r in enumerate(righe):
    a = max(0, r[0][2] - 0.03); z = r[-1][3] + 0.22; z = min(z, righe[k + 1][0][2] - 0.03) if k + 1 < len(righe) else z
    if k + 1 < len(righe) and righe[k + 1][0][2] - r[-1][3] < 0.25: z = righe[k + 1][0][2] - 0.03
    T = [pul(w[1]) if q == len(r) - 1 else w[1] for q, w in enumerate(r)]
    for q, w in enumerate(r):
        s0 = a if q == 0 else w[2] - 0.03; s1 = r[q + 1][2] - 0.03 if q + 1 < len(r) else z
        if s1 - s0 < 0.02: continue
        tx = ' '.join('{\\c&H3DC5FF&}%s{\\c&HFFFFFF&}' % x if i == q else x for i, x in enumerate(T)); pop = '\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)' if q == 0 else ''
        ev += 'Dialogue: 0,%s,%s,S,,0,0,0,,{\\pos(540,1526)%s}%s\n' % (ts(s0), ts(s1), pop, tx)
    sr += '%d\n%s --> %s\n%s\n\n' % (k + 1, st(a), st(z), ' '.join(T)); print('%6.2f %5.2f  %s' % (a, z - a, ' '.join(T)))
os.makedirs('subs', exist_ok=True)
open('subs/ep15.ass', 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: S,Poppins,90,&H00FFFFFF,&H00FFFFFF,&H004A1C0C,&H804A1C0C,-1,0,0,0,100,100,0,0,1,8,3,5,20,20,40,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + ev)
open('subs/ep15.srt', 'w').write(sr)
print(sorted((round(fnt.getlength(' '.join(w[1] for w in r))), ' '.join(w[1] for w in r)) for r in righe)[-3:], len(righe))
