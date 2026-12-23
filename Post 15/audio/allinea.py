# Tempi delle parole: prende quelli già calcolati (allineamento.json). Se cambia il testo o la registrazione li ricalcola
# con il riconoscitore vocale (allinea_modello.py, serve il modello: vedi README) e aggiorna il file.
import json, os, hashlib
F = 'allineamento.json'; C = json.load(open(F)) if os.path.exists(F) else {}
IMP = hashlib.md5(open('voce_in.wav', 'rb').read()).hexdigest()[:10]
def allinea(testo, t0, t1):
    k = f'{IMP}|{t0:.3f}|{t1:.3f}|{testo}'
    if k not in C:
        from allinea_modello import allinea as vero
        sc, tk = vero(testo, t0, t1); C[k] = [float(sc), [[int(i), float(a), float(b)] for i, a, b in tk]]; json.dump(C, open(F, 'w'), ensure_ascii=False)
    return C[k]
