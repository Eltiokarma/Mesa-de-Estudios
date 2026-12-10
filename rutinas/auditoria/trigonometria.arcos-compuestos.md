# Auditoría de contenido: «Suma y diferencia de ángulos» (trigonometria.arcos-compuestos)

10 dic 2026. Cierre delegado de la Etapa 15 (`docs/metodo/unidad/cierre-delegado.md`): el auditor no escribió la unidad
y termina lo que el constructor dejó a medias. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md`
§10. Reglas: `docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa15/propuesta-trigonometria.md` §9.
Lo que vio el lector en frío está en `rutinas/frio/trigonometria.arcos-compuestos.md`; aquí se cita cuando el código lo
confirma.

**Qué se revisó.**
- La teoría `contenido/teoria/trigonometria/arcos-compuestos.js` (5 ideas, 75 ejemplos, glosario, 3 mesas, historia).
- Las piezas `trig-pos`, `trig-plano` y `trig-ct` en lo que la unidad usa.
- La práctica `plantillas/trig-compuestos/` (15 tipos, `casos.json` con 30, `papel.json` con 8) y los ítems `aco-01` y
  `aco-02` de `catalogo/pruebas/trigonometria.json`.
- La app a 390 px (`--entera`): los 40 momentos y los 75 ejemplos, en el puerto 4708.

**Cuentas.** Rehechas con scripts propios que solo leen el texto que ve el alumno
(`/tmp/claude-0/s/197816629962/scratchpad/trigo/aud/cuentas.js` y `practica.js`): cada pregunta se lee con expresiones
propias y se resuelve con Math (ángulos con `atan2`, `asin` y `atan`, signos por cuadrante, máximos y mínimos por barrido
de 0,001°). Se exige que una sola opción dé ese valor y que sea la marcada.
- «Ahora tú»: 1 000 casos (200 por idea). «Así se resuelve»: 1 000 (200 por idea). Práctica: 300 (20 por tipo), los 30
  de `casos.json` y los 8 del papel a mano. **Todo cuadra.**
- Los 75 ejemplos: la respuesta por otro camino (la tabla `ESPERADO` de la prueba propia, revisada a mano) y, en los 25
  de nivel 3, cada distractor con el error que dice su resuelto.
- Las 5 predicciones con sus distractores (0,87 · 1,73; √3/4 + √3/4 · 1/2 + √3/2 · 3/4 − 1/4; 2,31 m; 5, 6 y −1 con su
  suma y producto; 2,5 · 2 · 3,5 m), las 5 misiones y los «bien» de juego y mesas (1,41 · 1,30 · 0,85 · 37°).
- Los 5 «En el mundo» (0,8 · cos 30° ≈ 0,87 · 3/4 · 65/72 ÷ 65/72 = 1 · √(200² + 60²) ≈ 209) y `aco-01`/`aco-02` en sus
  dos formas (63/65, 77/85, 1/8, 4/17, con cada distractor).

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| A1 | 5 (figuras) | idea 2, «En el mundo» (`FIG_M2`) | El panel sube hacia la derecha y los rayos llegan por la derecha: le da la espalda al Sol, y el ángulo sería α + β, no α − β (lo vio el lector). | Rayos por la izquierda. |
| A2 | 13 (datos) | Predice de la idea 5; ejemplo 14 de la idea 5; ejemplo 3 de la idea 3; ejemplo 3 de la idea 1 | Los Datos traen el resultado: «√6,25 = 2,5», «(3 + √3)/(3 − √3) = 2 + √3», «sen 30° = 1/2» (la respuesta del ejercicio «al revés»). | Datos solo con herramientas: la fórmula, la tabla de notables, los productos para racionalizar. |
| A3 | 5 (rótulos) | idea 1, Mira y regla; idea 2, Mira, regla y juego; idea 5, todo el ropero | Medido con script: 34 figuras con un texto sobre un trazo («β» sobre la altura, «cos α sen β» sobre el eje, «sen α sen β» sobre el eje, «α» bajo la flecha de β, «R» y «φ» sobre la división de las puertas, «P» sobre el techo). | Rótulos reubicados, arcos más grandes y Mira y regla con la pieza que acomoda los rótulos de los arcos. Prueba que mide todos. |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 12 (objetos creíbles) | idea 5 entera; «Ahora tú» y práctica del ropero | El ropero de 2 m por 1,5 m **de fondo** no existe; el generador da «refrigeradora de 2,4 m de fondo» y «ropero de 2 m de fondo». | Ropero echado de costado: la medida corta es el ancho. Cada medida del generador con un objeto que la tiene. |
| M2 | 4 (un color por variable) | idea 2, Mira y regla | «sen α sen β» turquesa en el dibujo y naranja en la fórmula (lector). | Rótulos de los tramos en tinta; el tramo conserva el color de su dirección. |
| M3 | 7 (ecuaciones a 390 px) | reglas 1, 2 y 4; Mira 1 y 5 de la idea 3; Mira 4 de la idea 5; «Así se resuelve» de la idea 3 | `ecuaciones-ancho`: 4 partidas dentro de un paréntesis; a mano, «cos / 30°», «cos / 45°», «tan / A» y «∓ / sen» partidos a mitad de término. | Fracciones apiladas para las tangentes; cada cadena larga en su renglón. |
| M4 | 9 (niveles) y 16 (no delata) | idea 4: ejemplos 3, 6, 8, 11, 12, 14 y la Predice | Siete casos dan tan C = 1 (o C = 45°); el 14 repite los datos de la Predice (2 y 3). Se aprende a adivinar «1». | Ejemplos 3, 8 y 14 con otros datos (11/7, 18/13, C obtuso de 135°); el 6 con 5/2 y 7/3. |
| M5 | 13 | idea 4, La regla | El texto habla de dos igualdades y la ecuación solo escribe la de 180°; los ejemplos usan la de 90°. | Escribir la de 90°. |
| M6 | 1 (objeto) | idea 3, Lee y juego; idea 4, Lee y juego | La lámpara (cuadradito con dos haces, el de atrás cortado) y el banderín (palito abajo, que parece un eje) no se reconocen. | Foco de pie de un haz (opción nueva de `trig-ct`); banderín colgado de un cordel. |
| M7 | 2 (distractores) | idea 2, ejemplos 12 y 14; idea 3, ejemplo 12 | «−1: lee cos 100° y redondea» y «1/2: la mitad de esa resta» no salen de un error real; «1/4 multiplica las dos tangentes de 1/2» no se entiende; el 12 de la idea 3 no dice letra. | Distractores con su error y su cuenta: 1/2 (olvida el segundo grupo), 0 (resta mal el paréntesis), 3/2 (suma las tangentes). |
| M8 | 8 (repetición) | «Ahora tú» de las ideas 1 y 2 | Con la misma semilla, las dos ideas dan las mismas cuatro razones (3/5, 4/5, 21/29, 20/29). | Sal propia de la idea 2. |
| M9 | 10 (credibilidad) y 6 | idea 3, «En el mundo» | Sin dibujo; θ nunca se liga con α − β. | Dibujo del mural con α, β y θ; «θ = α − β» en el texto. |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | idea 2, Juega | La flechita roja del segundo giro no se explica y tapa la α. | Quitada. |
| B2 | idea 4, «En el mundo» | A y B pasan a ser «giros» que suman 45°: cuesta ligarlo con la idea. | Tres ángulos A, B y C con suma conocida, «como en el banderín». |
| B3 | idea 2, ejemplo 14 | El resuelto salta los dos productos hasta sen 75°. | Los dos productos, después sen 75° y sen 15°. |
| B4 | idea 3, ejemplo 8 | Falta en Datos que el seno es opuesto entre hipotenusa. | Agregado. |
| B5 | idea 3, Predice | La correcta era la opción más larga (39 letras contra 33 y 35). | «En ningún lado: el haz no la toca». |
| B6 | idea 1, Lee | El texto nombra el centro O y el dibujo no lo marca. | O en la rueda. |
| B7 | idea 2, ejemplo 11 | La explicación de E («forma del seno sin signos») no dice que los productos van al revés. | Corregida. |
| B8 | práctica, papel 6 | Repite el ejemplo 15 de la idea 4 (tan A = 4, tan B = 1). | Sin cambiar: es papel, sin la escena (Gerson decide). |
| B9 | «En el mundo» de la idea 5 | El dato de IKEA decía «244 cm» sin cautela; la guía del Reino Unido da 245 cm. | «unos 244 cm», con la fuente. |

## Lo que está bien y hay que copiar al molde

- La construcción con dos tramos (Q, pie de la perpendicular al primer rayo) sirve para el seno y, con el avance, para
  el coseno: una sola figura para las dos fórmulas.
- Las predicciones salen de lo que el juego no deja ver (60° + 60°, 60° + 30° en la lámpara, la diagonal a medio giro).
- La prueba propia rehace las respuestas sin tocar el código de la unidad y prueba las misiones en toda su grilla.
- El juez de «Ahora tú» lee la pregunta tal como la ve el alumno; ahora acepta «de ancho» y «de costado».

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| Ningún rótulo pisa un trazo o un punto de su figura (texto medido con `trazo.ancho` contra líneas, trazos rectos y círculos, sin el objeto de fondo), en todo el recorrido del juego y en cada paso de Mira. | Sí: la prueba nueva de esta unidad sirve de modelo para el validador. |
| Una fórmula de la regla no se parte a mitad de término («cos / 30°»); `ecuaciones-ancho` no lo ve. | Sí: agregar a la herramienta el corte entre una función y su argumento. |
| Un objeto con medidas tiene que existir con esas medidas (lista de objetos y rangos creíbles por tipo). | En parte: una tabla de rangos por objeto en los generadores. |
| En una idea, la misma respuesta no se repite en más de un tercio de los ejemplos. | Sí. |
| Dos ideas de una unidad no comparten los datos de «Ahora tú» en la misma semilla. | Sí. |

## Pruebas que hay que invertir al poner `calidad: 2`

Ninguna: no hay pruebas que exijan que esta unidad **no** tenga calidad 2. La prueba propia ya simula la marca (validador
en 200 semillas, 0 problemas) y la regla del papel con la marca simulada da 0 fallas.

## Correcciones (10 dic)

Todas con su prueba en `contenido/teoria/trigonometria/arcos-compuestos.test.js` (cinco pruebas nuevas; las cinco fallan
con la versión anterior).

- **A1:** rayos por la izquierda en `FIG_M2`; la prueba mira que los tres bajen de izquierda a derecha.
- **A2:** Datos de la Predice 5 («El techo está a 2,4 m del piso.» y el ropero rígido), ejemplo 14 de la idea 5 (solo
  la fórmula de la diagonal), ejemplo 3 de la idea 3 (los productos para racionalizar, no el resultado), ejemplo 3 de la
  idea 1 (la tabla de notables). En «Ahora tú» y en la práctica del ropero salió el «√… = …» de los Datos.
- **A3:** Mira y regla de las ideas 1, 2, 4 y 5 con `trig-pos` (sin objeto: acomoda los rótulos de los arcos); arcos más
  grandes en la rueda y el foco; rótulos de los tramos movidos; R, «b cos x», «a sen x» y P del ropero movidos;
  «10 m» del ejemplo 10. La prueba de rótulos mide todas las figuras: 0.
- **M1:** «de ancho» y «echado de costado» en la idea 5, el glosario y las mesas; `ROP` con objeto propio en la unidad y
  en `trig-compuestos` (generador, juez y dos casos de `casos.json` rehechos y verificados aparte: 2,0 m y 3,0 m).
- **M2:** rótulos de los tramos en tinta.
- **M3:** fracciones apiladas (Mira 1, 2 y 5 de la idea 3 y su «Así se resuelve»); regla 1 y 2 con «sen(45° + 30°)» y
  «cos(60° + 45°)»; regla 2 y 4 partidas después del «=»; Mira 4 de la idea 5 en cuatro renglones. `ecuaciones-ancho`
  queda solo con 19 resultados cortos después del último «=», que la herramienta tolera.
- **M4:** ejemplos 3, 6, 8 y 14 de la idea 4 con otros datos (y la tabla `ESPERADO`); queda un solo ejemplo con tan C = 1
  como respuesta.
- **M5:** la igualdad de 90° en la regla, en dos renglones.
- **M6:** `trig-ct` con `foco: true` (opt-in; su prueba sigue en verde) y la escena de la lámpara sin ejes; banderín
  colgado de un cordel, con la leyenda y el Lee al día («C, el de abajo»).
- **M7, M8, M9, B1 a B7, B9:** como dice cada fila.

### Pendiente

- B8 (papel 6 igual al ejemplo 15 de la idea 4): Gerson decide si el papel puede repetir un ejemplo.
- Los dibujos de prueba (rueda, foco, banderín, ropero, panel y mural) esperan el visto bueno de Gerson.
