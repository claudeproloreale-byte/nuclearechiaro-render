#!/bin/bash
# Rendering a piena risoluzione (tre processi in parallelo, circa 10 minuti su 2 core) → ep10_muto.mp4
set -e
cd "$(dirname "$0")"
PAGE='ep10.html'; N=2407; OUT=ep10_muto.mp4
export PAGE VW=1080 VH=1920 ROOT="$PWD"
node render.js seg 0 803 p0.mp4 & node render.js seg 803 1606 p1.mp4 & node render.js seg 1606 $N p2.mp4 & wait
printf "file p0.mp4\nfile p1.mp4\nfile p2.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm p0.mp4 p1.mp4 p2.mp4 l.txt
echo "pronto: $OUT"
