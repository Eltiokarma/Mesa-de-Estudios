/*
 * Generador «Compatibilidad»: práctica de las cuatro ideas de razonamiento-verbal.compatibilidad
 * (contenido/teoria/razonamiento-verbal/compatibilidad.js; propuesta en docs/etapa15/propuesta-razonamiento-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['compatibilidad']) y en Node.
 *
 * Regla 1 en verbal: el código comprueba cada afirmación contra su ítem antes de usarla, con las mismas reglas de la
 * teoría: cada trampa es de una familia que vale para lo que se pide (la compatible, la incompatible o la incompatible
 * con la idea principal), dos trampas de un problema no comparten familia ni código, la que trae un «no» lo trae y la
 * que generaliza trae una palabra absoluta. Textos propios; ninguno copia un examen ni un manual, ni repite un texto
 * de la teoría.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   cuatro-casillas    casillas (2) · casillas-examen (3)     (compatible o incompatible con una oración a la vista)
 *   choque-implicito   implicito (2) · implicito-examen (3)   (lo que varias oraciones obligan juntas)
 *   alcance            alcance (2) · alcance-examen (3)       (todos, algunos, no todos, ninguno)
 *   idea-principal     principal (2) · principal-examen (3)   (incompatible con lo que el texto entero sostiene)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV1, RV5, RV7, RV8, RV9, RV10, RV11, RV34, RV36 y
 * RV53. Dos incorrectas de un problema no comparten código.
 * Datos (contrato, punto 13): las mismas líneas que la teoría; nunca la respuesta.
 * _datos: { idea, tipo, nivel, item, pide, codigos }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'compatibilidad';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Datos y pregunta: los mismos de la teoría ----------------
  const DATOS = {
    'cuatro-casillas': ['Compatible: el texto la respalda (la dice, con esas u otras palabras, o la obliga).', 'Incompatible: choca con algo que el texto dice.', 'Sin decidir: el texto no habla de eso; no la respalda ni choca con ella.'],
    'choque-implicito': ['Compatible: el texto la respalda, con una oración o con varias juntas.', 'Incompatible: choca con una oración o con lo que varias obligan juntas.', 'Sin decidir: falta un eslabón; el texto no la respalda ni choca con ella.'],
    alcance: ['Todos (siempre): sin excepción.', 'Algunos, «al menos uno» (a veces): uno o más, sin decir si son todos.', 'Ninguno (nunca): ni uno solo.', 'No todos: niega «todos», nada más.'],
    'idea-principal': ['Idea principal: lo que el texto entero sostiene sobre su tema.', 'Detalle: un dato del texto (una fecha, un lugar, una cifra) que no cambia lo que sostiene.', 'Incompatible con la idea principal: niega lo que el texto entero sostiene.'],
  };
  const PREGUNTA = { c: '¿Qué afirmación es compatible con el texto?', i: '¿Qué afirmación es incompatible con el texto?', ip: '¿Qué afirmación es incompatible con la idea principal del texto?' };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  // en: en qué pregunta valen. abre: lo que pensó bien quien la elige; sigue «pero» y el porqué de esa trampa en ese texto.
  const FAM = {
    cho: { en: ['c'], cod: 'RV5', abre: 'Es cierto que usa las palabras del texto' },
    imp: { en: ['c'], cod: 'RV9', abre: 'Es cierto que ninguna oración la niega sola' },
    ext: { en: ['c'], cod: 'RV7', abre: 'Es cierto que podría pasar' },
    mun: { en: ['c'], cod: 'RV8', abre: 'Es cierto que eso suele pasar en la vida' },
    abs: { en: ['c'], cod: 'RV11', abre: 'Bien que partiste de algo que el texto dice' },
    neg: { en: ['c'], cod: 'RV10', abre: 'Es cierto que se parece a una oración del texto' },
    dic: { en: ['i', 'ip'], cod: 'RV5', abre: 'Es cierto que no copia las palabras del texto' },
    lej: { en: ['i', 'ip'], cod: 'RV34', abre: 'Es cierto que el texto no lo escribe así' },
    aus: { en: ['i', 'ip'], cod: 'RV36', abre: 'Es cierto que el texto no lo menciona' },
    nen: { en: ['i', 'ip'], cod: 'RV10', abre: 'Es cierto que trae un «no»' },
    det: { en: ['ip'], cod: 'RV1', abre: 'Es cierto que choca con una oración del texto' },
    adm: { en: ['ip'], cod: 'RV53', abre: 'Es cierto que va en contra de lo que el texto defiende' },
  };
  const RESPALDO = { RV1: 'parcial', RV5: 'parcial', RV8: 'parcial', RV9: 'parcial', RV11: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie'];
  const NEG = ['no', 'ni', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'nada', 'sin', 'tampoco'];

  // Un ítem del banco. malas: [familia, afirmación, por qué no es la que se pide].
  function R(idea, id, pide, nombre, lugar, de, oraciones, bien, porque, malas) {
    const todas = [bien, ...malas.map(m => m[1])];
    if (!PREGUNTA[pide]) falla(`${id}: pide ${pide}`);
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== 5) falla(`${id}: dos afirmaciones iguales`);
    if (oraciones.includes(bien)) falla(`${id}: la respuesta copia una oración`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    if (new Set(malas.map(m => (FAM[m[0]] || {}).cod)).size !== 4) falla(`${id}: dos trampas con el mismo código`);
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!FAM[f].en.includes(pide)) falla(`${id}: la familia ${f} no vale cuando se pide «${pide}»`);
      if (!/^[a-zá-úñ«]/.test(por) || !/\.$/.test(por)) falla(`${id}: el porqué de «${t}»`);
      if (f === 'abs' && !ABS.some(w => palabrasDe(t).has(w))) falla(`${id}: «${t}» (abs) sin palabra absoluta`);
      if (f === 'nen' && !NEG.some(w => palabrasDe(t).has(w))) falla(`${id}: «${t}» (nen) sin negación`);
    }
    if (!/\.$/.test(porque)) falla(`${id}: el porqué de la respuesta`);
    return { idea, id, pide, nombre, lugar, de, oraciones, bien, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
  }

  // ---------------- El banco: tres textos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    'cuatro-casillas': [
      R('cuatro-casillas', 'botica', 'i', 'Horario de la botica', 'Puerta de la botica de Ilave', 'la boticaria', [
        'La botica atiende de lunes a sábado, de 8 a 8.', 'Las recetas se atienden por la ventanilla.', 'Las inyecciones se ponen solo por la mañana.'],
      'La botica atiende también los días domingo.', 'la oración 1 dice que atiende de lunes a sábado.', [
        ['dic', 'Quien trae receta se acerca a la ventanilla.', 'la oración 2 dice lo mismo con otras palabras.'],
        ['nen', 'Después del mediodía no se aplican inyecciones.', 'se ponen solo por la mañana: es la oración 3.'],
        ['aus', 'La botica vende también útiles escolares.', 'la puerta no dice qué más se vende.'],
        ['lej', 'A las 9 de la noche, la botica ya cerró.', 'atiende de 8 a 8: a las 9 ya no. La oración 1 la obliga.'],
      ]),
      R('cuatro-casillas', 'gimnasio', 'c', 'Gimnasio municipal', 'Cartel del gimnasio municipal de Puno', 'la administración', [
        'La entrada al gimnasio cuesta dos soles.', 'Los menores de 14 años entran con un adulto.', 'Se entra con zapatillas limpias.'],
      'Un niño de 10 años necesita ir acompañado.', 'tiene menos de 14 años, y esos entran con un adulto: es la oración 2.', [
        ['cho', 'La entrada al gimnasio municipal cuesta cinco soles.', 'la oración 1 dice dos soles.'],
        ['neg', 'Al gimnasio no hace falta ir con zapatillas limpias.', 'la oración 3 pide entrar con zapatillas limpias.'],
        ['ext', 'El gimnasio municipal tiene máquinas nuevas.', 'el cartel no dice qué máquinas hay.'],
        ['mun', 'Los gimnasios se llenan en enero.', 'eso pasa en muchos gimnasios, y el cartel no lo dice.'],
      ]),
      R('cuatro-casillas', 'ludoteca', 'c', 'Ludoteca del barrio', 'Puerta de la ludoteca de Juliaca', 'la encargada', [
        'La ludoteca abre de 3 a 6 de la tarde.', 'Los juegos de mesa no salen de la sala.', 'Cada niño guarda lo que usó.'],
      'Los juegos de mesa se usan solo adentro.', 'no salen de la sala: se usan adentro. Es la oración 2, con otras palabras.', [
        ['cho', 'La ludoteca abre de 3 a 8 de la tarde.', 'la oración 1 dice de 3 a 6.'],
        ['neg', 'Los niños no tienen que guardar nada.', 'la oración 3 dice que cada niño guarda lo que usó.'],
        ['ext', 'La ludoteca recibe juegos donados.', 'la puerta no dice de dónde vienen los juegos.'],
        ['abs', 'Todos los niños del barrio van a la ludoteca.', 'la puerta no dice cuántos niños van.'],
      ]),
    ],
    'choque-implicito': [
      R('choque-implicito', 'canasta', 'i', 'Canasta de fin de año', 'Mural de la fábrica de fideos', 'la gerencia', [
        'Todos los trabajadores con más de un año en la fábrica reciben canasta.', 'La canasta se entrega el 20 de diciembre.', 'Don Raúl trabaja en la fábrica desde hace seis años.'],
      'Don Raúl se queda sin canasta este año.', 'lleva seis años, más de uno, y todos los que pasan de un año la reciben: las oraciones 1 y 3 juntas chocan con ella.', [
        ['lej', 'A don Raúl le toca recibir canasta.', 'lleva seis años, más de uno: las oraciones 1 y 3 la obligan.'],
        ['dic', 'La canasta se reparte en el mes de diciembre.', 'la oración 2 dice que se entrega el 20 de diciembre.'],
        ['aus', 'La canasta trae panetón y chocolate.', 'el mural no dice qué trae la canasta.'],
        ['nen', 'Don Raúl no es nuevo en la fábrica.', 'trabaja ahí desde hace seis años: es la oración 3.'],
      ]),
      R('choque-implicito', 'guardia', 'c', 'Guardia de la posta', 'Mural de la posta de Pomata', 'la jefa de la posta', [
        'Quien hace guardia de noche descansa al día siguiente.', 'El martes por la noche hace guardia el técnico Mario.', 'La posta abre a las 8.'],
      'El miércoles, Mario descansa.', 'hace guardia el martes de noche, y quien hace guardia descansa al día siguiente: las oraciones 1 y 2 juntas lo obligan.', [
        ['imp', 'Mario atiende en la posta el miércoles.', 'hace guardia el martes de noche y descansa al día siguiente: las oraciones 1 y 2 juntas chocan con eso.'],
        ['cho', 'La posta abre recién a las 10.', 'la oración 3 dice que abre a las 8.'],
        ['ext', 'Mario vive muy cerca de la posta.', 'el mural no dice dónde vive Mario.'],
        ['abs', 'Mario hace guardia todas las noches.', 'el mural solo habla del martes.'],
      ]),
      R('choque-implicito', 'refuerzo', 'i', 'Clases de refuerzo', 'Mural del colegio de Lampa', 'la subdirección', [
        'Van a refuerzo solo los alumnos con nota menor que 11 en Matemática.', 'El refuerzo es los sábados a las 9.', 'Óscar sacó 14 en Matemática.'],
      'Óscar tiene que ir al refuerzo el sábado.', 'sacó 14, que no es menor que 11, y al refuerzo van solo los de menos de 11: las oraciones 1 y 3 juntas chocan con ella.', [
        ['lej', 'Óscar queda fuera de la lista de refuerzo.', 'con 14 no tiene menos de 11: las oraciones 1 y 3 la obligan.'],
        ['dic', 'El refuerzo se dicta un día por semana.', 'los sábados: un día de cada semana. Es la oración 2.'],
        ['aus', 'El refuerzo lo dicta el profesor Quispe.', 'el mural no dice quién lo dicta.'],
        ['nen', 'Óscar no sacó una nota menor que 11.', 'sacó 14: es la oración 3.'],
      ]),
    ],
    alcance: [
      R('alcance', 'kioscos', 'c', 'Kioscos del parque', 'Cartel del parque de Ayaviri', 'la municipalidad', [
        'No todos los kioscos del parque venden comida.', 'Todos cierran a las 9 de la noche.', 'Ninguno abre los lunes.'],
      'Al menos un kiosco del parque no vende comida.', 'la oración 1 dice que no todos venden comida: al menos uno no la vende.', [
        ['cho', 'Algunos kioscos del parque abren los lunes.', 'la oración 3 dice que ninguno abre los lunes.'],
        ['neg', 'Ningún kiosco del parque vende comida.', '«no todos» niega «todos»; no dice que no venda ninguno.'],
        ['abs', 'Todos los kioscos del parque venden comida y también bebidas.', 'la oración 1 dice justo que no todos venden comida.'],
        ['ext', 'Los kioscos del parque son de madera.', 'el cartel no dice de qué son.'],
      ]),
      R('alcance', 'colectivos', 'i', 'Colectivos a Ilave', 'Cartel del paradero de Puno', 'la asociación de choferes', [
        'Todos los colectivos a Ilave salen llenos.', 'Algunos llevan encomiendas.', 'Ninguno sale después de las 8 de la noche.'],
      'Un colectivo a Ilave salió a las 10 de la noche.', 'la oración 3 dice que ninguno sale después de las 8 de la noche.', [
        ['lej', 'El primer colectivo de la mañana sale lleno.', 'todos salen llenos, también el primero: la oración 1 la obliga.'],
        ['dic', 'Hay colectivos que llevan encomiendas.', 'es lo que dice la oración 2.'],
        ['nen', 'Después de las 8 de la noche no sale ninguno.', 'es lo que dice la oración 3.'],
        ['aus', 'El pasaje a Ilave cuesta cinco soles.', 'el cartel no dice cuánto cuesta el pasaje.'],
      ]),
      R('alcance', 'lectores', 'i', 'Lectores del mes', 'Mural de la biblioteca de Azángaro', 'la bibliotecaria', [
        'Todos los lectores del mes recibieron un libro.', 'No todos son escolares.', 'Ninguno había ganado antes.'],
      'Un lector del mes ya ganó antes.', 'la oración 3 dice que ninguno había ganado antes.', [
        ['lej', 'Al menos un lector del mes no es escolar.', '«no todos son escolares» asegura que al menos uno no lo es: la oración 2 la obliga.'],
        ['dic', 'Cada uno de los lectores del mes se llevó un libro.', 'es lo que dice la oración 1, con otras palabras.'],
        ['nen', 'Ningún lector del mes repetía el premio.', 'ninguno había ganado antes: es la oración 3.'],
        ['aus', 'Los libros de premio eran de cuentos.', 'el mural no dice de qué eran los libros.'],
      ]),
    ],
    'idea-principal': [
      R('idea-principal', 'pilas', 'ip', 'Pilas usadas', 'Mural del colegio', 'el club de ciencias', [
        'Una pila tirada a la basura contamina la tierra.', 'En la Dirección hay una caja para pilas usadas.', 'Sabemos que caminar hasta la Dirección da flojera.', 'Aun así, lleva tus pilas a la caja.'],
      'Las pilas usadas pueden ir al tacho de siempre.', 'el texto entero pide lo contrario: llevarlas a la caja, porque en la basura contaminan.', [
        ['adm', 'Ir hasta la Dirección da flojera.', 'eso lo admite la oración 3, y el texto lo pide de todos modos.'],
        ['dic', 'Botar pilas a la basura daña la tierra.', 'es la razón de la oración 1, con otras palabras.'],
        ['aus', 'La caja de pilas es de color rojo.', 'el texto no dice de qué color es.'],
        ['det', 'La caja para pilas está en la biblioteca.', 'choca con la oración 2, que dice dónde está; el pedido sigue en pie.'],
      ]),
      R('idea-principal', 'dormir', 'ip', 'Dormir ocho horas', 'Folleto de la posta de Juli', 'la enfermera', [
        'Quien duerme poco atiende menos en clase.', 'El cuerpo crece mientras duerme.', 'A los 15 años hacen falta unas ocho horas de sueño.', 'Acuéstate temprano.'],
      'A los 15 años, dormir poco no hace daño.', 'el folleto entero sostiene lo contrario: que hay que dormir lo suficiente.', [
        ['dic', 'Con poco descanso, cuesta atender en el aula.', 'es la razón de la oración 1, con otras palabras.'],
        ['nen', 'Sin dormir, el cuerpo no aprovecha para crecer.', 'la oración 2 dice que crece mientras duerme.'],
        ['aus', 'La siesta de la tarde ayuda a estudiar mejor.', 'el folleto no habla de la siesta.'],
        ['lej', 'Quien se acuesta temprano cuida su atención en la clase.', 'acostarse temprano es dormir más, y quien duerme poco atiende menos: las oraciones 1 y 4 la respaldan.'],
      ]),
      R('idea-principal', 'vereda', 'ip', 'Vereda libre', 'Mural de la junta vecinal de Bellavista', 'la junta vecinal', [
        'Varios vecinos dejan sus motos sobre la vereda.', 'Las personas mayores tienen que bajar a la pista para pasar.', 'Entendemos que no todos tienen cochera.', 'Aun así, pedimos dejar la vereda libre.'],
      'Está bien parquear la moto en la vereda.', 'el aviso entero pide lo contrario: dejar la vereda libre para que todos pasen.', [
        ['adm', 'Algunos vecinos no cuentan con cochera.', 'eso lo admite la oración 3, y el aviso pide la vereda libre de todos modos.'],
        ['dic', 'Los mayores terminan caminando por la pista.', 'es la razón de la oración 2, con otras palabras.'],
        ['aus', 'La junta vecinal sembrará árboles.', 'el aviso no habla de árboles.'],
        ['nen', 'La vereda no debe usarse para estacionar las motos.', 'es lo que el aviso sostiene, con otras palabras.'],
      ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    'cuatro-casillas': ['casillas', 'casillas-examen'],
    'choque-implicito': ['implicito', 'implicito-examen'],
    alcance: ['alcance', 'alcance-examen'],
    'idea-principal': ['principal', 'principal-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel: un problema por texto del banco (tipo e ítem fijos).
  const PAPEL = { 'papel-1': ['casillas', 0], 'papel-2': ['implicito', 0], 'papel-3': ['alcance', 0], 'papel-4': ['principal', 0],
    'papel-5': ['casillas-examen', 1], 'papel-6': ['implicito-examen', 1], 'papel-7': ['alcance-examen', 1], 'papel-8': ['principal-examen', 1] };

  // El texto tal como se muestra: nombre, lugar, quién lo escribe y sus oraciones.
  const mostrar = it => `${it.nombre}. ${it.lugar}. De: ${it.de}. ${it.oraciones.join(' ')}`;

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = !o.idea && PAPEL[String(semilla)];
    const tipo = fijo ? fijo[0] : rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = fijo ? BANCO[idea][fijo[1]] : rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const cods = errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${it.id}: códigos repetidos ${cods}`);
    const alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [PREGUNTA[it.pide]], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, pide: it.pide, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Compatibilidad e incompatibilidad', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
