// Pruebas de la pieza «trig-dandelin-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/dandelin3d.js; las
// columnas igualan; la huella llega hasta P; girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./trig-dandelin-3d.js');
const D = require('../../dandelin3d.js');

const base = { caso: 'elipse', d: 1, t: 0.25 };

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['trig-dandelin-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el alt dice la curva, su excentricidad y lo que no cambia, con los números del motor', () => {
  const e = D.escena(base);
  assert.match(P.alt(base), new RegExp(`elipse, excentricidad ${D.f(e.e)}`));
  assert.match(P.alt(base), new RegExp(`PF₁ \\+ PF₂ = 2a = ${D.f(e.medidas.suma)}`));
  assert.match(P.alt({ caso: 'parabola', d: 1, t: 0.3 }), /Una esfera toca el plano en el foco.*PF = PD/);
  assert.match(P.alt({ caso: 'hiperbola', d: 1, t: 0.3 }), /PF₂ − PF₁ = 2a/);
  assert.match(P.alt({ caso: 'circunferencia', d: 1, t: 0 }), /en el centro/);
});

test('el respaldo dibuja una curva por rama, una esfera por foco y las columnas', () => {
  for (const c of D.CASOS) {
    const d = { caso: c.id, d: 1, t: 0.4 }, e = D.escena(d), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|Infinity/);
    assert.equal((s.match(/<polyline/g) || []).length, e.curva.length, c.id);
    assert.equal((s.match(/class="kit-esfera"/g) || []).length, e.esferas.length, c.id);
    assert.equal((s.match(/class="kit-barra"/g) || []).length, e.barras.izq.length + e.barras.der.length, c.id);
    assert.match(s, /data-prueba="1"/, 'la lámpara es de prueba');
  }
});

test('las dos columnas terminan a la misma altura mientras P recorre la curva', () => {
  for (const c of D.CASOS) for (const t of [0, 0.1, 0.25, 0.5, 0.8]) {
    const col = P.columnas(D.escena({ caso: c.id, d: 1.2, t }), { giro: -58 });
    const tope = l => l[l.length - 1].a;
    assert.ok(Math.abs(tope(col.izq) - tope(col.der)) < 1e-9, `${c.id} t = ${t}`);
    assert.equal(col.izq[0].de, col.base);
  }
});

test('la huella crece con t y llega a P', () => {
  for (const id of ['elipse', 'parabola', 'hiperbola']) {
    let antes = -1;
    for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) { const h = P.huella(D.escena({ caso: id, d: 1, t })); assert.ok(h >= antes - 1e-9, `${id} ${t}`); antes = h; }
    assert.ok(P.huella(D.escena({ caso: id, d: 1, t: 0 })) < 0.02, `${id}: empieza vacía`);
    assert.ok(P.huella(D.escena({ caso: id, d: 1, t: 1 })) > 0.98, `${id}: termina completa`);
  }
});

test('girar conserva el largo y la forma no cambia con t (solo se mueve)', () => {
  const v = [0.3, -1.1, 0.8], g = P.girar(v, 50, 35);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const otra = Object.assign({ vista: { giro: 90, inclinacion: 40 } }, base);
  assert.notEqual(P.dibujar(otra), P.dibujar(base));
  assert.equal(P.alt(otra), P.alt(base));
  assert.equal(P.forma(base), P.forma(Object.assign({}, base, { t: 0.7 })));
  assert.notEqual(P.forma(base), P.forma(Object.assign({}, base, { caso: 'parabola' })));
});
