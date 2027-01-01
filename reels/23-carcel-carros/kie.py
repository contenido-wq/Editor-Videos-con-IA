import json,os,urllib.request,time,subprocess,sys
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
def create(body):
    for a in range(6):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.kie.ai/api/v1/jobs/createTask",data=json.dumps(body).encode(),headers=H)))
            if r.get('data'): return r['data']['taskId']
            print('create msg',r.get('code'),r.get('msg'),flush=True); return None
        except Exception as e: print('err',e,flush=True)
        time.sleep(3+a*3)
def wait(t,maxs=900):
    t0=time.time()
    while time.time()-t0<maxs:
        try: d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}",headers=H)))['data']
        except Exception: time.sleep(5); continue
        if d.get('state')=='success': return json.loads(d['resultJson'])['resultUrls'][0]
        if d.get('state')=='fail': print('fail',d.get('failMsg'),flush=True); return None
        time.sleep(6)
def upload(p,n):
    up=subprocess.run(['curl','-s','-X','POST','https://kieai.redpandaai.co/api/file-stream-upload','-H','Authorization: Bearer '+key,'-F',f'file=@{p}','-F','uploadPath=jc','-F',f'fileName={n}'],capture_output=True,text=True).stdout
    return json.loads(up)['data']['downloadUrl']
def dl(u,p): subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',p,u])
