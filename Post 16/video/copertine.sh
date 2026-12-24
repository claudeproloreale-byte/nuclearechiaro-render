#!/bin/bash
# Rifà le due copertine in copertine/: A = pallina-nucleo, B = Lise e il nipote
set -e; cd "$(dirname "$0")"; mkdir -p copertine
PAGE='ep16.html?cover=1' VW=1080 VH=1920 PREFIX="$PWD/copertine/s" node render.js still 0.3,19.45
ffmpeg -y -loglevel error -i copertine/s_0.3.jpg -vf "scale=1188:2112:flags=lanczos,crop=1080:1920:54:0" -q:v 1 copertine/a.jpg
Y0=245 ULTIMA=215 python3 make_cover16.py copertine/a.jpg copertine/copertina_A.jpg "È SUCCESSO" "A NATALE"
Y0=1165 ULTIMA=215 python3 make_cover16.py copertine/s_19.45.jpg copertine/copertina_B.jpg "È SUCCESSO" "A NATALE"
