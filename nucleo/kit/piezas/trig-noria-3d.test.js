// Pruebas de la pieza «trig-noria-3d»: el respaldo plano y el alt muestran lo que calcula plantillas/circunferencia-trig/
// motor.js (punto: P = (cos θ, sen θ), T = (1, tan θ), cuadrante, vueltas y textos exactos); girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./trig-noria-3d.js');
const M = require('../../../plantillas/circunferencia-trig/motor.js');

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['trig-noria-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.deepEqual(P.CASOS, ['lineas', 'signos', 'notables', 'vueltas', 'tangente']);
});

test('P, las líneas y T salen del motor, escaladas por el mismo radio', () => {
  for (const g of [0, 30, 135, 150, 210, 300, -300, 420, -600]) {
    const e = P.escena({ caso: 'lineas', g }), p = M.punto(g), R = Math.hypot(e.P[0], e.P[1]);
    assert.ok(Math.abs(R - 1.5) < 1e-12, 'la rueda mide 1 (1,5 en la escena)');
    assert.ok(Math.abs(e.P[0] / R - p.cos) < 1e-12 && Math.abs(e.P[1] / R - p.sen) < 1e-12);
    assert.equal(e.seno.valor, p.sen); assert.equal(e.coseno.valor, p.cos);
    assert.deepEqual(e.seno.a, e.P); assert.deepEqual(e.coseno.a, e.P);
    assert.equal(e.seno.de[0], e.P[0]); assert.equal(e.seno.de[1], 0);                // del eje x hasta P
    assert.equal(e.coseno.de[0], 0); assert.equal(e.coseno.de[1], e.P[1]);            // del eje y hasta P
    assert.equal(e.sombra.a[0], e.P[0], 'la sombra en el piso queda justo debajo de P');
  }
  const t = P.escena({ caso: 'tangente', g: 225 });
  assert.ok(Math.abs(t.tangente.a[1] - 1.5) < 1e-12 && t.tangente.visible, 'tan 225° = 1: T a la altura del radio');
  assert.equal(P.escena({ caso: 'tangente', g: 90 }).tangente, null, 'en 90° no hay T');
  assert.equal(P.escena({ caso: 'tangente', g: 80 }).tangente.visible, false, 'tan 80° ≈ 5,7 no cabe en la pared');
});

test('el arco θ va de A a P, con signo y vueltas', () => {
  for (const g of [60, -60, 420, -660]) {
    const a = P.escena({ caso: 'vueltas', g }).arco, fin = a[a.length - 1];
    assert.ok(Math.abs(a[0][1]) < 1e-12 && a[0][2] === 0, 'sale del eje x, del lado de A');
    assert.ok(a[0][0] > 0);
    assert.ok(Math.abs(Math.atan2(fin[1], fin[0]) - Math.atan2(Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180))) < 1e-9, 'termina en la dirección de P');
  }
  const una = P.escena({ caso: 'vueltas', g: 60 }).arco, dos = P.escena({ caso: 'vueltas', g: 420 }).arco;
  assert.ok(Math.hypot(...dos[dos.length - 1]) > Math.hypot(...una[una.length - 1]), 'con una vuelta más, la espiral queda más afuera');
});

test('el alt dice los valores del motor en cada caso', () => {
  assert.match(P.alt({ caso: 'notables', g: 150 }), /cuadrante II.*sen θ = 1\/2 y cos θ = −√3\/2/);
  assert.match(P.alt({ caso: 'vueltas', g: -300 }), /−300° = 360° · \(−1\) \+ 60°: el mismo P que 60°/);
  assert.match(P.alt({ caso: 'tangente', g: 45 }), /tan θ = 1\./);
  assert.match(P.alt({ caso: 'tangente', g: 270 }), /no hay tangente/);
  assert.match(P.alt({ caso: 'signos', g: 300 }), /cuadrante IV.*seno −, coseno \+/);
  assert.match(P.alt({ caso: 'lineas', g: 20 }), new RegExp(`sen θ ≈ ${Kit.formatear(M.punto(20).sen, 2)}`));
});

test('el respaldo es un SVG sin NaN, con los colores de la unidad y la canastilla de prueba', () => {
  for (const caso of P.CASOS) for (const g of [0, 90, 150, -300, 585]) {
    const s = P.dibujar({ caso, g });
    assert.match(s, /^<svg/); assert.doesNotMatch(s, /NaN|undefined|Infinity/);
    assert.match(s, /data-prueba=/);
  }
  const l = P.dibujar({ caso: 'lineas', g: 150 });
  assert.equal((l.match(/var\(--c-o/g) || []).length, 1, 'una línea seno');
  assert.equal((l.match(/var\(--c-i/g) || []).length, 2, 'la línea coseno y su sombra en el piso');
  assert.equal((l.match(/var\(--c-h/g) || []).length, 1, 'el arco θ');
  const t = P.dibujar({ caso: 'tangente', g: 45 });
  assert.equal((t.match(/var\(--c-o/g) || []).length, 2, 'la línea tangente y T');
  assert.equal((t.match(/var\(--c-i/g) || []).length, 0, 'sin coseno en el caso de la tangente');
  assert.equal((P.dibujar({ caso: 'notables', g: 30 }).match(/r="2"/g) || []).length, P.NOTABLES.length);
});

test('girar conserva el largo y no cambia lo que dice la figura', () => {
  const v = [0.4, 1.3, -0.6], g = P.girar(v, -60, 25);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const d = { caso: 'lineas', g: 150 }, otra = Object.assign({ vista: { giro: 70, inclinacion: 30 } }, d);
  assert.notEqual(P.dibujar(otra), P.dibujar(d));
  assert.equal(P.alt(otra), P.alt(d));
  assert.deepEqual(P.escena(otra).P, P.escena(d).P);
});
