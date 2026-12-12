---
name: personaje-animado
description: Estilo "Personaje animado + tarjetas" de Jhei Trujillo. Reel vertical sin cámara donde la caricatura chibi de Jhei narra con su voz clonada sobre tarjetas de interfaz coloridas (chats, paneles, facturas, contadores), con gags animados, confeti y CTA "Comenta PALABRA". Úsala cuando pida un video animado con su muñeco/personaje, estilo Ramiro Cubría, o "como el de Chavi vs ManyChat".
---

# Personaje animado + tarjetas

Ejemplo aprobado: `reels/12-chavi-vs-manychat-animado` (v6). Plantilla: `plantillas/personaje-animado/Reel.tsx`. Usa el proyecto Remotion del repo (`remotion/`) para fuentes, render y `overflow.mjs`.

## Flujo
1. **Guion 45–60 s** con la voz de Jhei: gancho con acción (cancelé X) → dolor con número → giro (lo construí con IA) → demo en tarjetas → qué más hace → prueba con números → antes/después → validación → CTA con palabra clave. Mostrar el guion antes de grabar.
2. **Voz** con el clon (ver abajo). Transcribir con faster-whisper para tener `words.json` (lista {w,start,end} en ms).
3. **Escenas** por índice de palabra en `SC` del Reel.tsx; cada escena es una tarjeta + personaje.
4. **Personaje/gags** nuevos con nano-banana-pro y Kling (ver abajo).
5. **QA** con hoja de cuadros, render, `loudnorm=I=-14:TP=-1.5:LRA=11`, entregar y guardar en `reels/N-nombre`.

## Personaje
- Personaje vigente (v2, aprobado): pantalón negro recto + Nike Air Force 1 NEGROS, camiseta negra, tatuajes en ambas manos → `personajes/v2_af1_negros/` (frente, hoja de poses y poses recortadas p_*.png). La versión anterior con shorts está en `personajes/jhei_caricatura_B_*`.
- Pose nueva: kie `nano-banana-pro`, `image_input` = hoja de poses + una pose, prompt "Same exact cartoon chibi character… plain pure white background", 1:1, 2K. Generar 2 y elegir.
- Pose quieta: `recraft/remove-background`.
- Muñeco en movimiento (clic, vomitar, saludar…): `kling-2.6/image-to-video` (5 s, sound false) sobre la pose con fondo blanco.
  - Encima de fondo crema: `mixBlendMode: 'multiply'`.
  - Encima de colores: `colorkey=0xFFFFFF:0.12:0.06` → WebM VP9 `yuva420p`, y `<OffthreadVideo transparent>`. Nunca multiply sobre colores (tiñe la piel).
  - Alinear el momento clave con la palabra usando `startFrom`/`playbackRate` y una hoja de cuadros (fps=6, tile).
- Los gags exagerados en el dolor funcionan (vomitar billetes al decir el precio).

## Voz
- ElevenLabs, clon de Jhei `dY6cO2NALKfkIeJtSrj5`, `eleven_v4`, stability 0.5, similarity 0.85; clave inyectada por proxy (`xi-api-key: proxy-injected`).
- Escribir fonético lo que pronuncia mal (ManyChat → "Menichat"); en pantalla va bien escrito.
- Cambiar una frase: regenerar solo esa frase, empalmar en una pausa entre oraciones y sumar el desfase a los tiempos.
- REGLA: empalmar siempre desde el MP3 original, nunca desde el WAV de 16 kHz para Whisper (suena a radio). Comprobar agudos (>10 kHz) parejos en varios puntos.

## Palabra clave del CTA
- Usar palabras RARAS que no tengan que ver con el tema del video (ej.: PEPINO, LOCO, MANGO, PATO), cortas y que el autocorrector no cambie. Nunca la palabra obvia del tema.
- SIEMPRE dar al usuario un listado de 8–10 opciones así para elegir, con la recomendada primero.

## Diseño
- Fondo crema `#F6E8DA`, bokeh naranja/rosa/violeta difuminado, retícula de puntos.
- Colores VIVOS: `#FF6A2B` `#FF3E8A` `#7556F0` `#14CFB5` `#16B364` `#FFC21A`.
- Tarjetas blancas (radio 40) que entran con resorte; la saliente se desenfoca. Mascota de la marca asomada arriba a la derecha.
- Inter 800–900 + acentos en Instrument Serif itálica de color.
- Subtítulo por frase (máx. 4 palabras) en y≈1500: lo dicho en negro, la próxima palabra en gris.
- Micro-animaciones: contadores, tachados, sellos, stickers inclinados, confeti en cada logro, dedo/cursor que hace clic, "escribiendo…", logo de Claude animado cuando se nombra Claude.
- Escenas ilustradas del personaje (trabajando, durmiendo, caminando) con nano-banana-pro 4:3.
- Cierre: miniaturas en abanico arriba, "Comenta «PALABRA»" escribiéndose letra a letra, personaje saludando DEBAJO. Nada tapa su cara.

## QA
- Cuadro al final de cada escena: nada se sale, nada tapa la cara ni el subtítulo, números correctos.
- No inventar cifras del negocio: datos de ejemplo se dicen como tales al usuario.
