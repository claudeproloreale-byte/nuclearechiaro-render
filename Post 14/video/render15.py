#!/usr/bin/env python3
"""Puntata 15 v2 — catena dell'uranio-238 sul beat (alfa, beta e gamma).
  python3 render15.py times                  -> times.json (per beat15.py)
  python3 render15.py still 1.0 5.2 ...      -> stills/f_<t>.png
  python3 render15.py video <f0> <f1> out.mp4
"""
import sys, math, random, subprocess, json, os
import cairocffi as cairo

W, H, FPS = 1080, 1920, 30
BPM = 150.0
BEAT = 60.0 / BPM
STEP = 2 * BEAT                 # un passaggio ogni due battiti
T0 = 4 * BEAT                   # una battuta d'introduzione

# (simbolo, Z, A, nome, passaggio che lo ha prodotto, eccitato)
# gamma solo dove la riga gamma principale ha intensità >= ~3% (vedi README)
CHAIN = [
    ("U", 92, 238, "URANIO-238", None, False),
    ("Th", 90, 234, "TORIO-234", "a", False),
    ("Pa", 91, 234, "PROTOATTINIO-234m", "b", True),
    ("Pa", 91, 234, "PROTOATTINIO-234m", "g", False),
    ("U", 92, 234, "URANIO-234", "b", False),
    ("Th", 90, 230, "TORIO-230", "a", False),
    ("Ra", 88, 226, "RADIO-226", "a", False),
    ("Rn", 86, 222, "RADON-222", "a", True),
    ("Rn", 86, 222, "RADON-222", "g", False),
    ("Po", 84, 218, "POLONIO-218", "a", False),
    ("Pb", 82, 214, "PIOMBO-214", "a", False),
    ("Bi", 83, 214, "BISMUTO-214", "b", True),
    ("Bi", 83, 214, "BISMUTO-214", "g", False),
    ("Po", 84, 214, "POLONIO-214", "b", True),
    ("Po", 84, 214, "POLONIO-214", "g", False),
    ("Pb", 82, 210, "PIOMBO-210", "a", False),
    ("Bi", 83, 210, "BISMUTO-210", "b", True),
    ("Bi", 83, 210, "BISMUTO-210", "g", False),
    ("Po", 84, 210, "POLONIO-210", "b", False),
    ("Pb", 82, 206, "PIOMBO-206", "a", False),
]
NSTEP = len(CHAIN) - 1
HITS = [T0 + k * STEP for k in range(NSTEP)]
T_LAST = HITS[-1]
T_STABLE = T_LAST + 2 * BEAT
DUR = 12.5 * 4 * BEAT          # 20 s
T_END_HOLD = DUR - 0.5

BG = (0.035, 0.055, 0.11)
C_A = (1.0, 0.69, 0.13)
C_B = (0.18, 0.90, 0.79)
C_G = (0.72, 0.55, 1.0)
C_S = (0.66, 1.0, 0.37)
C_P = (0.80, 0.34, 0.30)
C_N = (0.47, 0.56, 0.70)
WHITE = (1, 1, 1)
def dcol(d): return {"a": C_A, "b": C_B, "g": C_G}.get(d, WHITE)

# tavola di Segrè intera (dati NIST via periodictable: 2939 nuclidi), poi zoom sulla catena
NUCS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nuclidi.json")))
CX, CY = W / 2, 1248                              # centro della tavola sullo schermo
BOX_FULL = (860, 460)                             # finestra con la tavola intera
BOX_ZOOM = (24 * 21, 14 * 21)                     # finestra zoomata = dimensione della v3 (504 x 294)
FULL = (88.5, 59.0, min(BOX_FULL[0] / 180, BOX_FULL[1] / 121))   # centro N, centro Z, cella in px
ZOOM = (134.5, 86.5, 21.0)
BX, BY, BW, BH = CX - BOX_ZOOM[0] / 2, CY - BOX_ZOOM[1] / 2, BOX_ZOOM[0], BOX_ZOOM[1]
TZ0, TZD = T0 + 0.2, 0.75                              # inizio e durata dello zoom (dopo il 1° decadimento)
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def view(t):
    u = smooth((t - TZ0) / TZD)
    c0, c1 = FULL[2], ZOOM[2]
    cell = math.exp(math.log(c0) + (math.log(c1) - math.log(c0)) * u)
    w = (1 / c0 - 1 / cell) / (1 / c0 - 1 / c1)    # il punto di arrivo resta fermo sullo schermo
    return FULL[0] + (ZOOM[0] - FULL[0]) * w, FULL[1] + (ZOOM[1] - FULL[1]) * w, cell
def box(t):
    u = smooth((t - TZ0) / TZD)
    w = BOX_FULL[0] + (BOX_ZOOM[0] - BOX_FULL[0]) * u; h = BOX_FULL[1] + (BOX_ZOOM[1] - BOX_FULL[1]) * u
    return CX - w / 2, CY - h / 2, w, h
def cell_c_v(Z, N, v):
    cN, cZ, cell = v
    return CX + (N - cN) * cell, CY - (Z - cZ) * cell

def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def eout(x): x = clamp(x); return 1 - (1 - x) ** 3
def eback(x):
    x = clamp(x); c1 = 1.9; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

FONT = "Inter Display"
def font(ctx, size, bold=True, family=FONT):
    ctx.select_font_face(family, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
def text_w(ctx, s): return ctx.text_extents(s)[4]
def text_c(ctx, s, x, y, col, a=1.0):
    w = text_w(ctx, s); ctx.set_source_rgba(*col, a); ctx.move_to(x - w / 2, y); ctx.show_text(s)
def glow(ctx, x, y, r, col, a):
    if a <= 0.003: return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(0.35, *col, a * 0.35); g.add_color_stop_rgba(1, *col, 0)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0); ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi); ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()
def ball(ctx, x, y, r, col, a=1.0, shade=0.0, rim=0.0):
    c = mix(col, (0.03, 0.04, 0.07), shade)
    g = cairo.RadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r)
    g.add_color_stop_rgba(0, *mix(c, WHITE, 0.22), a)
    g.add_color_stop_rgba(0.5, *c, a)
    g.add_color_stop_rgba(1, *mix(c, (0, 0, 0), 0.62), a)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    if rim > 0.02:
        g = cairo.RadialGradient(x - r * 0.5, y - r * 0.2, r * 0.7, x - r * 0.2, y, r * 1.05)
        g.add_color_stop_rgba(0, 0.75, 0.8, 0.9, 0); g.add_color_stop_rgba(1, 0.75, 0.8, 0.9, 0.22 * rim * a)
        ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    hs = (1 - shade) ** 3 * 0.28 * a
    if hs > 0.02:
        g = cairo.RadialGradient(x - r * 0.34, y - r * 0.4, 0, x - r * 0.34, y - r * 0.4, r * 0.22)
        g.add_color_stop_rgba(0, 1, 1, 1, hs); g.add_color_stop_rgba(1, 1, 1, 1, 0)
        ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()

def state(t):
    k = 0
    for i, h in enumerate(HITS):
        if t >= h: k = i + 1
    since = t - HITS[k - 1] if k > 0 else t + 10.0
    return k, since

# ---------------- nucleo 3D: nucleoni impacchettati (reticolo fcc), numero esatto
COVER = os.environ.get('COVER') == '1'
NCX, NCY = (W / 2, 1230) if COVER else (W / 2, 790)
UNIT = 58.0 if COVER else 40.0                     # pixel per diametro di nucleone
FOC = 16.0                      # prospettiva (in diametri)
TILT = 0.38
def rot_angle(t): return t * 0.42
def to_view(p, ang):
    x, y, z = p
    ca, sa = math.cos(ang), math.sin(ang)
    x2 = x * ca + z * sa; z2 = -x * sa + z * ca
    ct, st = math.cos(TILT), math.sin(TILT)
    y2 = y * ct - z2 * st; z3 = y * st + z2 * ct
    return x2, y2, z3
def project(v):
    s = FOC / (FOC - v[2])
    return NCX + v[0] * UNIT * s, NCY + v[1] * UNIT * s, s

import numpy as np
rng = random.Random(238)
nrng = np.random.default_rng(238)

def relax(P, iters, grav=0.02):
    """nucleoni come sfere di diametro 1: si respingono se si toccano, e una debole forza li tiene insieme"""
    P = P.copy()
    for _ in range(iters):
        D = P[:, None, :] - P[None, :, :]
        d = np.sqrt((D ** 2).sum(-1)) + np.eye(len(P))
        ov = np.clip(0.97 - d, 0, None)
        np.fill_diagonal(ov, 0)
        P += 0.5 * (D / d[..., None] * ov[..., None]).sum(1)
        P -= grav * P
        P -= P.mean(0)
    return P

P0 = nrng.normal(size=(238, 3)); P0 /= np.linalg.norm(P0, axis=1)[:, None]
P0 *= (nrng.random(238) ** (1 / 3))[:, None] * 3.6
P0 = relax(P0, 500)
ISP = [False] * 238
for i in rng.sample(range(238), 92): ISP[i] = True

def emit_dir(k):
    side = 1 if k % 2 == 0 else -1
    return side, (side * math.cos(0.18), -math.sin(0.18))

STATES = []      # per ogni nuclide: (alive set, isp list, posizioni {i: (x,y,z)})
EVENTS = []
alive = set(range(238)); isp = list(ISP)
pos = {i: tuple(P0[i]) for i in range(238)}
STATES.append((set(alive), list(isp), dict(pos)))
for k in range(NSTEP):
    d = CHAIN[k + 1][4]
    ang = rot_angle(HITS[k])
    side, (dx, dy) = emit_dir(k)
    ev = {"d": d, "side": side, "dir": (dx, dy)}
    vpos = lambda i: to_view(pos[i], ang)
    if d == "a":
        e = (dx, dy, 0.55); nn = math.sqrt(sum(x * x for x in e)); e = tuple(x / nn for x in e)
        score = lambda i: sum(a * b for a, b in zip(vpos(i), e))
        ps = sorted([i for i in alive if isp[i]], key=score, reverse=True)[:2]
        ns = sorted([i for i in alive if not isp[i]], key=score, reverse=True)[:2]
        ev["group"] = [(i, isp[i]) for i in ps + ns]
        for i in ps + ns: alive.discard(i)
        idx = sorted(alive)
        Q = relax(np.array([pos[i] for i in idx]), 90)      # il nucleo torna rotondo
        pos = {i: tuple(Q[j]) for j, i in enumerate(idx)}
    elif d == "b":
        cand = [i for i in alive if not isp[i]]
        def sc(i):
            v = vpos(i); return v[2] - 0.35 * abs(v[0]) - 0.35 * abs(v[1])
        i = max(cand, key=sc); isp[i] = True; ev["flip"] = i
    STATES.append((set(alive), list(isp), dict(pos)))
    EVENTS.append(ev)
assert all(sum(1 for i in st[0] if st[1][i]) == CHAIN[j][1] and len(st[0]) == CHAIN[j][2] for j, st in enumerate(STATES))

# ---------------- strato fisso
def static_layer():
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(*BG); ctx.paint()
    g = cairo.RadialGradient(W / 2, 700, 50, W / 2, 700, 1100)
    g.add_color_stop_rgba(0, 0.09, 0.12, 0.21, 1); g.add_color_stop_rgba(1, 0.02, 0.03, 0.06, 1)
    ctx.set_source(g); ctx.paint()
    return surf
def draw_legend(ctx, alpha):
    if alpha <= 0.005: return
    items = [(C_A, "α", "emissione di una particella alfa (nucleo di elio-4)"),
             (C_B, "β⁻", "un neutrone si trasforma in protone: emessi un elettrone e un antineutrino"),
             (C_G, "γ", "il nucleo eccitato (*) si diseccita emettendo un fotone gamma")]
    ly = 1472                    # ultima riga a 1538: subito sopra il tasto Segui dei Reels (y 1560)
    font(ctx, 21, False)
    wmax = max(text_w(ctx, b) for _, _, b in items) + 46
    lx = W / 2 - wmax / 2
    for i, (col, a, b) in enumerate(items):
        yy = ly + i * 33
        ctx.set_source_rgba(*col, alpha); ctx.arc(lx + 6, yy - 7, 6, 0, 2 * math.pi); ctx.fill()
        font(ctx, 21, True); ctx.set_source_rgba(*col, alpha); ctx.move_to(lx + 19, yy); ctx.show_text(a)
        font(ctx, 21, False); ctx.set_source_rgba(1, 1, 1, 0.62 * alpha); ctx.move_to(lx + 46, yy); ctx.show_text(b)

STATIC = None

# ---------------- fotogramma
def draw(ctx, t):
    k, since = state(t)
    cur = CHAIN[k]; d = cur[4]; col = dcol(d)
    shake = 7 * (1 - since / 0.3) ** 2 if (d == "a" and since < 0.3) else 0.0
    ctx.save(); ctx.translate(shake * math.sin(t * 97), shake * math.cos(t * 83))
    ctx.set_source_surface(STATIC, 0, 0); ctx.paint()
    if k > 0 and since < 0.5:
        glow(ctx, W / 2, 560, 760, col, 0.18 * (1 - since / 0.5) ** 2)
    stable = t >= T_STABLE
    st_u = eout((t - T_STABLE) / 0.45) if stable else 0.0
    if not COVER:
        draw_segre(ctx, t, k, since, st_u)
        draw_legend(ctx, clamp((t - TZ0 - TZD * 0.6) / 0.4))
        draw_info(ctx, t, k, since, st_u)
    draw_nucleus(ctx, t, k, since)
    if not COVER: draw_card(ctx, t, k, since, st_u)
    ctx.restore()

def draw_segre(ctx, t, k, since, st_u):
    v = view(t)
    cN, cZ, cell = v
    zoomed = smooth((t - TZ0) / TZD)
    bx, by, bw, bh = box(t)
    ctx.save()
    ctx.rectangle(bx - 2, by - 2, bw + 4, bh + 4); ctx.clip()
    # tutti i nuclidi conosciuti: stabili più chiari
    gap = max(0.6, cell * 0.12); rad = min(3.5, cell * 0.12)
    hw = bw / 2 / cell + 1; hh = bh / 2 / cell + 1
    for Z, N, st in NUCS:
        if abs(N - cN) > hw or abs(Z - cZ) > hh: continue
        x, y = cell_c_v(Z, N, v)
        s = cell - gap
        if rad > 0.8: rrect(ctx, x - s / 2, y - s / 2, s, s, rad)
        else: ctx.rectangle(x - s / 2, y - s / 2, s, s)
        ctx.set_source_rgba(1, 1, 1, 0.10 * (1 - 0.35 * zoomed) if not st else 0.40 - 0.14 * zoomed)
        ctx.fill()
    # percorso della catena
    lw = max(1.2, cell * 0.09)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(1, k + 1):
        a0, a1 = CHAIN[i - 1], CHAIN[i]
        if a1[4] == "g": continue
        x0, y0 = cell_c_v(a0[1], a0[2] - a0[1], v); x1, y1 = cell_c_v(a1[1], a1[2] - a1[1], v)
        u = eout((t - HITS[i - 1]) / 0.22)
        ctx.set_source_rgba(*dcol(a1[4]), 0.85 if i == k else 0.5); ctx.set_line_width(lw)
        ctx.move_to(x0, y0); ctx.line_to(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); ctx.stroke()
    seen = {}
    for i in range(0, k + 1):
        Z, A, dd = CHAIN[i][1], CHAIN[i][2], CHAIN[i][4]
        if dd != "g": seen[(Z, A - Z)] = (i, dd)
    cur = (CHAIN[k][1], CHAIN[k][2] - CHAIN[k][1])
    for (Z, N), (i, dd) in seen.items():
        x, y = cell_c_v(Z, N, v)
        c = dcol(dd)
        s = cell - gap
        if (Z, N) == cur:
            pulse = 1 + 0.4 * (1 - eout(since / 0.3)) if (k > 0 and CHAIN[k][4] != "g") else 1.0
            cc = mix(c, C_S, st_u) if k == NSTEP else c
            glow(ctx, x, y, max(16, cell * 1.6), cc, 0.5)
            if k == NSTEP and st_u > 0: glow(ctx, x, y, cell * 3.2, C_S, 0.35 * st_u)
            ss = max(s * pulse, 5)
            rrect(ctx, x - ss / 2, y - ss / 2, ss, ss, min(4, ss * 0.2))
            ctx.set_source_rgba(*cc, 1); ctx.fill_preserve()
            ctx.set_source_rgba(1, 1, 1, 0.9); ctx.set_line_width(max(1, cell * 0.07)); ctx.stroke()
            if zoomed < 0.5:      # nella vista intera un anello indica dov'è
                ctx.set_source_rgba(*cc, 0.9 * (1 - 2 * zoomed)); ctx.set_line_width(2)
                ctx.arc(x, y, 15 + 3 * math.sin(t * 6), 0, 2 * math.pi); ctx.stroke()
            if CHAIN[k][4] == "g" and since < 0.7:
                u = since / 0.7
                ctx.set_source_rgba(*C_G, 1 - u); ctx.set_line_width(3)
                ctx.arc(x, y, cell * 0.4 + cell * 1.2 * eout(u), 0, 2 * math.pi); ctx.stroke()
            if CHAIN[k][5]:
                ctx.set_source_rgba(*C_G, 0.5 + 0.5 * math.sin(t * 30)); ctx.set_line_width(2)
                rrect(ctx, x - ss / 2 - 2, y - ss / 2 - 2, ss + 4, ss + 4, 5); ctx.stroke()
        else:
            rrect(ctx, x - s / 2 + 1, y - s / 2 + 1, s - 2, s - 2, min(3, s * 0.2))
            ctx.set_source_rgba(*c, 0.45 if dd else 0.3); ctx.fill()
    ctx.restore()
    # assi
    font(ctx, 17, True); ctx.set_source_rgba(1, 1, 1, 0.34)
    lab = "neutroni (N) →"
    ctx.move_to(bx + bw - text_w(ctx, lab), by + bh + 26); ctx.show_text(lab)
    ctx.save(); ctx.translate(bx - 8, by + bh); ctx.rotate(-math.pi / 2)
    ctx.move_to(0, 0); ctx.show_text("protoni (Z) →"); ctx.restore()

def nucleus_view(t, k, since):
    """posizioni proiettate; dopo un alfa il nucleo si ricompatta in 0,3 s"""
    al, isp, pos = STATES[k]
    prev = STATES[k - 1][2] if (k > 0 and since < 0.3) else None
    u = eout(since / 0.3) if prev else 1
    ang = rot_angle(t)
    out = []
    for i in al:
        p = pos[i]
        if prev: q = prev[i]; p = tuple(q[j] + (p[j] - q[j]) * u for j in range(3))
        v = to_view(p, ang)
        out.append((v[2], i, isp[i], v))
    out.sort()
    return out

def draw_nucleus(ctx, t, k, since):
    d = CHAIN[k][4]; ex = CHAIN[k][5]
    bph = (t % BEAT) / BEAT
    beat_on = T0 - 0.01 <= t < T_STABLE
    pul = 1 + (0.012 * (1 - bph) ** 3 if beat_on else 0)
    if k > 0: pul *= 1 + 0.035 * math.exp(-since * 10) * math.cos(since * 32)
    jit = 0
    if ex: jit = 0.9
    glow(ctx, NCX, NCY, 340, (0.5, 0.58, 0.8), 0.07)
    if ex: glow(ctx, NCX, NCY, 300, C_G, 0.18 + 0.08 * math.sin(t * 30))
    if k > 0 and since < 0.45: glow(ctx, NCX, NCY, 420, dcol(d), 0.45 * (1 - since / 0.45))
    view = nucleus_view(t, k, since)
    zs = [v[0] for v in view]; zmin, zmax = min(zs), max(zs)
    flip = EVENTS[k - 1].get("flip") if (k > 0 and d == "b") else None
    for z, i, p, v in view:
        x, y, s = project((v[0] * pul, v[1] * pul, v[2] * pul))
        if jit:
            x += jit * math.sin(t * 53 + i * 1.7); y += jit * math.cos(t * 47 + i * 2.3)
        rr = math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2) + 1e-6
        lam = (-0.45 * v[0] - 0.55 * v[1] + 0.7 * v[2]) / rr        # luce dall'alto a sinistra
        depth = (z - zmin) / (zmax - zmin + 1e-6)
        shade = clamp(0.5 * (1 - depth) ** 1.3 + 0.32 * (1 - (lam + 1) / 2))
        rim = clamp((0.55 * v[0] + 0.3 * v[1] - 0.2 * v[2]) / rr) * clamp(1 - abs(v[2]) / rr * 1.4)
        c = C_P if p else C_N
        if flip == i and since < 0.12: c = C_N            # un attimo ancora neutrone
        ball(ctx, x, y, 0.5 * UNIT * s * 1.06, c, 1.0, shade, rim)
        if flip == i and since < 0.7:
            glow(ctx, x, y, 60, C_B, 0.9 * (1 - since / 0.7))
    if k == 0 or since > 1.0: return
    ev = EVENTS[k - 1]
    dx, dy = ev["dir"]
    if d == "a":
        # i 4 nucleoni veri escono insieme
        hang = rot_angle(HITS[k - 1]); pp = STATES[k - 1][2]
        P0 = [project(to_view(pp[i], hang))[:2] for i, _ in ev["group"]]
        gx0 = sum(p[0] for p in P0) / 4; gy0 = sum(p[1] for p in P0) / 4
        dist = 470 * eout((since - 0.05) / 0.8)
        a = 1 - clamp((since - 0.65) / 0.3)
        gx, gy = gx0 + dx * dist, gy0 + dy * dist
        conv = eout(since / 0.18)
        r = 0.5 * UNIT * 1.05
        offs = [(-0.5, -0.45), (0.5, 0.45), (0.5, -0.45), (-0.5, 0.45)]
        glow(ctx, gx, gy, 75, C_A, 0.55 * a)
        for j in range(1, 6):
            dd = dist - 22 * j
            if dd <= 0: break
            glow(ctx, gx0 + dx * dd, gy0 + dy * dd, 28 - 3 * j, C_A, 0.2 * a * (1 - j / 6))
        rot = since * 7
        for (i, p), (px0, py0), (ox, oy) in zip(ev["group"], P0, offs):
            ox *= r * 1.9; oy *= r * 1.9
            rx = ox * math.cos(rot) - oy * math.sin(rot); ry = ox * math.sin(rot) + oy * math.cos(rot)
            x = px0 + (gx + rx - px0) * conv; y = py0 + (gy + ry - py0) * conv
            ball(ctx, x, y, r, C_P if p else C_N, a)
        font(ctx, 36, True); text_c(ctx, "α", gx, gy - 42, C_A, a * clamp(since / 0.15))
    elif d == "b":
        view = {i: v for _, i, _, v in nucleus_view(HITS[k - 1], k, 0)}
        x0, y0, _ = project(view[ev["flip"]])
        dist = 620 * eout(since / 0.6)
        a = 1 - clamp((since - 0.45) / 0.35)
        px, py = x0 + dx * dist, y0 + dy * dist
        tail = max(0, dist - 170)
        lg = cairo.LinearGradient(x0 + dx * tail, y0 + dy * tail, px, py)
        lg.add_color_stop_rgba(0, *C_B, 0); lg.add_color_stop_rgba(1, *C_B, 0.85 * a)
        ctx.set_source(lg); ctx.set_line_width(4); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(x0 + dx * tail, y0 + dy * tail); ctx.line_to(px, py); ctx.stroke()
        glow(ctx, px, py, 55, C_B, 0.8 * a)
        ball(ctx, px, py, 9, mix(C_B, WHITE, 0.3), a)
        font(ctx, 32, True); text_c(ctx, "e⁻", px, py - 30, C_B, a)
    else:
        # gamma: onda che parte dal nucleo
        dist = 150 + 560 * eout(since / 0.55)
        a = 1 - clamp((since - 0.4) / 0.35)
        start = 150; tail = max(start, dist - 260)
        if dist > start:
            nx, ny = -dy, dx
            ctx.set_line_width(4); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            npts = 60
            for j in range(npts):
                s0 = tail + (dist - tail) * j / npts; s1 = tail + (dist - tail) * (j + 1) / npts
                amp = 11
                def P(s): w = amp * math.sin(s * 0.16 - since * 40); return NCX + dx * s + nx * w, NCY + dy * s + ny * w
                ctx.set_source_rgba(*C_G, a * (j + 1) / npts)
                x0, y0 = P(s0); x1, y1 = P(s1)
                ctx.move_to(x0, y0); ctx.line_to(x1, y1); ctx.stroke()
            glow(ctx, NCX + dx * dist, NCY + dy * dist, 60, C_G, 0.7 * a)
            font(ctx, 36, True); text_c(ctx, "γ", NCX + dx * dist, NCY + dy * dist - 36, C_G, a)

T12 = [  # uno per nuclide di CHAIN, stesso ordine
"4,47 miliardi di anni", "24,1 giorni", "< 1 µs", "1,16 minuti", "245.500 anni", "75.400 anni",
       "1600 anni", "< 1 µs", "3,82 giorni", "3,10 minuti", "27,1 minuti", "< 1 µs", "19,7 minuti", "< 1 µs",
       "163 microsecondi", "22,2 anni", "< 1 µs", "5,01 giorni", "138,4 giorni", None]
def draw_info(ctx, t, k, since, st_u):
    bx, by, bw, bh = box(t)
    y = by - 30
    fade = clamp(since / 0.05) if k > 0 else 1.0
    if k == NSTEP:
        font(ctx, 26, True); text_c(ctx, "Nuclide stabile", W / 2, y, C_S, fade * max(0.75, st_u))
        return
    nd = CHAIN[k + 1][4]
    lab = {"a": "α", "b": "β⁻", "g": "γ"}[nd]
    parts = [("T", 26, True, WHITE, 0.92, 0), ("1/2", 16, True, WHITE, 0.92, 6),
             (("  " if T12[k].startswith("<") else "  =  ") + T12[k], 26, False, WHITE, 0.92, 0), ("        Decadimento ", 26, False, WHITE, 0.75, 0),
             (lab, 26, True, dcol(nd), 1.0, 0)]
    wtot = 0
    for txt, sz, bd, c, a, dy in parts:
        font(ctx, sz, bd); wtot += text_w(ctx, txt)
    x = W / 2 - wtot / 2
    for txt, sz, bd, c, a, dy in parts:
        font(ctx, sz, bd); ctx.set_source_rgba(*c, a * fade); ctx.move_to(x, y + dy); ctx.show_text(txt)
        x += text_w(ctx, txt)

def draw_card(ctx, t, k, since, st_u):
    sym, Z, A, name, d, ex = CHAIN[k]
    col = dcol(d)
    pop = eback(since / 0.25) if k > 0 else 1.0
    fade = clamp(since / 0.05) if k > 0 else 1.0
    # intestazione fissa, piccola
    font(ctx, 23, True)
    lab = "CATENA DI DECADIMENTO  U-238"
    ctx.save(); ctx.set_source_rgba(1, 1, 1, 0.55)
    w = sum(text_w(ctx, ch) + 3 for ch in lab) - 3
    x = W / 2 - w / 2
    for ch in lab:
        ctx.move_to(x, 300); ctx.show_text(ch); x += text_w(ctx, ch) + 3
    ctx.restore()
    # notazione nucleare
    ctx.save(); ctx.translate(W / 2, 455)
    s = 0.85 + 0.15 * pop if d != "g" else 1.0
    ctx.scale(s, s)
    font(ctx, 108, True, "Inter Display Black"); ws = text_w(ctx, sym)
    font(ctx, 38, True); wa = text_w(ctx, str(A)); wz = text_w(ctx, str(Z)); wl = max(wa, wz)
    font(ctx, 54, True, "Inter Display Black"); wst = text_w(ctx, "*")
    total = wl + 7 + ws + wst + 3
    x0 = -total / 2
    ccol = mix(WHITE, C_S, st_u) if k == NSTEP else WHITE
    glow(ctx, 0, -35, 170, col if k > 0 else (0.5, 0.6, 1.0), 0.12 + (0.2 * (1 - clamp(since / 0.45)) if k > 0 else 0))
    if k == NSTEP and st_u > 0: glow(ctx, 0, -35, 220, C_S, 0.3 * st_u)
    a_main = fade if d != "g" else 1.0
    ctx.set_source_rgba(*ccol, a_main)
    font(ctx, 108, True, "Inter Display Black"); ctx.move_to(x0 + wl + 7, 0); ctx.show_text(sym)
    prev = CHAIN[k - 1] if k > 0 else CHAIN[k]
    hl = 1 - clamp((since - 0.35) / 0.35) if k > 0 else 0
    font(ctx, 38, True)
    base = (0.85, 0.88, 0.95)
    ctx.set_source_rgba(*(mix(base, col, hl) if prev[2] != A else base), a_main)
    ctx.move_to(x0 + wl - wa, -61); ctx.show_text(str(A))
    ctx.set_source_rgba(*(mix(base, col, hl) if prev[1] != Z else base), a_main)
    ctx.move_to(x0 + wl - wz, 12); ctx.show_text(str(Z))
    font(ctx, 54, True, "Inter Display Black")
    sx = x0 + wl + 7 + ws + 3
    if ex:
        ctx.set_source_rgba(*C_G, fade * (0.75 + 0.25 * math.sin(t * 20)))
        ctx.move_to(sx, -42); ctx.show_text("*")
    elif d == "g" and since < 0.35:
        u = since / 0.35
        ctx.set_source_rgba(*C_G, 1 - u); ctx.move_to(sx + 45 * u, -42 - 30 * u); ctx.show_text("*")
    ctx.restore()
    nm = name + ("*" if ex else "")
    font(ctx, 32, True, "Inter Display Black")
    text_c(ctx, nm, W / 2, 515, mix(WHITE, C_S, st_u) if k == NSTEP else WHITE, a_main * 0.95)
    if st_u > 0:
        sc = 0.6 + 0.4 * eback((t - T_STABLE) / 0.3)
        ctx.save(); ctx.translate(W / 2, 578); ctx.scale(sc, sc)
        font(ctx, 28, True, "Inter Display Black"); lab = "STABILE"; w = text_w(ctx, lab)
        glow(ctx, 0, -10, 150, C_S, 0.3 * st_u)
        rrect(ctx, -w / 2 - 18, -33, w + 36, 44, 22)
        ctx.set_source_rgba(*C_S, st_u); ctx.set_line_width(2.5); ctx.stroke()
        ctx.move_to(-w / 2, 0); ctx.show_text(lab)
        ctx.restore()

def frame_surface(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf); draw(ctx, t); return surf

def main():
    global STATIC
    mode = sys.argv[1]
    if mode == "times":
        json.dump({"bpm": BPM, "t0": T0, "step": STEP, "dur": DUR, "t_stable": T_STABLE,
                   "hits": [{"t": h, "d": CHAIN[i + 1][4], "side": EVENTS[i]["side"]} for i, h in enumerate(HITS)]},
                  open("times.json", "w"), indent=1)
        print(f"{NSTEP} passaggi, durata {DUR:.3f} s, ultimo {T_LAST:.3f}, stabile {T_STABLE:.3f}")
        return
    STATIC = static_layer()
    if mode == "still":
        os.makedirs("stills", exist_ok=True)
        for s in sys.argv[2:]:
            frame_surface(float(s)).write_to_png(f"stills/f_{float(s):06.2f}.png")
    else:
        f0, f1, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        tmp = out[:-4] + ".tmp.mp4"
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
                              "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                              "-crf", "18", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
        for f in range(f0, f1):
            p.stdin.write(bytes(frame_surface(min(f / FPS, T_END_HOLD)).get_data()))
        p.stdin.close()
        if p.wait() == 0: os.replace(tmp, out)
        else: sys.exit(1)

if __name__ == "__main__":
    main()
