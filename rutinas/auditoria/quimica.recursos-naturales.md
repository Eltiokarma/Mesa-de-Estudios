# Auditoría · quimica.recursos-naturales

23 dic 2026. Auditor que no escribió la unidad. Árbol `wt-rn`; lo guardado se comparó con main v345 (`b3a2e7e3`).

## Qué se rehízo por otro camino

- **Ejemplos (60), Predice y sus distractores, misiones:** todas las cuentas a mano (masas molares, oxígenos contados
  átomo por átomo, promedios por litros, ley y recuperación). Sin errores; cada distractor de nivel 3 sale del error que dice.
- **Práctica:** 200 semillas de cada uno de los 16 tipos del generador, y 200 de «Ahora tú» y 200 de «Así se resuelve»
  por idea (4800 casos), recalculados desde el texto del enunciado con un programa aparte (`rehacer.js`, en el scratch del
  auditor). Todas las respuestas coinciden; ninguna alternativa repetida, ninguna a menos del 2 % de la correcta, ningún
  caso de «Así se resuelve» igual a uno de «Ahora tú». Letra correcta: de 17 % (A) a 23 % (D).
- **Casos (32) y papel de la práctica (8):** resueltos a mano. Bien.
- **Papel compartido** (`quimica-ambiente` p1 a p5, p8 y p10; `estequiometria-admision` p1 a p3; `quimica-conceptos` p10):
  cuentas rehechas, bien. Lo que se tocó son solo líneas de «Datos» y el enunciado de p4; ninguna cambia la respuesta
  de otra unidad.
- **Validador con `calidad: 2`:** 0 faltas (120 semillas en la prueba propia).
- **Fuentes, abiertas otra vez el 23 dic:** Petroperú PMRT («Procesar 22.600 BPD de residuo de vacío…»), hoja del gasohol
  regular (RON 91.0; aromáticos 45; olefinas 25; vigente 01.01.2023; «mezcla de Gasolina Regular con 7.8% vol. Alcohol
  Carburante») y del premium (96.0), NASA (frase textual), Science History Institute (1937, Marcus Hook) e informe de Cerro
  Verde en la SEC (Tabla 1.1, «Mill Total»: 0,34 % y 85,6 %). Todo coincide con el texto.
- **«Más de 99,9 %» del cobre refinado (lo que pidió la sesión):** tiene fuente primaria y la cifra se queda. Southern
  Copper Corporation, Form 10-K de 2025 (southerncoppercorp.com, `10k2025.pdf`): «…to produce copper cathodes containing
  approximately 99.99% copper» y «The [Ilo] refinery produces grade A copper cathode of 99.998% purity». Es la misma
  fuente que ya cita `quimica.electroquimica`. La Predice guardada no cambia.
- **Lo guardado:** ids de ideas, de las cuatro mesas, de controles, rangos, retos y opciones de Predice, iguales a main.
  Dos añadidos que no pierden nada: el control «Motor» de `octanaje` (regla en `nucleo/avance.js`, con prueba) y la opción
  `menos` de su Predice. La propuesta decía que las opciones no cambiaban: sí se sumó esa.
- **Figuras:** hojas de contacto de los 32 momentos en celular claro y oscuro, antes y después de corregir.

## Hallazgos

| # | Gravedad | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|---|
| 1 | Media | Idea 3, «La regla» | El dibujo era el de «Mira» (2 CH₄ + 3 O₂ → 2 CO + 4 H₂O) y la ecuación, la completa (lección 7). | Dibujo propio: 1 CH₄ + 2 O₂ → 1 CO₂ + 2 H₂O. Con prueba. |
| 2 | Media | «Así se resuelve», tipo `frac-proceso` | «Se hacen cinco operaciones… ¿Cuál de estas…?» sin mostrar ninguna. | El enunciado nombra las tres operaciones que compara (40 palabras a lo más). Con prueba. |
| 3 | Media | `quimica-ambiente` p2 y p3 | «Datos» traía la ecuación balanceada: es el primer paso, y la de p2 es la que p1 pide balancear. | «Datos» dice qué es combustión completa y las masas molares. Con prueba. |
| 4 | Menor | Predice de las ideas 2 y 4 | La voz de Bruna decía que eran dos medidas distintas: es la respuesta. | «Piensa en cómo se obtiene ese número», «Piensa en qué queda de la roca al final». Con prueba. |
| 5 | Menor | «Así se resuelve», `oct-afirma` | Los pasos hablaban de «las otras» afirmaciones, que ahí no se ven. | Reescritos sin alternativas. Con prueba. |
| 6 | Menor | Idea 3, «Juega», celular de 360 | La misión ocupaba dos renglones y el primer control quedaba 8 px bajo el borde. | «Haz que sobre un solo O₂.» El control sube a la primera pantalla. |
| 7 | Menor | Idea 1, Predice y regla | El rótulo «torre» tocaba la raya del diésel. | Movido a la izquierda. |
| 8 | Menor | Motor, explicación de un error | Dos veces dos puntos en una frase («…: solo cambia el estado: …»). | «…, porque lo que era vapor se vuelve líquido». |

No hubo graves: ninguna cuenta mala, ninguna clave con dos respuestas, ningún dato sin fuente.

## Lo que queda (no se corrigió)

- **Primera pantalla de «Juega» a 360 px:** antes 1 de 4, ahora 2 de 4 (octanaje y combustión). En la idea 4 faltan
  12 px y la misión ya ocupa un renglón; la consigna se reparte en dos renglones aunque sea corta, y acortar la lectura le
  quitaría las entradas. En la idea 1 el primer control mide 165 px (deslizador, pausa y velocidad): no depende del texto.
- **Variedad:** `oct-motor` tiene 6 enunciados distintos y `frac-proceso`, dos preguntas con alternativas que cambian.
  Alcanza para nivel 1 y 2; conviene ampliarlos cuando se toque la práctica.
- **Decidido por la sesión, Gerson revisa después:** (a) en p2 y p3 del papel de `quimica-ambiente`, el alumno balancea
  la ecuación en lugar de recibirla; (b) los distractores 2000 kg y 2050 kg de `mena-metal` son errores reales (olvidar la
  ley, sumar los porcentajes), pero un lector los descarta sin pensar; se dejan; (c) los íconos de flotación, fundición,
  bujía y llama son dibujos de prueba y se reconocen por su rótulo.

## Reglas que propondría para el validador

| Regla | Se puede comprobar sola |
|---|---|
| Sin `regla.dibujo`, la figura heredada de «Mira» y la ecuación de la regla deben nombrar las mismas especies. | Sí, donde la pieza rotula fórmulas. |
| «Así se resuelve» no dice «estas», «las otras» ni «alternativas» si el enunciado no trae una lista. | Sí, por texto. |
| En el papel, una línea de «Datos» con «→» tiene que estar ya en el enunciado. | Sí. |
| La voz de «Predice» no repite las palabras con las que se nombra la respuesta correcta en «coincide». | A medias. |
