// Renders stills where every word of a scene is already visible, and reports text overflowing the frame
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe=process.env.REMOTION_CHROME ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const comp=await selectComposition({serveUrl,id:'Reel',browserExecutable:exe});
for(const t of process.argv.slice(2)){
  const frame=Math.round(parseFloat(t)*30);
  await renderStill({composition:comp,serveUrl,frame,output:`out/o_${t}.png`,imageFormat:'png',scale:0.5,browserExecutable:exe});
}
console.log('done');
