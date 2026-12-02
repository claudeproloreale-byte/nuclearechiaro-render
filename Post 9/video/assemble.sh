#!/bin/bash
# Unisce video muto, audio e sottotitoli. Prima: ./run_render.sh e ../audio/build_audio.sh (oppure usa i file già pronti).
# Codifica come i file pubblicati: CRF 21 con tetto di 2,6 Mbit/s (vbv), audio AAC 192 kbit/s.
set -e
cd "$(dirname "$0")"
V=ep9_muto.mp4; A=../audio/mix9.wav
for S in sub nosub; do VF=""; O=nuclearechiaro_ep9.mp4; [ $S = sub ] && VF="-vf ass=subs/ep9.ass:fontsdir=fonts" && O=nuclearechiaro_ep9_sottotitoli.mp4
  ffmpeg -y -loglevel error -i $V -i $A -map 0:v -map 1:a $VF -c:v libx264 -preset medium -crf 21 -maxrate 2600k -bufsize 5000k -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O; done
