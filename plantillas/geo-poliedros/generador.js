/*
 * Generador «Poliedros»: la práctica de las cuatro ideas de geometria.poliedros
 * (contenido/teoria/geometria/poliedros.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['geo-poliedros']) y en Node (require). Propuesta: docs/etapa17/propuesta-geometria.md. Etapa 17:
 * la unidad no tenía práctica por idea (solo la escena compartida plantillas/solidos).
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   elementos  contar (1): caras, vértices o aristas de un prisma o una pirámide · inverso (2): de una cuenta a otra ·
 *              pegados (3): dos pirámides pegadas por la base, o un prisma con una pirámide encima
 *   euler      falta (1): el que falta con C + V = A + 2 · lados (2): las aristas por los lados de las caras ·
 *              vertices (3): los vértices desde las caras, con los dos pasos
 *   regulares  nombre (1): las aristas de un regular con nombre · hueco (2): lo que falta para 360° en un vértice ·
 *              nm (3): el regular que sale de n y m, sin la tabla
 *   medidas    diag (1): una diagonal del cubo desde la arista · tetra (2): la altura del tetraedro regular o su arista ·
 *              inversa (3): de una diagonal a la otra, o a la suma de las aristas
 * Todos se resuelven con el texto (sin figura).
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE13 y GE11
 * (documentados) y GE-POLI1 a GE-POLI10 (hipótesis de la etapa 17) de docs/investigacion/geometria-ideas-erroneas.md.
 * Cada explicación dice qué es el valor que dio el alumno. Cuentas comprobadas aparte (casos.json, «verificacion») y en
 * generador.test.js, que arma cada sólido con sus caras y cuenta, y mide las longitudes con coordenadas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-poliedros';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const RESPALDO = { GE11: 'documentado', GE13: 'documentado' };
  const er = (id, valor, explicacion, texto) => ({ id, valor, explicacion, texto, respaldo: RESPALDO[id] || 'hipotesis', fuente: GE });
  const R2 = Math.SQRT2, R3 = Math.sqrt(3), R6 = Math.sqrt(6);
  const rz = (k, n) => (k === 1 ? `√${n}` : `${f(k)}√${n}`);

  const D = {
    elem: 'Cara: cada polígono plano del sólido. Arista: borde donde se juntan dos caras. Vértice: punto donde terminan las aristas.',
    prismaDef: 'Prisma: dos bases iguales, una frente a la otra, y una cara lateral por cada lado de la base.',
    pirDef: 'Pirámide: una base y una cara lateral triangular por cada lado de la base; todas llegan a la punta.',
    prisma: 'Prisma con base de n lados: C = n + 2, V = 2n, A = 3n.',
    pir: 'Pirámide con base de n lados: C = n + 1, V = n + 1, A = 2n.',
    cva: 'C: el número de caras. V: el de vértices. A: el de aristas.',
    euler: 'Teorema de Euler, en un poliedro convexo: C + V = A + 2.',
    lados: 'Cada arista es lado de dos caras: los lados de todas las caras suman 2A.',
    puntas: 'Cada arista une 2 vértices: si a cada vértice llegan m aristas, m · V = 2A.',
    tabla: 'Caras: tetraedro, 4 triángulos; hexaedro, 6 cuadrados; octaedro, 8 triángulos; dodecaedro, 12 pentágonos; icosaedro, 20 triángulos.',
    int: 'Ángulo interior de un polígono regular de n lados: 180° · (n − 2) ÷ n.',
    cubo: 'Cubo de arista a: diagonal de una cara, d = a√2; diagonal del cubo, D = a√3.',
    tetra: 'Tetraedro regular de arista a: altura, h = a√6/3.',
  };
  const NOM = { C: 'caras', V: 'vértices', A: 'aristas' }, ART = { C: 'las', V: 'los', A: 'las' };
  const cuant = e => (e === 'V' ? '¿Cuántos vértices' : `¿Cuántas ${NOM[e]}`);
  const baseDe = n => ({ 3: 'de base triangular', 4: 'de base cuadrada', 5: 'de base pentagonal', 6: 'de base hexagonal' })[n] || `con base de ${n} lados`;
  const CUENTA = {
    prisma: n => ({ C: n + 2, V: 2 * n, A: 3 * n }),
    piramide: n => ({ C: n + 1, V: n + 1, A: 2 * n }),
    bipiramide: n => ({ C: 2 * n, V: n + 2, A: 3 * n }),
    torre: n => ({ C: 2 * n + 1, V: 2 * n + 1, A: 4 * n }),
  };
  const formula = (tipo, e, n) => (tipo === 'prisma' ? { A: `3 · ${n}`, V: `2 · ${n}`, C: `${n} + 2` } : { A: `2 · ${n}`, V: `${n} + 1`, C: `${n} + 1` })[e];

  // ---------- Idea 1: caras, aristas y vértices ----------
  function contar(rng) {
    const tipo = rng.elegir(['prisma', 'piramide']), n = rng.entero(7, 16), e = rng.elegir(['C', 'V', 'A']), c = CUENTA[tipo](n), pr = tipo === 'prisma';
    const obj = rng.elegir(pr ? ['Un bloque de madera', 'Una vela', 'Un jabón artesanal', 'Una caja de regalo cerrada'] : ['Un pisapapeles de vidrio', 'Un adorno de madera', 'Un bloque de yeso']);
    const partes = pr ? { C: `2 + ${n}`, V: `${n} + ${n}`, A: `${n} + ${n} + ${n}` }[e] : { C: `${n} + 1`, V: `${n} + 1`, A: `${n} + ${n}` }[e];
    const errores = [];
    if (e === 'A') errores.push(er('GE-POLI1', pr ? 2 * n : n, pr ? `${2 * n} son las aristas de las dos bases. Faltan las ${n} laterales, que unen una base con la otra.` : `${n} son las aristas de la base. Faltan las ${n} laterales, que suben a la punta.`),
      er('GE-POLI3', pr ? 6 * n : 4 * n, `${pr ? 6 * n : 4 * n} son los lados de todas las caras. Cada arista es lado de dos caras: quedó contada dos veces.`));
    if (e === 'V') errores.push(er('GE-POLI1', n, pr ? `${n} son las esquinas de una sola base. La otra base tiene otras ${n}.` : `${n} son las esquinas de la base. Falta la punta, que también es un vértice.`),
      er('GE-POLI1', pr ? n + 1 : 2 * n, pr ? `${n + 1} serían los de una pirámide. El prisma tiene dos bases de ${n} esquinas.` : `${2 * n} serían los de un prisma, con dos bases. La pirámide tiene una base y una punta.`));
    if (e === 'C') errores.push(er('GE13', pr ? n + 1 : n, pr ? `${n + 1} cuenta las laterales y una sola base. La base de abajo también es una cara.` : `${n} son las caras laterales. La base, aunque quede abajo, también es una cara.`),
      er('GE-POLI1', pr ? n : n + 2, pr ? `${n} son las caras laterales. Las 2 bases también son caras.` : `${n + 2} serían las de un prisma, con dos bases. La pirámide tiene una sola.`));
    for (const o of ['C', 'V', 'A']) if (o !== e) errores.push(er('GE-POLI1', c[o], `${c[o]} es el número de ${NOM[o]}. Aquí se piden ${ART[e]} ${NOM[e]}.`));
    return { enunciado: [`${obj} tiene forma de ${pr ? 'prisma' : 'pirámide'} ${baseDe(n)}.`], pregunta: [`${cuant(e)} tiene?`], datos: [pr ? D.prismaDef : D.pirDef, D.elem], valor: c[e], u: '', errores,
      solucion: [[pr ? { C: 'Las 2 bases y una cara lateral por cada lado de la base:', V: 'Las esquinas de una base y las de la otra:', A: 'Las aristas de una base, las de la otra y las laterales:' }[e] : { C: 'Una cara lateral por cada lado de la base, y la base:', V: 'Las esquinas de la base y la punta:', A: 'Las aristas de la base y las laterales:' }[e]], [`${partes} = `, v('x', `${c[e]}`), '.']],
      _datos: { tipo: 'contar', idea: 'elementos', nivel: 1, familia: tipo, n, pide: e } };
  }
  function inverso(rng) {
    const tipo = rng.elegir(['prisma', 'piramide']), n = rng.entero(5, 15), c = CUENTA[tipo](n), pr = tipo === 'prisma';
    const [dato, e] = rng.elegir(pr ? [['A', 'V'], ['A', 'C'], ['V', 'C'], ['C', 'A'], ['V', 'A'], ['C', 'V']] : [['A', 'C'], ['A', 'V'], ['C', 'A'], ['V', 'A']]);
    const despeje = pr ? { A: `3n = ${c.A}`, V: `2n = ${c.V}`, C: `n + 2 = ${c.C}` }[dato] : { A: `2n = ${c.A}`, V: `n + 1 = ${c.V}`, C: `n + 1 = ${c.C}` }[dato];
    const crudo = pr ? { A: 3 * c[dato], V: 2 * c[dato], C: c[dato] + 2 }[e] : { A: 2 * c[dato], V: c[dato] + 1, C: c[dato] + 1 }[e];
    const otra = CUENTA[pr ? 'piramide' : 'prisma'](n)[e];
    return { enunciado: [`${pr ? 'Un prisma' : 'Una pirámide'} tiene ${c[dato]} ${NOM[dato]}.`], pregunta: [`${cuant(e)} tiene?`], datos: [pr ? D.prisma : D.pir, D.cva], valor: c[e], u: '',
      errores: [er('GE-POLI1', n, `${n} son los lados de la base. Falta pasar a ${ART[e]} ${NOM[e]}: ${formula(tipo, e, n)}.`),
        er('GE-POLI1', crudo, `${crudo} sale de poner ${c[dato]} en el lugar de n. Primero se halla la base: n = ${n}.`),
        er('GE-POLI1', otra, `${otra} es la cuenta de ${pr ? 'una pirámide' : 'un prisma'} con esa base, no la de ${pr ? 'un prisma' : 'una pirámide'}.`),
        er('GE-POLI1', c[dato] + (pr ? 2 : 1), `${c[dato] + (pr ? 2 : 1)} le suma a ${c[dato]} sin hallar la base. Primero se despeja n = ${n}.`)],
      solucion: [['Primero la base: ', despeje, `, así que n = ${n}.`], [`Después lo que piden: ${formula(tipo, e, n)} = `, v('x', `${c[e]}`), '.']],
      _datos: { tipo: 'inverso', idea: 'elementos', nivel: 2, familia: tipo, n, dato, pide: e } };
  }
  function pegados(rng) {
    const bi = rng.entero(0, 1) === 0, n = rng.entero(3, 10), e = rng.elegir(['C', 'V', 'A']);
    const c = CUENTA[bi ? 'bipiramide' : 'torre'](n), pi = CUENTA.piramide(n), pr = CUENTA.prisma(n), uno = bi ? pi[e] : pr[e], suma = uno + pi[e], quita = { C: 2, V: n, A: n }[e];
    const que = { C: 'las dos caras pegadas quedan adentro y ya no son caras', V: `los ${n} vértices de la base pegada son los mismos en los dos`, A: `las ${n} aristas de la base pegada son las mismas en los dos` }[e];
    const errores = [er('GE-POLI5', suma, `${suma} suma las cuentas de los dos sólidos sueltos. Al pegarlos, ${que}.`),
      er('GE-POLI1', uno, `${uno} es la cuenta de uno solo de los dos sólidos. Falta lo que agrega el otro.`)];
    if (e === 'C') errores.push(er('GE-POLI5', suma - 1, `${suma - 1} quita una sola cara. Son dos las que quedan adentro: una de cada sólido.`));
    if (e === 'V') errores.push(er('GE-POLI1', bi ? n : 2 * n, bi ? `${n} son los vértices de la base del medio. Faltan las dos puntas.` : `${2 * n} son los vértices del prisma. Falta la punta.`));
    if (e === 'A') errores.push(er('GE-POLI1', 2 * n, bi ? `${2 * n} son las aristas que van a las dos puntas. Faltan las ${n} de la base del medio.` : `${2 * n} son las aristas de la pirámide sola. Faltan las del prisma.`));
    for (const o of ['A', 'C', 'V']) if (o !== e) errores.push(er('GE-POLI1', c[o], `${c[o]} es el número de ${NOM[o]} del sólido. Aquí se piden ${ART[e]} ${NOM[e]}.`));
    return { enunciado: [bi ? `Se pegan por la base dos pirámides iguales ${baseDe(n)}.` : `Sobre un prisma ${baseDe(n)} se pega una pirámide con la misma base, que tapa toda la cara de arriba.`], pregunta: [`${cuant(e)} tiene el sólido que resulta?`],
      datos: bi ? [D.pir, D.cva] : [D.prisma, D.pir, D.cva], valor: c[e], u: '', errores,
      solucion: [[`Se suman los dos sólidos y se quita lo que se repite: ${que}.`], [`${uno} + ${pi[e]} − ${quita} = `, v('x', `${c[e]}`), '.']],
      _datos: { tipo: 'pegados', idea: 'elementos', nivel: 3, familia: bi ? 'bipiramide' : 'torre', n, pide: e } };
  }

  // ---------- Idea 2: el teorema de Euler ----------
  const POLIG = { 3: ['triángulo', 'triángulos'], 4: ['cuadrilátero', 'cuadriláteros'], 5: ['pentágono', 'pentágonos'], 6: ['hexágono', 'hexágonos'], 8: ['octógono', 'octógonos'] };
  const MIXTOS = [[[8, 3], [6, 4]], [[4, 3], [4, 6]], [[6, 4], [8, 6]], [[8, 3], [6, 8]], [[20, 3], [12, 5]], [[8, 3], [18, 4]], [[2, 4], [8, 3]], [[2, 5], [10, 3]], [[2, 6], [12, 3]],
    [[2, 5], [5, 4]], [[2, 6], [6, 4]], [[2, 8], [8, 4]], [[1, 5], [5, 3]], [[1, 6], [6, 3]], [[1, 8], [8, 3]], [[1, 4], [4, 3]]];
  const carasTxt = cs => cs.map(([k, p]) => `${k} ${POLIG[p][k === 1 ? 0 : 1]}`).join(' y ');
  const ladosTxt = cs => cs.map(([k, p]) => `${k} · ${p}`).join(' + ');
  const mixto = cs => { const C = cs.reduce((s, c) => s + c[0], 0), L = cs.reduce((s, c) => s + c[0] * c[1], 0), A = L / 2; return { C, L, A, V: A + 2 - C }; };
  const OBJ = ['Una lámpara de papel', 'Un adorno de cartulina', 'Un dado de un juego de mesa', 'Una pieza de madera', 'Una piedra tallada'];
  function falta(rng) {
    const tipo = rng.elegir(['prisma', 'piramide', 'bipiramide', 'torre']), n = rng.entero(tipo === 'torre' ? 3 : 5, tipo === 'torre' ? 9 : 13), c = CUENTA[tipo](n), e = rng.elegir(['A', 'V', 'C']);
    const [d1, d2] = { A: ['C', 'V'], V: ['C', 'A'], C: ['V', 'A'] }[e];
    const errores = e === 'A' ? [er('GE-POLI2', c.C + c.V, `${c.C + c.V} es la suma de caras y vértices. Esa suma le lleva 2 a las aristas: falta restar 2.`),
      er('GE-POLI2', c.C + c.V + 2, `${c.C + c.V + 2} suma el 2 en vez de restarlo: el 2 va del lado de las aristas, A + 2 = ${c.C + c.V}.`),
      er('GE-POLI2', c.C + c.V - 1, `${c.C + c.V - 1} resta 1. Caras más vértices le llevan 2 a las aristas.`),
      er('GE-POLI2', Math.abs(c.C - c.V) + 2, 'En el teorema, las caras y los vértices se suman; no se restan.')]
      : [er('GE-POLI2', c.A - c[d1], `${c.A - c[d1]} es ${c.A} − ${c[d1]}. Falta el 2: del otro lado está A + 2 = ${c.A + 2}.`),
        er('GE-POLI2', c.A - c[d1] - 2, `${c.A - c[d1] - 2} resta el 2 en vez de sumarlo. Del lado de las aristas va A + 2 = ${c.A + 2}.`),
        er('GE-POLI2', c.A + c[d1], `${c.A + c[d1]} suma ${c.A} + ${c[d1]}. En el teorema, las aristas van de un lado y lo demás del otro: se despeja restando.`),
        er('GE-POLI2', c.A + 2, `${c.A + 2} es A + 2, un lado entero de la igualdad. Falta quitarle ${ART[d1]} ${c[d1]} ${NOM[d1]}.`)];
    return { enunciado: [`${rng.elegir(OBJ)} tiene forma de poliedro convexo, con ${c[d1]} ${NOM[d1]} y ${c[d2]} ${NOM[d2]}.`], pregunta: [`${cuant(e)} tiene?`], datos: [D.euler, D.cva], valor: c[e], u: '', errores,
      solucion: [['Se reemplaza en C + V = A + 2 y se despeja.'], e === 'A' ? [`${c.C} + ${c.V} − 2 = `, v('x', `${c.A}`), '.'] : [`${c.A} + 2 − ${c[d1]} = `, v('x', `${c[e]}`), '.']],
      _datos: { tipo: 'falta', idea: 'euler', nivel: 1, C: c.C, V: c.V, A: c.A, pide: e } };
  }
  function lados(rng) {
    const cs = rng.elegir(MIXTOS), m = mixto(cs);
    return { enunciado: [`${rng.elegir(OBJ)} tiene forma de poliedro convexo. Sus caras son ${carasTxt(cs)}.`], pregunta: ['¿Cuántas aristas tiene?'], datos: [D.lados, D.cva], valor: m.A, u: '',
      errores: [er('GE-POLI3', m.L, `${m.L} son los lados de todas las caras. Cada arista es lado de dos caras: falta dividir entre 2.`),
        er('GE-POLI1', m.C, `${m.C} es el número de caras. Las aristas salen de sus lados: ${m.L} lados, y cada arista lleva dos.`),
        er('GE-POLI2', m.A + 2, `${m.A + 2} le suma 2 a la mitad de los lados. Esa mitad, ${m.A}, ya son las aristas; el 2 es del teorema de Euler.`),
        er('GE-POLI1', m.V, `${m.V} es el número de vértices. Las aristas son la mitad de los ${m.L} lados de las caras.`),
        ...(m.L % 4 === 0 ? [er('GE-POLI3', m.L / 4, `${m.L / 4} divide dos veces entre 2. Los ${m.L} lados se dividen entre 2 una sola vez.`)] : [])],
      solucion: [['Se suman los lados de todas las caras: ', `${ladosTxt(cs)} = ${m.L}`, '.'], [`Cada arista lleva dos lados: ${m.L} ÷ 2 = `, v('x', `${m.A}`), '.']],
      _datos: { tipo: 'lados', idea: 'euler', nivel: 2, caras: cs } };
  }
  function vertices(rng) {
    const cs = rng.elegir(MIXTOS), m = mixto(cs);
    return { enunciado: [`Las caras de un poliedro convexo son ${carasTxt(cs)}.`], pregunta: ['¿Cuántos vértices tiene?'], datos: [D.euler, D.lados, D.cva], valor: m.V, u: '',
      errores: [er('GE-POLI1', m.A, `${m.A} son las aristas, la mitad de los ${m.L} lados. Falta el segundo paso, con Euler.`),
        er('GE-POLI3', m.L + 2 - m.C, `${m.L + 2 - m.C} usa ${m.L} como aristas. Esos son los lados de las caras: las aristas son la mitad, ${m.A}.`),
        er('GE-POLI2', m.A - m.C, `${m.A - m.C} es ${m.A} − ${m.C}. Falta el 2 de Euler: C + V = A + 2.`),
        er('GE-POLI2', m.A + m.C, `${m.A + m.C} suma aristas y caras. En Euler las caras van con los vértices: se restan de A + 2.`),
        er('GE-POLI1', m.C, `${m.C} es el número de caras. Los vértices salen de Euler, después de hallar las aristas.`)],
      solucion: [[`Primero las aristas: (${ladosTxt(cs)}) ÷ 2 = ${m.A}.`], [`Con Euler y ${m.C} caras: ${m.A} + 2 − ${m.C} = `, v('x', `${m.V}`), '.']],
      _datos: { tipo: 'vertices', idea: 'euler', nivel: 3, caras: cs } };
  }

  // ---------- Idea 3: los cinco poliedros regulares ----------
  const REG = { tetraedro: { C: 4, A: 6, V: 4, n: 3, m: 3 }, hexaedro: { C: 6, A: 12, V: 8, n: 4, m: 3 }, octaedro: { C: 8, A: 12, V: 6, n: 3, m: 4 }, dodecaedro: { C: 12, A: 30, V: 20, n: 5, m: 3 }, icosaedro: { C: 20, A: 30, V: 12, n: 3, m: 5 } };
  const NOMP = { 3: 'triángulos equiláteros', 4: 'cuadrados', 5: 'pentágonos regulares' };
  function nombre(rng) {
    const nom = rng.elegir(Object.keys(REG)), g = REG[nom], L = g.n * g.C, e = rng.elegir(['A', 'V']);
    const errores = e === 'A' ? [er('GE-POLI3', L, `${L} son los lados de las ${g.C} caras. Cada arista es lado de dos caras: falta dividir entre 2.`),
      er('GE-POLI1', g.C, `${g.C} son las caras. Las aristas salen de sus lados: ${L} lados, y cada arista lleva dos.`),
      er('GE-POLI4', g.C * g.C / 2, `${g.C * g.C / 2} toma ${g.C} también como lados de cada cara. El nombre dice cuántas caras hay; cada una tiene ${g.n} lados.`),
      er('GE-POLI8', g.V, `${g.V} son los vértices. Las aristas son la mitad de los ${L} lados de las caras.`),
      er('GE-POLI2', g.A + 2, `${g.A + 2} le suma 2 a la mitad de los lados. Esa mitad, ${g.A}, ya son las aristas.`)]
      : [er('GE-POLI1', g.A, `${g.A} son las aristas. Falta el segundo paso, con Euler: ${g.A} + 2 − ${g.C}.`),
        er('GE-POLI8', g.C, `${g.C} son las caras, lo que dice el nombre. Los vértices salen de Euler.`),
        er('GE-POLI2', g.A - g.C, `${g.A - g.C} es ${g.A} − ${g.C}. Falta el 2 de Euler: C + V = A + 2.`),
        er('GE-POLI3', L + 2 - g.C, `${L + 2 - g.C} usa ${L} como aristas. Esos son los lados de las caras: las aristas son la mitad.`),
        er('GE-POLI3', L, `${L} son los lados de todas las caras. De ahí salen las aristas y, con Euler, los vértices.`)];
    return { enunciado: [`${rng.elegir(['Un adorno', 'Un dado', 'Una lámpara', 'Un llavero'])} tiene forma de ${nom} regular.`], pregunta: [`${cuant(e)} tiene?`], datos: e === 'A' ? [D.tabla, D.lados] : [D.tabla, D.lados, D.euler], valor: g[e], u: '', errores,
      solucion: e === 'A' ? [[`Las ${g.C} caras tienen ${g.n} lados cada una: ${g.C} · ${g.n} = ${L}.`], [`Cada arista lleva dos lados: ${L} ÷ 2 = `, v('x', `${g.A}`), '.']]
        : [[`Las aristas: ${g.C} · ${g.n} ÷ 2 = ${g.A}.`], [`Con Euler: ${g.A} + 2 − ${g.C} = `, v('x', `${g.V}`), '.']],
      _datos: { tipo: 'nombre', idea: 'regulares', nivel: 1, nombre: nom, pide: e } };
  }
  function hueco(rng) {
    const nom = rng.elegir(['hexaedro', 'octaedro', 'dodecaedro', 'icosaedro']), g = REG[nom], b = 180 - 360 / g.n, s = g.m * b, x = 360 - s;
    return { enunciado: [`En cada vértice de un ${nom} regular se juntan ${g.m} ${NOMP[g.n]}.`], pregunta: ['¿Cuánto les falta a los ángulos que se juntan en un vértice para sumar 360°?'], datos: [D.int], valor: x, u: '°',
      errores: [er('GE-POLI7', s, `${s}° es la suma de los ángulos del vértice. Se pide lo que le falta para 360°.`),
        er('GE-POLI7', 360 - b, `${360 - b}° resta un solo ángulo de ${b}°. En el vértice se juntan ${g.m}.`),
        er('GE-POLI7', 360 - 60 * g.m, `${360 - 60 * g.m}° usa 60° para cada ángulo. Eso vale en el triángulo equilátero; aquí cada ángulo mide ${b}°.`),
        er('GE-POLI7', 360 - 180 * (g.n - 2), `${360 - 180 * (g.n - 2)}° resta la suma de los ángulos de una cara entera. En el vértice se junta un solo ángulo de cada cara.`),
        er('GE-POLI7', 360 - g.m * 360 / g.n, `${360 - g.m * 360 / g.n}° usa el ángulo exterior, 360° ÷ ${g.n}. El interior mide ${b}°.`),
        er('GE-POLI7', x / g.m, `${x / g.m}° reparte entre los ${g.m} ángulos lo que falta. Se pide lo que le falta a la suma, sin repartir.`)],
      solucion: [[`Cada ángulo interior mide 180° · (${g.n} − 2) ÷ ${g.n} = ${b}°, y se juntan ${g.m}: ${g.m} · ${b}° = ${s}°.`], [`360° − ${s}° = `, v('x', `${x}°`), '.']],
      _datos: { tipo: 'hueco', idea: 'regulares', nivel: 2, nombre: nom } };
  }
  function nm(rng) {
    const nom = rng.elegir(Object.keys(REG)), g = REG[nom], e = rng.elegir(['A', 'C', 'V']);
    const errores = ['A', 'C', 'V'].filter(o => o !== e).map(o => er('GE-POLI8', g[o], `${g[o]} es el número de ${NOM[o]} de ese poliedro. Aquí se piden ${ART[e]} ${NOM[e]}.`));
    errores.push(er('GE-POLI1', g.n * g.m, `${g.n * g.m} multiplica ${g.n} · ${g.m}. Esos números dicen cómo es cada cara y cada vértice; el total sale de juntarlos con Euler.`),
      er('GE-POLI2', g[e] + 2, `${g[e] + 2} suma otra vez el 2 de Euler, que ya se usó al despejar las aristas.`),
      er('GE-POLI3', 2 * g[e], `${2 * g[e]} es el doble: falta dividir entre 2 al pasar de lados a aristas.`));
    return { enunciado: [`En un poliedro regular, cada cara tiene ${g.n} lados y en cada vértice se juntan ${g.m} caras.`], pregunta: [`Sin usar la tabla, ${cuant(e).replace('¿C', '¿c')} tiene?`], datos: [D.euler, D.lados, D.puntas, D.cva], valor: g[e], u: '', errores,
      solucion: [[`Con ${g.n}C = 2A y ${g.m}V = 2A, Euler queda solo con A: 2A/${g.n} + 2A/${g.m} = A + 2, y sale A = ${g.A}.`], e === 'A' ? ['Son ', v('x', `${g.A}`), ' aristas.'] : [`Con A = ${g.A}: 2 · ${g.A} ÷ ${e === 'C' ? g.n : g.m} = `, v('x', `${g[e]}`), '.']],
      _datos: { tipo: 'nm', idea: 'regulares', nivel: 3, n: g.n, m: g.m, pide: e } };
  }

  // ---------- Idea 4: diagonales y alturas ----------
  function diag(rng) {
    const a = rng.elegir([3, 5, 7, 8, 9, 11, 13, 14, 15]), cubo = rng.entero(0, 1) === 0;
    const errores = cubo ? [er('GE-POLI9', a * R2, `${rz(a, 2)} cm es la diagonal de una cara. La del cubo cruza por dentro, de un vértice al opuesto, y es más larga.`, `${rz(a, 2)} cm`),
      er('GE11', 2 * a, `${2 * a} cm suma dos aristas. Una diagonal es una hipotenusa: se suman los cuadrados, no los lados.`, `${2 * a} cm`),
      er('GE11', 3 * a, `${3 * a} cm multiplica la arista por 3. La diagonal del cubo es ${a}√3, no ${a} · 3.`, `${3 * a} cm`),
      er('GE-POLI9', a, `${a} cm es la arista. La diagonal del cubo es la arista por √3.`, `${a} cm`)]
      : [er('GE-POLI9', a * R3, `${rz(a, 3)} cm es la diagonal del cubo, la que cruza por dentro. La de una cara es más corta.`, `${rz(a, 3)} cm`),
        er('GE11', 2 * a, `${2 * a} cm suma dos aristas. Una diagonal es una hipotenusa: se suman los cuadrados, no los lados.`, `${2 * a} cm`),
        er('GE11', 2 * a * a, `${2 * a * a} es d², no d: falta sacar la raíz cuadrada.`, `${2 * a * a} cm`),
        er('GE-POLI9', a, `${a} cm es la arista. La diagonal de una cara es la arista por √2.`, `${a} cm`)];
    return { enunciado: [`${rng.elegir(['Una caja', 'Un dado', 'Una pecera', 'Un bloque de madera'])} tiene forma de cubo de ${a} cm de arista.`], pregunta: [`¿Cuánto mide ${cubo ? 'la diagonal del cubo' : 'la diagonal de una de sus caras'}?`], datos: [D.cubo],
      valor: a * (cubo ? R3 : R2), texto: `${rz(a, cubo ? 3 : 2)} cm`, u: 'cm', errores,
      solucion: [[cubo ? 'Se pide la diagonal que cruza el cubo por dentro, D = a√3.' : 'Se pide la diagonal de una cara cuadrada, d = a√2.'], [`Con a = ${a} cm: `, v('x', `${rz(a, cubo ? 3 : 2)} cm`), '.']],
      _datos: { tipo: 'diag', idea: 'medidas', nivel: 1, a, pide: cubo ? 'D' : 'd' } };
  }
  function tetra(rng) {
    const k = rng.elegir([1, 2, 4, 5, 7, 8, 10]), a = 3 * k, inv = rng.entero(0, 2) === 0;
    if (inv) return { enunciado: [`La altura de un tetraedro regular mide ${rz(k, 6)} cm.`], pregunta: ['¿Cuánto mide su arista?'], datos: [D.tetra], valor: a, texto: `${a} cm`, u: 'cm',
      errores: [er('GE-POLI10', k * R6, 'La altura y la arista no miden lo mismo: la arista sube inclinada y es más larga.', `${rz(k, 6)} cm`),
        er('GE-POLI10', k, `${k} cm quita el √6, pero falta el 3 que divide: a ÷ 3 = ${k}.`, `${k} cm`),
        er('GE-POLI10', 2 * k, `${2 * k} cm multiplica por 2. En la fórmula, la arista se divide entre 3: a ÷ 3 = ${k}.`, `${2 * k} cm`),
        er('GE-POLI10', 6 * k, `${6 * k} cm multiplica por 6, el número bajo la raíz. La raíz se va sola; queda a ÷ 3 = ${k}.`, `${6 * k} cm`)],
      solucion: [[`Se iguala la fórmula con el dato: a√6/3 = ${rz(k, 6)}, así que a ÷ 3 = ${k}.`], ['La arista mide ', v('x', `${a} cm`), '.']],
      _datos: { tipo: 'tetra', idea: 'medidas', nivel: 2, a, pide: 'a' } };
    return { enunciado: [`${rng.elegir(['Un adorno', 'Una lámpara', 'Un envase de cartón'])} tiene forma de tetraedro regular de ${a} cm de arista.`], pregunta: ['¿Cuánto mide su altura?'], datos: [D.tetra], valor: k * R6, texto: `${rz(k, 6)} cm`, u: 'cm',
      errores: [er('GE-POLI10', a, `${a} cm es la arista, que sube inclinada. La altura baja recta al centro de la base y es más corta.`, `${a} cm`),
        er('GE-POLI10', a * R3 / 2, `${rz(a / 2, 3)} cm es la altura de una cara, un triángulo equilátero. La del tetraedro va de la punta al centro de la base.`, `${rz(a / 2, 3)} cm`),
        er('GE-POLI10', a * R6, `${rz(a, 6)} cm multiplica por √6, pero falta dividir entre 3.`, `${rz(a, 6)} cm`),
        er('GE-POLI9', a * R2, `${rz(a, 2)} cm sale de a√2, la diagonal de una cara de un cubo. Para la altura del tetraedro se usa a√6/3.`, `${rz(a, 2)} cm`),
        er('GE-POLI10', k * R3, `${rz(k, 3)} cm es la distancia de una esquina de la base a su centro, que va acostada en el piso. La altura sube de ese centro a la punta.`, `${rz(k, 3)} cm`)],
      solucion: [[`Con a = ${a} cm, la altura es ${a}√6 ÷ 3.`], ['Mide ', v('x', `${rz(k, 6)} cm`), '.']],
      _datos: { tipo: 'tetra', idea: 'medidas', nivel: 2, a, pide: 'h' } };
  }
  function inversa(rng) {
    const k = rng.elegir([2, 3, 4, 6, 7, 9, 10, 12]), t = rng.elegir(['Dd', 'dD', 'Ds', 'ds']);
    const deD = t[0] === 'D', n0 = deD ? 3 : 2, suma = t[1] === 's', n1 = deD ? 2 : 3;
    const errores = suma ? [er('GE-POLI1', k, `${k} cm es una sola arista. Falta sumar las 12.`, `${k} cm`),
      er('GE-POLI1', 6 * k, `${6 * k} cm multiplica por 6, el número de caras. El cubo tiene 12 aristas.`, `${6 * k} cm`),
      er('GE-POLI1', 8 * k, `${8 * k} cm multiplica por 8, el número de vértices. El cubo tiene 12 aristas.`, `${8 * k} cm`),
      er('GE-POLI9', 12 * k * Math.sqrt(n0), `${rz(12 * k, n0)} cm multiplica por 12 la diagonal, no la arista. Primero se halla la arista: ${k} cm.`, `${rz(12 * k, n0)} cm`)]
      : [er('GE-POLI9', k, `${k} cm es la arista. Falta el segundo paso: multiplicarla por √${n1}.`, `${k} cm`),
        er('GE-POLI9', k * R6, `${rz(k, 6)} cm multiplica ${rz(k, n0)} por √${n1}, como si ${rz(k, n0)} fuera la arista. Primero se halla la arista: ${k} cm.`, `${rz(k, 6)} cm`),
        er('GE-POLI9', k * Math.sqrt(n0), 'Las dos diagonales no miden lo mismo: la del cubo cruza por dentro y es más larga que la de una cara.', `${rz(k, n0)} cm`),
        er('GE11', (deD ? 2 : 3) * k, `${(deD ? 2 : 3) * k} cm multiplica la arista por ${deD ? 2 : 3}. La diagonal lleva la raíz: ${k}√${n1}.`, `${(deD ? 2 : 3) * k} cm`)];
    return { enunciado: [`La diagonal ${deD ? 'de un cubo' : 'de una cara de un cubo'} mide ${rz(k, n0)} cm.`], pregunta: [suma ? '¿Cuánto suman las longitudes de sus 12 aristas?' : `¿Cuánto mide ${deD ? 'la diagonal de una de sus caras' : 'la diagonal del cubo'}?`], datos: [D.cubo],
      valor: suma ? 12 * k : k * Math.sqrt(n1), texto: suma ? `${12 * k} cm` : `${rz(k, n1)} cm`, u: 'cm', errores,
      solucion: [[`Primero la arista: a√${n0} = ${rz(k, n0)}, así que a = ${k} cm.`], suma ? [`12 · ${k} = `, v('x', `${12 * k} cm`), '.'] : [`Con esa arista, ${deD ? 'd = a√2' : 'D = a√3'} = `, v('x', `${rz(k, n1)} cm`), '.']],
      _datos: { tipo: 'inversa', idea: 'medidas', nivel: 3, a: k, dato: deD ? 'D' : 'd', pide: suma ? 's' : deD ? 'd' : 'D' } };
  }

  const TIPOS = { contar, inverso, pegados, falta, lados, vertices, nombre, hueco, nm, diag, tetra, inversa };
  const IDEAS = { elementos: ['contar', 'inverso', 'pegados'], euler: ['falta', 'lados', 'vertices'], regulares: ['nombre', 'hueco', 'nm'], medidas: ['diag', 'tetra', 'inversa'] };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cuatro ideas, dos problemas de cada una.
  const PAPEL = { 'papel-1': 'contar', 'papel-2': 'falta', 'papel-3': 'nombre', 'papel-4': 'diag', 'papel-5': 'lados', 'papel-6': 'hueco', 'papel-7': 'pegados', 'papel-8': 'inversa' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng), correcta = pr.valor;
      // El texto de cada valor: el que escribe su tipo (raíces exactas) o el número con su unidad.
      const textos = new Map([[correcta, pr.texto]]);
      const errores = rng.barajar(pr.errores).filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - correcta) >= 0.02 * correcta && P.enEscala(e.valor, correcta, e.id));
      for (const e of errores) if (e.texto && !textos.has(e.valor)) textos.set(e.valor, e.texto);
      const alternativas = P.armar({ correcta, errores, rng, texto: x => textos.get(x) || (pr.u ? `${f(x)}${pr.u === '°' ? '°' : ` ${pr.u}`}` : f(x)) });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: correcta, unidad: pr.u }, _datos: Object.assign({ valor: correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Poliedros', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
