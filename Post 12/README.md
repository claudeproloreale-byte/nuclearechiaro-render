# Post 12 — "Chernobyl, parte 1: cosa è successo?" (copertina: CHERNOBYL / L'INCIDENTE)

Dodicesimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Pubblicato il 10/12/2026.
Verticale 1080×1920, 30 fps, 119,5 s (3585 fotogrammi), voce dell'autore, musica grave ed effetti originali sintetizzati via codice, sottotitoli impressi.
Argomento: la notte del 26 aprile 1986 al reattore 4 di Chernobyl. Il test della turbina che rallenta e deve alimentare le pompe fino ai diesel; il difetto dell'RBMK (a bassa potenza, se l'acqua bolle, la reazione accelera); il test rimandato di 10 ore e lo xeno; la potenza che crolla e le barre tolte (meno di 10, il minimo era 15); l'1:23, l'effetto domino vapore → potenza → calore; il pulsante di emergenza e la punta di grafite delle barre; la potenza che sale di 100 volte, il vapore che solleva il coperchio da 1000 tonnellate; la seconda esplosione (idrogeno); nessuna delle due è atomica, la grafite brucia per 10 giorni; 30 vittime dirette, Pripyat (49.000 abitanti) evacuata e disabitata ancora oggi; nel prossimo video le conseguenze globali.

In questa cartella c'è tutto per ricreare il video da zero: registrazione, codice dell'animazione, audio, sottotitoli, copertina e descrizione. Come le puntate 6–11 usa la libreria `comune/` nella radice del repository, quindi la cartella va usata dentro il repository.
Il lavoro di sviluppo (18 versioni dell'animazione e 4 giri sul finale) è nella cartella `ep12/`; lo storico completo è in `STORICO.md`. Scaletta, revisioni e note sono passati dall'app di produzione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `output/` | Video (`nuclearechiaro_ep12_sottotitoli.mp4`, quello pubblicato con i sottotitoli; `nuclearechiaro_ep12.mp4` senza), sottotitoli `ep12.srt`, copertina `copertina_ep12.jpg`. **I video qui sono ricodificati per l'archivio** (CRF 21, circa 2,7 Mbit/s, 40 MB): i file pubblicati (CRF 20, circa 115 MB) superano il limite di GitHub e si rifanno con `video/assemble.sh` |
| `sorgenti/` | Le registrazioni dell'autore già passate in Adobe Podcast Enhance: `p12-voce_B5_rifatta-enhanced-v2.mp3` (quella usata, con la B5 registrata di nuovo) e `p12-voce-mejorada-v2.mp3` (la prima, da cui veniva la B5 vecchia) |
| `audio/` | Script dell'audio e risultati già pronti: `voice_fx.wav` (voce montata e trattata), `mix12.wav` (traccia finale). `phrases_raw.json` (le 29 frasi nella registrazione), `phrases.json` (dopo il montaggio), `warp12.json` (tempi della scaletta → tempi reali), `righe12.json` (righe dei sottotitoli allineate alla voce), `battute.json`, `battute_righe.json`, `tempi_registratore.json` (i tempi del registratore dell'app, non usati: i tempi vengono dai silenzi). `sfshim.py` sostituisce `soundfile` (scipy) |
| `video/` | Animazione (`ep12.html` + `ep12.js` + `scene/`, three.js), tempi (`tempi.js`, con la tabella `WARP`), rendering (`run_render.sh`), unione (`assemble.sh`), sottotitoli (`make_subs12.py` → `subs/`), copertina (`make_cover12.py`, con lo sfondo usato `copertina_sfondo.jpg`) |
| `descrizione.md` | Descrizione con hashtag (uguale per Instagram, TikTok e YouTube; 2.094 caratteri, sotto il limite di 2.200 di Instagram) |
| `STORICO.md` | README di lavoro della puntata, con lo storico delle versioni |

## Requisiti
- Node.js 22, Google Chrome (o Chromium di Playwright), ffmpeg (con libass per i sottotitoli)
- Python 3 con `numpy`, `scipy`, `Pillow`
- In `video/`: `npm install` (installa three.js e Playwright). Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`

## Ricostruire il video

### 1. Audio (circa 20 secondi)
```
audio/build_audio.sh
```
Converte l'MP3 in WAV (mono, 48 kHz), rileva le 29 frasi a −50 dB (`detect12.py`), monta e tratta la voce (`voice_ep12.py`: pause di 1,1 s fra le battute, solo in questa puntata; 1,4 s dopo l'effetto domino, 2 s dopo il coperchio, 1 s prima di «Ad oggi è anche disabitata», 3 s di sola musica prima dell'ultima battuta; scrive anche i tempi e `warp12.json`), fa musica grave ed effetti (`music12.py`, strumenti in `strumenti12.py`: archi, violoncello, bordone, battito; turbina e pompe che rallentano, potenza che crolla, tasti della macchina da scrivere, esplosioni lontane con echi), il mix (`mix12.py`, **−16 LUFS**, musica 13 dB sotto la voce, più alta nella pausa finale e poi sfuma, niente musica nell'ultima frase) e allinea le righe dei sottotitoli alla voce (`allinea12.py`).
Se cambia `warp12.json`, la tabella va copiata anche in `video/tempi.js` (`WARP`), poi `cd video && python3 make_subs12.py`.

### 2. Video muto (circa 20 minuti con 4 processi)
```
video/run_render.sh            # → video/ep12_muto.mp4
```

### 3. Unione e sottotitoli
```
video/assemble.sh              # → nuclearechiaro_ep12_sottotitoli.mp4 e nuclearechiaro_ep12.mp4 (come i pubblicati)
Q=archivio video/assemble.sh   # → come i file in output/
```
Codifica dei pubblicati: x264 CRF 20 preset slow, AAC 192 kbit/s. I file rifatti sono equivalenti ma non identici bit per bit.

### 4. Copertina
```
cd video
TITOLO2=1 SIZE2=100 python3 make_cover12.py copertina_sfondo.jpg copertina_ep12.jpg 260
```
Lo sfondo è la notte rossa dopo le esplosioni a 97,5 s del video, senza sottotitoli: `PAGE='ep12.html?cover=1' VW=1080 VH=1920 node render.js still 97.5`. Titolo scelto dall'autore su due righe, senza data: «CHERNOBYL» bianco grande e «L'INCIDENTE» giallo più piccolo, in alto sul cielo.

## Scelte da ricordare
- Puntata su un disastro: **solo qui** musica grave (niente kalimba né campanelli), pause più lunghe fra le battute e un titolo iniziale con un carattere con grazie battuto a macchina (`LiberationSerif-Bold`, «26 aprile 1986 · h 1:20»). Nessuna mascotte.
- Stile più realistico delle altre puntate (richiesta dell'autore sulla v1): reattore RBMK in sezione in scala (nocciolo di grafite con i canali, barre con la punta di grafite, piastra «Elena», separatori, pompe), sala turbine, sala controllo, centrale di notte con il camino VT-2, Pripyat con palazzi a pannelli e ruota panoramica.
- Edifici della centrale volutamente semplici: una versione molto più realistica (facciate dettagliate, nebbia, lampioni veri) è stata provata e scartata dall'autore; dell'esplosione esterna sono rimasti macerie, travi piegate, fuoco, scintille e fumo illuminato dal basso. Anche una prima esplosione «più realistica» è stata scartata.
- Finestre della centrale accese anche dopo le esplosioni: i blocchi 1–3 continuarono a funzionare (il 3 fermato all'alba, l'1 e il 2 il 27 aprile).
- Gli eventi legati alla WARP accelerano dove cambia la pendenza: le camere di turbina, reattore, sala e Pripyat e gli autobus usano il tempo del video (`track(rt(chiavi))`, `CAM(tn)`). La camera di Pripyat dipende da tutta la WARP successiva: se cambia la fine, va rifatta tutta la scena.
- Numeri della voce e della descrizione: 30 vittime dirette (2 quella notte, 28 per sindrome acuta da radiazioni), Pripyat 49.000 abitanti, potenza circa 100 volte, coperchio da circa 1000 tonnellate, grafite che brucia circa 10 giorni; nella descrizione le stime di lungo periodo (tiroide, fino a 4.000 morti secondo il Chernobyl Forum, altre stime più incerte). Fonti: World Nuclear Association, IAEA, OMS, UNSCEAR, Our World in Data; note in `nuclearechiaro video 12/scaletta.md` del progetto.
