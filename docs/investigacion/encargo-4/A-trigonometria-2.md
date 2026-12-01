# Encargo 4 · Bloque A · Trigonometría, parte 2: razones agudas y triángulos rectángulos

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-2.md`.
- **Cobertura de esta parte:** 2 unidades, 10 ideas, **150 ejemplos fijos y 60 instancias generadas**, semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`.
- **Resultado:** **5 fichas CORREGIR: 1 grave, 2 medias y 2 leves**. Una observación editorial adicional, E-TRI-01, queda fuera del recuento conceptual.
- **Acumulado de trigonometría, partes 1–2:** 4 de 19 unidades, 20 ideas, 300 ejemplos fijos, 120 instancias generadas; **13 hallazgos: 1 grave, 9 medios y 3 leves**, más E-TRI-01.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-009 | grave | razones-trigonometricas-agudas · aproximados | El ángulo de 37° no mide 36,87°: distinguir la aproximación de la medida exacta |
| A-TRI-011 | media | triangulos-rectangulos · elevacion-depresion; dos-angulos | Distinguir altura sobre el ojo y altura sobre el suelo; indicar cuándo se suma o resta |
| A-TRI-012 | media | triangulos-rectangulos · dos-angulos | Añadir la alineación necesaria para sumar o restar distancias al pie |
| A-TRI-010 | leve | razones-trigonometricas-agudas · notables | Presentar la racionalización como forma de escritura equivalente |
| A-TRI-013 | leve | triangulos-rectangulos · angulo-observacion | Restituir φ en una ecuación que contiene literalmente «[object Object]» |

## Método y alcance

Se leyeron `lee`, `predice`, `mira`, `regla`, los 15 ejemplos fijos de cada idea y las salidas de `resuelve` y `ahoraTu` con semillas 0–2, con sus alternativas y explicaciones. Se recalcularon razones, longitudes, ángulos, perímetros, áreas y problemas de observación. Las tablas finales registran los resultados.

Archivos estudiados: [razones-trigonometricas-agudas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/razones-trigonometricas-agudas.js) y [triangulos-rectangulos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-rectangulos.js). No se auditaron `mundo` ni los glosarios. Se consultaron los datos declarados de las figuras para interpretar los problemas; **no se certificó su presentación en pantalla**. No se modificó la app.

**Criterio sobre 37°, 53°, 16° y 74°:** las cuentas que anuncian expresamente las razones aproximadas que se usarán se comprueban dentro de ese modelo. No se señalan como claves falsas por diferir de una calculadora. Sí se corrige la afirmación teórica de que dos medidas distintas son una misma medida. Tampoco se atribuye a todos los exámenes peruanos una convención universal: cada ejercicio debe declarar la aproximación que adopta.

## Fichas

### A-TRI-009 · trigonometria.razones-trigonometricas-agudas · idea aproximados · regla

- **Ubicación:** [L2085–2089](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/razones-trigonometricas-agudas.js#L2085), especialmente `condicion`. Contrasta con la explicación correcta de `predice` y `mira`.
- **Lo que dice el texto:** «Por convención, sen 37° = 3/5: 37° mide 36,87°.»
- **Veredicto:** **CORREGIR (grave)**. La última afirmación es falsa; no es solamente la omisión del signo de aproximación en una cuenta escolar.
- **Lo correcto:** «En el triángulo rectángulo de lados 3k, 4k y 5k, con k > 0, el ángulo opuesto a 3k mide aproximadamente 36,87°. Se suele redondear a 37°. Su seno exacto es 3/5; el seno de 37° es aproximadamente 0,601815. Cuando el problema indique usar 3/5 para sen 37°, estamos trabajando con una aproximación.» Para 7k, 24k y 25k, los ángulos son aproximadamente 16,26° y 73,74°, redondeados a 16° y 74°.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§8.3, definición de las funciones trigonométricas inversas y cálculo de ángulos a partir de lados](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions). Los valores siguientes son cálculo propio.
- **Nota:** arctan(3/4) ≈ 36,86989765°; su complemento ≈ 53,13010235°. arctan(7/24) ≈ 16,26020471°; su complemento ≈ 73,73979529°. Por tanto, 37° ≠ arctan(3/4). Cambiar también «Lados 7k, 24k y 25k: 16° y 74°» por «ángulos que se redondean a 16° y 74°». Conservar el contraste ya bien planteado en `predice`: es precisamente lo que esta condición contradice. No hace falta sustituir todos los ejercicios de ternas por cálculos decimales.

### A-TRI-010 · trigonometria.razones-trigonometricas-agudas · idea notables · lee y ejemplo 12

- **Ubicación:** [L1472](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/razones-trigonometricas-agudas.js#L1472), ejemplo «Halla x con notables»; también `lee`, L1608.
- **Lo que dice el texto:** «Error típico: dejar 4/√3, con la raíz abajo.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «4/√3 y 4√3/3 representan el mismo número. Aquí escribimos el resultado con denominador racional: 4√3/3.» Si racionalizar forma parte de lo pedido, explicitar esa presentación en el enunciado y distinguirla de hallar un valor incorrecto.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§1.3, “Rationalizing Denominators”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/1-3-radicals-and-rational-exponents): se multiplica por una forma de 1 y el valor no cambia.
- **Nota:** La unidad ya enseña a racionalizar y la cuenta está bien: x·√3/2 = 2 da x = 4/√3 = 4√3/3. La precisión solicitada es no confundir una convención de presentación con una respuesta matemáticamente falsa. Los datos del ejercicio muestran ejemplos de racionalización; no justifican llamar incorrecto al número equivalente.

### A-TRI-011 · trigonometria.triangulos-rectangulos · ideas elevacion-depresion y dos-angulos · regla, lee y ejemplos

- **Ubicación:** [L1331–1332](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-rectangulos.js#L1331), dato común `D3.ojo`; regla L1736–1737. Aplicación a la combi: L2099–2101, `predice` L2131 y ejemplo 8 de `dos-angulos`.
- **Lo que dice el texto:** «Si la visual sale de los ojos o de un instrumento, se suma su altura.» La ecuación contigua es h = d·tan θ + ojos.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «La tangente da la diferencia de altura entre el ojo y el punto observado. Si el punto está arriba, su altura es altura del ojo + d·tan θ; si está abajo, es altura del ojo − d·tan θ. Todas las alturas deben medirse desde el mismo nivel.» Para obtener la altura total de una torre desde el suelo, la primera forma requiere que su base esté en ese nivel. En los problemas de la combi, declarar que se desprecia la altura de los ojos, o llamar al resultado altura de la punta sobre la horizontal del ojo.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.2, “Using Right Triangle Trigonometry to Solve Applied Problems”, ángulos de elevación y depresión](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-2-right-triangle-trigonometry). Las fórmulas con altura de referencia son deducción geométrica propia.
- **Nota:** Contraejemplo propio: ojo a 10 m, distancia horizontal 8 m y depresión 45° hacia la punta de un objeto. La punta está a 10 − 8 = 2 m, no a 18 m. Para pasar de alturas sobre el suelo a alturas sobre el ojo, se resta: los ejemplos 7 y 15 de `angulo-observacion` lo hacen bien, pero reciben el dato común «se suma». Conservar esos procedimientos y corregir el dato. En la combi, avanzar 200 m entre elevaciones 30° y 60° da 100√3 m **por encima del ojo**; si el ojo está a 2 m del mismo suelo, la altura total es 100√3 + 2 m. Los ejercicios que dicen expresamente «punto del suelo» sí fijan altura cero.

### A-TRI-012 · trigonometria.triangulos-rectangulos · idea dos-angulos · regla

- **Ubicación:** [L2158–2162](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-rectangulos.js#L2158); dato común `D4.mismo`, L1765.
- **Lo que dice el texto:** «Las dos visuales llegan a la misma punta, sobre suelo horizontal.» Y: «Del mismo lado se restan; de lados opuestos, se suman.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para sumar o restar así, los dos lugares de observación y el pie deben estar en una misma recta horizontal. Las visuales comparten una misma diferencia de altura. Si el pie queda entre los lugares, las distancias se suman; si ambos quedan al mismo lado del pie, se resta la menor de la mayor.» Con puntos del suelo y punta por encima, usar ángulos agudos; si se despeja con la resta, los dos ángulos deben ser distintos.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§2.1, “Using the Distance Formula”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/2-1-the-rectangular-coordinate-systems-and-graphs). Aplicación propia a las distancias horizontales; la condición de igual nivel del ojo se desarrolla en A-TRI-011.
- **Nota:** Contraejemplo propio en el plano del suelo: pie O = (0,0), A = (16,0), B = (0,9). Con punta 12 m sobre O, cada distancia al pie se obtiene correctamente mediante la cotangente, pero AB = √337 ≈ 18,36 m, no 16 − 9 ni 16 + 9. Suelo horizontal no implica alineación. Los datos de `cerroFig` y `opuestosFig` sí colocan puntos alineados: no se señalan sus claves como falsas. La corrección es trasladar esa hipótesis de la figura a la regla general.

### A-TRI-013 · trigonometria.triangulos-rectangulos · idea angulo-observacion · mira

- **Ubicación:** [L2511](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-rectangulos.js#L2511), última ecuación de `mira`.
- **Lo que dice el texto:** «a 1 m: [object Object] ≈ 17,1°». Se transcriben como espacios normales los espacios inseparables del dato generado.
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «A 1 m: φ ≈ 17,1°.»
- **Fuente:** El propio módulo en el commit auditado, ecuación de `mira`; comprobación directa del valor de ese campo después de cargar la unidad. Para el significado matemático de arctan, Abramson, 2021, [§8.3](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions).
- **Nota:** No es un artefacto del extractor del informe: el campo `ecuacion` contiene ya la cadena literal «[object Object]». El valor numérico sí es correcto: arctan(6/1) − arctan(2/1) ≈ 17,10272897°. Se informa el defecto del contenido generado, sin afirmar que se haya observado una pantalla de la app ni proponer un cambio de código.

## Observación editorial, fuera del recuento conceptual

**E-TRI-01 · triangulos-rectangulos · elevacion-depresion · ejemplo 1.** En [L1421–1422](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-rectangulos.js#L1421) aparecen «La torre de la iglesia» y «torre de una iglesia». La cuenta 30·3/4 = 22,5 m es correcta bajo la aproximación declarada. Sustituir el contexto por «torre de la municipalidad» permite conservarla. Fuente: [encargo 4, §1, regla del proyecto 4](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md), que incluye religión entre los temas que se evitan como ejemplo. Es una observación editorial del proyecto, no un error de trigonometría.

## Registro de comprobaciones

Las cuentas de esta sección son propias, hechas a partir de los datos de la app. **R0–R2** son `resuelve`, **T0–T2** son `ahoraTu`; el número es la semilla. **E1–E15** siguen el orden de `ejemplos` de cada idea. Las respuestas que usan 37°/53° o 16°/74° se entienden dentro de la aproximación anunciada, salvo cuando el ángulo se da directamente y solo se suma o resta.

### Cobertura y predicciones

| Unidad | Ideas | Fijos | Generados |
|---|---|---:|---:|
| razones-trigonometricas-agudas | lados-desde-angulo, razon-cociente, notables, aproximados, complementarias | 75 | 30 |
| triangulos-rectangulos | un-lado-un-angulo, cateto-y-angulo, elevacion-depresion, dos-angulos, angulo-observacion | 75 | 30 |

| Idea | Resultado de `predice` comprobado |
|---|---|
| lados-desde-angulo | Al cambiar el ángulo de referencia a α, el opuesto es el lado del suelo, de 3 m |
| razon-cociente | 6/10 = 1,5/2,5 = 0,6; cambiar la escala no cambia el seno |
| notables | sen 60° = √3/2, no el doble de sen 30° |
| aproximados | arctan(3/4) ≈ 36,87°: no mide exactamente 37° |
| complementarias | cos 65° = sen 25° ≈ 0,42 |
| un-lado-un-angulo | Hipotenusa 50 y ángulo 37°: adyacente 40 bajo el modelo 3–4–5 |
| cateto-y-angulo | Opuesto 10 y ángulo 30°: hipotenusa 20 |
| elevacion-depresion | Depresión y elevación correspondientes valen 30° por las horizontales paralelas |
| dos-angulos | 200/(cot 30° − cot 60°) = 100√3; véase la referencia de altura en A-TRI-011 |
| angulo-observacion | Con bordes a 2 y 6 sobre los ojos, φ aumenta hasta 30° y luego tiende a 0° al acercarse más |

Para el último resultado, comprobación propia: con 0 < h₁ < h₂ y d > 0, tan φ = d(h₂ − h₁)/(d² + h₁h₂). Maximizarlo equivale a minimizar d + h₁h₂/d, cuyo mínimo se alcanza en d = √(h₁h₂), pues (d − √(h₁h₂))² ≥ 0. Con h₁ = 2 y h₂ = 6, d = 2√3; las elevaciones son 30° y 60°. Esta comprobación es respaldo del informe, no una propuesta de adelantar identidades de arcos compuestos en la unidad.

### Generadores: razones-trigonometricas-agudas

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| lados-desde-angulo | (CO,CA,H) = (4,5;6;7,5), (6;8;10), (40;30;50) | H = 13; CO = PR y CA = QR; CA de α = 8 |
| razon-cociente | (sen,cos,tan) = (4/5,3/5,4/3); (4/5,3/5,4/3); (3/5,4/5,3/4) | 7/25; 5/12; 1/2 |
| notables | 1; 1 + √3; 2√3/3 | 1/2; 60°; √3 |
| aproximados | Perímetros: 6 m; 6,72 m; 11,2 m | H = 3 m; cos 74° ≈ 7/25; perímetro 48 |
| complementarias | 3; 3; 4 | 1; x = 10°; x = 6° |

Detalles de control: para R1 de aproximados, lados 2,88; 0,84; 3; para R2, 1,4; 4,8; 5. En complementarias T1, 3x + 19° y 2x + 21° suman 90°: x = 10°. En T2, tan A·cot B = 1, con A y B agudos, implica A = B; 2x + 27° = x + 33° da x = 6°.

### Generadores: triangulos-rectangulos

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| un-lado-un-angulo | 3√3 m; 6 m; 3√3 m | 7√3 cm; perímetro 56 dm; HB = a·sen²θ |
| cateto-y-angulo | 6√3 m; 12 m; 12 m | 4√3 m; 14√3/3 cm; h(csc θ − cot θ) |
| elevacion-depresion | 18 m; 33,5 m; 50√3 m | 5√3 + 1,5 m; 48 m; 25 m |
| dos-angulos | 14 m; 12√3 m; 9 m | 300 + 100√3 m; 8 m; 96 m |
| angulo-observacion | 16°; 8°; 8° | 29°; 6 m; 98° |

Controles destacados: T0 de dos-angulos usa 200/(1 − 1/√3) = 300 + 100√3, no 200√3. T2 usa avance 6·4 = 24 y h = 24/(1 − 3/4) = 96. En observación T2, base 24 m bajo la ventana y techo 32 m por encima, a 24 m de distancia: 45° + 53° = 98° en el modelo declarado.

### Ejemplos fijos: razones-trigonometricas-agudas

| Idea | E1–E5 | E6–E10 | E11–E15 |
|---|---|---|---|
| lados-desde-angulo | CA 1,5 m; CO 0,5 m; H 10 m; CA de α 2,4 m; CO de α 8 m | CO de θ 2,4 y de α 0,7 m; brazo 30 cm; CO 3 m; CO de α 6 y CA 8 m; CA 2,4 m | sombra 6 m; CA de α 2,4 y CO 1 m; CA 120 m; PQ 20 y QR 21; suma 30 cm |
| razon-cociente | 24/25; 0,08 = 8 %; 3/5; 3/4; 5/13 | 5/13; 15/8; base 2 m; poste 6 m; 7/5 | 23/17; 5/12; 12/13; 1/2; 12/5 |
| notables | 1/2; √2/2; √3; 1; 1/2 | 1; 1; √3/3; 60°; 5/4 | altura 40√3 cm y área 1600√3 cm²; x = 4√3/3; θ = 30° y distancia 6√3 m; altura 3√3/2 m; 2 |
| aproximados | 3/4; 3/5; 24/25; aproximadamente 16,26°; k = 3 m | altura 2 m; rampa 2,5 m; cable 10 m; sombra 6 m; perímetro 36 cm | perímetro 72 cm; AB 26 m; costo S/ 180; descenso 0,4 m; sombra se acorta 7 m |
| complementarias | 62°; 24/7; 5/3; 25/24; aproximadamente 0,64 | 2; √2; x = 30°; x = 40°; 2 | 5/2; x = 20°; x = 20°; 29/12; 1 |

E11 de notables usa √3 ≈ 1,73: altura 69,2 cm y área 2768 cm²; sus expresiones exactas están bien. El texto muestra ≈69 cm y ≈2770 cm², compatibles con redondear a unidades y decenas, respectivamente. Conviene conservar los exactos para no depender de esa precisión desigual; no se cuenta como clave errónea. E12 tiene la observación de escritura A-TRI-010. E13 de razon-cociente corresponde al rectángulo 12×5 y diagonal 13; E15, al triángulo inscrito en la semicircunferencia, con cateto faltante 12.

### Ejemplos fijos: triangulos-rectangulos

| Idea | E1–E5 | E6–E10 | E11–E15 |
|---|---|---|---|
| un-lado-un-angulo | 3√3 m; 2 m; 2 m; 15√2 m; 6 cm | alturas 3, 3√2, 3√3 y 6 m; diferencia 6√3 − 6 m; 2 m; 18√3 cm²; 4 m | altura a·sen θ·cos θ; cable 360 m; descenso 2 m; perímetro 2a(sen θ + cos θ); río 30 m |
| cateto-y-angulo | 2√3 m; 6 m; 8√3 m; 4 m; 12 cm | perímetro 15 + 5√3 cm; bajada 3 m y avance 3√3/2 m; 1,5 m; 54 cm²; perímetro 62 m | h = 6 m y separación 8√3 m; H = 39 cm; suma 24 m; h(1 + cot θ + csc θ); AD = 12 |
| elevacion-depresion | 22,5 m; 30 m; 10√3 m; 8√3 m; 30° | 13,5 m; 16,2 m; visual 100 m; 6 m; 37° | edificio 21 m; antena 3 m; 72 m; 200√3 s ≈ 346,4 s; 12 m |
| dos-angulos | 7 m; 18,75 m; 5 m; 10√3 − 10 m; 14 m | 30 m; 12 m; 30√3 m; 10 m; 21 m | D: 48 m; E: 2√3 m/s; A: 20√3 m; B: a/(cot α + cot β); C: 60 m |
| angulo-observacion | 8°; 29°; 45°; 30°; 16° | 7 m; 8°; 53°; 30°; mismo ángulo, 29° | E: 7 m; A: 82°; B: 21°; C: 3√3 m y 30°; D: 29° |

La igualdad de ángulos de observación de E10 no es solo efecto del redondeo: arctan(24/24) − arctan(7/24) = arctan(24/7) − arctan(7/7), por complementariedad; ambos valen aproximadamente 28,7398°. E5 de observación sí resta dos ángulos dados de 53° y 37°: 16° es exacto para esos datos. E14 tiene ambos bordes por encima del ojo y cumple la condición para el máximo √(h₁h₂).

En E6 de un-lado-un-angulo, la posición vertical a 90° se trata como caso físico límite separado; no se describe allí un triángulo no degenerado con dos ángulos rectos. No requiere corrección conceptual.

## Ideas sin otros hallazgos

- **Unidad razones-trigonometricas-agudas:** ideas 1, 2 y 5 (`lados-desde-angulo`, `razon-cociente`, `complementarias`) sin observaciones conceptuales en el alcance revisado; ideas 3 y 4, únicamente las fichas A-TRI-010 y A-TRI-009.
- **Unidad triangulos-rectangulos:** ideas 1 y 2 (`un-lado-un-angulo`, `cateto-y-angulo`) sin observaciones conceptuales; ideas 3–5, con las fichas y observación editorial indicadas. No se encontraron otras claves incorrectas en los casos calculados bajo sus modelos y aproximaciones.

## Dudas y límites

1. En «El muro entre edificios» y «El muro, con 30° y 60°», de `dos-angulos`, el texto dice «muro bajo», pero los datos de la figura representan sus extremos sobre el suelo. Las respuestas 14 m y 20√3 m son correctas si se observa la base del muro. Si se observara su borde superior a una altura no despreciable, faltaría esa altura. No se cuenta otro CORREGIR porque la figura declarada proporciona el modelo; conviene decir «los extremos de la base del muro» para hacerlo inequívoco.
2. En «Las dos lanchas», la figura declarada coloca ambas al mismo lado del faro, por lo que corresponde restar y obtener 60 m. No se acusa una segunda clave basándose solo en la frase «en línea con su pie» aislada de esa figura.
3. Se comprobaron las semillas mínimas exigidas, no todo el espacio de generación. La revisión cubre 4 de las 19 unidades de trigonometría al sumar la parte 1; el curso continúa pendiente en sus otras unidades.
