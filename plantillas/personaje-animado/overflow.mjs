import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const comp=await selectComposition({serveUrl,id:'Reel',browserExecutable:exe});
for(const t of process.argv.slice(2)){
  await renderStill({composition:comp,serveUrl,frame:Math.round(parseFloat(t)*30),output:`out/o_${t}.png`,imageFormat:'png',scale:0.5,browserExecutable:exe});
}
console.log('done');
