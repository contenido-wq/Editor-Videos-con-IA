import json,time,sys
from concurrent.futures import ThreadPoolExecutor
from kie import *
ref=upload('sheet_char.png','jt_sheet.png')
STYLE=(" Use the exact man from the character sheet reference (the headless figure shows his outfit, the big portrait shows his face): wavy dark quiff with faded sides, thick eyebrows, short stubble, silver hoop earrings, tattooed forearms, oversized black t-shirt, loose black trousers, black sneakers."
 " Same illustration style as the sheet: painterly semi-flat editorial illustration, deep dark teal palette, warm orange-gold rim light, subtle paper grain, cinematic depth. Vertical 9:16 full-bleed single scene, not a character sheet, no text, no letters, no logos, no watermarks."
 " Keep the main subject in the middle 60% of the frame height, leave the bottom quarter calm and darker.")
S={
'iceberg':"A giant iceberg seen in cross section at sea. The man stands proudly on the small tip above the water, lit by a golden spotlight with little floating heart icons. Below the waterline the enormous hidden mass of ice contains many small warm-lit vignettes of the same man struggling over years: working at a laptop at night, filming with a camera, tired with coffee, crumpled papers.",
'influencer':"Seen from behind, the man sits alone on the edge of a dark room looking at his glowing phone. From the phone rises a huge bright stage where a glamorous successful influencer is cheered by a crowd with floating likes and hearts, making the man look small.",
'ia':"The man sits at a desk with a laptop, looking worried over his shoulder while a gigantic original robot looms behind him: matte graphite rounded body, smooth egg-shaped head with one horizontal teal light visor, long thin cable-like arms, not resembling any movie or comic character; its hands reach toward his work, camera and notebook.",
'noche':"3 AM, a tiny bedroom office: the man works alone, exhausted but determined, lit only by his laptop screen, cold coffee cups, crumpled papers on the floor, a camera on a tripod, a window showing a sleeping city with mountains.",
'escalera':"The man climbs a very long stone staircase with eight distinct giant steps up a mountain toward a golden sunrise; the lower steps behind him hold an old computer, a photo camera, broken pieces and fallen paper; he is on the eighth step looking forward.",
'semilla':"The man kneels on rich earth planting a small glowing sapling with his hands, and behind him rises an immense majestic tree with golden light in its leaves and deep roots visible underground.",
'dios':"The man stands on a hill at dawn with open arms and eyes closed, face lifted, a warm divine golden light pouring from parting clouds over him, peaceful and grateful.",
}
def one(kv):
    k,p=kv
    t=create({"model":"nano-banana-pro","input":{"prompt":p+STYLE,"image_input":[ref],"aspect_ratio":"9:16","resolution":"2K","output_format":"png"}})
    u=wait(t) if t else None
    if u: dl(u,f'img/{k}.png')
    print(k,bool(u),flush=True)
only=sys.argv[1:] or list(S)
with ThreadPoolExecutor(7) as ex: list(ex.map(one,[(k,S[k]) for k in only]))
mus=create({"model":"ai-music-api/generate","input":{"custom_mode":True,"instrumental":True,"model":"V6","title":"Ocho anos","style":"hopeful reflective cinematic instrumental, warm felt piano, soft ambient pads, gentle building pulse in the second half, uplifting, 82 bpm, no vocals","negative_tags":"vocals, singing, choir, lyrics, sad, epic drums"}}) if not sys.argv[1:] else None
if mus:
    json.dump({'mus':mus},open('mus/task.json','w'))
