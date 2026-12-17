// Pruebas de la pieza «ari-mesa-azar-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/azar3d.js (f, P, lo
// que salió); la curva no cambia con la vista; la parte viva solo existe en el navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./ari-mesa-azar-3d.js');
const M = require('../../azar3d.js');

const esc = (caso, n, o) => M.escena(Object.assign({ caso, de: 1, n, serie: 1, nMax: 50 }, o || {}));

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['ari-mesa-azar-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
  assert.equal(typeof P.SPEC.mover, 'function');
  assert.equal(P.SPEC.forma(esc('dado', 3)), P.SPEC.forma(esc('dado', 3.4)), 'la animación no rearma la escena');
  assert.notEqual(P.SPEC.forma(esc('dado', 3)), P.SPEC.forma(esc('dados', 3)));
});

test('el alt dice N, a favor, f y P del motor', () => {
  for (const caso of M.ORDEN) {
    const d = esc(caso, 20, { de: 10 }), fr = M.frecuencia({ caso, de: 10, n: 20, serie: 1 });
    const a = P.alt(d);
    assert.match(a, new RegExp(`${fr.N} lanzamientos, ${fr.favor} con`));
    assert.ok(a.includes(`f = ${Kit.formatear(fr.f, 2)}`), a);
    const p = M.probabilidad(caso);
    assert.ok(a.includes(p.total === p.den ? `P = ${p.texto}` : `P = ${p.favorables}/${p.total} = ${p.texto}`), a);
    assert.ok(a.includes(`Último: ${d.resultado.texto}`));
  }
  assert.match(P.alt(esc('moneda', 0)), /Todavía sin lanzar; P = 1\/2/);
});

test('el respaldo plano: curva con un punto por tanda, línea de P a su altura y lo que salió', () => {
  const d = esc('dados', 12), pl = P.plano(d);
  assert.equal(pl.curva.length, 12);
  assert.ok(Math.abs(pl.P - pl.Y(1 / 6)) < 1e-9);
  assert.ok(Math.abs(pl.punta[1] - pl.Y(d.f)) < 1e-9);
  const s = P.dibujar(d);
  assert.match(s, /^<svg/);
  assert.ok(s.includes('P = 6/36 = 1/6'));
  // El espacio muestral: 36 casillas, 6 verdes, y la de lo que salió enmarcada.
  assert.equal((s.match(/<rect [^>]*rx="1.5"/g) || []).length, 36);
  assert.equal((s.match(/rx="1.5" fill="var\(--c-d/g) || []).length, 6);
  assert.ok(s.includes('6 de 36 casos'));
  assert.match(s, /stroke-width="2"\/><\/g>/);
  assert.ok(s.includes(d.resultado.texto.replace(/</g, '&lt;')));
  assert.match(s, /data-prueba="si"/);
  // En el aire, todavía no se dice qué salió.
  const aire = P.dibujar(esc('dados', 12.3));
  assert.ok(!aire.includes('y="240"'), 'sin el texto de lo que salió');
});

test('lo que cumple se marca con ✓ y en verde; lo que no, sin marca', () => {
  for (let n = 1; n <= 30; n++) {
    const d = esc('moneda', n), s = P.dibujar(d);
    if (d.resultado.cumple) assert.ok(s.includes('✓ cara') && s.includes('var(--c-d'));
    else assert.ok(!s.includes('✓'));
  }
});

test('girar no cambia la figura: la vista es solo de la cámara, los datos no la leen', () => {
  const d = esc('urnaSin', 7);
  assert.equal(P.dibujar(Object.assign({}, d, { vista: { giro: 90, inclinacion: 10 } })), P.dibujar(d));
  assert.deepEqual(P.SPEC.vista(d), P.SPEC.vista(esc('moneda', 2)));
});
