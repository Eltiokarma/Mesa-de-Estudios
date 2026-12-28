/*
 * Teoría de «Lectura en inglés» (razonamiento-verbal.lectura-en-ingles). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Se rehace por el contrato «se entiende sin profesor» (etapa 19, docs/plan-calidad.md §7), con
 * docs/etapa19/propuesta-verbal-ingles.md como guion (Gerson delegó el criterio y revisa después):
 *   1. palabras-que-enganan  «La palabra en su oración»        rehecha (conserva su id)
 *   2. palabras-pequenas     «Las palabras pequeñas»           nueva
 *   3. main-idea             «Main idea, title y purpose»      rehecha (conserva su id)
 *   4. stated-or-not         «True, false o not stated»        rehecha (conserva su id)
 *   5. infer                 «Lo que el texto sugiere»         nueva
 * Pide «Tema e idea principal», «Sentido contextual» e «Inferencias» (usa «idea principal», «contexto» e «inferencia»
 * sin volver a explicarlos). No usa como términos «compatible», «incompatible» ni «extrapolar».
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios en inglés (regla 5), cortos, de nivel A2–B1: avisos, mensajes y páginas de cuaderno ficticios, con
 * temas del colegio, el mercado, la combi y la familia en Juliaca y Puno. Ninguno afirma un dato del mundo como hecho.
 * Las preguntas de las ideas 1 y 2 van en español con alternativas en español (la trampa del falso amigo solo existe
 * frente al español); las de las ideas 3 a 5, en inglés, como en San Marcos. Las explicaciones, en español.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: leer un texto breve en inglés sin caer en falsos amigos ni en las palabras pequeñas que cambian el
 *   sentido; decir su main idea, su título y su propósito; decidir si una afirmación es true, false o not stated, y qué
 *   se infiere sin decir de más.
 *   Persona y condiciones: postulante de 5.º o preuniversitario con inglés básico, celular de gama baja, sin audio.
 *   Resultado observable: elige una palabra y una lectura y ve si encaja en su oración; arma una oración con un
 *   cuantificador y ve cuántos dice; prueba una propuesta y ve cuántas oraciones cubre; marca la oración que decide un
 *   statement; elige una conclusión y ve si sale del texto o va más lejos.
 *   Orden de atención: 1.º el texto en su soporte · 2.º la palabra o la oración marcada · 3.º la lectura.
 *   Estados: la evidencia (turquesa) · lo que engaña, choca o va más lejos (naranja) · la respuesta (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia, i (turquesa); lo que engaña, choca
 * o va más lejos, o (naranja); el sentido que encaja, la propuesta o la conclusión aceptada, f (violeta). Sin verde ni
 * carmín (la versión anterior los usaba). Lo comprueba lectura-en-ingles.test.js.
 * Códigos (contenido/razonamiento-verbal/codigos.json): RV54, RV18, RV19, RVS7, RVS3, RVS6, RV10, RV11, RV55, RV5, RV1,
 * RV2, RV3, RV4, RV13, RV66, RV9, RV36, RV34, RV8, RV7 y RVA1. Ninguno nuevo.
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, y cada trampa es de una familia de error (FAM) con
 * su código. El código comprueba lo que se puede comprobar sin leer: que dos trampas de una pregunta no comparten
 * familia, que una trampa de alcance trae una palabra absoluta que el texto no tiene, los topes y que la palabra por la
 * que se pregunta está en el texto. La clave de cada pregunta se revisó aparte, en la prueba de la unidad, con un juez
 * escrito leyendo los textos (no usa estas funciones).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Textos discontinuos) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita: la descartada en naranja y la correcta en violeta. El U+2060 (invisible)
  // evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`lectura-en-ingles: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const min1 = s => s.replace(/^./, c => c.toLowerCase());
  const palabras = s => Kit.palabras(s);
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (ids, c, extra) => Object.assign({ marcas: Object.fromEntries(ids.map(i => [i, c])), fondo: true }, extra || {});

  // ---------- Los textos: un papel en su soporte, con sus oraciones en inglés ----------
  // D(nombre, [soporte, lugar, de, para], [oraciones]). En una oración, «[w:palabra]» es la palabra por la que se
  // pregunta (va en negrita) y «[p:…]» la pista que la decide (rv-soporte, trozos de la etapa 7). En el chat (mensaje)
  // el nombre no se muestra: el lugar es el nombre del grupo y `de` quien escribe.
  const SOPORTES = ['mural', 'puerta', 'cartel', 'folleto', 'cuaderno', 'mensaje'];
  const plana = t => t.replace(/\[[wp]:([^\]]+)\]/g, '$1');
  function D(nombre, meta, o) {
    const [soporte, lugar, de, para] = meta;
    if (!SOPORTES.includes(soporte)) falla(`«${nombre}»: soporte ${soporte}`);
    if (!Array.isArray(o) || !o.length) falla(`«${nombre}»: sin oraciones`);
    o.forEach(t => { if ((t.match(/\[w:/g) || []).length > 1) falla(`«${nombre}»: dos palabras en negrita en «${t}»`); });
    return { nombre, soporte, lugar, de, para, crudas: o, o: o.map(plana) };
  }
  const todoDoc = d => [d.nombre, ...d.o].join(' ');
  // Una oración en trozos: la palabra (id `${id}w`, en negrita) y la pista (id `${id}p`).
  function oracion(id, cruda) {
    if (!/\[[wp]:/.test(cruda)) return { id, t: cruda };
    const frags = []; let k = 0;
    for (const m of cruda.split(/(\[[wp]:[^\]]+\])/)) {
      const e = m.match(/^\[([wp]):([^\]]+)\]$/);
      if (e) frags.push(Object.assign({ id: `${id}${e[1]}`, t: e[2] }, e[1] === 'w' ? { negrita: true } : {}));
      else if (m.trim()) frags.push({ id: `${id}t${k++}`, t: m.trim() });
    }
    return { id, t: plana(cruda), frags };
  }
  // Ids de la palabra y de la pista de un texto (para marcarlas).
  const idsDe = (doc, pre, x) => doc.crudas.flatMap((t, k) => (t.includes(`[${x}:`) ? [`${pre}${k + 1}${x}`] : []));
  const hojaDe = (doc, pre, extra) => Object.assign({ id: `${pre}k`, oraciones: doc.crudas.map((t, k) => oracion(`${pre}${k + 1}`, t)) }, extra || {});
  // El texto en su soporte. Un chat no lleva título ni «Para»: el nombre del chat ya dice con quién se habla.
  function figDoc(doc, pre = 's', frase) {
    const chat = doc.soporte === 'mensaje';
    const h = hojaDe(doc, pre, Object.assign({}, chat ? {} : { titulo: doc.nombre }, doc.de ? { de: doc.de } : {}, doc.para && !chat ? { para: doc.para } : {}));
    return Object.assign({ soporte: doc.soporte, lugar: doc.lugar, hojas: [h] }, frase ? { frase } : {});
  }
  // La hoja del simulacro: el texto (su lugar y su firma arriba) y las alternativas al pie.
  function simDoc(numero, doc, alts, pregunta) {
    const h = hojaDe(doc, 'h', Object.assign({ titulo: `${doc.lugar} · ${doc.nombre}` }, doc.de ? { de: doc.de } : {}, doc.para ? { para: doc.para } : {}));
    return { soporte: 'simulacro', numero, hojas: [h], pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }
  // Dónde está el texto, para la pregunta de las ideas 1 y 2.
  const DONDE = { mural: 'este aviso', puerta: 'este aviso', cartel: 'este cartel', folleto: 'este folleto', cuaderno: 'esta página', mensaje: 'este mensaje' };

  // ---------- Las trampas: familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí; vale para toda pregunta de la familia).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    // Idea 1: la palabra en su oración.
    fa: { cod: 'RV54', abre: 'Bien que te fijaste en el parecido con el español', trampa: 'se parece a la palabra inglesa; pero en inglés significa otra cosa.' },
    frec: { cod: 'RV18', abre: 'Es cierto que la palabra suele significar eso', trampa: 'es el sentido más común de la palabra; pero no encaja en esta oración.' },
    cam: { cod: 'RV19', abre: 'Bien que buscaste algo del mismo tema que la oración', trampa: 'es del mismo tema que la oración; pero no es lo que dice la palabra.' },
    det: { cod: 'RVS7', abre: 'Es cierto que eso tiene que ver con lo que cuenta el texto', trampa: 'nombra algo que está en el texto o cerca de él; pero no es lo que significa la palabra.' },
    cer: { cod: 'RVS3', abre: 'Bien que buscaste un sentido parecido', trampa: 'tiene un sentido parecido; pero no es lo que dice la palabra en esta oración.' },
    sosp: { cod: 'RVS6', abre: 'Bien que desconfiaste del parecido', trampa: 'desconfía del parecido; pero esta vez la palabra sí significa lo que parece.' },
    // Idea 2: las palabras pequeñas.
    neg: { cod: 'RV10', abre: 'Bien que reconociste de qué habla la oración', trampa: 'habla de lo mismo; pero se salta la negación, o la pone donde no está.' },
    alc: { cod: 'RV11', abre: 'Bien que entendiste de qué habla el texto', trampa: 'habla de lo mismo; pero cambia cuántos o cuántas veces: pocos por todos, algunos por ninguno.' },
    tie: { cod: 'RV55', abre: 'Bien que entendiste qué pasa en la oración', trampa: 'cuenta lo mismo; pero en otro tiempo: antes por ahora, o ahora por después.' },
    eco: { cod: 'RV5', abre: 'Es cierto que esa palabra se parece a una del texto', trampa: 'repite una palabra del texto, o una que se le parece; pero dice otra cosa.' },
    // Idea 3: main idea, title y purpose.
    deta: { cod: 'RV1', abre: 'Es cierto que eso dice el texto', trampa: 'es verdad en el texto; pero es un detalle y deja fuera lo demás.' },
    gen: { cod: 'RV2', abre: 'Bien que buscaste algo que abarque todo', trampa: 'abarca tanto que serviría para muchos otros textos.' },
    pri: { cod: 'RV4', abre: 'Es cierto que así empieza el texto', trampa: 'copia el comienzo del texto; pero deja fuera lo que viene después.' },
    mit: { cod: 'RV3', abre: 'Bien que tomaste una parte importante', trampa: 'toma una parte importante; pero deja fuera otra que el texto también trae.' },
    pro: { cod: 'RV13', abre: 'Es cierto que el texto nombra eso', trampa: 'nombra algo que el texto menciona; pero el texto no se escribió para eso.' },
    agr: { cod: 'RV66', abre: 'Bien que te quedaste en el tema del texto', trampa: 'se queda en el tema; pero agrega algo que el texto no trata.' },
    // Idea 4: true, false o not stated (también usa neg, alc y eco).
    nd: { cod: 'RV36', abre: 'Es cierto que eso no choca con el texto', trampa: 'no choca con el texto; pero ninguna oración lo dice: es not stated.' },
    par: { cod: 'RV34', abre: 'Bien que comparaste con el texto', trampa: 'no repite las palabras del texto; pero dice lo mismo con otras.' },
    imp: { cod: 'RV9', abre: 'Bien que no quisiste inventar nada', trampa: 'parece prudente; pero una frase del texto sí lo decide.' },
    // Ideas 4 y 5: lo que va más lejos.
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser', trampa: 'suena posible; pero el texto no lo dice ni sale de juntar sus frases.' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso suele pasar', trampa: 'suena a algo que uno sabe de la vida; pero el texto no lo dice.' },
    con: { cod: 'RV9', abre: 'Bien que te quedaste en lo que trata el texto', trampa: 'habla de lo mismo que el texto; pero choca con una de sus frases.' },
    cau: { cod: 'RVA1', abre: 'Es cierto que suena a una buena razón', trampa: 'da una razón que suena bien; pero el texto no dice por qué pasó.' },
  };
  // Palabras que fijan el alcance: una trampa de alcance trae una que el texto no tiene.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'ningún', 'ninguno', 'ninguna', 'nadie', 'cualquier', 'único', 'única',
    'all', 'every', 'everybody', 'everyone', 'always', 'never', 'nobody', 'none', 'only', 'any', 'whole'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d']+/u).filter(Boolean));
  const absNuevas = (frase, doc) => { const p = palabrasDe(frase), t = palabrasDe(todoDoc(doc)); return ABS.filter(w => p.has(w) && !t.has(w)); };

  // Q(doc, preg, bien, porque, malas, extra): una pregunta. preg: la pregunta propia (null: la de su idea). malas =
  // [[familia, texto, por, propio]]: `por` dice, contra el texto, por qué esa lectura falla (empieza en minúscula y
  // termina en punto). `propio` (opcional) = { abre, trampa }: el comienzo del `siFuera` o la frase de «La trampa» cuando
  // el de la familia no calza con esa opción. extra = { w: la palabra en negrita (ideas 1 y 2), j: la pregunta del
  // nivel 1 cuando la de la idea no sirve }.
  const INICIO = /^([a-z«"áéíóúñ\d])/;
  function Q(doc, preg, bien, porque, malas, extra) {
    const dd = `«${doc.nombre}»`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas.map(t => t.toLowerCase())).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (preg && (palabras(preg) > 36 || !/\?$/.test(preg))) falla(`${dd}: la pregunta «${preg}»`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    for (const [fam, t, por, propio] of malas) {
      if (!FAM[fam]) falla(`${dd}: familia ${fam}`);
      if (!INICIO.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula y termina en punto`);
      if (/\bpero\b/.test(por)) falla(`${dd}: el porqué de «${t}» lleva «pero» (la familia ya abre con «…, pero»)`);
      if (palabras(`${(propio && propio.abre) || FAM[fam].abre}, pero ${por}`) > 40) falla(`${dd}: el porqué de «${t}» pasa de 40 palabras con su comienzo`);
      if (fam === 'alc' && !absNuevas(t, doc).length && !(propio && propio.sinAbs)) falla(`${dd}: «${t}» (alc) sin una palabra absoluta que el texto no tenga`);
    }
    if (!INICIO.test(porque) || !/\.$/.test(porque)) falla(`${dd}: el porqué de la buena`);
    if (palabras(porque) > 38) falla(`${dd}: el porqué de la buena pasa de 38 palabras`);
    const x = extra || {};
    if (x.w && !doc.crudas.some(t => t.includes(`[w:${x.w}]`))) falla(`${dd}: la palabra «${x.w}» no está en negrita en el texto`);
    if (x.glosa && x.w && x.glosa.includes(x.w)) falla(`${dd}: la glosa trae la palabra por la que se pregunta`);
    return { tx: doc, preg, bien, porque, w: x.w || null, j: x.j || null, etq: x.etq || null, si: x.si || null, glosa: x.glosa || null,
      malas: malas.map(([fam, t, por, propio]) => Object.assign({ f: fam, t, por, cod: FAM[fam].cod }, propio || {})) };
  }
  // Los Datos de un ejercicio: los de su idea y, si el texto trae palabras difíciles, una línea «Palabras:» con su sentido.
  const datosDe = (I, q) => (q.glosa ? [...I.datos, `Palabras: ${q.glosa}.`] : I.datos);
  const siFueraDe = m => `${m.abre || FAM[m.f].abre}, pero ${m.por}`;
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
  // Los descartes de las incorrectas, por su letra, en una o dos líneas (de a dos).
  function descartes(alts) {
    const ms = alts.filter(a => !a.bien).map(a => [mala(a.L), `: ${a.m.por}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? [' ', ...x] : x));
    return ms.length > 2 ? [junta(ms.slice(0, 2)), junta(ms.slice(2))] : [junta(ms)];
  }

  // ---------- Los ejemplos y las hojas, iguales en las cinco ideas ----------
  // I = { id, preg: la pregunta (null si cada texto trae la suya), juzga: la del nivel 1, etq: la tarjeta del nivel 1,
  // si: lo que dice la respuesta de la buena, datos: las líneas de Datos, frase(q, t): cómo se escribe la lectura que se
  // juzga en el nivel 1 }.
  const pregDe = (I, q) => q.preg || I.preg;
  const nombreDe = d => (d.soporte === 'mensaje' ? d.lugar : d.nombre);
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.bien;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: datosDe(I, q),
      enunciado: `«${nombreDe(q.tx)}»: ${q.j || I.juzga}`,
      figura: fig(figDoc(q.tx, 's', { etiqueta: q.etq || I.etq, t: I.frase ? I.frase(q, t) : t }), {}),
      solucion: [{ texto: m ? [justo('No'), `. ${may(m.por)}`] : [justo('Sí'), `. ${may(q.porque)}`] }],
      respuesta: [justo(m ? 'No' : 'Sí')],
    };
  }
  function ejemplo2(I, q, L) {
    const alts = alternativas(q, 3, L), primera = alts.find(a => !a.bien);
    return {
      nivel: 2, titulo: q.tx.nombre, datos: datosDe(I, q),
      enunciado: `«${nombreDe(q.tx)}». ${pregDe(I, q)}`,
      alternativas: alts.map(a => a.t),
      figura: fig(figDoc(q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${primera.m.trampa || FAM[primera.m.f].trampa}`] },
        ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(q.si || I.si)],
    };
  }
  function ejemplo3(I, q, L, num) {
    const alts = alternativas(q, 5, L);
    return {
      nivel: 3, titulo: q.tx.nombre, datos: datosDe(I, q),
      enunciado: `Pregunta ${num} del simulacro. ${pregDe(I, q)}`,
      alternativas: alts.map(a => a.t),
      figura: fig(simDoc(num, q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(I.si)],
    };
  }
  // «Así se resuelve»: la hoja del simulacro, paso a paso.
  function resuelveDe(I, R) {
    const q = R.q, alts = alternativas(q, 5, R.L), ds = descartes(alts), sop = simDoc(R.n, q.tx, alts.map(a => a.t), pregDe(I, q));
    const quien = q.tx.soporte === 'mensaje' ? `«${q.tx.lugar}»: lo escribe ${q.tx.de} en el chat.`
      : `«${q.tx.nombre}»: ${min1(q.tx.lugar)}. Lo escribe ${q.tx.de}${q.tx.para ? `, para ${q.tx.para}` : ''}.`;
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${pregDe(I, q)}`, datos: datosDe(I, q), dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', I.si],
      pasos: [
        { tipo: 'pide', texto: I.pide },
        { tipo: 'datos', texto: quien },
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
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${nombreDe(q.tx)}». ${pregDe(I, q)}`, datos: datosDe(I, q), dibujo: { datos: figDoc(q.tx), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(I.si)] },
    };
  }
  // Las piezas de una idea a partir de sus listas: 5 + 5 + 5 ejemplos, 4 hojas y 5 casos de «Ahora tú».
  function piezas(I, L1, L2, L3, letras2, letras3, base, RES, AHO) {
    if (L1.length !== 5 || L2.length !== 5 || L3.length !== 5 || RES.length !== 4 || AHO.length !== 5) falla(`${I.id}: listas incompletas`);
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
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figDoc(q.tx, 'c')), revelar: fig(figDoc(q.tx, 'c'), revelar), coincide };
  }
  // Pregunta de las ideas 1 y 2 sobre la palabra en negrita.
  const W = (doc, w, bien, porque, malas, extra) => Q(doc, `¿Qué quiere decir «${w}» en ${DONDE[doc.soporte]}?`, bien, porque, malas, Object.assign({ w }, extra));

  // ---------- Idea 1: la palabra en su oración (rehecha, etapa 19) ----------
  // Una palabra que se parece al español puede ser un cognado (significa lo mismo) o un falso amigo (significa otra
  // cosa); una palabra de varios sentidos toma el que encaja. Se decide probando el sentido en la oración entera.
  const I1 = {
    id: 'palabras-que-enganan', preg: null, juzga: '¿esta lectura de la palabra en negrita encaja en su oración? ¿Por qué?', etq: 'Lectura',
    frase: (q, t) => `${q.w} = ${min1(t)}`,
    si: 'el sentido que encaja en la oración', vozAhora: 'Prueba cada sentido en la oración entera.',
    pide: 'Piden el sentido de la palabra en negrita: el que encaja con el resto de su oración, no el que más se le parece.',
    reglaCorta: 'El parecido con el español es una pista, no una prueba. Pruebo cada sentido en la oración entera y me quedo con el que encaja.',
    datos: ['Cognado: palabra inglesa que se parece a una española y significa lo mismo.', 'Falso amigo: palabra inglesa que se parece a una española y significa otra cosa.', 'Una palabra de varios sentidos toma el que encaja con las palabras de su oración.'],
  };

  // El juego: el aviso del club de inglés, con cuatro palabras que se parecen al español.
  const CLUB = D('English Club', ['mural', 'Mural del colegio, en Juliaca', 'el club de inglés', 'los alumnos'], [
    'Our club meets in the school [w:library] every Friday.',
    '[w:Actually], this week we meet on Thursday, not on Friday.',
    'Bring a [w:dictionary] and a pencil.',
    'It is [w:important] to arrive on time.',
  ]);
  // Cada palabra: cómo se lee con la palabra española parecida y con otro sentido, y si encaja (lo dice la lectura).
  const PAL1 = {
    1: { w: 'library', par: 'librería', otra: 'biblioteca', parBien: false,
      dice: { par: 'no encaja: un colegio no tiene tienda de libros', otra: 'encaja: el club se reúne en la del colegio' } },
    2: { w: 'Actually', par: 'actualmente', otra: 'en realidad', parBien: false,
      dice: { par: 'no encaja: la oración corrige el día', otra: 'encaja: corrige lo de «not on Friday»' } },
    3: { w: 'dictionary', par: 'diccionario', otra: 'cuaderno', parBien: true,
      dice: { par: 'encaja: aquí el parecido no engaña', otra: 'no encaja: «dictionary» es diccionario' } },
    4: { w: 'important', par: 'importante', otra: 'divertido', parBien: true,
      dice: { par: 'encaja: aquí el parecido no engaña', otra: 'no encaja: «important» es importante' } },
  };
  const encaja1 = val => (val.s === 'par') === PAL1[val.k].parBien;
  const JUEGO_1 = {
    consigna: 'El club de inglés pegó este aviso en el mural. Elige una palabra en negrita y prueba cómo la lees.',
    mision: { texto: 'Lee «Actually» con el sentido que encaja en su oración.', logrado: val => val.k === 2 && val.s === 'otra',
      bien: '«Actually» es «en realidad»: corrige lo que se creía, que la reunión era el viernes.' },
    voz: '¿Ese sentido encaja con el resto de la oración?',
    leyenda: [{ s: prop('naranja'), t: 'la palabra que pruebas' }, { s: justo('violeta'), t: 'una lectura que encaja' }],
    controles: [
      { id: 'k', etiqueta: 'Palabra', opciones: [1, 2, 3, 4].map(k => ({ valor: k, texto: PAL1[k].w })), inicio: 1 },
      { id: 's', etiqueta: 'La leo como', opciones: [{ valor: 'par', texto: 'la palabra parecida' }, { valor: 'otra', texto: 'otro sentido' }], inicio: 'par' },
    ],
    dibujo: val => {
      const p = PAL1[val.k], bien = encaja1(val);
      return { datos: figDoc(CLUB, 's', { etiqueta: 'La leo como', t: `${p.w} = ${p[val.s]}` }),
        estado: { marcas: { [`s${val.k}w`]: 'o', frase: bien ? 'f' : 'o' } } };
    },
    lectura: val => { const p = PAL1[val.k]; return [(encaja1(val) ? justo : prop)(`${p[val.s]}`), `: ${p.dice[val.s]}`]; },
    minimo: 3,
  };

  // La predicción: un falso amigo que el juego no tenía.
  const VERGUENZA = D('Mensaje de Lucía', ['mensaje', 'Chat de 5.º B', 'Lucía'], [
    'I was so [w:embarrassed] today!',
    '[p:I fell in front of the whole class, and everybody looked at me.]',
  ]);
  const P1 = W(VERGUENZA, 'embarrassed', 'Avergonzada',
    'caerse delante de todo el salón, con todos mirando, da vergüenza: «embarrassed» es avergonzada.', [
      ['fa', 'Embarazada', 'embarazada se dice «pregnant»; caerse y que todos te miren no tiene que ver con eso.'],
      ['det', 'Lastimada', 'la oración 2 no habla de dolor: cuenta que todos la miraron.'],
      ['cam', 'Contenta', 'que todos te miren después de caerte no alegra a nadie.'],
    ]);

  // «Así se resuelve» y «Ahora tú» (idea 1): textos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [W(D('Volleyball team', ['mural', 'Mural del colegio, en Lampa', 'el profesor de Educación Física', 'el equipo de vóley'], [
      'Our team won the final on Saturday.', 'This [w:success] is for all the families who came to support us.',
    ]), 'success', 'Éxito', 'el equipo ganó la final; ese triunfo es el que dedican: «success» es éxito.', [
      ['fa', 'Suceso', 'un suceso es cualquier hecho, bueno o malo; ganar la final es un triunfo.'],
      ['cam', 'Partido', 'el partido se jugó; lo que dedican es haberlo ganado.'],
      ['det', 'Sábado', 'el sábado es cuándo ganaron, no lo que se dedica.'],
      ['cer', 'Esfuerzo', 'ganar pide esfuerzo; lo que dedican es la victoria.'],
    ]), 'B'],
    [W(D('Mensaje de Diego', ['mensaje', 'Chat de los primos', 'Diego'], [
      'My brothers had an [w:argument] about the TV remote.', 'Now they are not talking to each other.',
    ]), 'argument', 'Una pelea con palabras', 'después de eso no se hablan: tuvieron una discusión, una pelea con palabras.', [
      ['fa', 'Un argumento', 'un argumento es una razón; después de dar razones nadie deja de hablarse.'],
      ['det', 'Un control remoto', 'el control remoto es el motivo de la pelea, no la pelea.'],
      ['cam', 'Un programa de televisión', 'la tele está en el texto; lo que tuvieron fue una pelea.'],
      ['cer', 'Un acuerdo', 'si se hubieran puesto de acuerdo, ahora sí se hablarían.'],
    ]), 'D'],
    [W(D('Market stall', ['cartel', 'Puesto del mercado de Juliaca', 'la señora del puesto', 'los clientes'], [
      'We sell [w:fabric] for skirts and blankets.', 'One meter costs 15 soles.',
    ]), 'fabric', 'Tela', 'se vende por metro y sirve para hacer polleras y frazadas: «fabric» es tela.', [
      ['fa', 'Fábrica', 'una fábrica no se vende por metro en un puesto del mercado.'],
      ['cam', 'Ropa hecha', 'la ropa hecha no se vende por metro; se vende lo que sirve para hacerla.'],
      ['det', 'Frazadas', 'las frazadas son una de las cosas que se hacen con lo que se vende.'],
      ['frec', 'Lana de oveja', 'la lana es hilo para tejer; lo que se mide en metros es otra cosa.'],
    ]), 'A'],
    [W(D('Camping list', ['cuaderno', 'Cuaderno del campamento', 'el jefe de patrulla', 'los scouts'], [
      'To cook, light the stove with a [w:match].', 'Never use paper to start the fire.',
    ]), 'match', 'Fósforo', 'con un «match» se enciende la cocina: es un fósforo, aunque la palabra también sea partido.', [
      ['frec', 'Partido', '«match» también es un partido de fútbol; con un partido no se enciende la cocina.'],
      ['cam', 'Leña', 'la leña es lo que se quema, no con lo que se enciende.'],
      ['det', 'Papel', 'la oración 2 dice que no se use papel para el fuego.'],
      ['cer', 'Olla', 'la olla va sobre la cocina; no sirve para encenderla.'],
    ]), 'C'],
  ];
  const AHORA_1 = [
    W(D('Mensaje de Ana', ['mensaje', 'Chat de la promoción', 'Ana'], [
      'My little brother [w:pretended] to be sick.', 'He did not want to go to school on Monday.',
    ]), 'pretended', 'Fingió', 'no quería ir al colegio y por eso hizo como si estuviera enfermo: «pretended» es fingió.', [
      ['fa', 'Pretendió', 'pretender es querer algo; aquí el niño hizo como si estuviera enfermo.'],
      ['cer', 'Se sintió', 'si de verdad se hubiera sentido enfermo, la oración 2 no diría que no quería ir.'],
      ['det', 'Faltó', 'faltar al colegio es lo que quería; la palabra dice lo que hizo para lograrlo.'],
    ], { glosa: 'little brother = hermano menor; sick = enfermo' }),
    W(D('Shop sign', ['cartel', 'Tienda de abarrotes del barrio', 'la tienda', 'los clientes'], [
      'Please count your [w:change] before you leave.', 'We cannot fix mistakes later.',
    ]), 'change', 'Vuelto', 'antes de salir de la tienda se cuenta el dinero que te devuelven: el vuelto.', [
      ['frec', 'Un cambio de planes', 'aquí se cuenta antes de salir de la tienda: es el dinero que te devuelven.'],
      ['cam', 'Compras', 'las compras se revisan; lo que se cuenta es dinero.'],
      ['det', 'Errores', 'los errores están en la oración 2; lo que se cuenta es otra cosa.'],
    ]),
    W(D('Welcome note', ['puerta', 'Puerta del aula de 1.º', 'la tutora', 'los alumnos nuevos'], [
      'Today I will [w:introduce] you to your new classmates.', 'Please say your name and where you live.',
    ]), 'introduce', 'Presentar', 'van a decir su nombre a los compañeros nuevos: la tutora los va a presentar.', [
      ['fa', 'Introducir', 'introducir es meter algo dentro; a los alumnos se los presenta.'],
      ['cam', 'Saludar', 'saludar es parte de conocerse; la tutora hace algo más: los da a conocer.'],
      ['det', 'Vivir', 'dónde viven es lo que dirán, no lo que hace la tutora.'],
    ]),
    W(D('Help at home', ['cuaderno', 'Cuaderno de tareas de Rosa', 'Rosa', 'su profesora'], [
      'My grandmother hangs the clothes on a long [w:rope] in the yard.',
    ]), 'rope', 'Soga', 'la ropa se cuelga en algo largo que está en el patio: una soga.', [
      ['fa', 'Ropa', 'la ropa es lo que se cuelga («clothes»); se cuelga en otra cosa.'],
      ['det', 'Patio', 'el patio es dónde está; la palabra es en qué se cuelga.'],
      ['cer', 'Palo', 'un palo se dice «stick»; en un palo largo no se tiende la ropa en el patio.'],
    ]),
    W(D('Restaurant', ['mensaje', 'Chat de la familia', 'Papá'], [
      'We finished lunch, so I asked the waiter for the [w:bill].', 'It was 48 soles.',
    ]), 'bill', 'La cuenta', 'al terminar de almorzar se pide lo que hay que pagar, 48 soles: la cuenta.', [
      ['frec', 'Un billete', 'al mozo, después de almorzar, no se le pide un billete.', { abre: 'Es cierto que «bill» también puede ser un billete' }],
      ['cam', 'La carta', 'la carta se pide antes de comer, no después.'],
      ['det', 'El almuerzo', 'el almuerzo ya terminó; ahora se pide otra cosa.'],
    ]),
  ];

  // Los ejemplos de la idea 1: cinco para juzgar, cinco con tres alternativas y cinco hojas del simulacro.
  const L1_1 = [
    [W(D('Bus notice', ['cartel', 'Combi de la ruta Juliaca–Puno', 'la empresa de transporte', 'los pasajeros'], [
      'In an emergency, use the [w:exit] at the back.',
    ]), 'exit', 'Salida', 'en una emergencia se busca por dónde salir: «exit» es la salida.', [
      ['fa', 'Éxito', 'éxito se dice «success»; en una emergencia nadie usa un éxito que está atrás.'],
      ['det', 'Emergencia', 'emergencia es la otra palabra de la oración, no la que se pregunta.'],
    ]), 'fa'],
    [W(D('Room rules', ['puerta', 'Puerta de un cuarto del hostal, en Puno', 'el hostal', 'los huéspedes'], [
      'Please take off your shoes.', 'The new [w:carpet] is white and gets dirty easily.',
    ]), 'carpet', 'Alfombra', 'algo blanco que se ensucia si entras con zapatos está en el piso: la alfombra.', [
      ['fa', 'Carpeta', 'una carpeta no se ensucia por entrar con zapatos; carpeta se dice «folder».'],
      ['cam', 'Cama', 'quitarse los zapatos apunta al piso, no a la cama.'],
    ]), 'c'],
    [W(D('Eye tests', ['mural', 'Mural de la municipalidad de Juliaca', 'la municipalidad', 'los vecinos'], [
      'Free eye tests this Saturday at the [w:hospital], from 8:00 to 1:00.',
    ]), 'hospital', 'Hospital', 'aquí el parecido no engaña: en un hospital se hacen exámenes de la vista.', [
      ['sosp', 'Hotel', 'en un hotel no se hacen exámenes de la vista; «hospital» es un cognado.'],
      ['cam', 'Óptica', 'en una óptica se venden lentes; la palabra es «hospital», y significa eso mismo.'],
    ]), 'c'],
    [W(D('Park rules', ['cartel', 'Entrada del parque de la ciudad', 'la municipalidad', 'los visitantes'], [
      'Do not walk on the grass.', 'If you do, you will pay a [w:fine] of 20 soles.',
    ]), 'fine', 'Multa', 'se pagan 20 soles por pisar el césped: es una multa, aunque «fine» también sea «bien».', [
      ['frec', 'Bien', '«fine» suele querer decir «bien», como en «I am fine»; aquí se pagan 20 soles por pisar el césped.'],
      ['det', 'Césped', 'el césped es lo que no se debe pisar; se paga otra cosa.'],
    ]), 'frec'],
    [W(D('Mensaje de Elvis', ['mensaje', 'Chat de la familia', 'Elvis'], [
      'I [w:realized] I left my keys at school, so I went back for them.',
    ]), 'realized', 'Me di cuenta', 'primero notó que dejó las llaves y por eso volvió: «realized» es se dio cuenta.', [
      ['fa', 'Realicé', 'realizar es hacer algo; que dejaste las llaves no se hace: se nota.'],
      ['cam', 'Olvidé', 'si no lo hubiera notado, no habría vuelto por ellas.'],
    ]), 'fa'],
  ];
  const L2_1 = [
    W(D('Science Week', ['mural', 'Mural de la universidad, en Puno', 'la facultad de Ciencias', 'los estudiantes'], [
      'On Monday, a doctor will give a [w:lecture] about healthy food.', 'It starts at 5:00 in Room 2.',
    ]), 'lecture', 'Charla', 'una doctora da una «lecture» sobre un tema, a una hora y en un salón: es una charla.', [
      ['fa', 'Lectura', 'una lectura no se «da» a una hora en un salón; lectura se dice «reading».'],
      ['cam', 'Receta', 'habla de comida sana; «give a lecture about» es hablar de un tema.'],
    ]),
    W(D('My family', ['cuaderno', 'Cuaderno de inglés de 5.º', 'Rosa', 'su profesora'], [
      'I live with my [w:parents] and my little brother.', 'My mother is a nurse and my father drives a taxi.',
    ]), 'parents', 'Mamá y papá', 'la oración 2 dice quiénes son: su madre y su padre.', [
      ['fa', 'Parientes', 'parientes son todos los de la familia; la oración 2 nombra solo a la mamá y al papá.'],
      ['det', 'Abuelos', 'la oración 2 dice que son su madre y su padre.'],
    ]),
    W(D('Trip to Sillustani', ['mensaje', 'Chat del viaje de promoción', 'el delegado'], [
      'Bring a [w:light] bag for the trip.', 'We will walk a lot and carry it all day.',
    ]), 'light', 'Liviana', 'si la vas a cargar todo el día caminando, conviene que pese poco.', [
      ['frec', 'Con luz', '«light» también es luz; una mochila con luz no ayuda a caminar todo el día.'],
      ['cam', 'Grande', 'cargarla todo el día pide que pese poco, no que sea grande.'],
    ]),
    W(D('Mensaje de Kely', ['mensaje', 'Chat de la promoción 2025', 'Kely'], [
      'My sister finished school last year.', 'Now she studies nursing at a [w:college] in Arequipa.',
    ]), 'college', 'Instituto o universidad', 'ya terminó el colegio y ahora estudia enfermería: está en un instituto o una universidad.', [
      ['fa', 'Colegio', 'la oración 1 dice que ya terminó el colegio.'],
      ['cam', 'Hospital', 'se estudia enfermería para trabajar en un hospital; aquí se dice dónde estudia.'],
    ]),
    W(D('Music Day', ['mural', 'Mural del colegio, en Juliaca', 'el profesor de música', 'los alumnos de 4.º'], [
      'Each group will [w:record] a song with a phone.', 'Then we will listen to all the songs in class.',
    ]), 'record', 'Grabar', 'se hace con un celular y después se escucha: «record» es grabar.', [
      ['fa', 'Recordar', 'recordar una canción no se hace con un celular para escucharla después.'],
      ['cam', 'Escribir', 'lo que después se escucha en clase es lo que se grabó.'],
    ]),
  ];
  const L3_1 = [
    W(D('New sign', ['mensaje', 'Chat de los vecinos', 'don Julio'], [
      'Did you [w:notice] the new sign at the bus stop?', 'It says the buses now leave every ten minutes.',
    ]), 'notice', 'Darse cuenta', 'después de «Did you» va lo que hizo la persona: si se fijó en el cartel nuevo.', [
      ['fa', 'Una noticia', 'una noticia se dice «news»; aquí se pregunta si viste el cartel.'],
      ['frec', 'Un aviso', '«a notice» es un aviso; aquí va después de «Did you»: es algo que se hace.'],
      ['cam', 'Escribir', 'nadie pregunta si escribiste un cartel que ya estaba en el paradero.'],
      ['det', 'Esperar', 'el paradero está en la oración; «notice» no es lo que se hace ahí.'],
    ]),
    W(D('Sports Day', ['mural', 'Mural del colegio, en Ayaviri', 'el profesor de Educación Física', 'los alumnos'], [
      'Congratulations to 5.º A!', 'Their team broke the school [w:record] in the relay race.',
    ]), 'record', 'La mejor marca', 'en una carrera se «rompe» la mejor marca: el equipo corrió más rápido que nadie antes.', [
      ['fa', 'El recuerdo', 'un equipo no «rompe» un recuerdo en una carrera.'],
      ['frec', 'La grabación', '«record» también es grabar; aquí se «rompe» en una carrera.'],
      ['cam', 'La medalla', 'una medalla se gana, no se «rompe».'],
      ['det', 'La carrera', 'la carrera es dónde lo rompieron, no lo que rompieron.'],
    ]),
    W(D('My neighbors', ['cuaderno', 'Cuaderno de inglés de 5.º', 'Luis', 'su profesor'], [
      'Our new neighbor is very [w:kind].', 'She helped my mother carry the heavy bags.',
    ]), 'kind', 'Amable', 'la oración 2 cuenta que ayudó a cargar las bolsas: así es una persona amable.', [
      ['frec', 'Un tipo', '«kind» también es tipo, como en «what kind of food?»; aquí dice cómo es la vecina.'],
      ['cam', 'Fuerte', 'cargar bolsas pide fuerza; la oración 2 cuenta que ayudó, y eso es ser amable.'],
      ['det', 'Nueva', '«new» es otra palabra de la oración; «kind» dice otra cosa de la vecina.'],
      ['cer', 'Alegre', 'ayudar a cargar bolsas es ser amable, no estar alegre.'],
    ]),
    W(D('School fair', ['folleto', 'Folleto de la feria escolar', 'la APAFA del colegio', 'las familias'], [
      'We need [w:large] boxes for the books we will sell.', 'Small boxes are not useful.',
    ]), 'large', 'Grandes', 'la oración 2 compara con las cajas pequeñas: se habla de tamaño, y «large» es grande.', [
      ['fa', 'Largas', 'largo se dice «long»; la oración 2 habla de cajas pequeñas: se trata del tamaño.'],
      ['cam', 'Fuertes', 'la oración 2 compara con las pequeñas: habla de tamaño, no de fuerza.'],
      ['det', 'Llenas', 'las cajas se llenarán de libros; eso no es lo que dice «large».'],
      ['sosp', 'Nuevas', '«new» no está en el folleto; la oración 2 compara con cajas pequeñas: habla del tamaño.'],
    ]),
    W(D('Water for the town', ['folleto', 'Folleto de la junta de agua del caserío', 'la junta de agua', 'las familias'], [
      'Our water comes from a [w:spring] near the hill.', 'It is clean and cold all year.',
    ]), 'spring', 'Manantial', 'el agua sale de algo que está cerca del cerro y da agua limpia todo el año: un manantial.', [
      ['frec', 'Primavera', '«spring» también es primavera; el agua no sale de una estación del año.'],
      ['cam', 'Río', 'un río se dice «river»; aquí el agua brota de un lugar junto al cerro.'],
      ['det', 'Cerro', 'el cerro es dónde está; el agua sale de otra cosa.'],
      ['cer', 'Lluvia', 'la lluvia no está «cerca del cerro» ni da agua todo el año.'],
    ]),
  ];

  // Los Datos de la idea 1 dan qué es cada clase de palabra, nunca su sentido: ningún dato traduce la palabra que se
  // pregunta.
  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'C', 'A', 'B', 'C'], ['D', 'E', 'A', 'B', 'C'], 0, RES_1, AHORA_1);
  const palabraIdea = {
    id: 'palabras-que-enganan',
    titulo: 'La palabra en su oración',
    pregunta: '¿Cómo saber qué quiere decir una palabra inglesa que se parece al español?',
    temas: ['Inglés básico'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso del mural', texto: 'El club de inglés de un colegio de Juliaca pegó este aviso en el mural, para los alumnos. Está en inglés, y varias palabras se parecen a palabras del español.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(CLUB), estado: {} } },
        { titulo: 'Parecidas, no siempre iguales', texto: 'Muchas palabras inglesas se parecen al español y significan lo mismo, como «animal» o «music». Otras se parecen y dicen otra cosa. Y algunas tienen varios sentidos. Si te fías solo del parecido, la oración entera puede cambiar.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una palabra en negrita y cómo la lees: como la palabra española parecida o con otro sentido. Abajo verás si esa lectura encaja con el resto de su oración.' },
      ],
    },
    actividad: 'Probar dos lecturas de cada palabra del aviso y ver cuál encaja en su oración.',
    aprendizaje: 'Una palabra parecida al español puede ser cognado o falso amigo; el sentido que vale es el que encaja en la oración.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(P1, 'Lucía escribió esto en el chat de su salón. ¿Qué quiere decir «embarrassed» en su mensaje?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1w: 'f', c2p: 'i' }, fondo: true }, 'Coincide: caerse con todos mirando da vergüenza. «Embarrassed» es avergonzada.'),
    mira: {
      haz: ['Busca la pista en la 2', 'Prueba qué palabra encaja'],
      datos: figDoc(VERGUENZA),
      voz: 'Primero el parecido; después, la prueba.',
      pasos: [
        { estado: { marcas: { s1w: 'o' }, nuevo: ['s1w'] }, texto: 'La palabra «embarrassed» se parece a «embarazada». Antes de aceptar ese parecido, hay que ver qué cuenta el resto del mensaje.',
          ecuacion: [prop('embarrassed'), ' ¿= embarazada?'] },
        { estado: { marcas: { s1w: 'o', s2p: 'i' }, nuevo: ['s2p'] }, texto: 'La oración 2 cuenta qué pasó: se cayó delante de todo el salón y todos la miraron. Eso no tiene nada que ver con esperar un bebé.',
          ecuacion: [cubre('fell in front of the whole class')] },
        { estado: { marcas: { s1w: 'f', s2p: 'i' } }, texto: 'Lo que encaja es la vergüenza: «embarrassed» es avergonzada. El parecido con «embarazada» era un falso amigo.',
          ecuacion: [prop('embarrassed'), ' = ', justo('avergonzada')] },
      ],
    },
    regla: {
      texto: 'Una palabra inglesa que se parece al español puede ser un cognado, que significa lo mismo, o un falso amigo, que significa otra cosa. Otras tienen varios sentidos, como «fine», que es «bien» o «multa». En todos los casos manda la oración: prueba cada sentido en la oración entera y quédate con el que encaja.',
      ecuacion: [prop('palabra'), ' + ', cubre('su oración'), ' = ', justo('su sentido')],
      voz: 'El parecido es una pista, no una prueba.',
      condicion: 'el sentido que eliges encaja con todas las palabras de la oración; si choca con una, prueba otro, aunque el parecido sea fuerte.',
      dibujo: fig(figDoc(VERGUENZA), { marcas: { s1w: 'f', s2p: 'i' } }),
    },
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: las palabras pequeñas (nueva, etapa 19) ----------
  // «Not», «never», «all», «most», «some», «a few», «few», «no», «used to» y «will» son cortas y cambian el sentido
  // entero: si pasa o no, cuántos y cuándo. Se leen junto a su verbo.
  const I2 = {
    id: 'palabras-pequenas', preg: '¿Qué dice el texto en inglés?', juzga: '¿esta versión dice lo mismo que el texto en inglés? ¿Por qué?', etq: 'Versión',
    si: 'lo que dice el texto', vozAhora: 'Busca la palabra pequeña y léela con su verbo.',
    pide: 'Piden la versión en español que dice lo mismo que el texto: quién, si pasa o no, cuántos y cuándo.',
    reglaCorta: 'Leo la palabra en negrita junto a su verbo: puede negar, decir cuántos o decir cuándo. La versión buena conserva las tres cosas.',
    datos: ['Not y never niegan el verbo que acompañan.', 'All: todos; most: la mayoría; some: algunos; a few: unos cuantos; few: pocos, casi ninguno; no: ninguno.',
      'Used to con un verbo: algo que pasaba y ya no pasa. Will con un verbo: algo que va a pasar.'],
  };

  // El juego: el mensaje del delegado, con la oración que se arma.
  const CUANTOS2 = { all: ['All', 'todos'], most: ['Most', 'la mayoría'], afew: ['A few', 'unos cuantos'], few: ['Few', 'pocos, casi nadie'], no: ['No', 'ninguno'] };
  const VERBO2 = { passed: ['passed', 'aprobaron', 'aprobó'], failed: ['failed', 'desaprobaron', 'desaprobó'] };
  const notas2 = val => D('Resultados', ['mensaje', 'Chat de 5.º A', 'el delegado'], [
    'Hi everyone! The math results are here.',
    `[w:${CUANTOS2[val.q][0]}] students ${VERBO2[val.v][0]} the test.`,
  ]);
  const JUEGO_2 = {
    consigna: 'El delegado escribe en el chat los resultados del examen de matemática. Arma su oración y mira cuántos dice.',
    mision: { texto: 'Arma la oración que dice que aprobaron unos cuantos alumnos.', logrado: val => val.q === 'afew' && val.v === 'passed',
      bien: '«A few students passed»: aprobaron unos cuantos. Sin la «a», «few» diría que casi nadie aprobó.' },
    voz: 'Una palabra corta cambia cuántos son.',
    leyenda: [{ s: prop('naranja'), t: 'la palabra que dice cuántos' }],
    controles: [
      { id: 'q', etiqueta: 'Cuántos', opciones: Object.keys(CUANTOS2).map(k => ({ valor: k, texto: CUANTOS2[k][0] })), inicio: 'all' },
      { id: 'v', etiqueta: 'Verbo', opciones: Object.keys(VERBO2).map(k => ({ valor: k, texto: VERBO2[k][0] })), inicio: 'failed' },
    ],
    dibujo: val => ({ datos: figDoc(notas2(val)), estado: { marcas: { s2w: 'o' } } }),
    lectura: val => {
      const [w, es] = CUANTOS2[val.q], v = VERBO2[val.v];
      return val.q === 'no' ? [prop(w), `: ningún alumno ${v[2]}`] : [prop(w), `: ${v[1]} ${es}`];
    },
    minimo: 3,
  };

  // La predicción: «used to», el tiempo que el juego no tenía.
  const ABUELA = D('Mensaje de Wilber', ['mensaje', 'Chat de los nietos', 'Wilber'], [
    'My grandmother [w:used to] sell bread in the Juliaca market.',
    '[p:She got up at four every morning] to bake it.',
  ]);
  const P2 = Q(ABUELA, null, 'Antes vendía pan en el mercado y hoy ya no',
    '«used to sell» es una costumbre del pasado que ya no pasa: antes vendía pan, y la oración 2 también está en pasado.', [
      ['eco', 'Usaba el pan del mercado para vender en Juliaca', '«used to» con un verbo detrás no es «usar»: cuenta una costumbre del pasado.'],
      ['tie', 'Vende pan cada mañana en el mercado de Juliaca', '«used to» habla de algo que pasaba antes y ya no pasa, no de hoy.'],
      ['neg', 'No vendía pan en el mercado', 'no hay ninguna negación: el mensaje dice que sí lo vendía.'],
    ], { w: 'used to' });

  const RES_2 = [
    [Q(D('Library notice', ['puerta', 'Puerta de la biblioteca municipal', 'la biblioteca', 'los lectores'], [
      'Because of the parade, the library will [w:not] open this Sunday.',
    ]), null, 'Este domingo no abrirá por el desfile', 'el aviso habla de este domingo; «will not open» dice que no abrirá, y el desfile es el motivo.', [
      ['neg', 'Este domingo la biblioteca abrirá por el desfile', '«will not open» niega: no abrirá.'],
      ['alc', 'La biblioteca nunca abre los domingos', 'el aviso habla solo de este domingo, por el desfile.'],
      ['tie', 'El domingo pasado la biblioteca no abrió', '«will not open» habla de lo que va a pasar.'],
      ['eco', 'El domingo la biblioteca abrirá el desfile', 'aquí «open» es abrir sus puertas, no dar inicio al desfile.'],
    ], { w: 'not', glosa: 'parade = desfile' }), 'E'],
    [Q(D('Mensaje de Yaneth', ['mensaje', 'Chat del club de ajedrez', 'Yaneth'], [
      '[w:Few] people came to the chess class yesterday.', 'It was raining a lot.',
    ]), null, 'Ayer vinieron pocas personas a la clase de ajedrez', '«few» es pocos, casi nadie, y «came» con «yesterday» dice que fue ayer.', [
      ['alc', 'Ayer nadie fue a la clase de ajedrez', '«few» son pocos; si no hubiera ido nadie, diría «nobody».'],
      ['cer', 'Ayer fueron unas cuantas personas a ajedrez', 'eso sería «a few»; sin la «a», «few» subraya lo poco: casi nadie.'],
      ['tie', 'Mañana vendrán pocas personas a la clase', '«came» y «yesterday» hablan de algo que ya pasó.'],
      ['neg', 'Ayer no hubo clase de ajedrez por la lluvia', 'no hay negación en el texto: hubo clase, y vinieron pocos.'],
    ], { w: 'Few' }), 'B'],
    [Q(D('Combi rules', ['cartel', 'Combi de la ruta Juliaca–Lampa', 'el chofer', 'los pasajeros'], [
      '[w:All] passengers must wear a seat belt.',
    ]), null, 'Todos los pasajeros tienen que usar el cinturón', '«all» es todos, y «must» es una obligación: cada pasajero tiene que ponérselo.', [
      ['alc', 'Algunos pasajeros tienen que usar el cinturón', '«all» es todos, no algunos.', { sinAbs: true }],
      ['neg', 'Ningún pasajero tiene que usar cinturón', 'no hay ninguna negación: todos deben usarlo.'],
      ['tie', 'Antes los pasajeros debían usar cinturón', '«must» es una obligación de ahora, no de antes.'],
      ['eco', 'Cada pasajero tiene que usar su asiento', '«seat belt» no es el asiento: es el cinturón del asiento.'],
    ], { w: 'All' }), 'A'],
    [Q(D('Mensaje de Ronald', ['mensaje', 'Chat de 4.º B', 'Ronald'], [
      'I will [w:never] forget my first day at this school.',
    ]), null, 'Va a recordar siempre su primer día aquí', '«never forget» niega el olvido: no lo va a olvidar nunca, o sea, lo recordará siempre.', [
      ['neg', 'Va a olvidar su primer día en este colegio', '«never» niega «forget»: no lo olvidará.'],
      ['tie', 'Ya olvidó su primer día en este colegio', '«will» habla de lo que vendrá, y dice que no lo olvidará.'],
      ['cer', 'Recordará algunas cosas de su primer día', '«never forget» es más fuerte: no olvidará nada de ese día.'],
      ['eco', 'No tuvo un primer día en este colegio', 'el primer día sí pasó; lo que niega «never» es olvidarlo.'],
    ], { w: 'never' }), 'C'],
  ];
  const AHORA_2 = [
    Q(D('Mensaje de mamá', ['mensaje', 'Chat de la familia', 'Mamá'], [
      'There is [w:no] bread at home, so please buy some on your way back.',
    ]), null, 'No queda pan y hay que comprar', '«no bread» es nada de pan, y por eso pide comprar al volver.', [
      ['neg', 'Hay pan en casa y no hay que comprar', '«no bread» dice que no hay pan, y por eso pide comprar.'],
      ['cer', 'Queda poco pan en casa', '«no bread» es nada de pan, no poco.'],
      ['tie', 'Ayer faltó pan en casa', '«There is» habla de ahora.'],
    ], { w: 'no' }),
    Q(D('School trip', ['mural', 'Mural del colegio, en Juliaca', 'la dirección', 'los alumnos de 3.º'], [
      '[w:Most] students will travel by bus.', 'The others will go by combi.',
    ]), null, 'La mayoría irá en bus y los demás en combi', '«most» es la mayoría, y «will travel» dice que el viaje todavía no pasa.', [
      ['alc', 'Todos los alumnos irán en bus', '«most» es la mayoría: los demás van en combi.'],
      ['tie', 'La mayoría fue en bus y el resto en combi', '«will travel» habla de lo que va a pasar.'],
      ['cer', 'Unos cuantos irán en bus y los demás en combi', '«most» es más de la mitad, no unos cuantos.'],
    ], { w: 'Most' }),
    Q(D('Mensaje de Pilar', ['mensaje', 'Chat del equipo de vóley', 'Pilar'], [
      'We [w:used to] train on Saturdays.', 'Now we train on Sundays.',
    ]), null, 'Ya no entrenan los sábados', '«used to train» es lo que hacían antes; la oración 2 dice que ahora entrenan los domingos.', [
      ['eco', 'Usaban los sábados libres para descansar', '«used to» con un verbo detrás es una costumbre del pasado, no «usar».'],
      ['tie', 'Entrenan los sábados y también los domingos', '«used to» dice que lo de los sábados ya no pasa.'],
      ['neg', 'No entrenaban los sábados por la tarde', 'el mensaje dice que antes sí entrenaban los sábados.'],
    ], { w: 'used to' }),
    Q(D('Lost cat', ['cartel', 'Poste de una calle de Puno', 'una familia del barrio', 'los vecinos'], [
      'Our cat has been lost since Monday.', 'He does [w:not] like loud noises.',
    ]), null, 'Al gato no le gustan los ruidos fuertes', '«does not like» niega el gusto, y «loud noises» son los ruidos fuertes.', [
      ['neg', 'Al gato le gustan mucho los ruidos fuertes', '«does not like» niega: no le gustan.'],
      ['alc', 'Al gato no le gusta ningún ruido', 'dice «loud noises», ruidos fuertes; no todos los ruidos.'],
      ['tie', 'Antes al gato no le gustaban los ruidos', '«does not like» habla de cómo es el gato hoy.'],
    ], { w: 'not' }),
    Q(D('Vaccines', ['mural', 'Mural de la posta de salud', 'la posta de salud', 'las familias'], [
      '[w:A few] children did not get the vaccine on Monday.', 'They can come on Friday.',
    ]), null, 'Unos cuantos niños no se vacunaron el lunes', '«a few» son unos cuantos, y «did not get» dice que esos niños no se vacunaron.', [
      ['neg', 'Unos cuantos niños sí se vacunaron el lunes', '«did not get» niega: esos niños no se vacunaron.'],
      ['alc', 'Ningún niño se vacunó el lunes', '«a few» son unos cuantos, no todos los niños.'],
      ['tie', 'Unos cuantos niños no se vacunarán el viernes', 'el viernes es cuando pueden ir; lo que no pasó fue el lunes.'],
    ], { w: 'A few' }),
  ];

  const L1_2 = [
    [Q(D('Water cut', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], [
      'There will be [w:no] water on Tuesday from 9:00 to 3:00.',
    ]), null, 'El martes no habrá agua de 9:00 a 3:00', '«will be no water» dice que el martes, en ese horario, no va a haber agua.', [
      ['tie', 'El martes no hubo agua de 9:00 a 3:00', '«will be» habla de lo que va a pasar, no de lo que pasó.'],
      ['alc', 'No habrá agua en toda la semana', 'el corte es solo el martes, de 9:00 a 3:00.'],
    ], { w: 'no' }), 'tie'],
    [Q(D('Mensaje de Brayan', ['mensaje', 'Chat del equipo de fútbol', 'Brayan'], [
      '[w:Some] players did not come to practice today.',
    ]), null, 'Hoy faltaron algunos jugadores al entrenamiento', '«some» son algunos, y «did not come» dice que esos jugadores no fueron.', [
      ['alc', 'Hoy ningún jugador fue a entrenar', '«some» son algunos, no todos los jugadores.'],
      ['neg', 'Hoy fueron algunos jugadores a entrenar', 'el mensaje dice «did not come»: esos jugadores no fueron.'],
    ], { w: 'Some' }), 'c'],
    [Q(D('Fruit prices', ['cartel', 'Puesto de frutas del mercado', 'la casera', 'los clientes'], [
      'Bananas [w:used to] cost 2 soles a kilo.', 'Now they cost 3 soles.',
    ]), null, 'Antes el kilo de plátanos costaba 2 soles', '«used to cost» es lo que costaban antes; la oración 2 da el precio de hoy.', [
      ['tie', 'Hoy el kilo de plátanos cuesta 2 soles', '«used to» habla de antes; hoy cuestan 3 soles.'],
      ['eco', 'Usaban los plátanos para pagar 2 soles', '«used to» con un verbo detrás no es «usar».'],
    ], { w: 'used to' }), 'c'],
    [Q(D('Chess club', ['puerta', 'Puerta del aula de 5.º B', 'el club de ajedrez', 'los alumnos'], [
      '[w:Few] students know how to play chess, so we will teach you.',
    ]), null, 'Pocos alumnos saben jugar ajedrez', '«few» son pocos, casi nadie; por eso el club ofrece enseñar.', [
      ['alc', 'Ningún alumno sabe jugar ajedrez', '«few» son pocos, no ninguno; algunos sí saben.'],
      ['cer', 'Unos cuantos alumnos saben jugar ajedrez', 'eso sería «a few»; sin la «a», «few» subraya lo poco, y por eso el club ofrece enseñar.'],
    ], { w: 'Few' }), 'alc'],
    [Q(D('Fever', ['mensaje', 'Chat de padres de 2.º', 'la tutora'], [
      'Please [w:never] send your children to school with a fever.',
    ]), null, 'Nunca manden a sus hijos con fiebre al colegio', '«never send» niega el envío: con fiebre, los niños no deben ir.', [
      ['neg', 'Manden a sus hijos con fiebre al colegio', '«never» niega «send»: con fiebre, no deben ir.'],
      ['tie', 'Nunca mandaron a sus hijos con fiebre', '«Please never send» es un pedido para ahora, no algo que pasó.'],
    ], { w: 'never' }), 'neg'],
  ];
  const L2_2 = [
    Q(D('Mensaje de Gaby', ['mensaje', 'Chat de la promoción 2026', 'Gaby'], [
      'I [w:will] study nursing in Puno next year.',
    ]), null, 'El próximo año estudiará enfermería en Puno', '«will study» habla de lo que va a pasar, y «next year» dice cuándo.', [
      ['tie', 'El año pasado estudió enfermería en Puno', '«will» es futuro; el año pasado sería «studied … last year».'],
      ['neg', 'El próximo año no estudiará enfermería', 'no hay ninguna negación en el mensaje.'],
    ], { w: 'will' }),
    Q(D('Shop hours', ['puerta', 'Puerta de una librería del barrio', 'la librería', 'los clientes'], [
      'We are [w:not] open on Sundays.',
    ]), null, 'La librería no abre los domingos', '«are not open» niega: los domingos la librería está cerrada.', [
      ['neg', 'La librería abre los domingos', '«not» niega: los domingos no abre.'],
      ['alc', 'La librería nunca abre', 'dice solo los domingos.'],
    ], { w: 'not' }),
    Q(D('Field trip', ['folleto', 'Folleto del paseo a Chucuito', 'la tutoría de 4.º', 'las familias'], [
      '[w:All] students need a permission slip signed at home.',
    ]), null, 'Todos los alumnos necesitan un permiso firmado', '«all» es todos: cada alumno, sin excepción, necesita el permiso firmado.', [
      ['alc', 'Solo algunos alumnos necesitan el permiso firmado', '«all» es todos, no algunos.', { sinAbs: true, trampa: 'habla de lo mismo; pero cambia cuántos: algunos por todos.' }],
      ['eco', 'Los alumnos van a firmar el permiso en el paseo', 'el permiso se firma en casa, no en el paseo.'],
    ], { w: 'All', glosa: 'permission slip = hoja de permiso; signed = firmada' }),
    Q(D('Mensaje de Joel', ['mensaje', 'Chat de ciclistas', 'Joel'], [
      'My uncle [w:used to] ride his bike to work.', 'Now he takes a combi.',
    ]), null, 'Su tío antes iba en bicicleta', '«used to ride» es una costumbre que ya pasó: iba en bicicleta al trabajo y ahora toma combi.', [
      ['tie', 'Su tío va en bicicleta al trabajo', '«used to» habla de antes; ahora toma combi.'],
      ['eco', 'Su tío usa la bicicleta en el trabajo', '«used to» con un verbo detrás no es «usar».'],
    ], { w: 'used to' }),
    Q(D('Rainy season', ['mural', 'Mural del colegio, en Azángaro', 'la dirección', 'los alumnos'], [
      '[w:A few] classrooms have water on the floor after the rain.',
    ]), null, 'Unas cuantas aulas tienen agua en el piso', '«a few» son unas cuantas: hay algunas aulas con agua en el piso.', [
      ['alc', 'Todas las aulas tienen agua en el piso', '«a few» son unas cuantas, no todas.'],
      ['cer', 'Casi ninguna aula tiene agua en el piso', 'eso sería «few»; con la «a», sí hay unas cuantas.'],
    ], { w: 'A few' }),
  ];
  const L3_2 = [
    Q(D('Health post', ['mural', 'Mural de la posta de salud de Cabana', 'la posta de salud', 'los vecinos'], [
      'The doctor will [w:not] come this Thursday.', 'She will come next Thursday.',
    ]), null, 'Vendrá el jueves siguiente', '«will not come» niega este jueves, y la oración 2 dice que la doctora vendrá el siguiente.', [
      ['neg', 'La doctora vendrá este jueves a la posta', '«will not come» niega: este jueves no viene.'],
      ['alc', 'La doctora nunca viene los jueves', 'habla solo de este jueves; el próximo sí viene.'],
      ['tie', 'La doctora no vino el jueves pasado', '«will not come» habla de lo que va a pasar.'],
      ['cer', 'Quizá la doctora no venga este jueves', '«will not» es seguro: no vendrá; no es un «quizá».'],
    ], { w: 'not' }),
    Q(D('Mensaje de Ruth', ['mensaje', 'Chat del coro', 'Ruth'], [
      'We [w:used to] sing only in Spanish.', 'This year we also sing in Aymara.',
    ]), null, 'Ahora cantan también en aimara', '«used to sing» es lo de antes; la oración 2 cuenta lo de este año.', [
      ['tie', 'Este año cantan solo en castellano', '«used to» dice que eso ya no pasa: este año también cantan en aimara.'],
      ['eco', 'Usaban canciones en castellano para aprender aimara', '«used to» con un verbo detrás no es «usar».'],
      ['alc', 'Nunca cantaron ni una canción en castellano', 'el mensaje dice que antes cantaban solo en castellano.'],
      ['neg', 'Este año no cantan en aimara', 'la oración 2 dice que este año sí cantan en aimara.'],
    ], { w: 'used to' }),
    Q(D('Bakery', ['cartel', 'Panadería de la avenida principal', 'la panadería', 'los clientes'], [
      'Sorry, we have [w:few] rolls left today.',
    ]), null, 'Hoy quedan pocos panes en la panadería', '«few … left» dice que quedan pocos panes hoy, casi ninguno.', [
      ['alc', 'Hoy no queda ningún pan en la panadería', '«few» son pocos; si no quedara ninguno, diría «no rolls».'],
      ['tie', 'Ayer quedaron pocos panes en la panadería', '«have» y «today» hablan de hoy.'],
      ['eco', 'Hoy dejaron unos panes para los clientes', 'aquí «left» no es dejar: «have … left» es lo que queda.'],
      ['cer', 'Hoy quedan unos cuantos panes para vender', 'eso sería «a few»; con «Sorry» y sin la «a», «few» subraya lo poco: casi no quedan.'],
    ], { w: 'few' }),
    Q(D('Exam rules', ['puerta', 'Puerta del aula del simulacro', 'la academia', 'los postulantes'], [
      'You may [w:not] use your phone during the exam.',
    ]), null, 'Durante el examen no se puede usar el celular', '«may not» prohíbe, y la prohibición es para mientras dura el examen.', [
      ['neg', 'Durante el examen se puede usar el celular', '«may not» prohíbe: no se puede usar.'],
      ['alc', 'En la academia nunca se puede usar el celular', 'la prohibición es solo durante el examen.'],
      ['tie', 'En el examen pasado no se pudo usar el celular', 'el aviso habla de este examen, no de uno pasado.'],
      ['cer', 'Es mejor no usar el celular en el examen', '«may not» prohíbe; no es un consejo.'],
    ], { w: 'not', glosa: 'may = tener permiso' }),
    Q(D('Mensaje de Tito', ['mensaje', 'Chat de los primos', 'Tito'], [
      '[w:Not all] my cousins live in Puno.', 'Two of them live in Tacna.',
    ]), null, 'Algunos de sus primos viven fuera de Puno', '«not all» dice que no todos viven en Puno; la oración 2 da dos que viven en Tacna.', [
      ['alc', 'Ninguno de sus primos vive en Puno', '«not all» no es ninguno: algunos sí viven en Puno.'],
      ['neg', 'Todos sus primos viven en Puno', 'el «not» niega el «all»: no son todos.'],
      ['tie', 'Sus primos vivían en Puno y ahora en Tacna', 'el mensaje habla de hoy, no de un cambio.'],
      ['eco', 'Dos de sus primos viven en Puno', 'la oración 2 dice que esos dos viven en Tacna.'],
    ], { w: 'Not all' }),
  ];

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['C', 'A', 'B', 'C', 'A'], ['E', 'A', 'B', 'C', 'D'], 5, RES_2, AHORA_2);
  const pequenasIdea = {
    id: 'palabras-pequenas',
    titulo: 'Las palabras pequeñas',
    pregunta: '¿Qué palabras cortas del inglés cambian el sentido de una oración?',
    temas: ['Inglés básico'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El mensaje del delegado', texto: 'El delegado de 5.º A escribió en el chat del salón los resultados del examen de matemática. Lo escribió en inglés, para practicar con sus compañeros.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ q: 'all', v: 'failed' }) },
        { titulo: 'Cortas, pero deciden', texto: 'En inglés, palabras muy cortas deciden el sentido: la negación, como «not», las palabras que dicen cuántos, como «all» o «no», y el tiempo del verbo, que dice cuándo pasa algo. Se leen rápido y se saltan fácil.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige la palabra que dice cuántos y el verbo. Abajo verás, en español, cuántos alumnos aprobaron o desaprobaron con esa oración.' },
      ],
    },
    actividad: 'Armar la oración del delegado con distintas palabras de cantidad y ver cuántos dice.',
    aprendizaje: 'Not, never, few, a few, all, no, used to y will cambian si pasa algo, cuántos son y cuándo pasa.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, 'Wilber escribió esto en el chat de los nietos. ¿Qué dice su mensaje?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1w: 'f', c2p: 'i' }, fondo: true }, 'Coincide: «used to sell» es lo que hacía antes. Hoy la abuela ya no vende pan.'),
    mira: {
      haz: ['Mira el tiempo de la 2', 'Junta las dos oraciones'],
      datos: figDoc(ABUELA),
      voz: 'La palabra corta va pegada a su verbo.',
      pasos: [
        { estado: { marcas: { s1w: 'o' }, nuevo: ['s1w'] }, texto: 'Primero, la palabra pequeña: «used to» va delante de «sell». Con un verbo detrás, no quiere decir «usar»: cuenta una costumbre.',
          ecuacion: [prop('used to'), ' + sell'] },
        { estado: { marcas: { s1w: 'o', s2p: 'i' }, nuevo: ['s2p'] }, texto: 'La oración 2 también está en pasado: «got up» cuenta que la abuela se levantaba a las cuatro para hornear el pan.',
          ecuacion: [cubre('got up at four')] },
        { estado: { marcas: { s1w: 'f', s2p: 'i' } }, texto: '«Used to sell» dice que antes vendía pan y que hoy ya no lo vende. Dos palabras cortas cambiaron el tiempo de toda la oración.',
          ecuacion: [prop('used to sell'), ' = ', justo('antes sí; hoy no')] },
      ],
    },
    regla: {
      texto: 'Las palabras pequeñas cambian el sentido entero. «Not» y «never» niegan el verbo. «All», «most», «some», «a few», «few» y «no» dicen cuántos: «a few» son unos cuantos; «few», pocos, casi ninguno. «Used to» cuenta algo que pasaba y ya no pasa; «will», algo que va a pasar. Léelas siempre junto a su verbo.',
      ecuacion: [prop('not · few · used to'), ' → ', justo('si pasa, cuántos y cuándo')],
      voz: 'Una «a» o un «not» de más cambian todo.',
      condicion: 'lees la palabra pequeña con el verbo que la acompaña; si la versión cambia si pasa, cuántos son o cuándo pasa, no dice lo mismo.',
      dibujo: fig(figDoc(ABUELA), { marcas: { s1w: 'f', s2p: 'i' } }),
    },
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: main idea, title y purpose (rehecha, etapa 19) ----------
  // La main idea cubre todo el texto; el título la nombra en pocas palabras; el purpose dice para qué se escribió. Un
  // detalle, la primera oración sola o una frase que serviría para cualquier texto se quedan cortos o se pasan.
  const I3 = {
    id: 'main-idea', preg: 'What is the main idea of the text?', juzga: '¿esta propuesta es la main idea del texto? ¿Por qué?', etq: 'Main idea',
    si: 'la que cubre todo el texto', vozAhora: 'Revisa que cubra las tres oraciones.',
    pide: 'Piden lo que vale para el texto entero: su main idea, su mejor título o su purpose, según diga la pregunta.',
    reglaCorta: 'La respuesta tiene que cubrir las tres oraciones sin agregar nada. Un detalle o el comienzo se quedan cortos; una frase muy amplia se pasa.',
    datos: ['Main idea: lo que el texto entero dice de su tema, en una oración.', 'Title: el nombre del texto; dice su tema en pocas palabras.',
      'Purpose: para qué se escribió el texto, como informar, invitar, pedir o avisar.'],
  };
  const TIT = 'Which is the best title for the text?', PUR = 'What is the main purpose of the text?', SUM = 'Which is the best summary of the text?';
  const J_TIT = '¿este es el mejor título del texto? ¿Por qué?', J_PUR = '¿este es el purpose del texto? ¿Por qué?';

  // El juego: el folleto del rincón de lectura y cuatro propuestas de main idea.
  const RINCON = D('Reading Corner', ['folleto', 'Folleto de la biblioteca del colegio, en Juliaca', 'la biblioteca', 'los alumnos y sus familias'], [
    'In March, our school opened a reading corner in the library.',
    'It has comics, short stories and magazines in Spanish and English.',
    'Since then, more students come to the library at break time.',
  ]);
  const PROP3 = {
    A: { t: 'The new reading corner, with stories and magazines, brings more students to the library.', cubre: [1, 2, 3] },
    B: { t: 'The corner has comics and magazines.', cubre: [2] },
    C: { t: 'Our school opened a reading corner in March.', cubre: [1] },
    D: { t: 'Reading is good for everybody.', cubre: [] },
  };
  const JUEGO_3 = {
    consigna: 'La biblioteca del colegio repartió este folleto. Prueba cada propuesta de main idea y mira qué oraciones cubre.',
    mision: { texto: 'Halla la propuesta que cubre las tres oraciones del folleto.', logrado: val => val.p === 'A',
      bien: 'La A nombra el rincón, lo que trae y que van más alumnos: cubre las tres.' },
    voz: '¿Qué oraciones deja fuera esta propuesta?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que la propuesta cubre' }, { s: prop('naranja'), t: 'la oración que deja fuera' }],
    controles: [
      { id: 'p', etiqueta: 'Propuesta', opciones: Object.keys(PROP3).map(x => ({ valor: x, texto: x })), inicio: 'B' },
    ],
    dibujo: val => {
      const p = PROP3[val.p], marcas = { frase: p.cubre.length === 3 ? 'f' : 'o' };
      [1, 2, 3].forEach(n => { marcas[`s${n}`] = p.cubre.includes(n) ? 'i' : 'o'; });
      return { datos: figDoc(RINCON, 's', { etiqueta: `Propuesta ${val.p}`, t: p.t }), estado: { marcas, fondo: true } };
    },
    lectura: val => {
      const p = PROP3[val.p], n = p.cubre.length;
      return [(n === 3 ? justo : prop)(`${val.p} cubre ${n} de 3`), n === 3 ? ': ninguna queda fuera' : n ? `: deja fuera ${3 - n === 1 ? 'una oración' : 'dos oraciones'}` : ': habla de otra cosa'];
    },
    minimo: 3,
  };

  // La predicción: el propósito de un mensaje (el juego buscó la main idea).
  const CLUBLEC = D('Mensaje del club de lectura', ['mensaje', 'Chat del club de lectura', 'la coordinadora'], [
    'Hi everyone! Our Saturday meeting has a new place: Room 4.',
    'The library is closed because the walls are being painted.',
    'We still start at ten. Please tell the other members.',
  ]);
  const P3 = Q(CLUBLEC, 'What is the main purpose of the message?', 'To tell members about a new meeting place',
    'todo el mensaje sirve para avisar del lugar nuevo: lo anuncia, da el motivo, dice que la hora sigue igual y pide pasar la voz.', [
      ['deta', 'To explain why the library walls are being painted', 'la pintura es solo el motivo del cambio de sala.'],
      ['pro', 'To invite new students to join the reading club', 'el mensaje es para los miembros que ya están en el club.', { abre: 'Es cierto que el mensaje habla del club de lectura' }],
      ['con', 'To say that the meeting will start later than usual', 'la oración 3 dice «We still start at ten»: la hora no cambia.'],
    ]);

  const RES_3 = [
    [Q(D('Recycling at school', ['mural', 'Mural del colegio, en Juliaca', 'el municipio escolar', 'los alumnos'], [
      'Every classroom now has two bins: one for paper and one for plastic.',
      'On Fridays, students from 5.º take the bins to the recycling center.',
      'With the money, the school will buy new balls for the sports field.',
    ]), null, 'The school recycles paper and plastic to buy new sports balls', 'junta las tres oraciones: los tachos de papel y plástico, el reciclaje y lo que se comprará con el dinero.', [
      ['deta', 'Students from 5.º take the bins out on Fridays', 'es verdad en la oración 2; es un detalle de cómo se hace.'],
      ['gen', 'Recycling is good for the planet', 'serviría para cualquier texto sobre reciclaje; este cuenta lo que hace un colegio.'],
      ['pri', 'Every classroom now has two bins', 'es casi la primera oración; deja fuera para qué se junta el papel y el plástico.'],
      ['agr', 'The school will clean the streets of Juliaca', 'el texto no habla de limpiar calles.'],
    ]), 'D'],
    [Q(D('Mensaje de la profesora', ['mensaje', 'Chat de 5.º C', 'la profesora de inglés'], [
      'Tomorrow we will not have class in Room 3.',
      'We will meet in the computer room instead.',
      'Bring your headphones, please.',
    ]), 'Which is the best title for the message?', 'Tomorrow, English class in the computer room', 'el mensaje entero avisa dónde será la clase de mañana: en la sala de cómputo.', [
      ['deta', 'Bring your own headphones to the English class', 'es un pedido del mensaje; deja fuera el cambio de sala.'],
      ['gen', 'Our school', 'es tan amplio que serviría para cualquier mensaje del colegio.'],
      ['pri', 'No class in Room 3', 'es lo primero que dice, y hace creer que no habrá clase.'],
      ['agr', 'A new computer room for 5.º C', 'el mensaje no dice que la sala sea nueva.'],
    ], { j: J_TIT }), 'C'],
    [Q(D('Lost jacket', ['puerta', 'Puerta de la dirección del colegio', 'la dirección', 'los alumnos'], [
      'Someone found a blue jacket on the sports field.',
      'It has a small key in the pocket.',
      'If it is yours, come to this office before Friday.',
    ]), 'What is the main purpose of the notice?', 'To help the owner of a lost jacket get it back', 'el aviso describe la casaca y dice adónde ir: quiere que su dueño la recupere.', [
      ['deta', 'To describe what a blue jacket looks like', 'describir la casaca es un detalle para que su dueño la reconozca.'],
      ['pro', 'To sell a used jacket at the office', 'el aviso no vende nada: pide al dueño que vaya.'],
      ['con', 'To say that the office is closed on Friday', 'el aviso pide ir antes del viernes; no dice que la oficina cierre.'],
      ['agr', 'To warn students about thieves at school', 'el aviso no habla de robos: alguien encontró una casaca.'],
    ], { j: J_PUR }), 'A'],
    [Q(D('Mensaje de Fiorela', ['mensaje', 'Chat de la promoción 2024', 'Fiorela'], [
      'My grandfather is 70, and this year he started a computer course.',
      'At first he was afraid of the mouse.',
      'Now he sends us photos and messages every day.',
    ]), null, 'Her grandfather learned to use a computer at 70', 'junta las tres oraciones: empezó un curso a los 70, al principio tenía miedo y ahora usa la computadora todos los días.', [
      ['deta', 'At first, he was afraid of the mouse', 'es verdad en la oración 2; es un detalle del comienzo.'],
      ['gen', 'Old people love technology', 'pasa de un abuelo a todos los mayores: el texto habla de uno solo.'],
      ['pri', 'Her grandfather is 70 years old', 'copia el comienzo; deja fuera el curso y lo que aprendió.'],
      ['agr', 'Her grandfather works with computers in an office now', 'el texto no dice que trabaje con computadoras: manda fotos y mensajes.'],
    ]), 'E'],
  ];
  const AHORA_3 = [
    Q(D('New combi stop', ['cartel', 'Paradero de la avenida, en Juliaca', 'la municipalidad', 'los vecinos'], [
      'From Monday, the combis will stop here, in front of the market.',
      'The old stop at the corner will close.',
      'This will make the street less crowded.',
    ]), null, 'The stop moves so the street is less crowded', 'cubre las tres oraciones: el paradero nuevo, el cierre del viejo y para qué se hace el cambio.', [
      ['pri', 'From Monday, the combis will stop here', 'copia el comienzo; deja fuera el cierre del paradero viejo y para qué se hace.'],
      ['gen', 'Juliaca has many busy streets with too many combis', 'serviría para cualquier texto sobre la ciudad.'],
      ['deta', 'The old stop at the corner will close', 'solo es la oración 2, un detalle del cambio.'],
    ], { glosa: 'stop = paradero; crowded = lleno de gente' }),
    Q(D('Mensaje de Kevin', ['mensaje', 'Chat de los primos', 'Kevin'], [
      'Last Sunday my family went to Chucuito.',
      'We ate fried trout by the lake.',
      'Then we walked up a hill and saw the lake from above.',
    ]), 'Which is the best title for the message?', 'A family Sunday in Chucuito', 'el mensaje cuenta el paseo del domingo en familia: la comida junto al lago y la subida al cerro.', [
      ['deta', 'Fried trout by the lake for lunch', 'es lo que comieron; deja fuera el resto del paseo.'],
      ['gen', 'Traveling around the beautiful lakes of Peru', 'es tan amplio que serviría para cualquier viaje.'],
      ['agr', 'How to cook fried trout at home with your family', 'el mensaje no explica cómo se cocina nada.'],
    ], { j: J_TIT }),
    Q(D('Blood donation', ['mural', 'Mural de un hospital de Puno', 'el hospital', 'los visitantes'], [
      'Our hospital needs blood for its patients.',
      'If you are over 18 and healthy, you can help.',
      'Come to Room 12 on Saturday morning.',
    ]), 'What is the main purpose of the notice?', 'To ask healthy adults to give blood on Saturday', 'el aviso dice qué falta, quién puede ayudar y cuándo ir: pide que la gente done sangre.', [
      ['deta', 'To explain where Room 12 is in the hospital', 'la sala 12 es un dato para llegar; no es para qué se escribió.'],
      ['con', 'To say that the hospital is closed on Saturday morning', 'el aviso pide ir el sábado en la mañana; no dice que cierre.'],
      ['gen', 'To talk about hospital patients and their blood', 'es tan amplio que serviría para cualquier texto de salud.'],
    ], { j: J_PUR }),
    Q(D('Clean the shore', ['folleto', 'Folleto de los pescadores de la bahía de Puno', 'la asociación de pescadores', 'los vecinos'], [
      'Plastic bags are reaching the lake near the port.',
      'Fish can eat them and get sick.',
      'On Saturday, we will clean the shore together.',
    ]), null, 'A shore clean-up to protect the fish', 'cubre las tres oraciones: el plástico llega al lago y daña a los peces, y por eso limpian la orilla el sábado.', [
      ['pri', 'Plastic bags are reaching the lake', 'copia el comienzo; deja fuera el daño y la limpieza.'],
      ['agr', 'The lake near the port is beautiful', 'el folleto no habla de la belleza del lago.'],
      ['deta', 'Fish in the lake can eat plastic bags and get very sick', 'solo es la oración 2: la razón, no todo el texto.'],
    ]),
    Q(D('My first job', ['cuaderno', 'Cuaderno de inglés de 5.º', 'Milagros', 'su profesor'], [
      'Last summer I worked in my aunt\'s restaurant.',
      'I washed dishes and served juice.',
      'It was hard, but I learned to talk with customers.',
    ]), SUM, 'Her summer job was hard but taught her to talk with people', 'junta lo que hizo, que fue difícil y lo que aprendió, sin listar cada tarea.', [
      ['deta', 'She washed dishes and served juice', 'lista dos tareas; deja fuera que fue difícil y lo que aprendió.'],
      ['pri', 'She worked in her aunt\'s restaurant', 'copia el comienzo; deja fuera cómo le fue.'],
      ['agr', 'She wants to open her own restaurant in Juliaca one day', 'el texto no habla de sus planes.'],
    ], { j: '¿este es el mejor resumen del texto? ¿Por qué?' }),
  ];

  const L1_3 = [
    [Q(D('Chess championship', ['mural', 'Mural del colegio, en Lampa', 'el club de ajedrez', 'los alumnos'], [
      'Our school will hold a chess championship in May.',
      'Any student can play, from 1.º to 5.º.',
      'Sign up with your tutor before April 30.',
    ]), null, 'Every student can sign up for the school chess championship in May', 'cubre las tres oraciones: el campeonato de mayo, quiénes pueden jugar y que hay que inscribirse.', [
      ['deta', 'Sign up with your tutor', 'es un paso para inscribirse; deja fuera el campeonato y quiénes juegan.'],
      ['gen', 'Chess is a fun game', 'serviría para cualquier texto sobre ajedrez.'],
    ]), 'deta'],
    [Q(D('Mensaje de Nilo', ['mensaje', 'Chat de los vecinos de la cuadra', 'Nilo'], [
      'The street lights on our block are not working.',
      'At night, it is very dark and people feel unsafe.',
      'Let\'s ask the municipality to fix them.',
    ]), null, 'Neighbors should ask the city to fix the broken street lights', 'junta el problema, lo que causa de noche y lo que Nilo propone hacer.', [
      ['pri', 'The street lights are not working', 'copia el comienzo; deja fuera lo que propone.'],
      ['gen', 'Cities need light', 'serviría para cualquier texto.'],
    ]), 'c'],
    [Q(D('Final match', ['cartel', 'Puerta de la losa deportiva del barrio', 'la liga del barrio', 'los vecinos'], [
      'Final match: Los Andes vs. Bellavista.',
      'Sunday at 3:00 at the sports court.',
      'Come and support your team!',
    ]), 'What is the main purpose of the poster?', 'To invite neighbors to watch the final match', 'el cartel dice qué partido es, cuándo y dónde, y termina pidiendo que vayan a alentar.', [
      ['deta', 'To say where the sports court is', 'el lugar es un dato del partido; no es para qué se escribió.'],
      ['pro', 'To sell football shirts', 'el cartel no vende nada.'],
    ], { j: J_PUR, etq: 'Purpose' }), 'c'],
    [Q(D('Mensaje de Alexis', ['mensaje', 'Chat de 4.º A', 'Alexis'], [
      'My dog Toby got lost on Saturday.',
      'We looked for him all night.',
      'On Sunday morning, a neighbor brought him home.',
    ]), 'Which is the best title for the message?', 'Toby gets lost and comes back', 'el mensaje cuenta que Toby se perdió, que lo buscaron y que volvió.', [
      ['gen', 'Dogs', 'es tan amplio que serviría para cualquier texto sobre perros.'],
      ['deta', 'A long night', 'nombra una parte; deja fuera que Toby se perdió y volvió.'],
    ], { j: J_TIT, etq: 'Title' }), 'gen'],
    [Q(D('Winter schedule', ['folleto', 'Folleto del colegio para las familias', 'la dirección', 'las familias'], [
      'In June and July, the mornings in Juliaca are very cold.',
      'For this reason, classes will start at 8:30 instead of 7:45.',
      'They will also end 45 minutes later.',
    ]), null, 'Because of the cold, classes will start and end later in winter', 'cubre las tres oraciones: el frío de junio y julio, la hora nueva de entrada y la de salida.', [
      ['pri', 'The mornings in Juliaca are very cold', 'copia el comienzo; deja fuera el cambio de horario.'],
      ['con', 'Classes will be shorter in June and July', 'si empiezan y terminan 45 minutos más tarde, duran lo mismo.'],
    ]), 'pri'],
  ];
  const L2_3 = [
    Q(D('Library rules', ['puerta', 'Puerta de la biblioteca del colegio', 'la biblioteca', 'los alumnos'], [
      'Many books come back late or damaged.',
      'From now on, you can keep a book for one week only.',
      'Late books will cost 50 céntimos a day.',
    ]), null, 'Because books come back late, the library has new rules', 'junta el problema, los libros que vuelven tarde, con las dos reglas nuevas que lo responden.', [
      ['deta', 'Late books cost 50 céntimos a day', 'es una de las reglas; deja fuera el problema y la otra regla.'],
      ['gen', 'Books are important, and everybody should read more of them', 'serviría para cualquier texto sobre libros.'],
    ]),
    Q(D('Mensaje de Luz', ['mensaje', 'Chat de la familia', 'Luz'], [
      'I passed the university exam!',
      'I will study engineering in Puno.',
      'Thank you all for helping me.',
    ]), 'Which is the best title for the message?', 'Luz passed the university exam', 'el mensaje gira alrededor de la noticia de que ingresó; lo demás sale de ahí.', [
      ['deta', 'Luz will study engineering at a university in Puno', 'es lo que va a estudiar; deja fuera la noticia de que aprobó.'],
      ['agr', 'A very hard exam with many questions', 'el mensaje no dice que el examen fuera difícil.'],
    ], { j: J_TIT }),
    Q(D('Quiet, please', ['puerta', 'Puerta del aula de 5.º A', 'los alumnos de 5.º A', 'los que pasan por el pasillo'], [
      'We are having a test this morning.',
      'Please do not make noise in the corridor.',
    ]), 'What is the main purpose of the sign?', 'To ask people outside to be quiet', 'el aviso explica que hay examen y pide no hacer ruido en el pasillo.', [
      ['agr', 'To tell everyone what time the test ends this morning', 'el aviso no dice a qué hora termina el examen.'],
      ['pro', 'To invite others to take the test', 'el examen está en el aviso; el aviso pide silencio, no invita.'],
    ], { j: J_PUR }),
    Q(D('Mensaje de Javier', ['mensaje', 'Chat de ciclistas de Juliaca', 'Javier'], [
      'I ride my bike to school every day.',
      'It is faster than the combi in the morning traffic.',
      'And I do not spend money on tickets.',
    ]), null, 'Javier bikes to school because it is fast and cheap', 'junta lo que hace y sus dos razones: llega más rápido y no gasta en pasajes.', [
      ['pri', 'Javier rides his bike every day', 'copia el comienzo; deja fuera sus razones.'],
      ['gen', 'Riding a bike to school is good for your health', 'serviría para cualquier texto sobre bicicletas; el mensaje habla de Javier y sus razones.'],
    ]),
    Q(D('Saturday fair', ['folleto', 'Folleto de la feria del sábado, en Taraco', 'la municipalidad', 'los vecinos'], [
      'Every Saturday, farmers bring their products to the main square.',
      'You can buy cheese, potatoes and fresh fish.',
      'Prices are lower than in the stores.',
    ]), null, 'The Saturday fair sells farm products at low prices', 'cubre las tres oraciones: la feria del sábado, lo que se vende y que es más barato.', [
      ['deta', 'You can buy cheese and potatoes there', 'nombra dos productos; deja fuera la feria y sus precios.'],
      ['agr', 'It is the biggest fair in Puno', 'el folleto no compara el tamaño de la feria.'],
    ]),
  ];
  const L3_3 = [
    Q(D('Volunteers wanted', ['mural', 'Mural de la biblioteca municipal', 'la biblioteca', 'los jóvenes'], [
      'The library needs volunteers to read stories to children.',
      'Sessions are on Saturdays from 10:00 to 11:00.',
      'Volunteers will get a certificate at the end of the year.',
    ]), null, 'Volunteers read to children on Saturdays and get a certificate', 'junta las tres oraciones: lo que se busca, cuándo son las lecturas y lo que reciben quienes ayudan.', [
      ['deta', 'Volunteers will receive a certificate', 'es verdad en la oración 3; es lo que reciben, no lo principal.'],
      ['gen', 'Reading is important for children', 'serviría para cualquier texto sobre lectura.'],
      ['agr', 'The library will sell books for children on Saturdays at 10:00', 'el aviso no vende nada.'],
      ['con', 'The library reads stories to adults on Sundays', 'el aviso habla de niños y de los sábados.'],
    ]),
    Q(D('Mensaje de Sonia', ['mensaje', 'Chat de 5.º D', 'Sonia'], [
      'Yesterday our class visited a radio station in Juliaca.',
      'We saw how a program is made.',
      'I even spoke on the radio for one minute!',
    ]), 'Which is the best title for the message?', 'Our class visit to a radio station', 'el mensaje cuenta la visita del salón a la radio: lo que vieron y lo que hizo Sonia.', [
      ['deta', 'Sonia speaks for one minute on the radio', 'es lo que hizo Sonia; deja fuera la visita del salón.'],
      ['gen', 'The history of radio stations in Peru', 'es tan amplio que serviría para otros textos.'],
      ['pri', 'Something that happened yesterday in Juliaca', 'es el comienzo; no dice qué hicieron.'],
      ['agr', 'How to become a radio host and work in a station', 'el mensaje no explica cómo trabajar en la radio.'],
    ], { j: J_TIT }),
    Q(D('Park meeting', ['mensaje', 'Chat de la junta vecinal', 'el presidente de la junta'], [
      'Neighbors, the meeting about the park is now on Thursday at 7:00.',
      'It was on Wednesday, but the community hall is busy that day.',
      'Please come: we will vote on the new benches.',
    ]), 'What is the main purpose of the message?', 'To tell neighbors the park meeting has a new day', 'el mensaje avisa el día nuevo, explica el cambio y pide ir a votar.', [
      ['deta', 'To explain why the community hall is busy', 'la sala ocupada es el motivo del cambio; el mensaje no explica más.'],
      ['pro', 'To sell new wooden benches for the city park', 'las bancas se van a votar; nadie las vende.'],
      ['con', 'To say that the park meeting will be on Wednesday as planned', 'la oración 1 dice que ahora es el jueves.'],
      ['gen', 'To talk about parks in the city', 'es tan amplio que serviría para otros textos.'],
    ], { j: J_PUR }),
    Q(D('Healthy break', ['folleto', 'Folleto del quiosco escolar', 'el quiosco del colegio', 'los alumnos y sus familias'], [
      'Our kiosk will stop selling sweet drinks and chips.',
      'Instead, it will sell fruit, quinoa bars and water.',
      'We want students to eat better at break time.',
    ]), null, 'The kiosk changes what it sells so students eat better', 'cubre las tres oraciones: lo que deja de vender, lo que venderá y para qué.', [
      ['deta', 'The kiosk will sell quinoa bars', 'es uno de los productos nuevos; deja fuera el cambio y su fin.'],
      ['gen', 'Everyone should eat fruit at break time', 'serviría para cualquier texto sobre comida sana; el folleto cuenta lo que cambia un quiosco.'],
      ['pri', 'The kiosk will stop selling sweet drinks', 'copia el comienzo; deja fuera lo nuevo y para qué.'],
      ['agr', 'The kiosk will sell sweet drinks only in the morning', 'el folleto dice que dejará de venderlas; no habla de horarios.'],
    ]),
    Q(D('Grandmother\'s garden', ['cuaderno', 'Cuaderno de inglés de 5.º', 'Edwin', 'su profesora'], [
      'My grandmother grows potatoes, beans and herbs behind her house.',
      'She uses no chemicals, only natural fertilizer.',
      'Every week she gives part of her harvest to our neighbors.',
    ]), SUM, 'His grandmother grows food naturally and shares it', 'junta las tres oraciones en una: qué siembra, cómo lo hace y qué hace con la cosecha.', [
      ['deta', 'She grows potatoes, beans and herbs', 'lista lo que siembra; deja fuera cómo y para qué.'],
      ['mit', 'She uses no chemicals in her garden', 'toma la oración 2; deja fuera que comparte la cosecha.'],
      ['ext', 'Potatoes and beans grow well behind houses', 'el texto no dice eso; cuenta lo que siembra una abuela.'],
      ['con', 'She sells her vegetables at the Saturday market in town', 'la oración 3 dice que regala parte de la cosecha, no que la venda.'],
    ], { j: '¿este es el mejor resumen del texto? ¿Por qué?' }),
  ];

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['A', 'B', 'C', 'A', 'B'], ['A', 'B', 'C', 'D', 'E'], 10, RES_3, AHORA_3);
  const mainIdea = {
    id: 'main-idea',
    titulo: 'Main idea, title y purpose',
    pregunta: '¿Qué dice un texto en inglés en su conjunto, y para qué se escribió?',
    temas: ['Idea principal (main idea)', 'Resumen (summary)'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto de la biblioteca', texto: 'La biblioteca de un colegio de Juliaca repartió este folleto a los alumnos y a sus familias. Cuenta algo nuevo en tres oraciones.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(RINCON), estado: {} } },
        { titulo: 'Preguntas por el todo', texto: 'En el examen, el texto en inglés trae preguntas sobre su conjunto, también en inglés: «main idea» es la idea principal; «title», el título; «summary», el resumen, y «purpose», para qué se escribió. Para responderlas no hace falta entender cada palabra.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una propuesta de main idea. Verás en turquesa las oraciones del folleto que cubre y en naranja las que deja fuera.' },
      ],
    },
    actividad: 'Probar cuatro propuestas de main idea y contar cuántas oraciones del folleto cubre cada una.',
    aprendizaje: 'La main idea cubre todo el texto; el título la nombra corto; el purpose dice para qué se escribió.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'La coordinadora escribió esto en el chat del club. What is the main purpose of the message?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'f', c3: 'i' }, fondo: true }, 'Coincide: todo el mensaje sirve para avisar del lugar nuevo de la reunión.'),
    mira: {
      haz: ['Mira qué hace la 2', 'Mira qué hace la 3'],
      datos: figDoc(CLUBLEC),
      voz: '¿Qué quiere lograr quien escribe?',
      pasos: [
        { estado: marcar(['s1'], 'f', { nuevo: ['s1'] }), texto: 'El mensaje empieza con la noticia: la reunión del sábado tiene un lugar nuevo, la sala 4. Eso es lo que la coordinadora quiere que sepan.',
          ecuacion: [justo('a new place: Room 4')] },
        { estado: marcar(['s2'], 'o', { marcas: { s1: 'f', s2: 'o' }, nuevo: ['s2'] }), texto: 'La oración 2 da el motivo: la biblioteca está cerrada porque la pintan. Es un detalle que explica el cambio, no la razón del mensaje.',
          ecuacion: [prop('why: painting')] },
        { estado: marcar(['s3'], 'i', { marcas: { s1: 'f', s2: 'o', s3: 'i' }, nuevo: ['s3'] }), texto: 'La oración 3 dice que la hora no cambia y pide avisar a los demás. Todo el mensaje sirve para avisar del lugar nuevo: ese es su purpose.',
          ecuacion: [cubre('1 + 3'), ' → ', justo('to tell about the new place')] },
      ],
    },
    regla: {
      texto: 'La main idea es lo que el texto entero dice de su tema y cubre todas sus partes. El title la nombra en pocas palabras. El purpose dice para qué se escribió: informar, invitar, pedir o avisar un cambio. Un detalle, la primera oración sola o una frase que serviría para cualquier texto se quedan cortos o se pasan.',
      ecuacion: [cubre('1 + 2 + 3'), ' → ', justo('main idea')],
      voz: 'Que cubra todo, sin agregar nada.',
      condicion: 'compruebas, oración por oración, que la propuesta las cubre todas sin agregar nada; si deja una fuera o habla de otra cosa, no es la respuesta.',
      dibujo: fig(figDoc(CLUBLEC), { marcas: { s1: 'f', s2: 'o', s3: 'i' }, fondo: true }),
    },
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: true, false o not stated (rehecha, etapa 19) ----------
  // Un statement es true si una oración lo dice (con esas palabras u otras), false si una oración lo contradice y not
  // stated si ninguna lo decide. Lo que el texto no dice no es falso: queda abierto.
  const I4 = {
    id: 'stated-or-not', preg: 'Which statement is true, according to the text?', juzga: '¿este statement es true según el texto? ¿Por qué?', etq: 'Statement',
    si: 'la que una oración dice', vozAhora: 'Busca la oración que decide cada statement.',
    pide: 'Piden el statement que el texto dice: el que una oración afirma, con sus palabras o con otras.',
    reglaCorta: 'Para cada statement busco la oración que lo decide. Si una lo afirma, es true; si una lo niega, es false; si ninguna habla de eso, es not stated.',
    datos: ['True: una oración del texto lo dice, con esas palabras o con otras.', 'False: una oración del texto dice lo contrario.',
      'Not stated: ninguna oración del texto lo dice ni lo niega.'],
  };
  const FALSO = 'Which statement is false, according to the text?';

  // El juego: la página «About me» de Rosa y tres statements. Los controles conservan los ids y los valores de la mesa
  // vieja «stated» (k: stated · false · notstated; f: o1 · o2 · o3), para que lo guardado pase tal cual.
  const ROSA = D('About me', ['cuaderno', 'Cuaderno de inglés de 5.º, en Juliaca', 'Rosa', 'su profesora'], [
    'I live in Juliaca with my grandmother.',
    'I walk to school every morning.',
    'I want to study medicine in Puno.',
  ]);
  const ST4 = {
    stated: { t: 'Rosa goes to school on foot.', decide: 's2', c: 'i', es: 'True', dice: 'la oración 2 lo dice con otras palabras' },
    false: { t: 'Rosa lives in Lima.', decide: 's1', c: 'o', es: 'False', dice: 'la oración 1 dice Juliaca' },
    notstated: { t: 'Rosa has two brothers.', decide: null, c: null, es: 'Not stated', dice: 'ninguna oración habla de hermanos' },
  };
  const ORA4 = { o1: 's1', o2: 's2', o3: 's3' };
  const decide4 = val => ST4[val.k].decide === ORA4[val.f];
  const JUEGO_4 = {
    consigna: 'Rosa escribió esta página en su cuaderno de inglés. Elige un statement y una oración, y mira si esa oración lo decide.',
    mision: { texto: 'Halla la oración que vuelve false el statement «Rosa lives in Lima».', logrado: val => val.k === 'false' && val.f === 'o1',
      bien: 'La 1 dice que Rosa vive en Juliaca: choca con «lives in Lima». Es false.' },
    voz: '¿Esta oración dice lo mismo, lo contrario o nada?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que lo afirma' }, { s: prop('naranja'), t: 'la oración que lo contradice' }],
    controles: [
      { id: 'k', etiqueta: 'Statement', opciones: [{ valor: 'stated', texto: 'A' }, { valor: 'false', texto: 'B' }, { valor: 'notstated', texto: 'C' }], inicio: 'stated' },
      { id: 'f', etiqueta: 'Oración', opciones: Object.keys(ORA4).map((v, k) => ({ valor: v, texto: `${k + 1}` })), inicio: 'o3' },
    ],
    dibujo: val => {
      const s = ST4[val.k], sel = ORA4[val.f], letra = { stated: 'A', false: 'B', notstated: 'C' }[val.k];
      const marcas = decide4(val) ? { [sel]: s.c, frase: 'f' } : {};
      return { datos: figDoc(ROSA, 's', { etiqueta: `Statement ${letra}`, t: s.t }),
        estado: Object.assign({ marcas, senal: [sel], fondo: true }, decide4(val) ? {} : { tenue: ['frase'] }) };
    },
    lectura: val => {
      const s = ST4[val.k], n = val.f.slice(1);
      if (decide4(val)) return [(s.c === 'i' ? cubre : prop)(`La ${n} lo decide`), `: ${s.es}`];
      return [`La ${n} no lo decide`];
    },
    minimo: 3,
  };

  // La predicción: la pregunta por el false, con un not stated de trampa.
  const MUSEO = D('Town Museum', ['cartel', 'Puerta del museo de la ciudad', 'el museo', 'los visitantes'], [
    'Open from Tuesday to Sunday, 9:00 to 5:00.',
    'Entrance is free for students with their school card.',
  ]);
  const P4 = Q(MUSEO, 'Which statement is false, according to the sign?', 'Visitors can go in on Mondays',
    'el cartel dice que abre de martes a domingo: el lunes está cerrado, y eso choca con el statement.', [
      ['nd', 'The museum has a small café', 'lo que no se dice no es false: queda abierto.', { abre: 'Bien que notaste que el cartel no nombra un café' }],
      ['par', 'Students with a card do not pay', '«Entrance is free» dice lo mismo con otras palabras: es true.'],
      ['neg', 'The museum is closed on Mondays', 'si abre de martes a domingo, el lunes cierra: es true.'],
    ]);

  const RES_4 = [
    [Q(D('Mensaje de Wendy', ['mensaje', 'Chat de 5.º B', 'Wendy'], [
      'My cousin from Cusco is staying with us this week.',
      'She is 16 and she plays the guitar very well.',
    ]), null, 'Wendy\'s cousin plays a musical instrument', 'la oración 2 dice que toca muy bien la guitarra: con otras palabras, toca un instrumento.', [
      ['con', 'Wendy\'s cousin is younger than 15', 'la oración 2 dice que tiene 16.'],
      ['nd', 'Wendy\'s cousin studies music at a school in Cusco', 'el mensaje no dice qué estudia; que toque guitarra no lo decide.'],
      ['alc', 'Wendy\'s cousin stays with Wendy every week', 'el mensaje habla solo de esta semana.'],
      ['mun', 'Wendy\'s cousin likes Juliaca a lot', 'eso suele pasar con las visitas; el mensaje no lo dice.'],
    ]), 'B'],
    [Q(D('Swimming pool', ['cartel', 'Entrada de la piscina municipal', 'la municipalidad', 'los bañistas'], [
      'Children under 10 must swim with an adult.',
      'The pool is closed on rainy days.',
    ]), null, 'A child of 8 needs an adult in the pool', 'la oración 1 pide un adulto para los menores de 10, y 8 es menos que 10.', [
      ['con', 'The pool stays open even when it rains a lot', 'la oración 2 dice que cierra los días de lluvia.'],
      ['nd', 'The water in the swimming pool is very warm', 'el cartel no dice nada de la temperatura del agua.'],
      ['alc', 'Every swimmer must come with an adult to the pool', 'la regla del adulto es solo para los menores de 10.'],
      ['eco', 'Adults must swim together with a small child', 'mezcla palabras del cartel: el adulto acompaña al niño, no al revés.'],
    ]), 'E'],
    [Q(D('Lost and found', ['puerta', 'Puerta de la sala de profesores', 'la auxiliar', 'los alumnos'], [
      'Found: a black school bag with math books inside.',
      'It was on the sports field on Tuesday.',
    ]), null, 'The bag was found on the sports field', 'la oración 2 dice que la mochila estaba en la cancha deportiva.', [
      ['con', 'The bag was found on Friday', 'la oración 2 dice que fue el martes.'],
      ['nd', 'The bag belongs to a 5.º student', 'el aviso no dice de quién es la mochila.'],
      ['eco', 'The math teacher lost a bag', 'que tenga libros de matemática no dice que sea del profesor.'],
      ['alc', 'Only math books were inside the bag', 'el aviso no dice que solo hubiera libros de matemática.'],
    ]), 'A'],
    [Q(D('My weekend', ['cuaderno', 'Cuaderno de inglés de 4.º', 'Abel', 'su profesor'], [
      'On Saturday I helped my father in his shop.',
      'On Sunday it rained, so I stayed home and read a comic.',
    ]), null, 'Abel did not go out on Sunday', 'la oración 2 dice que el domingo se quedó en casa: con otras palabras, no salió.', [
      ['con', 'Abel played football on Sunday', 'la oración 2 dice que el domingo se quedó en casa.'],
      ['nd', 'Abel\'s father sells shoes in his shop', 'el texto dice que tiene una tienda; no dice qué vende.'],
      ['mun', 'Abel was tired after helping his father in the shop', 'eso suele pasar al trabajar; el texto no lo dice.'],
      ['alc', 'Abel never reads a comic on Sunday', 'la oración 2 dice que el domingo leyó una historieta.'],
    ]), 'D'],
  ];
  const AHORA_4 = [
    Q(D('Mensaje de Iván', ['mensaje', 'Chat del equipo de básquet', 'Iván'], [
      'Practice starts at 4:00 today, not at 5:00.',
      'Bring water and your blue shirt.',
    ]), null, 'Today practice starts one hour earlier', 'la oración 1 cambia la hora de 5:00 a 4:00: con otras palabras, una hora antes.', [
      ['con', 'Today practice starts at 5:00', 'la oración 1 dice «not at 5:00».'],
      ['nd', 'Practice will be in the school gym', 'el mensaje no dice dónde es el entrenamiento.'],
      ['alc', 'Practice always starts at 4:00', 'el cambio es solo de hoy.'],
    ], { glosa: 'practice = entrenamiento; earlier = más temprano' }),
    Q(D('Book exchange', ['mural', 'Mural de la biblioteca municipal', 'la biblioteca', 'los lectores'], [
      'Bring one book and take another one home.',
      'The exchange is on the last Saturday of each month.',
    ]), null, 'The exchange is only once a month', 'la oración 2 dice que es el último sábado de cada mes: solo una vez al mes, con otras palabras.', [
      ['con', 'The exchange is every Saturday', 'la oración 2 dice que es el último sábado de cada mes, no todos.'],
      ['nd', 'The library sells old books', 'el aviso habla de cambiar libros, no de venderlos.'],
      ['eco', 'You can take ten books home at a time', 'el aviso dice uno por otro.'],
    ]),
    Q(D('Mensaje de Norma', ['mensaje', 'Chat de los vecinos', 'Norma'], [
      'My hen laid six eggs this week.',
      'I am giving two to each neighbor who asks.',
    ]), null, 'Norma will share some of her eggs with neighbors', 'la oración 2 dice que dará dos huevos a cada vecino que los pida: los va a compartir.', [
      ['con', 'Norma will sell the eggs at the market', 'la oración 2 dice que los regala.'],
      ['nd', 'Norma has three hens and a rooster', 'el mensaje habla de una gallina; no dice cuántas tiene.'],
      ['alc', 'Every neighbor will get two eggs', 'la oración 2 habla de los vecinos que pidan, y seis huevos no alcanzan para todos.'],
    ]),
    Q(D('Bus timetable', ['cartel', 'Terminal terrestre de Juliaca', 'la empresa de buses', 'los pasajeros'], [
      'Buses to Arequipa leave at 7:00 and at 21:00.',
      'Tickets are sold only at window 3.',
    ]), null, 'Only window 3 sells tickets', 'la oración 2 dice que los pasajes se venden solo en la ventanilla 3: lo mismo, con otras palabras.', [
      ['con', 'Tickets are sold at any window', 'la oración 2 dice que solo en la ventanilla 3.'],
      ['nd', 'The trip takes five hours', 'el cartel no dice cuánto dura el viaje.'],
      ['eco', 'Buses leave from window 3', 'en la ventanilla 3 se venden los pasajes; no salen los buses.'],
    ]),
    Q(D('Science project', ['cuaderno', 'Cuaderno de ciencias de 3.º', 'Jhon', 'su profesora'], [
      'We planted beans in two cups.',
      'One cup was near the window and the other was in a dark box.',
    ]), null, 'One cup stayed away from the light', 'la oración 2 dice que el otro vaso estaba en una caja oscura: con otras palabras, un vaso se quedó sin luz.', [
      ['con', 'Both cups were in the dark box', 'la oración 2 dice que solo uno estaba en la caja oscura.'],
      ['nd', 'The beans in the box died', 'el texto no dice qué pasó con las plantas.'],
      ['mun', 'Beans in a cup need water to grow', 'es algo que uno sabe; el texto no habla de agua.'],
    ]),
  ];

  const L1_4 = [
    [Q(D('Dance class', ['mural', 'Mural del colegio, en Puno', 'la profesora de danza', 'los alumnos de 3.º'], [
      'Dance class is on Wednesdays after school.',
      'Wear comfortable shoes.',
    ]), null, 'Dance class is after school', 'la oración 1 dice «after school»: es después de clases.', [
      ['nd', 'The class is only for girls', 'el aviso no dice que sea solo para chicas; tampoco lo niega.'],
      ['con', 'Dance class is on Fridays', 'la oración 1 dice que es los miércoles.'],
    ]), 'nd'],
    [Q(D('Mensaje de Henry', ['mensaje', 'Chat del barrio', 'Henry'], [
      'I lost my brown dog near the stadium.',
      'He is small and very friendly.',
    ]), null, 'Henry\'s dog is small', 'la oración 2 dice «He is small».', [
      ['con', 'Henry\'s dog is big and white', 'la oración 1 dice marrón, y la 2, pequeño.'],
      ['nd', 'Henry lost his dog on Monday', 'el mensaje no dice qué día lo perdió.'],
    ]), 'con'],
    [Q(D('Water tank', ['cartel', 'Tanque de agua del colegio', 'la dirección', 'los alumnos'], [
      'This water is not for drinking.',
      'Use it only to wash your hands.',
    ]), null, 'You should not drink this water', 'la oración 1 dice «not for drinking».', [
      ['con', 'This water is good for drinking', 'la oración 1 dice «not for drinking».'],
      ['nd', 'The water comes from the river', 'el cartel no dice de dónde viene el agua.'],
    ]), 'c'],
    [Q(D('My hobby', ['cuaderno', 'Cuaderno de inglés de 5.º', 'Gladys', 'su profesor'], [
      'I knit hats and gloves with alpaca wool.',
      'My aunt taught me when I was ten.',
    ]), null, 'Gladys learned to knit from her aunt', 'la oración 2 dice que su tía le enseñó.', [
      ['nd', 'Gladys sells her hats at the market', 'el texto no dice que los venda.'],
      ['con', 'Gladys knits with sheep wool', 'la oración 1 dice lana de alpaca.'],
    ]), 'c'],
    [Q(D('Mensaje de Erick', ['mensaje', 'Chat de 4.º C', 'Erick'], [
      'I can\'t go to the party on Saturday.',
      'I have to travel to Juli with my parents.',
    ]), null, 'Erick will not be at the party', '«I can\'t go» dice que no irá a la fiesta.', [
      ['nd', 'Erick\'s grandmother lives in Juli', 'el mensaje no dice por qué viajan a Juli.'],
      ['con', 'Erick will travel alone', 'la oración 2 dice que viaja con sus papás.'],
    ]), 'nd'],
  ];
  const L2_4 = [
    Q(D('Clean-up day', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], [
      'On Sunday we will clean the park together.',
      'The municipality will give us bags and gloves.',
    ]), null, 'Neighbors will get gloves for the work', 'la oración 2 dice que la municipalidad dará guantes.', [
      ['nd', 'The clean-up starts at 8:00', 'el aviso no da la hora.'],
      ['con', 'Each neighbor must bring their own bags', 'la oración 2 dice que la municipalidad dará las bolsas.'],
    ]),
    Q(D('Mensaje de Rocío', ['mensaje', 'Chat de la promoción', 'Rocío'], [
      'I started a new job at a bakery.',
      'I work from 5:00 to 11:00 in the morning.',
    ]), null, 'Rocío works in the morning', 'la oración 2 dice que trabaja de 5:00 a 11:00 de la mañana.', [
      ['con', 'Rocío works at night, after her classes', 'la oración 2 dice que trabaja en la mañana.'],
      ['nd', 'Rocío likes her new job at the bakery a lot', 'el mensaje no dice si le gusta.'],
    ]),
    Q(D('Computer room', ['puerta', 'Puerta de la sala de cómputo', 'el profesor de cómputo', 'los alumnos'], [
      'No food or drinks in this room.',
      'Turn off the computer before you leave.',
    ]), FALSO, 'You may eat in the computer room', 'la oración 1 dice «No food»: eso choca con comer en la sala.', [
      ['nd', 'The computer room has twenty computers', 'el aviso no dice cuántas computadoras hay.'],
      ['par', 'Drinks are not allowed inside', '«No drinks» dice lo mismo: es true.'],
    ], { j: '¿este statement es false según el texto? ¿Por qué?', si: 'la que una oración contradice' }),
    Q(D('My village', ['cuaderno', 'Cuaderno de inglés de 4.º', 'Yeni', 'su profesora'], [
      'My village is near Lake Titicaca.',
      'Most families have sheep and grow potatoes.',
    ]), null, 'Many families in the village grow potatoes', 'la oración 2 dice que la mayoría siembra papa.', [
      ['alc', 'Every family in the village has sheep', 'la oración 2 dice «most», la mayoría; no todas.'],
      ['nd', 'The village has a health post', 'el texto no habla de una posta.'],
    ]),
    Q(D('Mensaje de Frank', ['mensaje', 'Chat de ciclistas', 'Frank'], [
      'The road to Lampa is closed today because of the rain.',
    ]), null, 'Today nobody can use the road to Lampa', 'si la carretera está cerrada hoy, nadie puede pasar por ella hoy.', [
      ['con', 'Cars can drive to Lampa without problems', 'el mensaje dice que la carretera está cerrada.'],
      ['nd', 'The road will open again tomorrow morning at six', 'el mensaje no dice cuándo abrirá.'],
    ]),
  ];
  const L3_4 = [
    Q(D('Free vaccines', ['mural', 'Mural de la posta de salud de Juli', 'la posta de salud', 'las familias'], [
      'Free flu vaccines for children and older adults.',
      'Come from Monday to Friday, 8:00 to 1:00.',
    ]), null, 'Older people pay nothing', '«Free … for older adults» dice que no pagan: es true con otras palabras.', [
      ['con', 'The vaccines cost 10 soles', 'la oración 1 dice «Free».'],
      ['nd', 'The vaccine hurts a little', 'el aviso no dice nada de eso.'],
      ['alc', 'Everybody must get the vaccine', 'el aviso ofrece la vacuna; no obliga a nadie.'],
      ['eco', 'The health post opens on Saturdays', 'la oración 2 va de lunes a viernes.'],
    ]),
    Q(D('Mensaje de Lizbeth', ['mensaje', 'Chat de 5.º A', 'Lizbeth'], [
      'Our class won second place in the science fair.',
      'First place went to a school from Puno.',
    ]), null, 'Another school won first place', 'la oración 2 dice que el primer puesto fue para un colegio de Puno.', [
      ['con', 'Lizbeth\'s group was the winner', 'la oración 1 dice que ganaron el segundo puesto.'],
      ['nd', 'The fair was in Juliaca', 'el mensaje no dice dónde fue la feria.'],
      ['mun', 'The students were very happy', 'eso suele pasar; el mensaje no lo dice.'],
      ['alc', 'Lizbeth\'s class always wins prizes', 'el mensaje habla de esta feria.'],
    ]),
    Q(D('Gym rules', ['cartel', 'Puerta del coliseo municipal', 'la municipalidad', 'los deportistas'], [
      'Shoes with black soles are not allowed on the court.',
    ]), null, 'Certain shoes cannot be used there', 'las de suela negra no se permiten en la cancha: hay zapatos que no se pueden usar ahí.', [
      ['con', 'Any shoes can be used on the court', 'la oración dice que las de suela negra no se permiten.'],
      ['nd', 'The court is closed on Sundays', 'el cartel no da horarios.'],
      ['eco', 'Black shirts are not allowed', 'habla de suelas, no de camisetas.'],
      ['alc', 'Nobody can play any game on the court at all', 'solo se prohíben unas zapatillas, no el juego.'],
    ]),
    Q(D('My grandfather', ['cuaderno', 'Cuaderno de inglés de 5.º', 'Fredy', 'su profesora'], [
      'My grandfather was a fisherman on the lake for forty years.',
      'Now he is retired and fixes nets for his neighbors.',
    ]), null, 'Fredy\'s grandfather is no longer a fisherman', '«Now he is retired» dice que ya no trabaja de pescador.', [
      ['con', 'Fredy\'s grandfather still works as a fisherman', 'la oración 2 dice que ahora está jubilado: ya no trabaja de pescador.'],
      ['nd', 'Fredy\'s grandfather sells the nets', 'el texto no dice que cobre o venda.'],
      ['alc', 'Fredy\'s grandfather fixes all the nets in town', 'el texto dice las de sus vecinos.'],
      ['mun', 'Fishing on the lake is hard work', 'es algo que uno puede saber; el texto no lo dice.'],
    ], { glosa: 'fisherman = pescador; retired = jubilado; nets = redes' }),
    Q(D('Mensaje de Flor', ['mensaje', 'Chat de la familia', 'Flor'], [
      'The bus arrived late, so I missed the first class.',
      'The teacher let me in for the second one.',
    ]), null, 'Flor got into the next class', 'la oración 2 dice que el profesor la dejó entrar a la segunda clase.', [
      ['con', 'Flor arrived on time', 'la oración 1 dice que perdió la primera clase.'],
      ['nd', 'Flor\'s teacher was angry', 'el mensaje no dice cómo reaccionó.'],
      ['cau', 'Flor missed class because she slept late', 'la oración 1 dice que la causa fue el bus.'],
      ['alc', 'Flor missed every class that day', 'entró a la segunda.'],
    ]),
  ];

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['A', 'B', 'C', 'A', 'B'], ['B', 'C', 'D', 'E', 'A'], 15, RES_4, AHORA_4);
  const statedIdea = {
    id: 'stated-or-not',
    titulo: 'True, false o not stated',
    pregunta: '¿Cómo saber si un statement sobre un texto en inglés es true, false o not stated?',
    temas: ['Lo que el texto dice y lo que no'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La página de Rosa', texto: 'Rosa escribió esta página en su cuaderno de inglés para presentarse ante su profesora. Tiene tres oraciones sobre ella.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(ROSA), estado: {} } },
        { titulo: 'Statements sobre el texto', texto: 'En el examen, un «statement» es una afirmación sobre el texto que tú comparas con él. «According to the text» quiere decir «según el texto»: no vale lo que tú sabes, vale lo que dicen sus oraciones.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un statement, A, B o C, y una oración de Rosa. Verás si esa oración lo decide y cómo.' },
      ],
    },
    actividad: 'Comparar tres statements con cada oración de Rosa y ver cuál los decide.',
    aprendizaje: 'True: una oración lo dice. False: una oración lo contradice. Not stated: ninguna oración lo decide.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'Este cartel está en la puerta del museo. Which statement is false, according to the sign?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'o' }, fondo: true }, 'Coincide: el cartel abre de martes a domingo. El lunes está cerrado, y eso choca con el statement.'),
    mira: {
      haz: ['Lee la 2', 'Busca el café'],
      datos: figDoc(MUSEO),
      voz: 'False es chocar con una oración.',
      pasos: [
        { estado: marcar(['s1'], 'o', { nuevo: ['s1'] }), texto: 'La oración 1 dice que el museo abre de martes a domingo. El lunes no está en la lista: ese día está cerrado.',
          ecuacion: [prop('Tuesday to Sunday')] },
        { estado: marcar(['s2'], 'i', { nuevo: ['s2'] }), texto: 'La oración 2 dice que los estudiantes con carné entran gratis. «Students with a card do not pay» dice lo mismo con otras palabras: es true.',
          ecuacion: [cubre('free = do not pay')] },
        { estado: marcar(['s1'], 'o'), texto: 'Del café no habla ninguna oración: es not stated, no false. False es solo lo que choca con una oración: entrar el lunes.',
          ecuacion: [prop('on Mondays'), ' ✗ ', cubre('1'), ' → ', justo('false')] },
      ],
    },
    regla: {
      texto: 'Un statement es true si una oración del texto lo dice, con esas palabras o con otras. Es false si una oración dice lo contrario. Es not stated si ninguna oración lo decide: lo que el texto no dice no es falso, queda abierto. Para decidir, busca siempre la oración, no lo que tú sabes del tema.',
      ecuacion: [cubre('lo dice'), ' · ', prop('lo contradice'), ' · ', 'ninguna'],
      voz: 'Sin oración que lo decida, es not stated.',
      condicion: 'puedes señalar la oración que lo afirma o lo niega; si no hay ninguna, no lo marcas true ni false.',
      dibujo: fig(figDoc(MUSEO), { marcas: { s1: 'o', s2: 'i' }, fondo: true }),
    },
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Idea 5: lo que el texto sugiere (nueva, etapa 19) ----------
  // «What can be inferred?» pide algo que el texto no escribe pero que sale de juntar sus oraciones. No vale lo que
  // suena posible, lo que uno sabe de la vida ni una causa que el texto no da.
  const I5 = {
    id: 'infer', preg: 'What can be inferred from the text?', juzga: '¿esta conclusión sale del texto? ¿Por qué?', etq: 'Conclusion',
    si: 'la que sale de juntar sus oraciones', vozAhora: 'Junta dos oraciones y mira qué sale.',
    pide: 'Piden lo que se infiere: algo que el texto no escribe, pero que tiene que ser cierto si sus oraciones lo son.',
    reglaCorta: 'Junto dos oraciones y veo qué sale de ellas. Descarto lo que solo suena posible, lo que sé de la vida y una causa que el texto no da.',
    datos: ['Infer: sacar algo que el texto no escribe, pero que sale de sus oraciones.', 'Suggest: dar a entender algo sin decirlo con todas las palabras.',
      'Most likely: lo más probable, según lo que dice el texto.'],
  };
  const SUGIERE = 'What does the text suggest?';

  // El juego: el mensaje de Mayra la mañana de la feria del libro, y cuatro conclusiones.
  const FERIA = D('Book fair', ['mensaje', 'Chat de 4.º B', 'Mayra'], [
    'The bus to the book fair left at 8:00.',
    'I got to school at 8:15.',
    'And the bus never waits for anyone.',
  ]);
  const CON5 = {
    A: { t: 'Mayra missed the bus to the fair.', usa: [1, 2, 3], ok: true, dice: 'sale de juntar 1, 2 y 3' },
    B: { t: 'Mayra got up late this morning.', usa: [2], ok: false, dice: 'el texto no dice por qué llegó tarde' },
    C: { t: 'Mayra did not want to go to the fair.', usa: [], ok: false, dice: 'el texto no dice qué quería' },
    D: { t: 'Nobody went to the book fair.', usa: [1], ok: false, choca: true, dice: 'el bus sí salió hacia la feria' },
  };
  const JUEGO_5 = {
    consigna: 'Mayra escribió esto en el chat de su salón. Elige una conclusión y mira si sale de juntar sus oraciones.',
    mision: { texto: 'Halla la conclusión que sale de juntar las tres oraciones.', logrado: val => val.c === 'A',
      bien: 'El bus salió a las 8:00 y ella llegó a las 8:15: lo perdió.' },
    voz: '¿Sale del texto o lo pones tú?',
    leyenda: [{ s: cubre('turquesa'), t: 'las oraciones que se juntan' }, { s: prop('naranja'), t: 'lo que va más lejos o choca' }],
    controles: [
      { id: 'c', etiqueta: 'Conclusión', opciones: Object.keys(CON5).map(x => ({ valor: x, texto: x })), inicio: 'C' },
    ],
    dibujo: val => {
      const c = CON5[val.c], marcas = { frase: c.ok ? 'f' : 'o' };
      c.usa.forEach(n => { marcas[`s${n}`] = 'i'; });
      return { datos: figDoc(FERIA, 's', { etiqueta: `Conclusión ${val.c}`, t: c.t }), estado: { marcas, fondo: true } };
    },
    lectura: val => { const c = CON5[val.c]; return [(c.ok ? justo : prop)(c.ok ? 'Sale' : c.choca ? 'Choca con la 1' : 'Va más lejos'), `: ${c.dice}`]; },
    minimo: 3,
  };

  // La predicción: una nota en la puerta del refrigerador.
  const NOTA = D('Note from Mom', ['puerta', 'Puerta del refrigerador, en casa', 'Mamá', 'su hijo'], [
    'Your lunch is in the fridge.',
    'Heat it for two minutes.',
    'I will be home at seven.',
  ]);
  const P5 = Q(NOTA, null, 'Mom will not be home at lunchtime',
    'si deja el almuerzo listo y llega a las siete, a la hora del almuerzo ella no está.', [
      ['cau', 'Mom left lunch because her son cannot cook', 'la nota no dice por qué deja el almuerzo listo.'],
      ['ext', 'Mom works at a hospital until seven', 'la nota no dice dónde está ni en qué trabaja.'],
      ['con', 'Mom will be home before lunch', 'la oración 3 dice que llega a las siete.'],
    ]);

  const RES_5 = [
    [Q(D('Mensaje de Brenda', ['mensaje', 'Chat de 5.º C', 'Brenda'], [
      'I studied all week for the English test.',
      'Today I got 19 out of 20!',
    ]), null, 'Brenda did well on the English test', '19 de 20 es una nota muy alta: le fue bien, aunque el mensaje no lo diga con esas palabras.', [
      ['ext', 'Brenda wants to be an English teacher', 'el mensaje no habla de sus planes.'],
      ['mun', 'Brenda\'s parents gave her a prize', 'eso puede pasar en muchas casas; el mensaje no lo dice.'],
      ['alc', 'Brenda always gets 20 on every test', 'el mensaje habla de una sola prueba.'],
      ['con', 'Brenda did not study for the test', 'la oración 1 dice que estudió toda la semana.'],
    ]), 'C'],
    [Q(D('Pollería sign', ['cartel', 'Puerta de una pollería del centro', 'la pollería', 'los clientes'], [
      'Sorry, no more chicken today.',
      'We open again tomorrow at noon.',
    ]), null, 'The restaurant sold all its chicken today', '«no more chicken today» y «open again tomorrow» dan a entender que hoy se acabó el pollo.', [
      ['cau', 'The cook got sick, so they closed', 'el cartel no da ninguna causa de cierre.'],
      ['ext', 'The restaurant is the best in town', 'el cartel no compara con otros.'],
      ['con', 'The restaurant opens at noon today', 'la oración 2 dice que abre mañana.'],
      ['alc', 'The restaurant never has enough chicken', 'el cartel habla solo de hoy.'],
    ]), 'A'],
    [Q(D('Garden note', ['cuaderno', 'Cuaderno de ciencias de 2.º', 'Sandro', 'su profesora'], [
      'I watered my plant every day.',
      'After three weeks, it was taller than my pencil.',
    ]), SUGIERE, 'The plant grew during those weeks', 'si a las tres semanas era más alta que el lápiz, creció en ese tiempo.', [
      ['cau', 'The plant grew only because of the sun', 'el texto no habla del sol.'],
      ['ext', 'Sandro will become a farmer', 'el texto no habla de su futuro.'],
      ['alc', 'All plants grow that fast', 'el texto habla de una sola planta.'],
      ['mun', 'Sandro\'s plant gave flowers after three weeks', 'muchas plantas dan flores; el texto no lo dice.'],
    ]), 'B'],
    [Q(D('Mensaje de Marco', ['mensaje', 'Chat de los primos', 'Marco'], [
      'I put on two jackets and a hat this morning.',
      'My hands were still cold at the bus stop.',
    ]), null, 'It was very cold this morning', 'con dos casacas y gorro todavía tenía frío en las manos: hacía mucho frío.', [
      ['cau', 'Marco lost his gloves on the bus', 'el texto no dice nada de guantes.'],
      ['ext', 'Marco lives in the coldest town in Peru', 'el texto no compara pueblos.'],
      ['con', 'Marco felt warm at the bus stop', 'la oración 2 dice que tenía frío.'],
      ['alc', 'Marco is cold every single day', 'el texto habla de esta mañana.'],
    ]), 'E'],
  ];
  const AHORA_5 = [
    Q(D('Mensaje de Daniela', ['mensaje', 'Chat del equipo de vóley', 'Daniela'], [
      'The coach called my name for the final.',
      'I will play on Saturday!',
    ]), null, 'The coach chose Daniela to play in the final match', 'si el entrenador dijo su nombre para la final y ella jugará, fue elegida para jugarla.', [
      ['ext', 'Daniela is the best player on the team', 'el mensaje no compara jugadoras.'],
      ['con', 'Daniela will not play in the final on Saturday', 'la oración 2 dice que sí jugará.'],
      ['cau', 'The coach chose her because she is tall', 'el mensaje no da el motivo.'],
    ], { glosa: 'coach = entrenador; called my name = dijo mi nombre' }),
    Q(D('Closed for repairs', ['puerta', 'Puerta del baño del segundo piso', 'la dirección', 'los alumnos'], [
      'This bathroom is closed for repairs.',
      'Please use the one on the first floor.',
    ]), null, 'The school has another bathroom', '«use the one on the first floor» da a entender que hay otro baño, en el primer piso.', [
      ['cau', 'A student broke the bathroom', 'el aviso no dice quién lo dañó.'],
      ['alc', 'Every bathroom in the school is closed', 'el aviso manda usar el del primer piso.'],
      ['ext', 'The repairs will take one month', 'el aviso no dice cuánto durarán.'],
    ]),
    Q(D('Mensaje de Kiara', ['mensaje', 'Chat de la promoción', 'Kiara'], [
      'I have been waiting for the combi for forty minutes.',
      'I will be late for my exam.',
    ]), SUGIERE, 'Kiara\'s exam starts soon', 'si esperar le hará llegar tarde al examen, el examen empieza pronto.', [
      ['cau', 'The combis are late because of a strike', 'el mensaje no da ninguna causa.'],
      ['mun', 'Combis in Juliaca are often late', 'puede ser algo que uno cree; el mensaje no lo dice.'],
      ['con', 'Kiara is already at the exam', 'la oración 1 dice que sigue esperando la combi.'],
    ]),
    Q(D('Our new teacher', ['cuaderno', 'Cuaderno de inglés de 3.º', 'Pamela', 'su profesor'], [
      'Our new teacher speaks Spanish, English and Quechua.',
      'She explains things in all three languages.',
    ]), null, 'She can talk with Quechua speakers', 'si habla quechua y explica en quechua, puede conversar con quien lo habla.', [
      ['ext', 'The teacher was born in a Quechua town', 'el texto no dice dónde nació.'],
      ['mun', 'Teachers in Puno usually speak Quechua', 'puede ser algo que uno cree; el texto habla de una profesora.'],
      ['cau', 'She learned Quechua because of her job', 'el texto no dice por qué lo aprendió.'],
    ]),
    Q(D('Lost wallet', ['mural', 'Mural del mercado central', 'la administración del mercado', 'los vecinos'], [
      'A woman found a wallet near stand 12.',
      'She gave it to the market office.',
      'The owner can ask for it there.',
    ]), null, 'The woman acted honestly', 'si la entregó a la oficina del mercado, no se la quedó: actuó con honradez.', [
      ['ext', 'The wallet had a lot of money', 'el aviso no dice qué tenía la billetera.'],
      ['cau', 'She returned it to get a reward', 'el aviso no da su motivo.'],
      ['con', 'The owner already has the wallet from the office', 'la oración 3 dice que el dueño todavía puede ir a pedirla.'],
    ]),
  ];

  const L1_5 = [
    [Q(D('Mensaje de Luis', ['mensaje', 'Chat de 5.º A', 'Luis'], [
      'I finished my homework at midnight.',
      'Today I can hardly keep my eyes open.',
    ]), null, 'Luis is sleepy today', '«can hardly keep my eyes open» y terminar a medianoche dan a entender que tiene sueño.', [
      ['cau', 'Luis had too much homework because the teacher is strict', 'el texto no dice cómo es el profesor.'],
      ['ext', 'Luis will fail the next test', 'el texto no dice nada de una prueba.'],
    ]), 'cau'],
    [Q(D('Umbrellas', ['cartel', 'Puerta de una librería del centro', 'la librería', 'los clientes'], [
      'Please leave wet umbrellas at the door.',
    ]), null, 'The shop wants to keep its floor dry', 'si pide dejar los paraguas mojados en la puerta, no quiere que se moje el piso.', [
      ['mun', 'It rains every day in this town', 'el cartel no habla del clima del pueblo.'],
      ['alc', 'Umbrellas are never allowed in the shop', 'el cartel habla de los mojados.'],
    ]), 'c'],
    [Q(D('My sister', ['cuaderno', 'Cuaderno de inglés de 4.º', 'Edith', 'su profesor'], [
      'My sister is two years older than me.',
      'I am fifteen.',
    ]), null, 'Edith\'s sister is seventeen', 'si Edith tiene quince y su hermana dos años más, la hermana tiene diecisiete.', [
      ['con', 'Edith\'s sister is younger than Edith', 'la oración 1 dice que es mayor.'],
      ['ext', 'Edith\'s sister studies at a university', 'el texto no dice qué hace.'],
    ]), 'c'],
    [Q(D('Mensaje de la delegada', ['mensaje', 'Chat de 3.º B', 'la delegada'], [
      'The class photo is tomorrow.',
      'Please come with your clean uniform.',
    ]), null, 'Students will wear the uniform in the photo', 'si piden ir con el uniforme limpio el día de la foto, saldrán con él.', [
      ['ext', 'The photo will be printed in a newspaper', 'el mensaje no dice dónde saldrá la foto.'],
      ['mun', 'Class photos are always taken in the patio', 'el mensaje no dice dónde se toma.'],
    ]), 'ext'],
    [Q(D('Bakery hours', ['cartel', 'Panadería del barrio', 'la panadería', 'los vecinos'], [
      'Fresh bread at 6:00 and at 17:00.',
    ]), null, 'The bakery bakes bread twice a day', 'si hay pan fresco a las 6:00 y a las 17:00, hornean dos veces al día.', [
      ['alc', 'The bakery sells bread all day without stopping', 'el cartel da dos horas de pan fresco.'],
      ['cau', 'They bake twice because they have two ovens', 'el cartel no dice cuántos hornos tienen.'],
    ]), 'alc'],
  ];
  const L2_5 = [
    Q(D('Mensaje de Pedro', ['mensaje', 'Chat de los vecinos', 'Pedro'], [
      'Who has a ladder?',
      'My cat climbed the tree and cannot come down.',
    ]), null, 'Pedro wants to get his cat down', 'si el gato no puede bajar del árbol y pide una escalera, quiere bajarlo.', [
      ['ext', 'Pedro\'s cat is very old', 'el mensaje no dice la edad del gato.'],
      ['cau', 'A dog chased Pedro\'s cat up the tree', 'el mensaje no da la causa.'],
    ]),
    Q(D('Field trip list', ['folleto', 'Folleto del paseo a Sillustani', 'la tutoría de 5.º', 'las familias'], [
      'Bring a jacket, a hat and sunscreen.',
      'We will walk for two hours.',
    ]), SUGIERE, 'The trip will be mostly outdoors', 'gorro, bloqueador y dos horas de caminata dan a entender que estarán al aire libre.', [
      ['alc', 'The students will walk all day', 'el folleto dice dos horas.'],
      ['ext', 'The trip is the best one of the year', 'el folleto no compara paseos.'],
    ]),
    Q(D('Mensaje de Gloria', ['mensaje', 'Chat de la familia', 'Gloria'], [
      'I am at the market.',
      'Do we need anything else for the soup?',
    ]), null, 'Gloria is buying things for a soup', 'si está en el mercado y pregunta qué más falta para la sopa, está comprando lo que la sopa lleva.', [
      ['con', 'Gloria is at home now', 'la oración 1 dice que está en el mercado.'],
      ['mun', 'Soup is the family\'s favorite meal', 'el mensaje no dice qué les gusta más.'],
    ]),
    Q(D('Library quiet zone', ['puerta', 'Puerta de la sala de lectura', 'la biblioteca', 'los lectores'], [
      'Phones on silent, please.',
      'Other people are reading.',
    ]), null, 'Phone sounds could bother readers', 'si pide silencio en el celular porque otros leen, el sonido los molestaría.', [
      ['alc', 'Phones are never allowed in the library', 'pide ponerlos en silencio, no prohíbe traerlos.'],
      ['cau', 'Someone\'s phone rang yesterday', 'el aviso no cuenta nada de ayer.'],
    ]),
    Q(D('Mensaje de Ángel', ['mensaje', 'Chat de 4.º A', 'Ángel'], [
      'My mom bought me new football shoes.',
      'My old ones had holes.',
    ]), null, 'Ángel\'s old shoes were in bad condition', 'si tenían huecos, estaban en mal estado.', [
      ['ext', 'Ángel will play in a big tournament', 'el mensaje no habla de un campeonato.'],
      ['cau', 'His mom rewarded him for a goal', 'la oración 2 da otra razón: las viejas tenían huecos.'],
    ]),
  ];
  const L3_5 = [
    Q(D('Mensaje de Nelly', ['mensaje', 'Chat de 5.º B', 'Nelly'], [
      'My grandmother is in the hospital.',
      'I will visit her after school, so I can\'t come to practice.',
    ]), null, 'Nelly\'s practice is after school', 'si la visita después de clases no la deja ir al entrenamiento, el entrenamiento también es después de clases.', [
      ['ext', 'Nelly\'s grandmother is very sick', 'el mensaje no dice qué tan grave está.'],
      ['cau', 'Her grandmother fell in the market', 'el mensaje no dice por qué está en el hospital.'],
      ['mun', 'Hospitals let visitors in only at night', 'el mensaje no habla de horarios del hospital.'],
      ['con', 'Nelly will go to practice after school', 'la oración 2 dice que no podrá ir.'],
    ]),
    Q(D('Snack sale', ['mural', 'Mural del colegio, en Juliaca', 'los alumnos de 5.º', 'todo el colegio'], [
      'We are selling cakes and juice at break time.',
      'The money is for our graduation trip.',
    ]), SUGIERE, 'The students need money for their trip', 'si venden para juntar dinero para el viaje, les falta dinero para él.', [
      ['ext', 'The trip will be to Cusco', 'el aviso no dice adónde es el viaje.'],
      ['alc', 'Every student must buy a cake', 'el aviso ofrece; no obliga.'],
      ['cau', 'They sell cakes because the school asked them', 'el aviso no dice quién lo decidió.'],
      ['con', 'The money is for new books', 'la oración 2 dice que es para el viaje.'],
    ]),
    Q(D('Mensaje de Jorge', ['mensaje', 'Chat del barrio', 'Jorge'], [
      'The lights went out at 7:00.',
      'We had dinner with candles.',
    ]), null, 'There was no electricity at dinnertime', 'si se fue la luz a las 7:00 y cenaron con velas, no había electricidad en la cena.', [
      ['cau', 'The lights went out because of a storm', 'el mensaje no da la causa.'],
      ['ext', 'The whole city was dark for days', 'el mensaje habla de esa noche.'],
      ['mun', 'Candles are dangerous at home', 'puede ser cierto; el mensaje no lo dice.'],
      ['con', 'They had dinner with the lights on', 'la oración 2 dice que cenaron con velas.'],
    ]),
    Q(D('Exam day', ['folleto', 'Folleto del examen de admisión', 'la universidad', 'los postulantes'], [
      'Doors close at 7:30.',
      'After that time, no one can enter.',
    ]), null, 'Nobody arriving at 7:45 can take the exam', 'si a las 7:30 cierran y después nadie entra, a las 7:45 ya no se puede rendir.', [
      ['ext', 'The exam lasts four hours after the doors close', 'el folleto no dice cuánto dura.'],
      ['alc', 'Every applicant arrives before 7:00', 'el folleto no dice a qué hora llegan todos.'],
      ['cau', 'They close early because of past problems', 'el folleto no da la razón.'],
      ['mun', 'Exams are always very hard', 'el folleto no habla de la dificultad.'],
    ]),
    Q(D('Mensaje de Rubén', ['mensaje', 'Chat de los primos', 'Rubén'], [
      'I forgot my keys inside the house.',
      'Nobody is home until six, so I am at my neighbor\'s.',
    ]), null, 'Rubén could not get into his house', 'sin llaves y sin nadie en casa hasta las seis, no pudo entrar.', [
      ['cau', 'Rubén forgot his keys because he was in a hurry', 'el mensaje no dice por qué las olvidó.'],
      ['ext', 'Rubén\'s neighbor is his best friend', 'el mensaje no dice qué relación tienen.'],
      ['con', 'Rubén is inside his house now', 'la oración 2 dice que está donde su vecino.'],
      ['alc', 'Rubén always forgets his keys', 'el mensaje habla de esta vez.'],
    ]),
  ];

  const P_5 = piezas(I5, L1_5, L2_5, L3_5, ['B', 'C', 'A', 'B', 'C'], ['C', 'D', 'E', 'A', 'B'], 20, RES_5, AHORA_5);
  const inferIdea = {
    id: 'infer',
    titulo: 'Lo que el texto sugiere',
    pregunta: '¿Qué se puede inferir de un texto en inglés sin decir de más?',
    temas: ['Lo que el texto dice y lo que no'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El mensaje de Mayra', texto: 'Mayra escribió este mensaje en el chat de su salón la mañana de la feria del libro. Lo escribió en inglés.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(FERIA), estado: {} } },
        { titulo: 'Lo que no se escribe', texto: 'Muchas preguntas en inglés piden lo que el texto da a entender: «What can be inferred?», «What does the text suggest?». La respuesta no está escrita, pero sale de juntar oraciones del texto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una de las cuatro conclusiones. Verás qué oraciones usa y si sale del texto o va más lejos.' },
      ],
    },
    actividad: 'Probar cuatro conclusiones sobre el mensaje de Mayra y ver cuál sale de sus oraciones.',
    aprendizaje: 'Se infiere lo que sale de juntar oraciones del texto, no lo que suena posible ni una causa que no da.',
    ejemplos: P_5.ejemplos,
    juega: JUEGO_5,
    predice: prediceDe(P5, 'Esta nota está pegada en la puerta del refrigerador. What can be inferred from the note?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', c3: 'i' }, fondo: true }, 'Coincide: deja el almuerzo listo y llega a las siete. A la hora del almuerzo no está en casa.'),
    mira: {
      haz: ['Lee la 3', 'Junta la 1 con la 3'],
      datos: figDoc(NOTA),
      voz: 'Junta dos oraciones; no agregues causas.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La oración 1 dice que el almuerzo ya está en el refrigerador, y la 2, cómo calentarlo. Quien escribe la nota no va a servirlo ella misma.',
          ecuacion: [cubre('1'), ': lunch in the fridge'] },
        { estado: marcar(['s1', 's3'], 'i', { nuevo: ['s3'] }), texto: 'La oración 3 dice que llega a las siete. Juntas, la 1 y la 3 dan a entender algo que la nota no escribe.',
          ecuacion: [cubre('3'), ': home at seven'] },
        { estado: marcar(['s1', 's3'], 'i'), texto: 'A la hora del almuerzo, mamá no está en casa. Por qué no está, o dónde, la nota no lo dice: eso ya sería ir más lejos.',
          ecuacion: [cubre('1 + 3'), ' → ', justo('not home at lunchtime')] },
      ],
    },
    regla: {
      texto: 'Inferir es sacar algo que el texto no escribe, pero que tiene que ser cierto si sus oraciones lo son. Junta dos oraciones y mira qué sale. Lo que solo suena posible, lo que tú sabes de la vida o una causa que el texto no da van más lejos. Una conclusión que choca con una oración tampoco vale.',
      ecuacion: [cubre('oración + oración'), ' → ', justo('lo que se infiere')],
      voz: 'Si el texto no lo sostiene, va más lejos.',
      condicion: 'puedes nombrar las oraciones de las que sale; si la conclusión necesita algo que el texto no da, va más lejos.',
      dibujo: fig(figDoc(NOTA), { marcas: { s1: 'i', s3: 'i' }, fondo: true }),
    },
    resuelve: P_5.resuelve,
    ahoraTu: P_5.ahoraTu,
  };

  // ---------- Glosario: los términos que estrena cada idea ----------
  // No se repiten términos que ya define el curso («contexto», «idea principal», «resumen», «propósito», «inferencia»,
  // «afirmación», «detalle»): los de aquí son las palabras inglesas del examen y su versión española cuando no existe.
  const G_1 = [
    { termino: 'cognado', def: 'Palabra inglesa que se parece a una española y significa lo mismo.',
      simple: 'Una palabra inglesa que se parece al español y dice lo mismo.',
      ejemplos: ['«Important» es importante: es un cognado.', '«Animal», «music» y «hospital» son cognados.', 'Un cognado se reconoce sin diccionario, pero conviene probarlo en la oración.'],
      formas: ['cognado', 'cognados'], ver: ['falso amigo'] },
    { termino: 'falso amigo', def: 'Palabra inglesa que se parece a una española pero significa otra cosa.',
      simple: 'Una palabra inglesa que se parece al español y dice otra cosa.',
      ejemplos: ['«Library» es biblioteca, no librería.', '«Soap» es jabón, no sopa.', '«Carpet» es alfombra, no carpeta.'],
      formas: ['falso amigo', 'falsos amigos'], ver: ['cognado'] },
  ];
  const G_2 = [
    { termino: 'tiempo del verbo', def: 'La forma del verbo que dice cuándo ocurre algo: antes, ahora o después.',
      simple: 'La forma del verbo que dice si algo pasó, pasa o pasará.',
      ejemplos: ['«Walk» es presente; «walked», pasado; «will walk», futuro.', '«She lives in Puno» habla de ahora.', '«They played yesterday» habla de algo que ya pasó.'],
      ver: ['used to'] },
    { termino: 'used to', def: 'Expresión inglesa que, delante de un verbo, cuenta una costumbre del pasado que ya no ocurre.',
      simple: 'Lo que se hacía antes y ya no se hace.',
      ejemplos: ['«We used to live near the lake»: antes vivíamos cerca del lago.', '«I used to play the flute»: antes tocaba la flauta.', 'Con un verbo detrás, «used to» no es «usar».'],
      ver: ['tiempo del verbo'] },
    { termino: 'a few', def: 'Expresión inglesa que dice «unos cuantos»: pocos, pero algunos sí. Sin la «a», «few» subraya lo poco: casi ninguno.',
      simple: 'Unos cuantos; sin la «a», casi ninguno.',
      ejemplos: ['«A few friends came»: vinieron unos cuantos amigos.', '«Few friends came»: casi nadie vino.', 'La «a» cambia el tono: algunos o casi ninguno.'],
      formas: ['a few'], ver: ['tiempo del verbo'] },
  ];
  const G_3 = [
    { termino: 'main idea', def: 'En inglés, la idea principal: lo que el texto entero dice de su tema, cubriendo todas sus partes.',
      simple: 'Lo que dice el texto entero, en una oración.',
      ejemplos: ['«Our class cleaned the park and planted trees» puede ser la main idea de un mensaje.', 'Un detalle del texto no es su main idea.', 'La main idea cubre todas las oraciones.'],
      ver: ['summary', 'purpose'] },
    { termino: 'summary', def: 'En inglés, el resumen: una versión breve que conserva lo esencial del texto sin listar detalles.',
      simple: 'El texto dicho en corto, con lo esencial.',
      ejemplos: ['Un buen summary junta las partes en una o dos oraciones.', 'Listar tres tareas no es un summary.', '«Best summary of the text» pide el mejor resumen.'],
      ver: ['main idea'] },
    { termino: 'purpose', def: 'En inglés, el propósito: para qué se escribió el texto, como informar, invitar, pedir o avisar un cambio.',
      simple: 'Para qué se escribió el texto.',
      ejemplos: ['El purpose de un afiche de partido es invitar a verlo.', 'Un aviso de objeto perdido busca a su dueño.', '«To inform», «to invite» y «to ask» son purposes comunes.'],
      formas: ['purpose', 'purposes'], ver: ['main idea'] },
  ];
  const G_4 = [
    { termino: 'statement', def: 'Afirmación sobre un texto que se compara con él para decidir si es true, false o not stated.',
      simple: 'Una frase sobre el texto que tienes que juzgar.',
      ejemplos: ['«Rosa lives in Lima» es un statement sobre la página de Rosa.', 'Cada statement se compara con las oraciones del texto.', 'Un statement puede decir lo mismo que el texto con otras palabras.'],
      formas: ['statement', 'statements'], ver: ['not stated'] },
    { termino: 'not stated', def: 'Lo que el texto no dice ni niega: no se puede marcar como true ni como false.',
      simple: 'Lo que el texto no dice ni niega.',
      ejemplos: ['«Luis has a bike» es not stated si el texto solo habla de su colegio.', 'Que algo no se mencione no lo vuelve falso.', 'Lo not stated queda abierto.'],
      ver: ['statement', 'according to the text'] },
    { termino: 'according to the text', def: 'Frase inglesa que quiere decir «según el texto»: vale solo lo que dicen sus oraciones.',
      simple: 'Según el texto, no según lo que tú sabes.',
      ejemplos: ['«According to the text, where does Rosa live?» se responde con una oración del texto.', 'Lo que sabes del tema no cuenta.', 'También se dice «according to the sign» o «according to the message».'],
      formas: ['according to the text', 'according to'], ver: ['statement'] },
  ];
  const G_5 = [
    { termino: 'infer', def: 'Verbo inglés que pide sacar algo que el texto no escribe, pero que sale de juntar sus oraciones.',
      simple: 'Sacar lo que el texto da a entender.',
      ejemplos: ['«What can be inferred?» pide lo que sale del texto sin estar escrito.', 'Si la tienda cierra a las 6:00 y llegas a las 7:00, se infiere que la encuentras cerrada.', 'Lo que solo suena posible no se infiere.'],
      formas: ['infer', 'inferred'], ver: ['suggest', 'most likely'] },
    { termino: 'suggest', def: 'Verbo inglés: dar a entender algo sin decirlo con todas las palabras.',
      simple: 'Dar a entender algo sin decirlo.',
      ejemplos: ['«What does the text suggest?» pide lo que da a entender.', '«Bring an umbrella» sugiere que puede llover.', 'Lo que un texto sugiere sale de sus oraciones.'],
      formas: ['suggest', 'suggests'], ver: ['infer'] },
    { termino: 'most likely', def: 'Expresión inglesa: lo más probable según lo que dice el texto, no según lo que uno cree.',
      simple: 'Lo más probable, según el texto.',
      ejemplos: ['«Who is most likely the writer?» pide al autor más probable.', 'La respuesta most likely se apoya en una oración.', 'Lo que tú harías no es lo most likely.'],
      ver: ['infer'] },
  ];

  // ---------- Laboratorio: all, some, not all, no (mesa de la idea 4) ----------
  // Los cuantificadores en inglés, todos contra todos. La casilla la calcula el código recorriendo los tres mundos
  // posibles (caminan todos, caminan algunos, no camina ninguno): el statement es true si vale en todos los mundos donde
  // vale el texto, false si no vale en ninguno y not stated si en unos sí y en otros no. Se supone que hay estudiantes.
  // Pasa de rv-texto a rv-soporte (paleta de lectura): conserva su id, sus controles (t, a) y sus invitaciones.
  const CUANT = [
    { valor: 'all', texto: 'All', frase: 'All the students walk to school.', mundos: ['todos'] },
    { valor: 'some', texto: 'Some', frase: 'Some students walk to school.', mundos: ['todos', 'parte'] },
    { valor: 'notall', texto: 'Not all', frase: 'Not all the students walk to school.', mundos: ['parte', 'ninguno'] },
    { valor: 'no', texto: 'No', frase: 'No students walk to school.', mundos: ['ninguno'] },
  ];
  const MUNDOS = ['todos', 'parte', 'ninguno'];
  const CASILLA = { stated: 'True: it says so', follows: 'True: it follows', false: 'False', notstated: 'Not stated' };
  function casillaCuant(tv, av) {
    const T = CUANT.find(q => q.valor === tv), A = CUANT.find(q => q.valor === av);
    const posibles = MUNDOS.filter(m => T.mundos.includes(m)), si = posibles.filter(m => A.mundos.includes(m)).length;
    if (tv === av) return 'stated';
    if (si === posibles.length) return 'follows';
    return si === 0 ? 'false' : 'notstated';
  }
  const figCuant = (tv, av) => ({ soporte: 'cuaderno', lugar: 'Cuaderno de inglés', hojas: [{ id: 'ck', titulo: 'The text says one of these',
    oraciones: CUANT.map(q => ({ id: q.valor, t: q.frase })) }], frase: { etiqueta: 'Statement', t: CUANT.find(q => q.valor === av).frase } });
  const mesaCuant = {
    id: 'cuantificadores', titulo: 'All, some, not all, no', pieza: 'rv-soporte',
    consigna: 'Elige lo que dice el texto y el statement. Mira en qué casilla cae cada par: true, false o not stated.',
    voz: '«Some» deja abierto si son todos.',
    leyenda: [{ s: cubre('turquesa'), t: 'lo que dice el texto' }, { s: prop('naranja'), t: 'un statement que choca' }, { s: justo('violeta'), t: 'un statement true' }],
    controles: [
      { id: 't', etiqueta: 'Text', opciones: CUANT.map(q => ({ valor: q.valor, texto: q.texto })) },
      { id: 'a', etiqueta: 'Statement', opciones: CUANT.map(q => ({ valor: q.valor, texto: q.texto })), inicio: 'all' },
    ],
    dibujo: val => {
      const k = casillaCuant(val.t, val.a), marcas = { [val.t]: 'i' };
      if (k === 'false') marcas.frase = 'o'; else if (k !== 'notstated') marcas.frase = 'f';
      return { datos: figCuant(val.t, val.a), estado: Object.assign({ marcas, fondo: true }, k === 'notstated' ? { tenue: ['frase'] } : {}) };
    },
    lectura: val => {
      const k = casillaCuant(val.t, val.a), fn = k === 'false' ? prop : k === 'notstated' ? (t => t) : justo;
      return [cubre(CUANT.find(q => q.valor === val.t).texto), ' → ', CUANT.find(q => q.valor === val.a).texto, ': ', fn(CASILLA[k])];
    },
    // Invitaciones: cada logrado pide la casilla a casillaCuant(), la misma cuenta de mundos que pinta la tarjeta.
    invitaciones: [
      { texto: 'Consigue un statement que el texto vuelva false.',
        logrado: val => casillaCuant(val.t, val.a) === 'false',
        bien: 'El texto lo contradice: no hay ningún caso posible donde valgan los dos.' },
      { texto: 'Haz que el statement se deduzca sin estar escrito en el texto.',
        logrado: val => casillaCuant(val.t, val.a) === 'follows',
        bien: 'No está escrito, pero se sigue: si caminan todos, caminan algunos.' },
      { texto: 'Busca un par que quede not stated.',
        logrado: val => casillaCuant(val.t, val.a) === 'notstated',
        bien: 'El texto deja las dos puertas abiertas. No podemos saberlo con este texto.' },
      { texto: 'Guarda dos casos con el mismo statement y casillas distintas.',
        logrado: (val, guardados) => guardados.some(g => g.a === val.a && g.t !== val.t && casillaCuant(g.t, g.a) !== casillaCuant(val.t, val.a)),
        bien: 'El statement no cambió; cambió lo que dice el texto. Eso decide.' },
    ],
  };

  return {
    unidad: 'razonamiento-verbal.lectura-en-ingles',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    letras: {},
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/lectura-en-ingles.js'],
    historia: {
      texto: 'En 2001, el Consejo de Europa publicó el Marco común europeo de referencia para las lenguas. Describe lo que una persona puede hacer con un idioma, no solo qué gramática sabe, y después se amplió con descriptores nuevos. Entender la idea de un aviso y ubicar un dato son tareas distintas.',
      pregunta: '¿Entender cada palabra es entender el texto?',
      fuente: { titulo: 'Council of Europe: Common European Framework of Reference for Languages: Learning, Teaching, Assessment (Cambridge University Press, 2001)', url: 'https://archive.org/details/commoneuropeanfr0000unse' },
    },
    glosario: [...G_1, ...G_2, ...G_3, ...G_4, ...G_5],
    laboratorio: [
      // Las mesas de las ideas 1, 3, 4 y 5 son su juego sin la misión, con retos libres; la idea 2 no trae mesa propia (el
      // lector pone su juego). «cuantificadores» va con la idea 4.
      Object.assign({ id: 'palabras-que-enganan', titulo: 'La palabra en su oración', pieza: 'rv-soporte' }, sinMision(JUEGO_1), { invitaciones: [
        { texto: 'Encuentra una palabra en la que el parecido con el español no engaña.',
          logrado: val => PAL1[val.k].parBien && val.s === 'par', bien: 'Es un cognado: dice lo mismo que la palabra española.' },
        { texto: 'Lee «library» con el sentido que encaja en el aviso.',
          logrado: val => val.k === 1 && val.s === 'otra', bien: 'El club se reúne en la biblioteca del colegio, no en una tienda de libros.' },
        { texto: 'Guarda dos falsos amigos leídos con su sentido correcto.',
          logrado: (val, guardados) => { const fa = x => !PAL1[x.k].parBien && x.s === 'otra'; return fa(val) && guardados.some(g => g.k !== val.k && fa(g)); },
          bien: 'Se parecen al español y dicen otra cosa. El resto de la oración los delata.' },
      ] }),
      Object.assign({ id: 'main-idea', titulo: 'Main idea', pieza: 'rv-soporte' }, sinMision(JUEGO_3), { invitaciones: [
        { texto: 'Halla la propuesta que solo cubre la primera oración.',
          logrado: val => val.p === 'C', bien: 'La C copia el comienzo: deja fuera lo que trae el rincón y lo que pasó.' },
        { texto: 'Encuentra la propuesta que no cubre ninguna oración.',
          logrado: val => val.p === 'D', bien: 'La D serviría para cualquier texto: no dice nada de este folleto.' },
        { texto: 'Guarda dos propuestas que cubran un número distinto de oraciones.',
          logrado: (val, guardados) => guardados.some(g => PROP3[g.p].cubre.length !== PROP3[val.p].cubre.length), bien: 'Cuantas más oraciones cubre sin agregar nada, más cerca está de la main idea.' },
      ] }),
      Object.assign({ id: 'stated-or-not', titulo: 'True, false o not stated', pieza: 'rv-soporte' }, sinMision(JUEGO_4), { invitaciones: [
        { texto: 'Encuentra la oración que contradice al statement.',
          logrado: val => val.k === 'false' && decide4(val), bien: 'La 1 dice Juliaca, no Lima. Esa oración lo vuelve false.' },
        { texto: 'Halla la oración que dice lo mismo que el statement A.',
          logrado: val => val.k === 'stated' && decide4(val), bien: '«I walk to school every morning»: ahí está la evidencia.' },
        { texto: 'Elige el statement que ninguna oración decide.',
          logrado: val => val.k === 'notstated', bien: 'Que no se mencione no lo vuelve falso: es not stated.' },
        { texto: 'Guarda un caso false y uno not stated, y compáralos.',
          logrado: (val, guardados) => (val.k === 'notstated' && guardados.some(g => g.k === 'false')) || (val.k === 'false' && guardados.some(g => g.k === 'notstated')),
          bien: 'Uno choca con una oración; el otro no encuentra ninguna. No son lo mismo.' },
      ] }),
      mesaCuant,
      Object.assign({ id: 'infer', titulo: 'Lo que el texto sugiere', pieza: 'rv-soporte' }, sinMision(JUEGO_5), { invitaciones: [
        { texto: 'Halla la conclusión que inventa una causa.',
          logrado: val => val.c === 'B', bien: 'El texto no dice por qué llegó tarde: la B inventa una causa.' },
        { texto: 'Encuentra la conclusión que choca con una oración.',
          logrado: val => val.c === 'D', bien: 'Si el bus salió hacia la feria, alguien fue: la D choca con la oración 1.' },
        { texto: 'Guarda la conclusión que sale y otra que va más lejos.',
          logrado: (val, guardados) => (val.c === 'A' && guardados.some(g => g.c !== 'A')) || (val.c !== 'A' && guardados.some(g => g.c === 'A')),
          bien: 'Una se apoya en tres oraciones; la otra necesita algo que el texto no da.' },
      ] }),
    ],
    laboratorioIdeas: {
      'palabras-que-enganan': ['palabras-que-enganan'],
      'main-idea': ['main-idea'],
      'stated-or-not': ['stated-or-not'],
      'cuantificadores': ['stated-or-not'],
      'infer': ['infer'],
    },
    ideas: [palabraIdea, pequenasIdea, mainIdea, statedIdea, inferIdea],
  };
});
