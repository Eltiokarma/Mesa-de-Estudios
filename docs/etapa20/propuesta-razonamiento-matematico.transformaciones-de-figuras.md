# Propuesta de ideas: «Movimiento y comparación de figuras» (`razonamiento-matematico.transformaciones-de-figuras`)

23 dic 2026 · Etapa 20, parte 2 (cuenta A) · encargo con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones
de `lecciones-e10-e11.md` y del encargo de la sesión). Gerson delegó el criterio: la propuesta ya está aplicada en la unidad y
él la revisa después. **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e, 4f), `docs/metodo/unidad/`
(LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, lecciones-e10-e11), la propuesta y la unidad modelo de la rama
(Trazos de figuras y perímetros, etapa 18), la teoría de antes (v0.2.0, cuatro ideas, cuatro mesas), su ficha, sus seis
plantillas, el ítem rm-17 de la reserva, las 41 preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`) y la
investigación de ChatGPT (`docs/investigacion/etapa19/razonamiento-matematico.transformaciones-de-figuras.md`, por verificar).

## Qué se pregunta en San Marcos (2019-I a 2027-I, 41 preguntas)

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Simetría con coordenadas: reflejar en un eje, simétrico respecto del origen o de un punto, dos reflexiones seguidas; la trampa es cambiar el signo de la coordenada equivocada | 10 | 3 |
| Giro de láminas (giros de más de una vuelta que se reducen) y giro de 90° en el plano cartesiano | 8 | 2 |
| Rodamiento: lo que recorre el centro de un disco por un camino con esquinas o escalones; vueltas | 8 | 5 |
| Región que barre una figura al girar sobre un vértice; recorrido de un vértice al volcar | 5 | 6 |
| Semejanza: armar la mayor figura semejante con fichas, maqueta a escala, cuadrados por puntos medios | 6 | 4 |
| Papel doblado, áreas compuestas y por traslado de regiones | 4 | fuera (mesas y Trazos) |

La traslación pura no sale sola en el banco, pero es la base de las otras (el «paso» que se suma) y de la congruencia.

## 0. Diagnóstico de la teoría de antes

Cuatro ideas sobre `rm-plano` sin objeto en la primera pantalla, sin misión, leyenda, Lee, «Así se resuelve», Datos ni
ejemplos; figuras de cuadritos fijos (no salían de coordenadas); sin el plano cartesiano, que es la mitad del banco; la
Predice del reflejo la respondían dos mesas del laboratorio («ningún giro alcanza») y la de la moneda alrededor de otra
igual, la mesa `moneda-y-disco` («Dos vueltas, no una»).

## 1. Las ideas, en orden

**Seis.** Hilo: **cada figura movida sale de las coordenadas de la original** (se sigue un vértice, no el parecido).

1. `mover-sin-deformar` «Trasladar sin girar» (conserva el id) · una escuadra de carpintero sobre la mesa cuadriculada del
   taller · misión: llevarla a su silueta punteada · Predice: la esquina marcada pasó de (1, 1) a (4, 3); ¿dónde queda la
   punta que estaba en (1, 4)? → (4, 6) ((4, 3), (4, 4), (5, 7)).
2. `girar-alrededor` «Girar alrededor de un punto» (nueva) · una lámina transparente sujeta con un chinche · misión: girarla
   hasta que la estrella caiga en su casillero · Predice: A(4, 1) gira 90° antihorario alrededor del origen → (−1, 4)
   ((1, −4), (−4, −1), (−4, 1)).
3. `reflejar-en-eje` «Reflejar en un espejo» (nueva) · un espejo de pie sobre la mesa y una tarjeta · misión: poner el
   espejo donde el reflejo cae en la silueta · Predice: A(5, 2) en el espejo x = 3 → (1, 2) ((−5, 2), (5, −2), (3, 2)).
4. `semejanza` «Ampliar: lados por k» (conserva el id) · una foto de 3 × 2 cm y su ampliación desde una esquina · misión:
   que el ancho de la copia mida 7,5 cm · Predice: con k = 3, ¿cuántas fotos como la original caben sobre la copia? → 9
   (3, 6, 27).
5. `rodamiento` «El camino del centro» (conserva el id) · una moneda que rueda pegada a una caja · misión: un camino donde
   el centro recorre menos que la pista · Predice: moneda de 1 cm alrededor de un cuadrado de 6 cm → 24 + 2π cm (24 cm,
   32 cm, 24 + 8π cm).
6. `area-barrida` «Lo que barre un giro» (conserva el id) · una caja parada que se tumba sobre una esquina · misión:
   tumbarla hasta que quede apoyada en su otro lado · Predice: caja de 20 × 15 cm, la esquina más lejana → 12,5π cm (10π,
   25π, 50π).

Orden: 1 → 3 son los movimientos rígidos (cada uno usa el «paso» o el giro de la anterior; la simetría central de la 3 es
el giro de 180° de la 2); la 4 cambia el tamaño; la 5 usa la traslación (lados) y el giro (esquinas); la 6, el giro con el
arco. Lo que da por sabido: Trazos de figuras y perímetros (perímetro, radio, π, circunferencia).

## 2 a 6. Objeto, letras y colores

- Pieza nueva `nucleo/kit/piezas/rm-movimientos.js` (dibujo de prueba, `data-prueba`): plano con y hacia arriba, cuadrícula
  y ejes numerados, figuras dadas por sus vértices (la imagen la calcula la unidad), la mesa del taller, la lámina con su
  chinche, el espejo de pie, la foto, la moneda con su caja y la caja que se tumba. Colocador de rótulos como en `rm-trazos`.
- Letras (`letras`): x, y (coordenadas), u, v (el paso), O (el punto fijo: origen, chinche, centro de la ampliación,
  esquina de apoyo), θ (ángulo de giro), c (la recta x = c o y = c), k (factor de escala), S (área), P (perímetro),
  r (radio de la rueda o distancia al punto fijo), n (vueltas), a y b (lados). Los vértices se nombran A, B, C… y su
  imagen con prima.
- Colores (uno por papel, molde §5b; las mesas del laboratorio ya pintan así la original y la imagen): **turquesa** la
  figura original y sus datos (sus coordenadas, S, P, r); **naranja** la imagen y lo que deja el movimiento (A′, la copia, el
  camino del centro, el arco, la región barrida); **carmín** el movimiento (el paso (u, v), θ, el espejo x = c, k);
  **violeta** lo pedido ya hallado, nunca en una figura antes de responder; **tinta** ejes, cuadrícula, nombres, a, b y n.
  Sin verde.

## 7. Práctica

- Teoría: «Así se resuelve» y «Ahora tú» por tipos en cada idea; 15 ejemplos por idea (5 de nivel 3 con alternativas A–E,
  una letra por ejemplo, alternativas que se distinguen a simple vista). Todo número sale del motor de la unidad (`_motor`:
  trasladar, girar, reflejar, ampliar, camino del centro, arco y región) y cada ejemplo trae su `espera`.
- Práctica nueva `plantillas/rm-movimientos-ideas/` (`TIPOS_POR_IDEA`), con su propio motor (la práctica solo carga el
  generador); casos verificados aparte en Python. Las seis plantillas viejas pasan a «Más mesas del tema» (`rehacer`).
- La práctica nueva es solo de texto (sin figura): los 18 tipos se entienden con las coordenadas y las medidas del
  enunciado. Las figuras quedan en la teoría y en las seis mesas de «Más mesas del tema».
- 24 dic (Karma, Mesa de revisión): los seis tipos de giro y reflejo traen figura (`escena` con la pieza `rm-movimientos`: A, centro o espejo, nunca A′); `rm-movimientos-ideas` pasa a 0.2.0.
- Banco de la prueba del curso: dos pares a la reserva (`tf-01`, vueltas de un engranaje por fuera; `tf-02`, perímetro
  desde la razón de áreas), con su verificador sin motor en `catalogo/pruebas/verificar.js` y seis códigos `TF-…` en el
  diccionario de errores.

## 8. «En el mundo»

4. Galileo y la ley del cuadrado y el cubo (*Dos nuevas ciencias*, 1638): al agrandar un animal, su peso crece más rápido
que la sección de sus huesos. 5. La pregunta del SAT de 1982 sobre una moneda que rueda alrededor de otra tres veces mayor:
ninguna alternativa era correcta. Las demás ideas quedan sin «En el mundo».

## 10. Investigación de ChatGPT: qué se usó y qué no

- **Usado:** los códigos M-TAM a M-PER (M-TAM, M-DIR, M-MEZ, M-TRA, M-EJE, M-FIJO y M-ANG documentados; los demás
  hipótesis), las Predice de la traslación (la otra esquina) y del giro de dos marcas (pasada a coordenadas), la regla de
  la reflexión con x = c y las tablas de giro alrededor del origen.
- **No usado:** las series y analogías de figuras (las cubre Razonamiento inductivo) y las vistas de una caja (Rutas y
  visualización espacial).

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con dos nuevas** (`girar-alrededor`, `reflejar-en-eje`): el plano cartesiano es la mitad del banco de San
   Marcos. Descartado: dejar giro y reflejo en una sola idea (dos reglas, y la trampa de la coordenada equivocada sin su
   Predice).
2. **Ids conservados con otra Predice:** `mover-sin-deformar`, `semejanza`, `rodamiento` y `area-barrida`. Bloque propio en
   `REHECHAS_E6` de `nucleo/avance.js` (`prediccionTDF`, `estudiadaTDF`) y filas en `JUEGOS_CAMBIADOS` (los cuatro juegos
   cambian de controles), con sus pruebas.
3. **El paso (u, v) va entero en carmín**, como un solo objeto (el vector del movimiento). Se separan por su letra y por
   su lugar en el par. Descartado: verde para v (va junto al naranja de la imagen).
4. **El laboratorio no se toca:** las cuatro mesas siguen con sus ids, su orden y su código; solo cambia a qué ideas
   pertenecen (`laboratorioIdeas`). Ninguna Predice nueva la responde una mesa: lo comprueba la prueba de la unidad.
5. **Sin «En el mundo» en las ideas 1, 2, 3 y 6**: no se encontró un hecho cercano con fuente primaria que no adelantara una
   Predice. Galileo y el SAT de 1982 se cotejaron en la web.
6. **La región barrida por un rectángulo** se enseña solo con el giro sobre un vértice (figura + sector de radio la
   diagonal): es lo que pregunta San Marcos y la fórmula vale hasta 270°. Un triángulo sobre su ángulo recto no se usa (su
   borde más lejano no es un solo vértice).
7. **La mesa vieja «El punto fijo y el móvil» escribía «1π»** (un giro de 1/6 de vuelta con L = 6). No se toca su código:
   en la unidad va envuelta (`sinUnoPi`), que cambia «1π» por «π» solo en lo que lee el alumno. Si Gerson prefiere, se
   arregla en la mesa misma cuando se rehaga.
8. **Casos al azar con cuatro opciones siempre:** cuando un punto cae en el origen, dos errores pueden dar el mismo punto.
   El caso se vuelve a sortear (`conMalas`) hasta tener tres incorrectas distintas; la prueba lo exige en 300 semillas.

## 12. Estado al cerrar (23 dic)

- Hecho: las seis ideas con sus momentos y 90 ejemplos; pieza `rm-movimientos` con su prueba (todo dentro del lienzo,
  ningún rótulo encima de otro ni de un trazo, vértices a una sola escala); prueba de la unidad (cada figura transformada
  comprobada vértice por vértice con coseno y seno, los 90 ejemplos y 400 semillas por tipo rehechos aparte, ninguna mesa
  ni juego escribe una respuesta de Predice); avance (`REHECHAS_E6`, `JUEGOS_CAMBIADOS`) con sus pruebas; práctica y
  banco de la prueba; validador con calidad 2 simulada sin hallazgos; ecuaciones a 390 px sin cortes.
- Falta: lector en frío y visto bueno de Gerson; capturas en tema oscuro y pantalla ancha (solo se sacaron en celular
  claro); marcar `calidad: 2` (lo hace la sesión al integrar).
- Al integrar: las listas de claves de `JUEGOS_CAMBIADOS` en `nucleo/juegos-cambiados-e18.test.js`, `-e19.test.js` y
  `-e19b.test.js` llevan esta unidad; la otra unidad de la etapa que agregó su fila (`aritmetica.probabilidades`) tiene que
  sumarse a esas mismas listas.
