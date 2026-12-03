# Lector en frío: algebra.sistemas-de-ecuaciones

3 dic 2026, ronda 1. Un lector nuevo, solo con capturas a 390 px (`--entera --lector`), sin el código: los momentos de
las seis ideas y las tarjetas 3, 8 y 14 de cada una (18). Capturas: `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e13/algebra-cierre/lector/`. Su informe va tal cual (con un nivel
más en los títulos); al final, «Correcciones de la ronda 1». La auditoría del contrato está en
`rutinas/auditoria/algebra.sistemas-de-ecuaciones.md`.


Soy un alumno de 5.º de Juliaca. Miré solo las capturas en celular (tema claro). De Lee, Mira y «Así se resuelve» solo veo la primera tarjeta o el primer paso; lo digo una vez aquí y no lo cuento como falla.

### Parte 1: momentos

#### Idea 1: dos-rectas (Solución de un sistema)

- **1 Lee.** Veo dos boletas de una juguería con un vaso (jugo) y un triángulo (sándwich). El vaso sí lo reconozco como jugo; el triángulo verde no lo reconocería como sándwich sin leer la palabra. Me piden leer. No hay letras todavía.
- **2 Juega.** Un plano con un punto morado en (2; 2) que muevo con deslizadores; abajo, las dos boletas con esos precios: 2·2 + 2 = 6 ≠ 16 y 2 + 3·2 = 8 ≠ 18. x = precio del jugo, y = precio del sándwich. La misión es buscar el punto que cumpla las dos. Aprendí: el punto correcto tiene que dar 16 y 18 a la vez.
- **3 Predice.** Me muestran (5; 6) y (8; 0) en el plano y preguntan qué figura forman todos los pares que cumplen 2x + y = 16. Opciones: sueltos, curva, un punto, recta. Se entiende. Los dos puntos ya dibujados ayudan, pero no regalan la respuesta.
- **4 Mira.** Seis puntos alineados que bajan: cada vez que x sube 1, y baja 2. Aprendí: los pares de una boleta caen en una recta.
- **5 La regla.** Dos rectas (una continua, otra punteada) que se cruzan en (6; 4). Comprobé: 2·6 + 4 = 16 y 6 + 3·4 = 18. Bien. El texto se entiende.
- **6 En el mundo.** El oxímetro con dos luces. Se entiende la idea; la respuesta sería B (muchos pares posibles).
- **7 Así se resuelve.** 4x + 3y = 9; x − y = 4. Solo veo el paso 1.
- **8 Ahora tú.** **La pantalla dice solo «Cargando...».** No hay ejercicio. Falla.
- **Mi ejercicio:** ¿(3; 1) cumple x + y = 4 y 2x − y = 5? 3 + 1 = 4 sí; 6 − 1 = 5 sí. Es solución.

#### Idea 2: reduccion (Sustitución y reducción)

- **1 Lee.** Boletas del circo con monigotes grande (adulto) y chico (niño). Los reconozco por el tamaño.
- **2 Juega.** Tabla con filas, multiplicadores y la resta. Misión: que la x desaparezca. Queda −x + 2y = 2 con 1 y 1. Se entiende. Aprendí: multiplicando cada fila se puede igualar la x.
- **3 Predice.** **De pronto la fila 2 es 4x − 3y = 17**, ya no la boleta del circo (3 adultos y 1 niño, S/ 29). Dice «ahora las filas son…» pero no explica de dónde sale; me hizo dudar si es otro problema. (Comprobé que con 8 y 5 sí da 17, pero el alumno no sabe todavía los precios.) El recuadro «Datos» dice «3y y −3y son números opuestos con y»: la frase está rara y casi empuja a «sumarlas».
- **4 Mira.** Se suman las filas, la y se va: 6x = 48. Aprendí: con signos opuestos se suma.
- **5 La regla.** 3·fila 1 y 2·fila 2, resta 7y = 35, y = 5. Comprobé las cuentas: bien. Con x = 8, y = 5: 16 + 15 = 31 y 24 + 5 = 29. Bien.
- **6 En el mundo.** Densitometría. La pregunta de juguete: baja 3T + 2H, alta 2T + H; baja − 1,5·alta deja 0,5H. Respuesta B. Se entiende, aunque multiplicar por 1,5 no se vio antes.
- **7 Así se resuelve.** 4x + y = 0; 5x − y = −18. Solo paso 1.
- **8 Ahora tú.** x + 5y = −12; 3x − 5y = 44. Sumando: 4x = 32, x = 8 (opción D). **Nox dice «Multiplica entera la ecuación, total incluido»**, pero aquí no hay que multiplicar nada: basta sumar. La pista me despista.
- **Mi ejercicio:** x + y = 10; x − y = 4. Sumo: 2x = 14, x = 7, y = 3.

#### Idea 3: cramer (Regla de Cramer)

- **1 Lee.** Una pizarra (parece una tele con patas, pero dice «Frutas» y los pedidos; la reconozco como pizarra por el texto). Pedido A: 3 kg mango, 2 papaya, S/ 23; B: 1 y 4, S/ 21.
- **2 Juega.** **Aparece Δ = 5 y «Δ el aspa de los kilos» antes de que me expliquen qué es un aspa o un determinante.** No sé de dónde sale el 5 (después veo que es 3·3 − 2·2). También el deslizador de papaya marca 3 pero el botón está al extremo izquierdo, como si fuera el mínimo; el de mango marca 2 y está a la mitad. Comprobé los precios 5,4 y 3,4: bien.
- **3 Predice.** Los totales se duplican; ¿qué pasa con los precios? Datos: Δ = 10 y precios 5 y 4. Se entiende. Respuesta B.
- **4 Mira.** Δ no cambia porque solo usa los kilos. Aprendí: duplicar los totales duplica Δx y Δy, no Δ.
- **5 La regla.** Fórmulas x = Δx/Δ, y = Δy/Δ, Δ = a₁b₂ − a₂b₁. Dice que «Δx lleva los totales en la columna de x», pero en esta pantalla no se calcula ningún Δx con números; solo Δ = 10. Me quedé sin ver cómo se arma Δx (lo vi recién en la tarjeta 07).
- **6 En el mundo.** Cramer y la recta por dos puntos. Comprobé: m + n = 5, 3m + n = 9, Δ = −2, y = 2x + 3. La pregunta: (2; 1) y (2; 7) (opción B, Δ = 0). Bien.
- **7 Así se resuelve.** Δ de 2x − y = −7; 5x + 6y = 25. Solo paso 1. (Yo saco 12 + 5 = 17.)
- **8 Ahora tú.** Δ de 2x + y = −1; −3x − 3y = −6: 2·(−3) − (−3)·1 = −3. Opción C. Bien.
- **Mi ejercicio:** x + y = 5; x − y = 1. Δ = −1 − 1 = −2; Δx = 5·(−1) − 1·1 = −6; x = 3. Δy = 1·1 − 1·5 = −4; y = 2.

#### Idea 4: rouche (Una, ninguna o infinitas)

- **1 Lee.** Un cuaderno anillado con dos ventas. Lo reconozco. **Hay una raya suelta debajo del cuaderno, fuera de su borde.**
- **2 Juega.** Recta fija x + 2y = 6 y otra ax + 4y = 12 que gira con a. Con a = 0 se cruzan en (0; 3), Δ = 4. Misión: que no haya un solo cruce. «a: el número de x abajo» se entiende a medias («abajo» = segunda ecuación).
- **3 Predice.** 2x + 4y = 10. Datos: 2·(x + 2y) = 2x + 4y y 2·6 = 12. Me ayuda; la respuesta es «ninguna».
- **4 Mira.** Dos rectas paralelas, Δ = 1·4 − 2·2 = 0. Aprendí: Δ = 0 es misma inclinación.
- **5 La regla.** **La etiqueta «2x + 4y = 10» queda tachada por la recta continua**, y «x + 2y = 6» queda partida por el eje y. Se lee con esfuerzo. El texto y las razones a₁/a₂ = b₁/b₂ ≠ c₁/c₂ se entienden.
- **6 En el mundo.** Tomógrafo con un cuadro 2×2 (filas 5 y 9, columnas 6 y 8). Se entiende que una medida repite. Respuesta C (diagonal). Es un salto: cuatro incógnitas cuando yo venía con dos.
- **7 Así se resuelve.** 4x − y = −9; 12x − 3y = −24. Solo paso 1. (Yo: Δ = 0 y −27 ≠ −24, ninguna.)
- **8 Ahora tú.** −2x − 2y = 4; 4x + 4y = −9: Δ = 0; −8 ≠ −9, ninguna (A). Bien.
- **Mi ejercicio:** x + y = 3; 3x + 3y = 9. Δ = 3 − 3 = 0; 3·3 = 9: infinitas.

#### Idea 5: gauss (Tres incógnitas: Gauss)

- **1 Lee.** Tres monedas (S/ 1, S/ 2, S/ 5) y una nota: 12 monedas, suman S/ 30, las de 1 y 2 suman S/ 15. Reconozco las monedas.
- **2 Juega.** Elijo «a esta fila le resto otra». Con fila 2 − fila 1 queda y + 4z = 18. **Nunca veo la fila 3 completa en la tabla** (solo se ven las dos que elegí), así que no sé qué es «fila 3» hasta la regla.
- **3 Predice.** x + y + z = 6; 2x + 2y + 2z = 12; x − y + z = 2. Infinitas. Se entiende.
- **4 Mira.** **La etiqueta «fila 2 − 2·fila 1» se monta sobre la primera casilla de la tabla.** Aprendí: si una fila es múltiplo de otra, queda 0 = 0.
- **5 La regla.** El texto dice que con la primera se quita x de las otras dos y luego con la nueva segunda se quita y; **pero la tabla hace «fila 2 − fila 3»**, otro camino. No coincide con lo que dice el texto. Las cuentas sí: z = 3, y = 6, x = 3, y cumple las tres (3 + 12 + 15 = 30).
- **6 En el mundo.** Los Nueve capítulos. Comprobé 37/4, 17/4, 11/4 en la primera: 27,75 + 8,5 + 2,75 = 39. La pregunta: 3·(2x + 3y + z) − 2·(3x + 2y + z) = 5y + z = 24. Opción C. Bien.
- **7 Así se resuelve.** Solo paso 1. (Yo saco (−2; 4; −2).)
- **8 Ahora tú.** Probé las cuatro: solo (1; 5; 5) cumple las tres. D. Bien.
- **Mi ejercicio:** x + y + z = 6; y + z = 5; z = 3. y = 2, x = 1.

#### Idea 6: no-lineal (Sistemas no lineales)

- **1 Lee.** Un rectángulo con puntitos en el borde (postes) y medidas x, y. Como corral se entiende con el texto; sin texto vería solo un rectángulo. No dice que 20 m de malla es x + y = 10 (medio perímetro); eso me lo tengo que imaginar.
- **2 Juega.** Muevo el largo; con x = 9, y = 1, área 9 m². Misión: 21 m². Aprendí: el área cambia aunque la malla sea la misma.
- **3 Predice.** ¿Cuántos pares cumplen x + y = 10, xy = 21 si x puede ser menor que y? Dos. Se entiende.
- **4 Mira.** Se despeja y = 10 − x: x² − 10x + 21 = 0.
- **5 La regla.** Recta y curva punteada que se cortan en (3; 7) y (7; 3). **La etiqueta «(7; 3)» queda cruzada por la curva punteada.** El texto se entiende.
- **6 En el mundo.** Balanza tramposa: m = 400r y m·r = 441; «multiplicándolas sale m² = 400·441». **No entendí cómo se va la r al multiplicar** (yo multiplico y me queda m²·r = 400·441·r; hay que tachar r a los dos lados y eso no se dice). La pregunta: √(250·360) = 300, opción B.
- **7 Así se resuelve.** x + y = 15; xy = 56. Solo paso 1. (Yo: 7 y 8.)
- **8 Ahora tú.** x + y = −7; xy = 12: (−3; −4) y (−4; −3). D. Bien.
- **Mi ejercicio:** x + y = 6; xy = 8. x² − 6x + 8 = 0, (x − 2)(x − 4) = 0: (2; 4) y (4; 2).

### Parte 2: tarjetas de ejemplos

Ninguna de las 18 tarjetas tiene dibujo: todas son enunciado, «Datos», «Resuelto» y respuesta. No puedo opinar sobre el dibujo.

- **01 (Primero va x).** Qué piden: y en (−2; 7). Tengo todo. Lo sigo. Bien.
- **02 (Entradas al cine).** Piden el sistema. Lo sigo. «Con x = 10 e y = 8 se cumplen» aparece sin decir de dónde salen esos números; no estorba, pero sorprende. Cuentas bien.
- **03 (Un k que deja x = 3).** Lo sigo entero. Comprobé los distractores: bien. k = 3.
- **04 (Una letra despejada).** Fácil, bien. x = 4.
- **05 (Despejar primero).** Lo sigo; 6y + 3 + 4y = 10y + 3 bien. x = 5.
- **06 (Polos y gorras).** **Me pierdo en «5y = 75»:** falta la línea 2y + 20 + 3y = 95 → 5y + 20 = 95. Comprobé los distractores (17/27, 13, 23/33): bien.
- **07 (Armar Δx).** 7·3 − 11·1 = 10. Bien. Aquí recién entiendo cómo se arma Δx.
- **08 (Ordenar antes).** Bien, Δ = 5.
- **09 (Soluciones con fracción).** Tres determinantes bien; x = 1/2, y = 1; comprobé en las dos ecuaciones. Bien.
- **10 (Rectas paralelas).** **Me trabo en «3 − 2·4 = −5»:** solo se ve la cuenta de los totales; no se escribe que la izquierda (2x − 4y) − 2(x − 2y) da 0. «La segunda tiene x e y por 2» también se lee raro (quiere decir que sus números son el doble).
- **11 (Un k con infinitas).** Bien, k = 9.
- **12 (El total que no puede ser).** Bien, c = 14. Pequeña duda: con c = 0 la razón c₁/c₂ = 7/0 no existe, y el «Datos» solo da la regla con razones.
- **13 (Quitar la x).** Bien. y + 2z = 5.
- **14 (Con un múltiplo).** **Me pierdo en «1 − 6 = −5»:** no dice que es la columna de y, ni que la x da 3 − 3 = 0. Las cuentas están bien: −5y + 5z = 4.
- **15 (Una fila que sobra).** Comprobé (1; 0; 3) y (2; 1; 1): cumplen las tres. «Sobran letras» se lee raro (sobra una ecuación). Respuesta D bien.
- **16 (Una y = x²).** El primer renglón ya dice «x es 2 o −2» antes de factorizar; la factorización llega después. Respuesta bien. Las letras x e y no tienen color aquí.
- **17 (El producto sin resolver).** Bien, xy = 20.
- **18 (Raíces no reales).** Usa la palabra «discriminante», que el «Datos» no nombra (solo escribe u² − 4v). Cuentas bien, k < −1. La y no tiene color y la x sí.

**Las 3 que mejor se entienden:** 03, 09, 13.
**Las 3 que peor:** 14, 10, 06.
**¿Suben los niveles?** Sí: en cada idea, la 3 es de un paso, la 8 junta dos pasos y la 14 trae alternativas con errores típicos explicados.
**El recuadro «Datos»:** ayuda; trae la fórmula que hace falta sin dar el número. No regala respuestas. Solo en 18 le falta el nombre «discriminante».

### Lo que me trabó

- dos-rectas, pantalla 8 (Ahora tú): solo dice «Cargando...», no hay ejercicio.
- dos-rectas, pantalla 1 (Lee): el triángulo verde no se reconoce como sándwich sin la palabra.
- reduccion, pantalla 3 (Predice): la fila 2 cambia a 4x − 3y = 17 sin explicar de dónde sale; el «Datos» («números opuestos con y») está mal redactado.
- reduccion, pantalla 8 (Ahora tú): Nox dice «multiplica entera la ecuación», pero aquí basta sumar.
- cramer, pantalla 2 (Juega): aparece Δ = 5 y «el aspa» antes de explicar qué son; el deslizador de papaya marca 3 con el botón en el extremo izquierdo.
- cramer, pantalla 5 (La regla): habla de Δx pero no lo calcula con números.
- rouche, pantalla 1 (Lee): una raya suelta debajo del cuaderno.
- rouche, pantalla 5 (La regla): la etiqueta «2x + 4y = 10» queda tachada por la recta y «x + 2y = 6» la parte el eje y.
- rouche, pantalla 6 (En el mundo): el tomógrafo salta a un cuadro de cuatro incógnitas.
- gauss, pantalla 2 (Juega): nunca se ve la fila 3 completa.
- gauss, pantalla 4 (Mira): la etiqueta «fila 2 − 2·fila 1» se monta sobre la tabla.
- gauss, pantalla 5 (La regla): el texto dice «con la primera se quita x», pero la tabla hace «fila 2 − fila 3».
- no-lineal, pantalla 1 (Lee): no se dice que 20 m de malla da x + y = 10.
- no-lineal, pantalla 5 (La regla): la etiqueta «(7; 3)» queda cruzada por la curva.
- no-lineal, pantalla 6 (En el mundo): «multiplicándolas sale m² = 400·441» sin decir cómo se va la r.
- tarjeta 06: falta el paso 5y + 20 = 95 antes de 5y = 75.
- tarjeta 10: «3 − 2·4 = −5» no muestra que la izquierda da 0; «tiene x e y por 2» se lee raro.
- tarjeta 14: «1 − 6 = −5» no dice que es la columna de y, ni muestra la x.
- tarjeta 15: «sobran letras» se lee raro (sobra una ecuación).
- tarjeta 16: el primer renglón da x = ±2 antes de factorizar; x e y sin color.
- tarjeta 18: usa «discriminante» sin que «Datos» lo nombre; y sin color y x con color.
- tarjetas 01 a 18: ninguna tiene dibujo.

## Correcciones de la ronda 1

| Lo que trabó | Cómo quedó |
|---|---|
| dos-rectas, Ahora tú: «Cargando...» | No era falla: la captura salió antes de tiempo. Carga en unos 5 s, sin errores de consola; la captura nueva muestra el ejercicio. |
| dos-rectas, Lee: el sándwich no se reconoce | Pan con tapa en arco, lechuga y relleno (sigue marcado de prueba para Gerson). |
| reduccion, Predice: la fila 2 cambia sin explicar; «Datos» mal redactado | «Otro sistema, ya sin boletas: la fila 1 sigue igual y la fila 2 cambia»; dato: «Sumar o restar dos ecuaciones es sumar o restar sus lados: el izquierdo con el izquierdo y el derecho con el derecho». |
| reduccion, Ahora tú: Nox dice «multiplica» | «Quita una letra: suma, resta o reemplaza, con ecuaciones enteras.» |
| cramer, Juega: Δ y el aspa sin explicar; deslizador de papaya | La lectura muestra la cuenta del aspa (Δ = 3·3 − 2·2 = 5). El deslizador estaba bien (empieza en su mínimo, 3). |
| cramer, regla: Δx sin números | La ecuación calcula Δx = 23·4 − 21·2 = 50, x = 5; Δy = 40, y = 4. |
| rouche, Lee: raya suelta | El cuaderno tiene 5 renglones; ya no sale la sexta raya. |
| rouche, regla: rótulos tachados | Ventana más ancha y rótulos movidos; una prueba exige rótulos sin líneas encima. |
| rouche, En el mundo: salto a cuatro incógnitas | Se dice que cada casilla del cuadro es una incógnita. |
| gauss, Juega: la fila 3 no se ve | El juego muestra siempre F1, F2, F3 y la fila de la resta. |
| gauss, Mira: rótulo sobre la tabla | Filas F1, F2, F3 y rótulos «F2 − 2F1», «F3 − F1», que caben en la columna. |
| gauss, regla: texto y tabla no coinciden | Texto «hasta formar una escalera» y tabla F1, F2 − F1, F2 − F3. |
| no-lineal, Lee: 20 m no da x + y = 10 | La tarjeta dice el medio perímetro y escribe x + y = 10. |
| no-lineal, regla: «(7; 3)» cruzado | Rótulo movido abajo a la izquierda del punto, sin trazos encima. |
| no-lineal, En el mundo: cómo se va la r | Con r = m/400 en renglones aparte, se ve cómo se cancela. |
| tarjeta 06: falta 5y + 20 = 95 | La ecuación trae 2y + 20 + 3y = 95 y 5y + 20 = 95. |
| tarjeta 10 | Δ = 0 y la cuenta entera (2x − 4y) − 2(x − 2y) = 3 − 2·4: la izquierda da 0. |
| tarjeta 12: c = 0 | Los datos agregan la regla con Δ y la fila que queda. |
| tarjeta 14 | La resta va columna por columna (x: 3 − 3 = 0; y: 1 − 6 = −5…). |
| tarjeta 15: «sobran letras» | «La tercera no agrega nada»; el dato nuevo clasifica por la fila que sale al escalonar. |
| tarjeta 16 | Factoriza primero (a² − b² = (a − b)(a + b) en Datos) y después x = ±2; x e y con color. |
| tarjeta 18 | Dato «El discriminante de x² + ux + v = 0 es u² − 4v»; x e y con color. |
| tarjetas sin dibujo | Se quedan así: el método no pide figura en cada ejemplo (decisión en la propuesta). |
