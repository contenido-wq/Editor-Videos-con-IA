import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, interpolate, Easing, Img} from 'remotion';
import WORDS from './words.json';

export const FPS = 30;
export const DUR = 345;
export const START_SEC = 4.0; // inicio del tramo dentro del clip
type W = {w: string; start: number; end: number};
const WS = WORDS as W[];
const KEY = /^(tres|cosas|contenido|2027|uno|referentes|guía|guías)/i;
const clean = (s: string) => s.replace(/[¿?¡!.,]/g, '');

const FONTS = `
@font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/Inter_700.woff2')})}
@font-face{font-family:'Inter';font-weight:900;src:url(${staticFile('fonts/Inter_900.woff2')})}
@font-face{font-family:'BigS';font-weight:800;src:url(${staticFile('fonts/BigShoulders_800.woff2')})}
@font-face{font-family:'ISerif';font-style:italic;src:url(${staticFile('fonts/InstrumentSerif-Italic.ttf')})}
@font-face{font-family:'ISans';font-weight:600;src:url(${staticFile('fonts/InstrumentSans_600.woff2')})}`;

const ms = (f: number) => (f / FPS) * 1000;
const activeIdx = (t: number) => WS.findIndex((w, i) => t >= w.start - 40 && t < (WS[i + 1]?.start ?? w.end + 400));
/** groups of n words, breaking at punctuation */
const groups = (n: number) => {
  const g: W[][] = []; let cur: W[] = [];
  WS.forEach((w) => { cur.push(w); if (cur.length >= n || /[.?,]$/.test(w.w)) { g.push(cur); cur = []; } });
  if (cur.length) g.push(cur);
  return g;
};
const groupAt = (gs: W[][], t: number) => gs.find((g, i) => t >= g[0].start - 60 && t < (gs[i + 1]?.[0].start ?? 1e9) - 60);

const Video: React.FC<{style?: React.CSSProperties; zoom?: number}> = ({style, zoom = 1}) => (
  <AbsoluteFill style={{transform: `scale(${zoom})`, ...style}}>
    <OffthreadVideo src={staticFile('clip.mp4')} startFrom={Math.round(START_SEC * FPS)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </AbsoluteFill>
);

/* 1. Hormozi: palabras gruesas, resaltado de color y zoom de golpe */
const Hormozi: React.FC<{f: number}> = ({f}) => {
  const t = ms(f); const gs = groups(3); const g = groupAt(gs, t);
  const ki = WS.findIndex((w) => KEY.test(clean(w.w)) && t >= w.start && t < w.start + 900);
  const punch = WS.filter((w) => KEY.test(clean(w.w))).reduce((z, w) => { const d = t - w.start; return d >= 0 && d < 1400 ? 1.12 : z; }, 1);
  const pop = g ? interpolate(t - g[0].start, [0, 120], [0.85, 1], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp', easing: Easing.out(Easing.back(2))}) : 1;
  return (
    <>
      <Video zoom={punch} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 560}}>
        {g && <div style={{transform: `scale(${pop})`, textAlign: 'center', fontFamily: 'Inter', fontWeight: 900, fontSize: 92, lineHeight: 1.05, textTransform: 'uppercase', color: '#fff', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', width: 940, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 24, textShadow: '0 8px 0 #000'}}>
          {g.map((w, i) => { const on = t >= w.start - 40; const k = KEY.test(clean(w.w)); return <span key={i} style={{color: k ? (i % 2 ? '#33ff77' : '#ffe500') : '#fff', opacity: on ? 1 : 0}}>{clean(w.w)}</span>; })}
        </div>}
      </AbsoluteFill>
      {ki >= 0 && <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontSize: 120}} />}
    </>
  );
};

/* 2. Limpio educativo: subtítulo discreto, tarjeta de título, zoom lento */
const Limpio: React.FC<{f: number}> = ({f}) => {
  const t = ms(f); const gs = groups(6); const g = groupAt(gs, t);
  const zoom = interpolate(f, [0, DUR], [1.02, 1.1]);
  const card = interpolate(f, [8, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const n1 = interpolate(f, [255, 270], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <>
      <Video zoom={zoom} />
      <div style={{position: 'absolute', top: 210, left: 70, right: 70, opacity: card, transform: `translateY(${(1 - card) * 30}px)`}}>
        <div style={{background: 'rgba(255,255,255,.94)', borderRadius: 28, padding: '28px 36px', boxShadow: '0 20px 50px rgba(0,0,0,.25)'}}>
          <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 30, color: '#6b6b6b'}}>Si empezara a crear contenido hoy</div>
          <div style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 64, color: '#111', lineHeight: 1.05, marginTop: 6}}>Haría estas <span style={{color: '#2f6bff'}}>3 cosas</span></div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 470, left: 70, opacity: n1, transform: `translateX(${(1 - n1) * -40}px)`, background: '#2f6bff', color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 44, borderRadius: 18, padding: '12px 24px'}}>1 · Busca referentes</div>
      {g && <div style={{position: 'absolute', bottom: 300, left: 90, right: 90, textAlign: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 50, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.65)', lineHeight: 1.25}}>{g.map((w) => clean(w.w)).join(' ')}</div>}
    </>
  );
};

/* 3. Cinemático: barras, color de cine, grano, subtítulo en serif */
const Cine: React.FC<{f: number}> = ({f}) => {
  const t = ms(f); const gs = groups(7); const g = groupAt(gs, t);
  const zoom = interpolate(f, [0, DUR], [1.08, 1.0]);
  const op = g ? interpolate(t - g[0].start, [0, 250], [0, 1], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'}) : 0;
  return (
    <>
      <Video zoom={zoom} style={{filter: 'contrast(1.12) saturate(0.8) sepia(0.18) hue-rotate(-8deg) brightness(0.92)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(0,40,60,.18),rgba(255,120,40,.10))', mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 320px rgba(0,0,0,.75)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.16, backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`}} />
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 250, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 250, background: '#000'}} />
      {g && <div style={{position: 'absolute', bottom: 300, left: 110, right: 110, textAlign: 'center', fontFamily: 'ISerif', fontStyle: 'italic', fontSize: 58, color: '#f3e9d6', opacity: op, lineHeight: 1.2, textShadow: '0 2px 12px rgba(0,0,0,.6)'}}>{g.map((w) => clean(w.w)).join(' ').toLowerCase()}</div>}
      <div style={{position: 'absolute', top: 105, left: 0, right: 0, textAlign: 'center', fontFamily: 'ISans', fontWeight: 600, fontSize: 24, letterSpacing: '0.5em', color: 'rgba(243,233,214,.75)'}}>CAPÍTULO I · REFERENTES</div>
    </>
  );
};

/* 4. Karaoke: la palabra activa con caja de color */
const Karaoke: React.FC<{f: number}> = ({f}) => {
  const t = ms(f); const gs = groups(4); const g = groupAt(gs, t); const ai = activeIdx(t);
  const shake = Math.sin(f * 1.7) * 1.5;
  return (
    <>
      <Video zoom={1.04} style={{transform: `scale(1.04) translate(${shake}px,${-shake}px)`}} />
      {g && <div style={{position: 'absolute', top: 1180, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 14px'}}>
        {g.map((w, i) => { const on = WS.indexOf(w) === ai; return <span key={i} style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 78, color: on ? '#111' : '#fff', background: on ? '#b6ff3b' : 'transparent', borderRadius: 16, padding: '2px 16px', transform: `scale(${on ? 1.08 : 1}) rotate(${on ? -2 : 0}deg)`, textShadow: on ? 'none' : '0 4px 16px rgba(0,0,0,.7)'}}>{clean(w.w).toLowerCase()}</span>; })}
      </div>}
    </>
  );
};

/* 5. Podcast: video enmarcado, titular arriba y barra de progreso */
const Podcast: React.FC<{f: number}> = ({f}) => {
  const t = ms(f); const gs = groups(5); const g = groupAt(gs, t); const ai = activeIdx(t);
  return (
    <AbsoluteFill style={{background: '#0e0e10'}}>
      <div style={{position: 'absolute', top: 150, left: 60, right: 60}}>
        <div style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 66, color: '#fff', lineHeight: 1.08}}>3 cosas que haría si empezara a crear contenido en <span style={{color: '#ff4d4d'}}>2027</span></div>
      </div>
      <div style={{position: 'absolute', top: 470, left: 60, right: 60, height: 900, borderRadius: 36, overflow: 'hidden', border: '4px solid #2a2a2e'}}>
        <Video zoom={1.0} style={{transform: 'scale(1.0)'}} />
        <div style={{position: 'absolute', left: 24, bottom: 24, background: 'rgba(0,0,0,.65)', borderRadius: 14, padding: '10px 18px', fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: '#fff'}}>Jhei Trujillo · Estratega digital</div>
      </div>
      {g && <div style={{position: 'absolute', top: 1420, left: 60, right: 60, textAlign: 'center', fontFamily: 'Inter', fontWeight: 900, fontSize: 60, lineHeight: 1.15}}>
        {g.map((w, i) => <span key={i} style={{color: WS.indexOf(w) === ai ? '#ffd23f' : '#fff', marginRight: 16}}>{clean(w.w)}</span>)}
      </div>}
      <div style={{position: 'absolute', bottom: 150, left: 60, right: 60, height: 10, borderRadius: 5, background: '#2a2a2e'}}><div style={{height: '100%', width: `${(f / DUR) * 100}%`, background: '#ff4d4d', borderRadius: 5}} /></div>
    </AbsoluteFill>
  );
};

/* 6. Texto gigante: frases clave a pantalla completa sobre el video oscurecido */
const Gigante: React.FC<{f: number}> = ({f}) => {
  const t = ms(f);
  const beats = WS.filter((w) => KEY.test(clean(w.w)));
  const b = beats.filter((w) => t >= w.start - 40 && t < w.start + 1100).pop();
  const on = b ? interpolate(t - b.start, [0, 160, 900, 1100], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const gs = groups(4); const g = groupAt(gs, t);
  return (
    <>
      <Video zoom={1 + 0.06 * on} style={{filter: `brightness(${1 - 0.65 * on}) blur(${on * 6}px)`}} />
      {b && <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: on}}>
        <div style={{fontFamily: 'BigS', fontWeight: 800, fontSize: clean(b.w).length > 7 ? 230 : 330, lineHeight: 0.9, color: '#fff', textTransform: 'uppercase', transform: `scale(${0.9 + 0.1 * on})`, textAlign: 'center'}}>{clean(b.w)}</div>
      </AbsoluteFill>}
      {g && on < 0.3 && <div style={{position: 'absolute', bottom: 330, left: 80, right: 80, textAlign: 'center', fontFamily: 'BigS', fontWeight: 800, fontSize: 84, color: '#fff', textTransform: 'uppercase', textShadow: '0 4px 18px rgba(0,0,0,.7)'}}>{g.map((w) => clean(w.w)).join(' ')}</div>}
    </>
  );
};

export const STYLES: Record<string, React.FC<{f: number}>> = {hormozi: Hormozi, limpio: Limpio, cine: Cine, karaoke: Karaoke, podcast: Podcast, gigante: Gigante};

export const Estilo: React.FC<{estilo: string}> = ({estilo}) => {
  const f = useCurrentFrame();
  const C = STYLES[estilo] ?? Hormozi;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <style>{FONTS}</style>
      <C f={f} />
    </AbsoluteFill>
  );
};
