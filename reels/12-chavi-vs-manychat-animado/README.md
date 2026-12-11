# Chavi vs ManyChat (animado)

Estilo del referente @ramiro.cubria: fondo crema con bokeh, personaje chibi de Jhei (opción B, tatuajes en ambas manos), tarjetas de interfaz y una palabra de subtítulo.

- Voz: clon de Jhei en ElevenLabs (eleven_v4), guion en `voz/guion.txt`.
- Escenas por índice de palabra (`SC` en `src/Reel.tsx`): cancelación → factura US$400 → "¿tan básico?" → Claude Code → chat de IG → de noche → panel "Hoy" → 2.000/1.900 → US$400 → US$20 → aprobada por Meta → Comenta CHAVI.
- Whisper escribe "Xavi"/"Manichat"; el subtítulo los corrige a Chavi/ManyChat.
- Imágenes: nano-banana-pro (poses y escenas), recraft remove-background.
- Master -14 LUFS.
- v2: las dos menciones de ManyChat se regeneraron con la grafía "Menichat" (así suena en español) y se empalmaron sobre la toma original; el texto en pantalla sigue diciendo ManyChat.
- v3: escena "vomito" (nano-banana-pro + Kling 2.6 i2v, fondo blanco con mix-blend multiply), paleta más viva, logo de Claude animado, confeti, cursor con clic, acentos en Instrument Serif itálica y subtítulo por frase con la siguiente palabra en gris (como el referente).
- v4: nueva frase "Chavi vende" (empalmada tras "hasta la venta", escena `vende`) y cierre recolocado para que la tarjeta no tape la cara. Duración 58 s.
- v5: corregido el "efecto radio": el empalme de la v2-v4 usó por error vo1.wav (copia a 16 kHz hecha para Whisper). Se rehízo desde vo1.mp3 (44.1 kHz) con los mismos puntos de corte. Regla: nunca mezclar con el audio preparado para transcribir.
- v6: en el inicio el muñeco (Kling 2.6 i2v, recortado con colorkey a WebM con alfa) presiona "Cancelar suscripción" con el dedo; el sello CANCELADA cae en el clic.
