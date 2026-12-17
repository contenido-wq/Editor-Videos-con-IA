import json,sys,urllib.request,time
V='dY6cO2NALKfkIeJtSrj5'
B=json.load(open('bloques.json'))
only=sys.argv[1:]
for b in B:
    if only and b['id'] not in only: continue
    body={"text":b['t'],"model_id":"eleven_v4","voice_settings":{"stability":0.5,"similarity_boost":0.85}}
    for a in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128",data=json.dumps(body).encode(),headers={"xi-api-key":"proxy-injected","Content-Type":"application/json"}),timeout=300)
            open(b['id']+'.mp3','wb').write(r.read());print('ok',b['id'],flush=True);break
        except Exception as e:
            print('err',b['id'],e,getattr(e,'read',lambda:b'')()[:300],flush=True);time.sleep(5)
