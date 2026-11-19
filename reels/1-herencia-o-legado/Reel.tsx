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
const Stack: React.FC<StackP> = ({pre, main, post, serif, size = 150, color = '#fff', small, from, mainColor}) => {
  const fr = useCurrentFrame();
  const at = ws(main[0]) - from;
  const sc = interpolate(fr, [at - 1, at + 6], [1.06, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const smallSize = Math.max(30, Math.round(size * 0.24));
  return (
    <div style={{position: 'relative', display: 'inline-block', lineHeight: 0.92, textAlign: 'center'}}>
      {pre && (
        <div style={{position: 'absolute', left: '4%', bottom: '86%', whiteSpace: 'nowrap', lineHeight: 1}}>
          {pre.map((i) => <Wd key={i} i={i} from={from} font="sans" size={smallSize} color={small ?? color} />)}
        </div>
      )}
      <div style={{transform: `scale(${sc})`, whiteSpace: 'nowrap'}}>
        {main.map((i) => <Wd key={i} i={i} from={from} font={serif ? 'serif' : 'sans'} size={size} weight={700} color={mainColor ?? color} />)}
      </div>
      {post && (
        <div style={{position: 'absolute', left: '50%', top: '90%', transform: 'translateX(-30%)', whiteSpace: 'nowrap', lineHeight: 1}}>
          {post.map((i) => <Wd key={i} i={i} from={from} font="sans" size={smallSize} color={small ?? color} />)}
        </div>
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

const OBJ = [
  {src: 'clips/casa.mp4', pre: [27], main: [28], t: 9300},
  {src: 'clips/carro.mp4', pre: [29], main: [30], t: 9998},
  {src: 'clips/apto.jpg', still: true, pre: [31], main: [32], t: 10618},
  {src: 'clips/avion.mp4', pre: [33], main: [34], t: 11400},
];
const Objects: React.FC = () => {
  const from = f(9300);
  const fr = useCurrentFrame();
  const idx = OBJ.reduce((a, o, k) => (fr >= f(o.t) - from ? k : a), 0);
  const o = OBJ[idx];
  return (
    <Black>
      <Sequence key={idx} from={f(o.t) - from} layout="none">
        <Card src={o.src} still={o.still} w={980} y={520} />
      </Sequence>
      <Place y={1360}><Stack key={idx} pre={o.pre} main={o.main} serif size={170} from={from} /></Place>
      <Place y={300}><div style={{fontFamily: SANS, fontWeight: 500, fontSize: 34, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.02em'}}>la herencia</div></Place>
    </Black>
  );
};

const Generations: React.FC = () => {
  const from = f(21950);
  const fr = useCurrentFrame();
  const T = [0, ws(77) - from, ws(80) - from, ws(83) - from, f(26400) - from];
  const dis = interpolate(fr, [ws(149) - from - 2, ws(149) - from + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const prog = interpolate(fr, T, [0, 0.33, 0.66, 1, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const camY = interpolate(fr, T, [0, 60, 520, 1000, 1040], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const nodes = [
    {i: 77, n: '1.ª generación', src: 'clips/hijos.mp4', cx: 300, cy: 820, right: true},
    {i: 80, n: '2.ª generación', src: 'clips/nietos.mp4', cx: 780, cy: 1420, right: false},
    {i: 83, n: '3.ª generación', src: 'clips/bisnietos.mp4', cx: 300, cy: 2020, right: true},
  ];
  const path = 'M -60 560 C 200 560, 300 650, 300 820 S 780 1250, 780 1420 S 300 1850, 300 2020 S 600 2560, 1160 2560';
  const head = interpolate(fr, [ws(80) - from - 6, ws(80) - from + 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <White>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 2700, transform: `translateY(${-camY - dis * 40}px) scale(${1 + dis * 0.04})`, opacity: 1 - dis * 0.9, filter: `blur(${dis * 16}px)`}}>
        <svg width={1080} height={2700} style={{position: 'absolute'}}>
          <path d={path} pathLength={1} fill="none" stroke={BLUE} strokeWidth={34} strokeLinecap="butt" strokeDasharray={1} strokeDashoffset={1 - prog} />
        </svg>
        {nodes.map((nd, k) => {
          const at = ws(nd.i) - from - 2;
          const p = interpolate(fr, [at, at + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const cw = 400;
          return (
            <React.Fragment key={k}>
              <Card src={nd.src} w={cw} x={nd.cx - cw / 2} y={nd.cy - 150} at={at} rate={0.5} />
              <div style={{position: 'absolute', top: nd.cy - 90, ...(nd.right ? {left: nd.cx + 240} : {right: 1080 - nd.cx + 240}),
                textAlign: nd.right ? 'left' : 'right', opacity: p, transform: `translateX(${(1 - p) * (nd.right ? 30 : -30)}px)`}}>
                <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: '#55575e', letterSpacing: '0.02em', marginBottom: -6}}>{nd.n}</div>
                <span style={{fontFamily: SERIF, fontSize: 132, color: INK, letterSpacing: '-0.035em', lineHeight: 1}}>{W[nd.i].w.replace(',', '')}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <Place y={1420}><Stack pre={R(144, 148)} main={[149]} serif size={200} color={INK} from={from} /></Place>
      <div style={{opacity: head}}>
        <Place y={220}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
            <Wd i={75} from={from} font="sans" size={38} color={INK} />
            <Wd i={78} from={from} font="serif" size={84} color={INK} />
          </div>
        </Place>
      </div>
    </White>
  );
};

const Mind: React.FC = () => {
  const from = f(27996);
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 200}, durationInFrames: 14});
  const cx = 555, cy = 1259;
  const rings = [210, 300, 390];
  const dots = [{r: 300, a0: -40, lab: 'herencia'}, {r: 390, a0: 160, lab: 'legado'}, {r: 210, a0: 70, lab: ''}];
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
            const p = interpolate(fr, [14 + k * 3, 20 + k * 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <g key={k} opacity={p}>
                <circle cx={x} cy={y} r={11} fill="#fff" />
                {d.lab && <text x={x + 22} y={y + 10} fill="#fff" fontFamily="Inter" fontWeight={500} fontSize={32}>{d.lab}</text>}
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <Place y={360}><Stack pre={R(85, 88)} main={[89]} post={[90]} serif size={190} from={from} /></Place>
      <Grain o={0.7} />
    </AbsoluteFill>
  );
};

const Fade: React.FC<{children: React.ReactNode; at: number; dur: number}> = ({children, at, dur}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{opacity: 1 - p, filter: `blur(${p * 18}px)`, transform: `translateY(${-p * 30}px)`}}>{children}</div>;
};

const SCENES: Sc[] = [
  {from: 0, to: 2560, aroll: true, el: (
    <>
      <Sequence durationInFrames={f(1350)} layout="none"><Place y={1180} shadow><Stack pre={R(0, 2)} main={[3]} size={170} from={0} /></Place></Sequence>
      <Sequence from={f(1350)} layout="none"><Place y={1180} shadow><Stack pre={[4, 5, 6]} main={[7]} serif size={210} from={f(1350)} /></Place></Sequence>
    </>)},
  {from: 2560, to: 5240, el: <Blue><Place y={820}><Stack pre={R(8, 11)} main={[12]} post={[13]} serif size={200} from={f(2560)} /></Place></Blue>},
  {from: 5240, to: 8400, el: (
    <Black>
      <Card src="clips/dinner.mp4" w={1000} y={430} />
      <Place y={1340}><Stack pre={R(14, 16)} main={[18]} post={R(19, 23)} serif size={190} from={f(5240)} /></Place>
    </Black>)},
  {from: 8400, to: 9300, aroll: true, el: <Place y={1200} shadow><Stack main={R(24, 26)} size={120} from={f(8400)} /></Place>},
  {from: 9300, to: 11720, el: <Objects />},
  {from: 11720, to: 13900, el: <GlowLegado />},
  {from: 13900, to: 16800, el: <Quote />},
  {from: 16800, to: 19340, aroll: true, el: <Place y={1200} shadow><Stack pre={R(55, 58)} main={[60]} post={R(61, 64)} size={150} from={f(16800)} /></Place>},
  {from: 19340, to: 21950, aroll: true, el: <Place y={1200} shadow><Stack pre={R(65, 68)} main={[69]} post={R(70, 72)} serif size={220} from={f(19340)} /></Place>},
  {from: 21950, to: 27290, el: <Generations />},
  {from: 27290, to: 27996, aroll: true, el: <Place y={1180} shadow><Stack main={[150, 151]} serif size={230} from={f(27290)} /></Place>},
  {from: 27996, to: 30176, el: <Mind />},
  {from: 30176, to: 32296, el: (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('clips/fabrica.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.6) brightness(0.7) contrast(1.15)', transform: 'scale(1.05)'}} />
      <Vignette a={0.85} /><Grain />
      <Place y={820} shadow><Fade at={f(31796) - f(30176)} dur={12}><Stack pre={R(91, 96)} main={[97]} serif size={180} from={f(30176)} /></Fade></Place>
    </AbsoluteFill>)},
  {from: 32296, to: 34646, el: (
    <White>
      <Place y={700}><Stack pre={R(98, 100)} main={[101, 102]} size={140} color={INK} mainColor={BLUE} from={f(32296)} /></Place>
      <Place y={960}><Stack pre={[103]} main={[104]} serif size={230} color={INK} from={f(32296)} /></Place>
    </White>)},
  {from: 34646, to: 36976, aroll: true, el: <Place y={1200} shadow><Stack pre={R(105, 110)} main={[111]} serif size={180} from={f(34646)} /></Place>},
  {from: 36976, to: 39836, aroll: true, el: <Place y={1200} shadow><Stack pre={R(112, 114)} main={R(115, 117)} post={R(118, 122)} size={110} from={f(36976)} /></Place>},
  {from: 39836, to: 40716, el: (
    <Blue>
      <Place y={720}><Stack main={[124]} size={190} from={f(39836)} /></Place>
      <Place y={930}><Stack pre={[125]} main={[126]} serif size={240} from={f(39836)} /></Place>
    </Blue>)},
  {from: 40716, to: 43156, el: (
    <Black>
      <Card src="clips/arado.mp4" w={1000} y={430} />
      <Place y={1340}><Stack pre={R(127, 132)} main={[133]} post={[134]} serif size={150} from={f(40716)} /></Place>
    </Black>)},
  {from: 43156, to: 45896, aroll: true, el: <Place y={1180} shadow><Stack pre={R(135, 139)} main={R(141, 143)} serif size={170} from={f(43156)} /></Place>},
];

function GlowLegado() {
  const from = f(11720);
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
      <Place y={860}><Stack pre={[35, 36]} main={[37]} post={R(38, 40)} serif size={250} color="#ffffff" from={from} /></Place>
    </White>
  );
}

function Quote() {
  const from = f(13900);
  const fr = useCurrentFrame();
  const st = interpolate(fr, [ws(49) - from, ws(49) - from + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <Black>
      <Card src="clips/abuelo.mp4" w={1000} y={560} />
      <Place y={300}>
        <div style={{position: 'relative'}}>
          {R(41, 48).map((i) => <Wd key={i} i={i} from={from} font="sans" size={40} color="rgba(255,255,255,0.75)" />)}
          <div style={{position: 'absolute', left: 0, top: '52%', height: 3, width: `${st * 100}%`, background: '#fff'}} />
        </div>
      </Place>
      <Place y={1420}><Stack pre={[49]} main={[50, 51]} post={R(52, 54)} serif size={210} from={from} /></Place>
    </Black>
  );
}

/* ---------- Cámara en las tomas de cámara ---------- */
const CAM: {a: number; b: number; z0: number; z1: number; punch?: number}[] = [
  {a: 27290, b: 27996, z0: 1.14, z1: 1.2, punch: 150},
  {a: 0, b: 2560, z0: 1.0, z1: 1.06, punch: 7},
  {a: 8400, b: 9300, z0: 1.16, z1: 1.2},
  {a: 16800, b: 19340, z0: 1.12, z1: 1.03},
  {a: 19340, b: 21950, z0: 1.0, z1: 1.05, punch: 69},
  {a: 34646, b: 36976, z0: 1.02, z1: 1.08, punch: 111},
  {a: 36976, b: 39836, z0: 1.1, z1: 1.04, punch: 115},
  {a: 43156, b: 45896, z0: 1.03, z1: 1.14},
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

/* ---------- Audio ---------- */
const G = 0.062; // efectos: medido para quedar >= 9 dB bajo la voz
const HITS: [number, number][] = [[2560, 0.26], [27996, 0.24], [39836, 0.14], [32296, 0.16]];
const AIR: [number, number][] = [[27040, 0.28], [27290, 0.14], [5240, 0.3], [9300, 0.3], [11720, 0.25], [13900, 0.3], [21950, 0.3], [30176, 0.3], [40716, 0.3], [8400, 0.16], [16800, 0.16], [34646, 0.16], [43156, 0.16]];
const SHUTTER = [5240, 9300, 9998, 10618, 11400, 13900, 40716];
const PROJ: [number, number][] = [[5240, 8400], [9300, 11720], [13900, 16800], [21950, 27996], [40716, 43156]];
const TAPS = [12, 149, 89, 101, 104, 124, 126, 133];
const voiceAt = (ms: number) => W.some((w) => ms >= w.s - 120 && ms <= w.e + 120);
const duck = (fr: number) => {
  let acc = 0;
  for (let k = -6; k <= 6; k++) acc += voiceAt(((fr + k) / FPS) * 1000) ? 0.0245 : 0.05;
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
      {HITS.map(([t, v], k) => (
        <React.Fragment key={`h${k}`}>
          {t < 39596 && t !== 32296 && <Sequence from={Math.max(0, f(t) - 33)} durationInFrames={33}><Audio src={staticFile('riser.wav')} volume={(t > 39596 ? 0.1 : 0.22) * G} /></Sequence>}
          <Sequence from={f(t)} durationInFrames={90}><Audio src={staticFile('hit.wav')} volume={v * G} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={f(11720)} durationInFrames={110}><Audio src={staticFile('shimmer.wav')} volume={0.45 * G} /></Sequence>
      {AIR.map(([t, v], k) => <Sequence key={`a${k}`} from={Math.max(0, f(t) - 10)} durationInFrames={24}><Audio src={staticFile('air.wav')} volume={v * G} /></Sequence>)}
      {SHUTTER.map((t, k) => <Sequence key={`s${k}`} from={f(t)} durationInFrames={10}><Audio src={staticFile('shutter.wav')} volume={0.32 * G} /></Sequence>)}
      {[77, 80, 83].map((i) => <Sequence key={`g${i}`} from={ws(i) - 2} durationInFrames={10}><Audio src={staticFile('shutter.wav')} volume={0.3 * G} /></Sequence>)}
      {PROJ.map(([a2, b2], k) => <Sequence key={`p${k}`} from={f(a2)} durationInFrames={f(b2) - f(a2)}><Audio src={staticFile('projector.wav')} volume={0.1 * G} /></Sequence>)}
      {TAPS.map((i) => <Sequence key={`t${i}`} from={ws(i)} durationInFrames={10}><Audio src={staticFile('tap.wav')} volume={0.35 * G} /></Sequence>)}
      <Sequence from={ws(49)} durationInFrames={12}><Audio src={staticFile('scratch.wav')} volume={0.3 * G} /></Sequence>
    </AbsoluteFill>
  );
};
