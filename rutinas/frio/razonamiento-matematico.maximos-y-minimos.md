# Lector en frío: «Máximos y mínimos» (razonamiento-matematico.maximos-y-minimos)

2 dic 2026. Capturas: scratchpad `e11/rm-cierre/lector/` (48 momentos y 18 tarjetas, 3, 8 y 14 de cada idea). Informe tal como lo entregó el lector; las correcciones van al final.


Lector: alumno de 5.º de secundaria de Juliaca que no conoce la app. Solo miré las imágenes.
En Lee, Mira y «Así se resuelve» solo veo la primera tarjeta o el primer paso; lo digo una vez y no lo cuento como falla.

## Parte 1: momentos

### 1. Una cota y un caso

- **Lee.** Un bote alargado con 12 personitas encima, y abajo «Esperan: 50» con muchas personitas en dos filas sobre una línea (el muelle). El bote lo reconozco sin texto; el muelle es solo una raya, pero se entiende. Tarjeta 1/4: 62 turistas, bote de 12 asientos, sin nadie de más. «Capacidad» subrayada, bien.
- **Juega.** Deslizador «Viajes n»; en n = 1: «van 12 de N = 62, faltan 50». Letras: N (turistas, naranja), c (asientos, verde), n (viajes, morado). Misión: el menor número de viajes. Aprendí que con 5 viajes faltan 2 y hace falta un sexto: 62 ÷ 12 = 5,17 → 6.
- **Predice.** Montacargas de 100 kg, 9 bolsas de cemento de 42,5 kg. Dibujo: una fila de bolsitas grises (las reconozco como bolsas por el texto; sin él parecen cajitas). Caben 2 por viaje (85 kg); 9 ÷ 2 = 4,5 → 5. Opciones 3; 4,5; 5; 4. El recuadro Datos dice «Las 9 bolsas juntas pesan 382,5 kg»: eso me empuja a dividir 382,5 ÷ 100 = 3,8 → 4, que es la trampa. Está bien como trampa, pero el recuadro «Datos» la sirve en bandeja.
- **Mira** (solo el paso 1). Arriba dice «Montacargas: hasta 100 kg por viaje» y «Cada bolsa de cemento: 42,5 kg», y entre los dos hay un **hueco blanco grande sin dibujo**: no se ven las bolsas ni el montacargas. Puede que aparezcan al darle play, pero en la pantalla quieta parece roto. El texto (2 × 42,5 = 85 ≤ 100, tres ya pasan) es claro.
- **La regla.** Dibujo: cinco cajones (viajes) con 2 bolsas cada uno y el último con 1 y un hueco punteado. Muy claro. La regla (cota: con un viaje menos no alcanza; caso: con ese número sí se arma) se entiende; 9 ÷ 2 = 4,5 → n = 5. El «Vale si» explica los dos límites (lugares y kilos): bien.
- **En el mundo.** Bloques de 4 KB en el disco. Se conecta bien: 9 ÷ 4 = 2,25 → 3 bloques = 12 KB. Opciones 12, 9, 8. Buena.
- **Así se resuelve** (solo el paso 1): 72 turistas en botes de 15. El dibujo de arriba es solo texto («Botes de 15 lugares», «Esperan 72») sobre una raya: no hay bote dibujado, a diferencia de Lee y Juega.
- **Ahora tú.** «162 cajas de fruta... en camionetas de 25 lugares cada **uno**»: debería ser «cada una». Y el dibujo dice «Esperan 162», como si fueran personas; para cajas suena raro. Cuenta: 162 ÷ 25 = 6,48 → 7. Opciones 7; 6,48; 8; 6. Bien.
- **Aprendí:** el mínimo se prueba con dos cosas: con uno menos no alcanza y con ese número sí se arma; si sobra algo, se redondea hacia arriba.
- **Mi ejercicio:** 50 alumnos en combis de 14 asientos. 50 ÷ 14 = 3,57 → 4 combis (con 3 caben 42, faltan 8).

### 2. Para ganar con pocos votos

- **Lee.** Una pizarra con palotes: Lista A 7, B 5, C 3. Lo reconozco sin texto (palotes de cinco en cinco). Tarjeta 1/4 bien.
- **Juega.** V = 31, k = 3; con g = 7, B y C llegan a 12. Muevo «Votos de A». Letras claras (V, g, k). Aprendí que si A sube, B y C bajan, y A gana desde g = 11 (11, 10, 10).
- **Predice.** 4 listas, 50 votos. g + 3(g − 1) ≥ 50 → 4g ≥ 53 → g = 14 (14 + 12 + 12 + 12 = 50). Opciones 14, 17, 13, 26. Buenas trampas (13 = 50 ÷ 4 sin redondear bien; 26 = más de la mitad).
- **Mira** (solo el paso 1). Claro: las otras con un voto menos que ella.
- **La regla.** Pizarra 14, 12, 12, 12 en colores: muy buena. Pero la frase «Al revés: para el mayor valor de uno, los demás reciben lo menos permitido (al menos 5, o todos distintos: 1, 2, 3...)» **cae de la nada**: ¿de dónde sale «al menos 5»? No hay ningún ejemplo de eso en esta idea. Me confundió.
- **En el mundo.** Alcaldes sin segunda vuelta (Ley 26864). Pregunta: 10 listas, ¿con qué parte mínima podría ganar? g + 9(g − 1) ≥ V → un poco más del 10 %. Opciones «un poco más del 11 %», «más del 50 %», «un poco más del 10 %». Las A y C se parecen tanto que tuve que hacer la cuenta con cuidado; está bien que obligue a pensar.
- **Así se resuelve** (solo el paso 1): 4 listas, 148 votos. (g + 3(g − 1) ≥ 148 → g = 38.)
- **Ahora tú.** 6 listas, 98 votos: 6g ≥ 103 → g = 18 (18 + 5 × 17 = 103 ≥ 98; con 17: 17 + 5 × 16 = 97 < 98). Opciones 18, 20, 50, 17. Bien.
- **Aprendí:** para que la ganadora tenga lo menos posible, las demás tienen un voto menos que ella cada una.
- **Mi ejercicio:** 5 listas, 72 votos: g + 4(g − 1) ≥ 72 → 5g ≥ 76 → g = 16 (16 + 4 × 15 = 76 ≥ 72; con 15: 15 + 56 = 71 < 72).

### 3. Suma fija, producto mayor

- **Lee.** Un rectángulo gris con esquinas marcadas (el cerco). Sin el texto no sabría que es un biohuerto: es solo un rectángulo, sin plantas ni malla. Tarjeta 1/4: 24 m de malla, se usa toda.
- **Juega.** x = 1, y = 11, S = 11 m². Un rectángulo flaquito con cuadrícula. Letras: x (ancho, verde), y (largo), S (área, morado), P (malla, naranja). **La y no tiene color** (en el dibujo y en la leyenda va en negro), las otras sí. Aprendí que el área crece al acercarse a un cuadrado (6 × 6 = 36).
- **Predice.** Con pared del colegio (un lado sin malla): x + 2y = 24. x = 12, y = 6, S = 72. Opciones 36, 72, 64. Bien: 36 y 64 son las trampas de usar los cuatro lados o el cuadrado.
- **Mira** (solo el paso 1). Muestra el cuadrado 8 × 8 = 64 con la pared. Entiendo que es el camino equivocado que luego se corrige, pero sin ver los otros pasos queda raro que el primer paso enseñe la trampa como si fuera respuesta.
- **La regla.** Clara: con la pared, las dos partes son x y 2y; iguales → x = 2y = 12 → S = 72. El dibujo 12 × 6 lo confirma.
- **En el mundo.** Encuestas, p = q = 0,5. Pregunta 0,4 × 0,6 = 0,24, menor. Buena y bien conectada.
- **Así se resuelve** (solo el paso 1): 60 m, lados enteros → 15 × 15 = 225.
- **Ahora tú.** 118 m: x + y = 59, impar → 29 × 30 = 870. Opciones 870,25; 3 480; 114; 870. Buena trampa el 870,25 (29,5²).
- **Aprendí:** si dos partes suman fijo, su producto es mayor cuando son iguales, y con enteros, cuando son lo más parecidas.
- **Mi ejercicio:** 40 m de malla con pared en un lado: x + 2y = 40 → x = 2y = 20 → y = 10, S = 200 m².

### 4. El precio que más recauda

- **Lee.** Una casita con techo que dice «Boletería» y un cartel S/ 10; al lado, un rectángulo gris con «S/ 10» arriba y «120 personas» abajo. Sin el texto no sé que la casita es una boletería (es una casa con letrero), pero el letrero basta. Tarjeta 1/4: la función de títeres, a S/ 10 vienen 120 y por cada sol que baja llegan 20 más. Bien contado.
- **Juega.** Me piden bajar el precio con el deslizador «Rebaja x (S/)» hasta que se junte lo más posible. Letras: p (precio, naranja), q (personas), R (lo recaudado, el área del rectángulo, morado), x (soles de rebaja, verde). Entiendo que el alto del rectángulo es el precio y el ancho la gente, así que R es el área. Muy claro. Aprendí que bajar el precio trae gente pero cobra menos, y en algún punto conviene parar.
- **Predice.** Pensión a S/ 8, 80 menús, cada S/ 1 más vende 4 menos. ¿Qué precio da más? Opciones S/ 28, 14, 8, 6. Aquí el dibujo de la pensión es la misma casita de la boletería con otro letrero: sin leer no sabría que es una pensión. No traba. Calculé: (8 + x)(80 − 4x) vale 0 en x = −8 y x = 20, punto medio 6, precio 14. Buenos distractores (28 = 8 + 20, 6 = x).
- **Mira** (solo el paso 1). R = (8 + x)(80 − 4x). Faro dice «Busca los dos precios que juntan cero»: me hizo dudar. Lo que vale cero es R, y los «dos ceros» son valores de x (−8 y 20), no precios; «juntan cero» suena raro.
- **La regla.** Clara: R vale 0 cuando el precio llega a 0 y cuando nadie compra, es simétrica y el mayor está en el punto medio; se responde lo que piden (el precio o R), no x. La cuenta «(−8 + 20) ÷ 2 = 6 ⇒ p = S/ 14» salta del 6 al 14 sin escribir 8 + 6; lo entendí porque venía de Predice, pero un paso más ayudaría. El dibujo marca el rectángulo de 784 con el viejo en punteado: ayuda.
- **En el mundo.** Greenshields (1935) y el tránsito: autos por hora = autos por km × rapidez. Se conecta bien con la regla: con 0 autos y con 120 (atasco) pasan 0, así que lo mejor es 60. La pregunta es buena. «La rapidez baja en línea recta» me costó un poco: entendí «baja parejo».
- **Así se resuelve** (solo el paso 1): polos a S/ 35, 75 polos, 5 más por sol. El recuadro «Datos» trae R = p × q y punto medio: útil.
- **Ahora tú.** S/ 32, 84 pasajes, 6 más por sol. (32 − x)(84 + 6x): ceros 32 y −14, punto medio 9, precio S/ 23. Está entre las opciones (16, 32, 9, 23). Bien.
- **Aprendí:** si cada sol mueve la gente siempre igual, el mejor precio está a medio camino entre los dos valores que dan cero.
- **Mi ejercicio:** a S/ 20 se venden 50 tortas y por cada S/ 1 que baja se venden 5 más. R = (20 − x)(50 + 5x), ceros x = 20 y x = −10, punto medio 5, precio S/ 15, R = 15 × 75 = 1125 (con 14: 14 × 80 = 1120; con 16: 16 × 70 = 1120). Me salió.

### 5. Dividir casillas no basta (encaje)

- **Lee.** Tablero de damas 6 × 6 con tres fichas de dominó (rectángulos que tapan dos casillas). Lo reconozco sin texto. Tarjeta 1/3 bien.
- **Juega.** Tablero 6 × 6, una moneda en la esquina de arriba y otra que muevo con «Fila» y «Columna». Dice «Libres: 16 oscuras y 18 claras; caben 16 fichas». Misión: lograr 17. Entendí que tengo que poner la segunda moneda en una clara. Las leyendas (oscura, clara, moneda, ficha) ayudan. Muy buen juego.
- **Predice.** 8 × 8 con dos esquinas opuestas tapadas. Opciones 30, 32, 31, 62. Las dos esquinas son oscuras: quedan 30 oscuras y 32 claras, caben 30. El 31 es la trampa de dividir 62 ÷ 2. Buena.
- **Mira** (solo el paso 1): dos casillas vecinas son de distinto color, cada ficha tapa una oscura y una clara. Claro.
- **La regla.** «Caben como mucho tantas fichas como casillas libres del color que menos hay.» Clara. Usa «cota» (subrayada), que viene de la idea 1. El dibujo con las 30 fichas armadas convence.
- **En el mundo.** ADN: A con T, G con C; Chargaff 1950. La pregunta (30 % de A, ¿cuánto de T?) es fácil, 30 %. Pero me hizo dudar qué tiene que ver con el **máximo**: aquí no se busca cuántas caben, solo que van en pareja. Se parece al tablero, pero no explica la regla del máximo. La palabra «planta» aparece subrayada como si fuera difícil: raro.
- **Así se resuelve** (solo el paso 1): 8 × 8 con monedas en una casilla del medio y en la esquina. No pude saber bien de qué color es la casilla bajo la moneda del medio porque la moneda la tapa; tendría que contarlo por la fila. No traba, pero en estos dibujos convendría que se viera el color debajo de la moneda.
- **Ahora tú.** 8 × 9 con dos monedas en la columna 5 (filas 3 y 7). Conté: las dos van en oscuras; 36 oscuras y 36 claras → 34 y 36 → 34 fichas. Opciones 34, 70, 36, 35. Bien (35 es la trampa de 70 ÷ 2).
- **Aprendí:** para saber cuántas fichas caben, cuento las libres de cada color y me quedo con el menor.
- **Mi ejercicio:** tablero 6 × 6, tapo una esquina oscura y una casilla clara del medio. Quedan 17 oscuras y 17 claras: caben como mucho 17 (y en general se arman).

### 6. Reflejar para enderezar el camino

- **Lee.** Una casa A, una chacra B (un cajón con plantitas) y un río abajo. La casa la reconozco; la chacra no la reconocería sin texto (parece una maceta o un cajón), pero tiene la letra B y el texto la nombra. Tarjeta 1/4: Rosa lleva un balde del río a la chacra y quiere caminar lo menos.
- **Juega.** a = 30 m, b = 60 m, d = 120 m; el deslizador mueve el punto donde toca el río. L ≈ 30 + 134,2 ≈ 164,2 m (comprobé √(120² + 60²) ≈ 134,2). Letras claras salvo **d: «la distancia entre sus pies»**: me hizo dudar; «pies» de la casa y la chacra no lo entiendo a la primera (¿los pies de Rosa?). Después adiviné que es el punto del río justo frente a cada una. Aprendí que un tramo se acorta y el otro se alarga.
- **Predice.** a = 20, b = 60, d = 80. Con el reflejo: x = 80 × 20 / 80 = 20 m. Opciones 20, 0, 60, 40 (en el medio). Bien; el aviso «no está a escala» ayuda.
- **Mira** (solo el paso 1): el camino tiene dos tramos y quebrado no se ve cuál es el más corto. Claro.
- **La regla.** Dibujo con B′ abajo del río y la recta punteada de A a B′. Se entiende: cada camino a B mide lo mismo que a B′, y el más corto es la recta. L = √(80² + 80²) ≈ 113,1 m: correcto (a + b = 80). Muy buena.
- **En el mundo.** Herón y el espejo; se conecta perfecto con la regla. Pregunta: lámpara a 3 m, ojo a 1,5 m, 6 m entre pies; rebota a 6 × 3 / 4,5 = 4 m. Opciones 4, 2, 3. Bien. Otra vez «sus pies».
- **Así se resuelve** (solo el paso 1): a = 54, b = 6, d = 45. En el dibujo la etiqueta «6 m» queda pegada a la línea del río, casi encima; se lee, pero apretada. (L = √(45² + 60²) = 75.)
- **Ahora tú.** a = 6, b = 18, d = 32: √(32² + 24²) = 40 km. Opciones 42,72; 34,18; 40; 41,17. Comprobé las trampas: 42,72 = ir derecho al río y luego a B; 34,18 usa b − a; 41,17 toca en el medio. Bien.
- **Aprendí:** para ir de A a una recta y a B, reflejo B al otro lado y la recta de A a B′ es el camino más corto.
- **Mi ejercicio:** a = 5, b = 7, d = 9: L = √(9² + 12²) = 15 m; toca a 9 × 5 / 12 = 3,75 m del pie de A.

## Parte 2: tarjetas de ejemplos (comprobé cada cuenta)

- **01 Cajas en el estante (n.º 3).** Piden el máximo de cajas de 7 kg con 50 kg. Tengo todo. Resuelto claro: 7 × 7 = 49, 8 × 7 = 56; 50 ÷ 7 ≈ 7,14 → 7. Sin dibujo, no hace falta. Bien.
- **02 Asientos vacíos (n.º 8).** 75 ÷ 20 = 3,75 → 4 viajes, 80 − 75 = 5. Claro. Sin dibujo. Bien.
- **03 Cajas en la camioneta (n.º 14).** Dos límites. 900 ÷ 85 ≈ 10,6 → 10 < 12; 82 ÷ 10 = 8,2 → 9. Lo sigo. Las trampas están bien explicadas (6970 ÷ 900 ≈ 7,7 → 8). Buena.
- **04 Solo dos listas (n.º 3).** 23 + 22 = 45. Claro. El Datos nombra V y k pero el resuelto solo usa g: sobra un poco.
- **05 Con votos en blanco (n.º 8).** 60 − 6 = 54; con 14, las otras a lo más 39 < 40; con 15, 13 cada una. Lo sigo. Buena.
- **06 Alcancía con dos de cada (n.º 14).** Este va en «Para ganar con pocos votos» (reparto extremo) aunque son monedas; está bien porque es «lo menos a los demás». 2 × 8 = 16, quedan 4 en monedas de S/ 1 → 10. Correcto. Pero la regla de la idea no dice nada de «poner lo que sobra en la moneda más chica»; lo deduje solo.
- **07 Lados enteros con 30 m (n.º 3).** 15 impar → 7 × 8 = 56. Claro.
- **08 Dos enteros que suman 25 (n.º 8).** 12 × 13 = 156; 11 × 14 = 154. Claro. Es **más fácil** que la 07 y lleva número 8: aquí el nivel no sube.
- **09 Tres parcelas junto a la pared (n.º 14).** x + 4y = 48 → x = 24, y = 6, S = 144. Comprobé las trampas: 16 × 8 y 12 × 9 cumplen x + 4y = 48; 192 = 24 × 8 (x + 3y); 288 = 24 × 12 (x + 2y). Todo bien. «Cada parte vale 24» lo entendí recién con la línea de abajo. Falta un dibujo del terreno con la pared y las dos mallas de adentro: es la tarjeta que más lo necesitaba. La y no tiene color en «x = 24, y = 6».
- **10 Entre los dos ceros (n.º 3).** (−10 + 30) ÷ 2 = 10. Claro, pero el enunciado usa x sin decir qué es x («¿con qué valor de x?»): falta decir qué mide x.
- **11 No responder la subida (n.º 8).** (12 + x)(60 − 3x), ceros −12 y 20, x = 4, p = 16 (R = 16 × 48 = 768). Lo sigo. Buena lección de responder p y no x.
- **12 Las entradas del cine (n.º 14).** (12 − x)(80 + 10x), ceros 12 y −8, x = 2, 100 alumnos (R = 10 × 100 = 1000). Correcto. Buena.
- **13 Casillas oscuras libres (n.º 3).** Dibujo 6 × 6 con dos esquinas tapadas; las dos son oscuras (lo comprobé). 18 − 2 = 16. Es demasiado fácil y **no usa la idea** (no pregunta por fichas); el dato «dos casillas que comparten un lado son de distinto color» sobra. El dibujo da la respuesta contando.
- **14 Dos claras tapadas (n.º 8).** Comprobé en el dibujo: las dos monedas están en casillas claras. 32 oscuras, 30 claras → 30 fichas. Claro. «y se arman» lo dice sin mostrar cómo; lo creo.
- **15 Cuatro monedas oscuras (n.º 14).** Las cuatro monedas en oscuras (lo comprobé por filas). 28 fichas. Trampas bien explicadas. Buena.
- **16 Igual de lejos (n.º 3).** 60 ÷ 2 = 30. Claro. El rótulo «60 m» queda pegado a la franja del río, casi encima. Otra vez «sus pies»: no sé a la primera qué es el pie de una casa.
- **17 Cuánto se ahorra (n.º 8).** 24 + √(48² + 40²) = 24 + 62,48 = 86,48; √(48² + 64²) = 80; diferencia 6,48 ≈ 6,5. Correcto. Ojo: el primer camino («derecho al río y luego a B») no está explicado en el dibujo; tuve que imaginar que se baja recto y después se va en diagonal hasta B. El resuelto escribe 86,48 − 80 ≈ 6,5 pero la diferencia exacta es 6,48: está bien, solo que redondea dos veces.
- **18 El paseo por la orilla (n.º 14).** √(32² + 24²) = 40. Trampas comprobadas (32,6; 40,3; 56; 24). **El enunciado habla de un lago y su orilla, pero el Datos dice «del río» y el dibujo dice «río»**: cambia la palabra en la misma tarjeta.

**Las 3 que mejor se entienden:** 05 (votos en blanco), 12 (cine), 15 (cuatro monedas).
**Las 3 que peor:** 09 (tres parcelas, sin dibujo), 17 (cuánto se ahorra, el camino directo no se dibuja), 13 (demasiado fácil y no usa la idea).

**¿Suben los niveles?** En general sí (3 → 8 → 14), sobre todo en cota y caso, votos, precio y tablero. No suben en suma fija: la 08 es más fácil que la 07.

**El recuadro «Datos»** ayuda casi siempre porque recuerda definiciones (ganar, punto medio, Pitágoras). Lo malo: en Predice de la idea 1 regala la cuenta de la trampa («las 9 bolsas juntas pesan 382,5 kg»); en la 13 y la 04 trae datos que no se usan; en la 18 dice «río» cuando el problema es de un lago.

## Lo que me trabó

- Idea 1, Mira (paso 1): hueco blanco grande donde debería estar el montacargas con las bolsas; parece roto.
- Idea 1, Predice: el Datos «las 9 bolsas juntas pesan 382,5 kg» empuja a la trampa.
- Idea 1, Así se resuelve y Ahora tú: no hay bote ni camioneta dibujados, solo texto sobre una raya.
- Idea 1, Ahora tú: «camionetas de 25 lugares cada uno» (debe ser «cada una») y «Esperan 162» para cajas.
- Idea 2, La regla: «al menos 5, o todos distintos: 1, 2, 3...» cae sin ningún ejemplo antes; no entendí de dónde sale.
- Idea 3, Lee: el rectángulo no se reconoce como biohuerto sin leer.
- Idea 3, Juega (y tarjeta 09): la y no tiene color, x, S y P sí.
- Idea 3, Mira (paso 1): el primer paso muestra el 8 × 8 = 64 (la trampa) sin avisar que está mal.
- Idea 4, Mira: «Busca los dos precios que juntan cero»: los ceros son valores de x, no precios, y «juntan» confunde.
- Idea 4, La regla: salta de x = 6 a p = S/ 14 sin escribir 8 + 6.
- Idea 4, Predice: la pensión es la misma casita de la boletería; sin leer no se reconoce.
- Idea 5, En el mundo: el ADN muestra parejas, pero no explica la regla del máximo; «planta» subrayada sin razón.
- Idea 5, Así se resuelve: la moneda tapa el color de la casilla y hay que contar para saberlo.
- Idea 6, Lee: la chacra (cajón con plantitas) no se reconoce sin texto.
- Idea 6 y tarjetas 16 a 18: «la distancia entre sus pies» no se entiende a la primera.
- Idea 6, Así se resuelve: la etiqueta «6 m» queda casi encima de la línea del río.
- Tarjeta 08: más fácil que la 07; el nivel no sube en suma fija.
- Tarjeta 09: falta el dibujo del terreno con la pared y las mallas de adentro.
- Tarjeta 10: no dice qué mide x.
- Tarjeta 13: demasiado fácil, no usa fichas ni la idea; el Datos sobra.
- Tarjeta 16: el rótulo «60 m» pegado a la franja del río.
- Tarjeta 17: el camino «derecho al río y luego a B» no está dibujado.
- Tarjeta 18: el enunciado dice lago y orilla; el Datos y el dibujo dicen río.

## Correcciones de la ronda 1

2 dic 2026, por el auditor de cierre (`docs/metodo/unidad/cierre-delegado.md`, paso 4). Pruebas nuevas en
`maximos-y-minimos.test.js` («lector en frío: …»), que fallan con la versión anterior. Capturas nuevas: scratchpad
`e11/rm-cierre/v2/`.

| Lo que señaló | Qué se hizo |
| --- | --- |
| Idea 1, Mira paso 1: hueco blanco | El primer viaje (2 bolsas, 85 kg) se ve desde el paso 1; los otros aparecen en el paso 2. |
| Idea 1, Predice: «las 9 bolsas juntas pesan 382,5 kg» | Quitado de Datos; queda solo el peso de una bolsa. La prueba exige que no vuelva. |
| Idea 1, Ahora tú y Así se resuelve: sin vehículo; «cada uno»; «Esperan 162» cajas | Se dibuja un viaje vacío del vehículo (bote, combi, bus, camioneta o montacargas) con sus lugares; «cada una» con camionetas y combis; el rótulo dice «Cajas: 162» o «Carga: 30» cuando no son personas. |
| Idea 2, regla: «al menos 5, o todos distintos» cae de la nada | Mira paso 4 ahora presenta los dos casos (al menos 5 → 35; sin dos iguales → 1, 2 y 3) y la regla remite a ese paso. |
| Idea 3: la y sin color | **Decidido por la sesión, Gerson revisa después:** la y sigue en tinta (el mapa de colores de la unidad la deja así porque no se elige: la fija el ancho; un sexto color no cabe junto al naranja de P, molde §5b). La leyenda ahora dice «y: el largo, que lo fija el ancho». |
| Idea 3, Mira paso 1: el 8 × 8 = 64 sin aviso | «Para comparar: un cuadrado de 8 m… ¿Será lo más?». |
| Idea 4, Mira: «los dos precios que juntan cero» | «Busca los dos valores de x con los que R vale 0». |
| Idea 4, regla: salta de x = 6 a S/ 14 | Ecuación de la regla: x = 6 ⇒ p = 8 + 6 = S/ 14 (sin cortes a 390 px, `ecuaciones-ancho.js`). |
| Idea 5, En el mundo: el ADN no explica el máximo; «planta» subrayada | El párrafo 2 dice que cada peldaño, como cada ficha, usa una pieza de cada clase, y que no hay más peldaños A–T que bases de la clase que menos hay. La pregunta ahora pide un máximo: con 18 piezas A y 27 T de un modelo escolar, 18 peldaños (distractores 22, dividir 45 entre 2, RMP218; y 27, la clase mayor, RMP51). «Planta» ya no aparece. |
| Idea 6 y tarjetas 16–18: «la distancia entre sus pies» | Nuevo término del glosario «pie» (con 3 ejemplos), un dato «Pie de un punto: el punto de la orilla justo frente a él, el más cercano» en todo ejercicio que dice «pies» (ejemplos, Así se resuelve, Ahora tú y la práctica `rm-extremos`), y la tarjeta «Las letras» lo explica. La leyenda de d: «el tramo de orilla entre A y B». En el mundo (Herón) ya no usa «pies»: «del punto bajo la lámpara a esa persona hay 6 m». |
| Tarjeta 08: más fácil que la 07 | El ejemplo 8 de suma fija ahora pide dos enteros que suman 25 con uno múltiplo de 5 (150: el tope obliga a elegir el permitido más cercano a la mitad, como dice el «Vale si»). |
| Tarjeta 09: sin dibujo | Figura del terreno con la pared y las dos mallas de adentro. |
| Tarjeta 10: no dice qué mide x | «En una feria, x son los soles que sube el precio de la entrada…». |
| Tarjeta 13: fácil y sin la idea | Nuevo ejemplo 3 de la idea 5: tablero de 3 × 4 con dos oscuras tapadas, ¿cuántas fichas? (4; emparejamiento comprobado aparte). |
| Tarjeta 17: el camino derecho sin dibujar | La figura dibuja el camino que baja derecho al río y sigue a B. |
| Tarjeta 18: lago en el enunciado, río en Datos y dibujo | El enunciado dice río, como el dibujo y los Datos. |
| Dibujos que no se reconocen (biohuerto, casita, chacra) | Ya van marcados como prueba (`data-prueba="si"` en todas las escenas de `rm-optimo`). Gerson decide cuáles reemplaza. |
| La moneda tapa el color de la casilla | La moneda es más chica y translúcida: se ve el color de debajo. |
| Rótulos sobre la línea del río («6 m», «60 m») | a y b no bajan de 6 px sobre la orilla (si la línea es corta, el rótulo se corre al lado de la casa o la chacra); d baja a 28 px bajo la orilla. La prueba de la pieza (encuadre y rótulos) sigue en verde. |

Quedó sin cambio (menor): la tarjeta 04 nombra V y k en Datos aunque el resuelto usa solo g; la 06 deduce «lo que sobra va
en la moneda más chica» sin que la regla lo diga; la 17 redondea dos veces (86,48 − 80 ≈ 6,5).
