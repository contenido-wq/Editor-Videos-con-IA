# Selector de estilos (paso previo a la edición)

Cuando llega un video nuevo, antes de editarlo completo se renderiza un fragmento de ~11 s en 6 estilos populares para que Jhei elija uno.

| # | id | Estilo |
|---|---|---|
| 1 | hormozi | Subtítulos gruesos, palabra clave amarilla/verde, zoom de golpe |
| 2 | limpio | Educativo: tarjeta de título, etiquetas por punto, subtítulo discreto |
| 3 | cine | Barras, color de cine, grano, serif cursiva |
| 4 | karaoke | Palabra activa en caja de color (CapCut) |
| 5 | podcast | Fondo oscuro, titular, video enmarcado, barra de progreso |
| 6 | gigante | Palabras clave a pantalla completa (texto cinético) |

## Uso
1. `public/clip.mp4` = video a 1080x1920. Fuentes en `public/` (Inter, Instrument Serif, Big Shoulders, Instrument Sans) y `grain.png`.
2. `src/words.json` = palabras del fragmento (gancho + primer punto), en ms desde 0. En `Estilos.tsx` ajustar `START_SEC` (inicio del fragmento en el clip), `KEY` (palabras clave) y los textos fijos (título de tarjeta, titular del podcast, capítulo).
3. `node stills.mjs still <ids...>` → revisar cuadros; `node stills.mjs video <ids...>` → `out/<id>.mp4`.
4. Copiar los MP4 y un cuadro (`<id>_200.jpg`) a `menu-estilos/vid/` y publicar `menu-estilos/index.html`.
5. Jhei responde "estilo N" y el video completo se edita con ese estilo.
