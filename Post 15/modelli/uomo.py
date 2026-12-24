# Puntata 15, v9 — corpo umano dalla base anatomica di MakeHuman (asset CC0, pubblico dominio: github.com/makehumancommunity/makehuman).
# Uomo adulto di peso e muscoli medi (media dei tre fenotipi), braccia abbassate con lo scheletro, superficie suddivisa.
# → dati/uomo.bin (vertici, normali, facce) e dati/uomo_punti.bin (punti nel volume)
import numpy as np, json, struct, trimesh, sys
from scipy.spatial.transform import Rotation as Ro
D = sys.argv[1] if len(sys.argv) > 1 else 'makehuman/'
FUORI, AVANTI, GIRO, GAMBE = (11, 6, 3), (-2, 5, 6), 0, 7.3      # posa, in gradi
V, F, FO, g = [], [], [], ''
for l in open(D + '3dobjs/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'g': g = p[1]
    elif p[0] == 'f' and g in ('helper-l-eye', 'helper-r-eye'): FO.append([int(x.split('/')[0]) - 1 for x in p[1:]])
    elif p[0] == 'f' and g == 'body': F.append([int(x.split('/')[0]) - 1 for x in p[1:]])
V = np.array(V)
def bersaglio(n, k):
    for l in open(D + 'targets/macrodetails/' + n + '.target'):
        if l[0] != '#' and l.strip(): p = l.split(); V[int(p[0])] += k * np.array([float(x) for x in p[1:4]])
for e in ('caucasian', 'african', 'asian'): bersaglio(e + '-male-young', 1 / 3)
bersaglio('universal-male-young-averagemuscle-averageweight', 1.0)
S = json.load(open(D + 'rigs/default.mhskel')); PW = json.load(open(D + 'rigs/default_weights.mhw'))['weights']; B = S['bones']
gi = lambda n: V[S['joints'][n]].mean(0)
def figli(n): return [n] + [x for c in B if B[c]['parent'] == n for x in figli(c)]
def ruota(osso, R, quota=1.0):
    global V
    c = gi(B[osso]['head']); w = np.zeros(len(V))
    for b in figli(osso):
        for i, x in PW.get(b, []): w[i] += x
    w = np.clip(w, 0, 1)[:, None]; V2 = (V - c) @ R.T + c; V = V * (1 - w) + V2 * w      # i vertici-giunto (aiuti) seguono il resto
for lato, s in (('L', 1), ('R', -1)):
    a, b = gi(B['upperarm01.' + lato]['head']), gi(B['lowerarm01.' + lato]['head']); d = (b - a) / np.linalg.norm(b - a); ang = np.degrees(np.arctan2(abs(d[0]), -d[1])); print(lato, 'braccio a', round(ang, 1), 'gradi dal corpo')
    giu = ang - 11; ruota('clavicle.' + lato, Ro.from_euler('z', -s * giu * 0.10, degrees=True).as_matrix()); ruota('shoulder01.' + lato, Ro.from_euler('z', -s * giu * 0.22, degrees=True).as_matrix())
    ruota('upperarm01.' + lato, Ro.from_euler('z', -s * giu * 0.38, degrees=True).as_matrix()); ruota('upperarm02.' + lato, Ro.from_euler('z', -s * giu * 0.30, degrees=True).as_matrix())
# v11: braccia distese lungo i fianchi — omero, avambraccio e mano puntati in giù (la posa di partenza ha i gomiti piegati in avanti)
def verso(da, a): return (lambda d: d / np.linalg.norm(d))(gi(a) - gi(da))
def punta(osso, da, a, d):
    d = np.array(d, float); d /= np.linalg.norm(d); u = verso(da, a); ruota(osso, Ro.align_vectors([d], [u])[0].as_matrix() if np.linalg.norm(np.cross(u, d)) > 1e-6 else np.eye(3))
gr = lambda q: np.round(np.degrees([np.arctan2(abs(q[0]), -q[1]), np.arctan2(q[2], -q[1])]), 1).tolist()      # gradi: in fuori, in avanti
for lato, s in (('L', 1), ('R', -1)):
    sp, go, po, me = B['upperarm01.' + lato]['head'], B['lowerarm01.' + lato]['head'], B['wrist.' + lato]['head'], B['finger3-1.' + lato]['head']
    print(lato, 'prima', gr(verso(sp, go)), gr(verso(go, po)), gr(verso(po, me)))
    t = lambda f, a: [s * np.tan(np.radians(f)), -1, np.tan(np.radians(a))]
    punta('upperarm01.' + lato, sp, go, t(FUORI[0], AVANTI[0])); punta('lowerarm01.' + lato, go, po, t(FUORI[1], AVANTI[1])); punta('wrist.' + lato, po, me, t(FUORI[2], AVANTI[2]))
    for o in ('lowerarm02.', 'wrist.'): ruota(o + lato, Ro.from_rotvec(np.radians(s * GIRO / 2) * verso(go, po)).as_matrix())
    print(lato, 'dopo ', gr(verso(sp, go)), gr(verso(go, po)), gr(verso(po, me)))
# gambe più vicine, con i piedi che restano piatti e rivolti un po' in fuori
for lato, s in (('L', 1), ('R', -1)):
    q = GAMBE; ruota('upperleg01.' + lato, Ro.from_euler('z', -s * q, degrees=True).as_matrix()); ruota('foot.' + lato, Ro.from_euler('z', s * q * 0.9, degrees=True).as_matrix())
T0 = lambda F: np.array([t for f in F for t in ([f[0], f[1], f[2]], [f[0], f[2], f[-1]])])
T = T0(F)
m = trimesh.Trimesh(V, np.array(T), process=False); m.remove_unreferenced_vertices()
c = max(m.split(only_watertight=False), key=lambda q: len(q.vertices)); trimesh.repair.fill_holes(c)   # solo la pelle: via le parti interne
c = c.subdivide_loop(1); eo = trimesh.Trimesh(V, T0(FO), process=False); eo.remove_unreferenced_vertices(); v = c.vertices; k = 1.76 / (v[:, 1].max() - v[:, 1].min()); tr = [0, -v[:, 1].min(), -np.median(v[:, 2])]; [(q.apply_translation(tr), q.apply_scale(k)) for q in (c, eo)]
trimesh.repair.fix_normals(c); v, f, n = np.array(c.vertices), np.array(c.faces), np.array(c.vertex_normals)
eo = eo.subdivide_loop(1); trimesh.repair.fix_normals(eo); f = np.vstack([f, np.array(eo.faces) + len(v)]); v = np.vstack([v, eo.vertices]); n = np.vstack([n, eo.vertex_normals])   # bulbi: chiudono le orbite
open('../video/dati/uomo.bin', 'wb').write(struct.pack('<II', len(v), len(f)) + v.astype('<f4').tobytes() + n.astype('<f4').tobytes() + f.astype('<u4').tobytes())
r = np.random.default_rng(5); lo, hi = v.min(0), v.max(0); P = []
while sum(map(len, P)) < 26000: x = r.uniform(lo, hi, (120000, 3)); x = x[c.contains(x)]; P.append(x)
P = np.concatenate(P)[:26000]; open('../video/dati/uomo_punti.bin', 'wb').write(P.astype('<f4').tobytes())
print(len(v), len(f), 'chiuso', c.is_watertight, 'min', lo.round(2), 'max', hi.round(2), 'volume litri', round(abs(c.volume) * 1000, 1))
