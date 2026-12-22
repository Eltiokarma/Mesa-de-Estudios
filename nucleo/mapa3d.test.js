// Pruebas del motor de mapas (nucleo/mapa3d.js). Los valores de prueba se calcularon a mano con las fórmulas del terreno.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mapa3d.js');
const cerca = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const PS = Array.from({ length: 51 }, (_, i) => i * 2);

test('altitudes: cumbres, el río en los bordes y un punto de la ladera', () => {
  cerca(M.altura('cerro', 160, 0), 4175);              // 3800 + 375
  cerca(M.altura('cerro', -270, 0), 3937.955);         // 3800 + 375/e, a 430 m de la cumbre
  cerca(M.altura('cumbres', -170, 0), 4120);
  cerca(M.altura('cumbres', 330, -170), 4120);
  cerca(M.altura('quebrada', -600, M.rio(-600)), 3605);
  cerca(M.altura('quebrada', 600, M.rio(600)), 3809);  // 3605 + 0,17 · 1200
  cerca(M.altura('corte', 190, 90), 3860);             // el espejo de la laguna
});

test('de un punto, el mapa solo afirma entre qué curvas está', () => {
  assert.deepEqual(M.entre(4175), [4150, 4200]);
  assert.deepEqual(M.entre(3937.9), [3900, 3950]);
  assert.deepEqual(M.entre(4000), [4000, 4050]);
});

test('cada punto de una curva está a su cota, y la última del cerro es la de 4150 m', () => {
  for (const caso of M.CASOS.filter(c => c !== 'casa')) for (const c of M.curvas(caso)) for (const [a, b] of c.tramos) for (const q of [a, b])
    assert.ok(Math.abs(M.altura(caso, q[0], q[1]) - c.cota) < 8, `${caso} ${c.cota}: ${M.altura(caso, q[0], q[1])}`);
  assert.equal(Math.max(...M.curvas('cerro').map(c => c.cota)), 4150);
  assert.ok(M.curvas('corte', 0).every(c => c.tramos.every(t => t.every(q => q[1] <= 1e-6))), 'el corte no deja curvas delante de la línea');
});

test('cada frase recibe el juicio escrito a mano leyendo el mapa', () => {
  const CLAVE = {
    cerro: { A: 'choca', B: 'dice', C: 'nodice', D: 'choca' },
    quebrada: { A: 'nodice', B: 'dice', C: 'choca', D: 'choca' },
    cumbres: { A: 'dice', B: 'choca', C: 'dice', D: 'nodice' },
    casa: { A: 'choca', B: 'nodice', C: 'dice', D: 'nodice' },
  };
  for (const [caso, fs] of Object.entries(CLAVE)) for (const [frase, v] of Object.entries(fs)) for (const p of [0, 50, 100]) assert.equal(M.escena({ caso, frase, p }).veredicto, v, `${caso} ${frase}`);
  // En el corte depende de por dónde pasa la línea: por la loma (z = −96), por la laguna (z = 96).
  const v = p => 'ABCD'.split('').map(frase => M.escena({ caso: 'corte', frase, p }).veredicto);
  assert.deepEqual(v(30), ['choca', 'nodice', 'dice', 'choca']);
  assert.deepEqual(v(70), ['dice', 'nodice', 'choca', 'choca']);
});

test('todas las frases traen su porqué y su lectura cabe en 12 palabras', () => {
  const V = { dice: 'El mapa lo dice', choca: 'Choca con el mapa', nodice: 'El mapa no lo dice' };
  for (const caso of M.CASOS) for (const frase of 'ABCD') for (const p of PS) {
    const r = M.escena({ caso, frase, p });
    assert.ok(r.porque, `${caso} ${frase} ${p}`);
    assert.ok(`${V[r.veredicto]}: ${r.porque}`.split(/\s+/).length <= 12, `${caso} ${frase}: ${r.porque}`);
    assert.ok(!/NaN|undefined/.test(r.datos.alt));
  }
});

test('cumbres iguales: la más cercana se ve más alta, y hay un punto del llano desde donde se ven igual', () => {
  const a = p => M.escena({ caso: 'cumbres', frase: 'A', p }).angulos;
  // Desde el pueblo: a 411,1 m y 921,8 m. Con el suelo a 3832 m: atan(288/411,1) = 35,0° y atan(288/921,8) = 17,4°.
  cerca(a(0).oeste, 35, 0.1); cerca(a(0).este, 17.35, 0.1);
  assert.ok(a(100).este > a(100).oeste);
  assert.ok(PS.some(p => Math.abs(a(p).este - a(p).oeste) < 1));
  for (const p of PS) { const r = M.escena({ caso: 'cumbres', frase: 'A', p }); assert.ok(r.ven.oeste, `oeste ${p}`); }
});

test('la casa: áreas a mano, cuartos sin huecos ni cruces, y el recorrido pasa por las puertas', () => {
  cerca(M.area('sala'), 19.25); cerca(M.area('cocina'), 15.75); cerca(M.area('dorm1'), 14);
  assert.ok(M.area('cocina') < M.area('sala'));
  for (let x = -4.9; x < 5; x += 0.3) for (let z = -3.4; z < 3.5; z += 0.3) assert.equal(M.CASA.cuartos.filter(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1).length, 1, `${x} ${z}`);
  const toca = q => M.CASA.muros.some(([a, b, c, d]) => q.x > Math.min(a, c) - 0.08 && q.x < Math.max(a, c) + 0.08 && q.z > Math.min(b, d) - 0.08 && q.z < Math.max(b, d) + 0.08);
  for (let s = 0; s <= 1; s += 0.01) assert.ok(!toca(M.enCamino(s)), `atraviesa un muro en ${s.toFixed(2)}`);
  assert.equal(M.escena({ caso: 'casa', frase: 'C', p: 100 }).cuarto, 'Baño');
});
