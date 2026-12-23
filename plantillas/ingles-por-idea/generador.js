/*
 * Generador «Inglés por idea»: práctica de las cinco ideas de razonamiento-verbal.lectura-en-ingles
 * (contenido/teoria/razonamiento-verbal/lectura-en-ingles.js; propuesta en docs/etapa19/propuesta-verbal-ingles.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['ingles-por-idea']) y en Node.
 *
 * Regla 1 en verbal: cada texto trae su respuesta y cuatro trampas, cada una de una familia de error con su código. El
 * código comprueba lo que se puede sin leer: que una trampa de alcance trae una palabra absoluta que el texto no tiene,
 * que dos trampas de un problema no comparten familia ni código, que la palabra por la que se pregunta está en el texto,
 * y los topes. La clave de cada texto se escribió aparte, leyéndolo (CLAVE, en generador.test.js).
 * Textos propios en inglés, cortos (A2–B1), de casos ficticios de Juliaca y Puno; ninguno copia un examen ni un manual,
 * ni repite un texto de la teoría. Las preguntas de las ideas 1 y 2 van en español con alternativas en español (el falso
 * amigo solo engaña frente al español); las de las ideas 3 a 5, en inglés, como en San Marcos.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   palabras-que-enganan  palabra (2) · palabra-examen (3)       (el sentido que encaja en la oración)
 *   palabras-pequenas     pequena (2) · pequena-examen (3)       (not, few, a few, all, used to, will)
 *   main-idea             main (2) · main-examen (3)             (main idea, title y purpose)
 *   stated-or-not         stated (2) · stated-examen (3)         (true, false o not stated)
 *   infer                 infer (2) · infer-examen (3)           (lo que sale de juntar oraciones)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (contenido/razonamiento-verbal/codigos.json): RV54, RV18, RV19, RVS7, RVS3, RVS6, RV10, RV11, RV55, RV5, RV1,
 * RV2, RV3, RV4, RV13, RV66, RV36, RV34, RV9, RV7, RV8 y RVA1.
 * Datos (contrato, punto 13): las mismas líneas que la teoría; nunca la respuesta.
 * _datos: { idea, tipo, nivel, item, codigos }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'ingles-por-idea';
  const FUENTE = 'docs/investigacion/etapa21/razonamiento-verbal.lectura-en-ingles.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,:]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d']+/u).filter(Boolean));

  // ---------------- Datos: los mismos de la teoría ----------------
  const DATOS = {
    'palabras-que-enganan': ['Cognado: palabra inglesa que se parece a una española y significa lo mismo.', 'Falso amigo: palabra inglesa que se parece a una española y significa otra cosa.', 'Una palabra de varios sentidos toma el que encaja con las palabras de su oración.'],
    'palabras-pequenas': ['Not y never niegan el verbo que acompañan.', 'All: todos; most: la mayoría; some: algunos; a few: unos cuantos; few: pocos, casi ninguno; no: ninguno.',
      'Used to con un verbo: algo que pasaba y ya no pasa. Will con un verbo: algo que va a pasar.'],
    'main-idea': ['Main idea: lo que el texto entero dice de su tema, en una oración.', 'Title: el nombre del texto; dice su tema en pocas palabras.',
      'Purpose: para qué se escribió el texto, como informar, invitar, pedir o avisar.'],
    'stated-or-not': ['True: una oración del texto lo dice, con esas palabras o con otras.', 'False: una oración del texto dice lo contrario.',
      'Not stated: ninguna oración del texto lo dice ni lo niega.'],
    infer: ['Infer: sacar algo que el texto no escribe, pero que sale de sus oraciones.', 'Suggest: dar a entender algo sin decirlo con todas las palabras.',
      'Most likely: lo más probable, según lo que dice el texto.'],
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  const FAM = {
    fa: { cod: 'RV54', abre: 'Bien que te fijaste en el parecido con el español' },
    frec: { cod: 'RV18', abre: 'Es cierto que la palabra suele significar eso' },
    cam: { cod: 'RV19', abre: 'Bien que buscaste algo del mismo tema que la oración' },
    det: { cod: 'RVS7', abre: 'Es cierto que eso tiene que ver con lo que cuenta el texto' },
    cer: { cod: 'RVS3', abre: 'Bien que buscaste un sentido parecido' },
    sosp: { cod: 'RVS6', abre: 'Bien que desconfiaste del parecido' },
    neg: { cod: 'RV10', abre: 'Bien que reconociste de qué habla la oración' },
    alc: { cod: 'RV11', abre: 'Bien que entendiste de qué habla el texto' },
    tie: { cod: 'RV55', abre: 'Bien que entendiste qué pasa en la oración' },
    eco: { cod: 'RV5', abre: 'Es cierto que esa palabra se parece a una del texto' },
    deta: { cod: 'RV1', abre: 'Es cierto que eso dice el texto' },
    gen: { cod: 'RV2', abre: 'Bien que buscaste algo que abarque todo' },
    pri: { cod: 'RV4', abre: 'Es cierto que así empieza el texto' },
    mit: { cod: 'RV3', abre: 'Bien que tomaste una parte importante' },
    pro: { cod: 'RV13', abre: 'Es cierto que el texto nombra eso' },
    agr: { cod: 'RV66', abre: 'Bien que te quedaste en el tema del texto' },
    nd: { cod: 'RV36', abre: 'Es cierto que eso no choca con el texto' },
    par: { cod: 'RV34', abre: 'Bien que comparaste con el texto' },
    con: { cod: 'RV9', abre: 'Bien que te quedaste en lo que trata el texto' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso suele pasar' },
    cau: { cod: 'RVA1', abre: 'Es cierto que suena a una buena razón' },
  };
  const RESPALDO = { RV11: 'parcial', RV5: 'parcial', RV1: 'parcial', RV2: 'parcial', RV9: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'ningún', 'ninguno', 'ninguna', 'nadie', 'cualquier', 'único', 'única',
    'all', 'every', 'everybody', 'everyone', 'always', 'never', 'nobody', 'none', 'only', 'any', 'whole'];

  // R(idea, id, nombre, lugar, de, cuerpo, pregunta, bien, porque, malas, w): un texto con su pregunta. cuerpo: sus
  // oraciones en inglés. malas = [[familia, texto, por]]. w: la palabra por la que se pregunta (ideas 1 y 2).
  function R(idea, id, nombre, lugar, de, cuerpo, pregunta, bien, porque, malas, w) {
    const tx = palabrasDe([nombre, ...cuerpo].join(' '));
    const absNuevas = s => ABS.filter(x => palabrasDe(s).has(x) && !tx.has(x));
    const todas = [bien, ...malas.map(m => m[1])];
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas.map(t => t.toLowerCase())).size !== 5) falla(`${id}: dos lecturas iguales`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    if (new Set(malas.map(m => FAM[m[0]] && FAM[m[0]].cod)).size !== 4) falla(`${id}: dos trampas con el mismo código`);
    if (!/\?$/.test(pregunta) || palabras(pregunta) > 30) falla(`${id}: la pregunta`);
    if (w && !cuerpo.some(o => o.includes(w))) falla(`${id}: «${w}» no está en el texto`);
    for (const [f, t, por, propio] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!/^[a-z«"áéíóúñ\d]/.test(por) || !/\.$/.test(por) || /\bpero\b/.test(por)) falla(`${id}: el porqué de «${t}»`);
      if (palabras(`${(propio && propio.abre) || FAM[f].abre}, pero ${por}`) > 40) falla(`${id}: el porqué de «${t}» pasa de 40 palabras`);
      if (f === 'alc' && !absNuevas(t).length && !(propio && propio.sinAbs)) falla(`${id}: «${t}» (alc) sin palabra absoluta nueva`);
    }
    if (!/\.$/.test(porque)) falla(`${id}: el porqué de la respuesta`);
    return { idea, id, nombre, lugar, de, cuerpo, pregunta, bien, porque, malas: malas.map(([f, t, por, propio]) => Object.assign({ f, t, por, cod: FAM[f].cod }, propio || {})) };
  }
  const W = (id, nombre, lugar, de, cuerpo, w, bien, porque, malas) =>
    R('palabras-que-enganan', id, nombre, lugar, de, cuerpo, `¿Qué quiere decir «${w}» en este texto?`, bien, porque, malas, w);
  const PEQ = '¿Qué dice el texto en inglés?';
  const MAIN = 'What is the main idea of the text?', TITLE = 'Which is the best title for the text?', PURPOSE = 'What is the main purpose of the text?';
  const TRUE = 'Which statement is true, according to the text?', FALSE = 'Which statement is false, according to the text?';
  const INF = 'What can be inferred from the text?', SUG = 'What does the text suggest?';

  // ---------------- El banco: cuatro textos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    'palabras-que-enganan': [
      W('sensible', 'Pet care', 'Folleto de la veterinaria del barrio', 'la veterinaria', ['Puppies are very sensitive to cold.', 'Keep them inside at night in June and July.'],
        'sensitive', 'Sensibles al frío', 'aquí el parecido no engaña: si hay que tenerlos adentro en las noches frías, el frío les afecta.', [
          ['sosp', 'Sensatos, que piensan bien', 'aquí «sensitive» sí es sensible: el frío les afecta; sensato se dice «sensible».'],
          ['cam', 'Abrigados', 'si estuvieran abrigados no habría que meterlos; la oración dice que el frío les afecta.'],
          ['det', 'Las noches frías de junio', 'junio y julio son cuándo cuidarlos, no lo que dice «sensitive».'],
          ['cer', 'Un poco cansados', 'el cansancio no tiene que ver con el frío ni con dormir adentro.'],
        ]),
      W('assist', 'Helpers needed', 'Mural del colegio, en Puno', 'la dirección', ['We need students to assist the teachers on Sports Day.', 'They will carry water and help the younger children.'],
        'assist', 'Ayudar a los profesores', 'la oración 2 dice qué harán: cargar agua y ayudar a los más pequeños; eso es ayudar a los profesores.', [
          ['fa', 'Asistir como público', 'quien solo asiste a mirar no carga agua ni ayuda a los niños.'],
          ['cam', 'Competir', 'el día del deporte hay competencias; aquí se pide cargar agua y ayudar.'],
          ['det', 'Llevar solo agua', 'llevar agua es una de las tareas; también ayudarán a los más pequeños.'],
          ['sosp', 'Llegar temprano', 'llegar temprano no es lo que dice «assist».'],
        ]),
      W('room', 'Bus seats', 'Mensaje en el chat de la promoción', 'el delegado', ['Is there room for one more person on the bus to Lampa?', 'My cousin wants to come with us.'],
        'room', 'Sitio', 'se pregunta si cabe una persona más en el bus: «room» es espacio, sitio.', [
          ['frec', 'Un cuarto de la casa', '«room» suele ser un cuarto; en un bus se pregunta si cabe alguien más.'],
          ['cam', 'Un pasaje comprado', 'un pasaje se compra; aquí se pregunta si hay sitio.'],
          ['det', 'El primo que quiere viajar', 'el primo es quien quiere ir; «room» es otra cosa.'],
          ['cer', 'Un asiento reservado', 'reservado sería «booked»; aquí se pregunta si queda sitio, sin reserva.'],
        ]),
      W('soup', 'Lunch menu', 'Pizarra del comedor de la universidad', 'el comedor', ['Today: quinoa soup and rice with chicken.', 'The soup is very hot, so be careful.'],
        'soup', 'Sopa de quinua', 'aquí el parecido no engaña: «soup» es sopa, y la oración 2 dice que está muy caliente.', [
          ['sosp', 'Jugo frío', 'el jugo no se sirve caliente ni va con quinua; «soup» es un cognado.'],
          ['cam', 'Arroz con pollo frito', 'el arroz con pollo es el otro plato del menú.'],
          ['det', 'Una comida muy caliente', 'que esté muy caliente es lo que se dice de ella, no lo que es.'],
          ['cer', 'Guiso espeso', 'un guiso se dice «stew»; «soup» es sopa.'],
        ]),
    ],
    'palabras-pequenas': [
      R('palabras-pequenas', 'mercado', 'Market news', 'Mensaje en el chat de las caseras', 'doña Marta', ['Few people came to the market this morning.', 'It was raining very hard.'],
        PEQ, 'Casi nadie fue al mercado esta mañana', '«few» es pocos, casi nadie, y «came … this morning» dice que fue esta mañana.', [
          ['alc', 'Esta mañana nadie fue al mercado', '«few» son pocos; si no hubiera ido nadie, diría «nobody».'],
          ['cer', 'Esta mañana vinieron unas cuantas personas al mercado', 'eso sería «a few»; sin la «a», «few» subraya lo poco.'],
          ['tie', 'Mañana vendrán pocas personas al mercado', '«came» es pasado: ya pasó, esta mañana.'],
          ['neg', 'El mercado no abrió esta mañana', 'el texto no niega que abriera: dice que vinieron pocos.'],
        ], 'Few'),
      R('palabras-pequenas', 'tejer', 'My grandmother', 'Cuaderno de inglés de 4.º', 'Ruth', ['My grandmother used to knit sweaters for all of us.', 'Now her hands hurt, so she only teaches us.'],
        PEQ, 'Antes tejía chompas para la familia', '«used to knit» es lo que hacía antes; la oración 2 dice que ahora solo enseña: ya no teje.', [
          ['tie', 'Hoy teje muchas chompas', '«used to» dice que eso ya no pasa: ahora solo enseña.'],
          ['eco', 'Usaba chompas', '«used to» con un verbo detrás no es «usar».'],
          ['neg', 'No sabía tejer', 'el texto dice que antes sí tejía para todos.'],
          ['alc', 'Ahora no enseña a ningún nieto', 'la oración 2 dice que ahora les enseña.'],
        ], 'used to'),
      R('palabras-pequenas', 'museo', 'Museum visit', 'Puerta del museo de la ciudad', 'el museo', ['Not all rooms are open today.', 'Room 3 is closed for cleaning.'],
        PEQ, 'No todas las salas están abiertas hoy', '«not all» dice que no todas están abiertas, y la oración 2 da una cerrada: la sala 3.', [
          ['alc', 'Hoy todas las salas del museo están cerradas', '«not all» no es «ninguna abierta»: solo la sala 3 está cerrada.'],
          ['neg', 'Hoy todas las salas del museo están abiertas', 'el «not» niega el «all»: no todas.'],
          ['tie', 'Mañana cierran una sala', '«is closed» habla de hoy.'],
          ['eco', 'Una sala se usa para limpiar', '«closed for cleaning» es cerrada porque la limpian.'],
        ], 'Not all'),
      R('palabras-pequenas', 'tren', 'Train to Cusco', 'Mensaje en el chat de la familia', 'la tía Elena', ['The train will leave at 7:00 tomorrow.', 'Please do not be late.'],
        PEQ, 'Mañana sale el tren', '«will leave» habla de lo que va a pasar, y «tomorrow» dice cuándo.', [
          ['tie', 'El tren ya salió ayer', '«will leave» es futuro: saldrá mañana.'],
          ['neg', 'Mañana el tren no saldrá', 'no hay negación sobre el tren; el «not» es para no llegar tarde.'],
          ['alc', 'El tren siempre sale temprano', 'el mensaje habla de mañana.'],
          ['eco', 'El tren llegará tarde mañana', '«do not be late» pide a la familia no llegar tarde; no habla del tren.'],
        ], 'will'),
    ],
    'main-idea': [
      R('main-idea', 'banda', 'School band', 'Mural del colegio, en Juliaca', 'el profesor de música', ['Our school band will play at the Candelaria festival.', 'We practice every afternoon after classes.', 'New members are welcome, even if they cannot play yet.'],
        MAIN, 'The band invites new members as it prepares for the festival', 'cubre las tres oraciones: la banda tocará en la fiesta, ensaya cada tarde e invita a nuevos miembros.', [
          ['deta', 'The band practices each afternoon after school', 'es verdad en la oración 2; es un detalle.'],
          ['gen', 'Music is part of festivals in Peru', 'serviría para muchos textos; este habla de una banda escolar.'],
          ['pri', 'The band will play at the Candelaria', 'copia el comienzo; deja fuera la invitación a nuevos miembros.'],
          ['agr', 'The band will travel to other cities to play', 'el texto no habla de viajes.'],
        ]),
      R('main-idea', 'agua', 'Save water', 'Folleto de la empresa de agua', 'la empresa de agua', ['In July there is less water in the reservoir.', 'Please close the tap while you brush your teeth.', 'Small actions can save many liters.'],
        PURPOSE, 'To ask people to save water', 'el folleto explica que en julio hay menos agua y pide gestos para ahorrarla.', [
          ['deta', 'To explain how children should brush', 'cepillarse es solo el ejemplo de cuándo cerrar el caño.'],
          ['pro', 'To sell a new kind of water tap', 'el folleto no vende nada.'],
          ['con', 'To say that there is more water in July', 'la oración 1 dice que en julio hay menos agua.'],
          ['gen', 'To talk about water around the world', 'es tan amplio que serviría para cualquier texto sobre el agua.'],
        ]),
      R('main-idea', 'bicicletas', 'Bike day', 'Mensaje en el chat de 5.º C', 'el delegado', ['On Sunday the main avenue will be closed to cars.', 'Families can ride bikes there from 8:00 to 12:00.', 'Bring water and a helmet.'],
        TITLE, 'A car-free Sunday for bikes', 'el mensaje anuncia un domingo en que la avenida es para bicicletas; lo demás son detalles.', [
          ['deta', 'Bring water and a helmet', 'es un consejo del mensaje; deja fuera de qué trata.'],
          ['gen', 'Families on the avenue', 'es tan amplio que serviría para muchos textos; no dice qué pasa el domingo.'],
          ['mit', 'The avenue will be closed to cars', 'toma la primera parte; deja fuera para qué se cierra.'],
          ['agr', 'Families will race bikes on Sunday', 'el mensaje no habla de carreras ni de premios.'],
        ]),
      R('main-idea', 'cuyes', 'Our guinea pigs', 'Cuaderno de ciencias de 3.º', 'Wilson', ['My family raises guinea pigs at home.', 'We feed them alfalfa and fresh grass every day.', 'We sell some of them at the Sunday fair.'],
        MAIN, 'They raise guinea pigs and sell some', 'junta las tres oraciones: los crían, los alimentan y venden algunos en la feria.', [
          ['deta', 'Guinea pigs eat alfalfa and fresh grass', 'es verdad en la oración 2; es un detalle de cómo los crían.'],
          ['pri', 'His family raises guinea pigs at home', 'copia el comienzo; deja fuera que venden algunos.'],
          ['gen', 'Animals need food and care', 'serviría para cualquier texto sobre animales.'],
          ['con', 'They give the guinea pigs away for free', 'la oración 3 dice que venden algunos, y en la feria.'],
        ]),
    ],
    'stated-or-not': [
      R('stated-or-not', 'taller', 'Art workshop', 'Puerta de la casa de la cultura', 'la casa de la cultura', ['Free painting workshop for children from 8 to 12.', 'Classes are on Saturdays at 3:00.'],
        TRUE, 'Children of 10 can join the free workshop', 'la oración 1 dice que es para niños de 8 a 12, y 10 está entre esas edades.', [
          ['con', 'The painting workshop costs 5 soles', 'la oración 1 dice «Free».'],
          ['nd', 'The teacher gives paint to each child', 'el aviso no dice si dan pintura.'],
          ['alc', 'Every child in town must go to the painting workshop', 'el aviso invita; no obliga a nadie.'],
          ['eco', 'Kids of 3 can join on Saturdays', '3:00 es la hora de la clase, no una edad.'],
        ]),
      R('stated-or-not', 'lluvia', 'Mensaje de Elmer', 'Mensaje en el chat de la promoción', 'Elmer', ['The football match was cancelled because of the rain.', 'We will play next Saturday.'],
        TRUE, 'Both teams will meet again on some other day', 'la oración 2 dice que jugarán el próximo sábado: en otro día.', [
          ['con', 'The match was played in the rain', 'la oración 1 dice que se canceló.'],
          ['nd', 'Elmer\'s team is the best in town', 'el mensaje no compara equipos.'],
          ['alc', 'Matches are never played on a Saturday', 'la oración 2 dice que jugarán un sábado.'],
          ['mun', 'Rain is bad for football fields', 'es algo que uno puede saber; el mensaje no lo dice.'],
        ]),
      R('stated-or-not', 'piscina', 'Pool hours', 'Entrada del coliseo, en Puno', 'la municipalidad', ['The pool opens at 6:00 and closes at 20:00.', 'You must take a shower before you swim.'],
        FALSE, 'The pool is open all night', 'la oración 1 dice que cierra a las 20:00: eso choca con abrir toda la noche.', [
          ['nd', 'The pool has a small café for visitors', 'el cartel no habla de ningún café, y lo que no se dice no es false.', { abre: 'Bien que notaste que el cartel no nombra un café' }],
          ['par', 'Swimmers must shower first', '«take a shower before you swim» dice lo mismo: es true.'],
          ['mun', 'Swimming is good exercise', 'el cartel no habla de eso, y lo que no dice no es false.'],
          ['eco', 'You can swim there from 6:00 to 20:00', 'es lo que dice la oración 1: es true.'],
        ]),
      R('stated-or-not', 'papa', 'Potato harvest', 'Cuaderno de inglés de 5.º', 'Mariela', ['This year my family harvested more potatoes than last year.', 'We will keep some to make chuño.'],
        TRUE, 'Some turn into chuño', 'la oración 2 dice que guardarán algunas papas para hacer chuño: una parte acabará en chuño.', [
          ['con', 'The harvest was smaller than last year', 'la oración 1 dice que cosecharon más.'],
          ['nd', 'They sell potatoes in Lima', 'el texto no dice dónde ni si venden.'],
          ['alc', 'All the potatoes become chuño', 'la oración 2 dice «some».'],
          ['tie', 'Last year they made chuño', 'el texto habla de lo que harán este año.'],
        ]),
    ],
    infer: [
      R('infer', 'paraguas', 'Mensaje de Diana', 'Mensaje en el chat de 4.º A', 'Diana', ['I left my umbrella at home this morning.', 'Now I am all wet.'],
        INF, 'It rained', 'si dejó el paraguas y ahora está empapada, llovió mientras estaba afuera.', [
          ['cau', 'Diana forgot her umbrella because she was late', 'el mensaje no dice por qué lo dejó.'],
          ['ext', 'Diana will get sick tomorrow', 'el mensaje no habla de enfermarse.'],
          ['alc', 'It rains every morning in Juliaca', 'el mensaje habla de esta mañana.'],
          ['con', 'Diana had her umbrella with her', 'la oración 1 dice que lo dejó en casa.'],
        ]),
      R('infer', 'llaves', 'Key box', 'Puerta de la sala de profesores', 'la dirección', ['The computer room key is now in this box.', 'Ask the secretary for it.'],
        SUG, 'The key used to be elsewhere', '«now in this box» da a entender que antes la llave estaba en otro lugar.', [
          ['cau', 'Someone lost the key', 'el aviso no cuenta por qué la guardan ahí.'],
          ['mun', 'Secretaries keep the keys in most schools', 'puede ser algo que uno cree; el aviso habla de una llave.'],
          ['con', 'The key is in the computer room', 'la oración 1 dice que está en esta caja.'],
          ['ext', 'The computer room will close forever', 'el aviso no dice nada de cerrar la sala.'],
        ]),
      R('infer', 'concurso', 'Mensaje de Teo', 'Mensaje en el chat de la familia', 'Teo', ['I finished second in the math contest!', 'Only Andrea from Puno got more points than me.'],
        INF, 'Andrea won the math contest', 'si Teo quedó segundo y solo Andrea sacó más puntos, ella quedó primera.', [
          ['alc', 'Teo beat everyone', 'la oración 2 dice que Andrea sacó más puntos.'],
          ['cau', 'Teo lost because the test was unfair', 'el mensaje no dice nada de eso.'],
          ['ext', 'Teo will study engineering', 'el mensaje no habla de sus planes.'],
          ['mun', 'Contests in Puno are very hard', 'puede ser algo que uno cree; el mensaje no lo dice.'],
        ]),
      R('infer', 'biblioteca', 'Early closing', 'Puerta de la biblioteca del colegio', 'la bibliotecaria', ['The library will close early today, at 1:00.', 'The librarian has a meeting in the afternoon.'],
        INF, 'Nobody can use the library this afternoon', 'si cierra a la 1:00 porque la bibliotecaria tiene reunión en la tarde, en la tarde está cerrada.', [
          ['ext', 'The meeting is about new books', 'el aviso no dice de qué es la reunión.'],
          ['alc', 'It always closes at 1:00', 'el aviso dice que hoy cierra temprano.'],
          ['con', 'The library will not close today', 'la oración 1 dice que cierra a la 1:00.'],
          ['cau', 'It closes because few students come', 'el aviso da otro motivo: la reunión.'],
        ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    'palabras-que-enganan': ['palabra', 'palabra-examen'],
    'palabras-pequenas': ['pequena', 'pequena-examen'],
    'main-idea': ['main', 'main-examen'],
    'stated-or-not': ['stated', 'stated-examen'],
    infer: ['infer', 'infer-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel: un tipo y un texto por problema, ocho textos distintos.
  const PAPEL = { 'papel-1': ['palabra', 'assist'], 'papel-2': ['pequena', 'mercado'], 'papel-3': ['main', 'agua'], 'papel-4': ['stated', 'taller'],
    'papel-5': ['infer', 'concurso'], 'papel-6': ['palabra-examen', 'room'], 'papel-7': ['main-examen', 'banda'], 'papel-8': ['stated-examen', 'piscina'] };

  // El texto tal como se muestra: nombre, lugar, quién lo escribe y sus oraciones.
  const mostrar = it => `${it.nombre}. ${it.lugar}. De: ${it.de}. ${it.cuerpo.join(' ')}`;

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const pap = !o.idea && PAPEL[String(semilla)];
    const tipo = pap ? pap[0] : rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = pap ? BANCO[idea].find(x => x.id === pap[1]) : rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${m.abre || FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [it.pregunta], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Inglés por idea', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
