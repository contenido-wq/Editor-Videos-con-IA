// node render.mjs still 1.0 4.5 ...   |   node render.mjs   (video completo sin audio en out/video.mp4)
import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe = process.env.CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const [mode, ...rest] = process.argv.slice(2);
const composition = await selectComposition({serveUrl, id: 'Reel', browserExecutable: exe});
if (mode === 'still') {
  for (const s of rest) await renderStill({composition, serveUrl, frame: Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * composition.fps)), output: `out/s_${s}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.35, browserExecutable: exe});
} else {
  await renderMedia({composition, serveUrl, codec: 'h264', crf: 17, muted: true, outputLocation: 'out/video.mp4', browserExecutable: exe, concurrency: 2, offthreadVideoCacheSizeInBytes: 1e9, timeoutInMilliseconds: 120000});
}
console.log('ok');
