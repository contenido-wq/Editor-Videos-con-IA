import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import g from './guion.json';

export const Root: React.FC = () => {
  const fps = g.fps[0] / g.fps[1];
  return <Composition id="Reel" component={Reel} width={1080} height={1920} fps={fps} durationInFrames={Math.round(g.duracion * fps)} />;
};
