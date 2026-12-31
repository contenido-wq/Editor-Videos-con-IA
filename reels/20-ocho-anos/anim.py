import json,sys
from concurrent.futures import ThreadPoolExecutor
from kie import *
A={
'iceberg':"Slow cinematic camera tilt down from the man on the tip of the iceberg to the underwater part. Water surface ripples, golden hearts float upward, inside the ice the small scenes move subtly: typing, filming. The man barely breathes. Keep the illustration style.",
'ia':"The giant robot slowly leans closer and its fingers move toward the laptop while the man glances back worried, visor light pulses, subtle camera push in. Keep the illustration style.",
'escalera':"The man turns and keeps climbing the stairs step by step toward the sunrise, seen as the camera slowly rises; papers flutter on the lower steps, sun rays grow. Keep the illustration style.",
'semilla':"The man gently presses the soil around the glowing sapling, the sapling grows a few new golden leaves, the roots below pulse with light, leaves of the big tree sway, slow camera push in. Keep the illustration style.",
'noche':"The man keeps typing tired, rubs his eyes once, laptop light flickers, steam rises from coffee, city lights twinkle, slow camera push in. Keep the illustration style.",
}
def one(kv):
    k,p=kv
    u=upload(f'img/{k}.png',f'jt21_{k}.png')
    t=create({"model":"kling/v2-5-turbo-image-to-video-pro","input":{"prompt":p,"image_url":u,"duration":"5","negative_prompt":"text, letters, watermark, morphing face, extra limbs, photorealistic","cfg_scale":0.5}})
    r=wait(t,1200) if t else None
    if r: dl(r,f'vid/{k}.mp4')
    print(k,bool(r),flush=True)
with ThreadPoolExecutor(5) as ex: list(ex.map(one,A.items()))
