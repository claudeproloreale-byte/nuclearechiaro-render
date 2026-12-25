# Il fusto di Poly Haven ha il simbolo «esplosivo»: qui diventa il trifoglio della radioattività (triangolo giallo, trifoglio nero).
# Già applicato a dati/ph/Barrel_01/textures/Barrel_01_explosive_diff_1k.jpg. Uso: python3 fusti_simbolo.py originale.jpg nuova.jpg
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
K = 4; im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; r = np.random.default_rng(3)
strato, mask = Image.new('RGB', (W * K, H * K), (232, 190, 28)), Image.new('L', (W * K, H * K), 0); d, m = ImageDraw.Draw(strato), ImageDraw.Draw(mask)
for tri in ([(202, 84), (203, 187.5), (308, 135)], [(204, 556), (206, 660), (311, 607.5)]):   # la punta (alto del fusto) è verso +x
    m.polygon([(x * K, y * K) for x, y in tri], fill=255); cx, cy, R = tri[0][0] + 34, (tri[0][1] + tri[1][1]) / 2, 27
    c = lambda q: [(cx - q) * K, (cy - q) * K, (cx + q) * K, (cy + q) * K]
    for a in (180, 60, 300): d.pieslice(c(R), a - 30, a + 30, fill=(16, 14, 12))   # una pala in basso (−x), due in alto
    d.ellipse(c(R * 0.30), fill=(232, 190, 28)); d.ellipse(c(R * 0.20), fill=(16, 14, 12))
strato, mask = strato.resize((W, H), Image.LANCZOS), mask.resize((W, H), Image.LANCZOS)
n = np.asarray(Image.fromarray((r.random((H // 6, W // 6)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1)), float) / 255
usura = np.clip(0.72 + 0.45 * n, 0, 1)[..., None]; a = np.asarray(mask, float)[..., None] / 255
Image.fromarray(np.clip(np.asarray(im, float) * (1 - a) + np.asarray(strato, float) * usura * a, 0, 255).astype(np.uint8)).save(sys.argv[2], quality=93)
