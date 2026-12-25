import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U={n:upload(f'ref/{n}',n) for n in ['p1.jpg','p2.jpg','style_8.png','style_3.png']}
json.dump(U,open('urls.json','w'))
P=("Create a character turnaround sheet of ONE adult man named J Trujillo, drawn in exactly the same hand-painted storybook illustration style as the THIRD and FOURTH images "
   "(soft gouache and watercolor texture, warm paper grain, simple rounded shapes, small dot eyes, gentle linework, children's picture book look). "
   "His likeness must come from the FIRST and SECOND photos: same face shape, short dark hair with volume on top and short faded sides, short full dark beard, warm smile, "
   "black oversized crew-neck t-shirt, dark trousers, white sneakers, tattoos on both forearms. "
   "Show him full body in 4 poses on a plain warm cream background: front view standing, side view running fast, side view pulling a heavy old suitcase, back view. "
   "No text, no letters, no labels.")
t=create({"model":"google/nano-banana-edit","input":{"prompt":P,"image_urls":[U['p1.jpg'],U['p2.jpg'],U['style_8.png'],U['style_3.png']],"output_format":"png","image_size":"16:9"}})
u=wait(t); print(u); dl(u,'out/sheet.png')
