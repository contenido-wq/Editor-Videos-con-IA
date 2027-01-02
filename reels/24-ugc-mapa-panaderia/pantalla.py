"""Pone la grabación de la página de venta (pantalla.mp4) en el celular del primer plano ("El Mapa de la Visibilidad…",
clip c, cuadros 0-94), con el desplazamiento sincronizado con el dedo. Genera clip_c_pantalla.mp4 (1080x1920).
Antes: `python3 seguir_c.py vista.jpg` (esquinas de la pantalla y punta del dedo -> telefono_c.json)."""
import cv2, numpy as np, json, subprocess
def leer(p):
    c = cv2.VideoCapture(p); f = []
    while True:
        ok, x = c.read()
        if not ok: return f
        f.append(x)
clip, rec = leer("clip_c.mp4"), leer("pantalla.mp4")
T = json.load(open("telefono_c.json"))
def sin_botones(f):
    """Quita el botón de WhatsApp, y la isla y el punto rojo de grabación (este celular no tiene isla)."""
    f = f.copy(); h = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    verde = cv2.inRange(h, (55, 140, 120), (85, 255, 255)); verde[:900] = 0; verde[:, :450] = 0
    if verde.sum():
        ys, xs = np.nonzero(verde); m = np.zeros(f.shape[:2], np.uint8)
        cv2.circle(m, (int((xs.min() + xs.max()) / 2), int((ys.min() + ys.max()) / 2)), 50, 255, -1)
        f = cv2.inpaint(f, m, 7, cv2.INPAINT_TELEA)
    f[10:74, 165:415] = f[42, 150]
    return f
# página larga: el primer cuadro + lo que aparece más abajo en el cuadro de 3,5 s (desplazado 437 px)
base, abajo = sin_botones(rec[0]), sin_botones(rec[210])
pagina = np.vstack([base[:1150], abajo[1150 - 437:1180]])
def vista(s):
    v = base.copy()
    M = np.float32([[1, 0, 0], [0, 1, -s]])
    v[84:1150] = cv2.warpAffine(pagina, M, (588, 1150), flags=cv2.INTER_LINEAR)[84:1150]
    return v
# desplazamiento: solo cuando el dedo sube; poco en los primeros deslizamientos para que se vean título y botón
y = np.array([p[1] for p in T["punta"]], float)
meta, s, sc = 0.0, 0.0, []
for n in range(95):
    sube = max(y[n - 1] - y[n], 0) if n > 10 else 0
    meta += sube * (0.3 if n < 34 else 0.45 if n < 58 else 0.8 if n < 74 else 1.0)
    s += (meta - s) * 0.3  # inercia
    sc.append(min(s, 420))
SRC = np.float32([[14, 0], [574, 0], [574, 1280], [14, 1280]])
def mascara(f, q):
    """Píxeles de pantalla (blancos) dentro del celular: así el dedo y el borde negro quedan por delante."""
    c = q.mean(axis=0)
    amplio = c + (q - c) * 1.04
    amplio[2:] += (q[2:] - q[1::-1][:]) * 0.04
    dentro = np.zeros(f.shape[:2], np.uint8); cv2.fillConvexPoly(dentro, np.int32(amplio), 255)
    h = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    blanco = cv2.inRange(h, (0, 0, 140), (180, 70, 255)) & dentro
    m = blanco
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = np.where(np.isin(lab, [i for i in range(1, n) if st[i, 4] > 900]), 255, 0).astype(np.uint8)
    cont, jer = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for i, k in enumerate(cont):
        if jer[0][i][3] >= 0 and cv2.contourArea(k) < 2500: cv2.drawContours(m, [k], -1, 255, -1)  # íconos y texto
    # la rayita blanca bajo el borde inferior es fina y el filtro anterior la borra: se recupera aparte
    abajo = np.zeros_like(m)
    cv2.fillConvexPoly(abajo, np.int32([q[3] + (q[0] - q[3]) * 0.07, q[2] + (q[1] - q[2]) * 0.07, amplio[2], amplio[3]]), 255)
    n, lab, st, _ = cv2.connectedComponentsWithStats(blanco & abajo & ~m)
    largas = [i for i in range(1, n) if max(st[i, 2], st[i, 3]) > 25]  # las motas de harina del dedo no cuentan
    return m | np.where(np.isin(lab, largas), 255, 0).astype(np.uint8)
ff = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", "24",
                       "-i", "-", "-i", "clip_c.mp4", "-map", "0:v", "-map", "1:a", "-c:a", "copy",
                       "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", "clip_c_pantalla.mp4"], stdin=subprocess.PIPE)
yy, xx = np.mgrid[0:1920, 0:1080]
for n, f in enumerate(clip):
    out = cv2.resize(f, (1080, 1920), interpolation=cv2.INTER_LANCZOS4)
    if n < 95:
        q = np.float32(T["q"][n]); dst = (q * 1.5).astype(np.float32)
        peq = cv2.resize(vista(sc[n]), None, fx=0.85, fy=0.85, interpolation=cv2.INTER_AREA)
        H = cv2.getPerspectiveTransform((SRC * 0.85).astype(np.float32), dst)
        pant = cv2.warpPerspective(peq, H, (1080, 1920), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        pant = pant * 0.93 + 13  # negros levantados, como una pantalla filmada
        u = ((xx - dst[0][0]) * 0.9 + (yy - dst[0][1]) * 0.45) / np.linalg.norm(dst[2] - dst[0])
        pant += (255 - pant) * (0.08 * np.exp(-((u - 0.3) / 0.16) ** 2))[..., None]  # reflejo del vidrio
        pant = cv2.GaussianBlur(pant, (0, 0), 0.6)
        m = cv2.resize(mascara(f, q), (1080, 1920), interpolation=cv2.INTER_LINEAR)
        dentro_m = cv2.GaussianBlur(m, (0, 0), 0.9).astype(np.float32)[..., None] / 255
        franja = cv2.dilate(m, np.ones((11, 11), np.uint8)).astype(np.float32)[..., None] / 255
        # en el borde se estima cuánto blanco tiene cada píxel y solo eso se cambia (sin halo alrededor del dedo)
        alfa = np.clip((out[..., :1].astype(np.float32) - 96) / (200 - 96), 0, 1) * franja
        borde = np.clip(out + alfa * (pant - np.float32([236, 230, 228])), 0, 255)
        out = (borde * (1 - dentro_m) + pant * dentro_m).clip(0, 255).astype(np.uint8)
    ff.stdin.write(out.tobytes())
ff.stdin.close(); ff.wait()
print("scroll", [int(sc[i]) for i in range(0, 95, 8)])
