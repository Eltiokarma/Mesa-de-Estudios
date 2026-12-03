/*
 * Generador «Matrices y determinantes»: la práctica de las seis ideas de algebra.matrices-y-determinantes
 * (contenido/teoria/algebra/matrices-y-determinantes.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['matrices-practica']) y en Node (require). No usa ningún motor ni el código de la
 * teoría: las cuentas se hacen aquí.
 *
 * Propuesta: docs/etapa14/propuesta-algebra.md §7. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   casillas                 elemento (1) · por-regla (2) · suma-escalar (2) · igualdad (3)
 *   tipos-traza-transpuesta  traza (1) · transpuesta (2) · simetrica (3)
 *   fila-por-columna         orden (1) · elemento-producto (2) · cuadrado (2) · traza-potencia (3; San Marcos 2025-I)
 *   determinante-area        det-2 (1) · sarrus (2) · det-k (2) · parametro (3)
 *   inversa-adjunta          existe (1) · elemento-inversa (2) · ecuacion (3)
 *   rango                    rango (2) · parametro-rango (3)
 *
 * Matrices en el texto por filas, entre corchetes y con «;» entre filas: [1, 4, 0; 2, 5, 3]. Colores, como en la
 * teoría: A naranja (o), B turquesa (i), lo que se pide violeta (f). Ni carmín ni verde.
 * Datos (contrato, punto 13): las definiciones y reglas que hacen falta; nunca el paso hecho ni la respuesta.
 * Errores: MT4 (parcial, Aygör y Özdağ 2012) y los MT* e hipótesis TAL-* de la teoría; los MT* son los de
 * plantillas/matrices/motor.js (docs/investigacion/matematica-avanzada-ideas-erroneas.md). Cada explicación empieza por
 * lo que el alumno hizo bien y dice lo que da su error. La práctica no repite ninguna Predice de la unidad.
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
  const ID = 'matrices-practica';
  const TEO = 'contenido/teoria/algebra/matrices-y-determinantes.js';
  const CAT = 'docs/investigacion/matematica-avanzada-ideas-erroneas.md';
  const v = P.v;

  // ---- Números: enteros o fracciones a/b (nunca decimales periódicos) ----
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  function f(x) {
    if (Number.isInteger(x)) return P.formatear(x, 0);
    for (let d = 2; d <= 200; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9 && mcd(n, d) === 1) return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; }
    return P.formatear(x, 2);
  }
  const pn = w => (w < 0 ? `(${f(w)})` : f(w));
  const mt = M => `[${M.map(fila => fila.map(f).join(', ')).join('; ')}]`;
  const filas = M => M.map(fila => mt([fila])).reduce((t, x, k, xs) => t + (k === 0 ? '' : k === xs.length - 1 ? ' y ' : ', ') + x, '');
  const ord = (m, n) => `${m} × ${n}`;
  const noCero = (rng, a, b) => { let w = 0; while (w === 0) w = rng.entero(a, b); return w; };
  const armarM = (m, n, g) => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => g(i, j)));
  const T = M => M[0].map((_, j) => M.map(fl => fl[j]));
  const prod = (X, Y) => X.map(fl => Y[0].map((_, j) => fl.reduce((t, x, k) => t + x * Y[k][j], 0)));
  const fxc = (fl, cl) => fl.map((x, k) => `${pn(x)}·${pn(cl[k])}`).join(' + ');
  const det2 = ([[a, b], [c, d]]) => a * d - b * c;
  const bajan = M => [M[0][0] * M[1][1] * M[2][2], M[0][1] * M[1][2] * M[2][0], M[0][2] * M[1][0] * M[2][1]];
  const suben = M => [M[0][2] * M[1][1] * M[2][0], M[0][0] * M[1][2] * M[2][1], M[0][1] * M[1][0] * M[2][2]];
  const det3 = M => bajan(M).reduce((t, x) => t + x, 0) - suben(M).reduce((t, x) => t + x, 0);
  function rango(M) {
    const A = M.map(fl => fl.slice()); let r = 0;
    for (let j = 0; j < A[0].length && r < A.length; j++) {
      const p = A.findIndex((fl, i) => i >= r && Math.abs(fl[j]) > 1e-9); if (p < 0) continue;
      [A[r], A[p]] = [A[p], A[r]];
      for (let i = 0; i < A.length; i++) if (i !== r) { const c = A[i][j] / A[r][j]; A[i] = A[i].map((x, k) => x - c * A[r][k]); }
      r++;
    }
    return r;
  }
  const sub = (i, j) => `${'₀₁₂₃₄'[i]}${'₀₁₂₃₄'[j]}`;
  const entero = w => Number.isInteger(w);

  const VARS = { A: { nombre: 'la primera matriz', color: 'o' }, B: { nombre: 'la segunda matriz', color: 'i' }, X: { nombre: 'lo que se pide', color: 'f' } };
  const TA = (t = 'A') => v('A', t), TB = (t = 'B') => v('B', t), TX = t => v('X', t);

  // ---- Errores ----
  const DOC = { MT4: 'parcial' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valorE, explicar) => (Number.isFinite(valorE) ? Object.assign({ id, valor: valorE, texto: f(valorE), explicacion: explicar(f(valorE)) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    elemento: 'aᵢⱼ es el elemento de la fila i y la columna j',
    orden: 'Una matriz de orden m × n tiene m filas y n columnas',
    suma: 'Dos matrices del mismo orden se suman elemento a elemento',
    escalar: 'kA multiplica cada elemento de A por el número k',
    igualdad: 'Dos matrices son iguales si tienen el mismo orden y los mismos elementos en cada lugar',
    transpuesta: 'Aᵀ tiene como fila i la columna i de A',
    traza: 'La traza es la suma de la diagonal principal: a₁₁ + a₂₂ (+ a₃₃)',
    simetrica: 'A es simétrica si A = Aᵀ: aᵢⱼ = aⱼᵢ en todo lugar',
    existe: 'AB existe si A tiene tantas columnas como filas B: m × n por n × p da m × p',
    producto: 'El elemento (i, j) de AB: fila i de A por columna j de B, producto a producto y sumados',
    potencia: 'A² = A·A',
    det2: 'det [a, b; c, d] = ad − bc',
    sarrus: 'Sarrus: se suman los tres productos que bajan hacia la derecha y se restan los tres que suben',
    detk: 'Si A es de n × n, det(kA) = kⁿ · det A',
    inversa: 'Una matriz cuadrada tiene inversa si y solo si su determinante no es 0',
    inv2: 'Si det A no es 0: [a, b; c, d]⁻¹ = (1/det A) · [d, −b; −c, a]',
    ecuacion: 'Si A·X = B y A tiene inversa, X = A⁻¹·B',
    rango: 'El rango es el número de filas que no quedan en ceros al escalonar',
    gauss: 'Restar a una fila un múltiplo de otra no cambia el rango',
    rangoDet: 'Una matriz de 3 × 3 tiene rango 3 si y solo si su determinante no es 0',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    casillas: ['elemento', 'por-regla', 'suma-escalar', 'igualdad'],
    'tipos-traza-transpuesta': ['traza', 'transpuesta', 'simetrica'],
    'fila-por-columna': ['orden', 'elemento-producto', 'cuadrado', 'traza-potencia'],
    'determinante-area': ['det-2', 'sarrus', 'det-k', 'parametro'],
    'inversa-adjunta': ['existe', 'elemento-inversa', 'ecuacion'],
    rango: ['rango', 'parametro-rango'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    elemento: 1, 'por-regla': 2, 'suma-escalar': 2, igualdad: 3,
    traza: 1, transpuesta: 2, simetrica: 3,
    orden: 1, 'elemento-producto': 2, cuadrado: 2, 'traza-potencia': 3,
    'det-2': 1, sarrus: 2, 'det-k': 2, parametro: 3,
    existe: 1, 'elemento-inversa': 2, ecuacion: 3,
    rango: 2, 'parametro-rango': 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'elemento', 'papel-2': 'traza', 'papel-3': 'orden', 'papel-4': 'det-2', 'papel-5': 'existe',
    'papel-6': 'rango', 'papel-7': 'traza-potencia', 'papel-8': 'ecuacion' };

  // Las Predice de la unidad, que la práctica no repite.
  const PREDICE = ['2i + j', '[0, 1; 1, 0]', '[4, 2; 1, 3]', '[4, 2; 3, 2]', '[1, 2, 3; 2, 4, 6; 1, 0, 1]', '[1, 3; 3, 4]', '(4; 1) y (2; 3)'];
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  const repitePredice = pr => PREDICE.some(t => plano([pr.enunciado, pr.pregunta]).includes(t));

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
  const trozos = t => String(t).replace(/[[\]()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/×])|(?<=[+−\-·/×])/).filter(Boolean);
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
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && f(x.valor) !== f(o.correcta));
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
  // «A = [..]» o, si la matriz tiene tres filas, «A, de filas [..], [..] y [..]» (no cabe en un renglón del celular).
  const escrita = (M, tras, trasLarga = tras) => (M.length > 2 ? `, de filas ${filas(M)}${trasLarga}` : ` = ${mt(M)}${tras}`);

  // ======================= Idea 1: elementos y orden =======================
  function elemento(rng) {
    const M = armarM(3, 3, () => rng.entero(-4, 9)), i = rng.entero(1, 3), j = rng.entero(1, 3);
    if (i === j) return null;
    const a = M[i - 1][j - 1];
    return {
      enunciado: ['La matriz es ', TA(), escrita(M, '.', '.')], pregunta: [`¿Cuánto vale a${sub(i, j)}?`],
      datos: [D.elemento], correcta: a,
      errores: [
        en('MT10', M[j - 1][i - 1], t => `Bien buscar en A. Pero i es la fila y j la columna; con i y j cambiados sale ${t}.`),
        en('TAL-DESDE-ABAJO', M[3 - i][j - 1], t => `Bien la columna ${j}. Pero las filas se cuentan desde arriba; desde abajo sale ${t}.`),
        en('TAL-DESDE-DERECHA', M[i - 1][3 - j], t => `Bien la fila ${i}. Pero las columnas se cuentan desde la izquierda; desde la derecha sale ${t}.`),
      ],
      solucion: [[`Fila ${i}, columna ${j}.`], [`a${sub(i, j)} = `, TX(f(a)), '.']],
      _datos: { M, i, j },
    };
  }
  const reglaTxt = (p, q) => `${p === 1 ? '' : p === -1 ? '−' : f(p)}i ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : f(Math.abs(q))}j`;
  function porRegla(rng) {
    const p = rng.elegir([-2, -1, 2, 3]), q = rng.elegir([-3, -2, -1, 1, 2, 3]);
    if (p === q) return null;
    const g = (i, j) => p * (i + 1) + q * (j + 1);
    const bien = mt(armarM(2, 3, g));
    return {
      enunciado: [`La matriz `, TA(), ` es de 2 × 3 y aᵢⱼ = ${reglaTxt(p, q)}.`], pregunta: ['¿Cuál es ', TA(), '?'],
      datos: [D.elemento, D.orden], correcta: bien,
      errores: [
        et('MT10', mt(armarM(2, 3, (i, j) => p * (j + 1) + q * (i + 1))), t => `Bien el orden 2 × 3. Pero i es la fila y j la columna; con i y j cambiados sale ${t}.`),
        et('MT11', mt(armarM(3, 2, g)), t => `Bien la regla. Pero 2 × 3 es 2 filas y 3 columnas; ${t} tiene 3 filas.`),
        et('TAL-SIN-COEF', mt(armarM(2, 3, (i, j) => i + j + 2)), t => `Bien el orden. Pero la regla lleva sus números: i + j da ${t}.`),
        et('TAL-DESDE-CERO', mt(armarM(2, 3, (i, j) => p * i + q * j)), t => `Bien la regla. Pero filas y columnas se cuentan desde 1; desde 0 sale ${t}.`),
      ],
      solucion: [['Fila 1: i = 1 con j = 1, 2, 3; fila 2: i = 2.'], [TA(), ` = `, TX(bien), '.']],
      _datos: { p, q },
    };
  }
  function sumaEscalar(rng) {
    const k = rng.elegir([2, 3, -2]), s = rng.elegir([1, -1]);
    const A = armarM(2, 2, () => rng.entero(-3, 6)), B = armarM(2, 2, () => rng.entero(-3, 6));
    const op = (X, Y, kk) => X.map((fl, i) => fl.map((x, j) => kk * x + s * Y[i][j]));
    const bien = mt(op(A, B, k));
    return {
      enunciado: [TA(), ` = ${mt(A)} y `, TB(), ` = ${mt(B)}.`], pregunta: [`¿Cuánto es ${f(k)}`, TA(), ` ${s > 0 ? '+' : '−'} `, TB(), '?'],
      datos: [D.escalar, D.suma], correcta: bien,
      errores: [
        et('TAL-K-TODO', mt(op(A, B, 1).map(fl => fl.map(x => k * x))), t => `Bien ${s > 0 ? 'sumar' : 'restar'} lugar por lugar. Pero ${f(k)} multiplica solo a A; a las dos sale ${t}.`),
        et('TAL-K-SUMA', mt(op(A, B, 1).map(fl => fl.map(x => x + k))), t => `Bien lugar por lugar. Pero ${f(k)}A multiplica por ${f(k)}; sumando ${f(k)} sale ${t}.`),
        et('TAL-K-FILA', mt(A.map((fl, i) => fl.map((x, j) => (i === 0 ? k : 1) * x + s * B[i][j]))), t => `Bien la primera fila. Pero ${f(k)} multiplica a todos los elementos de A; así sale ${t}.`),
      ],
      solucion: [[`${f(k)}A multiplica cada elemento por ${f(k)}; después, lugar por lugar.`], ['Queda ', TX(bien), '.']],
      _datos: { A, B, k, s },
    };
  }
  function igualdad(rng) {
    const x = rng.entero(-3, 6), y = rng.entero(-3, 6), p = rng.elegir([2, 3, -2]), q = rng.elegir([2, 3, 4]), c = rng.entero(1, 9), d = rng.entero(-5, 5);
    if (x === y || x + y === 0) return null;
    const a = x + p * y, b = q * x - y;
    const mono = (k, L) => (k === 1 ? L : k === -1 ? `−${L}` : `${f(k)}${L}`);
    return {
      enunciado: [`Se sabe que [x ${p < 0 ? '−' : '+'} ${mono(Math.abs(p), 'y')}, ${f(c)}; ${f(d)}, ${mono(q, 'x')} − y] = [${f(a)}, ${f(c)}; ${f(d)}, ${f(b)}].`],
      pregunta: ['¿Cuánto vale x + y?'],
      datos: [D.igualdad], correcta: x + y,
      errores: [
        en('TAL-PIDE-OTRA', x, t => `Bien resolver: x = ${t}. Pero piden x + y.`),
        en('TAL-PIDE-OTRA', y, t => `Bien resolver: y = ${t}. Pero piden x + y.`),
        en('TAL-PRODUCTO', x * y, t => `Bien x = ${f(x)} e y = ${f(y)}. Pero piden la suma; ${t} es su producto.`),
        en('TAL-SUMA-TOTALES', a + b, t => `Bien igualar lugar por lugar. Pero ${t} suma los totales ${f(a)} y ${f(b)}, no x e y.`),
      ],
      solucion: [[`x ${p < 0 ? '−' : '+'} ${mono(Math.abs(p), 'y')} = ${f(a)}; ${mono(q, 'x')} − y = ${f(b)}.`], [`x = ${f(x)}, y = ${f(y)}; x + y = `, TX(f(x + y)), '.']],
      _datos: { p, q, a, b },
    };
  }

  // ======================= Idea 2: traza, transpuesta y tipos =======================
  function traza(rng) {
    const M = armarM(3, 3, () => rng.entero(-4, 9)), t0 = M[0][0] + M[1][1] + M[2][2];
    return {
      enunciado: ['La matriz es ', TA(), escrita(M, '.', '.')], pregunta: ['¿Cuánto vale su traza?'],
      datos: [D.traza], correcta: t0,
      errores: [
        en('TAL-OTRA-DIAGONAL', M[0][2] + M[1][1] + M[2][0], t => `Bien sumar una diagonal. Pero la principal baja desde a₁₁; la otra suma ${t}.`),
        en('TAL-FILA', M[0][0] + M[0][1] + M[0][2], t => `Bien sumar tres elementos. Pero la traza va por la diagonal; la fila 1 suma ${t}.`),
        en('TAL-PRODUCTO', M[0][0] * M[1][1] * M[2][2], t => `Bien la diagonal principal. Pero la traza la suma; multiplicada da ${t}.`),
      ],
      solucion: [[`a₁₁ + a₂₂ + a₃₃ = ${f(M[0][0])} + ${pn(M[1][1])} + ${pn(M[2][2])}.`], ['La traza es ', TX(f(t0)), '.']],
      _datos: { M },
    };
  }
  function transpuesta(rng) {
    const M = armarM(2, 3, () => rng.entero(-4, 9)), bien = mt(T(M));
    const lista = M.flat();
    return {
      enunciado: [TA(), ` = ${mt(M)}.`], pregunta: ['¿Cuál es ', TA('Aᵀ'), '?'],
      datos: [D.transpuesta, D.orden], correcta: bien,
      errores: [
        et('TAL-REACOMODA', mt([lista.slice(0, 2), lista.slice(2, 4), lista.slice(4, 6)]), t => `Bien el orden 3 × 2. Pero no se reparten los números en orden: cada fila de A pasa a ser columna. Así sale ${t}.`),
        et('TAL-GIRO', mt(T(M).map(fl => fl.slice().reverse())), t => `Bien que sea de 3 × 2. Pero la fila 1 de A va en la columna 1, no en la 2; así sale ${t}.`),
        et('TAL-SIGNO', mt(T(M).map(fl => fl.map(x => -x))), t => `Bien pasar filas a columnas. Pero transponer no cambia signos; ${t} los cambia.`),
        et('TAL-SIN-TRANSPONER', mt(M), t => `Bien copiar los números. Pero ${t} es la misma A: sus filas no pasaron a columnas.`),
      ],
      solucion: [['La fila 1 de A es la columna 1 de Aᵀ; la fila 2, la columna 2.'], [TA('Aᵀ'), ' = ', TX(bien), '.']],
      _datos: { M },
    };
  }
  function simetrica(rng) {
    const x = rng.entero(-3, 7), y = rng.entero(-3, 7), a = rng.entero(1, 9), b = rng.entero(-3, 9), c = rng.entero(1, 9), e = rng.entero(-4, 9);
    if (x === y || x * y === 0) return null;
    const s = x + y, r = x - y;
    return {
      enunciado: ['La matriz ', TA(), `, de filas [${f(a)}, x + y, ${f(e)}], [${f(s)}, ${f(b)}, x − y] y [${f(e)}, ${f(r)}, ${f(c)}], es simétrica.`],
      pregunta: ['¿Cuánto vale x·y?'],
      datos: [D.simetrica], correcta: x * y,
      errores: [
        en('TAL-PIDE-OTRA', x, t => `Bien igualar con la transpuesta: x = ${t}. Pero piden x·y.`),
        en('TAL-PIDE-OTRA', y, t => `Bien igualar con la transpuesta: y = ${t}. Pero piden x·y.`),
        en('TAL-PIDE-OTRA', s, t => `Bien x + y = ${t}. Pero piden el producto x·y.`),
        en('TAL-SIGNO', -x * y, t => `Bien plantear x + y = ${f(s)} y x − y = ${f(r)}. Pero al despejar sale un signo cambiado; así da ${t}.`),
      ],
      solucion: [[`a₁₂ = a₂₁: x + y = ${f(s)}; a₂₃ = a₃₂: x − y = ${f(r)}.`], [`x = ${f(x)}, y = ${f(y)}; x·y = `, TX(f(x * y)), '.']],
      _datos: { s, r },
    };
  }

  // ======================= Idea 3: fila por columna =======================
  function orden(rng) {
    const m = rng.entero(1, 4), n = rng.entero(2, 4), q = rng.entero(1, 4);
    const p = rng.elegir([n, n, rng.entero(1, 4)]);
    if (new Set([m, n, q]).size < 3 && p === n) return null;
    const existe = n === p, txt = (a, b) => `AB es de ${ord(a, b)}`;
    const bien = existe ? txt(m, q) : 'AB no existe';
    return {
      enunciado: [TA(), ` es de ${ord(m, n)} y `, TB(), ` es de ${ord(p, q)}.`], pregunta: ['¿Qué se puede decir de AB?'],
      datos: [D.existe], correcta: bien,
      errores: existe ? [
        et('MT15', txt(n, p), t => `Bien que exista: ${n} = ${p}. Pero el orden de AB son los números de afuera; «${t}» usa los de en medio.`),
        et('MT8', txt(q, m), t => `Bien los números de afuera. Pero van en orden: filas de A, columnas de B; «${t}» los cambia.`),
        et('MT16', 'AB no existe', t => `Bien mirar los órdenes. Pero A tiene ${n} columnas y B tiene ${p} filas: «${t}» no es cierto.`),
        et('TAL-ORDEN-MEZCLA', txt(m, p), t => `Bien tomar las filas de A. Pero las columnas de AB son las de B; «${t}» toma sus filas.`),
      ] : [
        et('MT16', txt(m, q), t => `Bien tomar los números de afuera. Pero A tiene ${n} columnas y B tiene ${p} filas: no hay con qué multiplicar; «${t}» no vale.`),
        et('MT8', txt(q, m), t => `Bien mirar los órdenes. Pero A tiene ${n} columnas y B ${p} filas: «${t}» no vale.`),
        et('TAL-ORDEN-MEZCLA', txt(m, p), t => `Bien buscar un orden. Pero A tiene ${n} columnas y B ${p} filas: «${t}» no vale.`),
      ],
      solucion: [[existe ? `Columnas de A = filas de B = ${n}: AB existe.` : `A tiene ${n} columnas y B tiene ${p} filas: no coinciden.`], [TX(bien), '.']],
      _datos: { m, n, p, q },
    };
  }
  function elementoProducto(rng) {
    const A = armarM(2, 2, () => rng.entero(-3, 5)), B = armarM(2, 2, () => rng.entero(-3, 5)), i = rng.entero(1, 2), j = rng.entero(1, 2);
    const fl = A[i - 1], cl = B.map(r => r[j - 1]), val = prod(A, B)[i - 1][j - 1];
    return {
      enunciado: [TA(), ` = ${mt(A)} y `, TB(), ` = ${mt(B)}.`], pregunta: [`¿Cuánto vale el elemento de AB en la fila ${i}, columna ${j}?`],
      datos: [D.producto], correcta: val,
      errores: [
        en('TAL-ELEMENTO-IJ', prod(A, B)[j - 1][i - 1], t => `Bien fila por columna. Pero es la fila ${i} de A y la columna ${j} de B; al revés sale ${t}.`),
        en('MT1', A[i - 1][j - 1] * B[i - 1][j - 1], t => `Bien multiplicar. Pero no es lugar por lugar: ${f(A[i - 1][j - 1])}·${pn(B[i - 1][j - 1])} = ${t}.`),
        en('MT14', fl.reduce((t, x, k) => t + x * B[j - 1][k], 0), t => `Bien la fila ${i} de A. Pero va con una columna de B, no con su fila; así sale ${t}.`),
        en('MT2', prod(B, A)[i - 1][j - 1], t => `Bien fila por columna. Pero es AB, no BA: BA da ${t} en ese lugar.`),
      ],
      solucion: [[`Fila ${i} de A por columna ${j} de B: ${fxc(fl, cl)}.`], ['El elemento es ', TX(f(val)), '.']],
      _datos: { A, B, i, j },
    };
  }
  function cuadrado(rng) {
    const M = armarM(2, 2, () => rng.entero(-3, 4)), bien = mt(prod(M, M));
    return {
      enunciado: [TA(), ` = ${mt(M)}.`], pregunta: ['¿Cuánto es ', TA('A²'), '?'],
      datos: [D.potencia, D.producto], correcta: bien,
      errores: [
        et('TAL-CUADRA-ELEMENTOS', mt(M.map(fl => fl.map(x => x * x))), t => `Bien que A² es A·A. Pero no se eleva cada elemento; así sale ${t}.`),
        et('TAL-DOBLE', mt(M.map(fl => fl.map(x => 2 * x))), t => `Bien partir de A. Pero A² es A·A, no 2A; ${t} es 2A.`),
        et('MT14', mt(prod(M, T(M))), t => `Bien multiplicar filas. Pero van con columnas; fila por fila sale ${t}.`),
      ],
      solucion: [['A·A, fila por columna, en los cuatro lugares.'], [TA('A²'), ' = ', TX(bien), '.']],
      _datos: { M },
    };
  }
  function trazaPotencia(rng) {
    const M = armarM(2, 2, () => rng.entero(-3, 4)), P2 = prod(M, M), t0 = P2[0][0] + P2[1][1], tA = M[0][0] + M[1][1];
    return {
      enunciado: [TA(), ` = ${mt(M)}.`], pregunta: ['¿Cuánto vale la traza de ', TA('A²'), '?'],
      datos: [D.potencia, D.producto, D.traza], correcta: t0,
      errores: [
        en('TAL-TRAZA-CUADRADO', tA * tA, t => `Bien tr(A) = ${f(tA)}. Pero tr(A²) no es tr(A)²; tr(A)² = ${t}.`),
        en('TAL-CUADRA-ELEMENTOS', M[0][0] ** 2 + M[1][1] ** 2, t => `Bien sumar la diagonal. Pero la de A² no es la de A al cuadrado: así sale ${t}.`),
        en('TAL-PIDE-OTRA', P2[0][0], t => `Bien el primer elemento de A²: ${t}. Pero la traza suma los dos de la diagonal.`),
        en('TAL-PIDE-OTRA', P2[1][1], t => `Bien el último elemento de A²: ${t}. Pero la traza suma los dos de la diagonal.`),
      ],
      solucion: [[`${fxc(M[0], [M[0][0], M[1][0]])} = ${f(P2[0][0])}; ${fxc(M[1], [M[0][1], M[1][1]])} = ${f(P2[1][1])}.`], ['tr(A²) = ', TX(f(t0)), '.']],
      _datos: { M },
    };
  }

  // ======================= Idea 4: determinante =======================
  function det2T(rng) {
    const M = armarM(2, 2, () => rng.entero(-4, 7)), [[a, b], [c, d]] = M, D2 = det2(M);
    return {
      enunciado: [TA(), ` = ${mt(M)}.`], pregunta: ['¿Cuánto vale det ', TA(), '?'],
      datos: [D.det2], correcta: D2,
      errores: [
        en('MT5', a * d + b * c, t => `Bien los dos productos en aspa. Pero se restan, no se suman; sumados dan ${t}.`),
        en('MT18', b * c - a * d, t => `Bien restar las aspas. Pero primero va ad; al revés sale ${t}.`),
        en('MT19', a * b - c * d, t => `Bien restar dos productos. Pero van en aspa, no por filas; por filas sale ${t}.`),
      ],
      solucion: [[`${pn(a)}·${pn(d)} − ${pn(b)}·${pn(c)}.`], ['det A = ', TX(f(D2)), '.']],
      _datos: { M },
    };
  }
  function sarrus(rng) {
    const M = armarM(3, 3, () => rng.entero(-2, 4)), D3 = det3(M);
    const sb = bajan(M).reduce((t, x) => t + x, 0), ss = suben(M).reduce((t, x) => t + x, 0);
    return {
      enunciado: ['La matriz es ', TA(), escrita(M, '.', '.')], pregunta: ['¿Cuánto vale det ', TA(), '?'],
      datos: [D.sarrus], correcta: D3,
      errores: [
        en('MT6', sb + ss, t => `Bien los seis productos. Pero los que suben se restan; sumados dan ${t}.`),
        en('MT28', -D3, t => `Bien los seis productos. Pero se resta lo que sube a lo que baja; al revés sale ${t}.`),
        en('MT27', sb, t => `Bien los que bajan: ${t}. Pero faltan restar los tres que suben.`),
      ],
      solucion: [[`Bajan: ${f(sb)}; suben: ${f(ss)}.`], [`det A = ${f(sb)} − ${pn(ss)} = `, TX(f(D3)), '.']],
      _datos: { M },
    };
  }
  function detK(rng) {
    const n = rng.elegir([2, 3]), k = rng.elegir([-3, -2, 2, 3]), d0 = rng.elegir([-3, -2, -1, 2, 3, 4, 5]);
    const bien = k ** n * d0;
    return {
      enunciado: [TA(), ` es de ${ord(n, n)} y det A = ${f(d0)}.`], pregunta: [`¿Cuánto vale det(${f(k)}A)?`],
      datos: [D.detk], correcta: bien,
      errores: [
        en('MT4', k * d0, t => `Bien que ${f(k)} multiplica al determinante. Pero sale una vez por cada fila, ${n} veces; una sola vez da ${t}.`),
        en('MT24', k ** (n * n) * d0, t => `Bien que ${f(k)} sale muchas veces. Pero es una por fila, ${n}, no una por elemento; así sale ${t}.`),
        en('TAL-K-MAS', k ** (n + 1) * d0, t => `Bien sacar ${f(k)} de cada fila. Pero son ${n} filas; con una de más sale ${t}.`),
      ],
      solucion: [[`det(${f(k)}A) = ${pn(k)}${n === 2 ? '²' : '³'}·${pn(d0)}.`], [`det(${f(k)}A) = `, TX(f(bien)), '.']],
      _datos: { n, k, d0 },
    };
  }
  function parametro(rng) {
    const k0 = noCero(rng, -6, 6), p = noCero(rng, -4, 4), s = rng.elegir([-3, -2, 2, 3, 4]);
    const prodQW = (k0 + p) * s;
    if (prodQW === 0) return null;
    const divs = []; for (let d = 1; d <= Math.abs(prodQW); d++) if (prodQW % d === 0) divs.push(d, -d);
    const q = rng.elegir(divs.filter(d => Math.abs(d) <= 9 && Math.abs(prodQW / d) <= 9));
    if (q === undefined) return null;
    const w = prodQW / q;
    return {
      enunciado: [`La matriz es [k ${p < 0 ? '−' : '+'} ${f(Math.abs(p))}, ${f(q)}; ${f(w)}, ${f(s)}].`], pregunta: ['¿Para qué valor de k su determinante vale 0?'],
      datos: [D.det2], correcta: k0,
      errores: [
        en('MT5', (-q * w - p * s) / s, t => `Bien igualar a 0. Pero el aspa resta: (k ${p < 0 ? '−' : '+'} ${f(Math.abs(p))})·${pn(s)} − ${pn(q)}·${pn(w)}; sumando sale ${t}.`),
        en('TAL-SIGNO', -k0, t => `Bien plantear el determinante. Pero al despejar k cambia un signo; así sale ${t}.`),
        en('TAL-SIN-P', q * w / s, t => `Bien despejar. Pero falta restar el ${f(p)} que acompaña a k; sin él sale ${t}.`),
      ],
      solucion: [[`(k ${p < 0 ? '−' : '+'} ${f(Math.abs(p))})·${pn(s)} − ${pn(q)}·${pn(w)} = 0.`], ['k = ', TX(f(k0)), '.']],
      _datos: { p, q, w, s },
    };
  }

  // ======================= Idea 5: inversa y adjunta =======================
  function existe(rng) {
    const p = noCero(rng, -6, 6), q = noCero(rng, -6, 6), s = noCero(rng, -4, 4);
    const k = p * q / s;
    if (!entero(k) || k === 0) return null;
    return {
      enunciado: [`La matriz es [k, ${f(p)}; ${f(q)}, ${f(s)}].`], pregunta: ['¿Para qué valor de k no tiene inversa?'],
      datos: [D.inversa, D.det2], correcta: k,
      errores: [
        en('MT5', -k, t => `Bien buscar det = 0. Pero el aspa resta: k·${pn(s)} − ${pn(p)}·${pn(q)}; sumando sale ${t}.`),
        en('MT19', p * s / q, t => `Bien igualar a 0. Pero va en aspa, no por filas; por filas sale ${t}.`),
        en('MT21', 0, t => `Bien que algo debe anularse. Pero es el determinante, no k; con k = ${t}, det = ${f(-p * q)}.`),
      ],
      solucion: [[`det = k·${pn(s)} − ${pn(p)}·${pn(q)} = 0.`], ['k = ', TX(f(k)), '.']],
      _datos: { p, q, s },
    };
  }
  function elementoInversa(rng) {
    const M = armarM(2, 2, () => rng.entero(-4, 7)), D2 = det2(M), i = rng.entero(1, 2), j = rng.entero(1, 2);
    if (D2 === 0 || Math.abs(D2) > 12) return null;
    const [[a, b], [c, d]] = M, adj = [[d, -b], [-c, a]], val = adj[i - 1][j - 1] / D2;
    return {
      enunciado: [TA(), ` = ${mt(M)}.`], pregunta: [`¿Cuánto vale el elemento de A⁻¹ en la fila ${i}, columna ${j}?`],
      datos: [D.inv2], correcta: val,
      errores: [
        en('MT7', adj[i - 1][j - 1], t => `Bien la adjunta: en ese lugar va ${t}. Pero falta dividir entre det A = ${f(D2)}.`),
        en('MT13', -val, t => `Bien dividir entre det A = ${f(D2)}. Pero b y c cambian de signo, a y d no; con el signo cambiado sale ${t}.`),
        en('MT23', M[i - 1][j - 1] === 0 ? NaN : 1 / M[i - 1][j - 1], t => `Bien buscar ese lugar. Pero la inversa no es 1 entre cada elemento: ${t} lo es.`),
      ],
      solucion: [[`det A = ${f(D2)}; adj A = ${mt(adj)}.`], [`${f(adj[i - 1][j - 1])}/${pn(D2)} = `, TX(f(val)), '.']],
      _datos: { M, i, j },
    };
  }
  function ecuacion(rng) {
    const M = armarM(2, 2, () => rng.entero(-3, 5)), x = rng.entero(-4, 5), y = rng.entero(-4, 5), D2 = det2(M);
    if (Math.abs(D2) !== 1 && Math.abs(D2) !== 2) return null;
    const Bv = [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
    const [[a, b], [c, d]] = M, adjB = [d * Bv[0] - b * Bv[1], -c * Bv[0] + a * Bv[1]], AB = [a * Bv[0] + b * Bv[1], c * Bv[0] + d * Bv[1]];
    return {
      enunciado: [TA(), ` = ${mt(M)}, `, TA('A·X'), ` = [${f(Bv[0])}; ${f(Bv[1])}] y X = [x; y].`], pregunta: ['¿Cuánto vale x + y?'],
      datos: [D.ecuacion, D.inv2], correcta: x + y,
      errores: [
        en('TAL-MULTIPLICA-A', AB[0] + AB[1], t => `Bien multiplicar fila por columna. Pero X = A⁻¹·B, no A·B; con A sale ${t}.`),
        en('MT7', D2 === 1 ? NaN : adjB[0] + adjB[1], t => `Bien la adjunta por B. Pero falta dividir entre det A = ${f(D2)}; sin dividir sale ${t}.`),
        en('TAL-PIDE-OTRA', x, t => `Bien despejar: x = ${t}. Pero piden x + y.`),
        en('TAL-PIDE-OTRA', y, t => `Bien despejar: y = ${t}. Pero piden x + y.`),
      ],
      solucion: [[`X = A⁻¹·B: x = ${f(x)}, y = ${f(y)}.`], ['x + y = ', TX(f(x + y)), '.']],
      _datos: { M, B: Bv },
    };
  }

  // ======================= Idea 6: rango =======================
  function rangoT(rng) {
    const u = [noCero(rng, -2, 3), rng.entero(-2, 3), rng.entero(-2, 3)], w = [0, noCero(rng, -2, 3), rng.entero(-2, 3)];
    const rg = rng.elegir([1, 2]), k1 = noCero(rng, -2, 2), k2 = noCero(rng, -2, 2);
    const M = rg === 1 ? [u, u.map(z => k1 * z), u.map(z => k2 * z)] : [u, w.map((z, k) => z + k1 * u[k]), u.map((z, k) => k2 * z + w[k])];
    if (rango(M) !== rg || M.some(fl => fl.every(z => z === 0))) return null;
    return {
      enunciado: ['La matriz es ', TA(), escrita(M, '.', '.')], pregunta: ['¿Cuál es su rango?'],
      datos: [D.rango, D.gauss], correcta: rg,
      errores: [
        en('TAL-RANGO-ORDEN', 3, t => `Bien que ninguna fila es de ceros al empezar. Pero al escalonar alguna se vuelve de ceros; ${t} cuenta todas.`),
        en('TAL-RANGO-UNO', 3 - rg, t => `Bien escalonar. Pero ${rg === 1 ? 'las tres filas son proporcionales a la primera' : 'solo una fila queda en ceros'}; ${t} no cuenta bien.`),
        en('TAL-RANGO-DET', 0, t => `Bien que det A = 0. Pero eso dice que el rango es menor que 3, no que sea ${t}.`),
      ],
      solucion: [['Se restan múltiplos de la fila 1 y se cuentan las filas que no quedan en ceros.'], ['El rango es ', TX(f(rg)), '.']],
      _datos: { M },
    };
  }
  function parametroRango(rng) {
    const F = [[1, rng.entero(-2, 3), rng.entero(-2, 3)], [rng.entero(-2, 3), rng.entero(-2, 3), rng.entero(-2, 3)], [rng.entero(-2, 3), rng.entero(-2, 3)]];
    const con = k => [F[0], F[1], [...F[2], k]];
    const d0 = det3(con(0)), d1 = det3(con(1)) - d0;
    if (d1 === 0) return null;
    const k = -d0 / d1;
    if (!entero(k) || k === 0 || Math.abs(k) > 12) return null;
    const sb0 = bajan(con(0)).reduce((t, x) => t + x, 0), sb1 = bajan(con(1)).reduce((t, x) => t + x, 0) - sb0;
    const ss0 = suben(con(0)).reduce((t, x) => t + x, 0), ss1 = suben(con(1)).reduce((t, x) => t + x, 0) - ss0;
    return {
      enunciado: ['La matriz ', TA(), `, de filas ${mt([F[0]])}, ${mt([F[1]])} y [${f(F[2][0])}, ${f(F[2][1])}, k], tiene rango menor que 3.`],
      pregunta: ['¿Cuánto vale k?'],
      datos: [D.rangoDet, D.sarrus], correcta: k,
      errores: [
        en('TAL-SIGNO', -k, t => `Bien igualar el determinante a 0. Pero al despejar k cambia un signo; así sale ${t}.`),
        en('MT6', sb1 + ss1 === 0 ? NaN : -(sb0 + ss0) / (sb1 + ss1), t => `Bien los seis productos de Sarrus. Pero los que suben se restan; sumándolos sale ${t}.`),
        en('MT27', sb1 === 0 ? NaN : -sb0 / sb1, t => `Bien los productos que bajan. Pero faltan restar los que suben; sin ellos sale ${t}.`),
      ],
      solucion: [[`Rango menor que 3 si det A = 0: ${d1 === 1 ? '' : d1 === -1 ? '−' : f(d1)}k ${d0 < 0 ? '−' : '+'} ${f(Math.abs(d0))} = 0.`], ['k = ', TX(f(k)), '.']],
      _datos: { F },
    };
  }

  const CONSTRUIR = {
    elemento, 'por-regla': porRegla, 'suma-escalar': sumaEscalar, igualdad,
    traza, transpuesta, simetrica,
    orden, 'elemento-producto': elementoProducto, cuadrado, 'traza-potencia': trazaPotencia,
    'det-2': det2T, sarrus, 'det-k': detK, parametro,
    existe, 'elemento-inversa': elementoInversa, ecuacion,
    rango: rangoT, 'parametro-rango': parametroRango,
  };

  return { id: ID, titulo: 'Matrices y determinantes', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
