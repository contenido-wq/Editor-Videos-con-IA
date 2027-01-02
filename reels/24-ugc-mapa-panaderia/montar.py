"""Une los tres clips (a, b, c), pone subtítulos grandes (Inter Bold) y nivela el audio a -14 LUFS.
Los tiempos de cada frase se midieron sobre el audio de cada clip (Whisper se corre hasta medio segundo)."""
import subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont
CORTES = [("a", 0.25, 6.95), ("b", 0.3, 4.9), ("c", 0.0, 8.9)]
FRASES = {
    "a": [(0.25, 2.35, "¿Subiste otro video"), (2.35, 3.6, "y no lo vio nadie?"), (4.5, 5.5, "Grabas, editas,"), (5.5, 6.95, "publicas… y nada.")],
    "b": [(0.55, 1.5, "A veces no es"), (1.5, 2.45, "tu producto."), (2.75, 3.65, "Es que no se entiende"), (3.65, 4.75, "qué vendes.")],
    "c": [(0.25, 1.65, "El Mapa de la Visibilidad"), (1.65, 2.75, "te dice qué revisar"), (2.75, 3.95, "y qué publicar."),
          (4.5, 6.0, "Son 9 dólares."), (6.4, 7.4, "Toca el botón"), (7.4, 8.9, "y empieza.")],
}
W, Y = 1080, 1300
F = ImageFont.truetype("../23-carcel-carros/fonts/inter-latin-700-normal.woff2", 82)
tmp = tempfile.mkdtemp(prefix="ugc_")
def rotulo(txt, n, k):
    # en la escena b el celular ocupa la derecha: subtítulo más angosto, abajo a la izquierda
    cx, ancho, fuente, alto = (272, 480, F.font_variant(size=66), 86) if k == "b" else (W / 2, 900, F, 104)
    lineas = [""]
    for w in txt.split():
        prueba = (lineas[-1] + " " + w).strip()
        if fuente.getlength(prueba) > ancho and lineas[-1]: lineas.append(w)
        else: lineas[-1] = prueba
    im = Image.new("RGBA", (W, alto * len(lineas) + 40)); d = ImageDraw.Draw(im)
    for i, l in enumerate(lineas):
        d.text((cx, alto - 4 + alto * i), l, font=fuente, anchor="ms", fill="white", stroke_width=7, stroke_fill="black")
    p = f"{tmp}/{n}.png"; im.save(p); return p, im.height
entradas, fc, subs, t = [], [], [], 0.0
for i, (k, a, b) in enumerate(CORTES):
    entradas += ["-i", "clip_b_pantalla.mp4" if k == "b" else f"clip_{k}.mp4"]
    fc.append(f"[{i}:v]trim={a}:{b},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,fps=24,setsar=1[v{i}];"
              f"[{i}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,"
              f"afade=t=in:d=0.03,afade=t=out:st={b - a - 0.04}:d=0.04[a{i}]")
    subs += [(t + max(s, a) - a, t + min(e, b) - a, x, k) for s, e, x in FRASES[k]]
    t += b - a
fc.append("".join(f"[v{i}][a{i}]" for i in range(3)) + "concat=n=3:v=1:a=1[base][audio]")
ultimo = "base"
for n, (s, e, x, k) in enumerate(subs):
    p, h = rotulo(x, n, k); entradas += ["-i", p]
    fc.append(f"[{ultimo}][{3 + n}:v]overlay=0:{(1530 if k == 'b' else Y) - h // 2}:enable='gte(t,{s:.3f})*lt(t,{e:.3f})'[s{n}]"); ultimo = f"s{n}"
salida = "../../entregas/24-ugc-mapa-panaderia-v2.mp4"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *entradas, "-filter_complex", ";".join(fc), "-map", f"[{ultimo}]", "-map", "[audio]",
    "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", salida], check=True)
print(salida, round(t, 2))
