# Puntata 9 — Da dove arrivano le scorie?

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p9`; versioni in `versioni/p9-v<k>`). Come si lavora: `piano app/app.md` nel progetto. Note su dati e fonti: `nuclearechiaro video 9/scaletta.md` nel progetto.

**Stato:** v1 (29/11/2026), 85,9 s, 540×960, senza audio (labiale simulato), sui tempi della scaletta (versione 49 di `scalette/p9`, 14 blocchi).

## Idea visiva
Si parte e si torna sulla collina con la centrale della libreria comune; in mezzo tre mondi raggiunti con il lampo chiaro: le barrette nell'acqua (puntata 4), gli atomi dentro la pastiglia, la piscina del combustibile in sezione. L'autore ha chiesto geometrie non troppo semplici: fusti torniti con bordi e cerchi, ammaccature, pastiglie smussate, elementi di combustibile 6×6 con griglie, rastrelliera, carroponte con l'asta telescopica, ringhiere, rifiuti riconoscibili (guanti, tute, filtri a pieghe, gomiti di tubo, travi, valvole), piscine olimpiche con corsie e blocchi di partenza.

## Dove si corregge
| Cosa | File |
|---|---|
| Tempi delle battute, passaggi fra i mondi (`SWITCH`), WARP | `video/tempi.js` |
| Collina: fusto «paura» che cola (B1), cielo rosso, camera verso la cupola (B2), fusti e rifiuti (B17), omino (B11), centrale spenta (B13), piscine olimpiche (B14), camere | `video/scene/mondo9.js` |
| Barrette, sportelli della guaina, pastiglia che esce (B2–B3), pastiglia della B8 | `video/scene/barrette.js` |
| Atomi: fissione di A su «spacca», rimbalzo su N1, frammenti che restano, alone rosa, beta e gamma, altre fissioni nello zoom indietro | `video/scene/atomi9.js` |
| Piscina in sezione: vasca, acqua, rastrelliera, Čerenkov, elemento caldo calato dal carroponte, onde di radiazione, omino con il casco | `video/scene/piscina.js` |
| Primo piano: torta 95/4/1, mattone, bilancia con il foglio, ospedale, fabbrica, provette, fusto | `video/scene/primopiano9.js` |
| Modellini: fusto, pastiglia, omino, rifiuti, simbolo «morbido» | `video/scene/oggetti.js` |
| Mascotte | `video/mascotte9.js` |

## Tempi (scaletta)
B1 0,5–3,0 · B2 3,5–9,5 · B3 10,0–14,0 · B4 14,5–21,5 · B5 22,0–28,0 · B6 (b8) 28,5–35,5 · B7 (b9) 36,0–41,0 · B8 (b10) 41,5–45,5 · B9 (b17) 46,0–54,0 · B10 (b11) 54,5–62,5 · B11 (b13) 63,0–70,0 · B12 (b14) 70,5–75,5 · B13 (b15) 76,0–81,0 · B14 (b16) 81,5–83,9 · paesaggio pulito 84,4–85,9.
Mondi: collina → barrette 5,7 → atomi 11,2 → barrette 28,6 → piscina 36,0 → collina 46,0.

## Rendering
Prova: `PAGE='ep9.html?w=540&h=960' VW=540 VH=960 node render.js still 1,16,40,52`. Per provare un'inquadratura della collina: `&cam=x,y,z,gx,gy,gz`.
Video a metà risoluzione (due processi): `seg 0 1289 a.mp4` e `seg 1289 2577 b.mp4`.
