import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const [mode,id,...rest]=process.argv.slice(2);
const P=JSON.parse(fs.readFileSync('stories.json'))[id];
const comp=await selectComposition({serveUrl,id:'Story',inputProps:P,browserExecutable:exe});
if(mode==='still'){ for(const s of rest){await renderStill({composition:comp,serveUrl,frame:Math.round(parseFloat(s)*30),output:`out/${id}_${s}.jpg`,imageFormat:'jpeg',jpegQuality:80,scale:0.4,inputProps:P,browserExecutable:exe});} }
else await renderMedia({composition:comp,serveUrl,codec:'h264',crf:16,outputLocation:`out/${id}.mp4`,inputProps:P,browserExecutable:exe,concurrency:4});
console.log('ok');
