import React from 'react';
import {AbsoluteFill,OffthreadVideo,Img,Sequence,staticFile,useCurrentFrame,useVideoConfig,interpolate,Easing} from 'remotion';
import W from './words.json';
import C from './cuts.json';
const F='Inter, "Noto Color Emoji", sans-serif';
const GOLD='#FFB547';
const E=(t:number,a:number,b:number,o:number[]=[0,1],ease=Easing.out(Easing.cubic))=>interpolate(t,[a,b],o,{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:ease});

// ilustraciones del personaje (segundos del corte)
const BROLL:{a:number;b:number;src:string;from?:number;video?:boolean}[]=[
 {a:2.94,b:6.75,src:'iceberg.mp4',video:true},
 {a:14.75,b:16.66,src:'dios.png'},
 {a:24.05,b:27.65,src:'influencer.png'},
 {a:41.95,b:45.95,src:'ia.mp4',video:true},
 {a:55.45,b:59.42,src:'noche.mp4',video:true},
 {a:64.25,b:68.0,src:'escalera.mp4',video:true,from:0.3},
 {a:84.02,b:88.38,src:'semilla.mp4',video:true},
];

const KEY=/^(2026|increíble|soltar|dios|sorprenda|cinco|minutos|ocho|años|ia|éxito|comparar|compárese|retador|trabajo|proceso|resultados|pobres|días|meses|millonarios|sembrar|experto|trayectoria)$/i;
const clean=(s:string)=>s.replace(/[¿?¡!.,:"]/g,'');
type Wd={w:string;s:number;e:number};
const GROUPS:Wd[][]=(()=>{const g:Wd[][]=[];let cur:Wd[]=[];
  (W as Wd[]).forEach((w,i)=>{const prev=cur[cur.length-1];
    if(prev&&w.s-prev.e>0.5){g.push(cur);cur=[];}
    cur.push(w);
    const len=cur.map(x=>x.w).join(' ').length;
    const next=(W as Wd[])[i+1];
    if(cur.length>=3||len>=16||/[.?!,]$/.test(w.w)||(next&&len+next.w.length>19)){g.push(cur);cur=[];}
  });
  if(cur.length)g.push(cur);return g;})();

const Caption:React.FC<{t:number}>=({t})=>{
  const low=BROLL.some(b=>t>=b.a&&t<b.b);
  const i=GROUPS.findIndex((g,k)=>t>=g[0].s-0.04&&t<Math.min(GROUPS[k+1]?GROUPS[k+1][0].s-0.04:1e9,g[g.length-1].e+0.5));
  if(i<0)return null;const g=GROUPS[i];
  const pop=E(t,g[0].s-0.04,g[0].s+0.1,[0.86,1],Easing.out(Easing.back(2)));
  return <div style={{position:'absolute',top:low?1540:1330,left:60,right:60,display:'flex',justifyContent:'center'}}>
    <div style={{transform:`scale(${pop})`,display:'flex',flexWrap:'wrap',justifyContent:'center',columnGap:20,textAlign:'center',
      fontFamily:F,fontWeight:900,fontSize:82,lineHeight:1.1,textTransform:'uppercase',letterSpacing:-1}}>
      {g.map((w,k)=>{const on=t>=w.s-0.04&&t<(g[k+1]?g[k+1].s-0.04:1e9);const c=clean(w.w);
        return <span key={k} style={{color:on||KEY.test(c)?GOLD:'#fff',WebkitTextStroke:'10px #000',paintOrder:'stroke fill',textShadow:'0 8px 18px rgba(0,0,0,.55)'}}>{c}</span>;})}
    </div></div>;
};

const Broll:React.FC<{b:typeof BROLL[number]}>=({b})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const t=f/fps,d=b.b-b.a;
  const zoomIn=E(t,0,0.18,[1.16,1]);
  const style:React.CSSProperties={width:'100%',height:'100%',objectFit:'cover'};
  return <AbsoluteFill style={{opacity:E(t,0,0.1),transform:`scale(${zoomIn*(b.video?1+0.03*t/d:1.02+0.12*t/d)})`,transformOrigin:'50% 42%'}}>
    {b.video?<OffthreadVideo muted src={staticFile(b.src)} startFrom={Math.round((b.from||0)*fps)} style={style}/>:<Img src={staticFile(b.src)} style={style}/>}
  </AbsoluteFill>;
};

const Cards:React.FC<{t:number}>=({t})=>{
  if(t<77.1||t>83.95)return null;
  const rows=[{s:78.46,a:'LOS POBRES',b:'DÍAS',bg:'#fff',c:'#111'},{s:80.56,a:'LA CLASE MEDIA',b:'MESES',bg:'#14484a',c:'#fff'},{s:83.2,a:'LOS MILLONARIOS',b:'AÑOS',bg:GOLD,c:'#111'}];
  const tits=[77.28,79.08,81.5];
  return <div style={{position:'absolute',top:170,left:80,right:80,display:'flex',flexDirection:'column',gap:22,opacity:E(t,83.75,83.95,[1,0])}}>
    {rows.map((r,i)=>{const k=E(t,tits[i]-0.05,tits[i]+0.2,[0,1],Easing.out(Easing.back(1.6)));const v=E(t,r.s-0.08,r.s+0.12,[0,1],Easing.out(Easing.back(2.2)));
      if(t<tits[i]-0.05)return null;
      return <div key={i} style={{transform:`scale(${k})`,background:r.bg,color:r.c,borderRadius:28,padding:'20px 36px',display:'flex',alignItems:'center',justifyContent:'space-between',boxShadow:'0 14px 34px rgba(0,0,0,.4)',fontFamily:F}}>
        <span style={{fontWeight:800,fontSize:52}}>{r.a}</span>
        <span style={{fontWeight:900,fontSize:96,transform:`scale(${v})`,display:'inline-block',minWidth:300,textAlign:'right'}}>{r.b}</span></div>;})}
  </div>;
};

export const Reel:React.FC=()=>{
  const f=useCurrentFrame();const {fps,durationInFrames}=useVideoConfig();const t=f/fps;
  const cuts=(C.cuts as number[][]);
  let n=0;cuts.forEach((c,i)=>{if(t>=c[0]-0.001)n=i;});
  const st=cuts[n][0];
  const base=[1.02,1.16,1.06,1.2][n%4];
  let z=base+(t-st)*0.008;
  // golpes de zoom en frases clave
  [0.0,9.2,16.0,38.26,46.3,75.75,90.48,92.06].forEach(p=>{ if(t>=p&&t<p+1.4) z+=0.1*E(t,p,p+0.12)*E(t,p+1.0,p+1.4,[1,0]); });
  const end=E(t,94.1,94.4,[0,1],Easing.out(Easing.back(1.8)));
  return <AbsoluteFill style={{background:'#000',overflow:'hidden'}}>
    <AbsoluteFill style={{transform:`scale(${z})`,transformOrigin:'52% 50%'}}>
      <OffthreadVideo muted src={staticFile('cut.mp4')} style={{width:'100%',height:'100%',objectFit:'cover',filter:'contrast(1.05) saturate(1.08) brightness(1.03)'}}/>
    </AbsoluteFill>
    {BROLL.map((b,i)=><Sequence key={i} from={Math.round(b.a*fps)} durationInFrames={Math.round((b.b-b.a)*fps)}><Broll b={b}/></Sequence>)}
    <AbsoluteFill style={{background:'linear-gradient(to bottom, transparent 62%, rgba(0,0,0,.28) 76%, transparent 92%)'}}/>
    <Cards t={t}/>
    <Caption t={t}/>
    {t>=94.1&&<div style={{position:'absolute',top:260,left:0,right:0,display:'flex',justifyContent:'center',transform:`scale(${end})`}}>
      <div style={{background:'#fff',borderRadius:28,padding:'22px 40px',maxWidth:900,textAlign:'center',fontFamily:F,fontWeight:900,fontSize:62,lineHeight:1.12,color:'#111',boxShadow:'0 14px 34px rgba(0,0,0,.4)'}}>¿Cuántos años llevas tú?<br/>Escríbelo 👇</div></div>}
  </AbsoluteFill>;
};
