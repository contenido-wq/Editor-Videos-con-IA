import sys,subprocess,numpy as np
bed,video=sys.argv[1],sys.argv[2]
def load(f):
    raw=subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
b=load(bed); v=load(video); n=min(len(b),len(v)); b=b[:n]; v=v[:n]
w=int(16000*0.4); k=n//w
def db(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
B=np.array([db(b[i*w:(i+1)*w]) for i in range(k)]); V=np.array([db(v[i*w:(i+1)*w]) for i in range(k)])
voiced=V>-40
d=B[voiced]-V[voiced]
print(f"voz media {V[voiced].mean():.1f} dB | fondo (musica+efectos) bajo la voz media {B[voiced].mean():.1f} dB")
print(f"diferencia fondo-voz: media {d.mean():.1f} dB, peor ventana {d.max():.1f} dB (en {np.argmax(np.where(voiced,B-V,-99))*0.4:.1f}s)")
worst=np.argsort(-(np.where(voiced,B-V,-99)))[:5]
print("5 peores ventanas:",[(round(i*0.4,1),round(B[i]-V[i],1)) for i in worst])
print(f"fondo en pausas: {B[~voiced].mean():.1f} dB")
