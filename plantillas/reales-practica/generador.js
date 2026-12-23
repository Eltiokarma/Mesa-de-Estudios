/*
 * Generador «Números reales e intervalos»: la práctica de las cinco ideas de algebra.numeros-reales
 * (contenido/teoria/algebra/numeros-reales.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['reales-practica']) y en Node (require). No usa ningún motor ni el código de la teoría: los
 * conjuntos, los extremos y los conteos se calculan aquí.
 *
 * Propuesta: docs/etapa18/propuesta-algebra.md. Sin contexto: el examen pregunta estos temas con números y conjuntos.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las cinco con el mismo peso.
 *   orden       menor (1) · signo (2) · sumar (2) · contar-suma (3)
 *   notacion    escribir (1) · rayo (1) · contar (2) · suma-enteros (3)
 *   intervalos  inter (1) · union (2) · dif (2) · complemento (3)
 *   acotar      afin (1) · afin-neg (2) · inverso (2) · enteros (3)
 *   acotados    maximo (1) · supremo (2) · entre (2) · sup-inf (3)
 *
 * Notación del curso: intervalos ⟨a; b⟩ y [a; b], ∞ siempre con ⟨ o ⟩, ∪, ∩, ∅, ℝ y {a}; el signo menos «−». Colores,
 * solo en la solución: el resultado violeta (x: f). Ni carmín ni verde.
 * Datos (contrato, punto 13): qué dice cada corchete, las propiedades de la desigualdad y las definiciones de cota,
 * supremo y punto medio; nunca el paso hecho ni la respuesta.
 * Errores: los códigos de la teoría. NR-01 (documentado) y NR-05 a NR-13 (hipótesis) con la fuente de la investigación
 * de la unidad; los TRE-* son hipótesis de diseño de la teoría. Cada explicación empieza por lo que el alumno hizo bien
 * y dice lo que da su error. La práctica no repite ninguna Predice de la unidad (5 − a y 5 − b; x ≥ 4;
 * ⟨−1; 3] ∩ ⟨3; 5⟩; 1/x con x ∈ [2; 5]; el mayor elemento de ⟨0; 1⟩).
 * Cuentas comprobadas con un recálculo propio en generador.test.js (una grilla fina de números) y casos.json.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'reales-practica';
  const TEO = 'contenido/teoria/algebra/numeros-reales.js';
  const INV = 'docs/investigacion/etapas-17-20/algebra.numeros-reales.md';
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d);
  const par = x => (x < 0 ? `(${f(x)})` : f(x));
  const masT = (a, b) => (b === 0 ? f(a) : `${f(a)} + ${par(b)}`);
  const menosT = (a, b) => (b === 0 ? f(a) : `${f(a)} − ${par(b)}`);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = mcd(Math.abs(n), d) || 1; n /= g; d /= g; return d === 1 ? f(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; };
  const mon = (k, L) => `${k === 1 ? '' : k === -1 ? '−' : f(k)}${L}`;
  const lin = (k, m) => `${mon(k, 'x')}${m ? ` ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}` : ''}`;

  // ---- Conjuntos: listas de { a, b, ca, cb } (null = infinito) ----
  const T = (a, ca, b, cb) => ({ a, b, ca: a === null ? false : !!ca, cb: b === null ? false : !!cb });
  const bd = x => (typeof x === 'string' ? x : f(x));
  const trozo = I => (I.a !== null && I.b !== null && I.a === I.b ? `{${bd(I.a)}}` : `${I.a === null ? '⟨−∞' : (I.ca ? '[' : '⟨') + bd(I.a)}; ${I.b === null ? '+∞⟩' : bd(I.b) + (I.cb ? ']' : '⟩')}`);
  const conj = l => (!l.length ? '∅' : l.length === 1 && l[0].a === null && l[0].b === null ? 'ℝ' : l.map(trozo).join(' ∪ '));
  const esta = (I, x) => (I.a === null || x > I.a || (I.ca && x === I.a)) && (I.b === null || x < I.b || (I.cb && x === I.b));
  const estaL = (L, x) => L.some(I => esta(I, x));
  // Arma el conjunto de los x que cumplen pert, mirando los extremos y un punto de cada tramo.
  function armarConj(pert, puntos) {
    const C = [...new Set(puntos.filter(p => p !== null))].sort((a, b) => a - b), it = [];
    const med = (a, b) => (a === null ? (b === null ? 0 : b - 1) : b === null ? a + 1 : (a + b) / 2);
    for (let i = 0; i <= C.length; i++) {
      const a = i ? C[i - 1] : null, b = i < C.length ? C[i] : null;
      it.push({ s: true, a, b, ok: pert(med(a, b)) });
      if (b !== null) it.push({ s: false, c: b, ok: pert(b) });
    }
    const out = []; let cur = null;
    for (const x of it) {
      if (!x.ok) { if (cur) out.push(cur); cur = null; continue; }
      if (x.s) { if (cur && cur.b === x.a && x.a !== null) { cur.b = x.b; cur.cb = false; } else { if (cur) out.push(cur); cur = T(x.a, false, x.b, false); } }
      else if (cur && cur.b === x.c) cur.cb = true; else { if (cur) out.push(cur); cur = T(x.c, true, x.c, true); }
    }
    if (cur) out.push(cur);
    return out;
  }
  const pts = (...L) => L.flat().flatMap(I => [I.a, I.b]);
  const OPS = {
    '∩': (A, B) => armarConj(x => estaL(A, x) && estaL(B, x), pts(A, B)),
    '∪': (A, B) => armarConj(x => estaL(A, x) || estaL(B, x), pts(A, B)),
    '−': (A, B) => armarConj(x => estaL(A, x) && !estaL(B, x), pts(A, B)),
  };
  const compl = A => armarConj(x => !estaL(A, x), pts(A));
  const enterosDe = I => { let n = 0; for (let k = Math.ceil(I.a); k <= Math.floor(I.b); k++) if (esta(I, k)) n++; return n; };
  const valido = L => L.every(I => I.a === null || I.b === null || I.a < I.b || (I.a === I.b && I.ca && I.cb));

  const VARS = { x: { nombre: 'el resultado', color: 'f' } };
  const Tx = t => v('x', t);

  // ---- Errores ----
  const DOC = { 'NR-01': 'documentado' };
  const resp = id => (/^NR-/.test(id) ? { respaldo: DOC[id] || 'hipotesis', fuente: INV } : { respaldo: 'hipotesis', fuente: TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valor, explicar) => (Number.isFinite(valor) ? Object.assign({ id, valor, texto: f(valor), explicacion: explicar(f(valor)) }, resp(id)) : null);
  const eI = (id, L, explicar) => (L && valido(L) ? et(id, conj(L), explicar) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    recta: 'En la recta numérica, el menor de dos números queda a la izquierda',
    positivo: 'Multiplicar los dos lados por un positivo conserva el sentido de la desigualdad',
    negativo: 'Multiplicar los dos lados por un negativo invierte el sentido: < pasa a >',
    sumarDos: 'Dos desigualdades del mismo sentido se pueden sumar lado a lado',
    corchete: 'Con [ o ] el extremo entra en el intervalo; con ⟨ o ⟩, no entra',
    infinito: '∞ no es un número, así que el lado del infinito va siempre con ⟨ o con ⟩',
    entero: 'Los enteros son …, −2, −1, 0, 1, 2, …',
    inter: 'A ∩ B: los números que están en A y en B a la vez',
    union: 'A ∪ B: los números que están en A o en B',
    menos: 'A − B: los números de A que no están en B',
    compl: 'A′: los números reales que no están en A',
    extremos: 'Si x está en un intervalo, kx + m está entre los valores que toma en los extremos',
    inverso: 'Entre números positivos, si p < q, entonces 1/p > 1/q',
    maximo: 'El máximo de S es su mayor elemento, y tiene que estar en S',
    cota: 'Una cota superior de S es un número que ningún elemento de S supera',
    supremo: 'El supremo de S es la menor de sus cotas superiores; si pertenece a S, es su máximo',
    infimo: 'El ínfimo de S es la mayor de sus cotas inferiores',
    medio: 'El punto medio de p y q es (p + q)/2, y está entre los dos',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    orden: ['menor', 'signo', 'sumar', 'contar-suma'],
    notacion: ['escribir', 'rayo', 'contar', 'suma-enteros'],
    intervalos: ['inter', 'union', 'dif', 'complemento'],
    acotar: ['afin', 'afin-neg', 'inverso', 'enteros'],
    acotados: ['maximo', 'supremo', 'entre', 'sup-inf'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    menor: 1, signo: 2, sumar: 2, 'contar-suma': 3,
    escribir: 1, rayo: 1, contar: 2, 'suma-enteros': 3,
    inter: 1, union: 2, dif: 2, complemento: 3,
    afin: 1, 'afin-neg': 2, inverso: 2, enteros: 3,
    maximo: 1, supremo: 2, entre: 2, 'sup-inf': 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'escribir', 'papel-2': 'inter', 'papel-3': 'afin', 'papel-4': 'menor', 'papel-5': 'supremo',
    'papel-6': 'afin-neg', 'papel-7': 'suma-enteros', 'papel-8': 'complemento' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 4 (o 3) con los que la correcta no queda en el centro ni, si es un número, en un extremo.
  // La misma distancia que mide nucleo/probar-generador.js (probarFugas).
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
    for (const k of [4, 3]) for (const sub of subconjuntos(pool, Math.min(k, pool.length))) if (sub.length >= 3 && bueno(sub)) return sub;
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
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta);
      const errores = elegirErrores(rng, { texto: f(o.correcta), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => f(x) });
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
  const azarI = (rng, lo, hi, largoMin = 2, largoMax = 6) => { const a = rng.entero(lo, hi), b = a + rng.entero(largoMin, largoMax); return T(a, rng.entero(0, 1), b, rng.entero(0, 1)); };

  // ======================= Idea 1: desigualdades =======================
  function menor(rng) {
    const pool = []; for (let k = -18; k <= 18; k++) if (k) pool.push(k / 2);
    const neg = rng.barajar(pool.filter(x => x < 0)).slice(0, 2), resto = rng.barajar(pool.filter(x => !neg.includes(x))).slice(0, 2);
    const ns = [...neg, ...resto];
    if (new Set(ns.map(Math.abs)).size < 4) return null;
    const lo = Math.min(...ns), txt = rng.barajar(ns).map(x => f(x)).join('; ');
    const cerca = Math.max(...ns.filter(x => x < 0)), chico = ns.reduce((m, x) => (Math.abs(x) < Math.abs(m) ? x : m)), alto = Math.max(...ns);
    const errores = ns.filter(x => x !== lo).map(x => et(
      x === cerca ? 'NR-05' : x === alto ? 'TRE-AL-REVES' : x === chico ? 'TRE-SIN-SIGNO' : 'TRE-AL-REVES', f(x),
      t => (x === cerca ? `Bien buscar entre los negativos. Pero ${t} está más cerca del 0: ${f(lo)} queda más a la izquierda.`
        : `Bien ordenar en la recta. Pero ${t} queda a la derecha de ${f(lo)}, así que es mayor.`)));
    return {
      enunciado: [`Los números son ${txt}.`], pregunta: ['¿Cuál es el menor?'],
      datos: [D.recta], correcta: f(lo), errores,
      solucion: [[`En la recta, el que queda más a la izquierda es ${f(lo)}; entre dos negativos, el más alejado del 0 es el menor.`], ['El menor es ', Tx(f(lo)), '.']],
      _datos: { ns },
    };
  }
  function signo(rng) {
    const k = rng.elegir([-5, -4, -3, -2, 2, 3, 4, 5]), m = rng.entero(1, 9);
    const E = L => `${f(m)} ${k < 0 ? '+' : '−'} ${mon(Math.abs(k), L)}`, s = k < 0 ? '<' : '>', otro = k < 0 ? '>' : '<';
    return {
      enunciado: ['Los números a y b cumplen a < b.'], pregunta: [`¿Qué signo va entre ${E('a')} y ${E('b')}?`],
      datos: [D.positivo, D.negativo], correcta: s,
      errores: [
        et('NR-06', otro, t => `Bien empezar por a < b. Pero ${k < 0 ? `sumar ${f(-k)}a conserva el sentido` : `restar ${f(k)}a invierte el sentido`}, así que no va ${t}.`),
        et('TRE-IGUALES', '=', t => `Bien comparar las dos expresiones. Pero a y b son distintos, así que ${f(Math.abs(k))}a y ${f(Math.abs(k))}b también: no va ${t}.`),
        et('TRE-DEPENDE', 'Depende de los valores', t => `Bien pensar en casos. Pero con a < b ${k < 0 ? 'siempre sale <' : 'siempre sale >'}: no ${t.toLowerCase()}.`),
      ],
      solucion: [[`Se multiplica a < b por ${f(-k)}${k < 0 ? ', positivo: el sentido se queda' : ', negativo: el sentido se invierte'}; sumar ${f(m)} no lo cambia.`], [`${E('a')} `, Tx(s), ` ${E('b')}.`]],
      _datos: { k, m },
    };
  }
  function sumar(rng) {
    const p1 = rng.entero(-6, 4), q1 = p1 + rng.entero(2, 6), p2 = rng.entero(-6, 4), q2 = p2 + rng.entero(2, 6), resta = rng.entero(0, 1) === 1;
    if (!p2 || !q2) return null;   // sin sumandos 0 en las explicaciones
    const I = (a, b) => (a < b ? [T(a, 0, b, 0)] : null), op = resta ? '−' : '+';
    const bien = resta ? I(p1 - q2, q1 - p2) : I(p1 + p2, q1 + q2);
    const errores = resta ? [
      eI('TRE-RESTA-DOS', I(p1 - p2, q1 - q2), t => `Bien restar. Pero a − c es menor cuando c es mayor: el extremo izquierdo es ${menosT(p1, q2)}, y ${t} no.`),
      eI('TRE-SUMA', I(p1 + p2, q1 + q2), t => `Bien operar lado a lado. Pero se pide a − c: primero se multiplica la de c por −1 y se invierte; ${t} es a + c.`),
      eI('TRE-UN-LADO', I(p1 - q2, q1 - q2), t => `Bien el extremo ${f(p1 - q2)}. Pero a − c es mayor cuando c es menor: ${menosT(q1, p2)} = ${f(q1 - p2)}, y ${t} no.`),
      eI('TRE-CORCHETE', bien.map(J => T(J.a, 1, J.b, 1)), t => `Bien los números. Pero a y c nunca valen sus extremos, así que a − c tampoco: ${t} los mete.`),
    ] : [
      eI('TRE-RESTA-DOS', I(p1 - p2, q1 - q2), t => `Bien juntar el menor con el menor. Pero se pide a + c: ${masT(p1, p2)} = ${f(p1 + p2)}, y ${t} resta.`),
      eI('TRE-CRUZA', I(p1 + q2, q1 + p2), t => `Bien sumar. Pero el menor va con el menor: ${masT(p1, p2)} = ${f(p1 + p2)}, y ${t} los cruza.`),
      eI('TRE-PRODUCTO-DOS', I(p1 * p2, q1 * q2), t => `Bien juntar las dos desigualdades. Pero se pide a + c, y se suman: ${t} multiplica.`),
      eI('TRE-CORCHETE', bien.map(J => T(J.a, 1, J.b, 1)), t => `Bien los números. Pero a y c nunca valen sus extremos, así que a + c tampoco: ${t} los mete.`),
    ];
    return {
      enunciado: [`Los números cumplen ${f(p1)} < a < ${f(q1)} y ${f(p2)} < c < ${f(q2)}.`], pregunta: [`¿En qué intervalo está a ${op} c?`],
      datos: resta ? [D.sumarDos, D.negativo, D.corchete] : [D.sumarDos, D.corchete], correcta: conj(bien), errores,
      solucion: resta ? [[`Se multiplica la de c por −1: ${f(-q2)} < −c < ${f(-p2)}.`], ['Se suma lado a lado: a − c ∈ ', Tx(conj(bien)), '.']]
        : [['Se suma lado a lado: el menor con el menor y el mayor con el mayor.'], ['a + c ∈ ', Tx(conj(bien)), '.']],
      _datos: { p1, q1, p2, q2, resta },
    };
  }
  function contarSuma(rng) {
    const p1 = rng.entero(-5, 3), q1 = p1 + rng.entero(2, 5), p2 = rng.entero(-5, 3), q2 = p2 + rng.entero(2, 5);
    if (!p2 || !q2) return null;
    const n1 = q1 - p1 + 1, n2 = q2 - p2 + 1, n = (q1 + q2) - (p1 + p2) + 1;
    return {
      enunciado: [`Los números a y c son enteros, con ${f(p1)} ≤ a ≤ ${f(q1)} y ${f(p2)} ≤ c ≤ ${f(q2)}.`], pregunta: ['¿Cuántos valores distintos puede tomar a + c?'],
      datos: [D.sumarDos, D.entero], correcta: n,
      errores: [
        en('TRE-RESTA', n - 1, t => `Bien encontrar los extremos de a + c. Pero contar enteros no es restarlos: falta sumar 1, y ${t} no lo suma.`),
        en('TRE-SUMA-CUENTAS', n1 + n2, t => `Bien contar los valores de a y de c. Pero muchas sumas se repiten: ${t} no es la cuenta.`),
        en('TRE-PRODUCTO', n1 * n2, t => `Bien contar todas las parejas. Pero parejas distintas pueden dar la misma suma: ${t} cuenta de más.`),
      ],
      solucion: [[`a + c va de ${masT(p1, p2)} = ${f(p1 + p2)} a ${masT(q1, q2)} = ${f(q1 + q2)}, y toma todos los enteros entre ellos.`], [`${menosT(q1 + q2, p1 + p2)} + 1 = `, Tx(f(n)), ' valores.']],
      _datos: { p1, q1, p2, q2 },
    };
  }

  // ======================= Idea 2: intervalos =======================
  const condDe = I => `${f(I.a)} ${I.ca ? '≤' : '<'} x ${I.cb ? '≤' : '<'} ${f(I.b)}`;
  function escribir(rng) {
    const I = azarI(rng, -7, 4);
    return {
      enunciado: [`Los números x cumplen ${condDe(I)}.`], pregunta: ['¿Qué intervalo forman?'],
      datos: [D.corchete], correcta: trozo(I),
      errores: [
        eI('NR-07', [T(I.a, !I.ca, I.b, !I.cb)], t => `Bien los números ${f(I.a)} y ${f(I.b)}. Pero los corchetes van al revés: ${t} no.`),
        eI('NR-07', [T(I.a, 1, I.b, 1)], t => `Bien los números ${f(I.a)} y ${f(I.b)}. Pero con < el extremo no entra; ${t} los mete a los dos.`),
        eI('NR-07', [T(I.a, 0, I.b, 0)], t => `Bien los números ${f(I.a)} y ${f(I.b)}. Pero con ≤ el extremo entra; ${t} los deja fuera a los dos.`),
        eI('TRE-UN-LADO', [T(null, 0, I.b, I.cb)], t => `Bien el lado de ${f(I.b)}. Pero x también es ${I.ca ? 'mayor o igual que' : 'mayor que'} ${f(I.a)}; ${t} no tiene ese límite.`),
        eI('TRE-UN-LADO', [T(I.a, I.ca, null, 0)], t => `Bien el lado de ${f(I.a)}. Pero x también es ${I.cb ? 'menor o igual que' : 'menor que'} ${f(I.b)}; ${t} no tiene ese límite.`),
      ],
      solucion: [[`El ${f(I.a)} ${I.ca ? 'entra: [' : 'no entra: ⟨'}; el ${f(I.b)} ${I.cb ? 'entra: ]' : 'no entra: ⟩'}.`], ['x ∈ ', Tx(trozo(I)), '.']],
      _datos: { I },
    };
  }
  const ivRel = (rel, k) => (rel === '<' ? T(null, 0, k, 0) : rel === '≤' ? T(null, 0, k, 1) : rel === '>' ? T(k, 0, null, 0) : T(k, 1, null, 0));
  const OPU = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' }, BORDE = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' };
  function rayo(rng) {
    const k = rng.entero(-9, 9), rel = rng.elegir(['<', '≤', '>', '≥']);
    if (k === 4 && rel === '≥') return null;   // la predicción
    const der = rel === '>' || rel === '≥', I = ivRel(rel, k);
    const cerrado = der ? `${I.ca ? '[' : '⟨'}${f(k)}; +∞]` : `[−∞; ${f(k)}${I.cb ? ']' : '⟩'}`;
    return {
      enunciado: [`Los números x cumplen x ${rel} ${f(k)}.`], pregunta: ['¿Qué intervalo forman?'],
      datos: [D.corchete, D.infinito], correcta: trozo(I),
      errores: [
        et('NR-08', cerrado, t => `Bien el lado del ${f(k)}. Pero ∞ no es un número que se alcance: ${t} cierra ese lado, que va con ${der ? '⟩' : '⟨'}.`),
        eI('NR-07', [ivRel(BORDE[rel], k)], t => `Bien el lado del infinito. Pero ${rel === '≤' || rel === '≥' ? `con ${rel} el ${f(k)} entra` : `con ${rel} el ${f(k)} no entra`}; ${t} no.`),
        eI('TRE-LADO', [ivRel(OPU[rel], k)], t => `Bien el ${f(k)}. Pero x ${rel} ${f(k)} son los números ${der ? 'mayores' : 'menores'}; ${t} va hacia el otro lado.`),
      ],
      solucion: [[`Son los números ${der ? 'mayores' : 'menores'} que ${f(k)}${rel === '≤' || rel === '≥' ? ', con el ' + f(k) : ''}; el lado sin fin va con ${der ? '+∞⟩' : '⟨−∞'}.`], ['x ∈ ', Tx(trozo(I)), '.']],
      _datos: { k, rel },
    };
  }
  function contar(rng) {
    const I = azarI(rng, -8, 4, 3, 9), n = enterosDe(I), L = I.b - I.a;
    const errores = [[L + 1, 'cerrado'], [L - 1, 'abierto'], [L, 'resta']].filter(([x]) => x !== n).map(([x, q]) => et(q === 'resta' ? 'TRE-RESTA' : 'NR-07', f(x),
      t => (q === 'resta' ? `Bien empezar por ${menosT(I.b, I.a)}. Pero contar enteros no es restar los extremos: ${t} no.`
        : q === 'cerrado' ? `Bien contar de uno en uno. Pero un extremo con ⟨ o ⟩ no se cuenta; ${t} cuenta los dos.` : `Bien contar de uno en uno. Pero un extremo con [ o ] sí se cuenta; ${t} no cuenta ninguno.`)));
    errores.push(et('TRE-INFINITOS', 'Infinitos', t => `Bien que el intervalo tiene infinitos números reales. Pero se piden los enteros: no son ${t.toLowerCase()}.`));
    const pri = I.ca ? I.a : I.a + 1, ult = I.cb ? I.b : I.b - 1;
    return {
      enunciado: [`El intervalo es ${trozo(I)}.`], pregunta: ['¿Cuántos números enteros tiene?'],
      datos: [D.corchete, D.entero], correcta: f(n), errores,
      solucion: [[`El primer entero es ${f(pri)} y el último, ${f(ult)}.`], [`${menosT(ult, pri)} + 1 = `, Tx(f(n)), ' enteros.']],
      _datos: { I },
    };
  }
  const lista = (a, b) => { const l = []; for (let k = a; k <= b; k++) l.push(f(k)); return l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0]; };
  function sumaEnteros(rng) {
    const I = azarI(rng, -7, 2, 3, 8), pri = I.ca ? I.a : I.a + 1, ult = I.cb ? I.b : I.b - 1;
    let s = 0; for (let k = pri; k <= ult; k++) s += k;
    let sp = 0; for (let k = Math.max(pri, 1); k <= ult; k++) sp += k;
    return {
      enunciado: [`El intervalo es ${trozo(I)}.`], pregunta: ['¿Cuánto suman los números enteros que tiene?'],
      datos: [D.corchete, D.entero], correcta: s,
      errores: [
        en('NR-07', I.ca ? s - I.a : s + I.a, t => `Bien sumar de uno en uno. Pero el ${f(I.a)} lleva ${I.ca ? '[ y sí se suma' : '⟨ y no se suma'}; ${t} no.`),
        en('NR-07', I.cb ? s - I.b : s + I.b, t => `Bien sumar de uno en uno. Pero el ${f(I.b)} lleva ${I.cb ? '] y sí se suma' : '⟩ y no se suma'}; ${t} no.`),
        en('TRE-CUENTA', ult - pri + 1, t => `Bien encontrar los enteros, del ${f(pri)} al ${f(ult)}. Pero se pide su suma, no cuántos son: ${t} los cuenta.`),
        en('TRE-SOLO-POSITIVOS', sp, t => `Bien sumar los positivos. Pero los negativos también restan: ${t} los deja fuera.`),
      ],
      solucion: [[`Los enteros van del ${f(pri)} al ${f(ult)}: ${lista(pri, ult)}.`], ['La suma es ', Tx(f(s)), '.']],
      _datos: { I },
    };
  }

  // ======================= Idea 3: operaciones con intervalos =======================
  const opTxt = op => (op === '−' ? 'A − B' : `A ${op} B`);
  function operar(rng, op) {
    const A = azarI(rng, -6, 1), junta = op !== '∪' || rng.entero(0, 2) > 0;
    const a2 = junta ? rng.entero(A.a + 1, A.b) : A.b + rng.entero(1, 3), B = T(a2, rng.entero(0, 1), a2 + rng.entero(2, 6), rng.entero(0, 1));
    if (A.a === -1 && A.b === 3 && !A.ca && A.cb && B.a === 3 && !B.ca) return null;   // la predicción
    const R = OPS[op]([A], [B]);
    if (!R.length || (op === '−' && R.length > 1)) return null;
    const volteado = R.map(J => (J.a === J.b ? J : T(J.a, !J.ca, J.b, !J.cb)));
    const errores = [eI('TRE-EXTREMO', volteado, t => `Bien los números de los extremos. Pero cada extremo se revisa aparte, en A y en B; ${t} pone mal los corchetes.`)];
    if (op === '∩') errores.push(
      eI('NR-09', OPS['∪']([A], [B]), t => `Bien mirar los dos intervalos. Pero ${t} es A ∪ B; A ∩ B pide estar en A y en B a la vez.`),
      eI('TRE-COPIA', [A], t => `Bien empezar por A. Pero A ∩ B deja fuera lo que no está en B; ${t} es A entero.`),
      eI('TRE-COPIA', [B], t => `Bien empezar por B. Pero A ∩ B deja fuera lo que no está en A; ${t} es B entero.`));
    if (op === '∪') {
      errores.push(
        eI('NR-09', OPS['∩']([A], [B]), t => `Bien mirar lo común. Pero ${t} es A ∩ B; A ∪ B junta todo lo que está en A o en B.`),
        eI('TRE-COPIA', [B], t => `Bien que B es parte de la unión. Pero también entra lo de A; ${t} es solo B.`));
      if (R.length === 2) errores.push(eI('TRE-SIN-HUECO', [T(R[0].a, R[0].ca, R[1].b, R[1].cb)], t => (A.b === B.a ? `Bien los extremos de afuera. Pero el ${f(A.b)} no está en A ni en B; ${t} lo mete.`
        : `Bien los extremos de afuera. Pero entre ${f(A.b)} y ${f(B.a)} hay números que no están en A ni en B; ${t} los mete.`)));
      else errores.push(eI('TRE-COPIA', [A], t => `Bien que A es parte de la unión. Pero también entra lo de B; ${t} es solo A.`));
    }
    if (op === '−') errores.push(
      eI('TRE-ORDEN', OPS['−']([B], [A]), t => `Bien quitar lo común. Pero ${t} es B − A; A − B deja lo de A que no está en B.`),
      eI('NR-09', OPS['∩']([A], [B]), t => `Bien mirar lo común. Pero ${t} es A ∩ B, justo lo que A − B le quita a A.`),
      eI('NR-10', A.a - B.a < A.b - B.b ? [T(A.a - B.a, A.ca, A.b - B.b, A.cb)] : null, t => `Bien que se trata de quitar. Pero A − B no resta los números: quita de A los que están en B; ${t} no.`));
    return {
      enunciado: [`Los intervalos son A = ${trozo(A)} y B = ${trozo(B)}.`], pregunta: [`¿Cuánto es ${opTxt(op)}?`],
      datos: [{ '∩': D.inter, '∪': D.union, '−': D.menos }[op], D.corchete], correcta: conj(R), errores,
      solucion: [[{ '∩': 'Lo común', '∪': 'Lo que está en alguno', '−': 'Lo de A que no está en B' }[op] + `; cada extremo entra si ${{ '∩': 'está en A y en B', '∪': 'está en A o en B', '−': 'está en A y no en B' }[op]}.`], [`${opTxt(op)} = `, Tx(conj(R)), '.']],
      _datos: { A, B, op },
    };
  }
  const inter = rng => operar(rng, '∩'), union = rng => operar(rng, '∪'), dif = rng => operar(rng, '−');
  function complemento(rng) {
    const A = azarI(rng, -6, 1), B = T(rng.entero(A.a + 1, A.b - 1), rng.entero(0, 1), A.b + rng.entero(1, 5), rng.entero(0, 1));
    const K = OPS['∩']([A], [B]);
    if (K.length !== 1 || K[0].a === K[0].b) return null;
    const k = K[0], R = compl(K);
    const mismos = `⟨−∞; ${f(k.a)}${k.ca ? ']' : '⟩'} ∪ ${k.cb ? '[' : '⟨'}${f(k.b)}; +∞⟩`;
    return {
      enunciado: [`Los intervalos son A = ${trozo(A)} y B = ${trozo(B)}.`], pregunta: ['¿Cuánto es (A ∩ B)′?'],
      datos: [D.inter, D.compl, D.infinito], correcta: conj(R),
      errores: [
        et('TRE-COMP-CORCHETE', mismos, t => `Bien los dos tramos de afuera. Pero un extremo que estaba en A ∩ B queda fuera del complemento, y al revés; ${t} copia los corchetes.`),
        et('NR-08', `[−∞; ${f(k.a)}${k.ca ? '⟩' : ']'} ∪ ${k.cb ? '⟨' : '['}${f(k.b)}; +∞]`, t => `Bien los corchetes de los números. Pero ∞ no es un número: ${t} cierra el lado del infinito.`),
        eI('TRE-COPIA', K, t => `Bien encontrar A ∩ B = ${t}. Pero el complemento es lo que queda fuera de él.`),
        eI('NR-09', compl(OPS['∪']([A], [B])), t => `Bien tomar el complemento. Pero ${t} es el de A ∪ B; se pide el de A ∩ B.`),
      ],
      solucion: [[`A ∩ B = ${trozo(k)}. El complemento son los dos tramos de afuera, y cada extremo cambia de corchete.`], ['(A ∩ B)′ = ', Tx(conj(R)), '.']],
      _datos: { A, B },
    };
  }

  // ======================= Idea 4: dónde cae una expresión =======================
  // Un intervalo escrito con sus extremos ya formateados; null si quedaría al revés (ese error no se ofrece).
  const nv = t => { const [n, d] = String(t).replace('−', '-').replace(',', '.').split('/'); return d ? +n / +d : +n; };
  const iv = (ta, ca, tb, cb) => (nv(ta) < nv(tb) ? `${ca ? '[' : '⟨'}${ta}; ${tb}${cb ? ']' : '⟩'}` : null);
  function afinK(rng, signoK) {
    const I = azarI(rng, -5, 3, 2, 5), k = signoK * rng.entero(2, 5), m = rng.entero(-9, 9), E = lin(k, m);
    const vp = k * I.a + m, vq = k * I.b + m;
    const bien = k > 0 ? iv(f(vp), I.ca, f(vq), I.cb) : iv(f(vq), I.cb, f(vp), I.ca);
    const errores = k > 0 ? [
      m ? et('TRE-SIN-M', iv(f(k * I.a), I.ca, f(k * I.b), I.cb), t => `Bien multiplicar los extremos por ${f(k)}. Pero falta sumar ${f(m)} a los dos; ${t} no lo suma.`) : null,
      m ? et('TRE-UN-EXTREMO', iv(f(vp), I.ca, f(k * I.b), I.cb), t => `Bien el ${f(vp)}. Pero el ${f(m)} se suma también al otro extremo; ${t} no.`) : null,
      et('TRE-CORCHETE', iv(f(vp), !I.ca, f(vq), !I.cb), t => `Bien los números ${f(vp)} y ${f(vq)}. Pero con k positivo cada corchete se queda; ${t} los cambia.`),
      et('TRE-SIN-K', iv(f(I.a + m), I.ca, f(I.b + m), I.cb), t => (m ? `Bien sumar ${f(m)}. Pero antes se multiplica por ${f(k)}; ${t} no.` : `Bien mirar los extremos de x. Pero falta multiplicarlos por ${f(k)}; ${t} es el intervalo de x.`)),
    ] : [
      et('TRE-CORCHETE', iv(f(vq), I.ca, f(vp), I.cb), t => `Bien el orden de los números. Pero cada corchete viaja con su número; ${t} los deja en su sitio.`),
      et('TRE-SIGNO', iv(f(-k * I.a + m), I.ca, f(-k * I.b + m), I.cb), t => `${m ? `Bien sumar ${f(m)}` : 'Bien multiplicar cada extremo'}. Pero se multiplica por ${f(k)}, con su signo; ${t} no.`),
      m ? et('TRE-SIN-M', iv(f(k * I.b), I.cb, f(k * I.a), I.ca), t => `Bien multiplicar y dar vuelta. Pero falta sumar ${f(m)} a los dos extremos; ${t} no lo suma.`) : null,
      et('TRE-SIN-K', iv(f(I.a + m), I.ca, f(I.b + m), I.cb), t => (m ? `Bien sumar ${f(m)}. Pero antes se multiplica por ${f(k)}; ${t} no.` : `Bien mirar los extremos de x. Pero falta multiplicarlos por ${f(k)}; ${t} es el intervalo de x.`)),
    ];
    return {
      enunciado: [`El número x está en ${trozo(I)}.`], pregunta: [`¿En qué intervalo está ${E}?`],
      datos: k > 0 ? [D.extremos, D.positivo] : [D.extremos, D.negativo], correcta: bien, errores,
      solucion: [[`En x = ${f(I.a)} vale ${f(vp)}, y en x = ${f(I.b)} vale ${f(vq)}${k < 0 ? '; con k negativo, los extremos se dan vuelta con sus corchetes' : ''}.`], [`${E} ∈ `, Tx(bien), '.']],
      _datos: { I, k, m },
    };
  }
  const afin = rng => afinK(rng, 1), afinNeg = rng => afinK(rng, -1);
  function inverso(rng) {
    const p = rng.entero(1, 6), q = p + rng.entero(1, 6), I = T(p, rng.entero(0, 1), q, rng.entero(0, 1));
    if (p === 2 && q === 5 && I.ca && I.cb) return null;   // la predicción
    const u = n => fr(1, n), bien = iv(u(q), I.cb, u(p), I.ca);
    return {
      enunciado: [`El número x está en ${trozo(I)}.`], pregunta: ['¿En qué intervalo está 1/x?'],
      datos: [D.inverso, D.corchete], correcta: bien,
      errores: [
        et('TRE-CORCHETE', iv(u(q), I.ca, u(p), I.cb), t => `Bien el orden. Pero cada corchete viaja con su número: ${u(q)} sale del ${f(q)}; ${t} no.`),
        et('TRE-OPUESTO', iv(f(-q), I.cb, f(-p), I.ca), t => `Bien que algo se da vuelta. Pero 1/x no es −x: con x = ${f(q)}, 1/x es ${u(q)}, positivo; ${t} no.`),
        et('TRE-COPIA', trozo(I), t => `Bien empezar por los extremos. Pero hay que calcular 1/x en cada uno; ${t} es el intervalo de x.`),
        et('TRE-SIN-VUELTA', iv(u(p), I.ca, f(q), I.cb), t => `Bien el ${u(p)}. Pero el otro extremo también se invierte, y 1/x baja mientras x crece; ${t} no.`),
      ],
      solucion: [[`1/x vale ${u(p)} en x = ${f(p)}, y ${u(q)} en x = ${f(q)}. Mientras x crece, 1/x baja: el ${f(q)} da el menor.`], ['1/x ∈ ', Tx(bien), '.']],
      _datos: { I },
    };
  }
  function enteros(rng) {
    const p = rng.entero(-4, 3), q = p + rng.entero(2, 4), abreIzq = rng.entero(0, 1) === 1, I = T(p, !abreIzq, q, abreIzq);
    const k = rng.elegir([-3, -2, 2, 3]), m = rng.entero(-5, 5), vp = k * p + m, vq = k * q + m;
    const Y = k > 0 ? T(vp, I.ca, vq, I.cb) : T(vq, I.cb, vp, I.ca), n = enterosDe(Y), nx = enterosDe(I);
    return {
      enunciado: [`El número x está en ${trozo(I)}.`], pregunta: [`¿Cuántos valores enteros puede tomar ${lin(k, m)}?`],
      datos: [D.extremos, k > 0 ? D.positivo : D.negativo, D.entero], correcta: n,
      errores: [
        en('NR-07', n + 1, t => `Bien el intervalo ${trozo(Y)}. Pero el extremo con ${Y.ca ? '⟩' : '⟨'} no se cuenta; ${t} lo cuenta.`),
        en('NR-07', n - 1, t => `Bien el intervalo ${trozo(Y)}. Pero el extremo con ${Y.ca ? '[' : ']'} sí se cuenta; ${t} lo deja fuera.`),
        en('TRE-CUENTA-X', nx, t => `Bien contar enteros. Pero ${t} son los valores enteros de x; se piden los de la expresión.`),
      ],
      solucion: [[`En x = ${f(p)} vale ${f(vp)}, y en x = ${f(q)} vale ${f(vq)}: la expresión recorre ${trozo(Y)}.`], ['Tiene ', Tx(f(n)), ' enteros.']],
      _datos: { I, k, m },
    };
  }

  // ======================= Idea 5: cotas, supremo y máximo =======================
  function maximo(rng) {
    const p = rng.entero(-6, 3), q = p + rng.entero(2, 7), S = T(p, rng.entero(0, 1), q, rng.entero(0, 1));
    if (p === 0 && q === 1) return null;   // la predicción
    const sin = 'No tiene máximo', bien = S.cb ? f(q) : sin;
    const errores = [
      et('TRE-LADO', f(p), t => `Bien mirar un extremo. Pero ${t} es el de la izquierda; el máximo se busca a la derecha.`),
      et('NR-11', f(q - 0.1, 1), t => `Bien acercarse a ${f(q)}. Pero entre ${t} y ${f(q)} hay otro número de S, mayor: ${f(q - 0.05)}.`),
      et('NR-11', f(q - 1), t => `Bien buscar a la derecha. Pero S no tiene solo enteros: ${f(q - 0.5, 1)} está en S y supera a ${t}.`),
      S.cb ? et('NR-07', sin, () => `Bien pensar en el extremo derecho. Pero lleva ], así que el ${f(q)} está en S y nada de S lo supera.`)
        : et('NR-13', f(q), t => `Bien que ${t} es la menor cota superior. Pero lleva ⟩ y no está en S, y el máximo tiene que estar en S.`),
    ];
    return {
      enunciado: [`El conjunto es S = ${trozo(S)}.`], pregunta: ['¿Cuál es su máximo?'],
      datos: [D.corchete, D.maximo], correcta: bien, errores,
      solucion: S.cb ? [[`El ${f(q)} lleva ]: está en S y ningún elemento lo supera.`], ['máx S = ', Tx(f(q)), '.']]
        : [[`El ${f(q)} lleva ⟩ y no está en S; entre cualquier elemento y ${f(q)} hay otro mayor.`], [Tx(sin), '.']],
      _datos: { S },
    };
  }
  function supremo(rng) {
    const A = azarI(rng, -5, 2), c = rng.entero(0, 2) ? A.b + rng.entero(1, 4) : rng.entero(A.a + 1, A.b - 1), sup = Math.max(A.b, c);
    return {
      enunciado: [`El conjunto es S = ${trozo(A)} ∪ {${f(c)}}.`], pregunta: ['¿Cuál es su supremo?'],
      datos: [D.cota, D.supremo], correcta: sup,
      errores: [
        en('TRE-LADO', A.a, t => `Bien mirar los extremos. Pero ${t} limita a S por abajo; el supremo lo limita por arriba.`),
        en('TRE-COTA', sup + 1, t => `Bien que ${t} es una cota superior. Pero no es la menor: ${f(sup)} también lo es.`),
        c > A.b ? en('TRE-OLVIDA-PUNTO', A.b, t => `Bien el final del intervalo. Pero S también tiene al ${f(c)}, que supera a ${t}.`)
          : en('TRE-OLVIDA-PUNTO', c, t => `Bien que el ${t} está en S. Pero el intervalo llega más lejos, hasta ${f(A.b)}.`),
        en('TRE-COTA-CORTA', sup - 1, t => `Bien buscar la menor cota. Pero ${t} no es cota: ${c === sup ? `el ${f(c)}` : f(sup - 0.5, 1)} está en S y lo supera.`),
      ],
      solucion: [[`El elemento más a la derecha llega hasta ${f(sup)}; las cotas superiores empiezan ahí, esté o no en S.`], ['sup S = ', Tx(f(sup)), '.']],
      _datos: { A, c },
    };
  }
  function entre(rng) {
    const n = rng.entero(1, 8), dec = rng.elegir([10, 100]), d = dec === 10 ? 1 : 2, p = n / dec, q = (n + 1) / dec, m = (p + q) / 2;
    return {
      enunciado: [`Los números son ${f(p, d)} y ${f(q, d)}.`], pregunta: ['¿Cuál de estos números está entre los dos?'],
      datos: [D.medio], correcta: f(m, d + 1),
      errores: [
        et('NR-01', 'Ninguno: son seguidos', () => `Bien que no hay otro con ${d === 1 ? 'una cifra decimal' : 'dos cifras decimales'}. Pero con una cifra más cabe ${f(m, d + 1)}.`),
        et('TRE-SIN-DIVIDIR', f(p + q, d), t => `Bien sumar los dos números. Pero el punto medio divide la suma entre 2; ${t} no.`),
        et('NR-07', f(q, d), t => `Bien mirar ${t}. Pero es uno de los dos números dados, y «entre» pide uno distinto.`),
        et('NR-11', f(q + 1 / (2 * dec), d + 1), t => `Bien añadir una cifra. Pero ${t} es mayor que ${f(q, d)}: queda fuera.`),
      ],
      solucion: [[`El punto medio está entre los dos: (${f(p, d)} + ${f(q, d)})/2.`], ['Es ', Tx(f(m, d + 1)), '.']],
      _datos: { p, q },
    };
  }
  function supInf(rng) {
    const p = rng.entero(-6, -1), q = p + rng.entero(1, 4), s1 = q + rng.entero(1, 3), s2 = s1 + rng.entero(1, 4);
    const A = T(p, rng.entero(0, 1), q, rng.entero(0, 1)), B = T(s1, rng.entero(0, 1), s2, rng.entero(0, 1)), R = p + s2;
    return {
      enunciado: [`El conjunto es S = ${trozo(A)} ∪ ${trozo(B)}.`], pregunta: ['¿Cuánto es sup S + ínf S?'],
      datos: [D.supremo, D.infimo], correcta: R,
      errores: [
        en('TRE-INTERIOR', q + s1, t => `Bien sumar dos extremos. Pero ${f(q)} y ${f(s1)} son los de adentro; ${t} no.`),
        en('TRE-RESTA', s2 - p, t => `Bien encontrar ${f(p)} y ${f(s2)}. Pero se pide la suma; ${t} es la resta.`),
        en('TRE-OLVIDA-PUNTO', p + q, t => `Bien el primer tramo. Pero S también tiene a ${trozo(B)}; ${t} lo deja fuera.`),
        en('TRE-OLVIDA-PUNTO', s1 + s2, t => `Bien el segundo tramo. Pero S también tiene a ${trozo(A)}; ${t} lo deja fuera.`),
      ],
      solucion: [[`S va de ${f(p)} a ${f(s2)}, con un hueco en el medio: ínf S = ${f(p)} y sup S = ${f(s2)}, estén o no en S.`], [`${masT(s2, p)} = `, Tx(f(R)), '.']],
      _datos: { A, B },
    };
  }

  const CONSTRUIR = {
    menor, signo, sumar, 'contar-suma': contarSuma,
    escribir, rayo, contar, 'suma-enteros': sumaEnteros,
    inter, union, dif, complemento,
    afin, 'afin-neg': afinNeg, inverso, enteros,
    maximo, supremo, entre, 'sup-inf': supInf,
  };

  return { id: ID, titulo: 'Números reales e intervalos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
