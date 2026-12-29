# Sostituisce tratti di un video fotogramma per fotogramma. Uso: python3 ricuci.py base.mp4 uscita.mp4 375:h1.mp4 797:h2.mp4 ...
import cv2, sys, subprocess
b, o = sys.argv[1:3]; S = {}
for a in sys.argv[3:]:
    n, f = a.split(':'); n = int(n); c = cv2.VideoCapture(f)
    while True:
        k, x = c.read()
        if not k: break
        S[n] = cv2.imencode('.png', x, [cv2.IMWRITE_PNG_COMPRESSION, 1])[1]; n += 1
c = cv2.VideoCapture(b); W, H = int(c.get(3)), int(c.get(4)); e = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', o], stdin=subprocess.PIPE); n = 0
while True:
    k, x = c.read()
    if not k: break
    e.stdin.write((cv2.imdecode(S[n], 1) if n in S else x).tobytes()); n += 1
e.stdin.close(); e.wait(); print(n, 'fotogrammi,', len(S), 'sostituiti')
