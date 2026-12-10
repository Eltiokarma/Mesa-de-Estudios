# Lector en frío: Transformaciones y series trigonométricas

Ronda 1 (10 dic 2026). Lector delegado: alumno de 5.º de Juliaca que no conoce la app. Solo vi las capturas de celular en
modo claro (`claro-cel-<idea>-N-*.png`) y las 18 tarjetas de `lector/NN.png`. De Lee, Mira y «Así se resuelve» solo veo
la primera tarjeta o el primer paso; lo digo una vez aquí y no lo cuento como falla.

## Parte 1: momentos

### 1. Suma a producto (flechas-rombo)

- **Lee.** Una rueda de la fortuna: la reconozco sin leer (aro, rayos, canastillas grises, patas). Dos puntos rojos P y Q
  en el aro, M negro en medio de la cuerda, palitos naranjas de altura. α y β son los ángulos de P y Q. Entiendo: altura
  = seno, avance = coseno.
- **Juega.** Muevo Q (deslizador «ángulo β de Q») con P fijo en 30°. Arriba sale «altura de M = 0,75» y «sen α + sen β
  = 1,5: el doble». Cuentas bien (sen 30° + sen 90° = 1,5). Misión: M en el centro (Q al frente de P, en 210°).
  Aprendí: la suma de las dos alturas es el doble de la altura de M. Duda: la letra β del dibujo queda pegada al palito
  de M, parece que β nombra la altura de M.
- **Predice.** P en 100°, Q en 20°, ¿qué pasa con la suma de alturas si las dos se juntan en 60°? Calculé: 0,985 + 0,342
  = 1,33 contra 2·0,866 = 1,73, sube (C). Bien planteada. Duda chica: en Juega P era la de abajo y aquí P es la de arriba
  a la izquierda; cambian de papel.
- **Mira** (paso 1/6). M es el punto medio y su altura es el promedio: sen 100° + sen 20° = 2·(altura de M). Claro.
- **La regla.** sen α + sen β = 2 sen(semisuma) cos(semidiferencia), y la de cosenos. El dibujo muestra 60° (semisuma) y
  40° (semidiferencia) y un «1» de radio. No entendí bien el tramo turquesa que sale de P: no sé si mide OM o qué.
  En el celular la fórmula se parte: «2 sen (α+β)/2» y abajo, sola, «cos (α−β)/2».
- **En el mundo.** Guitarra: dos notas de 440 y 444 laten. Pregunta 330 y 334 → se oye 332 (A). Bien. Salto: aquí α y β
  dejan de ser ángulos de una rueda y pasan a ser «notas»; no se dice cómo.
- **Así se resuelve** (paso 1). sen 105° + sen 15°. Comprobé: 2 sen 60° cos 45° = √6/2.
- **Ahora tú.** cos 50° + cos 10° = 2 cos 30° cos 20° (A). Bien.
- **Mi ejercicio:** sen 80° + sen 40° = 2 sen 60° cos 20° = √3 cos 20°.

### 2. Resta a producto (restas-producto)

- **Lee.** Rueda de bicicleta volteada: reconozco una rueda con rayos; que sea de bicicleta y esté volteada, no. Los
  «reflectores» son solo puntos rojos, no parecen reflectores. **Falla:** en el dibujo la letra β está junto al arco que
  llega a P y α junto a Q, pero el texto dice que P giró α y Q giró β. Parecen cruzadas.
- **Juega.** α = 60°, β = 10°: sen α − sen β ≈ 0,69 (comprobé 0,866 − 0,174). Tramo naranja = resta de alturas,
  turquesa = resta de avances. Misión: que P quede 0,5 más arriba. Aprendí: la resta cambia aunque la separación sea la
  misma.
- **Predice.** P 50°, Q 10° (0,59, correcto). Giran 70°: P 120°, Q 80°. sen 120° − sen 80° = −0,12, P queda más abajo
  (D). Buena pregunta.
- **Mira** (paso 1/5). **Falla de dibujo:** la rueda está más grande, se sale por la derecha de la tarjeta y el botón de
  lupa queda encima del aro. Hay un palito naranja suelto sobre P que no sé qué es.
- **La regla.** sen α − sen β = 2 cos(semisuma) sen(semidiferencia); cos α − cos β = −2 sen sen. **Falla de dibujo:** el
  aro de abajo se monta sobre la primera línea del texto («Una resta de dos senos…») y la lupa tapa el aro. El «20°» está
  lejos de su arco.
- **En el mundo.** Solsticio: sen 10° − sen 0° = 2 cos 5° sen 5° y sen 90° − sen 80° = 2 cos 85° sen 5° (bien).
  Pregunta: 40°→50° cambia más (A, semisuma menor). Me gustó.
- **Así se resuelve** (paso 1). sen 105° − sen 15° = 2 cos 60° sen 45° = √2/2.
- **Ahora tú.** cos 50° − cos 10° = −2 sen 30° sen 20° (B). Bien.
- **Mi ejercicio:** cos 20° − cos 80° = −2 sen 50° sen(−30°) = sen 50°.

### 3. Cocientes y factor común (cocientes)

- **Lee.** Rueda de la fortuna con un reflector en O apuntando a M (línea punteada). El reflector no se dibuja: solo la
  línea. Inclinación del haz = altura de M ÷ avance de M.
- **Juega.** α = 50°, β = 20°: «alturas ÷ avances ≈ 0,7 = tan 35°». Bien. Dudas: la misión dice «la división» sin decir
  cuál (¿la de M o la de las sumas?). Las etiquetas M y Q se enciman («MQ»). Los deslizadores confunden: α = 50° tiene la
  bolita casi al inicio y β = 20° casi al final, como si tuvieran rangos distintos.
- **Predice.** P 20°, Q 200°: alturas suman 0 y avances suman 0, 0/0 no existe (A). La trampa (tan 110°) está bien.
- **Mira** (paso 1/5). M cae en el centro, las dos sumas valen cero. Claro.
- **La regla.** (sen α + sen β)/(cos α + cos β) = tan(semisuma) y (sen α − sen β)/(cos α + cos β) = tan(semidiferencia).
  **Duda de contenido:** dice que donde el factor vale cero «el cociente es cero entre cero». Si se anula el coseno de la
  semisuma (α = 100°, β = 80°) el de arriba vale 1,97 y abajo 0: no es 0/0. El «Vale si» lo dice mejor.
- **En el mundo.** Cerro Dominador: el espejo mira a la semisuma. Sol a 70° y torre a 10° → 40° (B). Bien.
- **Así se resuelve** (paso 1). (sen 105° + sen 15°)/(cos 105° + cos 15°) = tan 60° = √3.
- **Ahora tú.** (sen 6x + sen 2x)/(cos 6x + cos 2x) = tan 4x (C).
- **Mi ejercicio:** (sen 50° + sen 10°)/(cos 50° + cos 10°) = tan 30° = √3/3.

### 4. Producto a suma (producto-suma)

- **Lee.** Rueda de bicicleta; la «válvula» no la reconozco en el dibujo (solo un punto negro M con un rectanguito gris
  apenas visible). P en α+β y Q en α−β.
- **Juega.** α = 45°, β = 45°: 2 sen α cos β = 1 = sen 90° + sen 0°. Bien. Misión 1,5 (se logra con α = 60°, β = 30°).
  Otra vez los deslizadores: los dos dicen 45° pero una bolita está al inicio y la otra al final.
- **Predice.** 2 cos 45° cos 30° = cos 75° + cos 15° (D). Bien, y el dibujo pinta los avances en turquesa.
- **Mira** (paso 1/5). Explica el caso seno: 2 sen 45° cos 30° = sen 75° + sen 15°. Claro.
- **La regla.** Tres fórmulas (sen·cos, cos·cos, sen·sen). Clara.
- **En el mundo.** Radio AM: 1000 kHz con silbido de 3 kHz → 1003 y 997 (C). Bien. La frase «ocupa un poco más que la
  frecuencia que anuncia» me dejó dudando.
- **Así se resuelve** (paso 1). 2 sen 105° cos 15° = sen 120° + sen 90° = √3/2 + 1.
- **Ahora tú.** 2 cos 40° cos 20° = cos 60° + cos 20° (A).
- **Mi ejercicio:** 2 sen 50° sen 10° = cos 40° − cos 60° = cos 40° − 1/2.

### 5. Sumas con paso constante (cadena-flechas)

- **Lee.** Rueda de la fortuna con 4 puntos rojos seguidos, palitos naranjas, «1.ª» y la r. Se entiende.
- **Juega.** α = 10°, r = 30°, n = 3: «3 alturas suman ≈ 1,76, ángulo medio 40°» (comprobé 0,174 + 0,643 + 0,940).
  Misión: con 5 canastillas, la mayor suma. Aprendí: conviene que el ángulo medio quede en 90°.
- **Predice.** 8 canastillas cada 45°, primera en 10°: suman 0 (A). **Falla de dibujo:** la rueda tiene 8 cajitas grises
  (canastillas) y los 8 puntos rojos caen entre ellas, no encima. ¿Cuáles son las canastillas, las cajas o los puntos?
- **Mira** (paso 1/5). Se multiplica cada término por 2 sen 10°. Claro.
- **La regla.** Fórmula del cociente sen(nr/2)/sen(r/2) · sen(semisuma) y n = (β−α)/r + 1. **Falla:** en el celular la
  primera línea termina en «+ sen» y la β pasa a la línea siguiente, pegada al «=». Leí «β = …» como si β fuera el
  resultado. Además aquí β es el último ángulo, y en las ideas 1 a 4 β era el segundo ángulo.
- **En el mundo.** Trifásica: sen 180°/sen 60° · sen(x+120°) = 0. Seis con paso 60° → cero (C). Bien.
- **Así se resuelve** (paso 1). sen 20° + … + sen 100° (n = 5, r = 20°) = sen 50°/sen 10° · sen 60°.
- **Ahora tú.** Ángulo medio de cos 5° + … + cos 205° = 105° (D).
- **Mi ejercicio:** cos 10° + cos 30° + cos 50° = sen 30°/sen 10° · cos 30° = √3/(4 sen 10°).

### 6. Productos que se doblan (doblar-y-doblar)

- **Lee.** Rueda con tres puntos en x, 2x, 4x y sus avances turquesa. Los «focos» no se ven como focos, son puntos.
- **Juega.** x = 25°, 2 focos: producto de avances ≈ 0,583 = sen 100°/(4 sen 25°) (comprobé). Botones de ángulo y
  deslizador de focos. Misión producto 0: con x = 45° (2x = 90°). Aprendí: el producto es un seno partido entre otro.
- **Predice.** cos 20° cos 40° cos 80° = 1/8 (B). El dato del foco de 160° ayuda. Bien.
- **Mira** (paso 1/5). Seno de ayuda sen 20°. Claro.
- **La regla.** cos x · cos 2x ⋯ cos 2ⁿ⁻¹x = sen 2ⁿx / (2ⁿ sen x). Se parte en el celular: «⋯ cos» y abajo «2ⁿ⁻¹x».
- **En el mundo.** Viète: 2/π = cos 45° · cos 22,5° · cos 11,25° ⋯. Tres factores → 1/(8 sen 11,25°) (C). Me gustó.
- **Así se resuelve** (paso 1). cos 72° cos 144° = sen 288°/(4 sen 72°) = −1/4.
- **Ahora tú.** cos 3x cos 6x = sen 12x/(4 sen 3x) (C).
- **Mi ejercicio:** cos 36° · cos 72° = sen 144°/(4 sen 36°) = 1/4.

## Parte 2: tarjetas de ejemplos (lector/01 a 18)

Ninguna tarjeta trae dibujo; solo enunciado, Datos, Resuelto y respuesta. Comprobé todas las cuentas y salen.

| Tarjeta | ¿Qué piden? | ¿Alcanza con lo dado? | Me pierdo en | Algo raro |
|---|---|---|---|---|
| 01 (3) | cos 80° + cos 20° a producto | Sí | — | — |
| 02 (8) | sen 50° + cos 20° | Sí | — | «+ sen / 70°» partido en dos líneas |
| 03 (14) | sen α + sen β con α+β = 120° | Sí | — | — |
| 04 (3) | sen 7x − sen 3x | Sí | — | — |
| 05 (8) | cos 2x − cos 6x | Sí | — | «sen / 2x» partido |
| 06 (14) | cos α − cos β si α+β = 180° | Sí | — | fórmula partida tras «−2 sen 90°» |
| 07 (3) | cociente con resta arriba | Sí | — | — |
| 08 (8) | (cos x − cos 5x)/(sen 5x + sen x) | Sí (sobra cot) | — | — |
| 09 (14) | cociente con α+β = 120° | Sí | — | el dato tan 120° = −√3 arma la trampa C |
| 10 (3) | 2 sen 40° sen 10° como resta | Sí | — | «− cos / 50°» partido |
| 11 (8) | sen 105° sen 15° | Sí | — | «− cos / 120°» partido |
| 12 (14) | cociente de productos | Sí (sobra cot) | — | — |
| 13 (3) | escribir los términos | Sí | — | «+ sen / 90°» partido |
| 14 (8) | sen x + sen 3x + sen 5x + sen 7x | Sí | Línea 2: sale «sen 4x / sen x» sin mostrar que nr/2 = 4x y r/2 = x | — |
| 15 (14) | último ángulo y ángulo medio | Sí | — | la respuesta sale en rojo y no en morado como las demás |
| 16 (3) | sen 20° cos 20° | Sí | — | — |
| 17 (8) | sen 10° cos 10° cos 20° cos 40° | Sí | — | — |
| 18 (14) | con el seno al final | Sí | Salta de «…/2» a «sen 80°/16» sin pasos intermedios (en 17 sí estaban) | — |

- **Mejor se entienden:** 17 (cada duplicación a la vista), 15 (explica cada alternativa con la cuenta), 05 (el signo
  doble bien contado).
- **Peor se entienden:** 14 (no muestra de dónde sale sen 4x / sen x), 18 (salta tres pasos), 06 (la fórmula partida y
  la alternativa D cuesta).
- **Niveles:** sí suben. Las de nivel 3 aplican una fórmula, las de 8 piden un truco (complemento, signo, cuadrado) y las
  de 14 traen alternativas con errores típicos.
- **Recuadro «Datos»:** ayuda, porque trae la fórmula exacta y no hay que haberla memorizado. A veces sobra algo (cot en
  08 y 12) y en 09 el dato tan 120° casi regala la trampa. No regala la respuesta.

## Lo que me trabó

- restas-producto, Lee: las letras α y β del dibujo parecen cruzadas (β junto a P y α junto a Q).
- restas-producto, Mira: la rueda se sale por la derecha y la lupa queda encima del aro; palito naranja suelto sobre P.
- restas-producto, La regla: el aro se monta sobre la primera línea del texto y la lupa tapa la rueda.
- cadena-flechas, Predice: los 8 puntos rojos caen entre las 8 cajitas grises; no sé cuáles son las canastillas.
- cadena-flechas, La regla: la fórmula se parte en «+ sen | β =»; β parece el resultado.
- cocientes, La regla: dice que donde el factor vale cero el cociente es 0/0; si se anula cos de la semisuma no es 0/0.
- cocientes, Juega: la misión no dice qué división; «M» y «Q» encimadas.
- cocientes y producto-suma, Juega: deslizadores con el mismo valor y la bolita en lugares distintos.
- producto-suma, Lee: la válvula no se reconoce en el dibujo.
- restas-producto, Lee: la rueda no parece de bicicleta y los reflectores son solo puntos.
- flechas-rombo, Juega: la β queda pegada al palito de M.
- flechas-rombo, La regla: no entendí el tramo turquesa que sale de P.
- flechas-rombo, En el mundo: salto de ángulos de rueda a notas musicales sin explicar.
- flechas-rombo, doblar-y-doblar, La regla: fórmulas partidas en el celular (el «cos» de la semidiferencia y «cos 2ⁿ⁻¹x»).
- Tarjeta 14: no muestra que nr/2 = 4x y r/2 = x.
- Tarjeta 18: salta de «…/2» a «sen 80°/16».
- Tarjetas 02, 05, 06, 10, 11 y 13: fórmulas del Resuelto partidas a media expresión.
- Tarjeta 15: la respuesta cambia de color (rojo en vez de morado).
- Tarjetas 01 a 18: ninguna trae dibujo.

## Correcciones de la ronda 1

10 dic 2026, auditor del cierre delegado. Cada arreglo tiene su prueba en
`contenido/teoria/trigonometria/transformaciones-trigonometricas.test.js` («correcciones del lector en frío, ronda 1»).

| Lo que señaló el lector | Qué se hizo |
| --- | --- |
| cocientes, La regla: «donde el factor vale cero el cociente es 0/0» no vale si se anula el coseno de la semisuma (α = 100°, β = 80°) | La regla ahora dice: los ángulos donde el denominador vale cero quedan excluidos y ahí el cociente no existe, sea cero entre cero o un número entre cero |
| restas-producto, Lee: α y β parecían cruzadas | El dibujo va sin arcos y rotula los puntos «P: α» y «Q: β» |
| flechas-rombo, Juega: la β quedaba pegada a la altura de M | Igual: sin arcos, con «P: α» y «Q: β» en los puntos |
| restas-producto, Mira y La regla: la rueda se salía por la derecha y se montaba sobre el texto | El dibujo usa la ventana de toda la rueda (se quitó el recorte) |
| cocientes, Juega: «M» y «Q» encimadas; la misión no decía qué división | M va a la izquierda de su punto; la misión dice «alturas ÷ avances» |
| cadena-flechas: β era el último ángulo aquí y el segundo en las ideas 1 a 4 | El último ángulo de una lista se llama u (letra nueva en `letras`, también en los Datos de la práctica); la regla va en tres renglones y ya no se parte en «+ sen │ β =» |
| cadena-flechas, Predice: los puntos caían entre las cajitas | Las ocho canastillas van en 22,5° + 45°·k, sobre las cabinas que dibuja la rueda (8 · sen 22,5° ≈ 3,06; las de arriba ≈ 2,61) |
| doblar-y-doblar, La regla, partida en «⋯ cos │ 2ⁿ⁻¹x» | Dos renglones: el producto y «= sen 2ⁿx / (2ⁿ sen x)» |
| Tarjetas 02, 05, 10, 11 y 13: «sen │ 70°» partido | En todas las ecuaciones de la unidad (521 lugares) la razón va pegada a su ángulo con espacio duro: un renglón se puede partir entre dos factores, nunca entre «sen» y su ángulo |
| Tarjeta 14: no mostraba de dónde salen sen 4x y sen x | Paso nuevo: la mitad de 4 por 2x es 4x; la mitad del paso, x |
| Tarjeta 18: saltaba de «…/2» a «sen 80°/16» | Los cuatro pasos a la vista: /2, /4, /8, /16 |
| flechas-rombo, En el mundo: salto de ángulos a notas | El párrafo dice que cada nota es el seno de un ángulo que da unas 440 vueltas por segundo |
| producto-suma, En el mundo: «ocupa un poco más que la frecuencia que anuncia» | «ocupa una franja a los dos lados de la frecuencia que anuncia» |

**No se cambió (con su motivo):**
- **Tarjeta 15, respuesta en carmín:** la respuesta es un ángulo, y en la rama los ángulos van en carmín (`docs/molde-unidad.md`
  §5b: la respuesta lleva el color de su magnitud). Es igual en el ejemplo 11 de cocientes.
- **Deslizadores con el mismo valor y la bolita en otro lugar** (cocientes, producto-suma): tienen rangos distintos a
  propósito, para que la misión tenga una sola respuesta y el juego no muestre la Predice. Que el control diga su mínimo y
  su máximo es un cambio de `app/`: queda para Gerson.
- **Válvula, rueda de bicicleta, reflectores y focos que no se reconocen:** son dibujos de prueba de la pieza `trig-pos`
  (sin cambios en esta etapa, `docs/plan-calidad.md`, M4). Gerson decide si se encargan.
- **flechas-rombo y restas-producto, La regla:** a 390 px el producto «2 sen (α + β)/2 · cos (α − β)/2» pasa a un segundo
  renglón entre sus dos factores. `ecuaciones-ancho` lo da por bueno (61 pantallas, 384 renglones, nada partido en mal
  sitio). Partir cada fórmula en dos renglones pondría el «=» al inicio de un renglón; se deja.
- **Tarjeta 06** («cos α − cos β = −2 sen 90° · sen…», partida entre factores) y **09** (el dato tan 120° = −√3, que arma
  el distractor C): la primera parte entre factores; el dato de la segunda es un valor de tabla, no la respuesta.
- **P y Q cambian de lugar entre Juega y Predice** (flechas-rombo): en cada caso, P es la del ángulo α. Se deja.

Al cerrar, `ecuaciones-ancho` a 390 px dio dos más (el ejemplo 3 de cadena-flechas, «sen 15° + … + sen 115°», partido
después de «+», y el paso nuevo del ejemplo 14 de doblar-y-doblar, partido después de «=»). El 3 pasó a «sen x + sen 4x + … +
sen 10x» y el 14 va en tres igualdades separadas. Resultado: 61 pantallas, 386 renglones, ninguna ecuación partida en mal
sitio. Validador con `calidad: 2` simulada en 200 semillas: 0 avisos.
