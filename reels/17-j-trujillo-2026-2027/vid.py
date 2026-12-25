import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json')); U['start']=upload('out/start.png','start.png'); U['end']=upload('out/end.png','end.png'); json.dump(U,open('urls.json','w'))
P=("Hand-painted storybook gouache animation, fixed static camera, no camera movement, no cuts. Vertical split screen: left half a dark starry night over icy snow, right half a warm peach dawn. "
   "0-5s: the bearded man in a black t-shirt runs desperately from left to right through the dark night, dragging a heavy old brown suitcase, while dark shadow creatures with glowing red eyes chase him and grab at him. Jesus waits on the right with open arms, his red cloak gently waving in the wind. "
   "5-6s: at the dividing line the man lets go of the suitcase; the suitcase and the shadow creatures stay behind on the dark side, the creatures cannot cross into the light. "
   "6-8s: the man runs into Jesus's arms on the warm side and Jesus embraces him tightly, both slowly kneel down together in the snow. "
   "8-15s: they stay in a long, calm, emotional hug, gentle breathing, the cloak moves softly, snow sparkles, stars twinkle on the dark side, a small shadow creature sits still on the abandoned suitcase. "
   "Smooth, consistent character design, same faces as the frames. No text, no letters, no numbers.")
t=create({"model":"bytedance/seedance-2-5","input":{"prompt":P,"first_frame_url":U['start'],"last_frame_url":U['end'],"resolution":"1080p","duration":15,"generate_audio":False}})
print('task',t,flush=True); u=wait(t,1800); print(u); dl(u,'out/anim.mp4')
