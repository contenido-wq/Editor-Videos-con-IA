import React from 'react';
import {Composition} from 'remotion';
import {Estilo, DUR, FPS} from './Estilos';
export const Root: React.FC = () => <Composition id="Estilo" component={Estilo} durationInFrames={DUR} fps={FPS} width={1080} height={1920} defaultProps={{estilo: 'hormozi'}} />;
