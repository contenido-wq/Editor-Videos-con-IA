import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame,
  Easing, delayRender, continueRender, getInputProps,
} from 'remotion';
import {MONT_CSS} from './montcss';
import {F2_CSS} from './f2css';
import data from './words.json';

/* VSL Monetiza tu Talento (16:9) · estilo editorial 3D: papel crema, cuadrícula, objetos 3D, recortes de personas,
   palabras gigantes condensadas, serif cursiva naranja, etiquetas en caja y subtítulos amarillos */

if (typeof document !== 'undefined' && !document.getElementById('vsl-fonts')) {
  const st = document.createElement('style');
  st.id = 'vsl-fonts';
  st.textContent = MONT_CSS.replace(/MONT\//g, staticFile('mont/')) + '\n' + F2_CSS.replace(/F2\//g, staticFile('f2/'));
  document.head.appendChild(st);
  const h = delayRender('fonts');
  Promise.all(['600 40px Montserrat', '800 40px Montserrat', '900 40px Montserrat', '400 40px Anton', '700 40px Oswald', '500 40px Oswald',
    'italic 700 40px "Playfair Display"', 'italic 600 40px "Playfair Display"', '900 40px "Playfair Display"']
    .map((x) => document.fonts.load(x, 'ÁÉÍÓÚÑáéíóúñ¿?$'))).then(() => continueRender(h)).catch(() => continueRender(h));
}

export const WIDTH = 1920;
export const HEIGHT = 1080;
const FPS = 30;
const W = data.words as {w: string; s: number; e: number}[];
export const DURATION = Math.ceil(206.5 * FPS);
const f = (ms: number) => Math.round((ms / 1000) * FPS);
const ws = (i: number) => f(W[i].s);
const ms = (i: number) => W[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/* Paleta del referente */
const CREAM = '#F2ECE3';
const OR = '#D2602A';
const OR2 = '#E8743A';
const INK = '#2F2B28';
const GRAY = '#6E6660';
const GHOST = 'rgba(47,43,40,0.11)';
const RED = '#C23B22';
const ANTON = 'Anton';
const SERIF = '"Playfair Display"';
const OSW = 'Oswald';
const SANS = 'Montserrat';
const SHADOW = 'drop-shadow(0 34px 34px rgba(90,55,30,0.28)) drop-shadow(0 8px 10px rgba(90,55,30,0.18))';

const useT = () => useCurrentFrame();
const appear = (fr: number, at: number, dur = 9) => interpolate(fr, [at, at + dur], [0, 1], {...clamp, easing: ease});
const spr = (fr: number, at: number, damping = 14, stiffness = 160) => spring({frame: fr - at, fps: FPS, config: {damping, stiffness, mass: 0.7}});

/* ---------- Fondo de papel ---------- */
const Paper: React.FC = () => {
  const fr = useT();
  const dx = (fr * 0.25) % 96, dy = (fr * 0.12) % 96;
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('paper_white.png')})`, backgroundSize: 'cover', opacity: 0.45, mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(120,85,55,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(120,85,55,0.05) 1px, transparent 1px)',
        backgroundSize: '192px 192px', backgroundPosition: `${-dx}px ${-dy}px`}} />
      <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 12}).map((_, i) => Array.from({length: 7}).map((__, j) => {
          const cx = i * 192 + 96 - dx, cy = j * 192 + 96 - dy;
          return <path key={i + '-' + j} d={`M${cx - 9} ${cy}H${cx + 9}M${cx} ${cy - 9}V${cy + 9}`} stroke="rgba(120,85,55,0.28)" strokeWidth={1.6} />;
        }))}
        <line x1={-200 + Math.sin(fr / 90) * 60} y1={-100} x2={1500 + Math.sin(fr / 90) * 60} y2={1300} stroke="rgba(200,110,60,0.22)" strokeWidth={3} />
        <line x1={2100 + Math.cos(fr / 110) * 70} y1={-120} x2={300 + Math.cos(fr / 110) * 70} y2={1250} stroke="rgba(200,110,60,0.16)" strokeWidth={3} />
      </svg>
      <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
        <circle cx={1500 - fr * 0.06} cy={420} r={520} fill="none" stroke="rgba(190,130,90,0.35)" strokeWidth={2} strokeDasharray="4 10" />
        <circle cx={300 + fr * 0.05} cy={900} r={420} fill="none" stroke="rgba(190,130,90,0.28)" strokeWidth={2} strokeDasharray="4 10" />
        {[1, 2, 3, 4].map((k) => <circle key={k} cx={24} cy={k * 216} r={5} fill={OR} opacity={0.75} />)}
        {[1, 2, 3, 4].map((k) => <circle key={'r' + k} cx={WIDTH - 24} cy={k * 216} r={5} fill={OR} opacity={0.75} />)}
      </svg>
      <AbsoluteFill style={{background: 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.55) 45%, rgba(255,255,255,0) 60%)', opacity: 0.7}} />
      <AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 60%, rgba(120,80,50,0.18) 100%)'}} />
    </AbsoluteFill>
  );
};

/* Manchas orgánicas de papel en las esquinas (como los pósters del referente) */
const BLOBS = ['M0 0H260C240 60 280 120 220 170C160 220 90 190 40 240C20 260 0 250 0 240Z', 'M0 0H200C230 50 180 90 200 140C220 200 120 230 60 200C30 186 0 210 0 200Z'];
const Blobs: React.FC<{seed: number; p: number}> = ({seed, p}) => {
  const k = seed % 2; const c1 = seed % 3 === 0 ? OR : '#E2C9AE'; const c2 = seed % 3 === 0 ? '#E2C9AE' : OR;
  return (
    <>
      <svg width={300} height={280} style={{position: 'absolute', left: 0, top: 0, transform: `scale(${p})`, transformOrigin: '0 0', opacity: 0.9}}><path d={BLOBS[k]} fill={c1} /></svg>
      <svg width={300} height={280} style={{position: 'absolute', right: 0, bottom: 0, transform: `rotate(180deg) scale(${p})`, transformOrigin: '50% 50%', opacity: 0.85}}><path d={BLOBS[1 - k]} fill={c2} /></svg>
    </>
  );
};
/* Barrida terracota que sube desde abajo en los cambios de sección */
const WIPES = [62, 135, 146, 230, 277, 369, 460, 514];
const Wipe: React.FC = () => {
  const fr = useT();
  for (const i of WIPES) {
    const c = ws(i) - 4; const t = fr - (c - 9);
    if (t >= 0 && t <= 18) {
      const y = interpolate(t, [0, 9, 18], [HEIGHT + 120, -40, -HEIGHT - 200], {...clamp, easing: Easing.inOut(Easing.cubic)});
      return (
        <svg width={WIDTH} height={HEIGHT + 400} style={{position: 'absolute', left: 0, top: y, zIndex: 60}} viewBox={`0 0 ${WIDTH} ${HEIGHT + 400}`}>
          <path d={`M0 160 C 400 40, 900 220, 1300 90 S 1800 120, ${WIDTH} 60 V ${HEIGHT + 400} H 0 Z`} fill={OR} />
          <path d={`M0 260 C 500 160, 1000 320, 1400 200 S 1800 230, ${WIDTH} 170 V ${HEIGHT + 400} H 0 Z`} fill="#B9531F" opacity={0.5} />
        </svg>
      );
    }
  }
  return null;
};

/* Escena con cámara: entra desde profundidad, sale con barrido lateral */
const Scene: React.FC<{a: number; b: number; children: React.ReactNode; push?: number}> = ({a, b, children, push = 0.035}) => {
  const fr = useT();
  const A = f(a), B = f(b) + 6;
  if (fr < A - 1 || fr > B + 1) return null;
  const pin = spr(fr, A, 18, 120);
  const pout = interpolate(fr, [B - 7, B], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const life = interpolate(fr, [A, B], [0, 1], clamp);
  return (
    <AbsoluteFill style={{perspective: 1800}}>
      <AbsoluteFill style={{opacity: Math.min(1, pin * 1.3) * (1 - pout),
        transform: `translateX(${(1 - pin) * 140 - pout * 260}px) rotateY(${(1 - pin) * -10 + pout * 8}deg) scale(${1 + (1 - pin) * 0.08 + life * push})`,
        filter: `blur(${(1 - Math.min(1, pin)) * 12 + pout * 14}px)`}}>
        <Blobs seed={Math.round(a / 7)} p={Math.min(1, pin)} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* Objeto 3D recortado */
const Obj: React.FC<{src: string; at: number; x: number; y: number; w: number; rot?: number; z?: number; bob?: number; flip?: boolean; dim?: number}> = ({src, at, x, y, w, rot = 0, z = 1, bob = 10, flip, dim}) => {
  const fr = useT(); const s = spr(fr, at, 12, 120);
  if (fr < at - 1) return null;
  const t = fr - at;
  const d = dim !== undefined ? interpolate(fr, [dim, dim + 12], [1, 0.25], clamp) : 1;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, zIndex: z, opacity: Math.min(1, s * 1.4) * d,
      transform: `translateY(${(1 - s) * 140 + Math.sin(t / 22) * bob}px) scale(${0.55 + 0.45 * s}) rotate(${rot + (1 - s) * -14 + Math.sin(t / 37) * 1.5}deg) rotateY(${Math.sin(t / 45) * 8}deg)${flip ? ' scaleX(-1)' : ''}`}}>
      <Img src={staticFile(`obj/${src}.png`)} style={{width: '100%', display: 'block', filter: SHADOW}} />
    </div>
  );
};

/* Palabra gigante condensada (fantasma o tinta) */
const Big: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; strikeAt?: number; align?: 'left' | 'center' | 'right'; z?: number}> = ({text, at, x, y, size = 260, color = INK, strikeAt, align = 'center', z = 0}) => {
  const fr = useT(); const p = appear(fr, at, 12);
  if (fr < at - 1) return null;
  const st = strikeAt !== undefined ? interpolate(fr, [strikeAt, strikeAt + 8], [0, 1], {...clamp, easing: ease}) : 0;
  const st2 = strikeAt !== undefined ? interpolate(fr, [strikeAt + 5, strikeAt + 13], [0, 1], {...clamp, easing: ease}) : 0;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: `translateX(${tx})`, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 0.92, color, textTransform: 'uppercase', letterSpacing: '0.005em',
        clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, transform: `translateY(${(1 - p) * size * 0.25}px)`, opacity: strikeAt !== undefined && st > 0.5 ? 0.55 : 1}}>{text}</div>
      {strikeAt !== undefined && (
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="-2" y1="38" x2={-2 + 104 * st} y2={38 + 30 * st} stroke={OR} strokeWidth="2.2" vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
          <line x1="-2" y1="68" x2={-2 + 104 * st2} y2={68 - 34 * st2} stroke={OR} strokeWidth="2.2" vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
        </svg>
      )}
    </div>
  );
};

/* Serif cursiva naranja */
const Ser: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; align?: 'left' | 'center' | 'right'; z?: number}> = ({text, at, x, y, size = 70, color = OR, align = 'center', z = 2}) => {
  const fr = useT(); const p = appear(fr, at, 12);
  if (fr < at - 1) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  return <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: `translateX(${tx}) translateY(${(1 - p) * 20}px)`, opacity: p, filter: `blur(${(1 - p) * 5}px)`,
    fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.05}}>{text}</div>;
};

/* Etiqueta en caja naranja */
const Label: React.FC<{text: string; at: number; x: number; y: number; size?: number; bg?: string; color?: string; align?: 'left' | 'center' | 'right'; z?: number}> = ({text, at, x, y, size = 80, bg = OR, color = CREAM, align = 'center', z = 3}) => {
  const fr = useT(); const w = interpolate(fr, [at, at + 8], [0, 1], {...clamp, easing: ease}); const tp = appear(fr, at + 3, 8);
  if (fr < at - 1) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: `translateX(${tx})`}}>
      <div style={{position: 'relative', padding: `${size * 0.08}px ${size * 0.22}px ${size * 0.1}px`}}>
        <div style={{position: 'absolute', inset: 0, background: bg, transformOrigin: '0% 50%', transform: `scaleX(${w})`, boxShadow: '0 14px 30px rgba(120,60,20,0.25)'}} />
        <div style={{position: 'relative', fontFamily: OSW, fontWeight: 700, fontSize: size, color, textTransform: 'uppercase', letterSpacing: '0.01em', lineHeight: 1.05, opacity: tp, whiteSpace: 'nowrap'}}>{text}</div>
      </div>
    </div>
  );
};

/* Texto pequeño */
const Small: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center' | 'right'; w?: number}> = ({text, at, x, y, size = 34, color = GRAY, weight = 700, align = 'center', w}) => {
  const fr = useT(); const p = appear(fr, at, 10);
  if (fr < at - 1) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  return <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateX(${tx}) translateY(${(1 - p) * 14}px)`, opacity: p, textAlign: align,
    fontFamily: SANS, fontWeight: weight, fontSize: size, color, letterSpacing: '0.01em', whiteSpace: w ? 'normal' : 'nowrap'}}>{text}</div>;
};

/* Contador en serif */
const Count: React.FC<{to: number; at: number; x: number; y: number; size?: number; pre?: string; color?: string; font?: string}> = ({to, at, x, y, size = 200, pre = '', color = INK, font = ANTON}) => {
  const fr = useT(); const p = interpolate(fr, [at, at + 26], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}); const s = spr(fr, at, 13, 150);
  if (fr < at - 1) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${0.75 + 0.25 * s})`, opacity: Math.min(1, s * 1.4),
    fontFamily: font, fontSize: size, color, lineHeight: 0.95, whiteSpace: 'nowrap', fontStyle: font === SERIF ? 'italic' : 'normal', fontWeight: font === SERIF ? 700 : 400}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}</div>;
};

/* Flecha punteada que se dibuja */
const DashArrow: React.FC<{at: number; x: number; y: number; w?: number; h?: number; rot?: number}> = ({at, x, y, w = 220, h = 140, rot = 0}) => {
  const fr = useT(); const p = interpolate(fr, [at, at + 14], [0, 1], {...clamp, easing: ease});
  if (fr < at - 1) return null;
  const len = 400;
  return (
    <svg style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, overflow: 'visible'}} width={w} height={h} viewBox="0 0 220 140">
      <path d="M10 130 C 60 120, 120 80, 190 20" fill="none" stroke={OR} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 12" style={{clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}} />
      <path d="M160 18 L196 14 L186 48" fill="none" stroke={OR} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
    </svg>
  );
};

/* Captura como tarjeta de papel */
const Shot: React.FC<{src: string; at: number; x: number; y: number; w: number; rot?: number; z?: number}> = ({src, at, x, y, w, rot = 0, z = 1}) => {
  const fr = useT(); const s = spr(fr, at, 15, 140);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, zIndex: z, opacity: Math.min(1, s * 1.5),
      transform: `translateY(${(1 - s) * 90 - (fr - at) * 0.05}px) rotate(${rot * s}deg) scale(${0.85 + 0.15 * s})`,
      background: '#fff', padding: 8, borderRadius: 14, boxShadow: '0 30px 60px rgba(90,55,30,0.28), 0 6px 14px rgba(90,55,30,0.15)'}}>
      <Img src={staticFile(`shots/${src}.png`)} style={{width: '100%', display: 'block', borderRadius: 8}} />
    </div>
  );
};

/* Tarjeta tipo chip */
const Chip: React.FC<{text: string; at: number; x: number; y: number; w?: number; size?: number; strike?: number; hl?: boolean; icon?: string}> = ({text, at, x, y, w = 420, size = 34, strike, hl, icon}) => {
  const fr = useT(); const s = spr(fr, at, 14, 170);
  const st = strike !== undefined ? interpolate(fr, [strike, strike + 8], [0, 1], {...clamp, easing: ease}) : 0;
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, padding: '18px 22px', background: hl ? OR : '#FBF8F3', borderRadius: 16,
      boxShadow: '0 18px 36px rgba(90,55,30,0.18)', textAlign: 'center', fontFamily: OSW, fontWeight: 700, fontSize: size, color: hl ? CREAM : INK,
      textTransform: 'uppercase', opacity: Math.min(1, s * 1.4) * (1 - st * 0.4), transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + 0.2 * s})`}}>
      {icon && <span style={{color: hl ? CREAM : OR, marginRight: 12}}>{icon}</span>}{text}
      {strike !== undefined && (
        <svg style={{position: 'absolute', inset: 0}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="3" y1="30" x2={3 + 94 * st} y2={30 + 40 * st} stroke={OR} style={{strokeWidth: 5}} vectorEffect="non-scaling-stroke" />
          <line x1="3" y1="70" x2={3 + 94 * st} y2={70 - 40 * st} stroke={OR} style={{strokeWidth: 5}} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};

/* Tarjeta inclinada en 3D (como el referente de las 3 tarjetas) */
const Card3D: React.FC<{at: number; x: number; y: number; w: number; h: number; ry: number; children: React.ReactNode; z?: number}> = ({at, x, y, w, h, ry, children, z = 1}) => {
  const fr = useT(); const s = spr(fr, at, 14, 110);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, zIndex: z, perspective: 1400, opacity: Math.min(1, s * 1.4)}}>
      <div style={{width: '100%', height: '100%', background: '#F7F2EA', borderRadius: 10, overflow: 'hidden', position: 'relative',
        boxShadow: '0 40px 70px rgba(90,55,30,0.3), 0 8px 18px rgba(90,55,30,0.15)',
        transform: `translateY(${(1 - s) * 160}px) rotateY(${ry + (1 - s) * 40 + Math.sin((fr - at) / 40) * 2}deg) rotateZ(${(1 - s) * -6}deg)`,
        backgroundImage: 'linear-gradient(rgba(120,85,55,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(120,85,55,0.08) 1px, transparent 1px)', backgroundSize: '48px 48px'}}>
        <div style={{position: 'absolute', top: 0, left: 0, width: 110, height: 16, background: OR}} />
        <div style={{position: 'absolute', top: 0, left: 0, width: 16, height: 110, background: OR}} />
        {children}
      </div>
    </div>
  );
};

/* ---------- Subtítulos amarillos (como el referente) ---------- */
const CAPS = (() => {
  const out: {s: number; e: number; t: string}[] = [];
  let cur: typeof W = [];
  const flush = () => { if (cur.length) { out.push({s: cur[0].s, e: cur[cur.length - 1].e, t: cur.map((x) => x.w).join(' ')}); cur = []; } };
  W.forEach((w, i) => {
    if (cur.length && w.s - cur[cur.length - 1].e > 350) flush();
    cur.push(w);
    if (/[.,:?!]$/.test(w.w) || cur.length >= 5) flush();
  });
  flush();
  return out;
})();
const Captions: React.FC = () => {
  const fr = useT(); const t = (fr / FPS) * 1000;
  const c = CAPS.find((x) => t >= x.s - 60 && t <= x.e + 120);
  if (!c) return null;
  const p = appear(fr, f(c.s - 60), 4);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 58, textAlign: 'center', zIndex: 50}}>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: '#FFD23F', letterSpacing: '0.01em', opacity: p,
        WebkitTextStroke: '8px #1c1915', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.25)'}}>{c.t.replace(/[.,:]$/, '')}</span>
    </div>
  );
};

/* ---------- Piezas específicas ---------- */
const Me: React.FC<{at: number}> = ({at}) => {
  const fr = useT(); const s = spr(fr, at, 14, 110);
  return (
    <div style={{position: 'absolute', left: 170, top: 110, width: 560, height: 760, perspective: 1400, opacity: Math.min(1, s * 1.4)}}>
      <div style={{width: '100%', height: '100%', background: '#fff', padding: 12, borderRadius: 8, boxShadow: '0 50px 80px rgba(90,55,30,0.32)',
        transform: `translateY(${(1 - s) * 120}px) rotateY(${14 + (1 - s) * 30}deg) rotateZ(${-2 + (1 - s) * -6}deg)`}}>
        <Img src={staticFile('jhei_pro.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%', transform: `scale(${1.03 + (fr - at) * 0.0004})`}} />
      </div>
    </div>
  );
};
const Bubble: React.FC<{at: number; textAt: number; x: number; y: number}> = ({at, textAt, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 14, 170);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 50}px) scale(${0.85 + 0.15 * s})`, transformOrigin: '0% 100%'}}>
      <div style={{background: '#fff', borderRadius: '34px 34px 34px 8px', padding: '30px 40px', boxShadow: '0 30px 60px rgba(90,55,30,0.22)', maxWidth: 820}}>
        {fr < textAt ? (
          <div style={{display: 'flex', gap: 12, padding: '10px 4px'}}>
            {[0, 1, 2].map((k) => <div key={k} style={{width: 20, height: 20, borderRadius: 10, background: OR, opacity: 0.35 + 0.65 * Math.abs(Math.sin((fr + k * 4) / 6))}} />)}
          </div>
        ) : (
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 48, color: INK, lineHeight: 1.25}}>“Jhei, yo subo contenido… <span style={{color: OR}}>pero no me compran</span>”</div>
        )}
      </div>
    </div>
  );
};
const Sale: React.FC<{amt: string; at: number; x: number; y: number}> = ({amt, at, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 16, 200);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 620, height: 92, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px',
      boxShadow: '0 20px 40px rgba(90,55,30,0.2)', opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * -50}px) scale(${0.9 + 0.1 * s})`, zIndex: 20}}>
      <div style={{width: 58, height: 58, borderRadius: 14, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 34, color: CREAM}}>$</div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: INK}}>Venta realizada</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: GRAY}}>Recibes: <b style={{color: OR}}>US$ {amt}</b></div>
      </div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: GRAY}}>ahora</div>
    </div>
  );
};
const Aivi: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 15, 140);
  const rows: [string, string, number][] = [['ADN de tu marca', 'Identidad, tono y propuesta', 299], ['Referentes', 'Cuentas que ya funcionan en tu nicho', 305], ['Palabras clave', 'Lo que busca tu cliente', 309], ['Paso a paso', 'Qué publicar y cuándo', 316]];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 720, background: '#FBF8F3', borderRadius: 26, padding: '26px 30px 20px', boxShadow: '0 40px 70px rgba(90,55,30,0.25)',
      opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 100}px) perspective(1400px) rotateY(${-8 + (1 - s) * -20}deg)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10}}>
        <div style={{width: 64, height: 64, borderRadius: 18, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 32, color: CREAM}}>AI</div>
        <div>
          <div style={{fontFamily: ANTON, fontSize: 52, color: INK, letterSpacing: '0.04em', lineHeight: 1}}>AIVI</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: GRAY}}>Tu estratega con inteligencia artificial</div>
        </div>
      </div>
      {rows.map(([t, d, a], k) => {
        const p = spr(fr, ws(a), 15, 190);
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', marginTop: 10, borderRadius: 16, background: '#fff', boxShadow: '0 6px 16px rgba(90,55,30,0.08)',
            opacity: 0.35 + 0.65 * Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 20}px) scale(${0.97 + 0.03 * Math.min(1, p)})`}}>
            <div style={{width: 44, height: 44, borderRadius: 22, background: p > 0.6 ? OR : '#E9E1D6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 24, color: CREAM}}>✓</div>
            <div>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK}}>{t}</div>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: GRAY}}>{d}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
const Split: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const fr = useT();
  const a = interpolate(fr, [ws(388), ws(388) + 14], [0, 20], {...clamp, easing: ease});
  const b = interpolate(fr, [ws(395), ws(395) + 18], [0, 80], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w}}>
      <div style={{display: 'flex', height: 90, borderRadius: 12, overflow: 'hidden', background: '#fff', boxShadow: '0 20px 40px rgba(90,55,30,0.18)'}}>
        <div style={{width: `${a}%`, background: OR}} />
        <div style={{width: `${b}%`, background: INK}} />
      </div>
      <div style={{display: 'flex', marginTop: 16}}>
        <div style={{width: '30%', opacity: a / 20}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: OR}}>tú</span><br /><span style={{fontFamily: ANTON, fontSize: 90, color: OR}}>20%</span></div>
        <div style={{flex: 1, textAlign: 'right', opacity: b / 80}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: INK}}>la IA</span><br /><span style={{fontFamily: ANTON, fontSize: 90, color: INK}}>80%</span></div>
      </div>
    </div>
  );
};
const Avatars: React.FC = () => {
  const fr = useT();
  return (
    <div style={{position: 'absolute', left: 330, right: 330, top: 640, display: 'flex', justifyContent: 'space-between'}}>
      {Array.from({length: 10}).map((_, k) => {
        const s = spr(fr, ws(38) + k * 2, 14, 180);
        const off = k % 2 === 0 ? interpolate(fr, [ws(56) - 30, ws(56) - 18], [1, 0.2], clamp) : 1;
        return (
          <div key={k} style={{width: 104, height: 104, borderRadius: 52, background: '#fff', boxShadow: '0 12px 24px rgba(90,55,30,0.18)', border: `5px solid ${k % 2 ? OR : '#E3D8CB'}`,
            opacity: Math.min(1, s * 1.4) * off, transform: `scale(${0.6 + 0.4 * s})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
            <div style={{width: 44, height: 44, borderRadius: 22, background: k % 2 ? OR2 : '#D9CEC1', marginBottom: 6}} />
          </div>
        );
      })}
    </div>
  );
};
const Cone: React.FC<{at: number; x: number; y: number; w: number; h: number}> = ({at, x, y, w, h}) => {
  const fr = useT(); const p = appear(fr, at, 14);
  return <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity: p * 0.9, clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
    background: 'linear-gradient(180deg, rgba(255,214,150,0.9), rgba(255,200,140,0.15))', filter: 'blur(6px)', zIndex: 0}} />;
};
const Live: React.FC<{at: number}> = ({at}) => {
  const fr = useT(); const s = spr(fr, at, 15, 140);
  const blink = 0.4 + 0.6 * Math.abs(Math.sin(fr / 9));
  return (
    <div style={{position: 'absolute', left: 140, top: 190, width: 760, height: 560, perspective: 1400, opacity: Math.min(1, s * 1.4)}}>
      <div style={{width: '100%', height: '100%', background: '#fff', padding: 10, borderRadius: 10, boxShadow: '0 50px 80px rgba(90,55,30,0.3)', position: 'relative',
        transform: `translateY(${(1 - s) * 100}px) rotateY(${12 + (1 - s) * 30}deg)`}}>
        <Img src={staticFile('jhei.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%'}} />
        <div style={{position: 'absolute', top: 30, left: 30, display: 'flex', alignItems: 'center', gap: 12, background: RED, padding: '8px 18px', fontFamily: OSW, fontWeight: 700, fontSize: 32, color: '#fff'}}>
          <span style={{width: 16, height: 16, borderRadius: 8, background: '#fff', opacity: blink}} /> EN VIVO
        </div>
      </div>
    </div>
  );
};
const Cta: React.FC<{at: number; x: number; y: number; size?: number}> = ({at, x, y, size = 64}) => {
  const fr = useT(); const s = spr(fr, at, 12, 150);
  if (fr < at - 1) return null;
  const pulse = 1 + 0.02 * Math.sin((fr - at) / 5);
  const bob = Math.abs(Math.sin((fr - at) / 7)) * 12;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${(0.7 + 0.3 * s) * pulse})`, opacity: Math.min(1, s * 1.4), textAlign: 'center', zIndex: 10}}>
      <div style={{background: OR, padding: '26px 52px', boxShadow: '0 26px 50px rgba(150,70,20,0.35)', fontFamily: OSW, fontWeight: 700, fontSize: size, color: CREAM, whiteSpace: 'nowrap', letterSpacing: '0.01em'}}>AGENDA TU LLAMADA</div>
      <div style={{marginTop: 14, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: OR, transform: `translateY(${bob}px)`, letterSpacing: '0.3em'}}>⌄ ⌄ ⌄</div>
    </div>
  );
};
const Check: React.FC<{text: string; at: number; x: number; y: number}> = ({text, at, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 15, 190);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 40}px)`}}>
      <div style={{width: 52, height: 52, borderRadius: 26, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 28, color: CREAM, boxShadow: '0 10px 20px rgba(150,70,20,0.25)'}}>✓</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK}}>{text}</div>
    </div>
  );
};
const Title: React.FC = () => {
  const fr = useT(); const a = ws(141), b = ws(143);
  return (
    <>
      <Small text="ESTO ES EXACTAMENTE LO QUE CONSTRUIMOS EN" at={ws(135)} x={960} y={210} size={32} color={OR} weight={800} />
      <Big text="MONETIZA" at={b} x={960} y={270} size={330} />
      <Ser text="tu talento" at={b + 6} x={960} y={590} size={170} />
      <Label text="Viralidad · Comunidad · Ventas" at={ws(145) + 4} x={960} y={820} size={52} />
      <Obj src="o_trophy" at={ws(136)} x={1640} y={520} w={300} rot={8} />
      <Obj src="o_coins" at={ws(137)} x={300} y={640} w={360} rot={-6} />
    </>
  );
};

/* Collage de pagos */
const PAY: [string, number, number, number, number][] = [
  ['34', 0, 330, 250, 440], ['33', 450, 820, 250, 440], ['21', 900, 1300, 250, 400], ['36', 1350, 1680, 280, 380], ['45', 1800, 560, 480, 760],
  ['48', 2250, 1250, 460, 520], ['17', 2700, 1700, 430, 240], ['54', 3150, 180, 520, 220], ['24', 3600, 820, 720, 760], ['49', 4050, 1340, 720, 740],
  ['12', 4500, 980, 340, 480], ['42', 4950, 560, 840, 760], ['47', 5400, 1380, 850, 760],
];
const SALES = ['127,50', '89,97', '278,76', '275,44', '240,07', '151,60', '107,31', '127,65'];

export const Reel: React.FC = () => {
  const muteVoice = !!(getInputProps() as any).muteVoice;
  const P0 = ms(230);
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Paper />

      {/* 1. Gancho: $10.000 al mes */}
      <Scene a={0} b={ms(12) - 100}>
        <Ser text="si tu negocio ya factura más de" at={0} x={700} y={170} size={60} />
        <Count to={10000} at={ws(7)} pre="$" x={700} y={280} size={300} />
        <Label text="AL MES" at={ws(10)} x={700} y={620} size={96} />
        <Obj src="o_money" at={ws(4)} x={1480} y={330} w={620} rot={-6} />
        <DashArrow at={ws(9)} x={1080} y={600} rot={-10} />
      </Scene>

      {/* nadie sabe quién eres */}
      <Scene a={ms(12) - 100} b={ms(21) - 100}>
        <Big text="NADIE" at={ws(16)} x={960} y={140} size={520} color={GHOST} />
        <Obj src="p_phone" at={ws(12)} x={960} y={250} w={250} bob={4} />
        <Ser text="en redes sociales todavía" at={ws(12)} x={420} y={300} size={54} />
        <Label text="nadie sabe" at={ws(17)} x={420} y={420} size={92} />
        <Ser text="quién eres" at={ws(19)} x={1500} y={480} size={110} color={INK} />
      </Scene>

      {/* este video es para ti */}
      <Scene a={ms(21) - 100} b={ms(26) - 80}>
        <Ser text="este video es" at={ws(21)} x={960} y={250} size={110} color={INK} />
        <Label text="PARA TI" at={ws(24)} x={960} y={420} size={220} />
        <DashArrow at={ws(25)} x={1380} y={240} rot={150} />
      </Scene>

      {/* 2. No gana el mejor: gana el más conocido */}
      <Scene a={ms(26) - 80} b={ms(36) - 100}>
        <Ser text="hoy no gana" at={ws(26)} x={560} y={130} size={70} />
        <Big text="EL MEJOR" at={ws(30)} x={560} y={220} size={230} strikeAt={ws(31) + 2} />
        <Ser text="gana" at={ws(32)} x={560} y={520} size={70} />
        <Label text="EL MÁS CONOCIDO" at={ws(33)} x={560} y={620} size={110} />
        <Cone at={ws(33)} x={1450} y={300} w={760} h={620} />
        <Obj src="o_spot" at={ws(26)} x={1250} y={110} w={300} rot={-20} />
        <Obj src="o_trophy" at={ws(34)} x={1480} y={560} w={380} />
      </Scene>

      {/* 3. Mejor que la mitad */}
      <Scene a={ms(36) - 100} b={ms(52) - 100}>
        <Big text="LA MITAD" at={ws(42)} x={960} y={150} size={380} color={GHOST} />
        <Ser text="probablemente eres mejor que" at={ws(37)} x={960} y={250} size={70} color={INK} />
        <Label text="LA MITAD" at={ws(43)} x={960} y={360} size={130} />
        <Small text="de los que ves vendiendo en Instagram" at={ws(46)} x={960} y={540} size={40} />
        <Avatars />
      </Scene>

      {/* se dejaron ver / tú no */}
      <Scene a={ms(52) - 100} b={ms(62) - 120}>
        <Cone at={ws(55)} x={560} y={60} w={760} h={900} />
        <Obj src="o_spot" at={ws(53)} x={560} y={20} w={220} rot={180} bob={2} />
        <Obj src="p_walk" at={ws(56)} x={560} y={300} w={230} bob={3} />
        <Obj src="p_sit" at={ws(60)} x={1000} y={420} w={200} bob={2} />
        <Ser text="la diferencia" at={ws(52)} x={1450} y={180} size={60} />
        <Big text="ELLOS SE" at={ws(56)} x={1450} y={260} size={150} />
        <Big text="DEJARON VER" at={ws(58)} x={1450} y={400} size={150} />
        <Label text="TÚ NO." at={ws(60)} x={1450} y={600} size={140} bg={INK} />
      </Scene>

      {/* 4. Jhei */}
      <Scene a={ms(62) - 120} b={ms(80) - 150}>
        <Me at={ws(62) - 4} />
        <Ser text="soy" at={ws(62)} x={1330} y={150} size={70} />
        <Big text="JHEI TRUJILLO" at={ws(63)} x={1330} y={230} size={170} />
        <Small text="He trabajado con más de" at={ws(65)} x={1330} y={440} size={38} />
        <Count to={2000} at={ws(70)} pre="+" x={1330} y={500} size={230} color={OR} />
        <Label text="EMPRESARIOS" at={ws(72)} x={1330} y={760} size={80} bg={INK} />
      </Scene>

      {/* 5. La frase */}
      <Scene a={ms(80) - 150} b={ms(89) - 100}>
        <Ser text="casi todos llegan con la misma frase" at={ws(74)} x={960} y={150} size={60} />
        <Obj src="p_phone" at={ws(78)} x={380} y={280} w={240} bob={3} />
        <Obj src="o_chat" at={ws(79)} x={720} y={300} w={300} rot={-8} />
        <Bubble at={ws(80)} textAt={ws(82)} x={820} y={460} />
        <Obj src="o_register" at={ws(86)} x={1640} y={720} w={360} rot={6} />
      </Scene>

      {/* 6. Solo una parte */}
      <Scene a={ms(89) - 100} b={ms(99) - 100}>
        <Big text="UNA PARTE" at={ws(97)} x={960} y={130} size={380} color={GHOST} />
        <Ser text="subir contenido es solo" at={ws(93)} x={960} y={200} size={80} color={INK} />
        <Label text="UNA PARTE" at={ws(97)} x={960} y={320} size={130} />
        <Obj src="o_puzzle" at={ws(94)} x={560} y={560} w={300} rot={-8} />
        <Chip text="Estrategia" at={ws(96)} x={1050} y={640} w={360} size={40} />
        <Chip text="Ventas" at={ws(97)} x={1450} y={640} w={300} size={40} />
        <Small text="contenido" at={ws(95)} x={560} y={880} size={34} color={OR} weight={800} />
      </Scene>

      {/* el local sin letrero, vitrina ni caja */}
      <Scene a={ms(99) - 100} b={ms(114) - 100}>
        <Ser text="es como abrir un" at={ws(99)} x={520} y={150} size={70} color={INK} />
        <Big text="LOCAL" at={ws(103)} x={520} y={240} size={300} />
        <Obj src="o_shop" at={ws(101)} x={520} y={560} w={340} />
        <Chip text="Sin letrero" at={ws(107)} x={1400} y={260} w={560} size={56} strike={ws(107) + 8} />
        <Chip text="Sin vitrina" at={ws(109)} x={1400} y={450} w={560} size={56} strike={ws(109) + 8} />
        <Chip text="Sin caja" at={ws(111)} x={1400} y={640} w={560} size={56} strike={ws(111) + 8} />
        <Obj src="o_register" at={ws(111)} x={1700} y={780} w={240} rot={8} dim={ws(111) + 10} />
      </Scene>

      {/* 7. El problema */}
      <Scene a={ms(114) - 100} b={ms(135) - 100}>
        <Ser text="el problema no es" at={ws(114)} x={560} y={110} size={64} />
        <Big text="TU TALENTO" at={ws(118)} x={560} y={195} size={170} strikeAt={ws(120)} />
        <Ser text="tampoco" at={ws(120)} x={560} y={370} size={64} />
        <Big text="TU PRODUCTO" at={ws(121)} x={560} y={440} size={170} strikeAt={ws(123)} />
        <Obj src="o_tangle" at={ws(124)} x={1450} y={180} w={420} dim={ws(133)} />
        <Ser text="no tienes un" at={ws(131)} x={560} y={680} size={64} color={INK} />
        <Label text="SISTEMA" at={ws(134)} x={560} y={770} size={130} />
        <Obj src="o_gears" at={ws(134)} x={1450} y={620} w={560} rot={-4} />
      </Scene>

      {/* 8. Título */}
      <Scene a={ms(135) - 100} b={ms(146) - 80}><Title /></Scene>

      {/* 9. Tres partes en tarjetas 3D */}
      <Scene a={ms(146) - 80} b={ms(161) - 150} push={0.02}>
        <Ser text="el mismo sistema que usamos en nuestra propia compañía: 3 partes" at={ws(147)} x={960} y={70} size={46} color={INK} />
        <Card3D at={ws(149)} x={500} y={180} w={460} h={720} ry={22}>
          <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: ANTON, fontSize: 40, color: OR}}>01</div>
          <Img src={staticFile('obj/o_mega.png')} style={{position: 'absolute', left: 60, top: 160, width: 340, filter: SHADOW}} />
          <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: ANTON, fontSize: 84, color: INK}}>VIRALIDAD</div>
        </Card3D>
        <Card3D at={ws(152)} x={960} y={160} w={460} h={760} ry={0} z={2}>
          <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: ANTON, fontSize: 40, color: OR}}>02</div>
          <Img src={staticFile('obj/o_heart.png')} style={{position: 'absolute', left: 70, top: 180, width: 320, filter: SHADOW}} />
          <div style={{position: 'absolute', bottom: 90, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 84, color: OR}}>comunidad</div>
        </Card3D>
        <Card3D at={ws(155)} x={1420} y={180} w={460} h={720} ry={-22}>
          <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: ANTON, fontSize: 40, color: OR}}>03</div>
          <Img src={staticFile('obj/o_funnel.png')} style={{position: 'absolute', left: 90, top: 160, width: 280, filter: SHADOW}} />
          <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: OR, padding: '4px 26px', fontFamily: OSW, fontWeight: 700, fontSize: 76, color: CREAM}}>VENTAS</div>
          </div>
        </Card3D>
      </Scene>

      {/* 10. Viralidad */}
      <Scene a={ms(161) - 150} b={ms(181) - 100}>
        <Big text="VIRAL" at={ws(161)} x={520} y={90} size={400} color={GHOST} />
        <Obj src="o_mega" at={ws(161)} x={520} y={220} w={480} rot={-8} />
        <Small text="01 · VIRALIDAD" at={ws(161)} x={520} y={780} size={40} color={OR} weight={900} />
        <Ser text="cómo te descubren" at={ws(162)} x={520} y={835} size={60} color={INK} />
        <Shot src="14" at={ws(165)} x={1390} y={180} w={820} rot={-1.5} />
        <Shot src="53" at={ws(169)} x={1390} y={320} w={820} rot={1.2} />
        <Shot src="41" at={ws(172)} x={1390} y={460} w={820} rot={-0.8} />
        <Label text="LAS PERSONAS CORRECTAS" at={ws(173)} x={1390} y={690} size={56} />
        <Big text="NO SOLO MÁS PERSONAS" at={ws(175)} x={1390} y={800} size={74} strikeAt={ws(179)} />
      </Scene>

      {/* 11. Comunidad */}
      <Scene a={ms(181) - 100} b={ms(200) - 100}>
        <Obj src="o_heart" at={ws(181)} x={460} y={240} w={500} rot={-6} />
        <Small text="02 · COMUNIDAD" at={ws(182)} x={460} y={760} size={40} color={OR} weight={900} />
        <Ser text="cómo te conocen y confían en ti" at={ws(183)} x={460} y={820} size={52} color={INK} />
        <Shot src="19" at={ws(185)} x={1150} y={150} w={520} rot={-3} />
        <Shot src="15" at={ws(188)} x={1560} y={190} w={460} rot={3} />
        <Shot src="09" at={ws(191)} x={1170} y={520} w={560} rot={-1.5} />
        <Shot src="40" at={ws(195)} x={1520} y={600} w={600} rot={2} z={2} />
      </Scene>

      {/* 12. Ventas */}
      <Scene a={ms(200) - 100} b={P0 - 100}>
        <Obj src="o_funnel" at={ws(200)} x={440} y={200} w={440} />
        <Obj src="o_money" at={ws(220)} x={440} y={660} w={380} rot={4} />
        <Small text="03 · VENTAS" at={ws(202)} x={1300} y={110} size={40} color={OR} weight={900} />
        <Ser text="cómo te compran" at={ws(203)} x={1300} y={160} size={64} color={INK} />
        <Chip text="Vistas" at={ws(208)} x={1000} y={290} w={300} />
        <Chip text="Comentarios" at={ws(210)} x={1320} y={290} w={340} size={32} />
        <Chip text="Compartidos" at={ws(213)} x={1640} y={290} w={320} size={30} />
        <DashArrow at={ws(214)} x={1220} y={380} w={160} h={100} rot={60} />
        <Chip text="Conversaciones" at={ws(215)} x={1320} y={500} w={620} size={44} />
        <DashArrow at={ws(217)} x={1220} y={600} w={160} h={100} rot={60} />
        <Chip text="Clientes" at={ws(220)} x={1320} y={710} w={620} size={60} hl />
        <Ser text="digital · físico · servicio" at={ws(224)} x={1320} y={870} size={52} />
      </Scene>

      {/* 13. Números reales */}
      <Scene a={P0 - 100} b={ms(253) - 100} push={0.02}>
        <Label text="NÚMEROS REALES" at={ws(231)} x={960} y={60} size={64} z={30} />
        <Ser text="míos y de mis clientes" at={ws(239)} x={960} y={150} size={50} color={INK} z={30} />
        {PAY.map(([s, d, x, y, w], k) => <Shot key={k} src={s} at={f(ms(233) + d * 0.9)} x={x} y={y} w={w} rot={(k % 2 ? 1 : -1) * (1 + (k % 3))} z={k + 2} />)}
        <Obj src="o_money" at={ws(246)} x={260} y={760} w={420} rot={-8} z={25} />
        <Obj src="o_coins" at={ws(248)} x={1680} y={800} w={380} rot={6} z={25} />
      </Scene>
      <Scene a={ms(251) - 300} b={ms(253) - 100}>
        <AbsoluteFill style={{background: 'rgba(242,236,227,0.72)'}} />
        {SALES.map((a, k) => <Sale key={k} amt={a} at={f(ms(251) - 300) + k * 4} x={650} y={100 + k * 104} />)}
      </Scene>
      <Scene a={ms(253) - 100} b={ms(277) - 100}>
        <Ser text="no te los muestro para impresionarte" at={ws(253)} x={960} y={120} size={56} />
        <Ser text="cuando hay un sistema, vender deja de ser" at={ws(263)} x={960} y={230} size={60} color={INK} />
        <Obj src="o_money" at={ws(253)} x={1450} y={380} w={440} rot={6} dim={ws(270)} />
        <Big text="SUERTE" at={ws(271)} x={620} y={360} size={300} strikeAt={ws(272)} />
        <Label text="PROCESO" at={ws(276)} x={1320} y={430} size={180} z={6} />
        <Obj src="o_gears" at={ws(274)} x={1320} y={700} w={420} />
      </Scene>

      {/* 14. Cómo lo hacemos */}
      <Scene a={ms(277) - 100} b={ms(281) - 80}>
        <Big text="¿CÓMO?" at={ws(277)} x={960} y={160} size={520} color={GHOST} />
        <Ser text="¿cómo lo" at={ws(278)} x={960} y={330} size={130} color={INK} />
        <Label text="HACEMOS?" at={ws(280)} x={960} y={500} size={170} />
      </Scene>

      {/* 15. AIVI */}
      <Scene a={ms(281) - 80} b={ms(319) - 100}>
        <Obj src="o_robot" at={ws(281)} x={420} y={250} w={420} />
        <Obj src="o_dna" at={ws(299)} x={760} y={160} w={170} rot={10} />
        <Small text="01 · HERRAMIENTA PROPIA" at={ws(281)} x={420} y={790} size={36} color={OR} weight={900} />
        <Ser text="solo la tienen nuestros estudiantes" at={ws(292)} x={420} y={850} size={44} color={INK} />
        <Aivi at={ws(285)} x={1000} y={170} />
      </Scene>

      {/* 16. Expertos */}
      <Scene a={ms(319) - 100} b={ms(349) - 100}>
        <Obj src="o_laptop" at={ws(319)} x={440} y={320} w={560} />
        <Small text="02 · NO LO HACES SOLO" at={ws(320)} x={440} y={760} size={40} color={OR} weight={900} />
        <Ser text="cada 15 días, clases en vivo" at={ws(324)} x={440} y={820} size={50} color={INK} />
        <Small text="con expertos en" at={ws(331)} x={1330} y={150} size={40} />
        {[['Estrategia', 334], ['Marca personal', 336], ['Copy', 339], ['Diseño de productos', 341], ['Ventas', 345], ['Negocios', 348]].map(([t, a], k) => (
          <Chip key={k} text={t as string} at={ws(a as number)} x={k % 2 ? 1560 : 1100} y={240 + Math.floor(k / 2) * 190} w={420} size={k === 3 ? 30 : 38} hl={k === 5} />
        ))}
      </Scene>

      {/* 17. En vivo */}
      <Scene a={ms(349) - 100} b={ms(369) - 100}>
        <Live at={ws(350)} />
        <Small text="03 · EN VIVO" at={ws(350)} x={1400} y={170} size={40} color={OR} weight={900} />
        <Ser text="construimos su estrategia" at={ws(357)} x={1400} y={240} size={60} color={INK} />
        <Label text="CON SU NEGOCIO REAL" at={ws(362)} x={1400} y={360} size={80} />
        <Big text="FRENTE A TODOS" at={ws(366)} x={1400} y={520} size={130} />
      </Scene>

      {/* 18. No es para todo el mundo */}
      <Scene a={ms(369) - 100} b={ms(381) - 100}>
        <Ser text="pero quiero ser muy claro" at={ws(369)} x={960} y={170} size={60} />
        <Big text="ESTO NO ES PARA" at={ws(374)} x={960} y={270} size={200} />
        <Label text="TODO EL MUNDO" at={ws(378)} x={960} y={540} size={150} bg={INK} />
      </Scene>
      <Scene a={ms(381) - 100} b={ms(399) - 100}>
        <Obj src="p_push" at={ws(384)} x={300} y={420} w={330} bob={3} />
        <Obj src="o_robot" at={ws(395)} x={720} y={330} w={340} />
        <Ser text="usamos inteligencia artificial" at={ws(381)} x={1330} y={160} size={60} color={INK} />
        <Small text="pero te pedimos" at={ws(384)} x={1330} y={260} size={38} />
        <Split x={980} y={340} w={700} />
      </Scene>

      {/* 19. No es para ti */}
      <Scene a={ms(399) - 100} b={ms(460) - 100}>
        <Obj src="o_hourglass" at={ws(399)} x={330} y={250} w={260} rot={-6} />
        <Obj src="p_sit" at={ws(445)} x={600} y={340} w={220} bob={2} />
        <Label text="NO ES PARA TI" at={ws(409)} x={1270} y={90} size={80} bg={RED} />
        <Chip text="Si crees que la IA lo hace todo" at={ws(399)} x={1270} y={270} w={940} size={38} strike={ws(409)} />
        <Chip text="Si esperas resultados de un día para otro" at={ws(413)} x={1270} y={430} w={940} size={36} strike={ws(421)} />
        <Chip text="Si no quieres invertir en herramientas" at={ws(425)} x={1270} y={590} w={940} size={37} strike={ws(441)} />
        <Chip text="Si crees que haremos todo por ti" at={ws(445)} x={1270} y={750} w={940} size={38} strike={ws(456)} />
      </Scene>

      {/* 20. Para quién es */}
      <Scene a={ms(460) - 100} b={ms(477) - 100}>
        <Obj src="o_blocks" at={ws(460)} x={520} y={360} w={640} />
        <Obj src="p_reach" at={ws(474)} x={430} y={190} w={170} bob={3} />
        <DashArrow at={ws(475)} x={520} y={200} rot={-20} />
        <Ser text="es para empresarios que ya facturan" at={ws(460)} x={1340} y={150} size={52} color={INK} />
        <Count to={10000} at={ws(469)} pre="+$" x={1340} y={240} size={260} color={OR} />
        <Small text="AL MES" at={ws(472)} x={1340} y={530} size={50} color={INK} weight={900} />
        <Ser text="y quieren" at={ws(474)} x={1340} y={630} size={64} />
        <Label text="ESCALAR" at={ws(476)} x={1340} y={720} size={130} />
      </Scene>
      <Scene a={ms(477) - 100} b={ms(499) - 100}>
        <Big text="INDUSTRIA" at={ws(495)} x={960} y={600} size={360} color={GHOST} />
        {[['Peluquería', 478], ['Taller', 480], ['Finanzas', 484], ['Tatuador', 486], ['Marca de ropa', 490], ['Creador de contenido', 494]].map(([t, a], k) => (
          <Chip key={k} text={t as string} at={ws(a as number)} x={360 + (k % 3) * 600} y={140 + Math.floor(k / 3) * 170} w={520} size={44} />
        ))}
        <Ser text="no importa la" at={ws(495)} x={960} y={540} size={80} color={INK} />
        <Label text="INDUSTRIA" at={ws(497)} x={960} y={660} size={150} />
      </Scene>
      <Scene a={ms(499) - 100} b={ms(514) - 100}>
        <Obj src="p_crowd" at={ws(505)} x={600} y={360} w={760} bob={2} />
        <Ser text="si tienes algo que la gente quiere aprender o comprarte" at={ws(499)} x={960} y={110} size={52} color={INK} />
        <Big text="HAY UN MERCADO" at={ws(509)} x={1440} y={280} size={140} />
        <Label text="ESPERANDO CONOCERTE" at={ws(512)} x={1440} y={460} size={76} />
      </Scene>

      {/* 21. CTA */}
      <Scene a={ms(514) - 100} b={ms(569) - 100}>
        <Obj src="o_cal" at={ws(514)} x={360} y={300} w={380} rot={-6} />
        <Obj src="o_phone" at={ws(530)} x={680} y={360} w={240} rot={8} />
        <Ser text="este es el siguiente paso" at={ws(515)} x={1320} y={100} size={60} />
        <Cta at={ws(520)} x={1320} y={190} size={70} />
        <Small text="Toca el botón debajo de este video" at={ws(522)} x={1320} y={430} size={32} />
        <Check text="Revisamos tu negocio" at={ws(539)} x={960} y={520} />
        <Check text="Vemos cómo estás hoy en redes" at={ws(543)} x={960} y={620} />
        <Check text="Te decimos con honestidad si es para ti" at={ws(550)} x={960} y={720} />
        <Check text="Si no lo es, te lo decimos" at={ws(560)} x={960} y={820} />
      </Scene>

      {/* 22. Cierre */}
      <Scene a={ms(569) - 100} b={ms(578) - 100}>
        <Ser text="hoy no gana" at={ws(569)} x={600} y={160} size={70} />
        <Big text="EL MEJOR" at={ws(572)} x={600} y={250} size={230} strikeAt={ws(573)} />
        <Label text="GANA EL MÁS CONOCIDO" at={ws(574)} x={600} y={560} size={86} />
        <Cone at={ws(575)} x={1460} y={250} w={700} h={700} />
        <Obj src="o_trophy" at={ws(575)} x={1460} y={460} w={420} />
      </Scene>
      <Scene a={ms(578) - 100} b={206500}>
        <Big text="CONÓCETE" at={ws(578)} x={960} y={420} size={420} color={GHOST} />
        <Ser text="haz que te" at={ws(578)} x={960} y={150} size={100} color={INK} />
        <Big text="CONOZCAN" at={ws(581)} x={960} y={250} size={260} color={OR} />
        <Cta at={ws(582)} x={960} y={600} size={80} />
      </Scene>

      <Wipe />
      <Captions />

      <Audio src={staticFile('vo.wav')} volume={muteVoice ? 0 : 1} />
      <Audio src={staticFile('music.wav')} volume={(x) => duck(x)} />
      {SFX.map(([n, at, v], k) => (
        <Sequence key={k} from={Math.max(0, at)} durationInFrames={60}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * G} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* Mezcla */
const G = 0.06;
const voiceAt = (t: number) => W.some((w) => t >= w.s - 250 && t <= w.e + 280);
const duck = (x: number) => {
  let acc = 0;
  for (let k = -6; k <= 6; k++) acc += voiceAt(((x + k) / FPS) * 1000) ? 0.045 : 0.095;
  const t = x / FPS;
  return (acc / 13) * (t > 112.6 && t < 114.2 ? 0.7 : 1);
};
const SFX: [string, number, number][] = [
  ['whoosh', ws(135) - 12, 0.5], ['whoosh', ws(230) - 12, 0.5], ['whoosh', ws(369) - 12, 0.5], ['whoosh', ws(514) - 12, 0.5],
  ['whoosh', ws(12) - 4, 0.6], ['pop', ws(24), 0.5],
  ['strike', ws(31) + 2, 0.55], ['hit', ws(32), 0.5], ['pop', ws(33), 0.5],
  ['whoosh', ws(36) - 4, 0.55], ['pop', ws(43), 0.45], ['hit', ws(60), 0.55],
  ['swoosh_up', ws(62) - 6, 0.6], ['whoosh', ws(80) - 6, 0.5], ['notif', ws(82), 0.65],
  ['whoosh', ws(99) - 4, 0.5], ['strike', ws(107) + 8, 0.4], ['strike', ws(109) + 8, 0.4], ['strike', ws(111) + 8, 0.4],
  ['strike', ws(120), 0.45], ['strike', ws(123), 0.45], ['hit', ws(134), 0.7],
  ['riser', ws(141) - 34, 0.55], ['hit', ws(143), 0.8],
  ['whoosh', ws(149) - 2, 0.4], ['whoosh', ws(152) - 2, 0.4], ['whoosh', ws(155) - 2, 0.4], ['whoosh', ws(161) - 5, 0.55],
  ['whoosh', ws(181) - 4, 0.55], ['whoosh', ws(200) - 4, 0.55], ['pop', ws(220), 0.5],
  ['coin', ws(244) - 21, 0.55], ['coin', ws(244) + 20, 0.4], ['coin', ws(244) + 60, 0.35], ['coin', ws(244) + 110, 0.35],
  ['notif', ws(251) - 9, 0.55], ['notif', ws(251) + 12, 0.4], ['strike', ws(272), 0.45], ['pop', ws(276), 0.5],
  ['whoosh', ws(277) - 4, 0.55], ['swoosh_up', ws(281) - 4, 0.6], ['pop', ws(299), 0.25], ['pop', ws(305), 0.25], ['pop', ws(309), 0.25], ['pop', ws(316), 0.25],
  ['whoosh', ws(319) - 4, 0.55], ['whoosh', ws(349) - 4, 0.55], ['hit', ws(378), 0.4],
  ['strike', ws(409), 0.45], ['strike', ws(421), 0.45], ['strike', ws(441), 0.45], ['strike', ws(456), 0.45],
  ['whoosh', ws(460) - 4, 0.55], ['whoosh', ws(477) - 4, 0.45], ['whoosh', ws(499) - 4, 0.45], ['riser', ws(520) - 34, 0.45], ['hit', ws(520), 0.6],
  ['strike', ws(573), 0.28], ['pop', ws(574), 0.3], ['hit', ws(581), 0.5],
];
