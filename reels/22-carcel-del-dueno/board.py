"""Arma el board (board.pdf) desde escenas.json e img/. Uso: python3 board.py"""
import base64, io, json, html
from PIL import Image
from playwright.sync_api import sync_playwright
E = json.load(open("escenas.json"))
def uri(p, w):
    im = Image.open(p).convert("RGB"); im.thumbnail((w, w * 3)); b = io.BytesIO(); im.save(b, "JPEG", quality=84)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
def font(n, p, w): return f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(p,'rb').read()).decode()})}}"
F = "../../plantillas/evidencia/public/fonts/inter-tight-latin-{}-normal.woff2"
css = font("IT", F.format(700), 700) + font("IT", F.format(900), 900) + font("Mo", "fonts/montserrat-latin-900-normal.woff2", 900) + """
@page{size:1240px 1754px;margin:0} *{box-sizing:border-box;margin:0;padding:0}
body{font-family:IT;color:#f5f2ee;background:#111}
.p{width:1240px;height:1754px;padding:60px;background:#111;position:relative;overflow:hidden;page-break-after:always}
h1{font-size:92px;font-weight:900;line-height:.95;letter-spacing:-3px} h1 b{color:#ff7a1a}
h2{font-size:46px;font-weight:900;letter-spacing:-1px;margin-bottom:24px} h2 b{color:#ff7a1a}
h3{font-size:22px;color:#ff7a1a;text-transform:uppercase;letter-spacing:2px;margin:30px 0 14px}
p{font-size:25px;line-height:1.4;color:#cfc9c2}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:28px 26px}
.c img{width:100%;height:600px;object-fit:cover;border-radius:16px;display:block}
.n{display:flex;justify-content:space-between;margin:10px 0 6px;font-weight:900;font-size:21px;color:#ff7a1a}
.v{font-size:19px;line-height:1.28;font-weight:700} .m{font-size:16px;line-height:1.3;color:#a39d96;margin-top:6px}
table{width:100%;border-collapse:collapse;font-size:22px} td{padding:11px 0;border-bottom:1px solid #2c2a28;vertical-align:top} td:first-child{color:#ff7a1a;font-weight:900;width:330px}
"""
dur = [max(2.2, len(e["voz"].split()) / 3.4) for e in E]
ini = [sum(dur[:i]) for i in range(len(E))]
mmss = lambda s: f"{int(s)//60}:{int(s)%60:02d}"
total = sum(dur); palabras = sum(len(e["voz"].split()) for e in E)
def cap(txt): return f'<div style="position:absolute;left:0;right:0;bottom:130px;text-align:center;font-family:Mo;font-size:40px;line-height:1.05;text-transform:uppercase;-webkit-text-stroke:8px #000;paint-order:stroke fill;color:#fff">{txt}</div>'
p1 = f"""<div class=p><h1>La cárcel del<br><b>dueño de negocio</b></h1>
<p style="margin:22px 0 6px">Reel narrado · ≈{mmss(total)} · {len(E)} tomas · animación 3D estilo plastilina · sin venta ni llamado a la acción</p>
<div style="display:flex;gap:44px;margin-top:26px">
<div style="flex:1">
<h3>La idea que debe quedar</h3><p style="font-size:34px;color:#fff;font-weight:700">Probablemente tienes el mejor producto. El problema es que sigues esperando el momento ideal para mostrarlo.</p>
<h3>La historia</h3><p>Un panadero hace el mejor pan de la ciudad y no abre porque llueve. El pan que no sale se endurece, él lo apila y con esos ladrillos construye su propia cárcel.</p>
<h3>Color</h3><div style="display:flex;gap:14px">{''.join(f'<div style="flex:1"><div style="height:86px;border-radius:12px;background:{c}"></div><p style="font-size:18px;margin-top:8px">{n}</p></div>' for n,c in [("Delantal","#ff7a1a"),("Horno","#c8631c"),("Lluvia","#2c4a78"),("Pan duro","#6b5a4a"),("Amanecer","#f2c078")])}</div>
</div>
<div style="width:420px;position:relative;align-self:flex-start"><img src="{uri('img/e02.jpg',600)}" style="width:420px;border-radius:18px;display:block">{cap('El mejor <span style="color:#ff9a3c">pan</span><br>de la ciudad')}</div>
</div>
<h3>Reglas que copiamos de la referencia (estructura, no contenido)</h3>
<table>
<tr><td>Arranque</td><td>En plena acción. Sin título, sin presentación.</td></tr>
<tr><td>Frase espejo</td><td>"Vuelve a cerrar la puerta" (él) → "vuelves a cerrar la puerta" (tú).</td></tr>
<tr><td>El enemigo</td><td>El alivio: lo que nadie ha probado, nadie lo puede rechazar.</td></tr>
<tr><td>Excusas que bajan</td><td>Lluvia → quincena → aviso → miedo → "una semana más".</td></tr>
<tr><td>La primera regresa</td><td>Saca la mano: está lloviendo. Otra vez.</td></tr>
<tr><td>Giro a primera persona</td><td>En "primero el logo" las manos pasan a ser las de quien mira.</td></tr>
<tr><td>Texto</td><td>Mayúsculas gruesas, 1–3 palabras por línea, una palabra clave en naranja.</td></tr>
<tr><td>Sonido</td><td>Voz sin prisa, lluvia de fondo, crujido del pan; silencio antes de "Otra vez".</td></tr>
</table></div>"""
p2 = f"""<div class=p><h2>Referencias de <b>producción</b></h2>
<h3>Personaje (mismo en todas las tomas)</h3><img src="{uri('img/personaje.jpg',1600)}" style="width:86%;display:block;margin:auto;border-radius:16px">
<h3>Escenarios: taller · calle con lluvia · la celda · la competencia</h3><img src="{uri('img/mundo.jpg',1600)}" style="width:86%;display:block;margin:auto;border-radius:16px">
<h3>Solo inspiración de estilo (reel de @mimejoryo, no se usa en el video)</h3><img src="{uri('img/referencia.jpg',900)}" style="height:215px;border-radius:12px">
</div>"""
paginas = []
for k in range(0, len(E), 6):
    celdas = "".join(f'<div class=c><img src="{uri(f"img/e{e["n"]:02d}.jpg",540)}"><div class=n><span>{e["n"]:02d} · {html.escape(e["luz"])}</span><span>{mmss(ini[k+i])}</span></div><div class=v>"{html.escape(e["voz"].replace(chr(34),chr(39)))}"</div><div class=m>{html.escape(e["cam"])}</div></div>' for i, e in enumerate(E[k:k+6]))
    paginas.append(f'<div class=p><h2>Storyboard <b>{k+1}–{min(k+6,len(E))}</b></h2><div class=g>{celdas}</div></div>')
doc = f"<!doctype html><meta charset=utf-8><style>{css}</style>{p1}{p2}{''.join(paginas)}"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/opt/pw-browsers/chromium"); g = b.new_page(viewport={"width": 1240, "height": 1754})
    g.set_content(doc, wait_until="load"); g.evaluate("document.fonts.ready")
    over = g.evaluate("[...document.querySelectorAll('.p')].map(p=>{let m=0;p.querySelectorAll('*').forEach(e=>m=Math.max(m,e.getBoundingClientRect().bottom-p.getBoundingClientRect().top));return Math.round(m)})")
    g.pdf(path="board.pdf", width="1240px", height="1754px", print_background=True); b.close()
json.dump([{"n": e["n"], "inicio": round(ini[i], 1), "seg": round(dur[i], 1)} for i, e in enumerate(E)], open("tiempos.json", "w"))
print("alto usado por página:", over, "| duración", mmss(total), "| palabras", palabras)
