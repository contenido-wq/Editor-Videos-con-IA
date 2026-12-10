import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import data from './words.json';

const FPS = 30;
const W = (Array.isArray(data) ? data : (data as any).words) as {w: string; start: number; end: number}[];
export const DURATION = Math.ceil(66.8 * FPS);
const ws = (i: number) => Math.round((W[i].start / 1000) * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// escena: [palabra de inicio, clip, velocidad]
const SC: [number, string, number][] = [
  [0, 's01', 1], [13, 's02', 1], [22, 's03', 1], [30, 's04', 1], [42, 's05', 1], [51, 's06', 1], [68, 's07', 1],
  [83, 's08', 0.75], [103, 's09', 1], [116, 's10', 1], [121, 's11', 1], [129, 's12', 0.9], [145, 's13', 1], [157, 's14', 0.76],
  [177, 's15', 1], [187, 'END', 1],
];
const startOf = (k: number) => (k === 0 ? 0 : ws(SC[k][0]) - 2);
const endOf = (k: number) => (k + 1 < SC.length ? startOf(k + 1) : DURATION);

// texto mostrado por palabra (correcciones del transcriptor)
const shown = (i: number) => {
  const raw = W[i].w;
  if (i === 20) return '';
  if (i === 21) return 'hialurónico';
  if (i === 193) return 'LABIOS';
  return raw.replace(/[.,;:¿?¡!]/g, '');
};

const Scene: React.FC<{k: number}> = ({k}) => {
  const fr = useCurrentFrame();
  const [, clip, rate] = SC[k];
  const a = startOf(k), b = endOf(k);
  if (fr < a - 4 || fr >= b + 4) return null;
  const fade = interpolate(fr, [a - 4, a + 2], [0, 1], clamp);
  const z = interpolate(fr, [a, b], [1.0, 1.06], clamp);
  if (clip === 'END') {
    return (
      <AbsoluteFill style={{opacity: fade}}>
        <Img src={staticFile('img/s15.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 + 0.04 * (fr - a) / (b - a)})`}} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <Sequence from={a - 4} layout="none">
        <OffthreadVideo src={staticFile(`vid/${clip}.mp4`)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Word: React.FC = () => {
  const fr = useCurrentFrame();
  let i = -1;
  for (let k = 0; k < W.length; k++) if (ws(k) - 1 <= fr) i = k;
  if (i < 0 || fr > Math.round((W[W.length - 1].end / 1000) * FPS) + 20) return null;
  if (i >= 187) return null; // el cierre tiene su propia tarjeta
  let j = i;
  while (j > 0 && shown(j) === '') j--;
  const t = shown(j);
  const s = interpolate(fr, [ws(i) - 1, ws(i) + 4], [0.86, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontFamily: 'M800', fontSize: 74, color: '#fff', zIndex: 5,
      textShadow: '0 4px 18px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.9)', transform: `scale(${s})`}}>{t}</div>
  );
};

const Badge: React.FC = () => {
  const fr = useCurrentFrame();
  const a = ws(171) - 3, b = ws(177) - 3;
  if (fr < a || fr > b) return null;
  const s = interpolate(fr, [a, a + 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', zIndex: 6}}>
      <div style={{background: 'rgba(12,24,26,0.78)', border: '2px solid rgba(255,200,90,0.55)', borderRadius: 26, padding: '14px 40px', transform: `scale(${s})`,
        fontFamily: 'M800', color: '#FFC75A', fontSize: 96, boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>6 a 12 <span style={{fontSize: 46}}>meses</span></div>
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = ws(187) - 2, c = ws(192) - 2;
  if (fr < a) return null;
  const s1 = interpolate(fr, [a, a + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const s2 = interpolate(fr, [c, c + 9], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
  const pulse = 1 + 0.03 * Math.sin((fr - c) / 5);
  return (
    <AbsoluteFill style={{zIndex: 7}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,22,24,0) 35%, rgba(6,22,24,0.85) 100%)', opacity: s1}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', opacity: s1, transform: `translateY(${(1 - s1) * 30}px)`}}>
        <div style={{fontFamily: 'M800', fontSize: 70, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>Dra. Jessica Castañeda</div>
        <div style={{fontFamily: 'M800', fontSize: 38, color: '#7FE6E0', marginTop: 10, letterSpacing: '0.02em'}}>@dra.jessicacastaneda</div>
      </div>
      {fr >= c && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1480, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: '#fff', borderRadius: 28, padding: '22px 44px', transform: `scale(${s2 * pulse})`, boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
            fontFamily: 'M800', fontSize: 52, color: '#0E2A2C'}}>Comenta <span style={{color: '#E0476A'}}>LABIOS</span></div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: '#0b1a1c'}}>
    <style>{`@font-face{font-family:'M800';src:url(${staticFile('fonts/m800.woff2')}) format('woff2');font-weight:800;}`}</style>
    {SC.map((_, k) => <Scene key={k} k={k} />)}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)', zIndex: 4}} />
    <Word />
    <Badge />
    <End />
    <Audio src={staticFile('vo.wav')} />
    <Audio src={staticFile('music.wav')} volume={0.09} />
    {SC.slice(1).map((s, k) => (
      <Sequence key={k} from={Math.max(0, ws(s[0]) - 6)} durationInFrames={30}><Audio src={staticFile('whoosh.wav')} volume={0.05} /></Sequence>
    ))}
  </AbsoluteFill>
);
