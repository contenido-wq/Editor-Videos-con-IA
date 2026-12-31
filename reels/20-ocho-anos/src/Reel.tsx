import React from 'react';
import {AbsoluteFill,OffthreadVideo,Sequence,staticFile,useCurrentFrame,useVideoConfig,interpolate,Easing,random} from 'remotion';
import W from './words.json';
import S from './shots.json';
import C from './cuts.json';
const F='Inter, "Noto Color Emoji", sans-serif';
const GOLD='#FFB547';
const E=(t:number,a:number,b:number,o:number[]=[0,1],ease=Easing.out(Easing.cubic))=>interpolate(t,[a,b],o,{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:ease});
const SHOTS=S as [number,number,string,number][];
const RATE=1.5;

// cámara en mano: vaivén continuo
const hand=(t:number,k=1)=>({x:(Math.sin(t*1.9)*11+Math.sin(t*3.7+1)*5)*k,y:(Math.sin(t*2.4+2)*9+Math.sin(t*4.3)*4)*k,r:(Math.sin(t*1.3)*0.45+Math.sin(t*2.9)*0.2)*k});

// subtítulos: mayúscula inicial, resto en minúscula, solo blanco
const PROPER:Record<string,string>={dios:'Dios',ia:'IA',ceo:'CEO'};
type Wd={w:string;s:number;e:number};
const GROUPS:{s:number;e:number;text:string}[]=(()=>{const g:Wd[][]=[];let cur:Wd[]=[];const ws=W as Wd[];
  ws.forEach((w,i)=>{const prev=cur[cur.length-1];
    if(prev&&w.s-prev.e>0.45){g.push(cur);cur=[];}
    cur.push(w);
    const len=cur.map(x=>x.w).join(' ').length;const next=ws[i+1];
    if(cur.length>=4||/[.?!,]$/.test(w.w)||(next&&len+next.w.length>21)){g.push(cur);cur=[];}
  });
  if(cur.length)g.push(cur);
  return g.map(x=>{const text=x.map(w=>{const c=w.w.replace(/[¡!.,:"]/g,'');const l=c.toLowerCase();const bare=l.replace(/[¿?]/g,'');return PROPER[bare]?l.replace(bare,PROPER[bare]):l;}).join(' ')
    .replace(/^([¿]?)(.)/,(_,a,b)=>a+b.toUpperCase());
    return {s:x[0].s,e:x[x.length-1].e,text};});})();

const Caption:React.FC<{t:number}>=({t})=>{
  const i=GROUPS.findIndex((g,k)=>t>=g.s-0.04&&t<Math.min(GROUPS[k+1]?GROUPS[k+1].s-0.04:1e9,g.e+0.5));
  if(i<0)return null;const g=GROUPS[i];
  const pop=E(t,g.s-0.04,g.s+0.08,[0.93,1]);
  return <div style={{position:'absolute',top:1390,left:40,right:40,textAlign:'center'}}>
    <div style={{display:'inline-block',transform:`scale(${pop})`,fontFamily:F,fontWeight:700,fontSize:68,lineHeight:1.15,letterSpacing:-0.8,color:'#fff',
      WebkitTextStroke:'8px rgba(12,12,12,.9)',paintOrder:'stroke fill',textShadow:'0 4px 12px rgba(0,0,0,.6)'}}>{g.text}</div></div>;
};

const SpeedLines:React.FC<{t:number;seed:number}>=({t,seed})=>{
  const o=E(t,0,0.34,[0.9,0]);if(o<=0)return null;
  const step=Math.floor(t*24);
  return <svg width={1080} height={1920} style={{position:'absolute',opacity:o}}>
    {new Array(70).fill(0).map((_,i)=>{const a=random(`a${seed}-${i}-${step}`)*Math.PI*2;const r1=520+random(`r${seed}-${i}-${step}`)*380;const w=2+random(`w${seed}-${i}`)*9;
      const c=Math.cos(a),s=Math.sin(a);
      return <polygon key={i} fill="#fff" points={`${540+c*r1},${900+s*r1} ${540+c*1500-s*w},${900+s*1500+c*w} ${540+c*1500+s*w},${900+s*1500-c*w}`}/>;})}
  </svg>;
};

const Shot:React.FC<{i:number}>=({i})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const [a,b,name,from]=SHOTS[i];const t=f/fps,d=b-a;
  const start=Math.max(0,Math.min(from,5.0-d*RATE));
  const whip=E(t,0,0.2,[1.32,1],Easing.out(Easing.exp));
  const push=i%3===1?E(t,0,d,[1.16,1.06],Easing.linear):E(t,0,d,[1.06,1.18],Easing.linear);
  const h=hand(t+i*1.7,1.2);
  const shake=E(t,0,0.3,[18,0]);
  const sx=(random(`x${i}-${f}`)-0.5)*shake*2, sy=(random(`y${i}-${f}`)-0.5)*shake*2;
  const slide=(i%2?1:-1)*E(t,0,0.18,[90,0],Easing.out(Easing.exp));
  const pan=(i%2?1:-1)*E(t,0,d,[-18,18],Easing.linear);
  return <AbsoluteFill style={{background:'#000',overflow:'hidden'}}>
    <AbsoluteFill style={{transform:`translate(${h.x+sx+slide+pan}px,${h.y+sy}px) rotate(${h.r}deg) scale(${whip*push})`,transformOrigin:'50% 42%',filter:t<0.12?`blur(${E(t,0,0.12,[10,0])}px)`:undefined}}>
      <OffthreadVideo muted playbackRate={RATE} startFrom={Math.round(start*fps)} src={staticFile(`a_${name}.mp4`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
    </AbsoluteFill>
    <SpeedLines t={t} seed={i}/>
    <AbsoluteFill style={{background:'#fff',opacity:E(t,0,0.1,[0.55,0])}}/>
  </AbsoluteFill>;
};

const Cards:React.FC<{t:number}>=({t})=>{
  if(t<77.2||t>83.95)return null;
  const rows=[{s:78.46,a:'Los pobres',b:'Días',bg:'#fff',c:'#111'},{s:80.56,a:'La clase media',b:'Meses',bg:'#14484a',c:'#fff'},{s:83.2,a:'Los millonarios',b:'Años',bg:GOLD,c:'#111'}];
  const tits=[77.3,79.08,81.5];const h=hand(t,0.5);
  return <div style={{position:'absolute',top:170,left:80,right:80,display:'flex',flexDirection:'column',gap:22,opacity:E(t,83.75,83.95,[1,0]),transform:`translate(${h.x}px,${h.y}px)`}}>
    {rows.map((r,i)=>{if(t<tits[i]-0.05)return null;const k=E(t,tits[i]-0.05,tits[i]+0.2,[0,1],Easing.out(Easing.back(1.6)));const v=E(t,r.s-0.08,r.s+0.12,[0,1],Easing.out(Easing.back(2.2)));
      return <div key={i} style={{transform:`scale(${k})`,background:r.bg,color:r.c,borderRadius:28,padding:'20px 36px',display:'flex',alignItems:'center',justifyContent:'space-between',boxShadow:'0 14px 34px rgba(0,0,0,.4)',fontFamily:F}}>
        <span style={{fontWeight:700,fontSize:52}}>{r.a}</span>
        <span style={{fontWeight:800,fontSize:96,transform:`scale(${v})`,display:'inline-block',minWidth:300,textAlign:'right'}}>{r.b}</span></div>;})}
  </div>;
};

export const Reel:React.FC=()=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;
  // cada regreso a cámara cambia de encuadre
  let n=0,since=0;SHOTS.forEach((s,i)=>{if(t>=s[1]-0.001){n=i+1;since=s[1];}});
  // en cada corte de la toma que quede a la vista también cambia el encuadre
  (C.cuts as number[][]).slice(1).forEach(c=>{if(t>=c[0]-0.001&&!SHOTS.some(s=>s[0]<c[0]&&c[0]<s[1])){n++;since=Math.max(since,c[0]);}});
  const next=SHOTS[n]?SHOTS[n][0]:96.3;
  const base=[1.08,1.22,1.12,1.26][n%4];
  const move=E(t,since,Math.max(next,since+0.6),n%2?[0.08,0]:[0,0.08],Easing.linear);
  let z=base+move+E(t,since,since+0.18,[0.08,0]);
  if(t>=77.2&&t<83.95){z=(t<78.912?1.1:t<80.998?1.24:1.12)+E(t,77.2,83.9,[0,0.08],Easing.linear);[78.46,80.56,83.2].forEach(p=>{if(t>=p)z+=0.07*E(t,p,p+0.35,[1,0]);});}
  const h=hand(t);
  const end=E(t,94.2,94.5,[0,1],Easing.out(Easing.back(1.8)));
  return <AbsoluteFill style={{background:'#000',overflow:'hidden'}}>
    <AbsoluteFill style={{transform:`translate(${h.x}px,${h.y}px) rotate(${h.r}deg) scale(${z})`,transformOrigin:'52% 50%'}}>
      <OffthreadVideo muted src={staticFile('cut.mp4')} style={{width:'100%',height:'100%',objectFit:'cover',filter:'contrast(1.05) saturate(1.08) brightness(1.03)'}}/>
    </AbsoluteFill>
    {SHOTS.map((s,i)=><Sequence key={i} from={Math.round(s[0]*fps)} durationInFrames={Math.round(s[1]*fps)-Math.round(s[0]*fps)}><Shot i={i}/></Sequence>)}
    <Cards t={t}/>
    <Caption t={t}/>
    {t>=94.2&&<div style={{position:'absolute',top:260,left:0,right:0,display:'flex',justifyContent:'center',transform:`scale(${end})`}}>
      <div style={{background:'#fff',borderRadius:28,padding:'22px 40px',maxWidth:900,textAlign:'center',fontFamily:F,fontWeight:800,fontSize:62,lineHeight:1.12,color:'#111',boxShadow:'0 14px 34px rgba(0,0,0,.4)'}}>¿Cuántos años llevas tú?<br/>Escríbelo 👇</div></div>}
  </AbsoluteFill>;
};
