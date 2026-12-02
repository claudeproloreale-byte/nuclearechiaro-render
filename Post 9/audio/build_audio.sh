#!/bin/bash
# Puntata 9 — audio da zero: voce montata e trattata, labiale, musica, effetti, mix; poi i sottotitoli.
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p9-voce-mejorada-v2.mp3 -ac 1 -ar 48000 -c:a pcm_s24le voce_in.wav
python3 detect9.py
python3 voice_ep9.py && python3 music9.py && python3 mix9.py
(cd ../video && python3 make_subs9.py)
