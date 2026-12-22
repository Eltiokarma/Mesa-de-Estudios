// Pruebas de la pieza fis-unidades-3d: respaldo plano sano, presupuesto, juntas, paredes que se esconden y rótulos.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-unidades-3d.js');
const U = require('../../unidades3d.js');
const TODOS = U.CASOS.flatMap(caso => [1, 2, 3, 4].flatMap(a => ['grande', 'chica'].flatMap(u => U.DIRS.map(dir => U.escena({ caso, a, u, dir })))));

test('el respaldo es un SVG sano, con sus medidas y su cuenta', () => {
  for (const r of TODOS) {
    const s = P.dibujar(r.datos);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), r.datos.alt);
    for (const q of r.datos.cotas) assert.ok(s.includes(`>${q.texto}<`), q.texto);
    assert.ok(s.includes(`>${r.datos.cubos}<`));
  }
  // Un adobe de 40 cm × 20 cm × 10 cm tiene 8000 cubos de 1 cm.
  assert.match(P.alt(U.escena({ caso: 'adobe', a: 4, u: 'chica', dir: 'todo' }).datos), /4 dm × 2 dm × 1 dm con 8000 cubos de 1 cm/);
});
test('presupuesto: 60 mallas y 20 000 triángulos', () => {
  const TRI = { caja: 12, cil: 96, esf: 2 * 24 * 11, cono: 72 };
  for (const r of TODOS) {
    assert.ok(P.mallas(r.datos) <= 60, `${r.caso}: ${P.mallas(r.datos)}`);
    assert.ok(P.escenario(r.datos).reduce((s, c) => { assert.ok(P.OBJ[c.mat], c.mat); return s + TRI[c.tipo]; }, 200) < 20000);
  }
});
test('las juntas separan los cubos: una vuelta por corte', () => {
  // Capa de un cajón de 1 m: 10 × 1 × 10 cubos de 1 dm. Cortes: 11 en x, 2 en y, 11 en z = 24 vueltas de 4 segmentos.
  const J = P.juntas(U.escena({ caso: 'cajon', a: 1, u: 'chica', dir: 'capa' }).datos);
  assert.equal(J.finas.length + J.gruesas.length, 96);
  assert.equal(J.gruesas.length, 24);      // solo los bordes: 2 en cada eje
});
test('una pared se esconde cuando la cámara la ve por fuera', () => {
  const pared = { cara: [0, 0, 1], en: [0, 0, 1], tam: [1, 1, 0.1] };
  assert.equal(P.tapa(pared, [0, 0, 9]), true);
  assert.equal(P.tapa(pared, [0, 0, -9]), false);
  assert.equal(P.tapa({ en: [0, 0, 0], tam: [1, 1, 1] }, [0, 0, 9]), false);
});
test('las cotas pasan al lado de la cámara y conservan su medida', () => {
  const d = U.escena({ caso: 'acuario', a: 4, u: 'grande', dir: 'todo' }).datos;
  for (const cam of [[9, 5, 9], [-9, 5, 9], [9, 5, -9], [-9, 5, -9]]) {
    const cs = P.cotas(d, cam);
    assert.deepEqual(cs.map(q => Math.hypot(...q.a.map((x, i) => x - q.de[i]))), [4, 2, 3]);
    assert.equal(cs[0].de[2] > 1, cam[2] > 0);
    assert.equal(cs[1].de[0] > 2, cam[0] > 0);
  }
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [{ x: 0, y: 0, w: 60, h: 20 }, { x: 10, y: 5, w: 60, h: 20 }, { x: 20, y: 9, w: 60, h: 20 }], y = P.separar(cs).sort((p, q) => p - q);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});
