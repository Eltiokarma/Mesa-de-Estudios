# Encargo 4 · Bloque A · Aritmética, parte 3: MCD, MCM y números racionales

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-3.md`.
- **Cobertura:** 2 unidades, 12 ideas, 180 ejemplos fijos y 72 instancias generadas: semillas 0, 1 y 2 de `resuelve` y `ahoraTu` en cada idea.
- **Resultado:** 5 fichas CORREGIR: **0 graves, 3 medias y 2 leves**. No se encontraron claves numéricas incorrectas en los casos revisados, con las condiciones del modelo señaladas abajo.
- **Acumulado de las partes 1–3:** 6 de las 19 unidades, 36 ideas, 540 ejemplos fijos y 216 instancias generadas. Faltan 13 unidades de aritmética.

## Tabla de CORREGIR

Los IDs continúan las dos partes anteriores. Las fichas medias completan condiciones de aplicación; las leves corrigen expresiones auxiliares sin cambiar la cuenta ni la clave.

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-012 | **media** | `numeros-racionales` · `equivalentes` | Sumar lo mismo arriba y abajo no cambia siempre el valor |
| A-ARI-013 | **media** | `numeros-racionales` · `del-resto` | Declarar caudales constantes e independientes en los problemas de grifos |
| A-ARI-014 | **media** | `numeros-racionales` · `generatriz` | El desplazamiento de un período alinea las colas directamente solo en un periódico puro |
| A-ARI-015 | **leve** | `mcd-y-mcm` · `euclides` | Confunde el último dividendo con el último divisor al reconstruir |
| A-ARI-016 | **leve** | `numeros-racionales` · `orden-recta` | La explicación de una alternativa ordena mal los tamaños de las porciones |

## Alcance y método

Se leyeron `lee`, `predice`, `mira`, `regla`, los 15 ejemplos fijos de cada idea y las seis instancias generadas por idea. Se revisaron enunciados, datos, pasos, respuestas, alternativas y sus explicaciones.

Las cuentas se rehicieron con factorización, divisiones sucesivas, enumeración de múltiplos y pares admisibles, productos cruzados y operaciones exactas con fracciones. Se contrastaron, además, por cálculo independiente en Node los pares con diferencia 12 y MCM 72, varios MCD/MCM, conteos por inclusión y exclusión, fracciones irreductibles en intervalos y las generatrices con numeradores de cuatro cifras. El cálculo auxiliar se hizo fuera de la app.

No se auditaron `mundo`, el glosario como bloque independiente ni el comportamiento visual de `juega`. No se modificó código de la app. La muestra de semillas es la mínima solicitada: no representa una comprobación de todas las semillas posibles.

## Fichas

### A-ARI-012 · aritmetica.numeros-racionales · idea equivalentes · regla.condicion

- **Ubicación:** [numeros-racionales.js, L493](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-racionales.js#L493). También se generaliza en el ejemplo fijo 5, «Sumar 1 arriba y abajo», L317.
- **Lo que dice el texto:** «Sumar lo mismo arriba y abajo sí cambia la parte: 3/5 no es 5/7.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Sumar lo mismo al numerador y al denominador no garantiza una fracción equivalente. Por ejemplo, 3/5 y 5/7 son distintas. Si la fracción vale 1, sumar la misma cantidad a ambos términos conserva el 1, siempre que el nuevo denominador no sea cero.»
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §4.1, apartados «Equivalent Fractions» y «Find Equivalent Fractions»: [texto](https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions). La excepción y la identidad siguiente son comprobaciones algebraicas propias.
- **Nota:** Con 2/2, sumar 1 produce 3/3: ambas valen 1. En general, con denominadores distintos de cero,
  `(a+c)/(b+c) − a/b = c(b−a)/[b(b+c)]`.
  El cambio es cero si c = 0 o a = b. Los ejemplos con fracciones propias y aumentos positivos sí cambian el valor; no hay que cambiar sus claves. Basta reemplazar la generalización por «no es una regla para obtener equivalentes» o explicitar sus excepciones.

### A-ARI-013 · aritmetica.numeros-racionales · idea del-resto · datos y ejemplos de grifos

- **Ubicación:** [numeros-racionales.js, L1033](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-racionales.js#L1033), datos compartidos `D3.hora` y `D3.desague`; ejemplos fijos 9, «Dos grifos juntos», y 12, «Grifos y desagüe».
- **Lo que dice el texto:** «Si un grifo llena el tanque en A horas, en una hora llena 1/A del tanque».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Suponemos que cada grifo y el desagüe mantienen un caudal constante y que abrir los otros no cambia ese caudal. Si un grifo llena un tanque vacío en A horas, aporta 1/A de su capacidad por hora.» En el ejemplo 9, añadir que el tanque empieza vacío; en el 12 ya está indicado.
- **Fuente:** William Moebs, Samuel J. Ling y Jeff Sanny, *University Physics*, volumen 1, OpenStax, 2016, §14.5, «Flow Rate and its Relation to Velocity», ecuación 14.13: [texto](https://openstax.org/books/university-physics-volume-1/pages/14-5-fluid-dynamics). La fuente define el caudal como variación del volumen por tiempo; la necesidad de fijarlo para estas cuentas es la aplicación matemática del modelo.
- **Nota:** Las respuestas 2 h y 3 h se conservan con esas hipótesis: `1/3 + 1/6 = 1/2` y `1/4 + 1/6 − 1/12 = 1/3` de tanque por hora. Conocer únicamente el tiempo total no determina lo que entra en cada hora: un grifo puede aportar 1/4 de la capacidad durante la primera hora y los 3/4 restantes durante las dos siguientes, y aun así llenar en 3 h. No hace falta explicar hidráulica; una frase de condiciones evita presentar la uniformidad como una consecuencia del tiempo total.

### A-ARI-014 · aritmetica.numeros-racionales · idea generatriz · datos de resuelve y ahoraTu

- **Ubicación:** [numeros-racionales.js, L1928](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-racionales.js#L1928), `D5.alinear`, usado también en ejercicios mixtos; [regla.texto, L2249](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-racionales.js#L2249).
- **Lo que dice el texto:** «Por 10, 100 o 1000 (un cero por cifra del bloque), x y la copia tienen la misma cola».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si el período empieza en la coma y tiene p cifras, restamos x de 10ᵖx. Si antes del período hay m cifras decimales, restamos 10ᵐx de 10ᵐ⁺ᵖx: ahora las partes decimales coinciden y desaparecen al restar.» En la regla de los nueves y ceros, precisar «un cero por cada cifra decimal entre la coma y el período»; la parte entera no aporta ceros al denominador.
- **Fuente:** Joel Feldman, Andrew Rechnitzer y Elyse Yeager, *CLP-2 Integral Calculus*, edición agosto de 2024, University of British Columbia, §3.7.1–3.7.3, especialmente «Eventually periodic implies rational»: [texto](https://personal.math.ubc.ca/~CLP/CLP2/clp_2_ic/sec_RatIrr.html). Allí se separan la parte inicial y el período; el denominador tiene la forma 10ᵐ(10ᵖ − 1).
- **Nota:** En `resuelve`, semilla 0, x = 2,6383838… tiene m = 1 y p = 2. Las colas de x y 100x no coinciden desde la coma: 0,63838… frente a 0,83838…. La resta deja 261,2, no un entero. Sí funciona `1000x − 10x = 2638 − 26 = 2612`. Los pasos y la respuesta 1306/495 ya son correctos; el problema está en el dato general que los acompaña. La precisión sobre los ceros también evita obtener un denominador diez veces mayor al contar la cifra entera de 2,1363636….

### A-ARI-015 · aritmetica.mcd-y-mcm · idea euclides · ejemplo fijo 12

- **Ubicación:** [mcd-y-mcm.js, L2421](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/mcd-y-mcm.js#L2421), «La diferencia y los cocientes», primer paso.
- **Lo que dice el texto:** «Con el MCD como d, hacia atrás: el último divisor es 2 × d».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «El último divisor es d. Como el último cociente es 2 y el resto es 0, el último dividendo es 2d.» Después se conserva `B = 3·2d + d = 7d` y `A = 7d + 2d = 9d`.
- **Fuente:** William F. Hammond, *Continued Fractions and the Euclidean Algorithm*, notas de MATH 326, University at Albany, primavera de 1997, §4, «The case of a rational number»: [texto](https://math.albany.edu/pers/hammond/course/cfrac/confrac.html). Comprobación propia con las divisiones del ejercicio.
- **Nota:** La respuesta d = 15 es correcta: 135 = 105 + 30, 105 = 3·30 + 15 y 30 = 2·15. En esa última división, 30 es el dividendo y 15 el divisor. Es un cambio de nombre en la explicación; no cambia los números reconstruidos.

### A-ARI-016 · aritmetica.numeros-racionales · idea orden-recta · ejemplo fijo 12

- **Ubicación:** [numeros-racionales.js, L821](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-racionales.js#L821), «La mayor de cinco», explicación de la alternativa E = 7/12.
- **Lo que dice el texto:** «tiene las porciones más grandes después de 3/4.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** La alternativa D = 5/7 tiene porciones de 1/7, que son mayores que las de 1/12 de E. Para E puede decirse simplemente: «7/12 es menor que 3/4, pues 3/4 = 9/12».
- **Fuente:** Marecek, Anthony-Smith y Mathis, *Prealgebra 2e*, OpenStax, 2020, §4.1, «Understand the Meaning of Fractions» y «Order Fractions and Mixed Numbers»: [texto](https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions). Comparación propia de los denominadores de las cinco opciones.
- **Nota:** De mayor a menor tamaño de una porción: 1/4, 1/7, 1/12, 1/15 y 1/18. Esto no ordena las fracciones completas, porque también cambia cuántas porciones se toman. La clave C = 3/4 y sus productos cruzados son correctos.

## Cobertura y cuentas revisadas

E1–E15 identifica los ejemplos fijos en el orden del archivo. R0–R2 y T0–T2 son, respectivamente, las semillas de `resuelve` y `ahoraTu`. Se revisaron también las doce predicciones y sus alternativas.

| Unidad · idea | Ejemplos fijos | Instancias | Resultado |
|---|---:|---:|---|
| MCD/MCM · mcd-cintas | E1–E15 | R0–R2, T0–T2 | Correctos: cortes, paquetes, parcelas y divisor con resto |
| MCD/MCM · mcm-coinciden | E1–E15 | R0–R2, T0–T2 | Correctos: coincidencias, losetas y conteo desde la coincidencia inicial |
| MCD/MCM · mcd-por-mcm | E1–E15 | R0–R2, T0–T2 | Correctos: cocientes PESI, reconstrucción y restricciones sobre los pares |
| MCD/MCM · mismo-resto | E1–E15 | R0–R2, T0–T2 | Correctos: cotas, restos iguales y déficit común |
| MCD/MCM · multiplos-tramo | E1–E15 | R0–R2, T0–T2 | Correctos: intersección, unión, exactamente uno y complemento |
| MCD/MCM · euclides | E1–E15 | R0–R2, T0–T2 | Cuentas correctas; precisión A-ARI-015 |
| Racionales · equivalentes | E1–E15 | R0–R2, T0–T2 | Cuentas correctas; condición A-ARI-012 |
| Racionales · orden-recta | E1–E15 | R0–R2, T0–T2 | Cuentas correctas; feedback A-ARI-016 |
| Racionales · del-resto | E1–E15 | R0–R2, T0–T2 | Cuentas correctas con condiciones A-ARI-013 |
| Racionales · exacto-periodico | E1–E15 | R0–R2, T0–T2 | Correctos: simplificación previa, cifras iniciales y período |
| Racionales · generatriz | E1–E15 | R0–R2, T0–T2 | Cuentas correctas; dato general A-ARI-014 |
| Racionales · otras-bases | E1–E15 | R0–R2, T0–T2 | Correctos: valor posicional y criterio de terminación |

### Registro de semillas

Cada celda sigue el orden 0; 1; 2.

| Unidad · idea | Resuelve: resultados recalculados | AhoraTu: claves recalculadas |
|---|---|---|
| MCD/MCM · mcd-cintas | 8 bolsas de 7+6; 10 de 5+2; 12 de 7+8 | 9 m; 9 trozos; 3 m |
| MCD/MCM · mcm-coinciden | 60 cm y 15 losetas; 60 cm y 20; 72 cm y 12 | 126; 7:12; 24 h |
| MCD/MCM · mcd-por-mcm | 65; 49; 65 | 14; 189; 12 |
| MCD/MCM · mismo-resto | 3: 28,52,76; 3: 34,64,94; 4: 25,49,73,97 | 41; 59; 184 |
| MCD/MCM · multiplos-tramo | 11; 9; 8 | 3; 16; 104 |
| MCD/MCM · euclides | MCD 11 y [1;6,2]; 19 y [1;2,3]; 7 y [1;1,4] | 9; 59 entre 14; [3;1,18,2] |
| Racionales · equivalentes | 30/36; 10/16; 8/18 | 54; 12/54; 1/8 |
| Racionales · orden-recta | 7/10; 31/48; 17/36, cada una dentro del intervalo pedido | 5/8; 4/7 < 2/3 < 5/6; 3/5 |
| Racionales · del-resto | 2/5; 1/2; 1/2 de lo que quedaba | 9/20; 1/3; 18 kg |
| Racionales · exacto-periodico | 0,625; 0,68; 0,74 | 102/125; 4 cifras; 2 cifras no periódicas |
| Racionales · generatriz | 1306/495; 1558/495; 3151/990 | 7/33; 731/990; 29/250 |
| Racionales · otras-bases | 0,343₍₆₎; 0,513₍₆₎; 0,03₍₆₎ | base 21; 2/9; base 15 |

### Comprobaciones representativas de los ejemplos fijos

Esta selección deja rastro de las cuentas de mayor riesgo; no sustituye la revisión de los restantes ejemplos.

- **MCD, parcelas y estacas:** terreno de 84 × 60 m; lado 12 m; 7 × 5 parcelas y (7+1)(5+1) = 48 estacas, incluidas las compartidas.
- **MCM y tomas:** períodos 4, 6 y 8 h; tercera coincidencia desde la inicial a las 48 h; 13+9+7 = 29 dosis individuales. No se está contando el número de horarios distintos.
- **Pares reconstruidos:** diferencia 12 y MCM 72 dan únicamente (24,36) entre enteros positivos; suma 60. Con MCD 12 y MCM 360, sin que uno divida al otro, el par más cercano es (60,72).
- **Restos y cotas:** resto 5 con 6,8,9: 72k+5, mínimo de tres cifras 149. Restos 3,4,5 con 4,5,6: 60k−1, único entre 200 y 280: 239.
- **Inclusión y exclusión:** de tres cifras y múltiplos de 6 o 15: 150+60−30 = 180. Del 1 al 100, ajenos a 2,3,5: 100−(50+33+20−16−10−6+3) = 26.
- **Euclides:** (89,55) necesita nueve divisiones si se incluye la última, con resto cero. [2;3,4,5] = 157/68 y [2;1,3] = 11/4.
- **Conteo de fracciones:** denominador de tres cifras y equivalentes a 3/7: k = 15,…,142, o 128 expresiones. Con denominador 24, irreductibles estrictamente entre 1/3 y 3/4: 11/24,13/24,17/24.
- **Porciones sucesivas:** 48 panes restantes tras vender 2/5 y luego 1/3 del resto implican 120 iniciales. Agua y aceite del ejemplo 15: total 30 L, agua 14 L y aceite 16 L.
- **Decimales:** 1/720 = 0,0013888… tiene cuatro cifras antes del período; 1/600 = 0,001666… tiene tres y período de una cifra. La cifra 100 de 3/7 es la cuarta de 428571: 5.
- **Generatrices:** 2,1363636… = (2136−21)/990 = 47/22; 0,454545…+0,1666… = 41/66; 0,8333…×1,2 = 1.
- **Otras bases:** 0,252525…₍₇₎ = (2·7+5)/(7²−1) = 19/48. Para que 1/10 termine, entre las bases 2 y 30 sirven 10,20,30.

Unidad **aritmetica.mcd-y-mcm**: ideas 1–5 sin observaciones; idea 6 con la ficha A-ARI-015, sin otras observaciones en los momentos y casos revisados.

Unidad **aritmetica.numeros-racionales**: ideas 4 y 6 sin observaciones; ideas 1,2,3,5 con las fichas indicadas, sin otras observaciones en los momentos y casos revisados.

## Dudas y límites

1. **Propia, impropia y aparente:** los ejercicios revisados usan términos positivos y separan explícitamente las fracciones que valen enteros. No se marca error por adoptar esa clasificación escolar ni se extrapola aquí a fracciones negativas. No apareció una pregunta cuya clave dependiera de clasificar 1/1.
2. **Múltiplos y cero:** la unidad establece que el MCM excluye el cero. Las listas de boletos parten de 1; no se cuentan números negativos ni el boleto cero. La coincidencia inicial sí está incluida cuando el enunciado lo ordena.
3. **Decimal exacto frente a cola de nueves:** se conserva 0,999… = 1. «Exacto» describe la expansión finita obtenida al dividir; la existencia de otra escritura del mismo número con nueves no invalida el criterio de factores 2 y 5.
4. **Generalidad de las bases:** el criterio se entiende para bases posicionales enteras B ≥ 2 y fracciones irreductibles. La referencia de CLP justifica la periodicidad decimal; la comprobación para base B se hizo directamente con restos y potencias de B, no se atribuye a esa fuente un enunciado sobre todas las bases.
5. **Alcance pendiente:** esta parte no declara auditadas las otras trece unidades ni otros cursos. Las discrepancias de fechas, líneas o redacción posteriores al SHA indicado deben cotejarse antes de aplicar una ficha.

## Continuación

La siguiente parte empieza por `aritmetica.potenciacion-y-radicacion` y `aritmetica.sucesiones-y-series`. Después quedan: razonamiento numérico; razones y proporciones; magnitudes proporcionales; porcentajes; interés y descuento; mezclas y aleaciones; lógica proposicional; conjuntos; estadística; análisis combinatorio; probabilidades.
