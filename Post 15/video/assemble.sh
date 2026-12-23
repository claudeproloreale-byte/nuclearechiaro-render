#!/bin/bash
# Unisce video muto, audio e sottotitoli, come i file in ../output
set -e; cd "$(dirname "$0")"; V=${V:-ep15_muto.mp4}
E="-c:v libx264 -crf 19 -preset fast -pix_fmt yuv420p -maxrate 14M -bufsize 28M -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest"
ffmpeg -y -loglevel error -i $V -i ../audio/mix.wav -vf "subtitles=subs/ep15.ass:fontsdir=fonts" $E nuclearechiaro_ep15_sottotitoli.mp4
ffmpeg -y -loglevel error -i $V -i ../audio/mix.wav $E nuclearechiaro_ep15.mp4
