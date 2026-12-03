/*
 * Generador «Inferencias»: práctica de las cuatro ideas de razonamiento-verbal.inferencias
 * (contenido/teoria/razonamiento-verbal/inferencias.js; propuesta en docs/etapa14/propuesta-razonamiento-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['inferencias']) y en Node.
 *
 * Regla 1 en verbal: el código comprueba cada lectura contra su texto antes de usarla, con las mismas reglas de la
 * teoría: la inferencia no trae ninguna palabra absoluta («todos», «nunca», «seguro»…) que el texto no tenga; las
 * trampas que generalizan o dan por seguro sí la traen; la que copia repite el texto; la que no se atreve dice «nada» o
 * «no se sabe»; dos trampas de un problema no son de la misma familia. Textos propios; ninguno copia un examen ni un
 * manual, ni repite un texto de la teoría.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   dicho-o-inferido     inferir (2) · inferir-examen (3)       (qué se infiere: no está escrito, pero el texto lo obliga)
 *   necesaria-probable   fuerza (2) · fuerza-examen (3)         (qué se concluye, y con qué fuerza)
 *   implicito            implicito (2) · implicito-examen (3)   (qué da por supuesto el texto)
 *   intencion-global     intencion (2) · intencion-examen (3)   (qué busca el texto leído completo)
 * Nivel 2: la inferencia y tres de sus cuatro trampas (elegidas al azar). Examen: la inferencia y las cuatro.
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV3, RV6, RV7, RV8, RV9, RV11, RV13, RV33, RV34 y,
 * hipótesis de Resumen y síntesis que aquí sirven con su mismo sentido, RVR2 y RVR3. Dos incorrectas de un problema no
 * comparten código.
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
  const ID = 'inferencias';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Datos y pregunta: los mismos de la teoría ----------------
  const DATOS = {
    'dicho-o-inferido': ['Dicho: está escrito en el texto, con esas u otras palabras.', 'Se infiere: no está escrito, pero las oraciones del texto lo obligan.', 'Posible: el texto no lo dice ni lo impide.', 'Contradice: choca con lo que dice una oración del texto.'],
    'necesaria-probable': ['Conclusión segura: si el texto es verdad, no puede fallar.', 'Conclusión probable: la apoyan casos repetidos, pero podría fallar.', 'Sin respaldo: el texto no la apoya ni como segura ni como probable.', 'Fuerza justa: la que el texto permite (segura, probable o ninguna).'],
    implicito: ['Explícito: lo que el texto escribe con sus palabras.', 'Implícito: lo que el texto no escribe, pero da por cierto para tener sentido.'],
    'intencion-global': ['Intención: lo que un texto busca lograr en quien lo lee.', 'Sentido global: lo que comunica el texto leído entero, no una oración suelta.'],
  };
  const PREGUNTA = {
    'dicho-o-inferido': '¿Qué se infiere del texto?', 'necesaria-probable': '¿Qué se puede concluir del texto?',
    implicito: '¿Qué da por supuesto el texto, aunque no lo diga?', 'intencion-global': 'Leído completo, ¿qué busca el texto?',
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  // abre: lo que pensó bien quien la elige; la explicación sigue con «pero» y el porqué de esa trampa en ese texto.
  const FAM = {
    lit: { cod: 'RV6', abre: 'Es cierto que eso dice el texto' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría pasar' },
    con: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el texto' },
    abs: { cod: 'RV11', abre: 'Bien que buscaste algo que el texto permita decir' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso puede pasar en la vida' },
    cer: { cod: 'RVR2', abre: 'Bien que viste el patrón del texto' },
    inv: { cod: 'RVR3', abre: 'Es cierto que usa la regla del texto' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste agregar nada al texto' },
    par: { cod: 'RV3', abre: 'Es cierto que esa parte está en el texto' },
    tema: { cod: 'RV13', abre: 'Es cierto que el texto habla de eso' },
    aut: { cod: 'RV33', abre: 'Bien que leíste lo que el texto menciona' },
  };
  const RESPALDO = { RV3: 'parcial', RV8: 'parcial', RV9: 'parcial', RV11: 'parcial', RV13: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'solo', 'únicamente', 'seguro', 'seguridad', 'certeza', 'duda', 'único', 'única'];
  const VACIAS = new Set('que el la los las un una unos unas de del a al en y o se su sus con por para es no lo le como'.split(' '));

  // Un ítem del banco. malas: [familia, lectura, por qué no se sigue].
  function R(idea, id, nombre, lugar, de, oraciones, bien, porque, malas) {
    const tx = palabrasDe(oraciones.join(' '));
    const absNuevas = s => ABS.filter(w => palabrasDe(s).has(w) && !tx.has(w));
    const todas = [bien, ...malas.map(m => m[1])];
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== 5) falla(`${id}: dos lecturas iguales`);
    if (absNuevas(bien).length) falla(`${id}: la inferencia trae «${absNuevas(bien)}», que el texto no tiene`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!/^[a-zá-úñ«]/.test(por) || !/\.$/.test(por)) falla(`${id}: el porqué de «${t}»`);
      if (['abs', 'cer'].includes(f) && !absNuevas(t).length) falla(`${id}: «${t}» (${f}) sin palabra absoluta nueva`);
      if (f === 'lit') { const w = [...palabrasDe(t)].filter(x => !VACIAS.has(x)); if (w.filter(x => tx.has(x)).length < 0.7 * w.length) falla(`${id}: «${t}» (lit) no repite el texto`); }
      if (f === 'nada' && !/nada|no se sabe/i.test(t)) falla(`${id}: «${t}» (nada) sin «nada» ni «no se sabe»`);
    }
    if (!/^[a-zá-úñ«]/.test(porque) || !/\.$/.test(porque)) falla(`${id}: el porqué de la inferencia`);
    return { idea, id, nombre, lugar, de, oraciones, bien, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
  }

  // ---------------- El banco: tres textos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    'dicho-o-inferido': [
      R('dicho-o-inferido', 'cine', 'Cine en la plaza', 'Cartel de la municipalidad de Juli', 'la municipalidad', [
        'La función de cine empieza a las 7 de la noche.', 'La película dura dos horas.'],
      'La función acabará cerca de las 9 de la noche.', 'empieza a las 7 y dura dos horas: juntas, las dos oraciones lo obligan.', [
        ['lit', 'La función de cine empieza a las 7 de la noche.', 'eso ya lo dice la oración 1: está escrito, no se saca de nada.'],
        ['ext', 'La película de la función de esta noche es una comedia peruana.', 'el cartel no dice qué película es.'],
        ['con', 'La función termina antes de las 8 de la noche.', 'empieza a las 7 y dura dos horas: termina a las 9.'],
        ['abs', 'Todas las películas que pasan en la plaza duran dos horas.', 'el cartel habla de esta película, no de todas.'],
      ]),
      R('dicho-o-inferido', 'trueque', 'Feria de trueque', 'Cartel de la comunidad de Pomata', 'la directiva', [
        'La feria de trueque es el primer sábado de cada mes.', 'Este mes, el primer sábado cae 6.'],
      'Este mes, la feria de trueque es el sábado 6.', 'la feria va el primer sábado, y este mes el primer sábado es el 6.', [
        ['lit', 'La feria es el primer sábado de cada mes.', 'eso ya lo dice la oración 1.'],
        ['ext', 'En la feria se cambia papa por pescado del lago.', 'el cartel no dice qué se cambia en la feria.'],
        ['con', 'Este mes, la feria será el sábado 13.', 'la feria va el primer sábado, y este mes es el 6.'],
        ['mun', 'Es la feria más antigua de la región.', 'el cartel no dice nada de su historia.'],
      ]),
      R('dicho-o-inferido', 'corbata', 'Corbata de 5.º', 'Puerta de la dirección', 'la directora', [
        'Los alumnos de 5.º usan corbata roja.', 'Rosa usa corbata azul.'],
      'Rosa no es una alumna de quinto.', 'si todos los de 5.º usan corbata roja, quien la usa azul no puede ser de 5.º.', [
        ['lit', 'Los de 5.º usan corbata roja.', 'eso ya lo dice la oración 1.'],
        ['ext', 'Rosa es alumna de 4.º grado.', 'la puerta no dice en qué grado está Rosa: solo que no puede ser 5.º.'],
        ['con', 'Rosa es de 5.º, como sus amigas.', 'la corbata de Rosa es azul, y los de 5.º la usan roja.'],
        ['mun', 'Rosa no quiere usar el rojo.', 'la puerta no dice qué color le gusta a Rosa.'],
      ]),
    ],
    'necesaria-probable': [
      R('necesaria-probable', 'umayo', 'La laguna de Umayo', 'Mural de la comunidad de Umayo', 'la directiva', [
        'Los últimos ocho veranos, la laguna de Umayo creció en febrero.'],
      'Probablemente la laguna volverá a crecer en febrero.', 'ocho veranos seguidos la apoyan, pero no la vuelven segura: un año seco podría romper el patrón.', [
        ['cer', 'Es seguro que la laguna volverá a crecer en febrero.', 'ocho casos apoyan la conclusión, sin volverla segura.'],
        ['nada', 'Con esto no se sabe si la laguna crecerá.', 'ocho veranos seguidos sí permiten una conclusión probable.'],
        ['ext', 'Es probable que la laguna inunde las chacras.', 'el mural dice que crece, no que inunde.'],
        ['abs', 'La laguna de Umayo crece todos los meses del año.', 'el mural habla de febrero, no de todos los meses.'],
      ]),
      R('necesaria-probable', 'sangre', 'Campaña de sangre', 'Cartel de la posta de Acora', 'la posta', [
        'Todos los que donan sangre reciben un desayuno.', 'Mario donó sangre hoy.'],
      'A Mario le dieron su desayuno por donar.', 'si todos los que donan reciben desayuno y Mario donó, no puede ser de otro modo.', [
        ['nada', 'No se sabe si Mario recibió desayuno.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
        ['ext', 'Es probable que Mario vuelva a donar sangre.', 'el cartel no habla de volver a donar.'],
        ['inv', 'Quien recibió desayuno donó sangre.', 'lee la regla al revés: dice qué reciben los que donan, no quién más recibe desayuno.'],
        ['con', 'Mario se quedó sin desayuno.', 'todos los que donan reciben desayuno, y Mario donó.'],
      ]),
      R('necesaria-probable', 'coro', 'Polo del coro', 'Mural del aula de música', 'el profesor de música', [
        'Todos los alumnos del coro llevan polo amarillo.', 'Sara lleva polo amarillo.'],
      'No se sabe si Sara canta en el coro.', 'la regla dice qué llevan los del coro, no que solo ellos lleven polo amarillo.', [
        ['inv', 'Sara es una de las alumnas del coro del colegio.', 'lee la regla al revés: llevar polo amarillo no prueba ser del coro.'],
        ['ext', 'Sara no es una de las alumnas del coro del colegio.', 'el mural no lo dice ni lo obliga: Sara también podría ser del coro.'],
        ['mun', 'Sara es del coro, porque canta bien.', 'el mural no dice nada de cómo canta Sara.'],
        ['con', 'No se sabe de qué color es el polo de Sara.', 'el mural lo dice: Sara lleva polo amarillo.'],
      ]),
    ],
    implicito: [
      R('implicito', 'panaderia', 'La panadería del tío', 'Grupo de la familia Quispe', 'una sobrina', [
        'Mi tío volvió a abrir su panadería.'],
      'Que la panadería del tío estuvo cerrada.', '«volvió a abrir» supone que estuvo abierta, cerró y ahora abre otra vez.', [
        ['lit', 'Que el tío volvió a abrir su panadería del barrio.', 'eso lo dice la oración con sus palabras.'],
        ['con', 'Que la panadería del tío nunca dejó de atender a los vecinos.', '«volvió a abrir» supone lo contrario: que hubo un tiempo cerrada.'],
        ['ext', 'Que ahora vende más pan.', 'la oración no dice cuánto vende, ni lo necesita.'],
        ['nada', 'Nada aparte de que el tío abrió su panadería.', '«volvió a» carga algo más: que antes estuvo cerrada.'],
      ]),
      R('implicito', 'leche', 'El camión de la leche', 'Grupo de la asociación de ganaderos', 'el presidente', [
        'Aún no llega el camión de la leche.'],
      'Que se espera al camión.', '«aún no» supone una espera: el camión tiene que llegar, pero todavía no lo hace.', [
        ['mun', 'Que la leche se malogra.', 'eso lo pone quien lee: la oración no habla de que la leche se malogre.'],
        ['con', 'Que el camión de la leche ya pasó en la mañana.', '«aún no llega» supone lo contrario: que no pasó.'],
        ['ext', 'Que el camión se malogró en el camino.', 'la oración no dice por qué no llega, ni lo necesita.'],
        ['nada', 'Nada aparte de que el camión no llega.', '«aún» carga algo más: que se lo espera.'],
      ]),
      R('implicito', 'danza', 'Ensayo de danza', 'Mural del club de danza', 'la profesora', [
        'El club de danza ensaya los martes en el patio.'],
      'Nada aparte de cuándo y dónde ensaya.', 'ninguna palabra de la oración carga algo más: no dice «otra vez», «todavía», «ya no» ni «también».', [
        ['lit', 'Que ensaya los martes.', 'eso lo dice la oración con sus palabras: es lo explícito, no un supuesto.'],
        ['ext', 'Que ensaya allí desde hace años.', 'eso lo supondría «todavía» o «sigue», y la oración no las trae.'],
        ['mun', 'Que el patio del colegio tiene techo.', 'eso lo pone quien lee: la oración no lo dice ni lo supone.'],
        ['con', 'Nada: no dice dónde ensaya.', 'la oración sí lo dice: ensaya en el patio.'],
      ]),
    ],
    'intencion-global': [
      R('intencion-global', 'bolsas', 'Bolsas de leche', 'Cartel de la tienda del barrio', 'la dueña de la tienda', [
        'Muchas bolsas de leche terminan en la calle.', 'Desde junio, la tienda las recibe de vuelta.', 'Tráigalas lavadas y llévese un caramelo.'],
      'Pedir que devuelvan los envases vacíos.', 'el problema y la novedad preparan el cierre: traer las bolsas a cambio de un caramelo.', [
        ['par', 'Contar que las bolsas de leche terminan en la calle.', 'eso hace la oración 1 sola; el cartel cierra con un pedido.'],
        ['tema', 'Describir la tienda.', 'nombra la tienda sin describirla.'],
        ['ext', 'Pedir a los vecinos que compren caramelos.', 'el caramelo es un premio por devolver las bolsas: el cartel no vende caramelos.'],
        ['aut', 'Culpar a los vecinos de ensuciar la calle.', 'el cartel no culpa a nadie: pide traer las bolsas.'],
      ]),
      R('intencion-global', 'piscina', 'Horario de verano', 'Puerta de la piscina municipal', 'la municipalidad', [
        'En enero, la piscina municipal abre de 9 a 5.', 'En febrero, abre de 8 a 6.', 'Los lunes sigue cerrada.'],
      'Informar el horario de verano.', 'las tres oraciones dan el horario: enero, febrero y el día que cierra.', [
        ['ext', 'Pedir a los vecinos que vayan a la piscina en febrero.', 'la puerta no pide nada: da el horario.'],
        ['par', 'Contar a qué hora abre la piscina en enero.', 'eso hace la oración 1 sola; la puerta entera da el horario de verano.'],
        ['aut', 'Quejarse de que la piscina municipal siga cerrada los lunes.', 'la municipalidad no se queja: avisa que los lunes sigue cerrada.'],
        ['con', 'Anunciar que cerrará en enero.', 'la puerta dice lo contrario: en enero abre de 9 a 5.'],
      ]),
      R('intencion-global', 'lluvia', 'Agua de lluvia', 'Folleto de la agencia agraria de Azángaro', 'la agencia agraria', [
        'Algunos creen que el agua de lluvia no sirve para nada.', 'Pero con ella se riegan los huertos en la temporada seca.', 'Junte el agua del techo en un cilindro.'],
      'Lograr que los vecinos guarden el agua de lluvia.', 'cita una creencia, la responde y cierra con un pedido.', [
        ['aut', 'Decir que la lluvia no sirve.', 'eso lo creen algunos; el folleto lo cita para responderlo.'],
        ['par', 'Explicar que el agua de lluvia riega los huertos.', 'eso es la razón de la oración 2; el folleto cierra pidiendo juntarla.'],
        ['ext', 'Pedir que compren cilindros.', 'el folleto no vende cilindros: pide juntar el agua.'],
        ['tema', 'Contar qué creen algunos vecinos de Azángaro.', 'lo cuenta solo para responderlo.'],
      ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    'dicho-o-inferido': ['inferir', 'inferir-examen'],
    'necesaria-probable': ['fuerza', 'fuerza-examen'],
    implicito: ['implicito', 'implicito-examen'],
    'intencion-global': ['intencion', 'intencion-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  const PAPEL = { 'papel-1': 'inferir', 'papel-2': 'fuerza', 'papel-3': 'implicito', 'papel-4': 'intencion',
    'papel-5': 'inferir-examen', 'papel-6': 'fuerza-examen', 'papel-7': 'implicito-examen', 'papel-8': 'intencion-examen' };

  // El texto tal como se muestra: nombre, lugar, quién lo escribe y sus oraciones.
  const mostrar = it => `${it.nombre}. ${it.lugar}. De: ${it.de}. ${it.oraciones.join(' ')}`;

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const tipo = (!o.idea && PAPEL[String(semilla)]) || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const cods = errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${it.id}: códigos repetidos ${cods}`);
    const alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [PREGUNTA[idea]], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Inferencias', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
