// Pruebas de la pieza «fis-optica-3d» (Mesa 3.0): el respaldo plano (sin WebGL 2, en las miniaturas y en Node) muestra
// la vela, la imagen y los rótulos con los números del motor; la luz se dibuja por tramos que suman el largo de cada
// rayo; la animación (t) no rearma la escena; la parte viva solo existe en el navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-optica-3d.js');
const O = require('../../optica3d.js');

const datosDe = (caso, o, f, th, t = 100) => {
  const esc = O.escena({ caso, o, f, th }), c = O.CASOS[caso];
  return { esc, av: O.avance(esc, t), marco: O.encuadre(caso), t, rotulos: { dO: `dₒ = ${o} cm`, dI: esc.img.enFoco ? undefined : `dᵢ = ${Math.round(esc.img.i * 10) / 10} cm`, F: 'F', n: esc.n ? `${esc.n} imágenes` : undefined }, c };
};

test('se registra en el kit con su parte viva y la atmósfera común', () => {
  assert.equal(Kit.piezas['fis-optica-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.ok(P.spec.ambiente, 'pide la atmósfera de las mesas (nucleo/kit/ambiente3d.js)');
  assert.equal(typeof P.spec.forma, 'function'); assert.equal(typeof P.spec.mover, 'function');
});

test('el respaldo plano de los nueve casos: SVG con la vela naranja, la imagen violeta y sus números (los colores de la teoría: dₒ c-o, dᵢ c-f)', () => {
  for (const caso of O.ORDEN) {
    const c = O.CASOS[caso], d = datosDe(caso, c.o, c.f || 10, c.th || 60);
    const s = P.dibujar(d);
    assert.match(s, /^<svg/, caso);
    assert.match(s, /var\(--c-o\)/, `${caso}: la vela (o la moneda) en naranja`);
    assert.match(s, /var\(--c-f\)/, `${caso}: la imagen en violeta`);
    assert.ok(s.includes(d.rotulos.dO), `${caso}: el rótulo de dₒ`);
    if (d.rotulos.n) assert.ok(s.includes(d.rotulos.n), `${caso}: cuántas imágenes`);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${caso}: números limpios`);
    assert.match(P.alt(d), /imagen/);
  }
});

test('en los extremos de los controles el respaldo no se rompe (también con la vela en el foco)', () => {
  for (const caso of O.ORDEN) for (const o of [5, 10, 40]) for (const f of [5, 10, 20]) for (const th of [30, 120]) {
    const s = P.dibujar(datosDe(caso, o, f, th));
    assert.ok(!/NaN|Infinity/.test(s), `${caso} o=${o} f=${f} θ=${th}`);
  }
});

test('la luz va por tramos: cada rayo suma su largo y la animación no cambia la forma', () => {
  for (const caso of O.ORDEN) {
    const c = O.CASOS[caso], d = datosDe(caso, c.o, c.f || 10, c.th || 60);
    const tr = P.tramosDe(d);
    d.esc.rayos.forEach((r, i) => {
      const suma = tr.filter(x => x.i === i).reduce((a, x) => a + x.l, 0);
      assert.ok(Math.abs(suma - r.largo) < 0.01, `${caso}: rayo ${i}`);
    });
    for (const t of [0, 35, 70, 100]) assert.equal(P.forma(datosDe(caso, c.o, c.f || 10, c.th || 60, t)), P.forma(d), `${caso}: t no rearma`);
    assert.notEqual(P.forma(datosDe(caso, c.o + 1, c.f || 10, c.th || 60)), P.forma(d), `${caso}: mover la vela sí`);
  }
});

test('las rayas de una línea punteada caben en su tramo', () => {
  const r = P.rayas([[[0, 0, 0], [10, 0, 0]]], 1, 1);
  assert.equal(r.length, 5);
  for (const [a, b] of r) { assert.ok(a[0] >= 0 && b[0] <= 10 && b[0] > a[0]); }
});

test('girar no cambia la figura: el respaldo depende solo de los datos', () => {
  const d = datosDe('lupa', 6, 10, 60);
  assert.equal(P.dibujar(d), P.dibujar(JSON.parse(JSON.stringify(d))));
  assert.deepEqual(P.spec.vista(d), P.spec.vista(datosDe('lupa', 8, 15, 60)));
});
