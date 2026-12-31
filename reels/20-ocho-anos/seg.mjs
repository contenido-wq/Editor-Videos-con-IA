import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const comp=await selectComposition({serveUrl,id:'Reel',browserExecutable:exe});
await renderMedia({composition:comp,serveUrl,codec:'h264',crf:17,muted:true,frameRange:[Number(process.argv[2]),Number(process.argv[3])],outputLocation:'out/seg.mp4',browserExecutable:exe,concurrency:2,timeoutInMilliseconds:120000});
console.log('ok');
