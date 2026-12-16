# Sostituto minimo di soundfile (non installabile in questo ambiente): WAV float32 con scipy.
import numpy as np
from scipy.io import wavfile
def read(path, dtype='float64'):
    sr, x = wavfile.read(path)
    if x.dtype.kind == 'i': x = x / float(np.iinfo(x.dtype).max)
    return x.astype(dtype), sr
def write(path, x, sr, subtype=None):
    wavfile.write(path, sr, np.asarray(x, dtype=np.float32))
