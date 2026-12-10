/*
 * Generador «trig-multiples»: la práctica de las cinco ideas de trigonometria.arcos-multiples
 * (contenido/teoria/trigonometria/arcos-multiples.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['trig-multiples']) y en Node (require). No usa ningún motor: las cuentas son fracciones
 * exactas y las identidades de la unidad. Nuevo en la Etapa 16 (10 dic 2026; docs/etapa16/propuesta-trigonometria.md).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las cinco ideas con el mismo peso.
 *   angulo-doble     sen-doble (1) con seno y coseno · cos-doble (2) con una razón · suma-doble (3) desde sen x ± cos x
 *   tangente-doble   tan-doble (1) · doble-con-tan (2) sen 2x o cos 2x con tan x · tan-cuadruple (3) duplicar dos veces
 *   degradacion      cuadrado-doble (1) · degrada-combo (2) a sen²x + b cos²x · cuarto (3) k sen²x cos²x con cos 4x
 *   angulo-mitad     mitad-cuadrado (1) · mitad-signo (2) con el intervalo de x · mitad-vuelta (3) con una vuelta de más
 *   angulo-triple    triple (1) · triple-cuadrante (2) cos 3x desde sen x · cociente-triple (3) con cos 2x
 * _datos: { idea, tipo, nivel, pregunta } (la pregunta tal como la ve el alumno: la lee el juez).
 * Errores: TR12 (docs/investigacion/trigonometria-ideas-erroneas.md, parcial); los TRAM-* son hipótesis.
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
  const ID = 'trig-multiples';
  const TRI = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v;
  const VARS = { x: { nombre: 'el ángulo', color: 'h' }, r: { nombre: 'lo que se pide', color: 'f' } };
  const HIP = { respaldo: 'hipotesis', fuente: null }, PAR = { respaldo: 'parcial', fuente: TRI };
  const err = (id, texto, explicacion) => (texto === null || texto === undefined ? null
    : Object.assign({ id, clave: String(texto), texto: String(texto), explicacion }, /^TR\d/.test(id) ? PAR : HIP));
  const R = (texto, extra = {}) => Object.assign({ correcta: { clave: texto, texto } }, extra);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const Q = (p, q = 1) => { const m = mcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / m, s * q / m]; };
  const qS = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qR = (a, b) => qS(a, [-b[0], b[1]]);
  const qM = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qD = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
  const qN = a => [-a[0], a[1]];
  const T = a => (a[0] === 0 ? '0' : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}${a[1] === 1 ? '' : '/' + a[1]}`);
  const Tp = a => (a[0] < 0 ? `(${T(a)})` : T(a));
  const UNO = Q(1), DOS = Q(2);
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const SG = { 1: [1, 1], 2: [1, -1], 3: [-1, -1], 4: [-1, 1] };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  const signo = s => (s > 0 ? 'positivo' : 'negativo');
  const FR = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [2, 7], [3, 7]];
  const D = {
    sen2: 'sen 2x = 2 sen x cos x.',
    cos2: 'cos 2x = cos²x − sen²x = 1 − 2\u00a0sen²x = 2\u00a0cos²x − 1.',   // espacio fijo: «2 / sen²x» se partía (lector, 10 dic)
    pit: 'sen²x + cos²x = 1.',
    signos: 'Cuadrante I: sen y cos positivos. II: solo sen positivo. III: ninguno. IV: solo cos positivo.',
    bin: '(a + b)² = a² + 2ab + b² y (a − b)² = a² − 2ab + b².',
    tan2: 'tan 2x = 2 tan x ÷ (1 − tan²x), si tan²x ≠ 1.',
    sc2: 'sen 2x = 2 tan x ÷ (1 + tan²x) y cos 2x = (1 − tan²x) ÷ (1 + tan²x).',
    dsen: 'sen²x = (1 − cos 2x) ÷ 2.',
    dcos: 'cos²x = (1 + cos 2x) ÷ 2.',
    da: 'sen²u = (1 − cos 2u) ÷ 2, para cualquier ángulo u.',
    msen: 'sen²(x/2) = (1 − cos x) ÷ 2.',
    mcos: 'cos²(x/2) = (1 + cos x) ÷ 2.',
    sen3: 'sen 3x = 3 sen x − 4 sen³x.',
    cos3: 'cos 3x = 4 cos³x − 3 cos x.',
  };
  const arma = (ctx, preg, datos, ok, errores, solucion) => R(T(ok), { enunciado: [ctx], pregunta: [preg], datos, errores,
    solucion: solucion.map((l, i) => (i === solucion.length - 1 ? [l, v('r', T(ok))] : [l])), _datos: { pregunta: preg } });

  // ---------- Idea 1: ángulo doble ----------
  function senDoble(rng) {
    const [a, b, c] = rng.elegir(TRIPLES), q = rng.entero(1, 4), [ss, sc] = SG[q], [p, r] = rng.elegir([[a, b], [b, a]]);
    const sen = Q(ss * p, c), cos = Q(sc * r, c), ok = qM(DOS, qM(sen, cos));
    const preg = `Si sen x = ${T(sen)} y cos x = ${T(cos)}, ¿cuánto vale sen 2x?`;
    return arma('La canastilla P de una rueda de radio 1 giró un ángulo x; otra canastilla giró el doble.', preg, [D.sen2], ok, [
      err('TRAM-LINEAL', T(qM(DOS, sen)), `Duplicaste el seno. El seno del doble es 2 sen x cos x: falta multiplicar por el coseno, ${T(cos)}.`),
      err('TRAM-SIN-DOS', T(qM(sen, cos)), 'Multiplicaste bien el seno por el coseno. Falta el 2 de la fórmula.'),
      err('TR12', T(qN(ok)), `El tamaño está bien, pero revisa los signos: el producto de ${T(sen)} por ${T(cos)} es ${signo(ok[0])}.`),
      err('TRAM-POTENCIA', T(qM(sen, sen)), 'Elevaste el seno al cuadrado. sen 2x no es sen²x: el 2 duplica el ángulo.'),
    ], [`sen 2x = 2 · ${Tp(sen)} · ${Tp(cos)} = `]);
  }
  function cosDoble(rng) {
    const [u, w] = rng.elegir(FR), daSen = rng.elegir([true, false]), s = Q(rng.elegir([1, -1]) * u, w), s2 = qM(s, s), f = daSen ? 'sen' : 'cos';
    const ok = daSen ? qR(UNO, qM(DOS, s2)) : qR(qM(DOS, s2), UNO);
    const preg = `Si ${f} x = ${T(s)}, ¿cuánto vale cos 2x?`;
    return arma('La canastilla P de una rueda giró un ángulo x; otra canastilla giró el doble.', preg, [D.cos2], ok, [
      err('TRAM-CRUZA', T(qN(ok)), `Usaste la forma de la otra razón. Con ${f} x va cos 2x = ${daSen ? '1 − 2 sen²x' : '2 cos²x − 1'}.`),
      err('TRAM-SIN-DOS', T(daSen ? qR(UNO, s2) : qR(s2, UNO)), `Elevaste bien al cuadrado: ${T(s2)}. Falta el 2 que multiplica al cuadrado.`),
      err('TRAM-LINEAL', T(qM(DOS, s)), 'Duplicaste el dato. El coseno del doble no es el doble de la razón.'),
      err('TRAM-SIN-CUADRADO', T(daSen ? qR(UNO, qM(DOS, s)) : qR(qM(DOS, s), UNO)), `La forma es la correcta, pero el dato va al cuadrado: ${T(s2)}.`),
    ], [`${f}²x = ${T(s2)}.`, daSen ? `cos 2x = 1 − 2 · ${T(s2)} = ` : `cos 2x = 2 · ${T(s2)} − 1 = `]);
  }
  const SUMAS = [['+', 7, 5], ['+', 6, 5], ['+', 5, 4], ['+', 4, 3], ['+', 1, 2], ['+', 1, 3], ['−', 1, 5], ['−', 1, 2], ['−', 1, 3], ['−', 3, 4], ['+', 1, 5], ['−', 2, 3], ['+', 3, 4], ['−', 2, 5]];
  function sumaDoble(rng) {
    const [op, u, w] = rng.elegir(SUMAS), m = Q(u, w), m2 = qM(m, m), mas = op === '+', ok = mas ? qR(m2, UNO) : qR(UNO, m2);
    const preg = `Si sen x ${op} cos x = ${T(m)}, ¿cuánto vale sen 2x?`;
    return arma('Un problema de examen sobre el ángulo x.', preg, [D.sen2, D.pit, D.bin], ok, [
      err('TRAM-SIGNO-DOBLE', T(qN(ok)), `Elevaste bien al cuadrado: ${T(m2)}. Pero el cuadrado de una ${mas ? 'suma' : 'resta'} da 1 ${mas ? '+' : '−'} sen 2x.`),
      err('TRAM-SIN-DOS', T(qD(ok, DOS)), 'Ese es el producto sen x cos x. Se pide sen 2x, que es dos veces ese producto.'),
      err('TRAM-SIN-UNO', T(m2), `Elevaste bien al cuadrado: ${T(m2)}. Falta el 1 que dejan sen²x + cos²x.`),
      err('TRAM-LINEAL', T(qM(DOS, m)), 'Duplicaste el dato. Para que aparezca sen 2x hay que elevar la condición al cuadrado.'),
    ], [`Al elevar al cuadrado: 1 ${mas ? '+' : '−'} sen 2x = ${T(m2)}.`, 'sen 2x = ']);
  }
  // ---------- Idea 2: tangente del doble ----------
  const TANS = [[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 1], [3, 1], [1, 5], [3, 2], [4, 3], [-1, 2], [-2, 1], [-1, 3], [2, 5], [-3, 4], [3, 5], [4, 1], [5, 2]];
  const tan2 = t => qD(qM(DOS, t), qR(UNO, qM(t, t)));
  function tanDoble(rng) {
    const t = Q(...rng.elegir(TANS)), t2 = qM(t, t), num = qM(DOS, t), den = qR(UNO, t2), ok = qD(num, den);
    const preg = `Si tan x = ${T(t)}, ¿cuánto vale tan 2x?`;
    return arma('El haz de una lámpara giró un ángulo x frente a una pared; otro haz giró el doble.', preg, [D.tan2], ok, [
      err('TRAM-LINEAL', T(num), `Duplicaste la tangente: ese es solo el numerador. Falta dividir entre 1 − tan²x, que es ${T(den)}.`),
      err('TRAM-DENOMINADOR', T(qD(num, qS(UNO, t2))), `El numerador está bien. Pero abajo va 1 − tan²x, que es ${T(den)}; con el más sale sen 2x.`),
      err('TRAM-RESTA-AL-REVES', T(qN(ok)), `El tamaño está bien. Pero el denominador es 1 − tan²x, en ese orden: ${T(den)}.`),
      err('TRAM-SIN-DOS', T(qD(t, den)), `El denominador, ${T(den)}, está bien. Arriba falta el 2.`),
      err('TRAM-SIN-CUADRADO', T(qD(num, qR(UNO, t))), `El numerador está bien. Pero abajo la tangente va al cuadrado: 1 − ${T(t2)} = ${T(den)}.`),
    ], [`Numerador: 2 · ${Tp(t)} = ${T(num)}. Denominador: 1 − ${T(t2)} = ${T(den)}.`, `tan 2x = ${Tp(num)} ÷ ${Tp(den)} = `]);
  }
  function dobleConTan(rng) {
    const t = Q(...rng.elegir(TANS)), t2 = qM(t, t), mas = qS(UNO, t2), men = qR(UNO, t2), num = qM(DOS, t), pideSen = rng.elegir([true, false]);
    const ok = pideSen ? qD(num, mas) : qD(men, mas), f = pideSen ? 'sen' : 'cos';
    const preg = `Si tan x = ${T(t)}, ¿cuánto vale ${f} 2x?`;
    return arma('El haz de una lámpara giró un ángulo x frente a una pared; otro haz giró el doble.', preg, [D.sc2], ok, pideSen ? [
      err('TRAM-DENOMINADOR', T(qD(num, men)), `Ese valor es tan 2x. El seno del doble lleva abajo 1 + tan²x: ${T(mas)}.`),
      err('TRAM-LINEAL', T(num), `Ese es solo el numerador. Falta dividir entre 1 + tan²x, que es ${T(mas)}.`),
      err('TRAM-SIN-DOS', T(qD(t, mas)), `El denominador, ${T(mas)}, está bien. Arriba falta el 2.`),
      err('TRAM-CRUZA', T(qD(men, mas)), 'Ese es cos 2x. El seno del doble lleva arriba 2 tan x.'),
      err('TR12', T(qN(qD(num, mas))), `El tamaño está bien. Pero 1 + tan²x siempre es positivo: el seno del doble tiene el signo de tan x, ${signo(t[0])}.`),
    ] : [
      err('TRAM-RESTA-AL-REVES', T(qN(ok)), `El tamaño está bien. Pero arriba va 1 − tan²x, en ese orden: ${T(men)}.`),
      err('TRAM-VOLTEA', T(qD(mas, men)), 'Volteaste la fracción: abajo va 1 + tan²x. Un coseno nunca pasa de 1.'),
      err('TRAM-CRUZA', T(qD(num, mas)), 'Ese es sen 2x. El coseno del doble lleva arriba 1 − tan²x.'),
      err('TRAM-SIN-DIVIDIR', T(men), `Ese es solo el numerador. Falta dividir entre 1 + tan²x, que es ${T(mas)}.`),
      err('TRAM-SIN-CUADRADO', T(qD(qR(UNO, t), qS(UNO, t))), `La forma es la correcta, pero la tangente va al cuadrado: tan²x = ${T(t2)}.`),
    ], [`tan²x = ${T(t2)}; abajo va 1 + ${T(t2)} = ${T(mas)}.`, `${f} 2x = ${Tp(pideSen ? num : men)} ÷ ${T(mas)} = `]);
  }
  function tanCuadruple(rng) {
    const t = Q(...rng.elegir([[1, 2], [1, 3], [2, 1], [3, 1], [1, 4], [2, 3], [1, 5], [3, 2], [-1, 2], [-1, 3]])), d = tan2(t), ok = tan2(d);
    const preg = `Si tan x = ${T(t)}, ¿cuánto vale tan 4x?`;
    return arma('Un haz de luz gira un ángulo x, y otro, cuatro veces ese ángulo: 4x.', preg, [D.tan2], ok, [
      err('TRAM-SIN-SEGUNDA', T(d), `Ese valor es tan 2x. Falta duplicar otra vez: tan 4x se arma con tan 2x = ${T(d)}.`),
      err('TRAM-LINEAL', T(qM(DOS, d)), `Hallaste bien tan 2x = ${T(d)}, pero después lo duplicaste. La segunda vez también va la fórmula entera.`),
      err('TRAM-RESTA-AL-REVES', T(qN(ok)), `El tamaño está bien. En el segundo paso el denominador es 1 − ${T(qM(d, d))}: revisa su signo.`),
      err('TRAM-LINEAL', T(qM(Q(4), t)), 'Multiplicaste la tangente por 4. La tangente del cuádruple no es el cuádruple de la tangente.'),
      err('TRAM-SIN-CUADRADO', d[0] === d[1] ? null : T(qD(qM(DOS, d), qR(UNO, d))), `Hallaste bien tan 2x = ${T(d)}. En el segundo paso, abajo va 1 − tan²2x = ${T(qR(UNO, qM(d, d)))}.`),
    ], [`tan 2x = ${T(d)}.`, `tan 4x = ${Tp(qM(DOS, d))} ÷ ${Tp(qR(UNO, qM(d, d)))} = `]);
  }
  // ---------- Idea 3: degradación ----------
  const COS2 = [[1, 2], [1, 3], [1, 4], [3, 5], [2, 3], [1, 5], [3, 4], [2, 5], [7, 25], [1, 9], [4, 5], [5, 13]];
  function cuadradoDoble(rng) {
    const [u, w] = rng.elegir(COS2), c = Q(rng.elegir([1, -1]) * u, w), pideSen = rng.elegir([true, false]), f = pideSen ? 'sen' : 'cos';
    const num = pideSen ? qR(UNO, c) : qS(UNO, c), otro = pideSen ? qS(UNO, c) : qR(UNO, c), ok = qD(num, DOS);
    const preg = `Si cos 2x = ${T(c)}, ¿cuánto vale ${f}²x?`;
    return arma('La canastilla P de una rueda giró un ángulo x; otra canastilla giró el doble.', preg, [D.dsen, D.dcos], ok, [
      err('TRAM-SIGNO-DEGRADA', T(qD(otro, DOS)), `Dividiste bien entre 2, pero ese es el otro cuadrado. Aquí va 1 ${pideSen ? '−' : '+'} cos 2x.`),
      err('TRAM-SIN-DIVIDIR', T(num), `El numerador, ${T(num)}, está bien. Falta dividirlo entre 2.`),
      err('TRAM-LINEAL', T(qD(c, DOS)), 'Tomaste la mitad del dato. La mitad va después de sumar o restar el dato a 1.'),
      err('TRAM-SIGNO-DEGRADA', T(otro), `Revisa el signo y la división: va (1 ${pideSen ? '−' : '+'} cos 2x) ÷ 2.`),
    ], [`${f}²x = (1 ${pideSen ? '−' : '+'} ${Tp(c)}) ÷ 2 = `]);
  }
  function degradaCombo(rng) {
    const [u, w] = rng.elegir(COS2.slice(0, 8)), c = Q(rng.elegir([1, -1]) * u, w), a = rng.entero(2, 6); let b = rng.entero(1, 6); if (b === a) b = a === 6 ? 1 : a + 1;
    const s2 = qD(qR(UNO, c), DOS), c2 = qD(qS(UNO, c), DOS), E = (p, q) => qS(qM(Q(a), p), qM(Q(b), q)), ok = E(s2, c2);
    const preg = `Si cos 2x = ${T(c)}, ¿cuánto vale E = ${a} sen²x + ${b === 1 ? '' : b + ' '}cos²x?`;
    return arma('La canastilla P de una rueda giró un ángulo x; otra canastilla giró el doble.', preg, [D.dsen, D.dcos], ok, [
      err('TRAM-SIGNO-DEGRADA', T(E(c2, s2)), `Los dos cuadrados, ${T(s2)} y ${T(c2)}, están bien, pero cambiados: el seno lleva 1 − cos 2x.`),
      err('TRAM-SIN-DIVIDIR', T(E(qR(UNO, c), qS(UNO, c))), 'Sumaste y restaste bien el dato a 1. Falta dividir cada cuadrado entre 2.'),
      err('TRAM-PITAGORICA', String(a + b), `Sacar factor común sirve si los coeficientes son iguales. Aquí son ${a} y ${b}.`),
      err('TRAM-LINEAL', T(E(c, c)), 'Pusiste el dato en lugar de cada cuadrado. cos 2x no es sen²x ni cos²x.'),
    ], [`sen²x = ${T(s2)} y cos²x = ${T(c2)}.`, `E = ${a} · ${T(s2)} + ${b} · ${T(c2)} = `]);
  }
  function cuarto(rng) {
    const [u, w] = rng.elegir(COS2.slice(0, 8)), c = Q(rng.elegir([1, -1]) * u, w), k = rng.elegir([8, 16]), ok = qM(Q(k, 8), qR(UNO, c));
    const preg = `Si cos 4x = ${T(c)}, ¿cuánto vale E = ${k} sen²x cos²x?`;
    return arma('Un problema de examen sobre el ángulo x.', preg, [D.sen2, D.da], ok, [
      err('TRAM-SIGNO-DEGRADA', T(qM(Q(k, 8), qS(UNO, c))), 'Llegaste bien a sen²2x. Pero el cuadrado de un seno se degrada con el signo menos.'),
      err('TRAM-SIN-DOS', T(qD(qR(UNO, c), DOS)), `Ese valor es sen²2x. Pero ${k} sen²x cos²x es ${k / 4} veces sen²2x.`),
      err('TRAM-SIN-DIVIDIR', T(qM(Q(k, 4), qR(UNO, c))), 'Degradaste con el signo correcto, pero falta dividir entre 2.'),
      err('TRAM-LINEAL', T(qM(Q(k), qM(c, c))), 'Pusiste el dato en lugar de cada razón. Hay que pasar por sen 2x.'),
    ], [`sen x cos x = sen 2x ÷ 2, así que E = ${k / 4} sen²2x.`, `E = ${k / 4} · (1 − ${Tp(c)}) ÷ 2 = `]);
  }
  // ---------- Idea 4: ángulo mitad ----------
  const MIT = [[7, 25, [3, 5], [4, 5]], [-7, 25, [4, 5], [3, 5]], [119, 169, [5, 13], [12, 13]], [-119, 169, [12, 13], [5, 13]], [1, 8, null, [3, 4]], [-1, 8, [3, 4], null],
    [7, 9, [1, 3], null], [-7, 9, null, [1, 3]], [1, 9, [2, 3], null], [-1, 9, null, [2, 3]], [17, 25, [2, 5], null], [-17, 25, null, [2, 5]]];
  function mitadCuadrado(rng) {
    const [u, w] = rng.elegir(COS2), c = Q(rng.elegir([1, -1]) * u, w), pideSen = rng.elegir([true, false]), f = pideSen ? 'sen' : 'cos';
    const num = pideSen ? qR(UNO, c) : qS(UNO, c), otro = pideSen ? qS(UNO, c) : qR(UNO, c), ok = qD(num, DOS);
    const preg = `Si cos x = ${T(c)}, ¿cuánto vale ${f}²(x/2)?`;
    return arma('La canastilla P de una rueda gira un ángulo x, y la canastilla M, la mitad.', preg, [D.msen, D.mcos], ok, [
      err('TRAM-SIGNO-DEGRADA', T(qD(otro, DOS)), `Dividiste bien entre 2, pero ese es el otro cuadrado. Aquí va 1 ${pideSen ? '−' : '+'} cos x.`),
      err('TRAM-SIN-DIVIDIR', T(num), `El numerador, ${T(num)}, está bien. Falta dividirlo entre 2.`),
      err('TRAM-LINEAL', T(qD(c, DOS)), 'Tomaste la mitad del coseno. La mitad del ángulo no da la mitad del valor.'),
      err('TRAM-SIGNO-DEGRADA', T(otro), `Revisa el signo y la división: va (1 ${pideSen ? '−' : '+'} cos x) ÷ 2.`),
    ], [`${f}²(x/2) = (1 ${pideSen ? '−' : '+'} ${Tp(c)}) ÷ 2 = `]);
  }
  function mitad(rng, extra) {
    const [n, d, rs, rc] = rng.elegir(MIT), pideSen = rs && rc ? rng.elegir([true, false]) : !!rs, q = n > 0 ? rng.elegir([1, 4]) : rng.elegir([2, 3]);
    const lo = 90 * (q - 1) + (extra ? 360 : 0), hi = lo + 90, cm = Math.floor(((lo + hi) / 4) / 90) + 1, f = pideSen ? 'sen' : 'cos';
    const c = Q(n, d), raiz = Q(...(pideSen ? rs : rc)), sg = SG[cm][pideSen ? 0 : 1], cuad = qM(raiz, raiz), ok = Q(sg * raiz[0], raiz[1]), otra = pideSen ? rc : rs;
    // Siempre el intervalo de x: el cuadrante solo no decide el signo de x/2 (lector en frío, 10 dic).
    const preg = `Si cos x = ${T(c)} y ${lo}° < x < ${hi}°, ¿cuánto vale ${f}(x/2)?`;
    return arma(extra ? 'La canastilla P de una rueda da más de una vuelta: gira un ángulo x, y la canastilla M, la mitad.' : 'La canastilla P de una rueda gira un ángulo x, y la canastilla M, la mitad.', preg, [pideSen ? D.msen : D.mcos, D.signos], ok, [
      err('TRAM-CUADRANTE-ENTERO', T(qN(ok)), `El tamaño, ${T(raiz)}, está bien. Pero x/2 cae en el cuadrante ${ROM[cm]}, donde esa razón es ${signo(sg).replace(/o$/, 'a')}.`),
      err('TRAM-SIN-RAIZ', T(Q(sg * cuad[0], cuad[1])), `${T(cuad)} es el cuadrado. Falta sacar la raíz: ${T(raiz)}.`),
      err('TRAM-LINEAL', T(qD(c, DOS)), 'Tomaste la mitad del coseno. La mitad del ángulo no da la mitad del valor.'),
      otra ? err('TRAM-CRUZA', T(Q(sg * otra[0], otra[1])), `Ese tamaño es el de la otra razón de la mitad. Aquí va 1 ${pideSen ? '−' : '+'} cos x.`) : null,
      err('TRAM-SIN-DIVIDIR', T(pideSen ? qR(UNO, c) : qS(UNO, c)), 'Sumaste o restaste bien el coseno a 1. Falta dividir entre 2 y sacar la raíz.'),
    ], [`${f}²(x/2) = (1 ${pideSen ? '−' : '+'} ${Tp(c)}) ÷ 2 = ${T(cuad)}.`, `x/2 está entre ${lo / 2}° y ${hi / 2}°, en el cuadrante ${ROM[cm]}: ${f}(x/2) = `]);
  }
  const mitadSigno = rng => mitad(rng, false), mitadVuelta = rng => mitad(rng, true);
  // ---------- Idea 5: ángulo triple ----------
  const triple = (s, esSen) => { const s3 = qM(s, qM(s, s)); return esSen ? qR(qM(Q(3), s), qM(Q(4), s3)) : qR(qM(Q(4), s3), qM(Q(3), s)); };
  function tripleT(rng) {
    const [u, w] = rng.elegir(FR.slice(0, 8).concat([[1, 2]])), s = Q(rng.elegir([1, 1, -1]) * u, w), esSen = rng.elegir([true, false]), f = esSen ? 'sen' : 'cos', s3 = qM(s, qM(s, s)), ok = triple(s, esSen);
    const preg = `Si ${f} x = ${T(s)}, ¿cuánto vale ${f} 3x?`;
    return arma('La canastilla P de una rueda gira un ángulo x, y la canastilla R, el triple.', preg, [esSen ? D.sen3 : D.cos3], ok, [
      err('TRAM-LINEAL', T(qM(Q(3), s)), 'Triplicaste el dato. Falta el término con el cubo.'),
      err('TRAM-POTENCIA', T(s3), `Elevaste el dato al cubo. Eso es ${f}³x; en ${f} 3x, el 3 triplica el ángulo.`),
      err('TRAM-CRUZA-FORMULA', T(qN(ok)), `Las cuentas están bien, pero con el orden de la otra fórmula. Aquí va ${esSen ? '3 sen x − 4 sen³x' : '4 cos³x − 3 cos x'}.`),
      err('TRAM-SIN-CUATRO', T(esSen ? qR(qM(Q(3), s), s3) : qR(s3, qM(Q(3), s))), `El cubo, ${T(s3)}, está bien. Falta el 4 que lo multiplica.`),
    ], [`El cubo del dato es ${T(s3)}.`, esSen ? `sen 3x = ${T(qM(Q(3), s))} − ${Tp(qM(Q(4), s3))} = ` : `cos 3x = ${T(qM(Q(4), s3))} − ${Tp(qM(Q(3), s))} = `]);
  }
  function tripleCuadrante(rng) {
    const q = rng.entero(1, 4), [ss, sc] = SG[q], [p, r] = rng.elegir([[3, 4], [4, 3]]), daSen = rng.elegir([true, false]);
    const sen = Q(ss * p, 5), cos = Q(sc * r, 5), dato = daSen ? sen : cos, otro = daSen ? cos : sen, fd = daSen ? 'sen' : 'cos', fp = daSen ? 'cos' : 'sen';
    const ok = triple(otro, !daSen), mal = triple(qN(otro), !daSen);
    const preg = `Si ${fd} x = ${T(dato)} y x está en el cuadrante ${ROM[q]}, ¿cuánto vale ${fp} 3x?`;
    return arma('La canastilla P de una rueda gira un ángulo x, y la canastilla R, el triple.', preg, [daSen ? D.cos3 : D.sen3, D.pit, D.signos], ok, [
      err('TR12', T(mal), `La fórmula está bien, pero en el cuadrante ${ROM[q]} el ${fp === 'sen' ? 'seno' : 'coseno'} es ${signo(daSen ? sc : ss)}: ${fp} x = ${T(otro)}.`),
      err('TRAM-CRUZA', T(triple(dato, !daSen)), `Pusiste el dato en la fórmula. El dato es ${fd} x, y la fórmula de ${fp} 3x pide ${fp} x = ${T(otro)}.`),
      err('TRAM-LINEAL', T(qM(Q(3), otro)), `Hallaste bien ${fp} x = ${T(otro)}, pero lo triplicaste. Falta el término con el cubo.`),
      err('TRAM-CRUZA-FORMULA', T(triple(otro, daSen)), `Hallaste bien ${fp} x = ${T(otro)}, pero usaste el orden de la otra fórmula.`),
    ], [`En el cuadrante ${ROM[q]}, ${fp} x = ${T(otro)}; su cubo es ${T(qM(otro, qM(otro, otro)))}.`, `${fp} 3x = `]);
  }
  function cocienteTriple(rng) {
    const [u, w] = rng.elegir(COS2), c = Q(rng.elegir([1, -1]) * u, w), esSen = rng.elegir([true, false]), f = esSen ? 'sen' : 'cos';
    const ok = esSen ? qS(UNO, qM(DOS, c)) : qR(qM(DOS, c), UNO);
    const preg = `Si cos 2x = ${T(c)}, ¿cuánto vale ${f} 3x ÷ ${f} x?`;
    return arma('Un problema de examen sobre el ángulo x y su triple.', preg, [esSen ? D.sen3 : D.cos3, esSen ? D.dsen : D.dcos], ok, [
      err('TRAM-LINEAL', '3', `Daría 3 si ${f} 3x fuera el triple de ${f} x. Al dividir la fórmula queda ${esSen ? '3 − 4 sen²x' : '4 cos²x − 3'}.`),
      err('TRAM-SIN-DEGRADAR', T(esSen ? qR(Q(3), qM(Q(4), c)) : qR(qM(Q(4), c), Q(3))), `Dividiste bien la fórmula. Pero pusiste cos 2x en el lugar de ${f}²x: antes hay que degradar.`),
      err('TRAM-CRUZA-FORMULA', T(esSen ? qR(qM(DOS, c), UNO) : qS(UNO, qM(DOS, c))), `Ese es el cociente con la otra razón. Aquí queda ${esSen ? '1 + 2 cos 2x' : '2 cos 2x − 1'}.`),
      err('TRAM-SIN-UNO', T(qM(DOS, c)), `El término 2 cos 2x está bien. Falta ${esSen ? 'sumar' : 'restar'} 1.`),
    ], [esSen ? 'Al dividir queda 3 − 4 sen²x = 1 + 2 cos 2x.' : 'Al dividir queda 4 cos²x − 3 = 2 cos 2x − 1.', esSen ? `1 + 2 · ${Tp(c)} = ` : `2 · ${Tp(c)} − 1 = `]);
  }

  const CONSTRUIR = { 'sen-doble': senDoble, 'cos-doble': cosDoble, 'suma-doble': sumaDoble, 'tan-doble': tanDoble, 'doble-con-tan': dobleConTan, 'tan-cuadruple': tanCuadruple,
    'cuadrado-doble': cuadradoDoble, 'degrada-combo': degradaCombo, cuarto, 'mitad-cuadrado': mitadCuadrado, 'mitad-signo': mitadSigno, 'mitad-vuelta': mitadVuelta,
    triple: tripleT, 'triple-cuadrante': tripleCuadrante, 'cociente-triple': cocienteTriple };
  const TIPOS_POR_IDEA = {
    'angulo-doble': ['sen-doble', 'cos-doble', 'suma-doble'],
    'tangente-doble': ['tan-doble', 'doble-con-tan', 'tan-cuadruple'],
    degradacion: ['cuadrado-doble', 'degrada-combo', 'cuarto'],
    'angulo-mitad': ['mitad-cuadrado', 'mitad-signo', 'mitad-vuelta'],
    'angulo-triple': ['triple', 'triple-cuadrante', 'cociente-triple'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las cinco ideas.
  const PAPEL = { 'papel-1': 'sen-doble', 'papel-2': 'tan-doble', 'papel-3': 'cuadrado-doble', 'papel-4': 'triple', 'papel-5': 'cos-doble',
    'papel-6': 'mitad-signo', 'papel-7': 'suma-doble', 'papel-8': 'cociente-triple' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (!pr || !pr.correcta.texto) continue;
      // Ningún distractor a menos del 3 % de la correcta (35/36 contra 17/18 se confundía; auditoría, 10 dic).
      const fr = t => { const m = /^(−?)(\d+)(?:\/(\d+))?$/.exec(String(t)); return m ? (m[1] ? -1 : 1) * m[2] / (m[3] || 1) : null; };
      const vc = fr(pr.correcta.texto), lejos = e => { const vd = fr(e.texto); return vc === null || vd === null || Math.abs(vd - vc) > 0.03 * Math.max(Math.abs(vc), 1e-9); };
      const errores = pr.errores.filter(e => e && e.texto && e.clave !== pr.correcta.clave && lejos(e));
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

  return { id: ID, titulo: 'Ángulo doble, mitad y triple', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
