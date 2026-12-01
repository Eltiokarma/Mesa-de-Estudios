# Encargo 4 · Bloque A · Trigonometría, parte 4: reducción y circunferencia

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-4.md`.
- **Cobertura:** 2 unidades, 10 ideas, **75 ejemplos fijos y 46 instancias generadas**: las 45 correspondientes a las semillas 0–2 de todos los generadores disponibles, más la semilla 3 de variación para revisar la cotangente.
- **Resultado:** **7 fichas CORREGIR: 2 graves, 3 medias y 2 leves**. Los resultados y las claves de los ejercicios revisados son correctos; los dos hallazgos graves están en explicaciones de la variación.
- **Acumulado de trigonometría, partes 1–4:** 8 de 19 unidades, 41 ideas, 450 ejemplos fijos y 232 instancias generadas; **28 hallazgos: 4 graves, 18 medios y 6 leves**, más E-TRI-01 de la parte 2. Las ampliaciones de A-TRI-016 y A-TRI-019 se señalan sin contarlas otra vez.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-025 | grave | circunferencia-trigonometrica · variacion-cuadrantes | No asignar ±∞ como valor de tan o cot en un extremo |
| A-TRI-026 | grave | circunferencia-trigonometrica · variacion-cuadrantes | No atribuir a tan y cot un crecimiento seguido de decrecimiento durante una vuelta |
| A-TRI-022 | media | reduccion-al-primer-cuadrante · angulo-referencia | Limitar las fórmulas por cuadrante a la representación entre 0° y 360° |
| A-TRI-023 | media | reduccion-al-primer-cuadrante · angulo-referencia; cofuncion | Hacer que la descripción textual de la figura coincida con los datos del ejercicio |
| A-TRI-024 | media | circunferencia-trigonometrica · lineas-secante-cosecante | Incluir los cortes que están sobre la circunferencia: valores ±1 |
| A-TRI-027 | leve | circunferencia-trigonometrica · lineas-seno-coseno | Ajustar una explicación de distractor que invierte la comparación de ángulos |
| A-TRI-028 | leve | circunferencia-trigonometrica · arcos-reales | Identificar los límites exactos con π y sus aproximaciones decimales |

## Método y alcance

Se revisaron `lee`, `predice`, `mira`, `regla`, ejemplos, ejercicios y explicaciones de distractores. **Circunferencia trigonométrica no tiene `lee`, `resuelve` ni listas de ejemplos fijos en estas cinco ideas**; se confirmó directamente en el módulo. Su cobertura corresponde a los momentos presentes y a `ahoraTu`, no a supuestos ejemplos resueltos ausentes.

Archivos auditados: [reduccion-al-primer-cuadrante.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/reduccion-al-primer-cuadrante.js) y [circunferencia-trigonometrica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js). Se excluyeron `mundo` y glosarios. Las observaciones sobre figuras se basan en los datos y textos alternativos declarados; no certifican su apariencia en pantalla. No se modificó la app.

Las fórmulas se contrastaron con su representación estructurada original: no se señala como defecto una barra de fracción, paréntesis o valor absoluto que desaparezca al extraer texto plano. Las aproximaciones del triángulo 3–4–5 se aceptan como datos del modelo cuando el ejercicio las declara; no se cuentan sus resultados como errores de cálculo.

## Fichas

### A-TRI-022 · trigonometria.reduccion-al-primer-cuadrante · idea angulo-referencia · regla

- **Ubicación:** [L735–738](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/reduccion-al-primer-cuadrante.js#L735).
- **Lo que dice el texto:** «θ termina dentro de un cuadrante; en el I, α = θ.» Las ecuaciones indican α = 180° − θ, θ − 180° o 360° − θ.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Primero representa el mismo lado final con un ángulo θ₀ entre 0° y 360°, sumando o restando vueltas completas. Si θ₀ no cae sobre un eje, el ángulo de referencia es θ₀ en I, 180° − θ₀ en II, θ₀ − 180° en III y 360° − θ₀ en IV.»
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§7.3, “Finding Reference Angles” y su procedimiento](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle).
- **Nota:** Contraejemplo propio: 480° termina en II, pero 180° − 480° = −300° no es su ángulo de referencia. Al quitar una vuelta queda 120° y α = 60°. Para −60° se usa 300° y también α = 60°. La idea posterior `mayores-negativos` enseña correctamente la reducción; falta explicitar aquí el alcance de estas fórmulas. No se encontró una clave incorrecta por esta omisión en las semillas revisadas.

### A-TRI-023 · trigonometria.reduccion-al-primer-cuadrante · ideas angulo-referencia y cofuncion · ejemplos / ahoraTu / descripción de figura

- **Ubicación:** texto alternativo común en [L391](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/reduccion-al-primer-cuadrante.js#L391); `angulo-referencia`, generación en L603–615 y ejemplos E6, E7, E11, E12 y E14; `cofuncion`, E7 en L1833.
- **Lo que dice el texto:** En `angulo-referencia`, `ahoraTu`, semilla 1, el enunciado da «α = 16°», pero la figura declara «Giro θ de 245 grados, en el cuadrante III, con ángulo de referencia de 65 grados».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** La descripción accesible debe preservar los datos del problema. Para ese ejercicio: «Ángulo θ del cuadrante III y ángulo de referencia de 16° hacia el eje x; esquema no dibujado a escala. Se pide θ.» No anticipar la respuesta ni sustituir los datos por las coordenadas usadas para construir el esquema.
- **Fuente:** W3C/WAI, documentación de WCAG 2.2, versión web consultada el 1-12-2026, [“Understanding SC 1.1.1: Non-text Content”, apartados “Success Criterion” e “Intent”](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html): el texto alternativo debe cumplir un propósito equivalente. La contradicción numérica se comprobó directamente en el contenido de la app.
- **Nota:** «El dibujo no está a escala» permite un esquema aproximado, pero no justifica que su texto atribuya otros datos al ejercicio. Casos adicionales comprobados: E6 pide α = 25° en III (θ = 205°), mientras el `alt` dice 245°/65°; E7 pide 18° en IV (342°), pero describe 295°/65°; E11 resulta 135°/45°, pero describe 155°/25°; E12 resulta 240°/60°, pero describe 205°/25°; E14 resulta 280°/80°, pero describe 300°/60°. En `cofuncion`, E7 pide cos 250° y su `alt` dice 245°. Se propone corregir los textos del contenido, sin prescribir cambios de implementación.

### A-TRI-024 · trigonometria.circunferencia-trigonometrica · idea lineas-secante-cosecante · predice / regla / ahoraTu

- **Ubicación:** [L429](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js#L429), voz de la regla en L461 y explicación en L479.
- **Lo que dice el texto:** «No: S siempre queda fuera de la circunferencia». La voz dice: «Recíproca de un número entre −1 y 1: queda fuera de ese tramo.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «No: cuando existe, el corte S queda sobre la circunferencia o fuera de ella, nunca en su interior. Por eso |sec θ| ≥ 1.» Para la recíproca: «Si 0 < |u| ≤ 1, entonces |1/u| ≥ 1; los extremos −1 y 1 se conservan.» Aplicar también a csc.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.4, definiciones de secante y cosecante y valores sobre los ejes](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-4-the-other-trigonometric-functions). La ubicación del corte se deduce de esas definiciones.
- **Nota:** En θ = 0°, sec θ = 1 y S = (1;0) está sobre la circunferencia; en 180°, sec θ = −1. En 90°, csc θ = 1. La respuesta «no existe sec θ = 0,5» y las desigualdades con ≥ son correctas. También es correcta la frase de la regla «nunca caen dentro»; conservarla y alinear con ella la opción, la voz y la explicación.

### A-TRI-025 · trigonometria.circunferencia-trigonometrica · idea variacion-cuadrantes · ahoraTu

- **Ubicación:** [L570–583](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js#L570), semillas 2 y 3; revisar también el distractor `sentido`.
- **Lo que dice el texto:** Semilla 2: «Al entrar vale −∞ y al salir 0.» Semilla 3: «Al entrar vale +∞ y al salir 0.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Para tan en IV: «Al acercarte a 270° por la derecha, la tangente toma valores negativos sin límite inferior. Al avanzar hacia 360°, crece y se aproxima a 0. En 270° no está definida.» Para cot en III, explicar que tiende a +∞ al acercarse a 180° por la derecha y a 0 al aproximarse a 270°.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.2, gráficas, tablas y asíntotas de tangente y cotangente](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-2-graphs-of-the-other-trigonometric-functions).
- **Nota:** Comprobación propia: tan 271° ≈ −57,29; tan 300° ≈ −1,73; tan 359° ≈ −0,0175. Son valores finitos. La regla en L566 ya dice correctamente que ∞ no es un valor: el ejercicio la contradice. Se puede conservar «de −∞ a 0» como abreviatura de variación si se explica como tendencia, no como asignación de un número infinito a la función.

### A-TRI-026 · trigonometria.circunferencia-trigonometrica · idea variacion-cuadrantes · ahoraTu / siFuera

- **Ubicación:** [L580](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js#L580), distractor `max`, semillas 2 y 3.
- **Lo que dice el texto:** A la opción «Crece y luego decrece» responde: «Eso pasa a lo largo de una vuelta. Dentro del IV, tan va en un solo sentido.» Para cot repite la primera oración.
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Para tangente: «Recordaste que algunas razones cambian de sentido durante una vuelta. La tangente crece en cada tramo entre dos asíntotas; no tiene un máximo tras el cual empiece a bajar.» Para cotangente: «La cotangente decrece en cada tramo entre dos asíntotas.» No trasladar automáticamente el comportamiento de seno y coseno.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.2, “Analyzing the Graph of y = tan x” y “Analyzing the Graph of y = cot x”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-2-graphs-of-the-other-trigonometric-functions).
- **Nota:** El salto entre ramas no es un tramo de descenso de tan ni un ascenso de cot. Por ejemplo, tan 80° ≈ 5,67 y tan 100° ≈ −5,67 están separados por un ángulo donde la función no existe. Las claves «tan crece en IV» y «cot decrece en III» están bien; lo falso es validar como hecho general la primera oración de esta devolución.

### A-TRI-027 · trigonometria.circunferencia-trigonometrica · idea lineas-seno-coseno · ahoraTu / siFuera

- **Ubicación:** [L258–262](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js#L258), semilla 0, opción incorrecta `cos 110°` frente a `cos 350°`.
- **Lo que dice el texto:** «Sería cierto si cos creciera con el ángulo. Con signo: −0,34 < 0,98.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Comparaste las posiciones de las dos flechas. En 110° la abscisa es negativa y en 350° es positiva: cos 110° < cos 350°.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.3, seno y coseno como coordenadas y signos por cuadrante](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle). La evaluación del supuesto condicional es propia.
- **Nota:** Si el coseno creciera con el ángulo en ese intervalo, el mayor seguiría correspondiendo a 350°, no a 110°. Por eso la primera oración no explica el distractor elegido. Los valores y la desigualdad de la segunda oración sí son correctos: cos 110° ≈ −0,342020 y cos 350° ≈ 0,984808.

### A-TRI-028 · trigonometria.circunferencia-trigonometrica · idea arcos-reales · ahoraTu

- **Ubicación:** [L159–169](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js#L159), explicación y distractores de las semillas 0–2.
- **Lo que dice el texto:** Semilla 0: «10 está entre 9,42 y 11, múltiplos de π/2.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «3π < 10 < 7π/2. Como 3π ≈ 9,42 y 7π/2 ≈ 11, el punto termina en III.» En las otras semillas, mostrar igualmente el múltiplo exacto y marcar su aproximación.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.3, circunferencia unitaria y medidas en radianes](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle). Los límites y decimales de esta ficha son cálculos propios.
- **Nota:** 9,42 y 11 son redondeos, no los múltiplos exactos de π/2. Aquí 3π ≈ 9,42477796 y 7π/2 ≈ 10,99557429. La clasificación III de 10 rad es correcta, igual que las de 2 rad y 8,5 rad en las otras semillas. Es una precisión de notación, no un cambio de clave.

## Ampliaciones de fichas anteriores, sin duplicar el conteo

- **A-TRI-016:** `circunferencia-trigonometrica`, `lineas-secante-cosecante`, `predice`, [L431](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/circunferencia-trigonometrica.js#L431): «Cerca de 90° el coseno se acerca a 0, y la secante crece sin tope.» Precisar el lado: sec θ → +∞ desde la izquierda y → −∞ desde la derecha. Alternativamente, decir que **su valor absoluto** crece sin límite. Comprobación propia: sec 89° ≈ 57,30 y sec 91° ≈ −57,30. Fuente: Abramson, §8.2, gráficas de secante.
- **A-TRI-019:** al resumir que quitar vueltas conserva «las mismas razones» en `reduccion-al-primer-cuadrante`, `mayores-negativos`, conservar la precisión «donde estén definidas». Los casos numéricos revisados no evalúan razones indefinidas.

## Registro de recálculo

R = `resuelve`, T = `ahoraTu`; los tríos están en orden de semillas 0, 1 y 2. Los valores con 37° o 53° usan expresamente los datos aproximados 3–4–5 del ejercicio. Las listas siguientes registran resultados propios, no enunciados copiados de fuentes externas.

### Los 75 ejemplos fijos de reducción

| Idea | E1–E5 | E6–E10 | E11–E15 |
|---|---|---|---|
| angulo-referencia | 20°; 35°; 70°; 65°; 52° | 205°; 342°; en 270° no hay referencia aguda; {50°,130°,230°,310°}; 60° | 135°; 240°; suma 720°; 280°; 35° |
| misma-razon | 1/2; −√2/2; √3; −1/2; −4/5 | −2; −√2; −√3/3; −8 m; −1/5 | −3/5; −7; −4; −5√3 m; −2 |
| opuestos | −1/2; √2/2; −√3; 2; −5 cm | −1/2; −√2/2; −5/3; √3; 0 | −1; −2; −2; 12 cm; 0 |
| mayores-negativos | 1/2; √2/2; √3; 2; 1 | √3/2; −1; √3/2; −1/2; 15 cm | 0; 20 L; −1/2; 1/2; −1/2 |
| cofuncion | −sen φ; −cos φ; −cot φ; csc φ; −cos φ | ≈0,94; ≈−0,34; −30 cm; −4/3; 1 | 2; 10/3; 12/5; −40 cm; −2 |

Comprobaciones de los casos compuestos: `misma-razon`, E12: 5 sen 217° + 4 tan 135° = −3 − 4 = −7 según los datos declarados. `cofuncion`, E11: los productos son 1 y 1, total 2. E12: |−3 − 1/3| = 10/3. E15: el primer cociente es −1, el segundo 1 y se resta, resultado −2. Las hipótesis «φ agudo» excluyen los denominadores nulos en estos casos.

### Las 30 instancias generadas de reducción

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| angulo-referencia | 305° → 55°; 112° → 68°; 236° → 56° | 310° → 50°; α=16° en III → θ=196°; α=16° en II y IV → 164°+344°=508° |
| misma-razon | sen210°=−1/2; cos300°=1/2; tan150°=−√3/3 | tan143°=−3/4; csc307°+cot307°=−2; cot135°+4sec217°=−6 |
| opuestos | cos(−30°)=√3/2; sen(−45°)=−√2/2; tan(−30°)=−√3/3 | sec(−53°)=5/3; tan(−210°)=−√3/3; sec(−θ)cosθ+tan(−θ)cotθ=0 |
| mayores-negativos | sen855°=√2/2; cos1020°=1/2; tan600°=√3 | sec600°=−2; tan(−1290°)=−√3/3; cos(11π/3)=1/2 |
| cofuncion | sen(90°+φ)=cosφ; cos(270°−φ)=−senφ; tan(90°−φ)=cotφ | cot(180°+φ)=cotφ; tan(90°+φ)=−12/5; expresión de dos productos = 0 |

En T2 de `cofuncion`, el primer producto es −1 y el segundo −1: al restarlos queda 0. No se cuenta como segunda respuesta correcta una expresión que coincida solo para algún φ particular cuando se pregunta una identidad para φ agudo arbitrario.

### Las 16 instancias generadas de circunferencia

| Idea | T0; T1; T2 | Comprobación |
|---|---|---|
| arcos-reales | 10 rad → III; 2 rad → II; 8,5 rad → II | 3π<10<7π/2; π/2<2<π; 5π/2<8,5<3π |
| lineas-seno-coseno | cos350°; sen190°; cos40° | 0,984808>−0,342020; −0,173648>−0,342020; 0,766044>0,642788 |
| lineas-tangente-cotangente | T(1;−√3/3); C(−√3;1); T(1;−1) | tan330°, cot150° y tan315°, respectivamente |
| lineas-secante-cosecante | 3 para sec; 1,2 para csc; 0,6 para sen | Único valor admisible entre las opciones de cada instancia |
| variacion-cuadrantes | sen crece en IV; cos decrece en II; tan crece en IV | Recorridos: −1→0; 0→−1; −∞→0 entendido como límite |

**Caso adicional T3 de variación:** cot decrece en III; tiende a +∞ junto a 180° y a 0 junto a 270°. Confirma que A-TRI-025 y A-TRI-026 afectan también a cot. Las opciones repetidas por valor se eliminan en el contenido generado: no se presenta una segunda opción idéntica como incorrecta.

Los cinco `predice` de reducción dan, respectivamente: α=70° para 250°; cos240°=−1/2; cos(−60°)=1/2; cos480°=−1/2; cos110°=−sen20°. En circunferencia: 4 rad termina en III; cos100°>cos170°; cot120°=−√3/3; secθ=0,5 es imposible; tan crece en II. Las explicaciones de `mira` se cotejaron con estas cuentas.

## Ideas sin observaciones nuevas y límites

- **Unidad reduccion-al-primer-cuadrante:** ideas 2 (`misma-razon`) y 3 (`opuestos`) sin observaciones nuevas; idea 4 (`mayores-negativos`) sin observaciones nuevas de cálculo, con la precisión transversal de A-TRI-019. Las observaciones de las ideas 1 y 5 están en las fichas.
- **Unidad circunferencia-trigonometrica:** idea 3 (`lineas-tangente-cotangente`) sin observaciones. Su condición geométrica «OP vertical/horizontal» ya cubre las vueltas completas; no se interpreta la lista de ángulos entre paréntesis como una restricción adicional falsa.

No quedan dudas que justifiquen elevar otro caso a CORREGIR en esta parte. La auditoría cubre las semillas indicadas, no todas las posibles combinaciones de cada generador. Quedan las once unidades siguientes de trigonometría para entregas posteriores, empezando por identidades fundamentales y arcos compuestos.
