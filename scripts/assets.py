import numpy as np, wave
from PIL import Image, ImageFilter
rng=np.random.default_rng(7)
W,H=1080,1920
def noise(scale):
    small=rng.random((H//scale+2,W//scale+2)).astype(np.float32)
    im=Image.fromarray((small*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)
    return np.asarray(im).astype(np.float32)/255
def paper(base,amt=0.06,vig=0.35,name=""):
    n=0.5*noise(2)+0.3*noise(9)+0.2*noise(40)
    fib=np.asarray(Image.fromarray((rng.random((H,W))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32)/255
    t=(n-0.5)*amt*2+(fib-0.5)*amt*0.8
    y,x=np.mgrid[0:H,0:W]; r=np.sqrt(((x-W/2)/(W*0.75))**2+((y-H/2)/(H*0.7))**2)
    v=1-vig*np.clip(r,0,1.3)**2.2
    img=np.clip((np.array(base,np.float32)/255)[None,None,:]*(1+t[...,None])*v[...,None],0,1)
    Image.fromarray((img*255).astype(np.uint8)).save(f"public/{name}.png")
paper((238,236,230),name="paper_white")
paper((36,78,196),amt=0.08,vig=0.45,name="paper_blue")
# cloth texture tile (dark woven)
s=512; y,x=np.mgrid[0:s,0:s]
weave=0.5+0.25*np.sin(x*0.9)*np.sin(y*0.9)+0.15*(rng.random((s,s))-0.5)
c=np.clip(np.array([34,36,42])[None,None,:]/255*(0.75+0.5*weave[...,None]),0,1)
Image.fromarray((c*255).astype(np.uint8)).save("public/cloth.png")
# grain overlay for a-roll (rgba)
g=(rng.random((H//2,W//2))*255).astype(np.uint8)
Image.fromarray(np.dstack([g,g,g,np.full_like(g,22)])).resize((W,H)).save("public/grain.png")
# SFX
SR=48000
def save(name,sig):
    sig=np.clip(sig/np.max(np.abs(sig))*0.8,-1,1); d=(sig*32767).astype(np.int16)
    w=wave.open(f"public/{name}.wav","w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
t=np.arange(int(SR*0.06))/SR
save("click", (np.sin(2*np.pi*2400*t)*0.6+rng.normal(0,0.3,len(t)))*np.exp(-t*90))
from scipy.signal import butter, sosfilt
t=np.arange(int(SR*0.55))/SR; nz=rng.normal(0,1,len(t)); out=np.zeros_like(nz)
for k in range(0,len(t),480):
    f=300+2500*np.sin(np.pi*k/len(t)); sos=butter(2,[f*0.7,f*1.3],btype='band',fs=SR,output='sos'); out[k:k+480]=sosfilt(sos,nz[k:k+480])
save("whoosh", out*np.sin(np.pi*t/t[-1])**2)
t=np.arange(int(SR*0.7))/SR; nz=rng.normal(0,1,len(t))
sos=butter(2,[2500,7000],btype='band',fs=SR,output='sos')
save("marker", sosfilt(sos,nz)*(0.6+0.4*np.sin(2*np.pi*14*t))*np.minimum(1,t*30)*np.minimum(1,(t[-1]-t)*20))
print("assets ok")
