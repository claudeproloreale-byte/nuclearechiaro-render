# Post 8 — "Dove finisce l'acqua calda?" (copertina: NON È / FUMO)

Ottavo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Pronto per la pubblicazione il 30/11/2026.
Verticale 1080×1920, 30 fps, 94,5 s (2835 fotogrammi), voce dell'autore, musica ed effetti originali sintetizzati via codice, sottotitoli impressi.
Argomento: la nuvola delle torri di raffreddamento è vapore acqueo; perché una centrale deve scaricare calore (rendimento di circa un terzo), i tre circuiti separati, raffreddamento con mare o fiume (74% delle centrali) o con le torri (26%), come funziona dentro una torre.

In questa cartella c'è tutto per ricreare il video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come le puntate 6 e 7 usa la libreria `comune/` nella radice del repository (dalla puntata 8 `comune/mascotte.js` accetta anche la mano sinistra, `handL`; le puntate precedenti non cambiano), quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (11 versioni) è nel ramo `ep8`, cartella `ep8/`; lo storico completo è in `STORICO.md`. Scaletta, revisioni, note e audio sono passati dall'app di produzione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video da pubblicare (`nuclearechiaro_ep8_sottotitoli.mp4`), versione senza sottotitoli (`nuclearechiaro_ep8.mp4`), sottotitoli `.srt`, copertina (`copertina_ep8.jpg`) |
| `sorgenti/` | La registrazione dell'autore usata, già passata in Adobe Podcast Enhance: `p8-voce_2-mejorada-v2.mp3` (seconda registrazione, 29/11/2026: B1 rifatta, il resto come la prima) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix8.wav` (traccia finale). `phrases_raw.json` (le 32 frasi nella registrazione), `phrases.json` (le frasi dopo il montaggio), `warp8.json` (tempi della scaletta → tempi reali), `battute.json` (tempi delle battute nel video e nella registrazione) |
| `video/` | Animazione (`ep8.html` + `ep8.js` + `scene/`, three.js), tempi (`tempi.js`, con la tabella `WARP`), labiale (`lip8.js`), rendering, sottotitoli (`make_subs8.py` → `subs/`), copertina (`make_cover8.py`, con lo sfondo usato `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram, TikTok e YouTube) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `soundfile`, `Pillow`
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire il video

### 1. Audio (circa 30 secondi)
```
audio/build_audio.sh
```
Converte l'MP3 in WAV (mono, 48 kHz), rileva le frasi (`detect8.py`), monta e tratta la voce (`voice_ep8.py`: scrive anche i tempi, la tabella `warp8.json` e il labiale `video/lip8.js`), fa musica ed effetti (`music8.py`) e il mix (`mix8.py`, circa −14,5 LUFS), poi rigenera i sottotitoli.

Verificato il 30/11/2026: `voice_fx.wav`, `mix8.wav`, `phrases_raw.json`, `phrases.json`, `warp8.json`, `battute.json`, `lip8.js` e i sottotitoli (`subs/ep8.ass`, `subs/ep8.srt`) escono identici bit per bit.
Se cambia `warp8.json`, la tabella va copiata anche in `video/tempi.js` (`WARP`).
Montaggio: pause dentro una battuta come registrate (0,7 s al massimo), 0,85 s fra le battute (scelta dell'autore, via di mezzo fra 1 s e 0,7 s), B1 stretta sulla voce. Gli istanti delle parole a cui sono agganciati gli eventi (pentola, «un terzo», «il resto», carbone, gas, condensatore, «l'acqua del reattore», «si prende fresca», «tre quarti», pioggia, «evapora», aria, «fiato d'inverno», «fresca», «fammela») sono scritti in `voice_ep8.py`: vengono dalle sillabe dentro le frasi e da una trascrizione di controllo (Whisper small, non necessaria per ricostruire).

### 2. Video muto (circa 9 minuti)
```
video/run_render.sh            # → video/ep8_muto.mp4
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep8_sottotitoli.mp4 e nuclearechiaro_ep8.mp4
```
Codifica dei file pubblicati: due passaggi a 2,15 Mbit/s, quindi i file rifatti sono equivalenti ma non identici bit per bit.

### 4. Copertina
```
cd video
python3 make_cover8.py copertina_sfondo.jpg copertina_ep8.jpg "NON È" "FUMO"   # «FUMO» più grande (ULTIMA = 225), richiesta dell'autore
```
Lo sfondo è il fotogramma a 87,5 s del video (inquadratura larga sulle due torri con il pennacchio e la mascotte), a 1080×1920: si ottiene con `PAGE='ep8.html' VW=1080 VH=1920 node render.js still 87.5`. Titolo scelto dall'autore fra tre prove («NON È / FUMO!» su due sfondi e «COS'È / QUELLA / NUVOLA?»), senza punto esclamativo. Con lo sfondo salvato la copertina esce identica.

## Scelte da ricordare
- La B13 della scaletta (estate: la centrale sul fiume abbassa la potenza) è stata tolta dall'autore per accorciare il video; il sito «grande fiume» resta nel codice ma non si vede.
- Testo dei sottotitoli = testo registrato, confermato dall'autore: B10, B11 e B13 sono diversi dalla prima scaletta, «è acqua che sale in cielo»; niente puntini dopo «la turbina».
- Nella B10 l'ordine degli eventi segue la voce: pioggia, «evapora», poi l'aria che entra dal basso.
- Dati della descrizione: World Nuclear Association («Cooling Power Plants») e IAEA (dato del 2012 su 26% / 74%); note e fonti nel progetto, `nuclearechiaro video 8/scaletta.md`.
