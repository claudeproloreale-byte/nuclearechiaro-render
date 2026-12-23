#!/bin/bash
# run_render.sh [larghezza altezza uscita] — video muto (12 pezzi; processi in parallelo: J=2)
set -e; cd "$(dirname "$0")"; W=${1:-1080}; H=${2:-1920}; O=${3:-ep15_muto.mp4}; export PAGE="ep15.html?w=$W&h=$H" VW=$W VH=$H
N=$(python3 -c "import json;print(int(round(json.load(open('../audio/voce.json'))['END']*30)))"); K=12; T="$PWD/pezzi_$W"; mkdir -p "$T"; export N K T
seq 0 $((K-1)) | xargs -P ${J:-2} -I{} bash -c 'node render.js seg $(({}*N/K)) $((({}+1)*N/K)) "$T/{}.mp4" 2>&1 | grep -E "segmento|ERR"'
for i in $(seq 0 $((K-1))); do echo "file '$i.mp4'"; done > "$T/l.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$T/l.txt" -c copy "$O"; python3 lampi.py "$O"; echo pronto "$O"
