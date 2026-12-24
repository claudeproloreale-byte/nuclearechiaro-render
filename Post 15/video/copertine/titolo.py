# Copertine della puntata 15: sfondo reso con ?cover=… + titolo nello stile del canale (Poppins grassetto, prima riga bianca, seconda gialla,
# contorno blu scuro e ombra), nella fascia visibile anche nella griglia 3:4 del profilo (da 240 a 1680 px).
# uso: python3 titolo.py sfondo.jpg uscita.jpg Y0 "RIGA 1" "RIGA 2" [dim1 dim2]
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out, y0, a, b, *dim = sys.argv[1:]; d1, d2 = (int(dim[0]), int(dim[1])) if dim else (190, 200)
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts', 'Poppins-Bold.ttf'); NAVY, YEL, WHITE = (12, 28, 74), (255, 210, 58), (255, 255, 255)
im = ImageEnhance.Contrast(Image.open(src).convert('RGB')).enhance(1.06); W, H = im.size; d = ImageDraw.Draw(im); y = int(y0)
for txt, size, fill in ((a, d1, WHITE), (b, d2, YEL)):
    f = ImageFont.truetype(F, size)
    while d.textlength(txt, font=f) > W - 130: size -= 4; f = ImageFont.truetype(F, size)
    x = (W - d.textlength(txt, font=f)) / 2; d.text((x + 6, y + 9), txt, font=f, fill=NAVY, stroke_width=16, stroke_fill=NAVY); d.text((x, y), txt, font=f, fill=fill, stroke_width=16, stroke_fill=NAVY); y += int(size * 1.13)
im.save(out, quality=95, subsampling=0)
