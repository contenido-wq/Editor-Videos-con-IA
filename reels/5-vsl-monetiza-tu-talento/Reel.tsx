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

/* ================= PLANOS (máximo 3 s cada uno) ================= */
type Mv = 'in' | 'out' | 'pl' | 'pr' | 'para' | 'glide';
type ShotDef = [number, string, Mv?, number?, number?, number?]; // [palabra de inicio, imagen, movimiento, foco x, foco y, zoom base]
const SH: ShotDef[] = [
  [0, 'a01_negocio', 'in', 40, 50, 1.04], [7, 'a01_negocio', 'in', 58, 38, 1.5],
  [12, 'a02_nadie', 'para'], [17, 'a02_nadie', 'in', 28, 35, 1.5],
  [21, 'a03_parati', 'in', 50, 45, 1.05],
  [26, 'a04_tiendas', 'pr', 50, 50, 1.08], [30, 'a04_tiendas', 'in', 22, 60, 1.6], [33, 'a04_tiendas', 'in', 62, 60, 1.5],
  [36, 'a05_mitad', 'pl', 50, 50, 1.08], [43, 'a05_mitad', 'in', 72, 70, 1.5],
  [52, 'a06_foco', 'para'], [60, 'a06_foco', 'in', 75, 65, 1.7],
  [62, 'a07_jhei', 'para'], [70, 'a07_jhei', 'in', 30, 35, 1.4],
  [72, 'a08_frustrado', 'in', 40, 50, 1.04], [80, 'n_ceroventas', 'in', 30, 50, 1.04], [84, 'a08_frustrado', 'in', 35, 40, 1.6],
  [88, 'a09_pieza', 'in', 40, 50, 1.04], [94, 'a09_pieza', 'in', 25, 40, 1.6],
  [98, 'a10_local', 'glide'],
  [113, 'a11_talento', 'in', 60, 50, 1.04], [117, 'a11_talento', 'in', 55, 40, 1.5],
  [122, 'a12_plano', 'pl', 50, 50, 1.08], [129, 'a12_plano', 'in', 50, 40, 1.6],
  [134, 'a13_cima', 'out', 50, 60, 1.04], [140, 'a13_cima', 'in', 50, 65, 1.5],
  [145, 'a12_plano', 'in', 20, 40, 1.4], [150, 'n_engranajes', 'in', 30, 50, 1.04],
  [155, 'TRIPTYCH'],
  [160, 'a14_viral', 'para'], [164, 'a14_viral', 'in', 30, 40, 1.6], [171, 'a46_mercado', 'in', 50, 60, 1.05],
  [174, 'a15_masgente', 'in', 50, 70, 1.05],
  [180, 'a16_comunidad', 'in', 40, 50, 1.04], [184, 'a16_comunidad', 'in', 80, 45, 1.5],
  [189, 'a17_desconfia', 'in', 35, 45, 1.04],
  [199, 'a18_trato', 'in', 35, 45, 1.04],
  [205, 'a19_vistas', 'in', 30, 45, 1.05], [208, 'a20_comentarios', 'in', 35, 45, 1.05], [211, 'a21_compartidos', 'pr', 50, 60, 1.08],
  [213, 'a22_conversacion', 'in', 30, 50, 1.05], [218, 'a23_cliente', 'in', 32, 50, 1.05],
  [220, 'a24_digital', 'in', 30, 50, 1.05], [224, 'a25_fisico', 'in', 30, 50, 1.05], [226, 'a26_servicio', 'in', 30, 50, 1.05],
  [229, 'a27_pagos', 'in', 50, 50, 1.04], [236, 'n_notifs', 'in', 30, 50, 1.04], [243, 'n_caja', 'in', 30, 55, 1.04], [248, 'a27_pagos', 'in', 50, 40, 1.5],
  [252, 'a28_escalera', 'pl', 60, 50, 1.08], [258, 'a28_escalera', 'in', 62, 50, 1.6], [266, 'n_dados', 'in', 30, 50, 1.04], [271, 'n_engranajes', 'in', 30, 50, 1.04],
  [276, 'a29_pregunta', 'in', 30, 45, 1.05],
  [280, 'a30_ia', 'in', 40, 45, 1.04], [283, 'n_dashboard', 'in', 35, 45, 1.04], [292, 'a30_ia', 'in', 45, 40, 1.55], [296, 'n_dashboard', 'in', 40, 40, 1.45],
  [300, 'a31_atraer', 'in', 35, 50, 1.05], [304, 'a32_confianza', 'in', 32, 45, 1.05],
  [306, 'a33_compra', 'in', 35, 55, 1.04], [311, 'a33_compra', 'in', 30, 50, 1.6], [316, 'a33_compra', 'out', 35, 55, 1.04],
  [322, 'a34_videollamada', 'in', 30, 45, 1.04], [327, 'a34_videollamada', 'in', 30, 35, 1.6],
  [334, 'a35_clase', 'in', 35, 45, 1.04], [339, 'a35_clase', 'in', 45, 35, 1.6], [344, 'a35_clase', 'pr', 60, 80, 1.4],
  [352, 'a36_elegido', 'in', 40, 45, 1.05],
  [359, 'a37_podio', 'out', 70, 50, 1.04], [365, 'a37_podio', 'in', 75, 45, 1.4],
  [372, 'a38_puerta', 'in', 65, 50, 1.05], [377, 'a38_puerta', 'in', 65, 50, 1.6],
  [384, 'a39_robot', 'in', 30, 50, 1.04], [391, 'a39_robot', 'in', 20, 65, 1.7], [397, 'a39_robot', 'in', 40, 35, 1.5],
  [402, 'a40_sofa', 'in', 30, 50, 1.04], [409, 'a40_sofa', 'in', 35, 50, 1.6],
  [416, 'a41_reloj', 'in', 40, 50, 1.04], [421, 'a41_reloj', 'in', 55, 50, 1.6],
  [428, 'a42_cartera', 'in', 40, 50, 1.04], [433, 'a42_cartera', 'in', 80, 75, 1.7], [444, 'a42_cartera', 'in', 35, 30, 1.5],
  [448, 'a43_espera', 'in', 30, 50, 1.04], [455, 'a43_espera', 'in', 45, 40, 1.6],
  [463, 'a44_montana', 'in', 30, 50, 1.04], [469, 'a44_montana', 'in', 30, 30, 1.7], [475, 'a13_cima', 'in', 50, 60, 1.2],
  [480, 'a45_oficios', 'glide'],
  [502, 'a46_mercado', 'in', 50, 60, 1.04], [509, 'a46_mercado', 'in', 50, 40, 1.6], [512, 'n_aplausos', 'in', 50, 60, 1.04],
  [517, 'a47_agenda', 'in', 30, 50, 1.04], [523, 'n_boton', 'in', 30, 50, 1.04], [533, 'a47_agenda', 'in', 40, 40, 1.5],
  [539, 'a48_llamada', 'in', 15, 50, 1.45], [546, 'a48_llamada', 'in', 10, 55, 1.7],
  [551, 'a49_honesto', 'in', 40, 50, 1.04], [556, 'a49_honesto', 'in', 50, 55, 1.6], [563, 'a49_honesto', 'out', 40, 50, 1.04],
  [572, 'a06_foco', 'in', 40, 50, 1.04], [576, 'a06_foco', 'in', 30, 40, 1.5],
  [581, 'a50_ovacion', 'in', 35, 45, 1.04],
];
const GLIDE: Record<string, Fr[]> = {
  a10_local: [[102, 1.1, 40, 50], [105, 2.2, 20, 15], [107, 2.2, 10, 55], [109, 2.3, 40, 72]],
  a45_oficios: [[481, 2.0, 8, 28], [483, 2.0, 23, 45], [487, 1.9, 38, 55], [489, 2.0, 55, 40], [491, 1.9, 71, 55], [495, 2.0, 86, 35], [498, 1.0, 50, 50]],
};
const startOf = (k: number) => (SH[k][0] === 0 ? 0 : ms(SH[k][0]) - 90);
const endOf = (k: number) => (k + 1 < SH.length ? startOf(k + 1) : 201600);

/* Un plano con movimiento suave y respiración (zoom in / zoom out) */
const Plano: React.FC<{k: number}> = ({k}) => {
  const fr = useT();
  const [, img, mv = 'in', fx = 50, fy = 50, z = 1.04] = SH[k];
  const a = startOf(k), b = endOf(k);
  const A = f(a), B = f(b);
  if (fr < A || fr >= B + 5) return null;
  const fade = interpolate(fr, [B, B + 5], [1, 0], clamp);
  if (img === 'TRIPTYCH') return <AbsoluteFill style={{opacity: fade}}><Triptych a={a} /></AbsoluteFill>;
  if (mv === 'para') return <AbsoluteFill style={{opacity: fade}}><Para img={img} a={a} b={b} front={img === 'a07_jhei' ? 80 : undefined} /></AbsoluteFill>;
  if (mv === 'glide') return <AbsoluteFill style={{opacity: fade}}><Cut img={img} a={a} b={b} cuts={GLIDE[img]} glide /></AbsoluteFill>;
  const t = interpolate(fr, [A, B], [0, 1], clamp);
  const br = 0.018 * Math.sin((fr - A) / 22);
  let sc = z + (mv === 'in' ? t * 0.09 : mv === 'out' ? (1 - t) * 0.09 : 0.06) + br;
  const px = mv === 'pl' ? (0.5 - t) * 90 : mv === 'pr' ? (t - 0.5) * 90 : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG, opacity: fade}}>
      <AbsoluteFill style={{transform: `translateX(${px}px) scale(${sc})`, transformOrigin: `${fx + 2 * Math.sin(fr / 90)}% ${fy + 1.5 * Math.cos(fr / 120)}%`}}>
        <Img src={staticFile(`sil2/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <Haze />
    </AbsoluteFill>
  );
};

/* ================= TEXTOS: bloques centrados verticalmente ================= */
const XS = {R: 1400, L: 520, C: 960};
const Beat: React.FC<{i: number; j: number | 'end'; side?: 'R' | 'L' | 'C'; shade?: boolean; x?: number; dark?: boolean; children: React.ReactNode}> = ({i, j, side = 'R', shade = true, x, dark, children}) => {
  const fr = useT();
  const A = i === 0 ? 0 : ws(i) - 3, B = j === 'end' ? DURATION : ws(j) - 3;
  if (fr < A || fr >= B) return null;
  const out = interpolate(fr, [B - 4, B], [1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: out}}>
      {shade && <AbsoluteFill style={{background: side === 'C' ? 'radial-gradient(60% 55% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 75%)'
        : `linear-gradient(${side === 'R' ? 270 : 90}deg, rgba(0,0,0,${dark ? 0.85 : 0.66}) 0%, rgba(0,0,0,${dark ? 0.5 : 0.3}) 38%, rgba(0,0,0,0) 60%)`}} />}
      <div style={{position: 'absolute', left: (x ?? XS[side]) - 470, width: 940, top: 0, height: HEIGHT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, zIndex: 3}}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
const vis = (fr: number, at: number) => (fr < at - 1 ? 0 : 1);
const TBig: React.FC<{t: string; at: number; size?: number; color?: string; strikeAt?: number}> = ({t, at, size = 150, color = CREAM, strikeAt}) => {
  const fr = useT();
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
  const fr = useT(); const words = t.split(' ');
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
  const fr = useT(); const s = fr < at - 1 ? 0 : spr(fr, at, 11, 220);
  return (
    <div style={{transform: `scale(${0.6 + 0.4 * s}) ${flo(fr, at + 60)}`, opacity: Math.min(1, s * 2)}}>
      <div style={{background: bg, padding: `${size * 0.08}px ${size * 0.22}px ${size * 0.1}px`, boxShadow: '0 14px 40px rgba(0,0,0,0.5)',
        fontFamily: OSW, fontWeight: 700, fontSize: size, color, textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'nowrap'}}><span style={{opacity: appear(fr, at + 3, 7)}}>{t}</span></div>
    </div>
  );
};
const TSm: React.FC<{t: string; at: number; size?: number; color?: string; weight?: number}> = ({t, at, size = 34, color = CREAM, weight = 700}) => {
  const fr = useT(); const p = fr < at - 1 ? 0 : appear(fr, at, 10);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 12}px) ${flo(fr, at + 90)}`, fontFamily: SANS, fontWeight: weight, fontSize: size, color, letterSpacing: '0.02em', whiteSpace: 'nowrap', textShadow: '0 3px 16px rgba(0,0,0,0.85)'}}>{t}</div>;
};
const TCount: React.FC<{to: number; at: number; size?: number; pre?: string; color?: string}> = ({to, at, size = 220, pre = '', color = OR}) => {
  const fr = useT(); const p = interpolate(fr, [at, at + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}); const s = fr < at - 1 ? 0 : spr(fr, at, 13, 150);
  return <div style={{transform: `scale(${0.75 + 0.25 * s}) ${flo(fr, at)}`, opacity: Math.min(1, s * 1.4), fontFamily: ANTON, fontSize: size, color, lineHeight: 0.95, whiteSpace: 'nowrap', textShadow: '0 8px 40px rgba(0,0,0,0.5)'}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}</div>;
};
const TCheck: React.FC<{t: string; at: number}> = ({t, at}) => {
  const fr = useT(); const s = fr < at - 1 ? 0 : spr(fr, at, 15, 190);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, alignSelf: 'stretch', paddingLeft: 90, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 40}px) ${flo(fr, at)}`}}>
      <div style={{width: 52, height: 52, borderRadius: 26, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 28, color: DARKTXT}}>✓</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: CREAM, textShadow: '0 3px 16px rgba(0,0,0,0.85)'}}>{t}</div>
    </div>
  );
};
const TChips: React.FC<{items: [string, number][]; cols?: number; size?: number; w?: number}> = ({items, cols = 2, size = 34, w = 400}) => {
  const fr = useT();
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 22}}>
      {items.map(([t, at], k) => {
        const s = fr < at - 1 ? 0 : spr(fr, at, 13, 200);
        return <div key={k} style={{padding: '16px 18px', background: k === items.length - 1 ? OR : CARD, borderRadius: 14, border: '1.5px solid rgba(255,120,40,0.3)', textAlign: 'center',
          fontFamily: OSW, fontWeight: 700, fontSize: size, color: k === items.length - 1 ? DARKTXT : CREAM, textTransform: 'uppercase', opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s}) ${flo(fr, at)}`, whiteSpace: 'nowrap'}}>{t}</div>;
      })}
    </div>
  );
};
const TBubble: React.FC<{at: number; textAt: number}> = ({at, textAt}) => {
  const fr = useT(); const s = fr < at - 1 ? 0 : spr(fr, at, 14, 170);
  return (
    <div style={{opacity: Math.min(1, s * 1.4), transform: `scale(${0.85 + 0.15 * s}) ${flo(fr, 77)}`}}>
      <div style={{background: '#1E1713', border: '1.5px solid rgba(255,120,40,0.35)', borderRadius: '34px 34px 34px 8px', padding: '26px 36px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', maxWidth: 760}}>
        {fr < textAt ? (
          <div style={{display: 'flex', gap: 12, padding: '10px 4px'}}>
            {[0, 1, 2].map((k) => <div key={k} style={{width: 20, height: 20, borderRadius: 10, background: OR, opacity: 0.35 + 0.65 * Math.abs(Math.sin((fr + k * 4) / 6))}} />)}
          </div>
        ) : (
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 42, color: CREAM, lineHeight: 1.25}}>“Jhei, yo subo contenido… <span style={{color: OR}}>pero no me compran</span>”</div>
        )}
      </div>
    </div>
  );
};
const TSplit: React.FC = () => {
  const fr = useT();
  const a = interpolate(fr, [ws(391), ws(391) + 14], [0, 20], {...clamp, easing: ease});
  const b = interpolate(fr, [ws(398), ws(398) + 18], [0, 80], {...clamp, easing: ease});
  return (
    <div style={{width: 700, transform: flo(fr, 5)}}>
      <div style={{display: 'flex', height: 90, borderRadius: 12, overflow: 'hidden', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,120,40,0.3)'}}>
        <div style={{width: `${a}%`, background: OR}} /><div style={{width: `${b}%`, background: CREAM}} />
      </div>
      <div style={{display: 'flex', marginTop: 16}}>
        <div style={{width: '30%', opacity: a / 20}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: OR}}>tú</span><br /><span style={{fontFamily: ANTON, fontSize: 90, color: OR}}>20%</span></div>
        <div style={{flex: 1, textAlign: 'right', opacity: b / 80}}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: CREAM}}>la IA</span><br /><span style={{fontFamily: ANTON, fontSize: 90, color: CREAM}}>80%</span></div>
      </div>
    </div>
  );
};
/* Palabra clave en los acercamientos (centrada verticalmente, en el lado libre) */
function Kw({text, at, until, x = 1400}: {text: string; at: number; until: number; x?: number}) {
  const fr = useT(); if (fr < at || fr >= until) return null;
  const s = spr(fr, at, 10, 260);
  return (
    <div style={{position: 'absolute', left: x, top: 540, zIndex: 5, transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * s})`}}>
      <div style={{background: OR, padding: '10px 34px 14px', fontFamily: OSW, fontWeight: 700, fontSize: 110, color: DARKTXT, whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>{text}</div>
    </div>
  );
}

export const Reel: React.FC = () => {
  const muteVoice = !!(getInputProps() as any).muteVoice;
  return (
    <AbsoluteFill style={{background: BG}}>
      {SH.map((_, k) => <Plano key={k} k={k} />)}

      <Beat i={0} j={12}><TSer t="si tu negocio ya factura más de" at={0} size={50} /><TCount to={10000} at={ws(7)} pre="$" color={CREAM} /><TLab t="AL MES" at={ws(10)} /></Beat>
      <Beat i={12} j={21}><TSer t="en redes sociales todavía" at={ws(12)} color={CREAM} /><TLab t="NADIE SABE" at={ws(17)} size={100} /><TBig t="QUIÉN ERES" at={ws(19)} size={140} /></Beat>
      <Beat i={21} j={26} side="L"><TSer t="este video es" at={ws(21)} size={76} color={CREAM} /><TLab t="PARA TI" at={ws(24)} size={150} /></Beat>
      <Beat i={26} j={36} side="C"><TSer t="hoy no gana" at={ws(27)} color={CREAM} /><TBig t="EL MEJOR" at={ws(30)} size={150} strikeAt={ws(31) + 2} /><TLab t="GANA EL MÁS CONOCIDO" at={ws(33)} size={80} /></Beat>
      <Beat i={36} j={52} side="C"><TSer t="probablemente eres mejor que" at={ws(37)} color={CREAM} /><TLab t="LA MITAD" at={ws(43)} size={120} /><TSm t="de los que ves vendiendo en Instagram" at={ws(46)} /></Beat>
      <Beat i={52} j={62}><TSer t="la diferencia" at={ws(52)} /><TBig t="ELLOS SE DEJARON VER" at={ws(56)} size={92} /><TLab t="TÚ NO." at={ws(60)} size={120} bg={CREAM} /></Beat>
      <Beat i={62} j={72}><TSer t="soy" at={ws(62)} size={66} /><TBig t="JHEI TRUJILLO" at={ws(63)} size={130} /><TSm t="He trabajado con más de" at={ws(65)} /><TCount to={700} at={ws(70)} pre="+" size={200} /><TLab t="EMPRESARIOS" at={ws(71)} size={70} bg={CREAM} /></Beat>
      <Beat i={72} j={88}><TSer t="casi todos llegan con la misma frase" at={ws(73)} size={44} color={CREAM} /><TBubble at={ws(80)} textAt={ws(81)} /></Beat>
      <Beat i={88} j={98}><TSer t="subir contenido es solo" at={ws(91)} color={CREAM} /><TLab t="UNA PARTE" at={ws(96)} size={120} /></Beat>
      <Beat i={98} j={105} dark x={1660}><TSer t="es como abrir un" at={ws(98)} size={50} color={CREAM} /><TBig t="LOCAL" at={ws(102)} size={170} /></Beat>
      <Kw text="SIN LETRERO" at={ws(105)} until={ws(107)} />
      <Kw text="SIN VITRINA" at={ws(107)} until={ws(109)} />
      <Kw text="SIN CAJA" at={ws(109)} until={ws(113) - 3} />
      <Beat i={113} j={122} side="L"><TSer t="el problema no es" at={ws(113)} color={CREAM} /><TBig t="TU TALENTO" at={ws(117)} size={120} strikeAt={ws(119)} /><TSer t="tampoco" at={ws(119)} /><TBig t="TU PRODUCTO" at={ws(120)} size={120} strikeAt={ws(121) + 6} /></Beat>
      <Beat i={122} j={134} side="L" dark><TSer t="el problema es que no tienes una" at={ws(122)} size={42} color={CREAM} /><TBig t="ESTRATEGIA" at={ws(129)} size={130} /><TSer t="no tienes un" at={ws(130)} /><TLab t="SISTEMA" at={ws(133)} size={120} /></Beat>
      {/* Único texto arriba: el nombre del programa */}
      <Scene a={ms(134) - 90} b={ms(145) - 90}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 55%)'}} />
        <Small text="ESTO ES EXACTAMENTE LO QUE CONSTRUIMOS EN" at={ws(134)} x={960} y={80} size={30} color={OR} weight={800} />
        <Big text="MONETIZA" at={ws(142)} x={960} y={115} size={200} />
        <Ser text="tu talento" at={ws(142) + 6} x={960} y={300} size={110} />
      </Scene>
      <Beat i={145} j={155}><TSer t="es el mismo sistema" at={ws(145)} size={58} color={CREAM} /><TSer t="que usamos en nuestra" at={ws(149)} size={50} /><TLab t="PROPIA COMPAÑÍA" at={ws(152)} size={84} /></Beat>

      <Beat i={160} j={174}><TSm t="01 · VIRALIDAD" at={ws(160)} size={40} color={OR} weight={900} /><TSer t="cómo te descubren" at={ws(161)} color={CREAM} /><TSer t="frente a" at={ws(169)} size={46} /><TLab t="LAS PERSONAS CORRECTAS" at={ws(171)} size={66} /></Beat>
      <Beat i={174} j={180} side="C"><TBig t="NO SOLO MÁS PERSONAS" at={ws(174)} size={110} strikeAt={ws(178) + 4} /></Beat>
      <Beat i={180} j={189} x={1560}><TSm t="02 · COMUNIDAD" at={ws(180)} size={40} color={OR} weight={900} /><TSer t="cómo te conocen y confían en ti" at={ws(182)} size={50} color={CREAM} /></Beat>
      <Beat i={189} j={199} x={1560}><TSer t="porque nadie le compra a" at={ws(189)} color={CREAM} /><TBig t="ALGUIEN QUE" at={ws(194)} size={130} /><TLab t="ACABA DE CONOCER" at={ws(196)} size={84} /></Beat>
      <Beat i={199} j={205}><TSm t="03 · VENTAS" at={ws(199)} size={44} color={OR} weight={900} /><TBig t="CÓMO TE COMPRAN" at={ws(202)} size={120} /></Beat>
      <Beat i={205} j={208}><TSer t="convertimos" at={ws(205)} color={CREAM} /><TLab t="LAS VISTAS" at={ws(207)} size={120} /></Beat>
      <Beat i={208} j={211}><TLab t="LOS COMENTARIOS" at={ws(209)} size={100} /></Beat>
      <Beat i={211} j={213} side="C"><TLab t="Y LOS COMPARTIDOS" at={ws(212)} size={100} /></Beat>
      <Beat i={213} j={218}><TSer t="en" at={ws(213)} color={CREAM} /><TLab t="CONVERSACIONES" at={ws(214)} size={100} /></Beat>
      <Beat i={218} j={220}><TSer t="y esas conversaciones en" at={ws(216)} size={46} color={CREAM} /><TLab t="CLIENTES" at={ws(219)} size={130} /></Beat>
      <Beat i={220} j={224}><TSer t="vendas un producto" at={ws(220)} color={CREAM} /><TLab t="DIGITAL" at={ws(223)} size={140} /></Beat>
      <Beat i={224} j={226}><TLab t="FÍSICO" at={ws(225)} size={140} bg={CREAM} /></Beat>
      <Beat i={226} j={229}><TSer t="o un" at={ws(226)} color={CREAM} /><TLab t="SERVICIO" at={ws(228)} size={140} /></Beat>

      {/* Números reales: collage sobre los planos */}
      <Scene a={ms(229) - 90} b={ms(252) - 90}>
        <AbsoluteFill style={{background: 'rgba(10,6,5,0.45)'}} />
        <Beat i={229} j={236} side="C"><TSer t="lo que estás viendo en pantalla son" at={ws(229)} color={CREAM} /><TLab t="NÚMEROS REALES" at={ws(236)} size={110} /></Beat>
        {PAY.map(([s, d, x, y, w], k) => <Shot key={k} src={s} at={f(ms(238) + d * 0.85)} x={x} y={y} w={w} rot={(k % 2 ? 1 : -1) * (1 + (k % 3))} z={k + 2} />)}
      </Scene>
      <Scene a={ms(250) - 300} b={ms(252) - 90}>
        <AbsoluteFill style={{background: 'rgba(7,5,5,0.75)'}} />
        {SALES.map((a, k) => <Sale key={k} amt={a} at={f(ms(250) - 300) + k * 4} x={650} y={130 + k * 104} />)}
      </Scene>
      <Beat i={252} j={266} side="L"><TSer t="no te los muestro para impresionarte" at={ws(252)} size={42} /><TSer t="cuando hay un sistema, vender deja de ser" at={ws(262)} size={40} color={CREAM} /></Beat>
      <Beat i={266} j={271}><TBig t="SUERTE" at={ws(270)} size={220} strikeAt={ws(271)} /></Beat>
      <Beat i={271} j={276}><TSer t="y se vuelve un" at={ws(271)} color={CREAM} /><TLab t="PROCESO" at={ws(275)} size={150} /></Beat>
      <Beat i={276} j={280}><TSer t="¿cómo lo" at={ws(277)} size={100} color={CREAM} /><TLab t="HACEMOS?" at={ws(279)} size={140} /></Beat>
      <Beat i={280} j={300} x={1560}><TSm t="01 · NUESTRO SISTEMA CON IA" at={ws(280)} size={38} color={OR} weight={900} /><TSer t="predice qué va a funcionar" at={ws(288)} color={CREAM} /><TLab t="CON TUS CLIENTES" at={ws(293)} size={86} /><TSm t="antes de que publiques" at={ws(296)} size={40} /></Beat>
      <Beat i={300} j={304}><TLab t="ATRAES MÁS RÁPIDO" at={ws(301)} size={96} /></Beat>
      <Beat i={304} j={306}><TLab t="GENERAS CONFIANZA" at={ws(304)} size={96} bg={CREAM} /></Beat>
      <Beat i={306} j={322} x={1470}><TSer t="conviertes una comunidad" at={ws(306)} size={44} color={CREAM} /><TSer t="que confía en ti" at={ws(311)} size={44} color={CREAM} /><TSer t="en una" at={ws(316)} /><TLab t="COMUNIDAD QUE COMPRA" at={ws(318)} size={64} /></Beat>
      <Beat i={322} j={334}><TSm t="02 · NO LO HACES SOLO" at={ws(322)} size={42} color={OR} weight={900} /><TSer t="cada 15 días" at={ws(327)} size={66} color={CREAM} /><TLab t="CLASES EN VIVO" at={ws(331)} size={106} /></Beat>
      <Beat i={334} j={352}><TSer t="con expertos en" at={ws(334)} color={CREAM} /><TChips items={[['Estrategia', ws(337)], ['Marca personal', ws(339)], ['Copy', ws(342)], ['Diseño de productos', ws(344)], ['Ventas', ws(348)], ['Negocios', ws(351)]]} size={30} w={380} /></Beat>
      <Beat i={352} j={359} x={1640}><TSm t="03 · EN VIVO" at={ws(352)} size={42} color={OR} weight={900} /><TSer t="en esas clases" at={ws(354)} color={CREAM} /><TLab t="ELEGIMOS PERSONAS" at={ws(357)} size={64} /></Beat>
      <Beat i={359} j={372} side="R" dark x={1600}><TSer t="construimos su estrategia" at={ws(359)} size={46} color={CREAM} /><TLab t="CON SU NEGOCIO REAL" at={ws(365)} size={54} /><TBig t="FRENTE A TODOS" at={ws(369)} size={90} /></Beat>
      <Beat i={372} j={384} side="L"><TSer t="pero quiero ser muy claro" at={ws(372)} /><TBig t="ESTO NO ES PARA" at={ws(377)} size={110} /><TLab t="TODO EL MUNDO" at={ws(381)} size={100} bg={CREAM} /></Beat>
      <Beat i={384} j={402}><TSer t="usamos inteligencia artificial" at={ws(384)} size={52} color={CREAM} /><TSm t="pero te pedimos" at={ws(387)} /><TSplit /></Beat>
      {([[402, 416, 'Si crees que la IA', 'LO HACE TODO', 412], [416, 428, 'Si esperas resultados', 'DE UN DÍA PARA OTRO', 424],
        [428, 448, 'Si no estás dispuesto a', 'INVERTIR EN HERRAMIENTAS', 444], [448, 463, 'Si crees que nosotros', 'HAREMOS TODO POR TI', 459]] as [number, number, string, string, number][]).map(([a2, b2, top, big, no]) => (
        <Beat key={a2} i={a2} j={b2} x={1560}><TSer t={top} at={ws(a2)} color={CREAM} /><TBig t={big} at={ws(a2) + 8} size={big.length > 18 ? 84 : 110} strikeAt={ws(no)} /><TLab t="NO ES PARA TI" at={ws(no)} size={86} bg={RED} color="#fff" /></Beat>
      ))}
      <Beat i={463} j={480}><TSer t="es para empresarios que ya facturan" at={ws(463)} size={46} color={CREAM} /><TCount to={10000} at={ws(472)} pre="+$" size={200} /><TSm t="AL MES" at={ws(475)} size={44} weight={900} /><TSer t="y quieren" at={ws(477)} /><TLab t="ESCALAR" at={ws(479)} size={110} /></Beat>
      <Kw text="PELUQUERÍA" at={ws(481)} until={ws(483)} />
      <Kw text="TALLER" at={ws(483)} until={ws(487)} />
      <Kw text="FINANZAS" at={ws(487)} until={ws(489)} />
      <Kw text="TATUADOR" at={ws(489)} until={ws(491)} x={460} />
      <Kw text="MARCA DE ROPA" at={ws(491)} until={ws(495)} x={460} />
      <Kw text="CREADOR DE CONTENIDO" at={ws(495)} until={ws(498)} x={640} />
      <Beat i={498} j={502} side="C"><TSer t="no importa la" at={ws(498)} size={66} color={CREAM} /><TLab t="INDUSTRIA" at={ws(500)} size={120} /></Beat>
      <Beat i={502} j={517} x={1500}><TSer t="si tienes algo que la gente" at={ws(502)} size={44} color={CREAM} /><TSer t="quiere aprender o comprarte" at={ws(507)} size={44} color={CREAM} /><TBig t="HAY UN MERCADO" at={ws(512)} size={130} /><TLab t="ESPERANDO CONOCERTE" at={ws(515)} size={76} /></Beat>
      <Beat i={517} j={533}><TSer t="este es el siguiente paso" at={ws(518)} size={60} /><TSm t="Toca el botón debajo de este video" at={ws(523)} size={38} /></Beat>
      <Beat i={533} j={539} side="C" shade={false}><span /></Beat>
      <Scene a={ms(533) - 90} b={ms(539) - 90}><Cta at={ws(533)} /></Scene>
      <Beat i={539} j={551}><TSer t="en esa llamada" at={ws(539)} size={62} color={CREAM} /><TCheck t="Revisamos tu negocio" at={ws(542)} /><TCheck t="Vemos cómo estás hoy en redes" at={ws(546)} /></Beat>
      <Beat i={551} j={572} x={1600}><TSer t="te decimos con" at={ws(551)} size={62} color={CREAM} /><TLab t="HONESTIDAD" at={ws(555)} size={110} /><TSm t="si Monetiza tu Talento es para ti" at={ws(556)} size={34} /><TSer t="si no lo es, te lo decimos" at={ws(563)} size={44} /></Beat>
      <Beat i={572} j={581}><TSer t="hoy no gana" at={ws(572)} size={60} /><TBig t="EL MEJOR" at={ws(575)} size={170} strikeAt={ws(576)} /><TLab t="GANA EL MÁS CONOCIDO" at={ws(577)} size={70} /></Beat>
      <Beat i={581} j="end"><TSer t="haz que te" at={ws(581)} size={80} color={CREAM} /><TBig t="CONOZCAN" at={ws(584)} size={190} color={OR} /></Beat>
      <Scene a={ms(585) - 90} b={201600}><Cta at={ws(585)} /></Scene>

      <Audio src={staticFile('vo.wav')} volume={muteVoice ? 0 : 1} />
      <Audio src={staticFile('music.wav')} volume={(x) => duck(x)} />
      {SFX.map(([n, at, v], k) => (
        <Sequence key={k} from={Math.max(0, at)} durationInFrames={150}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * G} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

function Triptych({a}: {a: number}) {
  const fr = useT(); const A = f(a);
  const items: [string, string, string, number][] = [['a14_viral', 'VIRALIDAD', 'cómo te descubren', -60], ['a16_comunidad', 'COMUNIDAD', 'cómo confían en ti', -170], ['a18_trato', 'VENTAS', 'cómo te compran', -250]];
  const at = [ws(157), ws(158), ws(159)];
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: 'radial-gradient(60% 70% at 50% 55%, rgba(253,79,1,0.22), rgba(0,0,0,0) 70%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: HEIGHT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36}}>
        <TLab t="3 PARTES" at={ws(157) - 6} size={86} />
        <div style={{display: 'flex', gap: 70}}>
          {items.map(([img, label, sub, off], k) => {
            const s = spr(fr, at[0] - 4 + k * 7, 16, 140);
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
const CUTS_SFX: [string, number, number][] = SH.filter((s, k) => k > 0 && s[1] !== SH[k - 1][1]).map((s) => ['whoosh', ws(s[0]) - 5, 0.22] as [string, number, number]);
const SFX: [string, number, number][] = [
  ...CUTS_SFX,
  // dinero: caja registradora
  ['kaching', ws(7), 0.5], ['kaching', ws(219), 0.45], ['kaching', ws(223), 0.35], ['kaching', ws(236), 0.5], ['kaching', ws(243), 0.55], ['coin', ws(244), 0.35],
  ['notif', ws(250) - 9, 0.4], ['notif', ws(250) + 4, 0.3], ['notif', ws(250) + 8, 0.3], ['kaching', ws(318), 0.4], ['kaching', ws(472), 0.5],
  // no es para ti: error
  ['wrong', ws(412), 0.55], ['wrong', ws(424), 0.55], ['wrong', ws(444), 0.55], ['wrong', ws(459), 0.55], ['wrong', ws(381), 0.4],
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
  ['sparkle', ws(406), 0.4], ['tick', ws(416), 0.4], ['drone', ws(428), 0.25],
  ['hit2', ws(476), 0.35], ['pop', ws(481), 0.3], ['pop', ws(483), 0.3], ['pop', ws(487), 0.3], ['pop', ws(489), 0.3], ['pop', ws(491), 0.3], ['pop', ws(495), 0.3],
  ['crowd', ws(502), 0.25], ['applause', ws(512), 0.3], ['riser2', ws(533) - 50, 0.35], ['hit', ws(533), 0.45], ['pop', ws(542), 0.35], ['pop', ws(546), 0.35],
  ['hit2', ws(555), 0.35], ['strike', ws(576), 0.3], ['boom', ws(577), 0.45], ['applause', ws(581), 0.4], ['hit', ws(585), 0.45],
];
