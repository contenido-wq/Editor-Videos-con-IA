import React from 'react';
import {Composition} from 'remotion';
import {Reel, DUR, FPS} from './Reel';
export const Root: React.FC = () => <Composition id="Reel" component={Reel} durationInFrames={DUR} fps={FPS} width={1080} height={1920} defaultProps={{muteVoice: false}} />;
