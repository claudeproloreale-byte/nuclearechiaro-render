#!/bin/bash
# Rendering a piena risoluzione (circa 0,37 s per fotogramma, due processi in parallelo) → ep8_muto.mp4
set -e
cd "$(dirname "$0")"
PAGE='ep8.html'; N=2835; OUT=ep8_muto.mp4
export PAGE VW=1080 VH=1920 ROOT="$PWD"; H=$((N / 2))
node render.js seg 0 $H a.mp4 & node render.js seg $H $N b.mp4 & wait
printf "file a.mp4\nfile b.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm a.mp4 b.mp4 l.txt
echo "pronto: $OUT"
