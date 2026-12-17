// Pruebas de nucleo/periodica3d.js (escena de la mesa «La tabla en columnas», quimica.tabla-periodica). Los valores
// esperados están escritos aquí a mano, de las fuentes que cita el módulo (NIST, Clementi, Pauling-Allred, Andersen
// 1999), y no salen del módulo.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./periodica3d.js');

test('lugar, clase y capas de elementos conocidos (a mano)', () => {
  assert.deepEqual([P.lugar(11).periodo, P.lugar(11).grupo, P.lugar(11).s], [3, 1, 'Na']);
  assert.deepEqual([P.lugar(35).periodo, P.lugar(35).grupo], [4, 17]);
  assert.deepEqual([P.lugar(26).periodo, P.lugar(26).grupo, P.lugar(26).bloque], [4, 8, 'd']);
  assert.deepEqual(P.capas(11), { niveles: [2, 8, 1], valencia: 1 });
  assert.deepEqual(P.capas(17), { niveles: [2, 8, 7], valencia: 7 });
  assert.deepEqual(P.capas(35), { niveles: [2, 8, 18, 7], valencia: 7 });
  assert.deepEqual(P.capas(24).niveles, [2, 8, 13, 1], 'el cromo: 4s¹ 3d⁵');
  assert.deepEqual(P.capas(2), { niveles: [2], valencia: 2 });
  assert.equal(P.clase(14), 'semimetal'); assert.equal(P.clase(13), 'metal'); assert.equal(P.clase(34), 'no metal'); assert.equal(P.clase(18), 'gas noble');
  assert.equal(P.clase(1), 'no metal');
});

test('valores y textos con su fuente', () => {
  assert.equal(P.valor('radio', 19), 243); assert.equal(P.texto('radio', 11), 'r = 190 pm');
  assert.equal(P.valor('ei', 2), 2372); assert.equal(P.texto('ei', 8), 'EI = 1314 kJ/mol');
  assert.equal(P.texto('en', 9), 'EN = 3,98'); assert.equal(P.valor('en', 10), null); assert.equal(P.texto('en', 10), 'EN: sin valor');
  assert.equal(P.texto('ae', 17), 'AE = −349 kJ/mol'); assert.equal(P.texto('ae', 9), 'AE = −328 kJ/mol');
  assert.equal(P.texto('ae', 7), 'AE: no forma anión estable');
  for (const z of [2, 4, 7, 10, 12, 18, 25, 30, 36]) assert.equal(P.valor('ae', z), null, `AE de Z = ${z}`);
  // Afinidades que coinciden con quimica.propiedades-periodicas (en valor absoluto).
  for (const [z, v] of [[1, 73], [3, 60], [6, 122], [8, 141], [9, 328], [11, 53], [14, 134], [15, 72], [16, 200], [17, 349], [19, 48], [35, 325]]) assert.equal(P.valor('ae', z), v);
  assert.equal(P.valor('metal', 19), 1); assert.equal(P.valor('metal', 2), 0);
  assert.equal(P.texto('metal', 11), 'EI = 496 kJ/mol');
  assert.ok(Math.abs(P.valor('metal', 11) - (2372 - 496) / (2372 - 419)) < 1e-12);
});

test('extremos de cada propiedad (a mano: el potasio el más grande y metálico; el flúor el más electronegativo)', () => {
  const s = z => P.lugar(z).s;
  assert.equal(s(P.extremo('radio', true)), 'K'); assert.equal(s(P.extremo('radio', false)), 'He');
  assert.equal(s(P.extremo('ei', true)), 'He'); assert.equal(s(P.extremo('ei', false)), 'K');
  assert.equal(s(P.extremo('en', true)), 'F');
  assert.equal(s(P.extremo('ae', true)), 'Cl', 'el cloro libera más que el flúor');
  assert.equal(s(P.extremo('metal', true)), 'K');
});

test('excepciones: las de la ionización son las del libro (Be–B, N–O, Mg–Al, P–S, Zn–Ga, As–Se) y Al–Ga en el grupo', () => {
  const par = p => P.excepciones(p).map(e => `${P.lugar(e.a).s}-${P.lugar(e.b).s}`).sort();
  assert.deepEqual(par('ei'), ['Al-Ga', 'As-Se', 'Be-B', 'Mg-Al', 'N-O', 'P-S', 'Zn-Ga'].sort());
  assert.deepEqual(par('metal'), par('ei'), 'el carácter metálico es el espejo de la ionización');
  assert.deepEqual(par('radio'), [], 'el radio calculado baja sin saltos en cada periodo y crece en cada grupo');
  assert.deepEqual(par('en'), ['Al-Ga', 'Si-Ge']);
  assert.ok(par('ae').includes('F-Cl'));
  assert.ok(P.esExcepcion('ei', 8) && !P.esExcepcion('ei', 7));
});

test('la escena: casillas, columna proporcional, átomo con sus capas y lo que dicen los rótulos', () => {
  const e = P.escena({ p: 'radio', z: 11 });
  assert.equal(e.datos.celdas.length, 36);
  const k = e.datos.celdas[18];                      // el potasio
  assert.equal(k.s, 'K'); assert.ok(Math.abs(k.alto - P.HMAX) < 1e-12);
  const na = e.datos.celdas[10];
  assert.ok(Math.abs(na.alto - 190 / 243 * P.HMAX) < 1e-12);
  assert.equal(e.datos.atomo.anillos.length, 3);
  assert.deepEqual(e.datos.atomo.anillos.map(a => a.electrones), [2, 8, 1]);
  assert.equal(e.datos.atomo.electrones.filter(x => x.valencia).length, 1);
  assert.equal(e.datos.atomo.electrones.length, 11);
  assert.equal(e.datos.rotulos.valor.texto, 'Na: r = 190 pm');
  assert.equal(e.datos.rotulos.periodo.texto, 'periodo 3: 3 capas');
  assert.equal(e.datos.rotulos.grupo.texto, 'grupo 1');
  assert.equal(e.datos.rotulos.z.texto, 'Z = 11');
  // El átomo más grande (radio a escala) es el del potasio; el más pequeño, el del helio.
  assert.ok(P.atomo(19).rOut > P.atomo(11).rOut && P.atomo(11).rOut > P.atomo(2).rOut);
  // Sin valor: la columna no existe.
  const ne = P.escena({ p: 'en', z: 10 }).datos.celdas[9];
  assert.equal(ne.alto, 0); assert.ok(ne.sinValor);
  // Flechas: el radio crece hacia la izquierda (x baja) y hacia abajo (z sube); la EI, al revés.
  const [fp, fg] = e.datos.flechas;
  assert.ok(fp.a[0] < fp.de[0] && fg.a[2] > fg.de[2]);
  const [gp, gg] = P.escena({ p: 'ei', z: 11 }).datos.flechas;
  assert.ok(gp.a[0] > gp.de[0] && gg.a[2] < gg.de[2]);
  assert.equal(P.escena({ p: 'metal', z: 1 }).datos.escalera.length, 4, 'Be|B, B sobre Al, Al|Si, Ga|Ge');
  assert.equal(P.escena({ p: 'radio', z: 1 }).datos.escalera.length, 0);
  assert.equal(P.escena({ p: 'radio', z: 11.4 }).sel, 11, 'Z con decimales (la animación) se redondea');
});

test('zEn: el punto de cada casilla da su elemento; fuera de la tabla, null', () => {
  const e = P.escena({ p: 'radio', z: 1 });
  for (const c of e.datos.celdas) assert.equal(P.zEn(c.x + 0.3, c.z - 0.3), c.Z);
  assert.equal(P.zEn(P.escena({ p: 'radio', z: 1 }).datos.atomo.centro[0], P.escena({ p: 'radio', z: 1 }).datos.atomo.centro[2]), null, 'el hueco');
  assert.equal(P.zEn(40, 0), null);
});

test('valores fuera de rango fallan', () => {
  assert.throws(() => P.lugar(37)); assert.throws(() => P.valor('masa', 1));
});
