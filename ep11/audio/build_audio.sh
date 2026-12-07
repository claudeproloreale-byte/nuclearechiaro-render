#!/bin/bash
# Puntata 11 — audio da zero: voce montata e trattata, labiale, musica, effetti, mix; poi i sottotitoli.
# Versione pubblicata (07/12/2026): la registrazione così com'è, senza ritocchi al passaggio B2→B3 (scelta dell'autore).
# Il ritocco provato (v6 del raccordo: B1–B2 col timbro abbinato, B3 +6% di velocità e un semitono all'attacco) si ottiene con RITOCCO=1.
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p11-voce-mejorada-v2.mp3 -ac 1 -ar 48000 -c:a pcm_s24le voce_in.wav
python3 detect11.py
if [ "$RITOCCO" = 1 ]; then
  cp voce_in.wav voce_in_orig.wav; cp phrases_raw.json phrases_raw_orig.json
  python3 abbina_timbro.py
  SORGENTE=voce_in_abbinata.wav python3 varianti_b3.py 6 1.06 1 2.5 0 0
fi
python3 voice_ep11.py && python3 music11.py && python3 mix11.py
(cd ../video && python3 make_subs11.py)
