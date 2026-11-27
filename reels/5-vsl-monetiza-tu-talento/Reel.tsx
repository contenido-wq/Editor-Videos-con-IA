import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame,
  Easing, delayRender, continueRender, getInputProps,
} from 'remotion';
import {MONT_CSS} from './montcss';
import {F2_CSS} from './f2css';
import data from './words.json';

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
export const DURATION = Math.ceil(201.6 * FPS);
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
  const fr = useT(); const s = spr(fr, at, 12, 150);
  if (fr < at - 1) return null;
  const pulse = 1 + 0.02 * Math.sin((fr - at) / 5);
  const bob = Math.abs(Math.sin((fr - at) / 7)) * 10;
  return (
    <div style={{position: 'absolute', left: 960, top: 770, transform: `translateX(-50%) scale(${(0.7 + 0.3 * s) * pulse})`, opacity: Math.min(1, s * 1.4), textAlign: 'center', zIndex: 10}}>
      <div style={{background: OR, padding: '22px 50px', boxShadow: '0 22px 60px rgba(253,79,1,0.45)', fontFamily: OSW, fontWeight: 700, fontSize: size, color: DARKTXT, whiteSpace: 'nowrap'}}>AGENDA TU LLAMADA</div>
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

/* Escena con imagen: i y j son índices de palabra (inicio y fin) */
const C: React.FC<{i: number; j: number | 'end'; img: string; cuts?: Fr[]; side?: 'left' | 'right' | 'top'; para?: boolean; dir?: 1 | -1; punch?: number; front?: number; glide?: boolean; children?: React.ReactNode}> = ({i, j, img, cuts, side = 'right', para, dir, punch, front, glide, children}) => {
  const a = i === 0 ? 0 : ms(i) - 90; const b = j === 'end' ? 201600 : ms(j) - 90;
  return (
    <Scene a={a} b={b}>
      {para ? <Para img={img} a={a} b={b} dir={dir} punch={punch} front={front} /> : <Cut img={img} a={a} b={b} cuts={cuts} glide={glide} />}
      <Shade side={side} />
      {children}
    </Scene>
  );
};

export const Reel: React.FC = () => {
  const muteVoice = !!(getInputProps() as any).muteVoice;
  const R = 1400, Lx = 520;
  return (
    <AbsoluteFill style={{background: BG}}>
      {/* 1. Gancho */}
      <C i={0} j={12} img="a01_negocio" cuts={[[7, 1.18, 30, 50], [10, 1.32, 55, 35]]}>
        <Ser text="si tu negocio ya factura más de" at={0} x={R} y={210} size={50} />
        <Count to={10000} at={ws(7)} pre="$" x={R} y={290} size={240} />
        <Label text="AL MES" at={ws(10)} x={R} y={560} size={90} />
      </C>
      <C i={12} j={21} img="a02_nadie" para dir={-1} punch={17}>
        <Ser text="en redes sociales todavía" at={ws(12)} x={R} y={260} size={54} color={CREAM} />
        <Label text="NADIE SABE" at={ws(17)} x={R} y={360} size={110} />
        <Big text="QUIÉN ERES" at={ws(19)} x={R} y={540} size={150} />
      </C>
      <C i={21} j={26} img="a03_parati" side="left">
        <Ser text="este video es" at={ws(21)} x={450} y={340} size={80} color={CREAM} />
        <Label text="PARA TI" at={ws(24)} x={450} y={450} size={150} />
      </C>

      {/* 2. Gana el más conocido */}
      <C i={26} j={36} img="a04_tiendas" side="top" cuts={[[30, 1.6, 22, 60], [32, 1.0, 50, 50], [33, 1.55, 62, 60]]}>
        <Ser text="hoy no gana" at={ws(27)} x={960} y={70} size={56} color={CREAM} />
        <Big text="EL MEJOR" at={ws(30)} x={960} y={140} size={150} strikeAt={ws(31) + 2} />
        <Label text="GANA EL MÁS CONOCIDO" at={ws(33)} x={960} y={320} size={80} />
      </C>

      {/* 3. La mitad */}
      <C i={36} j={52} img="a05_mitad" side="top" cuts={[[43, 1.4, 72, 75], [46, 1.4, 25, 75]]}>
        <Ser text="probablemente eres mejor que" at={ws(37)} x={960} y={50} size={56} color={CREAM} />
        <Label text="LA MITAD" at={ws(43)} x={960} y={130} size={110} />
      </C>
      <C i={52} j={62} img="a06_foco" para punch={60}>
        <Ser text="la diferencia" at={ws(52)} x={R} y={190} size={58} />
        <Big text="ELLOS SE DEJARON VER" at={ws(56)} x={R} y={270} size={96} />
        <Label text="TÚ NO." at={ws(60)} x={R} y={430} size={130} bg={CREAM} />
      </C>

      {/* 4. Jhei (personaje) */}
      <C i={62} j={72} img="a07_jhei" para punch={70} front={80}>
        <Ser text="soy" at={ws(62)} x={R} y={150} size={70} />
        <Big text="JHEI TRUJILLO" at={ws(63)} x={R} y={230} size={140} />
        <Small text="He trabajado con más de" at={ws(65)} x={R} y={420} size={36} color={CREAM} />
        <Count to={700} at={ws(70)} pre="+" x={R} y={470} size={230} color={OR} />
        <Label text="EMPRESARIOS" at={ws(71)} x={R} y={730} size={76} bg={CREAM} />
      </C>

      {/* 5. La frase */}
      <C i={72} j={88} img="a08_frustrado" cuts={[[80, 1.3, 30, 45], [84, 1.55, 35, 55]]}>
        <Ser text="casi todos llegan con la misma frase" at={ws(73)} x={R} y={220} size={44} color={CREAM} />
        <Bubble at={ws(80)} textAt={ws(81)} x={1030} y={330} />
      </C>

      {/* 6. Una parte */}
      <C i={88} j={98} img="a09_pieza" cuts={[[92, 1.25, 30, 50], [96, 1.5, 25, 45]]}>
        <Ser text="subir contenido es solo" at={ws(91)} x={1530} y={250} size={56} color={CREAM} />
        <Label text="UNA PARTE" at={ws(96)} x={1530} y={350} size={120} />
      </C>

      {/* 7. El local: zoom de golpe en cada elemento */}
      <C i={98} j={113} img="a10_local" glide cuts={[[102, 1.1, 40, 50], [105, 2.2, 20, 15], [107, 2.2, 10, 55], [109, 2.3, 40, 72]]}>
        <Ser text="es como abrir un" at={ws(98)} x={R} y={190} size={60} color={CREAM} />
        <Big text="LOCAL" at={ws(102)} x={R} y={260} size={200} />
        <Kw text="SIN LETRERO" at={ws(105)} until={ws(107)} />
        <Kw text="SIN VITRINA" at={ws(107)} until={ws(109)} />
        <Kw text="SIN CAJA" at={ws(109)} until={ws(113)} />
      </C>

      {/* 8. El problema */}
      <C i={113} j={122} img="a11_talento" side="left" cuts={[[117, 1.45, 62, 40], [119, 1.45, 72, 55]]}>
        <Ser text="el problema no es" at={ws(113)} x={Lx} y={200} size={56} color={CREAM} />
        <Big text="TU TALENTO" at={ws(117)} x={Lx} y={280} size={120} strikeAt={ws(119)} />
        <Ser text="tampoco" at={ws(119)} x={Lx} y={430} size={56} />
        <Big text="TU PRODUCTO" at={ws(120)} x={Lx} y={510} size={120} strikeAt={ws(121) + 6} />
      </C>
      <C i={122} j={134} img="a12_plano" side="left" cuts={[[129, 1.35, 55, 45], [133, 1.7, 50, 40]]}>
        <Ser text="el problema es que no tienes una" at={ws(122)} x={360} y={230} size={40} color={CREAM} />
        <Big text="ESTRATEGIA" at={ws(129)} x={360} y={300} size={130} />
        <Ser text="no tienes un" at={ws(130)} x={360} y={500} size={54} />
        <Label text="SISTEMA" at={ws(133)} x={360} y={590} size={120} />
      </C>

      {/* 9. Título */}
      <C i={134} j={145} img="a13_cima" side="top" cuts={[[142, 1.2, 50, 70]]}>
        <Small text="ESTO ES EXACTAMENTE LO QUE CONSTRUIMOS EN" at={ws(134)} x={960} y={80} size={30} color={OR} weight={800} />
        <Big text="MONETIZA" at={ws(142)} x={960} y={115} size={200} />
        <Ser text="tu talento" at={ws(142) + 6} x={960} y={300} size={110} />
      </C>

      {/* 10. Tres partes: cortes entre las tres ilustraciones */}
      <C i={145} j={155} img="a12_plano" side="left">
        <Ser text="es el mismo sistema" at={ws(145)} x={430} y={330} size={58} color={CREAM} />
        <Ser text="que usamos en nuestra" at={ws(149)} x={430} y={410} size={50} />
        <Label text="PROPIA COMPAÑÍA" at={ws(152)} x={430} y={490} size={84} />
      </C>
      <Scene a={ms(155) - 90} b={ms(160) - 90}>
        <Triptych a={ms(155) - 90} />
      </Scene>

      {/* 11. Viralidad */}
      <C i={160} j={174} img="a14_viral" para punch={169}>
        <Small text="01 · VIRALIDAD" at={ws(160)} x={R} y={110} size={40} color={OR} weight={900} />
        <Ser text="cómo te descubren" at={ws(161)} x={R} y={170} size={60} color={CREAM} />
        <Shot src="14" at={ws(164)} x={R} y={300} w={760} rot={-1.5} />
        <Shot src="53" at={ws(166)} x={R} y={430} w={760} rot={1.2} />
        <Label text="LAS PERSONAS CORRECTAS" at={ws(171)} x={R} y={620} size={62} />
      </C>
      <C i={174} j={180} img="a15_masgente" side="top" cuts={[[178, 1.4, 50, 75]]}>
        <Big text="NO SOLO MÁS PERSONAS" at={ws(174)} x={960} y={140} size={110} strikeAt={ws(178) + 4} />
      </C>

      {/* 12. Comunidad */}
      <C i={180} j={189} img="a16_comunidad" cuts={[[184, 1.3, 30, 50]]}>
        <Small text="02 · COMUNIDAD" at={ws(180)} x={R} y={110} size={40} color={OR} weight={900} />
        <Ser text="cómo te conocen y confían en ti" at={ws(182)} x={R} y={170} size={50} color={CREAM} />
        <Shot src="19" at={ws(184)} x={1600} y={290} w={440} rot={-3} />
        <Shot src="40" at={ws(186)} x={1610} y={580} w={500} rot={2} z={2} />
      </C>
      <C i={189} j={199} img="a17_desconfia" cuts={[[194, 1.35, 30, 45], [196, 1.6, 45, 40]]}>
        <Ser text="porque nadie le compra a" at={ws(189)} x={R} y={250} size={58} color={CREAM} />
        <Big text="ALGUIEN QUE" at={ws(194)} x={R} y={340} size={130} />
        <Label text="ACABA DE CONOCER" at={ws(196)} x={R} y={500} size={88} />
      </C>

      {/* 13. Ventas: imagen por cada palabra */}
      <C i={199} j={205} img="a18_trato" cuts={[[202, 1.3, 35, 45]]}>
        <Small text="03 · VENTAS" at={ws(199)} x={R} y={300} size={44} color={OR} weight={900} />
        <Big text="CÓMO TE COMPRAN" at={ws(202)} x={R} y={370} size={120} />
      </C>
      <C i={205} j={208} img="a19_vistas" cuts={[[207, 1.3, 30, 45]]}>
        <Ser text="convertimos" at={ws(205)} x={R} y={300} size={60} color={CREAM} />
        <Label text="LAS VISTAS" at={ws(207)} x={R} y={400} size={120} />
      </C>
      <C i={208} j={211} img="a20_comentarios" cuts={[[209, 1.25, 35, 45]]}>
        <Label text="LOS COMENTARIOS" at={ws(209)} x={R} y={400} size={100} />
      </C>
      <C i={211} j={213} img="a21_compartidos" side="top" cuts={[[212, 1.25, 50, 65]]}>
        <Label text="Y LOS COMPARTIDOS" at={ws(212)} x={960} y={160} size={100} />
      </C>
      <C i={213} j={218} img="a22_conversacion" cuts={[[217, 1.35, 30, 50]]}>
        <Ser text="en" at={ws(213)} x={R} y={300} size={60} color={CREAM} />
        <Label text="CONVERSACIONES" at={ws(214)} x={R} y={390} size={100} />
      </C>
      <C i={218} j={220} img="a23_cliente" cuts={[[219, 1.35, 32, 50]]}>
        <Ser text="y esas conversaciones en" at={ws(216)} x={1580} y={200} size={48} color={CREAM} />
        <Label text="CLIENTES" at={ws(219)} x={1580} y={280} size={130} />
      </C>
      <C i={220} j={224} img="a24_digital" cuts={[[223, 1.35, 30, 50]]}>
        <Ser text="vendas un producto" at={ws(220)} x={R} y={300} size={58} color={CREAM} />
        <Label text="DIGITAL" at={ws(223)} x={R} y={390} size={140} />
      </C>
      <C i={224} j={226} img="a25_fisico" cuts={[[225, 1.3, 30, 50]]}>
        <Label text="FÍSICO" at={ws(225)} x={R} y={390} size={140} bg={CREAM} />
      </C>
      <C i={226} j={229} img="a26_servicio" cuts={[[228, 1.3, 30, 50]]}>
        <Ser text="o un" at={ws(226)} x={R} y={300} size={58} color={CREAM} />
        <Label text="SERVICIO" at={ws(228)} x={R} y={390} size={140} />
      </C>

      {/* 14. Números reales */}
      <C i={229} j={252} img="a27_pagos" side="top">
        <AbsoluteFill style={{background: 'rgba(10,6,5,0.45)'}} />
        <Label text="NÚMEROS REALES" at={ws(236)} x={960} y={60} size={64} />
        <Ser text="míos y de mis clientes" at={ws(238)} x={960} y={150} size={50} color={CREAM} />
        {PAY.map(([s, d, x, y, w], k) => <Shot key={k} src={s} at={f(ms(236) + d * 0.9)} x={x} y={y} w={w} rot={(k % 2 ? 1 : -1) * (1 + (k % 3))} z={k + 2} />)}
      </C>
      <Scene a={ms(250) - 300} b={ms(252) - 90}>
        <AbsoluteFill style={{background: 'rgba(7,5,5,0.75)'}} />
        {SALES.map((a, k) => <Sale key={k} amt={a} at={f(ms(250) - 300) + k * 4} x={650} y={100 + k * 104} />)}
      </Scene>
      <C i={252} j={276} img="a28_escalera" side="left" cuts={[[262, 1.2, 70, 50], [270, 1.45, 60, 60], [275, 1.6, 85, 20]]}>
        <Ser text="no te los muestro para impresionarte" at={ws(252)} x={Lx} y={170} size={42} />
        <Ser text="cuando hay un sistema, vender deja de ser" at={ws(262)} x={Lx} y={250} size={40} color={CREAM} />
        <Big text="SUERTE" at={ws(270)} x={Lx} y={330} size={220} strikeAt={ws(271)} />
        <Label text="PROCESO" at={ws(275)} x={Lx} y={610} size={150} />
      </C>

      {/* 15. Cómo lo hacemos */}
      <C i={276} j={280} img="a29_pregunta" cuts={[[277, 1.3, 30, 40]]}>
        <Ser text="¿cómo lo" at={ws(277)} x={R} y={300} size={110} color={CREAM} />
        <Label text="HACEMOS?" at={ws(279)} x={R} y={450} size={150} />
      </C>

      {/* 16. Sistema con IA que predice */}
      <C i={280} j={300} img="a30_ia" cuts={[[283, 1.2, 40, 45], [288, 1.55, 45, 40], [296, 1.3, 35, 50]]}>
        <Small text="01 · NUESTRO SISTEMA CON IA" at={ws(280)} x={R} y={170} size={38} color={OR} weight={900} />
        <Ser text="predice qué va a funcionar" at={ws(288)} x={R} y={240} size={58} color={CREAM} />
        <Label text="CON TUS CLIENTES" at={ws(293)} x={R} y={330} size={90} />
        <Small text="antes de que publiques" at={ws(296)} x={R} y={480} size={40} color={CREAM} />
      </C>
      <C i={300} j={304} img="a31_atraer" cuts={[[301, 1.3, 30, 50]]}>
        <Label text="ATRAES MÁS RÁPIDO" at={ws(301)} x={1450} y={150} size={96} />
      </C>
      <C i={304} j={306} img="a32_confianza" cuts={[[305, 1.3, 32, 45]]}>
        <Label text="GENERAS CONFIANZA" at={ws(304)} x={R} y={380} size={100} bg={CREAM} />
      </C>
      <C i={306} j={322} img="a33_compra" cuts={[[311, 1.2, 35, 55], [318, 1.45, 40, 55]]}>
        <Ser text="conviertes una comunidad que confía en ti" at={ws(306)} x={R} y={250} size={42} color={CREAM} />
        <Ser text="en una" at={ws(316)} x={R} y={340} size={60} />
        <Label text="COMUNIDAD QUE COMPRA" at={ws(318)} x={R} y={430} size={86} />
      </C>

      {/* 17. Clases con expertos */}
      <C i={322} j={334} img="a34_videollamada" cuts={[[327, 1.3, 30, 45], [331, 1.5, 25, 35]]}>
        <Small text="02 · NO LO HACES SOLO" at={ws(322)} x={R} y={250} size={44} color={OR} weight={900} />
        <Ser text="cada 15 días" at={ws(327)} x={R} y={330} size={70} color={CREAM} />
        <Label text="CLASES EN VIVO" at={ws(331)} x={R} y={440} size={110} />
      </C>
      <C i={334} j={352} img="a35_clase" cuts={[[337, 1.2, 30, 45], [344, 1.4, 45, 35], [351, 1.2, 30, 50]]}>
        <Ser text="con expertos en" at={ws(334)} x={R} y={150} size={56} color={CREAM} />
        {[['Estrategia', 337], ['Marca personal', 339], ['Copy', 342], ['Diseño de productos', 344], ['Ventas', 348], ['Negocios', 351]].map(([tt, a2], k) => (
          <Chip key={k} text={tt as string} at={ws(a2 as number)} x={k % 2 ? 1620 : 1180} y={270 + Math.floor(k / 2) * 170} w={400} size={k === 3 ? 28 : 36} hl={k === 5} />
        ))}
      </C>

      {/* 18. Elegimos personas: podio */}
      <C i={352} j={359} img="a36_elegido" cuts={[[357, 1.45, 40, 45]]}>
        <Small text="03 · EN VIVO" at={ws(352)} x={1600} y={300} size={44} color={OR} weight={900} />
        <Ser text="en esas clases" at={ws(354)} x={1600} y={370} size={62} color={CREAM} />
        <Label text="ELEGIMOS PERSONAS" at={ws(357)} x={1600} y={470} size={78} />
      </C>
      <C i={359} j={372} img="a37_podio" side="top" cuts={[[362, 1.3, 50, 50], [367, 1.6, 50, 45], [369, 1.0, 50, 50]]}>
        <Ser text="para construir su estrategia en vivo" at={ws(359)} x={960} y={80} size={52} color={CREAM} />
        <Label text="CON SU NEGOCIO REAL" at={ws(367)} x={960} y={170} size={86} />
        <Big text="FRENTE A TODOS" at={ws(369)} x={960} y={300} size={110} />
      </C>

      {/* 19. No es para todos */}
      <C i={372} j={384} img="a38_puerta" side="left" cuts={[[377, 1.3, 65, 50], [381, 1.6, 65, 60]]}>
        <Ser text="pero quiero ser muy claro" at={ws(372)} x={Lx} y={220} size={54} />
        <Big text="ESTO NO ES PARA" at={ws(377)} x={Lx} y={300} size={120} />
        <Label text="TODO EL MUNDO" at={ws(381)} x={Lx} y={470} size={110} bg={CREAM} />
      </C>
      <C i={384} j={402} img="a39_robot" cuts={[[391, 1.4, 20, 65], [398, 1.35, 40, 40]]}>
        <Ser text="usamos inteligencia artificial" at={ws(384)} x={R} y={190} size={56} color={CREAM} />
        <Small text="pero te pedimos" at={ws(387)} x={R} y={290} size={36} color={CREAM} />
        <Split x={1060} y={370} w={700} />
      </C>
      {([['a40_sofa', 402, 416, 'Si crees que la IA', 'LO HACE TODO', 412], ['a41_reloj', 416, 428, 'Si esperas resultados', 'DE UN DÍA PARA OTRO', 424],
        ['a42_cartera', 428, 448, 'Si no estás dispuesto a', 'INVERTIR EN HERRAMIENTAS', 444], ['a43_espera', 448, 463, 'Si crees que nosotros', 'HAREMOS TODO POR TI', 459]] as [string, number, number, string, string, number][]).map(([id, a2, b2, top, big, no]) => (
        <C key={id} i={a2} j={b2} img={id} cuts={[[a2 + 3, 1.3, 32, 45], [no, 1.6, 35, 50]]}>
          <Ser text={top} at={ws(a2)} x={R} y={240} size={58} color={CREAM} />
          <Big text={big} at={ws(a2) + 8} x={R} y={330} size={big.length > 18 ? 84 : 110} strikeAt={ws(no)} />
          <Label text="NO ES PARA TI" at={ws(no)} x={R} y={540} size={90} bg={RED} color="#fff" />
        </C>
      ))}

      {/* 20. Para quién es */}
      <C i={463} j={480} img="a44_montana" cuts={[[472, 1.35, 28, 40], [477, 1.7, 32, 35]]}>
        <Ser text="es para empresarios que ya facturan" at={ws(463)} x={R} y={150} size={48} color={CREAM} />
        <Count to={10000} at={ws(472)} pre="+$" x={R} y={230} size={220} color={OR} />
        <Small text="AL MES" at={ws(475)} x={R} y={480} size={46} color={CREAM} weight={900} />
        <Ser text="y quieren" at={ws(477)} x={R} y={580} size={58} />
        <Label text="ESCALAR" at={ws(479)} x={R} y={670} size={120} />
      </C>
      <C i={480} j={502} img="a45_oficios" side="top" glide cuts={[[481, 2.0, 8, 28], [483, 2.0, 23, 45], [487, 1.9, 38, 55], [489, 2.0, 55, 40], [491, 1.9, 71, 55], [495, 2.0, 86, 35], [498, 1.0, 50, 50]]}>
        <Kw text="PELUQUERÍA" at={ws(481)} until={ws(483)} top />
        <Kw text="TALLER" at={ws(483)} until={ws(487)} top />
        <Kw text="FINANZAS" at={ws(487)} until={ws(489)} top />
        <Kw text="TATUADOR" at={ws(489)} until={ws(491)} top />
        <Kw text="MARCA DE ROPA" at={ws(491)} until={ws(495)} top />
        <Kw text="CREADOR DE CONTENIDO" at={ws(495)} until={ws(498)} top />
        <Ser text="no importa la" at={ws(498)} x={960} y={80} size={66} color={CREAM} />
        <Label text="INDUSTRIA" at={ws(500)} x={960} y={170} size={120} />
      </C>
      <C i={502} j={517} img="a46_mercado" side="top" cuts={[[512, 1.3, 50, 70], [515, 1.55, 50, 55]]}>
        <Ser text="si tienes algo que la gente quiere aprender o comprarte" at={ws(502)} x={960} y={80} size={44} color={CREAM} />
        <Big text="HAY UN MERCADO" at={ws(512)} x={960} y={170} size={130} />
        <Label text="ESPERANDO CONOCERTE" at={ws(515)} x={960} y={340} size={76} />
      </C>

      {/* 21. CTA (botón abajo y centrado) */}
      <C i={517} j={539} img="a47_agenda" cuts={[[523, 1.25, 32, 45], [533, 1.45, 35, 50]]}>
        <Ser text="este es el siguiente paso" at={ws(518)} x={R} y={240} size={60} />
        <Small text="Toca el botón debajo de este video" at={ws(523)} x={R} y={340} size={36} color={CREAM} />
        <Cta at={ws(533)} />
      </C>
      <C i={539} j={551} img="a48_llamada" cuts={[[542, 1.3, 35, 45], [546, 1.45, 45, 40]]}>
        <Ser text="en esa llamada" at={ws(539)} x={R} y={230} size={62} color={CREAM} />
        <Check text="Revisamos tu negocio" at={ws(542)} x={1060} y={350} />
        <Check text="Vemos cómo estás hoy en redes" at={ws(546)} x={1060} y={460} />
      </C>
      <C i={551} j={572} img="a49_honesto" cuts={[[555, 1.35, 32, 50], [563, 1.6, 35, 45]]}>
        <Ser text="te decimos con" at={ws(551)} x={R} y={220} size={62} color={CREAM} />
        <Label text="HONESTIDAD" at={ws(555)} x={R} y={320} size={110} />
        <Small text="si Monetiza tu Talento es para ti" at={ws(556)} x={R} y={490} size={38} color={CREAM} />
        <Ser text="si no lo es, te lo vamos a decir" at={ws(563)} x={R} y={570} size={48} />
      </C>

      {/* 22. Cierre */}
      <C i={572} j={581} img="a06_foco" cuts={[[575, 1.5, 30, 50], [577, 1.0, 50, 50], [579, 1.5, 25, 45]]}>
        <Ser text="hoy no gana" at={ws(572)} x={R} y={170} size={62} />
        <Big text="EL MEJOR" at={ws(575)} x={R} y={250} size={180} strikeAt={ws(576)} />
        <Label text="GANA EL MÁS CONOCIDO" at={ws(577)} x={R} y={500} size={72} />
      </C>
      <C i={581} j="end" img="a50_ovacion" cuts={[[584, 1.3, 30, 40]]}>
        <Ser text="haz que te" at={ws(581)} x={R} y={150} size={86} color={CREAM} />
        <Big text="CONOZCAN" at={ws(584)} x={R} y={240} size={200} color={OR} />
        <Cta at={ws(585)} />
      </C>


      <Audio src={staticFile('vo.wav')} volume={muteVoice ? 0 : 1} />
      <Audio src={staticFile('music.wav')} volume={(x) => duck(x)} />
      {SFX.map(([n, at, v], k) => (
        <Sequence key={k} from={Math.max(0, at)} durationInFrames={60}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * G} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* Palabra clave grande en el zoom de golpe */
function Kw({text, at, until, top}: {text: string; at: number; until: number; top?: boolean}) {
  const fr = useT(); if (fr < at || fr >= until) return null;
  const s = spr(fr, at, 10, 260);
  return (
    <div style={{position: 'absolute', left: top ? 960 : 1400, top: top ? 110 : 520, zIndex: 5, transform: `translateX(-50%) scale(${0.5 + 0.5 * s})`}}>
      <div style={{background: OR, padding: '10px 34px 14px', fontFamily: OSW, fontWeight: 700, fontSize: 110, color: DARKTXT, whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>{text}</div>
    </div>
  );
}
/* Las tres partes: cortes rápidos entre tres ilustraciones */
function Triptych({a}: {a: number}) {
  const fr = useT(); const A = f(a);
  const items: [string, string, string, number][] = [['a14_viral', 'VIRALIDAD', 'cómo te descubren', -60], ['a16_comunidad', 'COMUNIDAD', 'cómo confían en ti', -170], ['a18_trato', 'VENTAS', 'cómo te compran', -250]];
  const at = [ws(157), ws(158), ws(159)];
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: 'radial-gradient(60% 70% at 50% 55%, rgba(253,79,1,0.22), rgba(0,0,0,0) 70%)'}} />
      <Label text="3 PARTES" at={ws(157) - 6} x={960} y={70} size={90} />
      {items.map(([img, label, sub, off], k) => {
        const s = spr(fr, at[0] - 4 + k * 7, 16, 140);
        const x = 350 + k * 610;
        return (
          <div key={k} style={{position: 'absolute', left: x - 270, top: 230, width: 540, height: 640, opacity: Math.min(1, s * 1.5),
            transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + 0.1 * s}) ${flo(fr, k * 40)}`}}>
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
    </AbsoluteFill>
  );
}

/* Mezcla */
const G = 0.06;
const voiceAt = (t: number) => W.some((w) => t >= w.s - 250 && t <= w.e + 280);
const duck = (x: number) => {
  let acc = 0;
  for (let k = -6; k <= 6; k++) acc += voiceAt(((x + k) / FPS) * 1000) ? 0.045 : 0.095;
  return acc / 13;
};
const SFX: [string, number, number][] = [
  ['whoosh', ws(12) - 4, 0.5], ['pop', ws(24), 0.45], ['strike', ws(31) + 2, 0.5], ['hit', ws(33), 0.45],
  ['whoosh', ws(36) - 4, 0.45], ['pop', ws(43), 0.4], ['hit', ws(60), 0.5], ['swoosh_up', ws(62) - 6, 0.5], ['notif', ws(81), 0.6],
  ['whoosh', ws(98) - 4, 0.45], ['hit', ws(105), 0.4], ['hit', ws(107), 0.4], ['hit', ws(109), 0.4],
  ['strike', ws(119), 0.45], ['strike', ws(121) + 6, 0.45], ['hit', ws(133), 0.6], ['riser', ws(142) - 34, 0.5], ['hit', ws(142), 0.7],
  ['whoosh', ws(155) - 4, 0.4], ['pop', ws(157), 0.35], ['pop', ws(158), 0.35], ['pop', ws(159), 0.35], ['whoosh', ws(160) - 4, 0.5],
  ['strike', ws(178) + 4, 0.45], ['whoosh', ws(180) - 4, 0.5], ['whoosh', ws(199) - 4, 0.5],
  ['pop', ws(207), 0.4], ['pop', ws(209), 0.4], ['pop', ws(212), 0.4], ['pop', ws(214), 0.4], ['coin', ws(219), 0.45], ['pop', ws(223), 0.4], ['pop', ws(225), 0.4], ['pop', ws(228), 0.4],
  ['coin', ws(237), 0.5], ['coin', ws(237) + 30, 0.35], ['coin', ws(237) + 70, 0.3], ['notif', ws(250) - 9, 0.5], ['notif', ws(250) + 12, 0.35],
  ['strike', ws(271), 0.45], ['pop', ws(275), 0.45], ['whoosh', ws(276) - 4, 0.5], ['whoosh', ws(280) - 4, 0.45], ['hit', ws(288), 0.4],
  ['pop', ws(301), 0.4], ['pop', ws(304), 0.4], ['hit', ws(318), 0.5], ['whoosh', ws(322) - 4, 0.5],
  ['whoosh', ws(352) - 4, 0.45], ['hit', ws(357), 0.45], ['hit', ws(367), 0.45], ['hit', ws(381), 0.4],
  ['strike', ws(412), 0.45], ['strike', ws(424), 0.45], ['strike', ws(444), 0.45], ['strike', ws(459), 0.45],
  ['whoosh', ws(463) - 4, 0.5], ['pop', ws(481), 0.35], ['pop', ws(483), 0.35], ['pop', ws(487), 0.35], ['pop', ws(489), 0.35], ['pop', ws(491), 0.35], ['pop', ws(495), 0.35],
  ['whoosh', ws(502) - 4, 0.45], ['riser', ws(533) - 34, 0.45], ['hit', ws(533), 0.55],
  ['strike', ws(576), 0.28], ['pop', ws(577), 0.3], ['hit', ws(584), 0.5],
];
