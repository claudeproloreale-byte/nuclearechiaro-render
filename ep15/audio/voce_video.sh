#!/bin/bash
# Puntata 14 (dalla v5): rigenera la voce SENZA toccare i tempi di scena. detect14.py e voice_ep14.py scrivono battute.json,
# parole.json e ../video/voce14.js, che qui sono il tempo di scena (voce del 14/12): per questo girano in una copia e da lì
# si riportano solo la voce, le frasi, il labiale e i tempi del video (battute_video.json, parole_video.json).
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); mkdir -p $T/audio $T/video; cp *.py *.json voce_in.wav $T/audio/
( cd $T/audio && python3 detect14.py >/dev/null && python3 voice_ep14.py | tail -2 )
cp $T/audio/{voice_fx.wav,phrases_raw.json,phrases.json} . ; cp $T/audio/battute.json battute_video.json; cp $T/audio/parole.json parole_video.json
cp $T/video/lip14.js ../video/lip14.js; rm -rf $T
python3 warp14.py
