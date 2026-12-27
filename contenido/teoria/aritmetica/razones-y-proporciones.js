/*
 * Teoría de «Razones y proporciones» (aritmetica.razones-y-proporciones). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Etapa 12 del plan de calidad (docs/plan-calidad.md §7), primera unidad de la rama de proporcionalidad de aritmética.
 * Propuesta: docs/etapa12/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: una razón compara; lo que importa es qué se conserva.
 *   1. restar-dividir «Comparar restando o dividiendo» (dos jarras de refresco) · 2. proporcion «Proporción: dos razones
 *   iguales» (la receta de la jarra) · 3. partes «La razón en partes iguales» (la caja de lápices y lapiceros) · 4. serie
 *   «Serie de razones iguales» (los ramos de la florería) · 5. medias «Proporción continua y medias» (dos cintas de tela y
 *   la combi de ida y vuelta) · 6. cambios «Cuando las cantidades cambian» (el ensayo de marinera y las parejas de baile que llegan).
 * restar-dividir, proporcion, medias y serie conservan su id con otra Predice; partes y cambios son nuevas. Avance:
 * REHECHAS_E6 en nucleo/avance.js (prediccionRZ, estudiadaRZ).
 * No repite Magnitudes proporcionales (directa e inversa, regla de tres, reparto por pesos, compañía) ni Estadística
 * (media ponderada).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-proporcion fija sus papeles y razones-y-proporciones.test.js
 * lo comprueba):
 *   o naranja ... a, c, e (los antecedentes) y su clase en el dibujo: la jarra 1, el jugo, los lápices, las rosas, la cinta
 *                 corta, los varones
 *   i turquesa .. b, d, f (los consecuentes) y su clase: la jarra 2, el agua, los lapiceros, los claveles, la cinta larga,
 *                 las mujeres
 *   f violeta ... x, lo que se pide y su resultado, y las medias MA, MG, MH (en las figuras, solo al resolver)
 *   tinta ....... k, r, h, p, q, los totales y la tercera clase (los lirios). Sin verde ni carmín.
 * Letras (letras): a, b, c, d, e, f, r, k, p, q, h, x, MA, MG, MH. «×» y «÷», nunca «·».
 * Errores: AR6 (documentado: CSMS; Van Dooren, De Bock y Verschaffel 2010) y AR14 (parcial); RP-TOT (I, Martinez y
 * Dougherty 2018) y RP-ENTER (Fernández y Llinares 2012), parciales por transferencia; los demás RP-* y AT-*, hipótesis
 * (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Razones y proporciones (3 dic)»).
 * Laboratorio (Mesa 8, 22 dic 2026): una mesa 3D, «Copias en otro tamaño» (nucleo/escalas3d.js, pieza ari-escala-3d).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: distinguir «cuánto le lleva» de «cuántas veces», en la misma unidad y en el orden del enunciado.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla las dos razones de dos cantidades, aunque vengan en unidades distintas.
 *   Orden de atención: 1.º las dos jarras · 2.º la lectura (resta y división) · acción: cambiar los vasos de cada jarra.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿la razón es la resta o la división?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-proporcion';
  // Números con coma decimal; los de cuatro cifras sin espacio (1000, no «1 000»), como escribe la RAE.
  const sinEsp = (v, t) => (Math.abs(v) < 10000 ? t.replace(/\s/g, '') : t);
  const f0 = v => sinEsp(v, Kit.formatear(v, 0));
  const f2 = v => sinEsp(v, Kit.formatear(v, 2));
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // antecedentes y la primera clase: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // consecuentes y la segunda clase: turquesa
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const K = t => ({ v: 'c-h', t: String(t) });   // k, el valor de una razón geométrica: carmín (no hay ángulos en la unidad)
  const a = O('a'), b = I('b'), c = O('c'), d = I('d'), e = O('e'), f = I('f'), X = F('x'), Kk = K('k');
  const MA = { sub: [F('M'), 'A'] }, MG = { sub: [F('M'), 'G'] }, MH = { sub: [F('M'), 'H'] };
  const fr = (p, q) => ({ frac: [p, q] });
  const mcd = (x, y) => (y ? mcd(y, x % y) : Math.abs(x));
  // Una fracción simplificada como texto: «3/4», o el entero si cabe exacto.
  const frT = (p, q) => { const g = mcd(p, q) || 1, s = q / g < 0 ? -1 : 1; return q / g * s === 1 ? f0(p / g * s) : `${f0(p / g * s)}/${f0(q / g * s)}`; };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(x => x._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su letra.
  function ejemplo(o) {
    const x = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) x.figura = o.figura;
    if (o.fuente) x.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(y => y === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      x.alternativas = o.alternativas;
      // «**A** …»: la letra de cada alternativa va en negrita (molde §3).
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((y, i) => (i % 2 ? { negrita: y } : y)).filter(y => y !== '');
      x.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto: negritas(texto) })));
      const letra = 'ABCDE'[o.alternativas.indexOf(o.correcta)];
      if (o.respuesta[0] && o.respuesta[0].negrita !== letra) throw new Error(`ejemplo «${o.titulo}»: la respuesta no dice la letra ${letra}`);
    }
    return x;
  }
  // Opciones: la correcta y los errores que dan un valor distinto y posible.
  function opciones(correcta, distractores, fmt, max = 4, o = {}) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const x of distractores) {
      if (!x || !Number.isFinite(x.valor) || x.valor <= 0 || (o.enteros && !entero(x.valor)) || vistos.has(fmt(x.valor)) || ops.length >= max) continue;
      if (Math.abs(x.valor - correcta) < 0.02 * Math.abs(correcta)) continue;   // ningún distractor a menos del 2 % (lección 15)
      vistos.add(fmt(x.valor)); ops.push({ id: x.id, texto: fmt(x.valor), error: x.error, siFuera: x.siFuera });
    }
    return ops;
  }
  function conOpciones(caso, ops, min = 4) {
    let k, o;
    for (let i = 0; i < 200; i++) { k = caso(); o = ops(k); if (o.length >= min) return { c: k, ops: o }; }
    return { c: k, ops: o };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const plural = (n, uno, varios) => (n === 1 ? uno : varios);

  // ====================================================================================================================
  // ---------- Idea 1: comparar restando o dividiendo ----------
  // Objeto de la primera pantalla: dos jarras de refresco de la kermés (arit-proporcion, escena «jarras»). Cambia: los
  // vasos de cada jarra. · Permanece: la escala de 12 vasos. · Progresa: la resta y la división de los dos. · Se reserva:
  // comparar en unidades distintas (Predice). · Debe verse: «le lleva» y «cuántas veces» son números distintos del mismo par.
  const jarras2 = (x, y, o = {}) => fig({ escena: 'jarras', max: 12, jarras: [
    { alto: 12, lleno: x, marcas: 1, papel: 'dato', rotulo: o.r1 || `Jarra 1: ${x} ${plural(x, 'vaso', 'vasos')}` },
    { alto: 12, lleno: y, marcas: 1, papel: 'factor', rotulo: o.r2 || `Jarra 2: ${y} ${plural(y, 'vaso', 'vasos')}` }], nota: o.nota });
  // Dos cantidades de unidades distintas, sin escala (la Predice y los ejemplos con unidades mezcladas). Un líquido va en
  // jarra y vaso; un tiempo, un peso o un largo, como barra con su reloj, su pesa o su regla (auditoría y lector en frío,
  // 3 dic: «un tiempo dentro de una jarra»). La primera que se nombra es la naranja; si es la chica, su barra es la corta.
  const dosCosas = (r1, r2, tipo, o = {}) => (tipo
    ? fig({ escena: 'medidas', tipo, barras: [{ largo: o.chicoPrimero ? 1.6 : 4, papel: 'dato', rotulo: r1 }, { largo: o.chicoPrimero ? 4 : 1.6, papel: 'factor', rotulo: r2 }], nota: o.nota || 'El dibujo no está a escala.' })
    : fig({ escena: 'jarras', max: 4, jarras: [{ alto: 4, lleno: 3.4, papel: 'dato', rotulo: r1 }, { alto: 1.6, lleno: 1.2, forma: 'vaso', papel: 'factor', rotulo: r2 }], nota: o.nota || 'El dibujo no está a escala.' }));
  const D_RA = 'Razón aritmética de a a b: a − b.', D_RG = 'Razón geométrica de a a b: a ÷ b.';
  // Contextos con dos unidades: lo grande en la unidad mayor y lo chico en la menor; fct = cuántas menores tiene una mayor.
  const CTX1 = {
    arroz: { tipo: 'peso', g: 'un saco de arroz', c: 'una bolsa de arroz', ug: 'kg', uc: 'g', fct: 1000, eq: '1 kg = 1000 g', G: [2, 3, 5, 10], C: [100, 200, 250, 500] },
    soga: { tipo: 'largo', g: 'una soga', c: 'un trozo de soga', ug: 'm', uc: 'cm', fct: 100, eq: '1 m = 100 cm', G: [2, 3, 4, 6], C: [20, 25, 40, 50, 75] },
    bidon: { g: 'un bidón de agua', c: 'una botella', ug: 'L', uc: 'mL', fct: 1000, eq: '1 L = 1000 mL', G: [2, 3, 5, 20], C: [200, 250, 500, 400] },
    viaje: { tipo: 'tiempo', g: 'un viaje en bus', c: 'una parada', ug: 'h', uc: 'min', fct: 60, eq: '1 h = 60 min', G: [2, 3, 4, 5], C: [10, 12, 15, 20, 30] },
    camino: { tipo: 'largo', g: 'un camino', c: 'una cuadra', ug: 'km', uc: 'm', fct: 1000, eq: '1 km = 1000 m', G: [2, 3, 4, 5], C: [100, 125, 200, 250] },
  };
  const ENUN1 = {
    arroz: (G, C) => `Un saco de arroz pesa ${G} kg y una bolsa, ${C} g.`,
    soga: (G, C) => `Una soga mide ${G} m y un trozo, ${C} cm.`,
    bidon: (G, C) => `Un bidón tiene ${G} L de agua y una botella, ${C} mL.`,
    viaje: (G, C) => `Un viaje en bus dura ${G} h y una parada, ${C} min.`,
    camino: (G, C) => `Un camino mide ${G} km y una cuadra, ${C} m.`,
  };
  const NOMB1 = { arroz: ['del saco', 'a la bolsa'], soga: ['de la soga', 'al trozo'], bidon: ['del bidón', 'a la botella'], viaje: ['del viaje', 'a la parada'], camino: ['del camino', 'a la cuadra'] };
  function caso1(r, ids, idea = 'restar-dividir') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX1[id], G = r.elegir(cx.G), C = r.elegir(cx.C), k = G * cx.fct / C;
      if (!entero(k) || k < 2 || usado(idea, `${id}|${G}|${C}`)) continue;
      return { id, cx, G, C, k, gm: G * cx.fct };
    }
    throw new Error('caso1');
  }
  function opcionesUni(q) {
    return opciones(q.k, [
      { id: 'uni', valor: q.G / q.C, error: 'RP-UNI', siFuera: `Dividir lo grande entre lo chico está bien, pero ${q.G} está en ${q.cx.ug} y ${q.C} en ${q.cx.uc}: primero los dos en ${q.cx.uc} (${q.cx.eq}).` },
      { id: 'ord', valor: q.C / q.gm, error: 'RP-ORD', siFuera: `Pasar a ${q.cx.uc} está bien, pero la división quedó al revés: «${NOMB1[q.id][0]} ${NOMB1[q.id][1]}» pone primero, arriba, lo grande.` },
      { id: 'adi', valor: q.gm - q.C, error: 'AR6', siFuera: `Pasar a ${q.cx.uc} está bien, pero ${f0(q.gm)} − ${q.C} es la razón aritmética: cuánto le lleva. La geométrica divide.` },
    ], v => (entero(v) ? f0(v) : v < 1 ? frT(Math.round(v * q.gm), q.gm) : f2(v)));
  }
  const enun1 = q => `${ENUN1[q.id](q.G, q.C)} ¿Cuál es la razón geométrica ${NOMB1[q.id][0]} ${NOMB1[q.id][1]}?`;
  // r y k: a le lleva r a b y a es k veces b.
  function casoRK(r, rangoB, idea = 'restar-dividir') {
    for (let i = 0; i < 400; i++) {
      const kk = r.ent(2, 7), bb = r.ent(rangoB[0], rangoB[1]), rr = (kk - 1) * bb;
      if (usado(idea, `rk|${rr}|${kk}`)) continue;
      return { k: kk, b: bb, a: kk * bb, r: rr };
    }
    throw new Error('casoRK');
  }
  const enunRK = q => ['Dos números ', a, ' y ', b, ` cumplen: la razón aritmética de a a b es ${q.r} y la geométrica es ${q.k}. ¿Cuánto vale `, a, '?'];
  // La razón de a a b es p/q y se conoce a: se pide b.
  function casoPQ(r, rangoM, idea = 'restar-dividir') {
    for (let i = 0; i < 400; i++) {
      const p = r.ent(2, 7), q = r.ent(2, 9), m = r.ent(rangoM[0], rangoM[1]);
      if (p === q || mcd(p, q) !== 1 || usado(idea, `pq|${p}|${q}|${p * m}`)) continue;
      return { p, q, m, a: p * m, b: q * m };
    }
    throw new Error('casoPQ');
  }
  const comparar = {
    id: 'restar-dividir',
    titulo: 'Comparar restando o dividiendo',
    pregunta: '¿Qué cambia entre decir «le lleva» y decir «cuántas veces»?',
    temas: ['Razón aritmética y geométrica'],
    pieza: PZ,
    aprendizaje: 'La razón aritmética resta: cuánto le lleva a a b. La geométrica divide: cuántas veces cabe b en a. Misma unidad y el orden dado.',
    actividad: 'Llenar dos jarras de refresco y comparar cuánto le lleva una a la otra.',
    // Lee: las jarras, las dos maneras de comparar y el orden. No dice nada de unidades distintas (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dos jarras de la kermés', texto: 'En la kermés del colegio, una jarra de refresco tiene 6 vasos y otra, 2. Se pueden comparar de dos maneras: «la primera tiene 4 vasos más» o «la primera tiene el triple».',
          pieza: PZ, dibujo: jarras2(6, 2) },
        { titulo: 'Restar o dividir', texto: 'Comparar restando da la razón aritmética: cuánto le lleva una cantidad a la otra. Comparar dividiendo da la razón geométrica: cuántas veces cabe la segunda en la primera. Si solo se dice «razón», es la geométrica.' },
        { titulo: 'El orden importa', texto: 'En «la razón de 6 a 2», el 6 se nombra primero: es el antecedente. El 2 es el consecuente. La razón de 2 a 6 es otra comparación, con otro número.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los vasos de cada jarra. Mira cuánto le lleva la jarra 1 a la jarra 2 y cuántas veces la contiene.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Dos jarras de refresco de la kermés: la jarra 1 tiene a vasos y la jarra 2, b vasos. Compáralas restando y dividiendo.',
      mision: {
        texto: 'Haz que la jarra 1 sea el triple de la 2 y le lleve 8 vasos.',
        logrado: v => v.a === 12 && v.b === 4,
        bien: ['Listo: le lleva 8 vasos y la contiene 3 veces. Dos comparaciones del mismo par.'],
        pista: 'Primero haz que la jarra 1 sea el triple; luego mira cuánto le lleva.',
      },
      voz: 'Restar dice cuánto le lleva; dividir, cuántas veces.',
      leyenda: [
        { s: a, t: 'los vasos de la jarra 1' },
        { s: b, t: 'los vasos de la jarra 2' },
      ],
      controles: [
        { id: 'a', etiqueta: 'a: jarra 1', color: 'c-o', min: 1, max: 12, paso: 1, inicio: 5, unidad: '', decimales: 0 },
        { id: 'b', etiqueta: 'b: jarra 2', color: 'c-i', min: 1, max: 12, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      ],
      dibujo: v => jarras2(v.a, v.b),
      lectura: v => [O(v.a), ' − ', I(v.b), ` = ${f0(v.a - v.b)} ${plural(Math.abs(v.a - v.b), 'vaso', 'vasos')}; `, O(v.a), ' ÷ ', I(v.b), ' = ', K(frT(v.a, v.b))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una jarra tiene 1 L de refresco y un vaso tiene 250 mL. ¿Cuál es la razón geométrica de la jarra al vaso?',
      datos: ['1 L = 1000 mL'],
      voz: 'Antes de comparar, mira en qué unidad está cada uno.',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'uni', texto: '1/250', error: 'RP-UNI', siFuera: 'Dividir la jarra entre el vaso está bien, pero 1 está en litros y 250 en mililitros. Antes hay que pasar los dos a la misma unidad.' },
        { id: 'ord', texto: '1/4', error: 'RP-ORD', siFuera: 'Pasar a mililitros está bien, pero la división quedó al revés: «de la jarra al vaso» pone la jarra primero, arriba.' },
        { id: 'adi', texto: '750', error: 'AR6', siFuera: 'Pasar a mililitros está bien, pero 1000 − 250 = 750 mL es la razón aritmética: cuánto trae de más la jarra. La geométrica divide.' },
      ],
      dibujo: dosCosas('Jarra: 1 L', 'Vaso: 250 mL'),
      revelar: fig({ escena: 'jarras', max: 4, jarras: [{ alto: 4, lleno: 4, marcas: 1, papel: 'dato', rotulo: 'Jarra: 1000 mL', pie: '4 vasos llenos' }, { alto: 1, lleno: 1, forma: 'vaso', papel: 'factor', rotulo: 'Vaso: 250 mL' }], nota: [{ t: '1000 ÷ 250 = 4', papel: 'seguro' }] }),
      coincide: 'Coincide: 1000 mL ÷ 250 mL = 4. El vaso cabe 4 veces en la jarra.',
      noCoincide: 'Revisemos: antes de dividir, la jarra y el vaso tienen que estar en mililitros.',
    },
    mira: {
      haz: ['Pon la jarra arriba', 'Voltea la razón', 'Resta en vez de dividir'],
      pieza: PZ,
      datos: { escena: 'jarras', max: 4, jarras: [{ alto: 4, lleno: 4, marcas: 1, papel: 'dato', rotulo: 'Jarra: 1000 mL' }, { alto: 1, lleno: 1, forma: 'vaso', papel: 'factor', rotulo: 'Vaso: 250 mL' }] },
      voz: 'Primero la misma unidad; después, el orden.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Primero, las dos cantidades en la misma unidad: un litro tiene 1000 mililitros.', ecuacion: ['1 L = 1000 mL'] },
        { estado: { corte: 1 }, texto: 'De la jarra al vaso: la jarra va primero, arriba, y el vaso abajo. El vaso cabe 4 veces en la jarra.', ecuacion: [fr(O('1000'), I('250')), ' = ', K('4')] },
        { estado: { corte: 2 }, texto: 'Al revés, del vaso a la jarra, la razón es otra: el vaso es la cuarta parte de la jarra.', ecuacion: [fr(I('250'), O('1000')), ' = ', K('1/4')] },
        { estado: { corte: 3 }, texto: 'Restar da otra comparación, con unidad: la jarra trae 750 mL más que el vaso.', ecuacion: [O('1000'), ' − ', I('250'), ' = 750 mL'] },
      ],
    },
    regla: {
      texto: 'Para comparar a con b, en la misma unidad y en ese orden, hay dos razones. La aritmética, r, resta a menos b: dice cuánto le lleva a a b, con su unidad. La geométrica, k, divide a entre b: dice cuántas veces cabe b en a. a es el antecedente; b, el consecuente.',
      ecuacion: [{ llave: [a, ' − ', b], nota: 'aritmética' }, ' = r', SEP, { llave: [fr(a, b)], nota: 'geométrica' }, ' = ', Kk, SEP,
        O('12'), ' − ', I('4'), ' = 8', SEP, fr(O('12'), I('4')), ' = ', K('3')],
      condicion: 'a y b están en la misma unidad y b no es cero. El orden lo da el enunciado: «de a a b» pone a primero; «de b a a» da otra razón.',
      voz: 'El mismo par da dos números: uno resta y otro divide.',
      dibujo: jarras2(12, 4),
    },
    // En el mundo (docs/teoria.md, 4k): la ley de Weber (1834). El cambio de peso que apenas se nota es una fracción fija
    // del peso: se percibe la razón geométrica, no la resta. Sin los números de la Predice (1 L, 250 mL, 4).
    mundo: {
      hecho: 'Un cambio de peso se nota por su razón',
      parrafos: [
        'En 1834, el fisiólogo alemán Ernst Weber pidió a varias personas que levantaran pesas y dijeran cuál pesaba más. Encontró que la diferencia que apenas se nota no es una cantidad fija de gramos: es siempre la misma fracción del peso que se carga.',
        ['En sus pruebas levantando pesas con la mano, Weber escribió que esa fracción era más o menos 1/40 del peso cargado. Quien apenas distingue 41 g de 40 g necesita unos 410 g para distinguirlos de 400 g:',
          { linea: ['41/40 = 410/400'] },
          'Los dos pares tienen la misma razón geométrica, aunque sus diferencias sean 1 g y 10 g.'],
      ],
      pregunta: {
        texto: 'Una persona apenas nota que una bolsa de 205 g pesa más que una de 200 g. Con la misma razón, ¿qué bolsa notará apenas más pesada que una de 2 kg?',
        opciones: [
          { id: 'c', texto: 'Una de unos 2050 g', correcta: true },
          { id: 'adi', texto: 'Una de unos 2005 g', error: 'AR6', siFuera: 'Ver que la diferencia era de 5 g está bien, pero lo que se nota no es una resta fija: es una razón. Junto a 2000 g, 5 g casi no pesan.' },
          { id: 'uni', texto: 'Una de unos 2010 g', error: 'RP-UNI', siFuera: 'Hacer crecer la diferencia está bien pensado, pero 2 kg no es el doble de 200 g: son 2000 g, diez veces más. La diferencia crece diez veces.' },
        ],
        porque: '205/200 = 2050/2000: la misma razón. Junto a 2000 g, la diferencia que apenas se nota es de unos 50 g, diez veces la de 200 g.',
      },
      // Auditoría (3 dic): en la traducción de Ross y Murray, Weber dice que la menor diferencia que se distingue al
      // levantar dos pesas es la de dos pesas «más o menos como 39 a 40», una 1/40 más pesada. Brodie y Ross (Perception &
      // Psychophysics 36, 1984, 477–481) explican por qué los libros de texto citan otras fracciones (0,02).
      fuente: 'E. H. Weber, De tactu (1834), trad. Ross y Murray, E. H. Weber on the Tactile Senses (1978): pesas «como 39 a 40».',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoRK(r, [3, 9]);
          return {
            enunciado: enunRK(q),
            datos: [D_RA, D_RG],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', a, ', el número que se nombra primero.'] },
              { tipo: 'datos', texto: [a, ` le lleva ${q.r} a `, b, ` y lo contiene ${q.k} ${(q.k) === 1 ? 'vez' : 'veces'}.`], ecuacion: [a, ' − ', b, ` = ${q.r}`, SEP, fr(a, b), ` = ${q.k}`] },
              { tipo: 'regla', texto: ['Si ', a, ` es ${q.k} ${(q.k) === 1 ? 'vez' : 'veces'} `, b, `, le lleva ${q.k - 1} ${(q.k - 1) === 1 ? 'vez' : 'veces'} `, b, ', porque a tiene a b dentro una vez. Esa resta es la razón aritmética.'] },
              { tipo: 'cuentas', texto: ['Primero ', b, ' y después ', a, '.'], ecuacion: [b, ` = ${q.r} ÷ ${q.k - 1} = ${q.b}`, SEP, a, ` = ${q.k} × ${q.b} = `, F(q.a)] },
              { tipo: 'sentido', texto: `Comprueba: ${q.a} − ${q.b} = ${q.r} y ${q.a} ÷ ${q.b} = ${q.k}. Cuadra.` },
            ],
            respuesta: [a, ' = ', F(q.a)],
          };
        }
        if (tipo === 2) {
          const q = casoPQ(r, [13, 20]);
          return {
            enunciado: ['La razón geométrica de ', a, ' a ', b, ` es ${q.p}/${q.q} y `, a, ` = ${q.a}. ¿Cuánto vale `, b, '?'],
            datos: [D_RG],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', b, ', el consecuente: el que va abajo.'] },
              { tipo: 'datos', texto: ['La razón de ', a, ' a ', b, ` es ${q.p}/${q.q}, y `, a, ` = ${q.a}.`], ecuacion: [fr(O(q.a), b), ' = ', fr(String(q.p), String(q.q))] },
              { tipo: 'regla', texto: [`${q.p}/${q.q} quiere decir que `, a, ` es ${q.p} ${(q.p) === 1 ? 'vez' : 'veces'} un mismo número y `, b, `, ${q.q} ${(q.q) === 1 ? 'vez' : 'veces'} ese número.`] },
              { tipo: 'cuentas', texto: [`${q.a} ÷ ${q.p} = ${q.m} es ese número; `, b, ` lo tiene ${q.q} ${(q.q) === 1 ? 'vez' : 'veces'}.`], ecuacion: [b, ` = ${q.q} × ${q.m} = `, F(q.b)] },
              { tipo: 'sentido', texto: `Comprueba: ${q.a}/${q.b} se simplifica a ${frT(q.a, q.b)}. Cuadra.` },
            ],
            respuesta: [b, ' = ', F(q.b)],
          };
        }
        const q = caso1(r, ['viaje', 'soga']);
        return {
          enunciado: enun1(q),
          datos: [q.cx.eq, D_RG],
          dibujo: dosCosas(`${q.G} ${q.cx.ug}`, `${q.C} ${q.cx.uc}`, q.cx.tipo),
          pasos: [
            { tipo: 'pide', texto: `Piden cuántas veces cabe lo chico en lo grande: la razón geométrica ${NOMB1[q.id][0]} ${NOMB1[q.id][1]}.` },
            { tipo: 'datos', texto: `Las cantidades están en ${q.cx.ug} y en ${q.cx.uc}, y ${q.cx.eq}.` },
            { tipo: 'regla', texto: `Primero las dos en ${q.cx.uc}; después se divide, con lo grande arriba porque se nombra primero.`, ecuacion: [`${q.G} ${q.cx.ug} = ${f0(q.gm)} ${q.cx.uc}`] },
            { tipo: 'cuentas', texto: 'Divido las dos cantidades, ya en la misma unidad.', ecuacion: [fr(O(f0(q.gm)), I(q.C)), ' = ', K(f0(q.k))] },
            { tipo: 'sentido', texto: `Comprueba: ${f0(q.k)} × ${q.C} = ${f0(q.gm)}. La razón no lleva unidad.` },
          ],
          respuesta: [K(f0(q.k))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 razón geométrica con unidades distintas · 1 dadas las dos razones, hallar a
    // (nivel examen) · 2 dada la razón p/q y a, hallar b. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Misma unidad, el orden del enunciado, y ¿resta o división?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoRK(r, [10, 20]), q => opciones(q.a, [
            { id: 'cual', valor: q.b, error: 'AT-CUAL', siFuera: `${q.b} cumple las dos razones, pero es b, el que se nombra segundo. Piden a, que es ${q.k} ${(q.k) === 1 ? 'vez' : 'veces'} b.` },
            { id: 'prod', valor: q.r * q.k, error: 'AT-JUNTA', siFuera: `Usar los dos datos está bien, pero multiplicarlos no tiene sentido: a le lleva ${q.r} a b porque le lleva ${q.k} − 1 veces b.` },
            { id: 'div', valor: q.r / q.k, error: 'AT-JUNTA', siFuera: `a le lleva ${q.r} a b, pero eso no son ${q.k} partes: son ${q.k} − 1 veces b, porque a tiene a b dentro una vez.` },
            { id: 'suma', valor: q.r + q.k, error: 'AT-JUNTA', siFuera: `Sumar ${q.r} y ${q.k} junta una resta con una división. Halla b primero: ${q.r} ÷ ${q.k - 1}.` },
          ], f0, 4, { enteros: true }));
          return { pregunta: enunRK(q), datos: [D_RA, D_RG], opciones: ops,
            solucion: { texto: [a, ` es ${q.k} ${(q.k) === 1 ? 'vez' : 'veces'} `, b, `, así que le lleva ${q.k - 1} ${(q.k - 1) === 1 ? 'vez' : 'veces'} `, b, '.'], ecuacion: [b, ` = ${q.r} ÷ ${q.k - 1} = ${q.b}`, SEP, a, ` = ${q.k} × ${q.b} = `, F(q.a)] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoPQ(r, [2, 12]), q => opciones(q.b, [
            { id: 'ord', valor: q.a * q.p / q.q, error: 'RP-ORD', siFuera: `Usar ${q.p}/${q.q} está bien, pero al revés: b es el consecuente, el de abajo, y le tocan ${q.q} ${(q.q) === 1 ? 'vez' : 'veces'} ${q.m}.` },
            { id: 'adi', valor: q.a + (q.q - q.p), error: 'AR6', siFuera: `Ver que en la razón ${q.q > q.p ? 'b tiene' : 'a tiene'} ${Math.abs(q.q - q.p)} ${plural(Math.abs(q.q - q.p), 'parte', 'partes')} más está bien, pero cada parte vale ${q.m}, no 1: sumar o restar ${Math.abs(q.q - q.p)} conserva la resta, no la razón.` },
            { id: 'k', valor: q.m, error: 'AT-CONSTANTE', siFuera: `${q.m} = ${q.a} ÷ ${q.p} es el número que se repite, pero b lo tiene ${q.q} ${(q.q) === 1 ? 'vez' : 'veces'}.` },
          ], f0, 4, { enteros: true }));
          return { pregunta: ['La razón geométrica de ', a, ' a ', b, ` es ${q.p}/${q.q} y `, a, ` = ${q.a}. ¿Cuánto vale `, b, '?'], datos: [D_RG], opciones: ops,
            solucion: { texto: [a, ` es ${q.p} ${(q.p) === 1 ? 'vez' : 'veces'} ${q.m} y `, b, `, ${q.q} ${(q.q) === 1 ? 'vez' : 'veces'} ${q.m}.`], ecuacion: [`${q.a} ÷ ${q.p} = ${q.m}`, SEP, b, ` = ${q.q} × ${q.m} = `, F(q.b)] } };
        }
        const { c: q, ops } = conOpciones(() => caso1(r, ['bidon', 'camino', 'arroz']), opcionesUni);
        return {
          pregunta: enun1(q), datos: [q.cx.eq, D_RG], dibujo: dosCosas(`${q.G} ${q.cx.ug}`, `${q.C} ${q.cx.uc}`, q.cx.tipo), opciones: ops,
          solucion: { texto: `Primero las dos en ${q.cx.uc}; después se divide, lo grande arriba.`, ecuacion: [`${q.G} ${q.cx.ug} = ${f0(q.gm)} ${q.cx.uc}`, SEP, fr(O(f0(q.gm)), I(q.C)), ' = ', K(f0(q.k))] },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Comparar restando o dividiendo» ----------
  // Comprobados al cargar y aparte en scratchpad e12/aritmetica/cuentas.py:
  // 1 → 6 años · 2 → 4 · 3 → 3/4 · 4 → 3 · 5 → 5 · 6 → 5 · 7 → 80 min · 8 → 1/4 · 9 → 9 · 10 → 25 ·
  // 11 → 32 (C) · 12 → 4 (A) · 13 → a − b = 2b (E) · 14 → 63 (B) · 15 → 1/4 (D).
  if (15 - 9 !== 6 || 48 / 12 !== 4 || 300 / 60 !== 5 || 120 - 40 !== 80 || 500 / 2000 !== 0.25 || 12 * 3 / 4 !== 9 || 40 - 15 !== 25
    || 24 / (4 - 1) * 4 !== 32 || 200 / 50 !== 4 || 45 / (6 - 1) * 6 + 45 / (6 - 1) !== 63 || 300 / 1200 !== 0.25) throw new Error('ejemplos de la idea 1');
  const EJEMPLOS_RD = [
    ejemplo({ nivel: 1, titulo: 'Cuánto le lleva', caso: 'edad|15|9',
      enunciado: 'Ana tiene 15 años y su hermano, 9. ¿Cuál es la razón aritmética de la edad de Ana a la de su hermano?',
      datos: [D_RA],
      solucion: [{ texto: 'La razón aritmética resta, en el orden del enunciado: primero Ana.', ecuacion: [O('15'), ' − ', I('9'), ' = ', F('6')] }],
      respuesta: [F('6 años')] }),
    ejemplo({ nivel: 1, titulo: 'Cuántas veces', caso: 'sacos|48|12',
      enunciado: 'Un costal de papa pesa 48 kg y un saquito, 12 kg. ¿Cuál es la razón geométrica del costal al saquito?',
      datos: [D_RG], figura: fig({ escena: 'medidas', tipo: 'peso', max: 48, barras: [{ largo: 48, papel: 'dato', rotulo: 'Costal: 48 kg' }, { largo: 12, papel: 'factor', rotulo: 'Saquito: 12 kg' }], nota: 'Las dos barras están a la misma escala.' }),
      solucion: [{ texto: 'La geométrica divide: el saquito cabe 4 veces en el costal.', ecuacion: [fr(O('48'), I('12')), ' = ', K('4')] }],
      respuesta: [K('4')] }),
    ejemplo({ nivel: 1, titulo: 'Una razón menor que 1', caso: 'r|9|12',
      enunciado: '¿Cuál es la razón geométrica de 9 a 12?',
      datos: [D_RG],
      solucion: [{ texto: 'El 9 va arriba porque se nombra primero. Se simplifica entre 3.', ecuacion: [fr(O('9'), I('12')), ' = ', K('3/4')] }],
      respuesta: [K('3/4')] }),
    ejemplo({ nivel: 1, titulo: 'El consecuente', caso: 'cons|7|3',
      enunciado: 'En la razón de 7 a 3, ¿cuál es el consecuente?',
      datos: ['Antecedente: el término que se nombra primero. Consecuente: el segundo.'],
      solucion: [{ texto: 'El 7 se nombra primero: es el antecedente. El 3 viene después.', ecuacion: [fr(O('7'), F('3'))] }],
      respuesta: [F('3')] }),
    ejemplo({ nivel: 1, titulo: 'Si solo dice razón', caso: 'r|35|7',
      enunciado: 'Un salón tiene 35 carpetas y 7 mesas. ¿Cuál es la razón de las carpetas a las mesas?',
      datos: ['Si solo se dice «razón», es la geométrica.', D_RG],
      solucion: [{ texto: '«Razón» sola es la geométrica: se divide, carpetas arriba.', ecuacion: [fr(O('35'), I('7')), ' = ', K('5')] }],
      respuesta: [K('5')] }),
    ejemplo({ nivel: 2, titulo: 'Metros y centímetros', caso: 'soga|3|60',
      enunciado: 'Una soga mide 3 m y un trozo, 60 cm. ¿Cuál es la razón geométrica de la soga al trozo?',
      datos: ['1 m = 100 cm', D_RG], figura: dosCosas('Soga: 3 m', 'Trozo: 60 cm', 'largo'),
      solucion: [{ texto: 'Primero los dos en centímetros.', ecuacion: ['3 m = 300 cm'] },
        { texto: 'Ahora se divide, la soga arriba.', ecuacion: [fr(O('300'), I('60')), ' = ', K('5')] }],
      respuesta: [K('5')] }),
    ejemplo({ nivel: 2, titulo: 'Horas y minutos', caso: 'viaje|2|40',
      enunciado: 'Un viaje en bus dura 2 h y otro, 40 min. ¿Cuál es la razón aritmética del primero al segundo?',
      datos: ['1 h = 60 min', D_RA], figura: dosCosas('Viaje 1: 2 h', 'Viaje 2: 40 min', 'tiempo'),
      solucion: [{ texto: 'Primero los dos en minutos.', ecuacion: ['2 h = 120 min'] },
        { texto: 'La aritmética resta y conserva la unidad.', ecuacion: [O('120'), ' − ', I('40'), ' = ', F('80 min')] }],
      respuesta: [F('80 min')] }),
    ejemplo({ nivel: 2, titulo: 'Lo chico primero', caso: 'arroz|2|500',
      enunciado: 'Una bolsa de azúcar pesa 500 g y un saco, 2 kg. ¿Cuál es la razón geométrica de la bolsa al saco?',
      datos: ['1 kg = 1000 g', D_RG], figura: dosCosas('Bolsa: 500 g', 'Saco: 2 kg', 'peso', { chicoPrimero: true }),
      solucion: [{ texto: 'En gramos, el saco pesa 2000 g. La bolsa se nombra primero: va arriba.', ecuacion: [fr(O('500'), I('2000')), ' = ', K('1/4')] }],
      respuesta: [K('1/4')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar el antecedente', caso: 'ant|12|3|4',
      enunciado: 'La razón geométrica de un número a 12 es 3/4. ¿Cuál es el número?',
      datos: [D_RG],
      solucion: [{ texto: '3/4 quiere decir 3 veces un número entre 4 veces ese número. Como 12 = 4 × 3, el número que se repite es 3.', ecuacion: ['12 ÷ 4 = 3'] },
        { texto: 'El antecedente lo tiene 3 veces.', ecuacion: ['3 × 3 = ', F('9')] }],
      respuesta: [F('9')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar el consecuente', caso: 'cons|40|15',
      enunciado: 'La razón aritmética de 40 a un número es 15. ¿Cuál es el número?',
      datos: [D_RA],
      solucion: [{ texto: '40 le lleva 15 al número: el número es 15 menos que 40.', ecuacion: ['40 − ', X, ' = 15'] },
        { texto: 'Se deshace la resta.', ecuacion: [X, ' = 40 − 15 = ', F('25')] }],
      respuesta: [F('25')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Le lleva y lo contiene', caso: 'rk|24|4',
      enunciado: 'Dos números a y b cumplen: la razón aritmética de a a b es 24 y la geométrica es 4. ¿Cuánto vale a?',
      datos: [D_RA, D_RG],
      alternativas: ['8', '96', '32', '6', '28'], correcta: '32',
      solucion: [{ texto: 'a es 4 veces b, así que le lleva 3 veces b. Esas 3 veces son 24.', ecuacion: [b, ' = 24 ÷ 3 = 8', SEP, a, ' = 4 × 8 = ', F('32')] }],
      explica: '**A** es b; **B** multiplica 24 por 4; **D** divide 24 entre 4, y **E** suma 24 y 4.',
      respuesta: [{ negrita: 'C' }, ', ', F('32')] }),
    ejemplo({ nivel: 3, titulo: 'Minutos y segundos', caso: 'cancion|200|50',
      enunciado: 'Una canción dura 3 min 20 s y un anuncio, 50 s. ¿Cuál es la razón geométrica de la canción al anuncio?',
      datos: ['1 min = 60 s', D_RG], figura: dosCosas('Canción: 3 min 20 s', 'Anuncio: 50 s', 'tiempo'),
      alternativas: ['4', '1/4', '150', '3/50', '6,4'], correcta: '4',
      solucion: [{ texto: 'La canción en segundos: 3 × 60 + 20 = 200 s.', ecuacion: ['3 min 20 s = 200 s'] },
        { texto: 'Se divide, la canción arriba.', ecuacion: [fr(O('200'), I('50')), ' = ', K('4')] }],
      explica: '**B** pone el anuncio arriba; **C** resta 200 − 50; **D** divide 3 entre 50 sin pasar a segundos, y **E** toma 1 min como 100 s: 320 ÷ 50 = 6,4.',
      respuesta: [{ negrita: 'A' }, ', ', K('4')] }),
    ejemplo({ nivel: 3, titulo: 'Cuál es verdadera', caso: 'afirma|3',
      enunciado: 'Dos números positivos a y b cumplen que la razón geométrica de a a b es 3. ¿Cuál de estas afirmaciones es verdadera?',
      datos: [D_RA, D_RG],
      alternativas: ['a − b = 3', 'b ÷ a = 3', 'a = b + 3', 'a + b = 3b', 'a − b = 2b'], correcta: 'a − b = 2b',
      solucion: [{ texto: 'a ÷ b = 3 quiere decir que a es 3 veces b. Entonces a − b es 3 veces b menos una vez b.', ecuacion: [a, ' = 3', b, SEP, a, ' − ', b, ' = 2', b] }],
      explica: ['**A** y **C** confunden la geométrica con la aritmética: con a = 6 y b = 2, a − b = 4.', '**B** da la razón al revés, que vale 1/3, y **D** da 4b, no 3b.'],
      respuesta: [{ negrita: 'E' }, ', ', F('a − b = 2b')] }),
    ejemplo({ nivel: 3, titulo: 'Cuánto suman', caso: 'rk|45|6',
      enunciado: 'La razón geométrica de dos números es 6 y su razón aritmética es 45. ¿Cuánto suman los dos números?',
      datos: [D_RA, D_RG],
      alternativas: ['54', '63', '51', '9', '270'], correcta: '63',
      solucion: [{ texto: 'El mayor es 6 veces el menor, así que le lleva 5 veces el menor. Esas 5 veces son 45.', ecuacion: ['45 ÷ 5 = 9', SEP, '6 × 9 = 54'] },
        { texto: 'Los números son 54 y 9.', ecuacion: ['54 + 9 = ', F('63')] }],
      explica: '**A** da solo el mayor; **C** suma 45 y 6; **D** da solo el menor, y **E** multiplica 45 por 6.',
      respuesta: [{ negrita: 'B' }, ', ', F('63')] }),
    ejemplo({ nivel: 3, titulo: 'Un terreno de la chacra', caso: 'terreno|1200|300',
      enunciado: 'Un terreno mide 1,2 km de largo y 300 m de ancho. ¿Cuál es la razón geométrica del ancho al largo?',
      datos: ['1 km = 1000 m', D_RG], figura: dosCosas('Ancho: 300 m', 'Largo: 1,2 km', 'largo', { chicoPrimero: true }),
      alternativas: ['4', '900', '1/250', '1/4', '1/40'], correcta: '1/4',
      solucion: [{ texto: 'El largo en metros: 1,2 × 1000 = 1200 m.', ecuacion: ['1,2 km = 1200 m'] },
        { texto: 'El ancho se nombra primero: va arriba.', ecuacion: [fr(O('300'), I('1200')), ' = ', K('1/4')] }],
      explica: '**A** pone el largo arriba; **B** resta; **C** divide 1,2 entre 300 sin pasar a metros, y **E** toma 1,2 km como 12000 m.',
      respuesta: [{ negrita: 'D' }, ', ', K('1/4')] }),
  ];
  comparar.ejemplos = EJEMPLOS_RD;
  juntar('restar-dividir', EJEMPLOS_RD, ['rk|8|3', 'soga|3|60', 'viaje|2|40']);

  // ====================================================================================================================
  // ---------- Idea 2: proporción, dos razones iguales ----------
  // Objeto de la primera pantalla: la receta de la jarra chica y la jarra grande de refresco de maracuyá (arit-proporcion,
  // escena «grupos»). Cambia: el jugo y el agua de la jarra grande. · Permanece: la receta chica, 2 de jugo por 3 de agua.
  // · Progresa: los dos productos cruzados. · Se reserva: un factor no entero (× 1,5; Predice). · Debe verse: el mismo
  // sabor es la misma razón, y entonces los productos cruzados son iguales.
  const receta = (c1, d1, c2, d2, o = {}) => fig({ escena: 'grupos', columnas: [
    { titulo: o.t1 || 'Jarra chica', filas: [{ icono: 'vaso', n: c1, cap: o.capC || 12, papel: 'dato', rotulo: c1 === '?' ? 'jugo: ?' : `${c1} de jugo` }, { icono: 'vaso', n: d1, cap: o.capD || 18, papel: 'factor', rotulo: d1 === '?' ? 'agua: ?' : `${d1} de agua` }] },
    { titulo: o.t2 || 'Jarra grande', filas: [{ icono: 'vaso', n: c2, cap: o.capC || 12, papel: 'dato', rotulo: c2 === '?' ? 'jugo: ?' : `${c2} de jugo` }, { icono: 'vaso', n: d2, cap: o.capD || 18, papel: 'factor', rotulo: d2 === '?' ? 'agua: ?' : `${d2} de agua` }] }], nota: o.nota });
  const recetaChica = fig({ escena: 'grupos', columnas: [{ titulo: 'Jarra chica', filas: [{ icono: 'vaso', n: 2, papel: 'dato', rotulo: '2 vasos de jugo de maracuyá' }, { icono: 'vaso', n: 3, papel: 'factor', rotulo: '3 vasos de agua' }] }] });
  const D_PROP = 'Proporción: a/b = c/d. Extremos: a y d. Medios: b y c.';
  const D_CRUZ = 'En una proporción, a × d = b × c.';
  const D_PARIT = 'Proporción aritmética: a − b = c − d.';
  // Un término que falta en a/b = c/d. pos: 0 a, 1 b, 2 c, 3 d. Los cuatro términos salen de p/q por dos factores.
  function caso2(r, rangos, idea = 'proporcion') {
    for (let i = 0; i < 400; i++) {
      const p = r.ent(2, 9), q = r.ent(2, 9), m1 = r.ent(rangos[0], rangos[1]), m2 = r.ent(rangos[0], rangos[1]), pos = r.ent(0, 3);
      if (p === q || mcd(p, q) !== 1 || m1 === m2) continue;
      const t = [p * m1, q * m1, p * m2, q * m2];
      if (t[1] === t[2] || usado(idea, `t|${t.join('|')}|${pos}`)) continue;
      return { t, pos, x: t[pos] };
    }
    throw new Error('caso2');
  }
  // La pareja en diagonal del que falta (extremos con extremos, medios con medios) y los otros dos.
  const DIAG = [3, 2, 1, 0];
  function errores2(k) {
    const { t, pos } = k, P = t[DIAG[pos]], otros = [0, 1, 2, 3].filter(i => i !== pos && i !== DIAG[pos]).map(i => t[i]);
    const mismaRazon = t[pos < 2 ? 1 - pos : 5 - pos];   // el compañero de x en su razón
    const otro = otros.find(v => v !== mismaRazon) === undefined ? otros[1] : otros.find(v => v !== mismaRazon);
    // aditiva: a + d = b + c (se conserva la resta, no el cociente)
    const adi = pos === 0 ? t[1] + t[2] - t[3] : pos === 3 ? t[1] + t[2] - t[0] : pos === 1 ? t[0] + t[3] - t[2] : t[0] + t[3] - t[1];
    return { adi, inv: P * mismaRazon / otro, prod: otros[0] * otros[1] };
  }
  const nombreT = ['a', 'b', 'c', 'd'];
  // La proporción escrita en el renglón, sin partirse en el «=» (espacios duros).
  const propTxt = k => { const v = i => (i === k.pos ? 'x' : String(k.t[i])); return `${v(0)}/${v(1)}\u00a0=\u00a0${v(2)}/${v(3)}`; };
  const ecProp = (k, conX) => { const v = i => (i === k.pos ? (conX ? X : F('x')) : (i % 2 ? I(k.t[i]) : O(k.t[i]))); return [fr(v(0), v(1)), ' = ', fr(v(2), v(3))]; };
  function opciones2(k) {
    const er = errores2(k);
    return opciones(k.x, [
      { id: 'adi', valor: er.adi, error: 'AR6', siFuera: `Fijarse en que las dos razones tienen que cuadrar está bien, pero ${f0(er.adi)} conserva la resta entre los términos, no el cociente. Una proporción geométrica iguala cocientes.` },
      { id: 'inv', valor: er.inv, error: 'AT-INVIERTE', siFuera: 'Multiplicar y dividir está bien, pero la cruz quedó cambiada: se multiplican los extremos entre sí y los medios entre sí.' },
      { id: 'prod', valor: er.prod, error: 'AT-PRODUCTO', siFuera: 'Multiplicar en cruz está bien, pero falta el último paso: dividir entre el término que acompaña a x.' },
    ], f0, 4, { enteros: true });
  }
  // Recetas y mezclas con un factor que no es entero: a por cada b; con B de lo segundo, ¿cuánto de lo primero?
  const CTX2 = [
    { id: 'arroz', a: 'tazas de arroz', b: 'tazas de agua', txt: (p, q, B) => `Para cocinar arroz se usan ${p} tazas de arroz por cada ${q} de agua. Con ${B} tazas de agua y la misma receta, ¿cuántas tazas de arroz van?`, u: 'tazas de arroz', u1: 'taza de arroz' },
    { id: 'pintura', a: 'litros de pintura blanca', b: 'litros de pintura azul', txt: (p, q, B) => `Un celeste se prepara con ${p} L de pintura blanca por cada ${q} L de azul. Con ${B} L de azul y el mismo color, ¿cuántos litros de blanca van?`, u: 'L de blanca', u1: 'L de blanca' },
    { id: 'queque', a: 'huevos', b: 'tazas de harina', txt: (p, q, B) => `Una receta de queque usa ${p} huevos por cada ${q} tazas de harina. Con ${B} tazas de harina, ¿cuántos huevos van?`, u: 'huevos', u1: 'huevo' },
    { id: 'chicha', a: 'vasos de jugo', b: 'vasos de agua', txt: (p, q, B) => `Un refresco lleva ${p} vasos de jugo por cada ${q} de agua. Con ${B} vasos de agua y el mismo sabor, ¿cuántos vasos de jugo van?`, u: 'vasos de jugo', u1: 'vaso de jugo' },
  ];
  function casoReceta(r, ids, rangoM, idea = 'proporcion') {
    for (let i = 0; i < 400; i++) {
      const idc = r.elegir(ids), cx = CTX2.find(z => z.id === idc), p = r.ent(1, 4), q = r.ent(1, 4), sp = r.ent(2, 3), t = r.ent(rangoM[0], rangoM[1]);
      if (p === q || mcd(p, q) !== 1 || t % sp === 0) continue;
      const P = p * sp, Q = q * sp, B = q * t, A = p * t;   // la receta se escribe con sus partes por sp: el factor t/sp no es entero
      if (B === Q || usado(idea, `rec|${cx.id}|${P}|${Q}|${B}`)) continue;
      return { cx, P, Q, A, B };
    }
    throw new Error('casoReceta');
  }
  function opcionesReceta(k) {
    return opciones(k.A, [
      { id: 'adi', valor: k.P + (k.B - k.Q), error: 'AR6', siFuera: `Ver cuánto cambió lo segundo está bien, pero sumarle ${f0(k.B - k.Q)} a lo primero conserva la resta, no la razón: así cambia el sabor.` },
      { id: 'inv', valor: k.B * k.Q / k.P, error: 'AT-INVIERTE', siFuera: `Multiplicar en cruz está bien, pero con la razón al revés: ${k.P} va con ${k.Q}, y lo que falta va con ${f0(k.B)}.` },
      { id: 'enter', valor: k.P * Math.round(k.B / k.Q), error: 'RP-ENTER', siFuera: `Redondear el factor a un entero parece más fácil, pero ${f0(k.B)} ÷ ${k.Q} ${entero(k.B / k.Q * 100) ? '=' : '≈'} ${f2(k.B / k.Q)}: una proporción también vale con factores con coma.` },
    ], v => `${f2(v)} ${v === 1 ? k.cx.u1 : k.cx.u}`, 4, { enteros: false });
  }
  // Proporción aritmética: a − b = c − x.
  function casoArit(r, rango, idea = 'proporcion') {
    for (let i = 0; i < 400; i++) {
      const A = r.ent(rango[0], rango[1]), B = r.ent(rango[0], rango[1]), C = r.ent(rango[0], rango[1]), x = C - A + B;
      if (A === B || x <= 0 || x === C || usado(idea, `ar|${A}|${B}|${C}`)) continue;
      return { A, B, C, x };
    }
    throw new Error('casoArit');
  }
  function opcionesArit(k) {
    return opciones(k.x, [
      { id: 'geo', valor: k.B * k.C / k.A, error: 'AT-GEOMETRICA', siFuera: `Multiplicar en cruz sirve para la proporción geométrica. Aquí se igualan restas: los extremos suman lo mismo que los medios.` },
      { id: 'signo', valor: k.A + k.C - k.B, error: 'AT-SIGNO', siFuera: `Igualar las dos restas está bien, pero al despejar se cambió un signo: ${k.A} + x tiene que ser igual a ${k.B} + ${k.C}.` },
      { id: 'resta', valor: Math.abs(k.A - k.B), error: 'AT-CUAL', siFuera: `${Math.abs(k.A - k.B)} es lo que vale cada razón aritmética, no el término que falta.` },
    ], f0, 4, { enteros: true });
  }
  const proporcion = {
    id: 'proporcion',
    titulo: 'Proporción: dos razones iguales',
    pregunta: '¿Cómo hallo el término que falta para que dos razones sean iguales?',
    temas: ['Proporciones discretas y continuas'],
    pieza: PZ,
    aprendizaje: 'Dos razones iguales forman una proporción; el producto de los extremos es igual al de los medios, y así se halla el término que falta.',
    actividad: 'Preparar una jarra grande de refresco con el mismo sabor que la receta chica.',
    // Lee: la receta, «el mismo sabor» y los nombres extremos y medios. No dice que los productos cruzados sean iguales
    // (eso se ve en el juego) ni qué pasa con un factor no entero (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La receta de la jarra chica', texto: 'Para el refresco de maracuyá de la kermés, la jarra chica lleva 2 vasos de jugo y 3 vasos de agua. Con esa receta sale el sabor que a todos les gusta.',
          pieza: PZ, dibujo: recetaChica },
        { titulo: 'El mismo sabor', texto: 'Una jarra más grande sabe igual si compara el jugo con el agua de la misma manera: 4 de jugo por 6 de agua es lo mismo que 2 por 3. Dos razones iguales forman una proporción.',
          ecuacion: [fr(O('2'), I('3')), ' = ', fr(O('4'), I('6'))] },
        { titulo: 'Extremos y medios', texto: 'En la proporción 2/3 = 4/6, leída «2 es a 3 como 4 es a 6», el 2 y el 6 están en las puntas: son los extremos. El 3 y el 4 están en el medio: son los medios.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el jugo y el agua de la jarra grande. Mira dos productos: el 2 de la receta por el agua de la grande, y el 3 por el jugo de la grande.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La jarra chica lleva 2 vasos de jugo y 3 de agua. Prepara la jarra grande con c vasos de jugo y d de agua.',
      mision: {
        texto: 'Prepara la jarra grande con 12 vasos de agua y el mismo sabor que la chica.',
        logrado: v => v.c === 8 && v.d === 12,
        bien: ['Listo: 8 de jugo y 12 de agua. Los dos productos dan 24: mismo sabor.'],
        pista: 'Deja el agua en 12 y cambia el jugo hasta que los dos productos sean iguales.',
      },
      voz: 'Si los dos productos son iguales, el sabor es el mismo.',
      leyenda: [
        { s: c, t: 'vasos de jugo de la jarra grande' },
        { s: d, t: 'vasos de agua de la jarra grande' },
      ],
      controles: [
        { id: 'c', etiqueta: 'c: jugo', color: 'c-o', min: 1, max: 12, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        { id: 'd', etiqueta: 'd: agua', color: 'c-i', min: 1, max: 18, paso: 1, inicio: 4, unidad: '', decimales: 0 },
      ],
      dibujo: v => receta(2, 3, v.c, v.d),
      lectura: v => [O('2'), ' × ', I(v.d), ` = ${2 * v.d} y `, I('3'), ' × ', O(v.c), ` = ${3 * v.c}: ${2 * v.d === 3 * v.c ? 'el mismo sabor' : 2 * v.d > 3 * v.c ? 'la grande sale más aguada' : 'la grande sale más fuerte'}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Otra receta usa 4 vasos de jugo por cada 6 de agua. Para una jarra con 9 vasos de agua y el mismo sabor, ¿cuántos vasos de jugo van?',
      voz: 'Piensa cuánto jugo va con cada vaso de agua.',
      opciones: [
        { id: 'c', texto: '6 vasos', correcta: true },
        { id: 'adi', texto: '7 vasos', error: 'AR6', siFuera: 'Ver que el agua subió 3 vasos está bien, pero sumarle 3 al jugo conserva la resta, no la razón: 7 por 9 sale más fuerte que 4 por 6.' },
        { id: 'inv', texto: '13,5 vasos', error: 'AT-INVIERTE', siFuera: 'Multiplicar y dividir está bien, pero con la razón al revés: 9 × 6 ÷ 4 pone el agua donde va el jugo.' },
        { id: 'enter', texto: 'No se puede: 9 no es múltiplo de 6', error: 'RP-ENTER', siFuera: 'Es cierto que 9 no es el doble ni el triple de 6, pero una razón también se agranda una vez y media. Las proporciones no piden factores enteros.' },
      ],
      dibujo: receta(4, 6, '?', 9, { t1: 'Receta', t2: 'Jarra nueva' }),
      revelar: receta(4, 6, 6, 9, { t1: 'Receta', t2: 'Jarra nueva', nota: [{ t: '4 × 9 = 6 × 6 = 36', papel: 'seguro' }] }),
      coincide: 'Coincide: 4 por 6 es lo mismo que 2 por 3, y 9 de agua son tres veces 3: van tres veces 2 de jugo.',
      noCoincide: 'Revisemos: 4 por 6 es lo mismo que 2 por 3; mira cuántas veces cabe 3 en 9.',
    },
    mira: {
      haz: ['Triplica la receta', 'Multiplica en cruz', 'Suma lo mismo y compara', 'Mira los medios', 'Iguala dos restas'],
      pieza: PZ,
      // Sin notas debajo: repetían la ecuación del paso y dejaban un hueco («4 por 6 = 2 por 3» se leía como producto).
      datos: receta(4, 6, 6, 9, { t1: 'Receta', t2: 'Jarra nueva' }).datos,
      voz: 'Iguales cocientes, iguales productos cruzados.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La receta de 4 vasos de jugo por 6 de agua es la misma que 2 por 3: se dividió todo entre 2.', ecuacion: [fr(O('4'), I('6')), ' = ', fr(O('2'), I('3'))] },
        { estado: { corte: 1 }, texto: '9 vasos de agua son tres veces 3. El jugo también va tres veces: tres veces 2 son 6.', ecuacion: [fr(O('2'), I('3')), ' = ', fr(O('6'), I('9'))] },
        { estado: { corte: 2 }, texto: 'Comprueba con los productos cruzados: el de los extremos es igual al de los medios.', ecuacion: [O('4'), ' × ', I('9'), ' = ', I('6'), ' × ', O('6'), ' = 36'] },
        { estado: { corte: 3 }, texto: 'Sumar lo mismo no sirve: con 7 de jugo y 9 de agua los productos ya no son iguales y el sabor cambia.', ecuacion: ['4 × 9 = 36', SEP, '6 × 7 = 42'] },
        { estado: { corte: 3 }, texto: 'En 2/3 = 6/9 los medios, 3 y 6, son distintos: por eso se llama discreta. Si el medio se repite, como en 4/6 = 6/9, es de otro tipo (idea 5).', ecuacion: [fr(O('2'), I('3')), ' = ', fr(O('6'), I('9'))] },
        { estado: { corte: 3 }, texto: 'Si lo que se iguala son dos restas, es una proporción aritmética, como 9 − 6 = 5 − 2. Ahí los extremos, 9 y 2, suman lo mismo que los medios, 6 y 5.', ecuacion: ['9 + 2 = 6 + 5 = 11'] },
      ],
    },
    regla: {
      texto: 'Una proporción iguala dos razones, a entre b y c entre d: «a es a b como c es a d». a y d son los extremos; b y c, los medios. Se cumple justo cuando el producto de los extremos es igual al de los medios. Si se igualan dos restas, los extremos suman lo mismo que los medios.',
      ecuacion: [fr(a, b), ' = ', fr(c, d), ' ⇔ ', { llave: [a, ' × ', d], nota: 'extremos' }, ' = ', { llave: [b, ' × ', c], nota: 'medios' }, SEP,
        a, ' − ', b, ' = ', c, ' − ', d, ' ⇔ ', a, ' + ', d, ' = ', b, ' + ', c, SEP,
        fr(O('4'), I('6')), ' = ', fr(O('6'), I('9')), ' ⇔ ', '4 × 9 = 6 × 6'],
      condicion: 'b y d no son cero, y las dos razones comparan lo mismo en el mismo orden: jugo a agua en las dos. La proporción es discreta si sus dos medios son distintos.',
      voz: 'En cruz: extremos con extremos, medios con medios.',
      dibujo: receta(4, 6, 6, 9, { t1: 'Receta', t2: 'Jarra nueva' }),
    },
    // En el mundo (4k): el porcentaje del panadero. Las recetas de pan se escriben por cada 100 de harina, y la misma
    // proporción sirve para un pan o para cien. Sin los números de la Predice (4, 6, 9 → 6).
    mundo: {
      hecho: 'Las panaderías escriben sus recetas por cada 100 de harina',
      parrafos: [
        'Muchas panaderías escriben sus recetas con el porcentaje del panadero: cada ingrediente dice cuántos gramos lleva por cada 100 g de harina. Una masa de pan común puede llevar unos 65 g de agua y unos 2 g de sal por cada 100 g de harina.',
        ['Así, la misma receta sirve para un pan o para cien panes, porque cada cantidad sale de una proporción. Con 2 kg de harina, la sal sale de esta igualdad de razones:',
          { linea: ['2/100 = 40/2000'] },
          'Con esas cantidades, la masa queda igual de salada en la bandeja chica y en la grande.'],
      ],
      pregunta: {
        texto: 'Una masa lleva 65 g de agua por cada 100 g de harina. ¿Cuánta agua lleva una masa con 3 kg de harina?',
        opciones: [
          { id: 'c', texto: '1950 g de agua', correcta: true },
          { id: 'adi', texto: '2965 g de agua', error: 'AR6', siFuera: 'Ver que la harina subió está bien, pero sumarle al agua lo mismo que subió la harina conserva la resta, no la razón: la masa saldría aguada.' },
          { id: 'uni', texto: '1,95 g de agua', error: 'RP-UNI', siFuera: 'La proporción está bien planteada, pero 3 kg son 3000 g: la harina tiene que ir en gramos, como en la receta.' },
          { id: 'inv', texto: 'Unos 4615 g de agua', error: 'AT-INVIERTE', siFuera: 'Multiplicar en cruz está bien, pero con la razón al revés: 65 de agua van con 100 de harina, no 100 de agua con 65 de harina.' },
        ],
        porque: '65/100 = x/3000, así que x = 65 × 3000 ÷ 100 = 1950 g. La harina se multiplicó por 30 y el agua también.',
      },
      fuente: 'Porcentaje del panadero: King Arthur Baking, «Baker’s percentage»; Wikipedia, «Baker percentage».',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const k = casoReceta(r, ['arroz', 'pintura'], [3, 7]);
          return {
            enunciado: k.cx.txt(k.P, k.Q, f2(k.B)),
            datos: [D_CRUZ],
            pasos: [
              { tipo: 'pide', texto: `Piden cuántos ${k.cx.a} van con ${f2(k.B)} ${k.cx.b}, sin cambiar la receta.` },
              { tipo: 'datos', texto: `La receta compara ${k.P} ${k.cx.a} con ${k.Q} ${k.cx.b}. Lo que se busca es x.` },
              { tipo: 'regla', texto: 'La misma receta es la misma razón: se escribe la proporción con lo primero arriba en las dos razones.', ecuacion: [fr(O(k.P), I(k.Q)), ' = ', fr(X, I(f2(k.B)))] },
              { tipo: 'cuentas', texto: 'Producto de extremos igual al de medios; después se despeja x.', ecuacion: [`${k.Q} × `, X, ` = ${k.P} × ${f2(k.B)}`, SEP, X, ` = ${f2(k.P * k.B)} ÷ ${k.Q} = `, F(f2(k.A))] },
              { tipo: 'sentido', texto: `Comprueba: ${k.P}/${k.Q} y ${f0(k.A)}/${f0(k.B)} se simplifican a ${frT(k.P, k.Q)}. Es la misma receta.` },
            ],
            respuesta: [F(`${f2(k.A)} ${k.cx.u}`)],
          };
        }
        if (tipo === 2) {
          const k = casoArit(r, [30, 60]);
          return {
            enunciado: `Los números ${k.A}, ${k.B}, ${k.C} y x, en ese orden, forman una proporción aritmética. ¿Cuánto vale x?`,
            datos: [D_PARIT],
            pasos: [
              { tipo: 'pide', texto: 'Piden x, el cuarto término: la cuarta diferencial.' },
              { tipo: 'datos', texto: `Los términos son ${k.A}, ${k.B}, ${k.C} y x. La primera razón aritmética es ${k.A} − ${k.B}.` },
              { tipo: 'regla', texto: 'En una proporción aritmética las dos restas son iguales; dicho de otro modo, los extremos suman lo mismo que los medios.', ecuacion: [a, ' − ', b, ' = ', c, ' − ', d, ' ⇔ ', a, ' + ', d, ' = ', b, ' + ', c] },
              { tipo: 'cuentas', texto: 'Igualo las sumas y despejo x.', ecuacion: [`${k.A} + `, X, ` = ${k.B} + ${k.C}`, SEP, X, ` = ${k.B + k.C} − ${k.A} = `, F(k.x)] },
              { tipo: 'sentido', texto: `Comprueba: ${k.A} − ${k.B} = ${k.A - k.B} y ${k.C} − ${k.x} = ${k.C - k.x}. Las dos restas son iguales.` },
            ],
            respuesta: [X, ' = ', F(k.x)],
          };
        }
        const k = caso2(r, [8, 13]);
        return {
          enunciado: `Halla x en la proporción ${propTxt(k)}.`,
          datos: [D_PROP, D_CRUZ],
          pasos: [
            { tipo: 'pide', texto: `Piden x, que está en el lugar de ${nombreT[k.pos]}: es ${k.pos === 0 || k.pos === 3 ? 'un extremo' : 'un medio'}.` },
            { tipo: 'datos', texto: `Se conocen los otros tres términos; ${k.pos === 0 || k.pos === 3 ? 'el otro extremo' : 'el otro medio'} es ${k.t[DIAG[k.pos]]}.` },
            { tipo: 'regla', texto: 'En una proporción, el producto de los extremos es igual al producto de los medios.', ecuacion: [a, ' × ', d, ' = ', b, ' × ', c] },
            { tipo: 'cuentas', texto: `Multiplico en cruz y divido entre ${k.t[DIAG[k.pos]]}, el que acompaña a x.`,
              ecuacion: [X, ' × ', `${k.t[DIAG[k.pos]]} = ${[0, 1, 2, 3].filter(i => i !== k.pos && i !== DIAG[k.pos]).map(i => k.t[i]).join(' × ')}`, SEP, X, ` = ${f0(k.x * k.t[DIAG[k.pos]])} ÷ ${k.t[DIAG[k.pos]]} = `, F(k.x)] },
            { tipo: 'sentido', texto: `Comprueba: ${k.t[0]}/${k.t[1]} y ${k.t[2]}/${k.t[3]} se simplifican a ${frT(k.t[0], k.t[1])}. Son iguales.` },
          ],
          respuesta: [X, ' = ', F(k.x)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el término que falta en cualquier lugar · 1 receta con factor no entero
    // (nivel examen) · 2 la cuarta diferencial de una proporción aritmética.
    ahoraTu: {
      pieza: PZ,
      voz: 'Extremos con extremos, medios con medios.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: k, ops } = conOpciones(() => casoReceta(r, ['queque', 'chicha'], [3, 7]), opcionesReceta);
          return { pregunta: k.cx.txt(k.P, k.Q, f2(k.B)), datos: [D_CRUZ], opciones: ops,
            solucion: { texto: 'La misma receta es la misma razón: lo primero arriba en las dos.', ecuacion: [fr(O(k.P), I(k.Q)), ' = ', fr(X, I(f2(k.B))), SEP, X, ` = ${k.P} × ${f2(k.B)} ÷ ${k.Q} = `, F(f2(k.A))] } };
        }
        if (tipo === 2) {
          const { c: k, ops } = conOpciones(() => casoArit(r, [10, 29]), opcionesArit);
          return { pregunta: `Los números ${k.A}, ${k.B}, ${k.C} y x, en ese orden, forman una proporción aritmética. ¿Cuánto vale x?`, datos: [D_PARIT], opciones: ops,
            solucion: { texto: 'Los extremos suman lo mismo que los medios.', ecuacion: [`${k.A} + `, X, ` = ${k.B} + ${k.C}`, SEP, X, ' = ', F(k.x)] } };
        }
        const { c: k, ops } = conOpciones(() => caso2(r, [2, 7]), opciones2);
        return { pregunta: `Halla x en la proporción ${propTxt(k)}.`, datos: [D_PROP, D_CRUZ], opciones: ops,
          solucion: { texto: 'El producto de los extremos es igual al de los medios.', ecuacion: [X, ` = ${[0, 1, 2, 3].filter(i => i !== k.pos && i !== DIAG[k.pos]).map(i => k.t[i]).join(' × ')} ÷ ${k.t[DIAG[k.pos]]} = `, F(k.x)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Proporción: dos razones iguales» ----------
  // Comprobados al cargar y aparte en scratchpad e12/aritmetica/cuentas.py:
  // 1 → 20 · 2 → sí (60 = 60) · 3 → 2 y 21 · 4 → 10 · 5 → 15 · 6 → 15 · 7 → 15 · 8 → 5 L · 9 → 11 · 10 → 4,5 ·
  // 11 → 21 (C) · 12 → 9 (A) · 13 → 32 (E) · 14 → 600 mL (B) · 15 → 5/8 y 15/24 (D).
  const cruz = (p, q, r2) => q * r2 / p;
  if (cruz(3, 5, 12) !== 20 || 4 * 15 !== 10 * 6 || cruz(3, 6, 5) !== 10 || 20 - 12 + 7 !== 15 || cruz(4, 6, 10) !== 15 || 18 * 10 / 12 !== 15
    || cruz(3, 2, 7.5) !== 5 || 15 - 10 + 6 !== 11 || cruz(4, 3, 6) !== 4.5 || cruz(6, 9, 14) !== 21 || 72 / 8 !== 9 || 50 - 18 !== 32
    || cruz(250, 150, 1000) !== 600 || 5 * 24 !== 8 * 15 || 3 * 16 === 4 * 9) throw new Error('ejemplos de la idea 2');
  const EJEMPLOS_PR = [
    ejemplo({ nivel: 1, titulo: 'La cuarta proporcional', caso: 't|3|5|12|20|3',
      enunciado: 'Halla x en la proporción 3/5\u00a0=\u00a012/x.',
      datos: [D_PROP, D_CRUZ],
      solucion: [{ texto: 'Extremos: 3 y x. Medios: 5 y 12.', ecuacion: ['3 × ', X, ' = 5 × 12 = 60', SEP, X, ' = 60 ÷ 3 = ', F('20')] }],
      respuesta: [X, ' = ', F('20')] }),
    ejemplo({ nivel: 1, titulo: '¿Forman una proporción?', caso: 'si|4|10|6|15',
      enunciado: '¿Forman una proporción las razones 4/10 y 6/15?',
      datos: [D_CRUZ],
      solucion: [{ texto: 'Se comparan los productos cruzados.', ecuacion: ['4 × 15 = 60', SEP, '10 × 6 = 60'] },
        { texto: 'Son iguales: las dos razones valen lo mismo, 2/5.' }],
      respuesta: [F('Sí: 4 × 15 = 10 × 6')] }),
    ejemplo({ nivel: 1, titulo: 'Los extremos', caso: 'ext|2|7|6|21',
      enunciado: 'En la proporción 2/7 = 6/21, ¿cuáles son los extremos?',
      datos: ['Extremos: el primer término y el último. Medios: los del centro.'],
      solucion: [{ texto: 'Leída «2 es a 7 como 6 es a 21», el 2 y el 21 están en las puntas.', ecuacion: [fr(F('2'), '7'), ' = ', fr('6', F('21'))] }],
      respuesta: [F('2 y 21')] }),
    ejemplo({ nivel: 1, titulo: 'Arroz para más gente', caso: 'rec|arroz|3|6|5',
      enunciado: 'Para cocinar arroz se usan 3 tazas de arroz por cada 6 de agua. Con 5 tazas de arroz, ¿cuántas tazas de agua van?',
      datos: [D_CRUZ], figura: fig({ escena: 'etiquetas', tarjetas: [[{ t: '3 tazas de arroz', papel: 'dato' }, ' por cada ', { t: '6 de agua', papel: 'factor' }], [{ t: '5 tazas de arroz', papel: 'dato' }, ' con ', { t: '? de agua', papel: 'factor' }]] }),
      solucion: [{ texto: 'Arroz arriba en las dos razones.', ecuacion: [fr(O('3'), I('6')), ' = ', fr(O('5'), X), SEP, X, ' = 6 × 5 ÷ 3 = ', F('10')] }],
      respuesta: [F('10 tazas de agua')] }),
    ejemplo({ nivel: 1, titulo: 'La cuarta diferencial', caso: 'ar|20|12|7',
      enunciado: 'En la proporción aritmética 20 − 12 = x − 7, ¿cuánto vale x?',
      datos: [D_PARIT],
      solucion: [{ texto: 'La primera resta vale 8, así que x le lleva 8 a 7.', ecuacion: ['20 − 12 = 8', SEP, X, ' = 7 + 8 = ', F('15')] }],
      respuesta: [X, ' = ', F('15')] }),
    ejemplo({ nivel: 2, titulo: 'Un factor con coma', caso: 'rec|pan|4|6|10',
      enunciado: 'Con 4 huevos salen 6 panes de yema. Con 10 huevos y la misma receta, ¿cuántos panes salen?',
      datos: [D_CRUZ], figura: fig({ escena: 'etiquetas', tarjetas: [[{ t: '4 huevos', papel: 'dato' }, ' por cada ', { t: '6 panes', papel: 'factor' }], [{ t: '10 huevos', papel: 'dato' }, ' por cada ', { t: '? panes', papel: 'factor' }]] }),
      solucion: [{ texto: '10 huevos son 2,5 veces 4: el factor no es entero, pero la proporción sirve igual.', ecuacion: [fr(O('4'), I('6')), ' = ', fr(O('10'), X)] },
        { texto: 'Se multiplica en cruz y se divide.', ecuacion: ['4 × ', X, ' = 6 × 10', SEP, X, ' = 60 ÷ 4 = ', F('15')] }],
      respuesta: [F('15 panes')] }),
    ejemplo({ nivel: 2, titulo: 'x en un extremo', caso: 't|x|18|10|12',
      enunciado: 'Halla x en la proporción x/18\u00a0=\u00a010/12.',
      datos: [D_PROP, D_CRUZ],
      solucion: [{ texto: 'x es un extremo; el otro extremo es 12.', ecuacion: [X, ' × 12 = 18 × 10 = 180'] },
        { texto: 'Se divide entre 12.', ecuacion: [X, ' = 180 ÷ 12 = ', F('15')] }],
      respuesta: [X, ' = ', F('15')] }),
    ejemplo({ nivel: 2, titulo: 'Un celeste más grande', caso: 'rec|pintura|3|2|7,5',
      enunciado: 'Un celeste se prepara con 3 L de pintura blanca por cada 2 L de azul. Con 7,5 L de blanca y el mismo color, ¿cuántos litros de azul van?',
      datos: [D_CRUZ],
      solucion: [{ texto: 'Blanca arriba en las dos razones.', ecuacion: [fr(O('3'), I('2')), ' = ', fr(O('7,5'), X)] },
        { texto: 'Producto de extremos igual al de medios.', ecuacion: ['3 × ', X, ' = 2 × 7,5 = 15', SEP, X, ' = 15 ÷ 3 = ', F('5')] }],
      respuesta: [F('5 L de azul')] }),
    ejemplo({ nivel: 2, titulo: 'Cuatro números en orden', caso: 'ar|15|10|6',
      enunciado: 'Los números 15, 10, x y 6, en ese orden, forman una proporción aritmética. ¿Cuánto vale x?',
      datos: [D_PARIT],
      solucion: [{ texto: 'Los extremos son 15 y 6; los medios, 10 y x. Los extremos suman lo mismo que los medios.', ecuacion: ['15 + 6 = 10 + ', X] },
        { texto: 'Se despeja x.', ecuacion: [X, ' = 21 − 10 = ', F('11')] }],
      respuesta: [X, ' = ', F('11')] }),
    ejemplo({ nivel: 2, titulo: 'El mismo sabor', caso: 'rec|chicha|4|3|6',
      enunciado: 'Un refresco lleva 4 vasos de agua por cada 3 de jugo. Si se echan 6 vasos de agua, ¿cuántos vasos de jugo van para el mismo sabor?',
      datos: [D_CRUZ], figura: receta(3, 4, '?', 6, { t1: 'Receta', t2: 'Jarra nueva' }),
      solucion: [{ texto: 'El enunciado nombra primero el agua; lo importante es poner lo mismo arriba en las dos razones.', ecuacion: [fr(I('4'), O('3')), ' = ', fr(I('6'), X)] },
        { texto: 'Se multiplica en cruz.', ecuacion: ['4 × ', X, ' = 3 × 6 = 18', SEP, X, ' = 18 ÷ 4 = ', F('4,5')] }],
      respuesta: [F('4,5 vasos de jugo')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Tres números dados', caso: 'cuarta|6|9|14',
      enunciado: 'Halla la cuarta proporcional de 6, 9 y 14.',
      datos: ['La cuarta proporcional de a, b y c es el número d tal que a/b = c/d.', D_CRUZ],
      alternativas: ['17', '126', '21', '9,33', '84'], correcta: '21',
      solucion: [{ texto: 'Se escribe 6/9 = 14/d y se multiplica en cruz.', ecuacion: ['6 × ', d, ' = 9 × 14 = 126', SEP, d, ' = 126 ÷ 6 = ', F('21')] }],
      explica: '**A** conserva la resta (9 − 6 = 3, y 14 + 3); **B** no divide entre 6; **D** cruza al revés (6 × 14 ÷ 9), y **E** multiplica 6 por 14.',
      respuesta: [{ negrita: 'C' }, ', ', F('21')] }),
    ejemplo({ nivel: 3, titulo: 'El otro medio', caso: 'medio|72|8',
      enunciado: 'En una proporción geométrica, el producto de los extremos es 72 y uno de los medios es 8. ¿Cuánto vale el otro medio?',
      datos: [D_PROP, D_CRUZ],
      alternativas: ['9', '64', '576', '80', '8'], correcta: '9',
      solucion: [{ texto: 'El producto de los medios es igual al de los extremos: 72.', ecuacion: ['8 × ', X, ' = 72', SEP, X, ' = ', F('9')] }],
      explica: '**B** resta 72 − 8; **C** multiplica 72 por 8; **D** suma, y **E** cree que los dos medios son iguales, y nada lo dice.',
      respuesta: [{ negrita: 'A' }, ', ', F('9')] }),
    ejemplo({ nivel: 3, titulo: 'Extremos que suman', caso: 'arit|50|18',
      enunciado: 'En una proporción aritmética, los extremos suman 50 y uno de los medios es 18. ¿Cuánto vale el otro medio?',
      datos: [D_PARIT],
      alternativas: ['68', '25', '50/18', '900', '32'], correcta: '32',
      solucion: [{ texto: 'a − b = c − d equivale a a + d = b + c: los medios también suman 50.', ecuacion: ['18 + ', X, ' = 50', SEP, X, ' = ', F('32')] }],
      explica: '**A** suma 50 y 18; **B** reparte 50 en dos medios iguales; **C** divide, como si fuera geométrica, y **D** multiplica 50 por 18.',
      respuesta: [{ negrita: 'E' }, ', ', F('32')] }),
    ejemplo({ nivel: 3, titulo: 'Leche y harina', caso: 'rec|leche|250|150|1000',
      enunciado: 'Una receta lleva 150 mL de leche por cada 250 g de harina. ¿Cuánta leche va con 1 kg de harina?',
      datos: ['1 kg = 1000 g', D_CRUZ],
      alternativas: ['900 mL', '600 mL', '1,67 L', '0,6 mL', '1150 mL'], correcta: '600 mL',
      solucion: [{ texto: 'La harina en gramos: 1 kg = 1000 g. Leche arriba en las dos razones.', ecuacion: [fr(I('150'), O('250')), ' = ', fr(X, O('1000'))] },
        { texto: 'Se multiplica en cruz.', ecuacion: ['250 × ', X, ' = 150 × 1000', SEP, X, ' = ', F('600 mL')] }],
      explica: '**A** suma a la leche los 750 g que subió la harina; **C** cruza al revés; **D** deja 1 kg sin pasar a gramos, y **E** suma 1000 a 150.',
      respuesta: [{ negrita: 'B' }, ', ', F('600 mL')] }),
    ejemplo({ nivel: 3, titulo: 'Cuál es proporción', caso: 'cual|5|8|15|24',
      enunciado: '¿Cuál de estos pares de razones forma una proporción?',
      datos: [D_CRUZ],
      alternativas: ['3/4 y 9/16', '2/5 y 4/7', '6/9 y 9/12', '5/8 y 15/24', '7/3 y 10/6'], correcta: '5/8 y 15/24',
      solucion: [{ texto: 'Se comparan los productos cruzados de cada par; solo en una son iguales.', ecuacion: ['5 × 24 = 120', SEP, '8 × 15 = 120'] }],
      explica: ['**A** da 48 y 36; **B**, 14 y 20; **C**, 72 y 81; **E**, 42 y 30.', '**C** y **E** suman lo mismo a los dos términos (+3), y eso cambia la razón.'],
      respuesta: [{ negrita: 'D' }, ', ', F('5/8 y 15/24')] }),
  ];
  proporcion.ejemplos = EJEMPLOS_PR;
  juntar('proporcion', EJEMPLOS_PR, ['rec|chicha|4|6|9', 'rec|chicha|2|3|12']);

  // ====================================================================================================================
  // ---------- Idea 3: la razón en partes iguales ----------
  // Objeto de la primera pantalla: la caja de útiles de la librería, en paquetes de lápices y lapiceros (arit-proporcion,
  // escenas «paquetes» y «grupos»). Cambia: los lápices y los lapiceros de la caja. · Permanece: la razón 2 a 3. ·
  // Progresa: el total. · Se reserva: hallar las cantidades con la caja cerrada, desde el total (Predice). · Debe verse:
  // con la misma razón, la caja es un número entero de paquetes; cada paquete es una parte.
  const paq = (p, q, n, o = {}) => fig({ escena: 'paquetes', meta: o.meta, patron: [{ icono: 'lapiz', n: p, papel: 'dato' }, { icono: 'lapicero', n: q, papel: 'factor' }], cantidad: n, cap: o.cap, desdeTodos: o.desdeTodos, nota: o.nota });
  const cajaJuego = v => fig({ escena: 'grupos', tam: 16, columnas: [{ titulo: 'La caja de útiles', filas: [
    { icono: 'lapiz', n: v.x, cap: 20, papel: 'dato', rotulo: `${v.x} ${plural(v.x, 'lápiz', 'lápices')}` },
    { icono: 'lapicero', n: v.y, cap: 30, papel: 'factor', rotulo: `${v.y} ${plural(v.y, 'lapicero', 'lapiceros')}` }] }] });
  const D_PARTES = 'Si a y b están en razón p a q: a/p = b/q = k.';
  // Contextos de dos clases que no se mezclan: nombre de cada clase y del conjunto.
  const CTX3 = [
    { id: 'salon', u: ['chicas', 'chicos'], g: ['f', 'm'], todo: 'alumnos', enun: (p, q) => `En un salón hay ${p} chicas por cada ${q} chicos` },
    { id: 'bolsa', u: ['caramelos de fresa', 'caramelos de limón'], g: ['m', 'm'], cort: ['de fresa', 'de limón'], todo: 'caramelos', enun: (p, q) => `Una bolsa trae ${p} caramelos de fresa por cada ${q} de limón` },
    { id: 'rebano', u: ['llamas', 'alpacas'], g: ['f', 'f'], todo: 'animales', enun: (p, q) => `En un rebaño hay ${p} llamas por cada ${q} alpacas` },
    { id: 'utiles', u: ['lápices', 'lapiceros'], g: ['m', 'm'], todo: 'útiles', enun: (p, q) => `Una caja trae ${p} lápices por cada ${q} lapiceros` },
    { id: 'libros', u: ['cuentos', 'novelas'], g: ['m', 'f'], todo: 'libros', enun: (p, q) => `En un estante hay ${p} cuentos por cada ${q} novelas` },
  ];
  function caso3(r, ids, rangoK, idea = 'partes') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX3.find(z => z.id === id), p = r.ent(2, 7), q = r.ent(2, 7), k = r.ent(rangoK[0], rangoK[1]), pide = r.ent(0, 1);
      if (p === q || mcd(p, q) !== 1 || usado(idea, `${id}|${p}|${q}|${k}`)) continue;
      return { cx, p, q, k, A: p * k, B: q * k, T: (p + q) * k, D: Math.abs(p - q) * k, pide };
    }
    throw new Error('caso3');
  }
  const art = (cx, j) => (cx.g[j] === 'f' ? 'las' : 'los'), cuant = (cx, j) => (cx.g[j] === 'f' ? 'Cuántas' : 'Cuántos'), ell = (cx, j) => (cx.g[j] === 'f' ? 'ellas' : 'ellos');
  const pideTxt = (cx, j) => `¿${cuant(cx, j)} ${cx.u[j]} hay?`;
  function opcionesTotal(k) {
    const bien = k.pide ? k.B : k.A, mio = k.pide ? k.q : k.p, otro = k.pide ? k.p : k.q;
    return opciones(bien, [
      { id: 'tot', valor: k.T / otro * mio, error: 'RP-TOT', siFuera: `Repartir el total en partes está bien, pero el total no son ${otro} partes: tiene ${k.p} + ${k.q} = ${k.p + k.q}, las de las dos clases juntas.` },
      { id: 'ord', valor: k.pide ? k.A : k.B, error: 'RP-ORD', siFuera: `La cuenta está bien hecha, pero ese número es de ${art(k.cx, k.pide ? 0 : 1)} ${k.cx.u[k.pide ? 0 : 1]}: a ${ell(k.cx, k.pide ? 0 : 1)} les tocan ${otro} partes, no ${mio}.` },
      { id: 'k', valor: k.k, error: 'AT-CONSTANTE', siFuera: `${k.k} es lo que vale cada parte, k. ${art(k.cx, k.pide) === 'las' ? 'Las' : 'Los'} ${k.cx.u[k.pide]} tienen ${mio} partes.` },
      { id: 'mitad', valor: k.T / 2, error: 'AT-REPARTE-IGUAL', siFuera: `Partir el total en dos mitades no usa la razón: ${k.p} por cada ${k.q} no es mitad y mitad.` },
    ], f0, 4, { enteros: true });
  }
  function opcionesDif(k) {
    const may = k.p > k.q ? 0 : 1, bien = k.pide ? (may ? k.B : k.A) : (may ? k.A : k.B), pp = Math.max(k.p, k.q), pm = Math.min(k.p, k.q);
    const mio = k.pide ? pp : pm;
    return opciones(bien, [
      { id: 'sum', valor: k.D / (k.p + k.q) * mio, error: 'RP-TOT', siFuera: `Dividir entre partes está bien, pero la diferencia no tiene ${k.p + k.q} partes: tiene ${pp - pm}, que es ${pp} menos ${pm}.` },
      { id: 'otro', valor: k.pide ? pm * k.k : pp * k.k, error: 'AT-CUAL', siFuera: `La cuenta está bien, pero ese número es de ${art(k.cx, 1 - claseDif(k))} ${k.cx.u[1 - claseDif(k)]}; piden ${art(k.cx, claseDif(k))} ${k.cx.u[claseDif(k)]}.` },
      { id: 'k', valor: k.k, error: 'AT-CONSTANTE', siFuera: `${k.k} es lo que vale cada parte; ${art(k.cx, claseDif(k))} ${k.cx.u[claseDif(k)]} tienen ${mio} partes.` },
      { id: 'dif', valor: k.D * mio, error: 'AT-PARTES', siFuera: `Multiplicar por las partes está bien, pero primero hay que dividir la diferencia entre sus ${pp - pm} ${plural(pp - pm, 'parte', 'partes')}: así sale k.` },
    ], f0, 4, { enteros: true });
  }
  // pide 1: la clase mayor; pide 0: la menor.
  const claseDif = k => { const may = k.p > k.q ? 0 : 1; return k.pide ? may : 1 - may; };
  const enunDif = k => `${k.cx.enun(k.p, k.q)}, y hay ${k.D} ${k.p > k.q ? k.cx.u[0] : k.cx.u[1]} más que ${k.p > k.q ? k.cx.u[1] : k.cx.u[0]}. ${pideTxt(k.cx, claseDif(k))}`;
  // Nivel examen: a/p = b/q con el producto o la suma de los cuadrados.
  function casoPot(r, idea = 'partes') {
    for (let i = 0; i < 400; i++) {
      const p = r.ent(1, 5), q = r.ent(2, 6), k = r.ent(2, 7);
      if (p >= q || mcd(p, q) !== 1 || usado(idea, `pot|${p}|${q}|${k}`)) continue;
      return { p, q, k, A: p * k, B: q * k };
    }
    throw new Error('casoPot');
  }
  const partes = {
    id: 'partes',
    titulo: 'La razón en partes iguales',
    pregunta: 'Si sé la razón y el total, ¿cuánto hay de cada uno?',
    temas: ['Razón, partes y total'],
    pieza: PZ,
    aprendizaje: 'En la razón p a q, a tiene p partes iguales y b, q. El total tiene p + q partes: primero k, luego cada cantidad.',
    actividad: 'Armar una caja de lápices y lapiceros con la razón y el total del pedido.',
    // Lee: los paquetes, «por cada» y las partes. No dice qué hacer con el total (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La caja de la librería', texto: 'En la librería del barrio, los útiles se arman en paquetes iguales: cada paquete trae 2 lápices y 3 lapiceros. Así, en la caja hay 2 lápices por cada 3 lapiceros.',
          pieza: PZ, dibujo: paq(2, 3, 3) },
        { titulo: 'Partes iguales', texto: 'Con 4 paquetes hay 8 lápices y 12 lapiceros, y la razón sigue siendo de 2 a 3. Cada paquete es una parte: los lápices tienen 2 partes y los lapiceros, 3.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos lápices y lapiceros hay en la caja. Mira si se cumple la razón y cuántos útiles hay en total.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La librería arma cajas con 2 lápices por cada 3 lapiceros. Elige cuántos de cada uno van en la caja.',
      mision: {
        texto: 'Arma una caja de 30 útiles con 2 lápices por cada 3 lapiceros.',
        logrado: v => v.x === 12 && v.y === 18,
        bien: ['Listo: 12 lápices y 18 lapiceros. Son 6 paquetes de 2 y 3.'],
        pista: 'Primero cumple la razón; después cuenta cuántos útiles hay.',
      },
      voz: 'Cada paquete suma 5 útiles a la caja.',
      leyenda: [
        { s: 'lápiz', t: 'en naranja: los antecedentes' },
        { s: 'lapicero', t: 'en turquesa: los consecuentes' },
      ],
      controles: [
        { id: 'x', etiqueta: 'Lápices', color: 'c-o', min: 0, max: 20, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'y', etiqueta: 'Lapiceros', color: 'c-i', min: 0, max: 30, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      ],
      dibujo: v => cajaJuego(v),
      // «2 : 3 es 2 : 3» no decía nada (lector en frío, 3 dic): con 2 y 3 se nombra la razón de la librería.
      lectura: v => [O(v.x), ' : ', I(v.y), v.y > 0 && 3 * v.x === 2 * v.y ? (v.x === 2 ? ': la razón de la librería' : ': lo mismo que 2 : 3') : ': no es 2 : 3', `; total: ${v.x + v.y} ${v.x + v.y === 1 ? 'útil' : 'útiles'}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una caja cerrada trae 2 lápices por cada 5 lapiceros, y 35 útiles en total. ¿Cuántos lápices trae?',
      datos: ['La caja solo trae lápices y lapiceros.'],
      voz: 'Piensa en paquetes iguales dentro de la caja.',
      opciones: [
        { id: 'c', texto: '10 lápices', correcta: true },
        { id: 'tot', texto: '14 lápices', error: 'RP-TOT', siFuera: 'Repartir en partes está bien, pero 35 no son 5 partes: los 5 son solo los lapiceros. Cada paquete tiene 2 + 5 = 7 útiles.' },
        { id: 'ord', texto: '25 lápices', error: 'RP-ORD', siFuera: 'La cuenta de los paquetes está bien, pero 25 son los lapiceros, los de 5 por paquete. Los lápices son 2 por paquete.' },
        { id: 'k', texto: '5 lápices', error: 'AT-CONSTANTE', siFuera: 'Hay 5 paquetes, eso está bien. Pero cada paquete trae 2 lápices, no uno.' },
      ],
      dibujo: paq(2, 5, '?', { meta: 'Caja cerrada de 35 útiles', cap: 1 }),
      revelar: paq(2, 5, 5, { meta: 'Caja de 35 útiles', cap: 5, nota: [{ t: '5 paquetes: 10 lápices y 25 lapiceros', papel: 'seguro' }] }),
      coincide: 'Coincide: cada paquete tiene 7 útiles, 35 son 5 paquetes, y 5 paquetes traen 10 lápices.',
      noCoincide: 'Revisemos: cada paquete trae 2 lápices y 5 lapiceros, 7 útiles en total.',
    },
    mira: {
      haz: ['Cuenta los paquetes', 'Reparte los paquetes', 'Compara con el total', 'Resta las partes'],
      pieza: PZ,
      datos: paq(2, 5, 5, { meta: 'Caja de 35 útiles: ¿cuántos paquetes?', cap: 5, desdeTodos: 1 }).datos,
      voz: 'Una parte, k, y luego cada clase.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada paquete de la razón trae 2 lápices y 5 lapiceros: 7 útiles.', ecuacion: [O('2'), ' + ', I('5'), ' = 7'] },
        { estado: { corte: 1 }, texto: 'Los 35 útiles alcanzan para 5 paquetes. Lo que vale cada parte se llama k.', ecuacion: [Kk, ' = ', fr('35', '7'), ' = ', K('5')] },
        { estado: { corte: 1 }, texto: 'Los lápices son 2 partes y los lapiceros, 5 partes.', ecuacion: [O('2'), ' × ', K('5'), ' = ', F('10'), SEP, I('5'), ' × ', K('5'), ' = 25'] },
        { estado: { corte: 1 }, texto: 'Ojo con la fracción: los lápices son 2 de cada 7 útiles, no 2 de cada 5.', ecuacion: [fr('10', '35'), ' = ', fr('2', '7')] },
        { estado: { corte: 1 }, texto: 'La diferencia también se cuenta en partes: los lapiceros tienen 5 − 2 = 3 partes más que los lápices.', ecuacion: [I('25'), ' − ', O('10'), ' = 3 × ', K('5'), ' = 15'] },
      ],
    },
    regla: {
      texto: 'Si a y b están en razón p a q, a tiene p partes iguales y b, q; cada parte vale k. Así, a es p veces k y b, q veces k. El total tiene p + q partes y la diferencia, p − q: se divide entre ellas para hallar k. Del total, a es p partes de p + q.',
      ecuacion: [fr(a, 'p'), ' = ', fr(b, 'q'), ' = ', Kk, SEP, a, ' + ', b, ' = (p + q) × ', Kk, SEP, a, ' − ', b, ' = (p − q) × ', Kk, SEP,
        Kk, ' = ', fr('35', '2 + 5'), ' = ', K('5')],
      condicion: 'las dos clases no comparten elementos y juntas forman el total. Si se cuentan objetos, a y b tienen que salir enteros.',
      voz: 'Primero cuántas partes; después lo que vale cada una.',
      dibujo: paq(2, 5, 5, { meta: 'Caja de 35 útiles', cap: 5 }),
    },
    // En el mundo (4k): nacen unos 105 varones por cada 100 mujeres (Naciones Unidas). Es una razón parte a parte; la
    // fracción del total es 105/205. Sin los números de la Predice (2, 5, 35 → 10).
    mundo: {
      hecho: 'Nacen unos 105 varones por cada 100 mujeres',
      parrafos: [
        'En casi todo el mundo, por cada 100 niñas que nacen, nacen entre 103 y 107 niños; las Naciones Unidas usan unos 105 como valor de referencia. Es una razón de varones a mujeres, no un porcentaje: los varones no son 105 de cada 100 bebés.',
        ['Para saber qué parte de los nacimientos son varones, se cuentan las partes de los dos grupos juntos:',
          { linea: ['105 + 100 = 205 partes'] },
          'Así, los varones son 105 de cada 205 nacimientos, apenas un poco más de la mitad.'],
      ],
      pregunta: {
        texto: 'Si en una región nacen 8200 bebés en un año con esa razón, ¿cuántos son varones?',
        opciones: [
          { id: 'c', texto: '4200 varones', correcta: true },
          { id: 'tot', texto: '8610 varones', error: 'RP-TOT', siFuera: 'Usar la razón está bien, pero 105 por cada 100 compara con las mujeres, no con el total: el total tiene 205 partes.' },
          { id: 'mitad', texto: '4100 varones', error: 'AT-REPARTE-IGUAL', siFuera: 'La mitad está cerca, pero no usa la razón: nacen algo más de varones que de mujeres.' },
          { id: 'ord', texto: '4000 varones', error: 'RP-ORD', siFuera: 'La cuenta de las partes está bien, pero 4000 son las mujeres, las de 100 partes.' },
        ],
        porque: '8200 ÷ 205 = 40 bebés por parte; los varones son 105 partes: 105 × 40 = 4200.',
      },
      fuente: 'Naciones Unidas, World Population Prospects 2024; Our World in Data, «Sex ratio at birth».',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const k = caso3(r, ['libros', 'rebano'], [6, 12]), may = k.p > k.q ? 0 : 1, pp = Math.max(k.p, k.q), pm = Math.min(k.p, k.q), bien = k.pide ? pp * k.k : pm * k.k;
          return {
            enunciado: enunDif(k), datos: [D_PARTES],
            pasos: [
              { tipo: 'pide', texto: `Piden ${cuant(k.cx, claseDif(k)).toLowerCase()} ${k.cx.u[claseDif(k)]} hay: la clase ${k.pide ? 'mayor' : 'menor'}.` },
              { tipo: 'datos', texto: `La razón es ${k.p} a ${k.q}, y la diferencia entre las dos clases es ${k.D}.` },
              { tipo: 'regla', texto: `Cada clase tiene sus partes iguales: ${pp} y ${pm}. La diferencia tiene ${pp} menos ${pm}: ${pp - pm} ${plural(pp - pm, 'parte', 'partes')}.`, ecuacion: [a, ' − ', b, ' = (p − q) × ', Kk] },
              { tipo: 'cuentas', texto: 'Divido la diferencia entre sus partes y multiplico por las partes de la clase que piden.', ecuacion: [Kk, ` = ${k.D} ÷ ${pp - pm} = `, K(k.k), SEP, `${k.pide ? pp : pm} × `, K(k.k), ' = ', F(bien)] },
              { tipo: 'sentido', texto: `Comprueba: ${pp * k.k} − ${pm * k.k} = ${k.D}, y ${frT(k.A, k.B)} es la razón ${k.p} a ${k.q}.` },
            ],
            respuesta: [F(`${bien} ${k.pide ? k.cx.u[may] : k.cx.u[1 - may]}`)],
          };
        }
        if (tipo === 2) {
          const k = casoPot(r), S = k.A * k.A + k.B * k.B, Q = k.p * k.p + k.q * k.q;
          return {
            enunciado: ['Dos números ', a, ' y ', b, ` están en razón ${k.p} a ${k.q}, y la suma de sus cuadrados es ${S}. ¿Cuánto vale `, b, '?'],
            datos: [D_PARTES, 'El cuadrado de un número es ese número por sí mismo.'],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', b, `, que tiene ${k.q} partes.`] },
              { tipo: 'datos', texto: ['La razón es ', `${k.p} a ${k.q}, y `, a, ' por ', a, ' más ', b, ' por ', b, ` da ${S}.`] },
              { tipo: 'regla', texto: [a, ` es ${k.p} ${(k.p) === 1 ? 'vez' : 'veces'} k y `, b, `, ${k.q} ${(k.q) === 1 ? 'vez' : 'veces'} k. Sus cuadrados son ${k.p * k.p} y ${k.q * k.q} ${(k.q * k.q) === 1 ? 'vez' : 'veces'} k por k.`], ecuacion: [`${k.p * k.p} × `, Kk, ' × ', Kk, ` + ${k.q * k.q} × `, Kk, ' × ', Kk, ` = ${Q} × `, Kk, ' × ', Kk] },
              { tipo: 'cuentas', texto: ['k por k vale la suma entre ', String(Q), '; luego se saca k y se halla ', b, '.'], ecuacion: [Kk, ' × ', Kk, ` = ${S} ÷ ${Q} = ${k.k * k.k}`, SEP, Kk, ' = ', K(k.k), SEP, b, ` = ${k.q} × ${k.k} = `, F(k.B)] },
              { tipo: 'sentido', texto: `Comprueba: ${k.A} × ${k.A} + ${k.B} × ${k.B} = ${k.A * k.A} + ${k.B * k.B} = ${S}.` },
            ],
            respuesta: [b, ' = ', F(k.B)],
          };
        }
        const k = caso3(r, ['libros', 'rebano'], [3, 9]), bien = k.pide ? k.B : k.A, mio = k.pide ? k.q : k.p;
        return {
          enunciado: `${k.cx.enun(k.p, k.q)}, y son ${k.T} ${k.cx.todo} en total. ${pideTxt(k.cx, k.pide)}`, datos: [D_PARTES],
          dibujo: fig({ escena: 'etiquetas', tarjetas: [[{ t: `${k.p} ${(k.cx.cort || k.cx.u)[0]}`, papel: 'dato' }, ' por cada ', { t: `${k.q} ${(k.cx.cort || k.cx.u)[1]}`, papel: 'factor' }], [`Total: ${k.T} ${k.cx.todo}`]] }),
          pasos: [
            { tipo: 'pide', texto: `Piden ${cuant(k.cx, k.pide).toLowerCase()} ${k.cx.u[k.pide]} hay: les tocan ${mio} partes.` },
            { tipo: 'datos', texto: `La razón es ${k.p} a ${k.q} y el total, ${k.T}. Las dos clases juntas forman el total.` },
            { tipo: 'regla', texto: `El total tiene ${k.p} + ${k.q} = ${k.p + k.q} partes iguales; cada parte vale k.`, ecuacion: [a, ' + ', b, ' = (p + q) × ', Kk] },
            { tipo: 'cuentas', texto: 'Divido el total entre sus partes y multiplico por las partes que piden.', ecuacion: [Kk, ` = ${k.T} ÷ ${k.p + k.q} = `, K(k.k), SEP, `${mio} × `, K(k.k), ' = ', F(bien)] },
            { tipo: 'sentido', texto: `Comprueba: ${k.A} + ${k.B} = ${k.T}, y ${k.A}/${k.B} se simplifica a ${frT(k.p, k.q)}.` },
          ],
          respuesta: [F(`${bien} ${k.cx.u[k.pide]}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 razón y total · 1 razón y diferencia · 2 razón y producto (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Cuántas partes tiene lo que te dan? Así sale k.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: k, ops } = conOpciones(() => caso3(r, ['salon', 'bolsa', 'utiles'], [2, 9]), opcionesDif);
          const pp = Math.max(k.p, k.q), pm = Math.min(k.p, k.q), bien = k.pide ? pp * k.k : pm * k.k;
          return { pregunta: enunDif(k), datos: [D_PARTES], opciones: ops,
            solucion: { texto: `La diferencia tiene ${pp} menos ${pm}: ${pp - pm} ${plural(pp - pm, 'parte', 'partes')}.`, ecuacion: [Kk, ` = ${k.D} ÷ ${pp - pm} = `, K(k.k), SEP, `${k.pide ? pp : pm} × `, K(k.k), ' = ', F(bien)] } };
        }
        if (tipo === 2) {
          const { c: k, ops } = conOpciones(() => casoPot(r), k => opciones(k.A + k.B, [
            { id: 'kk', valor: k.k * k.k, error: 'AT-CONSTANTE', siFuera: `${k.k * k.k} es k por k. Falta sacar k y sumar las ${k.p} + ${k.q} partes.` },
            { id: 'sinraiz', valor: k.k * k.k * (k.p + k.q), error: 'RP-RAIZ', siFuera: `Repartir en ${k.p + k.q} partes está bien, pero cada parte vale k, no k por k: antes hay que sacar la raíz de ${k.k * k.k}.` },
            { id: 'mayor', valor: k.B, error: 'AT-CUAL', siFuera: `${k.B} es solo el mayor; piden la suma de los dos.` },
            { id: 'prod', valor: k.A * k.B / (k.p + k.q), error: 'RP-TOT', siFuera: 'El producto no se reparte como un total: viene de multiplicar las partes de los dos, y da k por k.' },
          ], f0, 4, { enteros: true }));
          return { pregunta: ['Dos números ', a, ' y ', b, ` están en razón ${k.p} a ${k.q}, y su producto es ${k.A * k.B}. ¿Cuánto suman?`], datos: [D_PARTES], opciones: ops,
            solucion: { texto: [a, ' por ', b, ` es ${k.p} × ${k.q} = ${k.p * k.q} ${(k.p * k.q) === 1 ? 'vez' : 'veces'} k por k.`], ecuacion: [Kk, ' × ', Kk, ` = ${k.A * k.B} ÷ ${k.p * k.q} = ${k.k * k.k}`, SEP, Kk, ' = ', K(k.k), SEP, a, ' + ', b, ` = ${k.p + k.q} × ${k.k} = `, F(k.A + k.B)] } };
        }
        const { c: k, ops } = conOpciones(() => caso3(r, ['salon', 'bolsa', 'utiles'], [2, 9]), opcionesTotal);
        const bien = k.pide ? k.B : k.A, mio = k.pide ? k.q : k.p;
        return { pregunta: `${k.cx.enun(k.p, k.q)}, y son ${k.T} ${k.cx.todo} en total. ${pideTxt(k.cx, k.pide)}`, datos: [D_PARTES], opciones: ops,
          dibujo: fig({ escena: 'etiquetas', tarjetas: [[{ t: `${k.p} ${(k.cx.cort || k.cx.u)[0]}`, papel: 'dato' }, ' por cada ', { t: `${k.q} ${(k.cx.cort || k.cx.u)[1]}`, papel: 'factor' }], [`Total: ${k.T} ${k.cx.todo}`]] }),
          solucion: { texto: `El total tiene ${k.p} + ${k.q} = ${k.p + k.q} partes.`, ecuacion: [Kk, ` = ${k.T} ÷ ${k.p + k.q} = `, K(k.k), SEP, `${mio} × `, K(k.k), ' = ', F(bien)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La razón en partes iguales» ----------
  // Comprobados al cargar y aparte en scratchpad e12/aritmetica/cuentas.py:
  // 1 → 12 · 2 → 25 · 3 → 21 · 4 → 3/5 · 5 → 16 · 6 → 600 g · 7 → S/ 100 · 8 → 60 · 9 → 2 a 3 · 10 → no se puede ·
  // 11 → 28 (B) · 12 → 18 (D) · 13 → 30 (A) · 14 → 40 (E) · 15 → 18 (C).
  if (28 / 7 * 3 !== 12 || 40 / 8 * 5 !== 25 || 9 / 3 * 7 !== 21 || 36 / 9 * 4 !== 16 || 1500 / 5 * 2 !== 600 || 40 / 2 * 5 !== 100
    || 120 / 10 * 5 !== 60 || entero(30 / 7) || 400 / 25 !== 16 || 216 / 6 !== 36 || 24 / 4 * 5 !== 30 || 3 * 8 / 2 + 2 * 8 / 4 !== 16
    || 30 / 5 * 3 !== 18) throw new Error('ejemplos de la idea 3');
  const tarjeta = (p, q, u, abajo) => fig({ escena: 'etiquetas', tarjetas: [[{ t: `${p} ${u[0]}`, papel: 'dato' }, ' por cada ', { t: `${q} ${u[1]}`, papel: 'factor' }]].concat(abajo ? [[abajo]] : []) });
  const EJEMPLOS_PA = [
    ejemplo({ nivel: 1, titulo: 'Caramelos de dos sabores', caso: 'bolsa|3|4|4',
      enunciado: 'Una bolsa trae 3 caramelos de fresa por cada 4 de limón, y tiene 28 caramelos. ¿Cuántos son de fresa?',
      datos: [D_PARTES], figura: tarjeta(3, 4, ['de fresa', 'de limón'], 'Total: 28 caramelos'),
      solucion: [{ texto: 'El total tiene 3 + 4 = 7 partes; los de fresa son 3 partes.', ecuacion: [Kk, ' = 28 ÷ 7 = ', K('4'), SEP, '3 × ', K('4'), ' = ', F('12')] }],
      respuesta: [F('12 de fresa')] }),
    ejemplo({ nivel: 1, titulo: 'Llamas y alpacas', caso: 'rebano|3|5|5',
      enunciado: 'En un rebaño hay 3 llamas por cada 5 alpacas, y son 40 animales. ¿Cuántas alpacas hay?',
      datos: [D_PARTES], figura: tarjeta(3, 5, ['llamas', 'alpacas'], 'Total: 40 animales'),
      solucion: [{ texto: 'El total tiene 3 + 5 = 8 partes; las alpacas son 5 partes.', ecuacion: [Kk, ' = 40 ÷ 8 = ', K('5'), SEP, '5 × ', K('5'), ' = ', F('25')] }],
      respuesta: [F('25 alpacas')] }),
    ejemplo({ nivel: 1, titulo: 'Con la diferencia', caso: 'dif|7|4|3',
      enunciado: 'En una reunión hay 7 varones por cada 4 mujeres, y hay 9 varones más que mujeres. ¿Cuántos varones hay?',
      datos: [D_PARTES], figura: tarjeta(7, 4, ['varones', 'mujeres'], 'Varones − mujeres = 9'),
      solucion: [{ texto: 'La diferencia tiene 7 − 4 = 3 partes; los varones son 7 partes.', ecuacion: [Kk, ' = 9 ÷ 3 = ', K('3'), SEP, '7 × ', K('3'), ' = ', F('21')] }],
      respuesta: [F('21 varones')] }),
    ejemplo({ nivel: 1, titulo: 'Qué fracción del total', caso: 'frac|3|2',
      enunciado: 'En un salón hay 3 chicas por cada 2 chicos. ¿Qué fracción del salón son chicas?',
      datos: [D_PARTES],
      solucion: [{ texto: 'De cada 3 + 2 = 5 alumnos, 3 son chicas: la razón compara las dos clases, la fracción compara con el total.', ecuacion: [fr('3', '3 + 2'), ' = ', fr(F('3'), F('5'))] }],
      respuesta: [F('3/5')] }),
    ejemplo({ nivel: 1, titulo: 'Con una de las dos', caso: 'una|4|9|4',
      enunciado: 'Dos números a y b están en razón 4 a 9, y b = 36. ¿Cuánto vale a?',
      datos: [D_PARTES],
      solucion: [{ texto: 'b tiene 9 partes: cada parte vale 36 ÷ 9. a tiene 4 partes.', ecuacion: [Kk, ' = 36 ÷ 9 = ', K('4'), SEP, a, ' = 4 × ', K('4'), ' = ', F('16')] }],
      respuesta: [a, ' = ', F('16')] }),
    ejemplo({ nivel: 2, titulo: 'Quinua y arroz', caso: 'kg|2|3',
      enunciado: 'Una bolsa de 1,5 kg mezcla quinua y arroz en razón 2 a 3, por peso. ¿Cuántos gramos de quinua tiene?',
      datos: ['1 kg = 1000 g', D_PARTES], figura: tarjeta(2, 3, ['de quinua', 'de arroz'], 'Bolsa: 1,5 kg'),
      solucion: [{ texto: 'En gramos, la bolsa tiene 1500 g, repartidos en 2 + 3 = 5 partes.', ecuacion: [Kk, ' = 1500 ÷ 5 = ', K('300'), ' g'] },
        { texto: 'La quinua tiene 2 partes.', ecuacion: ['2 × ', K('300'), ' = ', F('600 g')] }],
      respuesta: [F('600 g de quinua')] }),
    ejemplo({ nivel: 2, titulo: 'Ahorros de dos hermanos', caso: 'ahorro|5|3',
      enunciado: 'Ana y Beto ahorran en razón 5 a 3, y Ana tiene S/ 40 más que Beto. ¿Cuánto ahorró Ana?',
      datos: [D_PARTES],
      solucion: [{ texto: 'La diferencia, S/ 40, tiene 5 − 3 = 2 partes.', ecuacion: [Kk, ' = 40 ÷ 2 = ', K('20')] },
        { texto: 'Ana tiene 5 partes.', ecuacion: ['5 × ', K('20'), ' = ', F('100')] }],
      respuesta: [F('S/ 100')] }),
    ejemplo({ nivel: 2, titulo: 'Tres clases', caso: 'tres|2|3|5',
      enunciado: 'En una feria se vendieron 120 entradas de tres precios, en razón 2 a 3 a 5. ¿Cuántas fueron del tercer precio?',
      datos: ['Si a : b : c = 2 : 3 : 5, entonces a/2 = b/3 = c/5 = k.'],
      solucion: [{ texto: 'Las tres clases juntas tienen 2 + 3 + 5 = 10 partes.', ecuacion: [Kk, ' = 120 ÷ 10 = ', K('12')] },
        { texto: 'La tercera tiene 5 partes.', ecuacion: ['5 × ', K('12'), ' = ', F('60')] }],
      respuesta: [F('60 entradas')] }),
    ejemplo({ nivel: 2, titulo: 'De fracción a razón', caso: 'fr2|2|5',
      enunciado: 'En un grupo, 2/5 son chicas y el resto, chicos. ¿Cuál es la razón de chicas a chicos?',
      datos: ['Una razón compara las dos clases; una fracción compara con el total.'],
      solucion: [{ texto: 'De cada 5 personas, 2 son chicas y 5 − 2 = 3 son chicos.', ecuacion: [fr(O('2'), I('3'))] }],
      respuesta: [F('2 a 3')] }),
    ejemplo({ nivel: 2, titulo: 'Un total que no cuadra', caso: 'no|3|4|30',
      enunciado: 'Un docente dice que su salón tiene 30 alumnos, con 3 chicas por cada 4 chicos. ¿Cuántas chicas hay?',
      datos: [D_PARTES],
      solucion: [{ texto: 'El total tendría 3 + 4 = 7 partes iguales.', ecuacion: ['30 ÷ 7 ≈ 4,29'] },
        { texto: 'Cada parte no sale entera, y no hay medias personas: con esa razón el salón no puede tener 30 alumnos.' }],
      respuesta: [F('No cuadra: 30 no se reparte en 7 partes')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Suma de cuadrados', caso: 'pot|3|4|4',
      enunciado: 'Dos números están en razón 3 a 4, y la suma de sus cuadrados es 400. ¿Cuánto suman los dos números?',
      datos: [D_PARTES, 'El cuadrado de un número es ese número por sí mismo.'],
      alternativas: ['16', '28', '20', '112', '400/7'], correcta: '28',
      solucion: [{ texto: 'Los números son 3k y 4k; sus cuadrados suman 9 + 16 = 25 veces k por k.', ecuacion: [Kk, ' × ', Kk, ' = 400 ÷ 25 = 16', SEP, Kk, ' = ', K('4')] },
        { texto: 'Los números son 12 y 16.', ecuacion: ['12 + 16 = ', F('28')] }],
      explica: '**A** da k por k; **C** saca la raíz de 400, como si 400 fuera la suma por sí misma; **D** suma las partes con k por k en vez de k (7 × 16), y **E** reparte 400 entre 7 partes.',
      respuesta: [{ negrita: 'B' }, ', ', F('28')] }),
    ejemplo({ nivel: 3, titulo: 'Con el producto', caso: 'pot|2|3|6',
      enunciado: 'Dos números están en razón 2 a 3, y su producto es 216. ¿Cuál es el mayor?',
      datos: [D_PARTES],
      alternativas: ['36', '12', '72', '18', '108'], correcta: '18',
      solucion: [{ texto: 'Los números son 2k y 3k; su producto es 6 veces k por k.', ecuacion: [Kk, ' × ', Kk, ' = 216 ÷ 6 = 36', SEP, Kk, ' = ', K('6')] },
        { texto: 'El mayor tiene 3 partes.', ecuacion: ['3 × ', K('6'), ' = ', F('18')] }],
      explica: '**A** da k por k; **B** da el menor; **C** reparte 216 entre 3 partes, y **E** reparte 216 entre 2.',
      respuesta: [{ negrita: 'D' }, ', ', F('18')] }),
    ejemplo({ nivel: 3, titulo: 'Suma contra diferencia', caso: 'sd|5|2|6',
      enunciado: 'Dos números están en razón 5 a 2, y su suma excede a su diferencia en 24. ¿Cuál es el mayor?',
      datos: [D_PARTES],
      alternativas: ['30', '12', '24', '42', '60'], correcta: '30',
      solucion: [{ texto: 'La suma tiene 5 + 2 = 7 partes y la diferencia, 5 − 2 = 3. Una excede a la otra en 4 partes.', ecuacion: [Kk, ' = 24 ÷ 4 = ', K('6')] },
        { texto: 'El mayor tiene 5 partes.', ecuacion: ['5 × ', K('6'), ' = ', F('30')] }],
      explica: '**B** da el menor; **C** toma 24 como el mayor; **D** da la suma, y **E** divide 24 entre 2 partes.',
      respuesta: [{ negrita: 'A' }, ', ', F('30')] }),
    ejemplo({ nivel: 3, titulo: 'Los que usan lentes', caso: 'lentes|3|2|8',
      enunciado: 'En un aula hay 3 chicos por cada 2 chicas. Usan lentes la mitad de los chicos y la cuarta parte de las chicas: 16 en total. ¿Cuántos alumnos tiene el aula?',
      datos: [D_PARTES],
      alternativas: ['16', '32', '24', '80', '40'], correcta: '40',
      solucion: [{ texto: 'Chicos: 3k; chicas: 2k. Con lentes: la mitad de 3k y la cuarta parte de 2k, que juntas son 2k.', ecuacion: ['1,5 × ', Kk, ' + 0,5 × ', Kk, ' = 2 × ', Kk, ' = 16'] },
        { texto: 'Entonces k = 8, y el aula tiene 5 partes.', ecuacion: ['5 × ', K('8'), ' = ', F('40')] }],
      explica: '**A** da solo los que usan lentes; **B** duplica 16; **C** da solo los chicos, y **D** toma 16 como k.',
      respuesta: [{ negrita: 'E' }, ', ', F('40')] }),
    ejemplo({ nivel: 3, titulo: 'Tres números', caso: 'tresd|2|3|7',
      enunciado: 'Tres números a, b y c están en razón 2 a 3 a 7, y c − a = 30. ¿Cuánto vale b?',
      datos: ['Si a : b : c = 2 : 3 : 7, entonces a/2 = b/3 = c/7 = k.'],
      alternativas: ['6', '30', '18', '42', '10'], correcta: '18',
      solucion: [{ texto: 'c − a tiene 7 − 2 = 5 partes.', ecuacion: [Kk, ' = 30 ÷ 5 = ', K('6')] },
        { texto: 'b tiene 3 partes.', ecuacion: [b, ' = 3 × ', K('6'), ' = ', F('18')] }],
      explica: '**A** da k; **B** da c − a; **D** da c, y **E** divide 30 entre 3.',
      respuesta: [{ negrita: 'C' }, ', ', F('18')] }),
  ];
  partes.ejemplos = EJEMPLOS_PA;
  juntar('partes', EJEMPLOS_PA, ['utiles|2|3|6', 'utiles|2|5|5']);

  // ====================================================================================================================
  // ---------- Idea 4: serie de razones iguales ----------
  // Objeto de la primera pantalla: los ramos de la florería del mercado (arit-proporcion, escena «grupos»). Cambia: qué
  // ramos entran al arreglo. · Permanece: cada ramo tiene 2 rosas por cada 3 claveles. · Progresa: las rosas y los claveles
  // del arreglo. · Se reserva: juntar dos razones distintas con un término común (Predice). · Debe verse: sumando
  // antecedentes y consecuentes, la razón no cambia.
  const RAMOS = [[2, 3], [4, 6], [6, 9]];
  const ramos = v => {
    const en = [v.r1, v.r2, v.r3].map(Number), R = RAMOS.reduce((s0, x, i) => s0 + en[i] * x[0], 0), C = RAMOS.reduce((s0, x, i) => s0 + en[i] * x[1], 0);
    return fig({ escena: 'grupos', tam: 16, columnas: RAMOS.map((x, i) => ({ titulo: `Ramo ${i + 1}`, papel: en[i] ? undefined : 'tenue',
      filas: [{ icono: 'rosa', n: x[0], cap: 6, papel: 'dato' }, { icono: 'clavel', n: x[1], cap: 9, papel: 'factor' }] })),
    nota: R ? `En el arreglo: ${R} rosas y ${C} claveles` : 'El arreglo está vacío' });
  };
  const cartas = (filas, desde) => fig({ escena: 'etiquetas', tarjetas: filas, desde });
  const T_RC = [{ icono: 'rosa', t: '2 rosas', papel: 'dato' }, ' por cada ', { icono: 'clavel', t: '3 claveles', papel: 'factor' }];
  const T_CL = [{ icono: 'clavel', t: '6 claveles', papel: 'factor' }, ' por cada ', { icono: 'lirio', t: '5 lirios' }];
  const D_SERIE = 'Serie de razones iguales: varias razones que valen lo mismo, k.';
  const D_SUMA = 'En una serie de razones iguales, la suma de antecedentes entre la de consecuentes vale k.';
  const D_PROD = 'Con tres razones iguales a k, el producto de antecedentes entre el de consecuentes vale k³.';
  // Una serie con la suma de los antecedentes: a/p1 = b/p2 = c/p3 y a + b + c = S.
  function casoSerie(r, rangoK, idea = 'serie') {
    for (let i = 0; i < 400; i++) {
      const ps = [r.ent(2, 4), r.ent(2, 6), r.ent(3, 9)], k = r.ent(rangoK[0], rangoK[1]), j = r.ent(0, 2);
      if (new Set(ps).size < 3 || usado(idea, `s|${ps.join('|')}|${k}`)) continue;
      const S = ps.reduce((x, y) => x + y, 0) * k;
      return { ps, k, j, S, x: ps[j] * k, P: ps.reduce((x, y) => x + y, 0) };
    }
    throw new Error('casoSerie');
  }
  const NOM3 = ['a', 'b', 'c'];
  // En una serie a/p1 = b/p2 = c/p3, las tres letras son antecedentes (naranja) y los números, consecuentes (turquesa):
  // el color sigue al papel, como en el juego (lector en frío, 3 dic: b iba en turquesa y c sin color).
  const ecSerie = q => [fr(O('a'), I(q.ps[0])), ' = ', fr(O('b'), I(q.ps[1])), ' = ', fr(O('c'), I(q.ps[2]))];
  // Con el producto: a/p1 = b/p2 = c/p3 y a × b × c = M.
  function casoProd(r, idea = 'serie') {
    for (let i = 0; i < 400; i++) {
      const ps = [r.ent(2, 3), r.ent(2, 5), r.ent(3, 7)], k = r.ent(2, 4), j = r.ent(0, 2);
      if (new Set(ps).size < 3 || usado(idea, `p|${ps.join('|')}|${k}`)) continue;
      const Pp = ps[0] * ps[1] * ps[2];
      return { ps, k, j, Pp, M: Pp * k * k * k, x: ps[j] * k };
    }
    throw new Error('casoProd');
  }
  // Razones encadenadas: a : b = p : q y b : c = s : t; se da el total y se pide una.
  function casoCadena(r, rangoK, idea = 'serie') {
    for (let i = 0; i < 400; i++) {
      const p = r.ent(1, 5), q = r.ent(2, 6), s = r.ent(2, 6), t = r.ent(1, 7), k = r.ent(rangoK[0], rangoK[1]), j = r.ent(0, 2);
      if (p === q || s === t || q === s || mcd(p, q) !== 1 || mcd(s, t) !== 1) continue;
      const m = q * s / mcd(q, s), A = p * m / q, B = m, C = t * m / s;   // la b común: el mcm de q y s
      const N = (A + B + C) * k;
      if (N > 200 || usado(idea, `c|${p}|${q}|${s}|${t}|${k}`)) continue;
      return { p, q, s, t, A, B, C, k, N, j, x: [A, B, C][j] * k };
    }
    throw new Error('casoCadena');
  }
  const enunCadena = q => ['Tres números cumplen que ', a, ' es a ', b, ` como ${q.p} es a ${q.q}, y `, b, ' es a c ', `como ${q.s} es a ${q.t}. Si `, a, ' + ', b, ` + c = ${q.N}, ¿cuánto vale ${NOM3[q.j]}?`];
  function opcionesCadena(q) {
    const sinIgualar = [q.p, q.q, q.t], Ps = sinIgualar.reduce((x, y) => x + y, 0), P = q.A + q.B + q.C;
    return opciones(q.x, [
      { id: 'cad', valor: q.N / Ps * sinIgualar[q.j], error: 'RP-CAD', siFuera: `Repartir en partes está bien, pero ${q.p} : ${q.q} : ${q.t} junta las razones sin igualar b: en una b tiene ${q.q} partes y en la otra, ${q.s}.` },
      { id: 'k', valor: q.k, error: 'AT-CONSTANTE', siFuera: `${q.k} es lo que vale cada parte; ${NOM3[q.j]} tiene ${[q.A, q.B, q.C][q.j]} partes.` },
      { id: 'otro', valor: [q.A, q.B, q.C][(q.j + 1) % 3] * q.k, error: 'AT-CUAL', siFuera: `La cuenta está bien, pero ese es ${NOM3[(q.j + 1) % 3]}; piden ${NOM3[q.j]}.` },
      { id: 'igual', valor: q.N / 3, error: 'AT-REPARTE-IGUAL', siFuera: 'Repartir el total en tres partes iguales no usa las razones.' },
    ], f0, 4, { enteros: true });
  }
  const serie = {
    id: 'serie',
    titulo: 'Serie de razones iguales',
    pregunta: '¿Qué pasa al juntar varias razones iguales?',
    temas: ['Serie de razones geométricas equivalentes'],
    pieza: PZ,
    aprendizaje: 'Si varias razones valen lo mismo, la suma de antecedentes entre la de consecuentes también; dos razones con un término común se juntan igualándolo.',
    actividad: 'Juntar ramos de flores de la misma razón en un arreglo y comparar.',
    // Lee: los ramos, la serie, antecedentes y consecuentes. No dice qué pasa al sumar ni cómo juntar dos razones con un
    // término común (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Los ramos de la florería', texto: 'En la florería del mercado, cada ramo lleva 2 rosas por cada 3 claveles. Hay ramos de 5 flores, de 10 y de 15, pero todos se ven igual de rosados.',
          pieza: PZ, dibujo: ramos({ r1: 1, r2: 1, r3: 1 }) },
        { titulo: 'Una serie de razones', texto: 'Las razones de los tres ramos valen lo mismo y se escriben seguidas: es una serie de razones iguales. Los números de arriba son los antecedentes; los de abajo, los consecuentes.',
          ecuacion: [fr(O('2'), I('3')), ' = ', fr(O('4'), I('6')), ' = ', fr(O('6'), I('9'))] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige qué ramos entran en un arreglo grande. Compara todas las rosas del arreglo con todos sus claveles.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La florería junta ramos enteros en un arreglo grande. Elige qué ramos entran y compara las rosas con los claveles.',
      mision: {
        texto: 'Arma un arreglo con 10 rosas usando ramos enteros.',
        logrado: v => 2 * v.r1 + 4 * v.r2 + 6 * v.r3 === 10,
        bien: ['Listo: los ramos 2 y 3 dan 10 rosas y 15 claveles: 2 por cada 3.'],
        pista: 'Cuenta las rosas de cada ramo: 2, 4 y 6.',
      },
      voz: 'Junta ramos y divide rosas entre claveles.',
      leyenda: [
        { s: 'rosa', t: 'en naranja: los antecedentes' },
        { s: 'clavel', t: 'en turquesa: los consecuentes' },
      ],
      controles: [
        { id: 'r1', etiqueta: 'Ramo 1', inicio: 1, opciones: [{ valor: 0, texto: 'Fuera' }, { valor: 1, texto: 'Dentro' }] },
        { id: 'r2', etiqueta: 'Ramo 2', opciones: [{ valor: 0, texto: 'Fuera' }, { valor: 1, texto: 'Dentro' }] },
        { id: 'r3', etiqueta: 'Ramo 3', opciones: [{ valor: 0, texto: 'Fuera' }, { valor: 1, texto: 'Dentro' }] },
      ],
      dibujo: v => ramos(v),
      lectura: v => { const en = [v.r1, v.r2, v.r3].map(Number), R = 2 * en[0] + 4 * en[1] + 6 * en[2], C = 3 * en[0] + 6 * en[1] + 9 * en[2];
        return R ? [O(R), ' rosas y ', I(C), ` claveles: ${R} ÷ ${C} = `, K(frT(R, C))] : ['Pon al menos un ramo en el arreglo.']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otra florería, cada arreglo lleva 2 rosas por cada 3 claveles, y 6 claveles por cada 5 lirios. ¿Cuál es el arreglo más pequeño que cumple las dos cosas?',
      voz: 'Mira qué flor aparece en las dos comparaciones.',
      opciones: [
        { id: 'c', texto: '4 rosas, 6 claveles y 5 lirios', correcta: true },
        { id: 'cad', texto: '2 rosas, 3 claveles y 5 lirios', error: 'RP-CAD', siFuera: 'Juntar las dos razones está bien, pero 3 claveles no van con 5 lirios: la segunda dice 6 claveles por cada 5 lirios. Antes hay que igualar los claveles.' },
        { id: 'uno', texto: '2 rosas, 6 claveles y 5 lirios', error: 'RP-UNO', siFuera: 'Llevar los claveles a 6 está bien, pero al duplicar los claveles también hay que duplicar las rosas: si no, ya no son 2 por cada 3.' },
        { id: 'ord', texto: '5 rosas, 6 claveles y 4 lirios', error: 'RP-ORD', siFuera: 'Los números 4, 6 y 5 están bien, pero quedaron cambiados: las 4 son rosas y los 5 son lirios.' },
      ],
      dibujo: cartas([T_RC, T_CL]),
      revelar: fig({ escena: 'grupos', tam: 18, columnas: [{ titulo: 'El arreglo más pequeño', filas: [{ icono: 'rosa', n: 4, papel: 'dato', rotulo: '4 rosas' }, { icono: 'clavel', n: 6, papel: 'factor', rotulo: '6 claveles' }, { icono: 'lirio', n: 5, rotulo: '5 lirios' }] }], nota: [{ t: '4 : 6 : 5', papel: 'seguro' }] }),
      coincide: 'Coincide: 4 por 6 es lo mismo que 2 por 3, y 6 claveles van con 5 lirios.',
      noCoincide: 'Revisemos: los claveles son 3 en una razón y 6 en la otra; hay que igualarlos.',
    },
    mira: {
      haz: ['Iguala los claveles', 'Escribe las tres juntas', 'Comprueba cada razón', 'Vuelve a los tres ramos', 'Multiplica las tres razones'],
      pieza: PZ,
      datos: cartas([T_RC, T_CL, [{ icono: 'rosa', t: '4 rosas', papel: 'dato' }, ' por cada ', { icono: 'clavel', t: '6 claveles', papel: 'factor' }],
        [{ icono: 'rosa', t: '4', papel: 'dato' }, ' : ', { icono: 'clavel', t: '6', papel: 'factor' }, ' : ', { icono: 'lirio', t: '5' }]], [0, 0, 1, 2]).datos,
      voz: 'Primero se iguala la flor que se repite.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las dos razones comparten los claveles: en una son 3 y en la otra, 6. Así no se pueden juntar todavía.', ecuacion: [fr(O('2'), I('3')), '   y   ', fr(I('6'), '5')] },
        { estado: { corte: 1 }, texto: 'La primera razón se multiplica por 2 arriba y abajo. No cambia, y ahora tiene 6 claveles.', ecuacion: [fr(O('2'), I('3')), ' = ', fr(O('4'), I('6'))] },
        { estado: { corte: 2 }, texto: 'Con los claveles iguales, las dos razones se escriben juntas: rosas, claveles y lirios.', ecuacion: [O('4'), ' : ', I('6'), ' : 5'] },
        { estado: { corte: 2 }, texto: 'Comprueba cada razón por separado: 4 por 6 es lo mismo que 2 por 3, y 6 por 5 es la segunda.', ecuacion: [fr(O('4'), I('6')), ' = ', fr(O('2'), I('3')), '   y   ', fr(I('6'), '5')] },
        { estado: { corte: 2 }, texto: 'Vuelve a la serie de los ramos, 2/3 = 4/6 = 6/9. Restar antecedentes y consecuentes también da el mismo valor.', ecuacion: [fr([O('6'), ' − ', O('2')], [I('9'), ' − ', I('3')]), ' = ', fr('4', '6'), ' = ', K('2/3')] },
        { estado: { corte: 2 }, texto: 'Y multiplicar los tres antecedentes y los tres consecuentes da el valor tres veces por sí mismo: 2/3 × 2/3 × 2/3.', ecuacion: [fr([O('2'), ' × ', O('4'), ' × ', O('6')], [I('3'), ' × ', I('6'), ' × ', I('9')]), ' = ', fr('48', '162'), ' = ', K('8/27')] },
      ],
    },
    regla: {
      texto: 'Varias razones que valen lo mismo, k, forman una serie de razones iguales. La suma de los antecedentes entre la de los consecuentes también vale k, y lo mismo sus diferencias. Con tres razones, el producto de los antecedentes entre el de los consecuentes vale k³. Dos razones con un término común se juntan igualando ese término.',
      ecuacion: [fr(a, b), ' = ', fr(c, d), ' = ', fr(e, f), ' = ', Kk, SEP,
        fr([a, ' + ', c, ' + ', e], [b, ' + ', d, ' + ', f]), ' = ', Kk, SEP,
        fr([a, ' × ', c, ' × ', e], [b, ' × ', d, ' × ', f]), ' = ', { sup: [Kk, '3'] }, SEP,
        fr([O('2'), ' + ', O('4'), ' + ', O('6')], [I('3'), ' + ', I('6'), ' + ', I('9')]), ' = ', fr('12', '18'), ' = ', K('2/3')],
      condicion: 'ningún consecuente es cero, ni su suma. Para juntar dos razones con un término común, ese término tiene que quedar con el mismo número en las dos.',
      voz: 'Juntar razones iguales no cambia la razón.',
      dibujo: ramos({ r1: 1, r2: 1, r3: 1 }),
    },
    // En el mundo (4k): el tipo de cambio cruzado. Dos razones con un término común (el dólar) se juntan en una. Sin los
    // números de la Predice (2, 3, 6, 5).
    mundo: {
      hecho: 'Muchos precios entre monedas se calculan pasando por el dólar',
      parrafos: [
        'En los mercados de divisas, el dólar es la moneda que más se compra y se vende. Por eso, el precio entre dos monedas que se cambian poco entre sí suele calcularse pasando por el dólar: se llama tipo de cambio cruzado.',
        ['Son dos razones con un término común, el dólar, que se juntan. El 13 de noviembre de 2026, el Banco Central de Reserva del Perú registró el dólar a unos 3,40 soles. Si un euro valiera 1,15 dólares (número de ejemplo):',
          { linea: ['1 euro = 1,15 dólares = 1,15 × 3,4 soles = 3,91 soles'] },
          'Así no hace falta conocer aparte el precio de cada par de monedas.'],
      ],
      pregunta: {
        texto: 'Con el dólar a 3,4 soles y un peso mexicano a 0,05 dólares (un número redondo de ejemplo), ¿cuántos soles vale un peso mexicano?',
        opciones: [
          { id: 'c', texto: '0,17 soles', correcta: true },
          { id: 'ser', texto: '3,45 soles', error: 'RP-SER', siFuera: 'Usar las dos razones está bien, pero sumarlas no las junta: el dólar se cancela al multiplicar, no al sumar.' },
          { id: 'ord', texto: '68 soles', error: 'RP-ORD', siFuera: 'Pasar por el dólar está bien, pero 3,4 ÷ 0,05 pone la razón al revés: un peso vale mucho menos que un sol.' },
        ],
        porque: 'Un peso vale 0,05 dólares y cada dólar, 3,4 soles: 0,05 × 3,4 = 0,17 soles. El dólar, término común, se cancela.',
      },
      // Auditoría (3 dic): el dato real es el del BCRP; el euro a 1,15 dólares y el peso a 0,05 dólares son de ejemplo y el
      // texto lo dice. El dólar como moneda más negociada: Banco de Pagos Internacionales, encuesta trienal de divisas.
      fuente: 'BCRP, serie PD04638PD (interbancario, venta): S/ 3,401 por dólar el 13 nov 2026; BPI, encuesta trienal de divisas.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoProd(r);
          return {
            enunciado: ['Se cumple ', ...ecSerie(q), ` y a × b × c = ${q.M}. ¿Cuánto vale ${NOM3[q.j]}?`],
            datos: [D_PROD, 'k³ = k × k × k'],
            pasos: [
              { tipo: 'pide', texto: `Piden ${NOM3[q.j]}, que va sobre ${q.ps[q.j]}.` },
              { tipo: 'datos', texto: `Las tres razones valen lo mismo, k, y el producto de los antecedentes es ${q.M}.` },
              { tipo: 'regla', texto: 'El producto de los antecedentes entre el de los consecuentes es k por k por k.', ecuacion: [fr('a × b × c', `${q.ps[0]} × ${q.ps[1]} × ${q.ps[2]}`), ' = ', { sup: [Kk, '3'] }] },
              { tipo: 'cuentas', texto: `Divido entre ${q.Pp} y busco el número que, tres veces por sí mismo, da eso.`, ecuacion: [{ sup: [Kk, '3'] }, ` = ${q.M} ÷ ${q.Pp} = ${q.k ** 3}`, SEP, Kk, ' = ', K(q.k), SEP, `${NOM3[q.j]} = ${q.ps[q.j]} × ${q.k} = `, F(q.x)] },
              { tipo: 'sentido', texto: `Comprueba: ${q.ps.map(x => x * q.k).join(' × ')} = ${q.M}.` },
            ],
            respuesta: [`${NOM3[q.j]} = `, F(q.x)],
          };
        }
        if (tipo === 2) {
          const q = casoCadena(r, [2, 3]);
          return {
            enunciado: enunCadena(q),
            datos: ['Si a : b : c = m : n : p, entonces a/m = b/n = c/p = k.'],
            pasos: [
              { tipo: 'pide', texto: `Piden ${NOM3[q.j]}, en una cadena de dos razones que comparten b.` },
              { tipo: 'datos', texto: `En la primera razón b tiene ${q.q} partes; en la segunda, ${q.s}. Los tres suman ${q.N}.` },
              { tipo: 'regla', texto: `Se iguala b: el menor número que es múltiplo de ${q.q} y de ${q.s} es ${q.B}. Cada razón se multiplica para llegar a él.`, ecuacion: [`a : b : c = ${q.A} : ${q.B} : ${q.C}`] },
              { tipo: 'cuentas', texto: `Las tres juntas tienen ${q.A} + ${q.B} + ${q.C} = ${q.A + q.B + q.C} partes.`, ecuacion: [Kk, ` = ${q.N} ÷ ${q.A + q.B + q.C} = `, K(q.k), SEP, `${NOM3[q.j]} = ${[q.A, q.B, q.C][q.j]} × ${q.k} = `, F(q.x)] },
              { tipo: 'sentido', texto: `Comprueba: ${q.A * q.k}/${q.B * q.k} se simplifica a ${frT(q.p, q.q)} y ${q.B * q.k}/${q.C * q.k}, a ${frT(q.s, q.t)}.` },
            ],
            respuesta: [`${NOM3[q.j]} = `, F(q.x)],
          };
        }
        const q = casoSerie(r, [6, 9]);
        return {
          enunciado: ['Se cumple ', ...ecSerie(q), ` y a + b + c = ${q.S}. ¿Cuánto vale ${NOM3[q.j]}?`],
          datos: [D_SERIE, D_SUMA],
          pasos: [
            { tipo: 'pide', texto: `Piden ${NOM3[q.j]}, el antecedente que va sobre ${q.ps[q.j]}.` },
            { tipo: 'datos', texto: `Las tres razones valen lo mismo y los antecedentes suman ${q.S}. Los consecuentes son ${q.ps.join(', ')}.` },
            { tipo: 'regla', texto: 'La suma de los antecedentes entre la suma de los consecuentes da el mismo valor k.', ecuacion: [fr('a + b + c', `${q.ps[0]} + ${q.ps[1]} + ${q.ps[2]}`), ' = ', Kk] },
            { tipo: 'cuentas', texto: `Los consecuentes suman ${q.P}. Hallo k y lo multiplico por ${q.ps[q.j]}.`, ecuacion: [Kk, ` = ${q.S} ÷ ${q.P} = `, K(q.k), SEP, `${NOM3[q.j]} = ${q.ps[q.j]} × ${q.k} = `, F(q.x)] },
            { tipo: 'sentido', texto: `Comprueba: los antecedentes son ${q.ps.map(x => x * q.k).join(', ')} y suman ${q.S}.` },
          ],
          respuesta: [`${NOM3[q.j]} = `, F(q.x)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 serie con la suma · 1 serie con el producto (nivel examen) · 2 razones
    // encadenadas con el total (nivel examen, San Marcos 2023-II).
    ahoraTu: {
      pieza: PZ,
      voz: 'Junta antecedentes con antecedentes y consecuentes con consecuentes.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoProd(r), q => opciones(q.x, [
            { id: 'sinraiz', valor: q.ps[q.j] * q.k ** 3, error: 'RP-RAIZ', siFuera: `Dividir ${q.M} entre ${q.Pp} está bien, pero eso es k × k × k, no k: falta buscar el número que, tres veces por sí mismo, da ${q.k ** 3}.` },
            { id: 'tot', valor: q.M / (q.ps[0] + q.ps[1] + q.ps[2]), error: 'RP-TOT', siFuera: 'Un producto no se reparte como una suma: el producto de los antecedentes va con el producto de los consecuentes.' },
            { id: 'k', valor: q.k, error: 'AT-CONSTANTE', siFuera: `${q.k} es k; ${NOM3[q.j]} vale ${q.ps[q.j]} ${(q.ps[q.j]) === 1 ? 'vez' : 'veces'} k.` },
            { id: 'cubo', valor: q.k ** 3, error: 'RP-RAIZ', siFuera: `${q.k ** 3} es k × k × k. Falta sacar k y multiplicarlo por ${q.ps[q.j]}.` },
          ], f0, 4, { enteros: true }));
          return { pregunta: ['Se cumple ', ...ecSerie(q), ` y a × b × c = ${q.M}. ¿Cuánto vale ${NOM3[q.j]}?`], datos: [D_PROD, 'k³ = k × k × k'], opciones: ops,
            solucion: { texto: `El producto de los antecedentes es ${q.Pp} ${(q.Pp) === 1 ? 'vez' : 'veces'} k por k por k.`, ecuacion: [{ sup: [Kk, '3'] }, ` = ${q.M} ÷ ${q.Pp} = ${q.k ** 3}`, SEP, Kk, ' = ', K(q.k), SEP, `${NOM3[q.j]} = `, F(q.x)] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoCadena(r, [4, 9]), opcionesCadena);
          return { pregunta: enunCadena(q), datos: ['Si a : b : c = m : n : p, entonces a/m = b/n = c/p = k.'], opciones: ops,
            solucion: { texto: `Se iguala b en ${q.B}: a : b : c = ${q.A} : ${q.B} : ${q.C}.`, ecuacion: [Kk, ` = ${q.N} ÷ ${q.A + q.B + q.C} = `, K(q.k), SEP, `${NOM3[q.j]} = `, F(q.x)] } };
        }
        const { c: q, ops } = conOpciones(() => casoSerie(r, [2, 5]), q => opciones(q.x, [
          { id: 'tot', valor: q.S / q.ps[q.j], error: 'RP-TOT', siFuera: `Dividir la suma está bien, pero entre la suma de los consecuentes, ${q.P}, no solo entre ${q.ps[q.j]}.` },
          { id: 'igual', valor: q.S / 3, error: 'AT-REPARTE-IGUAL', siFuera: 'Repartir en tres partes iguales no usa las razones.' },
          { id: 'k', valor: q.k, error: 'AT-CONSTANTE', siFuera: `${q.k} es k, lo que vale cada razón; ${NOM3[q.j]} vale ${q.ps[q.j]} ${(q.ps[q.j]) === 1 ? 'vez' : 'veces'} k.` },
          { id: 'ser', valor: q.S / q.P * 3, error: 'RP-SER', siFuera: `k está bien hallado, pero no se suman las tres razones: ${NOM3[q.j]} es ${q.ps[q.j]} ${(q.ps[q.j]) === 1 ? 'vez' : 'veces'} k.` },
        ], f0, 4, { enteros: true }));
        return { pregunta: ['Se cumple ', ...ecSerie(q), ` y a + b + c = ${q.S}. ¿Cuánto vale ${NOM3[q.j]}?`], datos: [D_SERIE, D_SUMA], opciones: ops,
          solucion: { texto: `Los consecuentes suman ${q.P}.`, ecuacion: [Kk, ` = ${q.S} ÷ ${q.P} = `, K(q.k), SEP, `${NOM3[q.j]} = ${q.ps[q.j]} × ${q.k} = `, F(q.x)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Serie de razones iguales» ----------
  // Comprobados al cargar y aparte en scratchpad e12/aritmetica/cuentas.py:
  // 1 → 10 · 2 → 3/4 · 3 → 36 · 4 → 20 · 5 → 1 : 2 : 3 · 6 → 8 : 12 : 15 · 7 → 3/2 · 8 → 45 · 9 → 96 · 10 → 18 ·
  // 11 → 20 (D) · 12 → 10 (B) · 13 → 7 a 12 (E) · 14 → 6 (A) · 15 → 25 (C).
  if (50 / 10 * 2 !== 10 || 18 / 24 !== 0.75 || 3 * 5 + 3 * 7 !== 36 || 20 / 5 * 5 !== 20 || 30 / 20 !== 1.5 || 75 / 5 * 3 !== 45 || 16 * 6 !== 96
    || 20 / 10 * 9 !== 18 || 58 / 29 * 10 !== 20 || 840 / 105 !== 8 || 15 * 2 / 5 + 4 * 1 / 4 !== 7 || 15 * 3 / 5 + 4 * 3 / 4 !== 12
    || 8 * 36 / 48 !== 6 || 75 / 15 * 5 !== 25) throw new Error('ejemplos de la idea 4');
  const EJEMPLOS_SE = [
    ejemplo({ nivel: 1, titulo: 'Con la suma', caso: 's|2|3|5|5',
      enunciado: ['Se cumple ', fr(O('a'), I('2')), ' = ', fr(O('b'), I('3')), ' = ', fr(O('c'), I('5')), ' y a + b + c = 50. ¿Cuánto vale a?'],
      datos: [D_SERIE, D_SUMA],
      solucion: [{ texto: 'Los consecuentes suman 2 + 3 + 5 = 10.', ecuacion: [Kk, ' = 50 ÷ 10 = ', K('5'), SEP, a, ' = 2 × ', K('5'), ' = ', F('10')] }],
      respuesta: [a, ' = ', F('10')] }),
    ejemplo({ nivel: 1, titulo: 'Sumar arriba y abajo', caso: 'sum|3|4',
      enunciado: 'Las razones 3/4, 6/8 y 9/12 forman una serie. ¿Cuánto vale (3 + 6 + 9)/(4 + 8 + 12)?',
      datos: [D_SUMA],
      solucion: [{ texto: 'Las tres razones valen 3/4; la suma de antecedentes entre la de consecuentes vale lo mismo.', ecuacion: [fr('18', '24'), ' = ', K('3/4')] }],
      respuesta: [K('3/4')] }),
    ejemplo({ nivel: 1, titulo: 'El valor de la serie', caso: 'val|5|7|3',
      enunciado: ['Se cumple ', fr(O('a'), I('5')), ' = ', fr(O('b'), I('7')), ' = 3. ¿Cuánto vale a + b?'],
      datos: [D_SERIE],
      solucion: [{ texto: 'Cada antecedente es 3 veces su consecuente.', ecuacion: [a, ' = 15', SEP, O('b'), ' = 21', SEP, a, ' + ', O('b'), ' = ', F('36')] }],
      respuesta: [F('36')] }),
    ejemplo({ nivel: 1, titulo: 'Con la diferencia', caso: 'dif|3|5|8|4',
      enunciado: ['Se cumple ', fr(O('a'), I('3')), ' = ', fr(O('b'), I('5')), ' = ', fr(O('c'), I('8')), ' y c − a = 20. ¿Cuánto vale b?'],
      datos: [D_SERIE, 'En una serie de razones iguales, la diferencia de dos antecedentes entre la de sus consecuentes vale k.'],
      solucion: [{ texto: 'c − a es la diferencia de dos antecedentes; la de sus consecuentes es 8 − 3 = 5.', ecuacion: [Kk, ' = 20 ÷ 5 = ', K('4'), SEP, O('b'), ' = 5 × ', K('4'), ' = ', F('20')] }],
      respuesta: [O('b'), ' = ', F('20')] }),
    ejemplo({ nivel: 1, titulo: 'Ya están igualadas', caso: 'cad|1|2|2|3',
      enunciado: 'En un corral hay 1 pato por cada 2 gallinas, y 2 gallinas por cada 3 cuyes. ¿En qué razón están patos, gallinas y cuyes?',
      datos: ['Dos razones con un término común se juntan cuando ese término tiene el mismo número en las dos.'],
      solucion: [{ texto: 'Las gallinas ya tienen el mismo número, 2, en las dos razones: se juntan tal cual.', ecuacion: ['1 : 2 : 3'] }],
      respuesta: [F('1 : 2 : 3')] }),
    ejemplo({ nivel: 2, titulo: 'Igualar el término común', caso: 'cad|2|3|4|5',
      enunciado: 'Tres números cumplen que a es a b como 2 es a 3, y b es a c como 4 es a 5. ¿En qué razón están a, b y c?',
      datos: ['Dos razones con un término común se juntan cuando ese término tiene el mismo número en las dos.'],
      solucion: [{ texto: 'b tiene 3 en una razón y 4 en la otra; el menor múltiplo de los dos es 12.', ecuacion: [fr('2', '3'), ' = ', fr('8', '12'), SEP, fr('4', '5'), ' = ', fr('12', '15')] },
        { texto: 'Con b igualado, se escriben juntas.', ecuacion: [F('8 : 12 : 15')] }],
      respuesta: [F('8 : 12 : 15')] }),
    ejemplo({ nivel: 2, titulo: 'Hallar k', caso: 'k|4|6|10',
      enunciado: ['Se cumple ', fr(O('a'), I('4')), ' = ', fr(O('b'), I('6')), ' = ', fr(O('c'), I('10')), ' y a + b + c = 30. ¿Cuánto vale k?'],
      datos: [D_SERIE, D_SUMA],
      solucion: [{ texto: 'Los consecuentes suman 4 + 6 + 10 = 20.', ecuacion: [Kk, ' = ', fr('30', '20'), ' = ', K('3/2')] }],
      respuesta: [Kk, ' = ', K('3/2')] }),
    ejemplo({ nivel: 2, titulo: 'Cajas de galletas', caso: 'gall|3|2|75',
      enunciado: 'Tres cajas traen galletas de chocolate y de vainilla, cada una con 3 de chocolate por cada 2 de vainilla. Juntas tienen 75 galletas. ¿Cuántas son de chocolate?',
      datos: [D_SUMA],
      solucion: [{ texto: 'Al juntar las cajas la razón no cambia: 3 a 2. El total tiene 3 + 2 = 5 partes.', ecuacion: [Kk, ' = 75 ÷ 5 = ', K('15'), SEP, '3 × ', K('15'), ' = ', F('45')] }],
      respuesta: [F('45 de chocolate')] }),
    ejemplo({ nivel: 2, titulo: 'El producto', caso: 'prod|4|6',
      enunciado: ['Se cumple ', fr(O('a'), I('b')), ' = ', fr(O('c'), I('d')), ' = 4 y b × d = 6. ¿Cuánto vale a × c?'],
      datos: [D_SERIE, 'En una serie de dos razones, (a × c)/(b × d) = k × k.'],
      solucion: [{ texto: 'El producto de los antecedentes entre el de los consecuentes es 4 × 4 = 16.', ecuacion: [fr('a × c', '6'), ' = 16', SEP, 'a × c = ', F('96')] }],
      respuesta: [F('96')] }),
    ejemplo({ nivel: 2, titulo: 'Tres hermanos', caso: 'cad|3|4|6|5',
      enunciado: 'Las edades de Ana y Beto están en razón 3 a 4, y las de Beto y Caro, en razón 6 a 5. Caro tiene 20 años. ¿Cuántos años tiene Ana?',
      datos: ['Dos razones con un término común se juntan cuando ese término tiene el mismo número en las dos.'],
      solucion: [{ texto: 'Beto tiene 4 en una razón y 6 en la otra: se igualan en 12.', ecuacion: ['Ana : Beto : Caro = 9 : 12 : 10'] },
        { texto: 'Caro tiene 10 partes: cada parte vale 2.', ecuacion: [Kk, ' = 20 ÷ 10 = ', K('2'), SEP, '9 × ', K('2'), ' = ', F('18')] }],
      respuesta: [F('18 años')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, B, E, A, C.
    ejemplo({ nivel: 3, titulo: 'Cadena con diferencia', caso: 'cad|3|5|2|7',
      enunciado: 'Tres números cumplen que a es a b como 3 es a 5, y b es a c como 2 es a 7. Si c − a = 58, ¿cuánto vale b?',
      datos: ['Si a : b : c = m : n : p, entonces a/m = b/n = c/p = k.'],
      alternativas: ['29', '72,5', '58', '20', '10'], correcta: '20',
      solucion: [{ texto: 'b tiene 5 en una razón y 2 en la otra: se igualan en 10.', ecuacion: ['a : b : c = 6 : 10 : 35'] },
        { texto: 'c − a tiene 35 − 6 = 29 partes.', ecuacion: [Kk, ' = 58 ÷ 29 = ', K('2'), SEP, b, ' = 10 × ', K('2'), ' = ', F('20')] }],
      explica: '**A** da las partes de c − a; **B** junta sin igualar: con 3 : 5 : 7, c − a tiene 4 partes, k = 14,5 y b = 72,5; **C** copia la diferencia, y **E** da las partes de b.',
      respuesta: [{ negrita: 'D' }, ', ', F('20')] }),
    ejemplo({ nivel: 3, titulo: 'Tres razones y su producto', caso: 'p|3|5|7|2',
      enunciado: ['Se cumple ', fr(O('a'), I('3')), ' = ', fr(O('b'), I('5')), ' = ', fr(O('c'), I('7')), ' y a × b × c = 840. ¿Cuánto vale b?'],
      datos: [D_PROD, 'k³ = k × k × k'],
      alternativas: ['40', '10', '56', '8', '2'], correcta: '10',
      solucion: [{ texto: 'El producto de los antecedentes entre el de los consecuentes es k³.', ecuacion: [{ sup: [Kk, '3'] }, ' = 840 ÷ 105 = 8', SEP, Kk, ' = ', K('2')] },
        { texto: 'b es 5 veces k.', ecuacion: [O('b'), ' = 5 × ', K('2'), ' = ', F('10')] }],
      explica: '**A** toma k³ como k; **C** reparte 840 entre 15; **D** da k³, y **E** da k.',
      respuesta: [{ negrita: 'B' }, ', ', F('10')] }),
    ejemplo({ nivel: 3, titulo: 'Dos jarras que se juntan', caso: 'mezcla|15|4',
      enunciado: 'La jarra A tiene jugo y agua en razón 2 a 3, y la B, en razón 1 a 3. En una olla se echan 15 vasos de A y 4 de B. ¿En qué razón quedan jugo y agua?',
      datos: ['Una mezcla en razón p a q reparte su volumen en p + q partes iguales.'],
      alternativas: ['1 a 2', '1 a 1', '2 a 3', '7 a 19', '7 a 12'], correcta: '7 a 12',
      solucion: [{ texto: '15 vasos de A en 5 partes: 6 vasos de jugo y 9 de agua. 4 vasos de B en 4 partes: 1 de jugo y 3 de agua.', ecuacion: ['6 + 1 = 7', SEP, '9 + 3 = 12'] },
        { texto: 'Se juntan los vasos, no las razones: jugo 7 y agua 12.', ecuacion: [fr(O('7'), I('12'))] }],
      explica: '**A** suma los términos de las razones sin mirar los litros; **B** suma las razones; **C** mira solo la jarra A, y **D** compara el jugo con el total, 19 vasos.',
      respuesta: [{ negrita: 'E' }, ', ', F('7 a 12')] }),
    ejemplo({ nivel: 3, titulo: 'Sumas dadas', caso: 'sumas|36|48|8',
      enunciado: ['Se cumple ', fr(O('a'), I('b')), ' = ', fr(O('c'), I('d')), ' = ', fr(O('e'), I('f')), '. Si a + c + e = 36, b + d + f = 48 y b = 8, ¿cuánto vale a?'],
      datos: [D_SERIE, D_SUMA],
      alternativas: ['6', '12', '32/3', '4', '28'], correcta: '6',
      solucion: [{ texto: 'La suma de antecedentes entre la de consecuentes da k.', ecuacion: [Kk, ' = ', fr('36', '48'), ' = ', K('3/4')] },
        { texto: 'a es k veces b.', ecuacion: [a, ' = ', fr('3', '4'), ' × 8 = ', F('6')] }],
      explica: '**B** reparte 36 en tres; **C** usa k al revés (4/3 × 8); **D** resta 48 − 36 − 8, y **E** resta 36 − 8.',
      respuesta: [{ negrita: 'A' }, ', ', F('6')] }),
    ejemplo({ nivel: 3, titulo: 'Chompas, chalinas y gorros', caso: 'cad|3|2|4|5',
      enunciado: 'En una feria artesanal hay 3 chompas por cada 2 chalinas, y 4 chalinas por cada 5 gorros. Entre las tres prendas hay 75. ¿Cuántos gorros hay?',
      datos: ['Dos razones con un término común se juntan cuando ese término tiene el mismo número en las dos.'],
      alternativas: ['37,5', '5', '25', '15', '30'], correcta: '25',
      solucion: [{ texto: 'Las chalinas tienen 2 en una razón y 4 en la otra: se igualan en 4.', ecuacion: ['6 : 4 : 5'] },
        { texto: 'Las tres juntas tienen 15 partes.', ecuacion: [Kk, ' = 75 ÷ 15 = ', K('5'), SEP, '5 × ', K('5'), ' = ', F('25')] }],
      explica: '**A** junta sin igualar (3 : 2 : 5, 10 partes); **B** da k; **D** da 15 partes, no los gorros, y **E** da las chompas.',
      respuesta: [{ negrita: 'C' }, ', ', F('25 gorros')] }),
  ];
  serie.ejemplos = EJEMPLOS_SE;
  juntar('serie', EJEMPLOS_SE, []);

  // ====================================================================================================================
  // ---------- Idea 5: proporción continua y medias ----------
  // Objeto de la primera pantalla: dos cintas de tela en el taller (arit-proporcion, escena «cintas»). Cambia: cuánta tela
  // pasa de la cinta larga a la corta. · Permanece: la suma, 40 cm. · Progresa: las dos medidas se acercan. · Se reserva:
  // la rapidez media de ida y vuelta, que no es la aritmética (Predice). · Debe verse: igualar conservando la suma da la
  // media aritmética.
  const C1 = 14, C2 = 26;
  const cintasJ = v => fig({ escena: 'cintas', max: C2, cintas: [
    { largo: C1 + v.t, papel: 'dato', rotulo: `Cinta 1: ${C1 + v.t} cm`, tramo: v.t ? { de: C1, a: C1 + v.t, papel: 'factor' } : undefined },
    { largo: C2 - v.t, papel: 'factor', rotulo: `Cinta 2: ${C2 - v.t} cm` }] });
  const viajeF = (ida, vu, nota) => fig({ escena: 'viaje', de: 'Juliaca', a: 'Puno', ida: { t: `${ida} km/h`, papel: 'dato' }, vuelta: { t: `${vu} km/h`, papel: 'factor' }, nota });
  const mediasDe = (x, y) => ({ A: (x + y) / 2, G: Math.sqrt(x * y), H: 2 * x * y / (x + y) });
  const D_MA = 'Media aritmética de a y b: (a + b) ÷ 2.';
  const D_MG = 'Media geométrica de a y b: √(a × b).';
  const D_MH = 'Media armónica de a y b: 2 × a × b ÷ (a + b).';
  const D_MAMH = [MA, ' × ', MH, ' = ', { sup: [MG, '2'] }];
  const D_CONT = 'Proporción continua: a/x = x/c; x es la media proporcional y c, la tercera proporcional.';
  // Elegir la media por lo que se conserva: el contexto dice cuál; el número sale de su fórmula.
  const CTX5 = {
    viaje: { med: 'H', pares: [[30, 20], [90, 60], [60, 30], [80, 120], [40, 10], [45, 90], [50, 75], [36, 45], [12, 24], [15, 10]],
      enun: (x, y) => `Un ciclista va de su casa al colegio a ${x} km/h y vuelve por el mismo camino a ${y} km/h. ¿Cuál es su rapidez media en todo el recorrido?`, u: 'km/h' },
    area: { med: 'G', pares: [[2, 8], [3, 12], [4, 16], [9, 16], [5, 20], [8, 18], [6, 24], [1, 9], [12, 27], [2, 32]],
      enun: (x, y) => `Un cartel rectangular mide ${x} dm por ${y} dm. Se quiere uno cuadrado que ocupe la misma superficie. ¿Cuánto mide su lado?`, u: 'dm' },
    nivel: { med: 'A', pares: [[12, 30], [18, 34], [25, 41], [16, 48], [23, 37], [10, 44], [31, 45], [14, 62], [27, 33], [20, 56]],
      enun: (x, y) => `Dos tanques tienen ${x} L y ${y} L de agua. Se pasa agua del más lleno al otro, sin perder nada, hasta que tengan lo mismo. ¿Cuántos litros quedan en cada uno?`, u: 'L' },
  };
  const NOMBRE_M = { A: 'aritmética', G: 'geométrica', H: 'armónica' };
  const simM = { A: MA, G: MG, H: MH };
  function caso5(r, ids, mitad, idea = 'medias') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX5[id], par = cx.pares[mitad ? r.ent(5, 9) : r.ent(0, 4)];
      if (usado(idea, `${id}|${par.join('|')}`)) continue;
      const m = mediasDe(par[0], par[1]);
      return { id, cx, x: par[0], y: par[1], m, val: m[cx.med] };
    }
    throw new Error('caso5');
  }
  const fmtM = (v, u) => `${entero(v) ? f0(v) : `unos ${f2(v)}`} ${u}`;
  function opciones5(k) {
    const otras = ['A', 'G', 'H'].filter(z => z !== k.cx.med);
    const porque = { A: 'conserva la suma: sirve para emparejar', G: 'conserva el producto: sirve para la superficie', H: 'sirve cuando los dos tramos tienen la misma distancia' };
    const err = { A: k.cx.med === 'H' ? 'AR14' : 'RP-MED', G: 'AT-MEDIA', H: 'AT-MEDIA' };
    return opciones(k.val, otras.map(z => ({ id: z, valor: k.m[z], error: err[z], siFuera: `Buscar un número entre ${k.x} y ${k.y} está bien, pero ese es la media ${NOMBRE_M[z]}, que ${porque[z]}. Aquí hace falta otra.` }))
      .concat([{ id: 'suma', valor: k.cx.med === 'G' ? k.x * k.y : k.x + k.y, error: k.cx.med === 'G' ? 'RP-RAIZ' : 'AT-SUMA', siFuera: k.cx.med === 'G' ? `${k.x * k.y} es la superficie, no el lado: falta el número que por sí mismo da ${k.x * k.y}.` : `La media queda entre ${k.x} y ${k.y}; sumarlos da un número mayor que los dos.` }]),
    v => (k.cx.med === 'G' && v === k.x * k.y ? `${f0(v)} dm²` : fmtM(v, k.cx.u)));
  }
  const ecMedia = (z, x, y) => (z === 'A' ? [MA, ` = (${x} + ${y}) ÷ 2 = `] : z === 'G' ? [MG, ' = ', { raiz: [`${x} × ${y}`] }, ' = ', { raiz: [f0(x * y)] }, ' = '] : [MH, ` = 2 × ${x} × ${y} ÷ (${x} + ${y}) = `]);
  // Proporción continua: media proporcional o tercera proporcional.
  function casoCont(r, rangoM, idea = 'medias') {
    for (let i = 0; i < 400; i++) {
      const p = r.ent(1, 4), q = r.ent(p + 1, 6), m = r.ent(rangoM[0], rangoM[1]), pide = r.ent(0, 1);
      if (mcd(p, q) !== 1 || usado(idea, `c|${p}|${q}|${m}|${pide}`)) continue;
      return { A: p * p * m, B: p * q * m, C: q * q * m, pide };   // A/B = B/C
    }
    throw new Error('casoCont');
  }
  function opcionesCont(k) {
    if (k.pide) {   // tercera proporcional de A y B: C = B² / A
      return opciones(k.C, [
        { id: 'arit', valor: 2 * k.B - k.A, error: 'AT-MEDIA', siFuera: `Repetir el término del medio está bien, pero ${2 * k.B - k.A} sale de igualar restas: en una proporción geométrica se igualan cocientes.` },
        { id: 'prod', valor: k.B * k.B, error: 'AT-PRODUCTO', siFuera: `Multiplicar los medios está bien: ${k.B} × ${k.B}. Falta dividir entre ${k.A}, el otro extremo.` },
        { id: 'suma', valor: k.A + k.B, error: 'AT-SUMA', siFuera: `Sumar ${k.A} y ${k.B} no iguala ninguna razón: en ${k.A}/${k.B} = ${k.B}/x se igualan cocientes.` },
      ], f0, 4, { enteros: true });
    }
    return opciones(k.B, [
      { id: 'arit', valor: (k.A + k.C) / 2, error: 'AT-MEDIA', siFuera: `Buscar un número entre ${k.A} y ${k.C} está bien, pero ese es el promedio. La media proporcional iguala cocientes: es la geométrica.` },
      { id: 'prod', valor: k.A * k.C, error: 'RP-RAIZ', siFuera: `${k.A * k.C} es el medio por sí mismo. Falta el número que, multiplicado por sí mismo, da ${k.A * k.C}.` },
      { id: 'suma', valor: k.A + k.C, error: 'AT-SUMA', siFuera: `El término del medio queda entre ${k.A} y ${k.C}; sumarlos da más que los dos.` },
    ], f0, 4, { enteros: true });
  }
  // Nivel examen: con MA y MH se halla MG (MA × MH = MG²). Pares con las tres medias enteras.
  const PARES5 = [[5, 45], [10, 90], [15, 135], [20, 80], [20, 180], [25, 225], [30, 120], [30, 270], [40, 160], [50, 200], [60, 240], [90, 360]];
  const medias = {
    id: 'medias',
    titulo: 'Proporción continua y medias',
    pregunta: '¿Qué número va en medio de otros dos, y cuál conviene usar?',
    temas: ['Medias aritmética, geométrica y armónica', 'Proporciones discretas y continuas'],
    pieza: PZ,
    aprendizaje: 'La media aritmética conserva la suma, la geométrica conserva el producto y la armónica da la rapidez media de ida y vuelta.',
    actividad: 'Emparejar dos cintas de tela pasando tela de una a otra, sin perder nada.',
    // Lee: las cintas, qué es una media. No dice cuál media sirve para un viaje de ida y vuelta (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dos cintas en el taller', texto: 'En el taller de manualidades hay dos cintas de tela, de 14 cm y de 26 cm. La profesora quiere dos cintas iguales sin comprar ni botar tela: se corta un trozo de la larga y se cose a la corta.',
          pieza: PZ, dibujo: cintasJ({ t: 0 }) },
        { titulo: 'Un número en medio', texto: 'Un número que queda entre otros dos y los representa se llama media. Hay más de una, y cada una sirve para algo distinto: depende de qué tiene que quedar igual.' },
        { titulo: 'Qué mirar al jugar', texto: 'Pasa tela de la cinta larga a la corta. Mira cuánto mide cada una y cuánto suman entre las dos.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Las cintas miden 14 cm y 26 cm. Corta un trozo de la cinta 2 y cóselo a la cinta 1.',
      mision: {
        texto: 'Pasa tela de la cinta larga a la corta hasta que midan lo mismo.',
        logrado: v => v.t === 6,
        bien: ['Listo: 20 cm cada una. Es la media aritmética: la misma suma, en dos partes iguales.'],
        pista: 'Las dos juntas suman 40 cm; mira cuándo quedan iguales.',
      },
      voz: 'La tela no se pierde: la suma queda igual.',
      leyenda: [
        { s: 'cinta 1', t: 'en naranja: la corta' },
        { s: 'cinta 2', t: 'en turquesa: la larga' },
        { s: 'punteado', t: 'el trozo que pasó a la cinta 1' },
      ],
      controles: [{ id: 't', etiqueta: 'Tela que pasa (cm)', color: 'c-i', min: 0, max: 12, paso: 1, inicio: 0, unidad: ' cm', decimales: 0 }],
      dibujo: v => cintasJ(v),
      lectura: v => [O(`${C1 + v.t}`), ' + ', I(`${C2 - v.t}`), ` = ${C1 + C2} cm${v.t === 6 ? ': iguales' : ''}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una combi va de Juliaca a Puno a 60 km/h y vuelve por la misma pista a 40 km/h. ¿Cuál es su rapidez media en todo el viaje?',
      datos: ['La ida y la vuelta tienen la misma distancia.', 'Rapidez media: distancia total entre tiempo total.'],
      voz: 'Piensa en cuánto tiempo va a cada rapidez.',
      opciones: [
        { id: 'c', texto: '48 km/h', correcta: true },
        { id: 'prom', texto: '50 km/h', error: 'AR14', siFuera: '50 sería cierto si viajara el mismo tiempo a cada rapidez. Pero la distancia es la misma, y a 40 km/h tarda más.' },
        { id: 'geo', texto: 'Unos 49 km/h', error: 'AT-MEDIA', siFuera: 'Buscar un número entre 40 y 60 está bien, pero ese se acerca a la media geométrica. Aquí lo que se suma son los tiempos.' },
        { id: 'suma', texto: '100 km/h', error: 'AT-SUMA', siFuera: 'Sumar las rapideces no da una rapidez media: la combi nunca va más rápido que 60 km/h.' },
      ],
      dibujo: viajeF(60, 40),
      revelar: viajeF(60, 40, [{ t: 'Rapidez media: 48 km/h', papel: 'seguro' }]),
      coincide: 'Coincide: tarda más a 40 km/h, así que la rapidez media queda más cerca de 40.',
      noCoincide: 'Revisemos: con la misma distancia, la combi pasa más tiempo a 40 km/h que a 60 km/h.',
    },
    mira: {
      haz: ['Calcula cada tramo', 'Divide todo entre todo', 'Ponle nombre a ese número', 'Compara con la geométrica', 'Repite el medio'],
      pieza: PZ,
      // Sin notas debajo: repetían el paso y dejaban un hueco (lector en frío, 3 dic).
      datos: viajeF(60, 40).datos,
      voz: 'Los tiempos son distintos; las distancias, no.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El promedio simple se llama media aritmética y se escribe M con la A de «aritmética». Daría 50, y valdría si la combi viajara el mismo tiempo a cada rapidez.', ecuacion: [MA, ' = ', fr([O('60'), ' + ', I('40')], '2'), ' = 50'] },
        { estado: { corte: 1 }, texto: 'Pero los tramos miden lo mismo. Con cualquier distancia sale igual; con 48 km, cerca de lo que hay entre Juliaca y Puno, son 0,8 h de ida y 1,2 h de vuelta.', ecuacion: [fr('48', O('60')), ' + ', fr('48', I('40')), ' = 0,8 + 1,2 = 2 h'] },
        { estado: { corte: 2 }, texto: 'La rapidez media es la distancia total entre el tiempo total.', ecuacion: [fr('96', '2'), ' = ', F('48'), ' km/h'] },
        { estado: { corte: 2 }, texto: 'Ese número tiene nombre: es la media armónica de 60 y 40. Se escribe M con la H de «harmónica», su nombre antiguo.', ecuacion: [MH, ' = ', fr(['2 × ', O('60'), ' × ', I('40')], [O('60'), ' + ', I('40')]), ' = ', F('48')] },
        { estado: { corte: 2 }, texto: 'Hay una tercera, la media geométrica, M con la G: el número que, multiplicado por sí mismo, da el producto. Queda entre las otras dos: 48, unos 49 y 50.', ecuacion: [MG, ' = ', { raiz: [O('60'), ' × ', I('40')] }, ' ≈ 48,99'] },
        { estado: { corte: 2 }, texto: 'Una proporción que repite su medio, como 4/6 = 6/9, se llama continua. El 6 es la media proporcional de 4 y 9, y el 9, la tercera proporcional de 4 y 6.', ecuacion: [fr('4', '6'), ' = ', fr('6', '9'), SEP, MG, ' = ', { raiz: ['4 × 9'] }, ' = 6'] },
      ],
    },
    regla: {
      // Texto plano: la app escribe regla.texto tal cual, y las fichas de MA, MG y MH salían como «[object Object]»
      // (lector en frío, 3 dic). Los símbolos van en la ecuación.
      texto: 'Dos números positivos a y b tienen tres medias. La aritmética reparte su suma en dos partes iguales. La geométrica, multiplicada por sí misma, da su producto. La armónica es la rapidez media de ida y vuelta con igual distancia. La armónica es la menor y la aritmética, la mayor; multiplicadas, dan la geométrica al cuadrado.',
      ecuacion: [MA, ' = ', fr([a, ' + ', b], '2'), SEP, MG, ' = ', { raiz: [a, ' × ', b] }, SEP, MH, ' = ', fr(['2 × ', a, ' × ', b], [a, ' + ', b]), SEP,
        MH, ' ≤ ', MG, ' ≤ ', MA, SEP, MA, ' × ', MH, ' = ', { sup: [MG, '2'] }, SEP, MH, ' = ', fr(['2 × ', O('60'), ' × ', I('40')], [O('60'), ' + ', I('40')]), ' = ', F('48')],
      condicion: 'a y b son positivos. En una proporción continua, como 4/6 = 6/9, el medio repetido, 6, es la media proporcional de 4 y 9 y vale su geométrica; el último, 9, es la tercera proporcional.',
      voz: 'Cada media conserva algo distinto.',
      dibujo: viajeF(60, 40, [{ t: 'Rapidez media: 48 km/h', papel: 'seguro' }]),
    },
    // En el mundo (4k): el índice de desarrollo humano del PNUD usa una media geométrica desde 2010, que castiga los
    // desequilibrios. Sin los números de la Predice (60, 40 → 48).
    mundo: {
      hecho: 'El índice de desarrollo humano usa la media geométrica',
      parrafos: [
        'Desde 2010, el Programa de las Naciones Unidas para el Desarrollo calcula el índice de desarrollo humano de cada país juntando tres índices, de salud, educación e ingresos, con una media geométrica y no con un promedio simple.',
        ['La razón es que la media geométrica castiga los desequilibrios. Con dos índices que suman lo mismo, el país parejo sale mejor que el disparejo:',
          { linea: ['√(0,8 × 0,8) = 0,8'] }, { linea: ['√(0,9 × 0,7) ≈ 0,79'] },
          'Así, una dimensión muy baja no se compensa del todo con otra muy alta.'],
      ],
      pregunta: {
        texto: 'Con una media geométrica de dos índices, ¿qué país sale más alto: el país Norte, con 0,6 y 0,6, o el país Sur, con 0,9 y 0,3?',
        opciones: [
          { id: 'c', texto: 'Norte, el parejo', correcta: true },
          { id: 'may', texto: 'Sur, porque tiene un 0,9', error: 'AT-MAYOR', siFuera: 'Es cierto que Sur tiene el índice más alto, pero la media geométrica multiplica: el 0,3 lo jala hacia abajo.' },
          { id: 'med', texto: 'Empatan: los dos suman 1,2', error: 'RP-MED', siFuera: 'Con la media aritmética empatarían, porque suman lo mismo. La geométrica conserva el producto, y los productos son distintos.' },
        ],
        porque: 'Norte: √(0,6 × 0,6) = 0,6. Sur: √(0,9 × 0,3) = √0,27 ≈ 0,52. Con la misma suma, la geométrica es mayor cuando los números son iguales.',
      },
      fuente: 'PNUD, Informe sobre Desarrollo Humano 2010, notas técnicas: el IDH es la media geométrica de tres índices.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const k = casoCont(r, [4, 8]), pideC = k.pide === 1;
          return {
            enunciado: pideC ? `Halla la tercera proporcional de ${k.A} y ${k.B}.` : `Halla la media proporcional de ${k.A} y ${k.C}.`,
            datos: [D_CONT, D_CRUZ],
            pasos: [
              { tipo: 'pide', texto: pideC ? 'Piden el último término de una proporción continua cuyo medio repetido es ' + k.B + '.' : 'Piden el número que va dos veces en el medio de una proporción continua.' },
              { tipo: 'datos', texto: pideC ? `La proporción es ${k.A}/${k.B} = ${k.B}/x.` : `La proporción es ${k.A}/x = x/${k.C}.` },
              { tipo: 'regla', texto: 'El producto de los extremos es igual al producto de los medios; en la continua, los medios son el mismo número.' },
              { tipo: 'cuentas', texto: pideC ? `Multiplico los medios y divido entre ${k.A}.` : 'El medio por sí mismo da el producto de los extremos.',
                ecuacion: pideC ? [`${k.A} × `, X, ` = ${k.B} × ${k.B}`, SEP, X, ` = ${f0(k.B * k.B)} ÷ ${k.A} = `, F(k.C)] : [X, ' × ', X, ` = ${k.A} × ${k.C} = ${f0(k.A * k.C)}`, SEP, X, ' = ', F(k.B)] },
              { tipo: 'sentido', texto: `Comprueba: ${k.A}/${k.B} y ${k.B}/${k.C} se simplifican a ${frT(k.A, k.B)}.` },
            ],
            respuesta: [X, ' = ', F(pideC ? k.C : k.B)],
          };
        }
        if (tipo === 2) {
          const [x, y] = PARES5[6 + r.ent(0, 5)], m = mediasDe(x, y);
          return {
            enunciado: ['De dos números, la media aritmética es ', String(m.A), ' y la geométrica es ', String(m.G), '. ¿Cuál es su media armónica?'],
            datos: [D_MAMH],
            pasos: [
              { tipo: 'pide', texto: 'Piden la media armónica de dos números que no se conocen.' },
              { tipo: 'datos', texto: ['Se sabe ', MA, ` = ${m.A} y `, MG, ` = ${m.G}.`] },
              { tipo: 'regla', texto: 'Para dos números, la aritmética por la armónica es igual a la geométrica por sí misma.', ecuacion: [MA, ' × ', MH, ' = ', { sup: [MG, '2'] }] },
              { tipo: 'cuentas', texto: 'Despejo la armónica.', ecuacion: [MH, ` = ${m.G} × ${m.G} ÷ ${m.A} = `, F(m.H)] },
              { tipo: 'sentido', texto: `Comprueba el orden: ${m.H} ≤ ${m.G} ≤ ${m.A}. Los números son ${x} y ${y}.` },
            ],
            respuesta: [MH, ' = ', F(m.H)],
          };
        }
        const k = caso5(r, ['viaje', 'area', 'nivel'], true);
        return {
          enunciado: k.cx.enun(k.x, k.y), datos: [D_MA, D_MG, D_MH],
          dibujo: k.id === 'area' ? fig({ escena: 'mosaico', ancho: k.y, alto: k.x, unidad: 'dm', nota: 'El cuadrado no está a escala.' }) : undefined,
          pasos: [
            { tipo: 'pide', texto: `Piden un número entre ${k.x} y ${k.y} que reemplace a los dos.` },
            { tipo: 'datos', texto: k.id === 'viaje' ? 'La ida y la vuelta tienen la misma distancia.' : k.id === 'area' ? 'El cuadrado tiene que ocupar la misma superficie: se conserva el producto.' : 'No se pierde agua: se conserva la suma.' },
            { tipo: 'regla', texto: `Por eso va la media ${NOMBRE_M[k.cx.med]}.` },
            { tipo: 'cuentas', texto: 'Reemplazo los dos números en su fórmula.', ecuacion: ecMedia(k.cx.med, k.x, k.y).concat([F(fmtM(k.val, k.cx.u))]) },
            { tipo: 'sentido', texto: `Comprueba: ${f0(k.val)} queda entre ${k.x} y ${k.y}.` },
          ],
          respuesta: [F(fmtM(k.val, k.cx.u))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 elegir la media por lo que se conserva · 1 media o tercera proporcional ·
    // 2 la media geométrica desde la aritmética y la armónica (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Qué tiene que quedar igual: la suma, el producto o la distancia?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: k, ops } = conOpciones(() => casoCont(r, [1, 3]), opcionesCont);
          return { pregunta: k.pide ? `Halla la tercera proporcional de ${k.A} y ${k.B}.` : `Halla la media proporcional de ${k.A} y ${k.C}.`, datos: [D_CONT, D_CRUZ], opciones: ops,
            solucion: { texto: 'En la continua, los medios son el mismo número.', ecuacion: k.pide ? [X, ` = ${k.B} × ${k.B} ÷ ${k.A} = `, F(k.C)] : [X, ' × ', X, ` = ${k.A} × ${k.C}`, SEP, X, ' = ', F(k.B)] } };
        }
        if (tipo === 2) {
          const { c: k, ops } = conOpciones(() => { const [x, y] = PARES5[r.ent(0, 5)]; return { x, y, m: mediasDe(x, y) }; }, k => opciones(k.m.G, [
            { id: 'prom', valor: (k.m.A + k.m.H) / 2, error: 'AT-MEDIA', siFuera: `La geométrica queda entre las dos, eso está bien, pero no es su promedio: ${f0(k.m.A)} × ${f0(k.m.H)} es la geométrica por sí misma.` },
            { id: 'cuad', valor: k.m.A * k.m.H, error: 'RP-RAIZ', siFuera: `${k.m.A * k.m.H} es la geométrica por sí misma. Falta el número que, multiplicado por sí mismo, da ${k.m.A * k.m.H}.` },
            { id: 'resta', valor: k.m.A - k.m.H, error: 'AT-JUNTA', siFuera: 'Restar las dos medias no da otra media: la geométrica queda entre la armónica y la aritmética.' },
          ], f0, 4, { enteros: true }));
          return { pregunta: ['De dos números, la media aritmética es ', String(k.m.A), ' y la armónica es ', String(k.m.H), '. ¿Cuál es su media geométrica?'], datos: [D_MAMH], opciones: ops,
            solucion: { texto: 'La aritmética por la armónica es la geométrica por sí misma.', ecuacion: [{ sup: [MG, '2'] }, ` = ${k.m.A} × ${k.m.H} = ${k.m.A * k.m.H}`, SEP, MG, ' = ', F(k.m.G)] } };
        }
        const { c: k, ops } = conOpciones(() => caso5(r, ['viaje', 'area', 'nivel'], false), opciones5);
        return { pregunta: k.cx.enun(k.x, k.y), datos: [D_MA, D_MG, D_MH], opciones: ops,
          dibujo: k.id === 'area' ? fig({ escena: 'mosaico', ancho: k.y, alto: k.x, unidad: 'dm', nota: 'El cuadrado no está a escala.' }) : undefined,
          solucion: { texto: k.id === 'viaje' ? 'Misma distancia de ida y de vuelta: va la armónica.' : k.id === 'area' ? 'Misma superficie: se conserva el producto, va la geométrica.' : 'Misma suma: va la aritmética.', ecuacion: ecMedia(k.cx.med, k.x, k.y).concat([F(fmtM(k.val, k.cx.u))]) } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Proporción continua y medias» ----------
  // Comprobados al cargar y aparte en scratchpad e12/aritmetica/cuentas.py:
  // 1 → 15 · 2 → 10 · 3 → 4 · 4 → 8 · 5 → 18 · 6 → 12 cm · 7 → 16 km/h · 8 → 24 · 9 → 4 y 16 · 10 → MH < MG < MA ·
  // 11 → 20 (E) · 12 → 8 (C) · 13 → 24 (A) · 14 → 6,4 (D) · 15 → 8 m (B).
  const mm = mediasDe;
  if (mm(12, 18).A !== 15 || mm(4, 25).G !== 10 || mm(3, 6).H !== 4 || mm(4, 16).G !== 8 || 6 * 6 / 2 !== 18 || mm(8, 18).G !== 12 || mm(12, 24).H !== 16
    || mm(17, 31).A !== 24 || mm(4, 16).A !== 10 || mm(4, 16).G !== 8 || mm(10, 40).G !== 20 || mm(16, 4).G !== 8 || mm(30, 20).H !== 24
    || Math.abs(64 / 10 - 6.4) > 1e-12 || 2 * (9 + 25) - 4 * mm(9, 25).G !== 8) throw new Error('ejemplos de la idea 5');
  const EJEMPLOS_ME = [
    ejemplo({ nivel: 1, titulo: 'Media aritmética', caso: 'ma|12|18',
      enunciado: '¿Cuál es la media aritmética de 12 y 18?',
      datos: [D_MA],
      solucion: [{ texto: 'Se suman y se reparte la suma en dos partes iguales.', ecuacion: [MA, ' = (12 + 18) ÷ 2 = ', F('15')] }],
      respuesta: [F('15')] }),
    ejemplo({ nivel: 1, titulo: 'Media geométrica', caso: 'mg|4|25',
      enunciado: '¿Cuál es la media geométrica de 4 y 25?',
      datos: [D_MG],
      solucion: [{ texto: 'Se busca el número que, multiplicado por sí mismo, da 4 × 25 = 100.', ecuacion: [MG, ' = ', { raiz: ['100'] }, ' = ', F('10')] }],
      respuesta: [F('10')] }),
    ejemplo({ nivel: 1, titulo: 'Media armónica', caso: 'mh|3|6',
      enunciado: '¿Cuál es la media armónica de 3 y 6?',
      datos: [D_MH],
      solucion: [{ texto: 'Se reemplazan los dos números en la fórmula.', ecuacion: [MH, ' = ', fr('2 × 3 × 6', '3 + 6'), ' = ', fr('36', '9'), ' = ', F('4')] }],
      respuesta: [F('4')] }),
    ejemplo({ nivel: 1, titulo: 'Media proporcional', caso: 'c|4|16|0',
      enunciado: 'Halla la media proporcional de 4 y 16.',
      datos: [D_CONT, D_CRUZ],
      solucion: [{ texto: 'En 4/x = x/16, el medio por sí mismo es igual al producto de los extremos.', ecuacion: [X, ' × ', X, ' = 64', SEP, X, ' = ', F('8')] }],
      respuesta: [F('8')] }),
    ejemplo({ nivel: 1, titulo: 'Tercera proporcional', caso: 'c|2|6|1',
      enunciado: 'Halla la tercera proporcional de 2 y 6.',
      datos: [D_CONT, D_CRUZ],
      solucion: [{ texto: 'La proporción es 2/6 = 6/x: el 6 se repite en el medio.', ecuacion: ['2 × ', X, ' = 6 × 6', SEP, X, ' = 36 ÷ 2 = ', F('18')] }],
      respuesta: [F('18')] }),
    ejemplo({ nivel: 2, titulo: 'Un cuadrado de igual superficie', caso: 'area|8|18',
      enunciado: 'Un cartel rectangular mide 8 dm por 18 dm. ¿Cuánto mide el lado de un cartel cuadrado que ocupe la misma superficie?',
      datos: ['Superficie de un rectángulo: largo × ancho.', D_MG], figura: fig({ escena: 'mosaico', ancho: 18, alto: 8, unidad: 'dm', nota: 'El cuadrado no está a escala.' }),
      solucion: [{ texto: 'La superficie es 8 × 18 = 144 dm². El cuadrado conserva el producto: su lado es la media geométrica.', ecuacion: [MG, ' = ', { raiz: ['144'] }, ' = ', F('12 dm')] }],
      respuesta: [F('12 dm')] }),
    ejemplo({ nivel: 2, titulo: 'En bicicleta', caso: 'viaje|12|24',
      enunciado: 'Un ciclista va al mercado a 12 km/h y vuelve por el mismo camino a 24 km/h. ¿Cuál es su rapidez media en todo el recorrido?',
      datos: [D_MH, 'Rapidez media: distancia total entre tiempo total.'],
      solucion: [{ texto: 'Ida y vuelta miden lo mismo: va la media armónica, no el promedio.', ecuacion: [MH, ' = 2 × 12 × 24 ÷ (12 + 24) = 576 ÷ 36 = ', F('16')] },
        { texto: 'Queda más cerca de 12, porque a esa rapidez pasa más tiempo.' }],
      respuesta: [F('16 km/h')] }),
    ejemplo({ nivel: 2, titulo: 'La media diferencial', caso: 'dif|17|31',
      enunciado: 'En la proporción aritmética continua 31 − x = x − 17, ¿cuánto vale x?',
      datos: [D_PARIT, 'En una proporción aritmética, los extremos suman lo mismo que los medios: a + d = b + c.'],
      solucion: [{ texto: 'Los extremos son 31 y 17, y los medios son x y x.', ecuacion: ['31 + 17 = 2 × ', X] },
        { texto: 'Es la media aritmética de 17 y 31.', ecuacion: [X, ' = 48 ÷ 2 = ', F('24')] }],
      respuesta: [X, ' = ', F('24')] }),
    ejemplo({ nivel: 2, titulo: 'Los dos números', caso: 'ag|10|8',
      enunciado: 'La media aritmética de dos números es 10 y su media geométrica es 8. ¿Cuáles son los números?',
      datos: [D_MA, D_MG],
      solucion: [{ texto: 'Los números suman 2 × 10 = 20 y su producto es 8 × 8 = 64.', ecuacion: ['20', SEP, '64'] },
        { texto: 'Dos números que suman 20 y multiplicados dan 64: 4 y 16.', ecuacion: ['4 + 16 = 20', SEP, '4 × 16 = 64'] }],
      respuesta: [F('4 y 16')] }),
    ejemplo({ nivel: 2, titulo: 'En orden', caso: 'ord|2|18',
      enunciado: 'Para 2 y 18, ¿cuál de las tres medias es la mayor y cuál la menor?',
      datos: [D_MA, D_MG, D_MH],
      solucion: [{ texto: 'Se calcula cada una.', ecuacion: [MA, ' = 10', SEP, MG, ' = ', { raiz: ['36'] }, ' = 6', SEP, MH, ' = 72 ÷ 20 = 3,6'] },
        { texto: 'Como siempre que los números son distintos: la aritmética es la mayor y la armónica, la menor.' }],
      respuesta: [F('mayor la aritmética, menor la armónica')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, A, D, B.
    ejemplo({ nivel: 3, titulo: 'Con la aritmética y la armónica', caso: 'mamh|25|16',
      enunciado: 'De dos números, la media aritmética es 25 y la armónica es 16. ¿Cuál es su media geométrica?',
      datos: [D_MA, D_MG, D_MH],
      alternativas: ['20,5', '400', '9', '41', '20'], correcta: '20',
      solucion: [{ texto: 'Al multiplicar la aritmética por la armónica, a + b se simplifica y queda a × b, que es la geométrica por sí misma.', ecuacion: [MA, ' × ', MH, ' = a × b = ', { sup: [MG, '2'] }] },
        { texto: 'Con los dos valores del enunciado:', ecuacion: [{ sup: [MG, '2'] }, ' = 25 × 16 = 400', SEP, MG, ' = ', F('20')] }],
      explica: '**A** promedia 25 y 16; **B** olvida la raíz; **C** resta, y **D** suma.',
      respuesta: [{ negrita: 'E' }, ', ', F('20')] }),
    ejemplo({ nivel: 3, titulo: 'Extremos con suma y resta', caso: 'cont|16|4',
      enunciado: 'En una proporción geométrica continua, los extremos suman 20 y su diferencia es 12. ¿Cuánto vale la media proporcional?',
      datos: [D_CONT, D_CRUZ],
      alternativas: ['10', '64', '8', '16', '6'], correcta: '8',
      solucion: [{ texto: 'Los extremos suman 20 y se llevan 12: son 16 y 4.', ecuacion: ['16 + 4 = 20', SEP, '16 − 4 = 12'] },
        { texto: 'El medio por sí mismo da el producto de los extremos.', ecuacion: [X, ' × ', X, ' = 16 × 4 = 64', SEP, X, ' = ', F('8')] }],
      explica: '**A** promedia los extremos; **B** olvida la raíz; **D** da el extremo mayor, y **E** reparte 12 en dos.',
      respuesta: [{ negrita: 'C' }, ', ', F('8')] }),
    ejemplo({ nivel: 3, titulo: 'Ida y vuelta al mercado', caso: 'viaje|30|20',
      enunciado: 'Una mototaxi va al mercado a 30 km/h y vuelve por la misma ruta a 20 km/h. ¿Cuál es su rapidez media en el viaje completo?',
      datos: [D_MA, D_MG, D_MH],
      alternativas: ['24 km/h', '25 km/h', 'unos 24,49 km/h', '50 km/h', '10 km/h'], correcta: '24 km/h',
      solucion: [{ texto: 'Ida y vuelta miden lo mismo: va la media armónica.', ecuacion: [MH, ' = 2 × 30 × 20 ÷ (30 + 20) = 1200 ÷ 50 = ', F('24')] }],
      explica: '**B** es el promedio simple; **C** es la geométrica; **D** suma las rapideces, y **E** las resta.',
      respuesta: [{ negrita: 'A' }, ', ', F('24 km/h')] }),
    ejemplo({ nivel: 3, titulo: 'Con la aritmética y la geométrica', caso: 'magm|10|8',
      enunciado: 'De dos números, la media aritmética es 10 y la geométrica es 8. ¿Cuál es su media armónica?',
      datos: [D_MA, D_MG, D_MH],
      alternativas: ['9', '12,5', '2', '6,4', '0,8'], correcta: '6,4',
      solucion: [{ texto: 'Al multiplicar la aritmética por la armónica, a + b se simplifica y queda a × b, que es la geométrica por sí misma.', ecuacion: [MA, ' × ', MH, ' = a × b = ', { sup: [MG, '2'] }] },
        { texto: 'Con los dos valores del enunciado:', ecuacion: ['10 × ', MH, ' = 8 × 8 = 64', SEP, MH, ' = ', F('6,4')] }],
      explica: '**A** promedia 10 y 8; **B** divide al revés, 10 × 10 ÷ 8, y da algo mayor que la aritmética; **C** resta, y **E** divide 8 entre 10.',
      respuesta: [{ negrita: 'D' }, ', ', F('6,4')] }),
    ejemplo({ nivel: 3, titulo: 'Menos cerco', caso: 'cerco|9|25',
      enunciado: 'Un corral rectangular mide 9 m por 25 m. Se cambia por uno cuadrado de la misma superficie. ¿Cuántos metros de cerco menos necesita?',
      datos: ['Superficie de un rectángulo: largo × ancho.', 'Perímetro: suma de los cuatro lados.', D_MG],
      alternativas: ['2', '8', '15', '60', '68'], correcta: '8',
      solucion: [{ texto: 'El lado del cuadrado es la media geométrica de 9 y 25.', ecuacion: [MG, ' = ', { raiz: ['225'] }, ' = 15'] },
        { texto: 'Se comparan los perímetros.', ecuacion: ['2 × (9 + 25) = 68', SEP, '4 × 15 = 60', SEP, '68 − 60 = ', F('8')] }],
      explica: '**A** compara 17, la media aritmética, con 15; **C** es el lado; **D** y **E** son los dos perímetros.',
      respuesta: [{ negrita: 'B' }, ', ', F('8 m')] }),
  ];
  medias.ejemplos = EJEMPLOS_ME;
  juntar('medias', EJEMPLOS_ME, ['viaje|60|40', 'c|4|16|0', 'c|2|6|1']);

  // ====================================================================================================================
  // ---------- Idea 6: cuando las cantidades cambian ----------
  // Objeto de la primera pantalla: el ensayo del taller de marinera, con varones y mujeres (arit-proporcion, escena
  // «grupos»). Cambia: cuántas parejas llegan. · Permanece: la diferencia, 6. · Progresa: la razón, que se acerca a 1. · Se
  // reserva: hallar el inicio desde el final (Predice). · Debe verse: sumar lo mismo deja la resta y cambia la razón.
  const reunion = (v0, m0, h, o = {}) => fig({ escena: 'grupos', tam: 16, columnas: [{ titulo: o.titulo || 'En el ensayo', filas: [
    { icono: 'varon', n: v0 + h, cap: o.capV || 21, nuevos: h, papel: 'dato', rotulo: `${v0 + h} ${plural(v0 + h, 'varón', 'varones')}` },
    { icono: 'mujer', n: m0 + h, cap: o.capM || 15, nuevos: h, papel: 'factor', rotulo: `${m0 + h} ${plural(m0 + h, 'mujer', 'mujeres')}` }] }], nota: o.nota });
  const antesDespues = (v0, m0, h, nota) => fig({ escena: 'grupos', tam: 14, columnas: [
    { titulo: 'Antes', filas: [{ icono: 'varon', n: v0, cap: v0 + h, papel: 'dato', rotulo: `${v0} ${plural(v0, 'varón', 'varones')}` }, { icono: 'mujer', n: m0, cap: m0 + h, papel: 'factor', rotulo: `${m0} ${plural(m0, 'mujer', 'mujeres')}` }] },
    { titulo: 'Después', filas: [{ icono: 'varon', n: v0 + h, cap: v0 + h, nuevos: h, papel: 'dato', rotulo: `${v0 + h} varones` }, { icono: 'mujer', n: m0 + h, cap: m0 + h, nuevos: h, papel: 'factor', rotulo: `${m0 + h} mujeres` }] }], nota });
  const D_CAMBIO = 'Si a : b = p : q, entonces a = p × k y b = q × k.';
  // Dato de la situación, no definición general (auditoría, 3 dic): las parejas de estos problemas son de baile o de
  // invitados que llegan juntos, cada una de un varón y una mujer.
  const D_PAREJA = 'Cada pareja que llega o se va es de un varón y una mujer.';
  // «por cada mujer», no «por cada 1 mujer» (lección 2; auditoría, 3 dic).
  const porCada = (n, uno, varios) => (n === 1 ? `por cada ${uno}` : `por cada ${n} ${varios}`);
  const lindo = (x, y) => { const g = mcd(x, y); return x > 0 && y > 0 && x / g <= 9 && y / g <= 9 && x !== y; };
  // Contextos: dos clases que reciben (o pierden) lo mismo.
  const CTX6 = [
    { id: 'reunion', u: ['varones', 'mujeres'], c: ['varones', 'mujeres'], c1: ['varón', 'mujer'], g: ['m', 'f'], llega: h => `llegan ${h} parejas`, vanse: h => `se van ${h} parejas`, datos: [D_CAMBIO, D_PAREJA],
      ini: (p, q) => `En una reunión había ${p} ${plural(p, 'varón', 'varones')} ${porCada(q, 'mujer', 'mujeres')}` },
    { id: 'canicas', u: ['canicas rojas', 'canicas azules'], c: ['rojas', 'azules'], c1: ['roja', 'azul'], g: ['f', 'f'], llega: h => `se agregan ${h} canicas de cada color`, vanse: h => `se sacan ${h} canicas de cada color`, datos: [D_CAMBIO],
      ini: (p, q) => `En una bolsa había ${p} ${plural(p, 'canica roja', 'canicas rojas')} ${porCada(q, 'azul', 'azules')}` },
    { id: 'biblio', u: ['cuentos', 'novelas'], c: ['cuentos', 'novelas'], c1: ['cuento', 'novela'], g: ['m', 'f'], llega: h => `llegan ${h} cuentos y ${h} novelas nuevas`, vanse: h => `se prestan ${h} cuentos y ${h} novelas`, datos: [D_CAMBIO],
      ini: (p, q) => `En la biblioteca del aula había ${p} ${plural(p, 'cuento', 'cuentos')} ${porCada(q, 'novela', 'novelas')}` },
  ];
  const cuant6 = (cx, j) => (cx.g[j] === 'f' ? 'cuántas' : 'cuántos');
  // Las dos clases reciben h (signo +1) o pierden h (signo −1): de p : q pasan a r : s. Se pide una clase al inicio.
  function caso6(r, ids, rangoK, signo, idea = 'cambios') {
    for (let i = 0; i < 600; i++) {
      const id = r.elegir(ids), cx = CTX6.find(z => z.id === id), p = r.ent(1, 6), q = r.ent(1, 6), k = r.ent(rangoK[0], rangoK[1]), h = r.ent(2, 12), j = r.ent(0, 1);
      if (p === q || mcd(p, q) !== 1) continue;
      const A = p * k, B = q * k, A2 = A + signo * h, B2 = B + signo * h;
      if (A2 <= 0 || B2 <= 0 || !lindo(A2, B2)) continue;
      const g = mcd(A2, B2);
      if (usado(idea, `${id}|${p}|${q}|${k}|${signo * h}`)) continue;
      return { cx, p, q, k, h, signo, A, B, A2, B2, rr: A2 / g, ss: B2 / g, j, x: j ? B : A };
    }
    throw new Error('caso6');
  }
  const enun6 = q => `${q.cx.ini(q.p, q.q)}. Luego ${q.signo > 0 ? q.cx.llega(q.h) : q.cx.vanse(q.h)}, y quedan ${q.rr} ${q.rr === 1 ? q.cx.c1[0] : q.cx.c[0]} ${porCada(q.ss, q.cx.c1[1], q.cx.c[1])}. ¿${cuant6(q.cx, q.j).replace('c', 'C')} ${q.cx.u[q.j]} había al inicio?`;
  function opciones6(q) {
    // Un solo grupo cambia (la trampa de San Marcos 2026-II): p × k / (q × k ± h) = rr/ss, o al revés.
    const sol1 = (q.rr * q.signo * q.h) / (q.ss * q.p - q.rr * q.q);   // cambia solo el segundo grupo
    return opciones(q.x, [
      { id: 'est', valor: q.j ? q.B2 : q.A2, error: 'RP-EST', siFuera: `Ese número cumple la razón del final, pero es la cantidad de después. Se pregunta por el inicio: falta deshacer el cambio de ${q.h}.` },
      { id: 'cual', valor: q.j ? q.A : q.B, error: 'AT-CUAL', siFuera: `La cuenta está bien, pero ese número es de ${q.cx.g[1 - q.j] === 'f' ? 'las' : 'los'} ${q.cx.u[1 - q.j]}; piden ${q.cx.g[q.j] === 'f' ? 'las' : 'los'} ${q.cx.u[q.j]}.` },
      { id: 'uno', valor: entero(sol1) && sol1 > 0 ? (q.j ? q.q : q.p) * sol1 : NaN, error: 'RP-UNGRUPO', siFuera: `Plantear con k está bien, pero el cambio de ${q.h} va a los dos grupos, no solo a ${q.cx.g[1] === 'f' ? 'las' : 'los'} ${q.cx.u[1]}.` },
      { id: 'k', valor: q.k, error: 'AT-CONSTANTE', siFuera: `${q.k} es k, lo que vale cada parte; ${q.cx.g[q.j] === 'f' ? 'las' : 'los'} ${q.cx.u[q.j]} tenían ${q.j ? q.q : q.p} partes.` },
    ], f0, 4, { enteros: true });
  }
  const ec6 = q => [fr([`${q.p} × `, Kk, ` ${q.signo > 0 ? '+' : '−'} ${q.h}`], [`${q.q} × `, Kk, ` ${q.signo > 0 ? '+' : '−'} ${q.h}`]), ' = ', fr(String(q.rr), String(q.ss))];
  // Un solo grupo cambia: el segundo pierde (o gana) h.
  function caso6b(r, ids, rangoK, idea = 'cambios') {
    for (let i = 0; i < 600; i++) {
      const id = r.elegir(ids), cx = CTX6.find(z => z.id === id), p = r.ent(1, 6), q = r.ent(2, 7), k = r.ent(rangoK[0], rangoK[1]), h = r.ent(2, 12), signo = r.ent(0, 1) ? 1 : -1;
      if (p === q || mcd(p, q) !== 1 || id === 'reunion') continue;
      const A = p * k, B = q * k, B2 = B + signo * h;
      if (B2 <= 0 || !lindo(A, B2)) continue;
      const g = mcd(A, B2);
      if (usado(idea, `b|${id}|${p}|${q}|${k}|${signo * h}`)) continue;
      return { cx, p, q, k, h, signo, A, B, B2, rr: A / g, ss: B2 / g, x: A };
    }
    throw new Error('caso6b');
  }
  const enun6b = q => `${q.cx.ini(q.p, q.q)}. Luego ${q.signo > 0 ? 'se agregan' : 'se sacan'} ${q.h} ${q.cx.u[1]}, y quedan ${q.rr} ${q.rr === 1 ? q.cx.c1[0] : q.cx.c[0]} ${porCada(q.ss, q.cx.c1[1], q.cx.c[1])}. ¿${cuant6(q.cx, 0).replace('c', 'C')} ${q.cx.u[0]} hay?`;
  const cambios = {
    id: 'cambios',
    titulo: 'Cuando las cantidades cambian',
    pregunta: '¿Qué se conserva cuando a dos cantidades se les suma lo mismo?',
    temas: ['Cambios que alteran una razón'],
    pieza: PZ,
    aprendizaje: 'Sumar lo mismo a dos cantidades conserva su resta, no su razón. El inicio se escribe con k y se iguala a la razón final.',
    actividad: 'Hacer llegar parejas de baile a un ensayo y mirar la diferencia y la razón.',
    // Lee: la reunión, las parejas y «antes y después». No dice qué se conserva (eso es el juego) ni cómo volver al
    // inicio (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El ensayo de marinera', texto: 'El taller de marinera del colegio ensaya para el concurso. Al empezar hay 9 varones y 3 mujeres: 3 varones por cada mujer. Después van llegando parejas de baile, cada una de un varón y una mujer.',
          pieza: PZ, dibujo: reunion(9, 3, 0) },
        { titulo: 'Antes y después', texto: 'Cada vez que llega gente cambian las dos cantidades. Para comparar se usan las de un mismo momento: las de antes con las de antes, y las de después con las de después.' },
        { titulo: 'Qué mirar al jugar', texto: 'Haz llegar parejas. Mira qué pasa con la resta de varones menos mujeres y con la razón de varones a mujeres.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Al empezar el ensayo hay 9 varones y 3 mujeres. Elige cuántas parejas de baile llegan; cada pareja es de un varón y una mujer.',
      mision: {
        texto: 'Haz llegar parejas hasta que haya 3 varones por cada 2 mujeres.',
        logrado: v => v.h === 9,
        bien: ['Listo: 18 varones y 12 mujeres, 3 por cada 2. La resta sigue en 6.'],
        pista: 'Mira la razón en la lectura cada vez que llega una pareja.',
      },
      voz: 'Cada pareja suma uno a cada lado.',
      leyenda: [
        { s: 'varón', t: 'en naranja' },
        { s: 'mujer', t: 'en turquesa' },
        { s: 'punteado', t: 'los que llegaron en pareja' },
      ],
      controles: [{ id: 'h', etiqueta: 'Parejas que llegan', min: 0, max: 12, paso: 1, inicio: 0, unidad: '', decimales: 0 }],
      dibujo: v => reunion(9, 3, v.h),
      lectura: v => [O(9 + v.h), ' − ', I(3 + v.h), ' = 6; ', O(9 + v.h), ' ÷ ', I(3 + v.h), ' = ', K(frT(9 + v.h, 3 + v.h))],
      minimo: 3,
    },
    predice: {
      pregunta: 'En otra reunión había 4 varones por cada mujer. Llegaron 6 parejas y ahora hay 2 varones por cada mujer. ¿Cuántas mujeres había al inicio?',
      datos: [D_PAREJA],
      voz: 'Piensa qué no cambió cuando llegaron las parejas.',
      opciones: [
        { id: 'c', texto: '3 mujeres', correcta: true },
        { id: 'est', texto: '9 mujeres', error: 'RP-EST', siFuera: 'Con 18 varones y 9 mujeres sí hay 2 por cada una, pero eso es después: al inicio había 6 mujeres menos.' },
        { id: 'cual', texto: '12 mujeres', error: 'AT-CUAL', siFuera: 'La cuenta está bien hecha, pero 12 son los varones del inicio. Las mujeres eran la cuarta parte.' },
        { id: 'uno', texto: '6 mujeres', error: 'RP-UNGRUPO', siFuera: 'Plantear la razón está bien, pero las 6 parejas suman 6 a los varones y también 6 a las mujeres, no solo a ellas.' },
      ],
      dibujo: fig({ escena: 'etiquetas', tarjetas: [['Antes: ', { icono: 'varon', t: '4 varones', papel: 'dato' }, ' por ', { icono: 'mujer', t: '1 mujer', papel: 'factor' }], ['Llegan 6 parejas'], ['Después: ', { icono: 'varon', t: '2 varones', papel: 'dato' }, ' por ', { icono: 'mujer', t: '1 mujer', papel: 'factor' }]] }),
      revelar: antesDespues(12, 3, 6, [{ t: 'Al inicio: 12 varones y 3 mujeres', papel: 'seguro' }]),
      coincide: 'Coincide: con 12 y 3 la resta es 9; con 6 parejas más, 18 y 9, la resta sigue en 9.',
      noCoincide: 'Revisemos: la resta de varones menos mujeres no cambia cuando llegan parejas.',
    },
    mira: {
      haz: ['Suma las parejas', 'Iguala la razón final', 'Halla k'],
      pieza: PZ,
      datos: fig({ escena: 'etiquetas', desde: [0, 1, 2, 3], tarjetas: [
        ['Antes: ', { icono: 'varon', t: '4 × k', papel: 'dato' }, ' y ', { icono: 'mujer', t: 'k', papel: 'factor' }],
        ['Llegan 6 parejas: ', { icono: 'varon', t: '+ 6', papel: 'dato' }, ' y ', { icono: 'mujer', t: '+ 6', papel: 'factor' }],
        ['Después: 2 varones por cada mujer'],
        ['k = 3: de 12 y 3 a 18 y 9']] }).datos,
      voz: 'Con k se escribe el inicio; el cambio va a los dos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al inicio hay 4 varones por cada mujer: si las mujeres son k, los varones son 4 veces k.', ecuacion: ['varones: 4 × ', Kk, SEP, 'mujeres: ', Kk] },
        { estado: { corte: 1 }, texto: 'Llegan 6 parejas: se suma 6 a los varones y 6 a las mujeres.', ecuacion: ['varones: 4 × ', Kk, ' + 6', SEP, 'mujeres: ', Kk, ' + 6'] },
        { estado: { corte: 2 }, texto: 'Después hay 2 varones por cada mujer: se iguala la razón final y se multiplica en cruz.', ecuacion: [fr(['4 × ', Kk, ' + 6'], [Kk, ' + 6']), ' = ', fr('2', '1'), SEP, '4 × ', Kk, ' + 6 = 2 × ', Kk, ' + 12'] },
        { estado: { corte: 3 }, texto: 'Queda que 2 veces k es 6: había 3 mujeres y 12 varones. Después, 18 y 9. La resta, 9, no cambió.', ecuacion: [Kk, ' = ', K('3'), SEP, '12 − 3 = 9', SEP, '18 − 9 = 9'] },
      ],
    },
    regla: {
      texto: 'Si a dos cantidades, a y b, se les suma o se les resta lo mismo, h, su diferencia no cambia, pero su razón sí. Si se multiplican por lo mismo, la razón no cambia. Para hallar el inicio, se escribe cada cantidad con k según la primera razón, se aplica el cambio y se iguala a la razón final.',
      ecuacion: ['(', a, ' + h) − (', b, ' + h) = ', a, ' − ', b, SEP, fr([a, ' × 3'], [b, ' × 3']), ' = ', fr(a, b), SEP,
        fr(['4 × ', Kk, ' + 6'], [Kk, ' + 6']), ' = ', fr('2', '1'), ' → ', Kk, ' = ', K('3')],
      condicion: 'el cambio se aplica a las dos cantidades del mismo momento y ninguna queda negativa. Si a y b son distintas, sumarles lo mismo acerca su razón a 1. Si cambia una sola, también cambia la diferencia.',
      voz: 'Sumar guarda la resta; multiplicar guarda la razón.',
      dibujo: antesDespues(12, 3, 6, [{ t: 'Llegan 6 parejas; al inicio, k = 3 mujeres' }]),
    },
    // En el mundo (4k): una pantalla se ve deslavada al sol. La luz reflejada se suma igual al blanco y al negro: la
    // diferencia queda y la razón de contraste se acerca a 1. Sin los números de la Predice (4, 6, 2 → 3).
    mundo: {
      hecho: 'Una pantalla se ve deslavada bajo el sol',
      parrafos: [
        'El contraste de una pantalla es la razón entre el brillo de su blanco y el de su negro. En un cuarto oscuro, el blanco de un celular puede ser mil veces más brillante que su negro, o más, y por eso las letras se leen nítidas.',
        ['Al sol, el vidrio refleja luz, y esa luz se suma por igual al blanco y al negro. La diferencia de brillo queda igual, pero la razón cae. Con números de ejemplo:',
          { linea: ['(500 + 100) ÷ (1 + 100) ≈ 5,9'] },
          'Por eso al aire libre las letras se leen peor, y los fabricantes dan a sus pantallas un brillo extra para el sol.'],
      ],
      pregunta: {
        texto: 'Una pantalla tiene un blanco de 400 y un negro de 2, en las mismas unidades de brillo. Al sol se suman 98 a los dos. ¿Cuál es su nueva razón de contraste?',
        opciones: [
          { id: 'c', texto: 'Unos 5 a 1', correcta: true },
          { id: 'adi', texto: '200 a 1', error: 'AR6', siFuera: 'Es cierto que la diferencia no cambió, pero el contraste es una razón: sumar lo mismo a los dos la acerca a 1.' },
          { id: 'uno', texto: 'Unos 249 a 1', error: 'RP-UNGRUPO', siFuera: 'Sumar 98 está bien, pero la luz del sol cae sobre toda la pantalla: también se suma al negro, no solo al blanco.' },
        ],
        porque: '(400 + 98) ÷ (2 + 98) = 498 ÷ 100 ≈ 5. La diferencia sigue en 398, pero la razón pasó de 200 a casi 5.',
      },
      // Auditoría (3 dic): fuente primaria en vez de Wikipedia. La razón de contraste de WCAG es (L1 + 0,05) ÷ (L2 + 0,05);
      // el 0,05 es la luz ambiente reflejada que se suma a los dos (Understanding SC 1.4.3). Brillo «al aire libre»: fichas
      // técnicas de los fabricantes (Apple, iPhone 14 Pro, 2022: 1000 nits típico y 2000 al aire libre).
      fuente: 'W3C, WCAG 2.2, «contrast ratio»: (L1 + 0,05) ÷ (L2 + 0,05), con la luz ambiente sumada a los dos brillos.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = caso6b(r, ['canicas', 'biblio'], [6, 10]);
          return {
            enunciado: enun6b(q), datos: [D_CAMBIO],
            pasos: [
              { tipo: 'pide', texto: `Piden ${cuant6(q.cx, 0)} ${q.cx.u[0]} hay; esas no cambian.` },
              { tipo: 'datos', texto: `Al inicio la razón es ${q.p} a ${q.q}; solo ${q.cx.g[1] === 'f' ? 'las' : 'los'} ${q.cx.u[1]} ${q.signo > 0 ? 'aumentan' : 'disminuyen'} en ${q.h}. Al final, ${q.rr} a ${q.ss}.` },
              { tipo: 'regla', texto: 'Se escribe el inicio con k, se aplica el cambio solo a la clase que cambia y se iguala a la razón final.', ecuacion: [fr([`${q.p} × `, Kk], [`${q.q} × `, Kk, ` ${q.signo > 0 ? '+' : '−'} ${q.h}`]), ' = ', fr(String(q.rr), String(q.ss))] },
              { tipo: 'cuentas', texto: 'Multiplico en cruz y despejo k.', ecuacion: [`${q.ss * q.p} × `, Kk, ` = ${q.rr * q.q} × `, Kk, ` ${q.signo > 0 ? '+' : '−'} ${q.rr * q.h}`, SEP, Kk, ' = ', K(q.k), SEP, `${q.p} × ${q.k} = `, F(q.A)] },
              { tipo: 'sentido', texto: `Comprueba: ${q.A} y ${q.B2} se simplifican a ${q.rr} y ${q.ss}.` },
            ],
            respuesta: [F(`${q.A} ${q.cx.u[0]}`)],
          };
        }
        const q = caso6(r, ['canicas', 'biblio'], [3, 8], tipo === 2 ? -1 : 1);
        return {
          enunciado: enun6(q), datos: q.cx.datos,
          pasos: [
            { tipo: 'pide', texto: `Piden ${cuant6(q.cx, q.j)} ${q.cx.u[q.j]} había antes del cambio.` },
            { tipo: 'datos', texto: `Antes: ${q.p} a ${q.q}. A las dos clases se les ${q.signo > 0 ? 'suma' : 'resta'} ${q.h}. Después: ${q.rr} a ${q.ss}.` },
            { tipo: 'regla', texto: 'Se escribe el inicio con k, se aplica el cambio a las dos clases y se iguala a la razón final.', ecuacion: ec6(q) },
            { tipo: 'cuentas', texto: 'Multiplico en cruz, despejo k y lo multiplico por las partes de lo que piden.', ecuacion: [Kk, ' = ', K(q.k), SEP, `${q.j ? q.q : q.p} × ${q.k} = `, F(q.x)] },
            { tipo: 'sentido', texto: `Comprueba: antes ${q.A} y ${q.B}; después ${q.A2} y ${q.B2}, que se simplifican a ${q.rr} y ${q.ss}.` },
          ],
          respuesta: [F(`${q.x} ${q.cx.u[q.j]}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 llega lo mismo a las dos clases · 1 cambia una sola clase · 2 se va lo mismo de
    // las dos (nivel examen, San Marcos 2026-II).
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe el inicio con k y aplica el cambio a cada clase.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => caso6b(r, ['canicas', 'biblio'], [2, 5]), q => opciones(q.A, [
            { id: 'est', valor: q.B2, error: 'RP-EST', siFuera: `${q.B2} son ${q.cx.g[1] === 'f' ? 'las' : 'los'} ${q.cx.u[1]} de después; piden ${q.cx.g[0] === 'f' ? 'las' : 'los'} ${q.cx.u[0]}.` },
            { id: 'ini', valor: q.B, error: 'AT-CUAL', siFuera: `${q.B} son ${q.cx.g[1] === 'f' ? 'las' : 'los'} ${q.cx.u[1]} del inicio; piden ${q.cx.g[0] === 'f' ? 'las' : 'los'} ${q.cx.u[0]}.` },
            { id: 'k', valor: q.k, error: 'AT-CONSTANTE', siFuera: `${q.k} es k; ${q.cx.g[0] === 'f' ? 'las' : 'los'} ${q.cx.u[0]} son ${q.p} partes.` },
            { id: 'ambos', valor: (() => { const kk = q.signo * q.h * (q.rr - q.ss) / (q.ss * q.p - q.rr * q.q); return entero(kk) && kk > 0 ? q.p * kk : NaN; })(), error: 'RP-UNGRUPO', siFuera: `Plantear con k está bien, pero el cambio de ${q.h} es solo para ${q.cx.g[1] === 'f' ? 'las' : 'los'} ${q.cx.u[1]}: ${q.cx.g[0] === 'f' ? 'las' : 'los'} ${q.cx.u[0]} no cambian.` },
          ], f0, 4, { enteros: true }));
          return { pregunta: enun6b(q), datos: [D_CAMBIO], opciones: ops,
            solucion: { texto: `Solo cambian ${q.cx.g[1] === 'f' ? 'las' : 'los'} ${q.cx.u[1]}.`, ecuacion: [fr([`${q.p} × `, Kk], [`${q.q} × `, Kk, ` ${q.signo > 0 ? '+' : '−'} ${q.h}`]), ' = ', fr(String(q.rr), String(q.ss)), SEP, Kk, ' = ', K(q.k), SEP, `${q.p} × ${q.k} = `, F(q.A)] } };
        }
        const { c: q, ops } = conOpciones(() => caso6(r, ['reunion', 'canicas', 'biblio'], [2, 6], tipo === 2 ? -1 : 1), opciones6);
        return { pregunta: enun6(q), datos: q.cx.datos, opciones: ops,
          solucion: { texto: `El cambio de ${q.h} va a las dos clases.`, ecuacion: ec6(q).concat([SEP, Kk, ' = ', K(q.k), SEP, `${q.j ? q.q : q.p} × ${q.k} = `, F(q.x)]) } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cuando las cantidades cambian» ----------
  // Comprobados al cargar y aparte en scratchpad e12/aritmetica/cuentas.py:
  // 1 → 6 · 2 → 3/2 · 3 → 2/5 · 4 → 1 · 5 → 2 · 6 → 4 · 7 → 30 · 8 → 20 · 9 → 1 · 10 → 30 ·
  // 11 → 40 (A) · 12 → 28 (E) · 13 → 48 (B) · 14 → 40 (D) · 15 → menor que 3 (C).
  const raz = (x, y) => x / y;
  if ((15 + 5) - (9 + 5) !== 6 || raz(12, 8) !== 1.5 || raz(6, 15) !== raz(2, 5) || raz(12, 12) !== 1 || raz(16, 8) !== 2 || raz(3 * 4 + 4, 4 + 4) !== 2
    || raz(30, 20 + 10) !== 1 || raz(20 - 8, 12 - 8) !== 3 || raz(25 - 5, 15 + 5) !== 1 || raz(18 + 6, 30 + 6) !== 2 / 3 || raz(25 + 10, 15 + 10) !== 7 / 5
    || 16 - 4 !== 12 || raz(16, 12 - 4) !== 2 || raz(48, 36 - 12) !== 2 || raz(35 + 40, 10 + 40) !== 1.5 || !(raz(9 + 1, 3 + 1) < 3)) throw new Error('ejemplos de la idea 6');
  const EJEMPLOS_CA = [
    ejemplo({ nivel: 1, titulo: 'La diferencia no cambia', caso: 'dif|15|9|5',
      enunciado: 'Ana tiene 15 figuritas y Beto, 9. Cada uno recibe 5 figuritas más. ¿Cuántas figuritas le lleva Ana a Beto ahora?',
      datos: [D_RA],
      solucion: [{ texto: 'A los dos se les suma lo mismo: la resta no cambia.', ecuacion: ['(15 + 5) − (9 + 5) = 20 − 14 = ', F('6')] }],
      respuesta: [F('6 figuritas')] }),
    ejemplo({ nivel: 1, titulo: 'La razón sí cambia', caso: 'raz|8|4|4',
      enunciado: 'Dos números son 8 y 4: su razón geométrica es 2. Si a cada uno se le suma 4, ¿cuál es la nueva razón?',
      datos: [D_RG],
      solucion: [{ texto: 'Los números pasan a 12 y 8.', ecuacion: [fr('12', '8'), ' = ', K('3/2')] },
        { texto: 'La razón bajó de 2 a 3/2: se acercó a 1.' }],
      respuesta: [K('3/2')] }),
    ejemplo({ nivel: 1, titulo: 'Triplicar la receta', caso: 'mult|2|5',
      enunciado: 'Una receta lleva 2 tazas de harina por cada 5 de leche. Si se triplica todo, ¿cuál es la razón de harina a leche?',
      datos: [D_RG],
      solucion: [{ texto: 'Al multiplicar las dos por lo mismo, la razón no cambia.', ecuacion: [fr('6', '15'), ' = ', K('2/5')] }],
      respuesta: [K('2/5')] }),
    ejemplo({ nivel: 1, titulo: 'Cambia un solo grupo', caso: 'uno|12|8|4',
      enunciado: 'En un aula hay 12 chicos y 8 chicas. Llegan 4 chicas más. ¿Cuál es ahora la razón de chicos a chicas?',
      datos: [D_RG],
      solucion: [{ texto: 'Solo cambian las chicas: 8 + 4 = 12.', ecuacion: [fr('12', '12'), ' = ', K('1')] }],
      respuesta: [K('1')] }),
    ejemplo({ nivel: 1, titulo: 'Se van parejas', caso: 'van|20|12|4',
      enunciado: 'En una fiesta hay 20 varones y 12 mujeres. Se van 4 parejas. ¿Cuál es ahora la razón de varones a mujeres?',
      datos: [D_PAREJA, D_RG],
      solucion: [{ texto: 'Se resta 4 a cada grupo: 16 varones y 8 mujeres.', ecuacion: [fr('16', '8'), ' = ', K('2')] }],
      respuesta: [K('2')] }),
    ejemplo({ nivel: 2, titulo: 'Volver al inicio', caso: 'reunion|3|1|4|4',
      enunciado: 'En una reunión había 3 varones por cada mujer. Llegaron 4 parejas y ahora hay 2 varones por cada mujer. ¿Cuántas mujeres había al inicio?',
      datos: [D_CAMBIO, D_PAREJA],
      solucion: [{ texto: 'Al inicio: 3k varones y k mujeres. Después: 3k + 4 y k + 4.', ecuacion: [fr(['3 × ', Kk, ' + 4'], [Kk, ' + 4']), ' = ', fr('2', '1')] },
        { texto: 'Se multiplica en cruz.', ecuacion: ['3 × ', Kk, ' + 4 = 2 × ', Kk, ' + 8', SEP, Kk, ' = ', F('4')] }],
      respuesta: [F('4 mujeres')] }),
    ejemplo({ nivel: 2, titulo: 'Se agregan azules', caso: 'b|canicas|3|2|10|10',
      enunciado: 'Una bolsa tiene canicas rojas y azules en razón 3 a 2. Se agregan 10 azules y quedan tantas rojas como azules. ¿Cuántas rojas hay?',
      datos: [D_CAMBIO],
      solucion: [{ texto: 'Rojas: 3k. Azules: 2k, y luego 2k + 10. Al final son iguales.', ecuacion: ['3 × ', Kk, ' = 2 × ', Kk, ' + 10', SEP, Kk, ' = ', K('10')] },
        { texto: 'Las rojas no cambian.', ecuacion: ['3 × ', K('10'), ' = ', F('30')] }],
      respuesta: [F('30 rojas')] }),
    ejemplo({ nivel: 2, titulo: 'Se sacan de los dos', caso: 'canicas|5|3|4|-8',
      enunciado: 'Dos cajas tienen libros en razón 5 a 3. Se sacan 8 libros de cada caja y la razón queda 3 a 1. ¿Cuántos libros tenía la primera caja?',
      datos: [D_CAMBIO],
      solucion: [{ texto: 'Antes: 5k y 3k. Después: 5k − 8 y 3k − 8.', ecuacion: [fr(['5 × ', Kk, ' − 8'], ['3 × ', Kk, ' − 8']), ' = ', fr('3', '1')] },
        { texto: 'Se multiplica en cruz y se despeja k.', ecuacion: ['5 × ', Kk, ' − 8 = 9 × ', Kk, ' − 24', SEP, '4 × ', Kk, ' = 16', SEP, Kk, ' = ', K('4')] },
        { texto: 'La primera caja tenía 5 partes.', ecuacion: ['5 × ', K('4'), ' = ', F('20')] }],
      respuesta: [F('20 libros')] }),
    ejemplo({ nivel: 2, titulo: 'Pasar de uno a otro', caso: 'pasa|5|3|40',
      enunciado: 'Ana y Beto tienen 40 figuritas en razón 5 a 3. Ana le regala 5 a Beto. ¿Cuál es ahora la razón de las figuritas de Ana a las de Beto?',
      datos: [D_CAMBIO],
      solucion: [{ texto: 'El total tiene 8 partes de 5: Ana tiene 25 y Beto, 15.', ecuacion: [Kk, ' = 40 ÷ 8 = ', K('5')] },
        { texto: 'Ana pierde 5 y Beto gana 5: el total no cambia.', ecuacion: [fr('20', '20'), ' = ', K('1')] }],
      respuesta: [K('1')] }),
    ejemplo({ nivel: 2, titulo: 'Sumar a los dos números', caso: 'num|3|5|6',
      enunciado: 'Dos números están en razón 3 a 5. Si a cada uno se le suma 6, la razón queda 2 a 3. ¿Cuál es el mayor?',
      datos: [D_CAMBIO],
      solucion: [{ texto: 'Antes: 3k y 5k. Después: 3k + 6 y 5k + 6.', ecuacion: [fr(['3 × ', Kk, ' + 6'], ['5 × ', Kk, ' + 6']), ' = ', fr('2', '3')] },
        { texto: 'Se multiplica en cruz y se despeja k.', ecuacion: ['9 × ', Kk, ' + 18 = 10 × ', Kk, ' + 12', SEP, Kk, ' = ', K('6')] },
        { texto: 'El mayor tiene 5 partes.', ecuacion: ['5 × ', K('6'), ' = ', F('30')] }],
      respuesta: [F('30')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, E, B, D, C.
    ejemplo({ nivel: 3, titulo: 'Llegan diez parejas', caso: 'reunion|5|3|5|10',
      enunciado: 'En una reunión hay 5 varones por cada 3 mujeres. Llegan 10 parejas y la razón queda 7 a 5. ¿Cuántas personas había al inicio?',
      datos: [D_CAMBIO, D_PAREJA],
      alternativas: ['40', '60', '25', '15', '8'], correcta: '40',
      solucion: [{ texto: 'Antes: 5k y 3k. Después: 5k + 10 y 3k + 10.', ecuacion: [fr(['5 × ', Kk, ' + 10'], ['3 × ', Kk, ' + 10']), ' = ', fr('7', '5')] },
        { texto: 'Se multiplica en cruz y se despeja k.', ecuacion: ['25 × ', Kk, ' + 50 = 21 × ', Kk, ' + 70', SEP, Kk, ' = ', K('5')] },
        { texto: 'Al inicio había 25 varones y 15 mujeres.', ecuacion: ['25 + 15 = ', F('40')] }],
      explica: '**B** cuenta a todos después de que llegan; **C** da solo los varones; **D** da solo las mujeres, y **E** da las partes del inicio, 5 + 3.',
      respuesta: [{ negrita: 'A' }, ', ', F('40 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Dos maneras de irse', caso: 'dos|16|12',
      enunciado: 'En un taller, si se fueran 4 varones quedarían tantos varones como mujeres. Si en cambio se fueran 4 mujeres, quedarían 2 varones por cada mujer. ¿Cuántas personas hay?',
      datos: [D_RG],
      alternativas: ['24', '12', '16', '32', '28'], correcta: '28',
      solucion: [{ texto: 'Lo primero dice que hay 4 varones más que mujeres. Lo segundo, que los varones son el doble de las mujeres menos 4.', ecuacion: ['m + 4 = 2 × (m − 4)'] },
        { texto: 'Entonces m = 12 mujeres y 16 varones.', ecuacion: ['16 + 12 = ', F('28')] }],
      explica: '**A** cuenta a todos después de que se van 4; **B** da las mujeres; **C** da los varones, y **D** suma a los 28 los 4 que se iban.',
      respuesta: [{ negrita: 'E' }, ', ', F('28 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Se sacan azules', caso: 'b|canicas|4|3|12|-12',
      enunciado: 'Una bolsa tiene canicas rojas y azules en razón 4 a 3. Se sacan 12 azules y la razón queda 2 a 1. ¿Cuántas rojas hay?',
      datos: [D_CAMBIO],
      alternativas: ['24', '48', '36', '12', '84'], correcta: '48',
      solucion: [{ texto: 'Rojas: 4k. Azules: 3k, y luego 3k − 12.', ecuacion: [fr(['4 × ', Kk], ['3 × ', Kk, ' − 12']), ' = ', fr('2', '1')] },
        { texto: 'Se multiplica en cruz y se despeja k.', ecuacion: ['4 × ', Kk, ' = 6 × ', Kk, ' − 24', SEP, Kk, ' = ', K('12')] },
        { texto: 'Las rojas son 4 partes y no cambian.', ecuacion: ['4 × ', K('12'), ' = ', F('48')] }],
      explica: '**A** da las azules que quedan; **C** da las azules del inicio; **D** da k, y **E** da todas las canicas del inicio.',
      respuesta: [{ negrita: 'B' }, ', ', F('48 rojas')] }),
    ejemplo({ nivel: 3, titulo: 'Cuánto agregar', caso: 'agr|7|2|25',
      enunciado: 'Dos números están en razón 7 a 2, y su diferencia es 25. ¿Qué número hay que sumarle a cada uno para que su razón sea 3 a 2?',
      datos: [D_CAMBIO],
      alternativas: ['5', '25', '10', '40'], correcta: '40',
      solucion: [{ texto: 'La diferencia tiene 7 − 2 = 5 partes, y vale 25.', ecuacion: [Kk, ' = 25 ÷ 5 = ', K('5')] },
        { texto: 'Los números son 7 partes y 2 partes.', ecuacion: ['7 × ', K('5'), ' = 35', SEP, '2 × ', K('5'), ' = 10'] },
        { texto: 'Se suma lo mismo, x, y se iguala a 3/2.', ecuacion: [fr(['35 + ', X], ['10 + ', X]), ' = ', fr('3', '2'), SEP, '70 + 2 × ', X, ' = 30 + 3 × ', X, SEP, X, ' = ', F('40')] }],
      explica: '**A** da k; **B** copia la diferencia, y **C** da el menor de los dos números.',
      respuesta: [{ negrita: 'D' }, ', ', F('40')] }),
    ejemplo({ nivel: 3, titulo: '¿Sube o baja?', caso: 'sube|3',
      enunciado: 'Dos números positivos a y b cumplen que a ÷ b = 3. A los dos se les suma el mismo número positivo. ¿Qué pasa con la razón de a a b?',
      datos: [D_RA, D_RG],
      alternativas: ['Sigue en 3', 'Sube a más de 3', 'Baja, pero sigue mayor que 1', 'Baja a menos de 1', 'Depende de cuánto se sume: puede subir'], correcta: 'Baja, pero sigue mayor que 1',
      solucion: [{ texto: 'La diferencia no cambia y los dos números crecen: la razón se acerca a 1, pero a sigue siendo mayor que b.', ecuacion: ['a = 9, b = 3, +1: ', fr('10', '4'), ' = 2,5'] }],
      explica: '**A** confunde sumar con multiplicar; **B** y **E** creen que crece; **D** cree que b alcanza a a, pero la diferencia sigue igual.',
      respuesta: [{ negrita: 'C' }, ', ', F('baja, y sigue mayor que 1')] }),
  ];
  cambios.ejemplos = EJEMPLOS_CA;
  juntar('cambios', EJEMPLOS_CA, []);

  // ====================================================================================================================
  const GLOSARIO = [
    { termino: 'razón aritmética', formas: ['razón aritmética', 'razones aritméticas'], def: 'Comparación de dos cantidades por resta: cuánto le lleva la primera a la segunda, en la misma unidad.',
      simple: 'Cuánto le lleva una cantidad a otra: se resta.',
      ejemplos: ['De 9 kg a 5 kg, la razón aritmética es 4 kg.', 'De 20 a 32, es −12: la primera es menor.', 'Lleva la unidad de las cantidades.'] },
    { termino: 'razón geométrica', simbolo: 'k', formas: ['razón geométrica', 'razones geométricas'], def: 'Comparación de dos cantidades por división: cuántas veces cabe la segunda en la primera. «Razón» sola es esta.',
      simple: 'Cuántas veces cabe una cantidad en otra: se divide.',
      ejemplos: ['De 20 a 5, la razón geométrica es 4.', 'De 3 a 9, es 1/3.', 'No lleva unidad si las dos están en la misma.'] },
    { termino: 'antecedente', formas: ['antecedentes', 'antecedente'], def: 'El primer término de una razón: el que se nombra primero y va arriba en a/b.',
      simple: 'El que se nombra primero en una comparación.',
      ejemplos: ['En la razón de 8 a 5, es 8.', 'En «de la jarra al vaso», es la jarra.', 'En a/b, es a.'] },
    { termino: 'consecuente', formas: ['consecuentes', 'consecuente'], def: 'El segundo término de una razón: el que se nombra después y va abajo en a/b.',
      simple: 'El que se nombra segundo en una comparación.',
      ejemplos: ['En la razón de 8 a 5, es 5.', 'En «del vaso a la jarra», es la jarra.', 'En a/b, es b.'] },
    { termino: 'proporción', formas: ['proporciones', 'proporción'], def: 'Igualdad de dos razones: a/b = c/d, que se lee «a es a b como c es a d».',
      simple: 'Dos comparaciones que dicen lo mismo con números distintos.',
      ejemplos: ['1/2 = 5/10 es una proporción.', '3 de arroz por 6 de agua y 1 por 2 forman una proporción.', '2/3 y 3/4 no: comparan distinto.'] },
    { termino: 'extremos', formas: ['extremos', 'extremo'], def: 'En a/b = c/d, el primer término y el último: a y d.',
      simple: 'Los dos números de las puntas de una proporción.',
      ejemplos: ['En 1/2 = 5/10, son 1 y 10.', 'En a/b = c/d, son a y d.', 'Su producto es igual al de los medios.'] },
    { termino: 'medios', formas: ['medios', 'medio'], def: 'En a/b = c/d, los dos términos del centro: b y c.',
      simple: 'Los dos números del centro de una proporción.',
      ejemplos: ['En 1/2 = 5/10, son 2 y 5.', 'En a/b = c/d, son b y c.', 'Si los dos medios son iguales, la proporción es continua.'] },
    { termino: 'cuarta proporcional', formas: ['cuarta proporcional'], def: 'El cuarto término d que completa a/b = c/d cuando se conocen a, b y c.',
      simple: 'El número que falta para completar una proporción.',
      ejemplos: ['La de 1, 2 y 5 es 10, porque 1/2 = 5/10.', 'La de 2, 3 y 8 es 12.', 'Se halla con los productos cruzados.'] },
    { termino: 'partes iguales', formas: ['partes iguales', 'parte igual'], def: 'En una razón p a q, cada una de las p o q porciones del mismo tamaño, k.',
      simple: 'Pedazos del mismo tamaño en que se reparte una cantidad.',
      ejemplos: ['En la razón 2 a 3, a tiene 2 partes y b, 3.', 'Si cada parte vale 5, a = 10 y b = 15.', 'El total tiene 2 + 3 = 5 partes.'] },
    { termino: 'total', formas: ['total'], def: 'Todo lo que se junta: la suma de las clases que se comparan, sin ninguna otra.',
      simple: 'Todo junto: lo de una clase más lo de la otra.',
      ejemplos: ['8 lápices y 12 lapiceros: total, 20 útiles.', 'Con razón 2 a 3, el total tiene 5 partes.', 'Si hay otra clase, no entra en este total.'] },
    { termino: 'serie de razones iguales', formas: ['serie de razones iguales', 'series de razones iguales', 'serie de razones'], def: 'Varias razones geométricas que valen lo mismo, escritas seguidas: a/b = c/d = e/f.',
      simple: 'Varias comparaciones que valen lo mismo, una detrás de otra.',
      ejemplos: ['2/3 = 4/6 = 6/9 es una serie.', 'Su valor común se llama k.', 'Tres ramos de 2 rosas por cada 3 claveles forman una serie.'] },
    { termino: 'término común', formas: ['término común', 'términos comunes'], def: 'Cantidad que aparece en dos razones distintas y permite juntarlas en una sola.',
      simple: 'Lo que se repite en dos comparaciones y las une.',
      ejemplos: ['En «2 rosas por 3 claveles» y «6 claveles por 5 lirios», son los claveles.', 'Para juntarlas, se iguala su número.', 'El dólar, al pasar de soles a euros.'] },
    { termino: 'media aritmética', simbolo: 'M_A', formas: ['media aritmética', 'medias aritméticas', 'promedio'], def: 'Para dos números, su suma dividida entre 2: reparte la suma en dos partes iguales.',
      simple: 'Lo que tocaría a cada uno si se reparte el total en partes iguales.',
      ejemplos: ['De 10 y 20 es 15.', 'Dos pilas de 3 y 7 libros quedan de 5 y 5.', 'Sirve cuando se conserva la suma.'] },
    { termino: 'media geométrica', simbolo: 'M_G', formas: ['media geométrica', 'medias geométricas'], def: 'Para dos números positivos, el número que multiplicado por sí mismo da su producto: √(a × b).',
      simple: 'El número que, por sí mismo, da lo mismo que los dos multiplicados.',
      ejemplos: ['De 2 y 8 es 4, porque 4 × 4 = 2 × 8.', 'Es el lado de un cuadrado con la superficie de un rectángulo.', 'Sirve cuando se conserva el producto.'] },
    { termino: 'media armónica', simbolo: 'M_H', formas: ['media armónica', 'medias armónicas'], def: 'Para a y b positivos: 2 × a × b ÷ (a + b). Es la menor de las tres.',
      simple: 'La media que sirve para rapideces de ida y vuelta.',
      ejemplos: ['De 2 y 6 es 3.', 'De 10 y 15 es 12.', 'Queda más cerca del número menor.'] },
    { termino: 'proporción continua', formas: ['proporción continua', 'proporciones continuas'], def: 'Proporción cuyos dos medios son el mismo número; ese número es la media proporcional y el último, la tercera proporcional.',
      simple: 'Una proporción con el mismo número en los dos medios.',
      ejemplos: ['2/6 = 6/18 es continua.', 'En 1/3 = 3/9, la media proporcional es 3.', 'En 1/3 = 3/9, la tercera proporcional es 9.'] },
    { termino: 'pareja', formas: ['parejas', 'pareja'], def: 'Aquí, un varón y una mujer que llegan o se van juntos: suman o restan uno a cada grupo.',
      simple: 'Dos personas, una de cada grupo, que llegan juntas.',
      ejemplos: ['Si llegan 3 parejas, hay 3 varones y 3 mujeres más.', 'Si se va una pareja, cada grupo pierde uno.', 'Las parejas no cambian la resta de los dos grupos.'] },
    { termino: 'antes y después', formas: ['antes y después'], def: 'Los dos momentos de un problema con cambios: las cantidades de cada momento se comparan entre sí, nunca mezcladas.',
      simple: 'El momento del inicio y el del final, cada uno con sus números.',
      ejemplos: ['Antes: 12 y 3. Después: 18 y 9.', 'La razón de antes es 4; la de después, 2.', 'No se compara 12 de antes con 9 de después.'] },
  ];

  // ======================= Laboratorio (juego libre, sin preguntas) =======================
  // Mesa 3D (Mesa 8, 22 dic 2026; docs/3d.md): una serie de razones iguales en ancho, alto y fondo. Todo sale de
  // nucleo/escalas3d.js (pieza ari-escala-3d): la figura, la lectura y los retos usan los mismos enteros. Naranja, las
  // medidas de la copia (antecedentes); turquesa, las del otro objeto (consecuentes); carmín, el valor de cada razón.
  // No usa los números de las Predice (4 : 6 : 5 de las flores ni 4 : 6 = 6 : 9 del jugo). Los dos objetos de cada caso
  // van en la misma unidad, como pide la regla de la idea 1.
  const e3 = val => (typeof module === 'object' && module.exports ? require('../../../nucleo/escalas3d.js') : self.Escalas3D).escena(val);
  const esCopia = (val, caso) => val.caso === caso && e3(val).iguales;
  const medida = (id, etiqueta, inicio) => ({ id, etiqueta, color: 'c-o', min: 1, max: 12, paso: 1, inicio, decimales: 0 });
  const mesaEscalas3d = {
    id: 'escalas-3d', titulo: 'Copias en otro tamaño', pieza: 'ari-escala-3d',
    consigna: 'Cambia las medidas naranjas y gira la figura para ver el fondo.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'iglesia', texto: 'Iglesia' }, { valor: 'librero', texto: 'Librero' },
        { valor: 'cajas', texto: 'Fósforos' }, { valor: 'barra', texto: 'Barra y cubo' }], inicio: 'iglesia' },
      medida('ancho', 'Ancho', 6), medida('alto', 'Alto', 9), medida('fondo', 'Fondo', 8),
    ],
    dibujo: val => ({ datos: e3(val).datos, estado: {} }),
    lectura: val => {
      // Cada razón no se corta al final de la línea: por dentro lleva espacios duros. Con dos decimales, dos razones
      // distintas nunca se leen iguales (lo comprueba la prueba de la unidad).
      const r = e3(val), [x, y, z] = r.copia, H = '\u00a0', vale = (p, q) => [`${H}${entero(100 * p / q) ? '=' : '≈'}${H}`, K(f2(p / q))];
      if (r.caso === 'barra') return ['Ancho/alto: ', O(x), '/', O(y), ...vale(x, y), '; alto/fondo: ', O(y), '/', O(z), ...vale(y, z)];
      // En los fósforos, cada razón se lee como «por cuánto»; si el factor está redondeado, lleva ≈.
      if (r.caso === 'cajas') return [...r.razones.flatMap((q, i) => [`${['Ancho', '; alto', '; fondo'][i]}${H}${entero(100 * q.v) ? '' : `≈${H}`}×${H}`, K(f2(q.v))]),
        '. Volumen: ', O(f0(r.vCopia)), '/', I(r.vBase), ...vale(r.vCopia, r.vBase)];
      return r.razones.flatMap((q, i) => [[`Ancho${H}`, `; alto${H}`, `; fondo${H}`][i], O(q.p), '/', I(q.q), ...vale(q.p, q.q)]);
    },
    invitaciones: [
      { texto: 'Corrige la copia: que sus tres razones con la maqueta sean iguales.',
        logrado: val => esCopia(val, 'iglesia'),
        bien: 'Las tres razones forman una serie: la copia es la maqueta en otro tamaño.',
        pista: 'La maqueta mide 12, 18 y 24. Divide cada medida naranja entre la suya y compara.' },
      { texto: 'Guarda dos libreros que se vean iguales de frente, pero no de lado.',
        logrado: (val, gs) => val.caso === 'librero' && gs.some(q => q.caso === 'librero' && q.ancho === val.ancho && q.alto === val.alto && q.fondo !== val.fondo)
          && gs.some(q => q.caso === 'librero' && q.ancho === val.ancho && q.alto === val.alto && q.fondo === val.fondo),
        testigo: [{ caso: 'librero', ancho: 6, alto: 9, fondo: 8 }, { caso: 'librero', ancho: 6, alto: 9, fondo: 3 }],
        bien: 'De frente son iguales: mismo ancho y mismo alto. Al girarlos, uno es más hondo.',
        pista: 'Guarda uno, cambia solo el fondo y guarda el otro.' },
      { texto: 'Copia el librero sin deformarlo, con 6 dm de alto.',
        logrado: val => esCopia(val, 'librero') && val.alto === 6,
        bien: 'El alto baja a la mitad, y el ancho y el fondo también.',
        pista: 'El original mide 12 dm de alto. ¿Qué parte de 12 es 6?' },
      { texto: 'Haz una caja de fósforos con la misma forma y 27 veces el volumen.',
        logrado: val => esCopia(val, 'cajas') && e3(val).veces === 27,
        bien: 'Cada medida es el triple, y entran 3 × 3 × 3 = 27 cajas chicas.',
        pista: 'Prueba el doble de cada medida y cuenta las cajas de adentro.' },
      { texto: 'Con alto 4, haz una barra más ancha que el cubo y de igual volumen.',
        logrado: val => val.caso === 'barra' && val.alto === 4 && val.ancho > 4 && e3(val).vCopia === e3(val).vBase,
        bien: 'Las dos razones son iguales: ancho, alto y fondo forman una proporción continua.',
        pista: 'El cubo tiene 64 cm³. Si duplicas el ancho, ¿qué le pasa al fondo?' },
      { texto: 'Guarda dos copias de distinto tamaño, sin deformar la maqueta.',
        logrado: (val, gs) => esCopia(val, 'iglesia') && gs.some(q => esCopia(q, 'iglesia') && q.alto !== val.alto) && gs.some(q => esCopia(q, 'iglesia') && q.alto === val.alto),
        testigo: [{ caso: 'iglesia', ancho: 6, alto: 9, fondo: 12 }, { caso: 'iglesia', ancho: 4, alto: 6, fondo: 8 }],
        bien: 'En cada copia, las tres razones valen lo mismo; de una a otra, ese valor cambia.',
        pista: 'La maqueta mide 12, 18 y 24: divide las tres medidas entre el mismo número.' },
    ],
  };

  return {
    unidad: 'aritmetica.razones-y-proporciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-proporcion.js', '/nucleo/escalas3d.js', '/nucleo/kit/piezas/ari-escala-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-bazar.js', '/contenido/escenas/aritmetica/razones-y-proporciones.js'],
    letras: {
      a: 'la primera cantidad que se compara (el antecedente)',
      b: 'la segunda cantidad que se compara (el consecuente)',
      c: 'el antecedente de la segunda razón de una proporción o una serie',
      d: 'el consecuente de la segunda razón de una proporción o una serie',
      e: 'el antecedente de la tercera razón de una serie',
      f: 'el consecuente de la tercera razón de una serie',
      r: 'la razón aritmética: a − b',
      k: 'el valor de una razón geométrica; en una razón «p a q», lo que vale cada parte',
      p: 'cuántas partes tiene a en la razón',
      q: 'cuántas partes tiene b en la razón',
      h: 'lo que se suma (o se quita) a cada cantidad',
      x: 'el término que se busca; cada ejercicio dice cuál es',
      M_A: 'la media aritmética',
      M_G: 'la media geométrica',
      M_H: 'la media armónica',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'En la matemática griega había longitudes que ninguna unidad común medía un número entero de veces. La teoría atribuida a Eudoxo, conservada en el libro V de los Elementos de Euclides, comparaba esas magnitudes por sus múltiplos. Una proporción afirma que dos comparaciones son iguales: primero se decide qué se compara y en qué orden.',
      pregunta: '¿Cómo compararías dos largos sin una regla común?',
      fuente: { titulo: 'O’Connor y Robertson, Eudoxus — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Eudoxus/' },
    },
    ideas: [comparar, proporcion, partes, serie, medias, cambios],
    laboratorio: [mesaEscalas3d],
    laboratorioIdeas: { 'escalas-3d': ['proporcion', 'serie', 'medias'] },
  };
});
