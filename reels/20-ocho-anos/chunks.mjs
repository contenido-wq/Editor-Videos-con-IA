import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const comp=await selectComposition({serveUrl,id:'Reel',browserExecutable:exe});
const N=comp.durationInFrames,S=384;
for(let a=0,i=0;a<N;a+=S,i++){
  const out=`out/c${i}.mp4`;
  if(fs.existsSync(out))continue;
  for(let k=0;k<3;k++){
    try{await renderMedia({composition:comp,serveUrl,codec:'h264',crf:17,muted:true,frameRange:[a,Math.min(N,a+S)-1],outputLocation:out,browserExecutable:exe,concurrency:2,offthreadVideoCacheSizeInBytes:1e9,timeoutInMilliseconds:120000,logLevel:'error'});console.log('chunk',i,'ok');break;}
    catch(e){console.log('chunk',i,'fail',k,String(e.message).slice(0,160));if(k===2)throw e;}
  }
}
console.log('done',N);
