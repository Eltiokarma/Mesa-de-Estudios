/*
 * Teoría de «Textos argumentativos, dialécticos y debate» (razonamiento-verbal.textos-argumentativos-y-dialecticos).
 * Molde: docs/teoria.md y docs/molde-unidad.md. Se rehace por el contrato «se entiende sin profesor» (etapa 18,
 * docs/plan-calidad.md §7), con docs/etapa18/propuesta-razonamiento-verbal.textos-argumentativos-y-dialecticos.md como
 * guion (Gerson delegó el criterio y revisa después):
 *   1. tesis-razones              «La tesis y sus razones»          rehecha (conserva su id)
 *   2. objecion-y-respuesta       «La objeción y su respuesta»      nueva
 *   3. cuestion-y-posturas        «Dos autores, una cuestión»       rehecha (conserva su id)
 *   4. tesis-antitesis-sintesis   «Tesis, antítesis y síntesis»     rehecha (conserva su id)
 * Pide «Tema e idea principal» y «Tipología textual» (usa «tema», «idea principal» y «texto argumentativo» sin volver a
 * explicarlos). «Concesión» la define Conectores; «síntesis» va como término local (sentido dialéctico).
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen, un manual ni una lectura de autor. San Marcos pregunta sobre todo,
 * con dos textos A y B, «¿cuál es el eje de la controversia?», «¿qué sostiene el autor B?» y «¿en qué coinciden?»; los
 * niveles 3 siguen esa forma.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: separar la tesis de sus razones y del tema; separar lo que el autor cita o concede de lo que defiende;
 *   decir qué pregunta discuten dos textos y en qué coinciden; reconocer una síntesis que recoge algo de cada lado.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: toca una oración y ve a cuál apoya o quién la dice; elige una pregunta y ve qué respondería
 *   cada texto; prueba un cierre y ve qué recoge de cada lado.
 *   Orden de atención: 1.º el texto en su soporte · 2.º la oración, la pregunta o el cierre marcados · 3.º la lectura.
 *   Estados: lo que apoya o se comparte (turquesa) · lo que engaña o choca (naranja) · lo que se busca (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): lo que apoya, se concede o se comparte, i
 * (turquesa); lo citado para responderlo, la oración que parece mandar, lo que choca o el cierre que no sirve, o
 * (naranja); la tesis, la respuesta del autor, la cuestión o la síntesis, f (violeta). Las marcas van como fondo de la
 * oración entera (estado.fondo de rv-soporte). Sin verde ni carmín (la versión anterior los usaba en las ideas; las
 * mesas del laboratorio, que no se tocan en la etapa 18, los conservan). Lo comprueba
 * textos-argumentativos-y-dialecticos.test.js.
 * Códigos (contenido/razonamiento-verbal/codigos.json): RV1, RV2, RV4, RV7, RV11, RV34, RV42, RV53, RV59, RV60, RV61,
 * RV62, RV65, RVR3 y los nuevos RVB1 a RVB8 (hipótesis, etapa 18). El RVD5 de la versión anterior era de Definiciones.
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, y cada trampa es de una familia de error (FAM) con
 * su código. El código comprueba lo que se puede comprobar sin leer: que una trampa que generaliza trae una palabra
 * absoluta que el texto no tiene, que dos trampas de una pregunta no comparten familia ni código, y los topes. La clave
 * de cada pregunta se revisó aparte, en la prueba de la unidad, con un juez escrito leyendo los textos (no usa estas
 * funciones).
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
  const falla = m => { throw new Error(`textos-argumentativos: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const min1 = s => s.replace(/^./, c => c.toLowerCase());
  const palabras = s => Kit.palabras(s);
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (m, extra) => Object.assign({ marcas: m, fondo: true }, extra || {});

  // ---------- Los textos: uno (T) o dos que discuten (AB), en su soporte ----------
  // T(nombre, [soporte, lugar, de, para], oraciones): un texto con título, firma y destinatario.
  // AB(nombre, [soporte, lugar, para], [deA, oracionesA], [deB, oracionesB]): dos textos de un debate, «Texto A» y
  // «Texto B», cada uno con quien lo firma. Las oraciones se numeran dentro de cada texto (ids s1…, o a1… y b1…).
  const SOPORTES = ['mural', 'puerta', 'cartel', 'folleto', 'cuaderno', 'mensaje', 'simulacro'];
  function T(nombre, meta, o) {
    const [soporte, lugar, de, para] = meta;
    if (!SOPORTES.includes(soporte)) falla(`«${nombre}»: soporte ${soporte}`);
    if (!o.length || o.some(t => !/[.!?]$/.test(t))) falla(`«${nombre}»: oraciones`);
    return { nombre, soporte, lugar, de, para, hojas: [{ pre: 's', o }] };
  }
  function AB(nombre, meta, a, b) {
    const [soporte, lugar, para] = meta;
    if (!SOPORTES.includes(soporte)) falla(`«${nombre}»: soporte ${soporte}`);
    return { nombre, soporte, lugar, para, ab: true, hojas: [{ pre: 'a', titulo: 'Texto A', de: a[0], o: a[1] }, { pre: 'b', titulo: 'Texto B', de: b[0], o: b[1] }] };
  }
  // Todo lo que el texto escribe (para saber qué palabras trae).
  const todoDoc = d => [d.nombre, ...d.hojas.flatMap(h => h.o)].join(' ');
  const oracionesDe = h => h.o.map((t, k) => ({ id: `${h.pre}${k + 1}`, t }));
  // El texto en su soporte. Un texto solo lleva su título, quién lo firma y para quién; un debate, el título arriba
  // (en el rótulo del soporte) y cada texto con su firma.
  function figDoc(doc, frase) {
    const hojas = doc.ab
      ? doc.hojas.map((h, k) => Object.assign({ id: `h${h.pre}`, titulo: h.titulo, de: h.de, oraciones: oracionesDe(h) }, k === 0 && doc.para ? { para: doc.para } : {}))
      : [Object.assign({ id: 'hs', titulo: doc.nombre, oraciones: oracionesDe(doc.hojas[0]) }, doc.de ? { de: doc.de } : {}, doc.para && doc.soporte !== 'mensaje' ? { para: doc.para } : {})];
    // El rótulo de arriba es solo el lugar (cierre, 23 dic: «lugar · título» pasaba de 40 letras y salía cortado en
    // el celular; el título ya va en el enunciado).
    return Object.assign({ nombre: doc.nombre, soporte: doc.soporte, lugar: doc.lugar, hojas }, frase ? { frase } : {});
  }
  // La hoja del simulacro: el texto (o los dos) y, si se pide, la pregunta con sus alternativas al pie.
  function simDoc(numero, doc, alts, pregunta) {
    const hojas = doc.ab
      ? doc.hojas.map((h, k) => ({ id: `h${h.pre}`, titulo: k === 0 ? `${doc.nombre} · Texto A` : 'Texto B', de: h.de, oraciones: oracionesDe(h) }))
      : [Object.assign({ id: 'hs', titulo: `${doc.lugar} · ${doc.nombre}`, oraciones: oracionesDe(doc.hojas[0]) }, doc.de ? { de: doc.de } : {}, doc.para ? { para: doc.para } : {})];
    return { nombre: doc.nombre, soporte: 'simulacro', numero, hojas, pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }

  // ---------- Las trampas: familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí: «abre, pero por»). trampa: por qué tienta (la
  // frase de «La trampa» de un ejemplo de nivel 2). Ningún `por` lleva otro «pero».
  const FAM = {
    tema: { cod: 'RV65', abre: 'Bien que buscaste de qué trata el texto', trampa: 'nombra el asunto del texto; pero no dice qué sostiene el autor sobre él.' },
    razon: { cod: 'RV42', abre: 'Es cierto que el autor dice eso', trampa: 'es una oración del autor; pero apoya a otra: responde «¿por qué?».' },
    inicio: { cod: 'RV4', abre: 'Es cierto que el texto empieza por ahí', trampa: 'es la primera oración; pero presenta el caso: no es lo que el autor pide aceptar.' },
    abs: { cod: 'RV11', abre: 'Bien que fuiste a lo que dice el texto', trampa: 'parte de lo que dice el texto; pero lo estira a todos, a siempre o a nadie.' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría pensarse', trampa: 'suena a algo que el autor diría; pero el texto no lo dice.' },
    circ: { cod: 'RVB1', abre: 'Bien que fuiste a lo que defiende el autor', trampa: 'repite lo que el autor defiende con otras palabras; pero no dice por qué.' },
    det: { cod: 'RV1', abre: 'Es cierto que eso está en el texto', trampa: 'está en el texto; pero es un detalle que no apoya lo que se defiende.' },
    inv: { cod: 'RVR3', abre: 'Bien que uniste dos ideas del texto', trampa: 'junta dos ideas del texto; pero al revés.' },
    obj: { cod: 'RV53', abre: 'Es cierto que esa idea está en el texto', trampa: 'está escrita en el texto; pero el autor la cita para responderla: no es suya.' },
    conc: { cod: 'RVB2', abre: 'Es cierto que el autor acepta eso', trampa: 'el autor lo acepta; pero de paso, antes de su tesis: no es lo que defiende.' },
    niega: { cod: 'RVB3', abre: 'Bien que viste que eso no es su tesis', trampa: 'no es su tesis; pero el autor tampoco lo rechaza: lo acepta.' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste inventar', trampa: 'parece prudente; pero el texto sí lo dice.' },
    uno: { cod: 'RV60', abre: 'Bien que fuiste a lo que se discute', trampa: 'es lo que responde un solo texto; pero la cuestión es la pregunta que responden los dos.' },
    gen: { cod: 'RV2', abre: 'Es cierto que los dos textos tocan eso', trampa: 'abarca a los dos textos; pero es tan amplio que ahí cabría otro debate.' },
    esp: { cod: 'RV1', abre: 'Es cierto que eso aparece en el debate', trampa: 'aparece en un texto; pero es un detalle o una razón, no lo que se discute.' },
    comun: { cod: 'RV61', abre: 'Bien que buscaste lo que une a los dos textos', trampa: 'eso lo aceptan los dos; pero donde coinciden no hay nada que discutir.' },
    cruz: { cod: 'RV59', abre: 'Es cierto que esa idea está en el debate', trampa: 'está en el debate; pero la dice el otro texto.' },
    media: { cod: 'RV62', abre: 'Bien que una de las dos partes es correcta', trampa: 'una de sus dos partes es correcta; pero la otra no.' },
    todo: { cod: 'RVB4', abre: 'Es cierto que los dos textos se oponen', trampa: 'los textos se oponen en algo; pero no en todo: comparten una parte.' },
    repite: { cod: 'RVB5', abre: 'Bien que buscaste una salida razonable', trampa: 'es una salida razonable; pero repite un lado y deja fuera la razón del otro.' },
    pega: { cod: 'RVB6', abre: 'Es cierto que nombra a los dos lados', trampa: 'nombra a los dos lados; pero los pega tal cual, y se contradicen.' },
    exige: { cod: 'RVB7', abre: 'Es cierto que muchos debates buscan un acuerdo', trampa: 'muchos debates lo buscan; pero un texto puede cerrar sin acuerdo, con las razones claras.' },
    gana: { cod: 'RVB8', abre: 'Bien que miraste cómo termina el texto', trampa: 'mira cómo termina el texto; pero el orden no decide quién tiene razón.' },
  };
  // Palabras que fijan el alcance: una trampa que generaliza trae una que el texto no tiene.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'cualquier', 'cualquiera', 'único', 'única', 'únicamente'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const absNuevas = (frase, doc) => { const p = palabrasDe(frase), t = palabrasDe(todoDoc(doc)); return ABS.filter(w => p.has(w) && !t.has(w)); };

  // Q(doc, preg, bien, porque, malas): una pregunta. preg: la pregunta propia (null: la de su idea). malas = [[familia,
  // texto, por, propio]]: `por` dice, contra el texto, por qué esa lectura falla (empieza en minúscula y termina en
  // punto). `propio` (opcional) = { abre, trampa }: el comienzo del `siFuera` o la frase de «La trampa» cuando el de la
  // familia no calza con esa opción.
  function Q(doc, preg, bien, porque, malas) {
    const dd = `«${doc.nombre}»`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (preg && (palabras(preg) > 36 || !/\?$/.test(preg))) falla(`${dd}: la pregunta «${preg}»`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    const cods = malas.map(m => FAM[m[0]] && FAM[m[0]].cod);
    if (new Set(cods).size !== cods.length) falla(`${dd}: dos trampas con el mismo código`);
    const inicio = /^([a-z«áéíóúñ\d]|A |B |Texto )/;
    for (const [fam, t, por, propio] of malas) {
      if (!FAM[fam]) falla(`${dd}: familia ${fam}`);
      if (!inicio.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula y termina en punto`);
      if (/(^|[^\p{L}])pero($|[^\p{L}])/u.test(por)) falla(`${dd}: el porqué de «${t}» lleva otro «pero»`);
      if (palabras(`${(propio && propio.abre) || FAM[fam].abre}, pero ${por}`) > 40) falla(`${dd}: el porqué de «${t}» pasa de 40 palabras con su comienzo`);
      if (fam === 'abs' && !absNuevas(t, doc).length) falla(`${dd}: «${t}» (abs) sin una palabra absoluta que el texto no tenga`);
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
  // Quién escribe el texto (o los dos), dicho en una frase.
  const quienes = d => (d.ab ? `El texto A es de ${d.hojas[0].de}, y el B, de ${d.hojas[1].de}.` : `Lo escribe ${d.de}${d.para ? `, para ${d.para}` : ''}.`);

  // ---------- Los ejemplos y las hojas, iguales en las cuatro ideas ----------
  // I = { id, preg: la pregunta de la idea, etq: la tarjeta de nivel 1, datos: las líneas de Datos, pide, reglaCorta,
  // vozAhora }.
  const pregDe = (I, q) => q.preg || I.preg;
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.bien;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${pregDe(I, q)} Abajo va una respuesta: ¿es correcta? ¿Por qué?`,
      figura: fig(figDoc(q.tx, { etiqueta: I.etq, t }), {}),
      // Con «No», el resuelto dice también cuál es la buena (lector en frío, 23 dic: «no dice cuál es la razón»).
      solucion: m ? [{ texto: [justo('No'), `. ${may(m.por)}`] }, { texto: [justo('Lo correcto'), `: ${q.bien.replace(/^./, c => c.toLowerCase())}. ${may(q.porque)}`] }]
        : [{ texto: [justo('Sí'), `. ${may(q.porque)}`] }],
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
      // La trampa se explica una sola vez (lector en frío, 23 dic): las demás van en los descartes.
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${primera.m.trampa || FAM[primera.m.f].trampa}`] }, ...descartes(alts.filter(a => a !== primera)).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(q.bien)],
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
      respuesta: [buena(L), ': ', justo(q.bien)],
    };
  }
  // «Así se resuelve»: la hoja del simulacro, paso a paso.
  function resuelveDe(I, R) {
    const q = R.q, alts = alternativas(q, 5, R.L), ds = descartes(alts), sop = simDoc(R.n, q.tx, alts.map(a => a.t), pregDe(I, q));
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', q.bien],
      pasos: [
        { tipo: 'pide', texto: I.pide },
        { tipo: 'datos', texto: `«${q.tx.nombre}». ${quienes(q.tx)}` },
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
      pregunta: `«${q.tx.nombre}». ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: figDoc(q.tx), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(q.bien)] },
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
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figDoc(q.tx)), revelar: fig(figDoc(q.tx), revelar), coincide };
  }
  // El arrastre de las ideas 1 y 2 (gesto directo, docs/teoria.md §4b): la manija va sobre el número de la oración y
  // salta a la más cercana al dedo; los botones son la alternativa sin arrastre.
  const SOP = () => Kit.piezas['rv-soporte'];
  const arrastreDe = (datos, n) => [{
    id: 'oracion', etiqueta: 'círculo de la oración', color: 'c-o',
    donde: val => SOP().ancla(datos, `s${val.k}`),
    mover: pt => ({ k: +SOP().cercana(datos, pt, Array.from({ length: n }, (_, j) => `s${j + 1}`)).slice(1) }),
  }];

  // ---------- Idea 1: la tesis y sus razones (rehecha, etapa 18) ----------
  // La tesis es lo que el autor defiende; las razones responden «¿por qué?» a la tesis. La tesis no tiene lugar fijo:
  // es la oración que las demás apoyan. El tema solo nombra el asunto, y una razón no repite la tesis.
  const I1 = {
    id: 'tesis-razones', preg: '¿Qué defiende el autor del texto?', etq: 'Respuesta',
    vozAhora: 'Otro texto. Pregúntale «¿por qué?» a cada oración.',
    pide: 'Piden lo que el autor defiende o una de sus razones: hay que ver qué oración apoya a cuál.',
    reglaCorta: 'La tesis es la oración que las demás apoyan. Una razón responde «¿por qué?» a la tesis, y el tema solo nombra el asunto.',
    datos: ['Tesis: lo que el autor defiende sobre el tema y quiere que el lector acepte.', 'Razón o argumento: lo que el autor da para que se acepte su tesis; responde «¿por qué?».', 'Tema: de qué trata el texto, dicho sin afirmar nada.'],
  };

  // El juego: la carta del municipio escolar, con la tesis en medio y sin «por eso».
  const CARTA = T('Carta del municipio escolar', ['mural', 'Mural de la dirección del colegio', 'el municipio escolar', 'la directora'], [
    'En el recreo, la fila del quiosco ocupa medio patio.',
    'Los alumnos de primero casi nunca llegan a comprar.',
    'Pedimos que el quiosco abra también a la hora de salida.',
    'Así la fila se repartiría en dos momentos.',
    'Y quien no alcanzó en el recreo podría comprar al salir.',
  ]);
  const LEE_1 = {
    1: [cubre('La 1'), ' es un porqué: cuenta un problema del recreo'],
    2: [cubre('La 2'), ' es un porqué: dice a quién perjudica la fila'],
    3: [justo('La 3'), ' es lo que piden: las otras cuatro dicen por qué'],
    4: [cubre('La 4'), ' es un porqué: dice qué se ganaría'],
    5: [cubre('La 5'), ' es otro porqué: otra cosa que se ganaría'],
  };
  const JUEGO_1 = {
    consigna: 'El municipio escolar le escribe a la directora. Toca una oración y mira qué hace en la carta.',
    mision: { texto: 'Encuentra la oración que las otras cuatro apoyan.', logrado: val => val.k === 3,
      bien: 'Es la 3, lo que pide el municipio escolar: la tesis. Las demás son sus razones.' },
    voz: 'Pregúntale «¿por qué?» a cada oración.',
    leyenda: [{ s: cubre('turquesa'), t: 'una razón: dice por qué' }, { s: justo('violeta'), t: 'la oración que las demás apoyan' }],
    controles: [{ id: 'k', etiqueta: 'Oración', opciones: [1, 2, 3, 4, 5].map(k => ({ valor: k, texto: `${k}` })), inicio: 1 }],
    dibujo: val => ({ datos: figDoc(CARTA), estado: marcar({ [`s${val.k}`]: val.k === 3 ? 'f' : 'i' }) }),
    lectura: val => LEE_1[val.k],
    minimo: 3,
    arrastres: arrastreDe(figDoc(CARTA), 5),
  };

  // La predicción: la tesis va al final y la primera oración parece mandar. El juego tenía la tesis en medio.
  const NOTA = T('Nota de los delegados de 5.º', ['puerta', 'Puerta de la biblioteca', 'los delegados de 5.º', 'la asociación de padres'], [
    'Muchos alumnos de 5.º se quedan en la tarde a preparar el examen de admisión.',
    'En sus casas no siempre hay un lugar tranquilo para estudiar.',
    'La biblioteca, en cambio, queda vacía desde la una.',
    'Por eso pedimos que la biblioteca abra hasta las cinco.',
  ]);
  const P1 = Q(NOTA, null, 'Que la biblioteca abra hasta las cinco',
    'las otras tres oraciones dicen por qué abrir más tiempo; la última es lo que los delegados piden.', [
      ['inicio', 'Que muchos de 5.º se quedan en la tarde a estudiar', 'esa oración presenta el caso: responde «¿por qué?» a lo que piden al final.'],
      ['razon', 'Que en casa no siempre hay un lugar tranquilo', 'esa oración dice por qué abrir más tiempo: es una razón.'],
      ['tema', 'El estudio de los alumnos de quinto', 'eso nombra el asunto; no dice qué piden los delegados.'],
    ]);

  // «Así se resuelve» y «Ahora tú» (idea 1): textos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(T('Carta sobre la losa deportiva', ['folleto', 'Carta a la municipalidad de Ayaviri', 'la junta vecinal del barrio Santa Rosa', 'el alcalde'], [
      'La losa deportiva del barrio no tiene luz.',
      'Desde las seis de la tarde, los jóvenes ya no pueden jugar.',
      'Pedimos que se pongan cuatro reflectores en la losa.',
      'Con luz, la losa se podría usar hasta las nueve de la noche.',
    ]), null, 'Que se pongan reflectores en la losa del barrio',
    'la 3 es lo que la junta pide; la 1, la 2 y la 4 dicen por qué: la losa está oscura, y con luz se usaría más.', [
      ['inicio', 'Que la losa deportiva del barrio no tiene luz', 'la 1 presenta el problema: responde «¿por qué?» a lo que se pide en la 3.'],
      ['razon', 'Que con luz la losa se usaría hasta la noche', 'la 4 dice qué se ganaría: es una razón para la 3.'],
      ['tema', 'La losa deportiva del barrio Santa Rosa', 'eso nombra el asunto; no dice qué pide la junta.'],
      ['abs', 'Que todas las losas de Ayaviri tengan reflectores', 'la junta pide luz solo para la losa de su barrio.'],
    ]), 'C'],
    [Q(T('Propuesta de la tutora', ['cuaderno', 'Cuaderno de comunicados de 3.º B', 'la tutora de 3.º B', 'los padres de familia'], [
      'Propongo que los alumnos lean veinte minutos al empezar el día.',
      'Leer en voz baja los ayuda a calmarse después de llegar.',
      'Además, quien lee a diario aprende palabras nuevas.',
      'La biblioteca del aula ya tiene libros para cada uno.',
    ]), '¿Qué razón da la tutora para su propuesta?', 'Que leer en voz baja los calma al llegar',
    'la 2 responde «¿por qué leer al empezar el día?»: leer en voz baja los calma después de llegar.', [
      ['circ', 'Que conviene leer veinte minutos cada mañana', 'eso es lo que la tutora propone, dicho con otras palabras: no dice por qué.'],
      ['ext', 'Que los alumnos llegan cansados de sus casas', 'el texto dice que leer los calma, no que lleguen cansados.'],
      ['abs', 'Que leer es lo único que calma a los alumnos', 'la tutora dice que leer ayuda a calmarse, no que sea lo único.'],
      ['inv', 'Que como ya están tranquilos, pueden leer', 'eso da vuelta la razón: la tutora dice que leer los calma, no que lean porque ya están tranquilos.'],
    ]), 'A'],
    [Q(T('Aviso del comité de reciclaje', ['mural', 'Mural del patio', 'el comité de reciclaje', 'los alumnos'], [
      'Proponemos juntar en un cilindro las botellas de plástico, para venderlas.',
      'Cada semana se botan en el colegio unas trescientas.',
      'Una botella de plástico tarda cientos de años en deshacerse.',
      'La empresa que las recoge paga por cada kilo.',
    ]), null, 'Que se junten las botellas en un cilindro para venderlas',
    'la 1 es lo que el comité propone; las otras tres dicen por qué: se botan muchas, tardan en deshacerse y se pueden vender.', [
      ['inv', 'Que se botan más botellas porque la empresa las compra', 'el texto no une así esas dos ideas: vender es lo que propone el comité, no la causa de que se boten.'],
      ['razon', 'Que la empresa paga por cada kilo de botellas', 'la 4 dice por qué venderlas: es una razón de la 1.'],
      ['tema', 'El reciclaje de botellas en el colegio', 'eso nombra el asunto; no dice qué propone el comité.'],
      ['ext', 'Que se prohíba vender bebidas en botella', 'el comité propone juntar y vender las botellas, no prohibirlas.'],
    ]), 'E'],
    [Q(T('Mensaje del delegado de la movilidad', ['mensaje', 'Grupo de padres de 1.º A', 'el delegado de la movilidad', 'los padres de 1.º A'], [
      'Les propongo que la combi salga diez minutos antes.',
      'En la avenida Circunvalación hay mucho tráfico a las siete.',
      'Por eso, los últimos chicos llegan tarde a la formación.',
      'La combi lleva a catorce niños.',
    ]), '¿Qué razón da el delegado para que la combi salga antes?', 'Que los últimos chicos llegan tarde a la formación',
    'la 3 responde «¿por qué salir antes?»: con el tráfico, los últimos chicos llegan tarde a la formación.', [
      ['circ', 'Que conviene que la combi salga más temprano', 'es lo que el delegado propone, con otras palabras: no dice por qué.'],
      ['det', 'Que la combi lleva a catorce niños', 'es un dato de la combi: no explica por qué salir antes.'],
      ['abs', 'Que todos los niños llegan tarde a la formación', 'el delegado dice que llegan tarde los últimos, no todos.'],
      ['ext', 'Que el chofer maneja muy despacio', 'el mensaje culpa al tráfico de la avenida, no al chofer.'],
    ]), 'B'],
  ];

  const AHORA_1 = [
    Q(T('Carta de la brigada de primeros auxilios', ['mural', 'Mural de la enfermería', 'la brigada de primeros auxilios', 'la dirección'], [
      'El botiquín del segundo piso está vacío desde marzo.',
      'Pedimos que se compren vendas, gasas y curitas para llenarlo.',
      'En el segundo piso estudian los más chicos, que se caen más en el recreo.',
      'Además, la enfermería queda lejos, en el primer piso.',
    ]), null, 'Que llenen el botiquín',
    'la 2 es lo que la brigada pide; la 1, la 3 y la 4 dicen por qué: el botiquín está vacío y hace falta cerca.', [
      ['inicio', 'Que el botiquín del segundo piso está vacío', 'la 1 presenta el problema: dice por qué hay que llenarlo.'],
      ['razon', 'Que en el segundo piso estudian los más chicos', 'la 3 dice por qué el botiquín hace falta ahí: es una razón.'],
      ['tema', 'Los primeros auxilios en el colegio', 'eso nombra el asunto; no dice qué pide la brigada.'],
    ]),
    Q(T('Cartel del club de ajedrez', ['cartel', 'Puerta del aula de innovación', 'el club de ajedrez', 'los alumnos de secundaria'], [
      'Te invitamos al taller de ajedrez de los jueves.',
      'Jugar ajedrez entrena la paciencia para pensar antes de mover.',
      'El taller es gratis y en el aula de innovación.',
      'No necesitas saber jugar: empezamos desde cero.',
    ]), '¿Qué razón da el club para entrar al taller?', 'Que ayuda a ser paciente antes de cada movida',
    'la 2 responde «¿por qué ir al taller?»: jugar ajedrez entrena la paciencia para pensar antes de mover.', [
      ['circ', 'Que conviene ir al taller de ajedrez de los jueves', 'eso es lo que el club pide, con otras palabras: no dice por qué.'],
      ['ext', 'Que el ajedrez sube las notas de matemática', 'el cartel habla de paciencia, no de notas.'],
      ['abs', 'Que entran solo quienes nunca jugaron ajedrez', 'el cartel dice que no hace falta saber jugar, no que entren solo quienes nunca jugaron.'],
    ]),
    Q(T('Carta del comité de aula', ['cuaderno', 'Cuaderno de la delegada de 4.º A', 'el comité de aula de 4.º A', 'el profesor de Educación Física'], [
      'Le escribimos sobre la clase del lunes.',
      'Le pedimos cambiarla a la primera hora.',
      'A las once, el sol del patio quema mucho en Juliaca.',
      'Varios compañeros terminaron con la cara roja la semana pasada.',
    ]), null, 'Mover la clase del lunes a primera hora',
    'la 2 es lo que el comité pide; la 3 y la 4 dicen por qué: a las once el sol quema, y hubo caras rojas.', [
      ['inicio', 'Que escriben sobre la clase de los lunes', 'la 1 solo anuncia de qué trata la carta: no pide nada.'],
      ['razon', 'Que a las once el sol del patio quema mucho', 'la 3 dice por qué cambiar la hora: es una razón.'],
      ['abs', 'Que nunca haya clases de Educación Física al sol', 'el comité pide mover la clase del lunes, no quitar todas las clases al sol.'],
    ]),
    Q(T('Nota de la biblioteca municipal', ['puerta', 'Biblioteca municipal de Lampa', 'la bibliotecaria', 'los lectores'], [
      'Desde este mes, los libros se prestan por siete días y no por tres.',
      'Muchos lectores devolvían tarde porque no les alcanzaba el tiempo.',
      'Con una semana, se puede terminar un libro sin apuro.',
    ]), null, 'Prestar los libros por una semana en vez de tres días',
    'la 1 es lo que la biblioteca decidió; la 2 y la 3 dicen por qué: tres días no alcanzaban, y con una semana sí.', [
      ['razon', 'Que muchos lectores devolvían los libros tarde', 'la 2 dice por qué se cambió el plazo: es una razón.'],
      ['tema', 'El préstamo de libros en Lampa', 'eso nombra el asunto; no dice qué decidió la biblioteca.'],
      ['ext', 'Que quien devuelva tarde pagará una multa', 'la nota no habla de multas.'],
    ]),
    Q(T('Pedido de los pescadores', ['cartel', 'Muelle de Chucuito', 'la asociación de pescadores', 'los visitantes'], [
      'Por favor, no boten bolsas al lago.',
      'Las bolsas se enredan en las redes y las rompen.',
      'Una red rota es un día sin pesca para una familia.',
      'Hay tachos al final del muelle.',
    ]), '¿Qué razón da la asociación para su pedido?', 'Que el plástico daña las redes de pesca',
    'la 2 responde «¿por qué no botar bolsas al lago?»: se enredan en las redes y las rompen.', [
      ['circ', 'Que no se deben botar bolsas al lago', 'es el pedido mismo, dicho otra vez: no dice por qué.'],
      ['det', 'Que hay tachos al final del muelle', 'dice dónde botar la basura: no explica por qué no botarla al lago.'],
      ['ext', 'Que el muelle necesita más tachos', 'la asociación no pide más tachos: dice dónde están.'],
    ]),
    Q(T('Propuesta de 5.º C', ['mural', 'Mural del aula de 5.º C', 'los alumnos de 5.º C', 'el tutor'], [
      'Las ventanas del lado del sol no tienen cortinas.',
      'En la tarde, el reflejo no deja ver la pizarra.',
      'Proponemos comprar cortinas con lo que sobró de la kermés.',
      'Ese dinero alcanza para dos cortinas.',
    ]), null, 'Usar el dinero sobrante de la kermés en cortinas',
    'la 3 es lo que proponen; la 1 y la 2 dicen por qué hacen falta cortinas, y la 4, que el dinero alcanza.', [
      ['inicio', 'Que las ventanas del lado del sol no tienen cortinas', 'la 1 presenta el problema: dice por qué hacen falta cortinas.'],
      ['razon', 'Que ese dinero alcanza para dos cortinas', 'la 4 dice que se puede pagar: es una razón para la 3.'],
      ['tema', 'Las ventanas del aula de quinto', 'eso nombra el asunto; no dice qué proponen.'],
    ]),
  ];

  // Ejemplos de la idea 1. Nivel 1: se juzga una respuesta (sí o no y por qué).
  const L1_1 = [
    [Q(T('Carta al comedor', ['cuaderno', 'Sugerencias del comedor', 'los alumnos de 2.º B', 'la encargada del comedor'], [
      'El refresco del almuerzo viene con mucha azúcar.',
      'Pedimos que lo sirvan con menos azúcar.',
      'Así es más sano, y se siente mejor el sabor de la fruta.',
    ]), null, 'Que el refresco del almuerzo lleve menos azúcar',
    'la 2 es lo que piden; la 1 y la 3 dicen por qué: viene muy dulce, y con menos azúcar sería más sano.', [
      ['inicio', 'Que el refresco viene con mucha azúcar', 'la 1 cuenta el problema: dice por qué piden menos azúcar.'],
    ]), 'c'],
    [Q(T('Nota del comité de deportes', ['mural', 'Mural del patio', 'el comité de deportes', 'los alumnos'], [
      'Proponemos jugar el campeonato de vóley en la mañana.',
      'En la tarde corre mucho viento en el patio.',
      'Con viento, la pelota se va de un lado a otro.',
    ]), null, 'Que el campeonato de vóley se juegue en la mañana',
    'la 1 es lo que propone el comité; la 2 y la 3 dicen por qué: en la tarde hay viento y la pelota se desvía.', [
      ['razon', 'Que en la tarde corre mucho viento en el patio', 'esa oración dice por qué jugar en la mañana: es una razón, y lo que se defiende es jugar en la mañana.'],
    ]), 'razon'],
    [Q(T('Pedido de la junta vecinal', ['puerta', 'Local de la junta vecinal', 'la junta vecinal', 'los vecinos'], [
      'Pedimos no sacar la basura a la esquina antes de las seis de la mañana.',
      'En la noche, los perros rompen las bolsas.',
      'El camión pasa recién a las seis y media de la mañana.',
    ]), '¿Qué razón da la junta para su pedido?', 'Que en la noche los perros rompen las bolsas',
    'la 2 responde «¿por qué no sacar la basura antes?»: los perros rompen las bolsas. La 3 da otra razón: el camión pasa recién a las seis y media.', [
      ['circ', 'Que la basura no debe sacarse antes de las seis de la mañana', 'eso es el pedido mismo, dicho otra vez: no dice por qué.'],
    ]), 'circ'],
    [Q(T('Carta del club de Ciencias', ['folleto', 'Boletín del colegio', 'el club de Ciencias', 'la dirección'], [
      'El laboratorio tiene dos microscopios, y uno está malogrado.',
      'Con uno solo, cada grupo espera media hora su turno.',
      'Pedimos arreglar el microscopio malogrado antes de junio.',
    ]), null, 'Que arreglen el microscopio malogrado antes de junio',
    'la 3 es lo que pide el club; la 1 y la 2 dicen por qué: hay un solo microscopio que sirve, y los grupos esperan mucho.', [
      ['tema', 'Los microscopios del laboratorio', 'eso nombra el asunto; no dice qué pide el club.'],
    ]), 'c'],
    [Q(T('Mensaje de la delegada', ['mensaje', 'Grupo de 5.º A', 'la delegada de 5.º A', 'sus compañeros'], [
      'Hoy salió la lista de útiles para el simulacro.',
      'Les propongo comprar las hojas entre todos.',
      'Por paquete sale más barato que por hoja.',
    ]), null, 'Comprar las hojas del simulacro entre todos',
    'la 2 es lo que propone la delegada; la 3 dice por qué: por paquete sale más barato.', [
      ['inicio', 'Que salió la lista de útiles para el simulacro', 'la 1 solo cuenta una noticia: no pide nada, y lo que la delegada propone está en la 2.'],
    ]), 'inicio'],
  ];

  // Nivel 2: tres alternativas, con «La trampa».
  const L2_1 = [
    Q(T('Propuesta para la feria de ciencias', ['mural', 'Mural del laboratorio', 'los alumnos de 4.º B', 'el comité de la feria'], [
      'Este año, la feria de ciencias será en el patio.',
      'El patio no tiene enchufes, y varios proyectos necesitan luz eléctrica.',
      'Proponemos usar el auditorio para esos proyectos.',
    ]), null, 'Llevar al auditorio esos proyectos',
    'la 3 es lo que proponen; la 2 dice por qué: en el patio no hay enchufes.', [
      ['razon', 'Que el patio no tiene enchufes para los proyectos', 'la 2 dice por qué cambiar de lugar: es una razón.'],
      ['inicio', 'Que la feria de ciencias será en el patio', 'la 1 presenta el caso: no es lo que proponen.'],
    ]),
    Q(T('Carta de los padres de primero', ['folleto', 'Carta a la asociación de padres', 'los padres de 1.º', 'la asociación de padres'], [
      'Pedimos un toldo para la puerta de entrada.',
      'En la mañana, los niños esperan en la fila bajo la lluvia o el sol.',
      'Un toldo grande cuesta menos que una carpa.',
    ]), '¿Qué razón dan los padres para pedir el toldo?', 'Que la espera en la fila es a la intemperie',
    'la 2 responde «¿por qué un toldo?»: los niños esperan en la fila bajo la lluvia o el sol.', [
      ['circ', 'Que hace falta un toldo en la puerta', 'es el pedido mismo: no dice por qué.'],
      ['ext', 'Que los niños se enferman por esperar afuera', 'la carta habla de lluvia y sol, no de enfermedades.'],
    ]),
    Q(T('Opinión sobre los simulacros', ['mural', 'Periódico mural de 5.º', 'un alumno de 5.º B', 'los lectores del periódico mural'], [
      'Cada simulacro dura tres horas, como el examen de admisión.',
      'Creo que todo postulante debería dar al menos un simulacro al mes.',
      'Así aprendemos a repartir el tiempo entre las preguntas.',
      'También vemos qué temas nos falta repasar.',
    ]), null, 'Que todo postulante dé un simulacro al mes',
    'la 2 es lo que el autor defiende; las otras dicen por qué: se practica con el tiempo del examen y se ven los temas que faltan.', [
      ['inicio', 'Que cada simulacro dura tres horas', 'la 1 presenta el caso: responde «¿por qué?» a la 2.'],
      ['abs', 'Que nadie aprueba sin dar simulacros', 'el autor recomienda dar simulacros; no dice que sin ellos nadie apruebe.'],
      ['razon', 'Que así se aprende a repartir el tiempo', 'la 3 dice por qué dar simulacros: es una razón.'],
    ]),
    Q(T('Pedido de la tienda escolar', ['cartel', 'Ventana de la tienda escolar', 'la tienda escolar', 'los alumnos'], [
      'Trae tu propia taza para el desayuno.',
      'Cada día botamos más de cien vasos descartables.',
      'Si traes taza, te servimos un poco más de quinua.',
    ]), null, 'Que cada alumno traiga su propia taza',
    'la 1 es lo que pide la tienda; la 2 y la 3 dicen por qué: se botan muchos vasos, y con taza te sirven más.', [
      ['ext', 'Que la tienda dejará de vender bebidas', 'la tienda pide traer taza; no dice que dejará de vender.'],
      ['razon', 'Que cada día se botan más de cien vasos', 'la 2 dice por qué traer taza: es una razón.'],
    ]),
    Q(T('Carta del comité de la cancha', ['folleto', 'Carta a la comunidad de Capachica', 'el comité de la cancha', 'los comuneros'], [
      'Proponemos cercar la cancha con malla.',
      'Las ovejas entran a pastar y dejan huecos en el pasto.',
      'En esos huecos, varios jugadores se torcieron el tobillo.',
    ]), '¿Qué razón da el comité para cercar la cancha?', 'Que las ovejas entran y dejan huecos en el pasto',
    'la 2 responde «¿por qué cercar?»: las ovejas entran a pastar y dejan huecos.', [
      ['inv', 'Que los huecos atraen a las ovejas a la cancha', 'eso da vuelta la relación: las ovejas hacen los huecos; los huecos no atraen a las ovejas.'],
      ['circ', 'Que la cancha necesita una malla alrededor', 'es la propuesta misma, con otras palabras: no dice por qué.'],
    ]),
  ];

  // Nivel 3: la hoja del simulacro, con cinco alternativas.
  const L3_1 = [
    Q(T('Carta sobre el recreo', ['folleto', 'Carta a la dirección del colegio', 'el municipio escolar', 'la directora'], [
      'El recreo dura quince minutos.',
      'En ese tiempo, la mitad se va en la fila del baño y del quiosco.',
      'Casi nadie alcanza a comer tranquilo.',
      'Pedimos un recreo de veinte minutos, con la salida cinco minutos más tarde.',
    ]), null, 'Veinte minutos de recreo, con salida más tarde',
    'la 4 es lo que pide el municipio escolar; la 2 y la 3 dicen por qué: las filas se comen el recreo y casi nadie come tranquilo.', [
      ['inicio', 'Que el recreo dura quince minutos', 'la 1 presenta el caso: es el punto de partida, no lo que se pide.'],
      ['razon', 'Que casi nadie alcanza a comer tranquilo', 'la 3 dice por qué alargar el recreo: es una razón.'],
      ['tema', 'El recreo del colegio', 'eso nombra el asunto; no dice qué pide el municipio escolar.'],
      ['abs', 'Que el recreo dure veinte minutos en todos los colegios', 'el municipio escolar lo pide para su colegio, no para todos.'],
    ]),
    Q(T('Opinión sobre la bicicleta', ['mural', 'Periódico mural de 4.º', 'una alumna de 4.º A', 'los lectores del periódico mural'], [
      'Ir al colegio en bicicleta tiene ventajas.',
      'En Juliaca, casi todo el camino es plano.',
      'Se ahorra el pasaje de la combi, que ya cuesta un sol.',
      'Me gustaría que el colegio ponga un lugar para dejarlas.',
    ]), '¿Qué razón da la autora a favor de ir en bicicleta?', 'Que así se ahorra el pasaje de la combi',
    'la 3 responde «¿por qué ir en bicicleta?»: se ahorra el pasaje de la combi.', [
      ['circ', 'Que ir en bicicleta al colegio conviene', 'es lo que la autora defiende, con otras palabras: no dice por qué.'],
      ['det', 'Que le gustaría un lugar para dejar las bicicletas', 'es un pedido de la autora: no explica por qué conviene la bicicleta.'],
      ['ext', 'Que la bicicleta es más rápida que la combi', 'el texto no compara la rapidez de las dos.'],
      ['abs', 'Que en Juliaca ninguna calle tiene subidas', 'el texto dice que casi todo el camino es plano, no que ninguna calle suba.'],
    ]),
    Q(T('Mensaje de la comisión de fiesta', ['mensaje', 'Grupo de la promoción', 'la comisión de fiesta', 'los alumnos de 5.º'], [
      'La fiesta de promoción en un local cuesta S/ 120 por alumno.',
      'Varias familias ya dijeron que no pueden pagar tanto.',
      'La comisión propone hacerla en el patio del colegio.',
      'Ahí cuesta solo S/ 40 por alumno.',
    ]), null, 'Que la fiesta de promoción sea en el patio',
    'la 3 es lo que la comisión propone; las otras dicen por qué: el local es caro, varias familias no pueden pagarlo y en el patio cuesta menos.', [
      ['inicio', 'Que el local cuesta S/ 120 por alumno', 'la 1 presenta el caso: dice por qué buscar otro lugar.'],
      ['razon', 'Que en el patio cuesta S/ 40 por alumno', 'la 4 dice por qué el patio conviene: es una razón.'],
      ['tema', 'La fiesta de promoción de 5.º', 'eso nombra el asunto; no dice qué propone la comisión.'],
      ['ext', 'Que las familias paguen la fiesta en cuotas', 'el mensaje no habla de cuotas.'],
    ]),
    Q(T('Carta de los artesanos', ['folleto', 'Carta a la municipalidad de Puno', 'la asociación de artesanos del muelle', 'el alcalde'], [
      'Pedimos que el mercado de artesanías del muelle tenga techo.',
      'En febrero, la lluvia moja las chompas y los tejidos.',
      'Un tejido mojado se mancha y ya no se vende.',
      'Además, cuando llueve, los turistas se van.',
    ]), null, 'Que el mercado del muelle tenga techo',
    'la 1 es lo que piden los artesanos; la 2, la 3 y la 4 dicen por qué: la lluvia malogra los tejidos y aleja a los turistas.', [
      ['razon', 'Que la lluvia de febrero moja las chompas', 'la 2 dice por qué poner techo: es una razón.'],
      ['tema', 'Las artesanías del muelle de Puno', 'eso nombra el asunto; no dice qué piden.'],
      ['abs', 'Que los turistas nunca compran en febrero', 'la carta dice que se van cuando llueve, no que nunca compren.'],
      ['ext', 'Que el mercado se mude a un local cerrado', 'los artesanos piden un techo, no mudarse.'],
    ]),
    Q(T('Propuesta del profesor de música', ['cuaderno', 'Cuaderno de comunicados de 2.º', 'el profesor de música', 'los padres de familia'], [
      'Propongo que cada alumno aprenda a tocar la zampoña.',
      'Es un instrumento barato: cuesta menos que un cuaderno.',
      'Además, tocar en grupo enseña a escuchar a los demás.',
      'Los ensayos serán en la hora de arte.',
    ]), '¿Qué razón da el profesor para su propuesta?', 'Que tocar en grupo enseña a escuchar a los demás',
    'la 3 responde «¿por qué aprender zampoña?»: tocar en grupo enseña a escuchar a los demás.', [
      ['circ', 'Que es bueno aprender a tocar la zampoña', 'es la propuesta misma: no dice por qué.'],
      ['det', 'Que los ensayos serán en la hora de arte', 'dice cuándo se ensaya: no por qué aprender.'],
      ['abs', 'Que la zampoña es el instrumento más barato de todos', 'el profesor dice que cuesta menos que un cuaderno, no que sea el más barato de todos.'],
      ['ext', 'Que la zampoña es fácil de aprender', 'el texto no dice que sea fácil.'],
    ]),
  ];

  // «En el mundo» de la idea 1. Verificado de memoria (no se pudo abrir la fuente desde la sesión): Stephen Toulmin,
  // The Uses of Argument (Cambridge University Press, 1958), describe el argumento con claim, data y warrant.
  const MUNDO_1 = {
    hecho: 'Un filósofo dibujó las piezas de un argumento',
    parrafos: [
      'En 1958, el filósofo inglés Stephen Toulmin publicó un libro sobre cómo se argumenta. Propuso mirar cada argumento como un esquema de piezas: una afirmación que se quiere sostener y los datos que la apoyan.',
      'Toulmin agregó una pieza que muchas veces no se escribe: la garantía, la idea general que une el dato con la afirmación. Su esquema se usa todavía para enseñar a escribir y a revisar argumentos.',
    ],
    pregunta: {
      texto: 'En un esquema de Toulmin, «Lleva paraguas» es la afirmación y «El cielo está muy nublado» es el dato. ¿Qué hace el dato?',
      opciones: [
        { id: 'c', texto: 'Responde «¿por qué?» a la afirmación', correcta: true },
        { id: 'e1', texto: 'Es lo que se quiere que el otro acepte', error: 'RV42', siFuera: 'Es cierto que el dato está en el argumento, pero lo que se quiere que el otro acepte es la afirmación: llevar paraguas. El dato dice por qué.' },
        { id: 'e2', texto: 'Es la idea general que une las dos piezas', error: 'RV7', siFuera: 'Bien que recordaste esa pieza, pero esa es la garantía, una idea general como «si está muy nublado, suele llover». El dato es el cielo nublado.' },
      ],
      porque: 'El dato apoya la afirmación: si alguien pregunta por qué llevar paraguas, la respuesta es que el cielo está muy nublado.',
    },
    fuente: 'Stephen Toulmin, The Uses of Argument, Cambridge University Press, 1958.',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'C', 'A', 'C', 'B'], ['D', 'E', 'A', 'B', 'C'], 0, RES_1, AHORA_1);
  const tesisRazones = {
    id: 'tesis-razones',
    titulo: 'La tesis y sus razones',
    pregunta: '¿Cómo se reconoce lo que defiende un autor entre todo lo que dice?',
    temas: ['Tesis y argumentos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Una carta en el mural', texto: 'El municipio escolar pegó esta carta en el mural de la dirección. Quiere convencer a la directora de algo, y para eso da varias razones. Es un texto argumentativo: quien escribe toma una postura y la defiende.',
          pieza: 'rv-soporte', dibujo: JUEGO_1.dibujo({ k: 1 }) },
        { titulo: 'Tesis y argumentos', texto: 'Lo que el autor defiende es su tesis. Las oraciones que dicen por qué hay que aceptarla son sus argumentos, o razones. Cada razón responde a la pregunta «¿por qué?» hecha a la tesis.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca cada oración de la carta, o arrastra el círculo naranja hasta ella. Abajo verás qué hace esa oración en la carta. Busca la que todas las demás apoyan.' },
      ],
    },
    actividad: 'Tocar cada oración de una carta y ver qué hace en ella.',
    aprendizaje: 'La tesis es lo que el autor defiende; las razones responden «¿por qué?» a la tesis, y la tesis puede ir en cualquier lugar.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(P1, 'Esta nota está pegada en la puerta de la biblioteca. ¿Qué defienden los delegados?', 'Elige antes de ver: después lo comprobamos.',
      marcar({ s1: 'i', s2: 'i', s3: 'i', s4: 'f' }), 'Coincide: las tres primeras dicen por qué; la última es lo que piden.'),
    mira: {
      haz: ['Pregunta «¿por qué?» a la 4', 'Revisa la 4'],
      datos: figDoc(NOTA),
      voz: 'La primera oración no siempre manda.',
      pasos: [
        { estado: marcar({ s1: 'i' }, { nuevo: ['s1'] }), texto: 'La nota empieza por la 1, que parece mandar. Pero pregúntale «¿por qué?» a la 4: ¿por qué abrir hasta las cinco? Porque muchos se quedan a estudiar. La 1 responde: es una razón.',
          ecuacion: [cubre('la 1'), ' responde «¿por qué?» a la 4'] },
        { estado: marcar({ s1: 'i', s2: 'i', s3: 'i' }, { nuevo: ['s2', 's3'] }), texto: 'La 2 y la 3 también responden «¿por qué?»: en casa no hay un lugar tranquilo, y la biblioteca queda vacía. Las tres primeras apoyan a la misma oración.',
          ecuacion: [cubre('la 2'), ' y ', cubre('la 3'), ' apoyan a la 4'] },
        { estado: marcar({ s1: 'i', s2: 'i', s3: 'i', s4: 'f' }, { nuevo: ['s4'] }), texto: 'La 4 es lo que los delegados piden: la tesis. «Por eso» avisa que viene lo que sale de lo anterior; pero la tesis se reconoce porque las demás la apoyan, esté donde esté.',
          ecuacion: [cubre('razones'), ' → ', justo('tesis')] },
      ],
    },
    regla: {
      texto: 'La tesis es lo que el autor defiende: una afirmación que quiere que el lector acepte. Sus razones, o argumentos, responden «¿por qué?» a la tesis. La tesis no tiene un lugar fijo: es la oración que las demás apoyan. El tema solo nombra el asunto, y una razón no repite la tesis: dice por qué.',
      ecuacion: [cubre('razones'), ' responden «¿por qué?» a la ', justo('tesis')],
      voz: 'Pregúntale «¿por qué?» a cada oración.',
      condicion: 'la oración que eliges es la que las demás apoyan; si responde «¿por qué?» a otra, es una razón, y si solo nombra el asunto, es el tema.',
      dibujo: fig(figDoc(NOTA), marcar({ s1: 'i', s2: 'i', s3: 'i', s4: 'f' })),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: la objeción y su respuesta (nueva, etapa 18) ----------
  // Un autor puede citar la idea contraria (objeción) para responderla, y conceder un punto del otro lado sin cambiar
  // de tesis. Lo citado no es suyo; lo concedido lo acepta, no lo niega; su tesis está en la respuesta (refutación).
  const I2 = {
    id: 'objecion-y-respuesta', preg: '¿Qué sostiene el autor del texto?', etq: 'Respuesta',
    vozAhora: 'Otro texto. Separa lo que el autor cita de lo que sostiene.',
    pide: 'Piden lo que el autor sostiene, o qué piensa de una idea que menciona: hay que separar lo suyo de lo ajeno.',
    reglaCorta: 'Lo que el autor cita para responderlo no es suyo; lo que concede, lo acepta sin cambiar de tesis; su tesis está en la respuesta.',
    datos: ['Objeción: idea contraria a la tesis, que el autor cita para responderla.', 'Concesión: punto del otro lado que el autor acepta sin cambiar de tesis.', 'Refutación: la respuesta del autor a la objeción.'],
  };

  // El juego: un artículo del periódico mural que cita a otros, concede y responde.
  const VACA = T('Las tareas de vacaciones', ['mural', 'Periódico mural de 4.º', 'una alumna de 4.º B', 'los lectores del periódico mural'], [
    'Algunos dicen que dejar tareas en vacaciones quita el descanso.',
    'Creen que hacen falta dos meses sin cuadernos.',
    'Es cierto que en vacaciones hay que descansar.',
    'Pero una tarea corta por semana no quita el descanso.',
    'Y ayuda a no olvidar lo aprendido en el año.',
  ]);
  const ROL_2 = { 1: 'o', 2: 'o', 3: 'i', 4: 'f', 5: 'i' };
  const LEE_2 = {
    1: [prop('La 1'), ' cita lo que dicen otros'],
    2: [prop('La 2'), ' sigue con lo que creen otros'],
    3: [cubre('La 3'), ' acepta algo del otro lado'],
    4: [justo('La 4'), ' es la respuesta de la autora'],
    5: [cubre('La 5'), ' es una razón de la autora'],
  };
  const JUEGO_2 = {
    consigna: 'Una alumna escribe sobre las tareas de vacaciones. Toca una oración y mira de quién es la idea.',
    mision: { texto: 'Encuentra la oración en que la autora responde a lo que otros dicen.', logrado: val => val.k === 4,
      bien: 'Es la 4: «pero» abre su respuesta. La 1 y la 2 son ideas de otros.' },
    voz: 'No todo lo que está escrito lo piensa quien escribe.',
    leyenda: [{ s: prop('naranja'), t: 'lo que dicen otros' }, { s: cubre('turquesa'), t: 'lo que acepta o da como razón' }, { s: justo('violeta'), t: 'su respuesta' }],
    controles: [{ id: 'k', etiqueta: 'Oración', opciones: [1, 2, 3, 4, 5].map(k => ({ valor: k, texto: `${k}` })), inicio: 1 }],
    dibujo: val => ({ datos: figDoc(VACA), estado: marcar({ [`s${val.k}`]: ROL_2[val.k] }) }),
    lectura: val => LEE_2[val.k],
    minimo: 3,
    arrastres: arrastreDe(figDoc(VACA), 5),
  };

  // La predicción: qué piensa el autor del punto que concede (no lo niega: lo acepta).
  const UNIF = T('El uniforme escolar', ['mural', 'Periódico mural de 5.º', 'un alumno de 5.º A', 'los lectores del periódico mural'], [
    'Se dice que el uniforme quita libertad a los alumnos.',
    'Es cierto que a algunas familias les resulta caro.',
    'Pero con uniforme nadie se siente menos por su ropa.',
    'Por eso conviene mantenerlo.',
  ]);
  const P2 = Q(UNIF, '¿Qué piensa el autor sobre el precio del uniforme?', 'Reconoce que para algunas familias es un gasto alto',
    'en la 2, «es cierto que» acepta ese punto; el autor no lo discute, y aun así defiende el uniforme.', [
      ['niega', 'Cree que el uniforme no es caro', '«es cierto que» no rechaza: acepta que a algunas familias les resulta caro.'],
      ['abs', 'Acepta que el uniforme es caro para todas las familias', 'el autor dice «a algunas familias», no a todas.'],
      ['ext', 'Propone que el colegio regale los uniformes', 'el texto no habla de regalar uniformes.'],
    ]);

  const RES_2 = [
    [Q(T('Los exámenes orales', ['folleto', 'Boletín del colegio', 'el profesor de Historia', 'los padres de familia'], [
      'Tomaré un examen oral corto cada bimestre.',
      'Hay quien cree que los exámenes orales ponen nerviosos a los alumnos.',
      'Es verdad que los primeros minutos asustan.',
      'Sin embargo, hablar frente a otros se aprende practicando.',
    ]), null, 'Que haya un examen oral corto cada bimestre',
    'la 1 dice lo que el profesor sostiene, y la 4 da su razón; la 2 es lo que otros creen, y la 3 la acepta de paso.', [
      ['obj', 'Que los exámenes orales ponen nerviosos a los alumnos', 'eso lo cree otra gente: el profesor lo cita para responderlo.'],
      ['conc', 'Que los primeros minutos de un examen oral asustan', 'el profesor lo acepta de paso; su tesis está en la 1.'],
      ['abs', 'Que todos los exámenes deben ser orales', 'el profesor habla de un examen oral corto, no de todos.'],
      ['ext', 'Que los alumnos nerviosos practiquen en su casa', 'el texto no habla de practicar en casa.'],
    ]), 'D'],
    [Q(T('La feria de libros usados', ['cartel', 'Puerta del aula de 3.º', 'el comité de lectura', 'los alumnos'], [
      'Algunos piensan que un libro usado ya no sirve.',
      'Es cierto que a veces trae hojas rayadas.',
      'Pero se lee igual, y cuesta la mitad.',
      'Ven a la feria de libros usados este viernes.',
    ]), '¿Qué piensa el comité sobre las hojas rayadas?', 'Acepta que a veces los libros usados las traen',
    'con «es cierto que», el comité acepta ese punto; no lo niega, y aun así invita a la feria.', [
      ['niega', 'Niega que los libros usados traigan hojas rayadas', '«es cierto que» no rechaza: acepta que a veces las traen.'],
      ['abs', 'Acepta que los libros usados siempre traen hojas rayadas', 'el cartel dice «a veces», no siempre.'],
      ['obj', 'Que un libro con hojas rayadas ya no sirve', 'eso lo piensan algunos: el comité lo cita para responderlo.'],
      ['nada', 'El cartel no dice nada sobre las hojas rayadas', 'la 2 sí habla de ellas: acepta que a veces las hay.'],
    ]), 'B'],
    [Q(T('El celular en el recreo', ['mural', 'Periódico mural de 2.º', 'un alumno de 2.º A', 'los lectores del periódico mural'], [
      'Muchos padres piden prohibir el celular también en el recreo.',
      'Dicen que los chicos ya no juegan.',
      'Es verdad que algunos pasan el recreo mirando la pantalla.',
      'Aun así, prohibirlo no basta: hay que ofrecer juegos en el patio.',
    ]), null, 'Que, más que prohibir, hay que ofrecer juegos en el patio',
    'la 4 es la respuesta del alumno: prohibir no basta. Lo de la 1 y la 2 lo dicen los padres.', [
      ['obj', 'Que hay que prohibir el celular en el recreo', 'eso lo piden los padres: el alumno lo cita para responderlo.'],
      ['conc', 'Que algunos pasan el recreo mirando la pantalla', 'el alumno lo acepta; su tesis viene después, con «aun así».'],
      ['tema', 'El celular en el recreo', 'eso nombra el asunto; no dice qué sostiene el alumno.'],
      ['ext', 'Que el colegio compre pelotas y sogas', 'el texto pide juegos; no dice qué comprar.'],
    ]), 'A'],
    [Q(T('El horario de la biblioteca', ['cuaderno', 'Cuaderno de comunicados', 'la bibliotecaria', 'los padres de familia'], [
      'Se dice que la biblioteca debería abrir los sábados.',
      'Es cierto que muchos alumnos estudian ese día.',
      'Pero no hay personal para atenderla los fines de semana.',
      'Por ahora, seguirá cerrada los sábados.',
    ]), '¿Qué piensa la bibliotecaria sobre los alumnos que estudian los sábados?', 'Admite que ese día muchos se ponen a repasar',
    'con «es cierto que», la bibliotecaria acepta ese punto; aun así, no abrirá, porque falta personal.', [
      ['niega', 'Duda de que los alumnos estudien los sábados', 'no lo pone en duda: «es cierto que» lo acepta.'],
      ['obj', 'Que la biblioteca debe abrir los sábados', 'eso es lo que se dice: la bibliotecaria lo cita para responderlo.'],
      ['abs', 'Acepta que todos los alumnos estudian los sábados', 'ella dice «muchos», no todos.'],
      ['ext', 'Cree que los alumnos deberían descansar los sábados', 'el texto no dice eso: no abre porque falta personal.'],
    ]), 'E'],
  ];

  const AHORA_2 = [
    Q(T('La hora de entrada', ['mural', 'Periódico mural de 5.º', 'una alumna de 5.º C', 'los lectores del periódico mural'], [
      'Algunos proponen entrar a las ocho y media, para dormir más.',
      'Es cierto que muchos llegamos con sueño.',
      'Pero entrar más tarde también es salir más tarde, ya de noche.',
      'Prefiero que se mantenga la entrada a las ocho.',
    ]), null, 'Que el horario de ingreso no cambie',
    'la 4 es lo que la autora sostiene; la 1 es lo que otros proponen, y la 2 la acepta sin cambiar de idea.', [
      ['obj', 'Entrar a las ocho y media, para dormir más', 'eso lo proponen otros: la autora lo cita para responderlo.'],
      ['conc', 'Que muchos alumnos llegan con sueño', 'la autora lo acepta; su tesis viene después.'],
      ['ext', 'Que los alumnos se acuesten más temprano', 'el texto no dice eso.'],
    ]),
    Q(T('El bus escolar', ['folleto', 'Carta a la asociación de padres', 'el comité de transporte', 'las familias'], [
      'Hay quien dice que un bus escolar sale muy caro.',
      'Es verdad que cuesta más que la combi.',
      'Pero recoge a los niños en la puerta de su casa.',
      'Proponemos contratar un bus para primaria.',
    ]), '¿Qué piensa el comité sobre el precio del bus?', 'Reconoce que el bus es más costoso',
    'con «es verdad que», el comité acepta ese punto; aun así, propone el bus, porque recoge a los niños en su puerta.', [
      ['niega', 'Cree que el bus cuesta lo mismo que la combi', 'el comité no lo niega: «es verdad que» acepta que cuesta más.'],
      ['abs', 'Acepta que el bus es lo más caro de todo', 'el comité dice que cuesta más que la combi, no que sea lo más caro de todo.'],
      ['nada', 'El comité no dice nada sobre el precio', 'la 2 sí habla del precio: acepta que es mayor.'],
    ]),
    Q(T('El hámster del aula', ['cartel', 'Puerta del aula de 1.º B', 'la tutora de 1.º B', 'los padres de familia'], [
      'El hámster se queda en el aula.',
      'Algunos padres creen que un hámster en el aula distrae a los niños.',
      'Es cierto que los primeros días todos quieren mirarlo.',
      'Pero cuidarlo por turnos les enseña responsabilidad.',
    ]), null, 'Que la mascota siga viviendo en el salón',
    'la 1 dice lo que sostiene la tutora, y la 4 da su razón; la 2 es lo que creen algunos padres, y la 3 la acepta de paso.', [
      ['obj', 'Que un hámster en el aula distrae a los niños', 'eso lo creen algunos padres: la tutora lo cita para responderlo.'],
      ['conc', 'Que los primeros días todos quieren mirarlo', 'la tutora lo acepta de paso; su tesis está en la 1.'],
      ['ext', 'Que el hámster vivirá en casa de la tutora', 'el texto no dice eso.'],
    ]),
    Q(T('El buzo de Educación Física', ['cuaderno', 'Cuaderno de comunicados de 4.º', 'el profesor de Educación Física', 'los padres de familia'], [
      'Se dice que el buzo del colegio abriga poco.',
      'Es cierto que en las mañanas de junio hace mucho frío.',
      'Pero debajo del buzo se puede usar una chompa delgada.',
      'El buzo sigue siendo obligatorio.',
    ]), '¿Qué piensa el profesor sobre el frío de junio?', 'Acepta que en las mañanas hace mucho frío',
    'con «es cierto que», el profesor acepta ese punto; aun así, mantiene el buzo y propone una chompa debajo.', [
      ['niega', 'Cree que en junio no hace tanto frío', '«es cierto que» no rechaza: acepta que hace mucho frío.'],
      ['obj', 'Que el buzo del colegio abriga poco', 'eso es lo que se dice: el profesor lo cita para responderlo.'],
      ['abs', 'Acepta que en junio hace frío todo el día', 'el profesor habla de las mañanas, no de todo el día.'],
    ]),
    Q(T('Música para estudiar', ['mural', 'Periódico mural de 5.º', 'un alumno de 5.º B', 'los lectores del periódico mural'], [
      'Muchos profesores creen que estudiar con música distrae.',
      'Es verdad que una canción con letra puede distraer.',
      'Sin embargo, una música suave sin letra ayuda a concentrarse en un aula ruidosa.',
    ]), null, 'Que una música suave sin letra ayuda a concentrarse',
    'la 3 es lo que sostiene el alumno; la 1 la creen los profesores, y la 2 la acepta de paso.', [
      ['obj', 'Que estudiar con música distrae', 'eso lo creen muchos profesores: el alumno lo cita para responderlo.'],
      ['conc', 'Que una canción con letra puede distraer', 'el alumno lo acepta de paso; su tesis viene después del «sin embargo».'],
      ['tema', 'La música y el estudio', 'eso nombra el asunto; no dice qué sostiene el alumno.'],
    ]),
    Q(T('La kermés del aniversario', ['mensaje', 'Grupo de padres de 3.º A', 'la delegada de 3.º A', 'los padres de 3.º A'], [
      'Algunos dicen que la kermés deja muy poca ganancia.',
      'Es cierto que el año pasado se ganó poco.',
      'Pero fue porque llovió, y casi nadie vino.',
      'Propongo hacerla otra vez, bajo techo.',
    ]), '¿Qué piensa la delegada sobre la ganancia del año pasado?', 'Acepta que el año pasado se ganó poco',
    'con «es cierto que», la delegada acepta ese punto; lo explica por la lluvia y propone repetir la kermés.', [
      ['niega', 'Cree que el año pasado se ganó bastante', '«es cierto que» no rechaza: acepta que se ganó poco.'],
      ['nada', 'La delegada no habla de la ganancia', 'la 2 sí habla de ella: acepta que fue poca.'],
      ['ext', 'Acepta que conviene cobrar más caro', 'el mensaje no habla de precios.'],
    ]),
  ];

  const L1_2 = [
    [Q(T('La salida al museo', ['cuaderno', 'Cuaderno de comunicados de 2.º', 'la tutora de 2.º A', 'los padres de familia'], [
      'Algunos padres creen que la salida al museo es solo un paseo.',
      'Pero los alumnos llevarán una ficha para completar en cada sala.',
      'Por eso la salida es parte de la clase de Historia.',
    ]), null, 'Que la salida al museo es parte de la clase',
    'la 3 es lo que sostiene la tutora; la 1 es lo que creen algunos padres, y ella lo cita para responderlo.', [
      ['obj', 'Que la salida al museo es solo un paseo', 'eso lo creen algunos padres: la tutora lo cita para responderlo.'],
    ]), 'obj'],
    [Q(T('Las clases de quechua', ['mural', 'Periódico mural de 3.º', 'una alumna de 3.º A', 'los lectores del periódico mural'], [
      'Se dice que aprender quechua en el colegio es perder el tiempo.',
      'Es cierto que no viene en el examen de admisión.',
      'Pero en Puno muchos abuelos hablan quechua, y con él podemos conversar con ellos.',
    ]), null, 'Que aprender quechua en el colegio vale la pena',
    'la 3, tras el «pero», es lo que la autora defiende; la 1 la cita para responderla, y la 2 la acepta de paso.', [
      ['conc', 'Que el quechua no viene en el examen de admisión', 'la autora lo acepta de paso; su tesis viene después.'],
    ]), 'conc'],
    [Q(T('El agua del caño', ['cartel', 'Pasillo del primer piso', 'el comité de salud', 'los alumnos'], [
      'Algunos dicen que el agua del caño se puede tomar.',
      'Es cierto que se ve limpia.',
      'Pero sin hervir puede traer microbios.',
      'Toma agua solo del bidón.',
    ]), '¿Qué piensa el comité sobre cómo se ve el agua del caño?', 'Acepta que se ve limpia',
    'con «es cierto que», el comité acepta que el agua se ve limpia; aun así, pide tomar agua del bidón.', [
      ['niega', 'Dice que el agua del caño se ve sucia', '«es cierto que» no rechaza: acepta que se ve limpia.'],
    ]), 'c'],
    [Q(T('El periódico mural', ['folleto', 'Boletín del colegio', 'el director del periódico mural', 'los alumnos'], [
      'Hay quien piensa que nadie lee el periódico mural.',
      'Es verdad que pocos se detienen a leerlo en el recreo.',
      'Pero si cada aula escribe una nota, cada aula querrá leer la suya.',
    ]), null, 'Que con una nota de cada aula, el periódico mural se leerá',
    'la 3 es lo que sostiene el director; la 1 es lo que piensan otros, y la 2 la acepta de paso.', [
      ['conc', 'Que pocos leen el periódico mural en el recreo', 'el director lo acepta de paso; su tesis viene después.'],
    ]), 'c'],
    [Q(T('La banda escolar', ['mensaje', 'Grupo de padres de la banda', 'el profesor de la banda', 'los padres de familia'], [
      'Algunos padres creen que la banda quita tiempo para estudiar.',
      'Es cierto que se ensaya dos tardes por semana.',
      'Pero los ensayos terminan a las cinco, y queda la noche para las tareas.',
    ]), '¿Qué piensa el profesor sobre los ensayos de dos tardes?', 'Acepta que se ensaya dos tardes por semana',
    'con «es cierto que», el profesor lo acepta; aun así, cree que queda tiempo para estudiar.', [
      ['niega', 'Niega que se ensaye dos tardes por semana', '«es cierto que» no niega: acepta que se ensaya dos tardes.'],
    ]), 'niega'],
  ];

  const L2_2 = [
    Q(T('El celular guardado', ['cuaderno', 'Cuaderno de comunicados de 5.º', 'el auxiliar de 5.º', 'los padres de familia'], [
      'El celular se queda guardado hasta la salida.',
      'Algunos padres piden que sus hijos lo tengan encima todo el día.',
      'Es cierto que a veces necesitan avisar algo a casa.',
      'Pero para eso pueden usar el teléfono de la dirección.',
    ]), null, 'Que el celular quede guardado hasta la salida',
    'la 1 es lo que sostiene el auxiliar, y la 4 lo defiende; la 2 la piden algunos padres, y la 3 la acepta de paso.', [
      ['obj', 'Que los alumnos tengan el celular encima todo el día', 'eso lo piden algunos padres: el auxiliar lo cita para responderlo.'],
      ['conc', 'Que a veces los alumnos necesitan avisar a casa', 'el auxiliar lo acepta de paso; su tesis está en la 1.'],
    ]),
    Q(T('Los trabajos en grupo', ['mural', 'Periódico mural de 4.º', 'un alumno de 4.º C', 'los lectores del periódico mural'], [
      'Se dice que en los trabajos en grupo uno trabaja y los demás miran.',
      'Es cierto que eso pasa a veces.',
      'Pero si cada uno firma la parte que hizo, se nota quién trabajó.',
    ]), '¿Qué piensa el autor sobre que uno trabaje y los demás miren?', 'Admite que ocurre de vez en cuando',
    'con «es cierto que», el autor acepta que a veces pasa; aun así, propone que cada uno firme su parte.', [
      ['niega', 'Niega que eso pase en los trabajos en grupo', 'el autor no lo niega: «es cierto que» acepta que a veces pasa.'],
      ['abs', 'Acepta que eso pasa siempre en los grupos', 'el autor dice «a veces», no siempre.'],
    ]),
    Q(T('Los juegos florales', ['cartel', 'Puerta de la sala de profesores', 'la profesora de Comunicación', 'los alumnos'], [
      'Algunos creen que los juegos florales son solo para los que escriben bien.',
      'Es verdad que hay premios para los mejores poemas.',
      'Pero también se premia al aula que más participe.',
      'Anímate a participar aunque nunca hayas escrito un poema.',
    ]), null, 'Que participen también quienes nunca escribieron un poema',
    'la 4 es lo que pide la profesora; la 1 la creen algunos, y ella la cita para responderla.', [
      ['obj', 'Que los juegos florales son para los que escriben bien', 'eso lo creen algunos: la profesora lo cita para responderlo.'],
      ['ext', 'Que el mejor poema irá al periódico mural', 'el cartel no dice eso.'],
    ]),
    Q(T('El almuerzo en el aula', ['mensaje', 'Grupo de padres de 1.º C', 'la tutora de 1.º C', 'los padres de 1.º C'], [
      'Algunos padres piden que los niños almuercen en el aula y no en el comedor.',
      'Es cierto que el comedor es ruidoso.',
      'Pero en el aula no hay lavadero para lavarse las manos.',
      'Los niños seguirán almorzando en el comedor.',
    ]), '¿Qué piensa la tutora sobre el ruido del comedor?', 'Reconoce que el lugar es bullicioso',
    'con «es cierto que», la tutora acepta que el comedor es ruidoso; aun así, mantiene el almuerzo ahí.', [
      ['nada', 'La tutora no dice nada sobre el ruido', 'la 2 sí lo dice: acepta que el comedor es ruidoso.'],
      ['niega', 'Cree que el comedor es tranquilo', '«es cierto que» no rechaza: acepta el ruido.'],
    ]),
    Q(T('El Día del Maestro', ['folleto', 'Boletín del colegio', 'el municipio escolar', 'los alumnos'], [
      'Proponemos que cada aula escriba una carta a sus profesores.',
      'Hay quien piensa que el Día del Maestro se celebra con regalos caros.',
      'Es cierto que los profesores merecen un buen agasajo.',
      'Pero una carta de cada aula vale más que un regalo comprado.',
    ]), null, 'Que cada aula les escriba una carta a sus maestros',
    'la 1 es lo que propone el municipio escolar, y la 4 lo defiende; la 2 la piensan otros, y la 3 la acepta sin cambiar de idea.', [
      ['conc', 'Que los profesores merecen un buen agasajo', 'el municipio escolar lo acepta; su tesis está en la 1.'],
      ['obj', 'Que el Día del Maestro se celebra con regalos caros', 'eso lo piensan otros: el municipio escolar lo cita para responderlo.'],
    ]),
  ];

  const L3_2 = [
    Q(T('La feria de ciencias', ['folleto', 'Boletín del colegio', 'el profesor de Ciencia y Tecnología', 'los padres de familia'], [
      'Se dice que la feria de ciencias solo premia a quien gasta más en su maqueta.',
      'Es cierto que algunas maquetas cuestan mucho.',
      'Pero el jurado califica la pregunta y el experimento, no la maqueta.',
      'Por eso cualquier alumno puede ganar con materiales de casa.',
    ]), null, 'Que cualquier alumno puede ganar con materiales de casa',
    'la 4 es lo que sostiene el profesor; la 1 es lo que se dice, y la 2 la acepta de paso.', [
      ['obj', 'Que la feria premia a quien gasta más en su maqueta', 'eso es lo que se dice: el profesor lo cita para responderlo.'],
      ['conc', 'Que algunas maquetas cuestan mucho', 'el profesor lo acepta de paso; su tesis viene después.'],
      ['abs', 'Que todas las maquetas deben hacerse con materiales de casa', 'el profesor dice que se puede ganar así, no que todas deban hacerse así.'],
      ['ext', 'Que el jurado debe ser de otro colegio', 'el texto no habla de quién forma el jurado.'],
    ]),
    Q(T('El horario del comedor', ['cuaderno', 'Cuaderno de comunicados', 'la directora', 'los padres de familia'], [
      'Algunos padres piden que el comedor atienda desde las doce.',
      'Es cierto que los más chicos salen a esa hora.',
      'Pero la cocina recién termina de preparar el almuerzo a la una.',
      'El comedor seguirá atendiendo desde la una.',
    ]), '¿Qué piensa la directora sobre la hora de salida de los más chicos?', 'Acepta que salen a las doce',
    'con «es cierto que», la directora acepta que salen a las doce; aun así, el comedor no puede abrir antes.', [
      ['niega', 'Duda de que los más chicos salgan a las doce', '«es cierto que» no pone nada en duda: acepta que salen a esa hora.'],
      ['obj', 'Que el comedor debe atender desde las doce', 'eso lo piden algunos padres: la directora lo cita para responderlo.'],
      ['abs', 'Acepta que todos los alumnos salen a las doce', 'ella habla de los más chicos, no de todos.'],
      ['ext', 'Propone que los más chicos traigan lonchera', 'el texto no dice eso.'],
    ]),
    Q(T('La radio escolar', ['mural', 'Periódico mural de 4.º', 'una alumna de 4.º A', 'los lectores del periódico mural'], [
      'Propongo cinco minutos de noticias cada día en la radio escolar.',
      'Muchos creen que la radio escolar es solo música en el recreo.',
      'Es verdad que casi todo el tiempo se pone música.',
      'Sin embargo, también podría dar noticias del colegio y avisos de los profesores.',
    ]), null, 'Que la radio dé cinco minutos de noticias al día',
    'la 1 es lo que propone la autora, y la 4 lo defiende; la 2 la creen muchos, y la 3 la acepta de paso.', [
      ['obj', 'Que la radio escolar es solo música en el recreo', 'eso lo creen muchos: la autora lo cita para responderlo.'],
      ['conc', 'Que casi todo el tiempo se pone música', 'la autora lo acepta de paso; su tesis está en la 1.'],
      ['tema', 'La radio del colegio', 'eso nombra el asunto; no dice qué propone la autora.'],
      ['abs', 'Quitar toda la música de la radio escolar', 'la autora propone sumar noticias, no quitar la música.'],
    ]),
    Q(T('El examen de recuperación', ['cuaderno', 'Cuaderno de comunicados de 5.º', 'el profesor de Matemática', 'los padres de familia'], [
      'Se dice que el examen de recuperación es más difícil que el primero.',
      'Es verdad que trae problemas nuevos.',
      'Pero son del mismo tipo que los de clase.',
      'Quien repase sus prácticas puede aprobarlo.',
    ]), '¿Qué piensa el profesor sobre los problemas nuevos del examen?', 'Acepta que los hay, aunque del tipo de los de clase',
    'con «es verdad que», el profesor acepta que hay problemas nuevos; y con «pero» aclara que son del mismo tipo que los de clase.', [
      ['niega', 'Niega que el examen traiga problemas nuevos', '«es verdad que» no niega: acepta que trae problemas nuevos.'],
      ['obj', 'Que el examen de recuperación es más difícil', 'eso es lo que se dice: el profesor lo cita para responderlo.'],
      ['abs', 'Acepta que nadie aprueba el examen de recuperación', 'el profesor dice lo contrario: quien repase puede aprobar.'],
      ['nada', 'El profesor no opina sobre los problemas del examen', 'la 2 y la 3 sí hablan de ellos.'],
    ]),
    Q(T('Las loncheras', ['cartel', 'Puerta del aula de inicial', 'la profesora de inicial', 'los padres de familia'], [
      'Les pido mandar fruta y pan en la lonchera.',
      'Algunos padres creen que una lonchera con galletas es más práctica.',
      'Es cierto que se prepara más rápido.',
      'Pero una fruta y un pan alimentan más y cuestan casi lo mismo.',
    ]), null, 'Mandar fruta y pan en la lonchera',
    'la 1 es lo que pide la profesora, y la 4 da su razón; la 2 la creen algunos padres, y la 3 la acepta de paso.', [
      ['obj', 'Que una lonchera con galletas es más práctica', 'eso lo creen algunos padres: la profesora lo cita para responderlo.'],
      ['conc', 'Que una lonchera con galletas se prepara más rápido', 'la profesora lo acepta de paso; su tesis está en la 1.'],
      ['ext', 'Prohibir las galletas en el colegio', 'la profesora pide fruta y pan; no habla de prohibir.'],
      ['abs', 'Que la fruta es lo único que deben comer los niños', 'la profesora pide fruta y pan, no solo fruta.'],
    ]),
  ];

  // «En el mundo» de la idea 2. Verificado de memoria: Galileo Galilei, Dialogo sopra i due massimi sistemi del mondo
  // (Florencia, 1632); Salviati defiende el sistema de Copérnico y Simplicio el de Aristóteles y Ptolomeo, en cuatro
  // jornadas, con Sagredo como tercer interlocutor.
  const MUNDO_2 = {
    hecho: 'Galileo puso las ideas contrarias en boca de otro',
    parrafos: [
      'En 1632, Galileo Galilei publicó el Diálogo sobre los dos máximos sistemas del mundo. En el libro conversan varios personajes: Salviati defiende que la Tierra gira alrededor del Sol; Simplicio, que la Tierra está quieta en el centro.',
      'Galileo hace que Simplicio diga las objeciones más conocidas de su época, y que Salviati las responda una por una. El libro está escrito como una conversación, pero se nota qué postura defiende su autor.',
    ],
    pregunta: {
      texto: 'En el Diálogo, Simplicio dice que la Tierra no se mueve. ¿Es esa la tesis de Galileo?',
      opciones: [
        { id: 'c', texto: 'No: es una idea que el libro cita para responderla', correcta: true },
        { id: 'e1', texto: 'Sí: si está en el libro, la piensa el autor', error: 'RV53', siFuera: 'Es cierto que está en el libro, pero Galileo la pone en boca de Simplicio para que Salviati la responda.' },
        { id: 'e2', texto: 'No se sabe: el libro solo cuenta una conversación', error: 'RV34', siFuera: 'Bien que no quisiste inventar, pero Salviati responde cada objeción, y eso muestra qué postura defiende el autor.' },
      ],
      porque: 'Galileo pone en boca de Simplicio las ideas contrarias a la suya, para responderlas con Salviati.',
    },
    fuente: 'Galileo Galilei, Dialogo sopra i due massimi sistemi del mondo, Florencia, 1632.',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['A', 'C', 'B', 'B', 'A'], ['C', 'D', 'E', 'A', 'B'], 10, RES_2, AHORA_2);
  const objecionRespuesta = {
    id: 'objecion-y-respuesta',
    titulo: 'La objeción y su respuesta',
    pregunta: '¿Cómo se separa lo que el autor cita de lo que sostiene?',
    temas: ['Tesis y argumentos'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Un artículo del periódico mural', texto: 'Una alumna de 4.º escribió este artículo para el periódico mural. Antes de dar su opinión, cuenta lo que piensan otros. Así hacen muchos textos argumentativos: ponen sobre la mesa la idea contraria para responderla.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ k: 1 }) },
        { titulo: 'Dos voces en un texto', texto: 'La idea contraria a la tesis, cuando el autor la cita, se llama objeción. La respuesta del autor a esa idea es la refutación. En un texto así hablan dos voces: la de otros y la del autor.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca cada oración del artículo, o arrastra el círculo naranja hasta ella. Abajo verás de quién es la idea: de otros o de la autora.' },
      ],
    },
    actividad: 'Tocar cada oración de un artículo y ver de quién es la idea.',
    aprendizaje: 'Lo que el autor cita para responderlo no es su tesis; lo que concede, lo acepta sin cambiar de tesis.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, 'Este artículo está en el periódico mural. ¿Qué piensa el autor sobre el precio del uniforme?', 'Elige antes de ver: después lo comprobamos.',
      marcar({ s1: 'o', s2: 'i', s3: 'f', s4: 'f' }), 'Coincide: el autor acepta que es caro para algunas familias, y aun así lo defiende.'),
    mira: {
      haz: ['Mira qué concede la 2', 'Mira qué responde la 3'],
      datos: figDoc(UNIF),
      voz: 'Aceptar un punto no es cambiar de postura.',
      pasos: [
        { estado: marcar({ s1: 'o' }, { nuevo: ['s1'] }), texto: '«Se dice» presenta lo que piensan otros. El autor cita esa idea para responderla: es una objeción, y no es su tesis.',
          ecuacion: [prop('se dice'), ' = lo que dicen otros'] },
        { estado: marcar({ s1: 'o', s2: 'i' }, { nuevo: ['s2'] }), texto: '«Es cierto que» acepta un punto del otro lado: el precio. El autor no lo rechaza ni lo discute; lo concede y sigue.',
          ecuacion: [cubre('es cierto que'), ' = lo acepta'] },
        { estado: marcar({ s1: 'o', s2: 'i', s3: 'f', s4: 'f' }, { nuevo: ['s3', 's4'] }), texto: '«Pero» abre la respuesta del autor: con uniforme nadie se siente menos. Esa es su refutación, y la 4 saca de ella su tesis: mantenerlo.',
          ecuacion: [cubre('concede'), ' y después ', justo('responde')] },
      ],
    },
    regla: {
      texto: 'Un autor puede citar una objeción, una idea contraria a su tesis, para responderla: esa idea no es suya. También puede conceder: aceptar un punto del otro lado sin cambiar de tesis. Lo que responde a la objeción es la refutación, y defiende su tesis. Aquí la 3 responde y la 4 dice la tesis.',
      ecuacion: [prop('objeción'), ' · ', cubre('concesión'), ' →\u00a0', justo('refutación')],
      voz: 'Separa lo que el autor cita de lo que sostiene.',
      condicion: 'la oración la sostiene el autor: no es una idea de otros que cita, ni algo que solo acepta de paso.',
      dibujo: fig(figDoc(UNIF), marcar({ s1: 'o', s2: 'i', s3: 'f', s4: 'f' })),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: dos autores, una cuestión (rehecha, etapa 18) ----------
  // La cuestión es la pregunta que los dos textos responden distinto. Lo que los dos aceptan es el punto común (ahí no
  // se discute), y una razón de un solo texto tampoco es la cuestión. La pregunta tan amplia que cabría en otro debate,
  // tampoco.
  const I3 = {
    id: 'cuestion-y-posturas', preg: '¿Cuál es la cuestión que discuten los textos A y B?', etq: 'Respuesta',
    vozAhora: 'Otros dos textos. Busca la pregunta que responden distinto.',
    pide: 'Piden la cuestión, la postura de un texto o lo que comparten: hay que ver qué pregunta responden los dos, y cómo.',
    reglaCorta: 'La cuestión es la pregunta que A y B responden distinto. Lo que los dos aceptan es el punto común, y la razón de uno solo no es la cuestión.',
    datos: ['Texto dialéctico: reúne dos o más posturas sobre una misma pregunta.', 'Cuestión disputada: la pregunta que los textos responden distinto.', 'Punto común: lo que los dos textos aceptan.'],
  };

  // El juego: dos comités proponen cómo juntar fondos; se prueba qué pregunta es la que discuten.
  const FONDOS = AB('Los fondos del viaje', ['mural', 'Mural de 5.º', 'los alumnos de 5.º'],
    ['el comité de 5.º A', ['Hay que juntar fondos para el viaje.', 'Proponemos una feria de comidas.', 'Casi todo lo vendido es ganancia.']],
    ['el comité de 5.º B', ['Es cierto: hay que juntar fondos.', 'Pero una feria cansa a las familias.', 'Proponemos una rifa de boletos.']]);
  const PREG_3 = {
    c: { t: '¿Conviene hacer una feria de comidas para juntar los fondos?', m: { a2: 'o', b2: 'o', frase: 'f' }, lee: [justo('A dice sí; B dice no'), ': esa es la cuestión'] },
    gen: { t: '¿Es bueno hacer un viaje de promoción?', m: {}, lee: ['Ninguno discute eso: es demasiado amplio'] },
    comun: { t: '¿Hay que juntar fondos para el viaje?', m: { a1: 'i', b1: 'i' }, lee: [cubre('A y B dicen sí'), ': ahí coinciden'] },
    uno: { t: '¿Cansa mucho una feria de comidas?', m: { b2: 'o' }, lee: [prop('Solo B lo responde'), ': es una razón suya'] },
  };
  const JUEGO_3 = {
    consigna: 'Dos comités escriben sobre los fondos del viaje. Elige una pregunta y mira qué respondería cada texto.',
    mision: { texto: 'Elige la pregunta a la que A dice sí y B dice no.', logrado: val => val.k === 'c',
      bien: 'Esa es la cuestión: si conviene la feria. A dice sí; B, no.' },
    voz: 'Busca la pregunta que los dos responden distinto.',
    leyenda: [{ s: cubre('turquesa'), t: 'lo que los dos aceptan' }, { s: prop('naranja'), t: 'lo que dice uno solo: donde se separan' }, { s: justo('violeta'), t: 'la pregunta que discuten' }],
    controles: [{ id: 'k', etiqueta: 'Pregunta', opciones: [{ valor: 'gen', texto: 'el viaje' }, { valor: 'comun', texto: 'los fondos' }, { valor: 'uno', texto: 'el cansancio' }, { valor: 'c', texto: 'la feria' }], inicio: 'gen' }],
    dibujo: val => ({ datos: figDoc(FONDOS, { etiqueta: 'Pregunta', t: PREG_3[val.k].t }), estado: marcar(PREG_3[val.k].m) }),
    lectura: val => PREG_3[val.k].lee,
    minimo: 3,
  };

  // La predicción: dos textos que comparten el fin (comer más verduras) y chocan en el medio (el huerto).
  const HUERTO = AB('El huerto escolar', ['folleto', 'Boletín del colegio', 'la comunidad educativa'],
    ['la profesora de Ciencia y Tecnología', ['Los alumnos comen pocas verduras.', 'Un huerto en el colegio les enseñaría a cultivarlas y a probarlas.', 'Por eso el colegio debería tener su propio huerto.']],
    ['el director', ['Es verdad que los alumnos deben comer más verduras.', 'Pero un huerto necesita riego diario, y en vacaciones nadie lo cuidaría.', 'Mejor que el comedor sirva ensalada cada día.']]);
  const P3 = Q(HUERTO, null, 'Si conviene que el colegio tenga su propio huerto',
    'la profesora dice que sí, y el director, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si los alumnos deben comer más verduras', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si el huerto se podría regar en vacaciones', 'eso solo lo plantea el director: es una de sus razones.'],
      ['gen', 'Cómo deben alimentarse los alumnos en el colegio y en su casa', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
    ]);
  const FRASE_3 = { etiqueta: 'Cuestión', t: '¿Conviene que el colegio tenga su propio huerto?' };

  const RES_3 = [
    [Q(AB('Las tareas del fin de semana', ['mural', 'Periódico mural de 4.º', 'los lectores del periódico mural'],
      ['una alumna de 4.º A', ['Queremos aprender más.', 'Por eso los profesores deberían dejar tareas los fines de semana.']],
      ['un alumno de 4.º B', ['Yo también quiero aprender más.', 'Pero el fin de semana es para la familia: nada de tareas.']]),
    null, 'Si conviene dejar tareas los fines de semana',
    'la alumna dice que sí, y el alumno, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si los alumnos quieren aprender más', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si el fin de semana es para la familia', 'eso solo lo dice el texto B: es su razón.'],
      ['gen', 'Cómo debería ser la educación escolar en el Perú de hoy', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
      ['ext', 'Si los profesores dejan demasiadas tareas', 'ninguno de los dos textos habla de cuántas tareas hay.'],
    ]), 'E'],
    [Q(AB('La feria del libro', ['folleto', 'Boletín del colegio', 'los alumnos'],
      ['el comité de lectura', ['La feria del libro debería ser en el patio.', 'Ahí entra más gente y se ve desde la puerta.']],
      ['la bibliotecaria', ['El patio es más grande, es verdad.', 'Pero si llueve, los libros se mojan; mejor en la biblioteca.']]),
    '¿Qué sostiene el texto B?', 'Que la feria no sea en el patio, sino en la biblioteca',
    'la bibliotecaria acepta que el patio es más grande, y aun así propone la biblioteca, porque la lluvia mojaría los libros.', [
      ['cruz', 'Que la feria debe ser en el patio', 'eso lo sostiene el texto A, el del comité.'],
      ['niega', 'Que el patio no es más grande que la biblioteca', 'B no lo niega: acepta que el patio es más grande.', { abre: 'Bien que viste que eso no es lo que B propone' }],
      ['abs', 'Que la feria nunca debe hacerse en el patio', 'B lo dice por la lluvia; no dice «nunca».'],
      ['ext', 'Que la feria debe hacerse en verano', 'el texto B no habla de fechas.'],
    ]), 'C'],
    [Q(AB('El recreo de primaria', ['mural', 'Mural de la dirección', 'los padres de familia'],
      ['la auxiliar de primaria', ['Los niños de primaria necesitan correr en el recreo.', 'Que salgan solos al patio grande.']],
      ['la profesora de primer grado', ['Claro que necesitan correr.', 'Pero en el patio grande los empujan los de secundaria; mejor un patio solo para ellos.']]),
    '¿En qué coinciden los textos A y B?', 'En que los niños necesitan correr',
    'la auxiliar lo dice, y la profesora lo acepta con «claro que»; discrepan en dónde deben correr.', [
      ['todo', 'En nada: la auxiliar y la profesora chocan en todo', 'los dos aceptan que los niños necesitan correr; solo discrepan en el lugar.'],
      ['cruz', 'En que los niños deben salir al patio grande', 'eso lo propone solo el texto A; B propone otro patio.'],
      ['ext', 'En que los de secundaria son un peligro', 'el texto A no dice eso.'],
      ['abs', 'En que todos los niños deben correr siempre', 'los textos no dicen «todos» ni «siempre».'],
    ]), 'D'],
    [Q(AB('El agua del recreo', ['cartel', 'Pasillo del colegio', 'los alumnos'],
      ['el comité de salud', ['En el recreo, muchos compran gaseosa.', 'Hay que poner un bebedero de agua en el patio.']],
      ['el encargado del quiosco', ['Es verdad que se vende mucha gaseosa.', 'Pero un bebedero se malogra pronto; mejor vender agua en botella.']]),
    null, 'Si conviene poner un bebedero en el patio',
    'el comité dice que sí, y el encargado, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si en el recreo se vende mucha gaseosa', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si un bebedero se malogra pronto', 'eso solo lo dice el texto B: es su razón.'],
      ['gen', 'La salud de los alumnos', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
      ['ext', 'Si se debe prohibir la gaseosa', 'ninguno de los dos habla de prohibirla.'],
    ]), 'A'],
  ];

  const AHORA_3 = [
    Q(AB('El día del deporte', ['mural', 'Mural del patio', 'los alumnos'],
      ['el profesor de Educación Física', ['El día del deporte debe ser un campeonato.', 'Competir motiva a entrenar.']],
      ['la psicóloga del colegio', ['Motivar a entrenar está bien.', 'Pero un campeonato deja a muchos en la banca; mejor juegos en que todos participen.']]),
    null, 'Si el día del deporte debe ser un campeonato',
    'el profesor dice que sí, y la psicóloga, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si conviene motivar a entrenar', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si un campeonato deja a muchos en la banca', 'eso solo lo dice el texto B: es su razón.'],
      ['gen', 'El deporte en el colegio', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
    ]),
    Q(AB('La lista de útiles', ['cuaderno', 'Cuaderno de comunicados', 'los padres de familia'],
      ['la tutora de 1.º', ['Cada niño debe traer sus propios útiles.', 'Así aprende a cuidar sus cosas.']],
      ['la asociación de padres', ['Cuidar las cosas es importante.', 'Pero comprar junto sale más barato; mejor una caja común de útiles por aula.']]),
    '¿Qué sostiene el texto B?', 'Que los materiales se compren juntos, para el salón',
    'la asociación acepta que cuidar las cosas importa, y aun así propone una caja común, porque sale más barato.', [
      ['cruz', 'Que cada niño debe traer sus propios útiles', 'eso lo sostiene el texto A, el de la tutora.'],
      ['niega', 'Que cuidar las cosas no es importante', 'B no lo niega: acepta que es importante.', { abre: 'Bien que viste que eso no es lo que B propone' }],
      ['ext', 'Que el colegio debe regalar los útiles', 'el texto B no dice eso.'],
    ]),
    Q(AB('El paradero del colegio', ['folleto', 'Carta a la municipalidad', 'el alcalde'],
      ['la junta de padres', ['Frente al colegio, las combis paran donde quieren.', 'Pedimos un paradero en la esquina.']],
      ['los comerciantes de la cuadra', ['Es cierto que las combis paran donde quieren.', 'Pero un paradero en la esquina tapa nuestras tiendas; mejor a media cuadra.']]),
    '¿En qué coinciden los textos A y B?', 'En que las combis se estacionan sin orden',
    'la junta lo dice, y los comerciantes lo aceptan con «es cierto que»; discrepan en dónde poner el paradero.', [
      ['todo', 'En nada: la junta y los comerciantes chocan en todo', 'los dos aceptan que las combis paran donde quieren; solo discrepan en el lugar del paradero.'],
      ['cruz', 'En que el paradero debe ir en la esquina', 'eso lo pide solo el texto A.'],
      ['ext', 'En que hay demasiadas combis', 'ninguno de los dos dice eso.'],
    ]),
    Q(AB('La biblioteca del aula', ['mural', 'Mural de 3.º', 'los alumnos de 3.º'],
      ['una alumna de 3.º A', ['Leer en el aula nos ayuda.', 'Cada alumno debería traer un libro de su casa para la biblioteca del aula.']],
      ['un alumno de 3.º B', ['Sí, leer en el aula ayuda.', 'Pero no hay libros en todas las casas; mejor pedirlos prestados a la biblioteca municipal.']]),
    null, 'Si cada alumno debe traer un libro de su casa',
    'la alumna dice que sí, y el alumno, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si leer en el aula ayuda', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si en todas las casas hay libros', 'eso solo lo plantea el texto B: es su razón.'],
      ['gen', 'Cuánto leen los alumnos de primaria y secundaria en el Perú', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
    ]),
    Q(AB('El paseo de fin de año', ['mensaje', 'Grupo de padres de 6.º', 'los padres de 6.º'],
      ['la delegada', ['Propongo ir a la isla de los Uros.', 'Los niños conocerán cómo se vive sobre el lago.']],
      ['el tesorero', ['Conocer los Uros sería bonito.', 'Pero el bote cuesta mucho; mejor un paseo al cerro, que es gratis.']]),
    '¿Qué sostiene el texto A?', 'Que el paseo sea a la isla de los Uros',
    'la delegada propone los Uros y da su razón: los niños conocerán cómo se vive sobre el lago.', [
      ['cruz', 'Que el paseo sea al cerro, porque es gratis', 'eso lo propone el texto B, el del tesorero.'],
      ['abs', 'Que todos los paseos deben ser sobre el lago', 'la delegada habla de este paseo, no de todos.'],
      ['ext', 'Que el bote a los Uros es barato', 'la delegada no habla del precio.'],
    ]),
    Q(AB('Los exámenes bimestrales', ['folleto', 'Boletín del colegio', 'los padres de familia'],
      ['el profesor de Matemática', ['Hay que saber cuánto aprendió cada alumno.', 'Por eso sirve un examen escrito al final del bimestre.']],
      ['la profesora de Arte', ['También quiero saber cuánto aprendió cada uno.', 'Pero en Arte eso se ve mejor en un trabajo que en un examen.']]),
    '¿En qué coinciden los textos A y B?', 'En medir el avance de todos los alumnos',
    'el profesor lo dice, y la profesora lo acepta con «también»; discrepan en cómo saberlo.', [
      ['todo', 'En nada: el profesor y la profesora chocan en todo', 'los dos quieren saber cuánto aprendió cada alumno; discrepan en cómo saberlo.'],
      ['cruz', 'En que conviene un examen escrito al final', 'eso lo dice solo el texto A.'],
      ['uno', 'En que en Arte se ve mejor con un trabajo', 'eso solo lo dice el texto B.'],
    ]),
  ];

  const L1_3 = [
    [Q(AB('La música en la formación', ['mural', 'Mural del patio', 'los alumnos'],
      ['el municipio escolar', ['La formación de los lunes se hace larga.', 'Pongamos música al entrar.']],
      ['el auxiliar', ['Es verdad que se hace larga.', 'Pero con música nadie escucha los avisos; mejor acortarla.']]),
    null, 'Si conviene poner música en la formación',
    'el municipio escolar dice que sí, y el auxiliar, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si la formación de los lunes se hace larga', 'eso lo aceptan los dos: ahí no discuten.'],
    ]), 'comun'],
    [Q(AB('Los asientos del bus', ['cartel', 'Puerta del bus escolar', 'los alumnos'],
      ['la profesora de turno', ['Hay peleas por los asientos de atrás.', 'Cada alumno tendrá un asiento fijo.']],
      ['un alumno de 5.º', ['Las peleas son un problema, sí.', 'Pero con asiento fijo nadie elige con quién sentarse; mejor turnarse los de atrás.']]),
    null, 'Si cada alumno debe tener un asiento fijo',
    'la profesora dice que sí, y el alumno, que no: esa es la pregunta que responden distinto.', [
      ['uno', 'Si se puede elegir con quién sentarse', 'eso solo lo plantea el texto B: es su razón.'],
    ]), 'c'],
    [Q(AB('El huerto de la azotea', ['folleto', 'Boletín del colegio', 'los padres de familia'],
      ['el club de Ciencias', ['La azotea está vacía.', 'Ahí podríamos sembrar hierbas para el comedor.']],
      ['el director', ['Sembrar hierbas para el comedor es buena idea.', 'Pero la azotea no tiene baranda, y es peligroso subir.']]),
    '¿Qué sostiene el texto B?', 'Que no conviene sembrar en la azotea, porque no tiene baranda',
    'el director acepta sembrar hierbas, y aun así rechaza la azotea: sin baranda, subir es peligroso.', [
      ['cruz', 'Que conviene sembrar hierbas en la azotea', 'sembrar en la azotea lo propone el texto A; B acepta las hierbas, no la azotea.'],
    ]), 'cruz'],
    [Q(AB('Las vacaciones útiles', ['mural', 'Mural de la entrada', 'los padres de familia'],
      ['la profesora de Comunicación', ['En vacaciones, los chicos olvidan lo que aprendieron.', 'El colegio debería dar un taller de lectura en enero.']],
      ['un padre de familia', ['Es cierto que se olvida mucho en vacaciones.', 'Pero enero es para viajar al campo con la familia.']]),
    '¿En qué coinciden los textos A y B?', 'En que en vacaciones se olvida lo aprendido',
    'la profesora lo dice, y el padre lo acepta con «es cierto que»; discrepan en el taller de enero.', [
      ['todo', 'En nada: se oponen de principio a fin', 'los dos aceptan que en vacaciones se olvida; discrepan en el taller.'],
    ]), 'todo'],
    [Q(AB('El ajedrez en el recreo', ['cartel', 'Puerta del aula de innovación', 'los alumnos'],
      ['el club de ajedrez', ['El ajedrez enseña a pensar.', 'Que el aula de innovación abra en el recreo para jugar.']],
      ['el profesor de innovación', ['Que el ajedrez enseña a pensar, nadie lo duda.', 'Pero en el recreo las computadoras quedarían sin cuidado.']]),
    '¿En qué coinciden los textos A y B?', 'En que el ajedrez enseña a pensar',
    'el club lo dice, y el profesor lo acepta con «nadie lo duda»; discrepan en abrir el aula en el recreo.', [
      ['cruz', 'En que el aula debe abrir en el recreo', 'eso lo pide solo el texto A.'],
    ]), 'c'],
  ];

  const L2_3 = [
    Q(AB('Las bancas del patio', ['mural', 'Mural del patio', 'los alumnos'],
      ['el municipio escolar', ['En el recreo no hay dónde sentarse.', 'Pedimos bancas de cemento en el patio.']],
      ['la profesora de Educación Física', ['Es verdad que faltan asientos.', 'Pero las bancas quitarían espacio para jugar; mejor ponerlas en el pasillo.']]),
    null, 'Si conviene poner bancas en el patio',
    'el municipio escolar dice que sí, y la profesora, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si faltan asientos en el recreo', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si las bancas quitan espacio para jugar', 'eso solo lo plantea el texto B: es su razón.'],
    ]),
    Q(AB('El concurso de danzas', ['folleto', 'Boletín del colegio', 'los alumnos'],
      ['la profesora de Arte', ['Cada aula debería presentar una danza de su región.', 'Así conoceríamos danzas de muchas regiones del Perú.']],
      ['el subdirector', ['Conocer danzas es valioso.', 'Pero los ensayos quitan horas de clase; mejor que bailen solo dos aulas.']]),
    '¿Qué sostiene el texto A?', 'Una danza por aula, de su región',
    'la profesora lo propone y da su razón: así se conocerían danzas de muchas regiones.', [
      ['cruz', 'Que bailen solo dos aulas', 'eso lo propone el texto B, el del subdirector.'],
      ['ext', 'Que las danzas se presenten en el aniversario', 'el texto A no dice cuándo.'],
    ]),
    Q(AB('El reciclaje de papel', ['mural', 'Mural de la entrada', 'los alumnos'],
      ['el comité ambiental', ['Se bota mucho papel en las aulas.', 'Pongamos una caja de reciclaje en cada aula.']],
      ['el personal de limpieza', ['Es verdad: se bota mucho papel.', 'Pero las cajas se llenan de basura; mejor una sola caja en la entrada, vigilada.']]),
    '¿En qué coinciden los textos A y B?', 'En que se bota mucho papel',
    'el comité lo dice, y el personal de limpieza lo acepta con «es verdad»; discrepan en dónde poner las cajas.', [
      ['todo', 'En nada: los dos textos se oponen en todo', 'los dos aceptan que se bota mucho papel; discrepan en dónde poner las cajas.'],
      ['cruz', 'En que conviene una caja en cada aula', 'eso lo propone solo el texto A.'],
    ]),
    Q(AB('La hora del almuerzo', ['cuaderno', 'Cuaderno de comunicados', 'los padres de familia'],
      ['la nutricionista', ['Los chicos de secundaria almuerzan muy tarde, a las dos.', 'El almuerzo debería ser a la una.']],
      ['el subdirector', ['Las dos es tarde, de acuerdo.', 'Pero a la una todavía hay clases; mejor un refrigerio a las once.']]),
    null, 'Si el almuerzo debe adelantarse a la una',
    'la nutricionista dice que sí, y el subdirector, que no: esa es la pregunta que responden distinto.', [
      ['gen', 'Qué deben comer los escolares a media mañana y a mediodía', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
      ['comun', 'Si almorzar a las dos es tarde', 'eso lo aceptan los dos: ahí no discuten.'],
    ]),
    Q(AB('Los partidos del recreo', ['mural', 'Mural del patio', 'los alumnos'],
      ['los alumnos de 5.º', ['La losa es de todos.', 'Que los partidos del recreo sean por turnos, un día para cada grado.']],
      ['los alumnos de 1.º', ['Los turnos suenan justos.', 'Pero así jugaríamos solo un día a la semana; mejor dividir la losa en dos.']]),
    '¿Qué sostiene el texto B?', 'Que conviene dividir la losa en dos',
    'los de 1.º aceptan que los turnos suenan justos, y aun así proponen dividir la losa, para jugar más días.', [
      ['cruz', 'Que los partidos sean por turnos, por grado', 'eso lo proponen los de 5.º, en el texto A.'],
      ['niega', 'Que los turnos son injustos', 'B no dice eso: acepta que suenan justos.', { abre: 'Bien que viste que B no quiere los turnos' }],
    ]),
  ];

  const L3_3 = [
    Q(AB('Las clases en días de helada', ['folleto', 'Boletín de la UGEL', 'los padres de familia'],
      ['la directora', ['En junio, las heladas enferman a muchos niños.', 'En los días de helada, las clases deberían ser virtuales.']],
      ['un padre de familia', ['Cuidar a los niños del frío es lo primero.', 'Pero en el campo muchas familias no tienen internet; mejor entrar más tarde esos días.']]),
    null, 'Si las clases deben ser virtuales',
    'la directora dice que sí, y el padre, que no: esa es la pregunta que responden distinto.', [
      ['comun', 'Si hay que cuidar a los niños del frío', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si las familias del campo tienen internet', 'eso solo lo plantea el texto B: es su razón.'],
      ['gen', 'Cómo mejorar la educación en las escuelas del campo', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
      ['esp', 'En qué mes empiezan las heladas', 'el texto A lo menciona de paso: es un detalle, no lo que se discute.'],
    ]),
    Q(AB('Los premios del concurso', ['mural', 'Mural de la dirección', 'los alumnos'],
      ['el comité del aniversario', ['El concurso de comparsas necesita premios.', 'Que el primer puesto gane una salida a Puno.']],
      ['la tesorera de la asociación de padres', ['Un premio anima a participar, sí.', 'Pero una salida para un aula sola cuesta mucho; mejor diplomas y una tarde libre.']]),
    '¿Qué sostiene el texto B?', 'Que los premios sean diplomas y una tarde libre',
    'la tesorera acepta que un premio anima, y aun así propone premios que cuesten menos: diplomas y una tarde libre.', [
      ['cruz', 'Que el primer puesto gane una salida a Puno', 'eso lo propone el texto A, el del comité.'],
      ['niega', 'Que los premios no animan a participar', 'B no lo niega: acepta que un premio anima.', { abre: 'Bien que viste que B no quiere ese premio' }],
      ['abs', 'Que ningún concurso debe dar premios', 'B propone otros premios, no quitarlos.'],
      ['ext', 'Que el concurso de comparsas se suspenda', 'el texto B no dice eso.'],
    ]),
    Q(AB('La tienda escolar', ['folleto', 'Boletín del colegio', 'los padres de familia'],
      ['la nutricionista', ['Los alumnos comen demasiadas golosinas.', 'La tienda escolar debería vender solo fruta y refrescos naturales.']],
      ['el concesionario de la tienda', ['Es cierto que se comen demasiadas golosinas.', 'Pero si solo vendo fruta, los chicos comprarán afuera; mejor vender de las dos cosas.']]),
    '¿En qué coinciden los textos A y B?', 'En que los alumnos comen demasiadas golosinas',
    'la nutricionista lo dice, y el concesionario lo acepta con «es cierto que»; discrepan en qué vender.', [
      ['todo', 'En nada: se oponen de principio a fin', 'los dos aceptan que se comen demasiadas golosinas; discrepan en qué vender.'],
      ['cruz', 'En que la tienda venda solo fruta y refrescos', 'eso lo propone solo el texto A.'],
      ['uno', 'En que los chicos comprarían afuera', 'eso solo lo dice el texto B.'],
      ['ext', 'En que las golosinas deben prohibirse en el colegio', 'ninguno de los dos habla de prohibirlas.'],
    ]),
    Q(AB('La calculadora en los exámenes', ['mural', 'Periódico mural de 5.º', 'los lectores del periódico mural'],
      ['un alumno de 5.º A', ['Los exámenes deben medir lo que sabemos.', 'Por eso, en los exámenes de Matemática, el celular debe estar apagado.']],
      ['una alumna de 5.º B', ['Medir lo que sabemos, de acuerdo.', 'Pero en la vida real se usa calculadora; que se permita la del celular.']]),
    null, 'Si se permite la calculadora del celular en el examen',
    'el alumno dice que no, y la alumna, que sí: esa es la pregunta que responden distinto.', [
      ['comun', 'Si los exámenes deben medir lo que se sabe', 'eso lo aceptan los dos: ahí no discuten.'],
      ['uno', 'Si en la vida real se usa calculadora', 'eso solo lo plantea el texto B: es su razón.'],
      ['gen', 'El uso del celular', 'abarca a los dos textos, y ahí cabrían muchas otras discusiones.'],
      ['media', 'Si se permite la calculadora y si los exámenes son difíciles', 'la segunda parte no está en los textos: nadie dice si los exámenes son difíciles.'],
    ]),
    Q(AB('La limpieza del aula', ['cuaderno', 'Cuaderno de la delegada de 2.º B', 'los alumnos de 2.º B'],
      ['la delegada', ['El aula queda sucia al final del día.', 'Propongo que cada día limpien cuatro alumnos, por turnos.']],
      ['el tutor', ['Es verdad que el aula queda sucia.', 'Pero los turnos se olvidan; mejor que cada uno limpie su sitio antes de salir.']]),
    '¿Qué sostiene el texto A?', 'Turnos de cuatro alumnos por día',
    'la delegada propone turnos de cuatro alumnos, porque el aula queda sucia al final del día.', [
      ['cruz', 'Que cada uno limpie su sitio antes de salir', 'eso lo propone el texto B, el del tutor.'],
      ['media', 'Turnos de limpieza por grupos, solo los viernes', 'la primera parte es de la delegada; ella dice «cada día», no solo los viernes.'],
      ['abs', 'Que todos limpien el aula todos los días', 'la delegada propone cuatro por día, no todos.'],
      ['ext', 'Que el colegio contrate más personal de limpieza', 'el texto A no dice eso.'],
    ]),
  ];

  // «En el mundo» de la idea 3 (2.ª auditoría, 23 dic: reemplaza a la Oxford Union, que no se pudo cotejar). Cotejado en
  // la Stanford Encyclopedia of Philosophy: «Samuel Clarke» (cartas con Leibniz, 1715-1716, cinco de cada uno, por medio
  // de la princesa Carolina; el espacio absoluto, «aquello en que las cosas están») y «Absolute and Relational Space and
  // Motion: Classical Theories» (Leibniz, tercera carta, §4: el espacio es «un orden de coexistencias»).
  const MUNDO_3 = {
    hecho: 'Leibniz y Clarke discutieron por carta qué es el espacio',
    parrafos: [
      'Entre 1715 y 1716, el filósofo alemán Leibniz y el inglés Samuel Clarke, que defendía las ideas de Newton, discutieron por carta. Las cartas pasaban por las manos de la princesa Carolina, que seguía el debate.',
      'Uno de los temas de esas cartas fue qué es el espacio. Para Clarke, el espacio existe por sí mismo: es aquello en que están las cosas. Para Leibniz, el espacio es solo el orden que las cosas guardan entre sí. Los dos hablaban del mismo asunto, pero cada uno respondía de un modo distinto.',
    ],
    pregunta: {
      texto: 'Clarke sostiene que el espacio existe por sí mismo; Leibniz, que es solo el orden entre las cosas. ¿Cuál es la cuestión de ese debate?',
      opciones: [
        { id: 'c', texto: 'Si el espacio existe por sí mismo', correcta: true },
        { id: 'e1', texto: 'Que el espacio es el orden entre las cosas', error: 'RV60', siFuera: 'Es cierto que Leibniz defiende eso, pero es la respuesta de un solo lado: la cuestión es la pregunta que los dos responden distinto.' },
        { id: 'e2', texto: 'El espacio y las cosas', error: 'RV2', siFuera: 'Es cierto que los dos hablan de eso, pero es tan amplio que ahí cabrían muchos otros debates.' },
      ],
      porque: 'A esa pregunta, Clarke responde que sí y Leibniz que no: es la pregunta que los dos responden distinto.',
    },
    fuente: 'Stanford Encyclopedia of Philosophy, «Samuel Clarke» (correspondencia con Leibniz, 1715-1716).',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['C', 'A', 'B', 'C', 'B'], ['B', 'C', 'D', 'E', 'A'], 20, RES_3, AHORA_3);
  const debate = {
    id: 'cuestion-y-posturas',
    titulo: 'Dos autores, una cuestión',
    pregunta: '¿Qué discuten dos textos que parecen decir cosas distintas?',
    temas: ['La cuestión disputada', 'Puntos de vista en un debate'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Dos comités, un mural', texto: 'Los comités de 5.º A y 5.º B pegaron sus propuestas en el mismo mural. Los dos hablan del viaje de promoción, pero no proponen lo mismo. Un texto así, con dos posturas que se responden, es un texto dialéctico.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(FONDOS), estado: {} } },
        { titulo: 'Las palabras del debate', texto: 'En un debate, la cuestión disputada es la pregunta que los dos lados responden distinto. Lo que los dos aceptan se llama punto común. Saber cuál es cuál ordena todo lo demás.' },
        { titulo: 'Qué mirar al jugar', texto: 'Abajo hay cuatro preguntas posibles. Elige una y mira, en el mural, qué respondería cada comité. Busca la pregunta que separa a los dos textos.' },
      ],
    },
    actividad: 'Elegir una pregunta y ver qué respondería cada uno de dos textos.',
    aprendizaje: 'La cuestión es la pregunta que dos textos responden distinto; lo que los dos aceptan es el punto común.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'Una profesora y el director escriben en el boletín del colegio. ¿Qué cuestión discuten?', 'Elige antes de ver: después lo comprobamos.',
      marcar({ a1: 'i', b1: 'i', a3: 'o', b2: 'o' }), 'Coincide: los dos quieren más verduras; discuten si el huerto es el camino.'),
    mira: {
      haz: ['Mira dónde se separan', 'Escribe la cuestión'],
      datos: figDoc(HUERTO, FRASE_3),
      voz: 'Coincidir en algo no cierra la discusión.',
      pasos: [
        { estado: marcar({ a1: 'i', b1: 'i' }, { nuevo: ['a1', 'b1'], tapar: ['frase'] }), texto: 'Los dos aceptan lo mismo: los alumnos deben comer más verduras. Ese es el punto común, y ahí no hay nada que discutir.',
          ecuacion: [cubre('punto común'), ': más verduras'] },
        { estado: marcar({ a1: 'i', b1: 'i', a3: 'o', b2: 'o' }, { nuevo: ['a3', 'b2'], tapar: ['frase'] }), texto: 'Se separan en el camino: la profesora quiere un huerto, y el director dice que no se podría cuidar. Chocan las propuestas, no el fin.',
          ecuacion: [prop('A: huerto sí'), ' · ', prop('B: huerto no')] },
        { estado: marcar({ a1: 'i', b1: 'i', a3: 'o', b2: 'o', frase: 'f' }, { nuevo: ['frase'] }), texto: 'La cuestión es la pregunta que los dos responden distinto: ¿conviene un huerto? El riego en vacaciones no es la cuestión: es solo una razón del director.',
          ecuacion: [justo('cuestión'), ': A dice sí, B dice no'] },
      ],
    },
    regla: {
      texto: 'Un texto dialéctico reúne posturas distintas sobre una misma pregunta. Esa pregunta es la cuestión disputada: A la responde de un modo y B de otro. Lo que los dos aceptan es el punto común, y no es la cuestión. Una razón de un solo texto tampoco lo es: es una pieza de su postura.',
      ecuacion: [justo('cuestión'), ': A dice sí, B dice no'],
      voz: 'Busca la pregunta que los dos responden distinto.',
      condicion: 'los dos textos responden tu pregunta, y la responden distinto; si dicen lo mismo, es un punto común.',
      dibujo: fig(figDoc(HUERTO, FRASE_3), marcar({ a1: 'i', b1: 'i', a3: 'o', b2: 'o', frase: 'f' })),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: tesis, antítesis y síntesis (rehecha, etapa 18) ----------
  // Una síntesis recoge algo válido de cada postura en una salida nueva: no repite un lado ni los pega tal cual. Pero
  // un texto dialéctico puede cerrar sin síntesis, con las razones de cada lado claras (desacuerdo razonado), y el
  // orden en que hablan los lados no decide quién tiene razón.
  const I4 = {
    id: 'tesis-antitesis-sintesis', preg: '¿Qué propuesta es una síntesis de los textos A y B?', etq: 'Respuesta',
    vozAhora: 'Otro debate. Mira qué recoge de cada lado.',
    pide: 'Piden una salida que recoja a los dos lados, o cómo cierra el texto: hay que ver qué toma de cada postura.',
    reglaCorta: 'Una síntesis recoge una razón de cada lado en una salida nueva. Repetir un lado o pegar los dos tal cual no es síntesis, y un debate puede cerrar sin ella.',
    datos: ['Tesis y antítesis: dos posturas contrarias sobre una misma cuestión.', 'Síntesis: salida que recoge algo válido de cada postura.', 'Desacuerdo razonado: cierre sin acuerdo, con las razones de cada lado claras.'],
  };

  // El juego: dos alumnos discuten el celular en clase; se prueban cuatro cierres.
  const CELU = AB('El celular en clase', ['mural', 'Periódico mural de 5.º', 'los lectores del periódico mural'],
    ['un alumno de 5.º A', ['El celular en clase distrae: llegan mensajes a cada rato.', 'Hay que prohibirlo en el aula.']],
    ['una alumna de 5.º B', ['En clase, el celular sirve para buscar datos al momento.', 'Hay que permitirlo en el aula.']]);
  const CIERRES = {
    repite: { t: 'Que se prohíba el celular en el aula, porque distrae.', m: { a1: 'i', b1: 'o', frase: 'o' }, lee: [prop('Repite el texto A'), ': deja fuera a B'] },
    pega: { t: 'Que el celular esté prohibido y permitido en el aula.', m: { a2: 'o', b2: 'o', frase: 'o' }, lee: [prop('Pega los dos lados'), ': se contradice'] },
    cambia: { t: 'Que el colegio compre más computadoras.', m: { frase: 'o' }, lee: [prop('No recoge ningún lado'), ': cambia de asunto'] },
    integra: { t: 'Que el celular esté guardado y se saque solo cuando el profesor pida buscar algo.', m: { a1: 'i', b1: 'i', frase: 'f' }, lee: [justo('Recoge una razón de cada lado'), ': es una síntesis'] },
  };
  const JUEGO_4 = {
    consigna: 'Dos alumnos discuten el celular en clase. Elige un cierre y mira qué razón recoge de cada texto.',
    mision: { texto: 'Elige el cierre que recoge una razón de cada lado.', logrado: val => val.k === 'integra',
      bien: 'Toma la distracción de A y la búsqueda de datos de B: es una síntesis.' },
    voz: 'Mira qué toma el cierre de cada texto.',
    leyenda: [{ s: cubre('turquesa'), t: 'la razón que el cierre recoge' }, { s: prop('naranja'), t: 'lo que queda fuera o choca' }, { s: justo('violeta'), t: 'el cierre que recoge a los dos' }],
    controles: [{ id: 'k', etiqueta: 'Cierre', opciones: [{ valor: 'repite', texto: 'prohibir' }, { valor: 'pega', texto: 'las dos cosas' }, { valor: 'cambia', texto: 'computadoras' }, { valor: 'integra', texto: 'guardarlo' }], inicio: 'repite' }],
    dibujo: val => ({ datos: figDoc(CELU, { etiqueta: 'Cierre', t: CIERRES[val.k].t }), estado: marcar(CIERRES[val.k].m) }),
    lectura: val => CIERRES[val.k].lee,
    minimo: 3,
  };

  // La predicción: un boletín que presenta los dos lados y no decide. ¿Le falta algo?
  const SAB = T('Clases de repaso los sábados', ['folleto', 'Boletín de la asociación de padres', 'la asociación de padres', 'las familias'], [
    'Algunos padres piden clases de repaso los sábados, para preparar el examen de admisión.',
    'Otros responden que el sábado es el único día para descansar y ayudar en casa.',
    'Los dos lados quieren que a los alumnos les vaya bien.',
    'Este boletín no decide: deja las razones de cada lado para la asamblea del viernes.',
  ]);
  const P4 = Q(SAB, '¿Qué hace el boletín con el debate de los sábados?', 'Lo deja sin acuerdo, con las razones claras',
    'la 4 no elige ni junta: deja claras las razones de los dos lados para que la asamblea decida. Es un desacuerdo razonado.', [
      ['exige', 'Queda incompleto, porque no llega a una síntesis', 'un texto dialéctico puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
      ['gana', 'Les da la razón a los que piden descansar', 'que hablen después no los hace ganar: la 4 dice que el boletín no decide.'],
      ['comun', 'Dice que los dos lados ya están de acuerdo', 'los dos quieren que a los alumnos les vaya bien, y aun así discrepan sobre los sábados.', { abre: 'Bien que viste lo que comparten los dos lados' }],
    ]);

  const RES_4 = [
    [Q(AB('El plan lector', ['mural', 'Periódico mural de 3.º', 'los lectores del periódico mural'],
      ['una alumna de 3.º A', ['Leer un libro al mes nos hace mejores lectores.', 'El plan lector debe ser obligatorio.']],
      ['un alumno de 3.º B', ['Un libro impuesto se lee a la fuerza y se olvida.', 'El plan lector debe ser libre.']]),
    null, 'Un libro al mes, elegido de una lista',
    'recoge la razón de A, leer cada mes, y la de B, que el libro no se imponga: cada uno elige el suyo.', [
      ['repite', 'Un libro al mes, obligatorio e igual para el aula', 'eso repite el texto A y deja fuera la razón de B: el libro impuesto.'],
      ['pega', 'Que el plan lector sea obligatorio y libre a la vez', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Que el colegio compre más libros para la biblioteca', 'no recoge a ningún lado: cambia de asunto.'],
      ['abs', 'Que nadie lea libros en el colegio', 'ninguno de los dos lados pide eso.'],
    ]), 'B'],
    [Q(T('La hora de salida', ['folleto', 'Boletín del colegio', 'el municipio escolar', 'los padres de familia'], [
      'Unos padres piden que la salida sea a las dos, para almorzar en casa.',
      'Otros prefieren las tres, para que haya talleres por la tarde.',
      'Ambos lados buscan lo mejor para los alumnos.',
      'El municipio escolar no elige: presenta las dos razones para la votación de mayo.',
    ]), '¿Cómo cierra el boletín el debate sobre la hora de salida?', 'Sin acuerdo, dejando claras las razones de cada lado',
    'la 4 no elige ni junta: presenta las dos razones para que se vote. Es un desacuerdo razonado.', [
      ['exige', 'Queda incompleto, porque no propone una síntesis', 'un texto puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
      ['gana', 'Les da la razón a los que prefieren las tres', 'que hablen después no los hace ganar: la 4 dice que el municipio escolar no elige.'],
      ['comun', 'Dice que los dos lados ya están de acuerdo', 'los dos buscan lo mejor para los alumnos, y aun así discrepan en la hora.', { abre: 'Bien que viste lo que comparten los dos lados' }],
      ['ext', 'Propone salir a las dos y media', 'el boletín no propone ninguna hora.'],
    ]), 'D'],
    [Q(AB('El buzo de deporte', ['cuaderno', 'Cuaderno de comunicados', 'los padres de familia'],
      ['la asociación de padres', ['El buzo del colegio cuesta mucho.', 'Que cada alumno haga deporte con la ropa que tenga.']],
      ['el profesor de Educación Física', ['Con el buzo del colegio, en los campeonatos se reconoce al equipo.', 'Que el buzo siga siendo obligatorio.']]),
    null, 'Ropa libre en clase y buzo en campeonatos',
    'recoge la razón de A, que el buzo cuesta mucho, y la de B, reconocer al equipo: el buzo queda para los campeonatos.', [
      ['repite', 'Exigir el uniforme deportivo en cada clase', 'eso repite el texto B y deja fuera la razón de A: el precio.'],
      ['pega', 'Que el buzo sea obligatorio y que no lo sea', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Que los campeonatos se jueguen en otro colegio', 'no recoge a ningún lado: cambia de asunto.'],
      ['abs', 'Que ningún alumno use buzo nunca más', 'ninguno de los dos lados pide eso.'],
    ]), 'C'],
    [Q(T('El patio del recreo', ['mural', 'Mural de la dirección', 'el municipio escolar', 'los alumnos'], [
      'Los de secundaria quieren el patio para jugar fútbol.',
      'Los de primaria dicen que la pelota los golpea.',
      'Proponemos que el fútbol se juegue en la mitad del patio, con una malla en medio.',
    ]), '¿Qué hace la 3 con el debate del patio?', 'Recoge algo de cada lado en una salida nueva',
    'la 3 deja jugar fútbol, como piden los de secundaria, y protege a los de primaria con la malla: es una síntesis.', [
      ['repite', 'Les da la razón a los de secundaria', 'la 3 también protege a los de primaria con la malla.'],
      ['gana', 'Le da la razón al último que habló', 'la 3 no elige a quien habló último: junta lo que pide cada lado.'],
      ['pega', 'Junta las dos posturas, aunque se contradicen', 'la salida no se contradice: cada lado tiene su mitad.'],
      ['comun', 'Muestra que los dos lados piden lo mismo', 'unos quieren jugar y otros no ser golpeados: piden cosas distintas.', { abre: 'Bien que buscaste lo que une a los dos lados' }],
    ]), 'A'],
  ];

  const AHORA_4 = [
    Q(AB('El concurso de matemática', ['mural', 'Mural de 4.º', 'los alumnos de 4.º'],
      ['el profesor de Matemática', ['Un concurso con premio anima a estudiar.', 'Que haya un concurso de matemática cada bimestre.']],
      ['la psicóloga', ['Competir solo, frente a todos, pone nerviosos a muchos alumnos.', 'Que no haya concursos.']]),
    null, 'Concurso con premio, pero por equipos',
    'recoge la razón de A, el premio que anima, y la de B: en equipo nadie compite solo frente a todos.', [
      ['repite', 'Uno individual cada bimestre, con premio al primero', 'eso repite el texto A y deja fuera la razón de B: los nervios.'],
      ['pega', 'Hacerlo y no hacerlo al mismo tiempo', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Más horas de matemática a la semana', 'no recoge a ningún lado: cambia de asunto.'],
    ]),
    Q(T('Los perros del barrio', ['folleto', 'Boletín de la junta vecinal', 'la junta vecinal', 'los vecinos'], [
      'Unos vecinos piden recoger a los perros de la calle, porque muerden.',
      'Otros dicen que esos perros cuidan las casas de noche.',
      'Los dos lados quieren un barrio seguro.',
      'La junta no decide: presentará las dos razones en la asamblea.',
    ]), '¿Cómo cierra el boletín el debate sobre los perros?', 'Sin acuerdo y con razones claras de cada lado',
    'la 4 no elige ni junta: deja las dos razones para la asamblea. Es un desacuerdo razonado.', [
      ['exige', 'Queda incompleto, porque no llega a una síntesis', 'un texto puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
      ['gana', 'Les da la razón a los que dicen que los perros cuidan', 'que hablen después no los hace ganar: la 4 dice que la junta no decide.'],
      ['comun', 'Dice que los dos lados piden lo mismo', 'los dos quieren un barrio seguro, y aun así discrepan sobre los perros.', { abre: 'Bien que viste lo que comparten los dos lados' }],
    ]),
    Q(AB('El quiosco saludable', ['cartel', 'Ventana del quiosco', 'los alumnos'],
      ['la nutricionista', ['Las frituras hacen daño si se comen a diario.', 'El quiosco no debe vender frituras.']],
      ['el municipio escolar', ['A los alumnos les gustan las papas fritas.', 'El quiosco debe seguir vendiéndolas.']]),
    null, 'Frituras solo los viernes',
    'recoge la razón de A, no comer frituras a diario, y la de B, que gustan: se venden un día a la semana.', [
      ['repite', 'Vender papas fritas cada día', 'eso repite el texto B y deja fuera la razón de A: el daño diario.'],
      ['pega', 'Prohibir las frituras y seguir vendiéndolas', 'junta las dos posturas tal cual, y se contradicen.'],
      ['abs', 'Prohibir toda comida en el quiosco', 'ninguno de los dos lados pide eso.'],
    ]),
    Q(T('La pizarra digital', ['folleto', 'Boletín del colegio', 'la dirección', 'los padres de familia'], [
      'Unos profesores quieren usar la pizarra digital en todas sus clases.',
      'Otros dicen que se malogra si la usan muchos.',
      'La dirección decide que cada aula la use dos horas por día, con un encargado.',
    ]), '¿Qué hace la 3 con el debate de la pizarra?', 'Recoge algo de cada lado en una salida nueva',
    'la 3 deja usar la pizarra, como piden unos, y la cuida con horas y encargado, como piden otros: es una síntesis.', [
      ['repite', 'Les da la razón a los que quieren usarla en sus clases', 'la 3 limita el uso a dos horas: también atiende a los que temen que se malogre.'],
      ['gana', 'Le da la razón al último que habló', 'la 3 no elige a quien habló último: junta lo que pide cada lado.'],
      ['comun', 'Muestra que los dos lados piden lo mismo', 'unos quieren usarla más y otros cuidarla: piden cosas distintas.', { abre: 'Bien que buscaste lo que une a los dos lados' }],
    ]),
    Q(AB('La salida de los viernes', ['mensaje', 'Grupo de padres de 2.º', 'los padres de 2.º'],
      ['una madre de familia', ['Los viernes, los niños salen cansados.', 'Que los viernes salgan una hora antes.']],
      ['el tutor', ['Los viernes hay taller de lectura, y a los niños les gusta.', 'Que la salida siga igual.']]),
    null, 'Salir antes los viernes y mover el taller a otro día',
    'recoge la razón de A, el cansancio, y la de B, el taller que gusta: se sale antes y el taller no se pierde.', [
      ['repite', 'Mantener el horario actual', 'eso repite el texto B y deja fuera la razón de A: el cansancio.'],
      ['pega', 'Salir antes y salir a la misma hora', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Que los niños duerman más temprano los jueves en la noche', 'no recoge a ningún lado: cambia de asunto.'],
    ]),
    Q(T('El examen del taller de robótica', ['cartel', 'Puerta del taller de robótica', 'el profesor de robótica', 'los alumnos'], [
      'Unos alumnos piden un examen para entrar al taller, porque hay pocas computadoras.',
      'Otros dicen que un examen deja fuera a quien nunca tuvo una computadora.',
      'Los dos lados quieren que el taller funcione bien.',
      'Este cartel no decide: la asamblea de alumnos votará el lunes.',
    ]), '¿Cómo cierra el cartel el debate del taller?', 'No decide y deja a la vista las razones de cada lado',
    'la 4 no elige ni junta: las dos razones irán a la asamblea. Es un desacuerdo razonado.', [
      ['exige', 'Queda incompleto, porque le falta una síntesis', 'un texto puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
      ['gana', 'Les da la razón a los que rechazan el examen', 'que hablen después no los hace ganar: el cartel dice que no decide.'],
      ['comun', 'Dice que los dos lados piensan igual', 'los dos quieren que el taller funcione, y aun así discrepan sobre el examen.', { abre: 'Bien que viste lo que comparten los dos lados' }],
    ]),
  ];

  const L1_4 = [
    [Q(AB('Las mascotas en el colegio', ['cartel', 'Puerta de la dirección', 'los alumnos'],
      ['el club de animales', ['Cuidar un animal enseña responsabilidad.', 'Que cada aula tenga una mascota.']],
      ['la enfermera', ['Algunos alumnos tienen alergia a los animales.', 'Que no haya mascotas en el colegio.']]),
    null, 'Un pez en cada aula: se cuida y no da alergia',
    'recoge la razón de A, cuidar un animal, y la de B, la alergia: un pez se cuida y no da alergia.', [
      ['repite', 'Que cada aula tenga un gato o un perro', 'eso repite el texto A y deja fuera la razón de B: la alergia.'],
    ]), 'c'],
    [Q(AB('El volumen de la música', ['mural', 'Mural del patio', 'los alumnos'],
      ['los alumnos de 5.º', ['La música en el recreo nos alegra.', 'Que se ponga música fuerte en el recreo.']],
      ['los profesores', ['La música fuerte no deja conversar.', 'Que no se ponga música.']]),
    null, 'Música suave, que alegre y deje conversar',
    'recoge la razón de A, que alegra, y la de B: suave, deja conversar.', [
      ['repite', 'Que no se ponga música en el recreo', 'eso repite el texto B y deja fuera la razón de A: que alegra.'],
    ]), 'repite'],
    [Q(AB('Las tareas impresas', ['cuaderno', 'Cuaderno de comunicados', 'los padres de familia'],
      ['el profesor de Comunicación', ['Escribir en computadora enseña a corregir rápido.', 'Que las tareas se entreguen impresas.']],
      ['una madre de familia', ['No en todas las casas hay impresora.', 'Que las tareas se entreguen a mano.']]),
    null, 'Escribir en computadora y entregar por correo, sin imprimir',
    'recoge la razón de A, escribir en computadora, y la de B, la falta de impresora: se entrega sin imprimir.', [
      ['pega', 'Entregar las tareas impresas y a mano a la vez', 'junta las dos posturas tal cual, y se contradicen.'],
    ]), 'pega'],
    [Q(T('El horario de los talleres', ['folleto', 'Boletín del colegio', 'la coordinadora de talleres', 'los padres de familia'], [
      'Unos padres quieren los talleres en la mañana del sábado, porque entre semana trabajan hasta tarde.',
      'Otros los prefieren los miércoles en la tarde, para no perder el fin de semana.',
      'La coordinadora no decide: deja las dos razones para la reunión de padres.',
    ]), '¿Cómo cierra el boletín el debate de los talleres?', 'Sin acuerdo, con las razones de cada lado claras',
    'la 3 no elige ni junta: deja las dos razones para la reunión. Es un desacuerdo razonado.', [
      ['exige', 'Queda incompleto, porque no llega a una síntesis', 'un texto puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
    ]), 'exige'],
    [Q(T('Las vacaciones de medio año', ['mural', 'Mural de la dirección', 'el director', 'los padres de familia'], [
      'Unos padres piden las vacaciones de medio año en junio, antes de las heladas fuertes.',
      'Otros las quieren en julio, cuando hay fiestas en los pueblos.',
      'El director no elige: enviará las dos razones a la UGEL.',
    ]), '¿Cómo cierra el director el debate de las vacaciones?', 'Sin acuerdo, enviando las razones de cada lado',
    'la 3 no elige ni junta: envía las dos razones a la UGEL. Es un desacuerdo razonado.', [
      ['gana', 'Les da la razón a los que quieren julio', 'que hablen después no los hace ganar: el director no elige.'],
    ]), 'c'],
  ];

  const L2_4 = [
    Q(AB('La biblioteca en el recreo', ['mural', 'Mural de la biblioteca', 'los alumnos'],
      ['el club de lectura', ['En el recreo, muchos quieren leer tranquilos.', 'Que la biblioteca abra en el recreo.']],
      ['la bibliotecaria', ['En el recreo no hay quien atienda los préstamos.', 'Que la biblioteca siga cerrada en el recreo.']]),
    null, 'Abrir solo para leer en sala',
    'recoge la razón de A, leer tranquilos, y la de B, que no hay quien preste libros: se lee en sala, sin prestar.', [
      ['repite', 'Que la biblioteca siga cerrada en el recreo', 'eso repite el texto B y deja fuera la razón de A.'],
      ['pega', 'Abrir la biblioteca en el recreo y dejarla cerrada', 'junta las dos posturas tal cual, y se contradicen.'],
    ]),
    Q(T('La feria gastronómica', ['folleto', 'Boletín del colegio', 'el comité de la feria', 'los padres de familia'], [
      'Unos padres quieren que la feria sea en el patio del colegio, que ya tiene mesas y agua.',
      'Otros prefieren la plaza del barrio, donde pasa más gente.',
      'El comité no decide: llevará las dos razones a la asamblea.',
    ]), '¿Cómo cierra el comité el debate de la feria?', 'Sin acuerdo, con las razones a la vista',
    'la 3 no elige ni junta: lleva las dos razones a la asamblea. Es un desacuerdo razonado.', [
      ['gana', 'Les da la razón a los que prefieren la plaza', 'que hablen después no los hace ganar: el comité no decide.'],
      ['exige', 'Queda incompleto, porque no propone una síntesis', 'un texto puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
    ]),
    Q(AB('El celular en la excursión', ['mensaje', 'Grupo de padres de 4.º', 'los padres de 4.º'],
      ['una madre de familia', ['En la excursión, quiero poder llamar a mi hija.', 'Que los chicos lleven su celular.']],
      ['el profesor a cargo', ['Con celular, los chicos no miran nada del paseo.', 'Que nadie lleve celular.']]),
    null, 'Que el profesor guarde los celulares y los entregue para llamar',
    'recoge la razón de A, poder llamar, y la de B, mirar el paseo: el celular se guarda y se entrega para llamar.', [
      ['repite', 'Que cada chico lleve su celular en el paseo, como siempre', 'eso repite el texto A y deja fuera la razón de B.'],
      ['ext', 'Que la excursión dure menos horas que el año pasado', 'no recoge a ningún lado: cambia de asunto.'],
    ]),
    Q(T('Los turnos de la losa', ['mural', 'Mural del patio', 'el municipio escolar', 'los alumnos'], [
      'Los de 5.º quieren la losa para entrenar vóley en el recreo.',
      'Los de 1.º dicen que ellos nunca la pueden usar.',
      'Proponemos que los de 5.º entrenen lunes y miércoles, y los de 1.º jueguen los otros días.',
    ]), '¿Qué hace la 3 con el debate de la losa?', 'Arma una salida nueva con algo de cada lado',
    'la 3 da días de vóley a los de 5.º y días de juego a los de 1.º: es una síntesis.', [
      ['repite', 'Les da la razón a los de quinto', 'la 3 también da días a los de 1.º.'],
      ['gana', 'Le da la razón al último que habló: los de 1.º', 'la 3 no elige a quien habló último: reparte los días.'],
    ]),
    Q(AB('La pintura del aula', ['cuaderno', 'Cuaderno de la delegada de 3.º C', 'los alumnos de 3.º C'],
      ['la delegada', ['El aula está oscura.', 'Que la pintemos de amarillo claro.']],
      ['el tutor', ['La pintura amarilla se ensucia rápido.', 'Que la pintemos de gris.']]),
    null, 'Amarillo claro arriba y gris abajo',
    'recoge la razón de A, aclarar el aula, y la de B, que se ensucia: el gris va abajo, donde más se ensucia.', [
      ['repite', 'Pintar toda el aula de gris, como pide el tutor', 'eso repite el texto B y deja fuera la razón de A: el aula oscura.'],
      ['ext', 'Cambiar todas las carpetas del aula', 'no recoge a ningún lado: cambia de asunto.'],
    ]),
  ];

  const L3_4 = [
    Q(AB('El examen de inglés', ['folleto', 'Boletín del colegio', 'los padres de familia'],
      ['la profesora de Inglés', ['Para aprender inglés hay que hablarlo.', 'Que el examen sea solo oral.']],
      ['el coordinador académico', ['Un examen oral toma mucho tiempo con cuarenta alumnos.', 'Que el examen sea solo escrito.']]),
    null, 'Que sea escrito, con una conversación corta',
    'recoge la razón de A, hablar inglés, y la de B, el poco tiempo: la parte oral es corta.', [
      ['repite', 'Que el examen sea solo oral, sin límite de tiempo', 'eso repite el texto A y deja fuera la razón de B: el tiempo.'],
      ['pega', 'Que el examen sea solo oral y solo escrito', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Que el examen se tome en otro salón', 'no recoge a ningún lado: cambia de asunto.'],
      ['abs', 'Que ningún curso tenga examen', 'ninguno de los dos lados pide eso.'],
    ]),
    Q(T('El nombre de la promoción', ['mensaje', 'Grupo de la promoción', 'la comisión de la promoción', 'los alumnos de 5.º'], [
      'Unos quieren llamar a la promoción con el nombre del profesor que se jubila, porque nos enseñó cinco años.',
      'Otros prefieren el nombre de un sabio de Puno, para recordar de dónde somos.',
      'Las dos propuestas buscan honrar a alguien.',
      'La comisión no elige: las dos razones irán a votación.',
    ]), '¿Cómo cierra la comisión el debate del nombre?', 'Sin acuerdo, con las razones de cada lado claras',
    'la 4 no elige ni junta: las dos razones irán a votación. Es un desacuerdo razonado.', [
      ['exige', 'Queda incompleto, porque no llega a una síntesis', 'un texto puede cerrar sin síntesis: basta que las razones de cada lado queden claras.'],
      ['gana', 'Les da la razón a los que prefieren al sabio de Puno', 'que hablen después no los hace ganar: la comisión no elige.'],
      ['comun', 'Dice que los dos lados ya están de acuerdo', 'las dos buscan honrar a alguien, y aun así proponen nombres distintos.', { abre: 'Bien que viste lo que comparten los dos lados' }],
      ['ext', 'Propone juntar los dos nombres', 'la comisión no propone ningún nombre.'],
    ]),
    Q(AB('La limpieza en primer grado', ['mural', 'Mural de 1.º A', 'los padres de 1.º A'],
      ['la tutora', ['Los niños aprenden a ser ordenados limpiando su aula.', 'Que los niños limpien el aula cada viernes.']],
      ['un padre de familia', ['Los niños de seis años pueden lastimarse con escobas grandes.', 'Que limpie solo el personal del colegio.']]),
    null, 'Que los niños ordenen y el personal barra',
    'recoge la razón de A, aprender orden, y la de B, el peligro de las escobas: los niños ordenan y no barren.', [
      ['repite', 'Que los niños barran el aula cada viernes', 'eso repite el texto A y deja fuera la razón de B.'],
      ['pega', 'Que los niños limpien y que no limpien', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Que el colegio contrate más personal', 'no recoge a ningún lado: cambia de asunto.'],
      ['cruz', 'Que la tutora pide que limpie solo el personal', 'eso lo pide el padre, en el texto B.'],
    ]),
    Q(T('El ruido de la banda', ['folleto', 'Boletín del colegio', 'la dirección', 'los padres de familia'], [
      'Los vecinos se quejan del ruido de la banda en los ensayos.',
      'La banda dice que necesita ensayar para el desfile.',
      'La dirección decide que se ensaye en el coliseo del barrio, lejos de las casas.',
    ]), '¿Qué hace la 3 con el debate de la banda?', 'Recoge algo de cada lado en una salida nueva',
    'la 3 deja ensayar a la banda y aleja el ruido de las casas: atiende a los dos lados. Es una síntesis.', [
      ['repite', 'Les da la razón a los vecinos, que se quejan del ruido', 'la banda sigue ensayando: la 3 también atiende a la banda.'],
      ['gana', 'Le da la razón al último que habló', 'la 3 no elige a quien habló último: busca un lugar que sirva a los dos.'],
      ['pega', 'Junta los dos lados, aunque se contradicen', 'la salida no se contradice: la banda ensaya y el ruido queda lejos.'],
      ['comun', 'Muestra que vecinos y banda piden lo mismo', 'unos quieren silencio y otros ensayar: piden cosas distintas.', { abre: 'Bien que buscaste lo que une a los dos lados' }],
    ]),
    Q(AB('El horario de la piscina', ['cartel', 'Puerta de la piscina municipal', 'los vecinos'],
      ['los nadadores del club', ['Para entrenar se necesita la piscina vacía.', 'Que la piscina sea solo del club en las mañanas.']],
      ['las familias del barrio', ['Los niños tienen vacaciones y quieren nadar en las mañanas.', 'Que la piscina esté abierta a las familias.']]),
    null, 'Dos carriles para el club y el resto para las familias',
    'recoge la razón de A, entrenar sin gente, y la de B, que los niños naden: cada uno tiene su parte.', [
      ['repite', 'Que la piscina sea solo del club en las mañanas', 'eso repite el texto A y deja fuera la razón de B.'],
      ['pega', 'Que esté vacía y llena de familias a la vez', 'junta las dos posturas tal cual, y se contradicen.'],
      ['ext', 'Bajar el precio de la entrada a la piscina', 'no recoge a ningún lado: cambia de asunto.'],
      ['abs', 'Que nadie nade en las mañanas', 'ninguno de los dos lados pide eso.'],
    ]),
  ];

  // «En el mundo» de la idea 4. Verificado de memoria: Gustav E. Mueller, «The Hegel Legend of "Thesis-Antithesis-
  // Synthesis"», Journal of the History of Ideas 19, n.º 3 (1958), 411-414. Cotejado en la Stanford Encyclopedia of Philosophy
  // («Hegel's Dialectics»): Hegel no adoptó el lenguaje de tesis, antítesis y síntesis, que es de Fichte.
  const MUNDO_4 = {
    hecho: 'La tríada de Hegel casi no es de Hegel',
    parrafos: [
      'Se suele decir que el filósofo alemán Hegel pensaba en tres pasos: tesis, antítesis y síntesis. Pero el propio Hegel casi no usó esas tres palabras juntas en sus libros. Ese modo de hablar es de Fichte, otro filósofo alemán, anterior a él.',
      'En 1958, el profesor Gustav Mueller publicó un artículo para mostrar que atribuirle esa tríada a Hegel es una leyenda. El esquema se sigue usando para ordenar un debate, con el nombre de Hegel pegado.',
    ],
    pregunta: {
      texto: 'Según Mueller, ¿qué falla en la frase «Hegel enseñó a pensar en tesis, antítesis y síntesis»?',
      opciones: [
        { id: 'c', texto: 'Le atribuye a Hegel un esquema que casi no usó', correcta: true },
        { id: 'e1', texto: 'Nada: es la idea central de Hegel', error: 'RV7', siFuera: 'Es cierto que se repite mucho, pero Mueller mostró que Hegel casi no usó esas palabras.' },
        { id: 'e2', texto: 'Que el esquema no sirve para nada', error: 'RV11', siFuera: 'Bien que dudaste de la frase, pero el error está en a quién se atribuye el esquema; se sigue usando para ordenar debates.' },
      ],
      porque: 'El esquema existe y se usa, pero no es de Hegel: esas tres palabras vienen de Fichte.',
    },
    fuente: 'Gustav E. Mueller, «The Hegel Legend of "Thesis-Antithesis-Synthesis"», Journal of the History of Ideas 19 (1958), 411-414.',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'A', 'C', 'A', 'B'], ['E', 'A', 'B', 'C', 'D'], 30, RES_4, AHORA_4);
  const dialectica = {
    id: 'tesis-antitesis-sintesis',
    titulo: 'Tesis, antítesis y síntesis',
    pregunta: '¿Cómo puede terminar un debate entre dos posturas contrarias?',
    temas: ['Tesis, antítesis y síntesis'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Un debate en el periódico mural', texto: 'Dos alumnos de 5.º escriben sobre el celular en clase: uno pide prohibirlo y la otra, permitirlo. Cada uno da su razón. Al final de un debate así, alguien suele proponer un cierre.',
          pieza: 'rv-soporte', dibujo: { datos: figDoc(CELU), estado: {} } },
        { titulo: 'Tesis, antítesis y síntesis', texto: 'La primera postura se suele llamar tesis, y la contraria, antítesis. Una síntesis es una salida que recoge algo válido de cada lado. No toda salida que suena bien lo logra.' },
        { titulo: 'Qué mirar al jugar', texto: 'Abajo hay cuatro cierres posibles. Elige uno y mira qué razón recoge de cada texto: la de A, la de B, las dos o ninguna.' },
      ],
    },
    actividad: 'Probar cuatro cierres de un debate y ver qué recoge cada uno de cada lado.',
    aprendizaje: 'Una síntesis recoge una razón de cada lado; un debate también puede cerrar sin acuerdo, con sus razones claras.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'La asociación de padres publicó este boletín. ¿Qué hace el boletín con el debate de los sábados?', 'Elige antes de ver: después lo comprobamos.',
      marcar({ s1: 'o', s2: 'o', s3: 'i', s4: 'f' }), 'Coincide: el boletín deja a la vista las dos razones y no decide. También es un buen cierre.'),
    mira: {
      haz: ['Busca lo que comparten', 'Mira cómo cierra la 4'],
      datos: figDoc(SAB),
      voz: 'No todo debate termina en acuerdo.',
      pasos: [
        { estado: marcar({ s1: 'o', s2: 'o' }, { nuevo: ['s1', 's2'] }), texto: 'La 1 es la tesis: repaso los sábados. La 2 es la antítesis: descanso los sábados. Van en el mismo naranja porque chocan; cada una trae su razón.',
          ecuacion: [prop('la 1, tesis'), ' frente a ', prop('la 2, antítesis')] },
        { estado: marcar({ s1: 'o', s2: 'o', s3: 'i' }, { nuevo: ['s3'] }), texto: 'La 3 muestra lo que comparten: los dos lados quieren que a los alumnos les vaya bien. Aun así, la pregunta de los sábados sigue abierta.',
          ecuacion: [cubre('comparten'), ': que les vaya bien'] },
        { estado: marcar({ s1: 'o', s2: 'o', s3: 'i', s4: 'f' }, { nuevo: ['s4'] }), texto: 'La 4 no inventa una síntesis: deja claras las razones de cada lado. Ese cierre, un desacuerdo razonado, es tan válido como un acuerdo.',
          ecuacion: [justo('desacuerdo razonado'), ': cierre con razones'] },
      ],
    },
    regla: {
      texto: 'En un texto dialéctico, una postura, la tesis, se enfrenta a la contraria, la antítesis. Una síntesis es una salida que recoge algo válido de cada lado: no repite uno ni pega los dos tal cual. Pero no todo debate termina en síntesis: también puede cerrar en un desacuerdo razonado, con las razones de cada lado claras.',
      ecuacion: [prop('tesis'), ' + ', prop('antítesis'), ' → ', justo('síntesis'), ' o ', justo('desacuerdo razonado')],
      voz: 'Mira qué toma la salida de cada lado.',
      condicion: 'la salida toma algo de cada lado y no se contradice; si repite un lado o los pega, no es síntesis.',
      dibujo: fig(figDoc(CELU, { etiqueta: 'Síntesis', t: CIERRES.integra.t }), marcar({ a1: 'i', b1: 'i', frase: 'f' })),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Laboratorio (sin cambios en la etapa 18: mesas e ids tal cual) ----------
  // Las tres mesas usan la pieza rv-texto y los juegos de la versión 0.2.0 de la unidad. Esos juegos ya no son los de
  // las ideas (que pasaron a rv-soporte), así que se guardan aquí, solo para el laboratorio. Sus colores son los de la
  // teoría (2.ª auditoría, 23 dic): turquesa, lo que apoya o los dos aceptan; naranja, lo citado y lo que dice uno solo;
  // violeta, lo que se busca (la tesis, la cuestión). Antes: tesis naranja, objeción carmín y cuestión verde.
  const RV = () => Kit.piezas['rv-texto'];
  const corto = (fn, t) => {
    // El trozo de color no se parte: con 14 letras o menos cabe en la miniatura de un caso guardado del laboratorio.
    if (t.length <= 14) return fn(t);
    const k = [t.indexOf(': '), t.indexOf(', ')].filter(i => i > 0).sort((a, b) => a - b)[0];
    if (k && k <= 14) return [fn(t.slice(0, k)), t.slice(k)];
    const ps = t.split(' '); let n = 1;
    while (n < ps.length && ps.slice(0, n + 1).join(' ').length <= 14) n++;
    return [fn(ps.slice(0, n).join(' ')), ' ' + ps.slice(n).join(' ')];
  };
  const razon = t => ({ v: 'c-i', t }), tesis = t => ({ v: 'c-f', t }), cuestion = t => ({ v: 'c-f', t }), objecion = t => ({ v: 'c-o', t }), postura = t => ({ v: 'c-o', t });
  const lista = (titulo, ors, id = 'o', pre = 'o') => ({ id, titulo, modo: 'lista', fragmentos: ors.map((t, k) => ({ id: `${pre}${k + 1}`, t })) });
  const CEL = ['Algunos dicen que el celular en clase solo distrae.', 'Sin embargo, bien usado es una herramienta valiosa.', 'Permite buscar datos al instante.', 'También sirve para grabar y revisar experimentos.', 'Por eso, conviene enseñar a usarlo, no prohibirlo.'];
  const ROL = { 1: ['Objeción citada para responderla', 'o'], 2: ['Tesis: lo que el autor defiende', 'f'], 3: ['Razón que apoya la tesis', 'i'], 4: ['Otra razón', 'i'], 5: ['Conclusión: retoma la tesis', 'f'] };
  const JUEGO_CELULAR = {
    consigna: 'Arrastra el círculo naranja por las oraciones y mira qué papel cumple cada una: tesis, razón, conclusión u objeción.',
    voz: 'No todo lo que aparece en el texto lo defiende el autor.',
    controles: [{ id: 'k', etiqueta: 'Marca', opciones: [1, 2, 3, 4, 5].map(k => ({ valor: k, texto: `${k}` })) }],
    dibujo: val => ({ datos: { esquinaLibre: true, secciones: [lista('Texto', CEL)] }, estado: { marcas: { [`o${val.k}`]: ROL[val.k][1] }, sellos: { o: { t: ROL[val.k][0].split(':')[0], c: ROL[val.k][1] } } } }),
    lectura: val => [corto(ROL[val.k][1] === 'o' ? objecion : ROL[val.k][1] === 'f' ? tesis : razon, ROL[val.k][0])],
    minimo: 3,
    arrastres: [{
      id: 'frase', etiqueta: 'círculo de la oración', color: 'c-o',
      donde: val => RV().ancla({ esquinaLibre: true, secciones: [lista('Texto', CEL)] }, `o${val.k}`),
      mover: pt => ({ k: +RV().cercana({ esquinaLibre: true, secciones: [lista('Texto', CEL)] }, pt, CEL.map((_, j) => `o${j + 1}`)).slice(1) }),
    }],
  };
  const A = ['El tráfico del centro creció mucho este año.', 'Hay que prohibir los autos los domingos.'];
  const Bt = ['Es cierto: el tráfico del centro creció.', 'Pero prohibir autos dañaría a los comerciantes; mejor más buses.'];
  const figAB = () => ({ esquinaLibre: true, secciones: [lista('Texto A', A, 'A', 'a'), lista('Texto B', Bt, 'B', 'b')] });
  const MIRA = {
    cuestion: { marcas: { a2: 'f', b2: 'f' }, sellos: { A: { t: '¿Qué hacer?', c: 'f' } }, dice: 'Cuestión: qué hacer con el tráfico' },
    a: { marcas: { a2: 'o' }, sellos: { A: { t: 'Postura de A', c: 'o' } }, dice: 'A: prohibir autos los domingos' },
    b: { marcas: { b2: 'o' }, sellos: { B: { t: 'Postura de B', c: 'o' } }, dice: 'B: más buses, no prohibir' },
    comun: { marcas: { a1: 'i', b1: 'i' }, sellos: { A: { t: 'Coinciden', c: 'i' }, B: { t: 'Coinciden', c: 'i' } }, dice: 'Coinciden: el tráfico creció' },
  };
  const JUEGO_TRAFICO = {
    consigna: 'Arrastra el círculo naranja por las oraciones de A y B: la postura de cada uno y el punto común. La cuestión, en su botón.',
    voz: 'Dos autores pueden coincidir en el dato y no en la propuesta.',
    controles: [{ id: 'k', etiqueta: 'Mirar', opciones: [{ valor: 'cuestion', texto: 'la cuestión' }, { valor: 'a', texto: 'A' }, { valor: 'b', texto: 'B' }, { valor: 'comun', texto: 'lo común' }] }],
    dibujo: val => ({ datos: figAB(), estado: { marcas: MIRA[val.k].marcas, sellos: MIRA[val.k].sellos } }),
    lectura: val => [corto(val.k === 'comun' ? razon : val.k === 'cuestion' ? cuestion : postura, MIRA[val.k].dice)],
    minimo: 4,
    // La cuestión no está escrita en ninguna oración: es la pregunta detrás de a2 y b2. Con ella elegida, la manija
    // descansa en la propuesta de A; al moverla, se elige la oración bajo el dedo.
    arrastres: [{
      id: 'frase', etiqueta: 'círculo de la oración de A o de B', color: 'c-o',
      donde: val => RV().ancla(figAB(), { cuestion: 'a2', a: 'a2', b: 'b2', comun: 'b1' }[val.k]),
      mover: pt => ({ k: { a1: 'comun', b1: 'comun', a2: 'a', b2: 'b' }[RV().cercana(figAB(), pt, ['a1', 'a2', 'b1', 'b2'])] }),
    }],
  };


  // ---------- Laboratorio: el debate que se arma ----------
  // Lo que la idea 2 deja fijo: qué dice B. Aquí B acepta o niega el dato y propone lo mismo que A u otra cosa.
  // El código decide qué se discute: si difieren en el dato, hay cuestión de hecho; si difieren en la propuesta,
  // cuestión de qué hacer; si en nada, no hay debate. El marcador elige la fila (dato o propuesta) y el sello de B
  // dice si en esa fila coinciden o se oponen.
  const B_DATO = { acepta: 'Es cierto: el tráfico del centro creció.', niega: 'No es cierto: el tráfico del centro no creció.' };
  const B_PROP = { prohibir: 'Igual que A, propongo prohibir los autos los domingos.', buses: 'Propongo otra cosa: más buses, sin prohibir autos.' };
  const figDeb = val => ({ esquinaLibre: true, secciones: [lista('Texto A', A, 'A', 'a'), lista('Texto B', [B_DATO[val.dato], B_PROP[val.prop]], 'B', 'b')] });
  const difiere = val => ({ 1: val.dato === 'niega', 2: val.prop === 'buses' });
  const tipoDebate = val => {
    const d = difiere(val);
    if (d[1] && d[2]) return 'Discuten el dato y qué hacer';
    if (d[1]) return 'Discuten el dato, no qué hacer';
    if (d[2]) return 'Discuten qué hacer, no el dato';
    return 'No hay debate: coinciden';
  };
  const mesaDebate = {
    id: 'debate-armado', titulo: 'Arma el debate', pieza: 'rv-texto',
    consigna: 'Decide si B acepta el dato de A y qué propone. Arrastra el círculo naranja a una fila: ¿coinciden o se oponen?',
    voz: 'La cuestión está donde las posturas se separan.',
    controles: [
      { id: 'dato', etiqueta: 'B y el dato', opciones: [{ valor: 'acepta', texto: 'lo acepta' }, { valor: 'niega', texto: 'lo niega' }] },
      { id: 'prop', etiqueta: 'B propone', opciones: [{ valor: 'buses', texto: 'otra cosa' }, { valor: 'prohibir', texto: 'lo mismo' }] },
      { id: 'f', etiqueta: 'Fila', opciones: [{ valor: '1', texto: 'dato' }, { valor: '2', texto: 'propuesta' }] },
    ],
    dibujo: val => {
      const d = difiere(val), m = {};
      [1, 2].forEach(n => { const c = d[n] ? 'o' : 'i'; m[`a${n}`] = c; m[`b${n}`] = c; });
      return { datos: figDeb(val), estado: { marcas: m, sellos: { B: d[val.f] ? { t: 'Se oponen aquí', c: 'o' } : { t: 'Coinciden aquí', c: 'i' } }, nuevo: [`a${val.f}`, `b${val.f}`] } };
    },
    lectura: val => { const t = tipoDebate(val); return [corto(t.startsWith('No hay') ? razon : cuestion, t)]; },
    arrastres: [{
      id: 'fila', etiqueta: 'círculo de la fila', color: 'c-o',
      donde: val => RV().ancla(figDeb(val), `b${val.f}`),
      mover: (pt, val) => ({ f: RV().cercana(figDeb(val), pt, ['a1', 'a2', 'b1', 'b2']).slice(1) }),
    }],
    // Retos: logrado usa difiere y tipoDebate, las mismas funciones que pintan las filas y la lectura.
    invitaciones: [
      { texto: 'Arma un debate en el que A y B no tengan nada que discutir.',
        logrado: val => { const d = difiere(val); return !d[1] && !d[2]; },
        bien: 'Si coinciden en dato y propuesta, no hay cuestión: solo hay acuerdo.' },
      { texto: 'Haz que A y B discutan el dato, pero no qué hacer.',
        logrado: val => { const d = difiere(val); return d[1] && !d[2]; },
        bien: 'Proponen lo mismo partiendo de hechos distintos. ¿Qué tendrían que comprobar?' },
      { texto: 'Con B aceptando el dato, deja el círculo en la fila donde se oponen.',
        logrado: val => val.dato === 'acepta' && difiere(val)[val.f],
        bien: 'Ahí está la cuestión: en la propuesta, no en el dato.' },
      { texto: 'Guarda dos debates que discutan cuestiones distintas.',
        logrado: (val, guardados) => { const hay = v => difiere(v)[1] || difiere(v)[2];
          return hay(val) && guardados.some(g => hay(g) && tipoDebate(g) !== tipoDebate(val)); },
        bien: 'Cambia lo que se discute según dónde se separan las posturas.' },
    ],
  };

  // ---------- Glosario: dos a cuatro términos por idea, en el orden en que aparecen ----------
  // «Concesión» la define Conectores y «tema», Tema e idea principal: aquí no se repiten. «Síntesis» va como término
  // local (en Resumen y síntesis es el texto corto que junta ideas; aquí, la salida de un debate).
  const GLOSARIO = [
    { termino: 'tesis', def: 'Lo que el autor defiende en un texto y quiere que el lector acepte.',
      simple: 'Lo que el autor quiere que creas o hagas.',
      ejemplos: ['En la carta del quiosco, la tesis es que abra también a la salida.', 'Una tesis se puede discutir: alguien podría pensar lo contrario.', '«El colegio tiene un patio» es un dato, no una tesis.'],
      formas: ['tesis'], ver: ['argumento', 'postura', 'antítesis'] },
    { termino: 'argumento', def: 'Razón que el autor da para que se acepte su tesis; responde «¿por qué?».',
      simple: 'Una razón que apoya lo que el autor defiende.',
      ejemplos: ['«La fila ocupa medio patio» apoya abrir el quiosco a la salida.', 'Si le preguntas «¿por qué?» a la tesis, el argumento contesta.', 'Repetir la tesis con otras palabras no es dar una razón.'],
      formas: ['argumento', 'argumentos'], ver: ['tesis'] },
    { termino: 'postura', def: 'Lo que alguien piensa y defiende sobre un asunto.',
      simple: 'El lado que alguien toma en un asunto.',
      ejemplos: ['El municipio escolar está a favor de abrir el quiosco a la salida.', 'Dos personas pueden pensar distinto sobre el mismo asunto.', 'Un texto argumentativo deja claro de qué lado está su autor.'],
      formas: ['postura', 'posturas'], ver: ['tesis'] },
    { termino: 'objeción', def: 'Idea contraria a una tesis; el autor puede citarla para responderla, sin hacerla suya.',
      simple: 'Lo que diría alguien que no está de acuerdo.',
      ejemplos: ['«Algunos dicen que las tareas quitan el descanso» presenta una idea contraria.', 'Marcas como «se dice» o «algunos creen» suelen anunciarla.', 'Citar una idea contraria no es estar de acuerdo con ella.'],
      formas: ['objeción', 'objeciones'], ver: ['refutación', 'tesis'] },
    { termino: 'refutación', def: 'Respuesta del autor a una objeción, para defender su tesis.',
      simple: 'La parte en que el autor contesta a quienes piensan distinto.',
      ejemplos: ['«Pero una tarea corta no quita el descanso» responde a los que se quejan.', 'Suele empezar con «pero» o con «sin embargo».', 'Sin esa respuesta, la idea contraria queda en pie.'],
      formas: ['refutación', 'refutaciones'], ver: ['objeción'] },
    { termino: 'dialéctico', def: 'Dicho de un texto: reúne posturas distintas sobre una misma pregunta y las hace responderse.',
      simple: 'Que muestra dos lados que se contestan.',
      ejemplos: ['Dos cartas en el mural, una a favor y otra en contra, forman un texto así.', 'Un intercambio escrito entre dos alumnos que piensan distinto también lo es.', 'Un aviso con la hora de un examen no lo es.'],
      formas: ['dialéctico', 'dialéctica', 'dialécticos', 'dialécticas'], ver: ['cuestión disputada', 'antítesis'] },
    { termino: 'debate', def: 'Discusión en que posturas distintas sobre un mismo asunto se enfrentan con razones.',
      simple: 'Una discusión ordenada entre lados que piensan distinto.',
      ejemplos: ['5.º A y 5.º B proponen formas distintas de juntar fondos.', 'Hace falta una pregunta en que los lados no coincidan.', 'Si todos piensan igual, no hay nada que discutir.'],
      formas: ['debate', 'debates'], ver: ['cuestión disputada', 'postura'] },
    { termino: 'cuestión disputada', def: 'Pregunta que dos o más textos responden de manera distinta.',
      simple: 'La pregunta en que los dos lados no están de acuerdo.',
      ejemplos: ['En los fondos del viaje: ¿conviene una feria de comidas?', 'Si A dice sí y B dice no, esa pregunta es la que discuten.', 'Lo que los dos aceptan no se discute.'],
      formas: ['cuestión disputada', 'cuestión'], ver: ['punto común', 'debate'] },
    { termino: 'punto común', def: 'Lo que dos textos aceptan, aunque discutan otra cosa.',
      simple: 'En lo que los dos lados sí están de acuerdo.',
      ejemplos: ['Los dos comités aceptan que hay que juntar fondos.', 'Estar de acuerdo en algo no termina la discusión.', 'Suele asomar con «es cierto que» o «de acuerdo».'],
      formas: ['punto común', 'puntos comunes'], ver: ['cuestión disputada'] },
    { termino: 'antítesis', def: 'Postura contraria a una tesis, que responde la misma pregunta al revés.',
      simple: 'La postura del otro lado.',
      ejemplos: ['Frente a «prohibir el celular», lo contrario es «permitirlo».', 'Las dos posturas responden la misma pregunta.', 'Una idea sobre otro asunto no es la contraria.'],
      formas: ['antítesis'], ver: ['tesis', 'síntesis'] },
    { termino: 'síntesis', local: true, def: 'En un debate, salida que recoge algo válido de cada postura contraria.',
      simple: 'Una salida que toma algo de cada lado.',
      ejemplos: ['Guardar el celular y sacarlo para buscar datos junta a los dos lados.', 'Repetir uno de los lados no la logra.', '«Prohibido y permitido» no sirve: se contradice.'],
      formas: ['síntesis'], ver: ['antítesis', 'desacuerdo razonado'] },
    { termino: 'desacuerdo razonado', def: 'Cierre de un debate sin acuerdo, en que cada postura deja ver por qué piensa así.',
      simple: 'Terminar sin acuerdo, sabiendo por qué piensa así cada lado.',
      ejemplos: ['Una asamblea puede votar después de oír a cada lado.', 'No es un fracaso: el lector ya puede decidir.', 'Inventar un acuerdo que nadie propuso no lo mejora.'],
      formas: ['desacuerdo razonado'], ver: ['síntesis', 'debate'] },
  ];

  return {
    unidad: 'razonamiento-verbal.textos-argumentativos-y-dialecticos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    // rv-soporte, para las ideas; rv-texto, para las tres mesas del laboratorio, que no cambian en la etapa 18.
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/nucleo/kit/piezas/rv-texto.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/textos-argumentativos-y-dialecticos.js'],
    // La unidad no usa letras de fórmula: A y B nombran textos, y se dicen en cada enunciado («los textos A y B»).
    letras: {},
    historia: {
      texto: 'La Retórica de Aristóteles estudió cómo se persuade en la discusión pública y en los juicios: con razones, con la imagen de quien habla y con la disposición de quien escucha. Su análisis permite separar la fuerza de un discurso de la calidad de sus razones. Un debate no siempre termina en acuerdo.',
      pregunta: '¿Convencer es lo mismo que tener buenas razones?',
      fuente: { titulo: 'Stanford Encyclopedia of Philosophy, «Aristotle’s Rhetoric»', url: 'https://plato.stanford.edu/entries/aristotle-rhetoric/' },
    },
    glosario: GLOSARIO,
    laboratorio: [
      mesaDebate,
      Object.assign({
        id: 'tesis-razones', titulo: 'El texto del celular', pieza: 'rv-texto',
        // Retos: logrado lee ROL, lo mismo que pone el sello del papel de cada oración.
        invitaciones: [
          { texto: 'Lleva el círculo a la oración que dice lo que el autor defiende.',
            logrado: val => ROL[val.k][0].startsWith('Tesis'),
            bien: '«Sin embargo» abre la voz del autor. Lo de antes era de otros.' },
          { texto: 'Busca la oración que retoma la tesis al final.',
            logrado: val => ROL[val.k][0].startsWith('Conclusión'),
            bien: '«Por eso» vuelve a la tesis y responde la objeción del inicio.' },
          { texto: 'Guarda dos oraciones distintas que cumplan el mismo papel en el texto.',
            logrado: (val, guardados) => guardados.some(g => g.k !== val.k && ROL[g.k][1] === ROL[val.k][1]),
            bien: 'Mismo papel, distinto contenido. Señala qué frase permite sostenerlo.' },
          { texto: 'Guarda la objeción y la oración que la responde.',
            logrado: (val, guardados) => { const es = (v, r) => ROL[v.k][0].startsWith(r);
              return (es(val, 'Objeción') && guardados.some(g => es(g, 'Conclusión'))) || (es(val, 'Conclusión') && guardados.some(g => es(g, 'Objeción'))); },
            bien: 'Prohibir frente a enseñar a usarlo: el autor cita para contestar.' },
        ],
      }, JUEGO_CELULAR),
      Object.assign({
        id: 'cuestion', titulo: 'El debate del tráfico', pieza: 'rv-texto',
        // Retos: logrado lee MIRA, lo mismo que marca las oraciones y pone los sellos de A y de B.
        invitaciones: [
          { texto: 'Marca las oraciones en que A y B coinciden.',
            logrado: val => !!(MIRA[val.k].sellos.A && MIRA[val.k].sellos.B),
            bien: 'Comparten el dato. Coincidir en algo no cierra la discusión.' },
          { texto: 'Pon el círculo en la propuesta de B.',
            logrado: val => !!MIRA[val.k].sellos.B && !MIRA[val.k].sellos.A,
            bien: 'Más buses, sin prohibir: esa es la postura de B, no la de A.' },
          { texto: 'Guarda la postura de A y la de B para compararlas.',
            logrado: (val, guardados) => { const postura = v => Object.values(MIRA[v.k].marcas).includes('o');
              return postura(val) && guardados.some(g => g.k !== val.k && postura(g)); },
            bien: 'Responden distinto a la misma pregunta: ¿qué hacer con el tráfico?' },
        ],
      }, JUEGO_TRAFICO),
    ],
    // A qué idea pertenece cada mesa del laboratorio. Las tres mesas no cambian; «El texto del celular» practica la
    // tesis y también la objeción citada (idea 2, nueva).
    laboratorioIdeas: {
      'debate-armado': ['cuestion-y-posturas'],
      'tesis-razones': ['tesis-razones', 'objecion-y-respuesta'],
      'cuestion': ['cuestion-y-posturas'],
    },
    ideas: [tesisRazones, objecionRespuesta, debate, dialectica],
  };
});
