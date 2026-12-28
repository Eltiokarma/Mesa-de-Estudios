/*
 * Teoría de «El texto y sus tipos» (razonamiento-verbal.tipologia-textual). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 12, docs/plan-calidad.md §7), con
 * la propuesta de docs/etapa12/propuesta-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. normas-textualidad   «Qué hace que algo sea texto»        rehecha el 3 dic (conserva su id)
 *   2. proposito            «El propósito decide el tipo»        rehecha (conserva su id)
 *   3. explicar-o-defender  «Explicar o defender una postura»    nueva
 *   4. tipo-dominante       «Varias secuencias, un tipo»          nueva
 *   5. niveles              «Tres niveles de lectura»            rehecha (conserva su id)
 * Primera unidad de la rama «Comprensión de lectura»: no pide ninguna. No usa «tesis», «argumento» (Textos
 * argumentativos), «emisor», «destinatario» (Texto y contexto), «idea principal» (Tema e idea principal), «inferencia»
 * ni «conclusión» (Inferencias), «coherencia» ni «cohesión» (Cohesión y coherencia): dice «forman un todo», «quién lo
 * escribe y para quién», «se deduce».
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen ni un manual. San Marcos pregunta la intención y la estructura
 * («El texto es, fundamentalmente, …»); el nivel 3 de las ideas 2 y 4 sigue esa forma. La forma de la UNI («¿qué tipo
 * de texto es?», «la pregunta es de nivel…») va como hipótesis: en el repo no hay examen de verbal de la UNI.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: decir si un escrito funciona como texto, qué tipo es por su propósito (y por la secuencia que organiza
 *   cuando mezcla varias), si el autor toma partido, y de qué nivel es una pregunta de lectura.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: toca una oración y dice qué hace; elige el tipo, la oración que toma partido o el nivel.
 *   Orden de atención: 1.º el soporte (quién escribe y para quién) · 2.º la oración tocada · 3.º la lectura (qué hace
 *   esa oración) · acción: tocar otra versión, otra oración u otra pregunta.
 *   Estados: la oración tocada o la que responde (turquesa) · la que apoya o engaña (naranja) · la respuesta (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia (la oración que organiza, la que
 * responde la pregunta, la tocada), i (turquesa); lo que apoya o engaña (la cifra, el «porque», la opinión de otros, la
 * descripción dentro de un relato), o (naranja); la respuesta, f (violeta); lo descartado, raya de tinta. Las marcas van
 * como fondo de la oración entera con una barra a la izquierda (estado.fondo de rv-soporte), sin subrayado. Sin verde
 * ni carmín. Lo comprueba tipologia-textual.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV6,
 * RV7, RV13, RV14, RV33, RV34, RV41, RV42, RV49, RV50, RV57, RV58 y, como hipótesis de esta unidad (sección «El texto y
 * sus tipos (códigos RVT, etapa 12)»), RVT1 a RVT11.
 * Regla 1 en verbal: cada texto trae, por oración, qué hace (cuenta un suceso, muestra un rasgo, explica, da un dato,
 * toma partido, apoya la postura, cuenta lo que opinan otros). El código comprueba que un texto argumentativo tiene una y
 * solo una oración que toma partido, que uno que no argumenta no tiene ninguna, y que la oración que organiza es del
 * tipo del texto; en la idea 5, que una respuesta literal está escrita en su oración y una inferencial no está escrita.
 * Con eso arma el juego, las marcas, las explicaciones de cada alternativa y su código. La clave de cada texto se revisó
 * aparte, en la prueba de la unidad, con un juez escrito leyendo los textos (no usa estas funciones).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Eliminación de oraciones) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita: la descartada en naranja y la correcta en violeta. El U+2060 (invisible)
  // evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`tipologia-textual: ${m}`); };
  const limpio = s => s.toLowerCase();
  function lugar(t, s) {
    const i = limpio(t).indexOf(limpio(s));
    if (i < 0) return -1;
    const antes = t[i - 1], despues = t[i + s.length];
    if ((antes && /[\p{L}\d]/u.test(antes)) || (despues && /[\p{L}\d]/u.test(despues))) return -1;
    return i;
  }
  // Cita corta de una oración para la lectura en vivo (cabe en 12 palabras con lo demás).
  const cita = t => { const ps = t.replace(/[.,:;]+$/, '').split(' '); return `«${ps.slice(0, 3).join(' ')}${ps.length > 3 ? '…' : ''}»`; };

  // ---------- Figuras: el texto en su soporte, o la hoja del simulacro ----------
  // meta: [soporte, lugar, de, para]; sin meta, hoja de simulacro.
  const orac = (tx, pre) => tx.o.map(x => Object.assign({ id: `${pre}${x.n}`, t: x.t }, tx.sinNum ? { num: '' } : {}));
  const figTx = (tx, pre = 's') => {
    const [soporte, lugar0, de, para] = tx.meta;
    // Un chat no lleva título ni «Para»: el nombre del chat ya dice con quién se habla (lector en frío, 3 dic).
    const chat = soporte === 'mensaje';
    return { soporte, lugar: lugar0, hojas: [Object.assign({ id: 'k', oraciones: orac(tx, pre) }, tx.titulo && !chat ? { titulo: tx.titulo } : {}, de ? { de } : {}, para && !chat ? { para } : {})] };
  };
  const simTx = (numero, tx, alts, pregunta) => ({ soporte: 'simulacro', numero, hojas: [{ id: 'h', titulo: tx.titulo, oraciones: orac(tx, 'h') }],
    pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) });
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (ids, c, extra) => Object.assign({ marcas: Object.fromEntries(ids.map(i => [i, c])), fondo: true }, extra || {});

  // ---------- El motor de los tipos (ideas 2, 3 y 4) ----------
  // X(titulo, meta, sobre, lista, extra). sobre: de qué trata, dicho para «el texto cuenta/muestra/explica/defiende …».
  // Cada elemento de la lista es [texto, hace, { w, porque, cifra }]:
  //   suc cuenta un suceso · ras muestra cómo es algo concreto · exp explica qué es, cómo funciona o por qué pasa ·
  //   dat da un dato o una cifra · tom toma partido (w: la palabra que lo muestra) · apo apoya lo que se propone ·
  //   cit cuenta lo que otros opinan.
  // extra: { tipo, eje, alts } (tipo y eje, solo en los textos que mezclan secuencias; alts: las cinco frases del examen).
  // El código comprueba: a lo más una oración toma partido; argumentativo si y solo si una lo toma; «apo» solo en un
  // texto argumentativo; la que organiza (eje) es del tipo del texto; narrativo con dos sucesos o más; descriptivo con
  // dos rasgos o más y sin sucesos ni explicaciones; expositivo con alguna explicación o dato.
  const TIPO = { narr: 'Narrativo', desc: 'Descriptivo', expo: 'Expositivo', arg: 'Argumentativo' };
  const TIPO_DE = { suc: 'narr', ras: 'desc', exp: 'expo', dat: 'expo', tom: 'arg' };
  const HACE = { suc: 'cuenta un suceso', ras: 'muestra cómo es algo', exp: 'explica cómo es o por qué pasa', dat: 'da un dato',
    tom: 'propone o pide algo', apo: 'apoya lo que se propone', cit: 'cuenta lo que otros opinan' };
  const HACE_PL = { suc: 'cuentan sucesos', ras: 'muestran cómo es algo', exp: 'explican cómo es o por qué pasa', dat: 'dan datos' };
  function X(titulo, meta, sobre, lista, extra) {
    const ex = extra || {};
    const o = lista.map(([t, h, a], j) => Object.assign({ t, n: j + 1, h }, a || {}));
    o.forEach(x => {
      if (!HACE[x.h]) falla(`${titulo}: la ${x.n} hace «${x.h}»`);
      if (x.w && lugar(x.t, x.w) < 0) falla(`${titulo}: «${x.w}» no está en la ${x.n}`);
      if (x.h === 'tom' && !x.w) falla(`${titulo}: la ${x.n} toma partido sin su palabra`);
      if (x.porque && !/\b(porque|por eso)\b/i.test(x.t)) falla(`${titulo}: la ${x.n} sin «porque»`);
      if (x.cifra && !/\d|\b(uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte|treinta|cuarenta|cincuenta|cien|mil|mitad|doble|\p{L}*cient\p{L}*|millones?)\b/iu.test(x.t)) falla(`${titulo}: la ${x.n} sin cifra`);
    });
    const tom = o.filter(x => x.h === 'tom');
    if (tom.length > 1) falla(`${titulo}: ${tom.length} oraciones toman partido`);
    const cuenta = h => o.filter(x => x.h === h).length;
    const tipo = ex.tipo || (tom.length ? 'arg' : cuenta('suc') >= 2 ? 'narr' : cuenta('ras') >= 2 ? 'desc' : 'expo');
    if ((tipo === 'arg') !== (tom.length === 1)) falla(`${titulo}: argumentativo sin una oración que toma partido (o al revés)`);
    if (tipo !== 'arg' && cuenta('apo')) falla(`${titulo}: apoya una postura que no está`);
    if (tipo === 'narr' && cuenta('suc') < 2) falla(`${titulo}: narrativo con menos de dos sucesos`);
    if (tipo === 'desc' && (cuenta('ras') < 2 || cuenta('suc') || (cuenta('exp') && !ex.tipo))) falla(`${titulo}: descriptivo con sucesos o explicaciones`);
    if (tipo === 'expo' && !(cuenta('exp') + cuenta('dat'))) falla(`${titulo}: expositivo sin explicación`);
    const primero = h => (o.find(x => x.h === h) || {}).n;
    const eje = ex.eje || (tipo === 'arg' ? tom[0].n : tipo === 'narr' ? primero('suc') : tipo === 'desc' ? primero('ras') : primero('exp') || primero('dat'));
    if (TIPO_DE[o[eje - 1].h] !== tipo) falla(`${titulo}: la que organiza (${eje}) no es ${tipo}`);
    if (ex.alts && (Object.keys(ex.alts).sort().join() !== 'arg,desc,expo,narr,x,xpor')) falla(`${titulo}: alternativas del examen`);
    return { titulo, meta, sobre, o, n: o.length, tipo, eje, tom: tom[0] || null, alts: ex.alts, nota: ex.nota, por: ex.por };
  }
  // Lo que organiza el texto, en una frase (explicaciones).
  function organiza(tx) {
    if (tx.tipo === 'arg') return `la ${tx.tom.n} propone algo («${tx.tom.w}») y lo demás la apoya: defiende ${tx.sobre}`;
    if (tx.tipo === 'narr') return `el texto cuenta, en orden, ${tx.sobre}`;
    if (tx.tipo === 'desc') return `el texto muestra ${tx.sobre}, rasgo por rasgo`;
    return `el texto explica ${tx.sobre}, sin proponer ni pedir nada`;
  }
  const NINGUNA = { narr: 'Ninguna oración cuenta algo que pasa en un momento', desc: 'Ninguna oración muestra cómo es algo concreto',
    expo: 'Ninguna oración explica un tema en general' };
  // La oración que haría pensar en el tipo T (la primera que no organiza).
  const delTipo = (tx, T) => tx.o.find(x => x.n !== tx.eje && TIPO_DE[x.h] === T);
  // El `siFuera` de quien elige el tipo T (≤ 40 palabras; empieza por lo que pensó bien).
  function siFueraTipo(tx, T) {
    const Org = organiza(tx).replace(/^./, c => c.toUpperCase());
    if (T === 'arg') {
      const p = tx.o.find(x => x.porque), c = tx.o.find(x => x.h === 'cit');
      if (p) return `Es cierto que la ${p.n} usa «${/por eso/i.test(p.t) ? 'por eso' : 'porque'}», pero da una causa: nadie propone, pide ni valora algo. ${Org}.`;
      if (c) return `Es cierto que la ${c.n} trae una opinión, pero es de otros: el autor no toma partido. ${Org}.`;
      return `Bien que buscaste una postura, pero ninguna oración propone, pide ni valora algo. ${Org}.`;
    }
    const k = delTipo(tx, T), ks = tx.o.filter(x => x.n !== tx.eje && x.h === (k || {}).h);
    if (k && ks.length > 1) return `Es cierto que ${ks.map(x => `la ${x.n}`).join(' y ')} ${HACE_PL[k.h]}, pero no organizan el texto: ${organiza(tx)}.`;
    if (k) return `Es cierto que la ${k.n} ${HACE[k.h]}, pero no organiza el texto: ${organiza(tx)}.`;
    if (T === 'expo' && tx.tipo === 'desc') return `Es cierto que el texto informa, pero no explica un tema en general: muestra ${tx.sobre}, algo concreto, rasgo por rasgo.`;
    if (T === 'desc' && tx.tipo === 'expo') return `Es cierto que el texto dice cómo es algo, pero en general, como tema: no muestra una cosa concreta. ${Org}.`;
    return `Bien pensado, pero ${NINGUNA[T].replace(/^N/, 'n')}: ${organiza(tx)}.`;
  }
  // El código del error de quien elige cada tipo T que no es (docs/investigacion/razonamiento-verbal-ideas-erroneas.md):
  // por cada T, una lista de candidatos de más a menos específico; se reparten sin repetir dentro de un texto.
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
      if (!c) falla(`${tx.titulo}: sin código libre para ${T}`);
      usados.add(c); out[T] = c;
    }
    return out;
  }
  const ORDEN_T = ['narr', 'desc', 'expo', 'arg'];
  const opcionesTipo = tx => {
    const cod = codigosTipo(tx);
    return ORDEN_T.map(T => (T === tx.tipo ? { id: 'c', texto: TIPO[T], correcta: true } : { id: `e-${T}`, texto: TIPO[T], error: cod[T], siFuera: siFueraTipo(tx, T) }));
  };
  // Por qué es del tipo que es (≤ 30 palabras).
  const porqueTipo = tx => `${organiza(tx).replace(/^./, c => c.toUpperCase())}: es ${TIPO[tx.tipo].toLowerCase()}.`;

  // ---------- Idea 1: qué hace que algo sea texto (conserva su id; etapa 12) ----------
  // Un escrito funciona como texto si sus oraciones forman un todo, tiene un propósito y se entiende en su situación
  // (quién lo escribe, para quién, dónde y cuándo); el lugar puede completar lo que no dice. Las alternativas son
  // razones, un juego fijo de cinco: la correcta se reparte entre las tres primeras (funciona, sueltas, sin situación),
  // y las otras dos son razones falsas (bien escritas; muy corto o sin conectores).
  // A(titulo, meta, cat, oraciones, por): cat 'ok' (funciona), 'suelto' (cada oración habla de otra cosa) o 'sinsit'
  // (no se sabe quién, para quién o cuándo, y su lugar no lo dice). por: por qué, en una frase.
  const CAT1 = ['ok', 'suelto', 'sinsit'];
  function A(titulo, meta, cat, oraciones, por, nombre) {
    if (!CAT1.includes(cat)) falla(`${titulo}: categoría ${cat}`);
    if (cat === 'sinsit' && (meta[2] && meta[3] && titulo)) falla(`${titulo}: sin situación, pero con firma y título`);
    const o = oraciones.map((t, j) => ({ t, n: j + 1 }));
    const palabras = oraciones.join(' ').split(/\s+/).length;
    const nom = nombre || titulo;
    if (!nom) falla(`${meta[1]}: sin nombre`);
    return { titulo, meta, cat, o, n: o.length, por, corto: palabras <= 8, sinNum: o.length === 1, nombre: nom };
  }
  const OP1 = {
    ok: 'Sí: en su lugar se entiende completo', bien: 'Sí: todas sus oraciones están bien escritas',
    suelto: 'No: sus oraciones no tratan de lo mismo', sinsit: 'No: falta saber quién, para quién o cuándo',
    corto: 'No: tiene demasiado pocas palabras', conect: 'No: no lleva ningún conector',
  };
  // Las cinco alternativas de un escrito: la quinta es «muy corto» o «sin conectores», la que más tienta en ese escrito.
  const claves1 = it => ['ok', 'bien', 'suelto', 'sinsit', it.corto ? 'corto' : 'conect'];
  const porque1 = it => (it.cat === 'ok' ? `Funciona: ${it.por}.` : it.cat === 'suelto' ? `No funciona: ${it.por}.` : `No funciona: ${it.por}.`);
  function cod1(it, k) {
    if (k === 'ok') return it.cat === 'suelto' ? 'RV7' : 'RV49';
    return { bien: 'RVT2', suelto: 'RVT5', sinsit: 'RVT4', corto: 'RVT1', conect: 'RVT3' }[k];
  }
  function siFuera1(it, k) {
    const P = porque1(it);
    switch (k) {
      case 'ok': return it.cat === 'suelto' ? `Es cierto que cada oración se entiende, pero juntas no dicen nada: ${it.por}.` : `Es cierto que se entiende lo que pide, pero no a quién ni de qué: ${it.por}.`;
      case 'bien': return `Es cierto que sus oraciones están bien escritas, pero eso no basta para que algo sea texto. ${P}`;
      case 'suelto': return `Bien que miraste si tratan de lo mismo, pero aquí sí: todo va hacia lo mismo. ${P}`;
      case 'sinsit': return `Bien que buscaste quién lo escribe y para quién, pero aquí lo dice su lugar. ${P}`;
      case 'corto': return `Es cierto que tiene pocas palabras, pero el largo no decide si algo es texto. ${P}`;
      default: return `Es cierto que no lleva conectores, pero un escrito corto no los necesita para tener sentido. ${P}`;
    }
  }
  const opciones1 = it => claves1(it).map(k => (k === it.cat ? { id: 'c', texto: OP1[k], correcta: true } : { id: `e-${k}`, texto: OP1[k], error: cod1(it, k), siFuera: siFuera1(it, k) }));
  const PREG1 = '¿Este escrito funciona como texto? ¿Por qué?';
  const preg1 = it => `«${it.nombre}»: ¿funciona como texto? ¿Por qué?`;
  const D1 = [
    'Un texto: sus oraciones forman un todo, tiene un propósito y se entiende en su situación.',
    'Situación: quién lo escribe, para quién, dónde y cuándo; el lugar donde está puede decirlo.',
  ];

  // El juego: el aviso del agua en tres versiones, y cuatro preguntas que se le hacen.
  const M_AVISO = ['puerta', 'Puerta del local comunal', 'la junta vecinal', 'los vecinos de la calle Lima'];
  const AV_A = A('Corte de agua', M_AVISO, 'ok', [
    'El sábado 14, la empresa cortará el agua de 8 de la mañana a 2 de la tarde.',
    'Ese día cambiarán una tubería rota en la esquina con el jirón Puno.',
    'Llenen sus baldes y bidones el viernes en la noche.',
  ], 'la junta avisa a los vecinos cuándo cortarán el agua y qué hacer');
  const AV_B = A('Corte de agua', M_AVISO, 'suelto', [
    'El sábado es el sexto día de la semana.',
    'Las tuberías de la calle son de plástico.',
    'Los baldes azules tienen asa.',
  ], 'cada oración habla de otra cosa');
  const AV_C = A('', ['cuaderno', 'Hoja encontrada en el patio', '', ''], 'sinsit', [
    'Cortarán el agua.',
    'Llenen sus baldes.',
  ], 'no se sabe quién lo escribe, para quién ni cuándo', 'La hoja del patio');
  // Qué responde cada versión a cada pregunta: [oración que responde o 'firma' o null, lo que dice la lectura].
  const RESP1 = {
    A: { quien: ['firma', 'la firma dice que la escribe la junta vecinal'], aquien: ['firma', 'la firma dice que va para los vecinos'],
      cuando: [1, 'el sábado 14, de 8 de la mañana a 2'], paraque: [3, 'que los vecinos llenen sus baldes a tiempo'] },
    B: { quien: ['firma', 'la firma dice que la escribe la junta vecinal'], aquien: ['firma', 'la firma dice que va para los vecinos'],
      cuando: [null, 'la 1 nombra el sábado, pero no dice qué pasa'], paraque: [null, 'ninguna oración lo dice: cada una va por su lado'] },
    C: { quien: [null, 'no lo dice: el papel no tiene firma'], aquien: [null, 'no lo dice: no se sabe para quién es'],
      cuando: [null, 'no lo dice: ¿hoy?, ¿mañana?, ¿el lunes?'], paraque: [2, 'que alguien llene sus baldes'] },
  };
  const AV = { A: AV_A, B: AV_B, C: AV_C };
  const PREGUNTAS1 = [{ valor: 'quien', texto: '¿Quién?' }, { valor: 'aquien', texto: '¿A quién?' }, { valor: 'cuando', texto: '¿Cuándo?' }, { valor: 'paraque', texto: '¿Para qué?' }];
  const NOMBRE_Q = { quien: '¿Quién?', aquien: '¿A quién?', cuando: '¿Cuándo?', paraque: '¿Para qué?' };
  const JUEGO_1 = {
    consigna: 'La junta vecinal pegó un aviso en la puerta del local comunal. Compara tres versiones y hazle preguntas a cada una.',
    mision: { texto: 'Busca la versión que no dice para qué se escribió.', logrado: val => val.v === 'B' && val.q === 'paraque',
      bien: 'La versión B: cada oración va por su lado, y juntas no piden nada a nadie.' },
    voz: 'Pregúntale al aviso lo que preguntaría un vecino.',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que responde la pregunta' }, { s: prop('naranja'), t: 'el aviso no responde esa pregunta' }],
    controles: [
      { id: 'v', etiqueta: 'Versión', opciones: [{ valor: 'A', texto: 'A' }, { valor: 'B', texto: 'B' }, { valor: 'C', texto: 'C' }], inicio: 'A' },
      { id: 'q', etiqueta: 'Pregunta', opciones: PREGUNTAS1, inicio: 'quien' },
    ],
    dibujo: val => {
      const r = RESP1[val.v][val.q];
      return { datos: figTx(AV[val.v]), estado: typeof r[0] === 'number' ? marcar([`s${r[0]}`], 'i') : {} };
    },
    lectura: val => {
      const r = RESP1[val.v][val.q];
      return [r[0] ? cubre(NOMBRE_Q[val.q]) : prop(NOMBRE_Q[val.q]), ` ${r[1].replace(/^./, c => c.toUpperCase())}`];
    },
    minimo: 3,
  };

  // La predicción: una sola palabra en la puerta de un baño. El juego no mostró un escrito de una palabra.
  const OCUPADO = A('', ['puerta', 'Puerta del baño del colegio', '', ''], 'ok', ['OCUPADO'], 'en la puerta del baño, dice a quien llega que hay alguien adentro y que espere', 'El cartel del baño');
  const PRED1 = [
    { id: 'c', texto: OP1.ok, correcta: true },
    { id: 'e-corto', texto: OP1.corto, error: 'RVT1', siFuera: 'Es cierto que tiene una sola palabra, pero el largo no decide: en la puerta del baño, «OCUPADO» le dice a quien llega que espere.' },
    { id: 'e-sinsit', texto: OP1.sinsit, error: 'RVT4', siFuera: 'Bien que buscaste quién lo escribe y para quién, pero aquí lo dice su lugar: es para quien quiere entrar al baño, ahora.' },
    { id: 'e-conect', texto: OP1.conect, error: 'RVT3', siFuera: 'Es cierto que no lleva conectores, pero con una palabra no hay nada que enlazar: igual se entiende qué pasa.' },
    { id: 'e-bien', texto: OP1.bien, error: 'RVT2', siFuera: 'Es cierto que la palabra está bien escrita, pero eso no basta: funciona porque, en su lugar, se entiende qué pasa y qué hacer.' },
  ];

  // «Así se resuelve» y «Ahora tú» (idea 1): escritos distintos de los ejemplos, del juego y de la predicción.
  const RESUELVE_1 = [
    { n: 1, L: 'D', it: A('Mañana no hay clases', ['mensaje', 'Grupo de padres de 3.º B', 'la tutora', 'los padres'], 'ok', [
      'Mañana no hay clases por el aniversario del colegio.', 'Volvemos el jueves a la hora de siempre.',
    ], 'la tutora avisa a los padres qué día no hay clases y cuándo vuelven') },
    { n: 2, L: 'A', it: A('Noticias', ['mensaje', 'Grupo de 5.º A', 'Carlos', 'sus compañeros'], 'suelto', [
      'El lago Titicaca es navegable.', 'Los lunes tenemos Matemática.', 'Mi gato duerme toda la tarde.',
    ], 'el lago, el horario y un gato no forman un mensaje') },
    { n: 3, L: 'C', it: A('', ['cuaderno', 'Papel en el suelo de la calle', '', ''], 'sinsit', [
      'Llévalo antes de las cinco, como quedamos.',
    ], 'no se sabe quién escribe, a quién, qué hay que llevar ni de qué día', 'El papel de la calle') },
    { n: 4, L: 'E', it: A('Turno de limpieza', ['mural', 'Mural del aula de 5.º A', 'la tutora', 'los alumnos'], 'ok', [
      'Esta semana barre el aula el grupo de Sofía.',
    ], 'en el mural del aula, la tutora avisa a los alumnos qué grupo barre esta semana') },
  ];
  const AHORA_1 = [
    A('Fui a la cancha', ['mensaje', 'Chat de Luis con su mamá', 'Luis', 'su mamá'], 'ok', [
      'Fui a la cancha con Pedro.', 'Regreso a las seis para comer.',
    ], 'Luis le dice a su mamá dónde está y cuándo vuelve'),
    A('', ['puerta', 'Puerta de la posta de Ácora', 'la posta', 'los pacientes'], 'ok', [
      'Hoy atendemos solo hasta las cuatro de la tarde.',
    ], 'en su puerta, la posta avisa a los pacientes hasta qué hora atiende hoy', 'La puerta de la posta'),
    A('Feria del libro', ['cartel', 'Entrada del colegio', 'el municipio escolar', 'las familias'], 'suelto', [
      'Los libros tienen páginas numeradas.', 'En invierno hace frío de madrugada.', 'El bus escolar pasa por la avenida.',
    ], 'el título anuncia una feria, pero ninguna oración habla de ella'),
    A('Reunión de padres', ['puerta', 'Puerta del aula de 1.º B', 'el comité de aula', 'los padres'], 'suelto', [
      'Las ventanas del aula son grandes.', 'Mañana es miércoles.', 'Los cuadernos se forran con plástico.',
    ], 'el título anuncia una reunión, pero ninguna oración dice nada de ella'),
    A('', ['mensaje', 'Número desconocido', 'un número sin nombre', 'Pablo'], 'sinsit', [
      'Ya llegó lo que pediste.', 'Pasa a recogerlo cuando puedas.',
    ], 'Pablo no sabe quién le escribe, qué llegó ni dónde recogerlo', 'El mensaje a Pablo'),
    A('', ['mensaje', 'Número desconocido', 'un número sin nombre', 'Rocío'], 'sinsit', [
      'Te espero donde siempre.', 'No llegues tarde esta vez.',
    ], 'Rocío no sabe quién la espera ni dónde es «donde siempre»', 'El mensaje a Rocío'),
  ];

  // Ejemplos resueltos de la idea 1. Nivel 1: escritos claros. Nivel 2: una trampa (una sola palabra o dos oraciones
  // que funcionan; tres oraciones con la misma palabra o con conectores que no forman un todo; un escrito largo sin
  // situación). Nivel 3: la hoja de simulacro con cinco alternativas; las correctas son A, B, C, D y E.
  // Las alternativas A–E de una hoja: el juego de cinco, en un orden que rota hasta dejar la correcta en L.
  function rotar(claves, key, L) {
    const k = LETRAS.indexOf(L), i = claves.indexOf(key);
    if (i < 0) falla(`la clave ${key} no está`);
    return LETRAS.split('').slice(0, claves.length).map((x, p) => ({ L: x, k: claves[((i + p - k) % claves.length + claves.length) % claves.length] }));
  }
  const RAZON1 = { ok: 'funciona en su lugar', bien: 'estar bien escritas no basta', suelto: 'sí tratan de lo mismo', sinsit: 'su lugar dice quién y para quién',
    corto: 'el largo no decide', conect: 'no necesita conectores' };
  // Cuando el escrito no funciona, cada descarte dice por qué esa razón no es la que falla en este escrito (lector en
  // frío, 3 dic: «no es por eso» no explicaba nada).
  const RAZON1_MAL = {
    ok: it => (it.cat === 'suelto' ? 'no se entiende completo: sus oraciones no forman un todo' : 'no se entiende completo: no se sabe quién lo dice ni de qué habla'),
    bien: () => 'estar bien escritas no basta',
    suelto: () => 'sus oraciones sí van juntas; lo que falta es la situación',
    sinsit: it => `sí se sabe quién lo escribe (${it.meta[2]}) y para quién (${it.meta[3]})`,
    corto: () => 'el largo no decide', conect: () => 'los conectores no deciden',
  };
  function malas1(it, alts) {
    const r = k => (it.cat === 'ok' ? RAZON1[k] : RAZON1_MAL[k](it));
    const ms = alts.filter(a => a.k !== it.cat).map(a => [mala(a.L), ` ${r(a.k)}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? ['; ', ...x] : x)).concat('.');
    return [junta(ms.slice(0, 2)), junta(ms.slice(2))];
  }
  const RESP1_TXT = { ok: 'Funciona', suelto: 'No: no tratan de lo mismo', sinsit: 'No: falta su situación' };
  const TRAMPA1 = {
    ok: it => (it.corto ? 'Tiene muy pocas palabras y ningún conector, y aun así se entiende completo.' : 'No lleva conectores ni título, y no le hacen falta.'),
    suelto: it => (/\b(Por eso|Además|Sin embargo)\b/.test(it.o.map(x => x.t).join(' ')) ? 'Lleva conectores, pero los conectores no juntan lo que habla de cosas distintas.' : 'Las oraciones repiten una palabra, pero repetir una palabra no es tratar de lo mismo.'),
    sinsit: () => 'Es largo y lleva conectores, pero el largo no le da la situación que le falta.',
  };
  function ejemplo1(nivel, it, L, num) {
    const base = { nivel, titulo: it.nombre, datos: D1 };
    if (nivel < 3) {
      const sol = [{ texto: [justo(RESP1_TXT[it.cat]), `. ${porque1(it).replace(/^(Funciona|No funciona): /, '').replace(/^./, c => c.toUpperCase())}`] }];
      if (nivel === 2) sol.push({ texto: [cubre('La trampa'), `: ${TRAMPA1[it.cat](it)}`] });
      return Object.assign(base, { enunciado: preg1(it), figura: fig(figTx(it)), solucion: sol, respuesta: [justo(RESP1_TXT[it.cat])] });
    }
    const alts = rotar(claves1(it), it.cat, L), ms = malas1(it, alts);
    return Object.assign(base, {
      enunciado: `Pregunta ${num} del simulacro. ${preg1(it)}`,
      alternativas: alts.map(a => OP1[a.k]),
      figura: fig(figTx(it)),
      solucion: [{ texto: [justo(RESP1_TXT[it.cat]), `. ${porque1(it).replace(/^(Funciona|No funciona): /, '').replace(/^./, c => c.toUpperCase())}`] }, { texto: ms[0] }, { texto: ms[1] }],
      respuesta: [buena(L), ': ', justo(OP1[it.cat])],
    });
  }
  const EJEMPLOS_1 = [
    ejemplo1(1, A('La biblioteca', ['puerta', 'Puerta de la biblioteca del colegio', 'la bibliotecaria', 'los alumnos'], 'ok', [
      'Silencio, por favor.',
    ], 'en la puerta de la biblioteca, pide a quien entra que no haga ruido')),
    ejemplo1(1, A('Aviso', ['mural', 'Mural del patio', 'los alumnos de 4.º C', 'todo el colegio'], 'suelto', [
      'La cancha mide cuarenta metros de largo.', 'Mi primo vive en Azángaro.', 'Las llamas comen ichu en la puna.',
    ], 'una habla de la cancha, otra de un primo y otra de las llamas')),
    ejemplo1(1, A('', ['cuaderno', 'Hoja encontrada en el patio', '', ''], 'sinsit', [
      'Ya no va.', 'Avisen a los demás.',
    ], 'no se sabe qué ya no va, quién lo dice ni a quiénes avisar', 'La hoja del patio')),
    ejemplo1(1, A('Queso fresco', ['cartel', 'Puerta de una tienda de Ayaviri', 'la tienda', 'quien pasa'], 'ok', [
      'Hay queso fresco de la zona.',
    ], 'en la puerta de la tienda, invita a quien pasa a comprar ese queso')),
    ejemplo1(1, A('', ['mensaje', 'Número desconocido', 'un número sin nombre', 'Diana'], 'sinsit', [
      'Es mañana a las ocho.', 'No te olvides de traerlo.',
    ], 'Diana no sabe quién le escribe, qué es mañana ni qué traer', 'El mensaje a Diana')),

    ejemplo1(2, A('', ['cartel', 'Jardín de la plaza de Lampa', 'la municipalidad', 'quien pasa'], 'ok', [
      'No pise el pasto.',
    ], 'junto al jardín de la plaza, pide a quien pasa que no lo pise', 'El jardín de Lampa')),
    ejemplo1(2, A('El agua', ['puerta', 'Puerta del local comunal', 'la junta vecinal', 'los vecinos'], 'suelto', [
      'El agua del lago Titicaca es dulce.', 'Mi tío vende agua en bidones.', 'Las plantas de papa necesitan agua.',
    ], 'las tres dicen «agua», pero cada una habla de otra cosa')),
    ejemplo1(2, A('', ['cuaderno', 'Hoja encontrada en una banca de la plaza', '', ''], 'sinsit', [
      'Como acordamos en la última reunión, el próximo encuentro se hará en el mismo lugar de siempre.',
      'Por favor, traigan todo lo necesario y lleguen puntuales.',
    ], 'no dice quién se reúne, dónde ni cuándo', 'La hoja de la banca')),
    ejemplo1(2, A('Recomendaciones', ['mural', 'Mural de la posta', 'la posta', 'las familias'], 'suelto', [
      'Por eso, el río Ramis desemboca en el lago Titicaca.', 'Además, las alpacas tienen dos dedos en cada pata.', 'Sin embargo, el volcán Misti está en Arequipa.',
    ], 'hablan de un río, de las alpacas y de un volcán')),
    ejemplo1(2, A('Cumpleaños', ['mensaje', 'Grupo de la familia Mamani', 'los nietos', 'la abuela Rosa'], 'ok', [
      '¡Feliz cumpleaños, abuela!', 'Te esperamos el domingo con tu torta.',
    ], 'los nietos saludan a su abuela y la invitan el domingo')),

    ejemplo1(3, A('Se busca chompa', ['mural', 'Mural del patio', 'Ana Quispe, de 2.º A', 'todo el colegio'], 'ok', [
      'Perdí mi chompa azul con mi nombre bordado.', 'Si la encuentras, déjala en la dirección.',
    ], 'Ana pide a quien encuentre su chompa que la deje en la dirección'), 'A', 21),
    ejemplo1(3, A('La plaza', ['cartel', 'Esquina de la plaza de Pucará', 'la municipalidad', 'los visitantes'], 'suelto', [
      'La plaza tiene bancas de madera.', 'Mañana jugará la selección de vóley.', 'El torito de Pucará es de cerámica.',
    ], 'las bancas, un partido y un torito no son un mismo asunto'), 'B', 22),
    ejemplo1(3, A('', ['cartel', 'Cartón tirado junto a la carretera', '', ''], 'sinsit', [
      'Cerrado hasta nuevo aviso.',
    ], 'tirado junto a la carretera, no se sabe qué está cerrado ni quién lo dice', 'El cartón de la carretera'), 'C', 23),
    ejemplo1(3, A('Mi tarea', ['cuaderno', 'Cuaderno de Comunicación de Pedro', 'Pedro', 'su profesora'], 'suelto', [
      'La papa se cultiva en los Andes desde hace miles de años.', 'El fútbol se juega con once jugadores por equipo.', 'Ayer llovió toda la tarde en Ayaviri.',
    ], 'la papa, el fútbol y la lluvia de ayer no son un mismo asunto'), 'D', 24),
    ejemplo1(3, A('', ['cartel', 'Papel pegado en un poste de la avenida', '', ''], 'sinsit', [
      'Se cambió de fecha.', 'La nueva se avisará después.',
    ], 'no se sabe qué cambió de fecha ni quién lo avisa', 'El papel del poste'), 'E', 25),
  ];

  // «Así se resuelve» de la idea 1: hoja de simulacro con el escrito (su lugar y su firma arriba) y cinco alternativas.
  const simLugar = (numero, it, alts) => ({ soporte: 'simulacro', numero, hojas: [Object.assign({ id: 'h', titulo: `${it.meta[1]}${it.titulo ? ` · ${it.titulo}` : ''}`, oraciones: orac(it, 'h') },
    it.meta[2] ? { de: it.meta[2] } : {}, it.meta[3] ? { para: it.meta[3] } : {})], pregunta: alts ? PREG1 : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) });
  function resuelveDe1(R) {
    const it = R.it, alts = rotar(claves1(it), it.cat, R.L), ms = malas1(it, alts), sop = simLugar(R.n, it, alts.map(a => OP1[a.k]));
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${preg1(it)}`, datos: D1, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', OP1[it.cat]],
      pasos: [
        { tipo: 'pide', texto: 'Piden decidir si el escrito funciona como texto y por qué: hay que mirarlo entero, en su lugar.' },
        { tipo: 'datos', texto: `Está en: ${it.meta[1].replace(/^./, c => c.toLowerCase())}.${it.meta[2] ? ` Lo escribe ${it.meta[2]}, para ${it.meta[3]}.` : ' No tiene firma ni dice para quién es.'}` },
        { tipo: 'regla', texto: 'Un texto forma un todo, tiene un propósito y se entiende en su situación. El largo, el título y los conectores no deciden.' },
        { tipo: 'aplica', texto: ms[0] },
        { tipo: 'aplica', texto: ms[1] },
        { tipo: 'sentido', texto: [buena(R.L), ': ', justo(RESP1_TXT[it.cat]), '. ', porque1(it).replace(/^(Funciona|No funciona): /, '').replace(/^./, c => c.toUpperCase())],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => a.k !== it.cat).map(a => a.L), fondo: true } } },
      ],
    };
  }

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): los telegramas se cobraban por
  // palabra, con un mínimo de diez o quince (Time, 1946, sobre la tarifa de Western Union; hojas de tarifas en las
  // colecciones digitales de la Universidad de Kansas); Western Union cerró su servicio de telegramas el 27 de enero de
  // 2006 (Poynter, 2015). Que la palabra STOP fuera gratis se discute: no se dice.
  const MUNDO_1 = {
    hecho: 'Los telegramas: pocas palabras, un texto completo',
    parrafos: [
      'Durante más de un siglo, la gente se mandó telegramas: un mensaje que viajaba por cable y se entregaba escrito en papel. Las empresas cobraban por cada palabra, así que se escribía lo justo, y un telegrama de pocas palabras bastaba para avisar una llegada o una noticia.',
      'Esos mensajes cortos funcionaban porque quien los recibía sabía quién los mandaba, desde dónde y de qué hablaban. La compañía Western Union, que empezó con ese negocio, entregó su último telegrama en enero de 2006.',
    ],
    pregunta: {
      texto: 'Rosa recibe un telegrama de su hermano, que viajó a Lima a dar un examen: «INGRESÉ. LLEGO JUEVES». ¿Funciona como texto?',
      opciones: [
        { id: 'c', texto: 'Sí: Rosa sabe quién lo manda y de qué habla', correcta: true },
        { id: 'e1', texto: 'No: tiene demasiado pocas palabras', error: 'RVT1', siFuera: 'Es cierto que son solo tres palabras, pero el largo no decide: Rosa sabe que su hermano ingresó a la universidad y cuándo vuelve.' },
        { id: 'e2', texto: 'No: no lleva ningún conector', error: 'RVT3', siFuera: 'Es cierto que no lleva conectores, pero con tres palabras no hacen falta: en su situación, el mensaje se entiende entero.' },
      ],
      porque: 'Rosa sabe quién escribe, desde dónde y por qué: su situación completa lo que el telegrama no dice. Forma un todo y tiene un propósito, avisar.',
    },
    fuente: 'Tarifas por palabra de Western Union (Time, 1946; U. de Kansas); último telegrama en enero de 2006 (Poynter).',
  };

  const textualidad = {
    id: 'normas-textualidad',
    titulo: 'Qué hace que algo sea texto',
    pregunta: '¿Cuándo un escrito funciona como texto?',
    temas: ['Texto y normas de textualidad'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso del agua', texto: 'La junta vecinal de la calle Lima pegó este aviso en la puerta del local comunal. Lo leen los vecinos que pasan, y con él saben qué va a pasar y qué tienen que hacer.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(AV_A), estado: {} } },
        { titulo: 'Qué es un texto', texto: 'En el examen, «texto» no quiere decir un escrito largo. Es lo que alguien escribe para alguien, en un lugar y con un fin, como un aviso, una carta o un mensaje del celular. Lo que lo hace texto se llama textualidad.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una versión del aviso y hazle una pregunta: quién lo escribe, a quién, cuándo o para qué. La lectura dice qué oración responde esa pregunta, o que el aviso no la responde.' },
      ],
    },
    actividad: 'Hacerle preguntas a tres versiones del aviso del agua y ver cuál responde.',
    aprendizaje: 'Un escrito es texto si sus oraciones forman un todo, tiene un propósito y se entiende en su situación; el largo no decide.',
    ejemplos: EJEMPLOS_1,
    juega: JUEGO_1,
    predice: {
      pregunta: 'En la puerta del baño del colegio hay un cartel que solo dice «OCUPADO». ¿Funciona como texto? ¿Por qué?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: PRED1,
      dibujo: fig(figTx(OCUPADO, 'c')),
      revelar: fig(figTx(OCUPADO, 'c'), marcar(['c1'], 'f')),
      coincide: 'Coincide: en su lugar, una palabra basta para decir qué pasa y qué hacer.',
    },
    mira: {
      haz: ['Busca para qué se escribió', 'Mira dónde está pegado', 'Prueba con «OCUPADO»'],
      datos: figTx(AV_A),
      voz: 'Primero el todo; después el para qué y el dónde.',
      pasos: [
        { estado: marcar(['s1', 's2', 's3'], 'i', { nuevo: ['s1', 's2', 's3'] }), texto: 'Las tres oraciones hablan del mismo corte de agua: cuándo es, por qué lo hacen y qué hay que hacer. Juntas forman un todo.',
          ecuacion: [cubre('1'), ' + ', cubre('2'), ' + ', cubre('3'), ': un todo'] },
        { estado: marcar(['s3'], 'f', { nuevo: ['s3'] }), texto: 'La 3 dice para qué se escribió el aviso: que los vecinos llenen sus baldes a tiempo. Ese es su propósito.',
          ecuacion: [justo('3'), ': el propósito'] },
        { estado: marcar(['s1', 's2', 's3'], 'i'), texto: 'La firma y la puerta del local dicen quién lo escribe, para quién y dónde: es su situación. Sin ellas, el aviso diría mucho menos.',
          ecuacion: ['firma + lugar: la situación'] },
        { estado: marcar(['s1', 's2', 's3'], 'i'), texto: 'Lo que un escrito no dice lo puede completar su lugar. Por eso «OCUPADO», en la puerta del baño, también es un texto.',
          ecuacion: ['todo + propósito + situación → texto'] },
      ],
    },
    regla: {
      texto: 'Un escrito funciona como texto cuando sus oraciones forman un todo, tiene un propósito y se entiende en su situación: quién lo escribe, para quién, dónde y cuándo. Lo que no dice lo puede completar su lugar. El largo, el título y los conectores no deciden.',
      ecuacion: [justo('texto'), ' = ', cubre('todo, propósito y situación')],
      voz: 'Mira el escrito entero, en el lugar donde se lee.',
      condicion: 'se juzga el escrito entero, en el lugar donde se lee, y no cada oración por separado.',
      dibujo: fig(figTx(AV_A), marcar(['s1', 's2', 's3'], 'i')),
    },
    mundo: MUNDO_1,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveDe1(RESUELVE_1[s % RESUELVE_1.length]); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otro escrito. Míralo entero y en su lugar.',
      generar(s) {
        const it = AHORA_1[s % AHORA_1.length], ops = opciones1(it);
        return {
          pregunta: preg1(it), datos: D1, dibujo: { datos: figTx(it), estado: {} },
          opciones: s % 2 ? ops.slice().reverse() : ops,
          solucion: { texto: porque1(it), ecuacion: [justo(RESP1_TXT[it.cat])] },
        };
      },
    },
  };

  // ---------- Idea 2: el propósito decide el tipo (conserva su id; etapa 12) ----------
  // Cambia: la versión del texto (cuenta, muestra, explica, defiende). Permanece: el tema (la helada en la chacra).
  // Progresa: qué hace cada oración. Se reserva: un texto sobre una persona que no cuenta nada (predicción). Debe verse:
  // que el tema no cambia y el tipo sí. Ninguna oración de esta idea usa «porque» (la predicción de la idea 3 lo pregunta).
  // Códigos: RVT6 (tipo por el tema), RVT7 (describir algo concreto y explicar un tema), RV33, RV13, RV57, RV41.
  const M_MURAL = (de) => ['mural', 'Periódico mural de 5.º A', de, 'todo el colegio'];
  const VERS = {
    narra: X('La helada', M_MURAL('Kevin'), 'lo que pasó una noche de helada', [
      ['Aquella noche de junio, Rosa despertó temblando de frío.', 'suc'],
      ['Salió al patio con una linterna.', 'suc'],
      ['Las hojas de papa brillaban, cubiertas de escarcha.', 'ras'],
      ['Al día siguiente, su papá cortó las hojas quemadas.', 'suc'],
    ]),
    describe: X('La helada', M_MURAL('Mateo'), 'cómo amanece la chacra con helada', [
      ['Al amanecer, la chacra está blanca y dura.', 'ras'],
      ['Las hojas de papa lucen rígidas y quemadas en los bordes.', 'ras'],
      ['Los charcos tienen una capa delgada de hielo.', 'ras'],
      ['El suelo cruje bajo los pies.', 'ras'],
    ]),
    explica: X('La helada', M_MURAL('Ana'), 'cómo se forma la helada y qué le hace a las plantas', [
      ['La helada se forma en las noches sin nubes.', 'exp'],
      ['Sin nubes, el suelo pierde rápido el calor que juntó de día.', 'exp'],
      ['Cuando el aire baja de cero grados, el agua de las hojas se congela.', 'exp'],
      ['El hielo rompe las células de la hoja, y la hoja se seca.', 'exp'],
    ]),
    argumenta: X('La helada', M_MURAL('Luis'), 'que la municipalidad avise por radio', [
      ['La municipalidad debería avisar por radio cuando viene una helada.', 'tom', { w: 'debería' }],
      ['Con un aviso a tiempo, las familias cubrirían sus plantas.', 'apo'],
      ['Una helada puede quemar una chacra entera en una sola noche.', 'apo'],
      ['Un aviso por radio cuesta mucho menos que una cosecha.', 'apo'],
    ]),
  };
  const OPS_V = [{ valor: 'narra', texto: 'A' }, { valor: 'describe', texto: 'B' }, { valor: 'explica', texto: 'C' }, { valor: 'argumenta', texto: 'D' }];
  const JUEGO_2 = {
    consigna: 'Cuatro alumnos escribieron sobre la helada para el periódico mural. Cambia de versión y toca cada oración.',
    mision: { texto: 'En la versión que defiende algo, toca la oración que lo propone.', logrado: val => val.v === 'argumenta' && val.k === 1,
      bien: 'La 1 de la versión D: «debería» propone algo. Las otras tres oraciones la apoyan.' },
    voz: '¿Qué hace esta oración: cuenta, muestra, explica o propone?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que tocas' }, { s: 'A, B, C, D', t: 'cuatro textos sobre la helada' }],
    controles: [
      { id: 'v', etiqueta: 'Versión', opciones: OPS_V, inicio: 'narra' },
      { id: 'k', etiqueta: 'Oración', opciones: [1, 2, 3, 4].map(n => ({ valor: n, texto: `la ${n}` })), inicio: 1 },
    ],
    dibujo: val => ({ datos: figTx(VERS[val.v]), estado: marcar([`s${val.k}`], 'i') }),
    lectura: val => {
      const x = VERS[val.v].o[val.k - 1];
      return [cubre(`La ${val.k}`), ` ${HACE[x.h]}: ${x.w ? `«${x.w}»` : cita(x.t)}`];
    },
    minimo: 4,
  };

  // La predicción: un texto sobre una persona que no cuenta nada que pase; solo la muestra.
  const ABUELA = X('Mi abuela Juana', ['cuaderno', 'Cuaderno de Comunicación de Lucía', 'Lucía', 'su clase'], 'cómo es la abuela Juana', [
    ['Mi abuela Juana es bajita y tiene el pelo blanco, trenzado en dos.', 'ras'],
    ['Sus manos son ásperas, con las uñas cortas.', 'ras'],
    ['Siempre lleva un sombrero negro y una manta de colores.', 'ras'],
    ['Cuando ríe, se le cierran los ojos.', 'ras'],
  ]);
  const D_TIPOS = [
    'Narrativo: cuenta sucesos en el orden en que pasan.',
    'Descriptivo: muestra cómo es algo concreto, rasgo por rasgo.',
    'Expositivo: informa o explica un tema: qué es, cómo funciona o por qué ocurre.',
    'Argumentativo: el autor defiende una postura: propone, pide o valora algo.',
  ];
  const PREG2 = tx => `«${tx.titulo}»: ¿qué tipo de texto es, según su propósito?`;
  const EXAMEN = 'El texto es, fundamentalmente,';
  // Las cinco frases del examen, en un orden que rota hasta dejar la correcta en L.
  const altsTipo = (tx, L) => rotar(['narr', 'desc', 'expo', 'arg', 'x'], tx.tipo, L).map(a => ({ L: a.L, k: a.k, t: tx.alts[a.k] }));
  function malasTipo(tx, alts) {
    const por = a => (a.k === 'x' ? tx.alts.xpor : (tx.por && tx.por[a.k]) || TIPO_DE_RAZON(tx, a.k));
    const ms = alts.filter(a => a.k !== tx.tipo).map(a => [mala(a.L), ` ${por(a)}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? ['; ', ...x] : x)).concat('.');
    return [junta(ms.slice(0, 2)), junta(ms.slice(2))];
  }
  // Por qué una frase de otro tipo no sirve, en pocas palabras (las hojas de examen).
  function TIPO_DE_RAZON(tx, T) {
    const k = delTipo(tx, T);
    if (T === 'arg') return 'nadie propone ni pide nada';
    if (k) return `la ${k.n} ${HACE[k.h]}, pero no organiza el texto`;
    return { narr: 'no cuenta nada que pase', desc: 'no se detiene en cómo es algo concreto', expo: 'no explica un tema en general' }[T];
  }
  function ejemploTipo(nivel, tx, datos, preg, L, num) {
    const base = { nivel, titulo: tx.titulo, datos };
    if (nivel < 3) {
      const sol = [{ texto: [justo(TIPO[tx.tipo]), `. ${porqueTipo(tx)}`] }];
      // La trampa: la que da el texto (nota) o la oración de otro tipo que tienta; sin repetir la solución.
      if (tx.nota) sol.push({ texto: [cubre('La trampa'), `: ${tx.nota}`] });
      else if (nivel === 2) {
        const T = ORDEN_T.find(t => t !== tx.tipo && delTipo(tx, t)) || ORDEN_T.find(t => t !== tx.tipo && t !== 'arg');
        const k = delTipo(tx, T);
        sol.push({ texto: [cubre('La trampa'), `: ${k ? `la ${k.n} ${HACE[k.h]}, y eso tienta a elegir «${TIPO[T].toLowerCase()}»; pero esa oración no organiza el texto: está al servicio de la ${tx.eje}.` : siFueraTipo(tx, T)}`] });
      }
      return Object.assign(base, { enunciado: preg(tx), figura: fig(figTx(tx)), solucion: sol, respuesta: [justo(TIPO[tx.tipo])] });
    }
    const alts = altsTipo(tx, L), ms = malasTipo(tx, alts);
    return Object.assign(base, {
      enunciado: `Pregunta ${num} del simulacro. «${tx.titulo}». ${EXAMEN}`,
      alternativas: alts.map(a => a.t),
      figura: fig(simTx(num, tx)),
      solucion: [{ texto: [justo(tx.alts[tx.tipo].replace(/^./, c => c.toUpperCase())), `. ${porqueTipo(tx)}`] }, { texto: ms[0] }, { texto: ms[1] }],
      respuesta: [buena(L), ': ', justo(tx.alts[tx.tipo])],
    });
  }
  function resuelveTipo(R, datos, regla, pide) {
    const tx = R.tx, alts = altsTipo(tx, R.L), ms = malasTipo(tx, alts);
    const sop = simTx(R.n, tx, alts.map(a => a.t), EXAMEN);
    return {
      enunciado: `Pregunta ${R.n} del simulacro. «${tx.titulo}». ${EXAMEN}`, datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', tx.alts[tx.tipo]],
      pasos: [
        { tipo: 'pide', texto: pide },
        { tipo: 'datos', texto: `Qué hace cada oración: ${tx.o.map(x => `la ${x.n} ${HACE[x.h]}`).join('; ')}.` },
        { tipo: 'regla', texto: regla },
        { tipo: 'aplica', texto: ms[0] },
        { tipo: 'aplica', texto: ms[1] },
        { tipo: 'sentido', texto: [buena(R.L), ': ', justo(tx.alts[tx.tipo]), '. ', porqueTipo(tx)],
          dibujo: { datos: sop, estado: { marcas: Object.assign({ [`h${tx.eje}`]: 'i' }, { [R.L]: 'f' }), tachar: alts.filter(a => a.k !== tx.tipo).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: la hoja del simulacro con el texto (o el texto en su soporte, si lo tiene).
  const hojaDe = (tx, num) => (tx.meta ? { datos: figTx(tx), pre: 's' } : { datos: simTx(num, tx), pre: 'h' });
  function ahoraTipo(lista, base, s, datos, preg) {
    const tx = lista[s % lista.length], ops = opcionesTipo(tx), h = hojaDe(tx, base + (s % lista.length));
    return {
      pregunta: preg(tx), datos, dibujo: { datos: h.datos, estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: porqueTipo(tx), ecuacion: [justo(TIPO[tx.tipo])], dibujo: { datos: h.datos, estado: marcar([`${h.pre}${tx.eje}`], 'i') } },
    };
  }
  const REGLA2 = 'El tipo lo decide el propósito: narrar sucesos, mostrar cómo es algo concreto, explicar un tema o defender una postura. El tema no decide.';
  const PIDE2 = 'Piden lo que el texto es en conjunto: para qué se escribió, no de qué trata.';

  const M_CUAD = (de, curso) => ['cuaderno', `Cuaderno de ${curso} de ${de}`, de, 'su clase'];
  // «Así se resuelve» (idea 2): cuatro hojas; la correcta en C, D, E y A.
  const RESUELVE_2 = [
    { n: 5, L: 'C', tx: X('La chompa de Ana', null, 'cómo es la chompa de Ana', [
      ['La chompa de Ana es de lana de alpaca, gruesa y suave.', 'ras'],
      ['Es azul, con rombos blancos en el pecho.', 'ras'],
      ['Tiene el cuello alto y los puños tejidos más apretados.', 'ras'],
    ], { alts: { narr: 'el relato de cómo Ana tejió su chompa', desc: 'la descripción de la chompa de Ana', expo: 'una explicación de cómo se teje la lana',
      arg: 'la defensa de las chompas', x: 'la descripción de los rombos del pecho', xpor: 'los rombos son un rasgo, no todo lo que muestra' } }) },
    { n: 6, L: 'D', tx: X('La final de fulbito', null, 'la final de fulbito entre 5.º A y 5.º C', [
      ['El viernes, 5.º A jugó la final de fulbito contra 5.º C.', 'suc'],
      ['Al minuto diez, Jorge metió el primer gol.', 'suc'],
      ['En el segundo tiempo empataron, y el partido se fue a penales.', 'suc'],
      ['Ganó 5.º A, cuatro a tres.', 'suc'],
    ], { alts: { narr: 'el relato de la final de fulbito', desc: 'la descripción de la cancha del colegio', expo: 'una explicación de cómo se patea un penal',
      arg: 'la defensa del equipo de 5.º A', x: 'el relato del gol de Jorge', xpor: 'el gol de Jorge es un suceso, no todo el relato' } }) },
    { n: 7, L: 'E', tx: X('Bancas para el patio', null, 'que se pongan bancas en el patio', [
      ['La dirección debería poner bancas en el patio.', 'tom', { w: 'debería' }],
      ['En el recreo, muchos alumnos comen de pie o sentados en el suelo frío.', 'apo'],
      ['Unas bancas de madera costarían poco y durarían años.', 'apo'],
    ], { alts: { narr: 'el relato de un recreo en el patio', desc: 'la descripción del patio del colegio', expo: 'una explicación de cómo se hace una banca',
      arg: 'la defensa de poner bancas en el patio', x: 'una queja contra los alumnos que comen de pie en el patio', xpor: 'no critica a los alumnos: pide algo para ellos' } }) },
    { n: 8, L: 'A', tx: X('El granizo', null, 'qué es el granizo y cómo se forma', [
      ['El granizo es lluvia que cae como bolitas de hielo.', 'exp'],
      ['Se forma dentro de nubes muy altas, donde hace mucho frío.', 'exp'],
      ['Las gotas suben y bajan dentro de la nube y se cubren de capas de hielo.', 'exp'],
      ['Cuando pesan demasiado, caen.', 'exp'],
    ], { alts: { narr: 'el relato de una granizada en el pueblo', desc: 'la descripción de una nube de granizo en el cielo', expo: 'una explicación de cómo se forma el granizo',
      arg: 'la defensa de protegerse del granizo', x: 'una explicación de por qué llueve', xpor: 'habla de un tipo de lluvia, no de toda lluvia' } }) },
  ];
  const AHORA_2 = [
    X('La llama perdida', null, 'cómo se perdió y apareció una llama', [
      ['Ayer, la llama más chica de don Ramón se perdió en el cerro.', 'suc'],
      ['Su nieta la buscó toda la tarde con una linterna.', 'suc'],
      ['La encontró de noche, junto a un ojo de agua.', 'suc'],
    ]),
    X('El aula de 1.º A', null, 'cómo es el aula de 1.º A', [
      ['El aula de 1.º A es larga y tiene ventanas a los dos lados.', 'ras'],
      ['Las carpetas son verdes y están en filas de cuatro.', 'ras'],
      ['Al fondo hay un estante con libros y un globo terráqueo.', 'ras'],
    ]),
    X('El eco', null, 'qué es el eco y cuándo se oye', [
      ['El eco es un sonido que regresa después de chocar con una pared o un cerro.', 'exp'],
      ['Se oye mejor en lugares abiertos, frente a paredes grandes.', 'exp'],
      ['Si el cerro está lejos, el eco tarda más en volver.', 'exp'],
    ]),
    X('Los perros del barrio', null, 'que se vacune a los perros de la calle', [
      ['La municipalidad tiene que vacunar a los perros que viven en la calle.', 'tom', { w: 'tiene que' }],
      ['Muchos de esos perros duermen junto al colegio.', 'apo'],
      ['Una vacuna a tiempo evita que se enfermen y que contagien a otros.', 'apo'],
    ]),
    X('El arcoíris', null, 'cuándo aparece el arcoíris y dónde se ve', [
      ['El arcoíris aparece cuando el sol ilumina gotas de lluvia.', 'exp'],
      ['Cada gota separa la luz blanca del sol en colores.', 'exp'],
      ['Siempre se ve del lado opuesto al sol: en la mañana, hacia el oeste.', 'exp'],
    ]),
    X('Leer en voz alta', null, 'que los profesores lean cuentos en voz alta', [
      ['Los profesores deberían leer en voz alta un cuento cada semana.', 'tom', { w: 'deberían' }],
      ['Al escucharlos, los alumnos aprenden palabras nuevas.', 'apo'],
      ['Además, se animan a buscar el libro para terminarlo.', 'apo'],
    ]),
  ];

  // Ejemplos de la idea 2. Nivel 1: tipos claros. Nivel 2: una trampa (verbos en una descripción, cifras en una
  // descripción, un rasgo dentro de un relato, un tema científico que se defiende). Nivel 3: forma de San Marcos, con
  // cinco frases; las correctas son B, C, D, E y A.
  const EJ2 = (n, tx) => ejemploTipo(n, tx, D_TIPOS, PREG2);
  const EJ2X = (tx, L, num) => ejemploTipo(3, tx, D_TIPOS, PREG2, L, num);
  const EJEMPLOS_2 = [
    EJ2(1, X('El primer día', M_CUAD('Nilda', 'Comunicación'), 'el primer día de Martín en su nuevo colegio', [
      ['El lunes, Martín llegó temprano a su nuevo colegio.', 'suc'],
      ['Buscó su aula y se sentó al fondo.', 'suc'],
      ['En el recreo, un compañero lo invitó a jugar fulbito.', 'suc'],
    ])),
    EJ2(1, X('Mi cuarto', M_CUAD('Sara', 'Comunicación'), 'cómo es el cuarto de Sara', [
      ['Mi cuarto es pequeño y tiene una ventana que da al cerro.', 'ras'],
      ['Junto a la ventana hay una mesa de madera con mis cuadernos.', 'ras'],
      ['En la pared cuelga una manta tejida por mi abuela.', 'ras'],
    ])),
    EJ2(1, X('La alpaca', ['folleto', 'Folleto de una feria ganadera', 'la asociación de criadores', 'los visitantes'], 'qué es la alpaca y para qué se cría', [
      ['La alpaca es un camélido que vive en la puna, sobre los cuatro mil metros.', 'exp'],
      ['Se cría por su fibra, que se usa para tejer chompas y mantas.', 'exp'],
      ['Cada alpaca se esquila una vez al año.', 'dat'],
    ], { nota: 'la 1 dice cómo es la alpaca, y eso parece una descripción. Pero habla de todas las alpacas, como tema; no muestra a una alpaca concreta, rasgo por rasgo. Explicar qué es un animal y para qué se cría es expositivo.' })),
    EJ2(1, X('Bicicletas al colegio', ['mural', 'Mural del patio', 'el municipio escolar', 'la dirección'], 'que el colegio tenga un lugar para bicicletas', [
      ['El colegio debería tener un lugar seguro para dejar bicicletas.', 'tom', { w: 'debería' }],
      ['Así, más alumnos vendrían pedaleando y no en combi.', 'apo'],
      ['Llegarían con más energía a la primera clase.', 'apo'],
    ])),
    EJ2(1, X('Granizo en la feria', ['mensaje', 'Grupo de la familia Condori', 'la tía Elsa', 'la familia'], 'lo que pasó el domingo en la feria', [
      ['El domingo, la feria estaba llena cuando empezó a granizar.', 'suc'],
      ['Los vendedores taparon sus productos con plásticos.', 'suc'],
      ['Media hora después salió el sol, y todos volvieron a vender.', 'suc'],
    ])),

    EJ2(2, X('El mercado al amanecer', M_CUAD('Iván', 'Comunicación'), 'cómo se ve el mercado al amanecer', [
      ['A las cinco, el mercado todavía está a oscuras.', 'ras'],
      ['Los puestos de papa forman montañas amarillas, moradas y negras.', 'ras'],
      ['El aire huele a pan y a hierbas.', 'ras'],
      ['Las caseras, con mantas gruesas, conversan junto a sus braseros.', 'ras'],
    ])),
    EJ2(2, X('El año bisiesto', ['folleto', 'Calendario de la posta', 'la posta', 'las familias'], 'qué es un año bisiesto y para qué sirve', [
      ['Un año bisiesto tiene 366 días, con un 29 de febrero.', 'dat', { cifra: true }],
      ['Ese día de más se agrega cada cuatro años.', 'dat', { cifra: true }],
      ['Así el calendario no se adelanta a las estaciones: la Tierra tarda casi 365 días y un cuarto en dar la vuelta al Sol.', 'exp', { cifra: true }],
    ])),
    EJ2(2, X('La quinua de Rosa', M_CUAD('Edwin', 'Comunicación'), 'la cosecha de quinua de Rosa', [
      ['En abril, Rosa cosechó la quinua de su chacra.', 'suc'],
      ['Los granos eran pequeños, blancos y redondos.', 'ras'],
      ['Los secó al sol una semana y después los llevó a vender a Juliaca.', 'suc'],
    ])),
    EJ2(2, X('Un filtro para el caño', ['mural', 'Mural del club de Ciencias', 'el club de Ciencias', 'la dirección'], 'que se ponga un filtro en el caño del colegio', [
      ['Hay que poner un filtro en el caño del colegio.', 'tom', { w: 'Hay que' }],
      ['El agua de la red trae a veces tierra y microbios.', 'apo'],
      ['Un filtro cuesta menos que las pastillas para el dolor de estómago.', 'apo'],
    ])),
    EJ2(2, X('La balsa de mi tío', M_CUAD('Elmer', 'Comunicación'), 'cómo es la balsa del tío de Elmer', [
      ['La balsa de mi tío mide unos cuatro metros de largo.', 'ras', { cifra: true }],
      ['Es angosta y termina en punta, con la cabeza de un puma.', 'ras'],
      ['Sus atados de totora están amarrados con soga de ichu.', 'ras'],
    ])),

    EJ2X(X('Las bolsas del mercado', null, 'que el mercado deje de regalar bolsas de plástico', [
      ['Las tiendas del mercado deberían dejar de regalar bolsas de plástico.', 'tom', { w: 'deberían' }],
      ['Una bolsa se usa unos minutos y tarda muchos años en deshacerse.', 'apo'],
      ['Muchas terminan en el lago, enredadas en la totora.', 'apo'],
      ['Una bolsa de tela dura años y se lava fácil.', 'apo'],
    ], { alts: { narr: 'el relato de cómo llegan las bolsas de plástico al lago', desc: 'la descripción de una bolsa de tela', expo: 'una explicación de cuánto dura una bolsa',
      arg: 'la defensa de no regalar bolsas de plástico', x: 'una queja contra los compradores del mercado', xpor: 'no critica a los compradores: pide algo a las tiendas' },
      por: { expo: 'la 2 dice cuánto dura una bolsa, pero ese dato apoya el pedido de la 1', narr: 'la 3 dice adónde van las bolsas, pero no cuenta un suceso: apoya el pedido' } }), 'B', 31),
    EJ2X(X('El viaje a Taquile', null, 'el viaje del aula de 2.º B a Taquile', [
      ['El sábado, el aula de 2.º B viajó en lancha a la isla de Taquile.', 'suc'],
      ['Al llegar, subieron una larga escalera de piedra hasta la plaza.', 'suc'],
      ['Allí vieron a los tejedores trabajar sus chullos.', 'suc'],
      ['Volvieron cansados, pero con fotos para el mural.', 'suc'],
    ], { alts: { narr: 'el relato del viaje de un aula a Taquile', desc: 'la descripción de la isla de Taquile', expo: 'una explicación de cómo se tejen los chullos',
      arg: 'una propuesta para que cada aula haga un viaje a Taquile', x: 'el relato de cómo se teje en Taquile', xpor: 'los tejedores son una parte del viaje' } }), 'C', 32),
    EJ2X(X('La sal de Maras', null, 'cómo se saca la sal en Maras', [
      ['En Maras, Cusco, la sal se saca de un manantial de agua salada.', 'exp'],
      ['El agua se reparte en miles de pozas pequeñas en la ladera.', 'exp'],
      ['El sol evapora el agua, y en el fondo de cada poza queda la sal.', 'exp'],
      ['Cada familia trabaja sus propias pozas.', 'dat'],
    ], { alts: { narr: 'el relato de cómo una familia saca la sal de sus pozas en Maras', desc: 'la descripción del paisaje de Maras', expo: 'una explicación de cómo se saca la sal en Maras',
      arg: 'la defensa del trabajo de las familias de Maras', x: 'una explicación de cómo se evapora el agua', xpor: 'la evaporación es un paso, no todo el proceso' } }), 'D', 33),
    EJ2X(X('La casa del abuelo', null, 'cómo es la casa del abuelo', [
      ['La casa de mi abuelo es de adobe y tiene techo de calamina.', 'ras'],
      ['Tiene un patio de tierra con un molle en el centro.', 'ras'],
      ['Las puertas son azules, y en la de la cocina cuelga una campanita.', 'ras'],
      ['Detrás hay un corral de piedra para las ovejas.', 'ras'],
    ], { alts: { narr: 'el relato de una visita a la casa del abuelo', desc: 'la descripción de la casa del abuelo', expo: 'una explicación de cómo se construye con adobe',
      arg: 'la defensa de las casas de adobe', x: 'la descripción del corral de las ovejas', xpor: 'el corral es una parte de la casa, no toda' } }), 'E', 34),
    EJ2X(X('Los andenes', null, 'qué son los andenes y para qué sirven', [
      ['Los andenes son terrazas de cultivo construidas en las laderas de los cerros.', 'exp'],
      ['Cada terraza tiene un muro de piedra que sostiene la tierra.', 'exp'],
      ['Así, el agua de lluvia no arrastra el suelo cerro abajo.', 'exp'],
      ['Muchos andenes tienen cientos de años y se siguen usando.', 'dat'],
    ], { alts: { narr: 'el relato de cómo se construyeron los andenes', desc: 'la descripción de un andén de Puno', expo: 'una explicación de qué son los andenes',
      arg: 'la defensa de volver a cultivar en andenes', x: 'una explicación de cómo la lluvia arrastra el suelo de los cerros', xpor: 'la lluvia se nombra, pero el texto trata de los andenes' } }), 'A', 35),
  ];

  // «En el mundo» de la idea 2 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): el Código Internacional de
  // Nomenclatura para algas, hongos y plantas pide publicar un nombre nuevo con una descripción o una diagnosis; desde el
  // 1 de enero de 2012 puede escribirse en latín o en inglés (Código de Melbourne, 2011, art. 39.2; Knapp y otros, 2011,
  // PhytoKeys, PMC3174450).
  const MUNDO_2 = {
    hecho: 'Una planta nueva necesita una descripción para tener nombre',
    parrafos: [
      'Cuando una botánica encuentra en la puna una planta que nadie había nombrado, no le basta con ponerle un nombre. Las reglas internacionales de los botánicos piden publicar una descripción: cómo son sus hojas, sus flores y sus frutos, y en qué se distingue de las parecidas. Desde 2012, esa descripción puede ir en latín o en inglés.',
      'El tema es científico, pero ese texto se escribe para que cualquiera pueda reconocer la planta. Por eso muestra rasgo por rasgo cómo es, sin contar lo que pasó en la expedición ni defender nada.',
    ],
    pregunta: {
      texto: 'Una botánica escribe sobre una planta nueva: «Hojas en roseta, cubiertas de pelos blancos; flores amarillas, de pétalos cortos». ¿Qué tipo de texto es?',
      opciones: [
        { id: 'c', texto: 'Descriptivo: muestra cómo es esa planta', correcta: true },
        { id: 'e1', texto: 'Expositivo: trata de un tema científico', error: 'RVT6', siFuera: 'Es cierto que el tema es científico, pero el tema no decide: el texto no explica cómo funciona nada, muestra cómo es esa planta.' },
        { id: 'e2', texto: 'Narrativo: cuenta cómo una botánica halló una planta', error: 'RV13', siFuera: 'Es cierto que detrás hay un hallazgo, pero el texto no cuenta lo que pasó: solo dice cómo son las hojas y las flores.' },
      ],
      porque: 'Dice cómo son las hojas y las flores de una planta concreta, rasgo por rasgo, para que otros la reconozcan: su propósito es describir.',
    },
    fuente: 'Código Internacional de Nomenclatura para algas, hongos y plantas (Melbourne, 2011), art. 39.2.',
  };

  const proposito = {
    id: 'proposito',
    titulo: 'El propósito decide el tipo',
    pregunta: '¿Qué decide el tipo de un texto?',
    temas: ['Textos expositivos', 'Textos narrativos y descriptivos', 'Textos argumentativos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Cuatro textos sobre la helada', texto: 'Cuatro alumnos de 5.º A escribieron para el periódico mural sobre lo mismo: la helada que quema las chacras. Cada uno lo hizo con otra intención, y por eso sus textos no se parecen.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(VERS.narra), estado: {} } },
        { titulo: 'Los tipos de texto', texto: 'Los libros de academia reparten los textos en cuatro tipos: narrativo, descriptivo, expositivo y argumentativo. Algunos suman el instructivo, como una receta, y el dialogado; en este tema no hacen falta.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia de versión y toca cada oración. La lectura dice qué hace esa oración: si cuenta algo que pasó, si muestra cómo es algo, si explica o si propone algo.' },
      ],
    },
    actividad: 'Tocar las oraciones de cuatro textos sobre la helada y ver qué hace cada una.',
    aprendizaje: 'El tipo lo decide para qué se escribe: contar sucesos, mostrar cómo es algo, explicar un tema o defender una postura; el tema no decide.',
    ejemplos: EJEMPLOS_2,
    juega: JUEGO_2,
    predice: {
      pregunta: 'Lucía escribió en su cuaderno sobre una persona: su abuela Juana. ¿Qué tipo de texto es, según su propósito?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: opcionesTipo(ABUELA),
      dibujo: fig(figTx(ABUELA, 'c')),
      revelar: fig(figTx(ABUELA, 'c'), marcar(['c1', 'c2', 'c3', 'c4'], 'f')),
      coincide: 'Coincide: el texto habla de una persona, pero no cuenta nada que le pase; muestra cómo es.',
    },
    mira: {
      haz: ['Mira qué hacen la 1 y la 2', 'Mira qué hacen la 3 y la 4', 'Decide el tipo'],
      datos: figTx(ABUELA, 'c'),
      voz: 'Primero el tema; después, qué hace cada oración.',
      pasos: [
        { estado: {}, texto: 'El tema es una persona. Parece que el texto va a contar su vida, pero hay que mirar qué hace cada oración.',
          ecuacion: ['tema: la abuela'] },
        { estado: marcar(['c1', 'c2'], 'i', { nuevo: ['c1', 'c2'] }), texto: 'La 1 y la 2 muestran rasgos: cómo es su pelo y cómo son sus manos.',
          ecuacion: [cubre('1'), ' y ', cubre('2'), ': rasgos'] },
        { estado: marcar(['c1', 'c2', 'c3', 'c4'], 'i', { nuevo: ['c3', 'c4'] }), texto: 'La 3 y la 4 también: qué lleva siempre y cómo ríe. Ninguna cuenta algo que pasó en un momento.',
          ecuacion: [cubre('3'), ' y ', cubre('4'), ': rasgos'] },
        { estado: marcar(['c1', 'c2', 'c3', 'c4'], 'f'), texto: 'Todo el texto muestra cómo es la abuela: es descriptivo. El tema, una persona, no decidía el tipo.',
          ecuacion: [justo('propósito: mostrar'), ' → descriptivo'] },
      ],
    },
    regla: {
      texto: 'El tipo de un texto lo decide su propósito, para qué se escribió. El narrativo cuenta sucesos en orden. El descriptivo muestra cómo es algo concreto. El expositivo informa o explica un tema: qué es, cómo funciona, por qué ocurre. El argumentativo defiende una postura. El tema no decide.',
      ecuacion: [cubre('las oraciones'), ' → ', justo('propósito'), ' → tipo   ·   el tema no decide'],
      voz: 'Pregúntate para qué se escribió el texto entero.',
      condicion: 'se mira para qué se escribió el texto entero, y no de qué trata.',
      dibujo: fig(figTx(ABUELA, 'c'), marcar(['c1', 'c2', 'c3', 'c4'], 'i')),
    },
    mundo: MUNDO_2,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveTipo(RESUELVE_2[s % RESUELVE_2.length], D_TIPOS, REGLA2, PIDE2); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otro texto. Pregúntate para qué se escribió.',
      generar(s) { return ahoraTipo(AHORA_2, 41, s, D_TIPOS, PREG2); },
    },
  };

  // ---------- Idea 3: explicar o defender una postura (nueva; etapa 12) ----------
  // Un texto argumenta si el autor toma partido con sus propias palabras: propone, pide o valora. Explicar causas con
  // «porque», traer cifras o contar lo que otros opinan no es tomar partido. La pregunta: «¿En qué oración toma partido
  // el autor?», con «En la k» y «Ninguna» (las mismas siete letras: el largo no delata).
  // Códigos: RV14 (no ve la postura), RV33 y RV7 (ve una postura en una explicación), RV41 (en una cifra), RV42 (toma una
  // razón por la propuesta), RV50 (toma la opinión de otros por la del autor), RV57 (un trozo que no organiza).
  const PREG3 = tx => `«${tx.titulo}»: ¿en qué oración toma partido el autor?`;
  const NINGUNA3 = 'Ninguna';
  const enLa = k => `En la ${k}`;
  // Por oración, los códigos candidatos de quien la elige (de más a menos específico); se reparten sin repetir.
  function codigos3(tx) {
    const arg = tx.tipo === 'arg', usados = new Set(arg ? ['RV14'] : []), out = {};
    const cand = x => (x.h === 'cit' ? ['RV50'] : x.h === 'apo' ? ['RV42', 'RV41', 'RV57'] : x.h === 'dat' ? ['RV41', 'RV57', 'RV42']
      : x.porque ? ['RV33', 'RV7', 'RV57'] : x.h === 'exp' ? ['RV7', 'RV33', 'RV57'] : ['RV57', 'RVT11']);
    for (const x of tx.o) {
      if (x.h === 'tom') continue;
      const c = cand(x).find(k => !usados.has(k));
      if (!c) falla(`${tx.titulo}: sin código libre para la ${x.n}`);
      usados.add(c); out[x.n] = c;
    }
    return out;
  }
  function siFuera3(tx, x) {
    const e = tx.tom;
    const fin = e ? ` Toma partido la ${e.n}: «${e.w}».` : ' Nadie propone, pide ni valora algo: el texto explica.';
    if (x.h === 'cit') return `Es cierto que en la ${x.n} hay una opinión, pero es de otros: el autor solo cuenta lo que ellos piensan.${fin}`;
    if (x.h === 'apo') return `Bien visto que la ${x.n} va con la postura, pero es una razón que la apoya, no la propuesta.${fin}`;
    if (x.h === 'dat') return `Es cierto que la ${x.n} trae un dato, pero un dato solo informa: no propone ni valora nada.${fin}`;
    if (x.porque) return `Es cierto que la ${x.n} da una razón con «${/por eso/i.test(x.t) ? 'por eso' : 'porque'}», pero es la causa de un hecho, no una postura.${fin}`;
    return `Es cierto que la ${x.n} dice algo importante, pero solo explica: no propone, no pide ni valora.${fin}`;
  }
  const siNinguna3 = tx => `Es cierto que casi todo el texto informa, pero la ${tx.tom.n} toma partido: «${tx.tom.w}» ${/^(es|lo mejor|es urgente|es injusto)/i.test(tx.tom.w) ? 'valora' : 'propone o pide'} algo.`;
  function opciones3(tx) {
    const cod = codigos3(tx);
    const ops = tx.o.map(x => (x.h === 'tom' ? { id: 'c', texto: enLa(x.n), correcta: true } : { id: `e${x.n}`, texto: enLa(x.n), error: cod[x.n], siFuera: siFuera3(tx, x) }));
    ops.push(tx.tom ? { id: 'e0', texto: NINGUNA3, error: 'RV14', siFuera: siNinguna3(tx) } : { id: 'c', texto: NINGUNA3, correcta: true });
    return ops;
  }
  const resp3 = tx => (tx.tom ? enLa(tx.tom.n) : NINGUNA3);
  const porque3 = tx => (tx.tom ? `La ${tx.tom.n} toma partido: «${tx.tom.w}» es del autor y ${/^(es|lo mejor|es urgente|es injusto)/i.test(tx.tom.w) ? 'valora' : 'propone o pide'} algo; las demás informan o lo apoyan.`
    : 'Ninguna oración propone, pide ni valora algo: el texto explica, aunque use causas, cifras u opiniones de otros.');
  const D3 = [
    'Toma partido el autor que propone, pide o valora algo con sus propias palabras.',
    'Argumentativo: el autor toma partido y lo demás lo apoya. Expositivo: informa o explica, sin tomar partido.',
  ];

  // El juego: dos textos sobre el chuño en el mural de la feria escolar.
  const M_FERIA = de => ['mural', 'Mural de la feria escolar', de, 'las familias'];
  const CHUNO = {
    A: X('Cómo se hace el chuño', M_FERIA('el club de Ciencias'), 'cómo se hace el chuño', [
      ['En junio, las familias extienden papas amargas sobre el ichu, al aire libre.', 'exp'],
      ['De noche, con la helada, las papas se congelan.', 'exp'],
      ['De día, el sol las descongela y empiezan a soltar su agua.', 'exp'],
      ['Después de varios días, se pisan para sacarles el agua que queda.', 'exp'],
    ]),
    B: X('Chuño en el quiosco', M_FERIA('el municipio escolar'), 'que el quiosco venda chuño', [
      ['El quiosco del colegio debería vender chuño sancochado en el recreo.', 'tom', { w: 'debería' }],
      ['El chuño dura años guardado, sin malograrse.', 'apo'],
      ['Una porción de chuño cuesta menos que un paquete de galletas.', 'apo'],
      ['Algunos padres dicen que a sus hijos no les gusta.', 'cit'],
    ]),
  };
  const LECT3 = { exp: 'explica cómo se hace: no toma partido', tom: 'toma partido', apo: 'apoya lo que se propone, pero no lo propone', cit: 'cuenta lo que opinan otros, no el autor' };
  const JUEGO_3 = {
    consigna: 'En el mural de la feria hay dos textos sobre el chuño, de dos autores. Toca cada oración y mira si toma partido.',
    mision: { texto: 'En el texto B, toca la oración donde opinan otras personas, y no el autor.', logrado: val => val.v === 'B' && val.k === 4,
      bien: 'La 4 del texto B: opinan los padres. El autor toma partido en la 1.' },
    voz: '¿Quién opina aquí: el autor u otros?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que tocas' }, { s: 'A y B', t: 'dos textos de dos autores' }],
    controles: [
      { id: 'v', etiqueta: 'Texto', opciones: [{ valor: 'A', texto: 'A' }, { valor: 'B', texto: 'B' }], inicio: 'A' },
      { id: 'k', etiqueta: 'Oración', opciones: [1, 2, 3, 4].map(n => ({ valor: n, texto: `la ${n}` })), inicio: 1 },
    ],
    dibujo: val => ({ datos: figTx(CHUNO[val.v]), estado: marcar([`s${val.k}`], 'i') }),
    lectura: val => {
      const x = CHUNO[val.v].o[val.k - 1];
      return [cubre(`La ${val.k}`), ` ${LECT3[x.h]}${x.w ? `: «${x.w}»` : ''}`];
    },
    minimo: 4,
  };

  // La predicción: un folleto lleno de «porque» y de cifras que solo explica. El juego no mostró causas.
  const PAMPA = X('Por qué hiela más en las pampas', ['folleto', 'Folleto del club de Ciencias', 'el club de Ciencias', 'los agricultores'], 'por qué hiela más en las pampas', [
    ['En las noches de julio, las pampas del altiplano amanecen más heladas que las laderas de los cerros.', 'exp'],
    ['Pasa porque el aire frío pesa más que el aire tibio.', 'exp', { porque: true }],
    ['Por eso, de noche, el aire frío baja por los cerros y se junta abajo.', 'exp', { porque: true }],
    ['En una madrugada de julio, la pampa puede amanecer a diez grados bajo cero.', 'dat', { cifra: true }],
  ]);
  const PRED3 = [
    { id: 'e2', texto: enLa(2), error: 'RV33', siFuera: 'Es cierto que la 2 da una razón con «porque», pero es la causa de un hecho: por qué hiela más abajo. No propone ni valora nada.' },
    { id: 'e3', texto: enLa(3), error: 'RV7', siFuera: 'Es cierto que la 3 saca una consecuencia con «por eso», pero sigue explicando lo que pasa con el aire: nadie pide nada.' },
    { id: 'e4', texto: enLa(4), error: 'RV41', siFuera: 'Es cierto que la 4 trae una cifra, pero una cifra solo informa cuánto frío hace: no toma partido.' },
    { id: 'c', texto: NINGUNA3, correcta: true },
  ];

  // «Así se resuelve» (idea 3): hojas de cuatro oraciones con «En la 1…4» y «Ninguna», en ese orden, como en un
  // examen; la correcta en B, E, D y A.
  function resuelve3(R) {
    const tx = R.tx, alts = tx.o.map(x => enLa(x.n)).concat(NINGUNA3);
    if (alts.length !== 5) falla(`${tx.titulo}: una hoja de la idea 3 tiene cuatro oraciones`);
    const L = LETRAS[tx.tom ? tx.tom.n - 1 : 4];
    if (L !== R.L) falla(`${tx.titulo}: la correcta va en ${L}, no en ${R.L}`);
    const sop = simTx(R.n, tx, alts, '¿En qué oración toma partido el autor?'), cod = codigos3(tx);
    const malas = tx.o.filter(x => x.h !== 'tom').map(x => [mala(LETRAS[x.n - 1]), ` la ${x.n} ${LECT3_CORTA[x.porque ? 'por' : x.h]}`]);
    if (tx.tom) malas.push([mala('E'), ' sí hay una postura']);
    const junta = xs => xs.flatMap((x, i) => (i ? ['; ', ...x] : x)).concat('.');
    void cod;
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${PREG3(tx)}`, datos: D3, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(L), ': ', resp3(tx)],
      pasos: [
        { tipo: 'pide', texto: 'Piden la oración donde el mismo autor propone, pide o valora algo; si no hay ninguna, la respuesta es «Ninguna».' },
        { tipo: 'datos', texto: `Qué hace cada oración: ${tx.o.map(x => `la ${x.n} ${HACE[x.h]}`).join('; ')}.` },
        { tipo: 'regla', texto: 'Toma partido quien propone, pide o valora con sus palabras. Una causa con «porque», una cifra o la opinión de otros no es tomar partido.' },
        { tipo: 'aplica', texto: junta(malas.slice(0, 2)) },
        { tipo: 'aplica', texto: junta(malas.slice(2)) },
        { tipo: 'sentido', texto: [buena(L), ': ', justo(resp3(tx)), '. ', porque3(tx)],
          dibujo: { datos: sop, estado: { marcas: Object.assign(tx.tom ? { [`h${tx.tom.n}`]: 'f' } : {}, { [L]: 'f' }), tachar: LETRAS.split('').filter(x => x !== L), fondo: true } } },
      ],
    };
  }
  const LECT3_CORTA = { exp: 'explica', por: 'da una causa', dat: 'da un dato', apo: 'apoya la postura', cit: 'cuenta lo que opinan otros', suc: 'cuenta un suceso', ras: 'muestra un rasgo' };
  const RESUELVE_3 = [
    { n: 9, L: 'B', tx: X('La feria del libro', null, 'que la feria del libro llegue a Puno', [
      ['Cada año, la gran feria del libro se hace en la capital del país.', 'dat'],
      ['Los organizadores deberían llevar una parte de la feria a Puno.', 'tom', { w: 'deberían' }],
      ['En Puno hay miles de escolares que nunca fueron a una feria de libros.', 'apo'],
      ['Algunos libreros dicen que viajar tan lejos les cuesta mucho.', 'cit'],
    ]) },
    { n: 10, L: 'E', tx: X('La fibra de alpaca', null, 'cómo es la fibra de alpaca', [
      ['La fibra de alpaca es más suave que la lana de oveja.', 'dat'],
      ['Abriga mucho porque guarda aire entre sus fibras.', 'exp', { porque: true }],
      ['Muchos tejedores dicen que es la mejor fibra del mundo.', 'cit'],
      ['Una alpaca da unos tres kilos de fibra al año.', 'dat', { cifra: true }],
    ]) },
    { n: 11, L: 'D', tx: X('Las bancas de la plaza', null, 'que se cambien las bancas de la plaza', [
      ['Las bancas de la plaza están rotas desde el año pasado.', 'dat'],
      ['Los adultos mayores no tienen dónde sentarse a conversar.', 'apo'],
      ['Unos vecinos dicen que la culpa es de los jóvenes.', 'cit'],
      ['La municipalidad tiene que cambiarlas este mes.', 'tom', { w: 'tiene que' }],
    ]) },
    { n: 12, L: 'A', tx: X('Leer en quechua', null, 'que los colegios enseñen a leer en quechua', [
      ['Los colegios de la provincia deberían enseñar a leer en quechua.', 'tom', { w: 'deberían' }],
      ['Muchos alumnos lo hablan en casa con sus abuelos.', 'apo'],
      ['El quechua tiene un alfabeto oficial desde 1985.', 'dat', { cifra: true }],
      ['Algunos padres opinan que basta con el castellano.', 'cit'],
    ]) },
  ];
  const AHORA_3 = [
    X('El reloj de sol', null, 'cómo marca la hora un reloj de sol', [
      ['Un reloj de sol marca la hora con la sombra de un palo.', 'exp'],
      ['La sombra se mueve porque el sol cambia de lugar en el cielo.', 'exp', { porque: true }],
      ['Al mediodía, la sombra es la más corta del día.', 'dat'],
    ]),
    X('El caño de la cancha', null, 'que se arregle el caño de la cancha', [
      ['El caño de la cancha gotea de día y de noche.', 'dat'],
      ['Es urgente arreglarlo antes de que llegue el verano.', 'tom', { w: 'Es urgente' }],
      ['Una gota por segundo bota más de cien litros de agua al mes.', 'apo', { cifra: true }],
    ]),
    X('Clases de natación', null, 'que el colegio dé clases de natación', [
      ['En la provincia hay muchos ríos y un lago muy grande.', 'dat'],
      ['Pocos niños aprenden a nadar en el colegio.', 'apo'],
      ['El colegio debería dar clases de natación en la piscina municipal.', 'tom', { w: 'debería' }],
      ['Algunos padres temen que sus hijos se resfríen.', 'cit'],
    ]),
    X('La vicuña', null, 'cómo es y cómo vive la vicuña', [
      ['La vicuña es el camélido más pequeño de los Andes.', 'dat'],
      ['Su fibra es muy fina y una de las más caras del mundo.', 'dat'],
      ['Los turistas dicen que es el animal más elegante de la puna.', 'cit'],
      ['Vive en grupos de un macho con varias hembras y sus crías.', 'exp'],
    ]),
    X('El aniversario', null, 'una feria de comidas para el aniversario', [
      ['Lo mejor para el aniversario del aula es una feria de comidas.', 'tom', { w: 'Lo mejor' }],
      ['Con lo que se venda, el aula compraría libros.', 'apo'],
      ['El año pasado, la fiesta bailable dejó deudas.', 'dat'],
      ['Algunos alumnos prefieren un campeonato de vóley.', 'cit'],
    ]),
    X('Internet en la biblioteca', null, 'que la biblioteca tenga un internet más rápido', [
      ['La biblioteca municipal tiene diez computadoras.', 'dat'],
      ['Muchos alumnos hacen allí sus tareas por las tardes.', 'apo'],
      ['Algunos vecinos dicen que el internet es lento.', 'cit'],
      ['La municipalidad debe contratar un internet más rápido.', 'tom', { w: 'debe' }],
    ]),
  ];

  // Ejemplos de la idea 3. Nivel 1: la postura clara o ninguna. Nivel 2: una trampa (la opinión de otros, una causa
  // con «porque», una cifra). Nivel 3: hoja de cuatro oraciones y «Ninguna»; las correctas son C, D, E, A y B.
  function ejemplo3(nivel, tx, num) {
    const base = { nivel, titulo: tx.titulo, datos: D3 };
    if (nivel < 3) {
      const sol = [{ texto: [justo(resp3(tx)), `. ${porque3(tx)}`] }];
      if (tx.nota) sol.push({ texto: [cubre('La trampa'), `: ${tx.nota}`] });
      else if (nivel === 2) {
        const t = tx.o.find(x => x.h === 'cit') || tx.o.find(x => x.porque) || tx.o.find(x => x.h === 'dat');
        sol.push({ texto: [cubre('La trampa'), `: ${siFuera3(tx, t)}`] });
      }
      return Object.assign(base, { enunciado: PREG3(tx), figura: fig(figTx(tx)), solucion: sol, respuesta: [justo(resp3(tx))] });
    }
    const alts = tx.o.map(x => enLa(x.n)).concat(NINGUNA3), L = LETRAS[tx.tom ? tx.tom.n - 1 : 4];
    const malas = tx.o.filter(x => x.h !== 'tom').map(x => [mala(LETRAS[x.n - 1]), ` la ${x.n} ${LECT3_CORTA[x.porque ? 'por' : x.h]}`]);
    if (tx.tom) malas.push([mala('E'), ' sí hay una postura']);
    const junta = xs => xs.flatMap((x, i) => (i ? ['; ', ...x] : x)).concat('.');
    return Object.assign(base, {
      enunciado: `Pregunta ${num} del simulacro. ${PREG3(tx)}`, alternativas: alts, figura: fig(simTx(num, tx)),
      solucion: [{ texto: [justo(resp3(tx)), `. ${porque3(tx)}`] }, { texto: junta(malas.slice(0, 2)) }, { texto: junta(malas.slice(2)) }],
      respuesta: [buena(L), ': ', justo(resp3(tx))],
    });
  }
  const M_MUR = de => ['mural', 'Mural del patio', de, 'todo el colegio'];
  const EJEMPLOS_3 = [
    ejemplo3(1, X('El recreo largo', M_MUR('el municipio escolar'), 'que el recreo dure media hora', [
      ['El recreo debería durar media hora, y no quince minutos.', 'tom', { w: 'debería' }],
      ['En quince minutos no alcanza para comer y jugar.', 'apo'],
      ['En otros colegios de la provincia, el recreo ya dura media hora.', 'dat'],
    ])),
    ejemplo3(1, X('Colmenas en el huerto', M_MUR('el club de Ciencias'), 'que se pongan colmenas en el huerto', [
      ['Las abejas visitan las flores del huerto todas las mañanas.', 'dat'],
      ['Deberíamos poner unas colmenas en el huerto del colegio.', 'tom', { w: 'Deberíamos' }],
      ['Así, las plantas darían más frutos.', 'apo'],
    ])),
    ejemplo3(1, X('El huerto del colegio', M_MUR('el municipio escolar'), 'que el colegio tenga un huerto', [
      ['Muchos colegios de la región tienen un huerto.', 'dat'],
      ['En un huerto se aprende a sembrar y a cuidar el agua.', 'apo'],
      ['Nuestro colegio también debe tener uno.', 'tom', { w: 'debe' }],
    ])),
    ejemplo3(1, X('La biblioteca los sábados', ['mensaje', 'Grupo de 4.º B', 'Sofía', 'sus compañeros'], 'que la biblioteca abra los sábados', [
      ['Los sábados, la biblioteca municipal está cerrada.', 'dat'],
      ['Es una pena, porque ese día tenemos más tiempo para leer.', 'tom', { w: 'Es una pena' }],
      ['Varios vecinos firmaron una carta para pedir que abra.', 'cit'],
    ])),
    ejemplo3(1, X('El soroche', ['folleto', 'Folleto de la posta de Juliaca', 'la posta', 'los visitantes'], 'qué es el soroche', [
      ['El soroche es el malestar que siente quien sube rápido a la altura.', 'exp'],
      ['Da dolor de cabeza y cansancio porque arriba el aire tiene menos oxígeno.', 'exp', { porque: true }],
      ['Suele pasar en uno o dos días.', 'dat', { cifra: true }],
    ])),

    ejemplo3(2, X('La feria de los jueves', ['mensaje', 'Grupo de vecinos del barrio', 'un vecino', 'los vecinos'], 'que la feria se amplíe a la plaza', [
      ['La feria de los jueves se llena de compradores de otros distritos.', 'dat'],
      ['Algunos vendedores dicen que no hay espacio para todos.', 'cit'],
      ['Además, la vereda queda bloqueada hasta la tarde.', 'apo'],
      ['La municipalidad tendría que ampliar la feria hasta la plaza.', 'tom', { w: 'tendría que' }],
    ])),
    ejemplo3(2, X('El lago baja', ['folleto', 'Boletín de la asociación de pescadores', 'la asociación', 'los socios'], 'por qué bajó el nivel del lago', [
      ['Este año, el nivel del lago bajó varios centímetros.', 'dat'],
      ['Algunos pescadores dicen que es la peor bajada que recuerdan.', 'cit'],
      ['El nivel baja porque llovió menos y el sol evaporó más agua.', 'exp', { porque: true }],
    ])),
    ejemplo3(2, X('El bus de la comunidad', M_MUR('el municipio escolar'), 'que el bus pare frente al colegio', [
      ['Es injusto que el bus de la comunidad no pare frente al colegio.', 'tom', { w: 'Es injusto' }],
      ['Los alumnos caminan veinte minutos por la carretera.', 'dat', { cifra: true }],
      ['Hacerlo parar alargaría el viaje apenas un minuto.', 'apo'],
    ], { nota: 'la 3 dice «apenas un minuto», y «apenas» suena a opinión. Pero la 3 no pide nada: dice cuánto se alargaría el viaje, y esa razón apoya la 1. Quien valora es la 1, con «Es injusto».' })),
    ejemplo3(2, X('El cuy en la comida', ['folleto', 'Folleto de la posta', 'la posta', 'las familias'], 'qué aporta el cuy a la comida', [
      ['La carne de cuy tiene mucha proteína y poca grasa.', 'dat'],
      ['Por eso, varios nutricionistas la recomiendan para los niños.', 'cit'],
      ['El cuy se cría en casa y come alfalfa y restos de verduras.', 'exp'],
    ])),
    ejemplo3(2, X('Agua para el biohuerto', M_MUR('el club de Ciencias'), 'que se instale un tanque de agua de lluvia', [
      ['El biohuerto se seca cada año en agosto.', 'dat'],
      ['Hay que instalar un tanque para juntar el agua de lluvia.', 'tom', { w: 'Hay que' }],
      ['Así, el agua de febrero alcanzaría para los meses secos.', 'apo'],
      ['Las plantas se secan porque en agosto casi no llueve.', 'exp', { porque: true }],
    ])),

    ejemplo3(3, X('La biblioteca en la tarde', null, 'que la biblioteca abra también en la tarde', [
      ['La biblioteca del colegio abre de ocho a doce.', 'dat'],
      ['A esa hora, casi todos los alumnos están en clase.', 'apo'],
      ['Lo mejor sería abrirla también en la tarde.', 'tom', { w: 'Lo mejor sería' }],
      ['Algunos profesores opinan que no hay quién la atienda.', 'cit'],
    ]), 41),
    ejemplo3(3, X('Las bolsas de pan', null, 'que cada familia lleve su bolsa de tela', [
      ['Cada mañana, la panadería del barrio entrega unas cien bolsas de papel.', 'dat', { cifra: true }],
      ['La mayoría termina en la basura antes del mediodía.', 'apo'],
      ['Algunos vecinos dicen que les gusta recibir el pan en bolsa.', 'cit'],
      ['Por eso, propongo que cada familia lleve su bolsa de tela.', 'tom', { w: 'propongo', porque: true }],
    ]), 42),
    ejemplo3(3, X('Las papas amargas', null, 'por qué se siembran papas amargas en la puna', [
      ['Las heladas de junio pueden quemar las hojas de la papa.', 'exp'],
      ['Las papas amargas resisten mejor porque sus hojas aguantan más el frío.', 'exp', { porque: true }],
      ['Muchos agricultores dicen que son las más seguras para la puna.', 'cit'],
      ['En la puna, una helada fuerte puede bajar a cinco grados bajo cero.', 'dat', { cifra: true }],
    ]), 43),
    ejemplo3(3, X('Un semáforo en la esquina', null, 'que se ponga un semáforo en la esquina', [
      ['La esquina del colegio necesita un semáforo con urgencia.', 'tom', { w: 'necesita' }],
      ['A la hora de salida, cruzan más de trescientos alumnos.', 'dat', { cifra: true }],
      ['Los autos bajan rápido porque la avenida es de bajada.', 'exp', { porque: true }],
      ['Los padres de familia piden un policía de tránsito.', 'cit'],
    ]), 44),
    ejemplo3(3, X('La radio del colegio', null, 'que la radio del colegio lea noticias', [
      ['Cada recreo, la radio del colegio pone la misma música.', 'dat'],
      ['Deberíamos usarla también para leer noticias de la provincia.', 'tom', { w: 'Deberíamos' }],
      ['Así, los alumnos sabrían qué pasa cerca de ellos.', 'apo'],
      ['Algunos alumnos dicen que prefieren solo música.', 'cit'],
    ]), 45),
  ];

  // «En el mundo» de la idea 3 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): D. Leg. 1044, Ley de Represión
  // de la Competencia Desleal, art. 16 (principio de autenticidad): son desleales los actos que impiden que el
  // destinatario reconozca la publicidad como tal; la práctica exige advertirla («publirreportaje», «publicidad»).
  // Indecopi sancionó a influenciadores por publicidad encubierta en historias de Instagram (Res. 055-2022-CCD y
  // 013-2025-CCD, reseñadas en LP Derecho).
  const MUNDO_3 = {
    hecho: 'Un anuncio no puede disfrazarse de noticia',
    parrafos: [
      'En el Perú, la ley de competencia desleal, en el artículo 16 del Decreto Legislativo 1044, manda que la publicidad se reconozca como publicidad. Si una empresa paga para que su producto aparezca en un texto que parece una noticia, ese texto tiene que avisar que es un anuncio, por ejemplo con la palabra «publirreportaje».',
      'La razón es que un anuncio siempre toma partido: quiere que compres. Disfrazado de noticia, el lector cree que solo le informan y no busca la postura escondida. Indecopi ha sancionado a influenciadores que mostraban productos en sus historias sin decir que era publicidad.',
    ],
    pregunta: {
      texto: 'Una revista publica junto a un yogur, sin decir que es un anuncio: «Tiene calcio. Un vaso trae la quinta parte del calcio diario de un niño. Pídelo en tu tienda». ¿Qué parte toma partido?',
      opciones: [
        { id: 'c', texto: '«Pídelo en tu tienda»', correcta: true },
        { id: 'e1', texto: '«Tiene calcio»', error: 'RV41', siFuera: 'Es cierto que es un dato a favor del yogur, pero un dato solo informa: no pide nada al lector.' },
        { id: 'e2', texto: '«Un vaso trae la quinta parte del calcio diario de un niño»', error: 'RV42', siFuera: 'Bien visto que va a favor del yogur, pero es una cifra que apoya el pedido; no le pide nada al lector. La que pide algo es la última.' },
      ],
      porque: '«Pídelo en tu tienda» le pide algo al lector: ahí el texto toma partido. Las otras dos partes son datos que apoyan ese pedido.',
    },
    fuente: 'Decreto Legislativo 1044 (Perú), art. 16, principio de autenticidad; resoluciones de Indecopi sobre publicidad encubierta.',
  };

  const explicarODefender = {
    id: 'explicar-o-defender',
    titulo: 'Explicar o defender una postura',
    pregunta: '¿Cómo se sabe si el autor toma partido?',
    temas: ['Textos expositivos', 'Textos argumentativos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Dos textos sobre el chuño', texto: 'Para la feria escolar, el club de Ciencias y el municipio escolar escribieron sobre el chuño. Los dos hablan de lo mismo, pero uno de ellos quiere que las familias hagan algo.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(CHUNO.A), estado: {} } },
        { titulo: 'Tomar partido', texto: 'Tomar partido es ponerse de un lado: proponer algo, pedirlo o decir que algo está bien o mal. En el examen de San Marcos se pregunta mucho por la intención del autor, y esta es la primera pregunta que hay que hacerle al texto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia de texto y toca cada oración. La lectura dice si esa oración toma partido y quién opina en ella: el autor u otras personas.' },
      ],
    },
    actividad: 'Tocar las oraciones de dos textos sobre el chuño y buscar dónde se toma partido.',
    aprendizaje: 'Un texto argumenta si el autor toma partido: propone, pide o valora; explicar causas con «porque» o con cifras no es tomar partido.',
    ejemplos: EJEMPLOS_3,
    juega: JUEGO_3,
    predice: {
      pregunta: 'El club de Ciencias escribió un folleto para los agricultores. ¿En qué oración toma partido el autor?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      orden: 'fijo',
      opciones: PRED3,
      dibujo: fig(figTx(PAMPA, 'c')),
      revelar: fig(figTx(PAMPA, 'c'), marcar(['c2', 'c3', 'c4'], 'o')),
      coincide: 'Coincide: el folleto da causas y cifras, pero nadie propone ni valora nada.',
    },
    mira: {
      haz: ['Mira el «por eso»', 'Mira la cifra de la 4', 'Busca un «debería»'],
      datos: figTx(PAMPA, 'c'),
      voz: 'Oración por oración: ¿alguien propone, pide o valora?',
      pasos: [
        { estado: marcar(['c2'], 'o', { nuevo: ['c2'] }), texto: '«Porque» da la causa de un hecho: por qué hiela más en la pampa. Explicar una causa no es proponer nada.',
          ecuacion: [prop('porque'), ': una causa'] },
        { estado: marcar(['c2', 'c3'], 'o', { nuevo: ['c3'] }), texto: '«Por eso» saca una consecuencia: el aire frío baja y se junta. Tampoco pide ni valora nada.',
          ecuacion: [prop('por eso'), ': una consecuencia'] },
        { estado: marcar(['c2', 'c3', 'c4'], 'o', { nuevo: ['c4'] }), texto: 'La cifra de la 4 informa cuánto frío puede hacer. Un dato no toma partido.',
          ecuacion: [prop('cifra'), ': un dato'] },
        { estado: marcar(['c1', 'c2', 'c3', 'c4'], 'i'), texto: 'Ninguna oración dice «hay que», «debería» ni «es mejor»: el autor no toma partido. El folleto explica: es expositivo.',
          ecuacion: ['sin postura → ', justo('expositivo')] },
      ],
    },
    regla: {
      texto: 'El autor toma partido cuando propone, pide o valora algo con sus palabras: «debería», «hay que», «es injusto», «lo mejor es». Entonces el texto es argumentativo, y sus datos y causas apoyan esa postura. Dar causas con «porque», traer cifras o contar lo que opinan otros no es tomar partido: eso informa.',
      ecuacion: [justo('argumentativo'), ' = ', cubre('el autor toma partido')],
      voz: 'Busca dónde opina el autor, no dónde opinan otros.',
      condicion: 'quien propone, pide o valora es el mismo autor, y no alguien que el texto cita.',
      dibujo: fig(figTx(CHUNO.B), marcar(['s1'], 'f', { marcas: { s1: 'f', s2: 'i', s3: 'i', s4: 'o' } })),
    },
    mundo: MUNDO_3,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelve3(RESUELVE_3[s % RESUELVE_3.length]); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otro texto. ¿Dónde opina el autor?',
      generar(s) {
        const tx = AHORA_3[s % AHORA_3.length], ops = opciones3(tx), num = 51 + (s % AHORA_3.length);
        return {
          pregunta: PREG3(tx), datos: D3, dibujo: { datos: simTx(num, tx), estado: {} },
          opciones: s % 2 ? ops.slice().reverse() : ops,
          solucion: { texto: porque3(tx), ecuacion: [justo(resp3(tx))], dibujo: { datos: simTx(num, tx), estado: tx.tom ? marcar([`h${tx.tom.n}`], 'f') : {} } },
        };
      },
    },
  };

  // ---------- Idea 4: varias secuencias, un tipo (nueva; etapa 12) ----------
  // Un texto mezcla trozos que cuentan, describen, explican o argumentan (secuencias). Su tipo lo da la que organiza a
  // las demás (eje), no la que ocupa más oraciones, ni la primera, ni una cifra. Si el autor toma partido, lo demás lo
  // apoya; si cuenta una historia, la descripción la detiene un momento; si explica, un caso sirve de ejemplo.
  // Códigos: RV13 (la anécdota como propósito), RVT8 (el trozo más largo), RV57, RV14, RV33, RV41, RVT6, RVT7.
  const D4 = D_TIPOS.concat(['Secuencia: trozo de un texto que cuenta, describe, explica o argumenta. El tipo lo da la que organiza a las demás.']);
  const PREG4 = tx => `«${tx.titulo}»: ¿qué tipo de texto domina?`;
  const RIEGO = X('El riego por goteo', ['folleto', 'Folleto de la cooperativa de Taraco', 'la cooperativa', 'los socios'], 'que los socios instalen riego por goteo', [
    ['El año pasado, don Mateo perdió media cosecha de quinua por la falta de lluvia.', 'suc'],
    ['Este año instaló mangueras delgadas, con agujeros pequeños junto a cada planta.', 'suc'],
    ['Por cada agujero sale una gota tras otra, justo sobre la raíz.', 'ras'],
    ['Así, casi nada del agua se pierde en el suelo seco.', 'exp'],
    ['Todos los socios deberían instalar riego por goteo antes de la próxima siembra.', 'tom', { w: 'deberían' }],
  ]);
  const JUEGO_4 = {
    consigna: 'La cooperativa de Taraco repartió este folleto entre sus socios. Toca cada oración y mira qué hace en el texto.',
    mision: { texto: 'Toca la oración que organiza a todas las demás.', logrado: val => val.k === RIEGO.eje,
      bien: 'La 5 toma partido; la historia de don Mateo y lo demás la apoyan.' },
    voz: '¿Esta oración manda, o está al servicio de otra?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que tocas' }, { s: prop('naranja'), t: 'las oraciones que apoyan a la tocada' }],
    controles: [{ id: 'k', etiqueta: 'Oración', opciones: [1, 2, 3, 4, 5].map(n => ({ valor: n, texto: `la ${n}` })), inicio: 1 }],
    dibujo: val => ({ datos: figTx(RIEGO), estado: val.k === RIEGO.eje ? marcar([`s${val.k}`], 'i', { marcas: { s1: 'o', s2: 'o', s3: 'o', s4: 'o', s5: 'i' } }) : marcar([`s${val.k}`], 'i') }),
    lectura: val => {
      const x = RIEGO.o[val.k - 1];
      return x.n === RIEGO.eje ? [cubre(`La ${x.n}`), ' toma partido: organiza a las demás'] : [cubre(`La ${x.n}`), ` ${x.h === 'exp' ? 'explica cómo funciona' : HACE[x.h]}: apoya a la ${RIEGO.eje}`];
    },
    minimo: 3,
  };

  // La predicción: un relato con dos de sus cuatro oraciones que describen. El juego mostró una postura que organiza.
  const SONIA = X('El cerro de Sonia', ['cuaderno', 'Cuaderno de Comunicación de Carmen', 'Carmen', 'su clase'], 'la subida de Sonia al cerro con su abuelo', [
    ['El domingo, Sonia subió con su abuelo al cerro que está detrás de su casa.', 'suc'],
    ['Arriba, el viento era frío y el ichu se doblaba hacia un lado.', 'ras'],
    ['Abajo se veían los techos de calamina, brillando al sol, y el lago azul.', 'ras'],
    ['Cuando bajaron, Sonia le contó a su mamá que quería volver con sus amigas.', 'suc'],
  ]);

  const EJ4 = (n, tx) => ejemploTipo(n, tx, D4, PREG4);
  const EJ4X = (tx, L, num) => ejemploTipo(3, tx, D4, PREG4, L, num);
  const REGLA4 = 'Un texto mezcla secuencias; su tipo lo da la que organiza a las demás. No decide la más larga, la primera ni una cifra.';
  const PIDE4 = 'Piden lo que el texto es en conjunto: cuál de sus secuencias organiza a las demás.';
  // «Así se resuelve» (idea 4): la correcta en B, C, E y A.
  const RESUELVE_4 = [
    { n: 13, L: 'B', tx: X('Los quince de Elsa', null, 'la fiesta de quince años de Elsa', [
      ['El sábado, Elsa cumplió quince años.', 'suc'],
      ['El salón comunal estaba adornado con globos lilas y flores de papel.', 'ras'],
      ['Las mesas tenían manteles blancos y jarras de chicha morada.', 'ras'],
      ['A medianoche, Elsa bailó con su papá y todos aplaudieron.', 'suc'],
    ], { alts: { narr: 'el relato de la fiesta de quince años de Elsa', desc: 'la descripción del salón comunal adornado para los quince años de Elsa', expo: 'una explicación de cómo se celebran los quince años',
      arg: 'la defensa de las fiestas de quince años', x: 'la descripción de las mesas de la fiesta', xpor: 'las mesas son un detalle dentro del relato' } }) },
    { n: 14, L: 'C', tx: X('El ruido de la avenida', null, 'que se prohíba la bocina frente al colegio', [
      ['Cada mañana, los camiones pasan por la avenida tocando la bocina.', 'dat'],
      ['Un día, la profesora tuvo que suspender un examen por el ruido.', 'suc'],
      ['Algunos choferes dicen que tocan para avisar que pasan.', 'cit'],
      ['La municipalidad debería prohibir la bocina frente al colegio.', 'tom', { w: 'debería' }],
    ], { alts: { narr: 'el relato del día en que la profesora suspendió un examen por el ruido de la avenida', desc: 'la descripción de la avenida del colegio', expo: 'una explicación de para qué sirve la bocina',
      arg: 'la defensa de prohibir la bocina frente al colegio', x: 'una queja contra la profesora que suspendió el examen', xpor: 'no critica a la profesora: pide algo a la municipalidad' },
      por: { expo: 'la 3 dice para qué tocan la bocina, pero eso lo opinan los choferes', narr: 'la 2 cuenta ese día, pero el suceso apoya el pedido de la 4' } }) },
    { n: 15, L: 'E', tx: X('Cómo vuela el cóndor', null, 'cómo vuela el cóndor sin cansarse', [
      ['El cóndor casi no mueve las alas cuando vuela.', 'exp'],
      ['Aprovecha el aire caliente que sube desde las laderas y lo levanta.', 'exp'],
      ['Una mañana, en el cañón del Colca, unos turistas lo vieron subir en círculos sin aletear.', 'suc'],
      ['Así puede volar horas gastando muy poca energía.', 'exp'],
    ], { alts: { narr: 'el relato de lo que vieron unos turistas', desc: 'la descripción del cañón del Colca', expo: 'una explicación de cómo vuela el cóndor',
      arg: 'la defensa de proteger al cóndor', x: 'el relato de un cóndor que subió en círculos', xpor: 'lo que vieron los turistas es un ejemplo de la explicación' } }) },
    { n: 16, L: 'A', tx: X('El puesto de doña Basilia', null, 'el puesto de doña Basilia en el mercado', [
      ['El puesto de doña Basilia es el último del mercado, junto a la puerta.', 'ras'],
      ['Tiene sacos de chuño negro y blanco, ordenados en fila.', 'ras'],
      ['Del techo cuelgan ristras de ajos y bolsas de habas tostadas.', 'ras'],
      ['Doña Basilia vende allí desde hace veinte años.', 'dat', { cifra: true }],
    ], { alts: { narr: 'el relato de un día de venta en el mercado', desc: 'la descripción del puesto de doña Basilia', expo: 'una explicación de cómo se hace el chuño',
      arg: 'la defensa de comprar en el mercado', x: 'un dato sobre los años de trabajo de doña Basilia', xpor: 'los veinte años son un dato suelto, no lo que organiza' }, por: { expo: 'ninguna oración explica cómo se hace el chuño' } }) },
  ];
  const AHORA_4 = [
    X('La biblioteca del aula', null, 'que cada aula tenga su biblioteca', [
      ['El mes pasado, 3.º B armó una pequeña biblioteca con libros donados.', 'suc'],
      ['Desde entonces, en el recreo varios alumnos leen en vez de mirar el celular.', 'suc'],
      ['Cada aula del colegio debería tener su propia biblioteca.', 'tom', { w: 'debería' }],
    ]),
    X('La primera helada', null, 'la mañana de la primera helada', [
      ['Esa mañana, Carlos se levantó antes que todos.', 'suc'],
      ['La ventana estaba blanca de escarcha.', 'ras'],
      ['El patio brillaba, y el agua del balde era un bloque de hielo.', 'ras'],
      ['Corrió a despertar a su hermana para que lo viera.', 'suc'],
    ]),
    X('Semillas que viajan', null, 'cómo viajan las semillas', [
      ['Muchas semillas viajan lejos de la planta que las dio.', 'exp'],
      ['Algunas tienen pelitos que el viento lleva, como las del diente de león.', 'exp'],
      ['Ayer, Ana sopló un diente de león y sus semillas volaron hasta la calle.', 'suc'],
    ]),
    X('El puente colgante', null, 'cómo es el puente colgante del río', [
      ['El puente colgante del río es angosto y se mueve al caminar.', 'ras'],
      ['Sus tablas de madera están unidas con cables de acero.', 'ras'],
      ['Se mueve porque cuelga de los cables y no se apoya en el agua.', 'exp', { porque: true }],
      ['A cada lado, dos torres de piedra sostienen los cables.', 'ras'],
    ], { tipo: 'desc' }),
    X('Jabón en los baños', null, 'que haya jabón en todos los baños', [
      ['Las manos llevan microbios que no se ven.', 'exp'],
      ['Al comer sin lavarlas, esos microbios pasan a la boca.', 'exp'],
      ['Por eso, el colegio tiene que poner jabón en todos los baños.', 'tom', { w: 'tiene que', porque: true }],
    ]),
    X('La llama', null, 'qué es la llama y para qué se usa', [
      ['La llama es un camélido que se usa para cargar.', 'exp'],
      ['Puede llevar unos treinta kilos en el lomo durante varios días de camino.', 'dat', { cifra: true }],
      ['Mi abuelo cuenta que, de joven, viajó con sus llamas hasta la costa.', 'suc'],
      ['Algunos dicen que la llama escupe cuando se enoja.', 'cit'],
    ]),
  ];

  // Ejemplos de la idea 4. Nivel 1: una mezcla corta. Nivel 2: la trampa del trozo más largo (relato con más
  // descripción, propuesta con más relato o más explicación) o de la explicación dentro de una descripción. Nivel 3:
  // forma de San Marcos; las correctas son D, E, A, B y C.
  const EJEMPLOS_4 = [
    EJ4(1, X('Casco para la bicicleta', M_MUR('el municipio escolar'), 'que todos usen casco en bicicleta', [
      ['El lunes, Pedro se cayó de su bicicleta camino al colegio.', 'suc'],
      ['Llevaba casco, y solo se raspó un brazo.', 'suc'],
      ['Todos los que vienen en bicicleta deberían usar casco.', 'tom', { w: 'deberían' }],
    ])),
    EJ4(1, X('La nevada', M_CUAD('Rocío', 'Comunicación'), 'el día de la nevada en Santa Rosa', [
      ['En julio, una nevada cubrió el pueblo de Santa Rosa.', 'suc'],
      ['Los techos quedaron blancos, y los cerros parecían de azúcar.', 'ras'],
      ['Los niños salieron a jugar y armaron un muñeco de nieve.', 'suc'],
    ])),
    EJ4(1, X('Cómo se hace el queso', ['folleto', 'Folleto de la feria de Ayaviri', 'los queseros', 'los visitantes'], 'cómo se hace el queso', [
      ['El queso se hace cuajando la leche: el cuajo la separa en una parte sólida y el suero.', 'exp'],
      ['La parte sólida se prensa en un molde y se deja secar unos días.', 'exp'],
      ['Por ejemplo, ayer doña Felipa cuajó diez litros de leche y sacó un queso de un kilo.', 'suc'],
    ], { nota: 'la 3 cuenta lo que hizo doña Felipa, y eso tienta a elegir «narrativo». Pero empieza con «Por ejemplo»: es un caso que muestra lo que explican la 1 y la 2. El ejemplo está al servicio de la explicación.' })),
    EJ4(1, X('El primer viaje en tren', M_CUAD('Flor', 'Comunicación'), 'el primer viaje en tren de Juana', [
      ['A los diez años, Juana viajó por primera vez en tren de Juliaca a Cusco.', 'suc'],
      ['El tren tenía asientos de madera y ventanas grandes.', 'ras'],
      ['En La Raya, bajó a comprar choclo con queso.', 'suc'],
      ['Llegó al anochecer, dormida en el hombro de su papá.', 'suc'],
    ])),
    EJ4(1, X('Agua en la escuela', M_MUR('el municipio escolar'), 'que se instalen más caños en la escuela', [
      ['En nuestra escuela hay un solo caño para trescientos alumnos.', 'dat', { cifra: true }],
      ['En el recreo, la fila para tomar agua dura casi todo el descanso.', 'apo'],
      ['La dirección debe instalar por lo menos dos caños más.', 'tom', { w: 'debe' }],
    ])),

    EJ4(2, X('La tormenta en el lago', M_CUAD('Wilmer', 'Comunicación'), 'la tarde en que Simón salió a pescar', [
      ['La tarde del sábado, Simón salió a pescar en su bote.', 'suc'],
      ['El cielo estaba gris, y el agua, quieta como un espejo.', 'ras'],
      ['A lo lejos, unas nubes negras tapaban los nevados.', 'ras'],
      ['Las gaviotas volaban bajo, sin hacer ruido.', 'ras'],
      ['De pronto empezó a llover, y Simón remó deprisa hasta la orilla.', 'suc'],
    ])),
    EJ4(2, X('El puente de la comunidad', ['mensaje', 'Grupo de padres de la escuela', 'un padre de familia', 'los padres'], 'que se construya un puente de concreto', [
      ['En febrero, el río creció y se llevó el puente de troncos.', 'suc'],
      ['Durante dos semanas, los niños no pudieron cruzar para ir a la escuela.', 'suc'],
      ['Algunos padres los cargaban en la espalda por el agua.', 'suc'],
      ['La municipalidad tiene que construir un puente de concreto antes de las lluvias.', 'tom', { w: 'tiene que' }],
    ])),
    EJ4(2, X('El agua del cuerpo', ['folleto', 'Folleto de la posta', 'la posta', 'las familias'], 'qué pasa con el agua del cuerpo', [
      ['El cuerpo de un adulto tiene más de la mitad de su peso en agua.', 'dat', { cifra: true }],
      ['Esa agua sale con el sudor, la orina y hasta con el aliento.', 'exp'],
      ['Después de un partido, Rosa pesó casi un kilo menos: era agua que sudó.', 'suc'],
      ['Cuando el agua falta, aparecen la sed y el cansancio.', 'exp'],
    ])),
    EJ4(2, X('Las balsas del muelle', ['folleto', 'Folleto del muelle de Puno', 'la asociación de balseros', 'los visitantes'], 'las balsas del muelle', [
      ['Junto al muelle flota una balsa de totora con forma de puma.', 'ras'],
      ['Mide unos seis metros y tiene una vela de totora tejida.', 'ras', { cifra: true }],
      ['La totora flota porque sus tallos tienen el interior lleno de aire.', 'exp', { porque: true }],
      ['A su lado, otra balsa más chica tiene la proa pintada de rojo.', 'ras'],
    ], { tipo: 'desc' })),
    EJ4(2, X('Las llantas quemadas', M_MUR('el club de Ciencias'), 'que nadie queme llantas en las fiestas', [
      ['Al quemar una llanta, el humo negro lleva sustancias que dañan los pulmones.', 'exp'],
      ['Ese humo sube y se queda flotando sobre el barrio por horas.', 'exp'],
      ['Además, la ceniza ensucia el agua de los pozos cercanos.', 'exp'],
      ['Por eso, nadie debería quemar llantas en las fiestas del barrio.', 'tom', { w: 'debería', porque: true }],
    ])),

    EJ4X(X('Quinua en el desayuno', null, 'que el desayuno escolar incluya quinua', [
      ['En la escuela de Taraco, el desayuno es pan con leche.', 'dat'],
      ['Un día, la cocinera preparó quinua con manzana, y los niños pidieron más.', 'suc'],
      ['La quinua tiene proteína, hierro y fibra.', 'dat'],
      ['El desayuno escolar debería incluir quinua al menos tres días por semana.', 'tom', { w: 'debería' }],
    ], { alts: { narr: 'el relato de un desayuno en una escuela de Taraco', desc: 'la descripción del desayuno de una escuela', expo: 'una explicación de lo que aporta la quinua',
      arg: 'la defensa de servir quinua en el desayuno', x: 'el relato de lo que hizo la cocinera un día', xpor: 'ese día es un ejemplo dentro de la propuesta' }, por: { expo: 'la 3 dice qué aporta la quinua, pero ese dato apoya el pedido de la 4' } }), 'D', 46),
    EJ4X(X('La carrera de Yuri', null, 'la carrera de Yuri', [
      ['Yuri entrenó todo el año para la carrera de diez kilómetros de Juliaca.', 'suc'],
      ['La mañana de la carrera, la pista estaba helada y el aire cortaba la cara.', 'ras'],
      ['En el kilómetro seis, se le soltó una zapatilla.', 'suc'],
      ['Se la amarró en segundos y llegó tercera a la meta.', 'suc'],
    ], { alts: { narr: 'el relato de la carrera de Yuri', desc: 'la descripción de una mañana fría', expo: 'una explicación de cómo se entrena para correr',
      arg: 'la defensa de las carreras', x: 'el relato de cómo Yuri se amarró la zapatilla', xpor: 'la zapatilla es un momento del relato, no todo' } }), 'E', 47),
    EJ4X(X('El lago que no se congela', null, 'por qué el lago Titicaca no se congela', [
      ['Un turista preguntó una vez a un pescador de Chucuito por qué el lago no tenía hielo.', 'suc'],
      ['Aunque las noches del altiplano bajan de cero grados, el lago Titicaca no se congela.', 'exp'],
      ['Es tan grande y profundo que guarda el calor que el sol le da durante el día.', 'exp'],
      ['Esa agua tibia también entibia el aire de las orillas.', 'exp'],
    ], { alts: { narr: 'el relato de la pregunta de un turista', desc: 'la descripción del lago en las noches de frío', expo: 'una explicación de por qué no se congela',
      arg: 'la defensa de cuidar el lago Titicaca', x: 'una explicación de cómo se forma el hielo', xpor: 'el hielo se nombra, pero el texto explica por qué no se forma' } }), 'A', 48),
    EJ4X(X('El taller de don Hilario', null, 'cómo es el taller de don Hilario', [
      ['El taller de don Hilario es un cuarto angosto que huele a madera.', 'ras'],
      ['En las paredes cuelgan charangos sin cuerdas, todavía sin barnizar.', 'ras'],
      ['Sobre la mesa hay serruchos, gubias y tarros de cola.', 'ras'],
      ['Don Hilario hace charangos desde hace cuarenta años.', 'dat', { cifra: true }],
    ], { alts: { narr: 'el relato de cómo don Hilario aprendió a hacer charangos en su taller', desc: 'la descripción del taller de don Hilario', expo: 'una explicación de cómo se hace un charango',
      arg: 'la defensa del oficio de los artesanos', x: 'una lista de las herramientas de don Hilario', xpor: 'las herramientas son una parte del taller' },
    por: { narr: 'ninguna oración cuenta cómo aprendió: la 4 solo da un dato', expo: 'ninguna oración explica cómo se hace un charango' } }), 'B', 49),
    EJ4X(X('Los perros en el parque', null, 'que se pongan bolsas y un tacho en el parque', [
      ['El parque del barrio tiene juegos, árboles y una pileta.', 'ras'],
      ['Cada tarde, varios vecinos lo usan para pasear a sus perros.', 'dat'],
      ['Muchos no recogen lo que sus perros dejan en el pasto.', 'apo'],
      ['Hay que poner bolsas y un tacho en la entrada del parque.', 'tom', { w: 'Hay que' }],
    ], { alts: { narr: 'el relato de vecinos que pasean a sus perros en el parque cada tarde', desc: 'la descripción del parque del barrio', expo: 'una explicación de cómo se cuida a un perro',
      arg: 'la defensa de poner bolsas y tacho en el parque', x: 'una queja contra los perros del barrio', xpor: 'no critica a los perros: pide algo para el parque' },
      por: { expo: 'ninguna oración explica cómo se cuida a un perro', narr: 'la 2 dice lo que pasa cada tarde, pero no es un relato: apoya el pedido de la 4' } }), 'C', 50),
  ];

  // «En el mundo» de la idea 4 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): Darwin abre el capítulo XIV de la
  // primera edición (1859), «Recapitulation and Conclusion», con «As this whole volume is one long argument…» (Darwin
  // Online; Standard Ebooks lo numera XV, como las ediciones posteriores).
  const MUNDO_4 = {
    hecho: 'Darwin llamó a su libro «un largo argumento»',
    parrafos: [
      'En 1859, Charles Darwin publicó El origen de las especies, un libro lleno de descripciones de palomas, plantas y fósiles, y de relatos de sus viajes y de sus experimentos. Quien lo hojea podría creer que es un libro de descripciones o de historias.',
      'Sin embargo, el último capítulo empieza diciendo que todo el volumen es un largo argumento. Las descripciones y los relatos están ahí para defender una idea, que las especies cambian con el tiempo, y esa idea organiza todo lo demás.',
    ],
    pregunta: {
      texto: 'Un folleto de la posta cuenta la historia de una niña que se enfermó por tomar agua sin hervir, y termina diciendo: «Hierve siempre el agua». ¿Qué tipo de texto domina?',
      opciones: [
        { id: 'c', texto: 'Argumentativo', correcta: true },
        { id: 'e1', texto: 'Narrativo', error: 'RV13', siFuera: 'Es cierto que casi todo el folleto cuenta una historia, pero está al servicio del pedido final: «Hierve siempre el agua» organiza todo lo demás.' },
        { id: 'e2', texto: 'Expositivo', error: 'RV14', siFuera: 'Es cierto que el folleto informa sobre un peligro, pero no se queda en informar: pide algo al lector, y eso organiza el texto.' },
      ],
      porque: 'La historia de la niña está ahí para apoyar un pedido: «Hierve siempre el agua». El pedido organiza el folleto, y por eso domina el argumentativo.',
    },
    fuente: 'Darwin, C. (1859), On the Origin of Species, cap. XIV, «Recapitulation and Conclusion», primera oración.',
  };

  const tipoDominante = {
    id: 'tipo-dominante',
    titulo: 'Varias secuencias, un tipo',
    pregunta: '¿Qué tipo tiene un texto que mezcla varios?',
    temas: ['Textos narrativos y descriptivos', 'Textos expositivos', 'Textos argumentativos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto del riego', texto: 'La cooperativa de Taraco repartió este folleto entre sus socios. Tiene una historia, la de don Mateo, y también una descripción y una explicación, pero se escribió con un solo propósito.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(RIEGO), estado: {} } },
        { titulo: 'Secuencias', texto: 'Pocos textos son de un solo tipo de principio a fin. Casi siempre tienen trozos que cuentan, trozos que describen, trozos que explican y trozos que argumentan: esos trozos se llaman secuencias.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca cada oración del folleto. La lectura dice qué hace esa oración y a cuál de las otras está ayudando.' },
      ],
    },
    actividad: 'Tocar cada oración del folleto del riego y buscar la que organiza a las demás.',
    aprendizaje: 'Un texto mezcla secuencias que cuentan, describen, explican o argumentan; su tipo lo da la que organiza a las demás, no la más larga.',
    ejemplos: EJEMPLOS_4,
    juega: JUEGO_4,
    predice: {
      pregunta: 'Carmen escribió en su cuaderno sobre el domingo de su amiga Sonia con su abuelo. Dos de sus cuatro oraciones describen el paisaje. ¿Qué tipo de texto domina?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: opcionesTipo(SONIA),
      dibujo: fig(figTx(SONIA, 'c')),
      revelar: fig(figTx(SONIA, 'c'), marcar(['c1', 'c4'], 'f', { marcas: { c1: 'f', c2: 'o', c3: 'o', c4: 'f' } })),
      coincide: 'Coincide: la historia empieza y termina; las dos descripciones la detienen un momento.',
    },
    mira: {
      haz: ['Mira qué hacen la 2 y la 3', 'Mira qué hace la 4', 'Decide cuál domina'],
      datos: figTx(SONIA, 'c'),
      voz: 'Primero la historia; después, lo que la detiene.',
      pasos: [
        { estado: marcar(['c1'], 'i', { nuevo: ['c1'] }), texto: 'La 1 empieza una historia: el domingo, Sonia sube al cerro con su abuelo.',
          ecuacion: [cubre('1'), ': empieza el relato'] },
        { estado: marcar(['c1'], 'i', { marcas: { c1: 'i', c2: 'o', c3: 'o' }, nuevo: ['c2', 'c3'] }), texto: 'La 2 y la 3 se detienen a mostrar lo que Sonia ve arriba: el viento, el ichu, los techos y el lago. Son dos secuencias descriptivas.',
          ecuacion: [prop('2'), ' y ', prop('3'), ': describen'] },
        { estado: marcar(['c1', 'c4'], 'i', { marcas: { c1: 'i', c2: 'o', c3: 'o', c4: 'i' }, nuevo: ['c4'] }), texto: 'La 4 sigue la historia: bajan y Sonia cuenta algo a su mamá. El relato empieza y termina.',
          ecuacion: [cubre('4'), ': sigue el relato'] },
        { estado: marcar(['c1', 'c4'], 'f', { marcas: { c1: 'f', c2: 'o', c3: 'o', c4: 'f' } }), texto: 'Las descripciones están dentro del relato y lo detienen un momento. Domina el narrativo, aunque describan dos oraciones de cuatro.',
          ecuacion: [justo('lo que organiza'), ' → narrativo'] },
      ],
    },
    regla: {
      texto: 'Un texto puede mezclar secuencias que cuentan, describen, explican o argumentan. Su tipo lo da la secuencia que organiza a las demás, la que dice para qué se escribió. Si el autor toma partido, lo demás lo apoya; si cuenta una historia, la descripción la detiene; si explica, un caso sirve de ejemplo.',
      ecuacion: [justo('la secuencia que organiza'), ' da el tipo   ·   ', prop('las demás'), ' la apoyan'],
      voz: 'Pregúntate qué está al servicio de qué.',
      condicion: 'se mira qué secuencia está al servicio de cuál, y no cuántas oraciones ocupa cada una.',
      dibujo: fig(figTx(RIEGO), marcar(['s5'], 'i', { marcas: { s1: 'o', s2: 'o', s3: 'o', s4: 'o', s5: 'f' } })),
    },
    mundo: MUNDO_4,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelveTipo(RESUELVE_4[s % RESUELVE_4.length], D4, REGLA4, PIDE4); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otro texto. ¿Qué secuencia organiza a las demás?',
      generar(s) { return ahoraTipo(AHORA_4, 61, s, D4, PREG4); },
    },
  };

  // ---------- Idea 5: tres niveles de lectura (conserva su id; etapa 12) ----------
  // El nivel de una pregunta lo da dónde está su respuesta: escrita (literal), deducida uniendo partes (inferencial) o en
  // un juicio con razones (crítico); no lo difícil que parece ni que empiece con «por qué».
  // N(titulo, meta, oraciones, preguntas). Cada pregunta: [texto, nivel, { en, w } | { une, deduce } | { juicio }].
  // El código comprueba: una literal tiene su respuesta (w) escrita en su oración (en); una inferencial dice qué
  // oraciones une y su respuesta (deduce) no está escrita en ninguna oración; una crítica dice qué se juzga.
  // Códigos: RV6 (lo literal como deducción), RV58 (lo deducido como escrito), RV34 (se queda en lo literal), RVT9 (el
  // nivel por lo difícil o por «por qué»), RVT10 (deducir y juzgar).
  const NIVEL = { lit: 'Literal', inf: 'Inferencial', crit: 'Crítico' };
  function N(titulo, meta, oraciones, preguntas) {
    const o = oraciones.map((t, j) => ({ t, n: j + 1 }));
    const q = preguntas.map(([t, nivel, a], j) => Object.assign({ t, nivel, j }, a));
    q.forEach(p => {
      if (!NIVEL[p.nivel]) falla(`${titulo}: nivel ${p.nivel}`);
      if (!/^¿.+\?$/.test(p.t)) falla(`${titulo}: «${p.t}» no es una pregunta`);
      if (p.nivel === 'lit' && (!o[p.en - 1] || lugar(o[p.en - 1].t, p.w) < 0)) falla(`${titulo}: «${p.w}» no está escrito en la ${p.en}`);
      if (p.nivel === 'inf') {
        if (!(p.une && p.une.length && p.une.every(k => o[k - 1]) && p.deduce)) falla(`${titulo}: inferencial sin lo que une`);
        const nucleo = p.deduce.split(':')[1] || p.deduce;
        if (o.some(x => limpio(x.t).includes(limpio(nucleo.trim())))) falla(`${titulo}: «${p.deduce}» está escrito`);
      }
      if (p.nivel === 'crit' && !p.juicio) falla(`${titulo}: crítica sin lo que se juzga`);
    });
    return { titulo, meta, o, n: o.length, q };
  }
  const unidas = p => (p.une.length === 1 ? `la ${p.une[0]}` : `la ${p.une[0]} y la ${p.une[1]}`);
  function porqueN(p) {
    if (p.nivel === 'lit') return `La respuesta está escrita en la ${p.en}: «${p.w}». Es literal.`;
    if (p.nivel === 'inf') return `No está escrita: se deduce de ${unidas(p)}. ${p.deduce.replace(/^./, c => c.toUpperCase())}. Es inferencial.`;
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
    if (p.nivel === 'inf') return k === 'lit' ? `Es cierto que ${unidas(p)} ${p.une.length > 1 ? 'hablan' : 'habla'} de eso, pero no lo dice: hay que deducirlo uniendo lo que dice${p.une.length > 1 ? 'n' : ''}.`
      : `Es cierto que la respuesta no está escrita, pero no hay que juzgar nada: se deduce de ${unidas(p)}.`;
    return k === 'lit' ? `Es cierto que el texto habla de eso, pero la pregunta no pide un dato: pide juzgar ${p.juicio}.`
      : `Es cierto que hay que ir más allá de lo escrito, pero no basta deducir: la pregunta pide juzgar ${p.juicio}.`;
  }
  const opcionesN = p => ['lit', 'inf', 'crit'].map(k => (k === p.nivel ? { id: 'c', texto: NIVEL[k], correcta: true } : { id: `e-${k}`, texto: NIVEL[k], error: codN(p, k), siFuera: siFueraN(p, k) }));
  const PREG5 = p => `¿de qué nivel es la pregunta «${p.t}»?`;
  const D5 = [
    'Literal: la respuesta está escrita en el texto.',
    'Inferencial: la respuesta no está escrita; se deduce uniendo partes del texto.',
    'Crítico: la pregunta pide juzgar el texto o lo que dice, con razones.',
  ];
  const marcasN = (p, pre) => (p.nivel === 'lit' ? marcar([`${pre}${p.en}`], 'i') : p.nivel === 'inf' ? marcar(p.une.map(k => `${pre}${k}`), 'i') : {});

  // El juego: la nota de la feria en el periódico mural, y cinco preguntas sobre ella.
  const FERIA = N('La feria de los domingos', ['mural', 'Periódico mural del colegio', 'el equipo de prensa', 'todo el colegio'], [
    'La feria de los domingos empezó en 2010 con veinte puestos.',
    'Hoy tiene más de doscientos, y llegan compradores de Juliaca y de Puno.',
    'Los productores venden queso, chuño y truchas del lago.',
    'Algunos vecinos temen que los precios suban para los que viven aquí.',
    'La municipalidad planea techar la plaza donde se instala.',
  ], [
    ['¿Con cuántos puestos empezó la feria?', 'lit', { en: 1, w: 'veinte puestos' }],
    ['¿Qué venden los productores?', 'lit', { en: 3, w: 'queso, chuño y truchas' }],
    ['¿Creció la feria desde que empezó?', 'inf', { une: [1, 2], deduce: 'sí: pasó de veinte a más de doscientos puestos' }],
    ['¿Tienen razón los vecinos que temen?', 'crit', { juicio: 'si el temor de los vecinos es razonable' }],
    ['¿Conviene techar la plaza de la feria?', 'crit', { juicio: 'si techar la plaza es una buena idea' }],
  ]);
  const LECT5 = p => (p.nivel === 'lit' ? [cubre(`En la ${p.en}`), `: «${p.w}»`] : p.nivel === 'inf' ? [cubre('No está escrita'), `: se deduce de ${unidas(p)}`] : [prop('Pide juzgar'), ': el texto no lo decide']);
  const JUEGO_5 = {
    consigna: 'El equipo de prensa publicó una nota sobre la feria en el periódico mural. Elige una pregunta y mira dónde está su respuesta.',
    mision: { texto: 'Busca la pregunta que se responde uniendo dos oraciones.', logrado: val => val.p === 2,
      bien: '«¿Creció la feria?»: ninguna oración lo dice, pero la 1 y la 2 juntas sí.' },
    voz: '¿La respuesta está escrita, se deduce o hay que juzgar?',
    leyenda: [{ s: cubre('turquesa'), t: 'oraciones donde está o se deduce la respuesta' }, { s: prop('naranja'), t: 'la pregunta pide un juicio' }],
    controles: [{ id: 'p', etiqueta: 'Pregunta', opciones: FERIA.q.map(p => ({ valor: p.j, texto: p.t })), inicio: 0 }],
    dibujo: val => ({ datos: figTx(FERIA), estado: marcasN(FERIA.q[val.p], 's') }),
    lectura: val => LECT5(FERIA.q[val.p]),
    minimo: 3,
  };

  // La predicción: una pregunta «¿por qué…?» cuya respuesta está escrita. El juego no mostró ninguna pregunta así.
  const HORARIO = N('Nuevo horario', ['puerta', 'Puerta de la dirección', 'la dirección', 'los alumnos y sus familias'], [
    'Desde el lunes, las clases empezarán a las ocho y media, y no a las ocho.',
    'El cambio se hace porque en junio amanece más tarde y hace mucho frío temprano.',
    'La salida será a la una y media, como siempre.',
  ], [
    ['¿Por qué cambia la hora de entrada?', 'lit', { en: 2, w: 'porque en junio amanece más tarde' }],
    ['¿Las clases durarán menos que antes?', 'inf', { une: [1, 3], deduce: 'sí: se entra media hora después y se sale a la misma hora' }],
    ['¿Fue una buena decisión cambiar el horario?', 'crit', { juicio: 'si el cambio de horario fue una buena decisión' }],
  ]);

  // Los textos de los ejemplos y de «Así se resuelve», cada uno con sus preguntas.
  const TREN = N('El tren a Cusco', ['folleto', 'Folleto de una agencia de viajes de Puno', 'la agencia', 'los viajeros'], [
    'El tren de Puno a Cusco sale a las siete de la mañana.',
    'El viaje dura unas diez horas y cruza el abra La Raya, a más de cuatro mil metros.',
    'En el vagón se sirve un almuerzo con trucha y quinua.',
    'El pasaje cuesta más que el del bus, pero el viaje es más tranquilo.',
  ], [
    ['¿A qué hora sale el tren?', 'lit', { en: 1, w: 'a las siete de la mañana' }],
    ['¿Qué se sirve en el almuerzo?', 'lit', { en: 3, w: 'trucha y quinua' }],
    ['¿A qué hora, más o menos, llega el tren a Cusco?', 'inf', { une: [1, 2], deduce: 'cerca de las cinco de la tarde: sale a las siete y viaja unas diez horas' }],
    ['¿Por qué alguien elegiría el bus y no el tren?', 'inf', { une: [4], deduce: 'para gastar menos: el bus es más barato' }],
    ['¿Vale la pena pagar más por el tren?', 'crit', { juicio: 'si un viaje más tranquilo vale lo que cuesta de más' }],
  ]);
  const VACUNA = N('Vacuna contra la influenza', ['puerta', 'Puerta de la posta', 'la posta', 'las familias'], [
    'La posta vacunará contra la influenza del 2 al 13 de mayo.',
    'La vacuna es gratis para niños menores de cinco años y para adultos mayores.',
    'En invierno, la influenza se contagia más, entre otras razones, porque la gente pasa más tiempo en lugares cerrados.',
    'Hay que traer el carné de vacunación.',
  ], [
    ['¿Hasta qué día vacunará la posta?', 'lit', { en: 1, w: '13 de mayo' }],
    ['¿Por qué la influenza se contagia más en invierno?', 'lit', { en: 3, w: 'porque la gente pasa más tiempo en lugares cerrados' }],
    ['¿Le cobrarán la vacuna a una abuela de setenta años?', 'inf', { une: [2], deduce: 'no: es adulta mayor, y para los adultos mayores es gratis' }],
    ['¿Es justo que la vacuna sea gratis solo para algunos?', 'crit', { juicio: 'si es justo cobrar a unos y a otros no' }],
    ['¿Está bien escrito el aviso para que lo entiendan todos?', 'crit', { juicio: 'si el aviso cumple bien su propósito' }],
  ]);
  const CONCURSO = N('Concurso de cuentos', ['mural', 'Mural del patio', 'el área de Comunicación', 'todo el colegio'], [
    'El colegio organiza un concurso de cuentos para los alumnos de 3.º a 5.º.',
    'Cada cuento debe tener como máximo dos páginas.',
    'Los textos se entregan en la biblioteca hasta el 30 de setiembre.',
    'El ganador recibirá una colección de libros de autores peruanos.',
  ], [
    ['¿Dónde se entregan los cuentos?', 'lit', { en: 3, w: 'en la biblioteca' }],
    ['¿Qué recibirá el ganador?', 'lit', { en: 4, w: 'una colección de libros' }],
    ['¿Puede participar un alumno de 1.º?', 'inf', { une: [1], deduce: 'no: el concurso es solo para los alumnos de 3.º a 5.º' }],
    ['¿Sirve un cuento de cuatro páginas?', 'inf', { une: [2], deduce: 'no: pasa del máximo de dos' }],
    ['¿Es un buen premio para un concurso de cuentos?', 'crit', { juicio: 'si el premio va bien con el concurso' }],
  ]);
  const QUENUAS = N('El bosque de queñuas', ['folleto', 'Folleto de una reserva de la sierra', 'los guardaparques', 'los visitantes'], [
    'Las queñuas son árboles que crecen a más de cuatro mil metros, más alto que casi cualquier otro árbol del mundo.',
    'Su corteza se pela en capas finas y rojizas, como papel.',
    'Durante siglos se cortaron para hacer leña, y hoy quedan pocos bosques.',
    'Cada año, comunidades de la sierra plantan miles de queñuas nuevas.',
  ], [
    ['¿Cómo es la corteza de la queñua?', 'lit', { en: 2, w: 'en capas finas y rojizas' }],
    ['¿Cuántas queñuas plantan las comunidades cada año?', 'lit', { en: 4, w: 'miles de queñuas nuevas' }],
    ['¿La queñua aguanta el frío?', 'inf', { une: [1], deduce: 'sí: crece a una altura donde hace mucho frío' }],
    ['¿Hacen bien las comunidades al plantar queñuas?', 'crit', { juicio: 'si plantar queñuas es una buena decisión' }],
    ['¿Debería prohibirse cortar queñuas para leña?', 'crit', { juicio: 'si conviene prohibir que se corten' }],
  ]);
  const AJEDREZ = N('Clases de ajedrez', ['mensaje', 'Grupo de 2.º A', 'el profesor Raúl', 'los alumnos'], [
    'Desde el martes habrá clases de ajedrez en el aula de cómputo, a las tres.',
    'Cada clase dura una hora.',
    'Traigan su tablero si tienen uno; si no, el colegio presta diez, y en cada uno juegan dos.',
    'Las clases terminan en noviembre, con un torneo.',
  ], [
    ['¿A qué hora empiezan las clases?', 'lit', { en: 1, w: 'a las tres' }],
    ['¿Cuándo terminan las clases de ajedrez?', 'lit', { en: 4, w: 'en noviembre' }],
    ['¿A qué hora termina cada clase?', 'inf', { une: [1, 2], deduce: 'a las cuatro: empieza a las tres y dura una hora' }],
    ['¿Pueden jugar veinte alumnos a la vez, si nadie trae tablero?', 'inf', { une: [3], deduce: 'sí: diez tableros, con dos jugadores en cada uno, alcanzan para veinte' }],
    ['¿Es buena idea terminar las clases con un torneo?', 'crit', { juicio: 'si un torneo es un buen cierre para las clases' }],
  ]);
  const SEQUIA = N('El agua del canal', ['folleto', 'Boletín de la junta de regantes', 'la junta de regantes', 'los regantes'], [
    'Este año llovió menos de la mitad de lo normal entre diciembre y marzo.',
    'El canal lleva hoy la mitad del agua que llevaba el año pasado.',
    'Por eso, cada familia podrá regar solo un día por semana.',
    'La junta pide no regar de noche, cuando nadie vigila las compuertas.',
  ], [
    ['¿Cuántos días por semana podrá regar cada familia?', 'lit', { en: 3, w: 'solo un día por semana' }],
    ['¿Cuánta agua lleva hoy el canal?', 'lit', { en: 2, w: 'la mitad del agua' }],
    ['¿Alcanza hoy el agua del canal para regar como el año pasado?', 'inf', { une: [2], deduce: 'no: si lleva la mitad del agua, no alcanza para regar igual' }],
    ['¿Es justo repartir el agua por igual entre todas las familias?', 'crit', { juicio: 'si el reparto por igual es justo' }],
    ['¿Hace bien la junta en pedir que no se riegue de noche?', 'crit', { juicio: 'si el pedido de la junta es acertado' }],
  ]);
  const CLUB = N('El club de lectura', ['mural', 'Mural de la biblioteca', 'la bibliotecaria', 'todo el colegio'], [
    'El club de lectura se reúne los jueves después de clases.',
    'Este mes leen un libro de cuentos de Ciro Alegría.',
    'Cada miembro lleva una pregunta sobre lo que leyó.',
    'El club tiene doce miembros y le quedan tres sitios libres.',
  ], [
    ['¿Qué día se reúne el club?', 'lit', { en: 1, w: 'los jueves' }],
    ['¿Cuántas personas puede tener el club en total?', 'inf', { une: [4], deduce: 'quince: doce miembros y tres sitios libres' }],
    ['¿Leen en el club libros de autores peruanos?', 'inf', { une: [2], deduce: 'sí: Ciro Alegría fue un escritor peruano' }],
    ['¿Es buena idea llevar una pregunta a cada reunión?', 'crit', { juicio: 'si llevar una pregunta ayuda a conversar sobre el libro' }],
    ['¿Conviene que el club acepte más miembros?', 'crit', { juicio: 'si al club le conviene crecer' }],
  ]);
  const RECICLA = N('Botellas para el aula', ['puerta', 'Puerta del aula de 4.º A', 'el comité de aula', 'los alumnos'], [
    'Desde mayo, el aula junta botellas de plástico para venderlas a una recicladora.',
    'Cada kilo de botellas se paga a un sol.',
    'En mayo juntamos cuarenta kilos, y en junio, sesenta.',
    'Con lo que se reúna, el aula comprará una pelota de vóley.',
  ], [
    ['¿A cuánto se paga el kilo de botellas?', 'lit', { en: 2, w: 'a un sol' }],
    ['¿Cuántos kilos juntaron en junio?', 'lit', { en: 3, w: 'sesenta' }],
    ['¿Cuánto dinero juntaron entre mayo y junio?', 'inf', { une: [2, 3], deduce: 'cien soles: cien kilos a un sol cada uno' }],
    ['¿Es una buena forma de juntar dinero para el aula?', 'crit', { juicio: 'si reciclar es una buena forma de juntar dinero' }],
    ['¿Deberían comprar otra cosa en vez de una pelota?', 'crit', { juicio: 'si la pelota es la mejor compra' }],
  ]);
  const LLUVIAS = N('Las lluvias de febrero', ['folleto', 'Boletín del colegio', 'el club de Ciencias', 'las familias'], [
    'En febrero llueve casi todas las tardes en el altiplano.',
    'Las lluvias llenan los ríos, y algunos caminos de tierra se cortan.',
    'Por eso, el bus escolar a veces no llega a las comunidades más lejanas.',
  ], [
    ['¿Qué pasa con algunos caminos de tierra en febrero?', 'lit', { en: 2, w: 'algunos caminos de tierra se cortan' }],
    ['¿En qué mes es más probable que el bus no llegue?', 'inf', { une: [1, 3], deduce: 'en febrero: ese mes las lluvias cortan los caminos' }],
    ['¿Debería el colegio dar clases a distancia en febrero?', 'crit', { juicio: 'si las clases a distancia serían una buena salida' }],
  ]);
  const RODANTE = N('La biblioteca rodante', ['cartel', 'Cartel en la plaza de Ácora', 'la municipalidad', 'los vecinos'], [
    'Cada sábado, una camioneta llena de libros llega a la plaza de Ácora.',
    'Presta hasta tres libros por persona, por dos semanas.',
    'Para llevarse un libro, basta mostrar el DNI.',
  ], [
    ['¿Qué hay que mostrar para llevarse un libro?', 'lit', { en: 3, w: 'el DNI' }],
    ['¿Cuántos libros puede llevar una familia de cuatro personas?', 'inf', { une: [2], deduce: 'doce: tres por cada persona' }],
    ['¿Basta una visita por semana para un pueblo como Ácora?', 'crit', { juicio: 'si una visita por semana alcanza' }],
  ]);

  const caso = (tx, j) => ({ tx, p: tx.q[j] });
  function ejemplo5(nivel, c) {
    const { tx, p } = c, base = { nivel, titulo: tx.titulo, datos: D5 };
    const sol = [{ texto: [justo(NIVEL[p.nivel]), `. ${porqueN(p)}`] }];
    if (nivel === 2) {
      const k = p.nivel === 'lit' ? 'inf' : p.nivel === 'inf' ? 'lit' : 'inf';
      sol.push({ texto: [cubre('La trampa'), `: ${siFueraN(p, k)}`] });
    }
    return Object.assign(base, { enunciado: `Sobre «${tx.titulo}», ${PREG5(p)}`, figura: fig(figTx(tx)), solucion: sol, respuesta: [justo(NIVEL[p.nivel])] });
  }
  // Nivel 3 y «Así se resuelve»: cinco preguntas sobre un texto, y solo una del nivel que se pide. Las preguntas se
  // ordenan rotando hasta dejar la buscada en la letra L.
  const NIVEL_FEM = { lit: 'literal', inf: 'inferencial', crit: 'crítico' };
  function examen5(tx, nivel, L) {
    const una = tx.q.filter(p => p.nivel === nivel);
    if (una.length !== 1 || tx.q.length !== 5) falla(`${tx.titulo}: el examen pide cinco preguntas y una sola de nivel ${nivel}`);
    const orden = rotar(tx.q.map(p => p.j), una[0].j, L).map(a => ({ L: a.L, p: tx.q[a.k] }));
    const malas = orden.filter(a => a.p.nivel !== nivel).map(a => [mala(a.L), ` es ${NIVEL_FEM[a.p.nivel]}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? ['; ', ...x] : x)).concat('.');
    return { una: una[0], orden, malas: [junta(malas.slice(0, 2)), junta(malas.slice(2))], preg: `¿Cuál de estas preguntas sobre «${tx.titulo}» es de nivel ${NIVEL_FEM[nivel]}?` };
  }
  function ejemplo5X(tx, nivel, L, num) {
    const E = examen5(tx, nivel, L);
    return { nivel: 3, titulo: tx.titulo, datos: D5, enunciado: `Pregunta ${num} del simulacro. ${E.preg}`, alternativas: E.orden.map(a => a.p.t),
      figura: fig(simTx(num, tx)),
      solucion: [{ texto: [justo(E.una.t), ` ${porqueN(E.una)}`] }, { texto: E.malas[0] }, { texto: E.malas[1] }],
      respuesta: [buena(L), ': ', justo(E.una.t)] };
  }
  function resuelve5(R) {
    const tx = R.tx, E = examen5(tx, R.nivel, R.L), sop = simTx(R.n, tx, E.orden.map(a => a.p.t), E.preg.replace(/ sobre «[^»]+»/, ''));
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${E.preg}`, datos: D5, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', E.una.t],
      pasos: [
        { tipo: 'pide', texto: `Piden la única pregunta de nivel ${NIVEL_FEM[R.nivel]}: hay que ver, en cada una, dónde está su respuesta.` },
        { tipo: 'datos', texto: `El texto tiene ${tx.n} oraciones; las respuestas escritas están en ellas.` },
        { tipo: 'regla', texto: 'Literal: la respuesta está escrita. Inferencial: se deduce uniendo partes. Crítico: pide juzgar con razones.' },
        { tipo: 'aplica', texto: E.malas[0] },
        { tipo: 'aplica', texto: E.malas[1] },
        { tipo: 'sentido', texto: [buena(R.L), ': ', justo(E.una.t), ' ', porqueN(E.una)],
          dibujo: { datos: sop, estado: Object.assign(marcasN(E.una, 'h'), { marcas: Object.assign((marcasN(E.una, 'h').marcas || {}), { [R.L]: 'f' }), tachar: LETRAS.split('').filter(x => x !== R.L), fondo: true }) } },
      ],
    };
  }
  // «Así se resuelve» (idea 5): la correcta en B, C, D y B.
  const RESUELVE_5 = [
    { n: 17, L: 'B', tx: CONCURSO, nivel: 'crit' },
    { n: 18, L: 'C', tx: SEQUIA, nivel: 'inf' },
    { n: 19, L: 'D', tx: CLUB, nivel: 'lit' },
    { n: 20, L: 'B', tx: RECICLA, nivel: 'inf' },
  ];
  const AHORA_5 = [caso(LLUVIAS, 0), caso(LLUVIAS, 1), caso(LLUVIAS, 2), caso(RODANTE, 0), caso(RODANTE, 1), caso(RODANTE, 2)];
  // Ejemplos de la idea 5. Nivel 1: preguntas claras. Nivel 2: trampas («por qué» con la respuesta escrita, una
  // respuesta que parece escrita y se deduce, una cuenta, una pregunta crítica con «debería»). Nivel 3: cinco preguntas
  // sobre un texto, una del nivel pedido; las correctas son E, A, B, C y D.
  const EJEMPLOS_5 = [
    ejemplo5(1, caso(CONCURSO, 0)),
    ejemplo5(1, caso(CONCURSO, 2)),
    ejemplo5(1, caso(CONCURSO, 4)),
    ejemplo5(1, caso(AJEDREZ, 0)),
    ejemplo5(1, caso(SEQUIA, 0)),
    ejemplo5(2, caso(VACUNA, 1)),
    ejemplo5(2, caso(SEQUIA, 2)),
    ejemplo5(2, caso(AJEDREZ, 2)),
    ejemplo5(2, caso(TREN, 2)),
    ejemplo5(2, caso(QUENUAS, 4)),
    ejemplo5X(VACUNA, 'inf', 'E', 36),
    ejemplo5X(QUENUAS, 'inf', 'A', 37),
    ejemplo5X(TREN, 'crit', 'B', 38),
    ejemplo5X(AJEDREZ, 'crit', 'C', 39),
    ejemplo5X(CLUB, 'lit', 'D', 40),
  ];

  // «En el mundo» de la idea 5 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): OCDE, PISA 2018 Results,
  // vol. I: en promedio, el 8,7 % de los estudiantes de los países de la OCDE llegó a los niveles 5 y 6 de lectura, en
  // los que se distingue un hecho de una opinión a partir de señales implícitas del contenido o de la fuente.
  const MUNDO_5 = {
    hecho: 'Pocos estudiantes llegan a la lectura que juzga',
    parrafos: [
      'La prueba PISA mide cada tres años cómo leen los estudiantes de quince años de muchos países, entre ellos el Perú. En 2018, sus preguntas iban desde encontrar un dato escrito en el texto hasta juzgar si una fuente es confiable o si una frase es un hecho o una opinión.',
      'Ese año, en el promedio de los países de la OCDE (la organización que hace la prueba), solo el 8,7 % de los estudiantes llegó a los niveles más altos de lectura, los que distinguen un hecho de una opinión con señales que el texto no dice. Encontrar lo escrito es el primer paso; juzgar lo leído pide mucho más.',
    ],
    pregunta: {
      texto: 'Un artículo dice: «Según una encuesta, la mayoría de los alumnos prefiere estudiar de mañana». ¿Qué pide la pregunta «¿Es confiable esa encuesta?»?',
      opciones: [
        { id: 'c', texto: 'Juzgar la encuesta con razones', correcta: true },
        { id: 'e1', texto: 'Encontrar un dato escrito en el artículo', error: 'RV34', siFuera: 'Es cierto que la encuesta está nombrada en el artículo, pero el artículo no dice si es confiable: eso hay que juzgarlo.' },
        { id: 'e2', texto: 'Deducir algo uniendo dos partes del artículo', error: 'RVT10', siFuera: 'Es cierto que hay que ir más allá de lo escrito, pero no hay dos partes que unir: hay que juzgar la encuesta con razones.' },
      ],
      porque: 'Para saber si la encuesta es confiable hay que juzgarla con razones: a cuántos preguntaron, quién la hizo. Es una pregunta del nivel crítico.',
    },
    fuente: 'OCDE (2019), PISA 2018 Results, vol. I: el 8,7 % llegó a los niveles 5 y 6 de lectura.',
  };

  const niveles = {
    id: 'niveles',
    titulo: 'Tres niveles de lectura',
    pregunta: '¿Dónde está la respuesta de cada pregunta?',
    temas: ['Niveles de comprensión lectora'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La nota de la feria', texto: 'El equipo de prensa del colegio publicó en el periódico mural una nota sobre la feria de los domingos. Sobre un mismo texto se pueden hacer preguntas muy distintas.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(FERIA), estado: {} } },
        { titulo: 'Niveles de lectura', texto: 'Los profesores y los exámenes ordenan las preguntas de lectura en tres niveles: literal, inferencial y crítico. Saber el nivel de una pregunta dice dónde buscar su respuesta.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una pregunta sobre la nota. La figura marca la oración donde está la respuesta, o las oraciones que hay que unir, y la lectura dice qué pide esa pregunta.' },
      ],
    },
    actividad: 'Elegir preguntas sobre la nota de la feria y ver dónde está su respuesta.',
    aprendizaje: 'Una pregunta es literal si su respuesta está escrita, inferencial si se deduce uniendo partes, y crítica si pide juzgar el texto con razones.',
    ejemplos: EJEMPLOS_5,
    juega: JUEGO_5,
    predice: {
      pregunta: 'Sobre el aviso de la dirección se pregunta: «¿Por qué cambia la hora de entrada?». ¿De qué nivel es esa pregunta?',
      voz: 'Elige antes de ver: después lo comprobamos.',
      opciones: opcionesN(HORARIO.q[0]),
      dibujo: fig(figTx(HORARIO, 'c')),
      revelar: fig(figTx(HORARIO, 'c'), marcar(['c2'], 'f')),
      coincide: 'Coincide: la pregunta empieza con «por qué», pero la 2 trae la respuesta escrita.',
    },
    mira: {
      haz: ['Mira si está escrita', 'Junta la 1 con la 3', 'Prueba la otra pregunta'],
      datos: figTx(HORARIO, 'c'),
      voz: 'Para cada pregunta, busca dónde está su respuesta.',
      pasos: [
        { estado: marcar(['c2'], 'i', { nuevo: ['c2'] }), texto: 'La pregunta empieza con «¿por qué?», pero la 2 trae la respuesta escrita: «porque en junio amanece más tarde».',
          ecuacion: [cubre('2'), ': la respuesta escrita'] },
        { estado: marcar(['c2'], 'f'), texto: 'Si la respuesta está escrita, la pregunta es literal, aunque parezca difícil o empiece con «por qué».',
          ecuacion: [justo('escrita'), ' → literal'] },
        { estado: marcar(['c1', 'c3'], 'i', { nuevo: ['c1', 'c3'] }), texto: '¿Las clases durarán menos que antes? No está escrito: se deduce uniendo la 1 y la 3, porque se entra después y se sale igual. Es inferencial.',
          ecuacion: [cubre('1'), ' + ', cubre('3'), ' → inferencial'] },
        { estado: {}, texto: '¿Fue una buena decisión el cambio? Ninguna oración lo decide: hay que juzgar con razones. Es una pregunta crítica.',
          ecuacion: [prop('juicio'), ' → crítico'] },
      ],
    },
    regla: {
      texto: 'El nivel de una pregunta lo da dónde está su respuesta. Es literal si la respuesta está escrita en el texto, aunque empiece con «por qué». Es inferencial si no está escrita y se deduce uniendo partes del texto. Es crítica si pide juzgar el texto o lo que dice, con razones: si tiene razón, si conviene, si convence.',
      ecuacion: [justo('nivel'), ' = ', cubre('dónde está la respuesta')],
      voz: 'No mires lo difícil que suena: mira dónde está la respuesta.',
      condicion: 'se mira dónde está la respuesta, y no lo difícil que parece la pregunta.',
      dibujo: fig(figTx(HORARIO, 'c'), marcar(['c2'], 'f')),
    },
    mundo: MUNDO_5,
    resuelve: {
      pieza: 'rv-soporte',
      generar(s) { return resuelve5(RESUELVE_5[s % RESUELVE_5.length]); },
    },
    ahoraTu: {
      pieza: 'rv-soporte',
      voz: 'Otra pregunta. ¿Dónde está su respuesta?',
      generar(s) {
        const c = AHORA_5[s % AHORA_5.length], ops = opcionesN(c.p);
        return {
          pregunta: `Sobre «${c.tx.titulo}», ${PREG5(c.p)}`, datos: D5, dibujo: { datos: figTx(c.tx), estado: {} },
          opciones: s % 2 ? ops.slice().reverse() : ops,
          solucion: { texto: porqueN(c.p), ecuacion: [justo(NIVEL[c.p.nivel])], dibujo: { datos: figTx(c.tx), estado: marcasN(c.p, 's') } },
        };
      },
    },
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // Idea 1: textualidad, propósito y situación; idea 2: los cuatro tipos; idea 3: tomar partido y opinión; idea 4:
  // secuencia y dominante; idea 5: los tres niveles. «Tema» y «deducir» son de otras unidades del curso. Los ejemplos no
  // traen la respuesta de ninguna predicción (ni «una palabra basta», ni una persona descrita, ni «porque» sin postura,
  // ni «la más larga no decide», ni un «por qué» literal); lo prueba tipologia-textual.test.js.
  const GLOSARIO = [
    { termino: 'textualidad', def: 'Lo que hace que un escrito funcione como texto: un todo, con un propósito, en su situación.',
      simple: 'Lo que convierte unas palabras en un mensaje que sirve.',
      ejemplos: ['Un aviso con fecha, firma y pedido cumple la textualidad.', 'Tres oraciones bien escritas pero sueltas no la cumplen.', 'Beaugrande y Dressler la estudiaron en 1981.'],
      formas: ['textualidad', 'normas de textualidad'], ver: ['propósito', 'situación'] },
    { termino: 'propósito', def: 'Para qué se escribe un texto: lo que busca lograr en quien lo lee.',
      simple: 'Para qué se escribió algo.',
      ejemplos: ['El de un aviso de corte de agua: que la gente guarde agua.', 'El de una invitación: que vayas a la fiesta.', 'El de un folleto de la posta: que la familia cuide su salud.'],
      formas: ['propósito', 'propósitos'], ver: ['textualidad'] },
    { termino: 'situación', def: 'Quién escribe un texto, para quién, dónde y cuándo; ayuda a entender lo que el texto no dice.',
      simple: 'Quién lo escribe, a quién, en qué lugar y en qué momento.',
      ejemplos: ['Una nota firmada por la tutora es de la tutora para sus alumnos.', 'Un aviso pegado en la puerta del aula es para esa aula.', 'La fecha de un afiche dice cuándo vale lo que pide.'],
      formas: ['situación'], ver: ['textualidad'] },
    { termino: 'narrativo', def: 'Texto que cuenta sucesos en el orden en que pasan, con alguien que hace algo.',
      simple: 'El que cuenta algo que pasó, paso a paso.',
      ejemplos: ['«Rosa despertó, salió al patio y vio la escarcha.»', 'Un cuento, una noticia de lo que pasó ayer o una anécdota.', 'Sus oraciones avanzan en el tiempo: primero, después, al final.'],
      formas: ['narrativo', 'narrativa', 'narrativos', 'narrativas'], ver: ['descriptivo'] },
    { termino: 'descriptivo', def: 'Texto que muestra cómo es algo concreto, rasgo por rasgo: sus partes, su forma, su color, su estado.',
      simple: 'El que muestra cómo es algo, como una foto con palabras.',
      ejemplos: ['«La chacra amaneció blanca y dura.»', '«El salón tiene ventanas altas y paredes verdes.»', '«El poncho es rojo, con flecos negros.»'],
      formas: ['descriptivo', 'descriptiva', 'descriptivos', 'descriptivas'], ver: ['narrativo', 'expositivo'] },
    { termino: 'expositivo', def: 'Texto que informa o explica un tema en general: qué es, cómo funciona o cómo ocurre, sin tomar partido.',
      simple: 'El que explica un tema, como una página del libro de Ciencias.',
      ejemplos: ['«La alpaca es un camélido de la puna.»', '«El granizo se forma en nubes muy frías.»', 'Una página del libro de Ciencias sobre el ciclo del agua.'],
      formas: ['expositivo', 'expositiva', 'expositivos', 'expositivas'], ver: ['argumentativo'] },
    { termino: 'argumentativo', def: 'Texto en el que el autor defiende una postura: propone, pide o valora algo, y da razones.',
      simple: 'El que quiere convencerte de algo.',
      ejemplos: ['«El colegio debería tener un huerto: aprenderíamos a sembrar.»', 'Una carta a la municipalidad que pide arreglar la pista.', 'Un afiche que pide votar por una lista del municipio escolar.'],
      formas: ['argumentativo', 'argumentativa', 'argumentativos', 'argumentativas'], ver: ['expositivo'] },
    { termino: 'tomar partido', def: 'Ponerse de un lado: proponer algo, pedirlo o decir que algo está bien o mal.',
      simple: 'Decir de qué lado estás.',
      ejemplos: ['«Hay que arreglar la pista» toma partido.', '«Ojalá abran la biblioteca» también: pide algo.', 'En un texto argumentativo, el autor toma partido.'],
      formas: ['tomar partido', 'toma partido', 'toman partido', 'tome partido'], ver: ['opinión'] },
    { termino: 'opinión', def: 'Lo que alguien piensa sobre algo: si está bien o mal, si conviene o no.',
      simple: 'Lo que una persona piensa de algo.',
      ejemplos: ['«A mis hijos no les gusta el chuño», dicen unos padres: es su opinión.', 'Un texto puede contar opiniones de otros sin dar la suya.', '«Lo mejor sería abrir en la tarde» es la opinión del autor.'],
      formas: ['opinión', 'opiniones'], ver: ['tomar partido'] },
    { termino: 'secuencia', def: 'Trozo de un texto que cuenta, describe, explica o argumenta.',
      simple: 'Un pedazo de texto que hace una sola cosa.',
      ejemplos: ['Una oración que cuenta lo que hizo alguien es una secuencia narrativa.', 'Dos oraciones que muestran un paisaje forman una secuencia descriptiva.', 'Una oración con «debería» abre una secuencia argumentativa.'],
      formas: ['secuencia', 'secuencias'], ver: ['dominante'] },
    { termino: 'dominante', def: 'Dicho de una secuencia: la que organiza a las demás y le da su tipo al texto.',
      simple: 'La que manda en el texto.',
      ejemplos: ['En un folleto que pide algo, domina la secuencia que lo pide.', 'Para hallarla, se pregunta qué está al servicio de qué.', 'Las demás secuencias apoyan a la dominante.'],
      formas: ['dominante', 'domina', 'dominan'], ver: ['secuencia'] },
    { termino: 'nivel literal', def: 'Nivel de la pregunta cuya respuesta está escrita en el texto.',
      simple: 'Cuando la respuesta está escrita en el texto.',
      ejemplos: ['«¿A qué hora sale el tren?», si el texto dice la hora.', '«¿Qué venden?», si el texto nombra lo que venden.', 'La respuesta puede estar con otras palabras parecidas.'],
      formas: ['nivel literal', 'literal', 'literales'], ver: ['nivel inferencial'] },
    { termino: 'nivel inferencial', def: 'Nivel de la pregunta cuya respuesta no está escrita y se deduce uniendo partes del texto.',
      simple: 'Cuando la respuesta se saca juntando partes del texto.',
      ejemplos: ['Si sale a las siete y viaja diez horas, llega cerca de las cinco.', 'Si es gratis para los mayores, a la abuela no le cobran.', 'Juntar dos datos del texto para saber algo nuevo.'],
      formas: ['nivel inferencial', 'inferencial', 'inferenciales'], ver: ['nivel literal', 'nivel crítico'] },
    { termino: 'nivel crítico', def: 'Nivel de la pregunta que pide juzgar el texto o lo que dice, con razones.',
      simple: 'Cuando hay que dar un juicio con razones.',
      ejemplos: ['«¿Tienen razón los vecinos?»', '«¿Es justo el reparto del agua?»', '«¿Convence este folleto?»'],
      formas: ['nivel crítico', 'crítico', 'crítica', 'críticas'], ver: ['nivel inferencial'] },
  ];
  // La historia: antes el título decía «Matriz de teoría…» y el enlace iba al diccionario del CVC. Beaugrande y Dressler
  // (1981) proponen siete normas de textualidad; Werlich (1975) ordena los tipos de texto; Adam (1992) muestra que los
  // textos mezclan secuencias.
  const HISTORIA = {
    texto: 'En 1981, Robert de Beaugrande y Wolfgang Dressler propusieron siete condiciones para que un escrito funcione como texto, entre ellas que tenga un propósito y que se entienda en su situación. Antes, Egon Werlich había ordenado los textos por tipos, y después Jean-Michel Adam mostró que casi todos mezclan secuencias de varios tipos.',
    pregunta: '¿Un texto sobre ciencia tiene que ser expositivo?',
    fuente: { titulo: 'Beaugrande y Dressler (1981), Introduction to Text Linguistics, Longman (siete normas de textualidad)', url: 'https://en.wikipedia.org/wiki/Text_linguistics' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos ----------
  // Los retos los comprueban las mismas tablas que deciden el juego (RESP1, VERS, CHUNO, RIEGO y FERIA).
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaAviso = Object.assign({ id: 'aviso', titulo: 'El aviso del agua', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'En la versión A, busca la oración que dice para qué se escribió.', logrado: val => val.v === 'A' && val.q === 'paraque',
        bien: 'La 3: que los vecinos llenen sus baldes a tiempo.' },
      { texto: 'Pregúntale «¿Cuándo?» a la versión C.', logrado: val => val.v === 'C' && val.q === 'cuando',
        bien: 'El papel no lo dice, y su lugar tampoco: le falta su situación.' },
      { texto: 'Guarda una pregunta que la A responde y la C no.',
        logrado: (val, g) => guarda(val, g, x => x.v === 'A') && guarda(val, g, x => x.v === 'C' && !RESP1.C[x.q][0]),
        bien: 'Mismo pedido, otra situación: la versión C deja al vecino sin saber.' },
    ] });
  const mesaProposito = Object.assign({ id: 'proposito', titulo: 'Las cuatro versiones', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'En la versión A, toca la oración que se detiene a mostrar cómo es algo.', logrado: val => val.v === 'narra' && VERS.narra.o[val.k - 1].h === 'ras',
        bien: 'La 3 muestra las hojas con escarcha, pero el texto sigue contando.' },
      { texto: 'Toca una oración que explique cómo se forma la helada.', logrado: val => val.v === 'explica',
        bien: 'La versión C explica: no cuenta, no muestra una chacra, no pide nada.' },
      { texto: 'Guarda la oración 1 de dos versiones distintas.',
        logrado: (val, g) => val.k === 1 && g.some(x => x.k === 1 && x.v !== val.v),
        bien: 'Mismo tema, otro propósito: por eso empiezan tan distinto.' },
    ] });
  const mesaChuno = Object.assign({ id: 'chuno', titulo: 'Los textos del chuño', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'En el texto B, toca una razón que apoya la propuesta.', logrado: val => val.v === 'B' && CHUNO.B.o[val.k - 1].h === 'apo',
        bien: 'Apoya lo que se propone, pero no es la propuesta.' },
      { texto: 'Toca la oración en la que el autor toma partido.', logrado: val => val.v === 'B' && val.k === CHUNO.B.tom.n,
        bien: '«Debería» es del autor: propone algo.' },
      { texto: 'Guarda una oración de cada texto.', logrado: (val, g) => guarda(val, g, x => x.v === 'A') && guarda(val, g, x => x.v === 'B'),
        bien: 'Los dos hablan del chuño; solo uno quiere que hagas algo.' },
    ] });
  const mesaMezcla = Object.assign({ id: 'mezcla', titulo: 'El folleto del riego', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Toca la oración que cuenta qué hizo don Mateo este año.', logrado: val => val.k === 2,
        bien: 'La historia de don Mateo está en el folleto, pero no lo organiza.' },
      { texto: 'Toca la oración que explica cómo funciona el riego.', logrado: val => RIEGO.o[val.k - 1].h === 'exp',
        bien: 'Explica, y esa explicación también apoya a la 5.' },
      { texto: 'Guarda la oración que organiza y una que la apoye.',
        logrado: (val, g) => guarda(val, g, x => x.k === RIEGO.eje) && guarda(val, g, x => x.k && x.k !== RIEGO.eje),
        bien: 'Una manda; las otras están a su servicio.' },
    ] });
  const mesaFeria = Object.assign({ id: 'feria', titulo: 'La nota de la feria', pieza: 'rv-soporte' }, sinMision(JUEGO_5), {
    invitaciones: [
      { texto: 'Elige la pregunta sobre lo que venden los productores.', logrado: val => val.p === 1,
        bien: 'Es literal: la respuesta se señala con el dedo.' },
      { texto: 'Elige una pregunta que pida juzgar.', logrado: val => FERIA.q[val.p].nivel === 'crit',
        bien: 'Es crítica: el texto no la decide; hay que dar razones.' },
      { texto: 'Guarda una pregunta literal y una que se deduzca.',
        logrado: (val, g) => ['lit', 'inf'].every(n => guarda(val, g, x => FERIA.q[x.p] && FERIA.q[x.p].nivel === n)),
        bien: 'Mismo texto: una respuesta se señala con el dedo; la otra se arma.' },
    ] });

  return {
    unidad: 'razonamiento-verbal.tipologia-textual',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/tipologia-textual.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: [mesaAviso, mesaProposito, mesaChuno, mesaMezcla, mesaFeria],
    // A qué idea pertenece cada mesa (Gerson, 16 nov). «proposito», «aviso» y «mezcla» conservan su id con el juego nuevo
    // de su idea (etapa 12).
    laboratorioIdeas: {
      aviso: ['normas-textualidad'],
      proposito: ['proposito'],
      chuno: ['explicar-o-defender'],
      mezcla: ['tipo-dominante'],
      feria: ['niveles'],
    },
    ideas: [textualidad, proposito, explicarODefender, tipoDominante, niveles],
  };
});
