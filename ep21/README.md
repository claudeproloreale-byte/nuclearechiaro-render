# Puntata 21 — Voyager 1, la sonda nucleare

> **Stato al 25/12/2026: animazione pronta (v1), manca la voce dell'autore.** Nel codice l'identificativo resta `voyager2`. Usa la libreria `comune/` del repository, che deve stare accanto a `ep21/`.
> Dopo la registrazione: `python crea.py` (vedi sotto), poi archivio in `Post 21/` a puntata pubblicata.

## Revisione del 25/12/2026
- Pastiglia di plutonio: sembrava una fiamma, con disegni a specchio e archi netti; ora è una ceramica rovente (regola del canale: calore senza fiamme).
- «Plutonio 238» era scritto sopra l'antenna bianca: spostato più in basso.
- «meno della metà» arrivava quasi ai bordi e compariva di colpo: più piccolo e con una dissolvenza.
- Frullatore: i pezzetti di frutta uscivano dal vetro.
- Mix con la voce a **−14 LUFS** come la puntata 16 (voce +2 dB, musica ed effetti come prima), e respiri fra le parole tolti da soli (`togli_respiri` in `audio/voce.py`).
- `crea.py` rifà un segmento anche quando cambiano `scene/` o `comune/`, così non restano tratti vecchi nel video.

Dati ricontrollati il 25/12/2026: un giorno luce raggiunto il 18/11/2026; guasto dal 14/11, dati scientifici di nuovo ricevuti il 19/12; 2 strumenti accesi (magnetometro e onde di plasma); 470 W alla partenza, oggi meno della metà. **Prima di registrare ricontrollare B3 e B10**: «a novembre» e «a dicembre» valgono finché il video esce fra fine dicembre e gennaio, e gli strumenti accesi possono cambiare.

## Rendering su GitHub
Workflow `Rendering`: `dir` = `ep21/video`, `page` = `lungo2.html?ep=voyager2`, `seconds` = `67.5667` (cambia con la voce: è `END` in `audio/tempi_voyager2.json`), `tag` = `ep21_v1`. Il video muto finisce nel ramo `render-<tag>`; audio e sottotitoli si aggiungono come in `crea.py`.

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
| `../comune/` | Mascotte e libreria del canale (in comune fra le puntate) |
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
