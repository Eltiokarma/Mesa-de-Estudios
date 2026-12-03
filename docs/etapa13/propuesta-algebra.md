# Propuesta de ideas: «Sistemas de ecuaciones» (`algebra.sistemas-de-ecuaciones`)

Etapa 13 del plan de calidad, rama «Ecuaciones e inecuaciones» de Álgebra (después de «Valor absoluto y radicales»,
calidad 2; la sigue «Programación lineal», y la pide «Matrices y determinantes») · método delegado
(`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md`) · 3 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)». No encontré ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), `docs/teoria.md` (4, 4e, 4f, 4h, 4i, 4j, 4k
y §5), las decisiones de `docs/etapa2/` a `docs/etapa5/`, la unidad anterior de la rama (`algebra.valor-absoluto-y-radicales`:
su propuesta `docs/etapa12/propuesta-algebra.md`, su mapa, la idea 1 en código, su prueba propia, su auditoría y el
informe del lector en frío), la vecina `algebra.ecuaciones-lineales-y-cuadraticas` (mapa y la idea `planteo`: el aula de
cómputo, mesas y alumnos, que aquí no se repite), el mapa de `algebra.matrices-y-determinantes` (la siguiente: determinante
como área, inversa, rango), la unidad actual entera (`contenido/teoria/algebra/sistemas-de-ecuaciones.js`, v0.2.0, cinco
ideas), su ficha del catálogo, sus tres plantillas (`traductor-enunciados`, `matrices`, `sistemas-ecuaciones`, las tres
compartidas), la investigación de ChatGPT (`docs/investigacion/etapa13/algebra.sistemas-de-ecuaciones.md`, por verificar),
los errores documentados (`docs/investigacion/encargo-3/B-errores-algebra.md`, ficha BA20, y
`docs/investigacion/algebra-funciones-ideas-erroneas.md`, AL17 y AL18), las 23 preguntas de San Marcos de
`docs/datos/admision-unmsm.csv` y la prueba del curso.

## Qué se pregunta en los exámenes

`docs/datos/admision-unmsm.csv` tiene **23 preguntas de San Marcos** (2019-I a 2027-I) en esta unidad.

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Sistema 2 × 2 de planteo (precios, combos, entradas; trampa: «excede en la mitad», «menos que» al revés) | 13 | 1 (plantear) y 2 (resolver) |
| Sistema 3 × 3 de planteo (monedas de tres valores, tres artículos, pacientes; pedir una combinación) | 7 | 5 |
| Sistema con parámetro compatible indeterminado (razones de coeficientes) | 1 (2024-I) | 4 |
| Regla de Cramer (con un determinante 3 × 3 especial) | 1 (2024-I) | 3 (solo 2 × 2) |
| Sistema no lineal con discriminante (raíces no reales) | 1 (2025-II) | 6 |

La UNI (CEPRE-UNI 2026-2, semanas 15 y 16, según la ficha del catálogo) pide además Gauss, Cramer y la clasificación.
**Consecuencia:** plantear y resolver un 2 × 2 es lo que más pesa; «Ahora tú» de las ideas 1, 2 y 5 llega a planteo de
examen, y la idea 4 al parámetro de San Marcos 2024-I.

## 0. Diagnóstico de la teoría actual contra el contrato

`sistemas-de-ecuaciones.js` (v0.2.0, sin `calidad: 2`) tiene cinco ideas (`dos-rectas`, `gauss`, `cramer`, `rouche`,
`no-lineal`) y cuatro mesas.
1. **Punto 1:** ninguna idea tiene objeto; todas juegan con ejes o con una tabla de coeficientes.
2. **Regla 3:** el juego de la idea 1 deja encimar las rectas y ver la paralela (es la Predice: x + y = 3 y 2x + 2y = 7).
3. **Puntos 2, 3, 12 y 13:** sin misión, leyenda, aprendizaje, actividad, pregunta, datos ni ejemplos (0 de 75); glosario
   sin `simple` y con un ejemplo o ninguno.
4. **Orden:** la idea `rouche` usa rangos y matriz ampliada, que enseña «Matrices y determinantes» (que pide esta unidad):
   adelanta una unidad posterior. No hay sustitución ni reducción explicadas, y el planteo (13 de 23 preguntas) no aparece.
5. **§5b:** las rectas en verde y carmín, verde junto al naranja de x.

## 1. Las ideas, en orden

**Seis ideas.** Las cinco de hoy conservan su `id`; entra `reduccion` en el segundo lugar.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `dos-rectas` | Solución de un sistema | Una solución es un par (x; y) que cumple todas las ecuaciones; los pares de cada ecuación forman una recta, y la solución es el cruce. |
| 2 | `reduccion` (nueva) | Sustitución y reducción | Se elimina una incógnita: multiplicando ecuaciones enteras y sumándolas o restándolas, o despejando y reemplazando la expresión entera. |
| 3 | `cramer` | Regla de Cramer | Con Δ = a₁b₂ − a₂b₁ distinto de 0 hay una sola solución: x = Δx/Δ e y = Δy/Δ. |
| 4 | `rouche` | Una, ninguna o infinitas | Si Δ = 0, al eliminar queda 0 = 0 (infinitas soluciones) o 0 = c con c ≠ 0 (ninguna); si Δ ≠ 0, una sola. |
| 5 | `gauss` | Tres incógnitas: Gauss | Con tres incógnitas se escalona: se elimina x de dos filas, después y, y se resuelve de abajo hacia arriba. |
| 6 | `no-lineal` | Sistemas no lineales | Con un producto o un cuadrado, sustituir da una cuadrática: dos, una o ninguna solución real; cada x da su y. |

## 2. Objeto de la primera pantalla (pieza nueva `alg-sistema`, de prueba)

| Idea | Objeto (Lee, tarjeta 1) | Juego |
| --- | --- | --- |
| 1 | Dos boletas de una juguería de Puno: 2 jugos y 1 sándwich, S/ 16; 1 jugo y 3 sándwiches, S/ 18 | El plano: mover el punto (x; y) de los precios; la lectura dice cuánto daría cada boleta |
| 2 | La boletería de un circo: 2 adultos y 3 niños, S/ 31; 3 adultos y 1 niño, S/ 29 | Las dos filas y su resta: elegir por cuánto multiplicar cada una |
| 3 | La pizarra de un puesto de frutas: dos pedidos de mango y papaya con sus totales | La pizarra como tabla: cambiar el pedido B; el aspa da Δ y los precios |
| 4 | El cuaderno de una bodega con dos apuntes del mismo pedido | El plano: la segunda recta, ax + 4y = 12, contra x + 2y = 6 |
| 5 | Una alcancía con monedas de S/ 1, S/ 2 y S/ 5 y tres datos de su conteo | Las tres filas: restar una de otra hasta que quede una sola letra |
| 6 | Un corral rectangular para alpacas, con 20 m de malla | El corral: mover el largo con el perímetro fijo; la lectura da el área |

## 3. Misión de «Juega»

1. Busca los precios que cumplen las dos boletas a la vez (x = 6, y = 4).
2. Elige los multiplicadores para que la x desaparezca al restar (3 y 2).
3. Cambia el pedido B hasta que el mango salga a S/ 5 (1 kg de mango y 4 de papaya).
4. Haz que el sistema no tenga un solo cruce (a = 2: la misma recta).
5. Consigue una fila con una sola letra (segunda menos tercera: 5z = 15).
6. Haz que el corral tenga 21 m² (largo 7 m).

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código, respaldo) |
| --- | --- | --- | --- |
| 1 | Todos los pares que cumplen solo 2x + y = 16, con decimales: ¿qué figura forman? | Una recta | Un solo punto (AL17, parcial), puntos sueltos sin orden (TAL-GRA), una curva (TAL-CURVA) |
| 2 | 2x + 3y = 31 y 4x − 3y = 17: ¿qué se hace para que la y desaparezca? | Sumarlas | Restarlas (TAL-RESTA-SIEMPRE), no se puede porque 3 y −3 son distintos (TAL-IGUALES), multiplicar por −1 solo el lado izquierdo y restar (AL18, parcial: BA20) |
| 3 | Si los dos totales se duplican y los kilos no cambian, ¿qué pasa con los precios? | Los dos se duplican | No cambian: Δ es el mismo (TAL-SOLO-DELTA), solo cambia uno (TAL-UNA-COLUMNA), se reducen a la mitad (TAL-INVERSO) |
| 4 | x + 2y = 6 y 2x + 4y = 10: ¿cuántas soluciones? | Ninguna | Una (AL17: dos ecuaciones dan un par), infinitas (TAL-PROPORCIONAL: solo mira x e y), dos (TAL-DOS) |
| 5 | x + y + z = 6, 2x + 2y + 2z = 12, x − y + z = 2: ¿cuántas ternas? | Infinitas | Una, porque hay tres ecuaciones (TAL-CUENTA-ECUACIONES), ninguna (TAL-CERO-FALSO), solo (0; 0; 0) (TAL-CEROS) |
| 6 | x + y = 10 y xy = 21: ¿cuántos pares (x; y)? | Dos | Uno (TAL-UNA-RAIZ), cuatro (TAL-SIGNOS), infinitos (TAL-RECTA) |

Las seis Predice cambian (las ideas conservan el `id`): van en `cambian` del avance.

## 5. Tabla de letras y símbolos (va en `letras`)

| Letra | Significado (uno solo en la unidad) |
| --- | --- |
| x, y, z | las incógnitas: primera, segunda y tercera (en los planteos, lo que dice cada enunciado) |
| a₁, b₁, c₁ / a₂, b₂, c₂ | números de la primera y la segunda ecuación: con x, con y y el total |
| a, b | números de un ejercicio que se buscan, como en ax + 3y = 5 |
| Δ, Δx, Δy | el determinante del sistema y los que se arman con la columna de los totales |
| k | un número que cambia de un caso a otro (parámetro) |
| s, p | la suma y el producto de dos números (idea 6) |
| m | en «En el mundo» de la idea 6, la masa verdadera |

## 6. Mapa de colores por magnitud (§5b)

- **naranja (c-o):** x y todo lo que va con ella (su eje, Δx, sus números en una fila);
- **turquesa (c-i):** y (su eje, Δy, su columna);
- **violeta (c-f):** z, la tercera incógnita (idea 5);
- **tinta:** las rectas, el punto de cruce, Δ, los totales, k y los signos. **Ni carmín ni verde** (antes: rectas verde y
  carmín, verde junto al naranja de x). Lo comprueba la prueba propia.

## 7. Práctica: qué existe y qué falta por idea

Hoy la unidad tiene tres plantillas compartidas: `traductor-enunciados` (escena de planteo), `matrices` (escena de
matrices y planos) y `sistemas-ecuaciones` (generador viejo de cuatro unidades). Ninguna separa las ideas. Se crea
**`sistemas-practica`** (formato «predicciones», `TIPOS_POR_IDEA`, cuatro tipos por idea) y las tres viejas pasan a «Más
mesas del tema» (`rehacer` para esta unidad).

| Idea | Tipos |
| --- | --- |
| 1 | comprobar (1) · leer-grafica (2) · plantear (2; San Marcos 2023-I y 2023-II) · hallar-coeficientes (3) |
| 2 | reducir (1) · sustituir (2) · multiplicar-ambas (2) · planteo-2x2 (3; San Marcos 2025-I y 2026-II) |
| 3 | delta (1) · cramer-x (2) · cramer-y (2) · combinacion (3) |
| 4 | clasificar (1) · ultima-fila (2) · k-ninguna (2) · k-infinitas (3; San Marcos 2024-I) |
| 5 | terna (1) · escalonado (2) · eliminar-x (2) · planteo-3x3 (3; San Marcos 2024-II) |
| 6 | suma-producto (1) · recta-parabola (2) · cuadrados (2) · tangente (3; San Marcos 2025-II) |

## 8. Datos del mundo («En el mundo», uno por idea; buscados en la web el 3 dic)

1. **El oxímetro usa dos luces.** La sangre lleva hemoglobina con oxígeno y sin él: dos cantidades desconocidas. Cada luz
   (roja, unos 660 nm; infrarroja, unos 940 nm) da una ecuación; con una sola, hay infinitos pares posibles. Pregunta:
   con una luz, ¿qué se sabe? Fuente: Jubran (2015), *Pulse oximetry*, Critical Care 19:272, y Jubran (1999). El
   aparato real no resuelve las ecuaciones: traduce sus dos lecturas con una tabla armada midiendo a voluntarios (así
   lo dice ahora el texto; las dos ecuaciones son «la idea de los libros»).
2. **La densitometría de los huesos usa dos rayos X** (DXA): un solo rayo no separa hueso y tejido blando; con dos
   energías hay dos ecuaciones, y una resta ponderada borra el tejido blando. Pregunta con números de juguete (dichos así).
   Fuente: S. A. Jebb (1997), Br. J. Nutr. 77:151-163 (antes decía «Ebbs», autor equivocado).
3. **Cramer publicó su regla para hallar curvas por puntos dados** (*Introduction à l'analyse des lignes courbes
   algébriques*, Ginebra, 1750; MacTutor). Pregunta: ¿para qué par de puntos no hay recta y = mx + b? (mismo x: Δ = 0).
4. **El tomógrafo no ve con sumas de filas y columnas.** En un cuadro de 2 × 2, las sumas de filas y columnas son cuatro
   ecuaciones que repiten información (las dos filas suman lo mismo que las dos columnas): hay infinitas imágenes
   posibles. Por eso el tomógrafo mide desde muchos ángulos (Hounsfield, EMI, primer paciente en 1971; Nobel de Medicina
   1979, compartido con Allan Cormack, nobelprize.org). Pregunta:
   qué medida más deja una sola imagen (una diagonal).
5. **Los Nueve capítulos** (China, hacia el siglo I), capítulo 8, problema 1: tres clases de grano, 3 + 2 + 1 atados dan
   39 medidas, 2 + 3 + 1 dan 34 y 1 + 2 + 3 dan 26; se resolvía en un tablero eliminando, como Gauss, unos 1800 años antes
   (MacTutor, «Nine chapters»). Respuesta del libro: 9¼, 4¼ y 2¾ (rehecha). Pregunta: la fila que queda al eliminar x.
6. **La doble pesada.** Una balanza de brazos desiguales engaña; si el objeto se pesa en un platillo (lectura a) y
   después en el otro (lectura b), la masa verdadera es √(ab): un sistema no lineal con dos candidatos, ±√(ab), y solo
   vale el positivo (ProofWiki, «True weight from false balance»). Se dice como «problema clásico de los libros de
   física», sin atribuirlo a nadie (se quitó NIST: no se encontró en su fuente). Pregunta: 250 g y 360 g → 300 g.

Historia de la unidad: Diofanto, *Arithmetica* I.1 (dos números con suma 100 y diferencia 40; MacTutor), en lugar de los
Nueve capítulos (que pasan a «En el mundo» de la idea 5). Descartados por repetidos: el epicentro y el GPS (Vectores y
otra unidad), el televisor 16:9 (Razones trigonométricas), la hoja A0 (Proporcionalidad), la corona de Hierón (Materia y
energía), los babilonios (Ecuaciones), Seki y Leibniz (Matrices).

## 9. Riesgos de orden (`requiere`)

- La unidad pide `algebra.ecuaciones-lineales-y-cuadraticas` (ecuación de primer grado, cuadrática y discriminante):
  basta. La idea 6 resuelve la cuadrática factorizando o con la fórmula en los datos.
- **Rangos, matriz ampliada y determinantes de 3 × 3 no entran** (son de «Matrices y determinantes», que pide esta
  unidad). El tema «Compatibilidad: Rouché-Frobenius» se enseña con lo que deja la eliminación (0 = 0 o 0 = c) y Δ.
- El plano y la recta se usan como en Inecuaciones y Valor absoluto (pieza `ejes`); la pendiente no se nombra.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, sin partir.** Entra `reduccion` (sustitución y reducción juntas: las dos eliminan una incógnita, y sin
   ellas el planteo no se resuelve). *Descartadas:* las seis de ChatGPT (separaba «qué es una solución» y no tenía Cramer
   ni Gauss con nombre) y siete ideas con sustitución aparte.
2. **Rouché sin rangos:** la idea 4 clasifica con Δ y con la fila que queda al eliminar. Los rangos quedan para
   «Matrices y determinantes». *Descartado:* dejar los rangos, que adelantan esa unidad.
3. **Cramer solo 2 × 2.** El determinante de 3 × 3 (Sarrus) es de Matrices; el 3 × 3 se resuelve aquí por Gauss.
4. **Las seis Predice cambian** (las ideas conservan el `id`). El avance: `REHECHAS_E6` con `cambian` las cinco ids de
   antes; quien terminó las cinco conserva «Ya la estudié» (`estudiadaSE`); la idea nueva le queda por hacer.
5. **Colores:** x naranja, y turquesa, z violeta; rectas, cruce, Δ y k en tinta; ni carmín ni verde.
6. **Las tres escenas viejas** pasan a «Más mesas del tema» con `rehacer` para esta unidad.
7. **Hechos de «En el mundo»** de medicina (oxímetro, densitometría, tomógrafo), historia (Cramer, Nueve capítulos) y
   metrología (doble pesada). El oxímetro y la doble pesada van con cautela (el aparato calibra; el método sin autor).
8. **Ítems de la prueba:** dos a la reserva (`se-01`, planteo 2 × 2 con una diferencia; `se-02`, el k de un sistema sin
   solución), con la práctica nueva.

## Cambios (3 dic, al escribir y revisar capturas)

- **Sistemas con «;»**: dos ecuaciones seguidas se escriben «2x + y = 16; x + 3y = 18» en toda la unidad y su práctica
  (con «y» entre ellas se leía la letra y como conjunción). Los planteos de los ejemplos llevan sus ecuaciones en la
  `ecuacion`, una por renglón, no en la prosa.
- **Respuestas de Predice más precisas** («Ninguna solución», «Infinitas ternas», «Dos pares»), para que el validador de
  «En el mundo» no las confunda con palabras sueltas.
- **Juego de la idea 3 sin las flechas del aspa**: se encimaban en el centro de la tabla; el aspa se presenta en Lee con
  su cuenta y el juego muestra Δ y los precios en la lectura (con «≈» si el precio no es exacto).
- **Práctica, tipo `en-la-recta`** en lugar de leer el cruce en una gráfica (el formato «predicciones» no trae figura).
- **Papel de la escena `matrices`**: cada problema dice de qué unidad es (`unidades`; el 9, de Cramer 2 × 2, es de esta
  unidad), para que pase la regla del papel con `calidad: 2`.

## Cierre (3 dic, auditoría y lector en frío)

- **Leer el cruce (lección 8).** Se conserva: San Marcos pregunta la lectura de gráficas. Solo sale si la solución se lee
  sin duda: cruce entero sobre una esquina de la cuadrícula, dentro de la ventana y lejos del borde; rectas que se cortan
  a 25° o más (antes llegaban a 2,7° y el cruce se confundía con sus vecinos); el dibujo no marca el cruce, y como las
  ecuaciones van escritas, la respuesta se comprueba reemplazando. Una prueba lo exige en 200 semillas.
- **Fuentes de «En el mundo»** verificadas en su fuente primaria o en resúmenes confiables (nobelprize.org, MacTutor,
  ctext/Harvard para los Nueve capítulos, Cambridge para Jebb): se corrigieron el autor de la DXA, el Nobel del
  tomógrafo (compartido con Cormack), lo que hace el oxímetro de verdad (tabla de calibración) y se quitó NIST de la
  doble pesada. Cramer: «no fue el primero en usar esa regla, pero hoy lleva su nombre».
- **Rouché sin rangos y Cramer 2 × 2, sin afirmaciones falsas.** La regla de Rouché clasifica con Δ y la fila que queda
  (con su «Vale si» para coeficientes 0). En Gauss no se habla de Δ: el 3 × 3 se clasifica por la fila que sale al
  escalonar: si sale 0 = c con c ≠ 0, ninguna; si no, y sale 0 = 0, infinitas (antes decía «una fila 0 = 0 deja
  infinitas ternas», falso si otra fila da 0 = c). Mira cierra con «hace falta que ninguna salga de las otras,
  multiplicando una o juntando dos» (antes, «que ninguna repita a las otras», que con tres ecuaciones se leía como
  «que ninguna sea múltiplo de otra»).
- **Las filas de Gauss se llaman F1, F2 y F3** en el juego, Mira, la regla y la leyenda; el juego muestra siempre las tres
  filas y la resta.
- **Tarjetas de ejemplos sin dibujo:** se quedan así. El método no pide figura en cada ejemplo, y las otras unidades de
  álgebra con `calidad: 2` traen una o dos por idea. Gerson decide si quiere más.
- **Datos sin el método (lección 12):** «En un sistema escalonado se halla primero la letra de la última fila y se sube»
  pasa a «Una letra ya hallada se puede reemplazar por su valor en las otras ecuaciones» (teoría y práctica).
- **Práctica, `multiplicar-ambas`:** ya no sale con |b₁| = |b₂| (bastaba restar); el caso de `casos.json` se rehízo.
- **Colores sin cambio:** en los enunciados generados de «Ahora tú» de la idea 6 y en la práctica, x e y van en tinta,
  como en las otras prácticas del curso.
