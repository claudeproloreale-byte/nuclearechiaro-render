# Puntata 15, v9 — contorni degli oggetti di metallo (metri) → dati/oggetti.json, estrusi in stanza.js
import numpy as np, json
from shapely.geometry import Polygon, Point, LineString, box
from shapely.affinity import rotate, translate, scale
from shapely.ops import unary_union
O = {}
def salva(n, g, r=0.0008):
    g = g.buffer(r, 24).buffer(-2 * r, 24).buffer(r, 24) if r else g; g = max(g.geoms, key=lambda q: q.area) if g.geom_type != 'Polygon' else g; g = g.simplify(0.000025)
    O[n] = {'fuori': [[round(x, 5), round(y, 5)] for x, y in g.exterior.coords[:-1]], 'fori': [[[round(x, 5), round(y, 5)] for x, y in q.coords[:-1]] for q in g.interiors]}
# ---- forbici: mezza forbice (perno nell'origine). La lama va in su, il gambo passa dall'altra parte, l'occhiello è di plastica
lama = Polygon([(-0.0105, -0.012), (0.0105, -0.016), (0.0112, 0.02), (0.0085, 0.075), (0.0012, 0.142), (-0.0010, 0.143), (-0.0042, 0.075), (-0.0062, 0.02)])
gambo = LineString([(0, 0), (-0.004, -0.022), (-0.013, -0.045), (-0.021, -0.062)]).buffer(0.0078, 24)
salva('forbice_metallo', unary_union([lama, Point(0, 0).buffer(0.0125, 48), gambo]).difference(Point(0, 0).buffer(0.0022, 24)))
occhio = rotate(scale(Point(0, 0).buffer(1, 64), 0.0245, 0.036), -12); foro = rotate(scale(Point(0, 0).buffer(1, 64), 0.0155, 0.0265), -12)
manico = unary_union([translate(occhio, -0.034, -0.094), LineString([(-0.0085, -0.034), (-0.015, -0.05), (-0.026, -0.068)]).buffer(0.0115, 24)]).difference(translate(foro, -0.034, -0.094)); salva('forbice_manico', manico, 0.0015)
# ---- chiave combinata: bocca aperta inclinata di 15°, gambo che si allarga, occhiello a 12 punte
L = 0.17; testa = scale(Point(0, 0).buffer(0.0205, 64), 1.0, 1.0); bocca = unary_union([box(-0.0085, -0.002, 0.0085, 0.05), Point(0, -0.002).buffer(0.0085, 48)]); esag = Polygon([(-0.0085, 0.05), (-0.0085, -0.004), (0, -0.0086), (0.0085, -0.004), (0.0085, 0.05)])
testa = unary_union([testa, Polygon([(-0.0200, 0), (-0.0165, 0.0185), (-0.0085, 0.0225), (0.0085, 0.0225), (0.0165, 0.0185), (0.0200, 0)])]).difference(esag); testa = rotate(testa, 15, origin=(0, 0))
gamba = Polygon([(-0.0075, -L), (0.0075, -L), (0.0068, -L / 2), (0.0082, -0.012), (-0.0082, -0.012), (-0.0068, -L / 2)])
stella = unary_union([rotate(Polygon([(0.0098 * np.cos(a), 0.0098 * np.sin(a)) for a in np.arange(6) * np.pi / 3]), 30 * k, origin=(0, 0)) for k in (0, 1)])
salva('chiave_inglese', translate(unary_union([testa, gamba.difference(rotate(esag, 15, origin=(0, 0))), translate(Point(0, 0).buffer(0.0165, 64), 0, -L)]).difference(translate(stella, 0, -L)), 0, L / 2), 0.0006)
salva('chiave_incavo', LineString([(0, -0.045), (0, 0.045)]).buffer(0.0034, 24), 0)
# ---- chiavi di casa: testa forata, collo, lama con la dentatura
def chiave(testa, denti, l):
    k = unary_union([testa, box(-0.0042, -l, 0.0042, -0.008)]); y = -l + 0.001
    for d in denti: k = k.difference(Polygon([(0.0043, y), (0.0043 - d, y + 0.0014), (0.0043 - d, y + 0.0022), (0.0043, y + 0.0036)])); y += 0.0038
    return k.difference(Polygon([(-0.005, -l - 0.001), (0.0052, -l - 0.001), (0.0052, -l + 0.004), (0.001, -l)]))
tonda = translate(Point(0, 0).buffer(0.0125, 48), 0, 0); casa = Polygon([(0.0125 * np.cos(a), 0.0115 * np.sin(a)) for a in np.arange(6) * np.pi / 3]).buffer(0.002, 16); quadra = box(-0.0105, -0.010, 0.0105, 0.011).buffer(0.003, 16)
for n, t, d, l in (('chiave_a', tonda, (.002, .0034, .0014, .003, .0022), .046), ('chiave_b', casa, (.003, .0012, .0026, .0034, .0016, .0024), .050), ('chiave_c', quadra, (.0014, .003, .003, .0018, .0032), .044)): salva(n, chiave(t, d, l).difference(Point(0, 0.0065).buffer(0.0027, 24)), 0.0004)
json.dump(O, open('../video/dati/oggetti.json', 'w')); print({k: (len(v['fuori']), len(v['fori'])) for k, v in O.items()})
