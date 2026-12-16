#!/bin/bash
# Ricostruisce il Post 14 da zero: tempi → beat → video muto (2 processi) → unione → copertina.
# Uso: ./build.sh  (dalla cartella «Post 14»). Requisiti nel README.
set -e
cd "$(dirname "$0")"
mkdir -p output
cd video
python3 render15.py times                    # times.json: 19 passaggi, 150 bpm, 20 s
cp times.json ../audio/
cd ../audio
python3 beat15.py                            # → beat15_raw.wav (audio originale, VAR 0)
ffmpeg -y -loglevel error -i beat15_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 beat15.wav
cd ../video
python3 render15.py video 0 300 partA.mp4 & python3 render15.py video 300 600 partB.mp4 & wait
printf "file 'partA.mp4'\nfile 'partB.mp4'\n" > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy video_muto.mp4
ffmpeg -y -loglevel error -i video_muto.mp4 -i ../audio/beat15.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
       -shortest -movflags +faststart ../output/nuclearechiaro_post14.mp4
rm -f partA.mp4 partB.mp4 list.txt video_muto.mp4
# copertina: sfondo = solo il nucleo grande con la particella alfa (COVER=1, t = 13,05 s)
COVER=1 python3 render15.py still 13.05 && cp stills/f_013.05.png copertina_sfondo.png
Y0=440 python3 make_cover15.py copertina_sfondo.png ../output/copertina_post14.jpg "DA URANIO" "A PIOMBO"
echo "fatto: output/nuclearechiaro_post14.mp4, output/copertina_post14.jpg"
