import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import data from './words.json';

const FPS = 30;
const W = data as {w: string; start: number; end: number}[];
export const DURATION = Math.ceil(48.4 * FPS);
const ws = (i: number) => Math.round((W[i].start / 1000) * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const sp = (fr: number, at: number, d = 12, s = 160) => (fr < at ? 0 : spring({frame: fr - at, fps: FPS, config: {damping: d, stiffness: s, mass: 0.7}}));

const C = {bg: '#F3E9DF', ink: '#1C1A1F', muted: '#7A6F68', card: '#FFFDFB', line: '#EADFD4', violet: '#7556F0', aqua: '#5EEAD4', ok: '#0D7F6E', red: '#E5484D', orange: '#F07B4F'};
const F = 'Inter, sans-serif';
const MONO = '"JetBrains Mono", monospace';

const FONTS = `
@font-face{font-family:Inter;font-weight:500;src:url(${staticFile('fonts/Inter_500.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:700;src:url(${staticFile('fonts/Inter_700.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:800;src:url(${staticFile('fonts/Inter_800.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:900;src:url(${staticFile('fonts/Inter_900.woff2')}) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-weight:500;src:url(${staticFile('fonts/JetBrainsMono_500.woff2')}) format('woff2')}`;

/* ---------- escenas por palabra ---------- */
const SC: [number, string][] = [
  [0, 'cancel'], [10, 'factura'], [24, 'caro'], [32, 'terminal'], [45, 'chat'], [64, 'noche'], [78, 'panel'],
  [105, 'stats'], [120, 'precio'], [126, 'meta'], [133, 'cta'],
];
const sceneAt = (fr: number) => {
  let k = 0;
  for (let i = 0; i < SC.length; i++) if (fr >= ws(SC[i][0]) - 3) k = i;
  return k;
};

/* ---------- piezas ---------- */
const Card: React.FC<{fr: number; at: number; w?: number; h?: number; top?: number; children: React.ReactNode; pad?: number}> = ({fr, at, w = 860, h, top = 300, children, pad = 40}) => {
  const s = sp(fr, at);
  const float = Math.sin(fr / 28) * 6;
  return (
    <div style={{position: 'absolute', left: (1080 - w) / 2, top: top + float, width: w, height: h, background: C.card, borderRadius: 40, border: `2px solid ${C.line}`,
      boxShadow: '0 30px 80px rgba(120,80,50,0.16)', padding: pad, boxSizing: 'border-box', transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 1.4), fontFamily: F, color: C.ink}}>
      <Img src={staticFile('img/mascota-3d.png')} style={{position: 'absolute', right: -34, top: -58, width: 118, transform: `rotate(${Math.sin(fr / 14) * 8}deg)`}} />
      {children}
    </div>
  );
};

const Char: React.FC<{fr: number; at: number; pose: string; x: number; y: number; h?: number; flip?: boolean}> = ({fr, at, pose, x, y, h = 520, flip}) => {
  const s = sp(fr, at, 10, 180);
  const bob = Math.sin(fr / 9) * 4;
  return (
    <Img src={staticFile(`img/${pose}.png`)} style={{position: 'absolute', left: x, top: y + bob + (1 - s) * 60, height: h, opacity: Math.min(1, s * 1.5),
      transform: `scale(${(0.85 + 0.15 * s) * (flip ? -1 : 1)}, ${0.85 + 0.15 * s})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 16px rgba(90,60,40,0.18))', zIndex: 6}} />
  );
};

const Chip: React.FC<{fr: number; at: number; t: string; tone?: string}> = ({fr, at, t, tone = C.violet}) => {
  const s = sp(fr, at, 11, 220);
  return <div style={{display: 'inline-block', padding: '12px 24px', borderRadius: 999, background: tone + '1A', color: tone, fontWeight: 800, fontSize: 34, transform: `scale(${s})`, opacity: s, marginRight: 14}}>{t}</div>;
};

const Count: React.FC<{fr: number; at: number; to: number; pre?: string; post?: string; size?: number; color?: string}> = ({fr, at, to, pre = '', post = '', size = 120, color = C.ink}) => {
  const p = interpolate(fr, [at, at + 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{fontFamily: F, fontWeight: 900, fontSize: size, color, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums'}}>{pre}{Math.round(to * p).toLocaleString('es-CO')}{post}</div>;
};

/* ---------- escenas ---------- */
const Scene: React.FC<{k: number; fr: number}> = ({k, fr}) => {
  const id = SC[k][1];
  const a = ws(SC[k][0]) - 3;
  if (id === 'cancel') {
    const pressed = ws(1);
    const st = sp(fr, ws(3), 9, 200);
    return (
      <>
        <Card fr={fr} at={a} w={760} top={200} h={820}>
          <div style={{fontSize: 30, color: C.muted, fontWeight: 700}}>Suscripción</div>
          <div style={{fontSize: 64, fontWeight: 900, marginTop: 6}}>ManyChat Pro</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 30}}><span style={{fontSize: 110, fontWeight: 900}}>US$400</span><span style={{fontSize: 36, color: C.muted, fontWeight: 700}}>/mes</span></div>
          <div style={{marginTop: 40, display: 'grid', gap: 18, fontSize: 34, color: C.muted, fontWeight: 600}}><div>• Palabras clave</div><div>• Envío de recursos</div><div>• Respuestas automáticas</div></div>
          <div style={{position: 'absolute', left: 40, right: 40, bottom: 50, height: 110, borderRadius: 999, background: fr >= pressed ? '#C7392F' : C.red, color: '#fff', fontWeight: 800, fontSize: 42,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${fr >= pressed && fr < pressed + 6 ? 0.94 : 1})`}}>Cancelar suscripción</div>
          <div style={{position: 'absolute', left: '50%', top: 330, transform: `translate(-50%,-50%) rotate(-12deg) scale(${1.6 - 0.6 * st})`, opacity: st, border: `8px solid ${C.red}`, color: C.red,
            fontWeight: 900, fontSize: 96, padding: '6px 34px', borderRadius: 18, background: 'rgba(255,253,251,0.85)'}}>CANCELADA</div>
        </Card>
        <Char fr={fr} at={a + 6} pose="celular" x={20} y={1070} h={440} />
      </>
    );
  }
  if (id === 'factura') return (
    <>
      <Card fr={fr} at={a} top={300} h={760}>
        <div style={{fontSize: 30, color: C.muted, fontWeight: 700}}>Factura mensual · ManyChat</div>
        <Count fr={fr} at={ws(13)} to={400} pre="US$" size={170} color={C.red} />
        <div style={{fontSize: 34, color: C.muted, fontWeight: 600, marginBottom: 40}}>cada mes, por:</div>
        <Chip fr={fr} at={ws(19)} t="Palabras clave" tone={C.orange} />
        <div style={{height: 18}} />
        <Chip fr={fr} at={ws(22)} t="Enviar recursos" tone={C.orange} />
      </Card>
      <Char fr={fr} at={a + 6} pose="brazos" x={640} y={980} h={470} />
    </>
  );
  if (id === 'caro') {
    const s = sp(fr, ws(26), 8, 200);
    return (
      <>
        <Card fr={fr} at={a} top={360} w={780} h={520} pad={50}>
          <div style={{fontSize: 40, fontWeight: 700, color: C.muted}}>¿US$400 al mes</div>
          <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1.05, marginTop: 10}}>para algo tan <span style={{color: C.red}}>básico</span>?</div>
          <div style={{position: 'absolute', right: 60, bottom: 50, fontSize: 110, transform: `scale(${s}) rotate(${(1 - s) * -30}deg)`}}>🤨</div>
        </Card>
        <Char fr={fr} at={a + 4} pose="brazos" x={330} y={930} h={540} />
      </>
    );
  }
  if (id === 'terminal') {
    const txt = 'claude › construye mi asistente de ventas';
    const n = Math.max(0, Math.floor((fr - a - 4) * 1.6));
    const logo = sp(fr, ws(38) - 2, 9, 180);
    return (
      <>
        <Card fr={fr} at={a} top={300} h={620} pad={0}>
          <div style={{height: 70, borderBottom: '1px solid #2A2730', background: '#1C1A1F', borderRadius: '38px 38px 0 0', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 30}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
            <span style={{color: '#9A93A0', fontFamily: MONO, fontSize: 26, marginLeft: 16}}>Claude Code</span>
          </div>
          <div style={{background: '#1C1A1F', height: 550, borderRadius: '0 0 38px 38px', padding: 40, boxSizing: 'border-box', fontFamily: MONO, fontSize: 34, color: '#EDE7F6', lineHeight: 1.6}}>
            <div>{txt.slice(0, n)}{n < txt.length && Math.floor(fr / 8) % 2 ? '▌' : ''}</div>
            {fr > ws(36) && <div style={{color: C.aqua}}>✓ creando conversaciones</div>}
            {fr > ws(36) + 8 && <div style={{color: C.aqua}}>✓ seguimiento y cobros</div>}
            {fr > ws(37) && <div style={{color: C.aqua}}>✓ panel de ventas</div>}
          </div>
        </Card>
        <div style={{position: 'absolute', left: 0, right: 0, top: 990, display: 'flex', justifyContent: 'center', transform: `scale(${logo})`, opacity: logo, zIndex: 7}}>
          <Img src={staticFile('img/logo.png')} style={{width: 620}} />
        </div>
      </>
    );
  }
  if (id === 'chat') {
    const B: [string, string, number][] = [
      ['user', 'CHAVI', ws(45)-2],
      ['chavi', '¡Hola! Vi tu comentario 🙌 ¿Qué te gustaría lograr con tu negocio?', ws(48)],
      ['user', 'Vender más por Instagram', ws(53)],
      ['chavi', 'Perfecto. Te cuento qué te sirve según lo que me dijiste…', ws(56)],
      ['chavi', 'Aquí tienes el link para inscribirte 👇', ws(61)],
    ];
    return (
      <>
        <Card fr={fr} at={a} top={230} w={820} h={1000} pad={36}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, paddingBottom: 24, borderBottom: `2px solid ${C.line}`}}>
            <div style={{width: 70, height: 70, borderRadius: 35, background: 'linear-gradient(135deg,#7657FF,#7B8BFF,#5EEAD4)'}} />
            <div><div style={{fontWeight: 800, fontSize: 34}}>Mensajes</div><div style={{color: C.muted, fontSize: 26, fontWeight: 600}}>Instagram · respondido por Chavi</div></div>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30}}>
            {B.map(([who, t, at], i) => {
              const s = sp(fr, at, 12, 220);
              if (fr < at) return null;
              const me = who === 'user';
              return (
                <div key={i} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 560, padding: '20px 28px', borderRadius: 30, fontSize: 32, fontWeight: 600, lineHeight: 1.3,
                  background: me ? '#EFEAE4' : C.violet, color: me ? C.ink : '#fff', transform: `scale(${s})`, transformOrigin: me ? '100% 100%' : '0 100%'}}>{t}</div>
              );
            })}
          </div>
        </Card>
        <Char fr={fr} at={a + 6} pose="celular" x={700} y={1130} h={380} />
      </>
    );
  }
  if (id === 'noche') {
    const n1 = sp(fr, ws(65), 11, 220), n2 = sp(fr, ws(75), 11, 220);
    return (
      <>
        <Card fr={fr} at={a} top={300} w={860} h={660} pad={0}>
          <Img src={staticFile('img/s_durmiendo.png')} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 38}} />
          <div style={{position: 'absolute', left: 24, top: 24, background: '#1C1A1F', color: '#fff', fontFamily: MONO, fontSize: 28, padding: '8px 18px', borderRadius: 12}}>03:12 · durmiendo</div>
        </Card>
        <div style={{position: 'absolute', left: 110, right: 110, top: 1000, display: 'grid', gap: 22, fontFamily: F, zIndex: 7}}>
          {[['Chavi respondió en 4 segundos', n1], ['Seguimiento enviado', n2]].map(([t, s]: any, i) => (
            <div key={i} style={{background: C.card, borderRadius: 26, padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 16px 40px rgba(120,80,50,0.14)',
              transform: `translateX(${(1 - s) * 120}px)`, opacity: s, fontSize: 34, fontWeight: 700, color: C.ink}}>
              <Img src={staticFile('img/mascota-3d.png')} style={{width: 60}} />{t}<span style={{marginLeft: 'auto', color: C.ok, fontWeight: 800}}>✓</span>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (id === 'panel') {
    const rows: [string, string, string, number][] = [
      ['LM', 'Laura M.', 'Nueva · llegó por un comentario', ws(85)],
      ['CR', 'Carlos R.', 'Compró el taller', ws(88)],
      ['DP', 'Diana P.', 'Lista para pagar · escríbele hoy', ws(94)],
    ];
    return (
      <>
        <Card fr={fr} at={a} top={260} w={880} h={900} pad={40}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Img src={staticFile('img/logo.png')} style={{height: 60}} /><span style={{marginLeft: 'auto', background: C.violet + '1A', color: C.violet, fontWeight: 800, fontSize: 28, padding: '8px 20px', borderRadius: 999}}>Hoy</span></div>
          <div style={{display: 'grid', gap: 22, marginTop: 40}}>
            {rows.map(([ini, n, t, at], i) => {
              const s = sp(fr, at, 12, 200);
              const hot = i === 2;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '24px 26px', borderRadius: 26, border: `2px solid ${hot ? C.violet : C.line}`, background: hot ? C.violet + '10' : '#fff',
                  transform: `translateY(${(1 - s) * 40}px)`, opacity: s}}>
                  <div style={{width: 76, height: 76, borderRadius: 38, background: '#EEEAFE', color: C.violet, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ini}</div>
                  <div><div style={{fontWeight: 800, fontSize: 36}}>{n}</div><div style={{color: hot ? C.violet : C.muted, fontWeight: 700, fontSize: 28}}>{t}</div></div>
                  {hot && <div style={{marginLeft: 'auto', fontSize: 44}}>🔥</div>}
                </div>
              );
            })}
          </div>
        </Card>
        <Char fr={fr} at={a + 6} pose="senala" x={40} y={1090} h={420} />
      </>
    );
  }
  if (id === 'stats') {
    const p = interpolate(fr, [ws(116), ws(116) + 24], [0, 0.95], {...clamp, easing: Easing.out(Easing.cubic)});
    return (
      <Card fr={fr} at={a} top={330} w={860} h={760} pad={50}>
        <div style={{fontSize: 32, color: C.muted, fontWeight: 700}}>Un solo recurso</div>
        <div style={{marginTop: 30, fontSize: 34, fontWeight: 700}}>Escribieron</div>
        <Count fr={fr} at={ws(110)} to={2000} size={150} />
        <div style={{marginTop: 10, fontSize: 34, fontWeight: 700}}>Les llegó</div>
        <Count fr={fr} at={ws(116)} to={1900} size={150} color={C.ok} />
        <div style={{marginTop: 30, height: 24, borderRadius: 12, background: '#EFEAE4'}}><div style={{width: `${p * 100}%`, height: '100%', borderRadius: 12, background: 'linear-gradient(90deg,#7657FF,#5EEAD4)'}} /></div>
      </Card>
    );
  }
  if (id === 'precio') {
    const strike = interpolate(fr, [ws(123), ws(123) + 8], [0, 1], clamp);
    const s20 = sp(fr, ws(125) - 2, 8, 200);
    return (
      <>
        <Card fr={fr} at={a} top={360} w={820} h={620} pad={50}>
          <div style={{fontSize: 34, color: C.muted, fontWeight: 700}}>Antes</div>
          <div style={{position: 'relative', display: 'inline-block', fontSize: 150, fontWeight: 900, color: '#B9AEA6'}}>US$400
            <div style={{position: 'absolute', left: 0, top: '52%', height: 14, width: `${strike * 100}%`, background: C.red, borderRadius: 7, transform: 'rotate(-6deg)'}} /></div>
          <div style={{fontSize: 34, color: C.muted, fontWeight: 700, marginTop: 20}}>Ahora</div>
          <div style={{fontSize: 190, fontWeight: 900, color: C.ok, transform: `scale(${s20})`, transformOrigin: '0 60%', opacity: s20, lineHeight: 1}}>US$20</div>
        </Card>
        <Char fr={fr} at={a + 4} pose="senala" x={620} y={1020} h={460} />
      </>
    );
  }
  if (id === 'meta') {
    const s = sp(fr, ws(130) - 2, 9, 200);
    return (
      <>
        <Card fr={fr} at={a} top={300} w={860} h={640} pad={0}>
          <Img src={staticFile('img/s_caminando.png')} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 38}} />
        </Card>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', zIndex: 7}}>
          <div style={{background: '#fff', border: `3px solid ${C.ok}`, borderRadius: 999, padding: '22px 44px', fontFamily: F, fontWeight: 900, fontSize: 48, color: C.ok, transform: `scale(${s})`, boxShadow: '0 18px 40px rgba(13,127,110,0.2)'}}>✓ Aprobada por Meta</div>
        </div>
      </>
    );
  }
  // cta
  const s = sp(fr, ws(133) - 2, 9, 180);
  const pulse = 1 + 0.03 * Math.sin((fr - ws(133)) / 5);
  return (
    <>
      <Char fr={fr} at={a} pose="saluda" x={300} y={260} h={600} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 900, background: C.card, borderRadius: 44, padding: '50px 40px', textAlign: 'center', fontFamily: F, boxShadow: '0 30px 80px rgba(120,80,50,0.18)',
        transform: `scale(${s})`, opacity: s, zIndex: 7}}>
        <Img src={staticFile('img/mascota-3d.png')} style={{position: 'absolute', right: -30, top: -60, width: 130, transform: `rotate(${Math.sin(fr / 12) * 10}deg)`}} />
        <div style={{fontSize: 70, fontWeight: 900, color: C.ink}}>Comenta</div>
        <div style={{display: 'inline-block', marginTop: 16, background: C.violet, color: '#fff', fontWeight: 900, fontSize: 110, padding: '14px 60px', borderRadius: 999, transform: `scale(${pulse})`}}>“CHAVI”</div>
        <div style={{marginTop: 22, fontSize: 36, fontWeight: 700, color: C.muted}}>y te cuento cómo lo construí</div>
      </div>
    </>
  );
};

/* ---------- subtítulo de una palabra ---------- */
const fixWord = (w: string) => w.replace(/Manichat|Menichat/g, 'ManyChat').replace(/Xavi/g, 'Chavi').replace(/^meta/, 'Meta').replace(/[.,]$/, '');
const Word: React.FC<{fr: number}> = ({fr}) => {
  let i = -1;
  for (let k = 0; k < W.length; k++) if (ws(k) - 1 <= fr) i = k;
  if (i < 0 || i >= 133 || fr > Math.round((W[W.length - 1].end / 1000) * FPS) + 15) return null;
  let t = fixWord(W[i].w);
  if (W[i].w === '2' || W[i].w === ',000') t = '2.000';
  if (W[i].w === '1' || W[i].w === ',900') t = '1.900';
  const s = interpolate(fr, [ws(i) - 1, ws(i) + 4], [0.85, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 70, color: C.ink, transform: `scale(${s})`, zIndex: 9}}>{t}</div>;
};

const Bokeh: React.FC<{fr: number}> = ({fr}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(150,110,80,0.12) 2px, transparent 2px)', backgroundSize: '44px 44px'}} />
    {[[120, 380, 220], [880, 260, 160], [760, 1400, 260], [200, 1650, 180], [540, 900, 300]].map(([x, y, r], i) => (
      <div key={i} style={{position: 'absolute', left: x - r + Math.sin(fr / 60 + i) * 30, top: y - r + Math.cos(fr / 70 + i) * 30, width: r * 2, height: r * 2, borderRadius: '50%',
        background: i % 2 ? 'rgba(240,123,79,0.13)' : 'rgba(255,255,255,0.5)', filter: 'blur(40px)'}} />
    ))}
  </AbsoluteFill>
);

export const Reel: React.FC = () => {
  const fr = useCurrentFrame();
  const k = sceneAt(fr);
  const next = k + 1 < SC.length ? ws(SC[k + 1][0]) - 3 : 99999;
  const out = interpolate(fr, [next - 5, next], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <style>{FONTS}</style>
      <Bokeh fr={fr} />
      <AbsoluteFill style={{opacity: out}}><Scene k={k} fr={fr} /></AbsoluteFill>
      <Word fr={fr} />
      <Audio src={staticFile('vo.wav')} />
      <Audio src={staticFile('music.wav')} volume={0.07} />
      {SC.slice(1).map(([w], i) => (
        <Sequence key={i} from={Math.max(0, ws(w) - 6)} durationInFrames={30}><Audio src={staticFile('whoosh.wav')} volume={0.06} /></Sequence>
      ))}
      {[ws(3), ws(13), ws(38), ws(110), ws(125), ws(130)].map((at, i) => (
        <Sequence key={'p' + i} from={at} durationInFrames={30}><Audio src={staticFile('pop.wav')} volume={0.12} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
