import cv2, numpy as np, mediapipe as mp, sys
from mediapipe.tasks.python import vision, BaseOptions
src,ss,dur,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
opt=vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path='selfie_multiclass.tflite'),output_confidence_masks=True,running_mode=vision.RunningMode.IMAGE)
seg=vision.ImageSegmenter.create_from_options(opt)
cap=cv2.VideoCapture(src); cap.set(cv2.CAP_PROP_POS_MSEC,ss*1000)
W,H=1080,1920; vw=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'mp4v'),30,(W,H))
rng=np.random.default_rng(3)
yy,xx=np.mgrid[0:H,0:W]
moon=np.sqrt((xx-540)**2+(yy-760)**2)
n=int(dur*30); prev=None
for i in range(n):
    ok,fr=cap.read()
    if not ok: break
    rgb=cv2.cvtColor(fr,cv2.COLOR_BGR2RGB)
    res=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=rgb))
    cm=res.confidence_masks; m=1-cm[0].numpy_view()   # 1 - background
    m=cv2.resize(m,(W,H)); m=cv2.GaussianBlur(m,(0,0),3)
    if prev is not None: m=0.6*m+0.4*prev
    prev=m
    lum=cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    lum=cv2.resize(lum,(W,H))
    noise=rng.random((H,W)).astype(np.float32)
    # stippled edges: dither the soft mask
    edge=np.clip(m*1.15-0.05,0,1)
    fig=(edge>noise*0.9+0.05).astype(np.float32)
    # moon with dithered edge
    mo=np.clip((360-moon)/40+0.5,0,1); moonm=(mo>noise).astype(np.float32)
    bg=np.zeros((H,W,3),np.float32)
    bg+= moonm[...,None]*np.array([0.96,0.96,0.94])
    # figure: electric blue modulated by luminance, with grain
    shade=np.clip(0.35+0.9*lum+ (noise-0.5)*0.25,0,1.2)
    blue=np.stack([0.12*shade,0.30*shade,1.0*np.clip(shade*1.05,0,1)],-1)
    img=bg*(1-fig[...,None])+blue*fig[...,None]
    g=(rng.random((H,W))-0.5)*0.08; img=np.clip(img+g[...,None],0,1)
    vw.write(cv2.cvtColor((img*255).astype(np.uint8),cv2.COLOR_RGB2BGR))
vw.release(); print("frames",i+1)
