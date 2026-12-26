# Puntata 17 — Terzi al mondo (storia del nucleare in Italia)

> **Stato al 26/12/2026: animazione v1 nell'app (`versioni/p17-v1`), manca la voce dell'autore.** Musica, effetti e tempi sono provvisori (4,9 sillabe al secondo, pausa 0,85 s). Usa la libreria `comune/`, che deve stare accanto a `ep17/`.

1080×1920, 30 fps, 85,4 s. Copertina «TERZI / AL MONDO».

## Dove si corregge
| Cosa | File |
|---|---|
| Testo e tempi stimati | `audio/testo17.py` (poi `python3 testo17.py`) |
| Eventi agganciati alle parole | `video/tempi.js` (`EV`) |
| Podio (B1–B2) | `video/scene/podio.js` |
| Italia in rilievo (B3–B5, B8–B11): centrali, ologrammi, nube, interruttore, corrente, luce, camere | `video/scene/italia.js` |
| Seggio e votanti (B6–B7, B12) | `video/scene/seggio.js`, `pupazzi.js` |
| Titolo, contatore degli anni, targhe, schede, percentuali | `video/scene/primopiano17.js` |
| Mascotte | `video/mascotte17.js` |
| Musica, effetti, mix | `audio/audio17.py` |

## Comandi
```
cd video && npm install
./prova.sh 2,20,45 prova.jpg     # fotogrammi di prova affiancati
./run_half.sh                    # metà risoluzione, con audio → ep17_meta.mp4
./run_full.sh && ./assemble.sh   # piena risoluzione, con e senza sottotitoli
```
Con la voce: scrivere i tempi veri in `audio/battute.json`, `audio/parole.json` e `video/voce17.js` (come `Post 16/audio/voce16.py`), mettere `voice_fx.wav` in `audio/`, rilanciare `audio17.py`, `make_subs17.py` e il rendering; passare il labiale vero a `creaLabiale` in `mascotte17.js`.
Se nella registrazione cambia una parola usata in `EV` o in `audio17.py` compare «parola non trovata»: va aggiornata lì.
`scene/paesi.js` viene da Natural Earth 1:50m (pacchetto npm `world-atlas`).
