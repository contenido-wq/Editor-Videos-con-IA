# Editor Videos con IA

Sistema para editar videos *talking head* de Jhei Trujillo en un estilo minimalista y cinemático, inspirado en los reels de Arthur Brooks: tipografía editorial, pinturas clásicas que cuentan cada frase, tomas a cámara con movimiento y una mezcla de audio donde la voz siempre manda.

Funciona con [Remotion](https://www.remotion.dev/) (React → video), `ffmpeg` y `faster-whisper`, y opcionalmente con kie.ai (música, imágenes y video) y ai33pro (efectos de sonido).

## Qué hay en el repositorio

| Carpeta | Contenido |
|---|---|
| `SKILL.md` y `.claude/skills/editor-videos-con-ia/` | La skill para Claude: flujo completo y reglas de estilo, música y mezcla |
| `remotion/` | Proyecto de Remotion listo para renderizar (plantilla del reel 3) |
| `scripts/` | Transcripción, corte con sincronía exacta, alineación de subtítulos, medición de mezcla, síntesis de efectos y texturas |
| `reels/` | Los tres reels editados: composición, palabras con tiempos y cortes |

## Reels editados

1. **Herencia o legado** (46 s): paleta azul, material de archivo.
2. **El más conocido le gana al mejor** (69 s): paleta azul, material de archivo.
3. **Dios de socio** (98 s): paleta negro y gris, pinturas clásicas de dominio público.

## Uso rápido

```bash
cd remotion
npm install
# coloca en public/: aroll.mp4 (corte del video) y music.wav
npx remotion studio src/index.ts
```

```bash
npx remotion render src/index.ts Reel out/reel.mp4 --codec=h264 --crf=18
```

Requisitos: Node 18+, `ffmpeg`, Python 3 con `faster-whisper`, `numpy`, `scipy`, `Pillow` y `opencv-python` (para `scripts/stip.py`).

Las claves de kie.ai y ai33pro se leen de las variables `KIE_API_KEY` y `AI33_API_KEY`. Nunca se guardan en el repositorio.

## Créditos

Las pinturas de `reels/3-dios-de-socio/paint/` son de dominio público y vienen de Wikimedia Commons (ver `creditos.json`). Las fuentes Inter e Instrument Serif tienen licencia SIL Open Font License.
