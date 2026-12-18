import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const [mode,...rest]=process.argv.slice(2);
const inputProps={muteVoice:mode==='bg'};
const comp=await selectComposition({serveUrl,id:'Reel',inputProps,browserExecutable:exe});
if(mode==='still'){ for(const s of rest){const fr=Math.round(parseFloat(s)*30); await renderStill({composition:comp,serveUrl,frame:fr,output:`out/s_${s}.jpg`,imageFormat:'jpeg',jpegQuality:80,scale:0.4,inputProps,browserExecutable:exe});} }
else await renderMedia({composition:comp,serveUrl,codec:'h264',crf:mode==='bg'?28:17,outputLocation:mode==='bg'?'out/bg.mp4':'out/reel.mp4',inputProps,browserExecutable:exe,concurrency:4,...(mode==='bg'?{scale:0.25}:{})});
console.log('ok');
