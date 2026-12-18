import numpy as np,subprocess,json
sr=16000
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","/home/user/v15/clip.mp4","-ac","1","-ar",str(sr),"-f","s16le","-"],capture_output=True).stdout,np.int16).astype(np.float32)/32768
hop=160;n=len(a)//hop
db=np.array([20*np.log10(np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2))+1e-9) for i in range(n)])
words=json.load(open('/home/user/v15/words_all.json'))
S=words[0]['start']/1000-0.12; E=words[-1]['end']/1000+0.45
thr=-42
quiet=db<thr
# silent runs inside speech
runs=[];i=int(S*100)
while i<int(E*100):
    if quiet[i]:
        j=i
        while j<n and quiet[j]: j+=1
        runs.append((i/100,j/100)); i=j
    else: i+=1
keep=[];cur=S
for s,e in runs:
    if s<=S+0.02: cur=max(cur,e-0.08); continue
    if e>=E-0.02: E=s+0.25; break
    if e-s>0.30:
        keep.append((cur,s+0.09)); cur=e-0.07
keep.append((cur,E))
# snap to frames
fr=1001/30000
keep=[(round(a/fr)*fr,round(b/fr)*fr) for a,b in keep]
json.dump(keep,open('segs.json','w'))
print(len(keep),'segs',sum(b-a for a,b in keep),'s', 'removed',[round(e-s,2) for s,e in runs if e-s>0.30])
# edge energy check
for a_,b_ in keep:
    for t in (a_,b_):
        k=int(t*100); print(round(t,2),round(db[max(k-2,0):k+2].max(),1),end=' | ')
