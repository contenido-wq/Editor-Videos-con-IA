"""Sigue la pantalla del celular en el primer plano (clip c, cuadros 0-94): ajusta los cuatro bordes blanco/negro
con una transformación de semejanza desde el cuadro 36, y guarda la posición de la punta del dedo. -> telefono_c.json"""
import cv2, numpy as np, json
def leer(p):
    c = cv2.VideoCapture(p); f = []
    while True:
        ok, x = c.read()
        if not ok: return f
        f.append(x)
clip = leer("clip_c.mp4")
REF = np.float64([[512.5, 240], [777, 380], [340, 945], [115, 765]])  # TL TR BR BL
LADOS = []
for i in range(4):
    p0, p1 = REF[i], REF[(i + 1) % 4]; d = (p1 - p0) / np.linalg.norm(p1 - p0); n = np.array([d[1], -d[0]])
    LADOS.append((p0, p1, n, n @ p0))
def mover(P, p):  # p = (a, b, tx, ty): ref -> cuadro
    a, b, tx, ty = p
    return P @ np.array([[a, b], [-b, a]]) + (tx, ty)
def bordes(hsv, p):
    V, S = hsv[..., 2].astype(float), hsv[..., 1].astype(float); out = []
    for k, (p0, p1, n, c) in enumerate(LADOS):
        pts = p0 + (p1 - p0) * np.linspace(0.04, 0.96, 90)[:, None]
        fr = mover(pts, p); nf = mover((p0 + n)[None], p)[0] - mover(p0[None], p)[0]; nf /= np.linalg.norm(nf)
        for q in fr:
            off = np.arange(-22, 23.0)
            xy = q + off[:, None] * nf
            x, y = xy[:, 0].round().astype(int), xy[:, 1].round().astype(int)
            if x.min() < 0 or y.min() < 0 or x.max() > 719 or y.max() > 1279: continue
            v, s = V[y, x], S[y, x]
            blanco = (v > 165) & (s < 60); negro = v < 80
            cand = [j for j in range(4, len(off) - 2) if negro[j] and negro[j + 1] and blanco[j - 4:j - 1].all()]
            if cand:
                j = min(cand, key=lambda j: abs(off[j])); out.append((k, xy[j] - 0.5 * nf))
    return out
def ajustar(obs, p):
    a, b, tx, ty = p
    inv = np.linalg.inv(np.array([[a, -b], [b, a]])); ti = -inv @ (tx, ty)
    q = np.array([inv[0, 0], inv[1, 0], ti[0], ti[1]])  # cuadro -> ref
    A = np.array([[LADOS[k][2] @ (x, y), LADOS[k][2] @ (-y, x), LADOS[k][2][0], LADOS[k][2][1]] for k, (x, y) in obs])
    c = np.array([LADOS[k][3] for k, _ in obs])
    for _ in range(8):
        r = A @ q - c; w = np.where(np.abs(r) < 2, 1.0, 2 / np.maximum(np.abs(r), 1e-9)); w[np.abs(r) > 12] = 0
        W = np.sqrt(w)[:, None]
        q = np.linalg.lstsq(A * W, c * W[:, 0], rcond=None)[0]
    M = np.array([[q[0], -q[1]], [q[1], q[0]]]); Mi = np.linalg.inv(M); t = -Mi @ q[2:]
    return np.array([Mi[0, 0], Mi[1, 0], t[0], t[1]]), float(np.median(np.abs(A @ q - c)))
def seguir(n, p):
    hsv = cv2.cvtColor(clip[n], cv2.COLOR_BGR2HSV)
    for _ in range(4):
        obs = bordes(hsv, p); p, err = ajustar(obs, p)
    return p, len(obs), err
res = {}
p = np.array([1.0, 0, 0, 0])
for rango in (range(36, 95), range(35, -1, -1)):
    p = res[36][0] if 36 in res else np.array([1.0, 0, 0, 0])
    for n in rango:
        p, k, err = seguir(n, p); res[n] = (p, k, err)
Q = np.array([mover(REF, res[n][0]) for n in range(95)])
Qs = np.array([Q[max(0, n - 1):n + 2].mean(axis=0) for n in range(95)])
# punta del dedo en la pantalla enderezada (300 x 684)
PLANO = np.float32([[0, 0], [300, 0], [300, 684], [0, 684]])
punta = []
for n in range(95):
    H = cv2.getPerspectiveTransform(Qs[n].astype(np.float32), PLANO)
    v = cv2.warpPerspective(clip[n], H, (300, 684), borderValue=(0, 0, 0))
    hsv = cv2.cvtColor(v, cv2.COLOR_BGR2HSV)
    piel = cv2.inRange(hsv, (0, 55, 40), (25, 255, 255))
    piel[:, -8:] = 0; piel[:8] = 0
    piel = cv2.morphologyEx(piel, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    num, lab, st, _ = cv2.connectedComponentsWithStats(piel)
    if num > 1:
        m = 1 + np.argmax(st[1:, 4]); ys, xs = np.nonzero(lab == m)
        sel = ys <= ys.min() + 25
        punta.append((float(xs[sel].mean()), float(ys.min())))
    else: punta.append(None)
json.dump({"q": Qs.tolist(), "punta": punta}, open("telefono_c.json", "w"))
for n in range(0, 95, 4): print(n, res[n][1], round(res[n][2], 1), np.int32(Qs[n][0]).tolist(), np.int32(Qs[n][2]).tolist())
print("punta", [(n, int(t[0]), int(t[1])) for n, t in enumerate(punta) if t and n % 2 == 0])
vis = []
for n in (0, 16, 36, 56, 76, 94):
    f = clip[n].copy(); cv2.polylines(f, [np.int32(Qs[n])], True, (0, 255, 0), 2); vis.append(cv2.resize(f, (360, 640)))
cv2.imwrite(__import__("sys").argv[1], np.hstack(vis))
