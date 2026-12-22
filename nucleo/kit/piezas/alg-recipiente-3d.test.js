const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-recipiente-3d.js');
const M = require('../../recipientes3d.js');

test('el respaldo es un SVG sano, puro y con los rótulos del motor', () => {
  for (const caso of M.CASOS) for (let i = 0; i <= 45; i++) {
    const d = M.escena({ caso, V: i / 10 }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${i}`);
    assert.equal(s, P.dibujar(d));
    for (const r of [d.rotV, d.rotH, d.rotDom, d.rotRan]) assert.ok(s.includes(r));
    assert.equal(s.includes('kit-curva'), d.h !== null, 'fuera del dominio no hay punto');
    assert.equal(P.forma(d), caso, 'llenar no rearma la escena');
  }
});
test('el alt dice los números', () => {
  assert.match(P.alt(M.escena({ caso: 'cono', V: 0.5 }).datos), /0,5 L.*12 cm.*0 a 4 L.*0 a 24 cm/);
  assert.match(P.alt(M.escena({ caso: 'cilindro', V: 3.5 }).datos), /no cabe todo, porque solo entran 3 L/);
});
