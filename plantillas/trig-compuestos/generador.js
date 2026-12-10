/*
 * Generador «trig-compuestos»: la práctica de las cinco ideas de trigonometria.arcos-compuestos
 * (contenido/teoria/trigonometria/arcos-compuestos.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['trig-compuestos']) y en Node (require). No usa ningún motor: las cuentas
 * son fracciones exactas (ternas pitagóricas y tangentes racionales). Nuevo en la Etapa 15 (10 dic 2026; propuesta
 * docs/etapa15/propuesta-trigonometria.md).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las cinco ideas con el mismo peso.
 *   seno-suma          cuatro (1) con las cuatro razones · reves (2) la fórmula al revés · cuadrante (3) con cuadrantes
 *   coseno-diferencia  cuatro-cos (1) · reves-cos (2) · cuadrante-cos (3): cos(α ± β) y sen(α − β)
 *   tangente-suma      tan (1) tan(α ± β) · tan-inv (2) hallar tan β · vista (3) el ángulo con que se ve un objeto
 *   tres-angulos       tercera (1) tan C en un triángulo · suma-tri (2) la suma de las tres · noventa (3) suma de 90°
 *   una-sola-onda      maximo (1) mayor o menor valor · desplazado (2) con un número suelto · ropero (3) la diagonal
 *
 * Colores (cabecera de la teoría): los ángulos en carmín (ang, h) y lo pedido en violeta (r, f). Sin verde.
 * Datos: la fórmula que se usa, la pitagórica y los signos por cuadrante; nunca el valor pedido.
 * Errores: TR16 y TR12 (parciales, docs/investigacion/trigonometria-ideas-erroneas.md); los COMP-* son hipótesis
 * (propuesta, sección 9.7). Los ítems aco-01 (dos ángulos agudos con sus dos senos) y aco-02 (un edificio «tiene encima»
 * una antena) no salen aquí: ningún tipo usa esas frases.
 * Cuentas comprobadas con el juez propio (juez.js de esta carpeta), que no usa el generador (generador.test.js).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'trig-compuestos';
  const TRI = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v;
  const VARS = { ang: { nombre: 'un ángulo', color: 'h' }, r: { nombre: 'lo que se pide', color: 'f' } };
  const HIP = { respaldo: 'hipotesis', fuente: null }, PAR = { respaldo: 'parcial', fuente: TRI };
  const err = (id, texto, explicacion) => (texto === null || texto === undefined ? null
    : Object.assign({ id, clave: String(texto), texto: String(texto), explicacion }, /^TR\d/.test(id) ? PAR : HIP));
  const RES = (texto, extra = {}) => Object.assign({ correcta: { clave: texto, texto } }, extra);

  // ---- Fracciones exactas ----
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const Q = (p, q = 1) => { const m = mcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / m, s * q / m]; };
  const qS = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qR = (a, b) => qS(a, [-b[0], b[1]]);
  const qM = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qD = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
  const T = a => (a[0] === 0 ? '0' : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}${a[1] === 1 ? '' : '/' + a[1]}`);
  const Tp = a => (a[0] < 0 ? `(${T(a)})` : T(a));
  const UNO = Q(1);
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const SG = { 1: [1, 1], 2: [1, -1], 3: [-1, -1], 4: [-1, 1] };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  const NOM = { sen: 'seno', cos: 'coseno' };
  const otroOp = op => (op === '+' ? '−' : '+');
  const coma = (x, d) => x.toFixed(d).replace('.', ',');

  // ---- Datos (una línea cada uno) ----
  const D = {
    'sen+': 'sen(α + β) = sen α cos β + cos α sen β.', 'sen−': 'sen(α − β) = sen α cos β − cos α sen β.',
    'cos+': 'cos(α + β) = cos α cos β − sen α sen β.', 'cos−': 'cos(α − β) = cos α cos β + sen α sen β.',
    'tan+': 'tan(α + β) = (tan α + tan β) / (1 − tan α tan β).', 'tan−': 'tan(α − β) = (tan α − tan β) / (1 + tan α tan β).',
    pit: 'sen²x + cos²x = 1, para todo ángulo x.',
    signos: 'Cuadrante I: sen y cos positivos. II: solo sen positivo. III: ninguno. IV: solo cos positivo.',
    notables: 'sen 30° = cos 60° = 1/2, cos 30° = sen 60° = √3/2 y sen 45° = cos 45° = √2/2.',
    n120: 'sen 120° = sen 60° y cos 120° = −cos 60°.',
    cateto: 'En un triángulo rectángulo, la tangente de un ángulo es su cateto opuesto entre su cateto adyacente.',
    visual: 'θ es el ángulo entre las visuales a lo más alto y a lo más bajo del objeto.',
    tres180: 'Si A + B + C = 180°, tan A + tan B + tan C = tan A · tan B · tan C.',
    tri: 'Los ángulos de un triángulo suman 180°.',
    tres90: 'Si A + B + C = 90°, tan A tan B + tan B tan C + tan C tan A = 1.',
    aux: 'a sen x + b cos x = R sen(x + φ), con R = √(a² + b²).',
    rango: 'El seno de cualquier ángulo va de −1 a 1.',
    diag: 'La diagonal de un rectángulo de lados a y b mide √(a² + b²).',
  };

  // ===================== Ideas 1 y 2: seno y coseno de la suma y de la resta =====================
  function comp(fn, op, sa, ca, sb, cb) {
    if (fn === 'sen') return (op === '+' ? qS : qR)(qM(sa, cb), qM(ca, sb));
    return (op === '+' ? qR : qS)(qM(ca, cb), qM(sa, sb));
  }
  function dos(rng, qa, qb) {
    const i = rng.entero(0, TRIPLES.length - 1); let j = rng.entero(0, TRIPLES.length - 2); if (j >= i) j++;
    const t1 = TRIPLES[i], t2 = TRIPLES[j], g1 = rng.entero(0, 1), g2 = rng.entero(0, 1);
    return { sa: Q(SG[qa][0] * t1[g1], t1[2]), ca: Q(SG[qa][1] * t1[1 - g1], t1[2]), sb: Q(SG[qb][0] * t2[g2], t2[2]), cb: Q(SG[qb][1] * t2[1 - g2], t2[2]), qa, qb };
  }
  function cuenta(fn, op, sa, ca, sb, cb) {
    const [u1, v1, u2, v2] = fn === 'sen' ? [sa, cb, ca, sb] : [ca, cb, sa, sb], g = fn === 'sen' ? op : otroOp(op);
    return `${fn}(α ${op} β) = ${Tp(u1)} · ${Tp(v1)} ${g} ${Tp(u2)} · ${Tp(v2)}.`;
  }
  const CTX = { rueda: ['La canastilla de una rueda de la fortuna de radio 1 gira ', v('ang', 'α'), ' y después ', v('ang', 'β'), '.'], dos: ['Dos giros, ', v('ang', 'α'), ' y ', v('ang', 'β'), ', se hacen uno después del otro.'] };
  const cuatroDe = pares => function (rng) {
    const [fn, op] = rng.elegir(pares), { sa, ca, sb, cb } = dos(rng, 1, 1), otra = fn === 'sen' ? 'cos' : 'sen';
    const ok = comp(fn, op, sa, ca, sb, cb), fa = fn === 'sen' ? sa : ca, fb = fn === 'sen' ? sb : cb, rep = (op === '+' ? qS : qR)(fa, fb);
    const preg = `Si sen α = ${T(sa)}, cos α = ${T(ca)}, sen β = ${T(sb)} y cos β = ${T(cb)}, ¿cuánto vale ${fn}(α ${op} β)?`;
    return RES(T(ok), { enunciado: CTX.rueda, pregunta: [preg], datos: [D[fn + op]],
      errores: [err('TR16', T(rep), `El ${NOM[fn]} de una ${op === '+' ? 'suma' : 'resta'} no se reparte: lleva dos productos, no ${T(fa)} ${op} ${T(fb)}.`),
        err('COMP-SIGNO', T(comp(fn, otroOp(op), sa, ca, sb, cb)), `Los dos productos están bien, pero el signo del medio es «${fn === 'sen' ? op : otroOp(op)}».`),
        err('COMP-CRUCE', T(comp(otra, op, sa, ca, sb, cb)), `Esa cuenta es la del ${NOM[otra]}: mira en los datos qué se multiplica con qué.`),
        err('COMP-CRUCE-2', T(comp(otra, otroOp(op), sa, ca, sb, cb)), `Esa cuenta es de la fórmula del ${NOM[otra]}, no de la del ${NOM[fn]}.`)],
      solucion: [[cuenta(fn, op, sa, ca, sb, cb)], [`${fn}(α ${op} β) = `, v('r', T(ok))]], _datos: { pregunta: preg } });
  };
  const cuadranteDe = (pares, cA, cB) => function (rng) {
    const [fn, op] = rng.elegir(pares), { sa, ca, sb, cb, qa, qb } = dos(rng, rng.elegir(cA), rng.elegir(cB));
    const daA = rng.elegir(['sen', 'cos']), daB = rng.elegir(['sen', 'cos']), otra = fn === 'sen' ? 'cos' : 'sen', m = q => Q(-q[0], q[1]);
    const ok = comp(fn, op, sa, ca, sb, cb);
    const malA = daA === 'sen' ? comp(fn, op, sa, m(ca), sb, cb) : comp(fn, op, m(sa), ca, sb, cb);
    const malB = daB === 'sen' ? comp(fn, op, sa, ca, sb, m(cb)) : comp(fn, op, sa, ca, m(sb), cb);
    const preg = `Si ${daA} α = ${T(daA === 'sen' ? sa : ca)}, con α en el cuadrante ${ROM[qa]}, y ${daB} β = ${T(daB === 'sen' ? sb : cb)}, con β en el cuadrante ${ROM[qb]}, ¿cuánto vale ${fn}(α ${op} β)?`;
    return RES(T(ok), { enunciado: CTX.dos, pregunta: [preg], datos: [D[fn + op], D.pit, D.signos],
      errores: [err('TR12', T(malA), `La fórmula está bien usada, pero revisa el signo de la razón de α que faltaba, en el cuadrante ${ROM[qa]}.`),
        err('TR12-B', T(malB), `La fórmula está bien usada, pero revisa el signo de la razón de β que faltaba, en el cuadrante ${ROM[qb]}.`),
        err('COMP-SIGNO', T(comp(fn, otroOp(op), sa, ca, sb, cb)), `Las razones que faltaban están bien, pero el signo del medio es «${fn === 'sen' ? op : otroOp(op)}».`),
        err('COMP-CRUCE', T(comp(otra, op, sa, ca, sb, cb)), `Las razones que faltaban están bien, pero esa cuenta es la del ${NOM[otra]}.`)],
      solucion: [[`Por la pitagórica y los cuadrantes: sen α = ${T(sa)}, cos α = ${T(ca)}, sen β = ${T(sb)} y cos β = ${T(cb)}.`], [cuenta(fn, op, sa, ca, sb, cb)], [`${fn}(α ${op} β) = `, v('r', T(ok))]],
      _datos: { pregunta: preg } });
  };
  const SENN = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1', 120: '√3/2', 135: '√2/2', 150: '1/2' };
  const COSN = { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0', 120: '−1/2', 135: '−√2/2', 150: '−√3/2' };
  const menos = t => (t === '0' ? '0' : t[0] === '−' ? t.slice(1) : '−' + t);
  const PARES_REV = [[75, 15], [45, 15], [75, 45], [105, 15], [50, 10], [70, 20], [80, 40], [55, 35], [65, 25], [100, 20], [95, 25], [110, 10], [40, 20], [35, 25], [85, 5], [72, 18]];
  const revesDe = pares => function (rng) {
    const [fn, op] = rng.elegir(pares), [p, q] = rng.elegir(PARES_REV.filter(([a, b]) => { const t = op === '+' ? a + b : a - b; return SENN[t] !== undefined && t <= 120; }));
    const tot = op === '+' ? p + q : p - q, otro = op === '+' ? p - q : p + q, T1 = fn === 'sen' ? SENN : COSN, T2 = fn === 'sen' ? COSN : SENN, g = fn === 'sen' ? op : otroOp(op);
    const expr = fn === 'sen' ? `sen ${p}° cos ${q}° ${g} cos ${p}° sen ${q}°` : `cos ${p}° cos ${q}° ${g} sen ${p}° sen ${q}°`, preg = `¿Cuánto vale ${expr}?`;
    return RES(T1[tot], { enunciado: ['Esta expresión tiene la forma de una de las fórmulas de arcos compuestos.'], pregunta: [preg], datos: [D[fn + op], D.notables, D.n120],
      errores: [err('COMP-CRUCE', T2[tot], `El ángulo, ${tot}°, está bien, pero esa forma es la del ${NOM[fn]}.`),
        err('COMP-SIGNO', T1[otro], `Con el signo «${g}», esa forma ${op === '+' ? 'suma' : 'resta'} los ángulos: ${p}° ${op} ${q}°.`),
        err('TR12', menos(T1[tot]), `El ángulo, ${tot}°, está bien, pero su ${NOM[fn]} tiene el otro signo.`),
        err('COMP-PARECIDO', '1', 'Lo que da 1 es sen²x + cos²x, con un solo ángulo. Aquí hay dos ángulos.')],
      solucion: [[`Es la fórmula del ${NOM[fn]} de una ${op === '+' ? 'suma' : 'resta'}, leída de derecha a izquierda.`], [`${fn}(${p}° ${op} ${q}°) = ${fn} ${tot}° = `, v('r', T1[tot])]],
      _datos: { pregunta: preg } });
  };
  const P1 = [['sen', '+']], P2 = [['cos', '+'], ['cos', '−'], ['sen', '−']];

  // ===================== Idea 3: la tangente =====================
  const TANS = [[1, 2], [1, 3], [2, 1], [3, 1], [1, 4], [3, 4], [2, 3], [1, 5], [3, 2], [4, 3], [2, 5], [1, 7], [5, 1], [3, 5], [4, 1], [5, 2]].map(([p, q]) => Q(p, q));
  const tanC = (op, x, y) => { const den = (op === '+' ? qR : qS)(UNO, qM(x, y)); return den[0] === 0 ? null : qD((op === '+' ? qS : qR)(x, y), den); };
  function errTan(op, x, y, ok) {
    const num = (op === '+' ? qS : qR)(x, y), den = (op === '+' ? qR : qS)(UNO, qM(x, y)), denMal = (op === '+' ? qS : qR)(UNO, qM(x, y));
    return [err('TR16', T(num), `Esa es solo la ${op === '+' ? 'suma' : 'resta'} de las tangentes. Falta dividir entre 1 ${otroOp(op)} ${T(x)} · ${Tp(y)}.`),
      denMal[0] !== 0 ? err('COMP-DENSIGNO', T(qD(num, denMal)), `El numerador está bien, pero el denominador lleva el signo contrario al de arriba.`) : null,
      ok[0] !== 0 ? err('COMP-INVIERTE', T(qD(den, num)), `Las dos cuentas están bien, pero la división va al revés: ${T(num)} entre ${Tp(den)}.`) : null,
      err('COMP-PROD', T(qM(x, y)), 'Ese es el producto de las tangentes, que va solo en el denominador.')];
  }
  const pasosTan = (op, x, y, ok, nombre) => [[`Numerador: ${T(x)} ${op} ${Tp(y)} = ${T((op === '+' ? qS : qR)(x, y))}. Denominador: 1 ${otroOp(op)} ${T(x)} · ${Tp(y)} = ${T((op === '+' ? qR : qS)(UNO, qM(x, y)))}.`], [`${nombre} = `, v('r', T(ok))]];
  function tan(rng) {
    const op = rng.elegir(['+', '−']), x = rng.elegir(TANS), y = rng.elegir(TANS), ok = tanC(op, x, y);
    if (!ok || T(x) === T(y) || ok[1] > 60) return null;
    const preg = `Si tan α = ${T(x)} y tan β = ${T(y)}, ¿cuánto vale tan(α ${op} β)?`;
    return RES(T(ok), { enunciado: ['Una lámpara frente a una pared gira ', v('ang', 'α'), ` y después ${op === '+' ? 'sube' : 'baja'} `, v('ang', 'β'), '.'], pregunta: [preg], datos: [D['tan' + op]],
      errores: errTan(op, x, y, ok), solucion: pasosTan(op, x, y, ok, `tan(α ${op} β)`), _datos: { pregunta: preg } });
  }
  function tanInv(rng) {
    const x = rng.elegir(TANS), t = rng.elegir(TANS), ok = tanC('−', t, x);
    if (!ok || ok[0] <= 0 || T(x) === T(t) || ok[1] > 60) return null;
    const preg = `Si tan α = ${T(x)} y tan(α + β) = ${T(t)}, ¿cuánto vale tan β?`;
    return RES(T(ok), { enunciado: ['Una lámpara gira ', v('ang', 'α'), ' y después sube ', v('ang', 'β'), ' más.'], pregunta: [preg], datos: [D['tan−'], 'β = (α + β) − α.'],
      errores: errTan('−', t, x, ok), solucion: [['β es la resta de α + β menos α: se usa la tangente de una resta.'], ...pasosTan('−', t, x, ok, 'tan β')], _datos: { pregunta: preg } });
  }
  const VISTAS = [['un edificio', 'una antena', 'la antena'], ['un muro', 'un letrero', 'el letrero'], ['una torre', 'un tanque de agua', 'el tanque'], ['un poste', 'un panel', 'el panel']];
  function vista(rng) {
    const [base, encima, corto] = rng.elegir(VISTAS), d = rng.elegir([4, 5, 6, 8, 10, 12]), h = rng.elegir([3, 4, 6, 8, 9, 10, 12]), e = rng.elegir([2, 3, 4, 5, 6]);
    const x = Q(h + e, d), y = Q(h, d), ok = tanC('−', x, y);
    if (!ok || ok[1] > 99) return null;
    const preg = `Sobre ${base} de ${h} m hay ${encima} de ${e} m de alto. Desde un punto del suelo, a ${d} m, ¿cuánto vale la tangente del ángulo θ con que se ve ${corto}?`;
    return RES(T(ok), { enunciado: ['El ángulo ', v('ang', 'θ'), ' con que se ve un objeto es la resta de dos ángulos de elevación.'], pregunta: [preg], datos: [D['tan−'], D.cateto, D.visual],
      errores: errTan('−', x, y, ok).concat([err('COMP-RAZON', T(Q(e, h + e)), `El ángulo sale de dos visuales, con tangentes ${T(x)} y ${T(y)}, no de dividir alturas.`)]),
      solucion: [[`La visual de arriba sube ${h + e} m en ${d} m y la de abajo, ${h} m: tan α = ${T(x)} y tan β = ${T(y)}.`], ...pasosTan('−', x, y, ok, 'tan θ')], _datos: { pregunta: preg } });
  }

  // ===================== Idea 4: tres ángulos =====================
  const T4 = [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [4, 1], [5, 1], [2, 3], [5, 2], [4, 3], [3, 4]].map(([p, q]) => Q(p, q));
  const T90 = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 4], [3, 5], [1, 7], [2, 7]].map(([p, q]) => Q(p, q));
  const terc = (x, y) => { const den = qR(qM(x, y), UNO); return den[0] === 0 ? null : qD(qS(x, y), den); };
  const terc90 = (x, y) => qD(qR(UNO, qM(x, y)), qS(x, y));
  const CTXT = ['Un banderín triangular tiene ángulos ', v('ang', 'A'), ', ', v('ang', 'B'), ' y ', v('ang', 'C'), '.'];
  function tercera(rng) {
    const x = rng.elegir(T4), y = rng.elegir(T4), ok = terc(x, y);
    if (!ok || T(x) === T(y) || ok[1] > 40) return null;
    const preg = `En un triángulo ABC, tan A = ${T(x)} y tan B = ${T(y)}. ¿Cuánto vale tan C?`;
    return RES(T(ok), { enunciado: CTXT, pregunta: [preg], datos: [D.tres180, D.tri],
      errores: [err('TR16', T(qS(x, y)), 'Esa es la suma de las dos tangentes dadas. Con tan C, la suma de las tres iguala a su producto.'),
        err('COMP-PROD', T(qM(x, y)), 'Ese es el producto de las dos tangentes dadas. Falta plantear la suma igual al producto, con tan C.'),
        err('COMP-SUPLEMENTO', T(Q(-ok[0], ok[1])), 'Esa es la tangente de A + B. La de C, que completa 180°, tiene el signo contrario.'),
        err('COMP-CONDICION', T(terc90(x, y)), 'Esa es la regla de los ángulos que suman 90°. En un triángulo suman 180°.')],
      solucion: [[`Con t = tan C: ${T(qS(x, y))} + t = ${T(qM(x, y))} · t.`], ['tan C = ', v('r', T(ok))]], _datos: { pregunta: preg } });
  }
  function sumaTri(rng) {
    const x = rng.elegir(T4), y = rng.elegir(T4), t = terc(x, y);
    if (!t || T(x) === T(y) || t[1] > 12) return null;
    const ok = qM(qM(x, y), t), preg = `En un triángulo ABC, tan A = ${T(x)} y tan B = ${T(y)}. ¿Cuánto vale tan A + tan B + tan C?`;
    return RES(T(ok), { enunciado: CTXT, pregunta: [preg], datos: [D.tres180, D.tri],
      errores: [err('COMP-OMITE', T(qS(x, y)), 'Esa es la suma de las dos tangentes dadas. Falta tan C, que sale de la regla.'),
        err('COMP-OMITE-2', T(t), 'Ese valor es tan C. Piden la suma de las tres tangentes.'),
        err('COMP-PROD', T(qM(x, y)), 'Ese es el producto de solo dos tangentes. El que iguala a la suma es el de las tres.'),
        err('COMP-SUPLEMENTO', T(qR(qS(x, y), t)), 'Tomaste tan C con el signo cambiado: esa es la tangente de A + B.')],
      solucion: [[`Primero tan C = ${T(t)}. La suma de las tres es igual a su producto: ${T(x)} · ${T(y)} · ${Tp(t)}.`], ['tan A + tan B + tan C = ', v('r', T(ok))]], _datos: { pregunta: preg } });
  }
  function noventa(rng) {
    const x = rng.elegir(T90), y = rng.elegir(T90), ok = terc90(x, y), mal = terc(x, y);
    if (T(x) === T(y) || ok[1] > 40) return null;
    const preg = `Si A + B + C = 90°, tan A = ${T(x)} y tan B = ${T(y)}, ¿cuánto vale tan C?`;
    return RES(T(ok), { enunciado: ['Tres ángulos, ', v('ang', 'A'), ', ', v('ang', 'B'), ' y ', v('ang', 'C'), ', suman un ángulo recto.'], pregunta: [preg], datos: [D.tres90],
      errores: [err('TR16', T(qS(x, y)), 'Esa es la suma de las dos tangentes. La regla junta los productos de a dos, que suman 1.'),
        err('COMP-INVIERTE', T(qD(UNO, ok)), 'Las cuentas están bien, pero la división va al revés: lo que falta para 1, entre la suma.'),
        mal ? err('COMP-CONDICION', T(Q(Math.abs(mal[0]), mal[1])), 'Esa es la regla de los ángulos que suman 180°. Aquí suman 90°.') : null,
        err('COMP-OMITE', T(qR(UNO, qM(x, y))), `Eso es lo que le falta al primer producto para llegar a 1. Falta dividirlo entre ${T(qS(x, y))}.`),
        err('COMP-DENSIGNO', T(qD(qS(UNO, qM(x, y)), qS(x, y))), 'El primer producto pasa restando: a 1 se le quita tan A · tan B, no se le suma.'),
        err('COMP-OMITE-2', T(qD(UNO, qS(x, y))), 'Falta el producto tan A · tan B: también cuenta entre los que suman 1.')],
      solucion: [[`Con t = tan C: ${T(qM(x, y))} + ${T(qS(x, y))} · t = 1.`], ['tan C = ', v('r', T(ok))]], _datos: { pregunta: preg } });
  }

  // ===================== Idea 5: a sen x + b cos x =====================
  const TER5 = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20]];
  const nS = n => (n < 0 ? `−${-n}` : `${n}`);
  const CTX5 = ['La expresión depende de un solo ángulo, ', v('ang', 'x'), '.'];
  function maximo(rng) {
    const [p, q, r] = rng.elegir(TER5), [a, b] = rng.elegir([[p, q], [q, p]]), menosB = rng.elegir([false, true]), mayor = rng.elegir([true, false]), g = mayor ? 1 : -1;
    const preg = `¿Cuál es el ${mayor ? 'mayor' : 'menor'} valor de E = ${a} sen x ${menosB ? '−' : '+'} ${b} cos x, cuando x recorre todos los ángulos?`;
    return RES(nS(g * r), { enunciado: CTX5, pregunta: [preg], datos: [D.aux, D.rango],
      errores: [err('COMP-SUMA-AB', nS(g * (a + b)), 'El seno y el coseno no llegan a 1 en el mismo ángulo: el tope es R, no la suma de los coeficientes.'),
        err('COMP-EXTREMOS', nS(g * Math.max(a, b)), `Los dos términos aportan a la vez: el tope es R = √(${a}² + ${b}²), no el coeficiente mayor.`),
        err('COMP-RESTA-AB', nS(g * Math.abs(a - b)), `R sale de los cuadrados de los coeficientes: √(${a * a} + ${b * b}).`),
        err('COMP-OMITE', nS(-g * r), `R = ${r} está bien, pero piden el ${mayor ? 'mayor' : 'menor'} valor.`)],
      solucion: [[`R = √(${a * a} + ${b * b}) = ${r}; E va de −${r} a ${r}.`], [`${mayor ? 'Mayor' : 'Menor'} valor: `, v('r', nS(g * r))]], _datos: { pregunta: preg } });
  }
  function desplazado(rng) {
    const [p, q, r] = rng.elegir(TER5.slice(0, 5)), [a, b] = rng.elegir([[p, q], [q, p]]), c = rng.entero(2, 9) * rng.elegir([1, -1]), mayor = rng.elegir([true, false]), g = mayor ? 1 : -1;
    const ok = g * r + c, preg = `¿Cuál es el ${mayor ? 'mayor' : 'menor'} valor de E = ${a} sen x + ${b} cos x ${c < 0 ? '−' : '+'} ${Math.abs(c)}?`;
    return RES(nS(ok), { enunciado: CTX5, pregunta: [preg], datos: [D.aux, D.rango],
      errores: [err('COMP-SUMA-AB', nS(g * (a + b) + c), `El tope de la parte con seno y coseno es R = ${r}, no ${a} + ${b}.`),
        err('COMP-OMITE', nS(g * r), `R = ${r} está bien. Falta el número suelto, que se ${c < 0 ? 'resta' : 'suma'} siempre.`),
        err('COMP-SIGNO', nS(g * r - c), `R = ${r} está bien, pero el número suelto va con su signo.`),
        err('COMP-OMITE-2', nS(-g * r + c), `Piden el ${mayor ? 'mayor' : 'menor'} valor, no el ${mayor ? 'menor' : 'mayor'}.`)],
      solucion: [[`La parte con seno y coseno va de −${r} a ${r}; el número suelto se ${c < 0 ? 'resta' : 'suma'} después.`], [`${mayor ? 'Mayor' : 'Menor'} valor: `, v('r', nS(ok))]], _datos: { pregunta: preg } });
  }
  // Cada medida con un objeto que la tiene de verdad (auditoría, 10 dic: salían refrigeradoras de 2,4 m de fondo).
  const ROP = [[2.4, 1, 2.6, 'Un ropero'], [2.4, 0.7, 2.5, 'Un estante'], [2.1, 2, 2.9, 'Un ropero'], [1.5, 0.8, 1.7, 'Una refrigeradora'], [2, 1.5, 2.5, 'Un ropero'],
    [1.2, 0.5, 1.3, 'Un estante'], [1.6, 1.2, 2, 'Una vitrina'], [1.8, 2.4, 3, 'Una vitrina'], [0.9, 1.2, 1.5, 'Una cómoda'], [1.2, 1.6, 2, 'Una vitrina']];
  const met = x => `${coma(x, Math.round(x * 100) % 10 ? 2 : 1)} m`;
  function roperoT(rng) {
    const [a, b, r, cosa] = rng.elegir(ROP), fem = cosa.startsWith('Una');
    const preg = `${cosa} de ${met(a)} de alto y ${met(b)} de ancho está ${fem ? 'echada' : 'echado'} de costado. Al ${fem ? 'pararla' : 'pararlo'} girando sobre una esquina, ¿hasta qué altura sube su esquina más alta?`;
    return RES(met(r), { enunciado: ['Mientras gira un ángulo ', v('ang', 'x'), ', la altura de la esquina es la suma de dos aportes: el del alto y el del ancho.'], pregunta: [preg],
      datos: [D.diag, `${coma(a, 1)}² = ${coma(a * a, 2)} y ${coma(b, 1)}² = ${coma(b * b, 2)}.`],
      errores: [err('COMP-SUMA-AB', met(a + b), 'El alto y el ancho no aportan todo a la vez: la esquina llega hasta la diagonal, no a la suma.'),
        err('COMP-EXTREMOS', met(Math.max(a, b)), 'Ese es el lado más largo. A medio giro la esquina sube más: hasta la diagonal.'),
        err('COMP-SIN-RAIZ', met(a * a + b * b), 'Esa es la suma de los cuadrados de los lados. Falta sacar la raíz cuadrada.')],
      solucion: [[`La esquina sube hasta la diagonal: √(${coma(a * a, 2)} + ${coma(b * b, 2)}) = √${coma(r * r, 2)}.`], ['Sube hasta ', v('r', met(r))]], _datos: { pregunta: preg } });
  }

  const CONSTRUIR = { cuatro: cuatroDe(P1), reves: revesDe(P1), cuadrante: cuadranteDe(P1, [2], [1, 4]),
    'cuatro-cos': cuatroDe(P2), 'reves-cos': revesDe(P2), 'cuadrante-cos': cuadranteDe(P2, [2, 3, 4], [1, 2, 4]),
    tan, 'tan-inv': tanInv, vista, tercera, 'suma-tri': sumaTri, noventa, maximo, desplazado, ropero: roperoT };
  const TIPOS_POR_IDEA = {
    'seno-suma': ['cuatro', 'reves', 'cuadrante'],
    'coseno-diferencia': ['cuatro-cos', 'reves-cos', 'cuadrante-cos'],
    'tangente-suma': ['tan', 'tan-inv', 'vista'],
    'tres-angulos': ['tercera', 'suma-tri', 'noventa'],
    'una-sola-onda': ['maximo', 'desplazado', 'ropero'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las cinco ideas.
  const PAPEL = { 'papel-1': 'cuatro', 'papel-2': 'cuatro-cos', 'papel-3': 'tan', 'papel-4': 'maximo', 'papel-5': 'reves',
    'papel-6': 'tercera', 'papel-7': 'cuadrante-cos', 'papel-8': 'vista' };

  // El valor de un texto simple («−3/5», «12», «2,5 m»), para no dejar un distractor a menos del 2 % de la correcta.
  const valor = t => { const m = /^(−?)(\d+(?:,\d+)?)(?:\/(\d+))?(?: m)?$/.exec(t); return m ? (m[1] ? -1 : 1) * Number(m[2].replace(',', '.')) / (m[3] ? Number(m[3]) : 1) : NaN; };
  const lejos = (e, ok) => { const a = valor(e.texto), b = valor(ok); return !(Number.isFinite(a) && Number.isFinite(b)) || Math.abs(a - b) > 0.02 * Math.abs(b); };
  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (!pr || !pr.correcta.texto) continue;
      const errores = pr.errores.filter(e => e && e.texto && e.texto !== 'undefined' && e.clave !== pr.correcta.clave && lejos(e, pr.correcta.texto));
      const unicos = []; for (const e of errores) if (!unicos.some(u => u.clave === e.clave)) unicos.push(e);
      if (unicos.length < 3) continue;
      for (let i = unicos.length - 1; i > 0; i--) { const j = rng.entero(0, i); [unicos[i], unicos[j]] = [unicos[j], unicos[i]]; }
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: pr.correcta, errores: unicos.slice(0, 4), rng, total: Math.min(5, unicos.length + 1) }); } catch (e) { continue; }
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

  return { id: ID, titulo: 'Suma y diferencia de ángulos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
