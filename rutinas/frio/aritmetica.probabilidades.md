# Lector en frío: aritmética · probabilidades

Lector: alumno de 5.º de Juliaca, sin conocer la app. Solo miré las PNG de la carpeta del encargo (versión clara, celular). De Lee, Mira y «Así se resuelve» solo veo la primera tarjeta o el primer paso: lo digo una vez y no lo cuento como falla.

## Parte 1: momentos

### Idea 1 · Casos igual de probables (espacio)

- **Lee.** Veo un dado blanco (2) y un dado negro (5), y debajo una tabla de 6 × 6 con pares «1;1 … 6;6». Está marcada la casilla «2;5». Las filas son el dado blanco y las columnas el negro, y el orden «blanco;negro» cuadra con los dos dados de arriba. Se entiende: un juego de mesa con dos dados.
- **Juega.** La misma tabla, ahora con sumas. Muevo «Suma» y se marcan las casillas: para la suma 4 salen 3 casillas de 36, P = 1/12, y está bien. La misión (una suma mayor que 7 que salga en 4 casillas) es la 9, y se puede. **Falla:** en la leyenda, «casillas que cumplen» se monta sobre «los casos a favor»: el rótulo pisa el texto.
  Aprendí que las sumas del medio ocupan más casillas.
- **Predice.** Bolsa 1 con 3 estrellas y 2 lunas, bolsa 2 con 5 estrellas y 4 lunas. El dibujo cuadra con el enunciado y con los Datos. La respuesta no se lee en el dibujo: hay que comparar 3/5 = 0,6 con 5/9 ≈ 0,56, así que conviene la bolsa 1.
- **Mira** (primer paso). «bolsa 1: 3/5» y P(estrella) = 3/5. Cuadra.
  Aprendí que se divide entre el total de cada bolsa, no se cuentan estrellas sueltas.
- **La regla.** P(A) = n(A)/n(Ω), y 0 ≤ P ≤ 1. Ω está en verde, igual que «36 casillas» en el juego, así que se entiende que es el total. Lo de «36 pares, no las 11 sumas» está muy bien.
- **En el mundo.** Habla de 105 varones por cada 100 mujeres. **Falla:** el dibujo son solo dos cajitas con «?» y no sé qué objeto son (¿dos bebés?, ¿dos dados?). No ayuda en nada. La pregunta da 410 · 105/205 = 210, que es la A.
- **Así se resuelve** (primer paso). «Al menos 8» con la tabla de sumas.
- **Ahora tú.** Suma 5: hay 4 casillas, 4/36 = 1/9, la B. La tabla está a la vista, así que contar es el trabajo; no me molesta.
- Lo que me hizo dudar: solo el rótulo montado.
- **Mi ejercicio:** dos dados, P(suma 10). Salen (4;6), (5;5) y (6;4): 3/36 = 1/12.

### Idea 2 · O, y, no (union)

- **Lee.** Una cuadrícula de 30 tarjetas con una personita. Unas tienen un ícono marrón y otras una nota musical verde. Las conté: 12 marrones, 10 con nota, 3 con las dos cosas y 11 vacías. Cuadra con 30 alumnos. **Falla chica:** sin leer, el ícono marrón no lo reconozco como peón de ajedrez; parece una cerradura o un muñequito. Recién en Juega una leyenda dice «peón: va a ajedrez». La nota sí se entiende como danza.
- **Juega.** «ajedrez»: 12 tarjetas de 30, P = 2/5. Cuadra. La misión («ninguno» con 1/2) pide 15 sin taller, o sea 7 en los dos, y se puede.
  Aprendí que quien va a los dos tiene una sola tarjeta, así que no se cuenta dos veces.
- **Predice.** Salón de 40 con tres rótulos (ajedrez 18, danza 15, los dos 6). No regala la respuesta: 18 + 15 − 6 = 27, P = 27/40, la B.
- **Mira** (primer paso). 40 tarjetas: 18 con peón (6 de ellas también con nota), 15 con nota y 13 vacías. Cuadra.
- **La regla.** P(A o B) = P(A) + P(B) − P(A y B), con colores que siguen a ajedrez (marrón), danza (verde) y los dos (rosado). Bien.
- **En el mundo.** Quechua 0,139 + aimara 0,017 = 0,156; las dos se suman porque son excluyentes. La pregunta da 100 − 82,6 = 17,4 %, la B. No tiene dibujo y no le hace falta.
- **Así se resuelve** (primer paso). Perro o gato. Los números son raros: 16 de las 18 familias con perro también tienen gato. Se puede, pero suena forzado.
- **Ahora tú.** 16 + 15 − 8 = 23, P = 23/40, la C. **Duda:** los Datos hablan de A y B, pero el enunciado habla de Física y Química. Nadie me dice cuál es A.
- **Mi ejercicio:** de 50 alumnos, 20 juegan fútbol, 15 vóley y 5 los dos. P(ninguno) = 1 − 30/50 = 2/5.

### Idea 3 · Saber algo achica el total (condicional)

- **Lee.** Las mismas 30 tarjetas, con encendidas solo las de danza: 3 + 6 + 1 = 10. Cuadra con «va a danza».
- **Juega.** Cambio lo que me dicen («nada», «va a danza», «no va a danza») y se apagan tarjetas. Al inicio, 12 peones entre 30 = 2/5, y cuadra. La misión pide 4 en los dos.
  Aprendí que lo que me dicen se vuelve el nuevo total.
- **Predice.** 12 ajedrez, 10 danza, 5 los dos. Dentro de ajedrez, 5/12, la C. El dibujo son solo los rótulos, así que no la regala.
- **Mira** (primer paso). Quedan 12 tarjetas encendidas: 2 filas de peones, 5 con nota. Las apagadas cuadran (5 de danza y 13 vacías).
- **La regla.** P(A | B) = n(A y B)/n(B). En el dibujo están encendidas las 10 de danza, con 5 marcadas. Cuadra, pero el dibujo no dice cuál es A y cuál es B: lo deduje.
- **En el mundo.** Genes: (1/2)/(3/4) = 2/3. La pregunta da (1/4)/(3/4) = 1/3, la B. Me gustó.
- **Así se resuelve** (primer paso). Empresa y bus: 14/33.
- **Ahora tú.** 20/(9 + 20) = 20/29, la C. Bien.
- **Mi ejercicio:** de 40 alumnos, 25 usan lentes y 10 de ellos son mujeres. Si elijo a alguien con lentes, P(mujer) = 10/25 = 2/5.

### Idea 4 · Uno tras otro (reposicion)

- **Lee.** Bolsa con 2 naranjas y 3 blancas, y «afuera:» una ficha. Un árbol: naranja 3/6, luego naranja 2/5 y blanca 3/5. Las cantidades cuadran: había 3 naranjas y 3 blancas, salió una naranja y quedan 2 + 3 = 5. **Falla:** la ficha de «afuera» está pintada de rosado fuerte, no de naranja. Pensé que era un tercer color de ficha y no la que acaba de salir. Pasa igual en Juega.
- **Juega.** 3/6 · 2/5 = 1/5, y cuadra con 3 naranjas y 3 blancas. **Duda:** el deslizador «Blancas» marca 3 pero el botón está pegado a la izquierda, como si estuviera en el mínimo; parece cero. La misión (1/3 sin devolver) se logra con 6 naranjas y 4 blancas, si el deslizador llega.
  Aprendí que, sin devolver, la segunda probabilidad cambia.
- **Predice.** Bolsa con 4 naranjas y 2 blancas. Cuadra. 4/6 · 3/5 = 2/5, la B. No se lee en el dibujo.
- **Mira** (primer paso). 4/6, con «afuera:» vacío todavía. Cuadra.
- **La regla.** Árbol con «6/30» al final de la rama naranja-naranja: está bien (es 1/5), pero sin simplificar. **Duda:** el texto termina con «Ojo: dos excluyentes nunca pasan juntos», que no tiene que ver con sacar uno tras otro; me descolocó.
- **Colores del árbol.** En la primera rama la palabra «naranja» va en marrón; en la segunda, en verde. En Ahora tú, «roja» sale en marrón y luego en verde, y en Así se resuelve «azul» sale en marrón. El color sigue a la rama y no a la ficha, y confunde: una ficha «roja» escrita en marrón, otra vez «roja» en verde.
- **En el mundo.** Cumpleaños: 1 − 0,493 = 0,507. La pregunta da 1/365, la C.
- **Así se resuelve** (primer paso). El árbol ya trae 5/8 y 4/7. Es ejemplo resuelto, así que está bien.
- **Ahora tú.** El árbol trae «?» en la segunda rama, y está bien que no regale nada. 6/8 · 5/7 = 30/56 = 15/28, la D.
- **Mi ejercicio:** 5 bolas rojas y 5 negras, saco dos sin devolver. P(las dos negras) = 5/10 · 4/9 = 2/9.

### Idea 5 · De dónde viene un fallado (bayes)

- **Lee.** Cuadrícula de 100: 60 cuadraditos naranjas (máquina A) con 6 equis y 40 turquesa (máquina B) con 8 equis. **Falla de dibujo:** el ícono de «máquina» es una cámara de fotos. Sin leer, diría «cámara A» y «cámara B»; no veo una máquina de cuadernos. Que los cuadraditos sean cuadernos lo acepto.
- **Juega.** A hace 60 y falla el 10 % (6); B hace 40 y falla el 20 % (8). 8 de 14 = 4/7, y cuadra con las equis. La misión (mitad de fallados de B) se puede. **Duda:** el deslizador «Falla A» marca 10 % pegado a la izquierda, igual que el de Blancas en la idea 4.
  Aprendí que lo que manda es cuántos fallados hace cada una, no cuánto produce.
- **Predice.** 75 naranjas y 25 turquesa, sin equis: no regala. A hace 3 fallados y B hace 5, P = 5/8 = 62,5 %, la C.
- **Mira** (primer paso). 3 equis en A y 5 en B. Cuadra con 75 · 0,04 y 25 · 0,2.
- **La regla.** Árbol 0,6 · 0,1 = 0,06 y 0,4 · 0,2 = 0,08. Cuadra con la cuadrícula (6 y 8 equis). Bayes en colores: bien.
- **En el mundo.** Daltonismo: 100 + 6 = 106 y 100/106 ≈ 0,94. La pregunta da 106, la B.
- **Así se resuelve** (primer paso) **y Ahora tú.** **Falla de contenido:** las dos piden solo la probabilidad total P(F): 0,104 en el ejemplo y 0,02 + 0,10 = 12 % en Ahora tú (la A). Ninguna pide lo que dice el título de la idea, «de dónde viene un fallado» (Bayes al revés). Termino la idea sin haber practicado Bayes yo solo. Además, los Datos usan A, B y F, pero el enunciado habla de turnos mañana y tarde, o de proveedores y mangos malogrados: F no está dicha.
- **Mi ejercicio:** el turno de día hace el 70 % y falla el 2 %; el de noche hace el 30 % y falla el 6 %. Si la pieza salió fallada, P(noche) = 0,018/(0,014 + 0,018) = 18/32 = 9/16.

### Idea 6 · El promedio a la larga (esperanza)

- **Lee.** Una ruleta con S/ 0 en la mitad, S/ 2 en un tercio y S/ 12 en un sexto. Medí los sectores: 180°, 120° y 60°, cuadran. La lista de la derecha repite las fracciones.
- **Juega.** E = 2/3 + 12/6 ≈ 2,67. Cuadra. La misión (más de 4 soles con el premio más chico) da p > 20, o sea 21.
  Aprendí que un premio raro pero grande pesa mucho.
- **Predice.** Seis dados del 1 al 6. 3,5, la B. No se lee en el dibujo. La opción D («3, porque tiene que ser una cara») trae su razón pegada y Luma pregunta «¿Tiene que ser una cara?»; casi la descarta por mí.
- **Mira** (primer paso). Cada cara con 1/6. Cuadra.
- **La regla.** E[X] = x₁·P(x₁) + …, con «No tiene que ser un valor que pueda salir». Bien.
- **En el mundo.** Ruleta europea: −1/37. La pregunta da 370/37 = 10 soles, la B.
- **Así se resuelve** (primer paso). Sacos de papa: 2/5 + 7/5 + 39/5 = 9,6.
- **Ahora tú.** 9/5 + 1 + 2 = 4,8, la C.
- **Mi ejercicio:** un dado paga 6 soles si sale 6 y nada en otro caso. E = 1 sol; si cobran 2 por jugar, pierdo 1 en promedio.

## Parte 2: tarjetas de ejemplos

| # | Qué piden | ¿Tengo todo? | ¿Sigo el Resuelto? | Dibujo | Algo raro |
|---|---|---|---|---|---|
| 01 Suma 4 (nivel 3) | P(suma 4) | Sí | Sí. 3/36 = 1/12 ✓ | Tabla de sumas: ayuda. Contar los 4 es el trabajo | – |
| 02 Diferencia 2 (8) | P(mayor − menor = 2) | Sí | Sí. 8/36 = 2/9 ✓ | No tiene; no hace falta | – |
| 03 Una sola cara (14) | P(exactamente 1 cara en 3 monedas) | Sí | Sí. 3/8 ✓ | No tiene | La línea «3/8 = 3/8» sobra |
| 04 Roja o azul (3) | P(roja o azul) | Sí | Sí. 8/12 = 2/3 ✓ | No hay bolsa dibujada (la escena sí la tenía) | – |
| 05 Al menos un 6 (8) | P(al menos un 6) | Sí | Sí. 1 − 25/36 = 11/36 ✓ | No tiene | – |
| 06 Suma 7 o doble (14) | P(suma 7 o doble) | Sí | Sí. 12/36 = 1/3 ✓ | No tiene | Escribe los pares con coma, (1, 6); las demás tarjetas usan punto y coma, (1; 3) |
| 07 El blanco salió 3 (3) | P(suma 8 sabiendo blanco = 3) | Casi: aquí no se dice que la fila es el dado blanco (sí lo dice la 01) | Sí. 1/6 ✓ | **Da la respuesta:** la fila del 3 está marcada y el único 8 se ve | – |
| 08 Salió algún 3 (8) | P(suma 7 sabiendo algún 3) | Sí | Sí. 2/11 ✓ | **Da la respuesta:** están las 11 casillas marcadas y los dos 7 a la vista | – |
| 09 B sabiendo A (14) | P(B \| A) | Sí, los Datos traen la fórmula | Sí. 0,24/0,6 = 0,4 ✓ | No tiene | – |
| 10 Devolviendo (3) | Dos rojas con reposición | Sí | Sí. 9/16 ✓ | No tiene | – |
| 11 Una de cada color (8) | Una roja y una azul sin devolver | Sí, pero «de la misma bolsa» se refiere a una bolsa que esta tarjeta no muestra | Me pierdo en la línea 2: dice «roja y azul» primero, pero la cuenta 6/10 · 4/9 empieza por azul, y el otro orden (4/10 · 6/9) no se escribe | No tiene | Resultado 8/15 ✓ |
| 12 Los dos premios (14) | Ganar los dos premios con 2 boletos | Sí | Sí. 1/45 ✓ | No tiene | – |
| 13 Buses tarde (3) | P(bus tarde) | Sí | Sí. 0,08 ✓ | No tiene | Los Datos dicen A, B y F; el enunciado, X, Y y «tarde» |
| 14 Tres máquinas (8) | P(pieza fallada) | Sí | Sí. 0,032 ✓ | No tiene | – |
| 15 Un positivo (14) | P(infectado \| positivo) | Sí | Sí. 90/180 = 1/2 ✓ | No tiene; una cuadrícula como la de la escena ayudaría | – |
| 16 Moneda que paga (3) | Ganancia promedio | Sí | Sí. 1 sol ✓ | No tiene | – |
| 17 Caras en dos monedas (8) | E[cantidad de caras] | Sí | Sí. 1 ✓ | No tiene | – |
| 18 El valor que falta (14) | Hallar x si E = 4 | Sí | Sí. 7 ✓; comprobé los distractores 11, 5 y 16 | No tiene | X mayúscula y x minúscula en la misma frase confunden |

Comprobé todas las cuentas y todas están bien. No vi nada encimado ni cortado en las tarjetas.

- **Las 3 que mejor se entienden:** 01, 15 y 12.
- **Las 3 que peor:** 11 (la bolsa «misma» y el orden de la cuenta), 07 (el dibujo regala la respuesta y no dice qué dado es la fila) y 13 (las letras de los Datos no son las del enunciado).
- **Niveles:** sí suben de verdad en cada idea (3 → 8 → 14). En la 14 aparecen alternativas y la explicación de cada error, lo que ayuda mucho.
- **Recuadro «Datos»:** ayuda cuando trae los datos del problema. Cuando solo trae la fórmula con A, B y F genéricas (13, 14 y los Ahora tú de union y bayes), distrae, porque hay que adivinar qué letra es qué. No regala la respuesta en ninguna.
- **Dibujos:** solo 3 de las 18 tarjetas tienen dibujo (01, 07 y 08, las tres con la tabla de dados), y en 07 y 08 la respuesta se ve antes del Resuelto. No hay ni una bolsa, ni las piezas falladas, ni la ruleta, aunque la escena sí las tenía.

## Lo que me trabó

- espacio · Juega: el rótulo «casillas que cumplen» se monta sobre «los casos a favor».
- espacio · En el mundo: el dibujo (dos cajas con «?») no muestra ningún objeto reconocible.
- union · Lee: el ícono de peón no se reconoce como ajedrez sin leer (parece cerradura); la leyenda recién sale en Juega.
- union y bayes · Ahora tú: los Datos usan A, B y F, pero el enunciado usa Física/Química o proveedores/malogrado; no se dice qué letra es qué.
- condicional · La regla: el dibujo no rotula cuál es A y cuál es B.
- reposicion · Lee y Juega: la ficha de «afuera» está pintada de rosado y no de naranja; parece un tercer color.
- reposicion · árboles (Lee, Regla, Así se resuelve, Ahora tú): el color va por rama y no por ficha («roja» en marrón y luego en verde).
- reposicion · La regla: «6/30» sin simplificar, y la frase sobre excluyentes no viene al caso.
- reposicion · Juega y bayes · Juega: los deslizadores (Blancas = 3, Falla A = 10 %) tienen el botón pegado a la izquierda, como si estuvieran en cero.
- bayes · Lee, Juega, Predice, Mira y Regla: el ícono de «máquina» parece una cámara de fotos.
- bayes · Así se resuelve y Ahora tú: solo piden la probabilidad total P(F); nunca practico Bayes al revés, que es el título de la idea.
- esperanza · Predice: la opción D trae su razón pegada y Luma casi la descarta por mí.
- tarjeta 07: el dibujo da la respuesta (un solo 8 en la fila marcada) y no dice que la fila es el dado blanco.
- tarjeta 08: el dibujo da la respuesta (los dos 7 a la vista entre las 11 marcadas).
- tarjeta 11: «de la misma bolsa» se refiere a una bolsa que no aparece, y la cuenta 6/10 · 4/9 no sigue el orden «roja y azul» del texto.
- tarjeta 13: los Datos dicen A, B y F; el enunciado, X, Y y «tarde».
- tarjeta 06: pares escritos con coma, (1, 6); en las demás, con punto y coma, (1; 3).
- tarjeta 18: X y x en la misma frase.
- tarjetas en general: solo 3 de 18 tienen dibujo; faltan las bolsas, las piezas y la ruleta.

## Correcciones de la ronda 1 (24 dic 2026, auditor del cierre)

Cada una con su prueba en `contenido/teoria/aritmetica/probabilidades.test.js`, sección «Lector en frío, ronda 1»
(fallan con la versión anterior), salvo las de solo dibujo, que se miraron en las capturas nuevas.

**Lo más serio**
1. **Tarjetas 07 y 08 (el dibujo daba la respuesta).** Las casillas de la condición siguen marcadas, pero sin número
   (`texto: 'nada'`): hay que pensar qué par da 8 o 7. La 07 dice además que la fila es el dado blanco. Prueba: con
   casillas marcadas, la tabla de un ejemplo no escribe sus números, y el dibujo no escribe la respuesta.
2. **Bayes al revés sin practicar.** Ya existían dos tipos que piden el origen dado el fallado (dos orígenes con
   porcentajes y dos urnas con moneda), pero la semilla 0, la primera que se ve, era la probabilidad total. Ahora el tipo
   es `(semilla + 1) % 3`: la semilla 0 de «Así se resuelve» y de «Ahora tú» es Bayes al revés, y lo son 2 de cada 3
   casos. Prueba: 200 de 300 semillas preguntan «¿de dónde viene?».
3. **Letras sin presentar.** Cada «Ahora tú» y «Así se resuelve» cuya fórmula usa A y B trae una línea más en Datos
   («A: llevan Física. B: llevan Química.», «A: el proveedor A. B: el proveedor B. F: sale malogrado.», «B: sumaron 7. A:
   el blanco es mayor que el negro.»). En los ejemplos, la fórmula usa las letras del enunciado: tarjeta 13 con X, Y y T
   («X, Y: las dos empresas. T: el bus llega tarde.»), el turno con M y T, la academia, las cajas y las tres máquinas con
   su F. En la regla condicional, el dibujo lleva el pie «B: va a danza (encendidas) · A: va a ajedrez».
4. **Colores del árbol y la ficha de afuera.** Un color por clase de ficha: «naranja» (o «roja», «de fresa»…) va en
   naranja en las dos ramas, y la otra clase sin color, en Lee, Juega, Mira, la regla, «Así se resuelve» y «Ahora tú».
   La lectura del juego y Mira escriben los dos factores en naranja. La ficha de «afuera» es naranja (era carmín). La
   leyenda del juego se rehízo («naranja: la ficha naranja, en las dos ramas»; «afuera: la ficha que ya salió y no
   vuelve»). Prueba: en todo árbol, una clase tiene un solo color; la ficha de afuera es de un color de su bolsa.
5. **Tarjeta 11.** «Una bolsa tiene 4 fichas rojas y 6 azules…», sin «la misma bolsa»; la solución escribe los dos
   órdenes, primero «roja y después azul: 4/10 · 6/9» y luego «azul y después roja: 6/10 · 4/9».

**Lo demás**
- espacio · Juega: la leyenda es más corta («marcadas: las casillas a favor», «36: todas las casillas»).
- espacio · En el mundo: se quitó el dibujo de las dos cajas con «?» (no aportaba).
- El peón se redibujó (cabeza, collar, cuerpo y base ancha) y la máquina de Bayes ahora es un cuerpo con engranaje, una
  boca de salida y un cuaderno que sale. Siguen siendo dibujos de prueba: Gerson decide.
- Deslizadores «Blancas = 3» y «Falla A = 10 %»: no se tocaron. El botón a la izquierda es su mínimo de verdad: con 2
  blancas el juego daría la respuesta de la Predice (4 y 2 → 2/5), y con 0 % de falla la misión se cumple sola (0 = 0).
  Que el mínimo parezca cero es del estilo del deslizador en la app (cuenta B): anotado para Gerson.
- La regla de «Uno tras otro»: el árbol termina en «1/5» (no «6/30») y se quitó la frase de los excluyentes.
- esperanza · Predice: la opción es «3», sin la razón pegada (mismo id, mismo error H-POSIBLE).
- Tarjeta 06: pares con punto y coma.
- Tarjeta 18: la incógnita es «a» («X vale 2 con 1/2, 5 con 1/4 y un número a con 1/4»).
- Más dibujos en los ejemplos, sin dar la respuesta: bolsas en «Devolviendo la ficha» y «Sin devolver» (ahora con fichas
  naranjas y blancas, como el dibujo), el árbol de «Dos penales» (solo 0,3 y 0,7 en cada rama) y la ruleta de «La ruleta
  de colores». Prueba: al menos 8 ejemplos con dibujo, y ninguno escribe su respuesta.

Después: pruebas de la unidad (29) y de la pieza en verde; `aud/rehacer.js 400` sin diferencias (posiciones 33–34 % por
idea); validador con `calidad: 2` simulada sin faltas.
