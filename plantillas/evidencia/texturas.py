"""Texturas originales: grano, rayones de película y papel. Se generan una vez en public/tex/."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7); W, H = 1080, 1920
for i in range(4):  # grano (gris 50% +/- ruido), se mezcla en overlay
    n = rng.normal(128, 38, (H // 2, W // 2)).clip(0, 255).astype(np.uint8)
    Image.fromarray(n).resize((W, H), Image.BILINEAR).save(f"public/tex/grano{i}.jpg", quality=80)
for i in range(4):  # rayones y motas
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for _ in range(4):
        x = rng.integers(0, W); y = rng.integers(0, H); l = rng.integers(120, 700)
        d.line([(x, y), (x + rng.integers(-14, 14), y + l)], fill=(255, 255, 255, int(rng.integers(40, 110))), width=int(rng.integers(1, 3)))
    for _ in range(70):
        x = rng.integers(0, W); y = rng.integers(0, H); r = rng.integers(1, 4)
        c = 255 if rng.random() < .7 else 0
        d.ellipse([x - r, y - r, x + r, y + r], fill=(c, c, c, int(rng.integers(60, 160))))
    im.save(f"public/tex/rayones{i}.png")
# papel: fibras + manchas suaves
base = rng.normal(0, 1, (H // 6, W // 6)); base = np.array(Image.fromarray((base * 40 + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(float) - 128
fine = rng.normal(0, 9, (H, W))
p = (222 + base * .25 + fine).clip(0, 255)
Image.fromarray(np.stack([p, p * .98, p * .93], -1).clip(0, 255).astype(np.uint8)).save("public/tex/papel.jpg", quality=88)
print("ok")
