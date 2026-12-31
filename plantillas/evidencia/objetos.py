"""Genera los objetos 'escenario' (con un panel EN BLANCO: el texto lo pone Remotion, nunca la IA)."""
import sys, os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kie import create, wait, dl
BASE = (" Photorealistic editorial product photography, real materials with visible texture, slight film grain, "
        "vertical 9:16. The blank orange panel is perfectly flat, facing the camera straight on, centered, completely empty: "
        "absolutely no text, no letters, no numbers, no logos, no watermark anywhere.")
S = {
 "carrito": "Top-down view straight from above of a metal supermarket shopping cart on a dark walnut wood floor; inside the cart lies a large flat matte orange rectangular poster board that fills most of the cart.",
 "valla": "A large blank matte orange rectangular billboard on a weathered brick building at dusk in a Latin American city, seen straight from the front, the billboard fills the middle of the frame, moody dark sky above, street below.",
}
def one(k):
    t = create({"model": "nano-banana-pro", "input": {"prompt": S[k] + BASE, "aspect_ratio": "9:16", "resolution": "2K", "output_format": "png"}})
    u = wait(t) if t else None
    if u: dl(u, f"public/obj/{k}.png")
    print(k, bool(u), flush=True)
with ThreadPoolExecutor(3) as ex: list(ex.map(one, sys.argv[1:] or list(S)))
