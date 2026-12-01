# Encargo 4 · Bloque A · Aritmética, parte 1: numeración y cuatro operaciones

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36). Los enlaces al texto fijan este commit.
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-1.md`.
- **Cobertura de esta parte:** 2 unidades, 12 ideas, 180 ejemplos fijos y 72 instancias generadas: 36 de `resuelve` y 36 de `ahoraTu`, semillas 0, 1 y 2.
- **Resultado:** 5 propuestas CORREGIR: **0 graves, 3 medias y 2 leves**. No se encontraron respuestas finales incorrectas ni alternativas correctas duplicadas en los problemas comprobados.
- **Pendiente del curso:** las otras 17 unidades. Esta entrega no declara terminada aritmética.

## Tabla de CORREGIR

Se conserva el criterio de A-algebra.md: condición omitida o explicación ambigua, **media**; precisión menor de redacción con procedimiento y resultado correctos, **leve**. Las repeticiones de un defecto se agrupan.

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-001 | **media** | `numeracion` · `descomposicion` | El aumento del valor al cambiar de base necesita al menos dos cifras |
| A-ARI-002 | **media** | `cuatro-operaciones` · `cifras-producto` | La regla para las cifras del cociente omite el caso A < B |
| A-ARI-003 | **media** | `cuatro-operaciones` · `cifras-producto` | El desarrollo cambia A de cinco a siete cifras sin anunciarlo |
| A-ARI-004 | **leve** | `cuatro-operaciones` · `prestamo` | En 6000, a la izquierda de las unidades hay dos ceros, no tres |
| A-ARI-005 | **leve** | `cuatro-operaciones` · `cifras-ocultas` | Distinguir prestar de pedir prestado en dos soluciones |

## Alcance y método

Se revisaron los textos, condiciones, ecuaciones, enunciados, soluciones, claves y explicaciones de alternativas de los momentos presentes de `lee`, `predice`, `mira`, `regla`, `resuelve` y `ahoraTu`. Se leyeron y recalcularon los 15 ejemplos fijos de cada una de las 12 ideas. Además, se materializaron y comprobaron las semillas 0, 1 y 2 de ambos generadores de cada idea. Las 72 instancias son llamadas, no necesariamente problemas todos distintos.

Para comprobar las cuentas se usaron descomposición por potencias de la base, operaciones inversas, restricciones de las cifras, extremos de los intervalos y conteos por bloques. La respuesta emitida por la app no se tomó como prueba de sí misma. Se contrastaron las reglas con fuentes primarias; los contraejemplos y las demostraciones particulares de este informe son propios.

La revisión es conceptual y textual. No es una prueba visual, de interacción, de rendimiento ni de lector de pantalla. No se auditó `mundo`, el glosario ni la evidencia empírica de errores de aprendizaje. No se modificó la app.

Se divide el curso en partes para entregar cada grupo comprobado sin esperar a terminar sus 19 unidades. La siguiente parte comienza en `divisibilidad`.

## Fichas

### A-ARI-001 · aritmetica.numeracion · idea descomposicion · regla.texto

- **Ubicación:** [numeracion.js, L979](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeracion.js#L979).
- **Lo que dice el texto:** «Las mismas cifras valen más en una base mayor.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Si un numeral tiene al menos dos cifras, empieza con una cifra distinta de cero y sus cifras son válidas en ambas bases, mantenerlas en el mismo orden y aumentar la base aumenta su valor. Un numeral de una sola cifra conserva su valor».
- **Fuente:** Thorsten Thormählen, *Technical Computer Science: Number Representations*, 21-10-2025, parte 2, capítulo 1, sección «Positional Notation: B-Adic Representation»: [apuntes del autor, Universität Marburg](https://www.mathematik.uni-marburg.de/~thormae/lectures/ti1/ti_2_1_eng_web.html). Expresa el valor mediante la suma de las cifras multiplicadas por las potencias de la base.
- **Nota:** Contraejemplo propio al enunciado sin condición: 3₍4₎ = 3₍5₎ = 3. En cambio, 13₍4₎ = 7 y 13₍5₎ = 8. En una escritura de dos o más cifras con primera no nula, al menos un término de potencia positiva aumenta y ninguno disminuye. La fórmula para tres cifras y las cuentas de la unidad son correctas; el ajuste afecta a la generalización verbal.

### A-ARI-002 · aritmetica.cuatro-operaciones · idea cifras-producto · regla.texto y regla.ecuacion

- **Ubicación:** [cuatro-operaciones.js, L3194](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L3194).
- **Lo que dice el texto:** «Cociente entero: las de A menos las de B, o una más.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Trabajamos con enteros positivos. Si A ≥ B, el cociente entero tiene tantas cifras como la cantidad de cifras de A menos la de B, o una más. Si A < B, el cociente entero es 0 y se escribe con una cifra. El divisor B no puede ser 0». Mantener la regla del producto para factores enteros positivos.
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Prealgebra*, 2.ª ed., OpenStax, 2020, §1.5, «Divide Whole Numbers»: [división y comprobación mediante cociente, divisor y resto](https://openstax.org/books/prealgebra-2e/pages/1-5-divide-whole-numbers). Thormählen (2025), sección de notación posicional citada en A-ARI-001, para la representación por cifras. La deducción de las cotas y el contraejemplo siguientes son propios.
- **Nota:** Con A = 7 y B = 100, la resta de cantidades de cifras es 1 − 3 = −2: la frase daría −2 o −1 cifras. En realidad, 7 = 100 × 0 + 7 y el cociente se escribe 0. Si A ≥ B > 0, el cociente es al menos 1. Para m cifras en A y n en B, las cotas de A/B permiten m − n o m − n + 1 cifras, descartando la cantidad cero cuando m = n. Los ejercicios revisados usan dividendos de más cifras que sus divisores y sus claves sí son correctas.

### A-ARI-003 · aritmetica.cuatro-operaciones · idea cifras-producto · mira, pasos 1 y 5–6

- **Ubicación:** [cuatro-operaciones.js, L3182](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L3182) y [L3188](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L3188).
- **Lo que dice el texto:** «A tiene 5 cifras y B, 3: se miran el menor y el mayor.» Después: «Cociente entero, sin decimales: 1 000 000 ÷ 999 da 1 001 y sobra 1.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** Anunciar el cambio: «Ahora retomamos la pregunta inicial: A tiene 7 cifras y B, 3». Entonces pueden conservarse los cocientes 1001 y 99 999. Otra opción es mantener A de cinco cifras en todo `mira`: el menor cociente sería 10, el mayor 999, y tendría dos o tres cifras.
- **Fuente:** Marecek, Anthony-Smith y Mathis (2020), *Prealgebra*, 2.ª ed., §1.5, [procedimiento y comprobación de la división](https://openstax.org/books/prealgebra-2e/pages/1-5-divide-whole-numbers).
- **Nota:** Cuentas propias si se conserva el dato inicial: 10 000 = 999 × 10 + 10; 99 999 = 100 × 999 + 99. Las cuentas que actualmente aparecen para siete cifras también son correctas. El problema es el cambio silencioso del intervalo de A dentro del desarrollo, no una división mal calculada. `predice` sí declara siete cifras.

### A-ARI-004 · aritmetica.cuatro-operaciones · idea prestamo · ejemplo fijo 11, solucion

- **Ubicación:** [cuatro-operaciones.js, L1005](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L1005).
- **Lo que dice el texto:** «Unidades: 0 no alcanza para 7 y los tres ceros de la izquierda no tienen qué prestar.»
- **Veredicto:** CORREGIR (**leve**).
- **Lo correcto:** «Unidades: 0 no alcanza para 7. Las decenas y las centenas también están en 0, así que se abre un cajón de los millares».
- **Fuente:** Marecek, Anthony-Smith y Mathis (2020), *Prealgebra*, 2.ª ed., §1.3, «Subtract Whole Numbers», procedimiento de reagrupación y ejemplos con ceros: [texto del editor](https://openstax.org/books/prealgebra-2e/pages/1-3-subtract-whole-numbers).
- **Nota:** 6000 tiene tres ceros en total, pero solo dos a la izquierda de sus unidades. La reagrupación da 5 millares, 9 centenas, 9 decenas y 10 unidades. La resta 6000 − 2347 = 3653 y su alternativa D son correctas.

### A-ARI-005 · aritmetica.cuatro-operaciones · idea cifras-ocultas · ejemplos fijos 11 y 15, solucion

- **Ubicación:** [cuatro-operaciones.js, L1853](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L1853), [L1854](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L1854) y [L1900](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/cuatro-operaciones.js#L1900).
- **Lo que dice el texto:** «si las decenas prestaran otra vez»; «Arriba quedó con 1 menos: no alcanza, presta otra vez y da 9».
- **Veredicto:** CORREGIR (**leve**).
- **Lo correcto:** En E11: «Si las decenas pidieran prestada una centena, quedaría 7 − 1 − 6 = 0 en las centenas». En E15: «Después de prestar una decena a las unidades, la columna de las decenas pide prestada una centena: recibe 10 decenas y la diferencia en esa columna es 9». En L1853, sustituir «Si no presta otra vez» por «Si no pide prestado a las centenas».
- **Fuente:** Marecek, Anthony-Smith y Mathis (2020), *Prealgebra*, 2.ª ed., §1.3, procedimiento de reagrupación: [texto del editor](https://openstax.org/books/prealgebra-2e/pages/1-3-subtract-whole-numbers).
- **Nota:** En el segundo intercambio, las centenas entregan y las decenas reciben. Las ecuaciones de los ejemplos reflejan bien esa operación; sus claves no cambian. E11: 798 − 609 = 189 y las cifras ocultas suman 9 + 0 + 1 = 10. E15: 5b2 − 2b5 = 297, para cualquier cifra b; la cifra oculta del resultado es 2.

## Cobertura y resultados conservables

| Unidad | Ideas | Ejemplos fijos | Resuelve, semillas 0–2 | Ahora tú, semillas 0–2 |
|---|---:|---:|---:|---:|
| `numeracion` | 5 | 75 | 15 | 15 |
| `cuatro-operaciones` | 7 | 105 | 21 | 21 |
| **Total de esta parte** | **12** | **180** | **36** | **36** |

Cada fila siguiente corresponde a una idea completa y comprende sus 15 ejemplos fijos.

| Unidad · idea | Resultado de la revisión |
|---|---|
| `numeracion.agrupar` | Correctos los agrupamientos, las cifras permitidas y el ejemplo del reloj; no tratar horas:minutos como un numeral decimal |
| `numeracion.descomposicion` | Descomposiciones, comparaciones y cálculos correctos; precisar únicamente la generalización A-ARI-001 |
| `numeracion.cambio-base` | Conversiones correctas, restos menores que la base y lectura inversa de los restos |
| `numeracion.base-desconocida` | Bases y cifras admisibles comprobadas; se excluyen cifras iguales o mayores que la base |
| `numeracion.conteo-cifras` | Correctos conteos inclusivos, bloques de longitud e inversión del total de cifras |
| `cuatro-operaciones.otras-bases` | Correctas sumas, llevadas múltiples y bases desconocidas |
| `cuatro-operaciones.prestamo` | Correctas restas y cadenas de préstamos; detalle A-ARI-004 |
| `cuatro-operaciones.complemento` | Correctos complementos decimales y en otras bases, incluidos ceros finales |
| `cuatro-operaciones.cifras-ocultas` | Cifras y claves correctas; ajustar el vocabulario de A-ARI-005 |
| `cuatro-operaciones.multiplicar-partes` | Correctos productos y variaciones de uno o ambos factores; se incluye el término del aumento simultáneo |
| `cuatro-operaciones.defecto-exceso` | Correctos cocientes, restos y repartos; conservar la distinción ya presente entre división exacta e inexacta |
| `cuatro-operaciones.cifras-producto` | Correctas respuestas de los ejercicios y cotas de potencias; precisar dominio y transición de A-ARI-002/003 |

### Registro de las semillas mínimas

Cada terna está en el orden **0; 1; 2**. Las bases aparecen entre paréntesis cuando la respuesta es un numeral en otra base. Se registran los resultados comprobados, no solo que la función logró ejecutarse.

| Unidad · idea | Resuelve | Ahora tú |
|---|---|---|
| `numeracion.agrupar` | 44 = 230(4); 29 = 104(5); 26 = 101(5) | 1051(5) no es válido; base mínima 6 para 250; 255(6) + 1 = 300(6) |
| `numeracion.descomposicion` | Aumentos 26; 26; 70 | 203(6) = 75; 133(5) = 43; descomposición por potencias de 6 correcta |
| `numeracion.cambio-base` | 200(4) = 40(8); 232(5) = 151(6); 412(5) = 255(6) | 174 = 256(8); 222(4) = 46(9); 103 = 251(6), suma de cifras 8 |
| `numeracion.base-desconocida` | Bases 8; 5; 8 | Base 9; 13(5) = 8; máximo 52 |
| `numeracion.conteo-cifras` | 753; 184; 98 cifras | 834 cifras; último boleto 589; 294 numerales |
| `cuatro-operaciones.otras-bases` | 1241(6); 412(8); 1202(3) | Llevada 2; 2101(4); base 7 |
| `cuatro-operaciones.prestamo` | 104(6); 154(8); 118(9) | 1459; 2123(8); 3 aperturas |
| `cuatro-operaciones.complemento` | 3610; 8600; 8200 | 35 697; 6(7); 403 |
| `cuatro-operaciones.cifras-ocultas` | Cifras (5,5); (7,9); (5,9) | 4; 2; 396 |
| `cuatro-operaciones.multiplicar-partes` | 244(6); 115(8); 152(9) | 21 bolsas; aumento 10; producto 725 |
| `cuatro-operaciones.defecto-exceso` | 355; 239; 229 | Faltan 4; dividendo 615; resto 2 |
| `cuatro-operaciones.cifras-producto` | Siempre cabe: 7–8; 6–7; 7–8 cifras | 9–10; 5–6; 19–23 cifras |

**Comprobaciones que conviene conservar.** En `defecto-exceso`, E11 obtiene seis nietos y 61 caramelos aunque sobran siete al dar nueve por nieto: es correcto, porque ese reparto no se describe como el máximo reparto posible. No imponer indebidamente r < d a cualquier sobrante de un reparto elegido; esa restricción corresponde al resto de la división euclídea. E4 de la misma idea sí limita r + rₑ = d a la división inexacta.

En `cifras-producto`, E11 trata cinco factores, A²B³: con A de tres cifras y B de dos, las posibilidades van de ocho a doce cifras. No aplicar mecánicamente «la suma o una menos» a más de dos factores. En `complemento`, 661(7) + 6(7) = 1000(7): el complemento puede tener menos cifras que el número original.

## Dudas y límites

No queda una duda matemática abierta sobre las cinco correcciones propuestas. Las semillas 0, 1 y 2 no prueban todos los valores que pueden generar las plantillas; las conclusiones sobre claves se limitan a los casos examinados. La revisión de los generadores no sustituye una prueba de su interfaz.

No se atribuye este diagnóstico a un examen peruano ni se afirma una frecuencia empírica del error del alumnado: eso pertenece a los bloques C y D. Las fuentes citadas sustentan las reglas matemáticas, no estadísticas de estudiantes peruanos.

## Continuación pendiente

La siguiente entrega comienza por `divisibilidad`, seguida de `numeros-primos-y-divisores`, `mcd-y-mcm`, `numeros-racionales`, `potenciacion-y-radicacion`, `sucesiones-y-series` y `razonamiento-numerico`. Después quedan razones, magnitudes proporcionales, porcentajes, interés, mezclas, lógica, conjuntos, estadística, combinatoria y probabilidades. La cantidad de partes se ajustará al volumen comprobado; este archivo no cubre esas unidades.
