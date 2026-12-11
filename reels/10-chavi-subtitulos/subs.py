import json,re
W=json.load(open('/home/user/v8/cw.json')); W=W['words'] if isinstance(W,dict) else W
FIX={'Chavi':'Chavi','Cloud':'Claude','meta':'Meta','dañar':'banear','Escriban':'Escribieron','Ey':'Hey'}
j=[]
for x in W:
    t=x['w']; base=t.rstrip('.,?'); 
    if base in FIX: t=FIX[base]+t[len(base):]
    if j and re.fullmatch(r'\.\d{3}',t): j[-1][0]+=t; j[-1][2]=x['end']/1000; continue
    j.append([t,x['start']/1000,x['end']/1000])
def pf(a,b):
    n=len(a)
    for k in range(len(j)-n+1):
        if [x[0] for x in j[k:k+n]]==a:
            for m in range(n): j[k+m][0]=b[m]
pf(['¿Van','esto?'],['Vean','esto.']); pf(['Esto','de','acá'],['Este','de','acá']); pf(['revisen','Que','están'],['revisen','qué','están'])
PROPER={'ManyChat','Chavi','Claude','Meta','Regalo','Perfil'}
G=[];cur=[]
for t,s,e in j:
    base=re.sub(r'^[¿¡]','',t).rstrip('.,?!')
    starts=base[:1].isupper() and base not in PROPER and base not in ('Y',) 
    if cur and (len(cur)>=3 or len(' '.join(x[0] for x in cur)+' '+t)>20 or s-cur[-1][2]>0.25 or starts): G.append(cur); cur=[]
    cur.append([t,s,e])
    if re.search(r'[.,?!]$',t): G.append(cur); cur=[]
if cur: G.append(cur)
ts=lambda x: f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
L=[]
for k,g in enumerate(G):
    a=g[0][1]; b=G[k+1][0][1] if k+1<len(G) else g[-1][2]+0.4
    b=min(b,g[-1][2]+0.6)
    text=re.sub(r'[.,]$','',' '.join(x[0] for x in g)).replace(',','')
    L.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fad(40,0)}}{text}")
head=open('/home/user/v8/subs.ass').read().split('[Events]')[0]+"[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
open('/home/user/v8/subs.ass','w').write(head+'\n'.join(L)+'\n')
print(len(G)); print(' | '.join(l.split('}')[-1] for l in L[30:60]))
