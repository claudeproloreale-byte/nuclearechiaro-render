#!/bin/bash
# Unisce video muto (run_render.sh), audio (../audio/mix12.wav) e sottotitoli.
# Q=alta (default) come i file pubblicati (CRF 20, circa 115 MB); Q=archivio come i file in ../output (circa 25 MB).
set -e
cd "$(dirname "$0")"
V=${V:-ep12_muto.mp4}; A=../audio/mix12.wav; Q=${Q:-alta}
if [ "$Q" = archivio ]; then ENC="-preset medium -crf 21 -maxrate 2600k -bufsize 5000k"; else ENC="-preset slow -crf 20"; fi
for S in sub nosub; do VF=""; O=nuclearechiaro_ep12.mp4; [ $S = sub ] && VF="-vf ass=subs/ep12.ass:fontsdir=fonts" && O=nuclearechiaro_ep12_sottotitoli.mp4
  ffmpeg -y -loglevel error -i $V -i $A -map 0:v -map 1:a $VF -c:v libx264 $ENC -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O; done
