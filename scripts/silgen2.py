import json,os,urllib.request,time,subprocess,sys
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
OUT=sys.argv[2] if len(sys.argv)>2 else '/home/user/vsl/sil2/'
os.makedirs(OUT,exist_ok=True)
REFS=[l.strip() for l in open('/home/user/vsl/manual/urls.txt') if l.strip()]
JHEI_REF='https://tempfile.redpandaai.co/kieai/11526271/vsl/jhei_ref.jpg'
import json as _j
SHEET_URL=_j.load(open('/home/user/vsl/sil3/urls.json'))['charsheet']
STYLE=("STYLE_LOCK: Cinematic minimalist faceless silhouette illustration, premium editorial animation frame, flat 2D stylized human characters with smooth geometric organic shapes, "
 "matte charcoal-black silhouettes, featureless faces, slightly lifted blacks, subtle atmospheric softness, minimal internal details, expressive body language. Environmental depth through "
 "layered compositions, soft volumetric ambient lighting, restrained neutral white directional light, rich fire orange (#FD4F01) background accents, deep espresso-black shadows, smooth "
 "cinematic gradients, subtle environmental haze, low-intensity natural reflections, clean visual hierarchy, sophisticated visual storytelling. The character remains predominantly dark and "
 "matte. Lighting belongs to the environment, not to an artificial outline around the character. Match the supplied reference images in artistic treatment only, never in scene composition. "
 "Aspect ratio 16:9. No text, no letters, no numbers, no logos. "
 "AVOID: orange outlines, white outlines, neon outlines, rim strokes, glowing edges around characters, excessive rim lighting, metallic highlights, chrome, glossy plastic, realistic skin, facial "
 "features, eyes, nose, mouth, photorealistic humans, 3D render, Pixar or Disney style, low poly, muscular anatomy, detailed clothing folds, yellow light, gold, beige, pastel colors, extra colors, "
 "harsh shadows, excessive glow, heavy textures, cluttered backgrounds, text, logos, watermark.")
JHEI=("The main character is a faceless matte black silhouette inspired by the man in the LAST reference photo: same short hairstyle with volume on top and short sides, same short full beard shape "
      "on the jaw, oversized crew-neck t-shirt, sturdy build. Render him ONLY as a featureless flat dark silhouette in the illustration style, never as a photo. ")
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
    for _ in range(150):
        for k,t in tasks.items():
            if k not in res and t:
                try: u=poll(t)
                except Exception as e: u=None
                if u: res[k]=u
        if len(res)==len([t for t in tasks.values() if t]): break
        time.sleep(6)
    return res
S=json.load(open(sys.argv[1]))
t1={}
for k,v in S.items():
    if os.path.exists(OUT+k+'.png'): continue
    refs=[SHEET_URL]+REFS[:2]
    prompt="SCENE: "+v['scene']+". All people must match exactly the character designs of the FIRST image (character sheet): matte charcoal silhouettes, dark clothing, completely featureless faces with no eyes, mouth or nose. Use the other images only as style reference. "+STYLE
    t1[k]=create({"model":"google/nano-banana-edit","input":{"prompt":prompt,"image_urls":refs,"output_format":"png","image_size":"16:9"}}); time.sleep(1.2)
u1=waitall(t1)
for k,u in u1.items():
    if u.startswith('FAIL'): print(k,u); continue
    subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',OUT+k+'.png',u])
print('listo',len(u1),'de',len(t1),flush=True)
