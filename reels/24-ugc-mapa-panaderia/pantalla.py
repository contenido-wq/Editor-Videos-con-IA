"""Mete la grabación de la página de venta (pantalla.mp4) en el celular de la escena b,
con acercamiento de cámara hacia el celular. Genera clip_b_pantalla.mp4 (1080x1920, sin audio).
telefono.json: esquinas de la pantalla por cuadro (SIFT + ECC contra el cuadro 48)."""
import cv2, numpy as np, json, subprocess
def leer(p):
    c = cv2.VideoCapture(p); f = []
    while True:
        ok, x = c.read()
        if not ok: return f
        f.append(x)
clip, rec = leer("clip_b.mp4"), leer("pantalla.mp4")
REF = np.float32([[457.7, 590], [625.7, 590.7], [623.3, 972.3], [459.3, 971.7]])
# cuadros con el celular en movimiento y borroso: esquinas marcadas a mano
MANO = {7: [625,1225,720,1220,720,1400,625,1410], 8: [625,1190,720,1180,720,1360,625,1370], 9: [620,1155,720,1130,735,1320,625,1330],
        10: [615,1110,720,1070,750,1250,640,1270], 11: [605,1065,705,1010,760,1170,665,1220], 12: [650,930,760,990,655,1160,585,1045],
        13: [670,765,790,840,665,1110,570,1005], 14: [665,685,790,740,670,1065,550,980], 15: [615,648,760,675,665,1020,535,960],
        16: [568,612,728,640,660,992,522,950], 17: [535,602,703,608,670,975,505,945], 18: [515,595,675,595,655,968,498,945],
        19: [500,590,662,590,644,966,485,945]}
T = json.load(open("telefono.json"))
Q = {n: np.float32(MANO[n]).reshape(4, 2) if n in MANO else np.float32(T[str(n)]["q"]) for n in range(7, 120)}
Qs = {n: q if n < 21 else np.mean([Q[m] for m in (n - 1, n, n + 1) if m in Q], axis=0).astype(np.float32) for n, q in Q.items()}
# dedos que pasan por encima de la pantalla (coordenadas del cuadro de referencia)
DEDOS = [[(623.5,795),(623.8,814),(629,823),(638,829),(650,830),(662,826),(662,795)],
         [(660,850),(635,852),(625,854),(616,858),(611,862),(609,870),(611,879),(617,886),(624,892),(634,894),(646,892),(662,887)],
         [(660,915),(635,916),(625,918),(617,921),(612,927),(611.5,934),(615,943),(620,949),(630,955),(641,957),(662,956)]]
def suave(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)
def limpiar(f):
    """Quita el botón de WhatsApp y el punto rojo de grabación."""
    f = f.copy(); h = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    verde = cv2.inRange(h, (55, 140, 120), (85, 255, 255)); verde[:900] = 0; verde[:, :450] = 0
    if verde.sum():
        ys, xs = np.nonzero(verde); m = np.zeros(f.shape[:2], np.uint8)
        cv2.circle(m, (int((xs.min() + xs.max()) / 2), int((ys.min() + ys.max()) / 2)), 50, 255, -1)
        f = cv2.inpaint(f, m, 7, cv2.INPAINT_TELEA)
    rojo = cv2.inRange(h, (0, 120, 80), (10, 255, 255)) | cv2.inRange(h, (170, 120, 80), (180, 255, 255))
    rojo[90:] = 0; rojo[:, :150] = 0; rojo[:, 280:] = 0
    if rojo.sum():  # isla superior completamente negra
        cv2.rectangle(f, (195, 18), (385, 66), 0, -1)
        for x in (195, 385): cv2.circle(f, (x, 42), 24, 0, -1, cv2.LINE_AA)
    return f
limpios = {}
rw, rh = 588, 1280
red = np.zeros((rh, rw), np.uint8)
cv2.rectangle(red, (52, 0), (rw - 53, rh - 1), 255, -1); cv2.rectangle(red, (0, 52), (rw - 1, rh - 53), 255, -1)
for c in ((52, 52), (rw - 53, 52), (52, rh - 53), (rw - 53, rh - 53)): cv2.circle(red, c, 52, 255, -1)
# la pantalla del celular es un poco más angosta que la grabación: recorte de 14 px por lado
SRC = np.float32([[14, 0], [rw - 14, 0], [rw - 14, rh], [14, rh]])
ff = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", "24",
                       "-i", "-", "-i", "clip_b.mp4", "-map", "0:v", "-map", "1:a", "-c:a", "copy",
                       "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", "clip_b_pantalla.mp4"], stdin=subprocess.PIPE)
for n, f in enumerate(clip):
    t = n / 24
    z = 1 + 0.45 * suave((t - 0.55) / 0.85) + 0.05 * min(max((t - 1.4) / 3.5, 0), 1)
    k = (z - 1) / 0.45
    x0, y0 = min(195 * k, 720 - 720 / z), 200 * k
    e = 1.5 * z
    M = np.float32([[e, 0, -x0 * e], [0, e, -y0 * e]])
    out = cv2.warpAffine(f, M, (1080, 1920), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    out = cv2.addWeighted(out, 1.35, cv2.GaussianBlur(out, (0, 0), 1.6), -0.35, 0)
    if n in Qs:
        q = Qs[n]; dst = cv2.transform(q[None], M)[0]
        i = min(int(max(0.3, t - 2.4) * len(rec) / 3.2), len(rec) - 1)
        if i not in limpios:
            limpios[i] = limpiar(rec[i])
            limpios[i][:84] = limpiar(rec[0])[:84]  # barra de estado fija: el contenido no se transparenta al deslizar
        s = 0.72  # reducir antes de deformar para que las letras no se rompan
        peq = cv2.resize(limpios[i], None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        H = cv2.getPerspectiveTransform((SRC * s).astype(np.float32), dst.astype(np.float32))
        pant = cv2.warpPerspective(peq, H, (1080, 1920), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        a = cv2.warpPerspective(cv2.resize(red, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), H, (1080, 1920), flags=cv2.INTER_LINEAR)
        A = cv2.estimateAffine2D(REF, q)[0]
        for d in DEDOS:
            p = cv2.transform(cv2.transform(np.float32(d)[None], A), M)[0]
            cv2.fillPoly(a, [np.int32(p * 8)], 0, cv2.LINE_AA, 3)
        pant = pant * 0.94 + 11  # negros levantados, como una pantalla filmada
        yy, xx = np.mgrid[0:1920, 0:1080]
        u = ((xx - dst[0][0]) * 0.9 + (yy - dst[0][1]) * 0.45) / max(np.linalg.norm(dst[2] - dst[0]), 1)
        pant += (255 - pant) * (0.09 * np.exp(-((u - 0.22) / 0.16) ** 2))[..., None]  # reflejo del vidrio
        borroso = 7 if n <= 15 else 4 if n <= 17 else 1.5 if n <= 19 else 0.6
        pant = cv2.GaussianBlur(pant, (0, 0), borroso)
        if n <= 15: pant *= 0.6  # en movimiento la pantalla se ve más oscura
        a = cv2.GaussianBlur(a, (0, 0), max(0.8, borroso * 0.8)).astype(np.float32)[..., None] / 255
        out = (out * (1 - a) + pant * a).clip(0, 255).astype(np.uint8)
    ff.stdin.write(out.tobytes())
ff.stdin.close(); ff.wait()
