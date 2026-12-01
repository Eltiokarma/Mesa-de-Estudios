# Encargo 4 · Bloque A · Aritmética, parte 4: potenciación, radicación y sucesiones

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-4.md`.
- **Cobertura:** 2 unidades, 11 ideas, 90 ejemplos fijos y 66 instancias generadas: semillas 0, 1 y 2 de `resuelve` y `ahoraTu` en cada idea. `sucesiones-y-series` no trae un banco adicional de ejemplos fijos.
- **Resultado:** 7 fichas CORREGIR: **3 graves, 4 medias y 0 leves**. Los tres graves están en explicaciones; no se hallaron claves numéricas incorrectas bajo las condiciones del modelo previsto.
- **Acumulado de las partes 1–4:** 8 de las 19 unidades, 47 ideas, 630 ejemplos fijos y 282 instancias generadas. Faltan 11 unidades de aritmética.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-017 | **grave** | `sucesiones-y-series` · `progresion-aritmetica` | Dividir 39 entre 3 cuenta saltos desde 0, no los términos incluyendo el 0 |
| A-ARI-018 | **grave** | `sucesiones-y-series` · `suma-infinita` | Una serie divergente no necesariamente crece sin parar |
| A-ARI-019 | **grave** | `potenciacion-y-radicacion` · `perfectos` | El feedback atribuye al caso generado exponentes que ya cumplían; ninguno cumple |
| A-ARI-020 | **media** | `sucesiones-y-series` · `diferencias` | Para afirmar grado exactamente k, la diferencia constante debe ser distinta de cero |
| A-ARI-021 | **media** | `sucesiones-y-series` · `suma-infinita` | Términos redondeados se presentan como términos exactos de una serie geométrica |
| A-ARI-022 | **media** | `potenciacion-y-radicacion` · `perfectos` | Declarar que el multiplicador o divisor mínimo es un entero positivo |
| A-ARI-023 | **media** | `potenciacion-y-radicacion` · `aproximadas` | El error del extremo superior puede igualar el paso si la raíz es exacta |

## Alcance y método

Se leyeron `lee`, `predice`, `mira`, `regla`, todos los ejemplos fijos de potenciación y radicación y las seis instancias generadas por idea en ambas unidades. Se revisaron datos, pasos, claves, alternativas y sus explicaciones. Cada cuenta se rehízo mediante factorización, potencias enteras, cotas consecutivas, conteo inclusivo, diferencias y sumas de progresiones. Un cálculo independiente en Node contrastó multiplicadores, raíces, intervalos y sumas parciales; se ejecutó fuera de la app.

No se auditaron `mundo`, el glosario como bloque independiente ni el funcionamiento visual de `juega`. No se modificó código de la app. Las semillas revisadas son la muestra mínima pedida, no todas las posibles.

## Fichas

### A-ARI-017 · aritmetica.sucesiones-y-series · idea progresion-aritmetica · predice y ahoraTu

- **Ubicación:** [sucesiones-y-series.js, L107](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/sucesiones-y-series.js#L107), alternativa `divide`; también L172, feedback de la misma alternativa generada.
- **Lo que dice el texto:** «39 ÷ 3 serían los términos si se contara desde 0 de 3 en 3.» En el generador: «Eso cuenta desde 0, no desde el primer término.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «39 ÷ 3 da los 13 saltos desde 0 hasta 39. Si incluyes ambos extremos, hay 14 términos. Para contar los términos de esta progresión, resta el primero al último, divide entre la diferencia y suma 1.» Para el feedback generado: «Dividir el último término entre la diferencia no cuenta esta lista. Primero resta el término inicial; después cuenta los saltos y añade el primer término.»
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, §13.2, «Using Explicit Formulas for Arithmetic Sequences»: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/13-2-arithmetic-sequences). La enumeración siguiente es una comprobación propia.
- **Nota:** `0, 3, 6, …, 39` contiene 14 términos. Trece sería el número de términos de `3, 6, …, 39`. En `ahoraTu`, semilla 2, la lista `14, 16, …, 30` tiene 9 términos; el distractor 15 tampoco cuenta `0, 2, …, 30`, que tiene 16. En la semilla 0, dividir 87 entre 4 y redondear ni siquiera corresponde a una progresión que termine exactamente en 87 empezando en 0. Las claves correctas se conservan; lo falso es la explicación del distractor.

### A-ARI-018 · aritmetica.sucesiones-y-series · idea suma-infinita · resuelve, lee y regla

- **Ubicación:** [sucesiones-y-series.js, L683](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/sucesiones-y-series.js#L683), paso de regla de `resuelve`; revisar también `lee`, L630, y la condición de `regla`, L668.
- **Lo que dice el texto:** «Si la razón está entre −1 y 1, los términos se achican tan rápido que la suma se acerca a un valor. Si no, crece sin parar.» En `lee`: «Cuando una suma se acerca tanto como quieras a un número sin pasarlo, ese número es su límite.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «En una serie geométrica con primer término distinto de cero, las sumas parciales se acercan a un valor finito si |r| < 1. Ese valor es a₁/(1−r). Si |r| ≥ 1, no se acercan a un valor finito: pueden crecer, alternar o variar sin estabilizarse.» Definir límite con las sumas parciales: «Desde cierto punto pueden quedar tan cerca de ese número como quieras». Quitar «sin pasarlo» como requisito general. Si todos los términos son cero, la suma es cero.
- **Fuente:** Gilbert Strang y Edwin “Jed” Herman, *Calculus*, volumen 2, OpenStax, 2016, §5.2, definición de convergencia de series, ejemplo 5.7 y apartado «Geometric Series»: [texto](https://openstax.org/books/calculus-volume-2/pages/5-2-infinite-series).
- **Nota:** Contraejemplos propios: con a₁ = 1 y r = −1, las sumas parciales son `1, 0, 1, 0, …`: no convergen y tampoco crecen sin parar. Con r = −2 son `1, −1, 3, −5, …`: oscilan con amplitud creciente. Con r = −1/2 son `1, 1/2, 3/4, 5/8, …` y se acercan a 2/3 pasando de un lado al otro. El ejemplo inicial de sumar mitades positivas sí se aproxima por debajo; esa propiedad del ejemplo no define todos los límites. La condición del primer término no nulo evita además declarar divergente la serie de puros ceros.

### A-ARI-019 · aritmetica.potenciacion-y-radicacion · idea perfectos · ahoraTu, semilla 2

- **Ubicación:** [potenciacion-y-radicacion.js, L214](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/potenciacion-y-radicacion.js#L214), alternativa `todos`.
- **Lo que dice el texto:** «Partir 2 268 = 2² × 3⁴ × 7 está bien, pero multiplicar por todos los primos sube también los exponentes que ya cumplían.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «Separaste bien los primos. Multiplicar una vez por cada uno deja exponentes 3, 5 y 2. Para obtener un cubo, todos deben ser múltiplos de 3: faltan los factores 2 × 3² × 7².»
- **Fuente:** Karl-Dieter Crisman, *Number Theory: In Context and Interactive*, edición 2024, §6.3.1, definición 6.3.1 y teorema 6.3.2: [factorización prima](https://math.gordon.edu/ntic/ntic/section-fta.html). El criterio de divisibilidad de los exponentes y su aplicación se deducen de la unicidad de esa factorización.
- **Nota:** Se pide un **cubo**, y los exponentes iniciales 2, 4 y 1 no son múltiplos de 3: ninguno «ya cumplía». Multiplicar por 42 produce `2³ × 3⁵ × 7²`, que no es cubo. La clave 882 sí es correcta: `2 268 × 882 = 2 000 376 = 126³`. El feedback genérico puede describir otros casos, pero enseña una afirmación matemática falsa en esta instancia. Debe explicar el incumplimiento efectivamente presente, sin atribuir al alumno un error que los datos no muestran.

### A-ARI-020 · aritmetica.sucesiones-y-series · idea diferencias · regla

- **Ubicación:** [sucesiones-y-series.js, L556](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/sucesiones-y-series.js#L556).
- **Lo que dice el texto:** «Si las diferencias de orden k son constantes, la sucesión se modela con un polinomio de grado k.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si suponemos que las diferencias de orden k siguen siendo constantes y distintas de cero, el modelo polinómico tiene grado k. Si esa constante es cero, basta un grado menor; también puede tratarse del polinomio nulo.» Conservar la advertencia que ya sigue en la app: pocos términos no fijan una sola regla.
- **Fuente:** Pamini Thangarajah, Mount Royal University, *Mathematical Reasoning*, borrador web sin año editorial declarado, versión consultada el 1 de diciembre de 2026, §3.4, definición del operador diferencia y reglas de linealidad: [texto](https://math.libretexts.org/Courses/Mount_Royal_University/Mathematical_Reasoning/3%253A_Number_Patterns/3.4%253A_Finite_Difference_Calculus). Se utiliza únicamente ese apartado y la identidad Δᵏnᵏ = k!; la comprobación de grado siguiente es propia.
- **Nota:** Para `aₙ = 3n + 1`, los términos `4, 7, 10, 13, …` tienen primeras diferencias 3 y segundas diferencias 0. Las segundas son constantes, pero el grado es 1, no 2. En un polinomio de grado k y coeficiente principal c distinto de cero, cada diferencia reduce el grado en uno y la diferencia k es la constante no nula k!c. Las instancias generadas revisadas tienen coeficiente cuadrático no nulo y sus respuestas son correctas.

### A-ARI-021 · aritmetica.sucesiones-y-series · idea suma-infinita · resuelve y ahoraTu

- **Ubicación:** [sucesiones-y-series.js, L679](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/sucesiones-y-series.js#L679), enunciado generado de `resuelve`; `ahoraTu`, L704.
- **Lo que dice el texto:** `resuelve`, semilla 0: «¿A qué valor se acerca la suma infinita 5 + 3,75 + 2,813 + …?» `ahoraTu`, semilla 1: «¿A qué valor se acerca la suma infinita 6 + 4 + 2,667 + …?»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Declarar la regla exacta: «Una serie geométrica tiene primer término 5 y razón 3/4. ¿Cuál es su suma infinita?» Se puede mostrar `5 + 15/4 + 45/16 + …`. Para el segundo caso, declarar primer término 6 y razón 2/3; mostrar `6 + 4 + 8/3 + …`. Si se muestran decimales redondeados, identificarlos como aproximaciones.
- **Fuente:** Strang y Herman, *Calculus*, volumen 2, OpenStax, 2016, §5.2, «Geometric Series»: [definición y suma](https://openstax.org/books/calculus-volume-2/pages/5-2-infinite-series). Los cocientes y los redondeos siguientes se comprobaron directamente.
- **Nota:** El tercer término exacto del primer modelo es 2,8125, no 2,813. Los cocientes sucesivos de los números escritos son 0,75 y aproximadamente 0,750133; no coinciden. En el segundo, el tercer término es 8/3, no 2,667. Las claves **20** y **18** corresponden a los modelos geométricos previstos; no se pueden deducir exactamente de una lista redondeada sin declarar cómo continúa. No se pide cambiar las claves ni eliminar redondeos útiles, sino distinguir el dato exacto de su representación aproximada.

### A-ARI-022 · aritmetica.potenciacion-y-radicacion · idea perfectos · predice y ejercicios

- **Ubicación:** [potenciacion-y-radicacion.js, L464](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/potenciacion-y-radicacion.js#L464). La misma omisión aparece en los generadores L211, L230 y L270 y en varios ejemplos fijos de multiplicación o división mínima.
- **Lo que dice el texto:** «¿Por qué número mínimo hay que multiplicar 600 para obtener un cuadrado perfecto?»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «¿Por qué **entero positivo mínimo** hay que multiplicar 600 para obtener un cuadrado perfecto?» En problemas de división, pedir también un divisor entero positivo y un cociente entero. Presentar la factorización prima de esta idea como una propiedad de los **enteros mayores que 1**.
- **Fuente:** Crisman, *Number Theory: In Context and Interactive*, edición 2024, §6.3.1, definición de la factorización en potencias de primos y teorema fundamental de la aritmética: [texto](https://math.gordon.edu/ntic/ntic/section-fta.html).
- **Nota:** En los enteros positivos, 6 es la clave correcta: `600 × 6 = 60²`. Si se admite 0, también `600 × 0 = 0²`; si se admiten racionales positivos, `600 × (1/600) = 1²`, con un multiplicador menor que 6. En la división de 180, el mínimo divisor entero positivo que deja un cuadrado es 5, pero entre racionales positivos no existe mínimo: `180/(180/n²) = n²` y 180/n² puede acercarse a cero. Es una condición del problema, no una elección entre convenciones de si los naturales incluyen el cero. En preguntas de «cuánto sumar» para alcanzar un cuadrado, explicitar de modo análogo que se busca una cantidad entera no negativa.

### A-ARI-023 · aritmetica.potenciacion-y-radicacion · idea aproximadas · aprendizaje y regla.condicion

- **Ubicación:** [potenciacion-y-radicacion.js, L2330](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/potenciacion-y-radicacion.js#L2330); también `aprendizaje`, L2254.
- **Lo que dice el texto:** «N es positivo, y el error es menor que el paso.» El aprendizaje usa la condición `x² ≤ N < (x + 0,1)²`.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si la raíz queda estrictamente entre los dos extremos, ambas aproximaciones tienen un error menor que el paso. Si coincide con el extremo inferior, ya conocemos la raíz exacta; tomar el extremo superior siguiente produciría un error igual al paso.»
- **Fuente:** Gilbert Strang y Edwin “Jed” Herman, *Calculus*, volumen 1, OpenStax, 2016, §4.2, «Calculating the Amount of Error»: [texto](https://openstax.org/books/calculus-volume-1/pages/4-2-linear-approximations-and-differentials). La cota y el caso de igualdad se deducen directamente del intervalo, como se muestra a continuación.
- **Nota:** Con N = 9, x = 3 y paso 0,1, se cumple `3² ≤ 9 < 3,1²`. Aproximar por 3,1 da error 0,1, no un error menor. En general, si `x ≤ y < x+h`, el error de usar x está en `[0,h)` y el de usar x+h está en `(0,h]`. Para las raíces no exactas de las semillas revisadas, la afirmación estricta sí funciona. No hace falta cambiar sus respuestas.

## Registro de comprobación

### Potenciación y radicación: ejemplos fijos

Se recalcularon los 15 ejemplos de cada una de las seis ideas: **90 en total**. No se encontraron claves numéricas incorrectas bajo el dominio entero positivo previsto. Entre las comprobaciones:

| Idea | Cuentas y casos contrastados |
|---|---|
| `perfectos` | 540 × 15 = 90²; 1 350 × 20 = 30³; 3 600 tiene 12 divisores cuadrados; 72 × 648 = 216² = 36³ |
| `exclusion` | 7□69 = 7 569 = 87² para □ = 5; 2 890 no es cuadrado; 2 501 pasa algunas condiciones necesarias, pero no es cuadrado |
| `raiz-entera` | Con borde de 36 losetas, lado de 10 y total 100; con resto máximo 40, raíz entera 20 y radicando 440 |
| `raiz-cubica` | Restos 69 y 100 suman el salto 169 entre 7³ y 8³: radicando 412; a 300 le faltan 43 para 7³ |
| `contar` | 68 cuadrados de cuatro cifras; 17 números cuadrados o cubos entre 1 y 200; 3 cubos de tres cifras en base 7; 11 cuadrados impares de tres cifras decimales |
| `aproximadas` | √11 entre 3,31 y 3,32; √50 por defecto a décimas: 7,0; √40 por exceso: 6,4; entre √50 y √300 están los 10 enteros de 8 a 17 |

### Potenciación y radicación: semillas 0, 1 y 2

Cada celda enumera las semillas en ese orden. R = `resuelve`; T = `ahoraTu`.

| Idea | R: resultado rehecho | T: resultado rehecho |
|---|---|---|
| `perfectos` | 240 × 900 = 60³; 200 × 5 = 10³; 1 250 × 100 = 50³ | 9³ × 2² = 54²; 270 × 30 = 90²; 2 268 × 882 = 126³ |
| `exclusion` | Se descartan 4 627 y 39 000, queda 8 649 = 93²; se descartan 7 442 y 48 000, queda 8 281 = 91²; se descartan 8 892 y 83 000, queda 9 801 = 99² | Se descarta 4 907; última cifra 5; cifra faltante 5 en 6□61 = 81² |
| `raiz-entera` | (N, raíz, resto por defecto, falta): (467, 21, 26, 17); (736, 27, 7, 48); (875, 29, 34, 25) | 491: raíz 22, resto 7; a 311 le faltan 13 para 18²; 33² + 17 = 1 106 |
| `raiz-cubica` | (5 304, 17, 391, 528); (7 715, 19, 856, 285); (8 958, 20, 958, 303) | 211: raíz 5, resto 86; salto de 14³ a 15³: 631; 10³ + 81 = 1 081 |
| `contar` | Cuadrados en [1 807, 7 967]: 47; [2 433, 5 435]: 24; [2 756, 5 141]: 19 | Cuadrados en [132, 1 923]: 32; cuadrados de cinco cifras: 217; cubos en [302, 2 943]: 8 |
| `aproximadas` | √52 entre 7,2 y 7,3; √77 entre 8,7 y 8,8; √90 entre 9,4 y 9,5 | √54 entre 7,3 y 7,4; √51 entre 7,14 y 7,15; √74 por exceso a décimas: 8,7 |

### Sucesiones y series: semillas 0, 1 y 2

| Idea | R: resultado rehecho | T: resultado rehecho |
|---|---|---|
| `progresion-aritmetica` | 7, 13, …, 91: 15 términos; a₁₇ = 12 + 16 × 2 = 44; 14, 16, …, 64: 26 términos | 15, 19, …, 87: 19 términos; a₂₄ = 8 + 23 × 6 = 146; 14, 16, …, 30: 9 términos |
| `suma-rectangulo` | 6 + 9 + … + 45 = 357; 1 + … + 40 = 820; 1 + 3 + … + 45 = 529 | 3 + 7 + … + 99 = 1 275; 1 + … + 30 = 465; 1 + 3 + … + 45 = 529 |
| `progresion-geometrica` | a₅ de 3, 12, 48, … = 768; suma de los primeros 5 de 4, 8, 16, … = 124; a₇ de 5, 10, 20, … = 320 | a₅ de 5, 15, 45, … = 405; suma de los primeros 6 de 3, 12, 48, … = 4 095; a₄ de 5, 10, 20, … = 40 |
| `diferencias` | Con segundas diferencias constantes: 3, 10, 21, 36, 55 → 78; 1, 7, 19, 37, 61 → 91; 5, 11, 23, 41, 65 → 95 | 4, 12, 26, 46, 72 → 104; 7, 14, 25, 40, 59 → 82; −2, 4, 16, 34, 58 → 88 |
| `suma-infinita` | (a₁, r, suma): (5, 3/4, 20); (9, 1/2, 18); (11, 1/2, 22) | (12, 1/4, 16); (6, 2/3, 18); (11, 1/2, 22) |

En `predice`, las claves revisadas de sucesiones son: 10 términos, suma 55, término 486, «depende de la regla» y suma 2, respectivamente. La idea de diferencias **sí** declara el modelo en los ejercicios y reconoce que una lista finita puede admitir reglas distintas: conservar ese acierto.

## Ideas sin observaciones adicionales

- Unidad `aritmetica.potenciacion-y-radicacion`: ideas `exclusion`, `raiz-entera`, `raiz-cubica` y `contar` sin observaciones; en `perfectos` y `aproximadas`, solo las fichas anteriores.
- Unidad `aritmetica.sucesiones-y-series`: ideas `suma-rectangulo` y `progresion-geometrica` sin observaciones; en las otras tres, solo las fichas anteriores.

## Dudas y límites

No quedan hallazgos dudosos contabilizados como CORREGIR. La lectura de fórmulas se contrastó con su estructura original cuando la extracción a texto omitía paréntesis; por ejemplo, la ecuación que lleva (2² × 3 × 5)² a 60² es correcta y no se marcó como error.

Este archivo no cierra el curso. La siguiente parte empieza por `razonamiento-numerico` y `razones-y-proporciones`. Los hallazgos corresponden al commit fijado al inicio; no afirman que una versión posterior de main conserve los mismos textos.
