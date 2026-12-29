# Puntata 22 — MONTAGGIO: mette i filmati dei politici sopra il video 3D muto. Uso: python3 monta.py entrata.mp4 uscita.mp4 (metà o piena risoluzione)
# Ogni filmato sta in un riquadro con bordo sottile; sotto, nome, partito, occasione e data. Ritagli scelti per non mostrare a metà i sottotitoli già impressi.
import cv2, json, sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, '../audio'); from testo22 import CLIP
C = json.load(open('../audio/battute.json'))['C']; src, out = sys.argv[1:3]
RIT = {'c1': (0.295, 0.072, 0.385, 0.66), 'c2': (0.0, 0.02, 1.0, 0.555), 'c3': (0.0, 0.03, 1.0, 0.68), 'c4': (0.235, 0.0, 0.5625, 1.0), 'c5': (0.0, 0.07, 1.0, 0.575)}   # x, y, w, h in frazioni
cap = cv2.VideoCapture(src); W, H = int(cap.get(3)), int(cap.get(4)); k = W/1080; FPS = 30
CW, CH, X0, Y0, BD, R = [int(round(v*k)) for v in (912, 940, 84, 236, 8, 34)]; TH = int(round(204*k)); TW = CW
def maschera(w, h, r): m = Image.new('L', (w*3, h*3), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w*3 - 1, h*3 - 1), r*3, fill=255); return np.array(m.resize((w, h), Image.LANCZOS))
F = lambda s, w=600: ImageFont.truetype(f'fonts/Poppins-{"Bold" if w > 500 else w}.ttf', max(6, int(round(s*k*2))))
def targa(nome, part, dove):
    im = Image.new('RGB', (TW*2, TH*2), (12, 28, 74)); d = ImageDraw.Draw(im); q = int(44*k*2)
    d.text((q, 72*k*2), nome, font=F(58), fill=(255, 255, 255), anchor='lm'); d.text((q, 144*k*2), dove, font=F(36, 400), fill=(200, 214, 240), anchor='lm')
    l = Image.open(f'../loghi/{part}.png').resize((int(172*k*2),)*2, Image.LANCZOS); im.paste(l, (TW*2 - int(200*k*2), (TH*2 - l.height)//2), l)
    return np.array(im.resize((TW, TH), Image.LANCZOS))
def leggi(f, a, b, r):
    v = cv2.VideoCapture('../clip/' + f); w, h = int(v.get(3)), int(v.get(4)); v.release(); cw, ch, cx, cy = int(w*r[2])//2*2, int(h*r[3])//2*2, int(w*r[0]), int(h*r[1]); s = max(CW/cw, CH/ch); sw, sh = int(np.ceil(cw*s/2)*2), int(np.ceil(ch*s/2)*2)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', '../clip/' + f, '-t', str(b - a), '-vf', f'fps={FPS},crop={cw}:{ch}:{cx}:{cy},scale={sw}:{sh}:flags=lanczos,crop={CW}:{CH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(p, np.uint8).reshape(-1, CH, CW, 3)
# loghi dei partiti a 0:08 (file dell'autore): stesse posizioni e stesso rimbalzo delle pillole di grafiche.js, che coprono
PAR = json.load(open('../audio/parole.json')); tp = lambda w: [p for p in PAR if p[0] == 'b2' and p[1] == w][0][2] - 0.05
def tondo(n, D):
    e = 4; m = int(D*1.16); im = Image.new('RGBA', (m*2, m*2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = m; R1 = D + 9*k*2; sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).ellipse((c - R1, c - R1 + 14*k*2, c + R1, c + R1 + 14*k*2), fill=120); sh = sh.filter(ImageFilter.GaussianBlur(12*k*2)); im.paste((6, 14, 44, 255), (0, 0), sh); im.putalpha(sh); w = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(w).ellipse((c - R1, c - R1, c + R1, c + R1), fill=(255, 255, 255, 255)); im.alpha_composite(w); l = Image.open(f'../loghi/{n}.png').resize((int(D*2),)*2, Image.LANCZOS); im.alpha_composite(l, (int(c - D), int(c - D))); return im
LOG = [(tondo(n, 270*k), (540 + (i - 1)*305)*k, 790*k, tp(w)) for i, (n, w) in enumerate((('PD', 'PD'), ('M5S', '5'), ('AVS', 'AVS')))]; FL = C['c1'][0] - 0.05
def bo(x): x = min(1, max(0, x)); c = 1.9; return 1 + (c + 1)*(x - 1)**3 + c*(x - 1)**2
TOT = CH + TH; mask = maschera(CW + 2*BD, TOT + 2*BD, R + BD); inn = maschera(CW, TOT, R)
S = {c[0]: (C[c[0]], leggi(c[2], c[3], c[4], RIT[c[0]]), targa(c[6], c[7], c[8])) for c in CLIP}
sm = lambda x: (lambda u: u*u*(3 - 2*u))(min(1, max(0, x))); back = lambda x: 1 + 2.2*(min(1, max(0, x)) - 1)**3 + 1.2*(min(1, max(0, x)) - 1)**2
enc = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
solo = [float(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None; n = 0; TI, TO = 0.34, 0.26
omb = cv2.GaussianBlur(cv2.copyMakeBorder(mask, 40, 40, 40, 40, cv2.BORDER_CONSTANT), (0, 0), 14*k*1.5)
while True:
    ok, fr = cap.read()
    if not ok: break
    t = n/FPS; n += 1; fr = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    if LOG[0][3] <= t < FL:
        I = Image.fromarray(fr).convert('RGBA')
        for L, x, y, a in LOG:
            z = min(1.2, bo((t - a)/0.32))*(1 - sm((t - FL + 0.22)/0.22)) if t >= a else 0
            if z > 0.03: q = L.resize((max(2, int(L.width*z/2)),)*2, Image.LANCZOS); I.alpha_composite(q, (int(round(x - q.width/2)), int(round(y - q.height/2))))
        fr = np.array(I.convert('RGB'))
    for (a, b), V, T in S.values():
        if not (a - 0.24 <= t < b + TO): continue
        z = 0.9 + 0.1*sm((t - a + 0.24)/TI); al = min(1, (t - a + 0.24)/0.24)*(1 if t < b else 1 - sm((t - b)/TO)); z = 0.6 + 0.4*z
        v = V[min(len(V) - 1, max(0, int(round((t - a)*FPS))))]; box = np.vstack([v, T]); card = np.full((TOT + 2*BD, CW + 2*BD, 3), 255, np.uint8); m = inn[..., None]/255.0; card[BD:-BD, BD:-BD] = (box*m + 255*(1 - m)).astype(np.uint8)
        cx, cy = X0 + CW/2, Y0 + TOT/2; h, w = card.shape[:2]; M = np.float32([[z, 0, cx - z*w/2], [0, z, cy - z*h/2]]); Mo = np.float32([[z, 0, cx - z*(w/2 + 40)], [0, z, cy - z*(h/2 + 40) + 14*k]])
        o = cv2.warpAffine(omb, Mo, (W, H), flags=cv2.INTER_LINEAR)*(0.45*al/255); fr = (fr*(1 - o[..., None])).astype(np.uint8)
        c = cv2.warpAffine(card, M, (W, H), flags=cv2.INTER_LINEAR if z < 0.999 else cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE); q = cv2.warpAffine(mask, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]*(al/255); fr = (fr*(1 - q) + c*q).astype(np.uint8)
    enc.stdin.write(fr.tobytes())
enc.stdin.close(); sys.exit(enc.wait())
