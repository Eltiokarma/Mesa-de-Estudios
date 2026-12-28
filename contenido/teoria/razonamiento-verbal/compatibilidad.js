/*
 * Teoría de «Compatibilidad e incompatibilidad» (razonamiento-verbal.compatibilidad). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 15, docs/plan-calidad.md §7), con la
 * propuesta de docs/etapa15/propuesta-razonamiento-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. cuatro-casillas   «Compatible, incompatible o sin decidir»   rehecha (conserva su id)
 *   2. choque-implicito  «Chocar sin decirlo»                        nueva
 *   3. alcance           «Todos, algunos, ninguno»                   nueva
 *   4. idea-principal    «Chocar con la idea principal»              rehecha (conserva su id)
 * Pide «Inferencias» (y, por ella, «Tema e idea principal»). «Compatible» va en el sentido del examen: lo que el texto
 * respalda (lo dice o lo obliga); lo que el texto no menciona queda sin decidir (propuesta, decisión 1). No usa «tesis»
 * ni «argumento» (Textos argumentativos) ni cambia condiciones del texto (Extrapolación).
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen ni un manual. San Marcos pregunta «¿cuál es incompatible con el
 * texto?» más que «¿cuál es compatible?» (47 contra 27, docs/clasificacion-unmsm-admision.md); los niveles 3 siguen
 * esa forma.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: decir si una afirmación es compatible con un texto, incompatible o queda sin decidir, también cuando el
 *   choque sale de juntar oraciones, de una palabra de alcance o de la idea principal, y por qué las otras no lo son.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: prueba afirmaciones contra un aviso y ve qué oración las respalda o choca con ellas; junta dos
 *   oraciones y ve qué obligan; cambia una palabra de alcance y ve qué queda en pie; distingue chocar con un dato de
 *   chocar con lo que el texto entero sostiene.
 *   Orden de atención: 1.º el texto en su soporte · 2.º la afirmación · 3.º la lectura (compatible, incompatible, sin decidir).
 *   Estados: la oración que respalda (turquesa) · la oración con la que choca (naranja) · la respuesta (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia que respalda, i (turquesa); lo que
 * choca o engaña, o (naranja); la respuesta, f (violeta). Las marcas van como fondo de la oración entera (estado.fondo
 * de rv-soporte), sin subrayado. Sin verde ni carmín. Lo comprueba compatibilidad.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV1,
 * RV5, RV7, RV8, RV9, RV10, RV11, RV34, RV36, RV53 y RVR3. Ninguno nuevo.
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, y cada trampa es de una familia de error (FAM) con
 * su código y su casilla (compatible, incompatible o sin decidir). El código comprueba lo que se puede comprobar sin
 * leer: que cada trampa sea de una familia que vale para lo que se pide, que dos trampas de una pregunta no compartan
 * familia ni código, que la que copia repita el texto, que la que trae un «no» lo traiga, y los topes. En la idea 3, la
 * casilla del juego la calcula el código recorriendo los casos posibles (casillaAlc). La clave de cada texto se revisó
 * aparte, en la prueba de la unidad, con un juez escrito leyendo los textos (no usa estas funciones).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Inferencias) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita: la descartada en naranja y la correcta en violeta. El U+2060 (invisible)
  // evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`compatibilidad: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => Kit.palabras(s);
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (ids, c, extra) => Object.assign({ marcas: Object.fromEntries(ids.map(i => [i, c])), fondo: true }, extra || {});

  // ---------- Los textos: un papel en su soporte ----------
  // T(nombre, [soporte, lugar, de, para], oraciones).
  function T(nombre, meta, oraciones) {
    const [soporte, lugar, de, para] = meta;
    return { nombre, soporte, lugar, hojas: [{ titulo: nombre, de, para, o: oraciones }] };
  }
  const todoTx = tx => tx.hojas.map(h => h.o.join(' ')).join(' ');
  const idsDe = (tx, pre) => tx.hojas.map(h => h.o.map((t, k) => `${pre}${k + 1}`));
  // Un chat no lleva título ni «Para»: el nombre del chat ya dice con quién se habla.
  function figTx(tx, pre = 's', frase) {
    const chat = tx.soporte === 'mensaje', ids = idsDe(tx, pre);
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `k${j}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.titulo && !chat ? { titulo: h.titulo } : {}, h.de ? { de: h.de } : {}, h.para && !chat ? { para: h.para } : {}));
    return Object.assign({ soporte: tx.soporte, lugar: tx.lugar, hojas }, frase ? { frase } : {});
  }
  const afirma = t => ({ etiqueta: 'Afirmación', t });
  // La hoja del simulacro: el texto (su lugar y su firma arriba) y las alternativas al pie.
  function simTx(numero, tx, alts, pregunta) {
    const ids = idsDe(tx, 'h');
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `h${j}`, titulo: `${tx.lugar} · ${tx.nombre}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.de ? { de: h.de } : {}, h.para ? { para: h.para } : {}));
    return { soporte: 'simulacro', numero, hojas, pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }

  // ---------- Lo que se pide y las trampas ----------
  // pide: 'c' la afirmación compatible · 'i' la incompatible · 'ip' la incompatible con la idea principal.
  const PREG = { c: '¿Qué afirmación es compatible con el texto?', i: '¿Qué afirmación es incompatible con el texto?', ip: '¿Qué afirmación es incompatible con la idea principal del texto?' };
  const SI = { c: 'es compatible con el texto', i: 'es incompatible con el texto', ip: 'es incompatible con la idea principal' };
  const PIDE = {
    c: 'Piden la afirmación compatible: la que el texto respalda.',
    i: 'Piden la afirmación incompatible: la que choca con el texto.',
    ip: 'Piden la afirmación que niega lo que el texto entero sostiene.',
  };
  const CAS = { C: 'Compatible', I: 'Incompatible', N: 'Sin decidir' };
  // Familias de error. en: en qué pregunta valen. cas: la casilla de esa afirmación frente al texto (C compatible,
  // I incompatible, N sin decidir). abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    // Cuando piden la compatible, tientan las que no lo son.
    cho: { en: ['c'], cas: 'I', cod: 'RV5', abre: 'Es cierto que usa las palabras del texto', trampa: 'copia casi todo el texto, y por eso parece segura, pero le cambia un dato.' },
    imp: { en: ['c'], cas: 'I', cod: 'RV9', abre: 'Es cierto que ninguna oración la niega sola', trampa: 'ninguna oración la niega sola, pero choca con lo que dos obligan juntas.' },
    ext: { en: ['c'], cas: 'N', cod: 'RV7', abre: 'Es cierto que podría pasar', trampa: 'suena lógica y el texto no la impide, pero tampoco la respalda.' },
    mun: { en: ['c'], cas: 'N', cod: 'RV8', abre: 'Es cierto que eso suele pasar en la vida', trampa: 'suena a algo que uno sabe del mundo, pero el texto no lo dice.' },
    abs: { en: ['c'], cas: 'N', cod: 'RV11', abre: 'Bien que partiste de algo que el texto dice', trampa: 'parte de algo que el texto dice, pero lo estira a todos o a siempre.' },
    neg: { en: ['c'], cas: 'I', cod: 'RV10', abre: 'Es cierto que se parece a una oración del texto', trampa: 'se parece a una oración del texto, pero cambia lo que esa oración niega o afirma.' },
    inv: { en: ['c'], cas: 'I', cod: 'RVR3', abre: 'Es cierto que nombra lo mismo que el texto', trampa: 'nombra lo mismo que el texto, pero da vuelta quién hace qué.' },
    // Cuando piden la incompatible, tientan las que no chocan.
    dic: { en: ['i', 'ip'], cas: 'C', cod: 'RV5', abre: 'Es cierto que no copia las palabras del texto', trampa: 'cambia las palabras, y por eso parece que choca, pero dice lo mismo que el texto.' },
    lej: { en: ['i', 'ip'], cas: 'C', cod: 'RV34', abre: 'Es cierto que el texto no lo escribe así', trampa: 'no está escrita en el texto, y por eso parece ajena, pero el texto la obliga.' },
    aus: { en: ['i', 'ip'], cas: 'N', cod: 'RV36', abre: 'Es cierto que el texto no lo menciona', trampa: 'habla de algo que el texto no menciona, pero callar no es negar.' },
    nen: { en: ['i', 'ip'], cas: 'C', cod: 'RV10', abre: 'Es cierto que trae un «no»', trampa: 'trae un «no», y por eso parece que choca, pero dice lo mismo que el texto.' },
    // Cuando piden la incompatible con la idea principal, tientan además estas dos.
    det: { en: ['ip'], cas: 'I', cod: 'RV1', abre: 'Es cierto que choca con una oración del texto', trampa: 'choca con un dato del texto, pero lo que el texto entero sostiene sigue en pie.' },
    adm: { en: ['ip'], cas: 'C', cod: 'RV53', abre: 'Es cierto que va en contra de lo que el texto defiende', trampa: 'parece ir en contra del texto, pero el texto mismo lo admite.' },
  };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie'];
  const NEG = ['no', 'ni', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'nada', 'sin', 'tampoco'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const VACIAS = new Set('que el la los las un una unos unas de del a al en y o se su sus con por para es no lo le como'.split(' '));
  const llenas = s => [...palabrasDe(s)].filter(w => !VACIAS.has(w));

  // Q(tx, pide, bien, porque, malas): una pregunta. malas = [[familia, texto, por, casilla?]]: `por` dice, contra el
  // texto, por qué esa afirmación no es la que se pide (empieza en minúscula y termina en punto).
  function Q(tx, pide, bien, porque, malas) {
    const dd = `«${tx.nombre}»`;
    if (!PREG[pide]) falla(`${dd}: pide ${pide}`);
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); if (!/\.$/.test(t)) falla(`${dd}: «${t}» sin punto`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos afirmaciones iguales`);
    const fams = malas.map(m => m[0]), cods = fams.map(f => (FAM[f] || {}).cod);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    if (new Set(cods).size !== cods.length) falla(`${dd}: dos trampas con el mismo código`);
    const tx0 = palabrasDe(todoTx(tx)), oraciones = new Set(tx.hojas.flatMap(h => h.o));
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${dd}: familia ${f}`);
      if (!FAM[f].en.includes(pide)) falla(`${dd}: la familia ${f} no vale cuando se pide «${pide}»`);
      if (!/^[a-z«áéíóúñ]/.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula y termina en punto`);
      if (f === 'abs' && !ABS.some(w => palabrasDe(t).has(w))) falla(`${dd}: «${t}» (abs) sin una palabra absoluta`);
      if (f === 'nen' && !NEG.some(w => palabrasDe(t).has(w))) falla(`${dd}: «${t}» (nen) sin negación`);
      if (f === 'cho') { const w = llenas(t); if (w.filter(x => tx0.has(x)).length < 0.4 * w.length) falla(`${dd}: «${t}» (cho) no repite el texto`); }
      if (f === 'dic' && oraciones.has(t)) falla(`${dd}: «${t}» (dic) copia una oración`);
    }
    if (oraciones.has(bien)) falla(`${dd}: la buena copia una oración`);
    if (!/\.$/.test(porque)) falla(`${dd}: el porqué de la buena`);
    return { tx, pide, bien, porque, malas: malas.map(([f, t, por, cas]) => ({ f, t, por, cod: FAM[f].cod, cas: cas || FAM[f].cas })) };
  }
  const siFueraDe = m => `${FAM[m.f].abre}, pero ${m.por}`;
  // Las opciones de Predice y de «Ahora tú»: la buena y las n primeras trampas.
  const opcionesDe = (q, n) => [{ id: 'c', texto: q.bien, correcta: true },
    ...q.malas.slice(0, n).map(m => ({ id: `e-${m.f}`, texto: m.t, error: m.cod, siFuera: siFueraDe(m) }))];
  // Las alternativas A–E (o A–C) de una hoja, con la buena en la letra L y las trampas en su orden.
  function alternativas(q, n, L) {
    const k = LETRAS.indexOf(L), ms = q.malas.slice(0, n - 1);
    if (ms.length !== n - 1) falla(`«${q.tx.nombre}»: faltan trampas para ${n} alternativas`);
    if (k < 0 || k >= n) falla(`«${q.tx.nombre}»: letra ${L}`);
    const out = ms.map(m => ({ t: m.t, m }));
    out.splice(k, 0, { t: q.bien, bien: true });
    return out.map((a, j) => Object.assign(a, { L: LETRAS[j] }));
  }
  // Los descartes de las incorrectas, por su letra, en una o dos líneas.
  function descartes(alts) {
    const ms = alts.filter(a => !a.bien).map(a => [mala(a.L), `: ${a.m.por}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? [' ', ...x] : x));
    return ms.length > 2 ? [junta(ms.slice(0, 2)), junta(ms.slice(2))] : [junta(ms)];
  }

  // ---------- Los ejemplos y las hojas, iguales en las cuatro ideas ----------
  // I = { id, juzga: la pregunta de nivel 1, veredicto(q, m): la respuesta de nivel 1, reglaCorta, datos, vozAhora }.
  const veredicto3 = (q, m) => (m ? CAS[m.cas] : q.pide === 'c' ? CAS.C : CAS.I);
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const v = I.veredicto(q, m);
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}»: ${I.juzga}`,
      figura: fig(figTx(q.tx, 's', afirma(m ? m.t : q.bien)), {}),
      solucion: [{ texto: [justo(v), `. ${may(m ? m.por : q.porque)}`] }],
      respuesta: [justo(v)],
    };
  }
  function ejemplo2(I, q, L) {
    const alts = alternativas(q, 3, L), primera = alts.find(a => !a.bien);
    return {
      nivel: 2, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${PREG[q.pide]}`,
      alternativas: alts.map(a => a.t),
      figura: fig(figTx(q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${FAM[primera.m.f].trampa}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(SI[q.pide])],
    };
  }
  function ejemplo3(I, q, L, num) {
    const alts = alternativas(q, 5, L);
    return {
      nivel: 3, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `Pregunta ${num} del simulacro de esta unidad. ${PREG[q.pide]}`,
      alternativas: alts.map(a => a.t),
      figura: fig(simTx(num, q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(SI[q.pide])],
    };
  }
  // «Así se resuelve»: la hoja del simulacro, paso a paso.
  function resuelveDe(I, R) {
    const q = R.q, alts = alternativas(q, 5, R.L), ds = descartes(alts), sop = simTx(R.n, q.tx, alts.map(a => a.t), PREG[q.pide]);
    const h = q.tx.hojas[0], quien = `Lo escribe ${h.de}${h.para ? `, para ${h.para}` : ''}.`;
    return {
      enunciado: `Pregunta ${R.n} del simulacro de esta unidad. ${PREG[q.pide]}`, datos: I.datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', SI[q.pide]],
      pasos: [
        { tipo: 'pide', texto: PIDE[q.pide] },
        { tipo: 'datos', texto: `«${q.tx.nombre}»: ${q.tx.lugar.replace(/^./, c => c.toLowerCase())}. ${quien}` },
        { tipo: 'regla', texto: I.reglaCorta },
        { tipo: 'aplica', texto: ds[0] },
        { tipo: 'aplica', texto: ds[1] },
        { tipo: 'sentido', texto: [buena(R.L), `: ${may(q.porque)}`],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.bien).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el texto en su soporte, la buena y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3), rot = (s + Math.floor(s / 6)) % 4;
    return {
      pregunta: `«${q.tx.nombre}». ${PREG[q.pide]}`, datos: I.datos, dibujo: { datos: figTx(q.tx), estado: {} },
      opciones: ops.slice(rot).concat(ops.slice(0, rot)),
      solucion: { texto: may(q.porque), ecuacion: [justo(SI[q.pide])] },
    };
  }
  // Las piezas de una idea a partir de sus listas: 5 + 5 + 5 ejemplos, 4 hojas y 6 casos de «Ahora tú».
  function piezas(I, L1, L2, L3, letras2, letras3, base, RES, AHO) {
    if (L1.length !== 5 || L2.length !== 5 || L3.length !== 5 || RES.length !== 4 || AHO.length !== 6) falla(`${I.id}: listas incompletas`);
    const ejemplos = [
      ...L1.map(([q, ver]) => ejemplo1(I, q, ver)),
      ...L2.map((q, k) => ejemplo2(I, q, letras2[k])),
      ...L3.map((q, k) => ejemplo3(I, q, letras3[k], base + k + 1)),
    ];
    const res = RES.map(([q, L], k) => ({ q, L, n: base + 6 + k }));
    return {
      ejemplos,
      resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(I, res[s % res.length]); } },
      ahoraTu: { pieza: 'rv-soporte', voz: I.vozAhora, generar(s) { return ahoraDe(I, AHO[s % AHO.length], s); } },
    };
  }
  // La Predice de una idea (sin Datos): la buena y tres trampas, con el texto en su soporte.
  function prediceDe(q, pregunta, voz, revelar, coincide) {
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figTx(q.tx, 'c')), revelar: fig(figTx(q.tx, 'c'), revelar), coincide };
  }

  // ---------- Idea 1: compatible, incompatible o sin decidir (conserva su id; Predice nueva) ----------
  // Compatible es lo que el texto respalda (lo dice, con esas u otras palabras, o lo obliga); incompatible, lo que choca
  // con él. Se compara lo que dicen, no las palabras. Lo que el texto no menciona queda sin decidir.
  const I1 = {
    id: 'cuatro-casillas', juzga: '¿la afirmación es compatible con el texto, incompatible o queda sin decidir? ¿Por qué?', veredicto: veredicto3,
    vozAhora: 'Otro texto. Compara lo que dicen, no las palabras.',
    reglaCorta: 'Compatible: el texto la respalda, con esas u otras palabras. Incompatible: choca con algo que el texto dice. Si el texto no habla de eso, queda sin decidir.',
    datos: ['Compatible: el texto la respalda (la dice, con esas u otras palabras, o la obliga).', 'Incompatible: choca con algo que el texto dice.', 'Sin decidir: el texto no habla de eso; no la respalda ni choca con ella.'],
  };

  // El juego: el aviso de la sala de cómputo y cuatro afirmaciones; todas tienen una oración que las decide.
  const COMPUTO = T('Sala de cómputo', ['mural', 'Mural del colegio', 'la Dirección', 'los alumnos'], [
    'La sala de cómputo abre de lunes a viernes.',
    'Cada turno dura una hora.',
    'Se entra con el carné del colegio.',
  ]);
  const AF1 = {
    A: 'Los turnos de la sala son de sesenta minutos.',
    B: 'La sala de cómputo abre de lunes a sábado.',
    C: 'Sin el carné del colegio, no se puede entrar.',
    D: 'Un turno en la sala dura toda la tarde.',
  };
  // [oración que la decide, color, lectura]
  const EST1 = {
    A: ['s2', 'i', [cubre('Compatible'), ': la 2 dice lo mismo con otras palabras.']],
    B: ['s1', 'o', [prop('Incompatible'), ': la 1 dice de lunes a viernes.']],
    C: ['s3', 'i', [cubre('Compatible'), ': la 3 pide el carné para entrar.']],
    D: ['s2', 'o', [prop('Incompatible'), ': la 2 dice que dura una hora.']],
  };
  const JUEGO_1 = {
    consigna: 'La Dirección pegó este aviso en el mural. Elige una afirmación y compárala con la oración que habla de lo mismo.',
    mision: { texto: 'Busca la afirmación que repite casi igual una oración del aviso y, aun así, choca.', logrado: val => val.c === 'B',
      bien: 'La B: copia la oración 1, pero cambia viernes por sábado.' },
    voz: '¿Dice lo mismo, o cambia algo?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que la respalda' }, { s: prop('naranja'), t: 'la oración con la que choca' }],
    controles: [{ id: 'c', etiqueta: 'Afirmación', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'D' }],
    dibujo: val => {
      const [id, c] = EST1[val.c];
      return { datos: figTx(COMPUTO, 's', { etiqueta: `Afirmación ${val.c}`, t: AF1[val.c] }), estado: { marcas: { [id]: c, frase: c }, fondo: true } };
    },
    lectura: val => EST1[val.c][2],
    minimo: 3,
  };

  // La predicción: una afirmación sobre algo que el aviso no menciona. El juego solo trajo respaldadas y contrarias.
  const BICIS = T('Taller de bicicletas', ['puerta', 'Puerta de la casa comunal de Salcedo', 'la junta vecinal', 'los vecinos'], [
    'El taller de bicicletas es el sábado, en el patio techado.',
    'La inscripción es gratis.',
    'Cada participante trae su bicicleta.',
  ]);
  const AF_BICIS = afirma('Al final del taller darán un refrigerio.');
  const PREDICE_1 = {
    pregunta: 'Otro aviso. Un vecino afirma lo de la tarjeta. Frente al aviso, ¿cómo queda esa afirmación?',
    voz: 'Elige antes de ver: después lo comprobamos.',
    opciones: [
      { id: 'c', texto: 'Ni compatible ni incompatible: el aviso no habla de eso', correcta: true },
      { id: 'e-aus', texto: 'Incompatible: el aviso no menciona ningún refrigerio', error: 'RV36', siFuera: 'Es cierto que el aviso no lo menciona, pero callar no es negar: para chocar, el aviso tendría que decir algo en contra.' },
      { id: 'e-ext', texto: 'Compatible: el aviso no prohíbe dar un refrigerio', error: 'RV7', siFuera: 'Es cierto que podría pasar, pero que nada lo prohíba no lo respalda: ninguna oración habla de eso.' },
      { id: 'e-mun', texto: 'Compatible: en los talleres de barrio suelen dar algo', error: 'RV8', siFuera: 'Es cierto que eso suele pasar en la vida, pero eso lo sabes tú, no el aviso: ninguna oración lo dice.' },
    ],
    dibujo: fig(figTx(BICIS, 'c', AF_BICIS)),
    revelar: fig(figTx(BICIS, 'c', AF_BICIS), { tenue: ['c1', 'c2', 'c3'] }),
    coincide: 'Coincide: ninguna oración habla de eso; el aviso no la respalda ni choca con ella.',
  };

  // «Así se resuelve» y «Ahora tú» (idea 1): textos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(T('Feria de libros', ['cartel', 'Plaza de Armas de Juliaca', 'la municipalidad', 'los vecinos'], [
      'La feria de libros va del lunes 8 al domingo 14.', 'Abre desde las 10 de la mañana.', 'Los escolares con uniforme entran gratis.', 'El sábado habrá cuentacuentos para niños.',
    ]), 'i', 'La feria de libros dura solo un fin de semana.', 'la oración 1 dice que va de lunes a domingo: una semana entera.', [
      ['dic', 'Un escolar uniformado entra sin pagar.', 'la oración 3 dice lo mismo: entran gratis.'],
      ['nen', 'Antes de las 10, la feria no atiende.', 'abre desde las 10: antes, no. Es lo que dice la oración 2.'],
      ['aus', 'En la feria se venden libros usados.', 'el cartel no dice qué libros se venden.'],
      ['lej', 'El día de los cuentacuentos, la feria ya lleva varios días abierta.', 'empieza el lunes, y el sábado es su sexto día: las oraciones 1 y 4 la obligan.'],
    ]), 'C'],
    [Q(T('Lancha a Amantaní', ['cartel', 'Muelle de Puno', 'la asociación de lancheros', 'los viajeros'], [
      'La lancha a Amantaní sale todos los días a las 8.', 'El pasaje de ida cuesta 15 soles.', 'Cada pasajero lleva su chaleco puesto durante el viaje.', 'El regreso es al día siguiente.',
    ]), 'c', 'Durante el viaje, nadie va sin chaleco.', 'la oración 3 dice que cada pasajero lo lleva puesto: es lo mismo, con otras palabras.', [
      ['cho', 'El pasaje de ida cuesta 25 soles.', 'la oración 2 dice 15 soles, no 25.'],
      ['ext', 'La lancha a Amantaní para un rato en Taquile.', 'el cartel no dice si la lancha para en el camino.'],
      ['neg', 'La lancha a Amantaní no sale los domingos.', 'la oración 1 dice que sale todos los días, también los domingos.'],
      ['mun', 'En Amantaní, los viajeros duermen en casas de familias.', 'eso se cuenta de la isla, y el cartel no lo dice.'],
    ]), 'A'],
    [Q(T('Campeonato de fulbito', ['mural', 'Mural del colegio', 'el profesor de Educación Física', 'los alumnos'], [
      'El campeonato de fulbito empieza el viernes.', 'Cada equipo tiene seis jugadores.', 'Los partidos duran veinte minutos.', 'La final se juega en la losa del colegio.',
    ]), 'i', 'Cada equipo tiene ocho jugadores.', 'la oración 2 dice seis jugadores por equipo, no ocho.', [
      ['dic', 'Un partido dura la tercera parte de una hora.', 'veinte minutos son la tercera parte de una hora: es la oración 3.'],
      ['aus', 'El equipo ganador recibirá una copa.', 'el mural no habla de premios.'],
      ['nen', 'La final no se juega fuera del colegio.', 'se juega en la losa del colegio: es lo que dice la oración 4.'],
      ['lej', 'El campeonato comienza antes del fin de semana.', 'empieza el viernes, y el viernes va antes del sábado: la oración 1 la obliga.'],
    ]), 'E'],
    [Q(T('Biblioteca de Juli', ['puerta', 'Puerta de la biblioteca de Juli', 'la bibliotecaria', 'los lectores'], [
      'La biblioteca atiende de 9 a 5, de martes a sábado.', 'La sala de niños está en el primer piso.', 'Para sacar un libro hay que mostrar el DNI.', 'Las computadoras se usan por turnos de media hora.',
    ]), 'c', 'Cada turno en las computadoras dura treinta minutos.', 'media hora son treinta minutos: la oración 4 lo dice con otras palabras.', [
      ['cho', 'La sala de niños está en el segundo piso.', 'la oración 2 dice que está en el primer piso.'],
      ['neg', 'Para sacar un libro no hace falta ningún documento.', 'la oración 3 pide mostrar el DNI.'],
      ['ext', 'La biblioteca presta sus libros por una semana.', 'la puerta no dice por cuánto tiempo se prestan.'],
      ['abs', 'La biblioteca atiende todos los días de la semana.', 'atiende de martes a sábado: el domingo y el lunes, no.', 'I'],
    ]), 'B'],
  ];
  const AHORA_1 = [
    Q(T('Venta de pan', ['cartel', 'Panadería de la calle Lima', 'el panadero', 'los clientes'], [
      'El pan sale del horno a las 6 de la mañana.', 'Cada pan cuesta veinte céntimos.', 'Los domingos se hornea pan de quinua.',
    ]), 'i', 'El pan sale del horno al mediodía.', 'la oración 1 dice que sale a las 6 de la mañana.', [
      ['dic', 'Con un sol alcanza para cinco panes.', 'a veinte céntimos cada uno, cinco panes cuestan un sol: es la oración 2.'],
      ['aus', 'El panadero aprendió el oficio de su padre.', 'el cartel no cuenta dónde aprendió.'],
      ['nen', 'A las 5 de la mañana, el pan todavía no sale.', 'sale a las 6: a las 5, todavía no. Dice lo mismo que la oración 1.'],
    ]),
    Q(T('Clases de guitarra', ['mensaje', 'Grupo del taller de música', 'el profesor Raúl', ''], [
      'Las clases de guitarra son los martes y los jueves.', 'Empiezan a las 4 de la tarde.', 'Cada alumno trae su guitarra.',
    ]), 'c', 'Hay clases de guitarra dos veces por semana.', 'martes y jueves son dos días: la oración 1 lo dice con otras palabras.', [
      ['cho', 'Las clases de guitarra son los martes y los viernes.', 'la oración 1 dice martes y jueves, no viernes.'],
      ['ext', 'El profesor Raúl también enseña charango.', 'el mensaje no dice qué más enseña.'],
      ['neg', 'Los alumnos no necesitan traer guitarra.', 'la oración 3 dice que cada alumno trae la suya.'],
    ]),
    Q(T('Vacunación de perros', ['mural', 'Mural de la posta de Ácora', 'la posta', 'los vecinos'], [
      'La vacunación de perros es el sábado 12.', 'Es gratis para todos los vecinos.', 'Hay que llevar al perro con correa.',
    ]), 'i', 'Cada vecino paga cinco soles por la vacuna.', 'la oración 2 dice que es gratis para todos los vecinos.', [
      ['nen', 'Los vecinos no pagan por vacunar a su perro.', 'es gratis: no pagar es lo mismo. Lo dice la oración 2.'],
      ['aus', 'La posta también vacuna a los gatos.', 'el mural no habla de gatos.'],
      ['dic', 'El perro va sujeto con su correa.', 'la oración 3 pide llevarlo con correa: es lo mismo.'],
    ]),
    Q(T('Visita a Lampa', ['mensaje', 'Grupo de padres de 3.º B', 'la tutora', ''], [
      'El viernes visitamos el museo de Lampa.', 'El bus sale del colegio a las 7 en punto.', 'Cada alumno lleva su almuerzo.',
    ]), 'i', 'El bus parte del colegio a media mañana.', 'la oración 2 dice que sale a las 7 en punto, bien temprano.', [
      ['lej', 'Quien llegue al colegio a las 8 perderá el bus.', 'el bus sale a las 7 en punto: a las 8 ya se fue. La oración 2 la obliga.'],
      ['aus', 'La entrada al museo cuesta dos soles.', 'el mensaje no dice cuánto cuesta la entrada.'],
      ['dic', 'Los alumnos llevan su propia comida.', 'la oración 3 dice que cada uno lleva su almuerzo.'],
    ]),
    Q(T('Mercado de Ayaviri', ['cartel', 'Entrada del mercado de Ayaviri', 'la administración', 'los compradores'], [
      'El mercado abre a las 5 de la mañana.', 'Los miércoles hay feria de quesos.', 'Los baños están junto a la puerta 2.',
    ]), 'c', 'Cada semana hay un día de feria de quesos.', 'los miércoles: un día de cada semana. Lo dice la oración 2.', [
      ['cho', 'El mercado abre a las 8 de la mañana.', 'la oración 1 dice que abre a las 5.'],
      ['mun', 'Los quesos de Ayaviri son los mejores de Puno.', 'eso se dice en la región, y el cartel no lo afirma.'],
      ['abs', 'Todos los puestos del mercado venden quesos.', 'el cartel no dice qué vende cada puesto.'],
    ]),
    Q(T('Internet en la plaza', ['cartel', 'Plaza de Pucará', 'la municipalidad', 'los vecinos'], [
      'La plaza tiene internet gratis desde enero.', 'La señal llega hasta la pileta.', 'Cada conexión dura una hora.',
    ]), 'i', 'Por el internet de la plaza se cobra un sol.', 'la oración 1 dice que el internet es gratis.', [
      ['dic', 'A los sesenta minutos, la conexión se corta.', 'sesenta minutos son una hora: es lo que dice la oración 3.'],
      ['aus', 'La municipalidad pondrá internet en el mercado.', 'el cartel no habla del mercado.'],
      ['nen', 'Más allá de la pileta no hay señal.', 'la señal llega hasta la pileta: más allá, no. Es la oración 2.'],
    ]),
  ];

  // Ejemplos resueltos de la idea 1. Nivel 1: un texto y una afirmación. Nivel 2: tres alternativas. Nivel 3: la hoja
  // del simulacro con cinco; la buena va en A, B, C, D y E. Cuentas revisadas aparte: 20 min = 1/3 de hora; un sol entre
  // veinte céntimos = 5; de 6 a 6 hay 12 horas; del lunes 8 al sábado hay seis días.
  const L1_1 = [
    [Q(T('Horario de la posta', ['puerta', 'Puerta de la posta de Chucuito', 'la posta', 'los pacientes'], [
      'La posta atiende de 8 a 2.', 'Los domingos solo hay emergencias.',
    ]), 'c', 'La posta deja de atender a las 2 de la tarde.', 'la oración 1 dice que atiende de 8 a 2: a las 2 termina.', []), 'c'],
    [Q(T('Rifa del aula', ['mensaje', 'Grupo de padres de 2.º A', 'la tesorera', ''], [
      'Cada boleto de la rifa cuesta dos soles.', 'El sorteo es el viernes en el patio.',
    ]), 'i', 'Cada boleto de la rifa cuesta cinco soles.', 'la oración 1 dice dos soles, no cinco. Copiar casi todo el texto no la salva.', []), 'c'],
    [Q(T('Ensayo de la banda', ['mural', 'Mural del colegio', 'el profesor de música', 'los alumnos'], [
      'La banda ensaya los lunes después de clases.', 'El ensayo es en el patio.',
    ]), 'i', 'La banda ensaya en el salón de actos.', 'la oración 2 dice que el ensayo es en el patio.', [
      ['aus', 'La banda tocará en el desfile de Juliaca.', 'el mural no habla de ningún desfile: no la respalda ni choca con ella.'],
    ]), 'aus'],
    [Q(T('Jugos del mercado', ['cartel', 'Puesto de jugos del mercado', 'doña Flora', 'los clientes'], [
      'El jugo de naranja cuesta tres soles.', 'Los jugos se sirven sin azúcar, salvo que el cliente la pida.',
    ]), 'i', 'El jugo de naranja cuesta un sol.', 'la oración 1 dice tres soles.', [
      ['nen', 'Si el cliente no la pide, el jugo va sin azúcar.', 'la oración 2 dice eso mismo: sin azúcar, salvo pedido. Traer un «no» no la hace chocar.'],
    ]), 'nen'],
    [Q(T('Cine en la plaza', ['cartel', 'Plaza de Juli', 'la municipalidad', 'los vecinos'], [
      'El sábado habrá cine en la plaza, a las 7 de la noche.', 'La función es para toda la familia.',
    ]), 'c', 'La función del sábado empieza de noche.', 'la oración 1 dice a las 7 de la noche.', [
      ['cho', 'El sábado habrá cine en la plaza, a las 7 de la mañana.', 'la oración 1 dice a las 7 de la noche, no de la mañana.'],
    ]), 'cho'],
  ];
  const L2_1 = [
    Q(T('Carrera de 5 km', ['cartel', 'Plaza de Armas de Puno', 'la municipalidad', 'los vecinos'], [
      'La carrera es el domingo, a las 7 de la mañana.', 'La partida es en la Plaza de Armas.', 'Pueden correr solo los mayores de 15 años.',
    ]), 'i', 'La carrera parte del estadio.', 'la oración 2 dice que la partida es en la Plaza de Armas.', [
      ['nen', 'Un niño de 12 años no puede correr.', 'corren solo los mayores de 15, y uno de 12 no lo es: es la oración 3.'],
      ['aus', 'Los tres primeros recibirán una medalla.', 'el cartel no habla de premios.'],
    ]),
    Q(T('Comedor del colegio', ['mural', 'Mural del comedor', 'la encargada del comedor', 'los alumnos'], [
      'El almuerzo se sirve de 12 a 1.', 'Los lunes hay sopa de quinua.', 'Cada alumno lava su plato.',
    ]), 'c', 'El almuerzo dura una hora.', 'de 12 a 1 hay una hora: la oración 1 lo dice con otras palabras.', [
      ['cho', 'El almuerzo se sirve de 1 a 2.', 'la oración 1 dice de 12 a 1.'],
      ['ext', 'Los viernes, el comedor sirve trucha.', 'el mural no dice qué hay los viernes.'],
    ]),
    Q(T('Parque de Azángaro', ['cartel', 'Parque infantil de Azángaro', 'la municipalidad', 'las familias'], [
      'El parque abre de 9 a 6.', 'Los juegos son para niños de hasta 10 años.', 'Los perros entran con correa.',
    ]), 'i', 'Al parque no entran perros.', 'la oración 3 deja entrar a los perros, con correa.', [
      ['dic', 'El parque cierra a las 6.', 'abre de 9 a 6: a las 6 cierra. Es la oración 1.'],
      ['aus', 'El parque tiene una cancha de vóley.', 'el cartel no dice si hay cancha.'],
    ]),
    Q(T('Radio del barrio', ['mensaje', 'Grupo de vecinos de Bellavista', 'el locutor', ''], [
      'La radio del barrio transmite de 6 a 10 de la mañana.', 'A las 7 dan las noticias de Puno.', 'Los avisos de los vecinos se leen gratis.',
    ]), 'c', 'Leer un aviso por la radio no cuesta nada.', 'la oración 3 dice que los avisos se leen gratis.', [
      ['neg', 'La radio no transmite por la mañana.', 'la oración 1 dice que transmite de 6 a 10 de la mañana.'],
      ['mun', 'Las radios de barrio viven de la publicidad.', 'eso pasa con muchas radios, y el mensaje no lo dice.'],
    ]),
    Q(T('Kiosco del colegio', ['cartel', 'Kiosco del colegio', 'la señora Nelly', 'los alumnos'], [
      'El kiosco atiende solo en los recreos.', 'La fruta picada cuesta un sol.', 'No se vende gaseosa.',
    ]), 'i', 'En el kiosco se puede comprar gaseosa helada.', 'la oración 3 dice que no se vende gaseosa.', [
      ['lej', 'En hora de clase, el kiosco está cerrado.', 'atiende solo en los recreos: en clase, no. La oración 1 la obliga.'],
      ['aus', 'La señora Nelly prepara la fruta en su casa.', 'el cartel no dice dónde se prepara.'],
    ]),
  ];
  const L3_1 = [
    Q(T('Museo de Pucará', ['folleto', 'Museo de Pucará', 'el museo', 'los visitantes'], [
      'El museo abre de martes a domingo.', 'La entrada general cuesta cinco soles.', 'Los niños menores de 6 años no pagan.', 'En la sala 1 están los toritos de cerámica.',
    ]), 'i', 'Todos los visitantes pagan entrada, también los más pequeños.', 'la oración 3 dice que los menores de 6 años no pagan.', [
      ['nen', 'Los lunes, el museo no atiende.', 'abre de martes a domingo: el lunes queda fuera. Es la oración 1.'],
      ['dic', 'Un adulto paga cinco soles por entrar.', 'es la entrada general de la oración 2.'],
      ['aus', 'El museo vende toritos de cerámica a todos los visitantes que llegan.', 'el folleto dice que los toritos están en la sala 1, no si se venden.'],
      ['lej', 'Un niño de 4 años entra gratis.', 'tiene menos de 6 años, y esos no pagan: la oración 3 la obliga.'],
    ]),
    Q(T('Tejidos de Taquile', ['folleto', 'Plaza de Taquile', 'la asociación de tejedores', 'los visitantes'], [
      'En Taquile, los hombres tejen los chullos.', 'Las mujeres hilan la lana.', 'Un chullo fino toma cerca de un mes.', 'La tienda comunal vende a un solo precio.',
    ]), 'c', 'Tejer un chullo fino lleva varias semanas.', 'cerca de un mes son varias semanas: la oración 3 lo dice con otras palabras.', [
      ['inv', 'En Taquile, las mujeres tejen los chullos y los hombres hilan.', 'el folleto dice al revés: ellos tejen los chullos y ellas hilan.'],
      ['cho', 'Un chullo fino toma cerca de un día.', 'la oración 3 dice cerca de un mes.'],
      ['ext', 'Los niños de Taquile aprenden a tejer en la escuela.', 'el folleto no dice dónde aprenden.'],
      ['abs', 'Todos los visitantes compran un chullo en la tienda.', 'el folleto no dice cuántos compran.'],
    ]),
    Q(T('Buses a Cusco', ['cartel', 'Terminal terrestre de Juliaca', 'la administración del terminal', 'los pasajeros'], [
      'Los buses a Cusco salen cada dos horas.', 'El primero parte a las 6 de la mañana.', 'Las maletas grandes viajan en la bodega.', 'El embarque es por la puerta 3.',
    ]), 'i', 'El primer bus a Cusco sale al mediodía.', 'la oración 2 dice que el primero parte a las 6 de la mañana.', [
      ['lej', 'El segundo bus a Cusco sale a las 8.', 'el primero sale a las 6 y hay uno cada dos horas: las oraciones 1 y 2 la obligan.'],
      ['dic', 'Los pasajeros a Cusco suben por la puerta 3.', 'es lo que dice la oración 4, con otras palabras.'],
      ['aus', 'El pasaje a Cusco cuesta cuarenta soles.', 'el cartel no dice cuánto cuesta el pasaje.'],
      ['nen', 'Una maleta grande no sube con el pasajero.', 'viaja en la bodega, no arriba: es la oración 3.'],
    ]),
    Q(T('Piscina de Putina', ['puerta', 'Baños termales de Putina', 'la administración', 'los bañistas'], [
      'La piscina grande abre de 6 de la mañana a 6 de la tarde.', 'El agua sale caliente de la tierra.', 'Antes de entrar hay que ducharse.', 'Los jueves se cierra por limpieza.',
    ]), 'i', 'Los bañistas entran a la piscina sin pasar por la ducha.', 'la oración 3 dice que antes de entrar hay que ducharse.', [
      ['dic', 'La piscina grande atiende doce horas al día.', 'de 6 de la mañana a 6 de la tarde hay doce horas: es la oración 1.'],
      ['nen', 'Los jueves no se puede usar la piscina.', 'ese día se cierra por limpieza: es la oración 4.'],
      ['aus', 'El agua termal alivia el dolor de huesos.', 'el aviso no dice qué alivia el agua.'],
      ['lej', 'A las 7 de la noche, la piscina ya cerró.', 'cierra a las 6 de la tarde: a las 7 ya no atiende. La oración 1 la obliga.'],
    ]),
    Q(T('Alquiler de bicicletas', ['cartel', 'Malecón de Puno', 'la asociación de ciclistas', 'los paseantes'], [
      'Una hora de bicicleta cuesta cinco soles.', 'Se deja el DNI mientras dura el paseo.', 'Las bicicletas se devuelven antes de las 6.', 'El casco está incluido en el precio.',
    ]), 'c', 'Por el casco no se paga aparte.', 'la oración 4 dice que el casco está incluido en el precio.', [
      ['cho', 'Una hora de bicicleta cuesta quince soles.', 'la oración 1 dice cinco soles.'],
      ['neg', 'Para alquilar no hace falta dejar ningún documento.', 'la oración 2 pide dejar el DNI.'],
      ['ext', 'Las bicicletas del malecón son nuevas.', 'el cartel no dice si son nuevas o usadas.'],
      ['mun', 'Pasear en bicicleta por el malecón relaja.', 'eso lo sabe quien pasea, y el cartel no lo dice.'],
    ]),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). El conteo es del proyecto (docs/clasificacion-unmsm-admision.md,
  // «Por tipo de pregunta»): incompatibilidad 47, compatibilidad 27, en los exámenes de los periodos 2019-I a 2027-I.
  const MUNDO_1 = {
    hecho: 'San Marcos pregunta más por lo que choca',
    parrafos: [
      'En los exámenes de admisión de San Marcos de los periodos 2019-I a 2027-I, 47 preguntas de lectura piden la afirmación incompatible con el texto, y 27, la compatible.',
      'Cuando piden la incompatible, cuatro alternativas no chocan con el texto: unas dicen lo mismo con otras palabras y otras hablan de algo que el texto no menciona.',
    ],
    pregunta: {
      texto: 'Piden la afirmación incompatible, y una alternativa habla de algo que el texto no menciona. ¿Qué se hace con ella?',
      opciones: [
        { id: 'c', texto: 'Descartarla: el texto no choca con lo que no menciona', correcta: true },
        { id: 'e1', texto: 'Marcarla: si el texto no lo dice, es incompatible', error: 'RV36', siFuera: 'Es cierto que el texto no lo menciona, pero callar no es negar: para ser incompatible tiene que chocar con algo que el texto dice.' },
        { id: 'e2', texto: 'Marcarla solo si en la vida real suena falsa', error: 'RV8', siFuera: 'Bien que dudes de lo que no está en el texto, pero no se juzga si suena cierta en la vida: se busca la que choca con el texto.' },
      ],
      porque: 'Incompatible es lo que choca con el texto. Lo que el texto no menciona no choca con nada: se descarta y se sigue buscando.',
    },
    fuente: 'Exámenes de admisión de la UNMSM, periodos 2019-I a 2027-I: conteo propio de las preguntas de lectura por tipo.',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'A', 'C', 'B', 'A'], ['A', 'B', 'C', 'D', 'E'], 10, RES_1, AHORA_1);
  const casillas = {
    id: 'cuatro-casillas',
    titulo: 'Compatible, incompatible o sin decidir',
    pregunta: '¿Cuándo una afirmación va de acuerdo con un texto y cuándo choca con él?',
    temas: ['Compatibilidad explícita e implícita', 'Incompatibilidad explícita e implícita'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso de cómputo', texto: 'La Dirección pegó este aviso en el mural del colegio, para los alumnos. Dice tres cosas. Después, cada quien cuenta el aviso a su manera, y no todos lo cuentan bien.',
          pieza: 'rv-soporte', dibujo: JUEGO_1.dibujo({ c: 'D' }) },
        { titulo: 'Afirmaciones frente a un texto', texto: 'Una afirmación dice que algo es de cierta manera. Frente a un texto, puede ir de acuerdo con él o chocar con él. Para saberlo se compara lo que dicen los dos, no si usan las mismas palabras.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una afirmación con el control. El aviso marca la oración que habla de lo mismo, y la lectura de abajo dice si la afirmación va con ella o choca.' },
      ],
    },
    actividad: 'Probar cuatro afirmaciones contra un aviso y ver qué oración decide cada una.',
    aprendizaje: 'Una afirmación es compatible si el texto la respalda, incompatible si choca con él, y queda sin decidir si el texto no habla de eso.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: PREDICE_1,
    mira: {
      haz: ['Lee la 2 y la 3', 'Decide qué dice el aviso', 'Compara con otras dos frases'],
      datos: figTx(BICIS, 's', AF_BICIS),
      voz: 'Oración por oración: ¿alguna habla de lo que dice la afirmación?',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 dice cuándo y dónde es el taller. Del final del taller no dice nada.',
          ecuacion: [cubre('1'), ': el día y el lugar'] },
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s2'] }), texto: 'La 2 habla del costo de inscribirse, y la 3, de lo que trae cada uno. Tampoco hablan de comida.',
          ecuacion: [cubre('2'), ' y 3: el costo y la bicicleta'] },
        { estado: { tenue: ['s1', 's2', 's3'] }, texto: 'Ninguna oración respalda la afirmación, y ninguna choca con ella. El aviso calla, y callar no es negar: la afirmación queda sin decidir.',
          ecuacion: ['no la respalda ni choca → ', justo('sin decidir')] },
        { estado: marcar(['s2'], 'i'), texto: 'Otra cosa sería «para inscribirse no se paga»: la 2 la respalda, con otras palabras. Y «la inscripción cuesta cinco soles» choca con la 2, aunque copie casi todo.',
          ecuacion: [cubre('la respalda'), ' → compatible'] },
      ],
    },
    regla: {
      texto: 'Una afirmación es compatible con un texto si el texto la respalda: la dice, con esas u otras palabras, o la obliga. Es incompatible si choca con algo que el texto dice. Y si el texto no habla de eso, queda sin decidir: no es compatible ni incompatible.',
      ecuacion: ['el aviso calla → ', justo('sin decidir')],
      voz: 'Busca primero la oración que habla de lo mismo.',
      condicion: 'se compara lo que dicen, no las palabras: otras palabras pueden decir lo mismo, y las mismas palabras con un dato cambiado chocan.',
      dibujo: fig(figTx(BICIS, 's', AF_BICIS), { tenue: ['s1', 's2', 's3'] }),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: chocar sin decirlo (nueva, etapa 15) ----------
  // Una afirmación puede chocar con un texto sin negar ninguna oración suya: choca con lo que varias obligan juntas.
  // Y si falta un eslabón, el texto no la decide.
  const I2 = {
    id: 'choque-implicito', juzga: '¿la afirmación es compatible con el texto, incompatible o queda sin decidir? ¿Por qué?', veredicto: veredicto3,
    vozAhora: 'Otro texto. ¿Qué obligan sus oraciones juntas?',
    reglaCorta: 'Una afirmación puede chocar con lo que varias oraciones obligan juntas, aunque ninguna la niegue sola. Se sigue la cadena, eslabón por eslabón.',
    datos: ['Compatible: el texto la respalda, con una oración o con varias juntas.', 'Incompatible: choca con una oración o con lo que varias obligan juntas.', 'Sin decidir: falta un eslabón; el texto no la respalda ni choca con ella.'],
  };

  // El juego: el informe de la feria, tres afirmaciones y tres pares de oraciones.
  const FERIA = T('Feria de ciencias', ['mural', 'Mural del colegio de Juli', 'la subdirectora', 'las familias'], [
    'Todos los proyectos del aula 5 pasaron por el jurado.',
    'El proyecto Molino se presentó en el aula 5.',
    'La feria terminó a la una.',
  ]);
  const AF2 = { A: 'El jurado nunca vio el proyecto Molino.', B: 'El jurado vio el proyecto Molino.', C: 'El proyecto Molino ganó la feria.' };
  const PAR2 = { 12: ['s1', 's2'], 13: ['s1', 's3'], 23: ['s2', 's3'] };
  const decide2 = val => val.p === '12' && val.a !== 'C';
  function lectura2(val) {
    if (val.a === 'C') return ['Sin decidir: ninguna oración dice qué proyecto ganó.'];
    if (val.p === '13') return ['La 1 y la 3 no nombran a Molino: no alcanzan.'];
    if (val.p === '23') return ['La 2 y la 3 no hablan del jurado: no alcanzan.'];
    return val.a === 'A' ? [prop('Incompatible'), ': la 1 y la 2 juntas obligan lo contrario.']
      : [cubre('Compatible'), ': la 1 y la 2 juntas la obligan.'];
  }
  const JUEGO_2 = {
    consigna: 'La subdirectora pegó este informe en el mural. Elige una afirmación y junta dos oraciones para ver qué obligan.',
    mision: { texto: 'Busca las dos oraciones que, juntas, chocan con la afirmación A.', logrado: val => val.a === 'A' && val.p === '12',
      bien: 'La 1 y la 2: todos los del aula 5 pasaron, y Molino es de ahí.' },
    voz: 'Ninguna oración sola la niega. ¿Y dos juntas?',
    leyenda: [{ s: cubre('turquesa'), t: 'las oraciones que juntas la respaldan' }, { s: prop('naranja'), t: 'las oraciones con las que choca' }],
    controles: [
      { id: 'a', etiqueta: 'Afirmación', opciones: ['A', 'B', 'C'].map(x => ({ valor: x, texto: x })), inicio: 'A' },
      { id: 'p', etiqueta: 'Oraciones', opciones: [{ valor: '12', texto: '1 y 2' }, { valor: '13', texto: '1 y 3' }, { valor: '23', texto: '2 y 3' }], inicio: '13' },
    ],
    dibujo: val => {
      const c = val.a === 'A' ? 'o' : 'i', ids = PAR2[val.p];
      const estado = decide2(val) ? { marcas: { [ids[0]]: c, [ids[1]]: c, frase: c }, fondo: true, senal: ids } : { senal: ids };
      return { datos: figTx(FERIA, 's', { etiqueta: `Afirmación ${val.a}`, t: AF2[val.a] }), estado };
    },
    lectura: lectura2,
    minimo: 4,
  };

  // La predicción: tres eslabones separados por una oración que no viene al caso. El juego juntó dos oraciones seguidas.
  const FERIA2 = T('Segundo día de feria', ['mural', 'Mural del colegio de Juli', 'la subdirectora', 'las familias'], [
    'Todos los proyectos del patio techado recibieron diploma.',
    'En el aula 3 hubo dibujos de primaria.',
    'Los proyectos de reciclaje se presentaron en el patio techado.',
    'El proyecto Colibrí es de reciclaje.',
  ]);
  const P2 = Q(FERIA2, 'i', 'El proyecto Colibrí se quedó sin diploma.',
    'Colibrí es de reciclaje, los de reciclaje estuvieron en el patio techado y todos los del patio recibieron diploma: las oraciones 4, 3 y 1 juntas obligan que lo recibió.', [
      ['aus', 'El proyecto Colibrí fue el más visitado.', 'el informe no dice cuál fue el más visitado: no la respalda ni choca con ella.'],
      ['lej', 'El proyecto Colibrí se presentó en el patio techado.', 'es de reciclaje, y los de reciclaje estuvieron en el patio: las oraciones 3 y 4 la obligan.'],
      ['dic', 'En el aula 3 se mostraron dibujos de primaria.', 'la oración 2 dice lo mismo con otras palabras.'],
    ]);
  const AF_COL = afirma(P2.bien);

  const RES_2 = [
    [Q(T('Beca de transporte', ['mural', 'Mural de la municipalidad de Huancané', 'la municipalidad', 'los estudiantes'], [
      'Todos los alumnos que viven a más de 5 km de su colegio reciben la beca de transporte.', 'Se paga el primer lunes de cada mes.', 'Rosa vive a 12 km de su colegio.', 'Su hermano Iván vive con ella y estudia en el mismo colegio.',
    ]), 'i', 'A Rosa no le toca la beca.', 'Rosa vive a 12 km, más de 5, y todos los que viven a más de 5 km la reciben: las oraciones 1 y 3 juntas obligan que le corresponde.', [
      ['lej', 'A Iván también le corresponde la beca.', 'vive con Rosa, a 12 km del mismo colegio: las oraciones 1, 3 y 4 la obligan.'],
      ['dic', 'La beca se cobra una vez al mes.', 'el primer lunes de cada mes es una vez al mes: es la oración 2.'],
      ['aus', 'Rosa va al colegio en combi.', 'el aviso no dice en qué va Rosa.'],
      ['nen', 'Rosa e Iván no viven separados.', 'la oración 4 dice que Iván vive con ella.'],
    ]), 'D'],
    [Q(T('Turnos del centro de salud', ['puerta', 'Centro de salud de Cabanillas', 'el centro de salud', 'los pacientes'], [
      'Por la tarde solo atiende la doctora Quispe.', 'La doctora Quispe es dentista.', 'Las citas se sacan en la ventanilla 1.', 'La ventanilla 1 abre a las 7 de la mañana.',
    ]), 'c', 'Las citas se pueden sacar desde las 7 de la mañana.', 'las citas se sacan en la ventanilla 1, y esa ventanilla abre a las 7: las oraciones 3 y 4 juntas lo obligan.', [
      ['imp', 'Por la tarde atiende un médico de niños.', 'por la tarde solo atiende la doctora Quispe, que es dentista: las oraciones 1 y 2 juntas chocan con eso.'],
      ['cho', 'Las citas se sacan en la ventanilla 3.', 'la oración 3 dice que se sacan en la ventanilla 1.'],
      ['ext', 'La doctora Quispe atiende también los sábados.', 'el aviso no habla de los sábados.'],
      ['mun', 'Sacar cita en un centro de salud toma toda la mañana.', 'eso pasa en muchos lugares, y el aviso no lo dice.'],
    ]), 'B'],
    [Q(T('Ruta de la combi 8', ['cartel', 'Paradero de la avenida El Sol', 'la empresa de combis', 'los pasajeros'], [
      'La combi 8 para en todos los paraderos de la avenida El Sol.', 'Termina su ruta en el terminal.', 'El paradero del mercado está en la avenida El Sol.', 'El pasaje cuesta un sol.',
    ]), 'i', 'La combi 8 pasa de largo frente al paradero del mercado.', 'ese paradero está en la avenida El Sol, y la combi para en todos los de esa avenida: las oraciones 1 y 3 juntas obligan que para ahí.', [
      ['lej', 'En el mercado se puede tomar la combi 8.', 'para en todos los paraderos de la avenida, y el del mercado es uno: las oraciones 1 y 3 la obligan.'],
      ['dic', 'El último paradero de la combi 8 es el terminal.', 'la oración 2 dice que termina su ruta ahí.'],
      ['aus', 'La combi 8 trabaja hasta las 10 de la noche.', 'el cartel no dice hasta qué hora trabaja.'],
      ['nen', 'Subir a la combi 8 no cuesta más de un sol.', 'el pasaje cuesta un sol: es la oración 4.'],
    ]), 'A'],
    [Q(T('Concurso de danzas', ['mural', 'Mural de la casa de la cultura de Lampa', 'el jurado del concurso', 'los conjuntos'], [
      'Los conjuntos con menos de diez bailarines quedan fuera del concurso.', 'El concurso empieza a las 3, en la plaza.', 'El conjunto Sumaq tiene ocho bailarines.', 'El conjunto Illary tiene catorce.',
    ]), 'i', 'El conjunto Sumaq bailará en el concurso.', 'Sumaq tiene ocho bailarines, menos de diez, y esos conjuntos quedan fuera: las oraciones 1 y 3 juntas chocan con ella.', [
      ['lej', 'Al conjunto Sumaq le faltan bailarines para concursar.', 'tiene ocho, y hacen falta diez: las oraciones 1 y 3 la obligan.'],
      ['dic', 'El concurso se hace en la plaza, por la tarde.', 'las 3 es por la tarde: es la oración 2.'],
      ['aus', 'El conjunto Illary ganó el año pasado.', 'el mural no habla del año pasado.'],
      ['nen', 'Al conjunto Illary no le faltan bailarines.', 'tiene catorce, más de diez: las oraciones 1 y 4 lo respaldan.'],
    ]), 'E'],
  ];
  const AHORA_2 = [
    Q(T('Club de ajedrez', ['puerta', 'Club de ajedrez de Ayaviri', 'el club', 'los socios'], [
      'Todos los socios del club pueden usar los relojes de ajedrez.', 'Diana es socia desde marzo.', 'El club abre a las 4.',
    ]), 'i', 'Diana no puede usar los relojes.', 'Diana es socia, y todos los socios pueden usarlos: las oraciones 1 y 2 juntas chocan con ella.', [
      ['lej', 'Diana puede jugar con reloj en el club.', 'es socia, y todos los socios pueden: las oraciones 1 y 2 la obligan.'],
      ['aus', 'Diana juega ajedrez desde niña.', 'la puerta no dice desde cuándo juega.'],
      ['dic', 'El club atiende desde las 4.', 'la oración 3 dice que abre a las 4.'],
    ]),
    Q(T('Desayuno escolar', ['mural', 'Mural del comedor del colegio', 'la encargada del comedor', 'los padres'], [
      'El desayuno se sirve solo a los alumnos que llegan antes de las 7 y media.', 'Hoy, Beto llegó a las 8.', 'El desayuno de hoy fue avena con pan.',
    ]), 'c', 'Hoy, Beto se quedó sin el desayuno del colegio.', 'el desayuno es solo para quien llega antes de las 7 y media, y Beto llegó a las 8: las oraciones 1 y 2 juntas lo obligan.', [
      ['imp', 'Hoy, Beto tomó avena con pan en el comedor.', 'llegó a las 8, y el desayuno es solo para quien llega antes de las 7 y media: las oraciones 1 y 2 juntas chocan con eso.'],
      ['ext', 'Beto llegó tarde porque perdió la combi.', 'el mural no dice por qué llegó a las 8.'],
      ['abs', 'Beto siempre llega tarde al colegio.', 'el mural habla solo de hoy.'],
    ]),
    Q(T('Entradas al estadio', ['cartel', 'Boletería del estadio de Juliaca', 'el club', 'los hinchas'], [
      'Los menores de 12 años entran gratis con un adulto.', 'Luis tiene 9 años y va con su papá.', 'El partido empieza a las 3 y media.',
    ]), 'i', 'Luis paga su entrada.', 'Luis tiene 9 años, menos de 12, y va con un adulto: las oraciones 1 y 2 juntas dicen que entra gratis.', [
      ['nen', 'Luis no paga entrada.', 'tiene menos de 12 y va con un adulto: las oraciones 1 y 2 lo respaldan.'],
      ['aus', 'El papá de Luis es hincha del club.', 'el cartel no dice de qué equipo es hincha.'],
      ['dic', 'El partido comienza a media tarde.', 'las 3 y media es media tarde: es la oración 3.'],
    ]),
    Q(T('Préstamo de balones', ['mural', 'Mural del coliseo de Azángaro', 'el encargado', 'los deportistas'], [
      'Los balones se prestan solo a quienes dejan su carné.', 'Hoy, Marco vino sin su carné.', 'El coliseo abre los sábados.',
    ]), 'i', 'Hoy le prestaron a Marco un balón del coliseo.', 'los balones se prestan solo a quien deja su carné, y Marco vino sin él: las oraciones 1 y 2 juntas chocan con ella.', [
      ['lej', 'Hoy, Marco se queda sin balón del coliseo.', 'sin carné no hay préstamo: las oraciones 1 y 2 la obligan.'],
      ['aus', 'Marco juega básquet en el equipo del barrio.', 'el mural no dice qué juega Marco.'],
      ['dic', 'El coliseo atiende los sábados.', 'la oración 3 dice que abre los sábados.'],
    ]),
    Q(T('Semana de exámenes', ['mensaje', 'Grupo de 5.º C', 'la tutora', ''], [
      'El examen de Matemática es el día después del de Comunicación.', 'El de Comunicación es el martes.', 'Traigan lápiz y borrador.',
    ]), 'c', 'El examen de Matemática cae miércoles.', 'el de Comunicación es el martes, y el de Matemática va al día siguiente: las oraciones 1 y 2 juntas lo obligan.', [
      ['imp', 'El examen de Matemática es el lunes.', 'va después del de Comunicación, que es el martes: las oraciones 1 y 2 juntas chocan con el lunes.'],
      ['ext', 'El examen de Matemática será más difícil.', 'el mensaje no dice cuál es más difícil.'],
      ['neg', 'No hace falta traer borrador.', 'la oración 3 pide lápiz y borrador.'],
    ]),
    Q(T('Riego del huerto', ['mural', 'Mural del huerto comunal de Moho', 'la junta del huerto', 'los socios'], [
      'Cada socio riega el día que le toca, y ningún otro.', 'A doña Julia le toca regar los jueves.', 'El agua viene del reservorio.',
    ]), 'i', 'Doña Julia riega el huerto comunal todos los lunes.', 'le toca los jueves, y cada socio riega solo su día: las oraciones 1 y 2 juntas chocan con el lunes.', [
      ['nen', 'Los martes, doña Julia no riega.', 'solo riega su día, el jueves: las oraciones 1 y 2 lo respaldan.'],
      ['aus', 'A doña Julia le toca sembrar habas.', 'el mural no habla de sembrar.'],
      ['dic', 'El huerto se riega con agua del reservorio.', 'la oración 3 dice de dónde viene el agua.'],
    ]),
  ];

  // Ejemplos de la idea 2. Cuentas revisadas aparte: 2 + 1 = 3 de la tarde; 2 × 20 = 40 soles; la mitad de 30 es 15
  // y 18 > 15; 35 soles dan 3 boletos de 10; 40 − 2 = 38 días; 30 niños × 1 vaso = 30 vasos.
  const L1_2 = [
    [Q(T('Paseo de 4.º', ['mensaje', 'Grupo de padres de 4.º A', 'el tutor', ''], [
      'Al paseo van solo los alumnos que entregaron su permiso.', 'Tania no entregó su permiso.',
    ]), 'i', 'Tania irá al paseo con su salón.', 'van solo los que entregaron el permiso, y Tania no lo entregó: las dos oraciones juntas chocan con ella, aunque ninguna la niega sola.', []), 'c'],
    [Q(T('Feria del sábado', ['cartel', 'Plaza de Pomata', 'la municipalidad', 'los vecinos'], [
      'La feria se arma una hora antes de abrir.', 'La feria abre a las 8.',
    ]), 'c', 'A las 7 ya están armando la feria.', 'abre a las 8 y se arma una hora antes: a las 7. Ninguna oración lo escribe, pero las dos juntas la obligan.', []), 'c'],
    [Q(T('Coro del colegio', ['mural', 'Mural del colegio', 'la profesora de música', 'los alumnos'], [
      'Todos los del coro viajan a Puno el viernes.', 'Sara canta muy bien.',
    ]), 'c', 'El viernes, el coro estará en Puno.', 'la oración 1 dice que todos los del coro viajan a Puno ese día.', [
      ['ext', 'Sara viaja a Puno el viernes.', 'falta un eslabón: el mural no dice que Sara sea del coro.'],
    ]), 'ext'],
    [Q(T('Turno de cocina', ['mural', 'Mural del comedor popular', 'la presidenta', 'las socias'], [
      'Quien cocina el lunes no cocina el martes.', 'Esta semana, Marta cocinó el lunes.',
    ]), 'c', 'Esta semana, Marta descansa de la cocina el martes.', 'cocinó el lunes, y quien cocina el lunes no cocina el martes.', [
      ['imp', 'Esta semana, Marta cocina el martes.', 'cocinó el lunes, y quien cocina el lunes no cocina el martes: las dos oraciones juntas chocan con ella.'],
    ]), 'imp'],
    [Q(T('Zapatillas blancas', ['mensaje', 'Grupo de padres de 1.º B', 'la profesora de Educación Física', ''], [
      'Para la gimnasia, todos vienen con zapatillas blancas.', 'La gimnasia es este jueves.',
    ]), 'i', 'El jueves se puede venir con zapatillas de cualquier color.', 'el jueves hay gimnasia, y para la gimnasia van zapatillas blancas.', [
      ['lej', 'Este jueves toca venir con zapatillas blancas.', 'la gimnasia es el jueves, y para la gimnasia van zapatillas blancas: las dos oraciones juntas la obligan.'],
    ]), 'lej'],
  ];
  const L2_2 = [
    Q(T('Bus a Moho', ['cartel', 'Terminal de Huancané', 'la empresa de buses', 'los pasajeros'], [
      'El bus a Moho sale a las 2 de la tarde.', 'El viaje dura una hora.', 'El pasaje cuesta seis soles.',
    ]), 'i', 'El bus llega a Moho cuando ya es de noche.', 'sale a las 2 y tarda una hora: llega a las 3 de la tarde. Las oraciones 1 y 2 juntas chocan con ella.', [
      ['lej', 'El bus llega a Moho a las 3.', 'sale a las 2 y el viaje dura una hora: las oraciones 1 y 2 la obligan.'],
      ['aus', 'El bus a Moho va lleno los domingos.', 'el cartel no dice cuánta gente viaja.'],
    ]),
    Q(T('Almuerzo de la promoción', ['mensaje', 'Grupo de la promoción', 'la delegada', ''], [
      'El almuerzo cuesta 20 soles por persona.', 'Cada alumno va con un invitado.', 'Será el sábado, en el local comunal.',
    ]), 'c', 'Un alumno y su invitado pagan 40 soles entre los dos.', 'son dos personas a 20 soles cada una: las oraciones 1 y 2 juntas lo obligan.', [
      ['imp', 'Un alumno y su invitado pagan 20 soles entre los dos.', 'son dos personas a 20 soles cada una: las oraciones 1 y 2 juntas dan 40.'],
      ['ext', 'En el almuerzo del sábado se servirá trucha.', 'el mensaje no dice qué se servirá.'],
    ]),
    Q(T('Uniforme de gala', ['mural', 'Mural del colegio', 'la Dirección', 'los alumnos'], [
      'Los días de actuación se viene con uniforme de gala.', 'El lunes 9 hay actuación por el aniversario.', 'La actuación empieza a las 10.',
    ]), 'i', 'El lunes 9 se viene con buzo.', 'el lunes 9 hay actuación, y esos días se viene de gala: las oraciones 1 y 2 juntas chocan con el buzo.', [
      ['dic', 'La actuación del lunes 9 es por el aniversario.', 'la oración 2 dice que la actuación es por el aniversario.'],
      ['aus', 'El lunes 9 bailará el salón de 5.º A.', 'el mural no dice quién bailará.'],
    ]),
    Q(T('Cupos del taller', ['puerta', 'Casa de la juventud de Juli', 'la coordinadora', 'los jóvenes'], [
      'El taller de radio tiene veinte cupos.', 'Ayer se inscribió el último que cabía.', 'Las clases empiezan el lunes.',
    ]), 'i', 'En el taller de radio quedan cupos.', 'había veinte cupos, y ayer se inscribió el último que cabía: las oraciones 1 y 2 juntas dicen que ya no quedan.', [
      ['lej', 'El taller de radio ya tiene veinte inscritos.', 'veinte cupos y ninguno libre: las oraciones 1 y 2 la obligan.'],
      ['aus', 'El taller de radio dura tres meses.', 'la puerta no dice cuánto dura.'],
    ]),
    Q(T('Vaso de leche', ['cuaderno', 'Cuaderno del comité del vaso de leche', 'la presidenta', 'las madres'], [
      'Cada niño recibe un vaso de leche por día.', 'En el comité hay treinta niños.', 'La leche llega los lunes.',
    ]), 'c', 'El comité reparte treinta vasos de leche cada día.', 'treinta niños, un vaso cada uno: las oraciones 1 y 2 juntas lo obligan.', [
      ['imp', 'Con veinte vasos al día alcanza para los niños del comité.', 'son treinta niños y un vaso por niño: las oraciones 1 y 2 juntas piden treinta.'],
      ['mun', 'Los niños prefieren la leche con cocoa.', 'eso pasa en muchas casas, y el cuaderno no lo dice.'],
    ]),
  ];
  const L3_2 = [
    Q(T('Premio de asistencia', ['mural', 'Mural del colegio de Ácora', 'la Dirección', 'los alumnos'], [
      'Reciben el premio de asistencia quienes no faltaron ningún día del bimestre.', 'El bimestre tuvo cuarenta días de clase.', 'Elena vino los cuarenta días.', 'Pablo faltó dos días por un viaje.',
    ]), 'i', 'Elena se quedó sin el premio de asistencia.', 'Elena vino los cuarenta días, o sea, no faltó ninguno, y quienes no faltaron reciben el premio: las oraciones 1, 2 y 3 juntas chocan con ella.', [
      ['lej', 'Pablo asistió treinta y ocho días.', 'de cuarenta días faltó dos: las oraciones 2 y 4 la obligan.'],
      ['dic', 'Pablo estuvo de viaje dos días de clase.', 'es lo que dice la oración 4, con otras palabras.'],
      ['aus', 'Elena tiene las mejores notas del salón.', 'el mural habla de asistencia, no de notas.'],
      ['nen', 'Elena no faltó ningún día.', 'vino los cuarenta días que tuvo el bimestre: las oraciones 2 y 3 lo respaldan.'],
    ]),
    Q(T('Camino a Capachica', ['cartel', 'Desvío a Capachica', 'la municipalidad', 'los choferes'], [
      'El puente de Capachica soporta vehículos de hasta 10 toneladas.', 'Los camiones más pesados dan la vuelta por Coata.', 'El camión de don Víctor pesa 18 toneladas.', 'La vuelta por Coata toma media hora más.',
    ]), 'i', 'El camión de don Víctor cruza por el puente.', 'pesa 18 toneladas, más de las 10 que soporta el puente, y los más pesados van por Coata: las oraciones 1, 2 y 3 juntas chocan con ella.', [
      ['lej', 'A don Víctor el viaje le toma media hora más.', 'su camión va por Coata, y esa vuelta toma media hora más: las oraciones 2, 3 y 4 la obligan.'],
      ['dic', 'Un vehículo de 8 toneladas puede pasar el puente.', 'pesa menos de 10 toneladas: la oración 1 lo respalda.'],
      ['aus', 'El camión de don Víctor lleva papas.', 'el cartel no dice qué carga lleva.'],
      ['nen', 'El puente no aguanta un camión de 18 toneladas.', 'soporta hasta 10: es la oración 1.'],
    ]),
    Q(T('Elección del brigadier', ['mural', 'Mural de 5.º A', 'el tutor', 'los alumnos'], [
      'Gana quien tenga más de la mitad de los votos.', 'En el salón votaron treinta alumnos.', 'Carla obtuvo dieciocho votos.', 'El resultado se anuncia el lunes.',
    ]), 'c', 'Carla ganó la elección.', 'la mitad de treinta es quince, y Carla tiene dieciocho: las oraciones 1, 2 y 3 juntas lo obligan.', [
      ['imp', 'Ningún candidato pasó la mitad de los votos.', 'con dieciocho votos de treinta, Carla pasa de quince: las oraciones 2 y 3 juntas chocan con eso.'],
      ['cho', 'En el salón votaron veinte alumnos.', 'la oración 2 dice treinta.'],
      ['ext', 'Carla ya fue brigadier el año pasado.', 'el mural no habla del año pasado.'],
      ['neg', 'El resultado no se dará a conocer.', 'la oración 4 dice que se anuncia el lunes.'],
    ]),
    Q(T('Vacaciones útiles', ['folleto', 'Municipalidad de Yunguyo', 'la municipalidad', 'las familias'], [
      'Las vacaciones útiles duran seis semanas.', 'Empiezan el primer lunes de enero.', 'La natación es solo las tres primeras semanas.', 'El dibujo va todas las semanas.',
    ]), 'i', 'En la última semana todavía hay natación.', 'la natación va solo las tres primeras semanas, y el programa dura seis: las oraciones 1 y 3 juntas chocan con ella.', [
      ['lej', 'En la segunda semana hay natación y dibujo.', 'la segunda está entre las tres primeras, y el dibujo va todas: las oraciones 3 y 4 la obligan.'],
      ['dic', 'El programa empieza en enero.', 'la oración 2 dice que empieza el primer lunes de enero.'],
      ['aus', 'La natación es en la piscina del colegio.', 'el folleto no dice dónde es la natación.'],
      ['nen', 'El dibujo no se interrumpe ninguna semana.', 'va todas las semanas: es la oración 4.'],
    ]),
    Q(T('Sorteo de canastas', ['mural', 'Mural del mercado de Putina', 'la asociación de comerciantes', 'los clientes'], [
      'Por cada 10 soles de compra se entrega un boleto.', 'El sorteo es el 24 de diciembre.', 'Doña Irma compró por 35 soles.', 'Se sortean cinco canastas.',
    ]), 'c', 'Doña Irma recibió tres boletos.', 'en 35 soles caben tres veces 10: las oraciones 1 y 3 juntas lo obligan.', [
      ['imp', 'Doña Irma se fue sin ningún boleto.', 'compró por 35 soles, y cada 10 dan un boleto: las oraciones 1 y 3 juntas chocan con eso.'],
      ['cho', 'Se sortean diez canastas.', 'la oración 4 dice cinco.'],
      ['ext', 'Doña Irma ganó una de las canastas.', 'el mural no dice quién ganó; el sorteo es el 24.'],
      ['abs', 'Todos los clientes reciben un boleto por su compra.', 'solo recibe boleto quien compra 10 soles o más.'],
    ]),
  ];

  // «En el mundo» de la idea 2. NASA, Venus Fact Sheet (nssdc.gsfc.nasa.gov): rotación sideral de 243,0 días
  // (retrógrada) y periodo orbital de 224,7 días. Se habla de «una vuelta sobre sí mismo», no de «día», porque el día
  // solar de Venus es otro número.
  const MUNDO_2 = {
    hecho: 'Venus tarda más en girar que en rodear el Sol',
    parrafos: [
      'Venus tarda unos 243 días de la Tierra en dar una vuelta sobre sí mismo, y unos 225 en dar una vuelta alrededor del Sol; son dos datos sueltos, y ninguno habla del otro.',
      'Juntos obligan algo que ninguno escribe: Venus completa su vuelta al Sol antes de terminar de girar una vez sobre sí mismo.',
    ],
    pregunta: {
      texto: '¿Qué afirmación choca con esos dos datos, aunque ninguno la niegue solo?',
      opciones: [
        { id: 'c', texto: 'A Venus le toma menos tiempo girar sobre sí mismo que rodear el Sol', correcta: true },
        { id: 'e1', texto: 'A Venus le toma menos tiempo rodear el Sol que girar sobre sí mismo', error: 'RV34', siFuera: 'Es cierto que ningún dato lo escribe así, pero los dos juntos lo obligan: 225 días es menos que 243. No choca: es compatible.' },
        { id: 'e2', texto: 'Venus es el planeta más caliente de los que rodean el Sol', error: 'RV36', siFuera: 'Es cierto que los datos no lo mencionan, pero callar no es negar: hablan de vueltas, no de calor.' },
      ],
      porque: 'Girar sobre sí mismo le toma 243 días, y rodear el Sol, 225. Decir que el giro toma menos choca con los dos datos juntos, aunque ninguno lo niegue solo.',
    },
    fuente: 'NASA, Venus Fact Sheet: rotación sideral de 243 días y periodo orbital de 224,7 días.',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['C', 'B', 'A', 'C', 'A'], ['B', 'C', 'D', 'E', 'A'], 10, RES_2, AHORA_2);
  const choque = {
    id: 'choque-implicito',
    titulo: 'Chocar sin decirlo',
    pregunta: '¿Puede una afirmación chocar con un texto si ninguna oración la niega?',
    temas: ['Incompatibilidad explícita e implícita'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El informe de la feria', texto: 'La subdirectora pegó este informe en el mural del colegio de Juli, para las familias. Cada oración da un dato distinto de la feria de ciencias.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ a: 'A', p: '23' }) },
        { titulo: 'Oraciones que se enganchan', texto: 'A veces una oración habla de un grupo y otra pone un caso dentro de ese grupo. Sueltas dicen poco de ese caso. Juntas forman una cadena, y cada oración es un eslabón.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una afirmación y un par de oraciones. El recuadro en los números muestra el par que juntaste, y la lectura dice si ese par alcanza para decidir la afirmación.' },
      ],
    },
    actividad: 'Juntar oraciones de un informe y ver si, juntas, respaldan una afirmación o chocan con ella.',
    aprendizaje: 'Una afirmación puede chocar con lo que varias oraciones obligan juntas, aunque ninguna la niegue sola; si falta un eslabón, queda sin decidir.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, 'Otro informe de la feria, con los datos más separados. ¿Qué afirmación es incompatible con él?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'c3', 'c4'], 'o'), 'Coincide: ninguna oración la niega sola; la 4, la 3 y la 1 juntas, sí.'),
    mira: {
      haz: ['Une la 4 con la 3', 'Une con la 1', 'Compara con la afirmación'],
      datos: figTx(FERIA2, 's', AF_COL),
      voz: 'Sigue la cadena desde Colibrí, eslabón por eslabón.',
      pasos: [
        { estado: marcar(['s4'], 'i', { nuevo: ['s4'] }), texto: 'La 4 dice de qué es el proyecto Colibrí: de reciclaje.',
          ecuacion: [cubre('4'), ': Colibrí es de reciclaje'] },
        { estado: marcar(['s4', 's3'], 'i', { nuevo: ['s3'] }), texto: 'La 3 dice dónde se presentaron los de reciclaje: en el patio techado. Entonces Colibrí estuvo ahí.',
          ecuacion: [cubre('4'), ' + ', cubre('3'), ' → estuvo en el patio'] },
        { estado: marcar(['s4', 's3', 's1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 dice que todos los del patio techado recibieron diploma. Entonces Colibrí lo recibió. La 2 no viene al caso.',
          ecuacion: [cubre('4'), ' + ', cubre('3'), ' + ', cubre('1'), ' → recibió diploma'] },
        { estado: { marcas: { s4: 'o', s3: 'o', s1: 'o', frase: 'o' }, fondo: true }, texto: 'La afirmación dice que se quedó sin diploma. Ninguna oración la niega sola, pero choca con lo que las tres obligan juntas: es incompatible.',
          ecuacion: [prop('sin diploma'), ' choca con ', cubre('recibió diploma')] },
      ],
    },
    regla: {
      texto: 'Una afirmación puede chocar con un texto sin negar ninguna de sus oraciones: choca con lo que varias obligan juntas. Para verlo se sigue la cadena: lo que una oración dice de un grupo vale para cada caso que otra oración pone en ese grupo. Del mismo modo, varias oraciones juntas pueden respaldar una afirmación que ninguna escribe.',
      ecuacion: [cubre('4'), ' + ', cubre('3'), ' + ', cubre('1'), ' → ', prop('choca')],
      voz: 'Antes de responder, arma la cadena completa.',
      condicion: 'cada eslabón está escrito en el texto; si falta uno, el texto no decide la afirmación.',
      dibujo: fig(figTx(FERIA2, 's', AF_COL), { marcas: { s4: 'o', s3: 'o', s1: 'o', frase: 'o' }, fondo: true }),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: todos, algunos, ninguno (nueva, etapa 15) ----------
  // Las palabras de alcance dicen a cuántos casos llega una afirmación. Al comparar, el alcance se conserva: «todos»
  // respalda «al menos uno», pero no al revés; «no todos» solo niega «todos».
  const I3 = {
    id: 'alcance', juzga: '¿la afirmación es compatible con el texto, incompatible o queda sin decidir? ¿Por qué?', veredicto: veredicto3,
    vozAhora: 'Otro texto. Mira primero las palabras de alcance.',
    reglaCorta: 'El alcance se conserva: «todos» respalda «al menos uno», pero «al menos uno» no respalda «todos»; «no todos» solo niega «todos»; «ninguno» choca con «al menos uno».',
    datos: ['Todos (siempre): sin excepción.', 'Algunos, «al menos uno» (a veces): uno o más, sin decir si son todos.', 'Ninguno (nunca): ni uno solo.', 'No todos: niega «todos», nada más.'],
  };

  // El juego: el folleto cambia de alcance y la afirmación también. La casilla la calcula el código (regla 1): se
  // recorren los tres casos posibles (piden todos, piden solo algunos, no pide ninguno) y se ve si la afirmación es
  // verdadera en todos los casos donde el folleto lo es, en ninguno o en unos sí y otros no. Se supone que hay talleres.
  const ALC = { todos: ['todos'], alguno: ['todos', 'parte'], algunoNo: ['parte', 'ninguno'], ninguno: ['ninguno'] };
  function casillaAlc(t, a) {
    const pos = ALC[t], si = pos.filter(m => ALC[a].includes(m)).length;
    return t === a ? 'dice' : si === pos.length ? 'obliga' : si === 0 ? 'choca' : 'nodecide';
  }
  const FOLLETO = { todos: 'Todos los talleres de julio piden materiales.', alguno: 'Al menos un taller de julio pide materiales.', ninguno: 'Ningún taller de julio pide materiales.' };
  const AF3 = { todos: 'Todos los talleres de julio piden materiales.', alguno: 'Al menos un taller de julio pide materiales.', algunoNo: 'Al menos un taller de julio no pide materiales.', ninguno: 'Ningún taller de julio pide materiales.' };
  const julio = t => T('Talleres de julio', ['folleto', 'Casa de la cultura de Puno', 'la coordinación', 'los vecinos'], [FOLLETO[t], 'La inscripción es en la casa de la cultura.']);
  const LEC3 = {
    dice: [cubre('Compatible'), ': el folleto lo dice.'],
    obliga: [cubre('Compatible'), ': el folleto no lo escribe, pero lo obliga.'],
    choca: [prop('Incompatible'), ': las dos no pueden ser ciertas a la vez.'],
    nodecide: ['Sin decidir: con ese folleto, podría ser cierta o no.'],
  };
  const JUEGO_3 = {
    consigna: 'La casa de la cultura reparte este folleto. Cambia lo que dice el folleto y la afirmación, y compara su alcance.',
    mision: { texto: 'Con el folleto en «Al menos un taller…», busca la única afirmación que choca.', logrado: val => val.t === 'alguno' && val.a === 'ninguno',
      bien: 'Si al menos uno pide materiales, no puede ser que ninguno los pida.' },
    voz: '¿A cuántos talleres llega cada frase?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que la respalda' }, { s: prop('naranja'), t: 'la oración con la que choca' }],
    controles: [
      { id: 't', etiqueta: 'El folleto dice', opciones: [{ valor: 'todos', texto: 'Todos' }, { valor: 'alguno', texto: 'Al menos uno' }, { valor: 'ninguno', texto: 'Ninguno' }], inicio: 'todos' },
      { id: 'a', etiqueta: 'Afirmación', opciones: [{ valor: 'todos', texto: 'Todos' }, { valor: 'alguno', texto: 'Al menos uno' }, { valor: 'algunoNo', texto: 'Uno no' }, { valor: 'ninguno', texto: 'Ninguno' }], inicio: 'todos' },
    ],
    dibujo: val => {
      const k = casillaAlc(val.t, val.a), c = k === 'choca' ? 'o' : 'i';
      return { datos: figTx(julio(val.t), 's', afirma(AF3[val.a])), estado: k === 'nodecide' ? {} : { marcas: { s1: c, frase: c }, fondo: true } };
    },
    lectura: val => LEC3[casillaAlc(val.t, val.a)],
    minimo: 4,
  };

  // La predicción: «no todos», que el juego no trae.
  const AGOSTO = T('Talleres de agosto', ['folleto', 'Casa de la cultura de Puno', 'la coordinación', 'los vecinos'], [
    'No todos los talleres de agosto piden materiales.',
    'Cada ficha dice qué hay que llevar.',
  ]);
  const P3 = Q(AGOSTO, 'c', 'Al menos un taller de agosto no pide materiales.',
    '«no todos» niega «todos»: asegura que al menos uno no pide materiales, y nada más.', [
      ['neg', 'Ningún taller de agosto pide materiales.', '«no todos» niega que sean todos; no dice que no sea ninguno.', 'N'],
      ['ext', 'La mayoría de los talleres de agosto pide materiales.', 'el folleto no dice cuántos piden: podrían ser muchos o pocos.'],
      ['cho', 'Todos los talleres de agosto piden materiales.', 'el folleto dice justo que no son todos.'],
    ]);
  const AF_AGO = afirma(P3.bien);

  const RES_3 = [
    [Q(T('Lanchas del muelle', ['cartel', 'Muelle de Puno', 'la capitanía', 'los viajeros'], [
      'Todas las lanchas de la mañana van a Taquile.', 'Algunas lanchas de la tarde van a Amantaní.', 'Ninguna lancha sale de noche.', 'Los boletos se compran en el muelle.',
    ]), 'i', 'Una lancha sale de noche.', 'la oración 3 dice que ninguna sale de noche: ni una sola.', [
      ['lej', 'Al menos una lancha de la mañana va a Taquile.', 'si van todas, va al menos una: la oración 1 la obliga.'],
      ['nen', 'Por la mañana no salen lanchas a otro lugar que Taquile.', 'todas las de la mañana van a Taquile: es la oración 1.'],
      ['aus', 'Las lanchas de la mañana salen llenas.', 'el cartel no dice cuánta gente viaja.'],
      ['dic', 'En el muelle se venden los boletos.', 'es lo que dice la oración 4.'],
    ]), 'A'],
    [Q(T('Pabellón nuevo', ['mural', 'Mural del colegio de Ayaviri', 'la Dirección', 'los padres'], [
      'Todas las aulas del pabellón nuevo tienen proyector.', 'Algunas tienen también pizarra digital.', 'Ninguna tiene todavía cortinas.', 'El pabellón se estrenó en marzo.',
    ]), 'c', 'Todas las aulas con pizarra digital tienen también proyector.', 'todas las aulas tienen proyector, también las que tienen pizarra digital: las oraciones 1 y 2 lo obligan.', [
      ['abs', 'Todas las aulas del pabellón tienen pizarra digital.', 'la oración 2 dice «algunas»: el aviso no respalda que sean todas.'],
      ['cho', 'Algunas aulas del pabellón nuevo ya tienen cortinas.', 'la oración 3 dice que ninguna tiene cortinas todavía.'],
      ['neg', 'No todas las aulas del pabellón tienen proyector.', 'la oración 1 dice que todas lo tienen.'],
      ['ext', 'El pabellón nuevo tiene dos pisos.', 'el aviso no dice cuántos pisos tiene.'],
    ]), 'D'],
    [Q(T('Ferias de la semana', ['cartel', 'Plaza de Juli', 'la municipalidad', 'los vecinos'], [
      'Todos los domingos hay feria de ganado.', 'Algunos jueves hay feria de ropa.', 'La feria de ganado nunca se hace en la plaza.', 'La de ropa siempre termina al mediodía.',
    ]), 'i', 'Ayer hubo feria de ganado en la plaza.', 'la oración 3 dice que nunca se hace en la plaza: tampoco ayer.', [
      ['dic', 'Hay jueves con feria de ropa.', 'es lo que dice la oración 2: algunos jueves.'],
      ['lej', 'Este domingo habrá feria de ganado.', 'hay feria todos los domingos, y este es uno: la oración 1 la obliga.'],
      ['nen', 'La feria de ropa no sigue por la tarde.', 'siempre termina al mediodía: es la oración 4.'],
      ['aus', 'En la feria de ganado se venden alpacas.', 'el cartel no dice qué animales se venden.'],
    ]), 'C'],
    [Q(T('Combis de la línea 4', ['cartel', 'Paradero del óvalo', 'la empresa de combis', 'los pasajeros'], [
      'No todas las combis de la línea 4 llegan hasta el terminal.', 'Las que llegan llevan un cartel verde.', 'Ninguna combi de la línea trabaja de noche.', 'El pasaje es el mismo para todas.',
    ]), 'c', 'Al menos una combi no llega al terminal.', '«no todas llegan» asegura que al menos una no llega: la oración 1 lo obliga.', [
      ['abs', 'Todas las combis de la línea llevan un cartel verde.', 'el cartel verde es de las que llegan al terminal, y no todas llegan.', 'I'],
      ['cho', 'Algunas combis de la línea 4 trabajan de noche.', 'la oración 3 dice que ninguna trabaja de noche.'],
      ['ext', 'La línea 4 tiene veinte combis.', 'el cartel no dice cuántas combis hay.'],
      ['mun', 'Las combis de noche cobran más caro.', 'eso pasa en otras líneas; aquí ninguna trabaja de noche, y el cartel no habla de eso.'],
    ]), 'B'],
  ];
  const AHORA_3 = [
    Q(T('Canchas del parque', ['cartel', 'Parque zonal de Juliaca', 'la administración', 'los deportistas'], [
      'Todas las canchas del parque se alquilan por horas.', 'Algunas tienen luz para jugar de noche.', 'Ninguna se alquila los lunes.',
    ]), 'c', 'Al menos una cancha tiene luz.', '«algunas tienen luz» asegura que hay una o más: es la oración 2.', [
      ['abs', 'Todas las canchas tienen luz para jugar de noche.', 'la oración 2 dice «algunas»: el cartel no respalda que sean todas.'],
      ['cho', 'Los lunes se alquila una de las canchas.', 'la oración 3 dice que ninguna se alquila los lunes.'],
      ['ext', 'La cancha de fulbito es la más pedida.', 'el cartel no dice cuál se pide más.'],
    ]),
    Q(T('Taller de cocina', ['mensaje', 'Grupo del taller de cocina', 'la profesora Nancy', ''], [
      'Todas las clases del taller empiezan a las 3.', 'A veces cocinamos con quinua.', 'Nunca usamos frituras.',
    ]), 'i', 'No todas las clases empiezan a las 3.', 'la oración 1 dice que todas empiezan a las 3: sin excepción.', [
      ['lej', 'La clase de mañana empieza a las 3.', 'todas empiezan a las 3, y la de mañana es una: la oración 1 la obliga.'],
      ['nen', 'En el taller no se fríe nada.', 'la oración 3 dice que nunca usan frituras.'],
      ['aus', 'La profesora Nancy estudió cocina en Arequipa.', 'el mensaje no dice dónde estudió.'],
    ]),
    Q(T('Buses a Juliaca', ['cartel', 'Terminal de Azángaro', 'la administración', 'los pasajeros'], [
      'Ningún bus a Juliaca sale antes de las 5 de la mañana.', 'Todos paran en Calapuja.', 'Algunos llevan carga en el techo.',
    ]), 'i', 'Un bus a Juliaca sale a las 4 de la mañana.', 'la oración 1 dice que ninguno sale antes de las 5.', [
      ['lej', 'El primer bus a Juliaca para en Calapuja.', 'todos paran ahí, también el primero: la oración 2 la obliga.'],
      ['dic', 'Hay buses que llevan carga en el techo.', 'es lo que dice la oración 3.'],
      ['aus', 'Los buses a Juliaca tienen cuarenta asientos.', 'el cartel no dice cuántos asientos tienen.'],
    ]),
    Q(T('Puestos del mercado', ['mural', 'Mural del mercado de Huancané', 'la administración', 'los comerciantes'], [
      'No todos los puestos del mercado tienen balanza nueva.', 'Todos pagan la misma cuota de limpieza.', 'Ningún puesto abre los feriados.',
    ]), 'c', 'Algún puesto sigue sin balanza nueva.', '«no todos tienen» asegura que al menos uno no tiene: la oración 1 lo obliga.', [
      ['cho', 'Todos los puestos del mercado tienen balanza nueva.', 'la oración 1 dice justo que no todos la tienen.'],
      ['neg', 'Algunos puestos no pagan la cuota de limpieza.', 'la oración 2 dice que todos la pagan.'],
      ['ext', 'Las balanzas nuevas las regaló la municipalidad de Huancané.', 'el mural no dice de dónde salieron.'],
    ]),
    Q(T('Fichas de 5.º B', ['cuaderno', 'Cuaderno de la tutora de 5.º B', 'la tutora', 'la Dirección'], [
      'Todos los alumnos de 5.º B entregaron su ficha.', 'Algunos la entregaron con retraso.', 'Ninguno faltó a la reunión.',
    ]), 'i', 'No todos los alumnos entregaron su ficha.', 'la oración 1 dice que todos la entregaron: no falta ninguno.', [
      ['nen', 'No todos entregaron la ficha a tiempo.', 'algunos la entregaron con retraso: la oración 2 lo respalda.'],
      ['lej', 'El delegado de 5.º B estuvo en la reunión.', 'ninguno faltó, y el delegado es un alumno de 5.º B: la oración 3 la obliga.'],
      ['aus', 'La reunión de 5.º B duró dos horas.', 'el cuaderno no dice cuánto duró.'],
    ]),
    Q(T('Postas del distrito', ['folleto', 'Red de salud de Lampa', 'la red de salud', 'los vecinos'], [
      'Todas las postas del distrito vacunan los sábados.', 'Solo algunas tienen dentista.', 'Ninguna cobra por la vacuna.',
    ]), 'c', 'La vacuna es gratis en cualquier posta del distrito.', 'ninguna posta cobra por la vacuna: en cualquiera es gratis. Es la oración 3.', [
      ['abs', 'En todas las postas del distrito atiende un dentista.', 'la oración 2 dice que solo algunas tienen dentista.', 'I'],
      ['neg', 'Las postas del distrito no vacunan los sábados.', 'la oración 1 dice que todas vacunan los sábados.'],
      ['mun', 'En las postas hay cola desde temprano.', 'eso pasa en muchas postas, y el folleto no lo dice.'],
    ]),
  ];

  const L1_3 = [
    [Q(T('Tiendas de la cuadra', ['cartel', 'Calle Lima de Puno', 'la junta de comerciantes', 'los clientes'], [
      'Todas las tiendas de la cuadra abren los domingos.', 'Algunas venden artesanía.',
    ]), 'c', 'Al menos una tienda de la cuadra abre los domingos.', 'si abren todas, abre al menos una: la oración 1 la obliga.', []), 'c'],
    [Q(T('Salones del segundo piso', ['mural', 'Mural del colegio', 'el auxiliar', 'los alumnos'], [
      'Ningún salón del segundo piso tiene parlante.', 'El timbre se oye en todo el colegio.',
    ]), 'i', 'Un salón del segundo piso tiene parlante.', 'la oración 1 dice que ninguno tiene: ni uno solo.', []), 'c'],
    [Q(T('Taller de teatro', ['mensaje', 'Grupo del taller de teatro', 'el profesor Hugo', ''], [
      'Algunos alumnos del taller ya saben su papel.', 'El ensayo general es el viernes.',
    ]), 'c', 'Al menos un alumno ya sabe su papel.', '«algunos» asegura que hay uno o más.', [
      ['abs', 'Todos los alumnos del taller ya saben su papel.', 'el mensaje dice «algunos»: uno o más, sin decir si son todos.'],
    ]), 'abs'],
    [Q(T('Días de mercado', ['cartel', 'Mercado de Juli', 'la administración', 'los compradores'], [
      'El mercado nunca abre los martes.', 'Los sábados abre desde las 5.',
    ]), 'c', 'Los martes, el mercado está cerrado.', 'la oración 1 dice que nunca abre los martes.', [
      ['cho', 'Algunos martes, el mercado abre.', 'la oración 1 dice «nunca»: ningún martes.'],
    ]), 'cho'],
    [Q(T('Becados del instituto', ['mural', 'Mural del instituto de Juliaca', 'la secretaría', 'los estudiantes'], [
      'No todos los becados viven en Juliaca.', 'La beca cubre la pensión.',
    ]), 'i', 'Todos los becados viven en Juliaca.', 'la oración 1 dice justo que no todos viven ahí.', [
      ['lej', 'Al menos un becado vive fuera de Juliaca.', 'la oración 1 dice que no todos viven en Juliaca: al menos uno vive fuera.'],
    ]), 'lej'],
  ];
  const L2_3 = [
    Q(T('Chacras de la comunidad', ['mural', 'Mural de la comunidad de Cabana', 'la directiva', 'los comuneros'], [
      'Todas las chacras de la comunidad sembraron papa.', 'Algunas sembraron también cebada.', 'Ninguna usó abono químico.',
    ]), 'c', 'Ninguna chacra de la comunidad usó abono químico.', 'ninguna chacra lo usó: es la oración 3.', [
      ['abs', 'Todas las chacras de la comunidad sembraron cebada este año.', 'la oración 2 dice «algunas»: el mural no respalda que sean todas.'],
      ['cho', 'Algunas chacras se quedaron sin sembrar papa.', 'la oración 1 dice que todas sembraron papa.'],
    ]),
    Q(T('Juegos del recreo', ['mural', 'Mural del patio', 'el auxiliar', 'los alumnos'], [
      'En el recreo siempre hay un profesor en el patio.', 'A veces se prestan las pelotas del colegio.', 'Nunca se juega en las escaleras.',
    ]), 'i', 'Ayer, en el recreo, no hubo profesor en el patio.', 'la oración 1 dice «siempre»: en el recreo de ayer también hubo uno.', [
      ['dic', 'Hay recreos en que se prestan las pelotas.', 'es lo que dice la oración 2: a veces.'],
      ['nen', 'En las escaleras no se juega.', 'la oración 3 dice que nunca se juega ahí.'],
    ]),
    Q(T('Libros de la donación', ['cuaderno', 'Cuaderno de la biblioteca del colegio', 'la bibliotecaria', 'la Dirección'], [
      'Llegaron cien libros de donación.', 'No todos están en buen estado.', 'Todos son de cuentos.',
    ]), 'c', 'Al menos un libro no llegó en buen estado.', '«no todos están en buen estado» asegura que al menos uno no lo está: la oración 2 lo obliga.', [
      ['neg', 'Ningún libro de la donación está en buen estado.', '«no todos» niega «todos»; no dice que no se salve ninguno.', 'N'],
      ['cho', 'Algunos libros de la donación son de ciencias.', 'la oración 3 dice que todos son de cuentos.'],
    ]),
    Q(T('Losa del barrio', ['cartel', 'Losa deportiva de Bellavista', 'la junta vecinal', 'los vecinos'], [
      'Los sábados, la losa siempre es para el vóley.', 'Algunos domingos hay campeonato de fulbito.', 'De noche nunca se prende la luz.',
    ]), 'i', 'Este sábado, la losa será para el fulbito.', 'los sábados siempre es para el vóley: este sábado también.', [
      ['lej', 'El sábado que viene, la losa es del vóley.', 'es del vóley todos los sábados: la oración 1 la obliga.'],
      ['aus', 'La losa tiene tribuna de cemento.', 'el cartel no dice si hay tribuna.'],
    ]),
    Q(T('Carpas de la feria', ['mural', 'Mural de la feria de Desaguadero', 'la asociación de feriantes', 'los feriantes'], [
      'Todas las carpas de la feria son azules.', 'Algunas tienen dos puertas.', 'Ninguna pasa de tres metros de alto.',
    ]), 'i', 'Hay una carpa de cuatro metros.', 'la oración 3 dice que ninguna pasa de tres metros.', [
      ['nen', 'En la feria no hay carpas rojas.', 'todas son azules: ninguna es roja. La oración 1 lo respalda.'],
      ['dic', 'Hay carpas que tienen dos puertas.', 'es lo que dice la oración 2.'],
    ]),
  ];
  const L3_3 = [
    Q(T('Hospedajes de Amantaní', ['folleto', 'Muelle de Amantaní', 'la asociación de turismo', 'los visitantes'], [
      'Todas las casas que hospedan tienen agua caliente.', 'Algunas ofrecen también paseo en bote.', 'Ninguna recibe más de seis visitantes.', 'Siempre se almuerza con la familia.',
    ]), 'i', 'Una de las casas recibe a diez visitantes juntos.', 'la oración 3 dice que ninguna recibe más de seis.', [
      ['lej', 'Al menos una casa tiene agua caliente.', 'si la tienen todas, la tiene al menos una: la oración 1 la obliga.'],
      ['dic', 'Hay casas que ofrecen paseo en bote.', 'es lo que dice la oración 2.'],
      ['nen', 'Ningún visitante almuerza solo.', 'siempre se almuerza con la familia: es la oración 4.'],
      ['aus', 'Las casas de Amantaní son de adobe.', 'el folleto no dice de qué son las casas.'],
    ]),
    Q(T('Ensayos de la banda', ['mensaje', 'Grupo de la banda del colegio', 'el profesor de música', ''], [
      'La banda siempre ensaya en el patio.', 'A veces ensaya también los sábados.', 'Nunca ensaya después de las 6.', 'No todos los músicos tienen instrumento propio.',
    ]), 'c', 'Al menos un músico no tiene instrumento propio.', '«no todos tienen» asegura que al menos uno no tiene: la oración 4 lo obliga.', [
      ['cho', 'La banda a veces ensaya en el salón de actos.', 'la oración 1 dice que siempre ensaya en el patio.'],
      ['abs', 'La banda ensaya todos los sábados.', 'la oración 2 dice «a veces»: el mensaje no respalda que sean todos.'],
      ['neg', 'Ningún músico tiene instrumento propio.', '«no todos» niega «todos»; no dice que ninguno tenga.', 'N'],
      ['ext', 'La banda tocará en el aniversario de Juliaca.', 'el mensaje no dice dónde tocará.'],
    ]),
    Q(T('Pozos de la comunidad', ['cuaderno', 'Cuaderno de la junta de agua de Coata', 'el presidente de la junta', 'los usuarios'], [
      'Todos los pozos de la comunidad fueron limpiados en abril.', 'Algunos tienen bomba manual.', 'Ninguno se secó este año.', 'El pozo de la escuela es el más hondo de todos.',
    ]), 'i', 'El pozo de la escuela se secó este año.', 'ninguno se secó este año, y el de la escuela es uno de los pozos: choca con la oración 3.', [
      ['lej', 'El pozo de la escuela fue limpiado en abril.', 'todos fueron limpiados en abril, y el de la escuela es uno: la oración 1 la obliga.'],
      ['dic', 'Hay pozos con bomba manual.', 'es lo que dice la oración 2.'],
      ['nen', 'Ningún pozo es más hondo que el de la escuela.', 'el de la escuela es el más hondo: es la oración 4.'],
      ['aus', 'El agua de los pozos se hierve antes de tomarla.', 'el cuaderno no dice qué se hace con el agua.'],
    ]),
    Q(T('Equipos del campeonato', ['mural', 'Mural del coliseo de Juli', 'los organizadores', 'los equipos'], [
      'Todos los equipos del campeonato pagaron su inscripción.', 'No todos presentaron su lista de jugadores.', 'Ningún equipo puede jugar sin lista.', 'El campeonato empieza el sábado.',
    ]), 'c', 'Al menos un equipo no puede jugar.', 'al menos uno no presentó su lista, y sin lista ningún equipo juega: las oraciones 2 y 3 juntas lo obligan.', [
      ['cho', 'Algunos equipos todavía deben su inscripción.', 'la oración 1 dice que todos la pagaron.'],
      ['neg', 'Ningún equipo presentó su lista de jugadores.', '«no todos» niega «todos»; no dice que no la presentó ninguno.', 'N'],
      ['abs', 'Todos los equipos ya pueden jugar el sábado.', 'los que no presentaron lista no pueden jugar.', 'I'],
      ['ext', 'El campeonato dura cuatro fines de semana.', 'el mural no dice cuánto dura.'],
    ]),
    Q(T('Biblioteca viajera', ['folleto', 'Biblioteca viajera de Azángaro', 'la municipalidad', 'las escuelas'], [
      'La biblioteca viajera visita todas las escuelas del distrito.', 'En algunas se queda dos días.', 'Nunca viaja en época de lluvias.', 'Siempre lleva cuentos en quechua.',
    ]), 'i', 'La biblioteca viajera siguió sus visitas con las lluvias.', 'la oración 3 dice que nunca viaja en época de lluvias.', [
      ['lej', 'La escuela más lejana del distrito también recibe su visita.', 'visita todas las escuelas, también la más lejana: la oración 1 la obliga.'],
      ['dic', 'Hay escuelas donde se queda dos días.', 'es lo que dice la oración 2.'],
      ['nen', 'Ninguna visita llega sin cuentos en quechua.', 'siempre los lleva: es la oración 4.'],
      ['aus', 'La biblioteca viajera tiene quinientos libros.', 'el folleto no dice cuántos libros lleva.'],
    ]),
  ];

  // «En el mundo» de la idea 3. Verificado (10 dic, búsqueda web): el pingüino de Humboldt (Spheniscus humboldti) se
  // distribuye por la costa del Perú y de Chile, desde isla Foca (Piura, 5° S) hasta isla Guafo (43° S): SERFOR y ficha
  // de clasificación de especies del Ministerio del Medio Ambiente de Chile.
  const MUNDO_3 = {
    hecho: 'No todos los pingüinos viven en el hielo',
    parrafos: [
      'El pingüino de Humboldt anida en islas y puntas de la costa del Perú y de Chile, desde Piura hacia el sur, muy lejos del hielo de la Antártida.',
      'Un solo caso así alcanza para chocar con «todos los pingüinos viven en el hielo». Pero no alcanza para respaldar «ningún pingüino vive en el hielo»: de las demás especies, este dato no dice nada.',
    ],
    pregunta: {
      texto: 'Con ese solo dato, ¿qué afirmación queda respaldada?',
      opciones: [
        { id: 'c', texto: 'Al menos una especie de pingüino vive fuera del hielo', correcta: true },
        { id: 'e1', texto: 'Ninguna especie de pingüino vive en el hielo', error: 'RV10', siFuera: 'Es cierto que el dato choca con «todos viven en el hielo», pero negar «todos» no es decir «ninguno»: de las otras especies no dice nada.' },
        { id: 'e2', texto: 'Todas las especies de pingüino viven en la costa', error: 'RV11', siFuera: 'Bien que partiste del dato, pero habla de una especie: no respalda nada sobre todas.' },
      ],
      porque: 'El dato habla de una especie. Respalda «al menos una vive fuera del hielo» y choca con «todas viven en el hielo»; sobre las demás no dice nada.',
    },
    fuente: 'SERFOR (Perú) y ficha de especie del Ministerio del Medio Ambiente de Chile: Spheniscus humboldti, de isla Foca (Piura) a isla Guafo.',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['A', 'C', 'B', 'A', 'C'], ['C', 'D', 'E', 'A', 'B'], 10, RES_3, AHORA_3);
  const alcance = {
    id: 'alcance',
    titulo: 'Todos, algunos, ninguno',
    pregunta: '¿Qué cambia cuando una afirmación dice «todos» y el texto dice «algunos»?',
    temas: ['Compatibilidad explícita e implícita'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto de talleres', texto: 'La casa de la cultura de Puno reparte este folleto a los vecinos. Su primera oración dice cuántos talleres de julio piden materiales.',
          pieza: 'rv-soporte', dibujo: JUEGO_3.dibujo({ t: 'todos', a: 'todos' }) },
        { titulo: 'Palabras de alcance', texto: 'Palabras como «todos», «algunos» y «ninguno» dicen a cuántos casos llega una afirmación. Son cuantificadores, y lo que marcan es el alcance. «Siempre», «a veces» y «nunca» hacen lo mismo con los días.' },
        { titulo: 'Qué mirar al jugar', texto: 'Con un control cambias lo que dice el folleto, y con el otro, la afirmación. La lectura dice cómo queda la afirmación frente al folleto en cada combinación.' },
      ],
    },
    actividad: 'Cambiar el alcance de un folleto y de una afirmación, y ver cuándo chocan.',
    aprendizaje: 'Al comparar se conserva el alcance: «todos» respalda «al menos uno», pero no al revés, y «no todos» solo niega «todos».',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'El folleto de agosto trae una negación que el juego no tenía. ¿Qué afirmación es compatible con él, es decir, cuál respalda el folleto?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1'], 'i'), 'Coincide: «no todos» asegura que al menos uno no; de los demás no dice nada.'),
    mira: {
      haz: ['Saca lo que sí se sabe', 'Pregunta cuántos no piden', 'Prueba con «todos»'],
      datos: figTx(AGOSTO, 's', AF_AGO),
      voz: 'Primero, qué niega «no todos». Después, qué deja abierto.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: '«No todos» niega «todos»: no es cierto que todos los talleres de agosto pidan materiales.',
          ecuacion: [cubre('no todos'), ': niega «todos»'] },
        { estado: { marcas: { s1: 'i', frase: 'f' }, fondo: true }, texto: 'Si no son todos, hay por lo menos un taller que no pide materiales. Eso sí queda respaldado.',
          ecuacion: [cubre('no todos'), ' → ', justo('al menos uno no')] },
        { estado: marcar(['s1'], 'i'), texto: '¿Cuántos no piden? El folleto no lo dice: puede ser uno, pueden ser varios, pueden ser todos. Por eso «ningún taller pide» y «la mayoría pide» quedan sin decidir.',
          ecuacion: [prop('ninguno'), ' · ', prop('la mayoría'), ': sin decidir'] },
        { estado: marcar(['s1'], 'o'), texto: '«Todos los talleres piden materiales» sí choca: es justo lo que el folleto niega.',
          ecuacion: [prop('todos'), ' choca con ', cubre('no todos')] },
      ],
    },
    regla: {
      texto: 'Las palabras de alcance dicen a cuántos casos llega una afirmación: todos, al menos uno (o «algunos»), no todos, ninguno; y lo mismo con los días: siempre, a veces, nunca. Al comparar, el alcance se conserva: «todos» respalda «al menos uno», pero «al menos uno» no respalda «todos»; «no todos» solo niega «todos»; y «ninguno» choca con «al menos uno».',
      ecuacion: [cubre('no todos'), ' → ', justo('al menos uno no')],
      voz: 'Subraya la palabra de alcance antes de comparar.',
      condicion: 'las dos frases hablan del mismo grupo y de lo mismo; si cambia el grupo, las palabras de alcance ya no se comparan.',
      dibujo: fig(figTx(AGOSTO, 's', AF_AGO), { marcas: { s1: 'i', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: chocar con la idea principal (conserva su id; Predice nueva) ----------
  // Es incompatible con la idea principal lo que niega lo que el texto entero sostiene. Chocar con un detalle (una
  // fecha, una cifra, un lugar) no alcanza, y repetir lo que el texto admite tampoco.
  const I4 = {
    id: 'idea-principal', juzga: '¿la afirmación es incompatible con la idea principal del texto? ¿Por qué?', veredicto: (q, m) => (m ? 'No, no niega la idea principal' : 'Sí, niega la idea principal'),
    vozAhora: 'Otro texto. Di primero, en una línea, qué sostiene.',
    reglaCorta: 'Incompatible con la idea principal es lo que niega lo que el texto entero sostiene. Chocar con un detalle no alcanza; repetir lo que el texto admite, tampoco.',
    datos: ['Idea principal: lo que el texto entero sostiene sobre su tema.', 'Detalle: un dato del texto (una fecha, un lugar, una cifra) que no cambia lo que sostiene.', 'Incompatible con la idea principal: niega lo que el texto entero sostiene.'],
  };

  // El juego: la nota del biohuerto y cuatro afirmaciones.
  const HUERTO = T('El biohuerto', ['mural', 'Periódico mural del colegio', 'los alumnos de 5.º B', 'todo el colegio'], [
    'El biohuerto del colegio se abrió en marzo.',
    'Allí aprendemos a sembrar y a cuidar las plantas.',
    'Sus lechugas llegan al comedor cada semana.',
    'Por eso, el biohuerto merece seguir abierto.',
  ]);
  const AF4 = {
    A: 'El biohuerto del colegio se abrió en agosto.',
    B: 'El biohuerto del colegio debería cerrarse.',
    C: 'Vale la pena mantener el biohuerto.',
    D: 'En el biohuerto también hay papas nativas.',
  };
  // [marcas, lectura]
  const EST4 = {
    A: [{ s1: 'o', frase: 'o' }, [prop('Choca con la 1'), ', un detalle; lo demás sigue en pie.']],
    B: [{ s2: 'o', s3: 'o', s4: 'o', frase: 'o' }, [prop('Choca con la idea principal'), ': niega la 4 y sus razones.']],
    C: [{ s4: 'i', frase: 'i' }, [cubre('Compatible'), ': dice lo que la 4, con otras palabras.']],
    D: [{}, ['Sin decidir: el texto no habla de papas.']],
  };
  const JUEGO_4 = {
    consigna: 'Los alumnos de 5.º B escribieron esta nota en el periódico mural. Elige una afirmación y mira con cuántas oraciones choca.',
    mision: { texto: 'Busca la afirmación que choca con lo que el texto entero sostiene.', logrado: val => val.c === 'B',
      bien: 'La B: el texto pide que siga abierto y da dos razones.' },
    voz: '¿Choca con un dato o con todo el texto?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que la respalda' }, { s: prop('naranja'), t: 'las oraciones con las que choca' }],
    controles: [{ id: 'c', etiqueta: 'Afirmación', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'C' }],
    dibujo: val => {
      const m = EST4[val.c][0];
      return { datos: figTx(HUERTO, 's', { etiqueta: `Afirmación ${val.c}`, t: AF4[val.c] }), estado: Object.keys(m).length ? { marcas: m, fondo: true } : {} };
    },
    lectura: val => EST4[val.c][1],
    minimo: 3,
  };

  // La predicción: un texto que no escribe su idea principal en ninguna oración y que admite algo en contra.
  const BICI = T('En bicicleta al colegio', ['mural', 'Periódico mural de 5.º A', 'Camila, de 5.º A', 'sus compañeros'], [
    'Es cierto que pedalear cansa en las subidas de Puno.',
    'Pero la bicicleta no gasta pasaje ni combustible.',
    'Además, quien pedalea llega despierto a clases.',
  ]);
  const P4 = Q(BICI, 'ip', 'La bicicleta trae más problemas que ventajas.',
    'las tres oraciones juntas sostienen que conviene ir al colegio en bicicleta, aunque canse; esa afirmación niega justo eso.', [
      ['adm', 'Pedalear en las subidas de Puno cansa.', 'eso lo admite la oración 1, y el texto defiende la bicicleta de todos modos.'],
      ['aus', 'En Puno, las ciclovías son una mala inversión.', 'el texto no habla de ciclovías: no la respalda ni choca con ella.'],
      ['dic', 'Ir al colegio pedaleando es una buena idea.', 'es lo que el texto sostiene, con otras palabras.'],
    ]);
  const AF_BICI = afirma(P4.bien);

  const RES_4 = [
    [Q(T('Leer antes de dormir', ['mural', 'Periódico mural de la biblioteca', 'el club de lectura', 'los alumnos'], [
      'Leer veinte minutos antes de dormir ayuda a descansar.', 'La pantalla del celular, en cambio, espanta el sueño.', 'Nuestro club se reúne los miércoles.', 'Por eso proponemos cambiar el celular por un libro en la noche.',
    ]), 'ip', 'De noche conviene más el celular que un libro.', 'el texto entero propone lo contrario: dejar el celular y leer antes de dormir.', [
      ['det', 'El club de lectura se reúne los viernes.', 'choca con la oración 3, que da el día de reunión; la propuesta del texto queda igual.'],
      ['dic', 'Un libro en la noche prepara mejor el sueño que el celular.', 'es lo que el texto sostiene, con otras palabras.'],
      ['aus', 'Los alumnos del club leen sobre todo novelas.', 'el texto no dice qué leen.'],
      ['nen', 'La pantalla del celular no ayuda a dormir.', 'la oración 2 dice que espanta el sueño: es una de las razones del texto.'],
    ]), 'C'],
    [Q(T('El recreo largo', ['mural', 'Periódico mural de 4.º B', 'Andrés, de 4.º B', 'sus compañeros'], [
      'Algunos piden acortar el recreo para salir más temprano.', 'Pero después de jugar, uno atiende mejor en clase.', 'El recreo es también el único rato para ver a los amigos de otros salones.', 'Acortarlo sería un error.',
    ]), 'ip', 'El recreo debería durar menos para salir antes.', 'eso piden «algunos» en la oración 1; el texto entero lo rechaza: dice que acortarlo sería un error.', [
      ['adm', 'Hay quienes piden un recreo más corto.', 'eso lo cuenta la oración 1; el texto lo menciona para responderle.'],
      ['dic', 'El recreo debe quedarse como está.', 'es lo que el texto sostiene: acortarlo sería un error.'],
      ['nen', 'Sin recreo, no habría rato para ver a amigos de otros salones.', 'la oración 3 dice que es el único rato para eso.'],
      ['aus', 'El recreo dura veinte minutos.', 'el texto no dice cuánto dura.'],
    ]), 'D'],
    [Q(T('Quinua en el desayuno', ['folleto', 'Posta de Cabana', 'la nutricionista de la posta', 'las familias'], [
      'La quinua tiene más proteína que el arroz.', 'Se cultiva aquí mismo, en Cabana.', 'Es cierto que demora más en cocinarse.', 'Aun así, vale la pena ponerla en el desayuno de los niños.',
    ]), 'ip', 'La quinua no merece estar en el desayuno.', 'el texto entero defiende lo contrario: que vale la pena ponerla en el desayuno.', [
      ['adm', 'La quinua demora más en cocinarse.', 'eso lo admite la oración 3, y el texto la recomienda de todos modos.'],
      ['dic', 'Conviene dar quinua a los niños en la mañana.', 'es lo que el texto sostiene, con otras palabras.'],
      ['lej', 'El arroz tiene menos proteína que la quinua.', 'es la oración 1, dicha al revés: dice lo mismo.'],
      ['aus', 'La quinua se exporta a muchos países.', 'el folleto no habla de exportación.'],
    ]), 'E'],
    [Q(T('Tachos de colores', ['mural', 'Mural del municipio escolar', 'el municipio escolar', 'los alumnos'], [
      'Desde abril hay tachos de tres colores en el patio.', 'Separar la basura permite reciclar el papel y las botellas.', 'Con lo reciclado se compraron dos pelotas.', 'Usar bien los tachos nos conviene a todos.',
    ]), 'ip', 'Separar la basura en el colegio es perder el tiempo.', 'el texto entero sostiene lo contrario: que usar bien los tachos conviene a todos.', [
      ['det', 'Los tachos de colores están en el patio desde junio.', 'choca con la oración 1, que dice abril; lo que el texto sostiene no cambia.'],
      ['dic', 'A todos nos beneficia usar bien los tachos.', 'es lo que el texto sostiene, con otras palabras.'],
      ['aus', 'El municipio escolar tiene ocho miembros.', 'el texto no dice cuántos son.'],
      ['nen', 'El reciclaje no fue en vano: dio para dos pelotas.', 'es lo que cuenta la oración 3.'],
    ]), 'A'],
  ];
  const AHORA_4 = [
    Q(T('Agua hervida', ['folleto', 'Posta de Coata', 'la enfermera de la posta', 'las familias'], [
      'El agua del pozo puede traer microbios que no se ven.', 'Hervirla los elimina.', 'Tome siempre agua hervida.',
    ]), 'ip', 'Da lo mismo tomar el agua hervida o sin hervir.', 'el folleto entero sostiene que hay que tomarla hervida.', [
      ['dic', 'El agua del pozo puede tener microbios.', 'es lo que dice la oración 1: una razón del folleto.'],
      ['aus', 'Hervir el agua del pozo gasta mucho gas.', 'el folleto no habla del gas.'],
      ['nen', 'Los microbios del agua no se ven a simple vista.', 'la oración 1 dice que no se ven.'],
    ]),
    Q(T('Cuadernos forrados', ['mensaje', 'Grupo de padres de 1.º A', 'la profesora Carmen', ''], [
      'Un cuaderno forrado dura todo el año.', 'El forro cuesta menos que un cuaderno nuevo.', 'Sé que forrar toma tiempo.', 'Igual les pido que forren los cuadernos esta semana.',
    ]), 'ip', 'Forrar los cuadernos es un gasto inútil.', 'el mensaje entero pide forrarlos y da razones para hacerlo.', [
      ['adm', 'Forrar los cuadernos toma tiempo.', 'eso lo admite la oración 3, y la profesora lo pide de todos modos.'],
      ['dic', 'Un forro sale más barato que otro cuaderno.', 'es la razón de la oración 2.'],
      ['aus', 'El forro debe ser de color azul.', 'el mensaje no dice de qué color.'],
    ]),
    Q(T('Árboles en la avenida', ['mural', 'Mural de la junta vecinal de Salcedo', 'la junta vecinal', 'los vecinos'], [
      'La avenida Costanera no tiene sombra.', 'Los árboles dan sombra y frenan el viento.', 'El vivero municipal regala los plantones.', 'Plantemos árboles en la avenida este sábado.',
    ]), 'ip', 'Plantar árboles ahí no sirve de nada.', 'el aviso entero convoca a plantarlos y dice para qué sirven.', [
      ['dic', 'Los árboles protegen del viento.', 'es una razón de la oración 2.'],
      ['det', 'Los plantones los vende el vivero municipal.', 'choca con la oración 3, que dice que los regala; la convocatoria sigue en pie.'],
      ['aus', 'Regar los plantones será un trabajo pesado.', 'el aviso no habla del riego.'],
    ]),
    Q(T('Tareas en grupo', ['mural', 'Periódico mural de 3.º C', 'Lucero, de 3.º C', 'sus compañeros'], [
      'En una tarea en grupo, cada uno explica lo que sabe.', 'Quien explica aprende dos veces.', 'A veces uno trabaja más que otro, es verdad.', 'Con todo, se aprende más en grupo que a solas.',
    ]), 'ip', 'Estudiando a solas se aprende más que en grupo.', 'el texto sostiene justo lo contrario: se aprende más en grupo.', [
      ['adm', 'En los grupos no todos se esfuerzan igual.', 'eso lo admite la oración 3, y el texto defiende el grupo de todos modos.'],
      ['dic', 'Explicar a otros es una forma de aprender.', 'es la razón de la oración 2.'],
      ['aus', 'Los grupos de 3.º C son de cuatro alumnos.', 'el texto no dice de cuántos son.'],
    ]),
    Q(T('Chompas para el frío', ['mensaje', 'Grupo de padres de 2.º B', 'la tutora', ''], [
      'En junio, las mañanas de Juliaca bajan de cero grados.', 'Varios niños llegan solo con camisa.', 'Por favor, envíenlos con chompa y casaca.',
    ]), 'ip', 'En junio basta con ropa ligera.', 'el mensaje entero pide abrigarlos por el frío.', [
      ['dic', 'Hay niños que llegan sin abrigo.', 'es lo que cuenta la oración 2.'],
      ['aus', 'En junio, una chompa y una casaca cuestan caro.', 'el mensaje no habla de precios.'],
      ['nen', 'No es bueno mandar a los niños solo con camisa.', 'es lo que el mensaje sostiene, con otras palabras.'],
    ]),
    Q(T('Biblioteca por la tarde', ['mural', 'Mural de la biblioteca del colegio', 'la bibliotecaria', 'los profesores'], [
      'La biblioteca abre solo en las mañanas.', 'Los alumnos de la tarde nunca la encuentran abierta.', 'Con dos tardes por semana, todos podrían usarla.', 'Pido abrir la biblioteca martes y jueves por la tarde.',
    ]), 'ip', 'El horario actual de la biblioteca alcanza para todos.', 'el texto entero dice que no alcanza: por eso pide abrirla dos tardes.', [
      ['dic', 'Hoy, la biblioteca atiende solo de mañana.', 'es lo que dice la oración 1: el problema del que parte el pedido.'],
      ['det', 'El pedido es abrir los lunes y los viernes por la tarde.', 'choca con los días de la oración 4, martes y jueves; el pedido de abrir por la tarde sigue.'],
      ['aus', 'La biblioteca tiene dos mil libros.', 'el texto no dice cuántos libros hay.'],
    ]),
  ];

  const L1_4 = [
    [Q(T('Lavarse las manos', ['cartel', 'Baño del colegio', 'la posta', 'los alumnos'], [
      'Las manos llevan microbios a la boca.', 'El jabón los arrastra.', 'Lávate las manos antes de comer.',
    ]), 'ip', 'Lavarse las manos antes de comer es innecesario.', 'el cartel entero pide lavárselas y dice por qué: niega justo eso.', []), 'c'],
    [Q(T('Teatro en el colegio', ['mural', 'Periódico mural del colegio', 'el taller de teatro', 'los alumnos'], [
      'El taller de teatro empezó en mayo.', 'Quien actúa pierde el miedo a hablar en público.', 'Anímate a venir al taller.',
    ]), 'ip', 'Ir al taller de teatro no sirve para nada.', 'el texto entero invita al taller y dice para qué sirve.', [
      ['det', 'El taller de teatro empezó en marzo.', 'choca con la oración 1, que da la fecha; la invitación sigue en pie.'],
    ]), 'det'],
    [Q(T('Caminar al colegio', ['mural', 'Periódico mural de 5.º B', 'Joel, de 5.º B', 'sus compañeros'], [
      'Caminar al colegio toma más tiempo que ir en combi, es cierto.', 'Pero uno llega despejado y no gasta pasaje.', 'Vale la pena ir a pie.',
    ]), 'ip', 'Ir a pie al colegio es una mala idea.', 'el texto entero sostiene que vale la pena.', [
      ['adm', 'Caminar al colegio toma más tiempo que la combi.', 'eso lo admite la oración 1, y el texto recomienda caminar de todos modos.'],
    ]), 'adm'],
    [Q(T('Apagar la luz', ['cartel', 'Sala de profesores', 'la Dirección', 'los profesores'], [
      'El recibo de luz del colegio subió este mes.', 'Muchas aulas quedan con la luz prendida en el recreo.', 'Apaguemos la luz al salir del aula.',
    ]), 'ip', 'Da igual dejar la luz prendida al salir.', 'el cartel entero pide apagarla y dice por qué importa.', []), 'c'],
    [Q(T('Mochilas livianas', ['mensaje', 'Grupo de padres de 3.º A', 'el tutor', ''], [
      'Una mochila muy pesada daña la espalda.', 'Varios alumnos cargan cuadernos que no usan ese día.', 'Revisen el horario y envíen solo lo necesario.',
    ]), 'ip', 'Conviene mandar todos los cuadernos todos los días.', 'el mensaje entero pide lo contrario: enviar solo lo necesario.', [
      ['aus', 'Las mochilas con ruedas son más caras.', 'el mensaje no habla de precios ni de ruedas: no la respalda ni choca con ella.'],
    ]), 'aus'],
  ];
  const L2_4 = [
    Q(T('Huerto en casa', ['folleto', 'Agencia agraria de Juli', 'la agencia agraria', 'las familias'], [
      'Un huerto pequeño cabe en cualquier patio.', 'Da verduras frescas sin gastar en el mercado.', 'Anímese a sembrar el suyo.',
    ]), 'ip', 'Un huerto en casa no sirve.', 'el folleto entero anima a sembrar uno y dice qué se gana.', [
      ['dic', 'Con un huerto se ahorra en verduras.', 'es la razón de la oración 2.'],
      ['aus', 'Las semillas del mercado salen caras.', 'el folleto no habla de semillas.'],
    ]),
    Q(T('Silencio en la sala', ['puerta', 'Puerta de la biblioteca de Juliaca', 'la bibliotecaria', 'los lectores'], [
      'Aquí vienen muchos a estudiar para sus exámenes.', 'El ruido corta la concentración.', 'Sabemos que conversar bajito parece poca cosa.', 'Aun así, pedimos guardar silencio en la sala.',
    ]), 'ip', 'En la sala se puede conversar.', 'el aviso entero pide guardar silencio.', [
      ['adm', 'Conversar bajito parece poca cosa.', 'eso lo admite la oración 3, y el aviso pide silencio de todos modos.'],
      ['nen', 'El ruido no deja concentrarse.', 'es la razón de la oración 2.'],
    ]),
    Q(T('Reforestar el cerro', ['mural', 'Mural de la comunidad de Pomata', 'la directiva', 'los comuneros'], [
      'El cerro perdió sus queñuas en los últimos años.', 'Sin árboles, la lluvia se lleva la tierra.', 'La faena de plantación es el domingo 15.', 'Necesitamos que todos vengan a plantar.',
    ]), 'ip', 'El cerro está bien así, sin árboles nuevos.', 'el aviso entero convoca a plantar y explica por qué hace falta.', [
      ['det', 'El cerro nunca tuvo queñuas.', 'choca con la oración 1, que dice que las perdió; la convocatoria sigue en pie.'],
      ['dic', 'Los árboles cuidan la tierra de la lluvia.', 'es la razón de la oración 2, con otras palabras.'],
    ]),
    Q(T('Desayuno antes de clases', ['mensaje', 'Grupo de padres de 4.º C', 'la tutora', ''], [
      'El cerebro necesita energía para atender.', 'Quien no desayuna se duerme en la segunda hora.', 'Que ningún niño venga sin desayunar.',
    ]), 'ip', 'El desayuno importa poco.', 'el mensaje entero sostiene que sin desayuno no se atiende.', [
      ['nen', 'Sin desayuno, no se rinde igual en clase.', 'es lo que el mensaje sostiene.'],
      ['aus', 'Los desayunos del kiosco no alimentan bien.', 'el mensaje no habla del kiosco.'],
    ]),
    Q(T('Ajedrez en el recreo', ['mural', 'Periódico mural del colegio', 'el club de ajedrez', 'los alumnos'], [
      'El ajedrez enseña a pensar antes de actuar.', 'Una partida rápida cabe en un recreo.', 'El club tiene diez tableros.', 'Ven a jugar: te va a servir.',
    ]), 'ip', 'Jugar ajedrez en el recreo es tiempo perdido.', 'el texto entero invita a jugar y dice para qué sirve.', [
      ['det', 'En el club hay apenas cuatro tableros.', 'choca con la oración 3, que dice diez; la invitación sigue en pie.'],
      ['dic', 'El ajedrez acostumbra a pensar la jugada.', 'es la razón de la oración 1.'],
    ]),
  ];
  const L3_4 = [
    Q(T('Vender en la feria', ['mural', 'Mural de las artesanas de Capachica', 'la presidenta', 'las socias'], [
      'En la feria de Puno, nuestros tejidos se pagan mejor que aquí.', 'El viaje cuesta, es cierto.', 'Pero entre varias, el pasaje sale a cuenta.', 'Propongo que vayamos juntas a vender cada mes.',
    ]), 'ip', 'Conviene vender solo en Capachica.', 'el texto entero propone ir a vender a Puno y dice por qué conviene.', [
      ['adm', 'Viajar a Puno tiene un costo.', 'eso lo admite la oración 2, y la propuesta sigue.'],
      ['dic', 'En Puno se paga más por los tejidos.', 'es la razón de la oración 1.'],
      ['aus', 'La feria de Puno es los sábados.', 'el texto no dice qué día es la feria.'],
      ['lej', 'Si viajan varias, el pasaje pesa menos.', 'es lo que dice la oración 3, con otras palabras.'],
    ]),
    Q(T('Chalecos en la lancha', ['cartel', 'Muelle de Chucuito', 'la capitanía', 'los pasajeros'], [
      'El lago puede levantar olas en pocos minutos.', 'Con chaleco, una persona flota aunque no sepa nadar.', 'Cada lancha lleva chalecos de tres tallas.', 'Póngase el chaleco antes de zarpar.',
    ]), 'ip', 'En la lancha, el chaleco está de más.', 'el cartel entero pide ponérselo y explica por qué hace falta.', [
      ['det', 'Las lanchas llevan chalecos de una sola talla.', 'choca con la oración 3, que dice tres tallas; el pedido sigue en pie.'],
      ['dic', 'El chaleco mantiene a flote a quien no nada.', 'es la razón de la oración 2.'],
      ['aus', 'Los chalecos de las lanchas son incómodos.', 'el cartel no dice cómo son los chalecos.'],
      ['nen', 'El lago no siempre está tranquilo.', 'la oración 1 dice que puede levantar olas.'],
    ]),
    Q(T('Periódico mural', ['mural', 'Mural del municipio escolar', 'el municipio escolar', 'los alumnos'], [
      'Nuestro periódico mural se cambia una vez al año.', 'Las noticias viejas ya no las lee nadie.', 'Cada salón podría encargarse un mes.', 'Proponemos renovar el mural todos los meses.',
    ]), 'ip', 'El periódico mural está bien como está.', 'el texto entero pide cambiarlo: renovarlo todos los meses.', [
      ['dic', 'Hoy, el mural se renueva una sola vez por año.', 'es lo que dice la oración 1: el problema del que parte la propuesta.'],
      ['nen', 'Nadie lee las noticias pasadas.', 'es lo que dice la oración 2.'],
      ['aus', 'El periódico mural está junto a la Dirección.', 'el texto no dice dónde está.'],
      ['lej', 'Con la propuesta, el mural cambiaría doce veces al año.', 'renovarlo todos los meses son doce veces: la oración 4 la obliga.'],
    ]),
    Q(T('Faena del canal', ['mural', 'Mural del comité de regantes de Taraco', 'el comité de regantes', 'los usuarios'], [
      'El canal principal está lleno de barro.', 'Si no se limpia, el agua no llegará a las chacras de abajo.', 'La última limpieza fue hace dos años.', 'Todos los usuarios deben venir a la faena del sábado.',
    ]), 'ip', 'La limpieza del canal puede esperar otro año.', 'el aviso entero dice que urge: convoca a todos para el sábado.', [
      ['det', 'La última limpieza del canal fue hace cinco años.', 'choca con la oración 3, que dice dos; la convocatoria sigue en pie.'],
      ['dic', 'El barro llenó el canal principal.', 'es lo que dice la oración 1.'],
      ['aus', 'El canal mide tres kilómetros.', 'el aviso no dice cuánto mide.'],
      ['nen', 'Sin limpieza, las chacras de abajo no tendrán agua.', 'es la razón de la oración 2.'],
    ]),
    Q(T('Taller de quechua', ['mural', 'Periódico mural de 5.º C', 'Yeni, de 5.º C', 'la Dirección'], [
      'Muchos abuelos de nuestros compañeros hablan quechua.', 'Algunos dicen que el inglés sirve más.', 'Pero aprender una lengua no quita lugar a la otra.', 'El colegio debería ofrecer un taller de quechua.',
    ]), 'ip', 'Un taller de quechua en el colegio estaría de más.', 'el texto entero pide ese taller y responde a quienes dudan.', [
      ['adm', 'Hay quienes creen que el inglés sirve más.', 'eso lo cuenta la oración 2; el texto lo menciona para responderle.'],
      ['dic', 'Se puede aprender quechua sin dejar el inglés.', 'es la respuesta de la oración 3, con otras palabras.'],
      ['aus', 'El taller de quechua sería los sábados.', 'el texto no dice qué día sería.'],
      ['lej', 'Varios compañeros tienen abuelos que hablan quechua.', 'es lo que dice la oración 1.'],
    ]),
  ];

  // «En el mundo» de la idea 4. Verificado (10 dic, búsqueda web; Darwin Online): el capítulo VI de la primera edición
  // de «On the Origin of Species» (1859) se titula «Difficulties on Theory» y trae la sección «Organs of extreme
  // perfection and complication», sobre el ojo. La frase exacta en que admite la dificultad no se pudo cotejar desde la
  // sesión: se cuenta sin citarla.
  const MUNDO_4 = {
    hecho: 'Darwin escribió un capítulo con las dificultades de su teoría',
    parrafos: [
      'En 1859, Charles Darwin publicó «El origen de las especies». Su capítulo VI trata de las dificultades de la teoría: ahí él mismo reúne las objeciones más fuertes, como la del ojo, un órgano tan fino que cuesta creer que se formó poco a poco.',
      'Darwin admite esa dificultad y enseguida la responde con sus razones y sus ejemplos. Quien cita solo la parte en que la admite le hace decir al libro lo contrario de lo que el libro entero sostiene.',
    ],
    pregunta: {
      texto: 'Alguien afirma: «En su libro, Darwin reconoce que el ojo es difícil de explicar». ¿Es incompatible con la idea principal del libro?',
      opciones: [
        { id: 'c', texto: 'No: el libro lo admite y, aun así, defiende su teoría', correcta: true },
        { id: 'e1', texto: 'Sí: va en contra de lo que el libro defiende', error: 'RV53', siFuera: 'Es cierto que suena contrario a la teoría, pero el libro mismo lo admite para responderlo: no niega lo que el libro entero sostiene.' },
        { id: 'e2', texto: 'Sí: esa parte resume lo que el libro piensa del ojo', error: 'RV1', siFuera: 'Es cierto que esa parte está en el libro, pero es un paso del capítulo, no su conclusión: Darwin la escribe para responderla.' },
      ],
      porque: 'Admitir una dificultad no es abandonar la idea. El libro la menciona para responderla: la afirmación es compatible con el libro y no choca con su idea principal.',
    },
    fuente: 'Charles Darwin, «On the Origin of Species» (1859), capítulo VI, «Difficulties on Theory» (Darwin Online).',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'A', 'C', 'B', 'C'], ['D', 'E', 'A', 'B', 'C'], 10, RES_4, AHORA_4);
  const ideaPrincipal = {
    id: 'idea-principal',
    titulo: 'Chocar con la idea principal',
    pregunta: '¿Es lo mismo chocar con un dato que chocar con lo que el texto sostiene?',
    temas: ['Incompatibilidad con la idea principal'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La nota del biohuerto', texto: 'Los alumnos de 5.º B escribieron esta nota en el periódico mural, para todo el colegio. Trae una fecha, dos razones y, al final, lo que piden.',
          pieza: 'rv-soporte', dibujo: JUEGO_4.dibujo({ c: 'C' }) },
        { titulo: 'En el examen', texto: 'En la admisión aparece seguido esta pregunta: «¿Qué afirmación es incompatible con la idea principal del texto?». No pide cualquier choque: pide el choque con lo que el texto sostiene de principio a fin.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una afirmación con el control. La nota marca las oraciones con las que choca o la que la respalda. Cuenta cuántas son y fíjate en qué dice cada una.' },
      ],
    },
    actividad: 'Probar afirmaciones contra una nota y ver si chocan con un dato o con todo.',
    aprendizaje: 'Es incompatible con la idea principal lo que niega lo que el texto entero sostiene; chocar con un detalle no alcanza.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'Este texto no escribe su idea principal en ninguna oración. ¿Qué afirmación es incompatible con ella?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'c2', 'c3'], 'o'), 'Coincide: niega lo que las tres oraciones sostienen juntas, no un dato suelto.'),
    mira: {
      haz: ['Mira qué admite la 1', 'Junta las tres en una idea', 'Compara con la afirmación'],
      datos: figTx(BICI, 's', AF_BICI),
      voz: 'Primero, qué sostiene el texto entero. Después, la afirmación.',
      pasos: [
        { estado: marcar(['s2', 's3'], 'i', { nuevo: ['s2', 's3'] }), texto: 'La 2 y la 3 dan dos razones a favor de la bicicleta: no gasta y uno llega despierto.',
          ecuacion: [cubre('2'), ' y ', cubre('3'), ': razones a favor'] },
        { estado: marcar(['s1', 's2', 's3'], 'i', { nuevo: ['s1'] }), texto: 'La 1 admite algo en contra: pedalear cansa. Pero después viene un «pero»: lo admite y, aun así, defiende la bicicleta.',
          ecuacion: [cubre('1'), ': lo admite, y sigue'] },
        { estado: marcar(['s1', 's2', 's3'], 'f'), texto: 'Juntas sostienen una idea que ninguna escribe: conviene ir al colegio en bicicleta, aunque canse. Esa es la idea principal.',
          ecuacion: [justo('idea principal'), ': conviene la bicicleta'] },
        { estado: { marcas: { s1: 'o', s2: 'o', s3: 'o', frase: 'o' }, fondo: true }, texto: 'La afirmación dice que trae más problemas que ventajas: niega esa idea entera. En cambio, «pedalear cansa» no choca: el texto mismo lo admite.',
          ecuacion: [prop('la afirmación'), ' choca con la ', justo('idea principal')] },
      ],
    },
    regla: {
      texto: 'Una afirmación es incompatible con la idea principal cuando niega lo que el texto entero sostiene. Chocar con un detalle (una fecha, una cifra, un lugar) no alcanza, y repetir algo que el texto admite, tampoco. Primero se dice en una línea qué sostiene el texto; después se compara.',
      ecuacion: [prop('la afirmación'), ' choca con la ', justo('idea principal')],
      voz: 'Di en una línea qué sostiene el texto.',
      condicion: 'niega lo que el texto entero sostiene; si solo choca con un detalle, o repite algo que el texto admite, no es incompatible con la idea principal.',
      dibujo: fig(figTx(BICI, 's', AF_BICI), { marcas: { s1: 'o', s2: 'o', s3: 'o', frase: 'o' }, fondo: true }),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // «compatible» e «incompatible» van con local: true: Eliminación de oraciones los define para dos ideas (pueden o no
  // ser ciertas a la vez); aquí son de una afirmación frente a un texto, en el sentido del examen. Los ejemplos no
  // traen la respuesta de ninguna predicción (ni el refrigerio, ni Colibrí, ni «no todos», ni la bicicleta).
  const G_1 = [
    { termino: 'afirmación', def: 'Oración que dice que algo es de cierta manera; puede ser verdadera o falsa.',
      simple: 'Una frase que asegura algo.',
      ejemplos: ['«La tienda abre a las 8» es una afirmación.', 'Una pregunta no es una afirmación: no asegura nada.', 'En el examen, cada alternativa suele ser una afirmación.'],
      formas: ['afirmación', 'afirmaciones'], ver: ['compatible'] },
    { termino: 'compatible', def: 'Dicho de una afirmación frente a un texto: que el texto la respalda, porque la dice o la obliga.',
      simple: 'Que va de acuerdo con lo que dice el texto.',
      ejemplos: ['Si el cartel dice «abre a las 8», «a las 9 ya está abierto» es compatible.', 'Una afirmación compatible puede usar otras palabras que el texto.', 'En el examen: «¿Qué afirmación es compatible con el texto?».'],
      formas: ['compatible', 'compatibles'], ver: ['incompatible', 'respaldar'], local: true },
    { termino: 'incompatible', def: 'Dicho de una afirmación frente a un texto: que choca con algo que el texto dice.',
      simple: 'Que choca con lo que dice el texto.',
      ejemplos: ['Si el cartel dice «abre a las 8», «abre a las 10» es incompatible.', 'Una afirmación incompatible puede copiar casi todo el texto y cambiar un dato.', 'En el examen: «¿Qué afirmación es incompatible con el texto?».'],
      formas: ['incompatible', 'incompatibles'], ver: ['compatible'], local: true },
    { termino: 'respaldar', def: 'Dicho de un texto: dar apoyo a una afirmación, porque la dice o porque sus oraciones la obligan.',
      simple: 'Darle apoyo a lo que alguien afirma.',
      ejemplos: ['«Cuesta dos soles» respalda «cuesta menos de cinco».', 'Un texto respalda con una oración o con varias.', 'Para saber si un texto respalda algo, se señala la oración.'],
      formas: ['respaldar', 'respalda', 'respaldan', 'respaldada', 'respaldadas', 'respaldo'], ver: ['compatible'] },
  ];
  const G_2 = [
    { termino: 'cadena', def: 'Serie de oraciones que se enganchan: lo que una dice sirve de punto de partida a la siguiente.',
      simple: 'Varias oraciones que, juntas, llevan a algo.',
      ejemplos: ['«Los de 5.º salen a las 2» y «Ana está en 5.º» forman una cadena.', 'Una cadena puede tener dos oraciones o más.', 'En una cadena, las oraciones no siempre están seguidas en el texto.'],
      formas: ['cadena', 'cadenas'], ver: ['eslabón'] },
    { termino: 'eslabón', def: 'Cada una de las oraciones de una cadena; si falta una, la cadena no llega a su conclusión.',
      simple: 'Cada paso de una cadena de oraciones.',
      ejemplos: ['En «los de 5.º salen a las 2» y «Ana está en 5.º», cada oración es un eslabón.', 'Si el texto no dice en qué grado está Ana, falta un eslabón.', 'Un eslabón que falta no se inventa.'],
      formas: ['eslabón', 'eslabones'], ver: ['cadena'] },
  ];
  const G_3 = [
    { termino: 'cuantificador', def: 'Palabra que dice a cuántos casos de un grupo llega lo dicho: todos, algunos, ninguno.',
      simple: 'Una palabra que dice cuántos.',
      ejemplos: ['En «ningún pozo tiene agua», el cuantificador es «ningún».', '«Todos», «varios» y «pocos» son cuantificadores.', 'Cambiar el cuantificador cambia lo que la frase asegura.'],
      formas: ['cuantificador', 'cuantificadores'], ver: ['al menos uno', 'alcance'] },
    { termino: 'al menos uno', def: 'Indica un caso o más: asegura que existe uno, sin descartar que sean todos.',
      simple: 'Uno o más; quizá todos.',
      ejemplos: ['Si al menos un bus sale hoy, quizá salgan todos.', '«Algunos» asegura lo mismo: que hay al menos uno.', 'Con un solo caso ya es cierto que hay al menos uno.'],
      formas: ['al menos uno', 'al menos una', 'al menos un'], ver: ['cuantificador'] },
  ];
  const G_4 = [
    { termino: 'detalle', def: 'Dato de un texto (una fecha, un lugar, una cifra) que no cambia lo que el texto sostiene.',
      simple: 'Un dato menor del texto.',
      ejemplos: ['En una invitación a una faena, la hora es un detalle.', 'Un detalle puede estar mal y la idea del texto seguir igual.', 'El color de un afiche es un detalle; lo que pide, no.'],
      formas: ['detalle', 'detalles'], ver: ['sostener'] },
    { termino: 'sostener', def: 'Dicho de un texto: defender una idea de principio a fin, con sus razones.',
      simple: 'Lo que el texto defiende de principio a fin.',
      ejemplos: ['Un aviso de limpieza sostiene que hay que cuidar el parque.', 'Lo que un texto sostiene a veces no está escrito en una sola oración.', 'Las razones ayudan a ver qué sostiene un texto.'],
      formas: ['sostener', 'sostiene', 'sostienen'], ver: ['detalle', 'admitir'] },
    { termino: 'admitir', def: 'Dicho de un texto: reconocer algo que va en su contra, sin dejar de defender su idea.',
      simple: 'Reconocer algo en contra y seguir con la idea.',
      ejemplos: ['«Es cierto que llueve, pero igual iremos» admite la lluvia.', 'Lo que un texto admite suele ir antes de un «pero».', 'Admitir un problema no es cambiar de opinión.'],
      formas: ['admitir', 'admite', 'admiten'], ver: ['sostener'] },
  ];

  const HISTORIA = {
    texto: 'Hace más de dos mil trescientos años, Aristóteles estudió en su tratado «Sobre la interpretación» cuándo dos frases chocan y cuándo solo lo parecen. Sus cuatro tipos de frase (todos, ninguno, alguno sí, alguno no) se ordenaron después en un «cuadro de oposición» que se enseñó durante siglos.',
    pregunta: 'Para negar «todas las tiendas abren hoy», ¿hace falta decir «ninguna abre»?',
    fuente: { titulo: 'Stanford Encyclopedia of Philosophy, «The Traditional Square of Opposition»', url: 'https://plato.stanford.edu/entries/square/' },
  };
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaCasillas = Object.assign({ id: 'casillas', titulo: 'La sala de cómputo', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Busca la afirmación que dice lo mismo que la oración 2 con otras palabras.', logrado: val => val.c === 'A', bien: 'La A: sesenta minutos son una hora.' },
      { texto: 'Busca la afirmación compatible que trae un «no».', logrado: val => val.c === 'C', bien: 'La C: sin carné no se entra; es lo que pide la oración 3.' },
      { texto: 'Guarda las dos afirmaciones que chocan con el aviso.', logrado: (val, g) => guarda(val, g, x => x.c === 'B') && guarda(val, g, x => x.c === 'D'),
        bien: 'La B cambia un día; la D, lo que dura un turno.' },
    ] });
  const mesaEslabones = Object.assign({ id: 'eslabones', titulo: 'El informe de la feria', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Elige la afirmación B y busca las dos oraciones que la respaldan juntas.', logrado: val => val.a === 'B' && val.p === '12', bien: 'La 1 y la 2: ninguna la escribe, pero juntas la obligan.' },
      { texto: 'Busca la afirmación que ningún par de oraciones decide.', logrado: val => val.a === 'C', bien: 'La C: el informe no dice qué proyecto ganó.' },
      { texto: 'Con la A, guarda un par que choca y otro que no la decide.',
        logrado: (val, g) => guarda(val, g, x => x.a === 'A' && x.p === '12') && guarda(val, g, x => x.a === 'A' && x.p !== '12'),
        bien: 'Con la 1 y la 2 choca; si falta una, no se decide.' },
    ] });
  const mesaAlcance = Object.assign({ id: 'cuantificadores', titulo: 'El folleto de talleres', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Busca una combinación en que el folleto no decide la afirmación.', logrado: val => casillaAlc(val.t, val.a) === 'nodecide', bien: 'Con «al menos uno» no se sabe si son todos.' },
      { texto: 'Deja el folleto en «Ningún taller…» y busca la afirmación compatible que no dice «ningún».', logrado: val => val.t === 'ninguno' && val.a === 'algunoNo',
        bien: 'Si ninguno pide materiales, al menos uno no los pide.' },
      { texto: 'Guarda dos afirmaciones que chocan con «Todos los talleres…».',
        logrado: (val, g) => guarda(val, g, x => x.t === 'todos' && x.a === 'algunoNo') && guarda(val, g, x => x.t === 'todos' && x.a === 'ninguno'),
        bien: 'Con que uno no pida, ya no son todos; y «ninguno» choca aún más.' },
    ] });
  const mesaPrincipal = Object.assign({ id: 'idea-principal', titulo: 'La nota del biohuerto', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Busca la afirmación que choca solo con una fecha.', logrado: val => val.c === 'A', bien: 'La A: cambia marzo por agosto, y nada más.' },
      { texto: 'Busca la afirmación que el texto no decide.', logrado: val => val.c === 'D', bien: 'La D: la nota no habla de papas.' },
      { texto: 'Guarda la que choca con un detalle y la que choca con la idea principal.', logrado: (val, g) => guarda(val, g, x => x.c === 'A') && guarda(val, g, x => x.c === 'B'),
        bien: 'La A choca con una oración; la B, con lo que todas sostienen.' },
    ] });
  return {
    unidad: 'razonamiento-verbal.compatibilidad',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/compatibilidad.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas.
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4],
    laboratorio: [mesaCasillas, mesaEslabones, mesaAlcance, mesaPrincipal],
    laboratorioIdeas: { casillas: ['cuatro-casillas'], eslabones: ['choque-implicito'], cuantificadores: ['alcance'], 'idea-principal': ['idea-principal'] },
    ideas: [casillas, choque, alcance, ideaPrincipal],
  };
});
