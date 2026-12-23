/*
 * Generador «Exponenciales y logaritmos»: la práctica de las seis ideas de algebra.exponenciales-y-logaritmos
 * (contenido/teoria/algebra/exponenciales-y-logaritmos.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['exponenciales-practica']) y en Node (require). No usa ningún motor ni el código de la teoría.
 *
 * Propuesta: docs/tanda-b2/propuesta-algebra.md. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   exponencial   porciento (1) · base-puntos (2) · al-inicio (3)
 *   logaritmo     entre-enteros (1) · tres-logs (2) · cifras (3)
 *   numero-e      ln-raiz (1) · dos-anios (2) · tiempo-e (3)
 *   logaritmica   evaluar (1) · enteros-dominio (2) · base-corte (3)
 *   ecuaciones    dos-lados (1) · logs-iguales (2) · vida-media (3)
 *   inecuaciones  mayor-entero (1) · dia-meta (2) · enteros-log (3)
 *
 * Colores, solo en la solución y los de la teoría: exponente y entrada naranja (x: o), número que sale turquesa (y: i),
 * base violeta (b: f). Ni carmín ni verde. Datos (contrato, punto 13): definiciones y reglas, nunca el paso hecho.
 * Errores: AL28 y AL31 con la fuente del catálogo de ideas erróneas; los demás son hipótesis de diseño de la teoría. La
 * práctica no repite ninguna Predice de la unidad ni los tipos de «Ahora tú». Cuentas rehechas en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'exponenciales-practica';
  const TEO = 'contenido/teoria/algebra/exponenciales-y-logaritmos.js';
  const CAT = 'docs/investigacion/algebra-funciones-ideas-erroneas.md';
  const v = P.v;
  // Cuatro cifras sin espacio, como en la teoría de la unidad.
  const f = x => P.formatear(x, 2).replace(/^(−?\d)\s(\d{3})(?!\s?\d)/, '$1$2');

  // ---- Escritura ----
  const CIF = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBI = '₀₁₂₃₄₅₆₇₈₉';
  const sup = n => String(n).replace(/[-−]/g, '⁻').replace(/\d/g, d => CIF[d]);
  const lg = b => `log${String(b).replace(/\d/g, d => SUBI[d])}`;
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const xm = w => `x${mas(-w)}`;                                      // x − w
  const lin = (m, b) => `${m === 1 ? '' : m === -1 ? '−' : f(m)}x${mas(b)}`;

  const VARS = { x: { nombre: 'el exponente o la entrada', color: 'o' }, y: { nombre: 'el número que sale', color: 'i' }, b: { nombre: 'la base', color: 'f' } };
  const Tx = t => v('x', t), Ty = t => v('y', t), Tb = t => v('b', t);

  // ---- Errores ----  «Bien …. Pero …; así sale <la alternativa>.»
  const DOC = { AL28: 'parcial', AL31: 'parcial' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const frase = (t, bien, pero) => `Bien ${bien}. Pero ${pero}; así sale ${t}.`;
  const en = (id, valor, bien, pero) => (Number.isFinite(valor) ? Object.assign({ id, valor, texto: f(valor), explicacion: frase(f(valor), bien, pero) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    queda: 'Si algo pierde el p %, le queda el (100 − p) %',
    gana: 'Si algo aumenta p %, pasa a ser el (100 + p) % de lo que era',
    factor: 'Si algo se multiplica por b en cada paso, después de n pasos quedó multiplicado por bⁿ',
    cero: 'Todo número distinto de 0, elevado a 0, da 1',
    basePos: 'La base de una función exponencial o de un logaritmo es positiva y distinta de 1',
    log: 'El logaritmo de N en base b es el exponente que lleva b para dar N',
    props: 'Suma de logaritmos de igual base: producto. Resta: cociente. Un número delante: exponente',
    cifras: 'Un número está entre 10ᵏ y 10ᵏ⁺¹ si su logaritmo decimal está entre k y k + 1',
    ln: 'ln es el logaritmo de base e',
    raiz: 'La raíz cuadrada de a es a elevado a 1/2',
    partes: 'Con una tasa anual r repartida en n partes, cada parte multiplica por 1 + r/n',
    lnIgual: 'Si dos números positivos son iguales, sus logaritmos naturales son iguales',
    arg: 'El argumento de un logaritmo tiene que ser mayor que 0',
    uno: 'El logaritmo de 1 es 0, en cualquier base',
    igualar: 'Si dos potencias de la misma base son iguales, sus exponentes son iguales',
    igualLog: 'Si dos logaritmos de la misma base son iguales, sus argumentos son iguales',
    media: 'Vida media: el tiempo en que la cantidad se reduce a la mitad',
    sube: 'Con base mayor que 1, a mayor exponente, mayor potencia',
    baja: 'Con base entre 0 y 1, a mayor número, menor logaritmo',
    subeLog: 'Con base mayor que 1, a mayor número, mayor logaritmo',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    exponencial: ['porciento', 'base-puntos', 'al-inicio'],
    logaritmo: ['entre-enteros', 'tres-logs', 'cifras'],
    'numero-e': ['ln-raiz', 'dos-anios', 'tiempo-e'],
    logaritmica: ['evaluar', 'enteros-dominio', 'base-corte'],
    ecuaciones: ['dos-lados', 'logs-iguales', 'vida-media'],
    inecuaciones: ['mayor-entero', 'dia-meta', 'enteros-log'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'porciento', 'papel-2': 'entre-enteros', 'papel-3': 'evaluar', 'papel-4': 'tres-logs', 'papel-5': 'dos-anios',
    'papel-6': 'dia-meta', 'papel-7': 'vida-media', 'papel-8': 'al-inicio' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 4 (o 3) con los que la correcta no queda en el centro ni, si es un número, en un extremo.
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
    const con = t => `${o.antes || ''}${t}${o.despues || ''}`;   // «S/ 8», «54 m»: la unidad va en cada alternativa
    if (typeof o.correcta === 'string') {
      const errores = elegirErrores(rng, { texto: o.correcta }, o.errores.filter(Boolean), false);
      if (!errores) return null;
      alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores, rng });
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta)
        .map(x => Object.assign({}, x, { texto: con(x.texto), explicacion: x.explicacion.replace(`así sale ${x.texto}.`, `así sale ${con(x.texto)}.`) }));
      const errores = elegirErrores(rng, { texto: con(f(o.correcta)), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => con(f(x)) });
      respuesta = { valor: o.correcta, texto: con(f(o.correcta)), unidad: '' };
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
  const noCero = (rng, a, b) => { let x = 0; while (x === 0) x = rng.entero(a, b); return x; };

  // ======================= Idea 1: multiplicar siempre por lo mismo =======================
  function porciento(rng) {
    const sube = rng.elegir([true, false]), p = rng.elegir(sube ? [10, 20, 50] : [10, 20, 40, 50]), n = rng.entero(2, 3), C = rng.elegir([1000, 2000, 3000, 5000, 8000]), k = (100 + (sube ? p : -p)) / 100, V = C * k ** n;
    if (Math.abs(V - Math.round(V)) > 1e-6) return null;
    // Auditoría (23 dic): la cuenta lineal (el error EL9) no puede dar un precio negativo o nulo, ni quedar a menos del 2 % de la correcta.
    const lineal = C * (1 + (k - 1) * n); if (lineal <= 0 || Math.abs(lineal - V) < 0.02 * V) return null;
    const cosa = sube ? 'Un terreno' : rng.elegir(['Una laptop', 'Una moto']);
    return {
      enunciado: [`${cosa} de S/ ${f(C)} ${sube ? 'aumenta' : 'pierde'} cada año el ${p} % de lo que vale en ese momento.`], pregunta: [`¿Cuánto vale después de ${n} años?`], datos: [sube ? D.gana : D.queda, D.factor], correcta: Math.round(V), antes: 'S/ ',
      errores: [
        en('EL9', C * (1 + (k - 1) * n), `hallar el ${p} % de S/ ${f(C)}`, 'se usó siempre ese mismo cambio, y el porcentaje es de lo que vale cada año'),
        en('TAL-EXP-CONTEO', C * k ** (n - 1), `multiplicar por ${f(k)}`, `se hizo ${n - 1 === 1 ? '1 vez' : `${n - 1} veces`} y son ${n} años`),
        en('TAL-EXP-CONTEO', C * k ** (n + 1), `multiplicar por ${f(k)}`, `se hizo ${n + 1} veces y son ${n} años`),
        en('TAL-EXP-PARTE', sube ? C * k ** n - C : C * (p / 100) ** n, `repetir la cuenta ${n} veces`, sube ? 'eso es solo lo que aumentó' : `se usó la parte que pierde, y no la que queda`),
        en('TAL-EXP-SOLO-UNO', C, 'partir del precio del inicio', 'falta aplicar el cambio de cada año'),
      ],
      solucion: [[`Cada año se multiplica por ${f(k)}: ${f(C)} · ${f(k)}${sup(n)}.`], ['Vale S/ ', Ty(f(Math.round(V))), '.']], _datos: { C, p, n, sube },
    };
  }
  function basePuntos(rng) {
    const b = rng.entero(2, 7), k = noCero(rng, 2, 9), n = rng.entero(2, 3), y = k * b ** n; if (y > 2500 || k === b) return null;
    return {
      enunciado: [`La gráfica de y = k · bˣ pasa por los puntos (0; ${f(k)}) y (${n}; ${f(y)}).`], pregunta: ['¿Cuánto vale b?'], datos: [D.cero, D.basePos], correcta: b,
      errores: [
        en('TAL-EXP-MULT', b ** n / n, `llegar a b${sup(n)} = ${f(b ** n)}`, `se dividió entre ${n}, y hay que buscar qué número elevado a ${n} da ${f(b ** n)}`),
        en('TAL-BASE-POTENCIA', b ** n, `dividir ${f(y)} entre ${f(k)}`, `ese es b${sup(n)}, y falta hallar b`),
        en('TAL-BASE-K', k, 'usar el primer punto', 'de ahí sale k, no la base'),
        en('TAL-BASE-UNO-MENOS', b - 1, `llegar a b${sup(n)} = ${f(b ** n)}`, `${b - 1} elevado a ${n} da ${f((b - 1) ** n)}`),
        en('TAL-BASE-DIF', (y - k) / n, 'comparar los dos puntos', 'se repartió la diferencia, como si la gráfica fuera una recta'),
      ],
      solucion: [[`Con x = 0 sale k = ${f(k)}. Entonces b${sup(n)} = ${f(y)} ÷ ${f(k)} = ${f(b ** n)}.`], ['b = ', Tb(f(b)), '.']], _datos: { k, n, y },
    };
  }
  function alInicio(rng) {
    const k = rng.entero(2, 3), p = rng.entero(2, 6), n = rng.entero(2, 4), T = p * n, C = rng.elegir([5, 10, 20, 25, 30, 40, 50]), V = C * k ** n; if (T > 20) return null;
    return {
      enunciado: [`Una población de levaduras se ${k === 2 ? 'duplica' : 'triplica'} cada ${p} horas. A las ${T} horas hay ${f(V)}.`], pregunta: ['¿Cuántas había al inicio?'], datos: [D.factor], correcta: C,
      errores: [
        en('EL9', V / (k * n), `contar ${n} periodos`, `el factor ${k} se repite ${n} veces: se divide entre ${f(k ** n)}, no entre ${k * n}`),
        en('TAL-EXP-CONTEO', V / k ** (n - 1), `dividir entre ${k} varias veces`, `se hizo ${n - 1 === 1 ? '1 vez' : `${n - 1} veces`} y son ${n} periodos`),
        en('TAL-EXP-CONTEO', V / k ** (n + 1), `dividir entre ${k} varias veces`, `se hizo ${n + 1} veces y son ${n} periodos`),
        en('TAL-EXP-LINEAL', V / T, 'ir hacia atrás dividiendo', `se dividió entre las ${T} horas, y ahí falta el factor ${k}`),
        en('TAL-EXP-LINEAL', V / n, `contar ${n} periodos`, `se dividió entre ${n}, y ahí falta el factor ${k}`),
      ],
      solucion: [[`En ${T} horas caben ${n} periodos: la cantidad del inicio se multiplicó por ${k}${sup(n)} = ${f(k ** n)}.`], [`${f(V)} ÷ ${f(k ** n)} = `, Ty(f(C)), '.']], _datos: { k, p, T, V },
    };
  }

  // ======================= Idea 2: el logaritmo =======================
  function entreEnteros(rng) {
    const B = rng.elegir([2, 3, 4, 5, 10]), k = rng.entero(2, B === 2 ? 7 : B === 10 ? 4 : 4), lo = B ** k, N = lo + rng.entero(1, Math.min(lo * (B - 1) - 1, 900)); if (N > 20000) return null;
    return {
      enunciado: [`El número ${lg(B)} ${f(N)} no es entero: está entre dos enteros seguidos.`], pregunta: ['¿Cuál es el menor de esos dos enteros?'], datos: [D.log, D.sube], correcta: k,
      errores: [
        en('TAL-LOG-CONTEO', k + 1, `buscar potencias de ${B}`, `${B} elevado a ${k + 1} es ${f(B ** (k + 1))}, que ya pasa de ${f(N)}: ese es el mayor de los dos`),
        en('TAL-LOG-CONTEO', k - 1, `buscar potencias de ${B}`, `${B} elevado a ${k} es ${f(lo)}, que todavía no pasa de ${f(N)}`),
        en('TAL-LOG-DIV', Math.floor(N / B), `usar la base ${B}`, 'se dividió, y se busca un exponente'),
        en('TAL-LOG-CONTEO', k + 2, `ir multiplicando por ${B}`, 'se contaron dos pasos de más'),
      ],
      solucion: [[`${B}${sup(k)} = ${f(lo)} y ${B}${sup(k + 1)} = ${f(B ** (k + 1))}; ${f(N)} está entre los dos.`], ['El menor es ', Tx(f(k)), '.']], _datos: { B, N },
    };
  }
  // Todas las ternas con M² · N ÷ Q = Bᵏ y k de 2 a 6.
  const TRES = [];
  for (const B of [2, 3, 5, 6, 10]) for (let M = 2; M <= 12; M++) for (let N = 2; N <= 40; N++) for (let Q = 2; Q <= 40; Q++) {
    if (M === B || N === Q || M === N) continue;
    for (let k = 2; k <= 6; k++) if (M * M * N === Q * B ** k) TRES.push([B, M, N, Q, k]);
  }
  function tresLogs(rng) {
    const B0 = rng.elegir([2, 3, 5, 6, 10]), [B, M, N, Q, k] = rng.elegir(TRES.filter(t => t[0] === B0)), W = B ** k;
    return {
      enunciado: [`Se tiene E = 2 · ${lg(B)} ${M} + ${lg(B)} ${N} − ${lg(B)} ${Q}.`], pregunta: ['¿Cuánto vale E?'], datos: [D.props, D.log], correcta: k,
      errores: [
        en('EL1', W, `juntar todo en ${lg(B)} ${f(W)}`, `ese es el número, y se pide el exponente de ${B}`),
        en('TAL-LOG-CONTEO', k + 1, `juntar todo en ${lg(B)} ${f(W)}`, `${B} elevado a ${k + 1} se pasa`),
        en('TAL-LOG-CONTEO', k - 1, `juntar todo en ${lg(B)} ${f(W)}`, `${B} elevado a ${k - 1} no llega`),
        en('AL31', 2 * M + N - Q, 'respetar los signos', 'se operaron los números sin los logaritmos'),
        en('TAL-LOG-DIV', W / B, `juntar todo en ${lg(B)} ${f(W)}`, `se dividió entre ${B}, y se busca un exponente`),
      ],
      solucion: [[`E = ${lg(B)} (${M}² · ${N} ÷ ${Q}) = ${lg(B)} ${f(W)}.`], [`${B}${sup(k)} = ${f(W)}, así que E = `, Tx(f(k)), '.']], _datos: { B, M, N, Q },
    };
  }
  function cifras(rng) {
    const [b, l] = rng.elegir([[2, 0.301], [3, 0.477], [5, 0.699], [7, 0.845]]), n = rng.entero(4, 16) * 5, T = l * n, k = Math.floor(T); if (T - k < 0.06 || T - k > 0.94) return null;
    return {
      enunciado: [`Se sabe que log ${b} ≈ ${P.formatear(l, 3)}.`], pregunta: [`¿Cuántas cifras tiene ${b}${sup(n)}?`], datos: [D.cifras, D.props], correcta: k + 1,
      errores: [
        en('TAL-CIFRAS-UNO', k, `hallar que el logaritmo es ${f(T)}`, `un número entre 10${sup(k)} y 10${sup(k + 1)} tiene una cifra más que ${k}`),
        en('TAL-CIFRAS-UNO', k + 2, `hallar que el logaritmo es ${f(T)}`, 'se sumó 1 después de redondear hacia arriba'),
        en('TAL-CIFRAS-EXP', n, 'mirar el exponente', `ese es el exponente de ${b}, no el de 10`),
        en('TAL-CIFRAS-MULT', b * n, 'usar los dos números', 'se multiplicaron, y hay que usar el logaritmo'),
        en('TAL-CIFRAS-MITAD', Math.floor(n / b), 'usar los dos números', 'se dividieron, y hay que usar el logaritmo'),
      ],
      solucion: [[`log ${b}${sup(n)} = ${n} · ${P.formatear(l, 3)} = ${f(T)}: el número está entre 10${sup(k)} y 10${sup(k + 1)}.`], ['Tiene ', Ty(f(k + 1)), ' cifras.']], _datos: { b, n },
    };
  }

  // ======================= Idea 3: el número e =======================
  function lnRaiz(rng) {
    const p = rng.entero(2, 9), q = 2 * rng.entero(1, 6); if (p === q || p === q / 2) return null;
    return {
      enunciado: [`Se tiene A = ln (e${sup(p)} · √(e${sup(q)})).`], pregunta: ['¿Cuánto vale A?'], datos: [D.ln, D.raiz], correcta: p + q / 2,
      errores: [
        en('TAL-LN-RAIZ', p + q, 'sumar los exponentes', 'la raíz divide el suyo entre 2'),
        en('AL31', p * q / 2, 'hallar los dos exponentes', 'al multiplicar potencias se suman, no se multiplican'),
        en('TAL-LN-TODO', (p + q) / 2, 'sumar los exponentes', `la raíz es solo de e${sup(q)}`),
        en('TAL-LN-UNO', p, 'usar el primer exponente', 'falta la raíz'),
        en('TAL-LN-RAIZ', p + q + 2, 'juntar los exponentes', 'el índice de la raíz no se suma: divide'),
      ],
      solucion: [[`√(e${sup(q)}) = e${sup(q / 2)}, y al multiplicar se suman los exponentes.`], ['A = ', Tx(f(p + q / 2)), '.']], _datos: { p, q },
    };
  }
  function dosAnios(rng) {
    const [r, n] = rng.elegir([[20, 2], [40, 2], [10, 2]]), C = rng.elegir([1000, 2000, 10000, 5000]), t = 2, i = r / n / 100, V = C * (1 + i) ** (n * t); if (n === 1 || Math.abs(V * 10 - Math.round(V * 10)) > 1e-6) return null;
    return {
      enunciado: [`Se depositan S/ ${f(C)} al ${r} % anual, y el interés se capitaliza cada semestre.`], pregunta: ['¿Cuánto hay al final de 2 años?'], datos: [D.partes, 'Un año tiene 2 semestres'], correcta: Math.round(V * 100) / 100, antes: 'S/ ',
      errores: [
        en('TAL-E-PERIODOS', C * (1 + i) ** 2, `usar ${f(r / 2)} % por semestre`, 'eso es para 1 año: en 2 años hay 4 semestres'),
        en('TAL-E-TASA', C * (1 + r / 100) ** 4, 'contar 4 semestres', `en cada uno se usó el ${r} % de todo el año`),
        en('TAL-E-DOS', C * (1 + r / 100) ** 2, `usar el ${r} % en cada año`, 'así se capitaliza una vez al año, no cada semestre'),
        en('EL9', C * (1 + i * 4), 'contar 4 semestres', 'el interés de cada semestre también gana interés, y aquí no se contó'),
      ],
      solucion: [[`A cada semestre le toca ${f(r / 2)} %, y en 2 años hay 4: ${f(C)} · ${f(1 + i)}⁴.`], ['Hay S/ ', Ty(f(Math.round(V * 100) / 100)), '.']], _datos: { C, r },
    };
  }
  function tiempoE(rng) {
    const [k, l, nom] = rng.elegir([[2, 0.69, 'se duplica'], [3, 1.1, 'se triplica'], [5, 1.61, 'se quintuplica']]), r = rng.elegir([1, 2, 4, 5, 10, 20]), t = l / (r / 100); if (Math.abs(t * 10 - Math.round(t * 10)) > 1e-6) return null;
    return {
      enunciado: [`Una población crece según P = A · e elevado a ${f(r / 100)}t, con t en años y A la población del inicio. Se sabe que ln ${k} ≈ ${f(l)}.`], pregunta: [`¿En cuántos años ${nom}?`], datos: [D.ln, D.lnIgual], correcta: Math.round(t * 10) / 10, despues: ' años',
      errores: [
        en('TAL-E-SIN-LN', k / (r / 100), `llegar a e elevado a ${f(r / 100)}t = ${k}`, `falta tomar ln: se dividió ${k} y no su logaritmo`),
        en('TAL-E-LINEAL', (k - 1) / (r / 100), `ver que crece ${r} % por año`, 'se sumó siempre el mismo aumento, como en una recta'),
        en('TAL-E-MULT', l * (r / 100) * 100, `llegar a ${f(r / 100)}t = ${f(l)}`, `se multiplicó por ${r}, y hay que dividir entre ${f(r / 100)}`),
        en('TAL-E-UN-E', 1 / (r / 100), 'despejar t', `con ese tiempo se multiplica por e, no por ${k}`),
        en('TAL-E-SOLO-LN', l, `hallar ln ${k}`, `falta dividir entre ${f(r / 100)}`),
      ],
      solucion: [[`e elevado a ${f(r / 100)}t vale ${k}; con ln en los dos lados, ${f(r / 100)}t = ${f(l)}.`], ['t = ', Tx(f(Math.round(t * 10) / 10)), ' años.']], _datos: { k, l, r },
    };
  }

  // ======================= Idea 4: la función logarítmica =======================
  function evaluar(rng) {
    const B = rng.elegir([2, 3, 4, 5, 10]), e = rng.entero(1, B === 2 ? 6 : 3), h = noCero(rng, -8, 8), q = noCero(rng, -6, 6), X = B ** e + h; if (X <= 0 || q === -e) return null;
    return {
      enunciado: [`La función es f(x) = ${f(q)} + ${lg(B)} (${xm(h)}).`], pregunta: [`¿Cuánto vale f(${f(X)})?`], datos: [D.log], correcta: q + e,
      errores: [
        en('EL1', q + B ** e, `hallar el argumento, ${f(B ** e)}`, 'se sumó el argumento, y falta su logaritmo'),
        en('TAL-LOG-PARTE', e, `hallar que el logaritmo vale ${e}`, `falta el ${f(q)}`),
        en('AL28', e - q, `hallar que el logaritmo vale ${e}`, `el ${f(q)} se tomó con el signo contrario`),
        en('TAL-LOG-CONTEO', q + e + 1, `hallar el argumento, ${f(B ** e)}`, `${B} elevado a ${e + 1} se pasa`),
        en('TAL-LOG-CONTEO', q + e - 1, `hallar el argumento, ${f(B ** e)}`, `${B} elevado a ${e - 1} no llega`),
      ],
      solucion: [[`El argumento es ${f(B ** e)}, y ${lg(B)} ${f(B ** e)} = ${e}.`], [`f(${f(X)}) = `, Ty(f(q + e)), '.']], _datos: { B, h, q, X },
    };
  }
  function enterosDominio(rng) {
    const a = rng.entero(-6, 4), b = a + rng.entero(4, 11); if (!a || b <= 1) return null;
    return {
      enunciado: [`La función es y = log (${xm(a)}) − log (${f(b)} − x).`], pregunta: ['¿Cuántos números enteros hay en su dominio?'], datos: [D.arg], correcta: b - a - 1,
      errores: [
        en('TAL-BORDE', b - a + 1, `hallar los bordes ${f(a)} y ${f(b)}`, 'se contaron los dos bordes, y ahí un argumento vale 0'),
        en('TAL-BORDE', b - a, `hallar los bordes ${f(a)} y ${f(b)}`, 'se restaron, y así se cuenta un borde'),
        en('TAL-DOM-UNO', b - 1, `ver que x es menor que ${f(b)}`, `se contó desde 1, y el otro borde es ${f(a)}`),
        en('TAL-BORDE', b - a - 2, `hallar los bordes ${f(a)} y ${f(b)}`, 'se quitó un entero de más'),
        en('AL28', b + a - 1, 'pedir argumentos positivos', `el primer borde es ${f(a)}, y se cambió el signo`),
      ].filter(z => z.valor > 0),
      solucion: [[`Los argumentos son positivos si x > ${f(a)} y x < ${f(b)}. Van del ${f(a + 1)} al ${f(b - 1)}.`], ['Hay ', Tx(f(b - a - 1)), ' enteros.']], _datos: { a, b },
    };
  }
  function baseCorte(rng) {
    const b = rng.entero(2, 9), h = noCero(rng, -6, 6), e = rng.entero(2, 3), X = b ** e + h, x0 = 1 + h; if (b ** e > 220 || x0 === 0) return null;
    return {
      enunciado: [`La gráfica de y = log (x + p), con base b, corta al eje x en ${f(x0)} y pasa por el punto (${f(X)}; ${e}).`], pregunta: ['¿Cuánto vale b?'], datos: [D.uno, D.log], correcta: b,
      errores: [
        en('TAL-BASE-POTENCIA', b ** e, `hallar el argumento, ${f(b ** e)}`, `ese es b${sup(e)}, y falta hallar b`),
        en('TAL-EXP-MULT', b ** e / e, `hallar el argumento, ${f(b ** e)}`, `se dividió entre ${e}, y ${e} es un exponente`),
        en('TAL-BASE-UNO-MENOS', b - 1, `hallar el argumento, ${f(b ** e)}`, `${b - 1} elevado a ${e} da ${f((b - 1) ** e)}`),
        en('TAL-BASE-UNO-MENOS', b + 1, `hallar el argumento, ${f(b ** e)}`, `${b + 1} elevado a ${e} da ${f((b + 1) ** e)}`),
        en('TAL-LOG-CORTE', x0, 'usar el corte con el eje x', 'de ahí sale p, no la base'),
      ],
      solucion: [[`En x = ${f(x0)} el argumento vale 1, así que p = ${f(-h)}. En x = ${f(X)} vale ${f(b ** e)}, y b${sup(e)} = ${f(b ** e)}.`], ['b = ', Tb(f(b)), '.']], _datos: { x0, X, e },
    };
  }

  // ======================= Idea 5: ecuaciones =======================
  function dosLados(rng) {
    const B = rng.elegir([2, 3, 5, 7]), m = rng.entero(2, 4), n = m - rng.entero(1, m - 1), X = noCero(rng, -6, 8), p = noCero(rng, -7, 7), q = (m - n) * X + p; if (!q || q === p || Math.abs(q) > 20) return null;
    return {
      enunciado: [`Se tiene la ecuación ${B} elevado a (${lin(m, p)}) = ${B} elevado a (${lin(n, q)}).`], pregunta: ['¿Cuánto vale x?'], datos: [D.igualar], correcta: X,
      errores: [
        en('AL28', (q + p) / (m - n), 'igualar los exponentes', `el ${f(Math.abs(p))} pasó con el mismo signo`),
        en('AL28', (q - p) / (m + n), 'igualar los exponentes', `${n === 1 ? 'la x' : `el ${lin(n, 0)}`} pasó con el mismo signo`),
        en('TAL-DESPEJE-SIGNO', -X, 'despejar la x', 'se perdió un signo al final'),
        en('TAL-DESPEJE-MEDIO', q - p, `llegar a ${lin(m - n, 0)} = ${f(q - p)}`, `falta dividir entre ${m - n}`),
        en('TAL-EC-BASE', X + B, 'igualar los exponentes', `la base ${B} no entra en la cuenta: es la misma en los dos lados`),
      ].filter(z => !(m - n === 1 && z.explicacion.includes('falta dividir'))),
      solucion: [[`${lin(m, p)} = ${lin(n, q)}, así que ${lin(m - n, 0)} = ${f(q - p)}.`], ['x = ', Tx(f(X)), '.']], _datos: { m, p, n, q },
    };
  }
  function logsIguales(rng) {
    const m = rng.entero(2, 5), n = rng.entero(1, m - 1), X = rng.entero(1, 12), p = noCero(rng, -9, 9), q = (m - n) * X + p, B = rng.elegir([2, 3, 5, 7]); if (!q || m * X + p <= 0 || Math.abs(q) > 40) return null;
    return {
      enunciado: [`Se tiene la ecuación ${lg(B)} (${lin(m, p)}) = ${lg(B)} (${lin(n, q)}).`], pregunta: ['¿Cuánto vale x?'], datos: [D.igualLog, D.arg], correcta: X,
      errores: [
        en('AL28', (q + p) / (m - n), 'igualar los argumentos', `el ${f(Math.abs(p))} pasó con el mismo signo`),
        en('AL28', (q - p) / (m + n), 'igualar los argumentos', `${n === 1 ? 'la x' : `el ${lin(n, 0)}`} pasó con el mismo signo`),
        en('EL1', m * X + p, `hallar x = ${f(X)}`, 'ese es el valor de cada argumento, no de x'),
        en('TAL-DESPEJE-MEDIO', (q - p) * (m - n), `llegar a ${lin(m - n, 0)} = ${f(q - p)}`, `se multiplicó por ${m - n}, y se divide`),
        en('TAL-EC-BASE', X - B, 'igualar los argumentos', `la base ${B} no se resta: es la misma en los dos lados`),
      ],
      solucion: [[`${lin(m, p)} = ${lin(n, q)}, así que ${lin(m - n, 0)} = ${f(q - p)}. Los argumentos valen ${f(m * X + p)}, positivo.`], ['x = ', Tx(f(X)), '.']], _datos: { m, p, n, q },
    };
  }
  function vidaMedia(rng) {
    const h = rng.elegir([2, 3, 4, 5, 6, 8, 12, 30]), n = rng.entero(2, 5), R = rng.elegir([1, 2, 3, 5, 10]), C = R * 2 ** n;
    return {
      enunciado: [`Una sustancia tiene una vida media de ${h} días. Al inicio hay ${f(C)} gramos.`], pregunta: [`¿A los cuántos días quedan ${f(R)} ${R === 1 ? 'gramo' : 'gramos'}?`.replace('¿A los cuántos días quedan 1 gramo?', '¿A los cuántos días queda 1 gramo?')], datos: [D.media, D.igualar], correcta: h * n, despues: ' días',
      errores: [
        en('TAL-MEDIA-PARTES', h * 2 ** n, `ver que queda 1/${f(2 ** n)}`, `${f(2 ** n)} no es el número de mitades: son ${n}`),
        en('TAL-EC-DESPEJE', n, `hallar que son ${n} mitades`, `cada una tarda ${h} días`),
        en('TAL-EXP-CONTEO', h * (n - 1), 'contar las mitades', `se contó una de menos: son ${n}`),
        en('TAL-EXP-CONTEO', h * (n + 1), 'contar las mitades', `se contó una de más: son ${n}`),
        en('TAL-MEDIA-LINEAL', 2 * h, 'usar la vida media', 'a los dos periodos no se acaba: queda la cuarta parte'),
      ],
      solucion: [[`${f(R)} es ${f(C)} ÷ ${f(2 ** n)}, y ${f(2 ** n)} = 2${sup(n)}: son ${n} mitades de ${h} días.`], ['Pasan ', Tx(f(h * n)), ' días.']], _datos: { h, C, R },
    };
  }

  // ======================= Idea 6: inecuaciones =======================
  function mayorEntero(rng) {
    const B = rng.elegir([2, 3, 4, 5, 10]), k = rng.entero(2, B === 2 ? 8 : 4), lo = B ** k, exacto = rng.entero(0, 2) === 0, N = exacto ? lo : lo + rng.entero(1, Math.min(900, lo * (B - 1) - 1)), V = exacto ? k - 1 : k;
    return {
      enunciado: [`Se busca un entero n que cumpla ${B}ⁿ < ${f(N)}.`], pregunta: ['¿Cuál es el mayor que sirve?'], datos: [D.sube], correcta: V,
      errores: [
        en('TAL-BORDE', V + 1, `buscar potencias de ${B}`, `${B} elevado a ${V + 1} es ${f(B ** (V + 1))}, que no es menor que ${f(N)}`),
        en('TAL-LOG-CONTEO', V - 1, `buscar potencias de ${B}`, `hay uno mayor: ${B} elevado a ${V} es ${f(B ** V)}`),
        en('TAL-LOG-DIV', Math.floor(N / B), `usar la base ${B}`, 'se dividió, y se busca un exponente'),
        en('TAL-BORDE', V + 2, `ir multiplicando por ${B}`, 'se contaron dos pasos de más'),
      ],
      solucion: [[`${B}${sup(V)} = ${f(B ** V)} cumple y ${B}${sup(V + 1)} = ${f(B ** (V + 1))} no.`], ['El mayor es ', Tx(f(V)), '.']], _datos: { B, N },
    };
  }
  function diaMeta(rng) {
    const k = rng.elegir([2, 3, 5]), C = rng.elegir([10, 20, 50, 100, 200]), n = rng.entero(2, k === 2 ? 7 : 4), M = C * rng.entero(k ** (n - 1), k ** n - 1);
    return {
      enunciado: [`Un reto tiene ${f(C)} participantes el día 0, y cada día hay ${k} veces los del día anterior.`], pregunta: [`¿Cuál es el primer día con más de ${f(M)} participantes?`], datos: [D.factor, D.sube], correcta: n,
      errores: [
        en('TAL-LOG-CONTEO', n - 1, `buscar una potencia de ${k}`, `ese día hay ${f(C * k ** (n - 1))}, que no pasa de ${f(M)}`),
        en('TAL-LOG-CONTEO', n + 1, `buscar una potencia de ${k}`, `un día antes ya hay ${f(C * k ** n)}, que pasa de ${f(M)}`),
        en('EL9', Math.ceil(M / (C * k)), `usar el factor ${k}`, 'se dividió una sola vez, y el factor se repite cada día'),
        en('TAL-EXP-LINEAL', Math.ceil(M / C), `dividir ${f(M)} entre ${f(C)}`, `falta buscar qué exponente de ${k} pasa de ese número`),
        en('TAL-LOG-CONTEO', n + 2, `ir multiplicando por ${k}`, 'se contaron dos días de más'),
      ],
      solucion: [[`${f(C)} · ${k}ⁿ > ${f(M)} pide ${k}ⁿ > ${f(M / C)}. ${k}${sup(n - 1)} = ${f(k ** (n - 1))} no pasa y ${k}${sup(n)} = ${f(k ** n)} sí.`], ['Es el día ', Tx(f(n)), '.']], _datos: { k, C, M },
    };
  }
  function enterosLog(rng) {
    const B = rng.elegir([2, 3, 4, 5]), k = rng.entero(2, B === 2 ? 5 : B === 3 ? 3 : 2), h = noCero(rng, -8, 9), menor = rng.elegir([true, false]), cierra = rng.elegir([true, false]), N = B ** k, V = cierra ? N : N - 1;
    const op = menor ? (cierra ? '≥' : '>') : (cierra ? '≤' : '<'), base = menor ? `con base 1/${B}` : `con base ${B}`;
    return {
      enunciado: [`El logaritmo de ${xm(h)}, ${base}, es ${{ '≥': 'mayor o igual que', '>': 'mayor que', '≤': 'menor o igual que', '<': 'menor que' }[op]} ${f(menor ? -k : k)}.`], pregunta: ['¿Cuántos valores enteros puede tomar x?'], datos: [menor ? D.baja : D.subeLog, D.arg], correcta: V,
      errores: [
        en('TAL-BORDE', cierra ? N - 1 : N, `comparar el argumento con ${f(N)}`, cierra ? 'ese borde sí entra' : 'ese borde no entra'),
        en('TAL-LOG-CERO', cierra ? N + 1 : N, `comparar el argumento con ${f(N)}`, 'se contó también el 0, y ahí no hay logaritmo'),
        en('TAL-EXP-MULT', B * k - (cierra ? 0 : 1), 'pedir un argumento positivo', `${B} se eleva a ${k}, no se multiplica por ${k}`),
        en('AL28', N + Math.abs(h) - (cierra ? 0 : 1), `comparar el argumento con ${f(N)}`, 'se contó desde 0 y no desde el borde de abajo'),
      ],
      solucion: [[`El argumento es positivo y ${cierra ? 'no pasa de' : 'es menor que'} ${f(N)}: vale de 1 a ${f(V)}.`], ['Hay ', Tx(f(V)), ' enteros.']], _datos: { B, k, h, menor, cierra },
    };
  }

  const CONSTRUIR = { porciento, 'base-puntos': basePuntos, 'al-inicio': alInicio, 'entre-enteros': entreEnteros, 'tres-logs': tresLogs, cifras, 'ln-raiz': lnRaiz, 'dos-anios': dosAnios,
    'tiempo-e': tiempoE, evaluar, 'enteros-dominio': enterosDominio, 'base-corte': baseCorte, 'dos-lados': dosLados, 'logs-iguales': logsIguales, 'vida-media': vidaMedia, 'mayor-entero': mayorEntero, 'dia-meta': diaMeta, 'enteros-log': enterosLog };

  return { id: ID, titulo: 'Exponenciales y logaritmos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
