/*
 * Teoría de «Textos filosóficos y científicos» (razonamiento-verbal.textos-filosoficos-y-cientificos). Molde:
 * docs/teoria.md y docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 19,
 * docs/plan-calidad.md §7), con docs/etapa19/propuesta-verbal-filosoficos.md como guion (Gerson delegó el criterio y
 * revisa después):
 *   1. texto-cientifico  «Lo observado y lo propuesto»    rehecha (conserva su id)
 *   2. metodo            «La comparación decide»          nueva
 *   3. texto-filosofico  «El sentido que fija el autor»   rehecha (conserva su id)
 *   4. contraejemplo     «El caso que pone a prueba»      nueva
 * Pide «Tipología textual». No usa como términos «tesis», «argumento», «objeción» ni «postura» (Textos argumentativos),
 * «compatible» (Compatibilidad) ni «extrapolar» (Extrapolación): dice «hecho del texto», «hipótesis», «comparar»,
 * «sentido del autor» y «caso que pone a prueba».
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen, un manual, un filósofo ni un científico; los estudios son casos
 * ficticios del Perú. Los hechos reales están solo en «En el mundo» y en la historia, contados con cautela. San Marcos
 * hace a estos textos sus preguntas de siempre (qué se afirma, qué se infiere, qué es incompatible, qué pasaría si…);
 * los niveles 3 siguen esa forma.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: separar en un texto científico lo que se observó de lo que se propone, y decir qué permite concluir su
 *   comparación; en un texto filosófico, aplicar el sentido que el autor da a una palabra y reconocer el caso que pone a
 *   prueba una afirmación general.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: elige una oración y ve si cuenta lo observado o lo propone; arma un estudio y ve si permite
 *   decir la causa; elige un caso y ve si cumple el sentido del autor; elige un caso y ve si pone a prueba la
 *   afirmación, encaja con ella o no la toca.
 *   Orden de atención: 1.º el texto en su soporte · 2.º la oración o el caso marcados · 3.º la lectura.
 *   Estados: lo observado, lo que se cumple o la evidencia (turquesa) · lo propuesto, lo que falla o lo que no alcanza
 *   (naranja) · la respuesta (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia, i (turquesa); lo que falla, se
 * propone sin comprobar o no alcanza, o (naranja); la respuesta, f (violeta). Las marcas van como fondo de la oración
 * entera, sin subrayado. Sin verde ni carmín (la versión anterior los usaba). Lo comprueba
 * textos-filosoficos-y-cientificos.test.js.
 * Códigos (contenido/razonamiento-verbal/codigos.json): RV7, RV8, RV9, RV11, RV33, RV34, RV36, RV42, RV47, RV52, RV56,
 * RV67, RVR2, RVR3 y RVX1, con el sentido que tienen en las otras unidades. Ninguno nuevo: el caso que encaja y se toma
 * como prueba es RVR2 (una posibilidad por una certeza) y el caso de otro grupo es RVX1 (no cumple la condición).
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, y cada trampa es de una familia de error (FAM) con
 * su código. El código comprueba lo que se puede comprobar sin leer (palabras absolutas, topes, familias y códigos sin
 * repetir) y decide los juegos: qué oración cuenta lo observado (idea 1), qué estudio permite decir la causa (idea 2,
 * por tabla), qué caso cumple el sentido del autor (idea 3) y qué caso pone a prueba la afirmación (idea 4). La clave de
 * cada texto se revisó aparte, en la prueba de la unidad, con un juez escrito leyendo los textos.
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Extrapolación) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita: la descartada en naranja y la correcta en violeta. El U+2060 (invisible)
  // evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`textos-filosoficos-y-cientificos: ${m}`); };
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
  // `frase`: la tarjeta de abajo (el caso que se juzga o la respuesta que se juzga en un ejemplo de nivel 1).
  function figTx(tx, pre = 's', frase) {
    const chat = tx.soporte === 'mensaje', ids = idsDe(tx, pre);
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `k${j}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.titulo && !chat ? { titulo: h.titulo } : {}, h.de ? { de: h.de } : {}, h.para && !chat ? { para: h.para } : {}));
    return Object.assign({ soporte: tx.soporte, lugar: tx.lugar, hojas }, frase ? { frase } : {});
  }
  // La hoja del simulacro: el texto (su lugar y su firma arriba) y, al pie, la pregunta y las alternativas.
  function simTx(numero, tx, alts, pregunta, frase) {
    const ids = idsDe(tx, 'h');
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `h${j}`, titulo: `${tx.lugar} · ${tx.nombre}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.de ? { de: h.de } : {}, h.para ? { para: h.para } : {}));
    return Object.assign({ soporte: 'simulacro', numero, hojas, pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) }, frase ? { frase } : {});
  }

  // ---------- Las trampas: quince familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí; vale para toda pregunta de la familia).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    hip: { cod: 'RV52', abre: 'Es cierto que el texto habla de eso', trampa: 'repite lo que el texto propone, pero lo da por comprobado.' },
    func: { cod: 'RV42', abre: 'Bien que buscaste la respuesta en el texto', trampa: 'sale del texto, pero esa oración cumple otra función: cuenta lo que se vio, no lo que se propone.' },
    cau: { cod: 'RV47', abre: 'Es cierto que las dos cosas aparecen juntas', trampa: 'junta dos hechos del texto, pero pone entre ellos una causa que el estudio no puede probar.' },
    falta: { cod: 'RV67', abre: 'Es cierto que el estudio midió algo', trampa: 'da el estudio por bueno, pero le falta algo indispensable para concluir eso.' },
    abs: { cod: 'RV11', abre: 'Bien que partiste de lo que dice el texto', trampa: 'parte del texto, pero lo estira a todos, a siempre o a nunca.' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser', trampa: 'suena lógica, pero agrega algo que el texto no dice.' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso puede pasar en la vida', trampa: 'suena a algo que uno sabe del mundo, pero no sale del texto.' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste agregar nada al texto', trampa: 'parece prudente, pero el texto sí permite responder.' },
    choca: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el texto', trampa: 'nombra lo mismo que el texto, pero dice lo contrario de lo que el texto dice.' },
    comun: { cod: 'RV33', abre: 'Es cierto que esa idea aparece en el texto', trampa: 'está en el texto, pero es la idea de todos los días que el autor cita para dejarla de lado.' },
    ejem: { cod: 'RV56', abre: 'Es cierto que eso podría ser un caso', trampa: 'da un caso posible, pero lo que se pide es el sentido que fija el autor.' },
    no: { cod: 'RV36', abre: 'Es cierto que el texto no nombra ese caso', trampa: 'como el texto no nombra el caso, cree que no se puede decidir, pero el sentido del autor alcanza para decidirlo.' },
    conf: { cod: 'RVR2', abre: 'Es cierto que ese caso no va en contra de la afirmación', trampa: 'se queda con un caso que encaja, pero un caso que encaja no la vuelve segura para todos.' },
    otro: { cod: 'RVX1', abre: 'Es cierto que ese caso parece ir en contra', trampa: 'parece ir en contra, pero no cumple la condición de la afirmación: ella no habla de él.' },
    inv: { cod: 'RVR3', abre: 'Es cierto que el caso tiene que ver con la afirmación', trampa: 'usa la afirmación, pero la lee al revés, del resultado a la condición.' },
  };
  // Palabras que fijan el alcance o la seguridad: si una trampa que generaliza no trae una que el texto (con su caso)
  // no tenga, no es de su familia; si la respuesta trae una que el texto no tiene, dice más de lo que el texto dice.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'solo', 'únicamente', 'seguro', 'seguridad', 'certeza', 'único', 'única', 'cualquier', 'cualquiera'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const absNuevas = (frase, base) => { const p = palabrasDe(frase), t = palabrasDe(base); return ABS.filter(w => p.has(w) && !t.has(w)); };

  // Q(tx, caso, bien, porque, malas, preg): una pregunta. caso: el caso que se juzga (una oración) o null. malas =
  // [[familia, texto, por]]: `por` dice, contra el texto, por qué esa lectura no sirve (termina en punto y no lleva
  // «pero»: la explicación ya lo pone). preg: la clave de otra pregunta de la idea (I.otras), si no es la de siempre.
  function Q(tx, caso, bien, porque, malas, preg) {
    const dd = `«${tx.nombre}»`, base = `${todoTx(tx)} ${caso || ''}`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (caso && !/^\p{Lu}.*\.$/u.test(caso)) falla(`${dd}: el caso empieza en mayúscula y termina en punto`);
    if (absNuevas(bien, base).length) falla(`${dd}: la buena trae «${absNuevas(bien, base)}», que el texto no tiene`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    if (new Set(fams.map(f => (FAM[f] || {}).cod)).size !== fams.length) falla(`${dd}: dos trampas con el mismo código`);
    for (const [f, t, por, propio] of malas) {
      if (!FAM[f]) falla(`${dd}: familia ${f}`);
      if (propio && (typeof propio !== 'object' || Object.keys(propio).some(k => !['abre', 'trampa'].includes(k)))) falla(`${dd}: lo propio de «${t}» es { abre, trampa }`);
      if (!/\.$/.test(por) || /(^|[^\p{L}])pero([^\p{L}]|$)/u.test(por)) falla(`${dd}: el porqué de «${t}» termina en punto y no lleva «pero»`);
      if (palabras(`${FAM[f].abre}, pero ${por}`) > 40) falla(`${dd}: el porqué de «${t}» pasa de 40 palabras con su comienzo`);
      if (f === 'abs' && !absNuevas(t, base).length) falla(`${dd}: «${t}» (abs) sin una palabra absoluta que el texto no tenga`);
      if (f === 'nada' && !/nada|no se sabe|no se puede/i.test(t)) falla(`${dd}: «${t}» (nada) sin «nada», «no se sabe» ni «no se puede»`);
    }
    if (!/\.$/.test(porque) || palabras(porque) > 38) falla(`${dd}: el porqué de la buena`);
    return { tx, caso, bien, porque, preg, malas: malas.map(([f, t, por, propio]) => Object.assign({ f, t, por, cod: FAM[f].cod }, propio)) };
  }
  // Una trampa puede traer su comienzo o su «La trampa» propios ({ abre, trampa }) cuando los de su familia no le calzan.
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
  // Los descartes de las incorrectas, por su letra, en una o dos líneas.
  function descartes(alts) {
    const ms = alts.filter(a => !a.bien).map(a => [mala(a.L), `: ${may(a.m.por)}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? [' ', ...x] : x));
    return ms.length > 2 ? [junta(ms.slice(0, 2)), junta(ms.slice(2))] : [junta(ms)];
  }

  // ---------- Los ejemplos y las hojas, iguales en las cuatro ideas ----------
  // I = { id, etq: el rótulo de la tarjeta del caso, preg: la pregunta de siempre, si: lo que dice la respuesta de la
  // buena, otras: { clave: { preg, si } } (otras preguntas de la idea), pide, reglaCorta, datos, vozAhora }.
  const casoDe = (I, q) => (q.caso ? { etiqueta: I.etq, t: q.caso } : null);
  // q.preg es la clave de otra pregunta de la idea, o { k, preg }: esa misma pregunta con otra palabra (idea 3).
  const otraDe = (I, q) => (!q.preg ? null : typeof q.preg === 'object' ? Object.assign({}, I.otras[q.preg.k], { preg: q.preg.preg }) : I.otras[q.preg]);
  const pregDe = (I, q) => (otraDe(I, q) || I).preg;
  const siDe = (I, q) => (otraDe(I, q) || I).si;
  const conCaso = (I, q) => (q.caso ? `${I.etq}: «${q.caso}» ` : '');
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.bien;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${conCaso(I, q)}${pregDe(I, q)} ¿Sirve la respuesta de abajo? ¿Por qué?`,
      figura: fig(figTx(q.tx, 's', { etiqueta: 'Respuesta', t }), {}),
      solucion: [{ texto: m ? [justo('No'), `. ${may(m.por)}`] : [justo('Sí'), `. ${may(q.porque)}`] }],
      respuesta: [justo(m ? 'No' : 'Sí')],
    };
  }
  function ejemplo2(I, q, L) {
    const alts = alternativas(q, 3, L), primera = alts.find(a => !a.bien);
    return {
      nivel: 2, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${pregDe(I, q)}`,
      alternativas: alts.map(a => a.t),
      figura: fig(figTx(q.tx, 's', casoDe(I, q)), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${primera.m.trampa || FAM[primera.m.f].trampa}`] }, ...descartes(alts.filter(a => a !== primera)).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(siDe(I, q))],
    };
  }
  function ejemplo3(I, q, L, num) {
    const alts = alternativas(q, 5, L);
    return {
      nivel: 3, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `Pregunta ${num} del simulacro. ${pregDe(I, q)}`,
      alternativas: alts.map(a => a.t),
      figura: fig(simTx(num, q.tx, null, null, casoDe(I, q)), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(siDe(I, q))],
    };
  }
  // «Así se resuelve»: la hoja del simulacro, paso a paso.
  function resuelveDe(I, R) {
    const q = R.q, alts = alternativas(q, 5, R.L), ds = descartes(alts);
    const preg = `${conCaso(I, q)}${pregDe(I, q)}`, sop = simTx(R.n, q.tx, alts.map(a => a.t), preg);
    const h = q.tx.hojas[0], quien = `Lo escribe ${h.de}${h.para ? `, para ${h.para}` : ''}.`;
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${preg}`, datos: I.datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', siDe(I, q)],
      pasos: [
        { tipo: 'pide', texto: (otraDe(I, q) || I).pide },
        { tipo: 'datos', texto: `«${q.tx.nombre}»: ${q.tx.lugar.replace(/^./, c => c.toLowerCase())}. ${quien}${q.caso ? ` ${I.etq}: «${q.caso}»` : ''}` },
        { tipo: 'regla', texto: I.reglaCorta },
        { tipo: 'aplica', texto: ds[0] },
        { tipo: 'aplica', texto: ds[1] },
        { tipo: 'sentido', texto: [buena(R.L), `: ${may(q.porque)}`],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.bien).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el texto en su soporte (con su caso, si lo tiene), la buena y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${q.tx.nombre}». ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: figTx(q.tx, 's', casoDe(I, q)), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(siDe(I, q))] },
    };
  }
  // Las piezas de una idea a partir de sus listas: 5 + 5 + 5 ejemplos, 4 hojas y 6 casos de «Ahora tú».
  const GIRO = { 'texto-cientifico': 0, metodo: 1, 'texto-filosofico': 2, contraejemplo: 3 };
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
      // Cada idea abre en otra hoja (16, 17, 18, 19), para que la primera no sea siempre la 16.
      resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(I, res[(s + GIRO[I.id]) % res.length]); } },
      ahoraTu: { pieza: 'rv-soporte', voz: I.vozAhora, generar(s) { return ahoraDe(I, AHO[s % AHO.length], s); } },
    };
  }
  // La Predice de una idea (sin Datos): la buena y tres trampas, con el texto en su soporte y su caso.
  function prediceDe(I, q, pregunta, voz, revelar, coincide) {
    const d = figTx(q.tx, 'c', casoDe(I, q));
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(d), revelar: fig(d, revelar), coincide };
  }

  // ---------- Idea 1: lo observado y lo propuesto (rehecha, etapa 19) ----------
  // En un texto científico, lo que se vio, se contó o se midió es un hecho del texto; lo que se propone para explicarlo
  // es una hipótesis, y se reconoce por sus marcas («quizá», «podría», «creemos») o porque el texto dice que falta
  // comprobarlo. Dos preguntas: qué da por comprobado (la de siempre) y qué propone sin comprobar (H).
  const I1 = {
    id: 'texto-cientifico', etq: 'Caso', preg: '¿Qué presenta el texto como comprobado?', si: 'es lo que el texto da por comprobado',
    otras: { H: { preg: '¿Qué presenta el texto como una explicación todavía no comprobada?', si: 'es lo que el texto propone sin comprobar',
      pide: 'Piden la explicación que el texto propone sin haberla comprobado: hay que separar lo que se vio de lo que se cree que lo explica.' } },
    vozAhora: 'Otro estudio. ¿Qué se vio, y qué se cree que lo explica?',
    pide: 'Piden lo que el texto da por comprobado: lo que se vio, se contó o se midió, no lo que se cree que lo explica.',
    reglaCorta: 'Lo que se vio, se contó o se midió es un hecho del texto. Lo que se propone para explicarlo, con «quizá», «creemos» o «podría», es una hipótesis.',
    datos: ['Observación: lo que se vio, se contó o se midió; el texto la cuenta como un hecho.', 'Hipótesis: explicación propuesta que todavía no se comprobó; suele ir con «quizá», «podría» o «creemos».'],
  };

  // El juego: el cuaderno del club de ciencias, con tres oraciones que cuentan lo que se vio y una que propone.
  const CUADERNO = T('Las lombrices del biohuerto', ['cuaderno', 'Cuaderno del club de ciencias de Juli', 'el club de ciencias', 'la profesora de Ciencias'], [
    'En marzo contamos 40 lombrices en un metro cuadrado del biohuerto.',
    'En mayo, en el mismo lugar, contamos 12.',
    'Con un termómetro medimos que en mayo la tierra estaba más fría.',
    'Quizá el frío hizo que las lombrices bajaran a más profundidad.',
  ]);
  // Qué hace cada oración y qué palabra lo avisa (o: observa; p: propone).
  const PARTES_1 = { 1: ['o', '«contamos»'], 2: ['o', '«contamos»'], 3: ['o', '«medimos»'], 4: ['p', '«quizá»'] };
  const JUEGO_1 = {
    consigna: 'El club de ciencias de Juli anota en su cuaderno lo que pasa con las lombrices. Elige una oración y mira qué hace.',
    mision: { texto: 'Encuentra la oración que propone una explicación sin darla por comprobada.', logrado: val => PARTES_1[val.k][0] === 'p',
      bien: 'La 4: «quizá» avisa que el frío es una explicación propuesta, no algo que se vio.' },
    voz: '¿Esta oración cuenta lo que se vio, o propone por qué pasó?',
    leyenda: [{ s: cubre('turquesa'), t: 'lo que el texto cuenta como observado' }, { s: prop('naranja'), t: 'lo que propone sin comprobar' }],
    controles: [{ id: 'k', etiqueta: 'Oración', opciones: [1, 2, 3, 4].map(k => ({ valor: k, texto: `${k}` })), inicio: 1 }],
    dibujo: val => ({ datos: figTx(CUADERNO), estado: marcar([`s${val.k}`], PARTES_1[val.k][0] === 'o' ? 'i' : 'o') }),
    lectura: val => (PARTES_1[val.k][0] === 'o' ? [cubre('Observado'), `: lo avisa ${PARTES_1[val.k][1]}.`] : [prop('Propuesto'), `: lo avisa ${PARTES_1[val.k][1]}.`]),
    minimo: 3,
  };

  // La predicción: un mural con lo contado, lo que se cree y un plan para comprobarlo. El juego no tenía plan.
  const VICUNAS = T('Las vicuñas de la pampa', ['mural', 'Mural del puesto de guardaparques', 'los guardaparques', 'los visitantes'], [
    'Este año contamos 300 vicuñas en la pampa; el año pasado fueron 240.',
    'Creemos que la lluvia dio más pasto y por eso nacieron más crías.',
    'El próximo año contaremos las crías para comprobarlo.',
  ]);
  const P1 = Q(VICUNAS, null, 'Que este año hubo más vicuñas que el anterior',
    'la 1 cuenta lo que se contó: 300 vicuñas este año y 240 el anterior. Eso es lo observado.', [
      ['hip', 'Que la lluvia hizo nacer más crías este año', 'la 2 empieza con «creemos»: es una explicación propuesta, y la 3 dice que falta comprobarla.'],
      ['ext', 'Que las crías de este año ya fueron contadas', 'la 3 dice que las contarán el próximo año: eso todavía no se hizo.'],
      ['nada', 'Nada todavía: todo el mural son ideas sin comprobar', 'la 1 no adivina nada: cuenta las vicuñas que se contaron en la pampa.'],
    ]);

  // Ejemplos de nivel 1 (juzgar una respuesta): [pregunta, lo que se muestra: 'c' o la familia de la trampa].
  const L1_1 = [
    [Q(T('El agua del pozo', ['cuaderno', 'Cuaderno del club de ciencias de Ayaviri', 'el club de ciencias', 'la profesora de Ciencias'], [
      'En agosto, el agua del pozo del colegio bajó 40 centímetros.', 'Podría deberse a que en agosto casi no llueve.',
    ]), null, 'Que en agosto el agua del pozo bajó', 'la 1 cuenta una medida: el agua bajó 40 centímetros en agosto. Eso se midió.', [
      ['hip', 'Que la falta de lluvia hizo bajar el pozo', 'la 2 empieza con «podría»: propone una causa, no la comprueba.'],
      ['abs', 'Que el pozo baja todos los meses del año', 'la medida es de agosto; de los otros meses el cuaderno no dice nada.'],
    ]), 'hip'],
    [Q(T('Las abejas del huerto', ['mural', 'Mural del biohuerto de Lampa', 'los alumnos de 4.º', 'todo el colegio'], [
      'Desde que sembramos flores, vemos más abejas en el huerto.', 'Una explicación posible es que las flores les dan alimento.',
    ]), null, 'Que ahora ven más abejas en el huerto', 'la 1 cuenta lo que ven los alumnos: más abejas desde que hay flores.', [
      ['hip', 'Que las flores alimentan a las abejas del huerto', '«una explicación posible» avisa que la 2 propone, no comprueba.'],
      ['nada', 'Nada: el mural solo trae ideas sin comprobar', 'la 1 no adivina: cuenta lo que vieron en el huerto.'],
    ]), 'c'],
    [Q(T('La masa del pan', ['cuaderno', 'Cuaderno de la panadería escolar', 'el taller de panadería', 'los alumnos del taller'], [
      'La masa que reposó cerca del horno subió el doble.', 'La que quedó junto a la puerta casi no subió.', 'Creemos que el calor ayuda a la levadura.',
    ]), null, 'Que el calor ayude a la levadura', 'la 3 empieza con «creemos»: propone una explicación de lo que vieron en las masas.', [
      ['func', 'Que la masa cerca del horno subió el doble', 'eso se vio: es lo que cuenta la 1, no lo que se propone.'],
      ['hip', 'Que está comprobado que el calor ayuda a la levadura', 'la 3 dice «creemos»: nadie lo comprobó todavía.'],
    ], 'H'), 'func'],
    [Q(T('Las truchas de las jaulas', ['folleto', 'Folleto de los truchicultores de Chucuito', 'la asociación de truchicultores', 'los socios'], [
      'En las jaulas más hondas, las truchas pesaron más al venderlas.', 'Se cree que allí el agua es más fría y tiene más oxígeno.',
    ]), null, 'Que las truchas de las jaulas hondas pesaron más', 'la 1 cuenta lo que se pesó al vender las truchas.', [
      ['hip', 'Que el agua fría con oxígeno las hizo pesar más', 'la 2 dice «se cree»: es una explicación propuesta.'],
      ['mun', 'Que la trucha de lago es más rica que la de río', 'eso no lo dice el folleto, y no responde la pregunta.'],
    ]), 'c'],
    [Q(T('Las papas y la helada', ['cuaderno', 'Cuaderno del club de ciencias de Ácora', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Las papas tapadas con paja tuvieron menos hojas quemadas por la helada.', 'Quizá la paja guarda el calor de la tierra durante la noche.',
    ]), null, 'Que la paja guarde el calor de la tierra', 'la 2 empieza con «quizá»: propone por qué la paja protegió las papas.', [
      ['func', 'Que las papas tapadas tuvieron menos hojas quemadas', 'eso se observó: es lo que cuenta la 1.'],
      ['nada', 'Nada: todo lo que dice el cuaderno se observó', 'la 2 no cuenta algo que se vio: lo propone con «quizá».'],
    ], 'H'), 'nada'],
  ];
  // Nivel 2: tres alternativas (la buena y las dos primeras trampas).
  const L2_1 = [
    Q(T('La laguna verde', ['mural', 'Mural de la casa comunal de Mañazo', 'la comunidad', 'los comuneros'], [
      'Este verano, el agua de la laguna se puso verde.', 'Medimos el agua: tiene mucho fósforo, como el de los abonos.', 'Podría ser que la lluvia arrastre abono de las chacras.',
    ]), null, 'Que hallaron mucho fósforo en el agua', 'la 2 cuenta una medida: midieron el agua y hallaron mucho fósforo.', [
      ['hip', 'Que la lluvia lleva a la laguna el abono de las chacras', 'la 3 empieza con «podría ser»: lo propone, no lo comprueba.'],
      ['nada', 'Nada: en la laguna no se midió ninguna cosa', 'la 2 dice que midieron el agua y hallaron fósforo.'],
    ]),
    Q(T('Los cuyes del galpón', ['mural', 'Mural de los criadores de cuyes de Taraco', 'la asociación de criadores', 'los socios'], [
      'Los cuyes que comieron alfalfa fresca subieron más de peso que los de pasto seco.', 'Podría ser que la alfalfa fresca tenga más proteína.',
    ]), null, 'Que la alfalfa fresca tenga más proteína', '«podría ser» avisa que la 2 propone una razón de lo que pesaron los cuyes.', [
      ['func', 'Que los cuyes que comieron alfalfa fresca subieron más de peso', 'eso se pesó: es lo que cuenta la 1.'],
      ['hip', 'Que se comprobó que la alfalfa tiene más proteína', 'la 2 dice «podría ser»: nadie midió la proteína.'],
    ], 'H'),
    Q(T('Las ranas del río', ['cuaderno', 'Cuaderno del club de ciencias de Huancané', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Este año escuchamos menos ranas en el río que el año pasado.', 'Una explicación posible es que hubo menos lluvia.', 'Otra es que el río trae más basura.',
    ]), null, 'Que este año se oyeron menos ranas que el año pasado', 'la 1 cuenta lo que escucharon; la 2 y la 3 proponen dos explicaciones distintas.', [
      ['hip', 'Que la basura que trae el río espantó a las ranas', 'la 3 es una de dos explicaciones posibles: ninguna se comprobó.'],
      ['abs', 'Que en el río ya nunca habrá ranas', 'el cuaderno cuenta menos ranas este año; del futuro no dice nada.'],
    ]),
    Q(T('Las semillas remojadas', ['mural', 'Mural del biohuerto de Juliaca', 'los alumnos de 5.º', 'todo el colegio'], [
      'Remojamos semillas de quinua: las de agua tibia brotaron en dos días.', 'Las de agua fría tardaron cinco días.', 'Quizá el agua tibia ablanda antes la cáscara.',
    ]), null, 'Que el calor suavice antes la cubierta de la semilla', 'la 3 empieza con «quizá»: propone por qué brotaron antes las de agua tibia.', [
      ['func', 'Que las semillas que estuvieron en agua tibia brotaron en dos días', 'eso se vio: lo cuenta la 1.'],
      ['ext', 'Que el agua caliente daña las semillas de quinua', 'el mural no dice eso: las de agua tibia brotaron antes.'],
    ], 'H'),
    Q(T('El ruido de la pista', ['mural', 'Mural de la sala de profesores', 'la dirección', 'los profesores'], [
      'En las aulas junto a la pista medimos más ruido que en las del patio.', 'Creemos que el ruido distrae a los alumnos.',
    ]), null, 'Que en las aulas junto a la pista se midió más ruido', 'la 1 cuenta una medida: más ruido en las aulas junto a la pista.', [
      ['hip', 'Que el ruido de la pista distrae a los alumnos', 'la 2 empieza con «creemos»: nadie midió si se distraen.'],
      ['mun', 'Que los buses de la pista tocan mucho el claxon', 'eso puede pasar junto a una pista; el mural no habla de buses.'],
    ]),
  ];
  // Nivel 3: la hoja del simulacro, con la buena y las cuatro trampas.
  const L3_1 = [
    Q(T('El granizo y la quinua', ['folleto', 'Folleto de la cooperativa de Cabana', 'la cooperativa', 'los socios'], [
      'En la parcela con malla, el granizo dañó 10 plantas de cada 100.', 'En la parcela sin malla dañó 45 de cada 100.',
      'Se cree que la malla frena la fuerza de los granos de hielo.', 'El próximo año la probarán en otras tres comunidades.',
    ]), null, 'Que con malla hubo menos plantas dañadas que sin malla', 'la 1 y la 2 cuentan lo que se contó: 10 de cada 100 con malla y 45 sin malla.', [
      ['hip', 'Que la malla frena la fuerza de los granos de hielo', 'la 3 dice «se cree»: es la explicación que proponen.'],
      ['ext', 'Que la malla ya se probó en otras tres comunidades', 'la 4 dice que la probarán el próximo año.'],
      ['abs', 'Que con malla el granizo nunca daña la quinua', 'con malla también hubo daño: 10 plantas de cada 100.'],
      ['nada', 'No se sabe nada: el folleto trae creencias', 'la 1 y la 2 no son creencias: cuentan las plantas dañadas.'],
    ]),
    Q(T('Las gallinas del corral', ['cuaderno', 'Cuaderno del club de ciencias de Azángaro', 'el club de ciencias', 'la profesora de Ciencias'], [
      'En junio, las gallinas del colegio pusieron 90 huevos; en octubre, 150.', 'En junio los días son más cortos que en octubre.',
      'Una explicación posible es que la luz del día influya en la postura.',
    ]), null, 'Que las horas de sol cambien la postura', '«una explicación posible» avisa que la 3 propone una razón para la diferencia de huevos.', [
      ['func', 'Que en octubre pusieron más huevos que en junio', 'eso se contó: lo dice la 1.'],
      ['hip', 'Que se probó que la luz decide cuántos huevos ponen', 'la 3 lo propone como posible; nadie lo probó.'],
      ['mun', 'Que las gallinas comen más maíz en octubre', 'el cuaderno no habla de lo que comen.'],
      ['abs', 'Que las gallinas siempre ponen más en octubre', 'el cuaderno cuenta un año, no lo que pasa siempre.'],
    ], 'H'),
    Q(T('El agua hervida', ['folleto', 'Folleto de la posta de salud de Juli', 'la posta de salud', 'las familias'], [
      'El mes pasado atendimos menos casos de diarrea que el mes anterior.', 'Ese mes repartimos ollas para hervir el agua.',
      'Creemos que hervir el agua ayudó, aunque falta comprobarlo.',
    ]), null, 'Que en la posta bajaron los casos de diarrea', 'la 1 cuenta lo que la posta registró: menos casos atendidos.', [
      ['hip', 'Que hervir el agua en ollas hizo bajar los casos de diarrea', 'la 3 dice «creemos» y que falta comprobarlo.'],
      ['ext', 'Que las familias comprobaron que hervir el agua sirve', 'la 3 dice que falta comprobarlo.'],
      ['abs', 'Que en Juli ya nadie se enfermará de diarrea', 'el folleto habla de menos casos en un mes, no de nadie.'],
      ['mun', 'Que el agua del caño suele traer microbios', 'eso no está en el folleto ni responde la pregunta.'],
    ]),
    Q(T('El nivel del lago', ['mural', 'Mural de la oficina de medio ambiente de Puno', 'la oficina de medio ambiente', 'los vecinos'], [
      'Este año, el nivel del lago bajó 30 centímetros frente al año pasado.', 'En la temporada de lluvias cayó menos agua que otros años.',
      'Algunos técnicos piensan que la poca lluvia explica la baja.', 'Otros creen que también pesa que el sol evapore más agua.',
    ]), null, 'Que la poca lluvia o el sol expliquen la baja', 'la 3 y la 4 dicen «piensan» y «creen»: proponen dos explicaciones de la baja.', [
      ['hip', 'Que se comprobó que la poca lluvia bajó el lago', 'los técnicos lo piensan; el mural no dice que se comprobara.'],
      ['func', 'Que este año el lago bajó 30 centímetros', 'eso se midió: lo cuenta la 1.'],
      ['choca', 'Que este año cayó más lluvia que otros años', 'la 2 dice lo contrario: cayó menos agua.'],
      ['abs', 'Que el lago bajará todos los años', 'el mural habla de este año; del futuro no dice nada.'],
    ], 'H'),
    Q(T('Las bolsas de tela', ['mural', 'Mural del mercado de Ayaviri', 'la asociación de comerciantes', 'los compradores'], [
      'En marzo repartimos bolsas de tela en el mercado.', 'En abril contamos la mitad de bolsas plásticas en la basura del mercado.',
      'Quizá la gente ya usa las bolsas de tela.', 'También pudo influir que en abril hubo menos ferias.',
    ]), null, 'Que en abril hubo menos plástico tirado', 'la 2 cuenta lo que se contó; la 3 y la 4 proponen dos razones posibles.', [
      ['hip', 'Que las bolsas de tela redujeron el plástico del mercado', 'la 3 empieza con «quizá», y la 4 da otra razón posible.'],
      ['abs', 'Que en Ayaviri nadie usa ya bolsas plásticas', 'se contó la mitad de bolsas, no ninguna.'],
      ['nada', 'No se puede saber nada: el mural duda de todo', 'la 2 no duda: cuenta las bolsas que hallaron en la basura.'],
      ['mun', 'Que las bolsas plásticas del mercado tardan años en deshacerse', 'eso no está en el mural ni responde la pregunta.'],
    ]),
  ];

  // «Así se resuelve» y «Ahora tú» (idea 1): textos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(T('Las plantas de la ventana', ['cuaderno', 'Cuaderno del club de ciencias de Lampa', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Las plantas junto a la ventana crecieron 8 centímetros en un mes.', 'Las del fondo del aula crecieron 3.', 'Creemos que la luz explica la diferencia.', 'Pero las de la ventana también se regaban más.',
    ]), null, 'Que las de la ventana crecieron más en ese mes', 'la 1 y la 2 cuentan lo que se midió: 8 centímetros junto a la ventana y 3 al fondo.', [
      ['hip', 'Que la luz hizo crecer más a las plantas de la ventana', 'la 3 dice «creemos», y la 4 da otra diferencia: el riego.'],
      ['abs', 'Que las plantas nunca crecen lejos de una ventana', 'las del fondo también crecieron: 3 centímetros.'],
      ['nada', 'Nada: el cuaderno no midió ninguna planta', 'la 1 y la 2 traen lo que crecieron las plantas.'],
      ['mun', 'Que las plantas fabrican su alimento con la luz', 'eso se enseña en Ciencias; el cuaderno no lo dice.'],
    ]), 'D'],
    [Q(T('El hielo del nevado', ['folleto', 'Folleto del club de montaña de Juliaca', 'el club de montaña', 'los visitantes'], [
      'Comparamos dos fotos del mismo nevado: en la de este año se ve menos hielo.', 'La primera foto es de hace treinta años.', 'Podría ser que el aire más tibio derrita el hielo.',
    ]), null, 'Que el calor del aire derrita el hielo del nevado', '«podría ser» avisa que la 3 propone una explicación de lo que se ve en las fotos.', [
      ['func', 'Que en la foto de este año se ve menos hielo', 'eso se ve en las fotos: lo cuenta la 1.'],
      ['hip', 'Que se comprobó que el aire tibio derritió el nevado', 'la 3 dice «podría ser»: no se comprobó.'],
      ['ext', 'Que el nevado se quedará sin hielo en diez años', 'el folleto no dice nada de los próximos años.'],
      ['choca', 'Que hoy el nevado tiene más hielo que hace treinta años', 'la 1 dice lo contrario: hoy se ve menos hielo.'],
    ], 'H'), 'B'],
    [Q(T('El agua del canal', ['mural', 'Mural de la junta de regantes de Asillo', 'la junta de regantes', 'los regantes'], [
      'En enero medimos el agua del canal: llegó turbia y con barro.', 'Río arriba se abrió una cantera ese mismo mes.', 'Algunos regantes creen que la cantera ensucia el agua.',
    ]), null, 'Que en enero el agua del canal no llegó limpia', 'la 1 cuenta lo que se midió en enero: agua turbia y con barro.', [
      ['hip', 'Que la cantera de río arriba ensucia el agua', 'la 3 dice que algunos lo creen; nadie lo comprobó.'],
      ['nada', 'No se sabe nada del agua del canal', 'la 1 dice que la midieron y llegó turbia.'],
      ['abs', 'Que el agua del canal siempre llega con barro', 'la medida es de enero; de los otros meses no se dice nada.'],
      ['ext', 'Que la junta ya mandó cerrar la cantera', 'el mural no dice que se cerrara nada.'],
    ]), 'E'],
    [Q(T('Los colibríes del jardín', ['cuaderno', 'Cuaderno del club de ciencias de Puno', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Los colibríes visitaron las flores rojas 30 veces; las blancas, 6.', 'Quizá el rojo se ve mejor desde lejos.', 'O quizá las flores rojas tienen más néctar.',
    ]), null, 'Que el color de las flores o su néctar los atraigan más', 'la 2 y la 3 empiezan con «quizá»: proponen dos razones para las visitas.', [
      ['func', 'Que visitaron las flores rojas 30 veces', 'eso se contó: lo dice la 1.'],
      ['hip', 'Que se probó que el néctar de las rojas atrae más', 'la 3 lo propone con «quizá»; nadie midió el néctar.'],
      ['mun', 'Que los colibríes viven en los valles cálidos', 'el cuaderno no dice dónde viven.'],
      ['abs', 'Que los colibríes nunca visitan flores blancas', 'el cuaderno cuenta 6 visitas a las blancas.'],
    ], 'H'), 'A'],
  ];
  const AHORA_1 = [
    Q(T('La leche de las vacas', ['folleto', 'Folleto del centro de acopio de Melgar', 'el centro de acopio', 'los ganaderos'], [
      'Las vacas que tomaron agua limpia dieron 2 litros más de leche al día.', 'Creemos que el agua limpia les hace bien.',
    ]), null, 'Que con agua limpia dieron 2 litros más de leche', 'la 1 cuenta lo que se midió: 2 litros más de leche al día.', [
      ['hip', 'Que el agua limpia les hace bien a las vacas', 'la 2 empieza con «creemos»: es una explicación propuesta.'],
      ['abs', 'Que toda vaca da más leche si toma cualquier clase de agua', 'el folleto habla de agua limpia, no de cualquier agua.'],
      ['ext', 'Que el centro de acopio limpió los bebederos', 'el folleto no dice quién limpió el agua.'],
    ]),
    Q(T('Los árboles de la plaza', ['mural', 'Mural de la municipalidad de Lampa', 'la municipalidad', 'los vecinos'], [
      'Bajo los árboles de la plaza medimos 4 grados menos al mediodía.', 'Podría ser que sus hojas tapen el sol.',
    ]), null, 'Que la sombra de las hojas baje el calor', '«podría ser» avisa que la 2 propone por qué hace menos calor bajo los árboles.', [
      ['func', 'Que bajo los árboles se midieron 4 grados menos', 'eso se midió: lo cuenta la 1.'],
      ['hip', 'Que se comprobó que las hojas bajan el calor', 'la 2 dice «podría ser»: no se comprobó.'],
      ['ext', 'Que la municipalidad plantará más árboles', 'el mural no habla de plantar.'],
    ], 'H'),
    Q(T('El peso de los niños', ['folleto', 'Folleto de la posta de salud de Ácora', 'la posta de salud', 'las familias'], [
      'En la posta pesamos a 50 niños: 12 tenían bajo peso.', 'Pensamos que algunos no desayunan en casa.',
    ]), null, 'Que 12 de los 50 niños pesados tenían bajo peso', 'la 1 cuenta lo que se pesó en la posta: 12 de 50 niños con bajo peso.', [
      ['hip', 'Que esos 12 niños no desayunan en casa', 'la 2 dice «pensamos»: es una explicación propuesta.'],
      ['choca', 'Que la mayoría de los niños de la posta tenía bajo peso', '12 de 50 no es la mayoría.'],
      ['mun', 'Que los niños crecen mejor si toman leche', 'el folleto no habla de leche.'],
    ]),
    Q(T('El moho del pan', ['cuaderno', 'Cuaderno del club de ciencias de Juliaca', 'el club de ciencias', 'la profesora de Ciencias'], [
      'El pan guardado en bolsa cerrada tuvo moho al tercer día.', 'El pan al aire se secó y no tuvo moho en una semana.', 'Creemos que la humedad de la bolsa ayuda al moho.',
    ]), null, 'Que el aire húmedo encerrado favorezca al moho', 'la 3 empieza con «creemos»: propone por qué salió moho en la bolsa.', [
      ['func', 'Que el pan al aire no tuvo moho en una semana', 'eso se vio: lo cuenta la 2.'],
      ['hip', 'Que está probado que la humedad de la bolsa causa el moho', 'la 3 dice «creemos»: no está probado.'],
      ['abs', 'Que el pan en bolsa siempre se malogra', 'el cuaderno cuenta una sola prueba.'],
    ], 'H'),
    Q(T('El polvo de la carretera', ['mural', 'Mural del colegio de Pucará', 'la dirección', 'las familias'], [
      'Desde que asfaltaron la carretera, faltan menos alumnos por resfrío.', 'Una explicación posible es que ahora se respira menos polvo.',
    ]), null, 'Que desde el asfalto faltan menos por resfrío', 'la 1 cuenta lo que registró el colegio: menos faltas por resfrío.', [
      ['hip', 'Que el asfalto evitó los resfríos de los alumnos', '«una explicación posible» avisa que la 2 propone, no comprueba.'],
      ['abs', 'Que ningún alumno vuelve a faltar por resfrío', 'faltan menos alumnos, no ninguno.'],
      ['ext', 'Que el polvo de la carretera traía microbios', 'el mural no habla de microbios.'],
    ]),
    Q(T('Las papas verdes', ['folleto', 'Folleto de la feria agropecuaria de Juliaca', 'los productores', 'los visitantes'], [
      'Las papas guardadas a la luz se pusieron verdes en una semana.', 'Las guardadas en un costal oscuro no cambiaron.', 'Se cree que la luz hace que la cáscara fabrique ese color.',
    ]), null, 'Que el sol active el color en la piel de la papa', '«se cree» avisa que la 3 propone por qué se pusieron verdes las papas.', [
      ['func', 'Que las papas guardadas a la luz se pusieron verdes', 'eso se vio: lo cuenta la 1.'],
      ['hip', 'Que se probó que la luz pinta de verde la cáscara', 'la 3 dice «se cree»: no se probó.'],
      ['mun', 'Que las papas verdes no se deben comer', 'el folleto no habla de comerlas.'],
    ], 'H'),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Cotejado en la segunda auditoría (23 dic) con dos fuentes leídas en
  // archive.org: (a) Kious y Tilling, «This Dynamic Earth: The Story of Plate Tectonics» (USGS; archive.org, ítem
  // ost-earth-sciences-dynamic): Wegener, meteorólogo alemán, presentó la deriva en 1912; se apoyó en el encaje de
  // Sudamérica y África y en fósiles de plantas y animales en las costas que calzan; la propuesta «was not well
  // received» y su «fatal weakness» fue no poder decir qué fuerzas movían los continentes; desde la década de 1950,
  // pruebas nuevas (entre ellas, las del fondo del océano) reabrieron el debate y llevaron a la tectónica de placas.
  // (b) Wegener, «Die Entstehung der Kontinente und Ozeane», 4.ª ed., 1929 (archive.org, ítem Entstehung1929): primera
  // exposición el 6 de enero de 1912; él mismo dice que de la cuestión de las fuerzas solo hay resuelta una parte.
  const MUNDO_1 = {
    hecho: 'Wegener y los continentes que se mueven',
    parrafos: [
      'En 1912, el meteorólogo alemán Alfred Wegener propuso que los continentes se mueven muy despacio. Se apoyaba en observaciones: las costas de Sudamérica y África encajan como piezas, y en las dos orillas se hallan fósiles de las mismas plantas y animales.',
      'Lo que no podía mostrar era qué fuerza mueve los continentes, y su propuesta fue mal recibida. Desde la década de 1950, los estudios del fondo del mar reabrieron la discusión. De esas pruebas nuevas salió la teoría que hoy se llama tectónica de placas.',
    ],
    pregunta: {
      texto: 'Con lo que se sabía en tiempos de Wegener, ¿qué parte de su idea era una hipótesis?',
      opciones: [
        { id: 'c', texto: 'Que los continentes se mueven muy despacio', correcta: true },
        { id: 'e1', texto: 'Que las costas de Sudamérica y África encajan', error: 'RV42', siFuera: 'Bien que buscaste en lo que contaba Wegener, pero el encaje de las costas se podía ver en un mapa: era una observación.' },
        { id: 'e2', texto: 'Ninguna: él vio moverse los continentes', error: 'RV52', siFuera: 'Es cierto que hoy se acepta, pero nadie veía moverse un continente: Wegener lo proponía para explicar las costas y los fósiles.' },
      ],
      porque: 'Las costas y los fósiles se podían observar. Que los continentes se movieran era la explicación que él proponía, y le faltaba mostrar qué los movía.',
    },
    fuente: 'Kious y Tilling, This Dynamic Earth (USGS), y Wegener, Die Entstehung der Kontinente und Ozeane (1929); leídos en archive.org.',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'A', 'C', 'A', 'B'], ['A', 'B', 'C', 'D', 'E'], 10, RES_1, AHORA_1);
  const cientifico = {
    id: 'texto-cientifico',
    titulo: 'Lo observado y lo propuesto',
    pregunta: '¿Cómo se separa lo que un estudio vio de lo que cree que pasó?',
    temas: ['Rasgos del texto científico'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El cuaderno del club', texto: 'El club de ciencias de Juli lleva este cuaderno sobre las lombrices de su biohuerto. Cada oración cuenta algo distinto.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(CUADERNO), estado: {} } },
        { titulo: 'Ver y explicar', texto: 'Ves que el pan de la mesa amaneció duro: eso lo observaste. Si dices «quizá alguien dejó la bolsa abierta», propones una explicación. Un texto científico hace las dos cosas, y conviene no confundirlas.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una oración con el control. Mira de qué color se pinta y qué palabra de la oración te avisa si cuenta lo que se vio o propone por qué pasó.' },
      ],
    },
    actividad: 'Elegir oraciones del cuaderno de las lombrices y ver cuál cuenta lo observado y cuál propone.',
    aprendizaje: 'Lo que un texto científico observó o midió es un hecho del texto; lo que propone para explicarlo es una hipótesis hasta comprobarla.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(I1, P1, 'Los guardaparques pegaron este mural. Según el mural, ¿qué ya se sabe?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', c2: 'o' }, fondo: true }, 'Coincide: la 1 cuenta lo contado; la 2 es lo que creen, y la 3 dice que falta comprobarlo.'),
    mira: {
      haz: ['Mira la palabra «creemos»', 'Mira qué hace la 3', 'Separa lo que ya se sabe'],
      datos: figTx(VICUNAS),
      voz: 'Una oración a la vez: ¿se vio, o se cree?',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 cuenta lo que los guardaparques contaron: 300 vicuñas este año y 240 el año pasado. Es lo observado.',
          ecuacion: [cubre('1'), ': lo observado'] },
        { estado: { marcas: { s1: 'i', s2: 'o' }, fondo: true, nuevo: ['s2'] }, texto: '«Creemos» avisa que la 2 propone una explicación: la lluvia, el pasto y las crías. Nadie la comprobó todavía.',
          ecuacion: [prop('2'), ': lo propuesto'] },
        { estado: { marcas: { s1: 'i', s2: 'o' }, fondo: true }, texto: 'La 3 no cuenta algo visto ni propone una causa: es un plan. Avisa que la explicación de la 2 todavía falta comprobarla.',
          ecuacion: ['3: un plan, lo que falta hacer'] },
        { estado: { marcas: { s1: 'f', s2: 'o' }, fondo: true, nuevo: ['s1'] }, texto: 'Lo que ya se sabe es la 1: hubo más vicuñas. Por qué hubo más sigue siendo una hipótesis.',
          ecuacion: [cubre('lo observado'), ' →\u00a0', justo('lo que se sabe')] },
      ],
    },
    regla: {
      texto: 'Un texto científico mezcla dos clases de oraciones. Unas cuentan lo que se observó, se contó o se midió: son los hechos del texto, lo que da por comprobado. Otras proponen por qué pasó: son hipótesis, explicaciones todavía no comprobadas. Las anuncian palabras como «quizá», «podría» o «creemos», o el aviso de que falta comprobarlas.',
      ecuacion: [cubre('lo observado'), ' ≠ ', prop('lo propuesto')],
      voz: 'Primero, qué se vio; después, qué se cree.',
      condicion: 'la oración cuenta algo que se vio o se midió; si solo propone por qué pasó, es una hipótesis hasta que alguien la compruebe, aunque suene segura.',
      dibujo: fig(figTx(VICUNAS), { marcas: { s1: 'i', s2: 'o' }, fondo: true }),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: la comparación decide (nueva, etapa 19) ----------
  // Para decir que algo produce un efecto, un estudio compara dos grupos parecidos que se diferencian en una sola cosa.
  // Sin grupo de comparación, o con dos diferencias a la vez (también la escondida: cada uno eligió su grupo), la causa
  // queda abierta; lo hallado vale para el grupo estudiado. Dos preguntas: qué permite concluir (la de siempre) y qué
  // le falta para saber la causa (F).
  const I2 = {
    id: 'metodo', etq: 'Caso', preg: '¿Qué permite concluir el estudio, tal como se hizo?', si: 'es lo que el estudio permite concluir',
    otras: { F: { preg: '¿Qué le falta al estudio para saber la causa del cambio?', si: 'es lo que le falta al estudio',
      pide: 'Piden lo que le falta al estudio para saber la causa: un grupo con qué comparar, o que entre los grupos cambie una sola cosa.' } },
    vozAhora: 'Otro estudio. ¿Con qué se comparó, y cuántas cosas cambiaron?',
    pide: 'Piden lo que el estudio permite concluir: hay que ver con qué se comparó, cuántas cosas cambiaron y a quiénes se estudió.',
    reglaCorta: 'La causa se puede decir si se compararon dos grupos parecidos que difieren en una sola cosa. Sin comparación, o con dos diferencias, queda abierta; y vale para el grupo estudiado.',
    datos: ['Grupo de comparación: un grupo parecido al estudiado que no recibe lo que se quiere probar.', 'Una sola diferencia: si los grupos difieren en dos cosas, no se sabe cuál produjo el efecto.', 'Alcance: lo que halla un estudio vale para el grupo y el lugar en que se hizo.'],
  };

  // El juego: el informe de las habas, armado con dos controles. El código decide si la conclusión se puede decir.
  // comp: ¿hay maceta para comparar? dif: ¿cambia una cosa o dos?
  const oracionesMacetas = (comp, dif) => [
    comp === 'con' ? 'Pusimos habas en dos macetas iguales, con la misma tierra.' : 'Pusimos habas en una maceta.',
    comp === 'con' ? 'Una de las dos recibió abono de lombriz; la otra, no.' : 'Le echamos abono de lombriz.',
    dif === 'una' ? (comp === 'con' ? 'Las dos estuvieron en la misma ventana.' : 'Estuvo siempre en la misma ventana.')
      : (comp === 'con' ? 'La del abono estuvo en la ventana; la otra, al fondo del aula.' : 'Además, la pasamos del fondo del aula a la ventana.'),
    comp === 'con' ? 'Al mes, la del abono medía el doble que la otra.' : 'Al mes, la planta medía el doble que al empezar.',
  ];
  const MACETAS = (comp, dif) => T('Las habas del biohuerto', ['mural', 'Mural del biohuerto del colegio', 'la profesora de Ciencias', 'los alumnos de 5.º'], oracionesMacetas(comp, dif));
  const CONCLUYE_2 = { etiqueta: 'Conclusión', t: 'El abono hizo crecer más las habas.' };
  const sePuede2 = val => val.comp === 'con' && val.dif === 'una';
  const JUEGO_2 = {
    consigna: 'La profesora pegó en el mural el informe de las habas. Arma el estudio con los controles y lee si la conclusión se puede decir.',
    mision: { texto: 'Arma el estudio que permite decir que el abono hizo crecer más las habas.', logrado: sePuede2,
      bien: 'Dos macetas iguales, en la misma ventana, y una con abono: la diferencia sale del abono.' },
    voz: '¿Con qué se compara la maceta del abono? ¿Qué más cambió?',
    leyenda: [{ s: cubre('turquesa'), t: 'lo que hace justa la comparación' }, { s: prop('naranja'), t: 'lo que falta o sobra en el estudio' }, { s: justo('violeta'), t: 'la conclusión, cuando se puede decir' }],
    controles: [
      { id: 'comp', etiqueta: 'Comparación', opciones: [{ valor: 'sin', texto: 'una maceta' }, { valor: 'con', texto: 'dos macetas' }], inicio: 'sin' },
      { id: 'dif', etiqueta: 'Qué cambia', opciones: [{ valor: 'una', texto: 'solo el abono' }, { valor: 'dos', texto: 'el abono y la luz' }], inicio: 'una' },
    ],
    dibujo: val => {
      const marcas = sePuede2(val) ? { s1: 'i', s2: 'i', s3: 'i', frase: 'f' } : Object.assign({ frase: 'o' }, val.comp === 'sin' ? { s1: 'o' } : {}, val.dif === 'dos' ? { s3: 'o' } : {});
      return { datos: figTx(MACETAS(val.comp, val.dif), 's', CONCLUYE_2), estado: { marcas, fondo: true } };
    },
    lectura: val => (sePuede2(val) ? [justo('Se puede decir'), ': cambió una sola cosa, el abono.']
      : [prop('No se puede decir'), val.comp === 'sin' ? (val.dif === 'dos' ? ': falta con qué comparar, y cambió la luz.' : ': no hay con qué comparar.') : ': cambiaron el abono y la luz.']),
    minimo: 3,
  };

  // La predicción: los grupos se armaron solos (cada uno eligió). El juego mostró diferencias escritas; aquí está escondida.
  const MUSICA = T('Música para estudiar', ['cuaderno', 'Cuaderno del club de ciencias de Lampa', 'el club de ciencias', 'la profesora de Ciencias'], [
    'Dejamos que cada alumno de 5.º eligiera cómo estudiar una lista de palabras.',
    'Los que eligieron estudiar con música recordaron más palabras.',
  ]);
  const P2 = Q(MUSICA, null, 'Que recordaron más; la causa no se sabe',
    'eso es lo que se midió. Como cada uno eligió, los dos grupos pueden diferir en algo más que la música.', [
      ['cau', 'Que estudiar con música hace recordar más palabras', 'cada alumno eligió su grupo: quien elige música puede ser distinto en otra cosa, como el gusto por memorizar.'],
      ['abs', 'Que todos los alumnos deberían estudiar con música', 'el estudio es de un salón de 5.º, y además no prueba la causa.'],
      ['nada', 'Nada: una lista de palabras no mide la memoria', 'se contó cuántas palabras recordó cada grupo: eso sí se midió.'],
    ]);

  const L1_2 = [
    [Q(T('El riego por goteo', ['mural', 'Mural de la cooperativa de Ácora', 'la cooperativa', 'los socios'], [
      'Sembramos la misma papa en dos parcelas vecinas, con la misma tierra.', 'Solo una tuvo riego por goteo.', 'La parcela con goteo dio un tercio más de papa.',
    ]), null, 'Que en esa prueba el goteo dio más papa', 'se compararon dos parcelas parecidas que difieren en una sola cosa: el goteo.', [
      ['abs', 'Que el goteo da más papa en cualquier chacra del Perú', 'la prueba se hizo en dos parcelas de Ácora; vale para esa prueba.'],
      ['nada', 'Nada: con dos parcelas no se puede concluir', 'las parcelas difieren solo en el riego: la diferencia sale del goteo.'],
    ]), 'abs'],
    [Q(T('El jarabe de eucalipto', ['mensaje', 'Grupo de padres de 2.º B', 'una mamá', 'los padres'], [
      'Le di a mi hijo jarabe de eucalipto cuando le dio tos.', 'A los cuatro días ya no tosía.',
    ]), null, 'Que la tos se le pasó a los cuatro días', 'eso es lo que pasó. Sin un niño parecido que no tomara jarabe, no se sabe si la tos se habría ido igual.', [
      ['falta', 'Que el jarabe de eucalipto le quitó la tos', 'no hay con qué comparar: quizá la tos se habría ido igual en cuatro días.'],
      ['abs', 'Que el eucalipto cura la tos de todos los niños', 'el mensaje cuenta un solo caso.'],
    ]), 'falta'],
    [Q(T('La tiza y el polvo', ['mural', 'Mural de la sala de profesores', 'la dirección', 'los profesores'], [
      'En 5.º A cambiamos la pizarra de tiza por una de plumón.', 'Ese mismo mes pintamos esa aula y le cambiamos las ventanas.', 'Desde entonces, en 5.º A hay menos alumnos con tos.',
    ]), null, 'Que cambiara una sola cosa a la vez en 5.º A', 'en 5.º A cambiaron tres cosas a la vez: la pizarra, la pintura y las ventanas.', [
      ['nada', 'Nada: el estudio ya muestra la causa de la tos', 'cambiaron tres cosas a la vez: no se sabe cuál bajó la tos.'],
      ['ext', 'Que los alumnos llevaran mascarilla un mes', 'eso no separa las tres cosas que cambiaron.'],
    ], 'F'), 'c'],
    [Q(T('El abono de guano', ['folleto', 'Folleto de la feria agropecuaria de Ayaviri', 'los productores', 'los visitantes'], [
      'Abonamos con guano diez surcos de quinua y dejamos diez surcos vecinos sin guano.', 'Todos tuvieron la misma semilla y el mismo riego.', 'Los surcos con guano dieron más grano.',
    ]), null, 'Que en esos surcos el guano dio más grano', 'los surcos son parecidos y difieren en una sola cosa: el guano.', [
      ['cau', 'Que el riego hizo crecer más la quinua', 'el riego fue el mismo en los veinte surcos: no explica la diferencia.'],
      ['nada', 'No se sabe nada: faltó comparar', 'sí se comparó: diez surcos con guano y diez sin guano.'],
    ]), 'c'],
    [Q(T('El taller de lectura', ['mural', 'Mural de la biblioteca de Lampa', 'la bibliotecaria', 'las familias'], [
      'Los niños que se inscribieron en el taller de lectura leen más rápido.', 'Al taller se inscribieron los niños que ya iban a la biblioteca.',
    ]), null, 'Grupos parecidos, sin que cada uno elija el suyo', 'los del taller ya iban a la biblioteca: los grupos se diferencian en algo más que el taller.', [
      ['nada', 'Nada: el estudio ya prueba que el taller sirve', 'los inscritos ya iban a la biblioteca: quizá leían rápido antes.'],
      ['mun', 'Libros más bonitos para el taller', 'unos libros más bonitos no separan el taller de la costumbre de ir a la biblioteca.'],
    ], 'F'), 'nada'],
  ];
  const L2_2 = [
    Q(T('Los focos del galpón', ['mural', 'Mural de los criadores de pollos de Juliaca', 'la asociación de criadores', 'los socios'], [
      'En un galpón pusimos focos toda la noche y en otro, no.', 'El galpón con focos también recibió un alimento nuevo.', 'Los pollos del galpón con focos pesaron más.',
    ]), null, 'Que esos pollos pesaron más que los otros', 'eso se midió, y el galpón con focos tuvo dos cosas distintas: no se sabe cuál de ellas los hizo pesar más.', [
      ['cau', 'Que los focos de noche hicieron engordar a los pollos', 'el galpón con focos también tuvo alimento nuevo: no se sabe cuál de las dos cosas fue.'],
      ['abs', 'Que todo pollo engorda si tiene cualquier foco prendido', 'el mural habla de dos galpones, no de todo pollo.'],
    ]),
    Q(T('La pasta de dientes', ['folleto', 'Folleto de la posta de salud de Moho', 'la posta de salud', 'las familias'], [
      'Un salón usó pasta con flúor durante un año; otro salón parecido, pasta sin flúor.', 'Los dos tuvieron la misma charla de cepillado.', 'El salón con flúor tuvo menos caries.',
    ]), null, 'Que allí el flúor bajó las caries', 'se compararon dos salones parecidos, con la misma charla, que difieren solo en el flúor.', [
      ['cau', 'Que la charla de cepillado redujo las caries', 'los dos salones tuvieron la misma charla: no explica la diferencia.'],
      ['nada', 'Nada: con dos salones no se concluye nada', 'los salones son parecidos y difieren en una sola cosa: el flúor.'],
    ]),
    Q(T('Las clases por radio', ['mural', 'Mural de la UGEL de Carabaya', 'la UGEL', 'los directores'], [
      'En 2025, los alumnos que oyeron clases por radio sacaron mejores notas que en 2024.', 'En 2025 también llegaron dos profesores nuevos a esas escuelas.',
    ]), null, 'Alumnos parecidos de esas escuelas que no oyeran la radio', 'en esas mismas escuelas tendrían los mismos profesores nuevos: entre los dos grupos solo cambiaría la radio.', [
      ['ext', 'Más horas de radio para los mismos alumnos', 'más radio no dice qué parte puso la radio y qué parte los profesores.',
        { trampa: 'pide más de lo mismo, pero más radio no separa la radio de los profesores nuevos.' }],
      ['nada', 'Nada: ya se sabe que la radio subió las notas', 'en 2025 también llegaron profesores nuevos: la causa queda abierta.'],
    ], 'F'),
    Q(T('El agua y el sueño', ['cuaderno', 'Cuaderno del club de ciencias de Ayaviri', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Preguntamos a 30 alumnos cuánta agua toman y cuánto duermen.', 'Los que toman más agua dicen dormir mejor.',
    ]), null, 'Que van juntos; la causa queda abierta', 'la encuesta vio que van juntas; nadie comparó dos grupos parecidos con distinta agua.', [
      ['cau', 'Que tomar más agua hace que los alumnos duerman mejor', 'la encuesta no comparó: solo vio que las dos cosas van juntas.'],
      ['abs', 'Que todos los alumnos del colegio duermen mal', 'se preguntó a 30 alumnos, y no dice que duerman mal.'],
    ]),
    Q(T('La sal yodada', ['folleto', 'Folleto del centro de salud de Putina', 'el centro de salud', 'las familias'], [
      'En la comunidad de arriba repartimos sal yodada; en la de abajo, no.', 'La de arriba, además, recibió una charla sobre comida.', 'Un año después, en la de arriba había menos niños cansados.',
    ]), null, 'Una sola diferencia entre las dos comunidades', 'la de arriba recibió dos cosas, la sal y la charla: no se sabe cuál ayudó.', [
      ['ext', 'Que la sal se repartiera durante dos años seguidos', 'más tiempo no separa la sal de la charla.'],
      ['mun', 'Que la sal viniera de las salinas de la costa', 'de dónde venga la sal no separa la sal de la charla.'],
    ], 'F'),
  ];
  const L3_2 = [
    Q(T('Las mallas para el sol', ['mural', 'Mural de la cooperativa de Taraco', 'la cooperativa', 'los socios'], [
      'Pusimos mallas de sombra sobre veinte plantas de tomate del invernadero.', 'Otras veinte, del mismo invernadero y la misma semilla, quedaron sin malla.',
      'Las dos filas recibieron el mismo riego.', 'Las plantas con malla dieron tomates más grandes.',
    ]), null, 'Que allí la malla dio tomates más grandes', 'dos filas parecidas, con la misma semilla y el mismo riego, difieren en una sola cosa: la malla.', [
      ['abs', 'Que la malla agranda el tomate en todo lugar', 'la prueba se hizo en un invernadero de Taraco; vale para esa prueba.'],
      ['cau', 'Que el riego hizo crecer más los tomates', 'el riego fue igual en las dos filas: no explica la diferencia.'],
      ['choca', 'Que la malla dio tomates más pequeños', 'el mural dice lo contrario: con malla, los tomates fueron más grandes.'],
      ['ext', 'Que los tomates con malla fueron más dulces', 'el mural habla del tamaño, no del sabor.'],
    ]),
    Q(T('El curso de verano', ['folleto', 'Folleto de la academia de Juliaca', 'la academia', 'los postulantes'], [
      'De nuestros alumnos del curso de verano, ingresaron 40 de cada 100.', 'Al curso de verano solo se entra con un examen de selección.',
    ]), null, 'Un grupo parecido que estudie por su cuenta', 'sin un grupo con qué comparar, y con alumnos ya seleccionados, no se sabe qué puso el curso.', [
      ['nada', 'Nada: ya se sabe que el curso hace ingresar', 'los alumnos pasaron un examen para entrar: quizá habrían ingresado igual.'],
      ['ext', 'Más horas de clase en el mismo curso', 'más horas no dicen qué habría pasado sin el curso.'],
      ['abs', 'Que todos los postulantes del país lleven el curso', 'no hace falta estudiar a todos: falta un grupo con qué comparar.'],
      ['mun', 'Profesores con más años de experiencia', 'eso cambiaría el curso, no diría qué puso el curso.'],
    ], 'F'),
    Q(T('El huerto y la verdura', ['cuaderno', 'Cuaderno de la nutricionista de la UGEL', 'la nutricionista', 'los directores'], [
      'En diez colegios con huerto, los alumnos comen más verdura que en diez colegios sin huerto.', 'Los colegios con huerto son los que tienen más patio y más profesores.',
    ]), null, 'Que van juntos; la causa no se sabe', 'los colegios con huerto también tienen más patio y profesores: la causa queda abierta.', [
      ['cau', 'Que el huerto hace que los alumnos coman más verdura', 'los colegios con huerto difieren en más cosas: patio y profesores.'],
      ['abs', 'Que en todo colegio con huerto se come verdura', 'el cuaderno habla de veinte colegios, no de todos.'],
      ['choca', 'Que sin huerto se come más verdura', 'el cuaderno dice lo contrario: con huerto se come más.'],
      ['nada', 'No se puede decir nada de esos colegios', 'sí se puede: en esos colegios, huerto y verdura van juntos.'],
    ]),
    Q(T('La vacuna de las alpacas', ['folleto', 'Folleto del técnico de la comunidad de Macusani', 'el técnico', 'los comuneros'], [
      'Vacunamos a 50 alpacas contra una diarrea de las crías.', 'Ese año hubo menos crías enfermas que el anterior.', 'Ese año también llovió menos y hubo menos barro en los corrales.',
    ]), null, 'Alpacas parecidas que esperen un año su vacuna', 'con un grupo sin vacunar el mismo año, la lluvia y el barro serían iguales para los dos.', [
      ['ext', 'Vacunar a las mismas alpacas otra vez', 'otra dosis no separa la vacuna del año seco.'],
      ['nada', 'Nada: ya se sabe que la vacuna funcionó', 'ese año también hubo menos barro: la causa queda abierta.'],
      ['mun', 'Una vacuna más cara y más nueva', 'otra vacuna no dice qué hizo esta.'],
      ['abs', 'Vacunar a todas las alpacas que hay en el Perú', 'no hace falta vacunar a todas: falta un grupo con qué comparar.'],
    ], 'F'),
    Q(T('El sorteo de las clases', ['mural', 'Mural de la dirección del colegio de Lampa', 'la dirección', 'los profesores'], [
      'Sorteamos a los 60 alumnos de 4.º en dos grupos.', 'Un grupo repasó con tarjetas de preguntas; el otro releyó sus apuntes el mismo tiempo.',
      'En la prueba, el grupo de las tarjetas acertó más.',
    ]), null, 'Que en esos alumnos repasar con tarjetas dio más aciertos', 'el sorteo armó dos grupos parecidos, que difieren en una sola cosa: cómo repasaron.', [
      ['abs', 'Que las tarjetas sirven a todo estudiante', 'la prueba se hizo con 60 alumnos de 4.º.'],
      ['nada', 'No se puede saber: los grupos eran distintos', 'el sorteo los hizo parecidos, y repasaron el mismo tiempo.'],
      ['choca', 'Que releer los apuntes dio más aciertos', 'el mural dice lo contrario: acertó más el grupo de las tarjetas.'],
      ['cau', 'Que el sorteo hizo acertar más al grupo de tarjetas', 'el sorteo solo repartió a los alumnos; la diferencia fue el repaso.'],
    ]),
  ];

  const RES_2 = [
    [Q(T('Las semillas de cebada', ['cuaderno', 'Cuaderno del club de ciencias de Huancané', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Remojamos cebada en agua de lluvia y en agua del pozo.', 'Las semillas de agua de lluvia, además, estuvieron más cerca de la estufa.', 'Las de agua de lluvia brotaron antes.',
    ]), null, 'Que con agua de lluvia y estufa brotaron antes', 'eso se vio. Como también estuvieron más cerca de la estufa, hubo dos diferencias.', [
      ['cau', 'Que el agua de lluvia hace brotar antes la cebada', 'las de agua de lluvia también estuvieron cerca de la estufa: no se sabe cuál fue.'],
      ['abs', 'Que toda semilla brota antes con agua de lluvia', 'el cuaderno habla de cebada, y de un solo remojo.'],
      ['ext', 'Que la estufa estuvo prendida toda la noche', 'el cuaderno no dice cuánto tiempo estuvo prendida.'],
      ['choca', 'Que las de agua del pozo brotaron antes', 'la 3 dice lo contrario.'],
    ]), 'C'],
    [Q(T('La gimnasia de la mañana', ['mural', 'Mural del colegio de Juli', 'la dirección', 'las familias'], [
      'Desde abril, 5.º hace diez minutos de gimnasia antes de clase.', 'En mayo, 5.º sacó mejores notas que en marzo.',
    ]), null, 'Un salón parecido que siga como antes, en esos meses', 'sin un salón que no hiciera gimnasia, no se sabe si las notas habrían subido igual.', [
      ['nada', 'Nada: ya se sabe que la gimnasia subió las notas', 'sin comparar, las notas pudieron subir por otras razones.'],
      ['ext', 'Que la gimnasia dure veinte minutos', 'más gimnasia no dice qué habría pasado sin ella.'],
      ['abs', 'Que todos los colegios hagan gimnasia', 'no hace falta que todos la hagan: falta un salón con qué comparar.'],
      ['mun', 'Que los alumnos desayunen mejor en casa', 'eso no separa la gimnasia de lo demás que cambió.'],
    ], 'F'), 'A'],
    [Q(T('El pasto mejorado', ['folleto', 'Folleto del técnico de la comunidad de Nuñoa', 'el técnico', 'los ganaderos'], [
      'Sorteamos 40 alpacas en dos grupos del mismo corral.', 'Un grupo comió pasto mejorado; el otro, el pasto de siempre.', 'Las del pasto mejorado dieron más fibra.',
    ]), null, 'Que en ese corral el pasto mejorado dio más fibra', 'el sorteo armó dos grupos parecidos del mismo corral, que difieren solo en el pasto.', [
      ['abs', 'Que el pasto mejorado da más fibra en cualquier lugar', 'la prueba es de un corral de Nuñoa; vale para ella.'],
      ['nada', 'No se puede saber: los grupos eran distintos', 'el sorteo los hizo parecidos, y vivían en el mismo corral.'],
      ['cau', 'Que el sorteo hizo dar más fibra a las alpacas', 'el sorteo solo repartió; lo distinto fue el pasto.'],
      ['ext', 'Que su carne fue más sabrosa', 'el folleto habla de la fibra, no de la carne.'],
    ]), 'E'],
    [Q(T('Los cascos de bicicleta', ['mural', 'Mural de la comisaría de Juliaca', 'la comisaría', 'los vecinos'], [
      'Los ciclistas que usan casco tuvieron menos golpes en la cabeza.', 'Los que usan casco también manejan más despacio y por la ciclovía.',
    ]), null, 'Que van juntos: la causa sigue abierta', 'eso se vio; los que usan casco difieren en más cosas, así que la causa queda abierta.', [
      ['cau', 'Que el casco evitó esos golpes en la cabeza de los ciclistas', 'los del casco también manejan despacio y por la ciclovía.'],
      ['abs', 'Que ningún ciclista con casco se golpea', 'tuvieron menos golpes, no ninguno.'],
      ['choca', 'Que los que no usan casco se golpean menos', 'el mural dice lo contrario.'],
      ['ext', 'Que la comisaría regaló los cascos', 'el mural no dice de dónde salieron los cascos.'],
    ]), 'D'],
  ];
  const AHORA_2 = [
    Q(T('El fertilizante nuevo', ['folleto', 'Folleto de la cooperativa de Cabanillas', 'la cooperativa', 'los socios'], [
      'Echamos el fertilizante nuevo en una parcela y la sembramos con maíz.', 'Dio 30 sacos, 8 más que el año pasado.',
    ]), null, 'Una parcela parecida sin el fertilizante nuevo', 'con una parcela parecida sin fertilizante, el mismo año, se sabría si los 8 sacos de más los puso el fertilizante.', [
      ['nada', 'Nada: ya se sabe que el fertilizante sirve', 'el año pasado fue otro año: los 8 sacos de más pueden venir de la lluvia o de otra cosa.'],
      ['ext', 'Que la parcela sea más grande', 'una parcela más grande no dice qué habría pasado sin fertilizante.'],
      ['abs', 'Que todas las parcelas del país usen el fertilizante', 'no hace falta probar en todas: falta una parcela con qué comparar.'],
    ], 'F'),
    Q(T('La lonchera saludable', ['mural', 'Mural de 3.º A', 'la tutora de 3.º A', 'las familias'], [
      'Sorteamos 3.º A en dos grupos parecidos.', 'Un grupo trajo fruta en la lonchera un mes; el otro, galletas.', 'El grupo de la fruta se quejó menos de hambre a media mañana.',
    ]), null, 'Que allí la fruta dio menos hambre', 'el sorteo armó dos grupos parecidos, que difieren solo en la lonchera.', [
      ['abs', 'Que la fruta quita el hambre a cualquier persona', 'la prueba es de un salón, durante un mes.'],
      ['choca', 'Que con galletas se quejaron menos', 'el mural dice lo contrario.'],
      ['nada', 'No se puede saber: los grupos eran distintos', 'el sorteo los hizo parecidos.'],
    ]),
    Q(T('El lavado de manos', ['folleto', 'Folleto de la posta de salud de Capachica', 'la posta de salud', 'las familias'], [
      'Los niños que se lavan las manos antes de comer faltan menos al colegio.', 'Son también los que viven más cerca del colegio.',
    ]), null, 'Que lavarse las manos y faltar menos van juntos', 'eso se vio; los que se lavan las manos viven más cerca, así que la causa queda abierta.', [
      ['cau', 'Que lavarse las manos antes de comer hace faltar menos', 'esos niños también viven más cerca: no se sabe cuál de las dos cosas pesa.'],
      ['abs', 'Que ningún niño que se lava las manos falta', 'faltan menos, no nunca.'],
      ['mun', 'Que el jabón mata los microbios', 'eso no lo dice el folleto ni responde la pregunta.'],
    ]),
    Q(T('El techo verde', ['cuaderno', 'Cuaderno del club de ciencias de Desaguadero', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Pusimos plantas sobre el techo del aula de 2.º.', 'Ese mismo mes cambiamos sus ventanas por unas dobles.', 'El aula de 2.º quedó más abrigada que las demás.',
    ]), null, 'Que cambiara una sola cosa en el aula de 2.º', 'en el aula de 2.º cambiaron dos cosas a la vez: las plantas y las ventanas.', [
      ['nada', 'Nada: ya se sabe que las plantas abrigan', 'también cambiaron las ventanas: no se sabe cuál abrigó.'],
      ['ext', 'Que las plantas fueran más grandes', 'plantas más grandes no separan el techo de las ventanas.'],
      ['mun', 'Que el aula tuviera una estufa', 'una estufa sería un tercer cambio.'],
    ], 'F'),
    Q(T('La música en el galpón', ['mural', 'Mural de los criadores de cuyes de Pomata', 'la asociación de criadores', 'los socios'], [
      'En dos galpones iguales, con el mismo alimento, pusimos música en uno.', 'Los cuyes con música subieron más de peso.',
    ]), null, 'Que en esos galpones la música dio cuyes más pesados', 'dos galpones iguales, con el mismo alimento, difieren en una sola cosa: la música.', [
      ['abs', 'Que todo animal engorda con música', 'la prueba es de cuyes, en dos galpones.'],
      ['cau', 'Que el alimento hizo engordar a esos cuyes', 'el alimento fue el mismo en los dos galpones.'],
      ['ext', 'Que la música salía de una radio vieja', 'el mural no dice de dónde salía la música.'],
    ]),
    Q(T('Las horas de sueño', ['cuaderno', 'Cuaderno de la psicóloga del colegio', 'la psicóloga', 'los tutores'], [
      'Preguntamos a 40 alumnos cuánto duermen y qué notas sacan.', 'Los que duermen ocho horas sacan mejores notas.',
    ]), null, 'Que van juntos: falta probar la causa', 'la encuesta vio que van juntas; no comparó grupos parecidos.', [
      ['cau', 'Que dormir ocho horas cada noche sube las notas', 'la encuesta no comparó grupos: solo vio que las dos cosas van juntas.'],
      ['abs', 'Que todo alumno que duerme poco desaprueba', 'el cuaderno habla de 40 alumnos y de mejores notas, no de desaprobar.'],
      ['mun', 'Que a esa edad se necesita dormir mucho', 'el cuaderno no lo dice ni responde la pregunta.'],
    ]),
  ];

  // «En el mundo» de la idea 2. Cotejado en la segunda auditoría (23 dic) con el propio libro de Lind, leído en
  // archive.org (ítem treatisescurvyt00lind, «A treatise of the scurvy», edición de 1753, parte II, cap. IV): «On the
  // 20th of May 1747, I took twelve patients in the scurvy, on board the Salisbury at sea. Their cases were as similar as
  // I could have them» (encías podridas, manchas, lasitud, debilidad de rodillas); «one diet common to all»; de dos en
  // dos: sidra, elixir de vitriolo, vinagre, agua de mar, dos naranjas y un limón al día, y un electuario; «the most
  // sudden and visible good effects were perceived from the use of the oranges and lemons». Se cuenta sin cita textual.
  const MUNDO_2 = {
    hecho: 'Los limones de James Lind',
    parrafos: [
      'En 1747, en el barco Salisbury, el médico James Lind atendía a marineros con escorbuto, una enfermedad que daña las encías y deja sin fuerzas. Eligió a doce enfermos tan parecidos como pudo, les dio la misma comida y los separó en seis parejas.',
      'Cada pareja recibió un remedio distinto, como sidra, vinagre o agua de mar. La pareja que recibió naranjas y limones fue la que mejoró más rápido y más a la vista. Después, Lind contó su comparación en un tratado sobre el escorbuto.',
    ],
    pregunta: {
      texto: '¿Por qué la comparación de Lind apuntaba a los cítricos como remedio?',
      opciones: [
        { id: 'c', texto: 'Porque las parejas se parecían y cambiaba el remedio', correcta: true },
        { id: 'e1', texto: 'Porque probó con muchos enfermos', error: 'RV67', siFuera: 'Es cierto que el estudio midió algo, pero fueron solo doce enfermos: lo que lo hizo útil fue que las parejas se diferenciaban nada más en el remedio.' },
        { id: 'e2', texto: 'Porque probó que los cítricos curan cualquier enfermedad', error: 'RV11', siFuera: 'Bien que partiste de lo que encontró Lind, pero su comparación era de escorbuto, con doce marineros: no habla de cualquier enfermedad.' },
      ],
      porque: 'Los enfermos eran parecidos y comían lo mismo; entre las parejas solo cambiaba el remedio. Por eso la mejora apuntaba a los cítricos.',
    },
    fuente: 'James Lind, A Treatise of the Scurvy (edición de 1753), parte II, capítulo IV; leído en archive.org.',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['A', 'C', 'B', 'C', 'A'], ['C', 'D', 'E', 'A', 'B'], 10, RES_2, AHORA_2);
  const metodo = {
    id: 'metodo',
    titulo: 'La comparación decide',
    pregunta: '¿Qué hace falta para que un estudio pueda decir la causa?',
    temas: ['Rasgos del texto científico'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El informe de las habas', texto: 'La profesora de Ciencias pegó en el mural el informe del biohuerto: unas habas, un abono de lombriz y una conclusión.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(MACETAS('sin', 'una'), 's', CONCLUYE_2), estado: {} } },
        { titulo: '¿Fue el jarabe?', texto: 'Tomas un jarabe y el resfrío se te pasa en tres días. ¿Fue el jarabe? Con un solo caso no se sabe: quizá se te habría pasado igual. Por eso un estudio cuenta su método: cómo lo averiguó.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el informe con los dos controles: cuántas macetas hay y cuántas cosas cambian. Lee si la conclusión de abajo se puede decir, y qué oración se pinta de naranja.' },
      ],
    },
    actividad: 'Armar el informe de las habas y ver cuándo permite decir que el abono funcionó.',
    aprendizaje: 'Un estudio puede decir la causa si compara dos grupos parecidos que difieren en una sola cosa; lo hallado vale para el grupo estudiado.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(I2, P2, 'El club de ciencias anotó esto en su cuaderno. ¿Qué permite concluir el estudio?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'o', c2: 'i' }, fondo: true }, 'Coincide: se sabe lo medido; como cada uno eligió su grupo, la causa queda abierta.'),
    mira: {
      haz: ['Mira qué se midió', 'Busca otra diferencia', 'Decide qué se puede decir'],
      datos: figTx(MUSICA),
      voz: 'Primero, cómo se armaron los grupos.',
      pasos: [
        { estado: marcar(['s1'], 'o', { nuevo: ['s1'] }), texto: 'La 1 dice cómo se armaron los grupos: cada alumno eligió el suyo. Nadie cuidó que fueran parecidos.',
          ecuacion: [prop('1'), ': cada uno eligió'] },
        { estado: { marcas: { s1: 'o', s2: 'i' }, fondo: true, nuevo: ['s2'] }, texto: 'La 2 cuenta lo que se midió: el grupo de la música recordó más palabras. Eso sí se sabe.',
          ecuacion: [cubre('2'), ': lo medido'] },
        { estado: { marcas: { s1: 'o', s2: 'i' }, fondo: true }, texto: 'Quien elige música puede diferir en algo más: quizá ya le gusta memorizar. Con dos diferencias, no se sabe cuál produjo el efecto.',
          ecuacion: [prop('música + otra diferencia'), ' →\u00a0causa abierta'] },
        { estado: { marcas: { s1: 'o', s2: 'f' }, fondo: true, nuevo: ['s2'] }, texto: 'Se puede decir lo medido. Para saber si fue la música, habría que repartir a los alumnos en dos grupos parecidos, por sorteo.',
          ecuacion: [cubre('lo medido'), ' →\u00a0', justo('lo que se puede decir')] },
      ],
    },
    regla: {
      texto: 'Para decir que algo produce un efecto, un estudio compara dos grupos parecidos que se diferencian en una sola cosa. Sin grupo de comparación, no se sabe si el cambio habría pasado igual. Si cambian dos cosas, o si cada uno eligió su grupo, no se sabe cuál produjo el efecto. Lo hallado vale para el grupo estudiado.',
      ecuacion: [cubre('dos grupos parecidos'), ' + ', cubre('una sola diferencia'), ' →\u00a0', justo('se puede decir la causa')],
      voz: 'Antes que el resultado, mira la comparación.',
      condicion: 'el grupo de comparación se parece al estudiado en todo, menos en lo que se prueba; si difiere en algo más, la causa queda abierta.',
      dibujo: fig(figTx(MUSICA), { marcas: { s1: 'o', s2: 'f' }, fondo: true }),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: el sentido que fija el autor (rehecha, etapa 19) ----------
  // Un texto filosófico suele dejar de lado el uso común de una palabra y fijar el suyo. Para decidir un caso se usa el
  // sentido del autor, aunque el caso no aparezca en el texto. Dos preguntas: qué diría el autor del caso (la de
  // siempre) y qué entiende el autor por la palabra (S, con la palabra de cada texto).
  const I3 = {
    id: 'texto-filosofico', etq: 'Caso', preg: '¿Qué diría el autor de este caso?', si: 'es lo que el autor diría del caso',
    otras: { S: { preg: '¿Qué entiende el autor por esa palabra?', si: 'es el sentido que el autor da a la palabra',
      pide: 'Piden el sentido que el autor fija para la palabra: no el de todos los días, ni un ejemplo suelto.' } },
    vozAhora: 'Otro texto. ¿Qué sentido fija el autor, y lo cumple el caso?',
    pide: 'Piden aplicar al caso el sentido que el autor da a la palabra, aunque en la vida diaria se use de otro modo.',
    reglaCorta: 'Un texto filosófico puede fijar el sentido de una palabra. Para decidir un caso se usa ese sentido, no el de todos los días.',
    datos: ['Sentido del autor: lo que el autor dice que entiende por una palabra en su texto.', 'Uso común: lo que la palabra suele querer decir en la vida diaria; el autor puede dejarlo de lado.'],
  };
  const S3 = palabra => ({ k: 'S', preg: `¿Qué entiende el autor por «${palabra}»?` });

  // El juego: la hoja del club de filosofía sobre «amigo» y cuatro casos. Uno solo cumple el sentido del autor.
  const AMIGO = T('¿Quién es un amigo?', ['folleto', 'Hoja del club de filosofía', 'el club de filosofía', 'los alumnos de 5.º'], [
    'Solemos llamar amigo a quien la pasa bien con nosotros.',
    'En esta hoja llamamos amigo a quien busca nuestro bien, aunque a veces nos incomode.',
    'Por eso un amigo puede decirnos lo que no queremos oír.',
  ]);
  // Cada caso: el texto de la tarjeta, si cumple el sentido del autor y por qué.
  const CASOS_3 = {
    1: ['Rosa ríe con Ana en el recreo, pero se burla de ella a sus espaldas.', false, 'la pasan bien, pero Rosa no busca su bien.'],
    2: ['Beto le dice a Luis que copiar en el examen lo puede perjudicar.', true, 'Beto lo incomoda para buscar su bien.'],
    3: ['Carla presta su cuaderno solo a quien le paga.', false, 'Carla busca su propio provecho.'],
    4: ['Dani le da la razón a Mario en todo para no pelear.', false, 'evita pelear, pero no busca su bien.'],
  };
  // El juego de antes de esta idea elegía una de cinco oraciones (k de 1 a 5). Si a un alumno le quedó guardado un caso
  // de ese juego con k = 5, Avance.juegosGuardados lo trae de vuelta: aquí abre en el caso 1 en vez de romperse (la mesa
  // «amistad» retirada también se muda a k = 1 en nucleo/avance.js).
  const caso3 = val => CASOS_3[val && val.k] || CASOS_3[1];
  const JUEGO_3 = {
    consigna: 'El club de filosofía repartió esta hoja sobre la amistad. Elige un caso y mira si cumple lo que la hoja llama amigo.',
    mision: { texto: 'Encuentra el caso que la hoja sí llamaría amistad, aunque incomode.', logrado: val => caso3(val)[1],
      bien: 'El caso 2: Beto incomoda a Luis por el bien de Luis. Eso pide la hoja.' },
    voz: '¿Qué pide la hoja para llamar amigo a alguien? ¿Lo cumple el caso?',
    leyenda: [{ s: prop('naranja'), t: 'el uso de todos los días' }, { s: cubre('turquesa'), t: 'el sentido que fija la hoja' }, { s: justo('violeta'), t: 'el caso que lo cumple' }],
    controles: [{ id: 'k', etiqueta: 'Caso', opciones: [1, 2, 3, 4].map(k => ({ valor: k, texto: `${k}` })), inicio: 1 }],
    dibujo: val => ({ datos: figTx(AMIGO, 's', { etiqueta: 'Caso', t: caso3(val)[0] }),
      estado: { marcas: { s1: 'o', s2: 'i', frase: caso3(val)[1] ? 'f' : 'o' }, fondo: true } }),
    lectura: val => (caso3(val)[1] ? [justo('Cumple'), `: ${caso3(val)[2]}`] : [prop('No cumple'), `: ${caso3(val)[2]}`]),
    minimo: 3,
  };

  // La predicción: otra palabra (trabajo), y un caso que el uso común deja fuera y el autor deja dentro.
  const TRABAJO = T('¿Qué es trabajar?', ['cuaderno', 'Cuaderno de Filosofía de Elena', 'Elena', 'su clase de Filosofía'], [
    'Mucha gente llama trabajo solo a lo que se hace a cambio de un sueldo.',
    'En este texto llamo trabajo a la actividad que cuida o transforma algo para otros.',
  ]);
  const P3 = Q(TRABAJO, 'Una abuela cocina cada día para su familia, sin cobrar.', 'Que sí es trabajo, aunque la abuela no cobre',
    'Elena llama trabajo a lo que cuida o transforma algo para otros. Cocinar para la familia lo cumple, haya sueldo o no.', [
      ['comun', 'Que no es trabajo: nadie le paga un sueldo', 'esa es la idea de todos los días, y Elena la deja de lado en la 2.'],
      ['no', 'No se puede decir: el texto no habla de cocinar', 'la 2 da un sentido que alcanza: cocinar cuida a otros.'],
      ['mun', 'Que la abuela debería cobrar por cocinar', 'el texto no dice qué debería pasar, sino qué llama trabajo.'],
    ]);

  const L1_3 = [
    [Q(T('El valiente', ['folleto', 'Hoja del club de filosofía de Juli', 'el club de filosofía', 'los alumnos'], [
      'Muchos llaman valiente a quien no siente miedo.', 'Yo llamo valiente a quien siente miedo y aun así hace lo que debe.',
    ]), 'Ana teme hablar en público, pero igual defiende a un compañero en la asamblea.', 'Que Ana es valiente: tiene miedo y aun así actúa',
    'el autor llama valiente a quien siente miedo y hace lo que debe: Ana teme y defiende al compañero.', [
      ['comun', 'Que Ana no es valiente, porque siente miedo', 'esa es la idea de muchos, y el autor la deja de lado en la 2.'],
      ['no', 'No se puede decir: el texto no habla de asambleas', 'el sentido del autor alcanza: Ana tiene miedo y hace lo que debe.'],
    ]), 'comun'],
    [Q(T('El rico', ['folleto', 'Revista escolar del colegio de Lampa', 'un alumno de 5.º', 'los lectores'], [
      'Solemos llamar rico a quien tiene mucho dinero.', 'En esta columna llamo rico a quien no necesita más de lo que tiene.',
    ]), 'Don Tito gana poco, pero vive tranquilo con lo que tiene y no desea más.', 'Que don Tito es rico: no necesita más de lo que tiene',
    'la columna llama rico a quien no necesita más de lo que tiene, y don Tito no desea más.', [
      ['comun', 'Que don Tito es pobre, porque gana poco', 'esa es la idea de todos los días; la columna la deja de lado.'],
      ['mun', 'Que con poco dinero nadie vive tranquilo', 'eso no lo dice el texto, y el caso cuenta lo contrario.'],
    ]), 'c'],
    [Q(T('El libre', ['mural', 'Mural del club de filosofía de Ayaviri', 'el club de filosofía', 'todo el colegio'], [
      'Se dice que es libre quien hace lo que le da la gana.', 'Para este mural, libre es quien elige pensando en lo que hace.', 'Seguir cada antojo no es elegir.',
    ]), null, 'Quien elige pensando en lo que hace', 'la 2 fija el sentido: libre es quien elige pensando, y la 3 deja fuera los antojos.', [
      ['comun', 'Quien hace lo que le da la gana', 'eso es lo que «se dice», y la 3 lo deja fuera: seguir antojos no es elegir.'],
      ['ejem', 'Quien vive en el campo y sin horarios', 'vivir sin horarios se parece al uso común, que el mural deja de lado.'],
    ], S3('libre')), 'ejem'],
    [Q(T('El sabio', ['cuaderno', 'Cuaderno de Filosofía de Mateo', 'Mateo', 'su clase de Filosofía'], [
      'Mucha gente llama sabio a quien sabe muchos datos.', 'Aquí llamo sabio a quien usa lo que sabe para vivir mejor con otros.',
    ]), 'Irma gana los concursos de preguntas, pero no ayuda a nadie con lo que sabe.', 'Que Irma no es sabia: no usa lo que sabe con otros',
    'Mateo llama sabio a quien usa lo que sabe para vivir mejor con otros, e Irma no lo usa así.', [
      ['comun', 'Que Irma es sabia porque gana los concursos', 'saber datos es la idea de mucha gente, y Mateo la deja de lado.'],
      ['no', 'No se puede saber: el texto no habla de concursos', 'el sentido de la 2 alcanza para decidir el caso de Irma.'],
    ]), 'c'],
    [Q(T('El descanso', ['folleto', 'Hoja de la tutoría de 4.º', 'la tutora', 'los alumnos de 4.º'], [
      'Solemos pensar que descansar es quedarse quieto.', 'En esta hoja, descansar es cambiar de actividad para recuperar fuerzas.',
    ]), 'Luis pasa la tarde del domingo tejiendo y vuelve renovado el lunes.', 'Que Luis descansó: cambió de actividad y recuperó fuerzas',
    'la hoja llama descanso a cambiar de actividad para recuperar fuerzas, y eso hizo Luis.', [
      ['comun', 'Que Luis no descansó, porque estuvo tejiendo', 'quedarse quieto es la idea común, y la hoja la deja de lado.'],
      ['no', 'No se puede decir: el texto no menciona el tejido', 'la 2 alcanza: tejer es otra actividad, y Luis recuperó fuerzas.'],
    ]), 'no'],
  ];
  const L2_3 = [
    Q(T('El educado', ['cartel', 'Cartel del aula de 3.º B', 'la tutora', 'los alumnos de 3.º B'], [
      'Se suele llamar educado a quien tiene muchos estudios.', 'En esta aula llamamos educado a quien escucha y trata con respeto a los demás.',
    ]), 'Pedro no terminó el colegio, pero escucha a todos y saluda con respeto.', 'Que sí lo es, por su trato con los demás',
    'el cartel llama educado a quien escucha y trata con respeto, y Pedro lo hace.', [
      ['comun', 'Que Pedro no es educado: no terminó el colegio', 'los estudios son la idea de siempre, y el cartel la deja de lado.'],
      ['ext', 'Que Pedro volverá al colegio para terminar sus estudios', 'el caso no dice nada de eso.'],
    ]),
    Q(T('El fuerte', ['folleto', 'Hoja de la charla de tutoría', 'el psicólogo del colegio', 'los alumnos de 5.º'], [
      'Muchos creen que fuerte es quien levanta más peso.', 'En esta charla llamo fuerte a quien se levanta después de cada caída.',
    ]), null, 'Quien se vuelve a levantar después de caer', 'la 2 fija el sentido de la charla: fuerte es quien se levanta después de cada caída.', [
      ['comun', 'Quien levanta más peso que los demás', 'eso creen muchos, y la charla lo deja de lado en la 2.'],
      ['ejem', 'Un deportista que gana una competencia', 'se pide el sentido que da la charla, no un caso.'],
    ], S3('fuerte')),
    Q(T('El generoso', ['mural', 'Mural de la parroquia de Pucará', 'el grupo juvenil', 'la comunidad'], [
      'Solemos llamar generoso a quien da mucho dinero.', 'Para nosotros, generoso es quien da algo que le cuesta, aunque sea poco.',
    ]), 'Un empresario dona mucho dinero, que no le hace falta, para salir en la radio.', 'Que no se le puede llamar generoso',
    'el mural pide dar algo que cueste; ese dinero no le hace falta al empresario.', [
      ['comun', 'Que es generoso: dona una suma de mucho dinero', 'dar mucho dinero es la idea común, y el mural la deja de lado.'],
      ['mun', 'Que salir en la radio ayuda a su negocio', 'eso no lo dice el mural ni decide si es generoso.'],
    ]),
    Q(T('El maestro', ['folleto', 'Revista escolar del colegio de Ácora', 'una alumna de 5.º', 'los lectores'], [
      'Llamamos maestro a quien enseña en una escuela.', 'Este ensayo llama maestro a cualquiera que nos ayuda a ver algo por nosotros mismos.',
    ]), 'Un abuelo enseña a su nieta a leer las nubes para saber si lloverá.', 'Que el abuelo es un maestro para su nieta',
    'el ensayo llama maestro a cualquiera que nos ayuda a ver algo: la nieta aprende a leer las nubes.', [
      ['comun', 'Que no es maestro: no da clases', 'esa es la idea de siempre, y el ensayo la deja de lado.'],
      ['ext', 'Que el abuelo fue profesor de joven', 'el texto y el caso no dicen nada de eso.'],
    ]),
    Q(T('El héroe', ['cartel', 'Cartel del club de lectura de Juliaca', 'el club de lectura', 'los socios'], [
      'En las películas, héroe es quien tiene poderes y vence a los malos.', 'En esta hoja llamamos héroe a quien arriesga algo suyo por el bien de otros.',
    ]), 'Una vecina deja su puesto de venta para ayudar a un niño perdido.', 'Que sí lo es, por lo que arriesgó',
    'la hoja llama héroe a quien arriesga algo suyo por otros: la vecina deja su puesto por el niño.', [
      ['comun', 'Que no es heroína: no tiene poderes ni vence a nadie', 'eso es lo de las películas, y la hoja lo deja de lado.'],
      ['no', 'No se sabe: el texto no habla de un niño perdido', 'el sentido de la hoja alcanza para decidir el caso.'],
    ]),
  ];
  const L3_3 = [
    Q(T('La paz', ['folleto', 'Hoja del club de filosofía de Huancané', 'el club de filosofía', 'los alumnos'], [
      'Muchos dicen que hay paz cuando no hay guerra.', 'En esta hoja llamamos paz a la convivencia en que los conflictos se resuelven conversando.', 'Puede haber conflictos y haber paz.',
    ]), 'En una comunidad sin guerra, dos familias se pelean a golpes por un terreno.', 'Que allí falta la paz que describe la hoja',
    'la hoja pide resolver los conflictos conversando; las familias se pelean a golpes.', [
      ['comun', 'Que hay paz, porque no hay guerra', 'esa es la idea de muchos, y la hoja la deja de lado.'],
      ['no', 'No se puede decir: no habla de terrenos', 'el sentido de la hoja alcanza: el conflicto se resuelve a golpes.'],
      ['abs', 'Que en esa comunidad nunca habrá paz', 'la hoja dice qué es la paz, no qué pasará siempre.'],
      ['mun', 'Que el terreno debe repartirse', 'eso no lo dice la hoja ni decide el caso.'],
    ]),
    Q(T('El juego', ['mural', 'Mural del club de filosofía de Azángaro', 'el club de filosofía', 'todo el colegio'], [
      'Solemos creer que jugar es perder el tiempo.', 'Este mural llama juego a la actividad libre con reglas que uno acepta por gusto.',
    ]), null, 'Una actividad libre con reglas aceptadas', 'la 2 fija el sentido del mural: actividad libre, con reglas que uno acepta por gusto.', [
      ['comun', 'Una manera de perder el tiempo', 'eso es lo que solemos creer, y el mural lo deja de lado.'],
      ['ejem', 'El fútbol que se juega en el recreo', 'eso es un caso de juego, no el sentido que fija el mural.'],
      ['abs', 'Todo lo que se hace en las horas libres', 'el mural pide reglas aceptadas por gusto, no todo lo de las horas libres.'],
      ['choca', 'Una actividad obligatoria, con reglas que uno acepta por miedo', 'el mural dice lo contrario: libre y con reglas aceptadas.'],
    ], S3('juego')),
    Q(T('El honesto', ['cartel', 'Cartel de la dirección del colegio de Moho', 'la dirección', 'los alumnos'], [
      'Se suele pensar que honesto es quien no dice mentiras.', 'En este colegio llamamos honesto a quien actúa igual cuando lo ven y cuando nadie lo ve.',
    ]), 'Marta encuentra una billetera en un pasillo vacío y la entrega a la dirección.', 'Que Marta es honesta en el sentido del cartel',
    'el cartel pide actuar igual aunque nadie vea; el pasillo estaba vacío y Marta entregó la billetera.', [
      ['no', 'No se puede decir: el texto no habla de billeteras', 'el sentido del cartel alcanza para decidir el caso de Marta.'],
      ['abs', 'Que Marta jamás hará nada malo', 'el caso cuenta una sola acción; el cartel no dice qué hará siempre.'],
      ['mun', 'Que lo perdido se deja en la dirección', 'eso puede ser una costumbre; el cartel no lo dice.'],
      ['ext', 'Que alguien vio a Marta entregarla', 'el pasillo estaba vacío: el caso no dice que alguien la viera.'],
    ]),
    Q(T('El ciudadano', ['folleto', 'Revista escolar del colegio de Putina', 'un alumno de 4.º', 'los lectores'], [
      'Muchos creen que ciudadano es quien tiene DNI y puede votar.', 'Para este autor, ciudadano es quien se ocupa de los asuntos que son de todos.',
    ]), 'Un joven de quince años, que aún no vota, organiza la limpieza del río de su barrio.', 'Que ya es ciudadano en ese sentido',
    'el autor llama ciudadano a quien se ocupa de lo que es de todos; el río del barrio es de todos.', [
      ['comun', 'Que no es ciudadano: aún no vota', 'votar es la idea de muchos, y el autor la deja de lado.'],
      ['ext', 'Que el joven quiere ser alcalde algún día', 'el caso no dice nada de eso.'],
      ['nada', 'No se puede decir nada de un menor de edad', 'el sentido del autor no pide edad: alcanza para decidir.'],
      ['choca', 'Que se ocupa de sus propios asuntos', 'limpiar el río del barrio es ocuparse de algo de todos.'],
    ]),
    Q(T('El éxito', ['cuaderno', 'Cuaderno de Filosofía de Saúl', 'Saúl', 'su clase de Filosofía'], [
      'Hay quien mide el éxito por el dinero que gana.', 'Para mí, tiene éxito quien hace bien lo que eligió hacer.',
    ]), 'Elsa es carpintera, gana poco y hace muy bien los muebles; eligió su oficio.', 'Que Elsa tiene éxito en el sentido de Saúl',
    'Saúl llama éxito a hacer bien lo que uno eligió, y Elsa eligió su oficio y lo hace bien.', [
      ['comun', 'Que Elsa no tiene éxito, porque gana poco', 'medir por el dinero es la idea que Saúl deja de lado.'],
      ['abs', 'Que todo carpintero tiene éxito', 'Saúl pide hacer bien lo elegido, no ser carpintero.'],
      ['mun', 'Que los muebles de madera duran muchos años', 'eso no lo dice el texto ni decide el caso.'],
      ['ext', 'Que Elsa vende sus muebles en la feria', 'el caso no dice nada de eso.'],
    ]),
  ];

  const RES_3 = [
    [Q(T('El viejo', ['folleto', 'Hoja del club de filosofía de Lampa', 'el club de filosofía', 'los alumnos'], [
      'Solemos llamar viejo a quien tiene muchos años.', 'En esta hoja, viejo es quien ya no quiere aprender nada nuevo.',
    ]), 'Don Julio tiene ochenta años y se inscribe en un taller de computación.', 'Que no se le puede llamar viejo a don Julio',
    'la hoja llama viejo a quien ya no quiere aprender; don Julio se inscribe en un taller.', [
      ['comun', 'Que es viejo, porque tiene ochenta años', 'contar los años es la idea común, y la hoja la deja de lado.'],
      ['abs', 'Que ningún anciano quiere aprender', 'el caso cuenta lo contrario, y la hoja no habla de todos los ancianos.'],
      ['mun', 'Que la computación es difícil a esa edad', 'eso no lo dice la hoja ni decide el caso.'],
      ['no', 'No se puede decir: el texto no habla de talleres', 'el sentido de la hoja alcanza: don Julio quiere aprender.'],
    ]), 'B'],
    [Q(T('El lujo', ['folleto', 'Revista escolar del colegio de Juli', 'una alumna de 5.º', 'los lectores'], [
      'Para muchos, lujo es lo que cuesta caro.', 'En esta columna llamo lujo a lo que se tiene para mostrarlo a otros.',
    ]), null, 'Lo que se tiene para que otros lo vean', 'la 2 fija el sentido de la columna: lujo es lo que se tiene para mostrarlo.', [
      ['comun', 'Lo que cuesta mucho dinero', 'eso piensan muchos, y la columna lo deja de lado.'],
      ['ejem', 'Un reloj de oro guardado en una vitrina', 'se pide el sentido de la columna, no un caso.'],
      ['choca', 'Lo que se usa todos los días en la casa', 'la columna habla de lo que se tiene para mostrar, no para usar.'],
      ['mun', 'Lo que compran los turistas', 'eso no lo dice la columna.'],
    ], S3('lujo')), 'C'],
    [Q(T('El hogar', ['mural', 'Mural de la tutoría de 2.º', 'la tutora', 'los alumnos de 2.º'], [
      'Solemos llamar hogar a la casa donde vivimos.', 'Aquí llamamos hogar al lugar donde alguien nos espera y nos cuida.',
    ]), 'Lucía vive en una casa grande, pero pasa los días sola y nadie la espera.', 'Que no se puede llamar hogar a esa casa',
    'el mural llama hogar al lugar donde alguien nos espera y nos cuida; a Lucía nadie la espera.', [
      ['comun', 'Que es su hogar, porque ahí vive', 'vivir en una casa es la idea común, y el mural la deja de lado.'],
      ['nada', 'No se puede decir nada sin ver la casa', 'el sentido del mural no pide ver la casa: alcanza con el caso.'],
      ['abs', 'Que ninguna casa grande es un hogar', 'el mural no habla del tamaño de las casas.'],
      ['ext', 'Que Lucía quiere mudarse pronto a otra casa', 'el caso no dice nada de mudarse.'],
    ]), 'A'],
    [Q(T('El pobre', ['cuaderno', 'Cuaderno de Filosofía de Nora', 'Nora', 'su clase de Filosofía'], [
      'Se suele llamar pobre a quien tiene poco dinero.', 'Para mí, pobre es quien no puede hacer lo que valora, aunque tenga dinero.',
    ]), 'Un señor con mucho dinero está enfermo, no puede salir y extraña caminar por el campo.', 'Que el señor sí es pobre en lo que valora',
    'Nora llama pobre a quien no puede hacer lo que valora; el señor no puede caminar por el campo.', [
      ['comun', 'Que no es pobre, porque tiene mucho dinero guardado', 'medir por el dinero es la idea común, y Nora la deja de lado.'],
      ['no', 'No se sabe: el texto no habla de enfermos', 'el sentido de Nora alcanza para decidir el caso.'],
      ['mun', 'Que la salud vale más que el dinero', 'eso se dice mucho; Nora habla de lo que uno puede hacer.'],
      ['choca', 'Que para Nora cuenta el dinero que uno tiene', 'Nora dice lo contrario: se puede ser pobre con dinero.'],
    ]), 'D'],
  ];
  const AHORA_3 = [
    Q(T('Ganar', ['folleto', 'Hoja del club de atletismo de Ayaviri', 'el entrenador', 'los atletas'], [
      'Muchos creen que gana quien llega primero.', 'En este club, gana quien mejora su propia marca.',
    ]), 'Tomás llega último en la carrera, pero bajó su tiempo en dos minutos.', 'Que sí ganó: mejoró su marca',
    'el club llama ganar a mejorar la propia marca, y Tomás bajó su tiempo.', [
      ['comun', 'Que Tomás perdió, porque llegó último', 'llegar primero es lo que creen muchos, y el club lo deja de lado.'],
      ['no', 'No se puede decir: el texto no habla de tiempos', 'el sentido del club alcanza: Tomás bajó su tiempo.'],
      ['abs', 'Que todo el que llega primero gana', 'el club deja de lado esa idea: gana quien mejora su propia marca.'],
    ]),
    Q(T('Respetar', ['cartel', 'Cartel del aula de 5.º A', 'la tutora', 'los alumnos de 5.º A'], [
      'Solemos pensar que respetar es obedecer sin discutir.', 'En esta aula, respetar es tratar al otro como alguien que piensa por sí mismo.',
    ]), null, 'Tratar al otro sabiendo que piensa por sí mismo', 'la 2 fija el sentido del cartel, y deja de lado el de obedecer.', [
      ['comun', 'Obedecer sin discutir lo que nos dicen', 'eso solemos pensar, y el cartel lo deja de lado.'],
      ['ejem', 'Saludar a los mayores en la calle', 'se pide el sentido que fija el cartel, no un caso.'],
      ['choca', 'Decidir por el otro lo que le conviene', 'el cartel dice lo contrario: el otro piensa por sí mismo.'],
    ], S3('respetar')),
    Q(T('El inteligente', ['folleto', 'Hoja de la charla de orientación', 'la psicóloga', 'los alumnos de 5.º'], [
      'Se dice que inteligente es quien saca buenas notas.', 'En esta charla llamo inteligente a quien resuelve bien los problemas que la vida le pone.',
    ]), 'Nilo saca notas bajas, pero arregló la bomba de agua de su comunidad.', 'Que sí lo es, por lo que logró arreglar',
    'la charla llama inteligente a quien resuelve los problemas de la vida, y Nilo arregló la bomba.', [
      ['comun', 'Que no es inteligente, porque en el colegio saca notas bajas', 'las notas son lo que se dice, y la charla lo deja de lado.'],
      ['mun', 'Que la bomba de agua necesitaba un técnico', 'eso no lo dice la charla ni decide el caso.'],
      ['nada', 'No se puede decir nada de Nilo', 'el sentido de la charla alcanza para decidir su caso.'],
    ]),
    Q(T('La fiesta', ['mural', 'Mural del club de filosofía de Pomata', 'el club de filosofía', 'todo el colegio'], [
      'Muchos llaman fiesta a cualquier reunión con música.', 'Este mural llama fiesta a la reunión en que una comunidad celebra algo que le importa.',
    ]), 'En una discoteca suena música toda la noche para desconocidos que no celebran nada.', 'Que no se puede llamar fiesta a eso',
    'el mural pide que una comunidad celebre algo que le importa, y en la discoteca no se celebra nada.', [
      ['comun', 'Que es una fiesta, porque hay música', 'la música es lo que piensan muchos, y el mural lo deja de lado.'],
      ['no', 'No se sabe: el texto no habla de una discoteca', 'el sentido del mural alcanza para decidir el caso.'],
      ['ext', 'Que la discoteca cobra por entrar', 'el caso no dice nada de eso.'],
    ]),
    Q(T('Leer', ['folleto', 'Hoja del plan lector', 'la bibliotecaria', 'los alumnos'], [
      'Solemos decir que lee quien pasa los ojos por las letras.', 'En esta hoja llamamos leer a entender lo que el texto quiere decir.',
    ]), 'Pía repite en voz alta un párrafo en inglés sin entender ninguna palabra.', 'Que Pía no leyó: no entendió lo que decía',
    'la hoja llama leer a entender lo que el texto quiere decir, y Pía no entendió.', [
      ['comun', 'Que sí leyó, porque pronunció en voz alta cada palabra', 'pasar los ojos por las letras es la idea común, y la hoja la deja de lado.'],
      ['abs', 'Que nadie puede leer en inglés', 'la hoja no dice eso; habla de entender.'],
      ['mun', 'Que el inglés se aprende repitiendo', 'eso no lo dice la hoja ni decide el caso.'],
    ]),
    Q(T('El vecino', ['cartel', 'Cartel de la junta vecinal de Chucuito', 'la junta vecinal', 'los vecinos'], [
      'Se suele llamar vecino a quien vive cerca.', 'Para esta junta, vecino es quien se interesa por la vida de su barrio.',
    ]), null, 'Quien se preocupa por su barrio', 'la 2 fija el sentido de la junta: no basta vivir cerca.', [
      ['comun', 'Quien vive en la casa de al lado', 'vivir cerca es lo que se suele decir, y la junta lo deja de lado.'],
      ['ejem', 'El que vive en la casa de enfrente, en el barrio', 'se pide el sentido de la junta, no un caso.'],
      ['choca', 'Quien no se mete en los asuntos del barrio', 'la junta dice lo contrario: el vecino se interesa por el barrio.'],
    ], S3('vecino')),
  ];

  // «En el mundo» de la idea 3. Cotejado en la segunda auditoría (23 dic) con la Stanford Encyclopedia of Philosophy,
  // «Aristotle's Ethics», sección 9 «Friendship» (plato.stanford.edu/entries/aristotle-ethics/): los libros VIII y IX de
  // la Ética tratan de la amistad; tres clases, por «goodness, pleasure, and advantage»; solo en la amistad basada en el
  // carácter hay «a desire to benefit the other person for the sake of the other person»; esa es la «perfect» y las
  // otras dos, «imperfect»: se sostienen porque cada uno ve en el otro una fuente de provecho o de placer, y quienes las
  // tienen «are ready to break off their association abruptly». Que la tercera sea «la más duradera» no está en esa
  // entrada: se quitó. Se cuenta sin cita textual.
  const MUNDO_3 = {
    hecho: 'Las tres amistades de Aristóteles',
    parrafos: [
      'En la antigua Grecia, el filósofo Aristóteles dedicó a la amistad dos libros de su Ética a Nicómaco. Distinguió tres clases: la amistad por lo útil, la amistad por lo agradable y la amistad que busca el bien del otro por el otro mismo.',
      'A las dos primeras las consideró incompletas: se sostienen mientras cada uno saca del otro provecho o gusto, y se rompen con facilidad. A la tercera, en cambio, la consideró la amistad completa. Así, la palabra «amigo» quedaba con un sentido más exigente que el de todos los días.',
    ],
    pregunta: {
      texto: 'Con el sentido más exigente de Aristóteles, ¿quién es amigo completo?',
      opciones: [
        { id: 'c', texto: 'Quien busca el bien del otro por el otro', correcta: true },
        { id: 'e1', texto: 'Quien nos ayuda cuando le conviene', error: 'RV33', siFuera: 'Es cierto que esa idea aparece en el texto, pero esa es la amistad por lo útil, que dura mientras dura el provecho.' },
        { id: 'e2', texto: 'Quien la pasa bien con nosotros en las fiestas', error: 'RV56', siFuera: 'Es cierto que eso podría ser un caso, pero es la amistad por lo agradable: no la completa.' },
      ],
      porque: 'Aristóteles llama completa a la amistad que busca el bien del otro; las otras dos duran lo que duran el provecho o el gusto.',
    },
    fuente: 'Stanford Encyclopedia of Philosophy, «Aristotle\'s Ethics», sección 9: la amistad en los libros VIII y IX de la Ética a Nicómaco.',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['C', 'B', 'A', 'B', 'C'], ['E', 'A', 'B', 'C', 'D'], 10, RES_3, AHORA_3);
  const filosofico = {
    id: 'texto-filosofico',
    titulo: 'El sentido que fija el autor',
    pregunta: '¿Cómo se decide un caso con la palabra de un texto filosófico?',
    temas: ['Rasgos del texto filosófico'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La hoja sobre la amistad', texto: 'El club de filosofía repartió esta hoja en 5.º. Dice qué suele llamarse amigo y qué llama amigo la hoja.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(AMIGO), estado: {} } },
        { titulo: 'Una palabra, dos sentidos', texto: 'En la calle, «pesado» puede ser un costal que cuesta cargar o un compañero que fastidia. Un texto filosófico va más allá: a veces dice con claridad en qué sentido usará una palabra, y desde ahí razona.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un caso con el control. Compáralo con la oración turquesa, la que dice qué llama amigo la hoja, y lee si lo cumple.' },
      ],
    },
    actividad: 'Probar cuatro casos con la hoja de la amistad y ver a cuál llama amigo.',
    aprendizaje: 'En un texto filosófico, un caso se decide con el sentido que el autor fija para la palabra, no con el de todos los días.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(I3, P3, 'Elena escribió esto en su cuaderno de Filosofía. ¿Qué diría Elena del caso?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'o', c2: 'i', frase: 'f' }, fondo: true }, 'Coincide: Elena llama trabajo a lo que cuida a otros, y cocinar para la familia lo cumple.'),
    mira: {
      haz: ['Busca el sentido de Elena', 'Lleva el sentido al caso', 'Decide si la abuela trabaja'],
      datos: figTx(TRABAJO, 's', { etiqueta: 'Caso', t: 'Una abuela cocina cada día para su familia, sin cobrar.' }),
      voz: 'Primero, el uso de todos los días; después, el sentido de Elena.',
      pasos: [
        { estado: marcar(['s1'], 'o', { nuevo: ['s1'] }), texto: 'La 1 trae el uso de todos los días: trabajo es lo que se hace por un sueldo. Elena lo cita para dejarlo de lado.',
          ecuacion: [prop('1'), ': el uso común'] },
        { estado: { marcas: { s1: 'o', s2: 'i' }, fondo: true, nuevo: ['s2'] }, texto: '«En este texto llamo» avisa que la 2 fija el sentido de Elena: trabajo es lo que cuida o transforma algo para otros.',
          ecuacion: [cubre('2'), ': el sentido de Elena'] },
        { estado: { marcas: { s1: 'o', s2: 'i', frase: 'i' }, fondo: true, nuevo: ['frase'] }, texto: 'El caso no aparece en el texto, pero el sentido alcanza: cocinar cada día cuida a la familia.',
          ecuacion: [cubre('cuida a otros'), ' →\u00a0cumple'] },
        { estado: { marcas: { s1: 'o', s2: 'i', frase: 'f' }, fondo: true, nuevo: ['frase'] }, texto: 'Para Elena, la abuela trabaja, aunque no cobre. El sueldo pertenece al uso común, que ella dejó de lado.',
          ecuacion: [cubre('sentido del autor'), ' + caso →\u00a0', justo('la respuesta')] },
      ],
    },
    regla: {
      texto: 'Un texto filosófico suele dejar de lado el uso común de una palabra y fijar el suyo, con avisos como «en este texto llamo» o «para mí». Para decidir un caso se usa el sentido del autor, aunque el caso no aparezca en el texto y aunque el uso común diga otra cosa.',
      ecuacion: [cubre('sentido del autor'), ' ≠ ', prop('uso común')],
      voz: 'Primero, qué llama el autor así; después, el caso.',
      condicion: 'el autor fija el sentido de la palabra en el texto; si no lo fija, la palabra se lee con su uso de todos los días.',
      dibujo: fig(figTx(TRABAJO, 's', { etiqueta: 'Caso', t: 'Una abuela cocina cada día para su familia, sin cobrar.' }), { marcas: { s1: 'o', s2: 'i', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: el caso que pone a prueba (nueva, etapa 19) ----------
  // Una afirmación universal («todo A es B», «ningún A es B», «siempre que A, B») se pone a prueba con un caso que
  // cumple la condición y no el resultado: basta uno para mostrar que no vale para todos. El caso que encaja no la
  // vuelve segura (RVR2); el que no cumple la condición no habla de ella (RVX1); leerla al revés es RVR3. Dos
  // preguntas: qué caso la pondría a prueba (la de siempre, con casos por alternativas) y qué muestra un caso dado (D).
  const I4 = {
    id: 'contraejemplo', etq: 'Caso', preg: '¿Qué caso pondría a prueba la afirmación?', si: 'es el caso que la pone a prueba',
    otras: { D: { preg: '¿Qué muestra este caso sobre la afirmación?', si: 'es lo que el caso muestra',
      pide: 'Piden qué hace el caso con la afirmación: si cumple la condición y falla el resultado, la desmiente; si no, no la decide.' } },
    vozAhora: 'Otra afirmación. ¿Qué condición pone, y qué caso la cumple sin el resultado?',
    pide: 'Piden un caso que cumpla la condición de la afirmación y no tenga el resultado que ella anuncia.',
    reglaCorta: 'Para poner a prueba «todo A es B» se busca un A que no sea B. Un caso que encaja no la vuelve segura, y uno que no es A no habla de ella.',
    datos: ['Afirmación universal: dice que algo vale para todos los de un grupo; la anuncian «todo», «ningún» o «siempre que».', 'Contraejemplo: un caso que cumple la condición y no tiene el resultado; basta uno para mostrar que no vale para todos.'],
  };

  // El juego: el mural de 4.º con una afirmación universal y cuatro casos. Solo uno la pone a prueba.
  const LEER = T('Leer y escribir', ['mural', 'Mural del aula de 4.º', 'un alumno de 4.º', 'sus compañeros'], [
    'Todo el que lee mucho escribe sin faltas.',
    'Lo he visto en mi salón.',
  ]);
  // Cada caso: el texto de la tarjeta, si pone a prueba la afirmación y qué hace con ella.
  const CASOS_4 = {
    1: ['Mía lee mucho y escribe sin faltas.', false, 'Encaja', ': un caso más no la vuelve segura.'],
    2: ['Leo casi no lee y escribe con faltas.', false, 'No habla de él', ': Leo no lee mucho.'],
    3: ['Sara casi no lee y escribe sin faltas.', false, 'No la contradice', ': habla de los que leen mucho.'],
    4: ['Tito lee mucho y escribe con muchas faltas.', true, 'La pone a prueba', ': lee mucho y tiene faltas.'],
  };
  const JUEGO_4 = {
    consigna: 'Un alumno de 4.º pegó esta afirmación en el mural. Elige un caso y mira qué hace con ella.',
    mision: { texto: 'Encuentra el caso que muestra que la afirmación no vale para todos.', logrado: val => CASOS_4[val.k][1],
      bien: 'El caso 4: Tito lee mucho, como pide la condición, y tiene faltas. Basta él.' },
    voz: '¿El caso cumple la condición? ¿Tiene el resultado que anuncia la afirmación?',
    leyenda: [{ s: cubre('turquesa'), t: 'la afirmación que se pone a prueba' }, { s: prop('naranja'), t: 'un caso que no la decide' }, { s: justo('violeta'), t: 'el caso que la pone a prueba' }],
    controles: [{ id: 'k', etiqueta: 'Caso', opciones: [1, 2, 3, 4].map(k => ({ valor: k, texto: `${k}` })), inicio: 1 }],
    dibujo: val => ({ datos: figTx(LEER, 's', { etiqueta: 'Caso', t: CASOS_4[val.k][0] }),
      estado: { marcas: { s1: 'i', frase: CASOS_4[val.k][1] ? 'f' : 'o' }, fondo: true } }),
    lectura: val => [CASOS_4[val.k][1] ? justo(CASOS_4[val.k][2]) : prop(CASOS_4[val.k][2]), CASOS_4[val.k][3]],
    minimo: 3,
  };

  // La predicción: un caso que parece ir en contra y no cumple la condición (otro grupo). El juego no tenía este giro.
  const PLANTAS = T('Las plantas y la luz', ['cuaderno', 'Cuaderno de Ciencias de Rubén', 'Rubén', 'su grupo'], [
    'Toda planta necesita luz para crecer.',
  ]);
  const P4 = Q(PLANTAS, 'En una cueva oscura crece un hongo, que no es una planta.', 'Que no la pone a prueba: un hongo no es planta',
    'la afirmación habla de las plantas. El hongo crece sin luz, pero no cumple la condición: no es una planta.', [
      ['otro', 'Que la desmiente, porque el hongo crece sin luz', 'el caso dice que el hongo no es una planta, y la afirmación solo habla de plantas.'],
      ['conf', 'Que la confirma para todas las plantas', 'un hongo no es una planta, y además un caso que encaja no la vuelve segura.'],
      ['nada', 'No se puede decir nada sin entrar a la cueva', 'el caso ya dice lo necesario: el hongo no es una planta.'],
    ], 'D');

  const L1_4 = [
    [Q(T('Las aves', ['cuaderno', 'Cuaderno de Ciencias de Lucas', 'Lucas', 'su grupo'], [
      'Todas las aves pueden volar.', 'Por eso tienen alas.',
    ]), null, 'Un pingüino: es un ave y no vuela', 'el pingüino cumple la condición, es un ave, y no vuela: muestra que la afirmación no vale para todas.', [
      ['conf', 'Una paloma: es un ave y vuela', 'la paloma encaja, y un caso que encaja no la vuelve segura.'],
      ['inv', 'Un murciélago: vuela y no es un ave', 'el murciélago no es ave: lee la afirmación al revés, desde volar.'],
    ]), 'conf'],
    [Q(T('El sitio en la feria', ['mensaje', 'Grupo de feriantes de Juliaca', 'don Celso', 'los feriantes'], [
      'El que llega antes de las seis siempre consigue sitio en la feria.',
    ]), null, 'Alguien que llegó a las cinco y se quedó sin sitio', 'llegó antes de las seis, como pide la condición, y no consiguió sitio.', [
      ['conf', 'Alguien que llegó a las cinco y consiguió sitio', 'ese caso encaja, y un caso que encaja no basta para probarla.'],
      ['inv', 'Alguien que llegó a las ocho y consiguió sitio', 'no llegó antes de las seis: la afirmación no habla de él.'],
    ]), 'c'],
    [Q(T('El taller de ajedrez', ['mural', 'Mural del taller de ajedrez de Lampa', 'el profesor del taller', 'los padres'], [
      'Todos los alumnos del taller de ajedrez sacan buenas notas en Matemática.',
    ]), 'Iván va al taller de ajedrez y sacó 08 en Matemática.', 'Que la afirmación falla en el caso de Iván', 'Iván cumple la condición, va al taller, y no sacó buena nota: basta él para desmentirla.', [
      ['nada', 'Nada: con un solo caso no se prueba nada', 'Iván va al taller y sacó 08: basta ese caso para desmentir el «todos».'],
      ['mun', 'Que el ajedrez no sirve para la Matemática', 'el caso desmiente la afirmación; no dice para qué sirve el ajedrez.'],
    ], 'D'), 'nada'],
    [Q(T('La combi de la noche', ['mensaje', 'Grupo de vecinos de la urbanización', 'doña Alicia', 'los vecinos'], [
      'Ninguna combi de la ruta 5 pasa después de las diez de la noche.',
    ]), null, 'Una combi de la ruta 5 que pasó a las once', 'es de la ruta 5 y pasó después de las diez: justo lo que la afirmación niega.', [
      ['otro', 'Una combi de la ruta 8 que pasó a las once', 'es de otra ruta: la afirmación no habla de ella.'],
      ['conf', 'Una combi de la ruta 5 que se guardó a las nueve', 'ese caso encaja, y un caso que encaja no basta para probarla.'],
    ]), 'otro'],
    [Q(T('Las tarjetas', ['cartel', 'Cartel de la academia de Juliaca', 'la academia', 'los postulantes'], [
      'Todo el que estudia con tarjetas aprueba el examen.',
    ]), 'Nina estudió con tarjetas y aprobó.', 'Que encaja, y eso no la vuelve segura', 'Nina encaja con la afirmación; un caso que encaja no prueba que valga para todos.', [
      ['conf', 'Que con Nina la afirmación queda probada', 'un caso que encaja no basta: otro alumno con tarjetas podría desaprobar.'],
      ['inv', 'Que quien aprueba estudió con tarjetas', 'eso lee la afirmación al revés, desde aprobar.'],
    ], 'D'), 'c'],
  ];
  const L2_4 = [
    Q(T('Los que viven en el agua', ['cuaderno', 'Cuaderno de Ciencias de Yaneth', 'Yaneth', 'su grupo'], [
      'Todos los animales que viven en el agua son peces.',
    ]), null, 'Un delfín: vive en el agua y es un mamífero', 'el delfín vive en el agua, como pide la condición, y no es pez.', [
      ['conf', 'Una trucha: vive en el agua y es pez', 'la trucha encaja, y un caso que encaja no la vuelve segura.'],
      ['otro', 'Un perro: no vive en el agua ni es pez', 'el perro no cumple la condición: la afirmación no habla de él.'],
    ]),
    Q(T('Los de adelante', ['mensaje', 'Grupo de 3.º B', 'Iris', 'sus compañeros'], [
      'En mi salón, ninguno de los que se sientan adelante desaprueba.',
    ]), 'Raúl se sienta atrás y desaprobó Comunicación.', 'Que Iris no habla de Raúl', 'la afirmación habla de los que se sientan adelante, y Raúl se sienta atrás.', [
      ['otro', 'Que Raúl desmiente lo que dice Iris', 'Raúl no cumple la condición: no se sienta adelante.'],
      ['nada', 'No se puede decir nada con un solo caso', 'el caso basta para ver que no cumple la condición.'],
    ], 'D'),
    Q(T('El pan dorado', ['mensaje', 'Grupo de la panadería escolar', 'la profesora del taller', 'los alumnos del taller'], [
      'Todo pan que se hornea veinte minutos sale dorado.',
    ]), null, 'Un pan horneado veinte minutos que salió pálido', 'se horneó veinte minutos, como pide la condición, y salió pálido.', [
      ['conf', 'Un pan horneado veinte minutos que salió dorado', 'ese pan encaja, y un caso que encaja no basta para probarla.'],
      ['inv', 'Un pan horneado diez minutos que salió dorado', 'no se horneó veinte minutos: la afirmación no habla de él.'],
    ]),
    Q(T('Los metales y el imán', ['cuaderno', 'Cuaderno de Ciencias de Abel', 'Abel', 'su grupo'], [
      'Todos los metales se pegan al imán.', 'Lo probé con clavos y tornillos.',
    ]), null, 'Una olla de aluminio que el imán deja suelta', 'el aluminio es un metal, como pide la condición, y el imán no lo atrae.', [
      ['conf', 'Un clavo de hierro: es metal y se pega', 'el clavo encaja, y un caso que encaja no la vuelve segura.'],
      ['otro', 'Un lápiz de madera: no es metal ni se pega', 'la madera no es metal: la afirmación no habla del lápiz.'],
    ]),
    Q(T('El desayuno', ['folleto', 'Folleto de la tutoría de 5.º', 'la tutora', 'los alumnos de 5.º'], [
      'Todos los que desayunan bien rinden en la primera hora.',
    ]), 'Carlos desayunó bien y rindió en la primera hora.', 'Que es un caso más que no basta para probarla', 'Carlos encaja; un caso que encaja no prueba que valga para todos.', [
      ['conf', 'Que con Carlos queda probada la afirmación', 'otro alumno que desayune bien podría no rendir: un caso que encaja no basta.'],
      ['inv', 'Que el que rinde en la primera hora desayunó bien', 'eso lee la afirmación al revés, desde rendir.'],
    ], 'D'),
  ];
  const L3_4 = [
    Q(T('Los árboles del parque', ['mural', 'Mural del parque de Juliaca', 'la municipalidad', 'los vecinos'], [
      'Todos los árboles del parque pierden sus hojas en invierno.',
    ]), null, 'Un árbol del parque que conserva sus hojas en julio', 'es un árbol del parque, como pide la condición, y en julio, que es invierno, conserva sus hojas.', [
      ['conf', 'Un árbol del parque que se quedó sin hojas en julio', 'ese árbol encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Un árbol de la plaza que conserva sus hojas', 'no es del parque: la afirmación no habla de él.'],
      ['inv', 'Un arbusto del parque que perdió sus hojas en julio', 'el arbusto no es un árbol: eso es leer la afirmación desde perder hojas.'],
      ['nada', 'No se puede probar nada con un solo árbol', 'basta un árbol del parque con hojas en invierno para desmentir un «todos».'],
    ]),
    Q(T('La banda del colegio', ['mural', 'Mural de la banda del colegio de Azángaro', 'el director de la banda', 'los alumnos'], [
      'Todo el que toca en la banda del colegio sabe leer partituras.',
    ]), 'Mario toca el bombo en la banda y no sabe leer partituras.', 'Que la afirmación falla con Mario', 'Mario cumple la condición, toca en la banda, y no lee partituras: basta él.', [
      ['nada', 'Que con un solo caso no se puede decir nada', 'basta un caso que cumpla la condición sin el resultado para desmentirla.'],
      ['inv', 'Que quien lee partituras toca en la banda', 'eso lee la afirmación al revés, desde leer partituras.'],
      ['mun', 'Que para el bombo no hace falta partitura', 'eso no lo dice el mural ni responde la pregunta.'],
      ['abs', 'Que nadie en la banda sabe leer partituras', 'el caso habla de Mario, no de toda la banda.'],
    ], 'D'),
    Q(T('La neblina y la lluvia', ['cuaderno', 'Cuaderno del club de ciencias de Ayaviri', 'el club de ciencias', 'la profesora de Ciencias'], [
      'Cada vez que hay neblina en la mañana, llueve en la tarde.',
    ]), null, 'Un día con neblina en la mañana y tarde seca', 'hubo neblina en la mañana, como pide la condición, y la tarde fue seca.', [
      ['conf', 'Un día con neblina en la mañana y lluvia en la tarde', 'ese día encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Un día de mañana despejada y tarde seca', 'no hubo neblina: la afirmación no habla de ese día.'],
      ['inv', 'Un día de mañana despejada y lluvia en la tarde', 'no hubo neblina: lee la afirmación al revés, desde la lluvia.'],
      ['nada', 'No se puede probar nada con un solo día', 'basta un día con neblina y tarde seca para desmentir el «cada vez».'],
    ]),
    Q(T('Los gatos de Rosa', ['mensaje', 'Grupo de la familia Quispe', 'Rosa', 'su familia'], [
      'Todos los gatos de mi casa duermen de día.',
    ]), 'El perro de Rosa duerme toda la noche.', 'Que el perro queda fuera de esa afirmación', 'la afirmación habla de los gatos de la casa, y el caso es de un perro.', [
      ['otro', 'Que muestra que lo que dice Rosa es falso', 'el perro no cumple la condición: no es un gato.'],
      ['conf', 'Que confirma lo que Rosa dice de los gatos', 'el caso no habla de gatos, así que no la confirma.'],
      ['nada', 'No se puede decir nada sin ver a los gatos', 'el caso basta para ver que no cumple la condición.'],
      ['ext', 'Que el perro y los gatos se llevan mal', 'el mensaje y el caso no dicen nada de eso.'],
    ], 'D'),
    Q(T('La quinua de septiembre', ['folleto', 'Folleto de la cooperativa de Cabana', 'la cooperativa', 'los socios'], [
      'Ninguna quinua sembrada en septiembre se pierde por la helada.',
    ]), null, 'Una quinua de septiembre que se perdió por la helada', 'se sembró en septiembre, como pide la condición, y se perdió por la helada: lo que la afirmación niega.', [
      ['conf', 'Una quinua sembrada en septiembre que se salvó de la helada', 'ese caso encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Una quinua sembrada en noviembre que se perdió por la helada', 'no se sembró en septiembre: la afirmación no habla de ella.'],
      ['nada', 'No se puede probar nada con una sola planta', 'basta una quinua de septiembre perdida para desmentir el «ninguna».'],
      ['mun', 'Una quinua roja que se vendió en la feria', 'eso no tiene que ver con la siembra ni con la helada.'],
    ]),
  ];

  const RES_4 = [
    [Q(T('Los libros con sello', ['cartel', 'Cartel de la biblioteca de Juli', 'la bibliotecaria', 'los lectores'], [
      'Todos los libros de la biblioteca tienen sello.',
    ]), null, 'Un libro de la biblioteca sin sello', 'es de la biblioteca, como pide la condición, y no tiene sello.', [
      ['conf', 'Un libro de la biblioteca que tiene sello', 'ese libro encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Un libro de una casa que no tiene sello', 'no es de la biblioteca: la afirmación no habla de él.'],
      ['inv', 'Un cuaderno con sello que no es de la biblioteca', 'no es de la biblioteca: eso es leer la afirmación desde el sello.'],
      ['nada', 'No se puede probar nada con un solo libro', 'basta un libro de la biblioteca sin sello para desmentir el «todos».'],
    ]), 'C'],
    [Q(T('Las cintas de las llamas', ['mural', 'Mural de la comunidad de Pichacani', 'la comunidad', 'los comuneros'], [
      'Toda llama de la comunidad lleva una cinta en la oreja.',
    ]), 'Una llama de la comunidad no lleva cinta.', 'Que la afirmación falla con esa llama', 'la llama es de la comunidad, como pide la condición, y no lleva cinta: basta ella.', [
      ['nada', 'No se puede decir nada con una sola llama', 'basta un caso que cumpla la condición sin el resultado para desmentirla.'],
      ['conf', 'Que confirma la costumbre de la comunidad', 'la llama no lleva cinta: no encaja con la afirmación.'],
      ['mun', 'Que las cintas sirven para reconocer a los dueños', 'eso no lo dice el mural ni responde la pregunta.'],
      ['abs', 'Que ninguna llama de la comunidad lleva cinta', 'el caso habla de una llama, no de todas.'],
    ], 'D'), 'A'],
    [Q(T('El tren y la lluvia', ['mensaje', 'Grupo de viajeros de Puno', 'don Hugo', 'los viajeros'], [
      'Siempre que llueve, el tren llega tarde.',
    ]), null, 'Un día de lluvia con el tren a tiempo', 'llovió, como pide la condición, y el tren llegó a tiempo.', [
      ['conf', 'Un día de lluvia en que el tren llegó tarde', 'ese día encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Un día seco en que el tren llegó a tiempo', 'no llovió: la afirmación no habla de ese día.'],
      ['inv', 'Un día seco en que el tren llegó tarde', 'no llovió: lee la afirmación al revés, desde la tardanza.'],
      ['mun', 'Un día de feria en que el tren llegó lleno', 'eso no tiene que ver con la lluvia ni con la hora.'],
    ]), 'E'],
    [Q(T('El queso de la feria', ['folleto', 'Folleto de los queseros de Ayaviri', 'la asociación de queseros', 'los compradores'], [
      'Todo queso de Ayaviri se hace con leche fresca.',
    ]), 'Un queso de Ayaviri se hizo con leche fresca del día.', 'Que el queso encaja, aunque todavía falta probarla', 'el queso encaja con la afirmación; un caso que encaja no prueba que valga para todos.', [
      ['conf', 'Que la afirmación queda probada con ese queso', 'otro queso de Ayaviri podría no ser de leche fresca.'],
      ['inv', 'Que todo queso de leche fresca es de Ayaviri', 'eso lee la afirmación al revés, desde la leche fresca.'],
      ['mun', 'Que la leche fresca da mejor sabor', 'eso no lo dice el folleto ni responde la pregunta.'],
      ['ext', 'Que el queso se vendió en la feria', 'el caso no dice nada de eso.'],
    ], 'D'), 'B'],
  ];
  const AHORA_4 = [
    Q(T('Los proyectores', ['cartel', 'Cartel de la dirección del colegio de Lampa', 'la dirección', 'los profesores'], [
      'Todas las aulas del segundo piso tienen proyector.',
    ]), null, 'Un aula del segundo piso sin proyector', 'está en el segundo piso, como pide la condición, y no tiene proyector.', [
      ['conf', 'Un aula del segundo piso con proyector', 'esa aula encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Un aula del primer piso sin proyector', 'no está en el segundo piso: la afirmación no habla de ella.'],
      ['inv', 'Un aula del primer piso con proyector', 'no está en el segundo piso: eso es leer la afirmación desde el proyector.'],
    ]),
    Q(T('El club de vóley', ['mural', 'Mural del club de vóley de Juliaca', 'el entrenador', 'los padres'], [
      'Nadie que entrena en nuestro club se lesiona.',
    ]), 'Lucho entrena en el club y se torció el tobillo.', 'Que la afirmación del club falla con Lucho', 'Lucho entrena en el club, como pide la condición, y se lesionó: basta él.', [
      ['nada', 'Que un solo caso no dice nada', 'basta un caso que cumpla la condición sin el resultado para desmentirla.'],
      ['inv', 'Que quien no entrena en el club se lesiona', 'eso lee la afirmación al revés.'],
      ['mun', 'Que un tobillo torcido se cura con reposo', 'eso no lo dice el mural ni responde la pregunta.'],
    ], 'D'),
    Q(T('Los pozos hondos', ['folleto', 'Folleto de la junta de agua de Taraco', 'la junta de agua', 'los vecinos'], [
      'Todo pozo de más de diez metros da agua limpia.',
    ]), null, 'Un pozo de más de diez metros que no da agua limpia', 'tiene más de diez metros, como pide la condición, y da agua turbia.', [
      ['conf', 'Un pozo de doce metros con agua limpia', 'ese pozo encaja, y un caso que encaja no basta para probarla.'],
      ['otro', 'Un pozo de cinco metros que da agua turbia y con barro', 'no tiene más de diez metros: la afirmación no habla de él.'],
      ['inv', 'Un pozo de cinco metros con agua limpia', 'no tiene más de diez metros: eso es leer la afirmación desde el agua limpia.'],
    ]),
    Q(T('Las loncheras', ['mensaje', 'Grupo de padres de 5.º B', 'la tutora', 'los padres'], [
      'Todos los alumnos de 5.º B traen lonchera.',
    ]), 'Un alumno de 5.º A no trae lonchera.', 'Que la tutora habla de otro salón', 'la afirmación habla de 5.º B, y el alumno es de 5.º A.', [
      ['otro', 'Que muestra que la tutora se equivoca', 'el alumno no cumple la condición: no es de 5.º B.'],
      ['conf', 'Que confirma lo que se dice de 5.º B', 'el caso no habla de 5.º B, así que no la confirma.'],
      ['nada', 'No se puede decir nada sin ver 5.º B', 'el caso basta para ver que no cumple la condición.'],
    ], 'D'),
    Q(T('Los cuyes y la alfalfa', ['mural', 'Mural de los criadores de cuyes de Juli', 'la asociación de criadores', 'los socios'], [
      'Todos los cuyes que comen alfalfa engordan rápido.',
    ]), null, 'Unos cuyes que comen alfalfa y no engordan rápido', 'comen alfalfa, como pide la condición, y engorda despacio.', [
      ['conf', 'Unos cuyes que comen alfalfa y engordan rápido', 'esos cuyes encajan, y un caso que encaja no basta para probarla.'],
      ['inv', 'Unos cuyes que comen pasto y engordan rápido', 'no comen alfalfa: eso es leer la afirmación desde engordar.'],
      ['otro', 'Unos cuyes que comen pasto y engordan despacio', 'no comen alfalfa: la afirmación no habla de ellos.'],
    ]),
    Q(T('Las quenas', ['cartel', 'Cartel del taller de música de Puno', 'el profesor de música', 'los alumnos'], [
      'Toda quena hecha de caña suena bien.',
    ]), 'La quena de caña de Ruth suena bien.', 'Que esa quena encaja y nada más', 'la quena de Ruth encaja; un caso que encaja no prueba que valga para todas.', [
      ['conf', 'Que con esa quena queda probada', 'otra quena de caña podría sonar mal: un caso que encaja no basta.'],
      ['inv', 'Que toda quena que suena bien es de caña', 'eso lee la afirmación al revés, desde sonar bien.'],
      ['ext', 'Que Ruth toca en una banda', 'el caso no dice nada de eso.'],
    ], 'D'),
  ];

  // «En el mundo» de la idea 4. Cotejado en la segunda auditoría (23 dic) con la Stanford Encyclopedia of Philosophy,
  // «The Analysis of Knowledge» (plato.stanford.edu/entries/knowledge-analysis/), secciones 1 y 3: el análisis de tres
  // partes dice que la creencia verdadera y justificada es necesaria y suficiente para saber; la entrada avisa que es
  // «a bit of a convenient fiction» decir que ese análisis «tradicional» fue alguna vez muy aceptado (por eso ya no se
  // dice «durante mucho tiempo, varios filósofos aceptaron»); Gettier, 1963, «Is Justified True Belief Knowledge?»,
  // Analysis 23(6): 121-123 (tres páginas), «presented two cases»; en uno, la creencia resulta verdadera «by the
  // sheerest coincidence»; desde entonces esos contraejemplos se conocen como «Gettier cases». Que Gettier fuera
  // estadounidense no está en la entrada: se quitó. Sin cita textual ni el detalle de sus casos.
  const MUNDO_4 = {
    hecho: 'Los casos de Gettier',
    parrafos: [
      'Una definición muy discutida del saber pone tres condiciones: sabes algo si lo crees, si es verdad y si tienes buenas razones para creerlo. Dicha así, vale para todos: todo el que cumple las tres condiciones sabe.',
      'En 1963, el filósofo Edmund Gettier publicó un artículo de tres páginas con dos casos. En ellos alguien cumple las tres condiciones y, aun así, acierta por pura coincidencia, de modo que no diríamos que sabe. Desde entonces, a los casos de ese tipo se les llama «casos de Gettier».',
    ],
    pregunta: {
      texto: '¿Qué hicieron los casos de Gettier con aquella definición del saber?',
      opciones: [
        { id: 'c', texto: 'La pusieron a prueba: cumplían las condiciones y no eran saber', correcta: true },
        { id: 'e1', texto: 'La confirmaron, porque cumplían las tres condiciones', error: 'RVR2', siFuera: 'Es cierto que esos casos cumplían las condiciones, pero no eran saber: por eso iban en contra de la definición.' },
        { id: 'e2', texto: 'Nada: unos pocos casos no cuentan contra ella', error: 'RV34', siFuera: 'Bien que no quisiste agregar nada, pero contra un «todos» basta un caso que cumpla la condición sin el resultado.' },
      ],
      porque: 'La definición decía que todo el que cumple las tres condiciones sabe. Un caso que las cumple y no es saber basta para mostrar que no vale para todos.',
    },
    fuente: 'Stanford Encyclopedia of Philosophy, «The Analysis of Knowledge», secciones 1 y 3; Gettier (1963), Analysis 23(6): 121-123.',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'C', 'A', 'A', 'B'], ['B', 'C', 'D', 'E', 'A'], 10, RES_4, AHORA_4);
  const contraejemplo = {
    id: 'contraejemplo',
    titulo: 'El caso que pone a prueba',
    pregunta: '¿Qué caso muestra que una afirmación no vale para todos?',
    temas: ['Rasgos del texto filosófico', 'Rasgos del texto científico'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La afirmación del mural', texto: 'Un alumno de 4.º pegó esta afirmación en el mural de su aula. Habla de todos los que leen mucho.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(LEER), estado: {} } },
        { titulo: 'Basta uno', texto: 'Si alguien dice «todos los perros del barrio ladran de noche», no hace falta revisar a cada perro para dudar. Basta un perro del barrio que pase la noche callado. Los científicos y los filósofos ponen a prueba así sus afirmaciones.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un caso con el control. Pregúntate dos cosas: si el caso lee mucho, y si escribe sin faltas. Lee qué hace el caso con la afirmación.' },
      ],
    },
    actividad: 'Probar cuatro casos contra la afirmación del mural y ver cuál la pone a prueba.',
    aprendizaje: 'Una afirmación sobre todos se pone a prueba con un caso que cumple la condición y no el resultado.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(I4, P4, 'Rubén escribió esto en su cuaderno. ¿Qué muestra el caso?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', frase: 'o' }, fondo: true }, 'Coincide: el hongo crece sin luz, pero no es una planta; la afirmación no habla de él.'),
    mira: {
      haz: ['Mira si el hongo es planta', 'Piensa qué caso haría falta', 'Decide sobre la afirmación'],
      datos: figTx(PLANTAS, 's', { etiqueta: 'Caso', t: 'En una cueva oscura crece un hongo, que no es una planta.' }),
      voz: 'Primero, de quiénes habla la afirmación.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La afirmación habla de todas las plantas: su condición es ser planta, y su resultado, necesitar luz.',
          ecuacion: [cubre('planta'), ' →\u00a0necesita luz'] },
        { estado: { marcas: { s1: 'i', frase: 'o' }, fondo: true, nuevo: ['frase'] }, texto: 'El hongo crece sin luz, y por eso parece ir en contra. Pero el caso dice que no es una planta: no cumple la condición.',
          ecuacion: [prop('hongo'), ': no es planta'] },
        { estado: { marcas: { s1: 'i', frase: 'o' }, fondo: true }, texto: 'Para ponerla a prueba haría falta una planta que crezca sin luz. Un caso de otro grupo no la decide.',
          ecuacion: [cubre('planta'), ' + sin luz →\u00a0la pondría a prueba'] },
        { estado: { marcas: { s1: 'i', frase: 'o' }, fondo: true }, texto: 'Así que el hongo no la pone a prueba: no la desmiente ni la confirma. La afirmación sigue en pie hasta que aparezca una planta así.',
          ecuacion: [prop('otro grupo'), ' →\u00a0', justo('no la decide')] },
      ],
    },
    regla: {
      texto: 'Una afirmación sobre todos («todo A es B», «ningún A es B», «siempre que A, B») se pone a prueba con un caso que cumple la condición y no tiene el resultado. Basta uno para mostrar que no vale para todos. Un caso que encaja no la vuelve segura, y uno que no cumple la condición no habla de ella.',
      ecuacion: [cubre('cumple la condición'), ' + ', prop('falla el resultado'), ' →\u00a0', justo('contraejemplo')],
      voz: 'Primero, la condición; después, el resultado.',
      condicion: 'el caso cumple de verdad la condición de la afirmación; si es de otro grupo, no la desmiente aunque parezca ir en contra.',
      dibujo: fig(figTx(PLANTAS, 's', { etiqueta: 'Caso', t: 'En una cueva oscura crece un hongo, que no es una planta.' }), { marcas: { s1: 'i', frase: 'o' }, fondo: true }),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Glosario: los términos que cada idea estrena ----------
  // Los de la v0.2.0 que ya no se usan («evidencia», «correlación», «límite») salen: ninguna idea los nombra. Ningún
  // ejemplo trae la respuesta de una predicción (vicuñas, música, trabajo, hongo).
  const G_1 = [
    { termino: 'texto científico', def: 'Texto que cuenta lo que se observó o se midió, cómo se obtuvo y qué explicación se propone.',
      simple: 'Un texto que cuenta un estudio: qué se vio y cómo se explica.',
      ejemplos: ['El informe de un club de ciencias sobre su biohuerto es un texto científico.', 'Un texto científico separa lo que se midió de lo que se cree que lo explica.', 'Los artículos de las revistas de ciencia son textos científicos.'],
      formas: ['texto científico', 'textos científicos'], ver: ['observación', 'hipótesis'] },
    { termino: 'observación', def: 'Lo que se vio, se contó o se midió en un estudio; el texto lo da como un hecho.',
      simple: 'Lo que alguien vio, contó o midió.',
      ejemplos: ['«El agua hirvió a los cinco minutos» cuenta una observación.', 'Una observación suele traer números: cuántos, cuánto o cuándo.', 'Verbos como «contamos» o «medimos» anuncian una observación.'],
      formas: ['observación', 'observaciones', 'observado', 'observada'], ver: ['hipótesis'] },
    { termino: 'hipótesis', def: 'Explicación propuesta que todavía no se comprobó.',
      simple: 'Una explicación que alguien propone y que falta comprobar.',
      ejemplos: ['«Quizá el pan se endureció porque la bolsa quedó abierta» es una hipótesis.', 'Una hipótesis se pone a prueba con nuevas observaciones.', 'Palabras como «quizá», «podría» o «creemos» suelen anunciar una hipótesis.'],
      formas: ['hipótesis'], ver: ['observación', 'método'] },
  ];
  const G_2 = [
    { termino: 'método', def: 'El modo en que un estudio obtuvo sus datos: qué midió, a quiénes y con qué los comparó.',
      simple: 'Cómo se hizo el estudio.',
      ejemplos: ['Medir dos parcelas iguales, una con riego y otra sin riego, es un método.', 'El método dice hasta dónde puede llegar la conclusión.', 'Un buen informe cuenta su método antes que su resultado.'],
      formas: ['método', 'métodos'], ver: ['grupo de comparación'] },
    { termino: 'grupo de comparación', def: 'Grupo parecido al estudiado que no recibe lo que se quiere probar.',
      simple: 'El grupo que sirve para comparar.',
      ejemplos: ['Para probar un riego nuevo, la parcela sin ese riego es el grupo de comparación.', 'Sin grupo de comparación no se sabe si el cambio habría pasado igual.', 'El grupo de comparación debe parecerse al otro en todo lo demás.'],
      formas: ['grupo de comparación', 'grupos de comparación'], ver: ['método', 'sorteo'] },
    { termino: 'sorteo', def: 'Reparto al azar de las personas o las cosas de un estudio en grupos, para que los grupos empiecen parecidos.',
      simple: 'Repartir los grupos al azar.',
      ejemplos: ['Sacar papelitos de una bolsa para armar dos grupos es un sorteo.', 'En un sorteo, el azar reparte a cada uno.', 'Los estudios usan el sorteo para que los grupos empiecen parecidos.'],
      formas: ['sorteo', 'sorteos', 'sortear', 'sorteamos'], ver: ['grupo de comparación'] },
  ];
  const G_3 = [
    { termino: 'texto filosófico', def: 'Texto que se pregunta qué es algo general, fija el sentido de sus palabras y razona desde ahí.',
      simple: 'Un texto que piensa qué significa algo, como la justicia.',
      ejemplos: ['Una hoja que pregunta qué es ser justo es un texto filosófico.', 'Un texto filosófico suele decir en qué sentido usará una palabra.', 'En el colegio, los textos filosóficos se leen en Filosofía y en Comunicación.'],
      formas: ['texto filosófico', 'textos filosóficos'], ver: ['sentido del autor', 'uso común'] },
    { termino: 'sentido del autor', def: 'Lo que el autor dice que entiende por una palabra en su texto, aunque el uso común sea otro.',
      simple: 'Lo que el autor quiere decir con una palabra.',
      ejemplos: ['Si el autor escribe «llamo justo a quien da a cada uno lo suyo», ese es su sentido de «justo».', 'El sentido del autor se busca en frases como «en este texto llamo».', 'Para decidir un caso, se usa el sentido del autor.'],
      formas: ['sentido del autor'], ver: ['uso común'] },
    { termino: 'uso común', def: 'Lo que una palabra suele querer decir en la vida diaria.',
      simple: 'Lo que la palabra significa para casi todos.',
      ejemplos: ['En el uso común, «pesado» puede ser un costal difícil de cargar.', 'Un autor puede citar el uso común para dejarlo de lado.', 'Frases como «solemos llamar» o «mucha gente llama» presentan el uso común.'],
      formas: ['uso común', 'usos comunes'], ver: ['sentido del autor'] },
  ];
  const G_4 = [
    { termino: 'afirmación universal', def: 'Afirmación que dice que algo vale para todos los de un grupo, sin excepción.',
      simple: 'Una afirmación sobre todos los de un grupo.',
      ejemplos: ['«Todos los ríos de la región bajan al lago» es una afirmación universal.', 'Las palabras «todo», «ningún» y «siempre que» anuncian una afirmación universal.', 'Una afirmación universal no se prueba juntando casos que encajan.'],
      formas: ['afirmación universal', 'afirmaciones universales'], ver: ['contraejemplo'] },
    { termino: 'contraejemplo', def: 'Caso que cumple la condición de una afirmación universal y no tiene su resultado.',
      simple: 'Un caso que muestra que algo no vale para todos.',
      ejemplos: ['Contra «todos los gatos son negros», un gato blanco es un contraejemplo.', 'Basta un contraejemplo para que una afirmación no valga para todos.', 'En Matemática también se usan contraejemplos.'],
      formas: ['contraejemplo', 'contraejemplos'], ver: ['afirmación universal'] },
  ];

  // La historia. Cotejada en la segunda auditoría (23 dic) con MacTutor (Universidad de St Andrews), «The Royal Society»
  // (mathshistory.st-andrews.ac.uk/Societies/RS/): la Sociedad «valued experimental work very highly»; «soon decided
  // that it needed a publication to record its work»; en 1665 su Consejo aprobó que las Philosophical Transactions,
  // «to be composed by Mr Oldenburg» (uno de sus secretarios), se imprimieran «the first Monday of every month». Que
  // fuera «una de las primeras revistas científicas» y que reuniera cartas «para que otros pudieran revisarlo» no está
  // en esa página: se quitó.
  const HISTORIA = {
    texto: 'En 1665, la Royal Society de Londres, una sociedad que daba mucho valor a los experimentos, decidió imprimir cada mes las Philosophical Transactions, preparadas por su secretario Henry Oldenburg. Quería una publicación donde quedara anotado su trabajo. Los textos científicos de hoy hacen lo mismo: dejan por escrito qué se observó y cómo se obtuvo.',
    pregunta: '¿Por qué un estudio cuenta cómo se hizo?',
    fuente: { titulo: 'MacTutor (Universidad de St Andrews): «The Royal Society»', url: 'https://mathshistory.st-andrews.ac.uk/Societies/RS/' },
  };

  // ---------- Laboratorio: una mesa por idea (dos en la idea 2), con el juego sin la misión y sus retos ----------
  // «cuanto-dice» conserva su id y sus controles (método, conclusión, alcance), ahora en rv-soporte; «informe» y
  // «amistad» salen y lo guardado pasa a «cuaderno» y «amigo» (nucleo/avance.js, REHECHAS_E6 y mesaRetirada).
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaCuaderno = Object.assign({ id: 'cuaderno', titulo: 'Las lombrices del biohuerto', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Busca la oración que cuenta una medida hecha con un instrumento.', logrado: val => val.k === 3, bien: 'La 3: midieron la tierra con un termómetro.' },
      { texto: 'Busca la oración que dice por qué pudieron bajar las lombrices.', logrado: val => val.k === 4, bien: 'La 4 lo propone con «quizá»: falta comprobarlo.' },
      { texto: 'Guarda las dos oraciones que cuentan lombrices.', logrado: (val, g) => guarda(val, g, x => x.k === 1) && guarda(val, g, x => x.k === 2),
        bien: 'La 1 y la 2 cuentan lombrices: son lo observado.' },
    ] });
  const mesaMacetas = Object.assign({ id: 'macetas', titulo: 'Las habas del biohuerto', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Arma un estudio con dos macetas que igual no permita concluir.', logrado: val => val.comp === 'con' && val.dif === 'dos', bien: 'Hay con qué comparar, pero cambiaron el abono y la luz.' },
      { texto: 'Arma el estudio que tiene los dos problemas a la vez.', logrado: val => val.comp === 'sin' && val.dif === 'dos', bien: 'Una sola maceta, y además cambió la luz.' },
      { texto: 'Guarda dos estudios que fallen por razones distintas.',
        logrado: (val, g) => guarda(val, g, x => x.comp === 'sin' && x.dif === 'una') && guarda(val, g, x => x.comp === 'con' && x.dif === 'dos'),
        bien: 'A uno le falta con qué comparar; al otro le sobra una diferencia.' },
    ] });

  // La mesa «¿Cuánto puede decir el informe?»: el código revisa tres fallas. Sin comparación no hay «más» que afirmar;
  // «hace comer» pide una sola diferencia, y diez colegios con huerto difieren en más cosas; «en todo el país» va más
  // allá de los colegios estudiados. «Quizá» propone una hipótesis, y eso sí se puede decir.
  const METODO_M = { compara: 'Se compararon con diez colegios sin huerto, de la misma zona.', no: 'No se compararon con colegios sin huerto.' };
  const VERBO_M = { juntos: 'Tener huerto y comer más verdura van juntos', quiza: 'Quizá el huerto haga comer más verdura', causa: 'El huerto hace comer más verdura' };
  const ALCANCE_M = { diez: 'en esos diez colegios.', todos: 'en todo el país.' };
  const fallasM = val => [val.metodo === 'no' && 'sin comparar', val.verbo === 'causa' && 'dice causa', val.alcance === 'todos' && 'generaliza'].filter(Boolean);
  const INFORME_M = val => T('El huerto y la verdura', ['mural', 'Mural de la UGEL', 'la nutricionista', 'los directores'],
    ['En diez colegios con huerto, los alumnos comen verdura cada día.', METODO_M[val.metodo]]);
  const mesaCuanto = {
    id: 'cuanto-dice', titulo: '¿Cuánto puede decir el informe?', pieza: 'rv-soporte',
    consigna: 'Cambia el método, la conclusión y su alcance. Mira cuándo el informe respalda la conclusión y cuándo dice de más.',
    voz: 'La conclusión no puede ir más allá del método.',
    leyenda: [{ s: cubre('turquesa'), t: 'lo que respalda la conclusión' }, { s: prop('naranja'), t: 'lo que falta o dice de más' }, { s: justo('violeta'), t: 'la conclusión, cuando está respaldada' }],
    controles: [
      { id: 'metodo', etiqueta: 'Método', opciones: [{ valor: 'compara', texto: 'compara' }, { valor: 'no', texto: 'no compara' }], inicio: 'compara' },
      { id: 'verbo', etiqueta: 'Conclusión', opciones: [{ valor: 'juntos', texto: 'van juntos' }, { valor: 'quiza', texto: 'quizá' }, { valor: 'causa', texto: 'hace' }], inicio: 'juntos' },
      { id: 'alcance', etiqueta: 'Alcance', opciones: [{ valor: 'diez', texto: 'diez colegios' }, { valor: 'todos', texto: 'todo el país' }], inicio: 'diez' },
    ],
    dibujo: val => {
      const f = fallasM(val);
      return { datos: figTx(INFORME_M(val), 's', { etiqueta: 'Conclusión', t: `${VERBO_M[val.verbo]} ${ALCANCE_M[val.alcance]}` }),
        estado: { marcas: { s1: 'i', s2: val.metodo === 'no' ? 'o' : 'i', frase: f.length ? 'o' : 'f' }, fondo: true } };
    },
    lectura: val => { const f = fallasM(val); return f.length ? [prop('Dice de más'), `: ${f.join(', ')}.`] : [justo('Respaldada'), val.verbo === 'quiza' ? ': como hipótesis.' : ': lo observado.']; },
    minimo: 3,
    invitaciones: [
      { texto: 'Haz que la conclusión diga de más por las tres razones a la vez.', logrado: val => fallasM(val).length === 3,
        bien: 'Sin comparar, con «hace» y para todo el país: tres saltos sobre lo observado.' },
      { texto: 'Compara los colegios y aun así haz que la conclusión diga de más.', logrado: val => val.metodo === 'compara' && fallasM(val).length > 0,
        bien: 'Comparar ayuda, pero los colegios con huerto difieren en más cosas.' },
      { texto: 'Consigue una conclusión respaldada que sea una hipótesis.', logrado: val => fallasM(val).length === 0 && val.verbo === 'quiza',
        bien: '«Quizá» propone sin afirmar: el informe puede sostener eso.' },
      { texto: 'Guarda dos informes que difieran en una parte: uno respaldado y otro no.',
        logrado: (val, g) => g.some(x => ['metodo', 'verbo', 'alcance'].filter(c => x[c] !== val[c]).length === 1 && (fallasM(x).length === 0) !== (fallasM(val).length === 0)),
        bien: 'Una sola parte cambió el respaldo.' },
    ],
  };
  const mesaAmigo = Object.assign({ id: 'amigo', titulo: '¿Quién es un amigo?', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Busca el caso en que alguien evita pelear y aun así no cumple.', logrado: val => val.k === 4, bien: 'Dani le da la razón a Mario, pero no busca su bien.' },
      { texto: 'Busca el caso en que alguien busca su propio provecho.', logrado: val => val.k === 3, bien: 'Carla presta su cuaderno solo a quien le paga.' },
      { texto: 'Guarda el caso de las risas y el del cuaderno prestado.',
        logrado: (val, g) => guarda(val, g, x => x.k === 1) && guarda(val, g, x => x.k === 3), bien: 'Rosa y Carla no buscan el bien del otro: ninguna cumple.' },
    ] });
  const mesaContra = Object.assign({ id: 'contraejemplo', titulo: 'Leer y escribir', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Busca el caso que muestra que la afirmación no vale para todos.', logrado: val => val.k === 4, bien: 'Tito lee mucho y tiene faltas: basta él.' },
      { texto: 'Busca el caso que escribe sin faltas y casi no lee.', logrado: val => val.k === 3, bien: 'Sara no lee mucho: la afirmación no habla de ella.' },
      { texto: 'Guarda los dos casos de los que la afirmación no habla.',
        logrado: (val, g) => guarda(val, g, x => x.k === 2) && guarda(val, g, x => x.k === 3), bien: 'Leo y Sara casi no leen: no cumplen la condición.' },
    ] });

  return {
    unidad: 'razonamiento-verbal.textos-filosoficos-y-cientificos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/textos-filosoficos-y-cientificos.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4],
    laboratorio: [mesaCuaderno, mesaMacetas, mesaCuanto, mesaAmigo, mesaContra],
    // A qué idea pertenece cada mesa. «cuanto-dice» conserva su id (pasa a la idea 2, la del método); «informe» y
    // «amistad» salen (lo guardado pasa a «cuaderno» y «amigo»).
    laboratorioIdeas: {
      cuaderno: ['texto-cientifico'],
      macetas: ['metodo'],
      'cuanto-dice': ['metodo'],
      amigo: ['texto-filosofico'],
      contraejemplo: ['contraejemplo'],
    },
    ideas: [cientifico, metodo, filosofico, contraejemplo],
  };
});
