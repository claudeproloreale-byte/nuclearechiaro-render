#!/bin/bash
# Puntata 14 — video a metà risoluzione (540×960): due processi, poi unione con audio/mix14.wav (voce + effetti, da audio/effetti14.py)
set -e
cd "$(dirname "$0")"
N=$(python3 -c "import json;print(int(round(json.load(open('../audio/battute_video.json'))['END']*30)))")
H=$((N/2)); OUT=${OUT:-ep14_meta.mp4}
export PAGE='ep14.html?w=540&h=960' VW=540 VH=960
node render.js seg 0 $H a.mp4 2>/dev/null & node render.js seg $H $N b.mp4 2>/dev/null & wait
printf "file a.mp4\nfile b.mp4\n" > l.txt
ffmpeg -y -loglevel error -f concat -i l.txt -i ${AUDIO:-../audio/mix14.wav} -map 0:v -map 1:a -c:v libx264 -crf 24 -preset veryfast -c:a aac -b:a 160k -movflags +faststart -shortest $OUT
rm -f a.mp4 b.mp4 l.txt; echo "pronto: $OUT ($N fotogrammi)"
