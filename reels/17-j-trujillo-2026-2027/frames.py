import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json'))
U['sheet']=upload('out/sheet.png','sheet.png'); U['style_14']=upload('ref/style_14.png','style_14.png'); json.dump(U,open('urls.json','w'))
NOTXT=" Remove all text and numbers: no '2026', no '2027', no letters anywhere. Keep the exact same hand-painted storybook gouache style, colors, paper texture, split composition and ground line as the FIRST image."
A=("Redraw the FIRST image keeping exactly the same composition: vertical split screen, LEFT half is a dark starry navy night over icy blue snow, RIGHT half is a warm peach and cream dawn over white snow, "
   "Jesus in white robe and red cloak with a golden halo stands on the right side with arms open waiting. On the left side, replace the running man with the man from the SECOND image (J Trujillo: short dark hair, short full beard, black oversized t-shirt, dark trousers, white sneakers, tattooed forearms), "
   "running towards the right while dragging a heavy old brown suitcase, with dark shadowy creatures with glowing red eyes reaching for him from behind."+NOTXT)
B=("Redraw the FIRST image keeping exactly the same composition: vertical split screen, LEFT half dark starry navy night over icy blue snow with an abandoned old brown suitcase lying on the snow and a small dark shadow creature with red eyes sitting on it, "
   "RIGHT half warm peach and cream dawn where Jesus in white robe and red cloak with a golden halo kneels and hugs the man tightly. Replace the hugged man with the man from the SECOND image (J Trujillo: short dark hair, short full beard, black oversized t-shirt, dark trousers, white sneakers, tattooed forearms), kneeling, eyes closed, at peace."+NOTXT)
T={'start':create({"model":"google/nano-banana-edit","input":{"prompt":A,"image_urls":[U['style_3.png'],U['sheet']],"output_format":"png","image_size":"9:16"}}),
   'end':create({"model":"google/nano-banana-edit","input":{"prompt":B,"image_urls":[U['style_14'],U['sheet']],"output_format":"png","image_size":"9:16"}})}
for k,t in T.items():
    u=wait(t); print(k,u); dl(u,f'out/{k}.png')
