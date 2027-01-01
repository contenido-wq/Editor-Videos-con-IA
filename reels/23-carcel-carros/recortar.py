"""Corta las dos hojas 3x3 en cuadros 1080x1920 (img/eNN.jpg) detectando las franjas blancas."""
import numpy as np
from PIL import Image
def tramos(perfil):
    dentro = perfil < 0.9; out = []; i = 0
    while i < len(dentro):
        if dentro[i]:
            j = i
            while j < len(dentro) and dentro[j]: j += 1
            if j - i > len(dentro) * 0.2: out.append((i + 4, j - 4))
            i = j
        else: i += 1
    return out
for g, base in ((1, 0), (2, 9)):
    im = Image.open(f"img/grid{g}.png").convert("RGB"); a = np.array(im.convert("L"))
    blanco = a > 238
    cols = tramos(blanco.mean(0)); rows = tramos(blanco.mean(1))
    assert len(cols) == 3 and len(rows) == 3, (cols, rows)
    for r, (y0, y1) in enumerate(rows):
        for c, (x0, x1) in enumerate(cols):
            p = im.crop((x0, y0, x1, y1)); w, h = p.size; obj = 9 / 16
            if w / h > obj: nw = int(h * obj); p = p.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
            else: nh = int(w / obj); p = p.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
            p.resize((1080, 1920), Image.LANCZOS).save(f"img/e{base + r * 3 + c + 1:02d}.jpg", quality=92)
    print(g, cols, rows)
