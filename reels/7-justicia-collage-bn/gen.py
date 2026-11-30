import json,os,urllib.request,time,subprocess,sys
key=os.environ['KIE_API_KEY']; H={"Authorization":"Bearer "+key,"Content-Type":"application/json"}
def create(body):
    for a in range(8):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.kie.ai/api/v1/jobs/createTask",data=json.dumps(body).encode(),headers=H)))
            if r.get('data'): return r['data']['taskId']
            print('retry',r.get('msg'),flush=True)
        except Exception as e: print('err',e,flush=True)
        time.sleep(3+a*3)
def info(t): return json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={t}",headers=H)))['data']
STY=("Monochrome black and white editorial photo collage, photographic cutout look with soft contact shadows, fine film grain, minimalist premium business aesthetic, "
     "any person wears all-black clothing and their head is completely replaced by a fluffy white cumulus cloud so no face is visible. No text, no letters, no numbers, no logos, no color.")
LIGHT="High-key light gray studio paper backdrop with soft vignette. "
DARK="Pure dark charcoal black textured background (#141414) with subtle grain. "
S={
 'c1_balanza':(LIGHT+"A woman in a black turtleneck and long black skirt with a cloud head stands with arms crossed next to a large antique brass balance scale on a pedestal, the two pans perfectly level. Subjects in the lower two thirds, empty space at top.",'9:16'),
 'c2_bascula':(LIGHT+"An antique market weighing scale with brass weights on one pan and a paper bag of grain on the other, a hand in a black sleeve secretly pressing one finger on the weight side to cheat. Objects in the lower two thirds, empty space at top.",'9:16'),
 'c3_proveedor':(LIGHT+"A man in a black suit with a cloud head sits at a minimalist black office desk with a laptop, handing a thin small stack of banknotes to a delivery worker in black clothes with a cloud head who holds cardboard boxes. Subjects in the lower two thirds, empty space at top.",'9:16'),
 'c5_extra':(LIGHT+"An employee in black clothes with a cloud head carries a very tall wobbling stack of folders and boxes, working overtime, while behind him a boss in a black suit with a cloud head sits at a desk looking at his phone, ignoring him. Subjects in the lower two thirds, empty space at top.",'9:16'),
 'p_proveedores':(DARK+"Centered black and white cutout of a stack of cardboard delivery boxes on a hand truck. Object in the center, large empty space at top.",'9:16'),
 'p_clientes':(DARK+"Centered black and white cutout of elegant shopping bags with a price tag hanging from one. Object in the center, large empty space at top.",'9:16'),
 'p_equipo':(DARK+"Centered black and white cutout of a group of seven office workers in black clothes standing close together, every head replaced by a white cloud. Group in the center, large empty space at top.",'9:16'),
 'c6_dark':(DARK+"A single man in a black t-shirt and black trousers with a cloud head stands centered with hands clasped in front, lower half of the frame, large empty space at top.",'9:16'),
 'k1_kilo':("Black and white photo, square crop, an antique balance scale with a full paper bag of grain perfectly balanced against a one kilogram brass weight, light gray background, film grain, no text.",'1:1'),
 'k2_menos':("Black and white photo, square crop, an antique balance scale tilted, a small half-empty paper bag of grain lighter than the brass weight on the other side, light gray background, film grain, no text.",'1:1'),
}
T={}
for k,(p,ar) in S.items():
    if os.path.exists(f'/home/user/v5/img/{k}.png'): continue
    pr=p if k.startswith('k') else p+" "+STY
    T[k]=create({"model":"google/nano-banana","input":{"prompt":pr,"output_format":"png","image_size":ar}}); time.sleep(1)
mus=create({"model":"ai-music-api/generate","input":{"custom_mode":True,"instrumental":True,"model":"V6","title":"Justicia","style":"minimal reflective cinematic instrumental, soft felt piano, warm ambient pads, subtle pulse, elegant corporate documentary, 80 bpm, calm and confident, sparse, no vocals","negative_tags":"vocals, singing, choir, lyrics, drums heavy, epic"}})
done=set()
for _ in range(120):
    for k,t in T.items():
        if k in done or not t: continue
        try: d=info(t)
        except Exception: continue
        if d.get('state')=='success':
            u=json.loads(d['resultJson'])['resultUrls'][0]; subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',f'/home/user/v5/img/{k}.png',u]); done.add(k); print('img',k,flush=True)
        elif d.get('state')=='fail': done.add(k); print('FAIL',k,d.get('failMsg'),flush=True)
    if len(done)==len([t for t in T.values() if t]): break
    time.sleep(6)
for _ in range(80):
    d=info(mus)
    if d.get('state') in ('success','fail'): break
    time.sleep(8)
print('music',d.get('state'))
if d.get('state')=='success':
    r=json.loads(d['resultJson']); urls=r.get('resultUrls') or []
    print(json.dumps(r)[:600])
    for i,u in enumerate(urls): subprocess.run(['curl','-s','-L','-A','Mozilla/5.0','-o',f'/home/user/v5/music/m{i}.mp3',u])
