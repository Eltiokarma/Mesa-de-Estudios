// Pruebas de nucleo/rutas3d.js. Los valores esperados se calcularon a mano (Pitágoras y tablas de tangentes).
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./rutas3d.js');
const cerca = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

test('ciudad: 4 E, 3 N, 0 O termina a 5; con 1 O, a √18', () => {
  let r = R.escena({ caso: 'ciudad', e: 4, n: 3, k: 0, t: 1 });
  assert.equal(r.camino, 7); assert.equal(r.d2, 25); assert.equal(r.datos.rotuloD, 'd = 5');
  r = R.escena({ caso: 'ciudad', e: 4, n: 3, k: 1, t: 1 });
  assert.equal(r.camino, 8); assert.equal(r.d2, 18); assert.deepEqual(r.datos.recta, [3, 0, -3]);
});
test('barco: el segundo tramo va al sur; este y oeste iguales se anulan', () => {
  const r = R.escena({ caso: 'barco', e: 3, n: 2, k: 3, t: 1 });
  assert.deepEqual(r.neto, [0, -2, 0]); assert.equal(r.camino, 8); assert.equal(r.d, 2); assert.equal(r.datos.recta[2], 2);
});
test('dron: 2 E, 1 N y 2 arriba queda a 3 (4 + 1 + 4 = 9)', () => {
  const r = R.escena({ caso: 'dron', e: 2, n: 1, k: 2, t: 1 });
  assert.equal(r.d, 3); assert.deepEqual(r.datos.recta, [2, 2, -1]);
});
test('a mitad de la ruta avanzó la mitad del camino', () => {
  const r = R.escena({ caso: 'ciudad', e: 4, n: 2, k: 2, t: R.FIN / 2 });
  cerca(r.datos.movil.en[0], 4); cerca(r.datos.movil.en[2], 0); assert.equal(r.quieto, false);
});
test('sombra: al mediodía apunta al sur y mide 1,2 · tan 15,5° = 0,333 m; la punta corre en línea recta', () => {
  const m = R.escena({ caso: 'sombra', t: 0.5 });
  assert.equal(m.hora, 12); cerca(m.sombra.largo, 0.3328, 1e-3); assert.equal(m.sombra.hacia, 'sur');
  // 8:00 → H = −60°: 1,2 · tan 60° / cos 15,5° = 2,157 m al oeste.
  const a = R.escena({ caso: 'sombra', t: 0 }), b = R.escena({ caso: 'sombra', t: 1 });
  cerca(a.sombra.punta[0], -2.157, 1e-3); cerca(b.sombra.punta[0], 2.157, 1e-3);
  // A las 8:00 y a las 16:00 la sombra se aparta 81° del sur: apunta al oeste y al este. A las 10:24 y 13:36, 59°.
  assert.equal(a.sombra.hacia, 'oeste'); assert.equal(b.sombra.hacia, 'este');
  assert.equal(R.escena({ caso: 'sombra', t: 0.3 }).sombra.hacia, 'suroeste'); assert.equal(R.escena({ caso: 'sombra', t: 0.7 }).sombra.hacia, 'sureste');
  for (const t of [0, 0.2, 0.7, 1]) cerca(R.escena({ caso: 'sombra', t }).sombra.punta[1], m.sombra.punta[1]);
});
