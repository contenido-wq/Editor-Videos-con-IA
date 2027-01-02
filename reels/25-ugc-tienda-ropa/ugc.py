"""UGC 'Mapa de la Visibilidad' · dueña de tienda de ropa (Muse en kie.ai, 6 créditos por segundo).
Uso: python3 ugc.py foto   -> ref/duena.jpg (actriz y local)
     python3 ugc.py video  -> clip.mp4 (una sola toma de 20 s, misma cara y voz de principio a fin)"""
import sys, os, subprocess
from kie import *
FOTO = ("Casual vertical selfie-style smartphone photo, unretouched, soft natural daylight from the shop door. A real Colombian woman "
    "about 30, light brown skin, long dark wavy hair a bit messy, minimal make-up, visible skin texture, plain cream ribbed t-shirt and "
    "jeans. She stands inside her small neighbourhood clothing boutique in Colombia, surrounded by very full clothing racks and folded "
    "stacks, colourful garments, slightly crowded and lived-in. Medium close-up, looking straight into the lens, head in the upper third. "
    "No phone visible in the picture. No price tags with numbers, no text, no logos, no brand prints, no watermark, not a commercial.")
VIDEO = ("Vertical user-generated video recorded with a phone front camera, handheld with slight natural shake, natural daylight, real skin "
    "texture, no cinematic grading, not an advertisement. The woman is the one in @Image1, in the same clothing boutique full of racks. "
    "She looks straight into the lens from the very first frame and starts talking immediately. One continuous take. She speaks "
    "Colombian Spanish with a Medellín accent, close and direct, like telling a friend, at a calm natural pace with short pauses, "
    "with small genuine hand gestures. She says exactly these words and nothing else: "
    "\"Cerré diciembre con ropa guardada. Publicaba cuando me acordaba y sin precio. El problema no era solo la ropa: nadie entendía "
    "qué vendía. Este año voy con un plan. El Mapa de la Visibilidad, nueve dólares. Toca abajo.\" "
    "Performance: resigned and honest at the start, touching a hanger full of clothes; a small realisation on 'nadie entendía qué vendía'; "
    "brighter and determined from 'Este año voy con un plan'; on 'Toca abajo' she points down with her index finger and smiles. "
    "No phone, no screen at any moment. Ambient shop sound only, no music. No subtitles, no on-screen text, no logos, no numbers.")
if sys.argv[1] == "foto":
    t = create({"model": "muse/image-2-0", "input": {"prompt": FOTO, "aspect_ratio": "9:16", "resolution": "2K"}})
    u = wait(t) if t else None
    if u:
        dl(u, "ref/duena.png")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "ref/duena.png", "-vf", "scale=1080:-2", "-q:v", "3", "ref/duena.jpg"], check=True)
    print("foto", bool(u))
else:
    if os.path.exists("tarea.txt"): t = open("tarea.txt").read()  # retomar sin volver a pagar
    else:
        t = create({"model": "muse/video-2-0", "input": {"prompt": VIDEO, "reference_images": [upload("ref/duena.jpg", "ugc_ropa_duena.jpg")],
                    "ratio": "9:16", "duration": 20, "resolution": "720p"}})
        if t: open("tarea.txt", "w").write(t)
    u = wait(t, 570) if t else None
    if u: dl(u, "clip.mp4")
    print("video", bool(u))
