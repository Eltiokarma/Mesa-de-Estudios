/*
 * Teoría de «Textos discontinuos e infografías» (razonamiento-verbal.textos-discontinuos). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 17, docs/plan-calidad.md §7), con
 * docs/etapa17/propuesta-razonamiento-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. tabla            «Fila, columna y nota»              rehecha (conserva su id)
 *   2. escala           «La clave del gráfico»              rehecha (conserva su id)
 *   3. texto-y-grafico  «Texto y gráfico se completan»      rehecha (conserva su id)
 *   4. conclusion       «Lo que los datos permiten decir»   nueva
 * Pide «Inferencias» (usa «se infiere» sin volver a explicarlo). No usa como términos «compatible», «incompatible» ni
 * «extrapolar»: dice «se sostiene», «va más lejos» y «choca».
 * Objeto de la primera pantalla en verbal: el documento en su soporte, con quién lo publica y para quién (rv-soporte).
 * Documentos propios (regla 5): ninguno copia un examen ni un manual, y sus datos son de casos ficticios (lo dice la
 * nota de cada gráfico o el contexto). Los datos reales están solo en «En el mundo», con su fuente. San Marcos pregunta
 * «¿qué se infiere de la infografía?», «¿qué es incompatible con el cuadro?» y «¿qué función cumple el gráfico?»; los
 * niveles 3 siguen esa forma.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: leer un dato de una tabla con su fila, su columna y su nota; leer la clave de un gráfico antes de comparar
 *   barras; decir qué parte de un texto mixto trae cada dato, y separar lo que los datos sostienen de lo que va más lejos.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: elige fila y columna y ve el cruce; mueve el inicio del eje y ve cambiar los largos sin que
 *   cambien los números; elige una afirmación y ve qué parte la sostiene; elige una conclusión y ve si va más lejos.
 *   Orden de atención: 1.º el documento en su soporte · 2.º la fila, la barra o la parte marcada · 3.º la lectura.
 *   Estados: lo que sostiene (turquesa) · lo que engaña, choca o va más lejos (naranja) · la respuesta (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia, i (turquesa); lo que engaña, choca
 * o va más lejos, o (naranja); el dato pedido o la conclusión que se sostiene, f (violeta). Las marcas van como fondo
 * de la fila, la barra o la oración entera (estado.fondo de rv-soporte). Sin verde ni carmín (la versión anterior los
 * usaba). Lo comprueba textos-discontinuos.test.js.
 * Códigos (contenido/razonamiento-verbal/codigos.json): RV45, RV46, RV47, RV48, RV68, RVR1, RVR3, RV7, RV8, RV9, RV11
 * y RV34. Ninguno nuevo: la hipótesis RVG1 de la versión anterior (el largo de la barra con el eje cortado) no estaba
 * en el catálogo y pasa a RV68 (explicar el gráfico por su aspecto).
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, y cada trampa es de una familia de error (FAM) con
 * su código. El código comprueba lo que se puede comprobar sin leer: que una trampa que generaliza trae una palabra
 * absoluta que el documento no tiene, que dos trampas de una pregunta no comparten familia, que cada celda y cada
 * rótulo caben en su papel, y los topes. Las cuentas de la idea 2 (porcentajes y largos) las hace este archivo con los
 * números del documento. La clave de cada pregunta se revisó aparte, en la prueba de la unidad, con un juez escrito
 * leyendo los documentos (no usa estas funciones).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // La medida del kit (Kit.trazo.ancho) comprueba aquí que cada celda y cada rótulo caben; en la app ya está cargada.
  if (nodo) require('../../../nucleo/kit/trazo.js');
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (nodo) module.exports = def;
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
  const falla = m => { throw new Error(`textos-discontinuos: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const min1 = s => s.replace(/^./, c => c.toLowerCase());
  const palabras = s => Kit.palabras(s);
  const ancho = (t, tam, peso) => Kit.trazo.ancho(String(t), tam, peso);
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (ids, c, extra) => Object.assign({ marcas: Object.fromEntries(ids.map(i => [i, c])), fondo: true }, extra || {});
  const f = (n, d = 0) => Kit.formatear(n, d);

  // ---------- Los documentos: un papel en su soporte, con oraciones, una tabla o un gráfico de barras ----------
  // D(nombre, [soporte, lugar, de, para], { o: [oraciones], tabla: { t, cols, filas, nota }, barras: { t, u, items, max,
  // min, nota } }). Con `min` (aunque sea 0) el gráfico dibuja su eje; sin `min`, las barras salen de cero y sin eje.
  // Ancho útil del papel de cada soporte (rv-soporte, PAPEL menos sus márgenes): una celda o un rótulo que no cabe ahí
  // ni en la hoja del simulacro es un error de este archivo, no de la pantalla.
  const UTIL = { mural: 268, puerta: 236, cartel: 272, folleto: 266, cuaderno: 276, mensaje: 234, simulacro: 280 };
  function D(nombre, meta, c) {
    const [soporte, lugar, de, para] = meta;
    const doc = { nombre, soporte, lugar, de, para, o: c.o || [], tabla: c.tabla || null, barras: c.barras || null };
    if (!UTIL[soporte]) falla(`«${nombre}»: soporte ${soporte}`);
    const tw = Math.min(UTIL[soporte], UTIL.simulacro);
    if (doc.tabla) {
      const cw = tw / doc.tabla.cols.length;
      doc.tabla.cols.forEach(t => { if (ancho(t, 14, 700) > cw - 8) falla(`«${nombre}»: el encabezado «${t}» no cabe (${Math.round(ancho(t, 14, 700))} de ${Math.round(cw - 8)})`); });
      for (const fila of doc.tabla.filas) {
        if (fila.length !== doc.tabla.cols.length) falla(`«${nombre}»: una fila con ${fila.length} celdas`);
        fila.forEach(t => { if (ancho(t, 15) > cw - 8) falla(`«${nombre}»: la celda «${t}» no cabe (${Math.round(ancho(t, 15))} de ${Math.round(cw - 8)})`); });
      }
    }
    if (doc.barras) {
      const b = doc.barras;
      if (!(b.max > 0)) falla(`«${nombre}»: el gráfico sin max`);
      for (const [t, v] of b.items) {
        if (ancho(t, 14) > 66) falla(`«${nombre}»: el rótulo «${t}» no cabe junto a su barra (${Math.round(ancho(t, 14))} de 66)`);
        if (ancho(`${v}${b.u || ''}`, 15, 700) > 44) falla(`«${nombre}»: el valor «${v}${b.u || ''}» no cabe al final de su barra`);
        if (v > b.max || v < (b.min || 0)) falla(`«${nombre}»: ${v} fuera del eje`);
      }
    }
    return doc;
  }
  // Todo lo que el documento escribe (para saber qué palabras trae).
  const todoDoc = d => [d.nombre, ...d.o, ...(d.tabla ? [d.tabla.t || '', ...d.tabla.cols, ...d.tabla.filas.flat(), d.tabla.nota || ''] : []),
    ...(d.barras ? [d.barras.t || '', ...d.barras.items.map(i => `${i[0]} ${i[1]}${d.barras.u || ''}`), d.barras.nota || ''] : [])].join(' ');
  // La hoja de rv-soporte. Ids: oraciones `${pre}1…`, filas `${pre}f1…`, barras `${pre}b1…`.
  function hojaDe(doc, pre, extra) {
    const h = Object.assign({ id: `${pre}k`, oraciones: doc.o.map((t, k) => ({ id: `${pre}${k + 1}`, t })) }, extra || {});
    if (doc.tabla) h.tabla = Object.assign({ cols: doc.tabla.cols, filas: doc.tabla.filas.map((celdas, k) => ({ id: `${pre}f${k + 1}`, celdas })) },
      doc.tabla.t ? { titulo: doc.tabla.t } : {}, doc.tabla.nota ? { nota: doc.tabla.nota } : {});
    if (doc.barras) h.barras = Object.assign({ max: doc.barras.max, unidad: doc.barras.u || '', items: doc.barras.items.map(([t, v], k) => ({ id: `${pre}b${k + 1}`, t, v })) },
      doc.barras.t ? { titulo: doc.barras.t } : {}, doc.barras.nota ? { nota: doc.barras.nota } : {}, Number.isFinite(doc.barras.min) ? { eje: { min: doc.barras.min } } : {});
    return h;
  }
  // El documento en su soporte. Un chat no lleva título ni «Para»: el nombre del chat ya dice con quién se habla.
  function figDoc(doc, pre = 's', frase) {
    const chat = doc.soporte === 'mensaje';
    const h = hojaDe(doc, pre, Object.assign({}, chat ? {} : { titulo: doc.nombre }, doc.de ? { de: doc.de } : {}, doc.para && !chat ? { para: doc.para } : {}));
    return Object.assign({ soporte: doc.soporte, lugar: doc.lugar, hojas: [h] }, frase ? { frase } : {});
  }
  // La hoja del simulacro: el documento (su lugar y su firma arriba) y las alternativas al pie.
  function simDoc(numero, doc, alts, pregunta) {
    const h = hojaDe(doc, 'h', Object.assign({ titulo: `${doc.lugar} · ${doc.nombre}` }, doc.de ? { de: doc.de } : {}, doc.para ? { para: doc.para } : {}));
    return { soporte: 'simulacro', numero, hojas: [h], pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }

  // ---------- Las trampas: trece familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí; vale para toda pregunta de la familia).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    vec: { cod: 'RV45', abre: 'Bien que fuiste a buscar el dato al documento', trampa: 'trae un dato que sí está en el documento; pero es el de la fila o la barra de al lado.' },
    col: { cod: 'RV45', abre: 'Bien que hallaste la fila del dato', trampa: 'sale de la fila que se pide; pero lee la columna de al lado.' },
    nota: { cod: 'RVR1', abre: 'Es cierto que ese dato está escrito', trampa: 'copia el dato tal como está escrito; pero deja fuera la nota o la condición que lo cambia.' },
    abs: { cod: 'RV11', abre: 'Bien que buscaste apoyo en el documento', trampa: 'se apoya en algo del documento; pero lo estira a todos, a siempre o a ninguno.' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste inventar un dato', trampa: 'parece prudente; pero el documento sí trae lo que se pide.' },
    base: { cod: 'RV46', abre: 'Es cierto que ese número está en el documento', trampa: 'usa un número que sí está; pero confunde una cantidad con una parte de su grupo.' },
    asp: { cod: 'RV68', abre: 'Es cierto que así se ve el gráfico', trampa: 'describe lo que se ve a simple vista; pero el largo de una barra no siempre es su dato.' },
    tit: { cod: 'RV48', abre: 'Es cierto que eso está en el documento', trampa: 'es verdad en el documento; pero lo dice otra parte, no la que se pregunta.' },
    cau: { cod: 'RV47', abre: 'Es cierto que las dos cosas aparecen juntas', trampa: 'junta dos hechos que sí están; pero pone entre ellos una causa que nadie midió.' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser', trampa: 'suena lógica; pero el documento no la muestra.' },
    con: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el documento', trampa: 'nombra lo mismo que el documento; pero choca con uno de sus datos.' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso suele pasar', trampa: 'suena a algo que uno sabe de la vida; pero el documento no lo dice.' },
    inv: { cod: 'RVR3', abre: 'Bien que comparaste los datos que se piden', trampa: 'compara los datos correctos; pero los lee al revés.' },
  };
  // Palabras que fijan el alcance: una trampa que generaliza trae una que el documento no tiene.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'cualquier', 'cualquiera', 'único', 'única', 'únicamente'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const absNuevas = (frase, doc) => { const p = palabrasDe(frase), t = palabrasDe(todoDoc(doc)); return ABS.filter(w => p.has(w) && !t.has(w)); };

  // Q(doc, preg, bien, porque, malas): una pregunta. preg: la pregunta propia (null: la de su idea). malas = [[familia,
  // texto, por, propio]]: `por` dice, contra el documento, por qué esa lectura falla (empieza en minúscula y termina en
  // punto). `propio` (opcional) = { abre, trampa }: el comienzo del `siFuera` o la frase de «La trampa» cuando el de la
  // familia no calza con esa opción (auditoría del 10 dic: «Es cierto que podría ser» delante de «32 huevos»).
  function Q(doc, preg, bien, porque, malas) {
    const dd = `«${doc.nombre}»`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (preg && (palabras(preg) > 36 || !/\?$/.test(preg))) falla(`${dd}: la pregunta «${preg}»`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    const inicio = /^([a-z«áéíóúñ\d−]|S\/ |Biomédicas |Norte |Sur |Juliaca |Puno |Ayaviri |Lampa |Juli |Taquile |Capachica |Azángaro |Chucuito |Ácora |Sillustani |Sociales |Letras |Ciencias |Matemática )/;
    for (const [fam, t, por, propio] of malas) {
      if (!FAM[fam]) falla(`${dd}: familia ${fam}`);
      if (!inicio.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula y termina en punto`);
      if (palabras(`${(propio && propio.abre) || FAM[fam].abre}, pero ${por}`) > 40) falla(`${dd}: el porqué de «${t}» pasa de 40 palabras con su comienzo`);
      if (fam === 'abs' && !absNuevas(t, doc).length) falla(`${dd}: «${t}» (abs) sin una palabra absoluta que el documento no tenga`);
    }
    if (!inicio.test(porque) || !/\.$/.test(porque)) falla(`${dd}: el porqué de la buena`);
    if (palabras(porque) > 38) falla(`${dd}: el porqué de la buena pasa de 38 palabras`);
    return { tx: doc, preg, bien, porque, malas: malas.map(([fam, t, por, propio]) => Object.assign({ f: fam, t, por, cod: FAM[fam].cod }, propio || {})) };
  }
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
    const ms = alts.filter(a => !a.bien).map(a => [mala(a.L), `: ${a.m.por}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? [' ', ...x] : x));
    return ms.length > 2 ? [junta(ms.slice(0, 2)), junta(ms.slice(2))] : [junta(ms)];
  }

  // ---------- Los ejemplos y las hojas, iguales en las cuatro ideas ----------
  // I = { id, preg: la pregunta del examen, juzga: la de nivel 1, etq: la tarjeta de nivel 1, si: lo que dice la
  // respuesta de la buena, datos: las líneas de Datos }.
  const pregDe = (I, q) => q.preg || I.preg;
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.bien;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}»: ${I.juzga}`,
      figura: fig(figDoc(q.tx, 's', { etiqueta: I.etq, t }), {}),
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
      figura: fig(figDoc(q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${primera.m.trampa || FAM[primera.m.f].trampa}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(I.si)],
    };
  }
  function ejemplo3(I, q, L, num) {
    const alts = alternativas(q, 5, L);
    return {
      nivel: 3, titulo: q.tx.nombre, datos: I.datos,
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
    const quien = `Lo publica ${q.tx.de}${q.tx.para ? `, para ${q.tx.para}` : ''}.`;
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', I.si],
      pasos: [
        { tipo: 'pide', texto: I.pide },
        { tipo: 'datos', texto: `«${q.tx.nombre}»: ${min1(q.tx.lugar)}. ${quien}` },
        { tipo: 'regla', texto: I.reglaCorta },
        { tipo: 'aplica', texto: ds[0] },
        { tipo: 'aplica', texto: ds[1] },
        { tipo: 'sentido', texto: [buena(R.L), `: ${may(q.porque)}`],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.bien).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el documento en su soporte, la buena y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${q.tx.nombre}». ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: figDoc(q.tx), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(I.si)] },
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
  // La Predice de una idea (sin Datos): la buena y tres trampas, con el documento en su soporte.
  function prediceDe(q, pregunta, voz, revelar, coincide) {
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figDoc(q.tx, 'c')), revelar: fig(figDoc(q.tx, 'c'), revelar), coincide };
  }

  // ---------- Idea 1: fila, columna y nota (rehecha, etapa 17) ----------
  // Un dato de una tabla es el cruce de una fila y una columna; el encabezado dice qué es y en qué unidad, y la nota
  // al pie (con *) lo cambia o lo limita.
  const I1 = {
    id: 'tabla', preg: '¿Qué dice la tabla?', juzga: '¿esto es lo que dice la tabla? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que dice la tabla', vozAhora: 'Otra tabla. Fila, columna y nota: en ese orden.',
    pide: 'Piden un dato de la tabla: hay que hallar su fila y su columna, y mirar si una nota al pie lo cambia.',
    reglaCorta: 'El dato está en el cruce de su fila y su columna. El encabezado dice qué es y en qué unidad; la nota al pie, cuándo vale.',
    datos: ['Fila: los datos de un mismo caso, de izquierda a derecha.', 'Columna: datos del mismo tipo; su encabezado dice cuáles son y en qué unidad.', 'Nota al pie: aclaración que cambia o limita el dato marcado con *.'],
  };

  // El juego: la tabla de talleres, con una fila y una columna que se eligen.
  const TALLERES = D('Talleres de vacaciones', ['mural', 'Mural de la casa de la cultura de Juliaca', 'la casa de la cultura', 'niños y jóvenes'], {
    o: ['Los talleres empiezan el lunes 4 de enero.'],
    tabla: { cols: ['Taller', 'Hora', 'Costo'], filas: [['Cerámica', '9:00', 'S/ 15'], ['Quena', '11:00', 'S/ 10'], ['Ajedrez', '15:00', 'gratis'], ['Dibujo', '17:00', 'S/ 12']] },
  });
  const COLS_1 = { hora: 1, costo: 2 };
  const JUEGO_1 = {
    consigna: 'La casa de la cultura pegó esta tabla en su mural. Elige una fila y una columna, y lee el dato donde se cruzan.',
    mision: { texto: 'Averigua cuánto cuesta el taller que empieza a las 11:00.', logrado: val => val.f === 2 && val.c === 'costo',
      bien: 'Entraste por «Hora», hallaste la fila de Quena y saliste por «Costo»: S/ 10.' },
    voz: 'Primero la fila; después, la columna.',
    leyenda: [{ s: cubre('turquesa'), t: 'la fila que elegiste' }, { s: justo('violeta'), t: 'el dato del cruce' }],
    controles: [
      { id: 'f', etiqueta: 'Fila', opciones: TALLERES.tabla.filas.map((x, k) => ({ valor: k + 1, texto: x[0] })), inicio: 1 },
      { id: 'c', etiqueta: 'Columna', opciones: [{ valor: 'hora', texto: 'Hora' }, { valor: 'costo', texto: 'Costo' }], inicio: 'hora' },
    ],
    dibujo: val => ({ datos: figDoc(TALLERES), estado: marcar([`sf${val.f}`], 'i') }),
    lectura: val => { const fila = TALLERES.tabla.filas[val.f - 1]; return [cubre(fila[0]), ` y la columna «${val.c === 'hora' ? 'Hora' : 'Costo'}» se cruzan en `, justo(fila[COLS_1[val.c]])]; },
    minimo: 3,
  };

  // La predicción: una nota al pie que quita una fila. El juego no tenía nota.
  const BUSES = D('Buses a Arequipa', ['cartel', 'Terminal terrestre de Juliaca', 'la empresa de buses', 'los pasajeros'], {
    tabla: { cols: ['Salida', 'Pasaje'], filas: [['6:00*', 'S/ 25'], ['8:30', 'S/ 30'], ['13:00', 'S/ 30'], ['21:00', 'S/ 35']], nota: '* No sale los domingos.' },
  });
  const P1 = Q(BUSES, null, 'El de las 8:30',
    'la fila de las 6:00 lleva un asterisco, y la nota al pie dice que ese bus no sale los domingos. La fila que sigue, sin asterisco, es la de las 8:30.', [
      ['nota', 'El de las 6:00', 'esa fila lleva un asterisco, y la nota al pie dice que ese bus no sale los domingos.'],
      ['abs', 'Ninguno, por ser domingo', 'la nota solo toca a la fila marcada con asterisco; las otras tres salidas no lo llevan.'],
      ['vec', 'El de las 13:00', 'antes de esa fila hay otra sin asterisco, la de las 8:30, que sale más temprano.'],
    ]);

  // «Así se resuelve» y «Ahora tú» (idea 1): tablas distintas de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(D('Sala de cómputo', ['mural', 'Mural del colegio', 'la subdirección', 'los alumnos de 5.º'], {
      tabla: { cols: ['Día', 'Sección', 'Hora'], filas: [['Lunes', '5.º A', '8:00'], ['Martes', '5.º B', '8:00'], ['Jueves*', '5.º A', '11:00']], nota: '* Ese día se entra con audífonos propios.' },
    }), '¿Qué necesita 5.º A para su segundo turno de la semana?', 'Llevar audífonos propios',
    'el segundo turno de 5.º A es el del jueves; esa fila lleva un asterisco, y la nota pide audífonos propios.', [
      ['vec', 'Llegar a las 8:00', 'las 8:00 son la hora de su primer turno, el del lunes; el segundo es el jueves a las 11:00.'],
      ['abs', 'Audífonos, en todos sus turnos', 'el asterisco está solo en la fila del jueves; el lunes no lo lleva.'],
      ['nada', 'La tabla no dice qué necesita', 'lo dice la nota al pie, que el asterisco une a la fila del jueves.'],
      ['ext', 'Pedir permiso al profesor de cómputo', 'la tabla y su nota no hablan de permisos.'],
    ]), 'C'],
    [Q(D('Botes del muelle', ['cartel', 'Muelle de Puno', 'la asociación de boteros', 'los visitantes'], {
      tabla: { cols: ['Bote', '30 min', '1 hora'], filas: [['Pedal', 'S/ 10', 'S/ 15'], ['Remo', 'S/ 7', 'S/ 11'], ['Totora*', 'S/ 12', 'S/ 20']], nota: '* Incluye guía.' },
    }), '¿Cuánto cuesta una hora en el bote que incluye guía?', 'S/ 20, con el guía incluido',
    'la nota dice que el bote con guía es el de totora, y en esa fila la columna «1 hora» dice S/ 20.', [
      ['col', 'S/ 12', 'ese es el precio de la columna «30 min» en la fila del bote de totora.'],
      ['vec', 'S/ 15', 'ese es el precio de una hora en el bote de pedal, que no lleva asterisco.'],
      ['nada', 'La tabla no dice cuál es', 'lo dice la nota al pie: el asterisco está en la fila «Totora».'],
      ['ext', 'S/ 20, más el pago al guía', 'la nota dice que el precio ya incluye al guía.'],
    ]), 'A'],
    [Q(D('Feria de comidas', ['cartel', 'Plaza de Lampa', 'la municipalidad', 'los visitantes'], {
      tabla: { cols: ['Plato', 'Precio'], filas: [['Trucha frita', 'S/ 14'], ['Chairo', 'S/ 9'], ['Queso frito*', 'S/ 7']], nota: '* Solo hasta el mediodía.' },
    }), 'Son las 3 de la tarde y tienes S/ 10. ¿Qué plato puedes comprar?', 'El chairo, que cuesta S/ 9',
    'cuesta S/ 9 y su fila no lleva asterisco: se vende toda la tarde y alcanza con S/ 10.', [
      ['nota', 'El queso frito', 'el precio alcanza; la fila lleva un asterisco: se vende solo hasta el mediodía.'],
      ['con', 'La trucha frita', 'su fila dice S/ 14, y solo hay S/ 10.'],
      ['abs', 'Cualquiera de los tres platos', 'la trucha pasa de S/ 10 y el queso frito ya no se vende a las 3.'],
      ['nada', 'La tabla no permite saberlo', 'da el precio de cada plato y la nota dice hasta qué hora se vende uno.'],
    ]), 'E'],
    [Q(D('Rutas de combi', ['cartel', 'Paradero del mercado de Juliaca', 'la empresa de combis', 'los pasajeros'], {
      tabla: { cols: ['Ruta', 'Sale de', 'Pasa cada'], filas: [['12', 'Terminal', '10 min'], ['18', 'Mercado', '15 min'], ['31*', 'Óvalo', '20 min']], nota: '* Los domingos pasa cada 40 min.' },
    }), 'Es domingo. ¿Cada cuánto pasa la ruta que sale del óvalo?', 'Cada 40 minutos',
    'la ruta que sale del óvalo es la 31; lleva un asterisco, y la nota dice que los domingos pasa cada 40 minutos.', [
      ['nota', 'Cada 20 minutos', 'eso dice la celda; el asterisco manda a la nota: los domingos cambia.'],
      ['vec', 'Cada 15 minutos', 'esa es la ruta 18, la que sale del mercado.'],
      ['abs', 'Los domingos nunca pasa', 'la nota no dice que no pase: dice que pasa cada 40 minutos.'],
      ['nada', 'La tabla no habla de los domingos', 'la nota al pie sí habla de ellos.'],
    ]), 'B'],
  ];
  const AHORA_1 = [
    Q(D('Cine del barrio', ['cartel', 'Puerta del salón comunal', 'el comité del barrio', 'los vecinos'], {
      o: ['Hay funciones todos los días.'],
      tabla: { cols: ['Película', 'Hora', 'Sala'], filas: [['El cóndor', '16:00', '1'], ['La laguna', '18:30', '2'], ['Sikuri*', '20:00', '1']], nota: '* Solo viernes y sábado.' },
    }), 'Es sábado. ¿Qué funciones hay ese día?', 'Todas las de la tabla',
    'hay funciones todos los días; la tercera fila, con asterisco, va viernes y sábado: el sábado se dan las tres.', [
      ['nota', 'La de las 16:00 y la de las 18:30', 'a esas dos se suma el sábado la fila del asterisco: la nota dice que va viernes y sábado.'],
      ['inv', 'Solo la de las 20:00', 'la nota limita esa función a viernes y sábado; no dice que esos días sea la única.'],
      ['nada', 'La tabla no dice qué días hay cine', 'el cartel dice que hay funciones todos los días, y la nota da los días de la tercera.'],
    ]),
    Q(D('Granja escolar', ['mural', 'Mural del colegio agropecuario', 'los alumnos de 4.º', 'las familias'], {
      tabla: { cols: ['Semana', 'Huevos', 'Leche (L)'], filas: [['1', '84', '35'], ['2', '91', '32'], ['3', '77', '38']] },
    }), '¿Cuántos litros de leche dio la granja en la semana 2?', '32 litros',
    'en la fila de la semana 2, la columna «Leche (L)» dice 32; la L del encabezado quiere decir litros.', [
      ['col', '91 litros', '91 está en la columna «Huevos» de esa fila: son huevos, no litros.'],
      ['nada', 'La tabla no da litros', 'el encabezado «Leche (L)» dice que esa columna va en litros.'],
      ['ext', '32 huevos', 'su encabezado dice «Leche (L)»: son litros, no huevos.', { abre: 'Bien que leíste el número de la semana 2' }],
    ]),
    Q(D('Trámites', ['mural', 'Entrada de la municipalidad de Ayaviri', 'la municipalidad', 'los vecinos'], {
      tabla: { cols: ['Trámite', 'Ventanilla', 'Costo'], filas: [['Partida', '2', 'S/ 12'], ['Licencia', '4', 'S/ 35'], ['Reclamo', '1', 'gratis']] },
    }), '¿En qué ventanilla se pide una licencia?', 'En la 4',
    'en la fila «Licencia», la columna «Ventanilla» dice 4.', [
      ['mun', 'En la de informes', 'la tabla no tiene ventanilla de informes: la fila «Licencia» dice 4.'],
      ['col', 'En la 35', '35 está en la columna «Costo»: son los soles que cuesta la licencia.'],
      ['con', 'En la 1', 'la 1 es la ventanilla de la fila «Reclamo»; la fila «Licencia» dice 4.'],
    ]),
    Q(D('Taller de danza', ['mural', 'Mural de la casa de la cultura de Juli', 'la profesora de danza', 'las familias'], {
      tabla: { cols: ['Pago', 'Monto'], filas: [['Matrícula', 'S/ 20'], ['Mensualidad*', 'S/ 30'], ['Vestuario', 'S/ 45']], nota: '* Los hermanos pagan la mitad cada uno.' },
    }), 'Dos hermanas llevan el taller. ¿Cuánto paga cada una de mensualidad?', 'S/ 15',
    'la mensualidad lleva un asterisco, y la nota dice que los hermanos pagan la mitad: la mitad de S/ 30.', [
      ['nota', 'S/ 30', 'ese es el monto de la celda; el asterisco manda a la nota: los hermanos pagan la mitad.'],
      ['vec', 'S/ 20', 'ese es el monto de la matrícula, la fila de arriba.'],
      ['ext', 'S/ 10', 'la mitad se saca de la mensualidad, que es S/ 30, no de la matrícula.', { abre: 'Bien que sacaste la mitad, como dice la nota' }],
    ]),
    Q(D('Temperatura de la semana', ['mural', 'Estación del colegio', 'el club de Ciencias', 'los alumnos'], {
      o: ['Medimos la temperatura del aire en grados Celsius (°C).'],
      tabla: { cols: ['Día', 'Mínima', 'Máxima'], filas: [['Lunes', '−2 °C', '17 °C'], ['Martes', '−4 °C', '16 °C'], ['Miércoles', '0 °C', '18 °C']] },
    }), '¿Qué día tuvo la temperatura mínima más baja?', 'El martes, con −4 °C',
    'en la columna «Mínima», el martes marca −4 °C, que está más abajo del cero que −2 °C.', [
      ['inv', 'El miércoles, con 0 °C', '0 °C es la mínima más alta de las tres: −4 °C es más frío que 0 °C.'],
      ['col', 'El martes, con 16 °C', '16 °C está en la columna «Máxima»; la mínima del martes es −4 °C.'],
      ['nada', 'La tabla no da la mínima de cada día', 'la columna «Mínima» trae la de cada día: la más baja es −4 °C, el martes.'],
    ]),
    Q(D('Campaña de reciclaje', ['mural', 'Mural del patio', 'el municipio escolar', 'los alumnos'], {
      tabla: { cols: ['Aula', 'Botellas', 'Papel (kg)'], filas: [['5.º A', '120', '14'], ['5.º B', '95', '21'], ['5.º C', '140', '9']] },
    }), '¿Qué aula juntó más kilos, sumando botellas y papel?', 'No se puede saber: las botellas no están en kilos',
    'el encabezado «Papel (kg)» da kilos, pero «Botellas» cuenta unidades: no se pueden sumar.', [
      ['ext', '5.º C, con 149 kilos', '149 sale de sumar 140 botellas con 9 kilos de papel: son unidades distintas.', { abre: 'Bien que sumaste las dos columnas, como pide la pregunta' }],
      ['mun', '5.º A, porque es el aula más grande', 'la tabla no dice el tamaño de las aulas, y las botellas no están en kilos.'],
      ['col', '5.º A, con 120 kilos', '120 está en la columna «Botellas»: son botellas, no kilos.'],
    ]),
  ];

  // Ejemplos de la idea 1: nivel 1, juzgar una lectura; nivel 2, tres alternativas; nivel 3, la hoja del simulacro.
  const L1_1 = [
    [Q(D('Menú de la semana', ['mural', 'Comedor del colegio', 'el comité del comedor', 'los alumnos'], {
      tabla: { cols: ['Día', 'Segundo', 'Refresco'], filas: [['Lunes', 'Saltado', 'Chicha'], ['Martes', 'Trucha', 'Cebada'], ['Miércoles', 'Tallarín', 'Maracuyá']] },
    }), null, 'El martes sirven trucha.', 'en la fila «Martes», la columna «Segundo» dice trucha.', [
      ['vec', 'El martes sirven saltado.', 'saltado está en la fila del lunes, la de arriba; la fila «Martes» dice trucha.'],
    ]), 'c'],
    [Q(D('Horario de la biblioteca', ['mural', 'Entrada de la biblioteca municipal', 'la biblioteca', 'los lectores'], {
      tabla: { cols: ['Día', 'Abre', 'Cierra'], filas: [['Lun a vie', '8:00', '18:00'], ['Sábado', '9:00', '13:00'], ['Domingo', 'cerrado', '—']] },
    }), null, 'El sábado la biblioteca cierra a las 13:00.', 'en la fila «Sábado», la columna «Cierra» dice 13:00.', [
      ['vec', 'El sábado la biblioteca cierra a las 18:00.', 'las 18:00 son el cierre de lunes a viernes; la fila «Sábado» dice 13:00.'],
    ]), 'vec'],
    [Q(D('Lanchas a Taquile', ['cartel', 'Muelle de Puno', 'la asociación de lancheros', 'los pasajeros'], {
      tabla: { cols: ['Sale', 'Vuelve', 'Pasaje'], filas: [['7:30', '14:00', 'S/ 25'], ['8:15', '15:30', 'S/ 25'], ['9:00', '16:00', 'S/ 30']] },
    }), null, 'La lancha que sale a las 8:15 vuelve a las 15:30.', 'en la fila de las 8:15, la columna «Vuelve» dice 15:30.', [
      ['vec', 'La lancha que sale a las 8:15 vuelve a las 14:00.', 'las 14:00 son la vuelta de la lancha de las 7:30, la fila de arriba.'],
    ]), 'c'],
    [Q(D('Tienda escolar', ['mural', 'Quiosco del colegio', 'la cooperativa escolar', 'los alumnos'], {
      tabla: { cols: ['Producto', 'Precio'], filas: [['Cuaderno', 'S/ 4,50'], ['Lapiceros*', 'S/ 10'], ['Regla', 'S/ 2']], nota: '* Precio por docena.' },
    }), null, 'Una docena de lapiceros cuesta S/ 10.', 'la celda dice S/ 10, y la nota del asterisco aclara que ese precio es por docena.', [
      ['nota', 'Un lapicero cuesta S/ 10.', 'el producto lleva un asterisco, y la nota dice que S/ 10 es el precio de una docena.'],
    ]), 'nota'],
    [Q(D('Campeonato de fulbito', ['mural', 'Mural del patio', 'el profesor de Educación Física', 'los alumnos'], {
      tabla: { cols: ['Equipo', 'Partidos', 'Puntos'], filas: [['5.º A', '4', '7'], ['5.º B', '4', '9'], ['5.º C', '3', '4']] },
    }), null, '5.º B tiene 9 puntos.', 'en la fila de 5.º B, la columna «Puntos» dice 9.', [
      ['col', '5.º B tiene 4 puntos.', '4 está en la columna «Partidos» de esa fila; la columna «Puntos» dice 9.'],
    ]), 'col'],
  ];
  const L2_1 = [
    Q(D('Vacunación de mascotas', ['mural', 'Mural de la municipalidad de Puno', 'la municipalidad', 'los vecinos'], {
      tabla: { cols: ['Barrio', 'Día', 'Hora'], filas: [['Bellavista', 'sábado 5', '9:00'], ['Laykakota', 'sábado 5', '14:00'], ['Huáscar', 'domingo 6', '9:00']] },
    }), '¿Cuándo vacunan a las mascotas en el barrio Huáscar?', 'El domingo 6, a las 9:00',
    'en la fila «Huáscar», la columna «Día» dice domingo 6 y la columna «Hora», 9:00.', [
      ['vec', 'El sábado 5, a las 9:00', 'ese día y esa hora son de la fila «Bellavista», la primera.'],
      ['ext', 'El domingo 6, hasta la noche', 'la tabla da la hora en que empieza, las 9:00, y no dice hasta cuándo.'],
    ]),
    Q(D('Colectivos desde Juliaca', ['cartel', 'Paradero de colectivos', 'la asociación de transportistas', 'los pasajeros'], {
      tabla: { cols: ['Destino', 'Pasaje', 'Demora'], filas: [['Lampa', 'S/ 4', '40 min'], ['Ayaviri', 'S/ 9', '1 h 30'], ['Azángaro', 'S/ 7', '1 h 10']] },
    }), '¿A qué hora sale el primer colectivo a Lampa?', 'El cartel no dice a qué hora salen',
    'las columnas son «Destino», «Pasaje» y «Demora»: ninguna trae horas de salida.', [
      ['col', 'A las 4:00', 'el 4 de la fila «Lampa» está en la columna «Pasaje»: son S/ 4, no una hora.'],
      ['vec', 'Cada 40 minutos', '40 min está en la columna «Demora»: es lo que tarda el viaje, no cada cuánto sale.'],
    ]),
    Q(D('Entradas al museo', ['cartel', 'Museo municipal de Puno', 'el museo', 'los visitantes'], {
      tabla: { cols: ['Visitante', 'Entrada'], filas: [['Niño*', 'gratis'], ['Menor de 18', 'S/ 4'], ['Adulto', 'S/ 8']], nota: '* Hasta los 6 años.' },
    }), 'Una niña de 9 años va al museo con su papá. ¿Cuánto paga ella?', 'S/ 4',
    'la fila «Niño» lleva un asterisco: vale hasta los 6 años. Con 9 años, le toca la fila «Menor de 18».', [
      ['nota', 'Entra gratis', 'la entrada gratis lleva un asterisco, y la nota la limita a los 6 años; ella tiene 9.'],
      ['vec', 'S/ 8', 'S/ 8 es la fila «Adulto»: eso paga su papá, no ella.'],
    ]),
    Q(D('Cosecha de papa', ['mural', 'Local de la cooperativa de Capachica', 'la cooperativa', 'los socios'], {
      tabla: { cols: ['Parcela', 'Sacos', 'Peso (kg)'], filas: [['Norte', '12', '600'], ['Sur', '9', '450'], ['Lago', '15', '750']] },
    }), '¿Cuántos kilos de papa dio la parcela Norte?', '600 kg',
    'en la fila «Norte», la columna «Peso (kg)» dice 600; el encabezado da la unidad, kilos.', [
      ['col', '12 kg', '12 está en la columna «Sacos» de esa fila: son sacos, no kilos.'],
      ['ext', '12 600 kg', 'junta dos celdas de la fila como si fueran un solo número: 12 son los sacos y 600, los kilos.'],
    ]),
    Q(D('Préstamo de libros', ['mural', 'Biblioteca del barrio', 'la biblioteca', 'los vecinos'], {
      tabla: { cols: ['Libro', 'Plazo'], filas: [['Cuento', '7 días'], ['Novela', '14 días'], ['Revista*', '3 días']], nota: '* Solo para socios con carné.' },
    }), 'Una vecina sin carné quiere llevarse una revista. ¿Qué le dice la tabla?', 'Que no puede llevársela sin carné',
    'la fila «Revista» lleva un asterisco, y la nota dice que ese préstamo es solo para socios con carné.', [
      ['nota', 'Que se la prestan por 3 días', 'ese plazo está en la celda; el asterisco manda a la nota: es solo para socios con carné.'],
      ['vec', 'Que se la prestan por 7 días', 'ese es el plazo de la fila «Cuento», y además la revista pide carné.'],
    ]),
  ];
  const L3_1 = [
    Q(D('Simulacros de marzo', ['mural', 'Mural de la academia', 'la academia', 'los postulantes'], {
      tabla: { cols: ['Fecha', 'Área', 'Hora'], filas: [['Sáb 7', 'Ingeniería', '8:00'], ['Sáb 14', 'Biomédicas', '8:00'], ['Dom 15', 'Sociales', '9:00']] },
    }), '¿Qué simulacro se rinde en domingo y a qué hora?', 'El de Sociales, a las 9:00',
    'la única fila con «Dom» en la columna «Fecha» es la del 15; su área es Sociales y su hora, 9:00.', [
      ['vec', 'El de Biomédicas, a las 8:00', 'Biomédicas está en la fila del sábado 14, la de arriba.'],
      ['con', 'El de Sociales, a las 8:00', 'la fila de Sociales dice 9:00; las 8:00 son de las otras dos filas.'],
      ['abs', 'Ninguno: todos son en sábado', 'la tercera fila dice «Dom 15».'],
      ['nada', 'La tabla no dice los días', 'la columna «Fecha» trae el día de cada simulacro: sábado o domingo.'],
    ]),
    Q(D('Recojo de basura', ['mural', 'Mural de la municipalidad de Azángaro', 'la municipalidad', 'los vecinos'], {
      tabla: { cols: ['Zona', 'Días'], filas: [['Centro', 'lun, mié, vie'], ['Norte', 'mar y jue'], ['Sur*', 'mar y sáb']], nota: '* En feriados no hay recojo en la zona Sur.' },
    }), 'Este martes es feriado. ¿En qué zonas pasa el camión?', 'En la zona Norte',
    'el martes pasan Norte y Sur, pero Sur lleva un asterisco: en feriados no hay recojo ahí. Queda Norte.', [
      ['nota', 'En las zonas Norte y Sur', 'esas son las dos filas con martes; la nota quita a la zona Sur en los feriados.'],
      ['vec', 'En la zona Centro', 'la fila «Centro» dice lunes, miércoles y viernes: el martes no pasa.'],
      ['abs', 'En ninguna: es feriado', 'la nota solo habla de la zona Sur; la fila «Norte» no lleva asterisco.'],
      ['nada', 'La tabla no habla de feriados', 'la nota al pie sí habla de ellos.'],
    ]),
    Q(D('Lluvia del verano', ['mural', 'Estación del colegio', 'el club de Ciencias', 'los alumnos'], {
      o: ['La lluvia se mide en milímetros (mm).'],
      tabla: { cols: ['Mes', 'Lluvia', 'Días'], filas: [['Enero', '130 mm', '18'], ['Febrero', '120 mm', '16'], ['Marzo', '95 mm', '14']], nota: 'Días: días del mes en que llovió.' },
    }), '¿Cuántos días llovió en el mes en que cayó más lluvia?', '18 días',
    'en la columna «Lluvia», el número más alto es 130 mm, en enero; en esa fila, la columna «Días» dice 18.', [
      ['col', '130 días', '130 está en la columna «Lluvia»: son milímetros, no días.'],
      ['vec', '16 días', '16 son los días de febrero, donde cayó menos lluvia que en enero.'],
      ['abs', 'Todos los días de enero', 'la columna «Días» dice 18 para enero, no el mes entero.'],
      ['inv', '14 días', '14 son los días de marzo, el mes en que cayó menos lluvia.'],
    ]),
    Q(D('Taller de inglés', ['mural', 'Mural del centro de idiomas', 'el centro de idiomas', 'los alumnos'], {
      tabla: { cols: ['Nivel', 'Hora', 'Vacantes'], filas: [['Básico', '8:00', '0'], ['Intermedio', '10:00', '6'], ['Avanzado*', '10:00', '4']], nota: '* Pide haber aprobado el nivel intermedio.' },
    }), 'Una alumna que nunca llevó el taller quiere estudiar a las 10:00. ¿Dónde puede matricularse?', 'En Intermedio, que tiene 6 vacantes',
    'a las 10:00 hay dos niveles; el avanzado lleva un asterisco y pide haber aprobado el intermedio. Queda Intermedio, con 6 vacantes.', [
      ['nota', 'En Avanzado, que tiene 4 vacantes', 'es a las 10:00 y tiene vacantes; la nota pide haber aprobado el intermedio.'],
      ['vec', 'En Básico, a las 8:00', 'la fila «Básico» dice 8:00 y 0 vacantes.'],
      ['abs', 'En cualquiera de los tres niveles', 'el básico no tiene vacantes y el avanzado pide un nivel aprobado.'],
      ['nada', 'En ningún nivel: no quedan vacantes', 'la fila «Intermedio» dice 6 vacantes.'],
    ]),
    Q(D('Recibo del agua', ['folleto', 'Recibo de la junta de agua', 'la junta de agua', 'cada familia'], {
      o: ['El consumo se mide en metros cúbicos (m³).'],
      tabla: { cols: ['Mes', 'Consumo', 'Pago'], filas: [['Abril', '12 m³', 'S/ 18'], ['Mayo', '15 m³', 'S/ 22,50'], ['Junio', '9 m³', 'S/ 13,50']] },
    }), '¿Cuánto se pagó en el mes de menor consumo?', 'S/ 13,50',
    'en la columna «Consumo», el número más bajo es 9 m³, en junio; en esa fila, la columna «Pago» dice S/ 13,50.', [
      ['col', 'S/ 9', '9 está en la columna «Consumo»: son metros cúbicos, no soles.'],
      ['inv', 'S/ 22,50', 'ese es el pago de mayo, el mes de mayor consumo; se pide el de menor.'],
      ['vec', 'S/ 18', 'ese es el pago de abril, con 12 m³; junio consumió menos.'],
      ['nada', 'El recibo no lo dice', 'la columna «Pago» lo dice, mes por mes.'],
    ]),
  ];

  // «En el mundo» de la idea 1. Verificado (10 dic, búsqueda web sobre inei.gob.pe: nota de prensa 155-2018 y Perfil
  // Sociodemográfico del Perú, Lib1539): el censo del 22 de octubre de 2017 censó a 29 381 884 personas; la población
  // total, 31 237 385, incluye la omitida, que se estimó con una encuesta poscensal. 29 381 884 + 1 855 501 = 31 237 385.
  const MUNDO_1 = {
    hecho: 'Dos totales para un mismo censo',
    parrafos: [
      'El censo del 22 de octubre de 2017 contó, casa por casa, a 29 381 884 personas en el Perú. Como ningún censo llega a todas las casas, el INEI calculó después, con un estudio aparte, a cuántas personas no había alcanzado a contar.',
      'Sus cuadros traen las dos cifras, cada una en su fila: la «Población censada» es de 29 381 884 personas, y la «Población total», de 31 237 385, porque suma a las no contadas. Ninguna de las dos cifras está mal: cada una responde a su encabezado.',
    ],
    pregunta: {
      texto: '¿A cuántas personas contó el censo de 2017, casa por casa?',
      opciones: [
        { id: 'c', texto: 'A 29 381 884: la fila «Población censada»', correcta: true },
        { id: 'e1', texto: 'A 31 237 385: la fila «Población total»', error: 'RV45', siFuera: 'Bien que fuiste a buscar el dato al cuadro, pero esa es la fila de al lado: «Población total» suma a las personas que el censo no llegó a contar. Lo contado casa por casa es la «Población censada».' },
        { id: 'e2', texto: 'No se puede saber: el cuadro da dos cifras', error: 'RV34', siFuera: 'Bien que notaste las dos cifras, pero no se contradicen: cada fila tiene su encabezado, y la pregunta pide lo contado, que es la «Población censada».' },
      ],
      porque: 'La pregunta pide lo contado casa por casa: esa es la fila «Población censada». La otra fila agrega a quienes el censo no alcanzó.',
    },
    fuente: 'INEI, Censos Nacionales 2017: XII de Población, VII de Vivienda y III de Comunidades Indígenas (resultados de 2018).',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'C', 'A', 'B', 'C'], ['D', 'E', 'A', 'B', 'C'], 0, RES_1, AHORA_1);
  const tablaIdea = {
    id: 'tabla',
    titulo: 'Fila, columna y nota',
    pregunta: '¿Cómo se lee un dato de una tabla sin equivocarse de casilla?',
    temas: ['Tablas y cuadros'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La tabla del mural', texto: 'La casa de la cultura de Juliaca pegó esta tabla en su mural, para los niños y jóvenes que buscan un taller en vacaciones. No se lee de corrido, como un cuento: se busca en ella.',
          pieza: 'rv-soporte', dibujo: JUEGO_1.dibujo({ f: 1, c: 'hora' }) },
        { titulo: 'Filas y columnas', texto: 'Una tabla es un texto discontinuo: no va en párrafos, sino en casillas. Cada fila, de izquierda a derecha, es un taller. Cada columna, de arriba abajo, es un tipo de dato, y su primera casilla, el encabezado, le pone nombre.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una fila y una columna con los controles. Abajo verás qué dato hay en ese cruce. Fíjate por cuál columna entras a la tabla y por cuál sales.' },
      ],
    },
    actividad: 'Elegir una fila y una columna de la tabla de talleres y leer su cruce.',
    aprendizaje: 'El dato de una tabla está en el cruce de fila y columna; el encabezado dice qué es y la nota al pie lo limita.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(P1, 'Este cartel está en el terminal de Juliaca. Es domingo y llegas a las 5:30 de la mañana. ¿Cuál es el primer bus que puedes tomar?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { cf1: 'o', cf2: 'f' }, fondo: true }, 'Coincide: la nota al pie saca al bus de las 6:00 los domingos.'),
    mira: {
      haz: ['Lee la nota al pie', 'Pasa a la fila que sigue'],
      datos: figDoc(BUSES),
      voz: 'El asterisco manda a leer abajo.',
      pasos: [
        { estado: marcar(['sf1'], 'o', { nuevo: ['sf1'] }), texto: 'La primera fila dice 6:00, la salida más temprana. Pero esa casilla lleva un asterisco: la marca avisa que el dato tiene una nota al pie.',
          ecuacion: [prop('6:00*'), ': mira la nota al pie'] },
        { estado: marcar(['sf1'], 'o'), texto: 'La nota al pie dice que ese bus no sale los domingos. Hoy es domingo, así que la fila de las 6:00 no cuenta.',
          ecuacion: [prop('*'), ' No sale los domingos'] },
        { estado: marcar(['sf2'], 'f', { marcas: { sf1: 'o', sf2: 'f' }, nuevo: ['sf2'] }), texto: 'La fila que sigue es la de las 8:30 y no lleva asterisco: ese es el primer bus del domingo. En su fila, la columna «Pasaje» dice cuánto cuesta.',
          ecuacion: [cubre('fila 8:30'), ' + ', cubre('columna Pasaje'), ' → ', justo('S/ 30')] },
      ],
    },
    regla: {
      texto: 'Una tabla ordena sus datos en filas y columnas. Cada fila es un caso, como un taller o un bus. Cada columna es un tipo de dato, y su encabezado dice cuál es y en qué unidad. El dato que buscas está en el cruce; si lleva un asterisco, la nota al pie lo cambia o lo limita.',
      ecuacion: [cubre('fila'), ' + ', cubre('columna'), ' + ', prop('nota al pie'), ' → ', justo('dato')],
      voz: 'Un número suelto no dice nada: su casilla sí.',
      condicion: 'lees también el encabezado y la nota al pie; sin ellos, un número de la tabla no dice qué cuenta ni cuándo vale.',
      dibujo: fig(figDoc(BUSES), marcar(['sf2'], 'f', { marcas: { sf1: 'o', sf2: 'f' } })),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: la clave del gráfico (rehecha, etapa 17) ----------
  // Antes de comparar barras se lee su clave: qué mide cada una (título y unidad: una cantidad o una parte de un grupo)
  // y desde qué número sale el eje. Si no sale de cero, los largos exageran y se comparan los números escritos.
  // Cuentas: las razones de largos con el eje cortado y los porcentajes pasados a cantidades se escriben aquí a mano y
  // la prueba de la unidad las rehace desde los números de cada documento (CUENTAS, en textos-discontinuos.test.js).
  const I2 = {
    id: 'escala', preg: '¿Qué muestra el gráfico?', juzga: '¿esto es lo que muestra el gráfico? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que muestra el gráfico', vozAhora: 'Otro gráfico. Primero la clave; después, las barras.',
    pide: 'Piden leer el gráfico: antes de comparar barras hay que mirar qué mide cada una y desde qué número sale el eje.',
    reglaCorta: 'El título y la unidad dicen qué mide cada barra. Si el eje sale de cero, el largo es fiel al dato; si no, se comparan los números escritos.',
    datos: ['Título y unidad: dicen qué mide cada barra (kilos, personas o una parte de un grupo).', 'Eje: la línea con números desde la que salen las barras.', 'Porcentaje (%): cuántos de cada 100 del grupo que se nombra.'],
  };

  // El juego: el gráfico de la cooperativa, con el eje que sale de 0, de 60 o de 80.
  const quinua = min => D('Quinua vendida en 2025', ['mural', 'Mural de la cooperativa de Cabana', 'la cooperativa', 'los socios'], {
    o: ['Vendimos quinua en dos ferias. Las cifras van en toneladas (t).'],
    barras: { u: ' t', items: [['Puno', 82], ['Juliaca', 88]], max: 90, min, nota: 'Datos de un caso ficticio.' },
  });
  const seVe = min => (88 - min) / (82 - min);
  const JUEGO_2 = {
    consigna: 'La cooperativa pegó este gráfico. Lee qué cuenta cada barra; después, cambia desde dónde sale el eje y compara las barras.',
    mision: { texto: 'Haz que la barra de Juliaca mida cuatro veces el largo de la de Puno.', logrado: val => Math.abs(seVe(val.min) - 4) < 1e-9,
      bien: 'Con el eje desde 80 t, se ve cuatro veces más larga. Los números no cambiaron.' },
    voz: 'Mira el largo, y después el número escrito.',
    leyenda: [{ s: cubre('turquesa'), t: 'barras que salen de cero' }, { s: prop('naranja'), t: 'barras con el eje cortado' }, { s: 't', t: 'toneladas' }],
    controles: [{ id: 'min', etiqueta: 'El eje sale de', opciones: [0, 60, 80].map(v => ({ valor: v, texto: `${v} t` })), inicio: 0 }],
    dibujo: val => ({ datos: figDoc(quinua(val.min)), estado: marcar(['sb1', 'sb2'], val.min > 0 ? 'o' : 'i') }),
    lectura: val => ['Largo: ', (val.min > 0 ? prop : cubre)(`${f(seVe(val.min), seVe(val.min) % 1 ? 2 : 0)} veces`), ' el de Puno. Números: ', cubre('88 t y 82 t')],
    minimo: 3,
  };

  // La predicción: barras que miden una parte de cada sección, no una cantidad. El juego movió el eje; aquí la clave
  // es la unidad. Aprobados: 60 % de 20 son 12; 45 % de 40 son 18.
  const APROB = D('Aprobados en el simulacro', ['mural', 'Mural de 5.º de secundaria', 'la tutoría', 'los alumnos de 5.º'], {
    barras: { t: 'Aprobados de cada sección (%)', u: ' %', items: [['5.º A', 60], ['5.º B', 45]], max: 100, min: 0, nota: '5.º A tiene 20 alumnos; 5.º B tiene 40.' },
  });
  const P2 = Q(APROB, null, 'En 5.º A aprobó una parte mayor de la sección',
    'el título dice que las barras son porcentajes de cada sección: 60 de cada 100 en 5.º A y 45 de cada 100 en 5.º B.', [
      ['base', 'En 5.º A aprobaron más alumnos que en 5.º B', 'las barras son partes de cada sección, no alumnos: con la nota, en 5.º A aprobaron 12 y en 5.º B, 18.',
        { abre: 'Es cierto que la barra de 5.º A es la más larga' }],
      ['con', 'En 5.º B aprobó una parte mayor de la sección', 'la barra de 5.º B dice 45 %, menos que el 60 % de 5.º A.'],
      ['nada', 'No se pueden comparar: 5.º A y 5.º B tienen distinto tamaño', 'para comparar grupos de distinto tamaño sirve justamente el porcentaje: cuántos de cada 100.'],
    ]);

  const RES_2 = [
    [Q(D('Agua del reservorio', ['mural', 'Local de la junta de regantes', 'la junta de regantes', 'los regantes'], {
      o: ['El agua se mide en metros cúbicos (m³).'],
      barras: { t: 'Agua en el reservorio (m³)', items: [['Marzo', 950], ['Abril', 920]], max: 960, min: 900, nota: 'Datos de un caso ficticio.' },
    }), '¿Cuánta agua menos había en abril que en marzo?', '30 m³ menos',
    'el eje sale de 900, así que se comparan los números: marzo dice 950 m³ y abril, 920 m³.', [
      ['asp', 'Menos de la mitad', 'el eje sale de 900, y los números dicen 920 y 950, casi lo mismo.'],
      ['con', '50 m³ menos', '50 es lo que la barra de marzo se aleja de 900, el inicio del eje; entre los dos meses hay 30.'],
      ['inv', '30 m³ más', 'abril dice 920, que es menos que los 950 de marzo.'],
      ['ext', '30 m³ menos cada mes', 'el gráfico trae solo dos meses: no dice qué pasa cada mes.'],
    ]), 'D'],
    [Q(D('Familias con huerto', ['mural', 'Mural de la municipalidad de Capachica', 'la oficina agraria', 'las comunidades'], {
      barras: { t: 'Familias con huerto (% de cada comunidad)', u: ' %', items: [['Ccotos', 70], ['Llachón', 40]], max: 100, min: 0, nota: 'Ccotos tiene 30 familias; Llachón tiene 100. Datos de un caso ficticio.' },
    }), '¿En qué comunidad hay más familias con huerto?', 'En Llachón: 40 familias',
    'las barras son partes de cada comunidad. Con la nota, el 40 % de 100 familias son 40, y el 70 % de 30 son 21.', [
      ['base', 'En Ccotos: 70 familias', '70 es un porcentaje, no familias: el 70 % de las 30 familias de Ccotos son 21.'],
      ['con', 'En las dos hay las mismas', 'con la nota salen 40 familias en Llachón y 21 en Ccotos.'],
      ['nada', 'No se puede saber: son porcentajes', 'la nota da el tamaño de cada comunidad, y con él se pasa de la parte a la cantidad.'],
      ['abs', 'En Ccotos: casi todas las familias', 'la barra de Ccotos dice 70 %, y la pregunta pide cuántas familias, no qué parte.'],
    ]), 'B'],
    [Q(D('Venta de chompas', ['mural', 'Local de las tejedoras de Lampa', 'la asociación de tejedoras', 'las socias'], {
      barras: { t: 'Chompas vendidas por mes', items: [['Junio', 40], ['Julio', 80], ['Agosto', 60]], max: 80, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué se puede afirmar?', 'En julio se vendió el doble que en junio',
    'las barras cuentan chompas y el eje sale de cero: julio dice 80 y junio, 40.', [
      ['vec', 'En agosto se vendió el doble que en junio', 'agosto dice 60, que es una vez y media los 40 de junio; el doble es julio.'],
      ['inv', 'En junio se vendió el doble que en julio', 'es al revés: junio dice 40 y julio, 80.'],
      ['abs', 'Las ventas subieron todos los meses', 'de julio a agosto bajaron de 80 a 60.'],
      ['ext', 'En septiembre se venderán 40 chompas', 'el gráfico llega hasta agosto: de septiembre no dice nada.'],
    ]), 'A'],
    [Q(D('Lectura en vacaciones', ['mural', 'Mural de la biblioteca del colegio', 'la biblioteca', 'los alumnos'], {
      barras: { t: 'Leyeron un libro en vacaciones (% de cada grado)', u: ' %', items: [['4.º', 50], ['5.º', 25]], max: 100, min: 0, nota: 'Respondieron 40 alumnos de 4.º y 80 de 5.º.' },
    }), '¿Qué se puede afirmar con el gráfico y su nota?', 'En los dos grados leyó la misma cantidad de alumnos',
    'el 50 % de 40 alumnos son 20, y el 25 % de 80 alumnos también son 20.', [
      ['base', 'En 4.º leyeron el doble de alumnos que en 5.º', 'el doble es la parte, 50 % contra 25 %; en alumnos son 20 y 20.'],
      ['inv', 'En 5.º leyó una parte mayor del grado', 'la barra de 5.º dice 25 %, la mitad del 50 % de 4.º.'],
      ['abs', 'En 4.º todos leyeron un libro', 'la barra de 4.º dice 50 %: la mitad del grado.'],
      ['nada', 'No se puede saber cuántos alumnos leyeron', 'la nota dice cuántos respondieron en cada grado.'],
    ]), 'C'],
  ];
  const AHORA_2 = [
    Q(D('Reciclaje de botellas', ['mural', 'Mural del patio', 'el municipio escolar', 'los alumnos'], {
      barras: { t: 'Botellas juntadas (kg)', items: [['5.º A', 32], ['5.º B', 36]], max: 38, min: 30, nota: 'Datos de un caso ficticio.' },
    }), '¿Cuánto más juntó 5.º B?', '4 kg más que 5.º A',
    'el eje sale de 30, así que se comparan los números: 36 kg contra 32 kg.', [
      ['asp', 'El triple que 5.º A', 'el eje sale de 30 kg, y los números dicen 36 y 32.'],
      ['con', '6 kg más que 5.º A', '6 es lo que la barra de 5.º B se aleja de 30, el inicio del eje; contra 5.º A son 4.'],
      ['nada', 'No se sabe: el eje está cortado', 'los números están escritos al final de cada barra.'],
    ]),
    Q(D('Taller de quena', ['mural', 'Mural de la casa de la cultura', 'el profesor de música', 'las familias'], {
      barras: { t: 'Aprobaron el taller (% de cada turno)', u: ' %', items: [['Mañana', 90], ['Tarde', 60]], max: 100, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿En qué turno aprobaron más alumnos?', 'No se puede saber: falta el tamaño de cada turno',
    'las barras son partes de cada turno; sin saber cuántos alumnos tiene cada uno, no se pasa de la parte a la cantidad.', [
      ['base', 'En la mañana: 90 alumnos', '90 es un porcentaje, 90 de cada 100; el gráfico no dice cuántos alumnos son.'],
      ['abs', 'En la mañana: casi todos aprobaron', 'eso dice su porcentaje; un turno chico con 90 % puede tener menos aprobados que uno grande con 60 %.'],
      ['ext', 'En la tarde, que es el turno más grande', 'el gráfico no dice el tamaño de ningún turno.'],
    ]),
    Q(D('Visitantes del mirador', ['cartel', 'Mirador de Puno', 'la oficina de turismo', 'los visitantes'], {
      barras: { t: 'Visitantes por día (personas)', items: [['Viernes', 150], ['Sábado', 300], ['Domingo', 250]], max: 300, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿Qué día hubo el doble de visitantes que el viernes?', 'El sábado',
    'el eje sale de cero: el viernes dice 150 personas y el sábado, 300, justo el doble.', [
      ['vec', 'El domingo', 'el domingo dice 250, que no llega al doble de 150.'],
      ['abs', 'Ningún día llegó al doble', 'el sábado dice 300, el doble de los 150 del viernes.'],
      ['con', 'El sábado y el domingo por igual', 'el sábado dice 300 y el domingo, 250: no son iguales.'],
    ]),
    Q(D('Cosecha de habas', ['mural', 'Local de la comunidad', 'la directiva', 'los comuneros'], {
      barras: { t: 'Habas cosechadas (sacos de 50 kg)', items: [['Parcela 1', 8], ['Parcela 2', 12]], max: 12, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿Cuántos kilos de habas dio la parcela 2?', '600 kg',
    'el título dice que cada barra cuenta sacos de 50 kg: 12 sacos de 50 kg son 600 kg.', [
      ['nota', '12 kg', '12 es lo que dice la barra; el título avisa que son sacos, y cada saco trae 50 kg.'],
      ['vec', '400 kg', 'esos son los kilos de la parcela 1: 8 sacos de 50 kg.'],
      ['nada', 'El gráfico no da los kilos', 'el título dice cuántos kilos trae cada saco.'],
    ]),
    Q(D('Pasajeros de la lancha', ['cartel', 'Muelle de Capachica', 'la asociación de lancheros', 'los socios'], {
      barras: { t: 'Pasajeros por semana', items: [['Semana 1', 210], ['Semana 2', 240]], max: 250, min: 200, nota: 'Datos de un caso ficticio.' },
    }), null, 'En la semana 2 hubo 30 pasajeros más',
    'el eje sale de 200, así que se comparan los números: 240 contra 210.', [
      ['asp', 'En la semana 2 hubo el cuádruple de pasajeros', 'el eje sale de 200, y los números dicen 240 y 210.'],
      ['con', 'En la semana 2 hubo 40 pasajeros más', '40 es lo que la barra de la semana 2 se aleja de 200, el inicio del eje.'],
      ['inv', 'En la semana 1 hubo 30 pasajeros más', 'la semana 1 dice 210, menos que los 240 de la semana 2.'],
    ]),
    Q(D('Almuerzos del comedor', ['mural', 'Comedor del colegio', 'el comité del comedor', 'los alumnos'], {
      barras: { t: 'Plato que pidieron (% de 200 alumnos)', u: ' %', items: [['Trucha', 40], ['Pollo', 35], ['Quinua', 25]], max: 100, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿Cuántos alumnos pidieron pollo?', '70 alumnos',
    'la barra de pollo dice 35 %, y el título dice de quiénes: el 35 % de 200 alumnos son 70.', [
      ['base', '35 alumnos', '35 es el porcentaje: 35 de cada 100. Como son 200 alumnos, son 70.'],
      ['vec', '80 alumnos', 'esos son los de la barra de trucha: el 40 % de 200.'],
      ['nada', 'El gráfico no dice cuántos alumnos son', 'lo dice el título: los porcentajes son de 200 alumnos.'],
    ]),
  ];

  const L1_2 = [
    [Q(D('Visitas a la biblioteca', ['mural', 'Entrada de la biblioteca municipal', 'la biblioteca', 'los lectores'], {
      barras: { t: 'Visitas por mes (personas)', items: [['Abril', 240], ['Mayo', 300], ['Junio', 270]], max: 300, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'En mayo hubo más visitas que en junio.', 'la barra de mayo dice 300 personas y la de junio, 270; el eje sale de cero.', [
      ['vec', 'En junio hubo 300 visitas.', '300 es el número de la barra de mayo; la de junio dice 270.'],
    ]), 'c'],
    [Q(D('Lluvia de enero', ['mural', 'Estación del colegio', 'el club de Ciencias', 'los alumnos'], {
      barras: { t: 'Lluvia por semana, en milímetros (mm)', items: [['Semana 1', 20], ['Semana 2', 35], ['Semana 3', 30]], max: 40, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'En la semana 3 cayeron 30 mm de lluvia.', 'la barra de la semana 3 dice 30, y el título da la unidad: milímetros.', [
      ['vec', 'En la semana 3 cayeron 35 mm de lluvia.', '35 es el número de la barra de la semana 2; la de la semana 3 dice 30.'],
    ]), 'vec'],
    [Q(D('Peso de las truchas', ['mural', 'Criadero de Chucuito', 'la asociación de criadores', 'los socios'], {
      barras: { t: 'Peso de una trucha, en gramos (g)', items: [['Poza 1', 410], ['Poza 2', 430]], max: 440, min: 400, nota: 'Datos de un caso ficticio.' },
    }), null, 'Las truchas de la poza 2 pesan 20 g más.', 'el eje sale de 400, así que se comparan los números: 430 g contra 410 g.', [
      ['asp', 'Las truchas de la poza 2 pesan el triple.', 'el eje sale de 400 g, y los números dicen 430 g y 410 g: solo 20 g de diferencia.'],
    ]), 'asp'],
    [Q(D('Alumnos con bicicleta', ['mural', 'Mural del patio', 'el municipio escolar', 'los alumnos'], {
      barras: { t: 'Van al colegio en bicicleta (% de cada grado)', u: ' %', items: [['3.º', 10], ['4.º', 25], ['5.º', 20]], max: 100, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'En 4.º, uno de cada cuatro alumnos va en bicicleta.', 'la barra de 4.º dice 25 %: 25 de cada 100, que es uno de cada cuatro.', [
      ['base', 'En 4.º van 25 alumnos en bicicleta.', '25 % no son 25 alumnos: es una parte del grado, 25 de cada 100.'],
    ]), 'c'],
    [Q(D('Leche acopiada', ['mural', 'Planta quesera de Ayaviri', 'la asociación de ganaderos', 'los socios'], {
      barras: { t: 'Leche acopiada por día (litros)', items: [['Lunes', 900], ['Martes', 950]], max: 1000, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'El martes se acopió más leche que el lunes.', 'la barra del martes dice 950 litros y la del lunes, 900.', [
      ['con', 'El lunes se acopió más leche que el martes.', 'la barra del lunes dice 900 litros, menos que los 950 del martes.'],
    ]), 'con'],
  ];
  const L2_2 = [
    Q(D('Papa vendida', ['mural', 'Local de la cooperativa de Capachica', 'la cooperativa', 'los socios'], {
      barras: { t: 'Papa vendida por feria (sacos)', items: [['Sábado', 52], ['Domingo', 56]], max: 58, min: 50, nota: 'Datos de un caso ficticio.' },
    }), '¿Cuánto más se vendió el domingo que el sábado?', '4 sacos más',
    'el eje sale de 50, así que se comparan los números: 56 sacos contra 52.', [
      ['asp', 'El triple de sacos', 'el eje sale de 50, y los números dicen 56 y 52.'],
      ['con', '6 sacos más', '6 es lo que la barra del domingo se aleja de 50, el inicio del eje; contra el sábado son 4.'],
    ]),
    Q(D('Cuotas del club', ['mural', 'Mural del club deportivo', 'la tesorería', 'los socios'], {
      barras: { t: 'Pagaron su cuota (% de cada grupo)', u: ' %', items: [['Vóley', 80], ['Fútbol', 50]], max: 100, min: 0, nota: 'Vóley tiene 10 socios; fútbol tiene 40.' },
    }), '¿En qué grupo pagaron más personas?', 'En fútbol: 20 personas',
    'las barras son partes de cada grupo. Con la nota, el 50 % de 40 socios son 20, y el 80 % de 10 son 8.', [
      ['base', 'En vóley: 80 personas', '80 es un porcentaje, no personas: el 80 % de los 10 socios de vóley son 8.'],
      ['inv', 'En vóley: 8 personas', '8 personas pagaron en vóley, sí; en fútbol pagaron 20: son más.'],
    ]),
    Q(D('Asistencia al taller', ['mural', 'Mural de la casa de la cultura', 'la casa de la cultura', 'los vecinos'], {
      barras: { t: 'Asistentes por día (personas)', items: [['Lunes', 18], ['Miércoles', 24], ['Viernes', 12]], max: 30, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿Qué día fue el triple de gente que el viernes?', 'Ningún día llegó al triple',
    'el viernes dice 12 personas, y el triple serían 36; las otras barras dicen 18 y 24.', [
      ['vec', 'El miércoles', 'el miércoles dice 24, que es el doble de los 12 del viernes, no el triple.',
        { trampa: 'elige la barra más larga; pero esa no llega al triple del viernes.' }],
      ['con', 'El lunes', 'el lunes dice 18, que es una vez y media los 12 del viernes.'],
    ]),
    Q(D('Temperatura al mediodía', ['mural', 'Estación del colegio', 'el club de Ciencias', 'los alumnos'], {
      barras: { t: 'Temperatura al mediodía, en grados Celsius (°C)', items: [['Ayer', 16], ['Hoy', 18]], max: 20, min: 14, nota: 'Datos de un caso ficticio.' },
    }), null, 'Hoy hizo 2 °C más que ayer',
    'el eje sale de 14, así que se comparan los números: 18 °C contra 16 °C.', [
      ['asp', 'Hoy hizo el doble de calor que ayer', 'el eje sale de 14 °C, y los números dicen 18 y 16.'],
      ['con', 'Hoy hizo 4 °C más que ayer', '4 es lo que la barra de hoy se aleja de 14, el inicio del eje; contra ayer son 2.'],
    ]),
    Q(D('Refrescos del quiosco', ['mural', 'Quiosco del colegio', 'la cooperativa escolar', 'los alumnos'], {
      barras: { t: 'Refresco preferido (% de los que respondieron)', u: ' %', items: [['Chicha', 45], ['Maracuyá', 35], ['Cebada', 20]], max: 100, min: 0, nota: 'Respondieron 60 alumnos de 5.º.' },
    }), '¿Cuántos alumnos prefieren la chicha?', '27 alumnos',
    'la barra de chicha dice 45 %, y la nota dice de cuántos: el 45 % de 60 alumnos son 27.', [
      ['base', '45 alumnos', '45 es el porcentaje: 45 de cada 100. Como respondieron 60, son 27.'],
      ['vec', '21 alumnos', 'esos son los de la barra de maracuyá: el 35 % de 60.'],
    ]),
  ];
  const L3_2 = [
    Q(D('Matrícula del colegio', ['mural', 'Mural de la dirección', 'la dirección', 'las familias'], {
      barras: { t: 'Alumnos matriculados', items: [['2023', 480], ['2024', 500], ['2025', 540]], max: 560, min: 460, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué se puede afirmar?', 'De 2023 a 2025, la matrícula subió en 60 alumnos',
    'el eje sale de 460, así que se comparan los números: 540 contra 480.', [
      ['asp', 'En 2025 hubo el cuádruple de alumnos que en 2023', 'el eje sale de 460, y los números dicen 540 y 480.'],
      ['con', 'La matrícula bajó de 2024 a 2025', 'la barra de 2024 dice 500 y la de 2025, 540: subió.'],
      ['abs', 'La matrícula sube todos los años en 20 alumnos', 'de 2023 a 2024 subió 20; de 2024 a 2025 subió 40.'],
      ['nada', 'No se puede comparar: el eje no sale de cero', 'los números están escritos al final de cada barra, y con ellos se compara.'],
    ]),
    Q(D('Ingresantes de la academia', ['mural', 'Mural de la academia', 'la academia', 'los postulantes'], {
      barras: { t: 'Ingresaron (% de los postulantes de cada sede)', u: ' %', items: [['Puno', 30], ['Juliaca', 20]], max: 100, min: 0, nota: 'Postularon 50 alumnos de la sede Puno y 200 de la sede Juliaca. Datos de un caso ficticio.' },
    }), '¿Qué se puede afirmar con el gráfico y su nota?', 'En Juliaca ingresaron más alumnos, aunque una parte menor',
    'con la nota, el 20 % de 200 son 40 ingresantes en Juliaca, y el 30 % de 50 son 15 en Puno.', [
      ['base', 'En Puno ingresaron más alumnos que en Juliaca', 'la barra de Puno es más larga porque mide la parte: en alumnos son 15 contra 40.'],
      ['inv', 'En Juliaca ingresó una parte mayor de sus postulantes', 'la barra de Juliaca dice 20 %, menos que el 30 % de Puno.'],
      ['abs', 'En Puno ingresaron todos los que postularon', 'la barra de Puno dice 30 %: 30 de cada 100 postulantes.'],
      ['nada', 'Nada: dos porcentajes no se pueden comparar', 'se comparan como partes, y con la nota también como cantidades.'],
    ]),
    Q(D('Producción de queso', ['mural', 'Planta quesera de Ayaviri', 'la asociación de ganaderos', 'los socios'], {
      barras: { t: 'Queso producido por mes (kg)', items: [['Marzo', 300], ['Abril', 450], ['Mayo', 600]], max: 600, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué se puede afirmar?', 'En mayo se produjo el doble de queso que en marzo',
    'las barras cuentan kilos y el eje sale de cero: mayo dice 600 y marzo, 300.', [
      ['vec', 'En abril se produjo el doble de queso que en marzo', 'abril dice 450, que es una vez y media los 300 de marzo.'],
      ['inv', 'En marzo se produjo el doble de queso que en mayo', 'es al revés: marzo dice 300 y mayo, 600.'],
      ['abs', 'Ningún mes pasó de 500 kg de queso', 'la barra de mayo dice 600 kg.'],
      ['nada', 'No se puede saber: falta el total del año', 'para comparar dos meses bastan sus dos barras.'],
    ]),
    Q(D('Uso del celular', ['mural', 'Mural de 5.º de secundaria', 'la tutoría', 'los alumnos de 5.º'], {
      barras: { t: 'Para qué usan más el celular (% de 5.º)', u: ' %', items: [['Estudiar', 30], ['Jugar', 25], ['Redes', 45]], max: 100, min: 0, nota: 'Respondieron los 80 alumnos de 5.º; cada uno eligió una sola opción.' },
    }), '¿Cuántos alumnos más eligieron «redes» que «estudiar»?', '12 alumnos más',
    'con la nota, el 45 % de 80 son 36 alumnos y el 30 % de 80 son 24: la diferencia es 12.', [
      ['base', '15 alumnos más', '15 es la diferencia entre los porcentajes, 45 y 30; en alumnos son 36 y 24.'],
      ['vec', '16 alumnos más', 'eso sale de comparar «redes» con «jugar»: 36 alumnos contra 20.'],
      ['abs', 'Ninguno: «estudiar» tuvo más', 'la barra de «estudiar» dice 30 %, menos que el 45 % de «redes».'],
      ['nada', 'El gráfico no lo dice', 'la nota dice que respondieron los 80 alumnos de 5.º, y con eso se calcula.'],
    ]),
    Q(D('Precio del balón de gas', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], {
      barras: { t: 'Precio del balón de gas, en soles (S/)', items: [['Enero', 48], ['Julio', 52]], max: 54, min: 46, nota: 'Datos de un caso ficticio.' },
    }), 'Un vecino dice: «El gas cuesta ahora el triple». ¿Qué responde el gráfico?', 'Que subió S/ 4: de S/ 48 a S/ 52',
    'el eje sale de 46, así que se comparan los números: S/ 52 en julio contra S/ 48 en enero.', [
      ['asp', 'Que tiene razón: la barra de julio mide el triple', 'el eje sale de S/ 46, y los números dicen 52 y 48.'],
      ['con', 'Que subió S/ 6, lo que mide la barra', '6 es lo que la barra de julio se aleja de 46, el inicio del eje; contra enero son 4.'],
      ['inv', 'Que bajó S/ 4 de enero a julio', 'enero dice 48 y julio, 52: subió.'],
      ['nada', 'Que no se sabe: el eje está cortado', 'los números están escritos al final de cada barra.'],
    ]),
  ];

  // «En el mundo» de la idea 2. Verificado (10 dic, búsqueda web: Library of Congress, historyofinformation.com,
  // Friendly y Wainer, y la entrada de Playfair en Wikipedia): The Commercial and Political Atlas (Londres, 1786) trae
  // 44 gráficos, todos de series de tiempo menos uno: «Exports and Imports of Scotland to and from different parts for
  // one Year from Christmas 1780 to Christmas 1781», con 17 lugares y dos barras por lugar (lo exportado y lo
  // importado). Playfair lo dibujó así porque de Escocia solo tenía los datos de un año.
  const MUNDO_2 = {
    hecho: 'El primer gráfico de barras, de 1786',
    parrafos: [
      'En 1786, el escocés William Playfair publicó en Londres un atlas sin mapas: traía más de cuarenta gráficos sobre el comercio de Inglaterra. Casi todos eran líneas que subían y bajaban con el paso de los años.',
      'De Escocia solo consiguió los datos de un año, y con un solo año no hay línea que trazar. Entonces dibujó diecisiete lugares, uno debajo del otro, y para cada lugar dos barras: una con lo que Escocia le vendió y otra con lo que le compró. Es el gráfico de barras más antiguo que se conoce.',
    ],
    figura: {
      // Esquema de prueba (no es la lámina original ni sus cifras): cómo se arma un gráfico con dos barras por lugar.
      svg: `<svg viewBox="0 0 320 196" width="320" height="196" xmlns="http://www.w3.org/2000/svg" data-prueba="1" font-family="inherit">
  <text x="160" y="18" font-size="14" font-weight="700" fill="currentColor" text-anchor="middle">Esquema, no es el gráfico original</text>
  <g font-size="14" fill="currentColor">
    <text x="12" y="56">Lugar 1</text><text x="12" y="104">Lugar 2</text><text x="12" y="152">Lugar 3</text>
  </g>
  <g fill="currentColor" fill-opacity="0.55">
    <rect x="80" y="38" width="170" height="14" rx="3"/><rect x="80" y="86" width="90" height="14" rx="3"/><rect x="80" y="134" width="130" height="14" rx="3"/>
  </g>
  <g fill="none" stroke="currentColor" stroke-width="2">
    <rect x="80" y="55" width="110" height="14" rx="3"/><rect x="80" y="103" width="150" height="14" rx="3"/><rect x="80" y="151" width="60" height="14" rx="3"/>
  </g>
  <rect x="40" y="178" width="22" height="12" rx="3" fill="currentColor" fill-opacity="0.55"/><text x="68" y="189" font-size="13" fill="currentColor">lo vendido</text>
  <rect x="170" y="178" width="22" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><text x="198" y="189" font-size="13" fill="currentColor">lo comprado</text>
</svg>`,
      alt: 'Esquema de un gráfico como el de Playfair: tres lugares, uno debajo del otro, y en cada lugar una barra rellena para lo vendido y una barra hueca para lo comprado.',
    },
    pregunta: {
      texto: 'En ese gráfico, cada lugar tiene dos barras. ¿Qué hay que leer antes de comparar la barra de un lugar con la de otro?',
      opciones: [
        { id: 'c', texto: 'Qué mide cada barra: lo vendido o lo comprado', correcta: true },
        { id: 'e1', texto: 'Cuál de todas las barras es la más larga', error: 'RV68', siFuera: 'Es cierto que así se ve el gráfico, pero una barra de ventas y una de compras miden cosas distintas: sus largos no se comparan sin saber antes qué mide cada una.' },
        { id: 'e2', texto: 'En qué orden están escritos los diecisiete lugares', error: 'RV45', siFuera: 'Bien que fuiste a buscar el dato al documento, pero el orden de los lugares no dice qué mide cada barra. Sin saber si una barra es lo vendido o lo comprado, comparar largos no dice nada.' },
      ],
      porque: 'Dos barras se comparan solo si miden lo mismo. La clave del gráfico dice cuál es la de lo vendido y cuál la de lo comprado.',
    },
    fuente: 'W. Playfair, The Commercial and Political Atlas (Londres, 1786), lámina «Exports and Imports of Scotland».',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['A', 'C', 'B', 'A', 'B'], ['B', 'C', 'D', 'E', 'A'], 10, RES_2, AHORA_2);
  const escala = {
    id: 'escala',
    titulo: 'La clave del gráfico',
    pregunta: '¿Qué hay que leer en un gráfico antes de comparar sus barras?',
    temas: ['Gráficos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El gráfico de la cooperativa', texto: 'La cooperativa de Cabana pegó este gráfico en su mural, para contar a los socios cuánta quinua vendió en dos ferias. Cada barra es una feria, y su largo quiere mostrar cuánto se vendió.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ min: 0 }) },
        { titulo: 'La clave para leerlo', texto: 'Un gráfico de barras trae una clave: el título dice qué se cuenta, la unidad dice en qué se mide, y el eje, la línea con números que va debajo, dice desde qué número salen las barras.' },
        { titulo: 'Qué mirar al jugar', texto: 'Primero lee el título y la unidad: qué cuenta cada barra. Después, con el control, cambia el número desde el que sale el eje. Mira qué pasa con el largo de las barras y qué pasa con los números escritos al final de cada una.' },
      ],
    },
    actividad: 'Cambiar el número desde el que sale el eje de un gráfico y comparar sus barras.',
    aprendizaje: 'Antes de comparar barras leo qué mide cada una y desde dónde sale el eje; si no sale de cero, comparo los números.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, 'La tutoría pegó este gráfico en el mural de 5.º. Mira su título, sus barras y su nota. ¿Qué muestra?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { cb1: 'f' }, fondo: true }, 'Coincide: las barras miden la parte de cada sección, no la cantidad de alumnos.'),
    mira: {
      haz: ['Compara las dos barras', 'Usa la nota con 5.º A', 'Usa la nota con 5.º B'],
      datos: figDoc(APROB),
      voz: 'El signo % cambia lo que mide la barra.',
      pasos: [
        { estado: {}, texto: 'El título dice «Aprobados de cada sección (%)». El signo % avisa que cada barra no cuenta alumnos: dice cuántos aprobaron de cada 100 de su sección.',
          ecuacion: [cubre('%'), ': de cada 100 de su sección'] },
        { estado: marcar(['sb1'], 'f', { nuevo: ['sb1'] }), texto: 'La barra de 5.º A dice 60 % y la de 5.º B, 45 %. Como el eje sale de cero, el largo es fiel: en 5.º A aprobó una parte mayor.',
          ecuacion: [justo('60 %'), ' es más que ', cubre('45 %')] },
        { estado: marcar(['sb1'], 'i', { nuevo: ['sb1'] }), texto: 'La nota al pie da el tamaño de cada sección, y con ella se pasa de la parte a la cantidad. En 5.º A, el 60 % de sus 20 alumnos son 12 aprobados.',
          ecuacion: [{ frac: ['60', '100'] }, ' × 20 = 12 alumnos'] },
        { estado: marcar(['sb2'], 'i', { nuevo: ['sb2'] }), texto: 'En 5.º B, el 45 % de sus 40 alumnos son 18 aprobados: más alumnos que en 5.º A, aunque su barra es más corta. La barra mide la parte, no la cantidad.',
          ecuacion: [{ frac: ['45', '100'] }, ' × 40 = 18 alumnos'] },
      ],
    },
    regla: {
      texto: 'Antes de comparar barras, lee la clave del gráfico. El título y la unidad dicen qué mide cada barra: una cantidad, como kilos, o una parte de un grupo, como un porcentaje. El eje dice desde qué número salen: si no es cero, los largos exageran, y se comparan los números escritos.',
      ecuacion: [cubre('título y unidad'), ' + ', cubre('eje'), ' → ', justo('qué dice cada barra')],
      voz: 'Primero la clave; las barras, después.',
      condicion: 'el gráfico trae su clave completa; si falta la unidad o no se ve desde qué número sale el eje, las barras solas no dicen cuánto.',
      dibujo: fig(figDoc(APROB), marcar(['sb1'], 'f')),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: texto y gráfico se completan (rehecha, etapa 17) ----------
  // En un texto mixto, el párrafo cuenta hechos y la tabla o el gráfico da las cifras. Cada dato se busca en la parte
  // que lo trae; si la pregunta dice «según el gráfico», solo vale lo que el gráfico muestra.
  // Aquí ninguna trampa pone una causa entre dos hechos: eso se estrena en la Predice de la idea 4.
  const I3 = {
    id: 'texto-y-grafico', preg: 'Según el documento, ¿qué se puede afirmar?', juzga: '¿esta lectura es correcta? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que sostiene el documento', vozAhora: 'Otro texto mixto. ¿Qué parte trae ese dato?',
    pide: 'Piden un dato de un texto mixto: hay que ver qué parte lo trae, el párrafo o la figura, y si la pregunta limita la respuesta a una sola.',
    reglaCorta: 'El párrafo cuenta hechos y la tabla o el gráfico da las cifras. La respuesta sale de la parte que trae el dato; «según el gráfico» pide solo el gráfico.',
    datos: ['Texto mixto: un párrafo y una tabla o un gráfico que se leen juntos.', '«Según el gráfico» o «según la tabla»: vale solo lo que esa figura muestra.', '«Según el párrafo»: vale solo lo que dicen sus oraciones.'],
  };

  // El juego: el boletín de la biblioteca, con cuatro afirmaciones que se prueban contra sus dos partes.
  const BOLETIN = D('Boletín de la biblioteca', ['mural', 'Mural del colegio', 'la biblioteca del colegio', 'los alumnos'], {
    o: ['En junio, la biblioteca abrió también por las tardes.', 'Los alumnos de 5.º fueron los que más libros pidieron.'],
    barras: { t: 'Préstamos por mes (libros)', items: [['Mayo', 120], ['Junio', 180]], max: 200, min: 0, nota: 'Datos de un caso ficticio.' },
  });
  const AFI3 = {
    A: 'En junio se prestaron 180 libros.',
    B: 'En junio, la biblioteca abrió por las tardes.',
    C: 'En junio hubo más horario y más préstamos que en mayo.',
    D: 'En mayo, los alumnos de 5.º pidieron 60 libros.',
  };
  // [marcas, color de la afirmación, lectura]
  const EST3 = {
    A: [{ sb2: 'i' }, 'i', [cubre('Solo el gráfico'), ': la barra de junio da la cifra.']],
    B: [{ s1: 'i' }, 'i', [cubre('Solo el párrafo'), ': lo dice la oración 1.']],
    C: [{ s1: 'f', sb1: 'f', sb2: 'f' }, 'f', [justo('Las dos partes'), ': el horario, el párrafo; los préstamos, el gráfico.']],
    D: [{}, 'o', [prop('Ninguna parte'), ': nadie da la cifra de 5.º.']],
  };
  const JUEGO_3 = {
    consigna: 'La biblioteca pegó este boletín en el mural. Elige una afirmación y mira qué parte del boletín la sostiene.',
    mision: { texto: 'Busca la afirmación que necesita las dos partes del boletín a la vez.', logrado: val => val.a === 'C',
      bien: 'La C: el horario está en el párrafo y los préstamos, en el gráfico.' },
    voz: '¿Lo dice el párrafo, el gráfico o ninguno?',
    leyenda: [{ s: cubre('turquesa'), t: 'la parte que sostiene la afirmación' }, { s: justo('violeta'), t: 'las dos partes juntas' }, { s: prop('naranja'), t: 'lo que ninguna parte dice' }],
    controles: [{ id: 'a', etiqueta: 'Afirmación', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'A' }],
    dibujo: val => {
      const [marcas, cf] = EST3[val.a];
      return { datos: figDoc(BOLETIN, 's', { etiqueta: `Afirmación ${val.a}`, t: AFI3[val.a] }), estado: { marcas: Object.assign({ frase: cf }, marcas), fondo: true } };
    },
    lectura: val => EST3[val.a][2],
    minimo: 3,
  };

  // La predicción: la pregunta limita la respuesta al gráfico, y una opción es verdad, pero del párrafo. El juego
  // nunca limitó la pregunta a una parte.
  const FOLLETO = D('Feria del libro', ['folleto', 'Folleto de la municipalidad de Puno', 'la municipalidad', 'los vecinos'], {
    o: ['La feria del libro duró tres días y fue en la plaza de Armas.', 'El domingo hubo cuentacuentos para niños.'],
    barras: { t: 'Visitantes por día (personas)', items: [['Viernes', 400], ['Sábado', 650], ['Domingo', 900]], max: 900, min: 0, nota: 'Datos de un caso ficticio.' },
  });
  const P3 = Q(FOLLETO, null, 'Cada día fue más gente que el anterior',
    'las tres barras suben: 400, 650 y 900 personas. Eso lo muestra el gráfico solo, sin ayuda del párrafo.', [
      ['tit', 'El domingo hubo cuentacuentos para niños', 'lo dice la oración 2 del párrafo, y la pregunta pide el gráfico, que solo cuenta visitantes.'],
      ['con', 'El viernes fue el día con más visitantes', 'la barra del viernes dice 400 personas, la más corta de las tres.'],
      ['ext', 'En la feria se vendieron muchos libros', 'ni el gráfico ni el párrafo cuentan libros vendidos: el gráfico cuenta personas.'],
    ]);

  const RES_3 = [
    [Q(D('Reporte del comedor', ['mural', 'Comedor del colegio', 'el comité del comedor', 'las familias'], {
      o: ['En agosto, el comedor sirvió almuerzos de lunes a viernes.', 'Los miércoles hubo trucha del criadero de Chucuito.'],
      barras: { t: 'Almuerzos servidos por semana', items: [['Semana 1', 420], ['Semana 2', 450], ['Semana 3', 390]], max: 450, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué se puede afirmar?', 'En la semana 2 se sirvieron más almuerzos',
    'la barra de la semana 2 dice 450, el número más alto de las tres.', [
      ['tit', 'Los miércoles se sirvió trucha de Chucuito', 'lo dice la oración 2 del párrafo; el gráfico solo cuenta almuerzos por semana.'],
      ['con', 'En la semana 3 se sirvieron más almuerzos', 'la barra de la semana 3 dice 390, el número más bajo.'],
      ['abs', 'Todas las semanas se sirvió la misma cantidad', 'las tres barras dicen números distintos: 420, 450 y 390.'],
      ['ext', 'En la semana 4 se sirvieron 400 almuerzos', 'el gráfico llega hasta la semana 3.'],
    ]), 'E'],
    [Q(D('Biblioteca viajera', ['mural', 'Mural de la municipalidad de Ácora', 'la biblioteca municipal', 'las comunidades'], {
      o: ['La biblioteca viajera visita tres comunidades cada semana.', 'Lleva cuentos, novelas y libros de consulta.'],
      tabla: { cols: ['Comunidad', 'Día'], filas: [['Thunco', 'lunes'], ['Caritamaya', 'martes'], ['Socca', 'jueves']] },
    }), '¿Qué dato se sabe solo por el párrafo?', 'Qué clase de libros lleva',
    'la oración 2 dice que lleva cuentos, novelas y libros de consulta; la tabla solo trae comunidades y días.', [
      ['tit', 'Qué día va a Socca', 'ese dato está en la tabla: la fila «Socca» dice jueves.'],
      ['ext', 'Cuántos libros lleva en total', 'ninguna de las dos partes da esa cifra.'],
      ['abs', 'Ninguno: la tabla repite todo el párrafo', 'la tabla no dice qué libros lleva; eso solo está en la oración 2.'],
      ['con', 'Que visita cinco comunidades', 'el párrafo dice tres, y la tabla trae tres filas.'],
    ]), 'D'],
    [Q(D('Campeonato de ajedrez', ['mural', 'Mural del patio', 'el club de ajedrez', 'los alumnos'], {
      o: ['El campeonato se jugó en el coliseo del colegio.', 'Cada partida ganada vale un punto.'],
      tabla: { cols: ['Aula', 'Ganadas', 'Perdidas'], filas: [['5.º A', '5', '1'], ['5.º B', '3', '3'], ['5.º C', '4', '2']] },
    }), 'Con la tabla y el párrafo, ¿cuántos puntos hizo 5.º C?', '4 puntos',
    'la tabla dice que 5.º C ganó 4 partidas, y el párrafo, que cada ganada vale un punto.', [
      ['col', '2 puntos', '2 está en la columna «Perdidas» de esa fila; las ganadas son 4.'],
      ['vec', '3 puntos', '3 son las ganadas de 5.º B, la fila de arriba.'],
      ['ext', '6 puntos', 'eso suma ganadas y perdidas; el párrafo solo da puntos por las ganadas.'],
      ['nada', 'No se sabe: la tabla no trae puntos', 'el párrafo dice cuánto vale cada partida ganada, y la tabla, cuántas ganó.'],
    ]), 'C'],
    [Q(D('Reciclaje en el barrio', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], {
      o: ['Desde enero, el camión recoge el plástico aparte.', 'El plástico se lleva a una planta de Juliaca.'],
      barras: { t: 'Plástico recogido por mes (kg)', items: [['Enero', 200], ['Febrero', 260], ['Marzo', 310]], max: 310, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿Para qué sirve el gráfico en este documento?', 'Para mostrar cuánto plástico se recogió cada mes',
    'el párrafo cuenta qué se hace con el plástico; las cifras de cada mes solo están en las barras.', [
      ['asp', 'Para adornar el aviso y hacerlo más vistoso', 'un gráfico se lee por los datos que trae: aquí, los kilos de cada mes.'],
      ['tit', 'Para decir a dónde se lleva el plástico', 'eso lo dice la oración 2 del párrafo, no el gráfico.'],
      ['ext', 'Para mostrar cuánto se pagó por el plástico', 'las barras cuentan kilos, no soles.'],
      ['abs', 'Para repetir todo lo que dice el párrafo', 'el párrafo no trae ninguna cifra: las barras agregan los kilos.'],
    ]), 'A'],
  ];
  const AHORA_3 = [
    Q(D('Día del logro', ['mural', 'Mural de la dirección', 'la dirección', 'las familias'], {
      o: ['El Día del logro fue el viernes 28, en el patio.', 'Cada aula presentó un proyecto.'],
      tabla: { cols: ['Aula', 'Proyecto'], filas: [['3.º A', 'Maqueta'], ['4.º B', 'Teatro'], ['5.º A', 'Robot']] },
    }), 'Según el párrafo, ¿qué se puede afirmar?', 'Todas las aulas presentaron un proyecto',
    'lo dice la oración 2 del párrafo: cada aula presentó un proyecto.', [
      ['tit', 'El aula de 5.º A presentó un robot', 'ese dato está en la tabla, y la pregunta pide el párrafo.'],
      ['con', 'El Día del logro fue en el coliseo', 'la oración 1 dice que fue en el patio.'],
      ['ext', 'Todas las aulas presentaron una maqueta', 'el párrafo dice que cada aula presentó un proyecto, no que fuera una maqueta.'],
    ]),
    Q(D('Venta de truchas', ['cartel', 'Criadero de Chucuito', 'la asociación de criadores', 'los compradores'], {
      o: ['El criadero vende truchas frescas los fines de semana.'],
      barras: { t: 'Truchas vendidas (kg)', items: [['Sábado', 85], ['Domingo', 110]], max: 120, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué se puede afirmar?', 'El domingo se vendieron más kilos que el sábado',
    'la barra del domingo dice 110 kg y la del sábado, 85 kg.', [
      ['tit', 'El criadero vende los fines de semana', 'lo dice el párrafo, y la pregunta pide el gráfico.'],
      ['con', 'El sábado se vendieron más kilos que el domingo', 'la barra del sábado dice 85 kg, menos que los 110 kg del domingo.'],
      ['ext', 'El criadero vende más en el verano', 'el gráfico solo trae un sábado y un domingo.'],
    ]),
    Q(D('Taller de teatro', ['mural', 'Mural del auditorio', 'el profesor de teatro', 'los alumnos'], {
      o: ['El taller ensaya en el auditorio, martes y jueves.', 'La obra se estrena el 15 de diciembre.'],
      tabla: { cols: ['Mes', 'Ensayos'], filas: [['Octubre', '8'], ['Noviembre', '9'], ['Diciembre', '4']] },
    }), '¿Qué dato trae la tabla que el párrafo no da?', 'Cuántas veces ensayan en cada mes',
    'el párrafo dice dónde y qué días se ensaya; cuántos ensayos hay por mes solo está en la tabla.', [
      ['tit', 'Qué días de la semana se ensaya', 'eso lo dice la oración 1 del párrafo: martes y jueves.'],
      ['ext', 'Cuántos actores tiene la obra de teatro', 'ninguna de las dos partes lo dice.'],
      ['con', 'Que la obra se estrena en noviembre', 'el párrafo dice que se estrena el 15 de diciembre.'],
    ]),
    Q(D('Kermés del colegio', ['mural', 'Mural de la dirección', 'el comité de padres', 'las familias'], {
      o: ['La kermés juntó fondos para pintar las aulas.', 'Cada plato costó S/ 8.'],
      tabla: { cols: ['Plato', 'Vendidos'], filas: [['Anticucho', '50'], ['Picarones', '70'], ['Chicharrón', '40']] },
    }), '¿Cuánto dinero dejaron los picarones?', 'S/ 560',
    'la tabla dice que se vendieron 70 platos de picarones, y el párrafo, que cada plato costó S/ 8.', [
      ['tit', 'S/ 8', 'eso cuesta un solo plato, según el párrafo; la tabla dice que se vendieron 70.'],
      ['vec', 'S/ 400', 'eso dejaron los anticuchos: 50 platos a S/ 8.'],
      ['nada', 'No se sabe: la tabla no trae precios', 'el precio de cada plato está en el párrafo.'],
    ]),
    Q(D('Museo del colegio', ['mural', 'Entrada del museo escolar', 'los alumnos de 5.º', 'los visitantes'], {
      o: ['El museo escolar abre los sábados.', 'Los guías son alumnos de 5.º.'],
      barras: { t: 'Visitantes por sábado', items: [['Sábado 1', 25], ['Sábado 2', 40], ['Sábado 3', 35]], max: 40, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué sábado fue más gente?', 'El sábado 2',
    'la barra «Sábado 2» dice 40 visitantes, el número más alto.', [
      ['vec', 'El tercer sábado', 'la barra «Sábado 3» dice 35, menos que los 40 del sábado 2.'],
      ['abs', 'Todos por igual: el museo abre los sábados', 'que abra los sábados lo dice el párrafo; las barras dan 25, 40 y 35.'],
      ['nada', 'El gráfico no lo dice', 'cada barra lleva escrito su número de visitantes.'],
    ]),
    Q(D('Limpieza de la orilla', ['mural', 'Mural del colegio de Chucuito', 'los alumnos de 4.º', 'los vecinos'], {
      o: ['Limpiamos la orilla del lago en Chucuito.', 'Separamos lo que encontramos en tres grupos.'],
      tabla: { cols: ['Grupo', 'Kilos'], filas: [['Plástico', '34'], ['Vidrio', '12'], ['Otros', '9']] },
    }), 'Con el párrafo y la tabla, ¿qué se puede afirmar?', 'En Chucuito se recogieron 34 kilos de plástico',
    'el lugar lo da el párrafo y la cifra, la tabla: la fila «Plástico» dice 34 kilos.', [
      ['vec', 'En Chucuito se recogieron 34 kilos de vidrio', '34 es la fila «Plástico»; la fila «Vidrio» dice 12.'],
      ['abs', 'En todo el lago hay 34 kilos de plástico', 'se limpió solo la orilla de Chucuito, y la tabla cuenta lo recogido ahí.'],
      ['nada', 'No se sabe dónde fue la limpieza', 'lo dice la oración 1 del párrafo: en la orilla del lago, en Chucuito.'],
    ]),
  ];

  const L1_3 = [
    [Q(D('Campaña de arborización', ['mural', 'Mural de la municipalidad de Juli', 'la municipalidad', 'los vecinos'], {
      o: ['En marzo plantamos árboles en tres barrios.', 'Cada familia cuidará el árbol de su vereda.'],
      tabla: { cols: ['Barrio', 'Árboles'], filas: [['Centro', '40'], ['San Juan', '65'], ['Bellavista', '55']] },
    }), null, 'Según la tabla, en San Juan se plantaron 65 árboles.', 'en la fila «San Juan», la columna «Árboles» dice 65.', [
      ['tit', 'Según la tabla, cada familia cuidará un árbol.', 'eso es verdad; lo dice la oración 2 del párrafo; la tabla solo cuenta árboles por barrio.'],
    ]), 'c'],
    [Q(D('Olimpiada escolar', ['mural', 'Mural del patio', 'el área de Educación Física', 'los alumnos'], {
      o: ['La olimpiada se jugó del 10 al 14 de noviembre.', 'El equipo de 5.º B ganó la final de vóley.'],
      barras: { t: 'Medallas por aula', items: [['5.º A', 6], ['5.º B', 9], ['5.º C', 4]], max: 10, min: 0 },
    }), null, 'Según el gráfico, 5.º B ganó más medallas que 5.º A.', 'la barra de 5.º B dice 9 medallas y la de 5.º A, 6.', [
      ['vec', 'Según el gráfico, 5.º A ganó 9 medallas.', '9 es el número de la barra de 5.º B; la de 5.º A dice 6.'],
    ]), 'c'],
    [Q(D('Paseo a Sillustani', ['mural', 'Mural de 5.º A', 'la tutora', 'los alumnos de 5.º A'], {
      o: ['El paseo a Sillustani será el viernes 21.', 'Salimos de la puerta del colegio.'],
      tabla: { cols: ['Hora', 'Actividad'], filas: [['7:00', 'Salida'], ['9:00', 'Visita guiada'], ['13:00', 'Regreso']] },
    }), null, 'Según el párrafo, el paseo será el viernes 21.', 'lo dice la oración 1 del párrafo.', [
      ['tit', 'Según el párrafo, la salida es a las 7:00.', 'la hora está en la tabla; el párrafo dice el día y el lugar de la salida; no la hora.'],
    ]), 'tit'],
    [Q(D('Feria de artesanías', ['cartel', 'Muelle de Puno', 'la asociación de artesanos', 'los visitantes'], {
      o: ['La feria atendió sábado y domingo en el muelle.'],
      barras: { t: 'Ventas por día, en soles (S/)', items: [['Sábado', 800], ['Domingo', 650]], max: 800, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'Según el gráfico, el sábado se vendió más que el domingo.', 'la barra del sábado dice 800 soles y la del domingo, 650.', [
      ['con', 'Según el gráfico, el domingo se vendió más que el sábado.', 'la barra del domingo dice 650 soles, menos que los 800 del sábado.'],
    ]), 'con'],
    [Q(D('Club de lectura', ['mural', 'Biblioteca del barrio', 'la biblioteca', 'los vecinos'], {
      o: ['El club de lectura se reúne los jueves.', 'Este mes leímos cuentos de Puno.'],
      tabla: { cols: ['Semana', 'Asistentes'], filas: [['1', '12'], ['2', '15'], ['3', '9']] },
    }), null, 'El jueves de la semana 2 fueron 15 personas al club.', 'el día lo da el párrafo, que dice jueves; la cifra la da la tabla, en la fila de la semana 2.', [
      ['ext', 'El jueves de la semana 2 leyeron 15 cuentos.', '15 son los asistentes de la tabla, no cuentos; ninguna parte dice cuántos cuentos se leyeron.'],
    ]), 'c'],
  ];
  const L2_3 = [
    Q(D('Biohuerto del colegio', ['mural', 'Mural del pabellón B', 'los alumnos de 3.º', 'todo el colegio'], {
      o: ['El biohuerto está detrás del pabellón B.', 'Lo riegan los alumnos de 3.º, por turnos.'],
      tabla: { cols: ['Cultivo', 'Cosecha'], filas: [['Lechuga', '30 kg'], ['Rabanito', '18 kg'], ['Acelga', '12 kg']] },
    }), 'Según la tabla, ¿qué se puede afirmar?', 'La lechuga fue lo que más se cosechó',
    'en la columna «Cosecha», el número más alto es 30 kg, en la fila «Lechuga».', [
      ['tit', 'Los alumnos de 3.º riegan el biohuerto', 'lo dice la oración 2 del párrafo, y la pregunta pide la tabla.'],
      ['con', 'La acelga fue lo que más se cosechó', 'la fila «Acelga» dice 12 kg, el número más bajo.'],
    ]),
    Q(D('Carrera escolar', ['mural', 'Mural de la municipalidad de Lampa', 'la oficina de deportes', 'los vecinos'], {
      o: ['La carrera salió de la plaza y terminó en el estadio.', 'Participaron alumnos de tres colegios.'],
      barras: { t: 'Corredores por colegio', items: [['Norte', 40], ['Centro', 55], ['Sur', 35]], max: 60, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el párrafo, ¿qué se puede afirmar?', 'La carrera terminó en el estadio',
    'lo dice la oración 1 del párrafo: salió de la plaza y terminó en el estadio.', [
      ['tit', 'El colegio Centro llevó más corredores', 'eso se ve en el gráfico, y la pregunta pide el párrafo.'],
      ['ext', 'Ganó un alumno del colegio Centro', 'ninguna de las dos partes dice quién ganó.'],
    ]),
    Q(D('Jornada de limpieza', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], {
      o: ['El sábado limpiamos la ribera del río.', 'Vinieron vecinos de cuatro cuadras.'],
      tabla: { cols: ['Material', 'Bolsas'], filas: [['Plástico', '22'], ['Vidrio', '6'], ['Papel', '9']] },
    }), '¿Qué dato trae la tabla que el párrafo no da?', 'Cuántas bolsas se llenaron con cada material recogido',
    'el párrafo dice qué día fue y quiénes vinieron; las bolsas de cada material solo están en la tabla.', [
      ['tit', 'Qué día fue la jornada de limpieza', 'eso lo dice la oración 1 del párrafo: el sábado.'],
      ['ext', 'Cuántos vecinos fueron a limpiar', 'ninguna de las dos partes da esa cifra: el párrafo solo dice de cuántas cuadras vinieron.'],
    ]),
    Q(D('Taller de robótica', ['mural', 'Mural de la sala de cómputo', 'el profesor de cómputo', 'los alumnos'], {
      o: ['El taller de robótica empezó en abril.', 'En junio se abrió un segundo grupo.'],
      barras: { t: 'Alumnos inscritos', items: [['Abril', 12], ['Mayo', 15], ['Junio', 26]], max: 30, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿En qué mes se abrió el segundo grupo y cuántos inscritos había?', 'En junio, con 26 inscritos',
    'el mes lo da el párrafo, en la oración 2; la cifra, la barra de junio.', [
      ['vec', 'En junio, con 15 inscritos', '15 es el número de la barra de mayo; la de junio dice 26.'],
      ['con', 'En abril, con 12 inscritos', 'abril es el mes en que empezó el taller; el segundo grupo se abrió en junio.'],
    ]),
    Q(D('Fruta en el quiosco', ['mural', 'Quiosco del colegio', 'la cooperativa escolar', 'los alumnos'], {
      o: ['Desde mayo, el quiosco vende fruta picada.', 'La fruta viene del mercado de Juliaca.'],
      tabla: { cols: ['Mes', 'Vasos'], filas: [['Mayo', '90'], ['Junio', '140'], ['Julio', '160']] },
    }), 'Según la tabla, ¿qué pasó con la venta de fruta?', 'Subió cada mes, de mayo a julio',
    'la columna «Vasos» dice 90, 140 y 160: cada mes, más que el anterior.', [
      ['tit', 'Viene del mercado de Juliaca', 'eso lo dice el párrafo, y no habla de la venta: la pregunta pide la tabla.'],
      ['con', 'Bajó en junio y subió en julio', 'en junio dice 140, más que los 90 de mayo: no bajó.'],
    ]),
  ];
  const L3_3 = [
    Q(D('Semana de la lectura', ['mural', 'Mural de la biblioteca del colegio', 'la biblioteca', 'los alumnos'], {
      o: ['Del 20 al 23 de abril celebramos la Semana de la lectura.', 'El miércoles nos visitó un escritor de Puno.'],
      barras: { t: 'Libros prestados por día', items: [['Lunes', 30], ['Martes', 45], ['Miércoles', 80], ['Jueves', 50]], max: 80, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el gráfico, ¿qué se puede afirmar?', 'Ningún día se prestó más que el miércoles',
    'la barra del miércoles dice 80, el número más alto de las cuatro.', [
      ['tit', 'El miércoles visitó el colegio un escritor de Puno', 'lo dice la oración 2 del párrafo, y la pregunta pide el gráfico.'],
      ['con', 'El jueves se prestaron más libros que el miércoles', 'la barra del jueves dice 50, menos que los 80 del miércoles.'],
      ['abs', 'Todos los días se prestó la misma cantidad', 'las cuatro barras dicen números distintos.'],
      ['ext', 'El escritor regaló ochenta libros a la biblioteca', 'las barras cuentan libros prestados, y ninguna parte habla de regalos.'],
    ]),
    Q(D('Campaña de abrigo', ['mural', 'Mural de 5.º de secundaria', 'los alumnos de 5.º', 'todo el colegio'], {
      o: ['Juntamos ropa de abrigo para la comunidad de Mañazo.', 'La entregaremos el sábado 11 de julio.'],
      tabla: { cols: ['Prenda', 'Cantidad'], filas: [['Frazadas', '25'], ['Chompas', '60'], ['Gorros', '40']] },
    }), '¿Qué dato hay que tomar del párrafo, porque la tabla no lo trae?', 'Qué día se entregará la ropa',
    'la oración 2 dice que será el sábado 11 de julio; la tabla solo trae prendas y cantidades.', [
      ['tit', 'Cuántas chompas se juntaron en total', 'ese dato está en la tabla: la fila «Chompas» dice 60.'],
      ['ext', 'Cuántas familias recibirán la ropa de abrigo', 'ninguna de las dos partes da esa cifra.'],
      ['abs', 'Ninguno: la tabla ya lo dice todo', 'la tabla no dice para quién es la ropa ni cuándo se entrega.'],
      ['con', 'Que la ropa es para la comunidad de Cabana', 'el párrafo dice que es para la comunidad de Mañazo.'],
    ]),
    Q(D('Feria de ciencias', ['mural', 'Mural de la dirección', 'la dirección', 'las familias'], {
      o: ['La feria de ciencias premió a los tres mejores proyectos.', 'El jurado fueron profesores de otros colegios.'],
      tabla: { cols: ['Puesto', 'Aula', 'Tema'], filas: [['1.º', '5.º B', 'Agua'], ['2.º', '4.º A', 'Energía'], ['3.º', '5.º A', 'Plantas']] },
    }), 'Con la tabla y el párrafo, ¿qué se puede afirmar?', 'Profesores de otros colegios dieron el primer puesto a 5.º B',
    'quién fue el jurado lo dice el párrafo; a quién premió primero, la tabla, en la fila «1.º».', [
      ['con', 'Profesores de otros colegios dieron el primer puesto a 4.º A', 'la fila de 4.º A dice «2.º»; el primer puesto es de 5.º B.'],
      ['inv', 'Los alumnos de 5.º B fueron el jurado de la feria', 'es al revés: 5.º B fue premiado, y el jurado fueron profesores.'],
      ['abs', 'Todos los premios fueron para aulas de 5.º', 'el segundo puesto fue para 4.º A.'],
      ['nada', 'No se sabe quiénes fueron el jurado', 'lo dice la oración 2 del párrafo.'],
    ]),
    Q(D('Cloro en las piletas', ['folleto', 'Folleto de la junta de agua', 'la junta de agua', 'las familias'], {
      o: ['Medimos el cloro del agua en miligramos por litro (mg/L).', 'La junta pide que el agua tenga al menos 0,5 mg/L de cloro.'],
      tabla: { cols: ['Pileta', 'Cloro'], filas: [['Plaza', '0,6 mg/L'], ['Escuela', '0,3 mg/L'], ['Mercado', '0,8 mg/L']] },
    }), 'Con el párrafo y la tabla, ¿qué pileta no cumple lo que pide la junta?', 'La de la escuela',
    'el párrafo da el mínimo, 0,5 mg/L, y en la tabla solo la escuela queda por debajo, con 0,3 mg/L.', [
      ['vec', 'La del mercado, que tiene 0,8', 'la fila «Mercado» dice 0,8 mg/L, que pasa el mínimo de 0,5.'],
      ['inv', 'La de la plaza, que tiene 0,6', '0,6 mg/L es más que el mínimo de 0,5: la plaza cumple.'],
      ['abs', 'Ninguna: todas las piletas cumplen', 'la escuela tiene 0,3 mg/L, menos que el mínimo.'],
      ['nada', 'No se sabe: la tabla no dice cuál cumple', 'la tabla da el cloro de cada pileta y el párrafo, el mínimo: hay que juntarlos.'],
    ]),
    Q(D('Viaje de promoción', ['mural', 'Mural de 5.º de secundaria', 'el comité de padres', 'las familias de 5.º'], {
      o: ['El viaje a Arequipa cuesta S/ 300 por alumno.', 'Se paga en tres cuotas iguales.'],
      tabla: { cols: ['Cuota', 'Vence'], filas: [['Primera', '30 de junio'], ['Segunda', '31 de julio'], ['Tercera', '29 de agosto']] },
    }), '¿Cuánto debe haber pagado un alumno al terminar el 31 de julio?', 'S/ 200',
    'el párrafo dice S/ 300 en tres cuotas iguales, o sea S/ 100 cada una; la tabla dice que hasta el 31 de julio vencen dos.', [
      ['vec', 'S/ 100', 'eso es una sola cuota, y hasta el 31 de julio ya vencieron dos.'],
      ['tit', 'S/ 300', 'ese es el costo total que da el párrafo; la tercera cuota vence recién en agosto.'],
      ['con', 'S/ 150', 'esa sería la mitad; las cuotas son tres iguales: cada una es de S/ 100.'],
      ['nada', 'No se sabe: la tabla no trae montos', 'el monto sale del párrafo: S/ 300 en tres cuotas iguales.'],
    ]),
  ];

  // «En el mundo» de la idea 3. Verificado (10 dic, búsqueda web: gob.pe, «Consultar los avisos meteorológicos más
  // recientes en Perú», y avisos del SENAMHI): cuatro niveles (blanco, amarillo, naranja y rojo); amarillo: fenómenos
  // peligrosos pero habituales en la zona; naranja: fenómenos peligrosos; rojo: de gran magnitud; un aviso cubre un
  // evento de hasta 96 horas. Cada aviso trae un mapa por niveles y un texto con el fenómeno y sus fechas.
  const MUNDO_3 = {
    hecho: 'El aviso del SENAMHI: mapa y texto',
    parrafos: [
      'Cuando se acerca una helada, una nevada o una lluvia fuerte, el SENAMHI, el servicio que estudia el tiempo en el Perú, publica un aviso. Cada aviso trae un mapa pintado por zonas y un texto corto.',
      'El mapa dice dónde y qué tan grave: amarillo es un peligro común en la zona; naranja, un fenómeno peligroso; rojo, uno de gran magnitud. El texto dice lo que un color no puede pintar: qué fenómeno es y entre qué fechas se espera.',
    ],
    figura: {
      // Esquema de prueba (no es un aviso real): el mapa pinta zonas y el texto da el fenómeno y las fechas.
      svg: `<svg viewBox="0 0 320 200" width="320" height="200" xmlns="http://www.w3.org/2000/svg" data-prueba="1" font-family="inherit">
  <text x="160" y="18" font-size="14" font-weight="700" fill="currentColor" text-anchor="middle">Esquema de un aviso, no es uno real</text>
  <rect x="12" y="30" width="140" height="160" rx="8" fill="none" stroke="currentColor" stroke-width="2"/>
  <path d="M12 110 H152" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
  <rect x="13" y="111" width="138" height="78" rx="7" fill="var(--c-o)" fill-opacity="0.35"/>
  <text x="82" y="66" font-size="13" fill="currentColor" text-anchor="middle">otra zona:</text>
  <text x="82" y="84" font-size="13" fill="currentColor" text-anchor="middle">amarillo</text>
  <text x="82" y="146" font-size="13" font-weight="700" fill="currentColor" text-anchor="middle">Puno:</text>
  <text x="82" y="164" font-size="13" font-weight="700" fill="currentColor" text-anchor="middle">naranja</text>
  <rect x="166" y="30" width="142" height="160" rx="8" fill="none" stroke="currentColor" stroke-width="2"/>
  <g font-size="13" fill="currentColor">
    <text x="178" y="54" font-weight="700">Texto del aviso</text>
    <text x="178" y="82">Helada en la</text><text x="178" y="100">sierra sur.</text>
    <text x="178" y="128">Del 14 al 16</text><text x="178" y="146">de julio.</text>
  </g>
</svg>`,
      alt: 'Esquema de un aviso: a la izquierda, un mapa con una zona en amarillo y Puno en naranja; a la derecha, el texto del aviso: «Helada en la sierra sur. Del 14 al 16 de julio».',
    },
    pregunta: {
      texto: 'El mapa de un aviso pinta Puno de naranja. ¿Qué tienes que leer en el texto para saber cuándo abrigarte?',
      opciones: [
        { id: 'c', texto: 'Entre qué fechas se espera el fenómeno', correcta: true },
        { id: 'e1', texto: 'De qué color está pintado Puno', error: 'RV48', siFuera: 'Es cierto que eso está en el aviso, pero lo trae el mapa, no el texto, y un color no dice fechas: el cuándo está escrito en el texto.' },
        { id: 'e2', texto: 'Nada: el color naranja ya lo dice todo', error: 'RV68', siFuera: 'Es cierto que así se ve el mapa, pero el naranja dice dónde y qué tan grave, no cuándo: las fechas las trae el texto del aviso.' },
      ],
      porque: 'El mapa pinta dónde y qué tan grave; el cuándo lo trae el texto. Las dos partes del aviso se completan.',
    },
    fuente: 'SENAMHI, avisos meteorológicos y sus niveles de peligro (plataforma gob.pe, «Consultar los avisos meteorológicos»).',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['C', 'A', 'B', 'C', 'A'], ['E', 'A', 'B', 'C', 'D'], 20, RES_3, AHORA_3);
  const mixtos = {
    id: 'texto-y-grafico',
    titulo: 'Texto y gráfico se completan',
    pregunta: '¿Qué parte de un texto mixto trae el dato que te piden?',
    temas: ['Textos mixtos', 'Infografías'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El boletín de la biblioteca', texto: 'La biblioteca del colegio pegó este boletín en el mural, para los alumnos. Tiene dos partes: un párrafo de dos oraciones y, debajo, un gráfico de barras.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(BOLETIN), estado: {} } },
        { titulo: 'Un texto mixto', texto: 'Un texto mixto junta un párrafo con una tabla o un gráfico. Los afiches de campañas, los boletines y las infografías de los periódicos son textos mixtos: una parte se lee de corrido y en la otra se busca.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una afirmación con el control. El boletín marcará la parte que la sostiene: una oración, una barra, las dos cosas o nada. Fíjate qué clase de dato trae cada parte.' },
      ],
    },
    actividad: 'Probar cuatro afirmaciones contra el párrafo y el gráfico del boletín de la biblioteca.',
    aprendizaje: 'En un texto mixto, el párrafo cuenta hechos y la figura da cifras; «según el gráfico» pide solo lo que el gráfico muestra.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'La municipalidad repartió este folleto. Según el gráfico, ¿qué se puede afirmar?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { cb1: 'f', cb2: 'f', cb3: 'f', c2: 'o' }, fondo: true }, 'Coincide: la pregunta pedía el gráfico, y los cuentacuentos están en el párrafo.'),
    mira: {
      haz: ['Mira qué trae el gráfico', 'Lee «según el gráfico»', 'Compara las tres barras'],
      datos: figDoc(FOLLETO),
      voz: 'Cada parte trae una clase de dato.',
      pasos: [
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s1', 's2'] }), texto: 'El párrafo cuenta hechos: cuánto duró la feria, dónde fue y qué hubo el domingo. No trae ninguna cifra de visitantes.',
          ecuacion: [cubre('párrafo'), ': hechos, sin cifras'] },
        { estado: marcar(['sb1', 'sb2', 'sb3'], 'i', { nuevo: ['sb1', 'sb2', 'sb3'] }), texto: 'El gráfico trae lo que el párrafo no da: cuántas personas fueron cada día. En cambio, no dice nada de cuentacuentos ni de la plaza.',
          ecuacion: [cubre('gráfico'), ': visitantes por día'] },
        { estado: marcar(['s2'], 'o', { nuevo: ['s2'] }), texto: 'La pregunta dice «según el gráfico»: vale solo lo que muestran las barras. Los cuentacuentos son verdad, pero los dice el párrafo, así que esa opción no responde.',
          ecuacion: [prop('oración 2'), ': verdad, pero del párrafo'] },
        { estado: marcar(['sb1', 'sb2', 'sb3'], 'f'), texto: 'Las tres barras suben: 400, 650 y 900 personas. Eso sí lo muestra el gráfico: cada día fue más gente que el día anterior.',
          ecuacion: [justo('400 → 650 → 900')] },
      ],
    },
    regla: {
      texto: 'En un texto mixto, el párrafo y la figura se completan. El párrafo cuenta hechos: qué pasó, dónde y cuándo. La tabla o el gráfico da las cifras. Cada dato se busca en la parte que lo trae. Si la pregunta dice «según el gráfico», vale solo lo que el gráfico muestra, aunque el párrafo diga otras verdades.',
      ecuacion: [cubre('párrafo'), ' + ', cubre('figura'), ' → ', justo('cada dato, en su parte')],
      voz: 'Lee la pregunta: ¿pide una parte o las dos?',
      condicion: 'las dos partes hablan de lo mismo: el mismo lugar, el mismo grupo y las mismas fechas; si no, sus datos no se pueden juntar.',
      dibujo: fig(figDoc(FOLLETO), marcar(['s1', 's2', 'sb1', 'sb2', 'sb3'], 'i')),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: lo que los datos permiten decir (nueva, etapa 17) ----------
  // De una tabla o un gráfico se sostiene lo que sus datos muestran, dicho tal como se midió. Va más lejos lo que
  // agrega una causa a dos hechos que solo aparecen juntos, lo que pasa del grupo medido a todos y lo que anuncia lo
  // que vendrá; choca lo que dice lo contrario de un dato. A veces lo que se sostiene es que los datos no alcanzan.
  const I4 = {
    id: 'conclusion', preg: '¿Qué conclusión se sostiene con los datos?', juzga: '¿esta conclusión se sostiene con los datos? ¿Por qué?', etq: 'Conclusión',
    si: 'es lo que los datos permiten decir', vozAhora: 'Otros datos. ¿Qué se midió, y a quiénes?',
    pide: 'Piden la conclusión que los datos sostienen: la que no agrega una causa, no pasa del grupo medido a todos y no habla de lo que nadie midió.',
    reglaCorta: 'Se sostiene lo que los datos muestran, tal como se midió. Va más lejos lo que agrega una causa, pasa del grupo medido a todos o anuncia lo que vendrá.',
    datos: ['Se sostiene: los datos lo muestran tal como está dicho.', 'Va más lejos: agrega una causa, pasa del grupo medido a todos o habla de lo que no se midió.', 'Choca: dice lo contrario de un dato.'],
  };

  // El juego: la encuesta de 5.º A, con cuatro conclusiones que se prueban contra ella.
  const ENCUESTA = D('Cómo llegamos al colegio', ['mural', 'Mural de 5.º A', 'los alumnos de 5.º A', 'todo el colegio'], {
    o: ['Preguntamos a los 40 alumnos de 5.º A cómo llegan al colegio.'],
    barras: { t: 'Alumnos de 5.º A', items: [['A pie', 22], ['Combi', 12], ['Bicicleta', 6]], max: 25, min: 0 },
  });
  const CON4 = {
    A: 'En 5.º A, más de la mitad llega a pie.',
    B: 'En el colegio, más de la mitad llega a pie.',
    C: 'Los que llegan en bicicleta viven cerca del colegio.',
    D: 'En 5.º A, la combi es lo más usado.',
  };
  const EST4 = {
    A: [{ sb1: 'f' }, 'f', [justo('Se sostiene'), ': 22 de 40 son más de la mitad.']],
    B: [{ s1: 'o' }, 'o', [prop('Va más lejos'), ': solo se preguntó a 5.º A.']],
    C: [{}, 'o', [prop('Va más lejos'), ': nadie midió dónde viven.']],
    D: [{ sb1: 'o', sb2: 'o' }, 'o', [prop('Choca'), ': a pie llegan 22 y en combi, 12.']],
  };
  const JUEGO_4 = {
    consigna: 'Los alumnos de 5.º A pegaron su encuesta en el mural. Elige una conclusión y compárala con lo que se midió.',
    mision: { texto: 'Busca la conclusión que los datos sostienen sin agregar nada.', logrado: val => val.c === 'A',
      bien: 'La A: habla solo de 5.º A y dice lo que muestran las barras.' },
    voz: '¿A quiénes se preguntó, y qué se les preguntó?',
    leyenda: [{ s: justo('violeta'), t: 'la conclusión que se sostiene' }, { s: prop('naranja'), t: 'lo que va más lejos o choca' }],
    controles: [{ id: 'c', etiqueta: 'Conclusión', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'B' }],
    dibujo: val => {
      const [marcas, cf] = EST4[val.c];
      return { datos: figDoc(ENCUESTA, 's', { etiqueta: `Conclusión ${val.c}`, t: CON4[val.c] }), estado: { marcas: Object.assign({ frase: cf }, marcas), fondo: true } };
    },
    lectura: val => EST4[val.c][2],
    minimo: 3,
  };

  // La predicción: dos hechos del mismo año y una cosecha mayor. El juego mostró lo que pasa de un grupo a todos, lo
  // que nadie midió y lo que choca; la causa aparece aquí por primera vez.
  const RIEGO = D('Noticias de la cooperativa', ['mural', 'Mural de la cooperativa de Ácora', 'la directiva', 'los socios'], {
    o: ['En 2025 estrenamos el riego por goteo en la parcela de habas.', 'Ese año también llovió más que el anterior.'],
    barras: { t: 'Habas cosechadas en la parcela (sacos)', items: [['2024', 30], ['2025', 42]], max: 45, min: 0, nota: 'Datos de un caso ficticio.' },
  });
  const P4 = Q(RIEGO, null, 'La cosecha de habas subió en un año',
    'las barras dicen 42 sacos en 2025 y 30 en 2024: eso es lo que se midió.', [
      ['cau', 'El riego por goteo hizo crecer la cosecha', 'ese año también llovió más: con dos cambios a la vez, nadie midió cuál hizo crecer la cosecha.'],
      ['abs', 'Todas las parcelas de la cooperativa cosecharon más', 'los datos son de una sola parcela, la de habas.'],
      ['ext', 'En 2026 la cosecha de habas será todavía mayor', 'el gráfico llega hasta 2025: de lo que vendrá no dice nada.'],
    ]);

  const RES_4 = [
    [Q(D('Encuesta de deporte', ['mural', 'Mural del barrio Bellavista', 'la junta vecinal', 'los vecinos'], {
      o: ['Encuestamos a 80 vecinos del barrio Bellavista.'],
      barras: { t: 'Deporte que practican (vecinos)', items: [['Fútbol', 36], ['Vóley', 28], ['Ninguno', 16]], max: 40, min: 0 },
    }), null, 'Menos de la mitad de los encuestados practica fútbol',
    'practican fútbol 36 de los 80 encuestados, y la mitad serían 40.', [
      ['con', 'Más de la mitad de los encuestados practica fútbol', 'el fútbol es lo más nombrado; 36 de 80 no llega a la mitad, que son 40.'],
      ['abs', 'En Puno, el fútbol es el deporte de todos', 'se encuestó a 80 vecinos de un barrio, y 44 de ellos no lo practican.'],
      ['cau', 'Practican fútbol porque en el barrio hay más canchas', 'la encuesta preguntó qué deporte practican, no por qué.'],
      ['ext', 'Los vecinos que no practican deporte son los mayores', 'la encuesta no preguntó la edad de nadie.'],
    ]), 'B'],
    [Q(D('Ventas del quiosco', ['mural', 'Quiosco del colegio', 'la cooperativa escolar', 'los alumnos'], {
      o: ['El lunes empezó la campaña «Recreo saludable».'],
      tabla: { cols: ['Producto', 'Lunes', 'Viernes'], filas: [['Fruta', '20', '35'], ['Galletas', '50', '30']], nota: 'Unidades vendidas en el día.' },
    }), null, 'El viernes se vendió más fruta que el lunes',
    'en la fila «Fruta», el lunes dice 20 y el viernes, 35.', [
      ['cau', 'La campaña hizo que se vendiera más fruta', 'la campaña y la subida aparecen juntas; dos días no bastan para saber qué causó el cambio.'],
      ['abs', 'Ya nadie compra galletas en el quiosco', 'el viernes se vendieron 30 galletas.'],
      ['ext', 'La próxima semana se venderá más fruta todavía', 'la tabla trae dos días: de la próxima semana no dice nada.'],
      ['inv', 'El viernes se vendieron más galletas que el lunes', 'es al revés: las galletas bajaron de 50 a 30.'],
    ]), 'E'],
    [Q(D('Consumo de agua', ['mural', 'Mural de la dirección', 'la dirección', 'las familias'], {
      o: ['En mayo arreglamos tres caños que goteaban.', 'El consumo va en metros cúbicos (m³).'],
      tabla: { cols: ['Mes', 'Consumo'], filas: [['Abril', '150 m³'], ['Mayo', '120 m³'], ['Junio', '118 m³']] },
    }), null, 'En junio se consumió menos agua que en abril',
    'la tabla dice 118 m³ en junio y 150 m³ en abril.', [
      ['cau', 'Arreglar los caños hizo bajar el consumo', 'es posible; la tabla solo muestra que bajó: no mide cuánta agua perdían los caños.'],
      ['abs', 'El consumo de agua seguirá bajando todos los meses', 'la tabla tiene tres meses, y de mayo a junio casi no cambió.'],
      ['con', 'En mayo se consumió más agua que en abril', 'mayo dice 120 m³, menos que los 150 m³ de abril.'],
      ['nada', 'No se puede comparar ningún mes', 'los tres meses están medidos en la misma unidad.'],
    ]), 'D'],
    [Q(D('Simulacro de noviembre', ['mural', 'Mural de la academia', 'la academia', 'los postulantes'], {
      o: ['Rindieron el simulacro 10 alumnos del turno mañana y 40 del turno tarde.'],
      barras: { t: 'Aprobaron el simulacro (alumnos)', items: [['Mañana', 8], ['Tarde', 20]], max: 20, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'En la mañana aprobó una parte mayor de su turno',
    'en la mañana aprobaron 8 de 10, y en la tarde 20 de 40, que es solo la mitad.', [
      ['base', 'El turno tarde rindió mejor: tuvo más aprobados', 'tuvo más aprobados porque es más grande: 20 de 40 es una parte menor que 8 de 10.'],
      ['abs', 'En la mañana aprobaron todos los alumnos', 'aprobaron 8 de los 10 que rindieron.'],
      ['cau', 'En la mañana se aprueba más porque hay menos cansancio', 'el mural no midió el cansancio de nadie.'],
      ['ext', 'En el examen de admisión pasará lo mismo', 'los datos son de un simulacro: del examen no dicen nada.'],
    ]), 'A'],
  ];
  const AHORA_4 = [
    Q(D('Encuesta de lonchera', ['mural', 'Mural de 2.º A', 'los alumnos de 2.º A', 'todo el colegio'], {
      o: ['Preguntamos a 30 alumnos de 2.º A qué traen de lonchera.'],
      barras: { t: 'Alumnos de 2.º A', items: [['Fruta', 12], ['Pan', 15], ['Nada', 3]], max: 15, min: 0 },
    }), null, 'Entre los encuestados, el pan fue lo más común',
    'la barra del pan dice 15 alumnos, el número más alto de la encuesta.', [
      ['abs', 'En el colegio, todos los alumnos traen pan', 'se preguntó solo a 30 alumnos de 2.º A, y 15 no traen pan.'],
      ['mun', 'Traen pan porque la fruta es más cara en el mercado', 'la encuesta preguntó qué traen, no por qué.'],
      ['con', 'La fruta fue lo más común', 'la barra de la fruta dice 12, menos que los 15 del pan.'],
    ]),
    Q(D('Club de ajedrez', ['mural', 'Mural del patio', 'el club de ajedrez', 'los alumnos'], {
      o: ['En abril, el club de ajedrez cambió de aula.'],
      tabla: { cols: ['Mes', 'Asistentes'], filas: [['Marzo', '18'], ['Abril', '22'], ['Mayo', '27']] },
    }), null, 'La asistencia fue subiendo de marzo a mayo',
    'la tabla dice 18 asistentes en marzo, 22 en abril y 27 en mayo.', [
      ['cau', 'El cambio de aula hizo subir la asistencia', 'nadie midió que el cambio de aula causara la subida.'],
      ['ext', 'En junio irán más de 30 personas', 'la tabla llega hasta mayo.'],
      ['con', 'En abril fue menos gente que en marzo', 'abril dice 22, más que los 18 de marzo.'],
    ]),
    Q(D('Talleres de la tarde', ['mural', 'Mural de la casa de la cultura', 'la casa de la cultura', 'los vecinos'], {
      tabla: { cols: ['Taller', 'Inscritos', 'Terminaron'], filas: [['Danza', '40', '30'], ['Teatro', '10', '9']] },
    }), null, 'En teatro terminó una parte mayor de los inscritos',
    'en teatro terminaron 9 de 10; en danza, 30 de 40, que son 3 de cada 4.', [
      ['base', 'En danza terminó una parte mayor: fueron 30', '30 es la cantidad; como parte, 30 de 40 es menos que 9 de 10.'],
      ['abs', 'En teatro terminaron todos los inscritos', 'terminaron 9 de los 10 inscritos.'],
      ['ext', 'El taller de teatro es el más divertido de la tarde', 'la tabla cuenta inscritos y los que terminaron, no qué tan divertido es.'],
    ]),
    Q(D('Carné de biblioteca', ['mural', 'Mural de 5.º C', 'la tutoría de 5.º C', 'los alumnos'], {
      o: ['Revisamos a los 28 alumnos de 5.º C.'],
      barras: { t: 'Tienen carné de biblioteca (alumnos)', items: [['Sí', 28], ['No', 0]], max: 28, min: 0 },
    }), null, 'Todos los alumnos de 5.º C tienen carné',
    'se revisó a los 28 alumnos del aula, y los 28 lo tienen.', [
      ['abs', 'Todos los alumnos del colegio tienen carné', 'se revisó solo a 5.º C.'],
      ['mun', 'Tienen carné porque les gusta leer', 'la revisión contó carnés, no por qué los sacaron.'],
      ['con', 'En 5.º C, algunos alumnos no tienen carné', 'la barra «No» dice 0.'],
    ]),
    Q(D('Simulacro por aulas', ['mural', 'Mural de 5.º de secundaria', 'la tutoría', 'los alumnos de 5.º'], {
      o: ['Resultados del simulacro de noviembre.'],
      tabla: { cols: ['Aula', 'Aprobados'], filas: [['5.º A', '18'], ['5.º B', '15']] },
    }), '¿En qué aula aprobó una parte mayor de los alumnos?', 'Faltan datos: no se sabe el tamaño de las aulas',
    'la tabla da los aprobados, pero no cuántos alumnos tiene cada aula; sin eso no hay parte que comparar.', [
      ['base', 'En 5.º A: aprobaron 18, más que en 5.º B', '18 es una cantidad; para saber la parte falta el total de cada aula.'],
      ['ext', 'En 5.º B: es el aula más chica de las dos', 'la tabla no dice el tamaño de ninguna aula.'],
      ['con', 'En las dos fue la misma parte', 'sin el tamaño de las aulas no se puede decir que la parte sea la misma.'],
    ]),
    Q(D('Árboles del colegio', ['mural', 'Mural del comité ambiental', 'el comité ambiental', 'todo el colegio'], {
      o: ['El comité ambiental planta árboles cada año.', 'En 2024 se sumaron los alumnos de primaria.'],
      barras: { t: 'Árboles plantados', items: [['2023', 25], ['2024', 60]], max: 60, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'El segundo año se plantaron más árboles',
    'las barras dicen 25 árboles en 2023 y 60 en 2024.', [
      ['cau', 'Se plantó más porque ayudaron los alumnos de primaria', 'nadie contó cuántos árboles plantó cada grupo.'],
      ['ext', 'En 2025 se plantarán más de cien árboles nuevos', 'el gráfico llega hasta 2024.'],
      ['abs', 'Todos los alumnos del colegio plantaron un árbol cada uno', 'el gráfico cuenta árboles, no quiénes los plantaron.'],
    ]),
  ];

  const L1_4 = [
    [Q(D('Encuesta de desayuno', ['mural', 'Mural de 4.º B', 'los alumnos de 4.º B', 'todo el colegio'], {
      o: ['Preguntamos a los 30 alumnos de 4.º B si desayunaron hoy.'],
      barras: { t: 'Alumnos de 4.º B', items: [['Sí', 24], ['No', 6]], max: 30, min: 0 },
    }), null, 'En 4.º B, más de la mitad desayunó hoy.', '24 de los 30 alumnos dijeron que sí, y la mitad serían 15.', [
      ['abs', 'En el colegio, la mayoría desayuna siempre.', 'se preguntó solo a 4.º B, y solo por el día de hoy.'],
    ]), 'abs'],
    [Q(D('Venta de helados', ['mural', 'Quiosco del colegio', 'la cooperativa escolar', 'los alumnos'], {
      o: ['El quiosco anotó cuántos helados vendió en tres meses.'],
      tabla: { cols: ['Mes', 'Helados'], filas: [['Junio', '40'], ['Agosto', '55'], ['Octubre', '120']] },
    }), null, 'En octubre se vendieron más helados que en junio.', 'la tabla dice 120 helados en octubre y 40 en junio.', [
      ['cau', 'En octubre se vendió más porque hizo más calor.', 'la tabla da las ventas, no la temperatura ni el motivo.'],
    ]), 'c'],
    [Q(D('Estantes nuevos', ['mural', 'Mural de la biblioteca del colegio', 'la biblioteca', 'los alumnos'], {
      o: ['En 2025, la biblioteca estrenó estantes nuevos.'],
      barras: { t: 'Préstamos por año (libros)', items: [['2024', 300], ['2025', 360]], max: 400, min: 0, nota: 'Datos de un caso ficticio.' },
    }), null, 'Los préstamos subieron de 2024 a 2025.', 'las barras dicen 300 libros en 2024 y 360 en 2025.', [
      ['cau', 'Los estantes nuevos hicieron subir los préstamos.', 'el mural pone juntos los estantes y los préstamos; no mide que una cosa cause la otra.'],
    ]), 'cau'],
    [Q(D('Torneo de vóley', ['mural', 'Mural del patio', 'el área de Educación Física', 'los alumnos'], {
      o: ['Así va el torneo después de seis fechas.'],
      tabla: { cols: ['Aula', 'Ganados'], filas: [['5.º A', '3'], ['5.º B', '5'], ['5.º C', '2']] },
    }), null, 'Hasta ahora, 5.º B es el aula con más partidos ganados.', 'la fila de 5.º B dice 5, el número más alto de la columna «Ganados».', [
      ['ext', 'El aula de 5.º B será la campeona del torneo.', 'va primera después de seis fechas; la tabla no dice cómo terminará el torneo.'],
    ]), 'ext'],
    [Q(D('Mascotas en casa', ['mural', 'Mural de 3.º A', 'los alumnos de 3.º A', 'todo el colegio'], {
      o: ['Preguntamos a 20 alumnos de 3.º A qué mascota tienen.'],
      barras: { t: 'Alumnos de 3.º A', items: [['Perro', 11], ['Gato', 5], ['Ninguna', 4]], max: 12, min: 0 },
    }), null, 'Entre los 20 encuestados, el perro es la mascota más común.', 'la barra del perro dice 11, el número más alto de la encuesta.', [
      ['abs', 'Todos los alumnos de 3.º A tienen mascota.', 'la barra «Ninguna» dice 4 alumnos.'],
    ]), 'c'],
  ];
  const L2_4 = [
    Q(D('Horas de sueño', ['mural', 'Mural de 5.º B', 'los alumnos de 5.º B', 'todo el colegio'], {
      o: ['Preguntamos a 25 alumnos de 5.º B cuántas horas durmieron anoche.'],
      barras: { t: 'Alumnos de 5.º B', items: [['Hasta 6', 5], ['7 u 8', 14], ['9 o más', 6]], max: 15, min: 0 },
    }), null, 'Más de la mitad durmió 7 u 8 horas',
    'durmieron 7 u 8 horas 14 de los 25 encuestados, y la mitad de 25 es 12,5.', [
      ['abs', 'Todos los alumnos del colegio duermen 7 u 8 horas', 'se preguntó a 25 alumnos de un aula, y 11 de ellos durmieron otra cantidad.'],
      ['mun', 'Los que durmieron poco se quedaron con el celular', 'la encuesta preguntó las horas de sueño, no el motivo.'],
    ]),
    Q(D('Tardanzas', ['mural', 'Mural de la dirección', 'la dirección', 'las familias'], {
      o: ['En mayo, el colegio cambió la hora de entrada.'],
      tabla: { cols: ['Mes', 'Tardanzas'], filas: [['Abril', '48'], ['Mayo', '30'], ['Junio', '21']] },
    }), null, 'Las tardanzas bajaron todos los meses, de abril a junio',
    'la tabla dice 48 tardanzas en abril, 30 en mayo y 21 en junio.', [
      ['cau', 'El cambio de hora hizo bajar las tardanzas', 'el cambio y la baja aparecen juntos; la tabla no mide que uno cause lo otro.'],
      ['ext', 'En julio habrá menos de 21 tardanzas', 'la tabla llega hasta junio: de julio no dice nada.'],
    ]),
    Q(D('Encuesta del recreo', ['mural', 'Mural de primaria', 'los alumnos de 6.º', 'todo el colegio'], {
      o: ['Preguntamos a 50 alumnos de primaria qué juegan en el recreo.'],
      barras: { t: 'Alumnos de primaria', items: [['Fútbol', 20], ['Vóley', 12], ['Ligas', 18]], max: 20, min: 0 },
    }), null, 'Ningún juego fue más nombrado que el fútbol',
    'la barra del fútbol dice 20 alumnos; las otras dos, 12 y 18.', [
      ['ext', 'En secundaria también se prefiere el fútbol', 'la encuesta se hizo solo en primaria.'],
      ['con', 'El vóley fue el juego más nombrado', 'la barra del vóley dice 12, el número más bajo.'],
    ]),
    Q(D('Peso de las mochilas', ['mural', 'Mural del club de Ciencias', 'el club de Ciencias', 'los alumnos'], {
      o: ['Pesamos las mochilas de 10 alumnos de cada grado.'],
      tabla: { cols: ['Grado', 'Más de 5 kg'], filas: [['1.º', '2 mochilas'], ['3.º', '4 mochilas'], ['5.º', '7 mochilas']] },
    }), null, 'En 5.º hubo más mochilas de más de 5 kg',
    'en 5.º pasaron de 5 kg 7 de las 10 mochilas; en 3.º, 4, y en 1.º, 2.', [
      ['mun', 'En 5.º pesan más porque llevan más cursos', 'la tabla cuenta mochilas, no cuántos cursos lleva cada grado.'],
      ['abs', 'Todas las mochilas de 5.º pasan de 5 kg', 'pasaron 7 de las 10 que se pesaron.'],
    ]),
    Q(D('Uso de la losa', ['mural', 'Losa deportiva del barrio', 'la junta vecinal', 'los vecinos'], {
      o: ['Contamos a las personas que usaron la losa en una semana de julio.'],
      tabla: { cols: ['Día', 'Personas'], filas: [['Lunes', '35'], ['Miércoles', '28'], ['Sábado', '90']] },
    }), null, 'Esa semana, el sábado fue el día con más gente',
    'la fila «Sábado» dice 90 personas, el número más alto de los tres días contados.', [
      ['abs', 'La losa se llena todos los sábados del año', 'se contó una sola semana de julio.'],
      ['cau', 'El sábado fue más gente porque ese día no hay clases', 'la junta contó personas, no por qué fueron.'],
    ]),
  ];
  const L3_4 = [
    Q(D('Encuesta sobre el celular', ['mural', 'Mural de 5.º de secundaria', 'la tutoría', 'los alumnos de 5.º'], {
      o: ['Encuestamos a 60 alumnos de 5.º de un colegio de Juliaca.'],
      barras: { t: 'Horas al día con el celular (alumnos)', items: [['Hasta 2', 15], ['3 o 4', 27], ['5 o más', 18]], max: 30, min: 0, nota: 'Datos de un caso ficticio.' },
    }), '¿Qué conclusión se sostiene con la encuesta?', 'Lo más común fue usarlo 3 o 4 horas',
    'la barra «3 o 4» dice 27 alumnos, el número más alto de las tres.', [
      ['abs', 'Todos los jóvenes de Juliaca usan el celular 3 horas', 'se encuestó a 60 alumnos de un solo colegio.'],
      ['ext', 'Los que lo usan 5 horas o más rinden menos', 'la encuesta no midió cómo rinde nadie.'],
      ['con', 'Más de la mitad lo usa 5 horas o más', 'la barra «5 o más» dice 18 de 60, menos de la tercera parte.'],
      ['cau', 'Usan tanto el celular porque no tienen otra distracción', 'la encuesta preguntó cuántas horas, no por qué.'],
    ]),
    Q(D('Dos sedes', ['mural', 'Mural de la academia', 'la academia', 'los postulantes'], {
      o: ['Resultados del último examen en las dos sedes de la academia.'],
      tabla: { cols: ['Sede', 'Postularon', 'Ingresaron'], filas: [['Puno', '80', '20'], ['Juliaca', '200', '40']], nota: 'Datos de un caso ficticio.' },
    }), null, 'Juliaca tuvo más ingresantes; Puno, una parte mayor',
    'ingresaron 40 de Juliaca y 20 de Puno; como parte, 20 de 80 es uno de cada cuatro, y 40 de 200, uno de cada cinco.', [
      ['base', 'Juliaca prepara mejor, porque tuvo más ingresantes', 'tuvo más ingresantes porque tuvo más postulantes: como parte, 40 de 200 es menos que 20 de 80.'],
      ['abs', 'En Puno siempre ingresa uno de cada cuatro postulantes', 'la tabla trae un solo examen.'],
      ['ext', 'En el próximo examen ingresarán más alumnos de Puno', 'la tabla habla del último examen: del próximo no dice nada.'],
      ['con', 'En la sede Puno ingresó la mitad de los postulantes', 'en Puno ingresaron 20 de 80, que es la cuarta parte.'],
    ]),
    Q(D('Lluvia y cosecha', ['mural', 'Local de la comunidad', 'la directiva', 'los comuneros'], {
      o: ['Anotamos la lluvia del año y la papa cosechada en la parcela comunal.', 'La lluvia va en milímetros (mm).'],
      tabla: { cols: ['Año', 'Lluvia', 'Papa'], filas: [['2022', '600 mm', '80 sacos'], ['2023', '450 mm', '60 sacos'], ['2024', '700 mm', '95 sacos']], nota: 'Datos de un caso ficticio.' },
    }), '¿Qué conclusión se sostiene con la tabla?', 'En esos tres años, a más lluvia hubo más cosecha',
    'el año de menos lluvia, 2023, dio menos papa, y el de más lluvia, 2024, dio más.', [
      ['cau', 'La lluvia es la causa de una buena cosecha', 'la tabla muestra que las dos subieron y bajaron juntas en esa parcela; no midió el abono, la semilla ni el riego.'],
      ['abs', 'Siempre que llueve más, se cosecha más papa', 'la tabla trae tres años de una sola parcela.'],
      ['ext', 'En 2025 se cosecharán más de 95 sacos', 'la tabla llega hasta 2024.'],
      ['con', 'El año de menos lluvia fue el de mayor cosecha de papa', 'el año de menos lluvia, 2023, dio 60 sacos, el número más bajo.'],
    ]),
    Q(D('Libros leídos', ['mural', 'Mural de la biblioteca del colegio', 'la biblioteca', 'los alumnos'], {
      o: ['Contamos los libros que cada aula leyó en el semestre.'],
      tabla: { cols: ['Aula', 'Libros'], filas: [['5.º A', '60'], ['5.º B', '45']] },
    }), '¿En qué aula leyó más libros cada alumno?', 'No se puede saber: falta el tamaño de las aulas',
    'la tabla da los libros de cada aula entera; para saber cuántos tocan a cada alumno falta el tamaño de las aulas.', [
      ['base', 'En 5.º A, porque el aula leyó 60 libros en el semestre', '60 es el total del aula; si tiene muchos más alumnos, a cada uno le tocan menos.'],
      ['inv', 'En 5.º B, porque el aula leyó menos', 'leer menos libros en total no dice cuántos leyó cada alumno.'],
      ['con', 'En las dos por igual', 'la tabla da 60 y 45 libros, y sin el tamaño de las aulas no se sabe cuánto tocó a cada alumno.'],
      ['ext', 'En 5.º A, porque tiene mejores lectores', 'la tabla cuenta libros, no qué tan buenos lectores son.'],
    ]),
    Q(D('Biblioteca de los sábados', ['mural', 'Mural de la biblioteca del colegio', 'la biblioteca', 'las familias'], {
      o: ['Desde agosto, la biblioteca abre también los sábados.', 'En agosto empezó además el plan lector del colegio.'],
      barras: { t: 'Visitas por mes', items: [['Julio', 200], ['Agosto', 320]], max: 350, min: 0, nota: 'Datos de un caso ficticio.' },
    }), 'Según el documento, ¿qué se infiere?', 'Las visitas subieron junto con dos cambios',
    'agosto dice 320 visitas contra 200 de julio, y en agosto empezaron el sábado abierto y el plan lector.', [
      ['cau', 'Las visitas subieron solo por abrir los sábados', 'ese mes empezó también el plan lector: con dos cambios a la vez, no se sabe cuánto pesó cada uno.'],
      ['ext', 'En septiembre las visitas pasarán de 400', 'el gráfico llega hasta agosto.'],
      ['con', 'En agosto hubo menos visitas que en julio', 'agosto dice 320, más que las 200 de julio.'],
      ['mun', 'En agosto se lee más porque hace frío', 'el documento no habla del clima ni de por qué se lee.'],
    ]),
  ];

  // «En el mundo» de la idea 4. Verificado (10 dic, búsqueda web: Wiley, DOI 10.1111/1467-9639.00013, y copias del
  // artículo): R. Matthews, «Storks Deliver Babies (p = 0.008)», Teaching Statistics 22(2), 2000, pp. 36-38: 17 países
  // de Europa, parejas de cigüeñas y nacimientos por año; la correlación da p = 0,008. Teaching Statistics es una
  // revista para profesores de estadística. La explicación por el tamaño del país se da como «una explicación más
  // simple», no como resultado del artículo (el artículo propone una variable de confusión como la superficie).
  const MUNDO_4 = {
    hecho: 'Las cigüeñas y los bebés de Europa',
    parrafos: [
      'En el año 2000, el investigador inglés Robert Matthews armó una tabla con diecisiete países de Europa. En una columna puso cuántas parejas de cigüeñas anidan en cada país; en otra, cuántos bebés nacen allí cada año.',
      'Los dos números iban juntos: en general, los países con más cigüeñas tenían más nacimientos. Matthews publicó la tabla con un título en broma, «Las cigüeñas traen a los bebés», en una revista para profesores de estadística. Hay una explicación más simple: un país grande tiene más campo para los nidos y también más gente.',
    ],
    pregunta: {
      texto: '¿Qué conclusión se sostiene con la tabla de Matthews?',
      opciones: [
        { id: 'c', texto: 'En general, los países con más cigüeñas tenían más nacimientos', correcta: true },
        { id: 'e1', texto: 'Las cigüeñas hacen que nazcan más bebés', error: 'RV47', siFuera: 'Es cierto que las dos cosas aparecen juntas, pero la tabla solo las pone lado a lado: nadie midió que una cause la otra, y el tamaño del país puede explicar las dos.' },
        { id: 'e2', texto: 'En todo el mundo, donde hay cigüeñas nacen más bebés', error: 'RV11', siFuera: 'Bien que buscaste apoyo en el documento, pero la tabla trae diecisiete países de Europa: pasar de ellos a todo el mundo va más lejos que los datos.' },
      ],
      porque: 'La tabla muestra que los dos números van juntos en esos diecisiete países. Poner una causa entre ellos ya es ir más lejos.',
    },
    fuente: 'R. Matthews, «Storks Deliver Babies», Teaching Statistics, vol. 22, n.º 2 (2000), pp. 36-38.',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'A', 'C', 'A', 'B'], ['C', 'D', 'E', 'A', 'B'], 30, RES_4, AHORA_4);
  const conclusion = {
    id: 'conclusion',
    titulo: 'Lo que los datos permiten decir',
    pregunta: '¿Hasta dónde llega una conclusión sacada de una tabla o un gráfico?',
    temas: ['Infografías', 'Tablas y cuadros', 'Gráficos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La encuesta de 5.º A', texto: 'Los alumnos de 5.º A hicieron una encuesta en su aula y pegaron el resultado en su mural, para que lo vea todo el colegio. Arriba dice a quiénes preguntaron; abajo, las barras cuentan las respuestas.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(ENCUESTA), estado: {} } },
        { titulo: 'De los datos a una conclusión', texto: 'Con una tabla o un gráfico delante, uno saca conclusiones: frases que dicen qué muestran los datos. Algunas dicen justo lo que se midió. Otras dicen un poco más, y ese poco más ya no está en los datos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una conclusión con el control y compárala con el mural. Fíjate en dos cosas: a quiénes se preguntó y qué se les preguntó. La lectura dirá si la conclusión se queda ahí o sigue de largo.' },
      ],
    },
    actividad: 'Probar cuatro conclusiones contra la encuesta que 5.º A pegó en su mural.',
    aprendizaje: 'De unos datos se sostiene lo que se midió; agregar una causa, pasar del grupo a todos o anunciar lo que vendrá va más lejos.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'La directiva de la cooperativa pegó este mural. ¿Qué conclusión se sostiene con sus datos?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { cb1: 'f', cb2: 'f', c1: 'o', c2: 'o' }, fondo: true }, 'Coincide: lo medido es la cosecha de los dos años; la causa nadie la midió.'),
    mira: {
      haz: ['Lee la 1', 'Lee la 2', 'Mira hasta dónde llega'],
      datos: figDoc(RIEGO),
      voz: 'Juntos no quiere decir que uno cause lo otro.',
      pasos: [
        { estado: { marcas: { sb1: 'i', sb2: 'f' }, fondo: true, nuevo: ['sb1', 'sb2'] }, texto: 'Las barras dicen 30 sacos en 2024 y 42 en 2025. Eso es lo que se midió, y alcanza para una conclusión: en 2025 se cosechó más.',
          ecuacion: [justo('42 sacos'), ' es más que ', cubre('30 sacos')] },
        { estado: marcar(['s1'], 'o', { nuevo: ['s1'] }), texto: 'El párrafo cuenta que en 2025 se estrenó el riego por goteo. Riego nuevo y más cosecha aparecen juntos, y es fácil pensar que uno causó lo otro.',
          ecuacion: [prop('riego nuevo'), ' junto a ', prop('más cosecha')] },
        { estado: marcar(['s1', 's2'], 'o', { nuevo: ['s2'] }), texto: 'Pero el mismo párrafo dice que ese año también llovió más. Con dos cambios a la vez, los datos no dicen cuál hizo crecer la cosecha: quizá uno, quizá los dos.',
          ecuacion: [prop('dos cambios juntos'), ' → ', prop('la causa no se sabe')] },
        { estado: marcar(['sb1', 'sb2'], 'f'), texto: 'Tampoco se sostiene hablar de todas las parcelas, porque se midió una sola, ni de 2026, porque el gráfico termina en 2025. Los datos llegan hasta donde se midió.',
          ecuacion: [cubre('una parcela, dos años'), ' → ', justo('hasta ahí llegan')] },
      ],
    },
    regla: {
      texto: 'De una tabla o un gráfico se sostiene lo que sus datos muestran, dicho tal como se midió. Una conclusión va más lejos cuando agrega una causa a dos hechos que solo aparecen juntos, cuando pasa del grupo medido a todos o cuando anuncia lo que vendrá. Y choca cuando dice lo contrario de un dato.',
      ecuacion: [cubre('lo medido, tal como se midió'), ' → ', justo('se sostiene')],
      voz: '¿Qué se midió, y a quiénes?',
      condicion: 'el documento dice qué se midió y a quiénes; si no lo dice, ni la conclusión más prudente tiene dónde apoyarse.',
      dibujo: fig(figDoc(RIEGO), marcar(['sb1', 'sb2'], 'f')),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // Ningún ejemplo trae la respuesta de una predicción (ni el bus de las 8:30, ni la sección que aprobó una parte
  // mayor, ni los visitantes de la feria, ni la cosecha de habas).
  const G_1 = [
    { termino: 'texto discontinuo', def: 'Texto que da su información en tablas, gráficos, listas o mapas, y no en párrafos seguidos.',
      simple: 'Un texto que no se lee de corrido: se busca en él.',
      ejemplos: ['El horario de clases es un texto discontinuo.', 'Una boleta de pago se lee por casillas, no por párrafos.', 'Un cuento es lo contrario: un texto continuo, que se lee de corrido.'],
      formas: ['texto discontinuo', 'textos discontinuos'], ver: ['tabla'] },
    { termino: 'tabla', def: 'Cuadro de filas y columnas: cada dato está en el cruce de una fila con una columna.',
      simple: 'Un cuadro con casillas para buscar datos.',
      ejemplos: ['La lista de precios de una pollería es una tabla.', 'En la tabla de posiciones de un campeonato, cada fila es un equipo.', 'Una tabla sin encabezados no se puede leer.'],
      formas: ['tabla', 'tablas'], ver: ['encabezado', 'nota al pie'] },
    { termino: 'encabezado', def: 'Primera casilla de una columna o de una fila: dice qué datos hay en ella y en qué unidad.',
      simple: 'El nombre que lleva cada columna arriba.',
      ejemplos: ['El encabezado «Costo» avisa que debajo hay precios.', 'En «Peso (kg)», el encabezado da también la unidad: kilos.', 'Dos columnas de números se distinguen por su encabezado.'],
      formas: ['encabezado', 'encabezados'], ver: ['tabla'] },
    { termino: 'nota al pie', def: 'Aclaración escrita debajo de una tabla o de un gráfico; un asterisco (*) señala a qué dato se refiere.',
      simple: 'La letra chica de abajo, que cambia o limita un dato.',
      ejemplos: ['«* Solo con carné» es una nota al pie.', 'Un precio con asterisco manda a leer la nota al pie.', 'Una nota al pie también puede decir de dónde salen los datos.'],
      formas: ['nota al pie', 'notas al pie'], ver: ['tabla'] },
  ];
  const G_2 = [
    { termino: 'gráfico de barras', def: 'Dibujo en que cada dato es una barra; su largo es fiel al dato si el eje sale de cero.',
      simple: 'Un dibujo que muestra cantidades con barras.',
      ejemplos: ['Un gráfico de barras puede mostrar los goles de cada equipo.', 'En un gráfico de barras, la barra más larga es el dato mayor, si el eje sale de cero.', 'Los noticieros usan gráficos de barras para comparar precios.'],
      formas: ['gráfico de barras', 'gráficos de barras', 'gráfico', 'gráficos'], ver: ['eje', 'porcentaje'] },
    { termino: 'eje', def: 'Línea con números de la que salen las barras de un gráfico; dice desde qué número se dibujan.',
      simple: 'La línea con números de un gráfico.',
      ejemplos: ['Si el eje sale de cero, una barra de 40 mide el doble que una de 20.', 'Un eje que sale de 50 deja muy corta la barra de 52.', 'Antes de comparar barras, se mira el primer número del eje.'],
      formas: ['eje', 'ejes'], ver: ['gráfico de barras'] },
    { termino: 'porcentaje', def: 'Parte de un grupo, dicha como cuántos de cada 100; se escribe con el signo %.',
      simple: 'Cuántos de cada cien.',
      ejemplos: ['Si 10 de 20 alumnos usan lentes, el porcentaje es 50 %.', 'Un 25 % es uno de cada cuatro.', 'Un porcentaje sin su grupo no dice cuántos son: 50 % de 4 alumnos son 2.'],
      formas: ['porcentaje', 'porcentajes'], ver: ['gráfico de barras'] },
  ];
  const G_3 = [
    { termino: 'texto mixto', def: 'Texto que junta un párrafo con una tabla o un gráfico; las dos partes se completan.',
      simple: 'Un párrafo y una figura que se leen juntos.',
      ejemplos: ['Un afiche con una explicación y una tabla de horarios es un texto mixto.', 'En un texto mixto, la cifra suele estar en la figura.', 'El recibo de luz es un texto mixto: trae frases y un gráfico del consumo.'],
      formas: ['texto mixto', 'textos mixtos'], ver: ['infografía', 'texto discontinuo'] },
    { termino: 'infografía', def: 'Texto mixto que explica un tema con título, textos breves, cifras, gráficos y dibujos.',
      simple: 'Una lámina que explica algo con poco texto y muchas figuras.',
      ejemplos: ['Una infografía del ciclo del agua trae flechas, dibujos y frases cortas.', 'Los periódicos usan infografías para explicar un partido o un censo.', 'En una infografía, el título dice el tema, y las cifras, el detalle.'],
      formas: ['infografía', 'infografías'], ver: ['texto mixto'] },
  ];
  const G_4 = [
    { termino: 'conclusión', def: 'Frase que dice qué muestran unos datos; se sostiene si no dice más de lo que se midió.',
      simple: 'Lo que se saca en limpio de unos datos.',
      ejemplos: ['De «12 de 20 prefieren vóley» sale una conclusión: más de la mitad lo prefiere.', 'Una conclusión se escribe como una frase corta, que otro puede comparar con los datos.', 'Dos personas pueden sacar conclusiones distintas de un gráfico; solo vale la que los datos sostienen.'],
      formas: ['conclusión', 'conclusiones'], ver: ['encuesta'] },
    { termino: 'encuesta', def: 'Conjunto de preguntas que se hace a un grupo de personas para contar sus respuestas.',
      simple: 'Preguntarle lo mismo a muchas personas y contar qué responden.',
      ejemplos: ['Una encuesta a 30 alumnos dice qué piensan esos 30, no todo el colegio.', 'Antes de leer una encuesta, se mira a quiénes se preguntó.', 'Los censos son encuestas que intentan llegar a toda la población.'],
      formas: ['encuesta', 'encuestas', 'encuestados', 'encuestadas'], ver: ['conclusión'] },
  ];

  // Palabras de la mesa del mapa (no las estrena ninguna idea: solo salen en el laboratorio y en el glosario).
  const G_MAPA = [
    { termino: 'curva de nivel', def: 'Línea de un mapa que une los puntos que están a la misma altitud.',
      simple: 'Una línea que, si la caminas, no sube ni baja.',
      ejemplos: ['Si las curvas van juntas, el terreno es empinado.', 'Si van separadas, el terreno es suave.', 'La orilla de una laguna quieta tiene la forma de una curva de nivel.'],
      formas: ['curva de nivel', 'curvas de nivel'], ver: ['cota'] },
    { termino: 'cota', def: 'Número que dice, en un mapa, la altitud de un punto o de una curva.',
      simple: 'El número que dice a qué altitud está un punto.',
      ejemplos: ['Una curva con el número 4000 pasa por puntos que están a 4000 m.', 'La cota de una cumbre se escribe junto a su punta.', 'Sin cota, solo se sabe entre qué curvas está un punto.'],
      formas: ['cota', 'cotas'], ver: ['curva de nivel'] },
  ];

  // La historia. Verificado (10 dic, búsqueda web: marcos de lectura de PISA en oecd.org y la guía del Minedu): desde
  // PISA 2000, el marco de lectura separa los textos por su formato en continuos (prosa en párrafos) y discontinuos
  // (tablas, gráficos, formularios, horarios), y después agregó los mixtos.
  const HISTORIA = {
    texto: 'En el año 2000, la prueba internacional PISA empezó a medir cómo leen los jóvenes de quince años. Separó los textos en continuos, que van en párrafos, y discontinuos, como las tablas, los gráficos y los horarios. Leer una tabla también es leer.',
    pregunta: '¿Leer un horario cuenta como leer?',
    fuente: { titulo: 'Minedu, Guía informativa PISA 2022: Lectura (formatos de texto)', url: 'https://infopisa.sistemasumc.com/lectura.html' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos, más «El eje libre» ----------
  const guarda = (val, g, fn) => [val, ...g].some(fn);
  const mesaTabla = Object.assign({ id: 'tabla', titulo: 'La tabla de talleres', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Busca a qué hora empieza el taller que no cuesta nada.', logrado: val => val.f === 3 && val.c === 'hora', bien: 'Ajedrez es el gratuito, y su fila dice 15:00.' },
      { texto: 'Busca el costo del último taller del día.', logrado: val => val.f === 4 && val.c === 'costo', bien: 'El de las 17:00 es Dibujo: S/ 12.' },
      { texto: 'Guarda la hora y el costo de un mismo taller.', logrado: (val, g) => g.some(x => x.f === val.f && x.c !== val.c),
        bien: 'Una misma fila, dos columnas: dos datos distintos del mismo taller.' },
    ] });
  const mesaClave = Object.assign({ id: 'clave', titulo: 'El gráfico de la cooperativa', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Haz que la barra de Juliaca mida cuatro veces la de Puno.', logrado: val => val.min === 80, bien: 'Con el eje desde 80 t: los números siguen en 88 t y 82 t.' },
      { texto: 'Deja el eje a medio camino: que exagere, pero menos.', logrado: val => val.min === 60, bien: 'Con el eje desde 60 t, los largos ya exageran un poco.' },
      { texto: 'Guarda el mismo gráfico con dos ejes distintos.', logrado: (val, g) => g.some(x => x.min !== val.min),
        bien: 'Mismos números, dos imágenes: solo cambió desde dónde sale el eje.' },
    ] });
  // «El eje libre» (de la versión anterior, con la paleta de lectura): el eje empieza donde quieras (de 0 a 80, de 2 en
  // 2) y también cambia lo que vendió Juliaca. Se agarran las dos puntas: la de Puno (82 t, fija) mueve el inicio del
  // eje; la de Juliaca, su valor. Cuentas: cuánto más larga se ve (seVeL) y cuánto más es (pct), con los números de val.
  const RB = () => Kit.piezas['rv-barras'];
  const pct = (a, b) => (100 * a) / b;
  const seVeL = (a, b, min) => (b - min) / (a - min);
  const minPara = (d, v, x) => { const L = RB().disponer(d), r = (x - L.x0) / (L.x1 - L.x0); return r >= 0.999 ? d.max : (v - r * d.max) / (1 - r); };
  const DENTRO = 10;
  const punta = (d, id) => { const p = RB().extremo(d, id); return { x: p.x - DENTRO, y: p.y }; };
  const libre = (min, j) => ({ titulo: 'Quinua vendida en 2025', barras: [{ id: 'p', nombre: 'Puno', valor: 82 }, { id: 'j', nombre: 'Juliaca', valor: j }], min, max: 100, unidad: ' t', fuente: 'Datos de un caso ficticio' });
  const mesaEje = {
    id: 'eje-libre', titulo: 'El eje libre', pieza: 'rv-barras',
    consigna: 'La punta de Puno mueve el inicio del eje; la de Juliaca, su venta. Compara lo que se ve con lo que es.',
    voz: 'Mira el número donde empieza el eje.',
    controles: [
      { id: 'min', etiqueta: 'Eje desde', color: 'c-o', min: 0, max: 80, paso: 2, inicio: 0, unidad: 't', decimales: 0 },
      { id: 'j', etiqueta: 'Juliaca', color: 'c-i', min: 83, max: 100, paso: 1, inicio: 88, unidad: 't', decimales: 0 },
    ],
    dibujo: val => ({ datos: libre(val.min, val.j), estado: { marcas: { j: 'i', p: 'i' } } }),
    lectura: val => ['Eje desde ', prop(`${f(val.min)} t`), ': se ve ', prop(`${f(seVeL(82, val.j, val.min), 2)} veces`), '; es ', cubre(`${f(pct(val.j - 82, 82), 1)} %`), ' más'],
    arrastres: [
      { id: 'puno', etiqueta: 'punta de la barra de Puno (mueve el inicio del eje)', color: 'c-o',
        donde: val => punta(libre(val.min, val.j), 'p'),
        mover: (pt, val) => ({ min: minPara(libre(val.min, val.j), 82, pt.x + DENTRO) }) },
      { id: 'juliaca', etiqueta: 'punta de la barra de Juliaca', color: 'c-i',
        donde: val => punta(libre(val.min, val.j), 'j'),
        mover: (pt, val) => ({ j: RB().valorEn(libre(val.min, val.j), pt.x + DENTRO) }) },
    ],
    invitaciones: [
      { texto: 'Haz que Juliaca se vea al menos tres veces más larga que Puno.',
        logrado: val => seVeL(82, val.j, val.min) >= 3,
        bien: 'Se ve el triple, pero los números escritos siguen diciendo cuánto es de verdad.' },
      { texto: 'Haz que Juliaca se vea justo el doble de larga que Puno.',
        logrado: val => Math.abs(seVeL(82, val.j, val.min) - 2) < 1e-9,
        bien: 'El doble a la vista, aunque Juliaca vende apenas un poco más. Revisa el eje.' },
      { texto: 'Pon Juliaca en 100 t y deja la imagen fiel a los datos.',
        logrado: val => val.j === 100 && val.min === 0,
        bien: 'Con el eje en cero, el largo de cada barra dice lo mismo que su número.' },
      { texto: 'Guarda dos casos con la misma venta de Juliaca que se vean muy distintos.',
        logrado: (val, guardados) => guardados.some(g => g.j === val.j && g.min !== val.min && Math.abs(seVeL(82, g.j, g.min) - seVeL(82, val.j, val.min)) >= 0.5),
        bien: 'Mismos datos, dos imágenes. Lo único que cambió fue dónde empieza el eje.' },
      // Viene de «El gráfico de la cooperativa» (id «clave»), la mesa que salió de la lista (auditoría del 22 dic 2026):
      // era el único matiz que esta mesa no pedía. Va al final porque los retos logrados se guardan por número. Con el
      // eje desde 60 t, Juliaca se ve (j − 60) ÷ 22 veces Puno: más que j ÷ 82 y menos que (j − 80) ÷ 2, para toda venta
      // de 83 t a 100 t.
      { texto: 'Deja el eje a medio camino, desde 60 t: que exagere, pero menos.',
        logrado: val => val.min === 60,
        bien: 'Desde 60 t la diferencia se agranda, pero menos que desde 80 t.' },
    ],
  };
  const mesaBoletin = Object.assign({ id: 'texto-y-grafico', titulo: 'El boletín de la biblioteca', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Busca la afirmación que sostiene el párrafo sin ayuda del gráfico.', logrado: val => val.a === 'B', bien: 'La B: que abrió por las tardes lo dice la oración 1.' },
      { texto: 'Busca la afirmación que ninguna parte del boletín sostiene.', logrado: val => val.a === 'D', bien: 'La D: el párrafo nombra a 5.º, pero nadie da su cifra.' },
      { texto: 'Guarda una afirmación del párrafo y otra del gráfico.', logrado: (val, g) => guarda(val, g, x => x.a === 'A') && guarda(val, g, x => x.a === 'B'),
        bien: 'La B cuenta un hecho; la A da una cifra. Cada parte trae lo suyo.' },
    ] });
  const mesaEncuesta = Object.assign({ id: 'conclusion', titulo: 'La encuesta de 5.º A', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Busca la conclusión que habla de algo que nadie midió.', logrado: val => val.c === 'C', bien: 'La C: la encuesta no preguntó dónde vive nadie.' },
      { texto: 'Busca la conclusión que choca con una barra.', logrado: val => val.c === 'D', bien: 'La D: a pie llegan 22 alumnos, y en combi, 12.' },
      { texto: 'Guarda la conclusión que se sostiene y la que pasa a todo el colegio.', logrado: (val, g) => guarda(val, g, x => x.c === 'A') && guarda(val, g, x => x.c === 'B'),
        bien: 'La A se queda en 5.º A; la B pasa a todo el colegio.' },
    ] });

  // La mesa 3D (Mesa 7, 22 dic 2026; docs/3d.md): un mapa con curvas de nivel que se levanta y se vuelve relieve, y el
  // plano de una casa que se vuelve maqueta. El terreno, las curvas y el juicio de cada frase salen de nucleo/mapa3d.js
  // (pieza rv-mapa-3d). La lectura separa tres cosas: lo que el mapa dice, lo que choca con él y lo que no trae.
  const mapa = val => { const m = typeof module === 'object' && module.exports ? require('../../../nucleo/mapa3d.js') : self.Mapa3D; return m.escena(val); };
  const juicio = q => ({ dice: justo(`El ${q} lo dice`), choca: prop(`Choca con el ${q}`), nodice: prop(`El ${q} no lo dice`) });
  const JUICIO = { mapa: juicio('mapa'), casa: juicio('plano') };
  const mesaMapa = {
    id: 'mapa-3d', titulo: 'Del mapa al terreno', pieza: 'rv-mapa-3d',
    consigna: 'Son lugares inventados. El mapa con curvas de nivel se levanta solo: gíralo y compara cada frase con él. Personas y pueblo van agrandados.',
    voz: 'Pausa el mapa a mitad de camino y mira sus curvas.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'cerro', texto: 'Cerro' }, { valor: 'quebrada', texto: 'Quebrada' }, { valor: 'cumbres', texto: 'Dos cumbres' }, { valor: 'casa', texto: 'Casa' }, { valor: 'corte', texto: 'Corte A–B' }], inicio: 'cerro' },
      { id: 'frase', etiqueta: 'Frase', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'A' },
      { id: 'p', etiqueta: 'Recorrido', min: 0, max: 100, paso: 2, inicio: 30, unidad: '%', decimales: 0 },
      { id: 'alza', etiqueta: 'Levantar', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 25, modo: 'rebota' } },
    ],
    dibujo: val => ({ datos: mapa(val).datos, estado: {} }),
    lectura: val => { const r = mapa(val); return [JUICIO[val.caso === 'casa' ? 'casa' : 'mapa'][r.veredicto], `: ${r.porque}`]; },
    invitaciones: [
      { texto: 'En el cerro, busca la frase que el mapa no puede responder.', logrado: val => val.caso === 'cerro' && mapa(val).veredicto === 'nodice',
        bien: 'El mapa dice que la cumbre pasa de 4150 m. Cuánto más, no lo dice.', pista: 'Una frase puede sonar exacta y no estar en el mapa.' },
      { texto: 'En el cerro, lleva a la persona más arriba de la última curva.', logrado: val => val.caso === 'cerro' && mapa(val).entre[0] === 4150,
        bien: 'Ahí el mapa solo afirma que pasas de 4150 m y no llegas a 4200 m.', pista: 'Mueve el recorrido hasta que su rótulo empiece en 4150 m.' },
      { texto: 'Busca desde dónde las dos cumbres se ven igual de altas.', logrado: val => { if (val.caso !== 'cumbres') return false; const a = mapa(val).angulos; return Math.abs(a.oeste - a.este) < 1; },
        bien: 'Siempre tienen la misma cota; que se vean iguales depende de dónde estás.', pista: 'Elige «Dos cumbres» y mueve el recorrido hasta que los grados casi coincidan.' },
      { texto: 'En la casa, busca lo que la maqueta muestra y el plano no dice.', logrado: val => val.caso === 'casa' && val.frase === 'B',
        bien: 'El plano da el largo y el ancho. El alto lo puso quien armó la maqueta.', pista: 'Baja la maqueta al 0 %: ¿qué dato desaparece?' },
      { texto: 'En el corte, haz verdadera la frase de la laguna.', logrado: val => val.caso === 'corte' && val.frase === 'A' && mapa(val).veredicto === 'dice',
        bien: 'La misma frase pasó de falsa a verdadera: dependía de dónde pasa la línea.', pista: 'Mira en la hoja dónde está el azul y corre la línea A–B hasta ahí.' },
      { texto: 'Guarda, de dos lugares distintos, una frase que el mapa no responde.', logrado: (val, g) => mapa(val).veredicto === 'nodice' && g.some(x => x.caso !== val.caso && mapa(x).veredicto === 'nodice') && g.some(x => x.caso === val.caso && x.frase === val.frase),
        bien: 'Quién vive, de qué está hecho o cuánta agua lleva: eso no está en las curvas.', pista: 'Busca frases sobre algo que no se dibuja, guarda una y cambia de lugar.' },
    ],
  };

  return {
    unidad: 'razonamiento-verbal.textos-discontinuos',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/nucleo/kit/piezas/rv-barras.js', '/nucleo/mapa3d.js', '/nucleo/kit/piezas/rv-mapa-3d.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/textos-discontinuos.js'],
    // La unidad no usa letras de fórmula: las filas, las barras y las oraciones se nombran con palabras, y los signos
    // «*» y «%» se dicen en la idea que los estrena (nota al pie y porcentaje, en el glosario).
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4, ...G_MAPA],
    // Caben 5 mesas: para que entre la del mapa sale de la lista «clave» (mesaClave), que repite el juego de la idea 2 y
    // cuyo gesto, mover el inicio del eje, está completo en «eje-libre». Para devolverla, basta agregarla aquí y abajo.
    laboratorio: [mesaMapa, mesaTabla, mesaEje, mesaBoletin, mesaEncuesta],
    // A qué idea pertenece cada mesa. «tabla», «texto-y-grafico» y «eje-libre» conservan su id (la primera y la segunda,
    // con el juego nuevo de su idea); «conclusion» y «mapa-3d» son nuevas.
    laboratorioIdeas: {
      tabla: ['tabla'],
      'mapa-3d': ['conclusion'],
      'eje-libre': ['escala'],
      'texto-y-grafico': ['texto-y-grafico'],
      conclusion: ['conclusion'],
    },
    ideas: [tablaIdea, escala, mixtos, conclusion],
  };
});
