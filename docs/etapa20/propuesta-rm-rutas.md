# Propuesta de ideas: «Rutas y visualización espacial» (`razonamiento-matematico.rutas-y-visualizacion-espacial`)

23 dic 2026 · Etapa 20 del plan de calidad, rama «Figuras y espacio» de razonamiento matemático · encargo con criterio
delegado (`docs/metodo/unidad/etapa-delegada.md`, con `lecciones-e10-e11.md` y `redaccion-delegada.md`). Gerson delegó el
criterio: la propuesta ya está aplicada en la unidad y él la revisa después. **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, lecciones-e10-e11, redaccion-delegada),
las decisiones de `docs/etapa2/` a `docs/etapa5/`, la propuesta de la etapa 18 (Trazos y perímetros, con medida) y su
unidad terminada (mapa, idea 1 en código, glosario y pieza `rm-trazos`), la teoría de antes (v0.3.0: tres ideas sin
Lee, sin misión, sin ejemplos ni Datos, y cinco mesas, tres de ellas 3D), su ficha, sus ocho plantillas, el ítem rm-15
de la reserva de la prueba, las 54 preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`) y la
investigación de ChatGPT (`docs/investigacion/etapa21/razonamiento-matematico.rutas-y-visualizacion-espacial.md`, por
verificar). Vecinas revisadas para no repetir: Trazos y perímetros (recorridos de un solo trazo y mínimos), Elementos
recreativos (dados: caras opuestas, lo que se ve, el dado que rueda) y, en Geometría, Razonamiento con figuras (cubos
ocultos por pisos y el cubo pintado).

## Qué se pregunta en San Marcos (2019-I a 2027-I, 54 preguntas)

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Rutas en cuadrícula o red con sentidos fijos (derecha y arriba, flechas, diagonales), sumando por esquina | 15 | 1 |
| Rutas con paso obligado, por tramos que se multiplican; rutas sin repetir punto en redes de dos tramos | 9 | 2 |
| Rutas en estructuras de alambre en el espacio (cajas, pirámides) con sentidos permitidos | 4 (dentro de las anteriores) | 3 |
| Maneras de leer una palabra o un número en un arreglo de letras | 14 | 4 |
| Vistas de un sólido: elegir una vista, sólido de volumen máximo compatible con tres vistas | 11 | 5 |
| Caras de un cubo, completar un cubo con cubitos | 2 | 5 y 6 |
| Camino mínimo sobre la superficie de un cilindro (se desarrolla) | 4 | fuera (decisión 5) |

Las trampas que anota el banco: sumar las rutas de los tramos en vez de multiplicarlas (5 veces), olvidar el aporte de
una diagonal, contar dos veces las lecturas simétricas de un palíndromo, olvidar las caras ocultas de las vistas y
enumerar sin sistema.

## 0. Diagnóstico de la teoría de antes

Tres ideas (`rutas-en-el-plano`, `rutas-en-el-espacio`, `vistas`) sobre `rm-tablero` y `rm-plano`: sin objeto
reconocible en la primera pantalla (una tabla de números y un cubo de alambre sin hormiga), sin Lee, misión, leyenda,
Así se resuelve, Datos ni ejemplos; la regla de la idea 1 daba la fórmula de factoriales, que el alumno no ha visto
(se enseña en Aritmética); la de la idea 2, permutaciones con repetición; glosario sin `simple` ni tres ejemplos; la
vista de lado en verde, junto al naranja. Faltaban la lectura de palabras (14 de 54 preguntas), el paso obligado y los
desarrollos del cubo. Las tres mesas 3D («El taller de los cubos», «La pila que gira» y «La caja que gira») se conservan
tal cual, con su id, su orden (las tres primeras) y su pieza; las dos mesas planas también, con sus ids.

## 1. Las ideas, en orden

**Seis.** Hilo: **mirar la figura antes de contar** (pedido de Karma: entrenar la «visión»). En las rutas, mirar es ver
de qué esquinas se llega a cada esquina y escribir el número ahí mismo; en el espacio, ver los tres caminos que llegan a
un vértice y los cubitos que ninguna vista muestra; en el desarrollo, ver qué cuadro cae frente a cuál al plegar.

1. `rutas-en-el-plano` «Sumar las rutas que llegan» (conserva el id) · el plano de cuadras del barrio de Rosa, de su
   casa al colegio, solo al este o al norte · misión: que al colegio lleguen exactamente 10 rutas · Predice: la esquina
   del centro en obras, 3 × 3 cuadras → 8 rutas (20, 19, 12). Errores: RMT-RUT-1 a 6.
2. `paso-obligado` «Pasar por un punto obligado» (nueva) · el mapa de caminos de un pueblo a otro pasando por la feria
   · misión: 12 rutas de punta a punta · Predice: cuadrícula de 4 × 2 cuadras con una esquina obligada → 9 rutas (6,
   15, 3). Errores: RMT-RUT-7 a 10.
3. `rutas-en-el-espacio` «Rutas por las aristas» (conserva el id) · una caja de alambre con una hormiga que va de A a la
   esquina opuesta B, siempre acercándose · misión: que a B lleguen 20 rutas · Predice: la caja de 2 × 1 × 2 → 30 rutas
   (6, 12, 5). Errores: RMT-RUT-11 a 14.
4. `lectura-de-palabras` «Leer una palabra en el arreglo» (nueva) · un cartel de letras en triángulo del periódico mural
   · misión: una palabra que se lea de exactamente 8 maneras · Predice: «RADAR» en rombo, empezando en la R de arriba →
   6 maneras (16, 12, 3). Errores: RMT-RUT-15 a 18.
5. `vistas` «Lo que dicen las vistas» (conserva el id) · una pila de cajas iguales en una bodega, con su planta y sus
   vistas · misión: la pila con menos cajas que deja las mismas vistas · Predice: el máximo con frente 2, 3, 1 y lado 3,
   2, 1 → 14 (6, 12, 27). Errores: RMT-RUT-19 a 21 y RME5.
6. `desarrollos` «Plegar un desarrollo» (nueva) · una caja de cartón desarmada sobre la mesa, con una letra en cada cara
   · misión: que la cara elegida y su opuesta queden en la misma fila del cartón · Predice: cuatro cuadros en fila con
   uno debajo del segundo y otro debajo del tercero → no arma un cubo: E y F caen las dos en la cara de adelante (Sí, tiene seis
   cuadros; No, cuatro en fila nunca cierran; Sí, los de abajo son las tapas). Errores: RMT-RUT-22 a 25 y RME30.

Orden: el conteo por esquinas (1) es la herramienta de 2, 3 y 4; 2 suma el principio de multiplicación; 3 lleva la suma
al espacio y prepara la mirada en 3D de 5 y 6; 4 vuelve al plano con otro objeto (es la pregunta más frecuente después
de las rutas). 5 y 6 son la visión de sólidos. Da por sabido sumar y multiplicar; pide Traslados y puntos cardinales
(este y norte), como antes.

## 2 a 6. Objeto, letras y colores

- Pieza nueva `nucleo/kit/piezas/rm-rutas.js` (dibujo de prueba, `data-prueba`): el plano de cuadras (manzanas con
  techos, calles, esquinas con su número, esquina en obras, esquina obligada, casa y colegio), el mapa de caminos entre
  pueblos, la caja de alambre en perspectiva con la hormiga, el cartel de letras, la pila de cajas en perspectiva con sus
  vistas al lado y el desarrollo del cubo (plano, a medio plegar y cerrado, proyectado del pliegue de
  `nucleo/espacial3d.js`). Los números van en círculos y una prueba mide que nada se sale ni se encima.
- Letras (`letras`): m (cuadras al este, a la derecha), n (cuadras al norte, hacia arriba), a, b, c (ancho, fondo y alto
  de la caja, en cubitos), A (la salida), B (la llegada), P (el punto obligado), k (letras de la palabra). Lo demás va en
  palabras.
- Colores, uno fijo por papel (molde §5b): **naranja** las rutas que llegan (los números de las esquinas de entrada, el
  tramo hasta P) y la vista de frente; **turquesa** las rutas que salen de P y la vista de lado; **violeta** lo pedido ya
  hallado (el número de la llegada, el total, el máximo); **carmín** lo cerrado (la esquina en obras, la calle cortada,
  dos caras que chocan), siempre con ✗ o con su palabra; **tinta** los demás números, la planta y los nombres. En el
  desarrollo, como en la mesa del taller: la cara elegida naranja, su opuesta turquesa, el choque carmín. Sin verde (la
  vista de lado pasa de verde a turquesa: verde y naranja no se distinguen en protanopía).

## 7. Práctica

- Teoría: «Así se resuelve» y «Ahora tú» con tipos por idea (semilla % número de tipos) que llegan a examen: diagonales,
  calles cortadas, dos puntos obligados, rutas que evitan un punto, cajas con un vértice cerrado, rombos y cuadrículas
  de letras, mínimo y máximo con dos vistas, cubitos que no se ven de frente, la cara de la derecha de un cubo armado.
  15 ejemplos por idea (los de nivel 3 con alternativas A a E, letra repartida). Todo número sale del motor de la unidad
  (tabla de rutas por esquina, recorrido de rutas por fuerza bruta en la prueba, plegado de `espacial3d.js`) y cada
  ejemplo trae su `espera`; la prueba de la unidad rehace cada conteo por fuerza bruta (lista de caminos, todas las
  pilas de alturas, el cubo que rueda sobre el desarrollo).
- Práctica nueva `plantillas/rm-rutas-ideas/` (tipos por idea, `TIPOS_POR_IDEA`), con su motor dentro del generador.
  Casos verificados aparte en Python por fuerza bruta. Las ocho plantillas viejas pasan a «Más mesas del tema»
  (`rehacer` con esta unidad) y cada problema de su papel dice de qué unidad es.
- Tipos por idea (teoría y práctica): plano, obra y corte; pueblos, obligado y evita; caja, pegamento y rota; triángulo,
  rombo y final; máximo, mínimo y ocultos; opuesta, cierra y trío (tres letras que se ven juntas en una esquina).
- Prueba del curso: dos ítems a la reserva, `rv-01` (leer una palabra en un rombo de letras) y `rv-02` (el máximo de
  cubitos con dos vistas). El paso obligado ya está en rm-15.

## 8. «En el mundo»

Ninguno en esta etapa (decisión 6).

## 10. Investigación de ChatGPT: qué se usó y qué no

- **Usado:** la Predice del desarrollo que no cierra (cuatro en fila, uno encima del segundo y otro del tercero), la de
  las dos siluetas que no fijan la pila (aquí, como máximo), los errores D-OP (sumar etapas que se combinan), D-LISTA
  (enumerar sin sistema) y D-ORDEN (Batanero, Navarro-Pelayo y Godino, 1997, por cotejar) y los H-SEIS, H-OPUESTAS,
  H-GIRO, H-OCULTO y H-SILUETA como hipótesis.
- **No usado:** la idea de orientación con la combi (es de Traslados y puntos cardinales), la de cubrir todos los tramos
  (es de Trazos y perímetros), la del cubo que gira y rueda (es de Elementos recreativos, con el dado) y el contar cubos
  por pisos y el cubo pintado (Razonamiento con figuras, en Geometría). Los datos de Serpost y del Metro de Lima no se
  usan: no hay red para cotejarlos y no hacen falta.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, tres nuevas:** `paso-obligado` (la trampa más anotada del banco), `lectura-de-palabras` (14 de 54
   preguntas) y `desarrollos` (pedido de Karma: plegar un desarrollo). Descartado: el paso obligado dentro de la idea 1
   (la idea quedaba con dos reglas y la trampa más frecuente sin su Predice) y siete ideas con `septimaIdea`.
2. **Sin factoriales ni combinaciones.** Todo conteo se hace escribiendo en cada esquina la suma de las de entrada (el
   triángulo de Pascal sin nombrarlo). Así sirve también con esquinas cerradas, diagonales y arreglos de letras, que es
   lo que pregunta San Marcos. Salen del glosario «factorial» y «permutación con repetición» (los define Aritmética).
   Descartado: la fórmula de antes, que pedía una unidad de otro curso.
3. **Los cubitos ocultos van como «lo que ninguna vista ve»** (idea 5: el máximo, el mínimo y los cubitos que no se ven
   de frente), no como conteo por pisos (ya está en Geometría). El cubo pintado y los dados quedan en sus unidades.
4. **«Ver un sólido desde otra cara»** entra en dos lugares: la vista de atrás o de la izquierda de una pila (idea 5) y
   la cara de la derecha de un cubo armado desde su desarrollo (idea 6).
5. **El camino mínimo sobre un cilindro queda fuera** (4 de 54): pide Pitágoras, que la unidad no da, y lo trabaja la
   mesa del taller (la hormiga que abre la tapa). Se anota para Trazos o para una unidad de Geometría.
6. **Sin «En el mundo»:** no hay red para cotejar un hecho en su fuente primaria y la regla de la casa es no publicar
   uno de memoria.
7. **Avance:** las tres ideas que conservan su id cambian su Predice (otro objeto u otras opciones) y la unidad suma tres
   ideas: bloque propio en `REHECHAS_E6` (`prediccionRVE`, `estudiadaRVE`), con su prueba. Ninguna mesa sale del
   laboratorio. Los juegos de las tres ideas viejas cambiaron de controles: bloque propio en `JUEGOS_CAMBIADOS` (el
   plano llega a 4 × 3 y suma la ruta k; la caja pasa a ancho a y ruta k; las pilas 1 a 4 pasan a sus letras A, E, B, D).
8. **El laboratorio:** las tres mesas 3D quedan primeras e intactas; «Dos cruces cerrados» y «Arma la pila» siguen con
   sus ids, con la vista de lado en turquesa (antes verde). Las ideas nuevas sin mesa aportan su juego.
9. **Glosario (16 términos):** sale «factorial» y «permutación con repetición»; «palíndromo» y «plegar» se definen sin
   nombrarse a sí mismos. En la planta del laboratorio y de la idea 5, cada casilla puede llevar su color (naranja lo
   que limita el frente, turquesa lo que limita el lado), como en la mesa del taller.
