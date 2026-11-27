import json,os,urllib.request,time,subprocess,sys
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
U=json.load(open('/home/user/vsl/sil3/urls.json'))
SHEET=U['charsheet']; REF=[l.strip() for l in open('/home/user/vsl/manual/urls.txt') if l.strip()][0]
OUT='/home/user/vsl/sil3/out/'; os.makedirs(OUT,exist_ok=True)
JHEI={'a07_jhei','a35_clase','a36_elegido','a37_podio','a48_llamada','a50_ovacion'}
SKIP={'n_caja','n_engranajes'}
AVOID=("AVOID: orange outlines, white outlines, rim strokes, glowing edges around characters, eyes, mouths, teeth, smiles, noses, facial features, realistic skin, "
       "photorealism, 3D render, glossy plastic, light colored clothing, gray clay look, text, letters, logos, watermark.")
def prompt(k):
    p=("Redraw the FIRST image keeping exactly the same composition, camera angle, framing, poses, number of people, objects, props, background, lighting, orange circle and colors. "
       "Only restyle every person so they match the character design of the SECOND image (character sheet): flat matte charcoal-black silhouettes with slightly lifted blacks, smooth simplified shapes, "
       "natural adult proportions, dark clothing, completely featureless smooth faces with no eyes, no mouth, no teeth, no nose. Lighting belongs to the environment, never an outline around the body. "
       "Use the THIRD image only as a style reference. ")
    if k in JHEI: p+="The main character (short volume hair, short full beard, oversized crew-neck t-shirt) must look exactly like character 1 of the character sheet. "
    if k=='a10_local': p+="Keep the sales counter completely empty, with no cash register. "
    return p+AVOID
def create(body):
    for a in range(8):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.kie.ai/api/v1/jobs/createTask",data=json.dumps(body).encode(),headers=H)))
            if r.get('data'): return r['data']['taskId']
        except Exception as e: pass
        time.sleep(3+3*a)
def poll(t):
    d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}",headers=H)))['data']
    if d.get('state')=='success': return json.loads(d['resultJson'])['resultUrls'][0]
    if d.get('state')=='fail': return 'FAIL'
keys=[k for k in (sys.argv[1:] or sorted(U)) if k!='charsheet' and k not in SKIP and not os.path.exists(OUT+k+'.png')]
T={}
for k in keys:
    T[k]=create({"model":"google/nano-banana-edit","input":{"prompt":prompt(k),"image_urls":[U[k],SHEET,REF],"output_format":"png","image_size":"16:9"}}); time.sleep(1.2)
res={}
for _ in range(150):
    for k,t in T.items():
        if k in res or not t: continue
        try: u=poll(t)
        except Exception: u=None
        if u: res[k]=u
    if len(res)==len([t for t in T.values() if t]): break
    time.sleep(6)
for k,u in res.items():
    if u=='FAIL': print('FAIL',k); continue
    subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',OUT+k+'.png',u])
print('listo',len(res),'de',len(T),flush=True)
