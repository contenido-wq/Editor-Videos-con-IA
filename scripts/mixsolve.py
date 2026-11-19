import sys,subprocess,json,numpy as np
proj=sys.argv[1]; SR=16000
def load(f,ch=1):
    raw=subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-vn","-ac","1","-ar",str(SR),"-f","s16le","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
bed=load(f"{proj}/out/bed.wav"); mus=load(f"{proj}/public/music.wav"); voice=load(f"{proj}/public/aroll.mp4")
W=json.load(open(f"{proj}/src/words.json"))["words"]
n=min(len(bed),len(voice)); bed=bed[:n]; voice=voice[:n]; mus=np.pad(mus,(0,max(0,n-len(mus))))[:n]
FPS=30; nf=int(n/SR*FPS)+1
va=np.zeros(nf+20,bool)
for fr in range(nf+20):
    ms=fr/FPS*1000; va[fr]=any(ms>=w["s"]-120 and ms<=w["e"]+120 for w in W)
def duckv(lo,hi):
    vals=np.where(va,lo,hi).astype(np.float32); out=np.zeros(nf)
    for fr in range(nf): out[fr]=vals[max(0,fr-6):fr+7].mean()
    return out
d0=duckv(0.07,0.13); env=np.repeat(d0,SR//FPS+1)[:n] if False else np.interp(np.arange(n)/SR*FPS,np.arange(nf),d0)
m_part=mus*env; s_part=bed-m_part
w=int(SR*0.4); k=n//w
def db(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
V=np.array([db(voice[i*w:(i+1)*w]) for i in range(k)]); voiced=V>-40
print("chequeo reconstrucción: música sola media %.1f dB, efectos solos media %.1f dB"%(db(m_part),db(s_part)))
best=None
for gm in [1,0.8,0.7,0.6,0.5,0.45,0.4,0.35]:
  for gs in [1,0.7,0.5,0.4,0.33,0.28,0.25,0.2,0.16]:
    b=m_part*gm+s_part*gs
    B=np.array([db(b[i*w:(i+1)*w]) for i in range(k)]); d=(B-V)[voiced]
    ok=d.mean()<=-18 and d.max()<=-9
    if ok and (best is None or gm+gs>best[0]): best=(gm+gs,gm,gs,d.mean(),d.max())
print("mejor (más alto que cumple: media<=-18 dB, peor<=-9 dB):",best)
