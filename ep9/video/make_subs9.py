# Sottotitoli della puntata 9: testo effettivamente pronunciato (mandato dall'autore il 02/12/2026) sui tempi reali delle frasi
# (../audio/phrases.json, voce montata). Numeri in cifre; punteggiatura secondo la regola del canale; righe di 22 caratteri al massimo.
# Dentro le frasi lunghe le righe si dividono in proporzione ai caratteri, ripartendo dalle pause fra le parole (TAGLI).
import json, re
PH = json.load(open('../audio/phrases.json')); RAW = json.load(open('../audio/phrases_raw.json'))
TXT = [["Scommetto che", "le scorie nucleari", "te le immagini così"],            # B1 senza i punti esclamativi (richiesta dell'autore)
       ["E invece no."], ["I rifiuti di", "alto livello,", "cioè i più", "radioattivi,", "sono solidi:"],
       ["sono le pastiglie", "di uranio,", "dopo qualche anno", "passato nel reattore."],
       ["Ma cosa è cambiato", "là dentro,", "in quegli anni?"],
       ["Ogni fissione", "spacca un uranio", "in due frammenti.", "E quei frammenti", "restano lì,", "intrappolati", "nella pastiglia."],
       ["Sono nuclei", "instabili,", "e quindi radioattivi."],
       ["Ma attenzione:", "quella pastiglia", "usata è ancora", "per circa il 95%", "di uranio."], ["Solo il 4%", "sono frammenti,", "e circa l'1%", "è plutonio."],
       ["Appena uscita", "dal reattore", "è caldissima", "e molto radioattiva:"], ["per questo", "la mettono", "in una piscina."],
       ["Qualche metro", "d'acqua basta", "a fermare", "la radiazione."],
       ["Poi ci sono i rifiuti", "di medio", "e basso livello:", "guanti, tute, filtri,", "pezzi di impianti", "smontati."],
       ["Sono quasi tutto", "il volume", "delle scorie,", "ma solo il 5%", "della radioattività."],
       ["Ma quante", "se ne producono", "in totale?"],
       ["Se tutta", "l'elettricità", "che consumi", "in un anno", "venisse dal nucleare,", "produrresti scorie", "grandi come", "un mattone."],
       ["E quelle molto", "radioattive", "peserebbero", "circa 5 grammi:"], ["come un foglio", "di carta."],
       ["E in Italia?"],
       ["Le centrali", "sono spente", "da più di 35 anni,", "ma di rifiuti", "radioattivi", "ne produciamo ancora:", "con ospedali,", "industria e ricerca."],
       ["In tutto ne abbiamo", "circa 34.000", "metri cubi:"], ["più o meno come", "13 piscine olimpiche."],
       ["Ma quanto sono", "pericolose,", "e perché?"], ["Lo vediamo", "nella prossima", "puntata."],
       ["Hai qualche domanda?"], ["Fammela nei commenti!"]]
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
open('subs/ep9.ass', 'w').write(head + ev)
srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
open('subs/ep9.srt', 'w').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l) in enumerate(cues)))
print(len(cues), 'righe; più lunga:', max(len(l) for _, _, l in cues), 'caratteri')
