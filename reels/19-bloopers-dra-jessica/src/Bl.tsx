import React from 'react';
import {AbsoluteFill,OffthreadVideo,Img,staticFile,useCurrentFrame,interpolate,spring,useVideoConfig} from 'remotion';
import {LABELS,MEMES} from './ev';
const F='Inter, "Noto Color Emoji", sans-serif';
const PUNCH=[3.85,13.25,21.6,37.15,43.6,52.8,61.5,81.1,86.0];
const Label:React.FC<{s:number;e:number;es:string;en:string}>=({s,e,es,en})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;
  if(t<s||t>e) return null;
  const k=spring({frame:f-s*fps,fps,config:{damping:14,stiffness:220}});
  const out=interpolate(t,[e-0.12,e],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{position:'absolute',top:190,left:0,right:0,display:'flex',justifyContent:'center',opacity:out,transform:`scale(${0.7+0.3*k})`}}>
    <div style={{background:'#fff',borderRadius:22,padding:'16px 30px 14px',maxWidth:940,textAlign:'center',boxShadow:'0 8px 30px rgba(0,0,0,.35)'}}>
      <div style={{fontFamily:F,fontWeight:800,fontSize:56,lineHeight:1.12,color:'#111'}}>{es}</div>
      <div style={{fontFamily:F,fontWeight:600,fontStyle:'italic',fontSize:34,color:'#6b6b6b',marginTop:6}}>🌎 {en}</div>
    </div></div>;
};
const Meme:React.FC<{s:number;e:number;src:string;i:number;top?:number}>=({s,e,src,i,top})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;
  if(t<s||t>e) return null;
  const k=spring({frame:f-s*fps,fps,config:{damping:10,stiffness:260}});
  const out=interpolate(t,[e-0.12,e],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const rot=i%2?4:-4;
  return <div style={{position:'absolute',top:top||1060,left:0,right:0,display:'flex',justifyContent:'center',opacity:out}}>
    <div style={{transform:`scale(${k}) rotate(${rot}deg)`,background:'#fff',padding:12,borderRadius:16,boxShadow:'0 14px 40px rgba(0,0,0,.5)'}}>
      <Img src={staticFile(src)} style={{width:640,display:'block',borderRadius:8}}/></div></div>;
};
export const Bl:React.FC=()=>{
  const f=useCurrentFrame();const t=f/30;
  let z=1; for(const p of PUNCH){ if(t>=p&&t<p+1.2){ z=Math.max(z,interpolate(t,[p,p+0.12,p+0.9,p+1.2],[1,1.13,1.13,1],{extrapolateRight:'clamp'})); } }
  const tIn=spring({frame:f,fps:30,config:{damping:12,stiffness:200}});
  const tOut=interpolate(t,[2.5,2.7],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const endK=spring({frame:f-88.4*30,fps:30,config:{damping:12}});
  return <AbsoluteFill style={{background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile('cut.mp4')} muted/></AbsoluteFill>
    {t<2.7&&<div style={{position:'absolute',top:170,left:0,right:0,display:'flex',flexDirection:'column',alignItems:'center',gap:14,opacity:tOut,transform:`scale(${0.6+0.4*tIn})`}}>
      <div style={{background:'#FFD400',borderRadius:20,padding:'12px 28px',fontFamily:F,fontWeight:900,fontSize:62,color:'#111',transform:'rotate(-2deg)'}}>BLOOPERS 🎬🇨🇴</div>
      <div style={{background:'#fff',borderRadius:20,padding:'14px 28px',maxWidth:940,textAlign:'center',fontFamily:F,fontWeight:800,fontSize:52,color:'#111',lineHeight:1.12}}>Lo que NO viste grabando con la Dra. Jessica 😂</div>
      <div style={{fontFamily:F,fontWeight:700,fontStyle:'italic',fontSize:36,color:'#fff',textShadow:'0 2px 10px #000'}}>🌎 What you didn't see behind the scenes</div></div>}
    {LABELS.map(([s,e,es,en],i)=><Label key={i} s={s} e={e} es={es} en={en}/>)}
    {MEMES.map(([s,e,src],i)=><Meme key={i} s={s} e={e} src={src} i={i} top={src==='pikachu.jpg'?1380:undefined}/>)}
    {t>=6.55&&t<7.55&&<div style={{position:'absolute',top:1500,left:0,right:0,display:'flex',justifyContent:'center'}}><div style={{background:'#111',color:'#fff',fontFamily:F,fontWeight:900,fontSize:60,padding:'8px 30px',transform:'rotate(-3deg)'}}>#$%&!! 🤬</div></div>}
    {t>=88.4&&<AbsoluteFill style={{background:`rgba(0,0,0,${0.55*endK})`,justifyContent:'center',alignItems:'center'}}>
      <div style={{transform:`scale(${endK})`,display:'flex',flexDirection:'column',alignItems:'center',gap:18}}>
        <div style={{background:'#FFD400',borderRadius:22,padding:'16px 34px',fontFamily:F,fontWeight:900,fontSize:68,color:'#111',textAlign:'center'}}>¿Parte 2? 😂</div>
        <div style={{background:'#fff',borderRadius:22,padding:'14px 30px',fontFamily:F,fontWeight:800,fontSize:50,color:'#111',textAlign:'center',maxWidth:900}}>Síguela y comenta "OTRA" 👇</div>
        <div style={{fontFamily:F,fontWeight:700,fontStyle:'italic',fontSize:36,color:'#fff'}}>🌎 From Colombia to the world 🇨🇴</div></div></AbsoluteFill>}
  </AbsoluteFill>;
};
