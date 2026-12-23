# sezioni di una testa in stile risonanza pesata in T1, disegnate al calcolatore (non è un esame vero): atlante 6×4 da 256 px,
# più lo «spazio k» vero (trasformata di Fourier) della sezione centrale e la ricostruzione con sempre più righe.
import numpy as np, cv2
from scipy.ndimage import gaussian_filter, distance_transform_edt as edt, map_coordinates
r = np.random.default_rng(11); S = 256; NZ = 24
def rumore(shape, sig, s): x = gaussian_filter(np.random.default_rng(s).standard_normal(shape), sig, mode='wrap'); return x / x.std()
zz = np.linspace(-0.62, 0.86, NZ); y, x = np.mgrid[0:S, 0:S]; X = (x - S / 2) / (S / 2); Y = (y - S / 2) / (S / 2)
Nz = 60; A = rumore((Nz, S, S), (2.6, 7.5, 7.5), 1); A2 = rumore((Nz, S, S), (2.0, 5, 5), 2); Wx = rumore((Nz, S, S), (3, 14, 14), 3); Wy = rumore((Nz, S, S), (3, 14, 14), 4); T = rumore((Nz, S, S), (1, 1.6, 1.6), 5)
out = []
for i, z in enumerate(zz):
    k = 8 + i * (Nz - 16) / NZ; k0 = int(k); fz = k - k0; L = lambda V: V[k0] * (1 - fz) + V[k0 + 1] * fz
    R = np.sqrt(max(0.02, 1 - (z / 1.0) ** 2)); rx, ry = 0.60 * R ** 0.8 + 0.06, 0.76 * R ** 0.8 + 0.06
    a = L(A); wx, wy = L(Wx) * 3.5, L(Wy) * 3.5; w = lambda V: map_coordinates(V, [y + wy, x + wx], order=1, mode='wrap')
    ang = np.arctan2(Y, X); form = 1 + 0.025 * np.cos(2 * ang) + 0.03 * np.sin(ang) + 0.012 * L(Wx) * 0.4
    e = np.hypot(X / rx, (Y + 0.01) / ry) / form
    px = (rx + ry) / 2 * S / 2
    dist = (1 - e) * px                               # pixel dentro il cervello (>0)
    brain = dist > 0
    solchi = (np.abs(w(a)) < 0.10 + 0.10 * np.clip(1 - dist / 14, 0, 1)) | ((np.abs(w(L(A2))) < 0.09) & (dist < 17))
    prof = 25 + 7 * L(Wy); solchi &= (dist < prof) & brain
    med = np.abs(X + 0.006 * L(Wx)) < 0.011 + 0.006 * (np.abs(Y) > 0.42); med &= (np.abs(Y) > 0.33) | (z > 0.42); solchi |= med & brain
    # ventricoli laterali a farfalla, terzo ventricolo
    vent = np.zeros_like(brain); vk = np.exp(-((z - 0.12) / 0.26) ** 2)
    for sd in (-1, 1):
        xx = X * sd
        for (cx, cy, ax_, ay_, rot) in [(0.085, -0.17, 0.055, 0.15, 0.32), (0.13, 0.20, 0.05, 0.16, -0.42), (0.07, 0.0, 0.035, 0.12, 0.05)]:
            u, v_ = xx - cx, Y - cy; c, s = np.cos(rot), np.sin(rot); vent |= ((c * u + s * v_) / (ax_ * vk + 1e-3)) ** 2 + ((-s * u + c * v_) / (ay_ * vk + 1e-3)) ** 2 < 1
    vent |= (np.abs(X) < 0.014) & (np.abs(Y - 0.03) < 0.09) & (abs(z - 0.02) < 0.16); vent &= vk > 0.25
    csf = solchi | vent; d1 = edt(~(solchi | ~brain)); gm = brain & ~csf & (d1 < 4.6 + 0.8 * L(A2))
    nuc = np.zeros_like(brain); nk = np.exp(-((z + 0.0) / 0.2) ** 2)
    if nk > 0.25:
        for sd in (-1, 1):
            xx = X * sd
            for (cx, cy, ax_, ay_, rot) in [(0.105, 0.07, 0.065, 0.10, 0.45), (0.225, -0.05, 0.04, 0.13, -0.28), (0.12, -0.20, 0.03, 0.055, 0.3)]:
                u, v_ = xx - cx, Y - cy; c, s = np.cos(rot), np.sin(rot); nuc |= ((c * u + s * v_) / ax_) ** 2 + ((-s * u + c * v_) / ay_) ** 2 < nk
    I = np.zeros((S, S)); I[brain] = 0.80; I[nuc & brain] = 0.60; I[gm] = 0.50; I[csf & brain] = 0.10
    osso = (dist <= -3) & (dist > -12); cuoio = (dist <= -12) & (dist > -21 - 2 * np.clip(L(Wx), -1, 1)); dip = (dist <= -6) & (dist > -9)
    I[(dist <= 0) & (dist > -3)] = 0.12; I[osso] = 0.07; I[dip] = 0.30; I[cuoio] = 0.92
    I = gaussian_filter(I, 0.8); I *= 1 + 0.035 * L(T); I *= 1.02 + 0.10 * (e - 0.5) * (e < 1.3)
    I += np.abs(np.random.default_rng(i).normal(0, 0.018, I.shape)); out.append(np.clip(I, 0, 1))
V = np.array(out); at = np.zeros((S * 4, S * 6))
for i in range(NZ): at[i // 6 * S:(i // 6 + 1) * S, i % 6 * S:(i % 6 + 1) * S] = V[i]
cv2.imwrite('../video/dati/fette.png', (at ** 0.95 * 255).astype(np.uint8))
C = V[13]; K = np.fft.fftshift(np.fft.fft2(C)); m = np.log1p(np.abs(K) * 1.2); m = m / m.max(); ric = []
for n in (1, 2, 4, 7, 12, 20, 34, 60, 128): M = np.zeros(S); M[S // 2 - n:S // 2 + n] = 1; ric.append(np.clip(np.abs(np.fft.ifft2(np.fft.ifftshift(K * M[:, None]))), 0, 1))
at2 = np.zeros((S * 2, S * 5)); 
for i, q in enumerate([np.clip(m * 1.15 - 0.1, 0, 1)] + ric): at2[i // 5 * S:(i // 5 + 1) * S, i % 5 * S:(i % 5 + 1) * S] = q
cv2.imwrite('../video/dati/spaziok.png', (at2 * 255).astype(np.uint8))
