import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json'))
BASE=("Edit this image: keep EVERYTHING identical (the running bearded man in black t-shirt, his pose, the brown suitcase, Jesus, the split night/dawn background, the snow, the hand-painted storybook gouache style). "
      "Only replace the black shadow creatures with red eyes that chase him from the left with: {}. They stay on the dark left side only. No text.")
V={'d1_cuervos':"a swarm of large black ravens with glowing amber eyes, wings spread, diving at him, loose black feathers falling",
   'd2_espectros':"three tall faceless hooded wraiths in tattered dark grey cloaks, floating above the snow, long thin pale hands reaching for him, a cold violet glow inside their empty hoods",
   'd3_cadenas':"heavy rusty black chains and thorny dark vines crawling out of the snow behind him like living serpents, trying to wrap around his ankles and the suitcase, with faint ember-orange glow in the cracks",
   'd4_lobos':"a pack of three wolves made of black smoke and ash, glowing ember-orange eyes and cracks, running after him, their bodies dissolving into smoke at the tails"}
T={k:create({"model":"google/nano-banana-edit","input":{"prompt":BASE.format(v),"image_urls":[U['start']],"output_format":"png","image_size":"9:16"}}) for k,v in V.items()}
for k,t in T.items():
    u=wait(t); print(k,u,flush=True)
    if u: dl(u,f'out/{k}.png')
