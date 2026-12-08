# Sottotitoli della puntata 10: testo registrato (audio/p10-tempi.json del registratore, seconda registrazione del 04/12/2026, 19 frasi)
# sui tempi reali delle frasi (../audio/phrases.json, voce montata). Numeri in cifre; punteggiatura secondo la regola del canale;
# righe di 22 caratteri al massimo, ripartite dentro la frase in proporzione ai caratteri.
import json, re
PH = json.load(open('../audio/phrases.json')); RAW = json.load(open('../audio/phrases_raw.json'))
TXT = [["Il tuo DNA", "si rompe", "miliardi di volte", "ogni secondo"],      # B1 senza il punto finale (gancio, come la puntata 9)
       ["Eppure", "stai benissimo:"], ["le tue cellule", "lo riparano", "di continuo."],
       ["Ma allora perché", "le radiazioni", "possono fare male?"],
       ["Una radiazione", "è come un proiettile", "minuscolo:", "ogni tanto colpisce", "il DNA e lo spezza.", "Se i colpi", "sono pochi,", "la cellula lo ripara,", "come fa ogni giorno."],
       ["Ma se i colpi", "sono tantissimi,", "tutti insieme,", "le riparazioni", "non fanno in tempo."],
       ["Sopra i 1000", "millisievert,", "che è l'equivalente", "di 120 TAC", "o 30.000 radiografie,", "ci si ammala", "in qualche giorno."],
       ["Con dosi più basse", "invece il pericolo", "è un altro:", "una riparazione", "sbagliata,", "che anni dopo", "può diventare", "un tumore."],
       ["Ma sotto i 100", "millisievert", "gli studi", "non vedono più", "tumori del normale."], ["Per prudenza, però,", "si assume comunque", "un piccolo rischio."],
       ["E le scorie?"], ["Appena uscite", "dal reattore", "sono pericolosissime:"],
       ["a un metro,", "senza protezioni,", "una dose mortale", "arriva", "in pochi secondi."],
       ["Per questo", "contano due cose:", "la distanza", "e lo schermo."], ["Acqua, cemento", "o acciaio."],
       ["La buona notizia", "però, è che", "i frammenti", "più radioattivi", "decadono in fretta:", "dopo 40 anni", "la radioattività", "è già mille volte", "più bassa."],
       ["Indovinello per voi:"], ["cosa dà", "più radiazioni", "una TAC,", "o vivere 100 anni", "accanto", "a una centrale?"],
       ["Scrivi la tua", "risposta", "nei commenti!"]]
assert len(TXT) == len(PH)
TAGLI = {}
TXT = [[re.sub(r'[.,:;]+$', '', l.replace('«', '').replace('»', '')).strip() for l in lines] for lines in TXT]
assert all(len(l) <= 22 for ls in TXT for l in ls), [l for ls in TXT for l in ls if len(l) > 22]
def ts(t): h = int(t // 3600); m = int(t // 60) % 60; return '%d:%02d:%05.2f' % (h, m, t % 60)
cues = []
for k, ((s, e), lines) in enumerate(zip(PH, TXT)):
    cut = [(0, s)] + [(i, s + raw - RAW[k][0]) for i, raw in TAGLI.get(k, [])] + [(len(lines), e)]
    for (i0, t0), (i1, t1) in zip(cut, cut[1:]):
        part = lines[i0:i1]; w = [len(l) + 3 for l in part]; tot = sum(w); t = t0 - 0.05
        for l, q in zip(part, w):
            d = (t1 - t0) * q / tot; cues.append([t, t + d, l]); t += d
    cues[-1][1] = e + 0.25
for a, b in zip(cues, cues[1:]): a[1] = min(a[1], b[0])
cues[0][0] = 0.0   # gancio: il primo sottotitolo c'è già nel primo fotogramma (è quello che appare nel feed)
Y = 1526  # 79,5% dell'altezza
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,Poppins,112,&H00FFFFFF,&H00FFFFFF,&H004A1C0C,&H804A1C0C,-1,0,0,0,100,100,0,0,1,9,3,5,40,40,40,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = ''.join('Dialogue: 0,%s,%s,S,,0,0,0,,{\\pos(540,%d)\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}%s\n' % (ts(a), ts(b), Y, l) for a, b, l in cues)
open('subs/ep10.ass', 'w').write(head + ev)
srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
open('subs/ep10.srt', 'w').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l) in enumerate(cues)))
print(len(cues), 'righe; più lunga:', max(len(l) for _, _, l in cues), 'caratteri')
