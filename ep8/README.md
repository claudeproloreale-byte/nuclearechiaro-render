# Puntata 8 — Dove finisce l'acqua calda?

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p8`; versioni in `versioni/p8-v<k>`). Come si lavora: `piano app/app.md` nel progetto. Note su dati e fonti: `nuclearechiaro video 8/scaletta.md` nel progetto.

**Copertina (30/11/2026):** `video/make_cover8.py`, scelta dall'autore: A senza punto esclamativo, «NON È / FUMO» (`make_cover8.py sfondo_87,5.jpg copertina_ep8.jpg "NON È" "FUMO"`). Tre prove: A «NON È / FUMO!» sul fotogramma a 87,5 s della v11 (inquadratura larga sulle torri), B stesso titolo sul fotogramma a 1,4 s (B1, torre dal basso), C «COS'È / QUELLA / NUVOLA?» sullo sfondo di A. Descrizione nel progetto: `nuclearechiaro video 8/descrizione.md`.
**Stato:** v11 (29/11/2026), 94,5 s, 540×960, voce e sottotitoli. Via di mezzo chiesta dall'autore: `PB` = 0,85 s e `CODA` = 0,85 in `voice_ep8.py`. Rendering: `seg 0 1417` e `seg 1417 2835`.
**Stato:** v10 (29/11/2026), 91,4 s, 540×960, voce e sottotitoli. Seconda registrazione `p8-voce_2-mejorada-v2.mp3` (B1 rifatta, 32 frasi); in `voice_ep8.py` `PB` = 0,7 s (prima 1,0) e `CODA` = 0,7 (dopo l'ultima ancora di una battuta l'animazione può accelerare fino a ×1,4). Tolti i tre puntini dopo «la turbina». Rendering: `seg 0 1371` e `seg 1371 2743`.
**Stato:** v9 (29/11/2026), 99,5 s, 540×960, con la voce e i **sottotitoli** impressi (`video/make_subs8.py` → `video/subs/ep8.ass`, testo confermato dall'autore: B10, B11 e B13 come registrate, «è acqua che sale in cielo»). Stessi tempi della v8.
- **v8:** voce dell'autore `p8-voce_1-mejorada-v2.mp3` (99,4 s, nell'app in `audio/p8.registrazione`; `audio/voce_in.wav` non è nel repository). `audio/detect8.py` → `phrases_raw.json` (31 frasi), `audio/voice_ep8.py` (montaggio, WARP in `audio/warp8.json` copiata in `video/tempi.js`, labiale `video/lip8.js`; la B1 si stringe sulla voce), `audio/music8.py` (musica ed effetti), `audio/mix8.py` (tracce per l'app e mix di riferimento). B10 e B11 registrate con parole diverse dalla scaletta: nella B10 l'ordine è pioggia → «evapora» → aria, quindi in `regia.js` `vapore` 60,3–61,3 e `aria` 61,8–64,4. Rendering: `seg 0 1493` e `seg 1493 2986`.
- **v7:** nota della v6: nella B1 la mascotte indica la nuvola con la mano sinistra (`handL`, posa `NUVOLA`, con piccolo movimento 1,0–3,0) e guarda in alto a sinistra; occhi spalancati (`wide`) spostati sulla B1. `comune/mascotte.js` accetta ora `handL` facoltativo (le altre puntate non cambiano).
- **v6:** nuove B1 («Questo NON È FUMO!», 2,5 s) e B2 (6,5 s) dell'autore. `B.b1` = 0,5–3,0, `B.b2` = 3,5–10,0; camera B1a→B1b entro 3,0, poi sale fino a CAM_B2 a 9,6; `PENTOLA` = 6,8–10,4; mascotte: sopracciglia e dito 0,6–3,5, sorriso pieno da 6,5. Il resto del video non si sposta.
- **v5:** note della v4:
  - B6: le sferette del terzo circuito (`terHot`, `terCold`) sono visibili solo con `ct > 0,02` (prima spuntavano dalle curve come un segno giallo per tutto il video); scala 1 + 0,55·ct.
  - B8: tubi del terzo circuito più grossi (raggio 0,11 invece di 0,085, anche verso la torre); `CAM_MARE` = [0,9, 6,0, −3,5 → 0,9, 2,2, −37,5].
- **v4:** note della v3:
  - B2: pentola con maniglie a linguetta (`CapsuleGeometry`), acqua a y 0,1 e vapore che nasce sopra il bordo (niente zona bianca dentro).
  - B5: pavimento sotto le icone carbone e gas (`pavimento`); nella centrale a gas una fiammella blu al posto della sfera.
  - B6: `CIRC` = primario 31,5 · secondario 32,3 · terzo 33,1 (prima 31,9 / 33,1 / 34,9): il «lampeggio» (sferette arancioni e blu che si gonfiano fuori dai tubi) si vede appena la camera è sul condensatore. Il tubo caldo verso la torre ha l'emissivo arancione.
  - B8: `CAM_MARE` più indietro e più in alto.
  - B9: icona del fiume semplificata (niente prato né canne).
**Stato:** v3 (28/11/2026), 85,4 s, 540×960, senza audio (labiale simulato).
- **v3:** tolta la B13 (estate sul grande fiume) per accorciare il video; B14 e B15 anticipate di 8,5 s. Corrette le 3 note della v2:
  - B2: disco della pentola più grande (raggio 0,66) e più al centro (x 0,36, y 1,58).
  - B6: verso la torre i capi del terzo circuito sono scambiati (caldo esce a destra e passa davanti, freddo a sinistra e resta dietro): i tubi non si incrociano più. Sul mare restano come prima.
  - B9: icona del fiume ridisegnata (prato ovale, fiume che serpeggia e si allarga, increspature, canne), un po' più grande.
  - Il sito del grande fiume resta nel mondo (dietro la collina) ma non si vede più; `estate`, `pesciFiume`, `fiumeG` a 0.
- **v2:** corrette le 9 note della v1 e la B9 nuova della scaletta.
  - B9: niente più giro verso il carbone; torta 26% azzurro (con una torre) / 74% bianco (con un fiume), dalle ore 12 in senso orario.
  - B13: la collina gira sulla centrale del grande fiume (senza torri, al posto del sito a carbone). Presa a monte e scarico a valle; su «abbassa la potenza» la macchia tiepida si restringe.
  - Traliccio tolto ovunque. Nella centrale con le torri non c'è il cavo; sul mare e sul fiume il cavo esce dall'alternatore e va a sinistra, fuori dall'inquadratura.
  - Terzo circuito davanti alla centrale: esce dalla parete davanti della sala turbine, corre a terra verso sinistra ed entra nella torre dal davanti (caldo fuori, freddo dentro). B12 inquadra i due tubi fra torre e sala.
  - Torre: ugelli più in alto (y 2,55), l'acqua cade per un tratto più lungo; fascia rossa davanti disegnata dopo il guscio (non sparisce più all'apertura).
  - Termometri (B5, B13) in dischi più grandi; omino (B11) in un disco più grande con il cielo di notte, luna, stelle e fiocchi.
  - Sul mare: presa a destra e scarico a sinistra, così i tubi non si incrociano.
- **v1:** bozza 1 dell'animazione sui tempi della scaletta.

## Idea visiva
Collina che ruota come un piccolo pianeta (come nella puntata 2) con tre luoghi: la centrale con le due torri e un fiume davanti (centro), la stessa centrale in riva al mare senza torri (a sinistra, B8), la stessa centrale su un grande fiume senza torri (a destra, B13). Il gancio (B1) è la torre vista dal basso con il pennacchio che sale; nella B10 la torre diventa trasparente e si vede come funziona dentro.

## Dove si corregge
| Cosa | File |
|---|---|
| Camere, rotazioni della collina, aperture di cupola, sala turbine e torre, circuiti accesi, estate | `video/scene/regia.js` |
| Collina, cielo, nuvole, fiume, sito mare (spiaggia, presa e scarico, macchia tiepida, pesci), sito del grande fiume (B13) | `video/scene/mondo.js` |
| Centrale: cupola con l'interno, sala turbine con turbina, alternatore e condensatore, circuito secondario, terzo circuito (tubi verso la torre o l'acqua), cavo, bandiera | `video/scene/centrale8.js` |
| Torre: guscio con la metà davanti apribile, colonnine, vasca, riempimento, ugelli, pioggia, frecce d'aria, vapore dentro | `video/scene/torre.js` |
| Pennacchi e fumo (trama delle nuvole) | `video/scene/fumo.js` |
| Acqua (increspature, riflessi, macchia tiepida) | `video/scene/acqua8.js` |
| Primo piano: pentola (B2), torta 1/3–2/3 (B4), termometro (B5), icone carbone e gas (B5), torta 26/74 (B9), omino con il fiato (B11), termometro del fiume (B13) | `video/scene/primopiano.js` |
| Mascotte (espressioni, dito alzato, annuisce, indica i commenti) | `video/mascotte8.js` |
| Tempi delle battute, WARP | `video/tempi.js` |
| Montaggio | `video/ep8.js` |

## Tempi (scaletta)
B1 0,5–5,0 · B2 5,5–10,0 · B3 10,5–14,5 · B4 15,0–22,0 · B5 22,5–29,0 · B6 29,5–36,0 · B7 36,5–42,0 · B8 42,5–48,5 · B9 49,0–56,0 · B10 56,5–64,0 · B11 64,5–71,0 · B12 71,5–75,5 · (B13 tolta) · B14 76,0–80,5 · B15 81,0–83,4 · paesaggio pulito 83,9–85,4.
Rotazioni della collina: verso il mare 42,7–44,5, ritorno 49,0–50,8 (la rotazione verso il grande fiume è stata tolta con la B13). Torta della B9: 51,7–56,4.

## Rendering
Prova a metà risoluzione: `PAGE='ep8.html?w=540&h=960' VW=540 VH=960 node render.js still 2,20,46,61,80`.
Video intero a metà risoluzione (circa 0,2 s per fotogramma, due processi): `seg 0 1281 a.mp4` e `seg 1281 2562 b.mp4`.
`node_modules`: come la puntata 7 (`npm install` nella cartella `video`).
