/*
 * Generador «Argumentos y debate»: práctica de las cuatro ideas de razonamiento-verbal.textos-argumentativos-y-dialecticos
 * (contenido/teoria/razonamiento-verbal/textos-argumentativos-y-dialecticos.js; propuesta en
 * docs/etapa18/propuesta-razonamiento-verbal.textos-argumentativos-y-dialecticos.md, decisión 6).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['argumentos-y-debate']) y en Node.
 *
 * Regla 1 en verbal: cada texto trae su pregunta, su respuesta y cuatro trampas, cada una de una familia de error con su
 * código (las mismas familias de la teoría). El código comprueba lo que se puede sin leer: que dos trampas de un problema
 * no comparten familia ni código, que una trampa que generaliza trae una palabra absoluta que el texto no tiene, y los
 * topes. La clave de cada texto se escribió aparte, leyéndolo (CLAVE, en generador.test.js).
 * Textos propios, de casos ficticios en colegios y barrios de Puno y alrededores; ninguno copia un examen ni un manual, ni
 * repite un texto de la teoría. Los autores se nombran por su cargo.
 * El texto se muestra escrito: su título, dónde está, quién lo escribe y para quién, y sus oraciones entre comillas; en
 * un debate, el texto A y el texto B, cada uno con quien lo escribe.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   tesis-razones              tesis (2) · tesis-examen (3)         (lo que el autor defiende y por qué)
 *   objecion-y-respuesta       objecion (2) · objecion-examen (3)   (lo que cita, lo que concede y lo que sostiene)
 *   cuestion-y-posturas        cuestion (2) · cuestion-examen (3)   (la pregunta que A y B responden distinto, lo común)
 *   tesis-antitesis-sintesis   sintesis (2) · sintesis-examen (3)   (la salida que recoge algo de cada lado, o el cierre)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (contenido/razonamiento-verbal/codigos.json): RV1, RV2, RV4, RV7, RV11, RV34, RV42, RV53, RV59, RV60, RV61,
 * RV62, RV65, RVR3 y RVB1 a RVB8 (docs/investigacion/razonamiento-verbal-ideas-erroneas.md).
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
  const ID = 'argumentos-y-debate';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;

  // ---------------- Datos: los mismos de la teoría ----------------
  const DATOS = {
    'tesis-razones': ['Tesis: lo que el autor defiende sobre el tema y quiere que el lector acepte.', 'Razón o argumento: lo que el autor da para que se acepte su tesis; responde «¿por qué?».', 'Tema: de qué trata el texto, dicho sin afirmar nada.'],
    'objecion-y-respuesta': ['Objeción: idea contraria a la tesis, que el autor cita para responderla.', 'Concesión: punto del otro lado que el autor acepta sin cambiar de tesis.', 'Refutación: la respuesta del autor a la objeción.'],
    'cuestion-y-posturas': ['Texto dialéctico: reúne dos o más posturas sobre una misma pregunta.', 'Cuestión disputada: la pregunta que los textos responden distinto.', 'Punto común: lo que los dos textos aceptan.'],
    'tesis-antitesis-sintesis': ['Tesis y antítesis: dos posturas contrarias sobre una misma cuestión.', 'Síntesis: salida que recoge algo válido de cada postura.', 'Desacuerdo razonado: cierre sin acuerdo, con las razones de cada lado claras.'],
  };

  // ---------------- Las familias de trampas (las mismas de la teoría, con su código) ----------------
  const FAM = {
    tema: { cod: 'RV65', abre: 'Bien que buscaste de qué trata el texto' },
    razon: { cod: 'RV42', abre: 'Es cierto que el autor dice eso' },
    inicio: { cod: 'RV4', abre: 'Es cierto que el texto empieza por ahí' },
    abs: { cod: 'RV11', abre: 'Bien que fuiste a lo que dice el texto' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría pensarse' },
    circ: { cod: 'RVB1', abre: 'Bien que fuiste a lo que defiende el autor' },
    det: { cod: 'RV1', abre: 'Es cierto que eso está en el texto' },
    inv: { cod: 'RVR3', abre: 'Bien que uniste dos ideas del texto' },
    obj: { cod: 'RV53', abre: 'Es cierto que esa idea está en el texto' },
    conc: { cod: 'RVB2', abre: 'Es cierto que el autor acepta eso' },
    niega: { cod: 'RVB3', abre: 'Bien que viste que eso no es su tesis' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste inventar' },
    uno: { cod: 'RV60', abre: 'Bien que fuiste a lo que se discute' },
    gen: { cod: 'RV2', abre: 'Es cierto que los dos textos tocan eso' },
    esp: { cod: 'RV1', abre: 'Es cierto que eso aparece en el debate' },
    comun: { cod: 'RV61', abre: 'Bien que buscaste lo que une a los dos textos' },
    cruz: { cod: 'RV59', abre: 'Es cierto que esa idea está en el debate' },
    media: { cod: 'RV62', abre: 'Bien que una de las dos partes es correcta' },
    todo: { cod: 'RVB4', abre: 'Es cierto que los dos textos se oponen' },
    repite: { cod: 'RVB5', abre: 'Bien que buscaste una salida razonable' },
    pega: { cod: 'RVB6', abre: 'Es cierto que nombra a los dos lados' },
    exige: { cod: 'RVB7', abre: 'Es cierto que muchos debates buscan un acuerdo' },
    gana: { cod: 'RVB8', abre: 'Bien que miraste cómo termina el texto' },
  };
  const RESPALDO = { RV1: 'parcial', RV2: 'parcial', RV11: 'parcial' };
  // Palabras que fijan el alcance: una trampa que generaliza (abs) trae una que el texto no tiene.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'cualquier', 'cualquiera', 'único', 'única', 'únicamente'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Los textos: uno solo (T) o dos que discuten (AB) ----------------
  // T(nombre, lugar, de, para, oraciones) · AB(nombre, lugar, para, [deA, oracionesA], [deB, oracionesB]).
  const oraciones = o => { if (!o.length || o.some(t => !/[.!?]$/.test(t))) falla(`oraciones: ${o.join(' ')}`); return o; };
  const T = (nombre, lugar, de, para, o) => ({ nombre, lugar, de, para, hojas: [{ o: oraciones(o) }] });
  const AB = (nombre, lugar, para, a, b) => ({ nombre, lugar, para, ab: true, hojas: [{ titulo: 'Texto A', de: a[0], o: oraciones(a[1]) }, { titulo: 'Texto B', de: b[0], o: oraciones(b[1]) }] });
  // Las oraciones entre comillas, con el punto final fuera: «…».
  const cita = o => `«${o.join(' ').replace(/\.$/, '')}».`;
  // Lo que se ve del texto, línea por línea.
  const mostrar = d => (d.ab
    ? [`${d.nombre}. ${d.lugar}. Dos opiniones para ${d.para}.`, ...d.hojas.map(h => `${h.titulo}, escrito por ${h.de}: ${cita(h.o)}`)]
    : [`${d.nombre}. ${d.lugar}. Lo escribe ${d.de}, para ${d.para}.`, cita(d.hojas[0].o)]);
  const todoDoc = d => mostrar(d).join(' ');

  // R(idea, id, doc, pregunta, bien, porque, malas): un texto con su pregunta. malas = [[familia, texto, por]]:
  // `por` dice, contra el texto, por qué esa lectura falla (empieza en minúscula, termina en punto, sin otro «pero»).
  function R(idea, id, doc, pregunta, bien, porque, malas) {
    const todas = [bien, ...malas.map(m => m[1])];
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== 5) falla(`${id}: dos lecturas iguales`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    if (new Set(malas.map(m => FAM[m[0]] && FAM[m[0]].cod)).size !== 4) falla(`${id}: dos trampas con el mismo código`);
    if (!/\?$/.test(pregunta) || palabras(pregunta) > 30) falla(`${id}: la pregunta`);
    const enTexto = palabrasDe(todoDoc(doc));
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!/^[a-z«áéíóúñ]|^(A|B|Texto) /.test(por) || !/\.$/.test(por) || /(^|[^\p{L}])pero([^\p{L}]|$)/u.test(por) || palabras(`${FAM[f].abre}, pero ${por}`) > 40) falla(`${id}: el porqué de «${t}»`);
      if (f === 'abs' && !ABS.some(w => palabrasDe(t).has(w) && !enTexto.has(w))) falla(`${id}: «${t}» (abs) sin una palabra absoluta que el texto no tenga`);
    }
    if (!/^[a-z«áéíóúñ]|^(A|B) /.test(porque) || !/\.$/.test(porque) || palabras(porque) > 38) falla(`${id}: el porqué de la respuesta`);
    return { idea, id, doc, nombre: doc.nombre, pregunta, bien, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
  }

  // ---------------- El banco: cuatro textos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    'tesis-razones': [
      R('tesis-razones', 'pelotas', T('Carta del equipo de básquet', 'Mural de la dirección', 'el equipo de básquet del colegio', 'la directora', [
        'Las pelotas del equipo se guardan en un pasillo sin puerta.',
        'El mes pasado se perdieron dos.',
        'Pedimos un ropero con candado para guardarlas.',
        'Así cada jugador sabría dónde encontrar su pelota.',
      ]), '¿Qué defiende el equipo en su carta?', 'Que se compre un mueble con llave para guardarlas',
      'la tercera oración es lo que el equipo pide; las otras dicen por qué: el pasillo no tiene puerta, se perdieron pelotas y así se ordenarían.', [
        ['inicio', 'Que las pelotas se guardan en un pasillo sin puerta', 'la primera oración presenta el problema: es una razón para pedir el ropero.'],
        ['razon', 'Que el mes pasado se perdieron dos pelotas', 'ese hecho dice por qué hace falta el ropero: es una razón.'],
        ['tema', 'El cuidado de las pelotas del equipo de básquet', 'eso nombra el asunto; no dice qué pide el equipo.'],
        ['ext', 'Que el colegio compre pelotas nuevas para el equipo', 'el equipo pide un ropero para guardar las pelotas, no pelotas nuevas.'],
      ]),
      R('tesis-razones', 'recreo', T('Opinión sobre el recreo', 'Periódico mural de secundaria', 'un alumno de 4.º A', 'los lectores del periódico mural', [
        'El recreo dura solo quince minutos.',
        'En ese tiempo no alcanza para comer y jugar.',
        'Por eso, el recreo debería durar media hora.',
        'Además, después de descansar se atiende mejor en clase.',
      ]), '¿Qué razón da el alumno para alargar el recreo?', 'Que quince minutos son muy pocos para comer y jugar',
      'responde «¿por qué alargar el recreo?»: el tiempo de ahora no alcanza para comer y jugar.', [
        ['circ', 'Que conviene un recreo más largo, de media hora', 'eso es lo que el alumno pide, dicho con otras palabras: no dice por qué.'],
        ['inv', 'Que se descansa más porque se atiende mejor', 'eso da vuelta la razón: el alumno dice que descansar ayuda a atender, no al revés.'],
        ['ext', 'Que los profesores terminan tarde la clase de antes', 'el texto no habla de los profesores ni de la hora en que terminan.'],
        ['tema', 'La duración del recreo en secundaria', 'eso nombra el asunto; no dice qué razón da el alumno.'],
      ]),
      R('tesis-razones', 'quenuas', T('Propuesta de la asociación de padres', 'Cuaderno de comunicados', 'la asociación de padres de familia', 'los padres del colegio', [
        'Proponemos sembrar queñuas en el patio del colegio.',
        'En las tardes, el viento de la pampa mete polvo en las aulas.',
        'Una fila de árboles frenaría ese viento.',
        'La queñua crece bien en la altura de Juliaca.',
      ]), '¿Qué defiende la asociación de padres?', 'Sembrar queñuas en el patio del colegio',
      'la primera oración es lo que la asociación propone; las demás dicen por qué: el viento trae polvo, los árboles lo frenan y la queñua crece en la altura.', [
        ['razon', 'Que una fila de árboles atajaría el viento', 'eso dice por qué sembrar: es una razón de la propuesta.'],
        ['tema', 'Las plantas para el patio y las aulas del colegio', 'eso nombra el asunto; no dice qué propone la asociación.'],
        ['ext', 'Que se cierren las ventanas en las tardes de viento', 'la asociación propone sembrar árboles, no cerrar ventanas.'],
        ['abs', 'Que la queñua es el único árbol que crece en la altura', 'el texto dice que la queñua crece bien en la altura, no que sea el único árbol.'],
      ]),
      R('tesis-razones', 'noticiero', T('Carta del club de periodismo', 'Mural de la dirección', 'el club de periodismo de 5.º', 'el director', [
        'Cada viernes, el club graba un noticiero de cinco minutos.',
        'Pedimos que se pase por los parlantes en la formación del lunes.',
        'Así, los alumnos se enterarían de lo que pasa en el colegio.',
        'El club tiene doce integrantes.',
      ]), '¿Qué razón da el club para su pedido?', 'Que los alumnos sabrían qué pasa en el colegio',
      'responde «¿por qué pasar el noticiero en la formación?»: así los alumnos se enterarían de lo que pasa en el colegio.', [
        ['circ', 'Que conviene pasar el noticiero los lunes en la formación', 'eso es lo que el club pide, con otras palabras: no dice por qué.'],
        ['det', 'Que el club tiene doce integrantes', 'es un dato del club: no explica por qué pasar el noticiero.'],
        ['inicio', 'Que cada viernes graban un noticiero de cinco minutos', 'la primera oración presenta el caso: no dice por qué pasarlo el lunes.'],
        ['ext', 'Que los alumnos no escuchan los avisos de la dirección', 'el texto no dice que los alumnos dejen de escuchar los avisos.'],
      ]),
    ],
    'objecion-y-respuesta': [
      R('objecion-y-respuesta', 'olimpiada', T('Las olimpiadas de matemática', 'Cuaderno de comunicados de 3.º', 'el profesor de Matemática de 3.º', 'los padres de 3.º', [
        'Algunos padres dicen que la olimpiada de matemática quita tiempo de estudio.',
        'Es cierto que los ensayos son los sábados por la mañana.',
        'Sin embargo, en los ensayos se repasa lo mismo que en clase.',
        'Por eso, la olimpiada no quita tiempo: ayuda a estudiar.',
      ]), '¿Qué sostiene el profesor?', 'Que la olimpiada no quita tiempo y ayuda a estudiar',
      'la última oración es su respuesta a lo que dicen algunos padres: en los ensayos se repasa lo de clase.', [
        ['obj', 'Que la olimpiada no les deja tiempo de estudio a los alumnos', 'eso lo dicen algunos padres; el profesor lo cita para responderlo.'],
        ['conc', 'Que los ensayos de la olimpiada caen los sábados', 'eso lo concede de paso; lo que defiende viene después del «sin embargo».'],
        ['tema', 'La olimpiada de matemática del colegio', 'eso nombra el asunto; no dice qué sostiene el profesor.'],
        ['razon', 'Que en los ensayos se repasan los temas de clase', 'esa es la razón que da el profesor; lo que sostiene es que la olimpiada ayuda a estudiar.'],
      ]),
      R('objecion-y-respuesta', 'mototaxis', T('El paradero de mototaxis', 'Cartel del local comunal', 'el presidente de la junta vecinal', 'los vecinos', [
        'Proponemos ordenar el paradero de mototaxis de la esquina.',
        'Hay vecinos que piden sacarlo del barrio.',
        'Es verdad que las mototaxis hacen ruido en la mañana.',
        'Pero el paradero sirve a los vecinos que no tienen movilidad.',
        'Con una fila marcada en el piso, el ruido y el desorden bajarían.',
      ]), '¿Qué piensa el presidente del ruido de las mototaxis?', 'Que es real, y que bajaría con un paradero ordenado',
      'lo concede («es verdad que hacen ruido») sin cambiar de tesis: propone ordenar el paradero, y así el ruido bajaría.', [
        ['niega', 'Que el ruido de las mototaxis es un invento', 'el presidente no lo niega: dice «es verdad que hacen ruido».'],
        ['obj', 'Que hay que sacar el paradero del barrio', 'eso piden otros vecinos; el presidente lo cita para responderlo.'],
        ['abs', 'Que las mototaxis hacen ruido todo el día', 'el texto dice que hacen ruido en la mañana, no todo el día.'],
        ['nada', 'No se sabe: el presidente no habla del ruido', 'sí habla de él: «es verdad que las mototaxis hacen ruido».'],
      ]),
      R('objecion-y-respuesta', 'anuario', T('Las fotos del anuario', 'Grupo de mensajes de 5.º B', 'la delegada de 5.º B', 'sus compañeros', [
        'Creo que las fotos del anuario debemos tomarlas nosotros.',
        'Algunos prefieren contratar a un fotógrafo, porque las fotos salen mejor.',
        'Es cierto que un fotógrafo tiene mejor cámara.',
        'Pero con un celular ya salen fotos claras, y el anuario costaría la mitad.',
      ]), '¿Qué sostiene la delegada?', 'Que las fotos las tomen los propios alumnos',
      'lo dice al empezar («creo que…») y lo defiende al final: con celular salen fotos claras y el anuario costaría la mitad.', [
        ['obj', 'Que conviene contratar a un fotógrafo para el anuario', 'eso lo prefieren algunos; la delegada lo cita para responderlo.'],
        ['conc', 'Que un fotógrafo tiene mejor cámara que un celular', 'eso lo concede de paso («es cierto que»); no es lo que defiende.'],
        ['ext', 'Que el anuario se haga en digital y sin imprimir', 'el texto no habla de imprimir: habla de quién toma las fotos.'],
        ['tema', 'Las fotos del anuario de la promoción de 5.º B', 'eso nombra el asunto; no dice qué sostiene la delegada.'],
      ]),
      R('objecion-y-respuesta', 'oratoria', T('El concurso de oratoria', 'Periódico mural de 2.º', 'la profesora de Comunicación', 'los alumnos de 2.º', [
        'Hay quien dice que el concurso de oratoria debería ser solo para los que hablan bien.',
        'Así, dicen, los discursos serían de más nivel.',
        'Es verdad que en un concurso abierto habrá discursos sencillos.',
        'Pero cada alumno aprende más hablando en público que mirando a otros.',
        'Por eso, el concurso debe quedar abierto a todos.',
      ]), '¿Qué piensa la profesora de los discursos sencillos?', 'Que los habrá y aun así el concurso debe ser abierto',
      'lo concede («es verdad que habrá discursos sencillos») sin cambiar de tesis: el concurso debe quedar abierto, porque cada alumno aprende hablando.', [
        ['niega', 'Que en un concurso abierto no habrá discursos sencillos', 'la profesora no lo niega: dice «es verdad que habrá discursos sencillos».'],
        ['obj', 'Que por ellos el concurso debe ser para los que hablan bien', 'eso dicen otros; la profesora lo cita para responderlo.'],
        ['ext', 'Que los discursos sencillos deben ir en otra categoría', 'la profesora no habla de categorías: quiere un solo concurso, abierto.'],
        ['nada', 'No se sabe: la profesora no los menciona', 'sí los menciona: «es verdad que en un concurso abierto habrá discursos sencillos».'],
      ]),
    ],
    'cuestion-y-posturas': [
      R('cuestion-y-posturas', 'salida', AB('La salida de fin de año', 'Mural de 4.º', 'los alumnos de 4.º',
        ['el comité de 4.º A', ['Para fin de año proponemos visitar el santuario de aves de la bahía.', 'El recorrido es corto y la entrada es barata.']],
        ['el comité de 4.º B', ['La salida de fin de año es una buena idea.', 'Pero proponemos ir a Sillustani, para ver las chullpas que estudiamos en Historia.']]),
      '¿Cuál es la cuestión que discuten los textos A y B?', 'Adónde debe ir la salida de fin de año',
      'A propone el santuario de aves y B, Sillustani: esa es la pregunta que responden distinto.', [
        ['comun', 'Si conviene hacer una salida de fin de año', 'eso lo aceptan los dos: B dice que la salida es una buena idea.'],
        ['uno', 'Si el recorrido al santuario de aves es corto y barato', 'eso solo lo dice el texto A: es una de sus razones.'],
        ['gen', 'Los viajes de estudio de los colegios de la región', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
        ['esp', 'Qué son las chullpas de Sillustani que se estudian en Historia', 'es un detalle del texto B; nadie lo discute.'],
      ]),
      R('cuestion-y-posturas', 'macetas', AB('Las aulas tristes', 'Periódico mural de 3.º', 'los alumnos de 3.º',
        ['la brigada ambiental', ['Las aulas se ven tristes y frías.', 'Proponemos poner macetas con flores en cada aula.']],
        ['el personal de limpieza', ['Un aula alegre ayuda a estudiar, es cierto.', 'Pero las macetas ensucian el piso con tierra; mejor colgar los dibujos de los alumnos.']]),
      '¿En qué coinciden los textos A y B?', 'En que conviene que las aulas se vean más alegres',
      'la brigada quiere quitarles lo triste, y el personal acepta que un aula alegre ayuda; discrepan en cómo lograrlo.', [
        ['todo', 'En nada: la brigada y el personal chocan', 'los dos quieren aulas alegres; solo discrepan en las macetas.'],
        ['cruz', 'En que hay que poner macetas en cada aula', 'eso lo propone solo el texto A; B prefiere los dibujos.'],
        ['ext', 'En que los alumnos ensucian mucho las aulas', 'ninguno de los dos textos dice eso.'],
        ['uno', 'En que las macetas ensucian el piso con tierra', 'eso solo lo dice el texto B: es su razón.'],
      ]),
      R('cuestion-y-posturas', 'tejido', AB('Las clases de tejido', 'Boletín del colegio', 'la comunidad educativa',
        ['la profesora de Arte', ['En Puno, tejer chompas y chullos es parte de nuestra historia.', 'El colegio debería dar clases de tejido desde primero.']],
        ['el director', ['Es verdad que el tejido es parte de nuestra historia.', 'Pero el horario ya está lleno; mejor un taller de tejido los sábados.']]),
      '¿Qué sostiene el texto B?', 'Que el tejido vaya en un taller, no en el horario',
      'el director acepta que el tejido es parte de la historia, y aun así propone un taller los sábados, porque el horario está lleno.', [
        ['cruz', 'Que haya clases de tejido desde primero', 'eso lo sostiene el texto A, el de la profesora.'],
        ['niega', 'Que el tejido no es parte de nuestra historia', 'B no lo niega: acepta que es parte de nuestra historia.'],
        ['ext', 'Que el tejido se aprenda en casa con la familia', 'B no habla de aprender en casa: propone un taller los sábados.'],
        ['media', 'Que el horario ya está lleno, y que por eso hay que quitar Arte', 'la primera parte la dice B; quitar Arte no está en el texto.'],
      ]),
      R('cuestion-y-posturas', 'mural', AB('El mural de la entrada', 'Cartel de la puerta', 'los padres de familia',
        ['el club de arte', ['Proponemos pintar un mural en la pared de la entrada.', 'Un mural haría que los alumnos sientan suyo el colegio.']],
        ['el tesorero de la asociación de padres', ['Que los alumnos sientan suyo el colegio es importante.', 'Pero la pintura cuesta mucho; mejor arreglar primero las carpetas rotas.']]),
      '¿Cuál es la cuestión que discuten los textos A y B?', 'Si primero se paga el mural o las carpetas',
      'el club pone primero el mural, y el tesorero, las carpetas: esa es la pregunta que responden distinto.', [
        ['comun', 'Si los alumnos deben sentir que el colegio es suyo', 'eso lo aceptan los dos: ahí no discuten.'],
        ['uno', 'Si la pintura para un mural cuesta mucho', 'eso solo lo dice el texto B: es su razón.'],
        ['gen', 'El arte y los gastos en los colegios del Perú', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
        ['ext', 'Si los padres deben pagar una cuota extra para la pintura', 'ninguno de los dos textos habla de una cuota.'],
      ]),
    ],
    'tesis-antitesis-sintesis': [
      R('tesis-antitesis-sintesis', 'tareas', AB('Las tareas por mensaje', 'Periódico mural de 3.º', 'los lectores del periódico mural',
        ['un alumno de 3.º A', ['Muchos se olvidan de anotar las tareas.', 'Por eso, deberían mandarse solo por el grupo de mensajes.']],
        ['una alumna de 3.º B', ['No todos tienen celular en casa.', 'Las tareas deben dictarse solo en clase.']]),
      '¿Qué propuesta es una síntesis de los textos A y B?', 'Dictarlas en el aula y recordarlas por celular',
      'recoge la razón de B (en clase las anotan todos, tengan celular o no) y la de A (el grupo evita que se olviden).', [
        ['repite', 'Mandar las tareas solo por el grupo de mensajes', 'repite a A y deja sin tareas a quien no tiene celular, la razón de B.'],
        ['pega', 'Dictarlas solo en clase y mandarlas solo por el grupo', 'junta las dos posturas tal cual, y se contradicen: «solo en clase» y «solo por el grupo».'],
        ['gana', 'La del texto B, porque es la que cierra el debate', 'que B vaya al final no le da la razón; y repetir un lado no es síntesis.'],
        ['abs', 'Que nunca se manden las tareas por el grupo de mensajes', 'eso no recoge la razón de A, y B no dice «nunca».'],
      ]),
      R('tesis-antitesis-sintesis', 'platos', AB('Los platos del aniversario', 'Mural de 5.º', 'los alumnos de 5.º',
        ['la delegada de 5.º A', ['En el aniversario debemos vender platos típicos.', 'Así se conoce la comida de nuestra región.']],
        ['el delegado de 5.º B', ['Los platos típicos tardan mucho en prepararse.', 'Mejor vender solo hamburguesas, que salen rápido.']]),
      '¿Qué propuesta es una síntesis de los textos A y B?', 'Vender platos típicos que se puedan servir rápido',
      'recoge lo que busca A (dar a conocer la comida de la región) y lo que cuida B (que salga rápido).', [
        ['repite', 'Vender platos típicos aunque demoren en salir', 'repite a A y deja fuera la razón de B: la demora.'],
        ['pega', 'Vender solo platos típicos y también solo hamburguesas', 'junta las dos posturas tal cual, y se contradicen: no puede ser solo una cosa y solo la otra.'],
        ['cruz', 'Vender hamburguesas como propone el texto A', 'las hamburguesas las propone el texto B; y repetir un lado no es síntesis.'],
        ['ext', 'Que cada aula elija qué vender en el aniversario', 'no recoge ninguna razón de los textos: ni la comida de la región ni la rapidez.'],
      ]),
      R('tesis-antitesis-sintesis', 'nivelacion', AB('Las clases de nivelación', 'Cuaderno de comunicados de 5.º', 'los padres de 5.º',
        ['un profesor de 5.º', ['Las clases de nivelación deben ser en diciembre.', 'Así los alumnos repasan con lo aprendido fresco.']],
        ['una madre de familia', ['En diciembre los alumnos están cansados.', 'Las clases de nivelación deben ser en febrero, después de descansar.']]),
      '¿Qué se puede decir de cómo termina el debate?', 'Que cierra sin acuerdo, con las dos razones bien claras',
      'ninguno cede, y cada uno da su razón: es un desacuerdo razonado, y el texto está completo así.', [
        ['exige', 'Que está incompleto, porque le falta una síntesis', 'un debate puede cerrar sin acuerdo; aquí cada lado deja clara su razón.'],
        ['gana', 'Que tiene razón la madre, porque habla al último', 'el orden no decide quién tiene razón; el texto no elige.'],
        ['media', 'Que cierra sin acuerdo, y que gana el profesor', 'la primera parte es correcta; el texto no da ganador.'],
        ['ext', 'Que los dos piden quitar las clases de nivelación', 'ninguno pide quitarlas; discuten el mes.'],
      ]),
      R('tesis-antitesis-sintesis', 'musica', AB('La música del aniversario', 'Grupo de mensajes del comité de fiesta', 'los delegados de 5.º',
        ['el comité de 5.º A', ['La fiesta del aniversario debe tener orquesta en vivo.', 'Con músicos en vivo, la fiesta se recuerda más.']],
        ['el comité de 5.º B', ['Una orquesta cuesta más de lo que juntamos.', 'Mejor contratar un equipo de sonido con un DJ.']]),
      '¿Qué propuesta es una síntesis de los textos A y B?', 'Un DJ, y músicos en vivo solo para el vals',
      'recoge la razón de A (la música en vivo se recuerda) y la de B (una orquesta para la noche entera cuesta demasiado).', [
        ['repite', 'Contratar a un DJ para la noche entera', 'repite a B y deja fuera la razón de A: la música en vivo.'],
        ['pega', 'Tener orquesta la noche entera sin gastar más de lo juntado', 'junta las dos posturas tal cual, y chocan: la orquesta cuesta más de lo juntado.'],
        ['gana', 'La del comité de 5.º B, porque cierra el debate', 'que B vaya al final no le da la razón; y repetir un lado no es síntesis.'],
        ['todo', 'No hay síntesis: los comités se oponen por completo', 'los dos quieren música para la fiesta, y se puede recoger algo de cada uno.'],
      ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    'tesis-razones': ['tesis', 'tesis-examen'],
    'objecion-y-respuesta': ['objecion', 'objecion-examen'],
    'cuestion-y-posturas': ['cuestion', 'cuestion-examen'],
    'tesis-antitesis-sintesis': ['sintesis', 'sintesis-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel: un tipo y un texto por problema, ocho textos distintos (dos por idea).
  const PAPEL = { 'papel-1': ['tesis', 'pelotas'], 'papel-2': ['objecion', 'olimpiada'], 'papel-3': ['cuestion', 'salida'], 'papel-4': ['sintesis', 'platos'],
    'papel-5': ['tesis-examen', 'noticiero'], 'papel-6': ['objecion-examen', 'mototaxis'], 'papel-7': ['cuestion-examen', 'tejido'], 'papel-8': ['sintesis-examen', 'nivelacion'] };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const pap = !o.idea && PAPEL[String(semilla)];
    const tipo = pap ? pap[0] : rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = pap ? BANCO[idea].find(x => x.id === pap[1]) : rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    const lineas = mostrar(it.doc);
    if (examen) lineas[0] = `Pregunta del simulacro. ${lineas[0]}`;
    // Cada línea en su renglón: un «\n» abre línea nueva en la app (app/practica.js) y el papel lo vuelve espacio.
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: lineas.map((l, k) => (k ? `\n${l}` : l)), pregunta: [it.pregunta], datos: DATOS[idea], alternativas,
      solucion: [[may(it.porque)]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Argumentos y debate', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO, mostrar };
});
