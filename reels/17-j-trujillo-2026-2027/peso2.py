import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json'))
for k in ['p_start','p_end']: U[k]=upload(f'out/{k}.png',k+'.png')
json.dump(U,open('urls.json','w'))
S=("Edit the FIRST image. Everything on the dark LEFT half must stay strictly inside the left half; the warm RIGHT half must contain only Jesus and empty snow. "
   "Move the struggling bearded man with the stone backpack further to the LEFT so he is in the middle of the dark half, facing right, leaning forward with effort. Put the open brown suitcase full of rocks BEHIND him on the left (he drags it by the handle), not in front. "
   "Keep the faceless grey-blue people behind and around him: one grabbing the back of his t-shirt, one pulling his arm back, one pulling a rope tied around his waist, one throwing a stone into the suitcase. Make these people a little darker grey so they read as heavy and oppressive. "
   "Same storybook gouache style, same Jesus and background. No text.")
E=("Edit the FIRST image: remove the two grey people standing on the warm RIGHT side, so the right half contains only Jesus hugging the man on clean cream snow. "
   "Keep the two grey people on the dark left side, standing still right at the dividing line, and make them slightly darker grey. Keep the stone backpack, the suitcase with rocks and the broken rope on the left. Same style. No text.")
T={'p_start':create({"model":"google/nano-banana-edit","input":{"prompt":S,"image_urls":[U['p_start']],"output_format":"png","image_size":"9:16"}}),
   'p_end':create({"model":"google/nano-banana-edit","input":{"prompt":E,"image_urls":[U['p_end']],"output_format":"png","image_size":"9:16"}})}
for k,t in T.items():
    u=wait(t); print(k,u,flush=True); dl(u,f'out/{k}.png')
