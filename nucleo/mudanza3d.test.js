// Pruebas de nucleo/mudanza3d.js: valores hechos a mano, marcos bien armados y figura que mide lo que dice la cuenta.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mudanza3d.js');
const cerca = (v, w, t = 0.006) => assert.ok(Math.abs(v - w) <= t, `${v} y se esperaba ${w}`);
const e = (caso, lado, a, b) => M.escena({ caso, lado, a, b });

test('volquete: de frente cuenta el ángulo total; de costado, no', () => {
  cerca(e('volquete', 'frente', 15, 30).medida, 14.142);    // 20 sen 45° = 20 · 0,70711
  cerca(e('volquete', 'frente', 30, 0).medida, 10);         // 20 sen 30° = 10
  cerca(e('volquete', 'costado', 30, 30).medida, 8.660);    // 20 · 0,5 · 0,86603
  cerca(e('volquete', 'costado', 40, 0).medida, 0);         // tolva cerrada y horizontal
});
test('robot: el antebrazo suma con α + β de frente y con cos β sen α de costado', () => {
  cerca(e('robot', 'frente', 30, 30).medida, 91.962);       // 80 · 0,5 + 60 · 0,86603 = 40 + 51,962
  cerca(e('robot', 'costado', 30, 30).medida, 65.981);      // 40 + 60 · 0,86603 · 0,5 = 40 + 25,981
  cerca(e('robot', 'costado', 0, 50).medida, 0);            // brazo horizontal: el codo dobla sin subir
});
test('ropero: el lado que lo apoya decide si cabe', () => {
  const p = e('ropero', 'frente', 30, 30), q = e('ropero', 'costado', 30, 30);
  cerca(p.medida, 2.119); assert.equal(p.cabe, true);       // 2,1 · 0,86603 + 0,6 · 0,5 = 1,8187 + 0,3
  cerca(q.medida, 2.419); assert.equal(q.cabe, false);      // 1,8187 + 1,2 · 0,5 = 2,4187 > 2,3
  cerca(e('ropero', 'costado', 40, 50).medida, 2.1); assert.equal(e('ropero', 'costado', 40, 50).cabe, true);
  cerca(e('ropero', 'costado', 0, 0).medida, 1.2);
});
test('sofá: sobre sus patas o parado en su costado', () => {
  const p = e('sofa', 'frente', 30, 0), q = e('sofa', 'costado', 30, 0);
  cerca(p.medida, 1.779); assert.equal(p.cabe, false);      // 2 · 0,5 + 0,9 · 0,86603 = 1 + 0,7794 > 1,5
  cerca(q.medida, 1.143); assert.equal(q.cabe, true);       // 0,9 · 0,5 + 0,8 · 0,86603 = 0,45 + 0,6928
  cerca(e('sofa', 'costado', 40, 50).medida, 0.9); cerca(e('sofa', 'frente', 0, 0).medida, 0.9);
});
test('en toda la grilla: la figura mide lo que da la cuenta, y los marcos son derechos y perpendiculares', () => {
  for (const caso of M.CASOS) for (const lado of M.LADOS) for (let a = 0; a <= 40; a += 5) for (let b = 0; b <= 50; b += 5) {
    const q = e(caso, lado, a, b), donde = `${caso} ${lado} ${a} ${b}`;
    assert.ok(Math.abs(q.medida - q.leida) < 1e-9, donde);
    assert.ok(Math.abs(q.partes[0] + q.partes[1] - q.medida) < 1e-9, donde);
    assert.ok(q.datos.cuerpos.length <= 60, donde);
    for (const c of q.datos.cuerpos) {
      const [x, y, z] = c.ejes;
      for (const v of [M.punto(x, y), M.punto(y, z), M.punto(x, z), M.punto(x, x) - 1, M.punto(y, y) - 1]) assert.ok(Math.abs(v) < 1e-9, `${donde} ${c.id}`);
      const det = x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]);
      assert.ok(Math.abs(det - 1) < 1e-9, `${donde} ${c.id}: marco al revés`);
      assert.ok([...c.en, ...c.tam].every(Number.isFinite), `${donde} ${c.id}`);
    }
  }
});
test('nada pasa bajo el piso ni la tolva atraviesa la cabina', () => {
  for (const caso of ['ropero', 'sofa']) for (const lado of M.LADOS) for (const [a, b] of [[0, 0], [20, 25], [40, 50]])
    for (const c of e(caso, lado, a, b).datos.cuerpos.filter(q => /cuerpo|base|pata|brazo/.test(q.id))) {
      const bajo = c.en[1] - c.ejes.reduce((s, v, i) => s + Math.abs(v[1]) * c.tam[i] / 2, 0);
      assert.ok(bajo > -1e-6, `${caso} ${lado} ${a} ${b} ${c.id}: ${bajo}`);
    }
});
test('el choque se avisa en violeta y el aviso del sofá queda delante de la pared', () => {
  const ver = (q, id) => q.datos.cuerpos.find(c => c.id === id), rot = (q, t) => q.datos.rotulos.find(r => r.texto === t);
  for (const [caso, lado, a, b, choca] of [['ropero', 'costado', 20, 35, true], ['ropero', 'frente', 20, 35, false], ['sofa', 'frente', 15, 20, true], ['sofa', 'frente', 5, 10, false], ['sofa', 'costado', 20, 35, false]]) {
    const q = e(caso, lado, a, b), donde = `${caso} ${lado} ${a} ${b}`;
    assert.equal(q.cabe, !choca, donde);
    assert.equal(ver(q, 'choque').color, 'c-f'); assert.equal(!ver(q, 'choque').oculto, choca, donde);
    assert.equal(!rot(q, 'P choca').oculto, choca, donde); assert.equal(!rot(q, 'P').oculto, !choca, donde);
    assert.equal(rot(q, 'P choca').color, 'c-f');
  }
  // Sofá de frente a 35°: P está a 1,88 m de la pared de este lado, detrás de la del fondo (a 1,5 m). El aviso va delante.
  const s = e('sofa', 'frente', 15, 20);
  assert.ok(s.medida > 1.5 && rot(s, 'P choca').en[2] > -M.SOFA.pasadizo);
});
test('robot: los largos llevan nombre y no se confunden con los aportes', () => {
  const t = e('robot', 'frente', 40, 50).datos.rotulos.filter(r => !r.oculto).map(r => r.texto);   // 60 sen 90° = 60 cm de aporte
  assert.deepEqual(t.filter(x => /60 cm/.test(x)).sort(), ['60 cm', 'antebrazo: 60 cm']);
  assert.ok(t.includes('brazo: 80 cm') && t.includes('nivel del hombro'));
});
