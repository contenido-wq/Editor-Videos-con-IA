import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing, random} from 'remotion';
import data from './words.json';

const FPS = 30;
const W = data as {w: string; start: number; end: number}[];
export const DURATION = Math.ceil((W[W.length - 1].end / 1000 + 1.6) * FPS);
const ws = (i: number) => Math.round((W[i].start / 1000) * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const sp = (fr: number, at: number, d = 12, s = 160) => (fr < at ? 0 : spring({frame: fr - at, fps: FPS, config: {damping: d, stiffness: s, mass: 0.7}}));

const C = {
  bg: '#F6E8DA', ink: '#17141C', muted: '#7A6F68', card: '#FFFDFB', line: '#F0E2D4',
  violet: '#7556F0', aqua: '#14CFB5', green: '#16B364', red: '#FF3B3B', orange: '#FF6A2B', pink: '#FF3E8A', yellow: '#FFC21A',
};
const F = 'Inter, sans-serif';
const SERIF = '"Instrument Serif", serif';

const FONTS = `
@font-face{font-family:Inter;font-weight:500;src:url(${staticFile('fonts/Inter_500.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:700;src:url(${staticFile('fonts/Inter_700.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:800;src:url(${staticFile('fonts/Inter_800.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:900;src:url(${staticFile('fonts/Inter_900.woff2')}) format('woff2')}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(${staticFile('fonts/InstrumentSerif-Italic.ttf')}) format('truetype')}`;

/* ---------- nodos de la rueda ---------- */
const NODES: {t: string; c: string; dark?: boolean}[] = [
  {t: 'Gancho', c: C.orange}, {t: 'Promesa', c: C.pink}, {t: 'Valor', c: C.violet}, {t: 'Loop 1', c: C.yellow, dark: true},
  {t: 'Valor', c: C.aqua}, {t: 'Loop 2', c: C.yellow, dark: true}, {t: 'Valor', c: C.green}, {t: 'CTA', c: C.red},
];

/* pasos: [palabra de inicio, tipo, nodo activo, pose] */
type Step = {w: number; kind: 'intro' | 'node' | 'flash' | 'save' | 'cta'; node: number; pose: string};
const STEPS: Step[] = [
  {w: 0, kind: 'intro', node: -1, pose: 'frente'},
  {w: 7, kind: 'node', node: 0, pose: 'explica'},
  {w: 13, kind: 'node', node: 1, pose: 'presenta'},
  {w: 26, kind: 'node', node: 2, pose: 'explica'},
  {w: 30, kind: 'node', node: 3, pose: 'presenta'},
  {w: 39, kind: 'flash', node: 3, pose: 'sorprendido'},
  {w: 46, kind: 'node', node: 4, pose: 'explica'},
  {w: 49, kind: 'node', node: 5, pose: 'presenta'},
  {w: 60, kind: 'flash', node: 5, pose: 'sorprendido'},
  {w: 70, kind: 'node', node: 6, pose: 'explica'},
  {w: 74, kind: 'node', node: 7, pose: 'presenta'},
  {w: 82, kind: 'save', node: -1, pose: 'captura'},
  {w: 89, kind: 'cta', node: -1, pose: 'saluda'},
];
const stepStart = (k: number) => ws(STEPS[k].w) - 3;

/* ---------- utilidades ---------- */
const Serif: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = C.orange, size}) => (
  <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color, fontSize: size, letterSpacing: 0}}>{children}</span>
);

const Confetti: React.FC<{fr: number; at: number; x: number; y: number; n?: number}> = ({fr, at, x, y, n = 36}) => {
  const t = fr - at;
  if (t < 0 || t > 50) return null;
  const cols = [C.orange, C.pink, C.violet, C.aqua, C.yellow, C.green];
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const a = random(`a${at}${i}`) * Math.PI * 2;
        const v = 8 + random(`v${at}${i}`) * 16;
        const s = 10 + random(`s${at}${i}`) * 12;
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * v * t, top: y + Math.sin(a) * v * t + 0.55 * t * t, width: s, height: s * (i % 3 ? 0.6 : 1), borderRadius: i % 2 ? '50%' : 3,
          background: cols[i % cols.length], transform: `rotate(${t * 18 + i * 40}deg)`, opacity: interpolate(t, [32, 50], [1, 0], clamp), zIndex: 40}} />;
      })}
    </>
  );
};

const Card: React.FC<{fr: number; at: number; w?: number; h?: number; top?: number; children: React.ReactNode; pad?: number; bg?: string}> = ({fr, at, w = 880, h, top = 200, children, pad = 44, bg = C.card}) => {
  const s = sp(fr, at, 13, 170);
  return (
    <div style={{position: 'absolute', left: (1080 - w) / 2, top: top + Math.sin(fr / 28) * 6, width: w, height: h, background: bg, borderRadius: 40, border: `2px solid ${C.line}`,
      boxShadow: '0 34px 90px rgba(200,90,40,0.20)', padding: pad, boxSizing: 'border-box', transform: `translateY(${(1 - s) * 90}px) scale(${0.88 + 0.12 * s})`, opacity: Math.min(1, s * 1.4), fontFamily: F, color: C.ink, zIndex: 10}}>
      {children}
    </div>
  );
};

const Tag: React.FC<{n: number}> = ({n}) => (
  <span style={{display: 'inline-block', background: NODES[n].c, color: NODES[n].dark ? C.ink : '#fff', fontWeight: 900, fontSize: 30, padding: '8px 20px', borderRadius: 999, letterSpacing: '0.04em', textTransform: 'uppercase'}}>
    {`${NODES[n].t}`}
  </span>
);

/* ---------- rueda ---------- */
const octa = (r: number) => Array.from({length: 8}).map((_, i) => {
  const a = (Math.PI / 4) * i + Math.PI / 8;
  return `${Math.sin(a) * r},${-Math.cos(a) * r}`;
}).join(' ');

const Wheel: React.FC<{fr: number; rot: number; cx: number; cy: number; scale: number; active: number; build: number; allLabels: boolean}> = ({fr, rot, cx, cy, scale, active, build, allLabels}) => {
  const R = 300;
  const cs = sp(fr, build, 10, 160);
  return (
    <div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${scale})`, zIndex: 5}}>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${rot}deg)`}}>
        <svg width={1400} height={1400} viewBox="-700 -700 1400 1400" style={{position: 'absolute', left: -700, top: -700, overflow: 'visible'}}>
          <defs>
            <linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7556F0" /><stop offset="1" stopColor="#FF3E8A" /></linearGradient>
          </defs>
          {NODES.map((n, i) => {
            const p = interpolate(fr, [build + 6 + i * 2, build + 16 + i * 2], [0, 1], clamp);
            const a = (Math.PI / 4) * i;
            return <line key={i} x1={Math.sin(a) * 175} y1={-Math.cos(a) * 175} x2={Math.sin(a) * (175 + (R - 175) * p)} y2={-Math.cos(a) * (175 + (R - 175) * p)} stroke={i === active ? n.c : '#C9B8AA'} strokeWidth={i === active ? 7 : 4} strokeLinecap="round" />;
          })}
          <polygon points={octa(212)} fill="none" stroke="#D9C8BA" strokeWidth={4} transform={`scale(${cs})`} />
          <polygon points={octa(190)} fill="url(#og)" transform={`scale(${cs})`} />
          {NODES.map((n, i) => {
            const s = sp(fr, build + 12 + i * 2, 9, 220);
            const a = (Math.PI / 4) * i;
            const on = i === active;
            const pulse = on ? 1 + 0.12 * Math.sin(fr / 4) : 1;
            return <circle key={i} cx={Math.sin(a) * R} cy={-Math.cos(a) * R} r={(on ? 24 : 15) * s * pulse} fill={n.c} stroke="#fff" strokeWidth={5} />;
          })}
        </svg>
        {NODES.map((n, i) => {
          const s = sp(fr, build + 14 + i * 2, 10, 200);
          const a = (Math.PI / 4) * i;
          const on = i === active;
          const show = allLabels || on || Math.abs(((i - active + 8) % 8)) === 1 || Math.abs(((active - i + 8) % 8)) === 1;
          if (!show) return null;
          const lr = R + (on ? 110 : 95);
          return (
            <div key={i} style={{position: 'absolute', left: Math.sin(a) * lr, top: -Math.cos(a) * lr, transform: `translate(-50%,-50%) rotate(${-rot}deg) scale(${s * (on ? 1.25 : 1)})`, whiteSpace: 'nowrap',
              background: on ? n.c : '#fff', color: on ? (n.dark ? C.ink : '#fff') : C.ink, fontFamily: F, fontWeight: 900, fontSize: 36, padding: '10px 26px', borderRadius: 999,
              boxShadow: on ? `0 14px 30px ${n.c}66` : '0 8px 20px rgba(0,0,0,.10)', opacity: on || allLabels ? 1 : 0.75}}>{n.t}</div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(-50%,-50%) scale(${cs})`, textAlign: 'center', fontFamily: F, color: '#fff', width: 300}}>
        <div style={{fontSize: 30, fontWeight: 700, opacity: 0.9}}>Fórmula para</div>
        <div style={{fontSize: 52, fontWeight: 900, lineHeight: 1}}>contenido</div>
        <Serif color="#FFE7A3" size={66}>viral</Serif>
      </div>
    </div>
  );
};

/* ---------- tarjetas por paso ---------- */
const NodeCard: React.FC<{fr: number; k: number}> = ({fr, k}) => {
  const st = STEPS[k];
  const a = stepStart(k);
  const n = st.node;
  if (st.kind === 'intro') {
    return (
      <Card fr={fr} at={a + 4} top={230} h={360}>
        <div style={{fontSize: 34, fontWeight: 700, color: C.muted}}>Róbate esta</div>
        <div style={{fontSize: 108, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1}}>fórmula <Serif size={120}>viral</Serif></div>
        <div style={{marginTop: 18, display: 'flex', gap: 12}}>{['8 pasos', 'cualquier nicho', 'cópiala'].map((t, i) => <span key={t} style={{background: [C.violet, C.pink, C.orange][i], color: '#fff', fontWeight: 800, fontSize: 28, padding: '8px 20px', borderRadius: 999, transform: `scale(${sp(fr, a + 14 + i * 5, 10, 220)})`, display: 'inline-block'}}>{t}</span>)}</div>
      </Card>
    );
  }
  if (n === 0) {
    const stop = sp(fr, ws(10) - 2, 8, 220);
    return (
      <Card fr={fr} at={a} top={200} h={430}>
        <Tag n={0} />
        <div style={{marginTop: 22, fontSize: 64, fontWeight: 900, lineHeight: 1.08, letterSpacing: '-0.02em'}}>“Dejé de pagar US$400 al mes y <Serif color={C.orange} size={72}>esto pasó</Serif>…”</div>
        <div style={{position: 'absolute', right: 36, bottom: 30, display: 'flex', alignItems: 'center', gap: 12, background: C.ink, color: '#fff', borderRadius: 999, padding: '12px 26px', fontWeight: 900, fontSize: 34, transform: `scale(${stop}) rotate(-4deg)`}}>✋ frena el scroll</div>
      </Card>
    );
  }
  if (n === 1) {
    return (
      <Card fr={fr} at={a} top={200} h={430}>
        <Tag n={1} />
        <div style={{marginTop: 22, fontSize: 60, fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em'}}>“En 30 segundos te muestro la <Serif color={C.pink} size={70}>fórmula exacta</Serif>.”</div>
        <div style={{marginTop: 22, fontSize: 32, fontWeight: 700, color: C.muted, opacity: sp(fr, ws(20), 12, 200)}}>→ qué se va a llevar, sin rodeos</div>
      </Card>
    );
  }
  if (n === 2 || n === 4 || n === 6) {
    const num = n === 2 ? 1 : n === 4 ? 2 : 3;
    const txt = n === 2 ? 'primer valor' : n === 4 ? 'más valor' : 'último valor';
    return (
      <Card fr={fr} at={a} top={230} h={360}>
        <Tag n={n} />
        <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 20}}>
          <div style={{fontSize: 150, fontWeight: 900, color: NODES[n].c, lineHeight: 1}}>#{num}</div>
          <div style={{fontSize: 64, fontWeight: 900, lineHeight: 1.05}}>Entrega tu<br /><Serif color={NODES[n].c} size={76}>{txt}</Serif></div>
        </div>
        <div style={{display: 'flex', gap: 10, marginTop: 14}}>{[1, 2, 3].map((d) => <div key={d} style={{flex: 1, height: 16, borderRadius: 8, background: d <= num ? NODES[n].c : '#F1E6DB', transform: `scaleX(${d <= num ? sp(fr, a + 6 + d * 3, 12, 200) : 1})`, transformOrigin: '0 50%'}} />)}</div>
      </Card>
    );
  }
  if (n === 3 || n === 5) {
    return (
      <Card fr={fr} at={a} top={230} h={360}>
        <Tag n={n} />
        <div style={{marginTop: 22, fontSize: 70, fontWeight: 900, lineHeight: 1.05}}>Antes de que se vaya, <Serif color="#E0A100" size={82}>abre un loop</Serif></div>
        <div style={{position: 'absolute', right: 40, top: 34, fontSize: 70, transform: `rotate(${fr * 4}deg)`}}>🔁</div>
      </Card>
    );
  }
  // CTA
  return (
    <Card fr={fr} at={a} top={230} h={360}>
      <Tag n={7} />
      <div style={{marginTop: 22, fontSize: 70, fontWeight: 900, lineHeight: 1.05}}>Y al final, tu <Serif color={C.red} size={82}>llamado a la acción</Serif></div>
      <div style={{marginTop: 18, display: 'inline-block', background: C.red, color: '#fff', fontWeight: 900, fontSize: 34, padding: '10px 26px', borderRadius: 999, transform: `scale(${sp(fr, ws(78), 10, 220)})`}}>Comenta · Guarda · Comparte</div>
    </Card>
  );
};

/* ---------- pantalla del loop ---------- */
const Flash: React.FC<{fr: number; k: number}> = ({fr, k}) => {
  const a = stepStart(k);
  const from = STEPS[k].w + 2; // salta "Algo como" / "Por ejemplo"
  const to = STEPS[k + 1].w - 1;
  const words: number[] = [];
  for (let i = from; i <= to; i++) words.push(i);
  const isTwo = STEPS[k].node === 5;
  const intro = sp(fr, a, 14, 200);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #2B1E55 0%, #120D22 75%)', opacity: Math.min(1, intro * 1.6), zIndex: 30}}>
      {Array.from({length: 18}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`fx${i}`) * 1080, top: random(`fy${i}`) * 1920, width: 6, height: 6, borderRadius: 3, background: [C.yellow, C.pink, C.aqua][i % 3], opacity: 0.5 + 0.5 * Math.sin(fr / 6 + i)}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center'}}>
        <span style={{display: 'inline-block', background: C.yellow, color: C.ink, fontFamily: F, fontWeight: 900, fontSize: 34, padding: '10px 26px', borderRadius: 999, transform: `scale(${intro}) rotate(-3deg)`}}>{isTwo ? 'LOOP 2' : 'LOOP 1'} · ejemplo</span>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 470, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 100, lineHeight: 1.08, color: '#fff', letterSpacing: '-0.02em'}}>
        {words.map((i) => {
          const s = sp(fr, ws(i) - 1, 12, 220);
          const key = /más|equivoca/.test(W[i].w);
          const t = W[i].w.replace(/[.,]$/, '');
          return <span key={i} style={{display: 'inline-block', marginRight: 24, opacity: s, transform: `translateY(${(1 - s) * 30}px)`, color: key ? C.yellow : '#fff', fontFamily: key ? SERIF : F, fontStyle: key ? 'italic' : 'normal', fontWeight: key ? 400 : 900, fontSize: key ? 124 : 100}}>{i === from ? '“' + t.charAt(0).toUpperCase() + t.slice(1) : t}{i === to ? '…”' : ''}</span>;
        })}
      </div>
      <Img src={staticFile('img/p_sorprendido.png')} style={{position: 'absolute', left: 340, top: 1120, height: 520, transform: `translateY(${(1 - sp(fr, a + 3, 9, 200)) * 200}px) rotate(${Math.sin(fr / 3) * 1.5}deg)`, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.4))'}} />
    </AbsoluteFill>
  );
};

/* ---------- subtítulo por frase ---------- */
const disp = (i: number) => {
  let t = W[i].w.replace(/[.,]$/, '');
  if (i === 90) t = 'PEPINO';
  return t;
};
const PHR: number[][] = (() => {
  const out: number[][] = [];
  let cur: number[] = [];
  for (let i = 0; i < W.length; i++) {
    cur.push(i);
    if (/[.,?!]$/.test(W[i].w) || cur.length >= 4) {out.push(cur); cur = [];}
  }
  if (cur.length) out.push(cur);
  return out;
})();
const Caption: React.FC<{fr: number}> = ({fr}) => {
  let cur = -1;
  for (let i = 0; i < W.length; i++) if (ws(i) - 1 <= fr) cur = i;
  if (cur < 0 || cur >= 89) return null;
  const ph = PHR.find((p) => p[p.length - 1] >= cur);
  if (!ph) return null;
  const ps = ws(ph[0]) - 1;
  const s = interpolate(fr, [ps, ps + 5], [0.9, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1690, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 62, color: C.ink, transform: `scale(${s})`, zIndex: 25, lineHeight: 1.15}}>
      {ph.map((i, j) => {
        const said = i <= cur;
        const next = !said && (j === 0 || ph[j - 1] <= cur);
        if (!said && !next) return null;
        return <span key={i} style={{color: said ? C.ink : 'rgba(23,20,28,0.32)', fontWeight: said ? 800 : 600, marginRight: 16}}>{disp(i)}</span>;
      })}
    </div>
  );
};

const Bokeh: React.FC<{fr: number}> = ({fr}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(190,110,60,0.13) 2px, transparent 2px)', backgroundSize: '44px 44px'}} />
    {[[120, 380, 220, 'rgba(255,106,43,0.22)'], [900, 260, 170, 'rgba(255,62,138,0.16)'], [780, 1400, 260, 'rgba(255,106,43,0.18)'], [180, 1650, 190, 'rgba(117,86,240,0.12)'], [540, 900, 300, 'rgba(255,255,255,0.55)'], [950, 1800, 160, 'rgba(255,194,26,0.18)']].map(([x, y, r, c]: any, i) => (
      <div key={i} style={{position: 'absolute', left: x - r + Math.sin(fr / 60 + i) * 30, top: y - r + Math.cos(fr / 70 + i) * 30, width: r * 2, height: r * 2, borderRadius: '50%', background: c, filter: 'blur(44px)'}} />
    ))}
  </AbsoluteFill>
);

const Pose: React.FC<{fr: number; pose: string; at: number; x: number; y: number; h: number}> = ({fr, pose, at, x, y, h}) => {
  const s = sp(fr, at, 10, 200);
  return <Img src={staticFile(`img/p_${pose}.png`)} style={{position: 'absolute', left: x, top: y + Math.sin(fr / 9) * 4, height: h, transform: `scale(${0.9 + 0.1 * s}) translateY(${(1 - s) * 20}px)`, transformOrigin: '50% 100%',
    filter: 'drop-shadow(0 18px 16px rgba(90,60,40,0.2))', zIndex: 20}} />;
};

export const Reel: React.FC = () => {
  const fr = useCurrentFrame();
  let k = 0;
  for (let i = 0; i < STEPS.length; i++) if (fr >= stepStart(i)) k = i;
  const st = STEPS[k];

  // rotación de la rueda: el nodo activo sube arriba
  const nodeSteps = [...STEPS.map((s, i) => ({i, n: s.node})).filter((x) => x.n >= 0 && STEPS[x.i].kind === 'node'), {i: 11, n: 8}];
  let rot = 0;
  let prevRot = 0;
  for (const ns of nodeSteps) {
    const target = -ns.n * 45;
    if (fr >= stepStart(ns.i)) {
      const p = sp(fr, stepStart(ns.i), 14, 120);
      rot = prevRot + (target - prevRot) * p;
      prevRot = target;
    }
  }
  const active = st.kind === 'node' || st.kind === 'flash' ? st.node : -1;

  // posición/escala de la rueda
  const saveAt = stepStart(11);
  const z = sp(fr, saveAt, 14, 120);
  const ctaAt = stepStart(12);
  const out = sp(fr, ctaAt, 14, 140);
  const cy = interpolate(z, [0, 1], [1240, 1060]);
  const sc = interpolate(z, [0, 1], [1, 0.82]) * (1 - out * 0.15);
  const intoStep = fr - stepStart(k);
  const prevK = k - 1;
  const poseX = st.kind === 'save' ? 70 : st.kind === 'cta' ? 330 : 700;
  const poseY = st.kind === 'save' ? 1250 : st.kind === 'cta' ? 900 : 1180;
  const shutter = ws(84);

  return (
    <AbsoluteFill>
      <style>{FONTS}</style>
      <Bokeh fr={fr} />
      {out < 0.99 && <div style={{opacity: 1 - out}}><Wheel fr={fr} rot={rot} cx={540} cy={cy} scale={sc} active={active} build={2} allLabels={st.kind === 'save' || st.kind === 'cta'} /></div>}

      {/* tarjeta del paso anterior saliendo */}
      {prevK >= 0 && intoStep < 8 && STEPS[prevK].kind !== 'flash' && STEPS[prevK].kind !== 'save' && STEPS[prevK].kind !== 'cta' && (
        <AbsoluteFill style={{opacity: interpolate(intoStep, [0, 8], [1, 0], clamp), filter: `blur(${intoStep * 1.5}px)`}}><NodeCard fr={fr} k={prevK} /></AbsoluteFill>
      )}
      {(st.kind === 'intro' || st.kind === 'node') && <NodeCard fr={fr} k={k} />}

      {st.kind === 'save' && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: F, zIndex: 10, transform: `scale(${sp(fr, saveAt + 2, 10, 200)})`}}>
            <div style={{fontSize: 92, fontWeight: 900, letterSpacing: '-0.02em'}}>Guárdala <Serif size={104}>para tu</Serif></div>
            <div style={{fontSize: 92, fontWeight: 900, letterSpacing: '-0.02em'}}>próximo video 📌</div>
          </div>
          {fr >= shutter && fr < shutter + 8 && <AbsoluteFill style={{background: '#fff', opacity: interpolate(fr, [shutter, shutter + 8], [0.9, 0], clamp), zIndex: 35}} />}
          {fr >= shutter && (
            <div style={{position: 'absolute', left: 770, top: 1270, width: 230, height: 400, borderRadius: 30, border: '6px solid #fff', background: C.bg, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.25)', zIndex: 36,
              transform: `scale(${sp(fr, shutter + 2, 10, 180)}) rotate(6deg)`}}>
              <div style={{position: 'absolute', left: 115, top: 200, transform: 'scale(0.27)'}}><Wheel fr={fr} rot={0} cx={0} cy={0} scale={1} active={-1} build={-100} allLabels /></div>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 22, color: C.green}}>✓ Guardado</div>
            </div>
          )}
        </>
      )}

      {st.kind === 'cta' && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 330, background: C.card, borderRadius: 44, padding: '50px 40px', textAlign: 'center', fontFamily: F, boxShadow: '0 30px 80px rgba(200,90,40,0.22)',
          transform: `scale(${sp(fr, ctaAt + 2, 9, 180)}) rotate(-2deg)`, zIndex: 12}}>
          <div style={{fontSize: 76, fontWeight: 900}}>Comenta</div>
          {(() => {
            const word = 'PEPINO';
            const typed = Math.max(0, Math.min(word.length, Math.floor((fr - ws(90) + 4) / 2)));
            return <div style={{display: 'inline-block', marginTop: 16, background: 'linear-gradient(135deg,#7556F0,#FF3E8A)', color: '#fff', fontWeight: 900, fontSize: 104, padding: '14px 50px', borderRadius: 999, minWidth: 520,
              transform: `scale(${1 + 0.03 * Math.sin(fr / 5)})`, boxShadow: '0 18px 40px rgba(117,86,240,.4)'}}>“{word.slice(0, typed)}{typed < word.length && Math.floor(fr / 6) % 2 ? '|' : ''}”</div>;
          })()}
          <div style={{marginTop: 22, fontSize: 42, color: C.muted, fontWeight: 600}}>y te la <Serif size={54}>mando completa</Serif></div>
        </div>
      )}

      {st.kind === 'intro' && (
        <div style={{position: 'absolute', left: 590, top: 1090, width: 560, height: 560, zIndex: 20, opacity: interpolate(fr, [0, 4], [0, 1], clamp), filter: 'drop-shadow(0 18px 16px rgba(90,60,40,0.2))'}}>
          <OffthreadVideo transparent src={staticFile('robo.webm')} muted playbackRate={1.6} style={{width: 560, height: 560}} />
        </div>
      )}
      {st.kind !== 'flash' && st.kind !== 'intro' && <Pose fr={fr} pose={st.pose} at={stepStart(k)} x={poseX} y={poseY} h={st.kind === 'cta' ? 600 : st.kind === 'save' ? 430 : 420} />}
      {st.kind === 'flash' && <Flash fr={fr} k={k} />}

      <Confetti fr={fr} at={ws(81)} x={540} y={900} n={40} />
      <Confetti fr={fr} at={ws(90) + 8} x={540} y={560} n={50} />
      <Caption fr={fr} />

      <Audio src={staticFile('vo.wav')} />
      <Audio src={staticFile('music.wav')} volume={0.07} />
      {STEPS.slice(1).map((s, i) => (
        <Sequence key={i} from={Math.max(0, ws(s.w) - 6)} durationInFrames={30}><Audio src={staticFile('whoosh.wav')} volume={0.06} /></Sequence>
      ))}
      {[ws(81), ws(90) + 8].map((at, i) => <Sequence key={'p' + i} from={at} durationInFrames={30}><Audio src={staticFile('pop.wav')} volume={0.12} /></Sequence>)}
      <Sequence from={shutter} durationInFrames={20}><Audio src={staticFile('shutter.wav')} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
