#!/bin/bash
# Voce montata, tempi delle parole, labiale, musica, effetti, mix e sottotitoli
set -e; cd "$(dirname "$0")"; python3 voce16.py; python3 audio16.py; cd ../video; python3 make_subs16.py
