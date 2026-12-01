# Encargo 4 · Bloque A · Aritmética, parte 9: estadística, análisis combinatorio y probabilidades

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-9.md`.
- **Cobertura de esta parte:** 3 unidades, 16 ideas y 81 instancias de la muestra mínima: 36 de estadística, 30 de combinatoria y 15 de probabilidades. Se añade la reproducción dirigida de `probabilidades.union.ahoraTu`, semilla **18**.
- **Resultado:** **12 fichas CORREGIR: 3 graves, 7 medias y 2 leves**.
- **Cierre del curso:** las partes 1–9 cubren las **19 unidades de aritmética**, con 101 ideas, 630 ejemplos fijos y 591 instancias de semillas mínimas, más dos reproducciones dirigidas. Total: **67 hallazgos conceptuales: 9 graves, 43 medios y 15 leves**, y una observación editorial separada en la parte 7.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-056 | **grave** | `probabilidades` · `union` | La semilla 18 genera datos incompatibles y marca una probabilidad mayor que 1 |
| A-ARI-057 | **grave** | `estadistica` · `ponderada` | Se muestra 1,13, pero la clave y los distractores se calculan con 1,125 |
| A-ARI-058 | **grave** | `probabilidades` · `espacio` | Ignorar el orden no vuelve equiprobables los resultados agrupados |
| A-ARI-059 | **media** | `estadistica` · `tabla-frecuencias` | Cifras y decimales no bastan para clasificar una variable |
| A-ARI-060 | **media** | `estadistica` · `ponderada` | Más créditos no aseguran más horas lectivas si cambia teoría por práctica |
| A-ARI-061 | **media** | `estadistica` · `cuartiles` | No prometer porcentajes exactos en toda lista; completar los extremos del método |
| A-ARI-062 | **media** | `estadistica` · `dispersion` | Añadir tamaño mínimo de muestra y escala apropiada para el CV |
| A-ARI-063 | **media** | `analisis-combinatorio` · `principios` | Formular el producto por cantidad de opciones, sin exigir independencia probabilística |
| A-ARI-064 | **media** | `analisis-combinatorio` · `circular` | La división adicional entre 2 necesita al menos tres objetos distintos |
| A-ARI-065 | **media** | `probabilidades` · `bayes` | Exigir probabilidad positiva del evento observado |
| A-ARI-066 | **leve** | `estadistica` y `probabilidades` · varios | Separar igualdad exacta de resultado redondeado |
| A-ARI-067 | **leve** | `estadistica` · `centrales` | Ajustar los feedbacks cuando hay varias modas o dos posiciones centrales |

## Alcance y método

Se leyeron los momentos conceptuales y se recalcularon las frecuencias, medias, medianas, modas, cuartiles, varianzas, permutaciones, combinaciones y probabilidades de las semillas **0, 1 y 2**. Se revisaron también sus alternativas y explicaciones. En probabilidades se reconstruyeron los 36 pares de dos dados y los universos condicionados.

**Límite comprobado del archivo de probabilidades:** sus cinco ideas no contienen `lee`, `resuelve` ni bancos de ejemplos fijos en el archivo auditado; sí contienen `predice`, `mira`, `regla` y `ahoraTu.generar`. Por eso se contabilizan 15 instancias, no 30. No se presentan como leídos momentos que no están allí. La ausencia se deja como dato de cobertura para Claude, sin confundirla con un error matemático.

Se excluyeron `mundo`, el glosario como bloque separado y la auditoría visual o funcional de los juegos. La referencia a créditos universitarios pertenece a `lee`, no a `mundo`. No se modificó la app.

## Fichas

### A-ARI-056 · aritmetica.probabilidades · idea union · ahoraTu, semilla 18

- **Ubicación:** [probabilidades.js, L219–228](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/probabilidades.js#L219).
- **Lo que dice el texto:** «P(A) = 13/25, P(B) = 27/50 y P(A ∩ B) = 1/50». La clave y la solución dan «13/25 + 27/50 − 1/50 = 26/25».
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Los datos de un problema de probabilidad deben ser compatibles. Si a = P(A), b = P(B) y x = P(A ∩ B), deben satisfacer max(0, a + b − 1) ≤ x ≤ min(a,b). Este caso requiere x ≥ 3/50, pero proporciona 1/50; **no existe** un par de eventos con esos datos.
- **Fuente:** Barbara Illowsky y Susan Dean, *Introductory Statistics 2e*, OpenStax, 2023, [§3.1, probabilidades entre 0 y 1](https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology) y [§3.3, regla de la unión](https://openstax.org/books/introductory-statistics-2e/pages/3-3-two-basic-rules-of-probability). La desigualdad se deduce de esas reglas.
- **Nota:** La resta está bien hecha; el error es generar un experimento imposible y presentar 1,04 como probabilidad correcta. Las semillas 0–2 sí son compatibles. La revisión del rango de generación motivó esta comprobación adicional, cuyo primer caso encontrado fue la semilla 18. No se arregla limitando la respuesta a 1: deben corregirse los datos o pedir que el alumno detecte su incompatibilidad.

### A-ARI-057 · aritmetica.estadistica · idea ponderada · ahoraTu, semilla 2

- **Ubicación:** [estadistica.js, L581–589](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L581).
- **Lo que dice el texto:** «Una población se multiplica por 2 el primer año y por 1,13 el segundo». La solución muestra «G = √(2 · 1,13) = 1,5».
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Mostrar el dato original **1,125** para conservar la clave exacta 1,5, o recalcular todo con el dato visible 1,13: G = √2,26 ≈ **1,5033**, usando cuatro decimales como los que admite esta pregunta.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, §6.1, crecimiento por factores sucesivos: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/6-1-exponential-functions). Comprobación propia: el factor buscado satisface G² = a·b.
- **Nota:** El código conserva internamente b = 1,125, pero el enunciado lo redondea a dos decimales. También quedan desajustados los distractores: con los datos visibles, el promedio simple es 1,565, no 1,5625, y el producto es 2,26, no 2,25. No basta cambiar «=» por «≈»: debe haber un mismo conjunto de datos para pregunta, opciones y solución. El ejemplo `resuelve` de la misma semilla sí escribe 1,125 y es correcto.

### A-ARI-058 · aritmetica.probabilidades · idea espacio · predice.siFuera

- **Ubicación:** [probabilidades.js, L108](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/probabilidades.js#L108).
- **Lo que dice el texto:** Ante la respuesta «Las dos son igual de probables», para obtener 5 y 6 frente a dos 6: «Sería cierto si el orden no contara.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «Aunque al nombrar el evento no importe el orden, 5 y 6 reúne dos resultados: (5,6) y (6,5). Dos 6 reúne uno. Al agrupar resultados se suman sus probabilidades; los grupos no quedan necesariamente igual de probables.»
- **Fuente:** Illowsky y Dean, *Introductory Statistics 2e*, 2023, §3.1, condición de equiprobabilidad para dividir casos: [texto](https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology).
- **Nota:** Con dados equilibrados e independientes, las probabilidades siguen siendo 2/36 y 1/36 aunque se registren parejas sin orden. Hay 21 parejas no ordenadas, pero no pesan todas 1/21: las dobles pesan 1/36 y las de números distintos, 2/36. La clave actual es correcta; el feedback enseña una condición falsa. Conviene declarar al inicio que los dados de estos ejercicios son equilibrados y los lanzamientos independientes.

### A-ARI-059 · aritmetica.estadistica · idea tabla-frecuencias · lee, resuelve y ahoraTu

- **Ubicación:** [estadistica.js, L86](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L86), L141–143 y L193.
- **Lo que dice el texto:** «Si es un número, es cuantitativa»; «¿Tiene sentido un valor con decimales? Si sí, es continua.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Una variable cuantitativa expresa una cantidad; escribir una categoría con cifras no la vuelve cuantitativa. Es discreta si sus valores posibles se pueden enumerar; continua si se modela mediante cualquier valor de un intervalo. Contar suele dar variables discretas y medir suele dar continuas, pero mirar si aparecen decimales no basta.»
- **Fuente:** Universidad de California, Berkeley, curso *Stat 20*, otoño de 2026, «Data types and data frames — Extra Practice», preguntas 1, 5 y 7: [material docente](https://stat20.berkeley.edu/fall-2026/extras/data-types-data-frames.html).
- **Nota:** Contraejemplos propios: el número de una camiseta identifica una categoría; un examen que asigna medio punto por respuesta produce 0; 0,5; 1; 1,5…, valores discretos con decimales. Una altura anotada como 160 cm sigue siendo una medición de una magnitud continua. Las clasificaciones de las semillas 0–2 son correctas; falla el criterio general que se propone para otros casos.

### A-ARI-060 · aritmetica.estadistica · idea ponderada · lee

- **Ubicación:** [estadistica.js, L491](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L491).
- **Lo que dice el texto:** «uno de 4 créditos tiene más horas de clase que uno de 2».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Los créditos representan una carga de formación. En un promedio ponderado por créditos, una nota de un curso de 4 créditos pesa el doble que la de uno de 2. La relación entre créditos y horas depende del tipo de actividad.»
- **Fuente:** Congreso de la República del Perú, Ley Universitaria 30220, 2014, artículo 39, reproducido en el portal de la Facultad de Ciencias Jurídicas y Políticas de la UNA Puno: [texto oficial universitario](https://derecho.unap.edu.pe/2019/06/20/ley-no-30220-ley-universitaria/). Distingue un mínimo de 16 horas lectivas de teoría y el doble de práctica por crédito.
- **Nota:** Si la equivalencia es h horas teóricas o 2h prácticas por crédito, 4 créditos solo teóricos y 2 solo prácticos pueden representar ambos 4h horas. No se cuestiona el promedio por créditos; se elimina una comparación de horas que necesita condiciones adicionales. No se afirma haber verificado aquí una malla específica ni la reglamentación completa de matrícula de la UNA.

### A-ARI-061 · aritmetica.estadistica · idea cuartiles · lee, regla y explicaciones

- **Ubicación:** [estadistica.js, L629](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L629) y L671–673.
- **Lo que dice el texto:** «El percentil k deja debajo el k % de los datos»; «Si la posición cae entre dos datos, se interpola entre ellos.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Los cuartiles y percentiles ubican cortes de posición en los datos ordenados. En una muestra finita, y especialmente con empates, no siempre queda exactamente ese porcentaje por debajo del valor.» Conservar la convención anunciada: para p = k/100, calcular h = p(n + 1); si 1 < h < n, interpolar; si h ≤ 1, tomar el mínimo; si h ≥ n, el máximo. Para h entero interior se toma ese dato.
- **Fuente:** NIST/SEMATECH, *e-Handbook of Statistical Methods*, §7.2.6.2, «Percentiles», s. f., método R6 y extremos de la interpolación: [texto](https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm).
- **Nota:** En el propio `predice`, Q1 = 5 para 3,5,6,8,10,12,15. Solo 1 de 7 datos queda estrictamente debajo: aproximadamente 14,29 %, no 25 %. La fórmula elegida no está mal; hay que corregir su interpretación literal. Con esos mismos siete datos, P5 da h = 0,4: no existen los datos de posiciones 0 y 1 para interpolar de la forma descrita. El método requiere la regla del extremo. Todos los cuartiles de las semillas revisadas se calcularon bien según la convención explícita.

### A-ARI-062 · aritmetica.estadistica · idea dispersion · regla.condicion

- **Ubicación:** [estadistica.js, L780](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L780).
- **Lo que dice el texto:** «para una muestra, entre n − 1. El CV pide media positiva».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Aquí llamamos varianza muestral a la que divide entre n − 1; requiere n ≥ 2. Para interpretar el CV como dispersión relativa, además de media positiva necesitamos una escala cuyo cero tenga significado real, como masa o duración. No se interpreta del mismo modo para grados Celsius o calificaciones.»
- **Fuente:** NIST, *Dataplot Reference Manual*, «Coefficient of Variation», actualización de 24 de enero de 2017, apartado Description: [texto](https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/coefvari.htm). Para la varianza corregida: NIST/SEMATECH, *e-Handbook*, [§1.3.5.6](https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm).
- **Nota:** Ejemplo propio: dos temperaturas de 10 y 20 °C tienen media 15 y desviación poblacional 5; CV = 1/3. En kelvin son 283,15 y 293,15, con media 288,15 y la misma desviación 5; CV ≈ 0,01735. El fenómeno físico no cambió: la interpretación del cociente depende del cero. Los ejemplos de varianza de la app sí distinguen población y muestra y sus cuentas son correctas.

### A-ARI-063 · aritmetica.analisis-combinatorio · idea principios · regla.condicion

- **Ubicación:** [analisis-combinatorio.js, L150](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/analisis-combinatorio.js#L150).
- **Lo que dice el texto:** «las etapas son independientes»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si hay m opciones para la primera etapa y, después de cualquiera de ellas, exactamente k opciones para la segunda, hay m·k resultados. Puede cambiar cuáles son las opciones disponibles: lo que debe mantenerse para ese producto es su cantidad.»
- **Fuente:** Richard Hammack, *Book of Proof*, 3.ª ed., 2018, revisión 3.4 de 2025, §3.2, pp. 67–72, en especial el conteo sin repetición y Fact 3.1: [PDF](https://richardhammack.github.io/BookOfProof/Main.pdf#page=79).
- **Nota:** Ejemplo propio: elegir dos representantes distintos en orden entre cinco da 5×4. La segunda elección depende de quién salió primero, pero siempre quedan cuatro opciones. «Independientes» puede confundirse con la condición probabilística P(A ∩ B) = P(A)P(B), que no es necesaria para este conteo. Si cada primera elección deja una cantidad distinta, hay que sumar los tamaños de esas ramas.

### A-ARI-064 · aritmetica.analisis-combinatorio · idea circular · regla.condicion y feedback

- **Ubicación:** [analisis-combinatorio.js, L397](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/analisis-combinatorio.js#L397), también L429.
- **Lo que dice el texto:** «Si también reflejar es igual (un collar), se divide entre 2.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Con n ≥ 3 objetos distintos, si se identifican giros y reflejos, hay (n − 1)!/2 disposiciones. Con uno o dos objetos distintos hay una sola.» Mantener separadas fila, ronda y collar.
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §3.9, «The Division and Pigeonhole Principles», p. 104 y siguientes: [PDF](https://richardhammack.github.io/BookOfProof/Main.pdf#page=116). Aplicación propia: la división exige que cada grupo de equivalentes tenga la misma cantidad que se está dividiendo.
- **Nota:** Para n = 2, la fórmula sin condición daría 1/2 disposición. Además, en `ahoraTu`, semilla 2, se pregunta una **banca** de 8 personas. El distractor 2520 corresponde a 8!/(8×2), no a dividir solo entre 2 los 8! órdenes de la banca. El feedback debe decir que contó un collar, identificando tanto giros como reflejos. La clave 40320 es correcta.

### A-ARI-065 · aritmetica.probabilidades · idea bayes · regla.condicion

- **Ubicación:** [probabilidades.js, L388](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/probabilidades.js#L388).
- **Lo que dice el texto:** «los casos Aᵢ no se solapan y juntos cubren todo».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Añadir «Para calcular P(Aᵢ | F), necesitamos P(F) > 0. En los términos que usan P(F | Aᵢ), cada caso considerado debe tener probabilidad positiva; los casos de probabilidad cero se omiten en esta presentación elemental».
- **Fuente:** Illowsky y Dean, *Introductory Statistics 2e*, 2023, §3.3, definición por cociente de la probabilidad condicional: [texto](https://openstax.org/books/introductory-statistics-2e/pages/3-3-two-basic-rules-of-probability).
- **Nota:** Si ninguna máquina produce artículos fallados, P(F) = 0 y el cociente del posterior es 0/0. No puede contestarse qué fracción de los fallados proviene de una máquina. La condición P(B) > 0 sí aparece en la idea anterior; debe conservarse al reutilizar la operación en Bayes. Las semillas 0–2 de esta idea tienen denominadores positivos.

### A-ARI-066 · aritmetica.estadistica y aritmetica.probabilidades · ejemplos, soluciones y coincide

- **Ubicación:** [estadistica.js, L526](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L526), L532 y L570; varias soluciones de frecuencias, centrales, Bayes y esperanza.
- **Lo que dice el texto:** «1,2845 · 1,2845 = 1,65»; en otro ejemplo, «168/13 = 12,92».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Usar ≈ cuando se redondea y expresar la precisión solicitada. Conservar los valores exactos al operar: √1,65 ≈ 1,2845, cuyo cuadrado redondeado aproxima 1,65; 168/13 ≈ 12,92.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, §6.1, presentación de cálculos aproximados: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/6-1-exponential-functions). Recálculo independiente de las expresiones citadas.
- **Nota:** 1,2845² = 1,64994025 y 12,92×13 = 167,96. También 5/21 ≈ 0,238, 47/7 ≈ 6,71, 5/15 ≈ 33,33 % y 10/6 − 5 ≈ −3,33. Estas aproximaciones son adecuadas al nivel; falla escribirlas como exactas. Se distingue del A-ARI-057, donde se altera el dato que el alumno necesita para resolver.

### A-ARI-067 · aritmetica.estadistica · idea centrales · ahoraTu.siFuera

- **Ubicación:** [estadistica.js, L460–461](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/estadistica.js#L460).
- **Lo que dice el texto:** «Esa es la moda»; «Ese es el del medio sin ordenar.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Usar «una de las modas» cuando varias frecuencias máximas empatan. Si hay una cantidad par de datos, hablar de una de las dos posiciones centrales y recordar que primero se ordena y luego se promedian sus valores.
- **Fuente:** Illowsky y Dean, *Introductory Statistics 2e*, 2023, §2.5, mediana para n par y conjuntos bimodales: [texto](https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data).
- **Nota:** En la semilla 0, los datos 5,8,13,8,6,2,5 tienen dos modas: 5 y 8. En la semilla 1, 9,9,14,4,4,6 tiene modas 4 y 9; la mediana es (6 + 9)/2 = 7,5. El distractor 14 es el **tercer** dato de la lista sin ordenar, no un único elemento central de seis datos. Las claves de media y mediana son correctas.

## Registro de recálculo

R = `resuelve`; T = `ahoraTu`. Cada celda enumera las semillas **0 / 1 / 2**. Las aproximaciones se indican con ≈.

| Unidad · idea | R: 0 / 1 / 2 | T: 0 / 1 / 2 |
|---|---|---|
| estadística · tabla-frecuencias | 13 / 2/9≈0,222 / cuantitativa discreta | 15 / 5/21≈0,238 / cuantitativa discreta |
| estadística · graficos | 72° / 9° / 6° | 24° / 72° / 6° |
| estadística · centrales | 26/3≈8,67 / 4 / 14 | 47/7≈6,71 / 7,5 / 15 |
| estadística · ponderada | 168/13≈12,92 / 14 / 1,5 con 1,125 | 13,8 / 116/9≈12,89 / **√2,26≈1,5033 con el dato visible** |
| estadística · cuartiles | 9 / 25 / 13 | 11 / 21 / 5 |
| estadística · dispersion | 5,2 / 10/3≈3,33 / 6,8 | 3,2 / 12 / 0,8 |
| combinatoria · principios | 16 / 8 / 56 | 21 / 8 / 14 |
| combinatoria · variaciones | 210 / 56 / 10000 | 72 / 210 / 1000 |
| combinatoria · circular | 120 / 720 / 40320 | 5040 / 120 / 40320 |
| combinatoria · repeticion | 12 / 180 / 6720 | 30 / 12 / 6720 |
| combinatoria · combinaciones | 35 / 72 / 45 | 45 / 210 / 45 |
| probabilidad · espacio | No existe R en el archivo | 1/2 / 1/6 / 1/15 |
| probabilidad · union | No existe R en el archivo | 37/50 / 14/25 / 17/25 |
| probabilidad · condicional | No existe R en el archivo | 2/3 / 1/3 / no son independientes |
| probabilidad · bayes | No existe R en el archivo | 8 % / 1/3≈33,33 % / 6,5 % |
| probabilidad · esperanza | No existe R en el archivo | 4,8 / 4 / pérdida media de 10/3≈3,33 soles |

Control adicional: `probabilidades.union.ahoraTu.generar(18)` produce 26/25; el veredicto correcto es **datos incompatibles**, no una probabilidad válida.

Las claves de `predice` coinciden bajo sus modelos, salvo las precisiones de interpretación y redondeo documentadas: estadística 14, 90°, 4, ≈28,45 %, 5 y 26/3; combinatoria 5, 120, 24, 60 y 20; probabilidades 2/36 frente a 1/36, 11/36, 2/3, 62,5 % y 3,5. El `mira` de esperanza usa una variable distinta de la del `predice`, con valores 0,2,12 y probabilidades 1/2,1/3,1/6: su esperanza es 8/3 ≈ 2,67. Se verificó como un ejemplo diferente.

**Sin otros hallazgos:** Unidad `estadistica`: idea `graficos`, sin hallazgos conceptuales; se observó únicamente la concordancia «1 llegan a pie», que puede ajustarse a «1 llega». Unidad `analisis-combinatorio`: ideas `variaciones`, `repeticion` y `combinaciones`, sin observaciones. Unidad `probabilidades`: ideas `condicional` y `esperanza`, sin observaciones conceptuales adicionales a la precisión transversal de redondeo.

## Cierre de cobertura de aritmética

Los archivos siguientes se complementan; ninguno sustituye las partes anteriores.

| Archivo | Unidades | Ideas | Fijos | Instancias mínimas | Grave / media / leve |
|---|---|---:|---:|---:|---|
| [A-aritmetica-1.md](A-aritmetica-1.md) | numeracion; cuatro-operaciones | 12 | 180 | 72 | 0 / 3 / 2 |
| [A-aritmetica-2.md](A-aritmetica-2.md) | divisibilidad; numeros-primos-y-divisores | 12 | 180 | 72 | 1 / 4 / 1 |
| [A-aritmetica-3.md](A-aritmetica-3.md) | mcd-y-mcm; numeros-racionales | 12 | 180 | 72 | 0 / 3 / 2 |
| [A-aritmetica-4.md](A-aritmetica-4.md) | potenciacion-y-radicacion; sucesiones-y-series | 11 | 90 | 66 | 3 / 4 / 0 |
| [A-aritmetica-5.md](A-aritmetica-5.md) | razonamiento-numerico; razones-y-proporciones | 10 | 0 | 60 | 2 / 5 / 2 |
| [A-aritmetica-6.md](A-aritmetica-6.md) | magnitudes-proporcionales; porcentajes | 9 | 0 | 54 | 0 / 7 / 2 |
| [A-aritmetica-7.md](A-aritmetica-7.md) | interes-y-descuento; mezclas-y-aleaciones | 9 | 0 | 54 | 0 / 5 / 2 |
| [A-aritmetica-8.md](A-aritmetica-8.md) | logica-proposicional; conjuntos | 10 | 0 | 60 | 0 / 5 / 2 |
| Este archivo, parte 9 | estadistica; analisis-combinatorio; probabilidades | 16 | 0 | 81 | 3 / 7 / 2 |
| **Total: 19 unidades** | | **101** | **630** | **591** | **9 / 43 / 15** |

Fuera de la muestra mínima se verificaron dos casos dirigidos: suficiencia, semilla 23, en la parte 5; unión de probabilidades, semilla 18, en esta parte. La observación editorial E-ARI-01 de la parte 7 se mantiene aparte del total conceptual.

## Límites y dudas

- La revisión identifica fallos reproducibles, pero no prueba que todas las semillas posibles estén libres de otros fallos.
- Las convenciones de cuartiles varían: se respeta la que la unidad anuncia y se corrigen su interpretación y sus extremos. No se reemplaza por otra por preferencia.
- No se atribuyen al alumnado peruano porcentajes de error derivados de estas comprobaciones: se audita el contenido, no se ha medido una población de estudiantes.
- La página de Penn State consultada como contraste para Bayes no pudo abrirse por tiempo de espera. No se usa como evidencia; se emplea la definición de probabilidad condicional de OpenStax.
- El siguiente curso pendiente, según el orden del encargo, es **trigonometría**.
