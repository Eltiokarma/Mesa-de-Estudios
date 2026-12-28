/*
 * Teoría de «Inferencias» (razonamiento-verbal.inferencias). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Se rehace por el contrato «se entiende sin profesor» (etapa 14, docs/plan-calidad.md §7), con la propuesta de
 * docs/etapa14/propuesta-razonamiento-verbal.md como guion (Gerson delegó el criterio y revisa después):
 *   1. dicho-o-inferido    «Dicho, inferido, posible o contradicho»   nueva
 *   2. necesaria-probable  «Segura, probable o sin respaldo»          rehecha (conserva su id)
 *   3. implicito           «Lo que se da por supuesto»                rehecha (conserva su id)
 *   4. intencion-global    «La intención sale del todo»               rehecha (conserva su id)
 * Pide «Tema e idea principal». No usa como términos «compatible» ni «incompatible» (Compatibilidad), «extrapolar»
 * (Extrapolación), «tesis» ni «argumento» (Textos argumentativos): dice «posible», «contradice», «se sigue».
 * Objeto de la primera pantalla en verbal: el texto en su soporte, con quién lo escribe y para quién (rv-soporte).
 * Textos propios (regla 5): ninguno copia un examen ni un manual. San Marcos pregunta «¿qué se infiere?», «¿qué se
 * deduce?» y «¿cuál es la intención del autor?»; los niveles 3 siguen esa forma.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: decir qué se infiere de un texto, con qué fuerza, qué da por supuesto y qué busca, y por qué las otras
 *   lecturas no se siguen (copian, agregan, contradicen, generalizan o dan vuelta la regla).
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin audio, sin profesor.
 *   Resultado observable: elige una conclusión y ve qué oraciones la obligan; tapa una oración y ve qué conclusión cae;
 *   cambia una palabra y ve qué se da por supuesto; marca las partes de un aviso y ve qué busca el todo.
 *   Orden de atención: 1.º el texto en su soporte · 2.º la conclusión o la oración tocada · 3.º la lectura (dicho,
 *   inferido, posible, contradicho; segura o probable; qué supone; qué hace cada parte).
 *   Estados: la oración que sostiene (turquesa) · lo que choca o no tiene apoyo (naranja) · lo que se infiere (violeta)
 *   · lo tapado (banda gris).
 *
 * Colores (regla 4; paleta de lectura con papel fijo en todo verbal): la evidencia, i (turquesa); lo que engaña, choca
 * o se queda sin apoyo, o (naranja); lo que se infiere o la respuesta, f (violeta). Las marcas van como fondo de la
 * oración entera (estado.fondo de rv-soporte), sin subrayado. Sin verde ni carmín. Lo comprueba inferencias.test.js.
 * Códigos (docs/investigacion/razonamiento-verbal-ideas-erroneas.md y contenido/razonamiento-verbal/codigos.json): RV3,
 * RV6, RV7, RV8, RV9, RV11, RV13, RV33, RV34, RVR2 y RVR3 (estos dos, hipótesis de Resumen y síntesis, sirven aquí con
 * su mismo sentido: dar por segura una posibilidad y dar vuelta una relación). Ninguno nuevo.
 * Regla 1 en verbal: cada pregunta trae su inferencia y sus trampas, y cada trampa es de una familia de error (FAM)
 * con su código. El código comprueba lo que se puede comprobar sin leer: que una trampa que generaliza o da por seguro
 * trae una palabra absoluta que el texto no tiene; que la inferencia no trae ninguna; que la que copia repite el texto;
 * que dos trampas de una pregunta no comparten familia; y los topes. La clave de cada texto se revisó aparte, en la
 * prueba de la unidad, con un juez escrito leyendo los textos (no usa estas funciones).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // ---------- Ayudantes de color y de examen (los de Resumen y síntesis) ----------
  const pinto = v => t => (String(t).length > 14 ? { v, t, largo: true } : { v, t });
  const cubre = pinto('c-i'), prop = pinto('c-o'), justo = pinto('c-f');
  // La letra de una alternativa, en negrita: la descartada en naranja y la correcta en violeta. El U+2060 (invisible)
  // evita que la letra sola salga en cursiva, como una variable (nucleo/ecuacion.js, LETRA).
  const mala = L => ({ v: 'c-o', t: `${L}⁠` }), buena = L => ({ v: 'c-f', t: `${L}⁠` });
  const sinMision = j => Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'mision'));
  const LETRAS = 'ABCDE';
  const falla = m => { throw new Error(`inferencias: ${m}`); };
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
  // La hoja del simulacro: el texto (su lugar y su firma arriba) y las alternativas al pie.
  function simTx(numero, tx, alts, pregunta) {
    const ids = idsDe(tx, 'h');
    const hojas = tx.hojas.map((h, j) => Object.assign({ id: `h${j}`, titulo: `${tx.lugar} · ${tx.nombre}`, oraciones: h.o.map((t, k) => ({ id: ids[j][k], t })) },
      h.de ? { de: h.de } : {}, h.para ? { para: h.para } : {}));
    return { soporte: 'simulacro', numero, hojas, pregunta: alts ? pregunta : null, alternativas: (alts || []).map((t, k) => ({ id: LETRAS[k], t })) };
  }

  // ---------- Las trampas: once familias de error, cada una con su código ----------
  // abre: lo que pensó bien quien la elige (el `siFuera` empieza por ahí; vale para toda pregunta de la familia).
  // trampa: por qué tienta (la «La trampa» de un ejemplo de nivel 2, después de la letra).
  const FAM = {
    lit: { cod: 'RV6', abre: 'Es cierto que eso dice el texto', trampa: 'repite lo que el texto ya dice, y por eso parece segura; pero no es algo que se saque de él.' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría pasar', trampa: 'suena lógica y el texto no la impide; pero tampoco la obliga: va más allá de lo que dice.' },
    con: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el texto', trampa: 'nombra lo mismo que el texto; pero dice lo contrario de una de sus oraciones.' },
    abs: { cod: 'RV11', abre: 'Bien que buscaste algo que el texto permita decir', trampa: 'se parece a lo que dice el texto; pero lo estira a todos, a siempre o a nunca.' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso puede pasar en la vida', trampa: 'suena a algo que uno sabe del mundo; pero el texto no lo dice ni lo obliga.' },
    cer: { cod: 'RVR2', abre: 'Bien que viste el patrón del texto', trampa: 'recoge el patrón del texto; pero lo da por seguro, y un patrón puede fallar.' },
    inv: { cod: 'RVR3', abre: 'Es cierto que usa la regla del texto', trampa: 'usa la regla del texto; pero la lee al revés.' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste agregar nada al texto', trampa: 'parece prudente; pero el texto sí permite sacar algo.' },
    par: { cod: 'RV3', abre: 'Es cierto que esa parte está en el texto', trampa: 'copia lo que hace una parte del texto; pero deja fuera cómo termina.' },
    tema: { cod: 'RV13', abre: 'Es cierto que el texto habla de eso', trampa: 'dice de qué habla el texto o cómo lo cuenta; pero no qué busca.' },
    aut: { cod: 'RV33', abre: 'Bien que leíste lo que el texto menciona', trampa: 'le pone al texto una postura que no toma: la de alguien que cita, o una que no aparece.' },
  };
  // Palabras que fijan el alcance o la seguridad: si una trampa que generaliza o da por seguro no trae una que el texto
  // no tenga, no es de su familia; si la inferencia trae una que el texto no tiene, dice más de lo que se sigue.
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'solo', 'únicamente', 'seguro', 'seguridad', 'certeza', 'duda', 'único', 'única'];
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));
  const absNuevas = (frase, tx) => { const p = palabrasDe(frase), t = palabrasDe(todoTx(tx)); return ABS.filter(w => p.has(w) && !t.has(w)); };
  const VACIAS = new Set('que el la los las un una unos unas de del a al en y o se su sus con por para es no lo le como'.split(' '));
  const llenas = s => [...palabrasDe(s)].filter(w => !VACIAS.has(w));

  // Q(tx, buena, porque, malas): una pregunta. malas = [[familia, texto, por]]: `por` dice, contra el texto, por qué esa
  // lectura no se sigue (empieza en minúscula y termina en punto).
  function Q(tx, bien, porque, malas) {
    const dd = `«${tx.nombre}»`;
    const todas = [bien, ...malas.map(m => m[1])];
    todas.forEach(t => { if (palabras(t) > 14) falla(`${dd}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== todas.length) falla(`${dd}: dos lecturas iguales`);
    if (absNuevas(bien, tx).length) falla(`${dd}: la buena trae «${absNuevas(bien, tx)}», que el texto no tiene`);
    const fams = malas.map(m => m[0]);
    if (new Set(fams).size !== fams.length) falla(`${dd}: dos trampas de la misma familia`);
    const tx0 = palabrasDe(todoTx(tx));
    for (const [f, t, por] of malas) {
      if (!FAM[f]) falla(`${dd}: familia ${f}`);
      if (!/^[a-z«áéíóúñ]/.test(por) || !/\.$/.test(por)) falla(`${dd}: el porqué de «${t}» empieza en minúscula y termina en punto`);
      if (['abs', 'cer'].includes(f) && !absNuevas(t, tx).length) falla(`${dd}: «${t}» (${f}) sin una palabra absoluta que el texto no tenga`);
      if (f === 'lit') { const w = llenas(t); if (w.filter(x => tx0.has(x)).length < 0.7 * w.length) falla(`${dd}: «${t}» (lit) no repite el texto`); }
      if (f === 'nada' && !/nada|no se sabe/i.test(t)) falla(`${dd}: «${t}» (nada) sin «nada» ni «no se sabe»`);
    }
    if (!/^[a-z«áéíóúñ]/.test(porque) || !/\.$/.test(porque)) falla(`${dd}: el porqué de la buena`);
    return { tx, bien, porque, malas: malas.map(([f, t, por]) => ({ f, t, por, cod: FAM[f].cod })) };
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
  // I = { id, preg: la pregunta del examen, juzga: la de nivel 1, etq: la tarjeta de nivel 1, si: lo que dice la
  // respuesta de la buena, datos: las líneas de Datos }.
  function ejemplo1(I, q, ver) {
    const m = ver === 'c' ? null : q.malas.find(x => x.f === ver);
    if (ver !== 'c' && !m) falla(`«${q.tx.nombre}»: no hay trampa ${ver}`);
    const t = m ? m.t : q.bien;
    return {
      nivel: 1, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}»: ${I.juzga}`,
      figura: fig(figTx(q.tx, 's', { etiqueta: I.etq, t }), {}),
      solucion: [{ texto: m ? [justo('No'), `. ${may(m.por)}`] : [justo('Sí'), `. ${may(q.porque)}`] }],
      respuesta: [justo(m ? 'No' : 'Sí')],
    };
  }
  function ejemplo2(I, q, L) {
    const alts = alternativas(q, 3, L), primera = alts.find(a => !a.bien);
    return {
      nivel: 2, titulo: q.tx.nombre, datos: I.datos,
      enunciado: `«${q.tx.nombre}». ${I.preg}`,
      alternativas: alts.map(a => a.t),
      figura: fig(figTx(q.tx), {}),
      solucion: [{ texto: [buena(L), `: ${may(q.porque)}`] }, { texto: [cubre('La trampa'), ': ', mala(primera.L), ` ${FAM[primera.m.f].trampa}`] }, ...descartes(alts).map(texto => ({ texto }))],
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
    const h = q.tx.hojas[0], quien = `Lo escribe ${h.de}${h.para ? `, para ${h.para}` : ''}.`;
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
          dibujo: { datos: sop, estado: { marcas: { [R.L]: 'f' }, tachar: alts.filter(a => !a.bien).map(a => a.L), fondo: true } } },
      ],
    };
  }
  // «Ahora tú»: el texto en su soporte, la buena y tres trampas.
  function ahoraDe(I, q, s) {
    const ops = opcionesDe(q, 3);
    return {
      pregunta: `«${q.tx.nombre}». ${I.preg}`, datos: I.datos, dibujo: { datos: figTx(q.tx), estado: {} },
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
  // La Predice de una idea (sin Datos): la buena y tres trampas, con el texto en su soporte.
  function prediceDe(q, pregunta, voz, revelar, coincide) {
    return { pregunta, voz, opciones: opcionesDe(q, 3), dibujo: fig(figTx(q.tx, 'c')), revelar: fig(figTx(q.tx, 'c'), revelar), coincide };
  }

  // ---------- Idea 1: dicho, inferido, posible o contradicho (nueva, etapa 14) ----------
  // Frente a un texto, una frase puede estar escrita en él, inferirse (no está escrita, pero sus oraciones la
  // obligan), ser solo posible (no la dice ni la impide) o chocar con él. Solo la segunda es una inferencia.
  const I1 = {
    id: 'dicho-o-inferido', preg: '¿Qué se infiere del texto?', juzga: '¿esto se infiere del texto? ¿Por qué?', etq: 'Conclusión',
    si: 'se infiere del texto', vozAhora: 'Otro texto. ¿Qué oraciones juntas obligan una conclusión?',
    pide: 'Piden lo que se infiere: lo que no está escrito, pero las oraciones del texto obligan.',
    reglaCorta: 'Se infiere lo que el texto no escribe, pero sus oraciones obligan. Lo que ya está escrito, lo que el texto no impide y lo que choca con él no se infieren.',
    datos: ['Dicho: está escrito en el texto, con esas u otras palabras.', 'Se infiere: no está escrito, pero las oraciones del texto lo obligan.', 'Posible: el texto no lo dice ni lo impide.', 'Contradice: choca con lo que dice una oración del texto.'],
  };

  // El juego: el aviso del corte de agua, y cuatro conclusiones que se prueban contra él.
  const AGUA = T('Corte de agua', ['mural', 'Mural de la casa comunal de Chucuito', 'la junta vecinal', 'los vecinos'], [
    'El agua se cortará el miércoles, de 8 a 4.',
    'La cisterna municipal llegará a la plaza a las 10.',
    'Cada familia podrá llenar dos baldes.',
  ]);
  const CON1 = {
    A: 'Cuando llegue la cisterna, los caños seguirán sin agua.',
    B: 'Cada familia podrá llenar dos baldes.',
    C: 'La cisterna traerá agua de un pozo de Chucuito.',
    D: 'Cada familia llenará los baldes que quiera.',
  };
  // [oraciones que se marcan, su color, color de la conclusión, lectura]
  const EST1 = {
    A: [['s1', 's2'], 'i', 'f', [justo('Se infiere'), ': la 1 y la 2 juntas la obligan.']],
    B: [['s3'], 'i', 'i', [cubre('Dicho'), ': la 3 ya lo escribe.']],
    C: [[], 'i', null, [prop('Posible'), ': el aviso no lo dice ni lo impide.']],
    D: [['s3'], 'o', 'o', [prop('Contradice'), ': la 3 dice dos baldes por familia.']],
  };
  const JUEGO_1 = {
    consigna: 'La junta vecinal pegó este aviso en el mural. Elige una conclusión y compárala con lo que dice cada oración.',
    mision: { texto: 'Busca la conclusión que el aviso no escribe, pero obliga.', logrado: val => val.c === 'A',
      bien: 'La A: el corte dura de 8 a 4, y la cisterna llega a las 10.' },
    voz: '¿Está escrita? ¿La obligan? ¿O solo podría pasar?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que la sostiene o la dice' }, { s: prop('naranja'), t: 'lo que choca o no tiene apoyo' }, { s: justo('violeta'), t: 'lo que se infiere' }],
    controles: [{ id: 'c', etiqueta: 'Conclusión', opciones: ['A', 'B', 'C', 'D'].map(x => ({ valor: x, texto: x })), inicio: 'B' }],
    dibujo: val => {
      const [ids, c, cf] = EST1[val.c];
      const marcas = Object.assign(Object.fromEntries(ids.map(i => [i, c])), cf ? { frase: cf } : {});
      return { datos: figTx(AGUA, 's', { etiqueta: `Conclusión ${val.c}`, t: CON1[val.c] }), estado: { marcas, fondo: true } };
    },
    lectura: val => EST1[val.c][3],
    minimo: 3,
  };

  // La predicción: dos horas que hay que juntar. El juego juntó un horario y una hora; aquí la conclusión es un orden.
  const TALLER = T('Taller de dibujo', ['puerta', 'Puerta de la biblioteca municipal', 'la biblioteca', 'los participantes'], [
    'La sala A estará cerrada hasta las dos de la tarde.',
    'El taller de dibujo empieza a la una, en la sala B.',
  ]);
  const P1 = Q(TALLER, 'El taller empieza cuando la sala A todavía está cerrada.',
    'a la una la sala A sigue cerrada, porque abre recién a las dos. Eso no está escrito: sale de juntar las dos horas.', [
      ['lit', 'El taller de dibujo empieza a la una, en la sala B.', 'eso ya lo dice la oración 2: está escrito, no se saca de nada.'],
      ['ext', 'El taller de dibujo dura una hora y termina a las dos.', 'el aviso no dice cuánto dura el taller.'],
      ['abs', 'Toda la biblioteca está cerrada hasta las dos.', 'solo la sala A está cerrada; en la sala B hay taller a la una.'],
    ]);

  // «Así se resuelve» y «Ahora tú» (idea 1): textos distintos de los ejemplos, del juego y de la predicción.
  const RES_1 = [
    [Q(T('Charla en la posta', ['puerta', 'Puerta de la posta de Ácora', 'la posta', 'las familias'], [
      'La charla sobre la anemia empieza a las 10 y dura media hora.', 'Las vacunas se ponen desde las 11, en la misma sala.',
    ]), 'Cuando empiecen las vacunas, ya habrá acabado la charla.',
    'la charla acaba a las 10 y media, antes de las 11. Juntas, las dos oraciones lo obligan.', [
      ['lit', 'La charla sobre la anemia dura media hora.', 'eso ya lo dice la oración 1.'],
      ['ext', 'Después de la charla, regalan fruta a todos los niños que fueron.', 'el aviso no habla de fruta: podría pasar, pero nada lo obliga.'],
      ['con', 'La charla y las vacunas se hacen a la misma hora.', 'la charla es de 10 a 10 y media, y las vacunas empiezan a las 11.'],
      ['abs', 'Todos los niños de la charla se vacunan a las 11.', 'el aviso no dice quiénes se vacunan, ni que sean todos.'],
    ]), 'C'],
    [Q(T('Bus a Arequipa', ['cartel', 'Terminal terrestre de Juliaca', 'la empresa de buses', 'los pasajeros'], [
      'El bus a Arequipa sale de Juliaca a las 9 de la noche.', 'El viaje dura unas cinco horas.',
    ]), 'Llegará a Arequipa a eso de las 2 de la madrugada.',
    'de las 9 de la noche, cinco horas después son las 2 de la madrugada. Sale de juntar la hora y la duración.', [
      ['lit', 'El bus a Arequipa sale de Juliaca a las 9 de la noche.', 'eso ya lo dice la oración 1.'],
      ['ext', 'El bus para a cenar a mitad del camino.', 'el cartel no dice que pare: podría ser, pero no se sigue.'],
      ['con', 'El bus llega a Arequipa antes de la medianoche.', 'con cinco horas de viaje, llega pasada la medianoche.'],
      ['mun', 'El bus viaja de noche porque el pasaje es más barato.', 'el cartel no dice por qué viaja de noche.'],
    ]), 'A'],
    [Q(T('Taller de quena', ['mural', 'Mural de la casa de la cultura', 'el profesor de música', 'los vecinos'], [
      'El taller de quena es solo para quienes ya tienen quena.', 'Pedro todavía no tiene quena.',
    ]), 'Por ahora, Pedro queda fuera del taller.',
    'si el taller es solo para quien tiene quena, y Pedro no la tiene, todavía no puede entrar.', [
      ['lit', 'El taller de quena es para quienes ya tienen su quena.', 'eso ya lo dice la oración 1.'],
      ['ext', 'Pedro comprará una quena en la feria del domingo.', 'el aviso no dice nada de comprar: podría pasar, pero no se sigue.'],
      ['con', 'Pedro ya está inscrito en el taller de quena.', 'el taller es solo para quien tiene quena, y Pedro no la tiene.'],
      ['abs', 'Nadie del barrio tiene quena para el taller.', 'el aviso solo habla de Pedro, no de todo el barrio.'],
    ]), 'E'],
    [Q(T('Reunión del club', ['mensaje', 'Grupo del club de Ciencias', 'la profesora Elsa', ''], [
      'El club se reúne el primer viernes de cada mes.', 'Este mes, el primer viernes cae día 4.',
    ]), 'Este mes, la reunión del club será el viernes 4.',
    'el club se reúne el primer viernes, y este mes ese viernes es el 4. Juntas, las dos oraciones lo obligan.', [
      ['lit', 'El club se reúne el primer viernes de cada mes.', 'eso ya lo dice la oración 1.'],
      ['ext', 'En la reunión del viernes harán un experimento con imanes.', 'el mensaje no dice qué harán en la reunión.'],
      ['con', 'Este mes, el club se reúne el viernes 11.', 'el 11 es el segundo viernes; el club se reúne el primero, el 4.'],
      ['abs', 'El club de Ciencias se reúne todos los viernes del mes.', 'se reúne una vez al mes: el primer viernes.'],
    ]), 'B'],
  ];
  const AHORA_1 = [
    Q(T('Inscripción al coro', ['mensaje', 'Grupo de la familia Mamani', 'la mamá de Wilmer', ''], [
      'El coro acepta a alumnos de 1.º a 3.º.', 'Wilmer está en 5.º.',
    ]), 'Wilmer no podrá cantar en ese grupo.', 'el coro llega hasta 3.º, y Wilmer está en 5.º: juntas, las dos oraciones lo dejan fuera.', [
      ['lit', 'El coro acepta a alumnos de 1.º a 3.º.', 'eso ya lo dice la oración 1.'],
      ['ext', 'Wilmer canta en el coro de su barrio.', 'el mensaje no dice dónde canta Wilmer.'],
      ['con', 'Wilmer puede inscribirse en el coro este año.', 'el coro es de 1.º a 3.º, y Wilmer está en 5.º.'],
    ]),
    Q(T('Quesos en el mercado', ['cartel', 'Mercado de Yunguyo', 'la asociación de vendedoras', 'los compradores'], [
      'El mercado abre a las 6 de la mañana.', 'Doña Luz llega con sus quesos a las 8.',
    ]), 'Doña Luz llega con el mercado ya abierto.', 'el mercado abre a las 6, y doña Luz llega dos horas después.', [
      ['con', 'Doña Luz espera a que abra el mercado.', 'el mercado abre a las 6, y ella llega a las 8: no tiene que esperar.'],
      ['ext', 'Los quesos de doña Luz son de leche de vaca.', 'el cartel no dice de qué leche son los quesos.'],
      ['abs', 'Todas las vendedoras llegan al mercado a las 8.', 'el cartel solo dice a qué hora llega doña Luz.'],
    ]),
    Q(T('Turno de limpieza', ['mural', 'Mural del aula de 2.º A', 'la tutora', 'los alumnos'], [
      'Cada semana, un grupo limpia el aula, en orden: 1, 2, 3 y 4.', 'La semana pasada limpió el grupo 2.',
    ]), 'Esta semana, le toca limpiar el aula al grupo número 3.', 'el turno va en orden, y después del grupo 2 viene el 3.', [
      ['lit', 'Cada semana, un grupo limpia el aula en orden.', 'eso ya lo dice la oración 1.'],
      ['con', 'Esta semana, el grupo 2 vuelve a limpiar el aula.', 'el grupo 2 limpió la semana pasada; ahora sigue el 3.'],
      ['mun', 'El grupo 3 limpia mejor que el grupo 2.', 'el mural no dice qué grupo limpia mejor.'],
    ]),
    Q(T('Visita al museo', ['mensaje', 'Grupo de padres de 4.º B', 'el tutor', ''], [
      'El museo del pueblo cierra los lunes.', 'La visita de 4.º B es el lunes 12.',
    ]), 'La visita cae en un día en que el museo cierra.', 'el museo cierra los lunes, y el 12 es lunes.', [
      ['abs', 'Los museos del Perú cierran todos los lunes.', 'el mensaje habla del museo del pueblo, no de todos los museos.'],
      ['ext', 'En el museo hay cerámica de Pucará.', 'el mensaje no dice qué hay en el museo.'],
      ['con', 'El lunes 12, el museo atiende como cualquier otro día.', 'el museo cierra los lunes, y el 12 es lunes.'],
    ]),
    Q(T('Pasaje escolar', ['mensaje', 'Grupo de la familia de Ana', 'el papá de Ana', ''], [
      'El pasaje cuesta un sol.', 'Los escolares pagan la mitad.', 'Ana es escolar.',
    ]), 'Ana paga cincuenta céntimos de pasaje.', 'la mitad de un sol son cincuenta céntimos, y Ana es escolar.', [
      ['lit', 'Los escolares pagan la mitad del pasaje.', 'eso ya lo dice la oración 2.'],
      ['con', 'Ana paga un sol de pasaje, como los demás.', 'la oración 3 dice que Ana es escolar, y los escolares pagan la mitad.'],
      ['ext', 'Ana va en combi porque vive lejos del colegio.', 'el mensaje no dice por qué Ana va en combi.'],
    ]),
    Q(T('Cosecha de papa', ['mural', 'Mural de la comunidad de Mañazo', 'la directiva', 'los comuneros'], [
      'La cosecha de papa empieza cuando terminan las lluvias.', 'Este año, las lluvias terminaron en abril.',
    ]), 'Este año, la cosecha de papa empezó en abril.', 'la cosecha empieza al terminar las lluvias, y este año terminaron en abril.', [
      ['lit', 'La cosecha empieza cuando terminan las lluvias.', 'eso ya lo dice la oración 1.'],
      ['ext', 'Este año, la cosecha de papa fue muy buena.', 'el mural no dice cómo fue la cosecha.'],
      ['con', 'Este año, la cosecha de papa empezó en febrero.', 'en febrero todavía llovía; las lluvias terminaron en abril.'],
    ]),
  ];

  // Ejemplos resueltos de la idea 1. Nivel 1: un texto y una conclusión, «¿se infiere?». Nivel 2: tres alternativas.
  // Nivel 3: la hoja del simulacro con cinco; la buena va en A, B, C, D y E.
  const L1_1 = [
    [Q(T('Feria de semillas', ['cartel', 'Plaza de Yunguyo', 'la cooperativa', 'los agricultores'], [
      'La feria de semillas es el domingo, de 9 a 1.', 'El bus de Juli llega a la plaza a las 11.',
    ]), 'Quien llegue el domingo en el bus de Juli encontrará la feria abierta.', 'el bus llega a las 11, y la feria está abierta de 9 a 1: juntas, las dos oraciones lo obligan.', [
      ['ext', 'En la feria se venderán semillas de quinua.', 'el cartel no dice qué semillas habrá.'],
    ]), 'c'],
    [Q(T('Partido de vóley', ['mensaje', 'Grupo del equipo de vóley', 'la capitana', ''], [
      'El partido de vóley empieza a las 4.', 'Rosa sale de su clase de quena a las 5.',
    ]), 'Rosa no estará al comienzo del partido.', 'el partido empieza a las 4, y Rosa sigue en su clase hasta las 5.', [
      ['ext', 'Rosa prefiere la quena antes que el vóley.', 'el mensaje no dice qué prefiere Rosa: solo da dos horas.'],
    ]), 'ext'],
    [Q(T('Préstamo de libros', ['puerta', 'Puerta de la biblioteca del colegio', 'la bibliotecaria', 'los alumnos'], [
      'Cada libro se presta por siete días.', 'Juan sacó un libro el lunes 3.',
    ]), 'Juan puede tener el libro hasta el lunes 10.', 'siete días después del lunes 3 es el lunes 10: sale de juntar las dos oraciones.', [
      ['lit', 'Cada libro de la biblioteca se presta por siete días.', 'eso ya lo dice la oración 1: está escrito, no se saca de nada.'],
    ]), 'lit'],
    [Q(T('Turnos de la losa', ['cartel', 'Losa deportiva del barrio', 'la junta vecinal', 'los vecinos'], [
      'Los martes, la losa es solo para el equipo de vóley.', 'Hoy es martes.',
    ]), 'Hoy, el equipo de fútbol no puede usar la losa.', 'los martes la losa es solo del vóley, y hoy es martes.', [
      ['con', 'Hoy cualquier equipo puede jugar en la losa.', 'la oración 1 deja la losa solo al vóley los martes, y hoy es martes.'],
    ]), 'con'],
    [Q(T('Ruta del bus escolar', ['mensaje', 'Grupo de padres de 1.º C', 'el chofer del bus', ''], [
      'El bus escolar recoge primero a los de Barco y después a los de Salcedo.', 'Lucía sube en Salcedo.',
    ]), 'Cuando Lucía sube, los de Barco ya están en el bus.', 'el bus pasa primero por Barco, y Lucía sube después, en Salcedo.', [
      ['ext', 'Lucía vive cerca del colegio de Salcedo.', 'el mensaje no dice dónde vive Lucía.'],
    ]), 'c'],
  ];
  const L2_1 = [
    Q(T('Doctor de niños', ['puerta', 'Puerta de la posta de Ácora', 'la posta', 'los pacientes'], [
      'La posta atiende de lunes a viernes.', 'El doctor de niños viene solo los martes.',
    ]), 'El jueves no hay doctor de niños en la posta.', 'el doctor de niños viene solo los martes, y el jueves es otro día.', [
      ['lit', 'El doctor de niños viene a la posta solo los martes.', 'eso ya lo dice la oración 2: está escrito, no se saca.'],
      ['ext', 'El doctor de niños atiende en otra posta los jueves.', 'la puerta no dice dónde está los otros días.'],
    ]),
    Q(T('Buzo los lunes', ['cuaderno', 'Cuaderno de control de Milagros', 'la profesora Elsa', 'los padres'], [
      'Los alumnos de 3.º tienen Educación Física los lunes.', 'Ese día vienen con buzo.', 'Milagros está en 3.º.',
    ]), 'Los lunes, Milagros viene al colegio con su buzo puesto.', 'la nota dice que Milagros está en 3.º, que 3.º tiene Educación Física los lunes y que ese día se viene con buzo.', [
      ['mun', 'Milagros prefiere el buzo, porque es más cómodo.', 'la nota no dice qué prefiere Milagros: eso lo pone quien lee.'],
      ['abs', 'Milagros viene con buzo todos los días de la semana.', 'el buzo es para el día de Educación Física, el lunes.'],
    ]),
    Q(T('Pan del día', ['cartel', 'Puerta de la tienda de Juana', 'Juana', 'los vecinos'], [
      'La tienda abre a las 7.', 'El pan del día llega a las 8.',
    ]), 'A las 7 y media, la tienda aún no tiene el pan del día.', 'la tienda abre a las 7, y el pan llega recién a las 8.', [
      ['con', 'A las 7, la tienda ya tiene el pan del día.', 'el pan llega a las 8, una hora después de abrir.'],
      ['ext', 'El pan de la tienda viene de una panadería de Puno.', 'el cartel no dice de dónde viene el pan.'],
    ]),
    Q(T('La computadora de la biblioteca', ['puerta', 'Puerta de la biblioteca municipal', 'la bibliotecaria', 'los usuarios'], [
      'Hay una sola computadora, y cada turno dura media hora.', 'A las 3 empezó el turno de Kevin.',
    ]), 'El turno que sigue al de Kevin es a las 3 y media.', 'el turno de Kevin empezó a las 3 y dura media hora; el siguiente empieza cuando acaba.', [
      ['lit', 'En la biblioteca hay una sola computadora.', 'eso ya lo dice la oración 1.'],
      ['abs', 'Ningún usuario puede pedir más de un turno al día.', 'la puerta no dice cuántos turnos puede pedir cada uno.'],
    ]),
    Q(T('Concurso de cometas', ['cartel', 'Plaza de Chucuito', 'la municipalidad', 'los vecinos'], [
      'El concurso de cometas es para menores de 15 años.', 'Abel tiene 16 años.',
    ]), 'Abel queda fuera del concurso de cometas.', 'el concurso es para menores de 15, y Abel ya tiene 16.', [
      ['con', 'Abel puede inscribir su cometa en el concurso.', 'el concurso es para menores de 15, y Abel tiene 16: no puede inscribirse.'],
      ['mun', 'Abel ya no vuela cometas, porque es grande.', 'el cartel no dice qué hace Abel con las cometas.'],
    ]),
  ];
  const L3_1 = [
    Q(T('Viaje a Taquile', ['cartel', 'Muelle de Puno', 'la asociación de lancheros', 'los viajeros'], [
      'La lancha a Taquile sale del muelle a las 7.', 'El viaje dura unas tres horas.', 'La entrada a la isla se paga aparte.',
    ]), 'La lancha llega a Taquile alrededor de las 10.', 'sale a las 7 y el viaje dura unas tres horas: sale de juntar la 1 y la 2.', [
      ['lit', 'La lancha a Taquile sale del muelle a las 7.', 'eso ya lo dice la oración 1.'],
      ['ext', 'En Taquile, los viajeros almuerzan trucha frita.', 'el cartel no dice qué se come en la isla.'],
      ['con', 'El pasaje de la lancha incluye la entrada a la isla.', 'la oración 3 dice que la entrada se paga aparte.'],
      ['abs', 'Todas las lanchas del muelle llegan a las 10.', 'el cartel solo habla de la lancha a Taquile.'],
    ]),
    Q(T('Jarabe para la tos', ['cuaderno', 'Cuaderno de la familia Quispe', 'la enfermera', 'la mamá de Luis'], [
      'El jarabe se toma cada ocho horas.', 'Luis tomó la primera dosis a las 6 de la mañana.',
    ]), 'Luis debe tomar la siguiente dosis a las 2 de la tarde.', 'ocho horas después de las 6 de la mañana son las 2 de la tarde.', [
      ['lit', 'El jarabe para la tos se toma cada ocho horas.', 'eso ya lo dice la oración 1.'],
      ['ext', 'Luis se sanará en tres días si toma el jarabe para la tos.', 'la nota no dice cuándo se sanará.'],
      ['con', 'Luis debe tomar la segunda dosis al mediodía.', 'al mediodía pasan seis horas, no ocho.'],
      ['mun', 'Luis tiene tos porque se mojó con la lluvia.', 'la nota no dice por qué tiene tos.'],
    ]),
    Q(T('Asamblea de padres', ['mensaje', 'Grupo de padres de 5.º A', 'el presidente de la asociación', ''], [
      'La asamblea empieza recién cuando haya veinte padres.', 'A las 6 habían llegado doce.',
    ]), 'A las 6, la asamblea todavía no había empezado.', 'hacían falta veinte padres, y a las 6 había doce.', [
      ['lit', 'La asamblea empieza cuando haya veinte padres.', 'eso ya lo dice la oración 1.'],
      ['ext', 'La asamblea se pasó para la próxima semana.', 'el mensaje no dice que se haya pasado a otro día.'],
      ['con', 'A las 6, la asamblea ya había empezado con doce padres.', 'empieza recién con veinte, y a las 6 había doce.'],
      ['mun', 'Los padres llegan tarde porque trabajan en la chacra.', 'el mensaje no dice por qué llegan tarde.'],
    ]),
    Q(T('Agua de riego', ['mural', 'Mural del comité de regantes', 'el comité de regantes', 'los comuneros'], [
      'El agua de riego llega a cada sector cada siete días.', 'Al sector de Rosa le tocó el lunes.',
    ]), 'A Rosa le vuelve a tocar el agua el lunes siguiente.', 'siete días después de un lunes vuelve a ser lunes.', [
      ['lit', 'El agua de riego llega a cada sector cada siete días.', 'eso ya lo dice la oración 1.'],
      ['ext', 'El sector de Rosa siembra papa y habas.', 'el mural no dice qué siembra el sector.'],
      ['con', 'El sector de Rosa recibe agua también el jueves.', 'recibe agua cada siete días: después del lunes, el lunes siguiente.'],
      ['abs', 'Todos los sectores reciben el agua el lunes.', 'el mural solo dice qué día le tocó al sector de Rosa.'],
    ]),
    Q(T('Clases de natación', ['puerta', 'Puerta del coliseo de Juliaca', 'la municipalidad', 'los vecinos'], [
      'La piscina abre solo los sábados.', 'Las clases de natación son en la piscina, por la tarde.', 'Mario solo puede ir los domingos.',
    ]), 'Mario se quedará sin las clases de natación.', 'las clases son en la piscina, que abre solo los sábados, y Mario solo puede los domingos.', [
      ['lit', 'Las clases de natación son en la piscina, por la tarde.', 'eso ya lo dice la oración 2.'],
      ['ext', 'Mario aprenderá a nadar en el lago.', 'la puerta no dice nada del lago.'],
      ['con', 'Mario irá a natación el domingo por la tarde.', 'la piscina abre solo los sábados.'],
      ['mun', 'Mario no sabe nadar y por eso quiere clases.', 'la puerta no dice si Mario sabe nadar.'],
    ]),
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Verificado (3 dic, búsqueda web): el Reglamento (CE) 1924/2006 de
  // la Unión Europea, en su anexo, permite «sin azúcares añadidos» solo si no se agregó azúcar ni otro endulzante, y si
  // el alimento trae azúcares propios, obliga a decir «contiene azúcares naturalmente presentes». Auditoría (3 dic): el
  // ejemplo era un jugo, pero desde la Directiva 2012/12/UE los jugos de fruta de la UE no pueden llevar azúcar añadida
  // ni esa declaración (transición hasta 2015-2016): el ejemplo pasa a una compota de manzana.
  const MUNDO_1 = {
    hecho: '«Sin azúcares añadidos» no quiere decir «sin azúcar»',
    parrafos: [
      'En la Unión Europea, un alimento puede decir «sin azúcares añadidos» solo si nadie le agregó azúcar ni otro endulzante. Una compota de manzana puede decirlo y ser bien dulce: la manzana ya trae su propio azúcar.',
      'Por eso la misma norma pide que, si el alimento trae azúcar propio, la etiqueta también lo diga. Quien lee rápido puede sacar de la etiqueta algo que ella no obliga: que no tiene azúcar.',
    ],
    pregunta: {
      texto: 'Una compota de manzana dice «sin azúcares añadidos». ¿Qué tiene respaldo en esa etiqueta?',
      opciones: [
        { id: 'c', texto: 'Que nadie le agregó azúcar a la compota', correcta: true },
        { id: 'e1', texto: 'Que la compota no tiene nada de azúcar', error: 'RV7', siFuera: 'Es cierto que suena parecido, pero la etiqueta no lo obliga: la manzana trae su propio azúcar, y eso la etiqueta no lo impide.' },
        { id: 'e2', texto: 'Que la compota no es dulce', error: 'RV8', siFuera: 'Es cierto que uno asocia el azúcar con lo dulce, pero el azúcar de la manzana endulza igual: la etiqueta no dice nada del sabor.' },
      ],
      porque: 'La etiqueta dice algo del fabricante: no agregó azúcar. Que la compota no tenga azúcar no se sigue, porque la fruta trae el suyo.',
    },
    fuente: 'Reglamento (CE) 1924/2006 de la Unión Europea, anexo: declaración «sin azúcares añadidos» (y «contiene azúcares naturalmente presentes»).',
  };

  const P_1 = piezas(I1, L1_1, L2_1, L3_1, ['B', 'A', 'C', 'B', 'A'], ['A', 'B', 'C', 'D', 'E'], 10, RES_1, AHORA_1);
  const dichoInferido = {
    id: 'dicho-o-inferido',
    titulo: 'Dicho, inferido, posible o contradicho',
    pregunta: '¿Qué se puede sacar de un texto, además de lo que dice?',
    temas: ['Inferencia deductiva e inductiva'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso del corte de agua', texto: 'La junta vecinal pegó este aviso en el mural de la casa comunal. Lo leen los vecinos de Chucuito. Dice tres cosas, pero quien lo lee con cuidado puede sacar otras que no están escritas.',
          pieza: 'rv-soporte', dibujo: JUEGO_1.dibujo({ c: 'B' }) },
        { titulo: 'Qué es inferir', texto: 'Inferir es sacar de un texto algo que no está escrito en él, pero que sus oraciones obligan. Las oraciones que sostienen lo que se saca son las pistas: hay que poder señalarlas.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una conclusión con el control. El aviso marca qué oraciones tienen que ver con ella, y la lectura de abajo dice cómo se relaciona con el aviso.' },
      ],
    },
    actividad: 'Probar cuatro conclusiones contra el aviso del corte de agua y ver qué oraciones las sostienen.',
    aprendizaje: 'Se infiere lo que el texto no escribe pero sus oraciones obligan; lo escrito, lo solo posible y lo que choca no se infieren.',
    ejemplos: P_1.ejemplos,
    juega: JUEGO_1,
    predice: prediceDe(P1, 'Otro aviso, ahora en la puerta de la biblioteca. ¿Qué se infiere de él?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'c2'], 'i'), 'Coincide: ninguna oración lo dice sola; juntas, lo obligan.'),
    mira: {
      haz: ['Lee la 2', 'Junta las dos oraciones', 'Prueba las otras opciones'],
      datos: figTx(TALLER),
      voz: 'Primero lo que dice cada oración; después, qué obligan juntas.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 dice que la sala A abre recién a las dos de la tarde.',
          ecuacion: [cubre('1'), ': la sala A abre a las dos'] },
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s2'] }), texto: 'La 2 dice que el taller empieza a la una, en otra sala, la B.',
          ecuacion: [cubre('2'), ': el taller empieza a la una'] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'Juntas: la una va antes de las dos. Cuando empieza el taller, la sala A sigue cerrada. Ninguna oración lo escribe, pero las dos lo obligan: se infiere.',
          ecuacion: [cubre('1'), ' + ', cubre('2'), ' → ', justo('se infiere')] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'Las otras no: copiar la 2 es repetir lo escrito; que el taller dure una hora no se sabe; y la sala B está abierta, así que no toda la biblioteca está cerrada.',
          ecuacion: [prop('dicho'), ' · ', prop('posible'), ' · ', prop('contradice')] },
      ],
    },
    regla: {
      texto: 'Frente a un texto, una frase puede estar dicha (escrita, con esas u otras palabras), inferirse (no está escrita, pero las oraciones del texto la obligan), ser solo posible (el texto no la dice ni la impide) o contradecir el texto. Solo la segunda es una inferencia.',
      ecuacion: [cubre('oraciones'), ' que la obligan\u00a0→\u00a0', justo('inferencia')],
      voz: 'Para cada frase, señala qué oraciones la obligan.',
      condicion: 'se pueden señalar las oraciones que la obligan; que pueda ser cierta no basta, y no repite lo que ya está escrito.',
      dibujo: fig(figTx(TALLER), marcar(['s1', 's2'], 'i')),
    },
    mundo: MUNDO_1,
    resuelve: P_1.resuelve,
    ahoraTu: P_1.ahoraTu,
  };

  // ---------- Idea 2: segura, probable o sin respaldo (conserva su id; Predice nueva) ----------
  // Una regla para todos más un caso dan una conclusión segura (deductiva). Muchos casos iguales dan una probable
  // (inductiva). Y una regla no se lee al revés: si todos los socios venden quinua, vender quinua no prueba ser socio.
  const I2 = {
    id: 'necesaria-probable', preg: '¿Qué se puede concluir del texto?', juzga: '¿esto se concluye del texto, con esa fuerza? ¿Por qué?', etq: 'Conclusión',
    si: 'se concluye con la fuerza justa', vozAhora: 'Otro texto. ¿Hay una regla, un patrón o ninguno de los dos?',
    pide: 'Piden la conclusión que el texto permite, con la fuerza justa: segura, probable o ninguna.',
    reglaCorta: 'Regla para todos más un caso: conclusión segura. Casos repetidos: probable, no segura. Y la regla no se lee al revés.',
    datos: ['Conclusión segura: si el texto es verdad, no puede fallar.', 'Conclusión probable: la apoyan casos repetidos, pero podría fallar.', 'Sin respaldo: el texto no la apoya ni como segura ni como probable.', 'Fuerza justa: la que el texto permite (segura, probable o ninguna).'],
  };

  // El juego: el aviso del taller de robótica, tres conclusiones y una oración que se puede tapar.
  const ROBOT = T('Taller de robótica', ['mural', 'Mural del colegio', 'el profesor Raúl', 'los alumnos'], [
    'Todos los inscritos en el taller de robótica reciben un polo.',
    'Ana está inscrita en el taller.',
    'Los últimos tres años, el taller se hizo en el laboratorio.',
  ]);
  const CON2 = { polo: 'Ana recibirá un polo del taller.', lugar: 'Este año, el taller será en el laboratorio.', gana: 'Ana ganará el concurso de robótica.' };
  const NECESITA = { polo: ['s1', 's2'], lugar: ['s3'], gana: [] };
  const FUERZA = { polo: 'Segura', lugar: 'Probable' };
  const fuerza = (k, t) => (!NECESITA[k].length || NECESITA[k].includes(t) ? 'Sin apoyo' : FUERZA[k]);
  const LEE2 = {
    Segura: () => [justo('Segura'), ': la 1 y la 2 juntas la obligan.'],
    Probable: () => [cubre('Probable'), ': tres años seguidos la apoyan; podría cambiar.'],
    'Sin apoyo': (k, t) => [prop('Sin apoyo'), NECESITA[k].length ? `: sin la ${t.slice(1)}, nada la sostiene.` : ': ninguna oración habla de ganar.'],
  };
  const JUEGO_2 = {
    consigna: 'El profesor Raúl pegó este aviso en el mural. Elige una conclusión y tapa una oración para ver si la conclusión sigue en pie.',
    mision: { texto: 'Elige la conclusión del polo y tapa la oración que habla de Ana.', logrado: val => val.k === 'polo' && val.t === 's2',
      bien: 'Sin la 2, nada dice que Ana esté inscrita: la conclusión cae.' },
    voz: '¿Esta conclusión puede fallar si el aviso es verdad?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración que la apoya' }, { s: justo('violeta'), t: 'conclusión segura' }, { s: prop('naranja'), t: 'conclusión sin apoyo' }],
    controles: [
      { id: 'k', etiqueta: 'Conclusión', opciones: [{ valor: 'polo', texto: 'el polo' }, { valor: 'lugar', texto: 'el lugar' }, { valor: 'gana', texto: 'ganar' }], inicio: 'lugar' },
      { id: 't', etiqueta: 'Tapar', opciones: [{ valor: 'no', texto: 'nada' }, { valor: 's1', texto: '1' }, { valor: 's2', texto: '2' }, { valor: 's3', texto: '3' }], inicio: 'no' },
    ],
    dibujo: val => {
      const f = fuerza(val.k, val.t), ids = f === 'Sin apoyo' ? [] : NECESITA[val.k].filter(i => i !== val.t);
      const marcas = Object.assign(Object.fromEntries(ids.map(i => [i, 'i'])), f === 'Segura' ? { frase: 'f' } : f === 'Sin apoyo' ? { frase: 'o' } : {});
      return { datos: figTx(ROBOT, 's', { etiqueta: 'Conclusión', t: CON2[val.k] }), estado: { marcas, fondo: true, tapar: val.t === 'no' ? [] : [val.t] } };
    },
    lectura: val => LEE2[fuerza(val.k, val.t)](val.k, val.t),
    minimo: 3,
  };

  // La predicción: una regla leída al revés. El juego mostró la regla leída al derecho.
  const SOCIOS = T('Socios de la cooperativa', ['mural', 'Mural de la cooperativa de Cabana', 'la cooperativa', 'los vecinos'], [
    'Todos los socios de la cooperativa venden quinua en la feria.',
    'Marta vende quinua en la feria.',
  ]);
  const P2 = Q(SOCIOS, 'Con esto no se sabe si Marta es socia o no.',
    'la regla dice que los socios venden quinua, no que solo ellos la vendan. Marta puede venderla siendo socia o sin serlo.', [
      ['inv', 'Marta es socia de la cooperativa.', 'lee la regla al revés: los socios venden quinua, y eso no prueba que quien vende quinua sea socia.'],
      ['ext', 'Marta no es socia de la cooperativa.', 'el mural no lo dice ni lo obliga: Marta también podría ser socia.'],
      ['mun', 'Marta es socia, porque en Cabana casi todos lo son.', 'el mural no dice cuántos vecinos de Cabana son socios.'],
    ]);

  const RES_2 = [
    [Q(T('Concurso de oratoria', ['puerta', 'Puerta de la dirección', 'la directora', 'los alumnos'], [
      'Todos los inscritos en el concurso de oratoria recibieron un código.', 'Wilma está inscrita en el concurso.',
    ]), 'Wilma recibió su código para el concurso de oratoria.', 'si todos los inscritos recibieron código y Wilma está inscrita, no puede ser de otro modo.', [
      ['nada', 'Con esto no se sabe si Wilma recibió un código.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
      ['ext', 'Es probable que Wilma gane el concurso de oratoria.', 'el aviso no habla de quién gana: nada apoya eso, ni como probable.'],
      ['inv', 'Quien tiene un código está inscrito en oratoria.', 'lee la regla al revés: dice qué reciben los inscritos, no quién más recibe código.'],
      ['con', 'Wilma se quedó sin código del concurso.', 'todos los inscritos recibieron código, y Wilma está inscrita.'],
    ]), 'D'],
    [Q(T('El río Coata', ['mural', 'Mural de la comunidad de Coata', 'la directiva', 'los comuneros'], [
      'Los últimos seis años, el río Coata creció en marzo.',
    ]), 'Es probable que el próximo marzo el Coata vuelva a crecer.', 'seis marzos seguidos forman un patrón que lo apoya; pero un año con menos lluvia podría romperlo.', [
      ['cer', 'Sin duda, el Coata crecerá el próximo marzo.', 'seis años apoyan la conclusión, pero no la vuelven segura: un patrón puede fallar.'],
      ['nada', 'Con esto no se sabe si el Coata crecerá en marzo.', 'seis casos seguidos sí permiten una conclusión probable.'],
      ['ext', 'Es probable que el Coata inunde las chacras en marzo.', 'el mural dice que crece, no que inunde: eso no tiene apoyo.'],
      ['abs', 'El río Coata siempre crece en marzo.', 'el mural habla de seis años, no de siempre.'],
    ]), 'A'],
    [Q(T('Músicos de la banda', ['cartel', 'Puerta de la sala de música', 'el director de la banda', 'los alumnos'], [
      'Todos los músicos de la banda del colegio tocan zampoña.', 'Jaime toca zampoña.',
    ]), 'Con esto no se sabe si Jaime es de la banda.', 'la regla dice qué tocan los de la banda, no que solo ellos toquen zampoña.', [
      ['inv', 'Jaime es músico de la banda del colegio.', 'lee la regla al revés: tocar zampoña no prueba ser de la banda.'],
      ['ext', 'Jaime no es músico de la banda.', 'el cartel no lo dice ni lo obliga: Jaime también podría ser de la banda.'],
      ['cer', 'Es seguro que Jaime tocará en el próximo desfile.', 'el cartel no habla de desfiles, y menos con seguridad.'],
      ['mun', 'Jaime es de la banda, porque en Puno muchos tocan zampoña.', 'el cartel no dice cuántos tocan zampoña en Puno.'],
    ]), 'E'],
    [Q(T('Granizo en Mañazo', ['mural', 'Mural de la agencia agraria de Mañazo', 'la agencia agraria', 'los agricultores'], [
      'En los últimos cinco diciembres granizó en Mañazo.',
    ]), 'Es probable que este diciembre granice en Mañazo.', 'cinco diciembres seguidos forman un patrón que lo apoya; pero el patrón podría fallar.', [
      ['cer', 'Es seguro que este diciembre granizará en Mañazo.', 'cinco casos apoyan la conclusión, pero no la vuelven segura.'],
      ['nada', 'Con esto no se sabe si este diciembre granizará.', 'cinco casos seguidos sí permiten una conclusión probable.'],
      ['ext', 'Es probable que el granizo dañe las habas este año.', 'el mural no habla de daños en las habas: eso no tiene apoyo.'],
      ['abs', 'En Mañazo graniza todos los meses del año.', 'el mural habla solo de diciembre.'],
    ]), 'C'],
  ];
  const AHORA_2 = [
    Q(T('Club de lectura', ['puerta', 'Puerta de la biblioteca', 'el club de lectura', 'los alumnos'], [
      'Ningún socio del club de lectura paga cuota.', 'Nilda es socia del club.',
    ]), 'Nilda no paga cuota en el club de lectura.', 'si ningún socio paga y Nilda es socia, no puede ser de otro modo.', [
      ['nada', 'Con esto no se sabe si Nilda paga cuota en el club.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
      ['ext', 'Es probable que Nilda lea una novela cada semana.', 'la puerta no dice cuánto lee Nilda: nada lo apoya, ni como probable.'],
      ['con', 'Nilda paga una cuota pequeña en el club.', 'ningún socio paga cuota, y Nilda es socia.'],
    ]),
    Q(T('La combi de las 7', ['mensaje', 'Grupo de padres de 2.º A', 'una madre de familia', ''], [
      'El último mes, la combi de las 7 llegó llena todos los días.',
    ]), 'Es probable que mañana la combi también llegue llena.', 'un mes de casos iguales lo apoya; pero mañana podría ser distinto.', [
      ['cer', 'Es seguro que mañana la combi de las 7 llegará llena.', 'un mes de casos apoya la conclusión, sin volverla segura.'],
      ['nada', 'Con esto no se sabe si la combi llegará llena.', 'un mes de casos iguales sí permite una conclusión probable.'],
      ['ext', 'Es probable que mañana pongan otra combi a las 7.', 'el mensaje no dice que vayan a poner otra: eso no tiene apoyo.'],
    ]),
    Q(T('Llamas del fundo', ['cartel', 'Tranquera del fundo de Lampa', 'el dueño del fundo', 'los vecinos'], [
      'Todas las llamas del fundo llevan una cinta roja.', 'Esta llama lleva una cinta roja.',
    ]), 'Con esto no se sabe si la llama es del fundo.', 'la regla dice qué llevan las llamas del fundo, no que solo ellas lleven cinta roja.', [
      ['inv', 'Esta llama es una de las llamas del fundo de Lampa.', 'lee la regla al revés: la cinta roja no prueba ser del fundo.'],
      ['ext', 'Esta llama no es del fundo de Lampa.', 'el cartel no lo dice ni lo obliga: podría ser del fundo.'],
      ['mun', 'La llama es del fundo, porque en Lampa casi todas llevan cinta.', 'el cartel no dice qué llevan las demás llamas de Lampa.'],
    ]),
    Q(T('Turno tarde', ['puerta', 'Puerta del colegio', 'la dirección', 'los padres'], [
      'Los alumnos del turno tarde salen a las 6.', 'Diego estudia en el turno tarde.',
    ]), 'Diego sale del colegio a las 6.', 'si los del turno tarde salen a las 6 y Diego es del turno tarde, no puede ser de otro modo.', [
      ['nada', 'Con esto no se sabe si Diego sale a las 6.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
      ['ext', 'Es probable que Diego llegue a su casa a las 7.', 'la puerta no dice cuánto tarda Diego en llegar: nada lo apoya.'],
      ['con', 'Diego sale del colegio a la 1 de la tarde.', 'los del turno tarde salen a las 6, y Diego es del turno tarde.'],
    ]),
    Q(T('Pan de anís', ['cartel', 'Puerta de una panadería de Juli', 'la panadería', 'los vecinos'], [
      'Los últimos diez sábados, la panadería sacó pan de anís.',
    ]), 'Es probable que este sábado haya pan de anís.', 'diez sábados seguidos lo apoyan; pero este sábado podría ser distinto.', [
      ['cer', 'Con seguridad habrá pan de anís este sábado.', 'diez casos apoyan la conclusión, sin volverla segura.'],
      ['nada', 'Con esto no se sabe si este sábado habrá pan de anís.', 'diez sábados seguidos sí permiten una conclusión probable.'],
      ['abs', 'La panadería saca pan de anís todos los días.', 'el cartel habla de los sábados, no de todos los días.'],
    ]),
    Q(T('Chimpunes azules', ['mensaje', 'Grupo del equipo de fulbito', 'el entrenador', ''], [
      'Todos los jugadores del equipo usan chimpunes azules.', 'Iván usa chimpunes azules.',
    ]), 'Con esto no se sabe si Iván es del equipo.', 'la regla dice qué usan los del equipo, no que solo ellos usen chimpunes azules.', [
      ['inv', 'Iván juega en el equipo de fulbito.', 'lee la regla al revés: los chimpunes azules no prueban ser del equipo.'],
      ['ext', 'Iván no juega en el equipo de fulbito.', 'el mensaje no lo dice ni lo obliga: podría ser del equipo.'],
      ['mun', 'Iván es del equipo, porque esos chimpunes se venden poco.', 'el mensaje no dice cuánto se venden esos chimpunes.'],
    ]),
  ];

  const L1_2 = [
    [Q(T('Taller de ajedrez', ['puerta', 'Puerta del aula de ajedrez', 'el profesor', 'los padres'], [
      'Ningún alumno del taller de ajedrez faltó en junio.', 'Luis es alumno del taller.',
    ]), 'Luis no faltó al taller en junio.', 'si ningún alumno faltó y Luis es alumno, no puede ser de otro modo: es segura.', [
      ['nada', 'Con esto no se sabe si Luis faltó en junio.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
    ]), 'c'],
    [Q(T('Papas y paja', ['folleto', 'Folleto de la agencia agraria de Azángaro', 'la agencia agraria', 'los agricultores'], [
      'En las últimas diez heladas, las papas tapadas con paja no se dañaron.',
    ]), 'Es probable que la paja proteja las papas en la próxima helada.', 'diez heladas la apoyan, pero no la vuelven segura.', [
      ['cer', 'Con seguridad, la paja protegerá las papas en la próxima helada.', 'diez casos apoyan la conclusión, pero no la vuelven segura: la próxima helada podría ser más fuerte.'],
    ]), 'cer'],
    [Q(T('La isla de Amantaní', ['folleto', 'Folleto del muelle de Puno', 'la asociación de lancheros', 'los visitantes'], [
      'Todos los que viven en la isla saben remar.', 'Pedro sabe remar.',
    ]), 'Con esto no se sabe si Pedro vive en la isla.', 'la regla dice qué saben los de la isla, no que solo ellos sepan remar.', [
      ['inv', 'Pedro vive en la isla de Amantaní.', 'lee la regla al revés: saber remar no prueba vivir en la isla; otros también saben.'],
    ]), 'inv'],
    [Q(T('Feria de mayo', ['cartel', 'Plaza de Acora', 'la municipalidad', 'los vecinos'], [
      'Durante cinco años, la feria fue el primer domingo de mayo.',
    ]), 'Es probable que este año la feria sea el primer domingo de mayo.', 'cinco años seguidos la apoyan, pero no la vuelven segura.', [
      ['cer', 'Es seguro que este año la feria será el primer domingo de mayo.', 'cinco casos apoyan la conclusión, pero no la vuelven segura.'],
    ]), 'c'],
    [Q(T('Ruta 5', ['cartel', 'Paradero de la plaza', 'la empresa de buses', 'los pasajeros'], [
      'Todos los buses de la ruta 5 pasan por la plaza.', 'El bus de Rosa es de la ruta 5.',
    ]), 'El bus de Rosa pasa por la plaza.', 'si todos los de la ruta 5 pasan por la plaza y el de Rosa es de la ruta 5, no puede ser de otro modo.', [
      ['ext', 'El bus de Rosa pasa también por el mercado central.', 'el cartel no habla del mercado: podría ser, pero no se sigue.'],
    ]), 'ext'],
  ];
  const L2_2 = [
    Q(T('Golondrinas del colegio', ['mural', 'Periódico mural del colegio', 'el club de Ciencias', 'los alumnos'], [
      'Los últimos ocho años, las golondrinas llegaron al techo del colegio en octubre.',
    ]), 'Es probable que este octubre vuelvan las golondrinas al techo.', 'ocho años seguidos la apoyan, pero no la vuelven segura.', [
      ['cer', 'Sin duda, las golondrinas llegarán al techo este octubre.', 'ocho años apoyan la conclusión, pero no la vuelven segura.'],
      ['nada', 'Con esto no se sabe si volverán las golondrinas.', 'ocho años seguidos sí permiten una conclusión probable.'],
    ]),
    Q(T('Beca del municipio', ['puerta', 'Puerta de la municipalidad de Juli', 'la municipalidad', 'los vecinos'], [
      'Todos los alumnos con promedio de 18 reciben una beca.', 'Kevin tiene promedio de 18.',
    ]), 'Kevin recibe una beca.', 'si todos los de promedio 18 reciben beca y Kevin tiene 18, no puede ser de otro modo.', [
      ['ext', 'Es probable que Kevin estudie Ingeniería con la beca.', 'la puerta no dice qué estudiará Kevin: nada lo apoya.'],
      ['nada', 'Con esto no se sabe si Kevin recibe una beca.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
    ]),
    Q(T('Cuyes de la granja', ['mural', 'Mural de la granja escolar', 'el profesor de Ciencias', 'los alumnos'], [
      'Todos los cuyes de la granja comen alfalfa.', 'Este cuy come alfalfa.',
    ]), 'Con esto no se sabe si el cuy es de la granja.', 'la regla dice qué comen los cuyes de la granja, no que solo ellos coman alfalfa.', [
      ['inv', 'Este cuy es de la granja del colegio.', 'lee la regla al revés: comer alfalfa no prueba ser de la granja.'],
      ['ext', 'Este cuy no es de la granja, sino de otro lugar.', 'el mural no lo dice ni lo obliga: el cuy podría ser de la granja.'],
    ]),
    Q(T('Partido con lluvia', ['mensaje', 'Grupo del equipo de fulbito', 'el entrenador', ''], [
      'Las últimas seis veces que llovió en la tarde, se suspendió el partido.', 'Hoy llueve en la tarde.',
    ]), 'Es probable que hoy no haya partido.', 'seis veces seguidas lo apoyan, y hoy llueve; pero no lo vuelven seguro.', [
      ['cer', 'Es seguro que hoy se suspende el partido.', 'seis casos apoyan la conclusión, pero no la vuelven segura.'],
      ['con', 'Hoy el partido se jugará como cualquier día.', 'seis veces seguidas, con lluvia en la tarde, el partido se suspendió.'],
    ]),
    Q(T('Día de desfile', ['puerta', 'Puerta del colegio', 'la dirección', 'los alumnos'], [
      'Los días de desfile, todos vienen con uniforme de gala.', 'El viernes hay desfile.',
    ]), 'El viernes, todos vienen de gala.', 'si los días de desfile se viene de gala y el viernes hay desfile, no puede ser de otro modo.', [
      ['ext', 'Es probable que el viernes desfilen con la banda.', 'la puerta no dice nada de la banda: no hay en qué apoyarlo.'],
      ['nada', 'Con esto no se sabe cómo vendrán el viernes.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
    ]),
  ];
  const L3_2 = [
    Q(T('Préstamo de carpas', ['puerta', 'Puerta de la municipalidad de Lampa', 'la municipalidad', 'los vecinos'], [
      'La municipalidad presta carpas solo a las juntas vecinales.', 'El club de vóley no es una junta vecinal.',
    ]), 'Al club de vóley no le prestan las carpas municipales.', 'si presta solo a las juntas y el club no es una junta, no puede ser de otro modo.', [
      ['nada', 'Con esto no se sabe si le prestan carpas al club.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
      ['ext', 'Es probable que el club de vóley alquile una carpa.', 'la puerta no dice qué hace el club para conseguir carpa.'],
      ['con', 'La municipalidad le presta carpas al club de vóley.', 'presta solo a las juntas, y el club no es una junta.'],
      ['abs', 'La municipalidad nunca presta nada a los clubes.', 'la puerta habla de carpas, no de todo lo que presta.'],
    ]),
    Q(T('Truchas de la laguna', ['mural', 'Mural de la asociación de pescadores', 'la asociación de pescadores', 'los socios'], [
      'En los últimos siete años, las truchas de la laguna pusieron huevos en mayo.',
    ]), 'Es probable que este año pongan huevos en mayo.', 'siete años seguidos la apoyan, pero no la vuelven segura.', [
      ['cer', 'Es seguro que este año las truchas pondrán huevos en mayo.', 'siete años apoyan la conclusión, pero no la vuelven segura.'],
      ['nada', 'Con esto no se sabe cuándo pondrán huevos este año.', 'siete años seguidos sí permiten una conclusión probable.'],
      ['ext', 'Es probable que este año haya más truchas.', 'el mural no compara cuántas truchas hay: eso no tiene apoyo.'],
      ['abs', 'En todas las lagunas, las truchas ponen huevos en mayo.', 'el mural habla de una sola laguna, no de todas.'],
    ]),
    Q(T('Carné de la biblioteca', ['puerta', 'Puerta de la biblioteca municipal', 'la bibliotecaria', 'los lectores'], [
      'Todos los lectores con carné pueden llevar libros a casa.', 'Elsa llevó un libro a casa.',
    ]), 'Con esto no se sabe si Elsa tiene carné.', 'la regla dice qué pueden hacer los que tienen carné, no que solo ellos lleven libros.', [
      ['inv', 'Elsa tiene carné de la biblioteca.', 'lee la regla al revés: llevar un libro no prueba tener carné.'],
      ['ext', 'Elsa no tiene carné de la biblioteca.', 'la puerta no lo dice ni lo obliga: Elsa podría tener carné.'],
      ['mun', 'Es probable que Elsa lo llevara para una tarea.', 'la puerta no dice para qué lo llevó: eso lo pone quien lee.'],
      ['cer', 'Es seguro que Elsa devolverá el libro a tiempo.', 'la puerta no habla de devolver, y menos con seguridad.'],
    ]),
    Q(T('Certificado de la charla', ['cartel', 'Puerta de la posta', 'la posta', 'los vecinos'], [
      'Quienes asistan a la charla recibirán un certificado.', 'Rocío asistió a la charla.',
    ]), 'Rocío recibirá un certificado por ir a la charla.', 'si quien asiste recibe certificado y Rocío asistió, no puede ser de otro modo.', [
      ['nada', 'Con esto no se sabe si Rocío recibirá un certificado.', 'la regla y el caso, juntos, obligan una conclusión segura.'],
      ['inv', 'Quien tiene un certificado asistió a la charla.', 'lee la regla al revés: dice qué reciben los que asisten, no quién más tiene certificado.'],
      ['ext', 'Es probable que Rocío use el certificado en su currículum.', 'el cartel no dice qué hará Rocío con él.'],
      ['con', 'Rocío se quedó sin certificado de la charla.', 'quien asiste recibe certificado, y Rocío asistió.'],
    ]),
    Q(T('Junio seco', ['mural', 'Mural de la comunidad de Santa Rosa', 'la directiva', 'los comuneros'], [
      'En los últimos doce años, junio fue el mes más seco en la comunidad.',
    ]), 'Es probable que este junio también sea el mes más seco.', 'doce años seguidos la apoyan, pero no la vuelven segura.', [
      ['cer', 'Con certeza, este junio será el mes más seco.', 'doce años apoyan la conclusión, pero no la vuelven segura.'],
      ['nada', 'Con esto no se sabe si este junio será seco.', 'doce años seguidos sí permiten una conclusión probable.'],
      ['ext', 'Es probable que este junio falte pasto para las alpacas.', 'el mural no habla de pasto ni de alpacas.'],
      ['abs', 'En junio nunca llueve en la comunidad.', 'que sea el mes más seco no quiere decir que nunca llueva.'],
    ]),
  ];

  // «En el mundo» de la idea 2. Verificado (3 dic, búsqueda web): Juvenal, Sátira VI, llama a algo rarísimo «muy
  // parecido a un cisne negro» («nigroque simillima cygno»); Britannica («Willem de Vlamingh»): en enero de 1697 su
  // expedición registró cisnes negros en el estuario de un río de Australia, al que llamó río de los Cisnes.
  const MUNDO_2 = {
    hecho: 'Los cisnes negros que nadie esperaba',
    parrafos: [
      'Durante siglos, en Europa, todos los cisnes que la gente veía eran blancos. El poeta romano Juvenal habló de un cisne negro para nombrar algo tan raro que casi no existe.',
      'En 1697, el navegante holandés Willem de Vlamingh encontró cisnes negros en un río de Australia. Miles de cisnes blancos hacían esperable que todos lo fueran, pero no lo volvían seguro: bastó un río para desmentirlo.',
    ],
    pregunta: {
      texto: 'Un pescador vio truchas en su laguna cada mañana durante diez años. ¿Qué puede concluir sobre mañana?',
      opciones: [
        { id: 'c', texto: 'Que es probable que vea truchas', correcta: true },
        { id: 'e1', texto: 'Que es seguro que verá truchas', error: 'RVR2', siFuera: 'Bien que viste el patrón, pero diez años de casos no lo vuelven seguro: como con los cisnes, un caso distinto puede aparecer.' },
        { id: 'e2', texto: 'Que no puede concluir nada', error: 'RV34', siFuera: 'Bien que no quisiste ir más allá, pero diez años de casos iguales sí apoyan una conclusión probable.' },
      ],
      porque: 'Muchos casos iguales apoyan una conclusión probable, pero no la vuelven segura: un caso distinto puede aparecer.',
    },
    fuente: 'Juvenal, Sátira VI («nigroque simillima cygno»); Britannica, «Willem de Vlamingh»: cisnes negros en Australia, 1697.',
  };

  const P_2 = piezas(I2, L1_2, L2_2, L3_2, ['C', 'B', 'A', 'C', 'B'], ['B', 'C', 'D', 'E', 'A'], 10, RES_2, AHORA_2);
  const necesaria = {
    id: 'necesaria-probable',
    titulo: 'Segura, probable o sin respaldo',
    pregunta: '¿Cuándo una conclusión es segura y cuándo solo probable?',
    temas: ['Inferencia deductiva e inductiva'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso del taller', texto: 'El profesor Raúl pegó este aviso en el mural del colegio. Tiene una regla para todos los inscritos, un dato sobre Ana y lo que pasó los últimos tres años.',
          pieza: 'rv-soporte', dibujo: JUEGO_2.dibujo({ k: 'lugar', t: 'no' }) },
        { titulo: 'No todas pesan igual', texto: 'Dos conclusiones pueden salir del mismo texto y no ser igual de firmes. Hay que preguntarse: si todo lo que dice el texto es verdad, ¿esta conclusión puede fallar?' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una conclusión con el primer control. Con el segundo, tapa una oración del aviso y mira si la conclusión sigue en pie, y con qué fuerza.' },
      ],
    },
    actividad: 'Tapar oraciones del aviso del taller de robótica y ver qué conclusión se queda sin apoyo.',
    aprendizaje: 'Una regla para todos más un caso da una conclusión segura; casos repetidos dan una probable; y una regla no se lee al revés.',
    ejemplos: P_2.ejemplos,
    juega: JUEGO_2,
    predice: prediceDe(P2, 'Otro aviso, ahora en el mural de una cooperativa. ¿Qué se puede concluir de él?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1'], 'i'), 'Coincide: la regla no dice que solo los socios vendan quinua.'),
    mira: {
      haz: ['Mira qué dice de Marta', 'Lee la regla al revés', 'Decide qué se puede decir'],
      datos: figTx(SOCIOS),
      voz: 'Lee la regla en el sentido en que está escrita.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 es una regla: si alguien es socio, vende quinua en la feria.',
          ecuacion: [cubre('socio'), ' → vende quinua'] },
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s2'] }), texto: 'La 2 dice que Marta vende quinua. Eso es lo que hacen los socios, pero la regla no dice que solo ellos vendan.',
          ecuacion: ['vende quinua → ', prop('¿socia?')] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'Un vecino que no es socio también puede vender quinua: el mural no lo impide. Leer la regla al revés sería dar por probado lo que no está.',
          ecuacion: [prop('vende quinua → socia'), ': al revés'] },
        { estado: marcar(['s1', 's2'], 'i'), texto: 'Así que no se sabe: ni «es socia» ni «no es socia» se siguen del mural. Lo único que se puede decir es eso.',
          ecuacion: [justo('no se sabe'), ' si es socia'] },
      ],
    },
    regla: {
      texto: 'Una regla para todos más un caso dan una conclusión segura (deductiva): si el texto es verdad, no puede fallar. Muchos casos iguales dan una probable (inductiva): el patrón la apoya, pero podría fallar. Y la regla no se lee al revés: si los socios venden quinua, vender quinua no prueba ser socio.',
      ecuacion: [cubre('regla + caso'), ' → ', justo('segura'), '   ·   ', cubre('casos repetidos'), ' → probable'],
      voz: 'Pregúntate: si el texto es verdad, ¿esto puede fallar?',
      condicion: 'se dice la fuerza que el texto permite: segura solo si no puede fallar, probable si la apoya un patrón, y nada si la regla se lee al revés.',
      dibujo: fig(figTx(SOCIOS), marcar(['s1', 's2'], 'i')),
    },
    mundo: MUNDO_2,
    resuelve: P_2.resuelve,
    ahoraTu: P_2.ahoraTu,
  };

  // ---------- Idea 3: lo que se da por supuesto (conserva su id; Predice nueva) ----------
  // Palabras como «otra vez», «ya no», «todavía», «por fin» o «también» cargan algo que el texto no escribe pero da por
  // cierto. Lo supuesto sale de esa palabra, sin agregarle nada.
  const I3 = {
    id: 'implicito', preg: '¿Qué da por supuesto el texto, aunque no lo diga?', juzga: '¿el texto da esto por supuesto? ¿Por qué?', etq: 'Supuesto',
    si: 'es lo que el texto da por supuesto', vozAhora: 'Otra oración. ¿Qué palabra carga algo que no se escribe?',
    pide: 'Piden lo implícito: lo que el texto no escribe, pero da por cierto.',
    reglaCorta: 'Busco la palabra que carga algo más que el hecho («otra vez», «ya no», «todavía», «también»). Lo supuesto sale de esa palabra; no le agrego nada.',
    datos: ['Explícito: lo que el texto escribe con sus palabras.', 'Implícito: lo que el texto no escribe, pero da por cierto para tener sentido.'],
  };

  // El juego: el mensaje de la delegada sobre Kevin, con una palabra que cambia.
  const KEVIN = {
    nada: 'Hoy Kevin llegó tarde a la formación.',
    otra: 'Hoy Kevin llegó tarde otra vez a la formación.',
    siempre: 'Hoy Kevin llegó tarde a la formación, como siempre.',
    primera: 'Hoy, por primera vez, Kevin llegó tarde a la formación.',
  };
  const txKevin = w => T('Kevin y la formación', ['mensaje', 'Grupo de 3.º B', 'la delegada', ''], [KEVIN[w], 'La formación empezó a las 7 y 45.']);
  const LEE3 = {
    nada: [cubre('Solo lo de hoy'), ': no supone nada más.'],
    otra: [justo('Supone'), ': ya llegó tarde antes.'],
    siempre: [justo('Supone'), ': suele llegar tarde.'],
    primera: [justo('Supone'), ': antes llegaba a tiempo.'],
  };
  const JUEGO_3 = {
    consigna: 'La delegada escribió en el grupo de 3.º B. Cambia la palabra de la oración 1 y mira qué da por cierto el mensaje.',
    mision: { texto: 'Elige la palabra que hace suponer que Kevin antes llegaba a tiempo.', logrado: val => val.w === 'primera',
      bien: '«Por primera vez»: si hoy es la primera, antes no llegaba tarde.' },
    voz: 'El hecho de hoy es el mismo. ¿Qué cambia?',
    leyenda: [{ s: cubre('turquesa'), t: 'la oración solo dice lo de hoy' }, { s: justo('violeta'), t: 'la oración da algo por cierto sin decirlo' }],
    controles: [{ id: 'w', etiqueta: 'Palabra', opciones: [{ valor: 'nada', texto: 'ninguna' }, { valor: 'otra', texto: 'otra vez' }, { valor: 'siempre', texto: 'como siempre' }, { valor: 'primera', texto: 'por primera vez' }], inicio: 'nada' }],
    dibujo: val => ({ datos: figTx(txKevin(val.w)), estado: marcar(['s1'], val.w === 'nada' ? 'i' : 'f') }),
    lectura: val => LEE3[val.w],
    minimo: 3,
  };

  // La predicción: «también», que supone a otra persona. El juego solo mostró palabras que suponen un antes.
  const INGRESO = T('Ingreso a la universidad', ['mensaje', 'Grupo de la familia Mamani', 'la tía Rosa', ''], [
    'Mi hijo Daniel también ingresó a la universidad.',
  ]);
  const P3 = Q(INGRESO, 'Que alguien más, aparte de Daniel, ingresó a la universidad.',
    '«también» suma a Daniel a otra persona que ingresó. La oración no dice quién es, pero lo da por cierto.', [
      ['lit', 'Que Daniel ingresó a la universidad.', 'eso lo dice la oración con sus palabras: es lo explícito, no lo supuesto.'],
      ['ext', 'Que Daniel ingresó con el puntaje más alto.', 'la oración no habla de puntajes, ni lo necesita para tener sentido.'],
      ['con', 'Que Daniel fue el único que ingresó.', '«también» dice lo contrario: que alguien más ingresó.'],
    ]);

  const RES_3 = [
    [Q(T('El tren a Cusco', ['cartel', 'Estación de tren de Puno', 'la empresa del tren', 'los pasajeros'], [
      'El tren a Cusco nuevamente sale los lunes.',
    ]), 'Que antes salía los lunes.', '«nuevamente» supone una vez anterior: salía los lunes, dejó de salir y ahora vuelve.', [
      ['lit', 'Que el tren a Cusco sale los lunes.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que el tren a Cusco ahora cuesta más.', 'la oración no habla del precio, ni lo necesita.'],
      ['con', 'Que antes el tren nunca salía los lunes.', '«nuevamente» supone lo contrario: que ya salía los lunes.'],
      ['nada', 'Nada aparte de qué día sale el tren.', '«nuevamente» carga algo más: que antes ya salía los lunes.'],
    ]), 'B'],
    [Q(T('Taller de teatro', ['mural', 'Mural de la casa de la cultura', 'la casa de la cultura', 'los vecinos'], [
      'Ya no quedan cupos para el taller de teatro.',
    ]), 'Que al comienzo había cupos en el taller.', '«ya no» supone que antes sí los había: los cupos se terminaron.', [
      ['lit', 'Que ya no quedan cupos para el taller de teatro.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que el taller de teatro es gratis.', 'la oración no habla del precio, ni lo necesita.'],
      ['con', 'Que el taller de teatro nunca tuvo cupos.', '«ya no» supone que antes sí había cupos.'],
      ['mun', 'Que el teatro les gusta a muchos vecinos.', 'eso lo pone quien lee: la oración no dice a cuántos les gusta.'],
    ]), 'D'],
    [Q(T('El abuelo y la papa', ['mensaje', 'Grupo de la familia Condori', 'la nieta', ''], [
      'Mi abuelo dejó de sembrar papa este año.',
    ]), 'Que otros años el abuelo sí sembraba papa.', '«dejó de» supone que antes lo hacía: no se deja lo que nunca se hizo.', [
      ['lit', 'Que este año el abuelo no sembró papa.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que el abuelo ya siembra quinua en lugar de papa.', 'la oración no dice qué siembra ahora, ni lo necesita.'],
      ['con', 'Que el abuelo nunca sembró papa.', '«dejó de» supone lo contrario: que antes sí sembraba.'],
      ['mun', 'Que la papa ya no se vende bien en el pueblo.', 'eso lo pone quien lee: la oración no dice por qué dejó de sembrar.'],
    ]), 'E'],
    [Q(T('Faena del domingo', ['mural', 'Mural de la junta vecinal', 'la junta vecinal', 'los vecinos'], [
      'Hasta doña Elena vino a la faena del domingo.',
    ]), 'Que no se esperaba que doña Elena viniera a la faena.', '«hasta» pone a doña Elena como la menos esperada: la oración lo da por cierto.', [
      ['lit', 'Que doña Elena vino a la faena del domingo.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que doña Elena trajo comida para la faena.', 'la oración no dice qué trajo, ni lo necesita.'],
      ['con', 'Que doña Elena viene a todas las faenas.', '«hasta» supone lo contrario: que su llegada sorprendió.'],
      ['nada', 'Nada más que quién vino a la faena.', '«hasta» carga algo más: que no se la esperaba.'],
    ]), 'A'],
  ];
  const AHORA_3 = [
    Q(T('Papas en la feria', ['mensaje', 'Grupo de vecinas de Juli', 'una vecina', ''], [
      'Doña Elena ya no vende papas en la feria.',
    ]), 'Que doña Elena vendía papas en la feria.', '«ya no» supone un antes distinto: antes sí las vendía.', [
      ['ext', 'Que ahora vende otra cosa en la feria de Juli.', 'la oración no dice qué vende ahora, ni lo necesita.'],
      ['con', 'Que nunca vendió papas en la feria.', '«ya no» supone lo contrario: que antes sí vendía.'],
      ['nada', 'Nada aparte de que no vende papas.', '«ya no» carga algo más: que antes sí las vendía.'],
    ]),
    Q(T('El bus a la plaza', ['mensaje', 'Grupo del barrio Laykakota', 'un vecino', ''], [
      'Por fin llegó el bus a la plaza.',
    ]), 'Que el bus se hizo esperar un buen rato.', '«por fin» supone una espera: el bus se hizo esperar.', [
      ['ext', 'Que el bus venía lleno de pasajeros desde Juliaca.', 'la oración no dice cómo venía el bus, ni lo necesita.'],
      ['lit', 'Que el bus ya llegó a la plaza.', 'eso lo dice la oración con sus palabras.'],
      ['nada', 'Nada más que la llegada del bus.', '«por fin» carga algo más: que hubo que esperarlo.'],
    ]),
    Q(T('Sin internet', ['mensaje', 'Grupo de profesores', 'el profesor Raúl', ''], [
      'Seguimos sin internet en el aula de innovación.',
    ]), 'Que la falta de internet en el aula viene de días atrás.', '«seguimos» supone que la falta viene de antes.', [
      ['ext', 'Que el internet del aula volverá la próxima semana.', 'la oración no dice cuándo vuelve, ni lo necesita.'],
      ['con', 'Que ayer sí había internet en el aula.', '«seguimos» supone lo contrario: que ayer tampoco había.'],
      ['lit', 'Que no hay internet en el aula de innovación.', 'eso lo dice la oración con sus palabras.'],
    ]),
    Q(T('La bomba de agua', ['mensaje', 'Grupo de la junta de regantes', 'el presidente de la junta', ''], [
      'La bomba de agua volvió a fallar.',
    ]), 'Que la bomba ya falló antes.', '«volvió a» supone al menos una vez anterior.', [
      ['ext', 'Que la bomba de agua ya es muy vieja.', 'la oración no habla de su edad, ni lo necesita.'],
      ['con', 'Que la bomba falló por primera vez.', '«volvió a» supone lo contrario: que ya había fallado.'],
      ['nada', 'Nada aparte de que la bomba falló.', '«volvió a» carga algo más: una falla anterior.'],
    ]),
    Q(T('Feria de Juli', ['mensaje', 'Grupo de vecinas de Juli', 'una vecina', ''], [
      'La feria de Juli es el domingo en la plaza.',
    ]), 'Nada aparte de lo que dice: cuándo y dónde es la feria.', 'ninguna palabra de la oración carga algo más: no dice «otra vez», «ya no», «todavía» ni «también».', [
      ['ext', 'Que la feria ya se hizo en la plaza otros domingos.', 'eso lo supondría «otra vez» o «como siempre», y la oración no las trae.'],
      ['lit', 'Que la feria de Juli es el domingo en la plaza.', 'eso lo dice la oración con sus palabras: es lo explícito, no un supuesto.'],
      ['mun', 'Que antes la feria de Juli era los sábados.', 'eso lo pone quien lee: lo supondría «ahora» o «ya no», y la oración no las trae.'],
    ]),
    Q(T('Chompas de la abuela', ['mensaje', 'Grupo de la familia Apaza', 'una nieta', ''], [
      'Mi abuela todavía teje sus chompas a mano.',
    ]), 'Que la abuela tejía a mano tiempo atrás.', '«todavía» supone que lo hacía desde antes, y que lo sigue haciendo.', [
      ['ext', 'Que la abuela vende las chompas en la feria.', 'la oración no dice si las vende, ni lo necesita.'],
      ['mun', 'Que tejer a mano es más lento que a máquina.', 'eso lo pone quien lee: la oración no lo dice ni lo supone.'],
      ['nada', 'Nada más que cómo teje la abuela.', '«todavía» carga algo más: que ya lo hacía antes.'],
    ]),
  ];

  const L1_3 = [
    [Q(T('Volvió la luz', ['mensaje', 'Grupo del barrio Bellavista', 'un vecino', ''], [
      'Por fin volvió la luz al barrio.',
    ]), 'Que la luz se había ido del barrio.', '«volvió» supone que antes se había ido: no vuelve lo que no se fue.', [
      ['ext', 'Que la luz se fue por una tormenta.', 'la oración no dice por qué se fue, ni lo necesita.'],
    ]), 'c'],
    [Q(T('Mi prima', ['mensaje', 'Grupo de la familia Huanca', 'una sobrina', ''], [
      'Mi prima sigue trabajando en el mercado Túpac Amaru.',
    ]), 'Que la prima ya trabajaba allí desde antes.', '«sigue» supone que ya trabajaba allí antes.', [
      ['ext', 'Que a la prima le gusta trabajar en el mercado.', 'podría ser, pero ninguna palabra lo supone: la oración tiene sentido sin eso.'],
    ]), 'ext'],
    [Q(T('Mi hermano', ['mensaje', 'Grupo de la familia Ccama', 'una hermana', ''], [
      'Mi hermano ya sabe manejar moto.',
    ]), 'Que antes el hermano no sabía manejar moto.', '«ya» marca un cambio: ahora sabe, y antes no.', [
      ['nada', 'Nada aparte de que sabe manejar.', '«ya» carga algo más: que hubo un tiempo en que no sabía.'],
    ]), 'nada'],
    [Q(T('Reunión de padres', ['mensaje', 'Grupo de padres de 4.º A', 'la tutora', ''], [
      'Rosa tampoco fue a la reunión de padres.',
    ]), 'Que alguien más no fue a la reunión.', '«tampoco» suma a Rosa a otros que ya faltaron.', [
      ['con', 'Que los demás fueron a la reunión.', '«tampoco» supone lo contrario: que alguien más faltó.'],
    ]), 'c'],
    [Q(T('Gaseosa en el almuerzo', ['cuaderno', 'Cuaderno de Luis', 'Luis', 'su tutora'], [
      'Dejé de tomar gaseosa en el almuerzo.',
    ]), 'Que antes tomaba gaseosa en el almuerzo.', '«dejé de» supone que antes lo hacía.', [
      ['con', 'Que nunca tomó gaseosa en el almuerzo.', '«dejé de» supone lo contrario: que antes sí tomaba.'],
    ]), 'con'],
  ];
  const L2_3 = [
    Q(T('Ensayo de la danza', ['mensaje', 'Grupo de la danza de 4.º', 'la profesora Nilda', ''], [
      'Esta vez, Lucía llegó temprano al ensayo.',
    ]), 'Que antes no llegaba temprano.', '«esta vez» separa hoy de otras veces distintas.', [
      ['con', 'Que Lucía siempre llega temprano.', '«esta vez» supone lo contrario: otras veces no llegó temprano.'],
      ['lit', 'Que Lucía llegó temprano al ensayo.', 'eso lo dice la oración con sus palabras: es lo explícito.'],
    ]),
    Q(T('La casa de los abuelos', ['cuaderno', 'Cuaderno de Milagros', 'Milagros', 'su profesora'], [
      'Todavía vivimos en la casa de mis abuelos.',
    ]), 'Que vivían allí desde antes.', '«todavía» supone que ya vivían allí antes.', [
      ['ext', 'Que pronto se mudarán a otra casa.', 'podría ser, pero la oración no lo supone ni lo necesita.'],
      ['nada', 'Nada más que dónde viven.', '«todavía» carga algo más: que ya vivían allí antes.'],
    ]),
    Q(T('El agua en la Floral', ['mensaje', 'Grupo de la avenida Floral', 'una vecina', ''], [
      'Otra vez se fue el agua en la avenida Floral.',
    ]), 'Que no es la primera vez que se va el agua.', '«otra vez» supone al menos una vez anterior.', [
      ['ext', 'Que el agua se va a la misma hora cada semana.', '«otra vez» pide una vez antes, no una costumbre fija.'],
      ['mun', 'Que en verano falta agua en las ciudades.', 'eso lo pone quien lee: la oración no habla del verano.'],
    ]),
    Q(T('Carretera a Ayaviri', ['mensaje', 'Grupo de transportistas', 'un chofer', ''], [
      'Por fin terminaron la carretera a Ayaviri.',
    ]), 'Que la obra se hizo esperar mucho tiempo.', '«por fin» supone una espera larga.', [
      ['ext', 'Que la carretera a Ayaviri costó mucho dinero.', 'la oración no habla del costo, ni lo necesita.'],
      ['lit', 'Que ya terminaron la carretera a Ayaviri.', 'eso lo dice la oración con sus palabras.'],
    ]),
    Q(T('Biblioteca los sábados', ['cartel', 'Puerta de la biblioteca municipal', 'la bibliotecaria', 'los lectores'], [
      'La biblioteca vuelve a abrir los sábados.',
    ]), 'Que ya abría los sábados.', '«vuelve a» supone que ya abría los sábados, y que hubo un tiempo en que no.', [
      ['nada', 'Nada aparte de qué días abre.', '«vuelve a» carga algo más: que ya abría los sábados.'],
      ['ext', 'Que ahora abre también los domingos.', 'la oración no habla del domingo, ni lo necesita.'],
    ]),
  ];
  const L3_3 = [
    Q(T('La profesora Inés', ['mensaje', 'Grupo de padres de 5.º A', 'el delegado', ''], [
      'La profesora Inés ya no enseña en 5.º A.',
    ]), 'Que la profesora Inés enseñaba en 5.º A.', '«ya no» supone un antes distinto: antes sí enseñaba en esa aula.', [
      ['lit', 'Que ahora Inés no enseña en 5.º A.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que Inés se fue a enseñar a otro colegio de Puno.', 'la oración no dice adónde se fue, ni lo necesita.'],
      ['con', 'Que Inés nunca enseñó en 5.º A.', '«ya no» supone lo contrario: que antes sí enseñaba allí.'],
      ['nada', 'Nada más que dónde no enseña.', '«ya no» carga algo más: que antes enseñaba allí.'],
    ]),
    Q(T('Medicina', ['cuaderno', 'Cuaderno de Rocío', 'Rocío', 'su tutora'], [
      'Mi hermano menor también quiere estudiar Medicina.',
    ]), 'Que otra persona quiere estudiar Medicina.', '«también» suma al hermano a alguien más que quiere estudiarla.', [
      ['lit', 'Que su hermano menor quiere estudiar Medicina.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que su hermano mayor ya es médico.', 'la oración no habla de un hermano mayor, ni lo necesita.'],
      ['con', 'Que nadie más en su casa quiere estudiar Medicina.', '«también» supone lo contrario: que alguien más quiere.'],
      ['mun', 'Que Medicina es la carrera más difícil.', 'eso lo pone quien lee: la oración no dice nada de la carrera.'],
    ]),
    Q(T('El puente de Capachica', ['cartel', 'Entrada al puente de Capachica', 'la municipalidad', 'los vecinos'], [
      'El puente de Capachica sigue cerrado por arreglos.',
    ]), 'Que el puente estaba cerrado desde días atrás.', '«sigue» supone que el cierre viene de antes.', [
      ['lit', 'Que el puente está cerrado por arreglos.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que abrirán el puente de Capachica la próxima semana.', 'la oración no dice cuándo abrirán, ni lo necesita.'],
      ['con', 'Que el puente estuvo abierto hasta ayer.', '«sigue» supone lo contrario: que ayer ya estaba cerrado.'],
      ['nada', 'Nada aparte de que el puente está cerrado.', '«sigue» carga algo más: que el cierre viene de antes.'],
    ]),
    Q(T('Cola en el banco', ['mensaje', 'Grupo de comerciantes de Juliaca', 'una comerciante', ''], [
      'Hoy, por primera vez, no hubo cola en el banco.',
    ]), 'Que las otras veces sí había cola en el banco.', '«por primera vez» supone que antes pasaba lo contrario: había cola.', [
      ['lit', 'Que hoy no hubo cola en el banco.', 'eso lo dice la oración con sus palabras.'],
      ['ext', 'Que el banco abrió más ventanillas.', 'la oración no dice por qué no hubo cola, ni lo necesita.'],
      ['con', 'Que antes nunca había cola en el banco.', '«por primera vez» supone lo contrario: que antes sí había.'],
      ['mun', 'Que los bancos tienen más cola a fin de mes.', 'eso lo pone quien lee: la oración no habla del fin de mes.'],
    ]),
    Q(T('Concurso de sikuris', ['cartel', 'Mural del colegio', 'el municipio escolar', 'los alumnos'], [
      'El conjunto de sikuris del colegio ganó el concurso regional.',
    ]), 'Nada aparte de lo que cuenta: el triunfo.', 'la oración cuenta un triunfo sin ninguna palabra que cargue algo más: ni «volvió a» ni «por primera vez».', [
      ['lit', 'Que el conjunto ganó el concurso regional.', 'eso lo dice la oración con sus palabras: es lo explícito, no un supuesto.'],
      ['ext', 'Que el conjunto ya había ganado otros años.', 'eso lo supondría «volvió a», y la oración no lo trae.'],
      ['con', 'Que el conjunto perdió el concurso regional.', 'la oración dice que ganó.'],
      ['mun', 'Que antes el conjunto perdía siempre.', 'eso lo pone quien lee: lo supondría «por primera vez», y la oración no lo trae.'],
    ]),
  ];

  // «En el mundo» de la idea 3. Verificado (3 dic, búsqueda web: El Peruano, Atlas Obscura, The Collector): cuando
  // Hiram Bingham llegó a Machu Picchu en 1911, familias campesinas cultivaban sus andenes y un niño de ellas lo guió;
  // en el templo de las Tres Ventanas estaba escrito el nombre de Agustín Lizárraga con el año 1902. Las fuentes difieren
  // en detalles (los apellidos de las familias, cuándo se borró la inscripción): se dice solo lo que coincide.
  const MUNDO_3 = {
    hecho: 'Bingham y Machu Picchu en 1911',
    parrafos: [
      'Durante años, muchos libros dijeron que el estadounidense Hiram Bingham descubrió Machu Picchu en 1911. Él llegó hasta las ruinas guiado por gente de la zona.',
      'Cuando llegó, unas familias campesinas cultivaban en los andenes del lugar, y un niño de esas familias lo llevó hasta las ruinas. En una piedra estaba escrito con carbón «Lizárraga 1902»: Agustín Lizárraga, un campesino de la zona, había llegado nueve años antes. Hoy muchos prefieren decir que Bingham dio a conocer Machu Picchu al mundo.',
    ],
    pregunta: {
      texto: 'Un folleto dice: «Bingham descubrió Machu Picchu». ¿Qué da por supuesto la palabra «descubrió»?',
      opciones: [
        { id: 'c', texto: 'Que antes nadie conocía el lugar', correcta: true },
        { id: 'e1', texto: 'Que Bingham construyó Machu Picchu', error: 'RV7', siFuera: 'Es cierto que la oración une a Bingham con Machu Picchu, pero descubrir es encontrar, no construir: eso no se supone.' },
        { id: 'e2', texto: 'Nada: solo dice quién llegó', error: 'RV34', siFuera: 'Bien que no quisiste agregar nada, pero «descubrir» carga algo más: que el lugar era desconocido.' },
      ],
      porque: '«Descubrir» es encontrar lo que nadie conocía. Las familias de los andenes y la inscripción de 1902 muestran que ese supuesto no era cierto.',
    },
    fuente: 'El Peruano y Atlas Obscura: inscripción «Lizárraga 1902» y familias en los andenes; Bingham, «Lost City of the Incas» (1948).',
  };

  const P_3 = piezas(I3, L1_3, L2_3, L3_3, ['A', 'C', 'B', 'A', 'C'], ['C', 'D', 'E', 'A', 'B'], 10, RES_3, AHORA_3);
  const implicito = {
    id: 'implicito',
    titulo: 'Lo que se da por supuesto',
    pregunta: '¿Qué comunica un texto sin escribirlo?',
    temas: ['Información implícita'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El mensaje de la delegada', texto: 'La delegada de 3.º B escribió en el grupo del aula. Cuenta un hecho de hoy, pero según la palabra que use, el mensaje puede dar por cierto algo más.',
          pieza: 'rv-soporte', dibujo: JUEGO_3.dibujo({ w: 'nada' }) },
        { titulo: 'Escrito y no escrito', texto: 'Lo que un texto dice con sus palabras es lo explícito. Lo que no escribe, pero da por cierto para tener sentido, es lo implícito. Suele esconderse en palabras cortas que se leen de corrido.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la palabra con el control. El hecho de hoy es el mismo; mira si la lectura de abajo dice que el mensaje da algo más por cierto.' },
      ],
    },
    actividad: 'Cambiar una palabra del mensaje sobre Kevin y ver qué da por cierto sin decirlo.',
    aprendizaje: 'Palabras como «otra vez», «ya no», «todavía» o «también» cargan algo que el texto da por cierto sin escribirlo; se saca sin agregar nada.',
    ejemplos: P_3.ejemplos,
    juega: JUEGO_3,
    predice: prediceDe(P3, 'Otro mensaje, ahora de la tía Rosa. ¿Qué da por supuesto, aunque no lo diga?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1'], 'f'), 'Coincide: «también» no habla del tiempo, sino de otra persona.'),
    mira: {
      haz: ['Mira la palabra «también»', 'Separa lo que sería agregar'],
      datos: figTx(INGRESO),
      voz: 'Primero lo que dice; después, la palabra que carga algo más.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'Lo explícito: Daniel, el hijo de la tía Rosa, ingresó a la universidad.',
          ecuacion: [cubre('explícito'), ': Daniel ingresó'] },
        { estado: marcar(['s1'], 'f'), texto: '«También» suma a Daniel a alguien más. Sin otra persona que ya ingresó, la palabra no tendría sentido.',
          ecuacion: [justo('también'), ' → alguien más ingresó'] },
        { estado: marcar(['s1'], 'f'), texto: 'No dice quién es esa persona, ni con qué puntaje ingresó Daniel: eso ya sería agregar. Lo supuesto es solo que alguien más ingresó.',
          ecuacion: [prop('quién, puntaje'), ': no se sabe'] },
      ],
    },
    regla: {
      texto: 'Lo implícito no está escrito, pero el texto lo da por cierto: palabras como «otra vez», «ya no», «todavía», «dejó de», «por fin» o «también» lo cargan. Se saca de esa palabra, sin agregar nada que la oración no necesite para tener sentido.',
      ecuacion: [cubre('lo escrito'), ' + ', justo('lo supuesto'), ' = lo que comunica'],
      voz: 'Busca la palabra que carga algo más que el hecho.',
      condicion: 'lo supuesto sale de una palabra concreta del texto, y la oración no tendría sentido sin eso.',
      dibujo: fig(figTx(INGRESO), marcar(['s1'], 'f')),
    },
    mundo: MUNDO_3,
    resuelve: P_3.resuelve,
    ahoraTu: P_3.ahoraTu,
  };

  // ---------- Idea 4: la intención sale del todo (conserva su id; Predice nueva) ----------
  // Lo que un texto busca (pedir, convocar, advertir, convencer) se infiere juntando sus partes y mirando a quién le
  // habla y cómo cierra. Una parte sola, el tema o una opinión que el texto solo cita no lo dan.
  const I4 = {
    id: 'intencion-global', preg: 'Leído completo, ¿qué busca el texto?', juzga: '¿esto es lo que busca el texto completo? ¿Por qué?', etq: 'Busca',
    si: 'es lo que busca el texto completo', vozAhora: 'Otro texto. ¿A quién le habla y cómo cierra?',
    pide: 'Piden la intención: lo que el texto entero busca lograr en quien lo lee.',
    reglaCorta: 'Junto todas las partes y miro a quién le habla el texto, qué pide y cómo cierra. Una parte sola, el tema o lo que el texto solo cita no son la intención.',
    datos: ['Intención: lo que un texto busca lograr en quien lo lee.', 'Sentido global: lo que comunica el texto leído entero, no una oración suelta.'],
  };

  // El juego: el aviso de los vecinos, con tres partes que se marcan una por una.
  const PARQUE = T('Limpieza del parque', ['mural', 'Mural de la junta vecinal de Bellavista', 'la junta vecinal', 'los vecinos'], [
    'Después de la fiesta, el parque quedó lleno de basura.',
    'Los niños ya no tienen dónde jugar.',
    'Los esperamos el sábado a las 8, con escobas y bolsas.',
  ]);
  const PARTE = {
    s1: [cubre('La 1'), ' presenta un problema.'],
    s2: [cubre('La 2'), ' dice por qué importa.'],
    s3: [justo('La 3'), ' pide ir: ahí cierra el aviso.'],
    todo: [justo('Las tres juntas'), ': convocan a limpiar el parque.'],
  };
  const JUEGO_4 = {
    consigna: 'La junta vecinal pegó este aviso en el mural. Marca cada parte y lee qué aporta; al final, marca las tres juntas.',
    mision: { texto: 'Marca la parte donde se ve qué le pide el aviso a los vecinos.', logrado: val => val.k === 's3',
      bien: 'La 3 pide ir el sábado. Las otras dos dan las razones del pedido.' },
    voz: 'Ninguna parte sola dice todo lo que busca el aviso.',
    leyenda: [{ s: cubre('turquesa'), t: 'una parte que informa' }, { s: justo('violeta'), t: 'lo que busca el aviso' }],
    controles: [{ id: 'k', etiqueta: 'Marca', opciones: [{ valor: 's1', texto: '1' }, { valor: 's2', texto: '2' }, { valor: 's3', texto: '3' }, { valor: 'todo', texto: 'todo' }], inicio: 's1' }],
    dibujo: val => {
      const estado = val.k === 'todo' ? marcar(['s1', 's2', 's3'], 'f') : marcar([val.k], val.k === 's3' ? 'f' : 'i');
      return { datos: figTx(PARQUE), estado };
    },
    lectura: val => PARTE[val.k],
    minimo: 3,
  };

  // La predicción: un texto que pide con una pregunta, no con una orden. El juego mostró un pedido directo.
  const CALLE = T('Calle sin luz', ['mural', 'Periódico mural del barrio', 'una vecina', 'el barrio'], [
    'Anoche me caí al volver por la calle Arequipa.',
    'En tres cuadras no hay ni un poste encendido.',
    'Señor alcalde: ¿cuántas caídas más vamos a esperar?',
  ]);
  const P4 = Q(CALLE, 'Pedirle al alcalde luz para la calle Arequipa.',
    'el relato y el dato preparan el cierre, una pregunta al alcalde que en verdad es un pedido.', [
      ['tema', 'Contar lo que le pasó una noche en la calle.', 'la noche que cuenta sirve para llegar al pedido al alcalde.'],
      ['par', 'Informar que en tres cuadras no hay postes encendidos.', 'eso hace la oración 2 sola; el texto no se queda ahí.'],
      ['ext', 'Pedirles a los vecinos que no salgan de noche.', 'el texto no les pide nada a los vecinos: le habla al alcalde.'],
    ]);

  const RES_4 = [
    [Q(T('La radio del colegio', ['mural', 'Mural del patio', 'el municipio escolar', 'los alumnos'], [
      'La radio del colegio no tiene micrófono desde marzo.', 'Sin él, no hay noticias en el recreo.', 'Este viernes hacemos una rifa para comprar uno.',
    ]), 'Invitar a la rifa para comprar el micrófono.', 'el problema y lo que se pierde preparan el cierre: la rifa del viernes para comprar el micrófono.', [
      ['par', 'Contar que la radio no tiene micrófono.', 'eso hace la oración 1 sola; el aviso cierra invitando a la rifa.'],
      ['tema', 'Mostrar la radio del colegio por dentro.', 'habla de la radio, pero no para mostrarla: para juntar dinero.'],
      ['con', 'Pedir que no usen la radio en el recreo.', 'el aviso quiere lo contrario: que la radio vuelva al recreo.'],
      ['ext', 'Pedir que donen una radio nueva.', 'no pide una radio: pide ir a la rifa para el micrófono.'],
    ]), 'D'],
    [Q(T('Bolsas de tela', ['cartel', 'Mercado Central de Juliaca', 'la asociación de vendedoras', 'los compradores'], [
      'Algunos compradores dicen que la bolsa de tela es incómoda.', 'Nosotras creemos que dura años y no ensucia el río.', 'Traiga la suya: le damos un descuento.',
    ]), 'Animar a traer bolsa de tela.', 'cita una queja, la responde y cierra con un pedido y un descuento.', [
      ['aut', 'Decir que la bolsa de tela es incómoda.', 'eso lo dicen algunos compradores; las vendedoras lo citan para responderlo.'],
      ['par', 'Decir que la bolsa de tela dura años.', 'eso es una razón de la oración 2; el cartel cierra pidiendo traerla.'],
      ['con', 'Animar a usar más bolsas de plástico.', 'el cartel busca lo contrario: que se traiga bolsa de tela.'],
      ['ext', 'Pedir que el mercado regale bolsas de tela.', 'nadie pide regalar bolsas: las vendedoras piden traer la propia.'],
    ]), 'A'],
    [Q(T('Ensayos de la danza', ['mensaje', 'Grupo de la danza de 4.º B', 'la profesora Nilda', ''], [
      'El desfile es en dos semanas.', 'Todavía nos falta aprender la segunda parte de la danza.', 'Desde mañana ensayamos también los sábados.',
    ]), 'Informar que también se ensaya los sábados.', 'la fecha y lo que falta explican la novedad del cierre: los ensayos de los sábados.', [
      ['con', 'Suspender los ensayos hasta el día del desfile.', 'el mensaje hace lo contrario: suma ensayos.'],
      ['par', 'Informar cuándo es el desfile.', 'eso hace la oración 1 sola; el mensaje cierra con los ensayos.'],
      ['aut', 'Reclamar que los alumnos no ensayan.', 'el mensaje no reclama nada a nadie.'],
      ['ext', 'Pedir a los padres que vayan a ver el desfile.', 'el mensaje no invita a nadie al desfile: avisa de los ensayos.'],
    ]), 'B'],
    [Q(T('Hojas sobrantes', ['mural', 'Mural del aula de 1.º C', 'la tutora', 'los padres'], [
      'Muchos cuadernos del año pasado tienen hojas en blanco.', 'Con ellas se pueden armar cuadernos nuevos.', 'Mande las hojas sobrantes el lunes.',
    ]), 'Pedir a los padres que manden las hojas sobrantes el lunes.', 'el dato y la idea preparan el cierre: el pedido a los padres para el lunes.', [
      ['par', 'Avisar que los cuadernos viejos tienen hojas.', 'eso hace la oración 1 sola; el mural cierra con un pedido.'],
      ['tema', 'Contar qué pasó con los cuadernos del año pasado.', 'habla de los cuadernos, pero no para contar su historia.'],
      ['aut', 'Criticar a quienes botan los cuadernos.', 'el mural no critica a nadie.'],
      ['ext', 'Invitar a los padres a comprar cuadernos nuevos.', 'no invita a comprar nada: pide hojas para armarlos.'],
    ]), 'C'],
  ];
  const AHORA_4 = [
    Q(T('Citas por teléfono', ['puerta', 'Puerta de la posta de Pomata', 'la posta', 'los pacientes'], [
      'Hasta ahora, las citas se daban en la ventanilla.', 'Desde este mes, también se pueden pedir por teléfono.', 'El número está escrito en la puerta.',
    ]), 'Informar que las citas ya se piden por teléfono.', 'las tres oraciones dan una novedad: cómo era, qué cambia y dónde está el número.', [
      ['par', 'Contar cómo se daban antes las citas.', 'eso hace la oración 1 sola; la puerta da la novedad entera.'],
      ['aut', 'Quejarse de las colas en la ventanilla.', 'la posta no se queja: da una novedad.'],
      ['ext', 'Pedir que llamen a la posta para cualquier consulta.', 'el aviso no pide llamar por todo: dice que las citas también se piden así.'],
    ]),
    Q(T('Nueva ruta de la combi', ['cartel', 'Paradero de la avenida Floral', 'la empresa de la línea 12', 'los pasajeros'], [
      'Desde el lunes, la combi 12 ya no pasa por la avenida Floral.', 'Ahora sube por el jirón Lima.', 'El pasaje sigue costando un sol.',
    ]), 'Informar el cambio de ruta de la combi 12.', 'las tres oraciones dan la novedad: desde cuándo cambia, por dónde va y qué sigue igual.', [
      ['ext', 'Pedir a los pasajeros que tomen otra línea.', 'el cartel no pide nada: avisa por dónde va ahora la combi.'],
      ['aut', 'Quejarse de que la combi deje la avenida Floral.', 'la empresa no se queja: da la noticia.'],
      ['par', 'Avisar que el pasaje sigue costando un sol.', 'eso hace la oración 3 sola; el cartel entero da la ruta nueva.'],
    ]),
    Q(T('Leer en voz alta', ['mural', 'Mural de la biblioteca', 'la bibliotecaria', 'los alumnos'], [
      'Algunos piensan que leer en voz alta es cosa de niños.', 'Pero ayuda a entender los textos difíciles.', 'Este jueves, ven al club de lectura en voz alta.',
    ]), 'Invitar al club del jueves.', 'cita una opinión, la responde y cierra con una invitación.', [
      ['aut', 'Decir que leer en voz alta es cosa de niños.', 'eso lo piensan algunos; la bibliotecaria lo cita para responderlo.'],
      ['par', 'Explicar por qué leer en voz alta ayuda.', 'eso es la razón de la oración 2; el mural cierra invitando.'],
      ['ext', 'Pedir a los alumnos que lean en voz alta en casa.', 'el mural no habla de leer en casa: invita al club.'],
    ]),
    Q(T('Basura en el río', ['cartel', 'Puente del río Ramis', 'la junta vecinal', 'los vecinos'], [
      'Cada lunes, el río amanece con bolsas de basura.', 'Aguas abajo, los animales toman esa agua.', 'El camión pasa los martes: espérelo.',
    ]), 'Convencer a los vecinos de no ensuciar el río.', 'el problema y el daño preparan el cierre: esperar el camión en vez de botar la basura.', [
      ['par', 'Informar qué día pasa el camión de la basura.', 'eso es parte del cierre; lo que busca es que la basura no vaya al río.'],
      ['con', 'Pedir que dejen la basura junto al río.', 'el cartel pide lo contrario: esperar el camión.'],
      ['ext', 'Pedir que el camión pase también los lunes.', 'el cartel no pide cambiar el día del camión: pide esperarlo.'],
    ]),
    Q(T('El canal limpio', ['mural', 'Mural de la comunidad de Huata', 'la junta de regantes', 'los comuneros'], [
      'El domingo, cuarenta comuneros limpiaron el canal de riego.', 'Ahora el agua llega a todas las chacras.', '¡Gracias a cada uno por venir!',
    ]), 'Agradecer a los comuneros que limpiaron el canal.', 'lo que se hizo y lo que se logró preparan el cierre: un agradecimiento.', [
      ['par', 'Avisar que ya hay agua en las chacras.', 'eso hace la oración 2 sola; el mural cierra agradeciendo.'],
      ['ext', 'Invitar a los comuneros a otra faena el domingo.', 'el mural no convoca a otra faena: agradece la que hubo.'],
      ['tema', 'Mostrar el canal de riego de Huata.', 'nombra el canal sin mostrarlo: agradece la faena.'],
    ]),
    Q(T('Feria de ciencias', ['cartel', 'Entrada del colegio', 'el club de Ciencias', 'las familias'], [
      'El sábado habrá experimentos con imanes y semillas.', 'Los hicieron los alumnos de 2.º.', '¡Vengan con toda la familia!',
    ]), 'Invitar a las familias a la feria del sábado.', 'lo que habrá y quién lo hizo preparan el cierre: la invitación.', [
      ['par', 'Contar quiénes hicieron los experimentos.', 'eso hace la oración 2 sola; el cartel cierra invitando.'],
      ['tema', 'Explicar cómo funcionan los imanes.', 'nombra los imanes sin explicar nada de ellos.'],
      ['ext', 'Pedir a las familias semillas para los experimentos.', 'no pide nada: invita a ir.'],
    ]),
  ];

  const L1_4 = [
    [Q(T('Cuy en la mesa', ['folleto', 'Folleto de la posta de Ácora', 'la posta', 'las familias'], [
      'El cuy tiene más proteína que el pollo.', 'Se cría en casa, con restos de verduras.', '¡Prepare cuy esta semana!',
    ]), 'Animar a las familias a comer cuy.', 'los dos datos preparan el cierre: «¡Prepare cuy esta semana!».', [
      ['par', 'Comparar la proteína del cuy y la del pollo.', 'eso hace la oración 1 sola; el folleto cierra animando a prepararlo.'],
    ]), 'c'],
    [Q(T('Cámaras en la biblioteca', ['puerta', 'Puerta de la biblioteca', 'la directora', 'los alumnos'], [
      'El año pasado se perdieron diez libros.', 'Desde este mes hay cámaras en la sala.',
    ]), 'Advertir que ahora la sala está vigilada.', 'la pérdida explica las cámaras, y juntas advierten a quien entra.', [
      ['par', 'Informar cuántos libros se perdieron el año pasado.', 'eso hace la oración 1 sola; el aviso no se queda ahí.'],
    ]), 'par'],
    [Q(T('Carta a la abuela', ['cuaderno', 'Cuaderno de Milagros', 'Milagros', 'su abuela'], [
      'Abuelita, tu ají de gallina es el más rico.', '¿Me enseñas a prepararlo el domingo?',
    ]), 'Pedirle a la abuela que le enseñe a cocinar.', 'el elogio prepara el pedido del cierre.', [
      ['tema', 'Describir el ají de gallina de la abuela.', 'habla del ají, pero no lo describe: lo elogia para pedir algo.'],
    ]), 'tema'],
    [Q(T('La ciclovía', ['mural', 'Periódico mural del colegio', 'un alumno de 4.º', 'los alumnos'], [
      'Desde que hay ciclovía, voy al colegio en diez minutos.', 'Antes tardaba media hora en combi.', 'Prueben ir en bicicleta.',
    ]), 'Animar a ir al colegio en bicicleta.', 'la comparación prepara el cierre: «Prueben ir en bicicleta».', [
      ['aut', 'Quejarse de los choferes de las combis.', 'nombra la combi para comparar, no para quejarse de nadie.'],
    ]), 'aut'],
    [Q(T('Sin desayuno', ['mural', 'Mural de la dirección', 'la enfermera', 'los padres'], [
      'Ayer, tres alumnos se desmayaron en la formación.', 'Los tres venían sin desayunar.', 'Mande a su hijo desayunado.',
    ]), 'Pedir a los padres que sus hijos desayunen.', 'el hecho y su causa preparan el cierre: el pedido a los padres.', [
      ['tema', 'Contar lo que pasó en la formación.', 'lo cuenta, pero para llegar al pedido.'],
    ]), 'c'],
  ];
  const L2_4 = [
    Q(T('Vacuna contra el sarampión', ['puerta', 'Puerta de la posta', 'la posta', 'los padres'], [
      'Este mes, la posta vacuna gratis contra el sarampión.', 'Muchos niños del barrio aún no tienen su dosis.', 'Traiga a sus hijos antes del 30.',
    ]), 'Pedir que vacunen a los niños.', 'la oferta y el problema preparan el cierre: «Traiga a sus hijos».', [
      ['par', 'Informar que la vacuna es gratis este mes.', 'eso hace la oración 1 sola; el aviso cierra con un pedido.'],
      ['ext', 'Invitar a los padres a una charla sobre el sarampión.', 'no hay ninguna charla: pide vacunar a los niños antes del 30.'],
    ]),
    Q(T('Campeonas de vóley', ['mural', 'Mural del patio', 'el municipio escolar', 'los alumnos'], [
      'El equipo de vóley ganó el torneo regional.', 'Entrenó cada tarde durante seis meses.', 'Es la primera copa regional en la historia del colegio.',
    ]), 'Informar a los alumnos del triunfo del equipo.', 'las tres oraciones cuentan el triunfo: qué ganó, cómo lo logró y por qué importa.', [
      ['ext', 'Invitar a todos los alumnos a recibir al equipo en el patio.', 'el mural no invita a nada: cuenta lo que logró el equipo.'],
      ['par', 'Explicar cuánto entrenó el equipo de vóley.', 'eso hace la oración 2 sola; el mural cuenta el triunfo entero.'],
    ]),
    Q(T('Botellas en el lago', ['cartel', 'Muelle de Puno', 'la municipalidad', 'los visitantes'], [
      'Una botella de plástico tarda siglos en deshacerse.', 'En el lago, muchas quedan atrapadas en la totora.', 'Lleve su tomatodo y no compre botellas descartables.',
    ]), 'Convencer de no usar botellas descartables.', 'el dato y el daño son razones; el cierre pide un cambio de costumbre.', [
      ['par', 'Explicar cuánto tarda en deshacerse el plástico.', 'eso hace la oración 1 sola; el cartel usa ese dato para convencer.'],
      ['ext', 'Pedir que recojan las botellas de la totora.', 'no pide recoger nada: pide dejar de usar botellas descartables.'],
    ]),
    Q(T('Llega la helada', ['folleto', 'Folleto de la municipalidad de Mañazo', 'la municipalidad', 'los vecinos'], [
      'En junio llegan las heladas al altiplano.', 'Este año se esperan noches de diez grados bajo cero.', 'La más fría sería la del 21 de junio.',
    ]), 'Informar cómo serán las heladas de este año.', 'las tres oraciones dan el pronóstico: cuándo llegan, cuánto frío habrá y qué noche será la peor.', [
      ['ext', 'Pedir a los vecinos que abriguen a sus animales.', 'el folleto no pide nada: da el pronóstico de las heladas.'],
      ['tema', 'Explicar por qué hiela en el altiplano.', 'no explica por qué hiela: avisa que viene la helada.'],
    ]),
    Q(T('El huerto en vacaciones', ['mural', 'Mural del aula de 2.º B', 'la profesora de Ciencias', 'los alumnos'], [
      'El huerto necesita agua todos los días.', 'En vacaciones nadie viene al colegio.', '¿Quién puede regarlo una vez por semana?',
    ]), 'Buscar alumnos que rieguen en vacaciones.', 'la necesidad y el problema preparan la pregunta del cierre, que busca voluntarios.', [
      ['aut', 'Reclamar a los alumnos que no riegan el huerto.', 'el mural no reclama nada a nadie: pregunta quién puede.'],
      ['ext', 'Pedir a los padres que rieguen el huerto.', 'el mural les habla a los alumnos, no a los padres.'],
    ]),
  ];
  const L3_4 = [
    Q(T('Agua del caño', ['folleto', 'Folleto de la posta de Pomata', 'la posta', 'las familias'], [
      'Muchos niños del distrito tuvieron diarrea en enero.', 'El agua del caño trae microbios que no se ven.', 'Hierva el agua antes de tomarla.',
    ]), 'Pedir que hiervan el agua antes de tomarla.', 'el problema y su causa preparan el cierre: hervir el agua.', [
      ['par', 'Explicar que el agua del caño trae microbios.', 'eso hace la oración 2 sola; el folleto cierra pidiendo algo.'],
      ['tema', 'Contar qué pasó con los niños en enero.', 'lo cuenta, pero para llegar al pedido.'],
      ['con', 'Pedir que tomen el agua directo del caño.', 'el folleto pide lo contrario: hervirla antes.'],
      ['ext', 'Pedir a la municipalidad que limpie el agua.', 'el folleto no le habla a la municipalidad: les habla a las familias.'],
    ]),
    Q(T('Bibliotecas de aula', ['mural', 'Mural de la dirección', 'la directora', 'los padres'], [
      'Las aulas con biblioteca leen el doble que las demás.', 'En 3.º B todavía no hay ni un estante.', 'Si cada familia dona un libro, este mes lo llenamos.',
    ]), 'Pedir a las familias que donen un libro.', 'el dato y la falta preparan el cierre: la propuesta de donar.', [
      ['par', 'Informar que las aulas con biblioteca leen más.', 'eso hace la oración 1 sola; el mural cierra con un pedido.'],
      ['con', 'Pedir que no traigan libros al aula.', 'el mural pide lo contrario: que cada familia done uno.'],
      ['aut', 'Criticar a 3.º B por no tener biblioteca.', 'el mural no critica: propone llenarla.'],
      ['ext', 'Anunciar que el colegio comprará libros nuevos.', 'no habla de comprar: pide donar.'],
    ]),
    Q(T('Paseo a Sillustani', ['mensaje', 'Grupo de padres de 5.º A', 'la tutora', ''], [
      'El viernes vamos a Sillustani.', 'Allá hace mucho viento y frío.', 'Manden a los chicos con casaca y gorro.',
    ]), 'Pedir abrigo para los chicos.', 'el paseo y el clima preparan el cierre: la casaca y el gorro.', [
      ['par', 'Avisar que el viernes van a Sillustani.', 'eso hace la oración 1 sola; el mensaje cierra pidiendo algo.'],
      ['tema', 'Contar cómo es un paseo a Sillustani.', 'lo nombra, pero para pedir abrigo.'],
      ['aut', 'Quejarse de que el paseo sea con frío.', 'el mensaje no se queja de nada.'],
      ['ext', 'Pedir dinero a los padres para el pasaje del viernes.', 'no pide dinero: pide abrigo.'],
    ]),
    Q(T('El buzo nuevo', ['mural', 'Periódico mural del colegio', 'un alumno de 5.º', 'la directora'], [
      'Algunos dicen que el buzo nuevo es caro.', 'Yo pienso que dura el doble que el viejo.', 'Directora: mantenga el buzo nuevo.',
    ]), 'Pedir a la directora que mantenga el buzo nuevo.', 'cita una queja, la responde y cierra con un pedido a la directora.', [
      ['aut', 'Decir que el buzo nuevo es caro.', 'eso lo dicen algunos; el alumno lo cita para responderlo.'],
      ['par', 'Explicar cuánto dura el buzo nuevo.', 'eso es la razón de la oración 2; el texto cierra con un pedido.'],
      ['con', 'Pedir que vuelva el buzo viejo.', 'el alumno pide lo contrario: mantener el nuevo.'],
      ['ext', 'Pedir que bajen el precio del buzo.', 'no pide bajar el precio: pide mantener el buzo.'],
    ]),
    Q(T('Nuevo horario', ['puerta', 'Puerta de la biblioteca del colegio', 'la bibliotecaria', 'los alumnos'], [
      'Desde el lunes, la biblioteca atiende de 8 a 6.', 'Hasta ahora cerraba a las 4.', 'Los sábados sigue cerrada.',
    ]), 'Informar el nuevo horario de la biblioteca.', 'las tres oraciones dan el horario: desde cuándo cambia, qué cambia y qué sigue igual.', [
      ['ext', 'Pedir a los alumnos que lean más por las tardes.', 'la puerta no pide nada: da el horario.'],
      ['par', 'Contar a qué hora cerraba la biblioteca.', 'eso hace la oración 2 sola; el aviso entero da el horario nuevo.'],
      ['aut', 'Quejarse de que la biblioteca cierre los sábados.', 'la bibliotecaria no se queja: avisa que los sábados sigue cerrada.'],
      ['con', 'Pedir que nadie use la biblioteca en la tarde.', 'el aviso dice lo contrario: ahora atiende hasta las 6.'],
    ]),
  ];

  // «En el mundo» de la idea 4. Verificado (3 dic, búsqueda web: Biblioteca Real de Dinamarca, propuesta de la UNESCO a
  // Memoria del Mundo): El primer nueva corónica y buen gobierno, de Felipe Guaman Poma de Ayala, tiene unas 1200 páginas
  // y unos 400 dibujos, está dirigida al rey Felipe III (la carta al rey está fechada en 1615) y la halló Richard
  // Pietschmann en la Biblioteca Real de Copenhague en 1908. Las fechas de redacción varían según la fuente: no se dan.
  const MUNDO_4 = {
    hecho: 'Una carta de casi mil doscientas páginas para un rey',
    parrafos: [
      'A comienzos del siglo diecisiete, el cronista andino Felipe Guaman Poma de Ayala terminó un libro de casi mil doscientas páginas, con unos cuatrocientos dibujos. Lo escribió como una carta al rey Felipe III de España.',
      'Primero cuenta la historia de los Andes; después, los abusos que sufría su gente con los españoles. Al final le propone al rey cómo gobernar el Perú, y por eso el título termina en «buen gobierno». Estuvo perdido hasta 1908, cuando apareció en la Biblioteca Real de Copenhague.',
    ],
    pregunta: {
      texto: 'Leída completa, ¿qué buscaba lograr la obra de Guaman Poma en el rey?',
      opciones: [
        { id: 'c', texto: 'Que cambiara la forma de gobernar el Perú', correcta: true },
        { id: 'e1', texto: 'Que conociera la historia de los Andes', error: 'RV3', siFuera: 'Es cierto que esa parte está en el libro, pero es el comienzo: la historia y los abusos llevan a lo que le propone al rey al final.' },
        { id: 'e2', texto: 'Que viera los dibujos del libro', error: 'RV13', siFuera: 'Es cierto que el libro tiene muchos dibujos, pero son su forma de contar: lo que busca se ve en a quién le habla y cómo cierra.' },
      ],
      porque: 'La intención sale del todo: le habla al rey, cuenta la historia y los abusos, y cierra con cómo gobernar mejor.',
    },
    fuente: 'Biblioteca Real de Dinamarca (GKS 2232 4º) y UNESCO, Memoria del Mundo: El primer nueva corónica y buen gobierno.',
  };

  const P_4 = piezas(I4, L1_4, L2_4, L3_4, ['B', 'C', 'A', 'B', 'C'], ['D', 'E', 'A', 'B', 'C'], 10, RES_4, AHORA_4);
  const intencion = {
    id: 'intencion-global',
    titulo: 'La intención sale del todo',
    pregunta: '¿Cómo se sabe qué busca un texto?',
    temas: ['Inferencia de la intención', 'Inferencia holística'],
    pieza: 'rv-soporte',
    lee: {
      tarjetas: [
        { titulo: 'El aviso de la junta', texto: 'La junta vecinal de Bellavista pegó este aviso en su mural. Lo leen los vecinos que pasan. Tiene tres partes, y cada una hace algo distinto.',
          pieza: 'rv-soporte', dibujo: JUEGO_4.dibujo({ k: 's1' }) },
        { titulo: 'Para qué se escribe', texto: 'Todo texto se escribe para algo: que vayas a una feria, que te cuides del frío, que sepas una noticia. Ese para qué es la intención, y casi nunca está escrita en una sola oración.' },
        { titulo: 'Qué mirar al jugar', texto: 'Marca cada parte del aviso con el control y lee qué aporta. Al final, marca las tres juntas y mira qué busca el aviso entero.' },
      ],
    },
    actividad: 'Marcar las partes del aviso de la junta vecinal y ver qué busca el aviso entero.',
    aprendizaje: 'La intención se infiere juntando las partes y mirando a quién habla el texto y cómo cierra; una parte sola no la da.',
    ejemplos: P_4.ejemplos,
    juega: JUEGO_4,
    predice: prediceDe(P4, 'Este texto de una vecina, en el periódico mural del barrio. Leído completo, ¿qué busca?', 'Elige antes de ver: después lo comprobamos.',
      marcar(['c1', 'c2', 'c3'], 'f'), 'Coincide: el cierre es una pregunta, pero lo que hace es pedir.'),
    mira: {
      haz: ['Lee la 2', 'Mira a quién le habla la 3', 'Junta las tres'],
      datos: figTx(CALLE),
      voz: 'Una parte a la vez; después, todas juntas.',
      pasos: [
        { estado: marcar(['s1'], 'i', { nuevo: ['s1'] }), texto: 'La 1 cuenta algo que le pasó a la vecina: se cayó de noche, al volver por la calle Arequipa.',
          ecuacion: [cubre('1'), ': un relato'] },
        { estado: marcar(['s1', 's2'], 'i', { nuevo: ['s2'] }), texto: 'La 2 da un dato del problema: en tres cuadras no hay ningún poste encendido.',
          ecuacion: [cubre('1'), ' + ', cubre('2'), ': el problema'] },
        { estado: marcar(['s1', 's2', 's3'], 'f', { nuevo: ['s3'] }), texto: 'La 3 le habla al alcalde con una pregunta. No espera un número de respuesta: le está pidiendo que haga algo antes de que alguien más se caiga.',
          ecuacion: [justo('3'), ': un pedido al alcalde'] },
        { estado: marcar(['s1', 's2', 's3'], 'f'), texto: 'Juntas, el relato y el dato sirven al cierre: el texto busca que el alcalde ponga luz en la calle.',
          ecuacion: [cubre('1 + 2'), ' → ', justo('3'), ' → ', justo('pedir luz')] },
      ],
    },
    regla: {
      texto: 'La intención de un texto es lo que busca lograr en quien lo lee: informar, pedir, convocar, advertir o convencer. Se infiere juntando todas sus partes y mirando a quién le habla, qué pide y cómo cierra. Una parte sola, el tema o una opinión que el texto solo cita no son la intención.',
      ecuacion: [cubre('partes'), ' + a quién habla + cómo cierra\u00a0→\u00a0', justo('intención')],
      voz: 'Lee hasta el final: el cierre suele decir qué busca.',
      condicion: 'se apoya en señales del texto entero (a quién le habla, qué pide, cómo cierra); sin ellas, es solo una suposición de quien lee.',
      dibujo: fig(figTx(CALLE), marcar(['s1', 's2', 's3'], 'f')),
    },
    mundo: MUNDO_4,
    resuelve: P_4.resuelve,
    ahoraTu: P_4.ahoraTu,
  };

  // ---------- Glosario: cada idea estrena sus términos, con `simple` y tres ejemplos ----------
  // «pista» va con local: true: en Sentido contextual es la parte que decide una acepción; aquí, la que sostiene una inferencia.
  // Idea 1: inferencia, pista y posible; idea 2: deductiva, inductiva y probable; idea 3: implícito y supuesto; idea 4:
  // intención y sentido global. «Compatible», «extrapolar», «tesis» y «argumento» son de otras unidades del curso. Los
  // ejemplos no traen la respuesta de ninguna predicción (ni la sala A, ni Marta, ni «también», ni la calle sin luz).
  const G_1 = [
    { termino: 'inferencia', def: 'Lo que se saca de un texto sin que esté escrito en él, porque sus oraciones lo obligan.',
      simple: 'Lo que el texto no dice, pero se deduce de él.',
      ejemplos: ['Si la tienda cierra a las 6 y llegas a las 7, la inferencia es que la encontrarás cerrada.', 'Una inferencia se apoya en oraciones que se pueden señalar.', 'Lo que solo podría pasar no es una inferencia.'],
      formas: ['inferencia', 'inferencias', 'inferir', 'infiere', 'se infiere', 'inferido', 'inferida'], ver: ['pista', 'posible'] },
    { termino: 'pista', def: 'Oración o palabra del texto que sostiene una inferencia.',
      simple: 'La parte del texto que te deja sacar algo.',
      ejemplos: ['En «la feria es de 9 a 1», la hora es una pista.', 'Sin pistas en el texto, lo que se saca es una suposición.', 'A veces la pista son dos oraciones juntas.'],
      formas: ['pista', 'pistas'], ver: ['inferencia'], local: true },
    { termino: 'posible', def: 'Dicho de una frase frente a un texto: que el texto no la dice ni la impide.',
      simple: 'Que podría ser, pero el texto no lo asegura.',
      ejemplos: ['Si un aviso no dice el precio, que la entrada sea gratis es posible.', 'Lo posible puede ser cierto o no.', 'Lo posible no se elige cuando piden qué se infiere.'],
      formas: ['posible', 'posibles'], ver: ['inferencia'] },
  ];
  const G_2 = [
    { termino: 'deductiva', def: 'Inferencia que sale de una regla y un caso: si el texto es verdad, no puede fallar.',
      simple: 'Una conclusión segura, que sale de una regla.',
      ejemplos: ['«Todos los aprobados pasan a 5.º; Luis aprobó» da una conclusión deductiva.', 'Una conclusión deductiva no agrega nada que el texto no traiga.', 'Las matemáticas usan mucho la inferencia deductiva.'],
      formas: ['deductiva', 'deductivas'], ver: ['inductiva'] },
    { termino: 'inductiva', def: 'Inferencia que sale de muchos casos iguales: puede fallar con un caso nuevo.',
      simple: 'Una conclusión probable, que sale de casos repetidos.',
      ejemplos: ['«Las últimas cinco ferias fueron en la plaza» apoya una conclusión inductiva.', 'Una conclusión inductiva se dice con «probablemente».', 'Un solo caso distinto basta para que falle.'],
      formas: ['inductiva', 'inductivas'], ver: ['deductiva', 'probable'] },
    { termino: 'probable', def: 'Dicho de una conclusión: la que tiene apoyo en el texto, pero podría fallar.',
      simple: 'Que tiene apoyo para pasar, aunque podría no pasar.',
      ejemplos: ['Si un bus llegó tarde toda la semana, es probable que mañana llegue tarde.', 'Lo probable tiene más apoyo que lo posible.', '«Probable» no es lo mismo que «seguro».'],
      formas: ['probable', 'probables', 'probablemente'], ver: ['inductiva'] },
  ];
  const G_3 = [
    { termino: 'implícito', def: 'Lo que un texto no escribe, pero da por cierto para tener sentido.',
      simple: 'Lo que el texto no dice, pero da por hecho.',
      ejemplos: ['«Ya no vendo pan» deja implícito que antes vendía pan.', 'Lo implícito lo carga una palabra del texto.', 'Lo contrario de implícito es explícito: lo que está escrito.'],
      formas: ['implícito', 'implícita', 'implícitos', 'implícitas', 'explícito', 'explícita'], ver: ['supuesto'] },
    { termino: 'supuesto', def: 'Lo que una oración da por cierto sin decirlo, para que tenga sentido.',
      simple: 'Lo que la oración da por hecho.',
      ejemplos: ['«Todavía llueve» tiene un supuesto: ya llovía antes.', '«Volvió a ganar» supone que ya había ganado.', 'Si el supuesto es falso, la oración suena rara.'],
      formas: ['supuesto', 'supuestos', 'suponer', 'supone', 'da por supuesto', 'dar por supuesto'], ver: ['implícito'] },
  ];
  const G_4 = [
    { termino: 'intención', def: 'Lo que un texto busca lograr en quien lo lee: informar, pedir, convocar, advertir o convencer.',
      simple: 'Para qué se escribió el texto.',
      ejemplos: ['La intención de una receta es que puedas cocinar el plato.', 'Un cartel de «Cuidado, piso mojado» tiene la intención de advertir.', 'La intención casi nunca está escrita en una sola oración.'],
      formas: ['intención', 'intenciones'], ver: ['sentido global'] },
    { termino: 'sentido global', def: 'Lo que comunica un texto leído entero, no una de sus oraciones sola.',
      simple: 'Lo que dice el texto completo, juntando sus partes.',
      ejemplos: ['El sentido global de una carta puede ser un agradecimiento.', 'Una oración suelta puede engañar sobre el sentido global.', 'Para ver el sentido global, se lee hasta el final.'],
      formas: ['sentido global'], ver: ['intención'] },
  ];

  // La historia: Grice dictó en Harvard, en 1967, las conferencias donde explica cómo se entiende lo que alguien
  // comunica sin decirlo (la implicatura); se publicaron en 1975 como «Logic and Conversation».
  const HISTORIA = {
    texto: 'En 1967, el filósofo inglés Paul Grice explicó en unas conferencias en Harvard por qué entendemos más de lo que se dice. Si alguien pregunta «¿Hay pan?» y le responden «La panadería cierra a las 7», entiende que en casa no hay pan y que todavía puede ir a comprarlo. A eso que se comunica sin decirlo lo llamó implicatura.',
    pregunta: '¿Se puede comunicar algo sin escribirlo con todas sus palabras?',
    fuente: { titulo: 'Stanford Encyclopedia of Philosophy, «Implicature»', url: 'https://plato.stanford.edu/entries/implicature/' },
  };

  // ---------- Laboratorio: una mesa por idea, con el juego sin la misión y sus retos ----------
  const guarda = (val, g, f) => [val, ...g].some(f);
  const mesaEstados = Object.assign({ id: 'cuatro-estados', titulo: 'El aviso del corte de agua', pieza: 'rv-soporte' }, sinMision(JUEGO_1), {
    invitaciones: [
      { texto: 'Busca la conclusión que el aviso no dice ni impide.', logrado: val => val.c === 'C', bien: 'La C: el aviso no dice de dónde sale el agua.' },
      { texto: 'Busca la conclusión que choca con el aviso.', logrado: val => val.c === 'D', bien: 'La D: el aviso dice dos baldes, no los que quieran.' },
      { texto: 'Guarda la conclusión que el aviso ya escribe y la que se infiere.', logrado: (val, g) => guarda(val, g, x => x.c === 'B') && guarda(val, g, x => x.c === 'A'),
        bien: 'La B ya está escrita; la A no, pero el aviso la obliga.' },
    ] });
  const mesaTapa = Object.assign({ id: 'tapa-premisa', titulo: 'El aviso del taller', pieza: 'rv-soporte' }, sinMision(JUEGO_2), {
    invitaciones: [
      { texto: 'Elige la conclusión del lugar y tapa la oración que la apoya.', logrado: val => val.k === 'lugar' && val.t === 's3',
        bien: 'Sin los tres años, nada dice dónde será el taller.' },
      { texto: 'Busca la conclusión que ninguna oración sostiene.', logrado: val => val.k === 'gana', bien: 'El aviso no habla de ganar: no hay nada que tapar.' },
      { texto: 'Sin tapar nada, guarda la conclusión segura y la probable.',
        logrado: (val, g) => guarda(val, g, x => x.k === 'polo' && x.t === 'no') && guarda(val, g, x => x.k === 'lugar' && x.t === 'no'),
        bien: 'La del polo no puede fallar; la del lugar podría cambiar este año.' },
    ] });
  const mesaImplicito = Object.assign({ id: 'implicito', titulo: 'El mensaje sobre Kevin', pieza: 'rv-soporte' }, sinMision(JUEGO_3), {
    invitaciones: [
      { texto: 'Elige la palabra que supone que Kevin ya llegó tarde antes.', logrado: val => val.w === 'otra', bien: '«Otra vez»: hubo al menos una vez antes.' },
      { texto: 'Elige la palabra que supone que llegar tarde es su costumbre.', logrado: val => val.w === 'siempre', bien: '«Como siempre»: suele llegar tarde.' },
      { texto: 'Guarda «otra vez» y «por primera vez».', logrado: (val, g) => guarda(val, g, x => x.w === 'otra') && guarda(val, g, x => x.w === 'primera'),
        bien: 'El mismo hecho de hoy, con dos supuestos contrarios sobre el antes.' },
    ] });
  const mesaIntencion = Object.assign({ id: 'intencion', titulo: 'El aviso del parque', pieza: 'rv-soporte' }, sinMision(JUEGO_4), {
    invitaciones: [
      { texto: 'Marca la parte que dice por qué importa limpiar.', logrado: val => val.k === 's2', bien: 'La 2: los niños se quedaron sin lugar para jugar.' },
      { texto: 'Marca el aviso entero.', logrado: val => val.k === 'todo', bien: 'Juntas, las tres partes convocan a limpiar el parque.' },
      { texto: 'Guarda la parte que presenta el problema y la que pide.', logrado: (val, g) => guarda(val, g, x => x.k === 's1') && guarda(val, g, x => x.k === 's3'),
        bien: 'La 1 sola informa; la 3 dice qué hacer con eso.' },
    ] });

  return {
    unidad: 'razonamiento-verbal.inferencias',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-soporte.js', '/app/sala/holo-nombra.js', '/app/sala/holo-lectura.js', '/contenido/escenas/razonamiento-verbal/inferencias.js'],
    // La unidad no usa letras de fórmula: las oraciones van numeradas y lo que hay que leer va en la leyenda de cada juego.
    letras: {},
    historia: HISTORIA,
    glosario: [...G_1, ...G_2, ...G_3, ...G_4],
    laboratorio: [mesaEstados, mesaTapa, mesaImplicito, mesaIntencion],
    // A qué idea pertenece cada mesa. «tapa-premisa», «implicito» e «intencion» conservan su id con el juego nuevo de su
    // idea (etapa 14); «cuatro-estados» es nueva.
    laboratorioIdeas: {
      'cuatro-estados': ['dicho-o-inferido'],
      'tapa-premisa': ['necesaria-probable'],
      implicito: ['implicito'],
      intencion: ['intencion-global'],
    },
    ideas: [dichoInferido, necesaria, implicito, intencion],
  };
});
