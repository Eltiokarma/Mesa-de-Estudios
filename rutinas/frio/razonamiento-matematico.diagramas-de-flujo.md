# Lector en frío: Razonamiento matemático, «Diagramas de flujo y operadores»

Ronda 1 (10 dic 2026). Lector: alumno de 5.º de Juliaca, sin conocer la app. Solo miré las capturas en celular, tema claro
(`claro-cel-<idea>-N-*.png`) y las 18 tarjetas de `lector/NN.png`. De Lee y Mira solo veo la primera tarjeta o el primer
paso, y de «Así se resuelve» solo el paso 1; lo digo una vez y no lo cuento como falla. Cada diagrama lo recorrí yo
caja por caja; abajo va la cuenta.

Nota de orden: miré primero bucle, contador y tabla, luego las tarjetas, y al final paso a paso, condición y operadores
(que se estaban volviendo a sacar). El informe va en el orden de las ideas.

## Parte 1: momentos

### 1. Cada paso cambia el valor (paso-a-paso)

- **Lee.** Veo una pizarrita con patas que dice «6» y abajo «vasos por preparar». La reconozco como pizarra sin leer
  el texto. Tarjeta: puesto de jugos en el mercado. No piden nada. No hay mascota al lado del globo de Faro: el globo
  flota solo (pasa en varias pantallas, lo junto abajo).
- **Juega.** Diagrama: Inicio x = 6 → x ← x + 4 → x ← x ÷ 2 → Fin; pizarra «x = 5»; tabla paso / x: inicio 6, 1 10,
  2 5. Lo seguí: 6 + 4 = 10, 10 ÷ 2 = 5. Bien. Misión: terminar en 7. Con «llegan 4 y mitad»: (x + 4) ÷ 2 = 7 → x = 10;
  con «mitad y llegan 4»: x ÷ 2 + 4 = 7 → x = 6. Se puede. x es naranja en la tabla y en la leyenda; ← = «recibe».
  Duda: si pongo un inicio impar con «mitad primero» me saldría medio vaso; no lo puedo ver en la captura, pero ojo.
  Aprendí: la segunda caja usa el valor que dejó la primera.
- **Predice.** x = 4, x ← 2x, x ← x + 3. Mi cuenta: 8 + 3 = **11 (C)**. Opciones 7 (al revés: 4 + 3), 8, 14 ((4+3)·2)
  salen de errores reales. «Duplicar los vasos por preparar» no tiene mucho sentido en la historia del puesto, pero se
  entiende la cuenta.
- **Mira** (paso 1 de 4). Resalta Inicio, pizarra x = 4. Claro.
- **La regla.** Tabla llena 4, 8, 11, pizarra x = 11. Texto claro. Detalle: dice «Cada caja, como las de abajo» y las
  de abajo son las fórmulas del recuadro, no las cajas del diagrama (que están arriba). Me hizo mirar mal un segundo.
- **En el mundo.** Ada Lovelace, nota G, 1843. Pregunta: 6, duplicar, restar 5 → 12 − 5 = **7 (A)**. Bien.
- **Así se resuelve** (paso 1). x = 14 → 28 → 35 → 105. Mi resultado: 105.
- **Ahora tú.** x = 9 → 27 → 34 → 102 → **C**. Distractores 27, 34, 88 razonables.
- **Mi ejercicio:** x = 5; x ← x − 2; x ← 3x; x ← x + 1. 5 → 3 → 9 → 10.

### 2. La condición elige un camino (condicion)

- **Lee.** Diagrama con rombo «¿x > 4?», sí → «cobrar S/ 12», no → «cobrar S/ 8». A la derecha una caja sobre una
  raya y un letrero «2 kg / sin embalaje». La «balanza» se reconoce a medias: parece una caja sobre una mesa con un
  cartel; sin el texto no diría balanza.
- **Juega.** Paquetes 1, 2, 4, 5 kg; el embalaje suma 1. Con 1 kg: x = 2, no → S/ 8. Misión: el más pesado que sale
  por «no»: x + 1 ≤ 4 → x ≤ 3 → **2 kg** (el de 4 kg ya da 5 > 4). Se puede. La rama no usada se ve gris: ayuda.
  No hay mascota junto al globo.
- **Predice.** 3 kg + 1 = 4; 4 > 4 es no → **cobra S/ 8 (D)**. Buena trampa (el que no suma el embalaje o cree que
  4 > 4). No hay mascota junto al globo.
- **Mira** (paso 1). Suma el embalaje antes del rombo. Claro.
- **La regla.** «4 > 4: no · 4 ≥ 4: sí». Muy clara.
- **En el mundo.** Índice UV ≥ 3 (OMS). UV exactamente 3 → **«sí» (C)**. Bien.
- **Así se resuelve** (paso 1). x = 17 → 21; 21 < 23 sí → 42 → Fin (salta x + 7). Mi resultado: 42.
- **Ahora tú.** 12 + 3 = 15; 15 < 17 sí → 30 → Fin → **30 (B)**. 90 = pasar por las dos ramas, 45 = ir por «no».
- **Mi ejercicio:** x = 6; x ← x − 1; ¿x ≥ 5? sí: x ← x + 10; no: x ← 0. 5 ≥ 5 sí → 15.

### 3. Repetir mientras se cumpla (seguir-un-bucle)

- **Lee.** Diagrama con flecha que regresa al rombo «¿x < 20?», cuerpo x ← x + 5; frasco vacío «S/ 0»; tabla vuelta / x
  vacía. El frasco se reconoce sin leer. Historia de Rosa y la pelota de S/ 20.
- **Juega.** Con inicio 0: 5, 10, 15, 20 → 4 vueltas (20 < 20 es no). Lo comprobé. Misión: terminar en S/ 22 en
  exactamente 3 vueltas → empezar con 7 (12, 17, 22). Se puede. Duda: el diagrama sigue diciendo «Inicio: x = 0» en la
  captura; espero que cambie al mover el deslizador.
- **Predice.** Empieza con 20: 20 < 20 es no → **ninguna (A)**. Buena pregunta; el «no termina nunca» y «cuatro veces»
  son errores típicos.
- **Mira** (paso 1). «Lo primero es el rombo, no el cuerpo». Claro.
- **La regla.** «0 vueltas: x sigue en 20», cuerpo en gris. Claro. El «Vale si» sobre el bucle infinito se entiende.
- **En el mundo.** Collatz. 21 → 64 → 32 → 16 → 8 → 4 → 2 → 1: **7 vueltas (C)**. Lo de «todos los números de hasta
  20 cifras» cuadra con lo que dice la fuente (comprobado hasta 2⁶⁸, que tiene 21 cifras).
- **Así se resuelve** (paso 1). x = 12, ¿x ≤ 30?, x + 6: 18, 24, 30 (30 ≤ 30 sí) → 36. Mi resultado: 36.
- **Ahora tú.** x = 10, ¿x ≤ 25?, x + 9: 19, 28 → **28 (A)**. No hay mascota junto al globo de Faro.
- **Mi ejercicio:** x = 1, mientras x < 50, x ← 3x: 3, 9, 27, 81 → sale con 81, 4 vueltas.

### 4. Contar no es sumar (contador-y-acumulador)

- **Lee.** Diagrama con x ← 1, C ← 0, S ← 0; rombo ¿x ≤ 3?; cuerpo S ← S + x, C ← C + 1; x ← x + 2. Libreta con
  anillos y columnas x, C, S (filas 1 1 1 y 3 2 4). La libreta se reconoce. Lo seguí: x = 1 → C = 1, S = 1; x = 3 →
  C = 2, S = 4; x = 5 sale. Bien.
- **Juega.** Misión: juntar exactamente S/ 25. 1 + 3 + 5 + 7 + 9 = 25 → 5 depósitos, límite 9. Se puede. Colores: x
  naranja, S verde azulado, C negro; coherentes.
- **Predice.** Otro diagrama: muestra x y lo duplica mientras x < 20: 1, 2, 4, 8, 16 → suma **31 (C)**. 5 es el que
  cuenta en vez de sumar: buena trampa. El paralelogramo «mostrar x» aparece aquí por primera vez y el recuadro Datos no
  lo explica (en «Así se resuelve» sí).
- **Mira** (paso 1). Libreta 1, 2, 4, 8, 16. Claro.
- **La regla.** Debajo del diagrama dice **«C = 5 · S = 31»**, pero ese diagrama (el de «mostrar x») no tiene ninguna
  C ni ninguna S. Me confundió: ¿de dónde salen? Lo entendí recién al leer el texto. El texto de la regla es bueno.
- **En el mundo.** Luhn. 2 5 8 3 de derecha a izquierda: 3, 8 → 16 → 7, 5, 2 → 4 → 3 + 7 + 5 + 4 = **19 (A)**. La
  pregunta no recuerda «si el doble pasa de 9 se le resta 9»; está arriba en el texto, pero el que lea solo la pregunta
  marca 28.
- **Así se resuelve** (paso 1). x = 3, mostrar, duplicar mientras x ≤ 35: 3, 6, 12, 24 → suma 45.
- **Ahora tú.** x = 1, mientras x ≤ 30, mostrar y sumar 8: 1, 9, 17, 25 → **52 (C)**.
- Observación: salvo Lee y Juega, ningún diagrama de esta idea tiene un contador o un acumulador dibujado; todo es
  «mostrar x» y yo sumo de cabeza.
- **Mi ejercicio:** x = 2, C = 0, S = 0; mientras x < 10: S ← S + x, C ← C + 1, x ← x + 3. x = 2, 5, 8 → C = 3,
  S = 15.

### 5. El operador trae su regla (operadores)

- **Lee.** Máquina «✱» con dos tarjetas que entran (1 naranja, 3 verde azulado) y una que sale «?». Ficha
  a ✱ b = 2a + b. Se entiende como máquina.
- **Juega.** 1 ✱ 3 = 5, 3 ✱ 1 = 7. Bien. Misión: a ✱ b = 9 y b ✱ a = 12 → 2a + b = 9, 2b + a = 12 → a = 2, b = 5.
  Se puede. **Color:** la leyenda dice «a: el número que entra primero (naranja)», pero en la segunda máquina entra
  primero el 3, que está en verde azulado. El color sigue a la tarjeta, no al lugar. Me hizo dudar cuál es a.
- **Predice.** 3 ✱ (1 ✱ 2): 1 ✱ 2 = 4, 3 ✱ 4 = 10 → **10 (C)**. Las dos máquinas no están unidas por ninguna flecha
  (la salida de la primera no va al «?» de la segunda).
- **Mira** (paso 1). En esta pantalla el «?» de entrada de la segunda máquina perdió el borde verde azulado que tenía
  en Predice (ahora gris).
- **La regla.** Muestra 3 ✱ 4 = 10. Texto claro.
- **En el mundo.** Promedio de dos en dos. Comprobé 12, 16, 20: (14 ✱ 20) = 17; 12 ✱ 18 = 15; promedio 16. Pregunta
  (4 ✱ 8) ✱ 12 = 6 ✱ 12 = **9 (A)**. Bien.
- **Así se resuelve** (paso 1). 6 ✱ 3 con a² − b = 36 − 3 = 33.
- **Ahora tú.** a ✱ b = a + 2b; 6 ✱ 4 = 6 + 8 = **14 (D)**. Faro dice «Primero el paréntesis; cada dato, en su lugar»,
  pero aquí no hay paréntesis.
- **Mi ejercicio:** a ✱ b = ab − a; 4 ✱ 3 = 12 − 4 = 8; 3 ✱ 4 = 12 − 3 = 9.

### 6. Tabla, neutro e inverso (tabla-de-operacion)

- **Lee.** Una perilla redonda con aguja (0 arriba, 1 derecha, 2 abajo, 3 izquierda), «está en 1», y una tabla 4 × 4
  (suma de 4 en 4). Comprobé la tabla: está bien. La perilla se reconoce como perilla, pero no hay ventilador; sin el
  texto no sabría que es de un ventilador. No hay mascota junto al globo.
- **Juega.** 1 ✱ 1 = 2, la casilla se marca con fila y columna. Misión: desde 3, apagado con al menos un clic → 1 clic
  (3 ✱ 1 = 0). Se puede. a naranja = fila, b verde azulado = columna: coherente con la tabla.
- **Predice.** Tabla nueva; la fila del 3 es 1 2 3 4 y la columna del 3 también → **3 (D)**. Bien.
- **Mira** (paso 1). Resalta la fila del 3. Claro.
- **La regla.** Neutro e inverso bien explicados. La fórmula «a ✱ e = a · e ✱ a = a» usa «·» como separador y se
  puede leer como multiplicación.
- **En el mundo.** Piedra, papel o tijera. No hay tabla dibujada; me la tuve que imaginar y la frase «la fila de la
  piedra dice piedra, papel y piedra» supone un orden de columnas que no se dice. Respuesta **ninguno (A)**: lo
  comprobé (papel ✱ piedra = papel, no piedra; tijera ✱ papel = tijera).
- **Así se resuelve** (paso 1). (2 ✱ 3) ✱ 2: fila 2 col 3 = 4; fila 4 col 2 = 4. Mi resultado: 4.
- **Ahora tú.** (2 ✱ 1) ✱ 4: fila 2 col 1 = 3; fila 3 col 4 = 1 → **1 (C)**.
- Observación: «Así se resuelve» y «Ahora tú» solo practican leer casillas; ningún momento que vi me pide hallar un
  inverso (solo la tarjeta 17).
- **Mi ejercicio:** con la tabla de Predice (neutro 3), inverso de 1: 1 ✱ ? = 3 → fila 1: 3 4 1 2 → columna 1 → el
  inverso de 1 es 1.

## Parte 2: tarjetas de ejemplos

| N.º | Qué piden | ¿Todo está? | Me pierdo en | Dibujo | Mi cuenta / raro |
|---|---|---|---|---|---|
| 01 Tres más y el doble (3) | x final | Sí | No | Ayuda; la respuesta sale del enunciado | 5 + 3 = 8, 16 ✓ |
| 02 Dos registros (8) | x final con x, y | Sí | No | Ayuda | 5, y = 2, 7 ✓ |
| 03 Suma de lo mostrado (14) | suma | Sí | No | Ayuda | 1, 5, 10 → 16 ✓ (B) |
| 04 Preguntar si es par (3) | x final | Sí | No | Ayuda; la caja «x ← x + 1» queda justo debajo de la del «sí» y parece que el «sí» también pasa por ella (la flecha sale por la izquierda) | 10 ÷ 2 = 5 ✓ |
| 05 Los puntos de un juego (8) | puntos finales | Sí | No | Ayuda | 8, no → 16 ✓ |
| 06 Hallar el inicio con un rombo (14) | inicios posibles | Sí | No | Ayuda | 16 y 6 ✓ (E) |
| 07 Duplicar hasta pasarse (3) | x al salir | Sí | No | Ayuda | 6, 12, 24 ✓ |
| 08 Dos cajas en el cuerpo (8) | x al salir | Sí | No | Ayuda | 2, 5, 14, 41 ✓ |
| 09 Un bucle que se aleja (14) | qué pasa | Sí | No | Ayuda | No termina ✓ (E). La explicación de distractores empieza con el texto de la opción como sujeto («Da 5 vueltas saldría si…»): suena raro |
| 10 El contador (3) | C final | Sí | No | Ayuda | 3, 9, 27 → C = 3 ✓ |
| 11 Sumar después de cambiar (8) | S final | Sí | No | Ayuda | 5 + 9 + 13 = 27 ✓ |
| 12 El promedio de lo mostrado (14) | promedio | Sí | «la suma de lo mostrado, que es 40»: no dice qué valores se mostraron; la cadena 4 → 8 → 12 → 16 → 20 y la frase «valor de x al terminarla» hacen pensar en 8, 12, 16, 20 (suma 56) | Ayuda | 4 + 8 + 12 + 16 = 40, ÷ 4 = 10 ✓ (B) |
| 13 Un cuadrado en la definición (3) | 3 ✱ 4 | Sí | No | Ayuda | 9 − 4 = 5 ✓. El enunciado parte «3 / ✱ 4?» en dos líneas |
| 14 Los dos órdenes, restados (8) | (3✱2) − (2✱3) | Sí | No | Ayuda | 7 − 1 = 6 ✓. Mismo corte «(3 / ✱ 2)» |
| 15 Un cuadrado y un paréntesis (14) | 4 ✱ (3 ✱ 2) | Sí | No | Ayuda, pero no hay flecha que lleve el resultado de la primera máquina al «?» de la segunda | 4 ✱ 7 = 9 ✓ (D); 167, 45, 24 comprobados. Corte «4 / ✱ (3 ✱ 2)» |
| 16 Una casilla de otra tabla (3) | 3 ✱ 4 | Sí | No | Ayuda | 1 ✓ |
| 17 El inverso de un elemento (8) | inverso de 1 | Sí (Datos define neutro e inverso) | No | Ayuda | neutro 2; 1 ✱ 3 = 3 ✱ 1 = 2 ✓ |
| 18 El dato que falta (14) | n | Sí | No | Ayuda | columna 2, fila 3 → 3 ✓ (A). Corte «n ✱ / 2 = 3» |

- **Las 3 que mejor se entienden:** 06 (probar las dos ramas al revés, muy bien contado), 02 (dos variables, paso
  por paso), 17 (neutro e inverso con la definición a mano).
- **Las 3 que peor:** 12 (no dice qué valores se mostraron), 04 (la rama «sí» parece pasar por x + 1), 15 (las dos
  máquinas sin flecha que las una).
- **¿Suben los niveles?** Sí, en las seis ideas: 3 es una lectura directa, 8 agrega una segunda variable o caja, 14
  pide razonar hacia atrás, comparar órdenes o detectar un bucle infinito.
- **Recuadro «Datos»:** ayuda; es un glosario de símbolos (←, rombo, ≥, mostrar), nunca regala la respuesta. En
  Predice de «contar no es sumar» falta «mostrar x».

## Lo que me trabó

- contador-y-acumulador, La regla: «C = 5 · S = 31» bajo un diagrama que no tiene C ni S.
- operadores, Juega: la leyenda dice «a = el que entra primero (naranja)» y en la segunda máquina entra primero un número verde azulado.
- operadores, Predice/Mira/Regla y tarjeta 15: no hay flecha de la salida de la primera máquina al «?» de la segunda; en Mira ese «?» además pierde su color.
- operadores, Ahora tú: Faro dice «Primero el paréntesis» y el ejercicio no tiene paréntesis.
- tarjeta 12: el resuelto no dice qué valores se mostraron (4, 8, 12, 16) y la frase «valor de x al terminarla» lleva a sumar 8, 12, 16, 20.
- tarjeta 04: la caja «x ← x + 1» está debajo de la del «sí» y parece que el «sí» también pasa por ella.
- tabla-de-operacion, En el mundo: piedra, papel o tijera sin tabla dibujada y con un orden de columnas que no se dice.
- tabla-de-operacion, Lee: la perilla no muestra ningún ventilador; sin el texto no sé de qué es.
- condicion, Lee/Juega: la «balanza» parece una caja sobre una mesa con un cartel.
- contador-y-acumulador, En el mundo: la pregunta de Luhn no recuerda «si el doble pasa de 9, se le resta 9».
- contador-y-acumulador, Predice: aparece «mostrar x» (paralelogramo) y el recuadro Datos no lo explica.
- contador-y-acumulador: fuera de Lee y Juega, ningún diagrama tiene contador ni acumulador dibujado.
- tabla-de-operacion: Así se resuelve y Ahora tú no practican neutro ni inverso, solo leer casillas.
- paso-a-paso, La regla: «como las de abajo» señala las fórmulas, no las cajas del diagrama, que están arriba.
- tarjetas 13, 14, 15 y 18: el enunciado parte la expresión en dos líneas («3 / ✱ 4», «n ✱ / 2 = 3»).
- tarjeta 09: la explicación de distractores usa el texto de la opción como sujeto y suena raro.
- tabla-de-operacion, La regla: «a ✱ e = a · e ✱ a = a» usa «·» como separador y parece multiplicación.
- Varias pantallas (paso-a-paso Lee, condicion Juega y Predice, seguir-un-bucle Ahora tú, tabla-de-operacion Lee): el globo de Faro aparece sin la mascota.

## Correcciones de la ronda 1

10 dic 2026, el auditor (`rutinas/auditoria/razonamiento-matematico.diagramas-de-flujo.md`). Cada arreglo con su prueba
en `diagramas-de-flujo.test.js` («lector en frío: lo que trabó al lector queda resuelto») o en la de la pieza.

- **Contador, La regla («C = 5 · S = 31» sin C ni S).** El dibujo de la regla es ahora el mismo recorrido de la Predice
  con contador y acumulador: «x ← 1, C ← 0, S ← 0», «S ← S + x, C ← C + 1», «x ← 2x», con su libreta x · C · S (1 1 1,
  2 2 3, 4 3 7, 8 4 15, 16 5 31) y la nota «C = 5 y S = 31». La prueba ejecuta ese dibujo.
- **Contador sin C ni S fuera de Lee y Juega.** Los ejemplos 3, 4, 6, 8 y 13 sí los dibujan (no salieron en las tarjetas
  del lector); con la regla nueva ya hay uno en la teoría. «Ahora tú» sigue con «mostrar x»: queda para Gerson si se
  agrega un tipo con registros.
- **Contador, Predice: «mostrar x» sin presentar.** Sus Datos dicen ahora «mostrar x: escribe el valor que x tiene en ese
  momento, sin cambiarlo».
- **Operadores, leyenda del color.** «a: el primer número que eliges (naranja)», «b: el segundo número que eliges
  (turquesa)»: el color va con el número, y la segunda máquina hace b ∗ a.
- **Operadores, máquinas sin unir.** La pieza `rm-flujo` dibuja con `enlace: 'a' | 'b'` una flecha punteada de la tarjeta
  que sale de la primera máquina a la tarjeta de la segunda que la recibe. Va en Predice, su revelado, Mira, la regla y
  en cada ejemplo con un paréntesis dentro de otra cuenta (no en los dos paréntesis sueltos de los ejemplos 8 y 10).
- **Operadores, el «?» sin color en Mira.** La pieza conserva el color de su lugar en la tarjeta que todavía no se ve.
- **Operadores, Faro sin paréntesis.** «Cada dato en su lugar; si hay paréntesis, va primero.»
- **Tarjeta 12.** El resuelto dice «Se mostraron 4, 8, 12 y 16: cada vuelta muestra x antes de sumarle 4, y el 20 ya
  no se muestra», antes de la suma y el promedio.
- **Tabla, «·» como separador.** En toda la unidad las igualdades de una ecuación se separan con «;».
- **Tabla, En el mundo sin orden de columnas.** «Si las filas y las columnas van en el orden piedra, papel y tijera, la
  fila de la piedra dice…». (El título y el párrafo ya no regalan la respuesta: corrección del auditor.)
- **Luhn.** La pregunta recuerda «a un doble que pasa de 9 se le resta 9».
- **Enunciados partidos (tarjetas 13, 14, 15 y 18).** Entre un operador y sus datos van espacios que no cortan, en los
  ejemplos y en «Así se resuelve» y «Ahora tú» de las ideas 5 y 6.
- **Tarjeta 09.** Las alternativas en palabras van entre comillas en la explicación: «Da 5 vueltas» saldría si…
- **Paso a paso, «como las de abajo».** «Cada caja del diagrama calcula…».
- **Tabla: Así se resuelve y Ahora tú sin neutro ni inverso.** No se cambia: de cada tres semillas, una pide el inverso y
  otra un inverso dentro de una cuenta (el lector vio solo la primera).

**Quedan para Gerson** (dibujos de prueba de la pieza, `docs/plan-calidad.md` M4):
- Tarjeta 04: en el rombo con dos ramas, la flecha del «no» entra por arriba de la caja de abajo y parece que el «sí»
  también pasa por ella. Cambiarlo toca la geometría de `rm-flujo` en todas las unidades que la usen; propuesta: que el
  «no» entre por el costado de su caja.
- La balanza (parece una caja sobre una mesa) y la perilla sin ventilador: dibujos de prueba por reemplazar.
- El globo de Faro sin mascota es de la app (no se toca aquí).

Comprobado después de corregir: pruebas de la unidad, de la pieza y de la práctica en verde; cuentas rehechas aparte
otra vez (2552, 0 diferencias); `ecuaciones-ancho` completo, 53 pantallas, sin hallazgos.
