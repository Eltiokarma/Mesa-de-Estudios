# Propuesta de ideas: «Magnitudes proporcionales y reparto» (`aritmetica.magnitudes-proporcionales`)

Etapa 13 del plan de calidad, rama de proporcionalidad de Aritmética: la unidad que sigue a «Razones y proporciones»
(cerrada en la Etapa 12) · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de
`lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad y él la revisa después. La última sección no
pregunta: dice qué se decidió, por qué y qué se descartó. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, el encargo delegado y las lecciones de
las etapas 10 y 11), las decisiones de las etapas 2 a 5, la propuesta de la Etapa 12 de este mismo curso (el modelo de
formato más cercano), la unidad anterior de la rama `razones-y-proporciones` (calidad 2: mapa, idea 1 completa en
código, cierre, su prueba propia, su pieza, su auditoría y su lector en frío), la teoría de antes de esta unidad
(v0.2.0, cuatro ideas, entera), su apertura (la pizza el doble de ancha), su ficha en `catalogo/cursos/aritmetica.json`,
sus dos plantillas (`regla-de-tres`, escena compartida, y `porcentajes-planteo`, generador compartido), la
investigación de ChatGPT (`docs/investigacion/etapa13/aritmetica.magnitudes-proporcionales.md`, por secciones), los
errores de `docs/investigacion/encargo-3/B-errores-aritmetica.md` (fichas BR03 y BR04) y de
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md` (AR6 a AR10, RM5 y los RP-* de la Etapa 12), los ítems
ari-09 y ari-10 de `catalogo/pruebas/aritmetica.json` y las 16 preguntas de San Marcos de `docs/datos/admision-unmsm.csv`.

## Qué se pregunta en los exámenes

- **CEPRE-UNI** (catálogo: semanas 1 y 2): directa e inversa, regla de tres simple y compuesta, reparto. La
  investigación encontró además un reparto directo e inverso a la vez en un parcial de 2017-1 (no copiado).
- **San Marcos** (`docs/datos/admision-unmsm.csv`, 2019-I a 2027-I): **16 preguntas** de la unidad.

| Periodo (pregunta) | Qué piden | Trampa anotada | Idea |
| --- | --- | --- | --- |
| 2020-I (42) | Rendimiento «por cada 100» a «por unidad» | invertir la razón | 1 |
| 2025-I (32, Medicina) | Costo fijo más una parte proporcional: dos datos y extrapolar | tratar el total como DP | 1 (Predice y examen) |
| 2019-I (27, RM) | Leer una hipérbola de magnitudes inversas | tratar la inversa como directa | 2 |
| 2019-I (41) | Dos grifos llenan juntos un depósito | sumar o promediar los tiempos | 2 (ejemplo de nivel 3) |
| 2023-II (32) | Índice DP a una magnitud e IP al cuadrado de otra, con tabla | inversa simple en vez del cuadrado | 3 |
| 2026-II (34) | Obreros, horas diarias y obra; días con otra cuadrilla | horas diarias como directas | 4 |
| 2022 (33), 2024-I (34), 2025-I (33), 2025-II (33, dos) | Obra con cambio de personal a mitad, eficiencia, dificultad, trabajadoras juntas | no restar lo ya hecho; eficiencia como directa con los días; sumar tiempos | 4 |
| 2019-II (38) | Reparto de escaños DP a los votos; diferencia de dos partes | — | 5 |
| 2024-II (32) | Reparto proporcional contra reparto en partes iguales | — | 5 |
| 2024-I (34) | Reparto directo y luego una parte en forma inversa | hacer el inverso como directo | 6 |
| 2027-I (32) | Reparto DP a los aciertos e IP a los errores; diferencia de dos partes | repartir a la diferencia o al cociente invertido | 6 |
| 2023-II (33) | Regla de compañía con capitales de diferencia dada | repartir en partes iguales | 6 |

Lo que más pesa es la regla de tres compuesta de obra (seis preguntas) y el reparto (cuatro). La muestra no dice qué
tipo es el más frecuente en la UNI.

## 0. Diagnóstico de la teoría de antes contra el contrato

Cuatro ideas (`directa-inversa`, `compuesta`, `reparto`, `compania`), tres mesas, quince términos, sin `calidad`.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: una gráfica de ejes y tiras de colores.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta` ni `datos`; 0 de 60
   ejemplos; glosario sin `simple` ni tres ejemplos; consignas que describen botones.
3. **Lo previo delata:** el glosario de `inversamente proporcional` traía «12 obreros en 15 días o 20 en 9», que es la
   respuesta de la Predice de la idea 1; el de `regla de tres`, la misma cuenta.
4. **Colores:** k y el total en verde junto a x en naranja (el par que el molde prohíbe); «·» para multiplicar
   (aritmética usa «×»).
5. **Huecos de examen:** la relación con un cargo fijo (San Marcos 2025-I), la proporcionalidad con el cuadrado
   (2023-II), la obra con cambio de personal a mitad (cuatro preguntas), el reparto compuesto (2027-I) y el reparto
   proporcional frente al equitativo (2024-II).

## 1. Las ideas, en orden

**Seis** (el tope, sin `septimaIdea`). Hilo: **antes de calcular, decide qué se conserva: el cociente, el producto, o
ninguno de los dos.** Conservan su `id` `compuesta` y `reparto` (con otra Predice); entran `directa`, `inversa`,
`varias` e `inverso-compuesto`; se van `directa-inversa` (se parte en dos) y `compania` (pasa a la idea 6).

| # | `id` | Título (≤ 6) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `directa` | Magnitudes directamente proporcionales | Dos magnitudes son DP si su cociente no cambia; su gráfica es una recta que pasa por el origen. Con un cargo fijo no lo son: la parte que cambia, sí. |
| 2 | `inversa` | Magnitudes inversamente proporcionales | Dos magnitudes son IP si su producto no cambia: al duplicar una, la otra queda en la mitad. Que una baje mientras la otra sube no basta. |
| 3 | `varias` | Una magnitud que depende de varias | Si y es DP a x e IP a z, el número y × z ÷ x no cambia. Si y es DP al cuadrado o al cubo de x, se usa ese cuadrado o ese cubo. |
| 4 | `compuesta` | Obreros, horas y días | En una obra, obreros × horas al día × días ÷ obra no cambia; la eficiencia multiplica y la dificultad cuenta como obra. Si la gente cambia a mitad, se calcula lo que falta. |
| 5 | `reparto` | Reparto directamente proporcional | Repartir DP a unos índices: cada parte entre su índice da lo mismo, k = total ÷ suma de índices. Multiplicar todos los índices por un mismo número no cambia el reparto. |
| 6 | `inverso-compuesto` | Reparto inverso y compuesto | El reparto inverso es directo a los inversos 1/a, 1/b, 1/c; el compuesto multiplica los índices directos y divide entre los inversos; en compañía, capital × tiempo. |

`pregunta`: 1 «¿Cuándo, al duplicar una cantidad, se duplica la otra?» · 2 «¿Cuándo, al duplicar una cantidad, la otra
queda en la mitad?» · 3 «¿Qué número no cambia cuando una magnitud depende de varias?» · 4 «¿Cuántos días dura una obra
si cambian los obreros y las horas?» · 5 «¿Cómo se reparte un premio según lo que aportó cada uno?» · 6 «¿Cómo se
reparte si al número menor le debe tocar más?».

`requiere`: `aritmetica.razones-y-proporciones` (como antes): razón geométrica, proporción, k como valor de cada parte.
Fracciones (MCM para quitar denominadores) van como dato en cada ejercicio.

## 2. Objeto de la primera pantalla (pieza nueva `arit-magnitudes`, dibujos de prueba)

1. La balanza del mercado que pesa papas y cobra (kilos y soles en su pantalla).
2. El tanque de agua de la azotea con su caño (caudal) y un reloj.
3. La olla común: sacos de víveres, las personas que comen y los días que alcanzan.
4. La cuadrilla que pinta las aulas del colegio: pintores, horas por día y aulas.
5. El premio de la kermés en tres sobres, según las horas que atendió cada grupo.
6. La propina de la abuela para sus tres nietos, en forma inversa a sus edades.

Ninguno repite los de Razones y proporciones (jarras, receta, paquetes de útiles, ramos, cintas, combi, ensayo de
marinera) ni la pizza de la apertura. Además, una escena `tabla` (los casos de una regla de tres, con «?» en lo que se
pide) y una `grafica` chica (recta por el origen, recta con cargo fijo, hipérbola).

## 3. Misión de «Juega» (el motor la comprueba; una sola manera en la grilla)

1. «Pon papas hasta que la balanza cobre S/ 10,50.» (S/ 3 el kilo: 3,5 kg.)
2. «Elige el caudal con el que el tanque se llena en 20 minutos.» (600 L: 30 L/min.)
3. «Con 40 personas, haz que los víveres alcancen para 15 días.» (300 raciones por saco: 2 sacos.)
4. «Termina de pintar las aulas en exactamente 3 días.» (144 horas-pintor: 6 pintores, 8 horas al día.)
5. «Haz que el grupo A reciba S/ 600 y el grupo B, S/ 400.» (S/ 1200 entre 6, 4 y 2 horas.)
6. «Haz que los nietos reciban S/ 60, S/ 40 y S/ 20.» (S/ 120 en forma inversa a 2, 3 y 6 años.)

## 4. La predicción de cada idea (algo que el juego no mostró)

| # | Pregunta | Correcta | Distractores (error y valor) |
| --- | --- | --- | --- |
| 1 | Taxi: 2 km por S/ 8 y 4 km por S/ 12; ¿8 km? | S/ 20 | S/ 24 (dobla lo de 4 km, AR7), S/ 32 (regla de tres desde 2 km, AR7), S/ 16 (suma S/ 4 otra vez, AR6) |
| 2 | 600 L en 40 min; tanque de 1200 L con caño del doble de caudal | 40 min | 20 min (solo el caudal, MP-FIJ), 80 min (solo el tanque, MP-FIJ), 160 min (el caudal como directa, AR8) |
| 3 | Queso paria de 1 kg; otro de la misma forma, el doble de ancho y de alto | 8 kg | 2 kg (AR7), 4 kg (solo dos medidas, MP-POT), 6 kg (suma lo que crece cada medida, MP-POT) |
| 4 | 12 obreros harían un muro en 10 días; al terminar el día 4 se van 4 | 9 días más | 6 (nadie se fue, MP-FIJ), 15 (toda la obra con 8, MP-LOHECHO), 4 (inversa como directa, AR8) |
| 5 | Si las horas de los grupos se cuentan en minutos | No cambia | se multiplica por 60 (MP-TOT), pasan a iguales (MP-IGUAL), recibe más quien tiene más minutos de diferencia (AR6) |
| 6 | DP a aciertos e IP a errores: Rosa 9 y 3, Iván 4 y 1 | Iván | Rosa (solo los aciertos, MP-SOLOUNO), lo mismo (MP-IGUAL), no se puede saber (AT-SUFICIENCIA) |

La 1 tiene un cargo fijo (el juego, sin él); la 2 cambia el tanque y el caudal a la vez (el juego, solo el caudal); la 3
usa el cubo (el juego, magnitudes de una vez); la 4 cambia la gente a mitad (el juego, desde el inicio); la 5 cambia la
unidad de los índices (el juego, en horas); la 6 junta un criterio directo y uno inverso (el juego, solo inverso).

## 5. Lo que dice cada regla y adónde llega «Ahora tú»

1. y DP x ⇔ y ÷ x = k; al multiplicar x por un número, y se multiplica por el mismo; gráfica, recta por el origen; con
   cargo fijo, y = fijo + k × x no es DP. «Ahora tú»: el valor que falta con factor no entero; la tabla de una DP; y a
   nivel de examen, el cargo fijo con dos datos (San Marcos 2025-I).
2. y IP x ⇔ x × y = k; gráfica, una curva que baja y no toca los ejes; bajar no basta. «Ahora tú»: el valor que falta;
   la tabla o la gráfica de una IP (2019-I); con unidades mezcladas (rapidez en km/h y tiempo en minutos).
3. y DP x e IP z ⇔ y × z ÷ x = k; DP a x² o a x³. «Ahora tú»: dos cambios a la vez; el cuadrado (2023-II); el cubo.
4. n × h × d ÷ obra = k (con eficiencia y dificultad). «Ahora tú»: otra cuadrilla y otra obra (2026-II); gente que se va
   o llega a mitad (2022, 2025-I); obreros más eficientes y obra más difícil (2024-I).
5. A/a = B/b = C/c = k = T ÷ (a + b + c); índices fraccionarios. «Ahora tú»: una parte; desde la diferencia de dos partes
   (2019-II); y cuánto gana uno frente al reparto en partes iguales (2024-II).
6. Inverso: directo a 1/a, 1/b, 1/c; compuesto: índice directo ÷ índice inverso; compañía: capital × tiempo. «Ahora
   tú»: inverso a tres números; DP a uno e IP a otro (2027-I); compañía con socios que entran después (2023-II).

## 6. Tabla de letras (`def.letras`)

x, y, z las magnitudes que cambian juntas (y, la que se estudia) · k la constante: el cociente fijo en la DP, el producto
fijo en la IP, y × z ÷ x en la idea 3, lo que se hace por unidad en la obra y lo que vale cada unidad de índice en el
reparto · n el número de obreros · h las horas al día · d los días · e la eficiencia · T el total que se reparte · A, B,
C las partes · a, b, c los índices del reparto. «×» y «÷», nunca «·». DP e IP como en las academias, dichas en palabras
la primera vez.

La investigación de ChatGPT proponía una letra por magnitud de cada escena (q, m, b, V, f, t, r, Q, R, s, e, w, W, S).
Aquí las magnitudes de cada juego van con su nombre (kilos, soles, caudal, tiempo) y las letras quedan para la regla
general, como en los libros: así no hay quince letras nuevas en una sola unidad.

## 7. Mapa de colores por magnitud (§5b)

Naranja: x, la magnitud que se elige (kilos, caudal, sacos), los obreros n y los índices a, b, c. Turquesa: y, la que
responde (soles, tiempo, días que alcanzan), las horas al día h y el total T. Violeta: lo que se pide y su resultado (los
días d de una obra, las partes A, B, C), solo al resolver en las figuras. **Carmín: k**, como en Razones y proporciones.
Tinta: z, la eficiencia e, la obra, los cargos fijos. Sin verde (no va junto al naranja).

## 8. Práctica

- `regla-de-tres` (escena compartida con Razones y con Ruedas): pasa a «Más mesas del tema» también en esta unidad
  (`"rehacer"`); su papel ya dice de qué unidad es cada problema.
- `porcentajes-planteo` sale de la ficha y de sus `unidades` (su tipo `afin` es un problema de porcentajes con tarifa;
  el cargo fijo de esta unidad tiene su tipo propio).
- Nueva `magnitudes-proporcionales`: un generador con `TIPOS_POR_IDEA` (tres tipos por idea), `casos.json` verificado
  aparte y `papel.json` con datos.

## 9. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. Las monedas de S/ 1 pesan 7,32 g cada una (BCRP): el peso de un montón es DP a cuántas son, y por eso se cuentan
   pesando; con la bolsa en la balanza deja de ser DP (un cargo fijo de peso).
2. El modo noche del celular (Google, Night Sight, 2018): con poca luz junta luz hasta 6 s; luz por segundo × tiempo.
3. Agua segura: 2 gotas de lejía comercial al 5 % por litro (Minsa, gob.pe): las gotas son DP a los litros e IP a la
   concentración.
4. La jornada de 8 horas (decreto del 15 de enero de 1919; Andina, El Peruano): con menos horas al día, la misma obra
   pide más días o más gente.
5. La participación de los trabajadores en las utilidades (D. Leg. 892, art. 2): la mitad se reparte DP a los días
   trabajados y la otra mitad DP al sueldo.
6. Los mapas de lluvia hechos con el método de Shepard (1968): el dato de cada estación pesa en forma inversa a su
   distancia.

Ninguno está en `hechos-usados.txt` ni en otra unidad (buscado en `contenido/`): la ley de Brooks ya la usa Planteo de
ecuaciones, el recibo de luz con cargo fijo sale en Recta en el plano y el índice UV en Conectores; la pizza es la
apertura de esta unidad; los quilates son de Mezclas.

## 10. Riesgos de orden con otras unidades

- Razones y proporciones (la anterior) ya enseñó razón, proporción, k y las partes de una razón con su total: aquí la
  idea 5 reparte entre tres o más, con índices fraccionarios y frente al reparto equitativo, y lo dice en «Lee».
- Porcentajes, Mezclas y Estadística (las siguientes) no se adelantan: ningún tanto por ciento salvo la lejía al 5 %, que
  es una etiqueta; nada de precio medio.
- Ruedas, poleas y engranajes (RM) tiene los engranajes (inversa): aquí no van engranajes.
- Planteo de ecuaciones (RM) tiene los grifos que llenan juntos: aquí va solo como ejemplo de nivel 3 de la idea 2.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, cuatro nuevas.** La idea vieja `directa-inversa` se parte en dos (directa e inversa, cada una con su
   gráfica) y entra `varias` (San Marcos 2023-II y el método de la compuesta). Motivo: el examen pregunta el cargo fijo,
   la hipérbola y el cuadrado, y la idea vieja no los tenía. Descartado: las seis ideas de ChatGPT tal cual (su idea 1,
   la razón con unidades, ya está en Razones y proporciones).
2. **Compañía dentro del reparto compuesto (idea 6)**, no como idea aparte: es un reparto directo a capital × tiempo. La
   idea 5 queda en el reparto directo. Descartado: una idea solo de compañía (una sola pregunta de San Marcos).
3. **k es la constante en toda la unidad**, como en Razones: cociente, producto o valor de cada unidad de índice.
   Descartado: dos letras distintas para el reparto.
4. **Avance:** la unidad entra en `REHECHAS_E6` (marcas `prediccionMP` y `estudiadaMP`): `compuesta` y `reparto` cambian
   su Predice; quien terminó las cuatro ideas de antes conserva «Ya la estudié» y las nuevas le quedan por hacer.
5. **Códigos:** AR6, AR7 (documentados), AR8, AR9, AR10 (hipótesis) y los nuevos `MP-*` como hipótesis (`MP-FIJ`: cambia
   una magnitud y olvida que otra también cambió; `MP-POT`: usa otra potencia; `MP-LOHECHO`: no resta lo ya hecho;
   `MP-TOT`: no conserva el total; `MP-IGUAL`: reparte en partes iguales; `MP-SOLOUNO`: mira un solo criterio;
   `MP-AFIN`: trata como DP lo que tiene un cargo fijo), anotados en el catálogo de errores.
6. **Sin laboratorio propio:** cada idea aporta su juego; las tres mesas de antes se van con sus ideas (la obra, el
   reparto entre tres y las tres relaciones pasan a ser los juegos de las ideas 4, 5 y 1).
7. **Temas del catálogo:** se conservan los cinco y se suman «Magnitud con varias otras y potencias» y «Reparto inverso y
   compuesto».
8. **Prueba del curso:** dos ítems a la reserva (ari-46, obra con gente que se va a mitad; ari-47, reparto DP a uno e IP
   a otro), con su verificador en `catalogo/pruebas/verificar.js`. Las formas ya tienen 10 pares.
9. **Las reglas y «Así se resuelve» dicen las cuentas en palabras** (lección 1): las igualdades van en la ecuación.
10. **Un dibujo de prueba por objeto** (`data-prueba`), en la pieza nueva `arit-magnitudes`, con su prueba numérica de
    encuadre y rótulos. Gerson decide después cuáles reemplaza.

## 12. Fases 2 a 5 (3 dic): lo que se hizo

- **Pieza nueva `arit-magnitudes`** (dibujos de prueba, `data-prueba`): la balanza del mercado con su pantalla, una gráfica
  chica (recta por el origen, recta con cargo fijo, hipérbola; cada tramo es su propia línea para medir los rótulos), el
  tanque de la azotea con su caño, la olla común, la cuadrilla y las aulas, los sobres del reparto (grupos o nietos de
  distinto alto), quesos de la misma forma a escala y una tabla con ícono (el taxi). Prueba numérica de encuadre y
  rótulos en todas las figuras de la unidad (`nucleo/kit/piezas/arit-magnitudes.test.js`).
- **Seis ideas** con sus ocho momentos y 15 ejemplos cada una; letra correcta del nivel 3 repartida A–E en cada idea.
  Cuentas de los 90 ejemplos rehechas en `scratchpad/e13/aritmetica/cuentas.py` (83 numéricas, todas bien; 7 son
  conceptuales) y al cargar el archivo.
- **Prueba propia** (`contenido/teoria/aritmetica/magnitudes-proporcionales.test.js`): resuelve «Ahora tú» (400
  semillas) y «Así se resuelve» (200) leyendo el texto; **cada distractor sale de un error rehecho en la prueba y su
  `siFuera` dice exactamente su valor** (las dos fallas que se repitieron en la Etapa 12); ninguna forma (la más larga, la
  más corta, la mayor, la menor, la única sin «unos») pasa del azar + 10 puntos; en los ejemplos de nivel 3, cada
  alternativa tiene su error recalculado (`_errores`) y la explicación dice su valor; colores, misiones de una sola
  manera, regla y dibujo del mismo caso, Predice con su cuenta.
- **Práctica `magnitudes-proporcionales`**: tres tipos por idea (18), 18 casos verificados aparte (`casos.py`), papel de 8
  problemas con Datos. El generador también prueba que cada explicación dice su valor y que la forma no delata.
  `regla-de-tres` pasa a «Más mesas del tema» (`rehacer`); `porcentajes-planteo` sale de la unidad.
- **Avance:** `REHECHAS_E6` con `prediccionMP` y `estudiadaMP`, con su prueba en `nucleo/avance.test.js`.
- **Prueba del curso:** ari-46 y ari-47 a la reserva, con su verificador.
- **Sin `calidad: 2`** (lo pone el cierre); el validador con la marca simulada, en 400 semillas, no da hallazgos.

## 13. Cierre (3 dic): decisiones tras el lector en frío

- **El taxi se queda como primera Predice de la directa, anunciado como contraste.** El lector dudó de qué estaba
  aprendiendo, porque la primera predicción de «directa» es un caso que no es DP. Se deja porque es justo el error que
  pregunta el examen (tratar como DP lo que tiene cargo fijo, `MP-AFIN`) y el juego ya mostró antes una DP limpia. La voz
  lo anuncia («Ojo: no todo lo que sube junto es DP. Divide cada cobro entre sus km.») y Mira lo explica con el cociente
  que cambia. Descartado: cambiarlo por una DP pura, porque la Predice dejaría de preguntar algo que el juego no mostró.
- **La z de la idea 3 va en tinta.** La regla ahora dice qué son y, x y z (días, sacos, personas), pero z no lleva color:
  los colores seguros de la unidad ya están tomados por x, y y k, y un cuarto color chocaba en daltonismo. Gerson decide.
- **El muro de la Predice de la compuesta no se dibuja.** La tabla dice ahora qué es cada fila («todo el muro», «ya
  hechos», «lo que falta»); un dibujo del muro sería otro objeto de prueba. Gerson decide si lo pide.
- **«Ahora tú» de la compuesta no repite un dato.** `casoObra` y `casoEf` descartan una respuesta igual a un dato del
  enunciado (con tolerancia, porque la cuenta da decimales como 13,999…), con su prueba.
