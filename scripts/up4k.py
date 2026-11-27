import json,os,urllib.request,time,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
names=sys.argv[1].split(',')
OUT='/home/user/vsl/up4k'
def api(url,body=None):
    for i in range(6):
        try:
            req=urllib.request.Request(url,data=json.dumps(body).encode() if body else None,headers=H)
            return json.load(urllib.request.urlopen(req,timeout=60))
        except Exception as e: time.sleep(5+i*5)
def one(n):
    dst=f'{OUT}/{n}.png'
    if os.path.exists(dst): return n,'skip'
    src=f'/home/user/vsl/sil3/out/{n}.png'
    if not os.path.exists(src): src=f'/home/user/vsl/sil3/up/{n}.png'
    for attempt in range(3):
        try:
            up=subprocess.run(['curl','-s','-X','POST','https://kieai.redpandaai.co/api/file-stream-upload','-H','Authorization: Bearer '+key,'-F',f'file=@{src}','-F','uploadPath=vsl4k','-F',f'fileName={n}.png'],capture_output=True,text=True).stdout
            u=json.loads(up)['data']['downloadUrl']
            r=api("https://api.kie.ai/api/v1/jobs/createTask",{"model":"recraft/crisp-upscale","input":{"image":u}})
            t=(r.get('data') or {}).get('taskId')
            if not t: time.sleep(10); continue
            for _ in range(120):
                d=(api(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}") or {}).get('data') or {}
                if d.get('state') in ('success','fail'): break
                time.sleep(5)
            if d.get('state')!='success': continue
            url=json.loads(d['resultJson'])['resultUrls'][0]
            subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',dst+'.tmp',url])
            Image.open(dst+'.tmp').size; os.rename(dst+'.tmp',dst)
            return n,'ok'
        except Exception as e: time.sleep(5)
    return n,'FAIL'
with ThreadPoolExecutor(6) as ex:
    for n,s in ex.map(one,names): print(n,s,flush=True)
