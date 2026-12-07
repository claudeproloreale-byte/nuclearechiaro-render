#!/bin/bash
# Unisce video muto (run_render.sh), audio (../audio/mix11.wav) e sottotitoli. Codifica come le puntate pubblicate.
set -e
cd "$(dirname "$0")"
V=${V:-ep11_muto.mp4}; A=../audio/mix11.wav
for S in sub nosub; do VF=""; O=nuclearechiaro_ep11.mp4; [ $S = sub ] && VF="-vf ass=subs/ep11.ass:fontsdir=fonts" && O=nuclearechiaro_ep11_sottotitoli.mp4
  ffmpeg -y -loglevel error -i $V -i $A -map 0:v -map 1:a $VF -c:v libx264 -preset medium -crf 21 -maxrate 2600k -bufsize 5000k -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O; done
