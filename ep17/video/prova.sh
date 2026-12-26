#!/bin/bash
# fotogrammi di prova affiancati: ./prova.sh t1,t2,... uscita.jpg [colonne]
export PAGE='ep17.html?w=540&h=960' VW=540 VH=960; D=$(mktemp -d); PREFIX=$D/s node render.js still $1 2>&1 | grep PAGEERR; i=0; for t in ${1//,/ }; do cp $D/s_$t.jpg $D/$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i $D/%03d.jpg -vf "scale=400:-1,tile=${3:-5}x$(( (i+${3:-5}-1)/${3:-5} )):padding=6" -frames:v 1 $2
