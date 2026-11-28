import json,subprocess,numpy as np,wave
SR=48000
def load(p):
    raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
def rms(x,win=480): 
    n=len(x)//win; return np.sqrt((x[:n*win].reshape(n,win)**2).mean(1)+1e-12)
def trim(x):
    r=20*np.log10(rms(x)); idx=np.where(r>-40)[0]; a=max(0,idx[0]*480-1920); b=min(len(x),(idx[-1]+1)*480+2880); return x[a:b],a
def quiet(x,t0,t1):
    a,b=int(t0*SR),int(t1*SR); r=rms(x[a:b],240); k=int(np.argmin(np.convolve(r,np.ones(4)/4,'same'))); return a+k*240+120
def vrms(x):
    r=rms(x); r=r[20*np.log10(r)>-35]; return np.sqrt((r**2).mean())
V='/home/user/vsl/voz/'
vo=load(V+'v5/vo7.wav'); old=json.load(open(V+'v5/words7.json'))['words']
H,hA=trim(load(V+'v6/H1.mp3')); M,mA=trim(load(V+'v6/M1.mp3')); C,cA=trim(load(V+'v6/C1.mp3'))
ref=vrms(vo)
H*=ref/vrms(H); M*=ref/vrms(M); C*=ref/vrms(C)
a=quiet(vo,7.95,8.15); b=quiet(vo,161.66,161.95); c=quiet(vo,166.55,167.05); d=quiet(vo,180.52,180.85)
print('cuts',a/SR,b/SR,c/SR,d/SR)
z=lambda s: np.zeros(int(s*SR),np.float32)
parts=[('H',H),('g',z(0.45)),('A',vo[a:b]),('g',z(0.25)),('M',M),('g',z(0.3)),('B',vo[c:d]),('g',z(0.45)),('C',C),('g',z(1.0))]
off={}; t=0
for n,p in parts: off[n]=t; t+=len(p)
out=np.concatenate([p for _,p in parts])
def ww(path): 
    w=json.load(open(path)); w=w['words'] if isinstance(w,dict) else w; return w
def group(ws,sizes,shift_ms):
    res=[];k=0
    for s in sizes:
        g=ws[k:k+s]; k+=s
        res.append({'w':' '.join(x['w'] for x in g),'s':int(g[0]['start']+shift_ms),'e':int(g[-1]['end']+shift_ms)})
    assert k==len(ws),(k,len(ws)); return res
ms=lambda smp: smp/SR*1000
Hw=ww(V+'v6/H1_w.json'); Mw=ww(V+'v6/M1_w.json'); Cw=ww(V+'v6/C1_w.json')
words=group(Hw,[2,2,2,3,2,2,1,1,1,2,2,2,2,2,2,2,3,2,3,2,2,1,1,1,1,1],ms(off['H']-hA))
assert len(words)==26
for x in old[26:463]: words.append({'w':x['w'],'s':int(x['s']-ms(a)+ms(off['A'])),'e':int(x['e']-ms(a)+ms(off['A']))})
words+=group(Mw,[1,1,1,1,1,1,1,1,2,1,1,1,2,1,1,1,1],ms(off['M']-mA))
assert len(words)==480
for x in old[480:517]: words.append({'w':x['w'],'s':int(x['s']-ms(c)+ms(off['B'])),'e':int(x['e']-ms(c)+ms(off['B']))})
words+=group(Cw,[1]*len(Cw),ms(off['C']-cA))
dur=int(ms(len(out)))
json.dump({'words':words,'dur':dur},open(V+'v6/words8.json','w'),ensure_ascii=False)
pk=np.abs(out).max(); print('peak',pk,'dur',dur/1000,'nwords',len(words))
with wave.open(V+'v6/vo8.wav','wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes())
