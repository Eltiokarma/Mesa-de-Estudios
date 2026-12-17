// Pruebas de nucleo/atomo3d.js (Mesa 2.0, 17 dic 2026): «El átomo por dentro» de quimica.estructura-atomica.
// Los datos de cada caso se comparan con valores escritos a mano: Z de la tabla periódica, el número de masa del
// núclido más abundante (abundancias de IUPAC/CIAAW: ¹H 99,98 %, ¹²C 98,9 %, ¹⁶O 99,76 %, ²³Na 100 %, ⁵⁶Fe 91,75 %)
// y la configuración de estado fundamental (NIST ASD; OpenStax Chemistry 2e §6.4).
const test = require('node:test');
const assert = require('node:assert/strict');
const A3 = require('./atomo3d.js');

const DATOS = {
  H: { Z: 1, A: 1, peso: 1.008, e: 1, conf: '1s1', solos: 1 },
  C: { Z: 6, A: 12, peso: 12.011, e: 6, conf: '1s2 2s2 2p2', solos: 2 },
  O: { Z: 8, A: 16, peso: 15.999, e: 8, conf: '1s2 2s2 2p4', solos: 2 },
  Na: { Z: 11, A: 23, peso: 22.990, e: 11, conf: '1s2 2s2 2p6 3s1', solos: 1 },
  Fe: { Z: 26, A: 56, peso: 55.845, e: 26, conf: '1s2 2s2 2p6 3s2 3p6 4s2 3d6', solos: 4 },
  'Fe3+': { Z: 26, A: 56, peso: 55.845, e: 23, conf: '1s2 2s2 2p6 3s2 3p6 3d5', solos: 5 },
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('cada caso: Z, A (el entero más cercano a la masa atómica), protones, neutrones y electrones', () => {
  assert.deepEqual(A3.CASOS.map(c => c.id), Object.keys(DATOS));
  for (const c of A3.CASOS) {
    const d = DATOS[c.id], s = A3.escena(c.id, 1);
    assert.equal(s.Z, d.Z, c.id); assert.equal(s.A, d.A, c.id); assert.equal(Math.round(d.peso), d.A, c.id);
    assert.equal(s.N, d.A - d.Z, c.id);
    assert.equal(s.nucleones.filter(x => x.tipo === 'p').length, d.Z, `${c.id}: protones`);
    assert.equal(s.nucleones.filter(x => x.tipo === 'n').length, d.A - d.Z, `${c.id}: neutrones`);
    assert.equal(s.flechas.filter(f => f.vis > 0.999).length, d.e, `${c.id}: electrones`);
    assert.equal(s.estado.texto, d.conf, c.id);
    assert.equal(s.estado.desapareados, d.solos, c.id);
  }
});

test('avance 0: no hay electrones; en cada paso entero, las flechas son las del motor', () => {
  for (const c of A3.CASOS) {
    const s0 = A3.escena(c.id, 0);
    assert.equal(s0.paso, 0);
    assert.ok(s0.flechas.every(f => f.vis === 0) && s0.esferas.every(e => e.vis === 0) && s0.lobulos.every(l => l.vis === 0), c.id);
    for (let k = 0; k <= s0.pasos; k++) {
      const s = A3.escena(c.id, k / s0.pasos);
      assert.equal(s.paso, k, `${c.id}: paso ${k}`);
      assert.equal(s.flechas.filter(f => f.vis > 0.999).length, s.estado.electrones.length, `${c.id}: paso ${k}`);
      assert.ok(s.flechas.every(f => f.vis === 0 || f.vis > 0.999), `${c.id}: en un paso entero nada está a medio camino`);
      // ↑ y ↓ por orbital: los mismos que el motor.
      for (const ms of [0.5, -0.5]) assert.equal(s.flechas.filter(f => f.vis > 0.999 && f.ms === ms).length, s.estado.electrones.filter(e => e.ms === ms).length);
    }
  }
});

test('a medio paso, el electrón que llega viene de afuera y el que sale se aleja', () => {
  const a = A3.escena('C', 5.5 / 6), b = A3.escena('C', 1);
  const i = 5, r = Math.hypot(...b.flechas[i].pos);
  assert.ok(a.flechas[i].vis > 0 && a.flechas[i].vis < 1 && Math.hypot(...a.flechas[i].pos) > r + 0.1);
  const P = A3.escena('Fe3+', 0).pasos, c = A3.escena('Fe3+', 26.5 / P), d = A3.escena('Fe3+', 26 / P);
  const k = c.flechas.findIndex((f, j) => f.vis > 0 && f.vis < 1);
  assert.ok(k >= 0 && Math.hypot(...c.flechas[k].pos) > Math.hypot(...d.flechas[k].pos) + 0.1);
  assert.match(d.flechas[k].id, /^4s$/);
});

test('el núcleo es mucho más chico que la capa 1s y los subniveles van en el orden de ⟨r⟩', () => {
  for (const c of A3.CASOS) {
    const s = A3.escena(c.id, 1), rn = Math.max(...s.nucleones.map(x => Math.hypot(...x.pos))) + s.rNucleon;
    assert.ok(rn < 0.75 * A3.radio(1, 0), `${c.id}: ${rn}`);
    for (const x of [...s.nucleones.map(q => q.pos), ...s.flechas.map(f => f.pos)]) assert.ok(x.every(Number.isFinite), c.id);
  }
  assert.ok(A3.radio(3, 2) < A3.radio(3, 1) && A3.radio(3, 1) < A3.radio(3, 0) && A3.radio(3, 0) < A3.radio(4, 0));
});

test('dos electrones nunca se dibujan uno encima de otro', () => {
  for (const c of A3.CASOS) {
    const f = A3.escena(c.id, 1).flechas.filter(x => x.vis > 0.999);
    for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) assert.ok(dist(f[i].pos, f[j].pos) > 0.15, `${c.id}: ${f[i].id} y ${f[j].id}`);
  }
});

test('los orbitales p y d apuntan donde dicen sus nombres; el Fe tiene 15 orbitales con electrones', () => {
  const s = A3.escena('Fe', 1), ejes = id => s.lobulos.filter(l => l.id === id).map(l => l.eje.map(x => Math.round(x * 100) / 100));
  assert.deepEqual(ejes('2pz'), [[0, 0, 1], [0, 0, -1]]);
  assert.ok(ejes('3dxy').every(e => e[2] === 0 && Math.abs(e[0]) === Math.abs(e[1])));
  assert.equal(s.anillos.length, 1);
  assert.equal(new Set([...s.esferas, ...s.lobulos].map(o => o.id)).size, 15);
  assert.deepEqual(s.rotulos.map(r => r.texto), ['1s', '2s', '2p', '3s', '3p', '4s', '3d']);
});

test('el mismo avance da siempre la misma escena', () => {
  assert.deepEqual(A3.escena('O', 0.37), A3.escena('O', 0.37));
  assert.throws(() => A3.caso('Xx'));
});
