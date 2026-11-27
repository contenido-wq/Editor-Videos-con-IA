import json,sys
from PIL import Image,ImageOps,ImageFilter
spec=json.load(open('/home/user/vsl_tools/redact.json'))
src='/home/user/vsl_assets/raw/'; dst='/home/user/vsl_assets/clean/'
for name,s in spec.items():
    im=ImageOps.exif_transpose(Image.open(src+name)).convert('RGB')
    if 'crop' in s:
        a,b,c,d=s['crop']; W,H=im.size; im=im.crop((int(a*W),int(b*H),int(c*W),int(d*H)))
    W,H=im.size
    for a,b,c,d in s.get('blur',[]):
        box=(int(a*W),int(b*H),int(c*W),int(d*H)); r=im.crop(box)
        w,h=r.size
        r=r.resize((max(1,w//28),max(1,h//28)),Image.BILINEAR).resize((w,h),Image.BILINEAR).filter(ImageFilter.GaussianBlur(10))
        im.paste(r,box)
    im.save(dst+name.rsplit('.',1)[0]+'.png')
print(len(spec))
