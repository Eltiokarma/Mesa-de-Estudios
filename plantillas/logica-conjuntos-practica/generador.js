/*
 * Generador «Lógica, conjuntos y juegos lógicos»: la práctica de las seis ideas de algebra.logica-y-conjuntos
 * (contenido/teoria/algebra/logica-y-conjuntos.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['logica-conjuntos-practica']) y en Node (require). No usa ningún motor ni el código de
 * la teoría: las cuentas se hacen aquí, y generador.test.js las rehace por otro camino.
 *
 * Propuesta: docs/etapa17/propuesta-algebra.md. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   condicional      valores (1) · rompe (2) · suf-nec (3)
 *   equivalencias    filas (1) · contra (2) · tauto (3)
 *   operaciones      opera (1) · cardinal (2) · solo-uno (3)
 *   potencia         subconjuntos (1) · propios (2) · potencia-union (3)
 *   cuantificadores  contraejemplo (1) · niega (2) · tres-cuant (3)
 *   certezas         parentesco (1) · certeza (2) · seguro (3)
 *
 * Colores, como en la teoría: p y A naranja (o), q y B turquesa (i), lo que se pide violeta (f); r, U, V y F en tinta.
 * Datos (contrato, punto 13): las definiciones y reglas que hacen falta; nunca el paso hecho ni la respuesta.
 * Errores: LGC-CONV y LGC-INAC (documentados: Attridge e Inglis 2013), LGC-SUB y LGC-DUP (documentados o hipótesis según
 * docs/investigacion/etapas-17-20/algebra.logica-y-conjuntos.md, por verificar en el original); los demás LGC-* y
 * TAL-* son hipótesis de diseño, los mismos de la teoría. Cada explicación empieza por lo que el alumno hizo bien y dice
 * lo que da su error. La práctica no repite ninguna Predice de la unidad.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'logica-conjuntos-practica';
  const TEO = 'contenido/teoria/algebra/logica-y-conjuntos.js';
  const INV = 'docs/investigacion/etapas-17-20/algebra.logica-y-conjuntos.md';
  const v = P.v;
  const f = x => P.formatear(x, 0);
  const VF = b => (b ? 'V' : 'F');
  const llaves = l => (l.length ? `{${l.map(f).join(', ')}}` : '∅');
  const lista = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''));
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pot = (b, e) => `${b}${String(e).split('').map(c => SUP[c]).join('')}`;

  const VARS = { p: { nombre: 'la primera proposición', color: 'o' }, q: { nombre: 'la segunda proposición', color: 'i' },
    A: { nombre: 'el primer conjunto', color: 'o' }, B: { nombre: 'el segundo conjunto', color: 'i' }, X: { nombre: 'lo que se pide', color: 'f' } };
  const TP = () => v('p', 'p'), TQ = () => v('q', 'q'), TA = () => v('A', 'A'), TB = () => v('B', 'B'), TX = t => v('X', t);

  // ---- Errores ----
  const DOC = { 'LGC-CONV': 'documentado', 'LGC-INAC': 'documentado', 'LGC-SUB': 'parcial', 'LGC-DUP': 'hipotesis' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] && DOC[id] !== 'hipotesis' ? INV : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valorE, explicar) => (Number.isFinite(valorE) ? Object.assign({ id, valor: valorE, texto: f(valorE), explicacion: explicar(f(valorE)) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    cond: 'p → q es falsa solo cuando p es verdadera y q es falsa',
    y: 'p ∧ q es verdadera solo cuando p y q son verdaderas',
    o: 'p ∨ q es falsa solo cuando p y q son falsas',
    no: '~p tiene el valor contrario al de p',
    sii: 'p ↔ q es verdadera cuando p y q tienen el mismo valor',
    suf: 'p es suficiente para q si p → q se cumple siempre',
    nec: 'p es necesaria para q si q → p se cumple siempre',
    filas: 'Cada letra distinta puede ser V o F, sin importar cuántas veces aparezca',
    equiv: 'Dos proposiciones son equivalentes si valen lo mismo en todas las filas de la tabla',
    tauto: 'Tautología: verdadera en todas las filas de su tabla',
    union: 'A ∪ B: los elementos que están en A, en B o en los dos',
    inter: 'A ∩ B: los elementos que están en A y también en B',
    dif: 'A − B: los elementos que están en A y no están en B',
    nUnion: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',
    nA: 'n(A) es el número de elementos distintos de A',
    pot: 'Un conjunto con n elementos tiene 2 elevado a n subconjuntos',
    vacio: 'El conjunto vacío y el mismo conjunto también son subconjuntos',
    propio: 'Subconjunto propio de A: cualquier subconjunto de A distinto de A',
    potencia: 'P(A) es el conjunto de todos los subconjuntos de A',
    todo: '∀x ∈ A: p(x) es verdadera si todos los elementos de A cumplen p',
    existe: '∃x ∈ A: p(x) es verdadera si al menos un elemento de A cumple p',
    contraej: 'Contraejemplo de «todos cumplen»: un elemento que no cumple',
    negTodo: 'Negar «todos cumplen» es «al menos uno no cumple»',
    negExiste: 'Negar «al menos uno cumple» es «ninguno cumple»',
    peor: 'Peor caso: la suerte que más tarda en cumplir la meta',
    certeza: 'Con certeza: pase lo que pase, sin contar con la suerte',
    seguro: 'Seguro: pasa en todos los órdenes que cumplen las pistas',
    hermano: 'Hermano: otro hijo de tus mismos padres',
    hombres: 'Todas las personas de la cadena son hombres',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    condicional: ['valores', 'rompe', 'suf-nec'],
    equivalencias: ['filas', 'contra', 'tauto'],
    operaciones: ['opera', 'cardinal', 'solo-uno'],
    potencia: ['subconjuntos', 'propios', 'potencia-union'],
    cuantificadores: ['contraejemplo', 'niega', 'tres-cuant'],
    certezas: ['parentesco', 'certeza', 'seguro'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    valores: 1, rompe: 2, 'suf-nec': 3, filas: 1, contra: 2, tauto: 3, opera: 1, cardinal: 2, 'solo-uno': 3,
    subconjuntos: 1, propios: 2, 'potencia-union': 3, contraejemplo: 1, niega: 2, 'tres-cuant': 3, parentesco: 1, certeza: 2, seguro: 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'valores', 'papel-2': 'contra', 'papel-3': 'cardinal', 'papel-4': 'subconjuntos', 'papel-5': 'niega',
    'papel-6': 'certeza', 'papel-7': 'solo-uno', 'papel-8': 'seguro' };

  // Las Predice de la unidad, que la práctica no repite (su planteamiento, con sus nombres y números).
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  const PREDICE = [/Dana/, /taller A tiene 12 inscritos/, /12[^\d]+9[^\d]+5 /, /salsa golf/, /Todos los alumnos del salón aprobaron/, /Lía está antes que Nico/, /no te llevas un libro/];
  const repitePredice = pr => PREDICE.some(re => re.test(plano([pr.enunciado, pr.pregunta])));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && !repitePredice(pr) && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 3 o 4, con los que la correcta no queda en el centro ni, si es un número, en un extremo.
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegirErrores(rng, correcta, errores, numero) {
    const vistos = new Set([correcta.texto]), pool = [];
    for (const x of rng.barajar(errores)) if (!vistos.has(x.texto)) { vistos.add(x.texto); pool.push(x); }
    const bueno = sub => {
      const al = [correcta, ...sub], sc = al.map(a => al.reduce((t, b) => t + distancia(a.texto, b.texto), 0));
      const min = Math.min(...sc);
      if (sc[0] === min && sc.filter(x => x === min).length === 1) return false;
      if (numero) { const vs = al.map(a => a.valor); if (correcta.valor === Math.max(...vs) || correcta.valor === Math.min(...vs)) return false; }
      return true;
    };
    for (const k of [4, 3]) for (const s of subconjuntos(pool, Math.min(k, pool.length))) if (s.length >= 3 && bueno(s)) return s;
    return null;
  }
  function cerrar(rng, semilla, tipo, o) {
    let alternativas, respuesta;
    if (typeof o.correcta === 'string') {
      const errores = elegirErrores(rng, { texto: o.correcta }, o.errores.filter(Boolean), false);
      if (!errores) return null;
      alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores, rng });
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor >= 0 && f(x.valor) !== f(o.correcta));
      const errores = elegirErrores(rng, { texto: f(o.correcta), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, texto: x => f(x) });
      respuesta = { valor: o.correcta, unidad: '' };
    }
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta,
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ======================= Idea 1: proposiciones y condicional =======================
  // Fórmulas de p y q con una lectura errada que, con esos valores, da otro valor.
  const FORMULAS = [
    { t: 'p → q', ev: (a, b) => !a || b, dato: 'cond',
      mal: (a, b) => (!a ? ['LGC-INAC', false, 'se tomó como F', 'con la primera parte F, p → q es V'] : a && !b ? ['LGC-CONV', true, 'se leyó al revés, como q → p', 'con p V y q F, p → q es F'] : null) },
    { t: 'p ∨ q', ev: (a, b) => a || b, dato: 'o',
      mal: (a, b) => (a && b ? ['TAL-O-EXCLUSIVO', false, 'se leyó «o» como «uno u otro, no los dos»', 'con las dos V, p ∨ q es V'] : null) },
    { t: 'p ↔ q', ev: (a, b) => a === b, dato: 'sii',
      mal: (a, b) => (!a && !b ? ['TAL-SII-Y', false, 'se leyó ↔ como «y»', 'con los dos valores iguales, p ↔ q es V'] : null) },
    { t: '~p → q', ev: (a, b) => a || b, dato: 'cond',
      mal: (a, b) => (a ? ['LGC-INAC', false, 'se tomó como F', 'con ~p F, ~p → q es V'] : null) },
    { t: '~p ∧ q', ev: (a, b) => !a && b, dato: 'y',
      mal: (a, b) => (a && b ? ['TAL-OLVIDA-NO', true, 'se olvidó la negación de p', '~p es F, y ~p ∧ q es F'] : null) },
    { t: 'p ∧ ~q', ev: (a, b) => a && !b, dato: 'y',
      mal: (a, b) => (a && b ? ['TAL-OLVIDA-NO', true, 'se olvidó la negación de q', '~q es F, y p ∧ ~q es F'] : null) },
  ];
  const ROM = ['I', 'II', 'III'];
  function valores(rng) {
    const a = rng.elegir([true, false]), b = rng.elegir([true, false]);
    const con = rng.barajar(FORMULAS.filter(F => F.mal(a, b))).slice(0, 3);
    if (con.length < 3) return null;
    const vs = con.map(F => F.ev(a, b)), cad = vs.map(VF).join('');
    const flip = ks => vs.map((x, i) => VF(ks.includes(i) ? con[i].mal(a, b)[1] : x)).join('');
    const hizo = i => con[i].mal(a, b)[2], porque = i => con[i].mal(a, b)[3];
    const errores = [0, 1, 2].map(i => et(con[i].mal(a, b)[0], flip([i]), t => `Bien las otras dos. Pero en ${ROM[i]} ${hizo(i)}, y ${porque(i)}. Así queda ${t}.`))
      .concat([[0, 1], [0, 2], [1, 2]].map(([i, j]) => et(con[i].mal(a, b)[0], flip([i, j]), t => `Bien la que queda. Pero en ${ROM[i]} ${hizo(i)}, y en ${ROM[j]} ${hizo(j)}. Así queda ${t}.`)));
    return {
      enunciado: ['Si ', TP(), ` es ${VF(a)} y `, TQ(), ` es ${VF(b)}: I. ${con[0].t}   II. ${con[1].t}   III. ${con[2].t}.`],
      pregunta: ['¿Qué valores tienen I, II y III, en ese orden?'],
      datos: [...new Set(con.map(F => D[F.dato]))].concat(con.some(F => F.t.includes('~')) ? [D.no] : []).slice(0, 4), correcta: cad,
      errores,
      solucion: [[`I: ${VF(vs[0])}. II: ${VF(vs[1])}. III: ${VF(vs[2])}.`], ['En orden: ', TX(cad), '.']],
      _datos: { a, b, formulas: con.map(F => F.t) },
    };
  }

  // «¿Quién rompe la regla?»: cuatro personas, una por cada combinación de valores.
  const REGLAS = [
    { p: 'compra entrada', q: 'recibe pulsera', noP: 'no compra entrada', noQ: 'no recibe pulsera', t: 'Si compras entrada, recibes una pulsera' },
    { p: 'es socio', q: 'paga 5 soles', noP: 'no es socio', noQ: 'no paga 5 soles', t: 'Si eres socio, pagas 5 soles' },
    { p: 'lleva mochila', q: 'la deja en la entrada', noP: 'no lleva mochila', noQ: 'no la deja en la entrada', t: 'Si llevas mochila, la dejas en la entrada' },
    { p: 'pide factura', q: 'da su RUC', noP: 'no pide factura', noQ: 'no da su RUC', t: 'Si pides factura, das tu RUC' },
  ];
  const NOMBRES = ['Rosa', 'Iván', 'Kelly', 'Óscar', 'Sara', 'Toño', 'Gabi', 'Elmer'];
  function rompe(rng) {
    const R = rng.elegir(REGLAS), [n1, n2, n3, n4] = rng.barajar(NOMBRES);
    const casos = rng.barajar([{ n: n1, p: true, q: false }, { n: n2, p: true, q: true }, { n: n3, p: false, q: true }, { n: n4, p: false, q: false }]);
    const desc = c => `${c.n} ${c.p ? R.p : R.noP} y ${c.q ? R.q : R.noQ}`;
    const de = (p, q) => casos.find(c => c.p === p && c.q === q).n;
    return {
      enunciado: [`Regla del local: «${R.t}». ${casos.map(desc).join('; ')}.`],
      pregunta: ['¿Quién rompe la regla?'],
      datos: [D.cond], correcta: de(true, false),
      errores: [
        et('LGC-CONV', de(false, true), t => `Bien ver que ${t} cumple la segunda parte. Pero la regla va en un solo sentido: a quien no ${R.p} no le exige nada.`),
        et('LGC-INAC', de(false, false), t => `Bien ver que ${t} no cumple la segunda parte. Pero tampoco la primera: la regla no le pide nada.`),
        et('TAL-CUMPLE-AMBAS', de(true, true), t => `Bien mirar a quien la regla le toca. Pero ${t} cumple las dos partes: cumple la regla.`),
      ],
      solucion: [['La regla solo se rompe con la primera parte verdadera y la segunda falsa.'], ['La rompe ', TX(de(true, false)), '.']],
      _datos: { casos: casos.map(c => ({ n: c.n, p: c.p, q: c.q })) },
    };
  }

  // Condición suficiente o necesaria entre propiedades de números (se comprueba del 1 al 120).
  const PROP = {
    'múltiplo de 2': n => n % 2 === 0, 'múltiplo de 3': n => n % 3 === 0, 'múltiplo de 4': n => n % 4 === 0, 'múltiplo de 5': n => n % 5 === 0,
    'múltiplo de 6': n => n % 6 === 0, 'múltiplo de 10': n => n % 10 === 0, 'múltiplo de 12': n => n % 12 === 0, 'número par': n => n % 2 === 0,
  };
  const CLASES = ['suficiente, pero no necesaria', 'necesaria, pero no suficiente', 'necesaria y suficiente', 'ni necesaria ni suficiente'];
  const claseDe = (x, y) => { const N = Array.from({ length: 120 }, (_, k) => k + 1), suf = N.every(n => !PROP[x](n) || PROP[y](n)), nec = N.every(n => !PROP[y](n) || PROP[x](n)); return suf && nec ? 2 : suf ? 0 : nec ? 1 : 3; };
  function sufNec(rng) {
    const nombres = Object.keys(PROP), x = rng.elegir(nombres), y = rng.elegir(nombres);
    if (x === y) return null;
    const k = claseDe(x, y), N = Array.from({ length: 120 }, (_, i) => i + 1);
    const sinY = N.find(n => PROP[x](n) && !PROP[y](n)), sinX = N.find(n => PROP[y](n) && !PROP[x](n));
    const por = j => (j === 0 ? `ser ${x} basta para ser ${y}, pero ${f(sinX)} es ${y} sin ser ${x}`
      : j === 1 ? `ser ${y} obliga a ser ${x}, pero ${f(sinY)} es ${x} sin ser ${y}`
        : j === 2 ? `cada uno obliga al otro` : `${f(sinY)} es ${x} sin ser ${y}, y ${f(sinX)} es ${y} sin ser ${x}`);
    const real = por(k);
    const ERR = { 0: 'LGC-CONV', 1: 'LGC-CONV', 2: 'LGC-CONV', 3: 'TAL-NI-NI' };
    return {
      enunciado: [`Completa: «Ser ${x} es condición ___ para ser ${y}».`], pregunta: ['¿Qué palabra va en el espacio?'],
      datos: [D.suf, D.nec], correcta: CLASES[k],
      errores: [0, 1, 2, 3].filter(j => j !== k).map(j => et(k === 2 || j === 2 ? 'LGC-CONV' : ERR[j], CLASES[j], t => `Bien probar con números. Pero «${t}» no calza: ${real}.`)),
      solucion: [[`Se prueba en los dos sentidos: ${real}.`], ['Es condición ', TX(CLASES[k]), '.']],
      _datos: { x, y },
    };
  }

  // ======================= Idea 2: equivalencias y tautologías =======================
  const FORM_FILAS = {
    3: ['(p ∧ q) → (r ∨ p)', '~(p ∨ r) ↔ (q ∧ p)', '(p → q) ∧ (q → r) ∧ ~p', '(r ∨ ~q) → (p ∧ q)'],
    5: ['(p ∧ q) → (r ∨ s ∨ t)', '(p ∨ s) ↔ ~(q ∧ r ∧ t)', '[(p → q) ∧ r] ∨ (s ∧ ~t)'],
  };
  function filasT(rng) {
    const n = rng.elegir([3, 5]), t = rng.elegir(FORM_FILAS[n]), ap = (t.match(/[pqrst]/g) || []).length;
    if (ap === n) return null;
    return {
      enunciado: [`La fórmula es ${t}.`], pregunta: ['¿Cuántas filas tiene su tabla de verdad?'],
      datos: [D.filas], correcta: 2 ** n,
      errores: [
        en('LGC-DUP', 2 ** ap, t2 => `Bien: cada letra da dos casos. Pero se cuentan letras distintas, ${f(n)}, no apariciones, ${f(ap)}; así salen ${t2}.`),
        en('TAL-DOBLE', 2 * n, t2 => `Bien contar ${f(n)} letras. Pero los casos se multiplican, no se suman: 2 + 2 + … da ${t2}.`),
        en('TAL-CUADRADO', n * n, t2 => `Bien contar ${f(n)} letras. Pero es 2 multiplicado ${f(n)} veces, no ${f(n)} por ${f(n)}, que da ${t2}.`),
        en('TAL-MENOS-UNO', 2 ** n - 1, t2 => `Bien la potencia de 2. Pero la fila con todas F también cuenta; sin ella quedan ${t2}.`),
      ],
      solucion: [[`Hay ${f(n)} letras distintas y cada una es V o F.`], [`${pot(2, n)} = `, TX(f(2 ** n)), ' filas.']],
      _datos: { n, formula: t },
    };
  }

  // «¿Qué frase equivale a …?»: la contrarrecíproca.
  const FRASES = [
    { p: 'llueve', q: 'la pista se moja', noP: 'no llueve', noQ: 'la pista no se moja' },
    { p: 'estudias', q: 'apruebas', noP: 'no estudias', noQ: 'no apruebas' },
    { p: 'el número es múltiplo de 6', q: 'es par', noP: 'el número no es múltiplo de 6', noQ: 'no es par' },
    { p: 'hay luz', q: 'la radio suena', noP: 'no hay luz', noQ: 'la radio no suena' },
    { p: 'el tanque está lleno', q: 'el auto arranca', noP: 'el tanque no está lleno', noQ: 'el auto no arranca' },
  ];
  const may = t => t.charAt(0).toUpperCase() + t.slice(1);
  function contra(rng) {
    const F = rng.elegir(FRASES);
    const c = `Si ${F.noQ}, ${F.noP}`;
    return {
      enunciado: [`La regla es «Si ${F.p}, ${F.q}».`], pregunta: ['¿Qué frase dice lo mismo?'],
      datos: [D.equiv, D.cond], correcta: c,
      errores: [
        et('LGC-CONV', `Si ${F.q}, ${F.p}`, t => `Bien voltear las partes. Pero sin negarlas, «${t}» es la recíproca: da distinto en el caso «${F.noP} y ${F.q}».`),
        et('TAL-INVERSA', `Si ${F.noP}, ${F.noQ}`, t => `Bien negar las dos partes. Pero sin voltearlas, «${t}» da distinto en el caso «${F.noP} y ${F.q}».`),
        et('TAL-NIEGA-COND', `${may(F.p)} y ${F.noQ}`, t => `Bien usar las dos partes. Pero «${t}» es justo el caso que rompe la regla: su negación.`),
        et('TAL-Y-POR-SI', `${may(F.p)} y ${F.q}`, t => `Bien conservar las dos partes. Pero «${t}» afirma que pasan; la regla solo dice qué pasa si ${F.p}.`),
      ],
      solucion: [['La contrarrecíproca voltea las dos partes y las niega: p → q ≡ ~q → ~p.'], ['«', TX(c), '».']],
      _datos: { frase: F.p },
    };
  }

  // «¿Cuál es tautología?»: se revisan las cuatro filas.
  const FILAS2 = [[true, true], [true, false], [false, true], [false, false]];
  const T_TAUTO = [
    { t: 'p → (p ∨ q)', ev: (a, b) => !a || a || b }, { t: '(p ∧ q) → p', ev: (a, b) => !(a && b) || a },
    { t: 'p ∨ ~p', ev: a => a || !a }, { t: '~(p ∧ ~p)', ev: a => !(a && !a) }, { t: '(p ∧ q) → (p ∨ q)', ev: (a, b) => !(a && b) || a || b },
  ];
  const T_OTRAS = [
    { t: '(p ∨ q) → p', ev: (a, b) => !(a || b) || a }, { t: 'p → (p ∧ q)', ev: (a, b) => !a || (a && b) }, { t: '(p → q) → p', ev: (a, b) => !(!a || b) || a },
    { t: 'p ∧ ~p', ev: a => a && !a }, { t: '(p ∨ q) → (p ∧ q)', ev: (a, b) => !(a || b) || (a && b) }, { t: 'q → (p ∧ q)', ev: (a, b) => !b || (a && b) },
    { t: '~(p ∨ ~p)', ev: a => !(a || !a) },
  ];
  const filaTxt = ([a, b]) => `p ${VF(a)} y q ${VF(b)}`;
  function tauto(rng) {
    const c = rng.elegir(T_TAUTO), otras = rng.barajar(T_OTRAS).slice(0, 4);
    return {
      enunciado: ['Se revisan cinco fórmulas con p y q.'], pregunta: ['¿Cuál de ellas es una tautología?'],
      datos: [D.tauto, D.cond, D.y, D.o], correcta: c.t,
      errores: otras.map(F => {
        const fila = FILAS2.find(([a, b]) => !F.ev(a, b)), nunca = FILAS2.every(([a, b]) => !F.ev(a, b));
        return et(nunca ? 'TAL-CONTRA-TAUTO' : 'TAL-CASI-TAUTO', F.t, t => (nunca ? `Bien: ${t} tiene el mismo valor en todas las filas. Pero es F en todas: es una contradicción.` : `Bien: ${t} es V en varias filas. Pero con ${filaTxt(fila)} da F.`));
      }),
      solucion: [['Se prueba cada fórmula en las cuatro filas: solo una da V en todas.'], ['Es ', TX(c.t), '.']],
      _datos: { opciones: [c.t, ...otras.map(F => F.t)] },
    };
  }

  // ======================= Idea 3: operaciones con conjuntos =======================
  const uni = (X, Z) => [...new Set([...X, ...Z])].sort((x, y) => x - y);
  const inter = (X, Z) => X.filter(x => Z.includes(x));
  const dif = (X, Z) => X.filter(x => !Z.includes(x));
  const OPS = { '∪': uni, '∩': inter, '−': dif };
  function opera(rng) {
    const U = rng.barajar(Array.from({ length: 12 }, (_, k) => k + 1));
    const comun = U.slice(0, rng.entero(1, 2)), soloA = U.slice(2, 2 + rng.entero(2, 3)), soloB = U.slice(5, 5 + rng.entero(1, 3));
    const As = [...comun, ...soloA].sort((x, y) => x - y), Bs = [...comun, ...soloB].sort((x, y) => x - y);
    const op = rng.elegir(['∪', '∩', '−']), R = OPS[op](As, Bs);
    const nombre = { '∪': 'A ∪ B', '∩': 'A ∩ B', '−': 'A − B' };
    const otro = (o2, id, porque) => et(id, llaves(OPS[o2](As, Bs)), t => `Bien elegir elementos de A y de B. Pero ${t} es ${nombre[o2]}: ${porque}.`);
    const errores = [];
    if (op !== '∪') errores.push(otro('∪', 'TAL-UNION-INTER', 'junta los de A, los de B y los de los dos'));
    if (op !== '∩') errores.push(otro('∩', 'TAL-UNION-INTER', 'solo deja los que están en los dos'));
    if (op !== '−') errores.push(otro('−', 'TAL-DIF', 'quita de A los que están en B'));
    errores.push(et('TAL-DIF-AL-REVES', llaves(dif(Bs, As)), t => `Bien quitar los comunes. Pero ${t} es B − A: deja los de B, no los de A.`));
    if (op === '∪') errores.push(et('LGC-DUP', `{${[...As, ...Bs].sort((x, y) => x - y).map(f).join(', ')}}`, t => `Bien juntar los dos conjuntos. Pero en ${t} los comunes salen dos veces; cada elemento se escribe una vez.`));
    return {
      enunciado: [TA(), ` = ${llaves(As)} y `, TB(), ` = ${llaves(Bs)}.`], pregunta: [`¿Cuánto es ${nombre[op]}?`],
      datos: [D[{ '∪': 'union', '∩': 'inter', '−': 'dif' }[op]]], correcta: llaves(R),
      errores,
      solucion: [[`Se revisa cada elemento: ${op === '∪' ? 'entra si está en A o en B' : op === '∩' ? 'entra si está en A y en B' : 'entra si está en A y no en B'}.`], [`${nombre[op]} = `, TX(llaves(R)), '.']],
      _datos: { A: As, B: Bs, op },
    };
  }

  const GRUPOS = [['natación', 'básquet'], ['ajedrez', 'oratoria'], ['inglés', 'quechua'], ['danza', 'teatro'], ['robótica', 'dibujo']];
  function cardinal(rng) {
    const [g1, g2] = rng.elegir(GRUPOS), c = rng.entero(3, 9), a = c + rng.entero(4, 15), b = c + rng.entero(3, 14);
    if (a === b) return null;
    return {
      enunciado: [`En un colegio, ${f(a)} alumnos van a ${g1} (`, TA(), `) y ${f(b)} a ${g2} (`, TB(), `); ${f(c)} van a los dos.`],
      pregunta: ['¿Cuántos alumnos van a por lo menos uno de los dos talleres?'],
      datos: [D.nUnion], correcta: a + b - c,
      errores: [
        en('LGC-DOB', a + b, t => `Bien sumar los dos talleres: ${f(a)} + ${f(b)} = ${t}. Pero los ${f(c)} de los dos quedan contados dos veces.`),
        en('TAL-RESTA-DOBLE', a + b - 2 * c, t => `Bien restar los comunes. Pero se restan una vez, no dos; restando dos veces sale ${t}.`),
        en('TAL-SUMA-INTER', a + b + c, t => `Bien usar los tres números. Pero los ${f(c)} se restan, no se suman; sumando sale ${t}.`),
        en('TAL-PIDE-OTRA', a - c + b - c, t => `Bien separar los que van a uno solo: ${t}. Pero piden también a los que van a los dos.`),
      ],
      solucion: [[`n(A ∪ B) = ${f(a)} + ${f(b)} − ${f(c)}.`], ['Van ', TX(f(a + b - c)), ' alumnos.']],
      _datos: { a, b, c },
    };
  }

  function soloUno(rng) {
    const [g1, g2] = rng.elegir(GRUPOS), c = rng.entero(3, 9), sa = rng.entero(4, 14), sb = rng.entero(3, 12), x = rng.entero(2, 9);
    if (sa === sb) return null;
    const a = sa + c, b = sb + c, N = sa + sb + c + x;
    return {
      enunciado: [`Se encuestó a ${f(N)} alumnos: ${f(a)} van a ${g1} (`, TA(), `), ${f(b)} a ${g2} (`, TB(), `) y ${f(x)} a ninguno de los dos.`],
      pregunta: ['¿Cuántos van a uno solo de los dos talleres?'],
      datos: [D.nUnion, 'U: los alumnos encuestados'], correcta: sa + sb,
      errores: [
        en('TAL-PIDE-OTRA', N - x, t => `Bien restar los que no van a ninguno: ${f(N)} − ${f(x)} = ${t}. Pero eso incluye a los ${f(c)} que van a los dos.`),
        en('TAL-PIDE-OTRA', c, t => `Bien hallar los que van a los dos: ${f(a)} + ${f(b)} − ${f(N - x)} = ${t}. Pero piden los que van a uno solo.`),
        en('LGC-DOB', a + b, t => `Bien sumar ${f(a)} + ${f(b)} = ${t}. Pero ahí los de los dos talleres cuentan dos veces, y piden los de uno solo.`),
        en('TAL-SOLO-UNO-DE-DOS', sa, t => `Bien: ${t} van solo a ${g1}. Pero también cuentan los que van solo a ${g2}.`),
      ],
      solucion: [[`Van a alguno: ${f(N)} − ${f(x)} = ${f(N - x)}. A los dos: ${f(a)} + ${f(b)} − ${f(N - x)} = ${f(c)}.`], [`A uno solo: ${f(N - x)} − ${f(c)} = `, TX(f(sa + sb)), '.']],
      _datos: { N, a, b, x },
    };
  }

  // ======================= Idea 4: subconjuntos y conjunto potencia =======================
  const OBJ = [['a', 'e', 'i', 'o', 'u'], ['m', 'n', 'r', 's', 'l'], [2, 3, 5, 7, 9], [1, 4, 6, 8, 10]];
  function subconjuntosT(rng) {
    const base = rng.elegir(OBJ), n = rng.elegir([3, 4]), el = rng.barajar(base).slice(0, n);
    const rep = rng.elegir(el), escrito = rng.barajar([...el, rep]).map(String);
    return {
      enunciado: [TA(), ` = {${escrito.join(', ')}}.`], pregunta: ['¿Cuántos subconjuntos tiene A?'],
      datos: [D.nA, D.pot, D.vacio], correcta: 2 ** n,
      errores: [
        en('LGC-DUP', 2 ** (n + 1), t => `Bien usar la potencia de 2. Pero ${rep} está escrito dos veces y cuenta una: A tiene ${f(n)} elementos, no ${f(n + 1)}; con ${f(n + 1)} salen ${t}.`),
        en('LGC-SUB', 2 ** n - 1, t => `Bien usar la potencia de 2. Pero el vacío también es subconjunto; sin él quedan ${t}.`),
        en('TAL-SOLO-UNITARIOS', n, t => `Bien contar los elementos. Pero ${t} solo cuenta los subconjuntos de un elemento.`),
        en('TAL-DOBLE', 2 * n, t => `Bien: cada elemento entra o no entra. Pero esas elecciones se multiplican; sumándolas sale ${t}.`),
      ],
      solucion: [[`A tiene ${f(n)} elementos distintos: ${rep} se cuenta una vez.`], [`${pot(2, n)} = `, TX(f(2 ** n)), ' subconjuntos.']],
      _datos: { n, escrito },
    };
  }
  function propios(rng) {
    const base = rng.elegir(OBJ), n = rng.elegir([3, 4, 5]), el = rng.barajar(base).slice(0, n).map(String);
    return {
      enunciado: [TA(), ` = {${el.join(', ')}}.`], pregunta: ['¿Cuántos subconjuntos propios tiene A?'],
      datos: [D.pot, D.propio], correcta: 2 ** n - 1,
      errores: [
        en('TAL-CUENTA-A', 2 ** n, t => `Bien contar ${pot(2, n)} = ${t} subconjuntos. Pero A no es propio de sí mismo: hay que quitarlo.`),
        en('TAL-QUITA-VACIO', 2 ** n - 2, t => `Bien quitar a A. Pero el vacío sí es propio: es distinto de A. Sin él quedan ${t}.`),
        en('TAL-DOBLE', 2 * n - 1, t => `Bien restar el mismo A. Pero son ${pot(2, n)} subconjuntos, no 2 · ${f(n)}; así sale ${t}.`),
        en('TAL-POTENCIA-AL-REVES', n ** 2 - 1, t => `Bien restar el mismo A. Pero es 2 elevado a ${f(n)}, no ${f(n)} al cuadrado; así sale ${t}.`),
      ],
      solucion: [[`A tiene ${pot(2, n)} = ${f(2 ** n)} subconjuntos; el único que no es propio es A.`], [`${f(2 ** n)} − 1 = `, TX(f(2 ** n - 1)), '.']],
      _datos: { n },
    };
  }
  function potenciaUnion(rng) {
    const U = rng.barajar([1, 2, 3, 4, 5, 6, 7, 8, 9]), c = rng.entero(1, 2), sa = rng.entero(1, 3), sb = rng.entero(1, 2);
    const As = [...U.slice(0, c), ...U.slice(c, c + sa)].sort((x, y) => x - y), Bs = [...U.slice(0, c), ...U.slice(c + sa, c + sa + sb)].sort((x, y) => x - y);
    const nU = c + sa + sb, nA = c + sa, nB = c + sb;
    return {
      enunciado: [TA(), ` = ${llaves(As)} y `, TB(), ` = ${llaves(Bs)}.`], pregunta: ['¿Cuántos elementos tiene P(A ∪ B)?'],
      datos: [D.potencia, D.pot, D.union], correcta: 2 ** nU,
      errores: [
        en('TAL-SUMA-POTENCIAS', 2 ** nA + 2 ** nB, t => `Bien: ${pot(2, nA)} y ${pot(2, nB)} cuentan los subconjuntos de A y de B. Pero piden los de A ∪ B; sumando sale ${t}.`),
        en('LGC-DOB', 2 ** (nA + nB), t => `Bien usar la potencia de 2. Pero A ∪ B tiene ${f(nU)} elementos: los comunes van una vez. Con ${f(nA + nB)} sale ${t}.`),
        en('LGC-SUB', 2 ** nU - 1, t => `Bien: A ∪ B tiene ${f(nU)} elementos. Pero el vacío también es elemento de P(A ∪ B); sin él quedan ${t}.`),
        en('TAL-SOLO-UNION', nU, t => `Bien hallar A ∪ B, con ${t} elementos. Pero piden los de P(A ∪ B), sus subconjuntos.`),
      ],
      solucion: [[`A ∪ B = ${llaves(uni(As, Bs))}: ${f(nU)} elementos.`], [`${pot(2, nU)} = `, TX(f(2 ** nU)), '.']],
      _datos: { A: As, B: Bs },
    };
  }

  // ======================= Idea 5: cuantificadores y contraejemplo =======================
  const PROPS5 = [
    { t: 'es par', f: n => n % 2 === 0 }, { t: 'es impar', f: n => n % 2 === 1 }, { t: 'es múltiplo de 3', f: n => n % 3 === 0 },
    { t: 'es mayor que 5', f: n => n > 5 }, { t: 'es menor que 20', f: n => n < 20 }, { t: 'termina en 5', f: n => n % 10 === 5 },
  ];
  function contraejemplo(rng) {
    const pr = rng.elegir(PROPS5), nums = rng.barajar(Array.from({ length: 29 }, (_, k) => k + 2));
    const malo = nums.find(n => !pr.f(n)), buenos = nums.filter(n => pr.f(n)).slice(0, 3);
    if (malo === undefined || buenos.length < 3) return null;
    const D5 = [malo, ...buenos].sort((x, y) => x - y);
    return {
      enunciado: [TA(), ` = ${llaves(D5)}. Afirmación: «Todo número de A ${pr.t}».`], pregunta: ['¿Qué elemento de A es un contraejemplo?'],
      datos: [D.contraej, D.todo], correcta: f(malo),
      errores: buenos.map(n => et('TAL-LEE-AL-REVES', f(n), t => `Bien buscar en A. Pero ${t} ${pr.t}: cumple la afirmación, no la rompe.`)),
      solucion: [[`Se revisa cada elemento: solo ${f(malo)} no ${pr.t}.`], ['El contraejemplo es ', TX(f(malo)), '.']],
      _datos: { D: D5, prop: pr.t },
    };
  }
  const CUANT = [
    { todos: 'Todas las mototaxis de la plaza tienen techo', alguno: 'Al menos una mototaxi de la plaza tiene techo', ninguno: 'Ninguna mototaxi de la plaza tiene techo', algunoNo: 'Al menos una mototaxi de la plaza no tiene techo', unoNo: 'Exactamente una mototaxi de la plaza no tiene techo' },
    { todos: 'Todos los vecinos del jirón votaron', alguno: 'Al menos un vecino del jirón votó', ninguno: 'Ningún vecino del jirón votó', algunoNo: 'Al menos un vecino del jirón no votó', unoNo: 'Exactamente un vecino del jirón no votó' },
    { todos: 'Todas las alpacas del corral son blancas', alguno: 'Al menos una alpaca del corral es blanca', ninguno: 'Ninguna alpaca del corral es blanca', algunoNo: 'Al menos una alpaca del corral no es blanca', unoNo: 'Exactamente una alpaca del corral no es blanca' },
    { todos: 'Todos los panes de la canasta son integrales', alguno: 'Al menos un pan de la canasta es integral', ninguno: 'Ningún pan de la canasta es integral', algunoNo: 'Al menos un pan de la canasta no es integral', unoNo: 'Exactamente un pan de la canasta no es integral' },
  ];
  const NEG = { todos: 'algunoNo', alguno: 'ninguno', ninguno: 'alguno', algunoNo: 'todos' };
  const MAL = {
    todos: { ninguno: ['LGC-CUAN', 'si falla uno solo, la frase ya es falsa, y esta opción no cubre ese caso'], alguno: ['TAL-NIEGA-CUANT', 'si todos cumplen, la frase y esta opción son verdaderas a la vez'], unoNo: ['TAL-UNO-SOLO', 'si fallan dos, la frase es falsa y esta opción también'] },
    alguno: { algunoNo: ['TAL-NIEGA-MAL', 'si unos cumplen y otros no, la frase y esta opción son verdaderas a la vez'], todos: ['TAL-NIEGA-CUANT', 'si todos cumplen, la frase y esta opción son verdaderas a la vez'], unoNo: ['TAL-UNO-SOLO', 'la frase solo es falsa cuando no cumple ninguno'] },
    ninguno: { todos: ['LGC-CUAN', 'la frase ya es falsa con uno solo que cumpla'], algunoNo: ['TAL-NIEGA-MAL', 'si ninguno cumple, la frase y esta opción son verdaderas a la vez'], unoNo: ['TAL-UNO-SOLO', 'la frase es falsa justo cuando al menos uno cumple'] },
    algunoNo: { ninguno: ['LGC-CUAN', 'si ninguno cumple, la frase y esta opción son verdaderas a la vez'], alguno: ['TAL-NIEGA-CUANT', 'si unos cumplen y otros no, la frase y esta opción son verdaderas a la vez'], unoNo: ['TAL-UNO-SOLO', 'si exactamente uno no cumple, la frase y esta opción son verdaderas a la vez'] },
  };
  function niega(rng) {
    const C = rng.elegir(CUANT), forma = rng.elegir(['todos', 'alguno', 'ninguno', 'algunoNo']);
    return {
      enunciado: [`La frase es «${C[forma]}».`], pregunta: ['¿Cuál es su negación?'],
      datos: [D.negTodo, D.negExiste], correcta: C[NEG[forma]],
      errores: Object.keys(MAL[forma]).map(k => et(MAL[forma][k][0], C[k], t => `Bien pensar en lo contrario. Pero «${t}» no es la negación: ${MAL[forma][k][1]}.`)),
      solucion: [['Al negar, el cuantificador cambia y lo que se dice se niega.'], ['«', TX(C[NEG[forma]]), '».']],
      _datos: { forma, frase: C[forma] },
    };
  }
  const CONDX = [
    { t: 'x + 2 < 6', f: x => x + 2 < 6 }, { t: 'x² > x', f: x => x * x > x }, { t: '2x ≥ 4', f: x => 2 * x >= 4 }, { t: 'x es par', f: x => x % 2 === 0 },
    { t: 'x² < 10', f: x => x * x < 10 }, { t: 'x > 0', f: x => x > 0 }, { t: 'x + 1 > 3', f: x => x + 1 > 3 }, { t: 'x² = 4', f: x => x * x === 4 },
  ];
  const DOMS = [[0, 1, 2, 3], [1, 2, 3, 4], [1, 3, 5], [2, 3, 4, 5], [0, 2, 4]];
  function tresCuant(rng) {
    const Dm = rng.elegir(DOMS), n = c => Dm.filter(c.f).length;
    const conds = rng.barajar(CONDX), N = Dm.length;
    const c1 = conds.find(c => n(c) === N - 1), c2 = conds.find(c => c !== c1 && n(c) >= 2 && n(c) < N), todoV = rng.elegir([true, false]);
    const c3 = conds.find(c => c !== c1 && c !== c2 && (todoV ? n(c) === N : n(c) === 0));
    if (!c1 || !c2 || !c3) return null;
    const S = rng.barajar([
      { t: `∀x: ${c1.t}`, v: false, k: 1, porque: `${f(Dm.find(x => !c1.f(x)))} no cumple ${c1.t}` },
      { t: `∃x: ${c2.t}`, v: true, k: 2, porque: `${f(Dm.find(c2.f))} cumple ${c2.t}` },
      { t: todoV ? `∀x: ${c3.t}` : `∃x: ${c3.t}`, v: todoV, k: 3, porque: todoV ? `todos cumplen ${c3.t}` : `ninguno cumple ${c3.t}` },
    ]);
    const rom = k => ROM[S.findIndex(s => s.k === k)];
    const otras = k => S.map((s, i) => (s.k === k ? null : ROM[i])).filter(Boolean).join(' y '), porq = k => S.find(s => s.k === k).porque;
    const cad = ks => S.map(s => VF(ks.includes(s.k) ? !s.v : s.v)).join('');
    return {
      enunciado: [`En `, TA(), ` = ${llaves(Dm)}: I. ${S[0].t}   II. ${S[1].t}   III. ${S[2].t}.`], pregunta: ['¿Qué valores tienen I, II y III, en ese orden?'],
      datos: [D.todo, D.existe, 'En las tres, x es un elemento de A'], correcta: cad([]),
      errores: [
        et('TAL-CASI-TODOS', cad([1]), t => `Bien ${otras(1)}. Pero ${rom(1)} es F: ${porq(1)}. Así queda ${t}.`),
        et('TAL-UNO-SOLO', cad([2]), t => `Bien ${otras(2)}. Pero ${rom(2)} es V: ${porq(2)}, y «existe» pide al menos uno. Así queda ${t}.`),
        et('TAL-CASI-TODOS', cad([1, 2]), t => `Bien ${rom(3)}. Pero ${rom(1)} es F y ${rom(2)} es V: ${porq(1)}, y ${porq(2)}. Así queda ${t}.`),
        et(todoV ? 'TAL-REVISA-MAL' : 'TAL-EXISTE-SIN-CASO', cad([3]), t => `Bien ${otras(3)}. Pero ${rom(3)} es ${VF(todoV)}: ${porq(3)}. Así queda ${t}.`),
      ],
      solucion: [[S.map(s => `${ROM[S.indexOf(s)]}: ${s.porque}.`).join(' ')], ['En orden: ', TX(cad([])), '.']],
      _datos: { D: Dm, afirmaciones: S.map(s => s.t) },
    };
  }

  // ======================= Idea 6: juegos lógicos y certezas =======================
  const NOMBRE_G = { '1,0': 'padre', '2,0': 'abuelo', '3,0': 'bisabuelo', '0,1': 'hijo', '0,2': 'nieto', '0,3': 'bisnieto', '1,1': 'hermano', '2,1': 'tío', '3,1': 'tío abuelo', '1,2': 'sobrino', '2,2': 'primo', '1,3': 'sobrino nieto' };
  const CADENAS = [];
  for (let m = 0; m <= 3; m++) for (let h = 0; h <= 1; h++) for (let j = 0; j <= 3; j++) {
    if (m + h + j < 2 || (h === 0 && m >= 1 && j >= 1)) continue;
    if (NOMBRE_G[`${m + h},${h + j}`]) CADENAS.push([...Array(m).fill('padre'), ...Array(h).fill('hermano'), ...Array(j).fill('hijo')]);
  }
  const subeBaja = cad => [cad.filter(x => x !== 'hijo').length, cad.filter(x => x !== 'padre').length];
  const nombreDe = cad => NOMBRE_G[subeBaja(cad).join(',')];
  const fraseDe = cad => [...cad].reverse().map((k, i) => (i === 0 ? `el ${k}` : `del ${k}`)).join(' ').replace(/del (\w+)$/, 'de tu $1');
  const gen = n => `${f(n)} generaci${n === 1 ? 'ón' : 'ones'}`;
  const ger = (u, d) => [u ? `subiendo ${gen(u)}` : '', d ? `bajando ${gen(d)}` : ''].filter(Boolean).join(' y ');
  function parentesco(rng) {
    const cad = rng.elegir(CADENAS), [u, d] = subeBaja(cad), bien = nombreDe(cad);
    const corta = cad.slice(0, -1), ult = cad[cad.length - 1], antes = nombreDe(corta);
    const vecinos = Object.entries(NOMBRE_G).filter(([kk, nm]) => { const [uu, dd] = kk.split(',').map(Number); return nm !== bien && nm !== antes && Math.abs(uu - u) + Math.abs(dd - d) === 1; });
    return {
      enunciado: [`Una cadena de parentescos: ${fraseDe(cad)}.`], pregunta: ['¿Qué es de ti esa persona?'],
      datos: [D.hombres, D.hermano], correcta: `Tu ${bien}`,
      errores: [
        et('TAL-OMITE-ESLABON', `Tu ${antes}`, () => `Bien llegar hasta tu ${antes}. Pero falta un paso: el ${ult} de tu ${antes} es tu ${bien}.`),
        ...vecinos.map(([kk, nm]) => { const [uu, dd] = kk.split(',').map(Number); return et('TAL-CUENTA-GENERACION', `Tu ${nm}`, () => `Bien contar generaciones. Pero a tu ${nm} se llega ${ger(uu, dd)}; con esta cadena, ${ger(u, d)}.`); }),
      ],
      solucion: [['De atrás hacia adelante: padre sube una generación, hijo baja una, hermano sube una y baja una.'], [`Se llega ${ger(u, d)}: `, TX(`tu ${bien}`), '.']],
      _datos: { cad },
    };
  }

  const SABORES = ['fresa', 'limón', 'piña', 'menta', 'coco'];
  function certeza(rng) {
    const [s1, s2, s3] = rng.barajar(SABORES), a = rng.entero(3, 9), b = rng.entero(2, 8), c = rng.entero(3, 7), k = rng.entero(1, 2);
    if (a === b || c <= k) return null;
    const peor = a + b, bien = peor + k;
    const pide = k === 1 ? `uno de ${s3}` : `dos de ${s3}`;
    return {
      enunciado: [`En una bolsa hay ${f(a)} caramelos de ${s1}, ${f(b)} de ${s2} y ${f(c)} de ${s3}. Se sacan sin mirar.`],
      pregunta: [`¿Cuántos hay que sacar, como mínimo, para tener con certeza ${pide}?`],
      datos: [D.peor, D.certeza], correcta: bien,
      errores: [
        en('TAL-MEJOR-CASO', k, t => `Bien: con suerte ${k === 1 ? 'basta' : 'bastan'} ${t}. Pero con certeza se piensa en el peor caso, no en el mejor.`),
        en('TAL-SIN-MAS-UNO', bien - 1, t => `Bien contar el peor caso. Pero con ${t} todavía puede faltar uno de ${s3}.`),
        en('TAL-OLVIDA-SABOR', Math.max(a, b) + k, t => `Bien pensar en lo peor. Pero salen antes los de ${s1} y también los de ${s2}; con uno solo de esos sabores sale ${t}.`),
        en('TAL-TODOS', a + b + c, t => `Bien querer estar seguro. Pero sacar los ${t} es más de lo necesario.`),
      ],
      solucion: [[`Peor caso: ${f(a)} + ${f(b)} = ${f(peor)} de los otros sabores.`], [`${f(peor)} + ${f(k)} = `, TX(f(bien)), '.']],
      _datos: { a, b, c, k },
    };
  }

  const GENTE = ['Lía', 'Mario', 'Nico', 'Olga'], FEM = { Lía: true, Olga: true }, ORDINAL = ['primero', 'segundo', 'tercero', 'cuarto'];
  const perms = l => (l.length <= 1 ? [l] : l.flatMap((y, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map(z => [y, ...z])));
  const TODOS4 = perms(GENTE), pos = (o, x) => o.indexOf(x);
  const art = x => (FEM[x] ? 'la' : 'el'), ordi = (x, k) => (FEM[x] ? ORDINAL[k].replace(/o$/, 'a') : ORDINAL[k]);
  const AFIRMA = [];
  for (const x of GENTE) for (let k = 0; k < 4; k++) {
    AFIRMA.push({ t: `${x} es ${art(x)} ${ordi(x, k)}`, f: o => pos(o, x) === k, no: false });
    AFIRMA.push({ t: `${x} no es ${art(x)} ${ordi(x, k)}`, f: o => pos(o, x) !== k, no: true });
  }
  for (const x of GENTE) for (const y of GENTE) if (x !== y) AFIRMA.push({ t: `${x} está antes que ${y}`, f: o => pos(o, x) < pos(o, y), no: false });
  function pistaAzar(rng) {
    const [a, b] = rng.barajar(GENTE), k = rng.entero(0, 3);
    return rng.elegir([
      { t: `${a} está antes que ${b}`, f: o => pos(o, a) < pos(o, b) },
      { t: `${b} está justo detrás de ${a}`, f: o => pos(o, b) === pos(o, a) + 1 },
      { t: `${a} no es ${art(a)} ${ordi(a, k)}`, f: o => pos(o, a) !== k },
      { t: `${a} y ${b} no están juntos`, f: o => Math.abs(pos(o, a) - pos(o, b)) !== 1 },
    ]);
  }
  const ordTxt = o => o.join(', ');
  function seguro(rng) {
    const ps = [pistaAzar(rng), pistaAzar(rng), pistaAzar(rng)];
    if (new Set(ps.map(p => p.t)).size < 3) return null;
    const quedan = TODOS4.filter(o => ps.every(p => p.f(o)));
    if (quedan.length < 2 || quedan.length > 4) return null;
    const solaUna = a => ps.some(p => TODOS4.filter(p.f).every(a.f));
    const seguras = AFIRMA.filter(a => quedan.every(a.f) && !solaUna(a));
    if (!seguras.length) return null;
    const c = rng.elegir(seguras);
    const posibles = AFIRMA.filter(a => quedan.some(a.f) && !quedan.every(a.f) && a.no === c.no);
    const imposibles = AFIRMA.filter(a => !quedan.some(a.f) && !a.no);
    if (posibles.length < 3) return null;
    return {
      enunciado: [`En una cola están Lía, Mario, Nico y Olga, uno por puesto. Pistas: ${ps.map(p => p.t).join('; ')}.`], pregunta: ['¿Qué es seguro?'],
      datos: [D.seguro, '«Antes que» admite otros en medio; «justo detrás» no'], correcta: c.t,
      errores: [
        ...rng.barajar(posibles).slice(0, 3).map(a => et('LGC-POS', a.t, t => `Bien: «${t}» pasa en ${ordTxt(quedan.find(a.f))}. Pero no en ${ordTxt(quedan.find(o => !a.f(o)))}, que también cumple las pistas.`)),
        ...(imposibles.length ? [et('LGC-OMI', rng.elegir(imposibles).t, t => `Bien buscar un orden. Pero «${t}» no pasa en ninguno de los que cumplen las tres pistas.`)] : []),
      ],
      solucion: [[`Quedan ${f(quedan.length)} órdenes: ${quedan.map(ordTxt).join('; ')}.`], ['En todos: ', TX(c.t), '.']],
      _datos: { pistas: ps.map(p => p.t) },
    };
  }

  const CONSTRUIR = {
    valores, rompe, 'suf-nec': sufNec, filas: filasT, contra, tauto, opera, cardinal, 'solo-uno': soloUno,
    subconjuntos: subconjuntosT, propios, 'potencia-union': potenciaUnion, contraejemplo, niega, 'tres-cuant': tresCuant,
    parentesco, certeza, seguro,
  };

  return { id: ID, titulo: 'Lógica, conjuntos y juegos lógicos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
