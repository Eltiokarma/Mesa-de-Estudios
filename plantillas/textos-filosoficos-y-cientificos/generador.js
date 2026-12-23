/*
 * Generador «Textos filosóficos y científicos»: práctica de las cuatro ideas de
 * razonamiento-verbal.textos-filosoficos-y-cientificos (contenido/teoria/razonamiento-verbal/textos-filosoficos-y-cientificos.js;
 * propuesta en docs/etapa19/propuesta-verbal-filosoficos.md). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['textos-filosoficos-y-cientificos']) y en Node.
 *
 * Regla 1 en verbal: el código comprueba cada lectura contra su texto antes de usarla, con las mismas reglas de la
 * teoría: la respuesta no trae ninguna palabra absoluta («todos», «nunca», «seguro»…) que el texto y su caso no tengan;
 * las trampas que generalizan sí la traen; la que no se atreve dice «nada», «no se sabe» o «no se puede»; dos trampas de
 * un problema no son de la misma familia ni del mismo código. Textos propios (regla 5): ninguno copia a un filósofo, a un
 * científico, un examen ni un manual, ni repite un texto de la teoría; los autores son alumnos, vecinos y clubes ficticios.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   texto-cientifico  observado (2) · observado-examen (3)  (qué se vio y qué solo se propone)
 *   metodo            comparar (2) · comparar-examen (3)    (qué deja concluir el estudio, o qué le falta)
 *   texto-filosofico  sentido (2) · sentido-examen (3)      (el sentido que fija el autor, aplicado a un caso)
 *   contraejemplo     prueba (2) · prueba-examen (3)        (qué caso pone a prueba una afirmación universal)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV7, RV8, RV9, RV11, RV33, RV34, RV36, RV42, RV47,
 * RV52, RV56, RV67, RVR2, RVR3 y RVX1. Dos incorrectas de un problema no comparten código.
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
  const ID = 'textos-filosoficos-y-cientificos';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Datos, rótulo del caso y preguntas: los mismos de la teoría ----------------
  const DATOS = {
    'texto-cientifico': ['Observación: lo que se vio, se contó o se midió; el texto la cuenta como un hecho.', 'Hipótesis: explicación propuesta que todavía no se comprobó; suele ir con «quizá», «podría» o «creemos».'],
    metodo: ['Grupo de comparación: un grupo parecido al estudiado que no recibe lo que se quiere probar.', 'Una sola diferencia: si los grupos difieren en dos cosas, no se sabe cuál produjo el efecto.', 'Alcance: lo que halla un estudio vale para el grupo y el lugar en que se hizo.'],
    'texto-filosofico': ['Sentido del autor: lo que el autor dice que entiende por una palabra en su texto.', 'Uso común: lo que la palabra suele querer decir en la vida diaria; el autor puede dejarlo de lado.'],
    contraejemplo: ['Afirmación universal: dice que algo vale para todos los de un grupo; la anuncian «todo», «ningún» o «siempre que».', 'Contraejemplo: un caso que cumple la condición y no tiene el resultado; basta uno para mostrar que no vale para todos.'],
  };
  const PREGUNTA = {
    'texto-cientifico': '¿Qué presenta el texto como comprobado?', H: '¿Qué presenta el texto como una explicación todavía no comprobada?',
    metodo: '¿Qué permite concluir el estudio, tal como se hizo?', F: '¿Qué le falta al estudio para saber la causa del cambio?',
    'texto-filosofico': '¿Qué diría el autor de este caso?',
    contraejemplo: '¿Qué caso pondría a prueba la afirmación?', D: '¿Qué muestra este caso sobre la afirmación?',
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  // abre: lo que pensó bien quien la elige; la explicación sigue con «pero» y el porqué de esa trampa en ese texto.
  const FAM = {
    hip: { cod: 'RV52', abre: 'Es cierto que el texto habla de eso' },
    func: { cod: 'RV42', abre: 'Bien que buscaste la respuesta en el texto' },
    cau: { cod: 'RV47', abre: 'Es cierto que las dos cosas aparecen juntas' },
    falta: { cod: 'RV67', abre: 'Es cierto que el estudio midió algo' },
    abs: { cod: 'RV11', abre: 'Bien que partiste de lo que dice el texto' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso puede pasar en la vida' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste agregar nada al texto' },
    choca: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el texto' },
    comun: { cod: 'RV33', abre: 'Es cierto que esa idea aparece en el texto' },
    ejem: { cod: 'RV56', abre: 'Es cierto que eso podría ser un caso' },
    no: { cod: 'RV36', abre: 'Es cierto que el texto no nombra ese caso' },
    conf: { cod: 'RVR2', abre: 'Es cierto que ese caso no va en contra de la afirmación' },
    otro: { cod: 'RVX1', abre: 'Es cierto que ese caso parece ir en contra' },
    inv: { cod: 'RVR3', abre: 'Es cierto que el caso tiene que ver con la afirmación' },
  };
  const RESPALDO = { RV8: 'parcial', RV9: 'parcial', RV11: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'solo', 'únicamente', 'seguro', 'seguridad', 'certeza', 'único', 'única', 'cualquier', 'cualquiera'];

  // Un ítem del banco. caso: el caso que se juzga ('' si no hay). preg: la clave de otra pregunta (H, F, D) o la palabra
  // de la que se pide el sentido (S:palabra). malas: [familia, lectura, por qué no sale del texto, comienzo propio?]: el comienzo propio reemplaza el de la familia
  // cuando el de la familia sería falso para esa lectura (auditoría del 23 dic).
  function R(idea, id, nombre, lugar, de, oraciones, caso, bien, porque, malas, preg) {
    const tx = palabrasDe(`${oraciones.join(' ')} ${caso}`);
    const absNuevas = s => ABS.filter(w => palabrasDe(s).has(w) && !tx.has(w));
    const todas = [bien, ...malas.map(m => m[1])];
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== 5) falla(`${id}: dos lecturas iguales`);
    if (absNuevas(bien).length) falla(`${id}: la respuesta trae «${absNuevas(bien)}», que el texto no tiene`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!/\.$/.test(por) || /(^|[^\p{L}])pero([^\p{L}]|$)/u.test(por)) falla(`${id}: el porqué de «${t}»`);
      if (f === 'abs' && !absNuevas(t).length) falla(`${id}: «${t}» (abs) sin palabra absoluta nueva`);
      if (f === 'nada' && !/nada|no se sabe|no se puede/i.test(t)) falla(`${id}: «${t}» (nada) sin «nada», «no se sabe» ni «no se puede»`);
    }
    if (!/\.$/.test(porque)) falla(`${id}: el porqué de la respuesta`);
    if (preg && !/^(H|F|D|S:.+)$/.test(preg)) falla(`${id}: pregunta ${preg}`);
    return { idea, id, nombre, lugar, de, oraciones, caso, bien, porque, preg: preg || null, malas: malas.map(([f, t, por, abre]) => ({ f, t, por, abre, cod: FAM[f].cod })) };
  }

  // ---------------- El banco: seis textos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    'texto-cientifico': [
      R('texto-cientifico', 'heladas', 'Las heladas', 'Boletín de la estación agraria de Azángaro', 'el técnico de la estación', [
        'En los últimos diez inviernos, la estación registró más noches de helada que en los diez anteriores.', 'Una explicación posible es que el cielo está más despejado de noche.', 'Falta medir las nubes para saberlo.'],
      '', 'Que en estos inviernos hubo más noches de helada que antes.', 'las noches de helada se registraron; lo del cielo despejado es una explicación posible, que falta medir.', [
        ['hip', 'Que las heladas aumentaron por el cielo despejado.', 'esa es la explicación posible, y el boletín dice que falta medir las nubes.'],
        ['abs', 'Que cada invierno que venga tendrá siempre más heladas.', 'el boletín cuenta diez inviernos que ya pasaron; no habla de los que vendrán.'],
        ['mun', 'Que las heladas queman la papa de la zona.', 'el boletín no lo dice.'],
        ['nada', 'No se sabe nada hasta medir las nubes.', 'lo que falta medir es la causa; el número de heladas ya se registró.'],
      ]),
      R('texto-cientifico', 'colibries', 'Los colibríes', 'Cuaderno del club de ciencias', 'un alumno de 4.º', [
        'Durante un mes contamos los colibríes que visitan el jardín del colegio.', 'Llegaron más en las mañanas que en las tardes.', 'Creemos que buscan las flores recién abiertas.'],
      '', 'Que de mañana hubo más visitas.', 'el conteo de un mes muestra más colibríes en las mañanas; lo de las flores es lo que el club cree.', [
        ['hip', 'Que van de mañana porque buscan las flores recién abiertas.', 'eso es lo que el club cree, no lo que contó.'],
        ['ext', 'Que en las tardes los colibríes duermen en los árboles del patio.', 'el cuaderno no dice qué hacen en las tardes.'],
        ['choca', 'Que en las tardes llegaron más que en las mañanas.', 'el conteo dice lo contrario.'],
        ['abs', 'Que ningún colibrí visita el jardín del colegio en las tardes.', 'llegaron menos en las tardes, no ninguno.'],
      ]),
      R('texto-cientifico', 'puquio', 'El puquio', 'Informe de la junta de regantes', 'la junta de regantes', [
        'Este año, el puquio de la comunidad dio menos agua que el año pasado.', 'Quizá se deba a que se talaron los queñuales de la ladera.', 'El próximo año mediremos también un puquio sin tala.'],
      '', 'Que dio menos agua; si fue por la tala, no se sabe.', 'que dio menos agua se midió; la tala va con «quizá», y por eso medirán otro puquio.', [
        ['hip', 'Que la tala de los queñuales secó el puquio.', 'la tala va con «quizá»: todavía no se comprobó.'],
        ['nada', 'No se puede decir nada hasta medir el otro puquio.', 'el otro puquio servirá para la causa; que este dio menos agua ya se midió.'],
        ['abs', 'Que todos los puquios sin queñuales se secan.', 'el informe habla de un puquio, no de todos.'],
        ['mun', 'Que los queñuales de la ladera dan leña y sombra a la comunidad.', 'el informe no lo dice.'],
      ]),
      R('texto-cientifico', 'fibra', 'La fibra de las alpacas', 'Ficha de la cooperativa alpaquera', 'la cooperativa', [
        'Pesamos la fibra de cien alpacas en dos esquilas.', 'En la segunda, cada alpaca dio en promedio más fibra.', 'Podría ser por el pasto nuevo; aún no comparamos con alpacas sin pasto nuevo.'],
      '', 'Que en la segunda esquila hubo más fibra por alpaca.', 'eso se pesó en las cien alpacas; lo del pasto va con «podría».', [
        ['hip', 'Que el pasto nuevo hizo crecer más la fibra.', 'lo del pasto va con «podría», y aún no se comparó.'],
        ['choca', 'Que la primera esquila dio más fibra, en promedio.', 'la ficha dice que la segunda dio más.'],
        ['ext', 'Que la fibra de la segunda esquila salió más fina y más blanca.', 'la ficha pesó la fibra; no habla de su finura ni de su color.'],
        ['nada', 'No se sabe si hubo más fibra sin comparar el pasto.', 'comparar el pasto sirve para la causa; el peso de la fibra ya se midió.'],
      ]),
      R('texto-cientifico', 'maiz', 'El maíz de dos fechas', 'Mural de la feria escolar', 'el taller de biohuerto', [
        'Sembramos maíz en dos fechas: setiembre y noviembre.', 'El de setiembre dio mazorcas más grandes.', 'Tal vez la lluvia llegó en el mejor momento para ese maíz.'],
      '', 'Que quizá la lluvia llegó en el mejor momento.', 'la lluvia va con «tal vez»: es lo que el taller propone para explicar las mazorcas grandes.', [
        ['func', 'Que el maíz de setiembre dio mazorcas más grandes.', 'eso se vio: es el dato que la explicación quiere entender.'],
        ['abs', 'Que el maíz siempre debe sembrarse en setiembre.', 'el mural cuenta una siembra; no da una regla para siempre.'],
        ['mun', 'Que el maíz necesita mucha agua para crecer.', 'el mural no lo dice.'],
        ['nada', 'No se puede saber qué explicación propone el taller.', 'la propone con «tal vez»: la lluvia en el mejor momento.'],
      ], 'H'),
      R('texto-cientifico', 'sapos', 'Los sapos del lago', 'Nota del guardaparque', 'el guardaparque', [
        'Este año encontramos menos sapos en la orilla del lago que hace cinco años.', 'El agua de la orilla está más turbia.', 'Proponemos, sin haberlo probado, que el agua turbia los aleja.'],
      '', 'Que el agua turbia aleja a los sapos de la orilla.', 'el guardaparque lo propone «sin haberlo probado».', [
        ['func', 'Que hay menos sapos en la orilla que hace cinco años.', 'eso se contó: es el dato, no la explicación.'],
        ['choca', 'Que el agua de la orilla está hoy más limpia que antes.', 'la nota dice que está más turbia.'],
        ['ext', 'Que los sapos se fueron a otro lago, de agua más limpia.', 'la nota no dice adónde se fueron.'],
        ['abs', 'Que ningún sapo puede vivir en agua turbia.', 'la nota propone algo de este lago; no habla de todos los sapos.'],
      ], 'H'),
    ],
    metodo: [
      R('metodo', 'tutoria', 'La tutoría de la tarde', 'Informe de la dirección', 'la directora', [
        'Los alumnos que eligieron ir a la tutoría de la tarde subieron sus notas.', 'Los que no fueron no las subieron.', 'Nadie sorteó quién iba.'],
      '', 'Que los que fueron a la tutoría subieron sus notas.', 'cada alumno eligió ir: los que fueron pueden ser distintos de los demás en otras cosas.', [
        ['cau', 'Que la tutoría de la tarde hizo subir las notas.', 'los grupos se eligieron solos; pueden diferir en más que la tutoría.'],
        ['abs', 'Que cualquier tutoría sube las notas de todo alumno.', 'el informe habla de una tutoría y de este colegio.'],
        ['ext', 'Que la tutoría de la mañana habría dado mejores notas.', 'el informe no habla de una tutoría de mañana.'],
        ['mun', 'Que estudiar en la tarde cansa más que en la mañana.', 'el informe no lo dice.'],
      ]),
      R('metodo', 'compost', 'Las lechugas con compost', 'Ficha del vivero municipal', 'el vivero', [
        'Sembramos dos camas de lechugas iguales, con la misma tierra y el mismo riego.', 'A una le pusimos compost; a la otra, no.', 'Las lechugas con compost pesaron más.'],
      '', 'Que el compost hizo pesar más a esas lechugas.', 'hubo una cama para comparar, y entre las dos cambió una sola cosa: el compost.', [
        ['nada', 'No se sabe la causa, porque no hubo con qué comparar.', 'sí hubo: la cama sin compost.'],
        ['abs', 'Que el compost sirve igual para cualquier planta.', 'el vivero probó con lechugas, no con todas las plantas.'],
        ['choca', 'Que las lechugas sin compost pesaron más.', 'la ficha dice lo contrario.'],
        ['falta', 'Que no se sabe, porque falta una cama sin compost.', 'esa cama sí estuvo: es la de comparación.'],
      ]),
      R('metodo', 'desayuno', 'El desayuno y la hora', 'Nota del colegio', 'la dirección', [
        'Este año, el colegio dio desayuno y además cambió la hora de entrada a las ocho.', 'Las faltas bajaron a la mitad.'],
      '', 'Que cambie una sola cosa a la vez.', 'cambiaron dos cosas a la vez: el desayuno y la hora; así no se sabe cuál bajó las faltas.', [
        ['abs', 'Que lo prueben en todos los colegios del país.', 'más colegios no separan el desayuno de la hora.'],
        ['ext', 'Que el desayuno sea más grande y más variado.', 'la nota no habla del tamaño del desayuno.'],
        ['nada', 'No le falta nada: las faltas bajaron a la mitad.', 'bajaron, sí; con dos cambios no se sabe cuál fue.'],
        ['mun', 'Que los alumnos duerman más horas cada noche.', 'no es lo que le falta al estudio para saber la causa.'],
      ], 'F'),
      R('metodo', 'lentes', 'Los lentes', 'Estudio de la posta', 'la posta de salud', [
        'Sesenta alumnos que no veían bien la pizarra se repartieron por sorteo en dos grupos.', 'Uno recibió lentes en marzo; el otro, en julio.', 'Hasta julio, las notas subieron más en el primer grupo.'],
      '', 'Que los lentes ayudaron a subir sus notas.', 'el sorteo hizo parecidos a los grupos, y la diferencia entre ellos fueron los lentes.', [
        ['falta', 'Que no sirve: le falta un grupo sin lentes.', 'el segundo grupo estuvo sin lentes hasta julio: es el de comparación.'],
        ['abs', 'Que los lentes suben las notas de todos los alumnos.', 'el estudio fue con alumnos que no veían bien, no con todos.'],
        ['nada', 'No se sabe nada, porque un sorteo puede fallar.', 'el sorteo es justamente lo que hace parecidos a los grupos.'],
        ['mun', 'Que leer de la pizarra cansa la vista.', 'el estudio no lo dice.'],
      ]),
      R('metodo', 'cancha', 'La cancha nueva', 'Informe del municipio', 'el municipio', [
        'En el barrio que tiene cancha nueva hay menos robos que en el barrio vecino, que no la tiene.', 'Los dos barrios son distintos: uno tiene más policías.'],
      '', 'Que hay menos robos allí; la causa no se sabe.', 'los barrios difieren en dos cosas: la cancha y los policías.', [
        ['cau', 'Que la cancha nueva hizo bajar los robos.', 'el barrio también tiene más policías; no se sabe cuál de las dos pesó.'],
        ['choca', 'Que en el barrio con cancha hay más robos.', 'el informe dice lo contrario.'],
        ['abs', 'Que ningún barrio con cancha tiene robos.', 'el informe compara dos barrios; no habla de todos.'],
        ['ext', 'Que el barrio vecino tendrá muy pronto una cancha nueva.', 'el informe no dice nada de eso.'],
      ]),
      R('metodo', 'frijoles', 'Los frijoles y la lluvia', 'Mural de biología', 'el club de biología', [
        'Regamos diez macetas de frijol con agua de lluvia y diez con agua del caño.', 'Las de lluvia crecieron más.', 'Las de lluvia estaban junto a la ventana; las otras, al fondo del aula.'],
      '', 'Que las macetas de lluvia y del caño tengan la misma luz.', 'además del agua, cambió el lugar: con la ventana, no se sabe qué hizo crecer más a los frijoles.', [
        ['ext', 'Que usen frijoles de otro color.', 'el color del frijol no es lo que separa a los dos grupos.'],
        ['abs', 'Que rieguen todas las plantas con agua de lluvia.', 'eso da por probado lo que el estudio todavía no prueba.'],
        ['cau', 'Que expliquen por qué el agua de lluvia es mejor.', 'da por hecho que fue el agua, y también cambió la luz.'],
        ['mun', 'Que rieguen los frijoles dos veces por semana.', 'cuánto regar no es lo que le falta para saber la causa.'],
      ], 'F'),
    ],
    'texto-filosofico': [
      R('texto-filosofico', 'pobre', 'El pobre', 'Cuaderno de filosofía', 'Julia, alumna de 5.º', [
        'Se suele llamar pobre a quien tiene poco dinero.', 'En este texto llamo pobre a quien no tiene a nadie que lo ayude.', 'Se puede tener dinero y ser pobre.'],
      'Un comerciante con mucho dinero vive solo y nadie lo visita.', 'Que es pobre, aunque tenga mucho dinero.', 'Julia llama pobre a quien no tiene a nadie que lo ayude, y él vive solo.', [
        ['comun', 'Que no es pobre, porque tiene mucho dinero.', 'ese es el uso de todos los días, que Julia deja de lado.'],
        ['no', 'No se puede decir: el texto no habla de comerciantes.', 'no hace falta: basta con el sentido que Julia da a «pobre».'],
        ['ext', 'Que debería regalar su dinero a los vecinos.', 'Julia no dice qué debe hacer con su dinero.'],
        ['mun', 'Que vivir solo daña la salud.', 'el texto no lo dice.'],
      ]),
      R('texto-filosofico', 'vecino', 'El vecino', 'Columna del periódico del barrio', 'un profesor jubilado', [
        'Para muchos, vecino es el que vive al lado.', 'Yo llamo vecino a quien cuida la calle como si fuera suya.', 'Hay quien vive al lado y no es vecino.'],
      '', 'A quien protege lo que comparte con otros.', 'él lo dice con «yo llamo vecino a»; vivir al lado no basta.', [
        ['comun', 'Al que vive en la casa de al lado.', 'ese es el uso de muchos, y él lo deja de lado.'],
        ['ejem', 'A don Pedro, que vive al lado y barre la calle.', 'piden lo que él entiende por la palabra, no un caso.'],
        ['abs', 'A todo el que vive en la misma calle.', 'para él, hay quien vive al lado y no es vecino.'],
        ['ext', 'Al que vive al lado y paga sus arbitrios.', 'la columna no habla de pagos.'],
      ], 'S:vecino'),
      R('texto-filosofico', 'fiesta', 'La fiesta', 'Ensayo de un alumno', 'Marco, alumno de 5.º', [
        'Suele creerse que una fiesta necesita música y comida.', 'Para mí, hay fiesta cuando un grupo celebra algo que le importa.', 'Lo demás es adorno.'],
      'Unos vecinos aplauden juntos al ver llegar el agua, sin música ni comida.', 'Que es una fiesta: celebran algo que les importa.', 'para Marco, hay fiesta cuando un grupo celebra algo que le importa; la música es adorno.', [
        ['comun', 'Que no es fiesta, porque no hay música ni comida.', 'eso es lo que «suele creerse», y Marco lo deja de lado.'],
        ['nada', 'No se sabe sin saber cuánto duró.', 'Marco no pide un tiempo: basta con celebrar algo que importa.'],
        ['abs', 'Que toda reunión de vecinos es una fiesta.', 'para Marco, el grupo tiene que celebrar algo que le importa.'],
        ['mun', 'Que el agua es lo que más le importa a un barrio.', 'el ensayo no lo dice.'],
      ]),
      R('texto-filosofico', 'campeon', 'El campeón', 'Charla de la entrenadora', 'la entrenadora del equipo', [
        'Se llama campeón al que gana el torneo.', 'Aquí llamaré campeón a quien mejora contra sí mismo.', 'Se puede perder la final y ser campeón.'],
      '', 'A quien se supera a sí mismo.', 'ella lo dice con «llamaré campeón a», y añade que se puede perder la final y serlo.', [
        ['comun', 'Al que gana el torneo.', 'ese es el uso común, y ella lo deja de lado.'],
        ['ejem', 'A Lucía, que bajó su tiempo en la carrera.', 'piden lo que ella entiende por la palabra, no un caso.'],
        ['abs', 'A quien nunca pierde un partido.', 'para ella, se puede perder la final y ser campeón.'],
        ['ext', 'Al que entrena con el equipo cada día.', 'la charla no habla de cuánto se entrena.'],
      ], 'S:campeón'),
      R('texto-filosofico', 'regalo', 'El regalo', 'Blog de una profesora', 'una profesora de Comunicación', [
        'Para muchos, un regalo es algo que se compra.', 'Yo entiendo por regalo lo que se da sin esperar nada a cambio.', 'Un favor también puede ser un regalo.'],
      'Un niño ayuda a su vecina a cargar el agua y no pide nada.', 'Que el niño le hizo un regalo a su vecina.', 'para ella, regalo es lo que se da sin esperar nada a cambio, y el niño no pide nada.', [
        ['comun', 'Que no es un regalo, porque no compró nada.', 'eso es lo que piensan «muchos», y ella lo deja de lado.'],
        ['no', 'No se puede saber: el blog no habla de cargar agua.', 'no hace falta: basta con su sentido de «regalo».'],
        ['ext', 'Que la vecina le debe ahora un favor al niño.', 'ella habla de dar sin esperar nada a cambio.'],
        ['mun', 'Que cargar agua es muy pesado para un niño.', 'el blog no lo dice.'],
      ]),
      R('texto-filosofico', 'justo', 'Lo justo', 'Diálogo escrito por un alumno', 'Ernesto, alumno de 5.º', [
        'Muchos dicen que es justo dar a todos lo mismo.', 'En este diálogo, justo es dar a cada uno lo que necesita.', 'A veces, lo mismo para todos no es justo.'],
      'En la posta, al niño con fiebre lo atienden antes que al que llegó por un control.', 'No se puede llamar injusto: cada uno recibe lo que necesita.', 'en su diálogo, justo es dar a cada uno lo que necesita, y el niño con fiebre necesita más.', [
        ['comun', 'Que no es justo: todos deben esperar igual.', 'eso es lo que dicen «muchos», y el diálogo lo deja de lado.'],
        ['abs', 'Que siempre hay que atender primero al más grave.', 'el diálogo juzga casos; no da una regla para siempre.'],
        ['nada', 'No se sabe sin conocer al otro niño.', 'el caso basta: uno tiene fiebre y el otro va a un control.'],
        ['mun', 'Que la fiebre en un niño es peligrosa.', 'el diálogo no lo dice.'],
      ]),
    ],
    contraejemplo: [
      R('contraejemplo', 'papa', 'La papa de Juli', 'Cartel del mercado', 'un vendedor', [
        'Toda papa que viene de Juli es harinosa.'],
      '', 'Una de Juli que salió aguada en la olla.', 'viene de Juli, que es la condición, y no es harinosa, que es lo que el cartel anuncia.', [
        ['conf', 'Una papa de Juli que sí es harinosa.', 'encaja con el cartel; no lo pone a prueba.'],
        ['otro', 'Una papa de Ayaviri que no es harinosa.', 'no viene de Juli: el cartel no habla de ella.'],
        ['inv', 'Una papa harinosa que no viene de Juli.', 'el cartel no dice que solo las de Juli sean harinosas.'],
        ['nada', 'No se puede probar nada con una sola papa de Juli.', 'basta una papa de Juli que no sea harinosa para mostrar que no vale para todas.'],
      ]),
      R('contraejemplo', 'tarde', 'La primera clase', 'Mensaje de la tutora', 'la tutora de 5.º A', [
        'Todo alumno que llega tarde pierde la primera clase.'],
      'Ana llegó tarde y, aun así, no perdió la primera clase.', 'Que Ana desmiente a la tutora.', 'Ana llegó tarde, que es la condición, y no perdió la clase: la desmiente.', [
        ['conf', 'Que confirma lo que dice la tutora.', 'Ana no perdió la clase: es lo contrario de lo que anuncia.', 'Bien que miraste el caso de Ana'],
        ['nada', 'No se sabe nada con un solo caso.', 'basta un caso que cumpla la condición y no el resultado.'],
        ['abs', 'Que ningún alumno del salón pierde clases.', 'Ana muestra que la afirmación falla, no que nadie pierda la clase.'],
        ['ext', 'Que Ana tenía permiso para llegar tarde.', 'el caso no habla de permisos.'],
      ], 'D'),
      R('contraejemplo', 'perro', 'Los perros que ladran', 'Comentario en el grupo del barrio', 'un vecino', [
        'Todo perro que ladra mucho es un perro joven.'],
      '', 'Un perro viejo que ladra mucho.', 'ladra mucho, que es la condición, y no es joven, que es lo que el vecino anuncia.', [
        ['conf', 'Un perro joven que ladra mucho.', 'encaja con el comentario; no lo pone a prueba.'],
        ['otro', 'Un perro viejo que casi no ladra.', 'no ladra mucho: el comentario no habla de él.'],
        ['inv', 'Un perro joven que casi no ladra.', 'el comentario no dice que todo perro joven ladre mucho.'],
        ['mun', 'Un perro que muerde a los que pasan.', 'morder no es lo que dice el comentario.'],
      ]),
      R('contraejemplo', 'horno', 'Las piezas del horno', 'Regla del taller de cerámica', 'el profesor del taller', [
        'Toda pieza que entra al horno sin secar se raja.'],
      'Una taza entró seca al horno y se rajó.', 'Que esa taza queda fuera de la regla.', 'la regla habla de piezas sin secar; la taza entró seca.', [
        ['otro', 'Que la desmiente, porque la taza se rajó.', 'la taza no cumple la condición: entró seca.'],
        ['conf', 'Que la confirma: las piezas se rajan.', 'la regla habla de piezas sin secar, y esta estaba seca.'],
        ['abs', 'Que cualquier pieza se raja siempre en el horno.', 'la regla habla de piezas sin secar, no de cualquiera.'],
        ['ext', 'Que el horno quemaba mucho.', 'el caso no habla del calor del horno.'],
      ], 'D'),
      R('contraejemplo', 'cerro', 'El cerro nublado', 'Dicho de la familia', 'la abuela', [
        'Cuando el cerro se nubla por la tarde, al día siguiente llueve.'],
      '', 'Una tarde nublada en el cerro seguida de un día sin lluvia.', 'cumple la condición, el cerro nublado, y no el resultado: no llovió.', [
        ['conf', 'Una tarde nublada y lluvia al día siguiente.', 'encaja con el dicho; no lo pone a prueba.'],
        ['otro', 'Una tarde despejada y un día siguiente seco.', 'el cerro no se nubló: el dicho no habla de ese día.'],
        ['inv', 'Un día de lluvia sin nubes en la tarde anterior.', 'el dicho no dice que solo llueva tras una tarde nublada.'],
        ['nada', 'No se puede probar un dicho con un solo día.', 'basta un día que cumpla la condición y no el resultado.'],
      ]),
      R('contraejemplo', 'ajedrez', 'El ajedrez', 'Folleto del club de ajedrez', 'el club de ajedrez', [
        'Todo el que juega ajedrez cada día mejora en matemática.'],
      'Iván no juega ajedrez y mejoró en matemática.', 'No se puede usar en contra: Iván no juega.', 'el folleto habla de quien juega cada día, e Iván no juega.', [
        ['otro', 'Que la desmiente, porque mejoró sin ajedrez.', 'Iván no cumple la condición: el folleto no habla de él.'],
        ['conf', 'Que la confirma, porque Iván mejoró.', 'Iván no juega: no puede confirmar lo que se dice de quien juega.'],
        ['abs', 'Que nadie necesita ajedrez para mejorar.', 'un caso no dice nada de todos.'],
        ['nada', 'No se puede decir nada sin ver sus notas.', 'el caso ya dice que mejoró; lo que importa es que no juega.'],
      ], 'D'),
    ],
  };

  const TIPOS_POR_IDEA = {
    'texto-cientifico': ['observado', 'observado-examen'],
    metodo: ['comparar', 'comparar-examen'],
    'texto-filosofico': ['sentido', 'sentido-examen'],
    contraejemplo: ['prueba', 'prueba-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel (herramientas/papel-generador.js usa las semillas «papel-1» a «papel-8»): un tipo por semilla y el lugar de la
  // correcta fijado de antemano, para que en las ocho hojas la letra se reparta.
  const PAPEL = { 'papel-1': ['observado', 2], 'papel-2': ['comparar', 0], 'papel-3': ['sentido', 3], 'papel-4': ['prueba', 1],
    'papel-5': ['observado-examen', 4], 'papel-6': ['comparar-examen', 1], 'papel-7': ['sentido-examen', 3], 'papel-8': ['prueba-examen', 2] };

  // El texto tal como se muestra: nombre, lugar, quién lo escribe, sus oraciones y el caso (si lo hay).
  const mostrar = it => `${it.nombre}. ${it.lugar}. De: ${it.de}. ${it.oraciones.join(' ')}${it.caso ? ` Caso: «${it.caso}»` : ''}`;
  const preguntaDe = it => (!it.preg ? PREGUNTA[it.idea] : it.preg.startsWith('S:') ? `¿Qué entiende el autor por «${it.preg.slice(2)}»?` : PREGUNTA[it.preg]);

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const papel = !o.idea && PAPEL[String(semilla)];
    const tipo = papel ? papel[0] : rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${m.abre || FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const cods = errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${it.id}: códigos repetidos ${cods}`);
    let alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    if (papel) { // gira la lista (las incorrectas conservan su orden) hasta dejar la correcta en su lugar
      const k = alternativas.findIndex(a => a.correcta), n = alternativas.length;
      alternativas = alternativas.map((_, i) => alternativas[(i + k - papel[1] + n) % n]).map((a, i) => ({ ...a, letra: P.LETRAS[i] }));
    }
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [preguntaDe(it)], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Textos filosóficos y científicos', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
