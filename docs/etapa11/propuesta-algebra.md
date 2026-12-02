# Propuesta de ideas: «Inecuaciones» (`algebra.inecuaciones`)

Etapa 11 del plan de calidad, rama «Ecuaciones e inecuaciones» de Álgebra (después de «Ecuaciones de primer y segundo
grado», calidad 2; la siguen «Valor absoluto y radicales», «Sistemas» y «Programación lineal») · método delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)». No encontré ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada), `docs/teoria.md` (4e, 4f, 4h, 4i, 4j, 4k y §5), la unidad
anterior de la rama (`algebra.ecuaciones-lineales-y-cuadraticas`: su propuesta `docs/etapa10/propuesta-algebra.md`, su
mapa, la idea 1 en código, el cierre y su prueba propia, su auditoría y el informe del lector en frío), la unidad actual
entera (`contenido/teoria/algebra/inecuaciones.js`, v0.2.0, cuatro ideas), su ficha del catálogo, sus dos plantillas
(`grafica-perillas`, `inecuaciones-planteo`), la investigación de ChatGPT (`docs/investigacion/etapa11/algebra.inecuaciones.md`,
por verificar), los errores documentados (`docs/investigacion/encargo-3/B-errores-algebra.md`, fichas BA06 y BA07, y
`docs/investigacion/algebra-funciones-ideas-erroneas.md`, AL19 a AL21 y la actualización del 1 dic), las 21 preguntas de
San Marcos de `docs/datos/admision-unmsm.csv` y el ítem alg-05 de `catalogo/pruebas/algebra.json`. Vecinas: el mapa de
`algebra.numeros-reales` (enseña el orden y los intervalos; no está rehecha) y el de `algebra.valor-absoluto-y-radicales`.

## Qué se pregunta en los exámenes

`docs/datos/admision-unmsm.csv` tiene **21 preguntas de San Marcos** (2019-I a 2027-I) en esta unidad:

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Sistema de inecuaciones de planteo, con enteros (ventas, visitantes, dos cantidades) | 6 | 2 |
| Inecuación lineal de planteo (sueldo fijo más comisión, edades, tarifa con primera hora fija) | 5 | 1 y 2 |
| Cuadrática de planteo o con extremos del conjunto solución | 4 | 3 |
| Cuadrática por puntos críticos (contar o sumar enteros) | 2 | 3 |
| Trinomio positivo para todo x (discriminante negativo) | 2 | 3 |
| Polinomial y fraccionaria por puntos críticos (contar enteros; perder la solución aislada) | 2 | 4 y 5 |

Las trampas que anota la tabla: redondear hacia abajo el cociente en vez de tomar el entero siguiente, tomar el extremo
excluido de una desigualdad estricta, incluir los extremos de un intervalo abierto, perder la solución aislada donde el
numerador se anula. La UNI pide además parámetros para que una racional se cumpla para todo real (2015-1, según la
investigación). La prueba del curso tiene alg-05 (−3x + 2 > 14), de la escena vieja `grafica-perillas`.

## 0. Diagnóstico de la teoría actual contra el contrato

`inecuaciones.js` (v0.2.0, sin `calidad: 2`) tiene cuatro ideas (`lineales`, `cuadraticas`, `puntos-criticos`,
`fraccionarias`) y tres mesas con retos.
1. **Punto 1:** ninguna idea tiene objeto; las cuatro juegan con la recta o los ejes.
2. **Regla 3 (jugar, después predecir):** el juego de la idea 1 deja poner a negativo y la lectura dice «x ≥ −3»: el
   juego enseña la regla antes de la predicción. El de la idea 2 pinta la solución entre las raíces antes de predecir
   x² < 9.
3. **Puntos 2, 3, 12 y 13:** sin misión, leyenda, aprendizaje, actividad, pregunta, datos ni ejemplos (0 de 60); glosario
   sin `simple` y con un ejemplo o ninguno.
4. **Notación:** intervalos con «(a, b)», cuando el curso (Funciones, Trigonometría, `inecuaciones-planteo`) y San
   Marcos usan ⟨a; b⟩; dos distractores de la idea 2 eran el mismo conjunto («x < 3» y «(−∞, 3)»).
5. **§5b:** tramos positivos turquesa y negativos carmín, solución verde junto al naranja.
6. **Orden y examen:** no hay sistemas de inecuaciones ni enteros, que son 6 de 21 preguntas de San Marcos, ni el
   trinomio positivo para todo x; «Ahora tú» no llega a examen.

## 1. Las ideas, en orden

**Cinco ideas.** Las cuatro de hoy conservan su `id`; entra `sistemas` en el segundo lugar.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `lineales` | Inecuación lineal | La cumplen muchos números; sumar, restar o dividir entre un positivo conserva las soluciones; entre un negativo, el sentido se invierte. |
| 2 | `sistemas` (nueva) | Dos condiciones a la vez | Un sistema se cumple en la parte común de las soluciones; con enteros se cuentan los de esa parte, mirando cada borde. |
| 3 | `cuadraticas` | Inecuación cuadrática | Con a > 0, ax² + bx + c es negativa entre sus raíces y positiva fuera; con Δ < 0 tiene siempre el signo de a. |
| 4 | `puntos-criticos` | Puntos críticos | Los ceros de los factores parten la recta en tramos de signo fijo; el signo cambia en una raíz de exponente impar, no en una de exponente par. |
| 5 | `fraccionarias` | Inecuación fraccionaria | Los ceros de arriba y de abajo parten la recta; los de arriba entran con ≤ o ≥, los de abajo nunca. |

## 2. Objeto de la primera pantalla (pieza nueva `alg-limites`, de prueba)

| Idea | Objeto (Lee, tarjeta 1) | Juego |
| --- | --- | --- |
| 1 | El ascensor con su placa «carga máxima 600 kg» | La recta: probar números en 2x + 3 ≤ 11 |
| 2 | La regla de estatura de un juego mecánico (por lo menos 120 cm, a lo más 190 cm) | La recta con dos filas, A y B |
| 3 | La pelota lanzada junto a una pared con una marca a 15 m | Los ejes: altura h = 20t − 5t² contra la marca |
| 4 | La caja de cartón que sale de cortar las esquinas de una lámina de 10 por 8 | La recta: el signo de (x + 2)(x − 1)(x − 3) |
| 5 | El recibo de la imprenta: preparación más costo por volante | La recta: los tramos de (x − p)/(x − q) |

## 3. Misión de «Juega»

1. Halla el mayor número que cumple 2x + 3 ≤ 11 (x = 4).
2. Halla el mayor número que cumple A y B a la vez (x = 7).
3. Halla el instante en que la pelota vuelve a bajar hasta la marca (t = 3 s).
4. Lleva t a un tramo, a la derecha de 1, donde el producto sea negativo.
5. Haz que la fracción sea negativa justo entre −2 y 3.

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código, respaldo) |
| --- | --- | --- | --- |
| 1 | −2x > 8: ¿qué valores cumplen? | x < −4 | x > −4 (AL20, hipótesis), x > 4 y x < 4 (TAL-SIGNO-DIV, hipótesis) |
| 2 (nueva) | ¿Cuántos enteros cumplen a la vez 2x + 3 > 7 y 3x − 1 ≤ 17? | 4 | 5 y 3 (TAL-BORDE), infinitos (TAL-UNA-CONDICION; ChatGPT cita a Moreno, Socas y Hernández 2017, sin verificar: hipótesis) |
| 3 | x² < 9 | ⟨−3; 3⟩ | x < 3 (AL19, parcial: Blanco y Garrote 2007, BA06), exterior (TAL-EXTERIOR), {−3; 3} (AL19: un valor suelto, BA06) |
| 4 | Signos de (x + 2)(x − 1)²(x − 3) en ⟨−2; 1⟩ y ⟨1; 3⟩ | − y − | alternar (TAL-ALTERNA), el cuadrado lo vuelve todo + (TAL-CUADRADO-POS) |
| 5 | (x − 1)/(x + 2) ≥ 0 | ⟨−∞; −2⟩ ∪ [1; +∞⟩ | con −2 (TAL-DENOMINADOR), [1; +∞⟩ (AL21, parcial: Tsamir y Almog 2001), ⟨−2; 1] (TAL-SIGNO) |

Las Predice 1, 4 y 5 conservan pregunta, correcta e ids de opción (cambia la escritura de los intervalos). La 3 conserva
pregunta, correcta e ids, pero el distractor `pm` pasó de «(−∞, 3)», que era el mismo conjunto que «x < 3», a «{−3; 3}»:
va en `cambian` del avance.

## 5. Tabla de letras y símbolos (va en `letras`)

| Letra | Significado (uno solo en la unidad) |
| --- | --- |
| x | la incógnita; el número que se prueba en el juego |
| a, b, c | los coeficientes de ax² + bx + c (en ax + b, a multiplica a x) |
| r₁, r₂ | las raíces de una cuadrática, con r₁ < r₂ |
| Δ | el discriminante, b² − 4ac |
| k | un número por hallar en el enunciado |
| t | idea 3: el tiempo en s; idea 4: el número de prueba del juego (se dice en cada pantalla) |
| h | idea 3: la altura de la pelota en m; idea 1, «En el mundo»: la altura en km |
| p, q | idea 5: los ceros del numerador y del denominador del juego |
| N, D | idea 5: el numerador y el denominador, N(x) y D(x); en «En el mundo» de la idea 4, N es el número de animales (aviso) |
| A, B | idea 2: los nombres de las dos condiciones del juego; A y K del modelo de Allee se dicen en su párrafo |
| P | idea 4: el producto, P(x) |
| d | idea 2, «En el mundo»: la distancia al Sol en unidades astronómicas |

## 6. Mapa de colores por magnitud (§5b)

- **violeta (c-f):** la incógnita x (y t en el juego de la pelota) y el conjunto solución: lo que se busca;
- **naranja (c-o):** los coeficientes a, b, c y el número que multiplica a x (el que se divide);
- **turquesa (c-i):** los puntos críticos y las raíces (r₁, r₂, p, q): los bordes;
- **tinta:** los signos + y − de cada tramo y las condiciones A y B. **Ni carmín ni verde** (antes: carmín para lo
  negativo y verde para la solución, junto al naranja). Lo comprueba la prueba propia.

## 7. Práctica: qué existe y qué falta por idea

Hoy la unidad tiene dos plantillas compartidas: `grafica-perillas` (escena de funciones, con Funciones, Tipos de
funciones y Valor absoluto) y `inecuaciones-planteo` (generador de planteo de San Marcos, con Números reales, Valor
absoluto y Programación lineal). Ninguna separa las ideas. Se crea **`inecuaciones-practica`** (formato «predicciones»,
`TIPOS_POR_IDEA`, cuatro tipos por idea) y las dos viejas pasan a «Más mesas del tema» (`rehacer` para esta unidad),
con `unidades` en cada problema de su papel.

| Idea | Tipos |
| --- | --- |
| 1 | despejar (1) · dos-lados (2) · fracciones (2) · doble (3: −7 < 3 − 2x ≤ 5) |
| 2 | comun (1) · contar (2) · menor-entero (2; San Marcos 2020-I) · entero-unico (3; San Marcos 2019-I y 2019-II) |
| 3 | factorizada (1) · desarrollada (2) · sin-raices (2) · k-positivo (3; San Marcos 2019-II y 2021) |
| 4 | tres-factores (1) · exponente-par (2) · factor-invertido (2) · enteros (3; San Marcos 2023-I) |
| 5 | una-lineal (1) · dos-arriba (2) · pasar-restando (2) · enteros (3; San Marcos 2025-I) |

## 8. Datos del mundo («En el mundo», uno por idea; verificados en la web el 1 dic)

1. **El nivel de congelación**: la atmósfera tipo de la OACI parte de 15 °C y baja 6,5 °C por km; los pronósticos para
   pilotos dan la altura desde la que el aire está bajo 0 °C (NWS, glosario, «freezing level»). 15 − 6,5h < 0 da h > 2,3:
   dividir entre −6,5 invierte el sentido. Pregunta: Puno a 13 °C → más de 2 km.
2. **La zona habitable del Sol** entre 0,95 y 1,37 UA (Kasting, Whitmire y Reynolds, *Icarus* 101, 1993): Venus falla
   una condición, Marte la otra, la Tierra cumple las dos. Pregunta: franja de 0,4 a 0,8 con cuatro planetas → dos.
3. **Cardano y el 10 partido en dos partes de producto 40** (*Ars Magna*, 1545, cap. 37; la llamó una respuesta
   «sofística»): x² − 10x + 40 > 0 para todo x (a > 0, Δ < 0). Pregunta: 12 en dos partes de producto 40 → no se puede.
4. **El efecto Allee** (Courchamp, Clutton-Brock y Grenfell, *TREE* 14, 1999): con N(N − A)(K − N), la población
   decrece si queda bajo el umbral A. Pregunta: A = 20, K = 100 → crece entre 20 y 100.
5. **El umbral de inmunidad del sarampión** 1 − 1/R₀ = (R₀ − 1)/R₀ (Anderson y May, 1991), con R₀ que se suele citar
   de 12 a 18 (Guerra y otros, *Lancet Infect Dis* 2017, muestran que los estudios dan valores más dispersos): por eso la
   OMS pide 95 % de cobertura con dos dosis. Pregunta: basta 75 % → R₀ de 4 o menos, sin el 0. (Corregido en la
   auditoría del 1 dic: antes atribuía el 12 a 18 a Guerra y el 95 % no tenía fuente.)

## 9. Riesgos de orden (`requiere`)

- La unidad pide `algebra.ecuaciones-lineales-y-cuadraticas` (raíces, factorizar trinomios con (x + m)(x + n), Δ) y
  `algebra.numeros-reales` (orden e intervalos). Δ se usa en la idea 3 con su fórmula en los datos.
- El valor absoluto y los radicales no entran (son la unidad siguiente).

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, sin partir.** Entra `sistemas` (6 de 21 preguntas de San Marcos y el planteo con enteros). El trinomio
   sin raíces va dentro de la idea 3 (regla, «Ahora tú» y «En el mundo»), no como idea aparte. *Descartadas:* las seis
   ideas de ChatGPT (la sexta es valor absoluto, que es la unidad siguiente) y una idea propia para Δ < 0 (seis ideas
   para un tema que la regla de la idea 3 ya dice en una oración).
2. **Intervalos con ⟨a; b⟩ y [a; b]**, «;» entre los extremos, como Funciones, Trigonometría, `inecuaciones-planteo` y
   San Marcos. *Descartada:* (a, b), que se confunde con un par ordenado y con la coma decimal.
3. **Los juegos ya no enseñan la regla antes de predecir:** el de la idea 1 tiene el coeficiente positivo (el negativo
   es la predicción); el de la idea 3 es la pelota (la parábola hacia abajo) y la predicción es x² < 9; el de la idea 5
   dibuja los dos ceros iguales, sin decir cuál no entra.
4. **Se conservan cuatro Predice** (pregunta, correcta e ids). En la 3 cambia el distractor `pm`, que repetía otro; la
   idea va en `cambian` de `REHECHAS_E6` y quien terminó las cuatro de antes conserva «Ya la estudié» (`estudiadaIN`).
5. **Colores:** x y la solución en violeta (como la unidad anterior), coeficientes en naranja, puntos críticos en
   turquesa, signos en tinta; ni carmín ni verde.
6. **Las escenas viejas** `grafica-perillas` e `inecuaciones-planteo` pasan a «Más mesas del tema» con `rehacer` para
   esta unidad, y cada problema de su papel dice de qué unidad es.
7. **Ítems de la prueba:** dos a la reserva (`in-01` contar los enteros de un sistema, `in-02` el menor k para que un
   trinomio sea positivo para todo x), con la práctica nueva.
8. **Hechos de «En el mundo»** de ciencias (aviación, astronomía, ecología, salud) y uno histórico (Cardano). La
   pregunta de cada uno se responde con la regla de su idea, con otros números.
9. **Pieza compartida `recta`:** dos opciones nuevas, aditivas (solo esta unidad las usa): `enunciado`, una línea arriba
   con la desigualdad que se pregunta en sus colores (todo baja 16 px), y `variableAlFinal`, la «x» sobre la punta de la
   flecha. Los signos de cada tramo van como cotas (`distancia`), sin círculos: en la recta un círculo dice si un borde
   entra (lleno) o no (vacío), y eso se explica en Lee de la idea 1 y en la leyenda del juego de la idea 2.

## Cambios (1 dic, notas de la sesión sobre la idea 1)

- **Predice** de las cinco ideas: la figura trae arriba la desigualdad que se pregunta, en sus colores, sin la solución;
  la «x» va como rótulo del eje, al final de la flecha. En la idea 3 la figura de Predice es la recta con x² < 9 (antes,
  un plano vacío).
- **La regla** de la idea 1 dibuja el paso: arriba, −2x > 8 → entre −2 → x < −4; sobre la recta, x < −4 («se invierte»);
  abajo, punteado, x > −4, «sin invertir ✗». Las reglas de las ideas 2, 4 y 5 llevan también su desigualdad arriba.
- **Círculo lleno o vacío:** Lee de la idea 1 («un borde con círculo lleno entra; con círculo vacío, no entra») y la
  leyenda del juego de la idea 2. En los juegos, el número que no cumple va lleno, en tinta (antes hueco, que se leía como
  borde que no entra), y los signos de los tramos ya no llevan círculos.

## Cambios (1 dic, auditoría y lector en frío)

`rutinas/auditoria/algebra.inecuaciones.md` y `rutinas/frio/algebra.inecuaciones.md`, con sus correcciones. Lo que toca a
las decisiones de arriba (Gerson revisa después):
- **Decisión 3 (juegos):** en el juego de la idea 5 el cero de abajo va hueco y con su rótulo («p», «q»): un cero del
  denominador nunca se dibuja lleno. El juego deja ver así que q no entra; la Predice sigue preguntando los tramos y el
  borde que sí entra, y su figura va sin círculos.
- **Decisión 9 (`recta`):** sin cambios en la pieza; en esta unidad el rótulo de un rayo va sobre su borde finito (lo
  arma `inecuaciones.js`), y la manija de los juegos 1 y 2 va debajo de la recta.
- La regla de la idea 2 ya no nombra «o» (sin ejemplo ni «Ahora tú» que lo pida); lo trae el ejemplo 2.13.
- El dato de intervalos va sin letras («Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra»), porque a y b
  son los coeficientes de la tabla de letras.
- Los objetos de `alg-limites` (ascensor, pelota, caja) se redibujaron para que se reconozcan; siguen de prueba.
