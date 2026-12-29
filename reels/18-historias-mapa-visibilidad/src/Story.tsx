import {AbsoluteFill,OffthreadVideo,Img,staticFile,useCurrentFrame,spring,interpolate,useVideoConfig} from 'remotion';
const F="'Inter','Noto Color Emoji',sans-serif";
const pop=(f:number,at:number,fps:number)=>spring({frame:f-at,fps,config:{damping:14,stiffness:180}});
const Box:React.FC<{t:string;at:number;top:number;size?:number;bg?:string;col?:string;out?:number}>=({t,at,top,size=58,bg='#fff',col='#000',out=9999})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();const s=pop(f,at,fps);
  const o=interpolate(f,[out,out+8],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  if(f<at) return null;
  return <div style={{position:'absolute',top,left:0,right:0,display:'flex',justifyContent:'center',opacity:o,transform:`scale(${0.6+0.4*s})`}}>
    <div style={{maxWidth:900,background:bg,color:col,fontFamily:F,fontWeight:700,fontSize:size,lineHeight:1.22,padding:'14px 26px',borderRadius:18,textAlign:'center',boxDecorationBreak:'clone'}}>{t}</div></div>;
};
export const Story:React.FC<{clip:string;l1:string;l2:string;close:string;t1:number;t2:number;shotTop:number;shotSub?:string}>=({clip,l1,l2,close,t1,t2,shotTop,shotSub})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const shot=pop(f,90,fps), shotOut=interpolate(f,[168,178],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const prod=pop(f,172,fps);
  const link=pop(f,214,fps); const bounce=Math.abs(Math.sin((f-214)/7))*18;
  return <AbsoluteFill style={{background:'#000'}}>
    <OffthreadVideo src={staticFile(clip)} muted/>
    <AbsoluteFill style={{background:`rgba(0,0,0,${interpolate(f,[168,180],[0,0.45],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})})`}}/>
    {f<176 && <div style={{position:'absolute',top:t1,left:0,right:0,display:'flex',flexDirection:'column',alignItems:'center',gap:10,opacity:interpolate(f,[168,176],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}>
      {[l1,l2].filter(Boolean).map((t,i)=><div key={i} style={{maxWidth:900,background:'#fff',color:'#000',fontFamily:F,fontWeight:700,fontSize:58,lineHeight:1.22,padding:'14px 26px',borderRadius:18,textAlign:'center'}}>{t}</div>)}
    </div>}
    
    {f>=90 && f<180 && <div style={{position:'absolute',top:shotTop,left:170,width:740,height:470,borderRadius:28,background:'#1c1c1e',border:'4px dashed #8e8e93',boxShadow:'0 30px 60px rgba(0,0,0,.5)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
      transform:`rotate(-3deg) scale(${(0.5+0.5*shot)*(1-shotOut)})`,fontFamily:F,color:'#fff',textAlign:'center',gap:14}}>
      <div style={{fontSize:70}}>📊</div>
      <div style={{fontSize:42,fontWeight:800}}>TU PANTALLAZO AQUÍ</div>
      <div style={{fontSize:30,color:'#c7c7cc',padding:'0 40px'}}>{shotSub||'crecimiento de seguidores / estadísticas reales de tu cuenta'}</div></div>}
    {f>=172 && <div style={{position:'absolute',top:300,left:90,width:900,transform:`translateY(${(1-prod)*500}px)`,opacity:prod,borderRadius:26,overflow:'hidden',boxShadow:'0 30px 70px rgba(0,0,0,.6)'}}>
      <Img src={staticFile('prod.png')} style={{width:'100%',display:'block'}}/></div>}
    <Box t={close} at={186} top={1210} size={54}/>
    {f>=214 && <div style={{position:'absolute',top:1400,left:0,right:0,display:'flex',flexDirection:'column',alignItems:'center',gap:22,transform:`scale(${0.5+0.5*link})`}}>
      <div style={{background:'#fff',borderRadius:22,padding:'18px 34px',display:'flex',alignItems:'center',gap:16,boxShadow:'0 10px 30px rgba(0,0,0,.35)',fontFamily:F}}>
        <svg width="46" height="46" viewBox="0 0 24 24"><path fill="none" stroke="#3897f0" strokeWidth="2.6" strokeLinecap="round" d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>
        <span style={{fontSize:46,fontWeight:800,color:'#3897f0',letterSpacing:0.3}}>MAPA DE LA VISIBILIDAD</span></div>
      <div style={{fontFamily:F,fontWeight:800,fontSize:46,color:'#fff',textShadow:'0 3px 12px rgba(0,0,0,.7)',transform:`translateY(${bounce}px)`}}>Dale clic aquí abajo 👇</div>
    </div>}
  </AbsoluteFill>;
};
