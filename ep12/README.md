# Puntata 12 — Chernobyl, parte 1: cosa è successo?

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p12`; versioni in `versioni/p12-v<k>`). Come si lavora: `piano app/app.md` nel progetto. Note su dati, fonti e semplificazioni: `nuclearechiaro video 12/scaletta.md` nel progetto.

**Stato:** v11 (09/12/2026), 112,8 s, 540×960, senza audio, sui tempi della scaletta (versione 5 di `scalette/p12`, 13 blocchi).
v11 (09/12/2026): battute B1–B6 riscritte dall'autore e nuova B7 «effetto domino» (anello vapore → potenza → calore, lancetta, nocciolo che si arrossa); solo tempi nella `WARP` (vedi tempi.js) e comparsa più rapida dell'anello. Su richiesta dell'autore la vecchia B9 (B8 in scaletta, id b8) è divisa in due: b8 «punta di grafite» 68,8–74,3 e b15 «potenza, vapore, coperchio» 74,8–83,8, sugli stessi tempi del video.
v10 (terza revisione del 09/12/2026): titolo in Liberation Mono (più sobrio, contorno sottile, cursore a trattino); rotori della turbina con depthWrite sempre attivo (niente parti delle casse che spariscono di colpo); nella B3 BOLLE a sinistra e POTENZA a destra, freccia delle bolle che si allunga passando dall'azzurro al rosso; nocciolo che si arrossa con la potenza (emissiveMap della grafite); bagliori più tenui che si spengono piano entrando nel canale; autobus che partono più indietro e dissolvenza su «oggi» dal 76,1.
v9 (seconda revisione del 09/12/2026): la frase sulla punta di grafite passa nella B8 (B7 7,5 s, B8 15 s, nuova `WARP`); rotori della turbina disegnati prima delle casse (niente sfarfallio); scheda POTENZA a sinistra e l'altra a destra, scritta BARRE sul contatore, termometro più grande; dalle pompe al reattore un solo movimento di camera; Pripyat rifatta in metri (palazzi a pannelli con logge, autobus tipo LAZ che svoltano e spariscono dietro una torre, ruota panoramica vera, ombre e nebbia).
v8 (revisione del 09/12/2026): l'autore ha allungato le battute B2, B6, B7, B8 con spiegazioni in più (8, 17, 11, 9 s): le scene restano sui tempi di scaletta della v7 e la `WARP` in `tempi.js` le stira (vedi i commenti lì); pompe già aperte quando compaiono nella B6 e rallentamento più marcato (giri fino a 0,25); rotori della turbina che compaiono insieme alla trasparenza; niente alberi a Pripyat. **Attenzione:** i tempi nel codice sono quelli di scaletta della v7, quelli del video si ottengono con `fwarp`.
v7 (revisione dell'autore sulla v6, 6 note): titolo in FreeMono grassetto (stile macchina da scrivere, `fonts/FreeMonoBold.ttf`) e battuto più lentamente; pompe con depthWrite sempre attivo (niente pezzi che spariscono); nella B3 schede «BOLLE» (freccia in su con le bolle) e «POTENZA» (lancetta verso il rosso), la scheda della potenza ha sempre la parola «POTENZA»; banco della sala controllo ordinato a moduli e teca di vetro visibile; zoom della B8 con un solo movimento; mappamondo con i continenti veri semplificati a mano (`globo.js`, TERRE).
v6 (revisione dell'autore sulla v5, 8 note): titolo battuto a macchina lettera per lettera (Anonymous Pro grassetto, `fonts/AnonymousPro-Bold.ttf`, famiglia «Macchina») con il cursore; icone del primo piano rifatte come schede piatte «di vetro» disegnate su canvas (`primopiano12.js`); movimento semplice dalle pompe: indietro, poi gira sul reattore visto da davanti (11,0–15,2 e 39,6–43,4); zoom velocissimo dentro un canale prima del lampo verso gli atomi (18,8–19,6); scritta AZ-5 orizzontale; la piastra si spacca subito all'esplosione; mappamondo con texture liscia; freccia «Segui» più in alto.
v5 (revisione dell'autore sulla v4, 8 note + scaletta): tolto l'indovinello (b11), chiusura nuova sul mappamondo con la freccia verso «Segui» (b12, 77,8–84,8, fine a 86,8); turbina: trasparenza graduale di tutto (depthWrite sempre attivo, rotori sempre presenti), tolto il segno rosso sui giunti, sala quasi buia senza corrente con le luci rosse d'emergenza; allontanamenti graduali dalle pompe (11,0–15,0 e 39,6–43,4) passando di lato, pompe che si chiudono piano; icone del primo piano più grandi (raggio 0,58) con modellino e quadrante separati; anello delle frecce in senso antiorario; pulsante più grande con «AZ-5» e targhetta «SCRAM»; la piastra superiore si spacca in sei pezzi (0,65 s dopo il salto) che volano fuori campo.
v4 (note dell'autore sulla v3): barre di controllo più grosse (Ø 15 cm, esagerate) che si accendono di giallo quando la voce le nomina (B5 30,8–35,9; B7 45,2–49,9), punta di grafite arancione nella B7, inquadrature più vicine su B5 e B7; casse della turbina semitrasparenti dal 5,8 con i rotori e le file di pale che girano (`turbina.js`, `rotore`).
v3 (note dell'autore sulla v2): pompe che diventano semitrasparenti e mostrano girante, albero, rotore e statore con l'acqua che passa (B2 e B6); sala controllo rifatta (pannelli disegnati con sinottici, strumenti, registratori, quadro delle barre con le lancette, banco con le chiavi); inquadrature del reattore più larghe e dall'alto in diagonale, con separatori e pompe; nella B8 zoom su un canale con le bolle che crescono e il vapore; esplosione della piastra rifatta (getto di vapore e polvere, piastra che vola e ricade di traverso con i monconi dei canali, tappi e tubi che volano, ponte della macchina di carico che si piega).
La v1 (schema giocattolo dell'impianto) **non è piaciuta all'autore**: «più realistico, un modello 3D vero dove si vede il reattore RBMK». Nella v2 l'impianto schematico (`impianto.js`) è sostituito dal modello 3D del reattore in scala (`rbmk.js`) e dalla sala turbine (`turbina.js`); centrale di notte e sala controllo più realistiche.
**Puntata senza mascotte** (scelta dell'autore): niente `mascotte12.js` né labiale; il gesto finale verso i commenti è una freccia bianca nel primo piano.

## Idea visiva
- **Gancio (B1):** primo fotogramma con la scritta «Chernobyl / 26 aprile 1986 · ore 1.20» (eccezione alla regola delle scritte, chiesta dall'autore) sulla centrale di notte: quattro blocchi, sala turbine lunga, ciminiero a strisce fra il 3 e il 4. La camera avanza verso il blocco 4, poi stacco sulla sala controllo con l'orologio rosso 1:20.
- **Sala turbine (B2, 5,1–8,6):** turboalternatore da 500 MW (alta pressione, quattro corpi di bassa, alternatore) con i giunti che girano; alle 7,0 la corrente esterna se ne va: le luci sfarfallano e restano basse, i giunti rallentano.
- **Reattore RBMK in 3D (B2–B3, B5–B9; `rbmk.js`), misure vere in metri:** nocciolo di grafite Ø 11,8 × 7 m con spicchio di 90° tagliato verso la camera; sulle due facce del taglio i canali (tubi di zirconio, combustibile, bolle di vapore) e le barre di controllo (assorbitore scuro + punta di grafite); involucro, serbatoio d'acqua, sabbia e calcestruzzo del pozzo; piastra inferiore e piastra superiore «Elena» con il pavimento dei tappi; macchina di carico; quattro separatori di vapore con i tubi; otto pompe principali (motore verde, giunto che gira), collettori e tubi sotto il nocciolo. Cronometro nel primo piano per il minuto dei diesel.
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
| Reattore RBMK 3D: pozzo, nocciolo, canali, barre, bolle, piastre, pavimento, macchina di carico, separatori, pompe, idrogeno, camere (`?cam=x,y,z,gx,gy,gz` per provarne una) | `video/scene/rbmk.js` |
| Sala turbine | `video/scene/turbina.js` |
| Curve nel tempo: `potenza`, `vuoto`, `giri`, inserimento delle barre, eventi | `video/scene/curve.js` |
| Materiali e texture (luce d'ambiente, calcestruzzo, pannelli, facce tagliate) | `video/scene/materiali.js` |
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
