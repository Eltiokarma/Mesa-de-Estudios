/*
 * Generador «Eliminación de oraciones»: práctica de las cinco ideas de razonamiento-verbal.eliminacion-de-oraciones
 * (contenido/teoria/razonamiento-verbal/eliminacion-de-oraciones.js; propuesta en docs/etapa11/propuesta-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['eliminacion-oraciones'])
 * y en Node.
 *
 * Regla 1 en verbal: la respuesta no la decide un texto escrito a mano, la calcula el código. Cada ítem del banco trae,
 * por oración, qué se pierde sin ella, qué retoma y, la que sobra, por qué sobra (otro asunto, a quién repite y qué dice
 * de más la otra, a quién niega). El generador comprueba que una sola oración sobra (si hay cero o dos, lanza un error),
 * que nadie la retoma, y le da a cada incorrecta el código de lo que de verdad se perdería sin ella. Textos propios;
 * ninguno copia un examen.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 2 con cuatro oraciones, nivel 3 con cinco, como en un simulacro; el formato de
 * la UNI va como hipótesis). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   impertinencia     impertinencia (2) · impertinencia-examen (3)
 *   redundancia       redundancia (2) · redundancia-examen (3)
 *   incompatibilidad  incompatibilidad (2) · incompatibilidad-examen (3)
 *   tapar-y-releer    tapar (2) · tapar-examen (3)          (criterio dicho; trampas: excepción, ejemplo, la que otra retoma)
 *   sin-criterio      sin-criterio (2) · sin-criterio-examen (3)   (sin criterio)
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV30, RV36, RV38 y, hipótesis de la unidad, RVE1 a
 * RVE8. Dos incorrectas de un problema no comparten código.
 * Datos (contrato, punto 13): las mismas líneas que la teoría; nunca qué oración sobra.
 * _datos: { idea, tipo, nivel, item, codigos }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'eliminacion-oraciones';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const RESPALDO = { RV30: 'parcial' };
  const err = (id, explicacion) => ({ id, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: FUENTE });
  const falla = m => { throw new Error(`${ID}: ${m}`); };

  // ---------------- Datos: las mismas líneas que la teoría ----------------
  const D = {
    SOBRA: 'Se elimina la oración que sobra: sin ella, el texto no pierde nada.',
    IMP: 'Impertinente: la oración que habla de otro asunto, o de otro aspecto del tema que desarrollan las demás.',
    RED: 'Redundante: la oración que dice lo mismo que otra, aunque con otras palabras; sobra la que dice menos.',
    INC: 'Incompatible: la oración que niega lo que el texto afirma, sobre lo mismo y al mismo tiempo.',
    NEC: 'No sobra la oración que otra retoma, ni la que trae algo que ninguna otra dice.',
  };
  const POR = { imp: D.IMP, red: D.RED, inc: D.INC };
  const CRIT = { imp: 'impertinente', red: 'redundante', inc: 'incompatible' };
  const DATOS = {
    impertinencia: () => [D.SOBRA, D.IMP], redundancia: () => [D.SOBRA, D.RED], incompatibilidad: () => [D.SOBRA, D.INC],
    'tapar-y-releer': it => [D.SOBRA, D.NEC, POR[it.crit]], 'sin-criterio': () => [D.SOBRA, D.IMP, D.RED, D.INC],
  };

  // ---------------- El motor (el mismo de la teoría) ----------------
  function lugar(t, s) {
    const i = t.toLowerCase().indexOf(s.toLowerCase());
    if (i < 0) return -1;
    const a = t[i - 1], d = t[i + s.length];
    return (a && /[\p{L}\d]/u.test(a)) || (d && /[\p{L}\d]/u.test(d)) ? -1 : i;
  }
  function E(id, titulo, asp, lista) {
    const o = lista.map(([t, a], j) => Object.assign({ t, n: j + 1, r: [] }, a || {}));
    const n = o.length, sob = o.filter(x => x.sobra);
    if (sob.length !== 1) falla(`${id}: ${sob.length} oraciones sobran`);
    const S = sob[0];
    if (o.filter(x => x.p).length !== 1) falla(`${id}: una sola presenta el tema`);
    o.forEach(x => x.r.forEach(([k, w, rr]) => {
      if (!(k >= 1 && k <= n && k !== x.n) || lugar(x.t, w) < 0 || lugar(o[k - 1].t, rr) < 0) falla(`${id}: enlace de la ${x.n}`);
      if (k === S.n) falla(`${id}: la ${x.n} retoma la que sobra`);
    }));
    if (S.sobra === 'imp' && !S.fuera) falla(`${id}: impertinente sin «fuera»`);
    if (S.sobra !== 'imp' && !(S.con >= 1 && S.con <= n && S.con !== S.n)) falla(`${id}: con`);
    if (S.sobra === 'red' && !S.mas) falla(`${id}: redundante sin «mas»`);
    if (S.sobra === 'inc' && (lugar(S.t, S.w) < 0 || lugar(o[S.con - 1].t, S.rr) < 0)) falla(`${id}: w o rr`);
    o.forEach(x => { if (x !== S && !x.d) falla(`${id}: la ${x.n} sin pérdida`); if (x.rol === 'palabra' && lugar(x.t, x.w || '') < 0) falla(`${id}: palabra`); });
    return { id, titulo, asp, o, n, s: S.n, crit: S.sobra, S };
  }
  const quien = (it, j) => { for (const y of it.o) for (const [k, w, rr] of y.r) if (k === j) return { m: y.n, w, rr }; return null; };
  function papel(it, j) {
    const x = it.o[j - 1];
    if (x.p) return 'presenta';
    if (it.S.con === j) return it.crit === 'red' ? 'gemela' : 'afirmado';
    if (x.rol) return x.rol;
    return quien(it, j) ? 'retomada' : 'dato';
  }
  const COD = { presenta: 'RV38', gemela: 'RVE2', afirmado: 'RVE7', contraste: 'RVE1', tiempo: 'RVE6', palabra: 'RVE3',
    ejemplo: 'RVE3', sinpal: 'RVE5', excepcion: 'RVE8', retomada: 'RVE4', dato: 'RV30', nodicho: 'RV36' };
  function siFuera(it, j) {
    const x = it.o[j - 1], S = it.S, s = it.s, q = quien(it, j);
    const pierde = q ? `sin ella, «${q.w}», en la ${q.m}, queda sin lo que retoma` : `sin ella se pierde ${x.d}`;
    switch (papel(it, j)) {
      case 'presenta': return `Es cierto que la ${j} no trae un detalle, pero presenta el tema: sin ella se pierde ${x.d}${q ? `, y «${q.w}», en la ${q.m}, queda sin lo que retoma` : ''}.`;
      case 'retomada': return `Es cierto que la ${j} parece de más, pero la ${q.m} la retoma: «${q.w}» vuelve a «${q.rr}». Sin la ${j}, ese enlace se rompe.`;
      case 'gemela': return `Bien visto que la ${j} y la ${s} dicen casi lo mismo, pero la ${j} dice más: ${S.mas}. Se quita la que dice menos, la ${s}.`;
      case 'afirmado': return `Es cierto que la ${j} y la ${s} chocan, pero el resto del texto va con la ${j}, y ${pierde}. Sobra la que niega lo afirmado.`;
      case 'contraste': return `Es cierto que la ${j} se opone en algo, pero no niega nada: las dos ideas pueden ser ciertas a la vez, y ${pierde}.`;
      case 'tiempo': return `Es cierto que la ${j} dice algo distinto, pero de otro momento: las dos pueden ser ciertas, y ${pierde}.`;
      case 'palabra': return `Es cierto que la ${j} repite «${x.w}», pero repetir una palabra no es repetir lo que se dice: ${pierde}.`;
      case 'ejemplo': return `Es cierto que la ${j} vuelve sobre la idea general, pero da un caso concreto: ${pierde}.`;
      case 'sinpal': return `Es cierto que la ${j} no usa las palabras del título, pero habla de ${it.asp}: ${pierde}.`;
      case 'excepcion': return `Es cierto que la ${j} parece ir contra lo anterior, pero solo marca un caso aparte: ${pierde}.`;
      case 'nodicho': return `Es cierto que la ${j} dice algo que las demás no mencionan, pero no niega nada: ${pierde}.`;
      default: return `Es cierto que la ${j} parece un detalle, pero ${pierde}, y ninguna otra oración lo dice.`;
    }
  }
  function porque(it) {
    const S = it.S, s = it.s;
    if (it.crit === 'imp') return `La ${s} habla ${S.fuera}, y el texto trata de ${it.asp}. Sin ella, no se pierde nada.`;
    if (it.crit === 'red') return `La ${s} dice lo mismo que la ${S.con} con otras palabras, y la ${S.con} dice más: ${S.mas}. Sin la ${s}, no se pierde nada.`;
    return `La ${s} dice «${S.w}», y la ${S.con} afirma «${S.rr}»: no pueden ser ciertas a la vez, y el resto del texto va con la ${S.con}.`;
  }

  // ---------------- El banco: cuatro textos por idea (dos de cuatro oraciones y dos de cinco) ----------------
  const BANCO = {
    impertinencia: [
      E('ichu', 'El ichu', 'el ichu', [
        ['El ichu es una paja que crece en las punas de los Andes.', { p: 1, d: 'qué es el ichu' }],
        ['Con sus tallos se techan casas y se tejen sogas.', { d: 'para qué sirven sus tallos' }],
        ['Las alpacas y las llamas también lo comen en la época seca.', { d: 'qué animales lo comen', rol: 'sinpal' }],
        ['En la puna, las noches de julio son las más frías del año.', { sobra: 'imp', fuera: 'del frío de julio' }],
      ]),
      E('mercado', 'El mercado central de Juliaca', 'el mercado central de Juliaca', [
        ['El mercado central de Juliaca abre desde las cinco de la mañana.', { p: 1, d: 'a qué hora abre' }],
        ['Esa ciudad es la que tiene más habitantes en la región Puno.', { sobra: 'imp', fuera: 'de cuánta gente vive en Juliaca' }],
        ['A esa hora llegan los camiones con papa, verduras y queso.', { d: 'qué llega temprano', r: [[1, 'A esa hora', 'las cinco de la mañana']] }],
        ['Los puestos de comida atienden hasta el mediodía.', { d: 'hasta cuándo atienden los de comida', rol: 'tiempo' }],
      ]),
      E('chompas', 'Las chompas tejidas', 'cómo se teje una chompa', [
        ['En Puno, muchas tejedoras hacen chompas de alpaca con palillos.', { p: 1, d: 'quiénes tejen las chompas' }],
        ['Primero, hacen ovillos con la fibra ya hilada.', { d: 'el primer paso' }],
        ['Las alpacas viven en rebaños que cuidan los pastores.', { sobra: 'imp', fuera: 'de cómo viven las alpacas' }],
        ['Con esos ovillos, tejen la espalda, el frente y las mangas.', { d: 'qué partes tejen', r: [[2, 'esos ovillos', 'ovillos']] }],
        ['Al final, unen las piezas con una aguja grande.', { d: 'cómo terminan', rol: 'tiempo' }],
      ]),
      E('ajedrez', 'El club de ajedrez', 'el club de ajedrez del colegio', [
        ['El club de ajedrez del colegio se reúne los martes en la biblioteca.', { p: 1, d: 'cuándo y dónde se reúne' }],
        ['En cada reunión del club, los mayores enseñan a los nuevos a mover las piezas.', { d: 'qué hacen los mayores', rol: 'palabra', w: 'club' }],
        ['Cada mes, hacen un torneo entre todos los socios.', { d: 'qué hacen cada mes', rol: 'sinpal' }],
        ['El ganador representa al colegio en el torneo provincial.', { d: 'qué gana el ganador', r: [[3, 'El ganador', 'un torneo']] }],
        ['Este juego de mesa se inventó en la India hace unos mil quinientos años.', { sobra: 'imp', fuera: 'de dónde se inventó el juego' }],
      ]),
    ],
    redundancia: [
      E('panquinua', 'El pan de quinua', 'el pan de quinua', [
        ['En la panadería escolar se hornea pan con harina de quinua.', { p: 1, d: 'qué pan se hornea' }],
        ['Su valor en proteína supera al del pan blanco.', { sobra: 'red', con: 3, mas: 'por qué: la quinua es rica en proteína' }],
        ['Ese pan de quinua tiene más proteína que el de trigo solo, porque la quinua es rica en ella.', { d: 'qué tiene de más', r: [[1, 'Ese pan de quinua', 'pan con harina de quinua']] }],
        ['Se vende a cincuenta céntimos en el recreo.', { d: 'cuánto cuesta', rol: 'sinpal' }],
      ]),
      E('campana', 'La campana del colegio', 'la campana del colegio', [
        ['La campana del colegio suena tres veces al día.', { p: 1, d: 'cuántas veces suena' }],
        ['Esa campana se escucha en tres momentos distintos de cada jornada.', { sobra: 'red', con: 1, mas: 'de qué campana se habla: la del colegio' }],
        ['Suena al entrar, al empezar el recreo y al salir.', { d: 'en qué momentos suena', rol: 'ejemplo' }],
        ['La toca el auxiliar, jalando una cuerda.', { d: 'quién la toca' }],
      ]),
      E('puerto', 'Las lanchas del puerto', 'las lanchas del puerto de Puno', [
        ['Del puerto de Puno salen lanchas hacia las islas del lago.', { p: 1, d: 'a dónde salen las lanchas' }],
        ['La primera sale a las siete de la mañana.', { d: 'a qué hora sale la primera', r: [[1, 'La primera', 'lanchas']] }],
        ['El viaje a Taquile dura unas tres horas.', { d: 'cuánto dura un viaje', rol: 'ejemplo' }],
        ['Desde ese muelle parten botes con pasajeros.', { sobra: 'red', con: 1, mas: 'que son lanchas que salen de Puno' }],
        ['En los días de viento fuerte, las salidas se suspenden.', { d: 'cuándo no salen', rol: 'excepcion' }],
      ]),
      E('virtual', 'La biblioteca virtual', 'la biblioteca virtual del colegio', [
        ['La biblioteca virtual del colegio tiene más de doscientos libros en PDF.', { p: 1, d: 'qué tiene la biblioteca' }],
        ['Se entra con el usuario que da el tutor.', { d: 'cómo se entra' }],
        ['Los libros se pueden leer en el celular o en la computadora, sin descargarlos.', { d: 'dónde se leen' }],
        ['Sin internet, en cambio, no se puede abrir.', { d: 'qué pasa sin internet', rol: 'contraste' }],
        ['Esos textos se ven tanto en un teléfono como en una pantalla grande.', { sobra: 'red', con: 3, mas: 'que no hace falta descargarlos' }],
      ]),
    ],
    incompatibilidad: [
      E('huerto', 'El huerto escolar', 'la cosecha del huerto escolar', [
        ['Este año, el huerto escolar dio una cosecha abundante de habas.', { p: 1, d: 'cómo fue la cosecha' }],
        ['Los alumnos regaron las plantas todos los días.', { d: 'cómo las cuidaron' }],
        ['Las matas apenas dieron unas pocas vainas.', { sobra: 'inc', con: 1, w: 'apenas dieron unas pocas vainas', rr: 'una cosecha abundante' }],
        ['Sin embargo, una helada dañó algunas hojas.', { d: 'qué pasó con las hojas', rol: 'contraste' }],
      ]),
      E('comedor', 'El comedor del barrio', 'el comedor del barrio', [
        ['El comedor del barrio atiende de lunes a viernes.', { p: 1, d: 'qué días atiende' }],
        ['Todos los días de la semana, incluso el domingo, sirve almuerzos.', { sobra: 'inc', con: 1, w: 'incluso el domingo', rr: 'de lunes a viernes' }],
        ['Cada almuerzo cuesta tres soles.', { d: 'cuánto cuesta' }],
        ['Hasta el año pasado, atendía solo tres días.', { d: 'cómo era antes', rol: 'tiempo' }],
      ]),
      E('parque', 'El parque nuevo', 'el parque nuevo del barrio', [
        ['El parque nuevo del barrio se inauguró en agosto.', { p: 1, d: 'cuándo se inauguró' }],
        ['Tiene juegos para niños y una losa de fulbito.', { d: 'qué tiene' }],
        ['Aunque es pequeño, siempre está lleno por las tardes.', { d: 'cuándo se llena', rol: 'contraste' }],
        ['Las obras todavía no terminan y nadie puede entrar.', { sobra: 'inc', con: 1, w: 'todavía no terminan', rr: 'se inauguró en agosto' }],
        ['Lo cuidan los mismos vecinos, por turnos.', { d: 'quiénes lo cuidan', rol: 'nodicho' }],
      ]),
      E('tren', 'El tren a Cusco', 'el tren de Puno a Cusco', [
        ['El tren de Puno a Cusco sale tres veces por semana.', { p: 1, d: 'cuántas veces sale' }],
        ['El viaje dura unas diez horas.', { d: 'cuánto dura el viaje' }],
        ['Cada día de la semana parte uno hacia esa ciudad.', { sobra: 'inc', con: 1, w: 'Cada día de la semana', rr: 'tres veces por semana' }],
        ['A mitad de camino, se detiene en el abra La Raya.', { d: 'dónde se detiene', rol: 'nodicho' }],
        ['En temporada de lluvias, a veces cambia de horario.', { d: 'qué pasa en lluvias', rol: 'excepcion' }],
      ]),
    ],
    'tapar-y-releer': [
      E('vacunas', 'Las vacunas de la posta', 'la vacunación de los niños', [
        ['La posta vacuna a los niños los martes y jueves.', { p: 1, d: 'qué días vacuna' }],
        ['Los niños con fiebre esperan a estar sanos para vacunarse.', { d: 'quiénes esperan', rol: 'excepcion' }],
        ['Por eso, los padres deben avisar si el niño está con fiebre.', { d: 'qué deben avisar los padres', r: [[2, 'Por eso', 'Los niños con fiebre']] }],
        ['Dos días por semana se aplican las dosis en ese local.', { sobra: 'red', con: 1, mas: 'qué días: martes y jueves' }],
      ]),
      E('huancaina', 'La papa a la huancaína', 'cómo se prepara la papa a la huancaína', [
        ['Para preparar papa a la huancaína, se sancochan papas amarillas.', { p: 1, d: 'qué se sancocha' }],
        ['La salsa se hace licuando ají amarillo, queso y leche.', { d: 'cómo se hace la salsa' }],
        ['La papa amarilla también se usa para hacer puré.', { sobra: 'imp', fuera: 'de otro plato' }],
        ['Esa salsa se sirve encima de las papas, con huevo y aceituna.', { d: 'cómo se sirve', r: [[2, 'Esa salsa', 'La salsa']] }],
      ]),
      E('tablets', 'Las tablets de la biblioteca', 'el préstamo de tablets', [
        ['La biblioteca municipal presta tablets a los escolares.', { p: 1, d: 'qué presta la biblioteca' }],
        ['Cada préstamo dura dos horas, dentro de la sala.', { d: 'cuánto dura y dónde' }],
        ['Los menores de diez años deben venir con un adulto.', { d: 'quiénes vienen con un adulto', rol: 'excepcion' }],
        ['Para pedir una, se deja el carné escolar en el mostrador.', { d: 'qué se deja', r: [[1, 'pedir una', 'tablets']] }],
        ['Los equipos pueden llevarse a casa por una semana.', { sobra: 'inc', con: 2, w: 'llevarse a casa por una semana', rr: 'dentro de la sala' }],
      ]),
      E('luz', 'Leer con buena luz', 'la luz para leer', [
        ['Leer con poca luz cansa la vista y da dolor de cabeza.', { p: 1, d: 'qué causa leer con poca luz' }],
        ['Cuando no hay suficiente claridad, los ojos se cansan durante la lectura.', { sobra: 'red', con: 1, mas: 'que además da dolor de cabeza' }],
        ['Por eso, conviene leer cerca de una ventana o de una lámpara.', { d: 'dónde conviene leer', r: [[1, 'Por eso', 'poca luz']] }],
        ['Por ejemplo, el escritorio puede ponerse junto a la ventana.', { d: 'un caso concreto', rol: 'ejemplo' }],
        ['De noche, la luz blanca ayuda más que la amarilla.', { d: 'qué luz ayuda de noche', rol: 'tiempo' }],
      ]),
    ],
    'sin-criterio': [
      E('zorro', 'El zorro andino', 'el zorro andino', [
        ['El zorro andino caza de noche ratones y conejos silvestres.', { p: 1, d: 'qué caza' }],
        ['En muchas casas se crían animales en jaulas para vender su carne.', { sobra: 'imp', fuera: 'de la crianza en jaulas' }],
        ['De día, duerme escondido entre las rocas.', { d: 'qué hace de día', rol: 'tiempo' }],
        ['Su oído fino le permite oír a sus presas bajo la hierba.', { d: 'cómo oye a sus presas' }],
      ]),
      E('botiquin', 'El botiquín del colegio', 'el botiquín del colegio', [
        ['El botiquín del colegio está en la dirección y tiene gasas y curitas.', { p: 1, d: 'dónde está y qué tiene' }],
        ['Solo la enfermera puede dar pastillas.', { d: 'quién da pastillas', rol: 'excepcion' }],
        ['En cada aula, el delegado sabe dónde está la llave.', { d: 'quién sabe de la llave' }],
        ['Las vendas y los parches del colegio se guardan en la oficina del director.', { sobra: 'red', con: 1, mas: 'que están en un botiquín' }],
      ]),
      E('dibujo', 'El concurso de dibujo', 'el concurso de dibujo', [
        ['El concurso de dibujo cierra el viernes 20.', { p: 1, d: 'cuándo cierra' }],
        ['Hasta ese día, cada alumno puede presentar un solo dibujo.', { d: 'cuántos dibujos puede presentar', r: [[1, 'ese día', 'el viernes 20']] }],
        ['Los trabajos se recibirán hasta el viernes 27.', { sobra: 'inc', con: 1, w: 'hasta el viernes 27', rr: 'cierra el viernes 20' }],
        ['El tema de este año es el agua.', { d: 'cuál es el tema', rol: 'sinpal' }],
        ['Aunque no es obligatorio, se puede usar color.', { d: 'si se puede usar color', rol: 'contraste' }],
      ]),
      E('oca', 'La oca', 'la oca', [
        ['La oca se cosecha entre mayo y junio, cuando sus hojas se secan.', { p: 1, d: 'cuándo se cosecha' }],
        ['Después, se deja al sol varios días.', { d: 'qué se hace después', rol: 'tiempo' }],
        ['Así se vuelve más dulce y se puede comer sancochada.', { d: 'qué se logra', r: [[2, 'Así', 'se deja al sol']] }],
        ['La mashua y el olluco también son tubérculos andinos.', { sobra: 'imp', fuera: 'de otros tubérculos' }],
        ['También se come en mazamorra.', { d: 'otro modo de comerla', rol: 'sinpal' }],
      ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    impertinencia: ['impertinencia', 'impertinencia-examen'],
    redundancia: ['redundancia', 'redundancia-examen'],
    incompatibilidad: ['incompatibilidad', 'incompatibilidad-examen'],
    'tapar-y-releer': ['tapar', 'tapar-examen'],
    'sin-criterio': ['sin-criterio', 'sin-criterio-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  const PAPEL = { 'papel-1': 'impertinencia', 'papel-2': 'redundancia', 'papel-3': 'incompatibilidad', 'papel-4': 'tapar', 'papel-5': 'sin-criterio',
    'papel-6': 'redundancia-examen', 'papel-7': 'tapar-examen', 'papel-8': 'sin-criterio-examen' };

  function construir(rng, idea, examen) {
    const lista = BANCO[idea].filter(it => it.n === (examen ? 5 : 4)), it = rng.elegir(lista);
    const conCrit = idea !== 'sin-criterio';
    const lineas = it.o.map(x => `${x.n}. ${x.t}`).join(' ');
    const errores = it.o.filter(x => x.n !== it.s).map(x => Object.assign({ clave: `o${x.n}`, texto: `Oración ${x.n}` }, err(COD[papel(it, x.n)], siFuera(it, x.n))));
    const cods = errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${it.id}: códigos repetidos ${cods}`);
    return {
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${it.titulo}.`],
      pregunta: [`${lineas} ${conCrit ? `¿Qué oración se elimina por ${CRIT[it.crit]}?` : '¿Qué oración se debe eliminar?'}`],
      datos: DATOS[idea](it), correcta: `Oración ${it.s}`, clave: `o${it.s}`, errores,
      solucion: [[porque(it)], ['Las demás no sobran: sin cualquiera de ellas, algo se pierde.']],
      item: it.id,
    };
  }

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const tipo = (!o.idea && PAPEL[String(semilla)]) || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const pr = construir(rng, IDEA_DE[tipo], NIVEL[tipo] === 3);
    const alternativas = P.armarTexto({ correcta: { clave: pr.clave, texto: pr.correcta }, errores: pr.errores, rng });
    // Como en un examen, las alternativas van en el orden de las oraciones (1, 2, 3…): el orden no dice nada.
    alternativas.sort((a, b) => a.texto.localeCompare(b.texto)).forEach((a, i) => { a.letra = P.LETRAS[i]; });
    return {
      id: `${ID}#${semilla}`, variables: {}, enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas,
      solucion: pr.solucion, respuesta: { valor: pr.clave, texto: pr.correcta, unidad: '' },
      _datos: { idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo], item: pr.item, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Eliminación de oraciones', generar, TIPOS_POR_IDEA, NIVEL, TIPOS, BANCO, papel, COD };
});
