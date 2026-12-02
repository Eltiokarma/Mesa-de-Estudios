# Propuesta de ideas: «Máximos y mínimos» (`razonamiento-matematico.maximos-y-minimos`)

2 dic 2026 · Etapa 11 del plan de calidad, rama «Números y patrones» de razonamiento matemático (cuarta unidad de la
rama, después de Razonamiento inductivo, Arreglos numéricos y Planteo de ecuaciones, las tres con `calidad: 2`) ·
encargo con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`). Gerson delegó el criterio: esta propuesta ya está
aplicada en la unidad (sin `calidad: 2`). Las dudas van al final, en «Decisiones tomadas (Gerson revisa después)». **No
hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1, 2, 3, reglas-validador, etapa-delegada), las decisiones de las etapas 2 a 9, la propuesta
de la unidad anterior de la rama (`docs/etapa10/propuesta-razonamiento-matematico.md`) con su auditoría y su lector en
frío, la unidad modelo (Planteo de ecuaciones: mapa, idea 1 en código, cierre, su pieza `rm-enunciado` y su prueba), la
teoría de antes de esta unidad (v0.2.0, cuatro ideas, entera), su ficha en `catalogo/cursos/razonamiento-matematico.json`,
sus cuatro plantillas (`maximos-minimos`, escena del cordel; `rm-planteo`, `rm-diofanticas` y `rm-fichas`, generadores
compartidos), el par rm-11 de la reserva de la prueba del curso (es de esta unidad), las 25 preguntas de San Marcos de la
unidad en `docs/datos/admision-unmsm.csv`, la ficha BM13 de `docs/investigacion/encargo-3/B-errores-razonamiento-matematico.md`,
los códigos RMP de `docs/investigacion/codigos-rm-procesos.md` y la investigación breve de ChatGPT
(`docs/investigacion/etapa11/breve/razonamiento-matematico.maximos-y-minimos.md`, por verificar). Revisadas para no
repetir: `razonamiento-matematico.certezas` (peor caso, palomar), `razonamiento-matematico.arreglos-numericos` (la cota
que tiene que armarse, idea `mayor-suma`), `razonamiento-matematico.planteo-de-ecuaciones` (la compra imaginada que da
una cuadrática), `algebra.ecuaciones-lineales-y-cuadraticas` (completar el cuadrado con losetas) y `algebra.inecuaciones`.

## Qué se pregunta en San Marcos (2019-I a 2027-I)

25 preguntas de la unidad. Las trampas anotadas: **dividir el área o el volumen sin ver que las piezas no encajan**
(2021 p. 25, 2024-I p. 21, 2025-I p. 23, 2025-II p. 26), **repartir en partes iguales sin sumar uno al ganador**
(2023-I p. 24), **responder el aumento y no el precio** (2022 p. 19), **maximizar los clientes y no la recaudación**
(2027-I p. 30) y **reflejar una sola vez cuando hay que tocar dos lados** (2025-I p. 25).

| Qué piden | Cuántas | Periodos (pregunta) | Idea |
| --- | --- | --- | --- |
| Máximo de piezas que caben (barras en caja, fichas en tablero con casillas tapadas, vasos en bandeja, cubo compacto) | 5 | 2021 (25), 2024-I (21, 26), 2025-I (23), 2025-II (26) | 1 y 5 |
| Mínimo de votos para ganar; candidatos que aún pueden ganar; monedas con mínimo por tipo; grupos de monedas | 4 | 2023-I (24), 2023-II (16), 2019-I (37), 2021 (21) | 2 |
| Cerca mínima con área fija; área máxima con perímetro fijo; rectángulo mínimo o perímetro máximo con piezas | 6 | 2022 (21), 2023-I (24, 26, 29), 2023-II (30), 2024-I (30) | 3 |
| Precio o ingreso máximo con dos factores lineales; mínimo de una cuadrática | 4 | 2019-I (32), 2022 (19, 20), 2027-I (30) | 4 |
| Recorrido mínimo con reflexiones | 1 | 2025-I (25) | 6 |
| Dardos con puntaje exacto, borrar cifras, ordenar números en una expresión, mínimo de colores | 5 | 2024-II (25, 28), 2025-II (24), 2026-II (24), 2026-I (27) | práctica vieja (`rm-diofanticas`) y otras unidades |

---

## 0. Diagnóstico de la teoría de antes contra el contrato

Cuatro ideas (`minimo-personas`, `precio-que-mas-recauda`, `regiones-con-rectas`, `reflejo`), tres mesas, diez términos.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: fichas con letras, una gráfica, rectas en un recuadro y un
   río dibujado como una línea.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta`, `lee`, `resuelve`, `datos`,
   `mundo` ni ejemplos (0 de 60); glosario sin `simple` ni tres ejemplos.
3. **Lo que no es de la unidad:** las regiones con rectas son un patrón que crece (Razonamiento inductivo) y el mínimo de
   personas con dos papeles es un problema de conjuntos (Aritmética). Ninguna de las dos sale en San Marcos con esta unidad.
4. **Faltan los tipos más preguntados:** el encaje de piezas, el reparto extremo (votos) y el cerco con el área mayor.
5. **Lo previo delata:** el glosario trae «p(90 − 2p) = 1012,5 − 2(p − 22,5)²» (la respuesta de la predicción de la idea 2).
6. **Colores:** el verde del reflejo junto al naranja del camino (el par que el molde prohíbe).

---

## 1. Las ideas, en orden

**Seis** (el tope). Hilo de la unidad: **un extremo se demuestra con dos cosas, una cota (no se puede mejorar) y un caso
que la alcanza.** Conservan su `id` con otra Predice `precio-que-mas-recauda` y `reflejo`; salen `minimo-personas` y
`regiones-con-rectas`; entran `cota-y-caso`, `reparto-extremo`, `suma-fija` y `encaje`.

| # | `id` | Título (≤ 6) | `aprendizaje` (≤ 25 palabras) |
| --- | --- | --- | --- |
| 1 | `cota-y-caso` | Una cota y un caso | Un mínimo se prueba con una cota (con uno menos no alcanza) y un caso que la alcanza; lo que no se parte se redondea hacia arriba. |
| 2 | `reparto-extremo` | Para ganar con pocos votos | Para el menor valor del que más tiene, los demás se reparten lo más parejo; para el mayor de uno, los demás toman lo mínimo. |
| 3 | `suma-fija` | Suma fija, producto mayor | Si dos partes suman un total fijo, su producto es mayor cuando son iguales; con pared, las partes son el frente y los costados. |
| 4 | `precio-que-mas-recauda` | El precio que más recauda | La recaudación es precio por cantidad y vale cero en dos cambios de precio; el mayor está en el punto medio de esos dos. |
| 5 | `encaje` | Dividir casillas no basta | Dividir las casillas libres da una cota que puede no alcanzarse: cada ficha tapa una oscura y una clara, y manda el color que menos hay. |
| 6 | `reflejo` | Reflejar para enderezar el camino | Para ir de A a B tocando una recta, se refleja B: el camino más corto es la recta de A al reflejo. |

`pregunta` de cada idea: 1. «¿Cómo se sabe que no alcanza con menos?» · 2. «¿Con cuántos votos, como mínimo, se puede
ganar?» · 3. «¿Qué rectángulo encierra más con la misma malla?» · 4. «¿Por qué el precio más alto no recauda más?» ·
5. «¿Por qué no siempre caben la mitad de las casillas en fichas?» · 6. «¿Dónde conviene tocar el río?»

**Ángulo distinto de las vecinas.** Certezas busca el peor caso de una extracción; aquí no se saca nada a ciegas. Arreglos
numéricos (`mayor-suma`) ya enseña que la cota tiene que armarse con tarjetas; aquí la cota sale de dividir (viajes,
casillas) y de repartir (votos). Planteo de ecuaciones (`cuadratica`) iguala dos compras con el mismo dinero; aquí la
recaudación cambia y se busca su mayor valor sin resolver ninguna cuadrática: con los dos ceros y su punto medio.
Álgebra completa el cuadrado con losetas; aquí no se completa ningún cuadrado.

**Lo que da por sabido:** dividir y redondear, el área de un rectángulo, Pitágoras (va en Datos de cada ejercicio de la
idea 6). No hay `requiere` nuevo en el catálogo (la rama no usa `requiere` entre cursos).

**De la investigación de ChatGPT** se tomaron: la cota con construcción (idea 1, sus X-COT y X-ENT), el rectángulo de
suma fija (idea 3, X-LAD y X-PER, como hipótesis). Se descartó su idea 3 (garantía en el peor caso): es la idea 1 de
Certezas, ya rehecha. La cancha de vóley de la FIVB no entra (no explica nada con la regla).

---

## 2. Objeto de la primera pantalla

Pieza nueva `rm-optimo`, dibujos de la sesión (prueba: `data-prueba`; Gerson decide después cuáles reemplaza).

| Idea | Objeto | Escena |
| --- | --- | --- |
| 1 | el bote del muelle de Puno a los Uros, con sus filas de asientos por viaje y los turistas que esperan | `viajes` |
| 2 | la pizarra de la elección del municipio escolar, con los palotes de cada lista | `votos` |
| 3 | el biohuerto del colegio con su cerco de malla y sus postes | `cerco` |
| 4 | la boletería de la función de títeres: el precio por las personas forma un rectángulo cuya área es lo recaudado | `ventas` |
| 5 | el tablero de damas con dos casillas tapadas y las fichas de dominó encima | `tablero` |
| 6 | la casa, el río y la chacra, con el camino del balde | `rio` |

---

## 3. Misión de «Juega» (meta que el motor comprueba)

| Idea | Contexto + misión | Controles | `logrado` | Lectura (relación) |
| --- | --- | --- | --- | --- |
| 1 | 50 turistas, bote de 12 asientos. **Lleva a los 50 con el menor número de viajes.** | viajes (1 a 7) | 5 viajes | «4 viajes llevan 48: faltan 2» |
| 2 | 31 votos válidos, tres listas. **Busca los menos votos con los que la lista A puede ganar.** | votos de A (7 a 16) | 11 | «A 10: quedan 21 para dos listas; una llega a 11» |
| 3 | 24 m de malla. **Encierra la mayor área posible.** | ancho (1 a 11 m) | 6 m | «x + y = 12 · S = 5 × 7 = 35 m²» |
| 4 | A S/ 10 vienen 120; cada S/ 1 menos, 20 más. **Pon el precio que más recauda.** | rebaja (0 a 9) | S/ 8 | «A S/ 8: 160 personas, R = S/ 1280» |
| 5 | Tablero de 6 × 6 con una esquina tapada. **Tapa otra casilla para que entren 17 fichas.** | fila y columna de la 2.ª tapa | una casilla clara | «Libres: 17 oscuras y 17 claras · caben 17» |
| 6 | Casa A a 30 m del río, chacra B a 60 m, pies a 120 m. **Busca el punto del río con el camino más corto.** | dónde se toca (0 a 120 m, de 10 en 10) | 40 m | «L = 50 + 100 = 150 m» |

Cuentas rehechas aparte (`SCRATCH/e11/rm/explora.py`, sin el código de la unidad). Ninguna misión está cumplida al abrir.

---

## 4. La predicción de cada idea

Ninguna pregunta por lo que el juego mostró. Los `datos` traen valores, nunca la regla.

1. «Un montacargas de una obra sube como máximo 100 kg por viaje. Hay que subir 9 bolsas de cemento de 42,5 kg, enteras.
   ¿Cuántos viajes hacen falta, como mínimo?» → **5** · 4 (RMP218, la cota del peso total: 382,5 ÷ 100 da 3,8 y se
   redondea; no se alcanza) · 3 (RMP50, redondea hacia abajo) · 4,5 (RMP51, viajes con decimales). El juego no tenía
   espacio perdido (cada turista ocupa un asiento); aquí sí.
2. «Cuatro listas se reparten 50 votos válidos. La ganadora tuvo más votos que cada una de las otras. ¿Cuántos votos tuvo,
   como mínimo?» → **14** · 13 (RMP53, 50 ÷ 4 = 12,5 redondeado: con 13 las otras pueden sumar como mucho 36) · 26
   (RMP219, confunde ganar con la mitad más uno) · 17 (RMP220, divide entre las otras tres).
3. «Con 24 m de malla se cerca un biohuerto rectangular apoyado en la pared del colegio: la pared hace de un lado largo y
   no lleva malla. ¿Cuál es la mayor área que se puede encerrar?» → **72 m²** · 64 m² (RMP221, el cuadrado de 8 m) ·
   36 m² (RMP51, el cuadrado del juego, con malla en los cuatro lados).
4. «En una pensión, a S/ 8 el menú se venden 80 al día; cada S/ 1 que sube, se venden 4 menos. ¿Qué precio da la mayor
   recaudación?» → **S/ 14** · S/ 6 (RMP223, da la subida y no el precio) · S/ 8 (RMP224, el que vende más menús) ·
   S/ 28 (RMP225, el precio al que nadie compra).
5. «A un tablero de 8 × 8 se le tapan dos esquinas opuestas. ¿Cuántas fichas de dominó caben, como máximo?» → **30** ·
   31 (RMP218, 62 ÷ 2) · 32 (RMP51, sin las tapas) · 62 (RMP226, cuenta casillas y no fichas).
6. «La casa A está a 20 m del río y el corral B, a 60 m, del mismo lado; sus pies en la orilla distan 80 m. ¿A cuántos
   metros del pie de A conviene tocar el río?» → **20 m** · 40 m (RMP227, el punto medio) · 0 m (RMP228, frente a la
   casa) · 60 m (RMP229, la proporción al revés).

---

## 5. Tabla de letras y símbolos

| Símbolo | Un solo significado en la unidad | Dónde se dice |
| --- | --- | --- |
| N | cuántas cosas o personas hay que llevar | Lee de la idea 1 |
| c | cuántas caben enteras en un viaje | Lee de la idea 1 |
| n | el número de viajes | Lee de la idea 1 |
| V | los votos válidos (o el total que se reparte) | Lee de la idea 2 |
| k | cuántos se reparten el total (listas, niños) | Lee de la idea 2 |
| g | lo que recibe el que más tiene (la ganadora) | Lee de la idea 2 |
| x | la cantidad que se elige; cada ejercicio dice cuál (el ancho, los soles que cambia el precio) | Lee de la idea 3 |
| y | el otro lado del rectángulo | Lee de la idea 3 |
| P | el largo de la malla | Lee de la idea 3 |
| S | el área encerrada | Lee de la idea 3 |
| p | el precio de una unidad | Lee de la idea 4 |
| q | cuántas unidades se venden | Lee de la idea 4 |
| R | la recaudación | Lee de la idea 4 |
| a, b | lo que A y B distan del río | Lee de la idea 6 |
| d | la distancia entre los pies de A y B en la orilla | Lee de la idea 6 |
| L | el largo del camino | Lee de la idea 6 |

A y B son puntos (idea 6) y listas (idea 2); se nombran siempre «la casa A», «la lista A». S para el área (la letra de
las academias), para no chocar con el punto A.

---

## 6. Colores (molde §5b, un color fijo por magnitud)

| Token | Magnitud | Por qué |
| --- | --- | --- |
| `f` violeta | lo que se optimiza y su resultado: n, g, S, R, las fichas que caben, L | lo pedido |
| `o` naranja | el primer dato: N, V, P, p, a | el dato del que sale todo |
| `i` turquesa | lo que se elige o el factor: c, k, x, b | el factor |
| tinta | y, q, d, los números de todos los días, las casillas del tablero | — |

Sin verde ni carmín (el verde no puede ir junto al naranja; no hay ángulos). En las figuras, lo que se pide va con «?» en
tinta hasta resolver; el violeta solo aparece al resolver (prueba de la pieza).

---

## 7. Práctica: qué existe y qué falta por idea

**Qué existe:** `maximos-minimos` (escena del cordel, solo esta unidad), `rm-planteo`, `rm-diofanticas` y `rm-fichas`
(compartidas; ninguna separa por idea de esta unidad ni trae `datos`).

**Qué se hace:** generador nuevo `rm-extremos`, de esta unidad sola, con `TIPOS_POR_IDEA` (seis ideas, tres tipos cada
una), `datos` por línea, distractores con el valor de su error, `casos.json` verificados aparte y papel con
`herramientas/papel-generador.js`. Las cuatro viejas pasan a «Más mesas del tema» de esta unidad (`rehacer`), sin tocar
sus tipos.

| Idea | Tipos | Errores |
| --- | --- | --- |
| 1 | `viajes` (N y c), `dos-limites` (asientos y kilos), `peso` (c sale del peso) | RMP50, RMP51, RMP218, RMT-MAX-1 |
| 2 | `ganador` (mínimo para ganar), `distintos` (máximo de uno con todos distintos), `minimo-por-uno` (máximo de uno con un mínimo para cada otro) | RMP53, RMP219, RMP220, RMP51 |
| 3 | `cuatro-lados`, `pared`, `parcelas` (cerco con divisiones) | RMP221, RMP51 |
| 4 | `rebaja`, `subida`, `recaudacion` (pide R) | RMP223, RMP224, RMP225 |
| 5 | `esquinas` (dos esquinas tapadas), `impar` (lados impares), `tres-esquinas` | RMP218, RMP51, RMP50, RMP226 |
| 6 | `largo` (L con un río), `punto` (dónde se toca), `dos-orillas` (dos reflejos) | RMP227, RMP228, RMP229, RMP231, RMP232 |

---

## 8. Datos del mundo y «En el mundo»

Los ejercicios usan medidas y precios creíbles (bolsa de cemento de 42,5 kg, menú de S/ 8 a S/ 15, combis y botes con sus
asientos). «En el mundo» (`docs/teoria.md` §4k), un hecho por idea, ninguno en `hechos-usados.txt` ni en `contenido/`:

1. **El tamaño en disco de un archivo** (Microsoft, tamaño de clúster por defecto de NTFS: 4 KB): un archivo ocupa
   bloques enteros, así que un texto de 1 KB ocupa 4 KB en el disco («Tamaño» y «Tamaño en disco» de Propiedades).
   Pregunta: un archivo de 9 KB ocupa 12 KB.
2. **Los alcaldes se eligen sin segunda vuelta** (Ley 26864, de Elecciones Municipales, art. 23: se proclama a la lista
   con la votación más alta, sin mínimo; Constitución, art. 111, para la segunda vuelta presidencial). Con muchas listas,
   se puede ganar con muy poco. Pregunta: con 10 listas, un poco más del 10 %. *Cambio de la auditoría (2 dic): antes
   iba la primera vuelta presidencial de 2021, política partidaria reciente que divide a las familias; se cambió por esta
   regla neutral. Decidido por la sesión, Gerson revisa después.*
3. **El margen de error de las encuestas** se calcula suponiendo p = q = 0,5 (fichas técnicas de las encuestas que se
   registran ante el JNE): con p + q = 1, el producto p · q es el mayor cuando son iguales, y así el margen nunca queda
   corto. Pregunta: con p = 0,4, p · q es 0,24, menor que 0,25.
4. **El modelo de Greenshields** (1935) para el tránsito: la rapidez baja en línea recta con los autos por kilómetro, y
   el flujo (autos por hora) es el producto de los dos; el mayor flujo pasa con la pista a medio llenar. Pregunta: un
   carril que se atasca con 120 autos por km da su mayor flujo con 60.
5. **Las reglas de Chargaff** (1950): en el ADN de doble hebra cada par une una A con una T, o una G con una C, como cada
   ficha une una casilla oscura con una clara; por eso hay tanta A como T. Pregunta (cambiada por el lector en frío, 2
   dic, para que pida un máximo): con 18 piezas A y 27 T de un modelo escolar se arman como máximo 18 peldaños A–T.
6. **Herón de Alejandría** (*Catóptrica*, siglo I): la luz que rebota en un espejo va por el camino más corto, el mismo
   que da el reflejo. Pregunta: dónde rebota en un espejo del piso la luz de una lámpara que llega al ojo.

---

## 9. Riesgos de orden (`requiere`)

- Pitágoras es de geometría y trigonometría: va en Datos de cada ejercicio de la idea 6.
- «Cota», «producto», «perímetro» y «dominó» ya los define el glosario del curso (Arreglos numéricos, Juegos recreativos,
  Trazos y perímetros, Frecuencia de sucesos): aquí se usan sin volver a definirlos.
- La cuadrática no se resuelve: la idea 4 solo busca los dos ceros (cuando el precio llega a 0 y cuando nadie compra).

---

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas por tipo de examen** (cota y caso, reparto extremo, suma fija, precio, encaje, reflejo), con un hilo:
   cota más caso. Descartado: conservar las cuatro de antes (dos eran de otras unidades) y la idea de garantía en el peor
   caso de la investigación (es de Certezas).
2. **Salen `minimo-personas` y `regiones-con-rectas`.** Las regiones con rectas son un patrón que crece (de Razonamiento
   inductivo) y el mínimo de personas con dos papeles es de conjuntos; ninguna sale en San Marcos con esta unidad.
3. **Ids:** `precio-que-mas-recauda` y `reflejo` conservan el id con otra Predice; entran `cota-y-caso`,
   `reparto-extremo`, `suma-fija` y `encaje`. Avance: la unidad entra en `REHECHAS_E6` con la marca `prediccionMX`
   (las dos se vuelven a preguntar) y `estudiadaMX` (quien terminó las cuatro de antes conserva «Ya la estudié»).
4. **Sin laboratorio propio.** Las tres mesas viejas (la cuarta recta, el río con B móvil y el modelo de ventas) usaban
   el verde junto al naranja y una de ellas es de una idea que se fue; cada idea aporta su juego al laboratorio.
   Descartado: rehacer las mesas con la pieza nueva (se puede hacer después, si Gerson quiere retos).
5. **Práctica nueva `rm-extremos`** y las cuatro viejas a «Más mesas del tema» de esta unidad (`rehacer`).
6. **Códigos RMP218 a RMP232** nuevos, todos hipótesis; RMT-MAX-1 (parcial, BM13) para el candidato que no cumple un
   límite; RMP50, RMP51 y RMP53 con el sentido de su ficha.
7. **La idea 4 no completa el cuadrado** (es de álgebra): el mayor valor se halla con los dos ceros y su punto medio,
   que la idea 3 prepara (los dos factores suman un total fijo).
8. **S para el área**, no A, para no chocar con la casa A y la lista A.
9. **Prueba del curso:** dos ítems a la reserva (las formas ya tienen 10 pares): rm-32 (mínimo de votos para ganar) y
   rm-33 (fichas en un tablero con dos casillas tapadas), verificados en `catalogo/pruebas/verificar.js`.

---

## 11. Fases 2 a 5 (2 dic): lo que cambió al escribir

Decisiones tomadas al escribir (Gerson revisa después), además de las de §10:

1. **Pieza nueva `rm-optimo`** (bote y montacargas por viajes, pizarra de votos, biohuerto con malla y pared, boletería
   con el rectángulo precio × personas, tablero de damas con monedas y fichas, casa, río y chacra con el reflejo), con su
   prueba (`nucleo/kit/piezas/rm-optimo.test.js`): encuadre con 4 de margen, rótulos que no se pisan, alto fijo por corte,
   `data-prueba`, violeta solo en lo seguro y nada violeta antes de responder. Valores por corte (una lista) para que
   «Mira» compare dos casos en la misma figura.
2. **Nota de la sesión sobre la idea 1** (2 dic): la regla no lleva la fórmula dentro del párrafo, y dice «el entero que
   sigue a N ÷ c» (9 ÷ 2 = 4,5 → 5 viajes) en su propia línea; el peso de la bolsa de cemento (42,5 kg, el del Perú) va en
   el enunciado de Predice y en el dibujo, con 85 kg por viaje en cada fila. Lo mismo en los ejercicios de carga: el peso
   de cada cosa sale en el dibujo.
3. **Sin «Así se resuelve» repetido:** en el tablero, «Así se resuelve» usa tableros chicos de lados impares y «Ahora tú»,
   grandes; en el río con dos orillas, otro enunciado.
4. **«Ahora tú» del tablero** dice las monedas «como en el dibujo»: la figura es parte del enunciado (como en el examen).
   La práctica `rm-extremos`, que no tiene figura, solo usa esquinas, que se dicen con palabras.
5. **Glosario:** 14 términos, de 2 a 3 por idea (optimizar, capacidad, redondear hacia arriba · voto válido,
   restricción · área, suma fija · recaudación, punto medio, simétrica · casilla tapada, casillas vecinas · reflejo,
   orilla). Salen paralela, completar el cuadrado, modelo de ventas y programación lineal (esta queda en la historia).
6. **Prueba del curso:** rm-32 (concejo de un barrio, 83 y 86 votos) y rm-33 (baldosas de un patio con dos macetas, 8 × 10
   y 10 × 10), en la reserva, con otras palabras que el generador (la prueba del banco compara los textos).
7. **Marca del avance:** `prediccionMX` y `estudiadaMX` (la `MM` ya era de MCD y MCM).
8. **Pruebas propias** (`maximos-y-minimos.test.js`): un resolvedor que lee el texto del alumno y busca el mejor caso en
   400 semillas de «Ahora tú» y 200 de «Así se resuelve»; las predicciones y las misiones resueltas aparte; los colores
   por letra; lo que no se repite; los números de cada regla en su figura; y el validador con `calidad: 2` simulada.
