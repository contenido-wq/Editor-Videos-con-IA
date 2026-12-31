"""Efectos de sonido originales, sintetizados (sin licencias de terceros): public/sfx/*.wav"""
import numpy as np, wave
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(5)
def T(d): return np.arange(int(SR * d)) / SR
def f(x, fr, kind): return sosfilt(butter(2, fr, btype=kind, fs=SR, output="sos"), x)
def save(n, x, g=.8):
    x = x / np.max(np.abs(x)) * g; x[-480:] *= np.linspace(1, 0, 480)
    w = wave.open(f"public/sfx/{n}.wav", "w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def tono(d, parciales):  # parciales: (hz, amp, caida)
    t = T(d); return sum(a * np.sin(2 * np.pi * h * t) * np.exp(-t * c) for h, a, c in parciales)
# campana de mostrador
save("campana", tono(1.6, [(2093, 1, 3.2), (4186, .35, 5), (5610, .18, 7), (3140, .2, 4)]) * np.minimum(1, T(1.6) * 800))
# caja registradora: dos golpes metálicos + ding
x = np.zeros(int(SR * 1.2))
for s, a in ((0, .8), (.07, .6)):
    n = f(rng.normal(0, 1, int(SR * .05)), [1800, 6000], "band") * np.exp(-T(.05) * 90); x[int(s * SR):int(s * SR) + len(n)] += n * a
d = tono(1.0, [(1568, .7, 4), (2637, .5, 5), (3951, .25, 7)]); x[int(.14 * SR):int(.14 * SR) + len(d)] += d[:len(x) - int(.14 * SR)]
save("caja", x)
# golpe grave
t = T(1.1); save("golpe", np.sin(2 * np.pi * np.cumsum(42 + 60 * np.exp(-t * 14)) / SR) * np.exp(-t * 4) + f(rng.normal(0, 1, len(t)), 300, "low") * np.exp(-t * 30) * 1.5)
# teclas
x = np.zeros(int(SR * 1.0)); s = 0.02
while s < .9:
    n = f(rng.normal(0, 1, int(SR * .025)), [1500, 7000], "band") * np.exp(-T(.025) * 220); i = int(s * SR); x[i:i + len(n)] += n * rng.uniform(.5, 1); s += rng.uniform(.055, .11)
save("teclas", x, .6)
# papel (barrido corto)
t = T(.35); save("papel", f(rng.normal(0, 1, len(t)), [2500, 9000], "band") * np.sin(np.pi * t / t[-1]) ** 2 * (1 + .6 * np.sign(np.sin(2 * np.pi * 38 * t))), .5)
# subida de tensión
t = T(1.4); e = (t / t[-1]) ** 2.4; nz = rng.normal(0, 1, len(t))
save("subida", (f(nz, [400, 2000], "band") * (1 - t / t[-1]) + f(nz, [2000, 9000], "band") * (t / t[-1]) + .4 * np.sin(2 * np.pi * np.cumsum(120 + 500 * (t / t[-1]) ** 2) / SR)) * e, .6)
# barrido
t = T(.45); save("barrido", f(rng.normal(0, 1, len(t)), [700, 5000], "band") * np.sin(np.pi * t / t[-1]) ** 3, .6)
print("ok")
