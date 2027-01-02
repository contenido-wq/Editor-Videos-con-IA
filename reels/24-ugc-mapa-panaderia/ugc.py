"""UGC 'Mapa de la Visibilidad' con Muse en kie.ai (6 créditos por segundo de video, 1 por imagen).
Uso: python3 ugc.py foto        -> ref/panadera.png (referencia de la actriz y el local)
     python3 ugc.py a           -> primer clip (escenas 1 y 2, 7 s)
     python3 ugc.py b c         -> los otros dos, con la misma cara y la voz del clip a"""
import sys, subprocess
from kie import *
FOTO = ("Casual vertical smartphone photo, unretouched, natural window light. A real Colombian woman about 35, warm brown skin, "
    "dark hair tied in a loose low bun with a few loose strands, little make-up, visible skin texture and pores, plain mustard t-shirt "
    "and a flour-dusted beige apron. She stands behind the counter of her small neighbourhood bakery in Colombia, bread on wooden "
    "shelves and a glass display behind her, slightly cluttered and lived-in. Holding a black phone, looking at the camera. "
    "Slight phone-camera grain, not a commercial, no studio lighting. No text, no logos, no watermark.")
BASE = ("Vertical user-generated video shot on a phone, handheld with slight natural shake, natural daylight, real skin texture, "
    "no cinematic grading, not an advertisement. The woman is the one in @Image1, in the same bakery. She speaks Colombian Spanish "
    "(Medellín accent), close and direct, at a natural pace. Ambient bakery sound only, no music. No subtitles, no on-screen text, "
    "no logos, no social media interface, no numbers, no stars. ")
CLIPS = {
    "a": (7, "Shot 1: she looks at her phone, frustrated, then looks up into the camera and says: \"¿Subiste otro video y no lo vio nadie?\" "
             "Shot 2: she sighs, shoulders drop, and says: \"Grabas, editas, publicas… y nada.\""),
    "b": (6, "New camera angle: medium close-up filmed from straight in front by another person, she is not holding the camera. "
             "She raises a black phone next to her face with the screen toward the camera (the screen shows only a photo of bread, "
             "no interface), looks into the lens and says, sincere: \"A veces no es tu producto. Es que no se entiende qué vendes.\""),
    "c": (9, "Shot 1: tight close-up of only her floury hands holding a black phone over the wooden counter next to bread trays, "
             "thumb scrolling a clean plain white screen with no readable text, while her voice says off camera: "
             "\"El Mapa de la Visibilidad te dice qué revisar y qué publicar.\" "
             "Shot 2: medium close-up from straight in front, no phone in her hands, she looks into the camera, smiles a little, "
             "points down with her index finger and says: \"Son nueve dólares. Toca el botón y empieza.\""),
}
def foto():
    t = create({"model": "muse/image-2-0", "input": {"prompt": FOTO, "aspect_ratio": "9:16", "resolution": "2K"}})
    u = wait(t) if t else None
    if u: dl(u, "ref/panadera.png")
    print("foto", bool(u))
def clip(k):
    seg, guion = CLIPS[k]
    inp = {"prompt": BASE + guion, "reference_images": [upload("ref/panadera.jpg", "ugc_panadera.jpg")], "ratio": "9:16", "duration": seg, "resolution": "720p"}
    if k != "a":  # misma voz en todos los clips
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "clip_a.mp4", "-vn", "-ac", "1", f"ref/voz_{k}.wav"], check=True)
        inp["reference_audios"] = [upload(f"ref/voz_{k}.wav", f"ugc_voz_{k}.wav")]
        inp["prompt"] += " Use exactly the same voice as @Audio1."
    t = create({"model": "muse/video-2-0", "input": inp})
    u = wait(t, 1200) if t else None
    if u: dl(u, f"clip_{k}.mp4")
    print(k, bool(u))
from concurrent.futures import ThreadPoolExecutor
if sys.argv[1:] == ["foto"]: foto()
else:
    with ThreadPoolExecutor(3) as ex: list(ex.map(clip, sys.argv[1:]))
