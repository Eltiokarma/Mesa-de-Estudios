// Pruebas de la pieza ari-proporcion-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-proporcion-3d.js');
const D = require('../../proporcion3d.js');
const todos = fn => { for (const caso of D.CASOS) for (let n = 1; n <= 6; n++) for (const h of [4, 6, 8]) fn({ caso, n, h }); };

test('el respaldo es un SVG sano y puro, con los números del motor', () => todos(v => {
  for (const t of [0, 0.35, 1]) {
    const d = D.escena({ ...v, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
    assert.equal(s, P.dibujar(d));
    for (const r of d.rotulos) assert.ok(s.includes(`>${r}<`), r);
  }
}));
test('el alt dice los números del motor', () => {
  assert.match(P.alt(D.escena({ caso: 'tanque', n: 3, t: 1 }).datos), /3 caños abiertos.*20 minutos/);
  assert.match(P.alt(D.escena({ caso: 'engranajes', n: 2, t: 0 }).datos), /16 dientes.*3 vueltas/);
  assert.match(P.alt(D.escena({ caso: 'muro', n: 4, h: 8, t: 0 }).datos), /4 obreros.*8 horas.*3 días/);
  assert.match(P.alt(D.escena({ caso: 'linterna', n: 3, t: 0 }).datos), /9 cuadros, 4 rayos/);
});
test('mientras corre t la forma no cambia', () => todos(v => {
  const f0 = P.forma(D.escena({ ...v, t: 0 }).datos);
  for (let t = 0; t <= 1; t += 0.1) assert.equal(P.forma(D.escena({ ...v, t }).datos), f0);
}));
test('los rótulos quedan a alturas distintas', () => todos(v => {
  const y = P.sitios(D.escena({ ...v, t: 0 }).datos).map(p => p[1]).sort((a, b) => a - b);
  for (let i = 1; i < 3; i++) assert.ok(y[i] - y[i - 1] >= 0.25, `${JSON.stringify(v)}: ${y}`);
}));
