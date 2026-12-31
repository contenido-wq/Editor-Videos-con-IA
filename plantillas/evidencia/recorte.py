"""Recorta a la persona de un cuadro del video. Uso: recorte.py video segundos nombre [cabeza]"""
import sys, subprocess, numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
video, t, name = sys.argv[1:4]
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", t, "-i", video, "-frames:v", "1", "-vf", "scale=1080:1920", "/tmp/_rc.png"], check=True)
im = remove(Image.open("/tmp/_rc.png"), session=new_session("u2net_human_seg"), post_process_mask=True)
a = np.array(im.split()[-1]); ys, xs = np.where(a > 128)
if len(sys.argv) > 4:  # solo la cabeza: franja superior de la silueta
    top = ys.min(); band = a[top:top + 260]; cx = int(np.median(np.where(band > 128)[1]))
    im = im.crop((cx - 210, top - 10, cx + 210, top + 440))
    m = Image.new("L", im.size, 0); from PIL import ImageDraw
    ImageDraw.Draw(m).ellipse([18, 0, im.width - 18, im.height - 14], fill=255)
    im.putalpha(Image.fromarray(np.minimum(np.array(im.split()[-1]), np.array(m.filter(ImageFilter.GaussianBlur(3))))))
else:
    im = im.crop((xs.min(), ys.min(), xs.max(), 1920))
im.save(f"public/cut/{name}.png"); print(name, im.size)
