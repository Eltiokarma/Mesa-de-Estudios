# Propuesta de ideas: «Matrices y determinantes» (`algebra.matrices-y-determinantes`)

Etapa 14 del plan de calidad, rama «Ecuaciones e inecuaciones» de Álgebra (después de «Sistemas de ecuaciones», que la
unidad pide en el catálogo) · método delegado (`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de
`lecciones-e10-e11.md` y las reglas `texto-crudo` y `distractor-valor`) · 3 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)». No encontré ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), `docs/teoria.md` (4e, 4f, 4h, 4i, 4j, 4k y
§5), las decisiones de `docs/etapa2/` a `docs/etapa5/`, la propuesta de la unidad anterior de la rama
(`docs/etapa13/propuesta-algebra.md`, «Sistemas de ecuaciones»), su mapa y su idea `cramer` entera en código (es el modelo
de formato: tipos de «Ahora tú» con `_v`, ejemplos con alternativas, «En el mundo»), la unidad actual entera
(`contenido/teoria/algebra/matrices-y-determinantes.js`, v0.2.0, cinco ideas), su ficha del catálogo, sus dos plantillas
(`matrices`, escena, y `sistemas-ecuaciones`, generador viejo de cuatro unidades; las dos con cambios de la unidad de
sistemas que se conservan), la investigación de ChatGPT (`docs/investigacion/etapa14/algebra.matrices-y-determinantes.md`,
por verificar), la única pregunta de San Marcos de `docs/datos/admision-unmsm.csv` en esta unidad, la ficha del temario
(`docs/temario-completo.md`) y la prueba del curso.

## Qué se pregunta en los exámenes

- **San Marcos** (`docs/datos/admision-unmsm.csv`): una sola pregunta de 2019-I a 2027-I, en 2025-I (medicina, n.º 39):
  potencias de una matriz triangular que siguen un patrón y la traza de su suma. Va al nivel de examen de la idea 3.
- **UNI** (investigación, F1, verificada en su descripción, no en el PDF): admisión 2020-1, preguntas 14 y 18: una matriz
  definida por una regla para sus elementos, su producto con la transpuesta y el determinante del resultado; y
  proposiciones sobre productos con la transpuesta. Van al nivel de examen de las ideas 1, 3 y 4.
- **Temario** (`docs/temario-completo.md`): unas 83 fichas de academia; las de más fichas son operaciones (17),
  determinantes y propiedades (17), tipos de matrices (15), potencias (10) e inversa y adjunta (7). Sirven para saber qué
  se pregunta; no se copia nada.

**Consecuencia:** operaciones, tipos y determinantes pesan más que el rango. El rango se queda como idea propia (la unidad
de sistemas lo dejó para aquí, con la matriz ampliada), pero corto, y su nivel de examen es el parámetro que lo baja.

## 0. Diagnóstico de la teoría actual contra el contrato

`matrices-y-determinantes.js` (v0.2.0, sin `calidad: 2`) tiene cinco ideas (`fila-por-columna`,
`tipos-traza-transpuesta`, `determinante-area`, `inversa-adjunta`, `rango`) y cuatro mesas.
1. **Punto 1:** ninguna idea tiene objeto: todas juegan con una tabla o con ejes.
2. **Puntos 2, 3, 12 y 13:** sin misión, leyenda, aprendizaje, actividad, pregunta, datos ni ejemplos (0 de 75); glosario
   sin `simple` y con un ejemplo o ninguno. Sin «En el mundo».
3. **Regla 3:** el juego de la idea 2 deja ver la matriz simétrica, que es la Predice; el de la idea 4 muestra la adjunta
   y la inversa, que es lo que la Predice pide.
4. **Orden:** la unidad empieza por el producto sin haber dicho qué es aᵢⱼ ni cómo se suman dos matrices; la igualdad,
   la suma y el producto por un número no están en ninguna idea (son la tercera parte de las fichas del temario).
5. **§5b:** el resultado en verde junto al naranja de A, y el signo del determinante en verde y rojo (el par que se
   pierde en deuteranopía).
6. **Glosario:** «rango», «inversa» e «identidad» chocan con términos del curso que significan otra cosa (rango de una
   función, función inversa, identidad algebraica).
7. **Notación:** las matrices se escriben «(1, 2; 3, 4)», y la unidad de sistemas escribe los pares como (x; y): un
   «;» con dos papeles.

## 1. Las ideas, en orden

**Seis ideas.** Las cinco de hoy conservan su `id`; entra `casillas` en el primer lugar.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `casillas` (nueva) | Elementos y orden | En una matriz de m × n, aᵢⱼ es el número de la fila i y la columna j; dos matrices del mismo orden se suman elemento a elemento, y kA multiplica cada uno. |
| 2 | `tipos-traza-transpuesta` | Transpuesta, traza y tipos | Aᵀ pasa cada fila a columna sin cambiar ningún número; la traza suma la diagonal; una simétrica es igual a su transpuesta. |
| 3 | `fila-por-columna` | Fila por columna | AB existe si A tiene tantas columnas como filas tiene B; su elemento (i, j) es la fila i de A por la columna j de B; AB y BA suelen ser distintas. |
| 4 | `determinante-area` | El determinante es un área | det [a, b; c, d] = ad − bc es el área con signo del paralelogramo de las columnas; en 3 × 3 se calcula con Sarrus; det(kA) = kⁿ · det A. |
| 5 | `inversa-adjunta` | La inversa deshace a A | A⁻¹ cumple A · A⁻¹ = I; existe solo si det A ≠ 0; en 2 × 2 se intercambian a y d, b y c cambian de signo y se divide entre det A. |
| 6 | `rango` | Rango: filas que aportan | El rango cuenta las filas que no se vuelven ceros al escalonar; una n × n tiene rango n solo si det A ≠ 0; un sistema es compatible si A y su ampliada tienen el mismo rango. |

Las propiedades del determinante (intercambio, una fila por k, toda la matriz por k, fila nula o proporcional, det(AB),
det(Aᵀ)) van en la idea 4 y en el nivel de examen de las ideas 4 y 5, no en una idea aparte: con siete ideas, el rango
o las propiedades quedaban de relleno.

## 2. Objeto de la primera pantalla (pieza nueva `alg-matriz`, de prueba)

| Idea | Objeto (Lee, tarjeta 1) | Juego |
| --- | --- | --- |
| 1 | El anaquel de una tienda de Juliaca: dos repisas y tres compartimientos (leche, fideos, arroz) con sus paquetes | La tabla del anaquel con un marcador que se mueve por fila y columna |
| 2 | El mismo anaquel copiado en el cuaderno del dueño, con los productos en filas | Una matriz de cada tipo, sola o transpuesta, con su traza |
| 3 | El pedido de pan de dos colegios y la lista de precios de la panadería | Los tamaños de A y B: cuándo existe AB y de qué orden sale |
| 4 | Una reja plegable de tienda, con sus rombos que se aplastan al cerrarla | El plano: las dos columnas como flechas y su paralelogramo |
| 5 | Una casa de cambio de Puno: soles a dólares y de vuelta | A fija y una matriz M que el alumno arma: A · M a la vista |
| 6 | Tres bolsas de mezcla de quinua, kiwicha y cañihua, en gramos | F1 y F2 fijas, F3 armada con ellas: la escalonada |

## 3. Misión de «Juega»

1. Lleva el marcador a la casilla a₂₁ (fila 2, columna 1: la leche de abajo).
2. Transpón la matriz rectangular y consigue una de 3 × 2.
3. Elige tamaños para que AB exista y sea de 2 × 1, como la cuenta de los dos colegios.
4. Aplasta el paralelogramo: haz que det A valga 0 con las dos columnas distintas de (0; 0).
5. Arma la matriz M que, multiplicada por A, da la identidad.
6. Arma F3 para que la escalonada tenga tres filas que no sean de ceros (rango 3).

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código, respaldo) |
| --- | --- | --- | --- |
| 1 | La matriz 2 × 3 con aᵢⱼ = 2i + j: ¿cuál es? | [3, 4, 5; 5, 6, 7] | i y j al revés (M02, hipótesis), tres filas y dos columnas (TAL-ORDEN), suma i + j (TAL-REGLA) |
| 2 | ¿Cuál de estas matrices es igual a su transpuesta? | [1, 3; 3, 4] | una cuadrada cualquiera (TAL-SIMETRICA), la que cambia el signo (MT25), la girada (MT10) |
| 3 | Con A = [1, 2; 3, 4], B = [0, 1; 1, 0] y AB = [2, 1; 4, 3], ¿cuánto vale BA? | [3, 4; 1, 2] | la misma AB (M07), elemento por elemento (M09), las filas y las columnas cambiadas (TAL-AB-REVES) |
| 4 | Columnas (4; 1) y (2; 3): ¿cuántos cuadraditos de área tiene su paralelogramo? | 10 | 12, solo ad (TAL-DET-DIAG), 14, ad + bc (MT5), 24, el rectángulo que lo encierra (TAL-AREA-CAJA) |
| 5 | A = [4, 2; 3, 2]: ¿cuál de estas matrices es su inversa? | [1, −1; −3/2, 2] | la adjunta sin dividir (MT7), el inverso de cada número (TAL-INV-RECIPROCO), los signos sin cambiar (MT13) |
| 6 | A = [1, 2, 3; 2, 4, 6; 1, 0, 1]: ¿cuál es su rango? | 2 | 3, ninguna fila es de ceros (TAL-RANGO-ORDEN), 1, por las dos filas proporcionales (TAL-RANGO-UNO), 0 (TAL-RANGO-CERO) |

La Predice de la idea 5 se puede comprobar con la idea 3 (multiplicar fila por columna): la regla 3 se cumple porque el
juego busca la inversa de otra A, sin receta. Las cinco Predice de las ideas viejas cambian: van en `cambian` del avance.

## 5. Tabla de letras y símbolos (va en `letras`)

| Letra | Significado (uno solo en la unidad) |
| --- | --- |
| A, B | la primera y la segunda matriz |
| aᵢⱼ | el elemento de A en la fila i y la columna j (bᵢⱼ, el de B) |
| i, j | el número de la fila y el de la columna |
| m, n | cuántas filas y cuántas columnas (orden m × n) |
| a, b, c, d | los elementos de una matriz de 2 × 2, [a, b; c, d] (ideas 4 y 5) |
| k | un número que multiplica a una matriz o a una fila, o un parámetro |
| I | la matriz identidad |
| Aᵀ, tr(A) | la transpuesta y la traza de A |
| det A | el determinante de A (Δ en «Sistemas de ecuaciones») |
| A⁻¹, adj A | la inversa y la adjunta de A |
| X | la matriz que se busca en A · X = B; x, y, z, las incógnitas de un sistema |
| F1, F2, F3 | las filas 1, 2 y 3 (como en Gauss, en «Sistemas de ecuaciones») |

**Notación:** una matriz se dibuja entre corchetes; en el texto se escribe entre corchetes, fila por fila, con «;» entre
filas: [1, 4, 0; 2, 5, 3]. Los pares van como en sistemas, (x; y), y las columnas como flechas, (4; 1).

## 6. Mapa de colores por magnitud (§5b)

- **naranja (c-o):** A, la primera matriz, y su primera columna en el plano (idea 4);
- **turquesa (c-i):** B, la segunda matriz, y la segunda columna en el plano;
- **violeta (c-f):** lo que se pide: el resultado (A + B, AB, Aᵀ, det A y el paralelogramo, A⁻¹, el rango);
- **tinta:** los índices, k, los encabezados, las filas F1 a F3 y los signos. **Ni carmín ni verde** (antes: resultado
  verde junto al naranja y el signo del determinante en verde y rojo; el signo va ahora en la lectura y en el rótulo).
  La caja 3D del laboratorio pinta w en tinta. Lo comprueba la prueba propia.

## 7. Práctica: qué existe y qué falta por idea

Hoy la unidad tiene dos plantillas compartidas: `matrices` (escena del plano que se deforma) y `sistemas-ecuaciones`
(generador viejo de cuatro unidades). Ninguna separa las ideas. Se crea **`matrices-practica`** (formato «predicciones»,
`TIPOS_POR_IDEA`, tres o cuatro tipos por idea) y las dos viejas pasan a «Más mesas del tema» (`rehacer` para esta unidad,
sin tocar lo que dejó la unidad de sistemas).

| Idea | Tipos |
| --- | --- |
| 1 | elemento (1) · por-regla (2) · suma-escalar (2) · igualdad (3) |
| 2 | traza (1) · transpuesta (2) · simetrica (3; hallar x e y) |
| 3 | orden (1) · elemento-producto (2) · cuadrado (2) · traza-potencia (3; San Marcos 2025-I) |
| 4 | det-2 (1) · sarrus (2) · det-k (2) · parametro (3) |
| 5 | existe (1) · elemento-inversa (2) · ecuacion (3; A · X = B) |
| 6 | rango (2) · parametro-rango (3) |

## 8. Datos del mundo («En el mundo», uno por idea; ninguno repetido en `contenido/`)

1. **Una foto en blanco y negro es una matriz de brillos** de 0 (negro) a 255 (blanco): aclararla suma el mismo número
   a cada elemento, y lo que pasa de 255 se queda en 255 (la foto «se quema»). Fuente: Gonzalez y Woods, *Digital Image
   Processing* (4.ª ed., 2018), caps. 2 y 3. Pregunta: un bloque de 2 × 2 más 30. (La rotación de fotos ya está en
   Trigonometría: no se usa.)
2. **Las amistades de Facebook forman una tabla simétrica**: en el estudio de Ugander y otros (2011), con 721 millones de
   usuarios, la amistad es mutua, y basta guardar la mitad de la tabla. Pregunta: cuántos elementos guardar para 4
   personas.
3. **La tabla insumo-producto de Leontief** (Nobel de Economía 1973): cuánto compra cada rama de la economía a las demás;
   multiplicarla fila por columna da lo que hace falta producir. El INEI publica la del Perú. Pregunta: un producto de 1 × 2
   por 2 × 1.
4. **La fórmula del agrimensor**: el área de un terreno sale de las coordenadas de sus esquinas con determinantes de 2 × 2
   (Braden, «The Surveyor's Area Formula», *College Mathematics Journal* 17, 1986). Pregunta: un lote triangular.
5. **La cifra de Hill** (Lester Hill, *American Mathematical Monthly* 36, 1929): se cifra un mensaje multiplicando por una
   matriz, y se descifra con su inversa; una clave con determinante 0 no se puede deshacer. Pregunta: qué clave no sirve.
6. **La pantalla arma los colores con tres luces** (roja, verde y azul): tres filas que no salen unas de otras. Con roja,
   verde y amarilla (la suma de las dos primeras) el azul no se forma: rango 2. Fuente: Hunt, *The Reproduction of Colour*
   (6.ª ed., 2004). Se dice con cautela («la idea de los libros»): la mezcla real depende del ojo.

Historia de la unidad: se queda la de Seki, Leibniz, Sylvester y Cayley (MacTutor), que la unidad de sistemas dejó para
aquí.

## 9. Riesgos de orden (`requiere`)

- La unidad pide `algebra.sistemas-de-ecuaciones`: Δ = a₁b₂ − a₂b₁, Cramer de 2 × 2, Gauss con F1, F2, F3 y la
  clasificación con 0 = 0 y 0 = c. Aquí Δ pasa a llamarse det A (se dice en «Lee» de la idea 4) y las filas siguen siendo
  F1, F2, F3. No se repite Cramer: el sistema vuelve solo como A · X = B (idea 5) y con la matriz ampliada (idea 6).
- Sin cofactores de 3 × 3 en el cuerpo de las ideas: el 3 × 3 se calcula con Sarrus; la adjunta se enseña en 2 × 2 (la
  receta). Los cofactores quedan en el glosario como palabra, para el examen que los nombra.
- Valores propios, rango por menores y matrices de 4 × 4: fuera.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, sin partir.** Entra `casillas` (elementos, orden, igualdad, suma y kA). Las propiedades del determinante
   van dentro de la idea 4. *Descartadas:* las seis de ChatGPT (sin rango, que la unidad de sistemas dejó para aquí, y con
   dos ideas de determinante) y siete ideas con `septimaIdea`.
2. **Matrices entre corchetes y por filas en el texto**: [1, 4, 0; 2, 5, 3]. *Descartado:* «(1, 4, 0; 2, 5, 3)», que
   choca con el par (x; y) de sistemas, y un nodo de matriz nuevo en `nucleo/ecuacion.js` (cambia un archivo de todos y
   los lectores de texto del validador).
3. **[a, b; c, d] en las ideas 4 y 5** (como en los libros), aunque «b» sea también un elemento de B en la idea 1: en las
   ideas 4 y 5 no se usa bᵢⱼ. *Descartado:* a₁₁a₂₂ − a₁₂a₂₁ en todo, pesado para 5.º.
4. **Colores:** A naranja, B turquesa, lo pedido violeta, el resto en tinta; ni carmín ni verde. El signo del determinante
   va en la lectura y en el rótulo, no en el color.
5. **Las cinco Predice viejas cambian** (las ideas conservan el `id`). El avance: `REHECHAS_E6` con `cambian` las cinco y
   `estudiadaMD`; quien terminó las cinco conserva «Ya la estudié» y la idea nueva le queda por hacer.
6. **Glosario:** «rango» e «inversa» van como términos locales (`local: true`) y «identidad» se tapa con `glosarioSin`
   (en el curso significan otra cosa). Salen «paralelepípedo», «cofactor» e «independiente» como palabras de idea; el
   paralelepípedo se dice en la mesa 3D.
7. **Las dos escenas viejas** pasan a «Más mesas del tema» con `rehacer` para esta unidad.
8. **Ítems de la prueba:** dos a la reserva (`md-01`, el determinante de kA en 3 × 3; `md-02`, el elemento (i, j) de un
   producto), con la práctica nueva.

## 11. Cierre (auditoría y lector en frío, 3 dic)

Informes: `rutinas/auditoria/algebra.matrices-y-determinantes.md` y `rutinas/frio/algebra.matrices-y-determinantes.md`.
Decidido por la sesión (Gerson revisa después):

1. **El área es el valor absoluto del determinante.** El título de la idea 4 se queda («El determinante es un área»);
   la regla, el `aprendizaje` y la Mira dicen «su valor absoluto es el área».
2. **Los colegios del pan llevan nombre** (San Juan y Santa Rosa; Grau y Bolognesi), no letras: A y B son las matrices.
3. **Los sistemas siguen con «;» entre ecuaciones,** como en «Sistemas de ecuaciones», aunque el «;» también separa las
   filas de una matriz. Si se cambia, se cambia en las dos unidades.
4. **Pendiente:** un dibujo de las diagonales de Sarrus (objeto nuevo de `alg-matriz`) para las tarjetas de 3 × 3.
