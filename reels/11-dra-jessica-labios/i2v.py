import sys,json,os; sys.path.insert(0,'/home/user/v9'); from kie import *
M=json.load(open('/home/user/v9/motion.json'))
ks=sys.argv[1].split(',') if len(sys.argv)>1 else list(M)
T={}
for k in ks:
    if os.path.exists(f'/home/user/v9/vid/{k}.mp4'): continue
    img=upload(f'/home/user/v9/img/{k}.png',f'{k}.png')
    T[k]=create({"model":"kling-2.6/image-to-video","input":{"prompt":M[k]+", smooth cinematic 3D medical animation, no text","image_urls":[img],"duration":"5","sound":False}})
    time.sleep(1)
for k,t in T.items():
    u=wait(t,1500) if t else None
    if u: dl(u,f'/home/user/v9/vid/{k}.mp4'); print('ok',k,flush=True)
    else: print('FAIL',k,flush=True)
