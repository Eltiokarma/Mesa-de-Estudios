/*
 * Generador «El texto y sus tipos»: práctica de las cinco ideas de razonamiento-verbal.tipologia-textual
 * (contenido/teoria/razonamiento-verbal/tipologia-textual.js; propuesta en docs/etapa12/propuesta-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['tipos-de-texto']) y en
 * Node.
 *
 * Regla 1 en verbal: la respuesta no la decide un texto escrito a mano, la calcula el código con el mismo motor de la
 * teoría. Cada texto del banco trae, por oración, qué hace (cuenta un suceso, muestra un rasgo, explica, da un dato,
 * toma partido, apoya la postura, cuenta lo que opinan otros); el código comprueba que un texto argumentativo tiene una
 * y solo una oración que toma partido, que la que organiza es del tipo del texto, que una respuesta literal está
 * escrita y que una inferencial no lo está. Textos propios; ninguno copia un examen ni un manual.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   normas-textualidad   textualidad (2) · textualidad-examen (3)     (cinco razones: funciona, sueltas, sin situación…)
 *   proposito            tipo (2) · tipo-examen (3)                    (los cuatro tipos · «El texto es, fundamentalmente,»)
 *   explicar-o-defender  partido (2) · partido-examen (3)              («En la k» o «Ninguna»)
 *   tipo-dominante       dominante (2) · dominante-examen (3)          (textos que mezclan secuencias)
 *   niveles              nivel (2) · nivel-examen (3)                  (cuál de cuatro o de cinco preguntas es de un nivel)
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV6, RV7, RV13, RV14, RV33, RV34, RV41, RV42, RV49,
 * RV50, RV57, RV58 y, hipótesis de la unidad, RVT1 a RVT11. Dos incorrectas de un problema no comparten código.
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
  const ID = 'tipos-de-texto';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const RESPALDO = { RV1: 'parcial', RV13: 'parcial', RV14: 'parcial', RV49: 'parcial' };
  const err = (id, explicacion) => ({ id, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: FUENTE });
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const limpio = s => s.toLowerCase();
  function lugar(t, s) {
    const i = limpio(t).indexOf(limpio(s));
    if (i < 0) return -1;
    const a = t[i - 1], d = t[i + s.length];
    return (a && /[\p{L}\d]/u.test(a)) || (d && /[\p{L}\d]/u.test(d)) ? -1 : i;
  }
  const may = s => s.replace(/^./, c => c.toUpperCase());

  // ---------------- Datos: las mismas líneas que la teoría ----------------
  const D1 = ['Un texto: sus oraciones forman un todo, tiene un propósito y se entiende en su situación.',
    'Situación: quién lo escribe, para quién, dónde y cuándo; el lugar donde está puede decirlo.'];
  const D_TIPOS = ['Narrativo: cuenta sucesos en el orden en que pasan.', 'Descriptivo: muestra cómo es algo concreto, rasgo por rasgo.',
    'Expositivo: informa o explica un tema: qué es, cómo funciona o por qué ocurre.', 'Argumentativo: el autor defiende una postura: propone, pide o valora algo.'];
  const D3 = ['Toma partido el autor que propone, pide o valora algo con sus propias palabras.',
    'Argumentativo: el autor toma partido y lo demás lo apoya. Expositivo: informa o explica, sin tomar partido.'];
  const D4 = D_TIPOS.concat(['Secuencia: trozo de un texto que cuenta, describe, explica o argumenta. El tipo lo da la que organiza a las demás.']);
  const D5 = ['Literal: la respuesta está escrita en el texto.', 'Inferencial: la respuesta no está escrita; se deduce uniendo partes del texto.',
    'Crítico: la pregunta pide juzgar el texto o lo que dice, con razones.'];

  // ---------------- Idea 1: el escrito, en su lugar ----------------
  function A(id, nombre, lugar0, de, para, cat, oraciones, por) {
    if (!['ok', 'suelto', 'sinsit'].includes(cat)) falla(`${id}: categoría`);
    if (cat === 'sinsit' && de && para) falla(`${id}: sin situación, pero con firma`);
    return { id, nombre, lugar: lugar0, de, para, cat, o: oraciones.map((t, j) => ({ t, n: j + 1 })), por, corto: oraciones.join(' ').split(/\s+/).length <= 8 };
  }
  const OP1 = { ok: 'Sí: en su lugar se entiende completo', bien: 'Sí: todas sus oraciones están bien escritas', suelto: 'No: sus oraciones no tratan de lo mismo',
    sinsit: 'No: falta saber quién, para quién o cuándo', corto: 'No: tiene demasiado pocas palabras', conect: 'No: no lleva ningún conector' };
  const claves1 = it => ['ok', 'bien', 'suelto', 'sinsit', it.corto ? 'corto' : 'conect'];
  const porque1 = it => `${it.cat === 'ok' ? 'Funciona' : 'No funciona'}: ${it.por}.`;
  const cod1 = (it, k) => (k === 'ok' ? (it.cat === 'suelto' ? 'RV7' : 'RV49') : { bien: 'RVT2', suelto: 'RVT5', sinsit: 'RVT4', corto: 'RVT1', conect: 'RVT3' }[k]);
  function siFuera1(it, k) {
    const Pq = porque1(it);
    switch (k) {
      case 'ok': return it.cat === 'suelto' ? `Es cierto que cada oración se entiende, pero juntas no dicen nada: ${it.por}.` : `Es cierto que se entiende lo que pide, pero no a quién ni de qué: ${it.por}.`;
      case 'bien': return `Es cierto que sus oraciones están bien escritas, pero eso no basta para que algo sea texto. ${Pq}`;
      case 'suelto': return `Bien que miraste si tratan de lo mismo, pero aquí sí: todo va hacia lo mismo. ${Pq}`;
      case 'sinsit': return `Bien que buscaste quién lo escribe y para quién, pero aquí lo dice su lugar. ${Pq}`;
      case 'corto': return `Es cierto que tiene pocas palabras, pero el largo no decide si algo es texto. ${Pq}`;
      default: return `Es cierto que no lleva conectores, pero un escrito corto no los necesita para tener sentido. ${Pq}`;
    }
  }

  // ---------------- Ideas 2 a 4: el motor de los tipos ----------------
  const TIPO = { narr: 'Narrativo', desc: 'Descriptivo', expo: 'Expositivo', arg: 'Argumentativo' };
  const TIPO_DE = { suc: 'narr', ras: 'desc', exp: 'expo', dat: 'expo', tom: 'arg' };
  const HACE = { suc: 'cuenta un suceso', ras: 'muestra cómo es algo', exp: 'explica cómo es o por qué pasa', dat: 'da un dato',
    tom: 'propone o pide algo', apo: 'apoya lo que se propone', cit: 'cuenta lo que otros opinan' };
  function X(id, titulo, sobre, lista, extra) {
    const ex = extra || {};
    const o = lista.map(([t, h, a], j) => Object.assign({ t, n: j + 1, h }, a || {}));
    o.forEach(x => {
      if (!HACE[x.h]) falla(`${id}: la ${x.n} hace «${x.h}»`);
      if (x.w && lugar(x.t, x.w) < 0) falla(`${id}: «${x.w}» no está en la ${x.n}`);
      if (x.h === 'tom' && !x.w) falla(`${id}: la ${x.n} toma partido sin su palabra`);
      if (x.porque && !/\b(porque|por eso)\b/i.test(x.t)) falla(`${id}: la ${x.n} sin «porque»`);
    });
    const tom = o.filter(x => x.h === 'tom'), cuenta = h => o.filter(x => x.h === h).length;
    if (tom.length > 1) falla(`${id}: dos oraciones toman partido`);
    const tipo = ex.tipo || (tom.length ? 'arg' : cuenta('suc') >= 2 ? 'narr' : cuenta('ras') >= 2 ? 'desc' : 'expo');
    if ((tipo === 'arg') !== (tom.length === 1)) falla(`${id}: argumentativo sin postura o al revés`);
    if (tipo !== 'arg' && cuenta('apo')) falla(`${id}: apoya una postura que no está`);
    if (tipo === 'narr' && cuenta('suc') < 2) falla(`${id}: narrativo con menos de dos sucesos`);
    if (tipo === 'desc' && (cuenta('ras') < 2 || cuenta('suc') || (cuenta('exp') && !ex.tipo))) falla(`${id}: descriptivo con sucesos`);
    if (tipo === 'expo' && !(cuenta('exp') + cuenta('dat'))) falla(`${id}: expositivo sin explicación`);
    const primero = h => (o.find(x => x.h === h) || {}).n;
    const eje = ex.eje || (tipo === 'arg' ? tom[0].n : tipo === 'narr' ? primero('suc') : tipo === 'desc' ? primero('ras') : primero('exp') || primero('dat'));
    if (TIPO_DE[o[eje - 1].h] !== tipo) falla(`${id}: la que organiza no es del tipo`);
    if (ex.alts && Object.keys(ex.alts).sort().join() !== 'arg,desc,expo,narr,x,xpor') falla(`${id}: alternativas del examen`);
    return { id, titulo, sobre, o, n: o.length, tipo, eje, tom: tom[0] || null, alts: ex.alts };
  }
  function organiza(tx) {
    if (tx.tipo === 'arg') return `la ${tx.tom.n} propone algo («${tx.tom.w}») y lo demás la apoya: defiende ${tx.sobre}`;
    if (tx.tipo === 'narr') return `el texto cuenta, en orden, ${tx.sobre}`;
    if (tx.tipo === 'desc') return `el texto muestra ${tx.sobre}, rasgo por rasgo`;
    return `el texto explica ${tx.sobre}, sin proponer ni pedir nada`;
  }
  const NINGUNA = { narr: 'Ninguna oración cuenta algo que pasa en un momento', desc: 'Ninguna oración muestra cómo es algo concreto', expo: 'Ninguna oración explica un tema en general' };
  const delTipo = (tx, T) => tx.o.find(x => x.n !== tx.eje && TIPO_DE[x.h] === T);
  function siFueraTipo(tx, T) {
    const Org = may(organiza(tx));
    if (T === 'arg') {
      const p = tx.o.find(x => x.porque), c = tx.o.find(x => x.h === 'cit');
      if (p) return `Es cierto que la ${p.n} usa «${/por eso/i.test(p.t) ? 'por eso' : 'porque'}», pero da una causa: nadie propone, pide ni valora algo. ${Org}.`;
      if (c) return `Es cierto que la ${c.n} trae una opinión, pero es de otros: el autor no toma partido. ${Org}.`;
      return `Bien que buscaste una postura, pero ninguna oración propone, pide ni valora algo. ${Org}.`;
    }
    const k = delTipo(tx, T);
    if (k) return `Es cierto que la ${k.n} ${HACE[k.h]}, pero no organiza el texto: ${organiza(tx)}.`;
    if (T === 'expo' && tx.tipo === 'desc') return `Es cierto que el texto informa, pero no explica un tema en general: muestra cómo es algo concreto. ${Org}.`;
    if (T === 'desc' && tx.tipo === 'expo') return `Es cierto que el texto dice cómo es algo, pero en general, como tema: no muestra una cosa concreta. ${Org}.`;
    return `Bien pensado, pero ${NINGUNA[T].replace(/^N/, 'n')}: ${organiza(tx)}.`;
  }
  function codigosTipo(tx) {
    const Y = tx.tipo, hay = h => tx.o.some(x => x.n !== tx.eje && x.h === h), cifra = tx.o.some(x => x.cifra || x.h === 'dat');
    const cand = {
      arg: ['RV33'],
      expo: Y === 'arg' ? ['RV14'] : Y === 'desc' ? ['RVT7'] : [cifra && 'RV41', hay('exp') && 'RV57', 'RVT6', 'RVT11'],
      narr: [hay('suc') && (Y === 'arg' || Y === 'expo' ? 'RV13' : 'RVT8'), 'RVT6', 'RVT11'],
      desc: [hay('ras') && (Y === 'narr' ? 'RVT8' : 'RV57'), Y === 'expo' && 'RVT7', 'RVT6', 'RVT11'],
    };
    const usados = new Set(), out = {};
    for (const T of ['arg', 'expo', 'narr', 'desc']) {
      if (T === Y) continue;
      const c = cand[T].filter(Boolean).find(k => !usados.has(k));
      if (!c) falla(`${tx.id}: sin código libre`);
      usados.add(c); out[T] = c;
    }
    return out;
  }
  const porqueTipo = tx => `${may(organiza(tx))}: es ${TIPO[tx.tipo].toLowerCase()}.`;
  function razonTipo(tx, T) {
    const k = delTipo(tx, T);
    if (T === 'arg') return 'nadie propone ni pide nada';
    if (k) return `la ${k.n} ${HACE[k.h]}, pero no organiza el texto`;
    return { narr: 'no cuenta nada que pase', desc: 'no se detiene en cómo es algo concreto', expo: 'no explica un tema en general' }[T];
  }
  // Idea 3: en qué oración toma partido el autor.
  const LECT3 = { exp: 'explica', por: 'da una causa', dat: 'da un dato', apo: 'apoya la postura', cit: 'cuenta lo que opinan otros', suc: 'cuenta un suceso', ras: 'muestra un rasgo' };
  function codigos3(tx) {
    const usados = new Set(tx.tom ? ['RV14'] : []), out = {};
    const cand = x => (x.h === 'cit' ? ['RV50'] : x.h === 'apo' ? ['RV42', 'RV41', 'RV57'] : x.h === 'dat' ? ['RV41', 'RV57', 'RV42']
      : x.porque ? ['RV33', 'RV7', 'RV57'] : x.h === 'exp' ? ['RV7', 'RV33', 'RV57'] : ['RV57', 'RVT11']);
    for (const x of tx.o) {
      if (x.h === 'tom') continue;
      const c = cand(x).find(k => !usados.has(k));
      if (!c) falla(`${tx.id}: sin código libre para la ${x.n}`);
      usados.add(c); out[x.n] = c;
    }
    return out;
  }
  const valora = w => /^(es|lo mejor|es urgente|es injusto|necesita)/i.test(w);
  function siFuera3(tx, x) {
    const e = tx.tom, fin = e ? ` Toma partido la ${e.n}: «${e.w}».` : ' Nadie propone, pide ni valora algo: el texto explica.';
    if (x.h === 'cit') return `Es cierto que en la ${x.n} hay una opinión, pero es de otros: el autor solo cuenta lo que ellos piensan.${fin}`;
    if (x.h === 'apo') return `Bien visto que la ${x.n} va con la postura, pero es una razón que la apoya, no la propuesta.${fin}`;
    if (x.h === 'dat') return `Es cierto que la ${x.n} trae un dato, pero un dato solo informa: no propone ni valora nada.${fin}`;
    if (x.porque) return `Es cierto que la ${x.n} da una razón con «${/por eso/i.test(x.t) ? 'por eso' : 'porque'}», pero es la causa de un hecho, no una postura.${fin}`;
    return `Es cierto que la ${x.n} dice algo importante, pero solo explica: no propone, no pide ni valora.${fin}`;
  }
  const resp3 = tx => (tx.tom ? `En la ${tx.tom.n}` : 'Ninguna');
  const porque3 = tx => (tx.tom ? `La ${tx.tom.n} toma partido: «${tx.tom.w}» es del autor y ${valora(tx.tom.w) ? 'valora' : 'propone o pide'} algo; las demás informan o lo apoyan.`
    : 'Ninguna oración propone, pide ni valora algo: el texto explica, aunque use causas, cifras u opiniones de otros.');

  // ---------------- Idea 5: niveles de lectura ----------------
  const NIVEL = { lit: 'Literal', inf: 'Inferencial', crit: 'Crítico' };
  const NIVEL_M = { lit: 'literal', inf: 'inferencial', crit: 'crítico' };
  function N(id, titulo, oraciones, preguntas) {
    const o = oraciones.map((t, j) => ({ t, n: j + 1 }));
    const q = preguntas.map(([t, nivel, a], j) => Object.assign({ t, nivel, j }, a));
    q.forEach(p => {
      if (!NIVEL[p.nivel] || !/^¿.+\?$/.test(p.t)) falla(`${id}: pregunta «${p.t}»`);
      if (p.nivel === 'lit' && (!o[p.en - 1] || lugar(o[p.en - 1].t, p.w) < 0)) falla(`${id}: «${p.w}» no está escrito`);
      if (p.nivel === 'inf') {
        if (!(p.une && p.une.every(k => o[k - 1]) && p.deduce)) falla(`${id}: inferencial sin lo que une`);
        const nucleo = (p.deduce.split(':')[1] || p.deduce).trim();
        if (o.some(x => limpio(x.t).includes(limpio(nucleo)))) falla(`${id}: «${p.deduce}» está escrito`);
      }
      if (p.nivel === 'crit' && !p.juicio) falla(`${id}: crítica sin juicio`);
    });
    return { id, titulo, o, n: o.length, q };
  }
  const unidas = p => (p.une.length === 1 ? `la ${p.une[0]}` : `la ${p.une[0]} y la ${p.une[1]}`);
  function porqueN(p) {
    if (p.nivel === 'lit') return `La respuesta está escrita en la ${p.en}: «${p.w}». Es literal.`;
    if (p.nivel === 'inf') return `No está escrita: se deduce de ${unidas(p)}. ${may(p.deduce)}. Es inferencial.`;
    return `Pide juzgar ${p.juicio}, con razones: el texto no lo decide. Es crítica.`;
  }
  const porQue = p => /^¿Por qué/i.test(p.t);
  function codN(p, k) {
    if (p.nivel === 'lit') return k === 'inf' ? 'RV6' : 'RVT9';
    if (p.nivel === 'inf') return k === 'lit' ? 'RV58' : porQue(p) ? 'RVT9' : 'RVT10';
    return k === 'lit' ? 'RV34' : 'RVT10';
  }
  function siFueraN(p, k) {
    if (p.nivel === 'lit') return k === 'inf' ? `Es cierto que la pregunta parece pedir algo más, pero la respuesta está escrita en la ${p.en}: «${p.w}».`
      : `Es cierto que ${porQue(p) ? 'empieza con «por qué»' : 'parece difícil'}, pero no pide juzgar nada: la respuesta está escrita en la ${p.en}.`;
    if (p.nivel === 'inf') return k === 'lit' ? `Es cierto que ${unidas(p)} ${p.une.length > 1 ? 'hablan' : 'habla'} de eso, pero no lo dice: hay que deducirlo. ${may(p.deduce)}.`
      : `Es cierto que la respuesta no está escrita, pero no hay que juzgar nada: se deduce de ${unidas(p)}.`;
    return k === 'lit' ? `Es cierto que el texto habla de eso, pero la pregunta no pide un dato: pide juzgar ${p.juicio}.`
      : `Es cierto que hay que ir más allá de lo escrito, pero no basta deducir: la pregunta pide juzgar ${p.juicio}.`;
  }

  // ---------------- El banco ----------------
  const BANCO = {
    'normas-textualidad': [
      A('venta', 'Se vende', 'Ventana de una casa de Ayaviri', 'la familia', 'quien pasa', 'ok', ['Se vende queso y leche fresca.'],
        'en la ventana, avisa a quien pasa que allí se compra queso y leche'),
      A('partido', 'Partido suspendido', 'Grupo del equipo de vóley', 'la profesora Ana', 'las jugadoras', 'ok',
        ['El partido de mañana se suspende por la lluvia.', 'Lo jugaremos el sábado a las diez.'], 'la profesora avisa a sus jugadoras qué pasa con el partido y cuándo se juega'),
      A('padres', 'Aviso a los padres', 'Puerta de la dirección', 'la dirección', 'los padres de familia', 'suelto',
        ['El cóndor vuela sobre los Andes.', 'La pizarra del aula es verde.', 'Mi abuela teje chompas.'], 'el cóndor, la pizarra y la abuela no son un mismo asunto'),
      A('fiesta', 'La fiesta', 'Grupo de 1.º C', 'Lucía', 'sus compañeros', 'suelto',
        ['La fiesta de Lucía fue el año pasado.', 'Las fiestas patrias son en julio.', 'En la fiesta del pueblo se baila morenada.'], 'las tres dicen «fiesta», pero cada una habla de otra'),
      A('bus', 'La hoja del bus', 'Hoja encontrada en el bus', '', '', 'sinsit', ['Ya está listo.', 'Recógelo el martes.'],
        'no se sabe qué está listo, quién lo dice ni dónde recogerlo'),
      A('julio', 'El mensaje a Julio', 'Número desconocido', 'un número sin nombre', '', 'sinsit', ['Al final no se pudo.', 'Mejor lo vemos otro día.'],
        'Julio no sabe quién le escribe ni qué es lo que no se pudo'),
    ],
    proposito: [
      X('perro', 'El perro de Iván', 'cómo se escapó y apareció el perro de Iván', [
        ['Ayer, el perro de Iván se escapó por la puerta abierta.', 'suc'], ['Iván lo buscó por todo el barrio.', 'suc'],
        ['Lo encontró en la plaza, jugando con unos niños.', 'suc']]),
      X('plaza', 'La plaza de mi pueblo', 'cómo es la plaza del pueblo', [
        ['La plaza es cuadrada y tiene una pileta en el centro.', 'ras'], ['Alrededor hay bancas de piedra y árboles de molle.', 'ras'],
        ['La iglesia, de piedra gris, ocupa todo un lado.', 'ras']]),
      X('quinua', 'La quinua', 'qué es la quinua y cómo se prepara', [
        ['La quinua es un grano andino con mucha proteína.', 'exp'], ['Crece bien en el frío y con poca agua.', 'exp'],
        ['Antes de cocinarla, se lava para quitarle su sabor amargo.', 'exp']]),
      X('tachos', 'Tachos en el patio', 'que el colegio ponga tachos para separar la basura', [
        ['El colegio debería poner tachos para separar la basura.', 'tom', { w: 'debería' }], ['Así, el plástico iría al reciclaje.', 'apo'],
        ['El patio quedaría más limpio.', 'apo']]),
      X('cosecha', 'La primera cosecha', 'la primera cosecha de Elena', [
        ['En marzo, Elena sembró habas en el huerto del colegio.', 'suc'], ['Las regó cada mañana antes de clases.', 'suc'],
        ['En julio cosechó dos bolsas y las repartió en su aula.', 'suc']],
        { alts: { narr: 'el relato de la primera cosecha de Elena', desc: 'la descripción del huerto del colegio', expo: 'una explicación de cómo crecen las habas',
          arg: 'la defensa de tener huertos en los colegios', x: 'el relato de cómo Elena regaba las habas cada mañana antes de clases', xpor: 'el riego es un momento del relato, no todo' } }),
      X('poncho', 'El poncho del abuelo', 'cómo es el poncho del abuelo', [
        ['El poncho del abuelo es de lana gruesa, de color vino.', 'ras'], ['Tiene franjas negras en los bordes.', 'ras'],
        ['En el cuello, unos flecos cortos caen sobre los hombros.', 'ras']],
        { alts: { narr: 'el relato de cómo el abuelo tejió su poncho', desc: 'la descripción del poncho del abuelo', expo: 'una explicación de cómo se teje un poncho',
          arg: 'la defensa de vestir ponchos', x: 'la descripción de los flecos del poncho', xpor: 'los flecos son una parte del poncho' } }),
      X('nevados', 'Los nevados', 'qué es un nevado y qué da', [
        ['Un nevado es una montaña con nieve todo el año.', 'exp'], ['La nieve se mantiene: arriba hace frío incluso en verano.', 'exp'],
        ['Al derretirse poco a poco, da agua a los ríos.', 'exp']],
        { alts: { narr: 'el relato de una subida a un nevado', desc: 'la descripción de un nevado de Puno', expo: 'una explicación de qué es un nevado',
          arg: 'la defensa de cuidar los nevados', x: 'una explicación de cómo nacen los ríos', xpor: 'los ríos se nombran, pero el texto trata de los nevados' } }),
      X('deporte', 'Más horas de deporte', 'que se den más horas de deporte', [
        ['Los colegios tendrían que dar tres horas de deporte por semana.', 'tom', { w: 'tendrían que' }], ['Con dos horas, muchos alumnos casi no se mueven.', 'apo'],
        ['El deporte ayuda a dormir mejor y a concentrarse.', 'apo']],
        { alts: { narr: 'el relato de una semana con solo dos horas de deporte', desc: 'la descripción de la cancha del colegio', expo: 'una explicación de cómo se juega vóley',
          arg: 'la defensa de dar más horas de deporte', x: 'una queja contra los profesores de deporte', xpor: 'no critica a los profesores: pide más horas' } }),
    ],
    'explicar-o-defender': [
      X('techo', 'El patio techado', 'que se techen los recreos de lluvia', [
        ['El patio se moja cada vez que llueve.', 'dat'], ['Hay que techar una parte para los recreos de lluvia.', 'tom', { w: 'Hay que' }],
        ['Así, nadie tendría que quedarse en el aula.', 'apo']]),
      X('truchas', 'Las truchas del lago', 'cómo se crían las truchas del lago', [
        ['Las truchas llegaron al lago Titicaca hace muchos años.', 'dat'], ['Se crían en jaulas que flotan cerca de la orilla.', 'exp'],
        ['Muchos pescadores dicen que son más fáciles de vender que el carachi.', 'cit']]),
      X('recreo', 'La biblioteca en el recreo', 'que la biblioteca abra en el recreo', [
        ['Lo mejor sería abrir la biblioteca en el recreo.', 'tom', { w: 'Lo mejor sería' }], ['Muchos alumnos quieren leer y no tienen tiempo.', 'apo'],
        ['Algunos profesores dicen que el recreo es para jugar.', 'cit']]),
      X('cometas', 'Las cometas de agosto', 'que la municipalidad organice un concurso de cometas', [
        ['En agosto, muchos niños hacen volar cometas.', 'dat'], ['Se elige ese mes porque sopla viento fuerte casi todas las tardes.', 'exp', { porque: true }],
        ['La municipalidad debería organizar un concurso de cometas.', 'tom', { w: 'debería' }]]),
      X('bebedero', 'El agua del bebedero', 'que se revise el agua del bebedero', [
        ['El bebedero del patio funciona desde hace un mes.', 'dat'], ['Algunos padres dicen que el agua sabe a cloro.', 'cit'],
        ['La dirección debe revisarla cada semana.', 'tom', { w: 'debe' }], ['Así, todos sabríamos que es segura.', 'apo']]),
      X('pututo', 'El sonido del pututo', 'qué es el pututo y cómo suena', [
        ['El pututo es una trompeta hecha con una concha de mar.', 'exp'], ['Suena fuerte porque la concha guía el aire en espiral.', 'exp', { porque: true }],
        ['En muchas comunidades se usa para llamar a reunión.', 'dat'], ['Algunos músicos dicen que es el instrumento más antiguo de los Andes.', 'cit']]),
      X('buses', 'Más buses', 'que la empresa ponga más buses', [
        ['La empresa debería poner más buses a la hora de salida.', 'tom', { w: 'debería' }], ['A las dos, los buses pasan llenos y no paran.', 'apo'],
        ['Hoy salen ocho buses por hora.', 'dat', { cifra: true }], ['Los choferes dicen que no hay más unidades.', 'cit']]),
      X('feria', 'La feria de ciencias', 'que haya una feria de ciencias en cada semestre', [
        ['La feria de ciencias se hace solo una vez al año.', 'dat'], ['Muchos grupos no alcanzan a terminar sus proyectos.', 'apo'],
        ['Algunos profesores opinan que dos ferias serían demasiado.', 'cit'], ['Propongo hacer una feria en cada semestre.', 'tom', { w: 'Propongo' }]]),
    ],
    'tipo-dominante': [
      X('bancas', 'Las bancas del parque', 'que el parque tenga más bancas', [
        ['El domingo, la abuela Rosa no encontró dónde sentarse en el parque.', 'suc'], ['Se quedó parada media hora, esperando a su nieto.', 'suc'],
        ['El parque necesita más bancas para los mayores.', 'tom', { w: 'necesita' }]]),
      X('lancha', 'La lancha del tío', 'el viaje de Mario en la lancha de su tío', [
        ['Al amanecer, Mario subió a la lancha de su tío.', 'suc'], ['El lago estaba quieto y brillaba como un vidrio.', 'ras'],
        ['Navegaron hasta la isla y volvieron con la red llena.', 'suc']]),
      X('trucha', 'Cómo respira la trucha', 'cómo respira la trucha y qué agua necesita', [
        ['La trucha respira con branquias que sacan el oxígeno del agua.', 'exp'], ['Necesita agua fría y limpia para vivir.', 'exp'],
        ['Una vez, en un río turbio, Juan no pescó ninguna.', 'suc']]),
      X('adobe', 'La casa de adobe', 'cómo es la casa de adobe de la tía', [
        ['La casa de mi tía es de adobe, con paredes muy gruesas.', 'ras'], ['Las ventanas son pequeñas y tienen marcos azules.', 'ras'],
        ['Por dentro es tibia porque el adobe guarda el calor del día.', 'exp', { porque: true }], ['En el patio hay un horno de barro.', 'ras']], { tipo: 'desc' }),
      X('cancha', 'La cancha de tierra', 'que se ponga pasto sintético en la cancha', [
        ['Cuando llueve, la cancha del colegio se vuelve un barrial.', 'dat'], ['El martes, el partido de 4.º se suspendió por eso.', 'suc'],
        ['Algunos alumnos dicen que igual les gusta jugar en tierra.', 'cit'], ['La dirección debería poner pasto sintético.', 'tom', { w: 'debería' }]],
        { alts: { narr: 'el relato del partido de 4.º que se suspendió el martes', desc: 'la descripción de la cancha del colegio', expo: 'una explicación de cómo se forma el barro',
          arg: 'la defensa de poner pasto sintético en la cancha', x: 'una queja contra los alumnos de 4.º', xpor: 'no critica a los alumnos: pide algo a la dirección' } }),
      X('apagon', 'La noche sin luz', 'la noche en que se cortó la luz del barrio', [
        ['El viernes, a las ocho de la noche, se cortó la luz en todo el barrio.', 'suc'], ['La calle quedó oscura, y solo se veían las estrellas.', 'ras'],
        ['Los vecinos sacaron velas y conversaron en la puerta.', 'suc'], ['A las diez volvió la luz, y todos aplaudieron.', 'suc']],
        { alts: { narr: 'el relato de una noche sin luz en el barrio', desc: 'la descripción de la calle oscura del barrio en una noche sin luz', expo: 'una explicación de por qué se corta la luz',
          arg: 'la defensa de tener velas en casa', x: 'la descripción de las estrellas del barrio', xpor: 'las estrellas son un detalle del relato' } }),
      X('ichu', 'El ichu', 'qué es el ichu y para qué sirve', [
        ['El ichu es una paja dura que crece en la puna.', 'exp'], ['Aguanta el frío y casi no necesita agua.', 'exp'],
        ['El año pasado, en Mazocruz, las alpacas comieron ichu todo el invierno.', 'suc'], ['Con él también se techan casas y se hacen sogas.', 'exp']],
        { alts: { narr: 'el relato de un invierno en Mazocruz', desc: 'la descripción de una casa con techo de ichu', expo: 'una explicación de qué es el ichu y sus usos',
          arg: 'la defensa de techar las casas con ichu', x: 'una explicación de qué comen las alpacas en invierno', xpor: 'las alpacas se nombran, pero el texto trata del ichu' } }),
      X('tienda', 'La tienda de don Lucho', 'cómo es la tienda de don Lucho', [
        ['La tienda de don Lucho es angosta y huele a pan.', 'ras'], ['Las repisas llegan hasta el techo y están llenas de latas.', 'ras'],
        ['Junto a la puerta hay un balde con choclos y una balanza vieja.', 'ras'], ['Don Lucho abre a las seis de la mañana.', 'dat', { cifra: true }]],
        { alts: { narr: 'el relato de un día en la tienda', desc: 'la descripción de la tienda de don Lucho', expo: 'una explicación de cómo se atiende una tienda',
          arg: 'la defensa de comprar en las tiendas del barrio', x: 'la descripción del balde con choclos y la balanza vieja de don Lucho', xpor: 'el balde y la balanza son una parte de la tienda' } }),
    ],
    niveles: [
      N('lentes', 'La campaña de lentes', ['El 20 de junio, un grupo de oculistas revisará gratis la vista de los escolares.',
        'Atenderán de nueve a una, en el patio de la posta.', 'Quien necesite lentes los recibirá a mitad de precio.'], [
        ['¿Qué día vendrán los oculistas?', 'lit', { en: 1, w: 'El 20 de junio' }],
        ['¿Dónde atenderán los oculistas?', 'lit', { en: 2, w: 'en el patio de la posta' }],
        ['¿Cuánto pagará por unos lentes de 80 soles quien los necesite?', 'inf', { une: [3], deduce: 'cuarenta soles: la mitad de ochenta' }],
        ['¿Es buena idea revisar la vista en la posta del barrio?', 'crit', { juicio: 'si conviene revisar así la vista de los escolares' }]]),
      N('ceramica', 'El taller de cerámica', ['El taller de cerámica empieza el lunes y dura cuatro semanas.', 'Se reúne dos veces por semana, en la tarde.',
        'Cada alumno hará una olla y un torito.'], [
        ['¿Cuánto tiempo dura el taller?', 'lit', { en: 1, w: 'cuatro semanas' }],
        ['¿Qué hará cada alumno en el taller?', 'lit', { en: 3, w: 'una olla y un torito' }],
        ['¿Cuántas veces se reunirá el taller en total?', 'inf', { une: [1, 2], deduce: 'ocho: dos veces por semana durante cuatro semanas' }],
        ['¿Es suficiente un mes para aprender cerámica?', 'crit', { juicio: 'si un mes alcanza para aprender' }]]),
      N('comedor', 'El comedor escolar', ['Desde mayo, el comedor sirve almuerzo a los alumnos que viven lejos.',
        'El almuerzo cuesta un sol, y es gratis para los de primer año.', 'Se sirve de lunes a viernes, a la una.', 'El menú cambia cada día y siempre trae fruta.'], [
        ['¿A qué hora se sirve el almuerzo?', 'lit', { en: 3, w: 'a la una' }],
        ['¿Cuánto cuesta el almuerzo?', 'lit', { en: 2, w: 'un sol' }],
        ['¿Cuánto paga en una semana un alumno de segundo?', 'inf', { une: [2, 3], deduce: 'cinco soles: un sol por cada día de clases' }],
        ['¿Es justo que solo los de primer año no paguen?', 'crit', { juicio: 'si es justo cobrar a unos y a otros no' }],
        ['¿Es un buen menú el que trae fruta todos los días de la semana?', 'crit', { juicio: 'si el menú es bueno' }]]),
      N('carrera', 'La carrera de bicicletas', ['El domingo habrá una carrera de bicicletas alrededor de la plaza.',
        'Pueden correr niños y jóvenes de diez a diecisiete años.', 'Cada vuelta mide un kilómetro, y la carrera es de cinco vueltas.',
        'Los ganadores recibirán medallas y una bicicleta nueva.'], [
        ['¿Qué día se hará la carrera de bicicletas?', 'lit', { en: 1, w: 'El domingo' }],
        ['¿Cuántos kilómetros recorre cada corredor?', 'inf', { une: [3], deduce: 'cinco: cinco vueltas de un kilómetro cada una' }],
        ['¿Puede correr un joven de dieciocho años?', 'inf', { une: [2], deduce: 'no: el límite es de diecisiete años' }],
        ['¿Es un buen premio una bicicleta nueva?', 'crit', { juicio: 'si el premio va bien con la carrera' }],
        ['¿Es seguro correr alrededor de la plaza?', 'crit', { juicio: 'si la plaza es un lugar seguro para correr' }]]),
    ],
  };
  // El nivel que pide la hoja de examen de cada texto de niveles (el que tiene una sola pregunta).
  BANCO.niveles[0].pide = 'crit'; BANCO.niveles[1].pide = 'inf'; BANCO.niveles[2].pide = 'inf'; BANCO.niveles[3].pide = 'lit';

  const TIPOS_POR_IDEA = {
    'normas-textualidad': ['textualidad', 'textualidad-examen'],
    proposito: ['tipo', 'tipo-examen'],
    'explicar-o-defender': ['partido', 'partido-examen'],
    'tipo-dominante': ['dominante', 'dominante-examen'],
    niveles: ['nivel', 'nivel-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  const PAPEL = { 'papel-1': 'textualidad', 'papel-2': 'tipo', 'papel-3': 'partido', 'papel-4': 'dominante', 'papel-5': 'nivel',
    'papel-6': 'tipo-examen', 'papel-7': 'partido-examen', 'papel-8': 'nivel-examen' };
  const lineas = it => it.o.map(x => `${x.n}. ${x.t}`).join(' ');
  // Qué ítems sirven a cada tipo: el de nivel 2 usa los sin alternativas de examen; el de examen, los que las traen.
  const delTipoItems = (idea, examen) => {
    const b = BANCO[idea];
    if (idea === 'normas-textualidad') return examen ? b.filter((_, k) => k % 2 === 1) : b.filter((_, k) => k % 2 === 0);
    if (idea === 'proposito' || idea === 'tipo-dominante') return b.filter(it => !!it.alts === examen);
    if (idea === 'explicar-o-defender') return b.filter(it => (it.n === 4) === examen);
    return b.filter(it => (it.q.length === 5) === examen);
  };

  function construir(rng, tipo) {
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = rng.elegir(delTipoItems(idea, examen)), pre = examen ? 'Pregunta del simulacro. ' : '';
    if (idea === 'normas-textualidad') {
      const errores = claves1(it).filter(k => k !== it.cat).map(k => Object.assign({ clave: k, texto: OP1[k] }, err(cod1(it, k), siFuera1(it, k))));
      return { enunciado: [`${pre}${it.nombre}. ${it.lugar}.${it.de ? ` De: ${it.de}.` : ''}${it.para ? ` Para: ${it.para}.` : ''}`],
        pregunta: [`${lineas(it)} ¿Este escrito funciona como texto? ¿Por qué?`], datos: D1, correcta: OP1[it.cat], clave: it.cat, errores,
        solucion: [[porque1(it)]], item: it.id, orden: claves1(it) };
    }
    if (idea === 'proposito' || idea === 'tipo-dominante') {
      const datos = idea === 'proposito' ? D_TIPOS : D4;
      if (examen) {
        const errores = ['narr', 'desc', 'expo', 'arg', 'x'].filter(k => k !== it.tipo).map(k => Object.assign({ clave: k, texto: it.alts[k] },
          err(k === 'x' ? (it.tipo === 'arg' ? 'RV33' : 'RV1') : codigosTipo(it)[k], `Es cierto que el texto tiene algo de eso, pero ${k === 'x' ? it.alts.xpor : razonTipo(it, k)}. ${porqueTipo(it)}`)));
        return { enunciado: [`${pre}${it.titulo}.`], pregunta: [`${lineas(it)} El texto es, fundamentalmente,`], datos, correcta: it.alts[it.tipo], clave: it.tipo, errores,
          solucion: [[porqueTipo(it)]], item: it.id };
      }
      const cod = codigosTipo(it);
      const errores = ['narr', 'desc', 'expo', 'arg'].filter(k => k !== it.tipo).map(k => Object.assign({ clave: k, texto: TIPO[k] }, err(cod[k], siFueraTipo(it, k))));
      return { enunciado: [`${pre}${it.titulo}.`], pregunta: [`${lineas(it)} ${idea === 'proposito' ? '¿Qué tipo de texto es, según su propósito?' : '¿Qué tipo de texto domina?'}`],
        datos, correcta: TIPO[it.tipo], clave: it.tipo, errores, solucion: [[porqueTipo(it)]], item: it.id, orden: ['narr', 'desc', 'expo', 'arg'] };
    }
    if (idea === 'explicar-o-defender') {
      const cod = codigos3(it);
      const errores = it.o.filter(x => x.h !== 'tom').map(x => Object.assign({ clave: `o${x.n}`, texto: `En la ${x.n}` }, err(cod[x.n], siFuera3(it, x))));
      if (it.tom) errores.push(Object.assign({ clave: 'ninguna', texto: 'Ninguna' }, err('RV14', `Es cierto que casi todo el texto informa, pero la ${it.tom.n} toma partido: «${it.tom.w}» ${valora(it.tom.w) ? 'valora' : 'propone o pide'} algo.`)));
      return { enunciado: [`${pre}${it.titulo}.`], pregunta: [`${lineas(it)} ¿En qué oración toma partido el autor?`], datos: D3, correcta: resp3(it),
        clave: it.tom ? `o${it.tom.n}` : 'ninguna', errores, solucion: [[porque3(it)]], item: it.id, orden: it.o.map(x => `o${x.n}`).concat('ninguna') };
    }
    // niveles
    {
      const pide = it.pide, una = it.q.find(p => p.nivel === pide);
      if (it.q.filter(p => p.nivel === pide).length !== 1) falla(`${it.id}: una sola de nivel ${pide}`);
      // El código de quien elige una pregunta de otro nivel: candidatos por (su nivel, el pedido), sin repetir.
      const CAND = { lit: { inf: ['RV58', 'RVT9', 'RVT10'], crit: ['RVT9', 'RV34', 'RVT10'] }, inf: { lit: ['RV6', 'RVT9'], crit: ['RVT10', 'RVT9', 'RV34'] },
        crit: { lit: ['RVT9', 'RV34', 'RV6'], inf: ['RVT10', 'RVT9', 'RV58'] } };
      const usados = new Set(), codDe = p => { const c = CAND[pide][p.nivel].find(k => !usados.has(k)); if (!c) falla(`${it.id}: sin código libre`); usados.add(c); return c; };
      const errores = it.q.filter(p => p !== una).map(p => Object.assign({ clave: `q${p.j}`, texto: p.t }, err(codDe(p),
        `Es cierto que es una buena pregunta, pero es de nivel ${NIVEL_M[p.nivel]}: ${porqueN(p).replace(/ Es (literal|inferencial|crítica)\.$/, '')}`)));
      return { enunciado: [`${pre}${it.titulo}.`], pregunta: [`${lineas(it)} ¿Cuál de estas preguntas es de nivel ${NIVEL_M[pide]}?`], datos: D5, correcta: una.t,
        clave: `q${una.j}`, errores, solucion: [[porqueN(una)]], item: it.id };
    }
  }

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const tipo = (!o.idea && PAPEL[String(semilla)]) || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const pr = construir(rng, tipo);
    const cods = pr.errores.map(e => e.id);
    if (new Set(cods).size !== cods.length) falla(`${pr.item}: códigos repetidos ${cods}`);
    const alternativas = P.armarTexto({ correcta: { clave: pr.clave, texto: pr.correcta }, errores: pr.errores, rng });
    // Con un juego fijo de alternativas (tipos, niveles, oraciones), van en su orden natural, como en un examen: el
    // orden no dice nada. Las frases del examen y las preguntas quedan barajadas.
    if (pr.orden) alternativas.sort((a, b) => pr.orden.indexOf(a.valor) - pr.orden.indexOf(b.valor)).forEach((a, i) => { a.letra = P.LETRAS[i]; });
    return {
      id: `${ID}#${semilla}`, variables: {}, enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas,
      solucion: pr.solucion, respuesta: { valor: pr.clave, texto: pr.correcta, unidad: '' },
      _datos: { idea: IDEA_DE[tipo], tipo, nivel: NIVEL_T[tipo], item: pr.item, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'El texto y sus tipos', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
