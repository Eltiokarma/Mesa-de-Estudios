# Propuesta de ideas: «Sucesiones y series numéricas» (`aritmetica.sucesiones-y-series`)

Etapa 10 del plan de calidad, rama «Números y operaciones» de Aritmética, la octava unidad, después de «Potenciación y
radicación» (calidad 2) y antes de «Razonamiento numérico» · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta ya se ejecutó (es el guion de la unidad) y él la revisa después. La última
sección no pregunta: dice qué se decidió, por qué y qué se descartó. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador y el encargo delegado con sus 19
lecciones), las decisiones de las etapas 2 a 9, la propuesta de Aritmética de la Etapa 9 como modelo de formato
(`docs/etapa9/propuesta-aritmetica.md`; de la de la Etapa 5, sus títulos), la unidad anterior de la rama terminada
(`potenciacion-y-radicacion.js`, calidad 2: mapa, idea 1 en código, cabecera y cierre) con su auditoría y su lector en
frío, la teoría de antes (`sucesiones-y-series.js`, v0.2.0, entera), su ficha en `catalogo/cursos/aritmetica.json`, sus
plantillas (`sucesiones`, escena con motor; `numeros-sucesiones` y `estadistica-datos`, generadores), la investigación
previa (`docs/investigacion/etapa10/aritmetica.sucesiones-y-series.md`, ChatGPT, por secciones), los errores de
`docs/investigacion/encargo-3/B-errores-aritmetica.md` (BR22) y la «Actualización 1 dic 2026» de
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md` (AL34, RM2), `docs/temario-completo.md` §18, la prueba
del curso (ari-13 y ari-14 son de esta unidad, en las formas) y `docs/datos/admision-unmsm.csv`; y las vecinas:
`razonamiento-matematico.razonamiento-inductivo` (calidad 2: sus Predice, para no repetir), `algebra.sucesiones-y-series`
(que pide esta unidad) y `aritmetica.razonamiento-numerico`.

## Qué se pregunta en los exámenes

El catálogo pone la unidad en la semana 12 de la UNI y en el tema 15 de San Marcos. En el CSV hay **14 preguntas de San
Marcos** clasificadas en esta unidad (2019-II a 2026-II):

| Periodo (pregunta) | Qué piden | Dónde queda |
| --- | --- | --- |
| 2019-II (36) | Reparto que crece en PA y agota un total: cuántos reciben | idea 2 (examen) |
| 2021 (32) | Cobros que suben lo mismo por piso, con un término conocido; suma total (trampa: tomar el término conocido como primero) | ideas 1 y 2 |
| 2023-I (33) | Pérdidas que bajan en PA: primer día con ganancia (trampa: el día de pérdida cero) | idea 1 (examen) |
| 2025-II (33) | PA con datos de extremos: la diferencia (trampa: dividir entre los términos y no entre los saltos) | idea 1 |
| 2026-I (32) | Sumatoria de una expresión con k² y k: sumas notables | idea 3 (examen) |
| 2024-I (33), 2024-II (32), 2026-II (31) | Sucesión de segundo orden: término general y suma acumulada | idea 4 |
| 2020-I (38) | Población que se duplica cada cierto tiempo (trampa: un periodo de más o de menos) | idea 5 |
| 2022 (32) | Sucesión 2ⁿ − 1 (trampa: olvidar restar uno) | idea 5 (suma de una PG) |
| 2024-I (31) | PA y PG combinadas | idea 5 (ejemplo de nivel 3) |
| 2022 (31), 2024-I (31 área A), 2025-I (32) | Sucesiones intercaladas, de fracciones y términos comunes de dos PA | práctica `numeros-sucesiones` (se queda) |

La UNI (semana 12) pide progresiones, sumas notables, orden superior y series geométricas. El banco Cuzcano tiene unas
211 fichas: serie aritmética (26), progresión aritmética (24), sumas notables (23), orden superior (22) y serie
geométrica (18). Son de academia: dicen qué se pregunta, no se copian.

**La investigación previa (ChatGPT) propone seis ideas; tomo su columna vertebral y descarto dos.** Sus ideas 2 a 4 y 6
(aumentos iguales, factor repetido, término y acumulado, infinitos términos) son el temario de esta unidad y están aquí.
Su idea 1 («una lista corta no fija la regla» y la periodicidad) ya la enseña Razonamiento inductivo con calidad 2 (sus
ideas «Tres casos no prueban» y «Lo que se repite»); repetirla rompería el orden del árbol. Su idea 5 (telescópicas) es
de Álgebra: `algebra.sucesiones-y-series` tiene la idea «Lo de en medio se cancela» y pide esta unidad. De ella me quedo
con el truco de la copia multiplicada de la PG (lo uso en la idea 5). De la investigación tomo además: contar saltos y no
términos (PAS), la suma por dos copias (PAR), las segundas diferencias con la fórmula a₁ + (n − 1)d + δ(n − 1)(n − 2)/2
(su notación δ), la convergencia como sumas parciales que se acercan a un solo número, y los errores documentados de
Bagni (2005) con la serie 1 − 1 + 1 − … (AGR, PROI), que van en la Predice de la idea 6. Descarto: índices desde 0,
recurrencias de dos términos, tolerancias ε y errores Rₙ (de Álgebra), las monedas del BCRP (no dan una sucesión) y la
Línea 1 del Metro (dato bueno, pero es conteo de tramos y ya está en Razonamiento matemático).

## 0. Diagnóstico de la teoría de antes contra el contrato

`sucesiones-y-series.js` (v0.2.0, `estado: 'completa'`, sin `calidad: 2`) tenía 5 ideas (`progresion-aritmetica`,
`suma-rectangulo`, `progresion-geometrica`, `diferencias`, `suma-infinita`) y cinco mesas, una 3D.

1. **Punto 1: ninguna primera pantalla tenía un objeto.** Fichas en escalera, tiras, una tabla y una tira con hueco. La
   alcancía y el aviso del colegio solo estaban escritos.
2. **Puntos 2, 3 y 12: sin `mision`, `leyenda`, `aprendizaje`, `actividad` ni `pregunta`**; consignas que describen
   controles («Elige con cuántas fichas empieza…»).
3. **El juego regalaba la regla**: la lectura de la idea 1 era la fórmula aₙ = a₁ + (n − 1) · d con números; la de la idea 2,
   n · (n + 1) ÷ 2; la tira de la idea 5 llevaba el rótulo «límite 2», que es la respuesta de su Predice.
4. **Punto 13: ningún ejercicio traía `datos`**, no había ejemplos resueltos (0 de 75) y el glosario tenía 10 términos sin
   `simple` y casi todos con un solo ejemplo.
5. **Predice de la idea 4** («1, 2, 4, 8: ¿qué sigue? Depende de la regla») repite la idea 2 de Razonamiento inductivo.
6. **Colores**: n en carmín, la suma en verde junto al naranja de a₁ (0,010 en protanopía); la escalera turquesa y la
   naranja como dos magnitudes distintas.
7. **Notación**: «·» para multiplicar (la rama usa ×); r para la razón (se queda) pero también t para el término en la idea
   4 (tₙ = an² + bn + c, con a, b y c que chocan con a₁ y con las letras de las alternativas).
8. **«Así se resuelve» igual a «Ahora tú»** (los mismos tipos, con la semilla + 900) y un solo tipo en varias ideas.
9. **Faltaban**: las sumas notables como idea (estaban en un paso de Mira, «se comprueban»), la suma de una sucesión de
   segundo orden (tres preguntas de San Marcos), la suma de una PG con su porqué, «En el mundo».
10. **Práctica**: la escena `sucesiones` (borrador, sin datos en su papel) y `estadistica-datos`, que no tiene ningún tipo
    de esta unidad (con la marca, sus diez problemas de papel fallarían por `unidades` y `datos`).

---

## 1. Las ideas, en orden

Son **seis**. Cinco conservan su `id` con otra Predice y una es nueva (`sumas-notables`). El orden pasa de «aditivo»
(ideas 1 a 4) a «multiplicativo» (5 y 6): la PG queda junto a la suma infinita, que la necesita, y las sumas notables
antes del orden superior, cuya suma las usa. El avance se migra (bloque en `REHECHAS_E6` de `nucleo/avance.js`,
decisión 8). No hace falta `septimaIdea`.

| # | `id` | Título (≤ 6 palabras) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `progresion-aritmetica` | El término de lugar n | En una progresión aritmética, del lugar 1 al n hay n − 1 saltos de d: aₙ = a₁ + (n − 1)d, y al revés n = (aₙ − a₁)/d + 1. |
| 2 | `suma-rectangulo` | Sumar una progresión aritmética | La gradería y su copia girada forman un bloque de n filas de a₁ + aₙ: la suma es la mitad, Sₙ = (a₁ + aₙ)n/2. |
| 3 | `sumas-notables` | Sumas notables y el signo Σ | Σ dice qué se suma; los números, los impares, los cuadrados y los cubos seguidos tienen fórmula, y una suma se separa en partes. |
| 4 | `diferencias` | Diferencias que se vuelven constantes | Si las segundas diferencias valen siempre δ: aₙ = a₁ + (n − 1)d + δ(n − 1)(n − 2)/2, y la suma tiene una fórmula del mismo tipo. |
| 5 | `progresion-geometrica` | Cada término multiplica por r | En una progresión geométrica aₙ = a₁rⁿ⁻¹ (n − 1 factores r), y restando la copia por r sale Sₙ = a₁(rⁿ − 1)/(r − 1). |
| 6 | `suma-infinita` | Sumar sin fin sin pasarse | Una suma sin fin vale algo si sus sumas parciales se acercan a un solo número; la geométrica con \|r\| < 1 se acerca a a₁/(1 − r). |

`pregunta` (Resumen): 1 «¿Cómo hallar un término lejano sin escribir todos los anteriores?» · 2 «¿Cuántos asientos
tiene toda la gradería?» · 3 «¿Cómo sumar muchos cuadrados sin sumarlos uno por uno?» · 4 «¿Cómo seguir una lista cuyos
aumentos crecen siempre lo mismo?» · 5 «¿Qué pasa cuando cada término multiplica al anterior por el mismo número?» ·
6 «¿Puede una suma sin fin dar un número?».

`requiere` (catálogo): se queda «Las cuatro operaciones» (de allí vienen las sumatorias); la rama ya pone antes
Potenciación (exponentes) y Números racionales (fracciones de la idea 6).

## 2. Objeto de la primera pantalla

| Idea | Objeto | Pieza |
| --- | --- | --- |
| 1 | La **gradería del coliseo del colegio**, de frente: cada fila tiene d asientos más que la de adelante | `arit-sucesion` (nueva, dibujo de prueba), objeto `graderia` |
| 2 | La misma gradería y su **copia girada**, que juntas forman un bloque de filas iguales | `arit-sucesion`, `graderia` con `copia` |
| 3 | La **pirámide de cubitos de chocolate de doña Juana** (hilo de la rama): pisos de 1 × 1, 2 × 2, 3 × 3… | `ari-cubitos-3d` (ya existe; la mesa 3D vieja pasa a esta idea) |
| 4 | La **alcancía de Rosa**: una pila de monedas por día, con los aumentos escritos entre pila y pila | `arit-sucesion`, objeto `pilas`, y `arit-tabla` |
| 5 | La **cadena de avisos del colegio**: la directora avisa a unos, cada uno a otros tantos… niveles de personas | `arit-sucesion`, objeto `cadena` |
| 6 | Una **tira de chocolate** que se parte en trozos cada vez más chicos, con lo que falta punteado | `arit-sucesion`, objeto `barra` |

`arit-sucesion` es una pieza nueva y propia de esta unidad (no toco `arit-fichas` ni `arit-tiras`, que usan otras): un
lienzo de 320 con cuatro objetos, cada uno a una sola escala, con prueba numérica de encuadre (4 de margen) y de rótulos
que no se pisan.

## 3. Misión de «Juega» (meta que el motor comprueba; una sola manera en la grilla)

| Idea | Contexto + misión | Controles | `logrado` | Lectura en vivo |
| --- | --- | --- | --- | --- |
| 1 | «En el coliseo, cada fila tiene la misma cantidad de asientos más que la de adelante.» **Arma una gradería de 8 filas cuya última fila tenga 30 asientos.** | fila 1 (2–8), aumento d (1–4), filas (2–8) | a₁ = 2, d = 4, n = 8 | «Fila 5: 4 + 4 × 2 = 12 asientos (4 aumentos)» |
| 2 | «Para contar todos los asientos, se pone una copia girada al lado.» **Pon la copia y arma un bloque de 6 filas de 20 asientos.** | fila 1, d, filas (2–7), copia | a₁ = 5, d = 2, n = 6, con copia | «S₄ = 3 + 5 + 7 + 9 = 24» / «Bloque: 4 × 12 = 48; la gradería, 24» |
| 3 | «Doña Juana apila cubitos en pisos cuadrados.» **Arma la pirámide más baja que tenga más de 50 cubitos.** | pisos (1–7) | n = 5 | «5 pisos: 1 + 4 + 9 + 16 + 25 = 55 cubitos» |
| 4 | «Rosa pone cada día unas monedas más que el aumento anterior.» **Haz que los aumentos crezcan de 2 en 2 y que el día 6 junte 28 monedas.** | día 1 (1–5), primer aumento d (0–4), crecimiento δ (0–3) | 3, 1, 2 | «Aumentos 1, 3, 5, 7, 9: crecen de 2 en 2» |
| 5 | «En la cadena de avisos, cada persona avisa a la misma cantidad.» **Haz que el último nivel tenga 54 personas.** | empiezan (1–2), r (2–3), niveles (1–4) | 2, 3, 4 | «Nivel 4: 2 × 3³ = 54; en total, 80» |
| 6 | «Rosa parte la tira: cada trozo es una parte fija del anterior.» **Con razón 1/3, come la menor cantidad de trozos para que falte menos de 0,01.** | razón (1/2, 1/3, 2/3), trozos (1–8) | 1/3 y 5 trozos | «Comidos 1,4938; faltan 0,0062 para 1,5» |

Ningún `bien` dice la respuesta de su predicción, y ningún juego llega a ella: el 1 va hacia adelante (la predicción es al
revés: cuántas filas); el 2 da n (la predicción pide contarlas); el 3 llega a 7 pisos (la predicción es con 10); el 4
llega al día 6 (la predicción es el día 10); el 5 llega a 4 niveles (la predicción suma 5); el 6 solo tiene razones
positivas (la predicción es con −1).

## 4. La predicción de cada idea

La app baraja las opciones. `datos` lleva solo valores, nunca la fórmula.

| Idea | Pregunta | Datos | Correcta | Distractores (código) |
| --- | --- | --- | --- | --- |
| 1 | Una gradería tiene 12 asientos en la fila 1, cada fila 3 más que la de adelante, y la última 57. ¿Cuántas filas tiene? | a₁ = 12; d = 3; última fila: 57 | 16 filas | 15, cuenta los aumentos (AT-NMENOS1; RMP1 «puntos e intervalos») · 19, 57 ÷ 3 (AT-DIVIDE) · 46, cada fila «uno más» (AL34, documentado: 20 de 42) |
| 2 | Otra gradería: 3 asientos en la fila 1, 4 más en cada fila, 39 en la última. ¿Cuántos asientos tiene en total? | a₁ = 3; d = 4; última: 39 | 210 | 420, sin la mitad (RMP193) · 189, con 9 filas (AT-NMENOS1) · 390, todas como la última (AT-SUMA) |
| 3 | Doña Juana quiere una pirámide de 10 pisos. ¿Cuántos cubitos necesita? | el piso k tiene k × k; con 5 pisos, 55 | 385 | 110, el doble de 5 pisos (RM2, parcial) · 1 000, el cubo entero (AT-CUBO) · 3 025, el cuadrado de 1 + … + 10 (AT-CUADRADO-SUMA) |
| 4 | Rosa puso 2, 5, 10, 17 y 26 monedas los días 1 a 5, y sigue igual. ¿Cuántas pone el día 10? | días 1 a 5: 2, 5, 10, 17, 26 | 101 | 71, repite el último aumento (AT-LINEAL; trampa del CSV, 2025-I y 2026-I: «suponer crecimiento lineal») · 52, el doble del día 5 (RM2) · 29, una PA con el primer aumento (AT-PRIMER-AUMENTO) |
| 5 | Una cadena empieza con 1 persona, cada una avisa a 3, y tiene 5 niveles. ¿Cuántas personas hay en total? | 3⁴ = 81; 3⁵ = 243 | 121 | 242, 3⁵ − 1 sin dividir (AT-SIN-DIVIDIR) · 81, solo el último nivel (AT-ULTIMO) · 15, 3 × 5 (E-MUL, documentado) |
| 6 | Ahora se suma 1 − 1 + 1 − 1 + … sin fin. ¿A qué valor se acercan sus sumas parciales? | sumas parciales: 1; 0; 1; … | A ninguno: saltan entre 1 y 0 | A 0, cancelando de a dos (AGR, Bagni 2005) · A 1/2, el promedio (PROI, Bagni 2005) · A 1, el primer término (AT-PRIMERO) |

---

## 5. Lo que tiene que decir cada regla y adónde llega «Ahora tú»

| Idea | La regla dice | «Ahora tú» (tipos; el último, de examen) | «Así se resuelve» |
| --- | --- | --- | --- |
| 1 | aₙ = a₁ + (n − 1)d; n = (aₙ − a₁)/d + 1; desde otro término aₙ = aₘ + (n − m)d; d negativa: bajan | término de lugar k · cuántos términos · d y un término desde dos términos lejanos (San Marcos 2025-II) · primer término negativo (2023-I) · términos de tres cifras (examen) | d desde dos términos y otro término |
| 2 | Sₙ = (a₁ + aₙ)n/2; si falta aₙ, se calcula; 1 + 2 + … + n = n(n + 1)/2 | suma de una lista hasta su último · los n primeros con a₁ y d · 1 + … + N · un tramo del lugar m al n (2021) · cuántos reciben un reparto que agota un total (examen, 2019-II) | suma de un tramo |
| 3 | Σ; números n(n + 1)/2, pares n(n + 1), impares n², cuadrados n(n + 1)(2n + 1)/6, cubos [n(n + 1)/2]²; se separa y el factor sale | impares · cuadrados · cubos · Σ(ak + b) · Σ(ak² + bk) (examen, San Marcos 2026-I) | una suma de cuadrados que no empieza en 1 |
| 4 | δ constante: aₙ = a₁ + (n − 1)d + δ(n − 1)(n − 2)/2; Sₙ = na₁ + dn(n − 1)/2 + δn(n − 1)(n − 2)/6 | el que sigue · el de lugar n · la suma de los n primeros (2024-I, 2026-II) · el lugar de un término dado · la suma acumulada (examen) | el término de lugar n |
| 5 | aₙ = a₁rⁿ⁻¹; Sₙ = a₁(rⁿ − 1)/(r − 1); r desde dos términos; r = 1 aparte | término de lugar n · r desde dos términos · suma de n términos · periodos de duplicación (2020-I) · 2ⁿ − 1 y la suma que pasa un total (examen, 2022) | r y un término desde dos términos |
| 6 | Hay suma solo si las sumas parciales se acercan a un número; con \|r\| < 1, S = a₁/(1 − r); con \|r\| ≥ 1, no; términos que bajan no bastan | S con a₁ y r · cuál tiene suma · a₁ o r desde S · un decimal periódico como suma · la pelota que rebota (examen) | S de una lista con r fraccionaria |

---

## 6. Tabla de letras y símbolos (`def.letras`)

| Símbolo | Un solo significado en la unidad | Aviso |
| --- | --- | --- |
| aₙ, a₁, aₘ | el término de lugar n (1, m) | a sola no se usa |
| n | el lugar de un término, o cuántos términos hay | |
| m | el lugar de otro término conocido | |
| k | el lugar que recorre una sumatoria, de 1 hasta n | solo bajo Σ |
| d | la diferencia común: lo que se suma de un término al siguiente (en la idea 4, el primer aumento, a₂ − a₁) | |
| δ | la segunda diferencia: cuánto crece cada aumento | (delta minúscula) |
| r | la razón: el número por el que se multiplica | aviso en Lee: no es un residuo |
| Sₙ, S | la suma de los n primeros términos; la de una suma sin fin | S/ es la moneda: va siempre con «/» |
| Σ | sigma: «sumar desde k = 1 hasta n» | |
| \|r\| | r sin su signo | idea 6 |

× para multiplicar con números (la rama), y letras pegadas en las fórmulas: (n − 1)d, a₁rⁿ⁻¹. Nunca «·».

## 7. Mapa de colores por magnitud (§5b)

En `def.colores`, con una prueba que falla si una ficha cambia de color:
- **naranja (c-o), «término»**: a₁, aₙ, aₘ y los valores de los términos (los asientos de una fila, las personas de un
  nivel, las monedas de un día, un trozo);
- **turquesa (c-i), «paso»**: d, r y δ, y las diferencias de la tabla (lo que se repite de un término al siguiente);
- **carmín (c-h), «lugar»**: n, m y k, el lugar o cuántos términos (naranja–carmín es el par más débil, 0,062: siempre
  con su letra);
- **violeta (c-f), «suma»**: Sₙ y S, lo que la unidad busca casi siempre;
- **tinta**: la copia girada (contorno, sin relleno), lo que falta (punteado), los números que se operan.
- **Nada en verde** (la teoría de antes ponía la suma en verde junto al naranja).

## 8. Práctica: qué existía y qué se hace

| Plantilla | Antes | Ahora |
| --- | --- | --- |
| `sucesiones-series` | — | **nueva**, una por idea (`TIPOS_POR_IDEA`), 30 tipos, casos verificados aparte, papel con Datos |
| `sucesiones` (escena) | borrador, papel sin Datos | a «Más mesas del tema» con `"rehacer"` para esta unidad (lección 18) |
| `numeros-sucesiones` | seis tipos de San Marcos para esta unidad | se queda: intercaladas, PA y PG, fracciones, comunes, sumatoria, primos en PA |
| `estadistica-datos` | listada en la unidad sin ningún tipo suyo | sale de la unidad (es de Estadística) |

Prueba del curso: ari-13 y ari-14 (formas) se quedan; dos ítems nuevos a la reserva (ari-41, suma de una PG con
2ⁿ − 1; ari-42, término de una sucesión de segundo orden).

## 9. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | Cada talla europea de zapato es 2/3 cm más larga: el punto de París | sistema de tallas francés (punto de París = 2/3 cm) |
| 2 | Ordenar el doble de datos con el método de selección cuesta unas cuatro veces más | Knuth, TAOCP vol. 3, §5.2.3 |
| 3 | La pila de naranjas del mercado es la más apretada posible (Kepler 1611, Hales 1998, revisión formal 2014) | Hales y otros, *Forum of Mathematics, Pi* (2017) |
| 4 | La Máquina Diferencial n.º 2 de Babbage hacía tablas solo sumando (Museo de Ciencias de Londres, 1991) | Science Museum Group |
| 5 | Cada color de la pantalla va de 0 a 255 porque 1 + 2 + … + 128 = 2⁸ − 1 | sRGB de 8 bits; HDR10 de 10 bits (ITU-R BT.2100) |
| 6 | El copo de Koch tiene borde sin fin y un área con tope: el área agregada es geométrica de razón 4/9 | von Koch (1904) |

Los seis se buscaron en `contenido/` y en la lista de hechos usados de la etapa: ninguno se repite (la hoja A4 ya estaba
en Proporcionalidad, el 0,999… en Racionales, el piano en Números primos, el medicamento en División de polinomios; por
eso no van). Las graderías, la alcancía, la cadena de avisos y la tira son valores de problema, sin fuente.

**Verificación en el cierre (auditoría, 1 dic).** Los hechos 2, 3, 5 y 6 salieron de memoria y se comprobaron en la web
con fuente primaria: Kepler y Hales se sostienen (densidad π/√18 ≈ 0,7405 en Hales, arXiv math/9811071, 1998; el proyecto
Flyspeck terminó el 10 de agosto de 2014); la selección hace n(n − 1)/2 comparaciones (Knuth, vol. 3, §5.2.3, pp.
138–141); HDR10 es de 10 bits, pero lo definió la Consumer Technology Association (HDR10 Media Profile, 2015), no la UHD
Alliance, y la pregunta pasa a «el número más alto que cabe en 10 bits»; el artículo de von Koch de 1904 arma la curva
sobre un segmento, y el copo cerrado no aparece en sus artículos (arXiv 2308.15093): el texto ya no dice que él dibujó
el triángulo. El título del hecho 2 pasa a «Ordenar por selección es sumar una progresión» (el de antes respondía la
pregunta). Detalle en `rutinas/auditoria/aritmetica.sucesiones-y-series.md`.

## 10. Riesgos de orden con otras unidades (`requiere`)

- **Razonamiento inductivo** (RM, calidad 2) ya enseña «tres casos no prueban» y la periodicidad: aquí cada lista declara
  su regla («cada fila tiene 3 más», «las segundas diferencias valen siempre 2») y no se pregunta qué regla sigue.
- **Álgebra · Sucesiones y series** pide esta unidad y se queda con recurrencias, límites de sucesiones y telescópicas.
- La idea 6 usa fracciones y decimales periódicos (Números racionales, antes en la rama) y «valor absoluto» como palabra
  nueva, solo para |r| < 1.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con `sumas-notables` nueva y la PG movida al quinto lugar.** Motivo: las sumas notables eran un paso de
   Mira «que se comprueba» y San Marcos las pregunta (2026-I); la suma de segundo orden las necesita. Descartado: dejar
   las cinco de antes (sin sumas notables ni suma de orden superior).
2. **La investigación de ChatGPT: entran cuatro de sus seis ideas.** Su idea 1 es de Razonamiento inductivo y su idea 5
   (telescópicas) es de Álgebra. Descartado: seguirla entera (repetiría dos ideas de otras unidades).
3. **Segundo orden sin coeficientes a, b, c**: aₙ = a₁ + (n − 1)d + δ(n − 1)(n − 2)/2 y la suma con /2 y /6 (la de la
   academia, con combinaciones, escrita sin ellas). Motivo: a, b, c chocaban con a₁ y con las letras A–E de las
   alternativas, y la fórmula muestra que es la PA más un tramo. Descartado: tₙ = an² + bn + c.
4. **Predice de la idea 6 con 1 − 1 + 1 − …** (errores documentados de Bagni, 2005) y no «¿a qué se acerca
   1 + 1/2 + …?», que el juego mostraba. Descartado: la de antes.
5. **Pieza nueva `arit-sucesion`** (gradería, pilas de monedas, cadena de avisos y tira de chocolate, dibujos de prueba).
   Descartado: estirar `arit-fichas` y `arit-tiras`, que usan otras ocho unidades.
6. **`estadistica-datos` sale de la unidad** y la escena `sucesiones` pasa a «Más mesas del tema»; `numeros-sucesiones`
   se queda (sus seis tipos son preguntas de San Marcos de esta unidad).
7. **n en carmín** (lugar), aunque carmín es el color de los ángulos: la unidad no tiene ángulos y n necesita su color.
   Descartado: n en tinta (se perdía en las fórmulas).
8. **Avance**: cinco ids con otra Predice y una idea nueva → bloque en `REHECHAS_E6` (prediccionSS, estudiadaSS).

## 12. Fases 2 a 5 (1 dic): lo que se hizo

- **Teoría** (`contenido/teoria/aritmetica/sucesiones-y-series.js`, v0.3.0, sin `calidad: 2`): seis ideas con Lee,
  Juega con misión, Predice, Mira, La regla (cada fórmula en su línea; la regla de las ideas 1, 4, 5 y 6 con dibujo
  propio), En el mundo, Así se resuelve y Ahora tú (cinco tipos por idea, el último de examen), 15 ejemplos por idea
  (letras de la correcta: 6 de cada una en los 30 de nivel 3), 15 términos de glosario con `simple` y 3 ejemplos, `letras`
  y `colores`. Laboratorio: cinco mesas con sus ids de siempre (la gradería, las escaleras de a a z, la pirámide, la
  cadena y la tira); la idea 4 aporta su juego.
- **Pieza** `nucleo/kit/piezas/arit-sucesion.js` (gradería, pilas, cadena, tira) con su prueba numérica de encuadre y
  rótulos sobre todas las figuras de la unidad y los juegos en toda su grilla.
- **Prueba propia** (`sucesiones-y-series.test.js`): colores por magnitud, misiones únicas, Predice y nivel 3 rehechos
  recorriendo la sucesión, «Ahora tú» en 400 semillas rehecho desde el texto, validador con `calidad: 2` simulada en 400
  semillas sin ningún problema.
- **Práctica** `plantillas/sucesiones-series` (18 tipos, 3 por idea, casos verificados con un script de Python aparte,
  papel con Datos). `estadistica-datos` sale de la unidad; la escena `sucesiones` va a «Más mesas del tema»
  (`"rehacer"`). Las reglas del papel con la marca simulada no listan nada.
- **Prueba del curso**: ari-41 (suma de una PG) y ari-42 (término de segundo orden) a la reserva, con su verificador.
- **Avance**: bloque en `REHECHAS_E6` (prediccionSS, estudiadaSS) con su prueba; la prueba vieja de la mudanza de las
  sumatorias marca esa migración como ya corrida.
- **Decidido de paso**: la Mira de la idea 6 compara las dos filas de sumas parciales en una tabla (r = −1 y r = 1/2),
  no en la tira; el título de la idea 1 es «El término de lugar n» (el de antes, «Cada fila agrega lo mismo», describía
  el juego viejo).
