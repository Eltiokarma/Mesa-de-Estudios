/*
 * Generador «Circunferencia trigonométrica»: la práctica de las seis ideas de trigonometria.circunferencia-trigonometrica
 * (contenido/teoria/trigonometria/circunferencia-trigonometrica.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['trig-circunferencia']) y en Node (require). No usa ningún motor: los
 * valores salen de Math y de la tabla de notables (30°, 45°, 60° y sus recíprocas).
 *
 * Propuesta: docs/etapa10/propuesta-trigonometria.md §7 (Gerson delegó el criterio).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las seis ideas con el mismo peso.
 *   arcos-reales                cuadrante (1) de un número real · coterminal (2) el número que termina en el mismo punto ·
 *                               sentidos (3) el arco negativo que termina donde α (San Marcos 2025-II)
 *   lineas-seno-coseno          coordenadas (1) de P con un notable · comparar (2) dos senos o cosenos con signo ·
 *                               radianes (3) sen a o sen b con a, b reales (la trampa de leerlos como grados, TR3)
 *   lineas-tangente-cotangente  corte (1) T o Q con un notable · lado (2) dónde cae el corte según el cuadrante ·
 *                               de-tangente (3) Q a partir de tan θ y el cuadrante
 *   lineas-secante-cosecante    reciproca (1) sec o csc con un notable · puede (2) qué valor puede tomar ·
 *                               valores-k (3) los k para que exista θ
 *   variacion-cuadrantes        varia (1) cómo varía una línea en un cuadrante · entre (2) entre qué valores está ·
 *                               expresion (3) el intervalo de a · f(θ) + b (San Marcos 2023-I)
 *   areas-ct                    area (1) un triángulo con un notable · area-expr (2) el área en función de θ (San Marcos
 *                               2025-I) · cuadrilatero (3) un cuadrilátero partido por un diámetro
 *
 * Colores (cabecera de la teoría): el arco θ y el número t en carmín (ang, h); lo vertical (sen, tan, csc) naranja (ver,
 * o); lo horizontal (cos, cot, sec) turquesa (hor, i); el área violeta (area, f). Datos (punto 13): la definición de cada
 * línea, la fórmula del área, los valores notables y la regla de signos; nunca el valor pedido.
 * Errores: TR3, TR11, TR12 y TR13 son de docs/investigacion/trigonometria-ideas-erroneas.md; REC-INVERSA (Gür 2009) y
 * TRPN-TAN-CERO, de la rama; los TRCT-* son hipótesis (propuesta, decisión 9). Cada explicación empieza por lo que el
 * alumno hizo bien y dice qué da su error.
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
  const ID = 'trig-circunferencia';
  const TRF = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v, f = (x, d = 2) => P.formatear(x, d);
  const PI = Math.PI, DOSPI = 2 * PI, rad = g => g * PI / 180;
  const ROM = ['un eje', 'I', 'II', 'III', 'IV'];
  const ent = n => String(n).replace('-', '−');
  const RZ = {
    sen: g => Math.sin(rad(g)), cos: g => Math.cos(rad(g)), tan: g => Math.tan(rad(g)),
    cot: g => 1 / Math.tan(rad(g)), sec: g => 1 / Math.cos(rad(g)), csc: g => 1 / Math.sin(rad(g)),
  };
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2'], [2 * Math.sqrt(3) / 3, '2√3/3'], [Math.SQRT2, '√2']];
  const ex = x => { const e = EXA.find(([n]) => Math.abs(Math.abs(x) - n) < 1e-9); return e ? (x < -1e-9 ? '−' : '') + e[1] : f(x); };
  const op = t => (t === '0' ? t : t[0] === '−' ? t.slice(1) : `−${t}`);
  const cuadG = g => { const m = ((g % 360) + 360) % 360; return m % 90 === 0 ? 0 : Math.ceil(m / 90); };
  const cuadR = t => { const m = ((t % DOSPI) + DOSPI) % DOSPI, e = m / (PI / 2); return Math.abs(e - Math.round(e)) < 1e-9 ? 0 : Math.floor(e) + 1; };
  const refDe = g => { const m = ((g % 360) + 360) % 360; return m <= 90 ? m : m <= 180 ? 180 - m : m <= 270 ? m - 180 : 360 - m; };
  const TH = v('ang', 'θ'), T_ = v('ang', 't');
  const VARS = {
    ang: { nombre: 'el arco', color: 'h' }, ver: { nombre: 'una línea vertical: seno, tangente o cosecante', color: 'o' },
    hor: { nombre: 'una línea horizontal: coseno, cotangente o secante', color: 'i' }, area: { nombre: 'el área', color: 'f' },
  };
  const colDe = fn => (['cos', 'cot', 'sec'].includes(fn) ? 'hor' : 'ver');
  const resp = id => (/^TR(3|11|12|13)$/.test(id) ? { respaldo: id === 'TR3' ? 'documentado' : 'parcial', fuente: TRF } : id === 'REC-INVERSA' ? { respaldo: 'parcial', fuente: TRF } : { respaldo: 'hipotesis', fuente: null });
  const err = (id, texto, explicacion, clave = texto) => Object.assign({ id, clave, texto, explicacion }, resp(id));

  // ---- Datos (una línea cada uno; herramientas, no el paso hecho) ----
  const D = {
    pi: 'π ≈ 3,14; una vuelta mide 2π ≈ 6,28.',
    cuadR: 'Cuadrantes: I, de 0 a π/2; II, hasta π; III, hasta 3π/2; IV, hasta 2π.',
    vueltas: 'Dos arcos que se diferencian en vueltas de 2π terminan en el mismo punto.',
    signo: 'Un arco positivo va en sentido antihorario desde A; uno negativo, en sentido horario.',
    punto: 'El extremo del arco θ en la circunferencia trigonométrica es P(cos θ, sen θ).',
    cuadG: 'Cuadrantes: I, de 0° a 90°; II, hasta 180°; III, hasta 270°; IV, hasta 360°.',
    signos: 'Signos de (x; y): en el I, (+; +); en el II, (−; +); en el III, (−; −); en el IV, (+; −).',
    pis: 'π ≈ 3,14; π/2 ≈ 1,57; 3π/2 ≈ 4,71; 2π ≈ 6,28.',
    real: 'Con un número real t, sen t y cos t son la ordenada y la abscisa del extremo del arco t.',
    tq: 'T = (1, tan θ) es el corte de OP con x = 1; Q = (cot θ, 1), el de OP con y = 1.',
    cociente: 'tan θ = sen θ/cos θ y cot θ = cos θ/sen θ.',
    rtan: 'cot θ = 1/tan θ.',
    recip: 'sec θ = 1/cos θ y csc θ = 1/sen θ.',
    rango: 'sen θ y cos θ valen entre −1 y 1.',
    k: 'k es un número real.',
    sen: 'Seno en 0°, 90°, 180°, 270° y 360°: 0, 1, 0, −1 y 0.',
    cos: 'Coseno en 0°, 90°, 180°, 270° y 360°: 1, 0, −1, 0 y 1.',
    tan: 'La tangente pasa de −∞ a +∞ en cada media vuelta; no existe en 90° ni en 270°.',
    cot: 'La cotangente pasa de +∞ a −∞ en cada media vuelta; no existe en 0° ni en 180°.',
    inter: '⟨a; b⟩: los números entre a y b, sin a ni b.',
    invierte: 'Al multiplicar una desigualdad por un número negativo, el orden se invierte.',
    area: 'Área de un triángulo = base · altura ÷ 2.',
    largo: 'Un largo es el valor de la línea sin su signo: si es negativa, su largo es su opuesto.',
    tPunto: 'T(1, tan θ) es el corte de la recta OP con la recta x = 1.',
  };
  const notab = a => `sen ${a}° = ${ex(RZ.sen(a))}; cos ${a}° = ${ex(RZ.cos(a))}.`;
  const NOT = [120, 135, 150, 210, 225, 240, 300, 315, 330];

  // ===================== Idea 1: cada número real es un arco =====================
  const QTXT = q => `Cuadrante ${ROM[q]}`;
  function cuadrante(rng) {
    const t = rng.entero(-30, 34) / 2;
    if (!t || Math.abs(t / (PI / 2) - Math.round(t / (PI / 2))) < 0.1) return null;
    const q = cuadR(t), n = Math.floor(t / DOSPI), resto = t - n * DOSPI;
    const qG = cuadG(t), qAbs = cuadR(Math.abs(t)), qU = ((Math.ceil(Math.abs(t)) - 1) % 4) + 1;
    const errores = [];
    for (const k of [1, 2, 3, 4].filter(k => k !== q)) {
      if (k === qG) errores.push(err('TR3', QTXT(k), `Sería cierto si fueran grados: ${ent(f(t))}° está en el ${ROM[k]}. Aquí t es un largo de arco.`));
      else if (t < 0 && k === qAbs) errores.push(err('TR15', QTXT(k), `Ubicar ${f(-t)} está bien, pero t es negativo: el arco va en sentido horario y termina en otro cuadrante.`));
      else if (k === qU) errores.push(err('TRCT-CUADRANTE', QTXT(k), 'Contar cuadrantes está bien, pero cada uno mide π/2 ≈ 1,57, no 1.'));
      else errores.push(err('TRCT-CUADRANTE', QTXT(k), `Comparar con cuartos de vuelta está bien, pero el resto, ${f(resto)}, no cae en el ${ROM[k]}.`));
    }
    return {
      enunciado: ['El número real ', T_, ` = ${ent(f(t))} se ubica como un arco desde A.`], pregunta: ['¿En qué cuadrante termina?'],
      datos: [D.pi, D.cuadR].concat(n ? [D.vueltas] : []).concat(t < 0 ? [D.signo] : []),
      correcta: { clave: QTXT(q), texto: QTXT(q) }, errores,
      solucion: [[n ? `Se ${n > 0 ? 'restan' : 'suman'} vueltas de 2π: queda unos ${f(resto)}.` : `${ent(f(t))} se compara con los cuartos de vuelta.`], [`Termina en el cuadrante ${ROM[q]}.`]],
      _datos: { t, q, expr: `cuad(${t})` },
    };
  }
  function coterminal(rng) {
    const t = rng.elegir([1, -1]) * rng.elegir([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), ok = t + (t < 0 ? DOSPI : -DOSPI);
    const txt = x => ent(f(x));
    return {
      enunciado: ['El arco ', T_, ` = ${txt(t)} sale de A.`], pregunta: ['¿Cuál de estos números termina en el mismo punto de la C.T.?'],
      datos: [D.pi, D.vueltas],
      correcta: { clave: txt(ok), texto: txt(ok) },
      errores: [
        err('TRCT-MEDIA', txt(t + (t < 0 ? PI : -PI)), 'Sumar o restar un largo fijo está bien, pero π es media vuelta: lleva al punto opuesto.'),
        err('TR3', txt(t + (t < 0 ? 360 : -360)), 'Una vuelta devuelve al mismo punto, pero aquí mide 2π ≈ 6,28, no 360: eso son grados.'),
        err('TR15', txt(-t), `El largo ${f(Math.abs(t))} está bien, pero con el signo cambiado el arco va en el otro sentido.`),
      ],
      solucion: [['Dos arcos que se diferencian en una vuelta, 2π ≈ 6,28, terminan en el mismo punto.'], [`${txt(t)} ${t < 0 ? '+' : '−'} 2π ≈ ${txt(ok)}`]],
      _datos: { t, expr: `cot(${t})` },
    };
  }
  const piTxt = (k, d) => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)), m = g(k, d) || 1; k /= m; d /= m; if (!k) return '0'; return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`; };
  function sentidos(rng) {
    const [k, d] = rng.elegir([[1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]]);
    const a = piTxt(k, d), ok = piTxt(k - 2 * d, d);
    return {
      enunciado: [`El arco α = ${a} y un arco negativo β terminan en el mismo punto P; β da menos de una vuelta.`], pregunta: ['¿Cuánto vale β?'],
      datos: [D.vueltas, D.signo],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('TR15', piTxt(-k, d), `El tamaño de ${a} está bien, pero con solo el signo cambiado se llega al reflejo de P en el eje x.`),
        err('TRCT-MEDIA', piTxt(k - d, d), 'Quitar un largo está bien, pero π es media vuelta: termina en el punto opuesto a P.'),
        err('TRCT-SENTIDO', piTxt(2 * d - k, d), 'El tamaño está bien, pero es positivo: β va en sentido horario.'),
        err('TRCT-VUELTAS', piTxt(k - 4 * d, d), 'Termina en P, pero quita dos vueltas: β da menos de una.'),
      ].filter(e => e.texto !== '0'),
      solucion: [['β va al mismo punto en sentido horario: se quita una vuelta entera.'], [`β = ${a} − 2π = ${ok}`]],
      _datos: { k, d, expr: `sent(${k},${d})` },
    };
  }

  // ===================== Idea 2: seno y coseno con signo =====================
  const par = (x, y) => `(${x}, ${y})`;
  function coordenadas(rng) {
    const g = rng.elegir(NOT), c = ex(RZ.cos(g)), s = ex(RZ.sen(g)), q = cuadG(g), sin = t => t.replace('−', '');
    return {
      enunciado: ['P es el extremo del arco ', TH, ` = ${g}° en la C.T.`], pregunta: ['¿Cuáles son sus coordenadas?'],
      datos: [D.punto, notab(refDe(g)), D.signos],
      correcta: { clave: par(c, s), texto: par(c, s) },
      errores: [
        err('TR11', par(s, c), `Los valores son los de la tabla, pero cruzados: la abscisa es cos θ = ${c}.`),
        err('TR12', par(sin(c), sin(s)), `Los tamaños están bien, pero en el ${ROM[q]} P lleva los signos de su cuadrante.`),
        err('TR12', par(op(c), s), `La ordenada está bien, pero la abscisa tiene el signo cambiado.`),
        err('TR12', par(c, op(s)), `La abscisa está bien, pero la ordenada tiene el signo cambiado.`),
      ],
      solucion: [[`${g}° termina en el ${ROM[q]}: sus coordenadas miden como las de ${refDe(g)}°, con los signos de ese cuadrante.`], ['P = (', v('hor', c), ', ', v('ver', s), ')']],
      _datos: { g, expr: `coord(${g})` },
    };
  }
  function comparar(rng) {
    const fn = rng.elegir(['sen', 'cos']); let a = 10 * rng.entero(1, 35), b = 10 * rng.entero(1, 35);
    if (a === b || a % 90 === 0 || b % 90 === 0) return null;
    if (a > b) [a, b] = [b, a];
    const va = RZ[fn](a), vb = RZ[fn](b);
    if (Math.abs(va - vb) < 1e-9 || Math.abs(va - vb) < 0.1) return null;
    const M = va > vb ? a : b, mn = M === a ? b : a, largo = Math.abs(RZ[fn](mn)) > Math.abs(RZ[fn](M));
    return {
      enunciado: [`Se comparan ${fn} ${a}° y ${fn} ${b}°.`], pregunta: ['¿Cuál es mayor?'],
      datos: [D.punto, D.cuadG],
      correcta: { clave: `${fn} ${M}°`, texto: `${fn} ${M}°` },
      errores: [
        err(largo ? 'TR12' : 'TR10', `${fn} ${mn}°`, largo ? 'Su flecha sí es más larga, pero con su signo su número es menor.' : 'Sería cierto si la razón creciera siempre con el ángulo, pero no es así.'),
        err('TRCT-COPIA', 'Son iguales', `Serían iguales con dos puntos a la misma ${fn === 'sen' ? 'altura' : 'distancia del eje y, del mismo lado'}; aquí no lo están.`),
        err('TR13', 'No se sabe sin calculadora', 'Esos valores no se saben de memoria, pero la C.T. basta: se ve qué punto queda más arriba o a la derecha.'),
      ],
      solucion: [[`Con signo, el mayor es el punto que queda ${fn === 'sen' ? 'más arriba' : 'más a la derecha'}.`], [`${fn} ${a}° ≈ ${f(va)} y ${fn} ${b}° ≈ ${f(vb)}`]],
      _datos: { fn, a, b, expr: `cmp(${fn},${a},${b})` },
    };
  }
  function radianes(rng) {
    const fn = rng.elegir(['sen', 'cos']), a = rng.entero(1, 6), b = rng.entero(1, 6);
    if (a >= b) return null;
    const F = fn === 'sen' ? Math.sin : Math.cos, va = F(a), vb = F(b);
    if (Math.abs(va - vb) < 0.25) return null;
    const M = va > vb ? a : b, mn = M === a ? b : a, enGrados = F(rad(a)) > F(rad(b)) ? a : b;
    if (enGrados === M) return null;
    return {
      enunciado: [`Los números ${a} y ${b} se ubican como arcos en la C.T.`], pregunta: [`¿Cuál es mayor: ${fn} ${a} o ${fn} ${b}?`],
      datos: [D.real, D.pis],
      correcta: { clave: `${fn} ${M}`, texto: `${fn} ${M}` },
      errores: [
        err('TR3', `${fn} ${mn}`, `Sería cierto con grados: ${fn} ${mn}° es mayor. Aquí ${a} y ${b} son largos de arco.`),
        err('TRCT-COPIA', 'Son iguales', `Serían iguales con dos puntos a la misma ${fn === 'sen' ? 'altura' : 'distancia del eje y'}; estos arcos terminan en otros lugares.`),
        err('TR13', 'No se sabe sin calculadora', `${fn} ${a} no se sabe de memoria, pero basta ubicar los arcos en sus cuadrantes.`),
      ],
      solucion: [[`El arco ${a} termina en el ${ROM[cuadR(a)]} y el ${b}, en el ${ROM[cuadR(b)]}.`], [`${fn} ${a} ≈ ${f(va)} y ${fn} ${b} ≈ ${f(vb)}`]],
      _datos: { fn, a, b, expr: `rad(${fn},${a},${b})` },
    };
  }

  // ===================== Idea 3: tangente y cotangente =====================
  const NOT3 = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
  function corte(rng) {
    const g = rng.elegir(NOT3), esT = rng.elegir([true, false]), val = ex(esT ? RZ.tan(g) : RZ.cot(g)), otro = ex(esT ? RZ.cot(g) : RZ.tan(g));
    const pt = t => (esT ? `(1, ${t})` : `(${t}, 1)`);
    return {
      enunciado: ['Para ', TH, ` = ${g}°, la recta OP se prolonga hasta la recta ${esT ? 'x = 1' : 'y = 1'}.`], pregunta: ['¿En qué punto la corta?'],
      datos: [D.tq, D.cociente, notab(refDe(g))],
      correcta: { clave: pt(val), texto: pt(val) },
      errores: [
        err('TR12', pt(op(val)), 'El tamaño está bien, pero el signo sale de hacia dónde va OP prolongada.'),
        err('TR11', pt(otro), `${otro} es el cociente al revés: el corte con la otra recta.`),
        err('TRPN-TAN-CERO', 'No la corta', 'No la cortaría si OP fuera paralela a la recta; con este ángulo sí la corta.'),
        err('TR11', pt(op(otro)), `Usa el cociente al revés y además cambia el signo: ${op(otro)} no es el corte con esta recta.`),
      ],
      solucion: [[`${esT ? 'tan' : 'cot'} ${g}° = ${val}: es la ${esT ? 'ordenada de T' : 'abscisa de Q'}.`], [esT ? 'T = ' : 'Q = ', v(esT ? 'ver' : 'hor', pt(val))]],
      _datos: { g, esT, expr: `corte(${g},${esT})` },
    };
  }
  function lado(rng) {
    const q = rng.entero(1, 4), esT = rng.elegir([true, false]), g = 90 * (q - 1) + rng.elegir([20, 35, 50, 70]), w = esT ? RZ.tan(g) : RZ.cot(g);
    const ok = esT ? (w > 0 ? 'Arriba de A' : 'Debajo de A') : (w > 0 ? 'A la derecha de B' : 'A la izquierda de B');
    const mal = esT ? (w > 0 ? 'Debajo de A' : 'Arriba de A') : (w > 0 ? 'A la izquierda de B' : 'A la derecha de B');
    return {
      enunciado: ['P es el extremo de un arco ', TH, ` del cuadrante ${ROM[q]}.`], pregunta: [`¿Dónde corta la recta OP a la recta ${esT ? 'x = 1' : 'y = 1'}?`],
      datos: [D.tq, D.signos],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('TR12', mal, `Mirar a P está bien, pero el corte tiene el signo de ${esT ? 'tan θ' : 'cot θ'}, un cociente.`),
        err('TRPN-TAN-CERO', 'No la corta', 'Eso solo pasa con OP paralela a la recta, sobre un eje, no dentro de un cuadrante.'),
        err('TRCT-COPIA', esT ? 'Justo en A' : 'Justo en B', `El corte cae ${esT ? 'en A solo con tan θ = 0' : 'en B solo con cot θ = 0'}, sobre un eje.`),
      ],
      solucion: [[`En el ${ROM[q]}, ${esT ? 'tan θ' : 'cot θ'} es ${w > 0 ? 'positiva' : 'negativa'}: sen θ y cos θ tienen ${w > 0 ? 'el mismo signo' : 'signos contrarios'}.`], [ok]],
      _datos: { q, esT, expr: `lado(${q},${esT})` },
    };
  }
  const FRS = [[3, 4], [4, 3], [2, 1], [1, 2], [5, 12], [12, 5], [2, 3], [3, 2]];
  const frt = (n, d) => `${n < 0 ? '−' : ''}${Math.abs(n)}${d === 1 ? '' : '/' + d}`;
  function deTangente(rng) {
    const [n, d] = rng.elegir(FRS), q = rng.entero(1, 4), sg = q === 1 || q === 3 ? 1 : -1, tt = frt(sg * n, d), co = frt(sg * d, n);
    return {
      enunciado: [TH, ` está en el cuadrante ${ROM[q]} y tan θ = ${tt}.`], pregunta: ['¿En qué punto corta la recta OP a la recta y = 1?'],
      datos: [D.tq, D.rtan],
      correcta: { clave: `(${co}, 1)`, texto: `(${co}, 1)` },
      errores: [
        err('TR11', `(${tt}, 1)`, 'El signo está bien, pero ese es tan θ; la abscisa de Q es cot θ = 1/tan θ.'),
        err('TR12', `(${frt(-sg * d, n)}, 1)`, 'El tamaño de cot θ está bien, pero tiene el mismo signo que la tangente.'),
        err('TR11', `(1, ${tt})`, 'Ese es T, el corte con x = 1; con y = 1 la ordenada es 1.'),
      ],
      solucion: [['La abscisa de Q es cot θ = 1/tan θ, con el mismo signo que tan θ.'], ['Q = (', v('hor', co), ', 1)']],
      _datos: { n, d, q, expr: `detan(${n},${d},${q})` },
    };
  }

  // ===================== Idea 4: secante y cosecante =====================
  function reciproca(rng) {
    const fn = rng.elegir(['sec', 'csc']), g = rng.elegir(NOT3), val = ex(RZ[fn](g)), base = fn === 'sec' ? 'cos' : 'sen', bv = ex(RZ[base](g)), otra = ex(RZ[fn === 'sec' ? 'csc' : 'sec'](g));
    return {
      enunciado: ['El arco ', TH, ` mide ${g}°.`], pregunta: [`¿Cuánto vale ${fn} ${g}°?`],
      datos: [D.recip, notab(refDe(g)), D.signos],
      correcta: { clave: val, texto: val },
      errores: [
        err('TR12', op(val), `El tamaño está bien, pero ${fn} tiene el signo de ${base} ${g}° = ${bv}.`),
        err('REC-INVERSA', bv, `${bv} es ${base} ${g}°; ${fn} es su recíproca.`),
        err('TR11', otra, `${otra} es la recíproca de la otra razón.`),
      ],
      solucion: [[`${fn} es la recíproca de ${base}, con su mismo signo.`], [v(colDe(fn), `${fn} ${g}°`), ` = 1 ÷ (${bv}) = ${val}`]],
      _datos: { fn, g, expr: `rec(${fn},${g})` },
    };
  }
  function puede(rng) {
    const fn = rng.elegir(['sec', 'csc', 'sen', 'cos']), grande = fn === 'sec' || fn === 'csc';
    const dentro = [-0.9, -0.7, -0.4, -0.2, 0.3, 0.5, 0.6, 0.8], fuera = [-2.5, -1.8, -1.3, 1.2, 1.5, 2, 3];
    const bien = rng.elegir(grande ? fuera : dentro), malos = [];
    while (malos.length < 3) { const m = rng.elegir(grande ? dentro : fuera); if (!malos.includes(m)) malos.push(m); }
    const rec = { sec: 'cos', csc: 'sen', sen: 'csc', cos: 'sec' }[fn];
    return {
      enunciado: ['Se busca un valor posible de ', v(colDe(fn), `${fn} θ`), '.'], pregunta: [`¿Cuál de estos valores puede tomar ${fn} θ?`],
      datos: [D.recip, D.rango],
      correcta: { clave: f(bien), texto: f(bien) },
      errores: malos.map(m => err(grande ? 'TRCT-RANGO' : 'TR12', f(m), grande ? `${f(m)} sería posible para ${rec} θ; ${fn} θ es su recíproca: −1 o menos, o 1 o más.` : `${f(m)} sería posible para ${rec} θ; ${fn} θ vale entre −1 y 1.`)),
      solucion: [[grande ? `${fn} θ es la recíproca de un número entre −1 y 1.` : `${fn} θ es una coordenada de P.`], [grande ? `${fn} θ ≤ −1 o ${fn} θ ≥ 1` : `−1 ≤ ${fn} θ ≤ 1`]],
      _datos: { fn, bien, expr: `puede(${fn},${bien})` },
    };
  }
  const KS = [];
  for (const a of [1, 2, 3]) for (const b of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) for (const c of [2, 3, 4, 5]) {
    const lo = (-c - b) / a, hi = (c - b) / a;
    if (Number.isInteger(lo) && Number.isInteger(hi)) KS.push([a, b, c, lo, hi]);
  }
  const kTxt = (a, b, c) => `(${a === 1 ? '' : a}k ${b < 0 ? '−' : '+'} ${Math.abs(b)})/${c}`;
  function valoresK(rng) {
    const fn = rng.elegir(['sec', 'csc']), [a, b, c, lo, hi] = rng.elegir(KS);
    return {
      enunciado: [v(colDe(fn), `${fn} θ`), ` = ${kTxt(a, b, c)}.`], pregunta: ['¿Para qué valores de k existe θ?'],
      datos: [D.recip, D.rango, D.k],
      correcta: { clave: `k ≤ ${ent(lo)} o k ≥ ${ent(hi)}`, texto: `k ≤ ${ent(lo)} o k ≥ ${ent(hi)}` },
      errores: [
        err('TRCT-RANGO', `${ent(lo)} ≤ k ≤ ${ent(hi)}`, `Despejar está bien, pero eso pide ${fn} θ entre −1 y 1, como un ${fn === 'sec' ? 'coseno' : 'seno'}.`),
        err('TR12', `k ≥ ${ent(hi)}`, `${fn} θ ≥ 1 está bien, pero también puede ser −1 o menos.`),
        err('TRCT-BORDE', `k < ${ent(lo)} o k > ${ent(hi)}`, `Los dos lados están bien, pero ${fn} θ sí puede valer −1 o 1.`),
        err('TRCT-RANGO', `${ent(lo)} < k < ${ent(hi)}`, `Despejar está bien, pero eso pide ${fn} θ estrictamente entre −1 y 1, como un ${fn === 'sec' ? 'coseno' : 'seno'}.`),
      ],
      solucion: [[`${fn} θ ≤ −1 da k ≤ ${ent(lo)}, y ${fn} θ ≥ 1 da k ≥ ${ent(hi)}.`], [`k ≤ ${ent(lo)} o k ≥ ${ent(hi)}`]],
      _datos: { fn, a, b, c, expr: `k(${a},${b},${c})` },
    };
  }

  // ===================== Idea 5: variación por cuadrantes =====================
  const VAR = {
    sen: [[0, 1], [1, 0], [0, -1], [-1, 0]], cos: [[1, 0], [0, -1], [-1, 0], [0, 1]],
    tan: [[0, Infinity], [-Infinity, 0], [0, Infinity], [-Infinity, 0]], cot: [[Infinity, 0], [0, -Infinity], [Infinity, 0], [0, -Infinity]],
  };
  const vtx = w => (w === Infinity ? '+∞' : w === -Infinity ? '−∞' : ent(w));
  const txtVar = (c, x, y) => `${c ? 'Crece' : 'Decrece'}, de ${vtx(x)} a ${vtx(y)}`;
  function varia(rng) {
    const fn = rng.elegir(['sen', 'cos', 'tan', 'cot']), q = rng.entero(1, 4), [a, b] = VAR[fn][q - 1], crece = b > a;
    const abs = w => Math.abs(w);
    return {
      enunciado: ['El arco ', TH, ` recorre el cuadrante ${ROM[q]}.`], pregunta: [`¿Cómo varía ${fn} θ?`],
      datos: fn === 'tan' ? [D.tan] : fn === 'cot' ? [D.cot] : [D.sen, D.cos],
      correcta: { clave: txtVar(crece, a, b), texto: txtVar(crece, a, b) },
      errores: [
        err('TRCT-SENTIDO', txtVar(!crece, b, a), `Los extremos están bien, pero θ avanza: se entra con ${vtx(a)} y se sale con ${vtx(b)}.`),
        err('TR12', txtVar(abs(b) > abs(a), abs(a), abs(b)), 'Ese es el largo de la flecha, sin signo; el valor lleva signo.'),
        err('TRCT-MAXIMO', 'Crece y luego decrece', 'Eso pasa en una vuelta; dentro de un cuadrante va en un solo sentido.'),
      ],
      solucion: [[`Al entrar vale ${vtx(a)} y al salir, ${vtx(b)}.`], [`${fn} θ: ${vtx(a)} → ${vtx(b)}`]],
      _datos: { fn, q, expr: `var(${fn},${q})` },
    };
  }
  const iv = (a, b) => `⟨${ent(a)}; ${ent(b)}⟩`;
  const intervaloDe = (fn, q) => { const [x, y] = VAR[fn][q - 1]; return [Math.min(x, y), Math.max(x, y)]; };
  function entre(rng) {
    const fn = rng.elegir(['sen', 'cos']), q = rng.entero(1, 4), [lo, hi] = intervaloDe(fn, q);
    const absI = iv(Math.min(Math.abs(lo), Math.abs(hi)), Math.max(Math.abs(lo), Math.abs(hi)));
    return {
      enunciado: [TH, ` está en el cuadrante ${ROM[q]}.`], pregunta: [`¿Entre qué valores está ${fn} θ?`],
      datos: [D.sen, D.cos, D.inter],
      correcta: { clave: iv(lo, hi), texto: iv(lo, hi) },
      errores: [
        err('TR12', absI, `Los tamaños están bien, pero en el ${ROM[q]} ${fn} θ tiene su signo.`),
        err('TRCT-RANGO', iv(-1, 1), 'En toda la vuelta vale entre −1 y 1; en un cuadrante, en un tramo más chico.'),
        err('TRCT-BORDE', `[${ent(lo)}; ${ent(hi)}]`, 'Los extremos están bien, pero dentro del cuadrante no se alcanzan.'),
      ],
      solucion: [[`En el ${ROM[q]}, ${fn} θ va de ${ent(VAR[fn][q - 1][0])} a ${ent(VAR[fn][q - 1][1])}, sin tocarlos.`], [iv(lo, hi)]],
      _datos: { fn, q, expr: `entre(${fn},${q})` },
    };
  }
  const exprTxt = (a, fn, b) => `${a === -1 ? '−' : ent(a) + ' '}${fn} θ ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
  function expresion(rng) {
    const fn = rng.elegir(['sen', 'cos']), q = rng.entero(1, 4), a = rng.elegir([-3, -2, 2, 3]), b = rng.elegir([-2, -1, 1, 2, 3, 4]);
    const [lo, hi] = intervaloDe(fn, q), E = x => a * x + b, ok = iv(Math.min(E(lo), E(hi)), Math.max(E(lo), E(hi))), A = Math.abs(a);
    const l = Math.min(Math.abs(lo), Math.abs(hi)), h = Math.max(Math.abs(lo), Math.abs(hi));
    return {
      enunciado: [TH, ` está en el cuadrante ${ROM[q]}.`], pregunta: [`¿Entre qué valores está E = ${exprTxt(a, fn, b)}?`],
      datos: [D.sen, D.cos, D.inter, D.invierte],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('TRCT-INVIERTE', iv(A * lo + b, A * hi + b), `Partir del tramo de ${fn} θ está bien, pero el factor es ${ent(a)}: con un negativo, el orden se invierte.`),
        err('TR12', iv(Math.min(E(l), E(h)), Math.max(E(l), E(h))), `Operar en los extremos está bien, pero en el ${ROM[q]} ${fn} θ tiene su signo.`),
        err('TRCT-RANGO', iv(b - A, b + A), 'Ese es el tramo en toda la vuelta, con la línea de −1 a 1.'),
        err('TRCT-BORDE', ok.replace('⟨', '[').replace('⟩', ']'), 'Los extremos están bien, pero dentro del cuadrante no se alcanzan.'),
      ],
      solucion: [[`En el ${ROM[q]}, ${ent(lo)} < ${fn} θ < ${ent(hi)}; se multiplica por ${ent(a)} y se suma ${ent(b)}.`], [`E ∈ ${ok}`]],
      _datos: { fn, q, a, b, expr: `expr(${fn},${q},${a},${b})` },
    };
  }

  // ===================== Idea 6: áreas en la C.T. =====================
  const TRI = { OAP: [1, 'sen'], OBP: [1, 'cos'], 'AA′P': [2, 'sen'], 'BB′P': [2, 'cos'], OAT: [1, 'tan'] };
  const QM = { 1: 50, 2: 140, 3: 230, 4: 310 };
  const sgn = (l, q) => Math.sign(RZ[l](QM[q]));
  const MITAD = { '1': '1/2', '1/2': '1/4', '√2/2': '√2/4', '√3/2': '√3/4' }, DOBLE = { '1': '2', '1/2': '1', '√2/2': '√2', '√3/2': '√3' };
  function area(rng) {
    const tri = rng.elegir(['OAP', 'OBP', 'AA′P', 'BB′P']), g = rng.elegir(NOT), [base, l] = TRI[tri], otra = l === 'sen' ? 'cos' : 'sen';
    const h = ex(Math.abs(RZ[l](g))), ho = ex(Math.abs(RZ[otra](g)));
    const ok = base === 2 ? h : MITAD[h], cruz = base === 2 ? ho : MITAD[ho], sinM = base === 2 ? DOBLE[h] : h;
    if (cruz === ok) return null;
    return {
      enunciado: ['P es el extremo del arco ', TH, ` = ${g}° en la C.T.`], pregunta: [`¿Cuánto mide el área del triángulo ${tri}?`],
      datos: [D.area, D.largo, `sen ${g}° = ${ex(RZ.sen(g))}; cos ${g}° = ${ex(RZ.cos(g))}.`],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('TR12', `−${ok}`, `La cuenta está bien, pero con el signo de ${l} ${g}°: un área no puede ser negativa.`),
        err('TR11', cruz, `Base por altura entre 2 está bien, pero la altura sobre la base se mide con ${l}, no con ${otra}.`),
        err('TRCT-AREA-MITAD', sinM, 'Base y altura están bien, pero falta dividir entre 2.'),
        err('TR11', `−${cruz}`, `Usa ${otra} en vez de ${l} y además le deja el signo: un área no puede ser negativa.`),
        err('TR12', `−${sinM}`, 'Base y altura están bien, pero falta dividir entre 2 y además queda el signo de la línea.'),
        err('TR11', base === 2 ? DOBLE[ho] : ho, `Usa ${otra} en vez de ${l} y además no divide entre 2.`),
      ],
      solucion: [[`La base mide ${base} y la altura es el largo de ${l} ${g}°, ${h}.`], ['Área = ', v('area', ok)]],
      _datos: { tri, g, expr: `area(${tri},${g})` },
    };
  }
  function areaExpr(rng) {
    const tri = rng.elegir(Object.keys(TRI)), q = rng.entero(1, 4), [base, l] = TRI[tri], s = sgn(l, q), otra = l === 'cos' ? 'sen' : 'cos', so = sgn(otra, q);
    const e = (sg, ln, b) => `${sg < 0 ? '−' : ''}${ln} θ${b === 1 ? '/2' : ''}`;
    const ok = e(s, l, base);
    return {
      enunciado: [TH, ` está en el cuadrante ${ROM[q]} y P es el extremo del arco θ${tri === 'OAT' ? '; T es el corte de OP con x = 1' : ''}.`], pregunta: [`¿Cuál es el área del triángulo ${tri}?`],
      datos: [D.area, D.largo, tri === 'OAT' ? D.tPunto : D.punto],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('TR12', e(-s, l, base), `Base y altura están bien, pero en el ${ROM[q]} esa expresión daría un área con el signo cambiado.`),
        err('TR11', e(so, otra, base), `El signo está bien pensado, pero la altura se mide con ${l} θ, no con ${otra} θ.`),
        err('TRCT-AREA-MITAD', base === 1 ? e(s, l, 2) : e(s, l, 1), base === 1 ? 'La altura está bien, pero falta dividir entre 2.' : 'La altura está bien, pero la base mide 2, no 1.'),
        err('TR11', e(-so, otra, base), `Usa ${otra} θ en vez de ${l} θ y además el signo contrario: daría un área con signo cambiado.`),
        err('TR12', base === 1 ? e(-s, l, 2) : e(-s, l, 1), 'Deja el signo de la línea y además se equivoca en la base o en el 2.'),
        err('TR11', base === 1 ? e(so, otra, 2) : e(so, otra, 1), `Usa ${otra} θ en vez de ${l} θ y además se equivoca en la base o en el 2.`),
      ],
      solucion: [[`La altura es el largo de ${l} θ, que en el ${ROM[q]} es ${s < 0 ? 'negativo: su largo es su opuesto' : 'positivo'}.`], ['Área = ', v('area', ok)]],
      _datos: { tri, q, expr: `aexpr(${tri},${q})` },
    };
  }
  const CUAD = [{ nom: 'ABA′P', qs: [3, 4], l: 'sen', fijo: 'B' }, { nom: 'AB′A′P', qs: [1, 2], l: 'sen', fijo: 'B′' }, { nom: 'BAB′P', qs: [2, 3], l: 'cos', fijo: 'A' }, { nom: 'BA′B′P', qs: [1, 4], l: 'cos', fijo: 'A′' }];
  function cuadrilatero(rng) {
    const c = rng.elegir(CUAD), q = rng.elegir(c.qs), s = sgn(c.l, q), otra = c.l === 'sen' ? 'cos' : 'sen', ok = `1 ${s < 0 ? '−' : '+'} ${c.l} θ`;
    return {
      enunciado: [TH, ` está en el cuadrante ${ROM[q]} y P es el extremo del arco θ.`], pregunta: [`¿Cuál es el área del cuadrilátero ${c.nom}?`],
      datos: [D.area, D.largo, D.punto],
      correcta: { clave: ok, texto: ok },
      errores: [
        err('TR12', `1 ${s < 0 ? '+' : '−'} ${c.l} θ`, `Partir en dos triángulos está bien, pero la altura de P es el largo de ${c.l} θ.`),
        err('TR11', `1 ${s < 0 ? '−' : '+'} ${otra} θ`, `La suma de dos triángulos está bien, pero la altura de P se mide con ${c.l} θ.`),
        err('TRCT-AREA-MITAD', `(1 ${s < 0 ? '−' : '+'} ${c.l} θ)/2`, 'Cada triángulo ya se dividió entre 2: su base es el diámetro, que mide 2.'),
        err('TRCT-AREA-MITAD', `${s < 0 ? '−' : ''}${c.l} θ`, `Ese es solo el triángulo con P; falta el de ${c.fijo}, que mide 1.`, `uno-${c.l}`),
        err('TR11', `1 ${s < 0 ? '+' : '−'} ${otra} θ`, `Usa ${otra} θ en vez de ${c.l} θ y además con el signo contrario.`),
      ],
      solucion: [['El diámetro lo parte en dos triángulos de base 2: uno con altura 1 y otro con la altura de P.'], ['Área = ', v('area', ok)]],
      _datos: { nom: c.nom, q, expr: `cuad(${c.nom},${q})` },
    };
  }

  const CONSTRUIR = { cuadrante, coterminal, sentidos, coordenadas, comparar, radianes, corte, lado, 'de-tangente': deTangente,
    reciproca, puede, 'valores-k': valoresK, varia, entre, expresion, area, 'area-expr': areaExpr, cuadrilatero };
  const TIPOS_POR_IDEA = {
    'arcos-reales': ['cuadrante', 'coterminal', 'sentidos'],
    'lineas-seno-coseno': ['coordenadas', 'comparar', 'radianes'],
    'lineas-tangente-cotangente': ['corte', 'lado', 'de-tangente'],
    'lineas-secante-cosecante': ['reciproca', 'puede', 'valores-k'],
    'variacion-cuadrantes': ['varia', 'entre', 'expresion'],
    'areas-ct': ['area', 'area-expr', 'cuadrilatero'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las seis ideas.
  const PAPEL = { 'papel-1': 'cuadrante', 'papel-2': 'coordenadas', 'papel-3': 'corte', 'papel-4': 'reciproca', 'papel-5': 'entre',
    'papel-6': 'area', 'papel-7': 'expresion', 'papel-8': 'area-expr' };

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
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: pr.correcta, errores, rng, total: Math.min(5, errores.length + 1) }); } catch (e) { continue; }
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

  return { id: ID, titulo: 'Circunferencia trigonométrica', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
