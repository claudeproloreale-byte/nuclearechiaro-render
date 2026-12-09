# Post 11 — "Le scorie si possono riciclare? E il resto dove va?" (copertina: LE SCORIE / SI RICICLANO)

Undicesimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Pubblicato il 07/12/2026.
Verticale 1080×1920, 30 fps, 83,96 s (2519 fotogrammi), voce dell'autore, musica ed effetti originali sintetizzati via codice, sottotitoli impressi.
Argomento: una lampadina che si accende grazie alle scorie (in Francia circa il 10% dell'elettricità nucleare viene da combustibile riciclato); la pastiglia usata (95% uranio, 1% plutonio, 4% frammenti di fissione); il riciclo a La Hague (taglio, acido, separazione, MOX: si recupera il 96%); la vitrificazione dei frammenti; senza plutonio il vetro torna ai livelli naturali in circa 10.000 anni invece di oltre 100.000; il deposito geologico finlandese Onkalo; le scorie italiane già mandate a riciclare in Francia e nel Regno Unito e il deposito nazionale che ancora manca; indovinello finale (bicchiere, secchio o vasca?).

In questa cartella c'è tutto per ricreare il video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come le puntate 6–9 usa la libreria `comune/` nella radice del repository, quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (9 versioni dell'animazione) è nella cartella `ep11/`; lo storico completo è in `STORICO.md`. Scaletta, revisioni e note sono passati dall'app di produzione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video da pubblicare (`nuclearechiaro_ep11_sottotitoli.mp4`), versione senza sottotitoli (`nuclearechiaro_ep11.mp4`), sottotitoli `ep11.srt`, copertina (`copertina_ep11.jpg`) |
| `sorgenti/` | La registrazione dell'autore usata, già passata in Adobe Podcast Enhance: `p11-voce-mejorada-v2.mp3` (21 frasi; le battute 1–2 registrate in un secondo momento) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix11.wav` (traccia finale). `phrases_raw.json` (le frasi nella registrazione), `phrases.json` (dopo il montaggio), `warp11.json` (tempi della scaletta → tempi reali), `battute.json`. `abbina_timbro.py` e `varianti_b3.py`: il ritocco del passaggio B2→B3, provato e **non usato** nella versione pubblicata |
| `video/` | Animazione (`ep11.html` + `ep11.js` + `scene/`, three.js), tempi (`tempi.js`, con la tabella `WARP`), labiale (`lip11.js`), rendering, sottotitoli (`make_subs11.py` → `subs/`), copertina (`make_cover11.py`, con lo sfondo usato `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram, TikTok e YouTube) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `soundfile`, `Pillow` (`parselmouth` solo per il ritocco non usato)
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire il video

### 1. Audio (circa 10 secondi)
```
audio/build_audio.sh
```
Converte l'MP3 in WAV (mono, 48 kHz, 24 bit), rileva le frasi (`detect11.py`), monta e tratta la voce (`voice_ep11.py`: scrive anche i tempi, la tabella `warp11.json` e il labiale `video/lip11.js`), fa musica ed effetti (`music11.py`, strumenti in `strumenti11.py`) e il mix (`mix11.py`, **−16 LUFS**, musica a −16 dB), poi rigenera i sottotitoli.
La voce è la registrazione così com'è (scelta dell'autore prima di pubblicare). Con `RITOCCO=1` si riottiene il passaggio B2→B3 ritoccato (timbro delle B1–B2 abbinato al resto, B3 più veloce del 6% con un semitono in più all'attacco): il video dura allora 83,5 s e va ridisegnato.
Montaggio: pause 0,85 s fra le battute; nella B11 è tolta la frase «Il vetro è tornato qui» (non vera: i residui vetrificati devono tornare entro il 2040). Se cambia `warp11.json`, la tabella va copiata anche in `video/tempi.js` (`WARP`).

### 2. Video muto (circa 10 minuti)
```
video/run_render.sh            # → video/ep11_muto.mp4  (due processi in parallelo)
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep11_sottotitoli.mp4 e nuclearechiaro_ep11.mp4
```
Codifica: x264, CRF 21, AAC 192 kbit/s. I file rifatti sono equivalenti ma non identici bit per bit.

### 4. Copertina
```
cd video
Y0=1250 python3 make_cover11.py copertina_sfondo.jpg copertina_ep11.jpg "LE SCORIE" "SI RICICLANO"
```
Lo sfondo è la vitrificazione a 36,8 s del video, senza mascotte né icone, con un'inquadratura dedicata: `PAGE='ep11.html?cover=1&cam=4.45,2.1,10.8,4.5,0.8,0' VW=1080 VH=1920 node render.js still 36.8`. Titolo scelto dall'autore (senza punto di domanda), ultima riga gialla, in basso per non coprire il contenitore.

## Scelte da ricordare
- Animazione fatta subito dopo la scaletta, senza approvazione, e audio montato prima della revisione dell'animazione: due eccezioni chieste dall'autore solo per questa puntata.
- Esperimento: tolta la domanda della B3 della scaletta («Ma le scorie non restano pericolose per sempre?…»); le scene restano sui tempi della scaletta v1 e la WARP salta quel tratto dentro il lampo.
- Nell'animazione ci sono alcune scritte oltre ai sottotitoli, chieste dall'autore: «U», «Pu», «Frammenti di fissione», «96%» sulla pastiglia; titolo, nomi e numeri dei righelli del tempo; «?» sul segnaposto della mappa.
- Gli eventi legati alla WARP accelerano dove cambia la pendenza: entrate, uscite e movimenti continui vanno nel tempo del video (`fwarp`), come il nastro dell'impianto e il pannello dei righelli.
- Dati e fonti della descrizione: note nel progetto, `nuclearechiaro video 11/scaletta.md` (Orano, CEA, IN2P3/CNRS, World Nuclear Association, World Nuclear News, Posiva, ISIN, Il Post). Risposta all'indovinello (da dare nei commenti): un bicchiere, circa 170 ml di vetro per una vita intera di elettricità nucleare con il riciclo.
