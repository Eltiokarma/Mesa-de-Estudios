# Encargo 4 · Bloque A · Trigonometría, parte 3: rectas y posición normal

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-3.md`.
- **Cobertura de esta parte:** 2 unidades, 11 ideas, **75 ejemplos fijos y 66 instancias generadas**, semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`.
- **Resultado:** **8 fichas CORREGIR: 1 grave, 6 medias y 1 leve**. No se encontró una clave numérica incorrecta en los casos revisados; el hallazgo grave corresponde a una instrucción de cálculo que contradice la operación pedida y su resultado.
- **Acumulado de trigonometría, partes 1–3:** 6 de 19 unidades, 31 ideas, 375 ejemplos fijos y 186 instancias generadas; **21 hallazgos: 2 graves, 15 medios y 4 leves**, más E-TRI-01 de la parte 2.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-020 | grave | angulos-en-posicion-normal · razones-coordenadas | En una resta con denominador común se restan los numeradores |
| A-TRI-014 | media | recta-en-el-plano · baricentro-area | Declarar la uniformidad de la lámina al hablar de equilibrio físico |
| A-TRI-015 | media | recta-en-el-plano · baricentro-area | No usar la caja que contiene el triángulo como prueba suficiente de pertenencia |
| A-TRI-016 | media | recta-en-el-plano · pendiente; angulos-en-posicion-normal · cuadrantales | Distinguir pendiente, valor absoluto y lado de aproximación a 90° |
| A-TRI-017 | media | recta-en-el-plano · ecuaciones; paralelas-perpendiculares | Exigir A² + B² > 0 en la forma general y en la distancia punto–recta |
| A-TRI-018 | media | recta-en-el-plano · paralelas-perpendiculares | Distinguir paralelas distintas, coincidentes y rectas verticales |
| A-TRI-019 | media | angulos-en-posicion-normal · coterminales-negativos | Conservar las exclusiones de dominio al afirmar igualdad de razones |
| A-TRI-021 | leve | angulos-en-posicion-normal · giro-horario | Corregir un título que llama negativas a tres razones cuando una es cero |

## Método y alcance

Se leyeron `lee`, `predice`, `mira`, `regla` y los ejercicios resueltos, con las explicaciones de los distractores. Se recalcularon los 75 ejemplos fijos de posición normal y las semillas 0–2 de los 22 generadores de ambas unidades. `recta-en-el-plano` tiene seis ideas y no tiene listas `ejemplos`; su cobertura de ejemplos corresponde a las 36 instancias generadas, además de `predice` y `mira`.

Archivos: [recta-en-el-plano.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/recta-en-el-plano.js) y [angulos-en-posicion-normal.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulos-en-posicion-normal.js). Se excluyeron `mundo` y los glosarios. Las referencias a figuras describen sus datos declarados, sin certificar una visualización en pantalla. No se modificó la app.

Se revisaron las expresiones estructuradas originales antes de señalar notación: **las fórmulas de área por determinante y distancia punto–recta sí incluyen valor absoluto**. Su desaparición en una extracción de texto plano no es un hallazgo contra la app.

## Fichas

### A-TRI-014 · trigonometria.recta-en-el-plano · idea baricentro-area · lee

- **Ubicación:** [L369](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/recta-en-el-plano.js#L369).
- **Lo que dice el texto:** «un triángulo de cartón se sostiene sobre un dedo puesto justo en G».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si recortas un triángulo en una lámina uniforme, con el mismo material y grosor en todas partes, su punto de equilibrio coincide con el baricentro G. Sus coordenadas son el promedio de las de los tres vértices.» Distinguir esa interpretación física del baricentro geométrico, que no depende del material.
- **Fuente:** Gilbert Strang y Edwin “Jed” Herman, *Calculus Volume 2*, OpenStax, 2016, [§2.6, “Center of Mass of Thin Plates”](https://openstax.org/books/calculus-volume-2/pages/2-6-moments-and-centers-of-mass): la coincidencia del centro de masa con el centroide se establece para densidad superficial constante.
- **Nota:** Contraejemplo propio: pegar una pieza pesada cerca de un vértice conserva el contorno triangular y su baricentro geométrico, pero desplaza el punto de equilibrio hacia esa pieza. No es necesario introducir integrales; basta explicitar la uniformidad del cartón. Las coordenadas calculadas en la unidad son correctas.

### A-TRI-015 · trigonometria.recta-en-el-plano · idea baricentro-area · resuelve

- **Ubicación:** [L474](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/recta-en-el-plano.js#L474), comprobación final; semillas 0 y 2.
- **Lo que dice el texto:** Semilla 0: «G cae dentro del triángulo: su x, −2, está entre −4 y −1, y su y, 0, entre −2 y 2.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Las coordenadas están dentro de los límites de la caja que contiene al triángulo: es una comprobación inicial. Para ver que G está dentro del triángulo, toma el punto medio M de QR: G queda a dos tercios del segmento que va de P a M.»
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§2.1, fórmula del punto medio](https://openstax.org/books/algebra-and-trigonometry-2e/pages/2-1-the-rectangular-coordinate-systems-and-graphs). La distinción entre caja y triángulo, y la comprobación por la mediana, son deducción propia.
- **Nota:** La conclusión sobre este G es correcta, pero las dos desigualdades aisladas no la prueban. Contraejemplo propio: el triángulo (0;0), (4;0), (0;4) queda dentro de la caja 0 ≤ x,y ≤ 4; el punto (3;3) cumple esos límites y está fuera del triángulo. Prueba válida para el baricentro: M = (Q + R)/2 implica (P + Q + R)/3 = P + (2/3)(M − P), punto interior de una mediana de un triángulo no degenerado.

### A-TRI-016 · trigonometria.recta-en-el-plano · idea pendiente · mira y predice; trigonometria.angulos-en-posicion-normal · idea cuadrantales · predice

- **Ubicación:** rectas, [L569](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/recta-en-el-plano.js#L569) y L587; posición normal, [L1453](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulos-en-posicion-normal.js#L1453).
- **Lo que dice el texto:** «Cuanto más empinada, mayor la pendiente: sube más por cada paso.» Y: «Cerca de 90° la tangente crece sin tope.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Entre rectas que suben de izquierda a derecha, la más empinada tiene mayor pendiente. En general, una recta no vertical es más empinada cuando es mayor el valor absoluto de su pendiente.» Para 90°: «Al acercarte a 90° desde ángulos menores, la tangente crece sin límite. Desde ángulos mayores, es negativa y su valor absoluto crece sin límite. En 90° no está definida.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.2, análisis de la tangente, tablas 1–3 y figura 1](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-2-graphs-of-the-other-trigonometric-functions). La comparación de pendientes usa m = tan θ y cálculo propio.
- **Nota:** y = −5x es más empinada que y = −x, aunque −5 < −1. Asimismo, tan 89° ≈ 57,29 y tan 91° ≈ −57,29. El primer paso de `mira` compara correctamente m = 1 y m = 3; basta limitar su frase a esas rectas ascendentes. Se conserva la respuesta correcta «no está definida» para tan 90°: infinito no es su valor.

### A-TRI-017 · trigonometria.recta-en-el-plano · ideas ecuaciones y paralelas-perpendiculares · regla

- **Ubicación:** [L756–759](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/recta-en-el-plano.js#L756) y L905–908.
- **Lo que dice el texto:** «En la forma general, m = −A/B si B ≠ 0.» La ecuación presentada es Ax + By + C = 0; la fórmula de distancia divide entre √(A² + B²).
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Ax + By + C = 0 representa una recta si A y B no son ambos cero. Si B ≠ 0, su pendiente es −A/B; si B = 0, entonces A ≠ 0 y es la vertical x = −C/A.» En la distancia d = |Ax₀ + By₀ + C|/√(A² + B²), repetir A² + B² > 0.
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, [§4.1, definición “Linear Equation”](https://openstax.org/books/elementary-algebra-2e/pages/4-1-use-the-rectangular-coordinate-system).
- **Nota:** Contraejemplos propios: 0x + 0y + 1 = 0 no tiene puntos; 0x + 0y = 0 contiene todo el plano. Ninguna representa una recta y ambas anulan el denominador de la fórmula. Los coeficientes generados en los casos revisados sí cumplen la condición, por lo que no se cambia ninguna clave.

### A-TRI-018 · trigonometria.recta-en-el-plano · idea paralelas-perpendiculares · regla y resuelve

- **Ubicación:** [L906–908](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/recta-en-el-plano.js#L906); comprobación del generador L981.
- **Lo que dice el texto:** «Las paralelas tienen la misma pendiente»; «suben lo mismo y nunca se cortan» como comprobación a partir de m₁ − m₂ = 0.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Dos rectas no verticales y distintas son paralelas si tienen la misma pendiente. En y = mx + b, deben tener distintos cortes b; si también comparten b, coinciden. Dos rectas verticales distintas también son paralelas, aunque no tienen pendiente.» Mantener la condición ya correcta para m₁m₂ = −1 y el caso horizontal–vertical.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§2.2, “Determining Whether Graphs of Lines are Parallel or Perpendicular”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/2-2-linear-equations-in-one-variable).
- **Nota:** Contraejemplos propios: y = x + 2 y 2y = 2x + 4 tienen igual pendiente, pero representan la misma recta. x = 1 y x = 3 son paralelas distintas y ninguna tiene pendiente. Cuando el enunciado ya pide la pendiente de una recta paralela distinta, copiar m es correcto; lo que se completa es el criterio general y su comprobación verbal.

### A-TRI-019 · trigonometria.angulos-en-posicion-normal · idea coterminales-negativos · regla

- **Ubicación:** [L2124–2126](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulos-en-posicion-normal.js#L2124).
- **Lo que dice el texto:** «Tienen el mismo lado final y, por eso, las mismas seis razones.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Los ángulos coterminales tienen iguales las razones que están definidas. Si una razón no está definida en uno, tampoco lo está en el otro.» Conservar n entero en α − β = 360°n y la igualdad del seno; añadir «donde estén definidas» al extenderla a tan, cot, sec y csc.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.4, definiciones con denominadores no nulos y tabla 1](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-4-the-other-trigonometric-functions).
- **Nota:** 90° y 450° son coterminales: ambos tienen seno 1 y coseno 0, pero no un valor de tangente o secante. No se deben igualar dos cantidades indefinidas como si fuesen números. Las ideas anteriores enseñan bien estas exclusiones; esta regla debe conservarlas, no dar la impresión de que todos los ángulos tienen seis valores.

### A-TRI-020 · trigonometria.angulos-en-posicion-normal · idea razones-coordenadas · ahoraTu, semilla 1

- **Ubicación:** [L351–374](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulos-en-posicion-normal.js#L351), familia `casoExpresion`, especialmente L374.
- **Lo que dice el texto:** «Las dos razones de E comparten el denominador x: se suman los numeradores.» La pregunta de la semilla 1 pide E = sec θ − tan θ, con P(−9;12).
- **Veredicto:** **CORREGIR (grave)**: instrucción de cálculo falsa para la resta. La respuesta marcada, −1/3, sí es correcta.
- **Lo correcto:** «Las dos razones tienen el mismo denominador. Como E es una resta, se restan sus numeradores: E = (15 − 12)/(−9) = −1/3.» Para las variantes con suma, conservar «se suman»; para csc θ − cot θ, usar (r − x)/y. Ajustar también las explicaciones que elogian «sumar» cuando el enunciado pide restar.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§1.6, “Adding and Subtracting Rational Expressions”, procedimiento y ejemplo 5](https://openstax.org/books/algebra-and-trigonometry-2e/pages/1-6-rational-expressions).
- **Nota:** Recálculo de la semilla: r = √(81 + 144) = 15, sec θ = −5/3 y tan θ = −4/3. Luego −5/3 − (−4/3) = −1/3. Seguir literalmente la indicación de sumar los numeradores originales daría (15 + 12)/(−9) = −3, que es precisamente un distractor. El defecto está en la explicación común de las cuatro variantes, no en la evaluación numérica de EXPR.

### A-TRI-021 · trigonometria.angulos-en-posicion-normal · idea giro-horario · ejemplo 12

- **Ubicación:** [L1603–1609](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulos-en-posicion-normal.js#L1603).
- **Lo que dice el texto:** «Tres razones negativas».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Título: «Tres razones de ángulos negativos».
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.4, definiciones de las razones en los ejes](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-4-the-other-trigonometric-functions). Cuenta propia con los puntos de los lados finales.
- **Nota:** sen(−90°) = −1 y cos(−180°) = −1, pero tan(−360°) = 0. El cuerpo ya resuelve correctamente E = −1 − 1 − 0 = −2. El título debe reforzar, y no contradecir, que el signo del ángulo no determina por sí solo el signo de una razón.

## Registro de comprobaciones

Resultados recalculados a partir de los datos de la app. R0–R2 corresponden a `resuelve`; T0–T2, a `ahoraTu`; el número indica la semilla. Las listas E1–E15 siguen el orden de los ejemplos fijos dentro de cada idea.

### Predicciones

| Unidad · idea | Comprobación |
|---|---|
| recta · distancia | Δx = 6, Δy = −8: d = 10 |
| recta · division | (3A + B)/4 = (3;3), con A = (1;2), B = (9;6) |
| recta · baricentro-area | Área = abs(1·1 − 5·4)/2 = 9,5; caja 20 menos esquinas 10,5 |
| recta · pendiente | x₁ = x₂ = 2: recta vertical, pendiente no definida |
| recta · ecuaciones | y − 1 = 3(x − 2): y = 3x − 5 |
| recta · paralelas-perpendiculares | Distancia del origen a 3x + 4y − 10 = 0: 10/5 = 2; pie (1,2;1,6) |
| posición normal · razones-coordenadas | P(−12;5), r = 13: cos θ = −12/13 |
| posición normal · signos-cuadrante | En III, y/x es positivo porque x,y < 0 |
| posición normal · cuadrantales | tan 90° no está definida: denominador x = 0 |
| posición normal · giro-horario | −300° es coterminal con 60°: termina en I |
| posición normal · coterminales-negativos | −660° = 60° − 720°: cos = 1/2 |

En el área de la predicción, los vectores desde P = (1;1) son PQ = (1;5), PR = (4;1), determinante −19. Las esquinas del rectángulo suman 5/2 + 12/2 + 4/2 = 10,5. El baricentro adicional de `mira` es (8/3;3).

### Generadores de recta-en-el-plano: 36 casos

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| distancia | 13; √13; 17 | 17; √2; 17 |
| division | (−1;−1); (−1;−2); (0;2) | (−3;2); (−1;−1); (2;1) |
| baricentro-area | G = (−2;0); área 10; G = (0;−2) | área 8; G = (1;0); área 28 |
| pendiente | 60°; 1/3; 0° | −4/3; 120°; −3 |
| ecuaciones | m = −1; y = x + 4; m = 1/3 | y = 2x − 1; m = −3; y = x |
| paralelas-perpendiculares | m₂ = 2/3; distancia 4; m₂ = 1/4 | x = 2; m₂ = 1; distancia 1 |

Controles independientes:

- Distancias: los pares de diferencias para R0–R2 son (5;−12), (−3;2), (15;−8); para T0–T2, (15;−8), (−1;−1), (−15;8).
- División: usar P = (nA + mB)/(m + n), conservando AP:PB = m:n. Por ejemplo, T2 = [(5;7) + 3(1;−1)]/4 = (2;1).
- Áreas: determinantes R1 = 20, T0 = 16, T2 = −56; dividir su valor absoluto entre 2. Promedios de vértices R0 = (−6;0)/3, R2 = (0;−6)/3, T1 = (3;0)/3.
- Distancia punto–recta: R1 usa abs(5·(−3) + 12·(−1) − 25)/13 = 52/13 = 4. T2 usa abs(8·(−3) + 15·(−3) + 52)/17 = 17/17 = 1.
- La perpendicular a y = 3 que pasa por (2;5) es x = 2. No se calcula una pendiente −1/0: ese caso ya está bien tratado.

### Generadores de angulos-en-posicion-normal: 30 casos

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| razones-coordenadas | 2√13/13; 2√5/5; −3√10/10 | −3/5; −1/3; −24/25 |
| signos-cuadrante | positivo; negativo; positivo | csc negativa y sec positiva; II; sen θ = −8/17 |
| cuadrantales | −1; 3; −1 | 0; −3; 3 |
| giro-horario | −√2/2; −√2/2; −1 | I; 0; 3 razones positivas |
| coterminales-negativos | 220°; 150°; 60° | 240°; 220°; β = 540° |

Controles independientes:

- R0–R2 de razones-coordenadas tienen radios √13, √5 y √10. T2: a² = 625 − 49 = 576 y a < 0, de modo que a = −24. T1 tiene la explicación incorrecta documentada en A-TRI-020, sin error en su clave.
- Signos R0: (+·−)/− = +; R1: (−·−)/− = −; R2: (+·+)/+ = +. T2: con cos θ = −15/17 en III, sen θ = −8/17.
- Cuadrantales R0: (2 − 3)/1 = −1; R1: (4 − 1)/1 = 3; R2: (−1 + 2)/(−1) = −1. T1: 2(−1) − 1 + 0 = −3. T2: (3 − 0)/(−1 + 2) = 3.
- Giro horario T2: csc(−340°), csc(−260°), cot(−190°), cos(−330°) tienen signos +,+,−,+; hay tres positivas.
- Coterminales: −500 + 720 = 220; 1230 − 1080 = 150; −1020 + 1080 = 60; 1320 − 1080 = 240. Para T2, 5β − β = 360°n implica β = 90°n; entre 490° y 590° solo corresponde n = 6, β = 540°.

### Ejemplos fijos de angulos-en-posicion-normal: 75 casos

| Idea | E1–E5 | E6–E10 | E11–E15 |
|---|---|---|---|
| razones-coordenadas | 4/5; −9/41; −15/8; r = 10; −35/12 | −29/20; −√5/5; −31/25; −2√5/5; −5/4 | C: −4/3; A: −3/5; D: −4/5; B: −5; E: 9 |
| signos-cuadrante | III; negativo; negativo; izquierda y arriba; negativo | II; negativo; IV; −12/13; seno y cosecante | B: −7/5; D: −1; A: negativo; E: −2√5/5; C: −7/6 |
| cuadrantales | −1; 0; 0; cot 180° no definida; 1 | 0; 5; −1; sec 270° no definida; tan y sec no definidas en 90° | A: 1/2; B: 5/3; D: 0; E: sec 90° − 1 no definida; C: baja 2 |
| giro-horario | IV; III; −60°; −1; II | −1; −120° y III; −1; seno positivo y coseno negativo; √3/2 | B: 1 positiva; C: −2; E: −240° y II; D: −270° < θ < −180°; A: −180° < θ < −90° y cos θ = −8/17 |
| coterminales-negativos | sí, n = 1; 40°; 300°; 1/2; 1 | 280°; 330°; sí, n = 4; 1; 0 | B: 180°; A: 1/2; D: −990° y arriba; E: 320°; C: 300 m² |

Despejes y expresiones de control:

- Razones E12: m² + (m + 1)² = 25 implica (m + 4)(m − 3) = 0. Con m negativo, P = (−4;−3), seno −3/5. E14: (13 + 12)/(−5) = −5. E15: 5·4/5 + 13·5/13 = 9.
- Signos E12: 2t² − 3t − 2 = (2t + 1)(t − 2). En III, t = tan θ > 0, por tanto t = 2; con (x;y) = (−1;−2), √5(sen θ − cos θ) = −1. E15: −3/4 − 5/12 = −7/6.
- Cuadrantales E11: [2(1) − 1]/[1 − (−1)] = 1/2. E12: (3 + 2 + 0)/(−1 + 4) = 5/3. E13: (1 − 1 − 0)/(1 + 0) = 0. En E14, las otras opciones dan −1, 0, −1 y 0, todas definidas.
- Reloj: 20 minutos = 120° horarios; 40 minutos = 240° horarios. Desde el 3 se llega al 7 y al 11, respectivamente. El título de E12 requiere A-TRI-021, pero su resultado −2 es correcto.
- Coterminales E11: β = 90°n y 100° < β < 200° dejan β = 180°. E14: α = 500° + 180°n, con 600° < α < 800°, deja α = 680° y β = 320°. E15: ancho 40·1/2 = 20 m y largo 30·1/2 = 15 m, área 300 m².

## Ideas sin otros hallazgos

- **Unidad recta-en-el-plano:** ideas 1–2 (`distancia`, `division`) sin observaciones conceptuales; ideas 3–6, únicamente las fichas A-TRI-014 a A-TRI-018 en el alcance revisado.
- **Unidad angulos-en-posicion-normal:** idea 2 (`signos-cuadrante`) sin observaciones conceptuales; ideas 1, 3, 4 y 5, únicamente A-TRI-020, A-TRI-016, A-TRI-021 y A-TRI-019, respectivamente. Las claves y los casos de división entre cero examinados son correctos.

## Dudas y límites

1. En las preguntas por inclinación se usa «entre 0° y 180°», pero la regla especifica correctamente 0° ≤ θ < 180°. La semilla R2 de pendiente usa θ = 0°. No se cuenta otro hallazgo: conservar explícito el intervalo evita una lectura abierta de «entre».
2. Para pedir un único representante coterminal conviene escribir 0° ≤ θ < 360°. En los representantes solicitados en esta muestra no aparece el caso límite 0°/360°, de modo que no se afirma que haya dos claves correctas en los ejercicios revisados.
3. Se verificaron las semillas mínimas exigidas, no todos los valores posibles. Esta parte eleva la cobertura a 6 de las 19 unidades; el resto del curso sigue pendiente.
