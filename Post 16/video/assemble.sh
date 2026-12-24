#!/bin/bash
# Unisce video muto, audio e sottotitoli, come i file in ../output
set -e; cd "$(dirname "$0")"; V=${V:-ep16_muto.mp4}
E="-c:v libx264 -crf 19 -maxrate 4200k -bufsize 8400k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest"
ffmpeg -y -loglevel error -i $V -i ../audio/mix16.wav -map 0:v -map 1:a -vf "ass=subs/ep16.ass:fontsdir=fonts" $E nuclearechiaro_ep16_sottotitoli.mp4
ffmpeg -y -loglevel error -i $V -i ../audio/mix16.wav -map 0:v -map 1:a $E nuclearechiaro_ep16.mp4
