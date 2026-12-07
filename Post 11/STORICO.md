# Puntata 11 — Le scorie si possono riciclare? E il resto dove va?

(Storico di lavoro, copia del README della cartella `ep11/`. Per ricostruire il video: `README.md` di questa cartella.)

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p11`; versioni in `versioni/p11-v<k>`). Come si lavora: `piano app/app.md` nel progetto. Note su dati, fonti e gancio: `nuclearechiaro video 11/scaletta.md` nel progetto.

**Stato: pubblicata il 07/12/2026.** Video finale dalla v9 dell'animazione con la **voce originale** (nessun ritocco al passaggio B2→B3, scelta dell'autore): 1080×1920, 30 fps, 83,96 s (2519 fotogrammi), −16 LUFS, sottotitoli impressi. Copertina «LE SCORIE / SI RICICLANO» sulla vitrificazione (`video/make_cover11.py`, sfondo con inquadratura dedicata `&cam=4.45,2.1,10.8,4.5,0.8,0` a 36,8 s) e descrizione (`descrizione.md` del progetto). Archivio completo: `Post 11/`.
La v1 (01/12/2026, 77,7 s, 540×960, senza audio) è stata fatta subito dopo la scaletta, senza approvazione, su richiesta dell'autore (solo per questa puntata).

## Idea visiva
- **Gancio (B1):** nessuna dissolvenza e nessun saluto: il primo fotogramma ha già la lampadina accesa con una pastiglia di combustibile al posto del filamento, e la mascotte nell'angolo; la voce parte a 0,2 s.
- **Lampadine (B2–B3):** zoom indietro su dieci lampadine appese (nove con il filamento a spirale); frecce verdi del riciclo intorno a quella con la pastiglia; bandiera francese, clessidra e Italia nel primo piano.
- **Piscina delle puntate 9–10 (B4)**, calma, come sfondo della torta 95/4/1.
- **Impianto di riciclo in sezione (B5–B8)**, da sinistra a destra: cella della cesoia (l'elemento è fatto di 4 pezzi che la lama taglia uno alla volta), vasca di acido con il cestello (le pastiglie si sciolgono, restano i gusci), armadio con tre colonne (azzurro uranio, verde plutonio, arancione frammenti), pressa con il nastro e la barretta nuova (MOX), crogiolo con le perline di vetro e il contenitore inox che si riempie, testa di saldatura. I tubi sono di vetro e il liquido avanza dentro (`setDrawRange`).
- **Deposito in Finlandia (B9–B10):** terreno tagliato come una fetta di torta (una sola forma con i buchi del pozzo, del tunnel e dei fori); capannone con i pozzi di raffreddamento; la camera scende con la gabbia; contenitore di rame nel foro con gli anelli di bentonite; il tunnel si riempie di argilla.
- **Mappa (B11–B12):** Italia, Francia con la Corsica e Gran Bretagna in rilievo (sagome semplificate da coordinate), archi tratteggiati dalle quattro centrali a La Hague e Sellafield, cilindri di vetro che tornano, 51 puntini indicativi delle aree idonee, segnaposto che non si ferma mai.
- **Collina con la centrale (B13–B14):** lampadina (richiamo al gancio), poi bicchiere, secchio e vasca che compaiono sulle parole; sopra, un cilindro di vetro scuro che oscilla fra le tre.

## Dove si corregge
| Cosa | File |
|---|---|
| Tempi delle battute, passaggi fra i mondi (`SWITCH`), WARP | `video/tempi.js` |
| Lampadine, pastiglia nel bulbo, frecce del riciclo, camera B1–B3 | `video/scene/lampadine.js` |
| Piscina (sfondo della B4) | `video/scene/piscina.js` |
| Impianto: cesoia, vasca, colonne, tubi, pressa, barretta, crogiolo, contenitore, saldatura, camera B5–B8 (tempi in testa al file) | `video/scene/impianto.js` |
| Deposito: superficie, capannone, torre, pozzo, tunnel, fori, argilla, camera B9–B10 | `video/scene/deposito.js` |
| Mappa: sagome dei paesi, centrali, archi, contenitori, puntini, segnaposto, camera B11–B12 | `video/scene/mappa.js` |
| Collina con la centrale (B13–B14) | `video/scene/mondo11.js` |
| Primo piano: bandiera, clessidra, Italia, torte, righelli del tempo, lampadina, bicchiere, secchio, vasca, vetro | `video/scene/primopiano11.js` |
| Modellini: fusto, elemento, pastiglia, contenitore inox, contenitore di rame, bandiere (it, fr, fi, uk), freccia | `video/scene/oggetti.js` |
| Mascotte | `video/mascotte11.js` |

## Tempi (scaletta)
B1 0,2–2,7 · B2 3,2–7,7 · B3 8,2–12,7 · B4 13,2–19,2 · B5 19,7–24,7 · B6 25,2–29,7 · B7 30,2–34,7 · B8 35,2–41,7 · B9 42,2–48,7 · B10 49,2–53,7 · B11 54,2–59,2 · B12 59,7–64,2 · B13 64,7–71,7 · B14 72,2–75,7 · paesaggio pulito 76,2–77,7.
Mondi: lampadine → piscina 13,0 → impianto 19,5 → deposito 42,0 → mappa 54,0 → collina 64,5.

## Rendering
Prova: `PAGE='ep11.html?w=540&h=960' VW=540 VH=960 node render.js still 0,6,15,21.5,28.5,32.5,38.6,46.4,52.8,57.8,63.5,70.8`.
Video a metà risoluzione (tre processi, circa 3 minuti): `seg 0 777 a.mp4`, `seg 777 1554 b.mp4`, `seg 1554 2331 c.mp4`.

## Codice: dove si trova
Cartella `ep11/` del repository (arrivata su GitHub con il ramo `post11`, pull request #5, insieme all'archivio `Post 11/`); copia del codice anche nel progetto, `nuclearechiaro video 11/codice/`.

## Voce, audio e finale (04/12/2026, sera)
L'autore era in partenza e ha chiesto audio e sottotitoli **senza revisione dell'animazione** (solo per questa volta).
- **Voce:** `sorgenti/p11-voce-mejorada-v2.mp3` (9 battute modificate durante la registrazione). `audio/build_audio.sh` rifà tutto da zero: `detect11.py` (21 frasi a −50 dB) → `voice_ep11.py` (montaggio, pause 0,85 s, WARP `warp11.json`, labiale `video/lip11.js`) → `music11.py` (strumenti in `strumenti11.py`) → `mix11.py` (−16 LUFS, musica a −16 dB) → `video/make_subs11.py`.
- **Taglio:** nella B11 tolta la frase «Il vetro è tornato qui,» (73,99–75,04 s della registrazione): non è vero, i residui vetrificati devono tornare entro il 31/12/2040 (Accordo di Lucca rinnovato il 02/02/2026). Resta «Ma il deposito nazionale noi ancora non ce l'abbiamo.»
- **Animazione:** le scene restano sui tempi della scaletta v1; la WARP salta la B3 della v1 (7,9–12,85) dentro il lampo. Mascotte con `angoloBasso` (standard dalla puntata 9).
- **Finale:** `video/run_render.sh` (1080×1920, 2519 fotogrammi, circa 10 minuti con due processi) e `video/assemble.sh` → `nuclearechiaro_ep11_sottotitoli.mp4` e `nuclearechiaro_ep11.mp4` (83,96 s), caricati nell'app (`puntate/p11.finale`, `versioni/p11-v3`). Copertina e descrizione ancora da fare.

## Raccordo della voce B2→B3 (05/12/2026) — provato e poi scartato
Le battute 1–2 sono state registrate in un secondo momento e all'attacco della B3 la voce diventa di colpo più grave. Provate molte varianti (`raccordo_b3.py`, `accelera_b3.py`, `varianti_b3.py`): tono alzato all'attacco della B3 che torna normale, B3 accelerata, poi abbinamento spettrale del timbro delle B1–B2 al resto (`abbina_timbro.py`, scelto con la distanza MFCC). L'autore l'aveva accettato, ma **prima di pubblicare ha scelto la voce originale**: `build_audio.sh` oggi monta la registrazione così com'è; il ritocco si riottiene con `RITOCCO=1`.

## Correzioni dell'animazione (07/12/2026, note dell'autore)
- **v4:** tolto il riflesso grigio (rettangolo) dentro le lampadine; frecce del riciclo che girano nel verso delle punte; righelli del tempo con titolo «Anni per tornare alla radioattività naturale», nomi delle righe e numeri (scala 0–120.000 anni).
- **v5:** bandiera francese su un'asta che sventola nella parte bassa della prima scena (al posto dell'icona); al posto della torta, una pastiglia usata che si divide (U grigia, pezzetto verde «Pu», pezzo rosso «Frammenti di fissione»), ripresa nella B6 con le frecce; bandiera dell'impianto non più coperta dalla lesena; segnaposto della mappa inclinato verso la camera con il «?».
- **v6:** pastiglia più grande, più in basso e centrata; normali lisce (niente strisce), niente aloni dentro i pezzi; «Pu» sopra e «Frammenti di fissione» sotto.
- **v7:** bandiera che sventola di più (`creaBandiera(…, amp)`); nella B6 «96%» al posto della U e niente fetta rossa; lampadina finale meno luminosa; coperchio del contenitore appeso alla testa di saldatura (prima compariva dal nulla).
- **v8:** nastro delle pastiglie MOX e pressa a velocità costante nel tempo del video (prima seguivano la WARP e acceleravano a 0:28); pannello dei righelli che entra in 0,7 s di video; blocco di vetro finale chiaro (prima sembrava nero).
- **v9:** pastiglia intera finché non si divide (prima si vedevano i tagli); pezzi colorati con `polygonOffset` (niente sfarfallio); entrata e uscita della pastiglia in tempo video; opacità di partenza salvata sul materiale (i bordi delle barre condividono il materiale e restavano trasparenti); contenuto del pannello centrato, numeri dentro la barra.
- **Lezione:** gli eventi legati alla WARP accelerano o rallentano dove cambia la pendenza; per entrate, uscite e movimenti continui conviene usare il tempo del video (`fwarp`).
