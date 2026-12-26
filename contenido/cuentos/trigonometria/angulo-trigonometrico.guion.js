// Guion de «La llanta de Pascual», traído con herramientas/cuentos/traer.mjs. No se corrige aquí: se corrige el guion y se vuelve a traer.
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.GuionesDe = root.GuionesDe || {})[d.unidad] = d; })(typeof self !== 'undefined' ? self : this, {
 "unidad": "trigonometria.angulo-trigonometrico",
 "titulo": "La llanta de Pascual",
 "enunciado": "Pascual rodea con soga el borde de una llanta de 25 cm de radio. Tiene 6 retazos de soga, cada uno de 25 cm, y los pega uno tras otro, siguiendo la curva. Supón que la soga es muy delgada y que no se estira. ¿Le alcanzan para dar una vuelta entera? Si no le alcanzan, ¿qué ángulo queda sin cubrir, visto desde el centro, en radianes y en grados? Si pega un retazo de 25 cm en una llanta de 50 cm de radio, ¿qué ángulo abarca?",
 "ensena": "Un radián es el ángulo que abarca, desde el centro, un arco tan largo como el radio; en la vuelta caben 2π, un poco más de seis.",
 "partes": [
  "La situación",
  "Un retazo sobre la llanta",
  "El palito y la soga",
  "¿Cuántos radios caben?",
  "Un caso más: una llanta grande"
 ],
 "dudas": [
  "Una soga real tiene grosor: su línea media va un poco por fuera del borde, y el hueco sale algo mayor. El guion la supone muy delgada.",
  "El sentido y el signo del giro, los grados centesimales, los minutos y la suma de ángulos en varios sistemas quedan para otros ejercicios. Aquí solo se pasa de radianes a grados sexagesimales.",
  "La teoría de la app también cuenta radios sobre una llanta. Aquí cambian la situación, los datos y la pregunta, y se agrega la comparación con seis palitos rectos."
 ],
 "frases": [
  {
   "i": "ra01",
   "p": 0,
   "c": "calma",
   "t": "Pascual convierte llantas viejas en asientos. [a]Hoy quiere rodear con soga el borde de una llanta.",
   "ve": "Un patio con dos asientos hechos de llantas. En la señal, Pascual con una llanta echada en el suelo, vista desde arriba."
  },
  {
   "i": "ra02",
   "p": 0,
   "c": "explica",
   "t": "Del centro al borde hay ⟦25 cm|veinticinco centímetros⟧: ese es el radio de la llanta. [a]Le quedan seis retazos de soga, y cada uno mide también ⟦25 cm|veinticinco centímetros⟧. (1)",
   "ve": "Una línea naranja del centro al borde: «radio: 25 cm». En la señal, seis retazos rectos en fila, del mismo largo que la línea."
  },
  {
   "i": "ra03",
   "p": 0,
   "c": "curioso",
   "t": "Los pegará uno tras otro, siguiendo la curva. Supón que la soga es muy delgada y no se estira. ¿Le alcanzan para dar una vuelta entera? (1) [a]Y si no le alcanzan, ¿qué ángulo queda sin cubrir, visto desde el centro? (1)",
   "ve": "El borde de la llanta, punteado. Junto a los retazos: «soga muy delgada, no se estira». En la señal, un «?» en el centro de la llanta."
  },
  {
   "i": "ra04",
   "p": 1,
   "c": "explica",
   "t": "Empecemos con un solo retazo. Pascual lo acuesta sobre el borde, [a]y la soga toma la forma de la curva. (1)",
   "ve": "El primer retazo baja recto. En la señal se curva y queda pegado al borde."
  },
  {
   "i": "ra05",
   "p": 1,
   "c": "explica",
   "t": "Ahora unimos el centro con las dos puntas de la soga. [a]Entre esas dos líneas se abre un ángulo. (1)",
   "ve": "Dos radios, del centro a cada punta del retazo. En la señal, el ángulo se pinta de violeta."
  },
  {
   "i": "ra06",
   "p": 1,
   "c": "complice",
   "t": "El arco de soga mide lo mismo que el radio. El ángulo que abarca un arco así, visto desde el centro, [a]se llama radián. (1)",
   "ve": "El radio y el retazo parpadean: los dos, 25 cm. En la señal, dentro del ángulo: «1 rad»."
  },
  {
   "i": "ra07",
   "p": 1,
   "c": "escucha",
   "t": "Cada retazo que pegue abarca otro radián. ¿Cuántos retazos hacen falta para cerrar la vuelta?",
   "ve": "La llanta con un retazo pegado y el resto del borde punteado. Al costado, los otros cinco retazos.",
   "o": [
    "Justo 6",
    "Un poco menos de 6",
    "Un poco más de 6 ✓",
    "No sé"
   ]
  },
  {
   "i": "ra07a",
   "p": 1,
   "c": "alegria",
   "t": "Más de seis. Una prueba con palitos nos dirá por qué.",
   "ve": "",
   "m": "Un poco más de 6"
  },
  {
   "i": "ra07b",
   "p": 1,
   "c": "piensa",
   "t": "Seis justos salen con otra cosa: con palitos rectos de ese largo. Compara un palito con la soga.",
   "ve": "Junto a la llanta aparece un palito recto, tan largo como un retazo.",
   "m": "Justo 6"
  },
  {
   "i": "ra07c",
   "p": 1,
   "c": "piensa",
   "t": "Entonces le sobraría soga. Probemos con algo que sí cierra justo, y luego lo comparamos con la soga.",
   "ve": "Junto a la llanta aparece un palito recto, tan largo como un retazo.",
   "m": "Un poco menos de 6"
  },
  {
   "i": "ra07n",
   "p": 1,
   "c": "calma",
   "t": "Probemos con seis palitos rectos, del mismo largo que la soga. Con ellos se puede ver.",
   "ve": "Junto a la llanta aparece un palito recto, tan largo como un retazo.",
   "m": "No sé"
  },
  {
   "i": "ra08",
   "p": 2,
   "c": "explica",
   "t": "Este palito es recto y mide lo mismo que el radio. Pascual pone sus dos puntas sobre el borde. [a]Con dos radios forma un triángulo de tres lados iguales. (1)",
   "ve": "Una segunda llanta, igual a la primera. El palito va de un punto del borde a otro. En la señal, el triángulo, con sus tres lados de 25 cm."
  },
  {
   "i": "ra09",
   "p": 2,
   "c": "explica",
   "t": "Con tres lados iguales, los tres ángulos también son iguales: ⟦60°|sesenta grados⟧ cada uno. Por eso seis palitos [a]completan la vuelta alrededor del centro: seis por sesenta, ⟦360°|trescientos sesenta grados⟧. (1)",
   "ve": "En el centro del triángulo: «60°». En la señal, seis palitos, de punta a punta, cierran un hexágono dentro del borde. Cuaderno: 6 × 60° = 360°."
  },
  {
   "i": "ra10",
   "p": 2,
   "c": "curioso",
   "t": "La soga y el palito miden lo mismo y salen del mismo punto del borde. [a]¿Cuál llega más lejos? (2)",
   "ve": "Un acercamiento: el palito va derecho y el retazo sigue la curva, desde el mismo punto. En la señal, la punta final de cada uno queda en espera, con un «?»."
  },
  {
   "i": "ra11",
   "p": 2,
   "c": "sorpresa",
   "t": "El palito, porque va derecho. La soga gasta parte de su largo en seguir la curva, [a]y se queda un poco antes. (1)",
   "ve": "Las dos puntas se ven a la vez. En la señal, un espacio pequeño entre la punta de la soga y la del palito."
  },
  {
   "i": "ra12",
   "p": 2,
   "c": "piensa",
   "t": "Entonces un radián mide un poco menos de ⟦60°|sesenta grados⟧. [a]Seis retazos no cierran la vuelta: queda un hueco. (1)",
   "ve": "Los dos ángulos, uno sobre otro: el de «60°» y, un poco más cerrado, el de «1 rad». En la señal, los seis retazos sobre el borde, con un hueco al final."
  },
  {
   "i": "ra13",
   "p": 3,
   "c": "explica",
   "t": "¿De qué tamaño es el hueco? Toda circunferencia mide pi veces su diámetro, y el diámetro son dos radios. [a]Por eso la vuelta mide dos pi radios. (1)",
   "ve": "El diámetro cruza la llanta: dos radios naranjas seguidos. En la señal, cuaderno: borde = π × diámetro = 2π radios."
  },
  {
   "i": "ra14",
   "p": 3,
   "c": "explica",
   "t": "Cada radio de soga abarca un radián. Así que la vuelta entera son dos pi radianes: [a]unos ⟦6,28|seis coma veintiocho⟧, porque pi es aproximadamente ⟦3,14|tres coma catorce⟧. (1)",
   "ve": "Cuaderno: 1 vuelta = 2π rad. En la señal: 2 × 3,14 = 6,28 rad, aproximadamente."
  },
  {
   "i": "ra15",
   "p": 3,
   "c": "piensa",
   "t": "Pascual cubrió seis radianes. Le faltan unos ⟦0,28|cero coma veintiocho⟧ radianes. [a]¿Y cuánto es eso en grados?",
   "ve": "Cuaderno: 6,28 − 6 = 0,28 rad. En la señal, el hueco se pinta de violeta y al lado aparece «?°»."
  },
  {
   "i": "ra16",
   "p": 3,
   "c": "explica",
   "t": "La vuelta mide dos pi radianes, y también ⟦360°|trescientos sesenta grados⟧. Entonces media vuelta es pi radianes, [a]o sea, ⟦180°|ciento ochenta grados⟧. (1)",
   "ve": "Media llanta sombreada. En la señal, cuaderno: π rad = 180°."
  },
  {
   "i": "ra17",
   "p": 3,
   "c": "explica",
   "t": "Si pi radianes son ⟦180°|ciento ochenta grados⟧, un radián es ⟦180°|ciento ochenta grados⟧ entre pi: [a]unos ⟦57,3°|cincuenta y siete coma tres grados⟧. (1)",
   "ve": "En la señal, cuaderno: 1 rad = 180° ÷ π ≈ 57,3°. El ángulo del primer retazo lleva los dos nombres: «1 rad» y «57,3°»."
  },
  {
   "i": "ra18",
   "p": 3,
   "c": "escucha",
   "t": "Entonces, ¿cuántos grados quedan sin cubrir?",
   "ve": "La llanta con los seis retazos y el hueco violeta, con «0,28 rad». En el cuaderno siguen «6,28 − 6 = 0,28 rad» y «1 rad ≈ 57,3°».",
   "o": [
    "Unos 16° ✓",
    "Unos 0,28°",
    "Unos 57,3°",
    "No sé"
   ]
  },
  {
   "i": "ra18a",
   "p": 3,
   "c": "alegria",
   "t": "Dieciséis: el hueco es poco más de la cuarta parte de un radián.",
   "ve": "",
   "m": "Unos 16°"
  },
  {
   "i": "ra18b",
   "p": 3,
   "c": "piensa",
   "t": "Ese número está en radianes. Un radián tiene más de cincuenta grados. Mira el hueco: ¿se ve de menos de un grado?",
   "ve": "Junto al hueco, un ángulo de 1°, casi cerrado, para comparar.",
   "m": "Unos 0,28°"
  },
  {
   "i": "ra18c",
   "p": 3,
   "c": "piensa",
   "t": "Eso abarca un retazo entero. Compáralo con el hueco: ¿ahí entra un retazo completo?",
   "ve": "Un retazo se acerca al hueco: es más largo.",
   "m": "Unos 57,3°"
  },
  {
   "i": "ra18n",
   "p": 3,
   "c": "calma",
   "t": "Mira el hueco: es una parte de un radián, ⟦0,28|cero coma veintiocho⟧. Toma esa parte de los grados que tiene un radián.",
   "ve": "En el cuaderno se enciende «1 rad ≈ 57,3°».",
   "m": "No sé"
  },
  {
   "i": "ra19",
   "p": 3,
   "c": "explica",
   "t": "Cada radián tiene unos ⟦57,3°|cincuenta y siete coma tres grados⟧. Por eso multiplicamos ⟦0,28|cero coma veintiocho⟧ por ese número: [a]salen unos ⟦16°|dieciséis grados⟧. (1)",
   "ve": "En la señal, cuaderno: 0,28 × 57,3° ≈ 16°. En el hueco, «16°»."
  },
  {
   "i": "ra20",
   "p": 3,
   "c": "calma",
   "t": "Los seis retazos no alcanzan. Sobre el borde, el hueco mide ⟦0,28|cero coma veintiocho⟧ veces el radio: [a]unos ⟦7 cm|siete centímetros⟧. Con un pedacito más, Pascual cierra la vuelta. (1)",
   "ve": "En la señal, cuaderno: 0,28 × 25 cm = 7 cm. Un pedacito de soga cierra el borde de la llanta."
  },
  {
   "i": "ra21",
   "p": 4,
   "c": "curioso",
   "t": "Después le traen una llanta más grande, de ⟦50 cm|cincuenta centímetros⟧ de radio. [a]Pascual acuesta en el borde un retazo como los de antes, de ⟦25 cm|veinticinco centímetros⟧.",
   "ve": "La llanta grande al lado de la primera, a la misma escala. Su radio: «50 cm». En la señal, un retazo de 25 cm queda pegado a su borde."
  },
  {
   "i": "ra22",
   "p": 4,
   "c": "escucha",
   "t": "En la llanta grande, ¿qué ángulo abarca ese retazo?",
   "ve": "La llanta grande con el retazo. Al lado, la primera llanta con su retazo y «1 rad».",
   "o": [
    "1 radián",
    "Medio radián ✓",
    "2 radianes",
    "No sé"
   ]
  },
  {
   "i": "ra22a",
   "p": 4,
   "c": "alegria",
   "t": "Medio, porque el retazo mide la mitad de ese radio.",
   "ve": "",
   "m": "Medio radián"
  },
  {
   "i": "ra22b",
   "p": 4,
   "c": "piensa",
   "t": "En la primera llanta era así, y la soga no cambió. Compara ahora el retazo con el radio de la llanta grande.",
   "ve": "El retazo se estira recto junto al radio de 50 cm.",
   "m": "1 radián"
  },
  {
   "i": "ra22c",
   "p": 4,
   "c": "piensa",
   "t": "El dos sí aparece: el radio mide dos retazos. Mira en el dibujo si el ángulo se abrió más o menos que antes.",
   "ve": "Los dos ángulos se pintan, uno al lado del otro.",
   "m": "2 radianes"
  },
  {
   "i": "ra22n",
   "p": 4,
   "c": "calma",
   "t": "Pon el retazo al lado del radio nuevo. ¿Qué parte del radio cubre?",
   "ve": "El retazo se estira recto junto al radio de 50 cm.",
   "m": "No sé"
  },
  {
   "i": "ra23",
   "p": 4,
   "c": "explica",
   "t": "Un radián pide un arco tan largo como el radio, y este retazo es medio radio. [a]Abarca medio radián, unos ⟦29°|veintinueve grados⟧. (1)",
   "ve": "Cuaderno: 25 cm ÷ 50 cm = 0,5 rad. En la señal: 0,5 × 57,3° ≈ 29°."
  },
  {
   "i": "ra24",
   "p": 4,
   "c": "complice",
   "t": "Con una soga de ⟦50 cm|cincuenta centímetros⟧, en esa llanta sería otra vez un radián. [a]Lo que cuenta es cuántos radios mide el arco. (1)",
   "ve": "Una soga de 50 cm sobre la llanta grande. En la señal, las dos llantas con el mismo ángulo: «1 rad» y «1 rad»."
  },
  {
   "i": "ra25",
   "p": 4,
   "c": "calma",
   "t": "En tu próximo ejercicio, si te dan el arco y el radio, ponlos en la misma unidad. [a]Divide el arco entre el radio, y tendrás el ángulo en radianes. (1)",
   "ve": "Cuaderno: «1. arco ÷ radio, en la misma unidad = ángulo en radianes». En la señal, al lado: 25 ÷ 50 = 0,5."
  },
  {
   "i": "ra26",
   "p": 4,
   "c": "calma",
   "t": "Para pasarlo a grados, [a]multiplica por ⟦180°|ciento ochenta grados⟧ y divide entre pi. Y revisa tu resultado: cada radián tiene que darte un poco menos de ⟦60°|sesenta grados⟧.",
   "ve": "En la señal, cuaderno: «2. radianes × 180° ÷ π = grados», y debajo, «π rad = 180°». Al final: «0,5 rad: 29°, menos que 30°»."
  }
 ]
});
