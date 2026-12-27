// Guion de «El burro de Hilario», traído con herramientas/cuentos/traer.mjs. No se corrige aquí: se corrige el guion y se vuelve a traer.
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.GuionesDe = root.GuionesDe || {})[d.unidad] = d; })(typeof self !== 'undefined' ? self : this, {
 "unidad": "fisica.vectores",
 "titulo": "El burro de Hilario",
 "enunciado": "Hilario y Nilda jalan un burro con dos sogas amarradas al mismo aro. Hilario jala con 160 N y Nilda, con 120 N. Las sogas van a la misma altura, horizontales, y forman un ángulo recto. Supón que el burro aguanta en su sitio mientras la fuerza total de las sogas no pase de 240 N. ¿Con cuánta fuerza lo jalan en total? ¿Lo mueven? Después, el burro carga dos costales de papas, uno de 16 kg a un lado y otro de 12 kg al otro. ¿Cuántos kilos carga en total?",
 "ensena": "Las fuerzas se suman como flechas, porque importa hacia dónde jala cada una; los kilos no apuntan a ningún lado y se suman como números.",
 "partes": [
  "La situación",
  "Dos fuerzas iguales",
  "Una flecha después de la otra",
  "Las dos sogas del burro",
  "Un caso más: los costales"
 ],
 "dudas": [
  "De la unidad se tratan la suma de flechas y la diferencia entre escalar y vector. Las componentes solo se ven en un dibujo; la ley de cosenos, los productos y la palabra «módulo» quedan para otros ejercicios.",
  "El límite de 240 N es un dato del enunciado: un burro de verdad puede plantarse con más o con menos.",
  "Que las fuerzas en ángulo se sumen con flechas se comprueba midiendo. El guion lo dice y no lo demuestra."
 ],
 "frases": [
  {
   "i": "bh01",
   "p": 0,
   "c": "calma",
   "t": "Por un camino de tierra, Hilario vuelve del mercado con su hermana Nilda y un burro terco.",
   "ve": "Un camino entre cerros. Los dos hermanos caminan junto al burro."
  },
  {
   "i": "bh02",
   "p": 0,
   "c": "uy",
   "t": "Un charco tapa el centro del camino. El burro se detiene, [a]planta las patas y no quiere seguir. (1)",
   "ve": "El burro frente al charco. En la señal, las cuatro patas quedan firmes en el suelo."
  },
  {
   "i": "bh03",
   "p": 0,
   "c": "explica",
   "t": "Los hermanos amarran dos sogas al mismo aro de la pechera. [a]Hilario jala desde una orilla del charco, y Nilda, desde la otra. (1)",
   "ve": "El aro, en el pecho del burro. En la señal, visto desde arriba: el charco adelante, Hilario a la izquierda y Nilda a la derecha, cada uno con su soga tensa."
  },
  {
   "i": "bh04",
   "p": 0,
   "c": "explica",
   "t": "Hilario jala con ⟦160 N|ciento sesenta niutons⟧, y Nilda, con ⟦120 N|ciento veinte niutons⟧. [a]Las sogas forman un ángulo recto, como la esquina de un cuaderno. (1)",
   "ve": "Vista desde arriba. Junto a cada soga, su valor. En la señal, el cuadradito de ángulo recto en el aro."
  },
  {
   "i": "bh05",
   "p": 0,
   "c": "duda",
   "t": "Supón que el burro aguanta en su sitio hasta ⟦240 N|doscientos cuarenta niutons⟧. [a]Con esas dos sogas, ¿logran moverlo? (1)",
   "ve": "Al costado, una barra vertical con una raya: «aguanta hasta 240 N». En la señal, junto al aro: «total: ?»."
  },
  {
   "i": "bh06",
   "p": 1,
   "c": "curioso",
   "t": "Si sumas los números, salen ⟦280|doscientos ochenta⟧, y parece que alcanza. [a]Probemos esa suma con fuerzas más chicas.",
   "ve": "Cuaderno: 160 + 120 = 280, con «¿?» al lado. En la señal, el burro se aparta y aparece un cajón."
  },
  {
   "i": "bh07",
   "p": 1,
   "c": "explica",
   "t": "Dos personas jalan un cajón, con ⟦10 N|diez niutons⟧ cada una. [a]Si jalan hacia el mismo lado, sus fuerzas juntas dan veinte. (1)",
   "ve": "Un cajón con dos sogas. En la señal, dos flechas de 10 N hacia la derecha: «juntas: 20 N»."
  },
  {
   "i": "bh08",
   "p": 1,
   "c": "curioso",
   "t": "Ahora jalan en sentidos contrarios. ¿Cuánto dan juntas? (2) [a]Cero: una deshace lo que hace la otra.",
   "ve": "Debajo, el mismo cajón con una flecha de 10 N hacia cada lado. En la señal: «juntas: 0 N»."
  },
  {
   "i": "bh09",
   "p": 1,
   "c": "sorpresa",
   "t": "Con las mismas dos fuerzas [a]salen veinte o cero, según hacia dónde jala cada persona. (1)",
   "ve": "Los dos cajones, uno debajo del otro. En la señal se encienden los dos resultados, 20 N y 0 N."
  },
  {
   "i": "bh10",
   "p": 1,
   "c": "escucha",
   "t": "Las sogas del burro no van hacia el mismo lado, ni en sentidos contrarios. ¿Cuánto jalan juntas?",
   "ve": "Vuelve el burro desde arriba, con sus dos sogas en ángulo recto. Los dos cajones quedan chicos, a un costado.",
   "o": [
    "Justo 280 N",
    "Menos de 280 N ✓",
    "Más de 280 N",
    "No sé"
   ]
  },
  {
   "i": "bh10a",
   "p": 1,
   "c": "alegria",
   "t": "Menos, porque no se ayudan por completo. Falta saber cuánto menos.",
   "ve": "",
   "m": "Menos de 280 N"
  },
  {
   "i": "bh10b",
   "p": 1,
   "c": "piensa",
   "t": "Eso darían si las dos jalaran hacia el mismo lado. Mira hacia dónde va cada soga.",
   "ve": "",
   "m": "Justo 280 N"
  },
  {
   "i": "bh10c",
   "p": 1,
   "c": "piensa",
   "t": "Abiertas, las sogas abarcan más espacio. Mira el cajón: ¿en qué caso se ayudaron por completo?",
   "ve": "",
   "m": "Más de 280 N"
  },
  {
   "i": "bh10n",
   "p": 1,
   "c": "calma",
   "t": "Compara con el cajón. ¿Estas dos sogas se ayudan por completo, o solo en parte?",
   "ve": "",
   "m": "No sé"
  },
  {
   "i": "bh11",
   "p": 2,
   "c": "explica",
   "t": "Para saber cuánto, dibujemos cada fuerza como una flecha. [a]Apunta hacia donde jala, y es más larga si jala más. (1)",
   "ve": "Las sogas se vuelven flechas. En la señal, la de 160 N se ve más larga que la de 120 N."
  },
  {
   "i": "bh12",
   "p": 2,
   "c": "explica",
   "t": "Las flechas se suman así: una después de la otra. [a]En el cajón, si las dos van a la derecha, del comienzo al final hay veinte. (1)",
   "ve": "El primer cajón. En la señal, la segunda flecha de 10 empieza donde termina la primera; una línea va del comienzo al final: 20."
  },
  {
   "i": "bh13",
   "p": 2,
   "c": "complice",
   "t": "Si jalan en contra, [a]la segunda flecha regresa y terminas donde empezaste: cero. Es lo que dio el cajón. (1)",
   "ve": "El segundo cajón. En la señal, una flecha va y la otra vuelve al punto de partida: 0. Los dos dibujos quedan a la vista."
  },
  {
   "i": "bh14",
   "p": 2,
   "c": "explica",
   "t": "Con las sogas en ángulo se dibuja igual. Y si mides las fuerzas, sale lo que dicen las flechas. (1)",
   "ve": "Un aro jalado por dos dinamómetros en ángulo recto y sostenido por otro, en sentido contrario a los dos juntos. Rótulo: «dinamómetro: mide fuerzas»."
  },
  {
   "i": "bh15",
   "p": 3,
   "c": "explica",
   "t": "Para el burro, cada cuadro del cuaderno vale ⟦40 N|cuarenta niutons⟧. [a]La flecha de Hilario ocupa cuatro cuadros, [b]y la de Nilda, tres. (1)",
   "ve": "Una cuadrícula: «1 cuadro = 40 N». En las señales, las dos flechas salen del mismo punto: 160 ÷ 40 = 4 cuadros y 120 ÷ 40 = 3 cuadros."
  },
  {
   "i": "bh16",
   "p": 3,
   "c": "explica",
   "t": "Lleva la flecha de Nilda, sin girarla, [a]hasta donde termina la de Hilario. Siguen formando un ángulo recto. (1)",
   "ve": "En la señal, la flecha de 3 cuadros se desliza hasta la punta de la de 4. Aparece el cuadradito de ángulo recto."
  },
  {
   "i": "bh17",
   "p": 3,
   "c": "piensa",
   "t": "¿Cuánto mide la línea del comienzo al final? [a]Es el lado más largo de un triángulo rectángulo, así que sirve Pitágoras. (1)",
   "ve": "Se traza la diagonal, con «?». En la señal, el triángulo se rellena de un color suave."
  },
  {
   "i": "bh18",
   "p": 3,
   "c": "explica",
   "t": "Cuatro por cuatro, dieciséis. Tres por tres, nueve. [a]Juntos son veinticinco. ¿Qué número multiplicado por sí mismo da veinticinco? (2) [b]Cinco.",
   "ve": "Cuaderno: 4 × 4 = 16 y 3 × 3 = 9. En la primera señal, 16 + 9 = 25. En la segunda, 5 × 5 = 25, y la diagonal recibe «5 cuadros»."
  },
  {
   "i": "bh19",
   "p": 3,
   "c": "alegria",
   "t": "Cinco cuadros de cuarenta: [a]⟦200 N|doscientos niutons⟧. Esa flecha se llama resultante: [b]una sola soga, con esa fuerza y hacia ese lado, haría lo mismo que las dos. (1)",
   "ve": "En la primera señal, cuaderno: 5 × 40 = 200 N. En la segunda, sobre el burro, una sola flecha de 200 N entre las dos sogas: «resultante»."
  },
  {
   "i": "bh20",
   "p": 3,
   "c": "uy",
   "t": "Pero el burro aguanta hasta ⟦240 N|doscientos cuarenta niutons⟧. [a]Con las sogas así, no lo mueven. (1)",
   "ve": "La barra sube hasta 200 N y no llega a la raya de 240 N. En la señal, el burro sigue plantado."
  },
  {
   "i": "bh21",
   "p": 3,
   "c": "piensa",
   "t": "¿Por qué no llegan a ⟦280|doscientos ochenta⟧? Una parte de cada fuerza jala de costado, en sentidos contrarios, [a]y esas dos partes se anulan. (1)",
   "ve": "Cada flecha se cambia por otras dos, puestas una después de la otra y en ángulo recto. En la línea de la resultante, 128 + 72 = 200 N. Hacia los costados, 96 N y 96 N; en la señal, esas dos se apagan."
  },
  {
   "i": "bh22",
   "p": 3,
   "c": "curioso",
   "t": "¿Qué pueden cambiar sin jalar más fuerte? (2) [a]La dirección. Nilda pasa a la orilla de Hilario, y los dos jalan hacia el mismo lado.",
   "ve": "En la señal, Nilda rodea el charco y toma su soga junto a Hilario. Las dos sogas quedan una al lado de la otra."
  },
  {
   "i": "bh23",
   "p": 3,
   "c": "alegria",
   "t": "Ahora sí se suman los números: ⟦280 N|doscientos ochenta niutons⟧. [a]Es más de lo que aguanta el burro, que avanza por la orilla. (1)",
   "ve": "Las dos flechas en línea: 160 + 120 = 280 N. En la señal, la barra pasa la raya de 240 N y el burro camina por la orilla."
  },
  {
   "i": "bh24",
   "p": 4,
   "c": "calma",
   "t": "Más adelante, Hilario carga al burro con dos costales de papas. [a]A un lado va uno de ⟦16 kg|dieciséis kilos⟧, y al otro, uno de ⟦12 kg|doce kilos⟧. (1)",
   "ve": "El burro visto de frente. En la señal, un costal a cada lado: «16 kg» y «12 kg»."
  },
  {
   "i": "bh25",
   "p": 4,
   "c": "escucha",
   "t": "¿Cuántos kilos carga el burro en total?",
   "ve": "El burro de frente con sus dos costales. Al costado: «total: ?».",
   "o": [
    "20 kg",
    "4 kg",
    "28 kg ✓",
    "No sé"
   ]
  },
  {
   "i": "bh25a",
   "p": 4,
   "c": "alegria",
   "t": "Veintiocho. Los kilos se juntan igual, vayan al lado que vayan.",
   "ve": "",
   "m": "28 kg"
  },
  {
   "i": "bh25b",
   "p": 4,
   "c": "piensa",
   "t": "Eso sale con Pitágoras, que sirvió para las sogas. Pero «⟦16 kg|dieciséis kilos⟧» dice cuánto: ¿dice también hacia dónde?",
   "ve": "",
   "m": "20 kg"
  },
  {
   "i": "bh25c",
   "p": 4,
   "c": "piensa",
   "t": "Parece que restaste porque van en lados contrarios. Si quitas un costal, ¿el burro carga más, o menos?",
   "ve": "",
   "m": "4 kg"
  },
  {
   "i": "bh25n",
   "p": 4,
   "c": "calma",
   "t": "Imagina que bajas los dos costales y los pones juntos en una balanza.",
   "ve": "",
   "m": "No sé"
  },
  {
   "i": "bh26",
   "p": 4,
   "c": "explica",
   "t": "Los kilos miden la masa: cuánta papa hay. La masa no apunta a ningún lado, [a]y por eso se suma como números. Es una magnitud escalar. (1)",
   "ve": "Los dos costales sobre una balanza. En la señal, cuaderno: 16 + 12 = 28 kg, «escalar: cuánto»."
  },
  {
   "i": "bh27",
   "p": 4,
   "c": "explica",
   "t": "La fuerza, en cambio, dice cuánto y hacia dónde: [a]es una magnitud vectorial, o vector. El peso de los costales es una fuerza: apunta hacia abajo. (1)",
   "ve": "Al lado, las dos sogas del burro vueltas flechas. En la señal: «vector: cuánto y hacia dónde», y una flecha hacia abajo en cada costal, con el rótulo «peso»."
  },
  {
   "i": "bh28",
   "p": 4,
   "c": "complice",
   "t": "En tu próximo ejercicio, pregúntate si el dato apunta hacia algún lado. [a]Si no apunta, como los kilos, suma los números. (1)",
   "ve": "Cuaderno, a la izquierda: «¿apunta?». En la señal, «no → 16 + 12 = 28 kg»."
  },
  {
   "i": "bh29",
   "p": 4,
   "c": "complice",
   "t": "Si apunta, como una fuerza, dibuja una flecha después de la otra. [a]La resultante va del comienzo de la primera al final de la última. (1)",
   "ve": "Cuaderno, a la derecha: «sí → flechas». En la señal, las flechas de 4 y 3 cuadros, con su resultante."
  },
  {
   "i": "bh30",
   "p": 4,
   "c": "complice",
   "t": "Hacia el mismo lado, los números se suman; en sentidos contrarios, al mayor le restas el menor. [a]Y Pitágoras sirve si las dos flechas forman un ángulo recto.",
   "ve": "Tres dibujos en fila con 160 N y 120 N: en línea, 280 N; en contra, 40 N. En la señal, en ángulo recto, 200 N."
  }
 ]
});
