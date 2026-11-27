import numpy as np,os,glob
from PIL import Image
for f in sorted(glob.glob('/home/user/vsl/up4k/*.png')):
    n=os.path.basename(f)[:-4]
    src=f'/home/user/vsl/sil3/out/{n}.png'
    if not os.path.exists(src): src=f'/home/user/vsl/sil3/up/{n}.png'
    a=np.asarray(Image.open(src).convert('RGB'),float)
    b=Image.open(f).convert('RGB')
    bd=np.asarray(b.resize(a.shape[1::-1],Image.LANCZOS),float)
    g=a.mean((0,1))/np.maximum(bd.mean((0,1)),1)
    big=b.resize((3840,2194),Image.LANCZOS)
    arr=np.clip(np.asarray(big,float)*g,0,255).astype(np.uint8)
    Image.fromarray(arr).save(f'/home/user/vsl/remotion/public/sil2/{n}.jpg',quality=95,subsampling=0)
    print(n,g.round(3))
