# La cárcel del dueño de negocio (versión vendedor de carros)

Reel narrado, estilo animación 3D de plastilina. Sin venta ni llamado a la acción.

**Idea:** probablemente tienes el mejor producto; el problema es que esperas el momento ideal para mostrarlo.

**Descripción del post:** ¿Qué tienes listo que nadie ha visto?

## Guion para grabar (de corrido)

Un vendedor de carros pasa cinco años restaurando el más bonito de la ciudad. Y la mañana en que por fin queda perfecto, quita la lona, mira la calle... y vuelve a ponérsela. Está lloviendo. ¿Quién sale a ver carros bajo la lluvia? Así que decide esperar a que escampe. Esa noche duerme como no dormía hace años: a un carro que nadie ha visto, nadie puede decirle que está caro. Escampa. Pero es fin de mes. Mejor esperar la quincena. Llega la quincena, y piensa que primero necesita un aviso más grande. ¿Y si le regatean? ¿Y si pasa la familia y no ve a nadie? Así que se da una semana más. Y otra. Al carro le cae polvo, se le bajan las llantas, y los nuevos que compra los va arrumando. Uno encima del otro. Hasta que una mañana busca la salida... y no la encuentra. Con sus propios carros construyó su cárcel. Afuera oye risas. Es el concesionario de enfrente. Sus carros no son mejores. Solo están afuera. Abre un hueco, saca la mano y siente algo frío en la palma. Está lloviendo. Otra vez. Si le preguntaras por qué no abrió, tendría una explicación para cada día. Esa es la cárcel del dueño de negocio: no tiene guardias, las paredes las pones tú. Primero el logo. Después una mejor cámara. Después, cuando tengas tiempo. Parpadeas y ya es diciembre otra vez. Probablemente tu producto no es el problema. Probablemente es el mejor. Solo que nadie lo ha visto. Tu carro ya está listo. Pero cada vez que puedes mostrarlo, miras la calle y vuelves a ponerle la lona. Y así se te va la vida, esperando a que escampe.

## Por tomas

| # | Seg | Voz | Cámara |
|---|---|---|---|
| 1 | 0 | Un vendedor de carros pasa cinco años restaurando el más bonito de la ciudad. | Arranca en plena acción: la pulidora y las chispas de luz. La cámara recorre el carro. |
| 2 | 4.1 | Y la mañana en que por fin queda perfecto, | Órbita alrededor del carro; termina en su cara reflejada en la pintura. |
| 3 | 6.8 | quita la lona, mira la calle... y vuelve a ponérsela. | Una sola toma: la lona cae, mira afuera y la lona vuelve a cubrir la pantalla. |
| 4 | 9.7 | Está lloviendo. ¿Quién sale a ver carros bajo la lluvia? Así que decide esperar a que escampe. | Desde fuera: la cámara atraviesa la lluvia hasta la vitrina. |
| 5 | 14.7 | Esa noche duerme como no dormía hace años: a un carro que nadie ha visto, nadie puede decirle que está caro. | Desde arriba. La cámara sube lento mientras duerme. |
| 6 | 20.9 | Escampa. Pero es fin de mes. Mejor esperar la quincena. | La última moneda rueda hasta la cámara: transición. |
| 7 | 23.8 | Llega la quincena, y piensa que primero necesita un aviso más grande. | La brocha cruza la pantalla y limpia la escena anterior. |
| 8 | 27.4 | ¿Y si le regatean? ¿Y si pasa la familia y no ve a nadie? | Imaginación: color apagado, la gente pasa borrosa sin mirar. |
| 9 | 31.5 | Así que se da una semana más. Y otra. Al carro le cae polvo, se le bajan las llantas, | Time-lapse: en cada pasada de la cámara hay más polvo. |
| 10 | 37.1 | y los nuevos que compra los va arrumando. Uno encima del otro. | Los carros caen apilándose y tapan la salida. |
| 11 | 40.6 | Hasta que una mañana busca la salida... y no la encuentra. | Cámara en mano girando con él entre las paredes. |
| 12 | 43.8 | Con sus propios carros construyó su cárcel. | Sale disparada hacia arriba. Es la toma para la portada. |
| 13 | 46.0 | Afuera oye risas. Es el concesionario de enfrente. Sus carros no son mejores. Solo están afuera. | Mira por una grieta; la cámara la atraviesa hacia la calle. |
| 14 | 50.7 | Abre un hueco, saca la mano y siente algo frío en la palma. Está lloviendo. Otra vez. | Macro de la gota. Silencio antes de "Otra vez". |
| 15 | 55.7 | Si le preguntaras por qué no abrió, tendría una explicación para cada día. Esa es la cárcel del dueño de negocio: no tiene guardias, las paredes las pones tú. | Mira a cámara. En "Esa es la cárcel" corta a la toma 12 y vuelve. |
| 16 | 64.3 | Primero el logo. Después una mejor cámara. Después, cuando tengas tiempo. Parpadeas y ya es diciembre otra vez. | Pasa a PRIMERA PERSONA. Parpadeo negro y aparece diciembre. |
| 17 | 69.6 | Probablemente tu producto no es el problema. Probablemente es el mejor. Solo que nadie lo ha visto. Tu carro ya está listo. | Primera persona: la mano agarra la lona y la quita. La luz crece. |
| 18 | 76.0 | Pero cada vez que puedes mostrarlo, miras la calle y vuelves a ponerle la lona. Y así se te va la vida, esperando a que escampe. | Final quieto 1,5 s después de la última palabra. |

Board visual: `board.pdf`. Portada sugerida: toma 12.

Regenerar: `python3 gen.py` (kie.ai) → `python3 recortar.py` → `python3 board.py`.
Los logos y letreros sueltos de las tomas 1, 3, 4, 13 y 16 se borraron a mano; si se rehacen las hojas, revisarlos otra vez.

## Video (v3: voz corregida; subtítulos Inter Bold, una línea, minúsculas)

`entregas/23-carcel-del-dueno-v3.mp4` · 1:30 · portada `entregas/23-carcel-del-dueno-portada-v2.jpg`.

- Voz: clon de Jhei (`python3 voz.py`). Para usar una grabación real: reemplazar `voz/voz.mp3`, transcribir a 1.07x a `voz/words.json` y correr `montar.py`.
- Animadas con IA: tomas 1, 3, 10, 12 y 17 (`python3 anim.py`, ~20,5 créditos de kie.ai por toma). La 17 salió al revés (tapa el carro) y se reproduce invertida.
- Las demás: movimiento 2.5D con mapas de profundidad (`depth.py`) más lluvia, polvo, gota, brochazo y parpadeo.
- Montaje y mezcla: `python3 montar.py` (usa `../../plantillas/evidencia/public/sfx`). Música: la de Suno del reel 20.
