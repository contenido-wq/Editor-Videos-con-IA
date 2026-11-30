import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {MONT_CSS} from './montcss';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = Math.round(23.7 * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const NAVY = '#13121F';
const CORAL = '#F0715F';
const LINE = '#5E5A6E';

type Kind = 'prep' | 'in' | 'hold' | 'out' | 'switch';
type Ph = {a: number; b: number; kind: Kind; side: 'L' | 'R'; label: string};
const PH: Ph[] = [
  {a: 0, b: 1.5, kind: 'prep', side: 'L', label: 'Tapa la fosa derecha'},
  {a: 1.5, b: 4.1, kind: 'in', side: 'L', label: 'Inhala por la izquierda'},
  {a: 4.1, b: 5.2, kind: 'hold', side: 'L', label: 'Retén el aire'},
  {a: 5.2, b: 11.0, kind: 'out', side: 'R', label: 'Exhala por la derecha'},
  {a: 11.0, b: 12.4, kind: 'switch', side: 'R', label: 'Cambia de lado'},
  {a: 12.4, b: 16.6, kind: 'in', side: 'R', label: 'Inhala por la derecha'},
  {a: 16.6, b: 17.3, kind: 'hold', side: 'R', label: 'Retén el aire'},
  {a: 17.3, b: 23.7, kind: 'out', side: 'L', label: 'Exhala por la izquierda'},
];
const PANEL = {x: 300, y: 50, w: 480, h: 560};
const NOSE = 'M100 8 C72 8 63 58 61 120 C59 168 42 190 27 214 C8 244 16 284 50 284 C62 284 68 277 76 270 C84 279 92 283 100 283 C108 283 116 279 124 270 C132 277 138 284 150 284 C184 284 192 244 173 214 C158 190 141 168 139 120 C137 58 128 8 100 8 Z';
const fillAt = (t: number) => {
  // devuelve [izq desde abajo, izq desde arriba, der desde abajo, der desde arriba, opacidad]
  const pr = (a: number, b: number) => Easing.out(Easing.quad)(Math.max(0, Math.min(1, (t - a) / (b - a))));
  if (t < 11.0) return {lb: pr(1.5, 4.1), lt: 0, rb: 0, rt: pr(5.2, 11.0), o: 1};
  if (t < 12.4) return {lb: 1, lt: 0, rb: 0, rt: 1, o: interpolate(t, [11.0, 11.9], [1, 0], clamp)};
  return {lb: 0, lt: pr(17.3, 23.4), rb: pr(12.4, 16.6), rt: 0, o: 1};
};

const Panel: React.FC<{t: number; fr: number}> = ({t, fr}) => {
  const ph = PH.find((p) => t >= p.a && t < p.b) ?? PH[PH.length - 1];
  const F = fillAt(t);
  const secs = Math.max(1, 5 - Math.floor(((t - ph.a) / (ph.b - ph.a)) * 5));
  const bottom = ph.kind === 'hold' ? 'Retén' : ph.kind === 'in' || ph.kind === 'out' ? `${secs} ${secs === 1 ? 'segundo' : 'segundos'}` : '';
  const enter = interpolate(t, [0, 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  const labelIn = interpolate(t, [ph.a, ph.a + 0.25], [0, 1], clamp);
  const up = ph.kind === 'in' || ph.kind === 'prep';
  const arrowSide = ph.kind === 'in' || ph.kind === 'prep' ? ph.side : ph.kind === 'out' ? ph.side : null;
  const bob = Math.sin(fr / 6) * 6;
  // nariz: 200x292 escalada a 1.25 → 250x365, centrada
  const NX = (PANEL.w - 250) / 2, NY = 54, SC = 1.25;
  const H = 284;
  return (
    <div style={{position: 'absolute', left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, background: NAVY, borderRadius: 26,
      boxShadow: '0 24px 60px rgba(0,0,0,0.35)', opacity: enter, transform: `scale(${0.85 + 0.15 * enter})`, transformOrigin: 'top center', overflow: 'hidden'}}>
      <svg width={PANEL.w} height={PANEL.h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><clipPath id="nose"><path d={NOSE} /></clipPath></defs>
        <g transform={`translate(${NX},${NY}) scale(${SC})`}>
          <g clipPath="url(#nose)" opacity={F.o}>
            <rect x={0} y={H * (1 - F.lb)} width={100} height={H * F.lb} fill={CORAL} />
            <rect x={0} y={0} width={100} height={H * F.lt} fill={CORAL} />
            <rect x={100} y={H * (1 - F.rb)} width={100} height={H * F.rb} fill={CORAL} />
            <rect x={100} y={0} width={100} height={H * F.rt} fill={CORAL} />
          </g>
          <path d={NOSE} fill="none" stroke="#F1EEF4" strokeWidth={4} strokeLinejoin="round" />
          <line x1={100} y1={10} x2={100} y2={282} stroke="#F1EEF4" strokeWidth={2.4} strokeDasharray="7 7" />
        </g>
      </svg>
      {arrowSide && (
        <svg width={30} height={110} viewBox="0 0 30 110" style={{position: 'absolute', top: 140 + (up ? -bob : bob), [arrowSide === 'L' ? 'left' : 'right']: 52,
          transform: up ? undefined : 'rotate(180deg)'}}>
          <line x1={15} y1={104} x2={15} y2={10} stroke="#F1EEF4" strokeWidth={4} strokeLinecap="round" />
          <path d="M4 22 L15 6 L26 22" fill="none" stroke="#F1EEF4" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <div style={{position: 'absolute', top: 436, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 500, fontSize: 30, color: '#F1EEF4',
        opacity: labelIn, transform: `translateY(${(1 - labelIn) * 8}px)`}}>{ph.label}</div>
      <div style={{position: 'absolute', top: 482, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 44, color: CORAL}}>{bottom}</div>
    </div>
  );
};

const CHECKS: [string, number][] = [['Calma la ansiedad', 4.5], ['Baja el estrés', 11.0], ['Duermes mejor', 17.0]];
const Checks: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 56, top: 1340, display: 'flex', flexDirection: 'column', gap: 18}}>
    {CHECKS.map(([txt, at], k) => {
      const s = interpolate(t, [at, at + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
      return (
        <div key={k} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: s, transform: `translateX(${(1 - s) * -30}px)`}}>
          <div style={{width: 54, height: 54, borderRadius: 14, background: CORAL, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: '#fff', boxShadow: '0 6px 18px rgba(0,0,0,0.3)'}}>✓</div>
          <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 46, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.55)'}}>{txt}</div>
        </div>
      );
    })}
  </div>
);

export const Reel: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{MONT_CSS.replace(/MONT\//g, staticFile('mont/'))}</style>
      <OffthreadVideo src={staticFile('cam.mp4')} muted style={{width: '100%', height: '100%'}} />
      <Panel t={t} fr={fr} />
      <Checks t={t} />
      <Audio src={staticFile('music.wav')} volume={0.55} />
      <Audio src={staticFile('room.wav')} volume={0.25} />
    </AbsoluteFill>
  );
};
