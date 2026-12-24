# Puntata 16 — testo e tempi. Finché non c'è la voce, i tempi delle parole sono stimati a sillabe (4,9 al secondo, pausa 0,85 s).
# Quando arriva la registrazione basta riscrivere battute.json e parole.json con i tempi veri: tutte le scene si agganciano
# alle parole con P('b5', 'goccia') e si spostano da sole.
import re, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
TESTO = [   # testo registrato il 24/12/2026 (b4, b5, b6, b8 modificate dall'autore)
 ('b1', "Come si spacca un atomo l'hanno capito la vigilia di Natale. Nella neve."),
 ('b2', "Svezia, 1938. Lise Meitner, fisica in fuga dai nazisti, riceve una lettera assurda."),
 ('b3', "Un collega ha sparato neutroni sull'uranio, e ci ha trovato il bario: un atomo grande circa la metà."),
 ('b4', "Impossibile! Così esce a pensarci con il nipote, anche lui fisico."),
 ('b5', "E se il nucleo fosse come una goccia? Un neutrone la fa tremare, allungare, e alla fine spaccare in due!"),
 ('b6', "Fanno i conti seduti su un tronco: esce un'energia enorme. Ecco la fissione nucleare."),
 ('b7', "Oggi quell'idea accende milioni di alberi di Natale."),
 ('b8', "Seguimi per altre verità sul nucleare e Buon Natale!"),
]
LETTO = {'1938': 'mille nove cento trent otto'}
VEL, PB, PF, INIZIO = 4.9, 0.85, 0.32, 0.2      # sillabe/s, pausa fra battute, pausa dopo . ? ! :, inizio
def sill(p): return max(1, len(re.findall(r"[aeiouàèéìòù]+", LETTO.get(re.sub(r'\W', '', p), p).lower())))
if __name__ == '__main__':
    t, B, W = INIZIO, {}, []
    for i, (id, txt) in enumerate(TESTO):
        a = t; ps = txt.split()
        for k, p in enumerate(ps):
            d = sill(p) / VEL; W.append([id, re.sub(r"[.,:!?]", '', p), round(t, 3), round(t + d, 3)]); t += d
            if k < len(ps) - 1: t += PF if p[-1] in '.?!:' else (0.14 if p[-1] == ',' else 0)
        B[id] = [round(a, 3), round(t, 3)]; t += PB if i < len(TESTO) - 1 else 0
    EXIT = round(t + 0.6, 3); END = round(t + 2.3, 3)
    json.dump({'B': B, 'EXIT': EXIT, 'END': END}, open(f'{HERE}/battute.json', 'w'), indent=1)
    json.dump(W, open(f'{HERE}/parole.json', 'w'), ensure_ascii=False)
    open(f'{HERE}/../video/voce16.js', 'w').write('// generato da audio/testo16.py (o dai tempi della voce)\n' + f'export const BATTUTE = {json.dumps(B)};\nexport const PAROLE = {json.dumps(W, ensure_ascii=False)};\nexport const EXIT = {EXIT}, END = {END};\n')
    for k, v in B.items(): print(k, v, round(v[1] - v[0], 1))
    print('EXIT', EXIT, 'END', END)
