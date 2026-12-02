#!/bin/bash
# Rendering a piena risoluzione (circa 0,4 s per fotogramma, quattro processi in parallelo) → ep9_muto.mp4
set -e
cd "$(dirname "$0")"
PAGE='ep9.html'; N=2818; OUT=ep9_muto.mp4
export PAGE VW=1080 VH=1920 ROOT="$PWD"
node render.js seg 0 705 p0.mp4 & node render.js seg 705 1410 p1.mp4 & node render.js seg 1410 2115 p2.mp4 & node render.js seg 2115 $N p3.mp4 & wait
printf "file p0.mp4\nfile p1.mp4\nfile p2.mp4\nfile p3.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm p0.mp4 p1.mp4 p2.mp4 p3.mp4 l.txt
echo "pronto: $OUT"
