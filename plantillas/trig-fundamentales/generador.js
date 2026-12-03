/*
 * Generador «trig-fundamentales»: la práctica de las cinco ideas de trigonometria.identidades-fundamentales
 * (contenido/teoria/trigonometria/identidades-fundamentales.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['trig-fundamentales']) y en Node (require). No usa ningún motor: las
 * cuentas son fracciones exactas (ternas pitagóricas) y las identidades de la unidad. Nuevo en la Etapa 14 (3 dic 2026;
 * propuesta docs/etapa14/propuesta-trigonometria.md).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las cinco ideas con el mismo peso.
 *   pitagoricas            cuadrado (1) el otro cuadrado · valor (2) la otra razón con su signo · combo (3) k sen x + j cos x
 *   reciprocas-division    razon (1) tan, cot, sec o csc desde sen y cos · dominio (2) dónde falla · cociente (3) dividir entre cos x
 *   otras-pitagoricas      sec2 (1) sec²x o csc²x · sec (2) con su signo · pareja (3) sec x ± tan x
 *   simplificar-demostrar  reduce (1) · contra (2) un contraejemplo · no-identidad (3) cuál no es identidad
 *   auxiliares             aux (1) (sen x ± cos x)² desde el producto · cond (2) el producto desde la suma · examen (3)
 *
 * Colores (cabecera de la teoría): x carmín (x, h); lo vertical (sen, tan, csc) naranja (fv, o); lo horizontal (cos, cot,
 * sec) turquesa (fh, i). Sin verde. Datos: la identidad que se usa y los signos por cuadrante; nunca el valor pedido.
 * Errores: TR11, TR12 y TR16 (parciales, docs/investigacion/trigonometria-ideas-erroneas.md), TRPN-INVERSA (de la rama);
 * TRID-MUESTREO (documentado, Gür 2009); los demás TRID-* son hipótesis (propuesta, sección 8).
 * Los ítems tri-28 (tan x desde el seno o el coseno y el cuadrante) y tri-29 (sen x cos x desde sen x + cos x = 3/5 o
 * sen x − cos x = 5/7) no salen aquí: ningún tipo pide la tangente desde una razón y el cuadrante, y 3/5 y 5/7 no están en
 * la lista de condiciones.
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
  const ID = 'trig-fundamentales';
  const TRI = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v;
  const VARS = { x: { nombre: 'el ángulo', color: 'h' }, fv: { nombre: 'una razón vertical: sen, tan o csc', color: 'o' }, fh: { nombre: 'una razón horizontal: cos, cot o sec', color: 'i' }, r: { nombre: 'lo que se pide', color: 'f' } };
  const X = v('x', 'x');
  const VERT = { sen: 1, tan: 1, csc: 1 };
  const fnV = fn => v(VERT[fn] ? 'fv' : 'fh', fn);
  const HIP = { respaldo: 'hipotesis', fuente: null };
  const PAR = { respaldo: 'parcial', fuente: TRI };
  // TRID-MUESTREO: Gür (2009, pp. 71–72) según la investigación de la Etapa 14, que sigue por verificar: va como parcial.
  const DOC = { respaldo: 'parcial', fuente: 'docs/investigacion/etapa14/trigonometria.identidades-fundamentales.md' };
  const err = (id, texto, explicacion) => (texto === null || texto === undefined ? null
    : Object.assign({ id, clave: String(texto), texto: String(texto), explicacion }, /^TR\d/.test(id) || id === 'TRPN-INVERSA' ? PAR : id === 'TRID-MUESTREO' ? DOC : HIP));
  const R = (texto, extra = {}) => Object.assign({ correcta: { clave: texto, texto } }, extra);

  // ---- Fracciones exactas ----
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const Q = (p, q = 1) => { const m = mcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / m, s * q / m]; };
  const qS = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qR = (a, b) => qS(a, [-b[0], b[1]]);
  const qM = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qD = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
  const qN = a => [-a[0], a[1]];
  const T = a => (a[0] === 0 ? '0' : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}${a[1] === 1 ? '' : '/' + a[1]}`);
  const UNO = Q(1);
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const SG = { 1: [1, 1], 2: [1, -1], 3: [-1, -1], 4: [-1, 1] };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
  const signo = s => (s > 0 ? 'positivo' : 'negativo');

  // ---- Datos (una línea cada uno) ----
  const D = {
    pit: 'sen²x + cos²x = 1, para todo x.',
    signos: 'Cuadrante I: sen y cos positivos. II: solo sen positivo. III: ninguno. IV: solo cos positivo.',
    coc: 'sen x / cos x = tan x, si cos x ≠ 0; cos x / sen x = cot x, si sen x ≠ 0.',
    rec: 'sec x = 1/cos x, si cos x ≠ 0; csc x = 1/sen x, si sen x ≠ 0.',
    cero: 'sen x = 0 en 0° y 180°; cos x = 0 en 90° y 270°.',
    sec: '1 + tan²x = sec²x, si cos x ≠ 0.',
    csc: '1 + cot²x = csc²x, si sen x ≠ 0.',
    sgsec: 'La secante tiene el signo del coseno; la cosecante, el del seno.',
    dif: '(a + b)(a − b) = a² − b².',
    contra: 'Un contraejemplo es un giro donde los dos lados existen y dan distinto.',
    dom: 'Al simplificar, los giros excluidos siguen excluidos.',
    aux: '(sen x ± cos x)² = 1 ± 2 sen x cos x, con el mismo signo a los dos lados.',
    cuartas: 'sen⁴x + cos⁴x = 1 − 2 sen²x cos²x.',
    tc: 'tan x + cot x = 1 / (sen x cos x), con sen x ≠ 0 y cos x ≠ 0.',
  };

  // ===================== Idea 1: Pitágoras en la circunferencia =====================
  const FRS = [[1, 4], [1, 3], [2, 5], [3, 4], [1, 5], [2, 3], [3, 5], [4, 9], [5, 9], [7, 16], [9, 25]];
  function cuadrado(rng) {
    const r = Q(...rng.elegir(FRS)), da = rng.elegir(['sen', 'cos']), pide = da === 'sen' ? 'cos' : 'sen', ok = qR(UNO, r);
    return R(T(ok), {
      enunciado: ['La canastilla de una rueda de la fortuna de radio 1 gira un ángulo ', X, '.'],
      pregunta: [`Si ${da}²x = ${T(r)}, ¿cuánto vale ${pide}²x?`],
      datos: [D.pit],
      errores: [err('TRID-IGUALES', T(r), `Los dos cuadrados no valen lo mismo: juntos suman 1, así que ${pide}²x es lo que le falta a ${T(r)}.`),
        err('TRID-SIGNO', T(qS(UNO, r)), `Sumaste ${T(r)} a 1. ${pide}²x se despeja restando: 1 − ${T(r)}.`),
        err('TRID-UNO', '1', 'Ese 1 es la suma de los dos cuadrados; falta restar el que ya conoces.')],
      solucion: [[`${pide}²x = 1 − ${T(r)}.`], [`${pide}²x = `, v('r', T(ok))]],
      _datos: { pregunta: `Si ${da}²x = ${T(r)}, ¿cuánto vale ${pide}²x?` },
    });
  }
  function valor(rng) {
    const [a, b, c] = rng.elegir(TRIPLES), q = rng.entero(1, 4), [ss, sc] = SG[q], daSen = rng.elegir([true, false]);
    const [p, r] = rng.elegir([[a, b], [b, a]]);
    const sd = daSen ? ss : sc, sp = daSen ? sc : ss, fd = daSen ? 'sen' : 'cos', fp = daSen ? 'cos' : 'sen';
    const dato = T(Q(sd * p, c)), ok = T(Q(sp * r, c)), preg = `Si ${fd} x = ${dato} y x está en el cuadrante ${ROM[q]}, ¿cuánto vale ${fp} x?`;
    return R(ok, {
      enunciado: ['La canastilla P gira un ángulo ', X, '; su altura es sen x y su avance, cos x.'],
      pregunta: ['Si ', fnV(fd), ' ', X, ` = ${dato} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale `, fnV(fp), ' ', X, '?'],
      datos: [D.pit, D.signos],
      errores: [err('TR12', T(Q(-sp * r, c)), `El tamaño, ${r}/${c}, está bien; en el cuadrante ${ROM[q]} el signo es ${signo(sp)}.`),
        err('TRID-LINEAL', T(Q(sp * (c - p), c)), `Restaste ${p}/${c} de 1 sin elevar al cuadrado. Lo que suma 1 son los cuadrados.`),
        err('TRID-SIN-RAIZ', T(Q(sp * r * r, c * c)), `${r * r}/${c * c} es el cuadrado; falta sacar la raíz.`),
        err('TR11', T(Q(sp * p, c)), `${p}/${c} es el tamaño del dato. La otra razón sale de 1 − ${p * p}/${c * c}.`)],
      solucion: [[`${fp}²x = 1 − ${p * p}/${c * c} = ${r * r}/${c * c}; en el ${ROM[q]} es ${signo(sp)}.`], [fnV(fp), ' ', X, ' = ', v('r', ok)]],
      _datos: { pregunta: preg },
    });
  }
  function combo(rng) {
    const [a, b, c] = rng.elegir(TRIPLES.slice(0, 4)), q = rng.entero(1, 4), [ss, sc] = SG[q];
    const k = rng.entero(1, 2), j = rng.entero(1, 3), daCos = rng.elegir([true, false]);
    const sen = Q(ss * b, c), cos = Q(sc * a, c), E = (s, co) => qS(qM(Q(k * c), s), qM(Q(j * c), co));
    const ok = E(sen, cos);
    const dato = daCos ? `cos x = ${T(cos)}` : `sen x = ${T(sen)}`;
    const preg = `Si ${dato} y x está en el cuadrante ${ROM[q]}, ¿cuánto vale E = ${k * c} sen x + ${j * c} cos x?`;
    return R(T(ok), {
      enunciado: ['Un problema de examen con la identidad pitagórica.'],
      pregunta: [preg],
      datos: [D.pit, D.signos],
      errores: [err('TR12', T(daCos ? E(qN(sen), cos) : E(sen, qN(cos))), `La cuenta está bien, pero en el ${ROM[q]} el ${daCos ? 'seno' : 'coseno'} es ${signo(daCos ? ss : sc)}.`),
        err('TRID-LINEAL', T(daCos ? E(Q(ss * (c - a), c), cos) : E(sen, Q(sc * (c - b), c))), 'Restaste el dato de 1 sin elevar al cuadrado.'),
        err('TR11', T(daCos ? E(Q(ss * a, c), cos) : E(sen, Q(sc * b, c))), 'Usaste el mismo tamaño para el seno y el coseno.'),
        err('TRID-SIGNO-TODO', T(qN(ok)), 'Los dos signos quedaron al revés: mira en qué cuadrante está x.')],
      solucion: [[`sen x = ${T(sen)} y cos x = ${T(cos)}.`], ['E = ', v('r', T(ok))]],
      _datos: { pregunta: preg },
    });
  }

  // ===================== Idea 2: recíprocas y cocientes =====================
  function razon(rng) {
    const [a, b, c] = rng.elegir(TRIPLES), q = rng.entero(1, 4), [ss, sc] = SG[q], [p, r] = rng.elegir([[a, b], [b, a]]);
    const sen = Q(ss * p, c), cos = Q(sc * r, c), f = rng.elegir(['tan', 'cot', 'sec', 'csc']), inv = x => qD(UNO, x);
    const val = { tan: qD(sen, cos), cot: qD(cos, sen), sec: inv(cos), csc: inv(sen) }[f];
    const dis = {
      tan: [['TRPN-INVERSA', qD(cos, sen), 'Esa es la cotangente: cos x ÷ sen x.'], ['TR12', qN(val), 'La división está bien; el signo sale de dividir los dos signos.'], ['TRID-DIVIDE', qM(sen, cos), 'Multiplicaste; la tangente divide.']],
      cot: [['TRPN-INVERSA', qD(sen, cos), 'Esa es la tangente: sen x ÷ cos x.'], ['TR12', qN(val), 'La división está bien; el signo sale de dividir los dos signos.'], ['TRID-DIVIDE', qM(sen, cos), 'Multiplicaste; la cotangente divide.']],
      sec: [['TR11', inv(sen), 'Invertiste el seno: eso es la cosecante.'], ['TRID-NO-INVIERTE', cos, 'Ese es el coseno mismo; la secante es su recíproca.'], ['TR12', qN(val), 'Al invertir, el signo no cambia.']],
      csc: [['TR11', inv(cos), 'Invertiste el coseno: eso es la secante.'], ['TRID-NO-INVIERTE', sen, 'Ese es el seno mismo; la cosecante es su recíproca.'], ['TR12', qN(val), 'Al invertir, el signo no cambia.']],
    }[f];
    const preg = `Si sen x = ${T(sen)} y cos x = ${T(cos)}, ¿cuánto vale ${f} x?`;
    return R(T(val), {
      enunciado: ['Una lámpara gira un ángulo ', X, ' frente a dos paredes a 1 m.'],
      pregunta: ['Si ', fnV('sen'), ' ', X, ` = ${T(sen)} y `, fnV('cos'), ' ', X, ` = ${T(cos)}, ¿cuánto vale `, fnV(f), ' ', X, '?'],
      datos: [D.coc, D.rec],
      errores: dis.map(([id, x, e]) => err(id, T(x), e)).concat([err('TRID-PRODUCTO-UNO', '1', 'Da 1 el producto de dos recíprocas, no una sola razón.')]),
      solucion: [[`${f} x = ${{ tan: 'sen x ÷ cos x', cot: 'cos x ÷ sen x', sec: '1 ÷ cos x', csc: '1 ÷ sen x' }[f]}.`], [fnV(f), ' ', X, ' = ', v('r', T(val))]],
      _datos: { pregunta: preg },
    });
  }
  const DOM = [['sen x · csc x = 1', 's'], ['cos x · sec x = 1', 'c'], ['tan x · cot x = 1', 'sc'], ['tan x · cos x = sen x', 'c'],
    ['cot x · sen x = cos x', 's'], ['sec x · sen x = tan x', 'c'], ['csc x · cos x = cot x', 's'], ['sec x · csc x · cos x = csc x', 'sc'],
    ['csc x · tan x = sec x', 'sc'], ['cot x · sec x = csc x', 'sc']];
  const DOMT = { s: '0° y 180°', c: '90° y 270°', sc: '0°, 90°, 180° y 270°' };
  function dominio(rng) {
    const [ig, k] = rng.elegir(DOM), ok = DOMT[k], preg = `¿En qué ángulos de [0°; 360°⟩ falla la igualdad ${ig}?`;
    return R(ok, {
      enunciado: ['Una igualdad de recíprocas o de cocientes vale donde existen sus dos lados.'],
      pregunta: [preg],
      datos: [D.coc, D.rec, D.cero],
      errores: [err('TRID-DOMINIO', 'En ninguno: vale siempre', `En ${ok} un factor divide entre 0 y no existe.`),
        err('TR11', k !== 's' ? DOMT.s : null, k === 'c' ? 'Aquí nada divide entre el seno.' : 'También falla donde el coseno es 0.'),
        err('TR11-cos', k !== 'c' ? DOMT.c : null, k === 's' ? 'Aquí nada divide entre el coseno.' : 'También falla donde el seno es 0.'),
        err('TRID-DOMINIO-DE-MAS', k !== 'sc' ? DOMT.sc : null, `Solo fallan los giros donde algo divide entre 0: ${ok}.`)],
      solucion: [['Falla donde algún factor divide entre 0.'], [v('r', ok)]],
      _datos: { pregunta: preg },
    });
  }
  const TANS = [[-2, 1], [2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [-3, 2], [4, 1], [1, 3]];
  const COEF = [[1, 1, 1, -1], [2, 1, 1, -1], [1, 2, 1, 1], [2, -1, 1, 1], [3, 1, 1, -2], [1, -1, 2, 1], [1, 3, 2, -1]];
  const lin = (p, q, f, g) => `${p === 1 ? '' : p === -1 ? '−' : p} ${f} x ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q) + ' '}${g} x`.replace(/^ /, '').replace(/^− /, '−');
  function cociente(rng) {
    const t = Q(...rng.elegir(TANS)), [a, b, c, d] = rng.elegir(COEF);
    const num = qS(qM(Q(a), t), Q(b)), den = qS(qM(Q(c), t), Q(d));
    if (den[0] === 0 || num[0] === 0) return null;
    const ok = qD(num, den), cot = qD(UNO, t);
    const preg = `Si tan x = ${T(t)}, ¿cuánto vale E = (${lin(a, b, 'sen', 'cos')}) ÷ (${lin(c, d, 'sen', 'cos')})?`;
    return R(T(ok), {
      enunciado: ['Un cociente con seno y coseno, y su tangente conocida.'],
      pregunta: [preg],
      datos: [D.coc],
      errores: [err('TRID-INVIERTE', T(qD(den, num)), 'Quedó la fracción al revés: el numerador va arriba.'),
        err('TRPN-INVERSA', T(qD(qS(qM(Q(a), cot), Q(b)), qS(qM(Q(c), cot), Q(d)))), `Usaste la cotangente, ${T(cot)}, en lugar de la tangente.`),
        err('TRID-DIVIDE', T(num), 'Dividiste solo el numerador entre cos x.'),
        err('TR12', T(qN(ok)), 'Al reemplazar la tangente, un signo quedó cambiado.')],
      solucion: [['Se dividen el numerador y el denominador entre cos x, que no es 0.'], ['E = ', v('r', T(ok))]],
      _datos: { pregunta: preg },
    });
  }

  // ===================== Idea 3: otras dos pitagóricas =====================
  const CAT = [[3, 4], [4, 3], [5, 12], [12, 5], [8, 15], [15, 8], [7, 24], [24, 7], [20, 21], [21, 20], [9, 40], [12, 35]];
  function sec2(rng) {
    const [o, a] = rng.elegir(CAT), conTan = rng.elegir([true, false]), [fd, fp] = conTan ? ['tan', 'sec'] : ['cot', 'csc'];
    const t = Q(o, a), ok = qS(UNO, qM(t, t)), preg = `Si ${fd} x = ${T(t)}, ¿cuánto vale ${fp}²x?`;
    return R(T(ok), {
      enunciado: ['Una lámpara gira frente a una pared a 1 m; el haz es el lado largo del triángulo.'],
      pregunta: ['Si ', fnV(fd), ' ', X, ` = ${T(t)}, ¿cuánto vale `, fnV(fp), '²', X, '?'],
      datos: [conTan ? D.sec : D.csc],
      errores: [err('TRID-SIN-CUADRADO', T(qS(UNO, t)), `Sumaste 1 a ${fd} x; la identidad usa ${fd}²x.`),
        err('TRID-RESTA', T(qR(qM(t, t), UNO)), `Restaste 1. ${fp}²x es 1 más ${fd}²x.`),
        err('TRID-SIN-UNO', T(qM(t, t)), `Ese es ${fd}²x; falta sumarle 1.`)],
      solucion: [[`${fp}²x = 1 + ${T(qM(t, t))}.`], [fnV(fp), '²', X, ' = ', v('r', T(ok))]],
      _datos: { pregunta: preg },
    });
  }
  function secS(rng) {
    const [o, a] = rng.elegir(CAT), h = Math.round(Math.hypot(o, a)), q = rng.entero(1, 4), [ss, sc] = SG[q], conTan = rng.elegir([true, false]);
    const [fd, fp] = conTan ? ['tan', 'sec'] : ['cot', 'csc'], sp = conTan ? sc : ss;
    const dato = T(Q(ss * sc * o, a)), ok = T(Q(sp * h, a)), preg = `Si ${fd} x = ${dato} y x está en el cuadrante ${ROM[q]}, ¿cuánto vale ${fp} x?`;
    return R(ok, {
      enunciado: ['Una lámpara gira un ángulo ', X, ' frente a una pared a 1 m.'],
      pregunta: ['Si ', fnV(fd), ' ', X, ` = ${dato} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale `, fnV(fp), ' ', X, '?'],
      datos: [conTan ? D.sec : D.csc, D.sgsec, D.signos],
      errores: [err('TR12', T(Q(-sp * h, a)), `El tamaño está bien; en el ${ROM[q]} lleva signo ${signo(sp)}.`),
        err('TRID-SIN-RAIZ', T(Q(sp * h * h, a * a)), `Ese es ${fp}²x; falta la raíz.`),
        err('TRID-LINEAL', T(Q(sp * (a + o), a)), `Sumaste 1 a ${fd} x sin elevar al cuadrado.`),
        err('TRPN-INVERSA', T(Q(sp * a, h)), `Esa es la recíproca de ${fp} x.`)],
      solucion: [[`${fp}²x = 1 + ${o * o}/${a * a} = ${h * h}/${a * a}.`], [fnV(fp), ' ', X, ' = ', v('r', ok)]],
      _datos: { pregunta: preg },
    });
  }
  const MS = [[2, 1], [3, 1], [4, 1], [3, 2], [5, 2], [5, 3], [4, 3], [7, 2], [1, 2], [2, 5], [1, 3], [7, 4]];
  function pareja(rng) {
    const m = Q(...rng.elegir(MS)), inv = qD(UNO, m), sec = rng.elegir([true, false]), suma = rng.elegir([true, false]);
    const [f, g] = sec ? ['sec', 'tan'] : ['csc', 'cot'];
    const dado = `${f} x ${suma ? '+' : '−'} ${g} x`, pide = `${f} x ${suma ? '−' : '+'} ${g} x`, preg = `Si ${dado} = ${T(m)}, ¿cuánto vale ${pide}?`;
    return R(T(inv), {
      enunciado: ['Un problema de examen con una pareja de razones.'],
      pregunta: [preg],
      datos: [sec ? D.sec : D.csc, D.dif],
      errores: [err('TRID-IGUALES', T(m), `La suma y la resta no valen lo mismo: su producto es 1.`),
        err('TR12', T(qN(inv)), 'El producto de las dos es 1, positivo: tienen el mismo signo.'),
        err('TRID-LINEAL', T(qR(UNO, m)), 'Restaste el dato de 1; las dos se multiplican, no se suman.'),
        err('TRID-REPARTE', T(qR(qM(m, m), UNO)), 'Elevaste el dato al cuadrado y restaste 1; lo que vale 1 es el producto.')],
      solucion: [[`(${dado})(${pide}) = ${f}²x − ${g}²x = 1.`], [pide, ' = ', v('r', T(inv))]],
      _datos: { pregunta: preg },
    });
  }

  // ===================== Idea 4: demostrar no es probar valores =====================
  // La restricción que se anota al simplificar (el dominio no crece).
  const COND = { s: 'sen x ≠ 0', c: 'cos x ≠ 0', sc: 'sen x ≠ 0 y cos x ≠ 0' };
  const RED = [
    ['(1 − cos²x) ÷ sen x', 'sen x', [['sen²x', 'TRID-CANCELA'], ['cos x', 'TR11'], ['csc x', 'TRPN-INVERSA']], 's'],
    ['(1 − sen²x) ÷ cos x', 'cos x', [['cos²x', 'TRID-CANCELA'], ['sen x', 'TR11'], ['sec x', 'TRPN-INVERSA']], 'c'],
    ['(1 − sen²x) · sec x', 'cos x', [['sen x', 'TR11'], ['sec x', 'TRPN-INVERSA'], ['cos²x', 'TRID-CANCELA']], 'c'],
    ['(1 − cos²x) · csc x', 'sen x', [['cos x', 'TR11'], ['csc x', 'TRPN-INVERSA'], ['sen²x', 'TRID-CANCELA']], 's'],
    ['sec x − sen x · tan x', 'cos x', [['sec x', 'TRID-RESTA'], ['sen x', 'TR11'], ['1', 'TRID-PITAG']], 'c'],
    ['csc x − cos x · cot x', 'sen x', [['csc x', 'TRID-RESTA'], ['cos x', 'TR11'], ['1', 'TRID-PITAG']], 's'],
    ['tan x · cos x + sen x', '2 sen x', [['sen x', 'TRID-RESTA'], ['sen²x', 'TRID-SUMA-POTENCIA'], ['2 cos x', 'TR11']], 'c'],
    ['cot x · sen x + cos x', '2 cos x', [['cos x', 'TRID-RESTA'], ['cos²x', 'TRID-SUMA-POTENCIA'], ['2 sen x', 'TR11']], 's'],
    ['(1 + tan²x)(1 − sen²x)', '1', [['sec²x', 'TRID-CANCELA'], ['cos²x', 'TRID-RESTA'], ['tan²x', 'TRID-PITAG']], 'c'],
    ['(1 + cot²x)(1 − cos²x)', '1', [['csc²x', 'TRID-CANCELA'], ['sen²x', 'TRID-RESTA'], ['cot²x', 'TRID-PITAG']], 's'],
    ['(sec²x − 1) · cos²x', 'sen²x', [['cos²x', 'TR11'], ['1', 'TRID-PITAG'], ['tan²x', 'TRID-CANCELA']], 'c'],
    ['(csc²x − 1) · sen²x', 'cos²x', [['sen²x', 'TR11'], ['1', 'TRID-PITAG'], ['cot²x', 'TRID-CANCELA']], 's'],
  ];
  const PISTA = { TR11: 'Se cambió el seno por el coseno.', 'TRID-PITAG': 'La pitagórica se usó al revés.', 'TRID-CANCELA': 'Falta cancelar un factor, o sobra uno.',
    'TRPN-INVERSA': 'Ese es el recíproco del resultado.', 'TRID-RESTA': 'Falta uno de los términos.', 'TRID-SUMA-POTENCIA': 'Sumar dos iguales los duplica; no los eleva al cuadrado.' };
  function reduce(rng) {
    const [e, ok, dis, k] = rng.elegir(RED), preg = `Simplifica E = ${e}.`;
    return R(ok, {
      enunciado: ['Se pasa todo a seno y coseno y se usan identidades ya probadas.'],
      pregunta: [preg],
      datos: [D.pit, D.coc, D.rec, D.dom],
      errores: dis.map(([t, id]) => err(id, t, PISTA[id])),
      solucion: [['Con seno y coseno y la pitagórica.'], ['E = ', v('r', ok), `, con ${COND[k]}`]],
      _datos: { pregunta: preg },
    });
  }
  const CONTRA = [
    ['sen x + cos x = 1', [0, 90, 360], [45, 60, 180, 30, 135]], ['tan x = sen x', [0, 180, 360], [45, 60, 30]],
    ['sen²x = sen x', [0, 90, 180], [30, 270, 45]], ['cos²x = cos x', [0, 90, 270], [60, 180, 120]],
    ['(sen x + cos x)² = 1', [0, 90, 180, 270], [45, 30, 60]], ['sec x = cos x', [0, 180, 360], [60, 120, 45]],
    ['tan x = 1', [45, 225], [0, 60, 135]], ['cos x = 1 − sen x', [0, 90, 360], [180, 45, 30]],
  ];
  function contra(rng) {
    const [st, si, no] = rng.elegir(CONTRA), ok = rng.elegir(no), preg = `¿Cuál de estos giros es un contraejemplo de ${st}?`;
    return R(`${ok}°`, {
      enunciado: ['Una igualdad que falla en un solo giro ya no es identidad.'],
      pregunta: [preg],
      datos: [D.contra],
      errores: si.slice(0, 3).map(h => err('TRID-MUESTREO', `${h}°`, `En ${h}° los dos lados dan lo mismo: ese giro cumple.`))
        .concat([err('TRID-MUESTREO-NINGUNO', 'Ninguno: es una identidad', `No es identidad: en ${ok}° los dos lados dan distinto.`)]),
      solucion: [[`En ${ok}° los dos lados existen y dan distinto.`], [v('r', `${ok}°`)]],
      _datos: { pregunta: preg },
    });
  }
  const VERD = ['tan x · cot x = 1', 'sec²x − tan²x = 1', 'sen x · csc x = 1', '1 − cos²x = sen²x', 'cos x · tan x = sen x', 'csc²x = 1 + cot²x', 'cos x · sec x = 1', 'sen²x + cos²x = 1', 'csc x · tan x = sec x'];
  const FALS = ['sen x + cos x = 1', 'tan x + cot x = 1', 'sen²x − cos²x = 1', '1 + tan x = sec x', '(sen x + cos x)² = 1', 'sec x + csc x = 1', 'tan²x − sec²x = 1', 'sen x = 1 − cos x', 'sec x · sen x = cot x'];
  function noIdentidad(rng) {
    const f = rng.elegir(FALS), vs = VERD.slice(), tres = [];
    while (tres.length < 3) tres.push(vs.splice(rng.entero(0, vs.length - 1), 1)[0]);
    const preg = '¿Cuál de estas igualdades no es una identidad?';
    return R(f, {
      enunciado: ['Tres de estas igualdades se demuestran con las identidades de la unidad; una tiene un contraejemplo.'],
      pregunta: [preg],
      datos: [D.contra, D.pit, D.coc, D.rec],
      errores: tres.map((t, i) => err(i ? `TRID-MUESTREO-${i}` : 'TRID-MUESTREO', t, `${t} sí es identidad: vale donde existen sus dos lados.`)),
      solucion: [[`${f} tiene un contraejemplo.`], [v('r', f)]],
      _datos: { pregunta: preg },
    });
  }

  // ===================== Idea 5: el término doble =====================
  const PS = [[1, 3], [1, 4], [1, 5], [2, 5], [-1, 3], [-1, 4], [3, 8], [-2, 5], [1, 6], [-1, 5], [1, 8], [-3, 8]];
  function aux(rng) {
    const p = Q(...rng.elegir(PS)), mas = rng.elegir([true, false]), sg = mas ? '+' : '−';
    const ok = mas ? qS(UNO, qM(Q(2), p)) : qR(UNO, qM(Q(2), p)), preg = `Si sen x cos x = ${T(p)}, ¿cuánto vale (sen x ${sg} cos x)²?`;
    return R(T(ok), {
      enunciado: ['Un vitral cuadrado de lado sen x ± cos x.'],
      pregunta: [preg],
      datos: [D.aux],
      errores: [err('TR16', '1', 'Ese 1 es sen²x + cos²x; falta el término doble.'),
        err('TRID-SIGNO-DOBLE', T(mas ? qR(UNO, qM(Q(2), p)) : qS(UNO, qM(Q(2), p))), `Con ${mas ? 'la suma' : 'la resta'}, el término doble va con ${mas ? 'más' : 'menos'}.`),
        err('TRID-SIN-DOBLE', T(mas ? qS(UNO, p) : qR(UNO, p)), 'Falta el 2 del término doble.'),
        err('TRID-SIN-UNO', T(mas ? qM(Q(2), p) : qN(qM(Q(2), p))), 'Falta el 1 que dan sen²x + cos²x.')],
      solucion: [[`(sen x ${sg} cos x)² = 1 ${sg} 2 · ${p[0] < 0 ? `(${T(p)})` : T(p)}.`], [v('r', T(ok))]],
      _datos: { pregunta: preg },
    });
  }
  const MC = [[1, 2], [1, 3], [4, 3], [6, 5], [7, 5], [1, 5], [2, 3], [5, 4], [3, 4], [2, 5], [5, 6], [9, 7], [1, 4], [6, 7]];
  function cond(rng) {
    const m = Q(...rng.elegir(MC)), m2 = qM(m, m), mas = rng.elegir([true, false]), sg = mas ? '+' : '−';
    const dos = mas ? qR(m2, UNO) : qR(UNO, m2), ok = qD(dos, Q(2)), preg = `Si sen x ${sg} cos x = ${T(m)}, ¿cuánto vale sen x cos x?`;
    return R(T(ok), {
      enunciado: ['Un problema condicional: se conoce una combinación, no el ángulo.'],
      pregunta: [preg],
      datos: [D.aux],
      errores: [err('TRID-MITAD', T(dos), 'Ese es 2 sen x cos x; falta dividir entre 2.'),
        err('TRID-SIN-UNO', T(qD(m2, Q(2))), 'Al elevar al cuadrado aparece 1, y hay que pasarlo al otro lado.'),
        err('TRID-SIGNO-DOBLE', T(qN(ok)), `Con ${mas ? 'la suma' : 'la resta'}, el término doble va con ${mas ? 'más' : 'menos'}.`),
        err('TRID-SIN-CUADRADO', T(qD(mas ? qR(m, UNO) : qR(UNO, m), Q(2))), `Falta elevar ${T(m)} al cuadrado.`)],
      solucion: [[`1 ${sg} 2 sen x cos x = ${T(m2)}.`], ['sen x cos x = ', v('r', T(ok))]],
      _datos: { pregunta: preg },
    });
  }
  function examen(rng) {
    const p = Q(...rng.elegir(PS)), pT = T(p), tipo = rng.entero(0, 1);
    if (tipo === 0) {
      const ok = qD(UNO, p), preg = `Si sen x cos x = ${pT}, ¿cuánto vale tan x + cot x?`;
      return R(T(ok), {
        enunciado: ['Un problema de examen con una identidad auxiliar.'], pregunta: [preg], datos: [D.tc],
        errores: [err('TRID-NO-INVIERTE', pT, `tan x + cot x es 1 ÷ (sen x cos x): hay que invertir ${pT}.`),
          err('TRID-DOBLE', T(qM(Q(2), ok)), 'No aparece ningún 2: el numerador es sen²x + cos²x = 1.'),
          err('TRID-PRODUCTO-UNO', '1', 'Da 1 el producto tan x · cot x, no la suma.'),
          err('TR12', T(qN(ok)), 'El signo es el del producto sen x cos x.')],
        solucion: [[`tan x + cot x = 1 ÷ (${pT}).`], ['tan x + cot x = ', v('r', T(ok))]],
        _datos: { pregunta: preg },
      });
    }
    const p2 = qM(p, p), ok = qR(UNO, qM(Q(2), p2)), preg = `Si sen x cos x = ${pT}, ¿cuánto vale sen⁴x + cos⁴x?`;
    return R(T(ok), {
      enunciado: ['Un problema de examen con las cuartas.'], pregunta: [preg], datos: [D.cuartas],
      errores: [err('TRID-SIN-CUADRADO', T(qR(UNO, qM(Q(2), p))), `sen²x cos²x es el cuadrado de ${pT}.`),
        err('TRID-SIN-DOBLE', T(qR(UNO, p2)), 'Falta el 2: 1 − 2 sen²x cos²x.'),
        err('TRID-SIGNO-DOBLE', T(qS(UNO, qM(Q(2), p2))), 'El término doble se resta.')],
      solucion: [[`sen²x cos²x = ${T(p2)}.`], ['sen⁴x + cos⁴x = ', v('r', T(ok))]],
      _datos: { pregunta: preg },
    });
  }

  const CONSTRUIR = { cuadrado, valor, combo, razon, dominio, cociente, sec2, sec: secS, pareja, reduce, contra, 'no-identidad': noIdentidad, aux, cond, examen };
  const TIPOS_POR_IDEA = {
    pitagoricas: ['cuadrado', 'valor', 'combo'],
    'reciprocas-division': ['razon', 'dominio', 'cociente'],
    'otras-pitagoricas': ['sec2', 'sec', 'pareja'],
    'simplificar-demostrar': ['reduce', 'contra', 'no-identidad'],
    auxiliares: ['aux', 'cond', 'examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las cinco ideas.
  const PAPEL = { 'papel-1': 'cuadrado', 'papel-2': 'razon', 'papel-3': 'valor', 'papel-4': 'sec', 'papel-5': 'reduce',
    'papel-6': 'cond', 'papel-7': 'pareja', 'papel-8': 'examen' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (!pr || !pr.correcta.texto) continue;
      const errores = pr.errores.filter(e => e && e.texto && e.clave !== pr.correcta.clave);
      const unicos = []; for (const e of errores) if (!unicos.some(u => u.clave === e.clave)) unicos.push(e);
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

  return { id: ID, titulo: 'Identidades trigonométricas fundamentales', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
