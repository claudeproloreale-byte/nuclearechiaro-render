#!/bin/bash
# Puntata 10 — audio da zero: voce montata e trattata, labiale, musica, effetti, gancio sonoro della B1, mix; poi i sottotitoli.
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p10_v3-mejorada-v2.mp3 -ac 1 -ar 48000 voce_in.wav   # WAV a 16 bit, come nella lavorazione
python3 detect10.py
python3 voice_ep10.py && python3 music10.py && python3 gancio10.py && python3 mix10.py A sfx10.wav mix10.wav
(cd ../video && python3 make_subs10.py)
