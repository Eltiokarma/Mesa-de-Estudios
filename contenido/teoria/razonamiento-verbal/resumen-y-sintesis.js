/*
 * Teoría de «Resumen y síntesis» (razonamiento-verbal.resumen-y-sintesis). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Se rehace por el contrato «se entiende sin profesor» (etapa 13, docs/plan-calidad.md §7), con la propuesta de
 * docs/etapa13/propuesta-razonamiento-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. suprimir     «Quitar sin perder lo esencial»       nueva
 *   2. alcance      «Resumir sin cambiar el alcance»      rehecha (conserva su id)
 *   3. parafrasis   «Decir lo mismo con otras palabras»   rehecha (conserva su id)
 *   4. relaciones   «Unir las ideas con su relación»      nueva
 *   5. sintesis     «Sintetizar sin borrar voces»         rehecha (conserva su id)
 * Pide «Tema e idea principal». No usa «idea principal», «tema central» (Tema e idea principal), «inferencia»,
 * «premisa», «conclusión» (Inferencias), «tesis», «argumento» (Textos argumentativos), «concesión», «causa» ni
 * «consecuencia» como términos (Conectores): dice «lo esencial», «lo que el texto dice», «aunque», «porque», «por eso».
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen ni un manual. San Marcos pregunta «el resumen más adecuado» y «la
 * síntesis»; los niveles 3 siguen esa forma. Las fuentes de una síntesis se nombran por quien escribe, no «texto A /
 * texto B», porque las alternativas ya usan letras (decisión 2 de la propuesta).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: elegir el resumen, la paráfrasis o la síntesis fiel a un texto, y decir qué cambia cada una de las otras.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: tacha lo que sobra, arma un resumen con su alcance y su relación, toca la parte que cambia.
 *   Orden de atención: 1.º el texto en su soporte · 2.º la tarjeta del resumen o la oración tocada · 3.º la lectura
 *   (qué conserva o qué cambia) · acción: tachar otra oración, cambiar una palabra, elegir otra versión.
 *   Estados: lo que se conserva o la evidencia (turquesa) · lo que se pierde, sobra o cambia (naranja) · la versión
 *   fiel (violeta) · lo tachado (raya de tinta).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia y lo que se conserva, i (turquesa);
 * lo que engaña, sobra o cambia, o (naranja); la versión fiel o la respuesta, f (violeta); lo descartado, raya de tinta.
 * Las marcas van como fondo de la oración entera (estado.fondo de rv-soporte), sin subrayado. Sin verde ni carmín. Lo
 * comprueba resumen-y-sintesis.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV1,
 * RV2, RV3, RV5, RV10, RV11, RV43, RV44, RV58, RV59, RV60, RV61 y, como hipótesis de esta unidad (sección «Resumen y
 * síntesis (códigos RVR, etapa 13)»), RVR1 a RVR3.
 * Regla 1 en verbal: cada pregunta trae su versión fiel y sus trampas, y cada trampa es de una familia de error (FAM)
 * con su código. El código comprueba lo que se puede comprobar sin leer: que una trampa que generaliza, niega o da por
 * seguro tiene una palabra absoluta que el texto no tiene; que la versión fiel no trae ninguna que el texto no tenga;
 * que la que borra una condición no trae su palabra y la fiel sí; que la lista nombra tres cosas o más; que dos trampas
 * de una pregunta no comparten familia; y los topes. La clave de cada texto se revisó aparte, en la prueba de la unidad,
 * con un juez escrito leyendo los textos (no usa estas funciones).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Tipología textual) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita: la descartada en naranja y la correcta en violeta. El U+2060 (invisible)
  // evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`resumen-y-sintesis: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => Kit.palabras(s);
  const fig = (datos, estado) => ({ pieza: 'rv-soporte', datos, estado: estado || {} });
  const marcar = (ids, c, extra) => Object.assign({ marcas: Object.fromEntries(ids.map(i => [i, c])), fondo: true }, extra || {});

  // ---------- Los textos: uno o dos papeles en su soporte ----------
  // T(nombre, [soporte, lugar, de, para], oraciones): un papel. T2(nombre, [soporte, lugar], [de, oraciones],
  // [de, oraciones]): dos papeles (dos fuentes de una síntesis), cada uno con quien lo escribe.
  function T(nombre, meta, oraciones) {
    const [soporte, lugar, de, para] = meta;
    return { nombre, soporte, lugar, hojas: [{ titulo: nombre, de, para, o: oraciones }] };
  }
  function T2(nombre, meta, a, b) {
    const [soporte, lugar] = meta;
    return { nombre, soporte, lugar, dos: true, hojas: [{ de: a[0], titulo: may(a[0]), o: a[1] }, { de: b[0], titulo: may(b[0]), o: b[1], chica: true }] };
  }
  const todoTx = tx => tx.hojas.map(h => h.o.join(' ')).join(' ');
  // Los ids de las oraciones: el primer papel `${pre}1…`; el segundo, `${pre}b1…`.
  const idsDe = (tx, pre) => tx.hojas.map((h, j) => h.o.map((t, k) => `${pre}${j ? 'b' : ''}${k + 1}`));
  // Un chat no lleva título ni «Para»: el nombre del chat ya dice con quién se habla (lector en frío de Tipología).
  function figTx(tx, pre = 's', frase) {
    const chat = tx.soporte === 'mensaje', ids = idsDe(tx, pre);
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `k${j}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.titulo && !chat && !tx.dos ? { titulo: h.titulo } : {}, h.de ? { de: h.de } : {}, h.para && !chat ? { para: h.para } : {}, h.chica ? { chica: true } : {}));
    return Object.assign({ soporte: tx.soporte, lugar: tx.lugar, hojas }, frase ? { frase } : {});
  }
  // La hoja del simulacro: el texto (su lugar y su firma arriba) y las alternativas al pie.
  function simTx(numero, tx, alts, pregunta) {
    const ids = idsDe(tx, 'h');
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `h${j}`, titulo: tx.dos ? h.titulo : `${tx.lugar} · ${tx.nombre}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      !tx.dos && h.de ? { de: h.de } : {}, !tx.dos && h.para ? { para: h.para } : {}));
    return { soporte: 'simulacro', numero, hojas, pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }

  // ---------- Las trampas: catorce familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí; vale para toda pregunta de la familia).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    det: { cod: 'RV1', abre: 'Es cierto que eso está en el texto', trampa: 'copia algo que sí está en el texto, y por eso parece fiel; pero no es lo esencial.' },
    una: { cod: 'RV3', abre: 'Es cierto que esa parte está en el texto', trampa: 'copia una parte del texto, y por eso parece fiel; pero deja fuera lo demás.' },
    bor: { cod: 'RVR1', abre: 'Es cierto que eso dice el texto', trampa: 'dice casi todo, y parece completo; pero borra la condición que cambia el mensaje.' },
    gen: { cod: 'RV11', abre: 'Bien que buscaste una frase que lo abarque', trampa: 'se parece mucho al texto; pero habla de todos, o de siempre, y el texto no.' },
    amp: { cod: 'RV2', abre: 'Bien que buscaste una frase general', trampa: 'no dice nada falso; pero es tan general que no dice nada del texto.' },
    cer: { cod: 'RVR2', abre: 'Es cierto que el texto habla de eso', trampa: 'repite lo que dice el texto; pero da por seguro lo que el texto deja en duda o sujeta a una condición.' },
    neg: { cod: 'RV10', abre: 'Es cierto que el texto pone un límite', trampa: 'suena cercana al texto; pero niega del todo algo que el texto no niega.' },
    agr: { cod: 'RV58', abre: 'Es cierto que suena posible', trampa: 'suena lógica; pero agrega algo que el texto no dice.' },
    inv: { cod: 'RVR3', abre: 'Es cierto que nombra lo mismo que el texto', trampa: 'usa casi las mismas palabras; pero da vuelta quién hace qué, o qué pasa antes.' },
    rel: { cod: 'RV44', abre: 'Es cierto que las dos ideas están en el texto', trampa: 'junta las dos ideas del texto; pero las une con otra relación.' },
    lis: { cod: 'RV43', abre: 'Es cierto que todo eso está en el texto', trampa: 'nombra todo lo del texto; pero no dice cómo se une.' },
    acu: { cod: 'RV60', abre: 'Bien que juntaste a los dos', trampa: 'junta a los dos, y eso parece una síntesis; pero como si dijeran lo mismo.' },
    cru: { cod: 'RV59', abre: 'Es cierto que las dos ideas aparecen', trampa: 'trae las dos ideas; pero cambia quién dice cuál.' },
    des: { cod: 'RV61', abre: 'Bien que miraste en qué se diferencian', trampa: 've un desacuerdo donde no lo hay: los dos coinciden en lo principal, aunque cada uno da su razón.' },
  };
  // Palabras que fijan el alcance: si una trampa que generaliza, niega o da por seguro no trae una que el texto no
  // tenga, no es de su familia; si la versión fiel trae una que el texto no tiene, cambió el alcance.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'nada', 'solo', 'únicamente', 'seguro', 'seguramente'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const absNuevas = (frase, tx) => { const p = palabrasDe(frase), t = palabrasDe(todoTx(tx)); return ABS.filter(w => p.has(w) && !t.has(w)); };

  // Q(tx, fiel, porque, malas, clave): una pregunta. malas = [[familia, texto, por]]: `por` dice, contra el texto, por
  // qué esa versión no es fiel (empieza en minúscula y termina en punto). clave: la palabra de la condición que la
  // trampa «bor» borra y la versión fiel conserva.
  function Q(tx, fiel, porque, malas, clave) {
    const dd = `«${tx.nombre}»`;
    const todas = [fiel, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos versiones iguales`);
    if (absNuevas(fiel, tx).length) falla(`${dd}: la versión fiel trae «${absNuevas(fiel, tx)}», que el texto no tiene`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${dd}: familia ${f}`);
      if (!/^[a-z«áéíóúñ]/.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula y termina en punto`);
      if (['gen', 'neg', 'cer'].includes(f) && !absNuevas(t, tx).length) falla(`${dd}: «${t}» (${f}) sin una palabra absoluta que el texto no tenga`);
      if (f === 'bor') {
        if (!clave) falla(`${dd}: trampa que borra, sin clave`);
        const k = clave.toLowerCase();
        if (!fiel.toLowerCase().includes(k) || t.toLowerCase().includes(k)) falla(`${dd}: «${clave}» en la fiel y no en la que borra`);
      }
      if (f === 'lis' && (t.match(/,| y /g) || []).length < 2) falla(`${dd}: la lista «${t}» nombra menos de tres cosas`);
    }
    if (!/^[a-z«áéíóúñ]/.test(porque) || !/\.$/.test(porque)) falla(`${dd}: el porqué de la fiel`);
    return { tx, fiel, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })), clave };
  }
  const siFueraDe = m => `${FAM[m.f].abre}, pero ${m.por}`;
  // Las opciones de Predice, de «Ahora tú» y de «En el mundo»: la fiel y las n primeras trampas.
  const opcionesDe = (q, n) => [{ id: 'c', texto: q.fiel, correcta: true },
    ...q.malas.slice(0, n).map(m => ({ id: `e-${m.f}`, texto: m.t, error: m.cod, siFuera: siFueraDe(m) }))];
  // Las alternativas A–E (o A–C) de una hoja, con la fiel en la letra L y las trampas en su orden.
  function alternativas(q, n, L) {
    const k = LETRAS.indexOf(L), ms = q.malas.slice(0, n - 1);
    if (ms.length !== n - 1) falla(`«${q.tx.nombre}»: faltan trampas para ${n} alternativas`);
    if (k < 0 || k >= n) falla(`«${q.tx.nombre}»: letra ${L}`);
    const out = ms.map(m => ({ t: m.t, m }));
    out.splice(k, 0, { t: q.fiel, fiel: true });
    return out.map((a, j) => Object.assign(a, { L: LETRAS[j] }));
  }
  // Los descartes de las incorrectas, por su letra, en una o dos líneas.
  function descartes(alts) {
    const ms = alts.filter(a => !a.fiel).map(a => [mala(a.L), `: ${a.m.por}`]);
    const junta = xs => xs.flatMap((x, i) => (i ? [' ', ...x] : x));
    return ms.length > 2 ? [junta(ms.slice(0, 2)), junta(ms.slice(2))] : [junta(ms)];
  }

  // ---------- Los ejemplos y las hojas, iguales en las cinco ideas ----------
  // I = { id, preg: la pregunta del examen, juzga: la de nivel 1, etq: la tarjeta de nivel 1, si: lo que dice la
  // respuesta de la fiel, datos: las líneas de Datos }.
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.fiel;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}»: ${I.juzga}`,
      figura: fig(figTx(q.tx, 's', { etiqueta: I.etq, t }), {}),
      solucion: [{ texto: m ? [justo('No'), `. ${may(m.por)}`] : [justo('Sí'), `. ${may(q.porque)}`] }],
      respuesta: [justo(m ? 'No' : 'Sí')],
    };
  }
  function ejemplo2(I, q, L) {
    const alts = alternativas(q, 3, L), primera = alts.find(a => !a.fiel);
    return {
      nivel: 2, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${I.preg}`,
      alternativas: alts.map(a => a.t),
      figura: fig(figTx(q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${primera.m.f && FAM[primera.m.f].trampa}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(I.si)],
    };
  }
  function ejemplo3(I, q, L, num) {
    const alts = alternativas(q, 5, L);
    return {
      nivel: 3, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `Pregunta ${num} del simulacro. ${I.preg}`,
      alternativas: alts.map(a => a.t),
      figura: fig(simTx(num, q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, ...descartes(alts).map(texto => ({ texto }))],
      respuesta: [buena(L), ': ', justo(I.si)],
    };
  }
  // «Así se resuelve»: la hoja del simulacro, paso a paso.
  function resuelveDe(I, R) {
    const q = R.q, alts = alternativas(q, 5, R.L), ds = descartes(alts), sop = simTx(R.n, q.tx, alts.map(a => a.t), I.preg);
    const quien = q.tx.dos ? `Escriben ${q.tx.hojas[0].de} y ${q.tx.hojas[1].de}.` : `Lo escribe ${q.tx.hojas[0].de}${q.tx.hojas[0].para ? `, para ${q.tx.hojas[0].para}` : ''}.`;
    return {
      enunciado: `Pregunta ${R.n} del simulacro. ${I.preg}`, datos: I.datos, dibujo: { datos: sop, estado: {} },
      respuesta: [buena(R.L), ': ', I.si],
      pasos: [
        { tipo: 'pide', texto: I.pide },
        { tipo: 'datos', texto: `«${q.tx.nombre}»: ${q.tx.lugar.replace(/^./, c => c.toLowerCase())}. ${quien}` },
        { tipo: 'regla', texto: I.reglaCorta },
        { tipo: 'aplica', texto: ds[0] },
        { tipo: 'aplica', texto: ds[1] },
        { tipo: 'sentido', texto: [buena(R.L), `: ${may(q.porque)}`],
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.fiel).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el texto en su soporte, la fiel y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${q.tx.nombre}». ${I.preg}`, datos: I.datos, dibujo: { datos: figTx(q.tx), estado: {} },
      opciones: s % 2 ? ops.slice().reverse() : ops,
      solucion: { texto: may(q.porque), ecuacion: [justo(I.si)] },
    };
  }
  // Las piezas de una idea a partir de sus listas: 5 + 5 + 5 ejemplos, 4 hojas y 6 casos de «Ahora tú».
  // letras3: la letra de la fiel en cada nivel 3; resuelve: [[q, L]] con su número de simulacro.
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
  // La Predice de una idea (sin Datos): la fiel y tres trampas, con el texto en su soporte.
  function prediceDe(q, pregunta, voz, revelar, coincide) {
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figTx(q.tx, 'c')), revelar: fig(figTx(q.tx, 'c'), revelar), coincide };
  }

  // ---------- Idea 1: quitar sin perder lo esencial (nueva, etapa 13) ----------
  // Resumir es quitar lo que el texto puede perder sin dejar de decir lo mismo (ejemplos, repeticiones, adornos). No se
  // quita lo que cambia lo que el texto pide o informa: una condición, una excepción, una cantidad, un plazo.
  const I1 = {
    id: 'suprimir', preg: '¿Qué resumen conserva lo esencial?', juzga: '¿este resumen conserva lo esencial? ¿Por qué?', etq: 'Resumen',
    si: 'conserva lo esencial', vozAhora: 'Otro aviso. ¿Qué se puede quitar y qué no?',
    pide: 'Piden el resumen que conserva lo esencial: hay que ver qué oraciones puede perder el texto y cuáles no.',
    reglaCorta: 'Un resumen quita ejemplos, repeticiones y adornos; no quita una condición, una excepción, una cantidad ni un plazo.',
    datos: ['Resumen: lo esencial de un texto, dicho con menos palabras.', 'Lo esencial: lo que hace falta para saber lo mismo que dice el texto.'],
  };

  // El juego: el aviso de la biblioteca. Cada oración se deja o se tacha (tocándola, o con su control).
  const M_BIB = ['puerta', 'Puerta de la biblioteca del colegio', 'la bibliotecaria', 'los alumnos'];
  const BIB = T('Préstamo de libros', M_BIB, [
    'Mientras pintan la sala, la biblioteca presta libros en una mesa del patio.',
    'Por ejemplo, Rosa ya pidió uno de cuentos de Arguedas.',
    'O sea, para pedir un libro, hay que ir al patio.',
    'Cada libro se presta por tres días, y se devuelve en la misma mesa.',
  ]);
  const DEJA = [{ valor: 0, texto: 'dejar' }, { valor: 1, texto: 'tachar' }];
  const tachadas1 = val => [1, 2, 3, 4].filter(k => val[`t${k}`]);
  const JUEGO_1 = {
    consigna: 'La bibliotecaria pegó este aviso en la puerta. Toca una oración para tacharla y mira si el aviso todavía dice lo mismo.',
    mision: { texto: 'Tacha todo lo que el aviso puede perder sin dejar de decir lo mismo.', logrado: val => tachadas1(val).join() === '2,3',
      bien: 'Quedan la 1 y la 4. La 2 era un ejemplo, y la 3, una repetición.' },
    voz: 'Pregúntale a cada oración: ¿sin ti, el aviso dice lo mismo?',
    leyenda: [{ s: 'tachado', t: 'lo que quitaste' }, { s: prop('naranja'), t: 'quitaste algo que el aviso necesita' }, { s: cubre('turquesa'), t: 'lo que queda cuando ya no sobra nada' }],
    controles: [1, 2, 3, 4].map(k => ({ id: `t${k}`, etiqueta: `Oración ${k}`, opciones: DEJA, inicio: 0 })),
    dibujo: val => {
      const t = tachadas1(val), ids = t.map(k => `s${k}`), malas1 = t.filter(k => k === 1 || k === 4).map(k => `s${k}`);
      const estado = malas1.length ? marcar(malas1, 'o', { tachar: ids }) : t.join() === '2,3' ? marcar(['s1', 's4'], 'i', { tachar: ids }) : { tachar: ids, fondo: true };
      return { datos: Object.assign({ toques: { s1: 't1', s2: 't2', s3: 't3', s4: 't4' } }, figTx(BIB)), estado };
    },
    lectura: val => {
      const t = tachadas1(val);
      if (t.includes(1) && t.includes(4)) return [prop('Sin la 1 ni la 4'), ': el aviso ya no dice nada.'];
      if (t.includes(1)) return [prop('Sin la 1'), ': nadie sabe dónde prestan ni hasta cuándo.'];
      if (t.includes(4)) return [prop('Sin la 4'), ': nadie sabe por cuántos días prestan.'];
      if (!t.length) return ['Nada tachado: el aviso entero, todavía sin resumir.'];
      if (t.length === 2) return [cubre('Sin la 2 ni la 3'), ' el aviso dice lo mismo.'];
      return [cubre(`Sin la ${t[0]}`), ' el aviso dice lo mismo. ¿Sobra algo más?'];
    },
    minimo: 3,
  };

  // La predicción: un aviso con una excepción. El juego no mostró ninguna excepción.
  const COMEDOR = T('Horario del comedor', ['puerta', 'Puerta del comedor del colegio', 'la cocinera', 'los alumnos'], [
    'El almuerzo se sirve a la una, de lunes a viernes.',
    'Los martes se sirve a las doce, porque hay feria en el patio.',
    'Hoy, por ejemplo, hay sopa de quinua y arroz con huevo.',
  ]);
  const P1 = Q(COMEDOR, 'Se almuerza a la una, salvo los martes: ese día, a mediodía.',
    'dice la hora de siempre y su excepción; el menú de hoy era un ejemplo, y se puede quitar.', [
      ['bor', 'El almuerzo se sirve en el comedor a la una, de lunes a viernes.', 'borra lo del martes: ese día, quien llegue a la una ya no almuerza.'],
      ['det', 'Hoy el comedor sirve sopa de quinua y arroz con huevo.', 'el menú de hoy es un ejemplo: no dice a qué hora se almuerza.'],
      ['agr', 'El almuerzo es a la una, y los martes no hay comedor.', 'el aviso dice que los martes sí hay almuerzo, a las doce.'],
    ], 'martes');

  // «Así se resuelve» y «Ahora tú» (idea 1): avisos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(T('Corte de luz', ['cartel', 'Poste del barrio Bellavista', 'la empresa de luz', 'los vecinos'], [
      'El jueves se cortará la luz de 9 a 3 en el barrio Bellavista.', 'Se cambiarán postes viejos.',
      'Las calles Lima y Arequipa no tendrán corte.', 'Disculpen las molestias.',
    ]), 'Jueves de 9 a 3, sin luz en Bellavista, salvo Lima y Arequipa.',
    'dice cuándo y dónde cortan la luz, y qué calles se salvan; los postes y las disculpas se pueden quitar.', [
      ['bor', 'El jueves no habrá luz de 9 a 3 en el barrio Bellavista.', 'borra las calles que se salvan: en Lima y Arequipa sí habrá luz.'],
      ['det', 'Se cambiarán los postes viejos del barrio Bellavista.', 'es el motivo del corte: no dice cuándo ni dónde no habrá luz.'],
      ['agr', 'El jueves cortan la luz de 9 a 3 y no habrá clases.', 'el aviso no dice nada de las clases.'],
      ['una', 'Las calles Lima y Arequipa no tendrán corte el jueves.', 'es solo la excepción: falta el corte de 9 a 3 en el resto del barrio.'],
    ], 'Lima'), 'B'],
    [Q(T('Feria del libro', ['cartel', 'Puerta del colegio', 'el municipio escolar', 'los alumnos'], [
      'La feria del libro abre esta semana en el coliseo.', 'Los alumnos con carné entran gratis.',
      'Habrá cuentos, novelas y libros de ciencia.', 'Por ejemplo, vendrá una escritora de Juli.',
    ]), 'Feria del libro esta semana en el coliseo; con carné, no se paga.',
    'dice qué hay, cuándo, dónde y quién entra gratis; la lista de libros y la escritora son ejemplos.', [
      ['bor', 'Esta semana hay una feria del libro en el coliseo del pueblo.', 'borra lo del carné: sin él, nadie sabe quién entra gratis.'],
      ['lis', 'Habrá cuentos, novelas, libros de ciencia y una escritora de Juli.', 'es la lista de lo que habrá: no dice cuándo ni dónde es la feria.'],
      ['gen', 'Todos entran gratis a la feria del libro del coliseo.', 'el aviso dice que entran gratis los alumnos con carné, no todos.'],
      ['det', 'Una escritora de Juli vendrá a la feria del libro.', 'es un ejemplo de lo que habrá: no dice cuándo ni dónde es.'],
    ], 'carné'), 'C'],
    [Q(T('Turnos de la losa', ['mural', 'Mural del local comunal', 'la junta vecinal', 'los vecinos'], [
      'La losa deportiva se usa con turno, que se pide en la junta.', 'Cada turno dura una hora.',
      'Los menores de doce años juegan con un adulto.', 'Ayer, por ejemplo, jugaron los del barrio San José.',
    ]), 'Turnos de una hora, pedidos en la junta; menores de doce, con un adulto.',
    'dice dónde se pide el turno, cuánto dura y la condición de los menores; lo de ayer es un ejemplo.', [
      ['bor', 'La losa se usa con turnos de una hora, pedidos en la junta.', 'borra la condición de los menores de doce años.'],
      ['det', 'Ayer jugaron en la losa los del barrio San José.', 'es el ejemplo: no dice cómo se pide la losa ni por cuánto tiempo.'],
      ['agr', 'Los turnos de la losa son de una hora y cuestan cinco soles.', 'el aviso no dice que los turnos se paguen.'],
      ['neg', 'Los menores de doce años nunca pueden jugar en la losa.', 'el aviso dice que juegan con un adulto, no que nunca jueguen.'],
    ], 'doce'), 'D'],
    [Q(T('Clases de quena', ['cartel', 'Puerta de la casa de la cultura', 'la casa de la cultura', 'los vecinos'], [
      'Las clases de quena son los sábados, de 3 a 5.', 'Cada alumno trae su propia quena.',
      'La quena es un instrumento andino muy antiguo.', 'El curso es gratis para menores de 18 años.',
    ]), 'Quena: sábados de 3 a 5, con quena propia; gratis hasta los 18.',
    'dice cuándo son las clases, qué traer y quién no paga; que la quena es antigua es un adorno.', [
      ['bor', 'Clases de quena los sábados de 3 a 5; cada uno trae su quena.', 'borra para quiénes es gratis: solo para los menores de 18.'],
      ['det', 'La quena es un instrumento andino muy antiguo.', 'es un adorno: no dice cuándo son las clases ni qué traer.'],
      ['gen', 'Las clases de quena son gratis para todos los que vayan.', 'el aviso dice que son gratis para los menores de 18, no para todos.'],
      ['agr', 'Clases de quena los sábados de 3 a 5; ahí te prestan la quena.', 'el aviso dice lo contrario: cada alumno trae la suya.'],
    ], '18'), 'E'],
  ];
  const AHORA_1 = [
    Q(T('Charla de la posta', ['puerta', 'Puerta del aula de 5.º A', 'la posta', 'los padres'], [
      'El miércoles a las 6 habrá una charla sobre la anemia.', 'Pueden venir solo los padres, sin niños.', 'La anemia cansa y quita las ganas de estudiar.',
    ]), 'El miércoles a las 6, charla sobre la anemia solo para los padres.', 'dice qué es, cuándo y para quiénes; lo que hace la anemia es un dato de adorno.', [
      ['bor', 'El miércoles a las 6 hay charla sobre la anemia.', 'borra que es solo para padres, sin niños.'],
      ['det', 'Con anemia, un chico se cansa y no quiere estudiar.', 'es un dato de adorno: no dice que hay una charla, ni cuándo.'],
      ['agr', 'Charla de anemia el miércoles a las 6; se regalará hierro.', 'el aviso no dice nada de regalar hierro.'],
    ], 'padres'),
    Q(T('Pan de anís', ['cartel', 'Puerta de una panadería de Juli', 'la panadería', 'quien pasa'], [
      'Hoy hay pan de anís, a 20 céntimos.', 'Se acaba a las 10.', 'Es el pan que hacía mi abuela, con su receta.',
    ]), 'Hoy, pan de anís a 20 céntimos, hasta las 10.', 'dice qué hay, a qué precio y hasta qué hora; lo de la abuela es un adorno.', [
      ['bor', 'Hoy hay pan de anís en la panadería, a 20 céntimos cada uno.', 'borra la hora: a las 10 ya no hay.'],
      ['det', 'El pan de anís se hace con la receta de la abuela.', 'es un adorno: no dice el precio ni hasta cuándo hay.'],
      ['gen', 'Siempre hay pan de anís a 20 céntimos en la panadería.', 'el aviso dice «hoy», no «siempre».'],
    ], '10'),
    Q(T('Préstamo de pelotas', ['mensaje', 'Grupo de 3.º C', 'el delegado', ''], [
      'Las pelotas se piden en la dirección, con el carné.', 'Se devuelven antes del toque de salida.', 'Ayer, por ejemplo, la pidió el grupo de Kevin.',
    ]), 'Pelotas: se piden en la dirección con carné; se devuelven antes de la salida.', 'dice dónde y cómo se piden, y hasta cuándo se devuelven; lo de Kevin es un ejemplo.', [
      ['bor', 'Las pelotas se piden en la dirección con el carné.', 'borra el plazo: se devuelven antes del toque de salida.'],
      ['det', 'Ayer el grupo de Kevin pidió una pelota en la dirección.', 'es el ejemplo: no dice cómo se piden ni hasta cuándo.'],
      ['agr', 'Las pelotas se piden con carné, y quien pierde una, la paga entera.', 'el mensaje no dice nada de pagar una pelota perdida.'],
    ], 'devuelven'),
    Q(T('Mercado en la avenida', ['cartel', 'Plaza de Yunguyo', 'la municipalidad', 'los vecinos'], [
      'El mercado del sábado se pasa a la avenida Puno por obras.', 'Será así hasta fin de mes.', 'Las obras arreglarán el techo del mercado.',
    ]), 'Mercado del sábado: en la avenida Puno hasta fin de mes.', 'dice dónde va el mercado y hasta cuándo; qué arreglan las obras es un detalle.', [
      ['bor', 'El mercado del sábado se pasa a la avenida Puno por las obras.', 'borra el plazo: es solo hasta fin de mes.'],
      ['det', 'Con las obras se va a arreglar el techo del mercado de Yunguyo.', 'es un detalle de las obras: no dice dónde va el mercado.'],
      ['agr', 'El mercado del sábado se muda a la avenida Puno y ya no volverá.', 'el aviso dice que es hasta fin de mes, no para siempre.'],
    ], 'mes'),
    Q(T('Entrega de libretas', ['puerta', 'Puerta del aula de 2.º A', 'la tutora', 'los padres'], [
      'Las libretas se entregan el viernes, de 2 a 4.', 'Las recoge el padre o la madre, no el alumno.', 'Fue un buen bimestre para el aula.',
    ]), 'Libretas: viernes de 2 a 4; las recoge papá o mamá.', 'dice cuándo y a quién se entregan; que fue un buen bimestre es un adorno.', [
      ['bor', 'Las libretas del aula se entregan el viernes, de 2 a 4.', 'borra a quién: no al alumno, sino al padre o a la madre.'],
      ['det', 'Fue un buen bimestre para el aula de la tutora.', 'es un adorno: no dice cuándo ni a quién se entregan.'],
      ['gen', 'Las libretas se entregan el viernes de 2 a 4 a todo alumno.', 'el aviso dice que no se entregan al alumno.'],
    ], 'mamá'),
    Q(T('Uso del laboratorio', ['puerta', 'Puerta del laboratorio', 'el profesor de Ciencias', 'los alumnos'], [
      'Para entrar al laboratorio, todos usan mandil.', 'No se come ni se bebe dentro.', 'Por ejemplo, el mandil protege la ropa de los ácidos.',
    ]), 'Todos usan mandil en el laboratorio, y no se come ni se bebe.', 'dice las dos reglas del laboratorio; lo de los ácidos es un ejemplo de para qué sirve el mandil.', [
      ['una', 'En el laboratorio se usa mandil para proteger la ropa.', 'deja fuera la otra regla: no se come ni se bebe dentro.'],
      ['agr', 'En el laboratorio se usa mandil, y cada alumno lo lava cada semana.', 'el aviso no dice nada de lavar el mandil.'],
      ['det', 'El mandil sirve para cuidar la ropa de los ácidos.', 'es el ejemplo: no dice ninguna de las dos reglas.'],
    ]),
  ];

  // Ejemplos resueltos de la idea 1. Nivel 1: un aviso y un resumen, «¿conserva lo esencial?». Nivel 2: tres
  // alternativas, una trampa que tienta. Nivel 3: la hoja del simulacro con cinco; la fiel va en A, B, C, D y E.
  const L1_1 = [
    [Q(T('Taller de dibujo', ['cartel', 'Mural del patio', 'el profesor Hugo', 'los alumnos'], [
      'El taller de dibujo será los jueves, a las cuatro, en el aula 12.', 'Por ejemplo, el jueves pasado dibujamos el lago Titicaca.',
    ]), 'El taller de dibujo es los jueves a las cuatro, en el aula 12.', 'dice cuándo y dónde es el taller; el dibujo del lago era un ejemplo, y no hace falta.', [
      ['det', 'El jueves pasado se dibujó el lago Titicaca.', 'es el ejemplo: no dice cuándo ni dónde es el taller.'],
    ]), 'c'],
    [Q(T('Horario de la posta', ['puerta', 'Puerta de la posta de Yunguyo', 'la posta', 'los pacientes'], [
      'La posta atiende de 8 a 2, de lunes a sábado.', 'El domingo solo atiende emergencias.', 'El domingo pasado, por ejemplo, llegó un niño con una herida en la mano.',
    ]), 'La posta atiende de lunes a sábado de 8 a 2; el domingo, emergencias.', 'dice el horario y la excepción del domingo; el niño es un ejemplo.', [
      ['bor', 'La posta atiende de lunes a sábado, de 8 de la mañana a 2.', 'borra lo del domingo: quien lo lea no sabrá que ese día atienden emergencias.'],
    ], 'domingo'), 'bor'],
    [Q(T('Paseo a Chucuito', ['mensaje', 'Grupo de padres de 4.º B', 'la tutora', ''], [
      'El paseo a Chucuito es el viernes; salimos a las siete.', 'Cada alumno trae su almuerzo y una casaca.', 'Va a ser un día muy bonito, ya verán.',
    ]), 'Paseo a Chucuito el viernes a las siete; traer almuerzo y casaca.', 'dice cuándo es el paseo y qué traer; «ya verán» es un adorno.', [
      ['det', 'Va a ser un día muy bonito en Chucuito.', 'se queda con el adorno y pierde la fecha, la hora y lo que hay que traer.'],
    ]), 'det'],
    [Q(T('Feria de ciencias', ['cartel', 'Entrada del colegio', 'el municipio escolar', 'las familias'], [
      'La feria de ciencias será el sábado 9, de 9 a 1, en el patio.', 'Por ejemplo, habrá experimentos con agua y con imanes.', 'Entrada libre para toda la familia.',
    ]), 'Feria de ciencias: sábado 9, de 9 a 1, en el patio; entrada libre.', 'dice cuándo y dónde es la feria y que es gratis; los experimentos son un ejemplo.', [
      ['det', 'Habrá experimentos con agua y con imanes.', 'es el ejemplo: no dice cuándo ni dónde es la feria.'],
    ]), 'c'],
    [Q(T('Préstamo de la cancha', ['cartel', 'Puerta de la cancha del barrio', 'la junta vecinal', 'los vecinos'], [
      'La cancha se presta gratis a los equipos del barrio.', 'Cada equipo puede usarla dos horas por semana, como máximo.', 'Por ejemplo, el equipo de vóley de doña Luz juega los martes.',
    ]), 'La cancha se presta gratis a los equipos del barrio, dos horas por semana.', 'dice a quién se presta y cuánto tiempo; el equipo de doña Luz es un ejemplo.', [
      ['bor', 'La cancha se presta gratis a los equipos del barrio.', 'borra el máximo de dos horas por semana: parece que se puede usar cuanto se quiera.'],
    ], 'dos horas'), 'bor'],
  ];
  const L2_1 = [
    Q(T('Recojo de basura', ['puerta', 'Puerta del local comunal', 'la municipalidad', 'los vecinos'], [
      'El camión de la basura pasará los martes y viernes, a las seis de la mañana.', 'Si es feriado, pasará al día siguiente.', 'Mantengamos limpio nuestro barrio.',
    ]), 'Basura: martes y viernes a las seis; en feriados, un día después.', 'dice cuándo pasa el camión y qué pasa los feriados; la última es un adorno.', [
      ['bor', 'El camión de la basura pasa los martes y viernes a las seis.', 'borra lo del feriado: ese día el camión no pasa.'],
      ['agr', 'El camión pasa martes y viernes; quien no saque su basura, paga una multa.', 'el aviso no dice nada de multas.'],
    ], 'feriado'),
    Q(T('Préstamo de laptops', ['mural', 'Mural del aula de innovación', 'el profesor Raúl', 'los alumnos de 5.º'], [
      'Las laptops se prestan solo para hacer tareas del colegio.', 'Se devuelven el mismo día, antes de las cinco.', 'Por ejemplo, Milagros pidió una para su trabajo de Historia.',
    ]), 'Laptops solo para tareas, devueltas el mismo día antes de las cinco.', 'dice para qué se prestan y hasta cuándo se devuelven; Milagros es un ejemplo.', [
      ['det', 'Milagros pidió una laptop para su trabajo de Historia.', 'es el ejemplo: no dice para qué se prestan ni cuándo se devuelven.'],
      ['bor', 'Las laptops se prestan solo para tareas y se devuelven el mismo día.', 'borra la hora: «antes de las cinco» es parte de lo que el aviso pide.'],
    ], 'cinco'),
    Q(T('Vacuna para mascotas', ['cartel', 'Plaza de Juli', 'la municipalidad', 'los vecinos'], [
      'El domingo, en la plaza, vacunarán gratis a perros y gatos contra la rabia.', 'Solo vacunarán a los que tengan más de tres meses.', 'El año pasado, por ejemplo, llegaron trescientos perros.',
    ]), 'Domingo, plaza: vacuna antirrábica gratis a perros y gatos de más de tres meses.', 'dice cuándo, dónde, contra qué y para cuáles mascotas, con su edad; lo del año pasado es un ejemplo.', [
      ['bor', 'El domingo vacunarán gratuitamente a perros y gatos contra la rabia, en la plaza.', 'borra la condición: solo vacunan a los de más de tres meses.'],
      ['det', 'El año pasado llegaron trescientos perros a vacunarse en la plaza.', 'es el ejemplo: no dice cuándo es la vacunación de este año.'],
    ], 'tres meses'),
    Q(T('Nueva hora de entrada', ['mensaje', 'Grupo de padres de 1.º A', 'el director', ''], [
      'Desde el lunes, la entrada será a las ocho, por el frío de la mañana.', 'Repito: la entrada ya no será a las siete y media, sino a las ocho.', 'La salida sigue a la misma hora.',
    ]), 'Desde el lunes se ingresa a las ocho por el frío; se sale igual.', 'dice la nueva hora, desde cuándo y que la salida sigue igual; la 2 repite la 1.', [
      ['agr', 'Desde el lunes se entra a las ocho y se sale media hora después.', 'el mensaje dice que la salida sigue a la misma hora.'],
      ['det', 'Ya no se entrará a las siete y media al colegio.', 'dice qué hora ya no vale, pero no la nueva.'],
    ]),
    Q(T('Buzo de Educación Física', ['cuaderno', 'Cuaderno de control de Ana', 'la profesora Elsa', 'los padres de Ana'], [
      'Ana debe venir con buzo los martes y jueves.', 'Los demás días viene con uniforme.', 'Gracias por su apoyo de siempre.',
    ]), 'Ana: buzo martes y jueves; los demás días, uniforme.', 'dice qué días va con buzo y qué días con uniforme; el agradecimiento es un adorno.', [
      ['gen', 'Ana debe venir con buzo todos los días de la semana.', 'la nota dice martes y jueves; los demás días, uniforme.'],
      ['agr', 'Ana viene con buzo martes y jueves, porque tiene deporte en la tarde.', 'la nota no dice por qué; esa razón se agregó.'],
    ]),
  ];
  const L3_1 = [
    Q(T('Campeonato de vóley', ['mural', 'Mural del patio', 'el profesor de Educación Física', 'los alumnos'], [
      'Los equipos de vóley se inscriben hasta el viernes 20, en la dirección.', 'Cada equipo tiene seis jugadores y dos suplentes.',
      'Los equipos que se inscriban tarde no jugarán.', 'El año pasado, por ejemplo, ganó 5.º B.',
    ]), 'Vóley: anotarse en la dirección hasta el viernes 20; seis titulares, dos de cambio.',
    'dice dónde y hasta cuándo se inscriben y cuántos van por equipo; la 3 repite el plazo y la 4 es un ejemplo.', [
      ['bor', 'Los equipos de vóley, de seis jugadores, se inscriben en la dirección del colegio.', 'borra el plazo: después del viernes 20 ya no se juega.'],
      ['det', 'El año pasado ganó 5.º B el campeonato de vóley.', 'es el ejemplo: no dice nada de la inscripción de este año.'],
      ['agr', 'Inscríbanse hasta el viernes 20; el campeonato empieza el lunes 23.', 'el aviso no dice cuándo empieza el campeonato.'],
      ['amp', 'El colegio organiza un campeonato de deportes para sus alumnos.', 'es tan general que no dice cómo inscribirse, ni hasta cuándo.'],
    ], '20'),
    Q(T('Préstamo de libros', ['cartel', 'Puerta de la biblioteca municipal de Puno', 'la municipalidad', 'los lectores'], [
      'Las novelas se prestan por una semana.', 'Los libros de consulta, como los diccionarios, no salen de la sala.',
      'Tenemos más de dos mil libros.', 'Los atendemos con gusto.',
    ]), 'Las novelas se llevan una semana; los de consulta se leen en sala.',
    'dice qué se presta, por cuánto tiempo y qué no sale; los dos mil libros y el saludo son adornos.', [
      ['det', 'La biblioteca tiene más de dos mil libros, como diccionarios.', 'es un dato de adorno: no dice qué se presta.'],
      ['bor', 'La biblioteca presta sus libros por una semana.', 'borra que los libros de consulta no salen de la sala.'],
      ['neg', 'Ningún libro de la biblioteca sale de la sala.', 'las novelas sí salen, por una semana.'],
      ['agr', 'Las novelas se prestan una semana y se paga por cada día de atraso.', 'el aviso no dice nada de pagar por atraso.'],
    ], 'consulta'),
    Q(T('Concurso de poesía', ['folleto', 'Folleto de la UGEL de Puno', 'la UGEL', 'los colegios'], [
      'Pueden participar los alumnos de 3.º a 5.º de secundaria.', 'Cada uno envía un poema, de veinte versos como máximo.',
      'La poesía nos ayuda a decir lo que sentimos.', 'Por ejemplo, el poema ganador del año pasado hablaba del lago.',
    ]), 'Los de 3.º a 5.º envían un poema de hasta veinte versos.',
    'dice quiénes participan, qué envían y de qué largo; la 3 es un adorno y la 4, un ejemplo.', [
      ['gen', 'Todos los alumnos del colegio pueden enviar un poema de veinte versos.', 'el folleto dice que participan de 3.º a 5.º, no todos.'],
      ['bor', 'Los alumnos de 3.º a 5.º pueden enviar un poema al concurso.', 'borra el límite de veinte versos.'],
      ['det', 'La poesía nos ayuda a decir lo que sentimos.', 'copia el adorno: no dice quiénes participan ni qué envían.'],
      ['agr', 'De 3.º a 5.º envían un poema; el ganador viaja a Lima.', 'el folleto no dice nada de un viaje.'],
    ], 'veinte'),
    Q(T('Agua para tomar', ['folleto', 'Folleto de la posta de Ácora', 'la posta', 'las familias'], [
      'Hierva el agua del caño antes de tomarla.', 'Si no puede hervirla, échele dos gotas de lejía por litro.',
      'Cuidar el agua es cuidar la salud.', 'Muchas familias, por ejemplo, ya guardan agua hervida en botellas.',
    ]), 'Hierva el agua o añádale dos gotas de lejía por litro.',
    'dice qué hacer y qué hacer si no se puede, con su cantidad; la 3 es un adorno y la 4, un ejemplo.', [
      ['una', 'Hierva el agua del caño antes de tomarla.', 'deja fuera qué hacer si no se puede hervir: la lejía y su cantidad.'],
      ['bor', 'Hierva el agua o, si no puede, échele un poco de lejía.', 'borra la cantidad: dos gotas por litro, no «un poco».'],
      ['det', 'Muchas familias guardan agua hervida en botellas.', 'es el ejemplo: no dice qué hacer con el agua.'],
      ['amp', 'Cuidar el agua es cuidar la salud de toda la familia.', 'es tan general que no dice qué hacer con el agua del caño.'],
    ], 'dos gotas'),
    Q(T('Ensayo del desfile', ['mensaje', 'Grupo de la banda del colegio', 'el profesor Wilber', ''], [
      'El ensayo del desfile es el sábado a las 8, en la cancha.', 'Si llueve, se pasa al domingo a la misma hora.',
      'Ya falta poco para el gran día.', 'El desfile va a quedar muy lindo.',
    ]), 'Ensayo el sábado a las 8 en la cancha; con lluvia, el domingo.',
    'dice cuándo y dónde es el ensayo y qué pasa si llueve; la 3 y la 4 son adornos.', [
      ['agr', 'El ensayo es el sábado a las 8; si llueve, se suspende el desfile.', 'el mensaje dice que, si llueve, el ensayo pasa al domingo; no habla de suspender.'],
      ['bor', 'El ensayo del desfile es el sábado a las 8, en la cancha.', 'borra qué pasa si llueve.'],
      ['det', 'Ya falta poco para el gran día del desfile.', 'es un adorno: no dice cuándo ni dónde es el ensayo.'],
      ['amp', 'La banda del colegio se prepara para el desfile.', 'es tan general que no dice cuándo ni dónde ensayan.'],
    ], 'lluvia'),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): la Ley 27768 y el Reglamento
  // de Transparencia de la SBS (Res. SBS 3274-2017) obligan a entregar la Hoja Resumen con la tasa, las comisiones, los
  // gastos y la tasa de costo efectivo anual (TCEA), que suma todo lo que se paga en un año.
  const MUNDO_1 = {
    hecho: 'La Hoja Resumen de un préstamo',
    parrafos: [
      'En el Perú, quien pide un préstamo a un banco recibe una hoja llamada Hoja Resumen. La ley obliga a entregarla, y la Superintendencia de Banca y Seguros dice qué tiene que traer: la tasa de interés, las comisiones, los gastos y una tasa de costo efectivo anual.',
      'Esa última cifra junta todo lo que se paga en un año, y no solo el interés. Por eso dos préstamos con la misma tasa de interés pueden costar distinto, si uno cobra más comisiones que el otro.',
    ],
    pregunta: {
      texto: 'Lucía le resume a su papá la Hoja Resumen de un préstamo: «Tiene una tasa de interés de 30 % al año». ¿Conserva lo esencial?',
      opciones: [
        { id: 'c', texto: 'No: falta el costo total, con comisiones y gastos', correcta: true },
        { id: 'e1', texto: 'Sí: el interés es todo lo que se paga por el préstamo', error: 'RV11', siFuera: 'Bien que buscaste lo que más pesa, pero el interés no es todo: las comisiones y los gastos también se pagan, y la hoja los junta en otra cifra.' },
        { id: 'e2', texto: 'Sí: la tasa es el primer dato de la hoja del banco', error: 'RV1', siFuera: 'Es cierto que la tasa está en la hoja, pero un resumen no se queda con el primer dato: se queda con lo que hace falta para saber cuánto cuesta.' },
      ],
      porque: 'La hoja dice cuánto cuesta el préstamo en total. Quedarse con la tasa de interés es quedarse con una parte y perder lo esencial.',
    },
    fuente: 'Ley 27768 y Reglamento de Transparencia de la SBS (Res. SBS 3274-2017): Hoja Resumen y tasa de costo efectivo anual.',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'C', 'A', 'C', 'B'], ['A', 'B', 'C', 'D', 'E'], 10, RES_1, AHORA_1);
  const suprimir = {
    id: 'suprimir',
    titulo: 'Quitar sin perder lo esencial',
    pregunta: '¿Qué se puede quitar de un texto al resumirlo?',
    temas: ['Resumen literal'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso de la biblioteca', texto: 'La bibliotecaria pegó este aviso en la puerta de la biblioteca del colegio. Lo leen los alumnos que pasan. Tiene cuatro oraciones, pero no todas hacen falta para saber lo que pide.',
          pieza: 'rv-soporte', dibujo: JUEGO_1.dibujo({ t1: 0, t2: 0, t3: 0, t4: 0 }) },
        { titulo: 'Qué es resumir', texto: 'Resumir es decir lo esencial de un texto con menos palabras. Quien lee el resumen tiene que saber lo mismo que quien leyó el texto entero: qué se pide, a quién, dónde y cuándo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca una oración para tacharla, y tócala otra vez para dejarla. La lectura de abajo dice si el aviso todavía dice lo mismo o qué se perdió.' },
      ],
    },
    actividad: 'Tachar oraciones del aviso de la biblioteca y ver qué se pierde.',
    aprendizaje: 'Un resumen quita ejemplos, repeticiones y adornos, pero conserva la condición, la excepción, la cantidad y el plazo.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(P1, 'Otro aviso, ahora en la puerta del comedor. ¿Qué resumen conserva lo esencial?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'c2'], 'i', { tachar: ['c3'] }), 'Coincide: el menú sobra, pero sin lo del martes alguien se queda sin almorzar.'),
    mira: {
      haz: ['Quita la 1', 'Quita la 2', 'Escribe el resumen'],
      datos: figTx(COMEDOR),
      voz: 'Una oración a la vez: ¿sin ella, el aviso dice lo mismo?',
      pasos: [
        { estado: marcar(['s3'], 'o', { tachar: ['s3'], nuevo: ['s3'] }), texto: 'La 3 da un ejemplo: el menú de hoy. Sin ella, el aviso sigue diciendo a qué hora se almuerza. Se puede quitar.',
          ecuacion: [prop('3'), ': ejemplo, se quita'] },
        { estado: marcar(['s1'], 'i', { tachar: ['s3'], nuevo: ['s1'] }), texto: 'La 1 dice la hora de siempre. Sin ella, nadie sabría cuándo ir al comedor.',
          ecuacion: [cubre('1'), ': la hora, se queda'] },
        { estado: marcar(['s1', 's2'], 'i', { tachar: ['s3'], nuevo: ['s2'] }), texto: 'La 2 dice que los martes es distinto. Sin ella, el martes alguien llegaría a la una y ya no habría almuerzo.',
          ecuacion: [cubre('2'), ': la excepción, se queda'] },
        { estado: marcar(['s1', 's2'], 'i', { tachar: ['s3'] }), texto: 'El resumen dice la hora y su excepción en una oración: «El almuerzo es a la una, pero los martes es a las doce».',
          ecuacion: [cubre('1 + 2'), ' → ', justo('el resumen')] },
      ],
    },
    regla: {
      texto: 'Para resumir, se quita lo que el texto puede perder sin dejar de decir lo mismo: los ejemplos, las repeticiones y los adornos. No se quita lo que cambia lo que el texto pide o informa: una condición, una excepción, una cantidad o un plazo.',
      ecuacion: [prop('ejemplo, repetición'), ': se quitan · ', cubre('excepción, plazo'), ': se quedan'],
      voz: 'Pregúntale a cada oración: ¿sin ti, el texto dice lo mismo?',
      condicion: 'quien lee el resumen sabe lo mismo que quien leyó el texto entero, y el resumen no agrega nada.',
      dibujo: fig(figTx(COMEDOR), marcar(['s1', 's2'], 'i', { marcas: { s1: 'i', s2: 'i', s3: 'o' }, tachar: ['s3'] })),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: resumir sin cambiar el alcance (conserva su id; Predice nueva) ----------
  // Un resumen fiel habla de los mismos (algunos, la mayoría, todos) y con la misma seguridad (puede, a veces,
  // siempre). «Todos», «ninguno» o «seguro» donde el texto dice «algunos», «no todos» o «puede» es decir otra cosa.
  const I2 = {
    id: 'alcance', preg: '¿Qué resumen es fiel al texto?', juzga: '¿este resumen es fiel? ¿Por qué?', etq: 'Resumen',
    si: 'es fiel al texto', vozAhora: 'Otro texto. ¿De cuántos habla, y con cuánta seguridad?',
    pide: 'Piden el resumen fiel: hay que mirar de cuántos habla cada versión y con cuánta seguridad, y compararlo con el texto.',
    reglaCorta: 'Un resumen fiel habla de los mismos que el texto y con la misma seguridad: no cambia «algunos» por «todos» ni «puede» por «siempre».',
    datos: ['Resumen fiel: dice lo mismo que el texto, sin quitar lo esencial ni agregar nada.', 'Alcance: de cuántos habla una frase y con cuánta seguridad lo dice.'],
  };

  // El juego: la nota del taller de lectura, y un resumen que se arma con dos controles.
  const TALLER = T('Taller de lectura', ['mural', 'Mural del colegio', 'la profesora Inés', 'los padres de 2.º'], [
    'De los 120 alumnos de 2.º, 30 fueron al taller de lectura de los sábados.',
    'En junio, la mayoría de esos 30 leía más rápido que en marzo.',
    'Algunos no avanzaron, porque faltaron a varias sesiones.',
  ]);
  const QUIEN2 = { parte: 'Una parte de 2.º', todo: 'Todo 2.º' };
  const PASO2 = { mayoria: 'la mayoría avanzó', todos: 'todos avanzaron', nadie: 'nadie avanzó' };
  const fiel2 = val => val.q === 'parte' && val.p === 'mayoria';
  const JUEGO_2 = {
    consigna: 'La profesora Inés pegó esta nota en el mural. Arma un resumen con los dos controles y compáralo con la nota.',
    mision: { texto: 'Arma el resumen que dice lo mismo que la nota, ni más ni menos.', logrado: fiel2,
      bien: 'Una parte de 2.º y la mayoría: ni estira ni achica la nota.' },
    voz: '¿De cuántos habla la nota? ¿Y tu resumen?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración con la que se compara' }, { s: prop('naranja'), t: 'resumen que dice otra cosa' }, { s: justo('violeta'), t: 'resumen que dice lo mismo' }],
    controles: [
      { id: 'q', etiqueta: 'Quiénes fueron', opciones: [{ valor: 'parte', texto: 'una parte' }, { valor: 'todo', texto: 'todo 2.º' }], inicio: 'todo' },
      { id: 'p', etiqueta: 'Qué pasó', opciones: [{ valor: 'mayoria', texto: 'la mayoría avanzó' }, { valor: 'todos', texto: 'todos avanzaron' }, { valor: 'nadie', texto: 'nadie avanzó' }], inicio: 'todos' },
    ],
    dibujo: val => {
      const frase = { etiqueta: 'Resumen', t: `${QUIEN2[val.q]} fue al taller de lectura, y ${PASO2[val.p]}.` };
      const ev = val.q === 'todo' ? ['s1'] : val.p === 'todos' ? ['s3'] : val.p === 'nadie' ? ['s2'] : ['s1', 's2'];
      return { datos: figTx(TALLER, 's', frase), estado: Object.assign(marcar(ev, 'i'), { marcas: Object.assign(Object.fromEntries(ev.map(i => [i, 'i'])), { frase: fiel2(val) ? 'f' : 'o' }) }) };
    },
    lectura: val => {
      if (val.q === 'todo') return [prop('«Todo 2.º»'), ': la 1 dice que fueron 30 de 120.'];
      if (val.p === 'todos') return [prop('«Todos avanzaron»'), ': la 3 dice que algunos no.'];
      if (val.p === 'nadie') return [prop('«Nadie avanzó»'), ': la 2 dice que la mayoría sí.'];
      return [justo('Lo mismo'), ': habla de los mismos alumnos, con el mismo alcance.'];
    },
    minimo: 3,
  };

  // La predicción: «no todas» no es «ninguna». El juego no mostró una negación de «todos».
  const PAPAS = T('Papas nativas', ['folleto', 'Folleto de la feria agropecuaria', 'la asociación de productores', 'los visitantes'], [
    'En las chacras de Puno se siembran más de cien variedades de papa nativa.',
    'No todas resisten la helada.',
    'La papa amarga sí la resiste; por eso se siembra en las partes más altas.',
  ]);
  const P2 = Q(PAPAS, 'Algunas papas nativas resisten la helada, entre ellas la amarga.',
    'la 2 dice que no todas resisten, y la 3 nombra una que sí: algunas resisten, como dice el resumen.', [
      ['neg', 'Ninguna papa nativa resiste la helada de las partes altas.', '«no todas» no es «ninguna»: la 3 dice que la papa amarga sí resiste.'],
      ['gen', 'Las papas nativas de Puno siempre resisten la helada.', 'la 2 dice lo contrario: no todas la resisten.'],
      ['agr', 'La papa amarga resiste la helada y es la más rica de todas.', 'el folleto no dice nada del sabor de la papa amarga.'],
    ]);

  const RES_2 = [
    [Q(T('Miel de Sandia', ['folleto', 'Folleto de la feria de Juliaca', 'la cooperativa de Sandia', 'los visitantes'], [
      'En Sandia, varias familias crían abejas.', 'Casi toda la miel se vende en la feria de Juliaca.', 'Una parte se guarda para la casa.',
    ]), 'Varias familias de Sandia crían abejas; casi toda la miel va a Juliaca.',
    'habla de varias familias, no de todas, y de casi toda la miel, como el folleto.', [
      ['gen', 'Todas las familias de Sandia crían abejas y venden miel.', 'el folleto dice «varias familias», no todas.'],
      ['neg', 'Las familias de Sandia no guardan nada de miel para la casa.', 'la 3 dice que una parte sí se guarda.'],
      ['det', 'Una parte de la miel se guarda para la casa.', 'es cierto, pero es solo la 3: no dice quiénes crían abejas ni adónde va casi toda la miel. Un resumen fiel dice lo esencial de todo el texto.'],
      ['agr', 'Varias familias de Sandia crían abejas, y su miel es la mejor de Juliaca.', 'el folleto no compara la miel con otras.'],
    ]), 'A'],
    [Q(T('Bibliotecas de aula', ['mural', 'Periódico mural del colegio', 'el municipio escolar', 'todo el colegio'], [
      'Este año, 14 de las 20 aulas armaron su biblioteca.', 'Las demás la tendrán en agosto, si llegan los libros.',
    ]), 'Catorce de veinte aulas tienen biblioteca; el resto, en agosto, si llegan libros.',
    'dice cuántas aulas la tienen y conserva el «si llegan los libros»: las demás la tendrían, no es seguro.', [
      ['cer', 'Ya tienen biblioteca catorce aulas; las demás la tendrán seguro en agosto próximo.', 'el texto dice «si llegan los libros»: no es seguro.'],
      ['gen', 'Todas las aulas del colegio ya armaron su biblioteca este año.', 'fueron 14 de 20, no todas.'],
      ['neg', 'Ninguna aula tendrá biblioteca si no llegan los libros.', 'ya hay 14 aulas que la tienen.'],
      ['amp', 'El periódico mural habla de libros y de aulas.', 'es tan general que no dice nada de lo que pasó.'],
    ]), 'C'],
    [Q(T('El granizo y las habas', ['folleto', 'Folleto de la agencia agraria', 'la agencia agraria', 'los agricultores'], [
      'El granizo puede dañar los cultivos de habas.', 'No siempre los daña: depende del tamaño del grano.',
    ]), 'Las habas a veces sufren con el granizo, según el tamaño del grano.',
    'dice «puede», como el folleto, y conserva de qué depende.', [
      ['cer', 'Cuando cae granizo, daña seguro las habas.', 'el folleto dice que puede dañarlas, no que las dañe seguro.'],
      ['gen', 'Todo granizo, de grano grande o chico, daña los cultivos de habas.', 'la 2 dice que no siempre: depende del grano.'],
      ['neg', 'El granizo nunca daña los cultivos de habas, sea cual sea el grano.', 'la 1 dice que sí puede dañarlos.'],
      ['det', 'Los granos de granizo son de distintos tamaños.', 'es un detalle: no dice qué le pasa a las habas.'],
    ]), 'D'],
    [Q(T('El tren a Cusco', ['cartel', 'Estación de tren de Puno', 'la empresa del tren', 'los pasajeros'], [
      'El tren de Puno a Cusco sale tres veces por semana.', 'En temporada alta, a veces sale a diario.',
    ]), 'Son tres viajes por semana; en meses de turistas, a veces diario.',
    'conserva las dos frecuencias y el «a veces».', [
      ['gen', 'El tren de Puno a Cusco sale todos los días del año, sin falta.', 'sale tres veces por semana; a diario, solo a veces.'],
      ['cer', 'En temporada alta, el tren saldrá seguro todos los días.', 'el cartel dice «a veces», no «seguro».'],
      ['amp', 'Hay un tren que va de Puno a Cusco.', 'es tan general que no dice cuándo sale.'],
      ['agr', 'El tren sale tres veces por semana y es muy caro.', 'el cartel no dice nada del precio.'],
    ]), 'E'],
  ];
  const AHORA_2 = [
    Q(T('Ovejas de Capachica', ['folleto', 'Folleto del municipio de Capachica', 'el municipio', 'los visitantes'], [
      'La mayoría de las familias de Capachica cría ovejas.', 'Pocas tienen más de veinte.',
    ]), 'La mayoría cría ovejas; pocas tienen más de veinte.', 'conserva «la mayoría» y «pocas», como el folleto.', [
      ['gen', 'Todas las familias de Capachica crían ovejas, y cada una tiene más de veinte.', 'cría ovejas la mayoría, y pocas tienen más de veinte.'],
      ['neg', 'Ninguna de las familias de Capachica tiene más de veinte ovejas.', '«pocas» no es «ninguna»: algunas sí tienen más.'],
      ['agr', 'La mayoría de las familias cría ovejas y vende su lana en Puno.', 'el folleto no dice nada de la lana.'],
    ]),
    Q(T('Examen de inglés', ['mensaje', 'Grupo de 4.º A', 'la profesora Nora', ''], [
      'El examen de inglés puede moverse al martes.', 'Lo confirmo mañana.',
    ]), 'El examen de inglés puede moverse al martes; se confirma mañana.', 'dice «puede», como el mensaje: todavía no es seguro.', [
      ['cer', 'El examen de inglés se moverá al martes, seguro; lo confirmo mañana.', 'el mensaje dice «puede»: falta confirmarlo.'],
      ['neg', 'El examen de inglés no se tomará nunca, ni el martes ni otro día.', 'el mensaje habla de moverlo, no de quitarlo.'],
      ['agr', 'El examen de inglés pasa al martes porque la profesora Nora viaja.', 'el mensaje no dice por qué.'],
    ]),
    Q(T('Cuyes y humedad', ['folleto', 'Folleto de la agencia agraria', 'la agencia agraria', 'los criadores'], [
      'Muchos cuyes se enferman si duermen en piso húmedo.', 'Una cama de paja seca los protege.',
    ]), 'Muchos cuyes se enferman con la humedad; la paja seca los cuida.', 'dice «muchos», como el folleto, y conserva qué los protege.', [
      ['gen', 'Todos los cuyes se enferman si duermen en piso húmedo.', 'el folleto dice «muchos», no todos.'],
      ['cer', 'Con paja seca, un cuy nunca se enferma.', 'la paja los protege, pero el folleto no dice que nunca se enfermen.'],
      ['det', 'Los cuyes duermen sobre una cama de paja.', 'no dice el riesgo del piso húmedo.'],
    ]),
    Q(T('Torneo de ajedrez', ['mural', 'Mural del patio', 'el club de ajedrez', 'los alumnos'], [
      'Pueden inscribirse los alumnos de 1.º a 3.º.', 'Si sobran cupos, también los de 4.º.',
    ]), 'De primero a tercero se inscriben; los de cuarto, si sobran cupos.', 'conserva quiénes y la condición de los de 4.º.', [
      ['gen', 'Todos los alumnos del colegio pueden inscribirse en el torneo.', 'solo de 1.º a 3.º, y los de 4.º si sobran cupos.'],
      ['neg', 'Los de 4.º nunca pueden inscribirse, aunque sobren cupos.', 'sí pueden, si sobran cupos.'],
      ['agr', 'Se inscriben de 1.º a 3.º, y el ganador va a Lima.', 'el mural no dice nada de un viaje.'],
    ]),
    Q(T('Trigo y sequía', ['folleto', 'Folleto de la agencia agraria', 'la agencia agraria', 'los agricultores'], [
      'En años secos, el trigo de la zona puede rendir la mitad.', 'En años normales rinde bien.',
    ]), 'Sin lluvias, el trigo puede dar la mitad; con lluvia normal, rinde bien.', 'conserva el «puede» y la diferencia entre años secos y normales.', [
      ['cer', 'En años secos, el trigo de toda la zona rendirá, seguro, apenas la mitad.', 'el folleto dice «puede», no «seguro».'],
      ['gen', 'El trigo de la zona siempre rinde la mitad.', 'solo en años secos, y no siempre: «puede».'],
      ['amp', 'En la zona hay años secos y años normales.', 'es tan general que no dice nada del trigo.'],
    ]),
    Q(T('Libros sin internet', ['mensaje', 'Grupo de 5.º B', 'la tutora', ''], [
      'Algunos libros de la biblioteca virtual se pueden leer sin internet.', 'Hay que descargarlos antes.',
    ]), 'Algunos libros virtuales se leen sin internet, si se descargan antes.', 'dice «algunos» y conserva la condición de descargarlos.', [
      ['gen', 'Todos los libros de la biblioteca virtual se pueden leer sin internet.', 'el mensaje dice «algunos», no todos.'],
      ['neg', 'Ningún libro de la biblioteca virtual se lee sin internet.', 'algunos sí se leen, si se descargan.'],
      ['agr', 'Algunos libros se leen sin internet, si se pagan antes.', 'el mensaje no pide pagar: pide descargarlos antes.'],
    ]),
  ];

  const L1_2 = [
    [Q(T('Campaña de abrigo', ['mural', 'Periódico mural del colegio', 'el municipio escolar', 'todo el colegio'], [
      'Juntamos 80 frazadas para la escuela de Cojata.', 'Casi todas se entregaron en junio; las demás, en julio.',
    ]), 'Se juntaron 80 frazadas para Cojata; la mayoría se entregó en junio.', '«casi todas» es la mayoría, y el resumen no dice que fueran todas.', [
      ['bor', 'Las 80 frazadas para Cojata se entregaron en junio.', 'borra el «casi»: las demás se entregaron en julio.'],
    ], 'mayoría'), 'c'],
    [Q(T('Heladas de julio', ['folleto', 'Folleto de la agencia agraria', 'la agencia agraria', 'los agricultores'], [
      'En julio puede haber heladas fuertes en la puna.', 'Cubran los cultivos en las noches despejadas.',
    ]), 'En julio puede helar fuerte en la puna: cubran los cultivos las noches despejadas.', 'conserva el «puede» y el pedido.', [
      ['cer', 'En julio habrá seguro heladas fuertes: cubran los cultivos.', '«puede haber» no es «habrá seguro»: el folleto habla de una posibilidad.'],
    ]), 'cer'],
    [Q(T('Encuesta del aula', ['mural', 'Mural del aula de 5.º C', 'el comité de aula', 'los alumnos'], [
      'De 30 alumnos, 12 prefieren estudiar en la tarde.', 'Los otros 18, en la mañana.',
    ]), 'De 30 alumnos, 12 prefieren estudiar en la tarde y 18, en la mañana.', 'conserva las dos cifras.', [
      ['gen', 'Todos los alumnos de 5.º C prefieren estudiar en la tarde.', 'solo 12 de 30 lo prefieren: la mayoría prefiere la mañana.'],
    ]), 'gen'],
    [Q(T('Quinua de la puna', ['cartel', 'Feria de Yunguyo', 'la cooperativa', 'los visitantes'], [
      'La quinua crece bien en la puna.', 'Algunas variedades aguantan heladas de hasta cuatro grados bajo cero.',
    ]), 'Quinua: crece bien en la puna; algunas variedades aguantan hasta cuatro grados bajo cero.', 'dice «algunas», como el cartel, y conserva hasta cuánto frío aguantan.', [
      ['gen', 'Todas las variedades de quinua aguantan cuatro grados bajo cero.', 'el cartel dice «algunas variedades».'],
    ]), 'c'],
    [Q(T('El bus escolar', ['mensaje', 'Grupo de padres de 1.º B', 'el chofer don Mario', ''], [
      'El bus a veces se demora por el tráfico de la avenida.', 'Si a las 7:10 no pasó, avísenme.',
    ]), 'A veces el bus se demora; si a las 7:10 no pasó, avisen.', 'conserva el «a veces» y el pedido.', [
      ['neg', 'El bus nunca se demora; si a las 7:10 no pasó, avisen.', 'el mensaje dice que a veces se demora; «nunca» dice lo contrario.'],
    ]), 'neg'],
  ];
  const L2_2 = [
    Q(T('Leer en casa', ['mural', 'Mural del colegio', 'la profesora Inés', 'los padres'], [
      'En la encuesta, la mitad de los padres dijo que lee con sus hijos.', 'Pocos lo hacen todos los días.',
    ]), 'La mitad de los padres dice que lee con sus hijos; pocos, a diario.', 'conserva «la mitad» y «pocos», y que es lo que dijeron en la encuesta.', [
      ['gen', 'Los padres del colegio siempre leen con sus hijos, todos los días en casa.', 'es la mitad, y pocos lo hacen a diario.'],
      ['neg', 'Casi ningún padre del colegio lee con sus hijos.', 'la mitad sí lee con sus hijos.'],
    ]),
    Q(T('Lechugas del huerto', ['folleto', 'Folleto del club de Ciencias', 'el club de Ciencias', 'los alumnos'], [
      'Las lechugas del huerto pueden crecer sin invernadero en verano.', 'En invierno, la helada suele quemarlas.',
    ]), 'En verano pueden crecer al aire libre; en invierno, el frío suele dañarlas.', 'conserva el «pueden» del verano y el «suele» del invierno.', [
      ['cer', 'En verano, las lechugas crecerán seguro sin invernadero.', 'el folleto dice «pueden», no «seguro».'],
      ['gen', 'Las lechugas del huerto crecen sin invernadero en todas las estaciones del año.', 'en invierno, la helada suele quemarlas.'],
    ]),
    Q(T('Peces del Titicaca', ['folleto', 'Folleto del museo de Puno', 'el museo', 'los visitantes'], [
      'En el lago Titicaca viven muchas especies de peces.', 'Algunas, como la boga, ya casi no se encuentran.',
    ]), 'En el Titicaca viven muchos peces; algunos, como la boga, escasean.', 'conserva «muchas especies» y «algunas»; «casi no se encuentran» es escasear.', [
      ['neg', 'En el lago Titicaca ya no se encuentra ninguna boga en ninguna parte.', '«casi no» no es «ninguna»: todavía se encuentran algunas.'],
      ['gen', 'Todos los peces del Titicaca casi desaparecieron, como la boga.', 'solo algunas especies, no todas.'],
    ]),
    Q(T('Notas de Matemática', ['mensaje', 'Grupo de padres de 5.º A', 'la tutora', ''], [
      'En Matemática, 25 de los 32 alumnos aprobaron el bimestre.', 'Los demás pueden recuperar en enero.',
    ]), '25 de 32 pasaron Matemática; los otros pueden recuperar en enero.', 'conserva la cifra y el «pueden».', [
      ['cer', 'Aprobaron 25 de 32, y los demás recuperarán seguro en enero.', 'el mensaje dice que pueden recuperar, no que lo harán seguro.'],
      ['gen', 'Todos los alumnos de 5.º A aprobaron Matemática este bimestre, sin excepción.', 'aprobaron 25 de 32, no todos.'],
    ]),
    Q(T('El puente colgante', ['cartel', 'Orilla del río Ramis', 'la municipalidad', 'quien cruza'], [
      'El puente colgante soporta hasta diez personas a la vez.', 'Los niños cruzan con un adulto.',
    ]), 'El puente resiste hasta diez personas juntas; niños, con un adulto.', 'conserva el límite de diez y la condición de los niños.', [
      ['gen', 'Todos pueden cruzar el puente colgante a la vez, cuantos quieran, sin límite.', 'el cartel pone un límite: diez personas a la vez.'],
      ['agr', 'El puente colgante soporta diez personas a la vez y lo hizo la comunidad.', 'el cartel no dice quién lo construyó.'],
    ]),
  ];
  const L3_2 = [
    Q(T('Alpacas de Paratía', ['folleto', 'Folleto de la cooperativa de Paratía', 'la cooperativa', 'los visitantes'], [
      'En Paratía, muchas familias crían alpacas.', 'La mayoría vende la fibra a la cooperativa.', 'Unas pocas la tejen en casa y venden chompas.',
    ]), 'Muchas familias de Paratía crían alpacas; la mayor parte vende fibra a la cooperativa.',
    'conserva «muchas» y «la mayoría»; las pocas que tejen son un detalle.', [
      ['gen', 'Todas las familias de Paratía crían alpacas y venden su fibra a la cooperativa.', 'el folleto dice «muchas familias», no todas.'],
      ['neg', 'Ninguna familia de Paratía teje en casa la fibra de alpaca.', 'unas pocas sí la tejen.'],
      ['det', 'Unas pocas familias tejen chompas en casa con la fibra.', 'es lo que hacen unas pocas: deja fuera a la mayoría.'],
      ['agr', 'Las familias de Paratía venden su fibra a buen precio.', 'el folleto no dice nada del precio.'],
    ]),
    Q(T('Lluvias de enero', ['folleto', 'Folleto de la agencia agraria', 'la agencia agraria', 'los agricultores'], [
      'En enero suele llover casi todas las tardes en el altiplano.', 'Algunos años, la lluvia se atrasa hasta febrero.', 'En esas tardes, el cielo se pone muy oscuro.',
    ]), 'En enero suele llover casi a diario, aunque algunos años se atrasa.',
    'conserva el «suele», el «casi» y los años en que se atrasa.', [
      ['gen', 'En el altiplano, enero siempre trae lluvia por las tardes, sin atrasarse nunca.', 'algunos años la lluvia se atrasa hasta febrero.'],
      ['neg', 'En el altiplano nunca llueve en enero, sino en febrero.', 'casi todas las tardes de enero llueve; solo algunos años se atrasa.'],
      ['det', 'En enero, el cielo del altiplano se pone muy oscuro en las tardes.', 'es un detalle: no dice cuándo suele llover ni que a veces se atrasa.'],
      ['agr', 'En enero llueve casi todas las tardes y cae granizo.', 'el folleto no habla de granizo.'],
    ]),
    Q(T('El celular en clase', ['mural', 'Mural del patio', 'la dirección', 'los alumnos'], [
      'En clase, el celular se usa solo si el profesor lo pide.', 'En el recreo se puede usar.', 'Algunos profesores lo piden para buscar palabras.',
    ]), 'En clase, el celular va solo si el profesor lo pide; en recreo, libre.',
    'conserva la condición de la clase y la libertad del recreo.', [
      ['neg', 'En el colegio nunca se puede usar el celular.', 'en el recreo se puede, y en clase, si el profesor lo pide.'],
      ['gen', 'Todos los profesores piden el celular para buscar palabras.', 'el mural dice «algunos profesores».'],
      ['det', 'Algunos profesores piden el celular para buscar palabras.', 'es un detalle: no dice la regla de la clase ni la del recreo.'],
      ['agr', 'En clase se usa si el profesor lo pide; en el recreo se guarda.', 'el mural dice que en el recreo sí se puede usar.'],
    ]),
    Q(T('Cómo llegan al colegio', ['mural', 'Periódico mural del colegio', 'el municipio escolar', 'todo el colegio'], [
      'Una encuesta en el colegio preguntó cómo llegan los alumnos.', 'Uno de cada cinco viene en bicicleta.', 'La mayoría camina.',
    ]), 'Uno de cada cinco alumnos llega pedaleando; la mayoría va a pie.',
    'conserva «uno de cada cinco» y «la mayoría».', [
      ['gen', 'Los alumnos del colegio vienen en bicicleta todos los días, sin excepción.', 'es uno de cada cinco, no todos.'],
      ['neg', 'Ningún alumno del colegio viene en bicicleta.', 'uno de cada cinco sí viene en bicicleta.'],
      ['amp', 'Una encuesta del colegio habló sobre los alumnos.', 'es tan general que no dice qué encontró.'],
      ['agr', 'Uno de cada cinco viene en bicicleta, porque viven lejos.', 'la encuesta no dice por qué.'],
    ]),
    Q(T('Sal yodada', ['folleto', 'Folleto de la posta', 'la posta', 'las familias'], [
      'La sal yodada ayuda a prevenir el bocio.', 'No cura todas las enfermedades de la tiroides.', 'Se compra en cualquier tienda.',
    ]), 'La sal yodada ayuda a prevenir el bocio, pero no cura cualquier mal tiroideo.',
    'conserva el «ayuda» y el límite de la 2.', [
      ['gen', 'La sal yodada siempre cura los males de la tiroides.', 'la 2 dice que no cura todas las enfermedades de la tiroides.'],
      ['cer', 'Con sal yodada, seguro nadie tiene bocio.', 'el folleto dice que ayuda a prevenirlo, no que lo evite seguro.'],
      ['neg', 'La sal yodada no sirve contra ninguna enfermedad de la tiroides, tampoco el bocio.', 'sí ayuda a prevenir el bocio.'],
      ['det', 'La sal yodada se compra en cualquier tienda.', 'es un detalle: no dice para qué sirve.'],
    ]),
  ];

  // «En el mundo» de la idea 2. Verificado (3 dic, búsqueda web): en los Censos Nacionales 2017 del INEI, la pregunta
  // de lengua materna («el idioma o lengua con el que aprendió a hablar en su niñez») se hizo a la población de 5 años
  // o más; las cifras difundidas son quechua 13,9 %, castellano 82,6 %, aimara 1,7 % (citadas por El Comercio y la UDEP;
  // la página del INEI no se pudo abrir desde la sesión: se dice con cautela).
  const MUNDO_2 = {
    hecho: 'El censo preguntó por una sola lengua materna',
    parrafos: [
      'En el censo de 2017, el INEI preguntó a cada persona de cinco años o más con qué idioma aprendió a hablar en su niñez. Según las cifras que se difundieron, el 13,9 % respondió quechua, el 82,6 % respondió castellano y el 1,7 % respondió aimara.',
      'Cada persona marcaba una sola lengua, la de su niñez. Esa cifra no cuenta a quienes aprendieron el quechua después, en la escuela, en el trabajo o con sus abuelos.',
    ],
    pregunta: {
      texto: 'Un afiche resume el censo así: «Solo el 13,9 % de los peruanos habla quechua». ¿Es fiel?',
      opciones: [
        { id: 'c', texto: 'No: el censo contó la lengua de la niñez, no quién la habla', correcta: true },
        { id: 'e1', texto: 'Sí: copia la misma cifra que dio el censo nacional de 2017', error: 'RV5', siFuera: 'Es cierto que la cifra es la misma, pero dice otra cosa: el censo contó con qué lengua se aprendió a hablar, no a todos los que hablan quechua.' },
        { id: 'e2', texto: 'No: el censo dice que nadie habla quechua', error: 'RV10', siFuera: 'Bien que dudaste del afiche, pero no tanto: el 13,9 % dijo que el quechua es su lengua de la niñez, y eso no es «nadie».' },
      ],
      porque: 'Quienes aprendieron el quechua después también lo hablan. El afiche cambia de qué habla la cifra: de la lengua de la niñez a todos los que hablan quechua.',
    },
    fuente: 'INEI, Censos Nacionales 2017, pregunta de lengua materna (cifras citadas por El Comercio y la Universidad de Piura).',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['A', 'C', 'B', 'A', 'C'], ['B', 'C', 'D', 'E', 'A'], 10, RES_2, AHORA_2);
  const alcance = {
    id: 'alcance',
    titulo: 'Resumir sin cambiar el alcance',
    pregunta: '¿Cómo se resume sin decir más ni menos que el texto?',
    temas: ['Resumen literal'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La nota del taller', texto: 'La profesora Inés escribió esta nota para los padres de 2.º y la pegó en el mural del colegio. Cuenta cuántos alumnos fueron al taller de lectura y qué pasó con ellos.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ q: 'todo', p: 'todos' }) },
        { titulo: 'El alcance de una frase', texto: 'El alcance de una frase es de cuántos habla y con cuánta seguridad: «algunos», «la mayoría», «todos»; «puede», «a veces», «siempre». Dos frases con casi las mismas palabras y distinto alcance dicen cosas distintas.' },
        { titulo: 'Qué mirar al jugar', texto: 'Arma un resumen con los dos controles. La tarjeta de abajo muestra el resumen que armaste, y la lectura lo compara con la oración de la nota que toca.' },
      ],
    },
    actividad: 'Armar un resumen de la nota del taller y compararlo con lo que dice.',
    aprendizaje: 'Un resumen fiel habla de los mismos y con la misma seguridad: no cambia «algunos» por «todos» ni «puede» por «siempre».',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, 'Un folleto de la feria habla de las papas nativas. ¿Qué resumen es fiel al texto?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c2', 'c3'], 'i'), 'Coincide: «no todas» más «la amarga sí» da «algunas».'),
    mira: {
      haz: ['Lee la 3', 'Prueba «todas» y «ninguna»', 'Escribe el resumen fiel'],
      datos: figTx(PAPAS),
      voz: 'Mira cuántas papas cubre cada oración.',
      pasos: [
        { estado: marcar(['s2'], 'i', { nuevo: ['s2'] }), texto: '«No todas» no quiere decir «ninguna»: dice que hay algunas que no resisten la helada.',
          ecuacion: [cubre('no todas'), ' = algunas no'] },
        { estado: marcar(['s2', 's3'], 'i', { nuevo: ['s3'] }), texto: 'La 3 nombra una que sí resiste: la papa amarga. Entonces, hay algunas que sí.',
          ecuacion: [cubre('la amarga sí'), ' → algunas sí'] },
        { estado: marcar(['s2', 's3'], 'i'), texto: '«Todas resisten» contradice la 2; «ninguna resiste» contradice la 3. Las dos cambian el alcance del folleto.',
          ecuacion: [prop('todas'), ' o ', prop('ninguna'), ': otro alcance'] },
        { estado: marcar(['s2', 's3'], 'i'), texto: 'El resumen fiel habla de algunas, como el folleto, y nombra a la amarga: «Algunas papas nativas resisten la helada, entre ellas la amarga».',
          ecuacion: [justo('algunas'), ': el mismo alcance'] },
      ],
    },
    regla: {
      texto: 'Un resumen fiel conserva el alcance de lo que resume: habla de los mismos (algunos, la mayoría, todos) y con la misma seguridad (puede, a veces, siempre). Cambiar «algunos» por «todos» es generalizar de más; cambiar «no todos» por «ninguno» o «puede» por «seguro» también es decir otra cosa.',
      ecuacion: [cubre('alcance del texto'), ' = ', justo('alcance del resumen')],
      voz: 'Antes de elegir, pregunta: ¿de cuántos habla?, ¿qué tan seguro?',
      condicion: 'el resumen habla de los mismos que el texto, con la misma seguridad, y no agrega nada.',
      dibujo: fig(figTx(PAPAS), marcar(['s2', 's3'], 'i')),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: decir lo mismo con otras palabras (conserva su id; Predice nueva) ----------
  // Parafrasear es cambiar las palabras o el orden y conservar lo que el original dice: quién hace qué, a quién,
  // cuánto y cuándo. No agrega, no quita y no invierte. Repetir las palabras no basta si cambia quién hace qué.
  const I3 = {
    id: 'parafrasis', preg: '¿Qué versión dice lo mismo con otras palabras?', juzga: '¿esta versión dice lo mismo? ¿Por qué?', etq: 'Versión',
    si: 'dice lo mismo', vozAhora: 'Otra oración. ¿Quién hace qué, en cada versión?',
    pide: 'Piden la paráfrasis: hay que hacerle las mismas preguntas al original y a cada versión, y ver cuál responde igual.',
    reglaCorta: 'Una paráfrasis cambia las palabras o el orden, pero conserva quién hace qué, a quién, dónde, cuánto y cuándo; no agrega, no quita ni invierte.',
    datos: ['Paráfrasis: lo que dice un texto, contado con otras palabras.', 'Original: el texto del que sale la paráfrasis.'],
  };

  // El juego: el mensaje de la tutora en el grupo de padres, y debajo una mamá que lo repite con sus palabras.
  const TUTORA = ['Rosa no vino hoy porque tiene fiebre.', 'Mañana su mamá pasará a recoger la tarea.'];
  // Cada versión: quién la escribe y sus dos partes, con lo que hace cada parte con el original.
  const VERS3 = {
    A: { de: 'la mamá de Luis', o: [['Rosa faltó hoy: está con fiebre.', 'igual'], ['Su mamá vendrá mañana por la tarea.', 'igual']] },
    B: { de: 'la mamá de Ana', o: [['Rosa faltó hoy: está con fiebre.', 'igual'], ['Su mamá vendrá mañana por la tarea, porque Rosa faltará toda la semana.', 'agrega']] },
    C: { de: 'el papá de Kevin', o: [['Rosa faltó hoy.', 'quita'], ['Su mamá vendrá mañana por la tarea.', 'igual']] },
    D: { de: 'la mamá de Sara', o: [['La fiebre de su mamá hizo faltar a Rosa.', 'invierte'], ['Su mamá vendrá mañana por la tarea.', 'igual']] },
  };
  const figChat3 = v => ({ soporte: 'mensaje', lugar: 'Grupo de padres de 3.º A', hojas: [
    { id: 'k0', de: 'la tutora', oraciones: TUTORA.map((t, k) => ({ id: `s${k + 1}`, t })) },
    { id: 'k1', de: VERS3[v].de, oraciones: VERS3[v].o.map(([t], k) => ({ id: `v${k + 1}`, t })) },
  ] });
  const LEE3 = {
    igual: k => [cubre(`La ${k}`), ' dice lo mismo que la tutora, con otras palabras.'],
    agrega: () => [prop('Agrega'), ': la tutora no dice cuántos días faltará Rosa.'],
    quita: () => [prop('Quita'), ': la tutora dice por qué faltó Rosa.'],
    invierte: () => [prop('Invierte'), ': la fiebre es de Rosa, no de su mamá.'],
  };
  const JUEGO_3 = {
    consigna: 'La tutora contó por qué faltó Rosa. Cuatro padres lo repiten con sus palabras, uno por versión. Cambia de versión y toca una parte.',
    mision: { texto: 'Busca la versión que agrega algo, y toca la parte que lo agrega.', logrado: val => val.v === 'B' && !val.p1 && val.p2 === 1,
      bien: 'La B: la tutora no dijo cuántos días faltará Rosa.' },
    voz: 'Compara cada parte con el mensaje de la tutora.',
    leyenda: [{ s: cubre('turquesa'), t: 'dice lo mismo que la tutora' }, { s: prop('naranja'), t: 'cambia algo del mensaje' }],
    controles: [
      { id: 'v', etiqueta: 'Versión', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'A' },
      { id: 'p1', etiqueta: 'Parte 1', opciones: [{ valor: 0, texto: 'sin tocar' }, { valor: 1, texto: 'tocada' }], inicio: 0 },
      { id: 'p2', etiqueta: 'Parte 2', opciones: [{ valor: 0, texto: 'sin tocar' }, { valor: 1, texto: 'tocada' }], inicio: 0 },
    ],
    dibujo: val => {
      const ks = [1, 2].filter(k => val[`p${k}`]), m = {};
      if (ks.length === 1) { const k = ks[0], h = VERS3[val.v].o[k - 1][1]; m[`v${k}`] = h === 'igual' ? 'i' : 'o'; m[`s${k}`] = 'i'; }
      return { datos: Object.assign({ toques: { v1: 'p1', v2: 'p2' } }, figChat3(val.v)), estado: { marcas: m, fondo: true, senal: ks.map(k => `v${k}`) } };
    },
    lectura: val => {
      const ks = [1, 2].filter(k => val[`p${k}`]);
      if (!ks.length) return ['Toca la parte de la versión que cambia algo, si la hay.'];
      if (ks.length > 1) return ['Toca una sola parte a la vez.'];
      return LEE3[VERS3[val.v].o[ks[0] - 1][1]](ks[0]);
    },
    minimo: 3,
  };

  // La predicción: la versión que repite casi todas las palabras cambia quién ganó.
  const AJEDREZ = T('La final de ajedrez', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
    'El club de ajedrez del colegio le ganó al equipo de Juliaca en la final regional.',
  ]);
  const P3 = Q(AJEDREZ, 'En la final regional, Juliaca perdió ante el club del colegio.',
    'cambia el orden y las palabras, pero el que gana sigue siendo el club del colegio, y la final sigue siendo la regional.', [
      ['inv', 'El equipo de Juliaca le ganó al club del colegio en la final.', 'con casi las mismas palabras cambia quién ganó: en el original gana el club del colegio.'],
      ['agr', 'El club de ajedrez ganó la final regional sin perder ninguna partida.', 'el original no dice cuántas partidas se perdieron.'],
      ['gen', 'El club de ajedrez del colegio siempre gana las finales regionales.', 'el original habla de una final, no de todas.'],
    ]);

  const RES_3 = [
    [Q(T('Campaña de reciclaje', ['mural', 'Mural del patio', 'el municipio escolar', 'todo el colegio'], [
      'El aula que junte más botellas ganará una pelota de vóley.',
    ]), 'Una pelota de vóley será el premio del aula que reúna más botellas.',
    'cambia el orden y las palabras, pero dice lo mismo: qué aula gana y qué gana.', [
      ['inv', 'El aula que gane una pelota de vóley será la que juntará más botellas.', 'da vuelta el orden: en el original, primero se juntan botellas y después se gana.'],
      ['agr', 'El aula que junte más botellas ganará una pelota y un trofeo.', 'el original no habla de un trofeo.'],
      ['gen', 'Todas las aulas que junten botellas ganarán una pelota.', 'gana solo el aula que junte más.'],
      ['una', 'Las aulas juntarán botellas en la campaña.', 'quita el premio: no dice qué gana el aula que junte más.'],
    ]), 'A'],
    [Q(T('Visita del dentista', ['mensaje', 'Grupo de padres del colegio', 'la directora', ''], [
      'El dentista vendrá el jueves, pero solo revisará a los de primaria.',
    ]), 'El jueves viene el dentista, y revisará solo a los de primaria.',
    'dice lo mismo con otras palabras: viene el jueves y revisa a los de primaria, a nadie más.', [
      ['inv', 'El dentista vendrá el jueves al colegio, pero solo revisará a los de secundaria.', 'cambia a quiénes revisa: en el original, a los de primaria.'],
      ['gen', 'El dentista revisará el jueves a todos los alumnos del colegio.', 'el original dice que solo revisará a los de primaria.'],
      ['agr', 'El dentista vendrá el jueves a sacar muelas a los de primaria.', 'el original dice que revisará, no que sacará muelas.'],
      ['una', 'El dentista vendrá al colegio el jueves.', 'quita a quiénes revisará.'],
    ]), 'B'],
    [Q(T('Reglas del bus', ['cartel', 'Dentro del bus de la línea 5', 'la empresa de transporte', 'los pasajeros'], [
      'Los pasajeros no deben hablar con el chofer mientras maneja.',
    ]), 'Mientras el chofer maneja, no se le debe hablar.',
    'cambia el orden y las palabras; quién no habla con quién y cuándo siguen iguales.', [
      ['inv', 'El chofer no debe hablar con los pasajeros mientras maneja.', 'cambia quién no debe hablar: en el original, los pasajeros.'],
      ['gen', 'Los pasajeros nunca deben hablar con el chofer del bus.', 'el original dice «mientras maneja», no «nunca».'],
      ['agr', 'No se habla con el chofer mientras maneja, o hay multa.', 'el original no dice nada de multas.'],
      ['amp', 'Hay reglas para los pasajeros del bus.', 'es tan general que no dice cuál es la regla.'],
    ]), 'D'],
    [Q(T('La mejor marca de Wilma', ['mural', 'Periódico mural del colegio', 'el club de atletismo', 'todo el colegio'], [
      'Wilma corrió los cien metros en trece segundos, su mejor tiempo del año.',
    ]), 'Su mejor marca del año la hizo Wilma: trece segundos en cien metros.',
    'cambia el orden y las palabras; la distancia, el tiempo y que es su mejor marca siguen iguales.', [
      ['inv', 'Wilma corrió los trece metros en cien segundos, su mejor tiempo.', 'cambia de lugar los números: eran cien metros en trece segundos.'],
      ['agr', 'Wilma corrió los cien metros en trece segundos y ganó la medalla de oro.', 'el original no dice que ganara una medalla.'],
      ['gen', 'Wilma siempre corre los cien metros en trece segundos.', 'el original dice que fue su mejor tiempo, no lo de siempre.'],
      ['una', 'Wilma corrió los cien metros este año.', 'quita el tiempo y que fue su mejor marca.'],
    ]), 'E'],
  ];
  const AHORA_3 = [
    Q(T('Vaso de leche', ['cartel', 'Local del vaso de leche', 'el comité', 'las familias'], [
      'El vaso de leche se reparte a los niños menores de seis años.',
    ]), 'A los niños menores de seis años se les reparte el vaso de leche.', 'cambia el orden de las palabras; a quién se reparte sigue igual.', [
      ['gen', 'El vaso de leche es para todos los niños.', 'el original dice que es para los menores de seis años.'],
      ['agr', 'El vaso de leche se reparte en la tarde.', 'el original no dice a qué hora.'],
      ['inv', 'Los menores de seis años son los que reparten la leche.', 'cambia quién hace qué: los niños lo reciben, no lo reparten.'],
    ]),
    Q(T('Práctica de vóley', ['mensaje', 'Grupo del equipo de vóley', 'la profesora Elsa', ''], [
      'La práctica de vóley se suspende si llueve.',
    ]), 'Si llueve, no hay práctica de vóley.', 'cambia el orden y las palabras; la condición sigue igual.', [
      ['inv', 'La práctica de vóley se hace solo si llueve.', 'da vuelta la condición: si llueve, no hay práctica.'],
      ['neg', 'La práctica de vóley ya no se hará nunca.', 'el original solo la suspende los días que llueva.'],
      ['agr', 'Si llueve, la práctica de vóley se hace en el coliseo.', 'el original dice que se suspende, no que cambia de lugar.'],
    ]),
    Q(T('Concurso de cometas', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'La cometa de Abel voló más alto que la de su hermana Sara.',
    ]), 'La cometa de Sara voló más bajo que la de su hermano Abel.', 'cambia el orden y «más alto» por «más bajo», pero sigue siendo más alta la de Abel.', [
      ['inv', 'La cometa de Sara voló más alto que la de Abel.', 'cambia quién ganó: en el original, la de Abel voló más alto.'],
      ['agr', 'La cometa de Abel voló más alto porque era más grande.', 'el original no dice por qué.'],
      ['gen', 'Las cometas de Abel siempre vuelan más alto.', 'el original habla de una vez, no de siempre.'],
    ]),
    Q(T('Segunda dosis', ['mensaje', 'Grupo de padres de 1.º C', 'la posta', ''], [
      'La segunda dosis de la vacuna se pone un mes después de la primera.',
    ]), 'Un mes después de la primera dosis, se pone la segunda.', 'cambia el orden y las palabras; cuál va primero y cuánto se espera siguen iguales.', [
      ['inv', 'La primera dosis de la vacuna se pone un mes después de la segunda.', 'da vuelta el orden de las dosis.'],
      ['agr', 'La segunda dosis se pone un mes después, y ya no hay tercera.', 'el original no dice nada de una tercera dosis.'],
      ['una', 'La vacuna tiene una segunda dosis.', 'quita cuándo se pone.'],
    ]),
    Q(T('Visita de Pomata', ['mural', 'Periódico mural del colegio de Juli', 'el club de periodismo', 'todo el colegio'], [
      'Los alumnos de Juli recibieron a los de Pomata en su colegio.',
    ]), 'Los de Pomata fueron recibidos por los alumnos de Juli en su colegio.', 'cambia el orden y las palabras; quién recibe a quién sigue igual.', [
      ['inv', 'Los alumnos de Pomata recibieron a los de Juli en su colegio.', 'cambia quién recibe a quién: los de Juli recibieron.'],
      ['agr', 'Los de Juli recibieron a los de Pomata en su colegio con una fiesta.', 'el original no habla de una fiesta.'],
      ['una', 'Los dos colegios se conocieron ese día.', 'quita quién recibió a quién y dónde.'],
    ]),
    Q(T('Medio pasaje', ['cartel', 'Dentro de una combi de Juliaca', 'la empresa de transporte', 'los pasajeros'], [
      'Los escolares con carné pagan la mitad del pasaje.',
    ]), 'Mostrando su carné, un escolar paga medio pasaje.', 'cambia el orden y las palabras; quién paga menos y cuánto siguen iguales.', [
      ['gen', 'Todos los escolares pagan solo la mitad del pasaje en la combi.', 'el original pide el carné.'],
      ['neg', 'Los escolares con carné no pagan nada de pasaje en la combi.', 'pagan la mitad, no nada.'],
      ['agr', 'Los escolares con carné pagan la mitad, pero solo de lunes a viernes.', 'el original no habla de días.'],
    ]),
  ];

  const L1_3 = [
    [Q(T('La tienda de Juana', ['cartel', 'Puerta de una tienda de Yunguyo', 'doña Juana', 'quien pasa'], [
      'Desde hoy, la tienda abre a las seis de la mañana.',
    ]), 'Desde hoy, la tienda empieza a atender a las seis de la mañana.', 'cambia las palabras, pero dice lo mismo: desde cuándo y a qué hora.', [
      ['agr', 'Desde hoy, la tienda abre a las seis y cierra a las diez.', 'el original no dice a qué hora cierra.'],
    ]), 'c'],
    [Q(T('El partido de fulbito', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'El equipo de 4.º le ganó 3 a 1 al de 5.º.',
    ]), 'El de 5.º perdió 3 a 1 contra el equipo de 4.º.', 'cambia el orden y las palabras; quién ganó sigue igual.', [
      ['inv', 'El equipo de 5.º le ganó 3 a 1 al de 4.º.', 'usa las mismas palabras, pero cambia quién ganó.'],
    ]), 'inv'],
    [Q(T('Examen de Historia', ['mensaje', 'Grupo de 2.º B', 'el delegado', ''], [
      'Mañana la profesora Nilda tomará el examen de Historia.',
    ]), 'El examen de Historia lo tomará la profesora Nilda mañana.', 'cambia el orden; quién, qué y cuándo siguen iguales.', [
      ['agr', 'Mañana la profesora Nilda tomará un examen difícil de Historia.', 'agrega «difícil»: el mensaje no dice cómo será el examen.'],
    ]), 'agr'],
    [Q(T('Sillas para el cumpleaños', ['mensaje', 'Grupo de la junta vecinal', 'el presidente de la junta', ''], [
      'La junta prestará sillas a la familia Condori para el cumpleaños.',
    ]), 'La familia Condori recibirá sillas prestadas de la junta para el cumpleaños.', 'otras palabras y otro orden; quién presta, a quién y para qué siguen iguales.', [
      ['inv', 'La familia Condori prestará sillas a la junta para el cumpleaños.', 'cambia quién presta a quién.'],
    ]), 'c'],
    [Q(T('La cosecha de don Ciro', ['mural', 'Periódico mural de la comunidad', 'el club de periodismo', 'los vecinos'], [
      'Don Ciro cosechó papa con la ayuda de sus vecinos.',
    ]), 'Los vecinos ayudaron a don Ciro a cosechar su papa.', 'cambia el orden; quién ayuda a quién sigue igual.', [
      ['inv', 'Los vecinos cosecharon papa con la ayuda de don Ciro.', 'cambia quién ayuda a quién: en el original, los vecinos ayudan a don Ciro.'],
    ]), 'inv'],
  ];
  const L2_3 = [
    Q(T('Viaje de estudios', ['mural', 'Mural del aula de 5.º A', 'el comité de aula', 'los alumnos'], [
      'Los alumnos de 5.º viajarán a Arequipa si juntan el dinero.',
    ]), 'Si reúnen el dinero, los de quinto irán de viaje a Arequipa.', 'cambia el orden y las palabras; la condición sigue igual.', [
      ['cer', 'Los de quinto irán seguro a Arequipa de viaje.', 'borra el «si juntan el dinero»: el viaje no es seguro.'],
      ['inv', 'Los de 5.º juntarán dinero solo si viajan a Arequipa.', 'da vuelta la condición: primero se junta el dinero.'],
    ]),
    Q(T('Turno en la posta', ['mensaje', 'Grupo de la comunidad', 'la posta', ''], [
      'El médico atenderá a los niños antes que a los adultos.',
    ]), 'Los niños pasarán primero con el médico, y los adultos después.', 'cambia el orden y las palabras; quién pasa primero sigue igual.', [
      ['inv', 'El médico de la posta atenderá a los adultos antes que a los niños.', 'cambia quién pasa primero.'],
      ['una', 'El médico atenderá a los niños en la posta.', 'quita el orden: no dice que los niños van antes.'],
    ]),
    Q(T('Llama perdida', ['cartel', 'Poste de la plaza de Mañazo', 'la familia Mamani', 'los vecinos'], [
      'Se perdió una llama blanca con una cinta roja en la oreja.',
    ]), 'Hay una llama blanca extraviada, que lleva una cinta roja en la oreja.', 'cambia las palabras; el color de la llama y el de la cinta siguen iguales.', [
      ['agr', 'Se perdió una llama blanca con cinta roja; dan recompensa.', 'el cartel no habla de recompensa.'],
      ['inv', 'Se perdió una llama de color rojo con una cinta blanca en la oreja.', 'cambia de lugar los colores.'],
    ]),
    Q(T('Gira del club de teatro', ['mural', 'Periódico mural del colegio', 'el club de teatro', 'todo el colegio'], [
      'El club de teatro presentará su obra en Juli, pero no en Yunguyo.',
    ]), 'El grupo de teatro actuará en Juli, pero en Yunguyo no.', 'cambia las palabras; dónde va y dónde no siguen iguales.', [
      ['neg', 'El club de teatro no presentará su obra en ningún pueblo.', 'sí la presentará en Juli.'],
      ['gen', 'El club de teatro presentará su obra en todos los pueblos, también en Yunguyo.', 'en Yunguyo no la presentará.'],
    ]),
    Q(T('Feria de Yunguyo', ['cartel', 'Plaza de Yunguyo', 'la municipalidad', 'los vecinos'], [
      'La feria de Yunguyo se hace cada domingo, menos el último del mes.',
    ]), 'Feria los domingos, salvo el último del mes.', 'cambia el orden y las palabras; la excepción sigue igual.', [
      ['gen', 'La feria de Yunguyo se hace todos los domingos del mes.', 'borra la excepción: el último domingo no hay feria.'],
      ['inv', 'La feria de Yunguyo se hace solo el último domingo de cada mes.', 'da vuelta la excepción: ese domingo es el único sin feria.'],
    ]),
  ];
  const L3_3 = [
    Q(T('Concurso de sikuris', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'El conjunto de sikuris del colegio quedó segundo, detrás del de Yunguyo.',
    ]), 'El conjunto de Yunguyo ganó; los sikuris del colegio quedaron en segundo lugar.',
    'cambia el orden y las palabras; quién quedó primero y quién segundo siguen iguales.', [
      ['inv', 'Los sikuris del colegio ganaron el concurso, y el conjunto de Yunguyo quedó segundo.', 'cambia quién ganó: el del colegio quedó detrás del de Yunguyo.'],
      ['agr', 'Los sikuris del colegio quedaron segundos por un error del jurado.', 'el original no dice por qué.'],
      ['gen', 'Los sikuris del colegio siempre quedan detrás del conjunto de Yunguyo.', 'el original habla de un concurso, no de siempre.'],
      ['una', 'El conjunto de sikuris del colegio participó en el concurso.', 'quita en qué lugar quedó.'],
    ]),
    Q(T('Pedido de la tutora', ['mensaje', 'Grupo de padres de 3.º B', 'el delegado de padres', ''], [
      'La tutora pidió a los padres que revisen las tareas cada noche.',
    ]), 'Que los padres revisen las tareas cada noche: eso pidió la tutora.',
    'cambia el orden; quién pide, a quién, qué y cuándo siguen iguales.', [
      ['una', 'La tutora habló con los padres sobre las tareas.', 'quita qué pidió y cada cuánto.'],
      ['inv', 'Los padres le pidieron a la tutora que revise las tareas cada noche.', 'cambia quién pide a quién.'],
      ['agr', 'La tutora pidió revisar las tareas cada noche, por las notas bajas.', 'el original no dice por qué.'],
      ['cer', 'La tutora obliga a los padres a revisar siempre las tareas.', 'la tutora pidió; no obliga.'],
    ]),
    Q(T('Agua potable', ['folleto', 'Folleto de la municipalidad', 'la municipalidad', 'los vecinos'], [
      'Uno de cada tres hogares de la zona no tiene agua potable en casa.',
    ]), 'En la zona, de cada tres casas, una no tiene agua potable.',
    'cambia las palabras; la proporción sigue siendo una de cada tres.', [
      ['inv', 'Dos de cada tres hogares de la zona todavía no tienen agua potable.', 'da vuelta la cifra: son dos de cada tres los que sí tienen.'],
      ['neg', 'Ningún hogar de la zona tiene agua potable en casa.', 'solo uno de cada tres no la tiene.'],
      ['gen', 'Todos los hogares de la zona tienen agua potable en casa.', 'uno de cada tres no la tiene.'],
      ['una', 'En la zona hay hogares con agua potable.', 'quita la cifra y lo que falta.'],
    ]),
    Q(T('Visita al museo', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'Antes de ir al museo, los alumnos leyeron sobre la cultura Pucará.',
    ]), 'Los alumnos leyeron sobre la cultura Pucará y después fueron al museo.',
    'cambia el orden de la oración; qué pasó primero sigue igual.', [
      ['inv', 'Primero fueron al museo y después los alumnos leyeron sobre la cultura Pucará.', 'da vuelta el orden: leyeron antes de ir.'],
      ['una', 'Los alumnos fueron al museo de la cultura Pucará.', 'quita la lectura de antes.'],
      ['agr', 'Los alumnos leyeron sobre Pucará para un examen del museo.', 'el original no habla de un examen.'],
      ['neg', 'Los alumnos nunca leyeron sobre la cultura Pucará.', 'el original dice que sí leyeron.'],
    ]),
    Q(T('Semillas prestadas', ['cartel', 'Local de la cooperativa de Cabana', 'la cooperativa', 'los socios'], [
      'La cooperativa presta semillas de quinua, y los socios las devuelven después de la cosecha.',
    ]), 'Los socios reciben semilla de quinua y la devuelven cuando cosechan.',
    'cambia las palabras; quién presta, qué y cuándo se devuelve siguen iguales.', [
      ['inv', 'Los socios prestan semillas de quinua a la cooperativa hasta la cosecha.', 'cambia quién presta a quién.'],
      ['agr', 'La cooperativa presta semillas y cobra intereses tras la cosecha.', 'el original no habla de intereses.'],
      ['gen', 'La cooperativa presta semillas de quinua a todos los del pueblo.', 'el original dice que presta a los socios.'],
      ['una', 'La cooperativa tiene semillas de quinua.', 'quita que las presta y cuándo se devuelven.'],
    ]),
  ];

  // «En el mundo» de la idea 3. Verificado (3 dic, búsqueda web): «Elementary, my dear Watson» no aparece en los
  // relatos de Conan Doyle; en «The Crooked Man» (1893) Holmes responde solo «Elementary» (Encyclopaedia Britannica;
  // Quote Investigator).
  const MUNDO_3 = {
    hecho: '«Elemental, mi querido Watson» no está en los libros',
    parrafos: [
      'Sherlock Holmes es el detective de los cuentos y novelas que Arthur Conan Doyle escribió entre 1887 y 1927. Mucha gente cree que en esos libros Holmes le dice a su amigo «Elemental, mi querido Watson».',
      'Esa frase completa no aparece en ninguno de los relatos de Doyle. En el cuento «El jorobado», Holmes responde solo «Elemental», y la frase entera la armaron después otros autores y el cine, al repetirla.',
    ],
    pregunta: {
      texto: 'Pedro cuenta: «En los libros, Holmes siempre le decía a Watson: elemental, mi querido Watson». ¿Es fiel a los libros?',
      opciones: [
        { id: 'c', texto: 'No: agrega una frase que Holmes no dice en los libros', correcta: true },
        { id: 'e1', texto: 'Sí: Holmes dice «Elemental» en un cuento de Conan Doyle', error: 'RV11', siFuera: 'Es cierto que Holmes dice «Elemental», pero una vez y sin «mi querido Watson»: «siempre» y la frase completa no están en los libros.' },
        { id: 'e2', texto: 'Sí: dice lo mismo con otras palabras', error: 'RV58', siFuera: 'Bien que buscaste otras palabras, pero no basta: la versión de Pedro agrega una frase entera que Holmes no dice.' },
      ],
      porque: 'En los libros, Holmes dice «Elemental» una vez. Pedro agrega «mi querido Watson» y «siempre»: cuenta algo que el original no dice.',
    },
    fuente: 'Encyclopaedia Britannica y Quote Investigator: la frase no está en Doyle; «Elementary» sale en «The Crooked Man» (1893).',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['C', 'A', 'B', 'C', 'A'], ['C', 'D', 'E', 'A', 'B'], 10, RES_3, AHORA_3);
  const parafrasis = {
    id: 'parafrasis',
    titulo: 'Decir lo mismo con otras palabras',
    pregunta: '¿Cuándo una versión dice lo mismo que el original?',
    temas: ['Paráfrasis'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El mensaje de la tutora', texto: 'En el grupo de padres de 3.º A, la tutora contó por qué faltó Rosa. Debajo, cuatro padres del grupo lo repiten con sus palabras, para ver si entendieron: cada versión (A, B, C y D) es de una persona distinta.',
          pieza: 'rv-soporte', dibujo: JUEGO_3.dibujo({ v: 'A', p1: 0, p2: 0 }) },
        { titulo: 'Qué es parafrasear', texto: 'Parafrasear es contar lo que dice un texto con otras palabras. La versión puede cambiar el orden y las palabras, pero quien la lee tiene que saber lo mismo que quien leyó el original.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una versión y toca una de sus partes. La lectura la compara con el mensaje de la tutora: dice lo mismo, agrega, quita o da vuelta algo.' },
      ],
    },
    actividad: 'Comparar cuatro versiones del mensaje de la tutora, parte por parte.',
    aprendizaje: 'Una paráfrasis cambia las palabras o el orden y conserva quién hace qué; no agrega, no quita ni invierte.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'En el periódico mural salió esta noticia. ¿Qué versión dice lo mismo con otras palabras?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1'], 'i'), 'Coincide: cambia las palabras y el orden, pero el club del colegio sigue ganando.'),
    mira: {
      haz: ['Pregunta quién gana en esta', 'Mira la que casi copia', 'Haz las mismas preguntas'],
      datos: figTx(AJEDREZ, 's', { etiqueta: 'Versión', t: P3.fiel }),
      voz: 'Hazle las mismas preguntas al original y a la versión.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'], tapar: ['frase'] }), texto: 'El original dice quién hizo qué, a quién y dónde: el club del colegio le ganó a Juliaca en la final regional.',
          ecuacion: ['quién · qué · a quién · dónde'] },
        { estado: Object.assign(marcar(['s1'], 'i', { nuevo: ['frase'] }), { marcas: { s1: 'i', frase: 'f' } }), texto: 'La versión empieza por la final y nombra primero a Juliaca, pero dice «perdió ante»: el que gana sigue siendo el club del colegio.',
          ecuacion: [cubre('le ganó a Juliaca'), ' = ', justo('Juliaca perdió ante')] },
        { estado: Object.assign(marcar(['s1'], 'i'), { marcas: { s1: 'i', frase: 'f' } }), texto: 'La versión que repite casi todas las palabras pone a Juliaca como ganador: con las mismas palabras dice otro hecho.',
          ecuacion: [prop('mismas palabras'), ' ≠ el mismo hecho'] },
        { estado: Object.assign(marcar(['s1'], 'i'), { marcas: { s1: 'i', frase: 'f' } }), texto: 'Para comprobar una paráfrasis, se le hacen al original y a la versión las mismas preguntas: ¿quién?, ¿qué?, ¿a quién?, ¿dónde?, ¿cuánto?, ¿cuándo? Las respuestas tienen que coincidir.',
          ecuacion: ['mismas respuestas → ', justo('paráfrasis')] },
      ],
    },
    regla: {
      texto: 'Parafrasear es decir lo mismo con otras palabras. Se puede cambiar el orden, usar otras palabras o pasar de «le ganó a» a «perdió ante», pero quien lee la paráfrasis tiene que saber lo mismo que con el original: quién hace qué, a quién, dónde, cuánto y cuándo. Repetir las palabras no basta si cambia quién hace qué.',
      ecuacion: [cubre('el original'), ' y ', justo('la paráfrasis'), ': mismas respuestas'],
      voz: 'Pregunta quién hace qué, en el original y en la versión.',
      condicion: 'la versión responde igual que el original a ¿quién?, ¿qué?, ¿a quién?, ¿dónde?, ¿cuánto? y ¿cuándo?, y no agrega nada.',
      dibujo: fig(figTx(AJEDREZ, 's', { etiqueta: 'Versión', t: P3.fiel }), { marcas: { s1: 'i', frase: 'f' }, fondo: true }),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: unir las ideas con su relación (nueva, etapa 13) ----------
  // Un resumen que junta dos ideas en una oración conserva la relación que el texto les da: «aunque» (una no impide la
  // otra), «porque» o «por eso» (una produce la otra), «primero… luego» (solo el orden). No inventa un «porque» donde
  // el texto solo pone un hecho después de otro, ni da vuelta cuál produce cuál.
  const I4 = {
    id: 'relaciones', preg: '¿Qué resumen une bien las ideas?', juzga: '¿este resumen une bien las ideas? ¿Por qué?', etq: 'Resumen',
    si: 'une bien las ideas', vozAhora: 'Otro texto. ¿Qué palabra une sus ideas?',
    pide: 'Piden el resumen que une las ideas como el texto: hay que hallar qué palabra las une y ver qué relación pone cada versión.',
    reglaCorta: 'Un resumen que junta ideas conserva su relación: «aunque», «porque», «por eso» o solo el orden. No inventa un «porque» ni lo da vuelta.',
    datos: ['Resumen interpretativo: junta varias ideas del texto en una oración, con palabras propias.', 'Relación entre ideas: causa («por eso»), contraste («aun así», «aunque») u orden («primero», «después»).'],
  };

  // El juego: el periódico mural del club de Ciencias. El resumen se arma con la relación y con lo que la explica.
  const CABANA = T('La quinua de Cabana', ['mural', 'Periódico mural del club de Ciencias', 'el club de Ciencias', 'todo el colegio'], [
    'Este año llovió menos que el año pasado en Cabana.',
    'Aun así, la cosecha de quinua fue mayor.',
    'La cosecha creció gracias a una semilla nueva, que necesita menos agua.',
  ]);
  const REL4 = { aunque: 'Aunque llovió menos, la cosecha fue mayor.', porque: 'La cosecha fue mayor porque llovió menos.',
    y: 'Llovió menos y la cosecha fue mayor.', poreso: 'Llovió menos; por eso la cosecha fue mayor.' };
  const QUE4 = { semilla: 'la semilla nueva', lluvia: 'la lluvia' };
  const fiel4 = val => val.r === 'aunque' && val.x === 'semilla';
  const JUEGO_4 = {
    consigna: 'El club de Ciencias publicó esta nota en el periódico mural. Arma un resumen: elige cómo se unen las ideas y qué lo explica.',
    mision: { texto: 'Arma el resumen que une las ideas como lo hace el texto.', logrado: fiel4,
      bien: 'La 2 dice «aun así», y la 3 dice qué ayudó: la semilla nueva.' },
    voz: '¿Qué palabra une la 1 con la 2?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración con la que se compara' }, { s: prop('naranja'), t: 'resumen que cambia la relación' }, { s: justo('violeta'), t: 'resumen que une como el texto' }],
    controles: [
      { id: 'r', etiqueta: 'Cómo se unen', opciones: [{ valor: 'aunque', texto: 'aunque' }, { valor: 'porque', texto: 'porque' }, { valor: 'y', texto: 'y' }, { valor: 'poreso', texto: 'por eso' }], inicio: 'y' },
      { id: 'x', etiqueta: 'Lo explica', opciones: [{ valor: 'semilla', texto: 'la semilla' }, { valor: 'lluvia', texto: 'la lluvia' }], inicio: 'lluvia' },
    ],
    dibujo: val => {
      const frase = { etiqueta: 'Resumen', t: `${REL4[val.r]} Lo explica ${QUE4[val.x]}.` };
      const ev = val.x === 'lluvia' && val.r === 'aunque' ? ['s3'] : val.r === 'aunque' ? ['s2', 's3'] : ['s2'];
      return { datos: figTx(CABANA, 's', frase), estado: { marcas: Object.assign(Object.fromEntries(ev.map(i => [i, 'i'])), { frase: fiel4(val) ? 'f' : 'o' }), fondo: true } };
    },
    lectura: val => {
      if (val.r === 'porque') return [prop('«Porque»'), ': la 2 dice «aun así»; llover menos no ayudó.'];
      if (val.r === 'poreso') return [prop('«Por eso»'), ': la 2 dice «aun así», no «por eso».'];
      if (val.r === 'y') return [prop('«Y»'), ': junta las dos ideas, pero pierde el «aun así».'];
      if (val.x === 'lluvia') return [prop('La lluvia'), ': fue menos; lo que ayudó está en la 3.'];
      return [justo('Como el texto'), ': aunque llovió menos, la semilla nueva ayudó.'];
    },
    minimo: 3,
  };

  // La predicción: dos hechos en orden, sin «porque». El juego no mostró hechos unidos solo por el orden.
  const AULAS = T('Notas de abril', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
    'En marzo, los padres pintaron las aulas del colegio.',
    'En abril, las notas de Matemática subieron.',
  ]);
  const P4 = Q(AULAS, 'Primero pintaron las aulas y, al mes siguiente, subieron las notas.',
    'el texto solo dice qué pasó primero y qué después; no dice que una cosa produjera la otra.', [
      ['rel', 'Las notas subieron porque los padres pintaron las aulas.', 'el texto no dice «porque»: solo pone un hecho después del otro.'],
      ['inv', 'Pintaron las aulas porque las notas de Matemática subieron.', 'da vuelta el orden: las aulas se pintaron antes, en marzo.'],
      ['lis', 'Se habla de las aulas, de la pintura y de las notas.', 'nombra lo que está en el texto, pero pierde el orden: marzo y después abril.'],
    ]);

  const RES_4 = [
    [Q(T('El puente nuevo', ['mural', 'Periódico mural del colegio de Capachica', 'el club de periodismo', 'todo el colegio'], [
      'El puente nuevo une Capachica con Puno.', 'Por eso, el viaje dura una hora menos.',
    ]), 'Con el puente nuevo, de Capachica a Puno se viaja una hora menos.',
    'conserva el «por eso»: el puente hace que el viaje dure menos.', [
      ['inv', 'Como el viaje de Capachica a Puno dura una hora menos, hicieron el puente.', 'da vuelta la relación: el puente acortó el viaje, no al revés.'],
      ['rel', 'El viaje dura una hora menos, aunque hay un puente nuevo.', 'el texto dice «por eso», no «aunque»: el puente ayuda.'],
      ['lis', 'Se habla de un puente, de Capachica y de Puno.', 'nombra todo, pero no dice qué produjo el puente.'],
      ['una', 'Hay un puente nuevo entre Capachica y Puno.', 'deja fuera lo que pasó con el viaje.'],
    ]), 'A'],
    [Q(T('Desayuno y anemia', ['mural', 'Periódico mural de la posta', 'la posta', 'las familias'], [
      'El colegio dio menestras con hígado en el desayuno.', 'Aun así, la anemia bajó poco.',
    ]), 'Pese al desayuno con hígado y menestras, la anemia bajó poco.',
    'conserva el «aun así»: el desayuno no bastó para que la anemia bajara mucho.', [
      ['rel', 'La anemia bajó poco porque el colegio dio menestras con hígado.', 'el texto dice «aun así», no «porque»: el desayuno no hizo que bajara poco.'],
      ['una', 'El colegio dio menestras con hígado en el desayuno escolar.', 'deja fuera lo que pasó con la anemia.'],
      ['agr', 'Pese al desayuno con hígado, la anemia no bajó, y lo quitaron.', 'el texto dice que bajó poco, y no dice que quitaran el desayuno.'],
      ['lis', 'Se habla del colegio, del hígado, de las menestras y de la anemia.', 'nombra todo, pero no dice cómo se une.'],
    ]), 'B'],
    [Q(T('Las truchas de la laguna', ['folleto', 'Folleto de la asociación de piscicultores', 'la asociación', 'los socios'], [
      'Este año, la laguna se calentó más que otros años.', 'Por eso, las truchas crecieron más lento.',
    ]), 'Las truchas crecieron más lento porque la laguna se calentó.',
    'conserva el «por eso»: el calor del agua hizo que crecieran más lento.', [
      ['inv', 'El agua de la laguna se calentó porque las truchas crecieron más lento.', 'da vuelta la relación: el calor vino primero.'],
      ['rel', 'Aunque el agua de la laguna se calentó, las truchas crecieron más lento.', 'el texto dice «por eso», no «aunque».'],
      ['una', 'Este año, la laguna se calentó más que otros años.', 'deja fuera lo que pasó con las truchas.'],
      ['lis', 'Laguna, calor, truchas y crecimiento lento.', 'nombra todo, pero no dice cómo se une.'],
    ]), 'C'],
    [Q(T('Concurso de matemática', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'Rocío practicó con problemas de examen.', 'Después, en el concurso, quedó primera.',
    ]), 'Rocío practicó con problemas de examen y luego ganó el concurso.',
    'conserva lo que el texto dice: el orden, con «después».', [
      ['rel', 'Rocío quedó primera en el concurso porque practicó con problemas de examen.', 'el texto solo dice «después»; no dice que una cosa produjera la otra.'],
      ['inv', 'Rocío practicó con problemas de examen porque quedó primera en el concurso.', 'da vuelta el orden: practicó antes del concurso.'],
      ['una', 'Rocío quedó primera en el concurso de matemática.', 'deja fuera lo que hizo antes.'],
      ['lis', 'Se habla de Rocío, de problemas y de un concurso.', 'nombra todo, pero pierde el orden.'],
    ]), 'E'],
  ];
  const AHORA_4 = [
    Q(T('La radio del colegio', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'La radio del colegio no tenía micrófono.', 'Por eso, los alumnos juntaron dinero y compraron uno.',
    ]), 'Como faltaba micrófono, los alumnos juntaron dinero y compraron uno para la radio.', 'conserva el «por eso»: la falta del micrófono los llevó a comprarlo.', [
      ['inv', 'Los alumnos compraron un micrófono, y por eso la radio no tenía.', 'da vuelta la relación: primero faltaba, después lo compraron.'],
      ['rel', 'La radio no tenía micrófono, aunque los alumnos compraron uno.', 'el texto dice «por eso», no «aunque».'],
      ['lis', 'Se habla de la radio, del micrófono y del dinero.', 'nombra todo, pero no dice cómo se une.'],
    ]),
    Q(T('Curso de quechua', ['mural', 'Mural de la dirección', 'la dirección', 'los alumnos'], [
      'Pocos alumnos se inscribieron en quechua.', 'Aun así, el colegio abrió el curso.',
    ]), 'Aunque se inscribieron pocos, se abrió el curso.', 'conserva el «aun así»: haber pocos no impidió abrirlo.', [
      ['rel', 'El colegio abrió el curso de quechua porque se inscribieron muy pocos alumnos.', 'el texto dice «aun así», no «porque».'],
      ['una', 'Pocos alumnos se inscribieron en el curso de quechua.', 'deja fuera que el curso se abrió.'],
      ['agr', 'Se inscribieron pocos, y el curso de quechua se cerró.', 'el texto dice lo contrario: el curso se abrió.'],
    ]),
    Q(T('La banda en Puno', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'La banda del colegio ensayó todo el verano.', 'Luego, en abril, desfiló en Puno.',
    ]), 'Tras ensayar todo el verano, la banda desfiló en Puno en abril.', 'conserva el orden que da «luego».', [
      ['inv', 'La banda del colegio ensayó todo el verano después de desfilar en Puno.', 'da vuelta el orden: primero ensayó.'],
      ['lis', 'Se habla de la banda, del verano y de Puno.', 'nombra todo, pero pierde el orden.'],
      ['una', 'La banda del colegio ensayó todo el verano.', 'deja fuera el desfile.'],
    ]),
    Q(T('Sin señal en Cojata', ['mural', 'Periódico mural del colegio de Cojata', 'el club de periodismo', 'todo el colegio'], [
      'En Cojata no había señal de celular.', 'Por eso, los alumnos no podían hacer tareas en línea.',
    ]), 'Sin señal de celular, en Cojata no podían hacer tareas en línea.', 'conserva el «por eso»: la falta de señal impedía las tareas en línea.', [
      ['inv', 'Como no hacían tareas en línea, en Cojata no había señal.', 'da vuelta la relación: la falta de señal vino primero.'],
      ['rel', 'En Cojata no había señal, aunque hacían tareas en línea.', 'el texto dice «por eso», no «aunque».'],
      ['una', 'En Cojata no había señal de celular.', 'deja fuera lo que pasaba con las tareas.'],
    ]),
    Q(T('El mercado nuevo', ['mural', 'Periódico mural del colegio de Yunguyo', 'el club de periodismo', 'todo el colegio'], [
      'El mercado nuevo tiene techo.', 'Sin embargo, los vendedores siguen en la calle.',
    ]), 'Aunque el mercado nuevo tiene techo, los vendedores siguen en la calle.', 'conserva el «sin embargo»: el techo no los hizo entrar.', [
      ['rel', 'Los vendedores siguen en la calle porque el mercado nuevo ya tiene techo.', 'el texto dice «sin embargo», no «porque».'],
      ['lis', 'Se habla del mercado, del techo y de los vendedores.', 'nombra todo, pero no dice cómo se une.'],
      ['agr', 'El mercado tiene techo, pero los vendedores no entran porque es caro.', 'el texto no dice por qué siguen en la calle.'],
    ]),
    Q(T('Vacunas del ganado', ['cartel', 'Local comunal de Ácora', 'la comunidad', 'los criadores'], [
      'Primero se vacunó a las alpacas.', 'Después, a las ovejas.',
    ]), 'Primero las alpacas, después las ovejas.', 'conserva el orden, y nada más.', [
      ['inv', 'Las ovejas se vacunaron primero, y las alpacas después.', 'da vuelta el orden.'],
      ['rel', 'Las ovejas se vacunaron porque antes se vacunó a las alpacas.', 'el texto solo da el orden; no dice que una cosa produjera la otra.'],
      ['una', 'Las alpacas de la comunidad se vacunaron.', 'deja fuera a las ovejas.'],
    ]),
  ];

  const L1_4 = [
    [Q(T('Feria con lluvia', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'Llovió toda la mañana.', 'Aun así, la feria escolar se llenó de gente.',
    ]), 'Aunque llovió toda la mañana, la feria escolar se llenó.', '«aun así» dice que la lluvia no impidió que se llenara, y el resumen lo dice con «aunque».', [
      ['rel', 'La feria escolar se llenó porque llovió toda la mañana.', 'el texto dice «aun así»: la lluvia no ayudó.'],
    ]), 'c'],
    [Q(T('El caño del patio', ['mural', 'Mural de la dirección', 'la dirección', 'los alumnos'], [
      'El caño del patio gotea.', 'Por eso, la factura del agua subió este mes.',
    ]), 'Como el caño del patio gotea, la factura del agua subió.', 'conserva el «por eso».', [
      ['inv', 'El caño del patio gotea porque subió la factura del agua.', 'da vuelta la relación: la gotera hizo subir la factura, no al revés.'],
    ]), 'inv'],
    [Q(T('El club de lectura', ['mural', 'Periódico mural del colegio', 'el club de lectura', 'todo el colegio'], [
      'En marzo, el club de lectura tenía ocho socios.', 'En junio ya eran veinte.',
    ]), 'El club de lectura pasó de ocho socios en marzo a veinte en junio.', 'conserva las dos cifras y el orden.', [
      ['rel', 'El club de lectura creció porque sus socios leían más.', 'el texto no dice por qué creció: solo da dos fechas y dos cifras.'],
    ]), 'rel'],
    [Q(T('Kevin ingresó', ['mural', 'Periódico mural del colegio', 'la tutora de 5.º', 'todo el colegio'], [
      'Kevin estudió todas las tardes durante tres meses.', 'Por eso ingresó a la universidad.',
    ]), 'Kevin ingresó a la universidad gracias a tres meses de estudio diario.', 'conserva el «por eso»: lo dice con «gracias a».', [
      ['inv', 'Kevin estudió tres meses porque ya había ingresado.', 'da vuelta la relación: estudió antes de ingresar.'],
    ]), 'c'],
    [Q(T('Helada en Mañazo', ['mural', 'Periódico mural del colegio de Mañazo', 'el club de Ciencias', 'todo el colegio'], [
      'Anoche heló fuerte en Mañazo.', 'Las papas que estaban tapadas con paja no se quemaron.',
    ]), 'Anoche heló fuerte, pero las papas tapadas con paja no se quemaron.', 'conserva la relación entre la helada y las papas tapadas.', [
      ['lis', 'En Mañazo hubo helada, papas y paja.', 'nombra las tres cosas, pero no dice cómo se unen: con la helada, las papas tapadas no se quemaron.'],
    ]), 'lis'],
  ];
  const L2_4 = [
    Q(T('Computadoras sin internet', ['mural', 'Mural de la dirección', 'la dirección', 'las familias'], [
      'El colegio recibió veinte computadoras nuevas.', 'Sin embargo, todavía no tiene internet.',
    ]), 'El colegio tiene computadoras nuevas, pero todavía le falta internet.', 'conserva el «sin embargo» con un «pero».', [
      ['rel', 'El colegio todavía no tiene internet porque recibió computadoras nuevas este año.', 'el texto dice «sin embargo», no «porque».'],
      ['lis', 'Se habla del colegio, de computadoras y de internet.', 'nombra todo, pero no dice cómo se une.'],
    ]),
    Q(T('Precio de la papa', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'Este año hubo mucha cosecha de papa.', 'Por eso, su precio bajó en el mercado.',
    ]), 'Como hubo mucha cosecha de papa, su precio bajó.', 'conserva el «por eso».', [
      ['inv', 'Como el precio de la papa bajó, hubo mucha cosecha.', 'da vuelta la relación: la cosecha hizo bajar el precio.'],
      ['rel', 'Hubo mucha cosecha de papa, aunque su precio bajó en el mercado.', 'el texto dice «por eso», no «aunque».'],
    ]),
    Q(T('La final de 3.º', ['mural', 'Periódico mural del colegio', 'el club de periodismo', 'todo el colegio'], [
      'El equipo de 3.º entrenó poco.', 'Aun así, llegó a la final.',
    ]), 'Aunque entrenó poco, el equipo de 3.º llegó a la final.', 'conserva el «aun así».', [
      ['rel', 'El equipo de 3.º llegó a la final porque entrenó muy poco.', 'el texto dice «aun así», no «porque».'],
      ['una', 'El equipo de 3.º llegó a la final del campeonato.', 'deja fuera que entrenó poco.'],
    ]),
    Q(T('La lana de alpaca', ['folleto', 'Folleto de la asociación de tejedoras', 'la asociación', 'los visitantes'], [
      'Primero, las tejedoras lavan la lana de alpaca.', 'Luego, la hilan y la tiñen.',
    ]), 'Las tejedoras lavan la lana; después, la hilan y la tiñen.', 'conserva el orden de los pasos.', [
      ['inv', 'Las tejedoras hilan y tiñen la lana, y después la lavan.', 'da vuelta el orden: primero se lava.'],
      ['rel', 'Las tejedoras lavan la lana solo porque después la van a teñir.', 'el texto solo da el orden; no dice para qué la lavan.'],
    ]),
    Q(T('Taller de pintura', ['mural', 'Mural del patio', 'el profesor de Arte', 'los alumnos'], [
      'El taller de pintura era los lunes.', 'Como coincidía con fútbol, ahora es los martes.',
    ]), 'El taller pasó del lunes al martes por el fútbol.', 'conserva el «como»: el cruce con fútbol hizo cambiar el día.', [
      ['rel', 'El taller de pintura es los martes, aunque coincide con el fútbol.', 'el texto dice «como»: se cambió para no coincidir.'],
      ['lis', 'Se habla de pintura, de fútbol, del lunes y del martes.', 'nombra todo, pero no dice cómo se une.'],
    ]),
  ];
  const L3_4 = [
    Q(T('Lluvias en Azángaro', ['mural', 'Periódico mural del colegio de Azángaro', 'el club de Ciencias', 'todo el colegio'], [
      'En febrero llovió más que nunca en Azángaro.', 'Por eso, varios caminos se cerraron.', 'Los camiones de leche no pudieron llegar a la planta.',
    ]), 'Las lluvias cerraron caminos y la leche no llegó a la planta.',
    'conserva lo que dice el texto, en su orden: la lluvia cerró caminos, y la leche no llegó.', [
      ['inv', 'Los caminos de Azángaro se cerraron, y por eso llovió en febrero.', 'da vuelta la relación: la lluvia cerró los caminos.'],
      ['rel', 'Aunque llovió mucho en febrero, la leche llegó a la planta.', 'el texto dice que la leche no pudo llegar.'],
      ['lis', 'Febrero, lluvia, caminos, camiones y leche en Azángaro.', 'nombra todo, pero no dice cómo se une.'],
      ['una', 'En febrero llovió más que nunca en Azángaro.', 'deja fuera lo que pasó con los caminos y la leche.'],
    ]),
    Q(T('Lechugas y sal', ['mural', 'Periódico mural del club de Ciencias', 'el club de Ciencias', 'todo el colegio'], [
      'Los alumnos regaron el huerto todos los días.', 'Sin embargo, las lechugas no crecieron.', 'La tierra tenía demasiada sal.',
    ]), 'Aunque las regaban a diario, las lechugas no crecieron: la tierra tenía sal.',
    'conserva el «sin embargo» y dice qué lo explica: la sal.', [
      ['rel', 'Las lechugas no crecieron porque las regaban todos los días.', 'el texto dice «sin embargo»: el riego no fue el problema.'],
      ['inv', 'La tierra tenía sal porque las lechugas no crecieron.', 'da vuelta la relación: la sal estaba antes.'],
      ['una', 'Los alumnos regaron el huerto escolar todos los días.', 'deja fuera que las lechugas no crecieron.'],
      ['agr', 'Las lechugas no crecieron por la sal de la tierra, y cerraron el huerto.', 'el texto no dice que el huerto se cerrara.'],
    ]),
    Q(T('Turistas en Taquile', ['mural', 'Periódico mural del colegio de Taquile', 'el club de periodismo', 'todo el colegio'], [
      'Llegan más turistas a Taquile que hace diez años.', 'Por eso, las familias venden más tejidos.', 'Pero, en temporada alta, el agua alcanza menos.',
    ]), 'Con más turistas, Taquile vende más tejidos, pero el agua alcanza menos.',
    'conserva el «por eso» de los tejidos y el «pero» del agua.', [
      ['inv', 'Como las familias de Taquile venden más tejidos, llegan más turistas a la isla.', 'da vuelta la relación: los turistas hacen que se venda más.'],
      ['lis', 'En Taquile se habla de turistas, de tejidos y de agua.', 'nombra todo, pero no dice cómo se une.'],
      ['rel', 'Llegan más turistas a Taquile, aunque las familias venden más tejidos.', 'el texto dice «por eso», no «aunque».'],
      ['una', 'A Taquile llegan más turistas que hace diez años.', 'deja fuera los tejidos y el agua.'],
    ]),
    Q(T('Pastos y leche', ['mural', 'Periódico mural del colegio de Ayaviri', 'el club de Ciencias', 'todo el colegio'], [
      'Este año no llovió en octubre.', 'Por eso, los pastos crecieron poco, y las vacas dieron menos leche.',
    ]), 'Sin lluvia en octubre, hubo poco pasto y las vacas dieron menos leche.',
    'conserva el «por eso»: la falta de lluvia trajo poco pasto y menos leche.', [
      ['inv', 'Las vacas dieron menos leche, y por eso no llovió en octubre ese año.', 'da vuelta la relación: la falta de lluvia vino primero.'],
      ['rel', 'Aunque no llovió en octubre, las vacas dieron más leche.', 'el texto dice que dieron menos leche, por la falta de lluvia.'],
      ['lis', 'Octubre, lluvia, pastos, vacas y leche.', 'nombra todo, pero no dice cómo se une.'],
      ['una', 'Este año no llovió en el mes de octubre.', 'deja fuera lo que pasó con los pastos y la leche.'],
    ]),
    Q(T('La obra de teatro', ['mural', 'Mural del patio', 'el club de teatro', 'todo el colegio'], [
      'Primero, el club escribió la obra.', 'Luego, la ensayó dos meses.', 'Al final, la presentó en el aniversario.',
    ]), 'Escribieron la obra, la ensayaron dos meses y la presentaron en el aniversario.',
    'conserva los tres pasos en su orden.', [
      ['inv', 'El club presentó la obra en el aniversario y después la escribió.', 'da vuelta el orden: primero la escribió.'],
      ['rel', 'El club presentó la obra porque la ensayó dos meses.', 'el texto solo da el orden; no dice que una cosa produjera la otra.'],
      ['lis', 'Se habla de una obra, de dos meses de ensayos y de un aniversario.', 'nombra todo, pero pierde el orden.'],
      ['una', 'El club de teatro ensayó una obra durante dos meses.', 'deja fuera que la escribió y la presentó.'],
    ]),
  ];

  // «En el mundo» de la idea 4. Verificado (3 dic, búsqueda web): Robert Matthews, «Storks Deliver Babies (p = 0.008)»,
  // Teaching Statistics 22(2), 2000: en 17 países de Europa, las parejas de cigüeñas y los nacimientos van juntos con una
  // relación muy fuerte; el tamaño del país explica las dos cifras.
  const MUNDO_4 = {
    hecho: 'Más cigüeñas, más bebés: una relación que engaña',
    parrafos: [
      'En el año 2000, el estadístico Robert Matthews comparó 17 países de Europa. Los países que tenían más parejas de cigüeñas también tenían más nacimientos, y las dos cifras iban juntas de una manera muy clara.',
      'Matthews hizo esa comparación para mostrar un error muy común. Los países más grandes tienen más espacio para las cigüeñas y más habitantes: el tamaño del país explica las dos cifras, y las cigüeñas no traen bebés.',
    ],
    pregunta: {
      texto: 'Un periódico resume el estudio así: «En Europa nacen más bebés porque hay más cigüeñas». ¿Es fiel?',
      opciones: [
        { id: 'c', texto: 'No: el estudio dice que van juntas, no que una cause la otra', correcta: true },
        { id: 'e1', texto: 'Sí: el estudio encontró que las dos cifras suben y bajan juntas', error: 'RV44', siFuera: 'Es cierto que las dos cifras iban juntas, pero ir juntas no es producir: el estudio muestra que el tamaño del país explica las dos.' },
        { id: 'e2', texto: 'No: son los bebés los que atraen a las cigüeñas', error: 'RVR3', siFuera: 'Bien que dudaste del periódico, pero esa opción también pone un «porque», solo que al revés: el estudio no dice que una cifra produzca la otra.' },
      ],
      porque: 'El estudio encontró dos cifras que van juntas y las explicó por el tamaño de cada país. El periódico agrega un «porque» que el estudio no dice.',
    },
    fuente: 'R. Matthews (2000), «Storks Deliver Babies (p = 0.008)», Teaching Statistics 22(2).',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'A', 'C', 'B', 'A'], ['D', 'E', 'A', 'B', 'C'], 10, RES_4, AHORA_4);
  const relaciones = {
    id: 'relaciones',
    titulo: 'Unir las ideas con su relación',
    pregunta: '¿Cómo se juntan dos ideas en un resumen sin cambiarlas?',
    temas: ['Resumen interpretativo'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La nota del club de Ciencias', texto: 'El club de Ciencias publicó esta nota en el periódico mural del colegio. Cuenta qué pasó con la lluvia y con la cosecha de quinua en Cabana, y qué hicieron los agricultores.',
          pieza: 'rv-soporte', dibujo: JUEGO_4.dibujo({ r: 'y', x: 'lluvia' }) },
        { titulo: 'Juntar ideas en una oración', texto: 'Un resumen no copia oración por oración: junta varias ideas en una sola. Para juntarlas hay que decir cómo se unen, con palabras como «aunque», «porque» o «por eso», y esa unión tiene que ser la misma que da el texto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige cómo se unen las ideas y qué lo explica. La tarjeta de abajo muestra el resumen que armaste, y la lectura lo compara con la nota.' },
      ],
    },
    actividad: 'Armar un resumen de la nota de Cabana eligiendo cómo se unen sus ideas.',
    aprendizaje: 'Un resumen que junta ideas conserva su relación: «aunque», «porque» o solo el orden; no inventa ni da vuelta un «porque».',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'Otra nota del periódico mural. ¿Qué resumen une bien las ideas?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'c2'], 'i'), 'Coincide: el texto da un orden, marzo y después abril, y ningún «porque».'),
    mira: {
      haz: ['Busca si dice «porque»', 'Prueba dos resúmenes', 'Escribe el resumen fiel'],
      datos: figTx(AULAS),
      voz: 'Busca la palabra que une las dos oraciones.',
      pasos: [
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s1', 's2'] }), texto: 'El texto da dos hechos con su mes: marzo y abril. Solo dice cuál pasó primero.',
          ecuacion: [cubre('marzo'), ' → ', cubre('abril')] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'Ninguna oración dice «porque» ni «por eso». Que una cosa pase antes no quiere decir que produzca la otra.',
          ecuacion: [cubre('antes'), ' ≠ ', prop('porque')] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'Un resumen con «porque» inventa una relación; uno que solo nombra las cosas pierde el orden temporal.',
          ecuacion: [prop('porque'), ': inventa · ', prop('lista'), ': pierde el orden'] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'El resumen fiel conserva lo que el texto une: primero pintaron, y al mes siguiente subieron las notas.',
          ecuacion: [justo('primero… luego'), ': la relación del texto'] },
      ],
    },
    regla: {
      texto: 'Cuando un resumen junta dos ideas, conserva la relación que el texto les da: «aunque» (una no impide la otra), «porque» o «por eso» (una produce la otra) o solo el orden temporal. Si el texto solo pone un hecho después de otro, el resumen no inventa un «porque»; y si dice «por eso», no lo da vuelta.',
      ecuacion: [cubre('relación del texto'), ' = ', justo('relación del resumen')],
      voz: 'Antes de juntar dos ideas, busca la palabra que las une.',
      condicion: 'el resumen une las ideas con la misma relación que el texto, y no agrega un «porque» que el texto no tiene.',
      dibujo: fig(figTx(AULAS), marcar(['s1', 's2'], 'i')),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Idea 5: sintetizar sin borrar voces (conserva su id; Predice nueva) ----------
  // Una síntesis junta lo que dicen dos fuentes o más: en qué coinciden, en qué no y quién dice qué. No junta como
  // iguales a quienes discrepan, no ve desacuerdo donde coinciden por razones distintas, no cruza quién dice qué y no
  // borra a ninguno. Las fuentes se nombran por quien escribe (no «texto A / B»: las alternativas ya usan letras).
  const I5 = {
    id: 'sintesis', preg: '¿Qué síntesis es fiel a los dos?', juzga: '¿esta síntesis es fiel a los dos? ¿Por qué?', etq: 'Síntesis',
    si: 'es fiel a los dos', vozAhora: 'Dos fuentes más. ¿Qué dice cada una?',
    pide: 'Piden la síntesis fiel: hay que ver qué dice cada fuente, si coinciden o no, y qué versión conserva quién dice qué.',
    reglaCorta: 'Una síntesis dice en qué coinciden las fuentes y en qué no, y quién dice qué; no junta como iguales a quienes discrepan ni borra a ninguno.',
    datos: ['Síntesis: lo que dicen dos fuentes o más, juntado en pocas palabras.', 'Fuente: la persona o el texto de donde sale lo que se dice.'],
  };

  // El juego: dos papeles en el mural, la carta del club de lectura y la respuesta de la bibliotecaria, y cuatro síntesis.
  const CARTAS = T2('El horario de la biblioteca', ['mural', 'Mural de la biblioteca'],
    ['el club de lectura', ['Pedimos abrir la biblioteca los sábados en la mañana.', 'Muchos ayudamos en la chacra entre semana y no llegamos antes de que cierre.']],
    ['la bibliotecaria', ['Los sábados vendrían pocos, porque es día de feria.', 'Mejor abrir una hora más cada tarde, hasta las seis.']]);
  const SIN5 = {
    A: 'El club pide abrir los sábados; la bibliotecaria prefiere una hora más cada tarde.',
    B: 'El club y la bibliotecaria quieren abrir la biblioteca los sábados.',
    C: 'La bibliotecaria pide abrir los sábados; el club, una hora más cada tarde.',
    D: 'Hay que abrir la biblioteca los sábados, porque muchos trabajan entre semana.',
  };
  const EST5 = {
    A: [['s1', 'sb2'], 'f', [justo('Las dos voces'), ': cada una con lo que pide.']],
    B: [['sb1', 'sb2'], 'o', [prop('Acuerdo falso'), ': la bibliotecaria no pide abrir los sábados.']],
    C: [['s1', 'sb2'], 'o', [prop('Cruzada'), ': los sábados los pide el club, no la bibliotecaria.']],
    D: [['s1', 's2'], 'o', [prop('Una sola voz'), ': de la bibliotecaria no queda nada.']],
  };
  const JUEGO_5 = {
    consigna: 'En el mural de la biblioteca hay una carta y su respuesta. Elige una síntesis y compárala con lo que dice cada una.',
    mision: { texto: 'Busca la síntesis que borra lo que propone la bibliotecaria.', logrado: val => val.s === 'D',
      bien: 'La D: solo cuenta lo que pide el club, como si nadie le hubiera respondido.' },
    voz: '¿Qué pide el club? ¿Y qué propone la bibliotecaria?',
    leyenda: [{ s: cubre('turquesa'), t: 'lo que recoge la síntesis' }, { s: prop('naranja'), t: 'síntesis que cambia o borra algo' }, { s: justo('violeta'), t: 'síntesis fiel a los dos' }],
    controles: [{ id: 's', etiqueta: 'Síntesis', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'C' }],
    dibujo: val => {
      const [ids, c] = EST5[val.s];
      return { datos: figTx(CARTAS, 's', { etiqueta: `Síntesis ${val.s}`, t: SIN5[val.s] }),
        estado: Object.assign({ marcas: Object.assign(Object.fromEntries(ids.map(i => [i, 'i'])), { frase: c }), fondo: true }, val.s === 'D' ? { tenue: ['sb1', 'sb2'] } : {}) };
    },
    lectura: val => EST5[val.s][2],
    minimo: 3,
  };

  // La predicción: dos fuentes que coinciden por razones distintas. El juego mostró dos que discrepan.
  const CAMINAR = T2('Caminar al colegio', ['mural', 'Periódico mural del colegio'],
    ['la profesora de Educación Física', ['Caminar al colegio es un buen ejercicio: media hora al día fortalece el corazón.']],
    ['el municipio escolar', ['Caminar al colegio ahorra el pasaje y deja menos carros en la puerta.']]);
  const P5 = Q(CAMINAR, 'Ambos recomiendan caminar: la profesora, por salud; el municipio, por ahorro.',
    'los dos dicen que caminar conviene, y la síntesis da la razón de cada uno sin cruzarlas.', [
      ['des', 'La profesora y el municipio no están de acuerdo sobre caminar.', 'los dos recomiendan caminar: solo dan razones distintas.'],
      ['cru', 'La profesora recomienda caminar por el ahorro; el municipio, por la buena salud.', 'la salud la da la profesora, y el ahorro, el municipio.'],
      ['una', 'Caminar al colegio es bueno porque fortalece el corazón.', 'es solo lo de la profesora: borra al municipio.'],
    ]);

  const RES_5 = [
    [Q(T2('Cine en el patio', ['mural', 'Mural del patio'],
      ['el municipio escolar', ['Un viernes al mes podríamos ver una película en el patio.']],
      ['la subdirectora', ['Se puede, si la película termina antes de que oscurezca.']]),
    'El municipio propone cine mensual; la subdirectora acepta si acaba de día.',
    'dice lo que propone el municipio y la condición que pone la subdirectora.', [
      ['des', 'El municipio y la subdirectora discrepan sobre el cine mensual en el patio.', 'la subdirectora acepta, con una condición: no discrepan.'],
      ['cru', 'La subdirectora propone el cine; el municipio pone una condición.', 'cambia quién propone y quién pone la condición.'],
      ['una', 'Un viernes al mes podría haber cine en el patio.', 'es solo lo del municipio: borra la condición de la subdirectora.'],
      ['agr', 'El municipio propone cine; la subdirectora acepta si es gratis.', 'la subdirectora no habla de precio, sino de la hora.'],
    ]), 'A'],
    [Q(T2('Celular en el recreo', ['mural', 'Periódico mural del colegio'],
      ['una madre de familia', ['El celular en el recreo aleja a los chicos del juego.']],
      ['un alumno de 4.º', ['En el recreo usamos el celular para hablar con la familia.']]),
    'La madre ve que aleja del juego; el alumno, que acerca a la familia.',
    'dice qué piensa cada uno y quién lo dice.', [
      ['acu', 'La madre y el alumno coinciden en que el celular aleja del juego.', 'el alumno no dice eso: dice para qué lo usa.'],
      ['cru', 'La madre lo usa con la familia; el alumno dice que aleja del juego.', 'cambia quién dice cada cosa.'],
      ['una', 'El celular en el recreo aleja a los chicos del juego.', 'es solo lo de la madre: borra al alumno.'],
      ['agr', 'La madre pide prohibir el celular en el recreo; el alumno lo defiende.', 'la madre no pide prohibirlo: dice lo que causa.'],
    ]), 'B'],
    [Q(T2('Separar la basura', ['mural', 'Periódico mural del colegio'],
      ['el director', ['Separar la basura ayuda a vender botellas para el colegio.']],
      ['la profesora de Ciencias', ['Separar la basura cuida el río que pasa cerca.']]),
    'Ambos quieren separar basura: él, por la venta; ella, por el río.',
    'dice en qué coinciden y la razón de cada uno.', [
      ['des', 'El director y la profesora no están de acuerdo en separar la basura.', 'los dos lo quieren: solo dan razones distintas.'],
      ['cru', 'El director quiere cuidar el río; la profesora, vender botellas.', 'cambia quién da cada razón.'],
      ['una', 'Separar la basura sirve para vender botellas del colegio.', 'es solo lo del director: borra a la profesora.'],
      ['agr', 'Los dos quieren separar la basura, y el río ya está limpio.', 'nadie dice que el río ya esté limpio.'],
    ]), 'C'],
    [Q(T2('Paseo de fin de año', ['mural', 'Mural del aula de 5.º B'],
      ['la delegada', ['El paseo debería ser a Sillustani, que queda cerca.']],
      ['el tutor', ['El paseo debería ser a la isla Amantaní, aunque cueste más.']]),
    'La delegada propone Sillustani, por cercano; el tutor, Amantaní, aunque cueste más.',
    'dice qué propone cada uno y por qué, sin borrar que piensan distinto.', [
      ['acu', 'La delegada y el tutor quieren ir de paseo a Sillustani, por cercano.', 'el tutor propone otra cosa: Amantaní.'],
      ['cru', 'La delegada propone Amantaní; el tutor prefiere Sillustani, porque queda más cerca.', 'cambia quién propone cada lugar.'],
      ['una', 'El paseo de fin de año debería ser a Sillustani.', 'es solo lo de la delegada: borra al tutor.'],
      ['agr', 'La delegada y el tutor proponen lugares, y gana el más barato.', 'nadie dice que gane el más barato.'],
    ]), 'D'],
  ];
  const AHORA_5 = [
    Q(T2('La merienda', ['mural', 'Mural del comedor'],
      ['la nutricionista', ['La merienda debe tener fruta.']],
      ['la cocinera', ['La merienda debe tener fruta de la zona, que es más barata.']]),
    'Ambas piden fruta; la cocinera, de la zona y barata.', 'dice en qué coinciden y lo que agrega la cocinera.', [
      ['des', 'La nutricionista y la cocinera no se ponen de acuerdo sobre la fruta.', 'las dos piden fruta: no discrepan.'],
      ['cru', 'La nutricionista pide fruta de la zona, porque así sale más barata.', 'lo de la zona y el precio lo dice la cocinera.'],
      ['una', 'Según la nutricionista, la merienda de los alumnos debe tener fruta.', 'borra lo que agrega la cocinera.'],
    ]),
    Q(T2('Cambiar el mural', ['mural', 'Mural del aula de 4.º A'],
      ['Elsa, la delegada', ['El periódico mural debe cambiar cada semana.']],
      ['el profesor Raúl', ['Cambiarlo cada semana cansa; mejor cada quince días.']]),
    'Elsa quiere cambiar el mural cada semana; el profesor, cada quince días.', 'dice qué quiere cada uno, sin borrar que piensan distinto.', [
      ['acu', 'Elsa y el profesor quieren cambiar el mural cada semana.', 'el profesor prefiere cada quince días.'],
      ['cru', 'Elsa prefiere cada quince días; el profesor, cada semana.', 'cambia quién quiere qué.'],
      ['agr', 'Elsa y el profesor quieren un mural nuevo, con fotografías de todo el aula.', 'nadie habla de fotos.'],
    ]),
    Q(T2('Aprender quena', ['mural', 'Mural de la casa de la cultura'],
      ['el profesor de Arte', ['La quena es el instrumento más fácil para empezar.']],
      ['una abuela del barrio', ['La quena es buena para empezar, porque cuesta poco.']]),
    'Ambos recomiendan la quena: él, por fácil; ella, por barata.', 'dice en qué coinciden y la razón de cada uno.', [
      ['des', 'El profesor de Arte y la abuela del barrio discrepan sobre la quena.', 'los dos la recomiendan: solo dan razones distintas.'],
      ['cru', 'El profesor la recomienda por lo barata; la abuela, porque es más fácil.', 'cambia quién da cada razón.'],
      ['una', 'La quena es el instrumento más fácil para empezar a tocar música.', 'es solo lo del profesor: borra a la abuela.'],
    ]),
    Q(T2('El lago sucio', ['mural', 'Periódico mural del colegio de Chucuito'],
      ['un pescador', ['El lago está sucio por la basura de la ciudad.']],
      ['un estudiante', ['El lago está sucio por las aguas del desagüe.']]),
    'Ambos dicen que el lago está sucio, pero culpan a cosas distintas.', 'dice en qué coinciden y que dan causas distintas.', [
      ['des', 'El pescador y el estudiante discuten si el lago está sucio.', 'los dos dicen que está sucio.'],
      ['cru', 'El pescador culpa al desagüe; el estudiante, a la basura.', 'cambia quién culpa a qué.'],
      ['una', 'El lago está sucio por la basura de la ciudad.', 'es solo lo del pescador: borra al estudiante.'],
    ]),
    Q(T2('Chompa y gorro', ['mural', 'Mural de la dirección'],
      ['la directora', ['En invierno se puede venir con chompa sobre el uniforme.']],
      ['los alumnos de 5.º', ['Pedimos venir con chompa y también con gorro.']]),
    'La directora permite la chompa; los alumnos piden también el gorro.', 'dice lo que permite una y lo que piden los otros.', [
      ['acu', 'Directora y alumnos aceptan chompa y gorro.', 'la directora no dice nada del gorro.'],
      ['cru', 'Los alumnos permiten la chompa; la directora pide el gorro.', 'cambia quién permite y quién pide.'],
      ['agr', 'La directora permite la chompa, pero prohíbe el gorro.', 'la directora no prohíbe el gorro: no habla de él.'],
    ]),
    Q(T2('Vacaciones de julio', ['mural', 'Periódico mural del colegio'],
      ['un padre de familia', ['Las vacaciones de julio deberían ser más largas, por el frío.']],
      ['una profesora', ['Si se alargan, habría que recuperar clases en diciembre.']]),
    'El padre pide alargar las vacaciones; la profesora avisa que se recuperarían clases.', 'dice lo que pide uno y lo que advierte la otra.', [
      ['acu', 'El padre y la profesora quieren vacaciones más largas en julio.', 'la profesora no pide eso: advierte lo que costaría.'],
      ['cru', 'La profesora pide alargar las vacaciones; el padre advierte que se recuperarían clases.', 'cambia quién pide y quién advierte.'],
      ['una', 'Las vacaciones de julio deberían ser más largas, por el frío.', 'es solo lo del padre: borra a la profesora.'],
    ]),
  ];

  const L1_5 = [
    [Q(T2('Media hora de recreo', ['mural', 'Mural del patio'],
      ['Rosa, la delegada', ['El recreo debería durar media hora, para comer con calma.']],
      ['el director', ['El recreo debe seguir en veinte minutos, para no perder clases.']]),
    'La delegada pide media hora de recreo; el director prefiere veinte minutos.', 'dice qué quiere cada uno y que no coinciden.', [
      ['acu', 'La delegada y el director quieren media hora de recreo.', 'el director quiere seguir con veinte minutos.'],
    ]), 'c'],
    [Q(T2('Leer en voz alta', ['mural', 'Mural de la biblioteca'],
      ['la profesora de Comunicación', ['Leer en voz alta ayuda a entender mejor.']],
      ['la bibliotecaria', ['Leer en voz alta ayuda a recordar lo leído.']]),
    'Las dos hablan bien de leer en voz alta, cada una por su razón.', 'dice en qué coinciden.', [
      ['des', 'La profesora y la bibliotecaria no están de acuerdo sobre leer en voz alta.', 'las dos hablan bien de leer en voz alta; solo dan razones distintas.'],
    ]), 'des'],
    [Q(T2('Qué sembrar', ['mural', 'Mural del huerto escolar'],
      ['el profesor de Ciencias', ['El huerto debe tener papa, porque crece bien aquí.']],
      ['el club de Cocina', ['El huerto debe tener hierbas, para usarlas en la cocina.']]),
    'El profesor quiere papa; el club de Cocina, hierbas para cocinar.', 'dice qué propone cada uno.', [
      ['cru', 'El profesor quiere hierbas para cocinar; el club, papa porque crece bien.', 'cruza a los autores: el profesor pide papa, y el club, hierbas.'],
    ]), 'cru'],
    [Q(T2('Buzo en invierno', ['mural', 'Mural del aula de 2.º C'],
      ['una madre de familia', ['El buzo abriga más que el uniforme en invierno.']],
      ['el tutor', ['El buzo se ensucia menos en las clases de campo.']]),
    'Ambos hablan bien del buzo: ella, porque abriga; él, porque se ensucia menos.', 'dice que coinciden y la razón de cada uno.', [
      ['des', 'La madre y el tutor discuten sobre el buzo.', 'los dos hablan bien del buzo; solo dan razones distintas.'],
    ]), 'c'],
    [Q(T2('La feria en la plaza', ['mural', 'Periódico mural del colegio'],
      ['una vendedora', ['La feria debe ser en la plaza, porque llega más gente.']],
      ['un vecino', ['La feria debe salir de la plaza, porque deja basura.']]),
    'La vendedora quiere la feria en la plaza; el vecino, sacarla de ahí.', 'dice qué quiere cada uno, sin borrar que piensan distinto.', [
      ['acu', 'La vendedora y el vecino quieren la feria en la plaza.', 'junta dos posturas contrarias: el vecino quiere sacarla de la plaza.'],
    ]), 'acu'],
  ];
  const L2_5 = [
    Q(T2('Tareas del fin de semana', ['mural', 'Mural del aula de 3.º A'],
      ['Luis, un alumno', ['Hay demasiadas tareas para el fin de semana.']],
      ['la profesora Nora', ['Las tareas del fin de semana son cortas y repasan lo de la semana.']]),
    'Luis siente que hay demasiadas tareas; la profesora dice que son cortas.', 'dice qué piensa cada uno.', [
      ['acu', 'Luis y la profesora Nora creen que hay demasiadas tareas de fin de semana.', 'la profesora dice que son cortas.'],
      ['cru', 'La profesora cree que hay demasiadas tareas; Luis, que son cortas.', 'cambia quién dice cada cosa.'],
    ]),
    Q(T2('La radio escolar', ['mural', 'Mural de la radio del colegio'],
      ['el locutor', ['La radio escolar debe pasar música andina.']],
      ['una alumna de 4.º', ['La radio escolar debe pasar noticias del colegio.']]),
    'El locutor propone música andina; la alumna, noticias del colegio.', 'dice qué propone cada uno.', [
      ['acu', 'El locutor y la alumna quieren que la radio escolar pase música andina.', 'la alumna propone noticias, no música.'],
      ['una', 'La radio escolar debe pasar noticias del colegio.', 'es solo lo de la alumna: borra al locutor.'],
    ]),
    Q(T2('La laguna baja', ['mural', 'Periódico mural del colegio de Lampa'],
      ['un pescador', ['La laguna tiene menos agua porque llueve menos.']],
      ['una bióloga', ['La laguna tiene menos agua porque se riega más con ella.']]),
    'Ambos ven menos agua, pero le dan causas distintas.', 'dice en qué coinciden y en qué no.', [
      ['des', 'El pescador y la bióloga discuten si la laguna perdió agua o no.', 'los dos dicen que tiene menos agua: discrepan en la causa.'],
      ['cru', 'El pescador culpa al riego; la bióloga, a que llueve menos.', 'cambia quién da cada causa.'],
    ]),
    Q(T2('Salir en grupo', ['mural', 'Mural de la dirección'],
      ['el director', ['Los alumnos deben salir en grupo, para cuidarse en el camino.']],
      ['el tutor de 1.º', ['Salir en grupo ayuda a hacer amigos.']]),
    'Salir en grupo: el director, por seguridad; el tutor, por amistad.', 'dice en qué coinciden y la razón de cada uno.', [
      ['des', 'El director y el tutor no se ponen de acuerdo sobre salir en grupo.', 'los dos hablan bien de salir en grupo, cada uno por su razón.'],
      ['una', 'Hay que salir en grupo para cuidarse en el camino.', 'es solo lo del director: borra al tutor.'],
    ]),
    Q(T2('El precio del pasaje', ['mural', 'Periódico mural del colegio'],
      ['los choferes', ['El pasaje debe subir a dos soles, porque subió la gasolina.']],
      ['una madre de familia', ['El pasaje debe quedar en un sol, porque muchos no pueden pagar más.']]),
    'Choferes: dos soles, por la gasolina; la madre: uno, porque muchos no pueden pagar.', 'dice qué pide cada uno y por qué, sin borrar que piensan distinto.', [
      ['acu', 'Los choferes y la madre aceptan que el pasaje suba a dos soles.', 'la madre pide que siga en un sol.'],
      ['agr', 'Los choferes piden dos soles, y la madre acepta si mejoran las combis.', 'la madre no pone esa condición.'],
    ]),
  ];
  const L3_5 = [
    Q(T2('Horas de deporte', ['mural', 'Mural de la sala de profesores'],
      ['la profesora de Educación Física', ['Hay que tener tres horas de deporte por semana: el cuerpo lo necesita.']],
      ['el profesor de Matemática', ['Dos horas de deporte bastan; la tercera debe ser de repaso.']]),
    'Ella pide tres horas de deporte; él, dos y una de repaso.',
    'dice qué propone cada uno, sin borrar que piensan distinto.', [
      ['acu', 'Los dos profesores quieren tres horas de deporte por semana.', 'el de Matemática quiere dos.'],
      ['cru', 'La profesora de deporte pide repaso; el de Matemática, tres horas.', 'cambia quién pide cada cosa.'],
      ['una', 'El cuerpo necesita tres horas de deporte cada semana.', 'es solo lo de la profesora: borra al de Matemática.'],
      ['agr', 'Ella pide tres horas de deporte; él, dos, porque no le gusta el deporte.', 'él no dice eso: dice que la tercera hora sea de repaso.'],
    ]),
    Q(T2('Bolsas de plástico', ['mural', 'Periódico mural del colegio'],
      ['una vendedora del mercado', ['Las bolsas de tela cuestan más, y los clientes no las traen.']],
      ['una profesora de Ciencias', ['Las bolsas de plástico tardan cientos de años en deshacerse.']]),
    'La profesora ve el daño del plástico; la vendedora, lo difícil de la tela.',
    'dice lo que señala cada una.', [
      ['acu', 'La vendedora y la profesora quieren dejar las bolsas de plástico.', 'la vendedora no dice eso: dice lo difícil de la tela.'],
      ['cru', 'La vendedora advierte el daño del plástico; la profesora, el precio de la tela.', 'cambia quién dice cada cosa.'],
      ['una', 'Las bolsas de plástico tardan cientos de años en deshacerse.', 'es solo lo de la profesora: borra a la vendedora.'],
      ['agr', 'La profesora advierte el daño del plástico y pide prohibirlo en el mercado.', 'la profesora no pide prohibir nada.'],
    ]),
    Q(T2('Examen oral', ['mural', 'Mural de la sala de profesores'],
      ['el profesor de Inglés', ['El examen oral muestra si el alumno sabe hablar.']],
      ['la directora', ['El examen oral toma mucho tiempo con aulas de cuarenta.']]),
    'Él valora lo que muestra el examen; a ella le preocupa el tiempo.',
    'dice lo que señala cada uno.', [
      ['acu', 'El profesor y la directora defienden el examen oral.', 'la directora advierte un problema; no lo defiende.'],
      ['cru', 'El profesor teme que tome tiempo; la directora valora lo que muestra.', 'cambia quién dice cada cosa.'],
      ['una', 'El examen oral muestra si un alumno sabe hablar inglés.', 'es solo lo del profesor: borra a la directora.'],
      ['agr', 'La directora quiere quitar el examen oral de Inglés.', 'la directora no pide quitarlo: dice cuánto tiempo toma.'],
    ]),
    Q(T2('Queuñas en el cerro', ['mural', 'Periódico mural del colegio de Lampa'],
      ['la comunidad', ['Hay que plantar queuñas en el cerro, porque son de aquí.']],
      ['el ingeniero forestal', ['La queuña es buena para el cerro porque aguanta las heladas.']]),
    'Ambos apoyan la queuña: la comunidad, por nativa; el ingeniero, por el frío.',
    'dice en qué coinciden y la razón de cada uno.', [
      ['des', 'La comunidad y el ingeniero no se ponen de acuerdo sobre plantar las queuñas.', 'los dos la apoyan.'],
      ['cru', 'La comunidad dice que aguanta heladas; el ingeniero, que es de aquí.', 'cambia quién da cada razón.'],
      ['una', 'La queuña es buena para el cerro porque aguanta las heladas.', 'es solo lo del ingeniero: borra a la comunidad.'],
      ['agr', 'Ambos apoyan la queuña, y el ingeniero dará los plantones.', 'nadie dice quién dará los plantones.'],
    ]),
    Q(T2('La hora de entrada', ['mural', 'Mural de la dirección'],
      ['los padres de familia', ['Entrar a las 8 es mejor, porque en la mañana hace mucho frío.']],
      ['los profesores', ['Entrar a las 7 y media da más tiempo para las clases.']]),
    'Los padres piden las 8, por el frío; los profesores, más temprano.',
    'dice qué prefiere cada uno y por qué los padres.', [
      ['acu', 'Padres y profesores coinciden en entrar a las 8 por el frío.', 'los profesores prefieren las 7 y media.'],
      ['cru', 'Los padres prefieren entrar más temprano; los profesores, a las 8.', 'cambia quién prefiere cada hora.'],
      ['una', 'Entrar a las 7 y media da más tiempo para las clases.', 'es solo lo de los profesores: borra a los padres.'],
      ['agr', 'Los padres piden entrar a las 8 por el frío, y los profesores aceptan.', 'los profesores no aceptan: prefieren otra hora.'],
    ]),
  ];

  // «En el mundo» de la idea 5. Verificado (3 dic, búsqueda web): la política «Neutral point of view» de Wikipedia,
  // uno de sus cinco pilares, pide representar de forma justa y proporcionada las posturas significativas publicadas
  // y no presentar opiniones como hechos.
  const MUNDO_5 = {
    hecho: 'Wikipedia pide decir quién sostiene cada postura',
    parrafos: [
      'Wikipedia es una enciclopedia que escriben voluntarios de todo el mundo. Una de sus reglas centrales, llamada «punto de vista neutral», pide presentar de forma justa y proporcionada las posturas importantes que se han publicado sobre un tema.',
      'La regla también pide no presentar una opinión como si fuera un hecho. Si dos especialistas no están de acuerdo, el artículo dice qué sostiene cada uno, en lugar de hacerlos decir lo mismo o de escoger a uno sin avisar.',
    ],
    pregunta: {
      texto: 'Dos agrónomos opinan distinto sobre cuándo sembrar papa en Puno. ¿Qué haría un artículo con esa regla?',
      opciones: [
        { id: 'c', texto: 'Contar qué propone cada uno y por qué', correcta: true },
        { id: 'e1', texto: 'Escribir que los dos piensan lo mismo', error: 'RV60', siFuera: 'Bien que buscaste juntar a los dos, pero no piensan lo mismo: decir eso borra el desacuerdo que el artículo debe contar.' },
        { id: 'e2', texto: 'Contar solo la opinión del más conocido', error: 'RV3', siFuera: 'Es cierto que esa opinión es importante, pero la regla pide presentar las dos: contar una sola borra a la otra.' },
      ],
      porque: 'Si dos especialistas discrepan, la regla pide presentar las dos posturas y decir quién sostiene cada una.',
    },
    fuente: 'Wikipedia, política «Punto de vista neutral» (Neutral point of view), uno de sus cinco pilares.',
  };

  const P_5 = piezas(I5, L1_5, L2_5, L3_5, ['A', 'B', 'C', 'A', 'B'], ['E', 'A', 'B', 'C', 'D'], 10, RES_5, AHORA_5);
  const sintesis = {
    id: 'sintesis',
    titulo: 'Sintetizar sin borrar voces',
    pregunta: '¿Cómo se juntan dos fuentes sin cambiar lo que dice cada una?',
    temas: ['Síntesis'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'La carta y su respuesta', texto: 'El club de lectura le escribió a la dirección una carta sobre el horario de la biblioteca, y la bibliotecaria respondió. Las dos están en el mural de la biblioteca.',
          pieza: 'rv-soporte', dibujo: { datos: figTx(CARTAS), estado: {} } },
        { titulo: 'Qué es sintetizar', texto: 'Sintetizar es juntar en pocas palabras lo que dicen dos fuentes o más. Cada fuente es una voz: quien la escribe. Una síntesis cuenta lo de todas, en qué coinciden y en qué no.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una de las cuatro síntesis. La tarjeta de abajo la muestra, y la lectura dice qué hace con cada voz: la recoge, la cambia o la borra.' },
      ],
    },
    actividad: 'Comparar cuatro síntesis de una carta y su respuesta.',
    aprendizaje: 'Una síntesis dice en qué coinciden las fuentes y en qué no, y quién dice qué, sin borrar a ninguna.',
    ejemplos: P_5.ejemplos,
    juega: JUEGO_5,
    predice: prediceDe(P5, 'Dos fuentes en el periódico mural hablan de caminar al colegio. ¿Qué síntesis es fiel a los dos?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'cb1'], 'i'), 'Coincide: los dos recomiendan caminar, cada uno por su razón.'),
    mira: {
      haz: ['Lee al municipio escolar', 'Mira si discrepan', 'Escribe la síntesis'],
      datos: figTx(CAMINAR),
      voz: 'Primero lo que dice cada uno; después, si coinciden.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La profesora de Educación Física recomienda caminar por la salud: media hora al día fortalece el corazón.',
          ecuacion: [cubre('profesora'), ': la salud'] },
        { estado: marcar(['s1', 'sb1'], 'i', { nuevo: ['sb1'] }), texto: 'El municipio escolar también lo recomienda, pero por otra razón: el pasaje y los carros en la puerta.',
          ecuacion: [cubre('municipio'), ': el ahorro'] },
        { estado: marcar(['s1', 'sb1'], 'i'), texto: 'No discrepan: los dos dicen que caminar conviene. Solo dan razones distintas, y esas razones se suman.',
          ecuacion: ['razones distintas ≠ ', prop('desacuerdo')] },
        { estado: marcar(['s1', 'sb1'], 'i'), texto: 'La síntesis fiel dice en qué coinciden y da la razón de cada uno, sin cruzarlas: la salud es de la profesora; el ahorro, del municipio.',
          ecuacion: [justo('síntesis'), ': en qué coinciden + quién da cada razón'] },
      ],
    },
    regla: {
      texto: 'Una síntesis junta lo que dicen dos fuentes o más sin borrar ninguna voz: dice en qué coinciden, en qué no y quién dice qué. Si coinciden por razones distintas, no discrepan; si discrepan, no se las junta como si dijeran lo mismo; y lo que dice una no se le pone a la otra.',
      ecuacion: [justo('síntesis'), ' = ', cubre('lo de cada voz'), ' + quién lo dice'],
      voz: 'Antes de elegir, di qué dice cada fuente.',
      condicion: 'están todas las voces, cada una con lo suyo, y se dice si coinciden o no.',
      dibujo: fig(figTx(CAMINAR), marcar(['s1', 'sb1'], 'i')),
    },
    mundo: MUNDO_5,
    resuelve: P_5.resuelve,
    ahoraTu: P_5.ahoraTu,
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // Idea 1: resumen, esencial y fiel; idea 2: alcance y generalizar; idea 3: paráfrasis y original; idea 4: resumen
  // interpretativo y orden temporal; idea 5: síntesis, fuente y voz. «Suprimir», «excepción», «condición», «causa»,
  // «concesión», «cuantificador» y «relación» ya son de otras unidades del curso. Los ejemplos no traen la respuesta de
  // ninguna predicción (ni la excepción del comedor, ni «algunas papas», ni la final de ajedrez, ni las aulas
  // pintadas, ni caminar al colegio); lo prueba resumen-y-sintesis.test.js.
  const G_1 = [
    { termino: 'resumen', def: 'Texto breve que dice lo esencial de otro, sin agregar nada que el otro no diga.',
      simple: 'Lo mismo que dice un texto, pero más corto.',
      ejemplos: ['El resumen de una invitación dice quién invita, a qué, dónde y cuándo.', 'Un resumen de tres líneas puede salir de una página entera.', 'Quien lee un buen resumen sabe lo mismo que quien leyó todo.'],
      formas: ['resumen', 'resúmenes', 'resumir', 'resume', 'resumirlo'], ver: ['esencial', 'fiel'] },
    { termino: 'esencial', def: 'Lo que un texto necesita para decir lo que dice: sin eso, dice otra cosa o dice menos.',
      simple: 'Lo que no se puede quitar sin cambiar el mensaje.',
      ejemplos: ['En una invitación, la fecha y el lugar son esenciales.', 'En una receta, las cantidades son esenciales.', 'Un adorno como «ya verán» no es esencial.'],
      formas: ['esencial', 'esenciales', 'lo esencial'], ver: ['resumen'] },
    { termino: 'fiel', def: 'Dicho de un resumen o de una versión: que dice lo mismo que el texto, sin quitar ni agregar.',
      simple: 'Que no cambia lo que el texto dice.',
      ejemplos: ['«Taller cada jueves» es fiel a «El taller será todos los jueves».', 'Un resumen que inventa un premio no es fiel.', 'Una versión fiel puede usar otras palabras.'],
      formas: ['fiel', 'fieles'], ver: ['resumen'] },
  ];
  const G_2 = [
    { termino: 'alcance', def: 'De cuántos habla una frase y con cuánta seguridad lo dice: algunos o todos; puede o siempre.',
      simple: 'A cuántos toca una frase, y qué tan segura está.',
      ejemplos: ['«Algunos alumnos» y «todos los alumnos» tienen distinto alcance.', '«Puede llover» es menos seguro que «lloverá».', '«Casi nunca» no es lo mismo que «nunca».'],
      formas: ['alcance'], ver: ['generalizar'] },
    { termino: 'generalizar', def: 'Decir algo de todo un grupo, o con una palabra que abarca varias cosas.',
      simple: 'Pasar de unos casos a todo el grupo.',
      ejemplos: ['«Trajo papas, ocas y ollucos» se generaliza como «trajo tubérculos».', 'Pasar de «tres alumnos de 5.º» a «todo 5.º» es generalizar de más.', 'Generalizar bien no cambia lo que el texto dice.'],
      formas: ['generalizar', 'generaliza', 'generalizan', 'generaliza de más'], ver: ['alcance'] },
  ];
  const G_3 = [
    { termino: 'paráfrasis', def: 'Versión de un texto con otras palabras, que dice lo mismo que él.',
      simple: 'Decir lo mismo, pero con tus palabras.',
      ejemplos: ['«La tienda abre a las seis» puede decirse «A las seis empieza a atender la tienda».', 'Una paráfrasis puede usar sinónimos.', 'Si agrega un dato, ya no es una paráfrasis.'],
      formas: ['paráfrasis', 'parafrasear', 'parafrasea', 'parafraseo'], ver: ['original'] },
    { termino: 'original', def: 'El texto del que sale una paráfrasis o un resumen.',
      simple: 'El texto de donde se parte.',
      ejemplos: ['El mensaje de la tutora es el original; lo que repite una mamá, su versión.', 'Para comprobar una versión, se vuelve al original.', 'La versión no puede decir más que el original.'],
      formas: ['original'], ver: ['paráfrasis'] },
  ];
  const G_4 = [
    { termino: 'resumen interpretativo', def: 'Resumen que junta varias ideas del texto en una sola oración, con la relación que el texto les da.',
      simple: 'Un resumen que une las ideas, sin copiarlas una por una.',
      ejemplos: ['«Aunque granizó, la feria siguió» junta dos oraciones de un texto.', 'Se escribe con palabras propias.', 'Pide leer el texto entero antes de escribir.'],
      formas: ['resumen interpretativo', 'resúmenes interpretativos'], ver: ['orden temporal'] },
    { termino: 'orden temporal', def: 'El orden en que pasan los hechos: cuál va primero y cuál después.',
      simple: 'Qué pasó primero y qué pasó después.',
      ejemplos: ['«Primero», «luego» y «al final» marcan el orden temporal.', 'Un horario de clases sigue un orden temporal.', 'Una receta da sus pasos en orden temporal.'],
      formas: ['orden temporal'], ver: ['resumen interpretativo'] },
  ];
  const G_5 = [
    { termino: 'síntesis', def: 'Texto breve que junta lo que dicen dos fuentes o más: en qué coinciden y quién dice qué.',
      simple: 'Juntar lo que dicen varios, sin borrar a ninguno.',
      ejemplos: ['Una síntesis de dos cartas dice qué pide cada una.', 'Si dos personas opinan distinto, la síntesis lo dice.', 'Una síntesis no trae la opinión de quien la escribe.'],
      formas: ['síntesis', 'sintetizar', 'sintetiza'], ver: ['fuente', 'voz'] },
    { termino: 'fuente', def: 'Persona o texto de donde sale una información o una opinión.',
      simple: 'De dónde sale lo que se dice.',
      ejemplos: ['En una noticia, la fuente puede ser un vecino que vio algo.', 'Un libro de Historia es una fuente.', 'Dos fuentes pueden decir cosas distintas.'],
      formas: ['fuente', 'fuentes'], ver: ['síntesis'] },
    { termino: 'voz', def: 'Cada persona o texto que dice algo en una síntesis o en una discusión.',
      simple: 'Quién habla, con lo que dice.',
      ejemplos: ['En una carta y su respuesta hay dos voces.', 'Borrar una voz es dejar fuera lo que dijo.', 'Cada voz se nombra por quien habla.'],
      formas: ['voz', 'voces'], ver: ['síntesis'] },
  ];

  // La historia: antes el título decía «Matriz…» y el enlace iba al diccionario del CVC. Kintsch y van Dijk (1978)
  // describen las macrorreglas con las que un lector resume: suprimir, generalizar y construir.
  const HISTORIA = {
    texto: 'En 1978, el psicólogo Walter Kintsch y el lingüista Teun van Dijk describieron cómo resume un lector: quita lo que no hace falta, cambia una lista por una palabra que la abarque y junta varias ideas en una que las contiene. A esas operaciones las llamaron macrorreglas.',
    pregunta: '¿Al resumir, se puede cambiar una lista por una palabra que la abarque?',
    fuente: { titulo: 'Kintsch y van Dijk (1978), «Toward a model of text comprehension and production», Psychological Review 85(5)', url: 'https://doi.org/10.1037/0033-295X.85.5.363' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos ----------
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaQuitar = Object.assign({ id: 'quitar', titulo: 'El aviso de la biblioteca', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Tacha solo el ejemplo.', logrado: val => tachadas1(val).join() === '2', bien: 'Sin Rosa, el aviso dice lo mismo.' },
      { texto: 'Tacha la oración que dice por cuántos días prestan.', logrado: val => tachadas1(val).join() === '4',
        bien: 'La lectura avisa: sin la 4, nadie sabe cuándo devolver el libro.' },
      { texto: 'Guarda un aviso con una oración tachada y otro con dos.',
        logrado: (val, g) => guarda(val, g, x => tachadas1(x).length === 1) && guarda(val, g, x => tachadas1(x).length === 2),
        bien: 'Más corto no siempre es mejor: depende de qué se tacha.' },
    ] });
  const mesaResumen = Object.assign({ id: 'arma-resumen', titulo: 'La nota del taller', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Arma un resumen que diga «nadie avanzó».', logrado: val => val.p === 'nadie', bien: 'La 2 lo desmiente: la mayoría avanzó.' },
      { texto: 'Arma uno que hable de una parte de 2.º, pero diga que nadie avanzó.', logrado: val => val.q === 'parte' && val.p === 'nadie',
        bien: 'Acierta en quiénes, pero no en qué pasó: la 2 dice que la mayoría avanzó.' },
      { texto: 'Guarda dos resúmenes que cambien el alcance de dos maneras distintas.',
        logrado: (val, g) => guarda(val, g, x => x.q === 'todo') && guarda(val, g, x => x.q === 'parte' && x.p !== 'mayoria'),
        bien: 'Uno estira a quiénes fueron; el otro cambia lo que pasó.' },
    ] });
  const mesaParafrasis = Object.assign({ id: 'parafrasis', titulo: 'El mensaje de la tutora', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Busca la versión que quita algo, y toca esa parte.', logrado: val => val.v === 'C' && val.p1 === 1 && !val.p2,
        bien: 'La C no dice por qué faltó Rosa.' },
      { texto: 'Toca la parte que da vuelta quién tiene fiebre.', logrado: val => val.v === 'D' && val.p1 === 1 && !val.p2,
        bien: 'En el mensaje, la fiebre es de Rosa.' },
      { texto: 'Guarda una parte que diga lo mismo y otra que cambie algo.',
        logrado: (val, g) => guarda(val, g, x => [1, 2].filter(k => x[`p${k}`]).length === 1 && VERS3[x.v].o[x.p1 ? 0 : 1][1] === 'igual')
          && guarda(val, g, x => [1, 2].filter(k => x[`p${k}`]).length === 1 && VERS3[x.v].o[x.p1 ? 0 : 1][1] !== 'igual'),
        bien: 'Otras palabras no cambian nada; un dato de más, sí.' },
    ] });
  const mesaRelacion = Object.assign({ id: 'relacion', titulo: 'La quinua de Cabana', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Arma un resumen con «porque» y mira qué dice la lectura.', logrado: val => val.r === 'porque', bien: 'La 2 dice «aun así»: llover menos no ayudó.' },
      { texto: 'Con «aunque», elige lo que no explica la cosecha.', logrado: val => val.r === 'aunque' && val.x === 'lluvia', bien: 'La lluvia fue menos: lo que ayudó está en la 3.' },
      { texto: 'Guarda un resumen con «y» y otro con «aunque».', logrado: (val, g) => guarda(val, g, x => x.r === 'y') && guarda(val, g, x => x.r === 'aunque'),
        bien: 'Con «y» se pierde lo que el «aun así» decía.' },
    ] });
  const mesaSintesis = Object.assign({ id: 'sintesis', titulo: 'La carta y su respuesta', pieza: 'rv-soporte' }, sinMision(JUEGO_5), {
    invitaciones: [
      { texto: 'Busca la síntesis que deja hablar a los dos.', logrado: val => val.s === 'A', bien: 'La A: cada voz, con lo que pide.' },
      { texto: 'Busca la que junta a los dos como si pidieran lo mismo.', logrado: val => val.s === 'B', bien: 'La bibliotecaria no quiere abrir los sábados.' },
      { texto: 'Guarda la síntesis fiel y la que borra una voz.', logrado: (val, g) => guarda(val, g, x => x.s === 'A') && guarda(val, g, x => x.s === 'D'),
        bien: 'Las dos son cortas; solo una deja hablar a los dos.' },
    ] });

  return {
    unidad: 'razonamiento-verbal.resumen-y-sintesis',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/resumen-y-sintesis.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4, ...G_5],
    laboratorio: [mesaQuitar, mesaResumen, mesaParafrasis, mesaRelacion, mesaSintesis],
    // A qué idea pertenece cada mesa. «arma-resumen», «parafrasis» y «sintesis» conservan su id con el juego nuevo de
    // su idea (etapa 13); «quitar» y «relacion» son nuevas.
    laboratorioIdeas: {
      quitar: ['suprimir'],
      'arma-resumen': ['alcance'],
      parafrasis: ['parafrasis'],
      relacion: ['relaciones'],
      sintesis: ['sintesis'],
    },
    ideas: [suprimir, alcance, parafrasis, relaciones, sintesis],
  };
});
