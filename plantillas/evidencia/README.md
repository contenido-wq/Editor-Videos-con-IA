# Estilo "Evidencia"

Regla única: **cada frase tiene una imagen que la demuestra.** Corte seco, una palabra a la vez, negro + naranja + blanco.
Muestra: `entregas/21-muestra-evidencia.mp4`.

## Las escenas (`tipo` en `src/guion.json`)

| tipo | Úsalo cuando la frase… | Datos | Sonido sugerido |
|---|---|---|---|
| `camara` | es opinión o conexión | `base`, `golpes` (zoom en la palabra clave), `ecuacion` (A = B a los lados) | golpe suave |
| `neon` | presenta la marca o "le damos la vuelta" | `lineas` | campana |
| `objeto` | trae **una cifra** | `img`, `panel` {x,y,w,h}, `cifra`, `nota` a mano, `zoom`, `destello` | caja |
| `captura` | se puede **probar** | `img`, `recorte` (alto), `marcar`, `sticker` | papel + teclas |
| `collage` | cuenta una historia o un aprendizaje | `recorte`, `titulo` por palabras, `nota` | papel |
| `texto` | es **la frase para guardar** | `lineas` {txt,t,size,dx}; el fondo se invierte con cada una | golpe |
| `macro` | habla de redes, datos o ruido | `palabras` | teclas |

Todos los tiempos (`de`, `a`, `t`) son segundos del video. Los efectos van en `sfx`: `[nombre, segundo, volumen]`.

## Video nuevo

```bash
cd plantillas/evidencia
ln -s ../../remotion/node_modules node_modules   # o: npm install
python3 preparar.py /ruta/video_ya_cortado.mp4
python3 recorte.py /ruta/video_ya_cortado.mp4 9.0 medio            # para collage
python3 recorte.py /ruta/video_ya_cortado.mp4 5.0 cabeza cabeza    # para sticker
python3 captura.py https://tu-pagina.com sitio                     # prueba real
```

Escribe las escenas en `src/guion.json` y luego:

```bash
node render.mjs still 1 4 9          # revisar cuadros
node render.mjs                      # video sin audio
python3 mix.py out/voz.wav musica.mp3
ffmpeg -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 23 -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest out/final.mp4
```

Requiere `rembg` y `playwright` de Python (recortes y capturas). La música no está en el repositorio: se pasa a `mix.py`.
Si el Chromium está en otra ruta: variable `CHROME`.

## Recursos propios

- `public/sfx/`: campana, caja, golpe, teclas, papel, subida, barrido (sintetizados con `sfx.py`).
- `public/tex/`: grano, rayones y papel (`texturas.py`).
- `public/obj/`: carrito y valla con panel en blanco (`objetos.py`, kie.ai). El texto lo pone Remotion, nunca la IA.
  Para un objeto nuevo, añade su descripción en `objetos.py` y mide el `panel` sobre la imagen 1080x1920.

## Reglas

1. Una cifra en pantalla tiene que ser cierta y verificable. Nada de métricas inventadas.
2. Capturas reales, con nombres, caras de clientes, correos y teléfonos tapados.
3. Sobre tu cara: sin grano, sin filtros de color, sin tarjetas.
4. Máximo 2 pantallas de texto por cada 25 s; si todo grita, nada pega.
