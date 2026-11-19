import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, Easing, delayRender, continueRender, getInputProps,
} from 'remotion';
import {FONT_CSS} from './fontcss';
import data from './words.json';

/* ---------- Fuentes locales ---------- */
const SANS = 'Inter';
const SERIF = "'Instrument Serif'";
if (typeof document !== 'undefined' && !document.getElementById('local-fonts')) {
  const st = document.createElement('style');
  st.id = 'local-fonts';
  st.textContent = FONT_CSS.replace(/url\(((?:f|is)\d+\.woff2)\)/g, (_, n) => `url(${staticFile('fonts/' + n)})`);
  document.head.appendChild(st);
  const h = delayRender('fonts');
  Promise.all(['500 40px Inter', '700 40px Inter', '800 40px Inter', '400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"']
    .map((x) => document.fonts.load(x, 'áéíóúñ¿?“”'))).then(() => continueRender(h)).catch(() => continueRender(h));
}

const FPS = 30;
const W = data.words as {w: string; s: number; e: number}[];
export const DURATION = Math.ceil((data.dur / 1000) * FPS);
const f = (ms: number) => Math.round((ms / 1000) * FPS);
const ws = (i: number) => f(W[i].s);
const R = (a: number, b: number) => Array.from({length: b - a + 1}, (_, k) => a + k);
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const BLUE = '#1e3cf0';
const PAPER = '#f6f6f3';
const INK = '#0c0c0e';

/* ---------- Texto: palabra grande + palabras pequeñas montadas ---------- */
const Wd: React.FC<{i: number; from: number; font: 'sans' | 'serif'; size: number; weight?: number; color: string; strike?: number}> = ({i, from, font, size, weight, color}) => {
  const fr = useCurrentFrame();
  const at = ws(i) - from;
  const p = interpolate(fr, [at - 1, at + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <span style={{
      opacity: p, filter: `blur(${(1 - p) * 5}px)`, display: 'inline-block',
      fontFamily: font === 'serif' ? SERIF : SANS, fontSize: size,
      fontWeight: font === 'serif' ? 400 : weight ?? 500, color,
      letterSpacing: font === 'serif' ? (size > 80 ? '-0.035em' : '-0.01em') : size > 80 ? '-0.055em' : '-0.02em',
      marginRight: size > 80 ? '0.16em' : '0.24em', whiteSpace: 'pre',
    }}>{W[i].w}</span>
  );
};
type StackP = {pre?: number[]; main: number[]; post?: number[]; serif?: boolean; size?: number; color?: string; small?: string; from: number; mainColor?: string};
const txt = (ids?: number[]) => (ids ?? []).map((i) => W[i].w).join(' ');
const estW = (t: string, size: number, serif: boolean) => t.length * size * (serif ? 0.42 : 0.56);
const Stack: React.FC<StackP> = ({pre, main, post, serif, size: size0 = 150, color = '#fff', small, from, mainColor}) => {
  const fr = useCurrentFrame();
  const at = ws(main[0]) - from;
  const sc = interpolate(fr, [at - 1, at + 6], [1.06, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  // la palabra grande nunca más ancha que 960 px
  const size = Math.min(size0, Math.floor(960 / Math.max(1, txt(main).length * (serif ? 0.42 : 0.56))));
  const smallSize = Math.max(30, Math.round(size * 0.24));
  const mainW = estW(txt(main), size, !!serif);
  const preLong = !!pre && estW(txt(pre), smallSize, false) > Math.min(mainW * 0.92, 900);
  const postLong = !!post && estW(txt(post), smallSize, false) > Math.min(mainW * 0.7, 900);
  const smallLine = (ids: number[]) => ids.map((i) => <Wd key={i} i={i} from={from} font="sans" size={smallSize} color={small ?? color} />);
  return (
    <div style={{position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 0.92, textAlign: 'center', maxWidth: 980}}>
      {pre && preLong && (
        <div style={{maxWidth: 940, whiteSpace: 'normal', lineHeight: 1.15, marginBottom: Math.round(size * 0.02)}}>{smallLine(pre)}</div>
      )}
      {pre && !preLong && (
        <div style={{position: 'absolute', left: '4%', bottom: '86%', whiteSpace: 'nowrap', lineHeight: 1}}>{smallLine(pre)}</div>
      )}
      <div style={{transform: `scale(${sc})`, whiteSpace: 'nowrap'}}>
        {main.map((i) => <Wd key={i} i={i} from={from} font={serif ? 'serif' : 'sans'} size={size} weight={700} color={mainColor ?? color} />)}
      </div>
      {post && postLong && (
        <div style={{maxWidth: 940, whiteSpace: 'normal', lineHeight: 1.15, marginTop: Math.round(size * 0.04)}}>{smallLine(post)}</div>
      )}
      {post && !postLong && (
        <div style={{position: 'absolute', left: '50%', top: '90%', transform: 'translateX(-30%)', whiteSpace: 'nowrap', lineHeight: 1}}>{smallLine(post)}</div>
      )}
    </div>
  );
};
const Place: React.FC<{y: number; children: React.ReactNode; shadow?: boolean}> = ({y, children, shadow}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center',
    textShadow: shadow ? '0 2px 30px rgba(0,0,0,0.5)' : 'none'}}>{children}</div>
);

/* ---------- Piezas visuales ---------- */
const Grain: React.FC<{o?: number}> = ({o = 1}) => {
  const fr = useCurrentFrame();
  return <Img src={staticFile('grain.png')} style={{position: 'absolute', width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: o,
    transform: `translate(${(fr * 37) % 7 - 3}px, ${(fr * 53) % 7 - 3}px) scale(1.01)`}} />;
};
const Vignette: React.FC<{a?: number}> = ({a = 0.6}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 65% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,${a}) 100%)`}} />
);
const Card: React.FC<{src: string; w: number; x?: number; y: number; at?: number; still?: boolean; rate?: number; startFrom?: number}> = ({src, w, x, y, at = 0, still, rate = 1, startFrom = 0}) => {
  const fr = useCurrentFrame();
  const p = spring({frame: fr - at, fps: FPS, config: {damping: 200, mass: 0.5}, durationInFrames: 10});
  const h = (w * 3) / 4;
  const zoom = 1.02 + 0.06 * interpolate(fr, [at, at + 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (fr < at) return null;
  const media: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`};
  return (
    <div style={{position: 'absolute', left: x ?? (1080 - w) / 2, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden',
      transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`, opacity: p, boxShadow: '0 30px 80px rgba(0,0,0,0.45)'}}>
      {still ? <Img src={staticFile(src)} style={{...media, filter: 'grayscale(1) contrast(1.1)'}} />
        : <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} startFrom={startFrom} style={media} />}
      <Grain o={0.9} />
    </div>
  );
};

/* ---------- Escenas ---------- */
type Sc = {from: number; to: number; el: React.ReactNode; aroll?: boolean};

const Blue: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: BLUE}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 50%, rgba(255,255,255,0.06), rgba(0,0,0,0.18))'}} />
    {children}<Grain o={0.8} />
  </AbsoluteFill>
);
const White: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: PAPER}}>{children}<Grain o={0.5} /></AbsoluteFill>
);
const Black: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#050506'}}>{children}<Grain o={0.6} /></AbsoluteFill>
);

/* ---------- Escenas especiales ---------- */
const Mind: React.FC<{from: number; pre: number[]; main: number[]; post: number[]; labels: string[]}> = ({from, pre, main, post, labels}) => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 200}, durationInFrames: 14});
  const cx = 555, cy = 1259;
  const rings = [210, 300, 390];
  const dots = [{r: 300, a0: -40}, {r: 390, a0: 160}, {r: 210, a0: 70}];
  return (
    <AbsoluteFill style={{background: BLUE}}>
      <AbsoluteFill style={{transform: `scale(${interpolate(sp, [0, 1], [1.12, 1])})`}}>
        <Img src={staticFile('head_stip.png')} style={{width: '100%', height: '100%'}} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {rings.map((r, k) => {
            const p = interpolate(fr, [3 + k * 3, 20 + k * 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
            return <circle key={k} cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2}
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(${-120 + k * 40} ${cx} ${cy})`} />;
          })}
          {dots.map((d, k) => {
            const a = ((d.a0 + fr * (k % 2 ? -0.9 : 0.7)) * Math.PI) / 180;
            const x = cx + Math.cos(a) * d.r, y = cy + Math.sin(a) * d.r;
            const p = interpolate(fr, [14 + k * 8, 20 + k * 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <g key={k} opacity={p}>
                <circle cx={x} cy={y} r={11} fill="#fff" />
                {labels[k] && <text x={x + 22} y={y + 10} fill="#fff" fontFamily="Inter" fontWeight={500} fontSize={32}>{labels[k]}</text>}
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <Place y={360}><Stack pre={pre} main={main} post={post} serif size={210} from={from} /></Place>
      <Grain o={0.7} />
    </AbsoluteFill>
  );
};

const Glow: React.FC<{from: number; pre: number[]; main: number[]; post?: number[]}> = ({from, pre, main, post}) => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 200, mass: 0.8}, durationInFrames: 24});
  const ring = interpolate(fr, [4, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const a = ((-90 + fr * 4) * Math.PI) / 180;
  const cx = 540, cy = 960, r = 330;
  return (
    <White>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(30,60,240,${0.95 * sp}) 0%, rgba(30,60,240,${0.55 * sp}) ${18 + 14 * sp}%, rgba(30,60,240,0) ${40 + 22 * sp}%)`,
        transform: `scale(${0.7 + 0.3 * sp + Math.sin(fr / 14) * 0.02})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(20,30,90,0.55)" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-90 ${cx} ${cy})`} />
        <circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={12} fill={BLUE} opacity={ring} />
      </svg>
      <Place y={860}><Stack pre={pre} main={main} post={post} serif size={260} color="#ffffff" from={from} /></Place>
    </White>
  );
};

const TopLine: React.FC<{ids: number[]; from: number}> = ({ids, from}) => (
  <Place y={300}><div style={{maxWidth: 940, textAlign: 'center', lineHeight: 1.2}}>{ids.map((i) => <Wd key={i} i={i} from={from} font="sans" size={40} color="rgba(255,255,255,0.75)" />)}</div></Place>
);

/* Escena de archivo: tarjeta + texto; texts = [{at(ms), stack props}] */
type T = {t: number; pre?: number[]; main: number[]; post?: number[]; serif?: boolean; size?: number};
const ArchScene: React.FC<{from: number; to: number; src: string; texts: T[]; top?: number[]}> = ({from, to, src, texts, top}) => (
  <Black>
    <Card src={src} w={1000} y={480} />
    {top && <TopLine ids={top} from={f(from)} />}
    {texts.map((t, k) => {
      const end = k + 1 < texts.length ? texts[k + 1].t : to;
      return (
        <Sequence key={k} from={f(t.t) - f(from)} durationInFrames={f(end) - f(t.t)} layout="none">
          <Place y={1380}><Stack pre={t.pre} main={t.main} post={t.post} serif={t.serif ?? true} size={t.size ?? 200} from={f(t.t)} /></Place>
        </Sequence>
      );
    })}
  </Black>
);

const SCENES: Sc[] = [
  {from: 0, to: 2160, aroll: true, el: (
    <>
      <Sequence durationInFrames={f(1760)} layout="none"><Place y={1180} shadow><Stack pre={[0, 1]} main={[2]} post={[3, 4, 5]} size={190} from={0} /></Place></Sequence>
      <Sequence from={f(1760)} layout="none"><Place y={1180} shadow><Stack main={[6]} serif size={270} from={f(1760)} /></Place></Sequence>
    </>)},
  {from: 2160, to: 3425, el: <White><Place y={860}><Stack pre={R(7, 10)} main={[11]} serif size={240} color={INK} from={f(2160)} /></Place></White>},
  {from: 3425, to: 4725, el: <Blue><Place y={860}><Stack pre={R(12, 15)} main={[16, 17]} serif size={220} from={f(3425)} /></Place></Blue>},
  {from: 4725, to: 6238, el: <White><Place y={860}><Stack pre={R(18, 21)} main={[22]} post={[23, 24]} size={160} color={INK} mainColor={BLUE} from={f(4725)} /></Place></White>},
  {from: 6238, to: 8809, aroll: true, el: <Place y={1200} shadow><Stack pre={R(25, 29)} main={[30]} post={R(31, 33)} size={170} from={f(6238)} /></Place>},
  {from: 8809, to: 10104, el: <Blue><Place y={800}><Stack pre={[34, 35, 36]} main={[37]} serif size={330} from={f(8809)} /></Place></Blue>},
  {from: 10104, to: 12820, el: <ArchScene from={10104} to={12820} src="clips/multitud.mp4" texts={[{t: 10104, pre: [38], main: [39], post: [40, 41], size: 170}]} />},
  {from: 12820, to: 14798, aroll: true, el: <Place y={1200} shadow><Stack pre={R(42, 49)} main={[50]} serif size={230} from={f(12820)} /></Place>},
  {from: 14798, to: 19274, el: (
    <White>
      <Place y={680}><Stack pre={R(51, 54)} main={[55]} post={[56, 57]} size={170} color={INK} mainColor={BLUE} from={f(14798)} /></Place>
      <Place y={1000}><Stack pre={R(58, 61)} main={[62, 63]} serif size={130} color={INK} from={f(14798)} /></Place>
    </White>)},
  {from: 19274, to: 22568, el: <Mind from={f(19274)} pre={R(64, 67)} main={[68]} post={R(69, 73)} labels={['tu marca', 'tu marca', 'tu marca']} />},
  {from: 22568, to: 26610, el: <ArchScene from={22568} to={26610} src="clips/pareja.mp4" top={R(74, 79)} texts={[{t: 22568, pre: R(80, 85), main: [86, 87], post: [88], size: 190}]} />},
  {from: 26610, to: 29510, el: <Glow from={f(26610)} pre={R(89, 92)} main={[93]} post={R(94, 96)} />},
  {from: 29510, to: 31913, aroll: true, el: <Place y={1200} shadow><Stack pre={R(97, 103)} main={[104, 105]} post={[106, 107]} serif size={190} from={f(29510)} /></Place>},
  {from: 31913, to: 32986, el: <Blue><Place y={800}><Stack pre={[108, 109]} main={[110]} serif size={330} from={f(31913)} /></Place></Blue>},
  {from: 32986, to: 34863, aroll: true, el: <Place y={1200} shadow><Stack pre={R(111, 113)} main={[114]} post={[115, 116]} serif size={190} from={f(32986)} /></Place>},
  {from: 34863, to: 36520, aroll: true, el: <Place y={1200} shadow><Stack pre={R(117, 119)} main={[120, 121]} size={130} from={f(34863)} /></Place>},
  {from: 36520, to: 38340, aroll: true, el: <Place y={1200} shadow><Stack pre={R(122, 125)} main={[126]} post={[127, 128]} serif size={200} from={f(36520)} /></Place>},
  {from: 38340, to: 41150, el: <ArchScene from={38340} to={41150} src="clips/carne.mp4" texts={[{t: 38340, pre: R(129, 131), main: [132], post: R(133, 136)}]} />},
  {from: 41150, to: 44116, el: <ArchScene from={41150} to={44116} src="clips/asador.mp4" texts={[{t: 41150, pre: R(137, 140), main: [141, 142]}]} />},
  {from: 44116, to: 45361, el: <ArchScene from={44116} to={45361} src="clips/asado.mp4" texts={[{t: 44116, pre: R(143, 148), main: [149]}]} />},
  {from: 45361, to: 49914, el: <ArchScene from={45361} to={49914} src="clips/sofa.mp4" texts={[{t: 45361, pre: R(150, 158), main: [159]}, {t: 47890, pre: R(160, 165), main: [166]}]} />},
  {from: 49914, to: 51214, el: <Blue><Place y={800}><Stack pre={R(167, 170)} main={[171]} serif size={330} from={f(49914)} /></Place></Blue>},
  {from: 51214, to: 53590, el: <ArchScene from={51214} to={53590} src="clips/telefono.mp4" texts={[{t: 51214, pre: [172, 173], main: [174]}, {t: 52691, pre: [175, 176], main: [177]}]} />},
  {from: 53590, to: 54655, aroll: true, el: <Place y={1200} shadow><Stack pre={R(178, 183)} main={[184]} serif size={210} from={f(53590)} /></Place>},
  {from: 54655, to: 56800, aroll: true, el: <Place y={1200} shadow><Stack pre={R(185, 189)} main={R(190, 192)} size={120} from={f(54655)} /></Place>},
  {from: 56800, to: 59956, el: (
    <White>
      <Place y={700}><Stack pre={R(193, 195)} main={R(196, 198)} size={120} color={INK} mainColor={BLUE} from={f(56800)} /></Place>
      <Place y={960}><Stack pre={[199]} main={R(200, 203)} serif size={150} color={INK} from={f(56800)} /></Place>
    </White>)},
  {from: 59956, to: 62923, el: <ArchScene from={59956} to={62923} src="clips/camara.mp4" texts={[{t: 59956, pre: R(204, 209), main: [210, 211], size: 160}]} />},
  {from: 62923, to: 64140, aroll: true, el: <Place y={1200} shadow><Stack pre={R(212, 216)} main={[217, 218]} serif size={210} from={f(62923)} /></Place>},
  {from: 64140, to: 66461, el: <ArchScene from={64140} to={66461} src="clips/hobby.mp4" texts={[{t: 64140, pre: R(219, 222), main: [223], post: R(224, 226), size: 230}]} />},
  {from: 66461, to: 68707, aroll: true, el: <Place y={1180} shadow><Stack pre={R(227, 234)} main={[235, 236]} serif size={190} from={f(66461)} /></Place>},
];

/* ---------- Cámara en las tomas de cámara ---------- */
const CAM: {a: number; b: number; z0: number; z1: number; punch?: number}[] = [
  {a: 0, b: 2160, z0: 1.0, z1: 1.05, punch: 6},
  {a: 6238, b: 8809, z0: 1.02, z1: 1.08, punch: 30},
  {a: 12820, b: 14798, z0: 1.1, z1: 1.04, punch: 50},
  {a: 29510, b: 31913, z0: 1.0, z1: 1.06, punch: 105},
  {a: 32986, b: 34863, z0: 1.12, z1: 1.05},
  {a: 34863, b: 36520, z0: 1.02, z1: 1.07, punch: 120},
  {a: 36520, b: 38340, z0: 1.08, z1: 1.02, punch: 126},
  {a: 53590, b: 54655, z0: 1.14, z1: 1.18},
  {a: 54655, b: 56800, z0: 1.0, z1: 1.06, punch: 190},
  {a: 62923, b: 64140, z0: 1.1, z1: 1.16},
  {a: 66461, b: 68707, z0: 1.03, z1: 1.13, punch: 235},
];
const ArollCam: React.FC<{children: React.ReactNode}> = ({children}) => {
  const fr = useCurrentFrame();
  const ms = (fr / FPS) * 1000;
  const c = CAM.find((k) => ms >= k.a && ms < k.b) ?? CAM[0];
  const t = interpolate(ms, [c.a, c.b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  let z = c.z0 + (c.z1 - c.z0) * t;
  if (c.punch !== undefined) {
    z *= 1 + 0.09 * spring({frame: fr - ws(c.punch), fps: FPS, config: {damping: 18, stiffness: 260, mass: 0.6}});
  }
  const s = fr / FPS;
  const x = 5 * Math.sin(s * 0.8) + 2.5 * Math.sin(s * 2.3 + 1.3);
  const y = 4 * Math.sin(s * 1.1 + 0.6) + 2 * Math.sin(s * 2.9);
  const rot = 0.18 * Math.sin(s * 0.6 + 0.4);
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${z})`, transformOrigin: '50% 34%'}}>{children}</AbsoluteFill>;
};

/* ---------- Audio (mismos niveles finales del reel 1) ---------- */
const G = 0.073; // efectos: medido para quedar >= 9 dB bajo la voz
const HITS: [number, number, boolean][] = [[8809, 0.16, true], [19274, 0.16, false], [31913, 0.15, true], [49914, 0.15, true], [56800, 0.12, false]];
const AIR: [number, number][] = [[2160, 0.2], [6238, 0.16], [10104, 0.3], [12820, 0.16], [14798, 0.25], [22568, 0.3], [29510, 0.16], [32986, 0.16], [38340, 0.3], [45361, 0.3], [51214, 0.3], [53590, 0.16], [59956, 0.3], [62923, 0.16], [64140, 0.3], [66461, 0.16]];
const SHUTTER = [10104, 22568, 38340, 41150, 44116, 45361, 51214, 59956, 64140];
const PROJ: [number, number][] = [[10104, 12820], [22568, 26610], [38340, 45361], [45361, 49914], [51214, 53590], [59956, 62923], [64140, 66461]];
const TAPS = [11, 16, 22, 55, 62, 166, 177, 196, 200];
const voiceAt = (ms: number) => W.some((w) => ms >= w.s - 120 && ms <= w.e + 120);
// ducking suave: promedio de 13 cuadros para que la música no "salte"
const duck = (fr: number) => {
  let acc = 0;
  for (let k = -6; k <= 6; k++) acc += voiceAt(((fr + k) / FPS) * 1000) ? 0.028 : 0.06;
  return acc / 13;
};

export const Reel: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <ArollCam>
        <AbsoluteFill style={{filter: 'contrast(1.03) saturate(0.98)'}}>
          <OffthreadVideo src={staticFile('aroll.mp4')} muted={!!(getInputProps() as any).muteVoice} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </ArollCam>
      <Vignette a={0.3} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.32) 72%, rgba(0,0,0,0.15) 100%)'}} />

      {SCENES.map((s, k) => (
        <Sequence key={k} from={f(s.from)} durationInFrames={f(s.to) - f(s.from)}>{s.el}</Sequence>
      ))}

      <Audio src={staticFile('music.wav')} volume={(fr) => duck(fr)} />
      {HITS.map(([t, v, rs], k) => (
        <React.Fragment key={`h${k}`}>
          {rs && <Sequence from={Math.max(0, f(t) - 33)} durationInFrames={33}><Audio src={staticFile("riser.wav")} volume={0.15 * G} /></Sequence>}
          <Sequence from={f(t)} durationInFrames={90}><Audio src={staticFile('hit.wav')} volume={v * G} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={f(26610)} durationInFrames={110}><Audio src={staticFile('shimmer.wav')} volume={0.45 * G} /></Sequence>
      {AIR.map(([t, v], k) => <Sequence key={`a${k}`} from={Math.max(0, f(t) - 10)} durationInFrames={24}><Audio src={staticFile('air.wav')} volume={v * G} /></Sequence>)}
      {SHUTTER.map((t, k) => <Sequence key={`s${k}`} from={f(t)} durationInFrames={10}><Audio src={staticFile('shutter.wav')} volume={0.32 * G} /></Sequence>)}
      {PROJ.map(([a2, b2], k) => <Sequence key={`p${k}`} from={f(a2)} durationInFrames={f(b2) - f(a2)}><Audio src={staticFile('projector.wav')} volume={0.1 * G} /></Sequence>)}
      {TAPS.map((i) => <Sequence key={`t${i}`} from={ws(i)} durationInFrames={10}><Audio src={staticFile('tap.wav')} volume={0.35 * G} /></Sequence>)}
    </AbsoluteFill>
  );
};
