import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json')); U['d2']=upload('out/d2_espectros.png','d2.png'); json.dump(U,open('urls.json','w'))
P=("Edit the FIRST image: keep EVERYTHING identical (Jesus kneeling and hugging the bearded man on the warm right side, the abandoned brown suitcase on the snow on the left, the split night/dawn background, the hand-painted storybook gouache style). "
   "Only replace the small black shadow creature with red eyes sitting on the suitcase with the faceless hooded wraiths from the SECOND image: three tall faceless hooded wraiths in tattered dark grey cloaks with a violet glow inside their empty hoods and long thin pale hands, "
   "floating just above the suitcase on the dark left side, stopped at the dividing line, hands lowered, unable to cross into the light. No text.")
u=wait(create({"model":"google/nano-banana-edit","input":{"prompt":P,"image_urls":[U['end'],U['d2']],"output_format":"png","image_size":"9:16"}})); print(u); dl(u,'out/end2.png')
