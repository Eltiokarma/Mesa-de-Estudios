# Encargo 4 · Bloque A · Auditoría conceptual de álgebra

- **Fecha de consulta:** 30 de noviembre de 2026, America/Lima.
- **Main auditado:** [`d3f82a38dae003485efe99d43fed6a2318aea638`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/d3f82a38dae003485efe99d43fed6a2318aea638). Todos los enlaces al código fijan ese commit.
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-algebra.md`.
- **Cobertura:** 20 unidades, 104 ideas, 570 ejemplos fijos y 591 instancias generadas: 279 de `resuelve` y 312 de `ahoraTu`, usando semillas 0, 1 y 2.
- **Resultado:** 25 propuestas CORREGIR: **7 graves, 16 medias y 2 leves**. Otras 4 cuestiones se mantienen como dudas, fuera del conteo.

## Tabla de CORREGIR

La gravedad sigue el encargo: afirmación matemática falsa o descripción factual falsa, **grave**; condición omitida, ambigüedad o explicación que no corresponde al caso, **media**; precisión menor o redondeo, **leve**. Una ficha puede agrupar las repeticiones del mismo defecto; no se cuentan como hallazgos distintos.

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ALG-001 | **grave** | `programacion-lineal` · `casos-especiales` | Confunde abierto/cerrado con acotado/no acotado |
| A-ALG-002 | **grave** | `exponentes-y-productos-notables` · `radicales` | Afirma una desigualdad falsa cuando uno de los sumandos es cero |
| A-ALG-003 | **grave** | `factorizacion` · `identidades` | Declara irreducible cualquier suma de cuadrados |
| A-ALG-004 | **grave** | `division-de-polinomios` · `cocientes-notables` | Llama 56 al grado de x³⁵ − y²¹ |
| A-ALG-005 | **grave** | `sistemas-de-ecuaciones` · `no-lineal` | La aparición de una potencia no garantiza una gráfica no rectilínea |
| A-ALG-006 | **grave** | `programacion-lineal` · `casos-especiales` | Presenta esquinas de la ventana como vértices de la región |
| A-ALG-007 | **grave** | `programacion-lineal` · `region-factible` | El texto de la revelación conserva una región que ya es vacía |
| A-ALG-008 | **media** | `numeros-reales` · `tabla-operacion` | El dominio de la operación y el conjunto de la tabla son incompatibles |
| A-ALG-009 | **media** | `funciones` · `traslaciones` | Pregunta pertenencia a la gráfica cuando quiere el punto reflejado |
| A-ALG-010 | **media** | `exponenciales-y-logaritmos` · `exponencial` | Define todos los exponentes como cantidad de factores |
| A-ALG-011 | **media** | `exponenciales-y-logaritmos` · `numero-e` | Omite la tasa al pasar del 10 % a la capitalización en partes |
| A-ALG-012 | **media** | `numeros-complejos` · `polar` | No declara radianes al introducir la exponencial compleja |
| A-ALG-013 | **media** | `sistemas-de-ecuaciones` · `dos-rectas` | La clasificación por cocientes puede dividir entre cero |
| A-ALG-014 | **media** | `programacion-lineal` · `semiplano` | Faltan condiciones para la frontera y para el punto de prueba |
| A-ALG-015 | **media** | `programacion-lineal` · `casos-especiales` | Empatar no basta para que dos vértices sean óptimos |
| A-ALG-016 | **media** | `sucesiones-y-series` · `progresiones` | Rechaza 10 con un supuesto que el enunciado no establece |
| A-ALG-017 | **media** | `sucesiones-y-series` · `serie-geometrica` | La divergencia para \|r\| ≥ 1 necesita primer término no nulo |
| A-ALG-018 | **media** | `exponentes-y-productos-notables` · `leyes-exponentes` | La potencia de una potencia se presenta sin dominio de exponentes |
| A-ALG-019 | **media** | `exponentes-y-productos-notables` · `exponente-fraccionario` | La condición de base no excluye cero con exponente negativo o nulo |
| A-ALG-020 | **media** | `polinomios` · `grados` | El grado requiere reducir términos y excluir coeficientes nulos |
| A-ALG-021 | **media** | `division-de-polinomios` · `algoritmo` | La fórmula del grado del cociente no cubre dividendos de menor grado |
| A-ALG-022 | **media** | `polinomios` · `valor-numerico` | El feedback explica un cubo ausente en el ejercicio |
| A-ALG-023 | **media** | `binomio-de-newton` · `termino-general` | El signo de un término depende también de la primera base |
| A-ALG-024 | **leve** | `numeros-complejos` · `raices` | La descripción como polígono necesita n ≥ 3 |
| A-ALG-025 | **leve** | `programacion-lineal` · `region-factible` | Los vértices redondeados se presentan como coordenadas exactas |

## Alcance y método

Se leyó el encargo completo, las reglas del proyecto y el modelo de auditoría anterior. Se revisaron los momentos presentes de `lee`, `predice`, `mira`, `regla`, `resuelve` y `ahoraTu`: enunciados, condiciones, ecuaciones, claves, soluciones y `siFuera`. Se incluyeron los 570 elementos de `ejemplos` de las unidades que los tienen. Cada cuenta de esos ejemplos se rehízo; para los generadores se materializaron y revisaron, como mínimo, las semillas 0, 1 y 2, sin tomar la respuesta emitida como prueba de sí misma.

Las 591 instancias generadas se cuentan por llamada, **no como 591 problemas necesariamente diferentes**. Las 104 ideas tienen tres instancias de `ahoraTu`; 93 tienen además tres de `resuelve`. En `funciones` y `tipos-de-funciones-e-inversa` no están definidos `lee` ni `resuelve` en los módulos auditados; se revisaron sus momentos existentes. El cero de la tabla de cobertura significa ausencia de ese tipo de ejemplo, no una revisión pendiente.

Se contrastaron las reglas con fuentes primarias de los propios autores o editores. Los contraejemplos y cuentas señalados como propios son verificaciones de esta auditoría; no se atribuyen a esos libros. Las citas del código son fragmentos exactos del texto o de la salida generada; en las fórmulas se conserva el significado y se nombran las condiciones.

Los textos alternativos `alt` se incluyen porque afirman hechos matemáticos. Se revisaron los datos producidos por el módulo y las restricciones que describen. **No se ejecutó una auditoría visual, de interacción o de lector de pantalla**, ni se presenta la extracción textual como prueba de renderizado.

Quedan fuera `mundo`, ya auditado, los glosarios del bloque B, la evidencia empírica de errores del bloque C y los exámenes del bloque D. Este archivo entrega el curso completo de álgebra del bloque A; no declara terminados los otros cursos o bloques. No se modificó la app.

## Fichas

### A-ALG-001 · algebra.programacion-lineal · idea casos-especiales · lee; propagación en regla, predice y resuelve

- **Ubicación:** [`programacion-lineal.js`, L586](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js#L586).
- **Lo que dice el texto:** «Una región es cerrada si sus bordes la rodean por todos lados, como un terreno con cerco. Es abierta si sigue sin fin hacia algún lado, como un campo sin cerco.»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** Usar «acotada» para una región que cabe dentro de un círculo de radio finito, y «no acotada» si se extiende sin límite. «Cerrada» significa que incluye todos sus puntos frontera; «abierta», que no incluye ninguno de ellos. Son propiedades distintas. Las regiones de este ejemplo, definidas por desigualdades no estrictas, son cerradas aunque puedan ser no acotadas.
- **Fuente:** Jiří Lebl, *Basic Analysis*, edición web consultada el 30-11-2026, definiciones 7.1.12 y 7.2.4: [acotación](https://www.jirka.org/ra/html/sec_metric.html) y [abiertos y cerrados](https://www.jirka.org/ra/html/sec_mettop.html).
- **Nota:** Contraejemplo propio: x ≥ 0, y ≥ 0, x + y ≥ 3 es cerrada y no acotada. El máximo de x + y no existe, pero el mínimo es 3. Corregir también `region-factible.regla` (L321), el feedback de `casos-especiales.predice` (L604), su regla (L629) y el paso general de sus ejemplos generados (L680). La condición «cerrada, acotada y no vacía» de `recta-de-nivel.regla` sí distingue las propiedades: conservarla.

### A-ALG-002 · algebra.exponentes-y-productos-notables · idea radicales · regla.texto y regla.ecuacion

- **Ubicación:** [`exponentes-y-productos-notables.js`, L995](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponentes-y-productos-notables.js#L995).
- **Lo que dice el texto:** «La raíz se reparte en un producto, nunca en una suma.»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** «La raíz cuadrada no se distribuye sobre una suma en general». Con a, b ≥ 0 se cumple √(a + b) ≤ √a + √b; la igualdad ocurre precisamente si a = 0 o b = 0. Si se quiere escribir ≠, pedir a > 0 y b > 0.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents).
- **Nota:** La ecuación de L998 escribe √(a + b) ≠ √a + √b mientras L1000 admite a, b ≥ 0. Cuenta rehecha: a = 9, b = 0 da 3 = 3. Con a = 9, b = 16, en cambio, da 5 ≠ 7. El problema es la afirmación universal y su símbolo, no el ejemplo de dos áreas positivas.

### A-ALG-003 · algebra.factorizacion · idea identidades · regla.condicion

- **Ubicación:** [`factorizacion.js`, L1096](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/factorizacion.js#L1096).
- **Lo que dice el texto:** «ya se sacó el factor común; con coeficientes enteros, a² + b² no se abre.»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** «La suma de cuadrados no se factoriza mediante la identidad de diferencia de cuadrados. Por ejemplo, x² + c² con c real no nulo no tiene factores lineales reales. Si los cuadrados contienen expresiones, hay que revisar su estructura antes de dar la factorización por terminada».
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.5: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-5-factoring-polynomials).
- **Nota:** Contraejemplo propio, comprobado por multiplicación: x⁴ + 4 = (x² − 2x + 2)(x² + 2x + 2). Es (x²)² + 2², no tiene factor común no constante y sus factores tienen coeficientes enteros. El producto es (x² + 2)² − (2x)² = x⁴ + 4. La fuente respalda comprobar una factorización multiplicando; este contraejemplo no se atribuye al libro.

### A-ALG-004 · algebra.division-de-polinomios · idea cocientes-notables · ejemplo fijo 11, solucion; ahoraTu, feedback de la rama central

- **Ubicación:** [`division-de-polinomios.js`, L2306](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/division-de-polinomios.js#L2306).
- **Lo que dice el texto:** «da el grado del dividendo.»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** El grado absoluto del dividendo x³⁵ − y²¹ es máx(35; 21) = 35. La alternativa A, 56, suma indebidamente los grados de dos términos distintos. Sustituir esa explicación por «La A suma 35 + 21; el grado del polinomio es el mayor, no la suma».
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.4: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-4-polynomials).
- **Nota:** El resultado pedido, 24, sí es correcto: hay 7 términos y el central es t₄ = (x⁵)³(y³)³ = x¹⁵y⁹, de grado 15 + 9. El mismo diagnóstico equivocado está en L2210: el distractor se construye como p·N + s·N y se describe como «grado del dividendo». Revisar esa rama aunque no sea una de las tres semillas mínimas.

### A-ALG-005 · algebra.sistemas-de-ecuaciones · idea no-lineal · lee, tarjeta «Curvas, no solo rectas»

- **Ubicación:** [`sistemas-de-ecuaciones.js`, L672](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/sistemas-de-ecuaciones.js#L672).
- **Lo que dice el texto:** «Su gráfica ya no es una recta: puede ser una parábola, como y = x², o una circunferencia.»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** «Primero se simplifican las ecuaciones. En estos ejemplos aparece una ecuación de segundo grado, como y = x², cuya gráfica es una parábola. En un sistema no lineal pueden aparecer curvas; hay que estudiar las ecuaciones concretas». No usar la mera presencia escrita de x² como criterio suficiente ni excluir todas las rectas.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §7.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/7-3-systems-of-nonlinear-equations-and-inequalities-two-variables).
- **Nota:** Contraejemplos propios: y = x² − x² + x se reduce a y = x. Incluso una expresión cuadrática ya reducida como x² − 2xy + y² = 0 equivale en los reales a (x − y)² = 0 y su conjunto de soluciones es la recta y = x. La corrección no afecta las soluciones comprobadas del ejemplo recta–circunferencia de la unidad.

### A-ALG-006 · algebra.programacion-lineal · idea casos-especiales · resuelve, semilla 2, texto alternativo dibujo.datos.alt

- **Ubicación:** [`programacion-lineal.js`, L664](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js#L664).
- **Lo que dice el texto:** «Región factible con vértices (5; 0), (9; 0), (9; 6), (0; 6), (0; 5)»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** Para x ≥ 0, y ≥ 0, x + y ≥ 5, el texto debe decir «Región no acotada, con vértices (5; 0) y (0; 5); continúa fuera de la ventana». Los puntos introducidos al recortar el dibujo no son vértices de la región matemática.
- **Fuente:** MIT, curso 6.854, *Advanced Algorithms*, edición de 2016, notas 11 «Linear Programming», apartados «Geometry» y «Basic Feasible Solutions»: [convexidad y vértices](https://courses.csail.mit.edu/6.854/16/Notes/n11-lp.html).
- **Nota:** Verificación propia: (9; 0) es interior de un tramo del eje factible, pues es el punto medio de (8; 0) y (10; 0); (0; 6) lo es de (0; 5) y (0; 7); (9; 6) también es punto medio de dos puntos factibles distintos. Ninguno es extremo. El generador `dibRegion`, L264, arma `alt` con todos los puntos del polígono recortado. El resultado «No tiene máximo» para Z = x + 3y sí es correcto. Hallazgo sobre texto emitido, sin afirmar una prueba del lector de pantalla.

### A-ALG-007 · algebra.programacion-lineal · idea region-factible · predice.revelar.datos.alt

- **Ubicación:** [`programacion-lineal.js`, L306](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js#L306).
- **Lo que dice el texto:** «Región factible con vértices (0; 0), (4; 0), (4; 2), (0; 6)»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** En la revelación, reemplazarlo por «Región factible vacía: x + y ≤ 6 y x + y ≥ 8 son incompatibles». Se puede conservar el texto original únicamente en el dibujo anterior a agregar la restricción.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §7.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/7-3-systems-of-nonlinear-equations-and-inequalities-two-variables).
- **Nota:** Prueba propia: las dos desigualdades exigirían 8 ≤ x + y ≤ 6. La respuesta marcada «Nada: ningún punto cumple todo» es correcta. En L306 se sustituyen curvas y áreas, pero queda heredado el `alt` del estado anterior. No se confunde este defecto textual con la solución matemática ni con una inspección visual de la app.

### A-ALG-008 · algebra.numeros-reales · idea tabla-operacion · mira, pasos 1–4

- **Ubicación:** [`numeros-reales.js`, L626](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/numeros-reales.js#L626).
- **Lo que dice el texto:** «Para 3 haría falta −1, que no está en el conjunto: sin inverso.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Definir primero el conjunto. En ℝ, a ★ b = a + b − 1 sí es una operación interna, su neutro es 1 y el inverso de 3 es −1; la tabla de 0 a 3 sería solo una muestra. Si se pretende operar internamente en {0, 1, 2, 3}, esta regla no sirve porque algunos resultados salen del conjunto.
- **Fuente:** Thomas W. Judson, *Abstract Algebra: Theory and Applications*, edición web del 4-08-2026, §3.2, «Definitions and Examples»: [operación binaria, neutro e inverso](https://judsonbooks.org/aata-files/aata-html/groups-section-defnitions.html).
- **Nota:** Cuentas rehechas: 0 ★ 0 = −1 y 3 ★ 3 = 5; no hay clausura en el conjunto finito. En ℝ, a ★ (2 − a) = 1 y (2 − a) ★ a = 1. Elegir el dominio real y describir la tabla como muestra permite mantener la regla sin inventar una tabla nueva.

### A-ALG-009 · algebra.funciones · idea traslaciones · ahoraTu, semilla 2

- **Ubicación:** [`funciones.js`, L572](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/funciones.js#L572).
- **Lo que dice el texto:** «¿Qué punto está en la de y = f(−x)?»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Preguntar «¿Qué punto se obtiene al reflejar el punto (1; 3) respecto del eje y?» o «¿Qué punto de la nueva gráfica queda garantizado por el dato?». La correspondencia buscada es (1; 3) → (−1; 3). El feedback debe explicar esa correspondencia, sin asegurar que el punto original no pertenece a la nueva gráfica.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §3.5: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/3-5-transformation-of-functions).
- **Nota:** Contraejemplo propio: si f(x) = 3 para todo x, tanto (−1; 3) como la alternativa (1; 3) pertenecen a y = f(−x). Solo el primero es el reflejo del punto dado. Se clasifica como ambigüedad del enunciado: la respuesta seleccionada sí está garantizada por los datos. Afecta también la plantilla de reflexión vertical.

### A-ALG-010 · algebra.exponenciales-y-logaritmos · idea exponencial · lee, tarjeta «Base y exponente»

- **Ubicación:** [`exponenciales-y-logaritmos.js`, L87](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponenciales-y-logaritmos.js#L87).
- **Lo que dice el texto:** «dice cuántas veces se multiplica. Con base 2 y exponente 3 sale 8.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Si x es un entero positivo, bˣ multiplica x factores iguales a b. Con exponentes negativos se usan recíprocos; con fraccionarios, raíces. La función exponencial con b > 0 extiende esa idea a todos los exponentes reales». Mantener b ≠ 1 cuando se estudia crecimiento o decrecimiento estricto.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.2: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-2-exponents-and-scientific-notation). Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §6.1: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/6-1-exponential-functions).
- **Nota:** Cuentas de contraste: 2³ = 8, 2⁻¹ = 1/2 y 4¹ᐟ² = 2. Un medio o −1 no son cantidades de factores que se puedan contar. No hay error en el cálculo 2³.

### A-ALG-011 · algebra.exponenciales-y-logaritmos · idea numero-e · lee, segunda tarjeta; precisión en regla

- **Ubicación:** [`exponenciales-y-logaritmos.js`, L387](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponenciales-y-logaritmos.js#L387).
- **Lo que dice el texto:** «Con n partes, cada parte suma 1/n del interés anual sobre lo que ya hay.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Con tasa nominal anual r, el factor por periodo es 1 + r/n. Para el experimento elegir explícitamente r = 1, es decir, 100 % nominal anual, y entonces escribir 1 + 1/n. Trasladar esa precisión antes de la fórmula de la segunda tarjeta y a la regla.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §6.1: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/6-1-exponential-functions).
- **Nota:** La primera tarjeta habla de 10 %, la segunda muestra «cada parte: × (1 + 1/n)» y recién la tercera cambia a 100 %. Cuenta propia: S/ 100 al 10 % nominal capitalizado semestralmente da 100(1 + 0,10/2)² = S/ 110,25; la fórmula mostrada daría S/ 225. El límite que define e es correcto. «Nominal» evita confundirlo con una tasa efectiva anual del 100 %, que ya fija el factor anual en 2.

### A-ALG-012 · algebra.numeros-complejos · idea polar · regla.texto y condicion

- **Ubicación:** [`numeros-complejos.js`, L537](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/numeros-complejos.js#L537).
- **Lo que dice el texto:** «Forma polar: z = r(cos θ + i sen θ) = r·eⁱᶿ.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «En r·eⁱᶿ, θ se expresa en radianes. Si el ángulo se da como θ grados, se convierte a θπ/180 radianes antes de escribir la exponencial». Para De Moivre en la formulación de una potencia única, declarar n entero; las raíces fraccionarias se estudian en la idea siguiente.
- **Fuente:** NIST, *Digital Library of Mathematical Functions*, edición web consultada el 30-11-2026, §4.14, ecuación 4.14.3: [identidad de Euler](https://dlmf.nist.gov/4.14.E3). Jay Abramson y colaboradores, *Precalculus*, 2.ª ed., OpenStax, §8.5, «Finding Roots of Complex Numbers»: [texto consultado](https://openstax.org/books/precalculus-2e/pages/8-5-polar-form-of-complex-numbers).
- **Nota:** La unidad trabaja con 90°, 120°, 360°, etc. Ejemplo propio: i = cos 90° + i sen 90° = eⁱ⁽π/2⁾; no se introduce el número 90 sin convertirlo en el exponente de e. No se pide abandonar los grados usados por el curso, solo distinguir ambas notaciones.

### A-ALG-013 · algebra.sistemas-de-ecuaciones · idea dos-rectas · lee y regla.ecuacion/condicion

- **Ubicación:** [`sistemas-de-ecuaciones.js`, L170](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/sistemas-de-ecuaciones.js#L170).
- **Lo que dice el texto:** «Cada ecuación lineal es una recta.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Para ax + by = c pedir que a y b no sean ambos cero. En vez de cocientes, comparar proporcionalidad: dos rectas son coincidentes si (a₂, b₂, c₂) = λ(a₁, b₁, c₁), con λ ≠ 0; son paralelas distintas si (a₂, b₂) = λ(a₁, b₁) pero c₂ ≠ λc₁. Si a₁b₂ − a₂b₁ ≠ 0, se cortan en un punto.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §7.1: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/7-1-systems-of-linear-equations-two-variables).
- **Nota:** La ecuación L172 usa a₁/a₂ = b₁/b₂ ≠ c₁/c₂ sin condiciones. Contraejemplo propio: x = 0 y 2x = 1 son paralelas, pero b₁/b₂ es 0/0. Además, 0x + 0y = 0 representa todo el plano y 0x + 0y = 1 no representa puntos. La clasificación por determinante del generador no es el objeto del hallazgo.

### A-ALG-014 · algebra.programacion-lineal · idea semiplano · regla.texto/condicion

- **Ubicación:** [`programacion-lineal.js`, L187](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js#L187).
- **Lo que dice el texto:** «La recta ax + by = c es su borde, y un punto de prueba decide qué lado cumple.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Pedir (a, b) ≠ (0, 0). Elegir un punto de prueba que no pertenezca a la recta ax + by = c. Si el origen está en ella, usar otro punto. Mantener la distinción correcta entre incluir la frontera con ≤/≥ y excluirla con </>.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §7.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/7-3-systems-of-nonlinear-equations-and-inequalities-two-variables).
- **Nota:** Comprobación propia: al probar (0; 0) en x + y ≤ 0 se obtiene igualdad, que no identifica cuál de los dos lados debe sombrearse. En cambio (1; 0) falla y (−1; 0) cumple. Si a = b = 0, la desigualdad 0 ≤ 1 corresponde a todo el plano, no a un semiplano.

### A-ALG-015 · algebra.programacion-lineal · idea casos-especiales · regla, última oración

- **Ubicación:** [`programacion-lineal.js`, L629](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js#L629).
- **Lo que dice el texto:** «Si dos vértices empatan, todo el lado entre ellos es óptimo.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Si dos vértices alcanzan el mismo valor óptimo de la función objetivo, todos los puntos del segmento que los une son óptimos». Hablar de «lado» cuando son vértices adyacentes. Para decidir el óptimo, comparar con los demás puntos candidatos y verificar acotación de la función.
- **Fuente:** MIT, curso 6.854, *Advanced Algorithms*, edición de 2016, notas 11 «Linear Programming», apartados «Geometry» y «Basic Feasible Solutions»: [convexidad y vértices](https://courses.csail.mit.edu/6.854/16/Notes/n11-lp.html).
- **Nota:** Contraejemplo propio: en 0 ≤ x ≤ 1, 0 ≤ y ≤ 1, para maximizar Z = x + y, (1; 0) y (0; 1) empatan en 1, pero el máximo es 2 en (1; 1). La justificación del segmento, cuando sí son óptimos, es Z((1 − t)P + tQ) = (1 − t)Z(P) + tZ(Q), 0 ≤ t ≤ 1. El ejemplo de `mira` ya había establecido el máximo y no incurre en esta omisión contextual.

### A-ALG-016 · algebra.sucesiones-y-series · idea progresiones · predice, alternativa 10 y su siFuera

- **Ubicación:** [`sucesiones-y-series.js`, L117](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/sucesiones-y-series.js#L117).
- **Lo que dice el texto:** «10 sumaría 2, pero de 4 a 8 se sumó 4: no es aritmética.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Preguntar «¿Se puede determinar un único término siguiente con estos datos?» y responder que falta la regla. Si se conserva la opción 10, explicar «10 es posible con alguna regla, pero no se puede asegurar sin conocerla». La explicación debe cuestionar que sea necesario, no que sea posible.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §9.4: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/9-4-series-and-their-notations).
- **Nota:** Contraejemplo construido para esta revisión: comenzar en 2 y alternar los incrementos +2, +4 produce 2, 4, 8, 10. La respuesta principal «Depende de la regla: 16 o 14 son posibles» es defendible; el defecto está en justificar la exclusión de 10 diciendo que no resulta de una progresión aritmética. La no unicidad se demuestra aquí; no se atribuye este contraejemplo al libro.

### A-ALG-017 · algebra.sucesiones-y-series · idea serie-geometrica · regla.ecuacion/condicion

- **Ubicación:** [`sucesiones-y-series.js`, L829](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/sucesiones-y-series.js#L829).
- **Lo que dice el texto:** «Con |r| ≥ 1 la geométrica no converge»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Si a₁ ≠ 0, la serie geométrica converge exactamente cuando |r| < 1, y entonces suma a₁/(1 − r). Si a₁ = 0 y se define aₙ₊₁ = r·aₙ, todos sus términos son 0 y la suma es 0». También se puede declarar desde el inicio que aquí se estudian progresiones geométricas de primer término no nulo.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §9.4: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/9-4-series-and-their-notations).
- **Nota:** La definición local de `progresiones.lee` dice «cada término es el anterior por un número fijo r» sin excluir a₁ = 0. Bajo esa definición, r = 2 y a₁ = 0 generan sumas parciales siempre iguales a 0. No se acusa un error en las semillas revisadas, cuyos primeros términos son no nulos.

### A-ALG-018 · algebra.exponentes-y-productos-notables · idea leyes-exponentes · regla.ecuacion/condicion

- **Ubicación:** [`exponentes-y-productos-notables.js`, L554](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponentes-y-productos-notables.js#L554).
- **Lo que dice el texto:** «a ≠ 0 con exponente 0 o negativo, con la misma base.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Delimitar estas leyes a exponentes enteros cuando se admiten bases negativas, excluyendo 0⁰ y divisiones entre cero. Para la extensión uniforme a exponentes reales, usar base a > 0. En particular, no aplicar (aᵐ)ⁿ = aᵐⁿ automáticamente con a < 0 y n fraccionario.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.2: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-2-exponents-and-scientific-notation). Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents).
- **Nota:** Contraejemplo propio: ((−1)²)^(1/2) = √1 = 1, mientras que (−1)^(2·(1/2)) = (−1)¹ = −1. Ambas expresiones están definidas en los reales y dan valores distintos. La condición ya excluye parte de los casos de base cero; el defecto aquí es no declarar qué exponentes admite la regla.

### A-ALG-019 · algebra.exponentes-y-productos-notables · idea exponente-fraccionario · regla.condicion

- **Ubicación:** [`exponentes-y-productos-notables.js`, L1425](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponentes-y-productos-notables.js#L1425).
- **Lo que dice el texto:** «a ≥ 0 con n par; con n impar, a puede ser negativo»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Declarar n entero positivo y m entero. Con a > 0 puede usarse aᵐ⁄ⁿ = (ⁿ√a)ᵐ = ⁿ√(aᵐ). Si a = 0, admitir solo m > 0. Con a < 0, trabajar con denominador impar; no extender las transformaciones a raíces pares reales. Conservar la restricción que el texto ya pone al simplificar fracciones con base no negativa.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents). Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.2: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-2-exponents-and-scientific-notation).
- **Nota:** Contraejemplo propio dentro de la condición impresa: a = 0, m = −1, n = 2 llevaría a 0⁻¹ᐟ² = 1/√0, que no está definido. m = 0 produciría 0⁰. No se acusa al ejemplo positivo 8²ᐟ⁶ = 8¹ᐟ³ de ser incorrecto: es correcto. Tampoco se atribuye al módulo una simplificación de fracciones con base negativa que expresamente limita.

### A-ALG-020 · algebra.polinomios · idea grados · regla.texto/condicion

- **Ubicación:** [`polinomios.js`, L1475](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/polinomios.js#L1475).
- **Lo que dice el texto:** «el coeficiente no cuenta.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Primero se reducen términos semejantes. Entre los términos con coeficiente distinto de 0, se calcula el grado sumando los exponentes de sus letras; el grado del polinomio es el mayor. El tamaño o signo de un coeficiente no nulo no cambia el grado». Tratar aparte el polinomio cero; en este nivel puede dejarse su grado sin definir.
- **Fuente:** James Aspnes, *Polynomials*, apuntes docentes de Yale, archivo PineWiki utilizado entre 2003 y 2012, apartado inicial «degree» y §1: [definición con coeficiente no nulo](https://cs.yale.edu/homes/aspnes/pinewiki/Polynomials.html).
- **Nota:** Cuentas propias: 0x⁵ + x = x tiene grado 1, no 5; x³ − x³ + x también tiene grado 1. La precisión importa porque la unidad siguiente completa casilleros con coeficientes cero y varios ejercicios usan parámetros. Los ejemplos numéricos de grado revisados emplean coeficientes no nulos y conservan sus resultados.

### A-ALG-021 · algebra.division-de-polinomios · idea algoritmo · regla.ecuacion/condicion

- **Ubicación:** [`division-de-polinomios.js`, L657](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/division-de-polinomios.js#L657).
- **Lo que dice el texto:** «el divisor d no es el polinomio 0.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** D = d·q + r con d ≠ 0 y «r = 0 o grado(r) < grado(d)». Para escribir grado(q) = grado(D) − grado(d), pedir D ≠ 0 y grado(D) ≥ grado(d). Si grado(D) < grado(d), q = 0 y r = D. Si D = 0, q = r = 0.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §5.4: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/5-4-dividing-polynomials). James Aspnes, *Polynomials*, apuntes docentes de Yale, archivo PineWiki utilizado entre 2003 y 2012, apartado inicial «degree» y §1: [definición con coeficiente no nulo](https://cs.yale.edu/homes/aspnes/pinewiki/Polynomials.html).
- **Nota:** Contraejemplo propio: dividir x + 1 entre x² + 1 da cociente 0 y resto x + 1; no permite asignar al cociente el grado ordinario 1 − 2 = −1. La frase sobre el resto también necesita la alternativa r = 0, porque no se ha definido en la app un grado especial del polinomio nulo.

### A-ALG-022 · algebra.polinomios · idea valor-numerico · ahoraTu, semilla 0, siFuera de la opción 8

- **Ubicación:** [`polinomios.js`, L811](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/polinomios.js#L811).
- **Lo que dice el texto:** «Bien la potencia par. Pero una potencia impar de un negativo es negativa: (−2)³ = −8.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Para P(x) = x² − x + 6 y P(−2), explicar «El cuadrado es 4. En el término −x, sustituir x = −2 da −(−2) = +2. Por eso 4 + 2 + 6 = 12». El feedback debe seguir el término impar que exista realmente en el polinomio generado.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.2: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-2-exponents-and-scientific-notation).
- **Nota:** La cuenta propia confirma que 12 es la respuesta correcta y 8 corresponde a 4 − 2 + 6, es decir, al signo equivocado del término lineal. La igualdad (−2)³ = −8 es verdadera, pero no explica este caso. La rama `casoNegativo` incluye tanto polinomios cúbicos como cuadráticos; el texto fijo del distractor no distingue esos casos. No cambiar la clave correcta.

### A-ALG-023 · algebra.binomio-de-newton · idea termino-general · regla.condicion

- **Ubicación:** [`binomio-de-newton.js`, L1071](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/binomio-de-newton.js#L1071).
- **Lo que dice el texto:** «Con b negativo, el término es negativo cuando k es impar.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «El signo se obtiene de aⁿ⁻ᵏ·bᵏ. Si a > 0 y b < 0, los términos son negativos exactamente cuando k es impar». Si a contiene una variable de signo no fijado, distinguir el signo del coeficiente del valor numérico del término.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §9.6: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/9-6-binomial-theorem).
- **Nota:** Contraejemplo propio: en (−1 − 2)², con a = −1, b = −2, n = 2 y k = 1, el término central es 2(−1)(−2) = +4, aunque k es impar y b es negativo. La fórmula general del término de L1070 sí es correcta.

### A-ALG-024 · algebra.numeros-complejos · idea raices · regla.texto/condicion

- **Ubicación:** [`numeros-complejos.js`, L656](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/numeros-complejos.js#L656).
- **Lo que dice el texto:** «son los vértices de un polígono regular.»
- **Veredicto:** CORREGIR (**leve**).
- **Lo correcto:** «Para n entero positivo, las n raíces distintas de un complejo no nulo están igualmente espaciadas en una circunferencia. Si n ≥ 3, forman los vértices de un polígono regular; con n = 2 son dos puntos opuestos y con n = 1 hay una sola raíz».
- **Fuente:** Jay Abramson y colaboradores, *Precalculus*, 2.ª ed., OpenStax, §8.5, «Finding Roots of Complex Numbers»: [texto consultado](https://openstax.org/books/precalculus-2e/pages/8-5-polar-form-of-complex-numbers).
- **Nota:** Comprobación propia: z² = 1 tiene raíces 1 y −1. La fórmula de raíces y la separación 360°/n son correctas; se precisa únicamente la descripción geométrica y el dominio entero positivo de n.

### A-ALG-025 · algebra.programacion-lineal · idea region-factible · resuelve, semilla 2; ahoraTu y textos alternativos

- **Ubicación:** [`programacion-lineal.js`, L329](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js#L329).
- **Lo que dice el texto:** «(0; 0)   (3,67; 0)   (2; 5)   (0; 5)»
- **Veredicto:** CORREGIR (**leve**).
- **Lo correcto:** Escribir (11/3; 0), o indicar explícitamente que (3,67; 0) es una aproximación. Aplicar el mismo criterio a 4/3 → 1,33 en los textos de otras semillas. Mantener fracciones exactas al comprobar pertenencia a una restricción.
- **Fuente:** Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §7.3: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/7-3-systems-of-nonlinear-equations-and-inequalities-two-variables).
- **Nota:** Cuenta rehecha: con 3x + y ≤ 11, el corte en y = 0 es x = 11/3. El decimal 3,67 da 3·3,67 = 11,01 > 11 y estrictamente está fuera de la región. La respuesta «4 vértices» es correcta; el defecto es la precisión del texto, no el conteo.

## Cobertura por unidad

Todas las semillas consignadas son **0, 1 y 2 en cada generador presente**. Se revisaron también `predice`, sus alternativas y las condiciones de las reglas; no están sumados como ejemplos en estas columnas.

| Unidad | Ideas | Ejemplos fijos | Instancias de resuelve | Instancias de ahoraTu |
|---|---:|---:|---:|---:|
| [`algebra.logica-y-conjuntos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/logica-y-conjuntos.js) | 6 | 0 | 18 | 18 |
| [`algebra.numeros-reales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/numeros-reales.js) | 4 | 0 | 12 | 12 |
| [`algebra.ecuaciones-lineales-y-cuadraticas`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js) | 5 | 0 | 15 | 15 |
| [`algebra.inecuaciones`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/inecuaciones.js) | 4 | 0 | 12 | 12 |
| [`algebra.valor-absoluto-y-radicales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/valor-absoluto-y-radicales.js) | 4 | 0 | 12 | 12 |
| [`algebra.funciones`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/funciones.js) | 6 | 0 | 0 | 18 |
| [`algebra.tipos-de-funciones-e-inversa`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/tipos-de-funciones-e-inversa.js) | 5 | 0 | 0 | 15 |
| [`algebra.exponenciales-y-logaritmos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponenciales-y-logaritmos.js) | 6 | 0 | 18 | 18 |
| [`algebra.numeros-complejos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/numeros-complejos.js) | 6 | 0 | 18 | 18 |
| [`algebra.matrices-y-determinantes`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/matrices-y-determinantes.js) | 5 | 0 | 15 | 15 |
| [`algebra.sistemas-de-ecuaciones`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/sistemas-de-ecuaciones.js) | 5 | 0 | 15 | 15 |
| [`algebra.programacion-lineal`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/programacion-lineal.js) | 4 | 0 | 12 | 12 |
| [`algebra.sucesiones-y-series`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/sucesiones-y-series.js) | 6 | 0 | 18 | 18 |
| [`algebra.exponentes-y-productos-notables`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/exponentes-y-productos-notables.js) | 3 | 45 | 9 | 9 |
| [`algebra.productos-notables`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/productos-notables.js) | 5 | 75 | 15 | 15 |
| [`algebra.polinomios`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/polinomios.js) | 6 | 90 | 18 | 18 |
| [`algebra.division-de-polinomios`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/division-de-polinomios.js) | 6 | 90 | 18 | 18 |
| [`algebra.factorizacion`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/factorizacion.js) | 6 | 90 | 18 | 18 |
| [`algebra.ecuaciones-polinomiales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/ecuaciones-polinomiales.js) | 6 | 90 | 18 | 18 |
| [`algebra.binomio-de-newton`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/binomio-de-newton.js) | 6 | 90 | 18 | 18 |
| **Total** | **104** | **570** | **279** | **312** |

### Ideas sin observaciones confirmadas

«Sin observaciones» se limita al texto, ejemplos y semillas descritos. Las ideas con una duda se distinguen de las que no tuvieron observaciones; las ideas con hallazgos remiten a sus fichas.

- **Unidad algebra.logica-y-conjuntos:** ideas 1 (`condicional`), 2 (`equivalencias`), 3 (`operaciones`), 4 (`potencia`), 5 (`cuantificadores`) sin observaciones. Dudas: 6 (`certezas`, D2).
- **Unidad algebra.numeros-reales:** ideas 1 (`orden`), 2 (`intervalos`), 3 (`acotados`) sin observaciones. Hallazgos: A-ALG-008.
- **Unidad algebra.ecuaciones-lineales-y-cuadraticas:** ideas 1 (`balanza`), 2 (`dividir-entre-x`), 3 (`discriminante`), 4 (`suma-producto`), 5 (`planteo`) sin observaciones.
- **Unidad algebra.inecuaciones:** ideas 1 (`lineales`), 2 (`cuadraticas`), 3 (`puntos-criticos`), 4 (`fraccionarias`) sin observaciones.
- **Unidad algebra.valor-absoluto-y-radicales:** ideas 1 (`distancia`), 2 (`casos-absoluto`), 3 (`radical-ecuacion`), 4 (`radical-inecuacion`) sin observaciones.
- **Unidad algebra.funciones:** ideas 1 (`dominio-rango`), 2 (`cuadratica`), 3 (`especiales`), 4 (`composicion`), 6 (`polinomial`) sin observaciones. Hallazgos: A-ALG-009.
- **Unidad algebra.tipos-de-funciones-e-inversa:** ideas 1 (`paridad`), 2 (`monotona`), 3 (`inyectiva`), 4 (`inversa`), 5 (`modelacion`) sin observaciones.
- **Unidad algebra.exponenciales-y-logaritmos:** ideas 2 (`logaritmo`), 4 (`logaritmica`), 5 (`ecuaciones`), 6 (`inecuaciones`) sin observaciones. Hallazgos: A-ALG-010, A-ALG-011.
- **Unidad algebra.numeros-complejos:** ideas 1 (`por-i-gira`), 2 (`forma-binomica`), 3 (`conjugado-modulo`), 6 (`regiones`) sin observaciones. Hallazgos: A-ALG-012, A-ALG-024.
- **Unidad algebra.matrices-y-determinantes:** ideas 1 (`fila-por-columna`), 2 (`tipos-traza-transpuesta`), 3 (`determinante-area`), 4 (`inversa-adjunta`), 5 (`rango`) sin observaciones.
- **Unidad algebra.sistemas-de-ecuaciones:** ideas 2 (`gauss`), 3 (`cramer`), 4 (`rouche`) sin observaciones. Hallazgos: A-ALG-005, A-ALG-013.
- **Unidad algebra.programacion-lineal:** ideas 3 (`recta-de-nivel`) sin observaciones. Hallazgos: A-ALG-001, A-ALG-006, A-ALG-007, A-ALG-014, A-ALG-015, A-ALG-025.
- **Unidad algebra.sucesiones-y-series:** ideas 2 (`limite`), 3 (`recurrencia`), 4 (`gauss`), 5 (`telescopica`) sin observaciones. Hallazgos: A-ALG-016, A-ALG-017.
- **Unidad algebra.exponentes-y-productos-notables:** Sin ideas adicionales libres de observaciones. Hallazgos: A-ALG-002, A-ALG-018, A-ALG-019.
- **Unidad algebra.productos-notables:** ideas 1 (`cuadrado-suma`), 2 (`suma-por-diferencia`), 3 (`cubo-binomio`), 4 (`radicales-dobles`), 5 (`racionalizar`) sin observaciones.
- **Unidad algebra.polinomios:** ideas 1 (`terminos-semejantes`), 5 (`igualdad`), 6 (`operaciones`) sin observaciones. Hallazgos: A-ALG-020, A-ALG-022. Dudas: 4 (`completo-ordenado`, D1).
- **Unidad algebra.division-de-polinomios:** ideas 2 (`horner`), 3 (`ruffini`), 4 (`divisor-k`), 5 (`teorema-resto`) sin observaciones. Hallazgos: A-ALG-004, A-ALG-021.
- **Unidad algebra.factorizacion:** ideas 3 (`aspa-simple`), 4 (`aspa-doble`), 5 (`teorema-factor`), 6 (`mcd-mcm`) sin observaciones. Hallazgos: A-ALG-003. Dudas: 1 (`factor-comun`, D4).
- **Unidad algebra.ecuaciones-polinomiales:** ideas 1 (`grado-raices`), 2 (`viete`), 3 (`raices-racionales`), 4 (`conjugadas`), 5 (`cambio-de-variable`), 6 (`binomica`) sin observaciones.
- **Unidad algebra.binomio-de-newton:** ideas 1 (`pascal-elecciones`), 3 (`termino-buscado`), 4 (`suma-coeficientes`), 6 (`potencia-trinomio`) sin observaciones. Hallazgos: A-ALG-023. Dudas: 5 (`exponente-no-natural`, D3).
## Límites y puntos de continuación

- Se revisaron los **1 161 ejemplos e instancias** del alcance declarado; el muestreo 0–2 no demuestra la corrección de todas las ramas ni de todas las semillas posibles. Cuando una lectura del generador reveló un defecto de otra rama, se identificó explícitamente.
- No se detectaron otras discrepancias de cálculo en ese conjunto además de los problemas descritos. Esto no convierte las reglas con condiciones omitidas en reglas válidas: deben atenderse sus fichas aunque las semillas elegidas den respuestas correctas.
- Las incidencias de texto alternativo requieren, tras la corrección, comprobar además su presentación efectiva en la app. Esa comprobación corresponde a la aplicación del cambio.
- Se pudo leer la totalidad de los 20 módulos de álgebra. Algunos accesos iniciales a rutas antiguas de AATA y al PDF de *Convex Optimization* de Stanford no abrieron; no sustentan ningún veredicto. Las referencias que sí sustentan las fichas se consultaron en las direcciones enlazadas.
- No se verificó una convención oficial peruana para la duda D1. No se extrapola una convención extranjera para marcarla como error.
- Siguiente archivo en el orden del encargo: `A-aritmetica.md`. El resumen global `00-resumen.md` corresponde al cierre de todos los bloques y no forma parte de esta primera entrega.

## Dudas

Estas cuatro entradas **no son CORREGIR y no se incluyen en los 25 hallazgos**.

### D1 · «Polinomio completo» frente a «completar su representación».

- **Unidad e idea:** `algebra.polinomios`, `completo-ordenado` ([módulo auditado](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/polinomios.js)).
- La unidad admite casilleros de coeficiente 0 al describir y contar los términos de un polinomio completo. Conviene distinguir el polinomio que tiene presentes todas las potencias con coeficientes no nulos de escribir una lista completa de coeficientes para dividir. No se marca CORREGIR porque hace falta contrastar expresamente la convención de un texto oficial peruano y el uso de «término» en este modelo de casilleros. No se verificó esa fuente peruana en esta entrega. Los conteos del modelo de casilleros sí son coherentes con la interpretación que usa el código.

### D2 · Cancelación de recorridos de parentesco.

- **Unidad e idea:** `algebra.logica-y-conjuntos`, `certezas` ([módulo auditado](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/logica-y-conjuntos.js)).
- En `resuelve`, rama de parentescos, L913: «Subir después de bajar deshace la bajada». Es válida para volver por la misma arista de un árbol familiar identificado; no basta para resolver cualquier frase de parentesco contando generaciones. Por ejemplo, «el padre de mi hijo» no identifica necesariamente al hablante si no se conoce su relación concreta. Las cadenas revisadas no produjeron una clave incorrecta. Se deja como duda sobre el alcance de la frase y las convenciones implícitas del árbol; no se cuenta como error confirmado de una respuesta.

### D3 · Extremos del intervalo en el binomio generalizado.

- **Unidad e idea:** `algebra.binomio-de-newton`, `exponente-no-natural` ([módulo auditado](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/binomio-de-newton.js)).
- El ejemplo fijo 10, L1967, dice: «La suma sirve solo si x está entre −1 y 1». Para x = 3, la respuesta «No sirve» es correcta. La palabra «entre» no especifica los extremos y el enunciado general de convergencia debe distinguir el intervalo abierto donde se garantiza la expansión de los extremos, que requieren análisis separado según el exponente. Se deja como duda de alcance de esa redacción, sin presentar como erróneo el cálculo de √4 del ejemplo. Referencia para esa distinción: Gilbert Strang y Edwin Herman, *Calculus*, vol. 2, OpenStax, §6.4, «Working with Taylor Series», edición web: [serie binomial e intervalos de convergencia](https://openstax.org/books/calculus-volume-2/pages/6-4-working-with-taylor-series).

### D4 · «Ancho más grande» y factor común.

- **Unidad e idea:** `algebra.factorizacion`, `factor-comun` ([módulo auditado](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/d3f82a38dae003485efe99d43fed6a2318aea638/contenido/teoria/algebra/factorizacion.js)).
- El ejemplo fijo 1, L517, pregunta por el mayor ancho de un pasadizo de área 6x² + 9x y obtiene 3x. La factorización 3x(2x + 3) es correcta. Como modelo de factor común monomial entero, la respuesta está bien; como optimización geométrica libre, necesita precisar qué anchos y colocaciones de piezas se admiten. Se deja como duda porque el recurso visual puede transmitir restricciones adicionales que esta auditoría textual no comprobó en pantalla. Sugerencia editorial: «Entre los anchos monomiales que dividen ambos términos con coeficientes enteros, halla el factor común». Referencia del procedimiento algebraico: Jay Abramson y colaboradores, *College Algebra*, 2.ª ed., OpenStax, 2021, §1.5: [texto consultado](https://openstax.org/books/college-algebra-2e/pages/1-5-factoring-polynomials).
