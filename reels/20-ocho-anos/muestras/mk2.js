const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const u=f=>'file://'+path.join(process.cwd(),f);
const css=`*{margin:0;padding:0}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:Inter,sans-serif;color:#fff;text-align:center}
img{position:absolute;left:0;top:0;width:1080px;height:1920px}
div{position:absolute;left:0;width:1080px;font-weight:700;-webkit-text-stroke:8px rgba(12,12,12,.9);paint-order:stroke fill;text-shadow:0 5px 14px rgba(0,0,0,.65)}
.s{top:1290px;font-size:68px;letter-spacing:-.8px}.b{top:1375px;font-size:200px;font-weight:800;letter-spacing:-7px;-webkit-text-stroke:14px rgba(12,12,12,.9)}`;
const W=[['dias','Los pobres piensan en','Días'],['meses','La clase media piensa en','Meses'],['anos','Los millonarios piensan en','Años']];
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});
for(const pre of ['i','v'])for(const [k,s,b] of W){const n=pre+'m_'+k;fs.writeFileSync(n+'.html',`<meta charset="utf-8"><style>${css}</style><img src="${u(pre+'_'+k+'.jpg')}" style="${pre==='v'?'filter:contrast(1.05) saturate(1.1) brightness(1.04)':''}"><div class="s">${s}</div><div class="b">${b}</div>`);
await p.goto(u(n+'.html'));await p.waitForTimeout(300);await p.screenshot({path:n+'.png'});}
await br.close();})();
