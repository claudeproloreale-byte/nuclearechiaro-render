# Copertine della puntata 13 (copia di make_cover12.py) (da make_cover10.py): sfondo = fotogramma a piena risoluzione con ?cover=1 (senza schede né titolo),
# titolo «CHERNOBYL» nello stile del canale (Poppins grassetto, contorno blu scuro e ombra), nella fascia visibile anche nella
# griglia 3:4 del profilo (da 240 a 1680 px). Variante con FONT=serif: carattere con grazie del titolo del video.
# uso: python3 make_cover12.py sfondo.jpg copertina.jpg Y0 [riga piccola sopra]
# v2 (scelta dell'autore): titolo su due righe, «CHERNOBYL» bianca e «L'INCIDENTE» gialla (TITOLO2=1)
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out, y0, *sopra = sys.argv[1:]
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
F = os.path.join(D, 'LiberationSerif-Bold.ttf' if os.environ.get('FONT') == 'serif' else 'Poppins-Bold.ttf')
NAVY, YEL, WHITE = (12, 28, 74), (255, 210, 58), (255, 255, 255)
im = Image.open(src).convert('RGB'); W, H = im.size
im = ImageEnhance.Contrast(im).enhance(1.08); d = ImageDraw.Draw(im)
def line(txt, y, size, fill, stroke):
    f = ImageFont.truetype(F, size)
    while d.textlength(txt, font=f) > W - 120: size -= 4; f = ImageFont.truetype(F, size)
    w = d.textlength(txt, font=f)
    d.text(((W - w) / 2 + 6, y + 9), txt, font=f, fill=NAVY, stroke_width=stroke, stroke_fill=NAVY)   # ombra
    d.text(((W - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=NAVY)
    return size
y = int(y0)
if sopra: s = line(sopra[0], y, 96, WHITE, 10); y += int(s * 1.25)
if os.environ.get('TITOLO2'):
    s = line('CHERNOBYL', y, 190, WHITE, 17); y += int(s * 1.15); line(os.environ.get('RIGA2', "CONSEGUENZE"), y, int(os.environ.get('SIZE2', 225)), YEL, 14)
else: line('CHERNOBYL', y, 230, YEL, 16)
im.save(out, quality=94)
