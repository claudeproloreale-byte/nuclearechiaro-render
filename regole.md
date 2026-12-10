# Regole del canale (per fare e correggere i video)

Versione corta e operativa. Identità, piano editoriale, pubblicazione e storia delle decisioni: `nuclearechiaro video 2/CANALE.md`.

## Formato
- Reel verticale 1080×1920, 30 fps, H.264 + AAC. Durata 30–120 s (decisione dell'autore del 26/11/2026; prima 30–60 s).
- Zone sicure: niente di importante nel 10% in alto e nel 20% in basso; a destra, dal 55% all'88% dell'altezza, la colonna dei pulsanti: vuota.
- Ultimo secondo e mezzo: paesaggio pulito, senza mascotte.
- Apertura calma, un'informazione alla volta; schemi riassuntivi a schermo qualche secondo; zoom lenti, senza scatti.

## Scritte e sottotitoli
- **Refusi nei testi dell'autore (voce della scaletta, battute): correggerli sempre**, senza chiedere (scelta dell'autore, 09/12/2026): accenti (È, è, già), parole sbagliate («su espande» → «si espande»), congiunzioni mancanti («prima i generatori» → «prima che i generatori»). Si corregge nella scaletta dell'app e nella versione; nel resoconto si elencano le correzioni fatte. Non si cambiano lo stile né le scelte di parole.
- Unica scritta nel video: i sottotitoli impressi (eccezioni: targhette "Uranio 235/238", "Plutonio 239" della puntata 4; "Barra di Uranio" della puntata 5, che esce dall'inquadratura con lo zoom e poi svanisce; "Uranio 235" e "Uranio 238" della puntata 6, per circa 2 s all'inizio della B7).
- Testo effettivamente pronunciato. Punteggiatura normale; a fine riga si tolgono `. , : ;`, le «» sempre; restano `?` `!` e la punteggiatura in mezzo alla riga. Numeri in cifre.
- Poppins grassetto bianco, contorno `#0c1c4a`, una riga di 22 caratteri al massimo, centro al 79,5% dell'altezza. Mascotte grande e icone non scendono sulla riga.
- Si conserva anche la versione senza sottotitoli; alla pubblicazione si spengono quelli automatici.

## Mascotte
- Sfera azzurra `#58b0ff` satinata, occhi bianchi opachi, sopracciglia a capsula, guance rosa, bocca bordeaux con lingua; mani staccate; niente gambe; niente riflessi forti sul viso. Occhiolino quasi mai.
- In apertura grande al centro per circa 1 s (saluto), poi in mezzo secondo piccola "in angolo" (in basso a destra, sopra i sottotitoli, a sinistra dei pulsanti). Labiale sempre attivo, gesti ridotti.
- **Standard dalla puntata 9 (02/12/2026):** finita la prima battuta (circa 3,0–3,7 s) la mascotte scende all'altezza del tasto «Segui» (circa 87% dell'altezza) e si rimpicciolisce del 15%: `angoloBasso(CORNER, t, 3.0, 3.7)` in `comune/mascotte.js`. Così non serve più alzarla quando la scena ha qualcosa in basso; l'ultimo gesto (indica i commenti) resta com'è.
- Il saluto si decide puntata per puntata: nella puntata 5 l'autore l'ha tolto, il video parte dallo zoom nella centrale e la mascotte compare già nell'angolo.
- Sull'ultima frase ("fammela nei commenti") indica a destra, verso i commenti.

## Scene
- 3D stilizzato "giocattolo", colori pieni. Centrale di giorno: colline, due torri con fascia rossa, cupola con fascia blu (metà frontale apribile, pavimento grigio dentro), sala turbine, bandiera italiana.
- Calore: termometro che sale, mai fiamme. Icone: dischi bianchi con bordo blu, modellino al centro del disco (`centerIcons`).
- Fra atomi e centrale: zoom con un breve lampo chiaro.

## Atomi
- Fondo blu notte; nuclei di 40 nucleoni (protoni `#f06a52`, neutroni azzurri); U-235 alone giallo, plutonio verde. Si può esagerare la quota di U-235.
- Nuclei sparsi, mai sovrapposti; nessun nucleo né molecola dietro la mascotte in angolo; nelle panoramiche nessuna fascia vuota.
- Niente sparisce senza motivo: ogni neutrone spacca, viene assorbito da un U-238 o esce. Nessuna fissione spontanea. I frammenti rallentano e dissolvono solo lontano dalla camera o fuori campo; un nucleo urtato da un frammento si scalda.
- Acqua: ossigeno azzurro, due idrogeni bianchi; spiegata la moderazione, i neutroni continuano a rimbalzare sull'acqua. Densità delle molecole uguale ovunque (più neutroni possono urtare la stessa molecola).
- Barre di combustibile viste da vicino (puntata 5): l'acqua sta **fra** le barre, mai mescolata con l'uranio, larga circa metà barra. Stesso aspetto delle barrette 3D: pastiglie color rame basse (circa metà del diametro), guaina lucida con riflesso verticale, bagliori arancioni; entrando nella barra le pastiglie diventano trasparenti e compaiono i nuclei.
- Dissolvenze lente e uniformi, senza scatti di luce. Quando si allarga una zona, controllare che non entri nell'inquadratura di un'altra (puntata 5: striscia d'acqua comparsa nella zona della pastiglia).
- Bomba (puntata 6): lampo bianco a tutto schermo, poi un'inquadratura breve (circa 4,5 s) del fungo nel deserto, in stile giocattolo, senza distruzione visibile (richiesta dell'autore del 26/11/2026).

## Tempi e codice
- Tempi "di scaletta" in tutto il codice; con la voce arriva la tabella `WARP`: serve **solo per gli eventi** (comparse, espressioni) e per le chiavi delle camere (`rt`). Ciò che si muove di continuo usa il tempo del video.
- Dalla puntata 6: libreria `comune/` + un file per scena in `scene/`; per una correzione si tocca solo la scena interessata. README della puntata breve (stato, dove si corregge, tempi); il resto in `STORICO.md`.
- Fotogrammi di prova a metà risoluzione: `?w=540&h=960` e `VW=540 VH=960`. Rendering completo su GitHub (workflow `Rendering`), solo dei tratti cambiati quando basta.
- Archivio completo su GitHub (`Post N/`) solo a puntata finita; durante il lavoro il codice sta nel repository di rendering.

## Audio
- Voce dell'autore (anche versione Adobe Podcast), tono mai ritoccato; pause dentro una battuta come registrate (0,7 s al massimo); fra una battuta e l'altra una pausa di **0,85 s** (`PB` in `voice_epN.py`; era circa 1 s dal 26/11/2026, portata a 0,85 s nella puntata 8 e confermata nella 9), più lunga dove l'animazione ne ha bisogno.
- **Stile della voce dalla puntata 9:** più veloce (circa 4,9 sillabe al secondo contro 4,7) e meno enfatica; volume della registrazione come la puntata 8 (circa −21 LUFS prima del mix).
- Niente riverbero né code d'ambiente sulla voce (richiesta dell'autore del 27/11/2026, puntata 7). Se una pausa suona vuota si interviene sulla musica, non sulla voce.
- Sorgente della voce: il file originale dell'autore (MP3 o WAV) quando c'è, non la conversione WebM dell'app.
- Musica kalimba originale, 100 bpm, do maggiore. **Dalla puntata 9 quasi impercettibile:** in `mix_N.py` `MUSICA = -16.0` dB sopra i livelli base (prima 0); `SENZA_MUSICA = False` (provata anche senza, l'autore preferisce un filo di musica). Un effetto discreto per evento visivo.
- Eccezione: nella **puntata 12 (Chernobyl)** musica grave e più presente (archi scuri, 13 dB sotto la voce), scelta dell'autore del 09/12/2026 **solo per quella puntata** perché parla di un disastro. Niente campanelli negli effetti di quella puntata. Sempre solo in quella puntata: pause di 1,1 s fra le battute invece di 0,85.
- Mix finale **−16 LUFS** (dalla puntata 9, scelta dell'autore: un po' più basso delle puntate 5–8, che erano a −14,5), picco circa −5 dBFS dopo il limiter (`G = db(-16.0 - L)` in `mix_N.py`).
- Punto di partenza per una nuova puntata: `ep9/audio/` (`voice_ep9.py`, `music9.py`, `mix9.py`) e `ep9/video/mascotte9.js`; i valori del nuovo standard sono già lì.
- Da verificare con le statistiche: l'autore ha reso standard questi parametri il 02/12/2026, dopo la pubblicazione della puntata 9; i confronti con le puntate 7–8 (visualizzazioni, tempo medio di visione, completamento) vanno in `nuclearechiaro/strategia_contenuti.md`.
