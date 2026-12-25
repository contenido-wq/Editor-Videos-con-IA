import sys,json; sys.path.insert(0,'/home/user/v18'); from kie import *
U=json.load(open('urls.json'))
P=("Hand-painted storybook gouache animation, fixed static camera, no camera movement, no cuts. Vertical split screen: left half a dark starry night over icy snow, right half a warm peach dawn. Jesus waits on the right with open arms the whole time. "
   "This is a long, exhausting, almost impossible struggle with many failed attempts. "
   "0-3s: the bearded man in a black t-shirt drags himself forward on the dark side, bent under a huge backpack full of stones, dragging a suitcase full of rocks; faceless dark grey people grab the back of his t-shirt and pull a rope tied around his waist. "
   "3-5s: first attempt: he lunges towards the light, but they yank the rope and pull him back hard; he falls on his knees in the snow. "
   "5-7s: the grey people throw more and more heavy stones into his suitcase and onto his backpack; the suitcase gets heavier, he sinks lower. "
   "7-9s: second attempt: he gets up and pushes forward with all his strength, reaching one hand towards Jesus; a grey person grabs his hand, another grabs his shirt, and they drag him backwards again. "
   "9-11s: they wrap a second rope around his chest and arms, tying him up; he struggles, pulling against the ropes, leaning forward almost horizontal. "
   "11-14s: third attempt: he looks at Jesus, takes a deep breath and with one last great effort the ropes snap, the backpack slides off his shoulders, he lets go of the suitcase and stumbles across the dividing line into the light; the grey people stop at the line and cannot cross. "
   "14-16s: he falls into Jesus's arms and Jesus embraces him tightly; they slowly kneel together in the snow. "
   "16-20s: a long calm emotional hug, the red cloak moves softly, snow sparkles; on the dark side the grey people stand still behind the line next to the abandoned stones, suitcase and broken ropes. "
   "Consistent character design, same faces as the frames. No text, no letters, no numbers.")
t=create({"model":"bytedance/seedance-2-5","input":{"prompt":P,"first_frame_url":U['p_start_f'],"last_frame_url":U['p_end_f'],"resolution":"1080p","duration":20,"generate_audio":False}})
print('task',t,flush=True); u=wait(t,2400); print(u); dl(u,'out/anim4.mp4')
