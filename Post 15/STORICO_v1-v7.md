# Puntata 15 — La parola cancellata (risonanza magnetica)

> **Numerazione (16/12/2026):** è la **puntata 15** (Post 15). Prima è uscita la catena dell'uranio-238, che è diventata la **14** (archiviata su GitHub in `Post 14/`). Nell'app gli id interni restano quelli di lavorazione: questa puntata è `puntate/p14` (con `n` = 15), le versioni sono `versioni/p14-v<k>`, la scaletta `scalette/p14` e le note hanno `puntata: "p14"`. L'uranio è `puntate/p15` con `n` = 14. Nel workspace la cartella è `ep15/` (prima `ep14/`); i nomi dei file interni (ep14.js, mix14.py…) sono rimasti.

**Scaletta di riferimento: nell'app di produzione** (https://claude.ai/artifact/LKLS4NqcETV4Hw6c2gwk4S, `scalette/p14`; versioni in `versioni/p14-v<k>`). Note su dati e fonti: `nuclearechiaro video 15/scaletta.md` nel progetto.

**Stato: v1 (15/12/2026)** — prima animazione, 540×960, 30 fps, 90,27 s (2708 fotogrammi), con la sola voce (niente musica né effetti), caricata in `versioni/p14-v1`.
**Novità della 14:** la voce è stata registrata prima dell'animazione, quindi le scene sono costruite **direttamente sui tempi della voce**: niente WARP, tempo della scena = tempo del video. Gli eventi si agganciano alle parole con `P('b2', 'tolta')` (`tempi.js`, stima a sillabe dentro ogni frase in `audio/voice_ep14.py`).
**Controllo dei fotogrammi (richiesta dell'autore, 15/12/2026):** dopo il rendering, un fotogramma a caso per ogni battuta; correzioni e nuovo rendering. Corretti così: mascotte tagliata ai bordi (B2, B3, B10), mascotte grande sulla riga dei sottotitoli (B13–B14), alone della mascotte che sbiancava la targhetta, molecole e protoni dietro la mascotte nell'angolo, blocchi del magnete fuori inquadratura, griglia ancora visibile nello zoom lontano, protoni del campo che comparivano davanti alla mascotte grande (B6), chiavi e cartellina nella colonna dei pulsanti a destra (ora la mascotte sta a sinistra e le chiavi arrivano da destra, in basso).

**v2 (15/12/2026, 4 note sulla v1 + effetti sonori):** stanza più realistica (macchina in proporzioni vere: scocca 2,3 × 2,45 m, tubo di raggio 0,37, cornice con l'anello di luce azzurra, display ai lati, zoccolo scuro; lettino con piedistallo e materassino scuro; pavimento in vinile, zoccolo con corrimano, ombre morbide; monitor su braccio a destra per il ginocchio a fette), mascotte più piccola (0,2 sul lettino, 0,28–0,3 fuori) con gli occhi che si aprono appena; finestra rifatta (vetro della sala comandi, cornice in 4 pezzi); **freccia del momento magnetico** al posto dell'ago (anche sui protoni del campo, bianco-azzurra, gialla quando si allinea) e piccola bussola sopra la testa del neutrone nella B6; protone più in alto (calamita sotto, aperta verso l'alto); **effetti sonori** (`audio/effetti14.py` → `sfx.wav`, `mix14.wav` = voce + effetti 4 dB sotto, −16 LUFS). Attenzione: con il bevel di 0,06 l'`ExtrudeGeometry` stringe il foro, quindi il foro si disegna di raggio `RB + 0.07`. L'environment map (RoomEnvironment) è stata provata e tolta: sbiancava tutto.

**v3 (15/12/2026, 19 note sulla v2):** scossoni a circa un quarto; scocca con vernice lucida (`MeshPhysicalMaterial`, clearcoat), cornice a imbuto (`LatheGeometry`), giunture e fasce laterali; **scritta magica** (`creaScritta` in `stanza.js`, idea dell'autore): nella B1 la scocca è vuota, nella B2 le lettere nascono dorate con le scintille sulle parole «risonanza magnetica nucleare» e si raffreddano fino al nero in circa 1 s, cornice a rettangolo smussato disegnata d'oro; nella B13 NUCLEARE torna allo stesso modo; titolo della B1 più in basso (y 1,62 nel primo piano); mascotte nella stanza 0,2 (0,17 sul lettino); gomma sulla riga di NUCLEARE; Geiger nuovo (corpo arancione, maniglia stretta dalla mano destra, quadrante, sonda con cavo a spirale); monitor spostato a (1,8; 2,05; 0,15) dietro il piano della scritta; chiavi fuori dalla cornice; dentro la scocca 4 bobine principali di rame avvolto, bobina di gradiente e antenna a gabbia; nella B11 frecce del campo che cambia e anelli d'onda dalla mascotte. `corpo.js` riscritto: molecole con H rosse e O bianche su una griglia dello schermo (nessuna vicino alla mascotte o sul percorso dello zoom), l'idrogeno diventa il protone (raggio 0,2), freccia più corta; nella B5 protone a sinistra e calamita a destra con N e S, linee compatte con freccette nel verso del campo; campo di protoni più rado (65, raggio 0,16) con N/S sui blocchi e linee fra i due; aura gialla; onda radio come linee sinusoidali (shader); **capovolgimento e ritorno con precessione** (`verso()`: θ da ~0 a ~π, φ = 9 rad/s). Primo piano: «MOMENTO MAGNETICO» grande sotto il centro (lettere attirate come limatura, scatto, scarica azzurra; **da togliere dai sottotitoli** nel giro finale), freccia del neutrone verso il basso al posto della bussola e dei protoni con la faccia, osso tornito. Effetti aggiornati (`effetti14.py`: scintillio della scritta, lettere e «clac» di MOMENTO MAGNETICO, frullo della precessione, campo che cambia).

## Idea visiva
- **Stanza della risonanza** (`scene/stanza.js`): macchina giocattolo bianca con il tubo e il bordo azzurro, lettino che scorre, targhetta «RISONANZA MAGNETICA / NUCLEARE» disegnata su canvas (eccezione alla regola delle scritte), schermo sulla parete. La mascotte qui è **dentro il mondo** (`creaMascotte(scene)`, senza alone), così entra davvero nel tubo.
  - B1 titolo «MACCHINA / NUCLEARE?» nel primo piano fino a 3,25 s; mascotte sul lettino che entra nel tubo, scossoni TUN-TUN.
  - B2 indica la targhetta; su «tolta» la gomma cancella NUCLEARE con due passate (briciole). B3 contatore Geiger con l'ago fermo, spalle alzate, la camera entra nel tubo → lampo (17,05 s).
  - B10 schermo con il ginocchio a fette · B11 nel tubo con le cuffie, scossoni forti, scocca trasparente con 5 bobine di rame · B12 icone (osso e radioattività barrati), chiavi da destra (CLANG), cartellina con il foglio lunghissimo · B13 NUCLEARE ricompare lettera per lettera · B14 indica i commenti, saluta, esce.
- **Dentro il corpo** (`scene/corpo.js`, 17,05–55,05 s): molecole d'acqua → la nuvola dell'idrogeno si gonfia e lascia il protone corallo con l'ago di bussola → calamita a ferro di cavallo e linee di campo → griglia di protoni (5 colonne) con i blocchi del magnete ai lati → circa 1 su 7 si allinea e diventa giallo → zoom lontano («città di notte», `Points`) e ritorno → onda azzurra che capovolge i gialli → ritorno in fila con gli anelli dell'onda radio.
- **Primo piano** (`scene/primopiano14.js`): titolo, radiolina (B3 e B9), tre protoni con gli occhietti (B6), icone della B12. **Mascotte del primo piano** (`mascotte14.js`) solo dentro il corpo: nell'angolo basso standard, grande al centro nella B6 (giro da trottola).

## Dove si corregge
| Cosa | File |
|---|---|
| Battute, parole, uscita e fine (generati) | `video/voce14.js` da `audio/voice_ep14.py` |
| Passaggi fra i mondi | `video/tempi.js` (`T_DENTRO`, `T_FUORI`) |
| Stanza, macchina, lettino, targhetta, gomma, Geiger, cuffie, bobine, schermo, chiavi, cartellina, mascotte nel mondo e camera | `video/scene/stanza.js` |
| Molecole, protone, calamita, linee di campo, griglia, magnete, onda, anelli, camera | `video/scene/corpo.js` |
| Titolo, radiolina, protoni con gli occhietti, icone | `video/scene/primopiano14.js` |
| Mascotte del primo piano | `video/mascotte14.js` |

## Tempi (video, voce montata con pause di 0,85 s)
B1 0,2–3,85 · B2 4,7–11,76 · B3 12,61–19,28 · B4 20,13–26,74 · B5 (momento magnetico) 27,59–30,71 · B6 (neutrone) 31,56–33,03 · B7 33,88–42,57 · B8 43,42–46,63 · B9 47,48–54,63 · B10 55,48–61,12 · B11 61,97–68,36 · B12 69,21–75,81 · B13 76,66–83,02 · B14 83,87–87,77 · uscita 88,77 · fine 90,27.

## Audio
`sorgenti/p14-voce-enhanced-v2.mp3` (registratore del 14/12/2026, file dei tempi in `audio/registratore.json`; refuso corretto nella B12: «attira. per» → «attira: per»).
`cd audio && ffmpeg -i ../sorgenti/p14-voce-enhanced-v2.mp3 -ac 1 -ar 48000 -c:a pcm_s24le voce_in.wav && python3 detect14.py && python3 voice_ep14.py` → `voice_fx.wav`, `battute.json`, `parole.json`, `../video/lip14.js`, `../video/voce14.js`. Effetti: `python3 effetti14.py` (un effetto discreto per evento, agganciato alle stesse parole delle scene). Musica: da fare nel giro audio.

## Rendering
`cd video && npm install` (three). Prova: `PAGE='ep14.html?w=540&h=960' VW=540 VH=960 node render.js still 1,7.5,13.8,22,29.9,32.3,40.8,45.6,51,58.3,65.5,74,80.5,87.6`.
Video a metà risoluzione con la voce: `./run_half.sh` (due processi, circa 3 minuti) → `ep14_meta.mp4`.

## v4 (revisione della v3: musica nuova + 9 note)
- **Musica nuova** (`audio/musica14.py`): niente kalimba. Pizzicati d'archi, celesta, glockenspiel, contrabbasso pizzicato, archi tenuti, spazzola; fa maggiore, 126 bpm, griglia da 0,6 s agganciata al TUN-TUN (4,2 Hz = ottavi). Sezioni: stanza giocosa → minore su «faceva paura» → meraviglia nel corpo → ostinato che pulsa nel campo di protoni (si apre su «bastano», salita sull'onda) → do sotto la radiolina → stanza; nel tubo solo basso e spazzola → finale in fa con campana all'uscita.
- **Mix** (`audio/mix14.py`, dopo `effetti14.py`): musica 17 dB sotto la voce, −4 dB in più mentre si parla, effetti a −4 dB, tutto a −16 LUFS; tracce separate t_voce/t_effetti/t_musica.wav.
- Note: strisce dei blocchi senza z-fighting; aura su tutti i protoni gialli; gomma che cancella da destra; etichetta «acqua · H₂O» (18,2–20,3 s) con pastiglia scura; MOMENTO MAGNETICO nuovo (parole che si attirano da sinistra e destra, in alto, fino a fine B6); zoom senza buco; chiavi sul pannello piatto; arpa pentatonica al posto del luccichio (B2 e B13); lastra del torace + cartello di divieto al posto dell'osso.

## v5 (voce nuova per B1 e B2, registrazione del 15/12)
- `audio/voce_in.wav` = p14-rifatta-enhanced-v2.mp3. Dalla B3 in poi è la stessa registrazione del 14/12 spostata di −0,856 s (trovato per correlazione); `registratore.json` ricostruito di conseguenza. Nella B2 «Eh sì, il suo vero nome…» ora è una frase sola.
- Le scene restano scritte nel tempo della voce vecchia (`video/voce14.js`, `audio/battute.json`, `audio/parole.json` = **tempo di scena**). I tempi della voce nuova sono in `audio/battute_v5.json` e `audio/parole_v5.json`.
- `audio/warp14.py` lega il tempo del video al tempo di scena parola per parola (290 nodi) e scrive `video/warp14.js`; `ep14.js` fa `t = scena(tn)`. Il labiale `lip14.js` è della voce nuova e si legge con `tn`.
- Effetti e musica: `put()` porta i tempi di scena nel tempo del video (gli effetti parola per parola, la musica con un tratto lineare unico fino al primo lampo, così il ritmo resta regolare).
- Il video dura 89,6 s (0,66 s in meno). `output/p14-confronto-inizio.mp4`: gli inizi di v4 e v5 uno dopo l'altro, fino alla B3.
- Per tornare alla voce di prima: copia della v4 in /home/claude/ep14_v4_backup (solo nel workspace).
- **Scelta dell'autore (16/12): resta la v5**, più rapida.

## v6 (8 note sulla v5)
- **Voce**: tagliato «piena di idrogeno» (B4). Il taglio è in `audio/detect14.py` (TAGLI). La voce ora si rigenera con `audio/voce_video.sh`, che lavora in una copia e scrive solo voice_fx.wav, le frasi, `video/lip14.js` e i tempi del video `battute_video.json` / `parole_video.json` (prima `_v5`). I tempi di scena (`battute.json`, `parole.json`, `video/voce14.js`) restano quelli del 14/12.
- `warp14.py` allinea le parole con SequenceMatcher: una parola tagliata non ha nodo. La musica usa una mappa liscia con nodi a 0, 17,05, fine B5, 55,05 e fine, così il taglio si spalma sulla sezione del corpo.
- **Audio**: TUN-TUN della B1 filtrato e più basso (0,065); scritta magica con soffi caldi e un velo basso al posto dell'arpa (anche B13); musica 10 dB sotto la voce, ducking 3 dB.
- **Stanza**: pavimento con Reflector sotto il vinile al 92%; ombre di contatto finte; 2 SpotLight dal soffitto; pannello di legno a doghe dietro la macchina; vignettatura sulla camera; luci base a 0,55. RoomEnvironment provato di nuovo: sbianca tutto anche a 0,32, tolto.
- Mascotte fuori dal lettino 0,145 (prima 0,2); nel finale 0,16–0,18.
- Etichetta «acqua» / «H₂O» su due righe. Cartelli di divieto sullo stesso piano del disco (z −0,28) e trasparenti, così si disegnano sopra la lastra.
- Il video dura 88,7 s.

## v7 (20–21/12/2026): stile più realistico, mascotte più piccola, voce nuova, sottotitoli
- **Stile (20/12, richiesta dell'autore: «troppo giocattoloso, più realistico come la 12»):** `scene/materiali.js` (RoomEnvironment come la 12, texture di vinile, pannelli, controsoffitto, rovere). Stanza con controsoffitto e pannelli LED, parete a pannelli, doghe di rovere illuminate dall'alto, vinile con riflesso leggero, luce principale di lato; macchina e lettino con vernice lucida e colori da ospedale (materassino antracite); niente oro né scintille sulla scritta (luce fredda → grafite); NUCLEARE si sgretola in polvere grigia al posto della gomma rosa; Geiger grigio-beige, cuffie grigie, cartellina scura, comparse senza rimbalzo. Corpo: fondo più scuro, pulviscolo, sfere lucide, colori meno saturi. Primo piano: titolo serif (Liberation Serif, «Macchina» bianco / «nucleare?» ambra) con ombra scura dietro; schede di vetro (radio, lastra e radioattività barrate) al posto della radiolina e dei dischi; MOMENTO MAGNETICO bianco e azzurro.
- **Mascotte più piccola** (circa due terzi): 0,1 fuori dal lettino, 0,11 sul lettino, 0,11–0,12 nel finale; nell'angolo `cs × 0,68`, grande 0,36.
- **Voce nuova (21/12):** `sorgenti/p15-voce-ottimizzato-v2.mp3` (= `audio/voce_in.wav`), `audio/registratore.json` del 21/12 (B5, B11, B13 modificate). Taglio di «piena di idrogeno» rifatto sui nuovi tempi (`detect14.py`, intervallo 26,64–27,8 s). `voice_ep14.py` prende il testo battuta per battuta dal registratore; de-esser più deciso (le sibilanti della registrazione sono 2 dB più forti).
- **Allineamento (`audio/allinea15.py`):** il riconoscimento vocale non si installa (modelli non raggiungibili): voce sintetica italiana dello stesso testo (`sintesi_it.py`, espeak-ng da pip `espeakng-loader`) + MFCC + DTW, frase per frase dopo aver assegnato le parole alle frasi con le pause vere e la punteggiatura. Scrive `parole_video.json` (per `warp14.py`) e `righe15.json`.
- **Sottotitoli:** `video/make_subs15.py` → `video/subs/ep15.ass` / `.srt`; righe di 18 caratteri (unite fino a 20 se troppo brevi), Poppins 88, senza «MOMENTO MAGNETICO». Si imprimono con `ffmpeg -vf "subtitles=subs/ep15.ass:fontsdir=fonts"`.
- Audio: `effetti14.py` e `musica14.py` ora durano quanto il video se è più lungo del tempo di scena; `mix14.py` tiene i picchi con un limitatore (−16 LUFS, picco −1 dBFS).
- Il video dura 90,9 s.

## Ricostruire (dalla cartella `ep15/`)
Su GitHub ci sono i codici, i tempi, le registrazioni in `sorgenti/` e il mix finale `audio/mix14.wav`; le tracce intermedie si rigenerano. I nomi interni dei file sono rimasti «14» (la puntata era stata lavorata come 14).
1. Voce: `ffmpeg -i sorgenti/p14-rifatta-enhanced-v2.mp3 -ac 1 -ar 48000 audio/voce_in.wav` (registrazione del 15/12 con B1 e B2 rifatte; `sorgenti/p14-voce-enhanced-v2.mp3` è quella del 14/12, che dà i tempi di scena), poi `cd audio && ./voce_video.sh` (scrive voice_fx.wav, phrases*.json, battute_video.json, parole_video.json, ../video/lip14.js e ../video/warp14.js; il taglio di «piena di idrogeno» è in `detect14.py`).
2. Effetti, musica e mix: `python3 effetti14.py && python3 musica14.py && python3 mix14.py` → `mix14.wav` (−16 LUFS) e tracce `t_voce/t_effetti/t_musica.wav`.
3. Video: `cd ../video && npm install && OUT=ep14_v6.mp4 ./run_half.sh` (540×960; per 1080×1920 vedi `render.js`). Usa `../../comune/`.
