import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const [mode,...rest]=process.argv.slice(2);
const comp=await selectComposition({serveUrl,id:'Reel',browserExecutable:exe});
if(mode==='still'){for(const s of rest) await renderStill({composition:comp,serveUrl,frame:Math.round(parseFloat(s)*30),output:`out/s_${s}.jpg`,imageFormat:'jpeg',scale:0.4,browserExecutable:exe});}
else await renderMedia({composition:comp,serveUrl,codec:'h264',crf:14,scale:2,x264Preset:'slow',outputLocation:'out/reel4k.mp4',browserExecutable:exe,concurrency:4});
console.log('ok');
