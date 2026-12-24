#!/bin/bash
# Puntata 16 — piena risoluzione: 8 tratti, due alla volta; salta quelli già fatti → ep16_muto.mp4
cd "$(dirname "$0")"; export PAGE='ep16.html' VW=1080 VH=1920; mkdir -p full
N=$(python3 -c "import json;print(int(round(json.load(open('../audio/battute.json'))['END']*30)))")
f(){ [ -f full/$1.ok ] || { node render.js seg $2 $3 full/$1.mp4 2>/dev/null && touch full/$1.ok; }; }; export -f f
for i in 0 1 2 3 4 5 6 7; do echo $i $((N*i/8)) $((N*(i+1)/8)); done | xargs -P2 -L1 bash -c 'f $0 $1 $2'
for i in 0 1 2 3 4 5 6 7; do echo "file $i.mp4"; done > full/l.txt; ffmpeg -y -loglevel error -f concat -i full/l.txt -c copy ep16_muto.mp4; echo FATTO > full/fine
