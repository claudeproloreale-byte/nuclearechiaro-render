# Puntata 10 — Perché le radiazioni possono fare male?

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p10`; versioni in `versioni/p10-v<k>`). Come si lavora: `piano app/app.md` nel progetto. Note su dati, fonti e gancio: `nuclearechiaro video 10/scaletta.md` nel progetto.

**Stato:** versione definitiva consegnata (04/12/2026 sera: registrazione con «120 TAC», gancio A, rottura «Cristallo»; 80,25 s; storia in fondo). 1080×1920, −16 LUFS, in `puntate/p10.finale` nell'app. Copertina e descrizione fatte.
- **v3 (5 note dell'autore sulla v2 e 3 blocchi cambiati):** aloni rossi sulle rotture del DNA; B10 con il contatore della puntata 9 (`creaContatore` in `primopiano10.js`), quadrante numerato 1 · 10 · 100 · 1000 in scala logaritmica, lancetta da 1000 a 1 fra 57,0 e 62,2, nuclei solo sotto il contatore; B9 scudi in fila orizzontale a y 0,75, goccia dritta, muro di mattoni, piastra d'acciaio di fronte; B7 icone e disegnini più grandi; B11 bilancia più in basso (y 0,85) senza lo sbuffo sopra la torre; B12 accorciata a 3 s («Scrivi la tua risposta nei commenti!»), niente fusto del riciclo: EXIT 72,7, END 74,2.
- **v2 (richieste dell'autore in chat sulla v1):** tolti gli anelli riparatori (ingombranti, comparivano dal nulla); al loro posto piccoli «dottori del DNA» (sfera bianca lucida con la croce rossa in rilievo verso la camera, fascia azzurra, braccia con i guanti blu) che entrano da fuori campo, si posano davanti alla crepa, stringono le braccia, la crepa si richiude, ed escono di nuovo fuori campo. Camera più lontana nella parte sul DNA (B1–B6). Mascotte con lo standard della puntata 9 (`angoloBasso(CORNER, t, 3.7, 4.4)`, libreria `comune/` aggiornata da `main`): tolto il rialzo nella piscina; negli atomi l'area libera per la mascotte è più in basso.

## Idea visiva
- **Gancio (B1):** nessuna dissolvenza e nessun saluto: il primo fotogramma ha già l'elica del DNA in diagonale con due crepe accese e la mascotte nell'angolo; la voce parte a 0,2 s.
- **DNA dettagliato:** filamenti di zucchero-fosfato a zig-zag (fosfati a sferette, zuccheri a pentagono), basi piatte ad anelli (A e G con anello doppio, T e C con anello singolo), legami a idrogeno (2 per A-T, 3 per G-C), piccoli sostituenti sugli anelli.
- **Crepe:** un tratto di filamento sparisce con lampo e schegge; resta acceso (bianco le rotture naturali, arancione quelle delle radiazioni) finché un «dottore del DNA» non lo richiude con un lampo verde (vedi v2).
- **Cellula (B3):** cromatina con i nucleosomi, nucleolo, nucleo a doppia membrana con i pori, citoplasma con mitocondri a creste, reticolo, Golgi, lisosomi, ribosomi; membrane «a bordo luminoso»; altre cellule intorno.
- **Radiazioni:** onde gamma (ondine gialle con la testa luminosa) ed elettroni beta (sferette con la scia). Nella B4 l'onda entra nella cellula e la camera la segue fino all'elica con uno zoom logaritmico.
- **Prato senza centrale** per la dose altissima (B5) e per l'asta delle dosi (B7): la malattia non va associata alla centrale.
- **Piscina della puntata 9** (B8–B9) con onde forti arancioni intorno all'elemento appena arrivato, poi onde gialle che si spengono nell'acqua; i tre scudi (acqua, cemento, acciaio) in colonna a sinistra.
- **Atomi (B10):** frammenti con l'alone rosa che decadono a metà per volta; nel decadimento beta un neutrone diventa protone (cambia colore) e parte un elettrone, nel gamma un anello giallo.

## Dove si corregge
| Cosa | File |
|---|---|
| Tempi delle battute, passaggi fra i mondi (`SWITCH`), WARP | `video/tempi.js` |
| Elica, crepe, riparatori, radiazioni, cromatina, nucleo, cellula, camere B1–B6 (`CK`) | `video/scene/dna.js` |
| Prato, omino che si siede e impallidisce (B5), camera del prato | `video/scene/prato.js` |
| Piscina, elemento caldo, onde forti (B8) e gialle (B9), omino col casco | `video/scene/piscina.js` |
| Atomi che si calmano (B10), ondate di decadimento (`ONDATE`) | `video/scene/atomi10.js` |
| Collina con la centrale (B11–B12) | `video/scene/mondo10.js` |
| Bilance (B5, B11), asta delle dosi (B7), scudi (B9), fusto con il riciclo (B12) | `video/scene/primopiano10.js` |
| Fusto, omino (con `siedi` e `pallido`) | `video/scene/oggetti.js` |
| Mascotte | `video/mascotte10.js` |

## Tempi (scaletta)
B1 0,2–3,7 · B2 4,2–8,2 · B3 8,7–12,2 · B4 12,7–21,7 · B5 22,2–29,2 · B6 29,7–35,7 · B7 36,2–43,2 · B8 43,7–50,2 · B9 50,7–55,2 · B10 55,7–62,7 · B11 63,2–68,7 · B12 69,2–72,2 · paesaggio pulito 72,7–74,2.
Mondi: DNA → prato 26,3 → DNA 29,5 → prato 36,0 → piscina 43,6 → atomi 55,6 → collina 63,0.

## Rendering
Prova: `PAGE='ep10.html?w=540&h=960' VW=540 VH=960 node render.js still 0,6,12.6,16.7,27.8,37,48.5,58.6,65`.
Video a metà risoluzione (due processi): `seg 0 1158 a.mp4` e `seg 1158 2316 b.mp4`.

## Codice: dove si trova
Come per la puntata 9, la sessione che ha fatto la v1 non aveva l'accesso in scrittura al repository: il codice è nel progetto, in `nuclearechiaro video 10/codice/video/` (stessa struttura del repository). Per rimetterlo in piedi: `git checkout ep8 && git checkout -b ep10`, copiare i file in `ep10/video/` e questo README in `ep10/README.md`, `cp -r ep8/video/fonts ep10/video/`, `cd ep10/video && npm install`.

### v4 (revisione della v3)
- DNA intatto nel primo fotogramma: le rotture partono a 0,3 s con la voce.
- Occhi della mascotte normali nel gancio (solo +8% su «rompe», 2,2–3,6 s).
- B7: cerchi delle icone come nella v2 (r 0,23), disegni più grandi (banana 1,7, aereo 1,6, roccia 1,6).

### v5 (revisione della v4)
- B7: asta in scala logaritmica (0,0001–10.000 mSv, numeri da 0,001 a 1000 a destra, «mSv» in cima; `fOf` in `primopiano10.js`). Banana 0,0001, volo 0,04, un anno di natura 2,4 mSv (UNSCEAR) al loro posto, con le didascalie «1 banana / 1 volo / 1 anno»; accanto al 100 la pillola «≈ 40 anni» (38,9 s). Etichette di testo con `etichetta()`.
- B9: goccia rifatta (lacrima vera, riflesso allungato, velo d'acqua con due cerchi).
- B10: due nuclei di uranio in più in alto, ai lati del contatore (±1,3; 2,15).

### v6 (revisione della v5)
- B7: tolta la pillola «≈ 40 anni»; ai 1000 mSv un quarto cerchio con tre elementi di combustibile roventi (barre rosse, `creaElemento` esportato da `piscina.js`) e la didascalia «scorie fresche», arriva a 38,8 s.

### v7 (revisione della v6)
- Fotogrammi neri nella B3 (9,7–10,8 s, solo a 540×960): nel materiale «a bordo luminoso» (`rimMat` in `dna.js`) `1 - abs(dot)` poteva diventare appena negativo e `pow` dava NaN, che il bagliore spargeva su tutto lo schermo. Ora `clamp(…, 0, 1)`. Controllo: luminosità media di ogni fotogramma con `signalstats`, nessuno nero.
- B10: l'InstancedMesh dei protoni aveva 8 istanze in più mai posizionate, bianche nell'origine (la «pallina bianca»). Ora conta esattamente NP.
- B7: didascalia «1 anno di vita» (radioattività naturale di un anno, 2,4 mSv); scorie fresche spostate a 5000 mSv (dose mortale presa in pochi secondi a 1 m da un elemento appena uscito), scritta su tre righe «pochi secondi / vicino alle / scorie fresche». `etichetta()` accetta più righe con `\n`.

### v8 (revisione della v7)
- B7: asta più alta (AH 3,6) e più a destra (x 0,33, y 0,7); cinque icone sfalsate su due colonne (interna −0,62, esterna −1,25), dal basso: «mangiare una banana» (0,0001), «volo Roma–New York» (0,04), «1 anno di radioattività naturale» (2,4), «scorie dopo 40 anni» (10, barre spente), «scorie fresche» (10.000). Le scorie = dose in pochi secondi a 1 m senza schermi; mille volte meno dopo 40 anni (come la B10). Segno della dose letale a 5000 mSv con teschietto e scritta a destra (39,5 s).

### v9 (revisione della v8)
- B7: colonne dei cerchi più vicine all'asta (interna −0,4, esterna −0,98).

### v10 (voce, sottotitoli, audio; 04/12/2026)
- Voce: `audio/p10-voce-mejorada-v2.mp3` (84,6 s, 23 frasi a −50 dB, `detect10.py`). Testo = scaletta (versione 20): non c'era un modello di trascrizione, le 23 frasi corrispondono una a una (durate e sillabe controllate). `voice_ep10.py` (metodo della puntata 9, pause 0,85 s, B1 stretta sulla voce, ancore stimate dalle sillabe: «rompe», «lo spezza», «Sopra», «millisievert», «sbagliata», «100», «prudenza», «acqua/cemento/acciaio», «commenti») → `warp10.json`, `phrases.json`, `battute.json`, `video/lip10.js`; `tempi.js` con WARP e labiale vero. Video 75,5 s (2265 fotogrammi).
- Sottotitoli: `video/make_subs10.py` → `subs/ep10.ass`, `.srt` (79 righe, max 20 caratteri; il primo già nel primo fotogramma).
- Audio: `strumenti10.py` (strumenti del canale), `music10.py` (musica + effetti, uno per evento), `gancio10.py` (gancio sonoro della B1, richiesta dell'autore: prove A «Battito», B «Pulsazione», C «Glitch», D «Kalimba forte»), `mix10.py <A|B|C|D|0>` (musica −16 dB, gancio circa 5,5 LU sotto la voce nella B1 e poi in dissolvenza fino alla fine della B3, mix −16 LUFS) → `mix10_<prova>.wav`. Nell'app la v10 usa la prova B, in attesa della scelta dell'autore.

### v11 (seconda registrazione, 04/12/2026 pomeriggio)
- La prima voce è stata scartata dall'autore (`audio/reg1/`, con una prima esportazione dei tempi con la B5 take 1). Nuova: `audio/p10_v2_1-mejorada-v2.mp3` (90,0 s, 19 frasi), tempi in `audio/p10-tempi.json` (esportazione delle 15:09 UTC). Testo dal file dei tempi del registratore (6 battute cambiate: B1 «Il tuo DNA si rompe miliardi di volte ogni secondo.», B2 «Eppure stai benissimo…», B4 «…la cellula lo ripara…», B5 con «che è l'equivalente di 120 TAC o 30000 radiografie, ci si ammala in qualche giorno», B6 «…invece…», B11 «Indovinello per voi: cosa dà più radiazioni…»). Video 80,1 s (2402 fotogrammi), 83 righe di sottotitoli.
- B5: «120 TAC» (take 2, circa 8 mSv a TAC); la prima esportazione dei tempi (take 1) diceva «12 TAC». Scaletta dell'app aggiornata al testo registrato.
- Gancio sonoro 4 dB più basso (`GANCIO_DB = -4` in `mix10.py`: circa 9,5 LU sotto la voce nella B1). Nell'app la v11 usa la prova B.

### v12 (04/12/2026)
- Gancio scelto dall'autore: A «Battito» (`mix10.py` lo usa di base e scrive le tracce `t_*.wav` con A).
- Lampi rossi delle rotture, schegge e bagliore verde delle riparazioni contati sul tempo del video (`fwarp` in `dna.js`: lampo 0,17 s, schegge 0,35 s, verde 0,3 s), così hanno tutti la stessa velocità anche dove la WARP rallenta (prima i lampi dopo «rompe» erano più lenti).
- Note di kalimba delle riparazioni circa 4 dB più basse (`ripara` in `music10.py`).
- Nell'app: `audio/p10` creato da Claude (registrazione convertita in WebM, tempi dal file del registratore) con le `tracce` della v12; `puntate/p10.step` = audio.

### Definitiva (04/12/2026)
- 1080×1920, 30 fps, 80,1 s; rendering in tre processi (`seg 0 801`, `801 1602`, `1602 2402`, circa 10 minuti), mix `mix10_A.wav` a 0 dB (−16,0 LUFS, picco −4,1 dBFS), x264 crf 21 con tetto 2,8 Mbit/s (29 MB, sotto il limite degli asset). Nell'app in `puntate/p10.finale` (con e senza sottotitoli).
- Asta della B7 di nuovo AH 3,2 e centro a y 0,95 (prima 3,6 e 0,7): a piena risoluzione la scritta «mangiare una banana» finiva sotto i sottotitoli. Rifatti solo i fotogrammi 1150–1450 e montati sul resto.
- Prima scena (v14 di `dna.js`, nota dell'autore del 04/12): la camera della B1–B2 segue il tempo del video, non quello di scaletta (la WARP correva a doppia velocità fino a «rompe» e poi rallentava: la striscia frenava di colpo), e scorre a velocità costante dal primo fotogramma, frenando solo nell'ultimo 20% prima dello zoom indietro. Rifatti i fotogrammi 0–240.
- Ultime correzioni prima della pubblicazione (04/12): `segI` in `dna.js` aveva 4 istanze in più, rimaste al centro dell'elica come una barretta blu (ora N*4); il raggio gamma della B4 parte da 90 unità (prima 30) ed entra da fuori campo; voce: `RITOCCHI` in `voice_ep10.py` (rumore di bocca 14,26–14,36 s della registrazione tolto, respiro 14,36–14,82 s −12 dB). Rifatti i fotogrammi 0–1200.
- Registrazione definitiva (04/12 sera): `audio/p10_v3-mejorada-v2.mp3`, quella vera con «120 TAC» (la precedente, con «12 TAC», è in `audio/reg2/`). B1–B4 identiche; a −50 dB la B5 esce come una frase sola e `voice_ep10.py` la divide nella pausa 29,10–29,70 s (`DIVIDI`). Video 80,25 s (2407 fotogrammi), rifatto intero a piena risoluzione (`fmuto5`).
- Zoom sulla cellula della B4 (v16 di `dna.js`): parte a 13,6 di scaletta (prima 12,95), quando il raggio gamma è già entrato in vista; il raggio parte a 12,2 (prima 12,55).
- Suono della rottura del DNA: `CREPA=1..4 python3 music10.py` → `sfx10_crepa<k>.wav` (1 «Scintilla», 2 «Schiocco», 3 «Pop», 4 «Cristallo»; 0 = quello di prima); `mix10.py A <file effetti> <uscita>`. Scelta dell'autore: 4 «Cristallo», ora predefinito (`CREPA` di base 4, scrive `sfx10.wav`).
- Copertina (04/12): scelta dell'autore fra tre prove (il colpo del raggio, il DNA che si rompe, la tempesta): la tempesta della B5 (`ep10.html?cover=1`, tempo del video 23,327 → `video/copertina_sfondo.jpg`; con `cover=1` la mascotte ora è nascosta), titolo «LE RADIAZIONI / E IL DNA» (`make_cover10.py`, Y0 330) → `video/copertina_ep10.jpg`, nell'app in `puntate/p10.finale.copertina`. Descrizione: `descrizione.md`.

