---
name: editor-videos-con-ia
description: Edita videos talking head en estilo minimalista cinemático (inspirado en Arthur Brooks) con Remotion. Transcribe, corta silencios con sincronía exacta, revisa la coherencia del guion, arma escenas con pinturas clásicas, tipografía e ilustraciones, elige música por emoción y mezcla el audio con la voz al frente. Usar cuando el usuario pida editar un video, un reel o un clip "con el estilo", o mencione Editor Videos con IA.
---

# Editor Videos con IA

Edita un video bruto de Jhei (cámara frontal, vertical) y entrega un reel terminado. El código base está en `remotion/` y los scripts en `scripts/`. Los tres reels ya hechos están en `reels/` como ejemplo.

## 1. Flujo

1. **Ingesta.** Descargar el video (Drive: `https://drive.usercontent.google.com/download?id=ID&export=download&confirm=t`). Pasarlo a 1080x1920 (`scale=1080:1920`, 29.97 fps).
2. **Transcripción** palabra por palabra: `scripts/transcribe.py` (faster-whisper large-v3-turbo, español).
2b. **Selector de estilo (obligatorio si Jhei no pidió un estilo).** Renderizar el gancho (~11 s) en los 6 estilos de `estilos/` (Hormozi, limpio educativo, cinemático, karaoke, podcast, texto gigante), subir las vistas previas a `menu-estilos/` y publicar la página para que Jhei elija el número. Editar el video completo con el estilo elegido. Ver `estilos/README.md`.
3. **Propuesta de corte.** Elegir la frase más fuerte como gancho. Apuntar a 45–100 s.
4. **Revisión de coherencia (obligatoria).** Leer el guion cortado de corrido. Ninguna frase puede arrancar sin su sujeto o sin la idea que la explica. Si una frase depende de la anterior ("pero…", "si empieza con…"), incluir la anterior. Señalar lapsus, repeticiones y datos dudosos al usuario.
5. **Corte con sincronía exacta.** Calcular segmentos con el punto más silencioso entre palabras (no confiar solo en los tiempos de Whisper), ajustarlos al cuadro más cercano y cortar con `scripts/selcut.py` (select/aselect en una sola pasada). Nunca pegar segmentos con el concat demuxer: el audio se desfasa de los labios. Si hay varios clips fuente, cortar un bloque por clip y unirlos con el filtro `concat`.
6. **Verificación del corte.** Revisar que ningún borde tenga energía > -36 dB (palabra cortada). Comparar duración de audio y video decodificados (diferencia < 1 cuadro). Volver a transcribir el corte y alinear el texto verdadero con `scripts/alignwords.py` para los subtítulos.
7. **Escenas** en `remotion/src/Reel.tsx` (ver sección 2).
8. **Revisión visual.** Renderizar un cuadro al final de cada escena (`remotion/overflow.mjs`) y revisar que ningún texto se salga y que cada imagen muestre lo que se dice.
9. **Audio.** Música por emoción (sección 4) y mezcla medida (sección 5).
10. **Render** + `loudnorm=I=-14:TP=-1.5:LRA=11`.

## 2. Lenguaje visual

- **Formato:** VSL y videos de YouTube siempre en horizontal 1920x1080. Reels, historias y todo lo demás en vertical 1080x1920.
- **Tipografía:** palabra grande en Instrument Serif (o Inter 700) con palabras pequeñas montadas arriba y abajo. Si la frase pequeña es más ancha que la grande, va en su propia línea centrada; la grande se achica para no pasar de 960 px.
- **Paleta:** la que pida el usuario. Reel 1 y 2: azul eléctrico + blanco + negro. Reel 3: negro + gris.
- **Tomas a cámara (A-roll):** sin grano ni filtro gris; color natural (`contrast(1.03) saturate(0.98)`), viñeta suave. Siempre en movimiento: acercamiento o alejamiento lento, vaivén de cámara en mano y un zoom rápido en la palabra clave. Nunca poner al usuario en azul o en silueta coloreada.
- **Imágenes que cuentan la frase:** preferir pinturas clásicas de dominio público (Wikimedia Commons) elegidas por su historia (ej.: *La vocación de San Mateo* para "Dios de socio", *El regreso del hijo pródigo* para "no estás solo"). Mostrarlas con entrada rápida de cámara, deriva lenta, textura de papel y grano, y el texto alrededor del sujeto. Material de archivo antiguo y video generado "perfecto" no gustaron: usarlos solo si el usuario lo pide.
- **Otras escenas:** tarjetas tipográficas, listas que aparecen palabra por palabra, cabeza punteada con órbitas, resplandor con anillo.
- Cerca del 30–45 % del video con el rostro; el resto, escenas.

### Estilo "Evidencia" (`plantillas/evidencia/`)

Para reels con cifras, casos o pruebas: cada frase tiene una imagen que la demuestra (cifra sobre objeto, captura real, collage, pantalla de texto, neón, macro), una palabra a la vez y negro + naranja. Se arma desde `src/guion.json`; ver su README. Usarlo cuando Jhei pida "el estilo Evidencia".

## 3. Generación con IA (opcional)

- kie.ai (`KIE_API_KEY`): música Suno (`ai-music-api/generate`, V6, instrumental) e imágenes/video (`kling-2.6/text-to-video`).
- ai33pro (`AI33_API_KEY`): efectos de sonido (`/v1/task/sound-effect`, `eleven_text_to_sound_v3`).
- Revisar todo lo generado: si una imagen puede leerse distinto a la intención (por ejemplo, un abrazo que parece romántico), regenerarla.

## 4. Música por emoción

| Estado | Cuándo | Estilo |
|---|---|---|
| Motivacional | logros, crecimiento | bright piano, claps, rising strings, 120 bpm, major |
| Tensión | confrontación, verdad incómoda | ticking pulse, sub drones, staccato strings, 95 bpm, minor |
| Reflexión | legado, familia, propósito | felt piano, ambient pads, hopeful not sad, 75 bpm |
| Enseñanza | pasos, frameworks | clean electronic pulse, plucks, 105 bpm |
| Historia | anécdotas | cinematic storytelling, strings + piano, 90 bpm |
| Urgencia | llamado a la acción | trap drums, bass, brass, 140 bpm |
| Fe | Dios, confianza | warm piano, soft strings, peaceful, 72 bpm |

Siempre `negative_tags: vocals, singing, choir, lyrics, sad`. Comprobar con el transcriptor que la pista no tenga voz. La pista debe durar más que el reel.

## 5. Mezcla (la voz manda)

- Música nivelada a -19.3 LUFS; volumen 0.028 bajo la voz y 0.06 en pausas, con transición suave de 13 cuadros.
- Efectos con ganancia global `G` (~0.05–0.07). Nada de clics repetidos.
- Medir siempre: renderizar el fondo sin voz (`--props='{"muteVoice":true}'`) y correr `scripts/mixcheck.py`. Meta: fondo ≥ 18 dB por debajo de la voz en promedio y ≥ 9 dB en el peor momento. `scripts/mixsolve.py` calcula las ganancias que cumplen.

## 6. Entrega

Mandar el MP4 final y un resumen corto: qué se cortó y por qué, qué imagen va con qué frase, niveles medidos y lo que falta revisar.

**Máxima calidad (4K).** Cuando Jhei pida "máxima calidad": (1) ampliar con IA todas las ilustraciones usadas (`scripts/up4k.py`, recraft/crisp-upscale x2, 6 en paralelo); (2) igualar color al original y guardarlas a 3840 px, JPG 95 (`scripts/install4k.py`), con copia de las de 1080; (3) render `--scale=2 --crf=14 --x264-preset=slow --jpeg-quality=100`; (4) audio AAC 320 kbps con loudnorm. topaz/image-upscale de kie falla por tiempo de espera; no usarlo.

## 7. Estilo editorial 3D (VSL y YouTube)

Referencia aprobada por Jhei para VSL: pósters editoriales animados.
- Fondo papel crema (#F2ECE3) con cruces «+», exactamente 2 líneas diagonales tenues que se mueven, manchas orgánicas terracota en esquinas.
- Un objeto 3D protagonista por escena (arcilla mate naranja quemado #D2602A y crema), generado con nano-banana y sin fondo con recraft/remove-background (`scripts/gen3d.py`). Personas: recortes en blanco y negro.
- Tipografía: palabra gigante condensada (Anton) en tinta o fantasma detrás del objeto, acento en serif cursiva naranja (Playfair Display), etiquetas en caja naranja (Oswald), tachones en X naranja.
- Cada escena: apertura, construcción con rebote 10 %, micro-movimiento (flotar, girar suave) y salida; barrida terracota que sube en cambios de sección. Nunca dejar un cuadro vacío.
- Capturas de pagos o testimonios: siempre tapar nombres, fotos, correos, teléfonos, cuentas y referencias (`scripts/redact.py`); dejar visibles los montos.
- Sin subtítulos amarillos abajo (Jhei los quitó en el VSL).
- No gustaron: dibujos de marcador blanco sobre negro.

## 8. Siluetas en parallax (estilo aprobado para el VSL de Monetiza)

- Fondo negro con gran círculo o reflector naranja. Siluetas negras con borde de luz naranja, estilo papel recortado.
- `scripts/silgen.py escenas.json`: genera cada escena (nano-banana 16:9), el fondo limpio sin el sujeto (nano-banana-edit) y el recorte del sujeto (recraft). En el video: fondo lento, silueta más rápida y chispas al frente.
- Siempre dejar un lado libre para el texto. La imagen cambia cada 3 a 6 segundos siguiendo lo que se dice: ningún silencio ni frase sin ilustración.
- Si el recorte separa mal un objeto, usar la ilustración completa (`flat`).

## 9. Cinematic Faceless Silhouette (manual de Jhei, versión vigente)

- Generar con `scripts/silgen2.py escenas.json carpeta/`: nano-banana-edit con 3 imágenes de referencia del manual (subidas a kie.ai) + STYLE_LOCK y restricciones del manual. Siluetas mate negro carbón, sin rostro, SIN bordes naranjas ni blancos; naranja fuego #FD4F01 solo en el entorno.
- Personaje de Jhei: silueta sin rostro con su peinado, barba corta y camiseta ancha (`"jhei": true` agrega su foto como referencia). Nunca usar su foto real en el VSL.
- Edición: NADA de jump cuts ni golpes de cámara (a Jhei le parecen invasivos). Cada escena hace un acercamiento lento y continuo; entre escenas, corte limpio. Cuando se nombran objetos (letrero, vitrina, caja, cada oficio), la cámara se desliza suave hacia cada uno. Parallax solo en 3 o 4 escenas.
- Entradas escalonadas: títulos palabra por palabra (3 cuadros entre palabras), frases en cursiva palabra por palabra, la caja de la etiqueta y luego su texto. Micro movimiento constante: la imagen respira con zoom in / zoom out suave (~6 s por ciclo) y paneo leve; textos y tarjetas flotan unos píxeles.
- Textos SIEMPRE centrados verticalmente (bloque centrado en el lado libre). Solo el título del programa va arriba.
- Cambio de plano cada 3 s como máximo: alternar plano abierto, close-up y paneo de la misma ilustración, y generar imágenes extra (close-ups de objetos) cuando haga falta. Cambios con fundido de 5 cuadros, nunca saltos.
- Efectos de película con trama: caja registradora cada vez que aparece dinero, buzzer de error en cada «no es para ti», y ambientes (pasos, multitud, aplausos, reloj, puerta, teclado, latido, dados, engranajes) donde cuenten la historia. Medir la mezcla después.
- Alternar la posición de los bloques de texto (derecha, izquierda, centro) para que la mirada se mueva. Se mide el espacio libre de cada imagen (free.json) y, si hace falta, la imagen se voltea en espejo o se desplaza para liberar ese lado. El texto se ajusta solo al ancho libre y nunca toca los bordes.
- Títulos de sección: número naranja grande + barra vertical + título en Anton + subtítulo en cursiva. Nada de rótulos pequeños.
- En la voz, escribir «inteligencia artificial» en vez de «IA» (ElevenLabs la pronuncia mal).
- Consistencia de personajes: antes de generar escenas, crear una hoja de personajes (personaje principal + recurrentes) con el STYLE_LOCK del manual y pasarla como primera referencia en cada imagen (`scripts/silgen2.py`). Para unificar escenas ya hechas: `scripts/restyle.py` (misma composición, personajes redibujados según la hoja). Revisar y regenerar las que salgan grises o con rostro.
- Sin brincos: planos seguidos con la misma imagen son un solo movimiento de cámara continuo (transición de zoom de 24 cuadros); solo hay corte cuando cambia la imagen. Verificar con la diferencia entre cuadros del render.
- Ningún texto encima de la cara o la cabeza de un personaje: revisar cada escena con un cuadro al final.
- Cuando se nombran conceptos (vistas, comentarios, compartidos, digital, físico, servicio), una ilustración propia para cada uno.
- Botón de CTA abajo y centrado.

## 8. Estilo "Collage editorial B/N" (referencia aprobada por Jhei, reel vertical de negocios)

Referencia: reel vertical de 64 s, talking head de negocios en oficina oscura + cutaways de collage en blanco y negro. Aplicar cuando Jhei pida "este estilo", "como el de CEO vs COO" o "collage blanco y negro".

**Ritmo**
- Cambio visual cada 1,3–3 s (promedio 3,2 s contando el gancho). Nunca más de 4 s sin cambio de encuadre, escena o B-roll.
- A-roll alterna plano medio y primer plano (punch-in 1,15–1,25x) en cada frase; corte seco, sin transición.
- Gancho 0–3 s: A-roll con etiqueta del tema arriba del pecho (caja blanca redondeada, texto negro sans extra-bold mayúsculas, p. ej. "CEO VS COO").
- Cada idea abstracta va a un cutaway de collage; cada acción concreta va a B-roll real de la persona (reunión, escribiendo, pizarra, caminando) de 1–3 s.
- Listas de 3 se muestran como 3 placas seguidas de ~1 s cada una (título + objeto).
- Cierre: A-roll con la palabra del CTA en sans extra-bold entre comillas ("DUPLICATE").

**Subtítulos**
- 1–3 palabras a la vez, centrados a ~66 % de la altura, serif fina blanca (Cormorant Garamond / Playfair Display 400), ~44 px en 1080 de ancho, sin caja ni contorno, sombra muy suave.
- Palabras clave reemplazan al subtítulo en sans extra-bold mayúsculas, ancho (Archivo Black / Unbounded), mismo lugar: "BOTH ROLES", "THE FRAMEWORK", "LEARN".

**Cutaways de collage**
- Fondo: degradado gris claro (#E9E9E9 → #BDBDBD con viñeta) con grano de papel; variante oscura negro texturizado (#141414) para placas de títulos.
- Personas: recortes fotográficos en blanco y negro, ropa negra, con la cabeza tapada por una nube blanca (sin rostro). Props recortados en B/N: escritorio, laptop, cuadro con gráfica, billetes, edificio, post-it.
- Animación: el post-it escribe sus viñetas tipo máquina de escribir; props entran con pop suave; la escena tiene zoom lento continuo.
- Placas oscuras: título arriba en sans extra-bold blanco mayúsculas ("THE RESOURCES"), objeto recortado al centro.
- Comparación de conceptos: círculos con foto B/N y etiqueta serif ("Vision" / "Execution"), aparecen uno tras otro sobre fondo oscuro con la figura nube al centro.

**Transición insignia (A-roll → collage)**
- En ~8 cuadros el A-roll se encoge hacia una tarjeta PiP arriba a la derecha (≈30 % de ancho, esquinas redondeadas 24 px, sombra), con desenfoque de movimiento; al mismo tiempo el collage aparece desde abajo con blur → nítido. El PiP sigue hablando durante todo el cutaway. Volver al A-roll con corte seco.

**Color y audio**
- A-roll: gradación neutra-fría, levemente desaturada (saturación 0,9), negros profundos, sin filtros de color.
- Collage y placas 100 % monocromo, igual que la referencia. Jhei pidió NO agregar colores de su marca en este estilo: nada de naranja ni acentos de color.
- Música: cama suave casi imperceptible (pausas ~-33 dB), la voz al frente. SFX mínimos: pop en props, tecleo en el post-it.

**Qué pedir a Jhei para este estilo:** video a cámara vertical en su oficina o set oscuro, más 4–8 tomas cortas de B-roll suyas (escribiendo, en reunión, frente a pizarra, caminando, revisando el celular).

## 10. "Personaje animado + tarjetas" (formato aprobado por Jhei, ej. reels/12-chavi-vs-manychat-animado)

Reel sin cámara: caricatura chibi de Jhei narrando con su voz clonada sobre tarjetas de interfaz. Referente: @ramiro.cubria "Le di a Claude el control de mi Instagram 30 días". Plantilla lista en `plantillas/personaje-animado/Reel.tsx` (copiar, cambiar `SC`, las escenas y `words.json`).

**Personaje**
- Versión B (tatuajes en ambas manos): `personajes/jhei_caricatura_B_base.png` y `_poses.png`. Nuevas poses con `nano-banana-pro` pasando la hoja de poses + una pose como `image_input`, fondo blanco puro, 1:1, 2K.
- Poses fijas recortadas con `recraft/remove-background`. Para que el muñeco se MUEVA (cancelar con el dedo, vomitar, etc.): `kling-2.6/image-to-video` sobre la pose con fondo blanco, y luego:
  - Si queda sobre fondo crema → `mixBlendMode: 'multiply'`.
  - Si queda encima de colores (botones) → `colorkey=0xFFFFFF:0.12:0.06` a WebM VP9 `yuva420p` y `<OffthreadVideo transparent>`. Nunca multiply sobre colores: tiñe la piel.
  - Sincronizar el momento clave del clip con la palabra usando `startFrom` y `playbackRate`, mirando una hoja de cuadros (fps=6, tile).
- Gags exagerados funcionan (ej.: vomitar billetes cuando dice el precio caro). Úsalos en el dolor.

**Voz**
- Clon de Jhei en ElevenLabs (`dY6cO2NALKfkIeJtSrj5`, eleven_v4, stability 0.5, similarity 0.85). Escribir fonético lo que pronuncia mal: ManyChat → "Menichat".
- Para cambiar una frase: regenerar solo esa frase y empalmarla en una pausa entre oraciones; corregir los tiempos (`words.json`) sumando el desfase.
- REGLA: empalmar siempre desde el MP3/WAV original de ElevenLabs, nunca desde el WAV a 16 kHz hecho para Whisper (suena a radio). Verificar agudos (>10 kHz) parejos en varios puntos.

**Diseño**
- Fondo crema `#F6E8DA` con bokeh naranja/rosa/violeta difuminado y retícula de puntos. Colores VIVOS: naranja `#FF6A2B`, rosa `#FF3E8A`, violeta `#7556F0`, aqua `#14CFB5`, verde `#16B364`, amarillo `#FFC21A`.
- Tarjetas blancas redondeadas (r 40) que entran con resorte; la que sale se desenfoca. Mascota de la marca asomada en la esquina superior derecha.
- Inter 800–900 para titulares + acentos en Instrument Serif itálica de color ("al mes", "vende.", "básico").
- Subtítulo por frase (máx. 4 palabras) a y≈1500: lo dicho en negro y la próxima palabra en gris.
- Micro-animaciones obligatorias: contadores que suben, tachados, sellos (CANCELADA), stickers inclinados (¡Pago recibido!, 24/7, Aprobada por Meta), confeti en cada logro, cursor/dedo que hace clic, "escribiendo…" en chats, logo de Claude animado (rayos que giran y laten) cuando se menciona Claude.
- Escenas con el personaje dentro de una ilustración (trabajando, durmiendo, caminando) generadas con nano-banana-pro 4:3.
- Cierre: miniaturas en abanico arriba, tarjeta "Comenta «PALABRA»" con la palabra escribiéndose letra por letra y el personaje saludando DEBAJO (nunca tapar su cara).

**Estructura del guion (45–60 s)**: gancho con acción (cancelé X) → dolor con número (cuánto costaba) → giro (lo construí con IA) → demo en tarjetas (chat, panel) → qué más hace (vende, 24/7) → prueba con números → antes/después de precio → validación (Meta) → CTA con palabra clave.

**QA**: hoja de cuadros con `overflow.mjs` en cada escena; revisar que nada tape la cara ni el subtítulo; master a -14 LUFS.
