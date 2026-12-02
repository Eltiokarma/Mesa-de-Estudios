/*
 * Generador «Funciones trigonométricas»: la práctica de las seis ideas de trigonometria.funciones-trigonometricas
 * (contenido/teoria/trigonometria/funciones-trigonometricas.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['trig-funciones']) y en Node (require). No usa ningún motor: los valores
 * salen de Math, de la tabla de notables y de barridos de x.
 *
 * Propuesta: docs/etapa11/propuesta-trigonometria.md §7 (Gerson delegó el criterio).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las seis ideas con el mismo peso.
 *   altura-desenrollada  extremo (1) dónde llega sen o cos a su máximo o mínimo · posible (2) qué valor puede tomar ·
 *                        cortes (3) cuántas veces corta la gráfica una recta y = k en [0; nπ]
 *   amplitud-periodo     amplitud (1) de A fn x + D · extremo-ad (2) su máximo o mínimo · modelo (3) la ecuación a partir
 *                        del máximo y el mínimo (San Marcos 2026-II)
 *   periodo-general      periodo (1) de A fn(Bx) · periodo-fraccion (2) de A fn(Bx + C) + D con B = p/q · suma (3) de dos
 *                        ondas
 *   tangente-ramas       dominio-tan (1) qué x no está en el dominio · periodo-tan (2) de A tan(Bx + C) + D ·
 *                        asintota-b (3) el dominio de tan Bx
 *   secante-copas        valor-sec (1) qué valor puede tomar · rango-sec (2) de A sec x + D · dominio-frac (3) de k/(1 ± fn x)
 *   rango-tramo          tramo (1) rango de sen o cos en [a; b] · tramo-ad (2) de A fn x + D en [a; b] ·
 *                        cuadratica (3) de fn² x + p fn x + q, con x real (San Marcos 2027-I)
 *
 * Colores (cabecera de la teoría): x carmín (x, h); sen, tan y csc naranja (fs, o); cos, cot y sec turquesa (fc, i); el
 * periodo violeta (per, f). Datos (punto 13): la fórmula de cada tipo, los valores notables y lo que toma cada función;
 * nunca el valor pedido.
 * Errores: TR11, TR12, TR20 y REC-INVERSA (parciales) y TR18, TR19, TR22 de docs/investigacion/trigonometria-ideas-erroneas.md;
 * FUN-RANGO-FUERA es F-RAN de Weber (2005), parcial; TRCT-* de la rama; FUN-*, PER-*, TAN-*, SEC-* son hipótesis (propuesta,
 * decisión 8). Cada explicación empieza por lo que el alumno hizo bien y dice qué da su error.
 * Cuentas comprobadas con un script aparte (casos.json, «verificacion») y con el recálculo de generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'trig-funciones';
  const TRF = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v, f = (x, d = 2) => P.formatear(x, d);
  const PI = Math.PI, DOSPI = 2 * PI, rad = g => g * PI / 180;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const ent = n => (n < 0 ? `−${-n}` : `${n}`);
  function piQ(k, d = 1) { if (d < 0) { k = -k; d = -d; } const g = mcd(k, d) || 1; k /= g; d /= g; if (!k) return '0'; return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`; }
  const piG = g => piQ(g, 180);
  function qt(p, q = 1) { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return `${p < 0 ? '−' : ''}${Math.abs(p / g)}${q / g === 1 ? '' : '/' + q / g}`; }
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2']];
  const ex = x => { const e = EXA.find(([n]) => Math.abs(Math.abs(x) - n) < 1e-9); return e ? (x < -1e-9 ? '−' : '') + e[1] : null; };
  const exf = x => ex(x) || f(x);
  function qExacto(x) {
    for (let d = 1; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return qt(n, d); }
    for (const [r, s] of [[Math.sqrt(3), '√3'], [Math.SQRT2, '√2']]) for (const c of [1, 2, 3, 4]) for (let d = 1; d <= 4; d++) for (let e = -8; e <= 8; e++) {
      if (Math.abs(e + c * r / d - x) < 1e-9) return `${e ? ent(e) + ' + ' : ''}${c === 1 ? '' : c}${s}${d === 1 ? '' : '/' + d}`;
      if (Math.abs(e - c * r / d - x) < 1e-9) return `${e ? ent(e) + ' − ' : '−'}${c === 1 ? '' : c}${s}${d === 1 ? '' : '/' + d}`;
    }
    return null;
  }
  const FN = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x) };
  const FAM = { sen: 'fs', tan: 'fs', csc: 'fs', cos: 'fc', cot: 'fc', sec: 'fc' };
  const VARS = { x: { nombre: 'la entrada x, en radianes', color: 'h' }, fs: { nombre: 'seno, tangente o cosecante', color: 'o' },
    fc: { nombre: 'coseno, cotangente o secante', color: 'i' }, per: { nombre: 'el periodo', color: 'f' } };
  const vf = (fn, t) => v(FAM[fn], t);
  const TT = v('per', 'T');
  const RESP = { TR11: 'parcial', TR12: 'parcial', TR20: 'parcial', 'REC-INVERSA': 'parcial', 'FUN-RANGO-FUERA': 'parcial', TR22: 'parcial' };
  const resp = id => (RESP[id] ? { respaldo: RESP[id], fuente: TRF } : /^TR(18|19)$/.test(id) ? { respaldo: 'hipotesis', fuente: TRF } : { respaldo: 'hipotesis', fuente: null });
  const err = (id, texto, explicacion) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion }, resp(id)));
  const coef = A => (A === 1 ? '' : A === -1 ? '−' : `${ent(A)} `);
  const masD = D => (D ? (D < 0 ? ` − ${-D}` : ` + ${D}`) : '');
  const bx = (p, q = 1) => (q === 1 ? (p === 1 ? 'x' : `${p}x`) : p === 1 ? `x/${q}` : `${p}x/${q}`);

  // ---- Datos (una línea cada uno; herramientas, no el paso hecho) ----
  const D = {
    altura: 'sen x es la altura del punto que gira en una circunferencia de radio 1; cos x, su avance a la derecha.',
    abierto: '⟨0; 2π] son los x de 0 a 2π, sin el 0.',
    radio: 'El radio de la circunferencia trigonométrica mide 1.',
    raices: '√3 ≈ 1,73; √2 ≈ 1,41; π ≈ 3,14.',
    repite: 'sen x y cos x se repiten cada 2π.',
    forma: 'En y = A sen x + D (o con cos x), la onda sube y baja |A| alrededor de y = D.',
    rango: 'sen x y cos x toman todos los valores de −1 a 1.',
    media: 'La línea media está a la mitad entre el mínimo y el máximo.',
    ampMax: 'La amplitud es la distancia de la línea media al máximo.',
    T: 'El periodo de y = A sen(Bx + C) + D, o con coseno, es 2π/|B|.',
    suma: 'Una suma de dos ondas se repite en el menor tramo con un número entero de periodos de cada una.',
    tan: 'tan x = sen x/cos x y cot x = cos x/sen x.',
    frac: 'Una fracción no existe si su denominador vale 0.',
    Ttan: 'El periodo de y = A tan(Bx + C) + D, o con cotangente, es π/|B|.',
    dentro: 'La tangente no existe cuando lo que va dentro de ella vale π/2 + kπ, con k entero.',
    rec: 'sec x = 1/cos x y csc x = 1/sen x.',
    secR: 'sec x y csc x toman los valores de 1 para arriba y los de −1 para abajo.',
    senV: 'En cada vuelta, sen x vale 1 en π/2 y −1 en 3π/2.',
    cosV: 'En cada vuelta, cos x vale 1 en 0 y −1 en π.',
    invierte: 'Al multiplicar una desigualdad por un número negativo, el orden se invierte.',
  };

  // ===================== Idea 1: la vuelta hecha gráfica =====================
  const XS = [['π/2', PI / 2], ['π', PI], ['3π/2', 3 * PI / 2], ['2π', DOSPI]];
  const EXT = { sen: { máximo: 'π/2', mínimo: '3π/2' }, cos: { máximo: '2π', mínimo: 'π' } };
  function extremo(rng) {
    const fn = rng.elegir(['sen', 'cos']), que = rng.elegir(['máximo', 'mínimo']), ok = EXT[fn][que], otra = fn === 'sen' ? 'cos' : 'sen', con = que === 'máximo' ? 'mínimo' : 'máximo';
    const errores = XS.filter(([t]) => t !== ok).map(([t, x]) => (t === EXT[otra][que]
      ? err('TR11', t, `Ubicar un ${que} está bien, pero en ${t} es ${otra} x el que llega a su ${que}; ahí ${fn} x vale ${ex(FN[fn](x))}.`)
      : t === EXT[fn][con] ? err('TR12', t, `En ${t} la gráfica sí llega a un extremo, pero vale ${ex(FN[fn](x))}: es el ${con}.`)
        : err('FUN-POSICION', t, `Buscar un cuarto de vuelta está bien, pero en ${t} ${fn} x vale ${ex(FN[fn](x))}, que no es su ${que}.`)));
    return {
      enunciado: ['La función y = ', vf(fn, `${fn} x`), ' recorre ⟨0; 2π].'], pregunta: [`¿En qué x alcanza su valor ${que}?`],
      datos: [D.altura, D.abierto], correcta: { clave: ok, texto: ok }, errores,
      solucion: [[`${fn === 'sen' ? 'La altura' : 'El avance'} es ${que === 'máximo' ? 'el mayor' : 'el menor'} cuando el punto está ${fn === 'sen' ? (que === 'máximo' ? 'arriba' : 'abajo') : (que === 'máximo' ? 'a la derecha' : 'a la izquierda')} del todo.`], [vf(fn, fn), `(${ok}) = ${que === 'máximo' ? '1' : '−1'}`]],
      _datos: { fn, que, x: { 'π/2': PI / 2, π: PI, '3π/2': 3 * PI / 2, '2π': DOSPI }[ok] },
    };
  }
  const DENTRO = ['−1/2', '√2/2', '−√3/2', '1', '−1', '0,4', '−0,9', '1/3'];
  const FUERA = [['√3', 'R'], ['3/2', 'R'], ['π/2', 'X'], ['−√2', 'R'], ['−5/4', 'R'], ['2', 'R'], ['π/3', 'X']];
  function posible(rng) {
    const fn = rng.elegir(['sen', 'cos']), ok = rng.elegir(DENTRO), malos = [];
    while (malos.length < 3) { const m = rng.elegir(FUERA); if (!malos.includes(m)) malos.push(m); }
    return {
      enunciado: ['Se tiene la función y = ', vf(fn, `${fn} x`), ', con x real.'], pregunta: ['¿Cuál de estos números puede ser uno de sus valores?'],
      datos: [D.altura, D.radio, D.raices], correcta: { clave: ok, texto: ok },
      errores: malos.map(([t, k]) => (k === 'X' ? err('FUN-X-Y', t, `${t} sí puede ser un giro x, pero como valor pasa de 1: ${fn} x nunca sale de −1 a 1.`)
        : err('FUN-RANGO-FUERA', t, `Es un número real, pero ${t} se sale del tramo de −1 a 1: el punto no se aparta más que el radio.`))),
      solucion: [[`${fn} x es una coordenada de un punto de la circunferencia de radio 1: queda entre −1 y 1.`], ['−1 ≤ ', vf(fn, `${fn} x`), ` ≤ 1; ${ok} cumple.`]],
      _datos: { fn, valor: ok },
    };
  }
  const KS = { '1/2': 0.5, '−1/2': -0.5, '√2/2': Math.SQRT2 / 2, '−√3/2': -Math.sqrt(3) / 2, '√3/2': Math.sqrt(3) / 2, '−√2/2': -Math.SQRT2 / 2 };
  const primera = (fn, k) => { const a = fn === 'sen' ? Math.asin(k) : Math.acos(k); const xs = fn === 'sen' ? [a < 0 ? PI - a : a, a < 0 ? DOSPI + a : PI - a] : [a, DOSPI - a]; return xs.sort((p, q) => p - q); };
  function cuentaCortes(fn, k, n) { let c = 0; for (const x0 of primera(fn, k)) for (let j = 0; x0 + j * DOSPI <= n * PI + 1e-9; j++) c++; return c; }
  function cortes(rng) {
    const fn = rng.elegir(['sen', 'cos']), kt = rng.elegir(Object.keys(KS)), n = rng.elegir([3, 4, 5]), k = KS[kt];
    const ok = cuentaCortes(fn, k, n), [p, q] = primera(fn, k).map(x => piQ(Math.round(x / PI * 12), 12));
    return {
      enunciado: ['Se dibuja la gráfica de y = ', vf(fn, `${fn} x`), ` de x = 0 a x = ${piQ(n)}, junto a la recta y = ${kt}.`], pregunta: ['¿Cuántas veces la corta?'],
      datos: [`En la primera vuelta, ${fn} x = ${kt} solo en x = ${p} y en x = ${q}.`, D.repite],
      correcta: { clave: String(ok), texto: String(ok) },
      errores: [
        err('TR22', '2', `Los dos cortes de la primera vuelta están bien, pero la gráfica sigue hasta ${piQ(n)} y repite lo que hizo.`),
        err('TR22', String(Math.floor(n / 2)), 'Contar vueltas está bien, pero en cada vuelta completa hay dos cortes, no uno.'),
        err('FUN-DOBLE', String(2 * n), `Dos cortes por vuelta está bien, pero ${piQ(n)} no son ${n} vueltas: cada vuelta mide 2π.`),
        err('FUN-BORDE-CORTE', String(ok + 1), `Repetir la primera vuelta está bien, pero el último corte que cuentas ya pasa de ${piQ(n)}.`),
      ],
      solucion: [['Se suma 2π a cada corte de la primera vuelta mientras no pase del tramo.'], [`${ok} cortes en [0; ${piQ(n)}]`]],
      _datos: { fn, k, n },
    };
  }

  // ===================== Idea 2: amplitud y línea media =====================
  const AS = [-5, -4, -3, -2, 2, 3, 4, 5, 6], DS = [-3, -2, -1, 1, 2, 3, 4];
  const exprAD = (A, fn, D) => `y = ${coef(A)}${fn} x${masD(D)}`;
  function amplitud(rng) {
    const A = rng.elegir(AS), Dd = rng.elegir(DS), fn = rng.elegir(['sen', 'cos']), a = Math.abs(A);
    return {
      enunciado: ['Se tiene la onda ', vf(fn, exprAD(A, fn, Dd)), '.'], pregunta: ['¿Cuál es su amplitud?'],
      // Lector en frío de la teoría (1 dic): «la amplitud es |A|» regalaba la respuesta; van la línea media y el rango.
      datos: ['En y = A sen x + D (o con cos x), la recta y = D es la línea media.', D.ampMax, D.rango], correcta: { clave: String(a), texto: String(a) },
      errores: [
        A < 0 ? err('FUN-AMP-SIGNO', ent(A), 'Tomar el número de adelante está bien, pero la amplitud es una distancia: no lleva el signo de A.') : null,
        err('FUN-SOLO-D', ent(Dd), `${ent(Dd)} es la línea media. La amplitud es lo que la onda sube sobre ella.`),
        err('TR19', ent(Dd + a), `${ent(Dd + a)} es el máximo. La amplitud se mide desde la línea media, no desde el eje.`),
        err('FUN-AMP-DOBLE', String(2 * a), `${2 * a} va del valle a la cresta. La amplitud es la mitad.`),
      ],
      solucion: [[`A = ${ent(A)}; la amplitud es su valor sin signo.`], [`|${ent(A)}| = ${a}`]],
      _datos: { A, D: Dd, fn },
    };
  }
  function extremoAD(rng) {
    const A = rng.elegir(AS), Dd = rng.elegir(DS), fn = rng.elegir(['sen', 'cos']), a = Math.abs(A), que = rng.elegir(['máximo', 'mínimo']);
    const ok = que === 'máximo' ? Dd + a : Dd - a, otro = que === 'máximo' ? Dd - a : Dd + a, signo = que === 'máximo' ? Dd + A : Dd - A;
    const w = (que === 'máximo') === (A > 0) ? 1 : -1;
    return {
      enunciado: ['Se tiene la onda ', vf(fn, exprAD(A, fn, Dd)), '.'], pregunta: [`¿Cuál es su valor ${que}?`],
      datos: [`${fn} x toma todos los valores de −1 a 1.`], correcta: { clave: ent(ok), texto: ent(ok) },
      errores: [
        err('FUN-MAX-MIN', ent(otro), `${ent(otro)} sí es un extremo de la onda, pero es el ${que === 'máximo' ? 'mínimo' : 'máximo'}.`),
        err('FUN-AMP-SIGNO', ent(signo), `Sumar A con la línea media está bien, pero el signo de A cambia qué valor de ${fn} x da el ${que}.`),
        err('TR19', String(a), `${a} es la amplitud. Falta contarla desde la línea media, y = ${ent(Dd)}.`),
        err('FUN-SOLO-D', ent(Dd), `${ent(Dd)} es la línea media; la onda ${que === 'máximo' ? 'sube' : 'baja'} ${a} más.`),
      ],
      solucion: [[`El ${que} llega cuando ${fn} x vale ${w}.`], [`${ent(A)} · ${w < 0 ? '(−1)' : '1'} ${Dd < 0 ? '−' : '+'} ${Math.abs(Dd)} = ${ent(ok)}`]],
      _datos: { A, D: Dd, fn, que },
    };
  }
  const exprDA = (Dd, A, fn) => `y = ${ent(Dd)} ${A < 0 ? '−' : '+'} ${Math.abs(A) === 1 ? '' : Math.abs(A) + ' '}${fn} x`;
  function modelo(rng) {
    const Dd = rng.elegir([-2, -1, 1, 2, 3, 4, 5]), A = rng.elegir([2, 3, 4, 5, 6]), fn = rng.elegir(['sen', 'cos']), m = Dd - A, M = Dd + A;
    return {
      enunciado: [`Una onda de la forma y = D + A ${fn} x, con A positiva, tiene su máximo en ${ent(M)} y su mínimo en ${ent(m)}.`], pregunta: ['¿Cuál es su ecuación?'],
      datos: [D.media, D.ampMax], correcta: { clave: exprDA(Dd, A, fn), texto: exprDA(Dd, A, fn) },
      errores: [
        err('FUN-PARAM-CRUDO', exprDA(m, M, fn), `Usar el mínimo y el máximo está bien, pero no van tal cual: esa onda subiría hasta ${ent(m + Math.abs(M))}.`),
        err('TR19', exprDA(Dd, M, fn), `La línea media está bien, pero ${ent(M)} es el máximo, no la amplitud: subiría hasta ${ent(Dd + Math.abs(M))}.`),
        err('FUN-D-MAX', exprDA(M, A, fn), `La amplitud está bien, pero la línea media es el promedio de los extremos: subiría hasta ${ent(M + A)}.`),
        err('FUN-CAMBIA-AD', exprDA(A, Dd, fn), `Los dos números están bien, pero cambiados: ${ent(A)} es la amplitud y ${ent(Dd)} la línea media.`),
        err('FUN-AMP-DOBLE', exprDA(Dd, 2 * A, fn), `La línea media está bien, pero ${2 * A} va del mínimo al máximo; la amplitud es la mitad.`),
        err('FUN-SUMA-EXT', exprDA(M + m, A, fn), `La amplitud está bien, pero la línea media es la mitad de ${ent(M)} + ${ent(m)}, no la suma.`),
      ],
      solucion: [['La línea media es el promedio de los extremos; la amplitud, lo que falta hasta el máximo.'], [`D = ${ent(Dd)}; A = ${A}`]],
      _datos: { M, m, fn },
    };
  }

  // ===================== Idea 3: el periodo =====================
  const fnB = (fn, p, q = 1) => (q === 1 && p !== 1 ? `${fn} ${bx(p, q)}` : `${fn}(${bx(p, q)})`);
  function periodo(rng) {
    const fn = rng.elegir(['sen', 'cos']), A = rng.elegir([1, 2, 3, 4, -2, -5]), [p, q] = rng.elegir([[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [1, 3], [1, 4]]);
    const ok = piQ(2 * q, p);
    return {
      enunciado: ['Se tiene la onda ', vf(fn, `y = ${coef(A)}${fnB(fn, p, q)}`), '.'], pregunta: ['¿Cuál es su periodo?'],
      datos: [D.T], correcta: { clave: ok, texto: ok },
      errores: [
        err('TR18', piQ(2 * p, q), `Usar 2π y B = ${qt(p, q)} está bien, pero B no multiplica al periodo: lo divide.`),
        err('PER-FIJO', '2π', `2π es el periodo de ${fn} x. Con B = ${qt(p, q)}, el ancho cambia.`),
        Math.abs(A) !== 1 ? err('PER-AMPLITUD', piQ(2, Math.abs(A)), `Dividir 2π está bien, pero entre B: el ${Math.abs(A)} de adelante cambia la altura.`) : null,
        err('PER-TAN', piQ(q, p), `Dividir entre B está bien, pero ${fn} x se repite cada 2π, no cada π.`),
      ],
      solucion: [[`Solo cuenta B = ${qt(p, q)}.`], [TT, ` = 2π ÷ ${qt(p, q)} = ${ok}`]],
      _datos: { fn, p, q, A },
    };
  }
  const CS = ['π/3', 'π/4', 'π/6', 'π/2'];
  function periodoFraccion(rng) {
    const fn = rng.elegir(['sen', 'cos']), A = rng.elegir([2, 3, 4, 5, -3, -4]), Dd = rng.elegir([1, 2, 3, -1, -2, -5]);
    const [p, q] = rng.elegir([[2, 3], [3, 2], [3, 4], [4, 3], [5, 2], [2, 5], [5, 3], [3, 5]]), C = rng.elegir(CS), sg = rng.elegir(['+', '−']), ok = piQ(2 * q, p);
    return {
      enunciado: ['Se tiene la onda ', vf(fn, `y = ${coef(A)}${fn}(${bx(p, q)} ${sg} ${C})${masD(Dd)}`), '.'], pregunta: ['¿Cuál es su periodo?'],
      datos: [D.T], correcta: { clave: ok, texto: ok },
      errores: [
        err('TR18', piQ(2 * p, q), 'Usar B está bien, pero el periodo es 2π dividido entre B, no multiplicado.'),
        err('FUN-B-ENTERO', piQ(2, p), `Dividir entre B está bien, pero B es ${qt(p, q)}, no ${p}: falta el ${q} de abajo.`),
        err('PER-AMPLITUD', piQ(2, Math.abs(A)), `Dividir 2π está bien, pero entre B: el ${Math.abs(A)} de adelante solo cambia la altura.`),
        err('PER-FIJO', '2π', 'Es cierto que C y D no cambian el periodo, pero B sí.'),
      ],
      solucion: [[`B = ${qt(p, q)}; A, C y D no cambian el periodo.`], [TT, ` = 2π ÷ ${qt(p, q)} = ${ok}`]],
      _datos: { fn, p, q },
    };
  }
  const SUMAS = [[2, 3], [4, 6], [3, 6], [2, 5], [6, 9], [4, 10], [3, 4], [6, 8], [2, 6], [4, 5], [6, 10], [3, 9]];
  function suma(rng) {
    const [m, n] = rng.elegir(SUMAS), [f1, f2] = rng.elegir([['sen', 'sen'], ['sen', 'cos'], ['cos', 'cos'], ['cos', 'sen']]), g = mcd(m, n), ok = piQ(2, g);
    return {
      enunciado: ['Se suman dos ondas: y = ', vf(f1, `${f1} ${m}x`), ' + ', vf(f2, `${f2} ${n}x`), '.'], pregunta: ['¿Cuál es el periodo de la suma?'],
      datos: [D.T, D.suma], correcta: { clave: ok, texto: ok },
      errores: [
        err('PER-MENOR', piQ(2, Math.max(m, n)), `En ${piQ(2, Math.max(m, n))} vuelve a empezar la onda más rápida, pero la otra todavía no.`),
        err('FUN-PER-MAYOR', piQ(2, Math.min(m, n)), 'Tomar el periodo más largo va bien encaminado, pero ahí la onda rápida no siempre completó vueltas enteras.'),
        err('PER-SUMA', piQ(2 * (m + n), m * n), 'Sumar los periodos no asegura que las dos ondas coincidan.'),
        err('FUN-SUMA-B', piQ(2, m + n), 'Sumar los B serviría si se sumaran ángulos dentro de una función, no dos ondas.'),
        g > 1 ? err('PER-FIJO', '2π', `2π es un periodo común, pero hay uno menor: ${ok}.`) : null,
      ],
      solucion: [[`Periodos ${piQ(2, m)} y ${piQ(2, n)}.`], [`${m / g} · ${piQ(2, m)} = ${n / g} · ${piQ(2, n)} = ${ok}`]],
      _datos: { m, n },
    };
  }

  // ===================== Idea 4: tangente y cotangente =====================
  function dominioTan(rng) {
    const fn = rng.elegir(['tan', 'cot']), esTan = fn === 'tan', k = rng.entero(-1, 3);
    const malo = esTan ? piQ(2 * k + 1, 2) : piQ(k, 1), otro = esTan ? piQ(k, 1) : piQ(2 * k + 1, 2);
    const v1 = piQ(4 * k + 1, 4), v2 = piQ(3 * k + 1, 3), w = x => exf(FN[fn](x));
    return {
      enunciado: ['Se tiene la función y = ', vf(fn, `${fn} x`), '.'], pregunta: ['¿Cuál de estos valores de x NO está en su dominio?'],
      datos: [D.tan, D.frac], correcta: { clave: malo, texto: malo },
      errores: [
        err('TR11', otro, `Buscar dónde se anula un denominador está bien, pero en ${otro} se anula el ${esTan ? 'seno' : 'coseno'}: ahí ${fn} x vale 0.`),
        err('FUN-DOM-VALOR', v1, `En ${v1} el denominador no se anula: ${fn} x vale ${w((4 * k + 1) * PI / 4)}.`),
        err('FUN-DOM-VALOR', v2, `En ${v2} el denominador no se anula: ${fn} x vale ${w((3 * k + 1) * PI / 3)}.`),
      ],
      solucion: [[`El denominador de ${fn} x es ${esTan ? 'cos x' : 'sen x'}.`], [esTan ? v('fc', 'cos') : v('fs', 'sen'), `(${malo}) = 0`]],
      _datos: { fn, k },
    };
  }
  function periodoTan(rng) {
    const fn = rng.elegir(['tan', 'cot']), [p, q] = rng.elegir([[2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3], [5, 1], [3, 4]]), A = rng.elegir([1, 2, 3, -2, 4]), Dd = rng.elegir([0, 1, -2, 3]);
    const C = rng.elegir(CS), ok = piQ(q, p);
    return {
      enunciado: ['Se tiene la función ', vf(fn, `y = ${coef(A)}${fn}(${bx(p, q)} + ${C})${masD(Dd)}`), '.'], pregunta: ['¿Cuál es su periodo?'],
      datos: [D.Ttan], correcta: { clave: ok, texto: ok },
      errores: [
        err('PER-TAN', piQ(2 * q, p), `Dividir entre B está bien, pero ${fn} x se repite cada π, no cada 2π.`),
        err('TR18', piQ(p, q), 'Usar π y B está bien, pero B divide al periodo, no lo multiplica.'),
        err('PER-FIJO', 'π', `π es el periodo de ${fn} x; con B = ${qt(p, q)} el ancho cambia.`),
        Math.abs(A) !== 1 ? err('PER-AMPLITUD', piQ(1, Math.abs(A)), `Dividir π está bien, pero entre B: el ${Math.abs(A)} solo estira en vertical.`) : null,
      ],
      solucion: [[`Solo cuenta B = ${qt(p, q)}.`], [TT, ` = π ÷ ${qt(p, q)} = ${ok}`]],
      _datos: { fn, p, q },
    };
  }
  function asintotaB(rng) {
    const [p, q] = rng.elegir([[2, 1], [4, 1], [1, 2], [2, 3]]), impar = rng.elegir([1, 3]);
    const malo = piQ(impar * q, 2 * p), cero = piQ(q, p), uno = piQ(q, 4 * p), t = x => exf(Math.tan(p / q * x));
    return {
      enunciado: ['Se tiene la función y = ', v('fs', q === 1 ? `tan ${bx(p, q)}` : `tan(${bx(p, q)})`), '.'], pregunta: ['¿Cuál de estos valores de x NO está en su dominio?'],
      datos: [D.dentro], correcta: { clave: malo, texto: malo },
      errores: [
        err('FUN-ASI-SIN-B', 'π/2', `π/2 es una asíntota de tan x, pero aquí la tangente es de ${bx(p, q)}: en π/2 vale ${t(PI / 2)}.`),
        err('TRPN-TAN-CERO', cero, `En ${cero} la tangente vale 0, y 0 sí es un valor: existe.`),
        err('FUN-DOM-VALOR', uno, `En ${uno}, lo de adentro vale π/4 y la tangente vale 1: existe.`),
      ],
      solucion: [[`Con x = ${malo}, lo de adentro vale ${piQ(impar, 2)}.`], ['Ahí la tangente no existe.']],
      _datos: { p, q, impar },
    };
  }

  // ===================== Idea 5: secante y cosecante =====================
  const SIRVEN = ['2', '−2', '3/2', '−√2', '−5/4', '√2', '1', '−1', '5/3'];
  const NOSIRVEN = [['1/2', 'SEC-RANGO-SENO'], ['−1/3', 'SEC-RANGO-SENO'], ['√3/2', 'SEC-RANGO-SENO'], ['0', 'FUN-REC-CERO'], ['−√2/2', 'SEC-RANGO-SENO'], ['2/3', 'SEC-RANGO-SENO']];
  function valorSec(rng) {
    const fn = rng.elegir(['sec', 'csc']), base = fn === 'sec' ? 'coseno' : 'seno', ok = rng.elegir(SIRVEN), malos = [];
    while (malos.length < 3) { const m = rng.elegir(NOSIRVEN); if (!malos.includes(m)) malos.push(m); }
    return {
      enunciado: ['Se tiene la función y = ', vf(fn, `${fn} x`), ', con x real.'], pregunta: ['¿Cuál de estos números puede ser uno de sus valores?'],
      datos: [D.rec, D.rango], correcta: { clave: ok, texto: ok },
      errores: malos.map(([t, e]) => (e === 'FUN-REC-CERO' ? err(e, t, `Pensar en 1 entre el ${base} está bien, pero 1 entre un número nunca da 0.`)
        : err(e, t, `${t} sí puede ser un valor del ${base}, pero ${fn} x es 1 entre él: nunca queda entre −1 y 1.`))),
      solucion: [[`El ${base} queda entre −1 y 1; su recíproco, de 1 para arriba o de −1 para abajo.`], ['|', vf(fn, `${fn} x`), `| ≥ 1; ${ok} cumple.`]],
      _datos: { fn, valor: ok },
    };
  }
  const Rsec = (lo, hi) => `⟨−∞; ${ent(lo)}] ∪ [${ent(hi)}; +∞⟩`;
  function rangoSec(rng) {
    const fn = rng.elegir(['sec', 'csc']), A = rng.elegir([1, 2, 3, 4, -2, -3]), Dd = rng.elegir([0, 1, 2, -1, -3, 4]), a = Math.abs(A);
    return {
      enunciado: ['Se tiene la función ', vf(fn, `y = ${coef(A)}${fn} x${masD(Dd)}`), '.'], pregunta: ['¿Cuál es su rango?'],
      datos: [D.secR], correcta: { clave: Rsec(Dd - a, Dd + a), texto: Rsec(Dd - a, Dd + a) },
      errores: [
        err('SEC-RANGO-SENO', `[${ent(Dd - a)}; ${ent(Dd + a)}]`, `Los bordes están bien, pero ese tramo es la franja vacía: ${fn} x vive fuera de ella.`),
        err('SEC-TODO', 'ℝ', `Es cierto que ${fn} x crece sin tope, pero la franja del medio queda vacía.`),
        Dd ? err('SEC-SIN-D', Rsec(-a, a), `La forma está bien, pero falta mover todo ${Math.abs(Dd)} hacia ${Dd > 0 ? 'arriba' : 'abajo'}.`) : null,
        a !== 1 ? err('SEC-SIN-A', Rsec(Dd - 1, Dd + 1), `Mover con D está bien, pero las copas empiezan en ±${a}: A estira la gráfica.`) : null,
        err('FUN-RESTA-D', Rsec(-Dd - a, -Dd + a), 'Estirar con A está bien, pero D se suma, no se resta.'),
      ],
      solucion: [[`Bordes de la franja vacía, con ${fn} x = −1 y con ${fn} x = 1:`], [`${ent(Dd)} − ${a} = ${ent(Dd - a)}; ${ent(Dd)} + ${a} = ${ent(Dd + a)}`]],
      _datos: { fn, A, D: Dd },
    };
  }
  const FRAC = { '1 − sen x': 'π/2 + 2kπ', '1 + sen x': '3π/2 + 2kπ', '1 − cos x': '2kπ', '1 + cos x': 'π + 2kπ' };
  function dominioFrac(rng) {
    const den = rng.elegir(Object.keys(FRAC)), k = rng.elegir([1, 2, 3, 4, 5]), ok = `x = ${FRAC[den]}`, esSen = den.includes('sen');
    const otroSigno = den.replace(/[−+]/, s => (s === '−' ? '+' : '−')), otraFn = den.replace(esSen ? 'sen' : 'cos', esSen ? 'cos' : 'sen');
    return {
      enunciado: [`Se tiene la función y = ${k}/(${den}); k es un número entero.`], pregunta: ['¿Qué valores de x quedan fuera de su dominio?'],
      datos: [D.frac, D.senV, D.cosV], correcta: { clave: ok, texto: ok },
      errores: [
        err('TR12', `x = ${FRAC[otroSigno]}`, `Igualar el denominador a 0 está bien, pero esos x anulan ${otroSigno}: el signo cambia el valor que hace falta.`),
        err('TR11', `x = ${FRAC[otraFn]}`, `La cuenta del signo está bien, pero esos x anulan ${otraFn}: cambiaste la función.`),
        err('FUN-DOM-AMBOS', esSen ? 'x = π/2 + kπ' : 'x = kπ', `En esos x, ${esSen ? 'el seno' : 'el coseno'} vale 1 o −1; ${den} solo se anula con uno de los dos.`),
      ],
      solucion: [[`El denominador vale 0 cuando ${esSen ? 'sen' : 'cos'} x vale ${den.includes('−') ? '1' : '−1'}.`], [`${den} = 0`]],
      _datos: { den },
    };
  }

  // ===================== Idea 6: el rango en un tramo =====================
  const CRIT = { sen: k => PI / 2 + k * PI, cos: k => k * PI };
  function extremos(fn, a, b) {
    const xs = [a, b]; for (let k = -2; k <= 8; k++) { const c = CRIT[fn](k); if (c > a + 1e-9 && c < b - 1e-9) xs.push(c); }
    const vs = xs.map(FN[fn]); return [Math.min(...vs), Math.max(...vs)];
  }
  const TRAMOS = [[30, 120], [45, 225], [60, 150], [120, 300], [210, 330], [0, 135], [150, 270], [240, 360], [30, 210], [90, 240], [300, 420], [45, 135], [135, 315], [180, 300]];
  const cerrado = (m, M) => `[${qExacto(m)}; ${qExacto(M)}]`;
  function tramo(rng) {
    const fn = rng.elegir(['sen', 'cos']), [a, b] = rng.elegir(TRAMOS), A = rad(a), B = rad(b), F = FN[fn];
    const [m, M] = extremos(fn, A, B), ok = cerrado(m, M), otra = fn === 'sen' ? 'cos' : 'sen', [m2, M2] = extremos(otra, A, B);
    return {
      enunciado: [`El giro x va de ${piG(a)} a ${piG(b)}.`], pregunta: ['¿Entre qué valores está ', vf(fn, `${fn} x`), '?'],
      datos: [`${fn} x vale ${ex(F(A))} en ${piG(a)} y ${ex(F(B))} en ${piG(b)}.`, fn === 'sen' ? 'El seno tiene su cresta en π/2 y su valle en 3π/2, en cada vuelta.' : 'El coseno tiene su cresta en 0 y su valle en π, en cada vuelta.'],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('FUN-BORDES', cerrado(Math.min(F(A), F(B)), Math.max(F(A), F(B))), 'Mirar los bordes está bien, pero dentro del tramo hay una cresta o un valle.'),
        err('TRCT-RANGO', '[−1; 1]', `[−1; 1] es el rango de toda la vuelta; en este tramo ${fn} x no recorre todos esos valores.`),
        err('TR11', cerrado(m2, M2), `Buscar bordes y crestas está bien, pero esos son los valores de ${otra} x.`),
        err('FUN-ABIERTO', `⟨${qExacto(m)}; ${qExacto(M)}⟩`, 'Los extremos están bien, pero sí se alcanzan: el tramo incluye sus bordes.'),
        err('FUN-UN-LADO', M < 1 - 1e-9 ? cerrado(m, 1) : cerrado(-1, M), 'Mirar adentro del tramo está bien, pero ese extremo de la vuelta no cae dentro del tramo.'),
        err('FUN-DESDE-CERO', cerrado(Math.min(0, m), M), 'El tramo no empieza en x = 0: hay que mirar su borde de inicio.'),
      ],
      solucion: [['Se comparan los valores en los bordes con los de las crestas y valles que caen dentro.'], [vf(fn, `${fn} x`), ` en ${ok}`]],
      _datos: { fn, a, b },
    };
  }
  function tramoAD(rng) {
    const fn = rng.elegir(['sen', 'cos']), [a, b] = rng.elegir(TRAMOS), A = rad(a), B = rad(b), k = rng.elegir([2, 3, 4, -2, -3, -4]), Dd = rng.elegir([1, 2, 3, -1, 5]);
    const [m, M] = extremos(fn, A, B), g = u => k * u + Dd, lo = Math.min(g(m), g(M)), hi = Math.max(g(m), g(M));
    const ok = cerrado(lo, hi);
    if (/null/.test(ok)) return null;
    return {
      enunciado: [`El giro x va de ${piG(a)} a ${piG(b)}.`], pregunta: ['¿Entre qué valores está ', vf(fn, `y = ${coef(k)}${fn} x${masD(Dd)}`), '?'],
      datos: [`En ese tramo, ${fn} x va de ${qExacto(m)} a ${qExacto(M)}.`, D.invierte], correcta: { clave: ok, texto: ok },
      errores: [
        k < 0 ? err('TRCT-INVIERTE', `[${qExacto(g(m))}; ${qExacto(g(M))}]`, `Hacer la cuenta con los extremos está bien, pero con ${ent(k)}, negativo, el orden se invierte.`) : null,
        err('TRCT-RANGO', `[${ent(Dd - Math.abs(k))}; ${ent(Dd + Math.abs(k))}]`, `Ese es el rango si x da toda la vuelta; en el tramo, ${fn} x no va de −1 a 1.`),
        err('SEC-SIN-D', cerrado(Math.min(k * m, k * M), Math.max(k * m, k * M)), `Multiplicar los extremos por ${ent(k)} está bien, pero falta sumar ${ent(Dd)}.`),
        err('FUN-SOLO-BASE', cerrado(m, M), `Ese es el tramo de ${fn} x. Falta la cuenta de la expresión.`),
      ],
      solucion: [[`${fn} x va de ${qExacto(m)} a ${qExacto(M)}; se hace la cuenta con cada extremo${k < 0 ? ' y se ordena' : ''}.`], [`y en ${ok}`]],
      _datos: { fn, a, b, k, D: Dd },
    };
  }
  function cuadDe(p, q) { const fu = u => u * u + p * u + q, u0 = -p / 2, vs = [fu(-1), fu(1)].concat(Math.abs(u0) <= 1 ? [fu(u0)] : []); return { fu, m: Math.min(...vs), M: Math.max(...vs) }; }
  function cuadratica(rng) {
    const fn = rng.elegir(['sen', 'cos']), p = rng.elegir([-2, -1, 1, 2]), q = rng.elegir([-2, -1, 0, 1, 2, 3]), { fu, m, M } = cuadDe(p, q);
    const ok = `[${qExacto(m)}; ${qExacto(M)}]`, cero = [fu(0), fu(1)].concat(-p / 2 >= 0 && -p / 2 <= 1 ? [fu(-p / 2)] : []);
    const expr = `y = ${fn}² x${p < 0 ? ' − ' : ' + '}${Math.abs(p) === 1 ? '' : Math.abs(p) + ' '}${fn} x${masD(q)}`;
    return {
      enunciado: ['Se tiene la función ', vf(fn, expr), ', con x real.'], pregunta: ['¿Entre qué valores está y?'],
      datos: [`u = ${fn} x toma todos los valores de −1 a 1.`, `La parábola y = u² ${p < 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}u${masD(q)} tiene su vértice en u = ${qt(-p, 2)}.`],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('FUN-BORDES', `[${qExacto(Math.min(fu(-1), fu(1)))}; ${qExacto(Math.max(fu(-1), fu(1)))}]`, 'Evaluar en u = −1 y u = 1 está bien, pero el vértice cae entre ellos.'),
        err('FUN-SIN-TOPE', `[${qExacto(m)}; +∞⟩`, 'El mínimo en el vértice está bien, pero u no pasa de 1 ni baja de −1.'),
        err('FUN-DESDE-CERO', `[${qExacto(Math.min(...cero))}; ${qExacto(Math.max(...cero))}]`, `Acotar u está bien, pero ${fn} x también es negativo: u va de −1 a 1.`),
        err('FUN-SOLO-BASE', '[−1; 1]', `[−1; 1] es lo que toma u = ${fn} x; falta llevarlo a la parábola.`),
        q ? err('FUN-SIN-Q', `[${qExacto(m - q)}; ${qExacto(M - q)}]`, `Acotar u² ${p < 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}u está bien, pero falta sumar ${ent(q)} a los dos extremos.`) : null,
        q ? err('FUN-SIN-Q', `[${qExacto(m - q)}; +∞⟩`, `Falta sumar ${ent(q)}, y además u no pasa de 1: la parábola no sube sin tope.`) : null,
        err('FUN-MIN-CERO', `[${qExacto(q)}; ${qExacto(M)}]`, `El máximo está bien, pero el mínimo no está en u = 0, sino en el vértice, u = ${qt(-p, 2)}.`),
      ],
      solucion: [[`Con u de −1 a 1, el vértice u = ${qt(-p, 2)} da el mínimo; el máximo está en el borde más lejano.`], [`y en ${ok}`]],
      _datos: { fn, p, q },
    };
  }

  const CONSTRUIR = { extremo, posible, cortes, amplitud, 'extremo-ad': extremoAD, modelo, periodo, 'periodo-fraccion': periodoFraccion, suma,
    'dominio-tan': dominioTan, 'periodo-tan': periodoTan, 'asintota-b': asintotaB, 'valor-sec': valorSec, 'rango-sec': rangoSec, 'dominio-frac': dominioFrac,
    tramo, 'tramo-ad': tramoAD, cuadratica };
  const TIPOS_POR_IDEA = {
    'altura-desenrollada': ['extremo', 'posible', 'cortes'],
    'amplitud-periodo': ['amplitud', 'extremo-ad', 'modelo'],
    'periodo-general': ['periodo', 'periodo-fraccion', 'suma'],
    'tangente-ramas': ['dominio-tan', 'periodo-tan', 'asintota-b'],
    'secante-copas': ['valor-sec', 'rango-sec', 'dominio-frac'],
    'rango-tramo': ['tramo', 'tramo-ad', 'cuadratica'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las seis ideas.
  const PAPEL = { 'papel-1': 'extremo', 'papel-2': 'amplitud', 'papel-3': 'periodo', 'papel-4': 'dominio-tan', 'papel-5': 'rango-sec',
    'papel-6': 'tramo', 'papel-7': 'suma', 'papel-8': 'cuadratica' };

  // Distancia entre dos textos partidos en números, letras y signos (la misma idea que nucleo/probar-generador.js).
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function central(textos) { const sc = textos.map(a => textos.reduce((t, b) => t + distancia(a, b), 0)), m = Math.min(...sc); return sc.filter(x => x === m).length === 1 && sc[0] === m; }
  function elegir(ok, errores) {
    const unicos = []; for (const e of errores) if (!unicos.some(u => u.clave === e.clave || u.texto === e.texto)) unicos.push(e);
    if (unicos.length <= 3) return unicos;
    for (const k of [Math.min(4, unicos.length), 3]) {
      const combos = [], rec = (i, act) => { if (act.length === k) { combos.push(act); return; } for (let j = i; j < unicos.length; j++) rec(j + 1, act.concat([unicos[j]])); };
      rec(0, []);
      const bueno = combos.find(c => !central([ok, ...c.map(e => e.texto)]));
      if (bueno) return bueno;
    }
    return unicos.slice(0, 4);
  }

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (!pr) continue;
      const errores = pr.errores.filter(e => e && e.clave !== pr.correcta.clave && e.texto !== pr.correcta.texto);
      for (let i = errores.length - 1; i > 0; i--) { const j = rng.entero(0, i); [errores[i], errores[j]] = [errores[j], errores[i]]; }
      // De los distractores, cuatro que no dejen a la correcta como la «central» (la que más se parece a las demás).
      const elegidos = elegir(pr.correcta.texto, errores);
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: pr.correcta, errores: elegidos, rng, total: Math.min(5, elegidos.length + 1) }); } catch (e) { continue; }
      if (alternativas.length < 4) continue;
      const usadas = new Set();
      for (const linea of [pr.enunciado, pr.pregunta, ...pr.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
      return {
        id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta.clave, unidad: '' },
        _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, pr._datos),
      };
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con alternativas distintas`);
  }

  return { id: ID, titulo: 'Funciones trigonométricas', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
