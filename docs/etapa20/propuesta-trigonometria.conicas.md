# Propuesta: trigonometria.conicas (etapa 20, 23 dic 2026)

Unidad rehecha en `contenido/teoria/trigonometria/conicas.js` (0.2.0). Sin `calidad: 2`: la marca espera la auditoría.
Se conservan los ids de la unidad, de las cinco ideas de antes y de las cinco mesas del laboratorio, que no se tocaron.
Entra una idea nueva al principio (`lugar-geometrico`). Las cinco ideas de antes cambian de «Predice» y se mudan con su
prueba en `nucleo/avance.js` (`REHECHAS_E6`, `prediccionCON`). El juego de la tangente cambió de control y lleva su regla
en `JUEGOS_CAMBIADOS`. Investigación: `docs/investigacion/etapa21/trigonometria.conicas.md`.

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `lugar-geometrico` (nueva) | Una condición sobre las distancias dibuja una curva; la cuerda tensa da la circunferencia (x − h)² + (y − k)² = r². |
| `lugar-parabola` | Los puntos a igual distancia del foco y de la directriz forman la parábola x² = 4py. |
| `elipse` | Las distancias a los dos focos suman 2a (la cuerda entre dos clavos), y b² = a² − c². |
| `hiperbola` | Las distancias a los dos focos se diferencian en 2a; la rama se pega a sus asíntotas, y c² = a² + b². |
| `recta-tangente` | Se sustituye la recta en la cónica: es tangente si la ecuación de segundo grado tiene Δ = 0. |
| `rotacion-ecuacion-general` | El término xy dice que la cónica está girada; tan 2θ = B/(A − C) lo quita, e I = B² − 4AC dice la clase. |

Cada figura se dibuja desde su ecuación, con la misma escala en x y en y (pieza nueva `nucleo/kit/piezas/trig-conica.js`,
sobre `trig-plano`). Cada curva lleva su ecuación al lado (`ec`), y `conicas.test.js` comprueba que cada punto la cumple.
La pieza agrega objetos dibujados de prueba (`data-prueba`): estaca y tiza, receptor de antena, clavos y lápiz, postes.

## Letras, colores y notación

- Turquesa (c-i) PF, PF₁, x′; naranja (c-o) PD, PF₂, y′; carmín (c-h) c, θ; violeta (c-f) lo que se halla: a, r, p, Δ, I.
- La ecuación general usa G para el término independiente, porque F es el foco. D es también el pie de la perpendicular
  en la directriz (la tabla de letras lo dice).
- El discriminante se escribe Δ y se explica con palabras («el cuadrado del número que acompaña a x, menos 4 por…»):
  no se escribe b² − 4ac, porque b y a son semiejes en la misma unidad.
- Coordenadas con punto y coma: (3; −2). Número y unidad con espacio duro (5 m no se parte en dos renglones).

## Misión y predicción

| idea | misión | «Predice» (la correcta) |
|---|---|---|
| 1 | Poner la tiza en el borde, fuera de la fila y la columna de la estaca | Estaca (3; −2), cuerda 5: (x − 3)² + (y + 2)² = 25 |
| 2 | P con PF = PD fuera del eje y (x = ±3, altura 1,5) | Foco (0; −2), directriz y = 2: x² = −8y |
| 3 | Con c = 3, el lápiz en el punto más cercano a F₁ (PF₁ = 2) | Clavos (0; ±4), cuerda 10: x²/9 + y²/25 = 1 |
| 4 | P donde PF₂ = 1 (a = 4, en el vértice) | Lejos del centro, la rama se pega a una recta por el centro |
| 5 | La regla toca el aro en un solo punto (n = ±6,25, Δ = 0) | y = 2 y y² = 4x: un solo punto, pero la cruza (no es tangente) |
| 6 | Ejes girados 45°: la ecuación queda sin x′y′ | x² + 4xy + y² = 1: una hipérbola (3x′² − y′² = 1) |

Antes de responder, el dibujo no muestra la curva (1, 2, 3), las asíntotas (4), la recta (5) ni la curva girada (6).

## Práctica: plantilla nueva `conicas-practica`

Son 18 tipos, 18 casos calculados por otro camino y papel de 8 problemas: radio desde la general, diámetro, punto más
cercano · foco, ancho de la antena, altura del arco · distancia entre focos, cuerda del jardín, perihelio · foco de la
hipérbola, estaciones de radio, pendiente de la asíntota · cortes con una recta horizontal, regla tangente a un disco,
punto de contacto · I = B² − 4AC, clase, semieje de una elipse girada. Las pruebas recorren cada curva punto por punto,
interpolan el arco por tres puntos y prueban puntos en las ecuaciones, sin las fórmulas del generador. Ninguna repite una
«Predice». «Así se resuelve» y «Ahora tú» tienen tres tipos por idea dentro de la unidad, y no comparten enunciados.

## «En el mundo»: fuentes abiertas el 23 dic 2026

1. Frontera marítima Perú–Chile: Corte Internacional de Justicia, sentencia del 27 de enero de 2014.
2. Telescopio Internacional de Espejo Líquido (Devasthal, India, 2022): Departamento de Ciencia y Tecnología de la India.
   El foco de 8 m de la pregunta es un supuesto, y así lo dice.
3. Perigeo y apogeo de la Luna: NASA, Moon Fact Sheet (NSSDC, 2024).
4. Loran-C: aviso de terminación de la Guardia Costera de EE. UU., Federal Register, 7 de enero de 2010.
5. Lanzamiento de martillo (círculo de 2,135 m y jaula): World Athletics, página de la disciplina. Que el martillo salga
   por la tangente es física; el radio de 2 m de la pregunta es un supuesto.
6. Cometa 3I/ATLAS (descubierto el 1 de julio de 2025, órbita hiperbólica, e ≈ 6,1): NASA, 2025.

Se descartaron por repetir hechos de otras unidades: la curva de carretera (ya está en `geometria.circunferencia`), el
horizonte, el perihelio de la Tierra, la pista de atletismo, los satélites geoestacionarios y el cometa Halley.

## Decisiones tomadas (Gerson revisa después)

1. **Idea nueva al principio: `lugar-geometrico`.** La investigación pide empezar por la condición sobre distancias; la
   circunferencia sale ahí con la cuerda tensa. La recta tangente y la rotación de ejes, que antes faltaban en el papel
   de `plantillas/conicas`, quedan en las ideas 5 y 6 y en la práctica.
2. **El juego de la tangente cambió.** Antes era la recta y = x + k junto a una parábola (control k); ahora es la regla
   y = (3/4)x + n junto al aro x² + y² = 25 (control n, de −8 a 8). La «Predice» usa la parábola para el caso trampa: un
   solo punto común sin tangencia. Lleva su regla en `JUEGOS_CAMBIADOS` y su caso en `nucleo/juegos-cambiados.test.js`.
3. **El juego de la hipérbola conserva sus controles (a y u),** pero u mueve P más despacio (el parámetro es 0,64 · u)
   para que P no salga del dibujo con a = 1. Los valores guardados siguen valiendo.
4. **El laboratorio no se tocó.** Dos cosas para la sesión: (a) la lectura de la mesa `esferas-dandelin` en la hipérbola
   escribe «=» con números redondeados (por ejemplo, «2,6 − 1,89 = 0,72»); el validador con calidad 2 lo marca como
   igualdad falsa, y se arregla con «≈» en esa lectura. (b) Las mesas usan sus colores de antes (PF₂ y PD en verde, p y b
   en naranja), distintos de la teoría.
5. **Glosario:** «secante» y «rama» son locales (en el curso significan la razón trigonométrica y la rama de una función).
   «Mediatriz», «circunferencia» y «asíntota» no se repiten: el curso ya las define con el mismo sentido. Entra
   «equidistante». `plantillas/conicas` suma esta unidad en `"rehacer"`, como ya estaba `geometria.geometria-analitica`.
6. **Los objetos dibujados (estaca, tiza, clavos, lápiz, receptor, postes) son de prueba** y van marcados `data-prueba`;
   Gerson decide cuáles reemplaza (plan de calidad, M4). En la pieza, los números de los ejes ceden el sitio: si uno cae
   sobre un rótulo o un objeto, no se escribe (con prueba). En «Juega» quedan rótulos que se tocan solo en posiciones
   extremas del punto que se arrastra (P sobre un foco o sobre el centro), unas 20 de varios cientos.
