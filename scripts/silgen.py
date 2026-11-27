import json,os,urllib.request,time,subprocess,sys
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
OUT='/home/user/vsl/sil/'
STYLE=("Cinematic premium motion-graphics still in a layered paper-cut silhouette style. Large bold solid pure black silhouettes with smooth simplified shapes and a thick glowing "
       "vivid orange rim light on their edges, like cut paper layers lit from behind. Deep black background with a big soft glowing orange circle or a strong orange spotlight beam, "
       "rich smooth orange-to-black gradients, soft volumetric light, strong depth, minimal and elegant. No thin line art, no sun rays, no outlines-only drawings. "
       "16:9 wide composition. Absolutely no text, no letters, no numbers, no logos. Scene: ")
def create(body):
    for a in range(8):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.kie.ai/api/v1/jobs/createTask",data=json.dumps(body).encode(),headers=H)))
            if r.get('data'): return r['data']['taskId']
            print('reintento',r.get('msg'),flush=True)
        except Exception as e: print('err',e,flush=True)
        time.sleep(3+a*3)
def poll(t):
    d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}",headers=H)))['data']
    if d.get('state')=='success': return json.loads(d['resultJson'])['resultUrls'][0]
    if d.get('state')=='fail': return 'FAIL:'+str(d.get('failMsg'))
def waitall(tasks):
    res={}
    for _ in range(120):
        for k,t in tasks.items():
            if k not in res and t:
                u=poll(t)
                if u: res[k]=u
        if len(res)==len([t for t in tasks.values() if t]): break
        time.sleep(6)
    return res
def get(u,p): subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',p,u])
S=json.load(open(sys.argv[1]))
# 1) escenas completas
t1={}
for k,v in S.items():
    t1[k]=create({"model":"google/nano-banana","input":{"prompt":STYLE+v['scene'],"output_format":"png","image_size":"16:9"}}); time.sleep(1.2)
u1=waitall(t1)
for k,u in u1.items():
    if not u.startswith('FAIL'): get(u,OUT+k+'_full.png')
    else: print(k,u)
# 2) fondo limpio sin el sujeto y 3) recorte del sujeto
t2={}; t3={}
for k,u in u1.items():
    if u.startswith('FAIL'): continue
    t2[k]=create({"model":"google/nano-banana-edit","input":{"prompt":"Remove "+S[k]['subject']+" completely from the image. Keep the background, light, glow and every other element exactly the same. Fill the area naturally with the background.","image_urls":[u],"output_format":"png","image_size":"16:9"}}); time.sleep(1.2)
    t3[k]=create({"model":"recraft/remove-background","input":{"image":u}}); time.sleep(1.2)
u2=waitall(t2); u3=waitall(t3)
for k,u in u2.items():
    if not u.startswith('FAIL'): get(u,OUT+k+'_bg.png')
    else: print(k,'bg',u)
for k,u in u3.items():
    if not u.startswith('FAIL'): get(u,OUT+k+'_fg.png')
    else: print(k,'fg',u)
print('listo',len(u1),len(u2),len(u3))
