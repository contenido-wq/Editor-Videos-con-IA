"""Anima las tomas clave en kie.ai (bytedance v1-pro-fast, 720p, 5 s). Uso: python3 anim.py 01 02 ..."""
import sys, os
from concurrent.futures import ThreadPoolExecutor
from kie import *
BASE = " Stop-motion clay animation, cinematic, the camera never stops moving, keep exactly the same character, car, colors and lighting. No text, no letters, no cuts."
A = {
 "01": "His hand polishes the orange hood in quick circles, sparkles travel across the paint, the camera glides fast along the car from the hood toward the headlight.",
 "02": "He proudly lifts and jingles the car keys and smiles wider, the camera orbits smoothly around him and the car, lamps swing gently.",
 "03": "Heavy rain falls outside. He pulls the grey tarp up and throws it over the car, covering it completely, then lowers his head. Slow camera push-in.",
 "10": "He pushes the dusty car with effort into the stack, another car drops on top with a burst of dust, the strip of daylight gets smaller.",
 "12": "The camera shoots straight up and away from the tiny man, revealing the endless towers of stacked dusty cars around him, dust drifting.",
 "14": "Rain falls. A single big drop falls slowly and splashes on his open palm, his fingers curl slightly. Slow macro push-in.",
 "17": "His hand pulls the grey tarp completely off the gleaming orange car in one sweeping motion, golden sunlight floods in, dust sparkles, camera pushes forward.",
}
def one(k):
    u = upload(f"img/e{k}.jpg", f"cc_e{k}.jpg")
    t = create({"model": "bytedance/v1-pro-fast-image-to-video", "input": {"prompt": A[k] + BASE, "image_url": u, "resolution": "720p", "duration": "5", "aspect_ratio": "9:16"}})
    r = wait(t, 1500) if t else None
    if r: dl(r, f"vid/a{k}.mp4")
    print(k, bool(r), flush=True)
ks = sys.argv[1:] or [k for k in A if not os.path.exists(f"vid/a{k}.mp4")]
with ThreadPoolExecutor(6) as ex: list(ex.map(one, ks))
