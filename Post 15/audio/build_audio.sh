#!/bin/bash
# Rifà tutto l'audio: voce montata e labiale, effetti, musica, mix a −16 LUFS, sottotitoli.
set -e; cd "$(dirname "$0")"
[ -f voce_in.wav ] || ffmpeg -y -loglevel error -i ../sorgenti/p15-voce-ottimizzato-v2.mp3 -ac 1 -ar 48000 -c:a pcm_s24le voce_in.wav
python3 voce.py; python3 suoni.py; python3 musica.py; python3 mix.py; (cd ../video && python3 sottotitoli.py)
