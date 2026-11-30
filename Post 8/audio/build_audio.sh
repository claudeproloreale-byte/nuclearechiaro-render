#!/bin/bash
# Puntata 8 — audio da zero: voce montata e trattata, labiale, musica, effetti, mix; poi i sottotitoli.
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p8-voce_2-mejorada-v2.mp3 -ac 1 -ar 48000 voce_in.wav
python3 detect8.py
python3 voice_ep8.py && python3 music8.py && python3 mix8.py
(cd ../video && python3 make_subs8.py)
