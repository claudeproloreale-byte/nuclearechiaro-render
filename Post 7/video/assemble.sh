#!/bin/bash
# Unisce video muto, audio e sottotitoli. Prima: ./run_render.sh [tiktok] e ../audio/build_audio.sh (oppure usa i file già pronti).
# Codifica come i file pubblicati: due passaggi a 2,15 Mbit/s (Instagram), crf 21 (TikTok).
set -e
cd "$(dirname "$0")"
if [ "$1" = tiktok ]; then
  V=ep7_tiktok_muto.mp4; A=../audio/mix7_tt.wav
  for S in sub nosub; do VF=""; O=nuclearechiaro_ep7_tiktok_senza_sottotitoli.mp4; [ $S = sub ] && VF="-vf ass=subs/ep7_tt.ass:fontsdir=fonts" && O=nuclearechiaro_ep7_tiktok.mp4
    ffmpeg -y -loglevel error -i $V -i $A -map 0:v -map 1:a $VF -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O; done
else
  V=ep7_muto.mp4; A=../audio/mix7.wav
  for S in sub nosub; do VF=""; O=nuclearechiaro_ep7.mp4; [ $S = sub ] && VF="-vf ass=subs/ep7.ass:fontsdir=fonts" && O=nuclearechiaro_ep7_sottotitoli.mp4
    ffmpeg -y -loglevel error -i $V $VF -c:v libx264 -b:v 2150k -preset slow -pix_fmt yuv420p -pass 1 -passlogfile p_$S -an -f null /dev/null
    ffmpeg -y -loglevel error -i $V -i $A -map 0:v -map 1:a $VF -c:v libx264 -b:v 2150k -preset slow -pix_fmt yuv420p -pass 2 -passlogfile p_$S -c:a aac -b:a 160k -shortest -movflags +faststart $O; done
  rm -f p_*.log*
fi
