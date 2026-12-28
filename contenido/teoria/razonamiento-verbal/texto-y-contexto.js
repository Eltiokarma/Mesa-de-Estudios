/*
 * Teoría de «Texto y contexto» (razonamiento-verbal.texto-y-contexto). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Se rehace por el contrato «se entiende sin profesor» (etapa 18, docs/plan-calidad.md §7), con
 * docs/etapa18/propuesta-razonamiento-verbal.texto-y-contexto.md como guion (Gerson delegó el criterio y revisa después):
 *   1. emisor-destinatario  «Quién escribe y para quién»      rehecha (conserva su id; antes era la segunda)
 *   2. deicticos            «Aquí, mañana y nosotros»         rehecha (conserva su id; antes era la primera)
 *   3. registro             «El trato cambia con quien lee»   nueva (el trato salió de la idea 2 vieja)
 *   4. misma-frase          «La misma frase, otra acción»     rehecha (conserva su id)
 * Pide «Tipología textual» (usa «situación» y «propósito» de su glosario sin volver a explicarlos). No usa como términos
 * «referente» ni «anáfora» (Cohesión y coherencia), «intención» (Inferencias) ni «acepción» (Sentido contextual).
 * Objeto de la primera pantalla en verbal: el mensaje en su soporte (rv-soporte: un chat, un papel en una puerta, una
 * hoja de cuaderno). Mensajes propios (regla 5): ninguno copia un examen ni un manual; personas e instituciones son
 * ficticias. Los hechos reales están solo en «En el mundo», con su fuente.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: decir quién escribe un mensaje y a quién se dirige, fijar hoy, mañana, aquí y nosotros desde quien escribe,
 *   leer el trato para saber a quién se escribe, y decir qué hace una frase en su situación.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: elige a una persona del chat y ve su papel; elige un deíctico y ve qué dato lo fija; arma
 *   la solicitud para la directora; cambia la situación y ve qué hace la frase.
 *   Orden de atención: 1.º el mensaje en su soporte · 2.º la línea marcada · 3.º la lectura.
 *   Estados: la evidencia (turquesa) · lo que engaña o se prueba (naranja) · lo que se resuelve (violeta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia (la firma, el saludo, la fecha, la
 * situación), i (turquesa); lo que engaña, la palabra que se prueba o la marca que no calza, o (naranja); lo que se
 * resuelve (el papel, la fecha, la acción), f (violeta). Las ideas no usan verde ni carmín (la versión anterior sí).
 * El laboratorio no se toca en la etapa 18: sus tres mesas conservan su código de antes (rv-texto), al final.
 * Códigos (contenido/razonamiento-verbal/codigos.json): RVH1 a RVH9 (nuevos, hipótesis), RV49, RV50, RV51, RV34, RV7
 * y RV8. La hipótesis RVK1 de la versión anterior chocaba con el RVK1 de Cohesión: sale.
 * Regla 1 en verbal: cada pregunta trae su respuesta y sus trampas, cada trampa de una familia de error (FAM) con su
 * código. Las fechas de la idea 2 las calcula este archivo (F, con el calendario de 2026); la prueba de la unidad las
 * rehace aparte y revisa cada clave con un juez escrito leyendo los mensajes (no usa estas funciones).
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
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`texto-y-contexto: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => Kit.palabras(s);
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (ids, c, extra) => Object.assign({ marcas: Object.fromEntries(ids.map(i => [i, c])), fondo: true }, extra || {});
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  // F(d, m, n): la fecha n días después (o antes, con n < 0) del d del mes m (0 = enero), con el calendario de 2026.
  // Las respuestas de la idea 2 salen de aquí; la prueba de la unidad las rehace con otra cuenta.
  const F = (d, m, n = 0) => { const t = new Date(Date.UTC(2026, m, d + n)); return `${t.getUTCDate()} de ${MESES[t.getUTCMonth()]}`; };

  // ---------- Los mensajes: un soporte con una o varias hojas (en un chat, cada hoja es una burbuja) ----------
  // D(nombre, soporte, lugar, hojas): hojas = [[titulo o null, [oraciones]]]. Las oraciones se numeran seguidas en todo
  // el mensaje (ids s1, s2…), aunque la pieza las numere dentro de cada hoja.
  const SOPORTES = ['mural', 'puerta', 'cartel', 'folleto', 'cuaderno', 'mensaje'];
  function D(nombre, soporte, lugar, hojas) {
    if (!SOPORTES.includes(soporte)) falla(`«${nombre}»: soporte ${soporte}`);
    if (!hojas.length || hojas.some(h => !Array.isArray(h[1]) || !h[1].length)) falla(`«${nombre}»: hojas`);
    return { nombre, soporte, lugar, hojas };
  }
  const todoDoc = d => [d.nombre, d.lugar, ...d.hojas.flatMap(([t, o]) => [t || '', ...o])].join(' ');
  function hojasDe(doc, pre) {
    let n = 0;
    return doc.hojas.map(([titulo, os], j) => Object.assign({ id: `${pre}k${j + 1}`, oraciones: os.map(t => ({ id: `${pre}${++n}`, t })) },
      titulo ? { titulo } : j === 0 && doc.soporte !== 'mensaje' ? { titulo: doc.nombre } : {}));
  }
  // El mensaje en su soporte (con una tarjeta de frase debajo, en los ejemplos de nivel 1).
  const figDoc = (doc, pre = 's', frase) => Object.assign({ nombre: doc.nombre, soporte: doc.soporte, lugar: doc.lugar, hojas: hojasDe(doc, pre) }, frase ? { frase } : {});
  // La hoja del simulacro: el lugar y el nombre arriba, el mensaje y las alternativas al pie.
  function simDoc(numero, doc, alts, pregunta) {
    const hs = hojasDe(doc, 'h').map(h => Object.assign({}, h, { titulo: h.titulo === doc.nombre ? undefined : h.titulo }));
    return { nombre: doc.nombre, soporte: 'simulacro', numero, hojas: [{ id: 'h0', titulo: `${doc.lugar} · ${doc.nombre}`, oraciones: [] }, ...hs],
      pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }

  // ---------- Las trampas: familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí). trampa: por qué tienta («La trampa»).
  const FAM = {
    porta: { cod: 'RVH1', abre: 'Bien que buscaste a alguien que tiene el mensaje en sus manos', trampa: 'nombra a quien pega, lleva o reenvía el mensaje; pero eso no lo hace su autor.' },
    lector: { cod: 'RVH2', abre: 'Es cierto que esas personas pueden leerlo', trampa: 'cualquiera puede leer el mensaje; pero no a todos se dirige.' },
    cambio: { cod: 'RVH3', abre: 'Bien que buscaste a una persona del mensaje', trampa: 'nombra a alguien del mensaje; pero lo pone en el lugar de otro: quien escribe no es quien recibe.' },
    menc: { cod: 'RV50', abre: 'Es cierto que el mensaje nombra a esa persona', trampa: 'nombra a alguien que el mensaje menciona; pero el mensaje habla de esa persona, no a ella ni desde ella.' },
    tema: { cod: 'RV51', abre: 'Es cierto que el mensaje trata de eso', trampa: 'sale del tema del mensaje; pero el tema no dice quién escribe ni a quién.' },
    lee: { cod: 'RVH4', abre: 'Bien que contaste desde una fecha o un lugar', trampa: 'cuenta desde quien lee; pero esas palabras se cuentan desde quien escribe.' },
    inv: { cod: 'RVH5', abre: 'Bien que quisiste fijar la palabra', trampa: 'fija la palabra con un dato que el mensaje no da.' },
    dia: { cod: 'RVH6', abre: 'Bien que partiste de la fecha del mensaje', trampa: 'parte de la fecha correcta; pero cuenta un día de más o de menos.' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste inventar un dato', trampa: 'parece prudente; pero el mensaje sí trae lo que hace falta.' },
    pide: { cod: 'RVH7', abre: 'Es cierto que las versiones no son iguales', trampa: 've que algo cambia; pero lo que se pide sigue igual.' },
    form: { cod: 'RVH8', abre: 'Es cierto que el asunto importa', trampa: 'juzga el registro por el tema; pero lo marcan el saludo, el trato y la despedida.' },
    calza: { cod: 'RVH9', abre: 'Bien que miraste las marcas del trato', trampa: 'mira una sola marca; pero no prueba si calza con quien lee.' },
    lit: { cod: 'RV49', abre: 'Es cierto que eso dicen las palabras', trampa: 'lee la frase al pie de la letra; pero en su situación hace otra cosa.' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser', trampa: 'suena lógica; pero nada en el mensaje la muestra.' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso suele pasar', trampa: 'suena a algo que uno sabe de la vida; pero el mensaje no lo dice.' },
  };

  // Q(doc, preg, bien, porque, malas): una pregunta. preg: la pregunta propia (null: la de su idea). malas = [[familia,
  // texto, por, propio]]: `por` dice, contra el mensaje, por qué esa lectura falla (termina en punto, sin «pero»: el
  // `siFuera` ya lo pone). `propio` (opcional) = { abre, trampa }: cuando el comienzo de la familia no calza.
  function Q(doc, preg, bien, porque, malas) {
    const dd = `«${doc.nombre}»`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (preg && (palabras(preg) > 36 || !/\?$/.test(preg))) falla(`${dd}: la pregunta «${preg}»`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    for (const [fam, t, por, propio] of malas) {
      if (!FAM[fam]) falla(`${dd}: familia ${fam}`);
      if (!/\.$/.test(por) || /\bpero\b/.test(por)) falla(`${dd}: el porqué de «${t}» termina en punto y no lleva «pero»`);
      if (palabras(`${(propio && propio.abre) || FAM[fam].abre}, pero ${por}`) > 40) falla(`${dd}: el porqué de «${t}» pasa de 40 palabras`);
    }
    if (!/\.$/.test(porque) || palabras(porque) > 38) falla(`${dd}: el porqué de la buena`);
    return { tx: doc, preg, bien, porque, malas: malas.map(([fam, t, por, propio]) => Object.assign({ f: fam, t, por, cod: FAM[fam].cod }, propio || {})) };
  }
  const siFueraDe = m => `${m.abre || FAM[m.f].abre}, pero ${m.por}`;
  const opcionesDe = (q, n) => [{ id: 'c', texto: q.bien, correcta: true },
    ...q.malas.slice(0, n).map(m => ({ id: `e-${m.f}`, texto: m.t, error: m.cod, siFuera: siFueraDe(m) }))];
  function alternativas(q, n, L) {
    const k = LETRAS.indexOf(L), ms = q.malas.slice(0, n - 1);
    if (ms.length !== n - 1) falla(`«${q.tx.nombre}»: faltan trampas para ${n} alternativas`);
    if (k < 0 || k >= n) falla(`«${q.tx.nombre}»: letra ${L}`);
    const out = ms.map(m => ({ t: m.t, m }));
    out.splice(k, 0, { t: q.bien, bien: true });
    return out.map((a, j) => Object.assign(a, { L: LETRAS[j] }));
  }
  function descartes(alts) {
    const ms = alts.filter(a => !a.bien).map(a => [mala(a.L), `: ${may(a.m.por)}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? [' ', ...x] : x));
    return ms.length > 2 ? [junta(ms.slice(0, 2)), junta(ms.slice(2))] : [junta(ms)];
  }

  // ---------- Los ejemplos y las hojas, iguales en las cuatro ideas ----------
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
        { tipo: 'datos', texto: `«${q.tx.nombre}»: ${q.tx.lugar.replace(/^./, c => c.toLowerCase())}.` },
        { tipo: 'regla', texto: I.reglaCorta },
        { tipo: 'aplica', texto: ds[0] },
        { tipo: 'aplica', texto: ds[1] },
        { tipo: 'sentido', texto: [buena(R.L), `: ${may(q.porque)}`],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.bien).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el mensaje en su soporte, la buena y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${q.tx.nombre}». ${pregDe(I, q)}`, datos: I.datos, dibujo: { datos: figDoc(q.tx), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(q.bien)] },
    };
  }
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
  // La Predice de una idea (sin Datos): la buena y tres trampas, con el mensaje en su soporte.
  function prediceDe(q, pregunta, voz, revelar, coincide) {
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figDoc(q.tx, 'c')), revelar: fig(figDoc(q.tx, 'c'), revelar), coincide };
  }
  // Un mensaje dicho en voz alta: la situación y la frase, en dos partes de una hoja de cuaderno (idea 4).
  const S = (nombre, lugar, situacion, frase) => D(nombre, 'cuaderno', lugar, [['La situación', situacion], ['La frase', [frase]]]);

  // ---------- Idea 1: quién escribe y para quién (rehecha, etapa 18) ----------
  // Cambia: la persona del chat que se mira. Permanece: el mensaje reenviado. Progresa: de quien lo tiene en la mano
  // (Ana, que lo reenvía) a quien lo firma (la tutora) y a quien se dirige el saludo (los padres). Se reserva: separar
  // al destinatario de alguien que el aviso nombra (la predicción). Debe verse: la línea del mensaje que da cada papel.
  const I1 = {
    id: 'emisor-destinatario', preg: '¿Quién escribe el mensaje y para quién?', juzga: '¿es correcta esta lectura? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que muestra el mensaje', vozAhora: 'Otro mensaje. Busca la firma y el saludo.',
    pide: 'Piden un papel del mensaje: quién lo escribe o a quién se dirige. Hay que hallarlo en sus marcas, no en quién lo tiene.',
    reglaCorta: 'El emisor firma o habla en primera persona; el destinatario es a quien saluda y a quien le pide algo. Quien lo pega, lo teclea por otro o lo reenvía no es su autor.',
    datos: ['Emisor: quien produce el mensaje; firma o habla con «yo».', 'Destinatario: a quien se dirige el mensaje.', 'Firma: el nombre de quien produce el mensaje, al final.'],
  };

  // El juego: un mensaje que la delegada reenvía al chat del aula.
  const CHAT = D('Chat del aula', 'mensaje', '5.º B · familias', [
    ['Ana, delegada', ['Les reenvío el mensaje de la tutora.']],
    ['Reenviado', ['Estimados padres de familia de 5.º B:', 'el viernes 12, a las 6:00 p. m., habrá reunión en el aula.', 'El director Ramos explicará el plan de seguridad.', 'Los espero puntuales. Prof. Elena Quispe, tutora de 5.º B']],
  ]);
  // Qué es cada persona en el mensaje y qué línea lo muestra (s1, la línea de Ana; s2 a s5, el mensaje reenviado).
  const PAPEL_1 = {
    ana: { linea: 's1', c: 'o', papel: 'escribe la línea de arriba; lo de la tutora, lo reenvía', ver: 'Ana' },
    elena: { linea: 's5', c: 'f', papel: 'emisora: firma el mensaje', ver: 'Elena' },
    padres: { linea: 's2', c: 'f', papel: 'destinatarios: el saludo los nombra', ver: 'Los padres' },
    ramos: { linea: 's4', c: 'o', papel: 'solo se le nombra: no escribe ni recibe', ver: 'Ramos' },
  };
  const JUEGO_1 = {
    consigna: 'Ana reenvió este mensaje al chat de las familias. Elige a una persona y mira qué papel tiene en el mensaje de la tutora.',
    mision: { texto: 'Averigua quién escribió el mensaje que Ana reenvió.', logrado: val => val.p === 'elena',
      bien: 'Lo escribió la tutora, Elena Quispe: su nombre va en la firma. Ana solo lo reenvió.' },
    voz: 'Quien lo envía no siempre lo escribió.',
    leyenda: [{ s: cubre('turquesa'), t: 'la línea que lo muestra' }, { s: justo('violeta'), t: 'emisor o destinatario' }, { s: prop('naranja'), t: 'ni lo uno ni lo otro' }],
    controles: [
      { id: 'p', etiqueta: 'Persona', opciones: Object.keys(PAPEL_1).map(k => ({ valor: k, texto: PAPEL_1[k].ver })), inicio: 'ana' },
    ],
    dibujo: val => ({ datos: figDoc(CHAT), estado: marcar([PAPEL_1[val.p].linea], 'i') }),
    lectura: val => { const x = PAPEL_1[val.p]; return [x.c === 'f' ? justo(x.ver) : prop(x.ver), `: ${x.papel}`]; },
    minimo: 3,
  };

  // La predicción: un mensaje sin saludo que nombra a un grupo y se dirige a otro; el destinatario sale del chat donde se
  // publica y de a quién se le pide algo (nadie lo nombra tal cual). El juego no tenía ese caso.
  // Auditoría (23 dic): el chat se llamaba «Delegados de aula» y la buena repetía ese nombre; ahora el chat es de los
  // representantes de cuatro aulas, y hay que inferir que son cuatro alumnos (tienen compañeros) y que el pedido es para ellos.
  const AVISO_1 = D('Mensaje de la Dirección', 'mensaje', 'Representantes · 5.º A, B, C y D', [
    ['Dirección del colegio', ['Recojan hoy, en la dirección, las fichas del paseo a Sillustani.', 'Repártanlas a sus compañeros antes del viernes.']],
  ]);
  const P1 = Q(AVISO_1, '¿A quién le pide algo este mensaje?', 'A los cuatro alumnos del chat',
    'el chat es de cuatro alumnos, uno por aula, y a quienes lo leen ahí les pide recoger y repartir las fichas.', [
      ['menc', 'A los compañeros de cada aula', 'ellos recibirán las fichas; recogerlas les toca a los cuatro alumnos del chat.', { abre: 'Es cierto que el mensaje nombra a los compañeros' }],
      ['tema', 'A todos los alumnos que van al paseo', 'el paseo es el tema; el mensaje se publica en un chat de cuatro alumnos, uno por aula.'],
      ['cambio', 'A la Dirección', 'la Dirección escribe el mensaje: es la emisora, no a quien se le pide.'],
    ]);

  // Así se resuelve: cuatro hojas del simulacro (preguntas 6 a 9).
  const RES_1 = [
    [Q(D('Papel en la tienda', 'puerta', 'Puerta de la tienda de don Julio', [[null, ['Vecinos: mi hijo Raúl dejará el pan desde las 6:00 de mañana.', 'Yo estaré en Juliaca toda la semana.', 'Gracias por la paciencia. Julio']]]),
      '¿Quién escribió este papel?', 'Don Julio, el dueño de la tienda',
      'el papel lleva la firma «Julio» y habla en primera persona: «mi hijo», «yo estaré».', [
        ['menc', 'Raúl, el hijo de don Julio', 'Raúl aparece como «mi hijo»: el papel habla de él, y lo firma Julio.'],
        ['cambio', 'Los vecinos del barrio', 'el papel empieza «Vecinos:»: a ellos se dirige, no son quienes lo escriben.'],
        ['lector', 'Cualquiera que compre en la tienda', 'leerlo puede cualquiera; lo escribe quien firma, Julio.'],
        ['ext', 'Un trabajador de Juliaca', 'Juliaca es adonde viaja Julio; el papel no nombra a ningún trabajador.'],
      ]), 'C'],
    [Q(D('Nota para la señora Rosa', 'cuaderno', 'Agenda de Lucía', [[null, ['Señora Rosa: Lucía no hizo la tarea de Inglés porque estuvo en la posta.', 'Le adjunto la constancia.', 'Atentamente, Marta, mamá de Lucía']]]),
      '¿A quién se dirige esta nota?', 'A la señora Rosa',
      'la nota empieza con «Señora Rosa:» y le habla de usted: «le adjunto».', [
        ['menc', 'A Lucía, que no hizo la tarea', 'Lucía es de quien habla la nota; la nota se dirige a la señora Rosa.'],
        ['cambio', 'A Marta, la mamá de Lucía', 'Marta firma la nota: la escribe, no la recibe.'],
        ['tema', 'Al profesor de la posta', 'la posta es donde estuvo Lucía; la nota no se dirige a nadie de ahí.'],
        ['porta', 'A Lucía, que lleva la agenda', 'Lucía lleva la agenda; la nota saluda a la señora Rosa.'],
      ]), 'A'],
    [Q(D('Mensaje del club', 'mensaje', 'Club de ajedrez', [
      ['Iván', ['Les paso lo que mandó el profe Hugo:']],
      ['Reenviado', ['Chicos del club:', 'el torneo pasa al sábado 20.', 'Inscríbanse con Noelia hasta el jueves. Hugo']],
    ]), '¿Quién escribió el aviso del torneo?', 'El profesor Hugo',
      'el aviso reenviado lleva la firma «Hugo», e Iván dice que es «lo que mandó el profe Hugo».', [
        ['porta', 'Iván, que lo manda al grupo', 'Iván solo lo pasa al grupo, y dice que lo mandó el profe Hugo.'],
        ['menc', 'Noelia, que inscribe', 'Noelia es con quien hay que inscribirse; el aviso la nombra, no lo firma.'],
        ['cambio', 'Los chicos del club', 'el saludo «Chicos del club:» los nombra como destinatarios.'],
        ['nada', 'No se sabe: el aviso no lleva firma', 'el aviso termina con la firma «Hugo».'],
      ]), 'E'],
    [Q(D('Cartel del mercado', 'cartel', 'Mercado Bellavista', [['Aviso', ['Señores comerciantes: el lunes no habrá agua de 8:00 a 14:00.', 'Guarden agua desde el domingo.', 'La Administración del mercado']]]),
      '¿A quién se dirige el cartel?', 'A quienes venden en el mercado',
      'el cartel empieza con «Señores comerciantes:» y les pide guardar agua.', [
        ['lector', 'A todos los que compran en el mercado', 'los compradores pueden leerlo; el saludo nombra a los comerciantes.'],
        ['cambio', 'A la Administración del mercado', 'la Administración firma el cartel: es quien lo escribe.'],
        ['tema', 'A la empresa del agua', 'el agua es el tema del cartel; el saludo se dirige a los comerciantes.'],
        ['ext', 'A los vecinos del barrio', 'el cartel no nombra a los vecinos: saluda a los comerciantes.'],
      ]), 'B'],
  ];

  // Ahora tú: seis mensajes nuevos.
  const AHORA_1 = [
    Q(D('Mensaje de la abuela', 'mensaje', 'Familia Mamani', [
      ['Pedro', ['Mi abuela me pidió que les escriba esto:']],
      ['Pedro', ['«Hijos y nietos: el domingo cocino timpu. Vengan a las 12. Su abuela Juana»']],
    ]), '¿Quién es la emisora del mensaje entre comillas?', 'La abuela Juana',
      'el mensaje entre comillas lleva la firma «Su abuela Juana», y Pedro dice que ella le pidió escribirlo.', [
        ['porta', 'Pedro, que lo escribe en el grupo', 'Pedro solo lo teclea por ella: las palabras y la firma son de su abuela.'],
        ['cambio', 'Los hijos y nietos', 'el saludo «Hijos y nietos:» los nombra como destinatarios.'],
        ['tema', 'Quien cocina el timpu', 'el timpu es el tema; quien firma es la abuela Juana.'],
      ]),
    Q(D('Papel del taller', 'puerta', 'Puerta del taller de carpintería', [[null, ['Alumnos de 4.º:', 'no toquen la sierra sin el profesor Abel.', 'Normas del taller, Subdirección']]]),
      '¿A quién se dirige el papel?', 'A quienes estudian en 4.º',
      'el papel empieza con «Alumnos de 4.º:» y a ellos les pide no tocar la sierra.', [
        ['menc', 'Al profesor Abel', 'al profesor Abel se le nombra como quien debe estar presente; el papel no le habla a él.'],
        ['cambio', 'A la Subdirección', 'la Subdirección firma el papel: es quien lo escribe.'],
        ['lector', 'A cualquiera que entre al taller', 'cualquiera puede leerlo; el saludo nombra a los alumnos de 4.º.'],
      ]),
    Q(D('Mensaje de Sara', 'mensaje', 'Grupo de vóley', [
      ['Sara', ['Chicas, el profe me dijo que el partido es a las 4. Yo llevo la pelota.']],
    ]), '¿Quién escribe el mensaje?', 'Sara, una del grupo de vóley',
      'el mensaje va con el nombre de Sara y habla en primera persona: «me dijo», «yo llevo».', [
        ['menc', 'El profesor del equipo', 'el profe es quien le avisó a Sara; el mensaje lo escribe ella y lo cuenta.'],
        ['cambio', 'Las chicas del grupo', 'el saludo «Chicas» las nombra: a ellas se dirige.'],
        ['ext', 'La capitana del equipo', 'el mensaje no dice que Sara sea capitana.'],
      ]),
    Q(D('Notita en la refrigeradora', 'cuaderno', 'Puerta de la refrigeradora', [[null, ['Kevin: hay arroz con pollo. Caliéntalo cinco minutos.', 'Volvemos tarde con tu tía. Mamá']]]),
      '¿A quién se dirige la notita?', 'A Kevin, que comerá el arroz',
      'la notita empieza con «Kevin:» y le habla de tú: «caliéntalo», «tu tía».', [
        ['menc', 'A la tía de Kevin', 'la tía es con quien vuelve la mamá; la notita la nombra, no le habla.'],
        ['cambio', 'A la mamá de Kevin', 'la mamá firma la notita: la escribe ella.'],
        ['lector', 'A toda la familia de la casa', 'la familia puede leerla; el saludo nombra solo a Kevin.'],
      ]),
    Q(D('Afiche de la biblioteca', 'cartel', 'Biblioteca municipal de Lampa', [['Concurso de cuentos', ['Jóvenes de 14 a 18 años: escriban un cuento sobre su pueblo.', 'Entreguen su cuento a la bibliotecaria, Nilda Apaza.', 'Municipalidad de Lampa']]]),
      '¿Quién escribe el afiche?', 'La Municipalidad de Lampa',
      'el afiche lleva la firma «Municipalidad de Lampa» al pie.', [
        ['menc', 'La bibliotecaria Nilda Apaza', 'Nilda Apaza es quien recibe los cuentos; el afiche la nombra, no lo firma.'],
        ['cambio', 'Los jóvenes de 14 a 18 años', 'el saludo los nombra: a ellos se dirige el afiche.'],
        ['porta', 'La biblioteca, que lo tiene pegado', 'que esté en la biblioteca no lo hace su autor: lo firma la municipalidad.'],
      ]),
    Q(D('Mensaje del hermano', 'mensaje', 'Chat con Tito', [
      ['Tito', ['Papá dice que no salgas sin casaca, que está helando.']],
    ]), '¿Quién escribe el mensaje que llega al chat?', 'Tito, que cita a su papá',
      'el mensaje va con el nombre de Tito: él lo escribe y cuenta lo que dijo su papá.', [
        ['menc', 'El papá, que da el consejo', 'el papá es a quien Tito cita con «Papá dice»; el que escribe es Tito.'],
        ['cambio', 'Quien recibe el chat', 'a quien recibe el chat se le dirige el mensaje: «no salgas».'],
        ['nada', 'No se sabe: no lleva firma', 'en un chat, el nombre de arriba dice quién escribe: Tito.'],
      ]),
  ];

  // Ejemplos de la idea 1: nivel 1, juzgar una lectura; nivel 2, tres alternativas; nivel 3, la hoja del simulacro.
  const L1_1 = [
    [Q(D('Aviso de la posta', 'mural', 'Mural de la posta de Chucuito', [[null, ['Madres de familia: la vacunación es el jueves.', 'Traigan el carné de cada niño.', 'Licenciada Inés Coaquira']]]),
      null, 'El aviso se dirige a las madres de familia.', 'empieza con «Madres de familia:» y les pide traer el carné.', [
        ['cambio', 'El aviso se dirige a la licenciada Inés Coaquira.', 'Inés Coaquira firma el aviso: es quien lo escribe.'],
      ]), 'c'],
    [Q(D('Mensaje de Carla', 'mensaje', 'Grupo de Química', [
      ['Carla', ['Les paso el resumen que hizo Jorge. Está buenazo.']],
    ]), null, 'Carla escribe el mensaje del grupo.', 'el mensaje lleva el nombre de Carla y habla en primera persona: «les paso».', [
        ['menc', 'Jorge escribe el mensaje del grupo.', 'Jorge hizo el resumen; el mensaje lo escribe Carla, que lo nombra.'],
      ]), 'menc'],
    [Q(D('Papel en la combi', 'cartel', 'Combi de la línea 7', [[null, ['Señores pasajeros: paguen con sencillo.', 'El cobrador no tiene vuelto.', 'La empresa']]]),
      null, 'El cartel se dirige a los pasajeros.', 'empieza con «Señores pasajeros:»: a ellos les pide pagar con sencillo.', [
        ['menc', 'El cartel se dirige al cobrador.', 'al cobrador se le nombra; el saludo se dirige a los pasajeros.'],
      ]), 'menc'],
    [Q(D('Nota reenviada', 'mensaje', 'Grupo de 3.º C', [
      ['Rocío, delegada', ['Reenvío:']],
      ['Reenviado', ['Padres de 3.º C: mañana no hay clases por la jornada de limpieza. Tutor Félix']],
    ]), null, 'El tutor Félix escribió la nota reenviada.', 'la nota reenviada lleva la firma «Tutor Félix»; Rocío solo la reenvía.', [
        ['porta', 'Rocío escribió la nota reenviada.', 'Rocío solo la reenvía: la nota lleva la firma «Tutor Félix».'],
      ]), 'porta'],
    [Q(D('Cartelito del baño', 'puerta', 'Puerta del baño de la academia', [[null, ['Por favor, cierren el caño al salir.', 'Gracias. Personal de limpieza']]]),
      null, 'El cartelito lo escribe el personal de limpieza.', 'el cartelito lleva la firma «Personal de limpieza».', [
        ['cambio', 'El cartelito se dirige al personal de limpieza.', 'el personal de limpieza firma: lo escribe, no lo recibe.'],
      ]), 'c'],
  ];
  const L2_1 = [
    Q(D('Mensaje de la tutora', 'mensaje', 'Familias de 2.º A', [
      ['Prof. Nancy', ['Papás: Diego ganó el concurso de oratoria. ¡Felicítenlo en casa!']],
    ]), '¿A quién se dirige el mensaje?', 'A las familias del aula',
      'el mensaje saluda «Papás:» en el grupo de las familias y les pide felicitar a Diego.', [
        ['menc', 'A Diego, que ganó el concurso', 'Diego es de quien habla el mensaje; se pide a los papás felicitarlo.'],
        ['cambio', 'A la profesora Nancy', 'el mensaje lleva su nombre: ella lo escribe.'],
      ]),
    Q(D('Papel en el portón', 'puerta', 'Portón de la casa de los Huanca', [[null, ['Señor cobrador de la luz:', 'dejamos el recibo pagado con la vecina del 12.', 'Familia Huanca']]]),
      '¿Quién escribe el papel?', 'La familia Huanca',
      'el papel lleva la firma «Familia Huanca» y habla en primera persona: «dejamos».', [
        ['cambio', 'El cobrador de la luz', 'el saludo lo nombra: a él se dirige el papel.'],
        ['menc', 'La vecina del 12, que tiene el recibo', 'la vecina es quien tiene el recibo; el papel la nombra, no lo firma.'],
      ]),
    Q(D('Mensaje de Gabriel', 'mensaje', 'Equipo de básquet', [
      ['Gabriel', ['Miren lo que mandó la entrenadora:']],
      ['Reenviado', ['Equipo: el bus sale a las 7 del colegio. Sean puntuales. Miss Pilar']],
    ]), '¿Quién escribió el mensaje reenviado?', 'La entrenadora, Miss Pilar',
      'el mensaje reenviado lleva la firma «Miss Pilar», y Gabriel dice que lo mandó la entrenadora.', [
        ['porta', 'Gabriel, que lo reenvía', 'Gabriel solo lo reenvía, y dice que lo mandó la entrenadora.'],
        ['cambio', 'El equipo de básquet', 'el saludo «Equipo:» lo nombra como destinatario.'],
      ]),
    Q(D('Aviso del comedor', 'mural', 'Comedor popular Virgen de la Candelaria', [[null, ['Socias del comedor:', 'el sábado recibimos los víveres del municipio.', 'Vengan a las 8:00 a descargar. La presidenta, Gladys']]]),
      '¿A quién se dirige el aviso?', 'A quienes integran el comedor',
      'el aviso saluda «Socias del comedor:» y a ellas les pide venir a descargar.', [
        ['tema', 'Al municipio, que manda los víveres', 'el municipio es de donde vienen los víveres; el aviso no le habla.'],
        ['cambio', 'A la presidenta, Gladys', 'Gladys firma el aviso: lo escribe ella.'],
      ]),
    Q(D('Mensaje de la profe', 'mensaje', 'Chat con la profe Elsa', [
      ['Profe Elsa', ['Andrés, tu examen está corregido. Pasa por la sala de profesores.']],
    ]), '¿A quién se dirige el mensaje?', 'A Andrés, el del examen',
      'el mensaje lo llama por su nombre, «Andrés», y le habla de tú: «tu examen», «pasa».', [
        ['cambio', 'A la profesora Elsa', 'el mensaje lleva su nombre: ella lo escribe.'],
        ['lector', 'A todos los alumnos del aula', 'es un chat con Andrés, y el mensaje lo llama a él.'],
      ]),
  ];
  const L3_1 = [
    Q(D('Aviso de la parroquia', 'mural', 'Puerta de la parroquia de Pomata', [[null, ['Padrinos de bautizo:', 'la charla es el sábado a las 5:00 p. m.', 'Traigan la partida del niño. Padre Ricardo']]]),
      '¿Quién escribe el aviso y a quién se dirige?', 'El padre Ricardo, a los padrinos de bautizo',
      'el aviso lleva la firma «Padre Ricardo» y saluda «Padrinos de bautizo:».', [
        ['cambio', 'Los padrinos, al padre Ricardo', 'eso es al revés: el padre firma y los padrinos son los saludados.'],
        ['menc', 'El padre Ricardo, al niño que se bautiza', 'del niño se habla («la partida del niño»); el saludo es para los padrinos.'],
        ['lector', 'El padre Ricardo, a cualquiera que entre', 'cualquiera puede leerlo; el saludo nombra a los padrinos.'],
        ['porta', 'La parroquia, que lo tiene en su puerta', 'que esté en su puerta no la hace autora: firma el padre Ricardo.'],
      ]),
    Q(D('Mensaje del delegado', 'mensaje', 'Promoción 2027', [
      ['Bruno, delegado', ['Les reenvío el mensaje de la directora:']],
      ['Reenviado', ['Estudiantes de 5.º: la foto de promoción es el lunes. Vengan con uniforme. Directora Sonia Cruz']],
    ]), '¿Quién escribió el mensaje sobre la foto?', 'La directora, Sonia Cruz',
      'el mensaje reenviado lleva la firma «Directora Sonia Cruz», y Bruno dice que es suyo.', [
        ['porta', 'Bruno, el delegado', 'Bruno lo reenvía y dice de quién es: de la directora.'],
        ['cambio', 'Los estudiantes de 5.º', 'el saludo los nombra: a ellos se dirige.'],
        ['ext', 'El fotógrafo de la promoción', 'el mensaje no nombra a ningún fotógrafo.'],
        ['nada', 'No se sabe: Bruno no lo dice', 'Bruno dice que es de la directora, y el mensaje la firma.'],
      ]),
    Q(D('Papel en la cancha', 'puerta', 'Reja de la cancha del barrio', [[null, ['Jugadores:', 'la cancha se cierra a las 9:00 p. m.', 'El que deje basura no juega el domingo.', 'Junta vecinal']]]),
      '¿A quién se dirige el papel?', 'A quienes juegan en esa cancha',
      'el papel saluda «Jugadores:» y les pone las normas.', [
        ['cambio', 'A la junta vecinal', 'la junta firma el papel: es quien lo escribe.'],
        ['lector', 'A todos los vecinos del barrio', 'los vecinos pueden leerlo; el saludo nombra a los jugadores.'],
        ['tema', 'A quien recoge la basura', 'la basura es una norma del papel; el saludo se dirige a los jugadores.'],
        ['ext', 'A los equipos del domingo', 'el domingo es cuando no juega quien deja basura; el papel saluda a los jugadores.'],
      ]),
    Q(D('Mensaje de la prima', 'mensaje', 'Chat con Fiorella', [
      ['Fiorella', ['Prima, mi mamá pregunta si tu papá ya vendió la camioneta.']],
    ]), '¿Quién es el emisor del mensaje?', 'Fiorella, que cuenta lo que pregunta su mamá',
      'el mensaje va con el nombre de Fiorella y habla en primera persona: «mi mamá». Son sus palabras.', [
        ['menc', 'La mamá de Fiorella', 'la pregunta es de la mamá; el mensaje la cuenta con palabras de Fiorella: «mi mamá pregunta».'],
        ['cambio', 'Quien recibe el chat', 'a ella le habla el mensaje: «Prima», «tu papá».'],
        ['tema', 'El papá que vende la camioneta', 'la camioneta es el tema; el papá no escribe.'],
        ['nada', 'No se sabe: no lleva firma', 'en un chat, el nombre de arriba dice quién escribe: Fiorella.'],
      ]),
    Q(D('Carta de la alcaldía', 'folleto', 'Carta del concejo de Ácora', [[null, ['Señor presidente de la comunidad de Jayu Jayu:', 'el puente nuevo se entrega el 30 de este mes.', 'Le pido avisar a los comuneros.', 'Alcalde de Ácora']]]),
      '¿A quién se dirige la carta?', 'Al presidente de la comunidad',
      'la carta saluda «Señor presidente de la comunidad» y le pide a él avisar.', [
        ['menc', 'A los comuneros de Jayu Jayu', 'a los comuneros se les avisará después; la carta se dirige al presidente.'],
        ['cambio', 'Al alcalde de Ácora', 'el alcalde firma la carta: la escribe él.'],
        ['tema', 'A quienes construyen el puente', 'el puente es el tema; el saludo nombra al presidente.'],
        ['lector', 'A todos los que viven en Ácora', 'el saludo nombra a una sola persona: el presidente de la comunidad.'],
      ]),
  ];

  // «En el mundo» de la idea 1. Verificado (22 dic, búsqueda web: NASA, science.nasa.gov/mission/voyager/golden-record;
  // The American Presidency Project, presidency.ucsb.edu, «Voyager Spacecraft Statement by the President», 16 de junio de
  // 1977): el disco de oro de las Voyager lleva un mensaje escrito del presidente Carter, grabado como imagen.
  const MUNDO_1 = {
    hecho: 'Una carta para quien la encuentre',
    parrafos: [
      'En 1977, las dos naves Voyager salieron de la Tierra con un disco de oro a bordo. Llevaba sonidos, imágenes y un mensaje escrito de Jimmy Carter, el presidente de Estados Unidos.',
      'El mensaje empieza así: «Este es un regalo de un mundo pequeño y lejano». No tiene un destinatario con nombre: se dirige a quien encuentre la nave algún día, aunque sea en otra estrella.',
    ],
    pregunta: {
      texto: '¿Quién es el emisor del mensaje del disco de oro?',
      opciones: [
        { id: 'c', texto: 'Jimmy Carter: el mensaje es suyo', correcta: true },
        { id: 'e1', texto: 'Las naves Voyager, que lo llevan', error: 'RVH1', siFuera: 'Bien que buscaste algo que tiene el mensaje, pero las naves solo lo llevan, como un cartero. El emisor es de quien son las palabras: Carter.' },
        { id: 'e2', texto: 'Quien encuentre la nave algún día', error: 'RVH3', siFuera: 'Bien que buscaste a alguien del mensaje, pero a quien encuentre la nave se dirige el mensaje: es su destinatario, no su emisor.' },
      ],
      porque: 'El emisor es de quien son las palabras del mensaje: Carter. Las naves solo lo llevan, y quien las encuentre será el destinatario.',
    },
    fuente: 'NASA, Voyager Golden Record; The American Presidency Project, Voyager Spacecraft Statement by the President (16 de junio de 1977).',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'A', 'C', 'B', 'C'], ['D', 'E', 'A', 'C', 'B'], 0, RES_1, AHORA_1);
  const emisorDest = {
    id: 'emisor-destinatario',
    titulo: 'Quién escribe y para quién',
    pregunta: '¿Cómo se sabe quién escribió un mensaje y para quién?',
    temas: ['Relación entre emisor y destinatario'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El chat de las familias', texto: 'Ana es la delegada de 5.º B. Copió un mensaje y lo reenvió al grupo del celular donde están las familias del aula. Mira el chat: arriba va lo que escribe Ana, y debajo, el mensaje que reenvió.',
          pieza: 'rv-soporte', dibujo: JUEGO_1.dibujo({ p: 'ana' }) },
        { titulo: 'Quién y para quién', texto: 'Todo mensaje tiene un emisor, que es quien lo escribe, y un destinatario, que es la persona o el grupo al que se dirige.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige a una persona del chat con el control. Abajo verás qué papel tiene en el mensaje, y en el chat se marcará la línea que lo muestra.' },
      ],
    },
    actividad: 'Elegir a una persona de un chat y ver qué papel tiene en el mensaje.',
    aprendizaje: 'El emisor firma o habla en primera persona; el destinatario es a quien saluda; quien reenvía no es el autor.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(P1, 'Este mensaje llegó a un chat del colegio. ¿A quién le pide algo?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'f', c2: 'o' }, fondo: true }, 'Coincide: el chat es de cuatro alumnos, uno por aula, y a ellos les pide recoger las fichas; los compañeros solo las recibirán.'),
    mira: {
      haz: ['Busca quién lo lee', 'Mira a los compañeros'],
      datos: figDoc(AVISO_1),
      voz: 'Mira dónde se publica y a quién se le pide.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'Arriba va quien escribe: la Dirección del colegio. Su mensaje no saluda a nadie, pero pide algo: «recojan» las fichas.',
          ecuacion: [cubre('recojan'), ' → ¿a quiénes?'] },
        { estado: marcar(['s1'], 'f', { nuevo: ['s1'] }), texto: 'El chat es de los representantes de cuatro aulas: cuatro alumnos, los delegados, que tienen compañeros. Quienes lo leen ahí son ellos, y a ellos les pide recoger y repartir: son los destinatarios.',
          ecuacion: [cubre('recojan'), ' → ', justo('los del chat')] },
        { estado: marcar(['s2'], 'o', { marcas: { s1: 'f', s2: 'o' }, nuevo: ['s2'] }), texto: 'Los compañeros también aparecen: recibirán las fichas de manos de esos cuatro alumnos. El mensaje habla de ellos, pero no les habla a ellos.',
          ecuacion: [prop('compañeros'), ': solo se les nombra'] },
      ],
    },
    regla: {
      texto: 'Todo mensaje tiene un emisor, que lo escribe, y un destinatario, al que se dirige. El emisor firma o habla en primera persona. El destinatario es a quien se saluda o se le pide algo; sin saludo, lo dice el lugar donde se publica. Quien reenvía no es el autor, y a quien solo se nombra no se le habla.',
      ecuacion: [cubre('firma'), ' → ', justo('emisor'), ' · ', cubre('saludo o pedido'), ' → ', justo('destinatario')],
      voz: 'Tener el mensaje no es haberlo escrito.',
      condicion: 'buscas los papeles en las marcas del mensaje: la firma, el saludo, el lugar donde se publica y a quién se le pide algo.',
      dibujo: fig(figDoc(AVISO_1), marcar([], 'i', { marcas: { s1: 'i' } })),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: aquí, mañana y nosotros (rehecha, etapa 18) ----------
  // Cambia: la palabra que se mira y si el papel muestra o no su firma. Permanece: el papel de la puerta. Progresa: de
  // «aquí», que el mismo papel fija, a «hoy», «mañana» y «nosotros», que se fijan con la firma y su fecha. Se reserva:
  // un mensaje reenviado con dos fechas (la predicción). Debe verse: el dato que llena cada palabra, o que no hay dato.
  // Las fechas son del calendario de 2026 y salen de F(); la prueba de la unidad las rehace con su propia cuenta.
  const I2 = {
    id: 'deicticos', preg: '¿A qué apunta la palabra del mensaje?', juzga: '¿es correcta esta lectura? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que dice el mensaje', vozAhora: 'Otro mensaje. ¿Desde qué día y desde dónde se escribió?',
    pide: 'Piden qué día, qué lugar o qué personas señala una palabra como «mañana», «aquí» o «nosotros».',
    reglaCorta: 'Esas palabras se llenan desde quien escribe: su fecha, su lugar y su grupo. Si el mensaje no da el dato, no se puede saber.',
    datos: ['Deíctico: palabra como hoy, mañana, aquí o nosotros.', 'Fecha del mensaje: el día en que se escribió.', 'Indeterminado: que no se puede fijar con lo que da el mensaje.'],
  };

  // El juego: un papel en la puerta de la junta de regantes, con la firma a la vista o tapada.
  const PUERTA = D('Aviso', 'puerta', 'Puerta de la junta de regantes de Cabana', [[null, [
    'Hoy no atendemos.', 'Volvemos mañana a las 8:00.', 'Los esperamos aquí, en el local de la junta.', `Nosotros, la directiva · ${F(9, 5)}`]]]);
  // Qué llena cada palabra: con la firma (s4), o sin ella. «aquí» lo fija el mismo papel (s3).
  const PALABRA_2 = {
    hoy: { ver: 'hoy', linea: 's1', con: F(9, 5), dato: 's4', como: 'el día de la firma' },
    man: { ver: 'mañana', linea: 's2', con: F(9, 5, 1), dato: 's4' },
    aqui: { ver: 'aquí', linea: 's3', con: 'el local de la junta', dato: 's3', siempre: true },
    nos: { ver: 'nosotros', linea: 's4', con: 'la directiva de la junta', dato: 's4' },
  };
  const JUEGO_2 = {
    consigna: 'Este papel está en la puerta de la junta. Elige una palabra y mira qué la llena. Después tapa la firma y vuelve a mirar.',
    mision: { texto: 'Averigua qué día vuelve a atender la junta.', logrado: val => val.w === 'man' && val.f === 'con',
      bien: `«Mañana» es el día siguiente al ${F(9, 5)}: la junta vuelve el ${F(9, 5, 1)}.` },
    voz: 'La palabra no cambia; el dato que la llena, sí.',
    leyenda: [{ s: prop('naranja'), t: 'la palabra que miras' }, { s: cubre('turquesa'), t: 'el dato que la llena' }, { s: justo('violeta'), t: 'lo que señala' }],
    controles: [
      { id: 'w', etiqueta: 'Palabra', opciones: Object.keys(PALABRA_2).map(k => ({ valor: k, texto: PALABRA_2[k].ver })), inicio: 'hoy' },
      { id: 'f', etiqueta: 'Firma', opciones: [{ valor: 'con', texto: 'a la vista' }, { valor: 'sin', texto: 'tapada' }], inicio: 'con' },
    ],
    dibujo: val => {
      const x = PALABRA_2[val.w], ve = val.f === 'con' || x.siempre;
      const marcas = { [x.linea]: 'o' };
      if (ve && x.dato !== x.linea) marcas[x.dato] = 'i';
      return { datos: figDoc(PUERTA), estado: Object.assign({ marcas, fondo: true }, val.f === 'sin' ? { tapar: ['s4'] } : {}) };
    },
    lectura: val => {
      const x = PALABRA_2[val.w];
      // «hoy» señala el mismo día de la firma: el violeta va en «el día de la firma» y la fecha sigue sin el violeta
      // (lector en frío, 23 dic: la fecha salía turquesa en el papel y violeta abajo).
      if ((val.f === 'con' || x.siempre) && x.como) return [prop(`«${x.ver}»`), ' = ', justo(x.como), `: ${x.con}`];
      return val.f === 'con' || x.siempre ? [prop(`«${x.ver}»`), ' = ', justo(x.con)] : [prop(`«${x.ver}»`), ': sin la firma, ', cubre('no se sabe')];
    },
    minimo: 3,
  };

  // La predicción: un mensaje reenviado, con dos fechas. El juego tenía una sola.
  const ROSA = D('Mensaje reenviado', 'mensaje', 'Chat con Luis', [
    [`Luis · ${F(16, 4)}`, [`Te reenvío lo que me escribió Rosa el ${F(14, 4)}:`]],
    ['Reenviado', ['Mañana recojo mi mochila en el taller.']],
  ]);
  const P2 = Q(ROSA, '¿Qué día recoge Rosa su mochila?', `El ${F(14, 4, 1)}`,
    `Rosa escribió «mañana» el ${F(14, 4)}: un día después es el ${F(14, 4, 1)}. Que Luis lo reenvíe el ${F(16, 4)} no lo mueve.`, [
      ['lee', `El ${F(16, 4, 1)}`, `esa cuenta sale del día en que Luis lo reenvió; Rosa escribió el ${F(14, 4)}.`],
      ['nada', 'No se puede saber', `Luis dice que Rosa escribió el ${F(14, 4)}: con esa fecha, «mañana» se fija.`],
      ['dia', `El ${F(16, 4)}`, `del ${F(14, 4)} al ${F(16, 4)} hay dos días, y «mañana» es uno solo.`],
    ]);

  const RES_2 = [
    [Q(D('Mensaje del entrenador', 'mensaje', 'Equipo de atletismo', [[`Profe Hugo · ${F(31, 7)}`, ['Mañana entrenamos a las 7:00 en la pista de siempre.']]]),
      `Lees el mensaje el ${F(31, 7, 2)}. ¿Qué día es el entrenamiento?`, `El ${F(31, 7, 1)}`,
      `el mensaje es del ${F(31, 7)}; agosto termina ese día, así que «mañana» es el ${F(31, 7, 1)}.`, [
        ['dia', `El ${F(31, 7, -1)}`, `ese es un día antes del mensaje; «mañana» es un día después del ${F(31, 7)}.`],
        ['lee', `El ${F(31, 7, 3)}`, `esa cuenta sale del día en que lo lees; se cuenta desde el ${F(31, 7)}, cuando escribió el profe.`],
        ['nada', 'Imposible saberlo: falta la fecha', `el chat muestra la fecha del mensaje: ${F(31, 7)}.`],
        ['inv', 'El domingo, día de entrenar', 'el mensaje no nombra ningún día de la semana.'],
      ]), 'C'],
    [Q(D('Papel en el puesto', 'puerta', 'Puesto 14 del mercado Unión', [[null, ['Nosotros, los del puesto 14, nos mudamos al pabellón B.', 'Aquí atendemos hasta el viernes.', 'Familia Condori']]]),
      '¿Quiénes son «nosotros» en el papel?', 'La familia Condori, del puesto 14',
      'el papel dice «los del puesto 14» y lleva la firma «Familia Condori».', [
        ['lee', 'Los clientes que leen el papel', '«nosotros» incluye a quien escribe, no a quien lee: firma la familia Condori.', { abre: 'Bien que buscaste a alguien que está frente al papel' }],
        ['menc', 'Los vendedores del pabellón B', 'el pabellón B es adonde se mudan; el papel no habla de quienes ya están ahí.'],
        ['inv', 'Todos los puestos del mercado', 'el papel habla solo del puesto 14.'],
        ['nada', 'No se sabe: el papel no lo dice', 'el papel dice «los del puesto 14» y lleva la firma de la familia Condori.'],
      ]), 'A'],
    [Q(D('Postal desde Cusco', 'cuaderno', 'Postal que recibió Gaby', [[null, ['Hola, Gaby: aquí, en Cusco, llueve todas las tardes.', 'Ayer subimos a Sacsayhuamán.', `Te escribo el ${F(3, 0)}. Martín`]]]),
      `Gaby lee la postal el ${F(3, 0, 7)}. ¿Qué día subió Martín a Sacsayhuamán?`, `El ${F(3, 0, -1)}`,
      `Martín escribe el ${F(3, 0)}, y «ayer» es un día antes: el ${F(3, 0, -1)}.`, [
        ['dia', `El ${F(3, 0)}`, `el ${F(3, 0)} es el día en que escribe; «ayer» es el día anterior.`],
        ['lee', `El ${F(3, 0, 6)}`, `esa cuenta sale del día en que Gaby la lee; «ayer» se cuenta desde el ${F(3, 0)}, cuando escribió Martín.`],
        ['inv', 'El 1 de enero, en Año Nuevo', 'la postal no habla de Año Nuevo, y un día antes del 3 es el 2.'],
        ['nada', 'No se sabe: no dice cuándo subió', `la postal da la fecha en que se escribió, el ${F(3, 0)}, y «ayer» se cuenta desde ahí.`],
      ]), 'E'],
    [Q(D('Mensaje del barrio', 'mensaje', 'Vecinos del jirón Lima', [[`Celia · ${F(10, 8)}`, ['Mañana pasa el camión del agua por aquí, por el jirón Lima.']]]),
      '¿Dónde y cuándo pasa el camión del agua?', `Por el jirón Lima, el ${F(10, 8, 1)}`,
      `«aquí» lo fija el mensaje: el jirón Lima. «Mañana» se cuenta desde el ${F(10, 8)}.`, [
        ['lee', `Donde viva quien lo lee, el ${F(10, 8, 1)}`, 'el mismo mensaje dice dónde es «aquí»: el jirón Lima.'],
        ['dia', `Por el jirón Lima, el ${F(10, 8)}`, `el ${F(10, 8)} es el día del mensaje; «mañana» es el siguiente.`],
        ['ext', `Por todo el barrio, el ${F(10, 8, 1)}`, 'el mensaje nombra solo el jirón Lima.'],
        ['nada', 'No se sabe dónde: «aquí» no dice un lugar', '«aquí» va seguido de «por el jirón Lima», que es el lugar.'],
      ]), 'D'],
  ];

  const AHORA_2 = [
    Q(D('Mensaje del abuelo', 'mensaje', 'Familia Choque', [[`Abuelo Teo · ${F(31, 11)}`, ['Mañana almorzamos todos en mi casa.']]]),
      `Lees el mensaje el ${F(31, 11, 2)}. ¿Qué día es el almuerzo?`, `El ${F(31, 11, 1)}`,
      `el abuelo escribe el ${F(31, 11)}: un día después ya es el ${F(31, 11, 1)}, en el año siguiente.`, [
        ['dia', `El ${F(31, 11)}`, 'ese es el día del mensaje; «mañana» es el siguiente.'],
        ['lee', `El ${F(31, 11, 3)}`, `esa cuenta sale del día en que lo lees; se cuenta desde el ${F(31, 11)}, cuando escribió el abuelo.`],
        ['inv', 'El domingo', 'el mensaje no nombra ningún día de la semana.'],
      ]),
    Q(D('Papel en la academia', 'puerta', 'Puerta de la academia Pitágoras', [[null, ['Hoy no hay clases de Física.', `Coordinación · ${F(20, 7)}`]]]),
      '¿Qué día no hay clases de Física?', `El ${F(20, 7)}`,
      `«hoy» es el día en que se escribió el papel, y su firma dice ${F(20, 7)}.`, [
        ['dia', `El ${F(20, 7, 1)}`, `«hoy» es el mismo día del papel, el ${F(20, 7)}, no el siguiente.`],
        ['lee', 'El día en que alguien lee el papel', `«hoy» es el día en que se escribió: el ${F(20, 7)}.`],
        ['nada', 'No se sabe: no da la fecha', `la firma trae la fecha: ${F(20, 7)}.`],
      ]),
    Q(D('Nota en la mesa', 'cuaderno', 'Mesa del comedor', [[null, ['Nosotros ya comimos.', 'Tu plato está en el horno.', 'Papá y la abuela']]]),
      '¿Quiénes son «nosotros» en la nota?', 'El papá y la abuela',
      'la nota lleva la firma «Papá y la abuela», y «nosotros» incluye a quienes escriben.', [
        ['lee', 'Quien lee la nota', 'a quien lee le dice «tu plato»: no está en «nosotros».', { abre: 'Bien que pensaste en alguien que está frente a la nota' }],
        ['nada', 'No se sabe: no dice quiénes', 'la nota lleva la firma «Papá y la abuela».'],
        ['ext', 'Toda la familia', 'la nota no dice que comiera toda la familia: firman dos personas.'],
      ]),
    Q(D('Mensaje de Erika', 'mensaje', 'Promo 2027', [[`Erika · ${F(30, 5)}`, ['Pasado mañana es mi cumpleaños. ¡Vengan!']]]),
      `Lees el mensaje el ${F(30, 5, 1)}. ¿Qué día es el cumpleaños de Erika?`, `El ${F(30, 5, 2)}`,
      `«pasado mañana» son dos días después del ${F(30, 5)}: el ${F(30, 5, 2)}.`, [
        ['dia', `El ${F(30, 5, 1)}`, 'ese es «mañana»; «pasado mañana» es un día más.'],
        ['lee', `El ${F(30, 5, 3)}`, `esa cuenta sale del día en que lo lees; se cuenta desde el ${F(30, 5)}, cuando escribió Erika.`],
        ['nada', 'Imposible saberlo: falta la fecha', `el chat muestra la fecha del mensaje: ${F(30, 5)}.`],
      ]),
    Q(D('Cartel de la chacra', 'cartel', 'Tranquera de la chacra Los Pinos', [[null, ['Aquí se vende queso fresco.', 'Pregunte por la señora Benita.']]]),
      '¿Dónde se vende el queso?', 'En la chacra Los Pinos, donde está el cartel',
      '«aquí» es el lugar del cartel, y el cartel está en la tranquera de la chacra Los Pinos.', [
        ['inv', 'En el mercado de Juliaca', 'el cartel no nombra ningún mercado.'],
        ['menc', 'En la casa de la señora Benita, en el pueblo', 'la señora Benita es por quien hay que preguntar; «aquí» es donde está el cartel, en la chacra.'],
        ['nada', 'No se sabe: no dice dónde', '«aquí» se fija con el lugar del cartel: la chacra Los Pinos.'],
      ]),
    Q(D('Mensaje de la delegada', 'mensaje', '5.º A', [[`Nadia · ${F(1, 3)}`, ['Ayer la tutora dijo que el examen es el lunes.']]]),
      `Lees el mensaje el ${F(1, 3, 2)}. ¿Qué día habló la tutora?`, `El ${F(1, 3, -1)}`,
      `Nadia escribe el ${F(1, 3)}, y «ayer» es el día anterior: el ${F(1, 3, -1)}.`, [
        ['dia', `El ${F(1, 3)}`, 'ese es el día en que Nadia escribe; «ayer» es el anterior.'],
        ['inv', 'El lunes', 'el lunes es el día del examen, no el día en que habló la tutora.'],
        ['lee', `El ${F(1, 3, 1)}`, `esa cuenta sale del día en que lo lees; «ayer» se cuenta desde el ${F(1, 3)}, cuando escribió Nadia.`],
      ]),
  ];

  const L1_2 = [
    [Q(D('Papel en la peluquería', 'puerta', 'Puerta de la peluquería Dina', [[null, ['Hoy cerramos a las 3:00 p. m. por la fiesta del barrio.', `Peluquería Dina · ${F(24, 5)}`]]]),
      null, `Ese «hoy» es el ${F(24, 5)}.`, `el papel lleva la fecha ${F(24, 5)}, y «hoy» es el día en que se escribió.`, [
        ['lee', '«Hoy» es el día en que alguien lee el papel.', `«hoy» es el día en que se escribió: la firma dice ${F(24, 5)}.`],
      ]), 'c'],
    [Q(D('Mensaje de Yeni', 'mensaje', 'Chat con Yeni', [[`Yeni · ${F(30, 3)}`, ['Mañana no voy al cole: viajo a Juli.']]]),
      null, `El «mañana» de Yeni es el ${F(30, 3, 1)}.`, `abril tiene 30 días: el día siguiente al ${F(30, 3)} es el ${F(30, 3, 1)}.`, [
        ['dia', `El «mañana» de Yeni es el ${F(30, 3, 2)}.`, `ese es un día de más: el siguiente al ${F(30, 3)} es el ${F(30, 3, 1)}.`],
      ]), 'dia'],
    [Q(D('Nota del grupo', 'cuaderno', 'Cuaderno de Comunicación', [[null, ['Nosotros traemos la cartulina y tú traes los plumones.', 'Grupo 4: Liz, Omar y Ruth']]]),
      null, 'En la nota, «nosotros» son Liz, Omar y Ruth.', 'la nota lleva la firma «Grupo 4: Liz, Omar y Ruth», y «nosotros» incluye a quienes escriben.', [
        ['lee', 'En la nota, «nosotros» incluye a quien la lee.', 'a quien lee le dice «tú traes»: no está en «nosotros».', { abre: 'Bien que pensaste en alguien que está frente a la nota' }],
      ]), 'lee'],
    [Q(D('Papel en el taller', 'puerta', 'Puerta del taller de bicicletas', [[null, ['Vuelvo en una hora.', 'Don Mario']]]),
      null, '«En una hora» no se puede fijar con el papel.', 'el papel no dice a qué hora se pegó: «en una hora» queda indeterminado.', [
        ['inv', 'En el papel, «en una hora» quiere decir a las 11:00.', 'el papel no dice a qué hora se pegó, así que no da las 11:00 ni otra hora.'],
      ]), 'inv'],
    [Q(D('Aviso de la feria', 'mural', 'Mural del colegio Santa Rosa', [[null, ['Aquí, en el patio del colegio, será la feria de ciencias.', 'Comité de la feria']]]),
      null, 'En el aviso, «aquí» es el patio del colegio Santa Rosa.', 'el mismo aviso dice «aquí, en el patio del colegio», y está en el mural del Santa Rosa.', [
        ['lee', '«Aquí» es el lugar donde está quien lee.', 'el aviso fija «aquí» con «en el patio del colegio».'],
      ]), 'c'],
  ];
  const L2_2 = [
    Q(D('Mensaje de la tía', 'mensaje', 'Familia Pari', [[`Tía Nora · ${F(31, 6)}`, ['Mañana llego a Puno en el bus de la noche.']]]),
      `Lees este mensaje el ${F(31, 6, 3)}. ¿Qué día llega la tía Nora a Puno?`, `El ${F(31, 6, 1)}`,
      `julio termina el 31: un día después del ${F(31, 6)} es el ${F(31, 6, 1)}.`, [
        ['dia', `El ${F(31, 6, -1)}`, 'ese es un día antes del mensaje; «mañana» es uno después.'],
        ['lee', `El ${F(31, 6, 4)}`, `esa cuenta sale del día en que lo lees; se cuenta desde el ${F(31, 6)}, cuando escribió la tía.`],
      ]),
    Q(D('Cartel de la bodega', 'cartel', 'Depósito de la bodega Rosita', [[null, ['Hoy: pan con chicharrón a S/ 3.']]]),
      'El cartel está guardado en el depósito. ¿Qué día vendieron el pan con chicharrón a S/ 3?', 'No se puede saber: el cartel no tiene fecha',
      'el cartel no lleva fecha ni firma con fecha: su «hoy» queda indeterminado.', [
        ['inv', 'Los domingos', 'el cartel no nombra ningún día de la semana.'],
        ['lee', 'El día en que alguien lee el cartel', '«hoy» es el día en que se escribió el cartel, y el cartel, ya guardado, no lo dice.'],
      ]),
    Q(D('Plan de la brigada', 'cuaderno', 'Plan de limpieza de la playa Chimu', [[null, ['Kati y yo recogemos la orilla: nosotros llevamos las bolsas.', 'Ustedes, Toño y Bea, limpian la loma.', 'Hernán']]]),
      '¿Quiénes llevan las bolsas?', 'Hernán y Kati',
      '«nosotros» son «Kati y yo», y quien escribe y firma es Hernán.', [
        ['cambio', 'Toño y Bea', 'a ellos los trata de «ustedes»: no están en «nosotros».'],
        ['ext', 'Toda la brigada', 'el plan dice «Kati y yo»: no toda la brigada.'],
      ]),
    Q(D('Papel del consultorio', 'puerta', 'Puerta de la posta de Platería', [[null, ['Hoy atiende el doctor Ramiro hasta las 12:00.', 'Mañana atiende la doctora Ana.', `Posta de Platería · ${F(5, 2)}`]]]),
      `¿Quién atiende el ${F(5, 2, 1)}?`, 'La doctora Ana',
      `el papel es del ${F(5, 2)}: su «mañana» es el ${F(5, 2, 1)}, y ese día atiende la doctora Ana.`, [
        ['dia', 'El doctor Ramiro', `el doctor Ramiro atiende «hoy», el ${F(5, 2)}; el día siguiente atiende la doctora Ana.`],
        ['nada', `No se sabe: el papel no dice el ${F(5, 2, 1)}`, `el papel dice «mañana», y su fecha es ${F(5, 2)}: «mañana» es el ${F(5, 2, 1)}.`],
      ]),
    Q(D('Mensaje de Wilber', 'mensaje', 'Chat con Wilber', [[`Wilber · ${F(2, 0)}`, ['Ayer fuimos al lago con mis primos.']]]),
      `Lees el mensaje el ${F(2, 0, 2)}. ¿Qué día fue Wilber al lago?`, `El ${F(2, 0, -1)}`,
      `Wilber escribe el ${F(2, 0)}: «ayer» es el ${F(2, 0, -1)}.`, [
        ['dia', `El ${F(2, 0, -2)}`, `ese es un día de más: un día antes del ${F(2, 0)} es el ${F(2, 0, -1)}.`],
        ['lee', `El ${F(2, 0, 1)}`, `esa cuenta sale del día en que lo lees; «ayer» se cuenta desde el ${F(2, 0)}, cuando escribió Wilber.`],
      ]),
  ];
  const L3_2 = [
    Q(D('Papel en la sastrería', 'puerta', 'Puerta de la sastrería Quispe', [[null, ['Hoy no hay atención.', 'Pasado mañana entregamos los ternos.', `Sastrería Quispe · ${F(30, 10)}`]]]),
      `Lees el papel el ${F(30, 10, 1)}. ¿Qué día entregan los ternos?`, `El ${F(30, 10, 2)}`,
      `el papel es del ${F(30, 10)}: «pasado mañana» son dos días después, el ${F(30, 10, 2)}.`, [
        ['dia', `El ${F(30, 10, 1)}`, 'ese es «mañana»; «pasado mañana» es un día más.'],
        ['lee', `El ${F(30, 10, 3)}`, `esa cuenta sale del día en que lo lees; se cuenta desde el ${F(30, 10)}, la fecha del papel.`],
        ['inv', 'El lunes', 'el papel no nombra ningún día de la semana.'],
        ['nada', 'Imposible saberlo', `el papel trae su fecha, ${F(30, 10)}, y desde ahí se cuenta.`],
      ]),
    Q(D('Mensaje de la comisión', 'mensaje', 'Promo 2027', [[`Diana · ${F(14, 1)}`, ['Chicos, mañana nosotros, los de la comisión, decoramos el patio.']]]),
      '¿Quiénes decoran el patio, y qué día?', `Los de la comisión, el ${F(14, 1, 1)}`,
      `«nosotros» lo aclara el mensaje: «los de la comisión». «Mañana» es el día siguiente al ${F(14, 1)}.`, [
        ['lee', `Todos los chicos de la promo, el ${F(14, 1, 1)}`, 'a los chicos les habla Diana; «nosotros» son los de la comisión.', { abre: 'Bien que fijaste el día desde el mensaje' }],
        ['dia', `Los de la comisión, el ${F(14, 1, 2)}`, `ese es un día de más: «mañana» es el ${F(14, 1, 1)}.`],
        ['ext', `Diana sola, el ${F(14, 1, 1)}`, 'Diana escribe «nosotros, los de la comisión»: no está sola.'],
        ['nada', 'No se sabe: Diana no dice quiénes', 'Diana lo dice: «los de la comisión».'],
      ]),
    Q(D('Aviso de la biblioteca', 'mural', 'Biblioteca del barrio Chanu Chanu', [[null, ['Desde hoy, esta biblioteca presta libros también los sábados.', 'La bibliotecaria']]]),
      '¿Desde qué día presta libros los sábados?', 'No se puede saber: el aviso no tiene fecha',
      'el aviso no trae fecha: su «hoy» queda indeterminado.', [
        ['inv', 'Desde el primer sábado del mes', 'el aviso no habla de ningún primer sábado.'],
        ['lee', 'Desde el día en que alguien lo lee', '«hoy» es el día en que se escribió el aviso, y el aviso no lo dice.'],
        ['ext', 'Desde que abrió la biblioteca', 'el aviso dice «desde hoy»: es algo nuevo.'],
        ['mun', 'Desde enero, cuando empieza el año', 'el aviso no nombra enero ni ningún mes.'],
      ]),
    Q(D('Carta de Elisa', 'cuaderno', 'Carta que recibió la mamá de Elisa', [[null, ['Querida mamá: aquí hace calor de día y frío de noche.', 'Mañana empiezo a trabajar en la panadería.', `Te escribo desde Arequipa el ${F(31, 2)}. Tu hija, Elisa`]]]),
      '¿Dónde está Elisa, y qué día empieza a trabajar?', `En Arequipa; el ${F(31, 2, 1)}`,
      `«aquí» es desde donde escribe, Arequipa, y «mañana» es el día después del ${F(31, 2)}.`, [
        ['lee', `Donde vive la mamá; el ${F(31, 2, 1)}`, '«aquí» es el lugar de quien escribe: Elisa escribe desde Arequipa.'],
        ['dia', `En Arequipa; el ${F(31, 2)}`, 'ese es el día en que escribe; «mañana» es el siguiente.'],
        ['menc', `En la panadería; el ${F(31, 2, 1)}`, 'la panadería es donde trabajará; la carta se escribe desde Arequipa.', { abre: 'Es cierto que la carta nombra la panadería' }],
        ['nada', 'No se sabe dónde está Elisa', 'la carta dice «te escribo desde Arequipa».'],
      ]),
    Q(D('Aviso del grifo', 'cartel', 'Grifo San Román', [[null, ['Mañana sube el precio del gas.', `Administración · ${F(31, 9)}`]]]),
      `Lees el aviso el ${F(31, 9, 2)}. ¿Desde qué día sube el precio del gas?`, `Desde el ${F(31, 9, 1)}`,
      `el aviso es del ${F(31, 9)}, el último día de octubre: «mañana» ya es el ${F(31, 9, 1)}.`, [
        ['dia', `Desde el ${F(31, 9)}`, 'ese es el día del aviso; «mañana» es el siguiente.'],
        ['lee', `Desde el ${F(31, 9, 3)}`, `esa cuenta sale del día en que lo lees; se cuenta desde la fecha del aviso, el ${F(31, 9)}.`],
        ['inv', 'Desde el lunes', 'el aviso no nombra ningún día de la semana.'],
        ['nada', 'No se sabe: no dice desde cuándo', `dice «mañana», y la fecha del aviso es el ${F(31, 9)}.`],
      ]),
  ];

  // «En el mundo» de la idea 2. Verificado (22 dic, búsqueda web: NPR y National Geographic, marzo de 2018; Guinness
  // World Records, «Oldest message in a bottle»): la botella se lanzó desde la barca alemana Paula el 12 de junio de
  // 1886 y la halló Tonya Illman en enero de 2018 cerca de Wedge Island (Australia Occidental); el Museo de Australia
  // Occidental la confirmó con el diario meteorológico del Paula, guardado en Alemania.
  const MUNDO_2 = {
    hecho: 'Un papel que esperó 131 años',
    parrafos: [
      'En enero de 2018, una mujer encontró una botella vieja entre la arena de una playa de Australia. Adentro había un formulario enrollado, en alemán y llenado a mano, con una fecha: 12 de junio de 1886.',
      'El papel salió de un barco alemán, el Paula, que estudiaba las corrientes del mar. Los expertos revisaron el diario del barco y comprobaron que ese día la tripulación había lanzado una botella al mar.',
    ],
    pregunta: {
      texto: 'Si el papel dijera «hoy lanzamos esta botella», ¿qué día sería ese «hoy»?',
      opciones: [
        { id: 'c', texto: 'El 12 de junio de 1886, la fecha del papel', correcta: true },
        { id: 'e1', texto: 'El día de 2018 en que lo encontraron', error: 'RVH4', siFuera: 'Bien que buscaste una fecha, pero esa es la de quien lo leyó. «Hoy» se cuenta desde quien escribió, y el papel trae su fecha: 12 de junio de 1886.' },
        { id: 'e2', texto: 'No se puede saber: pasaron 131 años', error: 'RV34', siFuera: 'Bien que no quisiste inventar una fecha, pero el papel sí la trae: 12 de junio de 1886. Los años que pasaron no la cambian.' },
      ],
      porque: 'El «hoy» de un papel es el día en que se escribió, y este trae su fecha: el 12 de junio de 1886.',
    },
    fuente: 'Guinness World Records, Oldest message in a bottle; Museo de Australia Occidental (NPR, 7 de marzo de 2018).',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['A', 'C', 'B', 'A', 'C'], ['E', 'B', 'D', 'A', 'C'], 10, RES_2, AHORA_2);
  const deicticos = {
    id: 'deicticos',
    titulo: 'Aquí, mañana y nosotros',
    pregunta: '¿Qué día es «mañana» en un mensaje que no escribiste hoy?',
    temas: ['Situación comunicativa'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El papel de la puerta', texto: 'La junta de regantes de Cabana reparte el agua de riego entre las chacras. Un día, la directiva pegó este papel en la puerta de su local para los campesinos que llegaran.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ w: 'hoy', f: 'con' }) },
        { titulo: 'Palabras que se llenan', texto: 'Hay palabras que no dicen nada fijo por sí solas: hoy, mañana, aquí, nosotros. El mismo «mañana» es un día en un papel y otro día en otro. Se llaman deícticos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una palabra del papel y mira con qué dato se llena. Después tapa la firma con el otro control y fíjate qué palabras se quedan sin llenar.' },
      ],
    },
    actividad: 'Elegir una palabra del papel y tapar o mostrar la firma para ver qué la llena.',
    aprendizaje: 'Hoy, mañana, aquí y nosotros se fijan desde quien escribe; sin ese dato, quedan sin fijar.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, `Luis te reenvía este mensaje el ${F(16, 4)}. ¿Qué día recoge Rosa su mochila?`, 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', c2: 'o' }, fondo: true }, `Coincide: «mañana» se cuenta desde el día en que Rosa escribió, el ${F(14, 4)}.`),
    mira: {
      haz: ['Busca cuándo lo escribió Rosa', 'Compara con el reenvío'],
      datos: figDoc(ROSA),
      voz: 'Se cuenta desde quien escribió.',
      pasos: [
        { estado: marcar(['s2'], 'o', { nuevo: ['s2'] }), texto: 'El mensaje de Rosa dice «mañana». Esa palabra sola no dice qué día es: hay que saber cuándo lo escribió ella.',
          ecuacion: [prop('mañana'), ' = ¿desde qué día?'] },
        { estado: marcar(['s1'], 'i', { marcas: { s2: 'o', s1: 'i' }, nuevo: ['s1'] }), texto: `Luis cuenta que Rosa lo escribió el ${F(14, 4)}. Esa es la fecha que vale, porque «mañana» es de Rosa, no de Luis.`,
          ecuacion: [cubre(F(14, 4)), ' + 1 día → ', justo(F(14, 4, 1))] },
        { estado: marcar(['s1'], 'i', { marcas: { s2: 'f', s1: 'i' } }), texto: `Luis lo reenvió el ${F(16, 4)}, y tú lo lees después. Ninguna de esas fechas mueve el día: Rosa recoge su mochila el ${F(14, 4, 1)}.`,
          ecuacion: [prop('mañana'), ': ', justo(F(14, 4, 1))] },
      ],
    },
    regla: {
      texto: 'Hoy, mañana, aquí y nosotros son deícticos: no dicen por sí solos qué día, qué lugar ni quiénes. Se llenan desde quien escribe: la fecha en que escribió, el lugar donde está y su grupo. El día en que alguien lee o reenvía el mensaje no los cambia. Si el mensaje no da el dato, el deíctico queda sin fijar.',
      ecuacion: [prop('deíctico'), ' + ', cubre('fecha, lugar o firma'), ' → ', justo('día, lugar o personas')],
      voz: 'Cuenta desde quien escribió, no desde ti.',
      condicion: 'el mensaje trae la fecha, el lugar o la firma de quien escribe; si no los trae, la palabra queda sin fijar.',
      dibujo: fig(figDoc(ROSA), marcar([], 'i', { marcas: { s1: 'i', s2: 'o' } })),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: el trato cambia con quien lee (nueva, etapa 18; el trato salía en la idea de emisor de antes) ----------
  // Cambia: el saludo, el trato y la despedida de una solicitud. Permanece: lo que se pide (salir antes el viernes).
  // Progresa: de una marca suelta a las tres que calzan con la directora. Se reserva: deducir el destinatario de una
  // nota sin saludo con nombre, solo por su trato y su pedido (la predicción). Debe verse: qué marca no calza.
  const I3 = {
    id: 'registro', preg: '¿Qué muestra el trato del mensaje?', juzga: '¿es correcta esta lectura? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que muestra el mensaje', vozAhora: 'Otro mensaje. Mira el saludo, el trato y la despedida.',
    pide: 'Piden leer el trato del mensaje: a quién se escribe, con cuánta distancia, o qué versión calza con quien lee.',
    reglaCorta: 'El saludo, el usted o el tú y la despedida dicen a quién se escribe y con cuánta distancia. Lo que se pide no cambia con el registro.',
    datos: ['Trato: de usted, con distancia, o de tú, con confianza.', 'Registro: lo formal o informal de un mensaje.', 'Formal: «estimada», usted y «atentamente». Informal: apodos, tú y «chau».'],
  };

  // El juego: la solicitud de Mateo a la directora, con tres partes que se cambian.
  const PARTES_3 = {
    sa: { f: 'Estimada directora:', i: '¡Hola, dire!' },
    tr: { f: 'Le pido permiso para salir a las 11:00 este viernes.', i: '¿Me das permiso para salir a las 11:00 este viernes?' },
    de: { f: 'Atentamente, Mateo Huanca, 5.º B', i: 'Chau, Mateo' },
  };
  const SOLICITUD = val => D('Solicitud', 'cuaderno', 'Hoja que Mateo dejará en la Dirección', [[null, [
    PARTES_3.sa[val.sa], PARTES_3.tr[val.tr], 'Tengo cita en el dentista a las 11:30.', PARTES_3.de[val.de]]]]);
  const LINEA_3 = { sa: 's1', tr: 's2', de: 's4' };
  const formales = val => ['sa', 'tr', 'de'].filter(k => val[k] === 'f').length;
  const JUEGO_3 = {
    consigna: 'Mateo pide permiso a la directora para salir antes el viernes. Cambia el saludo, el trato y la despedida, y mira cuáles calzan con ella.',
    mision: { texto: 'Arma la solicitud que calza con la directora.', logrado: val => formales(val) === 3,
      bien: 'Saludo, usted y despedida formales: calza con la directora. El pedido no cambió.' },
    voz: 'Cambia el cómo; el pedido sigue igual.',
    leyenda: [{ s: cubre('turquesa'), t: 'marca que calza con la directora' }, { s: prop('naranja'), t: 'marca que no calza' }, { s: justo('violeta'), t: 'la solicitud que calza' }],
    controles: [
      { id: 'sa', etiqueta: 'Saludo', opciones: [{ valor: 'i', texto: '¡Hola, dire!' }, { valor: 'f', texto: 'Estimada' }], inicio: 'i' },
      { id: 'tr', etiqueta: 'Trato', opciones: [{ valor: 'i', texto: 'tú' }, { valor: 'f', texto: 'usted' }], inicio: 'i' },
      { id: 'de', etiqueta: 'Despedida', opciones: [{ valor: 'i', texto: 'Chau' }, { valor: 'f', texto: 'Atentamente' }], inicio: 'f' },
    ],
    dibujo: val => {
      const todo = formales(val) === 3;
      const marcas = Object.fromEntries(Object.keys(LINEA_3).map(k => [LINEA_3[k], todo ? 'f' : val[k] === 'f' ? 'i' : 'o']));
      return { datos: figDoc(SOLICITUD(val)), estado: { marcas, fondo: true } };
    },
    lectura: val => {
      const n = formales(val);
      return n === 3 ? [justo('Calza con la directora'), ': las tres marcas son formales'] : [cubre(`${n} de 3`), ' marcas formales; ', prop(`${3 - n} no calza${3 - n > 1 ? 'n' : ''}`)];
    },
    minimo: 3,
  };

  // La predicción: una nota sin el nombre de quien la recibe; el trato y el pedido lo dicen. El juego daba el saludo.
  const NOTA_3 = D('Nota en la agenda', 'cuaderno', 'Agenda escolar de Joaquín', [[null, [
    'Buenos días.', 'Le escribo porque Joaquín faltó ayer: tuvo fiebre.', '¿Podría usted indicarle las tareas que dejó en clase?', 'Muchas gracias. Carmen, mamá de Joaquín']]]);
  const P3 = Q(NOTA_3, '¿A quién se dirige esta nota?', 'A quien enseña a Joaquín',
    'la nota trata de usted, con distancia, y pide las tareas que «dejó en clase»: va para quien le enseña.', [
      ['menc', 'A Joaquín, que faltó ayer por la fiebre', 'a Joaquín se le nombra; la nota le pide algo a otra persona, de usted.'],
      ['tema', 'Al médico que le bajó la fiebre', 'la fiebre es el motivo; se piden las tareas que dejó en clase.'],
      ['cambio', 'A Carmen, la mamá de Joaquín', 'Carmen firma la nota: la escribe ella.'],
    ]);

  const RES_3 = [
    [Q(D('Nota de justificación', 'cuaderno', 'Agenda escolar de Ana', [[null, ['Licenciada Gómez: le ruego justificar la falta de mi hija Ana del martes.', 'Adjunto la receta.', 'Atentamente, Pedro Ccama']]]),
      '¿A quién se dirige la nota, y con qué trato?', 'A la licenciada Gómez, de usted',
      'el saludo nombra a la licenciada Gómez, y «le ruego» la trata de usted.', [
        ['menc', 'A Ana, que faltó el martes', 'Ana es de quien habla la nota: «mi hija Ana».'],
        ['cambio', 'A Pedro Ccama, que firma', 'Pedro Ccama firma: escribe la nota, no la recibe.'],
        ['tema', 'Al médico que dio la receta', 'la receta va adjunta; el saludo nombra a la licenciada Gómez.'],
        ['calza', 'A la licenciada Gómez, de tú', '«le ruego» y «atentamente» son de usted, no de tú.', { abre: 'Bien que hallaste a quién saluda la nota' }],
      ]), 'B'],
    [Q(D('El poste de luz', 'cuaderno', 'Tarea de Comunicación', [['La situación', ['Le escribes al alcalde para pedir que arreglen el poste de luz de tu calle.']]]),
      '¿Qué versión calza con la situación?', 'Señor alcalde: le solicito arreglar el poste de mi calle.',
      'el alcalde es una autoridad: calza el registro formal, con «señor» y trato de usted.', [
        ['form', 'Alcalde, causa: arregla el poste de mi calle, ¿ya?', '«causa» y el tú son para un amigo, no para el alcalde.', { abre: 'Es cierto que pide lo mismo' }],
        ['calza', 'Señor alcalde: arréglame el poste de mi calle, porfa.', '«arréglame» y «porfa» son de confianza: no calzan con el «señor alcalde» del saludo.'],
        ['pide', 'Señor alcalde: le cuento que en mi calle hay un poste.', 'esa versión ya no pide que arreglen el poste: solo cuenta que hay uno.', { abre: 'Bien que elegiste un trato de usted' }],
        ['cambio', 'Querida mamá: le pido arreglar el poste de luz de mi calle.', 'esa versión se dirige a la mamá, no al alcalde.', { abre: 'Es cierto que pide lo mismo' }],
      ]), 'D'],
    [Q(D('La regla de tres', 'cuaderno', 'Borrador del delegado de 4.º A', [
      ['Versión 1', ['Profesor Iván: ¿podría explicarnos otra vez la regla de tres?', 'Gracias. 4.º A']],
      ['Versión 2', ['Profe Iván: ¿nos explicas otra vez la regla de tres?', '¡Gracias! 4.º A']],
    ]), '¿Qué tienen en común las dos versiones?', 'Piden lo mismo: otra explicación del tema',
      'las dos le piden al profesor Iván explicar otra vez la regla de tres; cambia solo el trato.', [
        ['pide', 'Nada: cada una le pide algo distinto al profesor', 'las dos piden que explique otra vez la regla de tres.'],
        ['form', 'El registro: las dos son formales y cuidadas', '«profe» y «¿nos explicas?» son de confianza: la segunda es informal.', { abre: 'Bien que comparaste las dos versiones' }],
        ['cambio', 'Nada: la segunda va para un amigo del aula', 'las dos saludan al profesor Iván.', { abre: 'Bien que comparaste los saludos' }],
        ['calza', 'El trato: las dos tratan de usted', '«¿podría?» trata de usted, y «¿nos explicas?», de tú.'],
      ]), 'A'],
    [Q(D('Mensaje de Dina', 'mensaje', 'Chat con la señora Elvira', [['Dina', ['Señora Elvira, disculpe la molestia.', '¿Mañana abre su tienda temprano? Muchas gracias.']]]),
      '¿Qué registro usa Dina, y qué lo muestra?', 'Formal: «disculpe» y el trato de usted',
      '«señora», «disculpe la molestia» y «su tienda» muestran distancia: es un registro formal.', [
        ['form', 'Formal: habla de la tienda de la señora', 'el tema no marca el registro; lo marcan «señora», «disculpe» y el usted.'],
        ['calza', 'Informal: le hace una pregunta a la señora', 'preguntar no hace informal un mensaje: «disculpe» y «su tienda» son de usted.'],
        ['mun', 'Informal: en el chat siempre se escribe así', 'en un chat también se escribe formal: Dina trata de usted.'],
        ['ext', 'Formal: Dina está enojada con la señora', 'nada en el mensaje muestra enojo: pide disculpas y da las gracias.'],
      ]), 'E'],
  ];

  const AHORA_3 = [
    Q(D('Nota del permiso', 'cuaderno', 'Agenda escolar de Nayeli', [[null, ['Profesor Daniel: le pido permiso para que Nayeli salga a las 12:00.', 'Gracias. Elva, mamá de Nayeli']]]),
      '¿A quién se dirige la nota, y con qué trato?', 'Al profesor que saluda la nota, de usted',
      'el saludo nombra al profesor Daniel, y «le pido» lo trata de usted.', [
        ['menc', 'A Nayeli, que sale temprano', 'Nayeli es de quien habla la nota; el saludo es para el profesor.'],
        ['cambio', 'A Elva, la mamá de Nayeli', 'Elva firma la nota: la escribe ella.'],
        ['lector', 'A todos los profesores de Nayeli, de usted', 'el saludo nombra a uno solo: el profesor Daniel.'],
      ]),
    Q(D('Mensaje de Rafo', 'mensaje', 'Chat con Lucho', [['Rafo', ['Pata, ¿vamos al partido mañana? Yo invito la gaseosa.']]]),
      '¿Qué registro usa Rafo?', 'Informal: le habla como a un amigo',
      '«pata» y «¿vamos?» son de confianza: Rafo le escribe a un amigo.', [
        ['form', 'Formal: invitar es de buena educación', 'invitar no marca el registro; «pata» es de confianza.'],
        ['calza', 'Formal: pregunta con cortesía', 'preguntar no hace formal un mensaje: «pata» es de confianza.'],
        ['mun', 'Formal: así se escribe a todos', 'a la directora no se le dice «pata»: es trato de confianza.'],
      ]),
    Q(D('La constancia', 'cuaderno', 'Tarea de Comunicación', [['La situación', ['Le escribes a la directora para pedir una constancia de estudios.']]]),
      '¿Qué versión calza con la situación?', 'Señora directora: solicito mi constancia, por favor. Atentamente, Noemí',
      'a la directora se le escribe formal: «señora», usted y «atentamente».', [
        ['form', 'Hola, dire: pásame una constancia de estudios, porfa. Noemí', '«dire» y «porfa» son de confianza, no para la directora.', { abre: 'Es cierto que pide lo mismo' }],
        ['calza', 'Señora directora: pásame una constancia, ¿ya? Noemí', '«pásame» y «¿ya?» son de confianza: no calzan con «señora directora».'],
        ['pide', 'Señora directora: le cuento que estudio en 5.º. Noemí', 'esa versión ya no pide la constancia: solo cuenta en qué año estudia.', { abre: 'Bien que elegiste un trato de usted' }],
      ]),
    Q(D('La cita del abuelo', 'cuaderno', 'Borrador de Jesús', [
      ['Versión 1', ['Doctora Rivas: ¿puede atender a mi abuelo el jueves? Gracias.']],
      ['Versión 2', ['Doc: ¿atiendes a mi abuelo el jueves? Gracias.']],
    ]), '¿Qué cambia de una versión a la otra?', 'El trato: de usted pasa a tú; el pedido, igual',
      '«¿puede?» trata de usted y «¿atiendes?», de tú; el pedido es el mismo.', [
        ['pide', 'El pedido: la segunda pide otro día', 'las dos piden que atienda al abuelo el jueves.'],
        ['cambio', 'A quién se dirige: la segunda va al abuelo', 'las dos le hablan a la doctora: al abuelo se le nombra.', { abre: 'Bien que comparaste las dos versiones' }],
        ['form', 'El tema: la segunda habla de otra cosa', 'las dos tratan de lo mismo: la cita del abuelo.', { abre: 'Bien que comparaste las dos versiones' }],
      ]),
    Q(D('Papel en el aula', 'puerta', 'Puerta del aula de Arte', [[null, ['Queridos chicos: hoy no hay clase de Arte.', '¡Nos vemos el lunes! Profe Silvia']]]),
      '¿A quién escribe la profesora, y con qué trato?', 'A sus alumnos, con trato cercano',
      '«Queridos chicos» y «¡Nos vemos!» son cercanos, y los chicos son sus alumnos de Arte.', [
        ['cambio', 'A la profesora Silvia, con trato formal', 'la profesora Silvia firma: escribe el papel.'],
        ['form', 'A sus alumnos, con trato formal por ser profesora', 'que escriba una profesora no lo hace formal: «queridos chicos» es cercano.', { abre: 'Bien que hallaste a quién escribe' }],
        ['ext', 'A los profesores de Arte, con trato cercano', 'el saludo dice «chicos», no profesores.'],
      ]),
    Q(D('Mensaje al dueño', 'mensaje', 'Chat con don Fermín', [['Inquilina del 2.º piso', ['Don Fermín, buenas tardes. Le aviso que el caño del baño gotea.', '¿Podría revisarlo?']]]),
      '¿A quién se dirige el mensaje, y con qué trato?', 'A don Fermín, de usted',
      'el mensaje saluda a don Fermín, y «le aviso» y «¿podría?» lo tratan de usted.', [
        ['cambio', 'A la inquilina del 2.º piso, de usted', 'la inquilina escribe el mensaje: es la emisora.'],
        ['tema', 'Al gasfitero que arreglará el caño', 'el caño es el tema; el saludo nombra a don Fermín.'],
        ['calza', 'A don Fermín, de tú, como a un amigo', '«le aviso» y «¿podría?» son de usted.', { abre: 'Bien que hallaste a quién saluda el mensaje' }],
      ]),
  ];

  const L1_3 = [
    [Q(D('Mensaje a la profesora', 'cuaderno', 'Agenda de Kevin', [[null, ['Profesora Rosa: le pido disculpas por llegar tarde.', 'Atentamente, Kevin']]]),
      null, 'Kevin trata de usted a la profesora.', '«le pido» trata de usted, y «atentamente» es una despedida formal.', [
        ['form', 'El mensaje es informal porque habla de una tardanza.', 'el tema no marca el registro: «le pido» y «atentamente» son formales.'],
      ]), 'c'],
    [Q(D('Mensaje de Brayan', 'mensaje', 'Chat con Lu', [['Brayan', ['¡Lu! ¿Me prestas tu cuaderno de Mate? Te lo devuelvo mañana, causa.']]]),
      null, 'El mensaje es informal: trata de tú y dice «causa».', '«¿me prestas?» trata de tú, y «causa» es de confianza.', [
        ['form', 'El mensaje es formal porque habla de un cuaderno de Matemática.', 'el tema no marca el registro: «causa» y el tú son de confianza.'],
      ]), 'form'],
    [Q(D('El puente', 'cuaderno', 'Borrador de la junta vecinal', [
      ['Versión 1', ['Señor alcalde: le pedimos arreglar el puente de la comunidad.', 'Atentamente, los vecinos']],
      ['Versión 2', ['Oye, alcalde: arregla el puente de la comunidad, pues.', 'Los vecinos']],
    ]), null, 'Las dos piden lo mismo: arreglar el puente.', 'cambian el saludo, el trato (de usted a tú) y la despedida, pero las dos piden arreglar el puente de la comunidad.', [
        ['pide', 'La segunda pide otra cosa que la primera.', 'las dos piden arreglar el puente de la comunidad; cambia solo cómo lo piden.'],
      ]), 'pide'],
    [Q(D('Mensaje a la abuela', 'mensaje', 'Chat con la abuela', [['Flor', ['Abuelita linda: ¿me guardas un plato de mazamorra? Te quiero. Tu nieta Flor']]]),
      null, 'Flor le escribe a su abuela con trato de tú.', '«¿me guardas?» y «te quiero» son trato de tú, de confianza.', [
        ['calza', 'El mensaje es formal: tiene saludo y despedida.', 'el saludo «abuelita linda» y «te quiero» son de confianza.'],
      ]), 'calza'],
    [Q(D('Solicitud de vacante', 'folleto', 'Mesa de partes del colegio', [[null, ['Señor director: solicito una vacante para mi hijo en 1.º de secundaria.', 'Atentamente, Óscar Mamani']]]),
      null, 'La solicitud usa un registro formal.', '«señor director», «solicito» y «atentamente» son marcas formales.', [
        ['menc', 'La solicitud se dirige al hijo de Óscar.', 'al hijo se le nombra; el saludo es para el director.'],
      ]), 'c'],
  ];
  const L2_3 = [
    Q(D('Mensaje de Sofía', 'mensaje', 'Chat del curso de Física', [['Sofía', ['Disculpe, ¿usted podría revisar mi nota del examen? Gracias.']]]),
      '¿A quién le escribe Sofía, por el trato y el pedido?', 'A su profesor de Física, de usted',
      '«disculpe» y «usted» marcan distancia, y revisar la nota del examen lo hace el profesor.', [
        ['ext', 'A su mejor amiga del aula', 'a una amiga no se le dice «usted»: el trato marca distancia.'],
        ['tema', 'A los compañeros que dieron el examen', 'el examen es el tema; «usted» se dirige a una persona.'],
      ]),
    Q(D('Espérame', 'cuaderno', 'Tarea de Comunicación', [['La situación', ['Le escribes a tu mejor amigo, Jhon, para que te espere a la salida.']]]),
      '¿Qué versión calza con la situación?', '¡Jhon, espérame a la salida, ya!',
      'a un amigo se le escribe con confianza: su nombre, el tú y «ya».', [
        ['form', 'Estimado Jhon: le ruego esperarme a la salida.', '«estimado» y «le ruego» son formales: no calzan con un amigo.', { abre: 'Es cierto que pide lo mismo', trampa: 'pide lo mismo; pero con «estimado» y «le ruego», una distancia que no calza con un amigo.' }],
        ['calza', 'Señor Jhon: espérame a la salida, ¿ya?', '«señor» marca distancia y «espérame» es de tú: mezcla registros.'],
      ]),
    Q(D('La carpa', 'cuaderno', 'Borrador de la familia Ticona', [
      ['Versión 1', ['Señora Clara: ¿podría prestarnos su carpa para el viaje? Muchas gracias.']],
      ['Versión 2', ['Clarita: ¿nos prestas tu carpa para el viaje? ¡Gracias!']],
    ]), '¿Qué cambia entre las dos versiones?', 'Solo el trato: lo que se pide es igual',
      'la primera trata de usted y la segunda de tú; las dos piden la carpa para el viaje.', [
        ['pide', 'Lo que se pide: la segunda pide más', 'las dos piden la carpa para el viaje, y nada más.'],
        ['form', 'El tema: solo una de ellas habla del viaje', 'las dos hablan del viaje y de la carpa.', { abre: 'Bien que comparaste las dos versiones' }],
      ]),
    Q(D('Papel en la oficina', 'puerta', 'Puerta de la oficina de la Caja Andina', [[null, ['Señores usuarios: les rogamos esperar su turno sentados.', 'Gracias por su comprensión. La Gerencia']]]),
      '¿Qué registro usa el papel?', 'Formal: ruega y agradece con distancia',
      '«señores», «les rogamos» y «gracias por su comprensión» marcan distancia: es formal.', [
        ['form', 'Informal: habla de esperar sentados', 'el tema no marca el registro: «señores» y «les rogamos» son formales.'],
        ['calza', 'Informal: dice «gracias» al final del papel', '«gracias» va en los dos registros; «les rogamos» es formal.'],
      ]),
    Q(D('Mensaje del papá de Ruth', 'mensaje', 'Chat con la tutora', [['Papá de Ruth', ['Buenas noches, profesora. Ruth no irá mañana por una cita médica.', 'Disculpe la hora.']]]),
      '¿Por qué el papá escribe de manera formal?', 'Porque guarda distancia con la tutora',
      'le escribe a la profesora de su hija: «profesora» y «disculpe» marcan esa distancia.', [
        ['form', 'Porque el tema es una cita médica', 'el tema no marca el registro: lo marca a quién se escribe.'],
        ['ext', 'Porque está molesto con la tutora', 'nada en el mensaje muestra enojo: pide disculpas por la hora.'],
      ]),
  ];
  const L3_3 = [
    Q(D('Nota del cuaderno de control', 'cuaderno', 'Cuaderno de control de Lucas', [[null, ['Señorita Paola: le agradeceré que Lucas se siente adelante, pues no ve bien la pizarra.', 'Atentamente, Julia Coila']]]),
      '¿A quién se dirige la nota?', 'A la profesora de Lucas, Paola',
      'el saludo nombra a la señorita Paola y le pide sentar a Lucas adelante: es su profesora.', [
        ['menc', 'A Lucas, que no ve bien', 'Lucas es de quien habla la nota.'],
        ['cambio', 'A Julia Coila', 'Julia Coila firma la nota: la escribe ella.'],
        ['tema', 'Al oculista que revisa a Lucas', 'la vista es el motivo; el saludo nombra a la señorita Paola.'],
        ['lector', 'A todos los padres del aula', 'el saludo nombra a una sola persona: la señorita Paola.'],
      ]),
    Q(D('Mensaje de Miguel', 'mensaje', 'Grupo de 5.º C', [['Miguel', ['Muchachos, ¿quién me pasa la tarea de Historia? Les invito un helado.']]]),
      '¿Qué registro usa Miguel, y por qué?', 'Informal: llama «muchachos» a sus compañeros',
      '«muchachos» y el tono de la invitación son de confianza: escribe a su grupo.', [
        ['form', 'Formal: la tarea de Historia es seria', 'el tema no marca el registro: «muchachos» es de confianza.'],
        ['calza', 'Formal: usa «les», como con usted', '«les» se usa con amigos y con desconocidos; «muchachos» es de confianza.'],
        ['ext', 'Formal: quiere quedar bien con un helado', 'invitar no hace formal un mensaje: «muchachos» es de confianza.'],
        ['mun', 'Informal: los jóvenes siempre escriben así', 'un joven también escribe formal a la directora: aquí escribe a sus amigos.'],
      ]),
    Q(D('El patio', 'cuaderno', 'Tarea de Comunicación', [['La situación', ['El delegado de 5.º C le escribe al director para pedir el patio el viernes.']]]),
      '¿Qué versión calza con la situación?', 'Señor director: solicitamos usar el patio el viernes. 5.º C',
      'al director se le escribe con distancia: «señor director» y «solicitamos», y se le pide permiso.', [
        ['calza', 'Señor director: préstanos el patio el viernes, porfa. 5.º C', '«préstanos» y «porfa» son de confianza: no calzan con «señor director».'],
        ['form', 'Querido director: ¿nos prestas el patio el viernes? 5.º C', '«querido» y el tú son de confianza: no calzan con el director.', { abre: 'Es cierto que pide lo mismo' }],
        ['pide', 'Señor director: le contamos que el viernes hay partido. 5.º C', 'esa versión ya no pide el patio: solo cuenta que hay partido.', { abre: 'Bien que elegiste un trato de usted' }],
        ['ext', 'Señor director: el viernes usamos el patio. Atentamente, 5.º C', 'eso no pide permiso: avisa algo que el director no aprobó.', { abre: 'Bien que elegiste un saludo formal' }],
      ]),
    Q(D('Mensaje del gerente', 'mensaje', 'Chat con Raúl', [['Gerente Torres', ['Estimado Raúl: le confirmo su contrato desde el lunes.', 'Saludos cordiales.']]]),
      '¿Qué muestra que el mensaje es formal?', '«Estimado», el usted y la despedida',
      'el saludo «estimado», el usted de «le confirmo» y la despedida «saludos cordiales» son formales.', [
        ['form', 'Que habla de un contrato de trabajo', 'el tema no marca el registro: lo marcan el saludo, el trato y la despedida.'],
        ['calza', 'Solo que dice el nombre de Raúl', 'a un amigo también se le dice el nombre; lo formal es «estimado» y el usted.'],
        ['ext', 'Que el gerente está molesto con Raúl', 'nada en el mensaje muestra enojo.'],
        ['mun', 'Que los gerentes siempre escriben así', 'el mensaje lo muestra en sus marcas, no por ser de un gerente.'],
      ]),
    Q(D('La escalera', 'cuaderno', 'Borrador de Toño', [
      ['Versión 1', ['Vecina Rosa: ¿me presta su escalera hasta el domingo? Gracias, Toño']],
      ['Versión 2', ['Rosita: ¿me prestas tu escalera hasta el domingo? Gracias, Toño']],
    ]), '¿Qué cambia de la primera versión a la segunda?', 'El trato: de usted pasa a tú; el pedido, igual',
      '«¿me presta su?» es de usted y «¿me prestas tu?», de tú, y «Vecina Rosa» pasa a «Rosita»; el pedido es el mismo.', [
        ['pide', 'El pedido: la segunda pide otra cosa', 'las dos piden la escalera hasta el domingo.'],
        ['cambio', 'Quien escribe: la segunda la firma otra persona', 'las dos llevan la firma «Toño».', { abre: 'Bien que miraste la firma' }],
        ['ext', 'La fecha: la segunda la pide para otro día', 'las dos dicen «hasta el domingo».'],
        ['form', 'El registro, porque cambia el tema', 'el tema es el mismo, la escalera; cambia el trato.'],
      ]),
  ];

  // «En el mundo» de la idea 3. Verificado (22 dic, búsqueda web: RAE y ASALE, Diccionario panhispánico de dudas,
  // entrada «usted», rae.es/dpd/usted): «usted» viene de la contracción de «vuestra merced»; tomó su forma definitiva
  // a principios del siglo XVII, y por su origen se conjuga en tercera persona. Auditoría (23 dic): «vuestra merced» ya
  // se usaba en el siglo XVI (el texto decía «hace cuatro siglos», que choca con el siglo XVII).
  const MUNDO_3 = {
    hecho: 'De «vuestra merced» a «usted»',
    parrafos: [
      'Hace unos cinco siglos, en castellano se trataba con respeto a una persona llamándola «vuestra merced». De tanto decirla, la expresión se fue gastando, y en el siglo XVII ya se decía «usted».',
      'Por ese origen, «usted» se conjuga como «él» o «ella», igual que «vuestra merced»: se dice «usted puede», no «usted puedes», aunque se le hable a quien está delante.',
    ],
    pregunta: {
      texto: '¿Por qué se dice «usted puede» y no «usted puedes»?',
      opciones: [
        { id: 'c', texto: 'Porque «usted» viene de «vuestra merced»', correcta: true },
        { id: 'e1', texto: 'Porque «usted» habla de alguien que no está', error: 'RV7', siFuera: 'Bien que notaste que «usted» se conjuga como «él», pero se le dice a quien está presente. La razón está en su origen: viene de «vuestra merced», que se conjugaba así.' },
        { id: 'e2', texto: 'Porque es un error que se volvió costumbre', error: 'RV8', siFuera: 'Es cierto que muchas formas cambian con el uso, pero esta no es un error: «usted» viene de «vuestra merced», que siempre se conjugó como «él».' },
      ],
      porque: '«Usted» viene de «vuestra merced», una manera de nombrar a la otra persona; por eso se conjuga como «él» o «ella».',
    },
    fuente: 'RAE y ASALE, Diccionario panhispánico de dudas, entrada «usted».',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['C', 'A', 'B', 'C', 'B'], ['C', 'A', 'E', 'B', 'D'], 20, RES_3, AHORA_3);
  const registro = {
    id: 'registro',
    titulo: 'El trato cambia con quien lee',
    pregunta: '¿Cómo cambia un mensaje según a quién se escribe?',
    temas: ['Relación entre emisor y destinatario'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La solicitud de Mateo', texto: 'Mateo, de 5.º B, tiene cita en el dentista el viernes y necesita salir antes del colegio. Escribió en una hoja un pedido para la directora, pero la primera versión le salió así.',
          pieza: 'rv-soporte', dibujo: JUEGO_3.dibujo({ sa: 'i', tr: 'i', de: 'f' }) },
        { titulo: 'Usted o tú', texto: 'A un amigo lo tratas de tú; a la directora, de usted. El saludo, el trato y la despedida forman el registro: formal, con distancia, o informal, con confianza.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el saludo, el trato y la despedida con los controles. Abajo verás cuántas partes calzan con la directora. Fíjate también en la línea del dentista.' },
      ],
    },
    actividad: 'Cambiar saludo, trato y despedida de una solicitud hasta que calce con la directora.',
    aprendizaje: 'El saludo, el trato y la despedida muestran a quién se escribe; cambiarlos no cambia lo que se pide.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'Esta nota está en la agenda de Joaquín. No dice el nombre de quien la recibirá. ¿A quién se dirige?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c3: 'f', c2: 'o' }, fondo: true }, 'Coincide: el usted marca distancia, y las tareas que dejó en clase las da quien le enseña.'),
    mira: {
      haz: ['Mira qué pide', 'Mira cómo nombra a Joaquín'],
      datos: figDoc(NOTA_3),
      voz: 'Sin nombre, el trato y el pedido dicen a quién.',
      pasos: [
        { estado: marcar(['s1', 's3'], 'i', { nuevo: ['s1', 's3'] }), texto: '«Buenos días» y «¿Podría usted…?» son marcas formales: Carmen escribe a alguien con quien guarda distancia. No es su hijo ni alguien de confianza.',
          ecuacion: [cubre('usted'), ' → ', 'distancia'] },
        { estado: marcar(['s3'], 'f', { marcas: { s1: 'i', s3: 'f' }, nuevo: ['s3'] }), texto: 'Le pide las tareas que Joaquín no recibió porque faltó a clase. Las tareas de clase las deja quien le enseña: a esa persona va la nota.',
          ecuacion: [cubre('usted'), ' + ', cubre('tareas de clase'), ' → ', justo('quien le enseña')] },
        { estado: marcar(['s2'], 'o', { marcas: { s1: 'i', s3: 'f', s2: 'o' }, nuevo: ['s2'] }), texto: 'Joaquín aparece, pero en tercera persona: «Joaquín faltó». La nota habla de él; no le habla a él.',
          ecuacion: [prop('Joaquín'), ': solo se le nombra'] },
      ],
    },
    regla: {
      texto: 'El registro es el grado de formalidad de un mensaje. Con usted, un saludo cuidado y una despedida formal, se escribe con distancia: a un profesor, una autoridad o alguien que no es de confianza. Con tú, apodos y saludos cercanos, se escribe a alguien de confianza. Cambiar el registro no cambia lo que se pide.',
      ecuacion: [cubre('saludo'), ' + ', cubre('trato'), ' + ', cubre('despedida'), ' → ', justo('registro')],
      voz: 'El trato dice a quién; el pedido, qué.',
      condicion: 'juzgas el registro por las marcas del trato, todas juntas, y no por el tema del mensaje.',
      dibujo: fig(figDoc(NOTA_3), marcar([], 'i', { marcas: { s1: 'i', s3: 'i', s4: 'i' } })),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: la misma frase, otra acción (rehecha, etapa 18) ----------
  // Cambia: la situación en que se dice la frase. Permanece: la frase «Ya son las diez de la noche». Progresa: de
  // informar la hora a pedir, a apurar y a avisar un cierre. Se reserva: una pregunta que es un pedido (la predicción).
  // Debe verse: la línea de la situación que decide qué hace la frase.
  const I4 = {
    id: 'misma-frase', preg: '¿Qué hace la frase en su situación?', juzga: '¿es correcta esta lectura de la frase? ¿Por qué?', etq: 'Lectura',
    si: 'es lo que hace la frase', vozAhora: 'Otra frase. ¿Quién la dice, a quién y ante qué?',
    pide: 'Piden qué hace una frase en su situación: pedir, avisar, reclamar, ofrecer o solo informar.',
    reglaCorta: 'Lo que hace una frase se lee con su situación: quién la dice, a quién y ante qué. Las mismas palabras pueden pedir, avisar o reclamar.',
    datos: ['Acto de habla: lo que se hace al decir algo.', 'Pedido indirecto: un pedido dicho como pregunta o como dato.', 'Situación: quién dice la frase, a quién y ante qué.'],
  };

  // El juego: una frase y cuatro situaciones.
  const DIEZ = 'Ya son las diez de la noche.';
  const SIT_4 = {
    mama: { ver: 'mamá', s: ['La mamá entra al cuarto de su hijo, que sigue con el celular en la cama.'], hace: 'le pide que se duerma' },
    vecina: { ver: 'vecina', s: ['La vecina toca la puerta de un joven que tiene la música muy alta.'], hace: 'le pide que baje la música' },
    amigo: { ver: 'amigo', s: ['En la calle, un amigo le pregunta a Rosa qué hora es.'], hace: 'solo le informa la hora' },
    guardian: { ver: 'guardián', s: ['El guardián del parque habla a unos chicos que juegan; el parque cierra a esa hora.'], hace: 'les avisa que deben salir' },
  };
  const figSit = k => figDoc(S('La frase', 'Cuaderno de Comunicación', SIT_4[k].s, DIEZ));
  const JUEGO_4 = {
    consigna: 'La frase de abajo es siempre la misma. Cambia la situación en que se dice y mira qué hace la frase en cada una.',
    mision: { texto: 'Encuentra la situación en que la frase solo informa.', logrado: val => val.k === 'amigo',
      bien: 'Rosa responde a una pregunta: ahí la frase solo informa. En las otras, pide o avisa.' },
    voz: 'Las mismas palabras, otra acción.',
    leyenda: [{ s: cubre('turquesa'), t: 'la situación' }, { s: justo('violeta'), t: 'lo que hace la frase' }],
    controles: [
      { id: 'k', etiqueta: 'Situación', opciones: Object.keys(SIT_4).map(k => ({ valor: k, texto: SIT_4[k].ver })), inicio: 'mama' },
    ],
    dibujo: val => ({ datos: figSit(val.k), estado: { marcas: { s1: 'i', s2: 'f' }, fondo: true } }),
    lectura: val => [cubre(SIT_4[val.k].ver), ': la frase ', justo(SIT_4[val.k].hace)],
    minimo: 3,
  };

  // La predicción: una pregunta que, en su situación, es un pedido. El juego no tenía preguntas.
  const SAL = S('En el restaurante', 'Restaurante del mercado de Juliaca', ['Un cliente prueba sus papas fritas: están sin sal.', 'Levanta la mano y llama al mozo.'], 'Disculpe, ¿tiene sal?');
  const P4 = Q(SAL, '¿Qué hace el cliente con esa pregunta?', 'Le pide sal al mozo',
    'las papas están sin sal y llama al mozo: la pregunta es un pedido. No espera un «sí», sino el salero.', [
      ['lit', 'Pregunta si en el restaurante hay sal', 'un «sí» no le arregla las papas: lo que quiere es que le traigan sal.'],
      ['ext', 'Se queja de la comida del restaurante', 'no dice que la comida esté mala: solo quiere sal para sus papas.'],
      ['cambio', 'El mozo le pide sal al cliente', 'la pregunta la hace el cliente, y se la hace al mozo.'],
    ]);

  const RES_4 = [
    [Q(S('El viento helado', 'Casa de la abuela, en Ácora', ['Sopla un viento helado.', 'El nieto acaba de entrar, y la abuela le dice:'], 'La puerta está abierta.'),
      null, 'Le pide que cierre la puerta',
      'con el viento helado y el nieto recién llegado, la frase no describe: le pide cerrar la puerta.', [
        ['lit', 'Le informa cómo está la puerta', 'con el viento helado, decirle cómo está la puerta es pedirle que la cierre.'],
        ['ext', 'Le pide que salga a jugar', 'nada en la situación habla de jugar.'],
        ['cambio', 'El nieto le pide cerrar la puerta', 'la frase la dice la abuela, y se la dice al nieto.'],
        ['mun', 'Le avisa que hay ladrones cerca', 'la situación no habla de ladrones: habla del viento helado.'],
      ]), 'D'],
    [Q(S('La demora', 'Restaurante de la plaza de Lampa', ['Una cliente espera su plato desde hace media hora.', 'Llama al mozo y le dice:'], 'Mi plato viene caminando, ¿no?'),
      null, 'Reclama que su plato demora',
      'espera media hora: la pregunta no es sobre cómo viaja el plato, sino un reclamo por la demora.', [
        ['lit', 'Pregunta si el plato viene a pie', 'un plato no camina: con media hora de espera, la frase reclama la demora.'],
        ['ext', 'Pide que le cambien el plato', 'no dice nada del plato en sí: reclama que no llega.'],
        ['cambio', 'El mozo reclama la demora', 'la frase la dice la cliente al mozo.'],
        ['mun', 'Pregunta por la dirección del restaurante', 'la situación habla de la espera, no de direcciones.'],
      ]), 'B'],
    [Q(S('La hora del cierre', 'Biblioteca municipal de Ayaviri', ['La biblioteca cierra a las 6:00 y son las 5:55.', 'La bibliotecaria les dice a los chicos que siguen leyendo:'], 'Faltan cinco minutos para las seis.'),
      null, 'Les avisa que salgan',
      'la biblioteca cierra a las seis: decir la hora a quienes siguen leyendo es avisarles que salgan.', [
        ['lit', 'Les informa la hora que marca el reloj', 'nadie le preguntó la hora; con el cierre a las seis, les avisa que salgan.'],
        ['ext', 'Les pide que paguen una multa', 'la situación no habla de multas.'],
        ['cambio', 'Los chicos le piden más tiempo', 'la frase la dice la bibliotecaria a los chicos.'],
        ['mun', 'Les recuerda que mañana no abre', 'la situación no dice nada del día siguiente.'],
      ]), 'A'],
    [Q(S('El último pan', 'Cocina de la familia Apaza', ['Un amigo le ofrece a Carlos el último pan con palta.', 'Carlos acaba de almorzar y le dice:'], 'Gracias, estoy llenazo.'),
      null, 'Carlos rechaza el pan de manera amable',
      'ante un ofrecimiento, «gracias, estoy llenazo» es un «no» amable: rechaza el pan.', [
        ['lit', 'Carlos solo cuenta que almorzó mucho', 'su amigo le ofrece pan: contar que está lleno es decirle que no.'],
        ['ext', 'Carlos pide que le guarden el pan', 'no dice nada de guardarlo para después.'],
        ['cambio', 'El amigo rechaza el pan', 'el amigo es quien ofrece; Carlos es quien responde.'],
        ['mun', 'Carlos se queja del almuerzo', 'no dice nada malo del almuerzo: solo que está lleno.'],
      ]), 'C'],
  ];

  const AHORA_4 = [
    Q(S('El aula', 'Aula de 3.º B', ['El profesor entra al aula y todos siguen gritando.', 'Se para frente a la pizarra y dice:'], 'Buenos días, ¿ya puedo empezar?'),
      null, 'Pide silencio para poder empezar la clase',
      'con todos gritando, la pregunta no espera un «sí»: pide silencio para empezar.', [
        ['lit', 'Pregunta si ya puede empezar', 'él es el profesor: no necesita permiso, necesita silencio.'],
        ['ext', 'Avisa que habrá examen', 'nada en la situación habla de un examen.'],
        ['cambio', 'Los alumnos piden empezar la clase', 'la frase la dice el profesor a los alumnos.'],
      ]),
    Q(S('La panera', 'Comedor de la casa de Ana', ['Ana no alcanza la panera.', 'Su tío está sentado al lado, y ella le dice:'], 'Tío, ¿me alcanzas el pan?'),
      null, 'Le pide que le pase el pan',
      'Ana no alcanza la panera: la pregunta es un pedido para que el tío se la pase.', [
        ['lit', 'Le pregunta si puede alcanzar el pan', 'ya sabe que el tío lo alcanza: está a su lado. Le pide que se lo pase.'],
        ['ext', 'Le pide que compre más pan', 'la situación no dice que falte pan: Ana no lo alcanza.'],
        ['cambio', 'El tío le pide el pan a Ana', 'la frase la dice Ana a su tío.'],
      ]),
    Q(S('La libreta', 'Sala de la casa de Leo', ['Leo le muestra a su mamá su libreta, con notas bajas.', 'Ella la mira en silencio y dice:'], 'Muy bonito, ¿no?'),
      null, 'Le reclama por las notas bajas',
      'ante notas bajas, «muy bonito» dice lo contrario de lo que significa: es un reclamo.', [
        ['lit', 'Lo felicita por la libreta', 'las notas son bajas y ella mira en silencio: «muy bonito» es un reclamo.'],
        ['ext', 'Le pregunta quién le puso las notas', 'la situación no habla de quién las puso.'],
        ['cambio', 'Leo le reclama a su mamá', 'la frase la dice la mamá, después de ver la libreta.'],
      ]),
    Q(S('La chompa', 'Puerta de la casa de Toño, en Puno', ['Hace mucho frío.', 'Toño sale a la calle sin chompa, y su hermano mayor le dice:'], '¿Y tu chompa?'),
      null, 'Le pide que se ponga la chompa',
      'con frío y Toño saliendo sin chompa, la pregunta le pide que se la ponga.', [
        ['lit', 'Le pregunta dónde está su chompa', 'no le interesa dónde está: con ese frío, quiere que se la ponga.'],
        ['ext', 'Le pide que le preste la chompa', 'el hermano no pide nada para él.'],
        ['cambio', 'Toño le pide la chompa a su hermano', 'la frase la dice el hermano mayor a Toño.'],
      ]),
    Q(S('El letrero amarillo', 'Pasillo del mercado Central', ['Un letrero amarillo, junto a un piso recién trapeado.'], 'Piso mojado.'),
      null, 'Advierte que caminen con cuidado',
      'un letrero junto a un piso recién trapeado advierte a quienes pasan que tengan cuidado.', [
        ['lit', 'Describe cómo está el piso', 'un letrero no se pone solo para describir: advierte que no resbalen.'],
        ['ext', 'Pide que ayuden a trapear', 'el letrero no pide ayuda.'],
        ['mun', 'Anuncia que está lloviendo', 'el piso está mojado porque lo trapearon.'],
      ]),
    Q(S('La invitación', 'Patio del colegio', ['Diego invita a Sara al cine el sábado.', 'Sara tiene examen el lunes, y le responde:'], 'El lunes tengo examen de Química.'),
      null, 'Rechaza, con amabilidad, la invitación al cine',
      'Diego la invitó: contar que tiene examen es una manera amable de decirle que no.', [
        ['lit', 'Le cuenta qué examen tiene', 'Diego le hizo una invitación: contestar con el examen es decir que no.'],
        ['ext', 'Le pide ayuda con Química', 'Sara no le pide nada.'],
        ['cambio', 'Diego rechaza ir al cine', 'Diego invitó; la que responde es Sara.'],
      ]),
  ];

  const L1_4 = [
    [Q(S('En el bus', 'Bus de la línea 22', ['Una señora mayor sube al bus lleno, con bolsas.', 'Un joven sentado se levanta y le dice:'], 'Señora, siéntese aquí.'),
      null, 'El joven le ofrece su asiento.', 'se levanta y le indica su sitio: le ofrece el asiento.', [
        ['cambio', 'La señora le pide el asiento al joven.', 'la frase la dice el joven, no la señora.'],
      ]), 'c'],
    [Q(S('En la cocina', 'Cocina de la casa de Iván', ['La mamá ve que su hijo dejó la refrigeradora abierta.'], '¡La refri está abierta!'),
      null, 'La mamá le pide que la cierre.', 'la dejó abierta su hijo: decírselo es pedirle que la cierre.', [
        ['lit', 'La mamá solo le informa cómo está la refri.', 'su hijo la dejó abierta: decírselo es pedirle que la cierre.'],
      ]), 'lit'],
    [Q(S('En la puerta', 'Puerta del colegio Mariano Melgar', ['La entrada es a las 8:00.', 'El portero ve llegar a un alumno a las 8:20 y le dice:'], 'Muy temprano llegas, ¿no?'),
      null, 'El portero le reclama la tardanza.', 'llega veinte minutos tarde: «muy temprano» dice lo contrario y reclama.', [
        ['lit', 'El portero lo felicita por llegar temprano.', 'llega veinte minutos tarde: «muy temprano» es un reclamo.'],
      ]), 'lit'],
    [Q(S('En el examen', 'Aula de 5.º A', ['Dos alumnas conversan en pleno examen.', 'El profesor se acerca y les dice:'], 'Señoritas, esto es un examen.'),
      null, 'El profesor les pide que se callen.', 'conversan en pleno examen: recordarles dónde están es pedirles silencio.', [
        ['ext', 'El profesor les anuncia que habrá otro examen.', 'la frase habla del examen de ahora: no anuncia otro.'],
      ]), 'ext'],
    [Q(S('En la chacra', 'Tranquera de una chacra de Taraco', ['Un letrero colgado en la tranquera, a la entrada del camino.'], 'Perro bravo.'),
      null, 'El letrero advierte que no entren sin cuidado.', 'colgado en la entrada, el letrero advierte a quien quiera pasar.', [
        ['lit', 'El letrero solo describe cómo es el perro.', 'en la entrada, el letrero no describe: advierte.'],
      ]), 'c'],
  ];
  const L2_4 = [
    Q(S('La música', 'Edificio de la avenida Floral', ['Son las 11 de la noche.', 'La vecina toca la puerta de un joven que tiene la música alta y le dice:'], '¿Sabes qué hora es?'),
      null, 'Le pide que baje la música',
      'a las 11 de la noche y con la música alta, la pregunta pide bajarla.', [
        ['lit', 'Le pregunta qué hora es en ese momento', 'ella sabe la hora: la pregunta le recuerda que es tarde para tanta música.'],
        ['ext', 'Le cuenta que no puede dormir', 'la frase no dice nada de su sueño.'],
      ]),
    Q(S('El bus espera', 'Plaza de Armas de Puno', ['El bus del paseo espera.', 'La profesora ve a sus alumnos todavía comprando recuerdos y les dice:'], 'El bus sale en cinco minutos.'),
      null, 'Los apura a subir',
      'los alumnos siguen comprando: decirles cuándo sale el bus es apurarlos.', [
        ['lit', 'Les informa el horario del bus', 'siguen comprando: más que informar, los apura.'],
        ['cambio', 'Los alumnos apuran a la profesora', 'la frase la dice la profesora a sus alumnos.'],
      ]),
    Q(S('La bicicleta', 'Casa de los Mamani', ['Pedro le pide prestada su bicicleta a su hermana.', 'La vez pasada se la devolvió sin frenos. Ella le responde:'], 'La última vez me la devolviste sin frenos.'),
      null, 'Le niega el préstamo, con una razón',
      'Pedro le pide la bicicleta: recordarle los frenos es decirle que no.', [
        ['lit', 'Solo le cuenta lo que pasó con los frenos', 'Pedro ya lo sabe: ella se lo recuerda para negarle el préstamo.'],
        ['ext', 'Le pide plata para los frenos', 'la frase no pide plata.'],
      ]),
    Q(S('El cumpleaños', 'Casa de Lucía', ['Es el cumpleaños de Lucía.', 'Su amiga llega a la fiesta con un regalo y le dice:'], '¡Feliz cumpleaños, Lucía!'),
      null, 'La saluda por su cumpleaños',
      'aquí la frase hace lo que dice: es un saludo de cumpleaños.', [
        ['ext', 'Le pide que abra el regalo', 'la frase no dice nada del regalo.'],
        ['cambio', 'Lucía le agradece a su amiga', 'la frase la dice la amiga a Lucía.'],
      ]),
    Q(S('El paradero', 'Combi de la línea 5', ['Un pasajero ve que la combi se acerca a su esquina.', 'Grita al chofer:'], '¡Bajo en la esquina!'),
      null, 'Le pide al chofer que pare',
      'se acerca su esquina: decir que baja ahí es pedir que la combi pare.', [
        ['lit', 'Le informa al chofer adónde va', 'lo grita al llegar: no informa, pide que pare.'],
        ['ext', 'Se queja de que la combi va rápido', 'la frase no se queja de nada.'],
      ]),
  ];
  const L3_4 = [
    Q(S('La ventana', 'Cuarto de la abuela', ['Hace frío. La abuela está junto a la ventana abierta.', 'Su nieto entra al cuarto, y ella le dice:'], 'Qué frío entra por esa ventana, ¿no?'),
      null, 'Le pide que cierre la ventana',
      'con frío y la ventana abierta, la frase le pide al nieto que la cierre.', [
        ['lit', 'Le pregunta si entra frío', 'ella ya siente el frío: la pregunta le pide cerrar la ventana.'],
        ['ext', 'Le pide que le traiga una frazada', 'la frase habla de la ventana, no de una frazada.'],
        ['cambio', 'El nieto le pide cerrar la ventana', 'la frase la dice la abuela al nieto.'],
        ['mun', 'Le avisa que va a llover', 'la situación no habla de lluvia.'],
      ]),
    Q(S('El trabajo en grupo', 'Aula de 4.º C', ['Rita no fue a ninguna reunión del grupo.', 'La profesora pregunta quién ayudó, y Lucho dice:'], 'Rita nos ayudó muchísimo… desde su casa.'),
      null, 'Lucho reclama que Rita no ayudó',
      'Rita no fue a ninguna reunión: «nos ayudó muchísimo» dice lo contrario. Es un reclamo.', [
        ['lit', 'Lucho agradece la ayuda de Rita', 'Rita no fue a ninguna reunión: el elogio es un reclamo.'],
        ['ext', 'Lucho pide que Rita repita el trabajo', 'Lucho no pide nada: reclama.'],
        ['cambio', 'Rita reclama que Lucho no ayudó', 'la frase la dice Lucho, sobre Rita.'],
        ['mun', 'Lucho cuenta que Rita estuvo enferma', 'la situación no dice que Rita estuviera enferma.'],
      ]),
    Q(S('Las risas', 'Biblioteca del colegio', ['Dos chicos se ríen fuerte en la biblioteca.', 'La bibliotecaria se acerca y les dice:'], 'Chicos, aquí hay gente leyendo.'),
      null, 'Les pide silencio porque hay gente leyendo',
      'se ríen fuerte: recordarles que hay gente leyendo es pedirles silencio.', [
        ['lit', 'Les informa que hay lectores', 'ellos ven a los lectores: la frase les pide silencio.'],
        ['ext', 'Les pide que salgan de la biblioteca', 'no les pide salir: les pide que bajen la voz.'],
        ['cambio', 'Los chicos le piden silencio', 'la frase la dice la bibliotecaria a los chicos.'],
        ['mun', 'Les recomienda un libro', 'la frase no habla de ningún libro.'],
      ]),
    Q(S('El turista', 'Plaza de Armas de Arequipa', ['Un turista con un mapa se acerca a una señora y le dice:'], '¿Usted sabe dónde queda el monasterio de Santa Catalina?'),
      null, 'Le pide que le indique cómo llegar',
      'un turista con mapa no quiere un «sí»: quiere que le indiquen el camino.', [
        ['lit', 'Le pregunta si conoce el monasterio', 'un «sí» no lo ayuda: quiere saber cómo llegar.'],
        ['ext', 'La invita a visitar el monasterio', 'la frase no invita a nadie.'],
        ['cambio', 'La señora le pide el mapa al turista', 'la frase la dice el turista a la señora.'],
        ['mun', 'Le pregunta a qué hora abre el monasterio', 'la frase pregunta dónde queda, no a qué hora abre.'],
      ]),
    Q(S('La tarea', 'Cuarto de Milagros', ['Milagros lleva una hora con el celular y no avanza su tarea.', 'Su papá entra y le dice:'], 'Qué rápido avanza esa tarea, ¿no?'),
      null, 'Le reclama que no está haciendo la tarea',
      'la tarea no avanza: «qué rápido avanza» dice lo contrario. Es un reclamo.', [
        ['lit', 'La felicita por avanzar rápido', 'la tarea no avanza: el elogio es un reclamo.'],
        ['ext', 'Le pide que le preste el celular', 'la frase habla de la tarea, no del celular.'],
        ['cambio', 'Milagros le reclama a su papá', 'la frase la dice el papá a Milagros.'],
        ['mun', 'Le pregunta cuánto le falta', 'el papá ve que no avanza: no le pregunta, le reclama.'],
      ]),
  ];

  // «En el mundo» de la idea 4. Verificado (22 dic, búsqueda web: NASA History, Apollo 13 Flight Journal, día 3,
  // «Houston, we've had a problem»): el 13 de abril de 1970 (hora de Houston), tras la explosión de un tanque de
  // oxígeno, Jack Swigert dijo «Houston, we've had a problem»; Jim Lovell lo repitió. La tripulación volvió el 17.
  const MUNDO_4 = {
    hecho: '«Houston, hemos tenido un problema»',
    parrafos: [
      'El 13 de abril de 1970, camino a la Luna, estalló un tanque de oxígeno de la nave Apolo 13. El astronauta Jack Swigert llamó por radio al centro de control: «Houston, hemos tenido un problema».',
      'Dicha con calma y en pasado, la frase parece contar algo que ya terminó. Pero la nave seguía dañada, a más de 300 000 kilómetros de la Tierra: era un aviso de emergencia a quienes podían ayudar, y en Houston lo entendieron así: cuatro días después, los tres astronautas volvieron vivos.',
    ],
    pregunta: {
      texto: '¿Qué hacía la frase de Swigert en esa situación?',
      opciones: [
        { id: 'c', texto: 'Avisaba de una emergencia para pedir ayuda', correcta: true },
        { id: 'e1', texto: 'Contaba un problema que ya estaba resuelto', error: 'RV49', siFuera: 'Es cierto que «hemos tenido» está en pasado, pero el problema no estaba resuelto: la nave seguía dañada y lejos de la Tierra.' },
        { id: 'e2', texto: 'Se quejaba de cómo estaba hecha la nave espacial', error: 'RV7', siFuera: 'Es cierto que la nave falló, pero la frase no culpa a nadie: avisa del problema para pedir ayuda.' },
      ],
      porque: 'Con la nave dañada lejos de la Tierra, avisar el problema era pedir ayuda, y así lo entendió Houston.',
    },
    fuente: 'NASA History, Apollo 13 Flight Journal, día 3: «Houston, we\'ve had a problem» (13 de abril de 1970).',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'A', 'C', 'B', 'A'], ['B', 'D', 'C', 'E', 'A'], 30, RES_4, AHORA_4);
  const accion = {
    id: 'misma-frase',
    titulo: 'La misma frase, otra acción',
    pregunta: '¿Por qué una misma frase puede pedir, avisar o solo informar?',
    temas: ['Contexto y situación'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'Una frase en el cuaderno', texto: 'En el cuaderno de Comunicación hay una frase de todos los días: «Ya son las diez de la noche». Arriba de la frase está la situación en que alguien la dice.',
          pieza: 'rv-soporte', dibujo: JUEGO_4.dibujo({ k: 'mama' }) },
        { titulo: 'Decir es hacer', texto: 'Al hablar no solo damos datos: también pedimos, avisamos, reclamamos u ofrecemos. Lo que hacemos al decir algo se llama acto de habla.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la situación con el control. La frase no cambia nunca. Lee la situación y mira abajo qué hace la frase en cada caso.' },
      ],
    },
    actividad: 'Cambiar la situación de una frase fija y ver qué hace la frase en cada una.',
    aprendizaje: 'Lo que hace una frase se lee con su situación: las mismas palabras pueden pedir, avisar o informar.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'Lee la situación y la frase del cliente. ¿Qué hace el cliente con esa pregunta?', 'Elige antes de ver: después lo comprobamos.',
      { marcas: { c1: 'i', c3: 'f' }, fondo: true }, 'Coincide: con las papas sin sal, la pregunta es un pedido; el cliente quiere el salero.'),
    mira: {
      haz: ['Mira la situación', 'Decide qué hace la frase'],
      datos: figDoc(SAL),
      voz: 'La situación dice qué hace la pregunta.',
      pasos: [
        { estado: marcar(['s3'], 'o', { nuevo: ['s3'] }), texto: 'Al pie de la letra, «¿Tiene sal?» pregunta si hay sal, y se respondería con un «sí» o un «no».',
          ecuacion: [prop('¿Tiene sal?'), ' = ¿sí o no?'] },
        { estado: marcar(['s1', 's2'], 'i', { marcas: { s3: 'o', s1: 'i', s2: 'i' }, nuevo: ['s1', 's2'] }), texto: 'Pero la situación dice más: sus papas están sin sal y llama al mozo. Un «sí» no le sirve de nada.',
          ecuacion: [cubre('papas sin sal'), ' + ', cubre('llama al mozo')] },
        { estado: marcar(['s3'], 'f', { marcas: { s1: 'i', s2: 'i', s3: 'f' }, nuevo: ['s3'] }), texto: 'Con esa situación, la pregunta es un pedido: el cliente quiere que el mozo le traiga sal. Es un pedido indirecto.',
          ecuacion: [prop('frase'), ' + ', cubre('situación'), ' → ', justo('pedido')] },
      ],
    },
    regla: {
      texto: 'Al hablar también hacemos algo: pedimos, avisamos, reclamamos, ofrecemos o informamos. Ese hacer es el acto de habla, y no está solo en las palabras: se lee con la situación, es decir, quién habla, a quién y ante qué. Una pregunta o un dato pueden ser un pedido, y un elogio puede ser un reclamo.',
      ecuacion: [prop('frase'), ' + ', cubre('situación'), ' → ', justo('acción')],
      voz: 'Pregunta qué quiere quien habla.',
      condicion: 'tienes la situación en que se dice la frase; sin ella, solo se leen sus palabras.',
      dibujo: fig(figDoc(SAL), marcar([], 'f', { marcas: { s1: 'i', s2: 'i', s3: 'f' } })),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Laboratorio: las tres mesas de antes, con su código de antes (etapa 18: el laboratorio no se toca) ----------
  // Sus juegos eran los de las ideas 1 y 2 de la versión 0.2.0 (rv-texto, con la tarjeta de contexto); se guardan aquí,
  // en su propio ámbito, para que las mesas sigan idénticas aunque las ideas se hayan rehecho con rv-soporte.
  function laboratorioViejo() {
    // Gesto directo (docs/teoria.md §4b): el alumno arrastra el marcador por las palabras del mensaje y lo suelta en la
    // que quiere resolver (rv-texto.ancla pone la manija; rv-texto.cercana elige la palabra más cercana al dedo).
    const RV = () => Kit.piezas['rv-texto'];
    const marcador = (datosDe, ids, ctrl, etiqueta) => ({
      id: 'palabra', etiqueta, color: 'c-o',
      donde: val => RV().ancla(datosDe(val), val[ctrl]),
      mover: (pt, val) => ({ [ctrl]: RV().cercana(datosDe(val), pt, ids) }),
    });
    const corto = (fn, t) => {
      // El trozo de color no se parte: con 14 letras o menos cabe en la miniatura de un caso guardado del laboratorio.
      if (t.length <= 14) return fn(t);
      const k = [t.indexOf(': '), t.indexOf(', ')].filter(i => i > 0).sort((a, b) => a - b)[0];
      if (k && k <= 14) return [fn(t.slice(0, k)), t.slice(k)];
      const ps = t.split(' '); let n = 1;
      while (n < ps.length && ps.slice(0, n + 1).join(' ').length <= 14) n++;
      return [fn(ps.slice(0, n).join(' ')), ' ' + ps.slice(n).join(' ')];
    };
    const ctx = t => ({ v: 'c-i', t }), deic = t => ({ v: 'c-o', t }), res = t => ({ v: 'c-d', t }), inv = t => ({ v: 'c-h', t });
    const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
    const DIAS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    // El día siguiente a (d, m), calculado (año no bisiesto).
    const siguiente = (d, m) => (d < DIAS[m] ? [d + 1, m] : [1, (m + 1) % 12]);
    const fecha = (d, m) => `${d} de ${MESES[m]}`;
    // Los sellos van en la sección de abajo (c): arriba a la derecha los taparía el botón de la lupa.
    const figura = (msg, contexto, tituloC = 'Contexto') => ({ secciones: [
      { id: 'm', titulo: 'Mensaje', modo: 'tarjeta', fragmentos: msg.map(([id, t]) => ({ id, t })) },
      { id: 'c', titulo: tituloC, modo: 'lista', fragmentos: contexto.map(([id, t]) => ({ id, t })) },
    ] });
  
    const MSG = [['n', 'Nosotros'], ['a', 'entregamos el trabajo'], ['m', 'mañana'], ['b', 'en'], ['q', 'esta oficina.']];
    const CTX = {
      a: { quien: 'El grupo 3 de 5.° B', d: 14, mes: 4, donde: 'La dirección del colegio' },
      b: { quien: 'La brigada de limpieza', d: 30, mes: 5, donde: 'El municipio' },
      c: { quien: 'no se sabe', d: null, mes: null, donde: 'no se sabe' },
    };
    const filas = k => { const c = CTX[k]; return [['q1', `Escribe: ${c.quien}`], ['q2', c.d ? `Fecha del mensaje: ${fecha(c.d, c.mes)}` : 'Fecha: no se sabe'], ['q3', `Lugar: ${c.donde}`]]; };
    const manana = k => { const c = CTX[k]; if (!c.d) return null; const [d, m] = siguiente(c.d, c.mes); return fecha(d, m); };
    const estDeic = k => ({ marcas: { n: 'o', m: 'o', q: 'o', q1: CTX[k].d ? 'i' : 'h', q2: CTX[k].d ? 'i' : 'h', q3: CTX[k].d ? 'i' : 'h' }, sellos: { c: CTX[k].d ? { t: `mañana = ${manana(k)}`, c: 'd' } : { t: 'Sin contexto', c: 'h' } } });
    // La palabra que el alumno señala (n, m o q) y el dato del contexto que la resuelve (q1, q2 o q3).
    // `de` da el referente completo (lectura); `breve`, el que cabe en el sello de la tarjeta.
    const BREVE = { a: { n: 'el grupo 3', q: 'la dirección' }, b: { n: 'la brigada', q: 'el municipio' } };
    const PALABRA = { n: { t: 'nosotros', fila: 'q1', de: k => CTX[k].quien, breve: k => BREVE[k].n }, m: { t: 'mañana', fila: 'q2', de: k => manana(k), breve: k => manana(k) }, q: { t: 'esta oficina', fila: 'q3', de: k => CTX[k].donde, breve: k => BREVE[k].q } };
    const resuelta = (k, w) => (CTX[k].d ? PALABRA[w].de(k) : null);
    function estPalabra(k, w) {
      const P = PALABRA[w], r = resuelta(k, w);
      return { marcas: { [w]: 'o', [P.fila]: r ? 'i' : 'h' }, sellos: { c: { t: r ? `${P.t} = ${P.breve(k)}` : 'Sin contexto', c: r ? 'd' : 'h' } }, nuevo: ['c'] };
    }
    const juegaDeic = {
        consigna: 'El mensaje no cambia. Cambia el contexto de abajo y mira qué significan «nosotros», «mañana» y «esta oficina».',
        voz: 'Estas palabras se llenan con la situación.',
        controles: [
          { id: 'k', etiqueta: 'Contexto', opciones: [{ valor: 'a', texto: 'A' }, { valor: 'b', texto: 'B' }, { valor: 'c', texto: 'sin datos' }] },
          { id: 'w', etiqueta: 'Palabra', opciones: [{ valor: 'n', texto: 'nosotros' }, { valor: 'm', texto: 'mañana' }, { valor: 'q', texto: 'esta oficina' }], inicio: 'm' },
        ],
        dibujo: val => ({ datos: figura(MSG, filas(val.k)), estado: estPalabra(val.k, val.w) }),
        lectura: val => { const r = resuelta(val.k, val.w); return r ? [deic(PALABRA[val.w].t), ' = ', corto(res, r)] : [inv('Sin contexto'), ': no se sabe']; },
        minimo: 3,
        // Arrastra el marcador por el mensaje: cada palabra señala el dato del contexto que la resuelve.
        arrastres: [marcador(val => figura(MSG, filas(val.k)), ['n', 'm', 'q'], 'w', 'palabra del mensaje')],
    };
    const VERS = {
      directora: { frs: [['s', 'Estimada directora:'], ['p', 'le pido, por favor,'], ['x', 'cambiar la fecha de nuestra exposición.'], ['f', 'Atentamente, Lucía.']], marcas: { s: 'i', p: 'i', f: 'i' }, rel: 'Formal: trato de usted' },
      amiga: { frs: [['s', '¡Hola, Caro!'], ['p', '¿Me ayudas a pedir que'], ['x', 'cambien la fecha de nuestra exposición?'], ['f', 'Lu.']], marcas: { s: 'i', p: 'i', f: 'i' }, rel: 'Informal: trato de tú, cercano' },
      grupo: { frs: [['s', 'Chicos del grupo:'], ['p', 'propongo que pidamos'], ['x', 'cambiar la fecha de nuestra exposición.'], ['f', 'Lucía']], marcas: { s: 'i', p: 'i' }, rel: 'Entre iguales: «pidamos», nosotros' },
    };
    // Lo que dice cada parte del mensaje que el alumno señala (s saludo, p pedido, x contenido, f despedida).
    const PARTE = {
      directora: { s: ['Saludo', ': distancia formal'], p: ['«Le pido»', ': trato de usted'], f: ['Despedida', ' formal'] },
      amiga: { s: ['Saludo', ' cercano, con su nombre'], p: ['«¿Me ayudas?»', ': trato de tú'], f: ['Firma', ' con apodo'] },
      grupo: { s: ['Saludo', ' a varios'], p: ['«Pidamos»', ': nosotros'], f: ['Firma', ' solo con el nombre'] },
    };
    const figDest = k => ({ secciones: [{ id: 'm', titulo: 'Mensaje', modo: 'tarjeta', fragmentos: VERS[k].frs.map(([id, t]) => ({ id, t })) }, { id: 'c', titulo: 'Trato', modo: 'tarjeta', fragmentos: [] }] });
    const juegaDest = {
        consigna: 'Lucía escribe por el mismo asunto a tres personas distintas. Cambia el destinatario y mira qué marcas cambian en el mensaje.',
        voz: 'El asunto es igual; cambia cómo se dirige.',
        controles: [
          { id: 'k', etiqueta: 'Destinatario', opciones: [{ valor: 'directora', texto: 'directora' }, { valor: 'amiga', texto: 'amiga' }, { valor: 'grupo', texto: 'su grupo' }] },
          { id: 'p', etiqueta: 'Parte', opciones: [{ valor: 's', texto: 'saludo' }, { valor: 'p', texto: 'pedido' }, { valor: 'x', texto: 'asunto' }, { valor: 'f', texto: 'firma' }] },
        ],
        dibujo: val => ({ datos: figDest(val.k), estado: { marcas: { [val.p]: val.p === 'x' ? 'd' : 'i' }, sellos: { c: { t: val.k === 'directora' ? 'Formal' : val.k === 'amiga' ? 'Cercano' : 'Entre iguales', c: 'o' } } } }),
        lectura: val => (val.p === 'x' ? [res('El asunto'), ': igual en las tres'] : [ctx(PARTE[val.k][val.p][0]), PARTE[val.k][val.p][1]]),
        minimo: 3,
        // Pasa el marcador por el mensaje: cada parte dice algo del trato, menos el pedido, que no cambia.
        arrastres: [marcador(val => figDest(val.k), ['s', 'p', 'x', 'f'], 'p', 'parte del mensaje')],
    };
    // ---------- Laboratorio: el calendario del mensaje ----------
    // Más rica que la idea 1: cuatro palabras de tiempo (ayer, hoy, mañana, pasado mañana) y la fecha del mensaje libre,
    // con los fines de mes y de año que la idea no deja probar. Cada fecha la calcula el código (año no bisiesto).
    const antes = (d, m) => (d > 1 ? [d - 1, m] : [DIAS[(m + 11) % 12], (m + 11) % 12]);
    const MESES_LAB = [1, 3, 6, 11];   // febrero, abril, julio y diciembre: fines de mes de 28, 30 y 31 días y fin de año
    const TIEMPO = { ay: { t: 'Ayer', mover: (d, m) => antes(d, m) }, hoy: { t: 'hoy', mover: (d, m) => [d, m] }, man: { t: 'mañana', mover: (d, m) => siguiente(d, m) }, pas: { t: 'pasado mañana', mover: (d, m) => siguiente(...siguiente(d, m)) } };
    const MSG_LAB = [['ay', 'Ayer'], ['a1', 'llegó el pedido;'], ['hoy', 'hoy'], ['a2', 'lo revisamos y'], ['man', 'mañana'], ['a3', 'lo entregamos. Cerramos'], ['pas', 'pasado mañana.']];
    const diaReal = (d, m) => Math.min(d, DIAS[m]);
    const figLab = (d, m) => figura(MSG_LAB, [['q2', `Fecha del mensaje: ${fecha(diaReal(d, m), m)}`]]);
    const mesaCalendario = {
      id: 'calendario', titulo: 'El calendario del mensaje', pieza: 'rv-texto',
      consigna: 'Elige la fecha del mensaje y arrastra el círculo naranja a una palabra de tiempo. Prueba fines de mes y de año.',
      voz: 'Se cuenta desde el día en que se escribió.',
      controles: [
        { id: 'd', etiqueta: 'Día', color: 'c-i', min: 1, max: 31, paso: 1, inicio: 28, decimales: 0 },
        { id: 'mes', etiqueta: 'Mes', opciones: MESES_LAB.map(m => ({ valor: m, texto: MESES[m] })) },
        { id: 'w', etiqueta: 'Palabra', opciones: Object.entries(TIEMPO).map(([valor, x]) => ({ valor, texto: x.t.toLowerCase() })), inicio: 'man' },
      ],
      dibujo: val => {
        const r = TIEMPO[val.w].mover(diaReal(val.d, val.mes), val.mes);
        return { datos: figLab(val.d, val.mes), estado: { marcas: { [val.w]: 'o', q2: 'i' }, sellos: { c: { t: `${TIEMPO[val.w].t.toLowerCase()} = ${fecha(...r)}`, c: 'd' } } } };
      },
      lectura: val => {
        const d = diaReal(val.d, val.mes), r = TIEMPO[val.w].mover(d, val.mes);
        return [ctx(fecha(d, val.mes)), ' → ', deic(TIEMPO[val.w].t.toLowerCase()), ' = ', res(fecha(...r))];
      },
      arrastres: [marcador(val => figLab(val.d, val.mes), Object.keys(TIEMPO), 'w', 'palabra de tiempo')],
      // Invitaciones: cada logrado resuelve la fecha con TIEMPO[w].mover, la misma función que pone el sello.
      invitaciones: [
        { texto: 'Haz que la palabra de tiempo caiga en el año siguiente.',
          logrado: val => { const r = fechaLab(val); return val.mes === 11 && r[1] === 0; },
          bien: 'Diciembre se acaba y la fecha salta a enero. El mensaje fija el punto de partida.' },
        { texto: 'Consigue que «ayer» caiga en el mes anterior al del mensaje.',
          logrado: val => val.w === 'ay' && fechaLab(val)[1] !== val.mes,
          bien: 'El día uno mira hacia atrás y cambia de mes. ¿Cuántos días tenía ese mes?' },
        { texto: 'Busca el día más tardío de abril con «pasado mañana» todavía en abril.',
          logrado: val => val.w === 'pas' && val.mes === 3 && fechaLab(val)[1] === 3
            && TIEMPO.pas.mover(...siguiente(diaReal(val.d, 3), 3))[1] !== 3,
          bien: 'Abril tiene 30 días: desde el 28, dos días más todavía son abril.' },
        { texto: 'Guarda dos mensajes con palabras distintas que señalen el mismo día.',
          logrado: (val, guardados) => guardados.some(g => g.w !== val.w && fecha(...fechaLab(g)) === fecha(...fechaLab(val))),
          bien: 'Dos palabras distintas, un mismo día: lo decide la fecha de cada mensaje.' },
      ],
    };
    // La fecha que resuelve la palabra elegida, desde la fecha del mensaje (la misma cuenta que el sello).
    function fechaLab(val) { return TIEMPO[val.w].mover(diaReal(val.d, val.mes), val.mes); }
    return [
        mesaCalendario,
        // Invitaciones de las mesas que reusan un juego: resuelven con resuelta() y PARTE, lo mismo que dibuja la lectura.
        Object.assign({ id: 'deicticos', titulo: 'Aquí, mañana y nosotros', pieza: 'rv-texto', invitaciones: [
          { texto: 'Deja una palabra del mensaje sin poder resolverse.',
            logrado: val => resuelta(val.k, val.w) === null,
            bien: 'Sin quién, cuándo ni dónde, no podemos saberlo con este texto.' },
          { texto: 'Haz que «mañana» caiga en otro mes.',
            logrado: val => val.w === 'm' && !!CTX[val.k].d && siguiente(CTX[val.k].d, CTX[val.k].mes)[1] !== CTX[val.k].mes,
            bien: 'El 30 de junio, «mañana» ya es julio. La fecha del mensaje lo decide.' },
          { texto: 'Guarda dos casos donde la misma palabra signifique cosas distintas.',
            logrado: (val, guardados) => { const r = resuelta(val.k, val.w); return !!r && guardados.some(g => g.w === val.w && g.k !== val.k && resuelta(g.k, g.w) && resuelta(g.k, g.w) !== r); },
            bien: 'La palabra no cambió; cambió la situación. De ahí sale lo que señala.' },
        ] }, juegaDeic),
        Object.assign({ id: 'emisor-destinatario', titulo: 'Quién habla y a quién', pieza: 'rv-texto', invitaciones: [
          { texto: 'Señala la parte del mensaje que no cambia con el destinatario.',
            logrado: val => !PARTE[val.k][val.p],
            bien: 'El asunto es el mismo en las tres. Lo que cambia es el trato.' },
          { texto: 'Encuentra la versión y la parte que tratan de tú.',
            logrado: val => !!PARTE[val.k][val.p] && PARTE[val.k][val.p].join('').includes('trato de tú'),
            bien: '«¿Me ayudas?» habla a alguien cercano. ¿Qué marca lo muestra en la firma?' },
          { texto: 'Busca el saludo que se dirige a varias personas.',
            logrado: val => val.p === 's' && PARTE[val.k].s.join('').includes('a varios'),
            bien: '«Chicos del grupo» habla a muchos, y «pidamos» incluye a quien escribe.' },
          { texto: 'Guarda la misma parte con dos destinatarios distintos.',
            logrado: (val, guardados) => !!PARTE[val.k][val.p] && guardados.some(g => g.p === val.p && g.k !== val.k),
            bien: 'Misma parte, otra relación. Compara cuál marca más distancia.' },
        ] }, juegaDest),
    ];
  }

  // ---------- Glosario, historia y cierre ----------
  const G_1 = [
    { termino: 'emisor', def: 'Quien produce un mensaje: la persona o la institución que lo escribe o lo dice.',
      simple: 'De quien son las palabras del mensaje.',
      ejemplos: ['En una carta, el emisor suele firmar al final.', 'Si un hijo teclea lo que le dicta su papá, el emisor es el papá.', 'Quien reenvía un mensaje no se vuelve su emisor.'],
      formas: ['emisor', 'emisora', 'emisores'], ver: ['destinatario', 'firma'] },
    { termino: 'destinatario', def: 'La persona o el grupo al que se dirige un mensaje; no es cualquiera que lo lea o lo nombre.',
      simple: 'A quien se dirige el mensaje.',
      ejemplos: ['En «Querida abuela: te extraño», la destinataria es la abuela.', 'Un aviso que empieza «Señores vecinos:» tiene a los vecinos como destinatarios.', 'Un mensaje puede tener un destinatario o un grupo entero.'],
      formas: ['destinatario', 'destinatarios', 'destinataria', 'destinatarias'], ver: ['emisor'] },
    { termino: 'firma', def: 'El nombre de quien produce el mensaje, puesto al final del mensaje para decir que es suyo.',
      simple: 'El nombre al pie de un mensaje.',
      ejemplos: ['La firma de una carta va después de la despedida.', 'Un aviso del colegio puede firmarlo «La Dirección».', 'En un chat, el nombre de arriba hace de firma.'],
      formas: ['firma', 'firmas', 'firmar', 'firmado', 'firmada', 'firmó', 'firman', 'firmaron'], ver: ['emisor'] },
    { termino: 'reenviar', def: 'Mandar a otra persona un mensaje que uno recibió, sin haberlo escrito.',
      simple: 'Pasar a otro un mensaje que te llegó.',
      ejemplos: ['El delegado reenvió al grupo el aviso de la tutora.', 'Un mensaje reenviado conserva a su autor.', 'Reenviar una foto no te hace su fotógrafo.'],
      formas: ['reenviar', 'reenvía', 'reenvió', 'reenvío', 'reenvíe', 'reenviado', 'reenviada', 'reenvían', 'reenviaron'], ver: ['emisor'] },
  ];
  const G_2 = [
    { termino: 'deíctico', def: 'Palabra como hoy, mañana, aquí o nosotros, que no señala nada fijo: se llena con quién habla, cuándo y dónde.',
      simple: 'Palabra como «hoy» o «aquí», que cambia con quien habla.',
      ejemplos: ['«Aquí», en una carta escrita en Tacna, es Tacna.', '«Nosotros» son unos en un aviso y otros en otro.', '«Este año» no es el mismo año en todos los textos.'],
      formas: ['deíctico', 'deícticos', 'deíctica', 'deícticas'], ver: ['indeterminado'] },
    { termino: 'indeterminado', def: 'Que no se puede fijar con los datos que hay: falta información para saber a qué se refiere.',
      simple: 'Que no se puede saber con lo que hay.',
      ejemplos: ['Sin firma, el «nosotros» de un papel queda indeterminado.', 'Un aviso sin lugar deja indeterminado su «aquí».', 'Si falta un dato, la respuesta honesta es que queda indeterminado.'],
      formas: ['indeterminado', 'indeterminada', 'indeterminados', 'indeterminadas'], ver: ['deíctico'] },
  ];
  const G_3 = [
    { termino: 'trato', def: 'La forma de dirigirse a alguien: de usted, con distancia, o de tú, con confianza.',
      simple: 'Si le hablas a alguien de usted o de tú.',
      ejemplos: ['«¿Me ayudas?» es trato de tú.', '«¿Me ayuda usted?» es trato de usted.', 'En un mismo mensaje, el trato no debería cambiar de golpe.'],
      formas: ['trato', 'tratos'], ver: ['registro'] },
    { termino: 'registro', def: 'El grado de formalidad de un mensaje, según a quién se escribe: formal, con distancia, o informal, con confianza.',
      simple: 'Qué tan formal o informal es un mensaje.',
      ejemplos: ['«Atentamente» es una despedida de registro formal.', '«Causa» y «pata» son palabras de registro informal.', 'Un chat entre amigos suele ir en registro informal.'],
      formas: ['registro', 'registros'], ver: ['trato', 'formal'] },
    { termino: 'formal', def: 'Que guarda distancia y cuida las formas: saludo cuidado, trato de usted y despedida como «atentamente».',
      simple: 'Escrito con cuidado y distancia.',
      ejemplos: ['Una solicitud a la municipalidad se escribe en tono formal.', '«Estimado señor» es un saludo formal.', 'Lo contrario de formal es informal, con confianza.'],
      formas: ['formal', 'formales', 'informal', 'informales'], ver: ['registro'] },
  ];
  const G_4 = [
    { termino: 'acto de habla', def: 'Lo que se hace al decir algo: pedir, avisar, reclamar, ofrecer, prometer o informar.',
      simple: 'Lo que haces cuando dices algo.',
      ejemplos: ['«Te lo prometo» es un acto de habla: al decirlo, prometes.', 'Saludar es un acto de habla.', 'Un mismo enunciado puede cumplir actos de habla distintos.'],
      formas: ['acto de habla', 'actos de habla'], ver: ['pedido indirecto'] },
    { termino: 'pedido indirecto', def: 'Un pedido que no se dice con «por favor, haz esto», sino como pregunta, como dato o como comentario.',
      simple: 'Pedir algo sin decirlo directamente.',
      ejemplos: ['«Hace calor aquí» puede pedir que abran la ventana.', '«¿Tienes hora?» suele pedir que digas la hora.', 'Un pedido indirecto se entiende por la situación.'],
      formas: ['pedido indirecto', 'pedidos indirectos'], ver: ['acto de habla'] },
  ];

  const HISTORIA = {
    texto: 'En 1955, el filósofo británico John L. Austin dio en la Universidad de Harvard unas charlas con una idea sencilla: al hablar no solo decimos cosas, también las hacemos. Quien dice «te lo prometo», promete. Sus charlas salieron como libro en 1962, después de su muerte.',
    pregunta: '¿Decir algo puede ser hacer algo?',
    fuente: { titulo: 'J. L. Austin, How to Do Things with Words (Harvard University Press, 1962): conferencias William James de 1955', url: 'https://www.hup.harvard.edu/books/9780674411524' },
  };

  return {
    unidad: 'razonamiento-verbal.texto-y-contexto',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    // rv-soporte: los mensajes de las ideas; rv-texto: las tres mesas del laboratorio, que no cambian en la etapa 18.
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/nucleo/kit/piezas/rv-texto.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/texto-y-contexto.js'],
    // La unidad no usa letras de fórmula: los papeles, las fechas y las acciones se nombran con palabras.
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4],
    laboratorio: laboratorioViejo(),
    // A qué idea pertenece cada mesa (las tres conservan su id). «emisor-destinatario» comparaba el trato con tres
    // destinatarios: practica la idea 1 y la idea 3, que heredó el trato.
    laboratorioIdeas: {
      calendario: ['deicticos'],
      deicticos: ['deicticos'],
      'emisor-destinatario': ['emisor-destinatario', 'registro'],
    },
    ideas: [emisorDest, deicticos, registro, accion],
  };
});
