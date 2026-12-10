# Lector en frío: Suma y diferencia de ángulos (trigonometria.arcos-compuestos)

Lector: alumno de 5.º de Juliaca, sin conocer la app. Solo miré las capturas PNG (celular, tema claro).
De Lee, Mira y «Así se resuelve» solo veo la primera tarjeta o el primer paso; lo digo aquí una vez y no lo cuento como falla.

## Parte 1: momentos

### Idea 1 · seno-suma («El seno no se reparte»)

- **Lee.** Veo una rueda de la fortuna (aro, radios, canastillas, patas): sí la reconozco sin leer. Canastilla P a 40°, tramo naranja = altura. El texto nombra el «centro O», pero en este dibujo O no lleva letra.
- **Juega.** Dos deslizadores (α, β), la rueda y una «torre» a la derecha con sen α y sen β apilados. Misión: llevar P a lo más alto. La cuenta cuadra (20° y 20°: sen 40° ≈ 0,64 < 0,68). Las letras α y β quedan pegadas al eje vertical, lejos de sus arcos, y no se sabe bien qué arco es cuál.
  Aprendí que sen(α+β) no es sen α + sen β: la torre y la canastilla no llegan a la misma altura.
- **Predice.** 60° y después 60° más: ¿a qué altura? La respuesta es B (sen 120° = 0,87), una buena trampa. Se entiende.
- **Mira (1/6).** 45° + 30°; altura de P = sen(α+β). Aquí ya no hay rueda, solo ejes, pero se entiende.
  Aprendí que la altura real se arma con dos tramos.
- **La regla.** El dibujo, con Q y los dos tramos naranja, ayuda. En el ejemplo, «sen 75° = sen 45° cos / 30° + …» se parte en mitad de «cos 30°». No se dice qué es Q.
- **En el mundo (CORDIC).** Interesante. Comprobé la cuenta: 0,6·0,96 + 0,8·0,28 = 0,8 (B). Bien.
- **Así se resuelve.** sen α = 3/5 y cos β = 15/17. Yo lo resuelvo: 3/5·15/17 + 4/5·8/17 = 77/85.
- **Ahora tú.** 3/5·20/29 + 4/5·21/29 = 144/145 (C). Bien.
- **Mi ejercicio.** sen 105° = sen 60° cos 45° + cos 60° sen 45° = (√6 + √2)/4.

### Idea 2 · coseno-diferencia («El coseno y las restas»)

- **Lee.** La misma rueda, con el tramo turquesa sobre el eje horizontal (el avance). Se entiende.
- **Juega.** 50° y 20°, con los botones avanza/regresa. cos 70° ≈ 0,34 y cos 50° + cos 20° ≈ 1,58: cuadra. Misión: con el giro de regreso, dejar el avance en 1. La β flota arriba a la izquierda, lejos de su arco; hay un triangulito rojo sobre OP que no sé qué es (¿una flecha?).
  Aprendí que el avance tampoco es la suma de los cosenos.
- **Predice.** **La captura solo dice «Cargando…».** No pude ver la pregunta.
- **Mira (1/5).** 60° + 45° = 105°, P a la izquierda, el avance es negativo. La idea se llama «las restas», pero este paso empieza con una suma. Me hizo dudar un poco.
- **La regla.** **El color cambia.** En la fórmula, sen α sen β va en naranja, pero en el dibujo la etiqueta «sen α sen β» y su tramo están en turquesa, igual que cos α cos β. Además, la etiqueta «cos α cos β» se monta sobre la línea OQ, junto a α. En el ejemplo, «cos 105° = cos 60° cos / 45°» también se corta. El valor (√2 − √6)/4 está bien.
- **En el mundo (panel solar en Juliaca).** cos 39° ≈ 0,78 cuadra. La pregunta (45° y 15° → cos 30° ≈ 0,87) también. **El dibujo está al revés:** los rayos llegan desde arriba a la derecha, pero el panel sube hacia la derecha, o sea que le da la espalda al Sol. Así el ángulo sería α + β, no α − β. Para que mire al Sol, el panel debería tener la parte alta a la izquierda.
- **Así se resuelve.** sen α = 3/5 y cos β = 12/13. Lo resuelvo: 4/5·12/13 + 3/5·5/13 = 63/65.
- **Ahora tú.** sen(α − β) = (60 − 84)/145 = −24/145 (E). Bien. Usa exactamente los mismos datos que el «Ahora tú» de la idea 1, y 144/145 aparece entre las opciones: se siente repetido.
- **Mi ejercicio.** cos 15° = cos(45° − 30°) = (√6 + √2)/4.

### Idea 3 · tangente-suma («La tangente y su denominador»)

- **Lee.** Una pared rayada, la mancha T y una «lámpara» en O. **No reconozco la lámpara:** es un cuadradito gris. Además, el haz también sale hacia atrás (cuña gris abajo a la izquierda), que se corta en el borde de la tarjeta, y confunde.
- **Juega.** 10° y 15°: tan 25° ≈ 0,47 > 0,44. Cuadra. Torre de tan α y tan β. Misión: dejar T a 1 m. Las letras α y β otra vez están lejos de sus arcos.
  Aprendí que la mancha sube más que la suma de las tangentes sueltas.
- **Predice.** 60° + 30°: el haz queda paralelo a la pared (B). Me gustó: hace pensar.
- **Mira (1/5).** La torre queda más baja que T: se ve. La fórmula larga se corta («sen / β»).
- **La regla.** El ejemplo (1/2 + 1/3)/(1 − 1/6) = 1 está bien. El texto que explica el denominador 0 es claro.
- **En el mundo (Regiomontano, el mural).** **No hay dibujo del mural:** tuve que imaginar los dos ángulos. El texto habla de θ y la fórmula usa α − β sin decir que θ = α − β. La cuenta: tan α = 2, tan β = 1/2, (1,5)/(2) = 3/4 (C). Bien.
- **Así se resuelve.** tan α = 1/2 y tan β = 1/5. Lo resuelvo: (7/10)/(9/10) = 7/9.
- **Ahora tú.** (−1/10)/(13/10) = −1/13 (E). Bien.
- **Mi ejercicio.** tan 75° = (1 + √3/3)/(1 − √3/3) = 2 + √3.

### Idea 4 · tres-angulos («Tres ángulos que suman 180°»)

- **Lee.** Un triángulo con un palito corto que baja desde la esquina A. **Como «banderín» casi no lo reconozco:** el palito parece un eje y no un asta. Si no leo, veo un triángulo cualquiera.
- **Juega.** Con 50° y 70° (C = 60°), la suma y el producto de las tangentes dan 5,67 los dos. Lo comprobé. Misión: tres tangentes iguales (equilátero). El texto dice «dos cuentas», pero salen en una sola línea.
  Aprendí que en un triángulo la suma de las tangentes es igual a su producto.
- **Predice.** tan A = 2 y tan B = 3: 5 + t = 6t, entonces t = 1 (D). Con la pista de Mara se puede.
- **Mira (1/5).** tan(A+B) = −tan C. Claro.
- **La regla.** El texto habla de **dos** igualdades (180° y 90°), pero el recuadro solo muestra la de 180°. La de 90° (los productos de a dos suman 1) no aparece escrita, y luego hay ejemplos que la usan.
- **En el mundo (Dase y π).** Usa las letras A y B para los «giros» y no para los ángulos del triángulo, y el total es 45°, no 180°. Me costó ver qué tiene que ver con el título. La cuenta: (65/72)/(65/72) = 1 (A). Bien.
- **Así se resuelve.** tan A = 2 y tan B = 3/2. Lo resuelvo: 3,5 + t = 3t, entonces t = 7/4.
- **Ahora tú.** 5/3 + t = (2/3)t, entonces t = −5 (B). Bien.
- **Mi ejercicio.** tan A = 1 y tan B = 2: 3 + t = 2t, entonces tan C = 3.

### Idea 5 · una-sola-onda («Dos aportes, una sola diagonal»)

- **Lee.** Un rectángulo con una raya al medio, girado sobre O; P es la esquina opuesta. Como «ropero» lo reconozco a medias (la raya podrían ser las puertas). Sin el texto, solo vería un rectángulo.
- **Juega.** Con x = 10°, a sen x ≈ 0,35 y b cos x ≈ 1,48, total 1,82. Cuadra. Misión: que el largo aporte 1 m (x = 30°).
  Aprendí que la altura de P es la suma de lo que sube el largo y lo que sube el fondo.
- **Predice.** Techo a 2,4 m: la diagonal mide 2,5 m, así que no se puede (A). Buen problema, pero el dato «√6,25 = 2,5» casi regala la respuesta.
- **Mira (1/5).** Aparecen R (la diagonal) y φ. Se entiende. La etiqueta «b cos x» queda lejos de su tramo turquesa.
- **La regla.** Está bien: R = √(a² + b²), cos φ = a/R, sen φ = b/R. El ejemplo «2 sen x + 1,5 cos x = 2,5 sen(x + φ)» se parte en dos líneas.
- **En el mundo (ropero de 236 × 58).** √59 060 ≈ 243 cm, cuadra. Pregunta 200 × 60: ≈ 209 cm (A). Bien.
- **Así se resuelve.** E = 3 sen x + 4 cos x. Lo resuelvo: R = 5, así que E va de −5 a 5.
- **Ahora tú.** 6 sen x − 8 cos x: R = 10 (D). Bien.
- **Mi ejercicio.** El mayor valor de 5 sen x + 12 cos x es 13.

## Parte 2: tarjetas de ejemplos

Ninguna de las 15 tarjetas trae dibujo. Solo tienen enunciado, Datos, Resuelto y respuesta.

| # | Qué piden | ¿Tengo todo? | ¿Sigo el Resuelto? | Raro |
|---|---|---|---|---|
| 01 | sen 20° cos 10° + cos 20° sen 10° | Sí | Sí. A la última línea le falta el «=» delante de sen 30° | El dato sen 30° = 1/2 casi da la respuesta |
| 02 | sen(α+β), α en el II cuadrante | Sí | Sí: 36/65 − 20/65 = 16/65 ✓ | — |
| 03 | 65·sen(α+β) | Sí | Sí: 56 ✓. Las explicaciones de A, C y D cuadran (16, 63, 112) | — |
| 04 | sen(α−β) | Sí | Sí: 33/65 ✓ | — |
| 05 | cos(α−β), faltan dos razones | Sí | Sí: 77/85 ✓ | — |
| 06 | sen 75° − sen 15° | Sí | **Me pierdo en «sen 75° = (√6+√2)/4»:** salta los productos | La explicación de B («la mitad de esa resta») no se entiende |
| 07 | tan 75° | Sí | Sí | El dato «(3+√3)/(3−√3) = 2+√3» regala el último paso |
| 08 | tan(α+β) desde sen α = 3/5 | Casi: falta decir que sen = opuesto/hipotenusa | Me trabo en «el cateto opuesto mide 3» | 25/28 ÷ 25/28 = 1 ✓ |
| 09 | α − β con tan 3 y 1/2 | Sí | Sí: 45° ✓ | — |
| 10 | tan C, suma de 90° | Sí | Sí: t = 1 ✓ | — |
| 11 | tan C, suma de 90° | Sí | Sí: 17t/20, t = 1 ✓ | Otra vez da 1 |
| 12 | sen C con tan A = 2 y tan B = 3 | Sí | Sí: √2/2 ✓ | Mismos datos que el Predice de la idea 4 |
| 13 | El menor valor de 8 sen x + 15 cos x | Sí | Sí: −17 ✓ | — |
| 14 | sen x + √3 cos x = R sen(x+φ) | Sí | Sí: 2 sen(x + 60°) ✓ | — |
| 15 | El techo para el ropero de 2,4 × 0,7 | Sí | Sí: 2,5 m ✓ | El recuadro Datos trae todos los números (5,76; 0,49; √6,25): regala la cuenta |

- **Las que mejor se entienden:** 03, 13 y 14.
- **Las que peor:** 06 (salto de pasos y explicación de B), 08 (falta seno = opuesto/hipotenusa) y 15 (los Datos regalan la cuenta).
- **¿Suben los niveles?** Un poco. El 3 es directo, el 8 pide hallar razones o signos, y el 14 trae alternativas y trampas. Pero en «tres ángulos» los ejercicios 10, 11 y 12 (y el Predice) dan todos tan C = 1: uno aprende a adivinar «1».
- **¿El recuadro «Datos» ayuda?** Ayuda cuando trae la fórmula. Regala la respuesta cuando trae el resultado numérico: 01 (sen 30°), 07 (la racionalización), 15 y el Predice de la idea 5 (√6,25 = 2,5).

## Lo que me trabó

- coseno-diferencia · 3 Predice: la captura solo muestra «Cargando…», no se ve la pregunta.
- coseno-diferencia · 6 En el mundo: el panel está dibujado dándole la espalda al Sol (sube hacia la derecha y los rayos vienen de la derecha); así el ángulo sería α + β.
- coseno-diferencia · 5 La regla: «sen α sen β» va turquesa en el dibujo y naranja en la fórmula; la etiqueta «cos α cos β» se monta sobre la línea OQ.
- tangente-suma · 1 Lee: la lámpara (cuadradito gris) no se reconoce, y el haz trasero se corta en el borde.
- tres-angulos · 1 Lee: el «banderín» no se reconoce; el palito parece un eje.
- tres-angulos · 5 La regla: dice «dos igualdades», pero solo escribe la de 180°; la de 90° no aparece.
- tangente-suma · 6 En el mundo: el mural no tiene dibujo, y θ no se conecta con α − β.
- tres-angulos · 6 En el mundo: A y B pasan a ser «giros» que suman 45°; cuesta ligarlo con el título.
- seno-suma · 2 Juega, coseno-diferencia · 2 Juega y tangente-suma · 2 Juega: α y β quedan lejos de sus arcos; en coseno-diferencia hay un triangulito rojo sin explicación.
- seno-suma · 5, coseno-diferencia · 5 y tangente-suma · 4: las fórmulas de ejemplo se cortan a mitad de un término («cos / 30°», «sen / β»).
- coseno-diferencia · 8 Ahora tú: repite los datos del «Ahora tú» de la idea 1.
- Tarjetas 01–15: ninguna trae dibujo.
- Tarjeta 06: el Resuelto salta los productos para llegar a sen 75°; la explicación de B no se entiende.
- Tarjeta 08: falta en Datos que sen = cateto opuesto/hipotenusa.
- Tarjetas 10, 11, 12 y tres-angulos · 3 Predice: todas dan tan C = 1.
- Tarjetas 01, 07 y 15, y una-sola-onda · 3 Predice: el recuadro Datos regala el resultado.

## Correcciones de la ronda 1 (10 dic 2026, cierre delegado)

Cada una con su prueba en `contenido/teoria/trigonometria/arcos-compuestos.test.js` («lector R1…» y «rótulos…»). Detalle
y hallazgos del auditor en `rutinas/auditoria/trigonometria.arcos-compuestos.md`.

- **coseno-diferencia · Predice («Cargando…»):** recapturada; la pregunta, los Datos y las cuatro opciones se ven bien.
  Fue la máquina cargada, no la unidad.
- **coseno-diferencia · En el mundo (panel de espaldas al Sol):** los rayos llegan ahora por la izquierda; el panel, que
  sube hacia la derecha, mira al Sol y el ángulo es α − β.
- **coseno-diferencia · La regla (colores y «cos α cos β» sobre OQ):** los rótulos de los tramos van en tinta (el tramo
  conserva su color de dirección; en la fórmula, cada factor el suyo) y «cos α cos β» va a la derecha de Q, lejos de OQ.
- **tangente-suma · Lee (lámpara):** un foco de pie con un solo haz; la escena ya no dibuja ejes que lo crucen.
- **tres-angulos · Lee (banderín):** cuelga de un cordel, con dos banderines vecinos; A y B arriba, C abajo.
- **tres-angulos · La regla:** la igualdad de 90° está escrita.
- **tangente-suma · En el mundo:** dibujo del mural con α, β y θ; el texto dice θ = α − β y la fórmula sale como
  fracción. **tres-angulos · En el mundo:** tres ángulos A, B y C con suma conocida, «como en el banderín», que aquí
  es 45°.
- **Juega de las ideas 1, 2 y 3 (α y β lejos de sus arcos; triangulito rojo):** arcos más grandes, los rótulos junto a
  su arco; la flechita del segundo giro se quitó.
- **Fórmulas cortadas a mitad de término (seno-suma 5, coseno-diferencia 5, tangente-suma 4):** «sen(45° + 30°)» y
  «cos(60° + 45°)» en la regla, fracciones apiladas en la tangente, cada cadena larga en su renglón. `ecuaciones-ancho`
  no marca ninguna partida dentro de un paréntesis ni en un operador.
- **coseno-diferencia · Ahora tú repetía la idea 1:** la idea 2 usa su propia sal; en ninguna semilla comparten razones.
- **Tarjetas sin dibujo:** no se agregaron. Las de las ideas 1, 2 y 4 son cuentas con razones o tangentes dadas, y un
  dibujo mostraría ángulos que el alumno debe hallar; cinco tarjetas de las ideas 1, 2, 3 y 5 (rueda, lámpara, ropero) ya
  traen el suyo, y se agregó el del ropero a la 14 de la idea 5. Decidido por la sesión, Gerson revisa después.
- **Tarjeta 06 (sen 75° − sen 15°):** el resuelto muestra los dos productos, después sen 75° y sen 15°, y la resta; B es
  ahora 0 (resta mal el paréntesis), un error real con su cuenta.
- **Tarjeta 08:** los Datos dicen que el seno es cateto opuesto entre hipotenusa.
- **Tarjetas 10, 11, 12 y Predice de tres-angulos (todo da 1):** los ejemplos 3, 8 y 14 cambian de datos (11/7, 18/13 y
  un C obtuso de 135°) y el 6 usa 5/2 y 7/3; el 14 ya no repite los datos de la Predice.
- **Tarjetas 01, 07 y 15 y Predice de una-sola-onda (Datos que regalan):** fuera «sen 30° = 1/2» (ahora la tabla de
  notables), «= 2 + √3» (ahora los productos para racionalizar), los cuadrados y la raíz del ropero, y «√6,25 = 2,5».
- **Niveles:** el nivel 3 de tres-angulos sube (el seno de un C obtuso); los demás niveles 3 ya piden cuadrantes,
  fórmulas al revés o el ángulo de observación.
- **Sin cambio:** que Mira de coseno-diferencia empiece con una suma (la resta se deduce en el paso 5 con el giro al
  revés, como dice la propuesta) y la letra O en Lee (agregada en la rueda).
