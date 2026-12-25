# Voyager 1, la sonda nucleare

Tutto il necessario per rifare il video (1080×1920, 30 fps, circa 68 secondi) con la tua voce. Non contiene nessuna voce sintetizzata.

## Strada A: con un programma di montaggio (la più semplice)
1. Apri `video_senza_voce.mp4`: è il video finito con musica ed effetti, senza voce e senza sottotitoli.
2. Registra le battute di `TESTO_DA_REGISTRARE.md` e mettile sopra. `video/subs/voyager2.srt` indica quando inizia e finisce ogni frase.
3. Se vuoi regolare i volumi, togli l'audio del video e usa i file separati in `suoni/`.

Limite: animazioni e labiale della mascotte seguono tempi provvisori, quindi devi leggere a quel ritmo.

## Strada B: il video si riadatta alla tua voce
Tempi delle animazioni, effetti, sottotitoli e labiale vengono ricalcolati sulle tue parole.

### Installare (una volta sola)
Servono Python 3.10 o più recente, Node.js 18 o più recente e ffmpeg (con libass per i sottotitoli impressi). Poi, dalla cartella di questo pacchetto:
```
python -m pip install -r requirements.txt
cd video
npm install
npx playwright install chromium
cd ..
```
Su Mac e Linux il comando può chiamarsi `python3`.

### Fare il video
1. Registra 12 file, uno per battuta, e mettili in `registrazioni/` con i nomi `b1`, `b2`... (wav, m4a, mp3 o flac). Il silenzio all'inizio e alla fine viene tagliato da solo.
2. `python crea.py --bozza` fa una versione a metà risoluzione, più rapida, per controllare. La prima volta scarica il modello che riconosce le parole (circa 1,6 GB).
3. `python crea.py` fa il video definitivo, in `uscita/`, con e senza sottotitoli.

Il rendering definitivo può richiedere 15–30 minuti o più: dipende dal processore. Se lo interrompi riparte da dove era arrivato. Con `python crea.py --help` vedi tutte le opzioni.

- Se una battuta viene segnalata come **diversa dal testo**, riascoltala oppure correggi `audio/testi.py`.
- Se compare **«parola non trovata»**, manca una parola-chiave di `TESTO_DA_REGISTRARE.md`.
- Se la voce è **già equalizzata e compressa da te**, imposta la variabile d'ambiente `FILTRI=0` prima di lanciare `crea.py`.

## Cosa c'è dentro
| Cartella o file | Contenuto |
|---|---|
| `video_senza_voce.mp4` | Video finito con musica ed effetti |
| `suoni/musica.wav`, `suoni/effetti.wav` | Le due tracce separate, sincronizzate con quel video; `musica_ed_effetti.wav` è la somma |
| `suoni/effetti_singoli/` | Ogni effetto come file a sé, a volume uniforme; `suoni/elenco_effetti.csv` dice a che secondo parte (tempi provvisori) |
| `audio/` | Testo, montaggio della voce, sintesi di musica ed effetti, mix |
| `video/reale/voyager2.js` | Le scene e le scritte del video |
| `video/dati/ph/` | Materiali, modelli 3D e cieli |
| `comune/` | Mascotte e libreria del canale |
| `pubblicazione/` | Copertina e descrizione |

`python crea.py` riscrive le tre tracce in `suoni/` con i tempi della tua voce; gli effetti singoli e l'elenco restano quelli provvisori.

## Da sapere
- Provato su Linux. Su Windows e Mac dovrebbe funzionare allo stesso modo, ma non è stato provato.
- Licenze poetiche: La foto della Terra del 1990 è ricostruita; le spie verdi sugli strumenti e il chiarore rosso dei generatori non esistono; le incisioni del disco sono semplificate. La frase «a dicembre è tornata a mandarci dati» si riferisce a dicembre 2026: se registri molto più avanti, cambiala.
- La descrizione in `pubblicazione/` non parla di voce artificiale, perché la voce sarà la tua.

## Licenze
- Musica ed effetti: sintetizzati dal codice, nessun campione esterno.
- Materiali, modelli e cieli: Poly Haven, CC0.
- Texture della Terra: Solar System Scope, **CC BY 4.0: va citata** (nella descrizione c’è già).
- Carattere Poppins: SIL Open Font License. three.js: MIT. Whisper, usato solo per i tempi: MIT.
