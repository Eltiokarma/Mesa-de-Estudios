# Auditoría de contenido: «Rutas y visualización espacial» (razonamiento-matematico.rutas-y-visualizacion-espacial)

23 dic 2026. Auditor del cierre delegado de la Etapa 20 (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la
unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones del autor: `docs/etapa20/propuesta-rm-rutas.md`.
La lectura en frío irá en `rutinas/frio/razonamiento-matematico.rutas-y-visualizacion-espacial.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.js` (v0.4.0, sin `calidad: 2`): 6
  ideas con sus momentos, 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 a 600 semillas por idea), glosario (16
  términos), historia y las 5 mesas del laboratorio (comparadas línea a línea con la versión de `main`).
- La pieza `nucleo/kit/piezas/rm-rutas.js`, la práctica `plantillas/rm-rutas-ideas/` (18 tipos, casos y papel), las 8
  fichas viejas con `rehacer`, los pares rv-01 y rv-02 de la prueba del curso y su verificación en `verificar.js`, y el
  bloque de la unidad en `nucleo/avance.js` (`REHECHAS_E6` y `JUEGOS_CAMBIADOS`) con su prueba.
- Capturas a 390 px de todos los momentos y los 90 ejemplos (las del lector, 150), con la pantalla de la regla, la
  Predice y varios ejemplos abiertos.

**Cuentas rehechas aparte** (guiones del auditor en el scratchpad, `aud/bruta.js` y `aud/ocultas.js`; no usan el motor
de la unidad: cada número sale **del dibujo** que ve el alumno —las esquinas, cierres, cortes y diagonales del plano; los
caminos del mapa; los vértices y aristas de la caja; las letras y líneas del cartel; las alturas o las vistas de la pila;
los cuadros del cartón— y del enunciado):
- Los 90 ejemplos: 90 de 90 coinciden (el palíndromo, 70 · 2 = 140, a mano); en los 30 de nivel 3, la letra es la
  correcta, sin alternativas repetidas. Motivos de las alternativas de nivel 3 rehechos uno por uno (por ejemplo «23
  olvida la obra», «17 suma dos veces la diagonal», «0 resta dos veces las 2 rutas», «60 olvida el alto»): todos dan
  ese valor.
- «Ahora tú» y «Así se resuelve», 200 semillas cada uno × 6 ideas = 2400 casos: 0 diferencias de valor; en «Ahora
  tú», el valor de la fuerza bruta está en una sola opción; en los cartones, cada «está pegada» y «está lejos» del
  `siFuera` es verdad. Lo que sí salió mal está en G1 y G2.
- Las 6 Predice, a mano y por fuerza bruta: 8; 9; 30; 6; 14 (16 tras G3); no cierra. Ningún distractor coincide.
- Las 6 misiones: ninguna cumplida al abrir; todas alcanzables (prueba de la unidad).
- Práctica `rm-rutas-ideas`: los 18 casos (prueba propia) y los 8 problemas de papel (regenerados tras m2).
- rv-01 (6 y 20) y rv-02 (16 y 17), a mano: correctos; sus errores dan los valores que dicen.

## Hallazgos

### Graves (un alumno no puede resolver, aprende algo falso o rompe una regla que no se rompe)

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| G1 | 6, texto roto | Idea 6, «Así se resuelve», tipo «opuesta» (67 de 200 semillas) | La respuesta salía vacía: se tomaba `.t` del último trozo de la ecuación, que es el texto « opuestas». Además el paso «sentido» hablaba de tres caras vistas desde una esquina, que es otro tipo. | Corregido: la respuesta es la letra opuesta (o el trío, o el cartón); el sentido dice «La B y la D nunca se tocan…». Prueba: «Así se resuelve siempre dice su respuesta…», que rehace la opuesta con el cubo que rueda. |
| G2 | 1, figura | Idea 5, «Ahora tú» y «Así se resuelve», vistas de frente y de lado en perspectiva | En 29 de 200 pilas al azar la torre que decide un número de la vista quedaba tapada por completo en el dibujo (ej.: alturas [[2,2,3],[1,0,3],[1,3,0]]: la torre de 2 del fondo izquierdo queda detrás de la de 3 de adelante). El alumno no puede leer la respuesta. | Corregido: `torresDecisivasSeVen` pinta la pila como la pieza y descarta las pilas donde la caja de arriba de la torre decisiva no deja ver al menos el 6 % de una cara. Prueba con un raster propio más fino: 0 de 600. |
| G3 | Regla 3 | Predice de la idea 5 y mesa «La pila que gira» | La Predice usaba las vistas del juego (frente 2, 3, 1; lado 1, 2, 3 → 14), que son las de la mesa 3D: ahí está la pila llena y el reto dice «Cada casilla sube hasta el menor de sus dos límites: 14 cubitos». | Corregido en la Predice (la mesa queda intacta): otra pila, frente 1, 3, 2 y lado 2, 2, 3 → 16 (8, 13, 27 de distractores, con su valor). Mira, regla, revelar y coincide, con el mismo caso. El juego sigue con sus vistas; su «bien» ya no anuncia la Predice. |
| G4 | Regla 3 | Predice de la idea 3 y mesa «La caja que gira» | El reto «Arma una caja con exactamente 30 rutas» decía «Con 2, 2 y 1: 5! / (2! · 2!) = 30»: es la Predice nueva (2 × 1 × 2 → 30). | Corregido en el reto (ids, controles y estado guardado intactos): pide 60 rutas (solo 3, 2 y 1 en algún orden) y su «bien» no da la cuenta. Prueba: ningún reto se cumple con una caja de la Predice. |

### Medias (el alumno se traba, duda o recibe algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | 10, verdad | Idea 5, ejemplo «El mínimo con torres de tres» | «Las columnas de 3 piden dos torres de 3, las dos en la fila del fondo»: con lado 3, 2, 1 (de adelante al fondo), la única fila que llega a 3 es la de adelante. | Corregido: «…las dos en la fila de adelante, la única que llega a 3». |
| M2 | 3, 9 | Idea 6, regla | Solo daba «en línea con uno en medio»; 40 de las 96 parejas de opuestas de los cartones que cierran no están así (la escalera no tiene tres en línea), y «Ahora tú» las pregunta. La ecuación «A · B · C: A y C opuestas» usaba el punto de multiplicar de la idea 2 y otras letras y colores que el dibujo (B naranja, D turquesa). | Corregido: la regla suma la zeta (cuatro cuadros en escalón: sus puntas quedan opuestas) y «con dos parejas halladas, las dos que sobran forman la tercera» (60 palabras); con eso se halla toda opuesta (prueba: en los 32 cartones, al menos dos parejas salen de la línea o de la zeta). Ecuación «en línea B, C, D: B y D opuestas», con los colores del dibujo. Lee invita a probar el cartón en escalera; la condición y el paso de «Así se resuelve» dicen lo mismo. |
| M3 | 13, Datos | Predice de la idea 6 | «Tiene seis cuadros, tantos como caras tiene un cubo» empuja a la opción A («Sí: tiene seis cuadros»). | Corregido: «Cada cuadro es del tamaño de una cara de la caja». |
| M4 | 13, distractores | Idea 4, «Ahora tú» del rombo y ejemplo «PLANTAS en rombo» | El distractor 2 · N «leer desde abajo» (RMT-RUT-18) se usaba con CAMINOS, PALOMAS, PLANTAS…: ninguna es un palíndromo; desde abajo no se lee la palabra, así que ese error no existe. | Corregido: «hasta la fila del medio llegan 8 lecturas» (se queda a mitad del rombo), con su valor; en el ejemplo, «8 se queda en la fila del medio». |
| M5 | 13, Datos | Idea 4, ejemplo «Un palíndromo en rombo» | Pide «empezando por la R de arriba o por la de abajo», pero los Datos decían «Se lee bajando» y «Dos lecturas son distintas si usan alguna letra distinta»: con eso, leer desde abajo no cuenta (o es la misma lectura) y la respuesta sería 70, no 140. | Corregido: «Se lee de una letra a otra unida a ella por una línea, sin saltar filas» y «Leer de abajo hacia arriba es otra lectura, aunque pase por las mismas letras». |
| M6 | 13, distractores | Ideas 1 y 3, «Ahora tú» | Un cierre que quita 1 o 2 rutas dejaba «olvida el cierre» o «resta una sola» a menos del 2 % de la correcta (56 contra 55; 59 contra 58): 5 de 2400. | Corregido: esos casos no se usan (las rutas que pierde el cierre, menos una, pasan del 2 %). Prueba en 400 semillas. |
| M7 | 13, la respuesta no se adivina | Ideas 1 y 3 («plano» y «caja»), idea 2 («pueblos») | La correcta era siempre la opción más grande (200 de 200 en el plano y en la caja; en pueblos, todos los distractores eran menores, y el de arriba era «una ruta de más», N + 1, que no es un error de nadie). | Corregido: plano, «duplica en cada cuadra» (2^(m + n)); caja, «triplica en cada paso» (3^(a + b + c)); pueblos, «suma a las rutas los caminos de cada tramo» (N + a + b), en la teoría y en la práctica, donde salen también N + 1 y N − 1. Ahora la correcta es la mayor en 0 de 200. |

### Menores

| # | Dónde | Evidencia | Estado |
|---|---|---|---|
| m1 | Idea 4, soluciones del rombo | «20 = 20» y «70 = 70»: el rombo termina en una letra y se «sumaba» la última fila. | Corregido: se suman las dos letras que llegan a la de abajo («10 + 10 = 20»). Prueba: ninguna cuenta «n = n». |
| m2 | Idea 2, «Ahora tú» de dos vías | El `siFuera` de a · b · d · e no daba el valor; «multiplicas ida y vuelta» no describía el error. | Corregido: «…no se multiplican entre sí, 6 · 2» y «juntas los caminos que salen de A y los que llegan a B; 5 · 4 cuenta rutas que van a P y siguen desde Q». |
| m3 | Idea 5, «cajas tapadas» | El dato «De frente, en cada columna se ve una caja por cada piso de su torre más alta» es el paso. | Corregido: «De frente, una caja tapa a las que tiene detrás, a su misma altura». |
| m4 | Mesa «La caja que gira» | Usaba «3! = 6» y «cada ruta es una permutación»; la unidad sacó factorial y permutación del glosario. | Corregido el texto de dos retos («se pueden ordenar de 6 maneras», «cada orden es una ruta distinta»). |
| m5 | Idea 4, «Ahora tú» del rombo | Siempre siete filas: la respuesta es 20 en todas las semillas (el rombo de cinco es la Predice). | Anotado: variar la forma (rombo de nueve, o un rombo con fila del medio doble) en otra pasada. |
| m6 | Idea 5, «cajas tapadas» | La correcta es la opción más chica en el 60 % de las semillas. | Anotado: falta un error real más chico que la respuesta. |
| m7 | Notación | Las caras del cartón se llaman A a F; en las ideas 1 a 4, A es la salida y B la llegada (`letras`). | Anotado: no se cruzan en una misma pantalla; si el lector se confunde, cambiar las caras a números. |
| m8 | Prueba del curso, rv-01 | La forma A (SALAS en rombo de cinco → 6) es la Predice de la idea 4 (RADAR, 6); la forma B (siete filas → 20) es más difícil que la A. | Anotado para Gerson: igualar las dos formas (las dos de siete filas, con otra palabra). |
| m9 | Mesa «El taller de los cubos» | Su primer reto («el desarrollo que no arma un cubo: dos cuadros quieren ser la misma tapa») adelanta la idea de la Predice 6, con otro cartón. | Anotado: es exploración libre y otro caso; no se toca la mesa. |
| m10 | Códigos de error | RMT-RUT-11 sale en la idea 2 y RMT-RUT-19/20 en la idea 4; la propuesta los reparte de otro modo. | Anotado: son hipótesis; alinear la tabla de la propuesta con el código cuando se registren. |

**Lo que no tiene hallazgos.** Glosario: sacar «factorial» y «permutación con repetición» no deja enlaces rotos (ningún
`ver` ni unidad de razonamiento matemático los usa; aritmética y álgebra tienen su propia entrada). Laboratorio: las 5
mesas con sus ids, orden, piezas, controles e inicio iguales a `main` (las tres 3D primeras); solo cambian los textos
de G4 y m4 y el reto de 30 a 60 rutas. Avance: `JUEGOS_CAMBIADOS` lleva las pilas 1–4 a A, E, B, D (las mismas
matrices de antes), el plano a 4 × 3 y la caja a ancho 1 con la ruta k; la prueba guarda `valoresAntes`. No repite
«Trazos y perímetros»: no hay recorridos de un trazo ni mínimos de perímetro, y la historia (Hamilton) es otra que la
de Trazos (Euler). Papel: la regla de `papel-reglas.js` con la marca simulada no da fallas en ninguna ficha.
Ecuaciones a 390 px: sin cortes ni desbordes (ver «Pruebas»).

## Lo que está bien y hay que copiar al molde
- `CUENTAS` con los datos de cada ejemplo y una prueba que rehace cada conteo por fuerza bruta (lista de caminos, todas
  las pilas de 3 × 3, el cubo que rueda).
- El reparto «Así se resuelve» / «Ahora tú» por huella del caso (`toca`) y la lista `USADOS`: nunca repiten la
  predicción, un ejemplo ni la misión.
- Las tres mesas 3D conservadas con su id y su pieza, y una prueba que lo exige.

## Reglas que faltan en el contrato o el validador
| Regla | ¿Automática? |
|---|---|
| La `respuesta` de «Así se resuelve» no puede salir vacía ni ser solo espacios (G1 pasaba el validador). | Sí: texto plano de `respuesta` no vacío, en 200 semillas. |
| Ninguna mesa del laboratorio muestra en su reto, `bien` o `pista` el caso o el número de una Predice de la unidad (G3, G4; ya pasó en Trazos). | En parte: buscar el número de cada Predice y sus datos en los textos de las mesas; el estado inicial, con la lectura. |
| En dibujos en perspectiva, lo que decide la respuesta se ve (G2). | Sí para la pieza de pilas: raster de la caja de arriba de cada torre. |
| La correcta numérica no es la mayor ni la menor de sus opciones en más del 60 % de las semillas de un tipo (M7). | Sí. |
| Una ecuación no termina en «n = n» (m1). | Sí. |

## Correcciones (23 dic)
Todo lo grave y lo medio quedó corregido, con su prueba en
`contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.test.js` (seis pruebas nuevas, «auditoría:
…»), y los menores m1 a m4. Las pruebas nuevas comprueban lo que los guiones del auditor encontraron mal en la versión
del constructor (respuesta vacía en 67 semillas, 29 pilas con la torre tapada, 5 distractores a menos del 2 %, el reto
de 30 rutas y el factorial, «·» en la ecuación, «fila del fondo», «seis cuadros» en Datos, «desde abajo», «20 = 20»).
- Teoría: G1, G2, G3, G4 (texto y meta de un reto), M1 a M7, m1 a m4, como dice cada fila.
- Práctica `rm-rutas-ideas`: los errores inventados N + 1 y N − 1 de «pueblos» salen; entra «suma a las rutas los
  caminos de cada tramo». Papel regenerado (`node herramientas/papel-generador.js rm-rutas-ideas`): el 101 del
  problema 1 ya no está.
- Decidido por la sesión, Gerson revisa después: la Predice de la idea 5 cambia de caso (frente 1, 3, 2; lado 2, 2, 3 →
  16) en vez de tocar la mesa 3D; el reto de «La caja que gira» pasa de 30 a 60 rutas en vez de cambiar la Predice de
  la idea 3. Quedan para otra pasada m5 a m10.

## Pruebas (después de las correcciones)
- Unidad, pieza y práctica: `npm run test:corto -- contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.test.js nucleo/kit/piezas/rm-rutas.test.js 'plantillas/rm-rutas-ideas/*.test.js'`: 32 de 32.
- `contenido/teoria/teoria.test.js`, `nucleo/avance.test.js`, `catalogo/pruebas/pruebas.test.js`: 360 de 360.
- Las 8 plantillas viejas con `rehacer`: 318 de 318. `node herramientas/papel-generador.js --revisar`: al día.
- Validador con `calidad: 2` simulada y 400 semillas: 0 problemas. `papel-reglas.js` con la marca simulada: 0 fichas fallan.
- `herramientas/ecuaciones-ancho.js` a 390 px: 54 pantallas, 262 renglones, todo cabe.
- Guiones del auditor otra vez: 2490 casos sin diferencias (salvo el palíndromo, a propósito); 0 de 200 pilas con la torre decisiva tapada; ningún distractor a menos del 2 %; la correcta ya no es siempre la mayor.
