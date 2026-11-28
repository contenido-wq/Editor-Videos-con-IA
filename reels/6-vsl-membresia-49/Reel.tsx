import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame,
  Easing, delayRender, continueRender, getInputProps,
} from 'remotion';
import {MONT_CSS} from './montcss';
import {F2_CSS} from './f2css';
import data from './words.json';
import FREE_RAW from './free.json';

/* VSL Monetiza tu Talento (16:9) · estilo Cinematic Faceless Silhouette (negro y naranja fuego),
   jump cuts y zooms de golpe en palabras clave, parallax solo en algunas escenas */

if (typeof document !== 'undefined' && !document.getElementById('vsl-fonts')) {
  const st = document.createElement('style');
  st.id = 'vsl-fonts';
  st.textContent = MONT_CSS.replace(/MONT\//g, staticFile('mont/')) + '\n' + F2_CSS.replace(/F2\//g, staticFile('f2/'));
  document.head.appendChild(st);
  const h = delayRender('fonts');
  Promise.all(['600 40px Montserrat', '800 40px Montserrat', '900 40px Montserrat', '400 40px Anton', '700 40px Oswald',
    'italic 700 40px "Playfair Display"', '900 40px "Playfair Display"']
    .map((x) => document.fonts.load(x, 'ÁÉÍÓÚÑáéíóúñ¿?$'))).then(() => continueRender(h)).catch(() => continueRender(h));
}

export const WIDTH = 1920;
export const HEIGHT = 1080;
const FPS = 30;
const W = data.words as {w: string; s: number; e: number}[];
export const DURATION = Math.ceil(247.7 * FPS);
const f = (ms: number) => Math.round((ms / 1000) * FPS);
const ws = (i: number) => f(W[i].s);
const ms = (i: number) => W[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const BG = '#0F0907';
const OR = '#FD4F01';
const OR2 = '#FF7A2E';
const CREAM = '#F4EEE6';
const DARKTXT = '#140B06';
const GRAY = '#A39890';
const RED = '#E23B22';
const CARD = 'rgba(20,16,13,0.94)';
const ANTON = 'Anton';
const SERIF = '"Playfair Display"';
const OSW = 'Oswald';
const SANS = 'Montserrat';

const useT = () => useCurrentFrame();
const appear = (fr: number, at: number, dur = 9) => interpolate(fr, [at, at + dur], [0, 1], {...clamp, easing: ease});
const spr = (fr: number, at: number, damping = 14, stiffness = 160) => spring({frame: fr - at, fps: FPS, config: {damping, stiffness, mass: 0.7}});

/* ---------- Escena: corte seco de entrada (jump cut) ---------- */
const Scene: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const fr = useT();
  const A = f(a), B = f(b);
  if (fr < A || fr >= B) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

/* Micro movimiento constante para textos y tarjetas (cada uno con su propio ritmo) */
const flo = (fr: number, seed: number) => `translateY(${Math.sin((fr + seed) / 38) * 4}px) scale(${1 + 0.006 * Math.sin((fr + seed * 1.7) / 53)})`;

/* Imagen con jump cuts: cada corte cambia de encuadre de golpe, con un pequeño golpe de cámara */
type Fr = [number, number, number, number]; // [índice de palabra, escala, foco x %, foco y %]
const Cut: React.FC<{img: string; a: number; b: number; cuts?: Fr[]; glide?: boolean}> = ({img, a, b, cuts = [], glide}) => {
  const fr = useT();
  const A = f(a), B = f(b);
  const t = interpolate(fr, [A, B], [0, 1], clamp);
  const br = Math.sin((fr - A) / 27 - Math.PI / 2); // respiración: zoom in / zoom out continuo
  let sc = 1.06 + 0.035 * br + t * 0.03, ox = 50 + 4 * Math.sin(fr / 90), oy = 50 + 3 * Math.cos(fr / 120);
  if (glide) {
    // movimiento suave entre encuadres en las palabras clave (sin saltos)
    const list = [{at: A, s: 1.03, x: 50, y: 50}, ...cuts.map(([i, s2, x, y]) => ({at: ws(i), s: s2, x, y}))];
    let k = 0;
    for (let n = 0; n < list.length; n++) if (fr >= list[n].at) k = n;
    const prev = list[Math.max(0, k - 1)], cur = list[k];
    const p = k === 0 ? 1 : interpolate(fr, [cur.at, cur.at + 16], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    sc = prev.s + (cur.s - prev.s) * p + (fr - cur.at) * 0.0004 + 0.012 * Math.sin((fr - A) / 30);
    ox = prev.x + (cur.x - prev.x) * p; oy = prev.y + (cur.y - prev.y) * p;
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <AbsoluteFill style={{transform: `scale(${sc})`, transformOrigin: `${ox}% ${oy}%`}}>
        <Img src={staticFile(`sil2/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <Haze />
    </AbsoluteFill>
  );
};
/* Parallax de 2 planos (solo en algunas escenas) */
const Para: React.FC<{img: string; a: number; b: number; dir?: 1 | -1; punch?: number; front?: number}> = ({img, a, b, dir = 1, punch, front}) => {
  const fr = useT();
  const A = f(a), B = f(b);
  const t = interpolate(fr, [A, B], [0, 1], clamp);
  const s = spr(fr, A, 16, 90);
  const pk = 0.02 * Math.sin((fr - A) / 30 - Math.PI / 2) + 0.02;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG, transform: `scale(${1 + pk})`}}>
      <AbsoluteFill style={{transform: `translateX(${dir * (0.5 - t) * 50}px) scale(${1.1 + t * 0.04})`}}>
        <Img src={staticFile(`sil2/${img}_bg.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${dir * (0.5 - t) * 150 + (1 - s) * 120 * dir}px) scale(${1.14 + t * 0.09})`}}>
        <Img src={staticFile(`sil2/${img}_fg.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {front !== undefined && (
        <AbsoluteFill style={{transform: `translateX(${dir * (0.5 - t) * 260}px) scale(${1.2 + t * 0.1})`, clipPath: `inset(${front}% 0 0 0)`}}>
          <Img src={staticFile(`sil2/${img}_bg.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      )}
      <Haze />
    </AbsoluteFill>
  );
};
const Haze: React.FC = () => {
  const fr = useT();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '512px', opacity: 0.05, mixBlendMode: 'screen',
        backgroundPosition: `${(fr * 37) % 512}px ${(fr * 53) % 512}px`}} />
    </>
  );
};
const Shade: React.FC<{side?: 'left' | 'right' | 'top'}> = ({side = 'right'}) => (
  <AbsoluteFill style={{background: side === 'top' ? 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 55%)'
    : `linear-gradient(${side === 'right' ? 270 : 90}deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 38%, rgba(0,0,0,0) 58%)`}} />
);

/* ---------- Tipografía ---------- */
const Big: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; strikeAt?: number}> = ({text, at, x, y, size = 200, color = CREAM, strikeAt}) => {
  const fr = useT();
  if (fr < at - 1) return null;
  const st = strikeAt !== undefined ? interpolate(fr, [strikeAt, strikeAt + 8], [0, 1], {...clamp, easing: ease}) : 0;
  const st2 = strikeAt !== undefined ? interpolate(fr, [strikeAt + 5, strikeAt + 13], [0, 1], {...clamp, easing: ease}) : 0;
  const words = text.split(' ');
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `translateX(-50%) ${flo(fr, x + y)}`, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 0.95, color, textTransform: 'uppercase', opacity: strikeAt !== undefined && st > 0.5 ? 0.5 : 1, textShadow: '0 6px 30px rgba(0,0,0,0.6)'}}>
        {words.map((w, k) => {
          const p = appear(fr, at + k * 3, 10);
          return <span key={k} style={{display: 'inline-block', marginRight: k < words.length - 1 ? size * 0.22 : 0, clipPath: `inset(${(1 - p) * 120 - 20}% -5% -10% -5%)`,
            transform: `translateY(${(1 - p) * size * 0.25}px)`}}>{w}</span>;
        })}
      </div>
      {strikeAt !== undefined && (
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="-2" y1="38" x2={-2 + 104 * st} y2={38 + 30 * st} stroke={OR} vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
          <line x1="-2" y1="68" x2={-2 + 104 * st2} y2={68 - 34 * st2} stroke={OR} vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
        </svg>
      )}
    </div>
  );
};
const Ser: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string}> = ({text, at, x, y, size = 64, color = OR}) => {
  const fr = useT();
  if (fr < at - 1) return null;
  const words = text.split(' ');
  return <div style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `translateX(-50%) ${flo(fr, x * 0.7 + y)}`,
    fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.05, textShadow: '0 4px 24px rgba(0,0,0,0.8)'}}>
    {words.map((w, k) => {
      const p = appear(fr, at + k * 2, 9);
      return <span key={k} style={{display: 'inline-block', marginRight: k < words.length - 1 ? size * 0.25 : 0, opacity: p, filter: `blur(${(1 - p) * 5}px)`, transform: `translateY(${(1 - p) * 16}px)`}}>{w}</span>;
    })}
  </div>;
};
const Label: React.FC<{text: string; at: number; x: number; y: number; size?: number; bg?: string; color?: string}> = ({text, at, x, y, size = 80, bg = OR, color = DARKTXT}) => {
  const fr = useT(); const s = spr(fr, at, 11, 220);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: 4, transform: `translateX(-50%) scale(${0.6 + 0.4 * s}) ${flo(fr, x + y * 1.3)}`, opacity: Math.min(1, s * 2)}}>
      <div style={{background: bg, padding: `${size * 0.08}px ${size * 0.22}px ${size * 0.1}px`, boxShadow: '0 14px 40px rgba(0,0,0,0.5)',
        fontFamily: OSW, fontWeight: 700, fontSize: size, color, textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'nowrap'}}><span style={{opacity: appear(fr, at + 3, 7)}}>{text}</span></div>
    </div>
  );
};
const Small: React.FC<{text: string; at: number; x: number; y: number; size?: number; color?: string; weight?: number}> = ({text, at, x, y, size = 32, color = GRAY, weight = 700}) => {
  const fr = useT(); const p = appear(fr, at, 10);
  if (fr < at - 1) return null;
  return <div style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `translateX(-50%) translateY(${(1 - p) * 12}px) ${flo(fr, x + y * 0.5)}`, opacity: p,
    fontFamily: SANS, fontWeight: weight, fontSize: size, color, letterSpacing: '0.02em', whiteSpace: 'nowrap', textShadow: '0 3px 16px rgba(0,0,0,0.85)'}}>{text}</div>;
};
const Count: React.FC<{to: number; at: number; x: number; y: number; size?: number; pre?: string; color?: string}> = ({to, at, x, y, size = 200, pre = '', color = CREAM}) => {
  const fr = useT(); const p = interpolate(fr, [at, at + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}); const s = spr(fr, at, 13, 150);
  if (fr < at - 1) return null;
  return <div style={{position: 'absolute', left: x, top: y, zIndex: 3, transform: `translateX(-50%) scale(${0.75 + 0.25 * s}) ${flo(fr, x + y)}`, opacity: Math.min(1, s * 1.4),
    fontFamily: ANTON, fontSize: size, color, lineHeight: 0.95, whiteSpace: 'nowrap', textShadow: '0 8px 40px rgba(0,0,0,0.5)'}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}</div>;
};
const Shot: React.FC<{src: string; at: number; x: number; y: number; w: number; rot?: number; z?: number}> = ({src, at, x, y, w, rot = 0, z = 1}) => {
  const fr = useT(); const s = spr(fr, at, 15, 160);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, zIndex: z, opacity: Math.min(1, s * 1.5),
      transform: `translateY(${(1 - s) * 90}px) rotate(${rot * s + Math.sin((fr + x) / 70) * 0.6}deg) scale(${0.85 + 0.15 * s}) ${flo(fr, x + y)}`,
      background: '#1E1713', padding: 7, borderRadius: 16, border: '1.5px solid rgba(255,120,40,0.3)', boxShadow: '0 30px 60px rgba(0,0,0,0.7)'}}>
      <Img src={staticFile(`shots/${src}.png`)} style={{width: '100%', display: 'block', borderRadius: 10}} />
    </div>
  );
};
const Chip: React.FC<{text: string; at: number; x: number; y: number; w?: number; size?: number; hl?: boolean}> = ({text, at, x, y, w = 420, size = 34, hl}) => {
  const fr = useT(); const s = spr(fr, at, 13, 200);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, zIndex: 3, padding: '16px 20px', background: hl ? OR : CARD, borderRadius: 14,
      border: hl ? 'none' : '1.5px solid rgba(255,120,40,0.3)', boxShadow: '0 18px 40px rgba(0,0,0,0.55)', textAlign: 'center', fontFamily: OSW, fontWeight: 700, fontSize: size,
      color: hl ? DARKTXT : CREAM, textTransform: 'uppercase', opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s}) ${flo(fr, x + y)}`}}>{text}</div>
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
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', zIndex: 50}}>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 42, color: '#FFD23F', WebkitTextStroke: '8px #0d0a08', paintOrder: 'stroke fill'}}>{c.t.replace(/[.,:]$/, '')}</span>
    </div>
  );
};

/* ---------- Piezas ---------- */
const Bubble: React.FC<{at: number; textAt: number; x: number; y: number}> = ({at, textAt, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 14, 170);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: 3, opacity: Math.min(1, s * 1.4), transform: `scale(${0.85 + 0.15 * s}) ${flo(fr, 77)}`, transformOrigin: '0% 100%'}}>
      <div style={{background: '#1E1713', border: '1.5px solid rgba(255,120,40,0.35)', borderRadius: '34px 34px 34px 8px', padding: '28px 38px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', maxWidth: 760}}>
        {fr < textAt ? (
          <div style={{display: 'flex', gap: 12, padding: '10px 4px'}}>
            {[0, 1, 2].map((k) => <div key={k} style={{width: 20, height: 20, borderRadius: 10, background: OR, opacity: 0.35 + 0.65 * Math.abs(Math.sin((fr + k * 4) / 6))}} />)}
          </div>
        ) : (
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: CREAM, lineHeight: 1.25}}>“Jhei, yo subo contenido… <span style={{color: OR}}>pero no me compran</span>”</div>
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
const Split: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const fr = useT();
  const a = interpolate(fr, [ws(391), ws(391) + 14], [0, 20], {...clamp, easing: ease});
  const b = interpolate(fr, [ws(398), ws(398) + 18], [0, 80], {...clamp, easing: ease});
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
/* Botón: siempre abajo y centrado */
const Cta: React.FC<{at: number; size?: number}> = ({at, size = 62}) => {
  const label = 'INSCRÍBETE HOY';
  const fr = useT(); const s = spr(fr, at, 12, 150);
  if (fr < at - 1) return null;
  const pulse = 1 + 0.02 * Math.sin((fr - at) / 5);
  const bob = Math.abs(Math.sin((fr - at) / 7)) * 10;
  return (
    <div style={{position: 'absolute', left: 960, top: 770, transform: `translateX(-50%) scale(${(0.7 + 0.3 * s) * pulse})`, opacity: Math.min(1, s * 1.4), textAlign: 'center', zIndex: 10}}>
      <div style={{background: OR, padding: '22px 50px', boxShadow: '0 22px 60px rgba(253,79,1,0.45)', fontFamily: OSW, fontWeight: 700, fontSize: size, color: DARKTXT, whiteSpace: 'nowrap'}}>{label}</div>
      <div style={{marginTop: 6, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: OR, transform: `translateY(${bob}px)`, letterSpacing: '0.3em'}}>⌄ ⌄ ⌄</div>
    </div>
  );
};
const Check: React.FC<{text: string; at: number; x: number; y: number}> = ({text, at, x, y}) => {
  const fr = useT(); const s = spr(fr, at, 15, 190);
  if (fr < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: 3, display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 40}px) ${flo(fr, y)}`}}>
      <div style={{width: 52, height: 52, borderRadius: 26, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 28, color: DARKTXT}}>✓</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: CREAM, textShadow: '0 3px 16px rgba(0,0,0,0.85)'}}>{text}</div>
    </div>
  );
};

const PAY: [string, number, number, number, number][] = [
  ['34', 0, 330, 250, 440], ['33', 450, 820, 250, 440], ['21', 900, 1300, 250, 400], ['36', 1350, 1680, 280, 380], ['45', 1800, 560, 480, 760],
  ['48', 2250, 1250, 460, 520], ['17', 2700, 1700, 430, 240], ['54', 3150, 180, 520, 220], ['24', 3600, 820, 720, 760], ['49', 4050, 1340, 720, 740],
  ['12', 4500, 980, 340, 480], ['42', 4950, 560, 840, 760], ['47', 5400, 1380, 850, 760],
];
const SALES = ['127,50', '89,97', '278,76', '275,44', '240,07', '151,60', '107,31', '127,65'];

/* ================= PLANOS (máximo 3 s cada uno) ================= */
const FREE = FREE_RAW as unknown as Record<string, [number, number]>;
type Mv = 'in' | 'out' | 'pl' | 'pr' | 'para' | 'glide';
type ShotDef = [number, string, Mv?, number?, number?, number?]; // [palabra de inicio, imagen, movimiento, foco x, foco y, zoom base]
const SH: ShotDef[] = [
  [0, 'h01_contraste', 'in', 40, 55, 1.03], [6, 'h01_contraste', 'in', 40, 60, 1.05],
  [9, 't1_talento', 'in', 62, 40, 1.04], [11, 't2_maestria', 'in', 60, 50, 1.04], [14, 'a02_nadie', 'in', 40, 50, 1.04], [18, 't3_noventas', 'in', 62, 60, 1.04],
  [21, 'a03_parati', 'in', 50, 45, 1.05],
  [26, 'a04_tiendas', 'pr', 50, 50, 1.08], [30, 'a04_tiendas', 'in', 22, 60, 1.3], [33, 'a04_tiendas', 'in', 62, 60, 1.3],
  [36, 'a05_mitad', 'pl', 50, 50, 1.08], [43, 'a05_mitad', 'in', 72, 70, 1.3],
  [52, 'a06_foco', 'in', 40, 50, 1.04], [60, 'a06_foco', 'in', 75, 65, 1.3],
  [62, 'a07_jhei', 'in', 40, 50, 1.04], [70, 'a07_jhei', 'in', 30, 35, 1.3],
  [72, 'a08_frustrado', 'in', 40, 50, 1.04], [80, 'n_ceroventas', 'in', 30, 50, 1.04], [84, 'a08_frustrado', 'in', 35, 40, 1.3],
  [88, 'a09_pieza', 'in', 40, 50, 1.04], [94, 'a09_pieza', 'in', 25, 40, 1.3],
  [98, 'a10_local', 'glide'],
  [113, 'a11_talento', 'in', 60, 50, 1.04], [117, 'a11_talento', 'in', 55, 40, 1.3],
  [122, 'a12_plano', 'pl', 50, 50, 1.08], [129, 'a12_plano', 'in', 50, 40, 1.3],
  [134, 'a13_cima', 'out', 50, 60, 1.04], [140, 'a13_cima', 'in', 50, 65, 1.3],
  [145, 'a12_plano', 'in', 20, 40, 1.2], [150, 'n_engranajes', 'in', 30, 50, 1.04],
  [155, 'TRIPTYCH'],
  [160, 'a14_viral', 'in', 40, 50, 1.04], [164, 'a14_viral', 'in', 30, 40, 1.3], [171, 'a46_mercado', 'in', 50, 60, 1.05],
  [174, 'a15_masgente', 'in', 50, 70, 1.05],
  [180, 'a16_comunidad', 'in', 40, 50, 1.04], [184, 'a16_comunidad', 'in', 80, 45, 1.3],
  [189, 'a17_desconfia', 'in', 35, 45, 1.04],
  [199, 'a18_trato', 'in', 35, 45, 1.04],
  [205, 'a19_vistas', 'in', 30, 45, 1.05], [208, 'a20_comentarios', 'in', 35, 45, 1.05], [211, 'a21_compartidos', 'pr', 50, 60, 1.08],
  [213, 'a22_conversacion', 'in', 30, 50, 1.05], [218, 'a23_cliente', 'in', 32, 50, 1.05],
  [220, 'a24_digital', 'in', 30, 50, 1.05], [224, 'a25_fisico', 'in', 30, 50, 1.05], [226, 'a26_servicio', 'in', 30, 50, 1.05],
  [229, 'a27_pagos', 'in', 50, 50, 1.04], [236, 'n_notifs', 'in', 30, 50, 1.04], [243, 'n_caja', 'in', 30, 55, 1.04], [248, 'a27_pagos', 'in', 50, 40, 1.3],
  [252, 'a28_escalera', 'pl', 60, 50, 1.08], [258, 'a28_escalera', 'in', 62, 50, 1.3], [266, 'n_dados', 'in', 30, 50, 1.04], [271, 'n_engranajes', 'in', 30, 50, 1.04],
  [276, 'a29_pregunta', 'in', 30, 45, 1.05],
  [280, 'a30_ia', 'in', 40, 45, 1.04], [283, 'n_dashboard', 'in', 35, 45, 1.04], [292, 'a30_ia', 'in', 45, 40, 1.3], [296, 'n_dashboard', 'in', 40, 40, 1.3],
  [300, 'a31_atraer', 'in', 35, 50, 1.05], [304, 'a32_confianza', 'in', 32, 45, 1.05],
  [306, 'a33_compra', 'in', 35, 55, 1.04], [311, 'a33_compra', 'in', 30, 50, 1.3], [316, 'a33_compra', 'out', 35, 55, 1.04],
  [322, 'a34_videollamada', 'in', 30, 45, 1.04], [327, 'a34_videollamada', 'in', 30, 35, 1.3],
  [334, 'e07_equipo', 'in', 50, 50, 1.04], [337, 'EXPERTS'],
  [352, 'a36_elegido', 'in', 40, 45, 1.05],
  [359, 'a37_podio', 'out', 70, 50, 1.04], [365, 'a37_podio', 'in', 75, 45, 1.3],
  [372, 'a38_puerta', 'in', 65, 50, 1.05], [377, 'a38_puerta', 'in', 65, 50, 1.3],
  [384, 'a39_robot', 'in', 30, 50, 1.04], [391, 'a39_robot', 'in', 20, 65, 1.3], [397, 'a39_robot', 'in', 40, 35, 1.25],
  [402, 'a40_sofa', 'in', 30, 50, 1.04], [409, 'a40_sofa', 'in', 35, 50, 1.3],
  [416, 'a41_reloj', 'in', 40, 50, 1.04], [421, 'a41_reloj', 'in', 55, 50, 1.3],
  [428, 'a42_cartera', 'in', 40, 50, 1.04], [433, 'a42_cartera', 'in', 80, 75, 1.3], [444, 'a42_cartera', 'in', 35, 30, 1.25],
  [448, 'a43_espera', 'in', 30, 50, 1.04], [455, 'a43_espera', 'in', 45, 40, 1.3],
  [463, 'a44_montana', 'in', 30, 50, 1.04], [469, 'a44_montana', 'in', 30, 30, 1.3], [475, 'a28_escalera', 'pl', 50, 50, 1.08],
  [480, 'o1_peluqueria', 'in', 30, 50, 1.04], [482, 'o2_taller', 'in', 30, 50, 1.04], [484, 'o3_finanzas', 'in', 30, 50, 1.04],
  [488, 'o4_tatuador', 'in', 30, 50, 1.04], [490, 'o5_ropa', 'in', 25, 50, 1.04], [494, 'o6_creador', 'in', 30, 50, 1.04], [498, 'a45_oficios', 'in', 50, 50, 1.04],
  [502, 'a46_mercado', 'in', 50, 60, 1.04], [509, 'a46_mercado', 'in', 50, 40, 1.3], [512, 'n_aplausos', 'in', 50, 60, 1.04],
  [517, 'a29_pregunta', 'in', 30, 45, 1.04], [521, 'a29_pregunta', 'in', 25, 35, 1.25],
  [524, 'a11_talento', 'in', 60, 50, 1.04], [531, 'a11_talento', 'in', 55, 40, 1.25], [536, 'a11_talento', 'out', 55, 45, 1.04],
  [542, 'a05_mitad', 'in', 50, 60, 1.04], [551, 'a05_mitad', 'in', 50, 70, 1.2], [557, 'a05_mitad', 'in', 62, 70, 1.3],
  [562, 'a38_puerta', 'in', 60, 50, 1.04], [568, 'a38_puerta', 'in', 70, 50, 1.25], [575, 'a28_escalera', 'in', 50, 50, 1.04], [582, 'a28_escalera', 'in', 60, 40, 1.25],
  [589, 'a13_cima', 'in', 50, 60, 1.04], [595, 'a13_cima', 'in', 50, 62, 1.3],
  [598, 'a35_clase', 'in', 30, 50, 1.04], [605, 'a35_clase', 'in', 30, 45, 1.08],
  [612, 'TRIPTYCH2'],
  [641, 'a49_honesto', 'in', 40, 50, 1.04], [647, 'a49_honesto', 'in', 50, 55, 1.25],
  [651, 'a42_cartera', 'in', 30, 50, 1.04], [658, 'a42_cartera', 'in', 30, 45, 1.2],
  [662, 'n_boton', 'in', 30, 50, 1.04], [668, 'n_boton', 'in', 35, 55, 1.25],
  [674, 'a06_foco', 'in', 40, 50, 1.04], [678, 'a06_foco', 'in', 30, 40, 1.3],
  [683, 'a50_ovacion', 'in', 35, 45, 1.04],
];
const GLIDE: Record<string, Fr[]> = {
  a10_local: [[102, 1.1, 40, 50], [105, 2.2, 20, 15], [107, 2.2, 10, 55], [109, 2.3, 40, 72]],
  a45_oficios: [[481, 2.0, 8, 28], [483, 2.0, 23, 45], [487, 1.9, 38, 55], [489, 2.0, 55, 40], [491, 1.9, 71, 55], [495, 2.0, 86, 35], [498, 1.0, 50, 50]],
};
/* Lado del texto de cada bloque: derecha, izquierda y centro se alternan */
type Side = 'R' | 'L' | 'C';
const SIDES: [number, Side][] = [
  [0, 'R'], [9, 'L'], [14, 'L'], [18, 'L'], [21, 'R'], [26, 'L'], [36, 'C'], [52, 'R'], [62, 'L'], [72, 'R'], [88, 'L'], [98, 'R'], [113, 'L'], [122, 'R'],
  [134, 'C'], [145, 'L'], [155, 'C'], [160, 'R'], [174, 'C'], [180, 'L'], [189, 'R'], [199, 'L'], [205, 'R'], [208, 'L'], [211, 'C'], [213, 'R'],
  [218, 'L'], [220, 'R'], [224, 'L'], [226, 'R'], [229, 'C'], [252, 'L'], [266, 'R'], [271, 'L'], [276, 'R'], [280, 'L'], [300, 'R'], [304, 'L'],
  [306, 'R'], [322, 'L'], [334, 'L'], [337, 'C'], [352, 'L'], [359, 'R'], [372, 'L'], [384, 'R'], [402, 'L'], [416, 'R'], [428, 'L'], [448, 'R'], [463, 'L'], [475, 'R'],
  [480, 'R'], [498, 'R'], [502, 'C'], [512, 'C'], [517, 'L'], [524, 'R'], [542, 'C'], [551, 'C'], [562, 'R'], [575, 'L'], [589, 'C'], [598, 'R'], [612, 'C'], [641, 'L'], [651, 'R'], [662, 'R'], [674, 'R'], [683, 'L'],
];
const sideAt = (w: number): Side => { let s: Side = 'R'; for (const [i, sd] of SIDES) if (w >= i) s = sd; return s; };
const startOf = (k: number) => (SH[k][0] === 0 ? 0 : ms(SH[k][0]) - 90);
const endOf = (k: number) => (k + 1 < SH.length ? startOf(k + 1) : DURATION / FPS * 1000);

/* Encuadre de un plano según el lado del texto: espejo y desplazamiento para dejar libre ese lado */
type Lay = {mirror: boolean; shift: number; x0: number; x1: number};
const NEED = 0.44;
const NOSHIFT = new Set(['t3_noventas']);
const layout = (img: string, side: Side, fixed: boolean): Lay => {
  const fr = FREE[img] ?? [0, 1];
  if (side === 'C') return {mirror: false, shift: 0, x0: 0.14, x1: 0.86};
  const [xl, xr] = fr;
  if (NOSHIFT.has(img) && side === 'L') return {mirror: false, shift: 0, x0: 0.03, x1: Math.max(xl, 0.34)};
  if (fixed) {
    return side === 'R' ? {mirror: false, shift: 0, x0: Math.max(0.5, Math.min(xr, 0.62)), x1: 0.96} : {mirror: false, shift: 0, x0: 0.04, x1: Math.min(0.5, Math.max(xl, 0.38))};
  }
  const wN = side === 'R' ? 1 - xr : xl; // ancho libre sin espejo
  const wM = side === 'R' ? xl : 1 - xr; // ancho libre con espejo
  const mirror = wM > wN + 0.02;
  const w = Math.max(wN, wM);
  const shift = Math.max(0, Math.min(0.3, NEED - w));
  const free = Math.min(0.48, w + shift);
  return side === 'R' ? {mirror, shift, x0: 1 - free, x1: 0.96} : {mirror, shift, x0: 0.04, x1: free};
};

/* Grupos de planos con la misma imagen: un solo movimiento de cámara continuo (sin brincos) */
const RUNS: number[][] = (() => {
  const out: number[][] = [];
  SH.forEach((sh, k) => {
    const prev = out[out.length - 1];
    if (prev && SH[prev[0]][1] === sh[1] && sh[2] !== 'glide' && sh[1] !== 'TRIPTYCH' && sh[1] !== 'TRIPTYCH2' && sh[1] !== 'EXPERTS') prev.push(k); else out.push([k]);
  });
  return out;
})();
const Run: React.FC<{ks: number[]}> = ({ks}) => {
  const fr = useT();
  const k0 = ks[0], kn = ks[ks.length - 1];
  const [w0, img, mv0 = 'in'] = SH[k0];
  const a = startOf(k0), b = endOf(kn);
  const A = f(a), B = f(b);
  if (fr < A || fr >= B + 5) return null;
  const fade = interpolate(fr, [B, B + 5], [1, 0], clamp);
  if (img === 'TRIPTYCH') return <AbsoluteFill style={{opacity: fade}}><Triptych a={a} /></AbsoluteFill>;
  if (img === 'TRIPTYCH2') return <AbsoluteFill style={{opacity: fade}}><Triptych a={a} v={2} /></AbsoluteFill>;
  if (img === 'EXPERTS') return <AbsoluteFill style={{opacity: fade}}><Experts a={a} /></AbsoluteFill>;
  if (mv0 === 'glide') return <AbsoluteFill style={{opacity: fade}}><Cut img={img} a={a} b={b} cuts={GLIDE[img]} glide /></AbsoluteFill>;
  const side = sideAt(w0);
  const L = layout(img, side, false);
  const sx = (side === 'R' ? -1 : 1) * L.shift * WIDTH;
  const ox = side === 'R' ? 100 : side === 'L' ? 0 : 50;
  // fotogramas clave de zoom y altura, con transición suave de 24 cuadros
  const keys = ks.map((k) => {
    const [, , , , fy = 50, z = 1.04] = SH[k];
    return {at: f(startOf(k)), s: side === 'C' ? Math.max(z, 1.28) : z, y: side === 'C' ? 0 : fy};
  });
  let sc = keys[0].s, oy = keys[0].y;
  for (let n = 1; n < keys.length; n++) {
    const p = interpolate(fr, [keys[n].at - 6, keys[n].at + 24], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    sc += (keys[n].s - keys[n - 1].s) * p; oy += (keys[n].y - keys[n - 1].y) * p;
  }
  const t = interpolate(fr, [A, B], [0, 1], clamp);
  const drift = mv0 === 'out' ? (1 - t) * 0.06 : t * 0.06;
  const br = 0.012 * Math.sin((fr - A) / 24);
  const px = mv0 === 'pl' ? (0.5 - t) * 70 : mv0 === 'pr' ? (t - 0.5) * 70 : 0;
  return (
    <AbsoluteFill style={{opacity: fade, background: BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${sx}px) scaleX(${L.mirror ? -1 : 1})`}}>
        <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
          <AbsoluteFill style={{transform: `translateX(${px}px) scale(${sc + drift + br})`, transformOrigin: `${L.mirror ? 100 - ox : ox}% ${oy + 1.5 * Math.cos(fr / 120)}%`}}>
            <Img src={staticFile(`sil2/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </AbsoluteFill>
          <Haze />
        </AbsoluteFill>
      </AbsoluteFill>
      {L.shift > 0 && (
        <AbsoluteFill style={{background: side === 'R'
          ? `linear-gradient(270deg, ${BG} 0%, ${BG} ${L.shift * 100}%, rgba(15,9,7,0) ${L.shift * 100 + 14}%)`
          : `linear-gradient(90deg, ${BG} 0%, ${BG} ${L.shift * 100}%, rgba(15,9,7,0) ${L.shift * 100 + 14}%)`}} />
      )}
    </AbsoluteFill>
  );
};

/* Equipo de expertos: un personaje por especialidad, entran uno tras otro */
function Experts({a}: {a: number}) {
  const fr = useT(); const A = f(a);
  const items: [string, string, number][] = [['e01_estrategia', 'ESTRATEGIA', 337], ['e02_marca', 'MARCA PERSONAL', 339], ['e03_copy', 'COPY', 342],
    ['e04_diseno', 'DISEÑO DE PRODUCTOS', 344], ['e05_ventas', 'VENTAS', 348], ['e06_negocios', 'NEGOCIOS', 351]];
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: 'radial-gradient(60% 70% at 50% 55%, rgba(253,79,1,0.2), rgba(0,0,0,0) 70%)'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22}}>
        <MaxW.Provider value={1500}><TSer t="un equipo de expertos en" at={A} size={50} color={CREAM} /></MaxW.Provider>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 520px)', gap: 26}}>
          {items.map(([img, label, w], k) => {
            const s = spr(fr, ws(w) - 2, 15, 150);
            const z = 1.12 + 0.03 * Math.sin((fr - A + k * 17) / 26);
            return (
              <div key={k} style={{position: 'relative', width: 520, height: 330, borderRadius: 16, overflow: 'hidden', border: '2px solid rgba(253,79,1,0.45)', background: '#140d0a',
                boxShadow: '0 26px 60px rgba(0,0,0,0.6)', opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 60}px) scale(${0.88 + 0.12 * s}) ${flo(fr, k * 33)}`}}>
                <Img src={staticFile(`sil2/${img}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.85) 100%)'}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, display: 'flex', justifyContent: 'center'}}>
                  <div style={{background: k === 5 ? OR : 'rgba(20,14,11,0.92)', border: k === 5 ? 'none' : `1.5px solid ${OR}`, padding: '6px 16px', fontFamily: OSW, fontWeight: 700,
                    fontSize: Math.min(40, 460 / (label.length * 0.52)), color: k === 5 ? DARKTXT : CREAM, whiteSpace: 'nowrap'}}>{label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ================= TEXTOS: bloques centrados verticalmente ================= */
const MaxW = React.createContext(820);
const regionFor = (i: number, j: number): [number, number] => {
  const side = sideAt(i);
  let x0 = side === 'R' ? 0.5 : 0.04, x1 = side === 'L' ? 0.5 : 0.96;
  if (side === 'C') return [0.14, 0.86];
  for (let k = 0; k < SH.length; k++) {
    const s0 = SH[k][0], s1 = k + 1 < SH.length ? SH[k + 1][0] : 99999;
    if (s1 <= i || s0 >= j) continue;
    const img = SH[k][1];
    if (img === 'TRIPTYCH' || img === 'TRIPTYCH2' || img === 'EXPERTS') continue;
    const L = layout(img, side, SH[k][2] === 'glide');
    x0 = Math.max(x0, L.x0); x1 = Math.min(x1, L.x1);
  }
  return [x0, x1];
};
const Beat: React.FC<{i: number; j: number | 'end'; shade?: boolean; children: React.ReactNode}> = ({i, j, shade = true, children}) => {
  const fr = useT();
  const jj = j === 'end' ? 99999 : j;
  const A = i === 0 ? 0 : ws(i) - 3, B = j === 'end' ? DURATION : ws(j) - 3;
  if (fr < A || fr >= B) return null;
  const side = sideAt(i);
  const [x0, x1] = regionFor(i, jj);
  const out = interpolate(fr, [B - 4, B], [1, 0], clamp);
  const w = (x1 - x0) * WIDTH;
  return (
    <AbsoluteFill style={{opacity: out}}>
      {shade && <AbsoluteFill style={{background: side === 'C' ? 'radial-gradient(55% 45% at 50% 50%, rgba(0,0,0,0.6), rgba(0,0,0,0) 75%)'
        : `linear-gradient(${side === 'R' ? 270 : 90}deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.35) 34%, rgba(0,0,0,0) 56%)`}} />}
      <div style={{position: 'absolute', left: x0 * WIDTH, width: w, top: 0, height: HEIGHT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, zIndex: 3}}>
        <MaxW.Provider value={w - 50}>{children}</MaxW.Provider>
      </div>
    </AbsoluteFill>
  );
};
const fit = (size: number, text: string, k: number, maxW: number, pad = 0) => Math.min(size, (maxW - pad) / (Math.max(1, text.length) * k));
const vis = (fr: number, at: number) => (fr < at - 1 ? 0 : 1);
const TBig: React.FC<{t: string; at: number; size?: number; color?: string; strikeAt?: number}> = ({t, at, size = 150, color = CREAM, strikeAt}) => {
  const fr = useT(); const mw = React.useContext(MaxW);
  size = fit(size, t, 0.5, mw);
  const st = strikeAt !== undefined ? interpolate(fr, [strikeAt, strikeAt + 8], [0, 1], {...clamp, easing: ease}) : 0;
  const st2 = strikeAt !== undefined ? interpolate(fr, [strikeAt + 5, strikeAt + 13], [0, 1], {...clamp, easing: ease}) : 0;
  const words = t.split(' ');
  return (
    <div style={{position: 'relative', whiteSpace: 'nowrap', opacity: vis(fr, at), transform: flo(fr, at)}}>
      <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 0.98, color, textTransform: 'uppercase', opacity: strikeAt !== undefined && st > 0.5 ? 0.5 : 1, textShadow: '0 6px 30px rgba(0,0,0,0.6)'}}>
        {words.map((w, k) => {
          const p = appear(fr, at + k * 3, 10);
          return <span key={k} style={{display: 'inline-block', marginRight: k < words.length - 1 ? size * 0.22 : 0, clipPath: `inset(${(1 - p) * 120 - 20}% -5% -10% -5%)`, transform: `translateY(${(1 - p) * size * 0.25}px)`}}>{w}</span>;
        })}
      </div>
      {strikeAt !== undefined && (
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="-2" y1="38" x2={-2 + 104 * st} y2={38 + 30 * st} stroke={OR} vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
          <line x1="-2" y1="68" x2={-2 + 104 * st2} y2={68 - 34 * st2} stroke={OR} vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.05}} />
        </svg>
      )}
    </div>
  );
};
const TSer: React.FC<{t: string; at: number; size?: number; color?: string}> = ({t, at, size = 56, color = OR}) => {
  const fr = useT(); const mw = React.useContext(MaxW); const words = t.split(' ');
  size = fit(size, t, 0.43, mw);
  return (
    <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.8)', transform: flo(fr, at + 30)}}>
      {words.map((w, k) => {
        const p = fr < at - 1 ? 0 : appear(fr, at + k * 2, 9);
        return <span key={k} style={{display: 'inline-block', marginRight: k < words.length - 1 ? size * 0.25 : 0, opacity: p, filter: `blur(${(1 - p) * 5}px)`, transform: `translateY(${(1 - p) * 16}px)`}}>{w}</span>;
      })}
    </div>
  );
};
const TLab: React.FC<{t: string; at: number; size?: number; bg?: string; color?: string}> = ({t, at, size = 90, bg = OR, color = DARKTXT}) => {
  const fr = useT(); const mw = React.useContext(MaxW);
  size = Math.min(size, (mw) / (t.length * 0.5 + 0.5));
  const s = fr < at - 1 ? 0 : spr(fr, at, 11, 220);
  return (
    <div style={{transform: `scale(${0.6 + 0.4 * s}) ${flo(fr, at + 60)}`, opacity: Math.min(1, s * 2)}}>
      <div style={{background: bg, padding: `${size * 0.08}px ${size * 0.22}px ${size * 0.1}px`, boxShadow: '0 14px 40px rgba(0,0,0,0.5)',
        fontFamily: OSW, fontWeight: 700, fontSize: size, color, textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'nowrap'}}><span style={{opacity: appear(fr, at + 1, 6)}}>{t}</span></div>
    </div>
  );
};
const TSm: React.FC<{t: string; at: number; size?: number; color?: string; weight?: number}> = ({t, at, size = 34, color = CREAM, weight = 700}) => {
  const fr = useT(); const mw = React.useContext(MaxW); size = fit(size, t, 0.6, mw);
  const p = fr < at - 1 ? 0 : appear(fr, at, 10);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 12}px) ${flo(fr, at + 90)}`, fontFamily: SANS, fontWeight: weight, fontSize: size, color, letterSpacing: '0.02em', whiteSpace: 'nowrap', textShadow: '0 3px 16px rgba(0,0,0,0.85)'}}>{t}</div>;
};
const TCount: React.FC<{to: number; at: number; size?: number; pre?: string; color?: string}> = ({to, at, size = 220, pre = '', color = OR}) => {
  const fr = useT(); const mw = React.useContext(MaxW);
  size = fit(size, pre + to.toLocaleString('es-CO'), 0.52, mw);
  const p = interpolate(fr, [at, at + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}); const s = fr < at - 1 ? 0 : spr(fr, at, 13, 150);
  return <div style={{transform: `scale(${0.75 + 0.25 * s}) ${flo(fr, at)}`, opacity: Math.min(1, s * 1.4), fontFamily: ANTON, fontSize: size, color, lineHeight: 0.95, whiteSpace: 'nowrap', textShadow: '0 8px 40px rgba(0,0,0,0.5)'}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}</div>;
};
/* Título de sección: número gigante con contorno, título grande y subtítulo con línea */
const TSection: React.FC<{n: string; title: string; sub?: string; at: number}> = ({n, title, sub, at}) => {
  const fr = useT(); const mw = React.useContext(MaxW);
  const tsize = fit(120, title, 0.5, mw - 280);
  const sn = fr < at - 1 ? 0 : spr(fr, at, 13, 140);
  const bar = interpolate(fr, [at + 3, at + 14], [0, 1], {...clamp, easing: ease});
  const words = title.split(' ');
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, transform: flo(fr, at)}}>
      <div style={{fontFamily: ANTON, fontSize: 170, lineHeight: 0.9, color: OR, opacity: Math.min(1, sn * 1.4), transform: `translateY(${(1 - sn) * 40}px) scale(${0.8 + 0.2 * sn})`,
        textShadow: '0 10px 40px rgba(253,79,1,0.35)'}}>{n}</div>
      <div style={{width: 8, height: 200 * bar, background: OR, borderRadius: 4, boxShadow: `0 0 18px ${OR}`}} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        <div style={{fontFamily: ANTON, fontSize: tsize, lineHeight: 0.98, color: CREAM, textTransform: 'uppercase', whiteSpace: 'nowrap', textShadow: '0 8px 40px rgba(0,0,0,0.7)'}}>
          {words.map((w, k) => {
            const p = appear(fr, at + 5 + k * 3, 10);
            return <span key={k} style={{display: 'inline-block', marginRight: k < words.length - 1 ? tsize * 0.22 : 0, clipPath: `inset(${(1 - p) * 120 - 20}% -5% -10% -5%)`, transform: `translateY(${(1 - p) * tsize * 0.25}px)`}}>{w}</span>;
          })}
        </div>
        {sub && <div style={{marginTop: 10}}><MaxW.Provider value={mw - 280}><TSer t={sub} at={at + 14} size={46} /></MaxW.Provider></div>}
      </div>
    </div>
  );
};
const TCheck: React.FC<{t: string; at: number; size?: number}> = ({t, at, size = 36}) => {
  const fr = useT(); const s = fr < at - 1 ? 0 : spr(fr, at, 15, 190);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 40}px) ${flo(fr, at)}`}}>
      <div style={{width: size * 1.4, height: size * 1.4, borderRadius: size * 0.7, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: size * 0.72, color: DARKTXT}}>✓</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: size, color: CREAM, textShadow: '0 3px 16px rgba(0,0,0,0.85)', whiteSpace: 'nowrap'}}>{t}</div>
    </div>
  );
};
const TChips: React.FC<{items: [string, number][]; size?: number}> = ({items, size = 30}) => {
  const fr = useT(); const mw = React.useContext(MaxW); const w = Math.min(380, (mw - 22) / 2);
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(2, ${w}px)`, gap: 20}}>
      {items.map(([t, at], k) => {
        const s = fr < at - 1 ? 0 : spr(fr, at, 13, 200);
        return <div key={k} style={{padding: '14px 12px', background: k === items.length - 1 ? OR : CARD, borderRadius: 14, border: '1.5px solid rgba(255,120,40,0.3)', textAlign: 'center',
          fontFamily: OSW, fontWeight: 700, fontSize: Math.min(size, (w - 24) / (t.length * 0.52)), color: k === items.length - 1 ? DARKTXT : CREAM, textTransform: 'uppercase', opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s}) ${flo(fr, at)}`, whiteSpace: 'nowrap'}}>{t}</div>;
      })}
    </div>
  );
};
const TBubble: React.FC<{at: number; textAt: number}> = ({at, textAt}) => {
  const fr = useT(); const mw = React.useContext(MaxW); const s = fr < at - 1 ? 0 : spr(fr, at, 14, 170);
  return (
    <div style={{opacity: Math.min(1, s * 1.4), transform: `scale(${0.85 + 0.15 * s}) ${flo(fr, 77)}`}}>
      <div style={{background: '#1E1713', border: '1.5px solid rgba(255,120,40,0.35)', borderRadius: '34px 34px 34px 8px', padding: '24px 32px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', maxWidth: Math.min(720, mw)}}>
        {fr < textAt ? (
          <div style={{display: 'flex', gap: 12, padding: '10px 4px'}}>
            {[0, 1, 2].map((k) => <div key={k} style={{width: 20, height: 20, borderRadius: 10, background: OR, opacity: 0.35 + 0.65 * Math.abs(Math.sin((fr + k * 4) / 6))}} />)}
          </div>
        ) : (
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: CREAM, lineHeight: 1.25}}>“Jhei, yo subo contenido… <span style={{color: OR}}>pero no me compran</span>”</div>
        )}
      </div>
    </div>
  );
};
const TSplit: React.FC = () => {
  const fr = useT(); const mw = React.useContext(MaxW); const w = Math.min(700, mw);
  const a = interpolate(fr, [ws(391), ws(391) + 14], [0, 20], {...clamp, easing: ease});
  const b = interpolate(fr, [ws(398), ws(398) + 18], [0, 80], {...clamp, easing: ease});
  return (
    <div style={{width: w, transform: flo(fr, 5)}}>
      <div style={{display: 'flex', height: 86, borderRadius: 12, overflow: 'hidden', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,120,40,0.3)'}}>
        <div style={{width: `${a}%`, background: OR}} /><div style={{width: `${b}%`, background: CREAM}} />
      </div>
      <div style={{display: 'flex', marginTop: 14}}>
        <div style={{width: '30%', opacity: a / 20}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 38, color: OR}}>tú</span><br /><span style={{fontFamily: ANTON, fontSize: 84, color: OR}}>20%</span></div>
        <div style={{flex: 1, textAlign: 'right', opacity: b / 80}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 30, color: CREAM}}>la inteligencia artificial</span><br /><span style={{fontFamily: ANTON, fontSize: 84, color: CREAM}}>80%</span></div>
      </div>
    </div>
  );
};
/* Palabra clave en los acercamientos (centrada verticalmente, en el lado libre) */
function Kw({text, at, until, x = 1400}: {text: string; at: number; until: number; x?: number}) {
  const fr = useT(); if (fr < at || fr >= until) return null;
  const s = spr(fr, at, 10, 260);
  const size = Math.min(110, 820 / (text.length * 0.5 + 0.5));
  return (
    <div style={{position: 'absolute', left: x, top: 540, zIndex: 5, transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * s})`}}>
      <div style={{background: OR, padding: '10px 34px 14px', fontFamily: OSW, fontWeight: 700, fontSize: size, color: DARKTXT, whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>{text}</div>
    </div>
  );
}

export const Reel: React.FC = () => {
  const muteVoice = !!(getInputProps() as any).muteVoice;
  return (
    <AbsoluteFill style={{background: BG}}>
      {RUNS.map((ks) => <Run key={ks[0]} ks={ks} />)}

      <Beat i={0} j={9}><TSer t="hay personas que saben" at={0} size={56} color={CREAM} /><TBig t="LA MITAD" at={ws(2)} size={160} /><TSer t="de lo que tú sabes" at={ws(3)} size={56} /><TLab t="Y VENDEN EL DOBLE" at={ws(6)} size={84} /></Beat>
      <Beat i={9} j={14}><TSer t="si tienes un" at={ws(9)} size={66} color={CREAM} /><TBig t="TALENTO" at={ws(10)} size={180} /><TSer t="si sabes hacer algo muy bien" at={ws(11)} size={50} /></Beat>
      <Beat i={14} j={18}><TSer t="y todavía no logras que" at={ws(14)} size={56} color={CREAM} /><TLab t="TE CONOZCAN" at={ws(17)} size={110} /></Beat>
      <Beat i={18} j={21}><TSer t="o te conocen, pero" at={ws(18)} size={54} color={CREAM} /><TBig t="NO TE COMPRAN" at={ws(19)} size={120} /></Beat>
      <Beat i={21} j={26}><TSer t="este video es" at={ws(21)} size={76} color={CREAM} /><TLab t="PARA TI" at={ws(24)} size={150} /></Beat>
      <Beat i={26} j={36}><TSer t="hoy no gana" at={ws(27)} color={CREAM} /><TBig t="EL MEJOR" at={ws(30)} size={150} strikeAt={ws(31) + 2} /><TLab t="GANA EL MÁS CONOCIDO" at={ws(33)} size={80} /></Beat>
      <Beat i={36} j={52}><TSer t="probablemente eres mejor que" at={ws(37)} color={CREAM} /><TLab t="LA MITAD" at={ws(43)} size={120} /></Beat>
      <Beat i={52} j={62}><TSer t="la diferencia" at={ws(52)} /><TBig t="ELLOS SE DEJARON VER" at={ws(56)} size={92} /><TLab t="TÚ NO." at={ws(60)} size={120} bg={CREAM} /></Beat>
      <Beat i={62} j={72}><TSer t="soy" at={ws(62)} size={66} /><TBig t="JHEI TRUJILLO" at={ws(63)} size={130} /><TSm t="He trabajado con más de" at={ws(65)} /><TCount to={700} at={ws(70)} pre="+" size={200} /><TLab t="EMPRESARIOS" at={ws(71)} size={70} bg={CREAM} /></Beat>
      <Beat i={72} j={88}><TSer t="casi todos llegan con la misma frase" at={ws(73)} size={44} color={CREAM} /><TBubble at={ws(80)} textAt={ws(81)} /></Beat>
      <Beat i={88} j={98}><TSer t="subir contenido es solo" at={ws(91)} color={CREAM} /><TLab t="UNA PARTE" at={ws(96)} size={120} /></Beat>
      <Beat i={98} j={105}><TSer t="es como abrir un" at={ws(98)} size={50} color={CREAM} /><TBig t="LOCAL" at={ws(102)} size={170} /></Beat>
      <Kw text="SIN LETRERO" at={ws(105)} until={ws(107)} />
      <Kw text="SIN VITRINA" at={ws(107)} until={ws(109)} />
      <Kw text="SIN CAJA" at={ws(109)} until={ws(113) - 3} />
      <Beat i={113} j={122}><TSer t="el problema no es" at={ws(113)} color={CREAM} /><TBig t="TU TALENTO" at={ws(117)} size={120} strikeAt={ws(119)} /><TSer t="tampoco" at={ws(119)} /><TBig t="TU PRODUCTO" at={ws(120)} size={120} strikeAt={ws(121) + 6} /></Beat>
      <Beat i={122} j={134}><TSer t="el problema es que no tienes una" at={ws(122)} size={42} color={CREAM} /><TBig t="ESTRATEGIA" at={ws(129)} size={130} /><TSer t="no tienes un" at={ws(130)} /><TLab t="SISTEMA" at={ws(133)} size={120} /></Beat>
      {/* Único texto arriba: el nombre del programa */}
      <Scene a={ms(134) - 90} b={ms(145) - 90}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 55%)'}} />
        <Small text="ESTO ES EXACTAMENTE LO QUE CONSTRUIMOS EN" at={ws(134)} x={960} y={80} size={30} color={OR} weight={800} />
        <Big text="MONETIZA" at={ws(142)} x={960} y={115} size={200} />
        <Ser text="tu talento" at={ws(142) + 6} x={960} y={300} size={110} />
      </Scene>
      <Beat i={145} j={155}><TSer t="es el mismo sistema" at={ws(145)} size={58} color={CREAM} /><TSer t="que usamos en nuestra" at={ws(149)} size={50} /><TLab t="PROPIA COMPAÑÍA" at={ws(152)} size={84} /></Beat>

      <Beat i={160} j={169}><TSection n="01" title="VIRALIDAD" sub="cómo te descubren" at={ws(160)} /></Beat>
      <Beat i={169} j={174}><TSer t="frente a" at={ws(169)} size={50} color={CREAM} /><TLab t="LAS PERSONAS CORRECTAS" at={ws(171)} size={66} /></Beat>
      <Beat i={174} j={180}><TBig t="NO SOLO MÁS PERSONAS" at={ws(174)} size={110} strikeAt={ws(178) + 4} /></Beat>
      <Beat i={180} j={189}><TSection n="02" title="COMUNIDAD" sub="cómo te conocen y confían en ti" at={ws(180)} /></Beat>
      <Beat i={189} j={199}><TSer t="porque nadie le compra a" at={ws(189)} color={CREAM} /><TBig t="ALGUIEN QUE" at={ws(194)} size={130} /><TLab t="ACABA DE CONOCER" at={ws(196)} size={84} /></Beat>
      <Beat i={199} j={205}><TSection n="03" title="VENTAS" sub="cómo te compran" at={ws(199)} /></Beat>
      <Beat i={205} j={208}><TSer t="convertimos" at={ws(205)} color={CREAM} /><TLab t="LAS VISTAS" at={ws(207)} size={120} /></Beat>
      <Beat i={208} j={211}><TSer t="los" at={ws(208)} color={CREAM} /><TLab t="COMENTARIOS" at={ws(209)} size={110} /></Beat>
      <Beat i={211} j={213}><TSer t="y los" at={ws(211)} color={CREAM} /><TLab t="COMPARTIDOS" at={ws(212)} size={110} /></Beat>
      <Beat i={213} j={218}><TSer t="en" at={ws(213)} color={CREAM} /><TLab t="CONVERSACIONES" at={ws(214)} size={100} /></Beat>
      <Beat i={218} j={220}><TSer t="y esas conversaciones en" at={ws(216)} size={46} color={CREAM} /><TLab t="CLIENTES" at={ws(219)} size={130} /></Beat>
      <Beat i={220} j={224}><TSer t="vendas un producto" at={ws(220)} color={CREAM} /><TLab t="DIGITAL" at={ws(223)} size={140} /></Beat>
      <Beat i={224} j={226}><TLab t="FÍSICO" at={ws(225)} size={140} bg={CREAM} /></Beat>
      <Beat i={226} j={229}><TSer t="o un" at={ws(226)} color={CREAM} /><TLab t="SERVICIO" at={ws(228)} size={140} /></Beat>

      {/* Números reales: collage sobre los planos */}
      <Scene a={ms(229) - 90} b={ms(252) - 90}>
        <AbsoluteFill style={{background: 'rgba(10,6,5,0.45)'}} />
        <Beat i={229} j={238}><TSer t="lo que estás viendo en pantalla son" at={ws(229)} color={CREAM} /><TLab t="NÚMEROS REALES" at={ws(236)} size={110} /></Beat>
        {PAY.map(([s, d, x, y, w], k) => <Shot key={k} src={s} at={f(ms(238) + d * 0.85)} x={x} y={y} w={w} rot={(k % 2 ? 1 : -1) * (1 + (k % 3))} z={k + 2} />)}
      </Scene>
      <Scene a={ms(250) - 300} b={ms(252) - 90}>
        <AbsoluteFill style={{background: 'rgba(7,5,5,0.75)'}} />
        {SALES.map((a, k) => <Sale key={k} amt={a} at={f(ms(250) - 300) + k * 4} x={650} y={130 + k * 104} />)}
      </Scene>
      <Beat i={252} j={266}><TSer t="no te los muestro" at={ws(252)} size={50} /><TSer t="para impresionarte" at={ws(256)} size={50} /><TSer t="cuando hay un sistema," at={ws(262)} size={46} color={CREAM} /><TSer t="vender deja de ser" at={ws(266) - 12} size={46} color={CREAM} /></Beat>
      <Beat i={266} j={271}><TBig t="SUERTE" at={ws(270)} size={220} strikeAt={ws(271)} /></Beat>
      <Beat i={271} j={276}><TSer t="y se vuelve un" at={ws(271)} color={CREAM} /><TLab t="PROCESO" at={ws(275)} size={150} /></Beat>
      <Beat i={276} j={280}><TSer t="¿cómo lo" at={ws(277)} size={100} color={CREAM} /><TLab t="HACEMOS?" at={ws(279)} size={140} /></Beat>
      <Beat i={280} j={288}><TSection n="01" title="NUESTRO SISTEMA" sub="con inteligencia artificial" at={ws(280)} /></Beat>
      <Beat i={288} j={300}><TSer t="predice qué va a funcionar" at={ws(288)} size={52} color={CREAM} /><TLab t="CON TUS CLIENTES" at={ws(293)} size={86} /><TSm t="antes de que publiques" at={ws(296)} size={40} /></Beat>
      <Beat i={300} j={304}><TLab t="ATRAES MÁS RÁPIDO" at={ws(301)} size={96} /></Beat>
      <Beat i={304} j={306}><TLab t="GENERAS CONFIANZA" at={ws(304)} size={96} bg={CREAM} /></Beat>
      <Beat i={306} j={322}><TSer t="conviertes una comunidad" at={ws(306)} size={46} color={CREAM} /><TSer t="que confía en ti" at={ws(311)} size={46} color={CREAM} /><TSer t="en una" at={ws(316)} /><TLab t="COMUNIDAD QUE COMPRA" at={ws(318)} size={74} /></Beat>
      <Beat i={322} j={334}><TSection n="02" title="NO LO HACES SOLO" sub="tenemos clases en vivo" at={ws(322)} /></Beat>
      <Beat i={334} j={337}><TSer t="con un equipo de" at={ws(334)} color={CREAM} /><TBig t="EXPERTOS" at={ws(335)} size={170} color={OR} /></Beat>
      <Beat i={352} j={359}><TSection n="03" title="EN VIVO" sub="en esas clases elegimos personas" at={ws(352)} /></Beat>
      <Beat i={359} j={372}><TSer t="construimos su estrategia" at={ws(359)} size={50} color={CREAM} /><TLab t="CON SU NEGOCIO REAL" at={ws(365)} size={70} /><TBig t="FRENTE A TODOS" at={ws(369)} size={100} /></Beat>
      <Beat i={372} j={384}><TSer t="pero quiero ser muy claro" at={ws(372)} /><TBig t="ESTO NO ES PARA" at={ws(377)} size={110} /><TLab t="TODO EL MUNDO" at={ws(381)} size={100} bg={CREAM} /></Beat>
      <Beat i={384} j={402}><TSer t="usamos inteligencia artificial" at={ws(384)} size={52} color={CREAM} /><TSm t="pero te pedimos" at={ws(387)} /><TSplit /></Beat>
      {([[402, 416, 'Si crees que la inteligencia artificial', 'LO HACE TODO', 412], [416, 428, 'Si esperas resultados', 'DE UN DÍA PARA OTRO', 424],
        [428, 448, 'Si no estás dispuesto a', 'INVERTIR EN HERRAMIENTAS', 444], [448, 463, 'Si crees que nosotros', 'HAREMOS TODO POR TI', 459]] as [number, number, string, string, number][]).map(([a2, b2, top, big, no]) => (
        <Beat key={a2} i={a2} j={b2}><TSer t={top} at={ws(a2)} color={CREAM} /><TBig t={big} at={ws(a2) + 8} size={110} strikeAt={ws(no)} /><TLab t="NO ES PARA TI" at={ws(no)} size={86} bg={RED} color="#fff" /></Beat>
      ))}
      <Beat i={463} j={475}><TSer t="esto es para personas que tienen" at={ws(463)} size={48} color={CREAM} /><TLab t="UN TALENTO" at={ws(469)} size={80} /><TLab t="UN PRODUCTO" at={ws(471)} size={80} bg={CREAM} /><TLab t="UN SERVICIO" at={ws(473)} size={80} /></Beat>
      <Beat i={475} j={480}><TSer t="y quieren que su" at={ws(475)} size={60} color={CREAM} /><TBig t="NEGOCIO CREZCA" at={ws(477)} size={130} /></Beat>
      <Kw text="PELUQUERÍA" at={ws(481)} until={ws(483)} />
      <Kw text="TALLER" at={ws(483)} until={ws(487)} />
      <Kw text="FINANZAS" at={ws(487)} until={ws(489)} />
      <Kw text="TATUADOR" at={ws(489)} until={ws(491)} />
      <Kw text="MARCA DE ROPA" at={ws(491)} until={ws(495)} />
      <Kw text="CREADOR DE CONTENIDO" at={ws(495)} until={ws(498)} />
      <Beat i={498} j={502}><TSer t="no importa la" at={ws(498)} size={66} color={CREAM} /><TLab t="INDUSTRIA" at={ws(500)} size={120} /></Beat>
      <Beat i={502} j={512}><TSer t="si tienes algo que la gente" at={ws(502)} size={52} color={CREAM} /><TSer t="quiere aprender o comprarte" at={ws(507)} size={52} color={CREAM} /></Beat>
      <Beat i={512} j={517}><TBig t="HAY UN MERCADO" at={ws(512)} size={130} /><TLab t="ESPERANDO CONOCERTE" at={ws(515)} size={76} /></Beat>
      <Beat i={517} j={524}><TSer t="te lo voy a decir" at={ws(518)} size={64} color={CREAM} /><TBig t="CLARO" at={ws(522)} size={190} /></Beat>
      <Beat i={524} j={542}><TSer t="no basta con" at={ws(524)} size={60} color={CREAM} /><TBig t="TENER TALENTO" at={ws(526)} size={104} /><TBig t="SABER HACER ALGO" at={ws(531)} size={104} /><TBig t="SER BUEN VENDEDOR" at={ws(537)} size={104} color={OR} /></Beat>
      <Beat i={542} j={551}><TSer t="si no tienes una" at={ws(542)} size={64} color={CREAM} /><TLab t="ESTRATEGIA" at={ws(546)} size={120} /></Beat>
      <Beat i={551} j={562}><TSer t="siempre habrá alguien que sabe" at={ws(547)} size={50} color={CREAM} /><TBig t="MENOS QUE TÚ" at={ws(554)} size={130} /><TLab t="Y VENDE MÁS QUE TÚ" at={ws(557)} size={80} /></Beat>
      <Beat i={562} j={575}><TSer t="pero si llegaste hasta aquí" at={ws(562)} size={54} color={CREAM} /><TBig t="Y TE VISTE" at={ws(567)} size={150} /><TSer t="en todo lo que hablamos" at={ws(570)} size={50} /></Beat>
      <Beat i={575} j={589}><TSer t="si tienes" at={ws(575)} size={58} color={CREAM} /><TCheck t="El talento" at={ws(577)} size={64} /><TCheck t="Las ganas" at={ws(579)} size={64} /><TCheck t="Pones tu 20%" at={ws(586)} size={64} /></Beat>
      <Beat i={589} j={598}><TSer t="puedes crecer tu negocio con" at={ws(589)} size={58} color={CREAM} /><TBig t="MONETIZA TU TALENTO" at={ws(595)} size={130} color={OR} /></Beat>
      <Beat i={598} j={612}><TSer t="no lo vas a hacer" at={ws(598)} size={62} color={CREAM} /><TBig t="SOLO" at={ws(603)} size={170} strikeAt={ws(605)} /><TLab t="TE ACOMPAÑAMOS PASO A PASO" at={ws(606)} size={70} /></Beat>
      <Beat i={641} j={651}><TSer t="una mentoría privada cuesta" at={ws(641)} size={56} color={CREAM} /><TBig t="MILES DE DÓLARES" at={ws(648)} size={120} strikeAt={ws(651) + 6} /></Beat>
      <Beat i={651} j={662}><TSer t="Monetiza tu Talento es una" at={ws(651)} size={54} color={CREAM} /><TLab t="MEMBRESÍA" at={ws(655)} size={84} /><TCount to={49} at={ws(658)} pre="$" size={280} /><TSm t="USD AL MES" at={ws(660)} size={52} weight={900} /></Beat>
      <Beat i={662} j={671}><TSer t="toca el botón" at={ws(662)} size={66} color={CREAM} /><TSm t="debajo de este video" at={ws(665)} size={44} /></Beat>
      <Scene a={ms(671) - 90} b={ms(674) - 90}><Cta at={ws(671)} /></Scene>
      <Beat i={674} j={683}><TSer t="hoy no gana" at={ws(674)} size={60} /><TBig t="EL MEJOR" at={ws(677)} size={170} strikeAt={ws(678)} /><TLab t="GANA EL MÁS CONOCIDO" at={ws(679)} size={70} /></Beat>
      <Beat i={683} j="end"><TSer t="haz que te" at={ws(683)} size={80} color={CREAM} /><TBig t="CONOZCAN" at={ws(686)} size={190} color={OR} /></Beat>
      <Scene a={ms(686) + 300} b={DURATION / FPS * 1000 + 2000}><Cta at={ws(686) + 18} /></Scene>

      <Audio src={staticFile('vo.wav')} volume={muteVoice ? 0 : 1} />
      <Audio src={staticFile('music.wav')} volume={(x) => duck(x)} />
      {SFX.map(([n, at, v], k) => (
        <Sequence key={k} from={Math.max(0, at)} durationInFrames={150}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * G} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

function Triptych({a, v = 1}: {a: number; v?: number}) {
  const fr = useT(); const A = f(a);
  const items: [string, string, string, number][] = v === 1
    ? [['a14_viral', 'VIRALIDAD', 'cómo te descubren', -60], ['a16_comunidad', 'COMUNIDAD', 'cómo confían en ti', -170], ['a18_trato', 'VENTAS', 'cómo te compran', -250]]
    : [['a14_viral', 'TE CONOCEN', 'primero', -60], ['a16_comunidad', 'SON FANS', 'de tu marca', -170], ['a18_trato', 'TE COMPRAN', 'por tus redes', -250]];
  const at = v === 1 ? [ws(157), ws(158), ws(159)] : [ws(612) + 4, ws(617), ws(626) + 6];
  const head = v === 1 ? '3 PARTES' : 'PASO A PASO';
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: 'radial-gradient(60% 70% at 50% 55%, rgba(253,79,1,0.22), rgba(0,0,0,0) 70%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: HEIGHT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36}}>
        <TLab t={head} at={at[0] - 6} size={86} />
        <div style={{display: 'flex', gap: 70}}>
          {items.map(([img, label, sub, off], k) => {
            const s = spr(fr, v === 1 ? at[0] - 4 + k * 7 : at[k] - 4, 16, 140);
            return (
              <div key={k} style={{position: 'relative', width: 540, height: 640, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + 0.1 * s}) ${flo(fr, k * 40)}`}}>
                <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 18, border: '2px solid rgba(253,79,1,0.45)', boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}}>
                  <Img src={staticFile(`sil2/${img}.jpg`)} style={{position: 'absolute', height: '100%', left: off, transform: `scale(${1.05 + 0.03 * Math.sin((fr - A + k * 20) / 27)})`}} />
                  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.88) 100%)'}} />
                  <div style={{position: 'absolute', top: 18, left: 22, fontFamily: ANTON, fontSize: 48, color: OR}}>0{k + 1}</div>
                  <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: ANTON, fontSize: 86, color: CREAM}}>{label}</div>
                  <div style={{position: 'absolute', bottom: 30, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 32, color: OR}}>{sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ================= Mezcla y efectos de película ================= */
const G = 0.06;
const voiceAt = (t: number) => W.some((w) => t >= w.s - 250 && t <= w.e + 280);
const duck = (x: number) => {
  let acc = 0;
  for (let k = -6; k <= 6; k++) acc += voiceAt(((x + k) / FPS) * 1000) ? 0.045 : 0.095;
  return acc / 13;
};
/* whoosh suave en cada cambio de plano con imagen distinta */
const CUTS_SFX: [string, number, number][] = SH.filter((s, k) => k > 0 && s[1] !== SH[k - 1][1]).map((s) => ['whoosh', ws(s[0]) - 5, s[0] === 416 ? 0.08 : s[0] > 480 && s[0] <= 498 ? 0.05 : 0.16] as [string, number, number]);
const SFX: [string, number, number][] = [
  ...CUTS_SFX,
  // dinero: caja registradora
  ['kaching', ws(7), 0.5], ['kaching', ws(219), 0.45], ['kaching', ws(223), 0.35], ['kaching', ws(236), 0.5], ['kaching', ws(243), 0.55], ['coin', ws(244), 0.35],
  ['notif', ws(250) - 9, 0.4], ['notif', ws(250) + 4, 0.3], ['notif', ws(250) + 8, 0.3], ['kaching', ws(318), 0.4], ['kaching', ws(658), 0.55], ['coin', ws(659), 0.3],
  // no es para ti: error
  ['wrong', ws(412), 0.4], ['wrong', ws(424), 0.4], ['wrong', ws(444), 0.4], ['wrong', ws(459), 0.4], ['wrong', ws(381), 0.4],
  // trama
  ['drone', ws(12), 0.35], ['heart', ws(17), 0.35], ['crowd', ws(26), 0.25], ['boom', ws(33), 0.45], ['heart', ws(56), 0.3], ['hit', ws(60), 0.4],
  ['swoosh_up', ws(62) - 6, 0.45], ['crowd', ws(62), 0.2], ['typing', ws(79), 0.45], ['notif', ws(81), 0.5], ['drone', ws(84), 0.3],
  ['steps', ws(98), 0.35], ['pop', ws(105), 0.4], ['pop', ws(107), 0.4], ['pop', ws(109), 0.4],
  ['strike', ws(119), 0.4], ['strike', ws(121) + 6, 0.4], ['gears', ws(130), 0.3], ['boom', ws(133), 0.5],
  ['riser2', ws(142) - 50, 0.45], ['boom', ws(142), 0.6], ['applause', ws(142) + 10, 0.22], ['gears', ws(150), 0.3],
  ['pop', ws(157), 0.35], ['pop', ws(158), 0.35], ['pop', ws(159), 0.35],
  ['crowd', ws(160), 0.25], ['shutter', ws(207), 0.4], ['typing', ws(209), 0.4], ['pop', ws(212), 0.35], ['typing', ws(214), 0.3],
  ['dice', ws(266), 0.45], ['strike', ws(271), 0.4], ['gears', ws(271), 0.35], ['hit2', ws(275), 0.4],
  ['riser2', ws(279) - 50, 0.3], ['shutter', ws(283), 0.3], ['hit2', ws(293), 0.35], ['pop', ws(301), 0.35], ['pop', ws(304), 0.35],
  ['crowd', ws(334), 0.2], ['hit', ws(357), 0.4], ['applause', ws(365), 0.3], ['door', ws(377), 0.4],
  ['sparkle', ws(406), 0.4], ['tick', ws(417), 0.15], ['drone', ws(428), 0.25],
  ['pop', ws(469), 0.3], ['pop', ws(471), 0.3], ['pop', ws(473), 0.3], ['hit2', ws(477), 0.35], ['pop', ws(481), 0.3], ['pop', ws(483), 0.3], ['pop', ws(487), 0.3], ['pop', ws(489), 0.3], ['pop', ws(491), 0.3], ['pop', ws(495), 0.3],
  ['crowd', ws(502), 0.25], ['applause', ws(512), 0.3],
  ['hit2', ws(522), 0.4], ['hit', ws(526), 0.3], ['hit', ws(531), 0.3], ['hit', ws(537), 0.35], ['boom', ws(546), 0.4], ['kaching', ws(558), 0.35],
  ['door', ws(562), 0.35], ['pop', ws(575), 0.35], ['pop', ws(579), 0.35], ['pop', ws(586), 0.35],
  ['riser2', ws(595) - 50, 0.4], ['boom', ws(595), 0.55], ['applause', ws(595) + 8, 0.2], ['strike', ws(605), 0.35], ['crowd', ws(606), 0.2],
  ['pop', ws(612) + 4, 0.35], ['pop', ws(617), 0.35], ['pop', ws(626) + 6, 0.35], ['strike', ws(651) + 6, 0.35],
  ['riser2', ws(671) - 50, 0.35], ['hit', ws(671), 0.45], ['strike', ws(678), 0.3], ['boom', ws(679), 0.45], ['applause', ws(683), 0.4], ['hit', ws(686) + 18, 0.45],
];
