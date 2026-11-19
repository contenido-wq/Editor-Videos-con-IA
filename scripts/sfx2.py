import numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; rng=np.random.default_rng(21)
def save(name,L,R=None,g=0.9):
    if R is None: R=L
    st=np.stack([L,R],1); st=st/np.max(np.abs(st))*g
    w=wave.open(f"public/{name}.wav","w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
def T(d): return np.arange(int(SR*d))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],btype='band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,btype='high',fs=SR,output='sos'),x)
def verb(x,dur=1.8,decay=0.5,mix=0.35,seed=1):
    r=np.random.default_rng(seed); t=T(dur); ir=lp(r.normal(0,1,len(t))*np.exp(-t/decay),6000)
    xx=np.concatenate([x,np.zeros(len(t))]); y=fftconvolve(x,ir); y=np.pad(y,(0,max(0,len(xx)-len(y))))[:len(xx)]
    return (1-mix)*xx/np.abs(xx).max()+mix*y/np.abs(y).max()
def sweep_noise(t,f0,f1,bw=0.5,chunk=256):
    nz=rng.normal(0,1,len(t)); out=np.zeros_like(nz)
    for k in range(0,len(t),chunk):
        fr=f0*(f1/f0)**(k/len(t)); out[k:k+chunk]=bp(nz[k:k+chunk+0],fr*(1-bw/2),fr*(1+bw/2),1)[:len(out[k:k+chunk])]
    return out
# 1. riser 1.1s (ends at hit)
t=T(1.1); env=(t/t[-1])**2.2
r=sweep_noise(t,300,6000,0.6)*env
tone=np.sin(2*np.pi*np.cumsum(110*(1+3*(t/t[-1])**2))/SR)*env*0.35
x=r+tone; L=verb(x,1.0,0.25,0.25,2); R=verb(x,1.0,0.27,0.25,3)
save("riser",L,R,0.8)
# 2. hit: sub drop + thump + dark tail
t=T(2.2); f=30+45*np.exp(-t*4); sub=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.8)
thump=lp(rng.normal(0,1,len(t)),220)*np.exp(-t*25)*1.5
crack=bp(rng.normal(0,1,len(t)),900,4000)*np.exp(-t*60)*0.25
x=np.tanh((sub+thump+crack)*1.6)
L=verb(x,2.0,0.7,0.3,4); R=verb(x,2.0,0.75,0.3,5)
save("hit",L,R,0.95)
# 3. air whoosh stereo 0.7s
t=T(0.7); env=np.sin(np.pi*(t/t[-1]))**3
w=sweep_noise(t,500,2600,0.9)*env+0.4*lp(rng.normal(0,1,len(t)),400)*env
pan=np.linspace(-0.8,0.8,len(t))
save("air",w*np.sqrt((1-pan)/2),w*np.sqrt((1+pan)/2),0.8)
# 4. shutter: mechanical clack (two clicks + spring)
t=T(0.25); x=np.zeros_like(t)
for t0,a,fq in [(0.0,1.0,3200),(0.045,0.7,2400)]:
    i=int(t0*SR); seg=bp(rng.normal(0,1,len(t)-i),fq*0.5,fq*1.6)*np.exp(-np.arange(len(t)-i)/SR*180)*a
    x[i:]+=seg
x+=0.3*np.sin(2*np.pi*620*t)*np.exp(-t*90)
save("shutter",x,x*0.95,0.7)
# 5. projector bed (loopable 8s): flutter noise 18Hz + hum
t=T(8.0); nz=bp(rng.normal(0,1,len(t)),800,5000)
flut=0.55+0.45*(np.sin(2*np.pi*18*t)>0.2)
bed=nz*flut*0.5+0.25*lp(rng.normal(0,1,len(t)),300)+0.08*np.sin(2*np.pi*60*t)
fade=np.minimum(1,np.minimum(t/0.3,(t[-1]-t)/0.3))
save("projector",bed*fade,np.roll(bed,300)*fade,0.5)
# 6. shimmer swell for legado (1.8s)
t=T(1.8); x=np.zeros_like(t)
for m in [74,81,86,88,93]:
    fq=440*2**((m-69)/12); x+=np.sin(2*np.pi*fq*t+rng.random()*6)*(1/(1+(m-74)/8))
env=np.minimum(1,t/0.6)*np.exp(-np.maximum(0,t-0.6)*1.6)
x*=env*(1+0.15*np.sin(2*np.pi*5*t)); L=verb(x,2.5,0.9,0.55,6); R=verb(x,2.5,1.0,0.55,7)
save("shimmer",L,R,0.7)
# 7. soft tap (woody, for main word reveals) 0.15s
t=T(0.18); tap=np.sin(2*np.pi*190*t)*np.exp(-t*45)+0.5*bp(rng.normal(0,1,len(t)),300,1500)*np.exp(-t*70)
L=verb(tap,0.5,0.12,0.3,8); save("tap",L,L,0.6)
# 8. pen scratch for strike 0.35s
t=T(0.35); s=bp(rng.normal(0,1,len(t)),2500,8000)*(0.6+0.4*np.sin(2*np.pi*22*t))*np.sin(np.pi*t/t[-1])
save("scratch",s,s,0.5)
print("sfx ok")
