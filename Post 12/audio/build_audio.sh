#!/bin/bash
# Puntata 12 — audio da zero: voce montata e trattata, WARP, musica, effetti, mix (-16 LUFS) e tracce per l'app.
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p12-voce_B5_rifatta-enhanced-v2.mp3 -ac 1 -ar 48000 -c:a pcm_f32le voce_in.wav
python3 detect12.py
python3 voice_ep12.py && python3 music12.py && python3 mix12.py && python3 allinea12.py
# poi: copiare warp12.json nella WARP di video/tempi.js
