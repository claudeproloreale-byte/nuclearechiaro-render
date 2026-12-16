# Post 14 — "Da uranio a piombo" (la catena di decadimento dell'U-238)

Quattordicesimo post del canale **Nucleare chiaro per tutti** (`nuclearechiaro`), pubblicato il 16/12/2026.
Durante la lavorazione si chiamava **«puntata 15»**: nel progetto le note sono in `nuclearechiaro video 15/` e nell'app di produzione è `puntate/p15`. È uscito prima della puntata 14 (la risonanza magnetica), che non era ancora finita.

Verticale 1080×1920, 30 fps, 20,0 s (600 fotogrammi). È un formato diverso dal solito: solo musica, niente voce, niente mascotte e niente sottotitoli. Ispirazione: il reel dei 118 elementi di @gpt.mike, da cui prendiamo solo il meccanismo (un cambiamento per ogni beat), senza riusare video, musica, grafica o testi.

**Contenuto del video.** La catena dell'uranio-238 fino al piombo-206, nel ramo principale: 19 passaggi, cioè 8 alfa, 6 beta⁻ e 5 gamma, uno ogni 2 battiti a 150 bpm.
- In alto: l'intestazione «CATENA DI DECADIMENTO U-238», la notazione nucleare (A e Z si accendono del colore del decadimento quando cambiano) e il nome. Un asterisco viola segna lo stato eccitato.
- Al centro: un nucleo 3D con il numero esatto di nucleoni (da 238 a 206). Con l'alfa escono proprio 2 protoni e 2 neutroni; con il beta⁻ un neutrone diventa protone ed esce un e⁻; con il gamma esce un'onda viola.
- In basso: la riga «T1/2 = …   Decadimento α/β⁻/γ» del nuclide mostrato, poi la tavola di Segrè. Prima si vede intera (2939 nuclidi, forma a banana), poi dopo il primo decadimento c'è lo zoom sulla regione della catena. Sotto c'è la legenda.
- Finale: «PIOMBO-206 · STABILE», un accordo maggiore con le campane e mezzo secondo di silenzio per il loop.

In questa cartella c'è tutto per ricreare il video da zero. Non usa la libreria `comune/`: è autonoma (Python + cairo, niente three.js).

## Contenuto

| Percorso | Cosa c'è |
|---|---|
| `output/` | `nuclearechiaro_post14.mp4` (il file pubblicato, 5,4 MB; −14,5 LUFS, picco −1,4 dBFS) e `copertina_post14.jpg` |
| `video/render15.py` | L'intera animazione: dati della catena (`CHAIN`), tempi di dimezzamento (`T12`), nucleo 3D (impacchettamento rilassato e un nuovo rilassamento dopo ogni alfa), tavola di Segrè con zoom, testi. Comandi: `times` (scrive `times.json` per l'audio), `still t…` (fotogrammi di prova in `stills/`), `video f0 f1 out.mp4` (un tratto del video). Con `COVER=1` disegna solo il nucleo grande, per lo sfondo della copertina |
| `video/nuclidi.json` | I 2939 nuclidi della tavola di Segrè (Z, N, stabile), dai dati NIST del pacchetto Python `periodictable` |
| `video/make_cover15.py`, `video/copertina_sfondo.png` | La copertina e lo sfondo usato |
| `video/fonts/` | Poppins Bold (copertina) e Inter Display (testi del video) |
| `audio/beat15.py` | Il beat, sintetizzato via codice: 150 bpm, la minore, sezioni in battute da 1,6 s, colpi di alfa, beta e gamma agganciati a `times.json`. Il parametro `VAR` (A–D) contiene le varianti di suono per beta e gamma provate e scartate: il pubblicato usa quella di base (nessun argomento) |
| `audio/beat15.wav` | La traccia finale, già normalizzata a −14 LUFS |
| `build.sh` | Ricostruisce tutto: tempi → audio → video (2 processi) → unione → copertina |
| `descrizione.md` | La descrizione del post con gli hashtag |

## Requisiti
- Python 3 con `numpy`, `scipy`, `Pillow`, `cairocffi` (`pip install cairocffi`) e la libreria di sistema cairo.
- ffmpeg con libx264.
- Il font **Inter Display** installato nel sistema, perché cairo lo cerca per nome. I file sono in `video/fonts/`: su Linux basta copiarli in `~/.local/share/fonts/` e lanciare `fc-cache -f`.

## Ricostruire il video
```
./build.sh
```
Ci vuole circa un minuto. La ricostruzione è stata verificata il 16/12/2026:
- audio identico bit per bit (sia `beat15.wav` sia la traccia dentro l'MP4);
- copertina identica;
- video equivalente ma non identico bit per bit: le differenze stanno in un angolo di 16×8 pixel, con un PSNR di 61 dB, quindi sono invisibili.

## Scelte da ricordare
- Tavola di Segrè invece della tavola periodica, scelta da Claude e accettata dall'autore: l'alfa scende in diagonale e il beta⁻ sale, quindi il percorso disegna una scala. Nella tavola periodica U-238 e U-234 starebbero nella stessa casella.
- **Gamma** solo dove la riga gamma principale compare in almeno il 3% circa dei decadimenti: Th-234 → Pa-234m* (63 keV), Ra-226 → Rn-222* (186 keV), Pb-214 → Bi-214* (352 keV), Bi-214 → Po-214* (609 keV), Pb-210 → Bi-210* (46,5 keV).
- Semplificazione dichiarata nella descrizione: nella realtà il gamma arriva quasi subito dopo l'alfa o il beta, mentre nel video lo stato eccitato dura un passaggio. Le deviazioni rare della catena (sotto lo 0,2%) non ci sono.
- **Tempi di dimezzamento** (ENSDF/NUBASE2020):
  - U-238: 4,47 miliardi di anni
  - Th-234: 24,1 giorni
  - Pa-234m: 1,16 minuti
  - U-234: 245.500 anni
  - Th-230: 75.400 anni
  - Ra-226: 1600 anni
  - Rn-222: 3,82 giorni
  - Po-218: 3,10 minuti
  - Pb-214: 27,1 minuti (ENSDF 2021: 27,06; non i 26,8 dei libri)
  - Bi-214: 19,7 minuti
  - Po-214: 163 µs
  - Pb-210: 22,2 anni
  - Bi-210: 5,01 giorni
  - Po-210: 138,4 giorni
  - Per gli stati eccitati il video mostra «T1/2 < 1 µs». Sono livelli non isomerici: per Bi-214 ENSDF dà ≤ 0,1 ns, gli altri quattro non sono ancora verificati.
- Impaginazione decisa dall'autore nell'app (nota sulla v1):
  - nucleo grande al centro (y 790);
  - riga T1/2 subito sopra la tavola;
  - legenda con l'ultima riga a y 1538, subito sopra il tasto «Segui» dello schema Reels (y 1560).
- Nucleo «serio»: colori smorzati, protoni rosso mattone e neutroni grigio ardesia, materiale opaco. Le versioni più lucide sembravano un giocattolo.
- **Audio:** l'autore ha tenuto i suoni originali (beta: «tic» secco con un'eco; gamma: accordo cristallino con eco ping-pong). Le varianti A–D (prima effetti sonori, poi suoni da drum machine 808/909) sono state scartate.
- Copertina: «DA URANIO» in bianco e «A PIOMBO» in giallo, titolo scelto dall'autore al posto di «L'URANIO / DIVENTA / PIOMBO?».

## Storia delle versioni (16/12/2026, tutto in un giorno)
| Versione | Cosa |
|---|---|
| v1 | 14 decadimenti a 120 bpm, mascotte tolta, nucleo schematico, tavola di Segrè grande |
| v2 | gamma (19 passaggi), 128 bpm, nucleo 3D con il numero esatto di nucleoni |
| v3 | 150 bpm (20 s), nucleo non più «cubico», testi in alto ridotti, beat a sezioni con melodia |
| v4 | nuovi suoni per beta e gamma, nucleo opaco, tavola intera a banana con zoom, legenda tecnica |
| v5 = app v1 | finestra della tavola zoomata ridotta alle dimensioni della v3, legenda che compare a zoom finito |
| v6 = app v2 | impaginazione dell'autore: riga T1/2 e decadimento, legenda sopra «Segui». **Pubblicata** |
