import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing, getInputProps} from 'remotion';
import data from './words.json';

/* Estilo "Collage editorial B/N": A-roll con punch-ins, subtítulos serif fina, palabras clave sans,
   cutaways de collage blanco y negro con transición a PiP, placas oscuras y círculos comparativos. */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
const W = data.words as {w: string; s: number; e: number}[];
export const DURATION = Math.ceil(73.6 * FPS);
const f = (ms: number) => Math.round((ms / 1000) * FPS);
const ws = (i: number) => f(W[i].s);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const SERIF = '"Cormorant Garamond", "Times New Roman", serif';
const SANS = '"Archivo Black", "Arial Black", sans-serif';

const FONT_CSS = `
@font-face{font-family:"Cormorant Garamond";font-weight:500;src:url(${staticFile('fonts/f0.woff2')}) format("woff2");}
@font-face{font-family:"Archivo Black";font-weight:400;src:url(${staticFile('fonts/f1.woff2')}) format("woff2");}`;

/* ---------- Línea de tiempo ---------- */
type Kind = 'A' | 'C' | 'P' | 'O';
// A = A-roll (zoom: 1 abierto, 2 cerrado), C = collage con PiP, P = placa oscura, O = círculos
type Seg = {at: number; kind: Kind; z?: number; img?: string; title?: string};
const T = (s: number) => Math.round(s * FPS);
const SEGS: Seg[] = [
  {at: 0, kind: 'A', z: 1},
  {at: T(2.54), kind: 'A', z: 2},
  {at: T(4.5), kind: 'A', z: 1},
  {at: ws(16), kind: 'A', z: 2},
  {at: ws(22), kind: 'A', z: 1},
  {at: ws(26), kind: 'C', img: 'c1_balanza'},
  {at: ws(51), kind: 'A', z: 2},
  {at: ws(63), kind: 'C', img: 'c2_bascula'},
  {at: ws(86), kind: 'A', z: 1},
  {at: ws(92), kind: 'P', img: 'p_proveedores', title: 'PROVEEDORES'},
  {at: ws(96), kind: 'C', img: 'c3_proveedor'},
  {at: ws(116), kind: 'P', img: 'p_clientes', title: 'CLIENTES'},
  {at: ws(121), kind: 'A', z: 2},
  {at: ws(132), kind: 'A', z: 1},
  {at: ws(150), kind: 'A', z: 2},
  {at: ws(162), kind: 'P', img: 'p_equipo', title: 'TU EQUIPO'},
  {at: ws(167), kind: 'C', img: 'c5_extra'},
  {at: ws(189), kind: 'A', z: 1},
  {at: ws(193), kind: 'O', img: 'c6_dark'},
  {at: ws(208), kind: 'A', z: 2},
  {at: ws(215), kind: 'A', z: 1},
  {at: ws(222), kind: 'A', z: 2},
];
const segAt = (fr: number) => {
  let k = 0;
  for (let i = 0; i < SEGS.length; i++) if (SEGS[i].at <= fr) k = i;
  return k;
};
const segEnd = (k: number) => (k + 1 < SEGS.length ? SEGS[k + 1].at : DURATION);

/* Palabras clave (reemplazan el subtítulo) */
const KEYS: [number, number, string][] = [
  [8, 10, 'MUY INJUSTAS'],
  [25, 26, 'JUSTICIA'],
  [49, 51, 'LO QUE DEBE SER'],
  [84, 86, '950 GRAMOS'],
  [113, 116, 'INJUSTO'],
  [160, 162, 'SER INJUSTO'],
  [182, 184, 'RECONOCER'],
  [213, 215, 'SER JUSTO'],
  [224, 227, 'EMPRESA PRÓSPERA'],
];
const keyAt = (fr: number) => KEYS.find(([a, b]) => fr >= ws(a) - 2 && fr < (b < W.length ? ws(b) : DURATION));

/* Subtítulos de 1–3 palabras */
const CAPS = (() => {
  const out: {a: number; t: string}[] = [];
  let cur: number[] = [];
  const flush = () => { if (cur.length) { out.push({a: ws(cur[0]), t: cur.map((i) => W[i].w.replace(/[¿?¡!,.]/g, '')).join(' ').toLowerCase()}); cur = []; } };
  W.forEach((w, i) => {
    if (cur.length && (cur.length >= 3 || W[i].s - W[i - 1].e > 220)) flush();
    cur.push(i);
    if (/[.,?!]$/.test(w.w)) flush();
  });
  flush();
  return out;
})();

/* ---------- A-roll ---------- */
const PIP = {x: 708, y: 70, w: 316, h: 400, r: 30};
const Aroll: React.FC<{fr: number}> = ({fr}) => {
  const k = segAt(fr);
  const seg = SEGS[k];
  // zoom del último plano A-roll vigente
  let z = 1;
  for (let i = k; i >= 0; i--) if (SEGS[i].kind === 'A') { z = SEGS[i].z ?? 1; break; }
  const isPip = seg.kind === 'C';
  const p = isPip ? interpolate(fr, [seg.at, seg.at + 9], [0, 1], {...clamp, easing: ease}) : 0;
  const hidden = seg.kind === 'P' || seg.kind === 'O';
  if (hidden) return null;
  const rx = interpolate(p, [0, 1], [0, PIP.x]), ry = interpolate(p, [0, 1], [0, PIP.y]);
  const rw = interpolate(p, [0, 1], [WIDTH, PIP.w]), rh = interpolate(p, [0, 1], [HEIGHT, PIP.h]);
  const rad = interpolate(p, [0, 1], [0, PIP.r]);
  // encuadre: completo (zoom z) → PiP centrado en la cara
  const zoomFull = z === 2 ? 1.28 : 1.0;
  const drift = 1 + 0.012 * Math.sin(fr / 40);
  const vwFull = WIDTH * zoomFull * drift, vhFull = HEIGHT * zoomFull * drift;
  const fullL = (WIDTH - vwFull) / 2, fullT = HEIGHT * 0.28 - vhFull * 0.28;
  const vwPip = PIP.w * 1.9, vhPip = vwPip * (HEIGHT / WIDTH);
  const pipL = (PIP.w - vwPip) / 2, pipT = PIP.h * 0.42 - vhPip * 0.2;
  const vw = interpolate(p, [0, 1], [vwFull, vwPip]), vh = interpolate(p, [0, 1], [vhFull, vhPip]);
  const vl = interpolate(p, [0, 1], [fullL, pipL]), vt = interpolate(p, [0, 1], [fullT, pipT]);
  const blur = p > 0 && p < 1 ? Math.sin(p * Math.PI) * 6 : 0;
  return (
    <div style={{position: 'absolute', left: rx, top: ry, width: rw, height: rh, overflow: 'hidden', borderRadius: rad, zIndex: 4,
      boxShadow: p > 0 ? `0 18px 50px rgba(0,0,0,${0.35 * p})` : 'none', filter: blur ? `blur(${blur}px)` : undefined}}>
      <OffthreadVideo src={staticFile('aroll.mp4')} muted style={{position: 'absolute', left: vl, top: vt, width: vw, height: vh,
        filter: 'saturate(0.86) contrast(1.06) brightness(0.97)'}} />
      <AbsoluteFill style={{background: 'rgba(90,120,150,0.07)', mixBlendMode: 'soft-light'}} />
    </div>
  );
};

/* ---------- Collage ---------- */
const Collage: React.FC<{fr: number; img: string; a: number; b: number}> = ({fr, img, a, b}) => {
  const p = interpolate(fr, [a, a + 12], [0, 1], {...clamp, easing: ease});
  const z = interpolate(fr, [a, b], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#d9d9d9'}}>
      <Img src={staticFile(`img/${img}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
        transform: `translateY(${(1 - p) * 140}px) scale(${z})`, filter: `blur(${(1 - p) * 16}px)`, opacity: Math.min(1, p * 1.6)}} />
    </AbsoluteFill>
  );
};
const Plate: React.FC<{fr: number; img: string; title: string; a: number; b: number}> = ({fr, img, title, a, b}) => {
  const z = interpolate(fr, [a, b], [1.02, 1.08], clamp);
  const t = interpolate(fr, [a, a + 8], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#141414'}}>
      <Img src={staticFile(`img/${img}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 72, color: '#fff', letterSpacing: '0.01em',
        opacity: t, transform: `translateY(${(1 - t) * 20}px)`}}>{title}</div>
    </AbsoluteFill>
  );
};
const Circles: React.FC<{fr: number; a: number; b: number}> = ({fr, a, b}) => {
  const z = interpolate(fr, [a, b], [1.0, 1.05], clamp);
  const items: [string, string, number, number, string][] = [['k1_kilo', 'Un kilo', ws(197), 300, '50% 60%'], ['c2_bascula', '900 gramos', ws(205), 780, '45% 62%']];
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#141414'}}>
      <Img src={staticFile('img/c6_dark.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      {items.map(([img, label, at, x, pos], k) => {
        const s = interpolate(fr, [at - 3, at + 9], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
        return (
          <div key={k} style={{position: 'absolute', left: x - 130, top: 330, width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
            opacity: Math.min(1, s * 1.5), transform: `scale(${0.6 + 0.4 * s})`}}>
            <div style={{width: 240, height: 240, borderRadius: 120, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 16px 40px rgba(0,0,0,0.6)'}}>
              <Img src={staticFile(`img/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: img === 'c2_bascula' ? 'scale(1.9)' : 'scale(1.1)'}} />
            </div>
            <div style={{fontFamily: SERIF, fontSize: 54, color: '#fff'}}>{label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* Post-it que se escribe solo */
const Note: React.FC<{fr: number; lines: [string, number][]; x: number; y: number; from: number}> = ({fr, lines, x, y, from}) => {
  const s = interpolate(fr, [from, from + 10], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
  if (fr < from) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 380, minHeight: 250, padding: '30px 30px 26px', background: '#f7f7f5', zIndex: 3,
      boxShadow: '0 20px 40px rgba(0,0,0,0.28)', transform: `rotate(-2deg) scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), display: 'flex', flexDirection: 'column', gap: 12}}>
      {lines.map(([t, at], k) => {
        const n = Math.max(0, Math.floor((fr - at) * 1.4));
        return <div key={k} style={{fontFamily: SERIF, fontSize: 36, lineHeight: 1.15, color: '#1a1a1a'}}>{fr >= at ? '• ' + t.slice(0, n) : ''}</div>;
      })}
    </div>
  );
};

/* Etiqueta del tema (gancho) */
const Tag: React.FC<{fr: number}> = ({fr}) => {
  const s = interpolate(fr, [2, 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))});
  const out = interpolate(fr, [T(4.3), T(4.5)], [1, 0], clamp);
  if (fr > T(4.5)) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', zIndex: 6, opacity: Math.min(s, out)}}>
      <div style={{background: '#fff', borderRadius: 18, padding: '18px 34px', fontFamily: SANS, fontSize: 54, color: '#111', transform: `scale(${0.8 + 0.2 * s})`,
        boxShadow: '0 12px 30px rgba(0,0,0,0.35)'}}>JUSTICIA</div>
    </div>
  );
};

/* Subtítulo / palabra clave */
const Caption: React.FC<{fr: number}> = ({fr}) => {
  const seg = SEGS[segAt(fr)];
  if (seg.kind === 'P' || seg.kind === 'O') return null;
  const key = keyAt(fr);
  const y = 1270;
  if (key) {
    const s = interpolate(fr, [ws(key[0]) - 2, ws(key[0]) + 5], [0, 1], {...clamp, easing: ease});
    return <div style={{position: 'absolute', top: y, left: 40, right: 40, textAlign: 'center', fontFamily: SANS, fontSize: key[2].length > 12 ? 62 : 74, color: '#fff', zIndex: 7,
      textShadow: '0 4px 24px rgba(0,0,0,0.55)', opacity: s, transform: `scale(${0.92 + 0.08 * s})`}}>{key[2]}</div>;
  }
  let c = CAPS[0];
  for (const x of CAPS) if (x.a <= fr) c = x;
  if (fr < c.a) return null;
  const last = CAPS[CAPS.length - 1];
  if (c === last && fr > f(W[W.length - 1].e) + 15) return null;
  return <div style={{position: 'absolute', top: y + 10, left: 40, right: 40, textAlign: 'center', fontFamily: SERIF, fontSize: 58, color: '#fff', zIndex: 7,
    textShadow: '0 2px 18px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.6)'}}>{c.t}</div>;
};

export const Reel: React.FC = () => {
  const fr = useCurrentFrame();
  const muteVoice = !!(getInputProps() as any).muteVoice;
  const k = segAt(fr);
  const seg = SEGS[k];
  const a = seg.at, b = segEnd(k);
  return (
    <AbsoluteFill style={{background: '#111'}}>
      <style>{FONT_CSS}</style>
      {seg.kind === 'C' && <Collage fr={fr} img={seg.img!} a={a} b={b} />}
      {seg.kind === 'P' && <Plate fr={fr} img={seg.img!} title={seg.title!} a={a} b={b} />}
      {seg.kind === 'O' && <Circles fr={fr} a={a} b={b} />}
      {seg.img === 'c1_balanza' && <Note fr={fr} x={60} y={150} from={ws(34) - 4} lines={[['no es si está bien o mal', ws(35)], ['es lo que debe ser', ws(45)]]} />}
      {seg.img === 'c2_bascula' && <Note fr={fr} x={60} y={150} from={ws(79) - 4} lines={[['1 kilo', ws(81)], ['950 gramos', ws(84)]]} />}
      {seg.img === 'c3_proveedor' && <Note fr={fr} x={60} y={150} from={ws(105) - 4} lines={[['valor justo', ws(106)], ['pagar menos = injusto', ws(110)]]} />}
      {seg.img === 'c5_extra' && <Note fr={fr} x={60} y={150} from={ws(172) - 4} lines={[['hizo más de lo pedido', ws(173)], ['reconócelo', ws(182)]]} />}
      <Aroll fr={fr} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '512px', opacity: 0.04, mixBlendMode: 'screen', zIndex: 5}} />
      <Tag fr={fr} />
      <Caption fr={fr} />
      <Audio src={staticFile('vo.wav')} volume={muteVoice ? 0 : 1} />
      <Audio src={staticFile('music.wav')} volume={0.11} />
      {SFX.map(([n, at, v], i) => (
        <Sequence key={i} from={Math.max(0, at)} durationInFrames={60}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v * 0.06} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

const SFX: [string, number, number][] = [
  ...SEGS.filter((s) => s.kind === 'C').map((s) => ['whoosh', s.at - 2, 0.25] as [string, number, number]),
  ...SEGS.filter((s) => s.kind === 'P').map((s) => ['hit2', s.at, 0.25] as [string, number, number]),
  ['pop', 2, 0.35], ['pop', ws(197), 0.35], ['pop', ws(205), 0.35],
  ['typing', ws(35), 0.3], ['typing', ws(81), 0.3], ['typing', ws(106), 0.3], ['typing', ws(173), 0.3],
  ...KEYS.map(([a]) => ['tick', ws(a), 0.25] as [string, number, number]),
];
