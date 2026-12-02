import json,os,urllib.request,time,subprocess
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
def create(body):
    for a in range(8):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.kie.ai/api/v1/jobs/createTask",data=json.dumps(body).encode(),headers=H)))
            if r.get('data'): return r['data']['taskId']
        except Exception as e: pass
        time.sleep(3+a*3)
def wait(t):
    for _ in range(100):
        try: d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}",headers=H)))['data']
        except Exception: time.sleep(5); continue
        if d.get('state')=='success': return json.loads(d['resultJson'])['resultUrls'][0]
        if d.get('state')=='fail': return None
        time.sleep(5)
def upload(p,n):
    up=subprocess.run(['curl','-s','-X','POST','https://kieai.redpandaai.co/api/file-stream-upload','-H','Authorization: Bearer '+key,'-F',f'file=@{p}','-F','uploadPath=food','-F',f'fileName={n}.png'],capture_output=True,text=True).stdout
    return json.loads(up)['data']['downloadUrl']
ST="Professional appetizing food photography, front three-quarter view slightly from above, the food alone with NO plate and NO dish (unless a container is mentioned), isolated and centered on a plain solid medium gray background, soft studio lighting, realistic, no text, no hands."
F={
'f01':"a small pile of three golden Colombian buñuelos (round fried cheese dough balls)",
'f02':"one single golden Colombian buñuelo (round fried cheese dough ball)",
'f03':"a small black air fryer basket filled with golden round Colombian buñuelos",
'f04':"two squares of Colombian natilla custard generously drizzled with arequipe dulce de leche caramel",
'f05':"two squares of Colombian natilla custard with a small white packet of stevia sweetener next to them",
'f06':"two squares of Colombian natilla custard with a scoop of protein powder next to them",
'f07':"an opened Colombian tamal in a green banana leaf",
'f08':"thick slices of roasted pork leg pernil with crispy skin",
'f09':"slices of roasted turkey breast",
'f10':"a tall glass of golden beer with foam ",
'f11':"a glass of red wine ",
'f12':"a short glass of whisky with soda water and ice cubes ",
'f13':"a small red classic alarm clock",
'f14':"a balanced healthy portion: grilled chicken breast, a mound of white rice and green salad grouped together",
'f15':"a small shiny silver disco ball",
}
T={k:create({"model":"google/nano-banana","input":{"prompt":v+". "+ST,"output_format":"png","image_size":"1:1"}}) for k,v in F.items()}
for k,t in T.items():
    out=f'/home/user/v7/food/{k}.png'
    if os.path.exists(out): continue
    u=wait(t)
    if not u: print('FAIL gen',k); continue
    subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',f'/home/user/v7/food/{k}_raw.png',u])
    rb=create({"model":"recraft/remove-background","input":{"image":upload(f'/home/user/v7/food/{k}_raw.png',k)}})
    u2=wait(rb)
    if not u2: print('FAIL rb',k); continue
    subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',out,u2]); print('ok',k,flush=True)
