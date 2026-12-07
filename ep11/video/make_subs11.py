# Sottotitoli della puntata 11: testo registrato (file dei tempi del registratore del 04/12/2026, 20 frasi dopo il taglio di
# «Il vetro è tornato qui» nella B11) sui tempi reali delle frasi (../audio/phrases.json, voce montata). Numeri in cifre;
# punteggiatura secondo la regola del canale; righe di 22 caratteri al massimo, ripartite dentro la frase in proporzione ai caratteri.
import json, re
PH = json.load(open('../audio/phrases.json'))
TXT = [["Questa lampadina", "si accende grazie", "alle scorie nucleari!"],
       ["E non sto scherzando:"], ["in Francia il 10%", "dell'elettricità", "nucleare arriva", "da materiale riciclato."],
       ["Una pastiglia usata", "è ancora 95% uranio", "e 1% plutonio."], ["I frammenti", "radioattivi", "sono solo il 4%."],
       ["In Francia,", "a La Hague,"], ["la tagliano,", "la sciolgono", "nell'acido", "e separano", "le tre parti."],
       ["Uranio e plutonio", "diventano", "combustibile nuovo,", "il MOX:"], ["in questo modo", "si recupera il 96%", "degli scarti."],
       ["Restano i frammenti:", "subiscono un processo", "che si chiama", "vitrificazione,", "ovvero vengono fusi", "nel vetro e poi chiusi", "in un cilindro", "d'acciaio."],
       ["Senza plutonio,", "il vetro torna", "a livelli", "di radioattività", "naturale", "dopo 10.000 anni."],
       ["Dopo qualche decennio", "a raffreddare,", "le scorie finiscono", "sotto terra."], ["In Finlandia", "ha appena avuto", "il via libera", "il primo deposito", "al mondo."],
       ["Ad oltre 400 metri", "di profondità,", "in una roccia stabile", "da quasi", "2 miliardi di anni."],
       ["E quelle italiane", "che fine hanno fatto?"], ["Le abbiamo già", "mandate a riciclare,", "in Francia", "e in Inghilterra."],
       ["Ma il deposito", "nazionale noi ancora", "non ce l'abbiamo."],
       ["Una domanda", "per te ora.", "Se tutta l'elettricità", "della tua vita", "fosse fatta solo", "col nucleare,", "quanto vetro", "resterebbe?", "Un bicchiere,", "un secchio", "o una vasca?"],
       ["Rispondi", "nei commenti!"], ["E seguimi:", "nel prossimo video,", "parliamo di Chernobyl."]]
assert len(TXT) == len(PH), (len(TXT), len(PH))
TXT = [[re.sub(r'[.,:;]+$', '', l.replace('«', '').replace('»', '')).strip() for l in lines] for lines in TXT]
assert all(len(l) <= 22 for ls in TXT for l in ls), [l for ls in TXT for l in ls if len(l) > 22]
def ts(t): h = int(t // 3600); m = int(t // 60) % 60; return '%d:%02d:%05.2f' % (h, m, t % 60)
cues = []
for (s, e), lines in zip(PH, TXT):
    w = [len(l) + 3 for l in lines]; tot = sum(w); t = s - 0.05
    for l, q in zip(lines, w):
        d = (e - s) * q / tot; cues.append([t, t + d, l]); t += d
    cues[-1][1] = e + 0.25
for a, b in zip(cues, cues[1:]): a[1] = min(a[1], b[0])
cues[0][0] = 0.0   # gancio: il primo sottotitolo c'è già nel primo fotogramma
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
open('subs/ep11.ass', 'w').write(head + ev)
srt = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
open('subs/ep11.srt', 'w').write(''.join('%d\n%s --> %s\n%s\n\n' % (i + 1, srt(a), srt(b), l) for i, (a, b, l) in enumerate(cues)))
print(len(cues), 'righe; più lunga:', max(len(l) for _, _, l in cues), 'caratteri')
