# Puntata 14, v5 — B1 e B2 registrate di nuovo. Le scene, gli effetti e la musica restano scritti nel tempo della voce vecchia
# ("tempo di scena"); questa mappa a tratti lineari lega il tempo del video nuovo al tempo di scena, parola per parola
# (B1 e B2 cambiano ritmo, dalla B3 in poi è uno spostamento fisso). Scrive ../video/warp14.js per l'animazione.
import json, numpy as np
from difflib import SequenceMatcher
VO, PO = json.load(open('battute.json')), json.load(open('parole.json'))          # voce vecchia (tempo di scena)
VN, PN = json.load(open('battute_video.json')), json.load(open('parole_video.json'))    # voce nuova (tempo del video)
K = [(0.0, 0.0)]
for id_ in VO['battute']:
    o = [p for p in PO if p[0] == id_]; n = [p for p in PN if p[0] == id_]
    sm = SequenceMatcher(a=[p[1] for p in o], b=[p[1] for p in n], autojunk=False)   # parole tagliate (v6: «piena di idrogeno») senza nodo
    for bl in sm.get_matching_blocks():
        K += [(n[bl.b + i][2], o[bl.a + i][2]) for i in range(bl.size)]
    K += [(n[-1][3], o[-1][3])]
K += [(VN['EXIT'], VO['EXIT']), (VN['END'], VO['END'])]
K = sorted(set(K)); KN = np.array([k[0] for k in K]); KO = np.array([k[1] for k in K])
assert (np.diff(KN) > 0).all() and (np.diff(KO) > 0).all()
def scena(tv): return np.interp(tv, KN, KO)          # video → scena
def video(ts): return float(np.interp(ts, KO, KN))   # scena → video
# per la musica una mappa liscia: un solo tratto lineare fino al primo lampo (17,05 s di scena), poi spostamento fisso
# (v6: il taglio di «piena di idrogeno» si spalma su tutta la sezione del corpo fino alla fine della B5, così il ritmo non salta)
T_D = 17.05
_L = [0.0, T_D, VO['battute']['mxnq0be85h865m'][1], 55.05, VO['END'] + 5]
_LV = [video(x) if x <= VO['END'] else video(VO['END']) + 5 for x in _L]
def video_liscio(ts): return float(np.interp(ts, _L, _LV))
if __name__ == '__main__':
    open('../video/warp14.js', 'w').write('// generato da audio/warp14.py: tempo del video (voce v5) → tempo di scena\nexport const WARP = ' + json.dumps([[round(a, 3), round(b, 3)] for a, b in K]) + ';\nexport const END_VIDEO = ' + str(VN['END']) + ';\n')
    print(len(K), 'nodi; B3', video(12.61), 'T_DENTRO', video(T_D), 'T_FUORI', video(55.05), 'END', VN['END'])
