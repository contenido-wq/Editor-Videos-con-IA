import sys,subprocess
G=sys.argv[1];S='/home/user/v16/remotion/public'
wh=[2.94,14.75,24.05,41.95,55.45,64.25,84.02];pop=[77.28,79.08,81.5,94.1]
inp=['-i','src/voice.wav','-i','mus/m0.mp3','-i',S+'/whoosh.wav','-i',S+'/pop.wav']
f=[f"[0:a]volume={G}dB,apad,atrim=0:96.26,asplit[v][key]",
 "[1:a]aresample=48000,atrim=0:96.26,volume=-11dB,afade=t=in:d=0.6,afade=t=out:st=94.3:d=1.9[m]",
 "[m][key]sidechaincompress=threshold=0.03:ratio=3:attack=40:release=500,asplit[md][mdo]",
 f"[2:a]aresample=48000,asplit={len(wh)}"+''.join(f'[w{i}]' for i in range(len(wh))),
 f"[3:a]aresample=48000,asplit={len(pop)}"+''.join(f'[p{i}]' for i in range(len(pop)))]
for i,t in enumerate(wh): f.append(f"[w{i}]volume=0.12,adelay={int((t-0.08)*1000)}:all=1[x{i}]")
for i,t in enumerate(pop): f.append(f"[p{i}]volume=0.14,adelay={int((t-0.04)*1000)}:all=1[y{i}]")
f.append('[v][md]'+''.join(f'[x{i}]' for i in range(len(wh)))+''.join(f'[y{i}]' for i in range(len(pop)))+f"amix=inputs={2+len(wh)+len(pop)}:normalize=0:duration=first,alimiter=limit=0.84:level=false,aresample=48000[a]")
subprocess.run(['ffmpeg','-nostdin','-v','error','-y']+inp+['-filter_complex',';'.join(f),'-map','[a]','-ac','2','rm/out/mix.wav','-map','[mdo]','rm/out/bg.wav'],check=True)
