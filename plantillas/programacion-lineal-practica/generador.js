/*
 * Generador «Inecuaciones con dos variables y programación lineal»: la práctica de las cinco ideas de
 * algebra.programacion-lineal (contenido/teoria/algebra/programacion-lineal.js). Formato "predicciones"
 * (docs/arquitectura.md). Funciona en el navegador (window.Generadores['programacion-lineal-practica']) y en Node
 * (require). No usa ningún motor ni el código de la teoría: las cuentas se hacen aquí.
 *
 * Propuesta: docs/etapa15/propuesta-algebra.md §7. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   semiplano         cumple (1) · traducir (2) · lado (2) · contar-enteros (3)
 *   region-factible   pertenece (1) · cruce (2) · cuantos-vertices (2) · area (3)
 *   funcion-objetivo  evaluar (1) · mismo-nivel (2) · mejor-plan (2) · corte-nivel (3)
 *   recta-de-nivel    max-vertices (1) · max-restricciones (2) · minimo (2) · taller (3; el problema de San Marcos)
 *   casos-especiales  empate (2) · sin-tope (2) · vacia (2) · enteros (3)
 *
 * Los puntos se escriben (x; y). Colores, como en la teoría: x naranja (o), y turquesa (i), Z y lo que se pide violeta
 * (f). Ni carmín ni verde. Datos (contrato, punto 13): las definiciones y reglas que hacen falta; nunca el paso hecho.
 * Errores: los de la teoría (IGU, SOM, UNA y VIS, parciales según la investigación previa; los demás, hipótesis). Cada
 * explicación empieza por lo que el alumno hizo bien y dice lo que da su error. La práctica no repite ninguna Predice.
 * Cuentas comprobadas en generador.test.js y casos.json.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'programacion-lineal-practica';
  const TEO = 'contenido/teoria/algebra/programacion-lineal.js';
  const CAT = 'docs/investigacion/etapa15/algebra.programacion-lineal.md';
  const v = P.v;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  function f(x) {
    if (Number.isInteger(x)) return P.formatear(x, 0);
    for (let d = 2; d <= 200; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9 && mcd(n, d) === 1) return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; }
    return P.formatear(x, 2);
  }
  const pn = w => (w < 0 ? `(${f(w)})` : f(w));
  const pt = ([x, y]) => `(${f(x)}; ${f(y)})`;
  const VARS = { x: { nombre: 'la primera cantidad', color: 'o' }, y: { nombre: 'la segunda cantidad', color: 'i' }, Z: { nombre: 'la función objetivo y lo que se pide', color: 'f' } };
  const TX = () => v('x', 'x'), TY = () => v('y', 'y'), TZ = (t = 'Z') => v('Z', t);
  // «3x + 4y» con sus colores, y en texto plano.
  function linP(a, b) {
    const t = [];
    const term = (k, w, primero) => { if (!k) return; t.push(`${k < 0 ? (primero ? '−' : ' − ') : (primero ? '' : ' + ')}${Math.abs(k) === 1 ? '' : f(Math.abs(k))}`, w); };
    term(a, TX(), true); term(b, TY(), !a);
    return t;
  }
  const lin = (a, b) => linP(a, b).map(x => (typeof x === 'object' ? x.t : x)).join('');
  const inP = (a, b, s, c) => [...linP(a, b), ` ${s} ${f(c)}`];
  const inT = (a, b, s, c) => `${lin(a, b)} ${s} ${f(c)}`;
  const zP = (p, q) => [TZ(), ' = ', ...linP(p, q)];
  function sust(a, b, x, y) {
    const t = (k, w) => (Math.abs(k) === 1 ? pn(w) : `${f(Math.abs(k))}·${pn(w)}`);
    let s = '';
    if (a) s += `${a < 0 ? '−' : ''}${t(a, x)}`;
    if (b) s += `${a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')}${t(b, y)}`;
    return s || '0';
  }
  const CMP = { '≤': (u, c) => u <= c, '<': (u, c) => u < c, '≥': (u, c) => u >= c, '>': (u, c) => u > c };
  const Zde = (p, q) => w => p * w[0] + q * w[1];

  // ---- Errores ----
  const DOC = { IGU: 'parcial', SOM: 'parcial', UNA: 'parcial', VIS: 'parcial' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valorE, explicar) => (Number.isFinite(valorE) ? Object.assign({ id, valor: valorE, texto: f(valorE), explicacion: explicar(f(valorE)) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    cumple: 'Un par (x; y) cumple una inecuación si, al reemplazar x e y, la comparación queda verdadera',
    frases: '«A lo más» o «como máximo»: ≤ ; «por lo menos» o «como mínimo»: ≥',
    borde: 'Con ≤ o ≥ la recta del borde entra en la solución; con < o > no entra',
    prueba: 'Un punto de prueba que no esté sobre la recta dice qué lado cumple',
    todas: 'Un punto está en la región factible si cumple todas las restricciones a la vez',
    vertice: 'Un vértice es el cruce de dos bordes que además cumple las demás restricciones',
    cruce: 'El cruce de dos rectas es el par (x; y) que cumple las dos ecuaciones',
    areas: 'Área de un rectángulo: base · altura ; área de un triángulo: base · altura / 2',
    valor: 'El valor de Z en un plan (x; y) se halla reemplazando x e y',
    nivel: 'Una recta de nivel junta los puntos donde Z vale un mismo número k',
    metodo: 'En una región cerrada y acotada, el máximo y el mínimo de Z están en vértices',
    empate: 'Si dos vértices vecinos dan el mismo valor óptimo de Z, todo el lado entre ellos es óptimo',
    sinTope: 'Una región no acotada sigue sin fin hacia algún lado: Z puede no tener máximo o no tener mínimo',
    vacia: 'Una región vacía no tiene ningún punto: el problema no tiene solución',
    enteros: 'Si x e y deben ser enteros, solo valen los puntos de coordenadas enteras de la región',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    semiplano: ['cumple', 'traducir', 'lado', 'contar-enteros'],
    'region-factible': ['pertenece', 'cruce', 'cuantos-vertices', 'area'],
    'funcion-objetivo': ['evaluar', 'mismo-nivel', 'mejor-plan', 'corte-nivel'],
    'recta-de-nivel': ['max-vertices', 'max-restricciones', 'minimo', 'taller'],
    'casos-especiales': ['empate', 'sin-tope', 'vacia', 'enteros'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    cumple: 1, traducir: 2, lado: 2, 'contar-enteros': 3, pertenece: 1, cruce: 2, 'cuantos-vertices': 2, area: 3,
    evaluar: 1, 'mismo-nivel': 2, 'mejor-plan': 2, 'corte-nivel': 3, 'max-vertices': 1, 'max-restricciones': 2, minimo: 2, taller: 3,
    empate: 2, 'sin-tope': 2, vacia: 2, enteros: 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'cumple', 'papel-2': 'cruce', 'papel-3': 'evaluar', 'papel-4': 'max-vertices', 'papel-5': 'sin-tope',
    'papel-6': 'area', 'papel-7': 'taller', 'papel-8': 'enteros' };

  // Las Predice de la unidad, que la práctica no repite.
  const PREDICE = ['x − y ≥ 2', 'Z = 5x + 2y', 'x + y ≥ 6'];
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  const repitePredice = pr => PREDICE.some(t => plano([pr.enunciado, pr.pregunta]).includes(t));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 1500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && !repitePredice(pr) && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }
  // Las alternativas: la correcta y sus errores (los que se escriben distinto de ella y entre sí); hacen falta tres.
  function cerrar(rng, semilla, tipo, o) {
    const txt = x => (typeof x === 'number' ? f(x) : String(x));
    const correcta = txt(o.correcta), vistos = new Set([correcta]), errores = [];
    for (const e of o.errores.filter(Boolean)) { if (vistos.has(e.texto)) continue; vistos.add(e.texto); errores.push(Object.assign({}, e, { clave: e.texto })); }
    if (errores.length < 3) return null;
    const alternativas = P.armarTexto({ correcta: { clave: correcta, texto: correcta }, errores: errores.slice(0, 3), rng, total: 4 });
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta: { valor: correcta, texto: correcta, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }
  const es = (id, texto, explicar) => et(id, texto, explicar);
  const num = (id, x, explicar) => (Number.isFinite(x) ? et(id, f(x), explicar) : null);
  const soles = x => `S/ ${f(x)}`;

  // ======================= Idea 1: una inecuación, medio plano =======================
  function cumpleT(rng) {
    const a = rng.entero(1, 4), b = rng.elegir([-3, -2, -1, 1, 2, 3]), s = rng.elegir(['≤', '≥']), c = rng.entero(1, 10);
    const val = w => a * w[0] + b * w[1], ok = w => CMP[s](val(w), c);
    const todos = rng.barajar(Array.from({ length: 49 }, (_, k) => [k % 7, Math.floor(k / 7)]));
    const buena = todos.find(ok), malas = todos.filter(w => !ok(w)).slice(0, 3);
    if (!buena || malas.length < 3) return null;
    return {
      enunciado: ['La inecuación es ', ...inP(a, b, s, c), '.'], pregunta: ['¿Cuál de estos puntos la cumple?'],
      datos: [D.cumple], correcta: pt(buena),
      errores: malas.map(w => es('VIS', pt(w), t => `Bien mirar las dos coordenadas. Pero en ${t} queda ${sust(a, b, w[0], w[1])} = ${f(val(w))}, y ${f(val(w))} ${s} ${f(c)} es falso.`)),
      solucion: [[`Se reemplaza cada punto en ${lin(a, b)}.`], [`En ${pt(buena)} queda ${f(val(buena))}, y ${f(val(buena))} ${s} ${f(c)} es verdadero: cumple `, TZ(pt(buena)), '.']],
      _datos: { a, b, s, c },
    };
  }
  const CONTEXTOS = [
    { quien: 'Un taller de tejido', x: 'chompas', y: 'chalinas', ux: 'chompa', uy: 'chalina', rec: 'ovillos de lana' },
    { quien: 'Una panadería', x: 'tortas', y: 'queques', ux: 'torta', uy: 'queque', rec: 'tazas de harina' },
    { quien: 'Una carpintería', x: 'mesas', y: 'sillas', ux: 'mesa', uy: 'silla', rec: 'horas de trabajo' },
    { quien: 'Una chacra', x: 'surcos de papa', y: 'surcos de habas', ux: 'surco de papa', uy: 'surco de habas', rec: 'baldes de agua' },
  ];
  function traducir(rng) {
    const C = rng.elegir(CONTEXTOS), p = rng.entero(2, 7), q = rng.elegir([2, 3, 4, 5, 6, 7].filter(w => w !== p)), T = rng.entero(4, 12) * 5;
    const max = rng.elegir([true, false]), frase = max ? rng.elegir(['a lo más', 'como máximo']) : rng.elegir(['por lo menos', 'como mínimo']), s = max ? '≤' : '≥', otro = max ? '≥' : '≤';
    return {
      enunciado: [`${C.quien} usa ${f(p)} ${C.rec} por ${C.ux} y ${f(q)} por ${C.uy}. En total usa ${frase} ${f(T)}.`],
      pregunta: ['Con ', TX(), ` ${C.x} e `, TY(), ` ${C.y}, ¿qué inecuación lo expresa?`],
      datos: [D.frases], correcta: inT(p, q, s, T),
      errores: [
        es('TAL-CRUZA', inT(q, p, s, T), () => `Bien el signo ${s}. Pero cada número va con su cantidad: ${f(p)} es por cada ${C.ux}, que es x.`),
        es('BOR', inT(p, q, otro, T), () => `Bien los coeficientes. Pero «${frase} ${f(T)}» es ${f(T)} o ${max ? 'menos' : 'más'}: va con ${s}.`),
        es('TAL-CRUZA', inT(q, p, otro, T), () => `Bien buscar una inecuación. Pero ${f(p)} va con x, y «${frase} ${f(T)}» se escribe con ${s}.`),
      ],
      solucion: [[`Lo que usan x ${C.x} es ${f(p)}x; lo que usan y ${C.y}, ${f(q)}y.`], [`«${frase}» se escribe ${s}: `, TZ(inT(p, q, s, T)), '.']],
      _datos: { p, q, T, max },
    };
  }
  function lado(rng) {
    const a = rng.entero(1, 4), b = rng.elegir([-3, -2, -1, 1, 2, 3]), c = rng.elegir([-9, -6, -4, -2, 2, 4, 6, 9]), s = rng.elegir(['≤', '≥', '<', '>']);
    const origen = CMP[s](0, c), entra = s === '≤' || s === '≥';
    const op = (o, e) => `El lado ${o ? 'del origen' : 'contrario al origen'}, ${e ? 'con' : 'sin'} la recta`;
    const expl = `al probar (0; 0) queda 0 ${s} ${f(c)}, que es ${origen ? 'verdadero' : 'falso'}`;
    return {
      enunciado: ['La recta ', ...linP(a, b), ` = ${f(c)} parte el plano en dos lados.`], pregunta: ['¿Cuál es la solución de ', ...inP(a, b, s, c), '?'],
      datos: [D.prueba, D.borde], correcta: op(origen, entra),
      errores: [
        es('SOM', op(!origen, entra), () => `Bien fijarte en el borde. Pero ${expl}: el origen ${origen ? 'sí' : 'no'} cumple.`),
        es('BOR', op(origen, !entra), () => `Bien el lado. Pero con ${s} los puntos de la recta ${entra ? 'sí' : 'no'} cumplen.`),
        es('SOM', op(!origen, !entra), () => `Bien mirar el borde. Pero ${expl}, y con ${s} la recta ${entra ? 'entra' : 'no entra'}.`),
      ],
      solucion: [[`Se prueba el origen: 0 ${s} ${f(c)} es ${origen ? 'verdadero' : 'falso'}. Con ${s}, la recta ${entra ? 'entra' : 'no entra'}.`], ['La solución: ', TZ(op(origen, entra).toLowerCase()), '.']],
      _datos: { a, b, c, s },
    };
  }
  function contarEnteros(rng) {
    const [a, b] = rng.elegir([[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1]]), c = rng.entero(4, 10);
    let N = 0, estr = 0, borde = 0, pos = 0;
    for (let x = 0; a * x <= c; x++) for (let y = 0; a * x + b * y <= c; y++) { N++; if (a * x + b * y < c) estr++; else borde++; if (x > 0 && y > 0) pos++; }
    if (N > 32 || borde < 1 || pos < 1) return null;
    return {
      enunciado: [TX(), ' e ', TY(), ' son números enteros mayores o iguales que 0.'], pregunta: ['¿Cuántos pares (x; y) cumplen ', ...inP(a, b, '≤', c), '?'],
      datos: [D.cumple, D.borde], correcta: N,
      errores: [
        num('BOR', estr, t => `Bien contar por filas. Pero con ≤ también valen los ${f(borde)} pares del borde; sin ellos salen ${t}.`),
        num('TAL-SIN-CEROS', pos, t => `Bien revisar cada par. Pero x e y pueden valer 0; sin los pares con un cero salen ${t}.`),
        num('IGU', borde, t => `Bien hallar los pares del borde, que son ${t}. Pero también cumplen los que dan menos de ${f(c)}.`),
      ],
      solucion: [['Para cada valor de y, desde 0, se cuentan los valores de x que caben, y se suman las filas.'], ['Son ', TZ(f(N)), ' pares.']],
      _datos: { a, b, c },
    };
  }

  // ======================= Idea 2: lo que cumple todo junto =======================
  function pertenece(rng) {
    const s = rng.entero(7, 10), b = rng.elegir([2, 3]), t = s + rng.entero(2, 6), m = rng.entero(1, 2);
    const L = [[1, 1, '≤', s], [1, b, '≤', t], [1, 0, '≥', m]];
    const ok = (k, w) => CMP[L[k][2]](L[k][0] * w[0] + L[k][1] * w[1], L[k][3]);
    const todos = rng.barajar(Array.from({ length: 99 }, (_, k) => [k % 11, Math.floor(k / 11)]));
    const buena = todos.find(w => [0, 1, 2].every(k => ok(k, w)) && w[1] > 0);
    const malas = [0, 1, 2].map(k => todos.find(w => !ok(k, w) && [0, 1, 2].filter(j => j !== k).every(j => ok(j, w))));
    if (!buena || malas.some(w => !w)) return null;
    const txt = k => inT(L[k][0], L[k][1], L[k][2], L[k][3]);
    return {
      enunciado: [`Las restricciones son ${txt(0)}, ${txt(1)} y ${txt(2)}.`], pregunta: ['¿Cuál de estos puntos está en la región factible?'],
      datos: [D.todas], correcta: pt(buena),
      errores: malas.map((w, k) => es('UNA', pt(w), t => `Bien: ${t} cumple las otras dos. Pero no cumple ${txt(k)}: ahí queda ${f(L[k][0] * w[0] + L[k][1] * w[1])}.`)),
      solucion: [['Se reemplaza cada punto en las tres restricciones: basta que falle una para quedar fuera.'], ['Solo ', TZ(pt(buena)), ' cumple las tres.']],
      _datos: { L },
    };
  }
  function cruce(rng) {
    const b = rng.elegir([2, 3]), x0 = rng.entero(2, 8), y0 = rng.elegir([1, 2, 3, 4, 5, 6].filter(w => w !== x0)), s = x0 + y0, t = x0 + b * y0;
    return {
      enunciado: ['Dos restricciones son ', ...inP(1, 1, '≤', s), ' y ', ...inP(1, b, '≤', t), '.'], pregunta: ['¿En qué punto se cruzan sus bordes?'],
      datos: [D.cruce], correcta: pt([x0, y0]),
      errores: [
        es('TAL-ORDEN', pt([y0, x0]), () => `Bien resolver el sistema. Pero el par se escribe (x; y): x = ${f(x0)} va primero.`),
        es('TAL-CORTE-EJE', pt([s, 0]), u => `Bien: ${u} está en x + y = ${f(s)}. Pero no está en ${lin(1, b)} = ${f(t)}: ahí da ${f(s)}.`),
        es('TAL-CORTE-EJE', pt([t, 0]), u => `Bien: ${u} está en ${lin(1, b)} = ${f(t)}. Pero no está en x + y = ${f(s)}.`),
      ],
      solucion: [[`Se restan las ecuaciones de los bordes: ${b === 2 ? '' : f(b - 1)}y = ${f(t - s)}, así que y = ${f(y0)} y x = ${f(s)} − ${f(y0)}.`], ['Se cruzan en ', TZ(pt([x0, y0])), '.']],
      _datos: { s, b, t },
    };
  }
  function cuantosVertices(rng) {
    const s = rng.entero(7, 10), m = rng.entero(3, s - 2), red = rng.elegir([true, false]);
    const n = red ? rng.entero(2, Math.max(2, s - m - 1)) : rng.entero(s - m + 1, s - 1);
    if (m + n === s || n < 2) return null;
    const N = m + n > s ? 5 : 4;
    const fuera = N === 5 ? `${pt([m, n])} no cumple x + y ≤ ${f(s)}` : `${pt([m, s - m])} no cumple y ≤ ${f(n)}`;
    return {
      enunciado: [`Una región está dada por x ≥ 0, y ≥ 0, x + y ≤ ${f(s)}, x ≤ ${f(m)} e y ≤ ${f(n)}.`], pregunta: ['¿Cuántos vértices tiene?'],
      datos: [D.vertice], correcta: N,
      errores: [
        num('VER', N + 1, t => `Bien buscar cruces de bordes. Pero ${fuera}: contándolo salen ${t}.`),
        num('VER', N + 2, t => `Bien buscar cruces de bordes. Pero varios caen fuera de la región, como ${fuera.split(' no ')[0]}: con dos de ellos salen ${t}.`),
        num('TAL-SIN-ORIGEN', N - 1, t => `Bien descartar los cruces de fuera. Pero el origen también es vértice; sin él salen ${t}.`),
      ],
      solucion: [['Se hallan los cruces de bordes y se quedan los que cumplen todas las restricciones.'], ['La región tiene ', TZ(f(N)), ' vértices.']],
      _datos: { s, m, n },
    };
  }
  function area(rng) {
    const s = rng.entero(6, 12), m = rng.elegir([2, 4, 6, 8].filter(w => w < s)), A = m * s - m * m / 2;
    const u = x => `${f(x)} u²`;
    return {
      enunciado: [`Una región está dada por x ≥ 0, y ≥ 0, x + y ≤ ${f(s)} y x ≤ ${f(m)}.`], pregunta: ['¿Cuál es su área?'],
      datos: [D.vertice, D.areas], correcta: u(A),
      errores: [
        es('PL23', u(s * s / 2), t => `Bien el triángulo de x + y ≤ ${f(s)}, que mide ${t}. Pero x ≤ ${f(m)} le corta una punta.`),
        es('PL23', u(m * s), t => `Bien la base ${f(m)} y la altura ${f(s)}: ${t}. Pero x + y ≤ ${f(s)} le corta una esquina al rectángulo.`),
        es('TAL-AREA-PARTE', u(m * (s - m)), t => `Bien el rectángulo de abajo, ${t}. Pero encima queda un triángulo de base ${f(m)} y altura ${f(m)}.`),
      ],
      solucion: [[`Vértices (0; 0), ${pt([m, 0])}, ${pt([m, s - m])} y ${pt([0, s])}: un rectángulo de ${f(m)} por ${f(s - m)} y un triángulo de base ${f(m)} y altura ${f(m)}.`], [`${f(m * (s - m))} + ${f(m * m / 2)} = `, TZ(u(A)), '.']],
      _datos: { s, m },
    };
  }

  // ======================= Idea 3: posible no es lo mejor =======================
  function evaluar(rng) {
    const p = rng.entero(2, 9), q = rng.elegir([2, 3, 4, 5, 6, 7, 8, 9].filter(w => w !== p)), x0 = rng.entero(2, 9), y0 = rng.elegir([2, 3, 4, 5, 6, 7, 8].filter(w => w !== x0)), Z0 = p * x0 + q * y0;
    return {
      enunciado: ['La función objetivo es ', ...zP(p, q), '.'], pregunta: [`¿Cuánto vale Z en el plan ${pt([x0, y0])}?`],
      datos: [D.valor], correcta: Z0,
      errores: [
        num('TAL-CRUZA', q * x0 + p * y0, t => `Bien multiplicar y sumar. Pero ${f(p)} va con x y ${f(q)} con y; cruzados sale ${t}.`),
        num('TAL-UN-TERMINO', p * x0 + y0, t => `Bien el primer término. Pero y también se multiplica por ${f(q)}; sin eso sale ${t}.`),
        num('OBJ', x0 + y0, t => `Bien juntar las dos cantidades. Pero ${t} cuenta unidades: falta multiplicar cada una por lo que aporta.`),
      ],
      solucion: [[`Se reemplaza: Z = ${sust(p, q, x0, y0)}.`], ['Z = ', TZ(f(Z0)), '.']],
      _datos: { p, q, x0, y0 },
    };
  }
  function mismoNivel(rng) {
    const p = rng.entero(1, 4), q = rng.elegir([1, 2, 3, 4, 5].filter(w => w !== p && mcd(w, p) === 1)), x0 = rng.entero(1, 5), y0 = rng.entero(p + 1, 9);
    if (x0 === y0) return null;
    const Z = Zde(p, q), k = Z([x0, y0]), buena = [x0 + q, y0 - p], swap = [y0, x0], suma = [x0 + 1, y0 - 1], paso = [x0 + p, y0 - q];
    if (paso[1] < 0 || [swap, suma, paso].some(w => Z(w) === k)) return null;
    const mal = w => t => `Bien probar un punto cercano. Pero en ${t}, Z vale ${f(Z(w))}, que no es ${f(k)}.`;
    return {
      enunciado: ['La función objetivo es ', ...zP(p, q), '.'], pregunta: [`¿Cuál de estos puntos está en la misma recta de nivel que ${pt([x0, y0])}?`],
      datos: [D.nivel, D.valor], correcta: pt(buena),
      errores: [es('TAL-ORDEN', pt(swap), mal(swap)), es('OBJ', pt(suma), mal(suma)), es('TAL-PASO', pt(paso), mal(paso))],
      solucion: [[`En ${pt([x0, y0])}, Z vale ${sust(p, q, x0, y0)} = ${f(k)}.`], ['El punto ', TZ(pt(buena)), ` también da ${f(k)}.`]],
      _datos: { p, q, x0, y0 },
    };
  }
  function mejorPlan(rng) {
    const p = rng.entero(2, 6), q = rng.elegir([2, 3, 4, 5, 6, 7].filter(w => w !== p)), Z = Zde(p, q), ps = [];
    for (let k = 0; k < 30 && ps.length < 4; k++) { const w = [rng.entero(0, 8), rng.entero(0, 8)]; if (!ps.some(u => Z(u) === Z(w) || (u[0] === w[0] && u[1] === w[1]))) ps.push(w); }
    if (ps.length < 4) return null;
    const ord = ps.slice().sort((u, w) => Z(w) - Z(u)), buena = ord[0];
    const sumas = ps.map(w => w[0] + w[1]), masU = ps[sumas.indexOf(Math.max(...sumas))];
    if (masU === buena || sumas.filter(x => x === Math.max(...sumas)).length > 1) return null;
    const lista = rng.barajar(ps);
    return {
      enunciado: [`Los planes ${lista.slice(0, 3).map(pt).join(', ')} y ${pt(lista[3])} son posibles, y la función objetivo es `, ...zP(p, q), '.'], pregunta: ['¿Cuál da el mayor valor de Z?'],
      datos: [D.valor], correcta: pt(buena),
      errores: ord.slice(1).map(w => es(w === masU ? 'OBJ' : 'FAC', pt(w), t => `${w === masU ? 'Bien: es el plan con más unidades.' : 'Bien elegir un plan posible.'} Pero en ${t}, Z vale ${f(Z(w))}, y en ${pt(buena)} vale ${f(Z(buena))}.`)),
      solucion: [[`Se evalúa Z en cada plan: ${lista.map(w => `${pt(w)} da ${f(Z(w))}`).join('; ')}.`], ['El mayor está en ', TZ(pt(buena)), '.']],
      _datos: { p, q, puntos: ps },
    };
  }
  function corteNivel(rng) {
    const p = rng.entero(2, 5), q = rng.elegir([2, 3, 4, 5, 6].filter(w => w !== p)), x1 = q * rng.entero(1, 2), y1 = p * rng.entero(1, 3), k = p * x1 + q * y1, m = k / q;
    return {
      enunciado: ['La recta de nivel de ', ...zP(p, q), ` que pasa por ${pt([x1, y1])} corta al eje y en el punto (0; m).`], pregunta: ['¿Cuánto vale m?'],
      datos: [D.nivel, D.valor, 'm: la altura del punto donde la recta corta al eje y'], correcta: m,
      errores: [
        num('TAL-K', k, t => `Bien hallar el valor de Z en el punto, ${t}. Pero ese es k; en el eje y queda ${f(q)}m = ${t}.`),
        num('TAL-CORTE-EJE', k / p, t => `Bien usar k = ${f(k)}. Pero ${t} es el corte con el eje x; en el eje y se divide entre ${f(q)}.`),
        num('VIS', y1, t => `Bien mirar la altura del punto, ${t}. Pero la recta no es horizontal: al ir hasta x = 0, y cambia.`),
      ],
      solucion: [[`k = ${sust(p, q, x1, y1)} = ${f(k)}. En el eje y, x vale 0: ${f(q)}m = ${f(k)}.`], ['m = ', TZ(f(m)), '.']],
      _datos: { p, q, x1, y1 },
    };
  }

  // ======================= Idea 4: el óptimo está en un vértice =======================
  function familia(rng) {
    const s = rng.entero(7, 11), m = rng.entero(3, s - 2), n = rng.entero(s - m + 1, s - 1);
    return { s, m, n, V: [[0, 0], [m, 0], [m, s - m], [s - n, n], [0, n]] };
  }
  const orden = (V, Z, max = true) => V.slice().sort((u, w) => (max ? Z(w) - Z(u) : Z(u) - Z(w)));
  function maxVertices(rng) {
    const F = familia(rng), p = rng.entero(1, 6), q = rng.elegir([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q), ord = orden(F.V, Z);
    return {
      enunciado: [`Una región factible tiene vértices ${F.V.slice(0, 4).map(pt).join(', ')} y ${pt(F.V[4])}.`], pregunta: ['¿Cuál es el valor máximo de ', ...zP(p, q), ' en ella?'],
      datos: [D.metodo, D.valor], correcta: Z(ord[0]),
      errores: [
        num('TAL-MEZCLA', p * F.m + q * F.n, t => `Bien buscar x e y grandes. Pero ${pt([F.m, F.n])} no es vértice de la lista; con él sale ${t}.`),
        num('PL7', Math.max(p * F.m, q * F.n), t => `Bien evaluar un vértice de los ejes, que da ${t}. Pero faltan los demás: en ${pt(ord[0])} Z vale más.`),
        num('VER', Z(ord[1]), t => `Bien evaluar ${pt(ord[1])}, que da ${t}. Pero hay que comparar todos: en ${pt(ord[0])} Z vale más.`),
      ],
      solucion: [[`Z en cada vértice: ${F.V.map(w => `${pt(w)} da ${f(Z(w))}`).join('; ')}.`], ['El máximo es ', TZ(f(Z(ord[0]))), `, en ${pt(ord[0])}.`]],
      _datos: { V: F.V, p, q },
    };
  }
  function maxRestricciones(rng) {
    const F = familia(rng), p = rng.entero(1, 6), q = rng.elegir([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q), ord = orden(F.V, Z);
    if (Z(ord[0]) === Z(ord[1]) || ord[0][0] === 0 || ord[0][1] === 0) return null;
    const ejeV = p * F.m >= q * F.n ? [F.m, 0] : [0, F.n], otro = ord.slice(1).find(w => w[0] > 0 && w[1] > 0);
    return {
      enunciado: [`Una región está dada por x ≥ 0, y ≥ 0, x + y ≤ ${f(F.s)}, x ≤ ${f(F.m)} e y ≤ ${f(F.n)}.`], pregunta: ['¿En qué punto alcanza ', ...zP(p, q), ' su valor máximo?'],
      datos: [D.metodo, D.vertice], correcta: pt(ord[0]),
      errores: [
        es('TAL-MEZCLA', pt([F.m, F.n]), t => `Bien buscar x e y grandes. Pero ${t} suma ${f(F.m + F.n)}: no cumple x + y ≤ ${f(F.s)}.`),
        es('PL7', pt(ejeV), t => `Bien: ${t} es un vértice. Pero ahí Z vale ${f(Z(ejeV))}, y en ${pt(ord[0])} vale ${f(Z(ord[0]))}.`),
        es('VER', pt(otro), t => `Bien: ${t} es un vértice. Pero ahí Z vale ${f(Z(otro))}, y en ${pt(ord[0])} vale ${f(Z(ord[0]))}.`),
      ],
      solucion: [[`Vértices: ${F.V.map(pt).join(', ')}. Z en cada uno: ${F.V.map(w => f(Z(w))).join(', ')}.`], ['El máximo está en ', TZ(pt(ord[0])), '.']],
      _datos: { s: F.s, m: F.m, n: F.n, p, q },
    };
  }
  function minimo(rng) {
    const s = rng.entero(6, 10), m = rng.entero(3, s - 1), n = rng.entero(s - m + 1, s - 1), p = rng.entero(2, 9), q = rng.elegir([2, 3, 4, 5, 6, 7, 8, 9].filter(w => w !== p)), Z = Zde(p, q);
    const V = [[s - n, n], [m, s - m], [m, n]], ord = orden(V, Z, false);
    if (Z(ord[0]) === Z(ord[1])) return null;
    return {
      enunciado: [`Una región está dada por x + y ≥ ${f(s)}, x ≤ ${f(m)} e y ≤ ${f(n)}.`], pregunta: ['¿Cuál es el valor mínimo de ', ...zP(p, q), ' en ella?'],
      datos: [D.metodo, D.vertice], correcta: Z(ord[0]),
      errores: [
        num('TAL-SENTIDO', Z([m, n]), t => `Bien evaluar un vértice. Pero ${t} es el mayor valor, en ${pt([m, n])}: piden el mínimo.`),
        num('TAL-ORIGEN', 0, t => `Bien pensar en lo más chico. Pero ${t} sale del origen, que no cumple x + y ≥ ${f(s)}.`),
        num('VER', Z(ord[1]), t => `Bien: ${pt(ord[1])} es un vértice y da ${t}. Pero en ${pt(ord[0])} Z vale menos.`),
      ],
      solucion: [[`La región es un triángulo de vértices ${V.map(pt).join(', ')}. Z en cada uno: ${V.map(w => f(Z(w))).join(', ')}.`], ['El mínimo es ', TZ(f(Z(ord[0]))), `, en ${pt(ord[0])}.`]],
      _datos: { s, m, n, p, q },
    };
  }
  const TALLERES = [
    { quien: 'Un taller', x: 'chompa', y: 'chalina', r1: 'h de tejido', r2: 'h de acabado' },
    { quien: 'Una panadería', x: 'torta', y: 'queque', r1: 'tazas de harina', r2: 'h de horno' },
    { quien: 'Una carpintería', x: 'mesa', y: 'silla', r1: 'h de corte', r2: 'h de barnizado' },
  ];
  function taller(rng) {
    const C = rng.elegir(TALLERES), a = rng.elegir([2, 3]), [p, q] = a === 2 ? [30, 20] : rng.elegir([[20, 10], [50, 30], [30, 20]]), xv = rng.entero(2, 6), yv = rng.entero(2, 6), s = xv + yv, t = a * xv + yv;
    if (t % a) return null;
    const Z = Zde(p, q), max = Z([xv, yv]), ex = Z([t / a, 0]), ey = Z([0, s]);
    if (max <= ex || max <= ey) return null;
    return {
      enunciado: [`${C.quien} gana S/ ${f(p)} por ${C.x} y S/ ${f(q)} por ${C.y}. Cada ${C.x} usa ${f(a)} ${C.r1} y 1 ${C.r2}; cada ${C.y}, 1 y 1. Hay ${f(t)} ${C.r1} y ${f(s)} ${C.r2}.`],
      pregunta: ['¿Cuál es la ganancia máxima?'],
      datos: [`x: número de ${C.x}s; y: número de ${C.y}s`, D.metodo], correcta: soles(max),
      errores: [
        es('PL7', soles(ex), t2 => `Bien evaluar el vértice ${pt([t / a, 0])}, que da ${t2}. Pero falta el cruce de las dos restricciones.`),
        es('PL7', soles(ey), t2 => `Bien evaluar el vértice ${pt([0, s])}, que da ${t2}. Pero falta el cruce de las dos restricciones.`),
        es('TAL-MEZCLA', soles(p * t / a + q * s), t2 => `Bien hallar los topes ${f(t / a)} y ${f(s)}. Pero no se alcanzan a la vez: ${t2} usa más recursos de los que hay.`),
      ],
      solucion: [[`Restricciones: ${inT(a, 1, '≤', t)} y ${inT(1, 1, '≤', s)}. Sus bordes se cruzan en ${pt([xv, yv])}. Z = ${f(p)}x + ${f(q)}y vale ${f(ex)}, ${f(max)} y ${f(ey)} en los vértices.`], ['La ganancia máxima es ', TZ(soles(max)), '.']],
      _datos: { a, s, t, p, q },
    };
  }

  // ======================= Idea 5: empate, sin tope o vacía =======================
  function empate(rng) {
    const F = familia(rng), A = F.V[2], B = F.V[3], hay = rng.elegir([true, false]), t = rng.entero(2, 5);
    const [p, q] = hay ? [t, t] : rng.elegir([[t + 1, t], [t, t + 1]]), Z = Zde(p, q), ord = orden(F.V, Z);
    if (!hay && (Z(ord[0]) === Z(ord[1]) || (ord[0] !== A && ord[0] !== B))) return null;
    const ladoT = `En todo el lado de ${pt(A)} a ${pt(B)}`, solo = w => `Solo en ${pt(w)}`, gana = ord[0], otro = gana === A ? B : A;
    const mez = es('TAL-MEZCLA', solo([F.m, F.n]), () => `Bien buscar x e y grandes. Pero ${pt([F.m, F.n])} suma ${f(F.m + F.n)}: no es de la región.`);
    return {
      enunciado: [`Una región factible tiene vértices ${F.V.slice(0, 4).map(pt).join(', ')} y ${pt(F.V[4])}.`], pregunta: ['¿Dónde alcanza ', ...zP(p, q), ' su máximo?'],
      datos: [D.metodo, D.empate], correcta: hay ? ladoT : solo(gana),
      errores: hay ? [
        es('VER', solo(A), () => `Bien: ${pt(A)} da el mayor valor. Pero ${pt(B)} da lo mismo, ${f(Z(B))}: todo el lado entre ellos vale igual.`),
        es('VER', solo(B), () => `Bien: ${pt(B)} da el mayor valor. Pero ${pt(A)} da lo mismo, ${f(Z(A))}: todo el lado entre ellos vale igual.`), mez,
      ] : [
        es('TAL-EMPATE-FALSO', ladoT, () => `Bien comparar los dos vértices del lado. Pero no empatan: dan ${f(Z(A))} y ${f(Z(B))}.`),
        es('VER', solo(otro), () => `Bien: ${pt(otro)} es un vértice. Pero ahí Z vale ${f(Z(otro))}, y en ${pt(gana)} vale ${f(Z(gana))}.`), mez,
      ],
      solucion: [[`Z en cada vértice: ${F.V.map(w => `${pt(w)} da ${f(Z(w))}`).join('; ')}.`], [hay ? 'Dos vértices vecinos empatan: el máximo está ' : 'No hay empate: el máximo está ', TZ((hay ? ladoT : solo(gana)).toLowerCase()), '.']],
      _datos: { V: F.V, p, q },
    };
  }
  function sinTope(rng) {
    const s = rng.entero(5, 9), n0 = rng.entero(1, 3), p = rng.entero(1, 6), q = rng.elegir([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q), A = [s - n0, n0], B = [0, s];
    if (Z(A) === Z(B)) return null;
    const ord = orden([A, B], Z, false), min = Z(ord[0]), otro = Z(ord[1]);
    return {
      enunciado: [`La región de x ≥ 0, y ≥ ${f(n0)} y x + y ≥ ${f(s)} sigue sin fin hacia arriba y hacia la derecha.`], pregunta: ['¿Qué valores extremos tiene ', ...zP(p, q), ' en ella?'],
      datos: [D.sinTope, D.vertice], correcta: `Mínimo ${f(min)}, sin máximo`,
      errores: [
        es('TAL-SENTIDO', `Máximo ${f(min)}, sin mínimo`, () => `Bien hallar el valor ${f(min)}. Pero es el menor: la región sigue hacia donde Z crece.`),
        es('VER', `Mínimo ${f(otro)}, sin máximo`, () => `Bien: no hay máximo. Pero en ${pt(ord[0])} Z vale ${f(min)}, menos que ${f(otro)}.`),
        es('TAL-SENTIDO', `Máximo ${f(otro)}, sin mínimo`, () => `Bien evaluar ${pt(ord[1])}. Pero la región sigue hacia donde Z crece: falta el máximo, y el mínimo es ${f(min)}.`),
      ],
      solucion: [[`Hacia arriba y a la derecha Z crece sin tope. En los vértices ${pt(A)} y ${pt(B)} vale ${f(Z(A))} y ${f(Z(B))}.`], ['Tiene ', TZ(`mínimo ${f(min)}`), ' y no tiene máximo.']],
      _datos: { s, n0, p, q },
    };
  }
  function vacia(rng) {
    const a = rng.entero(4, 8), hay = rng.elegir([true, false]), b = hay ? rng.entero(1, a - 2) : a + rng.entero(1, 3), p = rng.entero(2, 5), q = rng.elegir([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q);
    const NADA = 'No existe: la región es vacía', V = [[0, b], [a - b, b], [0, a]], ord = orden(V, Z);
    if (hay && (Z(ord[0]) === Z(ord[1]) || p * a === Z(ord[0]))) return null;
    return {
      enunciado: [`Una región está dada por x ≥ 0, x + y ≤ ${f(a)} e y ≥ ${f(b)}.`], pregunta: ['¿Cuál es el máximo de ', ...zP(p, q), ' en ella?'],
      datos: [D.vacia, D.metodo], correcta: hay ? f(Z(ord[0])) : NADA,
      errores: hay ? [
        es('TAL-VACIA-FALSA', NADA, () => `Sería cierto si ningún punto cumpliera todo. Pero ${pt([0, b])} cumple las tres restricciones.`),
        num('UNA', p * a, t => `Bien evaluar un cruce, que da ${t}. Pero ${pt([a, 0])} no cumple y ≥ ${f(b)}: no es de la región.`),
        num('VER', Z(ord[1]), t => `Bien: ${pt(ord[1])} es un vértice y da ${t}. Pero en ${pt(ord[0])} Z vale más.`),
      ] : [
        num('UNA', q * b, t => `Bien: ${pt([0, b])} cumple y ≥ ${f(b)} y da ${t}. Pero no cumple x + y ≤ ${f(a)}.`),
        num('UNA', q * a, t => `Bien: ${pt([0, a])} cumple x + y ≤ ${f(a)} y da ${t}. Pero no cumple y ≥ ${f(b)}.`),
        num('UNA', p * a, t => `Bien: ${pt([a, 0])} cumple x + y ≤ ${f(a)} y da ${t}. Pero no cumple y ≥ ${f(b)}.`),
      ],
      solucion: hay ? [[`Vértices ${V.map(pt).join(', ')}; Z vale ${V.map(w => f(Z(w))).join(', ')}.`], ['El máximo es ', TZ(f(Z(ord[0]))), '.']]
        : [[`Con x ≥ 0 e y ≥ ${f(b)}, la suma x + y vale ${f(b)} o más: nunca baja a ${f(a)}.`], ['No hay máximo: ', TZ('la región es vacía'), '.']],
      _datos: { a, b, p, q },
    };
  }
  function enteros(rng) {
    const c1 = rng.entero(5, 14), c2 = rng.entero(5, 14), [p, q] = rng.elegir([[1, 1], [3, 2], [2, 3], [4, 3], [3, 4]]), Z = Zde(p, q);
    const vx = (2 * c1 - c2) / 3, vy = (2 * c2 - c1) / 3;
    if (vx <= 0 || vy <= 0 || Number.isInteger(vx)) return null;
    const ok = w => 2 * w[0] + w[1] <= c1 && w[0] + 2 * w[1] <= c2;
    let best = null;
    for (let x = 0; x <= c1; x++) for (let y = 0; y <= c2; y++) if (ok([x, y]) && (!best || Z([x, y]) > Z(best))) best = [x, y];
    const rd = [Math.round(vx), Math.round(vy)], piso = [Math.floor(vx), Math.floor(vy)];
    if (ok(rd) || Z(piso) >= Z(best)) return null;
    return {
      enunciado: [TX(), ' e ', TY(), ` son enteros mayores o iguales que 0, con ${inT(2, 1, '≤', c1)} y ${inT(1, 2, '≤', c2)}.`], pregunta: ['¿Cuál es el máximo de ', ...zP(p, q), '?'],
      datos: [D.enteros, D.cruce], correcta: Z(best),
      errores: [
        num('RED', Z(rd), t => `Bien hallar el cruce, ${pt([vx, vy])}. Pero su redondeo, ${pt(rd)}, se sale de la región; con él sale ${t}.`),
        num('TAL-PISO', Z(piso), t => `Bien: ${pt(piso)} es entero y cumple, y da ${t}. Pero ${pt(best)} también cumple y da más.`),
        num('VIS', Z([vx, vy]), t => `Bien hallar el cruce de los bordes, que da ${t}. Pero sus coordenadas no son enteras.`),
      ],
      solucion: [[`Los bordes se cruzan en ${pt([vx, vy])}, que no es entero. Entre los enteros cercanos que cumplen todo, el mejor es ${pt(best)}.`], ['El máximo es ', TZ(f(Z(best))), '.']],
      _datos: { c1, c2, p, q },
    };
  }

  const CONSTRUIR = {
    cumple: cumpleT, traducir, lado, 'contar-enteros': contarEnteros,
    pertenece, cruce, 'cuantos-vertices': cuantosVertices, area,
    evaluar, 'mismo-nivel': mismoNivel, 'mejor-plan': mejorPlan, 'corte-nivel': corteNivel,
    'max-vertices': maxVertices, 'max-restricciones': maxRestricciones, minimo, taller,
    empate, 'sin-tope': sinTope, vacia, enteros,
  };

  return { id: ID, titulo: 'Inecuaciones con dos variables y programación lineal', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
