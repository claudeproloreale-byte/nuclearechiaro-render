# Post 15 — "La parola cancellata" (la risonanza magnetica nucleare)

Quindicesimo video del canale **Nucleare chiaro per tutti** (`nuclearechiaro`). Versione finale v14 del 23/12/2026.
Verticale 1080×1920, 30 fps, 82,1 s (2463 fotogrammi), −16 LUFS. Voce dell'autore; musica ed effetti sintetizzati via codice; sottotitoli impressi.

Argomento: perché la risonanza magnetica si chiamava «nucleare» e perché la parola è sparita; i protoni dell'acqua come piccole calamite, il magnete che ne allinea qualcuno, l'onda radio che li capovolge, il segnale che diventa immagine; il rumore delle bobine; niente raggi X e niente radioattività; il vero pericolo sono gli oggetti di metallo.

In questa cartella c'è tutto per ricreare il video. Usa la libreria `comune/`, che deve stare **accanto** a `Post 15/` (nel repository è già al suo posto).

## Contenuto

| Percorso | Cosa c'è |
|---|---|
| `output/` | `nuclearechiaro_ep15_sottotitoli.mp4` (**da pubblicare**), `nuclearechiaro_ep15.mp4` (senza sottotitoli), `ep15.srt`, `copertina_ep15.jpg` (scelta dall'autore; `copertina_A–D.jpg` sono le proposte) |
| `descrizione.md` | Descrizione del post |
| `sorgenti/` | La registrazione dell'autore |
| `audio/` | Script, `voice_fx.wav` (voce trattata) e `mix.wav` (traccia finale). Le altre tracce (`voce_in.wav`, `voice_edit.wav`, `sfx.wav`, `musica.wav`) si rigenerano con `build_audio.sh`. `voce.json` ha i tempi di battute e parole. `effetti14.py` e `musica14.py` contengono gli strumenti usati da `suoni.py` e `musica.py` |
| `video/` | Animazione (three.js): `ep15.html`, `ep15.js`, un file per scena in `scene/`, tempi, camera, resa, sottotitoli (`subs/`), font, dati. `copertine/fai.sh` rifà le copertine |
| `modelli/` | Script che creano corpo umano, oggetti di metallo e sezioni del cervello, con i file di MakeHuman necessari |
| `STORICO.md` | Note di lavoro dalla v8 alla v14, con i calcoli dei numeri sullo schermo. I percorsi citati sono quelli della cartella di lavoro `ep15/v8/` |
| `STORICO_v1-v7.md` | Note delle prime versioni |

## Requisiti
- Node.js 22, Google Chrome, ffmpeg con libass. Script pensati per Linux.
- In `video/`: `npm install`. Se Chrome non è in `/usr/bin/google-chrome`: `export CHROME=/percorso/di/chrome`.
- Python 3: `pip install numpy scipy soundfile opencv-python`; per i modelli anche `trimesh shapely`.

## Ricostruire il video
```
audio/build_audio.sh      # audio, labiale e sottotitoli: circa 10 secondi
video/run_render.sh       # video muto: circa un'ora con 2 core senza scheda grafica
video/assemble.sh         # unione: versione con e senza sottotitoli
```
Fotogrammi di prova: `cd video && node render.js still 1.6,36.6`.

Se si cambia la registrazione o il testo, i tempi delle parole vanno ricalcolati: serve il modello vocale `sherpa-onnx-nemo-fast-conformer-ctc-be-de-en-es-fr-hr-it-pl-ru-uk-20k` (rilasci GitHub di k2-fsa/sherpa-onnx, non incluso perché pesante), poi `pip install librosa onnxruntime` ed `export MODELLO=/percorso/del/modello`. Finché la voce resta questa si usano i tempi già salvati in `audio/allineamento.json`.

Verifica del 23/12/2026 (v14), da una copia di questa cartella: mix e sottotitoli rifatti identici byte per byte; sei fotogrammi di prova uguali al video finale, a parte la compressione (PSNR 36–40 dB). Il rendering completo da questa cartella non è stato rifatto.

## Materiali di altri
- Corpo umano: base di MakeHuman, asset **CC0** (`modelli/makehuman/LICENSE.ASSETS.md`).
- Terra: Blue Marble della NASA. Font: Poppins e Liberation Serif (licenza OFL).
- Le immagini del cervello sono **disegnate al calcolatore**: non sono un esame vero.
