#!/bin/bash
# Rendering a piena risoluzione della puntata 11 con la voce (2519 fotogrammi, 83,96 s) → /home/claude/full/muto.mp4 (o $OUT)
set -e
cd "$(dirname "$0")"
OUT=${OUT:-ep11_muto.mp4}; N=2519
export PAGE='ep11.html' VW=1080 VH=1920
node render.js seg 0 1260 p0.mp4 & node render.js seg 1260 $N p1.mp4 & wait
printf "file p0.mp4\nfile p1.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm p0.mp4 p1.mp4 l.txt
echo "pronto: $OUT"
