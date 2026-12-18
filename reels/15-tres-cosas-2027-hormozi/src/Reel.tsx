import React from 'react';
import {AbsoluteFill, OffthreadVideo, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import DATA from './words.json';

export const FPS = 30;
type W = {w: string; s: number; e: number};
const WS = (DATA as {words: W[]; dur: number}).words;
export const DUR = Math.ceil(((DATA as {dur: number}).dur / 1000) * FPS) + 8;
const CUTS = [4571, 10511, 17885, 19920, 22422, 23524, 29830, 35035];

const clean = (s: string) => s.replace(/[¿?¡!.,]/g, '');
// palabras clave: amarillo (A) o verde (B)
const KA = /^(tres|cosas|2027|referentes|tiktok|exponencial|gratuito|claude|10|empleados|frenando)$/i;
const KB = /^(contenido|guía|guías|instagram|crecer|aivi|inteligencia|artificial|20|dólares|proyectos)$/i;
const RED = /^(agua|luz|internet|trabajadores)$/i;
const ms = (f: number) => (f / FPS) * 1000;
const fr = (t: number) => Math.round((t / 1000) * FPS);
const E = (a: number, b: number, t: number, o: number[] = [0, 1], ease = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
const at = (word: string, from = 0) => WS.find((w) => w.s >= from && clean(w.w).toLowerCase() === word)!.s;

const FONTS = `
@font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/Inter_700.woff2')})}
@font-face{font-family:'Inter';font-weight:900;src:url(${staticFile('fonts/Inter_900.woff2')})}
@font-face{font-family:'BigS';font-weight:800;src:url(${staticFile('fonts/BigShoulders_800.woff2')})}`;

/* grupos de hasta 3 palabras, cortando en puntuación */
const GROUPS: W[][] = (() => {
  const g: W[][] = []; let cur: W[] = [];
  WS.forEach((w) => { cur.push(w); if (cur.length >= 3 || /[.?,]$/.test(w.w)) { g.push(cur); cur = []; } });
  if (cur.length) g.push(cur);
  return g;
})();

/* momentos de gráfico */
const T = {
  n1: at('uno'), n2: at('dos'), n3: at('tres', 20000),
  tiktok: at('tiktok'), ig: at('instagram'),
  agua: at('agua'), luz: at('luz'), internet: at('internet'), trab: at('trabajadores'),
  claude: at('claude'), aivi: at('aivi'),
  diez: at('10'), veinte: at('20'), q: at('ahora'), fren: at('frenando'),
};
// ventanas donde un gráfico ocupa el centro (subtítulo baja)
const busy = (t: number) =>
  (t >= T.n1 - 200 && t < T.n1 + 1100) || (t >= T.n2 - 200 && t < T.n2 + 1100) || (t >= T.n3 - 200 && t < T.n3 + 1100) ||
  (t >= T.tiktok - 100 && t < T.agua - 50) || (t >= T.agua - 100 && t < T.trab + 1300) || (t >= T.claude - 100 && t < T.diez - 250) || (t >= T.diez - 200 && t < T.q - 100);

/* cámara: cada corte cambia el encuadre (oculta el salto) + golpe de zoom en clave */
const camera = (t: number) => {
  const seg = CUTS.filter((c) => t >= c).length;
  const base = [1.0, 1.14, 1.04, 1.18, 1.06, 1.16, 1.02, 1.15, 1.08][seg];
  const x = [0, -30, 10, 30, -10, -25, 15, 20, 0][seg];
  const segStart = seg ? CUTS[seg - 1] : 0;
  const drift = (t - segStart) / 1000 * 0.008;
  let punch = 0;
  WS.forEach((w) => { if ((KA.test(clean(w.w)) || KB.test(clean(w.w))) && t >= w.s && t < w.s + 700) punch = Math.max(punch, E(w.s, w.s + 90, t) * (1 - E(w.s + 300, w.s + 700, t)) * 0.06); });
  const shake = Math.sin(t / 130) * 3;
  return {scale: base + drift + punch, x: x + shake, y: Math.cos(t / 170) * 3};
};

const Caption: React.FC<{t: number}> = ({t}) => {
  const gi = GROUPS.findIndex((g, i) => t >= g[0].s - 60 && t < (GROUPS[i + 1]?.[0].s ?? 1e9) - 60);
  if (gi < 0) return null;
  const g = GROUPS[gi];
  const pop = E(g[0].s - 60, g[0].s + 80, t, [0.8, 1], Easing.out(Easing.back(2.2)));
  const low = busy(t);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: low ? 230 : 520}}>
      <div style={{transform: `scale(${pop})`, width: 960, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, textAlign: 'center',
        fontFamily: 'Inter', fontWeight: 900, fontSize: low ? 80 : 96, lineHeight: 1.08, textTransform: 'uppercase', color: '#fff',
        WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 9px 0 #000'}}>
        {g.map((w, i) => {
          const c = clean(w.w); const on = t >= w.s - 40;
          const col = KA.test(c) ? '#ffe500' : KB.test(c) ? '#33ff77' : RED.test(c) ? '#ff3b3b' : '#fff';
          const sc = on ? E(w.s - 40, w.s + 60, t, [1.25, 1]) : 1;
          return <span key={i} style={{color: col, opacity: on ? 1 : 0, display: 'inline-block', transform: `scale(${sc})`}}>{c}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* número gigante "#1" que entra y sube a la esquina */
const Numero: React.FC<{t: number; at: number; n: number; end: number}> = ({t, at: a, n, end}) => {
  if (t < a - 150 || t > end) return null;
  const inn = E(a - 150, a + 50, t, [0, 1], Easing.out(Easing.back(1.8)));
  const go = E(a + 750, a + 1050, t, [0, 1], Easing.inOut(Easing.cubic));
  const size = interpolate(go, [0, 1], [430, 130]);
  const top = interpolate(go, [0, 1], [1080, 150]);
  const left = interpolate(go, [0, 1], [540, 120]);
  return (
    <div style={{position: 'absolute', top, left, transform: `translate(-50%,-50%) scale(${inn}) rotate(${(1 - inn) * -12}deg)`}}>
      <div style={{fontFamily: 'BigS', fontWeight: 800, fontSize: size, lineHeight: 1, color: '#ffe500', WebkitTextStroke: `${go > .5 ? 6 : 12}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${go > .5 ? 8 : 18}px 0 #000`}}>
        #{n}
      </div>
    </div>
  );
};

const Chip: React.FC<{t: number; a: number; label: string; bg: string; color?: string; y: number; x: number; rot?: number; strike?: number; out?: number}> = ({t, a, label, bg, color = '#000', y, x, rot = 0, strike, out}) => {
  if (t < a - 100 || (out && t > out + 250)) return null;
  const k = E(a - 100, a + 80, t, [0, 1], Easing.out(Easing.back(2)));
  const o = out ? 1 - E(out, out + 250, t) : 1;
  const st = strike ? E(strike, strike + 180, t) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(${rot}deg)`, opacity: o}}>
      <div style={{position: 'relative', background: bg, color, fontFamily: 'Inter', fontWeight: 900, fontSize: 64, textTransform: 'uppercase', padding: '14px 34px', borderRadius: 22, border: '6px solid #000', boxShadow: '0 12px 0 #000', whiteSpace: 'nowrap'}}>
        {label}
        {strike && <div style={{position: 'absolute', left: -14, top: '50%', height: 14, width: `calc(${st * 100}% + 28px)`, background: '#ff2d2d', border: '3px solid #000', borderRadius: 8, transform: 'translateY(-50%) rotate(-6deg)'}} />}
      </div>
    </div>
  );
};

/* tarjeta 10 empleados = $20 */
const Stat: React.FC<{t: number}> = ({t}) => {
  if (t < T.diez - 200 || t > T.q - 100) return null;
  const k = E(T.diez - 200, T.diez, t, [0, 1], Easing.out(Easing.back(1.6)));
  const p = E(T.veinte - 120, T.veinte + 60, t, [0, 1], Easing.out(Easing.back(2)));
  const o = 1 - E(T.q - 350, T.q - 100, t);
  const people = Math.min(10, Math.max(0, Math.floor((t - T.diez + 100) / 70)));
  return (
    <div style={{position: 'absolute', top: 900, left: 70, right: 70, transform: `scale(${k})`, opacity: o, background: '#fff', border: '8px solid #000', borderRadius: 36, boxShadow: '0 16px 0 #000', padding: '34px 30px', textAlign: 'center'}}>
      <div style={{display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 18}}>
        {Array.from({length: 10}).map((_, i) => (
          <svg key={i} width="66" height="80" viewBox="0 0 66 80" style={{opacity: i < people ? 1 : 0.12, transform: `translateY(${i < people ? 0 : 10}px)`}}>
            <circle cx="33" cy="20" r="16" fill="#111" /><path d="M5 78c0-18 12-32 28-32s28 14 28 32z" fill="#111" />
          </svg>
        ))}
      </div>
      <div style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 84, lineHeight: 1, color: '#111', textTransform: 'uppercase'}}>10 empleados</div>
      <div style={{marginTop: 14, transform: `scale(${p})`, display: 'inline-block', background: '#33ff77', border: '6px solid #000', borderRadius: 20, padding: '8px 30px', fontFamily: 'BigS', fontWeight: 800, fontSize: 120, lineHeight: 1, color: '#000'}}>
        por $20
      </div>
    </div>
  );
};

/* pregunta final */
const Pregunta: React.FC<{t: number}> = ({t}) => {
  if (t < T.fren - 150) return null;
  const k = E(T.fren - 150, T.fren + 60, t, [0, 1], Easing.out(Easing.back(1.8)));
  return (
    <div style={{position: 'absolute', top: 130, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${k}) rotate(-3deg)`}}>
      <div style={{background: '#ffe500', border: '7px solid #000', boxShadow: '0 14px 0 #000', borderRadius: 26, padding: '16px 36px', fontFamily: 'Inter', fontWeight: 900, fontSize: 70, textTransform: 'uppercase', color: '#000', lineHeight: 1.05, textAlign: 'center'}}>
        ¿Qué te está<br />frenando?
      </div>
    </div>
  );
};

/* destellos blancos en cada número */
const Flash: React.FC<{t: number}> = ({t}) => {
  const o = [T.n1, T.n2, T.n3].reduce((z, a) => Math.max(z, t >= a - 60 && t < a + 200 ? 0.5 * (1 - E(a - 60, a + 200, t)) : 0), 0);
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

/* música: baja bajo la voz, sube en pausas */
const musicVol = (f: number) => {
  const t = ms(f);
  const speaking = WS.some((w) => t >= w.s - 150 && t < w.e + 150);
  const near = WS.some((w) => t >= w.s - 450 && t < w.e + 450);
  const v = speaking ? 0.03 : near ? 0.045 : 0.06;
  const fadeOut = 1 - E(DUR - 40, DUR, f);
  return v * fadeOut;
};

export const Reel: React.FC<{muteVoice?: boolean}> = ({muteVoice}) => {
  const f = useCurrentFrame();
  const t = ms(f);
  const c = camera(t);
  const sfx: [number, string, number][] = [
    [T.n1 - 120, 'whoosh', 0.5], [T.n2 - 120, 'whoosh', 0.5], [T.n3 - 120, 'whoosh', 0.5],
    [T.tiktok - 80, 'pop', 0.35], [T.ig - 80, 'pop', 0.35], [T.claude - 80, 'pop', 0.35], [T.aivi - 80, 'pop', 0.35],
    [T.diez - 180, 'whoosh', 0.4], [T.veinte - 100, 'pop', 0.4], [T.fren - 140, 'whoosh', 0.45],
  ];
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={{transform: `translate(${c.x}px,${c.y}px) scale(${c.scale})`}}>
        <OffthreadVideo src={staticFile('clip.mp4')} muted={!!muteVoice} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.05) saturate(1.06)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.35) 100%)'}} />
      <Flash t={t} />

      <Numero t={t} at={T.n1} n={1} end={T.n2 - 200} />
      <Numero t={t} at={T.n2} n={2} end={T.n3 - 200} />
      <Numero t={t} at={T.n3} n={3} end={T.q - 200} />

      <Chip t={t} a={T.tiktok} label="TikTok" bg="#111" color="#fff" x={340} y={1000} rot={-5} out={T.agua - 300} />
      <Chip t={t} a={T.ig} label="Instagram" bg="#ff4fa3" color="#fff" x={700} y={1130} rot={4} out={T.agua - 300} />

      <Chip t={t} a={T.agua} label="Agua" bg="#fff" x={320} y={930} rot={-4} strike={T.agua + 250} out={T.trab + 900} />
      <Chip t={t} a={T.luz} label="Luz" bg="#fff" x={760} y={1010} rot={5} strike={T.luz + 250} out={T.trab + 900} />
      <Chip t={t} a={T.internet} label="Internet" bg="#fff" x={360} y={1120} rot={3} strike={T.internet + 300} out={T.trab + 900} />
      <Chip t={t} a={T.trab} label="Trabajadores" bg="#fff" x={640} y={1240} rot={-3} strike={T.trab + 350} out={T.trab + 900} />
      <Chip t={t} a={T.trab + 500} label="$0" bg="#33ff77" x={540} y={1390} rot={-6} out={T.trab + 1300} />

      <Chip t={t} a={T.claude} label="Claude" bg="#ff8a4c" x={330} y={1020} rot={-5} out={T.diez - 300} />
      <Chip t={t} a={T.aivi} label="AIVI" bg="#ffe500" x={730} y={1140} rot={5} out={T.diez - 300} />

      <Stat t={t} />
      <Pregunta t={t} />
      <Caption t={t} />

      <Audio src={staticFile('music.wav')} volume={musicVol} />
      {sfx.map(([a, s, v], i) => (
        <Sequence key={i} from={Math.max(0, fr(a))} durationInFrames={45}>
          <Audio src={staticFile(`${s}.wav`)} volume={v * 0.14} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
