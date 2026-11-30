#!/bin/bash
# Unisce video muto, audio e sottotitoli. Prima: ./run_render.sh e ../audio/build_audio.sh (oppure usa i file già pronti).
# Codifica come i file pubblicati: due passaggi a 2,15 Mbit/s.
set -e
cd "$(dirname "$0")"
V=ep8_muto.mp4; A=../audio/mix8.wav
for S in sub nosub; do VF=""; O=nuclearechiaro_ep8.mp4; [ $S = sub ] && VF="-vf ass=subs/ep8.ass:fontsdir=fonts" && O=nuclearechiaro_ep8_sottotitoli.mp4
  ffmpeg -y -loglevel error -i $V $VF -c:v libx264 -b:v 2150k -preset slow -pix_fmt yuv420p -pass 1 -passlogfile p_$S -an -f null /dev/null
  ffmpeg -y -loglevel error -i $V -i $A -map 0:v -map 1:a $VF -c:v libx264 -b:v 2150k -preset slow -pix_fmt yuv420p -pass 2 -passlogfile p_$S -c:a aac -b:a 160k -shortest -movflags +faststart $O; done
rm -f p_*.log*
