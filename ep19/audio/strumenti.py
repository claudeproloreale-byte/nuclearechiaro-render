# Strumenti del canale (kalimba, pad, basso, effetti), tutti sintetizzati da music9.py: nessun campione esterno.
# Uso: s = carica(durata) → modulo con mus, sfx, put, kal, pad, calm, still, rise, groove, pop, whoosh, chime, boom...
import os, types
def carica(durata):
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'music9.py')
    src = open(p, encoding='utf-8').read().replace("WARP = json.load(open('warp9.json'))", f'WARP = [[0.0, 0.0], [{durata}, {durata}]]')
    m = types.ModuleType('strumenti'); exec(compile(src, p, 'exec'), m.__dict__); return m
