import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json')); U['p_start_f']=upload('out/p_start.png','p_start_f.png'); U['p_end_f']=upload('out/p_end.png','p_end_f.png'); json.dump(U,open('urls.json','w'))
RES=sys.argv[1] if len(sys.argv)>1 else '1080p'
P=("Hand-painted storybook gouache animation, fixed static camera, no camera movement, no cuts. Vertical split screen: left half a dark starry night over icy snow, right half a warm peach dawn. "
   "0-3s: the bearded man in a black t-shirt struggles forward step by step on the dark side, bent under a huge backpack full of stones, dragging a suitcase full of rocks; faceless dark grey people grab the back of his t-shirt, pull his arm and pull a rope tied around his waist, another throws more stones into the suitcase. "
   "3-5s: he breaks free for a moment and takes two steps towards the light, but the grey people grab his hand and shirt again and pull him back with the rope; he falls to one knee. "
   "5-7s: he gets up, looks at Jesus waiting with open arms on the right, lets the backpack slide off his shoulders, lets go of the suitcase, the rope snaps and falls on the snow; he crosses into the light. The grey people stop at the dividing line and cannot cross. "
   "7-9s: Jesus embraces him tightly and they slowly kneel together in the snow. "
   "9-15s: a long calm emotional hug, the red cloak moves softly, snow sparkles; on the dark side the grey people stand still behind the line next to the abandoned stones, suitcase and broken rope. "
   "Consistent character design, same faces as the frames. No text, no letters, no numbers.")
t=create({"model":"bytedance/seedance-2-5","input":{"prompt":P,"first_frame_url":U['p_start_f'],"last_frame_url":U['p_end_f'],"resolution":RES,"duration":15,"generate_audio":False}})
print('task',t,flush=True); u=wait(t,1800); print(u); dl(u,'out/anim3.mp4')
