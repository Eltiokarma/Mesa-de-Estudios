# Propuesta de ideas: «Tanto por ciento y operaciones comerciales» (`aritmetica.porcentajes`)

Etapa 14 del plan de calidad, rama de proporcionalidad de Aritmética: la unidad que sigue a «Magnitudes proporcionales y
reparto» (Etapa 13) · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de
`lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad y él la revisa después. La última sección no
pregunta: dice qué se decidió, por qué y qué se descartó. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, el encargo delegado y las lecciones de
las etapas 10 y 11), las decisiones de las etapas 2 a 5, la propuesta de la Etapa 13 de este mismo curso (modelo de
formato), la unidad vecina `magnitudes-proporcionales` (mapa, idea 1 en código, cierre, su prueba propia, su pieza y su
generador), la teoría de antes de esta unidad (v0.2.0, cinco ideas, entera), su ficha en `catalogo/cursos/aritmetica.json`,
sus dos plantillas (`porcentajes-sucesivos` y `porcentajes-planteo`, compartida con Mezclas y Conjuntos), la investigación
de ChatGPT (`docs/investigacion/etapa14/aritmetica.porcentajes.md`, por secciones), los errores AR1 a AR5 de
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`, los ítems ari-01 y ari-04 de `catalogo/pruebas/aritmetica.json`
y las 9 preguntas de San Marcos de `docs/datos/admision-unmsm.csv`.

## Qué se pregunta en los exámenes

- **UNI 2021-1** (investigación, pregunta 12 de RM, solucionario oficial): porcentajes de un gráfico; comparar un grupo con
  «el resto» (cambia el denominador). Idea 1 (nivel de examen) e idea 5.
- **CEPRE-UNI** (catálogo: semana 3): tanto por cuanto, aumentos y descuentos sucesivos, variación, comercio e IGV.
- **San Marcos** (`docs/datos/admision-unmsm.csv`, 2019-I a 2027-I): **9 preguntas** de la unidad.

| Periodo (pregunta) | Qué piden | Trampa anotada | Idea |
| --- | --- | --- | --- |
| 2020-I (36) | Aportes en fracción, % y decimal de un precio; % del resto | — | 1 |
| 2026-II (33) | % que sobra de dos jarras; vasos de volumen dado | no convertir L a mL | 1 (ejemplo) |
| 2024-I (32) | Dos productos con descuentos cruzados; un precio | — | 2 (ejemplo de nivel 3) |
| 2019-II (6) | Variación del volumen de una caja con tres cambios | sumar las variaciones | 3 |
| 2023-I (31) | Ahorros que crecen un mismo % sobre el mes anterior | aplicar el % a la base inicial | 3 |
| 2025-I (31) | Cantidades encadenadas por porcentajes | aplicar los % sobre la misma base | 3 (ejemplo) |
| 2025-I (33) | Ventas por partes con ganancia o pérdida distinta | tomar el % del resto sobre el total | 4 y 5 |
| 2026-II (32) | Precio por unidad con envío y unidades dañadas | dividir entre todas las compradas | 4 |
| 2026-II (31) | Tabla de doble entrada: % dentro de un subgrupo | % sobre el total en vez del subgrupo | 5 |

Lo que más pesa es elegir la base (seis de nueve preguntas tienen una trampa de base) y los cambios encadenados.

## 0. Diagnóstico de la teoría de antes contra el contrato

Cinco ideas (`base`, `sucesivos`, `variacion`, `costo-venta`, `igv`), dos mesas, diecisiete términos, sin `calidad`.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: todas son la barra abstracta `barra-porcentaje`.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta` ni `datos`; 0 de 75 ejemplos;
   glosario sin `simple` ni tres ejemplos; consignas que describen botones.
3. **Lo previo delata:** el glosario de `descuentos sucesivos` traía «500 · 0,80 · 0,70 = S/ 280», la respuesta de la
   Predice de la idea 2; el de `variación porcentual`, la cuenta de la Predice de la idea 3; el de `IGV`, «236 ÷ 1,18 = 200».
4. **Colores:** el segundo porcentaje en carmín y el resultado en verde junto a la base naranja (el par que el molde
   prohíbe); «·» para multiplicar (aritmética usa «×»).
5. **Huecos de examen:** el porcentaje de grupos juntos y la tabla de doble entrada (UNI 2021-1, San Marcos 2026-II), el
   % del resto, la variación de un área, la ganancia sobre el costo total con unidades dañadas y las ventas por tramos.

## 1. Las ideas, en orden

**Seis** (el tope, sin `septimaIdea`). Hilo: **antes de calcular, pregunta «¿de qué?»: cada porcentaje tiene su base.**
Conservan su `id` `base`, `variacion`, `sucesivos`, `costo-venta` e `igv` (todas con otra Predice); entra `grupos`.
`variacion` pasa antes que `sucesivos`: el factor de un cambio se aprende antes de encadenar dos.

| # | `id` | Título (≤ 6) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `base` | La base del porcentaje | p % de B son p centésimos de B. Con dos de las tres cantidades (parte, base, porcentaje) se halla la tercera. |
| 2 | `variacion` | Aumentos, descuentos y variación | Un cambio se compara con el valor de antes: un aumento multiplica por 1 + p/100. Al invertir la comparación cambia la base. |
| 3 | `sucesivos` | Cambios sucesivos | Cada cambio se toma de lo que dejó el anterior: los factores se multiplican, no se suman. Subir y bajar lo mismo no se anula. |
| 4 | `costo-venta` | Costo, venta y ganancia | La ganancia es venta menos costo; su porcentaje se toma del costo salvo que digan otra base. La rebaja se toma del precio de lista. |
| 5 | `grupos` | Porcentaje de grupos juntos | El porcentaje de dos grupos juntos es la suma de las partes entre la suma de las bases; pesa más el grupo más grande. |
| 6 | `igv` | El IGV y el precio final | El IGV se calcula sobre el valor de venta: total = valor × 1,18. Para quitarlo se divide entre 1,18. |

`pregunta`: 1 «¿De qué cantidad se toma un porcentaje?» · 2 «¿Respecto de qué precio se mide un aumento?» · 3 «¿Por
qué dos descuentos seguidos no se suman?» · 4 «¿Sobre qué precio se calcula la ganancia?» · 5 «¿Cómo se saca el
porcentaje de dos grupos juntos?» · 6 «¿Cómo se saca el IGV de un precio que ya lo incluye?».

`requiere`: `aritmetica.magnitudes-proporcionales` (antes, `razones-y-proporciones`; la cadena sigue llegando a Razones).
Fracciones y decimales van como dato en cada ejercicio.

## 2. Objeto de la primera pantalla (pieza nueva `arit-porcentaje`, dibujos de prueba)

1. El aula de 5.º: los alumnos en sus carpetas; los que usan lentes, marcados.
2. La etiqueta de la mochila: el precio de antes y el de ahora, con la flecha del cambio.
3. La casaca con dos cupones de descuento: tres etiquetas seguidas (antes, tras el primer cupón, tras el segundo).
4. La chompa del puesto: ficha de compra (costo), etiqueta (precio de lista) y lo que se cobró (venta).
5. Dos aulas de distinto tamaño, 5.º A y 5.º B, cada una con sus alumnos marcados.
6. La boleta de la librería: valor de venta, IGV y total.

Ninguno repite los de Magnitudes (balanza, tanque, olla común, cuadrilla, sobres, quesos, taxi) ni los de Razones.

## 3. Misión de «Juega» (el motor la comprueba; una sola manera en la grilla)

1. «Arma un aula de 40 alumnos y marca justo el 35 %.» (14 de 40.)
2. «Cambia el precio de la mochila de S/ 80 para que pase a S/ 92.» (+15 %.)
3. «Con dos cupones, deja la casaca de S/ 200 en S/ 162.» (10 % y 10 %: la única pareja de la grilla.)
4. «Con una rebaja del 25 %, haz que la tienda gane justo el 20 % del costo.» (Lista 60 % sobre S/ 120.)
5. «Marca el 25 % de cada aula.» (5 de 20 y 10 de 40.)
6. «Haz que la boleta sume S/ 354.» (Valor S/ 300.)

## 4. La predicción de cada idea (algo que el juego no mostró)

| # | Pregunta | Correcta | Distractores (error y valor) |
| --- | --- | --- | --- |
| 1 | 9 alumnos usan lentes y son el 25 % del aula: ¿cuántos alumnos hay? | 36 | 225 (9 × 25, PC-POR), 34 (9 + 25, PC-SUMA), 100 (el 100 % como 100 alumnos, PC-CIEN) |
| 2 | Una mochila cuesta 25 % más que otra: ¿qué % menos que la cara cuesta la barata? | 20 % | 25 % (AR3), 75 % (AR4), 80 % (AR4) |
| 3 | S/ 500 sube 20 % y luego baja 20 %: ¿en cuánto queda? | S/ 480 | S/ 500 (AR2), S/ 400 (AR5), S/ 580 (baja el 20 % solo del aumento, PC-INCR) |
| 4 | Un polo costó S/ 40 y se vendió a S/ 60: ¿qué % de la venta es la ganancia? | ≈ 33,3 % | 50 % (sobre el costo, AR3), ≈ 66,7 % (costo entre venta, AR4), 20 % (los soles como %, PC-SOLES) |
| 5 | 5.º A, 20 alumnos, 20 % con lentes; 5.º B, cuatro veces más, 40 %: ¿qué % de los dos? | 36 % | 30 % (PC-PROM), 60 % (PC-SUMG), 40 % (PC-UNO) |
| 6 | Total S/ 59 con IGV del 18 % incluido: ¿cuánto es el IGV? | S/ 9 | S/ 10,62 (18 % del total, PC-IGVT), S/ 50 (da el valor, AR5), S/ 41 (resta 18 soles, PC-CIEN) |

La 1 pide la base (el juego, la parte); la 2 invierte la comparación (el juego, un solo cambio desde el precio de antes);
la 3 mezcla aumento y descuento (el juego, dos descuentos); la 4 pide la base venta (el juego, sobre el costo); la 5 junta
grupos de tamaño distinto con porcentajes distintos (el juego, el mismo porcentaje); la 6 quita el IGV (el juego, lo suma).

## 5. Lo que dice cada regla y adónde llega «Ahora tú»

1. A = p/100 × B; B = A ÷ (p/100); p = A ÷ B × 100. «Ahora tú»: la parte; la base; y a nivel de examen, el % del resto
   (UNI 2021-1, San Marcos 2020-I).
2. variación = (P₁ − P₀) ÷ P₀ × 100; aumento × (1 + p/100), descuento × (1 − p/100); se deshace dividiendo. «Ahora tú»:
   la variación; el precio de antes; invertir la comparación con montos.
3. P₂ = P₀ × factor₁ × factor₂; descuento único = 100 % − lo que se paga. «Ahora tú»: el precio final; el descuento único;
   el área con dos cambios (San Marcos 2019-II).
4. G = Pv − Pc; G % = G ÷ Pc × 100; Pv = PL × (1 − rebaja). «Ahora tú»: % sobre costo o sobre venta; el precio de lista;
   el precio por unidad con envío y dañadas (San Marcos 2026-II).
5. p = (A₁ + A₂) ÷ (B₁ + B₂) × 100. «Ahora tú»: dos grupos; tabla de doble entrada (2026-II); el tamaño de un grupo desde
   el % de los dos juntos.
6. T = V × 1,18; V = T ÷ 1,18; I = T − V. «Ahora tú»: el total; el IGV de un total; el precio de lista con IGV y rebaja.

## 6. Tabla de letras (`def.letras`)

B la base · A la parte · p el número del porcentaje (p %) · P₀, P₁, P₂ el precio inicial y después de cada cambio · Pc el
precio de costo · PL el precio de lista · Pv el precio de venta · G la ganancia · V el valor de venta sin IGV · I el IGV ·
T el total con IGV. Con subíndice 1 y 2, las partes y las bases de dos grupos (A₁, B₁). «×» y «÷», nunca «·».

La investigación de ChatGPT usaba r (tanto por uno) y p (por ciento) a la vez, más Q₀, Q₁, r_var, r_imp, w_j, U_v, J y
L. Aquí basta p con su factor escrito (1 + p/100): r junto a p confundía, y los libros de academia usan los nombres de
los precios (Pc, PL, Pv).

## 7. Mapa de colores por magnitud (§5b)

Naranja: la base (B, P₀, Pc, V, el aula). Turquesa: el porcentaje y su factor (p, 1 + p/100, la tasa del IGV). Violeta: lo
que se pide y su resultado, solo al resolver en las figuras. Tinta: la parte A, la ganancia G y el IGV I cuando son datos;
los alumnos marcados van rellenos en tinta. Sin verde ni carmín (no hay ángulos ni tercer dato que lo pida).

## 8. Práctica

- Nueva `porcentajes`: un generador con `TIPOS_POR_IDEA` (tres tipos por idea, 18), `casos.json` verificado aparte y
  `papel.json` con Datos.
- `porcentajes-sucesivos` pasa a «Más mesas del tema» (`"rehacer": true`): su papel no tiene Datos y sus soluciones dan
  atajos («20 + 10 − 20 × 10 ÷ 100»). Sigue sirviendo a ari-01 y ari-04 de la prueba del curso.
- `porcentajes-planteo` (compartida con Mezclas y Conjuntos) pasa también a «Más mesas del tema» en esta unidad
  (`"rehacer": ["aritmetica.porcentajes"]`); su papel hecho a mano dice de qué unidad es cada problema (`"unidades"`). Los
  dos problemas que ya no eran de ninguna de sus unidades (el cargo fijo y las parejas, de Magnitudes y Razones) salen.

## 9. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. Solo unos 2,5 % del agua de la Tierra es dulce y de esa, unos 68,7 % es hielo (USGS, «Where is Earth's water?»): % de un %.
2. El Perú perdió el 56 % de su superficie de glaciares entre 1962 y 2020; quedan unos 1050 km² (INAIGEM, inventario 2023).
3. La meta de inflación del BCRP es 2 % al año (rango de 1 % a 3 %, desde 2007): en diez años los precios no suben 20 %.
4. El impuesto a la renta del régimen general es 29,5 % de la utilidad, no de lo vendido (SUNAT).
5. El océano cubre unos 61 % del hemisferio norte y unos 81 % del sur: del planeta, unos 71 % (Webb, Introduction to
   Oceanography, libro abierto): con mitades iguales, el promedio simple sí vale.
6. Desde 2026 el 18 % de la boleta son 15,5 % de IGV y 2,5 % de Impuesto de Promoción Municipal (Ley 32387; SUNAT): el
   total no cambia, cambia a quién va cada parte.

Ninguno está en `hechos-usados.txt` ni en otra unidad (buscado en `contenido/`): el glaciar Qori Kalis de Movimiento
rectilíneo es otro hecho (su retroceso en metros por año); el canon minero de Números racionales reparte el impuesto a
la renta, no habla de su tasa.

## 10. Riesgos de orden con otras unidades

- Magnitudes proporcionales (la anterior) ya enseñó DP y la regla de tres; aquí el porcentaje es una DP con la base y no
  se vuelve a enseñar la regla de tres. La lejía al 5 % de Magnitudes no se repite.
- Interés y descuento (la siguiente) no se adelanta: aquí no hay tiempo ni tasa por periodo, salvo «En el mundo» de la
  idea 3 (los precios que suben cada año, contado como cambios sucesivos, sin la palabra interés).
- Mezclas y aleaciones no se adelanta: el porcentaje de grupos juntos se cuenta con alumnos, no con precios medios.
- Estadística (tablas de frecuencias) no se adelanta: la tabla de doble entrada de la idea 5 son conteos de alumnos.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, una nueva (`grupos`).** El porcentaje de grupos juntos y la tabla de doble entrada son dos preguntas
   recientes (UNI 2021-1, San Marcos 2026-II) que la unidad no tenía. Descartado: las seis de ChatGPT tal cual (su idea 2
   mezclaba variación con puntos porcentuales; los puntos porcentuales quedan fuera: no hay pregunta de examen).
2. **`variacion` va antes que `sucesivos`.** El factor de un solo cambio y deshacerlo dividiendo se aprenden antes de
   encadenar dos. Descartado: el orden de antes (sucesivos, variación).
3. **El IGV: «18 %» en los ejercicios, y «En el mundo» dice que desde 2026 son 15,5 % de IGV y 2,5 % de IPM.** Los exámenes
   y las boletas dicen «IGV 18 %». La composición se comprobó (3 dic) en el texto de la Ley 32387 en El Peruano y en la
   tabla de SUNAT («Concepto, tasa y operaciones gravadas»): 2026, IGV 15,5 % e IPM 2,5 %, tasa 18 %. Las mypes de
   restaurantes y hoteles tienen otra tasa; no se menciona. Descartado: escribir «15,5 %» en cada ejercicio.
4. **Avance:** la unidad entra en `REHECHAS_E6` (marcas `prediccionPJ` y `estudiadaPJ`): las cinco ideas que se quedan cambian
   su Predice; quien terminó las cinco de antes conserva «Ya la estudié» y `grupos` le queda por hacer.
5. **Códigos:** AR1, AR2 (documentados), AR3, AR4 (parciales), AR5 (hipótesis) y los nuevos `PC-*` como hipótesis
   (`PC-POR`: multiplica por el número del porcentaje; `PC-SUMA`: suma la parte y el número; `PC-CIEN`: el 100 % como 100
   unidades o 18 % como 18 soles; `PC-INCR`: toma el segundo porcentaje solo del aumento; `PC-SOLES`: da los soles como
   porcentaje; `PC-PROM`, `PC-SUMG`, `PC-UNO`: promedia, suma o toma un solo grupo; `PC-IGVT`: el 18 % del total; `PC-TOTAL`:
   divide entre todas las unidades compradas), anotados en el catálogo de errores. Los P01 a P21 de ChatGPT no se usan
   como documentados: no pude leer las fuentes que cita.
6. **Sin laboratorio propio:** cada idea aporta su juego; las dos mesas de antes (`cadena`, `ganancia`) usaban la barra
   abstracta con verde junto a naranja y se van con sus ideas (los juegos de las ideas 3 y 4).
7. **Temas del catálogo:** se conservan los seis y se suma «Porcentaje de grupos y tablas de doble entrada».
8. **Prueba del curso:** dos ítems a la reserva (ari-48, el % del resto; ari-49, el % de dos grupos juntos), con su
   verificador en `catalogo/pruebas/verificar.js`. Las formas ya tienen 10 pares.
9. **Las dos plantillas viejas a «Más mesas del tema».** La nueva `porcentajes` cubre cada idea; las viejas siguen
   disponibles abajo hasta rehacerse.
10. **Un dibujo de prueba por objeto** (`data-prueba`), en la pieza nueva `arit-porcentaje`, con su prueba numérica de
    encuadre y rótulos. Gerson decide después cuáles reemplaza.
