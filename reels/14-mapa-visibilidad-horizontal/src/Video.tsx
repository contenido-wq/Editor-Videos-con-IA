import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, Easing, Sequence} from 'remotion';
import WORDS from './words.json';
import STARTS from './starts.json';

/* ================= base ================= */
const FPS = 30;
type W = {w: string; start: number; end: number};
const WS = WORDS as W[];
const ST = STARTS as Record<string, [number, number]>;
const BLOCKS = ['gancho', 'prueba', 'mapa', 'e1', 'e2', 'e3', 'e4', 'e5', 'plan', 'cierre'];
export const DURATION = Math.ceil((ST.cierre[1] + 3.2) * FPS);

const C = {
  bg: '#120B07', bg2: '#1C130D', card: '#1E150F', line: 'rgba(201,162,74,.28)',
  ivory: '#F2EAD9', muted: '#A89C88', dim: '#6E6252',
  brass: '#C9A24A', glow: '#E2C67F', green: '#355C49', greenL: '#5E9A7C', paper: '#F3EAD7', ink: '#1A120C',
};
const HEAD = '"Big Shoulders Display", sans-serif';
const SERIF = '"Crimson Pro", serif';
const SANS = '"Instrument Sans", sans-serif';
const MONO = '"DM Mono", monospace';
const FONTS = `
@font-face{font-family:'Big Shoulders Display';font-weight:700 800;src:url(${staticFile('fonts/BigShoulders_700.woff2')}) format('woff2')}
@font-face{font-family:'Crimson Pro';font-style:italic;font-weight:500;src:url(${staticFile('fonts/CrimsonPro_500i.woff2')}) format('woff2')}
@font-face{font-family:'Instrument Sans';font-weight:400 700;src:url(${staticFile('fonts/InstrumentSans_400.woff2')}) format('woff2')}
@font-face{font-family:'DM Mono';font-weight:400;src:url(${staticFile('fonts/DMMono_400.woff2')}) format('woff2')}
@font-face{font-family:'DM Mono';font-weight:500;src:url(${staticFile('fonts/DMMono_500.woff2')}) format('woff2')}`;

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const NW = WS.map((w) => norm(w.w));
const blockWord = (b: string) => WS.findIndex((w) => w.start >= ST[b][0] * 1000 - 250);
/** frame where `phrase` starts, searching from the start of block `b` */
const cue = (b: string, phrase: string, nth = 0): number => {
  const toks = phrase.split(' ').map(norm).filter(Boolean);
  let i0 = blockWord(b), hits = 0;
  for (let i = i0; i < WS.length - toks.length + 1; i++) {
    if (toks.every((t, k) => NW[i + k] === t)) {
      if (hits === nth) return Math.round((WS[i].start / 1000) * FPS);
      hits++;
    }
  }
  throw new Error(`cue no encontrada: ${b} / ${phrase}`);
};
const bS = (b: string) => Math.round(ST[b][0] * FPS);
const bE = (b: string) => {
  const i = BLOCKS.indexOf(b);
  return i < BLOCKS.length - 1 ? Math.round(ST[BLOCKS[i + 1]][0] * FPS) - 6 : DURATION;
};

const ease = Easing.out(Easing.cubic);
const io = (f: number, a: number, d = 15) => interpolate(f, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

/** fade+rise in at frame a */
const In: React.FC<{f: number; at: number; y?: number; x?: number; d?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({f, at, y = 18, x = 0, d = 15, style, children}) => {
  const p = io(f, at, d);
  return <div style={{opacity: p, transform: `translate(${(1 - p) * x}px,${(1 - p) * y}px)`, ...style}}>{children}</div>;
};

/** text word by word */
const Words: React.FC<{f: number; at: number; text: string; step?: number; style?: React.CSSProperties}> = ({f, at, text, step = 3, style}) => (
  <span style={style}>
    {text.split(' ').map((t, i) => {
      const p = io(f, at + i * step, 12);
      return <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, marginRight: '0.26em'}}>{t}</span>;
    })}
  </span>
);

/** sequential panels with crossfade */
type Beat = {at: number; el: (lf: number) => React.ReactNode};
const Beats: React.FC<{f: number; beats: Beat[]; end: number}> = ({f, beats: raw, end}) => {
  const beats: Beat[] = [];
  raw.forEach((b, i) => beats.push(i ? {...b, at: Math.max(b.at, beats[i - 1].at + (i === 1 ? 105 : 80))} : b));
  return (
  <>
    {beats.map((b, i) => {
      const nx = i < beats.length - 1 ? beats[i + 1].at : end;
      if (f < b.at - 2 || f > nx + 12) return null;
      const o = Math.min(io(f, b.at, 14), 1 - io(f, nx - 2, 12));
      return (
        <div key={i} style={{position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - io(f, b.at, 16)) * 22}px)`}}>
          {b.el(f - b.at)}
        </div>
      );
    })}
  </>
  );
};

const Kicker: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.brass, size = 18, style}) => (
  <div style={{fontFamily: MONO, fontSize: size, letterSpacing: '0.28em', textTransform: 'uppercase', color, ...style}}>{children}</div>
);
const Title: React.FC<{a: string; b?: string; size?: number; align?: 'left' | 'center'; style?: React.CSSProperties}> = ({a, b, size = 84, align = 'left', style}) => (
  <div style={{textAlign: align, lineHeight: 0.95, ...style}}>
    <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: size, color: C.ivory, textTransform: 'uppercase', letterSpacing: '0.01em'}}>{a}</div>
    {b && <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: size * 0.82, color: C.brass, marginTop: 4}}>{b}</div>}
  </div>
);
const Card: React.FC<{style?: React.CSSProperties; children: React.ReactNode; paper?: boolean}> = ({style, children, paper}) => (
  <div style={{background: paper ? C.paper : C.card, color: paper ? C.ink : C.ivory, border: `1.5px solid ${paper ? '#d9c9a6' : C.line}`, borderRadius: 18, boxShadow: '0 20px 50px rgba(0,0,0,.45)', ...style}}>{children}</div>
);
const Check: React.FC<{p: number; size?: number; color?: string}> = ({p, size = 34, color = C.brass}) => (
  <svg width={size} height={size} viewBox="0 0 34 34">
    <rect x="2" y="2" width="30" height="30" rx="7" fill={p > 0.5 ? color : 'none'} stroke={color} strokeWidth="2.5" />
    <path d="M9 17.5l5.5 5.5L25 11" fill="none" stroke={C.bg} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - p)} />
  </svg>
);
const Num: React.FC<{n: React.ReactNode; on?: boolean; size?: number}> = ({n, on = true, size = 46}) => (
  <div style={{width: size, height: size, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: size * 0.52, background: on ? C.brass : 'transparent', color: on ? C.bg : C.dim, border: `2px solid ${on ? C.brass : C.dim}`}}>{n}</div>
);
const Counter: React.FC<{f: number; at: number; from: number; to: number; dur?: number; fmt?: (n: number) => string; style?: React.CSSProperties}> = ({f, at, from, to, dur = 45, fmt = (n) => Math.round(n).toLocaleString('es-CO'), style}) => {
  const v = interpolate(f, [at, at + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  return <span style={style}>{fmt(v)}</span>;
};
const PageChip: React.FC<{p: number; label?: string; f: number; at: number; style?: React.CSSProperties}> = ({p, label, f, at, style}) => (
  <In f={f} at={at} style={{display: 'flex', alignItems: 'center', gap: 16, ...style}}>
    <Img src={staticFile(`pg/p${p}.png`)} style={{width: 92, borderRadius: 6, border: `1.5px solid ${C.brass}`, boxShadow: '0 10px 30px rgba(0,0,0,.5)'}} />
    <div>
      <Kicker size={16}>PDF · pág. {p}</Kicker>
      {label && <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.ivory, marginTop: 6}}>{label}</div>}
    </div>
  </In>
);
const Listo: React.FC<{f: number; text: string}> = ({f, text}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <Card style={{width: 1000, padding: '46px 54px', borderColor: C.greenL, background: 'linear-gradient(180deg,#1b2620,#16130f)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{transform: `scale(${0.6 + 0.4 * io(f, 4, 14)})`}}><Check p={io(f, 8, 16)} size={64} color={C.greenL} /></div>
        <Kicker color={C.greenL} size={22}>Listo cuando</Kicker>
      </div>
      <div style={{fontFamily: SANS, fontSize: 42, lineHeight: 1.3, marginTop: 24, color: C.ivory, fontWeight: 500}}>
        <Words f={f} at={10} text={text} step={2} />
      </div>
    </Card>
  </div>
);

/* ================= stations rail ================= */
const STATIONS = [
  {n: 1, t: 'Perfil en 3 segundos', s: 'Que entiendan qué vendes', p: 5},
  {n: 2, t: 'SEO social', s: 'Que te encuentren', p: 10},
  {n: 3, t: 'Señales de vida', s: 'Que se note que estás abierto', p: 14},
  {n: 4, t: 'Contenido que se ve', s: 'Llega a quien no te sigue', p: 16},
  {n: 5, t: 'Ritmo y medición', s: 'Un sistema de 30 días', p: 21},
];
const RAIL_W = 500;
const Rail: React.FC<{f: number}> = ({f}) => {
  const show = Math.min(io(f, cue('mapa', 'antes de arrancar') - 4, 20), 1 - io(f, bE('plan') - 10, 16));
  if (show <= 0) return null;
  const order = ['e1', 'e2', 'e3', 'e4', 'e5'];
  let active = -1;
  order.forEach((b, i) => { if (f >= bS(b) - 8) active = i; });
  const inPlan = f >= bS('plan') - 8;
  const ys = [250, 380, 510, 640, 770];
  const lineTo = inPlan ? ys[4] : active >= 0 ? ys[active] : ys[0];
  const lineP = active < 0 && !inPlan ? 0 : 1;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: RAIL_W, height: 1080, opacity: show, background: 'linear-gradient(90deg,rgba(10,6,4,.75),rgba(10,6,4,.35) 85%,rgba(10,6,4,0))'}}>
      <div style={{position: 'absolute', left: 64, top: 108}}>
        <Kicker size={15}>Etapa 1 · Que te vean</Kicker>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: C.ivory, marginTop: 8, letterSpacing: '0.02em'}}>EL MAPA</div>
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={RAIL_W} height={1080}>
        <line x1={92} y1={ys[0]} x2={92} y2={ys[4]} stroke={C.dim} strokeWidth={2} strokeDasharray="3 8" />
        <line x1={92} y1={ys[0]} x2={92} y2={ys[0] + (lineTo - ys[0]) * lineP} stroke={C.brass} strokeWidth={3} />
      </svg>
      {STATIONS.map((s, i) => {
        const done = inPlan || i < active;
        const on = i === active && !inPlan;
        return (
          <div key={i} style={{position: 'absolute', left: 64, top: ys[i] - 28, display: 'flex', alignItems: 'center', gap: 22}}>
            <div style={{width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 28,
              background: on || done ? C.brass : C.bg, color: on || done ? C.bg : C.dim, border: `2px solid ${on || done ? C.brass : C.dim}`, boxShadow: on ? `0 0 0 8px rgba(201,162,74,.18), 0 0 40px rgba(226,198,127,.55)` : 'none'}}>
              {done ? '✓' : s.n}
            </div>
            <div>
              <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: on ? C.glow : done ? C.ivory : C.muted, textTransform: 'uppercase', letterSpacing: '0.02em'}}>{s.t}</div>
              <div style={{fontFamily: SANS, fontSize: 17, color: on ? C.ivory : C.dim, marginTop: 2}}>{s.s}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* stage box (right side) */
const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: RAIL_W + 30, top: 70, width: 1920 - RAIL_W - 90, height: 860}}>{children}</div>
);
const StationTitle: React.FC<{f: number; i: number; a: string; b: string; lede: string}> = ({f, i, a, b, lede}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 40}}>
    <In f={f} at={0}><Kicker size={22}>Estación {i} de 5 · PDF pág. {STATIONS[i - 1].p}</Kicker></In>
    <div style={{height: 26}} />
    <In f={f} at={4}><Title a={a} b={b} size={130} /></In>
    <In f={f} at={14} style={{marginTop: 30, maxWidth: 1000}}>
      <div style={{fontFamily: SANS, fontSize: 36, color: C.muted, lineHeight: 1.35}}>{lede}</div>
    </In>
    <div style={{width: interpolate(f, [6, 40], [0, 520], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp', easing: ease}), height: 3, background: C.brass, marginTop: 40}} />
  </div>
);

/* ================= phone mockups ================= */
const Phone: React.FC<{w?: number; h?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({w = 420, h = 840, children, style}) => (
  <div style={{width: w, height: h, borderRadius: 52, background: '#050505', padding: 14, boxShadow: '0 30px 80px rgba(0,0,0,.6), 0 0 0 2px #2b2118', ...style}}>
    <div style={{width: '100%', height: '100%', borderRadius: 40, background: '#0c0c0d', overflow: 'hidden', position: 'relative', fontFamily: SANS, color: '#f4f4f4'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', padding: '16px 26px 0', fontSize: 15, fontWeight: 600}}><span>9:41</span><span>●●●</span></div>
      {children}
    </div>
  </div>
);
const Mark: React.FC<{n: number; f: number; at: number; style: React.CSSProperties}> = ({n, f, at, style}) => {
  const p = io(f, at, 10);
  return <div style={{position: 'absolute', width: 34, height: 34, borderRadius: '50%', background: C.brass, color: C.bg, fontFamily: HEAD, fontWeight: 800, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.5 + 0.5 * p})`, boxShadow: '0 0 0 4px rgba(18,11,7,.7)', ...style}}>{n}</div>;
};
const IGProfile: React.FC<{user: string; posts: string; fol: string; sig: string; name: string; lines: string[]; link: string; avatar: string; hl: string[]; hlImgs?: string[]; dim?: number; pins?: string[]; pinLabels?: string[]; hiName?: number; hiLink?: number; hiLines?: number[]; children?: React.ReactNode}> = (p) => (
  <Phone>
    <div style={{padding: '14px 22px 0', filter: `brightness(${1 - (p.dim ?? 0) * 0.75}) saturate(${1 - (p.dim ?? 0)})`}}>
      <div style={{fontWeight: 700, fontSize: 19, marginBottom: 14}}>{p.user}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Img src={staticFile(p.avatar)} style={{width: 86, height: 86, borderRadius: '50%', objectFit: 'cover', border: '2px solid #333'}} />
        {[[p.posts, 'publicaciones'], [p.fol, 'seguidores'], [p.sig, 'seguidos']].map(([a, b], i) => (
          <div key={i} style={{textAlign: 'center'}}><div style={{fontWeight: 700, fontSize: 19}}>{a}</div><div style={{fontSize: 12.5, color: '#bbb'}}>{b}</div></div>
        ))}
      </div>
      <div style={{marginTop: 14, fontSize: 15.5, lineHeight: 1.42}}>
        <div style={{fontWeight: 700, background: p.hiName ? `rgba(201,162,74,${0.35 * p.hiName})` : 'none', borderRadius: 4, display: 'inline-block', padding: '0 3px'}}>{p.name}</div>
        <div style={{color: '#9a9a9a', fontSize: 13.5}}>Gimnasio/centro deportivo</div>
        {p.lines.map((l, i) => {
          const h = p.hiLines?.[i] ?? 0;
          return <div key={i} style={{background: h ? `rgba(201,162,74,${0.32 * h})` : 'none', borderRadius: 4, padding: '0 3px'}}>{l}</div>;
        })}
        <div style={{color: '#8fb4ff', background: p.hiLink ? `rgba(201,162,74,${0.35 * p.hiLink})` : 'none', borderRadius: 4, padding: '0 3px', display: 'inline-block'}}>{p.link}</div>
      </div>
      <div style={{display: 'flex', gap: 8, marginTop: 14}}>
        {['Seguir', 'Mensaje'].map((b, i) => <div key={i} style={{flex: 1, textAlign: 'center', padding: '8px 0', borderRadius: 8, background: i ? '#262626' : '#0095f6', fontWeight: 600, fontSize: 14}}>{b}</div>)}
      </div>
      <div style={{display: 'flex', gap: 14, marginTop: 16}}>
        {p.hl.map((h, i) => (
          <div key={i} style={{textAlign: 'center', width: 62}}>
            {p.hlImgs ? <Img src={staticFile(p.hlImgs[i % p.hlImgs.length])} style={{width: 58, height: 58, borderRadius: '50%', objectFit: 'cover', border: '2px solid #444'}} />
              : <div style={{width: 58, height: 58, borderRadius: '50%', background: '#222', border: '2px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#777'}}>{h[0]}</div>}
            <div style={{fontSize: 11.5, marginTop: 4, color: '#ccc'}}>{h}</div>
          </div>
        ))}
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, marginTop: 18, marginLeft: -22, marginRight: -22}}>
        {(p.pins ?? ['img/gym_interior.jpg', 'img/gym_pesas.jpg', 'img/gym_clase.jpg', 'img/gym_coach_clase.jpg', 'img/gym_interior.jpg', 'img/gym_andres.jpg']).slice(0, 6).map((s, i) => (
          <div key={i} style={{position: 'relative', height: 160}}>
            <Img src={staticFile(s)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            {p.pinLabels?.[i] && <div style={{position: 'absolute', left: 6, right: 6, bottom: 8, fontFamily: HEAD, fontWeight: 800, fontSize: 17, textTransform: 'uppercase', textShadow: '0 2px 6px #000', lineHeight: 1}}>{p.pinLabels[i]}</div>}
          </div>
        ))}
      </div>
    </div>
    {p.children}
  </Phone>
);

/* ================= subtitles ================= */
type Chunk = {s: number; e: number; words: string[]; key: number};
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: W[] = [];
  const push = () => {
    if (!cur.length) return;
    const ws = cur.map((w) => w.w);
    let key = -1, best = 0;
    ws.forEach((w, i) => { const n = norm(w); const sc = /\d/.test(n) ? 20 : n.length; if (sc > best && n.length > 4 || /\d/.test(n) && sc >= best) { best = sc; key = i; } });
    out.push({s: cur[0].start, e: cur[cur.length - 1].end, words: ws, key});
    cur = [];
  };
  WS.forEach((w, i) => {
    const prev = WS[i - 1];
    if (cur.length && (cur.length >= 4 || (prev && w.start - prev.end > 450))) push();
    cur.push(w);
    if (/[.,:;?!]$/.test(w.w) && cur.length >= 2) push();
  });
  push();
  return out;
})();
const Subs: React.FC<{f: number}> = ({f}) => {
  const t = (f / FPS) * 1000;
  const c = CHUNKS.find((k, i) => t >= k.s - 60 && t < Math.max(k.e + 250, (CHUNKS[i + 1]?.s ?? 1e9) - 60) && t < k.e + 900);
  if (!c) return null;
  const p = io(f, Math.round(((c.s - 60) / 1000) * FPS), 5);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 46, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.ivory, background: 'rgba(12,7,4,.78)', padding: '10px 26px', borderRadius: 14, opacity: p, transform: `translateY(${(1 - p) * 8}px)`, letterSpacing: '0.005em'}}>
        {c.words.map((w, i) => <span key={i} style={{color: i === c.key ? C.glow : C.ivory}}>{w.replace(/[.,:;]$/, '')}{i < c.words.length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
};

/* ================= scenes ================= */
const full: React.CSSProperties = {position: 'absolute', inset: 0};
const center: React.CSSProperties = {position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'};

const Gancho: React.FC<{f: number}> = ({f}) => {
  const b = 'gancho';
  return (
    <div style={{...full, left: 90, right: 90, top: 60, bottom: 140}}>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => (
          <div style={{...center, flexDirection: 'column'}}>
            <In f={lf} at={4}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 190, color: C.ivory, lineHeight: 0.9}}>TU NEGOCIO</div></In>
            <div style={{position: 'relative', marginTop: 10}}>
              <In f={lf} at={40}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 190, color: C.ivory, lineHeight: 0.9}}>NO EXISTE</div></In>
              <div style={{position: 'absolute', left: -10, top: '52%', height: 12, background: C.brass, width: interpolate(lf, [70, 88], [0, 830], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease})}} />
            </div>
            <In f={lf} at={95} style={{marginTop: 34}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: C.brass}}>para quien no te ve.</div></In>
          </div>
        )},
        {at: cue(b, 'y no es porque'), el: (lf) => (
          <div style={{...center, gap: 120}}>
            <IGProfile user="tu_negocio" posts="38" fol="214" sig="502" name="Tu negocio" lines={['Bienvenidos', 'Calidad y pasión']} link="linktr.ee/tunegocio" avatar="img/gym_logo.jpg" hl={['Nuevo', 'Fotos', '2023']} dim={lerp(lf, 30, 110, 0, 1)} />
            <div>
              <Kicker>Esta semana</Kicker>
              <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 200, color: C.ivory, lineHeight: 1, marginTop: 10}}>
                <Counter f={lf} at={20} from={214} to={0} dur={80} />
              </div>
              <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 56, color: C.muted}}>VISITAS AL PERFIL</div>
              <In f={lf} at={110} style={{marginTop: 30}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 54, color: C.brass}}>Nadie sabe que estás ahí.</div></In>
            </div>
          </div>
        )},
        {at: cue(b, 'este video es tu guia'), el: (lf) => (
          <div style={{...center, gap: 110}}>
            <In f={lf} at={2} x={-40} y={0}><Img src={staticFile('pg/p1.png')} style={{height: 760, borderRadius: 14, boxShadow: '0 30px 80px rgba(0,0,0,.6)', border: `2px solid ${C.line}`}} /></In>
            <div style={{width: 860}}>
              <In f={lf} at={8}><Kicker size={22}>Video guía · paso a paso</Kicker></In>
              <In f={lf} at={14} style={{marginTop: 20}}><Title a="El mapa de" size={150} /></In>
              <In f={lf} at={20}><Title a="visibilidad" size={150} /></In>
              <In f={lf} at={30} style={{marginTop: 18}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: C.brass}}>para tu negocio</div></In>
            </div>
          </div>
        )},
        {at: cue(b, 'ten el pdf abierto'), el: (lf) => (
          <div style={{...center, gap: 70}}>
            {[1, 5, 10, 14].map((p, i) => (
              <In key={i} f={lf} at={6 + i * 10}>
                <div style={{position: 'relative'}}>
                  <Img src={staticFile(`pg/p${p}.png`)} style={{height: 600, borderRadius: 12, border: `2px solid ${i ? C.line : C.brass}`, boxShadow: '0 24px 60px rgba(0,0,0,.6)', transform: `rotate(${[-3, -1, 1, 3][i]}deg)`}} />
                  <div style={{position: 'absolute', top: -22, left: '50%', transform: 'translateX(-50%)', background: C.brass, color: C.bg, fontFamily: MONO, fontWeight: 500, fontSize: 20, padding: '6px 14px', borderRadius: 8, whiteSpace: 'nowrap'}}>PÁG. {p}</div>
                </div>
              </In>
            ))}
          </div>
        )},
        {at: cue(b, 'al final vas a saber'), el: (lf) => (
          <div style={{...center, flexDirection: 'column', gap: 50}}>
            <In f={lf} at={2}><Title a="Qué hacer" b="cada día de esta semana" size={120} align="center" /></In>
            <div style={{display: 'flex', gap: 22}}>
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                <In key={i} f={lf} at={18 + i * 5}>
                  <div style={{width: 130, height: 150, borderRadius: 16, border: `2px solid ${C.brass}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: C.card}}>
                    <div style={{fontFamily: MONO, color: C.muted, fontSize: 18}}>DÍA {i + 1}</div>
                    <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: C.ivory}}>{d}</div>
                  </div>
                </In>
              ))}
            </div>
          </div>
        )},
      ]} />
    </div>
  );
};

const Prueba: React.FC<{f: number}> = ({f}) => {
  const b = 'prueba';
  return (
    <div style={{...full, left: 90, right: 90, top: 60, bottom: 140}}>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => (
          <div style={{...center, gap: 110}}>
            <In f={lf} at={2} x={-40} y={0}><Img src={staticFile('img/jhei_cover.jpg')} style={{width: 760, height: 600, objectFit: 'cover', borderRadius: 20, boxShadow: '0 30px 80px rgba(0,0,0,.6)'}} /></In>
            <div style={{width: 820}}>
              <In f={lf} at={8}><Kicker size={22}>Esto no es teoría</Kicker></In>
              <In f={lf} at={cue(b, 'hace menos de un ano') - bS(b)} style={{marginTop: 24}}>
                <div style={{fontFamily: SANS, fontSize: 34, color: C.muted}}>Me cerraron la cuenta. Empecé de nuevo desde</div>
                <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 170, color: C.ivory, lineHeight: 1}}>
                  <Counter f={lf} at={cue(b, 'empece de nuevo') - bS(b) + 40} from={7493} to={286057} dur={120} />
                </div>
                <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 44, color: C.brass, letterSpacing: '0.04em'}}>SEGUIDORES</div>
              </In>
              <In f={lf} at={cue(b, 'sin pauta') - bS(b)} style={{marginTop: 30, display: 'inline-block'}}>
                <div style={{border: `3px solid ${C.greenL}`, color: C.greenL, fontFamily: MONO, fontSize: 26, padding: '10px 18px', borderRadius: 10, letterSpacing: '0.2em', transform: 'rotate(-3deg)'}}>SIN PAUTA · SOLO EL SISTEMA</div>
              </In>
            </div>
          </div>
        )},
        {at: cue(b, 'en los ultimos 30'), el: (lf) => (
          <div style={{...center, gap: 90}}>
            <In f={lf} at={2}><Img src={staticFile('img/panel_16m.jpg')} style={{height: 780, borderRadius: 26, boxShadow: '0 30px 80px rgba(0,0,0,.6)', transform: 'rotate(-2deg)'}} /></In>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, width: 900}}>
              {[['16,8 M', 'Visualizaciones en 30 días'], ['+87.805', 'Seguidores nuevos'], ['+524 %', 'Más alcance que el mes anterior'], ['286 mil', 'Seguidores en total']].map(([a, c], i) => (
                <In key={i} f={lf} at={10 + i * 14}>
                  <Card style={{padding: '34px 30px'}}>
                    <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 92, color: i % 3 === 0 ? C.glow : C.ivory, lineHeight: 1}}>{a}</div>
                    <Kicker size={15} color={C.muted} style={{marginTop: 12, letterSpacing: '0.16em'}}>{c}</Kicker>
                  </Card>
                </In>
              ))}
              <In f={lf} at={70} style={{gridColumn: '1 / 3'}}><Kicker size={15} color={C.dim}>Panel de Instagram · captura real</Kicker></In>
            </div>
          </div>
        )},
        {at: cue(b, 'y a isa'), el: (lf) => (
          <div style={{...center, gap: 60}}>
            <In f={lf} at={2}><Img src={staticFile('img/isa_foto.jpg')} style={{height: 800, borderRadius: 20, boxShadow: '0 30px 80px rgba(0,0,0,.6)'}} /></In>
            <div style={{width: 900}}>
              <In f={lf} at={8}><Kicker size={22}>Caso real · Isa García</Kicker></In>
              <div style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 30}}>
                <In f={lf} at={14}><div style={{textAlign: 'center'}}><Kicker size={16} color={C.muted}>17 de septiembre</Kicker><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 110, color: C.muted}}>5.350</div></div></In>
                <In f={lf} at={30}><svg width="110" height="40"><path d="M0 20h96M80 6l18 14-18 14" stroke={C.brass} strokeWidth="5" fill="none" /></svg></In>
                <In f={lf} at={40}><div style={{textAlign: 'center'}}><Kicker size={16}>Un mes después</Kicker><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 150, color: C.glow, lineHeight: 1}}><Counter f={lf} at={44} from={5350} to={130000} dur={70} fmt={(n) => n >= 129999 ? '130 mil' : Math.round(n).toLocaleString('es-CO')} /></div></div></In>
              </div>
              <In f={lf} at={90} style={{display: 'flex', gap: 24, marginTop: 36}}>
                {[['+125 mil', 'seguidores nuevos'], ['×24', 'crecimiento'], ['30 días', 'tiempo']].map(([a, c], i) => (
                  <Card key={i} style={{padding: '20px 26px', flex: 1}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 56, color: C.ivory}}>{a}</div><Kicker size={13} color={C.muted}>{c}</Kicker></Card>
                ))}
              </In>
            </div>
          </div>
        )},
      ]} />
    </div>
  );
};

const Mapa: React.FC<{f: number}> = ({f}) => {
  const b = 'mapa';
  const names = ['perfil en 3 segundos', 'seo social', 'senales de vida', 'contenido que se ve', 'ritmo y medicion'];
  const nc = names.map((n) => cue(b, n));
  const arr = cue(b, 'antes de arrancar');
  return (
    <>
      {/* big horizontal map */}
      <div style={{...full, opacity: 1 - io(f, arr - 6, 16)}}>
        {f < arr + 20 && (
          <div style={{...full, top: 60, bottom: 140}}>
            <div style={{position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center'}}>
              <In f={f} at={bS(b) + 2}><Kicker size={22}>Etapa 1 · Que te vean</Kicker></In>
              <In f={f} at={bS(b) + 8} style={{marginTop: 16}}><Title a="5 estaciones" b="en orden" size={110} align="center" /></In>
            </div>
            <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={940}>
              <line x1={260} y1={560} x2={1660} y2={560} stroke={C.dim} strokeWidth={2} strokeDasharray="3 9" />
              <line x1={260} y1={560} x2={260 + 1400 * interpolate(f, [nc[0], nc[4] + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} y2={560} stroke={C.brass} strokeWidth={4} />
            </svg>
            {STATIONS.map((s, i) => {
              const p = io(f, nc[i] - 4, 14);
              return (
                <div key={i} style={{position: 'absolute', left: 260 + i * 350 - 150, top: 518, width: 300, textAlign: 'center', opacity: 0.25 + 0.75 * p}}>
                  <div style={{margin: '0 auto', width: 84, height: 84, borderRadius: '50%', background: p > 0.5 ? C.brass : C.bg, border: `3px solid ${C.brass}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 42, color: p > 0.5 ? C.bg : C.brass, boxShadow: p > 0.5 ? '0 0 50px rgba(226,198,127,.45)' : 'none', transform: `scale(${0.85 + 0.15 * p})`}}>{s.n}</div>
                  <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 38, color: C.ivory, marginTop: 22, textTransform: 'uppercase', lineHeight: 1}}>{s.t}</div>
                  <div style={{fontFamily: SANS, fontSize: 21, color: C.muted, marginTop: 8}}>{s.s}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {f >= arr - 10 && (
        <Stage>
          <Beats f={f} end={bE(b)} beats={[
            {at: arr, el: (lf) => (
              <div style={{...full, display: 'flex', gap: 60, alignItems: 'center'}}>
                <In f={lf} at={2}><Img src={staticFile('pg/p4.png')} style={{height: 780, borderRadius: 12, border: `2px solid ${C.brass}`, boxShadow: '0 24px 60px rgba(0,0,0,.6)'}} /></In>
                <div style={{flex: 1}}>
                  <In f={lf} at={6}><Kicker size={20}>Antes de arrancar · PDF pág. 4</Kicker></In>
                  <In f={lf} at={10} style={{marginTop: 14}}><Title a="¿Qué tan visible" b="eres hoy?" size={92} /></In>
                  <In f={lf} at={cue(b, 'son 10 preguntas') - arr} style={{marginTop: 30}}>
                    <div style={{display: 'flex', gap: 14}}>
                      {[['0', 'no'], ['1', 'a medias'], ['2', 'sí']].map(([n, t], i) => (
                        <In key={i} f={lf} at={cue(b, 'son 10 preguntas') - arr + 20 + i * 18} style={{flex: 1}}>
                          <Card style={{padding: '18px 20px', textAlign: 'center'}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: C.glow}}>{n}</div><div style={{fontFamily: SANS, fontSize: 22, color: C.muted}}>{t}</div></Card>
                        </In>
                      ))}
                    </div>
                  </In>
                  <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 12}}>
                    {[['0–7', 'INVISIBLE', 'Empieza por la Estación 1', 'de 0 a 7'], ['8–14', 'A RATOS', 'Te ven, pero sin sistema', 'de 8 a 14'], ['15–20', 'VISIBLE', 'Ya tienes base', 'de 15 a 20']].map(([r, t, s, ph], i) => (
                      <In key={i} f={lf} at={cue(b, ph) - arr} x={-30} y={0}>
                        <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '14px 20px', borderRadius: 12, background: i === 0 ? 'rgba(201,162,74,.14)' : 'rgba(255,255,255,.03)', border: `1.5px solid ${i === 0 ? C.brass : C.line}`}}>
                          <div style={{fontFamily: MONO, fontSize: 26, color: C.glow, width: 110}}>{r}</div>
                          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: C.ivory, width: 170}}>{t}</div>
                          <div style={{fontFamily: SANS, fontSize: 24, color: C.muted}}>{s}</div>
                        </div>
                      </In>
                    ))}
                  </div>
                </div>
              </div>
            )},
            {at: cue(b, 'y toma hoy'), el: (lf) => {
              const ps = cue(b, 'pausa el video') - cue(b, 'y toma hoy');
              const flash = interpolate(lf, [26, 30, 40], [0, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
              return (
                <div style={{...full, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 100}}>
                  <div style={{position: 'relative'}}>
                    <IGProfile user="tu_perfil" posts="—" fol="—" sig="—" name="Tu perfil hoy" lines={['Así está tu bio hoy']} link="tulink.com" avatar="img/gym_logo.jpg" hl={['Nuevo', 'Fotos']} />
                    <div style={{position: 'absolute', inset: 0, borderRadius: 52, background: '#fff', opacity: flash}} />
                    <In f={lf} at={36} style={{position: 'absolute', top: 30, right: -40}}>
                      <div style={{background: C.brass, color: C.bg, fontFamily: HEAD, fontWeight: 800, fontSize: 40, padding: '8px 20px', borderRadius: 10, transform: 'rotate(6deg)'}}>TU ANTES</div>
                    </In>
                  </div>
                  <div>
                    <In f={lf} at={4}><Kicker size={22}>Hoy mismo</Kicker></In>
                    <In f={lf} at={8} style={{marginTop: 14}}><Title a="Pantallazo" b="de tu perfil" size={110} /></In>
                    <In f={lf} at={ps} style={{marginTop: 50}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
                        <div style={{width: 96, height: 96, borderRadius: '50%', border: `3px solid ${C.brass}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12}}>
                          <div style={{width: 12, height: 40, background: C.brass, borderRadius: 3}} /><div style={{width: 12, height: 40, background: C.brass, borderRadius: 3}} />
                        </div>
                        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 56, color: C.ivory}}>PAUSA · HAZLO · SIGUE</div>
                      </div>
                    </In>
                  </div>
                </div>
              );
            }},
            {at: cue(b, 'en cada estacion vas'), el: (lf) => (
              <div style={{...full, display: 'flex', alignItems: 'center', gap: 50}}>
                <In f={lf} at={2}><Img src={staticFile('img/gym_interior.jpg')} style={{width: 620, height: 780, objectFit: 'cover', borderRadius: 20, boxShadow: '0 30px 80px rgba(0,0,0,.6)'}} /></In>
                <div>
                  <In f={lf} at={8} style={{display: 'flex', alignItems: 'center', gap: 22}}>
                    <Img src={staticFile('img/gym_logo.jpg')} style={{width: 110, height: 110, borderRadius: '50%'}} />
                    <div><Kicker size={18}>Tu ejemplo</Kicker><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 60, color: C.ivory}}>UN GYM EN MEDELLÍN</div></div>
                  </In>
                  <In f={lf} at={16} style={{marginTop: 22, maxWidth: 620}}><div style={{fontFamily: SANS, fontSize: 30, color: C.muted, lineHeight: 1.4}}>Su perfil, sus palabras clave, sus historias, sus videos y sus métricas. Así sabes cómo se debe ver.</div></In>
                  <In f={lf} at={cue(b, 'arranco con 3') - cue(b, 'en cada estacion vas')} style={{marginTop: 40}}>
                    <Card style={{padding: '24px 34px', display: 'inline-flex', alignItems: 'baseline', gap: 24}}>
                      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 110, color: C.glow, lineHeight: 1}}>3<span style={{fontSize: 60, color: C.muted}}> / 20</span></div>
                      <div style={{fontFamily: MONO, fontSize: 26, color: C.ivory, letterSpacing: '0.2em'}}>INVISIBLE</div>
                    </Card>
                  </In>
                </div>
              </div>
            )},
          ]} />
        </Stage>
      )}
    </>
  );
};

/* -------- Estación 1 -------- */
const E1: React.FC<{f: number}> = ({f}) => {
  const b = 'e1';
  const L = [cue(b, 'linea 1'), cue(b, 'linea 2'), cue(b, 'linea 3'), cue(b, 'linea 4')];
  const usa = cue(b, 'usa la bio de 4');
  const formula: [string, string, string][] = [
    ['Qué + para quién', '[Producto] para [cliente] que [resultado]', 'Gym para principiantes que quieren bajar de peso'],
    ['Prueba', '+[número] clientes · [años] · [ciudad]', '+1.500 socios · 8 años en Laureles'],
    ['Diferencial', '[Lo que haces distinto]', 'Coach en cada clase'],
    ['Acción', 'Escribe “[PALABRA]” y [beneficio] ↓', 'Escribe CLASE y entrena gratis ↓'],
  ];
  const nom = cue(b, 'en el nombre de perfil');
  return (
    <Stage>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => <StationTitle f={lf} i={1} a="Perfil en" b="3 segundos" lede="Que cualquiera entienda quién eres, qué vendes y para quién." />},
        {at: cue(b, 'alguien ve tu video'), el: (lf) => {
          const sec = Math.max(1, 3 - Math.floor(lf / 22));
          const ring = interpolate(lf, [0, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 90}}>
              <svg width="420" height="420" viewBox="0 0 420 420">
                <circle cx="210" cy="210" r="180" stroke={C.line} strokeWidth="14" fill="none" />
                <circle cx="210" cy="210" r="180" stroke={C.brass} strokeWidth="14" fill="none" strokeDasharray={2 * Math.PI * 180} strokeDashoffset={2 * Math.PI * 180 * ring} transform="rotate(-90 210 210)" strokeLinecap="round" />
                <text x="210" y="250" textAnchor="middle" fontFamily="Big Shoulders Display" fontWeight="800" fontSize="150" fill={C.ivory}>{sec}s</text>
              </svg>
              <div style={{maxWidth: 680}}>
                <In f={lf} at={4}><Kicker size={20}>Lo que pasa en su cabeza</Kicker></In>
                <In f={lf} at={10} style={{marginTop: 16}}><Title a="¿Te sigo" b="o me voy?" size={110} /></In>
                <In f={lf} at={cue(b, 'tu bio no es') - cue(b, 'alguien ve tu video')} style={{marginTop: 40}}>
                  <Card paper style={{padding: '24px 30px'}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 50}}>“Esto es para mí.”</div><Kicker size={14} color="#7a6440" style={{marginTop: 6}}>Lo que debe pensar tu cliente</Kicker></Card>
                </In>
              </div>
            </div>
          );
        }},
        {at: cue(b, 'mira el antes'), el: (lf) => {
          const errs = ['Nombre sin palabra clave', 'Frase genérica', 'Valores sin prueba', 'Información sin acción', 'Link a 12 botones', 'Destacadas viejas'];
          const st = cue(b, 'bonito pero') - cue(b, 'mira el antes');
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 70}}>
              <div style={{position: 'relative'}}>
                <IGProfile user="laurelesclub" posts="212" fol="1.240" sig="980" name="Laureles Club" lines={['Entrena con nosotros', 'Sin excusas · Disciplina · Pasión', 'Lunes a sábado']} link="linktr.ee/laurelesclub" avatar="img/gym_logo.jpg" hl={['Nuevo', 'Fotos', '2023', 'Varios']} />
                {[[208, 14], [236, 340], [260, 340], [284, 340], [306, 300], [410, 340]].map(([t, l], i) => <Mark key={i} n={i + 1} f={lf} at={st + i * 8} style={{top: t, left: l + 40}} />)}
              </div>
              <div style={{flex: 1}}>
                <In f={lf} at={2}><Kicker size={20}>Así se ve el antes · 3 de 20</Kicker></In>
                <In f={lf} at={6} style={{marginTop: 12}}><Title a="Bonito, pero" b="no dice nada" size={92} /></In>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 34}}>
                  {errs.map((e, i) => (
                    <In key={i} f={lf} at={st + i * 8} style={{display: 'flex', gap: 14, alignItems: 'center', padding: '14px 16px', borderRadius: 12, background: 'rgba(255,255,255,.03)', border: `1.5px solid ${C.line}`}}>
                      <Num n={i + 1} size={36} /><div style={{fontFamily: SANS, fontSize: 24, color: C.ivory}}>{e}</div>
                    </In>
                  ))}
                </div>
              </div>
            </div>
          );
        }},
        {at: usa, el: (lf) => (
          <div style={{...full, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
            <In f={lf} at={2}><Kicker size={20}>Fórmula · La bio de 4 líneas · PDF pág. 5</Kicker></In>
            <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 26}}>
              {formula.map(([lbl, tpl, ex], i) => {
                const at = L[i] - usa;
                const on = lf >= at;
                return (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '20px 26px', borderRadius: 16, background: on ? C.card : 'rgba(255,255,255,.02)', border: `1.5px solid ${on ? C.brass : C.line}`, opacity: 0.35 + 0.65 * io(lf, at, 12)}}>
                    <Num n={i + 1} on={on} size={58} />
                    <div style={{width: 300}}><Kicker size={15} color={on ? C.brass : C.dim}>Línea {i + 1}</Kicker><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: C.ivory, textTransform: 'uppercase'}}>{lbl}</div></div>
                    <div style={{flex: 1}}>
                      <div style={{fontFamily: MONO, fontSize: 21, color: C.muted}}>{tpl}</div>
                      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.glow, marginTop: 6, opacity: io(lf, at + 20, 14)}}>→ {ex}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )},
        {at: nom, el: (lf) => {
          const lk = cue(b, 'cambia el link') - nom, fj = cue(b, 'y fija 3') - nom;
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 70}}>
              <IGProfile user="gymlaureles.mde" posts="214" fol="18,4 mil" sig="310" name="Gym Laureles | Gimnasio en Medellín" lines={['Gym para principiantes que quieren bajar de peso', '+1.500 socios · 8 años en Laureles', 'Coach en cada clase', 'Escribe CLASE y entrena gratis ↓']} link={lf > lk + 10 ? 'wa.me/gymlaureles' : 'linktr.ee/laurelesclub'} avatar="img/gym_logo.jpg"
                hl={['Precios', 'Horarios', 'Resultados', 'Socios', 'Ubicación']} hlImgs={['img/gym_interior.jpg', 'img/gym_pesas.jpg', 'img/gym_laura.jpg', 'img/gym_camila.jpg', 'img/gym_clase.jpg']}
                hiName={io(lf, 6, 12) * (1 - io(lf, lk - 10, 10))} hiLink={io(lf, lk + 8, 10) * (1 - io(lf, fj - 6, 10))}
                pins={['img/gym_coach_video.jpg', 'img/gym_laura.jpg', 'img/gym_pesas.jpg', 'img/gym_interior.jpg', 'img/gym_clase.jpg', 'img/gym_andres.jpg']} pinLabels={lf > fj ? ['Quiénes somos', 'Laura: −12 kg', 'Planes y precios'] : undefined} />
              <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 22}}>
                <In f={lf} at={2}><Kicker size={20}>Así se ve el después</Kicker></In>
                {[
                  {at: 6, k: 'Nombre de perfil', t: 'Palabra clave + ciudad', ex: 'Gym Laureles | Gimnasio en Medellín'},
                  {at: lk, k: 'Link', t: 'Directo a WhatsApp', ex: 'linktr.ee (12 botones) → wa.me/gymlaureles'},
                  {at: fj, k: '3 fijados', t: 'Quién eres · prueba · cómo comprar', ex: 'Quiénes somos · Laura −12 kg · Planes y precios'},
                ].map((r, i) => (
                  <In key={i} f={lf} at={r.at} x={30} y={0}>
                    <Card style={{padding: '22px 26px', borderColor: lf >= r.at ? C.brass : C.line}}>
                      <Kicker size={15}>{r.k}</Kicker>
                      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: C.ivory, textTransform: 'uppercase', marginTop: 4}}>{r.t}</div>
                      <div style={{fontFamily: SANS, fontSize: 24, color: C.glow, marginTop: 6}}>{r.ex}</div>
                    </Card>
                  </In>
                ))}
              </div>
            </div>
          );
        }},
        {at: cue(b, 'en tiktok tienes'), el: (lf) => {
          const pr = cue(b, 'si no sabes como') - cue(b, 'en tiktok tienes');
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 50}}>
              <div style={{width: 640, opacity: 1 - io(lf, pr - 6, 12) * 0.6}}>
                <In f={lf} at={2}><Kicker size={20}>Límites de caracteres</Kicker></In>
                {[['Instagram', 150, 150], ['TikTok', 80, 80]].map(([n, v], i) => (
                  <In key={i} f={lf} at={8 + i * 16} style={{marginTop: 26}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: C.ivory}}><span>{n as string}</span><span style={{color: C.glow}}>{v as number}</span></div>
                    <div style={{height: 16, background: 'rgba(255,255,255,.06)', borderRadius: 8, marginTop: 8}}><div style={{height: '100%', width: `${((v as number) / 150) * 100 * io(lf, 12 + i * 16, 30)}%`, background: C.brass, borderRadius: 8}} /></div>
                  </In>
                ))}
                <In f={lf} at={44} style={{marginTop: 30}}><Card style={{padding: '18px 22px'}}><Kicker size={14} color={C.muted}>TikTok del gym</Kicker><div style={{fontFamily: SANS, fontSize: 25, lineHeight: 1.45, marginTop: 6}}>Gym para principiantes · Medellín<br />+1.500 socios en 8 años<br />Primer día gratis ↓</div></Card></In>
              </div>
              <In f={lf} at={pr} style={{flex: 1}}>
                <Card paper style={{padding: '24px 28px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <div style={{background: C.ink, color: C.paper, fontFamily: MONO, fontSize: 14, padding: '5px 10px', borderRadius: 6, letterSpacing: '0.15em'}}>SKILL · BIO EN 3 SEGUNDOS</div>
                    <Kicker size={14} color="#7a6440">PDF pág. 9</Kicker>
                  </div>
                  <div style={{fontFamily: MONO, fontSize: 18.5, lineHeight: 1.6, marginTop: 14, color: '#2b2118'}}>
                    {['Actúa como estratega de redes sociales.', 'Mi negocio: [qué vendes]', 'Mi cliente ideal: [quién compra]', 'Resultado que le doy: [qué cambia]', 'Prueba: [clientes, años, ciudad]', 'Palabra clave: [lo que buscan]', 'Acción que quiero: [WhatsApp, agendar]', 'Escribe 5 bios para Instagram (150)', 'y su versión para TikTok (80).'].map((l, i) => (
                      <div key={i} style={{opacity: io(lf, pr + 6 + i * 4, 10)}}>{l.split(/(\[[^\]]+\])/).map((s, k) => <span key={k} style={{color: s.startsWith('[') ? '#a5701f' : undefined, fontWeight: s.startsWith('[') ? 500 : 400}}>{s}</span>)}</div>
                    ))}
                  </div>
                </Card>
              </In>
            </div>
          );
        }},
        {at: cue(b, 'sabes que esta lista'), el: (lf) => <Listo f={lf} text="Le muestras tu perfil 3 segundos a alguien que no te conoce y te dice qué vendes y para quién." />},
      ]} />
    </Stage>
  );
};

/* -------- Estación 2 -------- */
const E2: React.FC<{f: number}> = ({f}) => {
  const b = 'e2';
  const p1 = cue(b, 'paso 1');
  const p2 = cue(b, 'paso 2');
  const p3 = cue(b, 'paso 3');
  const places = [
    ['Nombre del perfil', 'en el nombre de perfil'], ['Primera línea de la bio', 'en la primera linea de la bio'], ['Primera línea del caption', 'en la primera linea del caption'],
    ['Texto en pantalla (1er segundo)', 'en el texto en pantalla'], ['Dila en voz alta', 'dila en voz alta'], ['Texto alternativo', 'en el texto alternativo'], ['Ubicación + 3 a 5 hashtags', 'y en la ubicacion'],
  ].map(([t, ph]) => ({t, at: cue(b, ph)}));
  const search = (lf: number, full_: boolean) => {
    const q = 'gym en medellín';
    const n = Math.min(q.length, Math.floor(Math.max(0, lf - 6) / 3));
    const sug = ['gym medellín laureles', 'gym medellín precios', 'gym medellín para principiantes', 'gym medellín para mujeres', 'gym medellín económico', 'gym medellín 24 horas'];
    return (
      <Phone w={440} h={800}>
        <div style={{padding: '20px 20px'}}>
          <div style={{background: '#262626', borderRadius: 12, padding: '12px 16px', fontSize: 20, display: 'flex', gap: 10, alignItems: 'center'}}>
            <svg width="20" height="20"><circle cx="8" cy="8" r="6.5" stroke="#aaa" strokeWidth="2" fill="none" /><path d="M13 13l5 5" stroke="#aaa" strokeWidth="2" /></svg>
            <span>{q.slice(0, n)}<span style={{opacity: Math.floor(lf / 15) % 2 ? 0 : 1}}>|</span></span>
          </div>
          {full_ && sug.map((s, i) => (
            <div key={i} style={{display: 'flex', gap: 14, alignItems: 'center', padding: '16px 6px', fontSize: 19, borderBottom: '1px solid #1d1d1d', opacity: io(lf, 56 + i * 8, 10), background: i === 2 ? 'rgba(201,162,74,.16)' : 'none', borderRadius: 8}}>
              <svg width="18" height="18"><circle cx="7" cy="7" r="5.5" stroke="#888" strokeWidth="2" fill="none" /><path d="M11 11l5 5" stroke="#888" strokeWidth="2" /></svg>{s}
            </div>
          ))}
        </div>
      </Phone>
    );
  };
  return (
    <Stage>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => <StationTitle f={lf} i={2} a="SEO" b="social" lede="Que te encuentren cuando buscan lo que vendes." />},
        {at: cue(b, 'instagram y tiktok ya'), el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 80}}>
            {search(lf, false)}
            <div>
              <In f={lf} at={4}><Kicker size={20}>Instagram y TikTok</Kicker></In>
              <In f={lf} at={8} style={{marginTop: 14}}><Title a="Ya son" b="buscadores" size={120} /></In>
              <In f={lf} at={cue(b, 'si tus palabras') - cue(b, 'instagram y tiktok ya')} style={{marginTop: 40, maxWidth: 640}}><div style={{fontFamily: SANS, fontSize: 34, color: C.muted, lineHeight: 1.4}}>Si tus palabras no están ahí, <span style={{color: C.ivory, fontWeight: 600}}>no apareces.</span></div></In>
            </div>
          </div>
        )},
        {at: p1, el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 80}}>
            {search(lf + 60, true)}
            <div style={{maxWidth: 720}}>
              <In f={lf} at={2} style={{display: 'flex', alignItems: 'center', gap: 18}}><Num n={1} size={62} /><Kicker size={22}>Paso 1 · La lupa</Kicker></In>
              <In f={lf} at={8} style={{marginTop: 20}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 70, color: C.ivory, lineHeight: 1}}>ESCRIBE TU SERVICIO Y ANOTA EL AUTOCOMPLETADO</div></In>
              <In f={lf} at={cue(b, 'eso es lo que') - p1} style={{marginTop: 30}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 48, color: C.brass}}>Eso es lo que la gente de verdad busca.</div></In>
            </div>
          </div>
        )},
        {at: p2, el: (lf) => {
          const rows: [string, string, string][] = [['Principal', 'principal gym', 'gym en Medellín'], ['Secundarias', 'secundarias', 'gym para principiantes · bajar de peso · entrenador personal'], ['Local', 'local laureles', 'Laureles']];
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 60}}>
              <In f={lf} at={2}><Img src={staticFile('pg/p11.png')} style={{height: 760, borderRadius: 12, border: `2px solid ${C.brass}`}} /></In>
              <div style={{flex: 1}}>
                <In f={lf} at={4} style={{display: 'flex', alignItems: 'center', gap: 18}}><Num n={2} size={62} /><Kicker size={22}>Paso 2 · Tu mapa de palabras · pág. 11</Kicker></In>
                <In f={lf} at={10} style={{display: 'flex', gap: 14, marginTop: 24}}>
                  {[['1', 'principal'], ['3', 'secundarias'], ['1', 'local']].map(([n, t], i) => <Card key={i} style={{flex: 1, padding: '16px 18px', textAlign: 'center'}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 70, color: C.glow, lineHeight: 1}}>{n}</div><div style={{fontFamily: SANS, fontSize: 24, color: C.muted}}>{t}</div></Card>)}
                </In>
                <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24}}>
                  {rows.map(([k, ph, v], i) => (
                    <In key={i} f={lf} at={cue(b, ph) - p2} x={30} y={0}>
                      <div style={{display: 'flex', gap: 20, padding: '16px 22px', borderRadius: 12, background: C.card, border: `1.5px solid ${C.brass}`}}>
                        <div style={{fontFamily: MONO, fontSize: 20, color: C.brass, width: 170, paddingTop: 6}}>{k.toUpperCase()}</div>
                        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, color: C.ivory}}>{v}</div>
                      </div>
                    </In>
                  ))}
                </div>
              </div>
            </div>
          );
        }},
        {at: p3, el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 60}}>
            <div style={{flex: 1}}>
              <In f={lf} at={2} style={{display: 'flex', alignItems: 'center', gap: 18}}><Num n={3} size={62} /><Kicker size={22}>Paso 3 · Los 7 lugares de tu palabra · pág. 12</Kicker></In>
              <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24}}>
                {places.map((p, i) => {
                  const on = io(lf, p.at - p3, 10);
                  return (
                    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '11px 18px', borderRadius: 12, background: on > 0.5 ? C.card : 'transparent', border: `1.5px solid ${on > 0.5 ? C.brass : C.line}`, opacity: 0.3 + 0.7 * on}}>
                      <Num n={i + 1} on={on > 0.5} size={40} />
                      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 29, color: C.ivory}}>{p.t}</div>
                    </div>
                  );
                })}
              </div>
              <In f={lf} at={cue(b, 'una principal y una secundaria') - p3} style={{marginTop: 18}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 36, color: C.brass}}>Una principal + una secundaria por publicación, sin rellenar.</div></In>
            </div>
            <In f={lf} at={6}><PostSEO lf={lf} marks={places.map((p) => p.at - p3)} /></In>
          </div>
        )},
        {at: cue(b, 'en 2 a 4 semanas'), el: (lf) => <Listo f={lf} text="Buscas tu palabra principal desde otra cuenta y tu perfil o tus videos empiezan a aparecer. Dale 2 a 4 semanas." />},
      ]} />
    </Stage>
  );
};
const PostSEO: React.FC<{lf: number; marks: number[]}> = ({lf, marks}) => (
  <div style={{position: 'relative'}}>
    <Phone w={420} h={800}>
      <div style={{padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10}}>
        <Img src={staticFile('img/gym_logo.jpg')} style={{width: 36, height: 36, borderRadius: '50%'}} />
        <div><div style={{fontWeight: 700, fontSize: 15}}>gymlaureles.mde</div><div style={{fontSize: 12, color: '#bbb'}}>Gym Laureles · Medellín</div></div>
      </div>
      <div style={{position: 'relative', height: 430}}>
        <Img src={staticFile('img/gym_coach_clase.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <div style={{position: 'absolute', top: 30, left: 18, right: 18, fontFamily: HEAD, fontWeight: 800, fontSize: 40, lineHeight: 1, textShadow: '0 3px 10px #000'}}>TU PRIMER MES EN EL GYM: 3 ERRORES</div>
        <div style={{position: 'absolute', bottom: 16, left: 16, right: 16, fontSize: 14, background: 'rgba(0,0,0,.6)', padding: '6px 10px', borderRadius: 6}}>…si vas a empezar en un gimnasio en Medellín…</div>
      </div>
      <div style={{padding: '12px 16px', fontSize: 14.5, lineHeight: 1.45}}>
        <b>2.318 Me gusta</b><br /><b>gymlaureles.mde</b> Gimnasio en Medellín para principiantes: los 3 errores que más vemos el primer mes.<br />
        <span style={{color: '#8fb4ff'}}>#gymmedellin #gimnasiolaureles #gymprincipiantes</span>
      </div>
    </Phone>
    {[[14, 380], [-999, 0], [602, 380], [100, 380], [430, 380], [-999, 0], [64, 380]].map(([t, l], i) => t > 0 ? <Mark key={i} n={i + 1} f={lf} at={marks[i]} style={{top: t + 40, left: l}} /> : null)}
  </div>
);

/* -------- Estación 3 -------- */
const E3: React.FC<{f: number}> = ({f}) => {
  const b = 'e3';
  const rs = cue(b, 'las reglas son simples');
  const rules = [['Nunca más de 3 días sin publicar', 'nunca mas de 3'], ['Mínimo 3 historias todos los días', 'minimo 3 historias'], ['Destacadas con portada limpia', 'destacadas con portada'], ['WhatsApp Business con bienvenida automática', 'y whatsapp business']].map(([t, ph]) => ({t, at: cue(b, ph)}));
  const sem = cue(b, 'asi se ve una semana');
  const days = [
    {d: 'Lunes', img: 'img/gym_interior.jpg', t: 'Así está el gym hoy a las 6 a. m.', ph: 'el lunes'},
    {d: 'Martes', img: 'img/gym_camila.jpg', t: '“Bajé 8 kg y ahora sí me gusta entrenar”', ph: 'el martes'},
    {d: 'Miércoles', img: 'img/gym_pesas.jpg', t: '¿Con qué empiezas? Cardio · Pesas', ph: 'el miercoles'},
    {d: 'Jueves', img: 'img/gym_andres.jpg', t: 'Primer día de Andrés. ¡Bienvenido!', ph: 'el jueves'},
    {d: 'Viernes', img: 'img/gym_clase.jpg', t: '¿Tengo que venir todos los días? No. Con 3 basta.', ph: 'ninguna toma'},
    {d: 'Sábado', img: 'img/gym_juan.jpg', t: 'Soy Juan, el coach de las 6 p. m.', ph: 'ninguna toma'},
    {d: 'Domingo', img: 'img/gym_coach_clase.jpg', t: 'Esta semana: clase gratis. Escribe CLASE', ph: 'ninguna toma'},
  ].map((x, i) => ({...x, at: cue(b, x.ph) + (i >= 4 ? (i - 4) * 8 : 0)}));
  return (
    <Stage>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => <StationTitle f={lf} i={3} a="Señales" b="de vida" lede="Que se note que tu negocio está abierto, activo y es confiable." />},
        {at: cue(b, 'te encuentran'), el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 80}}>
            <div style={{position: 'relative'}}>
              <IGProfile user="negocio_x" posts="41" fol="890" sig="300" name="Negocio X" lines={['Bienvenidos']} link="negocio.com" avatar="img/gym_logo.jpg" hl={['Nuevo']} dim={0.5} />
              <In f={lf} at={30} style={{position: 'absolute', top: 470, left: 30, right: 30}}><div style={{background: 'rgba(0,0,0,.8)', border: `2px solid ${C.brass}`, borderRadius: 12, padding: '14px 18px', fontFamily: MONO, fontSize: 20, color: C.glow, textAlign: 'center'}}>ÚLTIMA PUBLICACIÓN · HACE 2 MESES</div></In>
            </div>
            <div>
              <In f={lf} at={40}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 80, color: C.brass}}>“Este negocio ya cerró.”</div></In>
              <In f={lf} at={cue(b, 'ser visible tambien') - cue(b, 'te encuentran')} style={{marginTop: 40}}><Title a="Ser visible es" b="demostrar que estás abierto" size={80} /></In>
            </div>
          </div>
        )},
        {at: rs, el: (lf) => {
          const wa = cue(b, 'saludo lo que mas') - rs;
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 60}}>
              <div style={{flex: 1}}>
                <In f={lf} at={2}><Kicker size={20}>Las reglas · pág. 14</Kicker></In>
                <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24}}>
                  {rules.map((r, i) => (
                    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 22px', borderRadius: 14, background: C.card, border: `1.5px solid ${lf >= r.at - rs ? C.brass : C.line}`, opacity: 0.35 + 0.65 * io(lf, r.at - rs, 10)}}>
                      <Check p={io(lf, r.at - rs + 4, 12)} size={40} />
                      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 31, color: C.ivory}}>{r.t}</div>
                    </div>
                  ))}
                </div>
                <In f={lf} at={rules[2].at - rs + 20} style={{display: 'flex', gap: 16, marginTop: 22}}>
                  {['Precios', 'Horarios', 'Resultados', 'Clientes', 'Ubicación'].map((h, i) => (
                    <div key={i} style={{textAlign: 'center'}}><div style={{width: 76, height: 76, borderRadius: '50%', border: `2px solid ${C.brass}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 32, color: C.glow}}>{h[0]}</div><div style={{fontFamily: SANS, fontSize: 18, color: C.muted, marginTop: 6}}>{h}</div></div>
                  ))}
                </In>
              </div>
              <In f={lf} at={rules[3].at - rs + 6}>
                <Phone w={430} h={800}>
                  <div style={{background: '#0b141a', height: '100%', padding: '14px 0'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', background: '#1f2c33'}}><Img src={staticFile('img/gym_logo.jpg')} style={{width: 40, height: 40, borderRadius: '50%'}} /><div><div style={{fontWeight: 600}}>Gym Laureles</div><div style={{fontSize: 12, color: '#8aa'}}>cuenta de empresa</div></div></div>
                    <div style={{padding: 18, display: 'flex', flexDirection: 'column', gap: 12}}>
                      {[['Saludo + quién eres', '¡Hola! Bienvenido a Gym Laureles, tu gimnasio en Medellín.'], ['Lo que más preguntan', 'Abrimos de lunes a sábado, de 5 a. m. a 10 p. m. Planes desde $120.000 al mes.'], ['Siguiente paso', 'Escribe CLASE y te agendamos tu primer día gratis.']].map(([k, t], i) => (
                        <div key={i} style={{opacity: io(lf, wa + i * 24, 12), transform: `translateY(${(1 - io(lf, wa + i * 24, 12)) * 10}px)`}}>
                          <div style={{fontFamily: MONO, fontSize: 12, color: C.glow, marginBottom: 4, letterSpacing: '0.1em'}}>{k.toUpperCase()}</div>
                          <div style={{background: '#005c4b', padding: '10px 14px', borderRadius: '12px 12px 12px 2px', fontSize: 17, lineHeight: 1.35}}>{t}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Phone>
              </In>
            </div>
          );
        }},
        {at: sem, el: (lf) => (
          <div style={{...full, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
            <In f={lf} at={2}><Kicker size={20}>Una semana de prueba de vida · pág. 15</Kicker></In>
            <div style={{display: 'flex', gap: 14, marginTop: 26}}>
              {days.map((d, i) => {
                const on = io(lf, d.at - sem, 12);
                return (
                  <div key={i} style={{flex: 1, opacity: 0.25 + 0.75 * on, transform: `translateY(${(1 - on) * 16}px)`}}>
                    <div style={{position: 'relative', height: 520, borderRadius: 16, overflow: 'hidden', border: `2px solid ${on > 0.5 ? C.brass : C.line}`}}>
                      <Img src={staticFile(d.img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                      <div style={{position: 'absolute', top: 8, left: 8, right: 8, height: 3, background: 'rgba(255,255,255,.4)', borderRadius: 2}}><div style={{width: `${on * 100}%`, height: '100%', background: '#fff'}} /></div>
                      <div style={{position: 'absolute', left: 10, right: 10, top: '40%', background: 'rgba(255,255,255,.92)', color: '#111', fontFamily: SANS, fontWeight: 600, fontSize: 17, padding: '8px 10px', borderRadius: 8, textAlign: 'center', lineHeight: 1.25}}>{d.t}</div>
                    </div>
                    <div style={{fontFamily: MONO, fontSize: 17, color: on > 0.5 ? C.glow : C.dim, textAlign: 'center', marginTop: 12, letterSpacing: '0.12em'}}>{d.d.toUpperCase()}</div>
                  </div>
                );
              })}
            </div>
            <In f={lf} at={cue(b, 'ninguna toma') - sem + 30} style={{marginTop: 22, textAlign: 'center'}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 44, color: C.brass}}>Ninguna toma más de 30 segundos.</div></In>
          </div>
        )},
        {at: cue(b, 'esta lista cuando'), el: (lf) => <Listo f={lf} text="Alguien entra hoy a tu perfil y en 10 segundos ve actividad reciente, prueba social y cómo comprarte." />},
      ]} />
    </Stage>
  );
};

/* -------- Estación 4 -------- */
const E4: React.FC<{f: number}> = ({f}) => {
  const b = 'e4';
  const fm = cue(b, 'usa 4 formatos');
  const forms = [['Problema → solución rápida', '“¿Te duelen las rodillas en la sentadilla? Corrige esto.”', 'problema y solucion rapida'], ['Mito o error común', '“Hacer abdominales no te quita la barriga.”', 'mito o error'], ['Proceso o antes y después', '“Así fue la transformación de Laura en 4 meses.”', 'proceso o antes'], ['Tendencia adaptada', '“Yo el primer día en el gym vs. yo al mes.”', 'y tendencia adaptada']].map(([t, e, ph]) => ({t, e, at: cue(b, ph)}));
  const es = cue(b, 'la estructura es de 45');
  const segs = [['Gancho', '0–3 s', '“El error número 1 de los principiantes en el gym.”', 'gancho de 0'], ['Problema', '3–10 s', '“Llegan motivados, entrenan los 7 días y a las dos semanas lo dejan.”', 'problema hasta'], ['Solución', '10–35 s', '“Empieza con 3 días por semana, cuerpo completo.”', 'solucion en maximo'], ['Cierre', '35–45 s', '“Guárdalo para tu primera semana.”', 'y cierre pidiendo']].map(([a, t, e, ph]) => ({a, t, e, at: cue(b, ph)}));
  const cr = cue(b, 'con estas reglas');
  return (
    <Stage>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => <StationTitle f={lf} i={4} a="Contenido" b="que se ve" lede="Videos que llegan a gente que todavía no te sigue." />},
        {at: cue(b, 'tus seguidores no'), el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 70}}>
            <svg width="620" height="560">
              <circle cx="190" cy="300" r={90 * io(lf, 4, 16)} fill="rgba(110,98,82,.35)" stroke={C.dim} strokeWidth="2" />
              <text x="190" y="306" textAnchor="middle" fontFamily="DM Mono" fontSize="18" fill={C.muted}>SEGUIDORES</text>
              <circle cx="420" cy="280" r={190 * io(lf, 30, 22)} fill="rgba(201,162,74,.18)" stroke={C.brass} strokeWidth="3" />
              <text x="420" y="288" textAnchor="middle" fontFamily="DM Mono" fontSize="24" fill={C.glow} opacity={io(lf, 40, 10)}>DESCONOCIDOS</text>
            </svg>
            <div style={{maxWidth: 640}}>
              <In f={lf} at={6}><Title a="Los desconocidos" b="te hacen visible" size={96} /></In>
              <In f={lf} at={cue(b, 'por eso este contenido') - cue(b, 'tus seguidores no')} style={{marginTop: 36}}>
                <Card style={{padding: '22px 26px'}}><div style={{fontFamily: SANS, fontSize: 32, lineHeight: 1.4}}>Habla del <b style={{color: C.glow}}>problema de tu cliente</b>, no de tu producto.</div></Card>
              </In>
            </div>
          </div>
        )},
        {at: fm, el: (lf) => (
          <div style={{...full, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
            <In f={lf} at={2}><Kicker size={20}>Los 4 formatos · pág. 16</Kicker></In>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 26}}>
              {forms.map((x, i) => {
                const on = io(lf, x.at - fm, 12);
                return (
                  <div key={i} style={{padding: '30px 32px', borderRadius: 18, background: C.card, border: `1.5px solid ${on > 0.5 ? C.brass : C.line}`, opacity: 0.3 + 0.7 * on, minHeight: 250}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Num n={`0${i + 1}`} on={on > 0.5} size={54} /><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: C.ivory, textTransform: 'uppercase'}}>{x.t}</div></div>
                    <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 36, color: C.glow, marginTop: 20, lineHeight: 1.25}}>{x.e}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )},
        {at: cue(b, 'la regla si'), el: (lf) => {
          const sw = cue(b, 'los primeros 3 segundos son') - cue(b, 'la regla si');
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 90}}>
              <Phone w={430} h={800}>
                <Img src={staticFile('img/gym_coach_video.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
                <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center'}}>
                  <div style={{position: 'relative', display: 'inline-block', opacity: 1 - io(lf, sw, 12)}}>
                    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 42, textShadow: '0 3px 10px #000'}}>Hola, soy…</div>
                    <div style={{position: 'absolute', left: -10, right: -10, top: '50%', height: 6, background: C.brass, transform: `scaleX(${io(lf, 30, 12)})`, transformOrigin: 'left'}} />
                  </div>
                  <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 62, lineHeight: 0.95, textShadow: '0 4px 14px #000', opacity: io(lf, sw + 4, 12), marginTop: -50}}>ERROR #1<br />EN EL GYM</div>
                </div>
              </Phone>
              <div style={{maxWidth: 700}}>
                <In f={lf} at={4}><Kicker size={20}>La regla</Kicker></In>
                <In f={lf} at={8} style={{marginTop: 14}}><Title a="Si empieza con" b="“Hola, soy…”, perdiste" size={90} /></In>
                <In f={lf} at={sw} style={{marginTop: 40}}><Card style={{padding: '22px 26px'}}><div style={{fontFamily: SANS, fontSize: 31, lineHeight: 1.4}}>Los primeros <b style={{color: C.glow}}>3 segundos</b> son el gancho, con <b style={{color: C.glow}}>texto en pantalla</b> que diga lo mismo que dices.</div></Card></In>
              </div>
            </div>
          );
        }},
        {at: es, el: (lf) => {
          const pg = cue(b, 'en la pagina 17') - es;
          return (
            <div style={{...full, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <In f={lf} at={2}><Kicker size={20}>Tu primer video · estructura de 45 segundos · pág. 18</Kicker></In>
              <div style={{display: 'flex', height: 22, borderRadius: 11, overflow: 'hidden', marginTop: 30, background: 'rgba(255,255,255,.05)'}}>
                {segs.map((s, i) => <div key={i} style={{width: `${[3, 7, 25, 10][i] / 45 * 100}%`, background: i % 2 ? C.glow : C.brass, opacity: io(lf, s.at - es, 10), borderRight: `2px solid ${C.bg}`}} />)}
              </div>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginTop: 20}}>
                {segs.map((s, i) => {
                  const on = io(lf, s.at - es, 12);
                  return (
                    <div key={i} style={{padding: '22px 22px', borderRadius: 16, background: C.card, border: `1.5px solid ${on > 0.5 ? C.brass : C.line}`, opacity: 0.25 + 0.75 * on, minHeight: 300}}>
                      <Kicker size={16}>0{i + 1} · {s.t}</Kicker>
                      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 50, color: C.ivory, textTransform: 'uppercase', marginTop: 8}}>{s.a}</div>
                      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 28, color: C.glow, marginTop: 12, lineHeight: 1.25}}>{s.e}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{display: 'flex', gap: 60, marginTop: 34}}>
                <PageChip p={17} label="10 ganchos para copiar" f={lf} at={pg} />
                <PageChip p={19} label="30 ideas en 5 minutos" f={lf} at={pg + 70} />
              </div>
            </div>
          );
        }},
        {at: cr, el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 80}}>
            <In f={lf} at={2}><Img src={staticFile('img/post_1m.jpg')} style={{height: 800, borderRadius: 26, boxShadow: '0 30px 80px rgba(0,0,0,.6)', transform: 'rotate(-2deg)'}} /></In>
            <div>
              <In f={lf} at={6}><Kicker size={20}>Caso real · un solo post</Kicker></In>
              <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 170, color: C.glow, lineHeight: 1, marginTop: 10}}><Counter f={lf} at={10} from={0} to={1156945} dur={70} /></div>
              <Kicker size={18} color={C.muted}>Visualizaciones</Kicker>
              <div style={{display: 'flex', gap: 22, marginTop: 34}}>
                {[['36,1 mil', 'guardados'], ['14,2 mil', 'compartidos'], ['7.689', 'seguidores nuevos']].map(([a, c], i) => (
                  <In key={i} f={lf} at={40 + i * 16}><Card style={{padding: '20px 26px'}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 58, color: C.ivory}}>{a}</div><Kicker size={13} color={C.muted}>{c}</Kicker></Card></In>
                ))}
              </div>
            </div>
          </div>
        )},
        {at: cue(b, 'esta lista cuando'), el: (lf) => <Listo f={lf} text="Tienes 3 videos grabados en una sola sesión, cada uno con gancho en pantalla y la palabra clave dicha en voz alta." />},
      ]} />
    </Stage>
  );
};

/* -------- Estación 5 -------- */
const E5: React.FC<{f: number}> = ({f}) => {
  const b = 'e5';
  const pm = cue(b, 'el plan minimo');
  const ol = cue(b, 'olvidate de los likes');
  const mets = [['Alcance a no seguidores', 'Meta: más del 50 %', 'alcance a no seguidores'], ['Retención a 3 segundos', 'Si se van, es el gancho', 'retencion en los'], ['Compartidos y guardados', 'El algoritmo lo empuja', 'compartidos y guardados'], ['Visitas al perfil y seguidores', 'Si no te siguen: Estación 1', 'y visitas al perfil']].map(([t, s, ph]) => ({t, s, at: cue(b, ph)}));
  return (
    <Stage>
      <Beats f={f} end={bE(b)} beats={[
        {at: bS(b), el: (lf) => <StationTitle f={lf} i={5} a="Ritmo y" b="medición" lede="Un sistema de 30 días para no depender de la suerte." />},
        {at: cue(b, 'un video viral'), el: (lf) => (
          <div style={{...center, flexDirection: 'column'}}>
            <In f={lf} at={2}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 120, color: C.muted, textAlign: 'center', lineHeight: 1}}>UN VIRAL NO TE HACE VISIBLE</div></In>
            <In f={lf} at={cue(b, 'la constancia si') - cue(b, 'un video viral')} style={{marginTop: 20}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 130, color: C.brass}}>la constancia sí.</div></In>
          </div>
        )},
        {at: pm, el: (lf) => {
          const items = [['Historias todos los días', 'historias todos los dias'], ['15 min diarios de interacción', '15 minutos'], ['Recicla: Reels · TikTok · Shorts · WhatsApp', 'y recicla']].map(([t, ph]) => ({t, at: cue(b, ph) - pm}));
          return (
            <div style={{...full, display: 'flex', alignItems: 'center', gap: 60}}>
              <div>
                <In f={lf} at={2}><Kicker size={20}>El plan mínimo · 30 días · pág. 21</Kicker></In>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 74px)', gap: 10, marginTop: 24}}>
                  {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <div key={i} style={{fontFamily: MONO, fontSize: 18, color: C.muted, textAlign: 'center'}}>{d}</div>)}
                  {Array.from({length: 28}).map((_, i) => {
                    const vid = [0, 2, 4].includes(i % 7);
                    const p = io(lf, 10 + i * 3, 8);
                    return <div key={i} style={{width: 74, height: 74, borderRadius: 12, border: `1.5px solid ${vid ? C.brass : C.line}`, background: vid && p > 0.5 ? C.brass : 'rgba(255,255,255,.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 26, color: vid && p > 0.5 ? C.bg : C.dim, opacity: 0.3 + 0.7 * p}}>{vid ? '▶' : i + 1}</div>;
                  })}
                </div>
                <In f={lf} at={60} style={{marginTop: 16}}><div style={{fontFamily: SANS, fontSize: 26, color: C.ivory}}><b style={{color: C.glow}}>3 videos por semana</b> · 2 de visibilidad + 1 de prueba</div></In>
              </div>
              <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 16}}>
                {items.map((x, i) => (
                  <In key={i} f={lf} at={x.at} x={30} y={0}>
                    <Card style={{padding: '22px 24px', display: 'flex', alignItems: 'center', gap: 18}}><Check p={io(lf, x.at + 6, 12)} size={40} /><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 29}}>{x.t}</div></Card>
                  </In>
                ))}
              </div>
            </div>
          );
        }},
        {at: ol, el: (lf) => (
          <div style={{...full, display: 'flex', alignItems: 'center', gap: 60}}>
            <div style={{flex: 1}}>
              <In f={lf} at={2}><Kicker size={20}>Las 4 métricas que sí importan · pág. 22</Kicker></In>
              <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22}}>
                {mets.map((m, i) => {
                  const on = io(lf, m.at - ol, 12);
                  return (
                    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 20px', borderRadius: 14, background: C.card, border: `1.5px solid ${on > 0.5 ? C.brass : C.line}`, opacity: 0.3 + 0.7 * on}}>
                      <Num n={`0${i + 1}`} on={on > 0.5} size={50} />
                      <div><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 38, color: C.ivory, textTransform: 'uppercase'}}>{m.t}</div><div style={{fontFamily: SANS, fontSize: 22, color: C.muted}}>{m.s}</div></div>
                    </div>
                  );
                })}
              </div>
            </div>
            <In f={lf} at={mets[0].at - ol}>
              <Phone w={440} h={780}>
                <div style={{padding: '18px 22px', fontSize: 17}}>
                  <div style={{fontWeight: 700, fontSize: 18}}>Estadísticas del reel</div>
                  <div style={{color: '#aaa', fontSize: 14, marginBottom: 18}}>Error #1 en el gym</div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}><span>Cuentas alcanzadas</span><b>12.480</b></div>
                  <div style={{display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', margin: '12px 0 6px', background: '#2a2a2a'}}>
                    <div style={{width: '32%', background: '#666'}} /><div style={{width: `${68 * io(lf, mets[0].at - ol + 10, 30)}%`, background: C.greenL}} />
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#aaa'}}><span>Seguidores 32 %</span><span style={{color: C.greenL, fontWeight: 700}}>No seguidores 68 %</span></div>
                  {[['Retención a 3 s', '71 %', 1], ['Compartidos', '387', 2], ['Guardados', '1.204', 2], ['Visitas al perfil', '640', 3], ['Seguidores nuevos', '212', 3]].map(([k, v, m], i) => (
                    <div key={i} style={{display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderBottom: '1px solid #222', background: lf >= mets[m as number].at - ol ? 'rgba(201,162,74,.14)' : 'none', marginTop: i ? 0 : 18}}><span>{k}</span><b>{v}</b></div>
                  ))}
                </div>
              </Phone>
            </In>
          </div>
        )},
        {at: cue(b, 'cada domingo'), el: (lf) => (
          <div style={{...center}}>
            <Card style={{width: 1150, padding: '50px 56px'}}>
              <In f={lf} at={2}><Kicker size={22}>Regla de oro · cada domingo · 20 min · pág. 23</Kicker></In>
              <div style={{display: 'flex', alignItems: 'center', gap: 40, marginTop: 34}}>
                <In f={lf} at={14}><Card style={{padding: '24px 28px', borderColor: C.brass}}><Kicker size={14} color={C.muted}>Ganó</Kicker><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 46}}>MÁS ALCANCE A NO SEGUIDORES</div></Card></In>
                <In f={lf} at={50}><svg width="90" height="40"><path d="M0 20h76M60 6l18 14-18 14" stroke={C.brass} strokeWidth="5" fill="none" /></svg></In>
                <In f={lf} at={60}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 120, color: C.glow, lineHeight: 1}}>×2</div><Kicker size={16}>versiones la semana siguiente</Kicker></In>
              </div>
            </Card>
          </div>
        )},
      ]} />
    </Stage>
  );
};

/* -------- Plan 7 días -------- */
const Plan: React.FC<{f: number}> = ({f}) => {
  const b = 'plan';
  const days = ['Diagnóstico, pantallazo y nueva bio', 'Mapa de palabras clave, foto, link y botones', 'Fija 3 publicaciones, destacadas y WhatsApp Business', '30 ideas: escoge 3 y escribe sus ganchos', 'Graba los 3 videos en una sola sesión', 'Publica el primero con caption SEO y arranca historias', 'Calendario de 30 días y revisión del domingo'].map((t, i) => ({t, at: cue(b, `dia ${i + 1}`)}));
  const d30 = cue(b, 'el dia 30');
  return (
    <Stage>
      <div style={{...full, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <In f={f} at={bS(b)}><Kicker size={20}>Implementación · PDF pág. 25</Kicker></In>
        <In f={f} at={bS(b) + 4} style={{marginTop: 10}}><Title a="Tu plan de" b="7 días" size={92} /></In>
        <div style={{display: 'flex', flexDirection: 'column', gap: 9, marginTop: 22}}>
          {days.map((d, i) => {
            const on = io(f, d.at, 10);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '11px 20px', borderRadius: 12, background: on > 0.5 ? C.card : 'transparent', border: `1.5px solid ${on > 0.5 ? C.brass : C.line}`, opacity: 0.3 + 0.7 * on}}>
                <Check p={io(f, d.at + 8, 12)} size={36} />
                <div style={{fontFamily: MONO, fontSize: 20, color: C.brass, width: 90}}>DÍA {i + 1}</div>
                <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.ivory}}>{d.t}</div>
              </div>
            );
          })}
        </div>
        <In f={f} at={d30} style={{marginTop: 18}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 16, padding: '12px 22px', borderRadius: 12, border: `2px solid ${C.greenL}`, background: 'rgba(53,92,73,.25)'}}>
            <Check p={io(f, d30 + 6, 12)} size={34} color={C.greenL} /><div style={{fontFamily: SANS, fontSize: 26, color: C.ivory}}><b>Día 30:</b> repite el diagnóstico. Si subiste de rango, la Etapa 1 está hecha.</div>
          </div>
        </In>
      </div>
    </Stage>
  );
};

/* -------- Cierre -------- */
const Price: React.FC<{lf: number; at: number; v: string; label: string; strike?: number; big?: boolean; color?: string}> = ({lf, at, v, label, strike = 0, big, color}) => (
  <In f={lf} at={at} style={{textAlign: 'center'}}>
    <Kicker size={big ? 18 : 15} color={big ? C.greenL : C.muted}>{label}</Kicker>
    <div style={{position: 'relative', display: 'inline-block', marginTop: 6}}>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: big ? 190 : 96, lineHeight: 1, color: color ?? (big ? C.glow : C.ivory), opacity: 1 - 0.55 * strike}}>{v}</div>
      <div style={{position: 'absolute', left: -8, right: -8, top: '52%', height: big ? 0 : 7, background: C.brass, transform: `scaleX(${strike})`, transformOrigin: 'left'}} />
    </div>
  </In>
);
const Cierre: React.FC<{f: number}> = ({f}) => {
  const b = 'cierre';
  const sig = cue(b, 'y si ya quieres pasar');
  const rec = cue(b, 'te recomiendo entrar a');
  const lm = cue(b, 'y lo mejor');
  const btn = cue(b, 'lo unico que tienes');
  return (
    <div style={{...full, left: 90, right: 90, top: 60, bottom: 140}}>
      <Beats f={f} end={DURATION} beats={[
        {at: bS(b), el: (lf) => (
          <div style={{...center, flexDirection: 'column'}}>
            <In f={lf} at={2} style={{transform: 'scale(1)'}}><Check p={io(lf, 8, 16)} size={120} color={C.greenL} /></In>
            <In f={lf} at={10} style={{marginTop: 30}}><Title a="Etapa 1 hecha" b="que te vean" size={140} align="center" /></In>
          </div>
        )},
        {at: cue(b, 'las plantillas y los prompts'), el: (lf) => (
          <div style={{...center, gap: 22, paddingBottom: 120}}>
            {[5, 9, 11, 17, 19, 25].map((p, i) => (
              <In key={i} f={lf} at={4 + i * 6}><Img src={staticFile(`pg/p${p}.png`)} style={{height: 430, borderRadius: 10, border: `2px solid ${C.line}`, transform: `rotate(${(i - 2.5) * 2}deg)`, boxShadow: '0 20px 50px rgba(0,0,0,.6)'}} /></In>
            ))}
            <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, textAlign: 'center'}}>
              <In f={lf} at={40}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: C.ivory}}>ABRE LA PÁGINA · COPIA · <span style={{color: C.glow}}>APLICA</span></div></In>
            </div>
          </div>
        )},
        {at: sig, el: (lf) => (
          <div style={{...center, flexDirection: 'column', gap: 18}}>
            <In f={lf} at={2} style={{marginBottom: 10}}><Kicker size={22}>El siguiente nivel</Kicker></In>
            {[['1', 'Que te vean', 'Ya eres visible', 0], ['2', 'Que te amen', 'Una comunidad que te defiende', cue(b, 'creas una comunidad') - sig], ['3', 'Que te compren', 'Ventas todos los días', cue(b, 'logras que te compren') - sig]].map(([n, t, s2, at], i) => {
              const on = i === 0 ? 1 : io(lf, at as number, 12);
              return (
                <In key={i} f={lf} at={4 + i * 8}>
                  <div style={{width: 1100, display: 'flex', alignItems: 'center', gap: 28, padding: '22px 30px', borderRadius: 18, background: on > 0.5 ? 'rgba(201,162,74,.14)' : C.card, border: `2px solid ${on > 0.5 ? C.brass : C.line}`, boxShadow: on > 0.5 && i ? '0 0 50px rgba(226,198,127,.25)' : 'none'}}>
                    <Num n={i === 0 ? '✓' : (n as string)} on={on > 0.5} size={70} />
                    <div style={{flex: 1}}><Kicker size={15} color={on > 0.5 ? C.brass : C.dim}>Etapa {n as string}</Kicker><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 60, color: on > 0.5 ? C.ivory : C.muted, textTransform: 'uppercase'}}>{t as string}</div><div style={{fontFamily: SANS, fontSize: 24, color: C.muted}}>{s2 as string}</div></div>
                  </div>
                </In>
              );
            })}
          </div>
        )},
        {at: rec, el: (lf) => (
          <div style={{...center, gap: 70}}>
            <In f={lf} at={2} x={-40} y={0}><Img src={staticFile('img/jhei_final.jpg')} style={{width: 860, borderRadius: 20, boxShadow: '0 30px 80px rgba(0,0,0,.6)', border: `2px solid ${C.line}`}} /></In>
            <div style={{width: 740}}>
              <In f={lf} at={cue(b, 'es el programa mas') - rec}><Kicker size={20}>El programa más completo que tenemos</Kicker></In>
              <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 26}}>
                {[['Resultados en 30 días', 'Visibles, con comunidad y vendiendo', 'te ensenamos a lograrlo'], ['Clases en vivo', 'Conmigo, cada mes', 'clases en vivo'], ['Herramientas de IA', 'Diseñadas para que tu negocio crezca', 'herramientas de inteligencia']].map(([t, s2, ph], i) => (
                  <In key={i} f={lf} at={cue(b, ph) - rec} x={30} y={0}>
                    <Card style={{padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20, borderColor: C.brass}}>
                      <Check p={io(lf, cue(b, ph) - rec + 6, 12)} size={44} />
                      <div><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 46, textTransform: 'uppercase', lineHeight: 1}}>{t}</div><div style={{fontFamily: SANS, fontSize: 24, color: C.muted, marginTop: 4}}>{s2}</div></div>
                    </Card>
                  </In>
                ))}
              </div>
            </div>
          </div>
        )},
        {at: lm, el: (lf) => {
          const v397 = cue(b, 'vale 397') - lm, v147 = cue(b, 'hoy esta en 147') - lm, v138 = cue(b, 'con tu descuento') - lm;
          return (
            <div style={{...center, flexDirection: 'column'}}>
              <In f={lf} at={2}><div style={{border: `3px solid ${C.greenL}`, color: C.greenL, fontFamily: MONO, fontSize: 26, padding: '12px 22px', borderRadius: 10, letterSpacing: '0.18em', transform: 'rotate(-2deg)'}}>TE RECONOCEMOS LOS $9 DE ESTE MAPA</div></In>
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 80, marginTop: 50}}>
                <Price lf={lf} at={v397} v="$397" label="Precio normal" strike={io(lf, v147, 14)} />
                <Price lf={lf} at={v147} v="$147" label="Hoy" strike={io(lf, v138, 14)} />
                <Price lf={lf} at={v147 + 30} v="−$9" label="Tu mapa" color={C.greenL} />
                <Price lf={lf} at={v138} v="$138" label="Te queda en · USD" big />
              </div>
            </div>
          );
        }},
        {at: btn, el: (lf) => {
          const pulse = 0.5 + 0.5 * Math.sin(lf / 6);
          return (
            <div style={{...center, gap: 90}}>
              <In f={lf} at={2} style={{position: 'relative'}}>
                <Img src={staticFile('pg/p28.png')} style={{height: 820, borderRadius: 14, border: `2px solid ${C.line}`, boxShadow: '0 30px 80px rgba(0,0,0,.6)'}} />
                <div style={{position: 'absolute', left: '4%', width: '92%', top: '86.4%', height: '7.2%', borderRadius: 8, border: `4px solid ${C.glow}`, boxShadow: `0 0 ${20 + 30 * pulse}px rgba(226,198,127,${0.5 + 0.4 * pulse})`, transform: `scale(${1 + 0.04 * pulse})`, opacity: io(lf, 20, 12)}} />
              </In>
              <div style={{width: 760}}>
                <In f={lf} at={6}><Kicker size={22}>Lo único que tienes que hacer</Kicker></In>
                <In f={lf} at={12} style={{marginTop: 16}}><Title a="Toca el botón" b="al final de tu PDF" size={110} /></In>
                <In f={lf} at={cue(b, 'te lleva directo') - btn} style={{marginTop: 34}}>
                  <div style={{display: 'inline-flex', alignItems: 'center', gap: 16, background: 'linear-gradient(180deg,#E2C67F,#C9A24A)', color: C.bg, fontFamily: HEAD, fontWeight: 800, fontSize: 44, padding: '18px 32px', borderRadius: 12}}>QUIERO EL SISTEMA COMPLETO →</div>
                  <div style={{fontFamily: MONO, fontSize: 18, color: C.muted, marginTop: 14, letterSpacing: '0.14em'}}>PÁG. 28 · TU DESCUENTO YA ESTÁ APLICADO</div>
                </In>
              </div>
            </div>
          );
        }},
        {at: cue(b, 'y recuerda'), el: (lf) => (
          <div style={{...center, flexDirection: 'column'}}>
            <In f={lf} at={2}><Kicker size={24}>Recuerda</Kicker></In>
            <In f={lf} at={8} style={{marginTop: 20}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 130, color: C.ivory, textAlign: 'center', lineHeight: 0.95}}>LA PLATAFORMA PREMIA<br />A LOS CONSTANTES</div></In>
            <In f={lf} at={cue(b, 'no solo a los virales') - cue(b, 'y recuerda')} style={{marginTop: 24}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 80, color: C.brass}}>no solo a los virales.</div></In>
          </div>
        )},
        {at: cue(b, 'empieza hoy'), el: (lf) => (
          <div style={{...center, flexDirection: 'column'}}>
            <In f={lf} at={2}><Kicker size={24}>Empieza hoy</Kicker></In>
            <In f={lf} at={8} style={{marginTop: 18}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 230, color: C.ivory, lineHeight: 0.9}}>DÍA 1</div></In>
            <In f={lf} at={18} style={{marginTop: 10}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: C.brass}}>diagnóstico, pantallazo y nueva bio</div></In>
            <In f={lf} at={30} style={{marginTop: 50, display: 'flex', alignItems: 'center', gap: 20}}>
              <Img src={staticFile('img/jhei_face.jpg')} style={{width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${C.brass}`}} />
              <div style={{fontFamily: MONO, fontSize: 32, color: C.ivory, letterSpacing: '0.1em'}}>@jheitrujillob</div>
            </In>
          </div>
        )},
      ]} />
    </div>
  );
};

/* ================= audio ================= */
const SPEAK: number[] = (() => {
  const a = new Array(DURATION).fill(0);
  WS.forEach((w) => { for (let fr = Math.floor((w.start / 1000 - 0.25) * FPS); fr <= Math.ceil((w.end / 1000 + 0.35) * FPS); fr++) if (fr >= 0 && fr < DURATION) a[fr] = 1; });
  const s = new Array(DURATION).fill(0);
  for (let i = 0; i < DURATION; i++) { let t = 0, n = 0; for (let k = -13; k <= 13; k++) { const j = i + k; if (j >= 0 && j < DURATION) { t += a[j]; n++; } } s[i] = t / n; }
  return s;
})();
const WHOOSH = ['e1', 'e2', 'e3', 'e4', 'e5', 'plan', 'cierre'].map(bS);

/* ================= root ================= */
export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const inBlock = (b: string) => f >= bS(b) - 20 && f <= bE(b) + 16;
  const fadeEnd = 1 - io(f, DURATION - 30, 28);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <style>{FONTS}</style>
      <div style={{...full, background: `radial-gradient(ellipse at 60% 40%, ${C.bg2} 0%, ${C.bg} 60%, #0a0603 100%)`}} />
      <div style={{...full, opacity: 0.07, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,.5) 0 1px, transparent 1px 3px)'}} />
      <div style={{...full, opacity: fadeEnd}}>
        {inBlock('gancho') && <Gancho f={f} />}
        {inBlock('prueba') && <Prueba f={f} />}
        <Rail f={f} />
        {inBlock('mapa') && <Mapa f={f} />}
        {inBlock('e1') && <E1 f={f} />}
        {inBlock('e2') && <E2 f={f} />}
        {inBlock('e3') && <E3 f={f} />}
        {inBlock('e4') && <E4 f={f} />}
        {inBlock('e5') && <E5 f={f} />}
        {inBlock('plan') && <Plan f={f} />}
        {inBlock('cierre') && <Cierre f={f} />}
        <Subs f={f} />
      </div>
      <div style={{...full, pointerEvents: 'none', boxShadow: 'inset 0 0 260px rgba(0,0,0,.75)'}} />
      <Audio src={staticFile('vo.wav')} />
      <Audio src={staticFile('music.wav')} volume={(fr) => 0.13 - 0.085 * (SPEAK[fr] ?? 0)} />
      {WHOOSH.map((w, i) => <Sequence key={i} from={Math.max(0, w - 8)} durationInFrames={40}><Audio src={staticFile('whoosh.wav')} volume={0.22} /></Sequence>)}
    </AbsoluteFill>
  );
};
