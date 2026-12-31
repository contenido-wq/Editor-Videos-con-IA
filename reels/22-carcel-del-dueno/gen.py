"""Referencias y cuadros del storyboard. Uso: python3 gen.py [hoja|mundo|g1|g2]  (kie.ai, nano-banana-pro)"""
import json, sys
from kie import *
E = json.load(open("escenas.json"))
ESTILO = (" Handcrafted stylized 3D clay animation look, like a high-end stop-motion miniature rendered in Blender: matte clay skin with visible texture, sculpted hair strands, felt and fabric clothing, miniature sets with real material texture, cinematic lighting, shallow depth of field, rich volumetric light. Absolutely no text, no letters, no numbers, no logos, no watermark.")
HOMBRE = ("the baker: a Colombian man about 40, round friendly face, thick dark eyebrows, short dark messy hair, short dark beard, cream linen shirt with rolled sleeves, a worn bright ORANGE apron, brown trousers, floury hands")
def img(prompt, refs, ar, res, out):
    inp = {"prompt": prompt, "aspect_ratio": ar, "resolution": res, "output_format": "png"}
    if refs: inp["image_input"] = refs
    t = create({"model": "nano-banana-pro", "input": inp}); u = wait(t) if t else None
    if u: dl(u, out)
    print(out, bool(u), flush=True)
def hoja():
    img("Character model sheet of an ORIGINAL character, " + HOMBRE + ". Plain warm grey studio background. Top row: full body front view, side view, back view. Bottom row: four head close-ups of the same man: proud smile, worried, sleeping peacefully, and very old with white hair and white beard. Consistent proportions." + ESTILO, None, "16:9", "2K", "img/personaje.png")
def mundo():
    img("Environment reference sheet, 2x2 grid of four empty miniature sets with thin white gutters: (1) cosy old bakery interior with wood-fired brick oven glowing orange and wooden shelves; (2) rainy cobblestone street of a Colombian mountain town at blue dawn with the bakery front door and window; (3) narrow prison cell whose walls are made entirely of stacked hard bread loaves like stone bricks, tiny high opening; (4) sunny street with another small bakery stall across the road. No people." + ESTILO, None, "16:9", "2K", "img/mundo.png")
def grid(a, out):
    refs = [upload("img/personaje.jpg", "cd_personaje.jpg"), upload("img/mundo.jpg", "cd_mundo.jpg")]
    panels = " ".join(f"Panel {i+1}: {E[a+i]['img']}." for i in range(9))
    img("Storyboard contact sheet: a strict 3 columns by 3 rows grid of 9 equal vertical 9:16 panels, separated by thin pure white gutters, reading left to right and top to bottom. The man in the panels is always " + HOMBRE + ", exactly the character from the first reference image (older with grey or white hair only where stated); the sets follow the second reference image. " + panels + " In every panel keep the main subject in the upper two thirds and leave the lower part calm for subtitles." + ESTILO, refs, "9:16", "4K", out)
pasos = {"hoja": hoja, "mundo": mundo, "g1": lambda: grid(0, "img/grid1.png"), "g2": lambda: grid(9, "img/grid2.png")}
for p in sys.argv[1:] or list(pasos): pasos[p]()
