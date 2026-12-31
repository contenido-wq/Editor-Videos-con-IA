import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const [mode,...rest]=process.argv.slice(2);
const comp=await selectComposition({serveUrl,id:'Reel',browserExecutable:exe});
if(mode==='still'){ for(const s of rest){await renderStill({composition:comp,serveUrl,frame:Math.min(comp.durationInFrames-1,Math.round(parseFloat(s)*comp.fps)),output:`out/s_${s}.jpg`,imageFormat:'jpeg',jpegQuality:80,scale:0.3,browserExecutable:exe});} }
else await renderMedia({composition:comp,serveUrl,codec:'h264',crf:17,muted:true,outputLocation:'out/video.mp4',browserExecutable:exe,concurrency:3,offthreadVideoCacheSizeInBytes:2e9,timeoutInMilliseconds:120000});
console.log('ok');
