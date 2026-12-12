#!/usr/bin/env python3
"""PDF regalo 'Fórmula viral' en el estilo Personaje animado (crema + colores vivos + caricatura de Jhei)."""
import base64, html, math, re, sys
from pathlib import Path

D = Path(__file__).resolve().parent
FONTS = Path('/home/user/v13/remotion/public/fonts')
LINK = "https://jheitrujillo.com/pv-bio-ig/?utm_source=pdf&utm_medium=lead_magnet&utm_campaign=formula-viral-pepino"
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else D / 'Formula_Viral_8_Pasos_Jhei.pdf').resolve()

C = dict(bg='#F6E8DA', ink='#17141C', muted='#7A6F68', card='#FFFDFB', line='#EAD9C8',
         violet='#7556F0', aqua='#14CFB5', green='#16B364', red='#FF3B3B', orange='#FF6A2B', pink='#FF3E8A', yellow='#FFC21A')
NODES = [('Gancho', C['orange']), ('Promesa', C['pink']), ('Valor 1', C['violet']), ('Loop 1', C['yellow']),
         ('Valor 2', C['aqua']), ('Loop 2', C['yellow']), ('Valor 3', C['green']), ('CTA', C['red'])]


def uri(p, mime=None):
    p = Path(p)
    mime = mime or {'.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf'}[p.suffix]
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


def img(name):
    return uri(D / 'img' / f'p_{name}.png')


def md(s, col=None):
    s = html.escape(s or '', quote=False)
    s = re.sub(r"==(.+?)==", lambda m: f'<span class="em"{f" style=color:{col}" if col else ""}>{m.group(1)}</span>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\[([^\]]+)\]", r'<span class="ph">[\1]</span>', s)
    return s


def wheel(size=300, active=None, center=''):
    r = size / 2
    R = r * 0.78
    parts = []
    pts = [(r + R * math.cos(math.radians(-90 + i * 45)), r + R * math.sin(math.radians(-90 + i * 45))) for i in range(8)]
    poly = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    parts.append(f'<polygon points="{poly}" fill="none" stroke="{C["ink"]}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>')
    for i, ((x, y), (t, c)) in enumerate(zip(pts, NODES)):
        on = active is None or i in active
        rr = r * 0.2
        txt = '#17141C' if c == C['yellow'] else '#fff'
        op = '1' if on else '.28'
        parts.append(f'<g opacity="{op}"><circle cx="{x:.1f}" cy="{y + 4:.1f}" r="{rr:.1f}" fill="{C["ink"]}"/>'
                     f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="{c}" stroke="{C["ink"]}" stroke-width="2.5"/>'
                     f'<text x="{x:.1f}" y="{y - rr * 0.12:.1f}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="{rr * 0.62:.1f}" fill="{txt}">{i + 1}</text>'
                     f'<text x="{x:.1f}" y="{y + rr * 0.5:.1f}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="{rr * 0.3:.1f}" fill="{txt}">{t.upper()}</text></g>')
    return f'<svg class="wheel" width="{size}" height="{size}" viewBox="0 0 {size} {size}">{"".join(parts)}{center}</svg>'


# ---------- bloques ----------
def numbered(items, col):
    return '<ol class="num">' + ''.join(f'<li><span class="n" style="background:{col}">{i}</span><span>{md(t)}</span></li>' for i, t in enumerate(items, 1)) + '</ol>'


def checklist(items, col):
    return '<ul class="chk">' + ''.join(f'<li><span class="box" style="border-color:{col}"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" stroke="{col}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>{md(t)}</span></li>' for t in items) + '</ul>'


def template(label, lines, col, chip='Copia y pega'):
    body = ''.join(f'<div class="ln">{md(l)}</div>' for l in lines)
    return f'<div class="card tpl" style="--c:{col}"><div class="tpl-h"><span class="chip" style="background:{col}">{chip}</span><span class="lbl">{html.escape(label)}</span></div><div class="tpl-b">{body}</div></div>'


def sticker(label, text, col, dark=False, rot=-1.2):
    cls = 'stk dark' if dark else 'stk'
    return f'<div class="{cls}" style="--c:{col};transform:rotate({rot}deg)"><div class="stk-l" style="background:{col}">{html.escape(label)}</div><div>{md(text)}</div></div>'


def flash(lines):
    return '<div class="flash">' + ''.join(f'<div class="fl">“{html.escape(l)}”</div>' for l in lines) + '</div>'


def header(kick, col, title, lede, pose, pose_h=230, flip=False, dark_kick=False):
    kc = C['ink'] if dark_kick else '#fff'
    fl = ' style="transform:scaleX(-1)"' if flip else ''
    pose_html = f'<img class="pose" src="{img(pose)}" style="height:{pose_h}px"{fl.replace(" style=", " data-x=") if False else ""}>' if pose else ''
    if flip and pose:
        pose_html = f'<img class="pose" src="{img(pose)}" style="height:{pose_h}px;transform:scaleX(-1)">'
    return f'''<div class="hd"><div class="hd-t">
  <span class="kick" style="background:{col};color:{kc}">{html.escape(kick)}</span>
  <h1>{md(title, col)}</h1>{f'<p class="lede">{md(lede)}</p>' if lede else ''}</div>{pose_html}</div>'''


def page(inner, cls=''):
    return f'<section class="page {cls}"><div class="bok b1"></div><div class="bok b2"></div><div class="bok b3"></div>{inner}</section>'


P = []

# 1. Portada
P.append(page(f'''
<div class="stamp">Comentaste <b>PEPINO</b></div>
<div class="cv-t">La Fórmula de<br><span class="big8">8 pasos</span><span class="em" style="color:{C['orange']}">para contenido viral</span></div>
<p class="cv-s">La estructura que uso para que la gente <b>vea el video hasta el final</b>, comente y te escriba. Róbatela, pégala en tu próximo guion y graba.</p>
<div class="cv-art">{wheel(380)}<img class="robo" src="{img('robo')}"><div class="tag t1" style="background:{C['yellow']}">¡me la robé!</div></div>
<div class="card how"><div class="how-h">Cómo usar este PDF</div>{numbered(["Mira el **mapa**: son 8 piezas, siempre en el mismo orden.", "Copia las **plantillas** de cada paso y cambia lo que está entre [corchetes].", "Usa el **prompt final** y la IA te arma el guion completo en 1 minuto."], C['orange'])}</div>
<div class="by">por <b>Jhei Trujillo</b> · @jheitrujillob</div>
''', 'cover'))

# 2. Mapa
rows = [('0–3 s', 'Frena el scroll'), ('3–6 s', 'Dice qué se va a llevar'), ('6–15 s', 'Primera prueba de que vale la pena'),
        ('1 frase', 'Evita que se vaya'), ('15–25 s', 'Sube el nivel'), ('1 frase', 'Abre la curiosidad otra vez'),
        ('25–40 s', 'Tu mejor dato, al final'), ('5 s', 'Comentario, guardado o venta')]
maprows = ''.join(f'<div class="mr"><span class="mdot" style="background:{c};color:{"#17141C" if c == C["yellow"] else "#fff"}">{i + 1}</span><span class="mn">{t}</span><span class="mw">{w}</span><span class="mt">{tm}</span></div>'
                  for i, ((t, c), (tm, w)) in enumerate(zip(NODES, rows)))
P.append(page(header('El mapa', C['ink'], 'Las 8 piezas, ==en orden==', 'Un video de 30 a 60 segundos. Cada pieza tiene un trabajo: si una falla, la gente se va.', 'presenta', 240)
              + f'<div class="map">{wheel(330)}<div class="card mlist">{maprows}</div></div>'))

# 3. Gancho
P.append(page(header('Paso 1 · Gancho', C['orange'], 'Frena el scroll en ==3 segundos==', 'Lo primero que dices y lo primero que se ve. Si no genera curiosidad o choque, nada de lo demás importa.', 'sorprendido')
              + template('6 ganchos para copiar', ['Dejé de [hacer algo común] y pasó esto…', 'Nadie te dice esto sobre [tema].', 'Si [haces X], estás perdiendo [clientes].', 'Gasté [cifra] en [cosa] para que tú no tengas que hacerlo.', 'Así [logré resultado] en [tiempo corto].', 'El error número 1 de [tu cliente ideal].'], C['orange'])
              + sticker('Tu sello', 'Acompaña el gancho con una **acción visual** en el primer segundo: cancelar algo, romper algo, mostrar un número grande. El ojo decide antes que el oído.', C['orange'], True, -1)))

# 4. Promesa
P.append(page(header('Paso 2 · Promesa', C['pink'], 'Dile qué se ==va a llevar==', 'La promesa responde la pregunta que todos se hacen: ¿por qué sigo viendo esto?', 'presenta', flip=True)
              + template('Promesas claras', ['En [30] segundos te muestro [resultado concreto].', 'Te voy a dar [3] [cosas] que puedes usar hoy.', 'Quédate hasta el final: el [paso 3] es el que más [vende].', 'Te explico cómo [lo hice] para que lo copies.'], C['pink'])
              + sticker('Listo cuando', 'La persona sabe **cuántas cosas** va a recibir y **qué gana** con ellas. Nada de “hoy vamos a hablar de…”.', C['pink'], False, 1)))

# 5. Valor
steps = ''.join(f'<div class="vs" style="--c:{c};margin-left:{i * 34}px"><span class="vn" style="background:{c}">Valor {i + 1}</span><span>{md(t)}</span></div>'
                for i, (c, t) in enumerate([(C['violet'], 'Algo **útil y fácil**. Demuestra que no estás perdiendo su tiempo.'),
                                            (C['aqua'], 'Algo **que no sabía**. Aquí sube la retención.'),
                                            (C['green'], 'Tu **mejor carta**: el número, el truco, el resultado real.')]))
P.append(page(header('Pasos 3, 5 y 7 · Valor', C['violet'], 'Entrega valor ==en escalera==', 'Tres entregas, de menor a mayor. El mejor dato va de último para que valga la pena quedarse.', 'explica')
              + f'<div class="stairs">{steps}</div>'
              + f'<div class="card pad">{checklist(["Una idea por bloque, máximo **2 frases**.", "Algo que se **vea**: una tarjeta, un número, un antes y después.", "Habla de **resultados**, no de teoría."], C["violet"])}</div>'))

# 6. Loops
P.append(page(header('Pasos 4 y 6 · Loops', C['yellow'], 'Abre un loop ==antes de que se vaya==', 'Una frase que deja algo pendiente. El cerebro no soporta quedarse sin el final, entonces se queda.', 'sorprendido', flip=True, dark_kick=True)
              + flash(['Pero hay una cosa más…', 'Pero aquí es donde la mayoría se equivoca…', 'Y lo que viene ahora fue lo que cambió todo…', 'Esto funciona, pero no es lo más importante…', 'Espera, porque el último es el que más me ha hecho vender…'])
              + sticker('Si te atascas', 'Pon el loop **justo antes** de cada valor, nunca después. Y cambia el ritmo: una pausa, una pantalla oscura o un zoom hacen que se sienta.', C['yellow'], False, -1)))

# 7. CTA
words = ['PEPINO', 'MANGO', 'PATO', 'TACO', 'LOCO', 'KIWI']
wchips = ''.join(f'<span class="wchip" style="background:{c};transform:rotate({r}deg)">{w}</span>' for w, c, r in zip(words, [C['green'], C['yellow'], C['orange'], C['pink'], C['violet'], C['aqua']], [-4, 3, -2, 4, -3, 2]))
P.append(page(header('Paso 8 · CTA', C['red'], 'Pide ==una sola cosa==', 'Comentar, guardar o escribirte. Una sola acción, clara y fácil de hacer en dos segundos.', 'saluda')
              + f'<div class="ctacard"><div class="cc-t">Comenta <span class="kw">«PEPINO»</span></div><div class="cc-s">y te la mando completa</div></div>'
              + template('Llamados a la acción', ['Comenta [PALABRA] y te mando [recurso] por DM.', 'Guárdalo para cuando grabes tu próximo video.', 'Mándaselo a alguien que [tenga este problema].', 'Si quieres que lo haga por ti, escríbeme [PALABRA].'], C['red'])
              + f'<div class="card pad words"><div class="w-h">El truco de la <b>palabra rara</b></div><p>Que no tenga nada que ver con el video. Es corta, el autocorrector no la cambia y la gente comenta por pura curiosidad.</p><div class="wrow">{wchips}</div></div>'))

# 8. Ejemplo
ex = [('Gancho', 'Perdí 20 ventas por responder tarde en WhatsApp.', 'Chat con 20 mensajes sin leer'),
      ('Promesa', 'Te doy 3 cambios que hice para no volver a perderlas.', '3 casillas vacías'),
      ('Valor 1', 'Respuesta automática en menos de un minuto.', 'Reloj: 00:45'),
      ('Loop 1', 'Pero hay una cosa más…', 'Pantalla oscura'),
      ('Valor 2', 'Preguntar qué necesita antes de dar el precio.', 'Burbuja de pregunta'),
      ('Loop 2', 'Pero aquí es donde la mayoría se equivoca…', 'Pantalla oscura'),
      ('Valor 3', 'Seguimiento a las 24 horas: ahí cerré la mitad.', 'Notificación de pago'),
      ('CTA', 'Comenta MANGO y te paso los mensajes.', 'Botón “Comenta MANGO”')]
exrows = ''.join(f'<div class="er"><span class="ep" style="background:{c};color:{"#17141C" if c == C["yellow"] else "#fff"}">{p}</span><span class="es">“{s}”</span><span class="ev">{v}</span></div>'
                 for (p, s, v), (_, c) in zip(ex, NODES))
P.append(page(header('Ejemplo completo', C['aqua'], 'Un guion con ==las 8 piezas==', 'Tema de ejemplo: vender por WhatsApp. Cambia el tema y conserva la estructura.', 'explica', 220, flip=True)
              + f'<div class="card ex"><div class="er eh"><span>Pieza</span><span>Lo que dices</span><span>En pantalla</span></div>{exrows}</div>'))

# 9. Prompt
P.append(page(header('Atajo con IA', C['violet'], 'Que la IA te arme ==el guion==', 'Pega esto en Claude o ChatGPT, llena los corchetes y tendrás tu guion listo para grabar.', 'frente', 220)
              + template('Prompt de guion viral', ['Eres mi guionista de reels. Escribe un guion de [40] segundos sobre [tema] para [cliente ideal], en español, con frases cortas y como si yo hablara.', '', 'Usa esta estructura en orden y marca cada parte:', '1. Gancho (máx. 3 segundos, curiosidad o choque)', '2. Promesa (qué se va a llevar y cuántas cosas)', '3. Valor 1 (fácil y útil)', '4. Loop 1 (frase que deja algo pendiente)', '5. Valor 2 (algo que no sabía)', '6. Loop 2', '7. Valor 3 (mi mejor dato o resultado real: [dato])', '8. CTA: “Comenta [PALABRA RARA] y te mando [recurso]”', '', 'Al lado de cada parte sugiere qué mostrar en pantalla. Dame 3 opciones de gancho.'], C['violet'], 'Prompt')))

# 10. Checklist
P.append(page(header('Antes de publicar', C['green'], 'Revisa estas ==7 cosas==', '', 'captura', 220)
              + f'<div class="card pad">{checklist(["El gancho se entiende **sin sonido** (texto en pantalla).", "La promesa dice **cuántas cosas** y qué gana.", "Hay **2 loops**, antes del valor 2 y del valor 3.", "El mejor dato está **al final**, no al inicio.", "Cada escena dura **menos de 4 segundos**.", "El CTA pide **una sola acción** con una palabra rara.", "Subtítulos grandes y nada tapado por los botones de Instagram."], C["green"])}</div>'
              + '<div class="credit">Fórmula adaptada de un reel de @peter.visuals y llevada al español con ejemplos propios.</div>'))

# 11. Final
P.append(page(f'''<a class="whole" href="{LINK}"></a>
<div class="fin-art"><img src="{img('saluda')}"><div class="tag t2" style="background:{C['pink']}">esto es solo el inicio</div></div>
<div class="fin-t">¿Quieres que tus videos<span class="em" style="color:{C['orange']}">también vendan?</span></div>
<p class="fin-p">La fórmula te trae <b>vistas y comentarios</b>. Si quieres convertir esas vistas en <b>clientes</b>, en mi bio encuentras mis recursos gratis y la forma de trabajar conmigo.</p>
<div class="fin-b">{''.join(f'<div class="fb" style="--c:{c}"><span class="fck" style="background:{c}">✓</span><span>{md(t)}</span></div>' for c, t in [(C['orange'], '**Más plantillas** de guiones y ganchos'), (C['violet'], '**Estrategias con IA** para crear más rápido'), (C['aqua'], '**Sistemas de venta** por DM y WhatsApp'), (C['green'], '**Lo que me funciona** con +2.000 clientes')])}</div>
<div class="btn-row"><a class="bigbtn" href="{LINK}">Quiero más recursos →</a></div>
<p class="fin-n">Toca el botón · <b>@jheitrujillob</b></p>''', 'final'))

CSS = f'''
@font-face{{font-family:Inter;font-weight:500;src:url({uri(FONTS / 'Inter_500.woff2')})}}
@font-face{{font-family:Inter;font-weight:700;src:url({uri(FONTS / 'Inter_700.woff2')})}}
@font-face{{font-family:Inter;font-weight:800;src:url({uri(FONTS / 'Inter_800.woff2')})}}
@font-face{{font-family:Inter;font-weight:900;src:url({uri(FONTS / 'Inter_900.woff2')})}}
@font-face{{font-family:'Instrument Serif';font-style:italic;src:url({uri(FONTS / 'InstrumentSerif-Italic.ttf')})}}
@font-face{{font-family:Mono;src:url({uri(FONTS / 'JetBrainsMono_500.woff2')})}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{background:{C['bg']};-webkit-print-color-adjust:exact;print-color-adjust:exact}}
body{{font-family:Inter,sans-serif;color:{C['ink']};width:720px}}
.page{{position:relative;width:720px;padding:46px 44px 44px;background:{C['bg']};overflow:hidden;break-after:page}}
.page>*{{position:relative;z-index:1}}
.bok{{position:absolute!important;z-index:0!important;border-radius:50%;filter:blur(2px)}}
.b1{{width:260px;height:260px;right:-80px;top:-70px;background:radial-gradient(circle,#FFD3B8 0,rgba(255,211,184,0) 70%)}}
.b2{{width:320px;height:320px;left:-140px;top:42%;background:radial-gradient(circle,#F9D7E6 0,rgba(249,215,230,0) 70%)}}
.b3{{width:220px;height:220px;right:-40px;bottom:-60px;background:radial-gradient(circle,#DCD5FF 0,rgba(220,213,255,0) 70%)}}
b{{font-weight:800}}
.em{{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400}}
.ph{{color:{C['orange']};font-weight:700}}
.card{{background:{C['card']};border:2.5px solid {C['ink']};border-radius:22px;box-shadow:6px 7px 0 {C['ink']};margin-bottom:24px}}
.pad{{padding:22px 24px}}
/* header */
.hd{{display:flex;align-items:flex-end;gap:10px;margin-bottom:22px}}
.hd-t{{flex:1;padding-bottom:10px}}
.kick{{display:inline-block;font-weight:900;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:8px 14px;border-radius:999px;border:2.5px solid {C['ink']};box-shadow:3px 3px 0 {C['ink']};transform:rotate(-2deg);margin-bottom:16px}}
h1{{font-weight:900;font-size:44px;line-height:1.02;letter-spacing:-.02em}}
h1 .em{{font-size:52px;display:block;line-height:1}}
.lede{{font-size:17px;line-height:1.45;color:{C['muted']};margin-top:12px;font-weight:500}}
.pose{{flex:none;filter:drop-shadow(0 8px 0 rgba(23,20,28,.10));margin-bottom:-6px}}
/* listas */
.num{{list-style:none;display:flex;flex-direction:column;gap:12px}}
.num li{{display:flex;gap:14px;align-items:flex-start;font-size:16.5px;line-height:1.4}}
.num .n{{flex:none;width:32px;height:32px;border-radius:50%;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid {C['ink']};font-size:15px}}
.chk{{list-style:none;display:flex;flex-direction:column;gap:14px}}
.chk li{{display:flex;gap:14px;align-items:flex-start;font-size:16.5px;line-height:1.4}}
.chk .box{{flex:none;width:28px;height:28px;border:3px solid;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center}}
.chk svg{{width:20px;height:20px}}
/* plantilla */
.tpl-h{{display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:2px dashed {C['line']}}}
.chip{{color:#fff;font-weight:900;font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;padding:6px 11px;border-radius:999px;border:2px solid {C['ink']}}}
.tpl-h .lbl{{font-weight:800;font-size:16px}}
.tpl-b{{padding:16px 22px 20px;font-family:Mono,monospace;font-size:14.5px;line-height:1.55}}
.tpl-b .ln{{min-height:10px;padding-left:16px;position:relative}}
.tpl-b .ln:before{{content:'';position:absolute;left:0;top:.62em;width:7px;height:7px;border-radius:50%;background:var(--c)}}
.tpl-b .ln:empty:before{{display:none}}
/* sticker */
.stk{{background:{C['card']};border:2.5px solid {C['ink']};border-radius:18px;padding:16px 20px 18px;font-size:16px;line-height:1.45;box-shadow:5px 6px 0 var(--c);margin:4px 6px 18px}}
.stk.dark{{background:{C['ink']};color:#F5F0EB;box-shadow:5px 6px 0 var(--c)}}
.stk-l{{display:inline-block;font-weight:900;font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;padding:5px 10px;border-radius:8px;color:#fff;margin-bottom:8px}}
.stk:not(.dark) .stk-l[style*="FFC21A"],.stk .stk-l[style*="FFC21A"]{{color:{C['ink']}}}
/* portada */
.cover{{padding-top:40px}}
.stamp{{display:inline-block;border:3px solid {C['green']};color:{C['green']};font-weight:900;font-size:15px;letter-spacing:.14em;text-transform:uppercase;padding:8px 16px;border-radius:12px;transform:rotate(-4deg);background:rgba(255,255,255,.6);margin-bottom:22px}}
.stamp b{{font-size:17px}}
.cv-t{{font-weight:900;font-size:50px;line-height:1;letter-spacing:-.025em}}
.big8{{display:inline-block;background:{C['orange']};color:#fff;padding:0 16px 4px;border-radius:16px;border:3px solid {C['ink']};box-shadow:5px 5px 0 {C['ink']};transform:rotate(-1.5deg);margin:8px 0 6px;font-size:66px}}
.cv-t .em{{display:block;font-size:58px;margin-top:4px}}
.cv-s{{font-size:18px;line-height:1.45;color:{C['muted']};margin:16px 0 4px;font-weight:500;max-width:600px}}
.cv-art{{position:relative;height:430px;margin:6px 0 20px}}
.cv-art .wheel{{position:absolute;right:-10px;top:20px}}
.robo{{position:absolute;left:20px;bottom:0;height:420px;filter:drop-shadow(0 10px 0 rgba(23,20,28,.12))}}
.tag{{position:absolute;font-weight:900;font-size:16px;padding:8px 14px;border-radius:12px;border:2.5px solid {C['ink']};box-shadow:3px 3px 0 {C['ink']}}}
.t1{{left:250px;top:24px;transform:rotate(-6deg)}}
.how{{padding:20px 24px}}
.how-h{{font-weight:900;font-size:19px;margin-bottom:14px}}
.by{{text-align:center;font-size:15px;color:{C['muted']}}}
/* mapa */
.map{{display:flex;flex-direction:column;align-items:center;gap:8px}}
.mlist{{width:100%;padding:8px 18px}}
.mr{{display:grid;grid-template-columns:36px 92px 1fr 74px;align-items:center;gap:12px;padding:11px 0;border-top:2px dashed {C['line']};font-size:15.5px}}
.mr:first-child{{border-top:0}}
.mdot{{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;border:2px solid {C['ink']}}}
.mn{{font-weight:900}}
.mw{{color:#3a3440}}
.mt{{font-family:Mono,monospace;font-size:13px;color:{C['muted']};text-align:right}}
/* valor */
.stairs{{display:flex;flex-direction:column;gap:14px;margin-bottom:26px}}
.vs{{display:flex;align-items:center;gap:14px;background:{C['card']};border:2.5px solid {C['ink']};border-radius:18px;padding:14px 18px;box-shadow:5px 5px 0 var(--c);font-size:16px;line-height:1.4;max-width:580px}}
.vn{{flex:none;color:#fff;font-weight:900;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:7px 11px;border-radius:10px;border:2px solid {C['ink']}}}
/* loops */
.flash{{background:{C['ink']};border-radius:24px;padding:26px 28px;margin-bottom:24px;box-shadow:6px 7px 0 {C['yellow']}}}
.fl{{font-family:'Instrument Serif',serif;font-style:italic;font-size:27px;line-height:1.2;color:{C['yellow']};padding:10px 0;border-top:1px solid rgba(255,255,255,.12)}}
.fl:first-child{{border-top:0}}
/* cta */
.ctacard{{background:{C['red']};border:3px solid {C['ink']};border-radius:26px;box-shadow:7px 8px 0 {C['ink']};padding:24px;text-align:center;color:#fff;margin:0 30px 26px;transform:rotate(-1deg)}}
.cc-t{{font-weight:900;font-size:40px;letter-spacing:-.02em}}
.kw{{background:#fff;color:{C['red']};padding:0 12px;border-radius:12px}}
.cc-s{{font-family:'Instrument Serif',serif;font-style:italic;font-size:26px;margin-top:6px}}
.words .w-h{{font-size:19px;font-weight:700;margin-bottom:6px}}
.words p{{font-size:16px;line-height:1.45;color:#3a3440}}
.wrow{{display:flex;flex-wrap:wrap;gap:12px;margin-top:16px}}
.wchip{{color:#fff;font-weight:900;font-size:17px;letter-spacing:.04em;padding:8px 14px;border-radius:12px;border:2.5px solid {C['ink']};box-shadow:3px 3px 0 {C['ink']}}}
.wchip[style*="FFC21A"]{{color:{C['ink']}}}
/* ejemplo */
.ex{{padding:6px 18px}}
.er{{display:grid;grid-template-columns:92px 1fr 150px;gap:14px;align-items:center;padding:12px 0;border-top:2px dashed {C['line']}}}
.er:first-child,.eh+.er{{border-top:0}}
.eh{{font-family:Mono,monospace;font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:{C['muted']};padding:12px 0 8px;border-bottom:2px solid {C['ink']}}}
.ep{{font-weight:900;font-size:12.5px;text-align:center;padding:6px 4px;border-radius:9px;border:2px solid {C['ink']};text-transform:uppercase;letter-spacing:.04em}}
.es{{font-family:'Instrument Serif',serif;font-style:italic;font-size:21px;line-height:1.15}}
.ev{{font-size:13.5px;color:#3a3440;line-height:1.35}}
.credit{{text-align:center;font-size:14px;color:{C['muted']};margin-top:4px}}
/* final */
.final{{text-align:center;padding-top:30px}}
.whole{{position:absolute!important;inset:0;z-index:5!important}}
.fin-art{{position:relative;height:330px;margin-bottom:14px}}
.fin-art img{{height:330px;filter:drop-shadow(0 10px 0 rgba(23,20,28,.12))}}
.t2{{right:60px;top:40px;transform:rotate(5deg);color:#fff}}
.fin-t{{font-weight:900;font-size:42px;line-height:1.05;letter-spacing:-.02em}}
.fin-t .em{{display:block;font-size:56px}}
.fin-p{{font-size:17.5px;line-height:1.45;color:#3a3440;margin:16px auto 22px;max-width:580px}}
.fin-b{{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left;margin-bottom:28px}}
.fb{{display:flex;gap:10px;align-items:center;background:{C['card']};border:2.5px solid {C['ink']};border-radius:16px;padding:12px 14px;font-size:15px;line-height:1.3;box-shadow:4px 4px 0 var(--c)}}
.fck{{flex:none;width:26px;height:26px;border-radius:50%;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid {C['ink']}}}
.btn-row{{display:flex;justify-content:center}}
.bigbtn{{display:block;width:100%;background:{C['orange']};color:#fff;font-weight:900;font-size:26px;text-decoration:none;padding:22px;border-radius:20px;border:3px solid {C['ink']};box-shadow:6px 7px 0 {C['ink']}}}
.fin-n{{font-size:14px;color:{C['muted']};margin-top:16px}}
'''

doc = f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>La Fórmula de 8 Pasos para Contenido Viral</title><style>{CSS}</style></head><body>{"".join(P)}</body></html>'
hp = OUT.with_suffix('.html')
hp.write_text(doc, encoding='utf-8')

from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell')
    pg = br.new_page(viewport={'width': 720, 'height': 1280})
    pg.goto(hp.as_uri(), wait_until='networkidle')
    pg.evaluate('document.fonts.ready')
    hs = pg.evaluate("""() => {const ps=[...document.querySelectorAll('.page')];const hs=ps.map(e=>Math.ceil(e.getBoundingClientRect().height));
      const st=document.createElement('style');st.textContent=hs.map((h,i)=>`@page p${i}{size:720px ${h}px;margin:0} .page:nth-of-type(${i+1}){page:p${i}}`).join('\\n');document.head.appendChild(st);return hs}""")
    print(hs)
    pg.pdf(path=str(OUT), print_background=True, prefer_css_page_size=True)
    br.close()
hp.unlink()
print('OK', OUT)
