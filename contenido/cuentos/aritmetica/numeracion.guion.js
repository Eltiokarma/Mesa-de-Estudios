// Guion de «Los tamales de Simón», traído con herramientas/cuentos/traer.mjs. No se corrige aquí: se corrige el guion y se vuelve a traer.
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.GuionesDe = root.GuionesDe || {})[d.unidad] = d; })(typeof self !== 'undefined' ? self : this, {
 "unidad": "aritmetica.numeracion",
 "titulo": "Los tamales de Simón",
 "enunciado": "Simón empaca tamales. Con cada 5 tamales llena una bolsa y con cada 5 bolsas llena una caja, siempre que se pueda. En la etiqueta del pedido escribe tres cifras, de izquierda a derecha: las cajas, las bolsas que quedaron fuera de las cajas y los tamales sueltos. ¿Qué etiqueta lleva un pedido de 59 tamales? ¿Y si las bolsas fueran de 6 tamales y las cajas, de 6 bolsas?",
 "ensena": "Escribir un número en otra base es juntar las mismas cosas en grupos de otro tamaño: lo que sobra en cada ronda es una cifra, y siempre es menor que la base.",
 "partes": [
  "La situación",
  "Ocho tamales",
  "El pedido de la bodega",
  "Lo mismo, con divisiones",
  "Un caso más: bolsas de seis"
 ],
 "dudas": [
  "El guion pasa de base diez a otra base. Volver a base diez aparece solo como comprobación, y pasar entre dos bases que no son diez queda para otro ejercicio.",
  "En la historia no hay nada más grande que una caja. Con cinco cajas (125 tamales o más), la base cinco pediría una cuarta casilla; el guion no llega hasta ahí."
 ],
 "frases": [
  {
   "i": "nu01",
   "p": 0,
   "c": "calma",
   "t": "Antes de que salga el sol, Simón empaca [a]los tamales que preparó su familia.",
   "ve": "Una cocina con una olla grande, humeante. En la señal, una mesa llena de tamales envueltos en hojas."
  },
  {
   "i": "nu02",
   "p": 0,
   "c": "explica",
   "t": "Cada cinco tamales [a]llenan una bolsa. Y cada cinco bolsas [b]llenan una caja. (1) Siempre que puede llenar una bolsa o una caja, la llena.",
   "ve": "Primera señal: cinco tamales entran en una bolsa. Segunda señal: cinco bolsas entran en una caja. Las dos muestras se quedan arriba, chiquitas."
  },
  {
   "i": "nu03",
   "p": 0,
   "c": "explica",
   "t": "En cada pedido pega una etiqueta con tres casillas. [a]Ahí anota las cajas, [b]las bolsas que quedaron fuera [c]y los tamales sueltos. (1)",
   "ve": "Una etiqueta con tres casillas vacías. En cada señal, bajo una casilla, de izquierda a derecha: «cajas», «bolsas», «sueltos»."
  },
  {
   "i": "nu04",
   "p": 0,
   "c": "curioso",
   "t": "Hoy, una bodega le pidió [a]59 tamales. ¿Qué escribirá Simón en cada casilla? (1)",
   "ve": "En la señal, una hoja de pedido: «59 tamales». Junto a ella, la etiqueta con un «?» en cada casilla."
  },
  {
   "i": "nu05",
   "p": 1,
   "c": "curioso",
   "t": "Empecemos con ocho tamales. ¿Cuántas bolsas se llenan y cuántos tamales quedan sueltos? (2) [a]Se llena una bolsa y sobran tres.",
   "ve": "Ocho tamales sueltos sobre la mesa. En la señal, cinco entran en una bolsa y tres quedan afuera."
  },
  {
   "i": "nu06",
   "p": 1,
   "c": "explica",
   "t": "En la etiqueta van [a]un uno en las bolsas y un tres en los sueltos. (1)",
   "ve": "Una etiqueta de prueba: la casilla de las cajas, vacía; en la señal, «1» en bolsas y «3» en sueltos."
  },
  {
   "i": "nu07",
   "p": 1,
   "c": "curioso",
   "t": "Llega un tamal más: [a]ya son cuatro sueltos. ¿Qué pasa si llega otro? (2)",
   "ve": "En la señal entra un tamal, y la casilla de sueltos cambia a «4». Otro tamal espera en la mano de Simón."
  },
  {
   "i": "nu08",
   "p": 1,
   "c": "sorpresa",
   "t": "[a]Con cinco sueltos se llena otra bolsa. [b]La etiqueta queda en dos bolsas y cero sueltos. (1)",
   "ve": "Primera señal: los cinco sueltos entran en una segunda bolsa. Segunda señal: la etiqueta dice «2» en bolsas y «0» en sueltos."
  },
  {
   "i": "nu09",
   "p": 1,
   "c": "piensa",
   "t": "Por eso, en la etiqueta, ni los sueltos ni las bolsas llegan a cinco: [a]cinco iguales se juntan y suman uno en la casilla de la izquierda. (1)",
   "ve": "En la señal, una flecha va de la casilla de sueltos a la de bolsas: «5 sueltos → 1 bolsa». Debajo, otra va de bolsas a cajas: «5 bolsas → 1 caja»."
  },
  {
   "i": "nu10",
   "p": 1,
   "c": "explica",
   "t": "Anotar así, juntando de cinco en cinco, es escribir en base cinco. Sus cifras son [a]cero, uno, dos, tres y cuatro. (1)",
   "ve": "Rótulo: «base 5». En la señal: «cifras: 0, 1, 2, 3, 4»."
  },
  {
   "i": "nu11",
   "p": 2,
   "c": "curioso",
   "t": "Volvamos al pedido de 59. ¿Cuántas bolsas se llenan? (2) [a]Once, que llevan 55 tamales. [b]Sobran cuatro, y no alcanzan para otra bolsa. (1)",
   "ve": "Los 59 tamales. Primera señal: once bolsas llenas. Segunda señal: cuatro tamales quedan aparte. La etiqueta sigue con sus «?»."
  },
  {
   "i": "nu12",
   "p": 2,
   "c": "escucha",
   "t": "Pero cinco bolsas llenan una caja. ¿Qué dirá la etiqueta cuando Simón termine de juntar?",
   "ve": "Las once bolsas y los cuatro sueltos. La etiqueta, con sus tres rótulos y sus tres «?».",
   "o": [
    "114",
    "214 ✓",
    "412",
    "No sé"
   ]
  },
  {
   "i": "nu12a",
   "p": 2,
   "c": "alegria",
   "t": "Dos, uno, cuatro. Terminemos de llenar las cajas para verlo.",
   "ve": "",
   "m": "214"
  },
  {
   "i": "nu12b",
   "p": 2,
   "c": "piensa",
   "t": "Parece que escribiste las once bolsas y, al lado, los cuatro sueltos. Pero esas once todavía se pueden juntar. ¿Cuántas cajas llenan?",
   "ve": "Las once bolsas se encienden. Al lado, una caja vacía.",
   "m": "114"
  },
  {
   "i": "nu12c",
   "p": 2,
   "c": "piensa",
   "t": "Los cuatro sueltos salieron primero, es cierto. Mira en qué lado de la etiqueta está su casilla.",
   "ve": "Se enciende el rótulo «sueltos» de la etiqueta.",
   "m": "412"
  },
  {
   "i": "nu12n",
   "p": 2,
   "c": "calma",
   "t": "Haz con las bolsas lo mismo que con los tamales: júntalas de cinco en cinco.",
   "ve": "Un aro punteado rodea cinco de las once bolsas.",
   "m": "No sé"
  },
  {
   "i": "nu13",
   "p": 2,
   "c": "explica",
   "t": "Con las once bolsas, Simón llena [a]dos cajas, [b]y una bolsa queda fuera. (1)",
   "ve": "Primera señal: diez bolsas entran en dos cajas. Segunda señal: la bolsa que queda se aparta, junto a los cuatro sueltos."
  },
  {
   "i": "nu14",
   "p": 2,
   "c": "explica",
   "t": "Ya no se puede juntar nada más. En la etiqueta escribe [a]dos cajas, [b]una bolsa y [c]cuatro sueltos. (1)",
   "ve": "En cada señal se llena una casilla: «2», «1», «4»."
  },
  {
   "i": "nu15",
   "p": 2,
   "c": "piensa",
   "t": "¿Siguen ahí los 59? Una caja lleva cinco bolsas de cinco, o sea, 25 tamales. [a]Dos cajas llevan cincuenta. (1)",
   "ve": "Una caja se abre y muestra sus cinco bolsas: 5 × 5 = 25. En la señal, cuaderno: 2 × 25 = 50."
  },
  {
   "i": "nu16",
   "p": 2,
   "c": "alegria",
   "t": "Con los cinco de la bolsa y los cuatro sueltos, [a]son 59. Los tamales son los mismos: Simón solo los juntó. (1)",
   "ve": "Cuaderno, en la señal: 50 + 5 + 4 = 59. Al lado, la etiqueta «2 1 4»."
  },
  {
   "i": "nu17",
   "p": 3,
   "c": "explica",
   "t": "En base cinco, 59 se escribe [a]⟦214₍₅₎|dos, uno, cuatro⟧. El cinco pequeño dice de cuánto en cuánto se juntó. (1)",
   "ve": "Cuaderno, en la señal: 59 = 214₍₅₎. El 5 pequeño se enciende."
  },
  {
   "i": "nu18",
   "p": 3,
   "c": "complice",
   "t": "Eso no es doscientos catorce. [a]Nuestros números de siempre juntan de diez en diez: están en base diez. (1)",
   "ve": "El 214₍₅₎, encendido. En la señal, al lado: «59: 5 grupos de diez y 9 sueltos», con el rótulo «base 10»."
  },
  {
   "i": "nu19",
   "p": 3,
   "c": "curioso",
   "t": "¿Y sin dibujar tamales? (1) Llenar bolsas fue dividir entre cinco. [a]El cociente es once, y el resto, cuatro. (1)",
   "ve": "Cuaderno, en la señal: 59 = 11 × 5 + 4. Junto al 11, «cociente: bolsas»; junto al 4, «resto: sueltos»."
  },
  {
   "i": "nu20",
   "p": 3,
   "c": "explica",
   "t": "Llenar cajas fue dividir ese once entre cinco: [a]cociente dos, resto uno. Y como dos cajas no llegan a cinco, [b]la última división da cociente cero y resto dos. (1)",
   "ve": "Debajo, en cada señal: 11 = 2 × 5 + 1; 2 = 0 × 5 + 2. Los restos 4, 1 y 2 quedan encendidos, uno bajo otro."
  },
  {
   "i": "nu21",
   "p": 3,
   "c": "piensa",
   "t": "¿Por qué los restos se escriben del último al primero? (2) [a]Porque el primero son los sueltos, y su casilla es la de la derecha. (1)",
   "ve": "En la señal, el resto 4 baja a la casilla de la derecha; luego el 1, a la del medio, y el 2, a la izquierda: 214₍₅₎."
  },
  {
   "i": "nu22",
   "p": 4,
   "c": "curioso",
   "t": "Al día siguiente, la bodega pide otra vez 59 tamales. [a]Pero ahora cada bolsa lleva seis, y cada caja, seis bolsas. (1)",
   "ve": "Otra hoja de pedido: «59 tamales». En la señal cambian las muestras de arriba: una bolsa de 6 tamales y una caja de 6 bolsas."
  },
  {
   "i": "nu23",
   "p": 4,
   "c": "escucha",
   "t": "¿Qué dirá la etiqueta de este pedido?",
   "ve": "Una etiqueta nueva, con tres «?». Al costado, la de ayer: «2 1 4».",
   "o": [
    "140",
    "214",
    "135 ✓",
    "No sé"
   ]
  },
  {
   "i": "nu23a",
   "p": 4,
   "c": "alegria",
   "t": "Uno, tres, cinco. Y ese cinco sí puede estar ahí: veamos por qué.",
   "ve": "",
   "m": "135"
  },
  {
   "i": "nu23b",
   "p": 4,
   "c": "piensa",
   "t": "Parece que juntaste cinco tamales sueltos en una bolsa más. Con cinco se llenaba la bolsa de ayer. ¿Y la de hoy?",
   "ve": "Se enciende la muestra de la bolsa de 6.",
   "m": "140"
  },
  {
   "i": "nu23c",
   "p": 4,
   "c": "piensa",
   "t": "Los tamales son los mismos, es verdad. Pero cambió el tamaño de la bolsa. ¿Cuántas de las nuevas se llenan?",
   "ve": "Se enciende la muestra de la bolsa de 6.",
   "m": "214"
  },
  {
   "i": "nu23n",
   "p": 4,
   "c": "calma",
   "t": "Empieza otra vez con los 59 sueltos. Junta de seis en seis y mira cuántos sobran.",
   "ve": "",
   "m": "No sé"
  },
  {
   "i": "nu24",
   "p": 4,
   "c": "explica",
   "t": "Se llenan nueve bolsas de seis, que llevan [a]54 tamales. [b]Sobran cinco. (1)",
   "ve": "Primera señal: nueve bolsas llenas; cuaderno: 59 = 9 × 6 + 5. Segunda señal: cinco tamales sueltos."
  },
  {
   "i": "nu25",
   "p": 4,
   "c": "sorpresa",
   "t": "¿Cinco sueltos llenan otra bolsa? (1) [a]Ya no: ahora hacen falta seis. Por eso, en base seis existe la cifra cinco, [b]pero no la cifra seis. (1)",
   "ve": "Primera señal: los cinco sueltos en una bolsa, con un lugar vacío. Segunda señal: «cifras en base 6: 0, 1, 2, 3, 4, 5»."
  },
  {
   "i": "nu26",
   "p": 4,
   "c": "explica",
   "t": "De las nueve bolsas, seis [a]llenan una caja [b]y tres quedan fuera. La etiqueta dice [c]uno, tres, cinco. (1)",
   "ve": "Primera señal: una caja llena. Segunda señal: tres bolsas aparte. Cuaderno: 9 = 1 × 6 + 3. Tercera señal: la etiqueta «1 3 5» y 59 = 135₍₆₎."
  },
  {
   "i": "nu27",
   "p": 4,
   "c": "piensa",
   "t": "Comprobemos: la caja lleva 36 tamales y las tres bolsas, 18. [a]Con los cinco sueltos, son los 59 de siempre. (1)",
   "ve": "Cuaderno: 1 × 36 + 3 × 6 + 5 = 59. En la señal, las dos etiquetas juntas: 214₍₅₎ = 59 = 135₍₆₎."
  },
  {
   "i": "nu28",
   "p": 4,
   "c": "complice",
   "t": "En tu próximo ejercicio, si el número está en base diez, divídelo entre la base nueva. [a]Guarda el resto y sigue dividiendo el cociente, hasta que el cociente sea cero. (1)",
   "ve": "Las tres divisiones de base 5. En la señal se encienden, en orden, los cocientes 11, 2 y 0."
  },
  {
   "i": "nu29",
   "p": 4,
   "c": "complice",
   "t": "Después escribe los restos, del último al primero. [a]Si alguna cifra no es menor que la base, todavía falta juntar.",
   "ve": "Los restos suben a su lugar: 214₍₅₎. Al lado, 135₍₆₎. En la señal, junto a cada uno: «cifras menores que 5» y «cifras menores que 6»."
  }
 ]
});
