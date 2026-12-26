# Puntata 17 — testo e tempi. Finché non c'è la voce, i tempi delle parole sono stimati a sillabe (4,9 al secondo, pausa 0,85 s).
# Quando arriva la registrazione basta riscrivere battute.json e parole.json con i tempi veri (come Post 16/audio/voce16.py):
# scene, musica, effetti e sottotitoli si agganciano alle parole con P('b5', 'Chernobyl') e si spostano da soli.
import re, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
TESTO = [
 ('b1', "L'Italia era terza al mondo nel nucleare!"),
 ('b2', "Negli anni 60, davanti a noi, solo Regno Unito e Stati Uniti."),
 ('b3', "Latina, Garigliano, Trino: tre centrali accese in due anni."),
 ('b4', "Poi un piano enorme: altre 20 centrali. Se ne accende una sola, Caorso."),
 ('b5', "Ma nel 1986 esplode Chernobyl."),
 ('b6', "L'anno dopo si vota. Tre quesiti, e il sì vince con oltre il 70%."),
 ('b7', "Ma nessuno chiedeva di chiudere le centrali! Si votava su dove farle, sui soldi ai Comuni e sui progetti all'estero."),
 ('b8', "È la politica a dire basta. Nel 1990 chiudono le ultime due."),
 ('b9', "Vent'anni dopo ci riproviamo. Ma arriva Fukushima, e si rivota: 94% contro."),
 ('b10', "Intanto il 15% della nostra elettricità arriva dall'estero. Molta dalla Francia: nucleare, per due terzi."),
 ('b11', "E oggi? C'è una legge per tornare al nucleare. Ma nessuna centrale, e nessun luogo scelto."),
 ('b12', "Tu nel 1987 c'eri? E oggi cosa voteresti? Scrivimelo nei commenti!"),
]
LETTO = {'1966': 'mille nove cento sessanta sei', '1975': 'mille nove cento settanta cinque', '1986': 'mille nove cento ottanta sei', '1987': 'mille nove cento ottanta sette',
         '1990': 'mille nove cento novanta', '2011': 'due mila undici', '60': 'sessanta', '20': 'venti', '26': 'venti sei', '70': 'settanta per cento', '94': 'novanta quattro per cento', '15': 'quindici per cento'}
VEL, PB, PF, INIZIO = 4.9, 0.85, 0.32, 0.25      # sillabe/s, pausa fra battute, pausa dopo . ? ! :, inizio
PAUSE = {'b5': 1.0, 'b8': 1.0}                  # pause più lunghe DOPO queste battute
def sill(p): return max(1, len(re.findall(r"[aeiouàèéìòù]+", LETTO.get(re.sub(r'\W', '', p), p).lower())))
if __name__ == '__main__':
    t, B, W = INIZIO, {}, []
    for i, (id, txt) in enumerate(TESTO):
        a = t; ps = txt.split()
        for k, p in enumerate(ps):
            d = sill(p) / VEL; W.append([id, re.sub(r"[.,:!?%]", '', p), round(t, 3), round(t + d, 3)]); t += d
            if k < len(ps) - 1: t += PF if p[-1] in '.?!:' else (0.14 if p[-1] == ',' else 0)
        B[id] = [round(a, 3), round(t, 3)]; t += PAUSE.get(id, PB) if i < len(TESTO) - 1 else 0
    EXIT = round(t + 0.6, 3); END = round(t + 2.3, 3)
    json.dump({'B': B, 'EXIT': EXIT, 'END': END}, open(f'{HERE}/battute.json', 'w'), indent=1)
    json.dump(W, open(f'{HERE}/parole.json', 'w'), ensure_ascii=False)
    open(f'{HERE}/../video/voce17.js', 'w').write('// generato da audio/testo17.py (tempi stimati, senza voce)\n' + f'export const BATTUTE = {json.dumps(B)};\nexport const PAROLE = {json.dumps(W, ensure_ascii=False)};\nexport const EXIT = {EXIT}, END = {END};\n')
    for k, v in B.items(): print(k, v, round(v[1] - v[0], 1))
    print('EXIT', EXIT, 'END', END)
