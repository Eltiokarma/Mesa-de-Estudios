# Encargo 4 · Bloque A · Aritmética, parte 7: interés, descuento, mezclas y aleaciones

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-7.md`.
- **Cobertura:** 2 unidades, 9 ideas, 54 instancias generadas, semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`. Sin bancos adicionales de ejemplos fijos.
- **Resultado conceptual:** 7 fichas CORREGIR: **0 graves, 5 medias y 2 leves**. Se añade una observación editorial del proyecto, separada de esos conteos.
- **Acumulado de cobertura, partes 1–7:** 14 de 19 unidades, 75 ideas, 630 ejemplos fijos y 450 instancias de la muestra mínima, más la comprobación adicional de la semilla 23 de la parte 5. Faltan lógica, conjuntos, estadística, análisis combinatorio y probabilidades.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-042 | **media** | `interes-y-descuento` · `simple-compuesto` | Distinguir tasa efectiva por período y tasa de capitalización continua |
| A-ARI-043 | **media** | `interes-y-descuento` · `descuento` | Delimitar el modelo comercial para que el efectivo sea positivo |
| A-ARI-044 | **media** | `interes-y-descuento` · `descuento` | El distractor anual también cambia el tipo de descuento en los ejercicios racionales |
| A-ARI-045 | **media** | `mezclas-y-aleaciones` · `precio-medio` | El promedio simple también coincide si los precios son iguales |
| A-ARI-046 | **media** | `mezclas-y-aleaciones` · `aspa` | Precisar precios distintos y si se exige cantidad positiva de ambos productos |
| A-ARI-047 | **leve** | `interes-y-descuento` · `tasas` | Cambiar «semestral» por el período que efectivamente se pregunta |
| A-ARI-048 | **leve** | Ambas unidades · varios ejemplos | Declarar redondeo y distinguir precio exacto de equilibrio y precio en céntimos |

**Observación editorial independiente:** E-ARI-01, uso de alcohol como ejemplo pese a la regla 4 del encargo. No se le asigna gravedad matemática ni se mezcla con los siete hallazgos conceptuales.

## Alcance y método

Se leyeron `lee`, `predice`, `mira`, `regla` y los pasos, alternativas y retroalimentación de las semillas 0, 1 y 2. Se recalcularon montos, tasas equivalentes, valores presentes, descuentos, vencimientos medios, precios ponderados, proporciones de mezcla, concentraciones y masas de oro.

No se auditó `mundo`, el glosario como bloque separado ni el comportamiento visual de `juega`. Los cálculos se evaluaron con las hipótesis de cada ejercicio: por ejemplo, la suma idealizada de volúmenes está **expresamente declarada** en la idea `alcohol`; no se denuncia como una omisión.

## Fichas

### A-ARI-042 · aritmetica.interes-y-descuento · idea simple-compuesto · lee y regla

- **Ubicación:** [interes-y-descuento.js, L83](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/interes-y-descuento.js#L83), especialmente L136–137.
- **Lo que dice el texto:** «La tasa i dice qué porcentaje se gana en cada período»; después presenta F = P(1 + i)ⁿ y F = Peⁱᵗ con la condición «El continuo es el límite cuando se capitaliza en cada instante».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «En F = P(1 + i)ⁿ, i es la tasa efectiva de cada período y n cuenta esos períodos. En capitalización continua usamos F = Peʳᵗ: r es la tasa continua y t se mide en su unidad de tiempo. Una tasa continua r produce una tasa efectiva eʳ − 1 en una unidad de tiempo.» Si se compara la misma cifra nominal entre regímenes, decirlo: el límite mantiene fija la tasa nominal anual r en P(1 + r/m)ᵐᵗ.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, §6.1, «Applying the Compound-Interest Formula» y «Investigating Continuous Growth»: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/6-1-exponential-functions).
- **Nota:** Las tres fórmulas son correctas para sus respectivas tasas. La ambigüedad está en reutilizar i con una única definición. Una tasa efectiva anual de 10 % lleva S/ 1000 a S/ 1100 en un año; una tasa continua de 10 % lleva a aproximadamente S/ 1105,17. Para representar el primer contrato de forma continua se usa r = ln(1,10), no r = 0,10. No se propone cambiar las claves de los ejemplos anuales.

### A-ARI-043 · aritmetica.interes-y-descuento · idea descuento · regla.condicion

- **Ubicación:** [interes-y-descuento.js, L499](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/interes-y-descuento.js#L499).
- **Lo que dice el texto:** «la tasa y el tiempo en la misma unidad. No se cambia una tasa de descuento por una de interés».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Usamos nominal F > 0, tiempo t ≥ 0 y tasas no negativas. En descuento comercial simple, P = F(1 − dt) requiere dt < 1 para recibir un efectivo positivo. En descuento racional simple, P = F/(1 + it). Las tasas deben corresponder a la unidad de tiempo elegida.» Al comparar cuál descuento es mayor, precisar que se comparan **el mismo nominal, plazo y valor numérico positivo de tasa**.
- **Fuente:** Jose Sande, *Gestión financiera*, primera edición, 2026, §4.2, p. 61, fórmulas de descuento comercial y racional: [libro del autor](https://josesande.com/interactivas/gf/GF_Libro_completo.pdf?v=2#page=61). La restricción dt < 1 se obtiene de exigir P > 0 en la fórmula.
- **Nota:** Ejemplo propio: F = 1000, d = 0,60 anual y t = 2 años producirían P = −200. No representa el adelanto positivo que describe la tarjeta. Con d = i = r y rt > 0, Dc = Frt y Dr = Frt/(1 + rt), por eso Dc > Dr; si t = 0, ambos descuentos son cero. Las semillas revisadas sí están dentro del dominio válido.

### A-ARI-044 · aritmetica.interes-y-descuento · idea descuento · predice y ahoraTu

- **Ubicación:** [interes-y-descuento.js, L480](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/interes-y-descuento.js#L480) y L536. Reproducible en `ahoraTu.generar(1)`.
- **Lo que dice el texto:** Para la opción S/ 1824 de la semilla 1: «Eso descuenta un año entero.» En `predice`, S/ 912: «Eso descuenta 24 % por un año entero; faltan 5 meses.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** En el ejercicio **racional** de la semilla 1, señalar ambas diferencias: «Usaste un año completo y restaste el descuento sobre el nominal. Aquí son seis meses con descuento racional: 2400 ÷ (1 + 0,24 × 6/12).» Si se desea que el distractor represente únicamente equivocarse de plazo, su valor debe ser 2400/1,24 ≈ 1935,48. El mismo criterio se aplica a `predice`.
- **Fuente:** Sande, *Gestión financiera*, 2026, §4.2, p. 61: [fórmulas](https://josesande.com/interactivas/gf/GF_Libro_completo.pdf?v=2#page=61). Cálculo independiente de los distractores y las claves.
- **Nota:** 1824 = 2400(1 − 0,24) es **comercial** a un año; no es el valor racional a un año. La clave racional a seis meses, 2400/1,12 ≈ 2142,86, está bien. En `predice`, 912 = 1200(1 − 0,24), mientras que el racional anual sería 1200/1,24 ≈ 967,74. El alumno necesita identificar base y plazo, no atribuir toda la diferencia solo al tiempo.

### A-ARI-045 · aritmetica.mezclas-y-aleaciones · idea precio-medio · regla.condicion

- **Ubicación:** [mezclas-y-aleaciones.js, L130](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/mezclas-y-aleaciones.js#L130).
- **Lo que dice el texto:** «El promedio simple solo vale si las cantidades son iguales.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para dos productos de precios distintos, el promedio simple coincide con el precio medio cuando se mezclan cantidades iguales. Si ambos tienen el mismo precio, cualquier proporción conserva ese precio.» Mantener la condición ya escrita de unidades compatibles y ausencia de pérdidas.
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, §3.3, «Solve Mixture Word Problems»: [modelo de cantidad por valor unitario](https://openstax.org/books/elementary-algebra-2e/pages/3-3-solve-mixture-applications). La excepción se comprueba algebraicamente.
- **Nota:** Ejemplo propio: 3 kg y 5 kg, ambos a S/ 12 por kg, dan (3×12 + 5×12)/8 = 12, igual al promedio simple. Con cantidades positivas, la diferencia entre ambos promedios es (q₁ − q₂)(p₁ − p₂)/[2(q₁ + q₂)]. Se anula si se igualan las cantidades **o** los precios.

### A-ARI-046 · aritmetica.mezclas-y-aleaciones · idea aspa · regla.condicion

- **Ubicación:** [mezclas-y-aleaciones.js, L231](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/mezclas-y-aleaciones.js#L231).
- **Lo que dice el texto:** «el precio buscado está entre los dos precios. Si no está entre ellos, la mezcla es imposible».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Ordenamos dos precios distintos p₁ < p₂. Si usamos una cantidad positiva de cada producto, el precio medio cumple p₁ < pₘ < p₂. Entonces q₁:q₂ = (p₂ − pₘ):(pₘ − p₁). Un precio extremo se obtiene usando solo el producto de ese precio. Fuera del intervalo no se obtiene con cantidades no negativas. Si los precios iniciales son iguales, toda mezcla conserva ese precio y esta aspa no determina una proporción única.»
- **Fuente:** Marecek, Anthony-Smith y Mathis, *Elementary Algebra 2e*, 2020, §3.3: [modelo de mezclas](https://openstax.org/books/elementary-algebra-2e/pages/3-3-solve-mixture-applications). Las condiciones y el aspa se deducen de pₘ(q₁ + q₂) = p₁q₁ + p₂q₂.
- **Nota:** Con precios 8 y 12, un objetivo de 8 exige q₂ = 0. Con ambos precios 8, el aspa daría 0:0 aunque existen todas las proporciones positivas. No es una objeción a los ejercicios revisados, cuyos precios son distintos y cuyos objetivos son interiores.

### A-ARI-047 · aritmetica.interes-y-descuento · idea tasas · ahoraTu.solucion

- **Ubicación:** [interes-y-descuento.js, L318](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/interes-y-descuento.js#L318), `ahoraTu.generar(1)`.
- **Lo que dice el texto:** «El factor anual es el semestral elevado a 4.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «El factor anual es el factor trimestral elevado a 4.» La frase debe usar el período preguntado.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, §6.1, fórmula de capitalización periódica: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/6-1-exponential-functions).
- **Nota:** Con 15 % efectivo anual, la tasa trimestral es 100[(1,15)^(1/4) − 1] ≈ 3,56 %. La raíz y la clave están correctas; el fallo es el nombre del período. Un semestre corresponde a dos períodos por año.

### A-ARI-048 · aritmetica.interes-y-descuento y aritmetica.mezclas-y-aleaciones · ejemplos y soluciones

- **Ubicación:** [mezclas-y-aleaciones.js, idea precio-medio, L74](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/mezclas-y-aleaciones.js#L74), `resuelve.generar(2)` y `ahoraTu.generar(0)`; revisar el mismo criterio en tasas, vencimientos y quilates.
- **Lo que dice el texto:** Los pasos muestran «150 ÷ 11 = S/ 13,64» al obtener el precio medio; la respuesta se expresa como precio para no ganar ni perder.
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Mantener el valor exacto durante las cuentas y usar ≈ al presentar su redondeo. Si se pregunta un precio en moneda, añadir «aproximadamente, redondeado al céntimo». Si se exige equilibrio exacto, aceptar la fracción o elegir datos que den un precio exacto en céntimos.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, §6.1, ejemplos 10 y 11, presentación de aproximaciones: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/6-1-exponential-functions). La diferencia monetaria siguiente es comprobación propia.
- **Nota:** 150/11 = 13,63636…; vender los 11 kg a S/ 13,64 recauda S/ 150,04, no exactamente S/ 150. En `ahoraTu`, semilla 0, 121/8 = 15,125, que redondeado a céntimos con la regla escolar usual da 15,13; al vender los 8 kg se recaudan S/ 121,04. Las alternativas siguen siendo distinguibles: no se halló una segunda clave numérica en la muestra.

## Observación editorial del proyecto

### E-ARI-01 · aritmetica.mezclas-y-aleaciones · idea alcohol

- **Lo que dice el texto:** «El frasco de alcohol de la farmacia dice 70° en la etiqueta.»
- **Ubicación:** [mezclas-y-aleaciones.js, L297](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/mezclas-y-aleaciones.js#L297), toda la idea.
- **Veredicto editorial:** **Reformular el contexto** para cumplir la regla del encargo; no es una clave matemática falsa.
- **Propuesta:** Enseñar concentración con mezclas de agua y sal por **masa**, indicando conservación de masa y ausencia de pérdida de soluto. Ejemplo propio: mezclar 2 kg de disolución al 10 % en masa con 3 kg al 20 % da (0,2 + 0,6)/5 = 0,16, es decir, 16 %. Al cambiar el contexto hay que cambiar coherentemente litros por kilogramos y grados por porcentaje en masa; no basta sustituir la palabra «alcohol».
- **Fuente:** Mesa de Estudios, [encargo 4, §1, regla 4](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md): «Temas que se evitan como ejemplo: accidentes con muertos, guerras, alcohol, drogas y religión».
- **Nota:** El contexto farmacéutico no cambia la literalidad de esa regla. La fórmula actual de mezcla se calculó y está bien bajo su condición explícita de volúmenes aditivos. Esto no reabre las tarjetas `mundo`.

## Registro de recálculo

R = `resuelve`; T = `ahoraTu`. Cada celda enumera las semillas **0 / 1 / 2**. Se muestran resultados finales; también se revisaron pasos y distractores. Los símbolos ≈ distinguen aproximaciones.

| Unidad · idea | R: 0 / 1 / 2 | T: 0 / 1 / 2 |
|---|---|---|
| interés · simple-compuesto | 2420 / 4630,50 / 6000 soles | ≈5788,13 / 2928,20 / 5500 soles |
| interés · tasas | ≈16,99 % / ≈11,80 % / 25,44 % | 25,44 % / ≈3,56 % / 25,44 % |
| interés · presente-futuro | 1000 / 2000 / 2500 soles | 2500 / 1000 / 2500 soles |
| interés · descuento | 2256 / ≈2884,62 / 5640 soles | 5760 / ≈2142,86 / 5880 soles |
| interés · vencimiento-comun | 8,6 / 38/7≈5,43 / 65/9≈7,22 meses | 6,875≈6,88 / 65/7≈9,29 / 5,2 meses |
| mezclas · precio-medio | 13,25 / 12 / 150/11≈13,64 soles/kg | 121/8≈15,13 / 130/11≈11,82 / 13,20 soles/kg |
| mezclas · aspa | 25 / 10 / 5 kg del producto barato | 9 / 15 / 6 kg del producto barato |
| mezclas · alcohol | 36° / 32° / 630/13≈48,46° | 61,25° / 32° / 60° |
| mezclas · quilates | 16 K / 103/7≈14,71 K / 55 g de oro | 114/7≈16,29 K / 100/3≈33,33 g / 55/6≈9,17 g |

Los `predice` dan, respectivamente, 1331 soles; ≈12,68 %; 1000 soles; ≈1090,91 soles; 6 meses; 14 soles/kg; proporción 1:3; 45°; 16 K. Las claves coinciden bajo el modelo declarado.

**Sin otros hallazgos:** Unidad `interes-y-descuento`: ideas `presente-futuro` y `vencimiento-comun`, sin observaciones conceptuales adicionales a la precisión de redondeo transversal. Unidad `mezclas-y-aleaciones`: idea `quilates`, sin observaciones conceptuales adicionales a esa precisión.

## Dudas y límites

- «Vencimiento común» se usa aquí para el caso particular de una nueva letra cuyo nominal es la suma de las anteriores; la condición ya declara descuento comercial simple a tasa común. No se marca incorrecta la fórmula de promedio ponderado ni se impone un cambio de nombre sin contrastar antes una fuente peruana específica. Para obtener una fecha única mediante equivalencia, se presupone tasa positiva: a tasa cero, el valor no depende de la fecha.
- No se marca como falsa la frase sobre el cliente que firma una letra y se compromete a pagar: puede describir al aceptante. Una explicación jurídica exhaustiva de letra y pagaré excede esta auditoría aritmética.
- Los resultados sobre semillas son una muestra reproducible, no una garantía sobre todos los valores que puede generar el código.
