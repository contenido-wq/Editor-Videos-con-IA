# Reel 20: "Mis últimos cinco minutos / ocho años"

Fuente: IMG_6837.MOV (Drive, 2:19, 4K vertical). Entrega: entregas/20-ocho-anos.mp4 (1:36, 1080x1920, 23,976 fps).

- Gancho al inicio: "Tú estás viendo mis últimos cinco minutos del año, pero no has visto mis ocho años".
- 7 ilustraciones con la hoja de personaje (kie nano-banana-pro), 5 animadas (Kling 2.5 turbo).
- Subtítulos palabra por palabra, tarjetas DÍAS / MESES / AÑOS, cierre "¿Cuántos años llevas tú?".
- Música Suno V6 (-34 LUFS bajo la voz), master -14,5 LUFS.
- Scripts: cuts.py (cortes), gen.py (imágenes y música), anim.py, src/ (Remotion), mix.py.

## v2 (entregas/20-ocho-anos-v2.mp4)

- Subtítulos blancos, mayúscula inicial, borde y sombra suave.
- 31 apariciones de 17 animaciones estilo anime (rm/src/shots.json), una cada ~3 s.
- Cámara en mano en ilustraciones y tomas a cámara; golpes de zoom, destellos y líneas de velocidad.
- Animaciones: kie bytedance/v1-pro-fast (anim2.py), imágenes nuevas en gen2.py.

## v3 (entregas/20-ocho-anos-v3.mp4)

- Saltos de imagen corregidos: los cortes de la toma quedan tapados por las escenas o con cambio de encuadre.
- Días, meses y años: tres escenas animadas (gen3.py) y la palabra en grande; sin tarjetas.
- Cierre en texto blanco, sin caja ni emoji.
- Render por partes (chunks.mjs): el render de una sola pasada se caía cerca del final.
