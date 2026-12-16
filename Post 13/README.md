# Post 13 — "Chernobyl, parte 2: e dopo?" (copertina: CHERNOBYL / CONSEGUENZE)

Tredicesimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Pubblicato il 13/12/2026.
Verticale 1080×1920, 30 fps, 100,04 s (3002 fotogrammi), voce dell'autore, musica grave ed effetti originali sintetizzati via codice, sottotitoli impressi.
Argomento: cosa succede dopo l'esplosione del reattore 4. Il 28 aprile 1986 a Forsmark (Svezia, circa 1.200 km) gli operai risultano contaminati e la radioattività arriva da sud-est; la sera la TV sovietica dà la notizia in una ventina di secondi; gli elicotteri sganciano circa 5.000 tonnellate di sabbia, argilla, piombo e boro; i liquidatori buttano giù a mano la grafite dal tetto del blocco 3 a turni brevissimi; il sarcofago e oggi il Nuovo confinamento sicuro; la zona di 30 km evacuata (oltre 100.000 persone); la nube sull'Europa, la pioggia, l'erba, il latte e le verdure; in Italia dal 30 aprile, con il massimo il 1° maggio; 30 vittime dirette, i tumori alla tiroide nei bambini di allora, il danno più grande secondo l'ONU: la paura. Chiude con una domanda al pubblico, senza annuncio della puntata successiva.

In questa cartella c'è tutto per ricreare il video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come le puntate 6–12 usa la libreria `comune/` nella radice del repository, quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (14 versioni nell'app più il finale) è nella cartella `ep13/`; lo storico completo è in `STORICO.md`. Scaletta, revisioni e note sono passati dall'app di produzione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video (`nuclearechiaro_ep13_sottotitoli.mp4`, quello pubblicato con i sottotitoli; `nuclearechiaro_ep13.mp4` senza), sottotitoli `ep13.srt`, copertina `copertina_ep13.jpg`. **I video qui sono ricodificati per l'archivio** (CRF 21, circa 2,6 Mbit/s, 33 MB): il file pubblicato (CRF 20, circa 74 MB) si rifà con `video/assemble.sh` |
| `sorgenti/` | Le registrazioni dell'autore già passate in Adobe Podcast Enhance: `p13-voce-enhanced-v2.mp3` (la voce, 14 battute) e `B9 sull erba nel latte v13e enhanced v2.mp3` (il pezzo «sull'erba, nel latte», sistemato dall'autore, che sostituisce 53,9–61,2 s della voce) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix13.wav` (traccia finale). `phrases_raw.json` (le 19 frasi nella registrazione), `phrases.json` (dopo il montaggio), `confini.json` (confini di parola usati da `allinea13.py`), `warp13.json` (tempi della scaletta → tempi reali), `righe13.json` (righe dei sottotitoli allineate alla voce), `battute.json`, `registratore.json` (i tempi del registratore dell'app). `sfshim.py` sostituisce `soundfile` (scipy) |
| `video/` | Animazione (`ep13.html` + `ep13.js` + `scene/`, three.js), tempi (`tempi.js`, con la tabella `WARP` e `vecchio(t)`), rendering (`run_render.sh`), unione (`assemble.sh`), sottotitoli (`make_subs13.py` → `subs/`), copertina (`make_cover13.py`, con lo sfondo usato `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram, TikTok e YouTube; 2.168 caratteri, sotto il limite di 2.200 di Instagram) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `Pillow`
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire il video

### 1. Audio
```
audio/build_audio.sh
```
Converte l'MP3 in WAV, rileva le frasi (`detect13.py`), monta e tratta la voce (`voice_ep13.py`: tagli, pause riempite con il rumore della stanza, de-esser, sostituzione del pezzo B9 con la registrazione dell'autore; scrive anche i tempi e `warp13.json`), allinea le righe dei sottotitoli alle parole (`allinea13.py`), fa musica grave ed effetti (`music13.py`, strumenti in `strumenti13.py`: archi gravi in re minore ed effetti, fra cui le pale che raschiano sul tetto) e il mix (`mix13.py`, **−16 LUFS**).
Se cambia `warp13.json`, la tabella va copiata anche in `video/tempi.js` (`WARP`), poi `cd video && python3 make_subs13.py`.

### 2. Video muto (circa 15 minuti con 3 processi)
```
video/run_render.sh            # → video/ep13_muto.mp4
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep13_sottotitoli.mp4 e nuclearechiaro_ep13.mp4 (come il pubblicato)
Q=archivio video/assemble.sh   # → come i file in output/
```
Codifica del pubblicato: x264 CRF 20, AAC 192 kbit/s. I file rifatti sono equivalenti ma non identici bit per bit.

### 4. Copertina
```
cd video
TITOLO2=1 python3 make_cover13.py copertina_sfondo.jpg copertina_ep13.jpg 980
```
Lo sfondo sono gli elicotteri sopra il reattore a 24,5 s del video, senza sottotitoli: `PAGE='ep13.html?cover=1' VW=1080 VH=1920 node render.js still 24.5`. Titolo scelto dall'autore fra 5 prove: «CHERNOBYL» bianco grande e «CONSEGUENZE» giallo.

## Scelte da ricordare
- Seconda puntata su un disastro: come la 12, musica grave, nessuna mascotte, pause più lunghe. Apertura in medias res sulla seconda esplosione della 12 (accelerata), con il titolo «Chernobyl · 26 aprile 1986» già scritto dal primo fotogramma, che sparisce a 2,3 s.
- Finale con una domanda personale al pubblico, senza annuncio della puntata successiva: secondo l'autore gli indovinelli non funzionano (nessuno commenta).
- Persone a manichino (scelta dell'autore: meno realistiche delle figure dettagliate della v2), mucche frisone, elicotteri Mi-8, liquidatori sul tetto del blocco 3 con il ciclo raccoglie → porta → lancia.
- Riquadro della B6 («per farlo hanno…»): simbolo della radioattività con un anello che gira passando dal verde al rosso; finito il giro, onde rosse, bordo dello schermo rosso e simbolo che pulsa (mix delle prove 2 e 4, `?puls=5`). Le altre opzioni restano selezionabili con `?b6=a|b|c` e `?puls=1..5`.
- Le scene usano i tempi «vecchi» della scaletta (`vecchio(t)` in `tempi.js`): se si cambia un blocco, controllare anche le scene dopo.
- Numeri della voce e della descrizione: Forsmark a circa 1.200 km (1.244 km calcolati), annuncio TV di circa 20 s la sera del 28 aprile, circa 5.000 tonnellate dagli elicotteri, zona di 30 km con oltre 100.000 evacuati nel 1986, 30 vittime dirette, fino a 4.000 morti di lungo periodo secondo OMS/IAEA. Semplificazioni della voce: «turni di pochi secondi» (nei punti peggiori 40 s – un paio di minuti); «in Italia la nube arriva il primo maggio» (misurata dal 30 aprile, massimo il 1° maggio: corretto nella descrizione). Fonti: IAEA, OMS, UNSCEAR, World Nuclear Association, BERS, ISS, ARPA Piemonte; note in `nuclearechiaro video 13/scaletta.md` del progetto.
