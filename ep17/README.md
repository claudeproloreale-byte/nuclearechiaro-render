# Puntata 17 — Terzi al mondo (storia del nucleare in Italia)

> **Stato al 26/12/2026: video finale con la voce dell'autore** (`sorgenti/p17-voce.mp3`, registrata il 26/12). Usa la libreria `comune/`, che deve stare accanto a `ep17/`.

1080×1920, 30 fps, 85,5 s, −14 LUFS. Copertina «CHI HA SPENTO / IL NUCLEARE?» (Italia con l'interruttore); alternativa «ERAVAMO TERZI / AL MONDO» (podio): `video/copertine.sh`.
La battuta sulla fabbrica («come i Lego», B13 della scaletta) non è stata registrata: nel codice le battute finali si chiamano b12, b14, b15, b16.

## Dove si corregge
| Cosa | File |
|---|---|
| Testo pronunciato | `audio/testo17.py` |
| Tagli della voce, pause, tempi delle parole, labiale | `audio/voce17.py` (tempi di partenza da Whisper turbo in `audio/trascrizione.json`) |
| Eventi agganciati alle parole | `video/tempi.js` (`EV`) |
| Podio (B1–B2 e ritorno in B15–B16) | `video/scene/podio.js` |
| Italia in rilievo ed Europa (B3–B5, B8–B11, B14): centrali, ologrammi, nube, interruttore, corrente, luce, camere | `video/scene/italia.js` |
| Seggio e votanti (B6–B7) | `video/scene/seggio.js`, `pupazzi.js` |
| Officina con l'SMR che si monta (B12) | `video/scene/smr.js` |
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
Ordine: `audio/voce17.py` → `audio/audio17.py` → `video/make_subs17.py` → rendering. `run_full.sh` salta i tratti già pronti in `full/`: dopo una modifica vanno cancellati.
Se nella registrazione cambia una parola usata in `EV` o in `audio17.py` compare «parola non trovata»: va aggiornata lì.
`scene/paesi.js` viene da Natural Earth 1:50m (pacchetto npm `world-atlas`).
