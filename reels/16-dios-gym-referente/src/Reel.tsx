import React from 'react';
import {AbsoluteFill, OffthreadVideo, Audio, staticFile, useCurrentFrame, interpolate} from 'remotion';
export const FPS = 30;
export const DUR = 420; // 14.0 s
const C = [0, 3.167, 4.733, 6.233, 8.167, 10.0, 11.533, 14.2];
const T: [string, string][] = [
  ['Dios está contigo', 'Isaías 41:10'],
  ['Dios está de tu lado', 'Romanos 8:31'],
  ['Dios te ve', 'Génesis 16:13'],
  ['Dios te escucha', '1 Juan 5:14'],
  ['Dios te conoce', 'Salmos 139:1'],
  ['Dios cuida de ti', '1 Pedro 5:7'],
];
const FONTS = `
@font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/Inter_700.woff2')})}
@font-face{font-family:'ISerif';src:url(${staticFile('fonts/InstrumentSerif-Regular.ttf')})}
@font-face{font-family:'FSans';src:url(${staticFile('fonts/FreeSans.ttf')})}`;
const sh = '0 2px 10px rgba(0,0,0,.55)';
export const Reel: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const k = C.findIndex((c, i) => t >= c && t < C[i + 1]);
  const fade = (a: number) => interpolate(t, [a, a + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{FONTS}</style>
      <OffthreadVideo src={staticFile('base.mp4')} muted style={{width: '100%', height: '100%'}} />
      {k === 0 && (
        <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: fade(0.05), filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.6))'}}>
          <defs>
            <path id="a1" d="M 120 640 Q 540 470 960 640" />
            <path id="a2" d="M 270 712 Q 560 615 850 712" />
          </defs>
          <text fontFamily="ISerif" fontSize="80" fill="#fff" textAnchor="middle"><textPath href="#a1" startOffset="50%">Cuando tengas un mal día,</textPath></text>
          <text fontFamily="ISerif" fontSize="80" fill="#fff" textAnchor="middle"><textPath href="#a2" startOffset="50%">recuerda que...</textPath></text>
        </svg>
      )}
      {k >= 1 && k <= 6 && (
        <div style={{position: 'absolute', top: 905, left: 40, right: 40, textAlign: 'center', color: '#fff', opacity: fade(C[k]), textShadow: sh}}>
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 68, lineHeight: 1.2, letterSpacing: '-0.5px'}}>{T[k - 1][0]}</div>
          <div style={{fontFamily: 'FSans', fontSize: 64, lineHeight: 1.25, marginTop: 6}}>{T[k - 1][1]}</div>
        </div>
      )}
      <Audio src={staticFile('music.wav')} volume={(fr) => interpolate(fr, [DUR - 12, DUR], [1, 0], {extrapolateLeft: 'clamp'})} />
    </AbsoluteFill>
  );
};
