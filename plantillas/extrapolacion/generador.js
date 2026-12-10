/*
 * Generador «Extrapolación»: práctica de las cuatro ideas de razonamiento-verbal.extrapolacion
 * (contenido/teoria/razonamiento-verbal/extrapolacion.js; propuesta en docs/etapa16/propuesta-razonamiento-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['extrapolacion']) y en Node.
 *
 * Regla 1 en verbal: el código comprueba cada lectura contra su texto antes de usarla, con las mismas reglas de la
 * teoría: la respuesta no trae ninguna palabra absoluta («todos», «nunca», «seguro»…) que el texto y su caso no tengan;
 * las trampas que generalizan o dan por seguro sí la traen; la que copia repite el texto; la que no se atreve dice
 * «nada», «no se sabe» o «no se puede»; dos trampas de un problema no son de la misma familia ni del mismo código.
 * Textos propios; ninguno copia un examen ni un manual, ni repite un texto de la teoría.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   caso-nuevo          llevar (2) · llevar-examen (3)        (qué se puede decir de un caso del que el texto no habla)
 *   condicional         condicion (2) · condicion-examen (3)  (qué deja decir una regla con «si» o «solo si»)
 *   mundos-posibles     cambio (2) · cambio-examen (3)        (qué queda en pie al imaginar un cambio)
 *   criterio-del-autor  autor (2) · autor-examen (3)          (qué diría quien escribe de un caso nuevo)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV7, RV8, RV9, RV11, RV12, RV33, RV34, RV36, RV63,
 * RVR2, RVR3, RVD3, RVK3, RVS3 y los de esta unidad, RVX1, RVX2 y RVX3. Dos incorrectas de un problema no comparten código.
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
  const ID = 'extrapolacion';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Datos, rótulo del caso y pregunta: los mismos de la teoría ----------------
  const DATOS = {
    'caso-nuevo': ['Extrapolar: llevar lo que dice un texto a un caso del que no habla.', 'Caso nuevo: el lugar, el momento o el grupo al que se lleva.', 'Condición: lo que tiene que cumplirse para que algo pase.'],
    condicional: ['Condicional: oración que une una condición y un resultado con «si».', 'Requisito: condición que hace falta para el resultado; se anuncia con «solo si».'],
    'mundos-posibles': ['Mundo posible: situación imaginada en la que cambia una cosa del texto.', 'Una oración depende de otra cuando el texto la explica con ella: «por eso», «gracias a», «desde que».'],
    'criterio-del-autor': ['Principio: la razón general con la que alguien decide qué apoya y qué rechaza.', 'Propuesta extrema: la que va más lejos de lo que el texto pide.'],
  };
  const ETQ = { 'caso-nuevo': 'Caso nuevo', condicional: 'Caso', 'mundos-posibles': 'Cambio', 'criterio-del-autor': 'Caso nuevo' };
  const PREGUNTA = {
    'caso-nuevo': '¿Qué se puede decir del caso nuevo, según el texto?', condicional: '¿Qué se puede decir en ese caso, según el texto?',
    'mundos-posibles': 'Con ese cambio, ¿qué se puede decir?', 'criterio-del-autor': '¿Qué diría quien escribe, según su texto?',
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  // abre: lo que pensó bien quien la elige; la explicación sigue con «pero» y el porqué de esa trampa en ese texto.
  const FAM = {
    falta: { cod: 'RVX1', abre: 'Es cierto que el caso se parece al del texto' },
    neg: { cod: 'RVX2', abre: 'Es cierto que esa condición o esa causa ya no está' },
    mas: { cod: 'RVX3', abre: 'Es cierto que algo cambia' },
    inv: { cod: 'RVR3', abre: 'Es cierto que usa la regla del texto' },
    cer: { cod: 'RVR2', abre: 'Bien que seguiste hacia dónde apunta el texto' },
    abs: { cod: 'RV11', abre: 'Bien que partiste de lo que dice el texto' },
    con: { cod: 'RV63', abre: 'Es cierto que eso pasa en el texto' },
    choca: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el texto' },
    lit: { cod: 'RV12', abre: 'Es cierto que eso dice el texto' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría pasar' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso puede pasar en la vida' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste agregar nada al texto' },
    no: { cod: 'RV36', abre: 'Es cierto que el texto no nombra ese caso' },
    basta: { cod: 'RVD3', abre: 'Es cierto que ese requisito se cumple' },
    aut: { cod: 'RV33', abre: 'Bien que leíste lo que el texto menciona' },
    tema: { cod: 'RVK3', abre: 'Es cierto que habla del mismo tema' },
    baja: { cod: 'RVS3', abre: 'Bien que seguiste la dirección del texto' },
  };
  const RESPALDO = { RV8: 'parcial', RV9: 'parcial', RV11: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'solo', 'únicamente', 'seguro', 'seguridad', 'certeza', 'duda', 'único', 'única'];
  const VACIAS = new Set('que el la los las un una unos unas de del a al en y o se su sus con por para es no lo le como'.split(' '));

  // Un ítem del banco. caso: el caso nuevo o el cambio. malas: [familia, lectura, por qué no sale del texto].
  function R(idea, id, nombre, lugar, de, oraciones, caso, bien, porque, malas) {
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
      if (['abs', 'cer'].includes(f) && !absNuevas(t).length) falla(`${id}: «${t}» (${f}) sin palabra absoluta nueva`);
      if (f === 'lit') { const w = [...palabrasDe(t)].filter(x => !VACIAS.has(x)); if (w.filter(x => tx.has(x)).length < 0.7 * w.length) falla(`${id}: «${t}» (lit) no repite el texto`); }
      if (f === 'nada' && !/nada|no se sabe|no se puede/i.test(t)) falla(`${id}: «${t}» (nada) sin «nada», «no se sabe» ni «no se puede»`);
    }
    if (!/\.$/.test(porque)) falla(`${id}: el porqué de la respuesta`);
    return { idea, id, nombre, lugar, de, oraciones, caso, bien, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
  }

  // ---------------- El banco: seis textos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    'caso-nuevo': [
      R('caso-nuevo', 'charqui', 'El charqui', 'Folleto de la feria de Santa Rosa', 'los productores', [
        'El charqui se seca en la puna, con sol fuerte y viento frío.', 'La carne se extiende varios días al aire libre.'],
      'Un puerto de la costa con viento, neblina y casi nada de sol.', 'En ese puerto, la carne no quedaría igual de seca.', 'en el puerto hay viento, y falta el sol fuerte que pide el folleto.', [
        ['falta', 'Se secará igual, porque en el puerto también hay viento.', 'el viento es una de las condiciones; falta el sol fuerte.'],
        ['lit', 'El charqui se seca con sol fuerte y viento frío.', 'eso dice el folleto de la puna; la pregunta es por el puerto.'],
        ['ext', 'En la costa, el charqui quizá no saldría tan salado.', 'el folleto no habla del sabor.'],
        ['abs', 'Ninguna carne se puede secar cerca de la costa.', 'el folleto habla de sus condiciones, no de todo lugar junto al mar.'],
      ]),
      R('caso-nuevo', 'domicilio', 'Libros a domicilio', 'Puerta de la biblioteca de Lampa', 'la biblioteca', [
        'La biblioteca presta libros a domicilio a los vecinos del distrito.', 'Hay que mostrar un recibo de luz con la dirección.'],
      'Doña Irma vive en el distrito; no se dice si tiene el recibo.', 'Depende de si muestra su recibo de luz.', 'doña Irma cumple una condición, vivir en el distrito; del recibo, el caso no dice nada.', [
        ['falta', 'Le prestan libros, porque vive en el distrito.', 'vivir en el distrito es una condición; falta el recibo.'],
        ['no', 'No le prestan, porque el aviso no la nombra.', 'el aviso no tiene que nombrarla: basta con que cumpla lo que pide.'],
        ['ext', 'Quizá le presten cinco libros.', 'el aviso no dice cuántos libros se prestan.'],
        ['cer', 'Seguro le niegan el préstamo de libros a domicilio.', 'el caso no dice que le falte el recibo: no se sabe.'],
      ]),
      R('caso-nuevo', 'lancha', 'Visitantes de la isla', 'Mural del muelle de la isla', 'la asociación de lancheros', [
        'Desde que hay lancha diaria, cada año llegan más visitantes a la isla.', 'La lancha seguirá saliendo cada día.'],
      'El año que viene, con la misma lancha diaria.', 'Probablemente lleguen más visitantes que en este año.', 'la subida de cada año, con la lancha que sigue igual, apoya que suba otra vez.', [
        ['cer', 'Seguro llegará el doble de visitantes.', 'la subida apoya lo probable; el doble no sale del mural.'],
        ['nada', 'No se puede decir nada de eso.', 'varios años de subida, con la misma lancha, sí permiten una conclusión probable.'],
        ['choca', 'Llegarán menos turistas que en este año.', 'la cuenta viene subiendo, y la lancha sigue igual.'],
        ['mun', 'Los visitantes prefieren el pescado frito.', 'el mural no dice qué les gusta.'],
      ]),
      R('caso-nuevo', 'quinua', 'Quinua para suelo arenoso', 'Bolsa de semillas de la cooperativa', 'la cooperativa', [
        'Esta quinua crece bien en suelos arenosos.', 'Necesita lluvia en enero y en febrero.'],
      'Una chacra arenosa de Acora, con lluvias en enero y en febrero.', 'Allí, esa quinua crecería bien.', 'la chacra de Acora cumple las dos condiciones: suelo arenoso y lluvia en enero y en febrero.', [
        ['no', 'No crecerá: la bolsa no habla de Acora.', 'la bolsa no tiene que nombrar el lugar: basta con que cumpla sus condiciones.'],
        ['nada', 'No se sabe nada de cómo crecerá allí.', 'la chacra cumple las dos condiciones que pide la bolsa.'],
        ['ext', 'Allí la quinua saldría más dulce.', 'la bolsa no habla del sabor.'],
        ['abs', 'Toda planta crece bien en suelos arenosos.', 'la bolsa habla de esta quinua, no de todas las plantas.'],
      ]),
      R('caso-nuevo', 'bus', 'El bus escolar', 'Mural de la entrada del colegio', 'la dirección', [
        'El bus escolar recoge a los alumnos que viven junto a la carretera.', 'Pasa a las seis y media.'],
      'Un alumno nuevo vive en la quebrada, a una hora de la carretera.', 'Ese alumno quedaría fuera del recorrido del bus.', 'el bus recoge a quienes viven junto a la carretera, y él vive a una hora de ella.', [
        ['falta', 'Lo recogerá, porque también es alumno del colegio.', 'ser alumno no basta: el bus pide vivir junto a la carretera.'],
        ['lit', 'El bus recoge a los alumnos a las seis y media.', 'eso dice el mural de los que viven junto a la carretera; la pregunta es por el alumno nuevo.'],
        ['abs', 'Todos los alumnos del colegio viajan en el bus.', 'el mural habla de los que viven junto a la carretera.'],
        ['ext', 'El alumno nuevo comprará una bicicleta.', 'el mural no habla de bicicletas.'],
      ]),
      R('caso-nuevo', 'alpaca', 'Vacuna de las crías', 'Folleto de la posta veterinaria de Macusani', 'el veterinario', [
        'La vacuna protege a las crías de alpaca si se pone antes del primer mes.', 'Se pone una vez.'],
      'Una cría de alpaca de tres semanas, que aún no tiene la vacuna.', 'Esa cría todavía puede recibir la vacuna.', 'tres semanas es menos de un mes: la cría cumple la condición del folleto.', [
        ['choca', 'A las tres semanas ya es tarde para vacunarla.', 'tres semanas es menos de un mes.'],
        ['mun', 'Las alpacas de Macusani dan buena fibra.', 'el folleto no habla de la fibra.'],
        ['cer', 'Con la vacuna, seguro esa cría nunca se enfermará.', 'el folleto dice que la vacuna protege; no promete que nunca se enferme.'],
        ['abs', 'Toda alpaca, de cualquier edad, se puede vacunar.', 'el folleto pone una condición: antes del primer mes.'],
      ]),
    ],
    condicional: [
      R('condicional', 'asamblea', 'Hora de la asamblea', 'Mural de la casa comunal', 'la directiva', [
        'Si asiste más de la mitad de los socios, la asamblea empieza a las seis.', 'Si no, se espera hasta las siete.'],
      'A las seis hay treinta de los cuarenta socios.', 'No hay que esperar: empieza a las seis.', 'treinta es más de la mitad de cuarenta: la condición se cumple.', [
        ['nada', 'No se sabe a qué hora empieza la asamblea.', 'treinta es más de la mitad de cuarenta: la condición se cumple.'],
        ['choca', 'Se espera a los demás hasta las siete.', 'se espera cuando no llega más de la mitad, y llegaron treinta de cuarenta.'],
        ['ext', 'Esa noche, la asamblea durará dos horas.', 'el mural no dice cuánto dura.'],
        ['abs', 'La asamblea siempre empieza a las seis.', 'cuando no llega más de la mitad, se espera hasta las siete.'],
      ]),
      R('condicional', 'tuberia', 'Agua de la cuadra', 'Mural de la junta de agua', 'la junta de agua', [
        'Si se rompe una tubería, la junta cierra el agua de la cuadra.', 'También la cierra para limpiar el tanque.'],
      'Hoy la cuadra amaneció sin agua.', 'No se sabe si es una tubería rota o la limpieza del tanque.', 'el mural da dos motivos para cerrar el agua, y el caso no dice cuál es.', [
        ['inv', 'Hoy se rompió una tubería de la cuadra.', 'el agua también se cierra para limpiar el tanque: no hay una sola causa.'],
        ['cer', 'Seguro están limpiando el tanque de la cuadra.', 'el caso no dice cuál de los dos motivos es.'],
        ['ext', 'El agua volverá a la cuadra al mediodía.', 'el mural no da horas.'],
        ['choca', 'Hoy la junta no ha cerrado el agua.', 'el caso dice que la cuadra amaneció sin agua.'],
      ]),
      R('condicional', 'final', 'Final de oratoria', 'Mural del patio', 'el profesor de Comunicación', [
        'Un alumno pasa a la final solo si ganó en su aula.', 'La final es el viernes, en el patio.'],
      'Tomás perdió en su aula.', 'Tomás queda fuera de la final.', '«solo si» hace de ganar en el aula un requisito: sin eso, no pasa.', [
        ['nada', 'No se sabe si Tomás pasa a la final.', '«solo si» pone un requisito, y Tomás no lo cumple.'],
        ['ext', 'Tomás no competirá en el concurso del próximo año.', 'el mural no habla del próximo año.'],
        ['choca', 'Tomás pasa a la final del viernes.', 'a la final pasa solo quien ganó en su aula.'],
        ['abs', 'Tomás nunca llegará a una final de oratoria.', 'el mural habla de este concurso, no de todos los que vengan.'],
      ]),
      R('condicional', 'riego', 'Turno de riego', 'Mural de la comisión de regantes', 'la comisión de regantes', [
        'Si el canal trae agua, el turno de riego empieza a las cinco.', 'Cada familia riega una hora.'],
      'Hoy el canal trae agua.', 'Hoy las familias riegan desde las cinco.', 'el caso cumple la condición: el canal trae agua.', [
        ['nada', 'No se sabe a qué hora empieza hoy el riego.', 'el caso cumple la condición del mural: el canal trae agua.'],
        ['choca', 'Hoy no hay turno de riego.', 'con agua en el canal, el turno empieza a las cinco.'],
        ['ext', 'Hoy cada familia riega dos horas.', 'el mural dice una hora por familia, y no habla de cambios.'],
        ['abs', 'El riego siempre empieza a las cinco, haya o no agua.', 'el mural pone una condición: que el canal traiga agua.'],
      ]),
      R('condicional', 'sala', 'Sala de cómputo', 'Puerta de la sala de cómputo', 'la dirección', [
        'La sala de cómputo se presta solo si hay un profesor presente.', 'Cada aula la usa una hora.'],
      'Ayer prestaron la sala a 3.º B.', 'Ayer había un profesor presente en la sala.', '«solo si» pone un requisito: si la prestaron, el requisito se cumplía.', [
        ['nada', 'No se sabe si había un profesor en la sala.', 'sin profesor, la sala no se presta, y ayer se prestó.'],
        ['inv', 'Basta un profesor para que cualquiera use la sala.', 'el profesor es un requisito; la puerta no dice que alcance.'],
        ['ext', 'En la sala de cómputo hay veinte computadoras.', 'la puerta no dice cuántas hay.'],
        ['choca', 'Ayer, 3.º B usó la sala sin profesor.', 'la sala se presta solo con un profesor presente.'],
      ]),
      R('condicional', 'leche', 'Leche fresca', 'Cartel de la planta lechera', 'la planta lechera', [
        'Si la leche está fresca, no se corta al hervirla.', 'Guárdela en un lugar fresco.'],
      'Esta leche se cortó al hervirla.', 'Esta leche ya estaba pasada al hervirla.', 'la leche fresca no se corta al hervirla; esta se cortó, así que no estaba fresca.', [
        ['nada', 'No se puede saber cómo estaba la leche.', 'la leche fresca no se corta al hervirla, y esta se cortó.'],
        ['choca', 'Esta leche estaba fresca al hervirla.', 'la leche fresca no se corta, y esta se cortó.'],
        ['mun', 'A veces la leche se corta por una olla sucia.', 'eso no está en el cartel: se responde con lo que el cartel da.'],
        ['abs', 'Toda leche se corta al hervirla.', 'el cartel dice que la fresca no se corta.'],
      ]),
    ],
    'mundos-posibles': [
      R('mundos-posibles', 'bebedero', 'El bebedero', 'Mural del municipio escolar', 'el municipio escolar', [
        'Antes, los alumnos compraban agua en botella.', 'Desde que el colegio tiene bebedero, ya no la compran.', 'El quiosco sigue vendiendo fruta.'],
      'El colegio no puso el bebedero.', 'Sin el bebedero seguirían comprando agua en botella.', 'dejaron de comprarla por el bebedero; sin él, queda lo de antes.', [
        ['con', 'Igual habrían dejado de comprar agua en botella.', 'la dejaron de comprar desde que hay bebedero.'],
        ['mas', 'El quiosco dejaría de vender fruta.', 'la fruta del quiosco no depende del bebedero.'],
        ['ext', 'Quizá llevarían agua hervida desde su casa.', 'el mural no dice eso.'],
        ['abs', 'Nadie tomaría agua en el colegio.', 'antes del bebedero tomaban agua de botella.'],
      ]),
      R('mundos-posibles', 'hotel', 'El hotel lleno', 'Cuaderno de la dueña del hotel', 'doña Marta', [
        'Este mes hubo feria en el pueblo.', 'También llegó un congreso de profesores.', 'Por las dos cosas, el hotel se llenó.'],
      'Este mes no hubo feria.', 'Igual pudo llenarse por el congreso.', 'el cambio quita una de las dos razones; queda el congreso.', [
        ['neg', 'El hotel no se habría llenado este mes.', 'queda la otra razón: el congreso de profesores.'],
        ['mas', 'Tampoco habría llegado el congreso de profesores.', 'el congreso no depende de la feria.'],
        ['cer', 'Sin duda, el hotel se habría llenado igual este mes.', 'con una razón menos, el cuaderno tampoco permite darlo por seguro.'],
        ['ext', 'El hotel quizá habría bajado sus precios ese mes.', 'el cuaderno no habla de precios.'],
      ]),
      R('mundos-posibles', 'gas', 'Sin gas', 'Grupo de la familia Ccama', 'la mamá', [
        'En marzo, la lluvia tapó la carretera y el camión de gas no subió.', 'Por eso cocinamos con leña esa semana.', 'El pan lo compramos en la tienda, como cada mes.'],
      'La carretera no se tapó.', 'El pan seguiría viniendo de la tienda.', 'el pan se compra en la tienda «como cada mes»: no depende de la carretera.', [
        ['mas', 'El pan lo habrían hecho en la casa.', 'el pan se compra en la tienda cada mes: el cambio no lo toca.'],
        ['con', 'Igual habrían cocinado con leña esa semana.', 'cocinaron con leña porque el gas no subió; sin carretera tapada, esa razón no está.'],
        ['ext', 'El balón de gas habría costado menos.', 'el mensaje no habla de precios.'],
        ['nada', 'No se sabe nada de esa semana.', 'se sabe lo que no depende de la carretera: el pan de la tienda.'],
      ]),
      R('mundos-posibles', 'tejedoras', 'Las tejedoras', 'Mural de la asociación de tejedoras', 'la asociación de tejedoras', [
        'Desde que hay combi a la ciudad, las tejedoras venden en el mercado de Puno.', 'Antes vendían solo en su comunidad.', 'Tejen con lana de sus alpacas.'],
      'La combi deja de pasar.', 'Probablemente venderían otra vez en su comunidad.', 'venden en Puno desde que hay combi; sin ella, lo probable es volver a lo de antes.', [
        ['con', 'Igual seguirían vendiendo en Puno cada semana.', 'venden en Puno desde que hay combi.'],
        ['mas', 'Ya no tejerían con lana de sus alpacas.', 'la lana de sus alpacas no depende de la combi.'],
        ['abs', 'Nunca más venderían una chompa.', 'antes de la combi vendían en su comunidad.'],
        ['ext', 'Quizá empezarían a vender sus tejidos por internet.', 'el mural no habla de internet.'],
      ]),
      R('mundos-posibles', 'dental', 'El consultorio dental', 'Mural de la posta', 'la posta', [
        'En marzo, la posta abrió un consultorio dental.', 'Desde entonces, los niños se atienden los dientes aquí.', 'Las vacunas se ponen los jueves, como siempre.'],
      'La posta no abrió el consultorio dental.', 'Los jueves se seguiría vacunando en la posta.', 'las vacunas van los jueves «como siempre»: no dependen del consultorio.', [
        ['mas', 'Las vacunas dejarían de ponerse los jueves.', 'las vacunas no dependen del consultorio dental.'],
        ['con', 'Igual se atenderían los dientes en la posta.', 'se atienden los dientes en la posta desde que hay consultorio.'],
        ['lit', 'Los niños se atienden los dientes en la posta.', 'eso dice el mural con el consultorio abierto; el cambio lo quita.'],
        ['nada', 'No se sabe nada de lo que pasaría en la posta.', 'se sabe lo que no depende del consultorio: las vacunas.'],
      ]),
      R('mundos-posibles', 'techo', 'El patio sin techo', 'Periódico mural del colegio', 'el municipio escolar', [
        'El patio del colegio no tiene techo.', 'Por eso, cuando llueve, la formación se hace en las aulas.', 'Los lunes se canta el himno.'],
      'El colegio techa el patio.', 'Con lluvia, la formación ya podría ser en el patio.', 'la formación va a las aulas porque el patio no tiene techo; con techo, esa razón no está.', [
        ['con', 'Con lluvia, la formación seguiría haciéndose en las aulas.', 'va a las aulas porque el patio no tiene techo.'],
        ['mas', 'Los lunes quizá ya no se cantaría el himno.', 'el himno de los lunes no depende del techo.'],
        ['cer', 'Seguro nunca más se formaría en las aulas.', 'el techo quita la razón de la lluvia; el mural no permite darlo por seguro.'],
        ['ext', 'Quizá el patio se usaría para una feria.', 'el mural no habla de ferias.'],
      ]),
    ],
    'criterio-del-autor': [
      R('criterio-del-autor', 'canastas', 'Pan en canasta', 'Cartel de la panadería', 'el panadero', [
        'La bolsa de un solo uso termina en el lago.', 'Lo que se usa muchas veces no se bota.', 'Por eso reparto el pan en canastas.'],
      'El panadero empieza a vender jugos.', 'Que los sirva en vasos que se devuelven.', 'es su misma razón: lo que se usa muchas veces no se bota.', [
        ['abs', 'Que nunca venda los jugos en la panadería.', 'él no deja de vender: evita lo que se bota.'],
        ['choca', 'Que los sirva en vasos de un solo uso.', 'para él, lo de un solo uso termina en el lago.'],
        ['tema', 'Que venda los jugos más baratos.', 'su razón es no botar, no el precio.'],
        ['ext', 'Que venda los jugos con una canasta de regalo.', 'el cartel no ofrece regalos.'],
      ]),
      R('criterio-del-autor', 'quechua', 'El quechua', 'Periódico mural del colegio', 'una alumna de 5.º', [
        'Algunos dicen que el quechua ya no sirve.', 'Yo lo hablo con mi abuela, y así conozco sus historias.', 'Por eso quiero que se enseñe en el colegio.'],
      'Proponen un taller de aimara para quienes tienen abuelos que lo hablan.', 'Que lo apoya: los abuelos guardan historias.', 'su razón para el quechua vale igual: la lengua de los abuelos deja conocer sus historias.', [
        ['aut', 'Que no lo apoya: el quechua ya no sirve.', 'eso lo dicen «algunos»; ella lo cita y responde.'],
        ['abs', 'Que el taller debería ser para todos.', 'ella pide que la lengua se enseñe, no que se obligue a cada alumno.'],
        ['tema', 'Que el taller debería ser de inglés.', 'su razón es hablar con los abuelos, no aprender cualquier idioma.'],
        ['ext', 'Que el taller debería dictarlo ella misma, en su aula.', 'su texto no dice eso.'],
      ]),
      R('criterio-del-autor', 'extintor', 'El extintor', 'Cartel de la compañía de bomberos', 'los bomberos voluntarios', [
        'Un extintor vencido puede fallar cuando hace falta.', 'Con el fuego no hay descuido pequeño.', 'Revise la fecha cada mes, siempre.'],
      'Un extintor venció hace una semana.', 'Que cambien ese extintor ya, sin falta.', 'el cartel no deja excepciones: con el fuego no hay descuido pequeño.', [
        ['baja', 'Que puede esperar, si pasó poco tiempo.', 'para ellos, con el fuego no hay descuido pequeño.'],
        ['tema', 'Que hay que pintar el extintor de rojo.', 'el cartel habla de la fecha, no del color.'],
        ['ext', 'Que hay que comprar dos extintores más.', 'el cartel no dice cuántos hacen falta.'],
        ['choca', 'Que un extintor vencido sirve igual.', 'el cartel dice que vencido puede fallar.'],
      ]),
      R('criterio-del-autor', 'bicicletas', 'Bicicletas al colegio', 'Periódico mural del colegio', 'un profesor de Educación Física', [
        'Venir en bicicleta ahorra el pasaje y hace bien al cuerpo.', 'Pero sin un lugar seguro, la bicicleta se queda en casa.', 'Pido un estacionamiento con candado en el patio.'],
      'La posta quiere que su personal vaya a trabajar en bicicleta.', 'Que les dé un lugar seguro donde dejar sus bicicletas.', 'es su misma razón: sin un lugar seguro, la bicicleta se queda en casa.', [
        ['abs', 'Que todos vayan en bicicleta, sin excepción.', 'él da razones para ir en bicicleta; no pide obligar a nadie.'],
        ['tema', 'Que la posta pague el pasaje a su personal.', 'su razón es tener dónde dejar la bicicleta, no el pasaje.'],
        ['choca', 'Que las dejen en la calle, sin candado.', 'para él, sin un lugar seguro, la bicicleta se queda en casa.'],
        ['ext', 'Que la posta regale bicicletas a su personal.', 'su texto no habla de regalar bicicletas.'],
      ]),
      R('criterio-del-autor', 'cajones', 'Huerto en cajones', 'Folleto del taller de biohuertos', 'la ingeniera del taller', [
        'Una lechuga del huerto no lleva químicos y cuesta menos.', 'Cada familia puede sembrar en un rincón.', 'Por eso enseño a sembrar en cajones.'],
      'Una familia vive en un departamento con un balcón pequeño.', 'Que arme un huerto pequeño en su propio balcón.', 'para ella, cada familia puede sembrar en un rincón: el balcón alcanza.', [
        ['baja', 'Que no siembre, porque tiene poco espacio.', 'para ella, cada familia puede sembrar en un rincón.'],
        ['abs', 'Que siembre en su balcón toda la comida de la casa.', 'ella habla de un rincón para sembrar, no de toda la comida.'],
        ['tema', 'Que compre las lechugas más baratas del mercado.', 'su razón es sembrar las propias.'],
        ['ext', 'Que venda sus lechugas en la feria del domingo.', 'el folleto no habla de vender.'],
      ]),
      R('criterio-del-autor', 'pantalla', 'Leer en pantalla', 'Blog de la biblioteca escolar', 'la bibliotecaria', [
        'Hay quien dice que leer en el celular no es leer.', 'Yo leo cuentos en el celular cuando viajo, y los termino.', 'Lo que importa es leer.'],
      'Un alumno lee historietas en una tablet.', 'Que eso también es leer.', 'para ella, lo que importa es leer, en papel o en pantalla.', [
        ['aut', 'Que eso no es leer de verdad.', 'eso lo dice «hay quien»; ella lo cita y responde.'],
        ['tema', 'Que la tablet le cansará la vista.', 'su razón es leer, no el cuidado de la vista.'],
        ['ext', 'Que lea las historietas en voz alta.', 'su texto no dice cómo leer.'],
        ['abs', 'Que lea historietas todo el día.', 'ella dice que lo que importa es leer, no leer sin parar.'],
      ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    'caso-nuevo': ['llevar', 'llevar-examen'],
    condicional: ['condicion', 'condicion-examen'],
    'mundos-posibles': ['cambio', 'cambio-examen'],
    'criterio-del-autor': ['autor', 'autor-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel (herramientas/papel-generador.js usa las semillas «papel-1» a «papel-8»): un tipo por semilla y el lugar de la
  // correcta fijado de antemano, para que en las ocho hojas la letra se reparta (con el barajado salían seis «A»).
  const PAPEL = { 'papel-1': ['llevar', 2], 'papel-2': ['condicion', 0], 'papel-3': ['cambio', 3], 'papel-4': ['autor', 1],
    'papel-5': ['llevar-examen', 4], 'papel-6': ['condicion-examen', 1], 'papel-7': ['cambio-examen', 3], 'papel-8': ['autor-examen', 2] };

  // El texto tal como se muestra: nombre, lugar, quién lo escribe, sus oraciones y el caso.
  const mostrar = it => `${it.nombre}. ${it.lugar}. De: ${it.de}. ${it.oraciones.join(' ')} ${ETQ[it.idea]}: «${it.caso}»`;

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const papel = !o.idea && PAPEL[String(semilla)];
    const tipo = papel ? papel[0] : rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const cods = errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${it.id}: códigos repetidos ${cods}`);
    let alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    if (papel) { // gira la lista (las incorrectas conservan su orden) hasta dejar la correcta en su lugar
      const k = alternativas.findIndex(a => a.correcta), n = alternativas.length;
      alternativas = alternativas.map((_, i) => alternativas[(i + k - papel[1] + n) % n]).map((a, i) => ({ ...a, letra: P.LETRAS[i] }));
    }
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [PREGUNTA[idea]], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Extrapolación', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
