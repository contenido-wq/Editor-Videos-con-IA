"""Monta el reel: voz + tomas animadas + movimiento 2.5D + subtítulos + sonido.
Uso: python3 montar.py  (voz/words.json sale de scripts/transcribe.py sobre la voz a 1.07x)
     python3 montar.py --cuadros 1.5,20,41  (solo saca esos cuadros a /tmp para revisar)"""
import sys, os, re, json, math, wave, subprocess, difflib, tempfile
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS, SR = 1080, 1920, 24, 48000
TMP = tempfile.mkdtemp(prefix="reel23_")
E = json.load(open("escenas.json"))
def ff(*a): subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *a], check=True)
def leer(p, sr=SR, filtro=None):
    a = ["ffmpeg", "-nostdin", "-v", "error", "-i", p] + (["-af", filtro] if filtro else []) + ["-f", "f32le", "-ac", "1", "-ar", str(sr), "-"]
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).copy()

# ---------- voz y tiempos ----------
voz = leer("voz/voz.mp3", filtro="atempo=1.07")
norm = lambda w: re.sub(r"[^a-záéíóúñü]", "", w.lower())
guion = [(e["n"], w) for e in E for w in e["voz"].split()]
T = json.load(open("voz/words.json"))
sm = difflib.SequenceMatcher(None, [norm(w) for _, w in guion], [norm(x["w"]) for x in T], autojunk=False)
tiempo = [None] * len(guion)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): tiempo[a + k] = [T[b + k]["start"] / 1000, T[b + k]["end"] / 1000]
for i, t in enumerate(tiempo):
    if t is None:
        j = i
        while j < len(tiempo) and tiempo[j] is None: j += 1
        ini = tiempo[i - 1][1] if i else 0
        fin = tiempo[j][0] if j < len(tiempo) else len(voz) / SR
        paso = (fin - ini) / (j - i)
        for k in range(i, j): tiempo[k] = [ini + paso * (k - i), ini + paso * (k - i + 1)]
def busca(frase, desde=0):
    f = [norm(w) for w in frase.split()]
    for i in range(desde, len(guion) - len(f) + 1):
        if [norm(w) for _, w in guion[i:i + len(f)]] == f: return i
    raise SystemExit("no encontré: " + frase)
def pausa(idx, seg):
    """Mete silencio antes de la palabra idx y corre los tiempos siguientes."""
    global voz
    corte = int(max(tiempo[idx - 1][1], tiempo[idx][0] - 0.04) * SR)
    voz = np.concatenate([voz[:corte], np.zeros(int(seg * SR), np.float32), voz[corte:]])
    for t in tiempo[idx:]: t[0] += seg; t[1] += seg
pausa(busca("Otra vez."), 0.5)
pausa(busca("Esa es la cárcel"), 0.35)
pausa(busca("Probablemente tu producto"), 0.4)
FIN = tiempo[-1][1] + 1.6
N = int(FIN * FPS)
inicio = {}
for i, (n, _) in enumerate(guion): inicio.setdefault(n, max(0, tiempo[i][0] - 0.12))
inicio[1] = 0
tw = lambda frase: tiempo[busca(frase)][0]

# segmentos: (inicio, toma, transición)
TRANS = {2: "punch", 3: "corte", 4: "fundido", 5: "fundido", 6: "flash", 7: "brocha", 8: "fundido", 9: "corte", 10: "punch",
         11: "corte", 12: "punch", 13: "fundido", 14: "punch", 15: "negro", 16: "punch", 17: "flash", 18: "fundido"}
seg = [(inicio[n], n, TRANS.get(n, "corte")) for n in range(1, 19)]
a = tw("Esa es la cárcel") - 0.1; b = tw("No tiene guardias") - 0.1
seg += [(a, "12b", "punch"), (b, 15, "corte")]
seg.sort(key=lambda s: s[0])
seg = [(s, t, tr, (seg[i + 1][0] if i + 1 < len(seg) else FIN)) for i, (s, t, tr) in enumerate(seg)]

# ---------- imágenes, profundidad y clips ----------
def sharpen(a, k=0.45): return cv2.addWeighted(a, 1 + k, cv2.GaussianBlur(a, (0, 0), 1.6), -k, 0)
IMG, DEP = {}, {}
def foto(n):
    if n not in IMG:
        nombre = n if isinstance(n, str) else f"{n:02d}"
        IMG[n] = cv2.imread(f"img/e{nombre}.jpg")
        d = cv2.resize(cv2.imread(f"depth/d{nombre[:2]}.png", 0), (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
        DEP[n] = cv2.GaussianBlur(cv2.dilate(d, np.ones((13, 13))), (0, 0), 7)
    return IMG[n], DEP[n]
GX, GY = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
def camara(n, z, tx=0, ty=0, px=0, py=0, foco=(0.5, 0.45), rot=0):
    im, dep = foto(n)
    cx, cy = W * foco[0], H * foco[1]
    c, s = math.cos(rot), math.sin(rot)
    X, Y = GX - cx, GY - cy
    mx = (cx + (c * X - s * Y) / z + tx).astype(np.float32)
    my = (cy + (s * X + c * Y) / z + ty).astype(np.float32)
    d = cv2.remap(dep, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    mx += px * (d - 0.5); my += py * (d - 0.5)
    return cv2.remap(im, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
CLIP = {}
def clip(n):
    if n not in CLIP:
        cap = cv2.VideoCapture(f"vid/a{n:02d}.mp4"); fr = []
        while True:
            ok, f = cap.read()
            if not ok: break
            fr.append(f)
        if n == 17:  # el modelo tapó el carro: al revés queda la destapada. Además se borra la placa.
            fr = limpiar_placa(fr)[::-1]
        CLIP[n] = fr
    return CLIP[n]
def limpiar_placa(fr):
    """Deja en blanco la placa (abajo a la izquierda): se ubica por su franja azul o como bloque claro."""
    out = []
    for f in fr:
        zona = f[860:1180, 0:340]
        hsv = cv2.cvtColor(zona, cv2.COLOR_BGR2HSV)
        m = np.zeros(zona.shape[:2], np.uint8)
        azul = ((hsv[..., 0] > 98) & (hsv[..., 0] < 132) & (hsv[..., 1] > 140) & (hsv[..., 2] > 60)).astype(np.uint8)
        azul[:, 200:] = 0
        n, _, st, cen = cv2.connectedComponentsWithStats(azul)
        k = max(range(1, n), key=lambda i: st[i][4], default=0)
        if k and st[k][4] > 90 and st[k][3] > 18:
            cx, cy = cen[k]
            cv2.fillConvexPoly(m, np.int32([[cx - 7, cy - 21], [cx + 102, cy - 3], [cx + 101, cy + 44], [cx - 8, cy + 26]]), 255)
        else:
            claro = ((hsv[..., 2] > 78) & (hsv[..., 1] < 95)).astype(np.uint8) * 255
            claro = cv2.morphologyEx(claro, cv2.MORPH_OPEN, np.ones((5, 5)))
            n, et, st, cen = cv2.connectedComponentsWithStats(claro)
            for k in range(1, n):
                x, y, w, h, area = st[k]
                if 1500 < area < 11000 and 42 < h < 110 and 30 < w < 170 and area > w * h * .42 and x < 90 and cen[k][1] > 90:
                    cv2.fillConvexPoly(m, cv2.convexHull(cv2.findNonZero((et == k).astype(np.uint8))), 255)
                    m = cv2.erode(m, np.ones((5, 5)))
                    break
        if m.any():
            claros = zona[(m > 0) & (hsv[..., 2] > 75) & (hsv[..., 1] < 110)]
            if len(claros) > 200:
                color = np.median(claros, axis=0)
                a = (cv2.GaussianBlur(m, (0, 0), 1).astype(np.float32) / 255)[..., None]
                f = f.copy()
                f[860:1180, 0:340] = (zona * (1 - a) + color * a).astype(np.uint8)
        out.append(f)
    return out
def de_clip(n, seg_clip, z=1.0, foco=(0.5, 0.45)):
    fr = clip(n)
    i = max(0, min(len(fr) - 1.001, seg_clip * 24)); k = int(i); u = i - k
    f = cv2.addWeighted(fr[k], 1 - u, fr[min(k + 1, len(fr) - 1)], u, 0)
    f = sharpen(cv2.resize(f, (W, H), interpolation=cv2.INTER_LANCZOS4), 0.5)
    if z != 1.0:
        M = np.float32([[z, 0, W * foco[0] * (1 - z)], [0, z, H * foco[1] * (1 - z)]])
        f = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    return f
lerp = lambda a, b, u: a + (b - a) * u
suave = lambda u: u * u * (3 - 2 * u)
pinza = lambda v: max(0.0, min(1.0, v))

# ---------- partículas y efectos ----------
rng = np.random.default_rng(7)
def capa_lluvia(cant, largo, grosor, brillo):
    c = np.zeros((H * 2, W + 200), np.uint8)
    for _ in range(cant):
        x, y = int(rng.uniform(0, W + 200)), int(rng.uniform(0, H))
        l = int(largo * rng.uniform(.6, 1.4)); v = int(brillo * rng.uniform(.5, 1))
        for yy in (y, y + H): cv2.line(c, (x, yy), (x - l // 7, yy + l), v, grosor, cv2.LINE_AA)
    return cv2.GaussianBlur(c, (0, 0), 0.8)
LL = [(capa_lluvia(520, 46, 1, 130), 1900), (capa_lluvia(150, 90, 2, 150), 2900)]
def lluvia(f, t, fuerza=1.0, mascara=None):
    a = np.zeros((H, W), np.float32)
    for c, v in LL:
        dy = H - int(t * v) % H
        a += c[dy:dy + H, 100:100 + W].astype(np.float32) / 255
    if mascara is not None: a *= mascara
    a = np.clip(a * fuerza, 0, .75)[..., None]
    return (f * (1 - a) + np.array([235, 215, 195], np.float32) * a).astype(np.uint8)
POLVO = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(1.5, 5), rng.uniform(-14, 14), rng.uniform(-30, -6), rng.uniform(0, 6.3)) for _ in range(110)]
def polvo(f, t, fuerza=1.0):
    c = np.zeros((H, W), np.uint8)
    for x, y, r, vx, vy, ph in POLVO:
        p = (int((x + vx * t + 12 * math.sin(t * .7 + ph)) % W), int((y + vy * t) % H))
        cv2.circle(c, p, int(r), int(110 + 80 * math.sin(t * 2 + ph)), -1, cv2.LINE_AA)
    a = (cv2.GaussianBlur(c, (0, 0), 2).astype(np.float32) / 255 * .75 * fuerza)[..., None]
    return (f * (1 - a) + np.array([175, 215, 250], np.float32) * a).astype(np.uint8)
def destello(f, x, y, r, a):
    c = np.zeros((H, W), np.uint8)
    cv2.line(c, (x - r, y), (x + r, y), 255, 3, cv2.LINE_AA); cv2.line(c, (x, y - r), (x, y + r), 255, 3, cv2.LINE_AA)
    c = cv2.addWeighted(cv2.GaussianBlur(c, (0, 0), 1.5), 1, cv2.GaussianBlur(c, (0, 0), 9), 2.5, 0)
    return np.clip(f + c[..., None] * np.float32(a), 0, 255).astype(np.uint8)
def gris(f, k):
    g = cv2.cvtColor(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
    return cv2.addWeighted(g, k, f, 1 - k, 0)
def rect_suave(x0, y0, x1, y1):
    m = np.zeros((H, W), np.float32); m[y0:y1, x0:x1] = 1
    return cv2.GaussianBlur(m, (0, 0), 25)
VENTANA18 = rect_suave(225, 660, 720, 1290)

# ---------- cada toma ----------
T_PARP = tw("Parpadeas"); T_FRIO = tw("siente algo frío"); T_OTRA = tw("Otra vez."); T_LISTO = tw("Tu carro ya")
def toma(n, t, d):
    u = pinza(t / d); s = suave(u)
    if n == 1: return de_clip(1, t * min(1.25, 5 / max(d, 4)), lerp(1.0, 1.07, u))
    if n == 2:
        f = camara(2, lerp(1.05, 1.15, s), px=lerp(-36, 36, s), tx=lerp(-14, 10, s))
        for k, (x, y) in enumerate([(220, 900), (420, 1010), (170, 1150)]):
            a = math.sin(pinza((t - .5 - .6 * k) / .7) * math.pi)
            if a > 0: f = destello(f, x, y, 34, a)
        return f
    if n == 3: return de_clip(3, u * 4.9, lerp(1.0, 1.08, s), (0.4, 0.5))
    if n == 4: return lluvia(camara(4, lerp(1.02, 1.34, s), px=lerp(-20, 20, s), foco=(0.52, 0.5)), t, lerp(1.25, .6, u))
    if n == 5:
        f = camara(5, lerp(1.28, 1.05, s), rot=lerp(-.05, .03, s), py=lerp(16, -16, s))
        return np.clip(f * (1 - .18 * pinza((u - .6) / .4)), 0, 255).astype(np.uint8)
    if n == 6: return camara(6, lerp(1.05, 1.18, s), px=lerp(30, -30, s), foco=(0.45, 0.55))
    if n == 7: return camara(7, lerp(1.16, 1.04, s), px=lerp(-36, 30, s), ty=lerp(30, -10, s))
    if n == 8: return camara(8, lerp(1.04, 1.18, s), px=lerp(-60, 60, s), tx=lerp(-12, 12, s), foco=(0.5, 0.52))
    if n == 9:
        f = camara(9, lerp(1.2, 1.05, s), px=lerp(36, -36, s), tx=lerp(20, -10, s))
        return polvo(gris(f, .35 * u), t * 2, 1.0)
    if n == 10: return de_clip(10, .3 + u * min(3.9, d * 1.5), lerp(1.02, 1.08, u))
    if n == 11:
        f = camara(11, lerp(1.08, 1.18, s), tx=7 * math.sin(t * 5.3) + lerp(-18, 18, s), ty=6 * math.sin(t * 3.7), px=lerp(-44, 44, s), rot=.012 * math.sin(t * 2.6))
        return polvo(f, t, .8)
    if n == 12: return de_clip(12, u * min(3.6, d * 1.5), lerp(1.12, 1.0, s))
    if n == "12b": return de_clip(12, 2.4 + u * 2.5, lerp(1.0, 1.06, u))
    if n == 13: return camara(13, lerp(1.03, 1.42, s), px=lerp(-24, 24, s), foco=(0.52, 0.52))
    if n == 14:
        tabs = inicio[14] + t
        f = lluvia(camara("14m" if tabs >= T_FRIO + .1 else 14, lerp(1.05, 1.2, s), px=lerp(-22, 22, s), foco=(0.55, 0.55)), t, .7)
        z = lerp(1.05, 1.2, s); en = lambda x, y: (int(594 + (x - 594) * z), int(1056 + (y - 1056) * z))  # sigue el zoom
        v = (tabs - (T_FRIO - .45)) / .55
        if 0 <= v < 1:  # la gota que cae a la palma
            x, y = en(550, lerp(120, 955, v * v)); capa = f.copy()
            cv2.ellipse(capa, (x, y), (10, 24), 0, 0, 360, (255, 240, 225), -1, cv2.LINE_AA)
            f = cv2.addWeighted(capa, .85, f, .15, 0)
        elif 1 <= v < 2.2:
            capa = f.copy(); r = int(lerp(12, 90, v - 1))
            cv2.ellipse(capa, en(550, 968), (r, r // 3), 0, 0, 360, (255, 245, 235), 3, cv2.LINE_AA)
            f = cv2.addWeighted(capa, pinza(2.2 - v), f, 1 - pinza(2.2 - v), 0)
        if tabs > T_OTRA - .5: f = gris(f, .55 * pinza((tabs - T_OTRA + .5) / .4))
        return f
    if n == 15: return polvo(camara(15, lerp(1.02, 1.2, u), px=lerp(-18, 18, s), foco=(0.5, 0.42)), t, .45)
    if n == 16:
        tabs = inicio[16] + t
        frio = pinza((tabs - T_PARP - .25) / .2)
        f = camara(16, lerp(1.04, 1.16, s), ty=lerp(-24, 24, s), py=lerp(20, -20, s), foco=(0.5, 0.6))
        if frio: f = np.clip(f * (1 + frio * np.array([.16, .02, -.08], np.float32)), 0, 255).astype(np.uint8)
        v = (tabs - T_PARP) / .5
        if 0 <= v <= 1:  # parpadeo
            abierto = abs(2 * v - 1) ** 1.6
            m = np.zeros((H, W), np.uint8)
            cv2.ellipse(m, (W // 2, H // 2), (int(W * 1.1), int(H * .75 * abierto) + 1), 0, 0, 360, 255, -1)
            m = cv2.GaussianBlur(m, (0, 0), 30).astype(np.float32)[..., None] / 255
            f = (f * m).astype(np.uint8)
        return f
    if n == 17:
        revela = min(2.9, d * .5)
        tc = lerp(0, 2.5, pinza(t / (d - revela))) if t < d - revela else 2.5 + 2.5 * pinza((t - (d - revela)) / (revela - .35))
        return de_clip(17, tc, lerp(1.12, 1.0, s), (0.45, 0.6))
    if n == 18:
        f = camara(18, lerp(1.18, 1.03, s), px=lerp(22, -22, s), foco=(0.4, 0.55))
        return lluvia(f, t, .8, VENTANA18)

def _ruido(sigma, seed):
    r = np.random.default_rng(seed).standard_normal(H * 2).astype(np.float32)
    r = cv2.GaussianBlur(r.reshape(-1, 1), (0, 0), sigma).ravel()
    return (r - r.mean()) / r.std()
FILO = (_ruido(14, 1) * 34 + _ruido(2, 2) * 12)[:H]
CERDAS = _ruido(1.4, 3) * .6 + _ruido(9, 4) * .6
def brocha(u):
    """Máscara (1 = ya se ve la toma nueva) de un brochazo diagonal y su pintura."""
    x = lerp(-700, W + 700, suave(u))
    borde = GX + (GY - H / 2) * .28 + FILO[:, None]
    tono = CERDAS[np.clip((GY - GX * .12 + 200).astype(np.int32), 0, H * 2 - 1)]
    return (borde < x - 330).astype(np.float32), ((borde >= x - 330) & (borde < x + 330)), tono

# ---------- subtítulos ----------
FUENTE = "fonts/montserrat-latin-900-normal.woff2"
F = {s: ImageFont.truetype(FUENTE, s) for s in (80, 102)}
CLAVE = set("carros bonito perfecto lloviendo escampe quincena aviso regatean semana polvo cárcel afuera paredes tú diciembre producto mejor nadie visto listo lona caro otra vez".split())
grupos, g = [], []
for i, (n, w) in enumerate(guion):
    g.append(i)
    largo = sum(len(guion[k][1]) for k in g)
    fin_frase = bool(re.search(r"[.?!,:…]$", w))
    sig = i + 1 >= len(guion) or guion[i + 1][0] != n or tiempo[i + 1][0] - tiempo[i][1] > .35
    if (fin_frase and len(g) >= 2) or re.search(r"[.?!…]$", w) or len(g) >= 4 or largo >= 20 or sig: grupos.append(g); g = []
if g: grupos.append(g)
def texto(w): return re.sub(r"[.,:]+$", "", w).upper()
CACHE = {}
def lienzo(gi, vis):
    if (gi, vis) in CACHE: return CACHE[gi, vis]
    ws = grupos[gi]; lineas = [[]]; ancho = 0
    for k, i in enumerate(ws):
        w = guion[i][1]; clave = norm(w) in CLAVE
        fo = F[102 if clave else 80]; a = fo.getlength(texto(w))
        if lineas[-1] and (ancho + a + 26 > 820 or len(lineas[-1]) >= 3): lineas.append([]); ancho = 0
        lineas[-1].append((k, texto(w), fo, a, clave)); ancho += a + 26
    alto = 112 * len(lineas) + 70
    im = Image.new("RGBA", (W, alto)); dr = ImageDraw.Draw(im)
    for li, l in enumerate(lineas):
        x = (W - sum(p[3] for p in l) - 26 * (len(l) - 1)) / 2; base = 30 + 112 * li + 92
        for k, s, fo, a, clave in l:
            al = 255 if k < vis else 70
            color = (255, 154, 60, al) if clave else (255, 255, 255, al)
            dr.text((x, base), s, font=fo, anchor="ls", fill=color, stroke_width=10, stroke_fill=(0, 0, 0, al))
            x += a + 26
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0)); sombra.putalpha(im.getchannel("A").filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .6)))
    sombra.alpha_composite(im)
    CACHE[gi, vis] = np.array(sombra)
    return CACHE[gi, vis]
def subtitulo(f, t):
    gi = None
    for k, g in enumerate(grupos):
        if t >= tiempo[g[0]][0] - .08: gi = k
    if gi is None: gi = 0 if t < .3 else None
    if gi is None: return f
    ws = grupos[gi]
    if t > tiempo[ws[-1]][1] + .7: return f
    vis = max(1, sum(t >= tiempo[i][0] - .05 for i in ws))
    a = lienzo(gi, vis)
    e = pinza((t - tiempo[ws[0]][0] + .08) / .12)
    if e < 1 and t > .3:
        a = cv2.resize(a, None, fx=lerp(.9, 1, e), fy=lerp(.9, 1, e))
    toma_n = [x for x in seg if x[0] <= t + 1e-6][-1][1]
    h, w = a.shape[:2]; x, y = (W - w) // 2, {12: 420, "12b": 420, 17: 520}.get(toma_n, 1390) - h // 2
    al = a[..., 3:4].astype(np.float32) / 255
    zona = f[y:y + h, x:x + w]
    f[y:y + h, x:x + w] = (zona * (1 - al) + a[..., 2::-1] * al).astype(np.uint8)
    return f

# ---------- cuadro ----------
VIN = (1 - .28 * np.clip(((GX - W / 2) / (W * .75)) ** 2 + ((GY - H / 2) / (H * .7)) ** 2, 0, 1))[..., None]
def cuadro(t):
    i = max(k for k, s in enumerate(seg) if s[0] <= t + 1e-6)
    s0, n, tr, s1 = seg[i]
    local, d = t - s0, s1 - s0
    f = toma(n, local, d)
    if i:
        p = seg[i - 1]
        if tr == "punch" and local < .22:
            z = 1 + .14 * (1 - local / .22) ** 2
            f = cv2.warpAffine(f, np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H * .45 * (1 - z)]]), (W, H), borderMode=cv2.BORDER_REFLECT)
        elif tr == "fundido" and local < .33:
            f = cv2.addWeighted(f, local / .33, toma(p[1], p[3] - p[0], p[3] - p[0]), 1 - local / .33, 0)
        elif tr == "flash" and local < .25:
            a = (1 - local / .25) ** 2
            f = cv2.addWeighted(f, 1 - a, np.full_like(f, (190, 228, 255)), a, 0)
        elif tr == "negro" and local < .35:
            f = (f * (local / .35)).astype(np.uint8)
        elif tr == "brocha" and local < .55:
            m, pintura, tono = brocha(local / .55)
            ant = toma(p[1], p[3] - p[0], p[3] - p[0])
            f = (f * m[..., None] + ant * (1 - m[..., None])).astype(np.uint8)
            trazo = np.array([20, 118, 255], np.float32) * (1 + .06 * tono)[..., None]
            f[pintura] = np.clip(trazo[pintura], 0, 255).astype(np.uint8)
    f = (f * VIN).astype(np.uint8)
    f = subtitulo(f, t)
    if t > FIN - .5: f = (f * pinza((FIN - t) / .5)).astype(np.uint8)
    return f

# ---------- sonido ----------
def sonido():
    n = int(N / FPS * SR); mezcla = np.zeros(n, np.float32)
    v = np.zeros(n, np.float32); v[:min(n, len(voz))] = voz[:n]
    v *= .11 / (np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)) + 1e-9)
    mezcla += v
    def pon(a, t, g):
        i = int(max(0, t) * SR); a = a[:n - i]; mezcla[i:i + len(a)] += a * g
    def env(a, sube=.02, baja=.2):
        e = np.ones(len(a), np.float32); s, b = int(sube * SR), int(baja * SR)
        e[:s] = np.linspace(0, 1, s); e[-b:] *= np.linspace(1, 0, b); return a * e
    def filtrado(seg_, f):
        ruido = os.path.join(TMP, "r.wav")
        ff("-f", "lavfi", "-i", f"anoisesrc=d={seg_:.2f}:c=pink:r={SR}:seed=4", "-af", f, ruido)
        return leer(ruido)
    # lluvia de fondo donde llueve
    for toma_n, g in [(3, .55), (4, 1.0), (5, .25), (14, .9), (18, .7)]:
        s = next(x for x in seg if x[1] == toma_n)
        r = filtrado(s[3] - s[0] + .8, "highpass=f=900,lowpass=f=7500")
        r *= .016 / (r.std() + 1e-9)
        pon(env(r, .35, .6), s[0] - .2, g)
    aire = filtrado(N / FPS, "lowpass=f=240"); aire *= .006 / (aire.std() + 1e-9); pon(env(aire, 1, 2), 0, 1)
    mus = leer("sonido/musica.mp3")
    while len(mus) < n: mus = np.concatenate([mus, mus])
    mus = mus[:n]; mus *= .019 / (np.sqrt(np.mean(mus ** 2)) + 1e-9)
    gm = np.ones(n, np.float32)  # silencio antes de "Otra vez"
    a, b = int((T_OTRA - .9) * SR), int((T_OTRA + .5) * SR)
    gm[a:b] = .12; gm = np.convolve(gm, np.ones(4800) / 4800, "same").astype(np.float32)
    mezcla += env(mus, 1.2, 2.5) * gm
    sfx = lambda x: leer(f"../../plantillas/evidencia/public/sfx/{x}.wav")
    def norm_p(a): return a / (np.abs(a).max() + 1e-9)
    ini = lambda k: next(x for x in seg if x[1] == k)
    for s in seg[1:]:
        if s[2] in ("punch", "brocha", "flash"): pon(norm_p(sfx("barrido")), s[0] - .15, .07)
    for k, dt in [(10, .6), (10, 1.5)]: pon(norm_p(sfx("golpe")), ini(k)[0] + dt, .22)
    pon(norm_p(sfx("subida")), ini(12)[0] - 1.3, .08); pon(norm_p(sfx("golpe")), ini(12)[0], .28)
    pon(norm_p(sfx("golpe")), ini(12)[0] + 0.02, .1)
    pon(norm_p(sfx("papel")), ini(3)[0] + .8, .12); pon(norm_p(sfx("papel")), ini(17)[3] - 2.6, .16)
    pon(norm_p(sfx("campana")), ini(6)[3] - .4, .05)
    tt = np.arange(int(.35 * SR)) / SR  # la gota
    gota = (np.sin(2 * np.pi * (700 * tt + 2600 * tt ** 2)) * np.exp(-tt * 18)).astype(np.float32)
    pon(gota, T_FRIO + .1, .16)
    ruta = os.path.join(TMP, "mezcla.f32"); np.clip(mezcla, -1, 1).astype(np.float32).tofile(ruta)
    return ruta

if __name__ == "__main__":
    if "--cuadros" in sys.argv:
        for x in sys.argv[sys.argv.index("--cuadros") + 1].split(","):
            cv2.imwrite(f"{TMP}/c_{float(x):06.2f}.jpg", cuadro(float(x)))
        print(TMP); print("FIN", round(FIN, 2)); print([(round(s, 1), n) for s, n, _, _ in seg]); sys.exit()
    salida = "../../entregas/23-carcel-del-dueno-v1.mp4"
    audio = sonido()
    p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", audio, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-maxrate", "7M", "-bufsize", "14M",
        "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", salida], stdin=subprocess.PIPE)
    for k in range(N):
        p.stdin.write(cuadro(k / FPS).tobytes())
        if k % 240 == 0: print(k, "/", N, flush=True)
    p.stdin.close(); p.wait(); print(salida, p.returncode)
