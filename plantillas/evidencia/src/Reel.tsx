import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camara, Captura, Collage, Ecuacion, Entrada, Fuentes, Macro, Neon, Objeto, Palabrita, Texto, useT} from './kit';
import guion from './guion.json';
import words from './words.json';

/* Dónde va la palabra en cada tipo de escena (null = sin subtítulo: el texto ya es la imagen) */
const SUB_Y: Record<string, number | null> = {camara: 1400, neon: 1310, objeto: 1610, captura: 1610, collage: 1640, macro: 900, texto: null};

export const Reel: React.FC = () => {
  const {t} = useT();
  const g: any = guion;
  let i = g.escenas.findIndex((e: any) => t >= e.de && t < e.a);
  if (i < 0) i = g.escenas.length - 1;
  const e = g.escenas[i];
  const p = {de: e.de, a: e.a, marca: g.marca};
  const ecu = e.ecuacion && t >= e.ecuacion.izq.t;
  const y = e.subY ?? SUB_Y[e.tipo];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fuentes />
      {e.tipo === 'camara' ? (
        <Camara video={g.video} {...p} base={e.base} origen={e.origen} golpes={e.golpes} />
      ) : (
        <Entrada key={i} de={e.de}>
          {e.tipo === 'neon' ? <Neon {...p} lineas={e.lineas} /> : null}
          {e.tipo === 'texto' ? <Texto {...p} lineas={e.lineas} /> : null}
          {e.tipo === 'objeto' ? <Objeto {...p} img={e.img} panel={e.panel} cifra={e.cifra} nota={e.nota} zoom={e.zoom} destello={e.destello} /> : null}
          {e.tipo === 'captura' ? <Captura {...p} img={e.img} recorte={e.recorte} marcar={e.marcar} sticker={e.sticker} /> : null}
          {e.tipo === 'collage' ? <Collage {...p} recorte={e.recorte} titulo={e.titulo} nota={e.nota} /> : null}
          {e.tipo === 'macro' ? <Macro {...p} palabras={e.palabras} /> : null}
        </Entrada>
      )}
      {ecu ? <Ecuacion {...e.ecuacion} /> : null}
      {!ecu && y != null ? <Palabrita words={words as any} y={y} /> : null}
    </AbsoluteFill>
  );
};
