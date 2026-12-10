# Lector en frío: Álgebra · Inecuaciones con dos variables y programación lineal

Lector: alumno de 5.º de Juliaca, sin conocer la app. Solo vi capturas PNG (celular, tema claro). De Lee, Mira y «Así se resuelve» solo veo la primera tarjeta o el primer paso: lo digo aquí una vez y no lo cuento como falla.

## Parte 1: momentos

### Idea 1 · semiplano («Una inecuación, medio plano»)

- **Lee.** Un carrito con techo, dos ruedas y dos termos: uno naranja (emoliente, x litros) y uno verde (quinua, y litros), y un cartel que dice «Carga a lo más 10 litros en total». Sin el texto reconozco un carrito con dos termos. Se entiende: x son los litros de emoliente e y los de quinua.
- **Juega.** Plano con la recta que baja de (0; 10) a (10; 0), un punto en (3; 2) y dos deslizadores. La misión es llenar justo hasta 10 litros. Debajo dice «3 + 2 = 5 ≤ 10: el plan cumple». La leyenda explica la recta, y el punto relleno o hueco. Aprendí que cada plan es un punto y que los planes justos están sobre la recta. El eje x llega a 12 aunque el carrito carga 10, pero no molesta.
- **Predice.** Recta x − y = 2 con los puntos (1; 6) y (6; 1), sin sombra. Pregunta de qué lado quedan los planes con x − y ≥ 2. Se entiende, y Nox me sugiere reemplazar cada punto. Respuesta: B.
- **Mira (paso 1).** La recta x − y = 2 pasa por (2; 0) y (6; 4). Comprobé: 6 − 4 = 2.
- **La regla.** La sombra queda debajo de la recta, con «(6; 1) cumple» y «(1; 6) no cumple». El texto explica el semiplano, el borde, el punto de prueba, «a lo más» y «por lo menos», y el «Vale si» dice cuándo la recta va continua o discontinua. Se entiende bien.
- **En el mundo.** La mochila no debe pasar del 10 % del peso del alumno, o sea y ≤ 0,1x. Avisa que (0; 0) está sobre el borde y no sirve de prueba, y eso me gustó. Pregunta: 50 kg con mochila de 6 kg. La décima de 50 es 5 y 6 > 5, así que la respuesta es C.
- **Así se resuelve.** Con 2x − y ≥ 9 pruebo los puntos: (2; 5) da −1, (3; 2) da 4, (2; 6) da −2 y (6; 1) da 11. Solo (6; 1) cumple, y es el único, como dice el paso 1.
- **Ahora tú.** Con 2x + y ≤ 3 solo cumple (0; 0), que da 0. Bien.
- Dudas: ninguna seria.
- **Mi ejercicio.** ¿(2; 3) cumple 3x + 2y ≥ 10? 6 + 6 = 12 ≥ 10: sí, está en el semiplano.

### Idea 2 · region-factible («Lo que cumple todo junto»)

- **Lee.** El mismo carrito, ahora con el cartel «Límites: 10 litros, 140 min de hornilla». El texto dice que un litro de emoliente toma 10 minutos y uno de quinua, 20.
- **Juega.** Dos rectas, «litros» y «hornilla», que se cruzan en (6; 4), y el punto en (2; 3). Debajo dice **«Litros: 5 ≤ 10. Hornilla: 8 ≤ 14»**. Aquí me trabé: leí 140 minutos, y 2 litros de emoliente con 3 de quinua dan 20 + 60 = 80 minutos, no 8 ≤ 14. Nadie me dijo que se dividió todo entre 10 (x + 2y ≤ 14). La misión, dejar las dos restricciones en su límite, se cumple en (6; 4). En la zona no hay sombra: debo adivinar qué lado vale.
- **Predice.** **La captura no cargó**: solo se ve «Abriendo la teoría...». No pude ver la pregunta.
- **Mira (paso 1).** Solo la recta x + y = 10, con el texto «valen los planes del lado del origen». Bien.
- **La regla.** La región sombreada tiene vértices (0; 0), (8; 0), (8; 2), (6; 4) y (0; 7), y hay una recta vertical en x = 8. **La restricción x ≤ 8 aparece aquí por primera vez**: en Lee y en Juega solo había litros y hornilla, y no sé de dónde sale (quizá de una tarjeta de Lee que no vi). Además, la etiqueta «(8; 0)» queda tachada por la recta x + y = 10. El texto sobre el vértice («cruce de dos bordes que además cumple lo demás») se entiende.
- **En el mundo.** Octógonos. Las galletas tienen 9 g de azúcar (< 10, cumple) y 420 mg de sodio (≥ 400, falla), así que la respuesta es A. Bien explicado.
- **Así se resuelve.** Con x + y ≤ 9, x + 2y ≤ 15 y x ≥ 2: (2; 7) falla la segunda (16), (6; 4) falla la primera (10) y (0; 0) falla x ≥ 2. Queda (3; 1).
- **Ahora tú.** Con x + y ≤ 9, x + 3y ≤ 11 y x ≥ 1: (3; 3) da 12 y falla. La respuesta es (2; 2). El consejo de Nox («un cruce solo es vértice si cumple todo») no tiene que ver con esta pregunta, que es sobre puntos y no sobre vértices.
- **Aprendí:** la región factible es lo que cumple todas las restricciones a la vez.
- **Mi ejercicio.** Con x + y ≤ 5, y ≤ 3, x ≥ 0 e y ≥ 0, los vértices son (0; 0), (5; 0), (2; 3) y (0; 3).

### Idea 3 · funcion-objetivo («Posible no es lo mejor»)

- **Lee.** El carrito con el cartel «Gano S/ 3 por litro de emoliente, S/ 4 por litro de quinua». Claro.
- **Juega.** Región sombreada sin bordes dibujados, punto en (2; 2), y debajo «Z = 3·2 + 4·2 = 14 soles». La misión es Z = 24 con las dos bebidas: (4; 3) da 12 + 12. Bien. La sombra es la misma región de la idea 2, aunque aquí no se ven sus rectas.
- **Predice.** La recta Z = 24 pasa por (0; 6), (4; 3) y (8; 0). Pregunta dónde quedan los planes con Z = 36. **El recuadro Datos dice «El plan (12; 0) deja 36 soles»**: con eso ya sé que la recta corta más lejos, así que casi regala la B. Además, (12; 0) no es un plan posible, porque está fuera de la región, y eso me confunde un poco.
- **Mira (paso 1).** La recta Z = 12 pasa por (4; 0) y (0; 3). Bien.
- **La regla.** Las rectas Z = 24 y Z = 36 son paralelas. La punta de la recta Z = 36 se monta sobre la flecha del eje x en 12. Me queda: «el óptimo es el factible con el mejor Z», y la recta se aleja del origen cuando k crece.
- **En el mundo.** El fútbol de 2 a 3 puntos, muy buen ejemplo. Con Z = 2x + y, 2 victorias dan 4, y 1 victoria con 2 empates también da 4: la respuesta es A.
- **Así se resuelve.** 4·9 + 9·5 = 81. **Ahora tú:** 6·3 + 2·5 = 28, la A. Es reemplazo puro, muy fácil para la idea.
- **Mi ejercicio.** Con Z = 2x + 5y, el plan (3; 2) da 6 + 10 = 16.

### Idea 4 · recta-de-nivel («El óptimo está en un vértice»)

- **Lee.** Carrito con el cartel «Busco el plan que más me deje». Bien.
- **Juega.** La recta violeta Z = k se mueve con un deslizador sobre la región y se ven los vértices marcados. En k = 12 dice «la recta toca la región». Me quedó claro que la recta se corre sin girar y que la última que toca la región da el máximo.
- **Predice.** Con Z = 5x + 2y y los vértices dados, calculé (8; 2) = 44, (8; 0) = 40, (6; 4) = 38 y (0; 7) = 14. La respuesta es D. El distractor C («el emoliente deja más») es buena trampa.
- **Mira (paso 1).** En (8; 0): 5·8 = 40. Bien.
- **La regla.** **La etiqueta «Z = 44» sale dos veces**, una en la recta y otra en el punto (8; 2), y dudé si eran dos cosas distintas. El texto dice «el mayor es el máximo y el menor, el mínimo», pero la tabla no pone (0; 0) = 0. Si me guío por la tabla, diría que el mínimo es 14 en (0; 7), cuando en realidad es 0. El «Vale si» (cerrada, acotada y no vacía) se entiende.
- **En el mundo.** La dieta de Stigler y Dantzig. Para 6 vértices basta evaluar 6: la respuesta es C.
- **Así se resuelve.** Con Z = 6x + 3y: (4; 5) = 39, (1; 8) = 30, (0; 8) = 24 y (4; 0) = 24. El máximo es 39. El dibujo coincide con los vértices.
- **Ahora tú.** Con Z = x + 4y: (4; 5) = 24, (5; 4) = 21 y (0; 5) = 20. La respuesta es C, 24.
- **Mi ejercicio.** Con vértices (0; 0), (6; 0), (4; 3) y (0; 5), el máximo de Z = 2x + 3y está en (4; 3) y vale 17; (0; 5) da 15 y (6; 0) da 12.

### Idea 5 · casos-especiales («Empate, sin tope o vacía»)

- **Lee.** El carrito con el cartel «Gano S/ p por litro de emoliente», y una tarjeta que explica que la ganancia cambia. Bien.
- **Juega.** Con p = 3 aparecen los números en los vértices (28, 34, 32 y 24) y la recta del máximo en (6; 4). La misión es un empate: con p = 4, (6; 4) y (8; 2) dan los dos 40. El deslizador muestra «3 S/», con el símbolo detrás del número, raro para mí.
- **Predice.** La región x + y ≥ 6 sin techo, con vértices (6; 0) y (0; 6). Z = 3x + 4y tiene mínimo 18 y no tiene máximo: la respuesta es D. Bien.
- **Mira (paso 1).** La región no acotada, bien explicada.
- **La regla.** Hay líneas punteadas para Z = 36 y Z = 60. **La etiqueta «Z = 18» queda encima del número 2 del eje y.** El texto (vacía, no acotada, empate) y el «Vale si» sobre enteros se entienden, aunque el párrafo de enteros es largo.
- **En el mundo.** Alimento de truchas del Titicaca, muy cercano. Con x + y ≥ 10 y Z = 5x + 2y: (10; 0) = 50 y (0; 10) = 20. Mínimo 20 y sin máximo: la respuesta es C. El consejo de Nox («sin techo no hay máximo, pero sí mínimo») casi da la respuesta.
- **Así se resuelve.** Con Z = 4x + 3y en la misma región de la idea 4: (4; 5) = 31 es el único máximo. **Para una idea de casos especiales, el ejemplo resuelto no tiene nada especial**: no hay empate ni falta de tope. Solo vi el paso 1; quizá se aclara después.
- **Ahora tú.** Con Z = 3x + 3y: (5; 4) y (4; 5) dan 27 los dos, así que la respuesta es B, todo el lado. Buen ejercicio.
- **Mi ejercicio.** Con x ≥ 0, y ≥ 0 y x + y ≥ 4, Z = x + y tiene mínimo 4 en todo el lado de (4; 0) a (0; 4): empate y región sin tope a la vez.

## Parte 2: tarjetas de ejemplos

Las tarjetas van numeradas 3, 8 y 14 en cada idea (fácil, media y difícil). Todas las cuentas que revisé están bien.

| # | Qué piden | ¿Tengo todo? | ¿Sigo el Resuelto? | Dibujo | Raro |
|---|---|---|---|---|---|
| 01 (3) | Pasar «a lo más 6 kg» a inecuación | Sí | Sí | No hay | — |
| 02 (8) | Lado de y ≤ 2x, con el origen sobre la recta | Sí | Casi: «2·3 = 6» no dice que y = 0 va a la izquierda; tardé un poco | No hay; aquí ayudaría | — |
| 03 (14) | Despejar 2x − y ≤ 4 | Sí | Sí; explica bien por qué se equivocan A, B, C y D | No hay | — |
| 04 (3) | Cruce de x + y = 7 con x = 3 | Sí | Sí | No hay | — |
| 05 (8) | Vértices de x ≥ 0, y ≥ 0, x + y ≤ 6, x ≤ 4 | Sí | Sí | Ayuda: rectas sin sombra ni puntos, no regala la respuesta | — |
| 06 (14) | Pares enteros de x ≥ 1, y ≥ 1, x + y ≤ 4 | Sí | Sí. Comprobé los distractores: A = 3, C = 15, D = 10 | No hay | — |
| 07 (3) | Z = 3x + 4y en (8; 0) | Sí | Sí | No hay | Muy fácil |
| 08 (8) | Qué recta de nivel está más lejos | Sí | Sí | Las dos rectas con «?» casi dan la respuesta, pero no dicen cuál es cuál | — |
| 09 (14) | Diferencia entre dos planes cuando sube un precio | Sí | Sí: 31 − 25 = 6 | No hay | — |
| 10 (3) | Máximo en los vértices del carrito | Sí | Sí: 34 en (6; 4) | No hay | Aquí sí está (0; 0) = 0; en La regla de la idea 4, no |
| 11 (8) | Mínimo de 5x + 3y en un triángulo | Sí | «La región es un triángulo» sin dibujo: tuve que creerlo, y es cierto | Falta un dibujo | — |
| 12 (14) | Tortas y queques | Sí (los datos de harina y horno están en el recuadro Datos, no en el enunciado) | **Me pierdo en «2x = 18 − 8 = 10»**: no dice que se restan las ecuaciones. El vértice (0; 0) no se menciona | Falta un dibujo | — |
| 13 (3) | ¿x + y ≥ 3 es acotada? | Sí | Sí | No hay | — |
| 14 (8) | Mínimo sin tope | Sí | Sí: 10 en (0; 5) | Ayuda mucho | — |
| 15 (14) | Extremos de 2x + 3y sin tope | Sí | **Mismo salto en «2y = 6 − 4 = 2»** (resta de ecuaciones sin decirla) | Falta un dibujo; aquí ayudaría mucho | — |

- **Las que mejor se entienden:** 05, 14 y 03.
- **Las que peor:** 12 (salto en la resta de ecuaciones y sin dibujo), 15 (el mismo salto y sin dibujo) y 11 (triángulo sin dibujo).
- **Niveles:** sí suben de verdad: el 3 es un paso, el 8 son dos o tres, y el 14 trae alternativas y trampas.
- **Recuadro «Datos»:** ayuda casi siempre, porque recuerda la regla sin dar el número. Solo en Predice de la idea 3 regala la respuesta, con «(12; 0) deja 36».

## Lo que me trabó

- region-factible · Juega: «Hornilla: 8 ≤ 14» no cuadra con 140 minutos (10 y 20 min por litro); no dice que se dividió entre 10.
- region-factible · Predice: la captura no cargó («Abriendo la teoría...»).
- region-factible · La regla: aparece x ≤ 8 sin que se presente antes; la etiqueta «(8; 0)» queda tachada por una recta.
- region-factible · Ahora tú: el consejo de Nox habla de vértices y la pregunta es sobre puntos.
- funcion-objetivo · Predice: el Datos «(12; 0) deja 36» regala la respuesta, y (12; 0) está fuera de la región.
- funcion-objetivo · La regla: la punta de la recta Z = 36 se monta sobre la flecha del eje x.
- recta-de-nivel · La regla: «Z = 44» sale dos veces; la tabla omite (0; 0) = 0, y el mínimo parece 14.
- casos-especiales · La regla: «Z = 18» queda encima del número 2 del eje y.
- casos-especiales · Así se resuelve: el ejemplo no es un caso especial (máximo único).
- casos-especiales · Juega: el deslizador dice «3 S/» en vez de «S/ 3».
- Tarjeta 12 y tarjeta 15: salto «2x = 18 − 8» y «2y = 6 − 4» sin decir que se restan las ecuaciones.
- Tarjetas 11, 12 y 15: sin dibujo de la región, cuando más falta hace.
- Tarjeta 02: «2·3 = 6» no dice que y = 0 queda al lado izquierdo.

## Correcciones de la ronda 1 (10 dic)

Las hizo el agente que terminó y auditó la unidad (`rutinas/auditoria/algebra.programacion-lineal.md`).

- **Idea 2 · Juega:** la lectura dice ahora los minutos, como la consigna: «Litros: 5 ≤ 10. Hornilla: 80 min ≤ 140 min».
  El «Revisemos» de la Predice dice «gasta 120 minutos de hornilla».
- **Idea 2 · Predice:** se volvió a sacar (con más espera): carga bien. Ahí se presenta x ≤ 8 («Doña Rosa cambia el
  termo de emoliente por uno de 8 litros»), antes de Mira y de la regla: por eso la regla no cambió en eso.
- **Idea 2 · La regla:** «(8; 0)», «(8; 2)» y «(6; 4)» se movieron fuera de las rectas (medido con una prueba nueva); la
  ecuación suma el renglón «x ≥ 0, y ≥ 0», que el «Vale si» pide contar.
- **Idea 2 · Ahora tú:** Nox dice «Cada punto o cruce, contra todas las restricciones» (sirve para los cuatro tipos).
- **Idea 3 · Predice (grave):** el dato «El plan (12; 0) deja 36 soles» salió; ahora dice «Un plan (x; y) es x litros de
  emoliente e y litros de quinua».
- **Idea 3 · La regla:** la recta Z = 36 termina un poco antes del eje y ya no tapa la flecha (lo mismo en la idea 5).
- **Idea 4 · La regla:** «Z = 44» sale una sola vez (en el punto); la tabla y Mira traen «(0; 0): 0» y el dibujo, «Z = 0»
  en el origen; «Z = 40» ya no lo cruza la recta.
- **Idea 5 · La regla:** «Z = 18» se movió sobre su recta, lejos del eje y.
- **Idea 5 · Así se resuelve:** el caso de máximo único es a propósito (el tipo «empate» a veces no empata, para que se
  compare); su último paso ya dice «no empatan. El máximo está solo en …». Sin cambio.
- **Idea 5 · Juega:** el deslizador ya no dice «3 S/»: la etiqueta es «p: soles por litro de emoliente», sin unidad. Que
  la app escriba «S/» delante del número queda como pendiente de `app/teoria.js` (no se tocó).
- **Tarjetas 12 y 15:** el paso dice qué ecuación se resta de cuál («se resta la segunda de la primera y se va y»).
- **Tarjeta 11 («Costo mínimo»):** lleva su región. **Tarjetas 12 y 15:** sin dibujo, a propósito: a escala sobre la
  cuadrícula el cruce se lee y regala la respuesta (propuesta, decisión 11).
- **Tarjeta 02:** «Se prueba (3; 0), con x = 3 e y = 0. A la izquierda queda y, que vale 0», y la cuenta, «0 ≤ 2·3».
