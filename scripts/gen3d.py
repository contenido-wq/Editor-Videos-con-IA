import json,os,urllib.request,time,subprocess,sys
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
OBJ=("Photorealistic 3D render of {}, matte clay and soft satin plastic materials, burnt orange and warm cream color palette, soft diffused studio lighting, "
     "subtle soft shadow, isolated on a plain flat light cream background, centered product shot, high detail, no text, no letters, no numbers, no logo")
PPL=("Black and white editorial photo of {}, full body, isolated on a plain flat light grey background, sharp studio photo, magazine collage cutout style, no text")
A={
 'o_money':OBJ.format('a stack of banded US dollar bill bundles'),
 'o_coins':OBJ.format('a pile of shiny gold coins'),
 'o_phone':OBJ.format('a modern smartphone standing upright with a blank orange glowing screen'),
 'o_spot':OBJ.format('a vintage stage spotlight lamp pointing diagonally'),
 'o_sphere':OBJ.format('a single glossy burnt orange sphere'),
 'o_blocks':OBJ.format('two floating light wooden block platforms at different heights with a gap between them'),
 'o_mega':OBJ.format('a burnt orange megaphone'),
 'o_heart':OBJ.format('a soft rounded burnt orange heart'),
 'o_funnel':OBJ.format('a burnt orange sales funnel'),
 'o_gears':OBJ.format('three interlocking gears, one burnt orange and two cream'),
 'o_puzzle':OBJ.format('a single burnt orange jigsaw puzzle piece'),
 'o_shop':OBJ.format('a small miniature empty storefront with a blank sign board and an empty dark window'),
 'o_dna':OBJ.format('a DNA double helix in burnt orange and cream'),
 'o_cal':OBJ.format('a desk calendar with a big orange checkmark'),
 'o_hourglass':OBJ.format('an hourglass with orange sand'),
 'o_wand':OBJ.format('a magic wand with small sparkles'),
 'o_trophy':OBJ.format('a burnt orange trophy cup'),
 'o_chat':OBJ.format('a rounded speech bubble icon in cream with three orange dots'),
 'o_laptop':OBJ.format('an open laptop with a blank orange screen'),
 'o_register':OBJ.format('a vintage cash register'),
 'o_robot':OBJ.format('a cute friendly small robot in cream and orange'),
 'o_tangle':OBJ.format('a messy tangled ball of orange rope'),
 'p_reach':PPL.format('a young businessman in shirt and trousers reaching upward with one arm, side view'),
 'p_push':PPL.format('a man in shirt and trousers pushing something heavy with both hands, side view, leaning forward'),
 'p_phone':PPL.format('a young entrepreneur looking at his smartphone, frustrated, standing'),
 'p_crowd':PPL.format('a small crowd of diverse people standing and looking up expectantly'),
 'p_sit':PPL.format('a man sitting on a chair waiting, bored, arms crossed'),
 'p_walk':PPL.format('a confident businesswoman walking forward'),
}
only=sys.argv[1:] or list(A)
def create(body):
    for a in range(8):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.kie.ai/api/v1/jobs/createTask",data=json.dumps(body).encode(),headers=H)))
            if r.get('data'): return r['data']['taskId']
            print('reintento',r.get('msg'))
        except Exception as e: print('err',e)
        time.sleep(3+a*3)
    return None
tasks={}
for k in only:
    t=create({"model":"google/nano-banana","input":{"prompt":A[k],"output_format":"png","image_size":"1:1"}})
    if t: tasks[k]=t
    time.sleep(1.2)
def poll(t):
    d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}",headers=H)))['data']
    if d.get('state')=='success': return json.loads(d['resultJson'])['resultUrls'][0]
    if d.get('state')=='fail': return 'FAIL:'+str(d.get('failMsg'))
    return None
urls={}
for _ in range(80):
    for k,t in tasks.items():
        if k not in urls:
            u=poll(t)
            if u: urls[k]=u
    if len(urls)==len(tasks): break
    time.sleep(6)
rb={}
for k,u in urls.items():
    if u.startswith('FAIL'): print(k,u); continue
    subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',f'/home/user/vsl/obj/{k}_raw.png',u])
    t=create({"model":"recraft/remove-background","input":{"image":u}})
    if t: rb[k]=t
    time.sleep(1.2)
done={}
for _ in range(80):
    for k,t in rb.items():
        if k not in done:
            u=poll(t)
            if u: done[k]=u
    if len(done)==len(rb): break
    time.sleep(5)
for k,u in done.items():
    if u.startswith('FAIL'): print(k,u); continue
    subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',f'/home/user/vsl/obj/{k}.png',u])
print('listos',len(done),'de',len(tasks))
