// Pruebas de la pieza «quim-atomo-3d» (Mesa 2.0, 17 dic 2026): el respaldo plano y el alt muestran lo que calcula
// nucleo/atomo3d.js (con el motor de plantillas/atomo-y-tabla); girar no cambia el átomo; el presupuesto de docs/3d.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-atomo-3d.js');
const A3 = require('../../atomo3d.js');

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-atomo-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja los protones, los neutrones y las flechas que da el motor, sin NaN', () => {
  for (const c of A3.CASOS) {
    const d = A3.escena(c.id, 1), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/);
    assert.equal((s.match(/var\(--c-o/g) || []).length, d.Z, `${c.id}: protones`);
    assert.equal((s.match(/var\(--c-i/g) || []).length, d.N, `${c.id}: neutrones`);
    assert.equal((s.match(/var\(--c-f/g) || []).length, d.estado.electrones.length, `${c.id}: electrones`);
  }
  // Sin electrones todavía: solo el núcleo.
  const s0 = P.dibujar(A3.escena('C', 0));
  assert.equal((s0.match(/var\(--c-f/g) || []).length, 0);
  assert.equal((s0.match(/<ellipse/g) || []).length, 0);
});

test('el alt dice el elemento, sus partículas y la configuración del motor', () => {
  const fe = A3.escena('Fe', 1);
  assert.match(P.alt(fe), /hierro \(Fe\).*26 protones y 30 neutrones.*26 electrones.*\[Ar\] 4s2 3d6.*4 desapareados/);
  assert.match(P.alt(A3.escena('Fe3+', 1)), /23 electrones.*\[Ar\] 3d5.*5 desapareados/);
  assert.match(P.alt(A3.escena('H', 0)), /0 electrones\. Cada flecha/);
  assert.equal(P.alt({ ...fe, alt: 'otro' }), 'otro');
});

test('girar no cambia el átomo: las mismas cosas, solo otra proyección', () => {
  const d = A3.escena('O', 1), a = P.plano(d), b = P.plano({ ...d, vista: { giro: 120, inclinacion: -30 } });
  assert.equal(a.cosas.length, b.cosas.length);
  const cuenta = pl => pl.cosas.reduce((m, o) => { m[o.tipo] = (m[o.tipo] || 0) + 1; return m; }, {});
  assert.deepEqual(cuenta(a), cuenta(b));
});

test('la forma depende del caso y no del avance (la animación no rearma la escena)', () => {
  assert.equal(P.forma(A3.escena('Na', 0.2)), P.forma(A3.escena('Na', 0.9)));
  assert.notEqual(P.forma(A3.escena('Na', 1)), P.forma(A3.escena('Fe', 1)));
});

test('presupuesto de docs/3d.md: 60 mallas y 20 000 triángulos como máximo, también con el hierro', () => {
  for (const c of A3.CASOS) {
    const p = P.presupuesto(A3.escena(c.id, 1));
    assert.ok(p.mallas <= 60 && p.triangulos <= 20000, `${c.id}: ${p.triangulos} triángulos`);
  }
});

test('la nube azul de los orbitales no se confunde con ningún color de variable (ΔE00 ≥ 20, claro y oscuro)', () => {
  const E = require('../../elementos.js');
  const V = { 'c-o': ['#a95300', '#f0a04a'], 'c-i': ['#07746e', '#3dcdc3'], 'c-h': ['#c02a5c', '#f17384'], 'c-f': ['#6b3dbd', '#ab8cf2'] };
  for (const c of [P.NUBE, P.PALIDO]) for (const [k, v] of Object.entries(V)) assert.ok(Math.min(E.deltaE00(c.claro, v[0]), E.deltaE00(c.oscuro, v[1])) >= 20, `${c.claro}: ${k}`);
});

test('el subnivel activo es el que se está llenando; al terminar no hay ninguno', () => {
  const s = A3.escena('O', 6.5 / 8);
  assert.ok(s.lobulos.filter(l => l.id.startsWith('2p')).every(l => l.activo));
  assert.ok(s.esferas.every(e => !e.activo));
  const f = A3.escena('O', 1);
  assert.ok([...f.esferas, ...f.lobulos].every(o => !o.activo));
});
