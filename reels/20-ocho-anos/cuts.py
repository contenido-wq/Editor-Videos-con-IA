import json,wave,numpy as np
w=wave.open('raw.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
db=np.array([20*np.log10(np.sqrt(np.mean(a[i:i+160]**2))+1e-9) for i in range(0,len(a)-160,160)])
print('percentiles',np.percentile(db,[5,10,25,50,75,95]).round(1))
W=json.load(open('raw.json'))
# (first word, last word) index ranges, hook first
R=[(301,320),(0,6),(12,37),(38,62),(72,90),(121,128),(135,144),(162,169),(170,191),(199,213),(216,218),(223,232),(237,248),(270,286),(295,299),(322,336),(337,364),(365,367),(373,377),(385,389),(390,395),(403,413),(414,436)]
def quietest(lo,hi):
    i,j=int(lo*100),max(int(hi*100),int(lo*100)+1); k=i+int(np.argmin(db[i:j])); return k/100
segs=[]
for x,y in R:
    s=W[x]['start']/1000; e=W[y]['end']/1000
    pe=W[x-1]['end']/1000 if x else 0; ns=W[y+1]['start']/1000 if y+1<len(W) else e+0.6
    s2=quietest(max(pe-0.04,s-0.16),s+0.02) if s>0.1 else 0
    e2=quietest(e-0.02,min(ns+0.04,e+0.22))
    segs.append([s2,e2])
# drop internal pauses
thr=np.percentile(db,10)+4
out=[]
for k,(s,e) in enumerate(segs):
    cur=s;i=int(s*100)
    while i<int(e*100):
        if db[i]<thr:
            j=i
            while j<int(e*100) and db[j]<thr: j+=1
            if (j-i)/100>0.32 and i>int(s*100) and j<int(e*100):
                out.append([cur,i/100+0.11,k]); cur=j/100-0.09
            i=j
        else:i+=1
    out.append([cur,e,k])
fr=1001/24000
out=[[round(round(a/fr)*fr,5),round(round(b/fr)*fr,5),k] for a,b,k in out]
json.dump(out,open('segs.json','w'))
t=0
for a_,b_,k in out:
    print(k,round(a_,2),round(b_,2),'->',round(t,2),'edge',round(db[int(a_*100)],0),round(db[min(int(b_*100),len(db)-1)],0)); t+=b_-a_
print('total',t,'thr',thr)
