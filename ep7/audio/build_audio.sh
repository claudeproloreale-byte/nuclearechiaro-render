#!/bin/bash
# Puntata 7 — audio da zero: versione normale (Instagram) e versione TikTok (VERSIONE=tiktok, file con suffisso _tt).
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p7-voce_2-mejorada-v2.mp3 -ac 1 -ar 48000 voce_in.wav
python3 detect7.py
python3 voice_ep7.py && python3 music7.py && python3 mix7.py
VERSIONE=tiktok python3 voice_ep7.py && VERSIONE=tiktok python3 music7.py && VERSIONE=tiktok python3 mix7.py
(cd ../video && python3 make_subs7.py && VERSIONE=tiktok python3 make_subs7.py)
