# Post 7 — "Cos'è davvero la radioattività" (copertina: RADIOATTIVITÀ / NIENTE PAURA)

Settimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Pubblicato il 28/11/2026.
Verticale 1080×1920, 30 fps, 113,1 s (3395 fotogrammi), voce dell'autore, musica ed effetti originali sintetizzati via codice, sottotitoli impressi.
In più c'è una **versione per TikTok** più veloce (86,1 s, 2584 fotogrammi), esperimento dell'autore: stessa voce e stessa animazione, alcune frasi tagliate, pause di 0,3 s, animazione fino a 1,7 volte più veloce.

In questa cartella c'è tutto per ricreare i video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come la puntata 6 usa la libreria `comune/` nella radice del repository, quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (15 versioni) è nel ramo `ep7`, cartella `ep7/`; lo storico completo è in `STORICO.md`. La puntata 7 è la prima fatta tutta con l'app di produzione (scaletta, revisioni, note, audio, finale).

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video pubblicato (`nuclearechiaro_ep7_sottotitoli.mp4`), versione senza sottotitoli (`nuclearechiaro_ep7.mp4`), sottotitoli `.srt`, copertina (`copertina_ep7.jpg`) |
| `output/tiktok/` | Versione TikTok con e senza sottotitoli, sottotitoli `.srt` |
| `sorgenti/` | La registrazione dell'autore usata, già passata in Adobe Podcast Enhance: `p7-voce_2-mejorada-v2.mp3` (seconda registrazione completa, 28/11/2026) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix7.wav` (traccia finale), le stesse con `_tt` per TikTok. `phrases_raw.json` (le 29 frasi nella registrazione), `phrases.json` (le frasi dopo il montaggio), `warp7.json` (tempi della scaletta → tempi reali), `battute.json` (tempi delle battute nel video) |
| `video/` | Animazione (`ep7.html` + `ep7.js` + `scene/`, three.js), labiale (`lip7.js`, `lip7_tt.js`), rendering, sottotitoli, copertina (con lo sfondo usato, `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram e TikTok) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `soundfile`, `Pillow`
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire i video

### 1. Audio (circa 30 secondi)
```
audio/build_audio.sh
```
Converte l'MP3 in WAV (mono, 48 kHz), rileva le frasi (`detect7.py`), monta e tratta la voce (`voice_ep7.py`: scrive anche i tempi, la tabella `warp7.json` e il labiale `video/lip7.js`), fa musica ed effetti (`music7.py`) e il mix (`mix7.py`); poi rifà tutto con `VERSIONE=tiktok` (file `_tt`) e rigenera i sottotitoli.

Verificato il 29/11/2026: `voice_fx.wav`, `mix7.wav`, `mix7_tt.wav`, `phrases.json`, `warp7.json`, `warp7_tt.json`, `lip7.js` e `lip7_tt.js` escono identici bit per bit.
Se cambia `warp7.json` (o `warp7_tt.json`), la tabella va copiata anche in `video/tempi.js` (`WARP_YT`, `WARP_TT`).
Gli istanti delle parole a cui sono agganciati gli eventi (rocce, cibo, spazio, dentro, pezzetto, onda, settimana, molto meno, pastiglie, barre, vessel, cupola, fammela) sono scritti in `voice_ep7.py`: vengono dalle pause fra le parole e da una trascrizione di controllo (Whisper turbo, non necessaria per ricostruire).

### 2. Video muto (circa 11 minuti; TikTok circa 8)
```
video/run_render.sh            # → video/ep7_muto.mp4
video/run_render.sh tiktok     # → video/ep7_tiktok_muto.mp4
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep7_sottotitoli.mp4 e nuclearechiaro_ep7.mp4
video/assemble.sh tiktok       # → nuclearechiaro_ep7_tiktok.mp4 e nuclearechiaro_ep7_tiktok_senza_sottotitoli.mp4
```
Le codifiche sono quelle dei file pubblicati (Instagram: due passaggi a 2,15 Mbit/s; TikTok: crf 21), quindi i file rifatti sono equivalenti ma non identici bit per bit.

### 4. Copertina
```
cd video
python3 make_cover7.py copertina_sfondo.jpg copertina_ep7.jpg morbido "RADIOATTIVITÀ" "NIENTE PAURA"
```
Lo sfondo è un'inquadratura fatta apposta: `ep7.html?cover=1&pitch=0.07&back=2.5` (lato natura di giorno, rocce e banane fosforescenti, senza mascotte né nuvole), a 1080×1920. Lo stile del simbolo («morbido») l'ha scelto l'autore fra quattro prove (classico, distintivo, bagliore, morbido; tutte in `make_cover7.py`). Con lo sfondo salvato la copertina esce identica.

## Scelte da ricordare
- Testo dei sottotitoli = testo registrato, che in qualche punto è diverso dalla scaletta (B2, B3, B6, B8, B11, B15: vedi `STORICO.md`).
- Niente riverbero sulla voce (provato nella v11, tolto su richiesta dell'autore).
- Pausa fra B2 e B3 più corta (0,75 s) perché lì a schermo non succede nulla.
- Dati della descrizione controllati il 28/11/2026: potassio 40 nel corpo (Health Physics Society), fondo naturale (UNSCEAR 2008 e aggiornamento del 2026), voli (BfS), centrali (UNSCEAR).
