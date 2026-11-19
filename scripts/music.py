import numpy as np, wave, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; DUR=46.0; N=int(SR*DUR)
rng=np.random.default_rng(11)
L=np.zeros(N); R=np.zeros(N)
def hz(m): return 440*2**((m-69)/12)
def piano(m,dur=4.0,vel=0.5):
    t=np.arange(int(SR*dur))/SR; f=hz(m); s=np.zeros_like(t)
    for k in range(1,9):
        fk=f*k*np.sqrt(1+0.0004*k*k)
        s+= (1/k**1.4)*np.sin(2*np.pi*fk*t+rng.random()*6)*np.exp(-t*(0.9+0.55*k)*(1+m/120))
    s*=np.minimum(1,t/0.006)
    return s*vel
def add(sig,t0,pan=0.0,g=1.0):
    i=max(0,int(t0*SR)); j=min(N,i+len(sig))
    if j<=i: return
    seg=sig[:j-i]*g
    L[i:j]+=seg*np.sqrt(1-pan)*0.9; R[i:j]+=seg*np.sqrt(1+pan)*0.9
beat=60/72; bar=4*beat
# chords: (bass, [voicing])  Dm9, Bbmaj7, F/A, C
prog=[(38,[62,65,69,76]),(34,[62,65,69,74]),(33,[60,65,69,72]),(36,[60,64,67,74])]
t=0.0; k=0
while t<DUR-2:
    bass,vo=prog[k%4]
    for b2 in range(2):
        tb=t+b2*bar
        add(piano(bass,5,0.55),tb,-0.2); add(piano(bass+12,4,0.25),tb+0.02,-0.1)
        pat=[vo[0],vo[2],vo[1],vo[3],vo[2],vo[1]]
        for n,(step,note) in enumerate(zip([0,1,1.5,2,3,3.5],pat)):
            if rng.random()<0.22 and n>0: continue
            add(piano(note,3.5,0.18+0.1*rng.random()),tb+step*beat+rng.normal(0,0.008),pan=rng.uniform(-0.4,0.4))
    # pad
    tt=np.arange(int(SR*2*bar+SR))/SR; pad=np.zeros_like(tt)
    for m in [bass+12]+vo[:3]:
        for h in (1,2,3): pad+=np.sin(2*np.pi*hz(m)*h*tt+rng.random()*6)/(h*1.8)
    env=np.minimum(1,tt/1.8)*np.minimum(1,(tt[-1]-tt)/1.2)
    add(pad*env*0.05,t-0.3,0.0)
    t+=2*bar; k+=1
# soft lowpass + reverb
sos=butter(2,5200,fs=SR,output='sos'); L=sosfilt(sos,L); R=sosfilt(sos,R)
irt=np.arange(int(SR*3.2))/SR
irL=rng.normal(0,1,len(irt))*np.exp(-irt/0.9); irR=rng.normal(0,1,len(irt))*np.exp(-irt/0.95)
irL=sosfilt(butter(2,4000,fs=SR,output='sos'),irL); irR=sosfilt(butter(2,4000,fs=SR,output='sos'),irR)
wL=fftconvolve(L,irL)[:N]; wR=fftconvolve(R,irR)[:N]
wL/=np.max(np.abs(wL)); wR/=np.max(np.abs(wR)); dL=L/np.max(np.abs(L)); dR=R/np.max(np.abs(R))
L=0.6*dL+0.55*wL; R=0.6*dR+0.55*wR
fade=np.ones(N); fi=int(SR*1.5); fade[:fi]=np.linspace(0,1,fi); fo=int(SR*2.5); e=int(SR*44.6); fade[e-fo:e]=np.linspace(1,0,fo); fade[e:]=0
L*=fade; R*=fade
mx=max(np.abs(L).max(),np.abs(R).max()); st=np.stack([L,R],1)/mx*0.85
w=wave.open('public/music.wav','w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
# SFX: sub boom
t=np.arange(int(SR*1.6))/SR
f=32+28*np.exp(-t*3); ph=2*np.pi*np.cumsum(f)/SR
boom=np.sin(ph)*np.exp(-t*2.2)*np.minimum(1,t/0.004)
boom+=0.25*sosfilt(butter(2,180,fs=SR,output='sos'),rng.normal(0,1,len(t)))*np.exp(-t*6)
boom/=np.abs(boom).max()
w=wave.open('public/boom.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((boom*0.9*32767).astype(np.int16).tobytes()); w.close()
# soft tick (paper/typewriter-ish)
t=np.arange(int(SR*0.05))/SR
tick=sosfilt(butter(2,[1800,6000],btype='band',fs=SR,output='sos'),rng.normal(0,1,len(t)))*np.exp(-t*140)
tick/=np.abs(tick).max()
w=wave.open('public/tick.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((tick*0.8*32767).astype(np.int16).tobytes()); w.close()
print("ok")
