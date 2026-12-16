#!/bin/bash
# Rendering a piena risoluzione della puntata 13 con la voce (3002 fotogrammi, 100,04 s) → ep13_muto.mp4 (o $OUT)
set -e
cd "$(dirname "$0")"
OUT=${OUT:-ep13_muto.mp4}; N=3002
export PAGE='ep13.html' VW=1080 VH=1920
node render.js seg 0 1001 p0.mp4 & node render.js seg 1001 2002 p1.mp4 & node render.js seg 2002 $N p2.mp4 & wait
printf "file p0.mp4\nfile p1.mp4\nfile p2.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm p0.mp4 p1.mp4 p2.mp4 l.txt
echo "pronto: $OUT"
