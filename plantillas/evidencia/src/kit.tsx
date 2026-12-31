/* Estilo "Evidencia": cada frase tiene una imagen que la demuestra.
   Componentes reutilizables. Todo se maneja desde guion.json (tiempos en segundos del video). */
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {IT700, IT800, IT900, MANO} from './fontcss';

export type Marca = {color: string; oscuro: string; claro: string};

const css = [['IT', IT700, 700], ['IT', IT800, 800], ['IT', IT900, 900], ['Mano', MANO, 400]]
  .map(([f, u, w]) => `@font-face{font-family:'${f}';src:url(${u}) format('woff2');font-weight:${w};font-display:block}`)
  .join('');
export const Fuentes: React.FC = () => <style>{css}</style>;

export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
export const lerp = (x: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(x, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const out = Easing.out(Easing.cubic);
const borde = [[9, 0], [-9, 0], [0, 9], [0, -9], [6, 6], [-6, 6], [6, -6], [-6, -6]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(' ');

/* ---------- textura: grano + rayones (solo en gráficos, nunca sobre la cara) ---------- */
export const Textura: React.FC<{fuerza?: number}> = ({fuerza = 1}) => {
  const {f} = useT();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Img src={staticFile(`tex/grano${f % 4}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.42 * fuerza}} />
      <Img src={staticFile(`tex/rayones${Math.floor(f / 2) % 4}.png`)} style={{position: 'absolute', width: '100%', height: '100%', opacity: 0.55 * fuerza}} />
    </AbsoluteFill>
  );
};

/* ---------- corte seco con golpe de zoom ---------- */
export const Entrada: React.FC<{de: number; children: React.ReactNode}> = ({de, children}) => {
  const {t} = useT();
  return <AbsoluteFill style={{transform: `scale(${lerp(t - de, [0, 0.22], [1.09, 1], out)})`}}>{children}</AbsoluteFill>;
};

/* ---------- 1. cámara ---------- */
export const Camara: React.FC<{video: string; base?: number; origen?: string; golpes?: number[]; de: number; a: number}> = ({video, base = 1.04, origen = '50% 52%', golpes = [], de, a}) => {
  const {t} = useT();
  const punch = golpes.reduce((s, g) => (t >= g ? s + lerp(t - g, [0, 0.14], [0, 0.11], out) : s), 0);
  const drift = lerp(t, [de, a], [0, 0.045]);
  const hx = Math.sin(t * 2.1) * 5 + Math.sin(t * 4.7) * 2;
  const hy = Math.cos(t * 1.7) * 6 + Math.sin(t * 3.9) * 2;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${hx}px,${hy}px) scale(${base + drift + punch})`, transformOrigin: origen}}>
        <OffthreadVideo muted src={staticFile(video)} style={{width: 1080, height: 1920, filter: 'contrast(1.03) saturate(1.02)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- subtítulo: una palabra a la vez ---------- */
export type Palabra = {w: string; s: number; e: number};
export const Palabrita: React.FC<{words: Palabra[]; y: number; size?: number}> = ({words, y, size = 76}) => {
  const {t} = useT();
  let i = -1;
  for (let k = 0; k < words.length; k++) if (words[k].s <= t + 0.02) i = k;
  if (i < 0 || t > words[i].e + 0.45) return null;
  return (
    <div style={{position: 'absolute', top: y, left: 0, width: 1080, textAlign: 'center', fontFamily: 'IT', fontWeight: 700, fontSize: size, letterSpacing: -2, color: '#fff', textShadow: '0 2px 6px rgba(0,0,0,.75), 0 0 24px rgba(0,0,0,.55)'}}>
      {words[i].w}
    </div>
  );
};

/* ---------- 2. "A = B" a los lados de la persona ---------- */
export type Lado = {txt: string[]; t: number};
export const Ecuacion: React.FC<{izq: Lado; der: Lado; y?: number}> = ({izq, der, y = 1330}) => {
  const {t} = useT();
  const bloque = (l: Lado, x: number) =>
    t >= l.t ? (
      <div style={{position: 'absolute', left: x - 230, width: 460, top: y, textAlign: 'center', transform: `scale(${lerp(t - l.t, [0, 0.15], [1.25, 1], out)})`}}>
        {l.txt.map((s, k) => (
          <div key={k} style={{fontSize: k === 0 ? 104 : 66, lineHeight: 0.92}}>{s}</div>
        ))}
      </div>
    ) : null;
  return (
    <AbsoluteFill style={{fontFamily: 'IT', fontWeight: 800, letterSpacing: -3, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.6)'}}>
      {bloque(izq, 280)}
      {t >= der.t ? <div style={{position: 'absolute', top: y + 16, left: 490, width: 100, textAlign: 'center', fontSize: 110}}>=</div> : null}
      {bloque(der, 800)}
    </AbsoluteFill>
  );
};

/* ---------- 3. pantalla de texto: el fondo se invierte con cada palabra ---------- */
export type Linea = {txt: string; t: number; size: number; dx?: number};
export const Texto: React.FC<{lineas: Linea[]; marca: Marca}> = ({lineas, marca}) => {
  const {t} = useT();
  const n = lineas.filter((l) => l.t <= t + 0.02).length;
  const naranja = n % 2 === 1;
  const bg = naranja ? marca.color : marca.oscuro;
  const fg = naranja ? marca.claro : marca.color;
  const total = lineas.reduce((s, l) => s + l.size * 0.9, 0);
  let y = 920 - total / 2;
  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      {lineas.map((l, i) => {
        const top = y;
        y += l.size * 0.9;
        if (l.t > t + 0.02) return null;
        return (
          <div key={i} style={{position: 'absolute', top, left: l.dx ?? 0, width: 1080, textAlign: 'center', fontFamily: 'IT', fontWeight: 800, fontSize: l.size, lineHeight: 0.95, letterSpacing: -l.size * 0.045, color: fg, transform: `scale(${lerp(t - l.t, [0, 0.12], [1.18, 1], out)})`}}>
            {l.txt}
          </div>
        );
      })}
      <Textura fuerza={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 4. neón que se enciende ---------- */
export const Neon: React.FC<{de: number; lineas: string[]; marca: Marca}> = ({de, lineas, marca}) => {
  const {t, f} = useT();
  const d = t - de;
  const on = d < 0.16 ? 0 : d < 0.42 ? (random('n' + f) > 0.45 ? 1 : 0.15) : 1;
  return (
    <AbsoluteFill style={{background: '#2a1b14'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, #0b0705 0 9px, #4a3125 10px 12px, transparent 13px)', backgroundSize: '44px 44px', transform: `scale(${lerp(d, [0, 2], [1.12, 1.2])})`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 720px 520px at 50% 40%, rgba(255,122,26,${0.42 * on}), transparent 75%)`}} />
      <div style={{position: 'absolute', top: 540, width: 1080, textAlign: 'center', fontFamily: 'IT', fontWeight: 900, fontSize: 190, lineHeight: 0.98, letterSpacing: -4, transform: `scale(${lerp(d, [0, 1.2], [1, 1.07])})`}}>
        {lineas.map((l, i) => (
          <div key={i} style={{color: on > 0.5 ? '#fff3e6' : '#3a241a', textShadow: on > 0.5 ? `0 0 18px ${marca.color}, 0 0 55px ${marca.color}, 0 0 120px ${marca.color}` : 'none'}}>{l}</div>
        ))}
      </div>
      <Textura fuerza={0.7} />
    </AbsoluteFill>
  );
};

/* ---------- 5. la cifra escrita sobre un objeto real ---------- */
export type Rect = {x: number; y: number; w: number; h: number};
export const Objeto: React.FC<{de: number; a: number; img: string; panel: Rect; cifra: {txt: string; size: number}[]; nota?: string; zoom?: [number, number]; destello?: boolean; marca: Marca}> = ({de, a, img, panel, cifra, nota, zoom = [1, 1.12], destello, marca}) => {
  const {t, f} = useT();
  const d = t - de;
  const total = cifra.reduce((s, c) => s + c.txt.length, 0);
  let shown = Math.ceil(lerp(d, [0.08, 0.6], [0, total]));
  const cx = panel.x + panel.w / 2;
  const cy = panel.y + panel.h / 2;
  const flash = destello && d < 0.45 && Math.floor(f / 3) % 2 === 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${lerp(t, [de, a], zoom)})`, transformOrigin: `${cx}px ${cy}px`}}>
        <Img src={staticFile(img)} style={{width: 1080, height: 1920}} />
        <div style={{position: 'absolute', left: panel.x, top: panel.y, width: panel.w, height: panel.h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'IT', fontWeight: 900, color: '#17120f', lineHeight: 0.86, mixBlendMode: 'multiply'}}>
          {cifra.map((c, i) => {
            const v = c.txt.slice(0, Math.max(0, shown));
            shown -= c.txt.length;
            return (
              <div key={i} style={{fontSize: c.size, letterSpacing: -c.size * 0.05, height: c.size * 0.9, whiteSpace: 'nowrap'}}>{v}</div>
            );
          })}
          {nota ? (
            <div style={{fontFamily: 'Mano', fontWeight: 400, fontSize: panel.w * 0.13, marginTop: 40, textAlign: 'center', lineHeight: 1, transform: 'rotate(-4deg)', clipPath: `inset(-40% ${lerp(d, [0.55, 1.0], [105, -5])}% -40% -5%)`}}>{nota}</div>
          ) : null}
        </div>
      </AbsoluteFill>
      {flash ? <AbsoluteFill style={{background: marca.color, mixBlendMode: 'color'}} /> : null}
      <Textura fuerza={0.75} />
    </AbsoluteFill>
  );
};

/* ---------- 6. prueba: captura real con marcador ---------- */
export const Captura: React.FC<{de: number; a: number; img: string; recorte: number; marcar?: Rect; sticker?: string; marca: Marca}> = ({de, a, img, recorte, marcar, sticker, marca}) => {
  const {t} = useT();
  const d = t - de;
  const W = 900;
  const k = W / 1075;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#eee9e2,#c9c2b8)'}}>
      <div style={{position: 'absolute', left: 90, top: 300, width: W, height: recorte * k, overflow: 'hidden', borderRadius: 34, boxShadow: '0 40px 90px rgba(0,0,0,.45)', transform: `perspective(2200px) rotateY(${lerp(t, [de, a], [-9, 4])}deg) rotateX(3deg) scale(${lerp(t, [de, a], [0.98, 1.1])})`}}>
        <Img src={staticFile(img)} style={{width: W}} />
        {marcar ? (
          <div style={{position: 'absolute', left: marcar.x * k, top: marcar.y * k, width: marcar.w * k * lerp(d, [0.45, 0.85], [0, 1], out), height: marcar.h * k, background: marca.color, mixBlendMode: 'screen', opacity: 0.55}} />
        ) : null}
      </div>
      {sticker ? <Img src={staticFile(sticker)} style={{position: 'absolute', right: 40, top: 1180, width: 330, filter: `${borde} drop-shadow(0 18px 24px rgba(0,0,0,.4))`, transform: `scale(${lerp(d, [0.55, 0.7], [0, 1], Easing.out(Easing.back(2)))}) rotate(${8 + Math.sin(t * 5) * 2}deg)`}} /> : null}
      <Textura fuerza={0.55} />
    </AbsoluteFill>
  );
};

/* ---------- 7. collage: recorte con borde blanco sobre papel ---------- */
export const Collage: React.FC<{de: number; a: number; recorte: string; titulo: {txt: string; t: number; size: number}[]; nota?: {txt: string; t: number}; marca: Marca}> = ({de, a, recorte, titulo, nota, marca}) => {
  const {t, f} = useT();
  const d = t - de;
  const tic = Math.floor(f / 3); // movimiento a saltos, como recortes de papel
  const r = (s: string, amp: number) => (random(s + tic) - 0.5) * amp;
  return (
    <AbsoluteFill>
      <Img src={staticFile('tex/papel.jpg')} style={{width: 1080, height: 1920}} />
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(23,18,15,.13) 2px, transparent 2px), linear-gradient(90deg, rgba(23,18,15,.13) 2px, transparent 2px)', backgroundSize: '135px 135px'}} />
      <div style={{position: 'absolute', left: 170, top: 620, width: 820, height: 820, borderRadius: 410, background: marca.color, transform: `scale(${lerp(d, [0, 0.25], [0.3, 1], out)})`}} />
      <Img src={staticFile(recorte)} style={{position: 'absolute', bottom: -30, left: 90, width: 900, filter: `grayscale(1) contrast(1.12) ${borde} drop-shadow(0 26px 30px rgba(0,0,0,.35))`, transform: `translateY(${lerp(d, [0.05, 0.35], [500, 0], out)}px) rotate(${r('p', 1.4)}deg)`}} />
      <div style={{position: 'absolute', top: 200, width: 1080, textAlign: 'center', fontFamily: 'IT', fontWeight: 900, color: '#17120f', lineHeight: 0.9}}>
        {titulo.map((l, i) => (
          <div key={i} style={{fontSize: l.size, letterSpacing: -l.size * 0.05, opacity: t >= l.t ? 1 : 0, transform: `rotate(${i % 2 ? 1.5 : -2}deg) scale(${lerp(t - l.t, [0, 0.12], [1.35, 1], out)})`}}>{l.txt}</div>
        ))}
      </div>
      {nota && t >= nota.t ? (
        <div style={{position: 'absolute', left: 600, top: 640, width: 430, fontFamily: 'Mano', fontSize: 74, lineHeight: 1, color: '#17120f', textAlign: 'center', transform: `rotate(${-7 + r('n', 1)}deg)`, clipPath: `inset(-20% ${lerp(t - nota.t, [0, 0.4], [100, 0])}% -20% 0)`}}>{nota.txt}</div>
      ) : null}
      <Textura fuerza={0.9} />
    </AbsoluteFill>
  );
};

/* ---------- 8. macro de pantalla ---------- */
export const Macro: React.FC<{de: number; a: number; palabras: string[]; marca: Marca}> = ({de, a, palabras, marca}) => {
  const {t} = useT();
  return (
    <AbsoluteFill style={{background: '#0b0c0d', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `rotate(-7deg) scale(${lerp(t, [de, a], [1.5, 2.1])}) translateX(${lerp(t, [de, a], [90, -90])}px)`, fontFamily: 'IT', fontWeight: 900, fontSize: 130, color: '#cfd2d4', whiteSpace: 'nowrap', textShadow: `-5px 0 ${marca.color}, 5px 0 #1fb6c9`, filter: 'blur(1.2px)'}}>
        {Array.from({length: 13}).map((_, i) => (
          <div key={i} style={{marginLeft: -((i * 217) % 700), lineHeight: 1.18, opacity: i % 3 === 0 ? 1 : 0.45}}>
            {Array.from({length: 4}).map((__, j) => palabras[(i + j) % palabras.length]).join('  ·  ')}
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, transparent 0 3px, rgba(0,0,0,.82) 5px)', backgroundSize: '11px 11px'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,.8))'}} />
      <Textura fuerza={0.8} />
    </AbsoluteFill>
  );
};
