import json,time,sys
from concurrent.futures import ThreadPoolExecutor
from kie import *
ref=upload('sheet_char.png','jt_sheet.png')
STYLE=(" Use the exact man from the character sheet reference (the headless figure shows his outfit, the big portrait shows his face): wavy dark quiff with faded sides, thick eyebrows, short stubble, silver hoop earrings, tattooed forearms, oversized black t-shirt, loose black trousers, black sneakers."
 " Same illustration style as the sheet: painterly semi-flat editorial illustration, deep dark teal palette, warm orange-gold rim light, subtle paper grain, cinematic depth. Vertical 9:16 full-bleed single scene, not a character sheet, no text, no letters, no logos, no watermarks."
 " Keep the main subject in the middle 60% of the frame height, leave the bottom quarter calm and darker.")
S={
'dias':"Living day to day: the man runs hard and sweating inside a giant wooden hamster wheel, chasing a single coin that dangles just out of reach, loose blank paper calendar pages with only empty square grids (absolutely no letters, no numbers) flying around him, stressed face, dynamic angle.",
'meses':"Living month to month: the man stands tired in a small office holding one thin pay envelope, behind him a huge blank wall planner that is only an empty square grid with red X marks and one red circle (absolutely no letters, no numbers), a plain clock without numbers, grey routine mood with a single warm lamp.",
'anos':"Thinking in years: the man stands calm and powerful on a rooftop at golden sunrise with rolled blueprints under his arm, looking over a whole thriving district of buildings and shops he built, vast long horizon, epic low angle.",
}
def one(kv):
    k,p=kv
    t=create({"model":"nano-banana-pro","input":{"prompt":p+STYLE,"image_input":[ref],"aspect_ratio":"9:16","resolution":"2K","output_format":"png"}})
    u=wait(t) if t else None
    if u: dl(u,f'img/{k}.png')
    print(k,bool(u),flush=True)
only=sys.argv[1:] or list(S)
with ThreadPoolExecutor(7) as ex: list(ex.map(one,[(k,S[k]) for k in only]))
