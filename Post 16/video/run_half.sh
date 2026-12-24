#!/bin/bash
# Puntata 16 — video a metà risoluzione con audio/mix16.wav: due processi, poi unione. OUT = nome del file
cd "$(dirname "$0")"; N=$(python3 -c "import json;print(int(round(json.load(open('../audio/battute.json'))['END']*30)))"); H=$((N*50/100)); OUT=${OUT:-ep16_meta.mp4}
export PAGE='ep16.html?w=540&h=960' VW=540 VH=960
node render.js seg 0 $H a.mp4 2>/dev/null & node render.js seg $H $N b.mp4 2>/dev/null & wait
printf "file a.mp4\nfile b.mp4\n" > l.txt
ffmpeg -y -loglevel error -f concat -i l.txt -i ../audio/mix16.wav -map 0:v -map 1:a -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest $OUT && rm -f a.mp4 b.mp4 l.txt; ls -la $OUT
