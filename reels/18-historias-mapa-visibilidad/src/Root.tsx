import {Composition} from 'remotion';
import {Story} from './Story';
export const Root=()=> <Composition id="Story" component={Story as any} durationInFrames={282} fps={30} width={1080} height={1920}
 defaultProps={{clip:'c01.mp4',l1:'',l2:'',close:'',t1:150,t2:250,shotTop:1300}}/>;
