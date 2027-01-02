# UGC · El Mapa de la Visibilidad · dueña de panadería (9:16, ~20 s)

Modelo: Muse Video 2.0 en kie.ai (720p con voz, 6 créditos por segundo). Referencia de la actriz: `ref/panadera.jpg` (persona generada con IA).

| Clip | Seg | Escenas | Diálogo |
|---|---|---|---|
| a | 7 | Mira el celular frustrada; suspira | "¿Subiste otro video y no lo vio nadie?" · "Grabas, editas, publicas… y nada." |
| b | 6 | Muestra el celular | "A veces no es tu producto. Es que no se entiende qué vendes." |
| c | 9 | Primer plano de la mano; mira a cámara y señala abajo | "El Mapa de la Visibilidad te dice qué revisar y qué publicar." · "Son nueve dólares. Toca el botón y empieza." |

22 s generados (132 créditos), recortados a ~20 s en la edición. Subtítulos en edición (Inter Bold), no en el modelo.
Sin logos de redes, cifras, estrellas ni testimonios.

Hecho: `python3 ugc.py a`, luego `b c`, y `python3 montar.py` → `entregas/24-ugc-mapa-panaderia-v1.mp4` (20,2 s). Costó 132 créditos.
v3 (actual): en la escena 3 ("no es tu producto") el celular conserva la foto de los panes. La grabación de la página de venta va en el
primer plano "El Mapa de la Visibilidad…", con el desplazamiento sincronizado con el dedo:
`python3 seguir_c.py vista.jpg`, `python3 pantalla.py`, `python3 montar.py` → `entregas/24-ugc-mapa-panaderia-v3.mp4`.
Pendiente opcional: ganchos alternos para pauta.
