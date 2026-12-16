# Copertina della puntata 15: sfondo (fotogramma in modalità COVER=1 di render15.py: solo il nucleo grande con
# la particella alfa che esce) + titolo nello stile del canale (da make_cover10.py: righe bianche, ultima gialla,
# Poppins grassetto con contorno blu scuro e ombra), dentro la fascia 240-1680 px della griglia del profilo.
# uso: python3 make_cover15.py sfondo.png copertina.jpg "RIGA 1" "RIGA 2" ...
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out, *lines = sys.argv[1:]
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'Poppins-Bold.ttf')
NAVY, YEL, WHITE = (12, 28, 74), (255, 210, 58), (255, 255, 255)
im = Image.open(src).convert('RGB'); W, H = im.size; d = ImageDraw.Draw(im)
def line(txt, y, size, fill, stroke):
    f = ImageFont.truetype(F, size)
    while d.textlength(txt, font=f) > W - 140: size -= 4; f = ImageFont.truetype(F, size)
    w = d.textlength(txt, font=f)
    d.text(((W - w) / 2 + 6, y + 9), txt, font=f, fill=NAVY, stroke_width=stroke, stroke_fill=NAVY)
    d.text(((W - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=NAVY)
    return size
ULTIMA = int(os.environ.get('ULTIMA', 210)); y = int(os.environ.get('Y0', 300))
for i, txt in enumerate(lines):
    last = i == len(lines) - 1
    size = line(txt, y, ULTIMA if last else 170, YEL if last else WHITE, 16 if last else 17)
    y += int(size * 1.15)
im.save(out, quality=94)
