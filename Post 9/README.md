# Post 9 — "Da dove arrivano le scorie?" (copertina: LE SCORIE / NUCLEARI)

Nono video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Pubblicato il 02/12/2026.
Verticale 1080×1920, 30 fps, 93,9 s (2818 fotogrammi), voce dell'autore, musica ed effetti originali sintetizzati via codice, sottotitoli impressi.
Argomento: le scorie nucleari non sono liquido verde ma, per lo più, pastiglie di uranio solide; cosa succede dentro la pastiglia (fissione, frammenti instabili), la torta del combustibile usato (95% uranio, 4% frammenti, 1% plutonio e altri), la piscina di raffreddamento, i rifiuti di medio e basso livello (il 97% del volume, il 5% della radioattività), quanti ne produce l'Italia (circa 13 piscine olimpiche) e quante ne produrresti tu: se tutta l'elettricità di un anno venisse dal nucleare, un mattone di scorie, di cui circa 5 grammi ad alta attività.

In questa cartella c'è tutto per ricreare il video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come le puntate 6–8 usa la libreria `comune/` nella radice del repository (dalla puntata 9 `comune/mascotte.js` ha anche `angoloBasso`, la posizione standard della mascotte: più in basso e più piccola dopo la prima battuta; le puntate precedenti non cambiano), quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (13 versioni) è nel ramo `ep9`, cartella `ep9/`; lo storico completo è in `STORICO.md`. Scaletta, revisioni, note e audio sono passati dall'app di produzione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video da pubblicare (`nuclearechiaro_ep9_sottotitoli.mp4`), versione senza sottotitoli (`nuclearechiaro_ep9.mp4`), sottotitoli `.srt`, copertina (`copertina_ep9.jpg`) |
| `sorgenti/` | La registrazione dell'autore usata, già passata in Adobe Podcast Enhance: `p9-voce-mejorada-v2.mp3` (97,7 s, 26 frasi) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix9.wav` (traccia finale). `phrases_raw.json` (le 26 frasi nella registrazione), `phrases.json` (le frasi dopo il montaggio), `warp9.json` (tempi della scaletta → tempi reali), `battute.json` (tempi delle battute nel video e nella registrazione) |
| `video/` | Animazione (`ep9.html` + `ep9.js` + `scene/`, three.js), tempi (`tempi.js`, con la tabella `WARP`), labiale (`lip9.js`), rendering, sottotitoli (`make_subs9.py` → `subs/`), copertina (`make_cover9.py`, con lo sfondo usato `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram, TikTok e YouTube) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `soundfile`, `Pillow`
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire il video

### 1. Audio (circa 10 secondi)
```
audio/build_audio.sh
```
Converte l'MP3 in WAV (mono, 48 kHz, 24 bit), rileva le frasi (`detect9.py`), monta e tratta la voce (`voice_ep9.py`: scrive anche i tempi, la tabella `warp9.json` e il labiale `video/lip9.js`), fa musica ed effetti (`music9.py`) e il mix (`mix9.py`, **−16 LUFS**), poi rigenera i sottotitoli.

Verificato il 03/12/2026: `voice_fx.wav`, `mix9.wav`, `phrases_raw.json`, `phrases.json`, `warp9.json`, `battute.json`, `lip9.js` e i sottotitoli (`subs/ep9.ass`, `subs/ep9.srt`) escono identici bit per bit.
Se cambia `warp9.json`, la tabella va copiata anche in `video/tempi.js` (`WARP`).
Montaggio: pause dentro una battuta come registrate (0,7 s al massimo), 0,85 s fra le battute, B1 stretta sulla voce. Gli istanti delle parole a cui sono agganciati gli eventi (ancore in `voice_ep9.py`, es. «fammela» nei commenti) sono **stimati dalle sillabe** dentro le frasi: in questa puntata non c'era una trascrizione con i tempi delle parole, e il testo registrato l'ha scritto l'autore.

### 2. Video muto (circa 20 minuti)
```
video/run_render.sh            # → video/ep9_muto.mp4  (quattro processi in parallelo)
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep9_sottotitoli.mp4 e nuclearechiaro_ep9.mp4
```
Codifica dei file pubblicati: x264 preset medium, CRF 21 con tetto di 2,6 Mbit/s (vbv), AAC 192 kbit/s. Con le stesse impostazioni i file rifatti sono equivalenti ma non identici bit per bit (l'audio dei sottotitoli sì, il video no, per qualche differenza di codifica).

### 4. Copertina
```
cd video
python3 make_cover9.py copertina_sfondo.jpg copertina_ep9.jpg "LE SCORIE" "NUCLEARI"
```
Lo sfondo è il fotogramma a 3,75 s del video, a 1080×1920, con la camera spostata per avere i tre fusti al centro: `PAGE='ep9.html?w=1080&h=1920&cam=-0.7,1.4,-20.6,-0.45,1.45,-31' VW=1080 VH=1920 node render.js still 3.75`. Il titolo l'ha scelto l'autore («LE SCORIE NUCLEARI», due righe, la seconda gialla). Con lo sfondo salvato la copertina esce identica (verificato il 03/12/2026).

## Scelte da ricordare
- **Esperimento reso standard (02/12/2026):** voce più veloce e meno enfatica, video più basso (−16 LUFS invece di −14,5), musica quasi impercettibile (`MUSICA = -16` dB in `mix9.py`), mascotte più in basso e più piccola dopo la prima battuta (`angoloBasso`). Obiettivo dell'autore: vedere se cattura di più l'attenzione. Le regole del canale (`regole.md`) sono state aggiornate di conseguenza.
- Testo dei sottotitoli = testo registrato: B1 senza punti esclamativi; B2 «I rifiuti di alto livello, i più radioattivi, sono solidi» (senza «cioè»); B9 «solo il 5%».
- Eccezioni alla regola dei soli sottotitoli, chieste dall'autore: «5g» sul display della bilancia, «CHIUSO» sul cartello della centrale spenta, LOW / MEDIUM / HIGH sul contatore.
- Dati della descrizione: World Nuclear Association (97% del volume, 5% della radioattività) e Inventario nazionale ISIN 2025 (33.766 m³ di rifiuti radioattivi in Italia al 31/12/2024, circa 13 piscine olimpiche); note e fonti nel progetto, `nuclearechiaro video 9/scaletta.md`.
