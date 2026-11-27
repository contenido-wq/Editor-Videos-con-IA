import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame,
  Easing, delayRender, continueRender, getInputProps,
} from 'remotion';
import {MONT_CSS} from './montcss';
import {F2_CSS} from './f2css';
import data from './words.json';

/* VSL Monetiza tu Talento (16:9) · siluetas negras con borde naranja en parallax de 3 planos,
   fondo negro con brillo circular naranja, tipografía editorial (Anton, Playfair, Oswald) y subtítulos */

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

const BG = '#070505';
const OR = '#FF6A13';
const OR2 = '#FF8A2E';
const CREAM = '#F4EEE6';
const DARKTXT = '#140B06';
const GRAY = '#A39890';
const GHOST = 'rgba(255,255,255,0.055)';
const RED = '#E23B22';
const CARD = 'rgba(24,18,15,0.94)';
const ANTON = 'Anton';
const SERIF = '"Playfair Display"';
const OSW = 'Oswald';
const SANS = 'Montserrat';

const useT = () => useCurrentFrame();
const appear = (fr: number, at: number, dur = 9) => interpolate(fr, [at, at + dur], [0, 1], {...clamp, easing: ease});
const spr = (fr: number, at: number, damping = 14, stiffness = 160) => spring({frame: fr - at, fps: FPS, config: {damping, stiffness, mass: 0.7}});

/* ---------- Fondo base: negro con gran círculo naranja (primera referencia) ---------- */
const Base: React.FC = () => {
  const fr = useT();
  const cx = 30 + Math.sin(fr / 300) * 6, cy = 38 + Math.cos(fr / 260) * 5;
  const dx = (fr * 0.25) % 192;
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${cx}% ${cy}%, rgba(255,90,0,0.55) 0%, rgba(255,90,0,0.28) 18%, rgba(255,90,0,0.06) 38%, rgba(0,0,0,0) 55%)`}} />
      <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 12}).map((_, i) => Array.from({length: 7}).map((__, j) => {
          const x = i * 192 + 96 - dx, y = j * 192 + 96;
          return <path key={i + '-' + j} d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}`} stroke="rgba(255,120,40,0.13)" strokeWidth={1.5} />;
        }))}
        <line x1={-200 + Math.sin(fr / 90) * 60} y1={-100} x2={1500 + Math.sin(fr / 90) * 60} y2={1300} stroke="rgba(255,106,19,0.10)" strokeWidth={2} />
        <line x1={2100 + Math.cos(fr / 110) * 70} y1={-120} x2={300 + Math.cos(fr / 110) * 70} y2={1250} stroke="rgba(255,106,19,0.08)" strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};
const Finish: React.FC = () => {
  const fr = useT();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)', zIndex: 40}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '512px', opacity: 0.06, mixBlendMode: 'screen', zIndex: 41,
        backgroundPosition: `${(fr * 37) % 512}px ${(fr * 53) % 512}px`}} />
    </>
  );
};

/* Escena con cámara */
const Scene: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const fr = useT();
  const A = f(a), B = f(b) + 6;
  if (fr < A - 1 || fr > B + 1) return null;
  const pin = spr(fr, A, 18, 120);
  const pout = interpolate(fr, [B - 7, B], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill style={{opacity: Math.min(1, pin * 1.3) * (1 - pout),
      transform: `translateX(${(1 - pin) * 90 - pout * 200}px) scale(${1 + (1 - pin) * 0.05})`,
      filter: `blur(${(1 - Math.min(1, pin)) * 10 + pout * 12}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- Parallax de 3 planos: fondo limpio, silueta y partículas ---------- */
const Embers: React.FC<{seed: number; t: number}> = ({seed, t}) => {
  const fr = useT();
  return (
    <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 34}).map((_, k) => {
        const r1 = Math.abs(Math.sin(seed * 12.9898 + k * 78.233)) % 1, r2 = Math.abs(Math.sin(seed * 4.1 + k * 39.3)) % 1, r3 = Math.abs(Math.sin(k * 11.7 + seed)) % 1;
        const x = (((r1 * WIDTH + (0.5 - t) * 260 * (0.6 + r3)) % WIDTH) + WIDTH) % WIDTH;
        const y = (((r2 * HEIGHT - fr * (0.4 + r3 * 1.2)) % HEIGHT) + HEIGHT) % HEIGHT;
        const a = 0.25 + 0.6 * Math.abs(Math.sin(fr / (8 + r3 * 10) + k));
        return <circle key={k} cx={x} cy={y} r={1.2 + r3 * 2.8} fill={r3 > 0.5 ? OR2 : OR} opacity={a * 0.8} />;
      })}
    </svg>
  );
};
const Para: React.FC<{id: string; a: number; b: number; noFg?: boolean; dir?: 1 | -1; flat?: boolean}> = ({id, a, b, noFg, dir = 1, flat}) => {
  const fr = useT();
  const A = f(a), B = f(b);
  const t = interpolate(fr, [A, B], [0, 1], clamp);
  const s = spr(fr, A + 2, 16, 90);
  const bgX = dir * (0.5 - t) * 46, fgX = dir * (0.5 - t) * 130 + (1 - s) * 140 * dir;
  const flick = 1 + Math.sin(fr / 7) * 0.025 + Math.sin(fr / 13) * 0.02;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${bgX}px) scale(${1.1 + t * 0.05})`, filter: `brightness(${flick})`}}>
        <Img src={staticFile(`sil/${id}_${flat ? 'full' : 'bg'}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {!noFg && !flat && (
        <AbsoluteFill style={{transform: `translateX(${fgX}px) translateY(${(1 - s) * 30}px) scale(${1.13 + t * 0.09})`, opacity: Math.min(1, s * 1.5)}}>
          <Img src={staticFile(`sil/${id}_fg.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      )}
      <Embers seed={A} t={t} />
    </AbsoluteFill>
  );
};

/* Jhei recortado en parallax delante de una multitud de empresarios */
const JheiPara: React.FC<{a: number; b: number}> = ({a, b}) => {
  const fr = useT();
  const A = f(a), B = f(b);
  const t = interpolate(fr, [A, B], [0, 1], clamp);
  const s = spr(fr, A + 2, 16, 90);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${(0.5 - t) * 50}px) scale(${1.1 + t * 0.05})`}}>
        <Img src={staticFile('sil/x02_empresarios_full.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 75%)'}} />
      <div style={{position: 'absolute', left: 150 + (0.5 - t) * 140, bottom: -20, height: 1000, opacity: Math.min(1, s * 1.5),
        transform: `translateY(${(1 - s) * 80}px) scale(${1 + t * 0.06})`, transformOrigin: '50% 100%'}}>
        <Img src={staticFile('jhei_cut.png')} style={{height: '100%', filter: 'drop-shadow(0 0 2px rgba(255,140,60,0.9)) drop-shadow(0 0 40px rgba(255,90,0,0.45))'}} />
      </div>
      <Embers seed={A} t={t} />
    </AbsoluteFill>
  );
};

/* Tinte para que el texto se lea sobre el lado libre */
const Shade: React.FC<{side: 'left' | 'right' | 'top'}> = ({side}) => (
  <AbsoluteFill style={{background: side === 'top' ? 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 55%)'
    : `linear-gradient(${side === 'right' ? 270 : 90}deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0) 60%)`}} />
);

/* ---------- Tipografía ---------- */
const Big: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; strikeAt?: number; z?: number}> = ({text, at, x, y, size = 200, color = CREAM, strikeAt, z = 3}) => {
  const fr = useT(); const p = appear(fr, at, 12);
  if (fr < at - 1) return null;
  const st = strikeAt !== undefined ? interpolate(fr, [strikeAt, strikeAt + 8], [0, 1], {...clamp, easing: ease}) : 0;
  const st2 = strikeAt !== undefined ? interpolate(fr, [strikeAt + 5, strikeAt + 13], [0, 1], {...clamp, easing: ease}) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: 'translateX(-50%)', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 0.95, color, textTransform: 'uppercase', clipPath: `inset(${(1 - p) * 100}% 0 -10% 0)`,
        transform: `translateY(${(1 - p) * size * 0.25}px)`, opacity: strikeAt !== undefined && st > 0.5 ? 0.5 : 1, textShadow: color === GHOST ? 'none' : '0 6px 30px rgba(0,0,0,0.6)'}}>{text}</div>
      {strikeAt !== undefined && (
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="-2" y1="38" x2={-2 + 104 * st} y2={38 + 30 * st} stroke={OR} vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
          <line x1="-2" y1="68" x2={-2 + 104 * st2} y2={68 - 34 * st2} stroke={OR} vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
        </svg>
      )}
    </div>
  );
};
const Ser: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; z?: number}> = ({text, at, x, y, size = 64, color = OR, z = 3}) => {
  const fr = useT(); const p = appear(fr, at, 12);
  if (fr < at - 1) return null;
  return <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: `translateX(-50%) translateY(${(1 - p) * 18}px)`, opacity: p, filter: `blur(${(1 - p) * 5}px)`,
    fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.05, textShadow: '0 4px 24px rgba(0,0,0,0.7)'}}>{text}</div>;
};
const Label: React.FC<{text: string; at: number; x: number; y: number; size?: number; bg?: string; color?: string; z?: number}> = ({text, at, x, y, size = 80, bg = OR, color = DARKTXT, z = 4}) => {
  const fr = useT(); const w = interpolate(fr, [at, at + 8], [0, 1], {...clamp, easing: ease}); const tp = appear(fr, at + 3, 8);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: 'translateX(-50%)'}}>
      <div style={{position: 'relative', padding: `${size * 0.08}px ${size * 0.22}px ${size * 0.1}px`}}>
        <div style={{position: 'absolute', inset: 0, background: bg, transformOrigin: '0% 50%', transform: `scaleX(${w})`, boxShadow: `0 14px 40px ${bg === OR ? 'rgba(255,106,19,0.35)' : 'rgba(0,0,0,0.5)'}`}} />
        <div style={{position: 'relative', fontFamily: OSW, fontWeight: 700, fontSize: size, color, textTransform: 'uppercase', lineHeight: 1.05, opacity: tp, whiteSpace: 'nowrap'}}>{text}</div>
      </div>
    </div>
  );
};
const Small: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; weight?: number}> = ({text, at, x, y, size = 32, color = GRAY, weight = 700}) => {
  const fr = useT(); const p = appear(fr, at, 10);
  if (fr < at - 1) return null;
  return <div style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `translateX(-50%) translateY(${(1 - p) * 12}px)`, opacity: p,
    fontFamily: SANS, fontWeight: weight, fontSize: size, color, letterSpacing: '0.02em', whiteSpace: 'nowrap', textShadow: '0 3px 16px rgba(0,0,0,0.8)'}}>{text}</div>;
};
const Count: React.FC<{to: number; at: number; x: number; y: number; size?: number; pre?: string; color?: string}> = ({to, at, x, y, size = 200, pre = '', color = CREAM}) => {
  const fr = useT(); const p = interpolate(fr, [at, at + 26], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}); const s = spr(fr, at, 13, 150);
  if (fr < at - 1) return null;
  return <div style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `translateX(-50%) scale(${0.75 + 0.25 * s})`, opacity: Math.min(1, s * 1.4),
    fontFamily: ANTON, fontSize: size, color, lineHeight: 0.95, whiteSpace: 'nowrap', textShadow: '0 8px 40px rgba(255,90,0,0.35)'}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}</div>;
};

/* ---------- Tarjetas ---------- */
const Shot: React.FC<{src: string; at: number; x: number; y: number; w: number; rot?: number; z?: number}> = ({src, at, x, y, w, rot = 0, z = 1}) => {
  const fr = useT(); const s = spr(fr, at, 15, 140);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, zIndex: z, opacity: Math.min(1, s * 1.5),
      transform: `translateY(${(1 - s) * 90 - (fr - at) * 0.05}px) rotate(${rot * s}deg) scale(${0.85 + 0.15 * s})`,
      background: '#1E1713', padding: 7, borderRadius: 16, border: '1.5px solid rgba(255,120,40,0.35)', boxShadow: '0 30px 60px rgba(0,0,0,0.7), 0 0 40px rgba(255,90,0,0.12)'}}>
      <Img src={staticFile(`shots/${src}.png`)} style={{width: '100%', display: 'block', borderRadius: 10}} />
    </div>
  );
};
const Chip: React.FC<{text: string; at: number; x: number; y: number; w?: number; size?: number; strike?: number; hl?: boolean; icon?: string}> = ({text, at, x, y, w = 420, size = 34, strike, hl, icon}) => {
  const fr = useT(); const s = spr(fr, at, 14, 170);
  const st = strike !== undefined ? interpolate(fr, [strike, strike + 8], [0, 1], {...clamp, easing: ease}) : 0;
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, zIndex: 3, padding: '18px 22px', background: hl ? OR : CARD, borderRadius: 16,
      border: hl ? 'none' : '1.5px solid rgba(255,120,40,0.32)', boxShadow: '0 18px 40px rgba(0,0,0,0.55)', textAlign: 'center', fontFamily: OSW, fontWeight: 700, fontSize: size,
      color: hl ? DARKTXT : CREAM, textTransform: 'uppercase', opacity: Math.min(1, s * 1.4) * (1 - st * 0.45), transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + 0.2 * s})`}}>
      {icon && <span style={{color: hl ? DARKTXT : OR, marginRight: 12}}>{icon}</span>}{text}
      {strike !== undefined && (
        <svg style={{position: 'absolute', inset: 0}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="3" y1="30" x2={3 + 94 * st} y2={30 + 40 * st} stroke={OR} style={{strokeWidth: 5}} vectorEffect="non-scaling-stroke" />
          <line x1="3" y1="70" x2={3 + 94 * st} y2={70 - 40 * st} stroke={OR} style={{strokeWidth: 5}} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};
const Card3D: React.FC<{at: number; x: number; y: number; w: number; h: number; ry: number; img: string; title: React.ReactNode; n: string; z?: number; pos?: string}> = ({at, x, y, w, h, ry, img, title, n, z = 1, pos = '30% 50%'}) => {
  const fr = useT(); const s = spr(fr, at, 14, 110);
  if (fr < at - 1) return null;
  const t = (fr - at) / 200;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, zIndex: z, perspective: 1400, opacity: Math.min(1, s * 1.4)}}>
      <div style={{width: '100%', height: '100%', borderRadius: 14, overflow: 'hidden', position: 'relative', background: '#0d0907', border: '2px solid rgba(255,120,40,0.45)',
        boxShadow: '0 40px 80px rgba(0,0,0,0.7), 0 0 60px rgba(255,90,0,0.15)',
        transform: `translateY(${(1 - s) * 160}px) rotateY(${ry + (1 - s) * 40 + Math.sin((fr - at) / 40) * 2}deg) rotateZ(${(1 - s) * -6}deg)`}}>
        <Img src={staticFile(`sil/${img}_full.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${1.08 + t * 0.06})`}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)'}} />
        <div style={{position: 'absolute', top: 24, left: 26, fontFamily: ANTON, fontSize: 44, color: OR}}>{n}</div>
        <div style={{position: 'absolute', bottom: 40, left: 0, right: 0, textAlign: 'center'}}>{title}</div>
      </div>
    </div>
  );
};
const DashArrow: React.FC<{at: number; x: number; y: number; w?: number; h?: number; rot?: number}> = ({at, x, y, w = 220, h = 140, rot = 0}) => {
  const fr = useT(); const p = interpolate(fr, [at, at + 14], [0, 1], {...clamp, easing: ease});
  if (fr < at - 1) return null;
  return (
    <svg style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `rotate(${rot}deg)`, overflow: 'visible'}} width={w} height={h} viewBox="0 0 220 140">
      <path d="M10 130 C 60 120, 120 80, 190 20" fill="none" stroke={OR} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 12" style={{clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}} />
      <path d="M160 18 L196 14 L186 48" fill="none" stroke={OR} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
    </svg>
  );
};

/* ---------- Subtítulos ---------- */
const CAPS = (() => {
  const out: {s: number; e: number; t: string}[] = [];
  let cur: typeof W = [];
  const flush = () => { if (cur.length) { out.push({s: cur[0].s, e: cur[cur.length - 1].e, t: cur.map((x) => x.w).join(' ')}); cur = []; } };
  W.forEach((w) => {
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
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center', zIndex: 50}}>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: '#FFD23F', opacity: p, WebkitTextStroke: '8px #0d0a08', paintOrder: 'stroke fill'}}>{c.t.replace(/[.,:]$/, '')}</span>
    </div>
  );
};

/* ---------- Piezas ---------- */
const Glow: React.FC<{x: number; y: number; r: number; at: number}> = ({x, y, r, at}) => {
  const fr = useT(); const p = appear(fr, at, 20);
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: p,
    background: 'radial-gradient(circle, rgba(255,106,19,0.95) 0%, rgba(255,90,0,0.75) 45%, rgba(255,90,0,0.2) 68%, rgba(255,90,0,0) 75%)', transform: `scale(${0.9 + p * 0.1 + Math.sin(fr / 30) * 0.01})`}} />;
};
const Me: React.FC<{at: number}> = ({at}) => {
  const fr = useT(); const s = spr(fr, at, 14, 110);
  return (
    <div style={{position: 'absolute', left: 170, top: 110, width: 560, height: 760, perspective: 1400, opacity: Math.min(1, s * 1.4), zIndex: 2}}>
      <div style={{width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', border: `3px solid ${OR}`, boxShadow: '0 50px 90px rgba(0,0,0,0.7), 0 0 80px rgba(255,90,0,0.35)',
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
    <div style={{position: 'absolute', left: x, top: y, zIndex: 3, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 50}px) scale(${0.85 + 0.15 * s})`, transformOrigin: '0% 100%'}}>
      <div style={{background: '#1E1713', border: '1.5px solid rgba(255,120,40,0.35)', borderRadius: '34px 34px 34px 8px', padding: '30px 40px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', maxWidth: 760}}>
        {fr < textAt ? (
          <div style={{display: 'flex', gap: 12, padding: '10px 4px'}}>
            {[0, 1, 2].map((k) => <div key={k} style={{width: 20, height: 20, borderRadius: 10, background: OR, opacity: 0.35 + 0.65 * Math.abs(Math.sin((fr + k * 4) / 6))}} />)}
          </div>
        ) : (
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: CREAM, lineHeight: 1.25}}>“Jhei, yo subo contenido… <span style={{color: OR}}>pero no me compran</span>”</div>
        )}
      </div>
    </div>
  );
};
const Sale: React.FC<{amt: string; at: number; x: number; y: number}> = ({amt, at, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 16, 200);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 620, height: 92, borderRadius: 22, background: '#1E1713', border: '1.5px solid rgba(255,120,40,0.3)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.6)', opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * -50}px) scale(${0.9 + 0.1 * s})`, zIndex: 20}}>
      <div style={{width: 58, height: 58, borderRadius: 14, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 34, color: DARKTXT}}>$</div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: CREAM}}>Venta realizada</div>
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
    <div style={{position: 'absolute', left: x, top: y, width: 700, zIndex: 3, background: 'rgba(20,15,12,0.95)', border: '2px solid rgba(255,120,40,0.4)', borderRadius: 26, padding: '26px 30px 20px',
      boxShadow: '0 40px 80px rgba(0,0,0,0.7), 0 0 60px rgba(255,90,0,0.12)', opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 100}px) perspective(1400px) rotateY(${-8 + (1 - s) * -20}deg)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10}}>
        <div style={{width: 64, height: 64, borderRadius: 18, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 32, color: DARKTXT}}>AI</div>
        <div>
          <div style={{fontFamily: ANTON, fontSize: 52, color: CREAM, letterSpacing: '0.04em', lineHeight: 1}}>AIVI</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: GRAY}}>Tu estratega con inteligencia artificial</div>
        </div>
      </div>
      {rows.map(([tt, d, a2], k) => {
        const p = spr(fr, ws(a2), 15, 190);
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', marginTop: 10, borderRadius: 16, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            opacity: 0.35 + 0.65 * Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 20}px)`}}>
            <div style={{width: 44, height: 44, borderRadius: 22, background: p > 0.6 ? OR : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 24, color: DARKTXT}}>✓</div>
            <div>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: CREAM}}>{tt}</div>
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
    <div style={{position: 'absolute', left: x, top: y, width: w, zIndex: 3}}>
      <div style={{display: 'flex', height: 90, borderRadius: 12, overflow: 'hidden', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,120,40,0.3)'}}>
        <div style={{width: `${a}%`, background: OR}} />
        <div style={{width: `${b}%`, background: CREAM}} />
      </div>
      <div style={{display: 'flex', marginTop: 16}}>
        <div style={{width: '30%', opacity: a / 20}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: OR}}>tú</span><br /><span style={{fontFamily: ANTON, fontSize: 90, color: OR}}>20%</span></div>
        <div style={{flex: 1, textAlign: 'right', opacity: b / 80}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: CREAM}}>la IA</span><br /><span style={{fontFamily: ANTON, fontSize: 90, color: CREAM}}>80%</span></div>
      </div>
    </div>
  );
};
const Live: React.FC<{at: number}> = ({at}) => {
  const fr = useT(); const s = spr(fr, at, 15, 140);
  const blink = 0.4 + 0.6 * Math.abs(Math.sin(fr / 9));
  return (
    <div style={{position: 'absolute', left: 140, top: 190, width: 760, height: 560, perspective: 1400, opacity: Math.min(1, s * 1.4), zIndex: 2}}>
      <div style={{width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', border: `3px solid ${OR}`, boxShadow: '0 50px 80px rgba(0,0,0,0.7), 0 0 70px rgba(255,90,0,0.3)', position: 'relative',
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
      <div style={{background: OR, padding: '26px 52px', boxShadow: '0 26px 60px rgba(255,90,0,0.45)', fontFamily: OSW, fontWeight: 700, fontSize: size, color: DARKTXT, whiteSpace: 'nowrap'}}>AGENDA TU LLAMADA</div>
      <div style={{marginTop: 14, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: OR, transform: `translateY(${bob}px)`, letterSpacing: '0.3em'}}>⌄ ⌄ ⌄</div>
    </div>
  );
};
const Check: React.FC<{text: string; at: number; x: number; y: number}> = ({text, at, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 15, 190);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: 3, display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 40}px)`}}>
      <div style={{width: 52, height: 52, borderRadius: 26, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 28, color: DARKTXT}}>✓</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: CREAM, textShadow: '0 3px 16px rgba(0,0,0,0.8)'}}>{text}</div>
    </div>
  );
};

/* Barrida naranja en cambios de sección */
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
          <path d={`M0 260 C 500 160, 1000 320, 1400 200 S 1800 230, ${WIDTH} 170 V ${HEIGHT + 400} H 0 Z`} fill="#0b0705" />
        </svg>
      );
    }
  }
  return null;
};

const PAY: [string, number, number, number, number][] = [
  ['34', 0, 330, 250, 440], ['33', 450, 820, 250, 440], ['21', 900, 1300, 250, 400], ['36', 1350, 1680, 280, 380], ['45', 1800, 560, 480, 760],
  ['48', 2250, 1250, 460, 520], ['17', 2700, 1700, 430, 240], ['54', 3150, 180, 520, 220], ['24', 3600, 820, 720, 760], ['49', 4050, 1340, 720, 740],
  ['12', 4500, 980, 340, 480], ['42', 4950, 560, 840, 760], ['47', 5400, 1380, 850, 760],
];
const SALES = ['127,50', '89,97', '278,76', '275,44', '240,07', '151,60', '107,31', '127,65'];

/* Escena con ilustración en parallax */
const PS: React.FC<{a: number; b: number; id: string; side?: 'left' | 'right' | 'top'; dir?: 1 | -1; noFg?: boolean; flat?: boolean; children?: React.ReactNode}> = ({a, b, id, side = 'right', dir = 1, noFg, flat, children}) => (
  <Scene a={a} b={b}>
    <Para id={id} a={a} b={b} dir={dir} noFg={noFg} flat={flat} />
    <Shade side={side} />
    {children}
  </Scene>
);

export const Reel: React.FC = () => {
  const muteVoice = !!(getInputProps() as any).muteVoice;
  const P0 = ms(230);
  const R = 1400, Lx = 540;
  return (
    <AbsoluteFill style={{background: BG}}>
      <Base />

      {/* 1. $10.000 al mes */}
      <PS a={0} b={ms(12) - 100} id="s01_escritorio">
        <Ser text="si tu negocio ya factura más de" at={0} x={R} y={210} size={52} />
        <Count to={10000} at={ws(7)} pre="$" x={R} y={290} size={250} />
        <Label text="AL MES" at={ws(10)} x={R} y={570} size={90} />
      </PS>
      <PS a={ms(12) - 100} b={ms(21) - 100} id="s02_nadie" side="left" dir={-1}>
        <Ser text="en redes sociales todavía" at={ws(12)} x={Lx} y={260} size={56} />
        <Label text="NADIE SABE" at={ws(17)} x={Lx} y={360} size={110} />
        <Big text="QUIÉN ERES" at={ws(19)} x={Lx} y={540} size={150} />
      </PS>
      <PS a={ms(21) - 100} b={ms(26) - 80} id="x01_senala" side="top">
        <Ser text="este video es" at={ws(21)} x={960} y={110} size={90} color={CREAM} />
        <Label text="PARA TI" at={ws(24)} x={960} y={230} size={170} />
      </PS>

      {/* 2. Gana el más conocido */}
      <PS a={ms(26) - 80} b={ms(36) - 100} id="s04_tiendas" side="left" dir={-1}>
        <Ser text="hoy no gana" at={ws(26)} x={430} y={170} size={60} />
        <Big text="EL MEJOR" at={ws(30)} x={430} y={250} size={160} strikeAt={ws(31) + 2} />
        <Ser text="gana" at={ws(32)} x={430} y={480} size={60} />
        <Label text="EL MÁS CONOCIDO" at={ws(33)} x={430} y={570} size={72} />
      </PS>

      {/* 3. La mitad */}
      <PS a={ms(36) - 100} b={ms(52) - 100} id="s05_fila" side="top">
        <Ser text="probablemente eres mejor que" at={ws(37)} x={960} y={110} size={64} color={CREAM} />
        <Label text="LA MITAD" at={ws(43)} x={960} y={210} size={130} />
        <Small text="de los que ves vendiendo en Instagram" at={ws(46)} x={960} y={400} size={38} color={CREAM} />
      </PS>
      <PS a={ms(52) - 100} b={ms(62) - 120} id="s06_foco">
        <Ser text="la diferencia" at={ws(52)} x={R} y={190} size={60} />
        <Big text="ELLOS SE" at={ws(56)} x={R} y={270} size={140} />
        <Big text="DEJARON VER" at={ws(58)} x={R} y={400} size={140} />
        <Label text="TÚ NO." at={ws(60)} x={R} y={590} size={130} bg={CREAM} />
      </PS>

      {/* 4. Jhei delante de los empresarios */}
      <Scene a={ms(62) - 120} b={ms(74) - 100}>
        <JheiPara a={ms(62) - 120} b={ms(74) - 100} />
        <Ser text="soy" at={ws(62)} x={1400} y={150} size={70} />
        <Big text="JHEI TRUJILLO" at={ws(63)} x={1400} y={230} size={150} />
        <Small text="He trabajado con más de" at={ws(65)} x={1400} y={430} size={36} color={CREAM} />
        <Count to={2000} at={ws(70)} pre="+" x={1400} y={480} size={220} color={OR} />
        <Label text="EMPRESARIOS" at={ws(72)} x={1400} y={730} size={76} bg={CREAM} />
      </Scene>

      {/* 5. La frase */}
      <PS a={ms(74) - 100} b={ms(89) - 100} id="s08_frustrado">
        <Ser text="casi todos llegan con la misma frase" at={ws(74)} x={R} y={220} size={46} />
        <Bubble at={ws(80)} textAt={ws(82)} x={1020} y={340} />
      </PS>

      {/* 6. Una parte / el local */}
      <PS a={ms(89) - 100} b={ms(99) - 100} id="s09_pieza">
        <Ser text="subir contenido es solo" at={ws(93)} x={R} y={230} size={64} color={CREAM} />
        <Label text="UNA PARTE" at={ws(97)} x={R} y={340} size={130} />
        <Small text="contenido · estrategia · ventas" at={ws(98)} x={R} y={540} size={34} color={OR} weight={800} />
      </PS>
      <PS a={ms(99) - 100} b={ms(114) - 100} id="s10_local">
        <Ser text="es como abrir un" at={ws(99)} x={R} y={140} size={60} color={CREAM} />
        <Big text="LOCAL" at={ws(103)} x={R} y={210} size={200} />
        <Chip text="Sin letrero" at={ws(107)} x={R} y={470} w={520} size={50} strike={ws(107) + 8} />
        <Chip text="Sin vitrina" at={ws(109)} x={R} y={610} w={520} size={50} strike={ws(109) + 8} />
        <Chip text="Sin caja" at={ws(111)} x={R} y={750} w={520} size={50} strike={ws(111) + 8} />
      </PS>

      {/* 7. El problema */}
      <PS a={ms(114) - 100} b={ms(123) - 100} id="s11_enredo" side="left" dir={-1}>
        <Ser text="el problema no es" at={ws(114)} x={440} y={180} size={60} />
        <Big text="TU TALENTO" at={ws(118)} x={440} y={260} size={120} strikeAt={ws(120)} />
        <Ser text="tampoco" at={ws(120)} x={440} y={420} size={60} />
        <Big text="TU PRODUCTO" at={ws(121)} x={440} y={500} size={120} strikeAt={ws(123)} />
      </PS>
      <PS a={ms(123) - 100} b={ms(135) - 100} id="x03_plano" side="left" dir={-1} flat>
        <Ser text="el problema es que no tienes una" at={ws(123)} x={340} y={240} size={40} color={CREAM} />
        <Big text="ESTRATEGIA" at={ws(130)} x={340} y={310} size={130} />
        <Ser text="no tienes un" at={ws(131)} x={340} y={510} size={56} />
        <Label text="SISTEMA" at={ws(134)} x={340} y={600} size={120} />
      </PS>

      {/* 8. Título */}
      <PS a={ms(135) - 100} b={ms(146) - 80} id="s12_cima" side="top">
        <Small text="ESTO ES EXACTAMENTE LO QUE CONSTRUIMOS EN" at={ws(135)} x={960} y={90} size={30} color={OR} weight={800} />
        <Big text="MONETIZA" at={ws(143)} x={960} y={140} size={250} />
        <Ser text="tu talento" at={ws(143) + 6} x={960} y={390} size={140} />
        <Small text="VIRALIDAD · COMUNIDAD · VENTAS" at={ws(145) + 4} x={960} y={580} size={34} color={CREAM} weight={800} />
      </PS>

      {/* 9. Tres partes */}
      <Scene a={ms(146) - 80} b={ms(161) - 150}>
        <Glow x={960} y={560} r={560} at={ws(146)} />
        <Ser text="el mismo sistema que usamos en nuestra propia compañía: 3 partes" at={ws(147)} x={960} y={70} size={44} color={CREAM} />
        <Card3D at={ws(149)} x={500} y={180} w={460} h={720} ry={22} img="s13_megafono" pos="12% 50%" n="01" title={<div style={{fontFamily: ANTON, fontSize: 84, color: CREAM}}>VIRALIDAD</div>} />
        <Card3D at={ws(152)} x={960} y={160} w={460} h={760} ry={0} z={2} img="s14_fogata" pos="13% 50%" n="02" title={<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 84, color: OR}}>comunidad</div>} />
        <Card3D at={ws(155)} x={1420} y={180} w={460} h={720} ry={-22} img="s15_trato" pos="1% 50%" n="03" title={<span style={{background: OR, padding: '4px 26px', fontFamily: OSW, fontWeight: 700, fontSize: 76, color: DARKTXT}}>VENTAS</span>} />
      </Scene>

      {/* 10. Viralidad */}
      <PS a={ms(161) - 150} b={ms(171) - 100} id="s13_megafono">
        <Small text="01 · VIRALIDAD" at={ws(161)} x={R} y={110} size={38} color={OR} weight={900} />
        <Ser text="cómo te descubren" at={ws(162)} x={R} y={160} size={60} color={CREAM} />
        <Shot src="14" at={ws(165)} x={R} y={330} w={780} rot={-1.5} />
        <Shot src="53" at={ws(167)} x={R} y={470} w={780} rot={1.2} />
        <Shot src="41" at={ws(169)} x={R} y={610} w={780} rot={-0.8} />
      </PS>
      <PS a={ms(171) - 100} b={ms(181) - 100} id="x04_descubren">
        <Ser text="frente a" at={ws(170)} x={R} y={230} size={60} color={CREAM} />
        <Label text="LAS PERSONAS CORRECTAS" at={ws(173)} x={R} y={330} size={66} />
        <Big text="NO SOLO MÁS PERSONAS" at={ws(175)} x={R} y={500} size={86} strikeAt={ws(179)} />
      </PS>

      {/* 11. Comunidad */}
      <PS a={ms(181) - 100} b={ms(190) - 100} id="s14_fogata">
        <Small text="02 · COMUNIDAD" at={ws(182)} x={R} y={100} size={38} color={OR} weight={900} />
        <Ser text="cómo te conocen y confían en ti" at={ws(183)} x={R} y={150} size={50} color={CREAM} />
        <Shot src="19" at={ws(185)} x={1230} y={290} w={500} rot={-3} />
        <Shot src="15" at={ws(187)} x={1620} y={320} w={420} rot={3} />
        <Shot src="40" at={ws(188)} x={1420} y={640} w={600} rot={1.5} z={2} />
      </PS>
      <PS a={ms(190) - 100} b={ms(200) - 100} id="x05_desconfia">
        <Ser text="porque nadie le compra a" at={ws(190)} x={R} y={250} size={60} color={CREAM} />
        <Big text="ALGUIEN QUE" at={ws(195)} x={R} y={340} size={130} />
        <Label text="ACABA DE CONOCER" at={ws(197)} x={R} y={500} size={90} />
      </PS>

      {/* 12. Ventas */}
      <PS a={ms(200) - 100} b={ms(206) - 100} id="s15_trato">
        <Small text="03 · VENTAS" at={ws(202)} x={R} y={300} size={44} color={OR} weight={900} />
        <Big text="CÓMO TE COMPRAN" at={ws(203)} x={R} y={370} size={130} />
      </PS>
      <PS a={ms(206) - 100} b={ms(221) - 100} id="x06_chats">
        <Chip text="Vistas" at={ws(208)} x={1090} y={200} w={280} />
        <Chip text="Comentarios" at={ws(210)} x={1400} y={200} w={320} size={30} />
        <Chip text="Compartidos" at={ws(213)} x={1710} y={200} w={300} size={30} />
        <DashArrow at={ws(214)} x={1300} y={290} w={160} h={100} rot={60} />
        <Chip text="Conversaciones" at={ws(215)} x={R} y={410} w={600} size={44} />
        <DashArrow at={ws(217)} x={1300} y={510} w={160} h={100} rot={60} />
        <Chip text="Clientes" at={ws(220)} x={R} y={620} w={600} size={60} hl />
      </PS>
      <PS a={ms(221) - 100} b={P0 - 100} id="x07_productos">
        <Ser text="vendas un producto" at={ws(221)} x={R} y={230} size={60} color={CREAM} />
        <Label text="DIGITAL" at={ws(224)} x={R} y={330} size={90} />
        <Label text="FÍSICO" at={ws(226)} x={R} y={470} size={90} bg={CREAM} />
        <Label text="O UN SERVICIO" at={ws(229)} x={R} y={610} size={90} />
      </PS>

      {/* 13. Números reales */}
      <Scene a={P0 - 100} b={ms(253) - 100}>
        <Para id="x08_celebra" a={P0 - 100} b={ms(253) - 100} flat />
        <AbsoluteFill style={{background: 'rgba(7,5,5,0.45)'}} />
        <Label text="NÚMEROS REALES" at={ws(231)} x={960} y={60} size={64} z={30} />
        <Ser text="míos y de mis clientes" at={ws(239)} x={960} y={150} size={50} color={CREAM} z={30} />
        {PAY.map(([s, d, x, y, w], k) => <Shot key={k} src={s} at={f(ms(233) + d * 0.9)} x={x} y={y} w={w} rot={(k % 2 ? 1 : -1) * (1 + (k % 3))} z={k + 2} />)}
      </Scene>
      <Scene a={ms(251) - 300} b={ms(253) - 100}>
        <AbsoluteFill style={{background: 'rgba(7,5,5,0.72)'}} />
        {SALES.map((a, k) => <Sale key={k} amt={a} at={f(ms(251) - 300) + k * 4} x={650} y={100 + k * 104} />)}
      </Scene>
      <PS a={ms(253) - 100} b={ms(277) - 100} id="s16_escalera" side="left" dir={-1} flat>
        <Ser text="no te los muestro para impresionarte" at={ws(253)} x={Lx} y={150} size={44} />
        <Ser text="cuando hay un sistema, vender deja de ser" at={ws(263)} x={Lx} y={240} size={42} color={CREAM} />
        <Big text="SUERTE" at={ws(271)} x={Lx} y={330} size={230} strikeAt={ws(272)} />
        <Label text="PROCESO" at={ws(276)} x={Lx} y={620} size={160} />
      </PS>

      {/* 14. Cómo lo hacemos */}
      <PS a={ms(277) - 100} b={ms(281) - 80} id="x09_pregunta" flat>
        <Ser text="¿cómo lo" at={ws(278)} x={R} y={300} size={120} color={CREAM} />
        <Label text="HACEMOS?" at={ws(280)} x={R} y={460} size={160} />
      </PS>

      {/* 15. AIVI */}
      <PS a={ms(281) - 80} b={ms(296) - 100} id="s18_robot">
        <Small text="01 · HERRAMIENTA PROPIA" at={ws(281)} x={R} y={240} size={40} color={OR} weight={900} />
        <Ser text="tienes acceso a" at={ws(282)} x={R} y={310} size={60} color={CREAM} />
        <Big text="AIVI" at={ws(285)} x={R} y={390} size={240} color={OR} />
        <Ser text="solo la tienen nuestros estudiantes" at={ws(292)} x={R} y={680} size={44} color={CREAM} />
      </PS>
      <PS a={ms(296) - 100} b={ms(319) - 100} id="x10_adn">
        <Aivi at={ws(296)} x={1060} y={180} />
      </PS>

      {/* 16. Expertos */}
      <PS a={ms(319) - 100} b={ms(331) - 100} id="x11_videollamada">
        <Small text="02 · NO LO HACES SOLO" at={ws(319)} x={R} y={250} size={44} color={OR} weight={900} />
        <Ser text="cada 15 días" at={ws(324)} x={R} y={330} size={70} color={CREAM} />
        <Label text="CLASES EN VIVO" at={ws(328)} x={R} y={440} size={110} />
      </PS>
      <PS a={ms(331) - 100} b={ms(349) - 100} id="s19_clase">
        <Ser text="con expertos en" at={ws(331)} x={R} y={150} size={56} color={CREAM} />
        {[['Estrategia', 334], ['Marca personal', 336], ['Copy', 339], ['Diseño de productos', 341], ['Ventas', 345], ['Negocios', 348]].map(([tt, a2], k) => (
          <Chip key={k} text={tt as string} at={ws(a2 as number)} x={k % 2 ? 1620 : 1180} y={270 + Math.floor(k / 2) * 180} w={400} size={k === 3 ? 28 : 36} hl={k === 5} />
        ))}
      </PS>

      {/* 17. En vivo */}
      <PS a={ms(349) - 100} b={ms(357) - 100} id="x12_elegido">
        <Small text="03 · EN VIVO" at={ws(349)} x={R} y={260} size={44} color={OR} weight={900} />
        <Ser text="en esas clases" at={ws(351)} x={R} y={330} size={64} color={CREAM} />
        <Big text="ELEGIMOS PERSONAS" at={ws(354)} x={R} y={420} size={110} />
      </PS>
      <Scene a={ms(357) - 100} b={ms(369) - 100}>
        <Glow x={520} y={470} r={480} at={ws(357) - 3} />
        <Live at={ws(357)} />
        <Ser text="construimos su estrategia" at={ws(357)} x={R} y={240} size={60} color={CREAM} />
        <Label text="CON SU NEGOCIO REAL" at={ws(362)} x={R} y={360} size={78} />
        <Big text="FRENTE A TODOS" at={ws(366)} x={R} y={520} size={120} />
      </Scene>

      {/* 18. No es para todos */}
      <PS a={ms(369) - 100} b={ms(381) - 100} id="s20_puerta" side="left" dir={-1}>
        <Ser text="pero quiero ser muy claro" at={ws(369)} x={Lx} y={200} size={56} />
        <Big text="ESTO NO ES PARA" at={ws(374)} x={Lx} y={290} size={130} />
        <Label text="TODO EL MUNDO" at={ws(378)} x={Lx} y={480} size={120} bg={CREAM} />
      </PS>
      <PS a={ms(381) - 100} b={ms(399) - 100} id="s21_robot_caja">
        <Ser text="usamos inteligencia artificial" at={ws(381)} x={R} y={190} size={58} color={CREAM} />
        <Small text="pero te pedimos" at={ws(384)} x={R} y={290} size={36} />
        <Split x={1060} y={370} w={700} />
      </PS>

      {/* 19. No es para ti: una ilustración por frase */}
      {([['s22_sofa', 399, 413, 'Si crees que la IA', 'LO HACE TODO', 409], ['x13_reloj', 413, 425, 'Si esperas resultados', 'DE UN DÍA PARA OTRO', 421],
        ['x14_cartera', 425, 445, 'Si no estás dispuesto a', 'INVERTIR EN HERRAMIENTAS', 441], ['x15_espera', 445, 460, 'Si crees que nosotros', 'HAREMOS TODO POR TI', 456]] as [string, number, number, string, string, number][]).map(([id, a2, b2, top, big, no]) => (
        <PS key={id} a={ms(a2) - 100} b={ms(b2) - 100} id={id}>
          <Ser text={top} at={ws(a2)} x={R} y={240} size={60} color={CREAM} />
          <Big text={big} at={ws(a2) + 8} x={R} y={330} size={big.length > 18 ? 84 : 110} strikeAt={ws(no)} />
          <Label text="NO ES PARA TI" at={ws(no)} x={R} y={540} size={90} bg={RED} color="#fff" />
        </PS>
      ))}

      {/* 20. Para quién es */}
      <PS a={ms(460) - 100} b={ms(477) - 100} id="s23_montana">
        <Ser text="es para empresarios que ya facturan" at={ws(460)} x={R} y={150} size={50} color={CREAM} />
        <Count to={10000} at={ws(469)} pre="+$" x={R} y={230} size={230} color={OR} />
        <Small text="AL MES" at={ws(472)} x={R} y={490} size={46} color={CREAM} weight={900} />
        <Ser text="y quieren" at={ws(474)} x={R} y={590} size={60} />
        <Label text="ESCALAR" at={ws(476)} x={R} y={680} size={120} />
      </PS>
      <PS a={ms(477) - 100} b={ms(499) - 100} id="s24_oficios" side="top">
        {[['Peluquería', 478], ['Taller', 480], ['Finanzas', 484], ['Tatuador', 486], ['Marca de ropa', 490], ['Creador de contenido', 494]].map(([tt, a2], k) => (
          <Chip key={k} text={tt as string} at={ws(a2 as number)} x={360 + (k % 3) * 600} y={70 + Math.floor(k / 3) * 140} w={500} size={38} />
        ))}
        <Ser text="no importa la" at={ws(495)} x={960} y={350} size={70} color={CREAM} />
        <Label text="INDUSTRIA" at={ws(497)} x={960} y={450} size={130} />
      </PS>
      <PS a={ms(499) - 100} b={ms(514) - 100} id="s25_multitud" side="top">
        <Ser text="si tienes algo que la gente quiere aprender o comprarte" at={ws(499)} x={960} y={90} size={44} color={CREAM} />
        <Big text="HAY UN MERCADO" at={ws(509)} x={960} y={180} size={130} />
        <Label text="ESPERANDO CONOCERTE" at={ws(512)} x={960} y={350} size={76} />
      </PS>

      {/* 21. CTA */}
      <PS a={ms(514) - 100} b={ms(536) - 100} id="s26_agenda">
        <Ser text="este es el siguiente paso" at={ws(515)} x={R} y={180} size={60} />
        <Cta at={ws(520)} x={R} y={280} size={70} />
        <Small text="Toca el botón debajo de este video" at={ws(522)} x={R} y={540} size={34} color={CREAM} />
      </PS>
      <PS a={ms(536) - 100} b={ms(550) - 100} id="x16_llamada">
        <Ser text="en esa llamada" at={ws(536)} x={R} y={230} size={64} color={CREAM} />
        <Check text="Revisamos tu negocio" at={ws(539)} x={1060} y={360} />
        <Check text="Vemos cómo estás hoy en redes" at={ws(543)} x={1060} y={470} />
      </PS>
      <PS a={ms(550) - 100} b={ms(569) - 100} id="x17_honesto">
        <Ser text="te decimos con" at={ws(550)} x={R} y={220} size={64} color={CREAM} />
        <Label text="HONESTIDAD" at={ws(552)} x={R} y={320} size={110} />
        <Small text="si Monetiza tu Talento es para ti" at={ws(553)} x={R} y={490} size={38} color={CREAM} />
        <Ser text="si no lo es, te lo vamos a decir" at={ws(560)} x={R} y={570} size={50} />
      </PS>

      {/* 22. Cierre */}
      <PS a={ms(569) - 100} b={ms(578) - 100} id="s06_foco">
        <Ser text="hoy no gana" at={ws(569)} x={R} y={170} size={64} />
        <Big text="EL MEJOR" at={ws(572)} x={R} y={250} size={190} strikeAt={ws(573)} />
        <Label text="GANA EL MÁS CONOCIDO" at={ws(574)} x={R} y={520} size={74} />
      </PS>
      <PS a={ms(578) - 100} b={206500} id="s27_ovacion">
        <Ser text="haz que te" at={ws(578)} x={R} y={150} size={90} color={CREAM} />
        <Big text="CONOZCAN" at={ws(581)} x={R} y={250} size={210} color={OR} />
        <Cta at={ws(582)} x={R} y={560} size={70} />
      </PS>

      <Wipe />
      <Finish />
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
  ['coin', ws(234), 0.55], ['coin', ws(234) + 30, 0.4], ['coin', ws(234) + 70, 0.35], ['coin', ws(234) + 120, 0.35],
  ['notif', ws(251) - 9, 0.55], ['notif', ws(251) + 12, 0.4], ['strike', ws(272), 0.45], ['pop', ws(276), 0.5],
  ['whoosh', ws(277) - 4, 0.55], ['swoosh_up', ws(281) - 4, 0.6], ['pop', ws(299), 0.25], ['pop', ws(305), 0.25], ['pop', ws(309), 0.25], ['pop', ws(316), 0.25],
  ['whoosh', ws(319) - 4, 0.55], ['whoosh', ws(349) - 4, 0.55], ['hit', ws(378), 0.4],
  ['strike', ws(409), 0.45], ['strike', ws(421), 0.45], ['strike', ws(441), 0.45], ['strike', ws(456), 0.45],
  ['whoosh', ws(460) - 4, 0.55], ['whoosh', ws(477) - 4, 0.45], ['whoosh', ws(499) - 4, 0.45], ['riser', ws(520) - 34, 0.45], ['hit', ws(520), 0.6],
  ['strike', ws(573), 0.28], ['pop', ws(574), 0.3], ['hit', ws(581), 0.5],
];
