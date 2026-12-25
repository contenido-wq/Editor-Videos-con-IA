import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json')); U['end2']=upload('out/end2.png','end2.png'); json.dump(U,open('urls.json','w'))
P=("Hand-painted storybook gouache animation, fixed static camera, no camera movement, no cuts. Vertical split screen: left half a dark starry night over icy snow, right half a warm peach dawn. "
   "0-5s: the bearded man in a black t-shirt runs desperately from left to right through the dark night, dragging a heavy old brown suitcase, while tall faceless hooded wraiths in tattered grey cloaks, with violet glow in their empty hoods, float after him and reach for him with long thin pale hands. Jesus waits on the right with open arms, his red cloak gently waving in the wind. "
   "5-6s: at the dividing line the man lets go of the suitcase; the suitcase and the hooded wraiths stay behind on the dark side, the wraiths cannot cross into the light and stop at the line. "
   "6-8s: the man runs into Jesus's arms on the warm side and Jesus embraces him tightly, both slowly kneel down together in the snow. "
   "8-15s: they stay in a long, calm, emotional hug, gentle breathing, the cloak moves softly, snow sparkles, stars twinkle on the dark side, the hooded wraiths hover still above the abandoned suitcase, their cloaks fluttering slowly. "
   "Smooth, consistent character design, same faces as the frames. No text, no letters, no numbers.")
for res in ['1080p','720p']:
    t=create({"model":"bytedance/seedance-2-5","input":{"prompt":P,"first_frame_url":U['d2'],"last_frame_url":U['end2'],"resolution":res,"duration":15,"generate_audio":False}})
    print(res,'task',t,flush=True)
    if t: break
u=wait(t,1800); print(u); dl(u,'out/anim2.mp4')
