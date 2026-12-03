/*
 * Generador «trig-ecuaciones»: la práctica de las seis ideas de trigonometria.ecuaciones-trigonometricas
 * (contenido/teoria/trigonometria/ecuaciones-trigonometricas.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['trig-ecuaciones']) y en Node (require). No usa ningún motor: las
 * soluciones salen de Math y de la regla de cada función. Rehecho en la Etapa 13 (3 dic 2026; propuesta
 * docs/etapa13/propuesta-trigonometria.md, decisión 7): salen los tipos viejos que pedían identidades que la unidad no
 * enseña (suma a producto, degradar, tangente de la suma, coseno triple, la temperatura con dos ondas).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las seis ideas con el mismo peso.
 *   cortes-recta      par-sen (1) los giros de sen x = u · cuantas-sen (2) a sen x + b = c · suma-sen (3) la suma de la vuelta
 *   coseno-tangente   par-cos (1) · par-tan (2) · dos-cond (3) sen x = u₁ y cos x = u₂ a la vez
 *   solucion-general  familia (1) en grados · es-sol (2) cuál ángulo es solución · general-rad (3) a fn x + b = 0, radianes
 *   extremos          contar (1) cuántas en un intervalo · suma-tramo (2) la suma en [0; 2π⟩ o [0; 4π⟩ · nesima (3)
 *   argumento         fam-arg (1) fn(nx) = u · cuantas-arg (2) · suma-arg (3)
 *   factorizar        producto (1) · cuadratica (2) cuántas · identidad (3) la suma, con sen²x + cos²x = 1
 *
 * Colores (cabecera de la teoría): x carmín (x, h); sen y tan naranja (fv, o); cos turquesa (fh, i). Datos (punto 13): la
 * regla de cada función, los notables y la identidad que se usa; nunca el valor pedido.
 * Errores: TR12, TR21 y TR22 (parciales, docs/investigacion/trigonometria-ideas-erroneas.md; TR22 por BT16); los ECU-*,
 * DESP, BORD y PROD son hipótesis de la propuesta (decisión 8). Cada explicación empieza por lo que el alumno hizo bien.
 * Los ítems tri-26 y tri-27 de la prueba del curso no salen aquí: sen x · (2 cos x + √3) = 0 y cos x · (2 sen x − √2) = 0
 * no están en la lista de productos, ni la suma de tan x = −√3/3 o √3 en la de sumas.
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
  const ID = 'trig-ecuaciones';
  const TRI = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v, f = (x, d = 2) => P.formatear(x, d);
  const PI = Math.PI, rad = g => g * PI / 180, deg = r => r * 180 / PI;
  const red = a => Math.round(a * 1e6) / 1e6;
  const m360 = g => red(((g % 360) + 360) % 360);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const GR = g => `${String(red(g)).replace('-', '−').replace('.', ',')}°`;
  function piQ(k, d = 1) { if (d < 0) { k = -k; d = -d; } const g = mcd(k, d) || 1; k /= g; d /= g; if (!k) return '0'; return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`; }
  const piG = g => piQ(Math.round(g * 2), 360);
  const yLista = xs => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2']];
  const ex = x => { const e = EXA.find(([n]) => Math.abs(Math.abs(x) - n) < 1e-9); return e ? (x < -1e-9 ? '−' : '') + e[1] : f(x); };
  const U = { '0': 0, '1/2': 0.5, '−1/2': -0.5, '√2/2': Math.SQRT2 / 2, '−√2/2': -Math.SQRT2 / 2, '√3/2': Math.sqrt(3) / 2, '−√3/2': -Math.sqrt(3) / 2,
    '1': 1, '−1': -1, '√3': Math.sqrt(3), '−√3': -Math.sqrt(3), '√3/3': Math.sqrt(3) / 3, '−√3/3': -Math.sqrt(3) / 3 };
  const FN = { sen: g => Math.sin(rad(g)), cos: g => Math.cos(rad(g)), tan: g => Math.tan(rad(g)) };
  const NOMF = { sen: 'seno', cos: 'coseno', tan: 'tangente' };
  const ARC = {
    sen: x => (Math.abs(x) <= 1 + 1e-12 ? red(deg(Math.asin(Math.max(-1, Math.min(1, x))))) : NaN),
    cos: x => (Math.abs(x) <= 1 + 1e-12 ? red(deg(Math.acos(Math.max(-1, Math.min(1, x))))) : NaN),
    tan: x => red(deg(Math.atan(x))),
  };
  function vuelta(fn, x) {
    const a = ARC[fn](x);
    if (!Number.isFinite(a)) return [];
    const c = fn === 'sen' ? [a, 180 - a] : fn === 'cos' ? [a, 360 - a] : [a, a + 180];
    return [...new Set(c.map(m360))].sort((p, q) => p - q);
  }
  function enTramo(fn, x, lo, hi, abLo = false, abHi = false) {
    const out = new Set();
    for (const s of vuelta(fn, x)) for (let q = -8; q <= 8; q++) {
      const t = red(s + 360 * q);
      if ((abLo ? t > lo + 1e-9 : t >= lo - 1e-9) && (abHi ? t < hi - 1e-9 : t <= hi + 1e-9)) out.add(t);
    }
    return [...out].sort((p, q) => p - q);
  }
  const suma = xs => xs.reduce((p, q) => p + q, 0);
  const par = xs => yLista(xs.map(GR));
  const VARS = { x: { nombre: 'el ángulo que se busca', color: 'h' }, fv: { nombre: 'el valor de sen o tan', color: 'o' }, fh: { nombre: 'el valor de cos', color: 'i' } };
  const X = v('x', 'x');
  const dF = fn => v(fn === 'cos' ? 'fh' : 'fv', fn);
  const HIP = { respaldo: 'hipotesis', fuente: null };
  const PAR = { respaldo: 'parcial', fuente: TRI };
  const err = (id, texto, explicacion) => (texto === null || texto === undefined ? null
    : Object.assign({ id, clave: String(texto), texto: String(texto), explicacion }, /^TR\d/.test(id) ? PAR : HIP));
  const R = (texto, extra = {}) => Object.assign({ correcta: { clave: texto, texto } }, extra);

  // ---- Datos (una línea cada uno; herramientas, no el paso hecho) ----
  const D = {
    nS: 'sen 30° = 1/2; sen 45° = √2/2; sen 60° = √3/2; sen 90° = 1.',
    nC: 'cos 30° = √3/2; cos 45° = √2/2; cos 60° = 1/2; cos 90° = 0.',
    nT: 'tan 30° = √3/3; tan 45° = 1; tan 60° = √3.',
    nSr: 'sen(π/6) = 1/2; sen(π/4) = √2/2; sen(π/3) = √3/2.',
    nCr: 'cos(π/6) = √3/2; cos(π/4) = √2/2; cos(π/3) = 1/2.',
    nTr: 'tan(π/6) = √3/3; tan(π/4) = 1; tan(π/3) = √3.',
    arcS: 'arcsen u es el ángulo entre −90° y 90° cuyo seno es u.',
    arcC: 'arccos u es el ángulo entre 0° y 180° cuyo coseno es u.',
    arcT: 'arctan u es el ángulo mayor que −90° y menor que 90° cuya tangente es u.',
    signo: 'sen(−x) = −sen x; tan(−x) = −tan x; cos(180° − x) = −cos x.',
    espS: 'sen(180° − x) = sen x.', espC: 'cos(360° − x) = cos x.', medT: 'tan(x + 180°) = tan x.',
    rango: 'sen x y cos x siempre están entre −1 y 1.',
    senG: 'sen x = u: x = 180°k + (−1)ᵏα, con α = arcsen u.', cosG: 'cos x = u: x = 360°k ± α, con α = arccos u.', tanG: 'tan x = u: x = 180°k + α, con α = arctan u.',
    senR: 'sen x = u: x = kπ + (−1)ᵏα, con α = arcsen u.', cosR: 'cos x = u: x = 2kπ ± α, con α = arccos u.', tanR: 'tan x = u: x = kπ + α, con α = arctan u.',
    k: 'k es un entero: …, −2, −1, 0, 1, 2, …',
    iv: '[a; b] incluye a y b; ⟨a; b⟩ no incluye ninguno; [a; b⟩ incluye a y no b.',
    prod: 'Si A · B = 0, entonces A = 0 o B = 0.',
    pit: 'sen²x + cos²x = 1.',
    t: 'Con t = sen x (o t = cos x), la ecuación queda en t.',
    tanDef: 'tan x = sen x / cos x, y no existe si cos x = 0.',
  };
  const gen = fn => ({ sen: D.senG, cos: D.cosG, tan: D.tanG })[fn];
  const genR = fn => ({ sen: D.senR, cos: D.cosR, tan: D.tanR })[fn];
  const nota = fn => ({ sen: D.nS, cos: D.nC, tan: D.nT })[fn];
  const notaR = fn => ({ sen: D.nSr, cos: D.nCr, tan: D.nTr })[fn];

  // ===================== Idea 1: seno en una vuelta =====================
  const SEN_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2'];
  function parSen(rng) {
    const ut = rng.elegir(SEN_U), u = U[ut], s = vuelta('sen', u), a = ARC.sen(u);
    return R(par(s), {
      enunciado: ['La válvula de una rueda de radio 1 está a la altura sen x.'], pregunta: ['¿Qué ángulos de [0°; 360°⟩ cumplen ', dF('sen'), ' ', X, ' = ', v('fv', ut), '?'],
      datos: [D.nS, D.arcS, D.signo],
      errores: [err('TR12', par(vuelta('sen', -u)), 'Los dos espejos están bien elegidos, pero tienen el signo cambiado.'),
        err('TR22', `Solo ${GR(s[0])}`, `${GR(s[0])} cumple, pero la rueda vuelve a esa altura en ${GR(s[1])}.`),
        err('ECU-PATRON', par([a, -a].map(m360).sort((p, q) => p - q)), 'El primer giro está bien, pero 360° − α es la regla del coseno.'),
        err('ECU-FUERA', a < 0 ? yLista([GR(a), GR(180 - a)]) : null, `${GR(a)} cumple, pero no está en la vuelta: ahí es ${GR(a + 360)}.`)],
      solucion: [[`α = arcsen(${ut}) = ${GR(a)}; los giros de la vuelta son 180° − α y α${a < 0 ? ' + 360°' : ''}.`], [X, ` = ${yLista(s.map(GR)).replace(' y ', ' o ')}`]],
      _datos: { fn: 'sen', u, lo: 0, hi: 360, abHi: true },
    });
  }
  const CUANT = [[2, 1, 2], [2, -1, 0], [3, 3, 0], [4, 2, 4], [2, 3, 2], [3, -1, 2], [2, 2, 3], [5, 2, -3], [4, -1, 3], [2, 1, -3], [3, 2, 7], [2, -1, 3], [4, 1, 9], [6, 1, 4]];
  function cuantasSen(rng) {
    const [a, b, c] = rng.elegir(CUANT), u = (c - b) / a, n = vuelta('sen', u).length;
    const nom = ['Ninguna', 'Una', 'Dos'][n];
    return R(nom, {
      enunciado: [`Ecuación: ${a} sen x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c < 0 ? '−' + -c : c}.`],
      pregunta: ['¿Cuántas soluciones tiene en [0°; 360°⟩?'],
      datos: [D.rango, 'sen 90° = 1 y sen 270° = −1.'],
      errores: [err('ECU-RANGO', n ? 'Ninguna' : null, `Despejar está bien: el seno queda en ${f(u)}, que está entre −1 y 1.`),
        err('ECU-SIEMPRE-DOS', n !== 2 ? 'Dos' : null, n === 1 ? 'Con un seno de 1 o −1 los dos giros se juntan en uno.' : 'Dos habría si el seno estuviera entre −1 y 1.'),
        err(n === 2 ? 'TR22' : 'ECU-RANGO', n !== 1 ? 'Una' : null, n === 2 ? 'Una es la de la calculadora; la vuelta tiene dos.' : 'Ese seno se sale de [−1; 1]: no hay ningún giro.'),
        err('ECU-INFINITAS', 'Infinitas', 'Infinitas serían con todas las vueltas; aquí se pide una sola.')],
      solucion: [[`Se despeja: sen x = ${f(u)}.`], [n === 0 ? 'Fuera de [−1; 1]: ninguna.' : n === 1 ? 'Es 1 o −1: un solo giro.' : 'Está entre −1 y 1: dos giros.']],
      _datos: { a, b, c },
    });
  }
  function sumaSen(rng) {
    const a = rng.elegir([4, 6]), ut = rng.elegir(SEN_U), u = U[ut], s = vuelta('sen', u), al = ARC.sen(u);
    const k = a / 2, num = ut.replace('−', '').replace('/2', ''), bT = num === '1' ? `${k}` : `${k}${num}`;
    const sg = vuelta('sen', -u), cosP = [m360(al), m360(-al)];
    return R(GR(suma(s)), {
      enunciado: [`${a} `, dF('sen'), ' ', X, u > 0 ? ` − ${bT}` : ` + ${bT}`, ' = 0.'], pregunta: ['¿Cuánto suman sus soluciones en [0°; 360°⟩?'],
      datos: [D.nS, D.arcS, D.signo],
      errores: [err('TR12', GR(suma(sg)), 'Despejar y sumar está bien, pero con el signo cambiado.'),
        err('TR22', GR(s[0]), 'Esa es una solución; falta la otra.'),
        err('ECU-PATRON', GR(suma(cosP)), 'Despejar está bien, pero α y 360° − α es la regla del coseno.')],
      solucion: [[`sen x = ${ut}: ${par(s)}.`], [`${GR(s[0])} + ${GR(s[1])} = `, v('x', GR(suma(s)))]],
      _datos: { fn: 'sen', u, lo: 0, hi: 360, abHi: true, pide: 'suma' },
    });
  }

  // ===================== Idea 2: coseno y tangente =====================
  const COS_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2'];
  const TAN_U = ['√3/3', '−√3/3', '1', '−1', '√3', '−√3'];
  function parCos(rng) {
    const ut = rng.elegir(COS_U), u = U[ut], s = vuelta('cos', u), a = ARC.cos(u);
    return R(par(s), {
      enunciado: ['El avance de la válvula de una rueda de radio 1 es cos x.'], pregunta: ['¿Qué ángulos de [0°; 360°⟩ cumplen ', dF('cos'), ' ', X, ' = ', v('fh', ut), '?'],
      datos: [D.nC, D.arcC, D.espC],
      errores: [err('ECU-PATRON', par([a, 180 - a].map(m360).sort((p, q) => p - q)), `${GR(a)} está bien, pero 180° − α es el espejo del seno.`),
        err('ECU-PATRON', par([a, a + 180].map(m360).sort((p, q) => p - q)), `${GR(a)} está bien, pero sumar 180° es la regla de la tangente.`),
        err('TR12', par(vuelta('cos', -u)), 'Los dos espejos están bien elegidos, pero con el signo cambiado.'),
        err('TR22', `Solo ${GR(a)}`, `${GR(a)} cumple, pero su espejo de abajo, ${GR(360 - a)}, también.`)],
      solucion: [[`α = arccos(${ut}) = ${GR(a)}; el otro giro es 360° − α.`], [X, ` = ${yLista(s.map(GR)).replace(' y ', ' o ')}`]],
      _datos: { fn: 'cos', u, lo: 0, hi: 360, abHi: true },
    });
  }
  function parTan(rng) {
    const ut = rng.elegir(TAN_U), u = U[ut], s = vuelta('tan', u), a = ARC.tan(u);
    return R(par(s), {
      enunciado: ['Una lámpara de dos haces deja su mancha a tan x metros del centro de la pared.'], pregunta: ['¿Qué ángulos de [0°; 360°⟩ cumplen ', dF('tan'), ' ', X, ' = ', v('fv', ut), '?'],
      datos: [D.nT, D.arcT, 'tan(−x) = −tan x.'],
      errores: [err('ECU-PATRON', par([a, 180 - a].map(m360).sort((p, q) => p - q)), 'Buscar un segundo giro está bien, pero 180° − α es el espejo del seno.'),
        err('ECU-PATRON', par([a, -a].map(m360).sort((p, q) => p - q)), 'Buscar un segundo giro está bien, pero 360° − α es el espejo del coseno.'),
        err('TR22', `Solo ${GR(s[0])}`, 'Ese giro cumple, pero media vuelta después el otro haz deja la mancha en el mismo lugar.'),
        err('ECU-FUERA', a < 0 ? par([a, a + 180]) : null, `Sumar media vuelta está bien, pero ${GR(a)} no está en la vuelta.`)],
      solucion: [[`α = arctan(${ut}) = ${GR(a)}; el otro giro está media vuelta después.`], [X, ` = ${yLista(s.map(GR)).replace(' y ', ' o ')}`]],
      _datos: { fn: 'tan', u, lo: 0, hi: 360, abHi: true },
    });
  }
  const GIROS2 = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
  function dosCond(rng) {
    const g = rng.elegir(GIROS2), st = ex(FN.sen(g)), ct = ex(FN.cos(g));
    const sS = vuelta('sen', FN.sen(g)), sC = vuelta('cos', FN.cos(g)), oS = sS.find(t => t !== g), oC = sC.find(t => t !== g);
    return R(GR(g), {
      enunciado: ['Un ángulo ', X, ' de [0°; 360°⟩ cumple ', dF('sen'), ' ', X, ` = ${st} y también `, dF('cos'), ' ', X, ` = ${ct}.`], pregunta: ['¿Cuánto vale ', X, '?'],
      datos: [D.nS, D.nC, D.espS, D.espC],
      errores: [err('ECU-SIS-PRIMERA', GR(oS), `${GR(oS)} cumple la del seno, pero no la del coseno.`),
        err('ECU-SIS-PRIMERA', GR(oC), `${GR(oC)} cumple la del coseno, pero no la del seno.`),
        err('ECU-SIS-UNION', par([g, oS].sort((p, q) => p - q)), 'Listar los giros del seno está bien, pero solo sirve el común.'),
        err('ECU-SIS-VACIO', 'Ninguno', 'Las dos listas sí comparten un giro.')],
      solucion: [[`sen x da ${par(sS)}; cos x da ${par(sC)}.`], ['El común: ', X, ` = ${GR(g)}`]],
      _datos: { g },
    });
  }

  // ===================== Idea 3: solución general =====================
  const famG = (fn, a) => (fn === 'sen' ? `180°k + (−1)ᵏ · ${a < 0 ? `(${GR(a)})` : GR(a)}` : fn === 'cos' ? `360°k ± ${GR(Math.abs(a))}` : `180°k ${a < 0 ? '−' : '+'} ${GR(Math.abs(a))}`);
  const famR = (fn, a) => (fn === 'sen' ? `kπ + (−1)ᵏ${a < 0 ? `(${piG(a)})` : piG(a)}` : fn === 'cos' ? `2kπ ± ${piG(Math.abs(a))}` : `kπ ${a < 0 ? '−' : '+'} ${piG(Math.abs(a))}`);
  const GEN = [['sen', '1/2'], ['sen', '√3/2'], ['sen', '−√2/2'], ['cos', '√3/2'], ['cos', '−√2/2'], ['cos', '−1/2'], ['tan', '1'], ['tan', '−√3'], ['tan', '√3/3']];
  const OTRAS = { sen: ['cos', 'tan'], cos: ['sen', 'tan'], tan: ['sen', 'cos'] };
  function familia(rng) {
    const [fn, ut] = rng.elegir(GEN), a = ARC[fn](U[ut]);
    return R(famG(fn, a), {
      enunciado: ['Se piden todas las soluciones, de todas las vueltas.'], pregunta: ['¿Cuál es la solución general de ', dF(fn), ' ', X, ' = ', v(fn === 'cos' ? 'fh' : 'fv', ut), ', en grados? (k es entero)'],
      datos: [D.senG, D.cosG, D.tanG, nota(fn)],
      errores: [...OTRAS[fn].map(o => err('ECU-PATRON', famG(o, a), `El valor principal está bien, pero esa es la forma del ${NOMF[o]}.`)),
        err('TR22', fn === 'tan' ? `360°k ${a < 0 ? '−' : '+'} ${GR(Math.abs(a))}` : `360°k + ${GR(a)}`, fn === 'tan' ? 'Sumar vueltas está bien, pero la tangente se repite cada media vuelta.' : 'Esa familia está bien, pero falta la del espejo.')],
      solucion: [[`α = ${GR(a)}; se usa la forma del ${NOMF[fn]}.`], [X, ' = ', v('x', famG(fn, a))]],
      _datos: { fn, u: U[ut], forma: 'grados' },
    });
  }
  function esSol(rng) {
    const fn = rng.elegir(['sen', 'cos']), a = rng.elegir([30, 60]), ut = ex(FN[fn](a)), k = rng.elegir([-2, -1, 1, 2]);
    const buena = (fn === 'sen' ? rng.elegir([a, 180 - a]) : rng.elegir([a, -a])) + 360 * k;
    const malS = (fn === 'sen' ? -a : 180 - a) + 360 * k, malT = a + 180 + 360 * k, malV = 90 - a + 360 * k;
    return R(GR(buena), {
      enunciado: ['Se busca un ángulo de otra vuelta.'], pregunta: ['¿Cuál de estos ángulos es solución de ', dF(fn), ' ', X, ' = ', v(fn === 'cos' ? 'fh' : 'fv', ut), '?'],
      datos: [fn === 'sen' ? D.senG : D.cosG, nota(fn)],
      errores: [err('ECU-PATRON', GR(malS), `Sumar vueltas está bien, pero sale del espejo ${fn === 'sen' ? 'del coseno' : 'del seno'}.`),
        err('ECU-MEDIA-VUELTA', GR(malT), 'Partir del valor principal está bien, pero media vuelta cambia el signo.'),
        err('VALO', GR(malV), `Sumar vueltas está bien, pero ${GR(90 - a)} es el ángulo con ${fn === 'sen' ? 'coseno' : 'seno'} ${ut}.`)],
      solucion: [[`Quitando vueltas enteras queda un ángulo de la primera vuelta con ${NOMF[fn]} ${ut}.`], [`${fn} ${GR(buena)} = ${ut}`]],
      _datos: { fn, u: FN[fn](a), buena },
    });
  }
  const GENR = [['cos', '2', '+ √3', '−√3/2'], ['cos', '2', '− √2', '√2/2'], ['sen', '2', '+ 1', '−1/2'], ['sen', '2', '+ √2', '−√2/2'], ['tan', '3', '− √3', '√3/3'], ['tan', '1', '+ 1', '−1'], ['cos', '2', '+ 1', '−1/2'], ['sen', '2', '− √2', '√2/2']];
  function generalRad(rng) {
    const [fn, a, b, ut] = rng.elegir(GENR), al = ARC[fn](U[ut]);
    return R(famR(fn, al), {
      enunciado: [a === '1' ? '' : `${a} `, dF(fn), ' ', X, ` ${b} = 0.`], pregunta: ['¿Cuál es su solución general? (k es entero)'],
      datos: [D.senR, D.cosR, D.tanR, notaR(fn), fn === 'cos' ? 'arccos(−u) = π − arccos u.' : `arc${fn}(−u) = −arc${fn} u.`],
      errores: [...OTRAS[fn].map(o => err('ECU-PATRON', famR(o, al), `El valor principal, ${piG(al)}, está bien, pero esa es la forma del ${NOMF[o]}.`)),
        err('TR12', famR(fn, ARC[fn](-U[ut])), 'La forma es la correcta, pero con el signo cambiado.')],
      solucion: [[`Se despeja: ${fn} x = ${ut}; α = ${piG(al)}.`], [X, ' = ', v('x', famR(fn, al))]],
      _datos: { fn, u: U[ut], forma: 'radianes' },
    });
  }

  // ===================== Idea 4: un intervalo =====================
  const TRAMOS = [[0, 720, false, true], [-180, 180, false, false], [0, 540, false, false], [-360, 360, true, true], [0, 1080, false, true], [-90, 450, false, false], [180, 900, true, false]];
  const iv = (a, b, ab, bb) => `${ab ? '⟨' : '['}${GR(a)}; ${GR(b)}${bb ? '⟩' : ']'}`;
  const CUENTA_U = [['sen', '1/2'], ['sen', '−√3/2'], ['cos', '1/2'], ['cos', '−√2/2'], ['tan', '1'], ['tan', '−√3'], ['sen', '0'], ['cos', '1'], ['sen', '1'], ['cos', '−1']];
  function contar(rng) {
    for (let i = 0; i < 60; i++) {
      const [fn, ut] = rng.elegir(CUENTA_U), [a, b, ab, bb] = rng.elegir(TRAMOS), u = U[ut];
      const n = enTramo(fn, u, a, b, ab, bb).length, todo = enTramo(fn, u, a, b).length, nada = enTramo(fn, u, a, b, true, true).length;
      if (n === todo && n === nada) continue;
      return R(String(n), {
        enunciado: [dF(fn), ' ', X, ' = ', v(fn === 'cos' ? 'fh' : 'fv', ut), ` en ${iv(a, b, ab, bb)}.`], pregunta: ['¿Cuántas soluciones tiene?'],
        datos: [gen(fn), nota(fn), D.iv],
        errores: [err('BORD', String(n === todo ? nada : todo), 'Los valores de k están bien, pero los extremos entran o no según su signo.'),
          err('ECU-UNA-VUELTA', String(vuelta(fn, u).length), 'Esas son las de una vuelta; el intervalo es más largo.'),
          err('ECU-SIEMPRE-DOS', String(Math.round(2 * (b - a) / 360)), 'Suponer dos por vuelta no basta: hay que listarlas.')],
        solucion: [['Se dan valores enteros a k en cada familia y se guardan los del intervalo.'], [X, ` = ${yLista(enTramo(fn, u, a, b, ab, bb).map(GR))}`]],
        _datos: { fn, u, lo: a, hi: b, abLo: ab, abHi: bb, pide: 'cuantas' },
      });
    }
    return null;
  }
  // Sin tan x = ±√3/3 ni √3: la suma de esas es el ítem tri-27 de la prueba del curso.
  const SUMA_U = [['sen', '1/2'], ['sen', '−√2/2'], ['cos', '−1/2'], ['cos', '√3/2'], ['tan', '1'], ['tan', '−√3'], ['cos', '−√3/2'], ['sen', '√2/2']];
  function sumaTramo(rng) {
    const [fn, ut] = rng.elegir(SUMA_U), u = U[ut], hasta = rng.elegir([360, 720]);
    const s = enTramo(fn, u, 0, hasta, false, true), S = suma(s);
    return R(piG(S), {
      enunciado: [dF(fn), ' ', X, ' = ', v(fn === 'cos' ? 'fh' : 'fv', ut), ` en [0; ${hasta === 360 ? '2π' : '4π'}⟩.`], pregunta: ['¿Cuánto suman sus soluciones?'],
      datos: [genR(fn), notaR(fn), D.iv],
      errores: [err('ECU-UNA-VUELTA', hasta === 720 ? piG(suma(vuelta(fn, u))) : null, 'Esa es la suma de la primera vuelta; faltan las de la segunda.'),
        err('TR12', piG(suma(enTramo(fn, -u, 0, hasta, false, true))), 'Listar y sumar está bien, pero con el signo cambiado.'),
        err('TR22', piG(s[0]), 'Esa es solo la primera; se pide la suma de todas.')],
      solucion: [[`Las soluciones son ${yLista(s.map(piG))}.`], [s.map(piG).join(' + '), ' = ', v('x', piG(S))]],
      _datos: { fn, u, lo: 0, hi: hasta, abHi: true, pide: 'suma' },
    });
  }
  const NES = [['cos', '1/2'], ['cos', '−√3/2'], ['sen', '√2/2'], ['sen', '−1/2'], ['tan', '−1'], ['cos', '√2/2'], ['sen', '√3/2'], ['tan', '√3']];
  const ORD = { 2: 'segunda', 3: 'tercera', 4: 'cuarta' };
  function nesima(rng) {
    const [fn, ut] = rng.elegir(NES), u = U[ut], n = rng.elegir([2, 3, 4]);
    const pos = enTramo(fn, u, 0, 1800, true, false), ok = pos[n - 1];
    return R(GR(ok), {
      enunciado: ['Se ordenan las soluciones positivas de ', dF(fn), ' ', X, ' = ', v(fn === 'cos' ? 'fh' : 'fv', ut), ', de menor a mayor.'], pregunta: [`¿Cuál es la ${ORD[n]}?`],
      datos: [gen(fn), nota(fn), fn === 'cos' ? 'cos(180° − x) = −cos x.' : 'sen(−x) = −sen x; tan(−x) = −tan x.'],
      errores: [err('ECU-CUENTA', GR(pos[n - 2]), 'Ese es la anterior en la lista.'),
        err('ECU-CUENTA', GR(pos[n]), 'Ese es solución, pero viene después.'),
        err('TR22', fn === 'tan' ? null : GR(pos[0] + 360 * (n - 1)), 'Sumar vueltas está bien, pero se olvida la otra familia.'),
        err('ECU-CUENTA', GR(pos[0] + 360 * n), 'Ese cuenta vueltas, no soluciones en orden.')],
      solucion: [['Se listan las positivas con las dos familias, en orden.'], [`${pos.slice(0, n + 1).map(GR).join(', ')}…`]],
      _datos: { fn, u, n },
    });
  }

  // ===================== Idea 5: el ángulo de adentro =====================
  const fam5 = (fn, a, salto) => (fn === 'sen' ? `${GR(salto / 2)}k + (−1)ᵏ · ${GR(a)}` : fn === 'cos' ? `${GR(salto)}k ± ${GR(Math.abs(a))}` : `${GR(salto)}k ${a < 0 ? '−' : '+'} ${GR(Math.abs(a))}`);
  const ARGF = [['cos', 2, '1/2'], ['cos', 3, '−1/2'], ['tan', 2, '√3'], ['tan', 3, '1'], ['cos', 2, '√2/2'], ['tan', 2, '−√3/3'], ['sen', 2, '1/2'], ['sen', 3, '1/2'], ['cos', 4, '√3/2'], ['tan', 4, '−1']];
  function famArg(rng) {
    const [fn, n, ut] = rng.elegir(ARGF), a = ARC[fn](U[ut]), base = fn === 'tan' ? 180 : 360;
    const ok = fam5(fn, a / n, base / n);
    return R(ok, {
      enunciado: ['El seno, el coseno o la tangente recibe ', `${n}x.`], pregunta: ['¿Cuál es la solución general de ', dF(fn), ` ${n}x = `, v(fn === 'cos' ? 'fh' : 'fv', ut), ', en grados? (k es entero)'],
      datos: [gen(fn), nota(fn)],
      errores: [err('DESP', fam5(fn, a / n, base), `Dividir el ángulo entre ${n} está bien, pero el salto también se divide.`),
        err('ECU-SIN-DIVIDIR', fam5(fn, a, base), `Esa es la solución para ${n}x; falta dividir todo entre ${n}.`),
        err('DESP', fam5(fn, a, base / n), 'Dividir el salto está bien, pero también se divide el valor principal.'),
        err('ECU-MULTIPLICA', fam5(fn, a * n, base * n), 'Despejar está bien pensado, pero se divide, no se multiplica.')],
      solucion: [[`Para ${n}x, la forma de siempre; después se divide todo entre ${n}.`], [X, ' = ', v('x', ok)]],
      _datos: { fn, n, u: U[ut] },
    });
  }
  const conN = (fn, u, n) => enTramo(fn, u, 0, 360 * n, false, true).map(t => red(t / n));
  const CUANT5 = [['sen', 2, '√3/2'], ['cos', 3, '1/2'], ['sen', 3, '−1/2'], ['cos', 2, '−√2/2'], ['tan', 3, '√3'], ['sen', 4, '1/2'], ['cos', 4, '0'], ['sen', 2, '−1/2']];
  function cuantasArg(rng) {
    const [fn, n, ut] = rng.elegir(CUANT5), m = conN(fn, U[ut], n).length, una = vuelta(fn, U[ut]).length;
    return R(String(m), {
      enunciado: [dF(fn), ` ${n}x = `, v(fn === 'cos' ? 'fh' : 'fv', ut), '.'], pregunta: ['¿Cuántas soluciones tiene en [0°; 360°⟩?'],
      datos: [gen(fn), nota(fn)],
      errores: [err('DESP', String(una), `Esas son las de ${fn} x; con ${n}x el ángulo de adentro da ${n} vueltas.`),
        err('TR22', String(n), `Contar las ${n} vueltas está bien, pero en cada una hay ${una}.`),
        err('ECU-MULTIPLICA', String(2 * m), 'Multiplicar por las vueltas está bien; otra vez por 2 cuenta doble.')],
      solucion: [[`${n}x va de 0° a ${GR(360 * n)}: ${n} vueltas con ${una} soluciones cada una.`], [`${n} · ${una} = ${m}`]],
      _datos: { fn, n, u: U[ut] },
    });
  }
  const SUMA5 = [['cos', 2, '1/2'], ['sen', 2, '−√2/2'], ['cos', 2, '−√3/2'], ['tan', 2, '√3'], ['sen', 2, '√3/2'], ['cos', 3, '−1'], ['tan', 3, '−1'], ['sen', 3, '1']];
  function sumaArg(rng) {
    const [fn, n, ut] = rng.elegir(SUMA5), u = U[ut], s = conN(fn, u, n), S = suma(s), vu = vuelta(fn, u);
    return R(piG(S), {
      enunciado: [dF(fn), ` ${n}x = `, v(fn === 'cos' ? 'fh' : 'fv', ut), ' en [0; 2π⟩.'], pregunta: ['¿Cuánto suman sus soluciones?'],
      datos: [genR(fn), notaR(fn), 'Si x va de 0 a 2π, nx va de 0 a 2nπ.'],
      errores: [err('DESP', piG(suma(vu) / n), `Dividir entre ${n} está bien, pero solo se tomó una vuelta de ${n}x.`),
        err('ECU-SIN-DIVIDIR', piG(suma(vu)), `Esos son los ángulos de ${n}x sin dividir.`),
        err('TR12', piG(suma(conN(fn, -u, n))), 'Dividir y sumar está bien, pero con el signo cambiado.'),
        err('TR22', piG(s[0]), 'Esa es solo la primera.')],
      solucion: [[`Se resuelve para ${n}x en [0; ${2 * n}π⟩ y se divide entre ${n}.`], [s.map(piG).join(' + '), ' = ', v('x', piG(S))]],
      _datos: { fn, n, u, pide: 'suma' },
    });
  }

  // ===================== Idea 6: factorizar =====================
  const CEROS = { sen: 'sen 0° = sen 180° = 0.', cos: 'cos 90° = cos 270° = 0.', tan: 'tan 0° = tan 180° = 0.' };
  const PROD = [['sen', 'cos', '2 cos x − 1', 0.5], ['cos', 'sen', '2 sen x − 1', 0.5], ['sen', 'cos', '2 cos x + √2', -Math.SQRT2 / 2], ['cos', 'sen', '2 sen x − √3', Math.sqrt(3) / 2],
    ['tan', 'cos', '2 cos x + √3', -Math.sqrt(3) / 2], ['cos', 'sen', 'sen x − 1', 1], ['sen', 'cos', 'cos x − 1', 1], ['tan', 'sen', '2 sen x + 1', -0.5], ['sen', 'cos', '2 cos x + 1', -0.5]];
  function producto(rng) {
    const [f1, f2, seg, w] = rng.elegir(PROD);
    const s1 = vuelta(f1, 0), s2 = vuelta(f2, w).filter(g => f1 !== 'tan' || Math.abs(Math.cos(rad(g))) > 1e-9);
    const todas = [...new Set([...s1, ...s2])].sort((p, q) => p - q);
    return R(String(todas.length), {
      enunciado: [dF(f1), ' ', X, ` · (${seg}) = 0.`], pregunta: ['¿Cuántas soluciones tiene en [0°; 360°⟩?'],
      datos: [D.prod, CEROS[f1], f2 === 'cos' ? D.nC : D.nS, ...(f1 === 'tan' ? [D.tanDef] : [])],
      errores: [err('TR21', String(s2.length), `Resolver el segundo factor está bien, pero ${f1} x = 0 también anula el producto.`),
        err('ECU-REPITE', String(s1.length + s2.length), 'Resolver cada factor está bien, pero un giro repetido se cuenta una vez.'),
        err('PROD', String(s1.filter(g => s2.includes(g)).length), 'Basta con que un factor valga cero, no los dos.'),
        err('ECU-CERO-UNA', String(new Set([s1[0], ...s2]).size), `${f1} x = 0 da dos giros en la vuelta, no uno.`),
        err('BORD', todas.includes(0) ? String(todas.length + 1) : null, 'Juntar los giros está bien, pero 360° no entra: es el mismo punto que 0°.')],
      solucion: [['Cada factor se iguala a cero y se juntan los giros sin repetir.'], [X, ` = ${yLista(todas.map(GR))}`]],
      _datos: { f1, f2, w },
    });
  }
  // 2t² + bt + c = 0 con t = sen x o cos x, raíces r1 y r2.
  const CUAD = [['sen', 0.5, -1], ['cos', 1, -0.5], ['sen', -0.5, -1], ['cos', 0.5, -1], ['cos', -0.5, 2], ['cos', 0.5, 1], ['sen', 1, -2], ['cos', -1, 2], ['cos', 0.5, -2]];
  const masT = (n, t) => (n === 0 ? '' : `${n < 0 ? ' − ' : ' + '}${Math.abs(n) === 1 ? '' : Math.abs(n) + ' '}${t}`);
  const cuadTxt = (fn, r1, r2) => { const b = -2 * (r1 + r2), c = 2 * r1 * r2; return `2 ${fn}²x${masT(b, `${fn} x`)}${c === 0 ? '' : c < 0 ? ` − ${-c}` : ` + ${c}`} = 0`; };
  function cuadratica(rng) {
    const [fn, r1, r2] = rng.elegir(CUAD), a1 = vuelta(fn, r1), a2 = vuelta(fn, r2), n = new Set([...a1, ...a2]).size;
    const vivas = [r1, r2].filter(r => Math.abs(r) <= 1).length, imposible = Math.abs(r1) > 1 || Math.abs(r2) > 1;
    return R(String(n), {
      enunciado: [cuadTxt(fn, r1, r2), '.'], pregunta: ['¿Cuántas soluciones tiene en [0°; 360°⟩?'],
      datos: [D.t, D.prod, nota(fn), D.rango],
      errores: [err('ECU-RANGO', imposible ? String(n + 2) : null, 'Factorizar está bien, pero la raíz que se sale de [−1; 1] se descarta.'),
        err('ECU-SIEMPRE-DOS', 2 * vivas !== n ? String(2 * vivas) : null, 'Factorizar está bien, pero 1 o −1 da un solo giro.'),
        err('TR22', String(a1.length), 'Las de una raíz están bien; la otra también se revisa.'),
        err('TR22', String(vivas), 'Cada valor de t no es una solución: cada uno da sus giros.')],
      solucion: [[`Con t = ${fn} x: t = ${ex(r1)} o t = ${ex(r2)}.`], [X, ` = ${yLista([...new Set([...a1, ...a2])].sort((p, q) => p - q).map(GR))}`]],
      _datos: { fn, r1, r2 },
    });
  }
  const IDEN = [['sen', 0.5, 1], ['sen', -0.5, 1], ['sen', 0.5, -1], ['sen', -0.5, -1], ['sen', 0.5, 2], ['cos', 0.5, 1], ['cos', -0.5, 1], ['cos', -0.5, -1], ['cos', 0.5, -2], ['cos', -0.5, 2]];
  function identidad(rng) {
    const [fn, r1, r2] = rng.elegir(IDEN), B = 2 * (r1 + r2), C = -2 - 2 * r1 * r2, otra = fn === 'sen' ? 'cos' : 'sen';
    const s = [...new Set([...vuelta(fn, r1), ...vuelta(fn, r2)])], S = suma(s);
    return R(piG(S), {
      enunciado: [`2 ${otra}²x${masT(B, `${fn} x`)}${C < 0 ? ` − ${-C}` : ` + ${C}`} = 0, en [0; 2π⟩.`], pregunta: ['¿Cuánto suman sus soluciones?'],
      datos: [D.pit, D.t, D.prod, notaR(fn), fn === 'sen' ? 'sen(π + x) = −sen x.' : 'cos(π − x) = −cos x.'],
      errores: [err('TR22', piG(suma(vuelta(fn, r1))), 'Las de una raíz están bien; la otra también aporta.'),
        err('TR12', piG(suma([...new Set([...vuelta(fn, -r1), ...vuelta(fn, -r2)])])), 'Factorizar está bien, pero los valores de t tienen el signo cambiado.'),
        err('ECU-PATRON', piG(suma([...new Set([...vuelta(otra, r1), ...vuelta(otra, r2)])])), `Las raíces están bien, pero son valores de ${NOMF[fn]}, no de ${NOMF[otra]}.`)],
      solucion: [[`Con ${otra}²x = 1 − ${fn}²x y t = ${fn} x: t = ${ex(r1)} o t = ${ex(r2)}.`], [s.map(piG).join(' + '), ' = ', v('x', piG(S))]],
      _datos: { fn, r1, r2 },
    });
  }

  const CONSTRUIR = { 'par-sen': parSen, 'cuantas-sen': cuantasSen, 'suma-sen': sumaSen, 'par-cos': parCos, 'par-tan': parTan, 'dos-cond': dosCond,
    familia, 'es-sol': esSol, 'general-rad': generalRad, contar, 'suma-tramo': sumaTramo, nesima,
    'fam-arg': famArg, 'cuantas-arg': cuantasArg, 'suma-arg': sumaArg, producto, cuadratica, identidad };
  const TIPOS_POR_IDEA = {
    'cortes-recta': ['par-sen', 'cuantas-sen', 'suma-sen'],
    'coseno-tangente': ['par-cos', 'par-tan', 'dos-cond'],
    'solucion-general': ['familia', 'es-sol', 'general-rad'],
    extremos: ['contar', 'suma-tramo', 'nesima'],
    argumento: ['fam-arg', 'cuantas-arg', 'suma-arg'],
    factorizar: ['producto', 'cuadratica', 'identidad'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las seis ideas.
  const PAPEL = { 'papel-1': 'par-sen', 'papel-2': 'par-cos', 'papel-3': 'familia', 'papel-4': 'contar', 'papel-5': 'cuantas-arg',
    'papel-6': 'cuadratica', 'papel-7': 'suma-tramo', 'papel-8': 'identidad' };

  // Elige hasta 4 errores de modo que la correcta no sea la «central» (la más parecida a todas) por la forma del texto.
  const trozos = t => String(t).replace(/[()[\]⟨⟩]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function central(textos) { const sc = textos.map(a => textos.reduce((t, b) => t + distancia(a, b), 0)), m = Math.min(...sc); return sc.filter(x => x === m).length === 1 && sc[0] === m; }
  function elegir(ok, unicos, rng) {
    if (unicos.length <= 3) return unicos;
    for (const k of [Math.min(4, unicos.length), 3]) {
      const combos = [], rec = (i, act) => { if (act.length === k) { combos.push(act); return; } for (let j = i; j < unicos.length; j++) rec(j + 1, act.concat([unicos[j]])); };
      rec(0, []);
      const buenos = combos.filter(c => !central([ok, ...c.map(e => e.texto)]));
      if (buenos.length) return buenos[rng.entero(0, buenos.length - 1)];
    }
    return unicos.slice(0, 4);
  }

  // Lo que falta en Datos para llegar a f x = u (auditoría del 3 dic): el valor en los ejes (0, ±1) o la regla del signo
  // si u es negativo. Sale de _datos (fn y u; en dos-cond, el giro g; en producto, el segundo factor; en las
  // cuadráticas, las raíces que existen). En radianes, la línea va con π.
  const EJES = { sen: ['sen 0° = 0.', 'sen 90° = 1.', 'sen 270° = −1.'], cos: ['cos 90° = 0.', 'cos 0° = 1.', 'cos 180° = −1.'], tan: ['tan 0° = 0.'] };
  const EJES_R = { sen: ['sen 0 = 0.', 'sen(π/2) = 1.', 'sen(3π/2) = −1.'], cos: ['cos(π/2) = 0.', 'cos 0 = 1.', 'cos π = −1.'], tan: ['tan 0 = 0.'] };
  const SIGNO = { sen: 'sen(−x) = −sen x.', tan: 'tan(−x) = −tan x.', cos: 'cos(180° − x) = −cos x.' };
  function extraDe(fn, u, enRad) {
    const i = [0, 1, -1].findIndex(e => Math.abs(u - e) < 1e-9), ejes = (enRad ? EJES_R : EJES)[fn];
    if (i >= 0 && ejes[i]) return [ejes[i]];
    if (u >= 0) return [];
    return [fn === 'cos' && enRad ? 'cos(π − x) = −cos x.' : SIGNO[fn]];
  }
  function conExtra(datos, d) {
    if (!d) return datos;
    const enRad = datos.some(l => /π/.test(l)), pares = [];
    if (d.fn && typeof d.u === 'number') pares.push([d.fn, d.u]);
    if (typeof d.g === 'number') pares.push(['sen', Math.sin(d.g * Math.PI / 180)], ['cos', Math.cos(d.g * Math.PI / 180)]);
    if (d.f2 && typeof d.w === 'number') pares.push([d.f2, d.w]);
    if (d.fn && typeof d.r1 === 'number') for (const r of [d.r1, d.r2]) if (Math.abs(r) <= 1) pares.push([d.fn, r]);
    const todo = datos.join(' ');
    // Una regla de signo que ya está (sen(π + x) = −sen x, cos(π − x) = −cos x…) no se repite con otra forma.
    const extra = pares.flatMap(([f, u]) => extraDe(f, u, enRad).filter(l => !(u < 0 && new RegExp(`= −${f} x`).test(todo) && /= −/.test(l) && /x\)/.test(l))))
      .filter(l => !todo.includes(l.replace(/\.$/, '')));
    return [...new Set([...datos, ...extra])];
  }
  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (!pr || !pr.correcta.texto) continue;
      const errores = pr.errores.filter(e => e && e.clave !== pr.correcta.clave && e.texto !== pr.correcta.texto);
      const unicos = []; for (const e of errores) if (!unicos.some(u => u.clave === e.clave)) unicos.push(e);
      for (let i = unicos.length - 1; i > 0; i--) { const j = rng.entero(0, i); [unicos[i], unicos[j]] = [unicos[j], unicos[i]]; }
      let alternativas;
      const elegidos = elegir(pr.correcta.texto, unicos, rng);
      try { alternativas = P.armarTexto({ correcta: pr.correcta, errores: elegidos, rng, total: Math.min(5, elegidos.length + 1) }); } catch (e) { continue; }
      if (alternativas.length < 4) continue;
      const usadas = new Set();
      for (const linea of [pr.enunciado, pr.pregunta, ...pr.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
      return {
        id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: conExtra(pr.datos, pr._datos), alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta.clave, unidad: '' },
        _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, pr._datos),
      };
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con alternativas distintas`);
  }

  return { id: ID, titulo: 'Ecuaciones trigonométricas', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
