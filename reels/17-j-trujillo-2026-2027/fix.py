import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json')); U['start0']=upload('out/start.png','start0.png'); json.dump(U,open('urls.json','w'))
P=("Edit the FIRST image only: change the running man's red long-sleeve sweater into a black oversized short-sleeve crew-neck t-shirt, showing his bare forearms with tattoos, exactly like the man in the SECOND image. "
   "Keep everything else identical: same pose, face, beard, suitcase, shadow creatures, Jesus, background, composition, painted storybook style. No text.")
u=wait(create({"model":"google/nano-banana-edit","input":{"prompt":P,"image_urls":[U['start0'],U['sheet']],"output_format":"png","image_size":"9:16"}})); print(u); dl(u,'out/start.png')
