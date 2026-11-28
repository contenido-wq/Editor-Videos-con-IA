import json,sys,subprocess
txt,out=sys.argv[1],sys.argv[2]; prev=sys.argv[3] if len(sys.argv)>3 else ''; nxt=sys.argv[4] if len(sys.argv)>4 else ''
body={"model_id":"eleven_v4","text":open(txt).read().strip(),"voice_settings":{"stability":0.5,"similarity_boost":0.85}}
if prev: body["previous_text"]=prev
if nxt: body["next_text"]=nxt
r=subprocess.run(['curl','-s','-o',out,'-w','%{http_code}','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/dY6cO2NALKfkIeJtSrj5?output_format=mp3_44100_128','-H','xi-api-key: proxy-injected','-H','Content-Type: application/json','-d',json.dumps(body)],capture_output=True,text=True)
print(out,r.stdout)
