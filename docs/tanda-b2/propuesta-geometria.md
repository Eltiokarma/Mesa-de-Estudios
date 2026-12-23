# Tanda B2 · Geometría: «Geometría analítica» (`geometria.geometria-analitica`)

Escrita el 23 dic 2026 (método delegado). Unidad modelo: `algebra.funciones`. La unidad vecina, `trigonometria.recta-en-el-plano`, repite distancia, división y pendiente; el reparto va más abajo. De `algebra.funciones` se toma lo que el alumno ya vio: la parábola como gráfica de y = ax² + bx + c y su vértice. Aquí se define por el foco y la directriz.

## Las seis ideas (mismos `id`)

| `id` | Título | La idea en una frase | Escena que la abre |
|---|---|---|---|
| `distancia-y-division` | Distancia y reparto de un segmento | Los dos avances dan la distancia por Pitágoras, y P está a una fracción de esos avances, contada desde A | Una lancha del muelle a la isla |
| `pendiente-y-recta` | Pendiente y ecuación de la recta | Lo que cambia y entre lo que cambia x; con la recta vertical no hay pendiente | Una rampa de 1 en 12 |
| `distancia-punto-recta` | Distancia de punto a recta | La más corta es la perpendicular; se reemplaza el punto y se divide entre √(A² + B²) | Una casa y una tubería |
| `circunferencia` | Ecuación de la circunferencia | Pitágoras desde el centro; si no se ven centro y radio, se completan cuadrados | Una cabra atada |
| `parabola` | La parábola y su foco | Igual distancia al foco que a la directriz; el número de la ecuación es 4p | Un plato de antena |
| `elipse` | La elipse y sus dos focos | Las distancias a los focos suman 2a, y c² = a² − b² | La cuerda del jardinero |

## Letras

A y B extremos del segmento, P el punto que divide o que se mueve, M punto medio, Q otro punto; Δx y Δy avances; d distancia; t fracción del camino; m pendiente; n un número que falta (nunca parte de una razón). En Ax + By + C = 0, A, B y C son números, y el Lee de la idea 3 lo avisa. C es el centro y r el radio; (h; k), centro o vértice; p va del vértice al foco; a, b, c y e son de la elipse. Para la circunferencia desarrollada no se usan D, E y F, porque F es el foco.

## Colores (uno por magnitud)

Lo que va a lo ancho (x, Δx, h) y los focos, naranja; lo que va a lo alto (y, Δy, k) y la directriz, turquesa; las distancias y lo pedido, violeta. Rectas y curvas, en tinta. Ni carmín ni verde.

## Mapa de misión y predicción

| Idea | Misión | Predicción (sin cambios) | Qué se guarda en el juego |
|---|---|---|---|
| 1 | Poner la boya en AP : PB = 1 : 3 | El punto que divide en 1 : 2 | La razón 1 : 2 no sale (el camino tiene 8 tramos) |
| 2 | Que baje 1 por cada 2 que avanza | La recta por (2; 1) y (2; 5) | La vertical avisa, sin decir su pendiente |
| 3 | La manguera más corta | De (0; −2) a 3x + 4y − 12 = 0 | La fórmula |
| 4 | Armar (x + 2)² + (y − 1)² = 9 | Centro y radio de x² + y² − 4x + 6y − 3 = 0 | La ecuación desarrollada |
| 5 | P a 5 del foco | El foco de x² = 8y | p = 2 (hay 0,5, 1 y 1,5) |
| 6 | Dos tramos iguales | Los focos de x²/25 + y²/9 = 1 | c = 4 (hay 1, 2 y 3) |

Las seis predicciones conservan pregunta, ids y correcta: `nucleo/avance.js` no se tocó.

## «Ahora tú» y «Así se resuelve» (cuatro tipos por idea)

1. Distancia · punto que divide · el otro extremo · hallar la razón.
2. Pendiente · ecuación por dos puntos · corte con un eje · la coordenada que falta, o la recta vertical.
3. Distancia directa · radio de la tangente · entre paralelas · recta despejada, o paralela a un eje.
4. Escribir la ecuación · centro y radio desde la desarrollada · distancia mayor o menor a la curva · el número suelto.
5. Foco o directriz con signos · vértice fuera del origen · un plato o un arco · distancia al foco.
6. Focos · excentricidad · distancias a un foco o perímetro · altura de media elipse.

En las figuras donde lo pedido se podría medir, no hay cuadrícula y los datos dicen «El dibujo no está a escala».

## Reparto con «recta-en-el-plano» (para quien la rehaga)

| | Aquí | Allá |
|---|---|---|
| División | Fracción del camino: P = A + t · (B − A), con t = AP/AB | Los pesos cruzados, el baricentro y el área por coordenadas |
| Razón | Siempre AP : PB, desde A, con números; no se usa m : n | El mismo orden. Si hace falta la fórmula con letras, avisar que esa m no es la pendiente |
| Pendiente | Cociente de avances; la vertical «no está definida», nunca 0 ni infinito | La inclinación θ y m = tan θ; con la misma frase para la vertical |
| Recta | Punto y pendiente, y Ax + By + C = 0; no se usa y = mx + b | Las formas de la recta. Álgebra ya usa y = mx + n: conviene n |
| Dos rectas | Solo la distancia entre paralelas | Paralelas, perpendiculares y el ángulo entre rectas |
| Punto a recta | Completa, con tangente y paralelas | Solo repaso, o un caso con trigonometría |
| Objetos | Lancha, rampa, tubería, vereda, pista, bus | Mapa cuadriculado, paraderos de Juliaca, cerro, recibo de luz, rieles |

Notación común: (x; y) con punto y coma, coma decimal, Δx = llegada menos partida, m para la pendiente.

## Práctica nueva: `plantillas/geometria-analitica-practica`

Tres tipos por idea, uno por nivel, que preguntan otra cosa que «Ahora tú» (recorrer una fracción, puntos alineados, triángulo con los ejes, área con altura, tangente, profundidad del plato, distancia entre focos), y ocho problemas de papel. `geometria-analitica`, `conicas` y `geo-analitica` pasan a «Más mesas del tema» en esta unidad (`rehacer`). Sus papeles dicen ahora de qué unidad es cada problema y traen datos.

## «En el mundo»: fuentes abiertas el 23 dic 2026

| Idea | Dato | URL | Frase textual | ¿Abierta? |
|---|---|---|---|---|
| 1 | El mapa se agranda alrededor del punto medio de los dedos | https://developer.android.com/reference/android/view/ScaleGestureDetector (y su código en github.com/aosp-mirror/platform_frameworks_base) | «the focal point is between each of the pointers forming the gesture» · `focusX = sumX / div` | Sí |
| 2 | Pendiente mínima de 0,5 % para que el agua corra | https://portal.mtc.gob.pe/transportes/caminos/normas_carreteras/documentos/manuales/Manual.de.Carreteras.DG-2018.pdf (303.03.01) | «Es conveniente proveer una pendiente mínima del orden de 0.5%, a fin de asegurar en todo punto de la calzada un drenaje de las aguas superficiales» | Sí |
| 3 | Faja de 25 m para 220 kV | https://cdn.www.gob.pe/uploads/document/file/95751/RM_214_2011_DM.pdf (tabla 219) | «Anchos mínimos de fajas de servidumbres»: 220 kV, 25 m; «ubicada centralmente en dicha faja» | Sí |
| 4 | Media luna de 9,15 m desde el punto penal | https://www.theifab.com/laws/latest/the-field-of-play/ | «An arc of a circle with a radius of 9.15 m (10 yds) from the centre of each penalty mark is drawn outside the penalty area» | Sí |
| 5 | Antena de 32 m en Sicaya, a 3370 m | https://astronomia.unam.mx/journals/rmxac/article/view/2017rmxac..49...59i | «the whole communications station with a 32-meters parabolic antenna was donated to the Geophysical Institute of Peru» | Sí |
| 6 | Reflector del HM-3: a = 138 mm, c = 114 mm | https://pmc.ncbi.nlm.nih.gov/articles/PMC1994997 | «semi-major axis a=138 mm, a semi-minor axis b=77.5 mm, and half-focal length c=114 mm» | Sí |

Cuentas propias: 12,5 m es la mitad de la faja; 5,5 m es 16,5 menos 11; 228 mm es 2c. El plato de 8 m de la pregunta 5 es inventado, y el texto dice «otro plato». El artículo de la idea 5 da el diámetro, pero no la fecha de la entrega; por eso no se pone.

## Laboratorio

Las cuatro mesas siguen con sus ids, controles, rangos y retos: `lugares-3d`, `reparto-libre`, `recta-y-punto` y `elipse-libre`. En las tres planas cambiaron los colores, para seguir los de la unidad, y los rótulos «partes de AP» y «partes de PB».

## Decisiones tomadas (Gerson revisa después)

1. **La división se enseña como fracción del camino**, no con la fórmula de pesos cruzados: ahí se cometen los errores de orden. La fórmula queda para la unidad de trigonometría.
2. **La pendiente de una recta vertical «no está definida».** Algunos libros dicen «infinita»; no se usa.
3. **La recta tangente aparece solo como distancia igual al radio.** La ecuación de la tangente queda fuera.
4. **La hipérbola no entra**: el catálogo no la pide en esta unidad y está en «Cónicas». Su término salió del glosario.
5. **«Lado recto» no se define en el glosario**: aparece como una cuerda por el foco en un ejemplo.
6. **Seis dibujos de prueba** (lancha, rampa, tubería, cabra, antena y jardín) en `nucleo/kit/piezas/geo-lugar.js`, marcados con `data-prueba`. Decide cuáles se reemplazan.
7. **Tres mesas viejas a «Más mesas del tema»** en esta unidad; en las otras unidades siguen igual.
8. **La mesa 3D conserva sus colores**: la distancia va ahí en carmín y en el resto de la unidad en violeta. No se tocó por el encargo de conservarla; igualarla es un cambio chico.
9. **«cuerda», «vértice» y «altura» no se marcan con el glosario del curso** (`glosarioSin`): aquí la cuerda es una soga, el vértice es el de la parábola y la altura puede ser la de un arco.
