# Alinea el texto verdadero (truth.json: lista de palabras) con los tiempos de una transcripción nueva del corte
import json,re,unicodedata,difflib,sys
truth=json.load(open(sys.argv[1])); R=json.load(open(sys.argv[2])); dur=int(sys.argv[4])
def n(s): return re.sub(r'[^a-z0-9ñ]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
A=[n(x) for x in truth]; B=[n(r['w']) for r in R]
sm=difflib.SequenceMatcher(None,A,B,autojunk=False); tim=[None]*len(truth); matched=0
for blk in sm.get_matching_blocks():
    for k in range(blk.size): tim[blk.a+k]=(R[blk.b+k]['start'],min(R[blk.b+k]['end'],dur)); matched+=1
for i in range(len(tim)):
    if tim[i] is None:
        j=i-1
        while j>=0 and tim[j] is None: j-=1
        k=i+1
        while k<len(tim) and tim[k] is None: k+=1
        lo=tim[j][1] if j>=0 else 0; hi=tim[k][0] if k<len(tim) else min(dur,lo+400)
        c=k-j-1; p=i-j; tim[i]=(round(lo+(hi-lo)*(p-1)/c),round(lo+(hi-lo)*p/c))
json.dump({"words":[{"w":t,"s":min(s,dur-200),"e":min(e,dur)} for t,(s,e) in zip(truth,tim)],"dur":dur},open(sys.argv[3],'w'),ensure_ascii=False)
print(len(truth),"palabras, alineadas exactas:",matched)
