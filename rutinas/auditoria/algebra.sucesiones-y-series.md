# Auditoría de contenido: «Sucesiones y series» (algebra.sucesiones-y-series)

23 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones del autor: `docs/etapa19/propuesta-algebra-sucesiones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/sucesiones-y-series.js` (sin `calidad: 2`): las 6 ideas con sus 7 momentos, los 90
  ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas por idea), la tabla de letras, el glosario y las mesas (la mesa
  3D `sumas-3d` no se tocó).
- La práctica `plantillas/sucesiones-practica/`: 18 tipos en las 6 ideas, `casos.json` (18) y `papel.json` (8).
- La app a 390 px con `--entera` (servidor propio, puerto 4331): 42 momentos y 90 tarjetas, en
  `/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-sucesiones/lector/` (antes) y `…/despues/` y `…/despues2/`
  (con las correcciones).

**Cuentas.** Rehechas con scripts propios en `/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-sucesiones/`. Solo
leen el texto (pregunta, opciones, respuesta); el valor sale de otro camino:
- `cuentas.js 200`: «Ahora tú» y «Así se resuelve», 200 semillas por idea. Progresiones: despeje lineal de 2E₂ = E₁ + E₃,
  x = p²/(q − 2p), aₖ por saltos de d, y la aritmética que pasa a geométrica por búsqueda de d. Suma parcial: Sₙ evaluado
  y restado. Telescópica: suma término a término de c/(k(k + p)) o de 1/(√k + √(k + 1)). Límite: grados de los
  polinomios y potencias divididas entre la base mayor con n = 400. Recurrencia: iteración, β/(1 − α) y L(1 − α).
  Series: rʲ/(1 − r) por geométrica y convergencia por la razón de los tres primeros términos. Exige que la opción
  marcada sea la única que calza. **5 850 comprobaciones, 0 fallas.**
- `practica.js`: 400 semillas por idea de la práctica (2 400 problemas, todas sus alternativas) y los 18 casos de
  `casos.json`, con el mismo método. **11 544 comprobaciones, 0 fallas**; todo problema trae datos.
- Los 90 ejemplos, a mano desde el volcado `dump.js`: cada respuesta y, en los 30 de nivel 3, el valor de **cada
  alternativa equivocada con el error que dice su resuelto**. Todo cuadra salvo M2 (la C del ejemplo 12 del límite).
- Las 6 predicciones con sus distractores (8; 15; 5/11; 5; 9; la armónica, con S₄ ≈ 2,08, S₁₆ ≈ 3,38 y S₆₄ ≈ 4,74) y
  las 6 misiones (las comprueba la prueba propia en la grilla).
- Letras de los 30 ejemplos de nivel 3: A, B, C, D y E, 6 veces cada una.
- Validador con `calidad: 2` simulada, 200 semillas (`validar.js`): 0 hallazgos antes y después.
- `herramientas/ecuaciones-ancho.js` a 390 px: «todo cabe» (59 pantallas) después de las correcciones.

## Hallazgos

| # | Gravedad | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- | --- |
| M1 | Media | 3, 5 | idea 3 (y la serie, ejemplo 14 y «Ahora tú» de examen), `letras` | `d` es la diferencia en progresiones y la separación de los factores en 1/(k(k + d)): una letra, dos significados (también el lector). | Llamar p a la separación; d queda solo para la diferencia (teoría, práctica y tabla de letras). |
| M2 | Media | 13 | idea 4, ejemplo 12 | «La **C** deja mandar a la base menor», pero la C vale 2 y quedarse con las potencias de 2 da 2ⁿ/(2 · 2ⁿ) = 1/2. | C = 1/2, con la cuenta en el resuelto. |
| M3 | Media | 13 | idea 5: ejemplos 3, 8, 9, 11, 12 y 15; «Ahora tú» y «Así se resuelve» de los tipos `fijo` y `beta` | Piden el valor fijo o β y sus Datos solo dicen qué es aₙ₊₁: falta la herramienta (la práctica sí la trae). | Datos: «si los términos se acercan a L, ese número cumple la misma regla»; en 9 y 12, además, «lo que falta para L se multiplica por α». |
| M4 | Media | 13 | idea 2, ejemplo 15 | Datos: «Sₙ = n² + 8n»: el paso de pasar de 2n + 7 a la suma ya está hecho. | Datos con la suma de una aritmética, n(a₁ + aₙ)/2, y ese paso en el resuelto. |
| M5 | Media | 13 | idea 4, ejemplos 8 y 15 | Datos: «2 − (2 − 1/n) = 1/n» y «3 − (3n + 1)/(n + 1) = 2/(n + 1)»: la cuenta que se practica. | Datos: la distancia es el mayor menos el menor (y el denominador común en el 15); la cuenta, en el resuelto. |
| M6 | Media | 13 | idea 1, ejemplo 14 | Datos: «Los lados miden 9, 9 + d y 9 + 2d»: el planteamiento ya escrito; el resuelto salta de la ecuación a d² + 6d − 27 = 0 (lector, tarjeta 03). | Datos generales (x, x + d, x + 2d; el cuadrado de un binomio) y un paso con el desarrollo. |
| M7 | Media | 3, 9 | idea 5, voz de «Ahora tú» | «… o busca su valor fijo» con casos de α = −2, donde la regla dice que no se acercan (lector). | «Mira qué piden: un término, o el número al que se acercan.» |
| B1 | Baja | 7 | idea 2, «Así se resuelve» y «Ahora tú» de `primero` | «a₁ = S₁ = 1 + 0 + (−2) = −1». | Saltar los ceros y restar los negativos: «1 − 2». |
| B2 | Baja | 5 | idea 4, generadores | «(3 + (−3)/n)/(6 + 9/n)», «(−1)/n», un guion «-5» por menos y «(2/4)ⁿ» sin simplificar (también «(2/4)» en la telescópica sin fin). | « − 3/n», «1/2», «−5». |
| B3 | Baja | 13 | idea 5, ejemplo 14 | «a₂ = 1 + 8» no muestra 3/3; la E («suma 1 tres veces») no dice su cuenta (lector, tarjeta 15). | «3/3 + 8 = 9», y la E con «3 + 1 + 1 + 1 = 6». |
| B4 | Baja | 3 | idea 4, ejemplos 11, 12 y 14 | «cree que ∞/∞ es 1»: el símbolo no se presenta en la unidad (lector, tarjeta 12). | «cree que, si arriba y abajo crecen sin tope, el cociente se acerca a 1». |
| B5 | Baja | 3, 8 | idea 2, ejemplo 8 | La respuesta, 162, es el mismo número que 2 · 9² escrito en la línea de arriba (lector, tarjeta 05). | Del lugar 4 al 10: 230 − 27 = 203. |

## Lo que está bien y hay que copiar al molde
- **Distractores que salen de una cuenta**: en los 30 ejemplos de nivel 3, cada alternativa equivocada se rehace con un
  número desde lo que dice su resuelto (salvo M2), y los `siFuera` de «Ahora tú» dicen su valor.
- **«Así se resuelve» con otra semilla y, en la aritmética que pasa a geométrica, otra pregunta** (el menor en vez del
  mayor), para que no repita «Ahora tú».
- **La Predice de la armónica**, con su respaldo de bloques que pasan de 1/2: la idea que más se confunde, con una cuenta
  que el alumno puede rehacer.
- La práctica por idea, con los datos de cada tipo y la lista de las Predice que no repite.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `letra-un-sentido` | Una letra de la tabla `letras` no se define con «o» y dos usos de ideas distintas («d: la diferencia, o lo que se separan…»). | En parte: buscar «, o » en `letras` y pedir que el auditor lo mire. |
| `datos-herramienta-tipo` | Si un tipo de «Ahora tú» pide un valor fijo, un límite o una suma infinita, sus Datos traen la herramienta, no solo la notación. | Sí, por tipo: la prueba de la unidad lo hace ahora con la recurrencia (patrón de la pregunta → patrón del dato). |
| `datos-cuenta-hecha` | Ninguna línea de Datos es la igualdad que da el paso del problema con sus números («3 − (3n + 1)/(n + 1) = 2/(n + 1)»). | No del todo: se puede marcar una línea de Datos con «=» que use todos los números del enunciado. |
| `generador-signos` | En un texto armado, ni «+ (−a)», ni «+ 0», ni «-» ASCII por menos, ni fracciones sin simplificar entre paréntesis. | Sí: `texto-crudo` ya mira «+ −»; agregar «+ (−», « + 0 », «, -\d» y «(a/b)» con mcd > 1. |
| `rotulos-figura` | Dos rótulos de una figura de `ejes` no se enciman ni los cruza una línea. | Sí, con las cajas de `geometria()` de la pieza. |

## Correcciones (23 dic 2026)

Hechas por el auditor (paso 3 del cierre), cada una con su prueba en
`contenido/teoria/algebra/sucesiones-y-series.test.js` (bloque «Correcciones del cierre»). Comprobado: con la unidad de
antes y la prueba de ahora fallan las 11 pruebas nuevas; con la de ahora pasan las 52 de la unidad y la práctica.

| # | Qué se hizo | Prueba |
| --- | --- | --- |
| M1 | La separación de la telescópica es p: «1/(k(k + p)) = (1/p)(1/k − 1/(k + p))» en la regla, Mira, Datos, los generadores y la práctica (`descD`); en `letras`, d es solo la diferencia y p entra aparte. La prueba de colores acepta p en turquesa (es un paso). | «una letra, un significado» |
| M2 | La C del ejemplo 12 es 1/2: «deja mandar a la base menor: 2ⁿ/(2 · 2ⁿ) = 1/2». | «límite, ejemplo 12» |
| M3 | `RC.fijo` y `RC.falta` en Datos: ejemplos 3, 8, 11 y 15 (el fijo), 9 (los dos) y 12 (lo que falta), y los tipos `fijo` y `beta` de los dos generadores. | «recurrencia: todo ejercicio que pide el valor fijo o β…» |
| M4 | Datos: «las filas forman una progresión aritmética» y «Sₙ = n(a₁ + aₙ)/2»; el resuelto suma n(9 + 2n + 7)/2 = n² + 8n. | «Datos con herramientas…» |
| M5 | Datos: «la distancia entre dos números es el mayor menos el menor» (y, en el 15, el entero con el mismo denominador); la resta va en el resuelto. | la misma |
| M6 | Datos generales y el desarrollo «81 + 81 + 18d + d² = 81 + 36d + 4d²; 3d² + 18d − 81 = 0», con su factorización. Sin triángulo: no hay pieza (para Gerson). | la misma |
| M7 | Voz nueva. | «recurrencia…» (la voz no dice «valor fijo») |
| B1, B2 | `sumaS1` y `sob` arman las sumas sin ceros ni «+ (−»; las fracciones van con `fr`; «−5» con su signo. | «generadores: fracciones simplificadas…» |
| B3 | Hecho como dice la tabla. | «recurrencia, ejemplo 14» |
| B4 | Hecho en los tres ejemplos. | «límite, ejemplo 12» (sin «∞/∞») |
| B5 | Ejemplo 8 de la suma parcial: del lugar 4 al 10, 203. | `cuentas` a mano |

Después de corregir: validador con `calidad: 2` simulada (200 semillas), 0 hallazgos; `cuentas.js`, 5 850
comprobaciones, 0 fallas; `practica.js`, 11 544, 0 fallas; `ecuaciones-ancho`, todo cabe; `papel.json` regenerado (sin
cambios); pruebas de la unidad, la práctica, `nucleo/avance.test.js` y `contenido/teoria/teoria.test.js` en verde.
`nucleo/avance.js` no se tocó (los ids no cambian). `npm run catalogo` no hace falta (no cambian `catalogo/` ni las
`plantilla.json` de esta pasada).

**Decidido por la sesión, Gerson revisa después.**
- **p para la separación de la telescópica.** La regla «una letra, un significado» pide otra letra que d; p («paso» entre
  los factores) no se usa en la unidad. Va en turquesa, como los otros pasos.
- **Dibujos de prueba (M4 del plan):** el tanque en «Lee» de la recurrencia y el patio con los saltos de Mateo en «Lee»
  del límite, hechos con la pieza `ejes` (sin pieza nueva). Gerson decide si los reemplaza.
- **Juega de la recurrencia sigue sin tanque**: el gráfico de puntos es lo que se juega; dibujar el tanque al lado pide
  una pieza que no existe. Queda para Gerson.
- **Ejemplos sin figura** (casi todos: lector) y **el triángulo del ejemplo 14 de progresiones**: el molde pide figura
  sin la respuesta cuando ayuda; aquí son cuentas con números. Se dejan.

## Segunda auditoría (23 dic 2026, auditor independiente)

Cuentas rehechas con scripts propios que solo leen el texto: 4 800 problemas de «Ahora tú» y «Así se resuelve» (400
semillas por idea), 2 400 de la práctica y los 18 casos, 0 fallas; los 90 ejemplos, las 6 Predice y los retos de las
mesas, a mano. Jugada en la app (390 claro y oscuro, 1280): los 6 Juega, las 6 mesas y las tarjetas con figura.

| Qué se encontró | Qué se hizo |
| --- | --- |
| «Juega» de la recurrencia: 60 líneas de cuadrícula (paso 20 en un eje de 0 a 1200) | El eje va de 200 en 200 |
| Mira y regla del límite: la banda empezaba en n = 15 (los puntos entran en n = 17) y su rótulo quedaba tachado por la línea de 6 | Banda desde 16,5; eje hasta 7 y rótulo entre dos líneas |
| Regla de la recurrencia: «con α igual a 1 o más… no se acercan a L», pero con α = 1 no existe L = β/(1 − α) | «Con α = 1 no hay valor fijo: cada paso suma β» |
| Mesas: n en turquesa (3D), r y d sin su turquesa, puntos de la banda que pasaban a violeta, la suma de la geométrica en naranja al revelar la Predice de la serie | Colores de la teoría: n en tinta, r y d turquesa, términos naranja, sumas violeta |
| Mesa de la banda: «n = N» pisado por su línea. Reto de los cubos: «piso» y «completo» abrían términos de otro glosario («máximo entero») | Rótulo al costado de la línea; el reto dice «cuadrado» |
| Práctica: «(−2)aₙ» frente a «−2aₙ» de la teoría | «−2aₙ» |
| Historia: una frase sin respaldo en su fuente | Reescrita con lo que dice MacTutor (Cauchy, primer estudio riguroso de la convergencia; Cours d'analyse, 1821, para la École Polytechnique) |

Queda: la mesa 3D usa verde para el lado y rojo para el hueco (pieza compartida `alg-series-3d`, no se tocó); en la regla
del límite, «lím rⁿ = 0» se parte después de «lím» a 390 px (lo decide la app); ejemplos sin figura (se entienden sin
ella; el triángulo del ejemplo 14 de progresiones pediría una pieza que no existe).
