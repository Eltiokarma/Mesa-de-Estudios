// Pruebas de la pieza «quim-tabla-3d» (Mesa 5): el respaldo plano y el alt muestran lo que calcula nucleo/periodica3d.js,
// la forma depende solo de la propiedad (mover lleva lo demás) y girar no cambia la figura (la vista es del marco).
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
require('./quim-tabla-3d.js');
const P = require('../../periodica3d.js');
const Q = Kit.piezas['quim-tabla-3d'];

test('registrada como pieza viva, con respaldo, alt y montar', () => {
  assert.equal(typeof Q.dibujar, 'function'); assert.equal(typeof Q.alt, 'function'); assert.equal(typeof Q.montar, 'function');
  assert.equal(typeof Q.spec.forma, 'function'); assert.equal(typeof Q.spec.mover, 'function');
  assert.ok(Q.spec.ambiente, 'usa la atmósfera de las mesas');
});

test('el respaldo plano: 36 casillas, una barra por cada valor, el marcado y los rótulos del motor', () => {
  for (const p of P.IDS) for (const z of [1, 11, 26, 35]) {
    const e = P.escena({ p, z }), s = Q.dibujar(e.datos);
    assert.ok(s.startsWith('<svg'), p);
    assert.equal((s.match(/<rect /g) || []).length, 36 + e.datos.celdas.filter(c => !c.sinValor).length, `${p} ${z}: casillas y barras`);
    assert.equal((s.match(/stroke-width="2"/g) || []).length, 1, 'una sola casilla marcada');
    assert.ok(s.includes(e.datos.rotulos.valor.texto) && s.includes(e.datos.rotulos.periodo.texto) && s.includes(e.datos.rotulos.grupo.texto) && s.includes(`Z = ${z}`));
    // El átomo: tantos anillos como capas y tantos puntos como electrones.
    assert.equal((s.match(/stroke="var\(--c-i/g) || []).length, P.capas(z).niveles.length);
    assert.equal((s.match(/fill="var\(--c-f/g) || []).length, P.capas(z).valencia);
    assert.equal((s.match(/<circle cx="[^"]+" cy="3"/g) || []).length, 0);
    assert.equal((s.match(/r="3" fill="none"/g) || []).length, e.datos.celdas.filter(c => c.excepcion).length, 'un anillo por excepción');
  }
});

test('la barra de cada casilla es proporcional a la columna del motor', () => {
  const e = P.escena({ p: 'radio', z: 1 }), s = Q.dibujar(e.datos);
  const alturas = [...s.matchAll(/class="kit-dato"/g)].length;
  assert.equal(alturas, 36);
  assert.doesNotMatch(s, /--c-d/, 'la unidad va sin verde: la propiedad, en tinta');
  const h = [...s.matchAll(/width="7\.2" height="([\d.]+)" class="kit-dato"/g)].map(m => +m[1]);
  // El potasio (243 pm) es la más alta; el helio (31 pm), la más baja.
  assert.equal(Math.max(...h), h[18]); assert.equal(Math.min(...h), h[1]);
  assert.ok(Math.abs(h[10] / h[18] - 190 / 243) < 0.01, 'sodio / potasio');
});

test('alt: dice la propiedad, el elemento con su valor y que solo el tamaño del átomo está a escala', () => {
  const a = Q.alt(P.escena({ p: 'ae', z: 17 }).datos);
  assert.match(a, /afinidad/); assert.match(a, /cloro \(Cl\)/); assert.match(a, /AE = −349 kJ\/mol/); assert.match(a, /solo el tamaño del átomo está a escala/);
});

test('forma: cambia con la propiedad, no con el elemento (mover lo lleva); la vista no depende de los datos', () => {
  const f = (p, z) => Q.spec.forma(P.escena({ p, z }).datos);
  assert.equal(f('radio', 1), f('radio', 30));
  assert.notEqual(f('radio', 1), f('ei', 1));
  assert.deepEqual(Q.spec.vista(P.escena({ p: 'radio', z: 1 }).datos), Q.spec.vista(P.escena({ p: 'metal', z: 36 }).datos));
  // Girar es del marco: los mismos datos dan el mismo respaldo.
  assert.equal(Q.dibujar(P.escena({ p: 'en', z: 9 }).datos), Q.dibujar(P.escena({ p: 'en', z: 9 }).datos));
});

test('nota al tocar: la casilla dice su clase y si rompe la tendencia; el núcleo, sus protones', () => {
  const d = P.escena({ p: 'ei', z: 8 }).datos;
  assert.equal(Q.nota(d, { userData: { que: 'casilla' } }, { instanceId: 7 }), 'O, no metal; rompe la tendencia.');
  assert.equal(Q.nota(d, { userData: { que: 'casilla' } }, { instanceId: 9 }), 'Ne, gas noble.');
  assert.equal(Q.nota(d, { userData: { que: 'nucleo' } }), 'Núcleo: 8 protones (Z = 8).');
  assert.equal(Q.nota(P.escena({ p: 'en', z: 10 }).datos, { userData: { que: 'casilla' } }, { instanceId: 9 }), 'Ne, gas noble; sin valor de esta propiedad.');
});
