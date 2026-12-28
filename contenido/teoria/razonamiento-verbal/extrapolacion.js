/*
 * Teoría de «Extrapolación y lectura crítica» (razonamiento-verbal.extrapolacion). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 16, docs/plan-calidad.md §7), con la
 * propuesta de docs/etapa16/propuesta-razonamiento-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. caso-nuevo          «Llevar la relación a otro caso»   rehecha (conserva su id)
 *   2. condicional         «Si pasa esto, pasa aquello»       rehecha (conserva su id)
 *   3. mundos-posibles     «Qué queda en otro mundo»          rehecha (conserva su id)
 *   4. criterio-del-autor  «Lo que el autor aprobaría»        nueva
 * Pide «Inferencias». No usa como términos «compatible» ni «incompatible» (Compatibilidad), «tesis», «argumento» ni
 * «postura» (Textos argumentativos), ni «supuesto» con otro sentido que el de Inferencias (lo que una oración da por
 * cierto): aquí se dice «caso», «cambio» e «imagina».
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen ni un manual. San Marcos pregunta «si X no hubiera ocurrido…»,
 * «de continuar la tendencia…», «aplicar lo que dice el texto a…» y «qué medida aprobaría el autor»
 * (docs/datos/admision-unmsm.csv); los niveles 3 siguen esa forma.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: llevar lo que dice un texto a un caso del que no habla (otro lugar, otro momento, un cambio imaginado, una
 *   propuesta nueva) sin agregarle ni quitarle fuerza, y decir por qué las otras lecturas no salen del texto.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: elige un caso nuevo y ve qué condición cumple y cuál no; elige qué pasó y ve qué deja seguro
 *   un aviso con «si»; cambia una cosa y ve qué oración cambia, cuál queda sin apoyo y cuál sigue; prueba propuestas y
 *   ve cuál aprobaría quien escribe.
 *   Orden de atención: 1.º el texto en su soporte · 2.º el caso o el cambio (la tarjeta de abajo) · 3.º la lectura.
 *   Estados: lo que el texto sostiene (turquesa) · lo que falla, choca o se prueba (naranja) · lo que se puede decir
 *   del caso (violeta) · lo que queda sin apoyo (gris).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia, i (turquesa); lo que falla, choca o
 * se queda sin apoyo, o (naranja); la respuesta, f (violeta). Las marcas van como fondo de la oración entera, sin
 * subrayado. Sin verde ni carmín. Lo comprueba extrapolacion.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV7,
 * RV8, RV9, RV11, RV12, RV33, RV34, RV36, RV63, RVR2, RVR3, RVD3, RVK3 y RVS3 (los de otras unidades, con su mismo
 * sentido), y tres nuevos de esta unidad, todos hipótesis: RVX1 (llevar la relación a un caso que no cumple sus
 * condiciones), RVX2 (quitada la condición o la causa, dar por caído el resultado) y RVX3 (al imaginar un cambio,
 * cambiar también lo que el cambio no toca).
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, y cada trampa es de una familia de error (FAM) con
 * su código. El código comprueba lo que se puede comprobar sin leer (palabras absolutas, repetición, topes, familias
 * sin repetir) y decide los juegos: qué condición cumple cada caso (idea 1), qué deja seguro un condicional (idea 2,
 * por tabla de casos) y qué oración cambia, queda sin apoyo o sigue (idea 3, por dependencias). La clave de cada
 * texto se revisó aparte, en la prueba de la unidad, con un juez escrito leyendo los textos.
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
  const falla = m => { throw new Error(`extrapolacion: ${m}`); };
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
  // Un chat no lleva título ni «Para»: el nombre del chat ya dice con quién se habla. `frase`: la tarjeta de abajo
  // (el caso nuevo, el cambio o la conclusión que se juzga).
  function figTx(tx, pre = 's', frase) {
    const chat = tx.soporte === 'mensaje', ids = idsDe(tx, pre);
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `k${j}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.titulo && !chat ? { titulo: h.titulo } : {}, h.de ? { de: h.de } : {}, h.para && !chat ? { para: h.para } : {}));
    return Object.assign({ soporte: tx.soporte, lugar: tx.lugar, hojas }, frase ? { frase } : {});
  }
  // La hoja del simulacro: el texto (su lugar y su firma arriba) y, al pie, la pregunta con su caso y las alternativas.
  function simTx(numero, tx, alts, pregunta, frase) {
    const ids = idsDe(tx, 'h');
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `h${j}`, titulo: `${tx.lugar} · ${tx.nombre}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.de ? { de: h.de } : {}, h.para ? { para: h.para } : {}));
    return Object.assign({ soporte: 'simulacro', numero, hojas, pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) }, frase ? { frase } : {});
  }

  // ---------- Las trampas: diecisiete familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí; vale para toda pregunta de la familia).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    falta: { cod: 'RVX1', abre: 'Es cierto que el caso se parece al del texto', trampa: 'se fija en lo que el caso tiene de parecido; pero no mira si cumple todas las condiciones.' },
    neg: { cod: 'RVX2', abre: 'Es cierto que esa condición o esa causa ya no está', trampa: 'como falta la condición o la causa, da por caído el resultado; pero puede llegar por otro camino.' },
    mas: { cod: 'RVX3', abre: 'Es cierto que algo cambia', trampa: 'cambia también algo que el cambio no toca.' },
    inv: { cod: 'RVR3', abre: 'Es cierto que usa la regla del texto', trampa: 'usa la regla del texto; pero la lee al revés, del resultado a la condición.' },
    cer: { cod: 'RVR2', abre: 'Bien que seguiste hacia dónde apunta el texto', trampa: 'va hacia donde apunta el texto; pero lo da por seguro o le pone una cifra.' },
    abs: { cod: 'RV11', abre: 'Bien que partiste de lo que dice el texto', trampa: 'parte de lo que dice el texto; pero lo estira a todos, a siempre o a nunca.' },
    con: { cod: 'RV63', abre: 'Es cierto que eso pasa en el texto', trampa: 'repite lo que pasa en el texto; pero el cambio quita justo eso.' },
    choca: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el texto', trampa: 'nombra lo mismo que el texto; pero dice lo contrario de lo que el texto permite.' },
    lit: { cod: 'RV12', abre: 'Es cierto que eso dice el texto', trampa: 'repite lo que el texto dice de su propio caso; pero no responde por el caso nuevo.' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría pasar', trampa: 'suena lógica; pero agrega algo que el texto no dice.' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso puede pasar en la vida', trampa: 'suena a algo que uno sabe del mundo; pero no sale del texto.' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste agregar nada al texto', trampa: 'parece prudente; pero el texto sí permite responder.' },
    no: { cod: 'RV36', abre: 'Es cierto que el texto no nombra ese caso', trampa: 'como el texto no nombra el caso, lo da por imposible; pero que no lo nombre no lo niega.' },
    basta: { cod: 'RVD3', abre: 'Es cierto que ese requisito se cumple', trampa: 've cumplido un requisito y da el resultado por hecho; pero todavía falta otra cosa.' },
    aut: { cod: 'RV33', abre: 'Bien que leíste lo que el texto menciona', trampa: 'toma una opinión que el texto solo cita; pero quien escribe piensa otra cosa.' },
    tema: { cod: 'RVK3', abre: 'Es cierto que habla del mismo tema', trampa: 'habla del mismo tema; pero no sale de la razón que da quien escribe.' },
    baja: { cod: 'RVS3', abre: 'Bien que seguiste la dirección del texto', trampa: 'va en la dirección del texto; pero con menos fuerza de la que el texto pone.' },
  };
  // Palabras que fijan el alcance o la seguridad: si una trampa que generaliza o da por seguro no trae una que el texto
  // (con su caso) no tenga, no es de su familia; si la respuesta trae una que el texto no tiene, dice más de lo que sale.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'solo', 'únicamente', 'seguro', 'seguridad', 'certeza', 'duda', 'único', 'única'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const absNuevas = (frase, base) => { const p = palabrasDe(frase), t = palabrasDe(base); return ABS.filter(w => p.has(w) && !t.has(w)); };
  const VACIAS = new Set('que el la los las un una unos unas de del a al en y o se su sus con por para es no lo le como'.split(' '));
  const llenas = s => [...palabrasDe(s)].filter(w => !VACIAS.has(w));

  // Q(tx, caso, bien, porque, malas, preg): una pregunta. caso: el caso nuevo o el cambio (una oración). malas =
  // [[familia, texto, por]]: `por` dice, contra el texto, por qué esa lectura no sale (empieza en minúscula, termina en
  // punto y no lleva «pero»: la explicación ya lo pone). preg: la pregunta, si no es la de la idea.
  function Q(tx, caso, bien, porque, malas, preg) {
    const dd = `«${tx.nombre}»`, base = `${todoTx(tx)} ${caso}`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (!/^\p{Lu}.*\.$/u.test(caso)) falla(`${dd}: el caso empieza en mayúscula y termina en punto`);
    if (absNuevas(bien, base).length) falla(`${dd}: la buena trae «${absNuevas(bien, base)}», que el texto no tiene`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    if (new Set(fams.map(f => (FAM[f] || {}).cod)).size !== fams.length) falla(`${dd}: dos trampas con el mismo código`);
    const tx0 = palabrasDe(base);
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${dd}: familia ${f}`);
      if (!/\.$/.test(por) || /(^|[^\p{L}])pero([^\p{L}]|$)/u.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula, termina en punto y no lleva «pero»`);
      if (['abs', 'cer'].includes(f) && !absNuevas(t, base).length) falla(`${dd}: «${t}» (${f}) sin una palabra absoluta que el texto no tenga`);
      if (f === 'lit') { const w = llenas(t); if (w.filter(x => tx0.has(x)).length < 0.7 * w.length) falla(`${dd}: «${t}» (lit) no repite el texto`); }
      if (f === 'nada' && !/nada|no se sabe|no se puede/i.test(t)) falla(`${dd}: «${t}» (nada) sin «nada», «no se sabe» ni «no se puede»`);
    }
    if (!/\.$/.test(porque)) falla(`${dd}: el porqué de la buena`);
    return { tx, caso, bien, porque, preg, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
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
  // I = { id, etq: el rótulo de la tarjeta del caso, preg: la pregunta del examen, juzga: la de nivel 1, etq1: la
  // tarjeta de nivel 1, si: lo que dice la respuesta de la buena, datos: las líneas de Datos }.
  const casoDe = (I, q) => ({ etiqueta: I.etq, t: q.caso });
  const pregDe = (I, q) => q.preg || I.preg;
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.bien;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${I.etq}: «${q.caso}» ${I.juzga}`,
      figura: fig(figTx(q.tx, 's', { etiqueta: I.etq1, t }), {}),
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
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${FAM[primera.m.f].trampa}`] }, ...descartes(alts.filter(a => a !== primera)).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(I.si)],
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
      respuesta: [buena(L), ': ', justo(I.si)],
    };
  }
  // «Así se resuelve»: la hoja del simulacro, paso a paso.
  function resuelveDe(I, R) {
    const q = R.q, alts = alternativas(q, 5, R.L), ds = descartes(alts);
    const preg = `${I.etq}: «${q.caso}» ${pregDe(I, q)}`, sop = simTx(R.n, q.tx, alts.map(a => a.t), preg);
    const h = q.tx.hojas[0], quien = `Lo escribe ${h.de}${h.para ? `, para ${h.para}` : ''}.`;
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${preg}`, datos: I.datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', I.si],
      pasos: [
        { tipo: 'pide', texto: I.pide },
        { tipo: 'datos', texto: `«${q.tx.nombre}»: ${q.tx.lugar.replace(/^./, c => c.toLowerCase())}. ${quien} ${I.etq}: «${q.caso}»` },
        { tipo: 'regla', texto: I.reglaCorta },
        { tipo: 'aplica', texto: ds[0] },
        { tipo: 'aplica', texto: ds[1] },
        { tipo: 'sentido', texto: [buena(R.L), `: ${may(q.porque)}`],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.bien).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el texto en su soporte con su caso, la buena y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${q.tx.nombre}». ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: figTx(q.tx, 's', casoDe(I, q)), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(I.si)] },
    };
  }
  // Las piezas de una idea a partir de sus listas: 5 + 5 + 5 ejemplos, 4 hojas y 6 casos de «Ahora tú».
  const GIRO = { 'caso-nuevo': 0, condicional: 1, 'mundos-posibles': 2, 'criterio-del-autor': 3 };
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
      // Cada idea abre en otra hoja (16, 17, 18, 19), para que la primera no sea siempre la 16 (lector en frío, 10 dic).
      resuelve: { pieza: 'rv-soporte', generar(s) { return resuelveDe(I, res[(s + GIRO[I.id]) % res.length]); } },
      ahoraTu: { pieza: 'rv-soporte', voz: I.vozAhora, generar(s) { return ahoraDe(I, AHO[s % AHO.length], s); } },
    };
  }
  // La Predice de una idea (sin Datos): la buena y tres trampas, con el texto en su soporte y su caso.
  function prediceDe(I, q, pregunta, voz, revelar, coincide) {
    const d = figTx(q.tx, 'c', casoDe(I, q));
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(d), revelar: fig(d, revelar), coincide };
  }

  // ---------- Idea 1: llevar la relación a otro caso (rehecha, etapa 16) ----------
  // Un texto dice que algo pasa bajo ciertas condiciones. Llevarlo a un caso nuevo (otro lugar, otro grupo, otro
  // momento) pide revisar esas condiciones: si el caso las cumple, la relación se puede llevar, con la fuerza que le da
  // el texto; si falla una, no; si el caso no dice si la cumple, la respuesta es «depende».
  const I1 = {
    id: 'caso-nuevo', etq: 'Caso nuevo', etq1: 'Conclusión', preg: '¿Qué se puede decir del caso nuevo, según el texto?',
    juzga: '¿Vale esta conclusión para el caso nuevo? ¿Por qué?',
    si: 'es lo que el texto permite decir del caso nuevo', vozAhora: 'Otro texto y otro caso. ¿Cumple todas las condiciones?',
    pide: 'Piden llevar lo que dice el texto a un caso del que no habla.',
    reglaCorta: 'La relación viaja con sus condiciones: si el caso nuevo las cumple todas, se puede llevar; si falla una, no; si el caso no lo dice, depende.',
    datos: ['Extrapolar: llevar lo que dice un texto a un caso del que no habla.', 'Caso nuevo: el lugar, el momento o el grupo al que se lleva.', 'Condición: lo que tiene que cumplirse para que algo pase.'],
  };

  // El juego: el folleto de la totora y tres casos nuevos. El código decide qué condición cumple cada uno.
  const TOTORA = T('La totora', ['folleto', 'Folleto del muelle de Puno', 'la asociación de guías', 'los visitantes'], [
    'En el lago Titicaca, la totora crece junto a las orillas.',
    'Crece donde el agua es poco profunda.',
    'Y donde el agua es tranquila, sin corriente.',
  ]);
  // p: ¿el agua es poco profunda? q: ¿es tranquila?
  const CASOS_1 = {
    laguna: { t: 'Una laguna de Lampa, poco profunda y tranquila.', p: true, q: true },
    rio: { t: 'Un río de Carabaya, poco profundo y con mucha corriente.', p: true, q: false },
    honda: { t: 'Una laguna de Macusani, tranquila y muy honda.', p: false, q: true },
  };
  const viaja = c => c.p && c.q;
  const JUEGO_1 = {
    consigna: 'La asociación de guías reparte este folleto en el muelle. Elige un caso nuevo y mira qué condiciones del folleto cumple.',
    mision: { texto: 'Busca el caso al que sí se puede llevar lo que dice el folleto.', logrado: val => viaja(CASOS_1[val.k]),
      bien: 'La laguna de Lampa: su agua es poco profunda y tranquila, como pide el folleto.' },
    voz: 'No basta con que haya agua: mira qué agua pide el folleto.',
    leyenda: [{ s: cubre('turquesa'), t: 'la condición que el caso cumple' }, { s: prop('naranja'), t: 'la condición que el caso no cumple' }, { s: justo('violeta'), t: 'el caso, cuando se puede llevar' }],
    controles: [{ id: 'k', etiqueta: 'Caso nuevo', opciones: [{ valor: 'laguna', texto: 'laguna baja' }, { valor: 'rio', texto: 'río' }, { valor: 'honda', texto: 'laguna honda' }], inicio: 'rio' }],
    dibujo: val => {
      const c = CASOS_1[val.k];
      return { datos: figTx(TOTORA, 's', { etiqueta: 'Caso nuevo', t: c.t }), estado: { marcas: { s2: c.p ? 'i' : 'o', s3: c.q ? 'i' : 'o', frase: viaja(c) ? 'f' : 'o' }, fondo: true } };
    },
    lectura: val => {
      const c = CASOS_1[val.k];
      return viaja(c) ? [justo('Se puede llevar'), ': el caso cumple la 2 y la 3.'] : [prop('No se puede llevar'), `: el caso no cumple la ${c.p ? 3 : 2}.`];
    },
    minimo: 3,
  };

  // La predicción: un caso que no dice si cumple una de las condiciones. El juego mostró casos que la cumplen o no.
  const CHUNO = T('El chuño', ['folleto', 'Folleto de la feria de Mañazo', 'los productores', 'los visitantes'], [
    'El chuño se hace donde las noches hielan.',
    'También hace falta que el sol del día sea fuerte.',
  ]);
  const P1 = Q(CHUNO, 'Un pueblo donde las noches hielan; no se dice cómo es su sol.', 'Depende de cómo sea allí el sol del día.',
    'el pueblo cumple la primera condición, la helada; de la segunda, el sol fuerte, el caso no dice nada.', [
      ['falta', 'Sí se puede, porque allí las noches hielan.', 'que hiele es una de las dos condiciones; falta saber cómo es el sol.'],
      ['no', 'Quizá no se pueda: el folleto es de Mañazo.', 'el folleto no pone a Mañazo como condición: pide helada y sol fuerte.'],
      ['abs', 'Sí: en toda la sierra se hace chuño.', 'el folleto pone dos condiciones, y no toda la sierra las cumple.'],
    ]);

  // «Así se resuelve» y «Ahora tú» (idea 1): textos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(T('Papas nativas', ['folleto', 'Folleto de la feria de Paucartambo', 'los productores', 'los compradores'], [
      'Estas papas nativas se dan sobre los 3500 metros de altura.', 'Necesitan noches frías para crecer bien.',
    ]), 'Una chacra de la costa, al nivel del mar, con noches tibias.', 'Allí estas papas nativas no darían una buena cosecha.',
    'la chacra no tiene la altura ni las noches frías: fallan las dos condiciones del folleto.', [
      ['mun', 'Se darán bien: en la costa también se siembra papa.', 'en la costa se siembran otras papas; el folleto habla de estas y de sus condiciones.'],
      ['lit', 'Estas papas nativas se dan sobre los 3500 metros.', 'eso dice el folleto de la altura; la pregunta es por la costa.'],
      ['ext', 'En la costa, estas papas crecerían más grandes.', 'el folleto no dice nada del tamaño.'],
      ['nada', 'No se puede decir nada de esa chacra.', 'sí se puede: la chacra no tiene ni la altura ni las noches frías.'],
    ]), 'C'],
    [Q(T('Taller de ajedrez', ['puerta', 'Puerta de la casa de la juventud', 'el profesor de ajedrez', 'los vecinos'], [
      'El taller de ajedrez recibe a chicos de diez a quince años.', 'Solo pide llegar puntual, a las cuatro.',
    ]), 'Mateo tiene doce años y siempre llega antes de las cuatro.', 'A Mateo lo reciben en el taller.',
    'tiene la edad y llega puntual: cumple todo lo que pide el aviso.', [
      ['nada', 'No se sabe si Mateo puede entrar.', 'se sabe: tiene la edad y llega puntual, que es todo lo que pide el aviso.'],
      ['ext', 'Mateo quizá gane el torneo del taller.', 'el aviso no habla de ningún torneo.'],
      ['choca', 'Mateo todavía es muy chico para el taller.', 'el taller recibe desde los diez años, y Mateo tiene doce.'],
      ['abs', 'Todos los chicos del barrio entran al taller.', 'el aviso pone una edad y pide puntualidad: no entra cualquiera.'],
    ]), 'A'],
    [Q(T('Abono de lombriz', ['mural', 'Mural del biohuerto', 'la profesora de Ciencias', 'los alumnos'], [
      'Con abono de lombriz, las habas del biohuerto dieron el doble.', 'Las regamos dos veces por semana.',
    ]), 'Las habas de primaria tendrán el mismo abono; no se dice si las regarán.', 'Podrían dar más, si las riegan igual.',
    'el abono se repite; del riego, que también estuvo, el caso no dice nada.', [
      ['falta', 'Darán el doble: tendrán el mismo abono.', 'el abono es una parte; falta saber si las regarán dos veces por semana.'],
      ['cer', 'Darán el doble con toda seguridad.', 'el mural cuenta lo que pasó una vez con abono y riego: no promete nada seguro.'],
      ['no', 'Quizá no den nada: son otras habas.', 'que sean otras habas no impide llevar la idea con sus condiciones.'],
      ['mun', 'Las lombrices se compran en la feria.', 'el mural no dice de dónde salen las lombrices.'],
    ]), 'E'],
    [Q(T('Pasajeros del bus', ['cuaderno', 'Cuaderno del cobrador', 'don Hugo, cobrador', ''], [
      'Desde que asfaltaron la carretera a Lampa, cada mes llevo más pasajeros.', 'El pasaje no ha cambiado.',
    ]), 'El mes que viene suben el pasaje al doble.', 'Ya no se puede esperar que sigan aumentando.',
    'los pasajeros subieron con el pasaje sin cambiar; con el doble, esa condición ya no está.', [
      ['falta', 'Seguirán aumentando, porque la carretera sigue asfaltada.', 'la carretera sigue, y cambia el pasaje, que era la otra condición.'],
      ['cer', 'Ningún pasajero volverá a subir al bus.', 'el cuaderno no permite asegurar tanto: deja de apoyar el aumento, nada más.'],
      ['lit', 'Desde que asfaltaron la carretera, cada mes hay más pasajeros.', 'eso pasó con el pasaje de antes; la pregunta es por el pasaje al doble.'],
      ['ext', 'Don Hugo podría comprar un bus más grande.', 'el cuaderno no habla de comprar buses.'],
    ]), 'B'],
  ];
  const AHORA_1 = [
    Q(T('Secado de café', ['folleto', 'Folleto de la cooperativa de Sandia', 'la cooperativa', 'los socios'], [
      'El café se seca bien en tres días de sol, extendido sobre mantas.', 'Si llueve, hay que cubrirlo.',
    ]), 'Una semana de lluvia diaria, sin tiempo de sol.', 'Esa semana no se secaría bien, porque falta el sol.',
    'los tres días del folleto son de sol, y esa semana no lo hay.', [
      ['falta', 'Se secará en tres días, como dice el folleto.', 'los tres días del folleto son de sol, y esa semana llueve.'],
      ['ext', 'El café mojado quizá se venda a mitad de precio.', 'el folleto no habla de precios.'],
      ['abs', 'En Sandia, el café nunca se seca.', 'el folleto dice que con sol se seca en tres días.'],
    ]),
    Q(T('Carné de lector', ['puerta', 'Puerta de la biblioteca de Juli', 'la biblioteca', 'los lectores'], [
      'Con carné, cada lector se lleva dos libros por una semana.', 'El carné se saca con el DNI.',
    ]), 'Flor tiene carné y quiere llevarse dos cuentos.', 'Flor se lleva los dos cuentos.',
    'Flor tiene carné, y dos cuentos son dos libros: se cumple lo que pide el aviso.', [
      ['nada', 'No se sabe, porque el aviso no habla de cuentos.', 'un cuento es un libro, y Flor tiene carné.'],
      ['ext', 'Flor podría llevarse también tres revistas.', 'el aviso habla de dos libros; de revistas no dice nada.'],
      ['choca', 'Flor tiene que sacar otro carné con el DNI.', 'Flor ya tiene carné: no le falta nada.'],
    ]),
    Q(T('Descuento de feria', ['cartel', 'Feria de Huancané', 'el puesto de frazadas', 'los compradores'], [
      'Hay descuento para quien lleve tres frazadas o más.', 'El descuento vale hasta el mediodía.',
    ]), 'Un señor quiere cuatro frazadas; no se dice a qué hora llega.', 'Depende de la hora en que llegue.',
    'cuatro frazadas cumplen la cantidad; de la hora, el caso no dice nada.', [
      ['falta', 'Tendrá descuento, porque lleva más de tres frazadas.', 'la cantidad es una condición; falta la hora.'],
      ['choca', 'No tendrá descuento: el cartel dice tres, no cuatro.', 'el cartel dice «tres o más», y cuatro es más.'],
      ['ext', 'Quizá le regalen una frazada más por comprar cuatro.', 'el cartel no ofrece regalos.'],
    ]),
    Q(T('Agua del pozo', ['mural', 'Mural de la junta de agua de Coata', 'la junta de agua', 'los usuarios'], [
      'Cada agosto, el pozo baja y el agua alcanza solo para la mañana.', 'Pasa desde hace seis años.',
    ]), 'El próximo agosto.', 'Probablemente vuelva a alcanzar solo para la mañana.',
    'seis agostos iguales apoyan que el séptimo sea parecido, sin volverlo seguro.', [
      ['cer', 'Es seguro que el pozo se secará del todo en agosto.', 'seis años apoyan que baje otra vez; no dicen que se seque.'],
      ['mun', 'En agosto, la gente gasta más agua.', 'el mural no dice cuánto gasta la gente.'],
      ['nada', 'No se puede decir nada del próximo agosto.', 'seis agostos iguales sí permiten una conclusión probable.'],
    ]),
    Q(T('Clases por radio', ['mural', 'Mural del colegio de Capachica', 'el director', 'las familias'], [
      'Las clases por radio funcionaron bien en las casas con radio a pilas.', 'Se escuchaban a las cuatro, cuando los chicos ya habían vuelto del campo.',
    ]), 'Un caserío con radio en cada casa, donde los chicos vuelven del campo a las seis.', 'Allí no las escucharían, porque los chicos vuelven tarde.',
    'hay radio, y a las cuatro los chicos todavía están en el campo: falla la segunda condición.', [
      ['falta', 'Funcionarán bien, porque las familias tienen radio.', 'hay radio, y a las cuatro los chicos todavía no han vuelto.'],
      ['abs', 'Las clases por radio no sirven en ningún caserío.', 'el mural dice que funcionaron donde se cumplían las dos condiciones.'],
      ['ext', 'En ese caserío quizá prefieran las clases por televisión.', 'el mural no dice qué prefieren.'],
    ]),
    Q(T('Pintura para techos', ['cartel', 'Ferretería de Ilo', 'la ferretería', 'los clientes'], [
      'Esta pintura protege las calaminas del óxido.', 'Hay que aplicarla sobre la calamina seca y limpia.',
    ]), 'Un techo de calamina en Tacna, recién lavado y ya seco.', 'En ese techo, la pintura protegerá del óxido.',
    'el techo es de calamina y está seco y limpio: cumple lo que pide el cartel.', [
      ['no', 'No sirve allí, porque el cartel es de Ilo.', 'la ciudad no es una condición del cartel; la calamina seca y limpia, sí.'],
      ['ext', 'La pintura durará por lo menos veinte años en ese techo.', 'el cartel no dice cuánto dura.'],
      ['choca', 'En ese techo, la pintura no agarra.', 'el cartel pide calamina seca y limpia, y así está el techo.'],
    ]),
  ];

  const L1_1 = [
    [Q(T('Beca de transporte', ['puerta', 'Puerta de la dirección', 'la directora', 'los alumnos'], [
      'La beca de transporte es para alumnos que viven a más de cinco kilómetros.', 'Además, deben tener asistencia completa.',
    ]), 'Nilda vive a ocho kilómetros y no ha faltado ningún día.', 'A Nilda le corresponde la beca de transporte.',
    'cumple las dos condiciones: vive a más de cinco kilómetros y tiene asistencia completa.', [
      ['nada', 'No se sabe si a Nilda le toca la beca.', 'se sabe: Nilda cumple la distancia y la asistencia.'],
    ]), 'c'],
    [Q(T('Riego por goteo', ['folleto', 'Folleto de la agencia agraria de Majes', 'la agencia agraria', 'los agricultores'], [
      'El riego por goteo ahorra agua en terrenos planos.', 'Funciona con agua limpia, que no tape las mangueras.',
    ]), 'Una chacra plana que riega con agua turbia de acequia.', 'Allí, el goteo no funcionaría bien.',
    'la chacra es plana, y aun así el agua turbia taparía las mangueras: falla la segunda condición.', [
      ['falta', 'Allí el goteo ahorrará agua: la chacra es plana.', 'el agua turbia taparía las mangueras: falla la segunda condición.'],
    ]), 'falta'],
    [Q(T('Préstamo de tablets', ['mural', 'Mural de la biblioteca del colegio', 'la bibliotecaria', 'los alumnos'], [
      'Las tablets se prestan a los alumnos de 4.º y 5.º.', 'Hay que dejar el carné de biblioteca.',
    ]), 'Raúl está en 5.º; no se dice si tiene carné.', 'Depende de si Raúl tiene carné de biblioteca.',
    'Raúl cumple el grado; del carné, que también se pide, el caso no dice nada.', [
      ['falta', 'A Raúl le prestan la tablet: está en 5.º.', 'falta saber si tiene carné: el grado es una de las dos condiciones.'],
    ]), 'c'],
    [Q(T('Venta de chompas', ['cuaderno', 'Cuaderno de cuentas', 'doña Julia, vendedora', ''], [
      'En julio vendí cuarenta chompas en la feria de Juliaca.', 'En julio hace frío y llegan turistas.',
    ]), 'Enero, en la misma feria: hace menos frío y llegan pocos turistas.', 'En enero no se espera la misma venta.',
    'la feria es la misma, y faltan el frío y los turistas que acompañaron la venta de julio.', [
      ['falta', 'En enero venderá lo mismo: es la misma feria.', 'la feria es la misma, y aun así faltan el frío y los turistas de julio.'],
    ]), 'falta'],
    [Q(T('Lechugas del biohuerto', ['mural', 'Mural del aula de 3.º A', 'el profesor de Ciencias', 'los alumnos'], [
      'Las lechugas del biohuerto crecieron bien bajo el techo de plástico.', 'El techo las protege de la helada.',
    ]), 'Sembrar lechugas en el patio, sin techo, en las noches de helada.', 'En el patio, la helada podría dañar las lechugas.',
    'sin techo falta lo que las protegía de la helada.', [
      ['abs', 'Las lechugas siempre crecen bien en el colegio.', 'el mural habla de las que crecieron bajo techo; en el patio, la helada les llega.'],
    ]), 'abs'],
  ];
  const L2_1 = [
    Q(T('Paneles solares', ['folleto', 'Folleto de la feria de ciencias', 'el club de Ciencias', 'los visitantes'], [
      'Un panel solar rinde bien cuando le llega el sol de frente.', 'Con polvo encima, rinde menos.',
    ]), 'Un panel limpio, puesto de frente al sol, en un techo de Moquegua.', 'Ese panel rendirá bien, porque está limpio y de frente.',
    'recibe el sol de frente y no tiene polvo: cumple las dos condiciones del folleto.', [
      ['no', 'No rendirá, porque el folleto no habla de Moquegua.', 'el lugar cambia, y las dos condiciones del folleto se cumplen igual.'],
      ['ext', 'Con el sol de frente, el panel rinde el doble.', 'el folleto dice que rinde bien, no cuánto.'],
    ]),
    Q(T('Truchas de criadero', ['cartel', 'Criadero de Chucuito', 'la asociación de criadores', 'los visitantes'], [
      'La trucha engorda bien en agua fría y con mucho oxígeno.', 'Por eso la criamos en jaulas dentro del lago.',
    ]), 'Un estanque de agua tibia y quieta, en la selva.', 'En ese estanque, la trucha no engordaría igual.',
    'el agua tibia y quieta no es fría ni trae mucho oxígeno: fallan las condiciones del cartel.', [
      ['falta', 'La trucha engordará bien: también es un criadero.', 'el agua tibia y quieta no es fría ni trae mucho oxígeno.'],
      ['mun', 'La trucha de la selva tiene mejor sabor.', 'el cartel no dice nada del sabor.'],
    ]),
    Q(T('Reciclaje de botellas', ['mural', 'Mural del municipio escolar', 'el municipio escolar', 'los alumnos'], [
      'En el turno mañana juntaron mil botellas en un mes.', 'Cada aula tenía su caja, y el viernes se premiaba a la mejor.',
    ]), 'El turno tarde pondrá una caja por aula; no se dice si habrá premio.', 'Con premio, podrían juntar algo parecido.',
    'las cajas se repiten; del premio, que también estuvo, el caso no dice nada.', [
      ['cer', 'Seguro juntarán mil botellas en un mes.', 'con cajas y sin saber del premio, las mil botellas no están aseguradas.'],
      ['no', 'Quizá no junten nada, porque el mural habla de otro turno.', 'que el mural hable de otro turno no impide llevar la idea con sus condiciones.'],
    ]),
    Q(T('El nivel del lago', ['cartel', 'Muelle de Puno', 'la asociación de lancheros', 'los socios'], [
      'En los últimos tres años, el lago bajó unos veinte centímetros por año.', 'En esos años llovió poco.',
    ]), 'El próximo año, si vuelve a llover poco.', 'Probablemente el lago vuelva a bajar.',
    'tres años de poca lluvia y de bajada apoyan que, con poca lluvia otra vez, vuelva a bajar.', [
      ['cer', 'El lago bajará veinte centímetros exactos, sin duda.', 'tres años apoyan lo probable, no una cifra exacta ni segura.'],
      ['mun', 'El lago podría subir en el próximo año.', 'el cartel cuenta tres años de bajada con poca lluvia: nada apoya una subida.'],
    ]),
    Q(T('Aula con ventanas', ['mural', 'Periódico mural del colegio', 'una alumna de 5.º', 'los alumnos'], [
      'En mi aula se lee bien sin prender focos, porque tiene ventanas grandes al este.', 'Nuestras clases son en la mañana.',
    ]), 'Un aula igual, con ventanas al este, para el turno de la noche.', 'De noche, esas ventanas no darán luz para leer.',
    'el aula es igual y falta la mañana: de noche no entra sol por las ventanas.', [
      ['falta', 'También se leerá bien sin focos: el aula es igual.', 'el aula es igual y falta la mañana: de noche no entra sol.'],
      ['ext', 'En el turno de la noche se lee menos.', 'el mural no dice cuánto se lee en cada turno.'],
    ]),
  ];
  const L3_1 = [
    Q(T('Pozas de sal', ['folleto', 'Entrada de las salineras de Maras', 'la comunidad', 'los visitantes'], [
      'En las pozas, el agua salada se evapora con el sol y deja la sal.', 'Por eso se cosecha en los meses secos, de mayo a octubre.',
    ]), 'Enero, con lluvia casi todos los días.', 'En enero casi no se podría cosechar sal.',
    'con lluvia diaria faltan el sol y el tiempo seco que evaporan el agua.', [
      ['falta', 'En enero se cosecha igual, porque las pozas son las mismas.', 'las pozas no cambian, y sin tiempo seco el agua no se evapora.'],
      ['lit', 'La sal se cosecha de mayo a octubre.', 'eso dice el folleto de los meses secos; la pregunta es por enero.'],
      ['ext', 'En enero, la sal podría salir más blanca.', 'el folleto no habla del color de la sal.'],
      ['abs', 'En Maras nunca llueve.', 'el folleto habla de meses secos, así que hay otros que no lo son.'],
    ]),
    Q(T('Tutoría entre compañeros', ['mural', 'Mural de la dirección', 'la subdirectora', 'los profesores'], [
      'En 4.º A, las notas de Matemática subieron con la tutoría entre compañeros.', 'Cada tutor había aprobado el curso y se reunía con su compañero dos veces por semana.',
    ]), 'En 4.º C, los tutores serán alumnos que desaprobaron el curso.', 'En 4.º C no se puede esperar la misma mejora.',
    'hay tutoría, y falta una condición: que el tutor haya aprobado el curso.', [
      ['falta', 'Las notas subirán igual, porque también habrá tutoría.', 'hay tutoría, y falta que el tutor haya aprobado el curso.'],
      ['cer', 'Las notas de 4.º C bajarán con toda seguridad.', 'el mural no permite asegurar una baja: quita el apoyo para esperar la mejora.'],
      ['lit', 'En 4.º A, las notas subieron con la tutoría.', 'eso es lo que pasó en 4.º A; la pregunta es por 4.º C.'],
      ['mun', 'En 4.º C quizá estudian menos que en 4.º A.', 'el mural no compara cuánto estudia cada aula.'],
    ]),
    Q(T('Cuyes de la asociación', ['folleto', 'Folleto de la asociación de criadores de Azángaro', 'la asociación', 'los socios'], [
      'Nuestros cuyes ganan peso rápido con alfalfa fresca todos los días.', 'También necesitan un galpón seco, sin corrientes de aire.',
    ]), 'Una familia de Putina les dará alfalfa fresca a diario; no se dice cómo es su galpón.', 'Ganarán peso rápido si el galpón también es seco y sin corrientes.',
    'la alfalfa se cumple; del galpón, que también se pide, el caso no dice nada.', [
      ['falta', 'Ganarán peso rápido con alfalfa fresca todos los días.', 'la alfalfa es una condición; falta saber cómo es el galpón.'],
      ['no', 'No engordarán: el folleto es de Azángaro, no de Putina.', 'el lugar no es una de las condiciones del folleto.'],
      ['abs', 'Todo cuy engorda rápido con cualquier pasto.', 'el folleto pide alfalfa fresca y un galpón seco, no cualquier pasto.'],
      ['ext', 'En Putina, los cuyes podrían venderse a mejor precio.', 'el folleto no habla de precios.'],
    ]),
    Q(T('Bicicletas prestadas', ['cartel', 'Plaza de Armas de Lampa', 'la municipalidad', 'los vecinos'], [
      'Los domingos se prestan bicicletas a mayores de doce años.', 'Hay que dejar el DNI mientras dure el paseo.',
    ]), 'Un domingo, Camila, de quince años, llega con su DNI.', 'A Camila le prestan una bicicleta ese domingo.',
    'es domingo, Camila pasa de los doce años y trae su DNI: cumple todo.', [
      ['nada', 'No se sabe: el cartel no nombra a Camila.', 'no hace falta que la nombre: Camila cumple el día, la edad y el DNI.'],
      ['ext', 'Camila quizá deje su DNI hasta el lunes.', 'el cartel pide el DNI mientras dure el paseo, no hasta el lunes.'],
      ['choca', 'Camila es muy joven para el préstamo.', 'el cartel pide más de doce años, y Camila tiene quince.'],
      ['abs', 'Le prestan bicicleta a toda persona que la pida.', 'el cartel pone dos condiciones: la edad y el DNI.'],
    ]),
    Q(T('Lectores de la biblioteca', ['mural', 'Mural de la biblioteca de Ayaviri', 'la bibliotecaria', 'los vecinos'], [
      'Desde que abrimos los sábados, cada mes vienen más lectores: 80, 100 y 120.', 'Seguiremos abriendo los sábados.',
    ]), 'El mes que viene, con el mismo horario.', 'Es probable que pasen de 120 lectores.',
    'tres meses de subida, con el horario que sigue igual, apoyan que suba otra vez.', [
      ['cer', 'Seguro vendrán exactamente 140 lectores.', 'tres meses de subida apoyan lo probable, no una cifra segura.'],
      ['mun', 'Los sábados, la gente tiene más tiempo libre.', 'eso no está en el mural, ni responde por el mes que viene.'],
      ['choca', 'Probablemente vendrán menos de 80 lectores el mes que viene.', 'la cuenta viene subiendo cada mes, y el horario sigue igual.'],
      ['abs', 'Todos los vecinos de Ayaviri irán a la biblioteca.', 'el mural cuenta lectores que suben de a pocos, no a todo el pueblo.'],
    ]),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Verificado (10 dic, búsqueda web: nota del Centro Internacional de
  // la Papa del 8 de marzo de 2017, «Indicators show potatoes can grow on Mars», y el estudio posterior en International
  // Journal of Astrobiology, 2017): el suelo se recogió en las Pampas de La Joya (Arequipa), el tubérculo se sembró en
  // (auditoría, 10 dic: los tubérculos chicos salieron en la prueba de 2016 con esa tierra, fuera de la caja; en la caja,
  // del 16 de febrero al 5 de marzo de 2017, la planta brotó y creció; ninguna fuente da tubérculos dentro de ella)
  // una caja sellada (CubeSat) que imitaba condiciones de Marte, en La Molina (Lima), y los resultados se presentaron
  // como preliminares: algunas variedades dieron tubérculos; el suelo era muy salino y se le agregó abono.
  const MUNDO_1 = {
    hecho: 'Papas peruanas en un «Marte» armado en Lima',
    parrafos: [
      'En 2016, el Centro Internacional de la Papa, que tiene su sede en Lima, trajo tierra de las Pampas de La Joya, en Arequipa: un desierto muy seco y salado. En febrero de 2017 sembró una papa en esa tierra, dentro de una caja cerrada que imitaba el aire y el frío de Marte.',
      'La planta brotó y siguió creciendo dentro de la caja cerrada. El centro lo anunció en marzo de 2017 con cuidado: dijo que había indicios a favor de la papa en Marte, sin darlo por probado. La caja cumplía varias condiciones de ese planeta, no todas.',
    ],
    pregunta: {
      texto: 'Con ese experimento, ¿qué se puede decir de sembrar papas en Marte?',
      opciones: [
        { id: 'c', texto: 'Que es posible, aunque no está asegurado', correcta: true },
        { id: 'e1', texto: 'Que es seguro que crecerán allá', error: 'RVR2', siFuera: 'Bien que seguiste hacia dónde apunta el experimento, pero la caja imitaba varias condiciones de Marte, no todas: por eso el centro habló de indicios.' },
        { id: 'e2', texto: 'Que no dice nada, porque Lima no es Marte', error: 'RV36', siFuera: 'Es cierto que el experimento no se hizo en Marte, pero se armó para parecerse a él en lo que importa: la tierra seca y salada, el aire y el frío.' },
      ],
      porque: 'El caso nuevo es Marte. El experimento cumplió varias de sus condiciones, no todas: permite decir «es posible», no «seguro».',
    },
    fuente: 'Centro Internacional de la Papa (CIP), «Indicators show potatoes can grow on Mars», 8 de marzo de 2017.',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'A', 'C', 'B', 'A'], ['A', 'B', 'C', 'D', 'E'], 10, RES_1, AHORA_1);
  const casoNuevo = {
    id: 'caso-nuevo',
    titulo: 'Llevar la relación a otro caso',
    pregunta: '¿Lo que dice un texto vale también para un caso del que no habla?',
    temas: ['Extrapolación cognitiva y referencial'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El folleto del muelle', texto: 'La asociación de guías reparte este folleto en el muelle de Puno. Cuenta dónde crece la totora del lago Titicaca y qué agua necesita.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(TOTORA), estado: {} } },
        { titulo: 'Llevar una idea a otro lado', texto: 'Tu tía lee que en Arequipa subió la venta de paltas y se pregunta si en Juliaca pasará lo mismo. Llevar lo que dice un texto a un caso del que no habla se llama extrapolar.' },
        { titulo: 'Caso nuevo y condiciones', texto: 'El lugar, el momento o el grupo al que llevas la idea es el caso nuevo. Lo que el texto pide para que algo pase son sus condiciones.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un caso nuevo con el control. Mira qué oraciones del folleto se pintan de turquesa y cuáles de naranja, y lee qué pasa con el caso.' },
      ],
    },
    actividad: 'Probar tres casos nuevos contra el folleto de la totora y ver qué condiciones cumplen.',
    aprendizaje: 'Lo que dice un texto se lleva a un caso nuevo solo cuando el caso cumple todas sus condiciones.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(I1, P1, 'Este folleto se reparte en la feria de Mañazo. ¿Se puede hacer chuño en el pueblo del caso nuevo?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', c2: 'o', frase: 'f' }, fondo: true }, 'Coincide: una condición se cumple y de la otra no hay dato.'),
    mira: {
      haz: ['Revisa la otra condición', 'Junta las dos condiciones', 'Mira si importa el lugar'],
      datos: figTx(CHUNO, 's', casoDe(I1, P1)),
      voz: 'Una condición a la vez, contra el caso nuevo.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 pone la primera condición: noches que hielan. El caso nuevo la cumple.',
          ecuacion: [cubre('1'), ': el caso la cumple'] },
        { estado: { marcas: { s1: 'i', s2: 'o' }, fondo: true, nuevo: ['s2'] }, texto: 'La 2 pone otra condición: sol fuerte de día. El caso nuevo no dice cómo es su sol.',
          ecuacion: [prop('2'), ': el caso no lo dice'] },
        { estado: { marcas: { s1: 'i', s2: 'o', frase: 'f' }, fondo: true, nuevo: ['frase'] }, texto: 'Con una condición cumplida y otra sin dato, no se puede responder que sí ni que no. La respuesta depende del sol de ese pueblo.',
          ecuacion: [cubre('1 cumplida'), ' + ', prop('2 sin dato'), ' →\u00a0', justo('depende')] },
        { estado: { marcas: { s1: 'i', s2: 'o', frase: 'f' }, fondo: true }, texto: 'Que el folleto sea de Mañazo no importa: el lugar no es una de sus condiciones. Importan la helada y el sol.',
          ecuacion: [prop('otro lugar'), ' no es ', prop('otra condición')] },
      ],
    },
    regla: {
      texto: 'Extrapolar es llevar lo que dice un texto a un caso nuevo: otro lugar, otro momento u otro grupo. La relación viaja con sus condiciones. Si el caso las cumple todas, se puede llevar, con la fuerza que le da el texto. Si no cumple una, no. Si el caso no lo dice, la respuesta depende de eso.',
      ecuacion: [cubre('relación + condiciones'), ' →\u00a0', prop('caso nuevo'), ' →\u00a0', justo('qué se puede decir')],
      voz: 'Primero las condiciones; después, el caso.',
      condicion: 'el caso nuevo cumple todas las condiciones que el texto nombra; que se parezca en el tema o en el lugar no alcanza.',
      dibujo: fig(figTx(CHUNO, 's', casoDe(I1, P1)), { marcas: { s1: 'i', s2: 'o', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: si pasa esto, pasa aquello (rehecha, etapa 16) ----------
  // Un aviso con «si» une una condición y un resultado. Deja seguro el resultado cuando la condición se cumple, y deja
  // seguro que la condición no se cumplió cuando el resultado no ocurrió. No dice qué pasa sin la condición ni permite
  // ir del resultado a la condición. Con «solo si», la condición es un requisito: sin ella no hay resultado.
  const I2 = {
    id: 'condicional', etq: 'Caso', etq1: 'Conclusión', preg: '¿Qué se puede decir en ese caso, según el texto?',
    juzga: '¿Vale esta conclusión en ese caso? ¿Por qué?',
    si: 'es lo que el texto deja decir en ese caso', vozAhora: 'Otro aviso. ¿Qué parte te dan: la condición o el resultado?',
    pide: 'Piden decir qué pasa en un caso, con una regla que une una condición y un resultado.',
    reglaCorta: 'Con «si»: condición cumplida, resultado seguro; resultado que no ocurrió, condición que no se cumplió. Sin la condición, o desde el resultado, el texto no decide. Con «solo si», sin el requisito no hay resultado.',
    datos: ['Condicional: oración que une una condición y un resultado con «si».', 'Requisito: condición que hace falta para el resultado; se anuncia con «solo si».'],
  };

  // El motor del condicional: los mundos que la regla permite. tipo 'si': no puede haber condición sin resultado;
  // tipo 'solo': no puede haber resultado sin condición. Dado un hecho (parte 'a' = condición, 'b' = resultado, y si
  // ocurre o no), devuelve lo que queda fijado para la otra parte: true, false o null (no se sabe).
  function sigue(tipo, parte, ocurre) {
    const mundos = [[true, true], [true, false], [false, true], [false, false]].filter(([a, b]) => (tipo === 'si' ? !a || b : !b || a));
    const otros = new Set(mundos.filter(([a, b]) => (parte === 'a' ? a : b) === ocurre).map(([a, b]) => (parte === 'a' ? b : a)));
    return otros.size === 1 ? [...otros][0] : null;
  }
  // El juego: el aviso de la feria del libro y tres cosas que pueden pasar el sábado.
  const REGLA_2 = { si: 'Si el sábado llueve, la feria del libro se hará en el coliseo.', solo: 'La feria del libro se hará en el coliseo solo si el sábado llueve.' };
  const feriaTx = tipo => T('Feria del libro', ['mural', 'Mural de la biblioteca de Lampa', 'la biblioteca', 'los expositores'], [REGLA_2[tipo], 'Los puestos abren a las nueve.']);
  const FERIA = feriaTx('si');
  const CASOS_2 = {
    llueve: { t: 'El sábado llueve.', parte: 'a', ocurre: true },
    seco: { t: 'El sábado no llueve.', parte: 'a', ocurre: false },
    coliseo: { t: 'La feria se hizo en el coliseo.', parte: 'b', ocurre: true },
    plaza: { t: 'La feria no se hizo en el coliseo.', parte: 'b', ocurre: false },
  };
  const LEE_2 = (tipo, k) => {
    const c = CASOS_2[k], r = sigue(tipo, c.parte, c.ocurre);
    if (r === null) return [prop('No se sabe'), c.parte === 'a' ? (c.ocurre ? ': con lluvia, el aviso no promete el coliseo.' : ': el aviso no dice qué pasa sin lluvia.') : (c.ocurre ? ' si llovió: la feria pudo mudarse por otra razón.' : ' si llovió: el aviso no obliga a usar el coliseo.')];
    return [justo('Seguro'), c.parte === 'a' ? (r ? ': la feria va al coliseo.' : ': la feria no va al coliseo.') : (r ? ': el sábado llovió.' : ': el sábado no llovió.')];
  };
  const dibujo2 = (tipo, k) => {
    const seguro = sigue(tipo, CASOS_2[k].parte, CASOS_2[k].ocurre) !== null;
    return { datos: figTx(feriaTx(tipo), 's', { etiqueta: 'Caso', t: CASOS_2[k].t }), estado: { marcas: { s1: seguro ? 'i' : 'o', frase: seguro ? 'f' : 'o' }, fondo: true } };
  };
  const OPC_2 = [{ valor: 'llueve', texto: 'llueve' }, { valor: 'seco', texto: 'no llueve' }, { valor: 'coliseo', texto: 'fue en el coliseo' }];
  const JUEGO_2 = {
    consigna: 'La biblioteca pegó este aviso para los expositores. Elige qué pasó el sábado y lee qué deja seguro el aviso.',
    mision: { texto: 'Busca el caso en que el aviso deja algo seguro.', logrado: val => sigue('si', CASOS_2[val.k].parte, CASOS_2[val.k].ocurre) !== null,
      bien: 'Con lluvia, la condición se cumple: la feria va al coliseo.' },
    voz: 'El aviso habla de un solo caso: el sábado con lluvia.',
    leyenda: [{ s: cubre('turquesa'), t: 'la regla, cuando decide el caso' }, { s: prop('naranja'), t: 'la regla, cuando no lo decide' }, { s: justo('violeta'), t: 'el caso que queda resuelto' }],
    controles: [{ id: 'k', etiqueta: 'Caso', opciones: OPC_2, inicio: 'coliseo' }],
    dibujo: val => dibujo2('si', val.k),
    lectura: val => LEE_2('si', val.k),
    minimo: 3,
  };

  // La predicción: el resultado no ocurrió. El juego mostró la condición (cumplida o no) y el resultado ocurrido.
  const PUENTE = T('Puente colgante', ['cartel', 'Entrada del puente colgante', 'la comunidad', 'los caminantes'], [
    'Si el río crece, el puente colgante se cierra.',
    'Al cerrarlo, el guardián le pone una cadena.',
  ]);
  const P2 = Q(PUENTE, 'Hoy el puente está abierto.', 'Hoy el río no ha crecido.',
    'con el río crecido, el puente estaría cerrado. Está abierto: entonces el río no creció.', [
      ['nada', 'No se sabe si creció.', 'sí se sabe: con el río crecido, el puente estaría cerrado.'],
      ['choca', 'El río creció, y el puente sigue abierto.', 'el cartel dice que, si el río crece, el puente se cierra.'],
      ['ext', 'El río crecerá hoy, y cerrarán el puente.', 'el cartel no dice cuándo va a crecer el río.'],
    ]);

  const RES_2 = [
    [Q(T('Salida temprana', ['mensaje', 'Grupo de padres de 1.º A', 'el tutor', ''], [
      'Si hay reunión de profesores, los alumnos salen a las doce.', 'También salen a las doce cuando hay fumigación.',
    ]), 'Este jueves no hay reunión de profesores.', 'No se sabe si saldrán a la hora normal.',
    'sin reunión queda la fumigación: el mensaje no dice que el jueves no la haya.', [
      ['neg', 'El jueves salen a la hora normal, sin duda.', 'sin reunión, queda la fumigación como motivo para salir a las doce.'],
      ['choca', 'El jueves salen a las doce por la reunión.', 'el caso dice que el jueves no hay reunión.'],
      ['ext', 'El jueves no habrá clases.', 'el mensaje habla de salir antes, no de quedarse sin clases.'],
      ['inv', 'Si salen a las doce, es que hubo reunión.', 'a las doce también se sale por fumigación.'],
    ]), 'D'],
    [Q(T('Premio de puntualidad', ['mural', 'Mural del aula de 2.º C', 'la tutora', 'los alumnos'], [
      'Si el aula completa un mes sin tardanzas, gana una tarde de cine.', 'Las tardanzas se anotan en la puerta.',
    ]), 'Mayo terminó sin ninguna tardanza anotada.', 'El aula ganó su tarde de cine por puntualidad.',
    'se cumplió el mes sin tardanzas: la condición está, y el mural dice qué pasa entonces.', [
      ['nada', 'No se sabe si ganaron el premio.', 'se cumplió el mes sin tardanzas: el mural dice qué pasa entonces.'],
      ['ext', 'El aula ganó también un paseo al campo por ser tan puntual.', 'el mural ofrece una tarde de cine, nada más.'],
      ['abs', 'El aula irá al cine todos los meses.', 'el premio es por cada mes sin tardanzas, y el caso habla de mayo.'],
      ['choca', 'El aula no gana la tarde de cine.', 'no hubo tardanzas en mayo: la condición se cumplió.'],
    ]), 'B'],
    [Q(T('Becas de inglés', ['puerta', 'Puerta de la municipalidad de Lampa', 'la municipalidad', 'los jóvenes'], [
      'Postula a la beca solo quien tenga entre quince y dieciocho años.', 'De los postulantes, se elige a los diez mejores en el examen.',
    ]), 'Sara tiene dieciséis años.', 'Sara puede postular; falta el examen.',
    'la edad es el requisito para postular, y Sara lo cumple; la beca se decide después, en el examen.', [
      ['basta', 'Sara recibe la beca: tiene la edad.', 'la edad deja postular; la beca es para los diez mejores del examen.'],
      ['choca', 'Sara no puede postular por su edad.', 'dieciséis está entre quince y dieciocho.'],
      ['ext', 'Sara no dará el examen este año.', 'el aviso no dice cuándo es el examen.'],
      ['abs', 'Todos los postulantes reciben la beca.', 'la beca es para diez.'],
    ]), 'A'],
    [Q(T('Cadena del estadio', ['cartel', 'Estadio municipal', 'el administrador', 'los deportistas'], [
      'Si la cancha está recién regada, la reja queda con cadena.', 'El riego se hace de madrugada.',
    ]), 'Esta tarde, la reja está sin cadena.', 'La cancha no está recién regada.',
    'recién regada, la reja tendría cadena. No la tiene: entonces no está recién regada.', [
      ['nada', 'No se sabe si regaron la cancha.', 'recién regada, la reja tendría cadena, y no la tiene.'],
      ['ext', 'Esta tarde no hay partido de fútbol.', 'el cartel no anuncia partidos.'],
      ['choca', 'La cancha está recién regada.', 'con la cancha recién regada, habría cadena.'],
      ['mun', 'El pasto se riega de noche para ahorrar agua.', 'el cartel no dice por qué se riega de madrugada.'],
    ]), 'E'],
  ];
  const AHORA_2 = [
    Q(T('Combi a la feria', ['cartel', 'Paradero de Cabanillas', 'los choferes', 'los pasajeros'], [
      'Si la combi se llena, sale antes de las siete.', 'A las siete en punto sale con los que estén.',
    ]), 'A las seis y media, la combi tiene tres pasajeros.', 'Sale a las siete, si no se llena.',
    'la combi todavía no está llena; para ese caso, el cartel da la segunda oración: sale a las siete.', [
      ['neg', 'La combi no sale si no se llena.', 'sin llenarse, el cartel dice que sale a las siete con los que estén.'],
      ['ext', 'El pasaje cuesta más si va vacía.', 'el cartel no habla del pasaje.'],
      ['cer', 'Seguro se llena en cinco minutos.', 'el caso no dice cuántos pasajeros más vendrán.'],
    ]),
    Q(T('Cambio de zapatillas', ['cartel', 'Tienda de deportes', 'la tienda', 'los clientes'], [
      'Se cambia el producto solo si se trae la boleta.', 'El cambio se hace dentro de los siete días.',
    ]), 'Un cliente vuelve a los dos días, sin la boleta.', 'No le cambian el producto.',
    '«solo si» hace de la boleta un requisito: sin ella, no hay cambio, aunque esté dentro del plazo.', [
      ['basta', 'Se lo cambian: volvió dentro de los siete días.', 'el plazo se cumple, y falta la boleta, que es requisito.'],
      ['nada', 'No se sabe si hay cambio.', '«solo si» hace de la boleta un requisito: sin ella no hay cambio.'],
      ['ext', 'Le devuelven su dinero dentro de los siete días.', 'el cartel habla de cambio, no de devolver dinero.'],
    ]),
    Q(T('Atención de la posta', ['puerta', 'Puerta de la posta de Atuncolla', 'la posta', 'los pacientes'], [
      'Si falta el doctor, la posta atiende solo emergencias.', 'Los domingos también atiende solo emergencias.',
    ]), 'Hoy la posta atiende solo emergencias.', 'No se sabe si es domingo o falta el doctor.',
    'el aviso da dos motivos para atender solo emergencias, y el caso no dice cuál es.', [
      ['inv', 'Hoy faltó el doctor, y por eso atienden así.', 'los domingos también se atiende así: no se puede señalar una sola razón.'],
      ['ext', 'El doctor no vuelve hasta mañana.', 'el aviso no dice cuándo vuelve.'],
      ['choca', 'Hoy la posta atiende todas las consultas.', 'el caso dice que hoy atiende solo emergencias.'],
    ]),
    Q(T('Alarma del congelador', ['cartel', 'Heladería de la plaza', 'la dueña', 'los ayudantes'], [
      'Si la puerta del congelador queda abierta, suena la alarma.', 'La alarma se oye desde la calle.',
    ]), 'La alarma no ha sonado en la tarde.', 'La puerta siguió cerrada en la tarde.',
    'con la puerta abierta habría sonado la alarma. No sonó: la puerta no quedó abierta.', [
      ['nada', 'No se sabe si la puerta quedó abierta.', 'con la puerta abierta habría sonado la alarma.'],
      ['ext', 'Los helados de hoy no se vendieron.', 'el cartel no habla de ventas.'],
      ['mun', 'Las alarmas se malogran con el frío.', 'eso no está en el cartel: se responde con lo que el cartel da.'],
    ]),
    Q(T('Envío gratis', ['folleto', 'Folleto de la librería', 'la librería', 'los clientes'], [
      'Si la compra pasa de cien soles, el envío es gratis.', 'En las demás compras, el envío cuesta ocho soles.',
    ]), 'Lucía compra libros por ciento veinte soles.', 'A Lucía no le cobran el envío.',
    'ciento veinte soles pasan de cien: la condición se cumple, y el envío es gratis.', [
      ['choca', 'Lucía paga ocho soles de envío.', 'ocho soles es para las compras que no pasan de cien.'],
      ['ext', 'A Lucía no le hacen ningún descuento.', 'el folleto no habla de descuentos.'],
      ['nada', 'No se sabe cuánto paga de envío.', 'ciento veinte pasa de cien: el envío es gratis.'],
    ]),
    Q(T('Lluvia en el recreo', ['mural', 'Mural del patio', 'el auxiliar', 'los alumnos'], [
      'Si llueve en el recreo, los alumnos se quedan en el coliseo.', 'El recreo empieza a las diez y media.',
    ]), 'Hoy llueve fuerte a la hora del recreo.', 'Hoy los alumnos pasan el recreo en el coliseo.',
    'llueve en el recreo: la condición se cumple, y el mural dice qué pasa entonces.', [
      ['nada', 'No se sabe dónde pasan el recreo.', 'llueve en el recreo: la condición se cumple.'],
      ['ext', 'Hoy el recreo empieza a las diez.', 'el mural dice que empieza a las diez y media, con lluvia o sin ella.'],
      ['choca', 'Hoy salen al patio como cualquier día.', 'con lluvia, el mural los manda al coliseo.'],
    ]),
  ];

  const L1_2 = [
    [Q(T('Simulacro de sismo', ['mural', 'Mural del patio', 'la brigada escolar', 'los alumnos'], [
      'Si suena la sirena, todos salen al patio en fila.', 'El punto de reunión es el círculo amarillo.',
    ]), 'La sirena suena a las diez.', 'Todos salen al patio en fila.',
    'sonó la sirena: la condición se cumple, y el mural dice qué pasa entonces.', [
      ['nada', 'No se sabe qué hacen los alumnos.', 'sonó la sirena: el mural dice qué pasa entonces.'],
    ]), 'c'],
    [Q(T('Feria de platos', ['mensaje', 'Grupo de padres de 3.º B', 'la tutora', ''], [
      'Si llueve el viernes, la feria de platos pasa al sábado.', 'Cualquier otro cambio se avisará por este grupo.',
    ]), 'El viernes amanece sin lluvia.', 'El mensaje no asegura que la feria siga el viernes.',
    'el mensaje dice qué pasa si llueve, y deja abiertos otros cambios.', [
      ['neg', 'La feria se hace el viernes, sin ninguna duda.', 'el mensaje dice qué pasa si llueve, y deja abiertos otros cambios.'],
    ]), 'neg'],
    [Q(T('Biblioteca cerrada', ['puerta', 'Puerta de la biblioteca', 'la bibliotecaria', 'los alumnos'], [
      'Si falta la bibliotecaria, la biblioteca no abre.', 'Tampoco abre los días de inventario.',
    ]), 'Hoy la biblioteca no abrió.', 'Pudo faltar la bibliotecaria, o puede ser día de inventario.',
    'el aviso da dos motivos de cierre, y el caso no dice cuál es.', [
      ['inv', 'Hoy faltó la bibliotecaria.', 'la biblioteca también cierra por inventario: del cierre no se llega a una sola causa.'],
    ]), 'inv'],
    [Q(T('Concurso de dibujo', ['mural', 'Mural del aula de Arte', 'el profesor de Arte', 'los alumnos'], [
      'Un dibujo entra al concurso solo si se entrega hasta el viernes.', 'El jurado elige tres ganadores.',
    ]), 'Karina entrega su dibujo el lunes siguiente.', 'El dibujo de Karina no entra al concurso.',
    '«solo si» hace de la fecha un requisito: entregado después del viernes, no entra.', [
      ['nada', 'No se sabe si el dibujo de Karina entra.', '«solo si» pone un requisito: sin la entrega a tiempo, no entra.'],
    ]), 'c'],
    [Q(T('Foco del taller', ['puerta', 'Puerta del taller de carpintería', 'el profesor del taller', 'los alumnos'], [
      'Si el taller está en uso, el foco rojo de la puerta está prendido.', 'Con el foco prendido, toca la puerta antes de entrar.',
    ]), 'El foco rojo está apagado.', 'El taller no está en uso.',
    'con el taller en uso, el foco estaría prendido. Está apagado: el taller no está en uso.', [
      ['nada', 'No se sabe si el taller está en uso.', 'con el taller en uso, el foco estaría prendido, y está apagado.'],
    ]), 'nada'],
  ];
  const L2_2 = [
    Q(T('Segundo consultorio', ['puerta', 'Puerta de la posta de Taraco', 'la posta', 'los pacientes'], [
      'Si llegan más de veinte pacientes, se abre un segundo consultorio.', 'La atención empieza a las ocho.',
    ]), 'Hoy llegaron treinta pacientes.', 'Hoy se abre el segundo consultorio.',
    'treinta son más de veinte: la condición se cumple, y el aviso dice qué pasa entonces.', [
      ['nada', 'No se sabe si se abre un segundo consultorio.', 'treinta son más de veinte: la condición se cumple.'],
      ['ext', 'Quizá hoy no atiendan por la tarde.', 'el aviso no dice hasta qué hora se atiende.'],
    ]),
    Q(T('Clase de natación', ['mensaje', 'Grupo de natación del club', 'el entrenador', ''], [
      'Si el agua está a menos de veinte grados, la clase se suspende.', 'También puedo suspenderla si hay tormenta.',
    ]), 'Hoy el agua está a veinticuatro grados.', 'No se sabe si habrá clase.',
    'el agua tibia quita un motivo para suspender; queda el otro, la tormenta.', [
      ['neg', 'Hoy hay clase con toda seguridad.', 'el agua tibia quita un motivo para suspender; queda la tormenta.'],
      ['choca', 'La clase se suspende por el agua fría.', 'veinticuatro grados no es menos de veinte.'],
    ]),
    Q(T('Paseo al mirador', ['mural', 'Mural del aula de 5.º B', 'la tutora', 'los alumnos'], [
      'El paseo al mirador sale solo si se inscriben veinte alumnos.', 'Además, hace falta el permiso de la dirección.',
    ]), 'Ya se inscribieron veintidós alumnos.', 'Para salir, aún necesita el permiso de la dirección.',
    'el requisito de los inscritos ya se cumplió; el mural pide otro más: el permiso de la dirección.', [
      ['basta', 'El paseo al mirador sale: ya se inscribieron veintidós.', 'los inscritos son un requisito; falta el permiso de la dirección.'],
      ['choca', 'El paseo se cancela por falta de inscritos.', 'hay veintidós inscritos, y se pedían veinte.'],
    ]),
    Q(T('Timbre del patio', ['mural', 'Mural del patio', 'el auxiliar', 'los alumnos'], [
      'Si hay simulacro, el timbre suena tres veces seguidas.', 'También suena tres veces cuando hay reunión general.',
    ]), 'El timbre acaba de sonar tres veces seguidas.', 'Puede ser simulacro o reunión general.',
    'el mural da dos motivos para los tres timbres, y el caso no dice cuál es.', [
      ['inv', 'Es un simulacro.', 'tres timbres también anuncian reunión general: no señalan una sola cosa.'],
      ['ext', 'Quizá las clases terminaron por hoy.', 'el mural no dice que tres timbres terminen las clases.'],
    ]),
    Q(T('Bandera del muelle', ['cartel', 'Muelle de Capachica', 'los lancheros', 'los pasajeros'], [
      'Si hay viento fuerte, izamos la bandera roja.', 'Con bandera roja, las lanchas no salen.',
    ]), 'Esta mañana no hay bandera roja.', 'El viento de hoy no es fuerte.',
    'con viento fuerte habría bandera roja. No la hay: entonces no hay viento fuerte.', [
      ['nada', 'No se sabe cómo está el viento.', 'con viento fuerte habría bandera roja, y no la hay.'],
      ['choca', 'Con bandera roja, las lanchas salen con viento.', 'el cartel dice que con bandera roja las lanchas no salen.'],
    ]),
  ];
  const L3_2 = [
    Q(T('Corte de luz', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], [
      'Si hay tormenta eléctrica, la empresa corta la luz del barrio.', 'También la corta cuando repara los postes.',
    ]), 'Esta noche no habrá tormenta.', 'No se sabe si habrá luz esta noche.',
    'sin tormenta queda el otro motivo del aviso: la reparación de postes.', [
      ['neg', 'Esta noche la empresa no corta la luz.', 'sin tormenta queda el otro motivo del aviso: la reparación de postes.'],
      ['choca', 'Cortarán la luz por la tormenta.', 'el caso dice que esta noche no habrá tormenta.'],
      ['ext', 'La luz volverá mañana a las seis.', 'el aviso no da horas.'],
      ['abs', 'En este barrio nunca hay luz.', 'el aviso nombra dos motivos de corte, no un corte permanente.'],
    ]),
    Q(T('Devolución de libros', ['puerta', 'Puerta de la biblioteca de Ilo', 'la biblioteca', 'los lectores'], [
      'Si un libro se devuelve tarde, el lector no puede llevarse otro por una semana.', 'El plazo de cada préstamo es de siete días.',
    ]), 'Óscar devuelve su libro a los diez días.', 'Óscar queda una semana sin poder llevarse otro libro.',
    'diez días pasan del plazo de siete: devolvió tarde, y el aviso dice qué pasa entonces.', [
      ['nada', 'No se sabe si Óscar devolvió tarde.', 'se sabe: el plazo es de siete días, y él tardó diez.'],
      ['ext', 'Óscar tiene que pagar una multa de diez soles.', 'el aviso no habla de multas.'],
      ['abs', 'Óscar nunca más podrá sacar libros.', 'el aviso dice una semana.'],
      ['choca', 'Óscar puede llevarse otro libro hoy mismo.', 'devolvió tarde, y por eso tiene que esperar una semana.'],
    ]),
    Q(T('Mandil de laboratorio', ['puerta', 'Puerta del laboratorio', 'la profesora de Química', 'los alumnos'], [
      'Se entra al laboratorio solo si se lleva mandil.', 'Los lentes se prestan adentro.',
    ]), 'Hoy, Bruno olvidó su mandil.', 'Hoy, Bruno no entra al laboratorio.',
    '«solo si» hace del mandil un requisito: sin él, no se entra.', [
      ['nada', 'No se sabe si Bruno entra.', '«solo si» hace del mandil un requisito: sin él, no entra.'],
      ['ext', 'A Bruno le prestan un mandil adentro.', 'adentro se prestan los lentes; de mandiles prestados no dice nada.'],
      ['choca', 'Bruno entra, porque los lentes se prestan.', 'los lentes no reemplazan al mandil.'],
      ['abs', 'Bruno no entrará en todo el año.', 'el aviso habla de cada entrada: otro día, con mandil, entra.'],
    ]),
    Q(T('Sirena del mercado', ['cartel', 'Mercado de Ayaviri', 'la administración', 'los vendedores'], [
      'Si hay un amago de incendio, suena la sirena.', 'Cada primer lunes, la sirena suena por prueba.',
    ]), 'La sirena está sonando.', 'Puede ser un amago o la prueba del lunes.',
    'el cartel da dos motivos para la sirena, y el caso no dice cuál es.', [
      ['inv', 'Hay un amago de incendio en algún puesto del mercado.', 'la sirena también suena por prueba: no señala una sola causa.'],
      ['cer', 'Seguro es la prueba de los lunes.', 'el caso no dice que hoy sea primer lunes.'],
      ['ext', 'Todos deben salir del mercado de inmediato.', 'el cartel no dice qué hacer cuando suena.'],
      ['abs', 'Siempre que suena la sirena, hay un amago.', 'los primeros lunes suena por prueba.'],
    ]),
    Q(T('Luz verde del horno', ['cartel', 'Panadería del barrio', 'el panadero', 'los ayudantes'], [
      'Si el horno llegó a su temperatura, se prende la luz verde.', 'Recién entonces entra el pan.',
    ]), 'La luz verde sigue apagada.', 'Al horno todavía le falta calentar.',
    'a su temperatura, la luz estaría prendida. Sigue apagada: el horno no llegó.', [
      ['nada', 'No se sabe cómo está el horno.', 'a su temperatura, la luz estaría prendida, y sigue apagada.'],
      ['choca', 'El pan ya puede entrar al horno.', 'el pan entra recién con la luz verde.'],
      ['ext', 'El horno no funciona bien.', 'el cartel no dice nada de fallas.'],
      ['abs', 'El horno nunca llega a su temperatura.', 'el cartel dice qué pasa cuando llega: no que no llegue.'],
    ]),
  ];

  // «En el mundo» de la idea 2. Verificado (10 dic, búsqueda web: Reglas de Juego de la IFAB, regla 12, «Faltas y
  // conducta incorrecta», infracciones sancionables con expulsión): recibir una segunda amonestación en el mismo
  // partido es una de varias causas de expulsión; otras son el juego brusco grave y la conducta violenta.
  const MUNDO_2 = {
    hecho: 'Dos amarillas dan roja; una roja no dice dos amarillas',
    parrafos: [
      'Las reglas del fútbol dicen que, si un jugador recibe una segunda tarjeta amarilla en el mismo partido, queda expulsado: el árbitro le muestra la roja.',
      'La misma regla da otros motivos de expulsión, como una falta muy brusca, que se castiga con roja directa. Por eso, quien enciende el televisor y ve a un jugador saliendo expulsado todavía no sabe cuántas amarillas tenía.',
    ],
    pregunta: {
      texto: 'Enciendes el televisor y un jugador sale expulsado. ¿Qué se puede decir de sus tarjetas amarillas?',
      opciones: [
        { id: 'c', texto: 'No se sabe cuántas tenía', correcta: true },
        { id: 'e1', texto: 'Tenía dos amarillas', error: 'RVR3', siFuera: 'Es cierto que usa la regla del fútbol, pero la lee al revés: dos amarillas llevan a la roja, y la roja también llega por otros motivos.' },
        { id: 'e2', texto: 'No tenía ninguna amarilla', error: 'RV7', siFuera: 'Es cierto que podría pasar, pero la expulsión no lo dice: pudo tener dos amarillas, una o ninguna.' },
      ],
      porque: 'La regla va de las dos amarillas a la expulsión. De la expulsión no se vuelve a las amarillas: hay otros caminos hacia la roja.',
    },
    fuente: 'IFAB, Reglas de Juego, regla 12 («Faltas y conducta incorrecta»): infracciones sancionables con expulsión.',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['C', 'B', 'A', 'C', 'B'], ['B', 'D', 'E', 'A', 'C'], 10, RES_2, AHORA_2);
  const condicional = {
    id: 'condicional',
    titulo: 'Si pasa esto, pasa aquello',
    pregunta: '¿Qué deja seguro un aviso que empieza con «si»?',
    temas: ['Condicional subjuntivo'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso de la feria', texto: 'La biblioteca de Lampa pegó este aviso para los expositores de la feria del libro. Dice qué pasará con la feria si el sábado llueve.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(FERIA), estado: {} } },
        { titulo: 'Reglas con «si»', texto: 'En casa se oyen reglas como «si terminas la tarea, sales a jugar». Cada una une dos partes: una condición, después del «si», y un resultado. Una oración así se llama condicional.',
          ecuacion: [cubre('si condición'), ' →\u00a0', justo('resultado')] },
        { titulo: 'Con «solo si» cambia', texto: 'Otros avisos dicen «solo si»: «el dibujo entra al concurso solo si se entrega hasta el viernes». Ahí la condición es un requisito: algo que hace falta para el resultado.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige con el control qué pasó el sábado. Lee si el aviso deja algo seguro o si no alcanza para saber.' },
      ],
    },
    actividad: 'Probar tres casos contra el aviso de la feria y ver cuál deja algo seguro.',
    aprendizaje: 'Un condicional deja seguro el resultado si la condición se cumple, y la falta de condición si el resultado no ocurrió.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(I2, P2, 'Este cartel está en la entrada de un puente colgante. Hoy el puente está abierto. ¿Qué se puede decir del río?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', frase: 'f' }, fondo: true }, 'Coincide: con el río crecido, el puente estaría cerrado.'),
    mira: {
      haz: ['Mira qué dice el caso', 'Ve del resultado al río', 'Prueba al revés'],
      datos: figTx(PUENTE, 's', casoDe(I2, P2)),
      voz: 'Primero la regla; después, el caso.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'El cartel une una condición, que el río crezca, con un resultado: el puente se cierra.',
          ecuacion: [cubre('río crecido'), ' →\u00a0', cubre('puente cerrado')] },
        { estado: { marcas: { s1: 'i', frase: 'o' }, fondo: true, nuevo: ['frase'] }, texto: 'El caso dice que hoy el puente está abierto: el resultado no ocurrió.',
          ecuacion: [prop('puente abierto'), ': el resultado no ocurrió'] },
        { estado: { marcas: { s1: 'i', frase: 'f' }, fondo: true }, texto: 'Si el río hubiera crecido, el puente estaría cerrado. No lo está: entonces el río no creció. Eso queda seguro.',
          ecuacion: [prop('puente abierto'), ' →\u00a0', justo('el río no creció')] },
        { estado: { marcas: { s1: 'i', frase: 'f' }, fondo: true }, texto: 'Al revés no funciona igual. Un puente cerrado no dice que el río creció: pudo cerrarse por otra razón.',
          ecuacion: [prop('puente cerrado'), ' →\u00a0', prop('no se sabe por qué')] },
      ],
    },
    regla: {
      texto: 'Un condicional deja dos cosas seguras: si la condición se cumple, el resultado ocurre; y si el resultado no ocurrió, la condición no se cumplió. No dice qué pasa sin la condición, ni permite ir del resultado a la condición. Con «solo si», la condición es un requisito: sin ella no hay resultado, y con ella todavía puede faltar algo.',
      ecuacion: [cubre('condición cumplida'), ' →\u00a0', justo('resultado seguro')],
      voz: 'Mira qué te dan: la condición o el resultado.',
      condicion: 'el texto une la condición y el resultado con «si» o «solo si»; con «suele» o «puede», nada queda seguro.',
      dibujo: fig(figTx(PUENTE, 's', casoDe(I2, P2)), { marcas: { s1: 'i', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: qué queda en otro mundo (rehecha, etapa 16) ----------
  // Un mundo posible cambia una sola cosa del texto y deja lo demás como está. Cada oración se revisa aparte: la que
  // el cambio niega, cambia; la que dependía solo de lo que cambió se queda sin apoyo (no se vuelve falsa; si el texto
  // cuenta o deja ver cómo era antes, vuelve lo de antes: auditoría, 10 dic); la que no depende, o tiene otra razón, sigue en pie.
  const I3 = {
    id: 'mundos-posibles', etq: 'Cambio', etq1: 'Conclusión', preg: 'Con ese cambio, ¿qué se puede decir?',
    juzga: 'Con ese cambio, ¿vale esta conclusión? ¿Por qué?',
    si: 'es lo que se puede decir con ese cambio', vozAhora: 'Otro texto y un cambio. ¿Qué dependía de eso?',
    pide: 'Piden imaginar un solo cambio en lo que cuenta el texto y decir qué pasa con lo demás.',
    reglaCorta: 'Se cambia una sola cosa. Lo que el cambio niega, cambia; lo que dependía solo de eso se queda sin apoyo (o vuelve a lo de antes, si el texto lo cuenta); lo que no depende, o tiene otra razón, sigue igual.',
    datos: ['Mundo posible: situación imaginada en la que cambia una cosa del texto.', 'Una oración depende de otra cuando el texto la explica con ella: «por eso», «gracias a», «desde que».'],
  };

  // El juego: la escuela lejana y tres cambios. El motor decide el estado de cada oración por sus dependencias:
  //   'o' cambia: el cambio la niega · 'd' sin apoyo: se cayó la oración que era su única causa · 'i' sigue.
  const ESCUELA = T('La escuela de Huancho', ['cuaderno', 'Cuaderno de Ciencias Sociales', 'Edwin, alumno de 5.º', 'su profesora'], [
    'La escuela queda a cinco kilómetros del caserío.',
    'Los alumnos caminan una hora para llegar.',
    'Por eso, llegan cansados a la primera clase.',
    'En el comedor les dan desayuno.',
  ]);
  const DEP_3 = [
    { niega: ['cerca'] },
    { niega: ['bus'], causa: 0 },
    { causa: 1 },
    { niega: ['comedor'] },
  ];
  const CAMBIOS_3 = { bus: 'Hay un bus escolar que los lleva.', cerca: 'La escuela está dentro del caserío.', comedor: 'El comedor está cerrado.' };
  function estados(dep, cambio) {
    const out = [];
    dep.forEach((o, j) => { out[j] = (o.niega || []).includes(cambio) ? 'o' : o.causa !== undefined && out[o.causa] !== 'i' ? 'd' : 'i'; });
    return out;
  }
  const cuenta = (e, x) => e.filter(y => y === x).length;
  const estado3 = (e, pre, extra) => Object.assign({ marcas: Object.fromEntries(e.flatMap((x, j) => (x === 'd' ? [] : [[`${pre}${j + 1}`, x]]))), tenue: e.flatMap((x, j) => (x === 'd' ? [`${pre}${j + 1}`] : [])), fondo: true }, extra || {});
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const JUEGO_3 = {
    consigna: 'Edwin escribió esto sobre su escuela. Elige un cambio, uno solo, y mira qué pasa con cada oración.',
    mision: { texto: 'Busca el cambio que deja tres oraciones en pie.', logrado: val => cuenta(estados(DEP_3, val.k), 'i') === 3,
      bien: 'Sin comedor cambia solo la 4: las otras tres no dependen del desayuno.' },
    voz: 'Cambia una cosa y revisa cada oración.',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que sigue en pie' }, { s: prop('naranja'), t: 'la oración que el cambio niega' }, { s: 'gris', t: 'la oración que se queda sin apoyo' }],
    controles: [{ id: 'k', etiqueta: 'Cambio', opciones: [{ valor: 'bus', texto: 'hay bus' }, { valor: 'cerca', texto: 'escuela cerca' }, { valor: 'comedor', texto: 'sin comedor' }], inicio: 'bus' }],
    dibujo: val => { const est = estado3(estados(DEP_3, val.k), 's'); est.marcas.frase = 'o'; return { datos: figTx(ESCUELA, 's', { etiqueta: 'Cambio', t: CAMBIOS_3[val.k] }), estado: est }; },
    lectura: val => {
      const e = estados(DEP_3, val.k), d = cuenta(e, 'd');
      return [cubre(pl(cuenta(e, 'i'), 'sigue', 'siguen')), ' · ', prop(pl(cuenta(e, 'o'), 'cambia', 'cambian')), ' · ', `${pl(d, 'queda', 'quedan')} sin apoyo`];
    },
    minimo: 3,
  };

  // La predicción: un efecto con dos causas, y el cambio quita una. El juego mostró efectos con una sola causa.
  const DOMINGOS = T('Feria de los domingos', ['cuaderno', 'Cuaderno de cuentas', 'doña Rosa, vendedora', ''], [
    'Este año subió el pasaje a la feria.',
    'Además, llovió casi todos los domingos.',
    'Por las dos cosas, llegaron menos compradores.',
  ]);
  const P3 = Q(DOMINGOS, 'El pasaje no subió.', 'Igual podrían haber llegado menos compradores a la feria.',
    'el cambio quita una de las dos razones; la lluvia de los domingos queda en el texto.', [
      ['neg', 'Habrían llegado los mismos compradores de antes.', 'el pasaje era una de dos razones; la lluvia sigue en el texto.'],
      ['mas', 'Quizá tampoco habría llovido los domingos.', 'el cambio toca el pasaje; la lluvia queda como está.'],
      ['ext', 'No habría faltado ni un comprador.', 'el cuaderno no permite decir cuántos habrían llegado.'],
    ]);

  const RES_3 = [
    [Q(T('El molino', ['folleto', 'Folleto de la asociación de productores de Cabana', 'la asociación', 'los socios'], [
      'Antes llevábamos la quinua a moler a Juliaca, a dos horas.', 'Desde que tenemos molino propio, la molemos aquí el mismo día.', 'El precio de la quinua lo pone el mercado.',
    ]), 'La asociación no compró el molino.', 'Seguirían llevando la quinua a Juliaca.',
    'moler aquí llegó con el molino; sin él, queda lo que el folleto cuenta de antes: el viaje a Juliaca.', [
      ['con', 'Igual la molerían aquí el mismo día.', 'eso llegó con el molino propio.'],
      ['mas', 'El precio lo pondría la asociación.', 'el precio lo pone el mercado, con molino o sin él.'],
      ['ext', 'Habrían dejado de sembrar quinua.', 'el folleto no dice nada de dejar la siembra.'],
      ['abs', 'Nadie molería quinua en toda la región.', 'en Juliaca ya se molía antes.'],
    ]), 'B'],
    [Q(T('El equipo de vóley', ['mural', 'Mural del patio', 'la profesora de Educación Física', 'los alumnos'], [
      'Este año entrenamos tres veces por semana.', 'También llegó una entrenadora nueva.', 'Con ambas cosas, el equipo pasó a la final.',
    ]), 'La entrenadora nueva no llegó.', 'Igual pudo pasar a la final.',
    'el cambio quita una de las dos razones; quedan los tres entrenamientos por semana.', [
      ['neg', 'El equipo no habría pasado a la final.', 'queda la otra razón: los tres entrenamientos por semana.'],
      ['mas', 'El equipo habría entrenado una vez por semana.', 'el cambio toca a la entrenadora; los entrenamientos quedan como están.'],
      ['cer', 'El equipo habría llegado a la final de todas maneras.', 'con una razón menos, el mural tampoco permite darlo por seguro.'],
      ['ext', 'Quizá la entrenadora habría ido a otro colegio.', 'el mural no dice nada de eso.'],
    ]), 'E'],
    [Q(T('Mudanza del mercado', ['cartel', 'Entrada del mercado nuevo', 'la administración', 'los compradores'], [
      'En enero, el mercado se mudó a la avenida Circunvalación.', 'Por la mudanza, ahora hay estacionamiento.', 'Los puestos atienden de seis a tres, como en el local viejo.',
    ]), 'El mercado no se mudó.', 'Los puestos atenderían igual de seis a tres.',
    'el horario ya era ese en el local viejo: no depende de la mudanza.', [
      ['mas', 'Los puestos atenderían en otro horario.', 'el horario es el mismo del local viejo: no depende de la mudanza.'],
      ['con', 'Ahora habría estacionamiento, como en el local viejo.', 'el estacionamiento llegó con la mudanza.'],
      ['ext', 'Los compradores no irían a ese mercado.', 'el cartel no dice adónde irían.'],
      ['nada', 'No se sabe nada del horario.', 'el cartel dice que el horario ya era ese en el local viejo.'],
    ]), 'C'],
    [Q(T('La beca de Rosa', ['mensaje', 'Grupo de la familia Condori', 'el papá de Rosa', ''], [
      'Rosa ganó la beca del municipio.', 'Con la beca paga el pasaje diario a la academia.', 'Sigue estudiando en las noches, como antes.',
    ]), 'Rosa no ganó la beca.', 'No tendría la beca para pagar el pasaje.',
    'el pasaje se paga con la beca; sin beca, ese pago se queda sin su fuente.', [
      ['cer', 'Seguro habría dejado la academia.', 'el mensaje no dice que la beca sea la única forma de pagar.'],
      ['mas', 'Habría dejado de estudiar en las noches.', 'estudia de noche «como antes»: eso no depende de la beca.'],
      ['con', 'Igual pagaría el pasaje con la beca.', 'sin ganar la beca, no hay beca con qué pagar.'],
      ['ext', 'No habría postulado a ninguna otra beca.', 'el mensaje no dice qué habría hecho.'],
    ]), 'A'],
  ];
  const AHORA_3 = [
    Q(T('El pozo nuevo', ['mural', 'Mural de la comunidad de Huata', 'la directiva', 'los comuneros'], [
      'Antes traíamos agua del río, a media hora.', 'Desde que hay pozo, el agua está a dos cuadras.', 'El río sigue sirviendo para los animales.',
    ]), 'El pozo no se hizo.', 'Seguirían trayendo agua del río.',
    'el agua a dos cuadras llegó con el pozo; sin él, queda lo que el mural cuenta de antes.', [
      ['con', 'Igual tendrían agua muy cerca.', 'el agua cerca, a dos cuadras, llegó con el pozo.'],
      ['mas', 'Probablemente los animales ya no tomarían del río.', 'el río para los animales no depende del pozo.'],
      ['ext', 'Habrían comprado agua de una cisterna.', 'el mural no habla de cisternas.'],
    ]),
    Q(T('Internet en la biblioteca', ['puerta', 'Puerta de la biblioteca', 'la bibliotecaria', 'los alumnos'], [
      'Desde abril hay internet en la biblioteca.', 'Por eso, ahora vienen más alumnos por las tardes.', 'Los libros se prestan igual que antes.',
    ]), 'El internet se corta.', 'Ya no habría esa razón para venir.',
    'los alumnos de más vienen por el internet; sin internet, ese aumento se queda sin su razón.', [
      ['cer', 'La biblioteca quedaría vacía, sin ningún alumno.', '«más alumnos» quiere decir que antes ya venían algunos.'],
      ['mas', 'Los libros dejarían de prestarse.', 'el préstamo sigue «igual que antes»: no depende del internet.'],
      ['con', 'Seguirían viniendo más alumnos por el internet.', 'el cambio quita justo el internet.'],
    ]),
    Q(T('La cosecha de habas', ['cuaderno', 'Cuaderno de campo', 'don Pascual, agricultor', ''], [
      'Este año usé semilla nueva.', 'También llovió a tiempo.', 'Por las dos cosas, coseché más habas.',
    ]), 'Don Pascual usó la semilla de antes.', 'Igual pudo cosechar más por la lluvia.',
    'el cambio quita una de las dos razones; la lluvia a tiempo queda en el texto.', [
      ['neg', 'Habría cosechado lo mismo que otros años.', 'queda la lluvia a tiempo como razón.'],
      ['mas', 'No habría llovido a tiempo.', 'la lluvia no depende de la semilla.'],
      ['ext', 'Quizá no habría sembrado habas ese año.', 'el cuaderno no dice eso.'],
    ]),
    Q(T('Profesor nuevo', ['mensaje', 'Grupo de 4.º B', 'la delegada', ''], [
      'Desde mayo tenemos profesor nuevo de Matemática.', 'Con él, ahora hay práctica cada viernes.', 'El curso sigue siendo a primera hora.',
    ]), 'El profesor no cambió.', 'El curso seguiría a la misma hora.',
    'la hora del curso «sigue siendo» la misma: no cambió con el profesor.', [
      ['mas', 'El curso pasaría a la última hora.', 'la hora no cambió con el profesor.'],
      ['con', 'Igual habría práctica cada viernes.', 'la práctica llegó con el profesor nuevo.'],
      ['ext', 'Quizá el profesor anterior tomaría examen cada lunes.', 'el mensaje no dice qué hacía el anterior.'],
    ]),
    Q(T('El semáforo', ['mural', 'Periódico mural del barrio', 'un vecino', 'los vecinos'], [
      'En marzo pusieron un semáforo en la esquina del colegio.', 'Desde entonces, los carros paran y los niños cruzan tranquilos.', 'El colegio sigue entrando a las ocho.',
    ]), 'No pusieron el semáforo.', 'Los niños no cruzarían tan tranquilos.',
    'la tranquilidad llegó con el semáforo; sin él, no hay en el texto de dónde sacarla.', [
      ['con', 'Los niños cruzarían igual de tranquilos.', 'la tranquilidad llegó con el semáforo.'],
      ['mas', 'El colegio entraría a otra hora.', 'la hora de entrada no depende del semáforo.'],
      ['abs', 'Ningún niño podría cruzar sin ayuda.', 'antes del semáforo también se cruzaba; el texto dice que ahora es más tranquilo.'],
    ]),
    Q(T('El frío de julio', ['mensaje', 'Grupo de la promoción', 'la tutora', ''], [
      'El paseo era el 15 de julio.', 'Lo pasamos a setiembre por el frío.', 'El lugar sigue siendo Sillustani.',
    ]), 'En julio no hace frío.', 'No habría esa razón para cambiar la fecha.',
    'la fecha se cambió por el frío; sin frío, ese cambio se queda sin su razón.', [
      ['mas', 'El paseo no habría sido en Sillustani.', 'el lugar no depende del frío: sigue siendo Sillustani.'],
      ['con', 'Igual lo habrían pasado a setiembre por el frío.', 'el cambio quita justo el frío.'],
      ['ext', 'El paseo quizá habría durado dos días.', 'el mensaje no dice cuánto dura.'],
    ]),
  ];

  const L1_3 = [
    [Q(T('El huerto del colegio', ['mural', 'Mural del aula de 1.º B', 'los alumnos de 1.º B', 'el colegio'], [
      'Regamos el huerto con el agua de lluvia que junta el tanque.', 'El huerto tiene lechugas y rabanitos.',
    ]), 'Este año no llovió.', 'No habría agua de lluvia en el tanque para regar.',
    'el tanque junta agua de lluvia: sin lluvia, no junta nada.', [
      ['con', 'Igual regaríamos con el agua del tanque.', 'el tanque junta agua de lluvia: sin lluvia, no junta nada.'],
    ]), 'c'],
    [Q(T('Carretera nueva', ['cuaderno', 'Cuaderno de Historia', 'Maribel, alumna de 4.º', 'su profesor'], [
      'Desde que hay carretera, el viaje a Sandia dura cuatro horas.', 'Antes, por el camino viejo, duraba un día entero.', 'Sandia sigue vendiendo café y naranjas.',
    ]), 'La carretera no se construyó.', 'Probablemente el viaje seguiría durando un día entero.',
    'las cuatro horas llegaron con la carretera; sin ella, queda el camino viejo, de un día.', [
      ['con', 'El viaje a Sandia duraría cuatro horas.', 'las cuatro horas llegaron con la carretera: sin ella, no hay de dónde sacarlas.'],
    ]), 'con'],
    [Q(T('La panadería', ['mensaje', 'Grupo de la familia Quispe', 'la tía Elsa', ''], [
      'La panadería de la esquina cerró en marzo.', 'Desde entonces compramos el pan en el mercado.', 'El mercado abre a las seis.',
    ]), 'La panadería no cerró.', 'El mercado abriría a las seis, igual.',
    'la hora del mercado no depende de la panadería.', [
      ['mas', 'El mercado ya no abriría a las seis.', 'la hora del mercado no depende de la panadería.'],
    ]), 'mas'],
    [Q(T('Luz en el caserío', ['cuaderno', 'Cuaderno de Comunicación', 'Yeni, alumna de 5.º', 'su profesora'], [
      'El año pasado llegó la luz eléctrica a mi caserío.', 'Gracias a eso, ahora hago mis tareas de noche.', 'De día sigo ayudando en la chacra.',
    ]), 'La luz eléctrica no llegó.', 'Yeni ayudaría en la chacra de día, igual.',
    'la chacra es de día: no depende de la luz eléctrica.', [
      ['mas', 'Yeni ya no ayudaría en la chacra.', 'la chacra es de día y no depende de la luz eléctrica.'],
    ]), 'c'],
    [Q(T('El puente', ['mural', 'Mural de la comunidad', 'la junta comunal', 'los comuneros'], [
      'El puente se cayó con la crecida de febrero.', 'Por eso, los camiones dan la vuelta por Macusani y tardan dos horas más.',
    ]), 'El puente no se cayó.', 'Los camiones no tendrían que dar esa vuelta.',
    'la vuelta por Macusani se da porque no hay puente; con puente, esa razón no está.', [
      ['cer', 'Los camiones nunca tendrían ningún retraso.', 'sin la vuelta no habría ese retraso de dos horas; de otros retrasos, el mural no dice nada.'],
    ]), 'cer'],
  ];
  const L2_3 = [
    Q(T('El canal de riego', ['mural', 'Mural de la junta de regantes', 'la junta de regantes', 'los regantes'], [
      'En agosto se rompió el canal.', 'Por eso, las chacras de abajo se quedaron sin riego tres semanas.', 'Las de arriba riegan con su propio manantial.',
    ]), 'El canal no se rompió.', 'Las chacras de abajo habrían tenido riego.',
    'se quedaron sin riego por la rotura; sin rotura, esa razón no está.', [
      ['con', 'Las chacras de abajo igual se quedaban sin riego por la rotura.', 'el cambio quita justo la rotura.'],
      ['mas', 'Las chacras de arriba habrían regado con el canal.', 'las de arriba tienen su manantial: el cambio no las toca.'],
    ]),
    Q(T('Feria del sábado', ['mensaje', 'Grupo de vendedoras', 'doña Carmen', ''], [
      'El sábado llovió toda la mañana.', 'Por eso vendí la mitad de lo normal.', 'El puesto me costó diez soles, como cada semana.',
    ]), 'El sábado no llovió.', 'El puesto habría costado lo mismo.',
    'el puesto cuesta diez soles «como cada semana»: no depende de la lluvia.', [
      ['mas', 'El puesto le habría costado menos.', 'el puesto cuesta diez soles «como cada semana»: no depende de la lluvia.'],
      ['cer', 'Habría vendido el triple, sin duda.', 'sin lluvia cabe esperar la venta normal; el triple no sale del mensaje.'],
    ]),
    Q(T('Tardanzas de 3.º A', ['mural', 'Mural de la dirección', 'el auxiliar', 'los profesores'], [
      'En junio, la combi de la ruta 4 dejó de pasar.', 'Ese mes, además, la entrada se adelantó media hora.', 'Con las dos cosas, las tardanzas subieron.',
    ]), 'La combi de la ruta 4 sigue pasando.', 'Las tardanzas igual pudieron subir por la entrada adelantada.',
    'el cambio quita una de las dos razones; queda la entrada adelantada.', [
      ['neg', 'No habría subido ninguna tardanza.', 'queda la otra razón: la entrada se adelantó media hora.'],
      ['mas', 'La entrada no se habría adelantado.', 'el cambio toca la combi; la hora de entrada queda igual.'],
    ]),
    Q(T('La antena', ['cuaderno', 'Cuaderno de Tecnología', 'Jhon, alumno de 4.º', 'su profesor'], [
      'En abril pusieron una antena en el cerro.', 'Desde entonces hay señal de celular en el pueblo.', 'La radio se escucha igual que antes.',
    ]), 'No pusieron la antena.', 'El pueblo seguiría sin señal.',
    'la señal llegó con la antena; sin ella, queda lo de antes: un pueblo sin señal.', [
      ['con', 'Igual habría señal de celular en el pueblo.', 'la señal llegó con la antena; el cuaderno no da otra fuente.'],
      ['mas', 'La radio ya no se escucharía.', 'la radio se oye «igual que antes»: no depende de la antena.'],
    ]),
    Q(T('El vaso de leche', ['mural', 'Mural del comedor', 'las madres del comedor', 'las familias'], [
      'Desde marzo, el comedor da un vaso de leche a las siete.', 'Desde entonces, más niños llegan temprano.', 'El almuerzo se sigue sirviendo a la una.',
    ]), 'El comedor deja de dar el vaso de leche.', 'Ya no habría esa razón para llegar temprano.',
    'los niños de más llegan temprano desde que hay leche; sin leche, ese aumento se queda sin su razón.', [
      ['cer', 'Ningún niño volvería a llegar temprano.', 'el mural dice «más niños»: algunos ya llegaban temprano.'],
      ['mas', 'El almuerzo dejaría de servirse a la una.', 'el almuerzo no depende del vaso de leche.'],
    ]),
  ];
  const L3_3 = [
    Q(T('La represa', ['folleto', 'Folleto de la junta de regantes de Cabanillas', 'la junta de regantes', 'los agricultores'], [
      'Desde que se construyó la represa, hay riego en los meses secos.', 'Por eso, ahora se cosecha dos veces al año.', 'La helada de junio sigue dañando los cultivos.',
    ]), 'La represa no se construyó.', 'No habría riego en los meses secos.',
    'el riego de los meses secos llegó con la represa: sin ella, no hay de dónde sacarlo.', [
      ['con', 'Igual se cosecha dos veces al año.', 'la segunda cosecha llegó con el riego de la represa.'],
      ['mas', 'La helada de junio dejaría de dañar los cultivos.', 'la helada no depende de la represa: sigue igual.'],
      ['ext', 'Quizá los agricultores se habrían ido a la ciudad.', 'el folleto no dice nada de irse.'],
      ['abs', 'No habría nunca ninguna cosecha.', 'el folleto habla de dos cosechas con represa; sin ella, no dice que no haya ninguna.'],
    ]),
    Q(T('Menos truchas', ['mural', 'Mural de la asociación de pescadores', 'la asociación', 'los socios'], [
      'Este año entró menos agua a la laguna.', 'Además, se pescó en los meses de veda.', 'Por ambas razones hay menos truchas.',
    ]), 'Se respetó la veda.', 'Por la falta de agua, igual podría haber menos truchas.',
    'el cambio quita una de las dos razones; queda la otra: entró menos agua.', [
      ['neg', 'Habría tantas truchas como en años pasados.', 'queda la otra razón: entró menos agua a la laguna.'],
      ['mas', 'Este año habría entrado más agua a la laguna.', 'el agua no depende de la veda.'],
      ['ext', 'Las truchas quizá serían más grandes.', 'el mural no habla del tamaño.'],
      ['cer', 'Seguro habría el doble de truchas.', 'el mural no da cifras, y aún queda la falta de agua.'],
    ]),
    Q(T('El taller de costura', ['cuaderno', 'Cuaderno de Emprendimiento', 'Luz, alumna de 5.º', 'su profesora'], [
      'Mi mamá compró una máquina de coser con un préstamo.', 'Con la máquina, cose diez mochilas al día en vez de tres.', 'Las vende en la feria de los lunes.',
    ]), 'Le negaron el préstamo y no compró la máquina.', 'Cosería tres al día.',
    'las diez mochilas llegaron con la máquina; sin ella, queda lo de antes: tres al día.', [
      ['con', 'Igual cosería diez mochilas al día.', 'las diez mochilas llegaron con la máquina.'],
      ['mas', 'Ya no habría feria los lunes.', 'la feria no depende del préstamo.'],
      ['abs', 'No cosería ninguna mochila.', 'antes de la máquina ya cosía tres al día.'],
      ['ext', 'Quizá habría pedido el préstamo en otro banco.', 'el cuaderno no dice qué habría hecho.'],
    ]),
    Q(T('El timbre malogrado', ['mural', 'Periódico mural del colegio', 'un alumno de 3.º', 'los alumnos'], [
      'El timbre automático se malogró el lunes.', 'Por eso, esa semana el auxiliar tocó a mano la campana, que las otras semanas no se usa.', 'Los recreos duraron lo mismo que cualquier semana.',
    ]), 'El timbre no se malogró.', 'El auxiliar no habría tocado la campana.',
    'tocó la campana porque el timbre no servía; con timbre, esa razón no está.', [
      ['mas', 'Los recreos habrían durado más.', 'duraron lo mismo que cualquier semana: no dependían del timbre.'],
      ['con', 'El auxiliar igual habría tocado la campana a mano.', 'la tocó a mano porque el timbre no servía.'],
      ['ext', 'El colegio habría comprado otro timbre.', 'sin falla, el texto no da razón para comprar otro.'],
      ['nada', 'No cambiaría nada de lo que cuenta el texto.', 'cambia una cosa: la campana a mano de esa semana.'],
    ]),
    Q(T('La ciclovía', ['mural', 'Periódico mural del barrio', 'una vecina', 'los vecinos'], [
      'Desde que hay ciclovía en la avenida, voy al trabajo en bicicleta.', 'Antes iba en mototaxi y gastaba cuatro soles al día.', 'Mi trabajo sigue en el mismo mercado.',
    ]), 'La ciclovía se cierra.', 'Probablemente volvería a ir en mototaxi.',
    'la bicicleta llegó con la ciclovía; sin ella, queda lo que hacía antes: el mototaxi.', [
      ['mas', 'Tendría que cambiar de trabajo.', 'el trabajo no depende de la ciclovía.'],
      ['con', 'Seguiría yendo en bicicleta por la ciclovía.', 'el cambio dice que la ciclovía se cierra.'],
      ['cer', 'Nunca más volvería a usar una bicicleta.', 'el texto no permite asegurar tanto.'],
      ['ext', 'Gastaría diez soles al día en pasajes.', 'antes gastaba cuatro; diez no sale del texto.'],
    ]),
  ];

  // «En el mundo» de la idea 3. Verificado (10 dic, búsqueda web: notas de la agencia Andina y de El Peruano sobre los
  // simulacros nacionales multipeligro del Indeci): en varios simulacros nacionales, el escenario para Lima y el Callao
  // fue un sismo de magnitud 8,8 frente a la costa central, seguido de tsunami. No se da un año ni un epicentro exacto.
  const MUNDO_3 = {
    hecho: 'Un simulacro es un mundo posible',
    parrafos: [
      'Varias veces al año, el Perú entero hace un simulacro. Defensa Civil propone un mundo que no es el de hoy: en Lima y el Callao, por ejemplo, ha pedido imaginar un sismo de magnitud 8,8 frente a la costa, seguido de un tsunami.',
      'En ese mundo cambia una cosa, el sismo, y cada quien revisa qué cambia con ella: por dónde se sale, dónde se reúne la familia, qué zonas de la costa hay que dejar. Lo demás sigue como es: tu colegio, tu calle y tu mochila son los de siempre.',
    ],
    pregunta: {
      texto: 'En el mundo del simulacro, ¿qué se revisa?',
      opciones: [
        { id: 'c', texto: 'Lo que cambia por el sismo', correcta: true },
        { id: 'e1', texto: 'Nada: el sismo no ocurrió', error: 'RV63', siFuera: 'Es cierto que hoy no tembló, pero el simulacro pide imaginar que sí: la pregunta es por ese mundo, no por el de hoy.' },
        { id: 'e2', texto: 'Todo, hasta el lugar del colegio', error: 'RVX3', siFuera: 'Es cierto que algo cambia, pero es una sola cosa, el sismo: el colegio y las calles siguen donde están.' },
      ],
      porque: 'Un mundo posible cambia una cosa y deja lo demás como está. Se revisa solo lo que depende del cambio.',
    },
    fuente: 'Instituto Nacional de Defensa Civil (Indeci), simulacros nacionales multipeligro; notas de la agencia Andina y del diario El Peruano.',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['A', 'C', 'B', 'A', 'C'], ['C', 'E', 'A', 'B', 'D'], 10, RES_3, AHORA_3);
  const mundos = {
    id: 'mundos-posibles',
    titulo: 'Qué queda en otro mundo',
    pregunta: 'Si cambia una cosa del texto, ¿qué cambia con ella y qué sigue igual?',
    temas: ['Mundos posibles'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El cuaderno de Edwin', texto: 'Edwin, alumno de 5.º, escribió en su cuaderno cómo es ir a su escuela. Son cuatro oraciones, y no todas dependen de lo mismo.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(ESCUELA), estado: {} } },
        { titulo: 'Imaginar un cambio', texto: '¿Cómo sería Puno si el lago no existiera? Una pregunta así pide imaginar un mundo posible: una situación en la que cambia una sola cosa y lo demás se deja como está.' },
        { titulo: 'Cómo lo pregunta el examen', texto: 'El examen lo dice con «si no hubiera…» o «si dejara de…». Esa forma del verbo se llama subjuntivo: habla de lo que se imagina, no de lo que pasó.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un cambio con el control. Mira qué oraciones siguen en turquesa, cuál se pinta de naranja y cuál se pone gris.' },
      ],
    },
    actividad: 'Probar tres cambios en el texto de la escuela y ver qué oraciones siguen.',
    aprendizaje: 'Al imaginar un cambio, cada oración se revisa aparte: unas cambian, otras pierden su apoyo y otras siguen igual.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(I3, P3, 'Doña Rosa anotó esto en su cuaderno. Imagina que el pasaje no subió. ¿Qué se puede decir de los compradores?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'o', c2: 'i', c3: 'i', frase: 'f' }, fondo: true }, 'Coincide: sale una razón, pero queda la otra.'),
    mira: {
      haz: ['Revisa la lluvia', 'Revisa los compradores', 'Quita también la lluvia'],
      datos: figTx(DOMINGOS, 's', casoDe(I3, P3)),
      voz: 'Una oración a la vez: ¿el cambio la toca?',
      pasos: [
        { estado: { marcas: { s1: 'o', frase: 'o' }, fondo: true, nuevo: ['s1'] }, texto: 'El cambio niega la 1: en este mundo, el pasaje no subió.',
          ecuacion: [prop('1'), ': cambia'] },
        { estado: { marcas: { s1: 'o', s2: 'i', frase: 'o' }, fondo: true, nuevo: ['s2'] }, texto: 'La 2 habla de la lluvia. La lluvia no depende del pasaje: sigue igual.',
          ecuacion: [cubre('2'), ': sigue'] },
        { estado: { marcas: { s1: 'o', s2: 'i', s3: 'i', frase: 'f' }, fondo: true, nuevo: ['s3'] }, texto: 'La 3 tenía dos razones. Perdió una, el pasaje, y le queda la otra, la lluvia. Por eso todavía pudieron llegar menos compradores.',
          ecuacion: [prop('sin 1'), ' + ', cubre('con 2'), ' →\u00a0', justo('la 3 todavía tiene apoyo')] },
        { estado: { marcas: { s1: 'o', s2: 'i', s3: 'i', frase: 'f' }, fondo: true }, texto: 'Si el pasaje hubiera sido la única razón, la 3 se habría quedado sin apoyo: ya no se podría afirmar que llegaron menos. Con la lluvia, todavía se puede.',
          ecuacion: [prop('sin su única razón'), ' →\u00a0', 'sin apoyo'] },
      ],
    },
    regla: {
      texto: 'Un mundo posible cambia una sola cosa y deja lo demás igual. Luego se revisa cada oración. La que el cambio niega, cambia. La que dependía solo de eso pierde su apoyo: si el texto cuenta cómo era antes, vuelve eso; si no, ni se afirma ni se niega. La que no depende, o tiene otra razón, sigue en pie.',
      ecuacion: [prop('un cambio'), ' →\u00a0', 'cada oración', ' →\u00a0', justo('cambia, sin apoyo o sigue')],
      voz: '¿El texto cuenta cómo era antes? Entonces vuelve eso.',
      condicion: 'cambia solo lo que la pregunta dice, y el texto muestra de qué depende cada oración con «por eso», «gracias a» o «desde que».',
      dibujo: fig(figTx(DOMINGOS, 's', casoDe(I3, P3)), { marcas: { s1: 'o', s2: 'i', s3: 'i', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: lo que el autor aprobaría (nueva, etapa 16) ----------
  // Quien escribe una opinión da una razón, con sus límites. Ante un caso nuevo, se lleva esa razón tal como es: ni
  // más lejos (prohibirlo todo), ni al revés, ni cambiada por otra del mismo tema, ni por la opinión de quien lee.
  const I4 = {
    id: 'criterio-del-autor', etq: 'Caso nuevo', etq1: 'Respuesta', preg: '¿Qué diría quien escribe, según su texto?',
    juzga: '¿La persona que escribe respondería así? ¿Por qué?',
    si: 'sale de la razón que da quien escribe', vozAhora: 'Otro texto y otro caso. ¿Cuál es su razón, y hasta dónde llega?',
    pide: 'Piden lo que diría quien escribe sobre un caso del que su texto no habla.',
    reglaCorta: 'Primero se saca el principio de quien escribe: su razón, con sus límites. Después se lleva al caso nuevo sin agregarle ni quitarle fuerza.',
    datos: ['Principio: la razón general con la que alguien decide qué apoya y qué rechaza.', 'Propuesta extrema: la que va más lejos de lo que el texto pide.', 'Repetir un «siempre» o un «nunca» que el texto mismo pone no es ir más lejos.'],
  };

  // El juego: la opinión de una alumna sobre los celulares y cuatro propuestas que se prueban contra ella.
  const CELU = T('Celulares en clase', ['mural', 'Periódico mural del colegio', 'una alumna de 5.º', 'los alumnos'], [
    'En clase, el celular distrae cuando se usa para chatear.',
    'Pero sirve para buscar palabras y mirar mapas.',
    'Por eso, debería usarse cuando el profesor lo pida.',
  ]);
  const PROP_4 = {
    A: 'Prohibir los celulares en el colegio entero.',
    B: 'Usarlo en Geografía, cuando la profesora pida ver un mapa.',
    C: 'Que cada alumno lo use en clase cuando quiera.',
    D: 'Poner más enchufes en el aula.',
  };
  // [oraciones que se marcan, su color, color de la propuesta, lectura]
  const EST_4 = {
    A: [['s2'], 'o', 'o', [prop('Va más lejos'), ': para ella, el celular sirve (la 2).']],
    B: [['s2', 's3'], 'i', 'f', [justo('La aprobaría'), ': sirve, y lo pide la profesora.']],
    C: [['s3'], 'o', 'o', [prop('Choca'), ' con la 3: cuando el profesor lo pida.']],
    D: [[], 'i', 'o', [prop('No sale de su razón'), ': ella no habla de enchufes.']],
  };
  const JUEGO_4 = {
    consigna: 'Una alumna de 5.º escribió esto en el periódico mural. Prueba cada propuesta y compárala con su razón.',
    mision: { texto: 'Busca la propuesta que la alumna aprobaría.', logrado: val => EST_4[val.k][2] === 'f',
      bien: 'La B: el celular se usa para algo que sirve y porque la profesora lo pide.' },
    voz: 'Ella no está a favor ni en contra del celular: pone una condición.',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que apoya la propuesta' }, { s: prop('naranja'), t: 'lo que choca o no pasa' }, { s: justo('violeta'), t: 'la propuesta que aprobaría' }],
    controles: [{ id: 'k', etiqueta: 'Propuesta', opciones: [['A', 'A: prohibir'], ['B', 'B: un mapa'], ['C', 'C: cuando quiera'], ['D', 'D: enchufes']].map(([valor, texto]) => ({ valor, texto })), inicio: 'D' }],
    dibujo: val => {
      const [ids, c, cf] = EST_4[val.k];
      return { datos: figTx(CELU, 's', { etiqueta: `Propuesta ${val.k}`, t: PROP_4[val.k] }), estado: { marcas: Object.assign(Object.fromEntries(ids.map(i => [i, c])), { frase: cf }), fondo: true } };
    },
    lectura: val => EST_4[val.k][3],
    minimo: 3,
  };

  // La predicción: llevar la razón a un curso que el texto no nombra. El juego probó propuestas sobre el mismo asunto.
  const TAREAS = T('Las tareas', ['mural', 'Periódico mural del colegio', 'un profesor de Matemática', 'los alumnos'], [
    'Una tarea corta ayuda a repasar lo que se vio en clase.',
    'Cuando pasa de una hora, el alumno llega cansado al día siguiente.',
    'Por eso dejo tareas breves.',
  ]);
  const P4 = Q(TAREAS, 'El colegio abre un curso de Robótica y le pregunta por las tareas.', 'Que en Robótica la tarea tome poco rato.',
    'su razón vale igual para el curso nuevo: la tarea corta ayuda a repasar, y la larga cansa.', [
      ['abs', 'Que en Robótica nunca se deje tarea.', 'el profesor defiende la tarea corta: no pide quitarla.'],
      ['choca', 'Que Robótica deje tareas largas, de varias horas.', 'para él, la tarea de más de una hora cansa.'],
      ['tema', 'Que Robótica tenga más horas de clase.', 'su texto habla de las tareas, no de las horas de clase.'],
    ]);

  const RES_4 = [
    [Q(T('Tiempo de pantalla', ['folleto', 'Folleto de la posta de Ayaviri', 'la psicóloga de la posta', 'los padres'], [
      'Una hora de pantalla al día no daña el sueño de un niño.', 'Usarla en la cama, antes de dormir, sí lo daña.', 'Apague las pantallas una hora antes de acostarlo.',
    ]), 'Un niño quiere ver dibujos en la tablet a las cuatro de la tarde.', 'Que puede verlos, mientras no pase de una hora.',
    'a las cuatro falta mucho para dormir, y ella acepta una hora de pantalla al día.', [
      ['abs', 'Que los niños nunca deben ver pantallas.', 'ella acepta una hora al día: lo que le preocupa es la pantalla antes de dormir.'],
      ['choca', 'Que mejor los vea en la cama, de noche.', 'eso es justo lo que daña el sueño.'],
      ['tema', 'Que los dibujos de ahora enseñan poco.', 'su folleto habla del sueño, no de qué se ve.'],
      ['ext', 'Que la tablet debe quedarse en la posta.', 'el folleto no habla de dónde se guarda la tablet.'],
    ]), 'D'],
    [Q(T('El recreo largo', ['mural', 'Periódico mural del colegio', 'un alumno de 3.º', 'la directora'], [
      'Algunos profesores dicen que un recreo largo hace perder clases.', 'Yo veo que, después de jugar, atendemos mejor.', 'Pido que el recreo siga durando media hora.',
    ]), 'La dirección propone bajar el recreo a diez minutos.', 'Que no lo acepta: tras jugar se atiende mejor.',
    'él pide que el recreo siga en media hora, y da su razón: después de jugar atienden mejor.', [
      ['aut', 'Que lo acepta: el recreo largo hace perder clases.', 'eso lo dicen algunos profesores; él lo cita y responde.'],
      ['abs', 'Que todo el día debería ser recreo.', 'él pide media hora, no más.'],
      ['tema', 'Que el quiosco debería vender más barato.', 'su texto habla de cuánto dura el recreo.'],
      ['nada', 'No se puede saber: él habla de jugar.', 'sí se puede: pide que el recreo siga en media hora.'],
    ]), 'A'],
    [Q(T('Casco siempre', ['cartel', 'Taller de bicicletas del barrio', 'el mecánico', 'los ciclistas'], [
      'Una caída sin casco puede ser grave aunque vayas despacio.', 'No hay trayecto corto que valga como excusa.', 'Con casco, siempre.',
    ]), 'Un chico irá en bicicleta hasta la tienda de la esquina.', 'Que use casco también en ese trayecto.',
    'el cartel no deja excepciones: ni ir despacio ni el trayecto corto valen como excusa.', [
      ['baja', 'Que tal vez lo use, si va rápido.', 'él no deja excepciones: ni despacio ni en trayectos cortos.'],
      ['choca', 'Que en un trayecto corto no hace falta casco.', 'para él, el trayecto corto no vale como excusa.'],
      ['tema', 'Que revise los frenos cada mes.', 'el cartel habla del casco.'],
      ['ext', 'Que compre el casco en su taller.', 'el cartel no vende nada: da un consejo.'],
    ]), 'C'],
    [Q(T('Feria de trueque', ['mural', 'Mural de la comunidad de Pomata', 'una comunera', 'los comuneros'], [
      'En el trueque no hace falta plata: se cambia papa por pescado.', 'Así, lo que sobra en una casa sirve en otra.', 'Pido que la feria de trueque vuelva cada mes.',
    ]), 'En el colegio, a unos alumnos les sobran cuadernos y a otros, lapiceros.', 'Que los cambien entre ellos, sin plata.',
    'es su misma razón: lo que sobra a unos les sirve a otros, sin plata de por medio.', [
      ['choca', 'Que los vendan en la feria.', 'ella valora cambiar sin plata.'],
      ['abs', 'Que nunca compren nada en una tienda.', 'ella pide una feria de trueque al mes, no dejar de comprar.'],
      ['tema', 'Que siembren más papa.', 'su razón es aprovechar lo que sobra, no sembrar más.'],
      ['mun', 'Que los cuadernos de ahora duran poco.', 'eso no está en su texto.'],
    ]), 'D'],
  ];
  const AHORA_4 = [
    Q(T('Luz prendida', ['mural', 'Mural del aula de 5.º A', 'la brigada de ahorro', 'los alumnos'], [
      'Un foco prendido en un aula vacía gasta por gusto.', 'Con las ventanas abiertas, de día alcanza la luz del sol.', 'El último que sale apaga.',
    ]), 'El ventilador de la sala de cómputo queda prendido cuando la sala está vacía.', 'Que alguien lo apague antes de irse.',
    'es la misma razón del foco: lo que queda prendido en una sala vacía gasta por gusto.', [
      ['abs', 'Que nunca se use el ventilador.', 'la brigada no pide dejar de usar: pide no gastar por gusto.'],
      ['tema', 'Que abran las ventanas de la sala.', 'las ventanas eran para la luz; aquí el gasto es el ventilador prendido.'],
      ['choca', 'Que da igual dejar prendido el ventilador.', 'para la brigada, lo que queda prendido en una sala vacía gasta por gusto.'],
    ]),
    Q(T('Vender en la puerta', ['mural', 'Mural de la dirección', 'la directora', 'los padres'], [
      'A la salida, los carritos de comida tapan la puerta del colegio.', 'Los alumnos salen a la pista para esquivarlos.', 'Pido que vendan en la vereda del frente.',
    ]), 'Un señor quiere poner su carrito de helados junto a la puerta.', 'Que se ponga en la vereda del frente.',
    'su razón es dejar libre la puerta; no le molesta que se venda.', [
      ['abs', 'Que no venda helados en todo el barrio.', 'ella no prohíbe vender: pide dejar libre la puerta.'],
      ['choca', 'Que se quede junto a la puerta.', 'eso es lo que obliga a los alumnos a salir a la pista.'],
      ['tema', 'Que venda helados de fruta.', 'su texto habla del lugar, no de qué se vende.'],
    ]),
    Q(T('Los cuentos del abuelo', ['cuaderno', 'Cuaderno de Comunicación', 'Brayan, alumno de 5.º', 'su profesora'], [
      'Mi primo dice que los cuentos del abuelo son cosa de viejos.', 'Para mí, guardan la historia de la familia.', 'Por eso los estoy grabando.',
    ]), 'La abuela de un amigo también cuenta historias de su pueblo.', 'Que su amigo debería grabarlas.',
    'para Brayan, esas historias guardan algo que vale: por eso graba las de su abuelo.', [
      ['aut', 'Que esas historias son cosa de viejos.', 'eso lo dice el primo; Brayan piensa lo contrario.'],
      ['tema', 'Que su amigo visite más a su abuela.', 'su razón es guardar las historias, no las visitas.'],
      ['ext', 'Que su amigo las publique en un libro.', 'Brayan graba; de libros no dice nada.'],
    ]),
    Q(T('Sin atajos', ['cartel', 'Entrada del sendero de Tinajani', 'los guías locales', 'los visitantes'], [
      'Fuera del sendero, las pisadas arrancan plantas que tardan años en volver.', 'Un atajo abre camino a cien más.', 'Camine siempre por el sendero marcado.',
    ]), 'Un visitante quiere cortar camino unos metros para una foto.', 'Que no salga del sendero, ni por unos metros.',
    'el cartel no deja excepciones: un atajo ya abre camino a cien más.', [
      ['baja', 'Que salga, si son pocos metros.', 'para los guías, un atajo ya abre camino a cien más.'],
      ['tema', 'Que no use flash en las fotos.', 'el cartel habla de las pisadas, no de las fotos.'],
      ['ext', 'Que pague una multa por salir a tomar la foto.', 'el cartel no habla de multas.'],
    ]),
    Q(T('Mochilas pesadas', ['folleto', 'Folleto de la posta', 'el médico de la posta', 'los padres'], [
      'Una mochila muy pesada cansa la espalda de un niño.', 'Lo que no se usa ese día puede quedarse en casa.', 'Revise la mochila cada noche.',
    ]), 'Una niña lleva a diario sus seis cuadernos, aunque use dos.', 'Que deje en casa los cuadernos que no usa.',
    'es lo que dice la oración 2: lo que no se usa ese día puede quedarse en casa.', [
      ['abs', 'Que no lleve ningún cuaderno al colegio.', 'él pide dejar lo que no se usa, no todo.'],
      ['tema', 'Que escriba con letra más pequeña.', 'su razón es el peso, no la letra.'],
      ['choca', 'Que lleve a diario sus seis cuadernos.', 'llevar lo que no se usa es lo que él quiere evitar.'],
    ]),
    Q(T('Entradas del museo', ['mural', 'Mural del museo de Pucará', 'la encargada del museo', 'los visitantes'], [
      'El museo se mantiene con las entradas.', 'Pero un escolar que no puede pagar se queda sin conocer su historia.', 'Por eso los escolares entran gratis los martes.',
    ]), 'Un colegio quiere llevar a sus alumnos un martes.', 'Que entren gratis ese martes.',
    'son escolares y van un martes: es el caso que ella misma separó.', [
      ['abs', 'Que cualquiera entre gratis todos los días.', 'el museo se mantiene con las entradas: lo gratis es para escolares, los martes.'],
      ['choca', 'Que paguen la entrada completa.', 'los martes, los escolares entran gratis.'],
      ['ext', 'Que tendrán también un guía sin costo.', 'el mural no habla de guías.'],
    ]),
  ];

  const L1_4 = [
    [Q(T('Quiosco saludable', ['mural', 'Mural del comedor', 'la nutricionista de la posta', 'los padres'], [
      'Las gaseosas del quiosco tienen demasiada azúcar para tomarlas a diario.', 'La fruta y el agua dan energía sin ese exceso.', 'Por eso pido que el quiosco venda más fruta.',
    ]), 'El quiosco quiere vender, a diario, chicha morada con mucha azúcar.', 'Que no conviene a diario: tiene demasiada azúcar.',
    'su razón contra la gaseosa es el azúcar de cada día, y esa chicha tiene el mismo problema.', [
      ['tema', 'Que está bien: la chicha morada es peruana.', 'su razón es el azúcar de cada día, no de dónde es la bebida.'],
    ]), 'c'],
    [Q(T('Árboles en la avenida', ['mural', 'Periódico mural del barrio', 'un vecino', 'la municipalidad'], [
      'Los árboles dan sombra y bajan el calor de la avenida.', 'Pero los de raíz grande rompen las veredas.', 'Pido que se planten árboles de raíz pequeña.',
    ]), 'La municipalidad propone plantar ficus, de raíz grande, en la avenida.', 'Que prefiere otros árboles, de raíz pequeña.',
    'él quiere árboles, y pone un límite: que la raíz no rompa las veredas.', [
      ['tema', 'Que está de acuerdo: él quiere árboles en la avenida.', 'quiere árboles, y pone un límite: raíz pequeña. El ficus no lo cumple.'],
    ]), 'tema'],
    [Q(T('Perros en el parque', ['mural', 'Mural de la junta vecinal', 'una vecina', 'los vecinos'], [
      'Los perros necesitan correr, y el parque es de todos.', 'Pero sin correa asustan a los niños pequeños.', 'Propongo que entren con correa.',
    ]), 'Un vecino propone prohibir los perros en el parque.', 'Que no hace falta prohibirlos: basta la correa.',
    'ella dice que los perros necesitan correr y pide correa, no prohibición.', [
      ['abs', 'Que tiene razón: ningún perro debe entrar al parque.', 'ella pide correa, no prohibición: dice que los perros necesitan correr.'],
    ]), 'abs'],
    [Q(T('La hora de lectura', ['mural', 'Mural de la biblioteca', 'el profesor de Comunicación', 'los alumnos'], [
      'Cada uno lee mejor cuando elige su libro.', 'Un libro impuesto se deja a la mitad.', 'Por eso, en la hora de lectura, cada alumno escoge.',
    ]), 'Para el concurso de lectura, la dirección quiere dar el mismo libro a los treinta alumnos.', 'Que prefiere que cada alumno elija su libro.',
    'para él, se lee mejor el libro elegido, y el impuesto se deja a la mitad.', [
      ['choca', 'Que está bien dar el mismo libro.', 'para él, un libro impuesto se deja a la mitad.'],
    ]), 'c'],
    [Q(T('El uniforme', ['mural', 'Periódico mural del colegio', 'una alumna de 4.º', 'los alumnos'], [
      'Algunos dicen que el uniforme quita libertad.', 'Yo creo que ahorra dinero a las familias: no hay que comprar tanta ropa.', 'Por eso lo defiendo.',
    ]), 'Proponen cambiar el uniforme por ropa de calle.', 'Que no lo apoya: con ropa de calle se gasta más.',
    'ella defiende el uniforme porque ahorra dinero a las familias.', [
      ['aut', 'Que lo apoya: el uniforme quita libertad.', 'eso lo dicen «algunos»; ella lo cita y responde con el ahorro.'],
    ]), 'aut'],
  ];
  const L2_4 = [
    Q(T('Vasos descartables', ['mural', 'Mural del quiosco', 'la encargada del quiosco', 'los alumnos'], [
      'En cada recreo se botan cien vasos descartables.', 'Un vaso propio se lava y se vuelve a usar.', 'Por eso sirvo el jugo más barato a quien trae su vaso.',
    ]), 'El día del aniversario se venderá chocolate caliente.', 'Que cada uno lleve su taza.',
    'su razón es la basura de los vasos descartables: una taza propia la evita.', [
      ['abs', 'Que nunca más se venda nada para tomar.', 'ella vende jugo: lo que quiere evitar son los descartables.'],
      ['tema', 'Que el chocolate lleve menos azúcar.', 'su razón es la basura de los vasos, no el azúcar.'],
    ]),
    Q(T('Canchas para todos', ['mural', 'Mural del patio', 'el profesor de Educación Física', 'los alumnos'], [
      'En el recreo, la cancha la ocupan siempre los de 5.º.', 'Todos los grados tienen derecho a jugar.', 'Propongo turnos: un día para cada grado.',
    ]), 'Llega una mesa de ping-pong y la usan solo los de 4.º.', 'Que también la mesa se use por turnos.',
    'es el mismo problema de la cancha: un grado ocupa lo que es de todos.', [
      ['choca', 'Que la mesa quede para los de 4.º.', 'él defiende que todos los grados jueguen.'],
      ['abs', 'Que se prohíba el ping-pong y nadie lo use.', 'él no prohíbe la cancha: la reparte por turnos.'],
    ]),
    Q(T('Agua hervida', ['folleto', 'Folleto de la posta de Coata', 'la posta', 'las familias'], [
      'El agua del río puede traer microbios aunque se vea limpia.', 'Hervirla es la forma segura que tenemos aquí.', 'Hierva siempre el agua que va a tomar.',
    ]), 'Una familia junta agua de una acequia que se ve transparente.', 'Que la hiervan siempre, por más clara que esté.',
    'el folleto no deja la decisión a la vista: el agua puede traer microbios aunque se vea limpia.', [
      ['baja', 'Que quizá convenga hervirla, según cómo se vea.', 'el folleto no deja la decisión a la vista: pide hervirla siempre.'],
      ['tema', 'Que no usen esa agua para regar.', 'el folleto habla del agua que se toma.'],
    ]),
    Q(T('Ruido en la biblioteca', ['puerta', 'Puerta de la biblioteca', 'la bibliotecaria', 'los lectores'], [
      'Aquí se viene a leer y a estudiar.', 'Una conversación en voz baja no molesta; la música con parlante, sí.', 'Si quiere música, use audífonos.',
    ]), 'Un alumno quiere ver un video con sonido en su celular.', 'Que se ponga audífonos.',
    'el video con sonido molesta igual que la música con parlante; con audífonos, no.', [
      ['abs', 'Que no entre con celular nunca más.', 'ella no prohíbe el aparato: pide audífonos.'],
      ['choca', 'Que lo ponga con el volumen alto.', 'el sonido con parlante molesta a los que leen.'],
    ]),
    Q(T('Hojas por un lado', ['mural', 'Mural del aula de 5.º A', 'el brigadier ecológico', 'sus compañeros'], [
      'Una hoja usada por un lado todavía sirve por el otro.', 'Botarla así es desperdiciar medio papel.', 'Propongo una caja para las hojas usadas por un lado.',
    ]), 'En la sala de cómputo se imprimen muchas hojas por una cara.', 'Que las junten y usen la otra cara.',
    'es su misma razón: una hoja usada por un lado todavía sirve por el otro.', [
      ['abs', 'Que nunca más se impriman hojas en la sala.', 'él no pide dejar de usar papel: pide aprovecharlo.'],
      ['tema', 'Que compren una impresora más rápida.', 'su razón es no desperdiciar papel, no la rapidez.'],
    ]),
  ];
  const L3_4 = [
    Q(T('Grupos pequeños', ['mural', 'Periódico mural del colegio', 'una profesora de Ciencias', 'los profesores'], [
      'En un grupo de tres, cada alumno trabaja y opina.', 'En uno de siete, dos trabajan y cinco miran.', 'Por eso armo grupos pequeños.',
    ]), 'Para la feria de ciencias, proponen un equipo de quince alumnos por aula.', 'Que el aula forme varios equipos pequeños.',
    'para ella, en un grupo grande pocos trabajan; por eso arma grupos pequeños.', [
      ['choca', 'Que el equipo de quince está bien.', 'para ella, en un grupo grande pocos trabajan y el resto mira.'],
      ['abs', 'Que cada alumno trabaje siempre solo.', 'ella defiende el grupo pequeño, no el trabajo a solas.'],
      ['tema', 'Que la feria dure dos días.', 'su texto habla del tamaño de los grupos.'],
      ['mun', 'Que las ferias de ciencias son aburridas.', 'eso no está en su texto: es una opinión de quien lee.'],
    ]),
    Q(T('Deporte y estudio', ['mural', 'Periódico mural del colegio', 'un alumno de 5.º', 'los alumnos'], [
      'Hay quien dice que el deporte quita tiempo al estudio.', 'A mí, entrenar una hora me despeja y después estudio mejor.', 'Por eso no dejo el equipo ni en exámenes.',
    ]), 'En semana de exámenes, proponen suspender los entrenamientos.', 'Que no está de acuerdo: entrenar lo ayuda a estudiar.',
    'él no deja el equipo ni en exámenes, porque después de entrenar estudia mejor.', [
      ['aut', 'Que está de acuerdo: el deporte quita tiempo al estudio.', 'eso lo dice «hay quien»; él lo cita para responderlo.'],
      ['abs', 'Que hay que entrenar todo el día en vez de estudiar.', 'él entrena una hora y después estudia.'],
      ['tema', 'Que los exámenes deberían ser más fáciles.', 'su texto habla de entrenar, no de la dificultad de los exámenes.'],
      ['nada', 'No se puede saber qué diría.', 'su texto da la razón y dice qué hace en exámenes.'],
    ]),
    Q(T('Mototaxis en la plaza', ['mural', 'Periódico mural del barrio', 'una vendedora de la plaza', 'la municipalidad'], [
      'Los mototaxis traen a mis clientes hasta la plaza.', 'Pero estacionados en la vereda, no dejan pasar a la gente.', 'Pido un paradero para ellos a una cuadra.',
    ]), 'La municipalidad propone prohibir los mototaxis en el centro.', 'Que no lo apoya: le traen a sus clientes.',
    'ella pide ordenarlos en un paradero, no sacarlos: le traen a sus clientes.', [
      ['abs', 'Que lo apoya: ningún mototaxi debe entrar al centro.', 'ella pide ordenarlos en un paradero, no sacarlos.'],
      ['choca', 'Que estacionen en la vereda de la plaza.', 'justo eso es lo que le molesta.'],
      ['tema', 'Que bajen el pasaje del mototaxi.', 'su texto no habla del pasaje.'],
      ['mun', 'Que los mototaxis hacen mucho ruido.', 'el ruido no aparece en su texto.'],
    ]),
    Q(T('Plantas nativas', ['folleto', 'Folleto del vivero municipal', 'el encargado del vivero', 'los vecinos'], [
      'La queñua y el colle son de aquí: aguantan la helada y piden poca agua.', 'Los pinos se secan o les quitan el agua a las otras plantas.', 'Para el altiplano, recomiendo plantas nativas.',
    ]), 'Un colegio de Juliaca, en el altiplano, quiere árboles para su patio.', 'Que plante queñuas o colles.',
    'Juliaca está en el altiplano, y para el altiplano él recomienda las plantas nativas.', [
      ['choca', 'Que plante una fila de pinos.', 'para él, los pinos se secan o quitan agua.'],
      ['abs', 'Que nunca plante nada en el patio.', 'él recomienda plantar: plantas nativas.'],
      ['tema', 'Que plante los árboles que crezcan más rápido.', 'él no elige por la rapidez, sino por aguantar la helada y pedir poca agua.'],
      ['ext', 'Que el vivero le regalará cien queñuas.', 'el folleto recomienda; no ofrece regalar.'],
    ]),
    Q(T('La propina', ['cuaderno', 'Cuaderno de Emprendimiento', 'Dayana, alumna de 5.º', 'su profesora'], [
      'Gastar la propina entera el primer día deja la semana vacía.', 'Guardar una parte permite comprar algo mejor después.', 'Yo guardo la mitad de lo que recibo.',
    ]), 'A su hermano le regalan cincuenta soles por su cumpleaños.', 'Que guarde una parte del regalo.',
    'es lo que ella hace con su propina, y da la razón: guardar una parte permite comprar algo mejor.', [
      ['abs', 'Que no gaste nunca nada.', 'ella guarda la mitad y gasta la otra: no pide guardar todo.'],
      ['choca', 'Que gaste los cincuenta soles el primer día.', 'para ella, eso deja la semana vacía.'],
      ['tema', 'Que pida más propina.', 'su texto habla de qué hacer con lo que se recibe.'],
      ['ext', 'Que abra una cuenta en el banco.', 'el cuaderno no habla de bancos.'],
    ]),
  ];

  // «En el mundo» de la idea 4. Verificado (10 dic, búsqueda web: sentencia del Tribunal Constitucional del Perú en el
  // expediente 1058-2004-AA/TC, del 18 de agosto de 2004, en tc.gob.pe): la Constitución de 1993 (artículo 2, inciso 10)
  // protege «el secreto y la inviolabilidad de sus comunicaciones y documentos privados»; el Tribunal aplicó esa
  // protección al correo electrónico de un trabajador: solo un juez puede ordenar que se abra.
  const MUNDO_4 = {
    hecho: 'Una regla de 1993 y un correo que no nombra',
    parrafos: [
      'La Constitución del Perú, de 1993, dice que toda persona tiene derecho «al secreto y a la inviolabilidad de sus comunicaciones y documentos privados». Habla así, en general: no nombra el correo electrónico ni los chats.',
      'En 2004, el Tribunal Constitucional tuvo que decidir si esa protección alcanzaba al correo electrónico de un trabajador. Dijo que sí: el correo también queda protegido, y abrirlo necesita la orden de un juez.',
    ],
    pregunta: {
      texto: '¿Por qué se pudo llevar esa regla de 1993 al correo electrónico?',
      opciones: [
        { id: 'c', texto: 'Porque también es una comunicación privada', correcta: true },
        { id: 'e1', texto: 'Porque la regla nombra el correo electrónico', error: 'RV12', siFuera: 'Es cierto que la regla habla de comunicaciones, pero no nombra el correo electrónico: hubo que llevarla a ese caso nuevo.' },
        { id: 'e2', texto: 'Porque toda regla vale para cualquier caso', error: 'RV11', siFuera: 'Bien que partiste de la regla, pero no vale para cualquier caso: vale para los que cumplen su condición, ser una comunicación privada.' },
      ],
      porque: 'El principio es proteger las comunicaciones privadas. El correo electrónico es un caso nuevo que cumple esa condición.',
    },
    fuente: 'Constitución Política del Perú (1993), artículo 2, inciso 10; Tribunal Constitucional, expediente 1058-2004-AA/TC (18 de agosto de 2004).',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['A', 'B', 'C', 'A', 'B'], ['D', 'C', 'B', 'E', 'A'], 10, RES_4, AHORA_4);
  const criterio = {
    id: 'criterio-del-autor',
    titulo: 'Lo que el autor aprobaría',
    pregunta: '¿Cómo se sabe qué diría quien escribe sobre un caso que no vio?',
    temas: ['Extrapolación cognitiva y referencial'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La opinión del periódico mural', texto: 'Una alumna de 5.º escribió en el periódico mural qué piensa del celular en clase. Lo leen sus compañeros. Da una razón a favor, una en contra y una salida.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(CELU), estado: {} } },
        { titulo: 'La razón detrás de la opinión', texto: 'Quien opina tiene una razón general para decidir qué apoya y qué rechaza. Esa razón es su principio, y viene con límites: hasta dónde llega y dónde se detiene.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una propuesta con el control. Mira con qué oración del texto va o choca, y lee si la alumna la aprobaría.' },
      ],
    },
    actividad: 'Probar cuatro propuestas contra la opinión de una alumna sobre el celular y ver cuál aprobaría.',
    aprendizaje: 'Para saber qué diría quien escribe de un caso nuevo, se lleva su razón con sus límites, sin exagerarla.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(I4, P4, 'Este profesor escribió en el periódico mural. Para el curso nuevo de Robótica, ¿qué pediría?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', c2: 'i', c3: 'f', frase: 'f' }, fondo: true }, 'Coincide: su razón viaja entera, con su límite.'),
    mira: {
      haz: ['Busca el límite', 'Junta las dos en un principio', 'Llévalo a Robótica'],
      datos: figTx(TAREAS, 's', casoDe(I4, P4)),
      voz: 'Primero su razón; después, el caso nuevo.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 da la razón a favor: una tarea corta ayuda a repasar.',
          ecuacion: [cubre('1'), ': para qué sirve la tarea'] },
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s2'] }), texto: 'La 2 pone el límite: cuando la tarea pasa de una hora, cansa.',
          ecuacion: [cubre('2'), ': hasta dónde llega'] },
        { estado: { marcas: { s1: 'i', s2: 'i', s3: 'f' }, fondo: true, nuevo: ['s3'] }, texto: 'La 3 junta las dos: tareas, sí; breves. Ese es su principio.',
          ecuacion: [cubre('repasar'), ' + ', cubre('sin cansar'), ' →\u00a0', justo('tareas breves')] },
        { estado: { marcas: { s1: 'i', s2: 'i', s3: 'f', frase: 'f' }, fondo: true, nuevo: ['frase'] }, texto: 'Robótica es un caso nuevo, y el principio viaja entero: tareas cortas, para repasar. Quitar la tarea o alargarla sería cambiarle la razón.',
          ecuacion: [justo('tareas breves'), ' →\u00a0', justo('también en Robótica')] },
      ],
    },
    regla: {
      texto: 'Para saber qué diría quien escribe sobre un caso nuevo, primero se saca su principio: la razón por la que apoya o rechaza algo, con sus límites. Después se lleva ese principio al caso, sin agregarle ni quitarle fuerza. Una propuesta extrema, la contraria, o una que solo comparte el tema no son lo que el autor aprobaría.',
      ecuacion: [cubre('principio del autor'), ' →\u00a0', prop('caso nuevo'), ' →\u00a0', justo('lo que aprobaría')],
      voz: 'No es lo que tú harías: es lo que sale de su razón.',
      condicion: 'la respuesta sale de la razón que el texto da, con sus límites; lo que opina quien lee no cuenta.',
      dibujo: fig(figTx(TAREAS, 's', casoDe(I4, P4)), { marcas: { s1: 'i', s2: 'i', s3: 'f', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // Idea 1: extrapolación, caso nuevo y condición; idea 2: condicional, requisito y solo si; idea 3: mundo posible y
  // subjuntivo; idea 4: principio y extremo. «Supuesto», «posible» y «probable» son de Inferencias; «alcance», de
  // Resumen y síntesis; «postura», de Textos argumentativos. Los ejemplos no traen la respuesta de ninguna predicción
  // (ni el chuño, ni el puente colgante, ni la feria de los domingos, ni las tareas).
  const G_1 = [
    { termino: 'extrapolación', def: 'Llevar lo que dice un texto a un caso del que no habla: otro lugar, otro momento u otro grupo.',
      simple: 'Usar lo que dice un texto para un caso que el texto no trata.',
      ejemplos: ['Leer cómo se cuida un rosal y preguntarse si vale para un geranio es una extrapolación.', 'Una extrapolación cuidadosa revisa en qué se parece el caso y en qué no.', 'Las preguntas de extrapolación suelen empezar con «si».'],
      formas: ['extrapolación', 'extrapolaciones', 'extrapolar', 'extrapola'], ver: ['caso nuevo', 'condición'] },
    { termino: 'caso nuevo', def: 'Situación de la que el texto no habla y a la que se quiere llevar lo que dice.',
      simple: 'El lugar, el momento o el grupo del que el texto no dijo nada.',
      ejemplos: ['Si el texto habla de un colegio de Puno, un colegio de Tacna es un caso nuevo.', 'El año que viene también es un caso nuevo: el texto habla de lo que ya pasó.', 'El caso nuevo lo trae la pregunta, no el texto.'],
      formas: ['caso nuevo', 'casos nuevos'], ver: ['extrapolación'] },
    { termino: 'condición', def: 'Lo que tiene que cumplirse para que algo pase o para que una relación valga.',
      simple: 'Lo que hace falta para que algo pase.',
      ejemplos: ['«El pan sube si la masa reposa»: reposar es la condición.', 'Un texto puede poner dos condiciones a la vez.', 'Palabras como «donde», «cuando» y «si» suelen anunciar una condición.'],
      formas: ['condición', 'condiciones'], ver: ['condicional', 'requisito'] },
  ];
  const G_2 = [
    { termino: 'condicional', def: 'Oración que une una condición y un resultado, casi siempre con «si».',
      simple: 'Una oración del tipo «si pasa esto, pasa aquello».',
      ejemplos: ['«Si acabas de almorzar, sales a jugar» es un condicional.', 'En un condicional, la condición va después del «si».', 'Muchas reglas de un colegio se escriben como condicionales.'],
      formas: ['condicional', 'condicionales'], ver: ['condición', 'solo si'] },
    { termino: 'requisito', def: 'Condición que hace falta para un resultado, aunque sola no siempre baste.',
      simple: 'Algo que te piden sí o sí.',
      ejemplos: ['Tener DNI es un requisito para inscribirse en el examen.', 'Un trámite puede tener varios requisitos.', 'Los avisos suelen listar sus requisitos uno por uno.'],
      formas: ['requisito', 'requisitos'], ver: ['solo si'] },
    { termino: 'solo si', def: 'Expresión que presenta una condición como requisito.',
      simple: 'Una forma de anunciar lo que se pide sí o sí.',
      ejemplos: ['«Se inscribe solo si trae su DNI» presenta el DNI con «solo si».', '«Solo si» y «si» no dicen lo mismo.', 'En un aviso, «solo si» suele ir antes de lo que se exige.'],
      formas: ['solo si'], ver: ['requisito', 'condicional'] },
  ];
  const G_3 = [
    { termino: 'mundo posible', def: 'Situación imaginada en la que cambia una cosa de lo que cuenta un texto y lo demás queda igual.',
      simple: 'Lo mismo que cuenta el texto, pero con una cosa cambiada.',
      ejemplos: ['«¿Y si el colegio tuviera piscina?» abre un mundo posible.', 'En un mundo posible se cambia una cosa a la vez.', 'Los cuentos de «qué habría pasado si…» recorren mundos posibles.'],
      formas: ['mundo posible', 'mundos posibles'], ver: ['subjuntivo'] },
    { termino: 'subjuntivo', def: 'Forma del verbo que se usa para lo que se imagina o se desea, como «hubiera» o «tuviera».',
      simple: 'La forma del verbo para lo que no pasó, pero se imagina.',
      ejemplos: ['En «si tuviera alas, volaría», «tuviera» está en subjuntivo.', '«Ojalá llueva» también usa el subjuntivo.', 'Las preguntas con «si no hubiera…» están en subjuntivo.'],
      formas: ['subjuntivo', 'subjuntivos'], ver: ['mundo posible'] },
  ];
  const G_4 = [
    { termino: 'principio', def: 'La razón general con la que alguien decide qué apoya y qué rechaza.',
      simple: 'La idea de fondo con la que alguien decide.',
      ejemplos: ['«Lo que es de todos se comparte» es un principio.', 'Con un mismo principio se pueden decidir casos distintos.', 'Un principio suele venir con sus límites.'],
      formas: ['principio', 'principios'], ver: ['extremo'] },
    { termino: 'extremo', def: 'Dicho de una propuesta: que va más lejos de lo que pide la razón de la que sale.',
      simple: 'Que se pasa de lo que hacía falta.',
      ejemplos: ['Si el problema es el ruido de noche, prohibir toda música es extremo.', 'Una propuesta extrema suele traer un «todo», un «nunca» o un «prohibir» que el texto no pone.', 'Lo extremo se parece a la razón del texto, pero la exagera.'],
      formas: ['extremo', 'extrema', 'extremos', 'extremas'], ver: ['principio'] },
  ];

  // La historia: David Lewis publicó Counterfactuals en 1973 (Harvard University Press); el libro abre con la oración
  // de los canguros y propone leerla con mundos posibles: los más parecidos al nuestro en los que cambia eso.
  const HISTORIA = {
    texto: 'En 1973, el filósofo estadounidense David Lewis publicó un libro entero sobre oraciones como «Si los canguros no tuvieran cola, se caerían». Ningún canguro ha perdido la cola para probarlo, y aun así entendemos la oración y podemos discutirla. Lewis propuso pensarla así: imagina un mundo igual al nuestro, salvo por las colas de los canguros, y mira qué pasa en él.',
    pregunta: '¿Cómo se puede razonar sobre algo que no ha pasado?',
    fuente: { titulo: 'Stanford Encyclopedia of Philosophy, «David Lewis»', url: 'https://plato.stanford.edu/entries/david-lewis/' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos ----------
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaCaso = Object.assign({ id: 'caso-nuevo', titulo: 'Totora en otro lugar', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Busca el caso que falla por la profundidad.', logrado: val => !CASOS_1[val.k].p, bien: 'La laguna honda es tranquila, pero no es poco profunda: no cumple la 2.' },
      { texto: 'Busca el caso que cumple las dos condiciones.', logrado: val => viaja(CASOS_1[val.k]), bien: 'La laguna de Lampa: poco profunda y tranquila.' },
      { texto: 'Guarda dos casos que fallen por condiciones distintas.',
        logrado: (val, g) => guarda(val, g, x => !CASOS_1[x.k].p) && guarda(val, g, x => !CASOS_1[x.k].q),
        bien: 'Cada condición, sola, puede cerrar el paso.' },
    ] });
  // La mesa de la idea 2 suma lo que el juego no deja: cambiar «si» por «solo si» y probar el cuarto caso.
  const mesaCondicional = {
    id: 'condicional', titulo: '«Si» y «solo si»', pieza: 'rv-soporte',
    consigna: 'Cambia el aviso de «si» a «solo si» y prueba los cuatro casos. Mira cuándo queda algo seguro.',
    voz: 'Con «solo si», lo seguro cambia de lado.',
    leyenda: JUEGO_2.leyenda,
    controles: [
      { id: 'r', etiqueta: 'Aviso', opciones: [{ valor: 'si', texto: 'si' }, { valor: 'solo', texto: 'solo si' }], inicio: 'si' },
      { id: 'k', etiqueta: 'Caso', opciones: [...OPC_2, { valor: 'plaza', texto: 'no fue en el coliseo' }], inicio: 'seco' },
    ],
    dibujo: val => dibujo2(val.r, val.k),
    lectura: val => LEE_2(val.r, val.k),
    minimo: 3,
    invitaciones: [
      { texto: 'Con «si», busca el caso sin lluvia a la vista que igual deja algo seguro.', logrado: val => val.r === 'si' && val.k === 'plaza',
        bien: 'La feria no fue al coliseo: entonces no llovió.' },
      { texto: 'Con «solo si», busca qué pasa cuando no llueve.', logrado: val => val.r === 'solo' && val.k === 'seco',
        bien: 'Sin el requisito, no hay resultado: la feria no va al coliseo.' },
      { texto: 'Guarda el mismo caso con los dos avisos: uno seguro y otro que no se sabe.',
        logrado: (val, g) => g.some(x => x.k === val.k && x.r !== val.r && (sigue(x.r, CASOS_2[x.k].parte, CASOS_2[x.k].ocurre) === null) !== (sigue(val.r, CASOS_2[val.k].parte, CASOS_2[val.k].ocurre) === null)),
        bien: 'El mismo caso cambia de lectura cuando el aviso cambia de «si» a «solo si».' },
    ],
  };
  const mesaMundos = Object.assign({ id: 'varios-cambios', titulo: 'La escuela de Huancho', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Busca el cambio que deja dos oraciones sin apoyo.', logrado: val => cuenta(estados(DEP_3, val.k), 'd') === 2, bien: 'Con la escuela cerca, la caminata y el cansancio pierden su razón.' },
      { texto: 'Busca el cambio que niega una sola oración y no deja ninguna sin apoyo.', logrado: val => cuenta(estados(DEP_3, val.k), 'o') === 1 && cuenta(estados(DEP_3, val.k), 'd') === 0, bien: 'Sin comedor cambia la 4, y nada dependía de ella.' },
      { texto: 'Guarda dos cambios que dejen sin apoyo a la oración 3.',
        logrado: (val, g) => estados(DEP_3, val.k)[2] === 'd' && g.some(x => x.k !== val.k && estados(DEP_3, x.k)[2] === 'd'),
        bien: 'El cansancio dependía de la caminata: cae por dos caminos distintos.' },
    ] });
  const mesaCriterio = Object.assign({ id: 'criterio-del-autor', titulo: 'Celulares en clase', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Busca la propuesta que va más lejos que la alumna.', logrado: val => val.k === 'A', bien: 'La A prohíbe todo, y ella dice que el celular sirve.' },
      { texto: 'Busca la propuesta que choca con la oración 3.', logrado: val => val.k === 'C', bien: 'La C borra su condición: «cuando el profesor lo pida».' },
      { texto: 'Guarda la propuesta que aprobaría y la que no sale de su razón.', logrado: (val, g) => guarda(val, g, x => x.k === 'B') && guarda(val, g, x => x.k === 'D'),
        bien: 'La B cumple su condición; la D habla de enchufes, que su texto no toca.' },
    ] });

  return {
    unidad: 'razonamiento-verbal.extrapolacion',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/extrapolacion.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4],
    laboratorio: [mesaCaso, mesaCondicional, mesaMundos, mesaCriterio],
    // A qué idea pertenece cada mesa. «caso-nuevo», «condicional» y «varios-cambios» conservan su id con el juego nuevo
    // de su idea (etapa 16); «criterio-del-autor» es nueva.
    laboratorioIdeas: {
      'caso-nuevo': ['caso-nuevo'],
      condicional: ['condicional'],
      'varios-cambios': ['mundos-posibles'],
      'criterio-del-autor': ['criterio-del-autor'],
    },
    ideas: [casoNuevo, condicional, mundos, criterio],
  };
});
