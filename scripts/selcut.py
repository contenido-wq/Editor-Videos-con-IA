# Corta 'src' manteniendo los intervalos (s,e) de segs.json con select/aselect (sincronía exacta)
import json,sys,subprocess
src,segsf,out=sys.argv[1],sys.argv[2],sys.argv[3]
segs=json.load(open(segsf))
e="+".join(f"between(t,{a-0.0005:.5f},{b-0.0005:.5f})" for a,b in segs)
fc=f"[0:v]select='{e}',setpts=N/FRAME_RATE/TB[v];[0:a]aselect='{e}',asetpts=N/SR/TB[a]"
open(out+".fc","w").write(fc)
subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",src,"-filter_complex_script",out+".fc","-map","[v]","-map","[a]","-r","30000/1001","-c:v","libx264","-preset","fast","-crf","17","-g","15","-c:a","aac","-b:a","256k","-ar","48000",out],check=True)
