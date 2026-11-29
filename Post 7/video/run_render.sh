#!/bin/bash
# Rendering a piena risoluzione (circa 0,37 s per fotogramma, due processi in parallelo). Uso: ./run_render.sh [tiktok]
set -e
cd "$(dirname "$0")"
if [ "$1" = tiktok ]; then PAGE='ep7.html?tiktok=1'; N=2584; OUT=ep7_tiktok_muto.mp4; else PAGE='ep7.html'; N=3395; OUT=ep7_muto.mp4; fi
export PAGE VW=1080 VH=1920 ROOT="$PWD"; H=$((N / 2))
node render.js seg 0 $H a.mp4 & node render.js seg $H $N b.mp4 & wait
printf "file a.mp4\nfile b.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy $OUT && rm a.mp4 b.mp4 l.txt
echo "pronto: $OUT"
