#!/bin/bash
# Rifà le due copertine in copertine/: A = Italia con l'interruttore, B = podio del 1966
set -e; cd "$(dirname "$0")"; mkdir -p copertine; export VW=1080 VH=1920 PREFIX="$PWD/copertine/s"
PAGE='ep17.html?cover=1&cam=0.05,25,18.3,0.05,0,-1.8&grandi=1.35&int=1.5&ilon=11.55&ilat=38.8&luce=19.3' node render.js still 44.95
Y0=262 ULTIMA=215 python3 make_cover17.py copertine/s_44.95.jpg copertine/copertina_A.jpg "CHI HA SPENTO" "IL NUCLEARE?"
PAGE='ep17.html?cover=1&cam=0.5,3.6,26,0.02,4.3,0' node render.js still 6.3
Y0=262 ULTIMA=215 python3 make_cover17.py copertine/s_6.3.jpg copertine/copertina_B.jpg "ERAVAMO TERZI" "AL MONDO"
