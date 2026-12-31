import {Composition} from 'remotion';
import {Reel} from './Reel';
import C from './cuts.json';
export const FPS=24000/1001;
export const Root=()=> <Composition id="Reel" component={Reel} durationInFrames={Math.round(C.dur*FPS)} fps={FPS} width={1080} height={1920}/>;
