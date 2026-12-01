# Propuesta de ideas: «Planteo de ecuaciones» (`razonamiento-matematico.planteo-de-ecuaciones`)

1 dic 2026 · Etapa 10 del plan de calidad, rama «Números y patrones» de razonamiento matemático (tercera unidad de la
rama, después de Razonamiento inductivo y Arreglos numéricos, las dos con `calidad: 2`) · encargo con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`). Gerson delegó el criterio: esta propuesta ya está aplicada en la unidad (sin
`calidad: 2`). Las dudas van al final, en «Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto
crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1, 2, 3, reglas-validador, etapa-delegada), las decisiones de las etapas anteriores, la
propuesta modelo de la rama (`docs/etapa9/propuesta-razonamiento-matematico.md`) y de la Etapa 10 de aritmética (sus
títulos), la unidad modelo (Arreglos numéricos, v calidad 2: mapa, idea 1 en código, cierre), la teoría de antes de esta
unidad (v0.2.0, cuatro ideas, entera), su ficha en `catalogo/cursos/razonamiento-matematico.json`, sus tres plantillas
(`traductor-enunciados`, escena compartida con álgebra; `rm-planteo` y `rm-diofanticas`, generadores compartidos con
Máximos y mínimos y Tablas), los pares rm-01 y rm-02 de la prueba del curso (son de esta unidad), las 21 preguntas de San
Marcos de la unidad en `docs/datos/admision-unmsm.csv`, los errores RM1, RM3 y RM4 de
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`, la ficha BM15 de
`docs/investigacion/encargo-3/B-errores-razonamiento-matematico.md`, los códigos RMP de
`docs/investigacion/codigos-rm-procesos.md` y la investigación breve de ChatGPT
(`docs/investigacion/etapa10/breve/razonamiento-matematico.planteo-de-ecuaciones.md`, por verificar). Revisadas para no
repetir: la idea `planteo` de `algebra.ecuaciones-lineales-y-cuadraticas` (recién rehecha: aula de cómputo, A = 4C, «por
cada», consecutivos, edades con «triple ahora y doble después», monedas, costo fijo, terreno, reparto entre hermanos),
`aritmetica.razonamiento-numerico` (todavía sin rehacer: falsa suposición, método regresivo, edades, móviles),
`aritmetica.mezclas-y-aleaciones` y `fisica.movimiento-rectilineo` (calidad 2: encuentros y alcances).

## Qué se pregunta en San Marcos (2019-I a 2027-I)

21 preguntas de la unidad. Las trampas más anotadas: **tomar una fracción del total cuando el enunciado dice «del resto»**
(2019-I p. 39, 2027-I p. 25), **plantear la frase del futuro con las edades de hoy** (2024-I p. 16) y **contar mal lo
que sobra o falta en un reparto** (2023-II p. 19, promociones de 2023-I).

| Qué piden | Cuántas | Periodos (pregunta) | Idea |
| --- | --- | --- | --- |
| Fracciones del total y del resto; capacidad con fracción y cantidad añadida | 3 | 2019-I (39), 2022 (16), 2027-I (25) | 1 |
| Reparto en mesas antes y después; votos en dos votaciones; razones antes y después de descargar | 3 | 2023-II (19, 23), 2023-I (19) | 2 |
| Edades con «tendrás la edad que yo tuve» | 1 | 2024-I (16) | 3 |
| Precio unitario con un cambio hipotético de precio y cantidad | 1 | 2023-I (26) | 6 |
| Sistemas con balanzas o diana; diofánticas; promociones y canjes; cortes y piezas; lotes; progresiones | 12 | varios | práctica vieja (`rm-planteo`, `rm-diofanticas`) y otras unidades |
| Falsa suposición con puntaje y penalidad | 1 | 2027-I (28) | `aritmetica.razonamiento-numerico` (su idea 1) |

Además, la prueba del curso ya trae dos pares de esta unidad en las formas: rm-01 (móviles que se encuentran) y rm-02
(edades con el tiempo que pasa para los dos). Por eso los móviles se quedan aquí (idea 5), aunque Física los estudie con
otra mirada. Trabajo (llaves y obreros) y móviles no salen en San Marcos con esta unidad, pero son tipos fijos del sílabo
de la CEPRE-UNI y de la UNA Puno («planteo de ecuaciones», según la investigación breve).

---

## 0. Diagnóstico de la teoría actual contra el contrato

Cuatro ideas (`traducir`, `edades`, `cuadratica`, `cabezas-y-patas`), tres mesas y once términos.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: barras de `rm-plano`, un rectángulo n × (n + 1) y fichas.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta`, `lee`, `resuelve`, `datos`
   ni ejemplos (0 de 60); glosario sin `simple` ni tres ejemplos.
3. **Choque con álgebra:** la idea 1 (6 alumnos por profesor, S = 4E) y la 3 (consecutivos) son lo mismo que la idea
   `planteo` de álgebra, recién rehecha. Esta unidad tiene que ir a los tipos del examen de razonamiento matemático.
4. **Lo previo delata:** el glosario trae «c + g = 15 y 4c + 2g = 46: c = 8» (la respuesta de la predicción de la idea 4)
   y «En 5 años: 39 y 13» (la de la idea 2).
5. **«Ahora tú» no llega al examen:** solo cuatro tipos simples; distractores como «xx + 1» que no son ningún error.
6. **Colores:** el verde de los años junto al naranja del padre (el par que el molde prohíbe).

---

## 1. Las ideas, en orden

**Seis** (el tope). Hilo de la unidad: **plantear es escribir de dos maneras algo que no cambia** (lo que queda, el grupo,
la diferencia de edades, la tarea, el camino, el gasto) **e igualarlas**. Conservan su `id` con otra Predice `traducir`,
`edades` y `cuadratica`; sale `cabezas-y-patas` (la falsa suposición es la idea 1 de Razonamiento numérico de aritmética);
entran `dos-repartos`, `trabajo` y `moviles`.

| # | `id` | Título (≤ 6) | `aprendizaje` (≤ 25 palabras) |
| --- | --- | --- | --- |
| 1 | `traducir` | La fracción de lo que queda | Cada fracción se toma de lo que había justo antes; «del resto» no es «del total». Se plantea x por lo que queda en cada paso. |
| 2 | `dos-repartos` | Dos repartos del mismo grupo | Si el mismo grupo se reparte de dos maneras, el total se escribe de las dos y se iguala: lo que sobra y lo que falta lo ajusta. |
| 3 | `edades` | Tuve, tengo, tendré | En el cuadro de edades la diferencia es la misma en todas las columnas; «la edad que tú tienes» va en la columna donde la tengo yo. |
| 4 | `trabajo` | Lo que se hace en una hora | Lo que cada uno hace en una hora se suma; el tiempo juntos es el que completa la tarea, y siempre es menor que el del más rápido. |
| 5 | `moviles` | El camino no cambia | Tiempo es distancia entre rapidez: con el mismo camino se iguala la distancia; al encontrarse, las distancias suman el total. |
| 6 | `cuadratica` | Si costara menos, compraría más | El gasto es precio por cantidad, en la compra real y en la imaginada; se igualan, sale una cuadrática y se descarta la raíz sin sentido. |

`pregunta` de cada idea: 1. «¿De qué se toma la segunda fracción?» · 2. «¿Cuántos son si se reparten de dos maneras?» ·
3. «¿Qué no cambia cuando pasan los años?» · 4. «¿Cuánto tardan dos haciendo lo mismo?» · 5. «¿Cuándo llega antes el
que va más rápido?» · 6. «¿Qué cambia si el precio baja y el gasto no?»

**Ángulo distinto del de álgebra** (nota del encargo): álgebra enseña a nombrar la letra («A cuenta alumnos»), la
inversión A = 4C y la edad «triple hoy, doble en 12 años». Aquí no se repite nada de eso: la idea 1 va a la referencia
de una fracción (de qué se toma), la 3 al cuadro de edades con frases cruzadas («cuando tú tengas mi edad»), y la 6 a la
compra imaginada que da una cuadrática (álgebra no la tiene). Ningún objeto se repite (aquí: el tanque de agua, las
bancas del patio, dos hermanas, dos llaves, la combi, el estante de la librería).

**Lo que da por sabido:** fracciones, resolver una ecuación de primer grado y una cuadrática que se factoriza (álgebra),
tiempo = distancia ÷ rapidez (física, Movimiento rectilíneo). No hay `requiere` nuevo en el catálogo: la unidad no pide
otra de su curso, y el `requiere` entre cursos no se usa en la rama.

**Lo que se tomó y lo que se descartó de la investigación de ChatGPT.** Se tomaron: la referencia de una comparación
(E-REL → idea 1, con la fracción «del resto»), el tiempo que se alinea (E-TIE → idea 3) y el dominio que filtra raíces
(E-DOM → idea 6), como hipótesis. Se descartó: «nombrar la cantidad» como idea propia (es la idea `planteo` de álgebra),
su predicción de la idea 3 («¿se acepta una cantidad fraccionaria?», que se responde sin pensar) y la tabla de compras,
movimientos y mezclas dentro de una sola regla: aquí cada tipo tiene su idea. Mezclas no entra: es de
`aritmetica.mezclas-y-aleaciones`. Relojes tampoco: es de Cronometría y calendarios.

---

## 2. Objeto de la primera pantalla

Pieza nueva `rm-enunciado`, dibujos de la sesión (prueba: `data-prueba`; Gerson decide después cuáles reemplaza).

| Idea | Objeto | Escena |
| --- | --- | --- |
| 1 | el tanque de agua del colegio, con lo que se usa cada día | `tanque` |
| 2 | las bancas del patio en la actuación, con alumnos sentados y de pie | `bancas` |
| 3 | dos hermanas con su edad en tres momentos (antes, hoy, después) | `edades` |
| 4 | el mismo tanque con dos llaves que lo llenan, hora por hora | `tanque` con `llaves` |
| 5 | la carretera con una combi y sus tramos por hora | `ruta` |
| 6 | el estante de la librería con cuadernos y su precio | `estante` |

---

## 3. Misión de «Juega» (meta que el motor comprueba)

| Idea | Contexto + misión | Controles | `logrado` | Lectura (relación) |
| --- | --- | --- | --- | --- |
| 1 | El tanque tiene 720 L; el lunes se usa una fracción del agua y el martes, una fracción de lo que queda. **Haz que queden 240 litros.** | fracción del lunes y del martes (1/2, 1/3, 1/4) | (1/2, 1/3) o (1/3, 1/2) | «El lunes se usan 360 L y quedan 360; el martes, 1/3 de 360» |
| 2 | Con 3 alumnos por banca, 4 quedan de pie. **Encuentra cuántas bancas hay si, con 4 por banca, sobran 2 bancas vacías.** | bancas (6 a 14) | 12 bancas | «12 bancas: 40 alumnos; de 4 en 4 llenan 10» |
| 3 | Rosa tiene 15 años y su hermana Lucía, 9. **Haz que Lucía tenga la edad que Rosa tiene hoy.** | años que pasan (−9 a 15) | dentro de 6 años | «Rosa 21 y Lucía 15: la diferencia sigue en 6» |
| 4 | La llave A llena el tanque en 6 h. **Elige la llave B para que, juntas, lo llenen en 2 horas.** | horas de B sola (2, 3, 4, 6, 12) y horas que pasan | B de 3 h y el tanque lleno | «En 1 hora: 1/6 + 1/3 = 1/2 del tanque» |
| 5 | Una combi recorre 120 km dos veces, con dos rapideces. **Haz que el viaje rápido llegue 1 hora antes.** | rapidez de cada viaje (30 a 80 km/h) | (30, 40) o (40, 60) | «A 40 km/h, 3 h; a 60 km/h, 2 h: 1 h antes» |
| 6 | Hay S/ 120 para cuadernos. **Busca el precio con el que, si costaran S/ 2 menos, alcanzaría para 5 cuadernos más.** | precio (4, 5, 6, 8, 10, 12) | S/ 8 | «A S/ 8: 15 cuadernos; a S/ 6: 20» |

Cuentas rehechas aparte (`SCRATCH/e10/rm/explora.py`, sin el código de la unidad). Ninguna misión está cumplida al abrir.

---

## 4. La predicción de cada idea

Ninguna pregunta por lo que el juego mostró. Los `datos` traen valores, nunca la regla.

1. «En otro tanque, el lunes se usó 1/3 del agua y el martes, 1/4 de lo que quedaba. Quedaron 150 litros. ¿Cuántos
   litros había al inicio?» → **300** · 360 (RMP200, las dos fracciones del total: 150 ÷ 5/12) · 200 (RMP201, deshace solo
   el martes) · 225 (RMP201, deshace solo el lunes). El juego iba hacia adelante; aquí se va hacia atrás.
2. «En un taller, si se sientan 5 por mesa quedan 3 de pie; si se sientan 6 por mesa, sobra una mesa vacía. ¿Cuántas
   mesas hay?» → **9** · 3 (RMP202, olvida la mesa vacía: 5x + 3 = 6x) · 4 (RMP203, cuenta la mesa vacía como una
   persona) · 48 (RMP204, da las personas y no las mesas).
3. «Hoy Carlos tiene 20 años y le dice a su prima: “Cuando tú tengas la edad que yo tengo, yo tendré 34”. ¿Cuántos años
   tiene hoy la prima?» → **6** · 14 (RMP205, da la diferencia) · 27 (RMP206, el punto medio de 20 y 34) · 17 (RMP206,
   la mitad de 34). El juego lleva a la menor hasta la edad de la mayor; aquí hay que ir al revés.
4. «Una llave llena un tanque en 4 h y otra en 12 h. Abiertas las dos, ¿en cuánto tiempo lo llenan?» → **3 h** · 16 h
   (RMP207, suma los tiempos) · 8 h (RMP208, el promedio) · 4 h (RMP209, juntas no tardan menos que la rápida).
5. «A 50 km/h, una combi llega a su destino 1 hora después que a 75 km/h, por el mismo camino. ¿Qué distancia recorre?»
   → **150 km** · 25 km (RM4 → RMP210, una hora por la diferencia de rapideces) · 62,5 km (RMP211, una hora por la
   rapidez media) · 125 km (RMP211, suma las rapideces).
6. «Con S/ 60 compré lapiceros. Si cada uno costara S/ 1 menos, habría comprado 10 más. ¿Cuántos compré?» → **20** · 30
   (RMP212, los de la compra imaginada) · 10 (RMP213, los que se agregan) · 3 (RMP214, el precio y no la cantidad). La
   raíz negativa (precio −2) se descarta en «Mira».

---

## 5. Tabla de letras y símbolos

| Símbolo | Un solo significado en la unidad | Dónde se dice |
| --- | --- | --- |
| x | la cantidad que se busca; cada ejercicio dice cuál es (los litros del inicio, las bancas, la distancia…) | Lee de la idea 1 |
| R | lo que queda al final (idea 1) | Lee de la idea 1 |
| d | la diferencia de edades: cuántos años le lleva la mayor a la menor | Lee de la idea 3 |
| t | los años que pasan (negativos: hacia atrás) | Lee de la idea 3 |
| a, b | las horas que tardaría cada uno solo | Lee de la idea 4 |
| v | la rapidez; v₁ y v₂ las de dos viajes o dos móviles | Lee de la idea 5 |
| D | la distancia total entre dos puntos | Lee de la idea 5 |
| p | el precio de una unidad | Lee de la idea 6 |
| n | cuántas unidades se compran | Lee de la idea 6 |
| G | el gasto: lo que se paga en total | Lee de la idea 6 |

`letras` con esos significados. «S/» es el sol (no es letra de fórmula). «×» y «÷» en todo texto; la fracción con
`{ frac }` en las ecuaciones y «1/3» en el texto.

---

## 6. Colores (molde §5b, un color fijo por magnitud)

| Token | Magnitud | Por qué |
| --- | --- | --- |
| `f` violeta | x, lo que se busca, y su resultado | lo pedido |
| `o` naranja | el primer dato: R, lo que sobra o falta en un reparto, d, a, v₁, G | el dato del que sale todo |
| `i` turquesa | el factor o el segundo dato: las fracciones, los alumnos por banca, b, v₂, p | el factor |
| `h` carmín | el tiempo que pasa: t (años), las horas que pasan en el juego | no hay ángulos; va con su letra junto al naranja |
| tinta | los números de todos los días, D, n | — |

Sin verde (no puede ir junto al naranja). Naranja y carmín (0,062) solo van juntos con su letra (d y t), como el molde
pide para A⃗ y θ. En las figuras, lo que se pide va con «?» en tinta hasta resolver; el violeta solo aparece al resolver
(prueba de la pieza).

---

## 7. Práctica: qué existe y qué falta por idea

**Qué existe:** `traductor-enunciados` (escena compartida con álgebra, ya con `rehacer` para álgebra), `rm-planteo`
(compras, votos, pistas, torneos; compartida con Máximos y Tablas) y `rm-diofanticas` (compartida con Máximos). Ninguna
separa por idea ni trae `datos`.

**Qué se hace:** generador nuevo `rm-planteo-ideas`, de esta unidad sola, con `TIPOS_POR_IDEA` (seis ideas, tres tipos
cada una), `datos` por línea, distractores con el valor de su error, `casos.json` verificados aparte y papel con
`herramientas/papel-generador.js`. Las tres viejas pasan a «Más mesas del tema» de esta unidad (`rehacer` con la lista
de unidades), sin tocar sus tipos.

| Idea | Tipos | Errores |
| --- | --- | --- |
| 1 | `resto` (dos fracciones, la segunda del resto), `total` (las dos del total), `mas-litros` (fracción y una cantidad fija) | RMP200, RMP201, RMP215 |
| 2 | `bancas` (cuántas bancas), `personas` (cuántas personas), `faltan` (faltan para llenar la última) | RMP202, RMP203, RMP204 |
| 3 | `tendras` (cuando tú tengas mi edad), `tenia` (cuando yo tenía tu edad), `suma` (la suma de edades en otro año) | RMP205, RMP206, RMP216 |
| 4 | `juntos`, `desague` (una llena, otra vacía), `uno-solo` (cuánto tarda el otro) | RMP207, RMP208, RMP209 |
| 5 | `mismo-camino`, `encuentro`, `alcance` | RMP210, RMP211, RM4 |
| 6 | `cantidad`, `precio`, `costara-mas` (si costara más, compraría menos) | RMP212, RMP213, RMP214 |

---

## 8. Datos del mundo y «En el mundo»

Los ejercicios usan precios y distancias redondos y creíbles, con «unos» donde hace falta (la combi a unos 60 km/h, un
cuaderno a unos S/ 5). «En el mundo» (`docs/teoria.md` §4k), un hecho por idea, verificados con búsqueda web el 1 dic
(la sesión no pudo abrir las páginas: `WebFetch` no llega a esos dominios; se leyeron sus fichas y resúmenes):

1. (Auditoría, 1 dic: es una aproximación; el texto dice «más o menos» y el porqué da lo medido, casi 1/10 a 16,5 km.)
   La mitad del aire de la atmósfera está por debajo de unos 5,5 km, y por cada 5,5 km más queda arriba la mitad de lo
   que quedaba: a la altura de un avión (unos 11 km) queda encima un cuarto (NOAA, «Fast Facts»: la mitad de las
   moléculas del aire, en los primeros 18 000 pies; notas de meteorología de la Univ. de Wisconsin). Pregunta: ¿qué parte
   del aire queda encima a 16,5 km?
2. La tabla de Venus del Códice de Dresde: cinco vueltas de Venus de 584 días son 2920 días, lo mismo que ocho años de
   365; por eso Venus vuelve al mismo sitio del cielo en la misma fecha cada ocho años. Pregunta: el ciclo de Metón
   (19 años de 365,25 días, unos 235 meses de la Luna de 29,53 días).
3. El efecto de la edad relativa en el fútbol de menores (Helsen, Van Winckel y Williams, *Journal of Sports Sciences*
   23(6), 2005: en las selecciones juveniles de diez países de Europa hay de más nacidos en enero, febrero y marzo). Los
   meses de ventaja no cambian, pero pesan menos con los años.
4. La ley de Brooks (*The Mythical Man-Month*, 1975): «nueve mujeres no hacen un bebé en un mes»; las rapideces se suman
   solo si la tarea se puede repartir.
5. ~~España bajó en 2011 el límite de las autovías de 120 a 110 km/h~~ (comprobado, pero cambiado en la auditoría del
   1 dic por uno peruano igual de bueno): el Reglamento Nacional de Tránsito (TUO, D. S. 016-2009-MTC), art. 162, pone en
   carretera 100 km/h para autos y 90 km/h para ómnibus; en 360 km, el bus llega 24 minutos después. Pregunta: auto a 100
   y camión a 80 en 200 km.
6. Comprar con un monto fijo cada mes (el «promedio del costo», Benjamin Graham, cap. 5 de la ed. de 1973 de *The
   Intelligent Investor*: el año 1949 no se sostuvo en la auditoría; FINRA): cuando el precio baja, el
   mismo gasto compra más, y el costo medio de cada unidad queda por debajo del promedio de los precios.

Ninguno está en `hechos-usados.txt` ni en `contenido/` (búsqueda de «5,5 km», «Venus», «Metón», «edad relativa»,
«Brooks», «110 km/h», «promedio del costo»).

---

## 9. Riesgos de orden (`requiere`)

- La ecuación cuadrática que se factoriza es de álgebra; aquí solo se usa en la idea 6, con la factorización en Datos.
- Tiempo = distancia ÷ rapidez es de física: va en Datos de cada ejercicio de la idea 5 y en el glosario como «rapidez».
- «Fracción», «razón» y «diferencia» los estrenan otras unidades: aquí se usan sin volver a definirlos.

---

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas por tipo de examen** (fracciones del resto, dos repartos, edades, trabajo, móviles, compras imaginadas),
   con un hilo: escribir de dos maneras lo que no cambia e igualar. Descartado: conservar las cuatro de antes (dos
   repetían álgebra) y una idea de «nombrar la incógnita» (es de álgebra).
2. **Sale `cabezas-y-patas`.** La falsa suposición es la idea 1 de `aritmetica.razonamiento-numerico`, que se rehará
   después; la pregunta 2027-I p. 28 queda allá. Descartado: mantenerla y repetir el tipo en dos cursos.
3. **Ids:** `traducir`, `edades` y `cuadratica` conservan el id con otra Predice; entran `dos-repartos`, `trabajo` y
   `moviles`. Avance: la unidad entra en `REHECHAS_E6` con la marca `prediccionPE` (las tres se vuelven a preguntar) y
   `estudiadaPE` (quien terminó las cuatro de antes conserva «Ya la estudié»).
4. **Móviles se quedan** aunque Física tenga encuentros: el par rm-01 de la prueba del curso es de esta unidad. El ángulo
   es otro: el mismo camino con dos rapideces (llegar antes o después), y el encuentro como suma de distancias.
5. **Mezclas y relojes no entran** (son de Mezclas y aleaciones, y de Cronometría y calendarios).
6. **Práctica nueva `rm-planteo-ideas`** y las tres viejas a «Más mesas del tema» de esta unidad (`rehacer`).
7. **Códigos RMP200 a RMP216** nuevos, todos hipótesis, salvo RM1 (documentado), RM3 (parcial) y RM4 (hipótesis).
8. **Prueba del curso:** dos ítems a la reserva (las formas ya tienen 10 pares): rm-30 (fracción del resto) y rm-31
   (dos llaves), verificados en `catalogo/pruebas/verificar.js`.

---

## 11. Fases 2 a 5 (1 dic): lo que cambió al escribir

Decisiones tomadas al escribir (Gerson revisa después), además de las de §10:

1. **Pieza nueva `rm-enunciado`** (tanque con capas, llaves y marcas de nivel; bancas; cuadro de edades; ruta con la
   combi; estante), con su prueba (`nucleo/kit/piezas/rm-enunciado.test.js`): encuadre con 4 de margen, rótulos que no
   se pisan, alto fijo, `data-prueba`, rótulos del tanque fuera del tanque, violeta solo en lo seguro y nada violeta antes
   de responder. No usa los comunes de `rm-pruebas.js` (prohíben el carmín de la paleta de deducción); usa sus cajas.
2. **Nota de la sesión sobre la idea 1** (1 dic): en «Mira», la cadena del método («Quedan 150 L», «Antes del martes:
   200 L», «Al inicio: 300 L») va marcada en el mismo tanque, con flechas hacia arriba, y «al inicio» en violeta. La idea
   4 usa lo mismo, hora por hora.
3. **Sin laboratorio propio.** Las tres mesas viejas usaban barras y fichas sin objeto; cada idea aporta su juego al
   laboratorio. Descartado: rehacer las mesas con la pieza nueva (se puede hacer después, si Gerson quiere retos).
4. **Glosario:** 16 términos, de 2 a 3 por idea (incógnita, plantear, resto · igualar, sobrar · cuadro de edades,
   diferencia de edades · ritmo, desagüe · rapidez, encuentro, alcance · gasto, compra imaginada, raíz). «Reparto» no se
   define aquí (ya lo define Razonamiento deductivo). Salen los términos viejos que no se usan (valor de prueba, razón,
   ecuación cuadrática, factorizar, dominio, consecutivo, sistema de ecuaciones, independiente, comprobación).
5. **Letra y** en la tabla («una segunda cantidad que se busca»): la frase cruzada de edades necesita dos incógnitas.
6. **Las viejas a «Más mesas del tema»:** `rehacer` con esta unidad en `traductor-enunciados`, `rm-planteo` y
   `rm-diofanticas`; el papel de las dos últimas dice de qué unidad es cada problema (planteo o máximos y mínimos).
7. **Prueba del curso:** rm-30 (propina gastada en dos días, la segunda fracción del resto) y rm-31 (dos albañiles),
   en la reserva; los contextos se cambiaron (tanque y llaves → propina y albañiles) porque repetían el generador.
8. **Pruebas propias** (`planteo-de-ecuaciones.test.js`): un resolvedor que lee el texto del alumno y busca valor por
   valor la única respuesta en 400 semillas de «Ahora tú» y 200 de «Así se resuelve»; las predicciones y las misiones
   resueltas aparte; los colores por letra; lo que no se repite; y el validador con `calidad: 2` simulada (200 semillas).

---

## 12. Auditoría de cierre (1 dic)

Informe y correcciones: `rutinas/auditoria/razonamiento-matematico.planteo-de-ecuaciones.md`; lector en frío:
`rutinas/frio/razonamiento-matematico.planteo-de-ecuaciones.md`. Cambios de criterio (Gerson revisa después): el hecho de
España pasa al Reglamento Nacional de Tránsito; precios por cosa y rapideces de 30 a 100 km/h; cada regla con el caso de
su figura (la de edades con su propio cuadro); la pieza dibuja vacías, de pie, desagüe, vehículos y río. Los códigos
RMP200 a RMP217 quedan todos como hipótesis, con la columna «Respaldo» en `docs/investigacion/codigos-rm-procesos.md`.
