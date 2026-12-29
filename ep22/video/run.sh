#!/bin/bash
# Puntata 22 — video completo. ./run.sh meta (540×960) oppure ./run.sh full (1080×1920). Tratti 3D → monta.py (clip) → sottotitoli e audio.
cd "$(dirname "$0")"; N=$(python3 -c "import json;print(int(round(json.load(open('../audio/battute.json'))['END']*30)))"); H=$((N/2)); Q=${1:-meta}
if [ $Q = meta ]; then export PAGE='ep22.html?w=540&h=960' VW=540 VH=960; else export PAGE='ep22.html' VW=1080 VH=1920; fi
node render.js seg 0 $H a_$Q.mp4 2>/dev/null & node render.js seg $H $N b_$Q.mp4 2>/dev/null & wait
printf "file a_$Q.mp4\nfile b_$Q.mp4\n" > l.txt; ffmpeg -y -loglevel error -f concat -i l.txt -c copy 3d_$Q.mp4 && python3 monta.py 3d_$Q.mp4 muto_$Q.mp4
