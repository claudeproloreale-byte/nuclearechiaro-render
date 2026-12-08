# Post 10 — "Perché le radiazioni possono fare male?" (copertina: LE RADIAZIONI / E IL DNA)

Decimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Versione definitiva consegnata il 04/12/2026.
Verticale 1080×1920, 30 fps, 80,25 s (2407 fotogrammi), voce dell'autore, musica ed effetti originali sintetizzati via codice, sottotitoli impressi.
Argomento: il DNA si rompe miliardi di volte al secondo e le cellule lo riparano; una radiazione è un proiettile minuscolo che lo spezza; se i colpi sono tantissimi e tutti insieme (sopra i 1000 mSv in poco tempo) ci si ammala in pochi giorni, con dosi più basse il rischio è una riparazione sbagliata; sotto i 100 mSv gli studi non vedono tumori in eccesso (ma per prudenza si assume un piccolo rischio); le scorie appena uscite dal reattore sono pericolosissime, contano distanza e schermo, e dopo 40 anni la radioattività è mille volte più bassa; indovinello finale: dà più radiazioni una TAC o 100 anni accanto a una centrale? (Risposta: la TAC.)

In questa cartella c'è tutto per ricreare il video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come le puntate 6–9 usa la libreria `comune/` nella radice del repository (mascotte con `angoloBasso`, standard dalla puntata 9), quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (16 versioni di revisione nell'app, poi la voce) è nel ramo `ep10`, cartella `ep10/`; lo storico completo è in `STORICO.md`. Scaletta, revisioni, note e audio sono passati dall'app di produzione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video da pubblicare (`nuclearechiaro_ep10_sottotitoli.mp4`), versione senza sottotitoli (`nuclearechiaro_ep10.mp4`), sottotitoli `.srt`, copertina (`copertina_ep10.jpg`) |
| `sorgenti/` | La registrazione dell'autore usata, già passata in Adobe Podcast Enhance: `p10_v3-mejorada-v2.mp3` (89,7 s, quella con «120 TAC»), e il file dei tempi del registratore `p10-tempi.json` (testo registrato: 6 battute modificate rispetto alla scaletta) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix10.wav` (traccia finale). `phrases_raw.json` (le frasi nella registrazione), `phrases.json` (dopo il montaggio), `warp10.json` (tempi della scaletta → tempi reali), `battute.json` |
| `video/` | Animazione (`ep10.html` + `ep10.js` + `scene/`, three.js), tempi (`tempi.js`, con la tabella `WARP`), labiale (`lip10.js`), rendering, sottotitoli (`make_subs10.py` → `subs/`), copertina (`make_cover10.py`, con lo sfondo usato `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram, TikTok e YouTube) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `soundfile`, `Pillow`
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire il video

### 1. Audio (circa un minuto)
```
audio/build_audio.sh
```
Converte l'MP3 in WAV (mono, 48 kHz, 16 bit come nella lavorazione), rileva le frasi (`detect10.py`), monta e tratta la voce (`voice_ep10.py`: scrive anche i tempi, la tabella `warp10.json` e il labiale `video/lip10.js`), fa musica ed effetti (`music10.py`, strumenti in `strumenti10.py`), il gancio sonoro della B1 (`gancio10.py`) e il mix (`mix10.py A sfx10.wav mix10.wav`, **−16 LUFS**), poi rigenera i sottotitoli.

Verificato l'08/12/2026: `voice_fx.wav`, `mix10.wav`, `lip10.js` e i sottotitoli escono identici bit per bit.
Se cambia `warp10.json`, la tabella va copiata anche in `video/tempi.js` (`WARP`).
Montaggio: pause dentro una battuta come registrate (0,7 s al massimo), 0,85 s fra le battute, B1 stretta sulla voce. Gli istanti delle parole a cui sono agganciati gli eventi (ancore in `voice_ep10.py`: «rompe», «lo spezza», «Sopra», «millisievert», «sbagliata», «100», «prudenza», «acqua/cemento/acciaio», «commenti») sono **stimati dalle sillabe**: non c'era una trascrizione con i tempi delle parole; il testo è quello del file dei tempi del registratore.
Ritocchi della voce (`RITOCCHI` in `voice_ep10.py`, nota dell'autore): tolto un micro rumore di bocca prima di «Una radiazione» (B4), respiro subito dopo 12 dB più basso. La B5 a −50 dB esce come una frase sola e viene divisa nella pausa prima di «Sopra» (`DIVIDI`).

### 2. Video muto (circa 10 minuti su 2 core)
```
video/run_render.sh            # → video/ep10_muto.mp4  (tre processi in parallelo)
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep10_sottotitoli.mp4 e nuclearechiaro_ep10.mp4
```
Codifica dei file pubblicati: x264 preset medium, CRF 21 con tetto di 2,8 Mbit/s (vbv), AAC 192 kbit/s. Con le stesse impostazioni i file rifatti sono equivalenti ma non identici bit per bit. I video pubblicati sono stati montati a pezzi (rifatti solo i tratti corretti nelle ultime note), il risultato è lo stesso del rendering intero.

### 4. Copertina
```
cd video
python3 make_cover10.py copertina_sfondo.jpg copertina_ep10.jpg "LE RADIAZIONI" "E IL DNA"
```
Lo sfondo è la tempesta di radiazioni della B5, a 23,327 s del video, a 1080×1920 senza mascotte né icone: `PAGE='ep10.html?cover=1' VW=1080 VH=1920 node render.js still 23.327`. Scelta dall'autore fra tre prove (il raggio che colpisce il filamento, il DNA pieno di rotture, la tempesta); titolo dell'autore. Con lo sfondo salvato la copertina esce identica (verificato l'08/12/2026).

## Scelte da ricordare
- **Gancio:** nessun saluto, il primo fotogramma ha già l'elica e il sottotitolo; la voce parte a 0,2 s. Nuovo in questa puntata: un **gancio sonoro** nella B1 (richiesta dell'autore, prove A «Battito», B «Pulsazione», C «Glitch», D «Kalimba forte»): scelto **A «Battito»**, circa 9,5 LU sotto la voce, che dissolve entro la B3. Suono della rottura del DNA: **«Cristallo»** (scelto fra quattro: `CREPA=1..4` in `music10.py`).
- **Riparatori:** «dottori del DNA» (sfera bianca con la croce rossa, guanti blu) che entrano da fuori campo, richiudono la crepa ed escono (l'autore ha scartato anelli e proteine «bruttissime»).
- **Asta delle dosi (B7):** scala logaritmica in mSv con banana, volo Roma–New York, un anno di radioattività naturale, scorie dopo 40 anni, scorie fresche e il segno della dose letale con il teschietto; valori spiegati nella descrizione.
- Effetti visivi delle rotture e delle riparazioni contati sul tempo del video (`fwarp`), così hanno la stessa velocità anche dove la voce stringe o allarga la scaletta; la camera della prima scena scorre a velocità costante.
- **B5:** nel testo registrato «Sopra i 1000 millisievert, che è l'equivalente di 120 TAC o 30.000 radiografie, ci si ammala in qualche giorno» manca «presi in poco tempo»: la descrizione chiarisce che vale solo per dosi prese tutte insieme.
- Dati: UNSCEAR, ICRP, World Nuclear Association (dopo 40 anni la radioattività del combustibile usato è un millesimo di quella iniziale); note nel progetto, `nuclearechiaro video 10/scaletta.md`.
