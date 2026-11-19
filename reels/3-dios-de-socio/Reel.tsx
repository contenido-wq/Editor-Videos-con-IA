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

const BLUE = '#111113'; // paleta reel 3: negro principal
const GRAY = '#8e9096'; // gris de acento
const GRAY_INK = '#6b6d73'; // gris sobre blanco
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
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 50%, rgba(255,255,255,0.07), rgba(0,0,0,0.35))'}} />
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
    <Black>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(150,152,158,${0.55 * sp}) 0%, rgba(120,122,128,${0.28 * sp}) ${18 + 14 * sp}%, rgba(90,92,98,0) ${40 + 22 * sp}%)`,
        transform: `scale(${0.7 + 0.3 * sp + Math.sin(fr / 14) * 0.02})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(210,210,215,0.45)" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-90 ${cx} ${cy})`} />
        <circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={12} fill={'#d9dadd'} opacity={ring} />
      </svg>
      <Place y={860}><Stack pre={pre} main={main} post={post} serif size={260} color="#ffffff" from={from} /></Place>
    </Black>
  );
};

const TopLine: React.FC<{ids: number[]; from: number}> = ({ids, from}) => (
  <Place y={300}><div style={{maxWidth: 940, textAlign: 'center', lineHeight: 1.2}}>{ids.map((i) => <Wd key={i} i={i} from={from} font="sans" size={40} color="rgba(255,255,255,0.75)" />)}</div></Place>
);

/* Escena de archivo: tarjeta + texto; texts = [{at(ms), stack props}] */
type T = {t: number; pre?: number[]; main: number[]; post?: number[]; serif?: boolean; size?: number};
const ArchScene: React.FC<{from: number; to: number; src: string; texts: T[]; top?: number[]}> = ({from, to, src, texts, top}) => {
  // Video a pantalla completa, moderno: sin grano, color neutro, acercamiento lento
  const fr = useCurrentFrame();
  const len = f(to) - f(from);
  const z = interpolate(fr, [0, len], [1.0, 1.07], {extrapolateRight: 'clamp'});
  const op = interpolate(fr, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000', opacity: op}}>
      <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(0.55) contrast(1.06) brightness(0.9)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 75%, rgba(0,0,0,0.8) 100%)'}} />
      {top && <TopLine ids={top} from={f(from)} />}
      {texts.map((t, k) => {
        const end = k + 1 < texts.length ? texts[k + 1].t : to;
        return (
          <Sequence key={k} from={f(t.t) - f(from)} durationInFrames={f(end) - f(t.t)} layout="none">
            <Place y={1300} shadow><Stack pre={t.pre} main={t.main} post={t.post} serif={t.serif ?? true} size={t.size ?? 210} from={f(t.t)} /></Place>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};


/* Pintura clásica: entrada rápida de cámara, deriva lenta, blanco y negro con textura */
const PaintScene: React.FC<{from: number; to: number; img: string; fx: number; fy: number; fx2?: number; texts: T[]; ty?: number; zoom?: number}> = ({from, to, img, fx, fy, fx2, texts, ty = 1300, zoom = 1}) => {
  const fr = useCurrentFrame();
  const len = f(to) - f(from);
  const sp = spring({frame: fr, fps: FPS, config: {damping: 200, mass: 0.7}, durationInFrames: 16});
  const z = (interpolate(sp, [0, 1], [1.38, 1.12]) - interpolate(fr, [0, len], [0, 0.05])) * zoom;
  const x = fx2 === undefined ? fx : interpolate(fr, [0, len], [fx, fx2], {easing: Easing.inOut(Easing.sin)});
  const op = interpolate(fr, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#050506', opacity: op}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
        <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x * 100}% ${fy * 100}%`,
          filter: 'grayscale(0.9) contrast(1.15) brightness(1.08)'}} />
      </AbsoluteFill>
      <Img src={staticFile('paper_white.png')} style={{position: 'absolute', width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: 0.22}} />
      <Grain o={0.9} />
      <Vignette a={0.75} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0.8) 100%)'}} />
      {texts.map((t, k) => {
        const end = k + 1 < texts.length ? texts[k + 1].t : to;
        return (
          <Sequence key={k} from={f(t.t) - f(from)} durationInFrames={f(end) - f(t.t)} layout="none">
            <Place y={ty} shadow><Stack pre={t.pre} main={t.main} post={t.post} serif={t.serif ?? true} size={t.size ?? 220} from={f(t.t)} /></Place>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/* Lista tipográfica: palabras grandes que aparecen una debajo de otra */
const ListScene: React.FC<{from: number; pre: number[]; items: number[][]}> = ({from, pre, items}) => (
  <Black>
    <Place y={420}><div>{pre.map((i) => <Wd key={i} i={i} from={from} font="sans" size={44} color="rgba(255,255,255,0.7)" />)}</div></Place>
    {items.map((it, k) => (
      <Place key={k} y={560 + k * 250}><div>{it.map((i) => <Wd key={i} i={i} from={from} font="serif" size={200} color={k % 2 ? GRAY : '#ffffff'} />)}</div></Place>
    ))}
  </Black>
);

const SCENES: Sc[] = [
  {from: 0, to: 1800, aroll: true, el: <Place y={1180} shadow><Stack pre={R(0, 5)} main={[6]} serif size={270} from={0} /></Place>},
  {from: 1800, to: 3500, el: <PaintScene from={1800} to={3500} img="paint/mateo.jpg" fx={0.22} fy={0.5} fx2={0.55} texts={[{t: 1800, pre: [7], main: [8], post: R(9, 11), serif: false, size: 200}]} />},
  {from: 3500, to: 5750, el: <PaintScene from={3500} to={5750} img="paint/solo.jpg" fx={0.5} fy={0.35} texts={[{t: 3500, pre: [12, 13], main: [14, 15]}]} />},
  {from: 5750, to: 8850, el: <PaintScene from={5750} to={8850} img="paint/banco.jpg" fx={0.3} fy={0.45} fx2={0.4} texts={[{t: 5750, pre: R(16, 20), main: [21, 22], post: [23, 24]}]} />},
  {from: 8850, to: 10380, aroll: true, el: <Place y={1200} shadow><Stack pre={[25]} main={[26, 27]} post={R(28, 30)} size={150} from={f(8850)} /></Place>},
  {from: 10380, to: 13000, aroll: true, el: <Place y={1200} shadow><Stack pre={R(31, 34)} main={[35]} serif size={220} from={f(10380)} /></Place>},
  {from: 13000, to: 16500, aroll: true, el: <Place y={1200} shadow><Stack pre={R(36, 41)} main={R(42, 44)} serif size={190} from={f(13000)} /></Place>},
  {from: 16500, to: 19700, el: <PaintScene from={16500} to={19700} img="paint/damasco.jpg" fx={0.42} fy={0.92} zoom={1.55} ty={330} texts={[{t: 16500, pre: R(45, 48), main: [49]}, {t: 18450, pre: R(50, 54), main: [55]}]} />},
  {from: 19700, to: 24350, aroll: true, el: (
    <>
      <Sequence durationInFrames={f(22850) - f(19700)} layout="none"><Place y={1200} shadow><Stack pre={R(56, 64)} main={[65]} post={[66, 67]} serif size={220} from={f(19700)} /></Place></Sequence>
      <Sequence from={f(22850) - f(19700)} layout="none"><Place y={1200} shadow><Stack pre={R(68, 71)} main={[72, 73]} serif size={220} from={f(22850)} /></Place></Sequence>
    </>)},
  {from: 24350, to: 27800, aroll: true, el: <Place y={1200} shadow><Stack pre={R(74, 78)} main={[79]} post={[80, 81]} serif size={220} from={f(24350)} /></Place>},
  {from: 27800, to: 30500, el: <Glow from={f(27800)} pre={R(82, 85)} main={[86]} post={R(87, 90)} />},
  {from: 30500, to: 33300, el: <PaintScene from={30500} to={33300} img="paint/adan.jpg" fx={0.5} fy={0.45} texts={[{t: 30500, pre: R(91, 95), main: [96], post: R(97, 99)}]} />},
  {from: 33300, to: 34550, el: <PaintScene from={33300} to={34550} img="paint/emaus.jpg" fx={0.66} fy={0.55} texts={[{t: 33300, pre: [100, 101], main: [102, 103]}]} />},
  {from: 34550, to: 38550, el: <PaintScene from={34550} to={38550} img="paint/leer.jpg" fx={0.62} fy={0.45} texts={[{t: 34550, pre: R(104, 108), main: [109]}, {t: 36400, pre: R(110, 114), main: R(115, 117)}]} />},
  {from: 38550, to: 43650, el: <ListScene from={f(38550)} pre={R(118, 121)} items={[[122], [126], [130], [137, 138]]} />},
  {from: 43650, to: 47250, el: <Mind from={f(43650)} pre={R(139, 142)} main={[143]} post={[144, 145]} labels={['Pedro', 'Efesios', 'Salmos']} />},
  {from: 47250, to: 49350, aroll: true, el: <Place y={1200} shadow><Stack pre={R(146, 150)} main={[151, 152]} serif size={220} from={f(47250)} /></Place>},
  {from: 49350, to: 53000, aroll: true, el: <Place y={1200} shadow><Stack pre={R(153, 157)} main={[158]} post={R(159, 161)} serif size={220} from={f(49350)} /></Place>},
  {from: 53000, to: 56000, el: (
    <White>
      <Place y={700}><Stack pre={R(162, 164)} main={[165]} serif size={220} color={INK} from={f(53000)} /></Place>
      <Place y={980}><Stack pre={R(166, 168)} main={[169, 170]} size={150} color={INK} mainColor={GRAY_INK} from={f(53000)} /></Place>
    </White>)},
  {from: 56000, to: 57850, el: <Blue><Place y={840}><Stack pre={R(171, 173)} main={R(174, 176)} serif size={200} from={f(56000)} /></Place></Blue>},
  {from: 57850, to: 59950, el: <Blue><Place y={840}><Stack pre={R(177, 179)} main={R(180, 182)} serif size={200} mainColor={GRAY} from={f(57850)} /></Place></Blue>},
  {from: 59950, to: 62150, aroll: true, el: <Place y={1200} shadow><Stack pre={R(183, 185)} main={[186]} serif size={220} from={f(59950)} /></Place>},
  {from: 62150, to: 66150, aroll: true, el: <Place y={1180} shadow><Stack pre={R(187, 196)} main={[197, 198]} serif size={240} from={f(62150)} /></Place>},
  {from: 66150, to: 70700, el: <PaintScene from={66150} to={70700} img="paint/socios.jpg" fx={0.35} fy={0.4} fx2={0.6} texts={[{t: 66150, pre: R(199, 205), main: [206], post: [207, 208]}, {t: 68200, pre: R(209, 212), main: [213, 214]}]} />},
  {from: 70700, to: 74300, el: <PaintScene from={70700} to={74300} img="paint/cosecha.jpg" fx={0.78} fy={0.55} fx2={0.9} texts={[{t: 70700, pre: R(215, 225), main: [226]}]} />},
  {from: 74300, to: 81350, aroll: true, el: (
    <>
      <Sequence durationInFrames={f(78900) - f(74300)} layout="none"><Place y={1200} shadow><Stack pre={R(227, 235)} main={[236]} post={R(237, 240)} serif size={230} from={f(74300)} /></Place></Sequence>
      <Sequence from={f(78900) - f(74300)} layout="none"><Place y={1200} shadow><Stack pre={R(241, 246)} main={[247]} post={[248, 249]} serif size={230} from={f(78900)} /></Place></Sequence>
    </>)},
  {from: 81350, to: 85500, el: <PaintScene from={81350} to={85500} img="paint/tormenta.jpg" fx={0.5} fy={0.45} texts={[{t: 81350, pre: R(250, 258), main: [259], post: R(260, 264)}]} />},
  {from: 85500, to: 88700, el: <PaintScene from={85500} to={88700} img="paint/prodigo.jpg" fx={0.32} fy={0.48} texts={[{t: 85500, pre: [265], main: R(266, 268)}, {t: 86850, pre: [269], main: R(270, 272)}]} />},
  {from: 88700, to: 93650, el: <PaintScene from={88700} to={93650} img="paint/sermon.jpg" fx={0.55} fy={0.4} texts={[{t: 88700, pre: R(273, 278), main: [279]}, {t: 91000, pre: R(280, 287), main: R(288, 290)}]} />},
  {from: 93650, to: 98133, aroll: true, el: (
    <>
      <Sequence durationInFrames={f(95200) - f(93650)} layout="none"><Place y={1180} shadow><Stack pre={[291]} main={R(292, 294)} serif size={220} from={f(93650)} /></Place></Sequence>
      <Sequence from={f(95200) - f(93650)} layout="none"><Place y={1180} shadow><Stack pre={R(295, 300)} main={[301, 302]} serif size={210} from={f(95200)} /></Place></Sequence>
    </>)},
];

/* ---------- Cámara en las tomas de cámara ---------- */
const CAM: {a: number; b: number; z0: number; z1: number; punch?: number}[] = [
  {a: 0, b: 1800, z0: 1.0, z1: 1.05, punch: 6},
  {a: 8850, b: 10380, z0: 1.12, z1: 1.16},
  {a: 10380, b: 13000, z0: 1.02, z1: 1.07, punch: 35},
  {a: 13000, b: 16500, z0: 1.1, z1: 1.03, punch: 42},
  {a: 19700, b: 24350, z0: 1.0, z1: 1.07, punch: 65},
  {a: 24350, b: 27800, z0: 1.1, z1: 1.04, punch: 79},
  {a: 47250, b: 49350, z0: 1.04, z1: 1.09, punch: 151},
  {a: 49350, b: 53000, z0: 1.1, z1: 1.03, punch: 158},
  {a: 59950, b: 62150, z0: 1.0, z1: 1.05, punch: 186},
  {a: 62150, b: 66150, z0: 1.06, z1: 1.02, punch: 198},
  {a: 74300, b: 81350, z0: 1.02, z1: 1.1, punch: 236},
  {a: 93650, b: 95200, z0: 1.02, z1: 1.06, punch: 292},
  {a: 95200, b: 98200, z0: 1.03, z1: 1.12, punch: 302},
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
const G = 0.051; // efectos: medido para quedar >= 9 dB bajo la voz
const HITS: [number, number, boolean][] = [[16500, 0.14, true], [43650, 0.12, false], [56000, 0.12, true], [81350, 0.14, true]];
const AIR: [number, number][] = [[1800, 0.25], [3500, 0.28], [5750, 0.28], [8850, 0.16], [16500, 0.25], [27800, 0.22], [30500, 0.28], [33300, 0.25], [34550, 0.28], [38550, 0.22], [53000, 0.22], [66150, 0.28], [70700, 0.28], [81350, 0.28], [85500, 0.25], [88700, 0.28], [93650, 0.16]];
const SHUTTER: number[] = [];
const PROJ: [number, number][] = [];
const TAPS = [8, 22, 122, 126, 130, 138, 143, 165, 170, 176, 182, 272];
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
      {[27800, 85500].map((t) => <Sequence key={`sh${t}`} from={f(t)} durationInFrames={110}><Audio src={staticFile('shimmer.wav')} volume={0.45 * G} /></Sequence>)}
      {AIR.map(([t, v], k) => <Sequence key={`a${k}`} from={Math.max(0, f(t) - 10)} durationInFrames={24}><Audio src={staticFile('air.wav')} volume={v * G} /></Sequence>)}
      {SHUTTER.map((t, k) => <Sequence key={`s${k}`} from={f(t)} durationInFrames={10}><Audio src={staticFile('shutter.wav')} volume={0.32 * G} /></Sequence>)}
      {PROJ.map(([a2, b2], k) => <Sequence key={`p${k}`} from={f(a2)} durationInFrames={f(b2) - f(a2)}><Audio src={staticFile('projector.wav')} volume={0.1 * G} /></Sequence>)}
      {TAPS.map((i) => <Sequence key={`t${i}`} from={ws(i)} durationInFrames={10}><Audio src={staticFile('tap.wav')} volume={0.35 * G} /></Sequence>)}
    </AbsoluteFill>
  );
};
