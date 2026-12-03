/*
 * Generador «Resumen y síntesis»: práctica de las cinco ideas de razonamiento-verbal.resumen-y-sintesis
 * (contenido/teoria/razonamiento-verbal/resumen-y-sintesis.js; propuesta en docs/etapa13/propuesta-razonamiento-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['resumen-y-sintesis']) y
 * en Node.
 *
 * Regla 1 en verbal: el código comprueba cada versión contra su texto antes de usarla, con las mismas reglas de la
 * teoría: la fiel no trae ninguna palabra absoluta («todos», «nunca», «seguro»…) que el texto no tenga, y las trampas
 * que generalizan, niegan o aseguran sí la traen; la que borra pierde la palabra clave que la fiel conserva; una lista
 * nombra tres cosas o más; en las relaciones, la fiel usa un conector de la relación del texto (causa, concesión o
 * sucesión, con los sucesos en su orden) y la trampa que cambia la relación no; en la síntesis, la fiel nombra a las dos
 * fuentes. Textos propios; ninguno copia un examen ni un manual.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   suprimir     suprimir (2) · suprimir-examen (3)       (qué resumen conserva lo esencial)
 *   alcance      alcance (2) · alcance-examen (3)         (qué resumen no cambia de cuántos habla ni con qué seguridad)
 *   parafrasis   parafrasis (2) · parafrasis-examen (3)   (qué versión dice lo mismo con otras palabras)
 *   relaciones   relacion (2) · relacion-examen (3)       (qué resumen une las ideas con su relación)
 *   sintesis     sintesis (2) · sintesis-examen (3)       (qué síntesis es fiel a las dos fuentes)
 * Nivel 2: la fiel y tres de sus cuatro trampas (elegidas al azar). Examen: la fiel y las cuatro.
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV1, RV2, RV3, RV10, RV11, RV43, RV44, RV58, RV59,
 * RV60, RV61 y, hipótesis de la unidad, RVR1 a RVR3. Dos incorrectas de un problema no comparten código.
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
  const ID = 'resumen-y-sintesis';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Datos: las mismas líneas que la teoría ----------------
  const DATOS = {
    suprimir: ['Resumen: lo esencial de un texto, dicho con menos palabras.', 'Lo esencial: lo que hace falta para saber lo mismo que dice el texto.'],
    alcance: ['Resumen fiel: dice lo mismo que el texto, sin quitar lo esencial ni agregar nada.', 'Alcance: de cuántos habla una frase y con cuánta seguridad lo dice.'],
    parafrasis: ['Paráfrasis: lo que dice un texto, contado con otras palabras.', 'Original: el texto del que sale la paráfrasis.'],
    relaciones: ['Resumen interpretativo: junta varias ideas del texto en una oración, con palabras propias.', 'Relación entre ideas: causa («por eso»), contraste («aun así», «aunque») u orden («primero», «después»).'],
    sintesis: ['Síntesis: lo que dicen dos fuentes o más, juntado en pocas palabras.', 'Fuente: la persona o el texto de donde sale lo que se dice.'],
  };
  const PREGUNTA = {
    suprimir: '¿Qué resumen conserva lo esencial?', alcance: '¿Qué resumen es fiel al texto?', parafrasis: '¿Qué versión dice lo mismo con otras palabras?',
    relaciones: '¿Qué resumen une bien las ideas?', sintesis: '¿Qué síntesis es fiel a las dos fuentes?',
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  // abre: lo que pensó bien quien la elige; la explicación sigue con «pero» y el porqué de esa trampa en ese texto.
  const FAM = {
    det: { cod: 'RV1', abre: 'Es cierto que eso está en el texto' },
    una: { cod: 'RV3', abre: 'Es cierto que esa parte está en el texto' },
    bor: { cod: 'RVR1', abre: 'Es cierto que eso dice el texto' },
    gen: { cod: 'RV11', abre: 'Bien que buscaste una frase que lo abarque' },
    amp: { cod: 'RV2', abre: 'Bien que buscaste una frase general' },
    cer: { cod: 'RVR2', abre: 'Es cierto que el texto habla de eso' },
    neg: { cod: 'RV10', abre: 'Es cierto que el texto pone un límite' },
    agr: { cod: 'RV58', abre: 'Es cierto que suena posible' },
    inv: { cod: 'RVR3', abre: 'Es cierto que nombra lo mismo que el texto' },
    rel: { cod: 'RV44', abre: 'Es cierto que las dos ideas están en el texto' },
    lis: { cod: 'RV43', abre: 'Es cierto que todo eso está en el texto' },
    acu: { cod: 'RV60', abre: 'Bien que juntaste a los dos' },
    cru: { cod: 'RV59', abre: 'Es cierto que las dos ideas aparecen' },
    des: { cod: 'RV61', abre: 'Bien que miraste en qué se diferencian' },
  };
  const RESPALDO = { RV1: 'parcial', RV3: 'parcial', RV11: 'parcial', RV10: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'nada', 'solo', 'únicamente', 'seguro', 'seguramente'];
  // Los conectores de cada relación: la fiel usa uno de la relación del texto; la trampa que cambia la relación, no.
  const CONECTOR = { causa: ['porque', 'como', 'por eso', 'así que'], concesion: ['aunque', 'pese a', 'aun así', 'sin embargo'], sucesion: [] };
  const tieneCon = (t, c) => new RegExp(`(^|[^\\p{L}])${c}($|[^\\p{L}])`, 'iu').test(t);

  // Un ítem del banco. fuentes: [[de, [oraciones]]] (dos en la síntesis). malas: [familia, versión, por qué no].
  function R(idea, id, nombre, lugar, fuentes, fiel, porque, malas, extra) {
    const ex = extra || {}, todo = fuentes.map(f => f[1].join(' ')).join(' '), tx = palabrasDe(todo);
    const absNuevas = s => ABS.filter(w => palabrasDe(s).has(w) && !tx.has(w));
    const dd = `${id}`;
    if (malas.length !== 4) falla(`${dd}: cuatro trampas`);
    [fiel, ...malas.map(m => m[1])].forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set([fiel, ...malas.map(m => m[1])]).size !== 5) falla(`${dd}: dos versiones iguales`);
    if (absNuevas(fiel).length) falla(`${dd}: la fiel trae «${absNuevas(fiel)}», que el texto no tiene`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${dd}: dos trampas de la misma familia`);
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${dd}: familia ${f}`);
      if (!/^[a-zá-úñ«]/.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}»`);
      if (['gen', 'neg', 'cer'].includes(f) && !absNuevas(t).length) falla(`${dd}: «${t}» (${f}) sin palabra absoluta nueva`);
      if (f === 'bor' && (!ex.clave || !fiel.toLowerCase().includes(ex.clave) || t.toLowerCase().includes(ex.clave))) falla(`${dd}: la que borra y su clave`);
      if (f === 'lis' && (t.match(/,| y /g) || []).length < 2) falla(`${dd}: la lista nombra menos de tres cosas`);
    }
    if (idea === 'relaciones') {
      const rel = ex.rel;
      if (!CONECTOR[rel]) falla(`${dd}: relación`);
      if (rel === 'sucesion') {
        // Los sucesos, en su orden: la fiel los nombra así; la invertida, no.
        const orden = t => ex.pasos.map(p => t.toLowerCase().indexOf(p));
        const enOrden = t => { const o = orden(t); return o.every(x => x >= 0) && o.every((x, k) => !k || x > o[k - 1]); };
        if (!enOrden(fiel)) falla(`${dd}: la fiel no cuenta los sucesos en orden`);
        for (const [f, t] of malas) if (f === 'inv' && enOrden(t)) falla(`${dd}: la invertida está en orden`);
      } else {
        if (!CONECTOR[rel].some(c => tieneCon(fiel, c))) falla(`${dd}: la fiel no usa un conector de ${rel}`);
        for (const [f, t] of malas) if (f === 'rel' && CONECTOR[rel].some(c => tieneCon(t, c))) falla(`${dd}: la que cambia la relación usa uno de ${rel}`);
      }
    }
    if (idea === 'sintesis') {
      if (fuentes.length !== 2) falla(`${dd}: dos fuentes`);
      if (!ex.voces.every(v => v.some(w => tieneCon(fiel, w)))) falla(`${dd}: la fiel no nombra a las dos fuentes`);
      for (const [f, t] of malas) if (f === 'una' && ex.voces.every(v => v.some(w => tieneCon(t, w)))) falla(`${dd}: la de una fuente nombra a las dos`);
    }
    return { idea, id, nombre, lugar, fuentes, fiel, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
  }

  // ---------------- El banco: tres textos por idea ----------------
  const BANCO = {
    suprimir: [
      R('suprimir', 'quinua', 'Venta de quinua', 'Cartel en la tienda de la cooperativa', [['la cooperativa', [
        'La cooperativa vende quinua a cinco soles el kilo.', 'Los socios pagan cuatro soles.', 'La quinua de este año salió muy blanca y grande.']]],
      'Quinua a cinco soles el kilo; los socios pagan cuatro soles.', 'dice los dos precios y quita lo de cómo salió la quinua, que es un adorno.', [
        ['bor', 'La cooperativa vende quinua a cinco soles el kilo.', 'borra el precio de los socios, que pagan cuatro.'],
        ['det', 'Este año la quinua salió blanca y de grano grande.', 'cómo salió la quinua es un adorno: no cambia cuánto se paga.'],
        ['agr', 'La cooperativa vende quinua a cinco soles; con carné de socio, a cuatro.', 'el cartel no pide ningún carné.'],
        ['una', 'Los socios de la cooperativa pagan solo cuatro soles por cada kilo de quinua.', 'deja fuera el precio para quien no es socio.'],
      ], { clave: 'socios' }),
      R('suprimir', 'piscina', 'Horario de la piscina', 'Cartel en la puerta de la piscina municipal', [['la municipalidad', [
        'La piscina abre de martes a domingo, de ocho a cuatro.', 'Los lunes se cierra para limpiarla.', 'El agua viene temperada de unas pozas cercanas.']]],
      'Abierta de ocho a cuatro; los lunes, cerrada por limpieza.', 'dice el horario y el día que cierra, sin el adorno del agua.', [
        ['bor', 'La piscina municipal abre de ocho de la mañana a cuatro de la tarde.', 'borra el lunes, el día que está cerrada.'],
        ['det', 'El agua de la piscina viene temperada de unas pozas cercanas.', 'el agua temperada es un adorno: no cambia cuándo se puede ir.'],
        ['agr', 'La piscina cobra un sol de entrada, de ocho a cuatro, salvo los lunes.', 'el cartel no dice el precio de la entrada.'],
        ['una', 'Los lunes, la piscina municipal se cierra por su limpieza.', 'deja fuera el horario de los demás días.'],
      ], { clave: 'lunes' }),
      R('suprimir', 'dibujo', 'Concurso de dibujo', 'Periódico mural del colegio', [['la profesora de Arte', [
        'El concurso de dibujo recibe trabajos hasta el 30 de mayo.', 'Quien participa presenta un solo dibujo, en hoja A4.', 'El año pasado se presentaron más de cien dibujos.']]],
      'Quien participa entrega una sola obra, tamaño A4, hasta el 30 de mayo.', 'dice el plazo, cuántos dibujos y en qué hoja, sin lo del año pasado.', [
        ['bor', 'El concurso de dibujo recibe trabajos hasta el 30 de mayo.', 'borra cuántos dibujos y en qué hoja.'],
        ['det', 'El año pasado se presentaron más de cien dibujos al concurso.', 'lo del año pasado no cambia cómo participar este año.'],
        ['agr', 'Un dibujo A4 por participante hasta el 30 de mayo; el mejor, premiado.', 'el aviso no habla de ningún premio.'],
        ['gen', 'Todos los alumnos deben presentar un dibujo en hoja A4 hasta mayo.', 'el aviso no obliga a todos: dice cómo participa quien quiera.'],
      ], { clave: 'a4' }),
    ],
    alcance: [
      R('alcance', 'maiz', 'Maíz en los valles', 'Folleto de la agencia agraria', [['la agencia agraria', [
        'En los valles de Cusco, muchas familias siembran maíz.', 'Algunas también siembran papa en las partes altas.']]],
      'Muchas familias del valle siembran maíz; algunas, también papa.', 'conserva «muchas» y «algunas»: no habla de todas ni de ninguna.', [
        ['gen', 'Todas las familias de los valles de Cusco siembran maíz y también papa.', 'el texto dice muchas familias, no todas, y solo algunas siembran papa.'],
        ['neg', 'En los valles de Cusco, ninguna familia siembra papa en las partes altas.', 'el texto dice que algunas sí siembran papa.'],
        ['cer', 'Las familias de los valles de Cusco siembran maíz, y seguro papa.', 'el texto no lo da por seguro: solo algunas siembran papa.'],
        ['amp', 'En Cusco se cultivan productos diferentes, según cada distrito.', 'eso es tan general que no dice nada de este texto.'],
      ]),
      R('alcance', 'ramis', 'El río Ramis', 'Revista escolar de ciencias', [['el club de ciencias', [
        'Después de una lluvia fuerte, el río Ramis puede desbordarse.', 'No ocurre todos los años: depende de cuánto llueva en la sierra.']]],
      'Con aguaceros, el Ramis puede salir de su cauce; no pasa cada año.', 'conserva «puede» y que depende de la lluvia: no lo da por seguro.', [
        ['cer', 'Después de cada lluvia fuerte, el río Ramis se desbordará seguro.', 'el texto dice que puede, no que pasará con seguridad.'],
        ['gen', 'El río Ramis siempre se desborda en la temporada de lluvias de cada año.', 'el texto dice que no ocurre todos los años.'],
        ['neg', 'El río Ramis nunca se desborda, aunque llueva fuerte en la sierra.', 'el texto dice que sí puede desbordarse.'],
        ['det', 'Cuánto llueve en la sierra cambia mucho de un año a otro.', 'eso es un detalle: falta lo esencial, que el río puede desbordarse.'],
      ]),
      R('alcance', 'encuesta', 'Leer en casa', 'Informe del municipio escolar', [['el municipio escolar', [
        'Según la encuesta, siete de cada diez alumnos leen en casa.', 'Pocos van a la biblioteca del colegio en las tardes.']]],
      'La mayoría lee en casa, pero a la biblioteca, en las tardes, van pocos.', 'conserva siete de cada diez como mayoría, y «pocos»: no los cambia por todos ni por ninguno.', [
        ['gen', 'Todos los alumnos leen en casa, según la encuesta del municipio.', 'el texto dice siete de cada diez, no todos.'],
        ['neg', 'Ningún alumno del colegio va a la biblioteca en las tardes.', 'el texto dice pocos, no ninguno.'],
        ['agr', 'Siete de cada diez leen en casa porque la biblioteca cierra a las tres.', 'el texto no dice por qué, ni a qué hora cierra la biblioteca.'],
        ['amp', 'El municipio escolar hizo una encuesta sobre los alumnos.', 'eso no dice qué encontró la encuesta.'],
      ]),
    ],
    parafrasis: [
      R('parafrasis', 'voley', 'La final de vóley', 'Noticia del periódico mural', [['el periódico mural', [
        'El equipo de vóley de Ayaviri venció al de Lampa en la final provincial.']]],
      'Lampa perdió la final provincial de vóley ante el club de Ayaviri.', 'dice lo mismo, quién ganó y quién perdió, con otras palabras.', [
        ['inv', 'Ayaviri perdió la final provincial de vóley ante el club de Lampa.', 'da vuelta quién ganó: ganó Ayaviri.'],
        ['agr', 'Ayaviri venció en la final provincial de vóley y viajará.', 'la noticia no dice nada de un viaje.'],
        ['gen', 'El equipo de Ayaviri siempre gana la final provincial de vóley.', 'la noticia habla de una final, no de todas.'],
        ['una', 'Hubo una final provincial de vóley entre Ayaviri y Lampa.', 'no dice quién ganó.'],
      ]),
      R('parafrasis', 'vacuna', 'Vacunación', 'Aviso del centro de salud', [['el centro de salud', [
        'Primero se vacunará a los mayores de sesenta años, y después a los niños.']]],
      'Los niños se vacunan luego de los mayores de sesenta años.', 'dice el mismo orden con otras palabras: los niños, después.', [
        ['inv', 'Los niños se vacunarán primero, y luego los mayores de sesenta años.', 'cambia el orden: los mayores van primero.'],
        ['una', 'El centro de salud vacunará a los mayores de sesenta años de edad.', 'deja fuera a los niños.'],
        ['agr', 'Se vacunará a los mayores de sesenta, después a los niños, y será gratis.', 'el aviso no dice si es gratis.'],
        ['neg', 'Los niños no tendrán ninguna vacuna en el centro de salud.', 'el aviso dice que los niños sí se vacunan, después.'],
      ]),
      R('parafrasis', 'calculadora', 'La calculadora', 'Mensaje de la tutora en el grupo del aula', [['la tutora', [
        'Rosa le prestó su calculadora a Pedro para el examen.']]],
      'Pedro usó en el examen la calculadora que Rosa le prestó.', 'dice lo mismo, quién presta a quién, con otras palabras.', [
        ['inv', 'Pedro le prestó su calculadora a Rosa para el examen de hoy.', 'da vuelta quién presta: la presta Rosa.'],
        ['agr', 'Rosa le prestó su calculadora a Pedro, y él la extravió.', 'el mensaje no dice que la perdiera.'],
        ['una', 'Rosa tiene una calculadora que lleva a los exámenes.', 'no dice a quién se la prestó.'],
        ['gen', 'Rosa siempre le presta su calculadora a Pedro en los exámenes.', 'el mensaje habla de un examen, no de todos.'],
      ]),
    ],
    relaciones: [
      R('relaciones', 'habas', 'Heladas en Lampa', 'Nota del periódico mural', [['el periódico mural', [
        'En junio hubo fuertes heladas en Lampa.', 'Por eso, se perdió buena parte de la cosecha de habas.']]],
      'Hubo fuertes heladas en junio, así que Lampa perdió buena parte de sus habas.', 'une las dos ideas como causa y efecto, igual que «por eso».', [
        ['rel', 'Hubo fuertes heladas en junio, aun así Lampa perdió buena parte de sus habas.', 'une con «aun así», y las heladas no estorban la pérdida: la causan.'],
        ['inv', 'Lampa perdió buena parte de sus habas, y por eso hubo heladas este junio.', 'da vuelta la causa: las heladas causaron la pérdida.'],
        ['lis', 'Se habla de junio, de las heladas, de Lampa y de las habas.', 'nombra todo, pero no dice cómo se une.'],
        ['una', 'En junio hubo fuertes heladas en la provincia de Lampa.', 'deja fuera lo que pasó con las habas.'],
      ], { rel: 'causa' }),
      R('relaciones', 'feria', 'La feria del pueblo', 'Nota del periódico mural', [['el periódico mural', [
        'La feria tuvo poca publicidad.', 'Aun así, llegaron más de mil visitantes.']]],
      'Pese a la poca publicidad, a la feria llegaron más de mil visitantes.', 'une las ideas como «aun así»: llegaron aunque la publicidad no ayudó.', [
        ['rel', 'Como la feria tuvo poca publicidad, llegaron más de mil visitantes.', 'une con «como», y la poca publicidad no atrajo a nadie: llegaron igual.'],
        ['lis', 'Se habla de la feria, de la publicidad y de mil visitantes.', 'nombra todo, pero no dice cómo se une.'],
        ['agr', 'Con poca publicidad, llegaron a la feria mil visitantes del Cusco y de Puno.', 'la nota no dice de dónde vinieron.'],
        ['una', 'Más de mil visitantes llegaron a la feria del pueblo este año.', 'deja fuera lo de la publicidad.'],
      ], { rel: 'concesion' }),
      R('relaciones', 'huerto', 'La quinua del huerto', 'Nota del periódico mural', [['el periódico mural', [
        'Primero, los alumnos limpiaron el terreno.', 'Después sembraron las semillas de quinua.', 'En mayo cosecharon.']]],
      'Limpiaron la chacra, sembraron quinua y en mayo hubo cosecha.', 'cuenta los tres pasos en el orden en que pasaron.', [
        ['inv', 'Sembraron quinua, limpiaron la chacra y en mayo hubo cosecha.', 'cambia el orden: primero limpiaron el terreno.'],
        ['rel', 'Cosecharon en mayo porque sembraron la quinua en un terreno bien limpio.', 'la nota cuenta pasos en orden; no dice que uno cause el otro.'],
        ['lis', 'Se habla de un terreno, de semillas, de quinua y del mes de mayo.', 'nombra todo, pero no dice cómo se une.'],
        ['una', 'En mayo, los alumnos cosecharon la quinua del huerto del colegio.', 'deja fuera cómo prepararon el terreno y sembraron.'],
      ], { rel: 'sucesion', pasos: ['limpi', 'sembr', 'cosech'] }),
    ],
    sintesis: [
      R('sintesis', 'radio', 'Taller de radio', 'Periódico mural del colegio', [
        ['la directora', ['Propongo un taller de radio los viernes.', 'Así los alumnos aprenden a hablar en público.']],
        ['el delegado', ['Queremos un taller de radio.', 'Sería una forma de que el colegio se entere de sus noticias.']]],
      'Ambos quieren radio: ella, por hablar en público; él, por noticias.', 'junta a los dos, con lo que quiere cada uno y su razón.', [
        ['des', 'La directora y el delegado discrepan sobre el taller de radio.', 'los dos quieren el taller; solo dan razones distintas.'],
        ['cru', 'Ambos quieren radio: ella, por noticias; él, por hablar en público.', 'cambia quién dice cuál: la directora habla de hablar en público.'],
        ['una', 'Un taller de radio ayuda a los alumnos a hablar en público.', 'deja fuera al delegado.'],
        ['agr', 'La directora y el delegado quieren taller de radio, y lo pagará el colegio.', 'ninguno dice quién lo paga.'],
      ], { voces: [['ella', 'directora'], ['él', 'delegado']] }),
      R('sintesis', 'buzo', 'Buzo o uniforme', 'Periódico mural del colegio', [
        ['una madre de familia', ['El buzo es más abrigador que la falda en invierno.']],
        ['la directora', ['El uniforme de gala ayuda a que el colegio se vea ordenado.']]],
      'Madre: buzo, por el frío; directora: uniforme, por orden.', 'junta a las dos sin borrar que piensan distinto.', [
        ['acu', 'La madre y la directora quieren que se use el buzo durante el invierno.', 'la directora no habla del buzo: defiende el uniforme.'],
        ['cru', 'Madre: uniforme, por orden; directora: buzo, por el frío.', 'cambia quién dice cuál: la madre habla del buzo.'],
        ['una', 'Según la madre, el buzo abriga más que la falda en el invierno.', 'deja fuera a la directora.'],
        ['agr', 'La madre y la directora acordaron: buzo los lunes, uniforme los demás días.', 'ninguna habla de un acuerdo ni de los lunes.'],
      ], { voces: [['madre'], ['directora']] }),
      R('sintesis', 'cesped', 'La cancha nueva', 'Radio de la comunidad', [
        ['el alcalde', ['La cancha nueva tendrá césped sintético.', 'Durará más años que el pasto natural.']],
        ['un entrenador', ['Me parece bien el césped sintético.', 'Los chicos podrán jugar aunque llueva.']]],
      'El alcalde: césped sintético, durará más; el entrenador: podrán jugar aunque llueva.', 'junta a los dos, con la razón de cada uno.', [
        ['des', 'El alcalde y el entrenador discrepan sobre el césped de la cancha nueva.', 'los dos apoyan el césped; solo dan razones distintas.'],
        ['cru', 'El alcalde: podrán jugar aunque llueva; el entrenador: césped sintético, durará más.', 'cambia quién dice cuál: el alcalde habla de lo que dura.'],
        ['una', 'El césped sintético dura más años que el pasto natural.', 'deja fuera al entrenador.'],
        ['agr', 'Ambos apoyan el césped sintético, pero la cancha se abrirá en julio.', 'ninguno dice cuándo se abre la cancha.'],
      ], { voces: [['alcalde'], ['entrenador']] }),
    ],
  };

  const TIPOS_POR_IDEA = {
    suprimir: ['suprimir', 'suprimir-examen'],
    alcance: ['alcance', 'alcance-examen'],
    parafrasis: ['parafrasis', 'parafrasis-examen'],
    relaciones: ['relacion', 'relacion-examen'],
    sintesis: ['sintesis', 'sintesis-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  const PAPEL = { 'papel-1': 'suprimir', 'papel-2': 'alcance', 'papel-3': 'parafrasis', 'papel-4': 'relacion', 'papel-5': 'sintesis',
    'papel-6': 'alcance-examen', 'papel-7': 'relacion-examen', 'papel-8': 'sintesis-examen' };

  // El texto tal como se muestra: con una fuente, sus oraciones; con dos, quién dice qué.
  const mostrar = it => (it.fuentes.length === 1
    ? `${it.nombre}. ${it.lugar}. De: ${it.fuentes[0][0]}. ${it.fuentes[0][1].join(' ')}`
    : `${it.nombre}. ${it.lugar}. ${it.fuentes.map(([de, o]) => `Dice ${de}: «${o.join(' ')}»`).join(' ')}`);

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const tipo = (!o.idea && PAPEL[String(semilla)]) || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const cods = errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${it.id}: códigos repetidos ${cods}`);
    const alternativas = P.armarTexto({ correcta: { clave: 'fiel', texto: it.fiel }, errores, rng });
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [PREGUNTA[idea]], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'fiel', texto: it.fiel, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Resumen y síntesis', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
