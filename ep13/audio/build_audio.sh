#!/bin/bash
# Puntata 13 — audio da zero: voce (già montata dal registratore dell'app) spostata e trattata, WARP, musica, effetti, mix (-16 LUFS).
set -e
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -i ../sorgenti/p13-voce-enhanced-v2.mp3 -ac 1 -ar 48000 -c:a pcm_f32le voce_in.wav
python3 detect13.py
python3 voice_ep13.py && python3 allinea13.py && python3 music13.py && python3 mix13.py
# poi: la WARP di video/tempi.js viene da warp13.json
