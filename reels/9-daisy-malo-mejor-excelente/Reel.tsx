import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {MONT_CSS} from './montcss';
import data from './words.json';

/* Formato "Malo / Mejor / Excelente": tres platos sobre el mesón, cada comida cae en su plato cuando Daisy la nombra. */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
const W = data.words as {w: string; s: number; e: number}[];
export const DURATION = Math.round(43.1 * FPS);
const ws = (i: number) => Math.round((W[i].s / 1000) * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const RED = '#E8231B', YEL = '#FFC21A', GRN = '#2DBE3C';
const PLATES = [{x: 170, c: RED}, {x: 432, c: YEL}, {x: 694, c: GRN}];
const PY = 1612; // centro de los platos
const RX = 126, RY = 38;

type Item = {plate: number; at: number; src?: string; cta?: 'like' | 'coment' | 'seguir'; h?: number};
type Block = {from: number; to: number; labels: [string, string, string]; items: Item[]};
const BLOCKS: Block[] = [
  {from: 0, to: ws(19), labels: ['Malo', 'Mejor', 'Excelente'], items: [{plate: 0, at: ws(1), src: 'f01'}, {plate: 1, at: ws(9), src: 'f02', h: 120}, {plate: 2, at: ws(16), src: 'f03'}]},
  {from: ws(19), to: ws(38), labels: ['Malo', 'Mejor', 'Excelente'], items: [{plate: 0, at: ws(20), src: 'f04'}, {plate: 1, at: ws(26), src: 'f05'}, {plate: 2, at: ws(33), src: 'f06'}]},
  {from: ws(38), to: ws(52), labels: ['Malo', 'Mejor', 'Excelente'], items: [{plate: 0, at: ws(39), src: 'f07'}, {plate: 1, at: ws(43), src: 'f08'}, {plate: 2, at: ws(49), src: 'f09'}]},
  {from: ws(52), to: ws(70), labels: ['Malo', 'Mejor', 'Excelente'], items: [{plate: 0, at: ws(53), src: 'f10', h: 230}, {plate: 1, at: ws(60), src: 'f11', h: 230}, {plate: 2, at: ws(65), src: 'f12', h: 170}]},
  {from: ws(70), to: ws(99), labels: ['Malo', 'Bueno', 'Excelente'], items: [{plate: 0, at: ws(70), src: 'f13', h: 160}, {plate: 1, at: ws(86), src: 'f14'}, {plate: 2, at: ws(93), src: 'f15', h: 140}]},
  {from: ws(99), to: DURATION + 10, labels: ['Bueno', 'Mejor', 'Excelente'], items: [{plate: 0, at: ws(100), cta: 'like'}, {plate: 1, at: ws(107), cta: 'coment'}, {plate: 2, at: ws(122), cta: 'seguir'}]},
];

const Plate: React.FC<{x: number}> = ({x}) => (
  <div style={{position: 'absolute', left: x - RX, top: PY - RY, width: RX * 2, height: RY * 2}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: 'blur(9px)', transform: 'translateY(9px) scale(1.04)'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 40%, #ffffff 0%, #f3f3f1 55%, #dcdcd8 100%)', border: '2px solid #e6e6e2'}} />
    <div style={{position: 'absolute', left: '18%', top: '20%', right: '18%', bottom: '20%', borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 45%, #ffffff 0%, #f1f1ee 70%, #e3e3df 100%)', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.12)'}} />
  </div>
);

const Cta: React.FC<{kind: 'like' | 'coment' | 'seguir'}> = ({kind}) => {
  if (kind === 'like') return (
    <div style={{background: '#FF3040', borderRadius: 22, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 10px 24px rgba(0,0,0,0.3)'}}>
      <svg width={46} height={42} viewBox="0 0 24 22"><path d="M12 21s-8-5.2-10.2-10C.3 7.4 2.3 3 6.4 3c2.4 0 4 1.4 5.6 3.4C13.6 4.4 15.2 3 17.6 3 21.7 3 23.7 7.4 22.2 11 20 15.8 12 21 12 21z" fill="#fff" /></svg>
      <span style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#fff'}}>100</span>
    </div>
  );
  if (kind === 'coment') return (
    <div style={{position: 'relative', background: '#fff', borderRadius: 24, padding: '16px 22px', boxShadow: '0 10px 24px rgba(0,0,0,0.3)'}}>
      <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: '#111'}}>NAVIDAD</span>
      <div style={{position: 'absolute', left: 26, bottom: -14, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: '16px solid #fff'}} />
    </div>
  );
  return (
    <div style={{background: '#0095F6', borderRadius: 18, padding: '16px 34px', boxShadow: '0 10px 24px rgba(0,0,0,0.3)'}}>
      <span style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#fff'}}>Seguir</span>
    </div>
  );
};

const Food: React.FC<{it: Item; fr: number; out: number; k: number}> = ({it, fr, out, k}) => {
  if (fr < it.at - 1) return null;
  const t = fr - it.at;
  // entrada: cae desde arriba girando, aplasta al tocar el plato y rebota
  const fall = interpolate(t, [0, 8], [-320, 0], {...clamp, easing: Easing.in(Easing.quad)});
  const rot = interpolate(t, [0, 8], [k % 2 ? 22 : -22, 0], clamp);
  const land = t >= 8 ? spring({frame: t - 8, fps: FPS, config: {damping: 7, stiffness: 260, mass: 0.6}}) : 0;
  const squash = t < 8 ? 1 : 1 - 0.22 * (1 - land);
  const stretch = t < 8 ? 1.08 : 1 + 0.16 * (1 - land);
  const appear = interpolate(t, [0, 3], [0, 1], clamp);
  // vida constante: flota y se balancea
  const idle = t > 14 ? Math.sin((fr + k * 23) / 9) : 0;
  const bob = idle * 5, sway = idle * 2.2;
  // salida: salta y se encoge
  const ot = fr - (out - 8);
  const ex = ot > 0 ? Math.min(1, ot / 8) : 0;
  const exY = -ex * 120 + ex * ex * 60, exS = 1 - ex * 0.9;
  const x = PLATES[it.plate].x;
  const h = (it.h ?? 150) * 1.4;
  const ring = interpolate(t, [8, 20], [0, 1], clamp);
  return (
    <>
      {t >= 8 && t < 22 && (
        <div style={{position: 'absolute', left: x - RX * 1.3 * (0.6 + ring), top: PY - RY * 1.3 * (0.6 + ring), width: RX * 2.6 * (0.6 + ring), height: RY * 2.6 * (0.6 + ring),
          borderRadius: '50%', border: `5px solid ${PLATES[it.plate].c}`, opacity: 1 - ring, zIndex: 3}} />
      )}
      <div style={{position: 'absolute', left: x - 190, width: 380, top: PY + 8 - 500, height: 500, display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        transform: `translateY(${fall + bob + exY}px) rotate(${rot + sway}deg) scale(${appear * exS * stretch}, ${appear * exS * squash})`, transformOrigin: '50% 100%', opacity: 1 - ex, zIndex: 4}}>
        {it.src ? <Img src={staticFile(`food/${it.src}.png`)} style={{maxHeight: h, maxWidth: 290, filter: 'drop-shadow(0 10px 12px rgba(0,0,0,0.38))'}} />
          : <div style={{marginBottom: 16, transform: 'scale(1.1)', transformOrigin: '50% 100%'}}><Cta kind={it.cta!} /></div>}
      </div>
    </>
  );
};

const Label: React.FC<{x: number; c: string; t: string; fr: number; at: number}> = ({x, c, t, fr, at}) => {
  const s = at > 0 ? interpolate(fr, [at, at + 8], [0.6, 1], {...clamp, easing: Easing.out(Easing.back(2))}) : 1;
  return (
    <div style={{position: 'absolute', left: x - 140, width: 280, top: PY + 50, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 41, color: c,
      WebkitTextStroke: '8px #1a0d05', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.45)', transform: `scale(${s})`, zIndex: 5}}>{t}</div>
  );
};

export const Reel: React.FC = () => {
  const fr = useCurrentFrame();
  const bi = BLOCKS.findIndex((b) => fr >= b.from - 2 && fr < b.to - 2);
  const B = BLOCKS[Math.max(0, bi)];
  const prev = bi > 0 ? BLOCKS[bi - 1] : null;
  const changed = prev && prev.labels.join() !== B.labels.join() ? B.from : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{MONT_CSS.replace(/MONT\//g, staticFile('mont/'))}</style>
      <OffthreadVideo src={staticFile('cut4k.mov')} muted style={{width: '100%', height: '100%'}} />
      {PLATES.map((p, k) => <Plate key={k} x={p.x} />)}
      {/* comida del bloque anterior saliendo */}
      {prev && fr < B.from + 3 && prev.items.map((it, k) => <Food key={'p' + k} it={it} fr={fr} out={B.from + 2} k={k} />)}
      {B.items.map((it, k) => <Food key={k} it={it} fr={fr} out={B.to + 2} k={k} />)}
      {PLATES.map((p, k) => <Label key={k} x={p.x} c={p.c} t={B.labels[k]} fr={fr} at={B.labels[k] !== prev?.labels[k] ? changed : 0} />)}
      <Audio src={staticFile('vo.wav')} />
      <Audio src={staticFile('music.wav')} volume={0.06} />
      {BLOCKS.flatMap((b) => b.items).map((it, k) => (
        <Sequence key={k} from={Math.max(0, it.at - 1)} durationInFrames={30}><Audio src={staticFile('sfx/pop.wav')} volume={0.05} /></Sequence>
      ))}
      {BLOCKS.slice(1).map((b, k) => (
        <Sequence key={'w' + k} from={Math.max(0, b.from - 4)} durationInFrames={30}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.02} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
