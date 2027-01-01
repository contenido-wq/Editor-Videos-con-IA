"""Referencia de personaje y cuadros del storyboard. Uso: python3 gen.py [hoja|g1|g2]  (kie.ai)"""
import json, sys
from kie import *
E = json.load(open("escenas.json"))
ESTILO = (" Handcrafted stylized 3D clay animation look, like a high-end stop-motion miniature rendered in Blender: matte clay skin with visible texture, sculpted hair strands, felt and fabric clothing, miniature sets with real material texture, cinematic lighting, shallow depth of field, rich volumetric light. Absolutely no text, no letters, no numbers, no logos, no badges, no license plate characters, no watermark.")
HOMBRE = "the car seller: a Colombian man about 45, square friendly face, thick black moustache and light stubble, slicked back black hair with grey temples, white shirt, bright ORANGE bomber jacket, dark jeans, brown boots"
CARRO = "his car: one compact vintage two-door coupe of ORIGINAL design (not any real brand), round headlights, chrome bumpers, glossy bright orange paint"
def img(prompt, refs, ar, res, out):
    inp = {"prompt": prompt, "aspect_ratio": ar, "resolution": res, "output_format": "png"}
    if refs: inp["image_input"] = refs
    t = create({"model": "nano-banana-pro", "input": inp}); u = wait(t) if t else None
    if u: dl(u, out)
    print(out, bool(u), flush=True)
def hoja():
    img("Model sheet of an ORIGINAL character and his car. Plain warm grey studio background. Top row: " + HOMBRE + " in full body front view, side view and back view. Middle row: four head close-ups of the same man: proud smile, worried, sleeping peacefully, and very old with white hair and white moustache and beard. Bottom row: " + CARRO + " in three quarter view and side view." + ESTILO, None, "4:5", "2K", "img/personaje.png")
    from PIL import Image
    Image.open("img/personaje.png").convert("RGB").resize((1600, 2000), Image.LANCZOS).save("img/personaje.jpg", quality=88)
def grid(a, out):
    refs = [upload("img/personaje.jpg", "cc_personaje.jpg")]
    panels = " ".join(f"Panel {i+1}: {E[a+i]['img']}." for i in range(9))
    img("Storyboard contact sheet: a strict 3 columns by 3 rows grid of 9 equal vertical 9:16 panels, separated by thin pure white gutters, reading left to right and top to bottom. The man in the panels is always " + HOMBRE + ", exactly the character from the reference image (older with grey or white hair only where stated); the orange car is always " + CARRO + ", exactly the one in the reference. The workshop is the same cosy garage showroom with wooden shelves and hanging lamps, on a street of a Colombian mountain town. " + panels + " In every panel keep the main subject in the upper two thirds and leave the lower part calm for subtitles." + ESTILO, refs, "9:16", "4K", out)
pasos = {"hoja": hoja, "g1": lambda: grid(0, "img/grid1.png"), "g2": lambda: grid(9, "img/grid2.png")}
for p in sys.argv[1:] or list(pasos): pasos[p]()
