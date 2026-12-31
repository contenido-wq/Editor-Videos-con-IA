const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const d=process.cwd();const u=f=>'file://'+path.join(d,f);
const font=(n,f)=>`@font-face{font-family:${n};src:url(${u('node_modules/@fontsource/'+f)})}`;
const css=`${font('brush','caveat-brush/files/caveat-brush-latin-400-normal.woff2')}${font('iserif','instrument-serif/files/instrument-serif-latin-400-italic.woff2')}
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:Inter,sans-serif;color:#fff}
.l{filter:contrast(1.05) saturate(1.12) brightness(1.04);position:absolute;left:0;top:0;width:1080px;height:1920px}
.a{position:absolute;white-space:nowrap;line-height:1}
.cap{position:absolute;top:1390px;left:0;width:1080px;text-align:center;font-weight:700;font-size:68px;letter-spacing:-.8px;-webkit-text-stroke:8px rgba(12,12,12,.9);paint-order:stroke fill;text-shadow:0 4px 12px rgba(0,0,0,.6)}
.sh{text-shadow:0 4px 18px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.5)}`;
const page=(bg,under,over,cap)=>`<style>${css}</style><img class="l" src="${u(bg+'.jpg')}">${under}${over.person?`<img class="l" src="${u(bg+'_p.png')}">`:''}${over.html}<div class="cap">${cap}</div>`;
const C=(top,s,extra='')=>`<div class="a" style="top:${top}px;left:0;width:1080px;text-align:center;${s}">${extra}</div>`;
const dim=`<div class="l" style="filter:none;background:linear-gradient(rgba(0,0,0,.36),rgba(0,0,0,.14) 45%,rgba(0,0,0,0) 65%)"></div>`;
const big='font-weight:900;letter-spacing:-.05em;';
const lab="font-family:iserif;font-size:74px;";
const pages={
// 1. texto gigante detrás de ti
'1a':page('f1',dim+
  C(120,lab+'font-size:92px;text-shadow:0 3px 12px rgba(0,0,0,.8)','pobres: días')+C(225,lab+'font-size:92px;text-shadow:0 3px 12px rgba(0,0,0,.8)','clase media: meses')+
  C(360,"font-family:iserif;font-size:124px",'millonarios')+C(530,big+'font-size:400px;color:#FFC24D','AÑOS'),{person:true,html:''},'Piensan en años'),
'1b':page('f2',dim+C(110,"font-family:iserif;font-size:150px",'¿cuántos')+C(290,big+'font-size:370px;color:#FFC24D','AÑOS')+C(605,"font-family:iserif;font-size:160px",'llevas tú?'),{person:true,html:''},'Experto como dices'),
// 2. escrito a mano
'2a':page('f1',dim,{html:`<div style="font-family:brush;text-shadow:0 4px 14px rgba(0,0,0,.6)">
 <div class="a" style="left:110px;top:190px;font-size:104px;transform:rotate(-3deg)">pobres → días</div>
 <div class="a" style="left:110px;top:350px;font-size:104px;transform:rotate(-1deg)">clase media → meses</div>
 <div class="a" style="left:110px;top:540px;font-size:104px;transform:rotate(-2deg)">millonarios →</div>
 <div class="a" style="left:690px;top:505px;font-size:170px;color:#FFD23F;transform:rotate(-4deg)">años</div></div>
 <svg class="l" style="filter:none" fill="none" stroke="#FFD23F" stroke-width="10" stroke-linecap="round"><path d="M700 520 C850 455 1010 500 1005 590 C1000 690 800 730 690 670 C620 625 660 540 790 505"/></svg>`},'Piensan en años'),
'2b':page('f2',dim,{html:`<div style="font-family:brush;text-shadow:0 4px 14px rgba(0,0,0,.6)">
 <div class="a" style="left:0;width:1080px;text-align:center;top:240px;font-size:150px;transform:rotate(-3deg)">¿cuántos <span style="color:#FFD23F">años</span></div>
 <div class="a" style="left:0;width:1080px;text-align:center;top:410px;font-size:150px;transform:rotate(-3deg)">llevas tú?</div></div>
 <svg class="l" style="filter:none" fill="none" stroke="#FFD23F" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M560 215 C640 200 850 205 900 235" opacity="0"/><path d="M870 560 C990 640 1010 790 915 900"/><path d="M990 855 L912 905 L900 812"/></svg>`},'Experto como dices'),
// 3. editorial limpio, sin cajas
'3a':page('f1',dim,{html:['pobres|días|190|.85','clase media|meses|375|.85','millonarios|años|560|1'].map(r=>{const [a,b,y,o]=r.split('|');
 return `<div class="a sh" style="left:90px;top:${+y+40}px;font-family:iserif;font-size:80px;opacity:${o}">${a}</div><div class="a sh" style="right:90px;top:${y}px;font-weight:900;letter-spacing:-.04em;font-size:140px;opacity:${o};${o==='1'?'color:#FFC24D':''}">${b}</div>
 <div style="position:absolute;left:90px;right:90px;top:${+y+160}px;height:3px;background:rgba(255,255,255,${o==='1'?.95:.4})"></div>`}).join('')},'Piensan en años'),
'3b':page('f2',dim,{html:`<div class="a sh" style="left:90px;top:230px;font-family:iserif;font-size:120px">¿Cuántos años</div>
 <div class="a sh" style="left:90px;top:355px;font-weight:900;letter-spacing:-.05em;font-size:215px">llevas tú?</div>
 <div style="position:absolute;left:96px;top:600px;width:240px;height:10px;background:#FFC24D"></div>`},'Experto como dices'),
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [k,h] of Object.entries(pages)){fs.writeFileSync(k+'.html',h);await p.goto(u(k+'.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:k+'.png'});}
await b.close();})();
