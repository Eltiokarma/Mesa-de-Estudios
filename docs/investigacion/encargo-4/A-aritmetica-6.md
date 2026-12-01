# Encargo 4 · Bloque A · Aritmética, parte 6: magnitudes proporcionales y porcentajes

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-6.md`.
- **Cobertura:** 2 unidades, 9 ideas, 54 instancias generadas de `resuelve` y `ahoraTu`, semillas 0, 1 y 2. No hay bancos adicionales de ejemplos fijos en estas dos unidades.
- **Resultado:** 9 fichas CORREGIR: **0 graves, 7 medias y 2 leves**. No se encontraron claves numéricas incorrectas en las instancias revisadas bajo las condiciones previstas.
- **Acumulado de las partes 1–6:** 12 de 19 unidades, 66 ideas, 630 ejemplos fijos, 396 instancias de la muestra mínima y la comprobación adicional de la semilla 23 documentada en la parte 5. Faltan 7 unidades.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-033 | **media** | `magnitudes-proporcionales` · `directa-inversa` | Una duplicación aislada no demuestra proporcionalidad |
| A-ARI-034 | **media** | `magnitudes-proporcionales` · `compuesta` | Fijar productividad y demás factores al afirmar que obra y días son proporcionales |
| A-ARI-035 | **media** | `porcentajes` · `base` y `costo-venta` | La base de un porcentaje calculado por división no puede ser cero |
| A-ARI-036 | **media** | `porcentajes` · `base` y fórmulas de variación | Distinguir el número p de la tasa p %; evitar aplicar el 100 dos veces |
| A-ARI-037 | **media** | `porcentajes` · `variacion` | Para deshacer un cambio, su factor debe ser distinto de cero |
| A-ARI-038 | **media** | `porcentajes` · `costo-venta` | Delimitar la ganancia del ejercicio frente a la ganancia final del negocio |
| A-ARI-039 | **media** | `porcentajes` · `igv` | Precisar tasa general, operación gravada e inclusión del IPM |
| A-ARI-040 | **leve** | `porcentajes` · `variacion` | El feedback del 75 % confunde factor restante y descuento |
| A-ARI-041 | **leve** | `porcentajes` · `sucesivos` | Cambiar el orden puede cambiar las rebajas, pero no siempre |

## Alcance y método

Se leyeron `lee`, `predice`, `mira`, `regla` y las instancias de las semillas 0, 1 y 2, con sus pasos, alternativas y feedback. Se rehicieron productos de trabajo, cocientes de proporcionalidad, repartos directos e inversos, pesos capital–tiempo, cambios porcentuales, recargos, rebajas y recuperación de la base de un impuesto. Se contrastaron por cálculo independiente en Node los repartos, las jornadas y los precios finales.

No se auditaron `mundo`, glosario como bloque separado ni comportamiento visual de `juega`. No se modificó la app. La consulta tributaria se limita a la explicación educativa de `lee`: no es una auditoría fiscal ni reabre el bloque `mundo`.

## Fichas

### A-ARI-033 · aritmetica.magnitudes-proporcionales · idea directa-inversa · lee y regla

- **Ubicación:** [magnitudes-proporcionales.js, L100](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/magnitudes-proporcionales.js#L100); completar la condición de L145.
- **Lo que dice el texto:** «Si al duplicar una magnitud la otra también se duplica, son directamente proporcionales. Si la otra queda en la mitad, son inversamente proporcionales.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si son directamente proporcionales, duplicar una duplica la otra; triplicarla triplica la otra, y lo mismo ocurre con cualquier factor permitido. Si son inversamente proporcionales, multiplicar una por un factor positivo divide la otra por ese factor. Comprobar un solo cambio no basta: debe mantenerse el cociente o el producto, respectivamente.» En la fórmula y/x = k, indicar x ≠ 0; para incluir el origen, usar y = kx.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, §5.8, «Solving Direct Variation Problems» y «Solving Inverse Variation Problems», **casos de primera potencia**: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/5-8-modeling-using-variation). La fuente también trata otras potencias; aquí solo corresponde n = 1.
- **Nota:** Contraejemplo propio: y = x² + 2 da (1,3) y (2,6), pero en x = 3 da 11. Una duplicación funciona y, aun así, el cociente no es constante: 3, 3 y 11/3. En una tabla con pares (1,12), (2,6), (3,5), la primera duplicación reduce y a la mitad, pero los productos son 12, 12 y 15: tampoco prueba proporcionalidad inversa. La regla posterior de cociente o producto constante es el criterio correcto y debe guiar la tarjeta inicial.

### A-ARI-034 · aritmetica.magnitudes-proporcionales · idea compuesta · regla.condicion

- **Ubicación:** [magnitudes-proporcionales.js, L318](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/magnitudes-proporcionales.js#L318); relacionado con la explicación de horas-obrero, L273.
- **Lo que dice el texto:** «todos rinden igual y la obra no cambia. Si la obra se duplica, los días se duplican: obra y días son directas.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Suponemos que cada obrero mantiene el mismo rendimiento por hora y que sus aportes se suman. Para la misma obra, obreros × horas diarias × jornadas queda constante. Si se duplica la obra, se duplican las jornadas **solo si se mantienen los obreros, las horas diarias y el rendimiento**.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, §5.8, «Solving Problems Involving Joint Variation»: [texto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/5-8-modeling-using-variation). La aplicación al trabajo es el modelo W = q·o·h·d, con productividad q constante.
- **Nota:** Si la obra y el número de obreros se duplican a la vez, con iguales horas y productividad, los días no cambian. Asimismo, que todos los trabajadores rindan igual entre sí no establece por sí solo que ese rendimiento sea constante entre situaciones. Las horas-obrero miden trabajo aportado; representan una cantidad fija de obra bajo ese modelo. Las seis claves de la idea son correctas con esas condiciones. Las respuestas fraccionarias se entienden como fracciones de la jornada indicada: 2,16 jornadas de 10 h son dos jornadas y 1,6 h de trabajo, no dos días de 24 h y su fracción.

### A-ARI-035 · aritmetica.porcentajes · ideas base y costo-venta · regla.condicion

- **Ubicación:** [porcentajes.js, L132](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L132); división entre el costo en L529–531.
- **Lo que dice el texto:** «la base es la cantidad que vale 100 %»; en costo–venta: «En porcentaje se divide entre el costo, salvo que el problema diga otra base.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para averiguar qué porcentaje representa una cantidad, la base usada en la división debe ser distinta de cero. En estos problemas de precios tomamos bases y costos positivos.» Distinguir esa pregunta de calcular una tasa ya conocida sobre una base cero, que sí da cero.
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §6.2, ecuaciones de porcentaje, y §4.1, denominador no nulo: [porcentajes](https://openstax.org/books/prealgebra-2e/pages/6-2-solve-general-applications-of-percent), [fracciones](https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions).
- **Nota:** El 20 % de 0 vale 0. En cambio, preguntar qué porcentaje de 0 representa 0 no determina una tasa: cualquier tasa finita produce 0. Si un artículo recibido gratuitamente se vende a S/ 10, no se puede expresar la ganancia como 10/0 del costo. `variacion` ya declara que el valor inicial no sea cero; conviene mantener la misma precisión en las otras ideas.

### A-ARI-036 · aritmetica.porcentajes · idea base · resuelve y notación de las fórmulas

- **Ubicación:** [porcentajes.js, L146](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L146), datos del ejemplo generado y fórmula de la línea siguiente; revisar también las igualdades de conversión a porcentaje.
- **Lo que dice el texto:** En la semilla 0, «El porcentaje es p = 25 %.», seguido de «p % de B = p/100 · B». En la semilla 1 se escribe «16/160 · 100 = 10 %».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Elegir una convención y conservarla. Por ejemplo: «p = 25 es el número del porcentaje; la tasa es r = p/100 = 0,25 = 25 %. La parte es r·B.» Para recuperar un porcentaje: «p = (16/160)·100 = 10; por tanto, representa el 10 %.» También sirve escribir directamente «16/160 = 0,10 = 10 %».
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §6.1, definición de porcentaje y conversiones a decimal: [texto](https://openstax.org/books/prealgebra-2e/pages/6-1-understand-percent).
- **Nota:** El signo % significa dividir por 100: 25 % es 0,25, no 25. Si p ya vale 25 %, escribir p/100 aplicaría otra división por 100. Las cuentas numéricas de la app usan 25/100 y llegan correctamente a S/ 30; es la definición del símbolo la que no coincide con la fórmula. En los factores 1−r y 1+r, aclarar que r es la tasa como número decimal: para 20 %, r = 0,20. No es necesario reescribir todos los ejemplos, pero sí uniformar el significado de las variables y el paso de número a porcentaje.

### A-ARI-037 · aritmetica.porcentajes · idea variacion · regla.condicion

- **Ubicación:** [porcentajes.js, L396](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L396).
- **Lo que dice el texto:** «Para deshacer un cambio se divide entre su factor, no se resta el mismo porcentaje.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para deshacer un cambio se divide entre su factor, **si ese factor no es cero**. Un descuento del 100 % deja cero y no permite recuperar el precio inicial solo con el resultado.»
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §6.3, relación entre precio original, descuento y precio rebajado: [texto](https://openstax.org/books/prealgebra-2e/pages/6-3-solve-sales-tax-commission-and-discount-applications). El caso no invertible se comprueba con la multiplicación por cero.
- **Nota:** Tanto S/ 80 como S/ 200 quedan en S/ 0 al descontar el 100 %. Dividir 0 entre 0 no recupera ninguno. Para precios positivos y descuentos ordinarios, explicitar 0 ≤ r ≤ 1; para invertirlos, r < 1. También precisar la anotación «menos que 1» de 1−r²: es estrictamente menor si r ≠ 0; con r = 0 vale 1. Las semillas revisadas no usan descuentos del 100 % y sus comprobaciones inversas funcionan.

### A-ARI-038 · aritmetica.porcentajes · idea costo-venta · lee y regla

- **Ubicación:** [porcentajes.js, L482](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L482); regla en L529.
- **Lo que dice el texto:** «Si el precio de venta pasa al costo, la tienda tiene ganancia»; «La ganancia es la venta menos el costo.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «En estos ejercicios comparamos el precio de venta con el costo del artículo y no incluimos otros gastos ni impuestos. La diferencia es la ganancia del ejercicio. En un negocio real aún pueden faltar gastos como alquiler, transporte o sueldos para saber cuánto queda finalmente.» Si se desea un término más preciso, llamarla ganancia bruta de la venta.
- **Fuente:** Mitchell Franklin, Patty Graybeal y Dixon Cooper, *Principles of Accounting*, volumen 1: *Financial Accounting*, OpenStax, 2019, §6.6, diferencia entre margen bruto, gastos operativos y resultado final: [texto](https://openstax.org/books/principles-financial-accounting/pages/6-6-describe-and-prepare-multi-step-and-simple-income-statements-for-merchandising-companies).
- **Nota:** Ejemplo propio: comprar por S/ 200 y vender por S/ 250 deja S/ 50 antes de otros gastos. Si hay S/ 60 de gastos adicionales atribuibles a esa venta, el resultado total es una pérdida de S/ 10. La resta y los porcentajes del ejercicio son correctos en su modelo; basta declararlo para no enseñar que vender por encima del costo de compra asegura ganancia final. No se propone convertir la unidad en un curso de contabilidad ni alterar la convención preuniversitaria de ganancia sobre costo cuando así se pide.

### A-ARI-039 · aritmetica.porcentajes · idea igv · lee

- **Ubicación:** [porcentajes.js, L606](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L606), dos primeras tarjetas.
- **Lo que dice el texto:** «En el Perú casi todo lo que compras lleva IGV»; «La tasa del IGV es 18 %.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «En Perú, muchas ventas de bienes y servicios están gravadas. Para los ejercicios que usan la tasa general, se aplica en total 18 % sobre la base sin impuesto; ese total incluye el Impuesto de Promoción Municipal. También existen operaciones exoneradas o no gravadas. Usa la tasa y las condiciones que indique el problema.»
- **Fuente:** SUNAT, orientación vigente consultada el 1 de diciembre de 2026: [«Concepto, tasa y operaciones gravadas»](https://orientacion.sunat.gob.pe/3053-concepto-tasa-y-operaciones-gravadas-igv-empresas), tabla 2026–2029; [«Cálculo del impuesto»](https://orientacion.sunat.gob.pe/3109-05-calculo-del-impuesto), apartado «Tasa del impuesto»; [«Operaciones exoneradas o inafectas»](https://orientacion.sunat.gob.pe/3054-02-operaciones-exoneradas-o-inafectas-y-renuncia-a-la-exoneracion), apartado a). Marco citado por SUNAT: Ley 32387 y TUO de la Ley del IGV.
- **Nota:** **No cambiar 18 % por 15,5 % en las cuentas de precio total.** Para 2026, SUNAT identifica la composición general como 15,5 % de IGV + 2,5 % de IPM = 18 %. La precisión evita agregar de nuevo el IPM o mantener el antiguo desglose 16 % + 2 %. El 18 % agregado es correcto y SUNAT también lo presenta coloquialmente como tasa aplicable del IGV. El cambio principal para el alumno es decir «tasa general» y «operación gravada»; no necesita memorizar el desglose anual para resolver estos ejercicios. Las tasas ficticias de otros impuestos en los enunciados están expresamente separadas y no son un error.

### A-ARI-040 · aritmetica.porcentajes · idea variacion · predice

- **Ubicación:** [porcentajes.js, L378](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L378), alternativa `factor`, 75 %.
- **Lo que dice el texto:** «75 % es el factor 0,75 escrito como descuento; se descuenta 1 − 0,80.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Estás buscando el porcentaje que se quita del nuevo sueldo. Para volver al anterior debe quedar el 80 %, así que se quita el 20 %. Quitar el 75 % dejaría solo el 25 %.»
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §6.3, «Solve Discount Applications»: [texto](https://openstax.org/books/prealgebra-2e/pages/6-3-solve-sales-tax-commission-and-discount-applications). Aplicación al sueldo hipotético de la app.
- **Nota:** Un factor restante 0,75 corresponde a una rebaja del 25 %, mientras que una rebaja del 75 % deja factor 0,25. La explicación actual salta de 0,75 a 0,80 sin relacionarlos con la operación elegida. Con el ejemplo S/ 400 → S/ 500, volver exige quitar S/ 100, el 20 % de S/ 500. La clave 20 % se conserva.

### A-ARI-041 · aritmetica.porcentajes · idea sucesivos · regla.condicion

- **Ubicación:** [porcentajes.js, L293](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/porcentajes.js#L293).
- **Lo que dice el texto:** «El orden de los descuentos no cambia el final, sí cada cantidad.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Con descuentos porcentuales sucesivos y sin redondeos intermedios, cambiar el orden no cambia el precio final, aunque **puede** cambiar cuánto se descuenta en cada paso.»
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §6.3, cálculo de descuentos: [texto](https://openstax.org/books/prealgebra-2e/pages/6-3-solve-sales-tax-commission-and-discount-applications). La independencia del orden se deduce de la conmutatividad de los factores; el caso de igualdad se comprueba directamente.
- **Nota:** En `ahoraTu`, semilla 2, los dos descuentos son del 10 %. Sobre S/ 1 000, se descuentan S/ 100 y S/ 90. Intercambiar dos tasas iguales deja exactamente los mismos pasos. En los demás casos de la muestra, las tasas distintas sí cambian las rebajas intermedias. La palabra «puede» evita convertir una posibilidad en una obligación.

## Registro de comprobación

Las celdas enumeran las semillas 0, 1 y 2. R = `resuelve`; T = `ahoraTu`.

### Magnitudes proporcionales

| Idea | R: resultado rehecho | T: resultado rehecho |
|---|---|---|
| `directa-inversa` | 5×24/8 = 15 días; 8×30/2 = 120 min; 108/12×2 = S/ 18 | 12×20/4 = 60 días; 5×72/6 = 60 min; 20/10×2 = S/ 4 |
| `compuesta` | 432/200 = 2,16 jornadas; 400/80 = 5; 720/200 = 3,6 | 480/128 = 3,75; 576/80 = 7,2; 288/18 = 16 |
| `reparto` | Directo 2:3:6, total 220 → 40,60,120; inverso a 2:5, total 70 → 50,20; directo 4:6:12, total 220 → 40,60,120 | Directo 4:6:12, total 264 → 48,72,144; inverso a 1:2:3, total 220 → 120,60,40; directo 4:6:12, total 220 → 40,60,120 |
| `compania` | A: 14 400×24/72 = 4 800; 3 450×21/69 = 1 050; 21 600×24/108 = 4 800 | A: 13 800×32/92 = 4 800; 5 100×30/102 = 1 500; 3 000×24/30 = 2 400 |

En `predice`, las cuatro claves son: 9 días; 8 jornadas; S/ 144; S/ 2 000. Se comprobaron también los pasos de `mira`: 180 días-obrero; 480 horas-obrero; reparto 144+96=240; y capital–tiempo 24:36=2:3, con reparto 2 000+3 000=5 000.

La condición de `compania` ya dice «vale si así lo acordaron» y exige una misma unidad de tiempo. Es una precisión útil: la fórmula se presenta como regla de reparto pactada, no como una obligación universal de los negocios. En `reparto`, los pesos positivos y la suma de pesos evitan divisiones por cero en los casos trabajados.

### Porcentajes

| Idea | R: resultado rehecho | T: resultado rehecho |
|---|---|---|
| `base` | 25 % de 120 = 30; 16/160 = 10 %; (2/25)×275 = 22 | 15 % de 300 = 45; 32/80 = 40 %; (3/25)×100 = 12 |
| `sucesivos` | 400×0,75×0,80 = 240; 800×0,90×0,75 = 540; 1 000×0,90×0,50 = 450 | 1 000×0,80×0,75 = 600; 500×0,75×0,70 = 262,50; 1 000×0,90² = 810 |
| `variacion` | 500→650→455: −9 %; 500→300: −40 %; 1 000→1 100→990: −1 % | 1 000→1 200→960: −4 %; 400→480: +20 %; 1 000→1 100→990: −1 % |
| `costo-venta` | 250×1,40×0,90 = 315; (600−400)/400 = 50 %; 500×1,20×0,75 = 450 | 500×1,25×0,80 = 500; (375−250)/250 = 50 %; 500×1,20×0,90 = 540 |
| `igv` | 275/1,10 = 250; 0,18×400 = 72; 1 180/1,18 = 1 000 | 1 180/1,18 = 1 000; 0,10×250 = 25; 590/1,18 = 500 |

En `predice`, las claves son: 25 %; S/ 280; 20 %; 25 % sobre costo; S/ 200 sin impuesto. Los pasos de `mira` también cuadran: los descuentos de 20 % y 30 % sobre S/ 500 dejan S/ 280; el recargo de 40 % y descuento de 20 % sobre costo S/ 200 dejan S/ 224, con ganancia del ejercicio de S/ 24 o 12 % del costo.

Los distractores por sumar porcentajes, invertir la base, confundir ganancia con precio y quitar un porcentaje del total con impuesto se comprobaron contra sus operaciones. No se hallaron dos alternativas correctas en las muestras revisadas.

## Ideas sin observaciones adicionales

- Unidad `aritmetica.magnitudes-proporcionales`: ideas `reparto` y `compania` sin observaciones; en `directa-inversa` y `compuesta`, solo las fichas anteriores.
- Unidad `aritmetica.porcentajes`: las cinco ideas tienen al menos una ficha; no se encontraron otras observaciones en los momentos ni semillas revisados.

## Dudas y límites

No quedan hallazgos dudosos contabilizados como CORREGIR. Las hipótesis de productividad, bases positivas y ausencia de otros gastos son condiciones del modelo escolar; no se exige simular toda la complejidad real de una obra o de un negocio.

La cifra tributaria se verificó en SUNAT para **2026**. No conviene fijar el desglose IGV/IPM como una constante atemporal; la propia fuente muestra cambios graduales posteriores. Las cuentas de la app que usan el total general del 18 % se mantienen.

La siguiente parte empieza por `interes-y-descuento` y `mezclas-y-aleaciones`. Luego quedan lógica proposicional, conjuntos, estadística, análisis combinatorio y probabilidades.
