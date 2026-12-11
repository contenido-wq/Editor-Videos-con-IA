import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing, random} from 'remotion';
import data from './words.json';

const FPS = 30;
const W = data as {w: string; start: number; end: number}[];
export const DURATION = Math.ceil(58.1 * FPS);
const ws = (i: number) => Math.round((W[i].start / 1000) * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const sp = (fr: number, at: number, d = 12, s = 160) => (fr < at ? 0 : spring({frame: fr - at, fps: FPS, config: {damping: d, stiffness: s, mass: 0.7}}));

const C = {
  bg: '#F6E8DA', ink: '#17141C', muted: '#7A6F68', card: '#FFFDFB', line: '#F0E2D4',
  violet: '#7556F0', aqua: '#14CFB5', green: '#16B364', red: '#FF3B3B', orange: '#FF6A2B', pink: '#FF3E8A', yellow: '#FFC21A', claude: '#D97757',
};
const GRAD = 'linear-gradient(135deg,#7657FF 0%,#7B8BFF 50%,#5EEAD4 100%)';
const F = 'Inter, sans-serif';
const SERIF = '"Instrument Serif", serif';
const MONO = '"JetBrains Mono", monospace';

const FONTS = `
@font-face{font-family:Inter;font-weight:500;src:url(${staticFile('fonts/Inter_500.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:700;src:url(${staticFile('fonts/Inter_700.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:800;src:url(${staticFile('fonts/Inter_800.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:900;src:url(${staticFile('fonts/Inter_900.woff2')}) format('woff2')}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(${staticFile('fonts/InstrumentSerif-Italic.ttf')}) format('truetype')}
@font-face{font-family:'JetBrains Mono';font-weight:500;src:url(${staticFile('fonts/JetBrainsMono_500.woff2')}) format('woff2')}`;

const SC: [number, string][] = [
  [0, 'cancel'], [10, 'vomito'], [24, 'caro'], [32, 'terminal'], [45, 'chat'], [64, 'vende'], [89, 'noche'], [103, 'panel'],
  [130, 'stats'], [145, 'precio'], [151, 'meta'], [158, 'cta'],
];
const sceneStart = (k: number) => ws(SC[k][0]) - 3;

/* ---------- utilidades visuales ---------- */
const Serif: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = C.orange, size}) => (
  <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color, fontSize: size, letterSpacing: 0}}>{children}</span>
);

const ClaudeLogo: React.FC<{fr: number; size: number; color?: string}> = ({fr, size, color = C.claude}) => {
  const rays = 12;
  const pulse = 1 + 0.06 * Math.sin(fr / 5);
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${fr * 1.2}deg) scale(${pulse})`}}>
      {Array.from({length: rays}).map((_, i) => {
        const len = 36 + 10 * Math.sin(i * 2.3 + fr / 6);
        return <rect key={i} x={-4.5} y={-len} width={9} height={len - 6} rx={4.5} fill={color} transform={`rotate(${(360 / rays) * i})`} />;
      })}
    </svg>
  );
};

const Confetti: React.FC<{fr: number; at: number; x: number; y: number; n?: number; spread?: number}> = ({fr, at, x, y, n = 36, spread = 1}) => {
  const t = fr - at;
  if (t < 0 || t > 50) return null;
  const cols = [C.orange, C.pink, C.violet, C.aqua, C.yellow, C.green];
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const a = random(`a${at}${i}`) * Math.PI * 2;
        const v = (8 + random(`v${at}${i}`) * 16) * spread;
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 0.5 * 1.1 * t * t;
        const s = 10 + random(`s${at}${i}`) * 12;
        return <div key={i} style={{position: 'absolute', left: px, top: py, width: s, height: s * (i % 3 ? 0.6 : 1), borderRadius: i % 2 ? '50%' : 3, background: cols[i % cols.length],
          transform: `rotate(${t * 18 + i * 40}deg)`, opacity: interpolate(t, [32, 50], [1, 0], clamp), zIndex: 20}} />;
      })}
    </>
  );
};

const Cursor: React.FC<{fr: number; from: [number, number]; to: [number, number]; at: number; click: number}> = ({fr, from, to, at, click}) => {
  if (fr < at) return null;
  const p = interpolate(fr, [at, click - 2], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const x = from[0] + (to[0] - from[0]) * p, y = from[1] + (to[1] - from[1]) * p;
  const press = fr >= click && fr < click + 5 ? 0.85 : 1;
  const r = interpolate(fr, [click, click + 14], [0, 90], clamp);
  return (
    <>
      {fr >= click && fr < click + 14 && <div style={{position: 'absolute', left: to[0] - r, top: to[1] - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `5px solid ${C.green}`, opacity: 1 - r / 90, zIndex: 21}} />}
      <svg width={64} height={64} viewBox="0 0 24 24" style={{position: 'absolute', left: x - 8, top: y - 4, transform: `scale(${press})`, zIndex: 22, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.25))'}}>
        <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14.5 20.7 L11.6 14 L18 14 Z" fill="#fff" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </>
  );
};

const Card: React.FC<{fr: number; at: number; w?: number; h?: number; top?: number; children: React.ReactNode; pad?: number; mascot?: boolean; tilt?: number}> = ({fr, at, w = 860, h, top = 300, children, pad = 40, mascot = true, tilt = 0}) => {
  const s = sp(fr, at, 13, 170);
  const float = Math.sin(fr / 28) * 6;
  return (
    <div style={{position: 'absolute', left: (1080 - w) / 2, top: top + float, width: w, height: h, background: C.card, borderRadius: 40, border: `2px solid ${C.line}`,
      boxShadow: '0 34px 90px rgba(200,90,40,0.20)', padding: pad, boxSizing: 'border-box', transform: `translateY(${(1 - s) * 90}px) scale(${0.88 + 0.12 * s}) rotate(${tilt * (1 - s)}deg)`, opacity: Math.min(1, s * 1.4), fontFamily: F, color: C.ink}}>
      {mascot && <Img src={staticFile('img/mascota-3d.png')} style={{position: 'absolute', right: -30, top: -64, width: 124, transform: `rotate(${Math.sin(fr / 14) * 8}deg) translateY(${Math.sin(fr / 7) * 4}px)`, zIndex: 3}} />}
      {children}
    </div>
  );
};

const Char: React.FC<{fr: number; at: number; pose: string; x: number; y: number; h?: number}> = ({fr, at, pose, x, y, h = 520}) => {
  const s = sp(fr, at, 10, 180);
  const bob = Math.sin(fr / 9) * 4;
  return (
    <Img src={staticFile(`img/${pose}.png`)} style={{position: 'absolute', left: x, top: y + bob + (1 - s) * 60, height: h, opacity: Math.min(1, s * 1.5),
      transform: `scale(${0.85 + 0.15 * s})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 16px rgba(90,60,40,0.18))', zIndex: 6}} />
  );
};

const Chip: React.FC<{fr: number; at: number; t: string; tone?: string}> = ({fr, at, t, tone = C.violet}) => {
  const s = sp(fr, at, 10, 230);
  return <div style={{display: 'inline-block', padding: '14px 28px', borderRadius: 999, background: tone, color: '#fff', fontWeight: 800, fontSize: 34, transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, opacity: s, marginRight: 14, boxShadow: `0 10px 24px ${tone}55`}}>{t}</div>;
};

const Count: React.FC<{fr: number; at: number; to: number; pre?: string; post?: string; size?: number; color?: string}> = ({fr, at, to, pre = '', post = '', size = 120, color = C.ink}) => {
  const p = interpolate(fr, [at, at + 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{fontFamily: F, fontWeight: 900, fontSize: size, color, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', lineHeight: 1.05}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}{post}</div>;
};

const Sticker: React.FC<{fr: number; at: number; x: number; y: number; rot?: number; children: React.ReactNode; bg?: string; color?: string}> = ({fr, at, x, y, rot = -6, children, bg = '#fff', color = C.ink}) => {
  const s = sp(fr, at, 8, 220);
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${rot + (1 - s) * 20}deg)`, opacity: Math.min(1, s * 2), background: bg, color, borderRadius: 22, padding: '14px 26px',
    fontFamily: F, fontWeight: 900, fontSize: 40, boxShadow: '0 16px 36px rgba(0,0,0,0.16)', zIndex: 15}}>{children}</div>;
};

/* ---------- escenas ---------- */
const Scene: React.FC<{k: number; fr: number}> = ({k, fr}) => {
  const id = SC[k][1];
  const a = sceneStart(k);
  if (id === 'cancel') {
    const click = ws(1) + 2;
    const st = sp(fr, click + 3, 9, 200);
    return (
      <>
        <Card fr={fr} at={a} w={780} top={180} h={820}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg,#0084FF,#00C6FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 34}}>M</div>
            <div><div style={{fontSize: 28, color: C.muted, fontWeight: 700}}>Suscripción</div><div style={{fontSize: 54, fontWeight: 900}}>ManyChat <Serif size={56}>Pro</Serif></div></div>
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 34}}><span style={{fontSize: 120, fontWeight: 900, letterSpacing: '-0.03em'}}>US$400</span><Serif size={52}>al mes</Serif></div>
          <div style={{marginTop: 30, display: 'grid', gap: 16, fontSize: 34, color: C.muted, fontWeight: 600}}><div>• Palabras clave</div><div>• Envío de recursos</div><div>• Respuestas automáticas</div></div>
          <div style={{position: 'absolute', left: 40, right: 40, bottom: 46, height: 110, borderRadius: 999, background: C.red, color: '#fff', fontWeight: 800, fontSize: 42,
            display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 30px rgba(255,59,59,.35)', transform: `scale(${fr >= click && fr < click + 6 ? 0.94 : 1})`}}>Cancelar suscripción</div>
          <div style={{position: 'absolute', left: '50%', top: 330, transform: `translate(-50%,-50%) rotate(-12deg) scale(${1.7 - 0.7 * st})`, opacity: st, border: `9px solid ${C.red}`, color: C.red,
            fontWeight: 900, fontSize: 100, padding: '4px 34px', borderRadius: 18, background: 'rgba(255,253,251,0.9)', zIndex: 4}}>CANCELADA</div>
        </Card>
                <Confetti fr={fr} at={click + 3} x={540} y={510} n={30} />
        <div style={{position: 'absolute', left: 580, top: 594, width: 600, height: 600, zIndex: 8, opacity: interpolate(fr, [0, 4], [0, 1], clamp), filter: 'drop-shadow(0 14px 14px rgba(90,60,40,0.18))'}}><OffthreadVideo transparent src={staticFile('click.webm')} muted startFrom={39} playbackRate={0.85} style={{width: 600, height: 600}} /></div>
      </>
    );
  }
  if (id === 'vomito') {
    const vom = ws(13) - 2;
    const isVom = fr >= vom;
    const shake = isVom ? Math.sin(fr * 2.2) * 5 : Math.sin(fr * 1.3) * 2;
    const vs = sp(fr, vom, 8, 260);
    return (
      <>
        <Card fr={fr} at={a} top={150} w={900} h={440} pad={36}>
          <div style={{fontSize: 30, color: C.muted, fontWeight: 700}}>Factura mensual · ManyChat</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}><Count fr={fr} at={ws(13)} to={400} pre="US$" size={150} color={C.red} /><Serif size={56}>al mes</Serif></div>
          <div style={{fontSize: 32, color: C.muted, fontWeight: 600, margin: '6px 0 22px'}}>solo por:</div>
          <Chip fr={fr} at={ws(19)} t="Palabras clave" tone={C.orange} />
          <Chip fr={fr} at={ws(22)} t="Enviar recursos" tone={C.pink} />
        </Card>
        <div style={{position: 'absolute', left: 90, top: 640, width: 900, height: 900, transform: `translateX(${shake}px)`, mixBlendMode: 'multiply', zIndex: 6}}>
          {!isVom && <Img src={staticFile('img/nausea.png')} style={{width: 900, height: 900, opacity: sp(fr, a + 4), transform: `scale(${1 + 0.03 * Math.sin(fr / 3)})`}} />}
          {isVom && <div style={{transform: `scale(${0.9 + 0.1 * vs})`, transformOrigin: '40% 60%'}}><Sequence from={vom} layout="none"><OffthreadVideo src={staticFile('vomita.mp4')} muted style={{width: 900, height: 900}} /></Sequence></div>}
        </div>
        <Sticker fr={fr} at={vom + 3} x={640} y={630} rot={8} bg={C.green} color="#fff">¡¿US$400?!</Sticker>
      </>
    );
  }
  if (id === 'caro') {
    const s = sp(fr, ws(26), 8, 200);
    return (
      <>
        <Card fr={fr} at={a} top={260} w={800} h={520} pad={50}>
          <div style={{fontSize: 40, fontWeight: 700, color: C.muted}}>US$400 al mes…</div>
          <div style={{fontSize: 96, fontWeight: 900, lineHeight: 1.05, marginTop: 10, letterSpacing: '-0.02em'}}>¿para algo tan <Serif color={C.red} size={120}>básico</Serif>?</div>
          <div style={{position: 'absolute', right: 60, bottom: 40, fontSize: 120, transform: `scale(${s}) rotate(${(1 - s) * -30}deg)`}}>🤨</div>
        </Card>
        <Char fr={fr} at={a + 4} pose="brazos" x={330} y={830} h={560} />
      </>
    );
  }
  if (id === 'terminal') {
    const txt = 'construye mi asistente de ventas';
    const n = Math.max(0, Math.floor((fr - a - 6) * 1.4));
    const cl = sp(fr, ws(35) - 2, 9, 200);
    const logo = sp(fr, ws(38) - 2, 8, 180);
    return (
      <>
        <Card fr={fr} at={a} top={220} h={600} pad={0}>
          <div style={{height: 76, background: '#1C1A1F', borderRadius: '38px 38px 0 0', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 30}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
            <div style={{marginLeft: 18, display: 'flex', alignItems: 'center', gap: 10}}><ClaudeLogo fr={fr} size={38} /><span style={{color: '#EDE7F6', fontFamily: MONO, fontSize: 28}}>Claude Code</span></div>
          </div>
          <div style={{background: '#1C1A1F', height: 524, borderRadius: '0 0 38px 38px', padding: 40, boxSizing: 'border-box', fontFamily: MONO, fontSize: 34, color: '#EDE7F6', lineHeight: 1.6}}>
            <div><span style={{color: C.claude}}>›</span> {txt.slice(0, n)}{n < txt.length && Math.floor(fr / 8) % 2 ? '▌' : ''}</div>
            {fr > ws(35) && <div style={{color: C.aqua}}>✓ conversaciones con IA</div>}
            {fr > ws(36) && <div style={{color: C.aqua}}>✓ seguimiento y cobros</div>}
            {fr > ws(37) && <div style={{color: C.aqua}}>✓ panel de ventas</div>}
          </div>
        </Card>
        <div style={{position: 'absolute', left: 60, top: 140, transform: `scale(${cl}) rotate(${(1 - cl) * -90}deg)`, opacity: cl, zIndex: 12, display: 'flex', alignItems: 'center', gap: 12,
          background: '#fff', borderRadius: 999, padding: '12px 26px 12px 14px', boxShadow: '0 14px 30px rgba(217,119,87,.35)'}}>
          <ClaudeLogo fr={fr} size={64} /><span style={{fontFamily: F, fontWeight: 900, fontSize: 40}}>con <Serif color={C.claude} size={50}>Claude</Serif></span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', transform: `scale(${logo}) rotate(${(1 - logo) * 12}deg)`, opacity: logo, zIndex: 7}}>
          <Img src={staticFile('img/logo.png')} style={{width: 640}} />
        </div>
        <Confetti fr={fr} at={ws(38)} x={540} y={1000} n={44} />
      </>
    );
  }
  if (id === 'chat') {
    const B: [string, string, number][] = [
      ['user', 'CHAVI 🙌', ws(45) - 2],
      ['chavi', '¡Hola! Vi tu comentario. ¿Qué te gustaría lograr con tu negocio?', ws(48)],
      ['user', 'Vender más por Instagram', ws(53)],
      ['chavi', 'Perfecto. Te cuento qué te sirve según lo que me dijiste…', ws(56)],
      ['chavi', 'Aquí tienes el link para inscribirte 👇', ws(61)],
    ];
    return (
      <>
        <Card fr={fr} at={a} top={150} w={840} h={1040} pad={36}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, paddingBottom: 22, borderBottom: `2px solid ${C.line}`}}>
            <div style={{width: 74, height: 74, borderRadius: 37, background: 'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)', padding: 4, boxSizing: 'border-box'}}>
              <div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('img/mascota-3d.png')} style={{width: 50}} /></div>
            </div>
            <div><div style={{fontWeight: 800, fontSize: 34}}>Mensajes</div><div style={{color: C.muted, fontSize: 26, fontWeight: 600}}>Instagram · respondido por <Serif color={C.violet} size={32}>Chavi</Serif></div></div>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30}}>
            {B.map(([who, t, at], i) => {
              const me = who === 'user';
              if (!me && fr >= at - 10 && fr < at) {
                return <div key={i} style={{alignSelf: 'flex-start', padding: '22px 30px', borderRadius: 30, background: '#EEEAFE', display: 'flex', gap: 10}}>
                  {[0, 1, 2].map((d) => <div key={d} style={{width: 14, height: 14, borderRadius: 7, background: C.violet, opacity: 0.4 + 0.6 * Math.abs(Math.sin((fr + d * 4) / 5))}} />)}
                </div>;
              }
              if (fr < at) return null;
              const s = sp(fr, at, 12, 220);
              const link = i === 4;
              return (
                <div key={i} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 580, padding: '20px 28px', borderRadius: 30, fontSize: 32, fontWeight: 600, lineHeight: 1.3,
                  background: me ? 'linear-gradient(135deg,#FF3E8A,#FF6A2B)' : GRAD, color: '#fff', transform: `scale(${s})`, transformOrigin: me ? '100% 100%' : '0 100%'}}>
                  {t}{link && <div style={{marginTop: 12, background: '#fff', color: C.violet, borderRadius: 18, padding: '12px 18px', fontWeight: 800}}>💳 Pagar inscripción</div>}
                </div>
              );
            })}
          </div>
        </Card>
        <Confetti fr={fr} at={ws(61) + 4} x={400} y={1000} n={30} />
        <Char fr={fr} at={a + 6} pose="celular" x={760} y={1060} h={380} />
      </>
    );
  }
  if (id === 'vende') {
    const strike = interpolate(fr, [ws(72), ws(72) + 8], [0, 1], clamp);
    const big = sp(fr, ws(74) - 2, 8, 200);
    const items: [string, number, string][] = [['Presenta tu oferta', ws(76), C.violet], ['Responde las objeciones', ws(79), C.pink], ['Cobra ahí mismo en el chat', ws(83), C.green]];
    return (
      <>
        <Card fr={fr} at={a} top={190} w={900} h={800} pad={46}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800, color: C.ink}}>
            <span style={{position: 'relative'}}>No es un bot que solo manda 📄
              <div style={{position: 'absolute', left: -6, top: '52%', height: 8, width: `${strike * 104}%`, background: C.red, borderRadius: 4, transform: 'rotate(-3deg)'}} /></span>
          </div>
          <div style={{marginTop: 26, fontSize: 130, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1, transform: `scale(${big})`, transformOrigin: '0 50%', opacity: big}}>
            Chavi <Serif color={C.green} size={150}>vende.</Serif>
          </div>
          <div style={{display: 'grid', gap: 22, marginTop: 44}}>
            {items.map(([t, at, col], i) => {
              const s = sp(fr, at, 11, 220);
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '24px 28px', borderRadius: 26, background: col + '14', border: `3px solid ${col}`, fontSize: 40, fontWeight: 800,
                  transform: `translateX(${(1 - s) * 160}px)`, opacity: s}}>
                  <span style={{width: 56, height: 56, borderRadius: 28, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32}}>✓</span>{t}
                </div>
              );
            })}
          </div>
        </Card>
        <Sticker fr={fr} at={ws(84)} x={540} y={930} rot={-6} bg={C.green} color="#fff">💰 ¡Pago recibido!</Sticker>
        <Confetti fr={fr} at={ws(74)} x={420} y={470} n={40} />
        <Confetti fr={fr} at={ws(84)} x={760} y={970} n={44} />
        <Char fr={fr} at={a + 6} pose="senala" x={20} y={1060} h={420} />
      </>
    );
  }
  if (id === 'noche') {
    const n1 = sp(fr, ws(90), 11, 220), n2 = sp(fr, ws(100), 11, 220);
    return (
      <>
        <Card fr={fr} at={a} top={180} w={880} h={660} pad={0}>
          <Img src={staticFile('img/s_durmiendo.png')} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 38}} />
          <div style={{position: 'absolute', left: 24, top: 24, background: '#1C1A1F', color: '#fff', fontFamily: MONO, fontSize: 28, padding: '8px 18px', borderRadius: 12}}>03:12 · durmiendo</div>
          <Sticker fr={fr} at={ws(93)} x={640} y={-40} rot={8} bg={C.violet} color="#fff">24/7</Sticker>
        </Card>
        <div style={{position: 'absolute', left: 100, right: 100, top: 900, display: 'grid', gap: 22, fontFamily: F, zIndex: 7}}>
          {[['Chavi respondió en segundos', n1, C.aqua], ['Seguimiento enviado', n2, C.pink]].map(([t, s, col]: any, i) => (
            <div key={i} style={{background: C.card, borderRadius: 26, padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 16px 40px rgba(200,90,40,0.16)',
              transform: `translateX(${(1 - s) * 140}px)`, opacity: s, fontSize: 36, fontWeight: 800, color: C.ink, borderLeft: `10px solid ${col}`}}>
              <Img src={staticFile('img/mascota-3d.png')} style={{width: 62}} />{t}<span style={{marginLeft: 'auto', color: '#fff', background: col, borderRadius: 999, width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30}}>✓</span>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (id === 'panel') {
    const rows: [string, string, string, number, string][] = [
      ['LM', 'Laura M.', 'Nueva · llegó por un comentario', ws(110), C.aqua],
      ['CR', 'Carlos R.', 'Compró el taller', ws(113), C.green],
      ['DP', 'Diana P.', 'Lista para pagar · escríbele hoy', ws(119), C.orange],
    ];
    return (
      <>
        <Card fr={fr} at={a} top={170} w={900} h={900} pad={40}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Img src={staticFile('img/logo.png')} style={{height: 62}} /><span style={{marginLeft: 'auto', background: GRAD, color: '#fff', fontWeight: 800, fontSize: 30, padding: '10px 26px', borderRadius: 999}}>Hoy</span></div>
          <div style={{display: 'grid', gap: 22, marginTop: 40}}>
            {rows.map(([ini, n, t, at, col], i) => {
              const s = sp(fr, at, 12, 200);
              const hot = i === 2;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '24px 26px', borderRadius: 26, border: `3px solid ${hot ? col : C.line}`, background: hot ? col + '14' : '#fff',
                  transform: `translateY(${(1 - s) * 40}px) scale(${hot ? 1 + 0.02 * Math.sin(fr / 4) : 1})`, opacity: s}}>
                  <div style={{width: 80, height: 80, borderRadius: 40, background: col, color: '#fff', fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ini}</div>
                  <div><div style={{fontWeight: 800, fontSize: 38}}>{n}</div><div style={{color: hot ? col : C.muted, fontWeight: 700, fontSize: 28}}>{t}</div></div>
                  {hot && <div style={{marginLeft: 'auto', fontSize: 48}}>🔥</div>}
                </div>
              );
            })}
          </div>
        </Card>
        <Cursor fr={fr} at={ws(119) - 4} from={[950, 1300]} to={[700, 800]} click={ws(127)} />
        <Char fr={fr} at={a + 6} pose="senala" x={30} y={1010} h={420} />
      </>
    );
  }
  if (id === 'stats') {
    const p = interpolate(fr, [ws(141), ws(141) + 24], [0, 0.95], {...clamp, easing: Easing.out(Easing.cubic)});
    return (
      <>
        <Card fr={fr} at={a} top={230} w={880} h={800} pad={50}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 46, height: 46, borderRadius: 14, background: 'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF)'}} /><span style={{fontSize: 34, fontWeight: 800}}>Un solo <Serif size={44}>recurso</Serif></span></div>
          <div style={{marginTop: 34, fontSize: 34, fontWeight: 700, color: C.muted}}>Me escribieron</div>
          <Count fr={fr} at={ws(135)} to={2000} size={170} />
          <div style={{marginTop: 6, fontSize: 34, fontWeight: 700, color: C.muted}}>Les llegó</div>
          <Count fr={fr} at={ws(141)} to={1900} size={170} color={C.green} />
          <div style={{marginTop: 26, height: 28, borderRadius: 14, background: '#F1E6DB'}}><div style={{width: `${p * 100}%`, height: '100%', borderRadius: 14, background: 'linear-gradient(90deg,#FF6A2B,#FF3E8A,#7556F0,#14CFB5)'}} /></div>
        </Card>
        <Sticker fr={fr} at={ws(144)} x={640} y={180} rot={8} bg={C.green} color="#fff">95% ✓</Sticker>
        <Confetti fr={fr} at={ws(144)} x={760} y={260} n={36} />
      </>
    );
  }
  if (id === 'precio') {
    const strike = interpolate(fr, [ws(148), ws(148) + 8], [0, 1], clamp);
    const s20 = sp(fr, ws(150) - 2, 8, 200);
    return (
      <>
        <Card fr={fr} at={a} top={240} w={840} h={640} pad={50}>
          <div style={{fontSize: 36, color: C.muted, fontWeight: 700}}>Antes · <Serif color={C.muted} size={44}>ManyChat</Serif></div>
          <div style={{position: 'relative', display: 'inline-block', fontSize: 150, fontWeight: 900, color: '#C8BCB3'}}>US$400
            <div style={{position: 'absolute', left: -10, top: '50%', height: 16, width: `${strike * 105}%`, background: C.red, borderRadius: 8, transform: 'rotate(-6deg)'}} /></div>
          <div style={{fontSize: 36, color: C.muted, fontWeight: 700, marginTop: 16}}>Ahora · <Serif color={C.violet} size={44}>Chavi</Serif></div>
          <div style={{fontSize: 200, fontWeight: 900, color: C.green, transform: `scale(${s20})`, transformOrigin: '0 60%', opacity: s20, lineHeight: 1}}>US$20</div>
        </Card>
        <Confetti fr={fr} at={ws(150)} x={400} y={760} n={50} />
        <Char fr={fr} at={a + 4} pose="senala" x={640} y={940} h={460} />
      </>
    );
  }
  if (id === 'meta') {
    const s = sp(fr, ws(155) - 2, 9, 200);
    return (
      <>
        <Card fr={fr} at={a} top={200} w={880} h={660} pad={0}>
          <Img src={staticFile('img/s_caminando.png')} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 38}} />
        </Card>
        <div style={{position: 'absolute', left: 0, right: 0, top: 920, display: 'flex', justifyContent: 'center', zIndex: 7}}>
          <div style={{background: 'linear-gradient(135deg,#0866FF,#00B2FF)', borderRadius: 999, padding: '24px 48px', fontFamily: F, fontWeight: 900, fontSize: 52, color: '#fff', transform: `scale(${s}) rotate(${(1 - s) * -10}deg)`, boxShadow: '0 18px 40px rgba(8,102,255,0.35)'}}>✓ Aprobada por Meta</div>
        </div>
        <Confetti fr={fr} at={ws(155)} x={540} y={960} n={40} />
      </>
    );
  }
  // cta
  const s = sp(fr, ws(158) - 2, 9, 180);
  const word = 'CHAVI';
  const typed = Math.max(0, Math.min(word.length, Math.floor((fr - ws(159) + 4) / 2)));
  const thumbs = ['s_trabajando', 's_durmiendo', 's_caminando'];
  return (
    <>
      {thumbs.map((t, i) => {
        const ts = sp(fr, a + 4 + i * 4, 10, 200);
        return <Img key={t} src={staticFile(`img/${t}.png`)} style={{position: 'absolute', left: 150 + i * 260, top: 150 + Math.abs(i - 1) * 30, width: 280, height: 360, objectFit: 'cover', borderRadius: 26,
          border: '6px solid #fff', boxShadow: '0 16px 36px rgba(0,0,0,.18)', transform: `rotate(${(i - 1) * 8}deg) scale(${ts}) translateY(${Math.sin(fr / 10 + i) * 6}px)`, zIndex: 2}} />;
      })}
      <Char fr={fr} at={a + 8} pose="saluda" x={320} y={1090} h={470} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 590, background: C.card, borderRadius: 44, padding: '50px 40px', textAlign: 'center', fontFamily: F, boxShadow: '0 30px 80px rgba(200,90,40,0.22)',
        transform: `scale(${s}) rotate(-2deg)`, opacity: s, zIndex: 7}}>
        <Img src={staticFile('img/mascota-3d.png')} style={{position: 'absolute', right: -30, top: -70, width: 140, transform: `rotate(${Math.sin(fr / 12) * 10}deg)`}} />
        <div style={{fontSize: 76, fontWeight: 900, color: C.ink}}>Comenta</div>
        <div style={{display: 'inline-block', marginTop: 16, background: 'linear-gradient(135deg,#7556F0,#FF3E8A)', color: '#fff', fontWeight: 900, fontSize: 116, padding: '14px 60px', borderRadius: 999,
          transform: `scale(${1 + 0.03 * Math.sin(fr / 5)})`, boxShadow: '0 18px 40px rgba(117,86,240,.4)', minWidth: 420}}>“{word.slice(0, typed)}{typed < word.length && Math.floor(fr / 6) % 2 ? '|' : ''}”</div>
        <div style={{marginTop: 22, fontSize: 40, color: C.muted, fontWeight: 600}}>y te cuento <Serif size={52}>cómo lo construí</Serif></div>
      </div>
      <Confetti fr={fr} at={ws(159) + 6} x={540} y={760} n={50} />
    </>
  );
};

/* ---------- subtítulo por frase ---------- */
const disp = (i: number) => {
  const w = W[i].w;
  if (/^,\d{3}/.test(w)) return '';
  const nx = W[i + 1]?.w ?? '';
  let t = w.replace(/Manichat|Menichat/g, 'ManyChat').replace(/Xavi/g, 'Chavi').replace(/^meta/, 'Meta').replace(/[.,]$/, '');
  if (/^,\d{3}/.test(nx)) t = t + '.' + nx.slice(1, 4);
  return t;
};
const PHR: number[][] = (() => {
  const out: number[][] = [];
  let cur: number[] = [];
  for (let i = 0; i < W.length; i++) {
    if (disp(i) === '') continue;
    cur.push(i);
    if (/[.,?!]$/.test(W[i].w) || cur.length >= 4) {out.push(cur); cur = [];}
  }
  if (cur.length) out.push(cur);
  return out;
})();
const Caption: React.FC<{fr: number}> = ({fr}) => {
  let cur = -1;
  for (let i = 0; i < W.length; i++) if (ws(i) - 1 <= fr) cur = i;
  if (cur < 0 || cur >= 158) return null;
  const ph = PHR.find((p) => p[p.length - 1] >= cur);
  if (!ph) return null;
  const ps = ws(ph[0]) - 1;
  const s = interpolate(fr, [ps, ps + 5], [0.9, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1500, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink, transform: `scale(${s})`, zIndex: 30, lineHeight: 1.15}}>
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

export const Reel: React.FC = () => {
  const fr = useCurrentFrame();
  let k = 0;
  for (let i = 0; i < SC.length; i++) if (fr >= sceneStart(i)) k = i;
  const prev = k > 0 ? k - 1 : -1;
  const into = fr - sceneStart(k);
  return (
    <AbsoluteFill>
      <style>{FONTS}</style>
      <Bokeh fr={fr} />
      {prev >= 0 && into < 8 && (
        <AbsoluteFill style={{opacity: interpolate(into, [0, 8], [1, 0], clamp), filter: `blur(${into * 1.5}px)`, transform: `scale(${1 - into * 0.006})`}}><Scene k={prev} fr={fr} /></AbsoluteFill>
      )}
      <AbsoluteFill><Scene k={k} fr={fr} /></AbsoluteFill>
      <Caption fr={fr} />
      <Audio src={staticFile('vo.wav')} />
      <Audio src={staticFile('music.wav')} volume={0.07} />
      {SC.slice(1).map(([w], i) => (
        <Sequence key={i} from={Math.max(0, ws(w) - 6)} durationInFrames={30}><Audio src={staticFile('whoosh.wav')} volume={0.06} /></Sequence>
      ))}
      {[ws(1) + 5, ws(13), ws(35), ws(38), ws(61) + 4, ws(144), ws(150), ws(155), ws(159) + 6].map((at, i) => (
        <Sequence key={'p' + i} from={at} durationInFrames={30}><Audio src={staticFile('pop.wav')} volume={0.12} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
