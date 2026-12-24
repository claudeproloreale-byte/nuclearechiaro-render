#!/bin/bash
# fai.sh [prova] — rende gli sfondi e scrive i titoli (con «prova» a metà risoluzione)
cd "$(dirname "$0")/.."; W=1080; H=1920; [ "$1" = prova ] && W=540 && H=960; export VW=$W VH=$H
sf() { PAGE="ep15.html?w=$W&h=$H&cover=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$3")" PREFIX=copertine/sfondo$1 node render.js still $2 2>&1 | grep PAGEERR; mv copertine/sfondo$1_$2.jpg copertine/sfondo$1.jpg; [ $W = 540 ] && ffmpeg -v error -y -i copertine/sfondo$1.jpg -vf scale=1080:1920 copertine/t.jpg && mv copertine/t.jpg copertine/sfondo$1.jpg; }
sf 1 3.35 '{"m":"stanza","cam":[0.80,1.40,3.10,-0.03,1.42,0.6,46]}'
sf 2 9.22 '{"m":"stanza","cam":[0.2,1.9,3.95,0.0,2.13,0.8,46],"exp":1.15}'
sf 3 50.0 '{"m":"uomo","cam":[-0.45,1.25,2.45,-0.24,1.42,0,46],"radio":[-0.95,-0.95,1.0]}'
sf 4 33.0 '{"m":"stanza","cam":[0.7,1.05,4.3,0.0,1.5,0.3,46],"exp":1.15}'
python3 copertine/titolo.py copertine/sfondo1.jpg copertine/copertina_A.jpg 300 "MACCHINA" "NUCLEARE?"
python3 copertine/titolo.py copertine/sfondo2.jpg copertine/copertina_B.jpg 300 "LA PAROLA" "CANCELLATA"
python3 copertine/titolo.py copertine/sfondo3.jpg copertine/copertina_C_risonanza.jpg 248 "RISONANZA" "MAGNETICA" 180 190   # variante della C, non usata
python3 copertine/titolo.py copertine/sfondo4.jpg copertine/copertina_D.jpg 300 "RISONANZA" "MAGNETICA"   # scelta dall'autore (23/12): copertina_ep15.jpg
