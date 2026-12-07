# Puntata 12 — Chernobyl, parte 1: cosa è successo?

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p12`; versioni in `versioni/p12-v<k>`). Come si lavora: `piano app/app.md` nel progetto. Note su dati, fonti e semplificazioni: `nuclearechiaro video 12/scaletta.md` nel progetto.

**Stato:** v1 (07/12/2026), 90,8 s, 540×960, senza audio, sui tempi della scaletta (versione 5 di `scalette/p12`, 13 blocchi).
**Puntata senza mascotte** (scelta dell'autore): niente `mascotte12.js` né labiale; il gesto finale verso i commenti è una freccia bianca nel primo piano.

## Idea visiva
- **Gancio (B1):** primo fotogramma con la scritta «Chernobyl / 26 aprile 1986 · ore 1.20» (eccezione alla regola delle scritte, chiesta dall'autore) sulla centrale di notte: quattro blocchi, sala turbine lunga, ciminiero a strisce fra il 3 e il 4. La camera avanza verso il blocco 4, poi stacco sulla sala controllo con l'orologio rosso 1:20.
- **Impianto in sezione (B2–B3, B5–B9):** turbina e alternatore in alto, coperchio con i tubi delle barre, nocciolo tagliato (mattoni di grafite, canali d'acqua con le barrette arancioni, quattro barre di controllo grigie con la punta nera di grafite), pompe sul collettore, diesel con la clessidra, cavo giallo con la spina della rete. Bolle di vapore nei canali.
- **Atomi (B4):** mondo degli atomi della libreria comune con lo xeno: nuclei viola più piccoli (22 nucleoni) che compaiono uno alla volta e assorbono i neutroni. Orologio che corre di 10 ore nel primo piano.
- **Sala controllo:** orologio 1:23 (B6) e pulsante di emergenza premuto da una mano giocattolo (B7).
- **Esplosioni (B8–B10):** il coperchio salta di traverso (lampo chiaro); bollicine di idrogeno che salgono; lampo giallo, esterno con il tetto del blocco 4 squarciato, detriti di grafite, cielo rosso, bagliore e fumo, poi giorno grigio.
- **Pripyat (B11):** palazzi, ruota panoramica gialla, autobus che si allontanano; poi alberi cresciuti fra le case.
- **Mappamondo (B12)** con il punto interrogativo che salta; **collina con la centrale italiana (B13)** e freccia verso i commenti.

## Dove si corregge
| Cosa | File |
|---|---|
| Tempi delle battute, passaggi fra i mondi (`SWITCH`), WARP | `video/tempi.js` |
| Centrale di notte, esplosione esterna, fumo, cielo | `video/scene/notte.js` |
| Sala controllo, orologio, pulsante, mano | `video/scene/sala.js` |
| Impianto: nocciolo, barre, bolle, coperchio, turbina, pompe, cavo, spina, diesel, clessidra, idrogeno; curve `potenza`, `vuoto`, `giri`, inserimento delle barre | `video/scene/impianto.js` |
| Atomi con lo xeno | `video/scene/atomi12.js` |
| Pripyat | `video/scene/pripyat.js` |
| Mappamondo | `video/scene/globo.js` |
| Collina con la centrale | `video/scene/mondo12.js` |
| Primo piano: titolo, lancette, vessel, contatore delle barre, anello, orologio, freccia, lampi | `video/scene/primopiano12.js` |

## Tempi (scaletta)
B1 0,3–4,8 · B2 5,3–11,8 · B3 12,3–19,3 · B4 (xeno, `b13`) 19,8–27,3 · B5 27,8–35,8 · B6 36,3–42,8 · B7 43,3–49,8 · B8 50,3–57,8 · B9 58,3–64,8 · B10 (`b14`) 65,3–69,8 · B11 (`b10`) 70,3–77,3 · B12 (`b11`) 77,8–83,3 · B13 (`b12`) 83,8–88,8 · paesaggio pulito 89,3–90,8.

## Rendering
Prova: `PAGE='ep12.html?w=540&h=960' VW=540 VH=960 node render.js still 0.5,4.4,8,15,23,30,33,37,41,44,48,52,55.5,60,62.5,67,72,80,86`.
Video a metà risoluzione (tre processi): `seg 0 908 a.mp4`, `seg 908 1816 b.mp4`, `seg 1816 2724 c.mp4`, poi unione con ffmpeg (`concat`) e `-crf 24 -movflags +faststart`.
