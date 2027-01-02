"""Cambios de encuadre en los cortes de frase y audio a -14 LUFS. Sin subtítulos (los pone Jhei).
Los dos primeros encuadres recortan además una etiqueta amarilla que aparece a la izquierda (1,5 a 2,8 s)."""
import cv2, numpy as np, subprocess
#        desde, acercamiento, x0, y0 (en el video original de 720x1280)
PLANOS = [(0.0, 1.12, 77, 30), (2.25, 1.22, 112, 62), (6.1, 1.0, 0, 0), (8.75, 1.15, 47, 45), (11.4, 1.0, 0, 0),
          (14.0, 1.14, 44, 42), (17.85, 1.0, 0, 0)]
salida = "../../entregas/25-ugc-tienda-ropa-v1.mp4"
ff = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", "24",
    "-i", "-", "-i", "clip.mp4", "-map", "0:v", "-map", "1:a", "-vf", "unsharp=5:5:0.4", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",
    "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", salida],
    stdin=subprocess.PIPE)
c = cv2.VideoCapture("clip.mp4"); n = 0
while True:
    ok, f = c.read()
    if not ok: break
    t = n / 24
    i = max(k for k, p in enumerate(PLANOS) if p[0] <= t + 1e-6)
    ini, z, x0, y0 = PLANOS[i]
    fin = PLANOS[i + 1][0] if i + 1 < len(PLANOS) else 20.0
    z2 = z * (1 + 0.02 * (t - ini) / (fin - ini))  # avance muy leve dentro de cada plano
    x = min(max(x0 + (720 / z - 720 / z2) / 2, 0), 720 - 720 / z2)
    y = min(max(y0 + (1280 / z - 1280 / z2) / 3, 0), 1280 - 1280 / z2)
    e = 1.5 * z2
    ff.stdin.write(cv2.warpAffine(f, np.float32([[e, 0, -x * e], [0, e, -y * e]]), (1080, 1920), flags=cv2.INTER_LANCZOS4,
                                  borderMode=cv2.BORDER_REPLICATE).tobytes())
    n += 1
ff.stdin.close(); ff.wait()
print(salida, n / 24)
