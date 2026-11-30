# Sottotitoli della puntata 8: testo effettivamente pronunciato (confermato dall'autore il 29/11/2026) sui tempi reali delle frasi
# (../audio/phrases.json, voce montata). Numeri in cifre; punteggiatura secondo la regola del canale; righe di 22 caratteri al massimo.
# Dentro le frasi lunghe le righe si dividono in proporzione ai caratteri, ripartendo dalle pause fra le parole (TAGLI).
import json, re
PH = json.load(open('../audio/phrases.json')); RAW = json.load(open('../audio/phrases_raw.json'))
TXT = [["Questo NON È FUMO!"],
       ["La nuvola bianca", "che esce fuori", "da una centrale", "nucleare è acqua."], ["La stessa che esce", "dalla pentola", "quando cuoci la pasta."],
       ["Ma perché", "una centrale deve", "buttare fuori tutto", "questo calore?"],
       ["Il reattore", "scalda l'acqua,"], ["il vapore fa girare", "la turbina,"], ["ma solo circa", "un terzo del calore", "diventa elettricità."],
       ["Il resto va tolto:"], ["lo chiede la fisica,", "e vale per tutte", "le centrali a vapore,", "anche a carbone", "e a gas."],
       ["Dopo la turbina", "il vapore deve", "tornare acqua:"], ["succede", "nel condensatore,"], ["raffreddato da", "un terzo circuito."],
       ["I circuiti", "sono separati:"], ["l'acqua del reattore", "non incontra mai", "quella che va fuori."],
       ["Vicino al mare", "o a un grande fiume,", "l'acqua si prende", "fresca e si", "restituisce", "un po' più tiepida."],
       ["Le torri", "di raffreddamento", "servono dove", "l'acqua è poca."], ["Tre quarti", "delle centrali", "nucleari non le", "hanno nemmeno."],
       ["Dentro la torre,"], ["l'acqua cade", "a pioggia"], ["e una piccola", "parte evapora,"], ["l'aria invece", "entra dal basso"], ["e sale, portando", "via il calore."],
       ["Uscendo dalla torre,", "il vapore incontra", "l'aria fredda"], ["e si trasforma", "in piccole goccioline."], ["Queste formano", "la nuvola bianca."], ["Come il tuo", "fiato d'inverno."],
       ["Il resto dell'acqua,", "ormai fresca,"], ["torna al condensatore."],
       ["Quindi quella nuvola", "non è inquinamento:"], ["è acqua che", "sale in cielo."],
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
open('subs/ep8.ass', 'w').write(head + ev)
srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
open('subs/ep8.srt', 'w').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l) in enumerate(cues)))
print(len(cues), 'righe; più lunga:', max(len(l) for _, _, l in cues), 'caratteri')
