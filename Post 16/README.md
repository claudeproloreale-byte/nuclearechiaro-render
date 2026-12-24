# Post 16 — "La fissione è stata capita a Natale" (Lise Meitner)

Sedicesimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`), speciale Natale. Pubblicato il 24/12/2026.
Verticale 1080×1920, 30 fps, 45,9 s (1377 fotogrammi), −14 LUFS con picco −1,6 dB. Voce dell'autore; musica («Stille Nacht», 1818, pubblico dominio) ed effetti sintetizzati via codice; sottotitoli impressi.

Argomento: Svezia, Natale 1938. Lise Meitner riceve la lettera di Otto Hahn sul bario trovato nell'uranio, ne parla con il nipote Otto Frisch camminando nella neve e insieme capiscono che il nucleo si spacca come una goccia.

In questa cartella c'è tutto per ricreare il video. Usa la libreria `comune/`, che deve stare **accanto** a `Post 16/` (nel repository è già al suo posto).

## Contenuto

| Percorso | Cosa c'è |
|---|---|
| `output/` | `nuclearechiaro_ep16_sottotitoli.mp4` (versione finale), `nuclearechiaro_ep16.mp4` (senza sottotitoli), `ep16.srt`, `copertina_A.jpg` (pallina-nucleo, consigliata) e `copertina_B.jpg` (Lise e il nipote) |
| `descrizione.md` | Descrizione del post |
| `sorgenti/` | La registrazione dell'autore |
| `audio/` | `testo16.py` (testo), `voce16.py` (montaggio della voce, tempi, labiale), `audio16.py` (musica, effetti, mix), `voice_fx.wav` (voce montata), `mix16.wav` (traccia finale), `battute.json` e `parole.json` (tempi) |
| `video/` | Animazione (three.js): `ep16.html`, `ep16.js`, un file per scena in `scene/`, tempi, mascotte, sottotitoli (`subs/`), font |

## Requisiti
- Node.js 22, Google Chrome, ffmpeg con libass. Script pensati per Linux.
- In `video/`: `npm install`. Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`.
- Python 3: `pip install numpy scipy soundfile pillow`.

## Ricostruire il video
```
audio/build_audio.sh      # voce, labiale, mix e sottotitoli
video/run_full.sh         # video muto: circa 8 minuti con 2 core senza scheda grafica
video/assemble.sh         # unione: versione con e senza sottotitoli
video/copertine.sh        # le due copertine
```
Fotogrammi di prova: `cd video && PAGE=ep16.html VW=1080 VH=1920 node render.js still 1.6,19.4`. Prova veloce a metà risoluzione: `video/run_half.sh`.

`run_full.sh` salta i tratti già pronti in `full/`: dopo una modifica vanno cancellati quelli interessati (o tutta la cartella).
Non lanciare `testo16.py` da solo: riscrive i tempi veri della voce con quelli stimati a sillabe.

Verifica del 24/12/2026, da una copia di questa cartella: mix, tempi, sottotitoli e copertine rifatti identici; sei fotogrammi di prova uguali al video finale, a parte la compressione (PSNR 33–40 dB). Il rendering completo da questa cartella non è stato rifatto.

## Dove si corregge

| Cosa | File |
|---|---|
| Tagli della voce, respiri, tempi delle parole | `audio/voce16.py` |
| Musica, effetti, volumi | `audio/audio16.py` |
| Bosco: pallina-nucleo (B1), passeggiata (B4), tronco e E = mc² (B6), alberi (B7–B8) | `video/scene/bosco.js` |
| Stanza d'albergo e lettera (B2) | `video/scene/albergo.js` |
| Uranio, bario, goccia che si spacca (B3, B5) | `video/scene/atomi16.js`, `nucleo.js` |
| Titolo, targhette, cartina | `video/scene/primopiano16.js` |
| Lise e Otto: corpo, viso, palpebre, braccia, pose | `video/scene/personaggi.js` |
| Movimenti di camera senza fermate | `video/scene/fluido.js` |
| Mascotte | `video/mascotte16.js` |

Scene, musica, effetti e sottotitoli si agganciano alle parole con `P('b5', 'spaccare')` (`video/tempi.js`).
