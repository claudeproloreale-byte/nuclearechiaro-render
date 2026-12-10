#!/bin/bash
# Rendering a piena risoluzione della puntata 12 con la voce (3585 fotogrammi, 119,5 s) → ep12_muto.mp4 (o $OUT)
set -e
cd "$(dirname "$0")"
OUT=${OUT:-ep12_muto.mp4}; N=3585
export PAGE='ep12.html' VW=1080 VH=1920
node render.js seg 0 900 p0.mp4 & node render.js seg 900 1800 p1.mp4 & node render.js seg 1800 2700 p2.mp4 & node render.js seg 2700 $N p3.mp4 & wait
printf "file p0.mp4\nfile p1.mp4\nfile p2.mp4\nfile p3.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm p0.mp4 p1.mp4 p2.mp4 p3.mp4 l.txt
echo "pronto: $OUT"
