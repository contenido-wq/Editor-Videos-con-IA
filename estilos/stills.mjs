import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const [mode,...ids]=process.argv.slice(2);
for(const estilo of ids){
  const comp=await selectComposition({serveUrl,id:'Estilo',inputProps:{estilo},browserExecutable:exe});
  if(mode==='still'){ for(const fr of [40,200,290]) await renderStill({composition:comp,serveUrl,frame:fr,output:`out/${estilo}_${fr}.jpg`,imageFormat:'jpeg',jpegQuality:80,scale:0.5,inputProps:{estilo},browserExecutable:exe}); }
  else await renderMedia({composition:comp,serveUrl,codec:'h264',crf:26,scale:0.5,outputLocation:`out/${estilo}.mp4`,inputProps:{estilo},browserExecutable:exe,concurrency:4});
  console.log('ok',estilo);
}
