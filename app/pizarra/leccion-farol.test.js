// La geometría de «El farol de Lucio»: lo que dice la pizarra es lo que tiene el farol en 3D, y lo mismo que cuenta el núcleo de la app.
const test = require('node:test'), assert = require('node:assert'), L = require('./leccion-farol.js'), C = require('./cosas-farol.js'), S = require('../../nucleo/solidos3d.js'), D = L.datos;
test('caras, lados y aristas de los tres faroles', () => {
  const i = S.conteo(S.poliedro('icosaedro')), t = S.conteo(S.poliedro('tetraedro')); assert.deepEqual([D.ICOSA.caras, D.ICOSA.lados, D.ICOSA.aristas], [i.C, 60, i.A]); assert.deepEqual([D.TETRA.caras, D.TETRA.lados, D.TETRA.aristas], [t.C, 12, t.A]); assert.deepEqual([D.PIR.caras, D.PIR.lados, D.PIR.aristas], [5, 16, 8]);
});
test('en todos, cada arista que se dibuja es de dos caras, y hay tantas como dice la cuenta', () => { for (const [n, s] of [['tetra', C.F.tetra(10)], ['icosa', C.F.icosa(10)], ['piramide', C.F.piramide(10)], ['caja', C.F.caja(9, 6, 6)]]) { assert.equal(s.as.length, s.lados / 2, n); for (const a of s.as) assert.equal(new Set(a.lados.map(l => l[0])).size, 2, n); } });
test('las siete varas alcanzan y sobra una', () => { assert.equal(D.POR, 5); assert.equal(D.USA, 6); assert.equal(D.VARAS - D.USA, 1); assert.equal(D.MAL, 12); });
