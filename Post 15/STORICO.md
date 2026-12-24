# Puntata 15, v8 (21–22/12/2026) — «La parola cancellata», rifatta da capo sui tempi veri della voce
Durata 82,1 s nella v9 (v8: 81,7 s; v7: 90,9 s). Formato 1080×1920, 30 fps.

## Che cosa non andava nella v7
- **Camera a scatti.** Due cause: `track()` si ferma a ogni chiave (velocità zero), e tutto passava per la tabella `WARP`, parola per parola: 121 salti di velocità oltre 1,5× (da 0,22× a 4×). Ora niente WARP, e `video/camera.js`: curva cubica monotòna con velocità continua + media gaussiana + deriva lentissima.
- **Parole non pronunciate nei sottotitoli:** «a lavorare» (B13) non è nella registrazione; nella B14 si sente «è nucleare», non «era». Controllato con due riconoscitori vocali.
- Inquadrature quasi identiche per 10–20 s, lampi chiari a tutto schermo, bagliore che bruciava i bianchi, bordi seghettati, mascotte gigante davanti alla camera a 63 s, lettere N/S tagliate, scheda della radio illeggibile.

## Come è fatta
- `audio/allinea.py` allineamento forzato CTC (NeMo FastConformer italiano dai rilasci GitHub di k2-fsa/sherpa-onnx; percorso del modello in cima al file) → `audio/voce.py` pause (0,34 s dentro, circa 0,4 s fra le battute; prima 0,7 e 0,85), montaggio, filtri, labiale → `audio/voce.json`, `video/voce.js`, `video/labiale.js`.
- `audio/suoni.py` effetti, `audio/musica.py` musica, `audio/mix.py` mix a −16 LUFS.
- `modelli/uomo.py` corpo umano, `modelli/cervello.py` sezioni in stile risonanza **disegnate al calcolatore, non è un esame vero**; lo spazio k e la messa a fuoco sono una trasformata di Fourier vera.
- `video/palco.js` resa ACES, antialiasing 4×, grana, filtro anni '80, mosso di camera (fino a 6 sottofotogrammi). `video/scene/`: `stanza.js`, `uomo.js`, `corpo.js`, `hud.js`.
- `video/sottotitoli.py` → `subs/ep15.ass`: una riga, parola pronunciata in ambra.
- `video/rendi.sh 1080 1920 uscita.mp4` rendering muto; poi ffmpeg con `audio/mix.wav` e i sottotitoli.
- `dati/terra.jpg`: Blue Marble della NASA (dal pacchetto npm three-globe).

## Numeri sullo schermo
- **30.000×**: 1,5 T contro circa 0,05 mT del campo terrestre.
- **≈ 5 in più ogni milione**: eccesso di protoni allineati a 1,5 T e 37 °C, ħγB/2kT ≈ 4,95 × 10⁻⁶. Nel disegno i dorati sono molti di più per farli vedere.
- **60% acqua**: valore tipico di un uomo adulto.

## v9 (22/12/2026), note dell'autore sulla v8 (stessa cartella, durata 82,1 s)
- **Gancio:** NUCLEARE a mosaico che si raffina fino a diventare nitido (`hud.js`, `PASSI`), al posto del riquadro con «?».
- **Lettino:** piano a culla concentrico al tubo (raggio 0,335 contro 0,37): prima era largo 0,58 dove il tubo ne lascia 0,42 e si compenetrava.
- **Gomma** da cancellare al posto della polvere: prima passata con alone, seconda che pulisce, briciole.
- **Corpo umano:** base anatomica di MakeHuman (asset **CC0**), `modelli/uomo.py`. Per rifarlo serve il repository makehumancommunity/makehuman (cartelle `data/3dobjs`, `data/rigs`, `data/targets/macrodetails`).
- **Tolto lo zoom sul corpo a 0:39.** Sullo schermo: «0,0005% / 5 in più ogni milione», poi «330.000 miliardi in 1 mm³ d'acqua» (1 mm³ = 6,69 × 10¹⁹ protoni; × 4,95 × 10⁻⁶ = 3,3 × 10¹⁴; 1,5 T, 37 °C).
- **Pausa** prima della B11: 0,85 s (era 0,38); la macchina si sente già prima della voce.
- **Oggetti:** `modelli/oggetti.py` contorni veri di forbici, chiave combinata e chiavi; moneta da 2 euro bicolore in `stanza.js`.

## v10 (22/12/2026)
- Mosaico del gancio ritagliato sulla parola (1140×190, stesso margine su ogni lato), quadretti quadrati e pieni fino al bordo.
- Corpo: gambe più chiuse (`modelli/uomo.py`, rotazione 8,3° invece di 6,5°); percentuale d'acqua più staccata dalla mano.
- Corretto un lampo nero di un fotogramma (valore non valido nel materiale del corpo, sparso dal bagliore); `video/lampi.py` cerca i fotogrammi isolati: da lanciare sul video finito.

## v11
- Mosaico: parte subito da 4 righe di quadretti (prima 3 fino a 1,4 s).
- Corpo: braccia distese lungo i fianchi (gomito da 47° a 5°), gambe a 7,3° (v9 6,5 · v10 8,3): `FUORI, AVANTI, GAMBE` in testa a `modelli/uomo.py`.
- Bagliore del petto senza prova di profondità: non viene più tagliato dal torso.

## v12
- Protone al centro (`versoEroe` in `scene/corpo.js`): prima del magnete punta quasi al contrario del campo, su «allineare» si gira in vista.

## v13 (23/12/2026), correzioni dopo la revisione della v12 (approvate dall'autore; «Radioattività 0» resta per sua scelta)
Voce, tempi delle parole e durata (82,1 s) identici alla v12: cambiano grafica, sottotitoli ed effetti.
- **Gancio** (`hud.js`): il mosaico dà quattro scossoni (0,52 · 1,18 · 1,72 · 2,22 s, `SCO`) con righe che slittano, come se la parola provasse a uscire. Resta illeggibile fino a «NUCLEARE».
- **Sottotitoli** (`sottotitoli.py`): in B1 «NUCLEARE» sta da sola, così non si legge prima che sia detta.
- **Magnete nella stanza** (`tempi.js`, `SW.mag` 31,4 s → `SW.campo` 35,6 s): su «il magnete della macchina… quello della Terra» si torna nella stanza buia con le linee di campo attorno alla macchina, 30.000× e la Terra accanto. I poli entrano fra i protoni al ritorno, su «ne fa allineare qualcuno».
- **Numeri:** tolti 0,0005% e «330.000 miliardi in 1 mm³» (quest'ultimo resta nella descrizione). Rimane «5 in più ogni milione»; su «bastano» i protoni dorati si accendono insieme.
- **Radiolina** (`hud.js`, `RADIO`): compare su «come una radio», gracchia quando parte l'onda, suona pulita su «trasmettendo un segnale».
- **Domande prima dell'esame:** «!» ambra al posto delle spunte verdi, suono neutro.
- **Oggetti di metallo:** anello luminoso e bagliore abbassati, metallo più scuro: non sbiadiscono più.
- **Riquadri scuri** pieni, e la targa della macchina non traspare più dietro.

## v14 (23/12/2026), finale
- Scritta «5 protoni / su un milione» al posto di «5 in più / ogni milione» (nota dell'autore: «in più rispetto a cosa?»). È l'eccesso netto (circa 4,95 su un milione a 1,5 T e 37 °C); la precisazione sta nella descrizione.
- **Copertine:** quattro proposte in `output/copertina_A–D.jpg`, rifatte da `video/copertine/fai.sh` (pagina con `?cover={…}`: stessa scena senza scritte, camera a scelta).
- Descrizione riscritta (`descrizione.md`).
- Provata anche la C con il testo «RISONANZA / MAGNETICA» → `output/copertina_C_risonanza.jpg` (non usata).
- **Copertina scelta dall'autore (23/12):** la D (macchina al buio con il campo acceso) con il titolo «RISONANZA / MAGNETICA» → `output/copertina_ep15.jpg`.
