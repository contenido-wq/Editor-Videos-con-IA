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

type Ph = {a: number; b: number; kind: 'prep' | 'in' | 'hold' | 'out' | 'switch'; label: string};
const PH: Ph[] = [
  {a: 0, b: 1.5, kind: 'prep', label: 'Tapa una fosa nasal'},
  {a: 1.5, b: 4.5, kind: 'in', label: 'Inhala por la nariz'},
  {a: 4.5, b: 7.5, kind: 'hold', label: 'Retén el aire'},
  {a: 7.5, b: 11.5, kind: 'out', label: 'Exhala por la otra fosa'},
  {a: 11.5, b: 12.5, kind: 'switch', label: 'Cambia de lado'},
  {a: 12.5, b: 16.5, kind: 'in', label: 'Inhala por la nariz'},
  {a: 16.5, b: 18.5, kind: 'hold', label: 'Retén el aire'},
  {a: 18.5, b: 23.7, kind: 'out', label: 'Exhala por la otra fosa'},
];
const PANEL = {x: 330, y: 56, w: 420, h: 520};
const A = {x: 210, y: 42}, L = {x: 34, y: 336}, R = {x: 386, y: 336};
const lerp = (p: {x: number; y: number}, q: {x: number; y: number}, t: number) => ({x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t});

const Nose: React.FC<{s: number; glow: number}> = ({s, glow}) => (
  <svg width={110} height={190} viewBox="0 0 100 180" style={{position: 'absolute', left: 210 - 55, top: 196 - 95, transform: `scale(${s})`,
    filter: `drop-shadow(0 0 ${8 + glow * 18}px rgba(240,113,95,${0.35 + glow * 0.4}))`}}>
    <path d="M50 6 C42 6 40 22 38 62 C36 100 26 120 18 135 C10 150 14 172 32 172 C40 172 44 166 50 166 C56 166 60 172 68 172 C86 172 90 150 82 135 C74 120 64 100 62 62 C60 22 58 6 50 6 Z" fill={CORAL} />
    <path d="M44 20 C43 40 42 70 41 95" stroke="rgba(255,255,255,0.22)" strokeWidth={5} strokeLinecap="round" fill="none" />
    <ellipse cx={40} cy={160} rx={6} ry={3.5} fill="#3B1712" />
    <ellipse cx={60} cy={160} rx={6} ry={3.5} fill="#3B1712" />
  </svg>
);

const Panel: React.FC<{t: number; fr: number}> = ({t, fr}) => {
  const ph = PH.find((p) => t >= p.a && t < p.b) ?? PH[PH.length - 1];
  const p = Math.min(1, (t - ph.a) / (ph.b - ph.a));
  const ep = Easing.inOut(Easing.sin)(p);
  // trazo del triángulo
  const segs: {from: {x: number; y: number}; to: {x: number; y: number}; k: number}[] = [];
  let dot: {x: number; y: number} | null = null;
  if (ph.kind === 'in') { segs.push({from: L, to: lerp(L, A, ep), k: 0}); dot = lerp(L, A, ep); }
  if (ph.kind === 'hold') { segs.push({from: L, to: A, k: 0}, {from: A, to: lerp(A, R, ep), k: 1}); dot = lerp(A, R, ep); }
  if (ph.kind === 'out') { segs.push({from: L, to: A, k: 0}, {from: A, to: R, k: 1}, {from: R, to: lerp(R, L, ep), k: 2}); dot = lerp(R, L, ep); }
  const count = ph.kind === 'in' || ph.kind === 'hold' || ph.kind === 'out' ? Math.min(Math.floor(t - ph.a) + 1, Math.round(ph.b - ph.a)) : null;
  const ns = ph.kind === 'in' ? 1 + 0.14 * ep : ph.kind === 'hold' ? 1.14 + 0.015 * Math.sin(fr / 4) : ph.kind === 'out' ? 1.14 - 0.14 * ep : 1;
  const glow = ph.kind === 'in' ? ep : ph.kind === 'hold' ? 1 : ph.kind === 'out' ? 1 - ep : 0.2;
  const enter = interpolate(t, [0, 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  const labelIn = interpolate(t, [ph.a, ph.a + 0.25], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, background: NAVY, borderRadius: 26,
      boxShadow: '0 24px 60px rgba(0,0,0,0.35)', opacity: enter, transform: `scale(${0.85 + 0.15 * enter})`, transformOrigin: 'top center', overflow: 'hidden'}}>
      <svg width={PANEL.w} height={PANEL.h} style={{position: 'absolute', left: 0, top: 0}}>
        <polygon points={`${A.x},${A.y} ${R.x},${R.y} ${L.x},${L.y}`} fill="none" stroke={LINE} strokeWidth={2} />
        {segs.map((s, i) => <line key={i} x1={s.from.x} y1={s.from.y} x2={s.to.x} y2={s.to.y} stroke={CORAL} strokeWidth={4} strokeLinecap="round" />)}
        {dot && <circle cx={dot.x} cy={dot.y} r={9} fill="#fff" style={{filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.9))'}} />}
      </svg>
      <Nose s={ns} glow={glow} />
      <div style={{position: 'absolute', top: 376, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 500, fontSize: 31, color: '#F1EEF4',
        opacity: labelIn, transform: `translateY(${(1 - labelIn) * 8}px)`}}>{ph.label}</div>
      <div style={{position: 'absolute', top: 422, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 64, color: CORAL}}>
        {count ?? ''}
      </div>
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
