import json,time,sys
from concurrent.futures import ThreadPoolExecutor
from kie import *
ref=upload('sheet_char.png','jt_sheet.png')
STYLE=(" Use the exact man from the character sheet reference (the headless figure shows his outfit, the big portrait shows his face): wavy dark quiff with faded sides, thick eyebrows, short stubble, silver hoop earrings, tattooed forearms, oversized black t-shirt, loose black trousers, black sneakers."
 " Same illustration style as the sheet: painterly semi-flat editorial illustration, deep dark teal palette, warm orange-gold rim light, subtle paper grain, cinematic depth. Vertical 9:16 full-bleed single scene, not a character sheet, no text, no letters, no logos, no watermarks."
 " Keep the main subject in the middle 60% of the frame height, leave the bottom quarter calm and darker.")
S={
'celebra':"The man jumps high in the air celebrating with fists raised, explosive fireworks, confetti and golden light bursting behind him over a night city with mountains, dynamic low angle.",
'soltar':"The man opens his hands and releases heavy iron chains that shatter and turn into golden birds flying upward, wind blowing his shirt, dynamic angle.",
'cinco':"The man peeks through a tiny glowing keyhole-shaped window in a huge dark wall; through it only a brief shiny moment of another person holding a golden trophy is visible.",
'comparar':"The man stands facing a tall mirror in which a glamorous golden version of another successful entrepreneur in a suit looks back, the man comparing himself, dramatic split light.",
'retador':"The man pushes forward through a violent storm with strong wind, rain and lightning, papers flying, teeth clenched, determined, low dynamic angle.",
'carrera':"Two runners crouched at the same starting line of a running track at sunrise: the man and another runner, side by side, ready to sprint, dynamic perspective.",
'admiran':"The man stands on a small stage with a microphone while young entrepreneurs in the foreground look up at him with admiration, warm spotlight.",
'aliado':"The man sprints forward side by side with a friendly original robot companion (matte graphite rounded body, egg-shaped head with one teal visor) that boosts him with a trail of light, motion energy.",
'castillo':"A tall tower of playing cards shaped like a small shop collapses violently in front of the man, cards flying everywhere, he raises his arms in surprise.",
'reloj':"The man holds a huge glowing hourglass with both hands, golden sand streaming inside, he looks straight at the viewer with intensity, sparks around.",
}
def one(kv):
    k,p=kv
    t=create({"model":"nano-banana-pro","input":{"prompt":p+STYLE,"image_input":[ref],"aspect_ratio":"9:16","resolution":"2K","output_format":"png"}})
    u=wait(t) if t else None
    if u: dl(u,f'img/{k}.png')
    print(k,bool(u),flush=True)
only=sys.argv[1:] or list(S)
with ThreadPoolExecutor(7) as ex: list(ex.map(one,[(k,S[k]) for k in only]))
