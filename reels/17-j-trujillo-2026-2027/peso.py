import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json'))
S=("Redraw the FIRST image keeping exactly the same hand-painted storybook gouache style, split composition, colors, paper texture and ground line: LEFT half dark starry navy night over icy blue snow, RIGHT half warm peach dawn over cream snow, Jesus in white robe and red cloak with golden halo standing on the right with open arms. "
   "Remove all dark creatures. On the LEFT side the man from the SECOND image (J Trujillo: short dark hair, short full beard, black oversized t-shirt, dark trousers, white sneakers, tattooed forearms) is bent forward, exhausted, struggling step by step towards the right, "
   "carrying a huge overloaded backpack full of grey stones on his back and dragging an open old brown suitcase overflowing with heavy rocks. "
   "Several faceless grey-blue silhouette people (simple storybook figures, no facial features) hold him back: one grabs the back of his t-shirt, one pulls his hand, one hangs from his backpack, one behind pulls a rope lasso tied around his waist, and another one throws a stone into the suitcase. "
   "The scene must feel heavy, like a year full of burdens. No text, no letters, no numbers.")
E=("Redraw the FIRST image keeping exactly the same hand-painted storybook gouache style, split composition, colors and ground line. "
   "On the RIGHT warm dawn side Jesus kneels and hugs the man (keep him exactly as he is) tightly, at peace. On the LEFT dark night side, replace the shadow creature with: the abandoned heavy backpack of grey stones, the open brown suitcase overflowing with rocks, a loose broken rope on the snow, "
   "and four faceless grey-blue silhouette people (simple storybook figures, no facial features) standing still at the dividing line, arms lowered, unable to cross into the light. No text, no letters, no numbers.")
T={'p_start':create({"model":"google/nano-banana-edit","input":{"prompt":S,"image_urls":[U['start'],U['sheet']],"output_format":"png","image_size":"9:16"}}),
   'p_end':create({"model":"google/nano-banana-edit","input":{"prompt":E,"image_urls":[U['end'],U['sheet']],"output_format":"png","image_size":"9:16"}})}
for k,t in T.items():
    u=wait(t); print(k,u,flush=True); dl(u,f'out/{k}.png')
